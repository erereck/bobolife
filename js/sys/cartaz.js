/* BoboLife — cartazes de cinema, novela, série, teatro e comercial, desenhados em SVG na hora (sem imagem e sem fonte de fora)
   CARREGAR ANTES de js/sys/cinema.js. Só desenha: não guarda estado nem mexe na vida.

   B.cartaz.svg(d)  → texto SVG 240x360          B.cartaz.img(d, alt) → <img> pronto (data URI: ids não colidem e o navegador guarda)
   d = { t: título, g: gênero, v: 'n' novela | 's' série | 'f' filme | 'h' superprodução | 't' teatro | 'c' comercial | 'd' dublagem | 'k' infantil,
         mo: objeto, tag: frase, seed, ano, dir: quem dirige, num: continuação, marca (comercial),
         el: [{ n: nome, p: pessoa para B.avatar, c: figurino, m: cara, me: 1 }] na ordem do letreiro,
         ponta: 1 (você é figurante: aparece no fundo, circulado de caneta pela sua mãe),
         st: { selo, quina, louro, estrelas, frase, riscado } }                                                               */
'use strict';
(function () {
const B = window.B;
const CZ = B.cartaz = {};
const W = 240, H = 360;

// ---------- sorteio com semente, cores ----------
const semente = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h >>>= 0; return () => { h = (h + 0x6D2B79F5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const n2 = v => +v.toFixed(1);
const rgb = h => { h = h.slice(1); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; const n = parseInt(h, 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const hex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * t)); };
const luz = h => { const c = rgb(h); return (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 255; };
// troca todas as cores de um desenho por uma rampa (do escuro ao claro): luz de cena, preto e branco, duas tintas
const rampa = (svg, R, k = 1) => svg.replace(/(url\(|href=")?#([0-9a-f]{6}|[0-9a-f]{3})\b/gi, (m, u) => {
  if (u) return m;
  const t = luz(m) * (R.length - 1), i = Math.min(R.length - 2, Math.floor(t)), c = mix(R[i], R[i + 1], t - i);
  return k < 1 ? mix(m, c, k) : c;
});
const degraus = (svg, R) => svg.replace(/(url\(|href=")?#([0-9a-f]{6}|[0-9a-f]{3})\b/gi, (m, u) => u ? m : R[Math.min(R.length - 1, Math.floor(luz(m) * R.length))]);

// ======================================================================
// LETREIRO: um alfabeto próprio, feito de traços. Muda de peso, largura, canto e curva, e fica igual em qualquer celular
// "x,y" na caixa 0..1 · ~ canto arredondado · ! ponta que não estica · z fecha
// ======================================================================
const AL = {
  A: '0,1 0,0~ 1,0~ 1,1|0,.6! 1,.6!', B: '0,0 .94,0~ .94,.48~ 0,.48!|0,.48! 1,.48~ 1,1~ 0,1|0,0 0,1', C: '1,.32! 1,0~ 0,0~ 0,1~ 1,1~ 1,.68!', D: '-.13,0! 1,0~ 1,1~ -.13,1!|0,0 0,1',
  E: '1,0 0,0 0,1 1,1|0,.49! .82,.49', F: '1,0 0,0 0,1|0,.5! .82,.5', G: '1,.27! 1,0~ 0,0~ 0,1~ 1,1~ 1,.55 .56,.55', H: '0,0 0,1|1,0 1,1|0,.5! 1,.5!',
  I: '0,0 0,1', J: '1,0 1,1~ 0,1~ 0,.7', K: '0,0 0,1|1,0 0,.62!|.34,.42! 1,1', L: '0,0 0,1 1,1', M: '0,1 0,0 .5,.62 1,0 1,1', N: '0,1 0,0 1,1 1,0',
  O: '0,0~ 1,0~ 1,1~ 0,1~ z', P: '0,1 0,0 1,0~ 1,.56~ 0,.56!', Q: '0,0~ 1,0~ 1,1~ 0,1~ z|.56,.76! 1.06,1.08!', R: '0,1 0,0 1,0~ 1,.54~ 0,.54!|.5,.54! 1,1',
  S: '1,.22! 1,0~ 0,0~ 0,.49~ 1,.49~ 1,1~ 0,1~ 0,.77!', T: '0,0 1,0|.5,0! .5,1', U: '0,0 0,1~ 1,1~ 1,0', V: '0,0 .44,1 .56,1 1,0', W: '0,0 .22,1 .3,1 .5,.25 .7,1 .78,1 1,0',
  X: '0,0 1,1|1,0 0,1', Y: '0,0 .5,.55! 1,0|.5,.5! .5,1', Z: '0,0 1,0 0,1 1,1',
  0: '0,0~ 1,0~ 1,1~ 0,1~ z', 1: '0,.2 1,0! 1,1', 2: '0,.25! 0,0~ 1,0~ 1,.42~ 0,1 1,1', 3: '0,.2! 0,0~ 1,0~ 1,.48~ .4,.48!|.4,.48! 1,.48~ 1,1~ 0,1~ 0,.8!',
  4: '.74,1 .74,0 0,.7 1,.7', 5: '1,0 0,0 0,.42 1,.42~ 1,1~ 0,1~ 0,.8!', 6: '1,.2! 1,0~ 0,0~ 0,1~ 1,1~ 1,.48~ 0,.48!', 7: '0,0 1,0 .3,1', 8: '0,0~ 1,0~ 1,1~ 0,1~ z|0,.49! 1,.49!',
  9: '0,.8! 0,1~ 1,1~ 1,0~ 0,0~ 0,.52~ 1,.52!', '!': '.5,0 .5,.66|.5,.9! .5,1', '?': '0,.22! 0,0~ 1,0~ 1,.45~ .5,.45~ .5,.7|.5,.9! .5,1', ':': '.5,.3! .5,.42|.5,.86! .5,1', '.': '.5,.9! .5,1',
  '-': '0,.52! 1,.52!', '&': '1,1 .1,.25~ .1,0~ .8,0~ .8,.3~ 0,.6~ 0,1~ .9,1~ 1,.62', '+': '0,.55! 1,.55!|.5,.3! .5,.8!', '/': '1,0 0,1', '%': '1,0 0,1', '$': '1,.25 1,.1~ 0,.1~ 0,.5~ 1,.5~ 1,.9~ 0,.9~ 0,.75|.5,-.04! .5,1.04!'
};
// letra gorda de ponta redonda: a boca do S, do C e do G fica mais aberta
const GO = { S: '.94,0 0,0~ 0,.49~ 1,.49~ 1,1~ .04,1', C: '1,.1 1,0~ 0,0~ 0,1~ 1,1~ 1,.9', G: '.96,0 0,0~ 0,1~ 1,1~ 1,.56 .62,.56', 2: '.04,0 1,0~ 1,.47~ 0,.47~ 0,1 1,1', 3: '.04,0 1,0~ 1,.48~ .4,.48|1,.48~ 1,1~ .04,1', 5: '1,0 0,0 0,.47 1,.47~ 1,1~ .02,1', 6: '.94,0 0,0~ 0,1~ 1,1~ 1,.48~ 0,.48', 9: '.06,1 1,1~ 1,0~ 0,0~ 0,.52~ 1,.52', '?': '.04,0 1,0~ 1,.46~ .5,.46~ .5,.62|.5,1 .5,1.001' };
const LG = { I: 0, 1: 0.45, '!': 0, '.': 0, ':': 0, ',': 0, "'": 0, '’': 0, ' ': 0.42, M: 1.34, W: 1.5, E: 0.88, F: 0.86, L: 0.84, T: 0.96, J: 0.82, '-': 0.5, '"': 0.3, '“': 0.3, '”': 0.3, Q: 1, '…': 0.9 };
const ACT = { 'Á': 'A1', 'À': 'A2', 'Â': 'A3', 'Ã': 'A4', 'É': 'E1', 'Ê': 'E3', 'Í': 'I1', 'Ó': 'O1', 'Ô': 'O3', 'Õ': 'O4', 'Ú': 'U1', 'Ü': 'U5', 'Ç': 'C6', 'Ñ': 'N4' };
const lg = c => LG[c] != null ? LG[c] : LG[(ACT[c] || c)[0]] != null ? LG[(ACT[c] || c)[0]] : 1;
const maiu = s => String(s).toUpperCase();
// altura que faz a linha caber na largura w (k: largura da letra, p: peso do traço, g: espaço entre letras; tudo relativo à altura)
const altura = (txt, w, k, p, g) => { const c = [...maiu(txt)]; return w / (c.reduce((s, x) => s + lg(x) * k + (x === ' ' ? 0 : p), 0) + (c.length - 1) * g); };
let nid = 0;
// desenha uma linha; devolve { d: corpo, a: acentos, box, s } em coordenadas já curvadas por f(x, y)
const linha = (txt, x0, y0, w, h, o) => {
  const cs = [...maiu(txt)], s = h * o.p, g = h * o.g, soma = cs.reduce((t, c) => t + lg(c), 0) || 1;
  const nT = cs.filter(c => c !== ' ').length, lw = Math.max(0, (w - nT * s - (cs.length - 1) * g) / soma);
  const f = o.f || ((x, y) => [x, y]), J = o.j || 0, R = o.r == null ? 0.2 : o.r, rd = o.rnd || Math.random;
  const P = (x, y) => { const q = f(x + (J ? (rd() - 0.5) * J * h : 0), y + (J ? (rd() - 0.5) * J * h : 0)); return n2(q[0]) + ' ' + n2(q[1]); };
  let x = x0, d = '', a = '';
  const pena = (def, X, LW, Y, A, reto) => {
    let out = '';
    for (const tr of def.split('|')) {
      const fecha = / z$/.test(tr), pts = tr.replace(/ z$/, '').split(' ').map(q => { const m = /^(-?[\d.]+),(-?[\d.]+)([~!]?)$/.exec(q); return { x: X + s / 2 + m[1] * LW, y: Y + s / 2 + m[2] * (A - s), c: m[3] }; });
      const n = pts.length, estica = (p, q) => { if (p.c === '!' || o.cap === 'round') return p; const dx = p.x - q.x, dy = p.y - q.y, l = Math.hypot(dx, dy) || 1, e = !dx || !dy ? s / 2 : s * 1.1; return { x: p.x + dx / l * e, y: p.y + dy / l * e, c: p.c }; };
      const pp = pts.slice(); if (!fecha && !reto) { pp[0] = estica(pts[0], pts[1]); pp[n - 1] = estica(pts[n - 1], pts[n - 2]); }
      const canto = (i, prev, next) => { const p = pp[i], l1 = Math.hypot(p.x - prev.x, p.y - prev.y), l2 = Math.hypot(p.x - next.x, p.y - next.y), r = Math.min(R * h, l1 / 2, l2 / 2); return [{ x: p.x + (prev.x - p.x) / (l1 || 1) * r, y: p.y + (prev.y - p.y) / (l1 || 1) * r }, p, { x: p.x + (next.x - p.x) / (l2 || 1) * r, y: p.y + (next.y - p.y) / (l2 || 1) * r }]; };
      for (let i = 0; i < n; i++) {
        const c = pp[i], prev = pp[(i - 1 + n) % n], next = pp[(i + 1) % n], vira = c.c === '~' && R > 0 && (fecha || (i > 0 && i < n - 1));
        if (vira) { const k = canto(i, prev, next); out += (i ? 'L' : 'M') + P(k[0].x, k[0].y) + 'Q' + P(k[1].x, k[1].y) + ' ' + P(k[2].x, k[2].y); } else out += (i ? 'L' : 'M') + P(c.x, c.y);
      }
      if (fecha) out += 'Z';
    }
    return out;
  };
  for (const c of cs) {
    if (c === ' ') { x += lg(' ') * lw + g; continue; }
    const ac = ACT[c], b = ac ? ac[0] : c, LW = lg(c) * lw, cx = x + s / 2 + LW / 2;
    if (b === ',') a += `M${P(cx, y0 + h - s * 0.9)}L${P(cx - s * 0.35, y0 + h + s * 0.7)}`;
    else if (b === "'" || b === '’') a += `M${P(cx, y0)}L${P(cx, y0 + h * 0.26)}`;
    else if (b === '"' || b === '“' || b === '”') a += `M${P(cx - LW / 2, y0)}L${P(cx - LW / 2, y0 + h * 0.24)}M${P(cx + LW / 2, y0)}L${P(cx + LW / 2, y0 + h * 0.24)}`;
    else if (b === '…') a += [0, 0.5, 1].map(q => `M${P(x + s / 2 + q * LW, y0 + h - s)}L${P(x + s / 2 + q * LW, y0 + h)}`).join('');
    else d += pena(o.ponta && b === 'A' ? '0,1 .42,0 .58,0 1,1|.2,.68! .8,.68!' : (o.cap === 'round' && o.p > 0.2 && GO[b]) || AL[b] || AL['-'], x, LW, y0, h, false);
    if (ac) {
      const k = ac[1], e = h * 0.13, y = y0 - h * 0.08 - s * 0.35, q = Math.max(s * 0.7, h * 0.13);
      if (k === '1') a += `M${P(cx - q * 0.35, y)}L${P(cx + q * 0.7, y - e)}`;
      else if (k === '2') a += `M${P(cx + q * 0.35, y)}L${P(cx - q * 0.7, y - e)}`;
      else if (k === '3') a += `M${P(cx - q, y)}L${P(cx, y - e)}L${P(cx + q, y)}`;
      else if (k === '4') a += `M${P(cx - q * 1.1, y - e * 0.1)}Q${P(cx - q * 0.5, y - e * 1.2)} ${P(cx, y - e * 0.5)}Q${P(cx + q * 0.5, y + e * 0.2)} ${P(cx + q * 1.1, y - e * 0.9)}`;
      else if (k === '5') a += `M${P(cx - q * 0.7, y - e * 0.8)}L${P(cx - q * 0.7, y)}M${P(cx + q * 0.7, y - e * 0.8)}L${P(cx + q * 0.7, y)}`;
      else a += `M${P(cx, y0 + h)}L${P(cx, y0 + h + s * 0.55)}L${P(cx - s * 0.55, y0 + h + s * 0.95)}`;
    }
    x += LW + s + g;
  }
  return { d, a, s, x: x0, y: y0, w, h, f };
};
const CONECTA = /^(de|da|do|das|dos|e|o|a|os|as|em|no|na|um|uma|com|que|para|pra|por|sem|é|se|à|ao|the|of|and|vs)$/i;
// quebra o título em 1 a n linhas, para encher bem a caixa bw x bh
const quebra = (t, bw, bh, o, n = 4) => {
  const ws = String(t).split(/\s+/).filter(Boolean), M = ws.length, best = { s: -1 };
  const tenta = cortes => {
    const L = []; let i = 0; for (const c of cortes.concat(M)) { L.push(ws.slice(i, c).join(' ')); i = c; }
    let hs = L.map(l => altura(l, bw, o.k, o.p, o.g)); const mx = o.hmax || bh * 0.62;
    hs = hs.map((h, j) => Math.min(h, mx, CONECTA.test(L[j]) && L.length > 1 ? bh * 0.15 : 1e9));
    const con = L.map(l => CONECTA.test(l) && L.length > 1), gap = (j, H = hs) => con[j] || con[j - 1] ? Math.max(H[j], H[j - 1]) * 0.15 : Math.min(H[j], H[j - 1]) * 0.16, tot = hs.reduce((s, h, j) => s + h + (j ? gap(j) + (/[ÁÀÂÃÉÊÍÓÔÕÚÜ]/.test(maiu(L[j])) ? h * 0.2 : 0) : 0), 0), esc = Math.min(1, bh / tot);
    const area = L.reduce((s, l, j) => s + hs[j] * esc * Math.min(bw, bw * hs[j] * esc / altura(l, bw, o.k, o.p, o.g)), 0) / (bw * bh), mn = Math.min(...hs.filter((h, j) => !CONECTA.test(L[j]) || L.length === 1).map(h => h * esc));
    const solto = L.filter(l => CONECTA.test(l)).length, feio = L.slice(0, -1).filter(l => / (de|da|do|dos|das|e|o|a|os|as|em|no|na|um|uma|que)$/i.test(l)).length;
    const s = area + mn / bh * 0.9 - solto * 0.1 - feio * 0.09 - (con[0] ? 0.2 : 0); if (s > best.s) Object.assign(best, { s, L, hs: hs.map(h => h * esc), gap });
  };
  const rec = (de, cs) => { tenta(cs); if (cs.length >= n - 1) return; for (let c = de; c < M; c++) rec(c + 1, cs.concat(c)); };
  rec(1, []);
  return best;
};
// título completo dentro da caixa. o: { x, y, w, h, est, cor, borda, ob, fundo, prof, dx, dy, al, brilho, dentro, f, ang }
const EST = {
  bloco: { k: 0.3, p: 0.2, g: 0.075, r: 0.17 }, fino: { k: 0.4, p: 0.055, g: 0.2, r: 0.3 }, largo: { k: 0.72, p: 0.12, g: 0.22, r: 0 }, gordo: { k: 0.36, p: 0.27, g: 0.045, r: 0.24, cap: 'round' },
  alto: { k: 0.2, p: 0.13, g: 0.085, r: 0.12 }, medio: { k: 0.42, p: 0.15, g: 0.11, r: 0.2 }, reto: { k: 0.38, p: 0.2, g: 0.09, r: 0 }, neon: { k: 0.46, p: 0.1, g: 0.14, r: 0.3, cap: 'round' }, nobre: { k: 0.5, p: 0.1, g: 0.18, r: 0.34, ponta: 1 }
};
const titulo = (t, o) => {
  const e = Object.assign({}, EST[o.est || 'bloco'], o.e || {}), q = quebra(t, o.w, o.h, Object.assign({ hmax: o.hmax }, e), o.linhas || 4);
  const al = o.al || 'm', rnd = semente(t + (o.sd || ''));
  let tot = 0; const pos = q.L.map((l, i) => { if (i) tot += q.gap(i, q.hs) + (/[ÁÀÂÃÉÊÍÓÔÕÚÜ]/.test(maiu(l)) ? q.hs[i] * 0.2 : 0); const y = tot; tot += q.hs[i]; return y; });
  const topo = /[ÁÀÂÃÉÊÍÓÔÕÚÜ]/.test(maiu(q.L[0])) ? q.hs[0] * 0.2 : 0;
  const y0 = o.va === 't' ? o.y + topo : o.va === 'b' ? o.y + o.h - tot : o.y + Math.max(topo, (o.h - tot) / 2);
  let defs = '', cam = [];
  q.L.forEach((l, i) => {
    const h = q.hs[i], nat = altura(l, o.w, e.k, e.p, e.g), con = CONECTA.test(l) && q.L.length > 1;
    let w = Math.min(o.w, o.w * h / nat); if (!con && w > o.w * 0.74 && w < o.w) w = o.w; // quase cheia: estica a letra e fecha o bloco
    const x = al === 'e' ? o.x : al === 'd' ? o.x + o.w - w : o.x + (o.w - w) / 2;
    const r = linha(l, x, y0 + pos[i], w, h, Object.assign({}, e, { f: o.f, j: o.j, rnd })), id = 't' + (++nid), bx = r.s * 1.2;
    const cp = []; for (let k = 0; k <= 8; k++) cp.push([x - bx + (w + bx * 2) * k / 8, r.y]); for (let k = 8; k >= 0; k--) cp.push([x - bx + (w + bx * 2) * k / 8, r.y + h]);
    if (con && !o.f && al === 'm') r.a += `M${n2(o.x + o.w * 0.1)} ${n2(r.y + h / 2)}H${n2(x - h * 0.8)}M${n2(x + w + h * 0.8)} ${n2(r.y + h / 2)}H${n2(o.x + o.w * 0.9)}`;
    defs += `<path id="${id}" d="${r.d}"/><path id="${id}a" d="${r.a}"/>` + (e.cap === 'round' ? '' : `<clipPath id="${id}c"><path d="M${cp.map(p => { const z = o.f ? o.f(p[0], p[1]) : p; return n2(z[0]) + ' ' + n2(z[1]); }).join('L')}Z"/></clipPath>`);
    cam.push(Object.assign(r, { id, con, txt: l }));
  });
  const cap = e.cap === 'round' ? 'round' : 'butt', jn = e.cap === 'round' ? 'round' : e.r === 0 || o.mit ? 'miter' : 'bevel';
  const camada = (cor, mais, dx, dy, corta = 1, ex = '') => cam.map(r => `<g fill="none" stroke="${cor}" stroke-linejoin="${jn}" stroke-miterlimit="3" stroke-linecap="${cap}"${dx || dy ? ` transform="translate(${n2(dx)} ${n2(dy)})"` : ''}${ex}><use href="#${r.id}" stroke-width="${n2(r.s + mais)}"${corta && cap === 'butt' && mais <= 0 ? ` clip-path="url(#${r.id}c)"` : ''}/>${r.a ? `<use href="#${r.id}a" stroke-width="${n2(r.s * 0.72 + mais)}"/>` : ''}</g>`).join('');
  let s = `<defs>${defs}</defs>`;
  if (o.sombra) s += camada(o.sombra, (o.ob || 0) * 2, o.sx || 0, o.sy == null ? 4 : o.sy, 0, ` opacity="${o.so || 0.45}"`);
  if (o.prof) { const n = Math.ceil(o.prof / 1.2); for (let i = n; i > 0; i--) s += camada(o.fundo || '#000', (o.ob || 0) * 2 + 0.01, (o.dx || 0) * i / n * o.prof, (o.dy == null ? 1 : o.dy) * i / n * o.prof, 0); }
  if (o.borda) s += camada(o.borda, (o.ob || 2) * 2, 0, 0, 0);
  s += camada(o.cor || '#fff', 0, 0, 0);
  if (o.dentro) s += camada(o.dentro, -Math.min(...cam.map(r => r.s)) * (o.dl || 0.62), 0, 0);
  if (o.ang) s = `<g transform="rotate(${o.ang} ${n2(o.x + o.w / 2)} ${n2(o.y + o.h / 2)})">${s}</g>`;
  return { s, y: y0, h: tot, y2: y0 + tot, cam };
};
// degradê vertical para letra (metal, ouro, fogo), nas coordenadas do cartaz
const grade = (cs, y1, y2, x1 = 0, x2 = 0) => { const id = 'g' + (++nid); return { id: `url(#${id})`, d: `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${n2(y1)}" x2="${x2}" y2="${n2(y2)}">${cs.map((c, i) => { const [k, o] = c.split('@'); return `<stop offset="${o != null ? o : n2(i / (cs.length - 1) * 100) / 100}" stop-color="${k.slice(0, 7)}"${k.length > 7 ? ` stop-opacity="${parseInt(k.slice(7), 16) / 255}"` : ''}/>`; }).join('')}</linearGradient>` }; };
const radial = (cs, cx, cy, r) => { const id = 'g' + (++nid); return { id: `url(#${id})`, d: `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}">${cs.map((c, i) => { const [k, o] = c.split('@'); return `<stop offset="${o != null ? o : i / (cs.length - 1)}" stop-color="${k.slice(0, 7)}"${k.length > 7 ? ` stop-opacity="${(parseInt(k.slice(7), 16) / 255).toFixed(2)}"` : ''}/>`; }).join('')}</radialGradient>` }; };

// ---------- texto miúdo (fonte do sistema; textLength segura a largura em qualquer aparelho) ----------
const FT = { sans: "'Nunito','Avenir Next','Segoe UI',Roboto,sans-serif", cond: "'Avenir Next Condensed','Roboto Condensed','Arial Narrow',sans-serif-condensed,sans-serif", serif: "Georgia,'Noto Serif','Times New Roman',serif", mao: "'Segoe Print','Bradley Hand','Marker Felt','Comic Sans MS',casual,cursive", maq: "'American Typewriter','Courier New',monospace" };
const LARG = { sans: 1, cond: 0.8, serif: 0.96, mao: 1.06, maq: 1 };
const LC = c => /[ijl.,:;!'’|·]/.test(c) ? 0.27 : /[ftrI \-()"“”]/.test(c) ? 0.33 : c === '\u2003' ? 1 : /[mw]/.test(c) ? 0.84 : /[MW]/.test(c) ? 0.9 : /[A-ZÀ-Ý&%]/.test(c) ? 0.66 : /[0-9$?]/.test(c) ? 0.57 : /[csxzvyk]/.test(c) ? 0.5 : 0.55;
const larg = (t, tam, f, ls = 0, neg) => { let s = 0; for (const c of String(t)) s += f === 'maq' ? 0.6 : LC(c); return s * LARG[f] * tam * (neg >= 700 ? 1.06 : 1) + ls * (String(t).length - 1); };
const txt = (t, x, y, tam, o = {}) => {
  if (!t) return '';
  const f = o.f || 'sans', ls = o.ls || 0; let w = larg(t, tam, f, ls, o.b), z = tam, L = ls;
  if (o.w && w > o.w) { const q = o.w / w; z = Math.max(tam * q, 3.4); L = ls * q; w = o.w; }
  return `<text x="${n2(x)}" y="${n2(y)}" font-family="${FT[f]}" font-size="${n2(z)}" font-weight="${o.b || 600}"${o.i ? ' font-style="italic"' : ''} fill="${o.c || '#fff'}" text-anchor="${o.a || 'middle'}"${L ? ` letter-spacing="${n2(L)}"` : ''}${o.op ? ` opacity="${o.op}"` : ''} textLength="${n2(o.fixo && o.w ? o.w : w)}" lengthAdjust="spacingAndGlyphs"${o.tr ? ` transform="${o.tr}"` : ''}>${B.esc(t)}</text>`;
};
const corta = (t, w, tam, f, ls, neg) => { const ws = String(t).split(' '), L = []; let c = ''; for (const p of ws) { const q = c ? c + ' ' + p : p; if (larg(q, tam, f, ls, neg) <= w || !c) c = q; else { L.push(c); c = p; } } if (c) L.push(c); return L; };
// parágrafo centralizado: devolve { s, y } (y da última linha)
const frase = (t, x, y, w, tam, o = {}) => { const L = corta(t, w, tam, o.f || 'sans', o.ls || 0, o.b), e = tam * (o.lh || 1.22), y0 = o.va === 'b' ? y - (L.length - 1) * e : o.va === 'm' ? y - (L.length - 1) * e / 2 : y; return { s: L.map((l, i) => txt(l, x, y0 + i * e, tam, Object.assign({ w }, o))).join(''), y: y0 + (L.length - 1) * e, y0, n: L.length }; };

// ======================================================================
// ELENCO: o avatar de verdade, com figurino, cara e luz de cena
// ======================================================================
const TINTA = '#1e1b2e', OURO = '#f2b632', BRANCO = '#f6f3ec';
const p_ = (d, c, ex = '') => `<path d="${d}" fill="${c}"${ex}/>`;
const l_ = (d, c, w, ex = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${ex}/>`;
const c_ = (x, y, r, c, ex = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"${ex}/>`;
const e_ = (x, y, a, b, c, ex = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"${ex}/>`;
const r_ = (x, y, w, h, c, r = 0, ex = '') => `<rect x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}"${r ? ` rx="${r}"` : ''} fill="${c}"${ex}/>`;
// estrela de n pontas
const astro = (x, y, a, b, n, c, rot = -90, ex = '') => { let d = ''; for (let i = 0; i < n * 2; i++) { const r = i % 2 ? b : a, t = (rot + i * 180 / n) * Math.PI / 180; d += (i ? 'L' : 'M') + n2(x + r * Math.cos(t)) + ' ' + n2(y + r * Math.sin(t)); } return p_(d + 'Z', c, ex); };

// peças que se repetem. g: { T topo da cabeça, L e R lados, cy, hr, nk pescoço, bw meia largura do ombro, f mulher, pele }
const copa = (g, c, base, alto = 10, i = 1) => p_(`M${g.L + i} ${g.T + base} Q${g.L + i} ${g.T - alto} 50 ${g.T - alto} Q${g.R - i} ${g.T - alto} ${g.R - i} ${g.T + base}Z`, c);
const aba = (g, c, y, x = 9, h = 4.5) => e_(50, g.T + y, g.hr + x, h, c);
const vCamisa = (g, c, d = 16) => p_(`M42 ${g.nk + 3} L50 ${g.nk + d} L58 ${g.nk + 3}Z`, c);
const gravata = (g, c) => p_(`M48.3 ${g.nk + 5} h3.4 l-.7 2.8 h-2z M49 ${g.nk + 7.8} h2 l2 13 l-3 4 l-3 -4z`, c);
const laco = (g, c) => p_(`M50 ${g.nk + 8} l-8 -4 v8z M50 ${g.nk + 8} l8 -4 v8z`, c) + c_(50, g.nk + 8, 1.8, mix(c, '#000000', 0.3));
const lapela = (g, c) => p_(`M42 ${g.nk + 3} L49 ${g.nk + 24} L38 ${g.nk + 17} L41 ${g.nk + 12} L36 ${g.nk + 9}Z M58 ${g.nk + 3} L51 ${g.nk + 24} L62 ${g.nk + 17} L59 ${g.nk + 12} L64 ${g.nk + 9}Z`, c);
const botoes = (g, c, y = 26, n = 3) => Array.from({ length: n }, (_, i) => c_(50, g.nk + y + i * 9, 1.5, c)).join('');
const colar = (g, c, n = 9) => Array.from({ length: n }, (_, i) => { const t = Math.PI * (0.12 + 0.76 * i / (n - 1)); return c_(n2(50 - Math.cos(t) * 13), n2(g.nk + 4 + Math.sin(t) * 9), 1.9, c); }).join('');
const colo = (g, c, prof = 15) => p_(`M${50 - g.bw + 10} ${g.nk + 14} Q50 ${g.nk + 14 + prof} ${50 + g.bw - 10} ${g.nk + 14} Q60 ${g.nk + 6} 50 ${g.nk + 5} Q40 ${g.nk + 6} ${50 - g.bw + 10} ${g.nk + 14}Z`, c);
const capa = (g, c, c2) => p_(`M${50 - g.bw - 9} 190 Q${50 - g.bw - 6} ${g.nk + 12} ${50 - 15} ${g.nk - 2} L${50 + 15} ${g.nk - 2} Q${50 + g.bw + 6} ${g.nk + 12} ${50 + g.bw + 9} 190Z`, c2 || c);
const golaAlta = (g, c, d) => p_(`M50 ${g.nk + 12} L${50 - 20} ${g.nk + 8} L${50 - 30} ${g.nk - 16} Q${50 - 27} ${g.nk - 2} ${50 - 13} ${g.nk + 3}Z M50 ${g.nk + 12} L70 ${g.nk + 8} L80 ${g.nk - 16} Q77 ${g.nk - 2} 63 ${g.nk + 3}Z`, c) + (d || '');
const listra = (g, c, w = 4, y0 = 16, n = 9, gap = 9) => Array.from({ length: n }, (_, i) => r_(50 - g.bw - 4, g.nk + y0 + i * gap, g.bw * 2 + 8, w, c)).join('');
const HEROIS = {
  caatinga: { c: '#d9822b', k: '#7a2f18', m: '#8c3b1e', e: x => p_('M48 0 v14 h4 v-14z M43 3 v5 h5 v3 h-8 v-8z M57 1 v5 h-5 v3 h8 v-8z', '#2f7d3a').replace(/M/g, 'M') },
  rapadura: { c: '#8a4b1f', k: '#e8b04a', m: '#5a2d0f', e: () => p_('M42 2 l8 -3 l8 3 v9 l-8 3 l-8 -3z', '#5a2d0f') + l_('M42 2 l8 3 l8 -3 M50 5 v9', '#c98a3c', 1.2) },
  marmita: { c: '#2b6fb3', k: '#d7dde6', m: '#1b3f73', e: () => r_(41, 2, 18, 10, '#d7dde6', 2) + r_(40, 0, 20, 4, '#aab4c2', 1.5) },
  sindico: { c: '#2f8f6b', k: '#f2b632', m: '#1d5a45', e: () => c_(46, 5, 4, 'none', ` stroke="${OURO}" stroke-width="2.4"`) + l_('M50 5 h10 M57 5 v4 M60 5 v3', OURO, 2.4) },
  enxurrada: { c: '#1f8fc4', k: '#0d4f7c', m: '#0a3a5c', e: () => p_('M50 -3 q8 9 8 13 a8 8 0 0 1 -16 0 q0 -4 8 -13z', '#dff4ff') },
  vigia: { c: '#4a3f8f', k: '#1d1740', m: '#1d1740', e: () => p_('M40 6 q10 -9 20 0 q-10 9 -20 0z', '#fff3b0') + c_(50, 6, 3.4, '#1d1740') }
};
// cada figurino devolve { c: cor do corpo, b: sobre o corpo, h: sobre a cabeça, a: atrás de tudo }
const FIG = {
  basico: g => ({ c: '#e8623f', b: l_(`M43 ${g.nk + 5} q7 6 14 0`, '#b5421f', 2) }),
  terno: g => ({ c: '#27334a', b: vCamisa(g, BRANCO, 24) + lapela(g, '#1b2436') + (g.f ? c_(50, g.nk + 9, 1.8, OURO) : gravata(g, '#b8322f')) + botoes(g, '#111827', 32) }),
  gala: g => g.f ? { c: g.pele, b: p_(`M${50 - g.bw + 4} 190 L${50 - g.bw + 7} ${g.nk + 22} Q36 ${g.nk + 13} 50 ${g.nk + 21} Q64 ${g.nk + 13} ${50 + g.bw - 7} ${g.nk + 22} L${50 + g.bw - 4} 190Z`, '#b3203a') + p_(`M${50 - g.bw + 7} ${g.nk + 22} Q36 ${g.nk + 13} 50 ${g.nk + 21} Q64 ${g.nk + 13} ${50 + g.bw - 7} ${g.nk + 22} l0 4 Q64 ${g.nk + 18} 50 ${g.nk + 26} Q36 ${g.nk + 18} ${50 - g.bw + 7} ${g.nk + 26}Z`, '#e0476a') + colar(g, '#fff7dc') } : { c: '#15161d', b: vCamisa(g, BRANCO, 26) + lapela(g, '#2a2b36') + laco(g, '#0b0b10') + botoes(g, '#15161d', 16, 2) + p_(`M66 ${g.nk + 20} l6 -4 l3 5z`, BRANCO) },
  jaleco: g => ({ c: '#eef3f6', b: vCamisa(g, '#6fb7c9', 16) + l_(`M42 ${g.nk + 4} L48 ${g.nk + 60} M58 ${g.nk + 4} L52 ${g.nk + 60}`, '#c5d0d8', 1.6) + l_(`M39 ${g.nk + 5} q-4 14 5 18 M61 ${g.nk + 5} q4 14 -5 16`, '#39414f', 2.2) + c_(44, g.nk + 24, 3.4, '#8a95a5') + r_(62, g.nk + 26, 12, 9, '#d8e2e8', 1) + l_(`M65 ${g.nk + 23} v6`, '#e0453a', 1.8) }),
  farda: g => ({ c: '#33507a', b: vCamisa(g, '#26406a', 9) + p_(`M33 ${g.nk + 15} l5 -3 l5 3 v5 q-5 5 -10 0z`, OURO) + r_(58, g.nk + 17, 15, 4, '#dfe6ef', 1) + botoes(g, '#dfe6ef', 18), h: copa(g, '#26406a', 4, 11, 0) + r_(g.L - 1, g.T + 1, g.hr * 2 + 2, 5, '#15233d', 2) + p_(`M${g.L + 3} ${g.T + 5} Q50 ${g.T + 14} ${g.R - 3} ${g.T + 5}Z`, '#0e1728') + astro(50, g.T - 4, 4.6, 2, 5, OURO) }),
  detetive: g => ({ c: '#a98a5e', b: vCamisa(g, BRANCO, 18) + gravata(g, '#3a3340') + p_(`M50 ${g.nk + 26} L40 ${g.nk + 2} L25 ${g.nk + 7} L30 ${g.nk + 24}Z M50 ${g.nk + 26} L60 ${g.nk + 2} L75 ${g.nk + 7} L70 ${g.nk + 24}Z`, '#8d7049') + botoes(g, '#5a452b', 34, 2), h: aba(g, '#4a3b30', 5, 11, 5) + p_(`M${g.L + 1} ${g.T + 4} Q${g.L + 3} ${g.T - 13} 43 ${g.T - 12} Q50 ${g.T - 8} 57 ${g.T - 12} Q${g.R - 3} ${g.T - 13} ${g.R - 1} ${g.T + 4}Z`, '#5d4b3d') + r_(g.L + 1.5, g.T - 1, g.hr * 2 - 3, 5, '#2c221b') }),
  cangaco: g => ({ c: '#b98a52', b: l_(`M${50 - g.bw + 8} ${g.nk + 12} L${50 + g.bw - 16} 150 M${50 + g.bw - 8} ${g.nk + 12} L${50 - g.bw + 16} 150`, '#5b3417', 7) + l_(`M${50 - g.bw + 8} ${g.nk + 12} L${50 + g.bw - 16} 150 M${50 + g.bw - 8} ${g.nk + 12} L${50 - g.bw + 16} 150`, OURO, 2, ' stroke-dasharray="1 5"') + p_(`M36 ${g.nk + 3} Q50 ${g.nk + 14} 64 ${g.nk + 3} L50 ${g.nk + 21}Z`, '#c22f2f') + c_(50, g.nk + 10, 2.4, OURO), h: p_(`M${g.L - 11} ${g.T + 8} Q${g.L - 9} ${g.T - 17} 50 ${g.T - 18} Q${g.R + 9} ${g.T - 17} ${g.R + 11} ${g.T + 8} Q50 ${g.T - 4} ${g.L - 11} ${g.T + 8}Z`, '#7a4a22') + l_(`M${g.L - 10} ${g.T + 6} Q50 ${g.T - 6} ${g.R + 10} ${g.T + 6}`, '#5b3417', 2.6) + astro(50, g.T - 9, 5, 2.2, 6, OURO) + astro(34, g.T - 5, 3.4, 1.5, 5, OURO) + astro(66, g.T - 5, 3.4, 1.5, 5, OURO) }),
  vaqueiro: g => ({ c: '#8a5a33', b: p_(`M42 ${g.nk + 3} L50 ${g.nk + 18} L58 ${g.nk + 3}Z`, '#d9c29a') + l_(`M50 ${g.nk + 18} V190`, '#5b3417', 2) + l_(`M46 ${g.nk + 26} l8 5 M54 ${g.nk + 26} l-8 5 M46 ${g.nk + 37} l8 5 M54 ${g.nk + 37} l-8 5`, '#e0c08a', 1.4), h: aba(g, '#6b4122', 6, 12, 5) + copa(g, '#8a5a33', 5, 11, 2) + l_(`M${g.L + 2} ${g.T + 3} Q50 ${g.T + 9} ${g.R - 2} ${g.T + 3}`, '#4b2c14', 2.4) }),
  cowboy: g => ({ c: '#a33b2e', b: p_(`M34 ${g.nk + 6} Q50 ${g.nk + 12} 66 ${g.nk + 6} L50 ${g.nk + 27}Z`, '#e8c14a') + astro(68, g.nk + 24, 6, 2.6, 5, OURO), h: p_(`M${g.L - 14} ${g.T - 1} Q${g.L - 6} ${g.T + 11} 50 ${g.T + 9} Q${g.R + 6} ${g.T + 11} ${g.R + 14} ${g.T - 1} Q${g.R + 2} ${g.T + 5} 50 ${g.T + 4} Q${g.L - 2} ${g.T + 5} ${g.L - 14} ${g.T - 1}Z`, '#5b3a20') + p_(`M${g.L + 3} ${g.T + 6} Q${g.L + 3} ${g.T - 18} 42 ${g.T - 15} Q50 ${g.T - 9} 58 ${g.T - 15} Q${g.R - 3} ${g.T - 18} ${g.R - 3} ${g.T + 6}Z`, '#6d4728') + r_(g.L + 3, g.T + 0.5, g.hr * 2 - 6, 4, '#2c1a0d') }),
  caipira: g => ({ c: '#c8423a', b: listra(g, '#8f2a25', 2.4, 12, 12, 8) + [22, 36, 64, 78].map(x => r_(x, g.nk + 6, 2.4, 120, '#8f2a25')).join('') + p_(`M42 ${g.nk + 3} L50 ${g.nk + 11} L58 ${g.nk + 3}Z`, g.pele) + r_(64, g.nk + 26, 9, 9, '#3f6fb0', 0, ' transform="rotate(8 68 98)"'), h: aba(g, '#d9b45a', 6, 12, 5) + copa(g, '#ecca74', 6, 11, 3) + r_(g.L + 3, g.T + 1, g.hr * 2 - 6, 3.6, '#a2412c') + l_(`M${g.R + 5} ${g.T + 5} l5 -4 M${g.R + 6} ${g.T + 7} l6 0`, '#d9b45a', 1.4) }),
  heroi: (g, k) => { const h = HEROIS[k] || HEROIS.caatinga; return { c: h.c, a: capa(g, h.k), b: p_(`M${50 - g.bw + 6} ${g.nk + 14} Q30 ${g.nk + 5} 40 ${g.nk + 5} L50 ${g.nk + 12} L60 ${g.nk + 5} Q70 ${g.nk + 5} ${50 + g.bw - 6} ${g.nk + 14} L${50 + g.bw - 14} ${g.nk + 15} L50 ${g.nk + 17} L${50 - g.bw + 14} ${g.nk + 15}Z`, h.k) + e_(50, g.nk + 30, 15, 12, '#fff6dc') + `<g transform="translate(0 ${g.nk + 24})">${h.e(g)}</g>`, h: p_(`M${g.L + 1} ${g.cy - 6} Q50 ${g.cy - 13} ${g.R - 1} ${g.cy - 6} L${g.R - 1} ${g.cy + 6} Q59 ${g.cy + 12} 50 ${g.cy + 4} Q41 ${g.cy + 12} ${g.L + 1} ${g.cy + 6}Z M35 ${g.cy + 1} q6 -7 12 0 q-6 6 -12 0z M53 ${g.cy + 1} q6 -7 12 0 q-6 6 -12 0z`, h.m, ' fill-rule="evenodd"') }; },
  vilao: g => ({ c: '#1b1a24', a: capa(g, '#2a1233'), b: golaAlta(g, '#5a1846') + p_(`M42 ${g.nk + 6} L50 ${g.nk + 20} L58 ${g.nk + 6}Z`, '#38102c') + c_(50, g.nk + 15, 3.2, '#d6284b') + c_(49, g.nk + 14, 1, '#ff9fb0') }),
  vilachique: g => ({ c: '#15151b', b: g.f ? colo(g, g.pele, 13) + colar(g, '#f6efe0', 11) + p_(`M${50 - g.bw - 2} ${g.nk + 20} Q24 ${g.nk + 4} 34 ${g.nk + 12} Q30 ${g.nk + 34} ${50 - g.bw - 2} ${g.nk + 46}Z M${50 + g.bw + 2} ${g.nk + 20} Q76 ${g.nk + 4} 66 ${g.nk + 12} Q70 ${g.nk + 34} ${50 + g.bw + 2} ${g.nk + 46}Z`, '#efe6d6') : vCamisa(g, '#3a0f1a', 26) + lapela(g, '#2b2b35') + p_(`M64 ${g.nk + 21} l7 -3 l1 6z`, '#c22f4a') }),
  vampiro: g => ({ c: '#17161f', a: capa(g, '#6e1020', '#17161f'), b: golaAlta(g, '#8f1626') + vCamisa(g, BRANCO, 22) + laco(g, '#8f1626'), h: p_(`M45.5 ${g.cy + 14.4} l1.6 4.4 l1.6 -4z M51.3 ${g.cy + 14.8} l1.6 4 l1.6 -4.4z`, '#ffffff') }),
  bruxa: g => ({ c: '#3b2a55', b: golaAlta(g, '#5c3f86') + c_(50, g.nk + 14, 3, '#79d45c'), h: aba(g, '#2a1d40', 6, 14, 5.5) + p_(`M${g.L + 4} ${g.T + 5} Q44 ${g.T - 14} 58 ${g.T - 38} Q58 ${g.T - 14} ${g.R - 4} ${g.T + 5}Z`, '#3b2a55') + r_(g.L + 5, g.T - 1, g.hr * 2 - 10, 5, '#79d45c') }),
  coroa: g => ({ c: '#7c1f3a', a: capa(g, '#7c1f3a'), b: p_(`M${50 - g.bw + 2} ${g.nk + 24} Q28 ${g.nk + 6} 42 ${g.nk + 4} L50 ${g.nk + 14} L58 ${g.nk + 4} Q72 ${g.nk + 6} ${50 + g.bw - 2} ${g.nk + 24} Q50 ${g.nk + 34} ${50 - g.bw + 2} ${g.nk + 24}Z`, '#f4efe4') + [[26, 17], [36, 22], [50, 25], [64, 22], [74, 17], [42, 14], [58, 14]].map(q => e_(q[0], g.nk + q[1], 1.1, 2, '#2b2230')).join('') + c_(50, g.nk + 16, 3, OURO), h: p_(`M33 ${g.T + 5} L30 ${g.T - 13} L41 ${g.T - 4} L50 ${g.T - 18} L59 ${g.T - 4} L70 ${g.T - 13} L67 ${g.T + 5} Q50 ${g.T + 1} 33 ${g.T + 5}Z`, OURO) + c_(50, g.T - 18, 2.6, '#d6284b') + c_(30, g.T - 13, 2, '#3f8fd6') + c_(70, g.T - 13, 2, '#3f8fd6') + l_(`M34 ${g.T + 2} Q50 ${g.T - 2} 66 ${g.T + 2}`, '#b97f13', 1.6) }),
  nobre: g => ({ c: '#6b2f4f', b: `<g fill="${BRANCO}" stroke="#d8d0bf" stroke-width=".8">${Array.from({ length: 9 }, (_, i) => { const t = Math.PI * (i / 8); return `<ellipse cx="${n2(50 - Math.cos(t) * 24)}" cy="${n2(g.nk + 4 + Math.sin(t) * 7)}" rx="5.4" ry="6.6"/>`; }).join('')}</g>` + botoes(g, OURO, 24, 4) + l_(`M40 ${g.nk + 20} V190 M60 ${g.nk + 20} V190`, OURO, 1.4), h: `<g fill="#efe9dc" stroke="#cfc5b0" stroke-width=".9">${[[-24, 6], [-26, 17], [-24, 28], [24, 6], [26, 17], [24, 28], [-19, -6], [19, -6], [-11, -14], [0, -17], [11, -14]].map(q => `<circle cx="${50 + q[0]}" cy="${g.cy - 9 + q[1]}" r="7.4"/>`).join('')}</g>` }),
  pirata: g => ({ c: '#7a1f1f', b: vCamisa(g, BRANCO, 20) + lapela(g, '#571313') + botoes(g, OURO, 28, 4), h: p_(`M${g.L - 10} ${g.T + 6} Q${g.L} ${g.T - 18} 50 ${g.T - 15} Q${g.R} ${g.T - 18} ${g.R + 10} ${g.T + 6} Q50 ${g.T - 6} ${g.L - 10} ${g.T + 6}Z`, '#1c1a22') + l_(`M${g.L - 9} ${g.T + 5} Q50 ${g.T - 7} ${g.R + 9} ${g.T + 5}`, OURO, 1.8) + c_(50, g.T - 8, 3.4, BRANCO) + l_(`M45 ${g.T - 3.5} l10 -4 M55 ${g.T - 3.5} l-10 -4`, BRANCO, 1.6) + l_(`M${g.L + 1} ${g.cy - 7} L${g.R - 1} ${g.cy + 1}`, '#111', 1.8) + e_(59, g.cy + 1, 6, 5.4, '#111') }),
  astro: g => ({ c: '#e6ebf2', b: l_(`M30 ${g.nk + 6} q20 11 40 0`, '#8f9bab', 6) + r_(38, g.nk + 24, 24, 14, '#cdd5df', 2) + c_(44, g.nk + 31, 2.4, '#e0453a') + c_(51, g.nk + 31, 2.4, OURO) + r_(56, g.nk + 29, 4, 4, '#3f8fd6') + r_(68, g.nk + 14, 9, 6, '#2f6fd6', 1), h: `<circle cx="50" cy="${g.cy + 1}" r="${g.hr + 12}" fill="#cfeaff" fill-opacity=".2" stroke="#dfe6ee" stroke-width="5"/>` + l_(`M${g.L - 3} ${g.cy - 7} q4 -15 19 -20`, '#ffffff', 3, ' opacity=".8"') }),
  robo: g => ({ c: '#8b98a8', met: 1, b: r_(34, g.nk + 18, 32, 22, '#5f6b7a', 3) + [40, 50, 60].map((x, i) => c_(x, g.nk + 26, 2.8, ['#e0453a', OURO, '#4fd08a'][i])).join('') + l_(`M38 ${g.nk + 34} h24`, '#c9d3dd', 1.6), h: l_(`M50 ${g.T} v-13`, '#5f6b7a', 2.6) + c_(50, g.T - 15, 3.8, '#e0453a') + r_(g.L - 5, g.cy - 3, 6, 13, '#5f6b7a', 2) + r_(g.R - 1, g.cy - 3, 6, 13, '#5f6b7a', 2) + l_(`M36 ${g.cy + 18} h28`, '#5f6b7a', 1.4) + [38, 62].map(x => c_(x, g.cy - 13, 1.4, '#5f6b7a')).join('') }),
  et: g => ({ c: '#5a4fa0', verde: 1, b: golaAlta(g, '#7d70cf') + c_(50, g.nk + 20, 5, '#b6ff6a'), h: l_(`M40 ${g.T + 3} Q36 ${g.T - 10} 30 ${g.T - 14} M60 ${g.T + 3} Q64 ${g.T - 10} 70 ${g.T - 14}`, '#7fbf5c', 2.6) + c_(30, g.T - 15, 4.4, '#b6ff6a') + c_(70, g.T - 15, 4.4, '#b6ff6a') }),
  zumbi: g => ({ c: '#6a6f57', verde: 1, b: p_(`M20 104 l6 -14 l5 16 l7 -12 l4 18 l-22 60z`, '#4b4f3c') + l_(`M43 ${g.nk + 5} q7 7 14 0`, '#3f4332', 2), h: l_(`M36 ${g.cy - 15} l11 3 M39 ${g.cy - 17} l-1 6 M43 ${g.cy - 16} l-1 6 M61 ${g.cy + 9} l6 8 M61 ${g.cy + 14} l6 -2 M64 ${g.cy + 18} l5 -3`, '#3a3f2d', 1.5) }),
  fantasma: g => ({ c: '#dfe8ee', palido: 1, b: p_(`M42 ${g.nk + 4} L50 ${g.nk + 12} L58 ${g.nk + 4}Z`, '#c0ccd6') + l_(`M30 ${g.nk + 20} Q34 120 28 170 M50 ${g.nk + 24} V180 M70 ${g.nk + 20} Q66 120 72 170`, '#c0ccd6', 2) }),
  noivo: g => g.f ? { c: '#fbf7ef', a: p_(`M${g.L - 7} ${g.T + 12} Q50 ${g.T - 18} ${g.R + 7} ${g.T + 12} L${g.R + 22} 170 L${g.L - 22} 170Z`, '#ffffff', ' opacity=".72"'), b: colo(g, g.pele, 11) + l_(`M${50 - g.bw + 10} ${g.nk + 15} Q50 ${g.nk + 29} ${50 + g.bw - 10} ${g.nk + 15}`, '#dfd5c2', 2.4) + colar(g, '#ffffff', 9), h: [[-15, 3], [-9, -1], [-3, -3], [3, -3], [9, -1], [15, 3]].map((q, i) => c_(50 + q[0], g.T + 2 + q[1], 3.2, i % 2 ? '#f4a9bd' : '#ffffff') + c_(50 + q[0], g.T + 2 + q[1], 1.1, OURO)).join('') } : { c: '#3d4457', b: vCamisa(g, BRANCO, 24) + lapela(g, '#2b3142') + laco(g, '#e8e2d3') + c_(68, g.nk + 20, 3.6, '#d6284b') + p_(`M68 ${g.nk + 23} l-3 7 l5 -1z`, '#3f8f4a') },
  chef: g => ({ c: '#f7f5f0', b: l_(`M42 ${g.nk + 4} L58 ${g.nk + 26} V190`, '#cfd4d8', 1.6) + [16, 28, 40].map(y => c_(45, g.nk + y + 8, 1.7, '#8d97a3') + c_(63, g.nk + y + 8, 1.7, '#8d97a3')).join('') + p_(`M38 ${g.nk + 3} Q50 ${g.nk + 14} 62 ${g.nk + 3} L55 ${g.nk + 15} L45 ${g.nk + 15}Z`, '#d6392f'), h: p_(`M${g.L + 4} ${g.T + 7} v-9 h${g.hr * 2 - 8} v9z`, '#ffffff', ' stroke="#d9dde0"') + c_(38, g.T - 9, 10, '#ffffff') + c_(50, g.T - 14, 12, '#ffffff') + c_(62, g.T - 9, 10, '#ffffff') + l_(`M44 ${g.T - 6} v6 M50 ${g.T - 8} v8 M56 ${g.T - 6} v6`, '#d9dde0', 1.4) }),
  fe: g => g.f ? { c: '#2b2a33', a: '', b: p_(`M36 ${g.nk + 2} Q50 ${g.nk + 20} 64 ${g.nk + 2} L66 ${g.nk + 13} Q50 ${g.nk + 28} 34 ${g.nk + 13}Z`, '#f4f1ea') + l_(`M50 ${g.nk + 26} v20 M43 ${g.nk + 33} h14`, OURO, 2.4), h: p_(`M${g.L - 5} ${g.nk + 6} Q${g.L - 9} ${g.T - 9} 50 ${g.T - 10} Q${g.R + 9} ${g.T - 9} ${g.R + 5} ${g.nk + 6} L${g.R - 1} ${g.nk - 2} Q${g.R + 3} ${g.T + 3} 50 ${g.T + 4} Q${g.L - 3} ${g.T + 3} ${g.L + 1} ${g.nk - 2}Z`, '#2b2a33') + l_(`M${g.L - 1} ${g.cy + 4} Q${g.L} ${g.T + 5} 50 ${g.T + 5} Q${g.R} ${g.T + 5} ${g.R + 1} ${g.cy + 4}`, '#f4f1ea', 4) } : { c: '#23222b', b: r_(41, g.nk + 3, 18, 7, '#23222b', 2) + r_(46, g.nk + 3.5, 8, 6, '#ffffff', 1) + botoes(g, '#4a4956', 20, 6) },
  mergulho: g => ({ c: '#1c6f8f', b: l_(`M50 ${g.nk + 6} V190`, '#e8b73a', 3) + l_(`M${50 - g.bw + 12} ${g.nk + 12} L42 190 M${50 + g.bw - 12} ${g.nk + 12} L58 190`, '#124d64', 3), h: l_(`M${g.L} ${g.cy - 3} h-3 M${g.R} ${g.cy - 3} h3`, '#26303f', 4) + `<rect x="${g.L + 4}" y="${g.cy - 9}" width="${g.hr * 2 - 8}" height="18" rx="8" fill="#bfeaf5" fill-opacity=".35" stroke="#26303f" stroke-width="3.4"/>` + l_(`M${g.R + 4} ${g.cy + 14} V${g.T - 12}`, '#e8b73a', 4) }),
  atleta: g => ({ c: '#f2c23a', b: l_(`M42 ${g.nk + 4} L50 ${g.nk + 12} L58 ${g.nk + 4}`, '#23804f', 3.4) + txt('10', 50, g.nk + 42, 24, { c: '#23804f', b: 900, f: 'cond' }) + r_(50 - g.bw - 4, g.nk + 22, 11, 5, '#23804f') + r_(50 + g.bw - 7, g.nk + 22, 11, 5, '#23804f'), h: r_(g.L + 1, g.cy - 17, g.hr * 2 - 2, 5.5, '#ffffff', 2) }),
  lutador: g => ({ c: g.pele, b: l_(`M36 ${g.nk + 34} q14 7 28 0`, mix(g.pele, '#000000', 0.25), 2) + p_(`M${50 - g.bw - 3} 190 L${50 - g.bw + 2} ${g.nk + 12} L34 ${g.nk + 6} Q40 ${g.nk + 40} 47 190Z M${50 + g.bw + 3} 190 L${50 + g.bw - 2} ${g.nk + 12} L66 ${g.nk + 6} Q60 ${g.nk + 40} 53 190Z`, '#b5202c') + (g.f ? r_(35, g.nk + 20, 30, 60, '#22222a', 4) : ''), h: r_(g.L, g.cy - 17, g.hr * 2, 6, '#b5202c', 2) }),
  motoboy: g => ({ c: '#e8562f', b: l_(`M50 ${g.nk + 6} V190`, '#26303f', 2.4) + r_(50 - g.bw - 3, g.nk + 26, g.bw * 2 + 6, 6, '#f7e463') + golaAlta(g, '#c2431f').replace(/-16/g, '-4'), h: p_(`M${g.L - 5} ${g.cy + 8} Q${g.L - 7} ${g.T - 9} 50 ${g.T - 9} Q${g.R + 7} ${g.T - 9} ${g.R + 5} ${g.cy + 8} L${g.R - 1} ${g.cy + 8} Q${g.R - 1} ${g.T + 9} 50 ${g.T + 9} Q${g.L + 1} ${g.T + 9} ${g.L + 1} ${g.cy + 8}Z`, '#26303f') + l_(`M${g.L - 2} ${g.cy - 12} Q50 ${g.T - 6} ${g.R + 2} ${g.cy - 12}`, '#f7e463', 3) }),
  avental: g => ({ c: '#7ea4c9', b: l_(`M42 ${g.nk + 4} q8 7 16 0`, '#5d83a8', 2) + p_(`M34 ${g.nk + 20} h32 v120 h-32z`, '#f6f0e2') + l_(`M35 ${g.nk + 20} L40 ${g.nk + 4} M65 ${g.nk + 20} L60 ${g.nk + 4}`, '#f6f0e2', 3) + [[42, 32], [56, 30], [48, 44], [60, 46]].map(q => c_(q[0], g.nk + q[1], 2.4, '#d6392f')).join('') + l_(`M40 ${g.nk + 56} h20`, '#d9cfb8', 2) }),
  bobs: g => ({ c: '#e58fb0', b: p_(`M42 ${g.nk + 3} L50 ${g.nk + 20} L58 ${g.nk + 3} L64 ${g.nk + 5} L50 ${g.nk + 32} L36 ${g.nk + 5}Z`, '#f7d3df') + [[28, 26], [70, 28], [34, 44], [64, 46]].map(q => c_(q[0], g.nk + q[1], 2.6, '#f7d3df')).join(''), h: [[-17, 2], [-9, -4], [0, -6], [9, -4], [17, 2]].map(q => r_(50 + q[0] - 5, g.T + q[1] - 3, 10, 9, '#7fd0e0', 3) + l_(`M${50 + q[0] - 3.4} ${g.T + q[1] + 1.4} h6.8`, '#4aa3b5', 1.2)).join('') }),
  rica: g => ({ c: '#5b3b77', b: g.f ? colo(g, g.pele, 11) + colar(g, '#fff7dc', 11) + p_(`M${50 - g.bw - 3} 190 L${50 - g.bw} ${g.nk + 16} Q26 ${g.nk + 5} 33 ${g.nk + 10} Q38 ${g.nk + 60} 36 190Z M${50 + g.bw + 3} 190 L${50 + g.bw} ${g.nk + 16} Q74 ${g.nk + 5} 67 ${g.nk + 10} Q62 ${g.nk + 60} 64 190Z`, '#e9dcc4') : vCamisa(g, '#f3e9ff', 22) + lapela(g, '#3f2856') + p_(`M42 ${g.nk + 4} Q50 ${g.nk + 16} 58 ${g.nk + 4} L54 ${g.nk + 18} L46 ${g.nk + 18}Z`, OURO), h: g.f ? e_(56, g.T + 3, g.hr + 9, 6, '#5b3b77', ` transform="rotate(-9 56 ${g.T})"`) + p_(`M38 ${g.T + 2} Q42 ${g.T - 14} 60 ${g.T - 13} Q72 ${g.T - 11} 72 ${g.T - 1}Z`, '#7a529d') + p_(`M66 ${g.T - 4} q14 -22 20 -16 q-2 12 -16 18z`, '#f2b632') : aba(g, '#e9e2d0', 5, 9, 4.4) + copa(g, '#f6f1e2', 5, 11, 2) + r_(g.L + 2, g.T, g.hr * 2 - 4, 4.4, '#3f2856') }),
  malandro: g => ({ c: '#f3efe6', b: p_(`M40 ${g.nk + 3} L50 ${g.nk + 40} L60 ${g.nk + 3}Z`, '#c8302f') + l_(`M43 ${g.nk + 11} h14 M45 ${g.nk + 18} h10 M47 ${g.nk + 25} h6`, '#ffffff', 2.4) + lapela(g, '#dcd5c5'), h: aba(g, '#efe8d8', 5, 10, 4.6) + copa(g, '#fbf7ee', 5, 11, 2) + r_(g.L + 2, g.T - 0.5, g.hr * 2 - 4, 5, '#c8302f') }),
  jaqueta: g => ({ c: '#2a2730', b: vCamisa(g, '#d9d4cb', 22) + p_(`M42 ${g.nk + 3} L49 ${g.nk + 26} L30 ${g.nk + 20} L36 ${g.nk + 6}Z M58 ${g.nk + 3} L51 ${g.nk + 26} L70 ${g.nk + 20} L64 ${g.nk + 6}Z`, '#403b49') + l_(`M50 ${g.nk + 26} V190 M30 ${g.nk + 46} l10 -5 M70 ${g.nk + 46} l-10 -5`, '#a9a4b5', 1.8) }),
  regata: g => ({ c: g.pele, b: p_(`M31 190 L33 ${g.nk + 30} Q38 ${g.nk + 20} 37 ${g.nk + 7} L42 ${g.nk + 5} Q50 ${g.nk + 26} 58 ${g.nk + 5} L63 ${g.nk + 7} Q62 ${g.nk + 20} 67 ${g.nk + 30} L69 190Z`, '#e9e5da') + p_(`M40 ${g.nk + 40} l8 -4 l3 7 l-9 5z M56 ${g.nk + 28} l5 2 l-3 6z`, '#8a7f70') + l_(`M18 ${g.nk + 30} l9 5 M20 ${g.nk + 36} l6 3`, '#a8322c', 1.8), h: r_(g.L, g.cy - 17, g.hr * 2, 6, '#c22f2f', 2) + p_(`M${g.R - 1} ${g.cy - 15} l13 -5 l-3 6 l6 3 l-15 3z`, '#c22f2f') + l_(`M36 ${g.cy + 7} l6 3`, '#a8322c', 1.8) }),
  gladiador: g => ({ c: '#a9752e', b: p_(`M24 ${g.nk + 24} Q50 ${g.nk + 40} 76 ${g.nk + 24} L72 190 H28Z`, '#8a5a20') + l_(`M50 ${g.nk + 14} V190`, '#6b4416', 2) + c_(24, g.nk + 18, 7, '#d8a646') + c_(76, g.nk + 18, 7, '#d8a646') + p_(`M${50 + g.bw - 4} ${g.nk + 16} L${50 + g.bw + 8} 190 H62 L70 ${g.nk + 10}Z`, '#9e1f28'), h: p_(`M${g.L - 3} ${g.cy + 12} Q${g.L - 6} ${g.T - 7} 50 ${g.T - 7} Q${g.R + 6} ${g.T - 7} ${g.R + 3} ${g.cy + 12} L${g.R - 6} ${g.cy + 15} L${g.R - 4} ${g.cy - 8} Q50 ${g.T + 8} ${g.L + 4} ${g.cy - 8} L${g.L + 6} ${g.cy + 15}Z`, '#d8a646') + p_(`M44 ${g.T - 4} Q38 ${g.T - 24} 62 ${g.T - 20} Q80 ${g.T - 12} 78 ${g.T + 14} Q70 ${g.T - 4} 56 ${g.T - 5}Z`, '#b5202c') }),
  mascara: g => ({ c: '#18161f', a: capa(g, '#3a0f1a'), b: golaAlta(g, '#2a2733') + vCamisa(g, BRANCO, 20) + laco(g, '#111'), h: p_(`M50 ${g.cy - 14} Q${g.R + 1} ${g.cy - 16} ${g.R - 1} ${g.cy + 4} Q${g.R - 3} ${g.cy + 15} 57 ${g.cy + 13} Q52 ${g.cy + 8} 50 ${g.cy + 2}Z M54.5 ${g.cy + 1} q5 -5 9.6 0 q-5 4.4 -9.6 0z`, '#f6f3ec', ' fill-rule="evenodd" stroke="#cfc8b8" stroke-width=".8"') }),
  palhaco: g => ({ c: '#f2c23a', b: [[30, 30], [66, 26], [44, 46], [72, 48]].map((q, i) => c_(q[0], g.nk + q[1], 5, ['#e0453a', '#3f8fd6', '#3fa35a', '#e0453a'][i])).join('') + `<g fill="#ffffff" stroke="#d9d4c8" stroke-width=".8">${[-20, -12, -4, 4, 12, 20].map(x => `<circle cx="${50 + x}" cy="${g.nk + 7 - Math.abs(x) / 5}" r="5.4"/>`).join('')}</g>`, h: [[-24, -4], [-27, 6], [-21, -13], [24, -4], [27, 6], [21, -13]].map(q => c_(50 + q[0], g.cy + q[1], 7.6, '#e0453a')).join('') + c_(50, g.cy + 6, 5.2, '#e0301f') + c_(48.4, g.cy + 4.4, 1.4, '#ffb3a8') + p_(`M44 ${g.T} l6 -16 l6 16z`, '#3f8fd6') + c_(50, g.T - 16, 3, '#ffffff') }),
  pijama: g => ({ c: '#9cc3e6', b: listra(g, '#7fa9d1', 2.4, 14, 12, 8) + p_(`M42 ${g.nk + 3} L50 ${g.nk + 12} L58 ${g.nk + 3} L62 ${g.nk + 8} L50 ${g.nk + 18} L38 ${g.nk + 8}Z`, '#ffffff') + botoes(g, '#ffffff', 24, 4), h: p_(`M${g.L + 1} ${g.T + 7} Q${g.L + 2} ${g.T - 12} 52 ${g.T - 14} Q78 ${g.T - 18} 84 ${g.T + 14} Q74 ${g.T - 2} ${g.R - 1} ${g.T + 7}Z`, '#5f8cc0') + r_(g.L, g.T + 3, g.hr * 2, 6, '#ffffff', 3) + c_(84, g.T + 15, 4.6, '#ffffff') }),
  escola: g => ({ c: '#f7f7f4', b: r_(50 - g.bw - 3, g.nk + 10, 14, 150, '#2f6fd6') + r_(50 + g.bw - 11, g.nk + 10, 14, 150, '#2f6fd6') + l_(`M42 ${g.nk + 4} L50 ${g.nk + 12} L58 ${g.nk + 4}`, '#2f6fd6', 3) + c_(62, g.nk + 24, 3.6, OURO) + l_(`M30 ${g.nk + 10} Q32 ${g.nk + 40} 30 190 M70 ${g.nk + 10} Q68 ${g.nk + 40} 70 190`, '#e0562f', 5) }),
  aventura: g => ({ c: '#b7925a', b: vCamisa(g, '#e9ddc3', 13) + r_(28, g.nk + 26, 14, 12, '#9c7843', 2) + r_(58, g.nk + 26, 14, 12, '#9c7843', 2) + l_(`M${50 - g.bw + 8} ${g.nk + 12} L68 190`, '#5b3a1c', 4) + p_(`M38 ${g.nk + 3} Q50 ${g.nk + 13} 62 ${g.nk + 3} L50 ${g.nk + 17}Z`, '#c8542f'), h: aba(g, '#8d6c3c', 6, 11, 5) + copa(g, '#a98449', 6, 11, 1) + r_(g.L + 1, g.T + 1, g.hr * 2 - 2, 4, '#5b3a1c') }),
  rock: g => ({ c: '#1b1820', b: p_(`M38 ${g.nk + 4} L50 ${g.nk + 44} L62 ${g.nk + 4}Z`, g.pele) + lapela(g, '#3a3344') + astro(30, g.nk + 26, 5, 2, 5, '#e8e2f0') + astro(70, g.nk + 26, 5, 2, 5, '#e8e2f0') + l_(`M44 ${g.nk + 12} Q50 ${g.nk + 24} 56 ${g.nk + 12}`, OURO, 1.6), h: p_(`M${g.L + 5} ${g.cy - 4} l8 -2 l5 -9 l4 9 l9 1 l-7 6 l3 9 l-9 -5 l-7 6 l1 -9z`, '#e0378a', ' opacity=".85"') }),
  sertanejo: g => ({ c: '#2f5fa8', b: p_(`M42 ${g.nk + 3} L50 ${g.nk + 16} L58 ${g.nk + 3}Z`, g.pele) + p_(`M${50 - g.bw + 6} ${g.nk + 14} Q36 ${g.nk + 8} 41 ${g.nk + 5} L48 ${g.nk + 24} L${50 - g.bw + 10} ${g.nk + 26}Z M${50 + g.bw - 6} ${g.nk + 14} Q64 ${g.nk + 8} 59 ${g.nk + 5} L52 ${g.nk + 24} L${50 + g.bw - 10} ${g.nk + 26}Z`, '#1f4480') + botoes(g, '#ffffff', 24, 5), h: p_(`M${g.L - 14} ${g.T} Q${g.L - 5} ${g.T + 11} 50 ${g.T + 9} Q${g.R + 5} ${g.T + 11} ${g.R + 14} ${g.T} Q${g.R + 2} ${g.T + 5} 50 ${g.T + 4} Q${g.L - 2} ${g.T + 5} ${g.L - 14} ${g.T}Z`, '#e6d9bf') + p_(`M${g.L + 3} ${g.T + 6} Q${g.L + 3} ${g.T - 17} 42 ${g.T - 14} Q50 ${g.T - 9} 58 ${g.T - 14} Q${g.R - 3} ${g.T - 17} ${g.R - 3} ${g.T + 6}Z`, '#f4ead6') + r_(g.L + 3, g.T + 0.5, g.hr * 2 - 6, 4, '#7a4a22') }),
  carteiro: g => ({ c: '#f2c23a', b: vCamisa(g, '#ffffff', 10) + l_(`M${50 - g.bw + 10} ${g.nk + 10} L66 190`, '#3a5a9c', 6) + r_(58, g.nk + 20, 14, 5, '#3a5a9c', 1), h: copa(g, '#3a5a9c', 6, 10, 0) + p_(`M${g.L + 2} ${g.T + 6} Q50 ${g.T} ${g.R + 9} ${g.T + 7} Q50 ${g.T + 13} ${g.L + 2} ${g.T + 6}Z`, '#26406f') }),
  pescador: g => ({ c: '#f0c02e', b: l_(`M50 ${g.nk + 6} V190`, '#b98a12', 2) + p_(`M38 ${g.nk + 3} Q50 ${g.nk + 15} 62 ${g.nk + 3} L66 ${g.nk + 12} Q50 ${g.nk + 26} 34 ${g.nk + 12}Z`, '#d9a81c') + botoes(g, '#7a5a08', 32, 4), h: p_(`M${g.L - 9} ${g.T + 12} Q${g.L - 2} ${g.T + 2} ${g.L + 3} ${g.T - 2} Q50 ${g.T - 20} ${g.R - 3} ${g.T - 2} Q${g.R + 2} ${g.T + 2} ${g.R + 9} ${g.T + 12} Q50 ${g.T - 1} ${g.L - 9} ${g.T + 12}Z`, '#f0c02e') + l_(`M${g.L + 1} ${g.T + 4} Q50 ${g.T - 5} ${g.R - 1} ${g.T + 4}`, '#b98a12', 1.6) }),
  nerd: g => ({ c: '#6f8a5a', b: vCamisa(g, BRANCO, 16) + laco(g, '#a83232') + l_(`M50 ${g.nk + 16} V190`, '#4f6640', 2) + botoes(g, '#e9e2cc', 26, 4), h: `<g fill="#ffffff" fill-opacity=".25" stroke="#22202b" stroke-width="2.6"><circle cx="41" cy="${g.cy + 1}" r="7.6"/><circle cx="59" cy="${g.cy + 1}" r="7.6"/></g>` + l_(`M48.6 ${g.cy + 1} h2.8`, '#22202b', 2.6) + r_(47.6, g.cy - 0.6, 4.8, 3.2, '#f4f0e4', 1) }),
  garcom: g => ({ c: '#f7f5f0', b: laco(g, '#111118') + p_(`M31 190 L33 ${g.nk + 16} Q42 ${g.nk + 14} 45 ${g.nk + 30} L50 ${g.nk + 38} L55 ${g.nk + 30} Q58 ${g.nk + 14} 67 ${g.nk + 16} L69 190Z`, '#22222b') + botoes(g, OURO, 44, 3) }),
  zelador: g => ({ c: '#4a78a8', b: vCamisa(g, '#dfe7ee', 9) + r_(60, g.nk + 20, 13, 5, '#ffffff', 1) + c_(31, g.nk + 34, 5, 'none', ` stroke="${OURO}" stroke-width="2"`) + l_(`M28 ${g.nk + 38} l-3 9 M31 ${g.nk + 39} v10 M34 ${g.nk + 38} l3 9`, OURO, 2.2), h: copa(g, '#365d86', 6, 9, 0) + p_(`M${g.L + 1} ${g.T + 6} Q50 ${g.T + 1} ${g.R + 8} ${g.T + 7} Q50 ${g.T + 13} ${g.L + 1} ${g.T + 6}Z`, '#26456a') }),
  preso: g => ({ c: '#f0eee6', b: listra(g, '#2b2b33', 6, 10, 9, 13) + r_(38, g.nk + 22, 24, 10, '#f0eee6', 1) + txt('0171', 50, g.nk + 30, 8, { c: '#2b2b33', b: 900 }), h: copa(g, '#f0eee6', 6, 7, 1) + r_(g.L + 1, g.T - 1, g.hr * 2 - 2, 4, '#2b2b33') }),
  anjo: g => ({ c: '#fbf8f0', a: p_(`M40 ${g.nk + 30} Q-6 ${g.nk - 40} -20 ${g.nk + 12} Q-14 ${g.nk + 60} 40 ${g.nk + 56}Z M60 ${g.nk + 30} Q106 ${g.nk - 40} 120 ${g.nk + 12} Q114 ${g.nk + 60} 60 ${g.nk + 56}Z`, '#ffffff') + l_(`M-14 ${g.nk + 14} Q10 ${g.nk + 10} 34 ${g.nk + 40} M114 ${g.nk + 14} Q90 ${g.nk + 10} 66 ${g.nk + 40}`, '#d9dfe8', 2), b: l_(`M40 ${g.nk + 5} Q50 ${g.nk + 16} 60 ${g.nk + 5}`, OURO, 2.4), h: `<ellipse cx="50" cy="${g.T - 10}" rx="17" ry="5" fill="none" stroke="${OURO}" stroke-width="3.4"/>` }),
  diabo: g => ({ c: '#a81c24', a: capa(g, '#5a0f16'), b: vCamisa(g, '#15151b', 24) + lapela(g, '#7a1219') + gravata(g, '#e8c14a'), h: p_(`M36 ${g.T + 5} Q26 ${g.T - 4} 30 ${g.T - 17} Q36 ${g.T - 8} 45 ${g.T - 1}Z M64 ${g.T + 5} Q74 ${g.T - 4} 70 ${g.T - 17} Q64 ${g.T - 8} 55 ${g.T - 1}Z`, '#d6392f') }),
  capuz: g => ({ c: '#33404f', b: l_(`M46 ${g.nk + 10} v14 M54 ${g.nk + 10} v14`, '#dfe6ee', 2) + p_(`M30 ${g.nk + 44} h40 v30 h-40z`, '#2a3542'), a: '', h: p_(`M${g.L - 5} ${g.nk + 9} Q${g.L - 11} ${g.T - 9} 50 ${g.T - 11} Q${g.R + 11} ${g.T - 9} ${g.R + 5} ${g.nk + 9} L${g.R - 2} ${g.nk + 1} Q${g.R + 3} ${g.T + 2} 50 ${g.T + 2} Q${g.L - 3} ${g.T + 2} ${g.L + 2} ${g.nk + 1}Z`, '#3d4c5e') }),
  hospital: g => ({ c: '#bfe0dc', b: [[30, 20], [46, 28], [66, 22], [36, 42], [58, 44], [72, 40]].map(q => c_(q[0], g.nk + q[1], 1.8, '#7fb5ae')).join('') + p_(`M42 ${g.nk + 3} L50 ${g.nk + 10} L58 ${g.nk + 3}Z`, g.pele), h: r_(g.L + 1, g.cy - 19, g.hr * 2 - 2, 8, '#f4f1ea', 2) + l_(`M38 ${g.cy - 18} l6 6 M52 ${g.cy - 18} l6 6`, '#d8d2c4', 1.4) }),
  vestido: g => ({ c: g.f ? '#2f9c8f' : '#4b6cb0', b: g.f ? colo(g, g.pele, 12) + l_(`M${50 - g.bw + 10} ${g.nk + 15} Q50 ${g.nk + 28} ${50 + g.bw - 10} ${g.nk + 15}`, '#1f7a6f', 2.4) : vCamisa(g, g.pele, 13) + l_(`M42 ${g.nk + 3} L50 ${g.nk + 15} L58 ${g.nk + 3} M50 ${g.nk + 15} V190`, '#35508a', 2) }),
  gola: g => ({ c: '#23222b', b: p_(`M40 ${g.nk - 3} Q50 ${g.nk + 5} 60 ${g.nk - 3} L62 ${g.nk + 9} Q50 ${g.nk + 15} 38 ${g.nk + 9}Z`, '#2f2e39') }),
  la: g => ({ c: '#c97b3c', b: `<g stroke="#a55f28" stroke-width="1.4" fill="none">${[18, 28, 38, 48, 58].map(y => `<path d="M10 ${g.nk + y} l8 5 l8 -5 l8 5 l8 -5 l8 5 l8 -5 l8 5 l8 -5 l8 5 l8 -5"/>`).join('')}</g>` + p_(`M38 ${g.nk + 1} Q50 ${g.nk + 11} 62 ${g.nk + 1} L63 ${g.nk + 9} Q50 ${g.nk + 17} 37 ${g.nk + 9}Z`, '#e0a164') })
};
const CARA = { feliz: 82, riso: 92, neutro: 45, serio: 45, triste: 20, chora: 8, bravo: 45, mau: 60, medo: 45, grito: 45, galante: 66 };
const PELES = () => B.SKINS || ['#ffe0c4', '#f6c9a1', '#e3a878', '#c98a5a', '#a46a3f', '#7c4a2a', '#5a3420'];
// busto de um ator numa caixa 0..100 (o corpo desce até 190). o: { R rampa, k força, deg posterizado, semCorpo }
const busto = (e, o = {}) => {
  const p = e.p || { id: 'x', first: e.n, g: 'm', age: 35 }, a = p.age == null ? 35 : p.age, baby = a < 3, kid = a < 12, m = e.m || 'neutro', hp = CARA[m] != null ? CARA[m] : 45;
  const hr = baby ? 27 : kid ? 25 : 23, cy = baby ? 50 : kid ? 47 : 45, nk = cy + hr, bw = baby ? 30 : kid ? 34 : 40;
  const pele = PELES()[p.av ? p.av.skin : 2] || '#e3a878', g = { hr, cy, nk, bw, T: cy - hr, L: 50 - hr, R: 50 + hr, f: p.g === 'f', pele };
  let av = '';
  try { av = B.avatar(Object.assign({}, p, { hap: hp, bond: hp, alive: true, rel: 'amigo', royal: false, job: null }), { plain: true, cartaz: true }) || ''; } catch (er) { av = ''; }
  av = av.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  const [fk, fv] = String(e.c || 'basico').split(':'), F = (FIG[fk] || FIG.basico)(g, fv);
  const corpo = p_(`M${50 - bw - 4} 190 L${50 - bw} 104 Q${50 - bw} ${nk + 8} 50 ${nk + 6} Q${50 + bw} ${nk + 8} ${50 + bw} 104 L${50 + bw + 4} 190Z`, F.c);
  const pesc = p_(`M43 ${nk - 5} h14 v9 q-7 7 -14 0z`, mix(pele, '#000000', 0.16));
  // a cabeça começa nas orelhas: a roupa entra entre o corpo e o rosto (se o desenho do avatar mudar, a roupa vai por cima, que também serve)
  let i = av.indexOf(`<ellipse cx="${50 - hr + 1}" cy="${cy + 3}"`); const antes = i < 0 ? av : av.slice(0, i); let rosto = i < 0 ? '' : av.slice(i);
  if (F.verde) rosto = rampa(rosto, ['#1c2413', '#5f8442', '#a9d070', '#f4ffe0'], 0.72);
  if (F.met) rosto = rampa(rosto, ['#1f2630', '#6d7a8a', '#b9c5d2', '#ffffff'], 0.85);
  if (F.palido) rosto = rampa(rosto, ['#36405a', '#8fa3bd', '#dbe6f0', '#ffffff'], 0.8);
  const ey = cy + 1, my = cy + 13, tk = F.verde ? '#a9c878' : F.met ? '#b0bcc9' : F.palido ? '#d5e0ea' : pele;
  let cara = '';
  if (m === 'bravo' || m === 'mau') cara += l_(`M33.5 ${ey - 9.5} L46.5 ${ey - 4.6}`, TINTA, 3.2) + l_(`M66.5 ${ey - 9.5} L53.5 ${ey - 4.6}`, TINTA, 3.2);
  if (m === 'mau') cara += l_(`M56 ${my - 1} q5 0 6 -4`, '#7a2030', 2);
  if (m === 'medo' || m === 'grito') cara += e_(50, my + 1, 9, 6, tk) + (m === 'medo' ? c_(41, ey, 6.2, '#ffffff', ` stroke="${mix(tk, '#000000', 0.25)}" stroke-width=".8"`) + c_(59, ey, 6.2, '#ffffff', ` stroke="${mix(tk, '#000000', 0.25)}" stroke-width=".8"`) + c_(41, ey, 1.9, TINTA) + c_(59, ey, 1.9, TINTA) + e_(50, my + 2, 4, 4.6, '#4a1420') : e_(41, ey, 6, 5, tk) + e_(59, ey, 6, 5, tk) + l_(`M36.5 ${ey - 3} l8 3 l-8 3 M63.5 ${ey - 3} l-8 3 l8 3`, TINTA, 2.4) + e_(50, my + 2, 7, 7.4, '#4a1420') + e_(50, my + 6.4, 4.4, 2.4, '#d95c6a'));
  if (m === 'chora') cara += l_(`M36.5 ${ey + 6} q-2 7 0 13 M63.5 ${ey + 6} q2 7 0 13`, '#7fd0f2', 2.6) + c_(36.6, ey + 21, 2, '#7fd0f2') + c_(63.4, ey + 21, 2, '#7fd0f2');
  if (m === 'galante') cara += e_(59, ey, 5.6, 5, tk) + l_(`M54.5 ${ey + 0.6} q4.6 3.4 9 0`, TINTA, 2.4);
  if (e.bigode) cara += p_(`M50 ${my - 3} Q44 ${my - 7} 38 ${my - 1} Q44 ${my + 1.4} 50 ${my - 1} Q56 ${my + 1.4} 62 ${my - 1} Q56 ${my - 7} 50 ${my - 3}Z`, TINTA);
  let s = o.semCorpo ? rosto + cara + (F.h || '') : (F.a || '') + antes + corpo + pesc + (F.b || '') + rosto + cara + (F.h || '');
  if (o.R) s = rampa(s, o.R, o.k == null ? 1 : o.k);
  if (o.deg) s = degraus(s, o.deg);
  return s;
};
// põe o busto no cartaz: x, y do centro do rosto e tamanho (altura da cabeça em px do cartaz)
const poe = (e, x, y, tam, o = {}) => { const k = tam / 50, cy = 46; return `<g transform="translate(${n2(x)} ${n2(y)})${o.rot ? ` rotate(${o.rot})` : ''} scale(${o.vira ? '-' : ''}${n2(k * 100) / 100} ${n2(k * 100) / 100}) translate(-50 -${cy})"${o.op ? ` opacity="${o.op}"` : ''}>${busto(e, o)}</g>`; };

// ======================================================================
// OBJETOS DE CENA, numa caixa 0..100
// ======================================================================
const OB = {
  coxinha: () => p_('M50 8 Q58 34 78 58 Q92 82 68 92 Q50 98 32 92 Q8 82 22 58 Q42 34 50 8Z', '#d98a2b') + p_('M50 8 Q56 34 64 56 Q72 82 50 95 Q34 97 28 90 Q58 74 50 8Z', '#eaa84a') + ['36,70', '56,62', '68,78', '46,84', '52,42', '30,82'].map(q => c_(...q.split(','), 1.8, '#b76a17')).join(''),
  chinelo: () => `<g transform="rotate(-24 50 50)">` + p_('M34 8 Q52 -2 66 12 Q74 30 66 52 Q64 70 66 82 Q62 98 48 96 Q34 94 34 78 Q36 60 30 42 Q24 20 34 8Z', '#1f7fd0') + p_('M37 12 Q52 4 62 15 Q69 31 62 51 Q60 70 61 81 Q58 92 48 91 Q39 90 39 78 Q41 60 35 42 Q30 22 37 12Z', '#f7f3e6') + l_('M49 26 Q36 38 36 56 M49 26 Q64 34 63 54', '#e0453a', 5) + c_(49, 25, 3.4, '#e0453a') + '</g>',
  boleto: () => `<g transform="rotate(-7 50 50)">` + r_(12, 18, 76, 64, '#fbf8ef', 2) + r_(12, 18, 76, 12, '#e6dfcc', 2) + r_(17, 21, 22, 6, '#d6392f', 1) + l_('M18 38 H60 M18 45 H52 M18 52 H64', '#b9b19c', 2.4) + r_(64, 35, 19, 11, '#f7d774', 1) + txt('VENCE', 73.5, 43, 6, { c: '#a3271f', b: 900, f: 'cond' }) + [18, 21, 23, 27, 29, 33, 35, 38, 42, 44, 48, 50, 53, 57, 59, 62, 66, 68, 72, 74, 78, 80].map((x, i) => r_(x, 60, i % 3 ? 1.3 : 2.4, 17, TINTA)).join('') + '</g>',
  marmita: () => p_('M10 48 H90 L82 86 Q80 92 72 92 H28 Q20 92 18 86Z', '#c3cbd6') + p_('M10 48 H90 L88 58 H12Z', '#98a3b3') + r_(6, 40, 88, 9, '#e4e9f0', 3) + e_(50, 40, 40, 11, '#8a4b2a') + e_(34, 37, 17, 8, '#f6f1e4') + [40, 47, 54, 61, 50, 58].map((x, i) => e_(x + 6, 36 + (i % 3) * 3, 3.4, 2.2, '#4a2214')).join('') + e_(72, 34, 9, 5, '#f4c542') + l_('M24 20 q-5 -6 0 -11 M50 18 q-5 -6 0 -11 M74 20 q-5 -6 0 -11', '#ffffff', 3, ' opacity=".7"'),
  casa: () => p_('M20 96 V46 L34 30 V14 H44 V22 L52 14 L84 46 V96Z', '#2b2438') + p_('M12 50 L52 10 L92 50 L86 54 L52 22 L18 54Z', '#1a1524') + r_(32, 54, 14, 16, '#f7c948') + l_('M39 54 v16 M32 62 h14', '#1a1524', 1.8) + r_(60, 54, 12, 16, '#3b3350') + p_('M46 96 V78 Q54 68 62 78 V96Z', '#120e1a') + c_(52, 37, 5, '#f7c948') + l_('M52 32 v10 M47 37 h10', '#1a1524', 1.4),
  moto: () => c_(22, 74, 16, '#22202b') + c_(22, 74, 8, '#9aa3af') + c_(78, 74, 16, '#22202b') + c_(78, 74, 8, '#9aa3af') + l_('M22 74 L38 48 H64 L78 74 M38 48 L50 74 L64 48', '#d6392f', 6) + p_('M34 40 Q50 32 66 42 L62 52 H36Z', '#e0453a') + p_('M16 40 H40 V46 H22Z', '#22202b') + l_('M64 44 L70 26 H60', '#3a3745', 4) + r_(4, 14, 30, 27, '#f2b632', 3) + txt('LANCHE', 19, 30, 7, { c: '#22202b', b: 900, f: 'cond' }) + c_(74, 34, 5, '#fff3b0'),
  cacto: () => p_('M42 98 V18 Q50 6 58 18 V98Z', '#2f7d46') + p_('M42 66 H26 Q14 66 14 54 V36 Q20 28 26 36 V54 H42Z', '#2f7d46') + p_('M58 54 H74 V30 Q80 22 86 30 V54 Q86 66 74 66 H58Z', '#2f7d46') + l_('M50 18 V96 M20 40 V56 M80 34 V54', '#5fae63', 2.4) + ['50,9', '20,30', '80,24'].map(q => c_(...q.split(','), 5, '#e0457a')).join('') + e_(50, 98, 30, 4, '#8a5a2a'),
  navio: () => p_('M6 62 H94 L82 88 H20Z', '#1f3552') + p_('M6 62 H94 L92 68 H9Z', '#d6392f') + r_(24, 44, 50, 18, '#f2efe6') + r_(32, 32, 34, 13, '#dfe5ea') + r_(38, 12, 10, 20, '#d6392f') + r_(38, 12, 10, 5, '#1f2430') + r_(54, 16, 9, 16, '#d6392f') + [30, 40, 50, 60, 68].map(x => c_(x, 53, 2.6, '#f2b632')).join('') + p_('M0 86 q12 -8 25 0 t25 0 t25 0 t25 0 V100 H0Z', '#2f86b5'),
  foguete: () => p_('M50 2 Q74 26 68 70 H32 Q26 26 50 2Z', '#f2efe6') + p_('M50 2 Q61 13 65 28 H35 Q39 13 50 2Z', '#d6392f') + p_('M32 52 L14 78 L33 72Z M68 52 L86 78 L67 72Z', '#d6392f') + c_(50, 42, 9, '#2f6fa3') + c_(50, 42, 6, '#9fd6f2') + r_(38, 70, 24, 6, '#5a6170') + p_('M40 76 Q50 118 60 76Z', '#f7a531') + p_('M44 76 Q50 102 56 76Z', '#fff0a8'),
  trem: () => p_('M22 12 H78 Q88 12 88 26 V74 Q88 84 78 84 H22 Q12 84 12 74 V26 Q12 12 22 12Z', '#b5302a') + r_(22, 24, 25, 24, '#cfe8f2', 3) + r_(53, 24, 25, 24, '#cfe8f2', 3) + r_(12, 56, 76, 7, '#f2d27a') + c_(27, 72, 5, '#fff3b0') + c_(73, 72, 5, '#fff3b0') + r_(38, 14, 24, 7, '#22202b', 1) + l_('M26 84 L12 100 M74 84 L88 100 M20 94 H80', '#5a5568', 4),
  faca: () => `<g transform="rotate(38 50 50)">` + p_('M44 4 Q62 24 58 62 H42Z', '#e8edf2') + p_('M44 4 Q50 30 48 62 H42Z', '#b6c0cc') + r_(38, 60, 24, 5, '#8a6a2c', 1) + r_(43, 64, 13, 32, '#3a2418', 4) + c_(49.5, 73, 1.6, '#d8b45a') + c_(49.5, 85, 1.6, '#d8b45a') + '</g>',
  gato: () => p_('M22 98 Q16 58 34 48 H66 Q84 58 78 98Z', '#2b2633') + p_('M24 44 L20 12 L40 24 H60 L80 12 L76 44 Q72 62 50 62 Q28 62 24 44Z', '#2b2633') + p_('M25 20 L27 32 L35 26Z M75 20 L73 32 L65 26Z', '#c9738c') + e_(38, 39, 6, 7, '#d9e85a') + e_(62, 39, 6, 7, '#d9e85a') + e_(38, 39, 1.8, 6, '#14101a') + e_(62, 39, 1.8, 6, '#14101a') + p_('M46 49 h8 l-4 5z', '#c9738c') + l_('M50 54 q-4 5 -8 1 M50 54 q4 5 8 1 M28 48 L8 44 M28 52 L9 56 M72 48 L92 44 M72 52 L91 56', '#e8e2ee', 1.5) + l_('M78 92 Q98 88 90 66', '#2b2633', 7),
  cachorro: () => p_('M26 98 Q18 62 36 54 H64 Q82 62 74 98Z', '#c98a3f') + e_(50, 86, 14, 16, '#f0d9ac') + e_(50, 36, 27, 25, '#c98a3f') + p_('M26 20 Q8 22 12 52 Q22 58 28 40Z M74 20 Q92 22 88 52 Q78 58 72 40Z', '#8a5626') + e_(50, 46, 14, 11, '#f0d9ac') + c_(40, 33, 4, '#22181a') + c_(60, 33, 4, '#22181a') + c_(41.4, 31.6, 1.3, '#fff') + c_(61.4, 31.6, 1.3, '#fff') + e_(50, 41, 5, 3.8, '#22181a') + p_('M45 50 q5 4 10 0 v5 q-5 9 -10 0z', '#e0586e') + r_(35, 58, 30, 5, '#d6392f', 2) + c_(50, 65, 4, OURO),
  pombo: () => e_(46, 60, 27, 20, '#8f98a8') + p_('M20 62 L0 76 L24 74Z', '#6b7484') + p_('M30 50 Q54 42 66 62 Q48 78 28 68Z', '#6b7484') + p_('M58 56 Q56 20 72 20 Q86 20 84 36 Q82 56 66 66Z', '#5d8f86') + c_(75, 27, 8.6, '#8f98a8') + c_(77, 26, 3, '#f2952f') + c_(77, 26, 1.4, '#14101a') + p_('M84 27 L96 31 L84 33Z', '#e8c14a') + l_('M42 80 V94 M54 79 V94 M36 95 h12 M48 95 h12', '#d9663a', 2.8),
  vaca: () => e_(50, 34, 26, 24, '#f6f1e6') + p_('M24 20 Q8 12 6 24 Q14 34 28 30Z M76 20 Q92 12 94 24 Q86 34 72 30Z', '#2b2430') + p_('M30 14 Q22 2 30 -2 Q32 8 38 12Z M70 14 Q78 2 70 -2 Q68 8 62 12Z', '#d9c9a3') + p_('M56 12 Q76 12 75 34 Q60 38 56 24Z', '#2b2430') + e_(50, 54, 20, 14, '#efb3a6') + c_(43, 53, 2.8, '#8a4a44') + c_(57, 53, 2.8, '#8a4a44') + c_(38, 32, 4, '#14101a') + c_(62, 32, 4, '#f6f1e6') + c_(62, 32, 2.6, '#14101a') + p_('M22 100 Q22 70 50 72 Q78 70 78 100Z', '#f6f1e6') + c_(34, 90, 8, '#2b2430') + r_(44, 70, 12, 9, OURO, 3),
  capivara: () => p_('M4 92 Q0 56 34 54 H66 Q96 58 96 92Z', '#8a5c34') + p_('M44 62 Q40 26 64 24 Q90 22 96 42 Q98 58 86 62 Q70 68 58 66Z', '#9c6b3f') + p_('M54 27 Q50 16 60 16 Q66 20 63 28Z', '#6b4422') + c_(70, 37, 3, '#1d130c') + c_(71, 36, 1, '#fff') + e_(91, 43, 4, 3, '#4d2f16') + l_('M84 56 q5 1 8 -2', '#4d2f16', 2) + r_(14, 88, 11, 11, '#6b4422', 3) + r_(70, 88, 11, 11, '#6b4422', 3) + p_('M55 15 q9 -8 18 0 q-9 5 -18 0z', '#f2952f'),
  bola: () => c_(50, 50, 42, '#f7f5f0') + p_('M50 30 L68 43 L61 64 H39 L32 43Z', '#22202b') + p_('M50 8 L62 14 L50 22 L38 14Z M91 42 L84 58 L76 46 L82 34Z M9 42 L16 58 L24 46 L18 34Z M32 87 L28 74 L42 74 L46 90Z M68 87 L72 74 L58 74 L54 90Z', '#22202b') + l_('M50 30 V22 M68 43 L76 46 M61 64 L60 74 M39 64 L40 74 M32 43 L24 46', '#22202b', 2),
  chuva: () => p_('M50 8 Q92 12 94 54 Q84 46 74 54 Q62 46 50 54 Q38 46 26 54 Q16 46 6 54 Q8 12 50 8Z', '#d6392f') + p_('M50 8 Q34 22 26 54 Q38 46 50 54 Q62 46 74 54 Q66 22 50 8Z', '#f0594d') + l_('M50 4 V84 Q50 96 40 94 Q34 92 35 86', '#3a2418', 4),
  rosa: () => l_('M50 44 Q46 70 52 98', '#2f7d46', 4.4) + p_('M50 76 Q30 58 18 70 Q28 88 50 76Z M52 88 Q70 68 84 78 Q74 96 52 88Z', '#3f9a56') + c_(50, 28, 24, '#b5162f') + p_('M30 20 Q50 0 70 20 Q74 40 50 52 Q26 40 30 20Z', '#d6284b') + l_('M40 22 Q50 12 60 22 Q62 34 50 36 Q42 34 44 27 Q50 22 55 27', '#8f1024', 3),
  coroa: () => p_('M10 78 L4 26 L30 48 L50 10 L70 48 L96 26 L90 78Z', OURO) + p_('M10 78 L8 60 Q50 72 92 60 L90 78Z', '#d9901f') + c_(50, 9, 6, '#d6284b') + c_(5, 25, 5, '#3f8fd6') + c_(95, 25, 5, '#3f8fd6') + r_(8, 78, 84, 13, '#f7cf5e', 2) + [22, 36, 50, 64, 78].map((x, i) => c_(x, 84.5, 3.4, i % 2 ? '#3f8fd6' : '#d6284b')).join(''),
  aviao: () => `<g transform="rotate(-20 50 50)">` + p_('M4 50 Q6 42 20 42 H78 Q96 42 96 50 Q96 58 78 58 H20 Q6 58 4 50Z', '#f2efe6') + p_('M42 44 L30 8 H42 L62 44Z M42 56 L30 92 H42 L62 56Z', '#cfd6df') + p_('M78 44 L88 20 H96 L92 46Z', '#d6392f') + [24, 32, 40, 48, 56, 64, 72].map(x => c_(x, 48, 1.9, '#2f6fa3')).join('') + p_('M4 50 Q6 42 14 42 L16 49Z', '#2f6fa3') + '</g>',
  onibus: () => r_(6, 20, 88, 58, '#2f8f6b', 7) + r_(12, 27, 76, 22, '#cfe8f2', 3) + l_('M30 27 V49 M49 27 V49 M68 27 V49', '#2f8f6b', 3.4) + r_(6, 54, 88, 7, '#f2d27a') + r_(26, 12, 48, 9, '#22202b', 1) + txt('LOTADO', 50, 19.4, 7, { c: '#f7b531', b: 900 }) + c_(26, 80, 10, '#22202b') + c_(26, 80, 4, '#9aa3af') + c_(74, 80, 10, '#22202b') + c_(74, 80, 4, '#9aa3af') + c_(12, 68, 3, '#fff3b0') + c_(88, 68, 3, '#d6392f'),
  relogio: () => r_(40, 0, 20, 14, '#8a6a2c', 3) + c_(50, 55, 42, '#c99a35') + c_(50, 55, 35, '#fbf6e8') + Array.from({ length: 12 }, (_, i) => { const t = i * Math.PI / 6; return c_(n2(50 + Math.sin(t) * 29), n2(55 - Math.cos(t) * 29), i % 3 ? 1.4 : 2.6, TINTA); }).join('') + l_('M50 55 L50 33 M50 55 L66 62', TINTA, 4) + c_(50, 55, 3.4, '#d6392f'),
  chave: () => `<g transform="rotate(-35 50 50)">` + p_('M50 2 a22 22 0 1 0 .01 0z M50 14 a10 10 0 1 1 -.01 0z', OURO, ' fill-rule="evenodd"') + r_(45, 44, 10, 52, OURO, 2) + r_(54, 74, 15, 7, OURO) + r_(54, 86, 11, 7, OURO) + '</g>',
  orelhao: () => p_('M14 44 Q14 4 50 4 Q86 4 86 44 Q86 60 74 62 Q78 24 50 24 Q22 24 26 62 Q14 60 14 44Z', '#f2952f') + p_('M26 62 Q22 24 50 24 Q78 24 74 62Z', '#8a4a12') + r_(36, 38, 28, 24, '#39414f', 3) + r_(40, 42, 20, 6, '#9fd6c2', 1) + [42, 50, 58].map(x => c_(x, 53, 1.8, '#dfe6ee') + c_(x, 58, 1.8, '#dfe6ee')).join('') + l_('M36 42 Q30 50 34 60', '#22202b', 4) + r_(46, 62, 8, 38, '#5a6170'),
  tv: () => l_('M50 22 L30 2 M50 22 L70 2', '#5a5568', 3) + r_(8, 20, 84, 64, '#8a5a33', 8) + r_(16, 27, 54, 48, '#22202b', 7) + r_(19, 30, 48, 42, '#8fd0dc', 6) + l_('M24 40 h38 M24 50 h38 M24 60 h38', '#c9eef5', 2) + c_(81, 38, 5, '#e8d6b0') + c_(81, 53, 5, '#e8d6b0') + l_('M77 66 h8 M77 71 h8', '#4d2f16', 2) + r_(20, 84, 9, 12, '#5b3a20') + r_(70, 84, 9, 12, '#5b3a20'),
  pudim: () => e_(50, 84, 46, 10, '#e8edf2') + p_('M20 82 L30 34 Q50 26 70 34 L80 82 Q50 92 20 82Z', '#f2c84b') + p_('M30 34 Q50 24 70 34 L73 48 Q70 58 66 48 Q62 42 58 56 Q53 66 48 50 Q43 40 39 52 Q34 60 27 48Z', '#a3541a') + e_(50, 34, 20, 7, '#c26a22') + e_(50, 34, 7, 2.6, '#7d3c10') + l_('M34 60 V74 M66 62 V72', '#ffe59a', 3),
  panela: () => p_('M16 44 H84 V78 Q84 92 70 92 H30 Q16 92 16 78Z', '#6b7484') + r_(2, 50, 16, 7, '#22202b', 3) + r_(82, 50, 16, 7, '#22202b', 3) + p_('M12 42 Q50 16 88 42Z', '#98a3b3') + r_(10, 41, 80, 6, '#c3cbd6', 3) + c_(50, 24, 5, '#22202b') + l_('M24 56 V78', '#98a3b3', 4) + l_('M34 14 q-5 -6 0 -12 M66 14 q-5 -6 0 -12', '#ffffff', 3, ' opacity=".7"'),
  geladeira: () => r_(22, 4, 56, 90, '#e9eef2', 6) + r_(22, 4, 56, 30, '#d6dee6', 6) + l_('M22 34 H78', '#9aa3af', 2.6) + r_(28, 16, 4, 12, '#8a95a5', 2) + r_(28, 42, 4, 18, '#8a95a5', 2) + r_(44, 44, 14, 11, '#f7d774', 0, ' transform="rotate(-6 51 50)"') + c_(66, 14, 4, '#e0453a') + p_('M60 52 l5 8 h-10z', '#3fa35a') + r_(28, 94, 8, 5, '#5a6170') + r_(64, 94, 8, 5, '#5a6170'),
  elevador: () => r_(14, 2, 72, 96, '#5a5568') + r_(22, 14, 27, 80, '#c3cbd6') + r_(51, 14, 27, 80, '#aab4c2') + r_(34, 4, 32, 8, '#14101a', 1) + txt('13½', 50, 10.6, 7.6, { c: '#ff5a4e', b: 900 }) + l_('M49.6 14 V94', '#22202b', 2.4) + p_('M44 30 l5 34 v-34z', '#14101a') + c_(82, 50, 2.6, '#f7c948'),
  lua: () => c_(50, 50, 44, '#f4eccb') + c_(34, 38, 8, '#ddd3ab') + c_(62, 64, 11, '#ddd3ab') + c_(66, 30, 5, '#ddd3ab') + c_(38, 70, 5, '#ddd3ab'),
  planeta: () => c_(50, 50, 32, '#d97a3f') + p_('M20 40 Q50 52 80 40 L82 50 Q50 62 18 50Z', '#f0a45c') + p_('M24 66 Q50 74 76 66 Q70 76 50 82 Q30 76 24 66Z', '#b5552a') + `<ellipse cx="50" cy="52" rx="49" ry="12" fill="none" stroke="#f7e2b0" stroke-width="4" transform="rotate(-14 50 52)" stroke-dasharray="110 62" stroke-dashoffset="-12"/>`,
  farol: () => p_('M38 32 H62 L70 96 H30Z', '#f2efe6') + p_('M36.6 46 H63.4 L65 60 H35Z M33.4 72 H66.6 L68.2 86 H31.8Z', '#d6392f') + r_(36, 18, 28, 14, '#fff3b0') + l_('M43 18 V32 M50 18 V32 M57 18 V32', '#22202b', 1.8) + p_('M34 18 L50 4 L66 18Z', '#d6392f') + r_(32, 31, 36, 4, '#22202b') + p_('M64 20 L100 6 V40 L64 30Z', '#fff3b0', ' opacity=".45"') + p_('M36 20 L0 6 V40 L36 30Z', '#fff3b0', ' opacity=".45"'),
  carro: () => p_('M4 64 Q4 50 20 48 L32 28 Q36 22 46 22 H64 Q72 22 78 32 L86 48 Q97 50 97 62 V74 H4Z', '#e0a02b') + p_('M28 47 L38 30 H52 V47Z M56 47 V30 H66 Q70 30 73 36 L79 47Z', '#cfe8f2') + r_(2, 62, 96, 5, '#f7e2b0') + c_(24, 75, 12, '#22202b') + c_(24, 75, 5, '#c3cbd6') + c_(77, 75, 12, '#22202b') + c_(77, 75, 5, '#c3cbd6') + c_(94, 57, 3.6, '#fff3b0') + r_(3, 53, 5, 6, '#d6392f', 1) + p_('M36 22 L32 14 H70 L66 22Z', '#8a5a33') + r_(38, 6, 26, 9, '#3f6fb0', 2),
  trator: () => r_(34, 34, 42, 26, '#3f8f4a', 3) + r_(68, 40, 26, 18, '#3f8f4a', 3) + p_('M34 10 H64 V36 H34Z', '#cfe8f2', ' stroke="#22202b" stroke-width="3.4"') + r_(29, 6, 40, 6, '#d6392f', 2) + r_(82, 22, 5, 19, '#22202b') + c_(32, 70, 25, '#22202b') + c_(32, 70, 12, '#f2c23a') + c_(82, 78, 15, '#22202b') + c_(82, 78, 7, '#f2c23a'),
  espada: () => `<g transform="rotate(35 50 50)">` + p_('M46 2 L50 -4 L54 2 V66 H46Z', '#e8edf2') + p_('M50 -4 L54 2 V66 H50Z', '#aeb9c6') + r_(32, 64, 36, 7, OURO, 3) + r_(46, 70, 8, 20, '#6b2f22', 2) + c_(50, 94, 5, OURO) + '</g>',
  mala: () => p_('M36 26 V14 Q36 8 42 8 H58 Q64 8 64 14 V26 H58 V14 H42 V26Z', '#5b3a20') + r_(8, 25, 84, 60, '#a9642c', 7) + r_(20, 25, 7, 60, '#6b3c17') + r_(73, 25, 7, 60, '#6b3c17') + r_(44, 48, 12, 9, OURO, 2) + r_(32, 34, 16, 10, '#d6392f', 1, ' transform="rotate(-9 40 39)"') + c_(62, 70, 7, '#3f8fd6'),
  pipa: () => p_('M50 2 L88 40 L50 78 L12 40Z', '#e0453a') + p_('M50 2 L88 40 L50 40Z M12 40 H50 V78Z', '#f2c23a') + l_('M50 2 V78 M12 40 H88', '#5b3a20', 1.8) + l_('M50 78 q-14 8 0 14 q12 5 2 12', '#3f6fb0', 3) + p_('M42 86 l-8 -4 v8z M42 86 l8 -4 v8z', '#3fa35a'),
  microfone: () => `<g transform="rotate(28 50 50)">` + p_('M42 40 H58 L55 96 H45Z', '#22202b') + c_(50, 24, 20, '#b9c2cf') + l_('M34 14 Q50 24 66 14 M31 26 Q50 36 69 26 M50 4 V44 M40 6 Q36 24 40 42 M60 6 Q64 24 60 42', '#7d8796', 1.6) + r_(35, 38, 30, 7, OURO, 2) + '</g>',
  violao: () => `<g transform="rotate(24 50 50)">` + p_('M50 42 Q70 38 70 54 Q70 60 66 64 Q82 72 76 88 Q70 100 50 100 Q30 100 24 88 Q18 72 34 64 Q30 60 30 54 Q30 38 50 42Z', '#c9752b') + c_(50, 68, 9, '#4d2412') + r_(46, -8, 8, 66, '#5b3017') + r_(42, -18, 16, 13, '#3a1d0d', 2) + l_('M48 -8 V88 M50 -8 V88 M52 -8 V88', '#f2e6c9', 0.8) + r_(38, 85, 24, 5, '#3a1d0d', 1) + '</g>',
  alianca: () => `<circle cx="36" cy="58" r="25" fill="none" stroke="${OURO}" stroke-width="8"/><circle cx="66" cy="58" r="25" fill="none" stroke="#f7d774" stroke-width="8"/>` + l_('M52 40 A25 25 0 0 1 58 70', OURO, 8) + p_('M36 34 l-11 -12 l6 -9 h10 l6 9z', '#bfeaf5') + p_('M25 22 h22 l-11 12z', '#8fd0e6'),
  bolo: () => r_(10, 58, 80, 32, '#f3d9c0', 5) + p_('M10 62 Q10 54 18 54 H82 Q90 54 90 62 V68 q-8 9 -16 0 q-8 9 -16 0 q-8 9 -16 0 q-8 9 -16 0 q-8 8 -16 0z', '#ffffff') + r_(24, 34, 52, 22, '#f0b8c6', 4) + p_('M24 38 q0 -6 6 -6 h40 q6 0 6 6 v3 q-6 7 -13 0 q-6 7 -13 0 q-6 7 -13 0 q-7 6 -13 0z', '#ffffff') + [36, 50, 64].map((x, i) => r_(x - 2, 14, 4, 18, ['#3f8fd6', '#e0453a', '#3fa35a'][i]) + p_(`M${x} 2 q5 7 0 11 q-5 -4 0 -11z`, '#f7a531')).join('') + e_(50, 92, 48, 5, '#c3cbd6'),
  ventilador: () => `<circle cx="50" cy="36" r="33" fill="#e4edf2" stroke="#5a6170" stroke-width="3.4"/>` + [0, 120, 240].map(a => p_('M50 36 Q34 24 44 8 Q60 10 50 36Z', '#5fb0c9', ` transform="rotate(${a} 50 36)"`)).join('') + c_(50, 36, 6, '#d6392f') + `<circle cx="50" cy="36" r="20" fill="none" stroke="#5a6170" stroke-width="1"/>` + r_(46, 69, 8, 18, '#5a6170') + e_(50, 91, 24, 6, '#39414f'),
  vassoura: () => `<g transform="rotate(32 50 50)">` + r_(47, -14, 6, 74, '#8a5a33', 2) + p_('M36 58 H64 L74 100 Q50 108 26 100Z', '#e8b94a') + l_('M42 64 L36 100 M50 64 V103 M58 64 L64 100', '#b9851f', 1.8) + r_(35, 57, 30, 6, '#d6392f', 2) + '</g>',
  pao: () => p_('M6 62 Q4 40 30 36 Q66 26 88 38 Q100 48 92 66 Q70 84 34 82 Q8 80 6 62Z', '#d9943f') + p_('M12 56 Q18 42 40 40 Q70 32 86 44 Q64 42 44 50 Q24 56 12 56Z', '#f0bd6c') + l_('M32 48 q8 6 6 16 M50 43 q8 6 6 17 M68 41 q7 6 5 16', '#a8661f', 3),
  cafe: () => p_('M16 38 H72 V70 Q72 90 52 90 H36 Q16 90 16 70Z', '#f7f3ea') + l_('M72 48 Q90 46 88 60 Q86 72 71 70', '#f7f3ea', 6.4) + e_(44, 38, 28, 7, '#5b3017') + l_('M32 26 q-6 -8 0 -15 q5 -6 0 -11 M50 26 q-6 -8 0 -15 q5 -6 0 -11', '#ffffff', 3.4, ' opacity=".7"') + e_(44, 94, 38, 5, '#dcd4c2') + p_('M34 58 q5 -9 10 0 q5 -9 10 0 q0 9 -10 16 q-10 -7 -10 -16z', '#d6392f'),
  bomba: () => c_(46, 60, 34, '#22202b') + c_(34, 48, 7, '#5a5568') + r_(56, 18, 17, 15, '#3a3745', 2, ' transform="rotate(38 64 26)"') + l_('M72 22 Q86 8 92 20', '#c9a15c', 4) + astro(93, 22, 11, 4.5, 8, '#f7a531') + astro(93, 22, 6, 2.6, 8, '#fff0a8'),
  jacare: () => p_('M0 66 Q18 52 40 54 Q52 42 70 48 L98 56 Q100 64 90 66 H64 L98 74 Q96 82 84 82 H30 Q12 84 0 66Z', '#4c9a4f') + c_(60, 47, 7, '#4c9a4f') + c_(60, 46, 4, '#fff6c9') + e_(61, 46, 1.3, 3.4, '#14101a') + p_('M66 66 l4 6 l4 -6 l4 6 l4 -6 l4 6 l4 -6z', '#ffffff') + p_('M14 56 l5 -8 l4 8 l5 -8 l4 7 l5 -8 l4 7z', '#2f7034') + r_(24, 78, 9, 14, '#3f8443', 3) + r_(50, 78, 9, 14, '#3f8443', 3),
  escada: () => l_('M30 98 L40 4 M70 98 L60 4', '#a9642c', 6) + [16, 32, 48, 64, 80].map((y, i) => l_(`M${38.4 - i * 1.7} ${y} H${61.6 + i * 1.7}`, '#c98a4a', 5)).join(''),
  dinheiro: () => [[-14, 12, '#4f9a5c'], [0, 0, '#6bb877'], [12, -10, '#83cc8d']].map(q => `<g transform="rotate(${q[0]} 50 50) translate(0 ${q[1]})">` + r_(10, 32, 80, 38, q[2], 3) + `<rect x="15" y="37" width="70" height="28" rx="2" fill="none" stroke="#2f6b3b" stroke-width="1.6"/>` + c_(50, 51, 10, '#dff3df') + txt('R$', 50, 55, 10, { c: '#2f6b3b', b: 900 }) + '</g>').join(''),
  robo: () => l_('M50 18 V4', '#6b7484', 3) + c_(50, 5, 4.6, '#e0453a') + r_(22, 16, 56, 40, '#aab6c4', 8) + r_(29, 25, 42, 17, '#22303f', 4) + c_(40, 33, 5, '#7fe8c9') + c_(60, 33, 5, '#7fe8c9') + l_('M40 49 h20', '#5a6170', 3) + r_(28, 60, 44, 32, '#8f9cad', 6) + r_(40, 66, 20, 12, '#dfe6ee', 2) + c_(45, 72, 2.4, '#e0453a') + c_(55, 72, 2.4, OURO) + l_('M28 66 L10 80 M72 66 L90 50', '#8f9cad', 7) + c_(9, 81, 5, '#5a6170') + c_(91, 49, 5, '#5a6170') + r_(34, 92, 10, 8, '#5a6170') + r_(56, 92, 10, 8, '#5a6170'),
  disco: () => p_('M36 40 L14 100 H86 L64 40Z', '#d8ff9a', ' opacity=".45"') + e_(50, 30, 24, 19, '#bfeaf5') + e_(50, 40, 46, 13, '#8f9cad') + e_(50, 36, 46, 10, '#c3cedb') + [18, 34, 50, 66, 82].map((x, i) => c_(x, 40 + (i === 2 ? 4 : i % 2 ? 3 : 0), 3.2, ['#f7c948', '#ff5a4e'][i % 2])).join(''),
  abacaxi: () => p_('M50 32 L38 4 L46 14 L50 -4 L54 14 L62 4Z M50 34 L24 16 L40 32Z M50 34 L76 16 L60 32Z', '#3f9a56') + e_(50, 64, 25, 33, '#eab02f') + l_('M30 48 L66 88 M27 62 L54 94 M42 36 L74 72 M70 48 L34 88 M73 62 L46 94 M58 36 L26 72', '#b97c14', 2),
  livro: () => p_('M6 22 Q28 12 50 24 Q72 12 94 22 V84 Q72 74 50 86 Q28 74 6 84Z', '#8f2f2a') + p_('M11 24 Q30 16 49 27 V80 Q30 70 11 78Z M89 24 Q70 16 51 27 V80 Q70 70 89 78Z', '#faf4e2') + l_('M18 34 Q30 29 42 36 M18 44 Q30 39 42 46 M18 54 Q30 49 42 56 M58 36 Q70 29 82 34 M58 46 Q70 39 82 44 M58 56 Q70 49 82 54', '#c2b697', 1.8),
  placa: () => r_(46, 40, 8, 60, '#8a5a33') + r_(8, 10, 84, 34, '#f2efe6', 3) + r_(11, 13, 78, 28, '#d6392f', 2) + txt('ALUGA-SE', 50, 32, 14, { c: '#ffffff', b: 900, f: 'cond', w: 70 }),
  sacola: () => p_('M18 30 H82 L90 96 H10Z', '#f7f3ea') + l_('M34 40 V22 Q34 6 50 6 Q66 6 66 22 V40', '#c9bfa8', 4) + c_(50, 64, 15, '#d6392f') + txt('BOM', 50, 68, 10, { c: '#ffffff', b: 900 }),
  boneco: () => p_('M30 100 L36 62 H64 L70 100Z', '#b5302a') + p_('M44 62 L50 74 L56 62Z', '#ffffff') + p_('M50 70 l-8 -4 v8z M50 70 l8 -4 v8z', '#22202b') + e_(50, 36, 24, 27, '#f0c79a') + p_('M25 32 Q26 6 50 6 Q74 6 75 32 Q64 18 50 20 Q36 18 25 32Z', '#4a2a14') + c_(40, 36, 6, '#ffffff') + c_(60, 36, 6, '#ffffff') + c_(41, 37, 3, '#14101a') + c_(61, 37, 3, '#14101a') + c_(32, 46, 4.4, '#e8806a') + c_(68, 46, 4.4, '#e8806a') + l_('M42 48 V62 M58 48 V62', '#8a4a22', 1.8) + p_('M42 50 H58 V56 Q50 60 42 56Z', '#7a1f22') + r_(44, 50, 12, 2.6, '#ffffff') + l_('M34 26 l10 2 M66 26 l-10 2', '#4a2a14', 3),
  bandeja: () => l_('M6 74 H94', '#8f9cad', 6) + p_('M14 70 Q16 28 50 28 Q84 28 86 70Z', '#c9d2dc') + p_('M24 66 Q26 38 48 34 Q32 46 34 66Z', '#ffffff', ' opacity=".8"') + c_(50, 23, 6, '#8f9cad') + e_(50, 79, 40, 5, '#5a6170') + l_('M50 84 V100', '#22202b', 7) + p_('M66 70 l3 -9 l3 9 l-3 12z', '#c22f2f'),
  tubarao: () => p_('M0 78 q12 -8 25 0 t25 0 t25 0 t25 0 V100 H0Z', '#2f86b5') + p_('M28 80 Q32 28 74 14 Q64 44 76 80Z', '#5d6f80') + p_('M28 80 Q32 28 74 14 Q52 40 50 80Z', '#7f93a5'),
  sofa: () => r_(12, 26, 76, 40, '#b5542f', 9) + r_(4, 42, 18, 40, '#c9663d', 7) + r_(78, 42, 18, 40, '#c9663d', 7) + r_(20, 54, 30, 18, '#dc7c52', 4) + r_(50, 54, 30, 18, '#dc7c52', 4) + r_(16, 70, 68, 14, '#a3481f', 3) + r_(12, 82, 6, 12, '#3a2418') + r_(82, 82, 6, 12, '#3a2418'),
  celular: () => `<g transform="rotate(9 50 50)">` + r_(26, 4, 48, 92, '#1d1b26', 8) + r_(30, 12, 40, 74, '#8fd0f2', 3) + r_(34, 20, 24, 10, '#ffffff', 4) + r_(42, 36, 24, 10, '#c9f2c0', 4) + r_(34, 52, 28, 10, '#ffffff', 4) + c_(66, 14, 9, '#e0453a') + txt('99', 66, 17.4, 9, { c: '#ffffff', b: 900 }) + '</g>',
  guitarra: () => `<g transform="rotate(-32 50 50)">` + r_(46, -16, 7, 76, '#3a2418') + p_('M42 -26 H60 V-12 H40Z', '#d6392f') + p_('M50 52 Q58 40 68 46 Q64 60 74 68 Q84 92 58 98 Q44 100 32 92 Q22 80 34 66 Q38 54 30 46 Q42 40 50 52Z', '#d6392f') + r_(40, 66, 20, 5, '#f2efe6') + r_(40, 78, 20, 5, '#f2efe6') + c_(66, 86, 3, OURO) + '</g>',
  igreja: () => p_('M50 0 V14 M44 6 H56', 'none', ` stroke="${OURO}" stroke-width="3"`) + p_('M36 34 L50 12 L64 34 V98 H36Z', '#f4eee0') + p_('M12 58 L36 46 V98 H12Z M88 58 L64 46 V98 H88Z', '#e4dcc8') + c_(50, 40, 6, '#5b7fa8') + p_('M43 98 V76 Q50 66 57 76 V98Z', '#6b3c17') + p_('M20 82 v-10 q4 -5 8 0 v10z M72 82 v-10 q4 -5 8 0 v10z', '#5b7fa8') + l_('M34 35 L50 10 L66 35', '#b5542f', 4),
  balao: () => p_('M50 2 Q90 6 84 44 Q78 66 58 76 H42 Q22 66 16 44 Q10 6 50 2Z', '#e0453a') + p_('M50 2 Q66 10 64 44 Q62 66 54 76 H46 Q38 66 36 44 Q34 10 50 2Z', '#f7d774') + l_('M42 76 L44 86 M58 76 L56 86', '#5b3a20', 1.8) + r_(41, 85, 18, 13, '#a9642c', 2),
  trofeu: () => p_('M28 8 H72 V34 Q72 60 50 62 Q28 60 28 34Z', OURO) + l_('M28 16 H12 Q12 40 32 42 M72 16 H88 Q88 40 68 42', OURO, 5) + r_(45, 60, 10, 16, '#d9901f') + r_(32, 76, 36, 8, '#5b3a20', 2) + r_(26, 84, 48, 11, '#3a2418', 2) + p_('M36 14 h6 v28 q-6 -6 -6 -14z', '#fff0b8', ' opacity=".7"'),
  dentadura: () => p_('M12 36 Q50 8 88 36 Q92 52 78 50 Q50 34 22 50 Q8 52 12 36Z M12 64 Q50 92 88 64 Q92 48 78 52 Q50 66 22 52 Q8 48 12 64Z', '#e88a94') + [24, 34, 44, 54, 64, 73].map((x, i) => r_(x - 1, 39 - Math.abs(i - 2.5) * -1.6 - 3, 8, 10, '#ffffff', 2) + r_(x - 1, 53 - Math.abs(i - 2.5) * 1.2, 8, 9, '#fbf7ee', 2)).join(''),
  prancha: () => `<g transform="rotate(14 50 50)">` + p_('M50 0 Q76 30 66 92 Q50 104 34 92 Q24 30 50 0Z', '#f7d774') + p_('M50 0 Q58 30 54 98 H46 Q42 30 50 0Z', '#e0453a') + p_('M29 56 Q50 66 71 56 L70.4 66 Q50 76 29.6 66Z', '#2f86b5') + '</g>',
  caixao: () => p_('M36 2 H64 L80 30 L68 98 H32 L20 30Z', '#6b3c17') + p_('M39 8 H61 L73 31 L63 92 H37 L27 31Z', '#8a5226') + l_('M50 20 V56 M39 32 H61', OURO, 5),
  sapo: () => e_(50, 66, 38, 28, '#5fae4c') + e_(50, 76, 26, 17, '#cfe89a') + c_(30, 34, 13, '#5fae4c') + c_(70, 34, 13, '#5fae4c') + c_(30, 33, 8, '#fffbe6') + c_(70, 33, 8, '#fffbe6') + c_(31, 34, 4, '#14101a') + c_(69, 34, 4, '#14101a') + l_('M24 58 Q50 76 76 58', '#2f6b2a', 3.4) + e_(18, 90, 13, 6, '#4c9439') + e_(82, 90, 13, 6, '#4c9439'),
  galinha: () => p_('M22 60 Q10 30 34 40 Q48 48 58 44 Q60 14 74 16 Q88 18 86 36 Q90 72 62 84 Q30 90 22 60Z', '#f6f1e6') + p_('M66 16 q-2 -12 6 -8 q4 -9 8 0 q8 -3 4 9z', '#d6392f') + p_('M86 28 L98 33 L86 38Z', '#f2a02f') + p_('M84 38 q6 8 0 12 q-6 -4 0 -12z', '#d6392f') + c_(78, 28, 2.6, '#14101a') + p_('M34 58 Q48 52 58 62 Q50 76 36 70Z', '#dcd3bd') + l_('M46 85 V97 M58 84 V97 M40 98 h11 M52 98 h11', '#f2a02f', 3),
  pinguim: () => e_(50, 58, 30, 40, '#22242f') + e_(50, 66, 20, 30, '#f7f5f0') + c_(50, 26, 21, '#22242f') + e_(42, 28, 9, 10, '#f7f5f0') + e_(58, 28, 9, 10, '#f7f5f0') + c_(44, 27, 3, '#14101a') + c_(56, 27, 3, '#14101a') + p_('M43 34 h14 l-7 8z', '#f2a02f') + e_(38, 97, 10, 4, '#f2a02f') + e_(62, 97, 10, 4, '#f2a02f') + p_('M21 52 Q8 66 16 82 Q24 74 24 62Z M79 52 Q92 66 84 82 Q76 74 76 62Z', '#22242f'),
  abelha: () => e_(36, 24, 13, 20, '#dff2fa', ' opacity=".9" transform="rotate(-24 36 24)"') + e_(62, 24, 13, 20, '#dff2fa', ' opacity=".9" transform="rotate(24 62 24)"') + e_(50, 58, 34, 25, '#f2c23a') + p_('M38 35 Q34 58 38 81 L48 83 Q44 58 48 33Z M58 34 Q56 58 58 82 L68 78 Q68 58 68 38Z', '#22202b') + c_(26, 52, 4, '#14101a') + c_(27, 51, 1.3, '#ffffff') + l_('M18 60 q5 6 11 3', '#14101a', 2.4) + l_('M26 36 Q22 24 14 24 M32 34 Q32 22 26 18', '#22202b', 2.4),
  preguica: () => l_('M4 18 H96', '#6b4422', 8) + l_('M28 20 Q22 44 36 56 M72 20 Q78 44 64 56', '#9c7a55', 12) + e_(50, 66, 28, 30, '#9c7a55') + e_(50, 50, 20, 18, '#e8d6b4') + e_(41, 49, 7, 5, '#5b4027', ' transform="rotate(24 41 49)"') + e_(59, 49, 7, 5, '#5b4027', ' transform="rotate(-24 59 49)"') + c_(42, 49, 2.4, '#14101a') + c_(58, 49, 2.4, '#14101a') + e_(50, 55, 4, 3, '#3a2418') + l_('M42 60 Q50 67 58 60', '#3a2418', 2.4)
};
const obj = (k, x, y, tam, o = {}) => { const f = OB[k] || OB.tv, s = tam / 100; let z = f(); if (o.R) z = rampa(z, o.R, o.k == null ? 1 : o.k); if (o.deg) z = degraus(z, o.deg); return `<g transform="translate(${n2(x)} ${n2(y)})${o.rot ? ` rotate(${n2(o.rot)})` : ''} scale(${(o.vira ? -s : s).toFixed(3)} ${s.toFixed(3)}) translate(-50 -50)"${o.op ? ` opacity="${o.op}"` : ''}>${z}</g>`; };
CZ.obj = obj; CZ.OB = OB;

// ---------- cenário ----------
const raios = (cx, cy, n, r, c, op = 1, ang = 0) => { let d = ''; for (let i = 0; i < n; i++) { const a = (ang + i * 360 / n) * Math.PI / 180, b = a + Math.PI / n; d += `M${cx} ${cy}L${n2(cx + r * Math.cos(a))} ${n2(cy + r * Math.sin(a))}L${n2(cx + r * Math.cos(b))} ${n2(cy + r * Math.sin(b))}Z`; } return p_(d, c, op < 1 ? ` opacity="${op}"` : ''); };
const cidade = (rd, y, c, luzes, alto = 60, base = H) => { let d = `M0 ${base}`, x = 0, j = ''; while (x < W) { const w = 10 + rd() * 20, h = 14 + rd() * alto; d += `L${n2(x)} ${n2(y - h)}L${n2(x + w)} ${n2(y - h)}`; if (rd() < 0.3) d += `L${n2(x + w)} ${n2(y - h - 8)}L${n2(x + w)} ${n2(y - h)}`; if (luzes) for (let yy = y - h + 5; yy < y - 4; yy += 7) for (let xx = x + 3; xx < x + w - 3; xx += 5) if (rd() < 0.4) j += `M${n2(xx)} ${n2(yy)}h2v3h-2z`; x += w; } return p_(d + `L${W} ${base}Z`, c) + (luzes ? p_(j, luzes) : ''); };
const serra = (rd, y, c, amp = 30, base = H) => { let d = `M0 ${base}L0 ${y}`, x = 0; while (x < W) { x += 22 + rd() * 34; d += `L${n2(x - 12)} ${n2(y - rd() * amp)}L${n2(x)} ${n2(y - rd() * amp * 0.4)}`; } return p_(d + `L${W} ${y}L${W} ${base}Z`, c); };
const morro = (rd, y, c, amp = 26, base = H) => { const a = rd() * amp, b = rd() * amp; return p_(`M0 ${base}V${n2(y - a * 0.5)}Q${W * 0.25} ${n2(y - amp - a)} ${W * 0.5} ${n2(y - b * 0.4)}T${W} ${n2(y - a * 0.7)}V${base}Z`, c); };
const estrelas = (rd, n, y2, c = '#ffffff') => { let s = ''; for (let i = 0; i < n; i++) s += c_(n2(rd() * W), n2(rd() * y2), n2(0.4 + rd() * 0.9), c, ` opacity="${n2(0.35 + rd() * 0.6)}"`); return s; };
const nuvem = (x, y, k, c, op = 1) => `<g transform="translate(${n2(x)} ${n2(y)}) scale(${k})" fill="${c}" opacity="${op}"><ellipse cx="0" cy="0" rx="26" ry="9"/><circle cx="-9" cy="-6" r="9"/><circle cx="5" cy="-9" r="11"/><circle cx="16" cy="-3" r="7"/></g>`;
const pontos = (id, c, passo = 5, r = 1.1) => `<pattern id="${id}" width="${passo}" height="${passo}" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="${passo / 2}" cy="${passo / 2}" r="${r}" fill="${c}"/></pattern>`;
// pessoinha inteira, de longe (só o contorno)
const vulto = (x, y, h, c, t = 'm') => { const s = h / 100; return `<g transform="translate(${n2(x)} ${n2(y)}) scale(${s.toFixed(3)})" fill="${c}">` + (t === 'f' ? '<circle cx="0" cy="-90" r="8.5"/><path d="M-9 -94 Q-14 -76 -9 -72 L9 -72 Q14 -76 9 -94 Q0 -104 -9 -94Z"/><path d="M-8 -79 H8 L11 -52 L20 -20 H-20 L-11 -52Z M-9 -20 H-2 L-3 0 H-9Z M2 -20 H9 L9 0 H3Z M-8 -78 L-18 -48 L-14 -46 L-6 -64Z M8 -78 L18 -48 L14 -46 L6 -64Z"/>' : '<circle cx="0" cy="-91" r="8.5"/><path d="M-11 -80 H11 Q15 -80 16 -74 L19 -44 H14 L11 -66 V-40 L12 0 H4 L0 -38 L-4 0 H-12 L-11 -40 V-66 L-14 -44 H-19 L-16 -74 Q-15 -80 -11 -80Z"/>') + '</g>'; };

// ======================================================================
// COMPOSIÇÕES. Cada uma recebe (d, x) e devolve { s: desenho, q: [x, y] do adesivo, lo: [x, y] do louro, fr: [x, y, w, cor] da crítica }
// x: { rd, a: protagonista, b, c: colegas, tag, dir, cred, nomes }
// ======================================================================
const fundo = c => r_(0, 0, W, H, c);
const ceu = (cs, y = 0, h = H) => { const g = grade(cs, y, y + h); return `<defs>${g.d}</defs>` + r_(0, y, W, h, g.id); };
const brilho = (cs, x, y, r) => { const g = radial(cs, x, y, r); return `<defs>${g.d}</defs>` + c_(x, y, r, g.id); };
const recorte = (id, d) => `<clipPath id="${id}"><path d="${d}"/></clipPath>`;
// um rosto com duas luzes: metade de uma cor, metade de outra
const duasLuzes = (e, x, y, tam, R1, R2, o = {}) => { const i = 'c' + (++nid), dx = o.dx == null ? tam * 0.04 : o.dx; return `<defs>${recorte(i, `M-60 -60H${n2(x + dx)}L${n2(x + dx - tam * 0.1)} 420H-60Z`)}</defs>` + poe(e, x, y, tam, Object.assign({}, o, { R: R2 })) + `<g clip-path="url(#${i})">${poe(e, x, y, tam, Object.assign({}, o, { R: R1 }))}</g>`; };
const PB = ['#0c0c10', '#4a4a52', '#a9a9ae', '#f4f2ec'];
const FOGO = ['#1c0a12', '#7a2418', '#e8843a', '#ffe9b0'], FRIO = ['#071524', '#17466b', '#4fa3c4', '#dcf6ff'], VERDE = ['#06140f', '#1d4a35', '#6fae7a', '#e6ffd8'], ROXO = ['#120823', '#4b1f6e', '#c45fb4', '#ffe3f4'], SANGUE = ['#0b0508', '#5a0d14', '#c9302c', '#ffd9c2'], SEPIA = ['#21150c', '#6b4a2c', '#c39a68', '#fbeccb'];

const nomesTopo = (d, x, y, c, o = {}) => { // nomes no alto, na ordem do letreiro
  const l = d.el.slice(0, o.n || 3).map(e => maiu(e.n)), t = o.t || (l.length > 2 ? 7.4 : 9);
  return l.length === 1 ? txt(l[0], o.x || 120, y, o.t1 || 11, { c, ls: o.ls == null ? 2 : o.ls, b: 800, w: o.w || 212, f: o.f || 'sans', a: o.a }) : txt(l.join(o.sep || '\u2003'), o.x || 120, y, t, { c, ls: o.ls == null ? 0.8 : o.ls, b: 800, w: o.w || 216, f: o.f || 'sans', a: o.a });
};
const PRODS = ['BOBÃO FILMES', 'PRODUTORA DO TIO', 'PIPOCA MURCHA FILMES', 'CLAQUETE TORTA', 'BOBO & FILHOS', 'LUZ CORTADA PRODUÇÕES', 'TRIPÉ BAMBO', 'QUINTAL PICTURES', 'PASTEL DE VENTO FILMES'];
const MIUDO = ['NENHUM BOLETO FOI PAGO DURANTE AS FILMAGENS', 'FIGURINO DE BRECHÓ', 'O CAFÉ ACABOU NO SEGUNDO DIA', 'CATERING: A MÃE DO DIRETOR', 'DUBLÊ: O PRÓPRIO, SEM SABER', 'EFEITOS: UM SECADOR DE CABELO', 'TRILHA: O VIZINHO', 'CONTINUÍSTA: NINGUÉM', 'O CACHORRO RECEBEU MAIS', 'FILMADO ENTRE UMA CHUVA E OUTRA', 'ROTEIRO REVISADO NO ÔNIBUS', 'A PERUCA É ALUGADA', 'QUALQUER SEMELHANÇA É FALTA DE VERBA', 'SOM DIRETO, INFELIZMENTE', 'ESTACIONAMENTO NÃO INCLUSO', 'A CENA DO BARCO FOI NA PISCINA', 'AGRADECIMENTOS: AO SÍNDICO', 'O PRÉDIO DA CENA 12 JÁ FOI CONSERTADO'];
const credito = (d, x, y, c, o = {}) => {
  if (d.v === 'c') return '';
  const q = d.v === 't' ? 'ESPETÁCULO' : d.v === 'n' ? 'NOVELA' : d.v === 's' ? 'SÉRIE' : 'FILME', um = d.v === 'n' || d.v === 's' ? 'UMA' : 'UM';
  const w = o.w || 208, a = o.a, X = o.x || 120, i = Math.floor(x.rd() * MIUDO.length), j = (i + 1 + Math.floor(x.rd() * (MIUDO.length - 1))) % MIUDO.length;
  const L = [`${PRODS[Math.floor(x.rd() * PRODS.length)]} APRESENTA ${um} ${q} DE ${maiu(d.dir || 'BOBOLINO')}`, d.el.slice(0, 4).map(e => maiu(e.n)).join('\u2003') + (d.eu && !d.el.some(e => e.me) ? '\u2003E ' + maiu(d.eu.n) + ' (AO FUNDO)' : ''), MIUDO[i] + ' · ' + MIUDO[j]];
  return (o.so ? o.so.map(k => L[k]) : L).map((l, k) => txt(l, X, y + k * 6.6, 5.6, { c, f: 'cond', w, ls: 0.35, b: 500, a, op: o.op || 0.85 })).join('');
};
const ESTREIA = { f: ['EM BREVE', 'SÓ NOS CINEMAS', 'QUINTA NOS CINEMAS', 'NAS FÉRIAS, SE DER'], h: ['NO MUNDO INTEIRO', 'SÓ NA TELA GRANDE', 'NESTE VERÃO, INVERNO AQUI'], s: ['TODOS OS EPISÓDIOS', '1ª TEMPORADA', 'MARATONE SEM BANHO'], n: ['DE SEGUNDA A SÁBADO', 'LOGO APÓS O JORNAL'], t: ['SÁBADO E DOMINGO, 20H', 'SEXTA, SE CHOVER TAMBÉM', 'ENTRADA: 1 KG DE ALIMENTO'], d: ['DUBLADO COM CARINHO', 'SÓ NOS CINEMAS'], k: ['CURTA-METRAGEM'], c: [''] };
const data = (d, x) => { const l = ESTREIA[d.v] || ESTREIA.f; return l[Math.floor(x.rd() * l.length)]; };
// selo de classificação indicativa inventado e logotipo de quem exibe
const IDADE = { ter: ['16', '#d6392f'], sus: ['14', '#e8842f'], pol: ['14', '#e8842f'], dra: ['12', '#e0b52b'], aca: ['14', '#e8842f'], inf: ['L', '#3fa35a'], com: ['10', '#2f86c4'], rom: ['12', '#e0b52b'] };
const classe = (d, x, y, s = 12) => { const q = IDADE[d.g] || ['12', '#e0b52b']; return r_(x, y, s, s, q[1], 2) + txt(q[0], x + s / 2, y + s * 0.76, s * 0.72, { b: 900, f: 'cond' }); };
const bobflix = (x, y, h, c = '#e0303a') => { const w = h * 4.1, r = linha('BOBFLIX', x, y, w, h, { k: 0.3, p: 0.22, g: 0.1, r: 0.16 }); return `<path d="${r.d}" fill="none" stroke="${c}" stroke-width="${n2(r.s)}" stroke-linejoin="bevel"/>`; };
const tvboba = (x, y, r, c = '#ffffff') => `<g transform="translate(${x} ${y})">` + c_(0, 0, r, 'none', ` stroke="${c}" stroke-width="${n2(r * 0.22)}"`) + r_(-r * 0.62, -r * 0.42, r * 1.24, r * 0.84, c, 1.2) + c_(-r * 0.2, 0, r * 0.15, '#14101a') + c_(r * 0.24, 0, r * 0.15, '#14101a') + '</g>' + txt('TV BOBA', x + r + 4, y + r * 0.36, r * 0.98, { c, b: 900, a: 'start', ls: 0.6 });
const marca = (d, x, y, c, k) => d.v === 's' ? bobflix(x - 17, y - 8, 8.4, k) : d.v === 'n' ? tvboba(x - 20, y - 4, 6.4, c) : '';
const louros = (x, y, k, c, L) => { let s = ''; for (const v of [-1, 1]) for (let i = 0; i < 7; i++) { const t = (-62 + i * 20) * Math.PI / 180, X = x + v * Math.cos(t) * 17 * k, Y = y - Math.sin(t) * 11 * k; s += `<ellipse cx="${n2(X)}" cy="${n2(Y)}" rx="${n2(3.6 * k)}" ry="${n2(1.4 * k)}" fill="${c}" transform="rotate(${n2(v * (62 - i * 20) - v * 38)} ${n2(X)} ${n2(Y)})"/>`; } return s + L.map((l, i) => txt(l, x, y + (i - (L.length - 1) / 2) * 5.2 * k + 1.7 * k, (i ? 3.6 : 4.3) * k, { c, b: 800, f: 'cond', w: 25 * k })).join(''); };
const FESTIVAIS = [['SELEÇÃO OFICIAL', 'FEST. DE CATACUMBINHA'], ['MENÇÃO HONROSA', 'MOSTRA DO SALÃO'], ['QUASE PREMIADO', 'FESTIVAL DO BARRACÃO'], ['CONVIDADO', 'CINE PRAÇA'], ['EXIBIDO ATÉ O FIM', 'MOSTRA DE BOBÓPOLIS'], ['MELHOR LANCHE', 'FEST. DA SERRA'], ['ÚNICO INSCRITO', 'CURTA NA LAJE']];

const CP = {
  // rosto enorme, colegas nos ombros, paisagem embaixo
  epico(d, x) {
    const P = [{ c: ['#120a1c', '#43203a', '#c24a2c', '#ffb14f'], A: FOGO, B: FRIO, t: ['#fff4cf', '#f7b32b', '#a85212'] }, { c: ['#071019', '#12384a', '#2f8a90', '#f2d79a'], A: ['#1c0f0c', '#7a3f22', '#e8a45c', '#fff0cc'], B: ['#04141c', '#0f4b5c', '#46a7a8', '#e0fff6'], t: ['#ffffff', '#dfe9ea', '#7fa3ab'] }, { c: ['#1b0f0a', '#5b2f17', '#b87429', '#f6d68c'], A: SEPIA, B: ['#160d10', '#5b2230', '#c4604a', '#ffe1bf'], t: ['#fff6da', '#e8c068', '#8a5418'] }][Math.floor(x.rd() * 3)];
    const M = P.c[0]; let s = ceu(P.c) + brilho([P.c[3] + 'ee', P.c[3] + '00'], 120, 122, 118) + raios(120, 122, 22, 230, P.c[3], 0.09, 4);
    s += (d.g === 'ser' || d.g === 'ave' ? serra(x.rd, 214, mix(P.c[2], M, 0.45), 44) : cidade(x.rd, 220, mix(P.c[2], M, 0.5), null, 50));
    s += duasLuzes(x.a, 120, 104, 104, P.A, P.B);
    const g = grade([M + '00', M + 'ff@0.55', M + 'ff'], 176, 262); s += `<defs>${g.d}</defs>`;
    if (x.b) s += poe(x.b, 54, 176, 60, { R: P.B });
    if (x.c) s += poe(x.c, 188, 180, 56, { R: P.A, vira: 1 });
    s += r_(0, 170, W, 190, g.id) + obj(d.mo, x.b ? 121 : 120, 214, x.b ? 58 : 66);
    const ti = grade(P.t, 244, 306); s += `<defs>${ti.d}</defs>` + frase(x.tag, 120, 247, 200, 7.6, { c: P.c[3], i: 1, f: 'serif', b: 500, va: 'b' }).s;
    const T = titulo(d.t, { x: 16, y: 254, w: 208, h: 60, est: 'bloco', cor: ti.id, borda: M, ob: 1.6, prof: 3, fundo: mix(P.t[2], '#000000', 0.55), dy: 1 }); s += T.s;
    return { s: s + nomesTopo(d, x, 18, P.c[3]) + credito(d, x, 327, mix(P.c[3], '#ffffff', 0.4)) + txt(data(d, x), 120, 351, 7.4, { c: '#ffffff', b: 900, ls: 2, w: 150 }) + marca(d, 206, 354, '#fff'), q: [202, 52], fr: [120, 30, 210, '#ffffff'], lo: [38, 50], R: P.B };
  },
  // retrato imenso em preto e branco e uma cor só
  rosto(d, x) {
    const c = ['#e2572b', '#2f6f8f', '#d9a520', '#7a4a8c', '#3f7d58', '#c2334d'][Math.floor(x.rd() * 6)], es = luz(c) < 0.42, i = 'c' + (++nid);
    let s = fundo('#efe9dc') + `<defs>${recorte(i, 'M0 0H240V236H0Z')}</defs><g clip-path="url(#${i})">` + r_(0, 0, W, 236, mix(c, '#ffffff', 0.05)) + (x.rd() < 0.5 ? c_(120, 150, 118, mix(c, '#000000', 0.16)) : r_(0, 0, 120, 236, mix(c, '#000000', 0.16))) + poe(x.a, 120, 128, 168, { R: ['#17130f', '#5b534b', '#b8b0a4', '#fbf7ee'] }) + '</g>';
    if (x.b) s += `<g clip-path="url(#${i})">${poe(x.b, 214, 226, 56, { R: [mix(c, '#000000', 0.75), mix(c, '#000000', 0.35), mix(c, '#ffffff', 0.35), '#fff8ec'] })}</g>`;
    const T = titulo(d.t, { x: 16, y: 246, w: 208, h: 58, est: x.rd() < 0.5 ? 'medio' : 'alto', cor: '#1b1713', al: 'e', va: 't', hmax: 34 }); s += T.s;
    const f = frase(x.tag, 16, T.y2 + 13, 200, 7.8, { c: mix(c, '#000000', 0.25), f: 'serif', i: 1, b: 500, a: 'start' }); s += f.s;
    return { s: s + nomesTopo(d, x, f.y + 14, '#1b1713', { x: 16, a: 'start', w: 200, t1: 9, sep: ' · ' }) + credito(d, x, 337, '#3b342c', { x: 16, a: 'start', w: 170 }) + classe(d, 212, 334) + marca(d, 214, 330, '#1b1713'), q: [196, 196], fr: [120, 30, 200, es ? '#fff' : '#1b1713'], lo: [36, 212] };
  },
  // cartaz de festival: cor chapada, muito espaço, o objeto no lugar do sol
  arte(d, x) {
    const P = [['#e9b949', '#b5402a', '#1f2a37'], ['#cfe0d8', '#e0694a', '#20403f'], ['#e8dcc6', '#2f5d7c', '#1f1d1a'], ['#d9603f', '#f3dfae', '#33141a'], ['#26435a', '#f0b04a', '#f6ecd6'], ['#8fb3a2', '#f5e6c4', '#22342e'], ['#f0cfc4', '#a83250', '#3a1623']][Math.floor(x.rd() * 7)], esc = luz(P[0]) < 0.4;
    const R = esc ? [P[0], mix(P[0], P[2], 0.35), mix(P[1], P[2], 0.3), P[2]] : [P[2], mix(P[2], P[1], 0.55), mix(P[1], P[0], 0.55), mix(P[0], '#ffffff', 0.55)];
    let s = fundo(P[0]) + c_(120, 156, 90, P[1]) + obj(d.mo, 120, 116, 86);
    s += poe(x.a, 120, 198, 58, { R }) + r_(0, 238, W, 122, P[0]);
    s += l_('M24 238 H216', esc ? P[2] : P[2], 1.4);
    const F = Math.floor(x.rd() * FESTIVAIS.length); s += [0, 1, 2].map(k => louros(56 + k * 64, 34, 1.25, P[2], FESTIVAIS[(F + k * 2) % FESTIVAIS.length])).join('');
    const T = titulo(d.t, { x: 24, y: 250, w: 192, h: 46, est: x.rd() < 0.5 ? 'largo' : 'fino', cor: P[2], al: 'm', hmax: 22, linhas: 3 }); s += T.s;
    return { s: s + frase(x.tag, 120, 310, 180, 7.6, { c: P[2], f: 'serif', i: 1, b: 500 }).s + txt(`${maiu(x.a.n)}  em ${d.v === 't' ? 'uma peça' : d.v === 's' ? 'uma série' : 'um filme'} de  ${maiu(d.dir)}`, 120, 334, 6.8, { c: P[2], w: 190, b: 700, ls: 0.4 }) + credito(d, x, 346, P[2], { w: 180, op: 0.6, so: [2] }), q: [200, 92], fr: [120, 58, 180, P[2]], lo: [38, 196], R };
  },
  // comédia: raios de sol, letra gorda, objeto voando
  sol(d, x) {
    const P = [['#ffd23f', '#ffb81f', '#e0352b', '#ffffff', '#7a1410'], ['#59c9c3', '#3fb3ad', '#ffe14d', '#22314f', '#0e3a3f'], ['#ff8fa8', '#ff7592', '#fff04d', '#5a1a5c', '#5a1a3c'], ['#ff8a3c', '#f97524', '#ffffff', '#2b2a6b', '#4a1a08'], ['#a8d948', '#94c833', '#e8303f', '#ffffff', '#1f4a16']][Math.floor(x.rd() * 5)], v = x.rd() < 0.5 ? 1 : -1;
    let s = fundo(P[0]) + raios(120, 170, 16, 320, P[1], 1, 6) + e_(120, 256, 108, 22, P[1]);
    s += obj(d.mo, 120 + v * 72, 128, 76, { rot: v * 14 });
    if (x.b) s += poe(x.b, 120 + v * 66, 196, 58, { rot: v * 5 });
    if (x.c) s += poe(x.c, 120 - v * 78, 200, 52, { rot: -v * 6 });
    s += poe(x.a, 120 - v * (x.b ? 20 : 14), 168, 96, { rot: -v * 5 });
    s += p_('M0 262 Q120 236 240 262 V360 H0Z', P[4]);
    const T = titulo(d.t, { x: 18, y: 14, w: 204, h: 74, est: 'gordo', cor: P[2], borda: P[3], ob: 2.6, prof: 5, fundo: P[4], dy: 1, ang: -v * 3, hmax: 46 }); s += T.s;
    s += frase(x.tag, 120, 279, 200, 11, { c: '#ffffff', b: 800 }).s;
    return { s: s + nomesTopo(d, x, 312, P[0], { t1: 13 }) + credito(d, x, 326, '#ffffff') + txt(data(d, x), 120, 352, 7.6, { c: P[0], b: 900, ls: 1.6, w: 140 }) + classe(d, 16, 341) + marca(d, 206, 354, '#fff'), q: [120 - v * 86, 122], fr: [120, 298, 200, '#ffffff'], lo: [120 + v * 84, 236] };
  },
  // comédia romântica: fundo branco, dois de lado, letra colorida
  branco(d, x) {
    const c = ['#e0325c', '#1f9a9a', '#e8722a', '#7a4fb5', '#2f7fd0'][Math.floor(x.rd() * 5)], k = mix(c, '#ffffff', 0.86);
    let s = fundo('#ffffff') + brilho([k + 'ff', k + '00'], 120, 210, 150);
    const T = titulo(d.t, { x: 20, y: 36, w: 200, h: 68, est: 'bloco', e: { r: 0.05 }, cor: c, hmax: 40 }); s += T.s;
    const lema = frase(x.tag, 120, Math.min(T.y2 + 13, 122), 196, 8.6, { c: '#3a3640', b: 600 }).s.replace(/<text /g, '<text paint-order="stroke" stroke="#ffffff" stroke-width="3" ');
    if (x.b) { s += poe(x.b, 170, 188, 76, { rot: 7 }) + poe(x.a, 74, 180, 82, { rot: -6 }) + obj(d.mo, 122, 258, 62, { rot: -6 }); } else s += obj(d.mo, 182, 176, 84, { rot: 14 }) + poe(x.a, 100, 184, 92, { rot: -4 });
    s += p_('M0 292 H240 V360 H0Z', c) + p_('M0 292 q120 -14 240 0z', c) + lema;
    return { s: s + nomesTopo(d, x, 25, '#3a3640', { ls: 2 }) + txt(data(d, x), 120, 312, 12, { b: 900, ls: 2, w: 180 }) + credito(d, x, 327, '#ffffff') + classe(d, 214, 300) + marca(d, 208, 356, '#fff', '#ffffff'), q: [207, 262], fr: [120, 13, 206, c], lo: [30, 268] };
  },
  // xilogravura de cordel, papel colorido
  cordel(d, x) {
    const pp = ['#f4c95d', '#f2b8c0', '#a9d3dc', '#f3e6c8', '#bfd99a'][Math.floor(x.rd() * 5)], k = '#1d1512', R = [k, k, pp, pp], rd = x.rd;
    let s = fundo(pp); for (let i = 0; i < 26; i++) s += r_(rd() * W, rd() * H, 1 + rd() * 5, 0.5, mix(pp, '#000000', 0.14));
    s += `<rect x="9" y="9" width="222" height="342" fill="none" stroke="${k}" stroke-width="3.4"/><rect x="15" y="15" width="210" height="330" fill="none" stroke="${k}" stroke-width="1"/>`;
    s += txt(`${maiu(x.a.n)}`, 120, 30, 9, { c: k, b: 900, f: 'serif', w: 190, ls: 0.6 });
    const T = titulo(d.t, { x: 24, y: 38, w: 192, h: 78, est: 'reto', j: 0.035, cor: k, hmax: 44 }); s += T.s;
    s += l_('M24 124 H216', k, 2) + astro(120, 124, 5, 2, 6, k);
    const i = 'c' + (++nid); s += `<defs>${recorte(i, 'M18 130H222V304H18Z')}</defs><g clip-path="url(#${i})">`;
    s += raios(186, 160, 14, 34, k) + c_(186, 160, 17, pp) + `<circle cx="186" cy="160" r="15" fill="${pp}" stroke="${k}" stroke-width="2.6"/>` + c_(181, 158, 1.6, k) + c_(191, 158, 1.6, k) + l_('M180 164 q6 5 12 0', k, 1.8);
    s += p_('M18 262 Q70 238 122 254 T222 248 V304 H18Z', k); for (let q = 0; q < 26; q++) s += l_(`M${n2(20 + q * 8 + rd() * 4)} ${n2(266 + rd() * 30)} l${n2(6 + rd() * 8)} -2`, pp, 1.2);
    s += obj('cacto', 40, 226, 62, { deg: [k, k, pp] }) + obj(d.mo, 194, 236, 62, { deg: [k, k, pp, pp] });
    s += poe(x.a, 112, 194, 84, { deg: R }) + (x.b ? poe(x.b, 52, 262, 44, { deg: R }) : '') + '</g>';
    s += r_(18, 302, 204, 2.4, k) + frase(x.tag, 120, 315, 186, 8.4, { c: k, f: 'serif', b: 700, va: 't' }).s;
    return { s: s + txt(`Autoria: ${d.dir}`, 120, 338, 6.6, { c: k, f: 'serif', i: 1, w: 180, b: 600 }), q: [46, 150], fr: [120, 328, 192, k], lo: [196, 286], deg: [k, k, pp, pp] };
  },
  // policial: persiana, chuva, letra amarela
  noir(d, x) {
    const am = ['#f2c230', '#e8432f', '#f4f0e6', '#5fd0c4'][Math.floor(x.rd() * 4)], rd = x.rd, i = 'c' + (++nid);
    let s = fundo('#0d0d12') + ceu(['#23232c', '#0d0d12'], 0, 260) + cidade(rd, 216, '#17171f', mix(am, '#0d0d12', 0.55), 90);
    s += brilho(['#8b8b98aa', '#8b8b9800'], 150, 110, 110) + poe(x.a, 132, 126, 124, { R: PB });
    for (let q = 0; q < 13; q++) s += `<path d="M-10 ${n2(14 + q * 19)}L250 ${n2(-8 + q * 19)}V${n2(0 + q * 19)}L-10 ${n2(22 + q * 19)}Z" fill="#0d0d12" opacity="${q % 2 ? 0.62 : 0.4}"/>`;
    if (x.b) s += `<defs>${recorte(i, 'M0 150H96V262H0Z')}</defs><g clip-path="url(#${i})">${poe(x.b, 40, 206, 56, { R: ['#0c0c10', '#33333b', '#7d7d86', '#d9d7d0'] })}</g>`;
    let ch = ''; for (let q = 0; q < 46; q++) { const X = rd() * 250, Y = rd() * 240; ch += `M${n2(X)} ${n2(Y)}l-3 13`; } s += l_(ch, '#dfe6ee', 0.5, ' opacity=".4"');
    const g = grade(['#0d0d1200', '#0d0d12ff'], 190, 250); s += `<defs>${g.d}</defs>` + r_(0, 186, W, 176, g.id);
    const T = titulo(d.t, { x: 16, y: 230, w: 208, h: 72, est: 'bloco', e: { r: 0 }, cor: am, al: 'e', va: 'b', hmax: 46 }); s += obj(d.mo, 200, T.y - 24, 46, { rot: 12 }) + T.s;
    s += frase(x.tag, 16, 316, 208, 8.2, { c: '#f4f0e6', f: 'maq', b: 600, a: 'start' }).s;
    return { s: s + nomesTopo(d, x, 18, '#f4f0e6', { x: 16, a: 'start', w: 200 }) + credito(d, x, 335, '#b9b7b0', { x: 16, a: 'start', w: 176 }) + classe(d, 212, 336) + marca(d, 214, 332, '#fff'), q: [44, 56], fr: [120, 32, 200, am], lo: [40, 92], R: ['#0c0c10', '#4a4a52', '#a9a9ae', '#f4f2ec'] };
  },
  // terror: a casa, a luz errada, a letra que escorre
  escuro(d, x) {
    const c = ['#c4182a', '#6fbf3a', '#d9d4c8', '#e0862a'][Math.floor(x.rd() * 4)], rd = x.rd, bg = mix(c, '#000000', 0.93);
    const R = [bg, mix(c, '#000000', 0.72), mix(c, '#000000', 0.12), mix(c, '#ffffff', 0.72)];
    let s = fundo(bg) + brilho([mix(c, '#000000', 0.45) + 'ff', bg + '00'], 120, 120, 128);
    s += poe(Object.assign({}, x.a), 120, 116, 138, { R }) + `<path d="M124 0H240V260H124Q138 128 124 0Z" fill="${bg}" opacity=".74"/>`;
    const g = grade([bg + '00', bg + 'ff'], 140, 214); const g0 = grade([bg + 'e6', bg + '00'], 0, 58); s += `<defs>${g.d}${g0.d}</defs>` + r_(0, 138, W, 222, g.id) + r_(0, 0, W, 60, g0.id);
    s += morro(rd, 238, '#000000', 16) + obj(d.mo, 120, 204, 74) + (x.b ? vulto(58, 240, 27, '#000000', x.b.p && x.b.p.g) : '') + (x.c ? vulto(180, 241, 25, '#000000', x.c.p && x.c.p.g) : '');
    for (let q = 0; q < 3; q++) s += nuvem(rd() * W, 232 + q * 8, 1.5 + rd(), c, 0.12);
    const T = titulo(d.t, { x: 18, y: 250, w: 204, h: 56, est: 'alto', e: { r: 0, k: 0.24 }, j: 0.07, cor: c, hmax: 38 }); s += T.s;
    if (c !== '#d9d4c8') { const L = T.cam[T.cam.length - 1]; let g1 = ''; for (let q = 0; q < 7; q++) { const X = L.x + rd() * L.w, z = 3 + rd() * 11; g1 += `M${n2(X)} ${n2(L.y + L.h * 0.86)}v${n2(z)}`; } s += l_(g1, c, 1.7); }
    return { s: s + txt(x.tag, 120, 18, 8.6, { c: mix(c, '#ffffff', 0.55), f: 'serif', i: 1, w: 212, b: 500 }) + nomesTopo(d, x, 322, '#e8e2d6') + credito(d, x, 333, '#a39d92', d.v === 'n' || d.v === 's' ? { so: [0, 2] } : {}) + classe(d, 214, 8, 14) + marca(d, 206, 354, '#fff'), q: [48, 208], fr: [120, 32, 200, '#e8e2d6'], lo: [200, 196], R };
  },
  // ficção científica: astronauta, planeta, letra larga e fina
  espaco(d, x) {
    const P = [['#04061a', '#1b1f5c', '#7a3fa3', '#ff9d6b'], ['#030d14', '#0b3a4a', '#1f8f8a', '#d9ffb0'], ['#14040f', '#4a1030', '#c2402f', '#ffcf6b']][Math.floor(x.rd() * 3)], rd = x.rd;
    let s = ceu([P[0], P[0], P[1], P[2]]) + estrelas(rd, 70, 250) + obj('planeta', 178, 72, 96, { R: [P[0], P[1], P[2], P[3]] });
    s += brilho([P[3] + 'cc', P[3] + '00'], 112, 176, 96) + duasLuzes(x.a, 112, 160, 92, [P[0], mix(P[1], P[2], 0.5), P[3], '#ffffff'], [P[0], P[1], mix(P[2], '#8fd6ff', 0.5), '#e6fbff']);
    if (x.b) s += poe(x.b, 196, 206, 48, { R: [P[0], P[1], P[2], mix(P[3], '#ffffff', 0.4)] });
    s += p_('M0 268 Q60 238 120 252 T240 244 V360 H0Z', P[0]) + p_('M0 284 Q80 262 150 272 T240 266 V360 H0Z', mix(P[0], '#000000', 0.5)) + obj(d.mo, 42, 238, 46);
    s += frase(x.tag, 120, 20, 200, 8, { c: P[3], ls: 0.6, b: 600 }).s;
    const T = titulo(d.t, { x: 18, y: 284, w: 204, h: 34, est: 'largo', cor: '#ffffff', hmax: 20, linhas: 2 }); s += T.s;
    return { s: s + nomesTopo(d, x, T.y - 9, P[3]) + credito(d, x, 331, '#cfd6ee') + txt(data(d, x), 120, 354, 6.6, { c: P[3], b: 900, ls: 2, w: 140 }) + marca(d, 208, 355, '#fff'), q: [40, 78], fr: [120, 42, 190, '#ffffff'], lo: [204, 150] };
  },
  // abertura de novela: rostos em camadas no pôr do sol, letra dourada
  novela(d, x) {
    const P = [['#3a1c5c', '#c2456e', '#ff9b5e', '#ffe3a0'], ['#0f3a5c', '#2f8fa8', '#ffd08a', '#fff3cf'], ['#5a1230', '#c4323f', '#ff8a4f', '#ffe0a8'], ['#1f4a3a', '#5a9a5c', '#f2cf6b', '#fff6d6']][Math.floor(x.rd() * 4)], rd = x.rd;
    let s = ceu(P) + brilho(['#fffbe6ff', P[3] + '00'], 120, 214, 90) + c_(120, 214, 26, '#fffbe6') + morro(rd, 236, mix(P[1], P[0], 0.35), 26);
    const A = [mix(P[0], '#000000', 0.45), mix(P[1], P[0], 0.25), mix(P[2], '#ffffff', 0.12), '#fff6e2'];
    if (x.b) s += poe(x.b, 178, 112, 96, { R: A, k: 0.72, op: 0.96 });
    s += poe(x.a, x.b ? 78 : 120, x.b ? 122 : 120, x.b ? 114 : 128, { R: A, k: 0.42 });
    if (x.c) s += poe(x.c, 142, 182, 54, { R: A, k: 0.6 });
    const g = grade([P[0] + '00', P[0] + 'f2@0.6', P[0] + 'ff'], 190, 270); s += `<defs>${g.d}</defs>` + r_(0, 188, W, 172, g.id) + obj(d.mo, 206, 236, 44);
    const o = grade(['#fff9dc', '#f7cf5e', '#b8741a', '#ffe9a3'], 238, 304); s += `<defs>${o.d}</defs>`;
    const T = titulo(d.t, { x: 20, y: 240, w: 200, h: 62, est: 'nobre', cor: o.id, borda: mix(P[0], '#000000', 0.4), ob: 1.4, sombra: '#000000', hmax: 42, f: (X, Y) => [X, Y - Math.sin((X - 20) / 200 * Math.PI) * 5] }); s += T.s;
    s += frase(x.tag, 120, 316, 200, 8.4, { c: P[3], f: 'serif', i: 1, b: 500 }).s;
    return { s: s + r_(0, 330, W, 30, mix(P[0], '#000000', 0.5)) + tvboba(20, 345, 7, '#ffffff') + txt(d.lvl >= 3 || d.nove ? 'NOVELA DAS NOVE' : data(d, x), 224, 348, 8.4, { a: 'end', b: 900, ls: 0.8, c: P[3], w: 110 }) + nomesTopo(d, x, 16, '#ffffff'), q: [206, 200], fr: [120, 29, 210, '#ffffff'], lo: [32, 208], R: A };
  },
  // série da Bobflix: rosto cortado ao meio
  serie(d, x) {
    const P = [[SANGUE, FRIO, '#e0303a'], [ROXO, VERDE, '#d95fc4'], [FOGO, ROXO, '#ff9d3c'], [FRIO, SEPIA, '#4fc3e0']][Math.floor(x.rd() * 4)], rd = x.rd, i = 'c' + (++nid);
    let s = fundo('#0b0b10');
    if (x.b) s += `<defs>${recorte(i, 'M0 0H117V262H0Z')}${recorte(i + 'b', 'M123 0H240V262H123Z')}</defs><g clip-path="url(#${i})">${r_(0, 0, 120, 262, P[0][1])}${poe(x.a, 117, 122, 176, { R: P[0] })}</g><g clip-path="url(#${i}b)">${r_(120, 0, 120, 262, P[1][1])}${poe(x.b, 123, 122, 176, { R: P[1] })}</g>`;
    else s += ceu([P[1][1], '#0b0b10'], 0, 270) + duasLuzes(x.a, 120, 122, 158, P[0], P[1]);
    const g = grade(['#0b0b1000', '#0b0b10ff'], 176, 250); s += `<defs>${g.d}</defs>` + r_(0, 174, W, 190, g.id) + obj(d.mo, 120, 216, 50);
    s += bobflix(18, 16, 11);
    const T = titulo(d.t, { x: 18, y: 246, w: 204, h: 56, est: ['alto', 'medio', 'bloco'][Math.floor(rd() * 3)], cor: '#ffffff', hmax: 34 }); s += T.s;
    s += frase(x.tag, 120, 316, 204, 8, { c: P[2], b: 700 }).s;
    return { s: s + nomesTopo(d, x, 333, '#ffffff') + txt(d.num > 1 ? `${d.num}ª TEMPORADA` : data(d, x), 120, 350, 7.4, { c: '#b9b7c2', b: 800, ls: 2, w: 170 }) + classe(d, 212, 15, 12), q: [200, 56], fr: [120, 40, 190, '#ffffff'], lo: [38, 214] };
  },
  // lambe-lambe de teatro de bairro: tipografia de madeira, papel fluorescente, cola no poste
  lambe(d, x) {
    const P = [['#fff04d', '#ff8a3c', '#ff4f8a'], ['#c9ff5c', '#5ce0b0', '#4fb8f0'], ['#ffd84d', '#ffb0c8', '#c99aff'], ['#ffffff', '#ffe14d', '#ff9b3c']][Math.floor(x.rd() * 4)], k = '#17131a', rd = x.rd;
    const LOCAL = ['SALÃO PAROQUIAL', 'CLUBE DOS FERROVIÁRIOS', 'QUADRA DA ESCOLA', 'GALPÃO DO SEU ZEZÉ', 'CENTRO COMUNITÁRIO', 'TEATRO MUNICIPAL (NOS FUNDOS)'][Math.floor(rd() * 6)];
    let s = ceu(P) + txt(d.v === 'k' ? 'CURTA-METRAGEM' : ['HOJE!', 'SÓ 3 DIAS!', 'É TEATRO!', 'AO VIVO!'][Math.floor(rd() * 4)], 120, 34, 26, { c: k, b: 900, f: 'cond', w: 206, fixo: 1 }) + r_(14, 41, 212, 3, k);
    const T = titulo(d.t, { x: 14, y: 52, w: 212, h: 104, est: 'reto', e: { p: 0.23 }, cor: k, hmax: 60 }); s += T.s;
    const y = Math.max(140, T.y2 + 10), i = 'c' + (++nid), ph = Math.min(150, 286 - y);
    s += r_(14, y, 212, ph, k) + `<defs>${recorte(i, `M14 ${y}h212v${ph}h-212z`)}${pontos(i + 'p', P[1], 4, 1)}</defs><g clip-path="url(#${i})">${raios(80, y + ph / 2, 18, 240, mix(k, P[0], 0.22), 1, 3)}${poe(x.a, x.b ? 74 : 86, y + ph * 0.47, ph * 0.7, { deg: [k, k, P[0], P[0], '#ffffff'] })}${x.b ? poe(x.b, 164, y + ph * 0.55, ph * 0.57, { deg: [k, k, P[2], P[0], '#ffffff'] }) : obj(d.mo, 172, y + ph / 2, ph * 0.7, { deg: [k, P[2], P[0], '#ffffff'] })}</g>`;
    s += txt(`COM ${maiu(x.a.n)}${x.b ? ' E ' + maiu(x.b.n) : ''}`, 120, 302, 13, { c: k, b: 900, f: 'cond', w: 210, fixo: 1 });
    const f = frase(x.tag, 120, 316, 206, 9, { c: k, b: 700 }); s += f.s;
    s += r_(14, 326, 212, 22, k) + txt(LOCAL, 120, 336, 9, { c: P[0], b: 900, f: 'cond', w: 200 }) + txt(data(d, x), 120, 345.4, 7, { c: '#ffffff', b: 800, f: 'cond', w: 200, ls: 0.6 });
    s += l_(`M0 ${n2(96 + rd() * 20)} L${n2(90 + rd() * 40)} ${n2(120 + rd() * 20)} L240 ${n2(98 + rd() * 20)} M${n2(60 + rd() * 30)} 360 L${n2(84 + rd() * 20)} 280 L${n2(70 + rd() * 30)} 210`, '#ffffff', 1, ' opacity=".35"') + p_('M240 0 h-20 l6 5 l-2 6 l10 3 l6 9z', '#8a8078') + p_('M240 0 h-17 l7 5 l-1 5 l11 6z', '#a89d92');
    return { s, q: [196, y + ph - 16], fr: [120, 322, 200, k], lo: [42, y + ph - 18], deg: [k, k, P[0], P[0], '#ffffff'], eu: [194, y + ph - 40] };
  },
  // teatro de verdade: cortina, foco de luz, lâmpadas
  cortina(d, x) {
    const V = [['#7a1020', '#a81a2c', '#4a0712'], ['#123a5c', '#1f5a86', '#081f33'], ['#3f1f5c', '#5f3486', '#200d33']][Math.floor(x.rd() * 3)]; let s = fundo('#120a0f');
    s += p_('M120 -20 L10 300 H230Z', '#fff2c4', ' opacity=".16"') + p_('M120 -20 L46 300 H194Z', '#fff2c4', ' opacity=".2"') + e_(120, 268, 92, 17, '#ffe9a8', ' opacity=".5"') + p_('M0 268 H240 V360 H0Z', '#2b1710') + l_('M0 268 H240', '#6b3c1c', 2);
    if (x.b) s += poe(x.b, 172, 190, 52);
    if (x.c) s += poe(x.c, 70, 194, 48);
    s += obj(d.mo, x.b ? 120 : 176, x.b ? 256 : 232, 50) + poe(x.a, 118, 172, 78) + p_('M0 268 H240 V360 H0Z', '#2b1710') + l_('M0 268 H240', '#b0682f', 2.4);
    for (let i = 0; i < 5; i++) s += p_(`M${i * 12 - 4} 0 Q${i * 12 + 9} 140 ${i * 7 - 6} 300 L${i * 7 + 6} 300 Q${i * 12 + 16} 150 ${i * 12 + 9} 0Z`, V[i % 2]) + p_(`M${240 - i * 12 + 4} 0 Q${240 - i * 12 - 9} 140 ${240 - i * 7 + 6} 300 L${240 - i * 7 - 6} 300 Q${240 - i * 12 - 16} 150 ${240 - i * 12 - 9} 0Z`, V[i % 2]);
    s += [0, 1, 2, 3, 4].map(i => p_(`M${i * 48 - 2} 0 Q${i * 48 + 24} 40 ${i * 48 + 50} 0Z`, V[i % 2]) + l_(`M${i * 48} 3 Q${i * 48 + 24} 36 ${i * 48 + 48} 3`, OURO, 2.4)).join('');
    s += r_(14, 34, 212, 66, V[2], 6) + `<rect x="17" y="37" width="206" height="60" rx="4" fill="none" stroke="${OURO}" stroke-width="1.6"/>`;
    for (let i = 0; i < 20; i++) s += c_(n2(20 + i * 10.5), 34, 2.4, i % 2 ? '#fff6cf' : '#ffcf5e') + c_(n2(20 + i * 10.5), 100, 2.4, i % 2 ? '#ffcf5e' : '#fff6cf');
    const T = titulo(d.t, { x: 26, y: 42, w: 188, h: 50, est: 'nobre', e: { p: 0.14 }, cor: '#fff2c4', hmax: 34, linhas: 3 }); s += T.s;
    s += frase(x.tag, 120, 284, 200, 9, { c: '#fff2c4', f: 'serif', i: 1, b: 500 }).s;
    return { s: s + nomesTopo(d, x, 311, OURO, { t1: 13 }) + txt(`Direção de ${d.dir}`, 120, 323, 7.4, { c: '#f4e6d0', w: 200 }) + credito(d, x, 352, '#cbb6a4', { op: 0.6, so: [2] }) + txt(data(d, x), 120, 339, 7.6, { c: '#ffffff', b: 900, ls: 1.4, w: 190 }), q: [196, 126], fr: [120, 298, 200, '#ffffff'], lo: [42, 128] };
  },
  // comercial: produto gigante, preço, promessa
  anuncio(d, x) {
    const P = [['#e0302b', '#ffd23f', '#ffffff'], ['#1f7fd0', '#ffe14d', '#ffffff'], ['#1f9a5a', '#fff04d', '#ffffff'], ['#f97a1f', '#ffffff', '#3a1a5c'], ['#7a2fb0', '#ffd84d', '#ffffff']][Math.floor(x.rd() * 5)], rd = x.rd, v = rd() < 0.5 ? 1 : -1;
    let s = fundo(P[0]) + p_('M0 232 Q120 176 240 232 V360 H0Z', P[1]) + raios(120, 178, 24, 260, mix(P[0], '#ffffff', 0.14), 0.8) + p_('M0 246 Q120 200 240 246 V360 H0Z', P[1]) + c_(120 + v * 48, 184, 62, mix(P[0], '#ffffff', 0.22));
    s += poe(x.a, 120 - v * 44, 158, 88, { rot: -v * 4 }) + obj(d.mo, 120 + v * 52, 188, 112, { rot: v * 6 });
    const T = titulo(d.t, { x: 16, y: 14, w: 208, h: 78, est: 'gordo', cor: P[1], borda: mix(P[0], '#000000', 0.5), ob: 2, prof: 4, fundo: mix(P[0], '#000000', 0.62), ang: -3 }); s += T.s;
    s += p_('M0 258 Q120 226 240 258 V360 H0Z', mix(P[0], '#000000', 0.12)) + frase('“' + x.tag + '”', 120, 283, 204, 19, { c: '#ffffff', b: 800, va: 'm', lh: 1.12 }).s;
    const pr = [`${3 + Math.floor(rd() * 40)},90`, `${10 + Math.floor(rd() * 80)},99`][Math.floor(rd() * 2)];
    s += `<g transform="rotate(-10 198 122)">` + astro(198, 122, 33, 27, 16, P[1]) + txt('SÓ', 198, 108, 9, { c: '#1d1512', b: 900 }) + txt('R$ ' + pr, 198, 125, 15, { c: '#1d1512', b: 900, f: 'cond', w: 52 }) + txt('À VISTA', 198, 135, 6.4, { c: '#1d1512', b: 900 }) + '</g>';
    s += r_(0, 316, W, 44, '#ffffff') + txt(maiu(d.marca || 'CASAS BOBAS'), 120, 336, 17, { c: P[0] === '#f97a1f' ? P[2] : P[0], b: 900, w: 200, ls: 0.6 });
    return { s: s + txt(['IMAGEM MERAMENTE ILUSTRATIVA. O PRODUTO É MENOR.', 'ENQUANTO DURAREM OS ESTOQUES (TRÊS UNIDADES).', 'CONSULTE O REGULAMENTO NA GAVETA DO GERENTE.', 'OFERTA VÁLIDA ATÉ O GERENTE VOLTAR.', 'PARCELAMOS EM ATÉ VOCÊ ESQUECER.'][Math.floor(rd() * 5)], 120, 350, 5.6, { c: '#5a5560', b: 600, w: 206 }), q: [42, 126], fr: [120, 308, 200, '#ffffff'], lo: [44, 232] };
  },
  // dublagem: o bicho é a estrela; a sua cara vai na bolinha, de fone
  desenho(d, x) {
    const P = [['#5fc9f2', '#d6f4ff', '#6fcf5a', '#3f9a3f'], ['#ffb65c', '#fff0c4', '#e89a4a', '#b5662a'], ['#7a6fe0', '#ffc4e4', '#4fb0a0', '#2f7a72'], ['#3f8fe0', '#bff0ff', '#2f6fc4', '#1f4f96']][Math.floor(x.rd() * 4)], rd = x.rd;
    const BIC = ['gato', 'cachorro', 'vaca', 'capivara', 'jacare', 'sapo', 'galinha', 'pinguim', 'abelha', 'preguica', 'pombo', 'robo'], ma = OB[d.mo] ? d.mo : 'capivara', am = BIC.filter(b => b !== ma)[Math.floor(rd() * 11)] || 'sapo';
    let s = ceu([P[0], P[1]]) + raios(120, 190, 14, 280, '#ffffff', 0.18) + nuvem(48, 116, 1, '#ffffff', 0.9) + nuvem(200, 134, 0.8, '#ffffff', 0.9) + morro(rd, 236, P[2], 30) + morro(rd, 262, P[3], 20);
    s += obj(am, 196, 206, 62, { vira: 1 }) + obj(BIC.filter(b => b !== ma && b !== am)[Math.floor(rd() * 9)] || 'gato', 44, 214, 52) + e_(120, 256, 70, 10, '#000000', ' opacity=".18"') + obj(ma, 118, 188, 140);
    const T = titulo(d.t, { x: 18, y: 16, w: 204, h: 78, est: 'gordo', cor: '#ffffff', borda: mix(P[3], '#000000', 0.35), ob: 3, prof: 5, fundo: mix(P[3], '#000000', 0.6), f: (X, Y) => [X, Y + Math.pow((X - 120) / 102, 2) * 7], hmax: 48 }); s += T.s;
    s += p_('M0 276 Q120 262 240 276 V360 H0Z', mix(P[3], '#000000', 0.45)) + txt(d.v === 'd' ? 'COM AS VOZES DE' : 'COM', 120, 283, 7.4, { c: '#fff3b0', b: 900, ls: 1.4 });
    const L = d.el.slice(0, 3), w = 200 / L.length;
    L.forEach((e, j) => { const X = 20 + w * (j + 0.5), i = 'c' + (++nid), r = j ? 13.5 : 17, cy = 305; s += `<defs>${recorte(i, `M${X - r} ${cy}a${r} ${r} 0 1 1 ${r * 2} 0a${r} ${r} 0 1 1 ${-r * 2} 0z`)}</defs>` + c_(X, cy, r + 2, j ? '#ffffff' : '#ffd23f') + c_(X, cy, r, P[0]) + `<g clip-path="url(#${i})">${poe(e, X, cy + 1.5, r * 1.45)}</g>` + (d.v === 'd' ? l_(`M${n2(X - r * 0.72)} ${cy + 1} Q${n2(X - r * 0.74)} ${n2(cy - r * 0.86)} ${X} ${n2(cy - r * 0.86)} Q${n2(X + r * 0.74)} ${n2(cy - r * 0.86)} ${n2(X + r * 0.72)} ${cy + 1}`, '#22202b', 2) + e_(n2(X - r * 0.72), cy + 2, 2.6, 4, '#22202b') + e_(n2(X + r * 0.72), cy + 2, 2.6, 4, '#22202b') : '') + txt(maiu(e.n), X, 334, 7, { b: 900, w: w - 6, c: j ? '#ffffff' : '#ffd23f' }); });
    return { s: s + txt(x.tag, 120, 350, 7.6, { c: '#ffffff', w: 206, b: 700 }) + classe(d, 220, 8), q: [204, 122], fr: [120, 272, 200, '#ffffff'], lo: [38, 134] };
  },
  // drama de época: retrato a óleo com moldura
  epoca(d, x) {
    const P = [['#5a1f2a', '#6b2a36'], ['#1f3f4a', '#2a505c'], ['#4a4a22', '#5a5a2e'], ['#3a2a4a', '#48365c']][Math.floor(x.rd() * 4)], i = 'c' + (++nid);
    let s = fundo(P[0]); for (let y = 0; y < 15; y++) for (let X = 0; X < 9; X++) s += p_(`M${X * 30 + (y % 2) * 15} ${y * 26} q7 8 0 17 q-7 -9 0 -17z`, P[1]);
    const g = grade(['#fbe7a8', '#c08a2e', '#f7d77c', '#8a5a18'], 26, 226, 40, 200); s += `<defs>${g.d}${recorte(i, 'M48 128a72 88 0 1 1 144 0a72 88 0 1 1 -144 0z')}</defs>`;
    s += e_(120, 131, 90, 106, '#000000', ' opacity=".35"') + e_(120, 128, 88, 104, g.id) + e_(120, 128, 79, 95, mix('#c08a2e', '#000000', 0.5)) + e_(120, 128, 76, 92, g.id);
    for (let q = 0; q < 28; q++) { const t = q * Math.PI / 14; s += c_(n2(120 + Math.cos(t) * 82), n2(128 + Math.sin(t) * 98), 2.6, '#fbe7a8'); }
    s += `<g clip-path="url(#${i})">` + r_(40, 30, 160, 200, '#3a2a1c') + brilho(['#a88650ff', '#3a2a1c00'], 104, 104, 110) + (x.b ? poe(x.b, 164, 150, 58, { R: SEPIA, k: 0.8 }) : '') + poe(x.a, x.b ? 104 : 120, 122, 90, { R: ['#1c120a', '#6f4a30', '#d3a675', '#fff1d4'], k: 0.45 }) + '</g>';
    s += p_('M88 22 Q120 -4 152 22 Q136 16 120 26 Q104 16 88 22Z', g.id) + obj(d.mo, 120, 226, 44);
    const T = titulo(d.t, { x: 22, y: 254, w: 196, h: 46, est: 'nobre', cor: '#f7dc94', hmax: 28, linhas: 3 }); s += T.s;
    s += l_('M40 306 H96 M144 306 H200', '#c08a2e', 1) + astro(120, 306, 4, 1.6, 4, '#f7dc94') + frase(x.tag, 120, 317, 200, 8, { c: '#f4e6d0', f: 'serif', i: 1, b: 500 }).s;
    return { s: s + nomesTopo(d, x, 336, '#f7dc94', { f: 'serif' }) + credito(d, x, 345, '#cbb79a', { op: 0.7, so: [0, 2] }) + marca(d, 212, 20, '#fff'), q: [204, 210], fr: [120, 247, 200, '#ffffff'], lo: [34, 214] };
  },
  // suspense de papel recortado
  recorte(d, x) {
    const P = [['#e8622a', '#17130f', '#f6ead0', '#c23a1c'], ['#d9303a', '#121016', '#f4e8d6', '#8f1626'], ['#2f8f8a', '#0f1a1c', '#f7ecd0', '#e8a22a'], ['#e8b52a', '#17141c', '#ffffff', '#c23a3f'], ['#6a4fa0', '#120e1c', '#f4e6c8', '#e0567a']][Math.floor(x.rd() * 5)], rd = x.rd, z = q => n2((rd() - 0.5) * q);
    let s = fundo(P[0]) + p_(`M0 0 H240 V${n2(70 + rd() * 20)} L150 ${n2(104 + rd() * 16)} L96 ${n2(80 + rd() * 20)} L0 ${n2(120 + rd() * 14)}Z`, P[3]);
    const e = []; for (let i = 0; i < 6; i++) e.push(112 - i * 18); s += `<g transform="rotate(${n2(rd() * 40)} 120 138)">` + e.map((r, i) => p_(`M${n2(120 - r + z(9))} ${n2(138 - r + z(9))}L${n2(120 + r + z(9))} ${n2(138 - r + z(9))}L${n2(120 + r + z(9))} ${n2(138 + r + z(9))}L${n2(120 - r + z(9))} ${n2(138 + r + z(9))}Z`, i % 2 ? P[0] : P[1], ` transform="rotate(${i * 13} 120 138)"`)).join('') + '</g>';
    s += c_(120, 140, 60, P[2]) + poe(x.a, 120, 138, 82, { deg: [P[1], P[1], P[0], P[2], P[2]] });
    s += p_(`M0 ${n2(206 + rd() * 10)} L70 ${n2(196 + rd() * 14)} L128 ${n2(214 + rd() * 10)} L240 ${n2(192 + rd() * 14)} V360 H0Z`, P[1]);
    s += obj(d.mo, 200, 206, 52, { deg: [P[1], P[0], P[2]], rot: 10 }) + (x.b ? vulto(34, 232, 74, P[2], x.b.p && x.b.p.g) + vulto(38, 232, 74, P[1], x.b.p && x.b.p.g) : '');
    const q = quebra(d.t, 196, 70, Object.assign({}, EST.reto)), hs = q.hs.map(h => Math.min(h, 34)), tot = hs.reduce((a, h) => a + h + 8, 0); let y = 232 + Math.max(0, (76 - tot) / 2);
    q.L.forEach((l, i) => { const h = hs[i], w = Math.min(196, 196 * h / altura(l, 196, 0.38, 0.2, 0.09)), X = 20 + (i % 2 ? 196 - w : 0) * 0.5 + z(6), an = z(4), r = linha(l, X, y, w, h, { k: 0.38, p: 0.2, g: 0.09, r: 0, j: 0.03, rnd: rd }); s += `<g transform="rotate(${an} ${n2(X + w / 2)} ${n2(y + h / 2)})">` + p_(`M${n2(X - 6 + z(3))} ${n2(y - 4 + z(3))}L${n2(X + w + 6 + z(3))} ${n2(y - 5 + z(3))}L${n2(X + w + 5 + z(3))} ${n2(y + h + 4 + z(3))}L${n2(X - 5 + z(3))} ${n2(y + h + 5 + z(3))}Z`, i % 2 ? P[2] : P[0]) + `<path d="${r.d}${r.a}" fill="none" stroke="${P[1]}" stroke-width="${n2(r.s)}" stroke-linejoin="miter" stroke-miterlimit="3"/></g>`; y += h + 9; });
    return { s: s + nomesTopo(d, x, 20, P[2]) + frase(x.tag, 120, 324, 204, 8.4, { c: P[2], b: 700 }).s + credito(d, x, 340, P[2], { op: 0.7 }), q: [42, 74], fr: [120, 36, 200, P[2]], lo: [204, 116], deg: [P[1], P[0], P[2], P[2]] };
  },
  // quatro caras, quatro cores
  pop(d, x) {
    const C = [['#ff4f8a', '#fff04d', '#2b1a5c', '#ffffff'], ['#2fc4c0', '#ff7a3c', '#1a2f5c', '#fff6cf'], ['#ffd23f', '#e0303a', '#3a1a4a', '#ffffff'], ['#6a5fe0', '#8fffb0', '#1c0f3f', '#ffe3f4']], rd = x.rd, M = ['feliz', 'bravo', 'grito', 'galante', 'triste', 'medo'], o = Math.floor(rd() * 6); let s = fundo('#ffffff');
    const q4 = d.el.length > 2 ? [x.a, x.b, x.c, x.a] : x.b ? [x.a, x.b, x.b, x.a] : [x.a, x.a, x.a, x.a];
    [[8, 8], [122, 8], [8, 122], [122, 122]].forEach((q, i) => { const c = C[(i + o) % 4], id = 'c' + (++nid); s += `<defs>${recorte(id, `M${q[0]} ${q[1]}h110v110h-110z`)}${pontos(id + 'p', c[1], 6, 1.6)}</defs>` + r_(q[0], q[1], 110, 110, c[0]) + `<g clip-path="url(#${id})">` + r_(q[0], q[1], 110, 110, `url(#${id}p)`) + poe(Object.assign({}, q4[i], { m: i ? M[(i + o) % 6] : q4[i].m }), q[0] + 55, q[1] + 56, 84, { deg: [c[2], mix(c[2], c[1], 0.5), c[1], c[3], c[3]], vira: i % 2 }) + '</g>'; });
    const T = titulo(d.t, { x: 14, y: 241, w: 212, h: 54, est: 'bloco', cor: '#17131a', hmax: 42 }); s += c_(120, 121, 25, '#ffffff') + obj(d.mo, 120, 121, 36) + T.s;
    s += frase(x.tag, 120, Math.min(316, Math.max(311, T.y2 + 13)), 206, 8.6, { c: '#e0303a', b: 800 }).s;
    return { s: s + nomesTopo(d, x, 334, '#17131a') + credito(d, x, 344, '#5a5560', d.v === 's' ? { so: [0, 2], x: 14, a: 'start', w: 172 } : { so: [0, 2] }) + marca(d, 212, 357, '#17131a'), q: [200, 222], fr: [120, 325, 200, '#17131a'], lo: [40, 224] };
  },
  // ação: três faixas na diagonal, explosão, letra inclinada
  rua(d, x) {
    const P = [['#ff6a1f', '#ffd23f', '#14101a', FOGO, FRIO], ['#e0203a', '#ffffff', '#120a12', SANGUE, PB], ['#18b0c4', '#f7ff5c', '#0a141c', FRIO, FOGO], ['#8fd63f', '#ffffff', '#0d140a', VERDE, SEPIA]][Math.floor(x.rd() * 4)], rd = x.rd, L = [x.a, x.b, x.c].filter(Boolean); let s = fundo(P[2]);
    const fx = L.length === 1 ? [[0, 250]] : L.length === 2 ? [[0, 150], [156, 100]] : [[0, 118], [124, 66], [196, 58]], sk = 46;
    fx.forEach((f, i) => { const id = 'c' + (++nid), a = f[0] - 10, b = f[0] + f[1] - 10; s += `<defs>${recorte(id, `M${a + sk} 0H${i === fx.length - 1 ? 300 : b + sk}L${i === fx.length - 1 ? 300 : b - 6} 246H${i ? a - 6 : -20}L${i ? a + sk : -20} 0Z`)}</defs><g clip-path="url(#${id})">` + r_(-20, 0, 320, 250, i ? mix(P[0], '#000000', i * 0.28) : P[0]) + raios(a + f[1] / 2 + 24, 130, 20, 260, P[1], 0.22, i * 7) + poe(L[i], Math.min(a + f[1] / 2 + 24, L.length > 2 && i === 2 ? 216 : 999), i ? 128 + i * 14 : 112, i ? 92 : L.length === 1 ? 136 : 118, { R: P[i % 2 ? 4 : 3], k: 0.8 }) + '</g>'; });
    s += cidade(rd, 258, P[2], P[1], 26) + '<g>' + astro(196, 236, 44, 24, 13, P[1], 8) + astro(196, 236, 31, 17, 13, P[0], 20) + obj(d.mo, 196, 232, 54, { rot: -8 }) + '</g>' + r_(0, 256, W, 104, P[2]);
    const T = titulo(d.t, { x: 20, y: 250, w: 200, h: 54, est: 'bloco', e: { r: 0 }, cor: P[1], prof: 3.4, fundo: P[0], dx: -0.8, dy: 0.9, f: (X, Y) => [X + (280 - Y) * 0.2, Y - (X - 120) * 0.05] }); s += T.s;
    return { s: s + nomesTopo(d, x, 16, '#ffffff') + frase(x.tag, 120, 325, 206, 8.4, { c: '#ffffff', b: 800, i: 1 }).s + credito(d, x, 337, '#b9b4c2') + classe(d, 220, 340) + marca(d, 212, 334, '#fff'), q: [42, 212], fr: [120, 30, 200, P[1]], lo: [40, 60] };
  },
  // super-herói: de baixo pra cima, cidade pequena, letra de metal
  heroi(d, x) {
    const rd = x.rd, N = d.num || 1, P = [['#0b1a3f', '#2f5fb0', '#ff8f4a', '#ffe08a'], ['#2a0a2f', '#a0304f', '#ff9a3f', '#ffe7a0'], ['#04252f', '#14808a', '#b9e35c', '#f7ffc4'], ['#1a1a24', '#5a5a6e', '#e0402f', '#ffd9a0'], ['#30140a', '#a3541a', '#f7b733', '#fff3c4']][(N - 1 + Math.floor(rd() * 2)) % 5];
    let s = ceu([P[0], P[1], P[2], P[3]], 0, 280) + raios(120, 232, 26, 330, '#ffffff', 0.13, 3) + nuvem(34, 60, 1.6, '#ffffff', 0.25) + nuvem(206, 92, 1.8, '#ffffff', 0.22);
    s += d.g === 'ser' || (x.a.c || '').includes('caatinga') || (x.a.c || '').includes('rapadura') ? serra(rd, 238, mix(P[0], P[1], 0.35), 34) + obj('cacto', 26, 218, 46, { R: [P[0], P[0], mix(P[0], P[1], 0.5), P[1]] }) + obj('cacto', 222, 224, 36, { R: [P[0], P[0], mix(P[0], P[1], 0.5), P[1]] }) : cidade(rd, 244, mix(P[0], '#000000', 0.2), P[3], 62);
    if (x.b) s += poe(x.b, 196, 176, 54, { R: [mix(P[0], '#000000', 0.4), P[1], mix(P[2], '#ffffff', 0.2), '#fff6e2'], k: 0.75 });
    if (x.c) s += poe(x.c, 44, 180, 50, { R: [mix(P[0], '#000000', 0.4), P[1], mix(P[2], '#ffffff', 0.2), '#fff6e2'], k: 0.75 });
    s += brilho([P[3] + 'dd', P[3] + '00'], 120, 118, 86) + poe(x.a, 120, 112, 104) + obj(d.mo, 196, 238, 42);
    const g = grade([P[0] + '00', P[0] + 'ff'], 206, 258); s += `<defs>${g.d}</defs>` + r_(0, 204, W, 156, g.id);
    const m = grade(['#ffffff', '#cfd9e6', '#5f7390', '#e8eef6', '#9db0c9'], 244, 304); s += `<defs>${m.d}</defs>`;
    const [pri, sub] = String(d.t).split(/: ?/), T = titulo(pri, { x: 16, y: sub ? 238 : 244, w: 208, h: sub ? 50 : 58, est: 'bloco', cor: m.id, borda: mix(P[0], '#000000', 0.45), ob: 2.4, prof: 4.5, fundo: P[2], f: (X, Y) => [120 + (X - 120) * (1 + (Y - 274) * 0.0022), Y - Math.pow((X - 120) / 104, 2) * 5] }); s += T.s;
    if (sub) { const w = Math.min(204, larg(maiu(sub), 11, 'cond', 1.4, 900) + 18); s += p_(`M${n2(120 - w / 2 + 3)} 297H${n2(120 + w / 2 + 3)}L${n2(120 + w / 2 - 3)} 312H${n2(120 - w / 2 - 3)}Z`, P[2]) + txt(maiu(sub), 120, 308.4, 11, { c: mix(P[0], '#000000', 0.3), b: 900, f: 'cond', ls: 1.4, w: w - 14 }); }
    return { s: s + nomesTopo(d, x, 18, '#ffffff') + frase(x.tag, 120, sub ? 324 : 320, 206, 8.4, { c: P[3], b: 700, i: 1 }).s + credito(d, x, 335, '#cfd6e4') + classe(d, 220, 340), q: [44, 60], fr: [120, 32, 200, '#ffffff'], lo: [200, 60] };
  },
  // musical, noite: letra de neon
  neon(d, x) {
    const P = [['#0f0626', '#ff3fa8', '#3fe0ff'], ['#0a0a26', '#ffa52f', '#7a6bff'], ['#1c0414', '#ff5a3c', '#ffe14d']][Math.floor(x.rd() * 3)], rd = x.rd; let s = fundo(P[0]) + brilho([P[1] + '88', P[0] + '00'], 60, 170, 130) + brilho([P[2] + '77', P[0] + '00'], 190, 160, 120);
    let g = ''; for (let i = 0; i < 9; i++) g += `M${120 + (i - 4) * 18} 236L${120 + (i - 4) * 74} 330`; for (let i = 0; i < 6; i++) g += `M0 ${n2(236 + i * i * 2.6 + i * 3)}H240`; s += l_(g, P[1], 0.9, ' opacity=".55"');
    for (let i = 0; i < 26; i++) { const t = rd() * 6.28, r = 40 + rd() * 90; s += c_(n2(120 + Math.cos(t) * r), n2(124 + Math.sin(t) * r * 0.9), n2(1 + rd() * 2.4), i % 2 ? P[1] : P[2], ' opacity=".65"'); }
    const RA = [P[0], mix(P[0], P[1], 0.6), mix(P[1], '#ffffff', 0.25), '#fff4fa'], RB = [P[0], mix(P[0], P[2], 0.5), mix(P[2], '#ffffff', 0.2), '#f4ffff'];
    if (x.b) s += poe(x.b, 178, 172, 72, { R: RB });
    s += duasLuzes(x.a, x.b ? 92 : 120, 166, 98, RA, RB) + obj(d.mo, 204, 226, 44);
    const k = grade([P[0] + '00', P[0] + 'ff'], 220, 292); s += `<defs>${k.d}</defs>` + r_(0, 218, W, 142, k.id);
    const T = titulo(d.t, { x: 24, y: 22, w: 192, h: 78, est: 'neon', cor: P[1], hmax: 40, sd: 1 }); const L = T.cam.map(r => [8, 5, 0].map((m, i) => `<path d="${r.d}${r.a}" fill="none" stroke="${i === 2 ? '#fff6fb' : P[1]}" stroke-width="${n2(r.s * (i === 2 ? 0.5 : 1) + m)}" stroke-linecap="round" stroke-linejoin="round" opacity="${[0.2, 0.42, 1][i]}"/>` + (i === 1 ? `<path d="${r.d}${r.a}" fill="none" stroke="${P[1]}" stroke-width="${n2(r.s)}" stroke-linecap="round" stroke-linejoin="round"/>` : '')).join('')).join('');
    s += `<rect x="12" y="10" width="216" height="102" rx="12" fill="${P[0]}" opacity=".5"/><rect x="12" y="10" width="216" height="102" rx="12" fill="none" stroke="${P[2]}" stroke-width="5" opacity=".28"/><rect x="12" y="10" width="216" height="102" rx="12" fill="none" stroke="${mix(P[2], '#ffffff', 0.45)}" stroke-width="1.8"/>` + L;
    s += frase(x.tag, 120, 290, 206, 10, { c: P[2], b: 800 }).s;
    return { s: s + nomesTopo(d, x, 316, '#ffffff', { t1: 13 }) + credito(d, x, 330, '#cfc4dc') + txt(data(d, x), 120, 353, 7, { c: P[1], b: 900, ls: 1.8, w: 150 }) + marca(d, 208, 354, '#fff'), q: [42, 136], fr: [120, 124, 200, '#ffffff'], lo: [38, 254] };
  },
  // romance: o casal some no céu e volta pequeno lá embaixo
  casal(d, x) {
    const P = [['#f7a07a', '#f7cfa0', '#7a3a5c', '#fff3dc'], ['#8fc4dc', '#f4e3c4', '#2f4f6b', '#ffffff'], ['#e88aa0', '#ffe0c4', '#5a2447', '#fff6ea'], ['#9ad0b4', '#fdf0c8', '#2a5548', '#ffffff']][Math.floor(x.rd() * 4)], rd = x.rd, A = [P[2], mix(P[2], P[0], 0.5), mix(P[0], P[1], 0.6), P[3]];
    let s = ceu([P[0], P[1], P[3]], 0, 260);
    if (x.b) s += poe(x.b, 166, 108, 122, { R: A, k: 0.55, rot: 5 }) + poe(x.a, 82, 104, 128, { R: A, k: 0.35, rot: -5 }); else s += poe(x.a, 120, 108, 146, { R: A, k: 0.4 });
    const g = grade([P[1] + '00', P[1] + 'ff', P[3]], 140, 214); s += `<defs>${g.d}</defs>` + r_(0, 138, W, 124, g.id) + nuvem(56, 172, 1.6, '#ffffff', 0.7) + nuvem(190, 184, 1.4, '#ffffff', 0.7);
    s += morro(rd, 236, mix(P[2], P[1], 0.5), 22, 262) + p_('M0 252 Q90 232 240 246 V270 H0Z', P[2]) + l_('M190 250 q-3 -20 0 -34', P[2], 4) + c_(190, 206, 17, P[2]) + c_(177, 214, 11, P[2]) + c_(203, 214, 12, P[2]);
    s += (x.b ? vulto(110, 248, 30, P[2], x.a.p && x.a.p.g) + vulto(122, 247, 30, P[2], x.b.p && x.b.p.g) : vulto(116, 248, 32, P[2], x.a.p && x.a.p.g)) + obj(d.mo, 44, 232, 34);
    s += r_(0, 262, W, 98, P[3]);
    const T = titulo(d.t, { x: 20, y: 263, w: 200, h: 42, est: 'medio', e: { k: 0.52, p: 0.1, r: 0.32, cap: 'round' }, cor: P[2], hmax: 29, linhas: 3 }); s += T.s;
    return { s: s + nomesTopo(d, x, 334, P[2], { ls: 1.6, w: 176, t1: 10, t: 8 }) + frase(x.tag, 120, Math.min(323, Math.max(318, T.y2 + 10)), 200, 8.4, { c: mix(P[2], P[0], 0.3), f: 'serif', i: 1, b: 600 }).s + credito(d, x, 344, P[2], { op: 0.75, so: [0, 2], w: 172 }) + classe(d, 14, 340) + marca(d, 214, 260, P[3], P[3]), q: [204, 156], fr: [120, 14, 200, P[2]], lo: [36, 150], R: A };
  },
  // comédia de elenco: todo mundo espremido, olhando pra câmera
  elenco(d, x) {
    const P = [['#f2c230', '#2b1f3a', '#e0402f'], ['#ef7f5a', '#2a1a24', '#fff3cf'], ['#7fc4b0', '#1f2f2b', '#e0402f'], ['#c9b6f2', '#2a1f47', '#e0402f'], ['#f7f2e6', '#22202b', '#1f7fd0']][Math.floor(x.rd() * 5)], L = d.el.slice(0, 5), n = L.length, rd = x.rd;
    const pos = n === 1 ? [[120, 158, 112]] : n === 2 ? [[82, 164, 92], [168, 158, 82]] : n === 3 ? [[120, 178, 88], [52, 138, 66], [188, 138, 66]] : n === 4 ? [[92, 190, 82], [172, 186, 72], [52, 122, 58], [138, 118, 58]] : [[120, 196, 80], [48, 184, 64], [194, 184, 64], [82, 118, 54], [160, 118, 54]];
    let s = fundo(P[0]) + r_(0, 0, W, H, mix(P[0], '#ffffff', 0.12)) + p_('M0 0H240V268H0Z', P[0]);
    for (let i = n - 1; i >= 0; i--) s += poe(L[i], pos[i][0], pos[i][1], pos[i][2], { rot: i ? (pos[i][0] < 120 ? -3 : 3) : 0 });
    s += r_(0, 252, W, 108, P[1]) + obj(d.mo, n > 2 ? 120 : 204, n > 2 ? 258 : 244, 46);
    const T = titulo(d.t, { x: 16, y: n > 2 ? 278 : 262, w: 208, h: n > 2 ? 32 : 46, est: 'bloco', cor: P[0], hmax: 34, linhas: n > 2 ? 2 : 3 }); s += T.s;
    let y = 24; const ns = d.el.slice(0, 5).map(e => maiu(e.n)); const l1 = ns.slice(0, 3).join('\u2003'), l2 = ns.slice(3).join('\u2003');
    s += txt(l1, 120, y, n === 1 ? 14 : 8.4, { c: P[1], b: 900, w: 214, ls: 0.5 }) + (l2 ? txt(l2, 120, y + 11, 8.4, { c: P[1], b: 900, w: 214, ls: 0.5 }) : '');
    return { s: s + frase(x.tag, 120, l2 ? 48 : 38, 206, 9, { c: P[2] === '#fff3cf' ? '#7a1f14' : P[2], b: 800 }).s + credito(d, x, 326, mix(P[0], '#ffffff', 0.5)) + txt(data(d, x), d.v === 'n' || d.v === 's' ? 16 : 120, 352, 7.4, { c: '#ffffff', b: 900, ls: 1.8, w: 150, a: d.v === 'n' || d.v === 's' ? 'start' : 'middle' }) + marca(d, 208, 354, '#fff'), q: [204, 232], fr: [120, 62, 200, P[1]], lo: [36, 238] };
  }
};
CZ.CP = CP;

// que composição combina com quê
const POR_G = { aca: ['rua', 'epico', 'noir', 'pop'], ave: ['epico', 'recorte', 'rua'], com: ['sol', 'elenco', 'pop', 'branco'], rom: ['branco', 'casal', 'sol'], dra: ['rosto', 'arte', 'casal', 'epoca'], ter: ['escuro', 'recorte', 'escuro'], sus: ['recorte', 'noir', 'escuro', 'rosto'], pol: ['noir', 'rua', 'recorte'], sci: ['espaco', 'neon', 'espaco'], her: ['heroi'], epo: ['epoca', 'casal', 'epico'], ser: ['cordel', 'epico', 'cordel'], mus: ['neon', 'pop', 'elenco'], inf: ['desenho', 'sol'] };
const escolhe = (d, r) => {
  const P = POR_G[d.g] || POR_G.dra;
  if (d.cp && CP[d.cp]) return d.cp;
  if (d.v === 'c') return 'anuncio';
  if (d.v === 'd') return 'desenho';
  if (d.v === 't') return (d.lvl || 0) < 2 ? 'lambe' : r() < 0.62 ? 'cortina' : P[Math.floor(r() * P.length)];
  if (d.v === 'k') return r() < 0.5 ? 'arte' : P[Math.floor(r() * P.length)];
  if (d.v === 'n') return r() < 0.6 ? 'novela' : d.g === 'com' ? (r() < 0.5 ? 'elenco' : 'sol') : r() < 0.5 && d.g !== 'ser' ? 'casal' : 'novela';
  if (d.v === 's') return r() < 0.5 ? 'serie' : P[Math.floor(r() * P.length)];
  return P[Math.floor(r() * P.length)];
};

// ---------- adesivos que a vida cola no cartaz ----------
const adesivo = (t, x, y, tom) => { // tom: 'b' sucesso | 'r' fracasso
  const c = tom === 'r' ? '#ffe14d' : '#e0303a', k = tom === 'r' ? '#22202b' : '#ffffff', L = corta(maiu(t), 46, 8.6, 'cond', 0, 900).slice(0, 4), R = 27;
  const z = Math.min(9.4, 34 / L.length);
  return `<g transform="rotate(-11 ${x} ${y})">` + (tom === 'r' ? r_(x - 32, y - L.length * z * 0.56 - 4, 64, L.length * z * 1.12 + 8, '#000000', 2, ' opacity=".25" transform="translate(1.5 2)"') + r_(x - 32, y - L.length * z * 0.56 - 4, 64, L.length * z * 1.12 + 8, c, 2) : c_(x + 1.5, y + 2, R + 2, '#000000', ' opacity=".25"') + astro(x, y, R + 4, R, 22, c) + `<circle cx="${x}" cy="${y}" r="${R - 3}" fill="none" stroke="#ffffff" stroke-width=".9" opacity=".8"/>`) + L.map((l, i) => txt(l, x, y + (i - (L.length - 1) / 2) * z * 1.1 + z * 0.36, z, { c: k, b: 900, f: 'cond', w: tom === 'r' ? 58 : 43 })).join('') + '</g>';
};
const seloOuro = (x, y, t) => { let s = `<g transform="translate(${x} ${y})">`; s += p_('M-10 14 l-6 24 l9 -5 l4 8 l5 -22z M10 14 l6 24 l-9 -5 l-4 8 l-5 -22z', '#b3203a') + astro(1, 2, 25, 22, 20, '#000000', 0, ' opacity=".25"') + astro(0, 0, 25, 22, 20, '#d9961f', 0) + c_(0, 0, 19, '#f7cf5e') + `<circle r="17" fill="none" stroke="#b97f13" stroke-width=".9"/>`; const L = t || ['BOBO', 'DE OURO']; return s + txt(L[0], 0, -2.4, 9.4, { c: '#6b3f08', b: 900, f: 'cond', w: 28 }) + txt(L[1], 0, 5.6, 6.6, { c: '#6b3f08', b: 900, f: 'cond', w: 29 }) + txt(L[2] || '', 0, 11.6, 4.4, { c: '#6b3f08', b: 900, f: 'cond', w: 24 }) + '</g>'; };
// caneta esferográfica: chifre, bigode e dente preto na vilã
const caneta = (x, y, tam) => { const k = tam / 50; return `<g transform="translate(${n2(x)} ${n2(y)}) scale(${n2(k)}) translate(-50 -46)" fill="none" stroke="#1f3fc4" stroke-width="${n2(1.7 / k + 0.6)}" stroke-linecap="round" stroke-linejoin="round" opacity=".92"><path d="M33 26 Q22 16 27 2 Q32 14 43 21 M32 20 l5 -3 M67 26 Q78 16 73 2 Q68 14 57 21 M68 20 l-5 -3"/><path d="M50 55 Q43 50 34 55 Q28 60 25 53 M50 55 Q57 50 66 55 Q72 60 75 53"/><path d="M47 61 v4 h4 v-4 z" fill="#1f3fc4"/></g>`; };

// ---------- montagem ----------
CZ.compo = d => escolhe(d, semente('cp' + d.seed + d.t));
CZ.svg = (d, o = {}) => {
  nid = 0;
  const cp = CZ.compo(d), r = semente(d.seed + '|' + d.t), el = (d.el && d.el.length ? d.el : [{ n: 'Bobolino', p: null, c: 'basico' }]).map(e => Object.assign({}, e));
  const D = Object.assign({}, d, { el, dir: d.dir || 'Bobolino Ramalho' }), st = d.st || {};
  let x = { rd: r, a: el[0], b: el[1], c: el[2], tag: d.tag || '' }, q;
  try { q = CP[cp](D, x); } catch (e) { if (window.console) console.error('cartaz', cp, e); q = { s: fundo('#2b2433') + titulo(d.t, { x: 20, y: 120, w: 200, h: 100, est: 'bloco', cor: '#ffffff' }).s, q: [190, 60], lo: [40, 60], fr: [120, 300, 200, '#fff'] }; }
  let s = q.s;
  if (d.ponta && d.eu) { // figurante: aparece pequeno, e a sua mãe achou
    const [ex, ey] = q.eu || PONTA[cp] || [198, 224], v = ex < 116 ? -1 : 1, X = k => ex + v * k;
    s += poe(d.eu, ex, ey, 17, { R: q.R, k: 0.55, deg: q.deg }) + `<g fill="none" stroke="#e0202a" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="M${X(-17)} ${ey + 3} C${X(-20)} ${ey - 21} ${X(18)} ${ey - 23} ${X(18)} ${ey + 1} C${X(18)} ${ey + 25} ${X(-16)} ${ey + 26} ${X(-16)} ${ey - 1} C${X(-14)} ${ey - 14} ${X(-4)} ${ey - 20} ${X(7)} ${ey - 19}"/><path d="M${X(-45)} ${ey - 27} Q${X(-28)} ${ey - 29} ${X(-19)} ${ey - 15} M${X(-27)} ${ey - 16} L${X(-19)} ${ey - 15} L${X(-19)} ${ey - 24}"/></g>` + txt(d.eu.grito || 'MEU FILHO!!', X(-52), ey - 33, 12, { c: '#e0202a', b: 700, f: 'mao', tr: `rotate(-6 ${X(-52)} ${ey - 33})`, w: 96 }).replace('<text ', '<text paint-order="stroke" stroke="#ffffff" stroke-width="2.4" stroke-linejoin="round" ');
  }
  if (st.riscado && q.rosto !== 0) { const z = ROSTO[cp]; if (z && !d.ponta) { const me = el.findIndex(e => e.me); const onde = me === 0 && z(el.length); if (onde) s += caneta(...onde); } }
  if (st.frase && q.fr) { // a frase da crítica desvia dos selos: encolhe a faixa e quebra em duas linhas
    let [fx, fy, fw, fc] = q.fr, x0 = fx - fw / 2, x1 = fx + fw / 2; const o = { c: fc, f: 'serif', i: 1, b: 700 };
    for (const z of [st.louro && q.lo && [q.lo[0], q.lo[1] + 5, 25, 32], st.quina && q.q && [q.q[0], q.q[1], 33, st.tom === 'r' ? 20 : 32]]) if (z && Math.abs(z[1] - fy) < z[3] + 5) { if (z[0] > fx) x1 = Math.min(x1, z[0] - z[2] - 1); else x0 = Math.max(x0, z[0] + z[2] + 1); }
    const aperta = x1 - x0 < fw - 1, t = aperta ? (x1 - x0 < 84 ? '' : frase(st.frase, (x0 + x1) / 2, fy, x1 - x0, 7.4, Object.assign({ va: fy > 280 ? 'b' : '', lh: 1.14 }, o)).s) : txt(st.frase, fx, fy, 7.8, Object.assign({ w: fw }, o));
    s += t.split('<text ').join(`<text paint-order="stroke" stroke="${luz(fc) > 0.5 ? '#14101a' : '#ffffff'}" stroke-width="2" stroke-linejoin="round" `);
  }
  if (st.louro && q.lo) s += seloOuro(q.lo[0], q.lo[1], st.louro);
  if (st.quina && q.q) s += adesivo(st.quina, q.q[0], q.q[1], st.tom);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${o.w || W}" height="${o.w ? Math.round(o.w * 1.5) : H}">${s}</svg>`;
};
const PONTA = { epico: [208, 196], rosto: [206, 200], arte: [186, 206], sol: [208, 214], branco: [208, 262], cordel: [56, 262], noir: [52, 190], escuro: [196, 210], espaco: [200, 226], novela: [196, 200], serie: [196, 206], cortina: [178, 226], anuncio: [206, 236], recorte: [56, 196], pop: [196, 200], rua: [60, 216], heroi: [58, 204], neon: [196, 226], casal: [156, 226], elenco: [206, 226], epoca: [196, 222], desenho: [204, 240] };
const ROSTO = { epico: () => [120, 104, 104], rosto: () => [120, 128, 168], noir: () => [132, 126, 124], novela: n => n > 1 ? [82, 126, 118] : [120, 120, 128], serie: n => n > 1 ? null : [120, 122, 158], espaco: () => [112, 160, 92], heroi: () => [120, 112, 104], cortina: () => [118, 172, 78], recorte: () => [120, 138, 82], epoca: n => [n > 1 ? 104 : 120, 122, 90], elenco: n => n === 1 ? [120, 158, 112] : n === 2 ? [82, 164, 92] : n === 3 ? [120, 178, 88] : [92, 190, 82] };
CZ.dados = svg => 'data:image/svg+xml,' + encodeURIComponent(svg).replace(/%20/g, ' ').replace(/%3D/g, '=').replace(/%3A/g, ':').replace(/%2F/g, '/').replace(/%2C/g, ',').replace(/'/g, '%27');
CZ.img = (d, alt, o = {}) => `<img class="cz-img" src="${CZ.dados(CZ.svg(d))}" alt="${B.esc(alt || 'Cartaz de ' + d.t)}" width="240" height="360"${o.agora ? '' : ' loading="lazy"'} decoding="async">`;
CZ.FIG = FIG; CZ.HEROIS = HEROIS; CZ.poe = poe; CZ.titulo = titulo; CZ.semente = semente;
})();
