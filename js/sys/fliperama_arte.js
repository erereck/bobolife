/* BoboLife — Fliperama (prefixo fp_), parte 2: o desenho dos seis jogos em canvas. Nada de imagem externa nem emoji: tudo é traço, num palco de 360 x 600.
   FP.arte.cena[jogo](s, e) desenha o quadro; e = { t: relógio da tela, cara: retratos da vida atual, gente: conhecidos, calmo, gen: década da máquina, fx }.
   O que não se mexe vira "chapa": é desenhado uma vez e só copiado a cada quadro. */
'use strict';
(function () {
const B = window.B, FP = B.sys.fliperama;
const A = FP.arte = { cena: {}, ev: {} };
const W = FP.W, H = FP.H, lim = FP.lim, mix = FP.mix;
const INK = '#2b2230', SOL = '#ffc83d', TOM = '#ff5a4e', AZU = '#2bb3a3', PI = Math.PI;
let x = null, K = 1; // o pincel do momento e a escala da tela

// ---------- pincel ----------
const fim = (f, s, l) => { if (f) { x.fillStyle = f; x.fill(); } if (s) { x.strokeStyle = s === 1 ? INK : s; x.lineWidth = l || 2.4; x.stroke(); } };
const C = (a, b, r, f, s, l) => { x.beginPath(); x.arc(a, b, Math.max(0.1, r), 0, 7); fim(f, s, l); };
const E = (a, b, rx, ry, f, s, l, g) => { x.beginPath(); x.ellipse(a, b, Math.max(0.1, rx), Math.max(0.1, ry), g || 0, 0, 7); fim(f, s, l); };
const R = (a, b, w, h, r, f, s, l) => { r = Math.min(r, w / 2, h / 2); x.beginPath(); if (r <= 0) x.rect(a, b, w, h); else { x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); } fim(f, s, l); };
const P = (p, f, s, l, ab) => { x.beginPath(); x.moveTo(p[0], p[1]); for (let k = 2; k < p.length; k += 2) x.lineTo(p[k], p[k + 1]); if (!ab) x.closePath(); fim(f, s, l); };
const Q = (p, f, s, l, ab) => { x.beginPath(); x.moveTo(p[0], p[1]); for (let k = 2; k < p.length; k += 4) x.quadraticCurveTo(p[k], p[k + 1], p[k + 2], p[k + 3]); if (!ab) x.closePath(); fim(f, s, l); };
const T = (t, a, b, z, f, al, s, l) => { x.font = `700 ${z}px Fredoka,system-ui,sans-serif`; x.textAlign = al || 'center'; x.textBaseline = 'middle'; if (s) { x.lineJoin = 'round'; x.strokeStyle = s === 1 ? INK : s; x.lineWidth = l || 4; x.strokeText(t, a, b); } x.fillStyle = f || INK; x.fillText(t, a, b); };
const em = (a, b, g, z, fn) => { x.save(); x.translate(a, b); if (g) x.rotate(g); if (z && z !== 1) x.scale(z.length ? z[0] : z, z.length ? z[1] : z); fn(); x.restore(); };
const alfa = (a, fn) => { const o = x.globalAlpha; x.globalAlpha = o * lim(a, 0, 1); fn(); x.globalAlpha = o; };
const shade = (h, f) => (B.av && B.av.shade ? B.av.shade(h, f) : h);
// membro grosso com contorno: braço, perna, cabo
const M = (p, w, c, s = INK) => { x.lineCap = x.lineJoin = 'round'; for (const [k, l] of [[s, w + 4.4], [c, w]]) { if (!k) continue; x.beginPath(); x.moveTo(p[0], p[1]); if (p.length === 6) x.quadraticCurveTo(p[2], p[3], p[4], p[5]); else for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.strokeStyle = k; x.lineWidth = l; x.stroke(); } x.lineCap = 'butt'; };
// sorteio fixo por número, para enfeite que não pode piscar
const acaso = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

// ---------- chapas ----------
let CH = {};
A.limpa = () => { CH = {}; };
const chapa = (k, w, h, fn) => {
  const id = k + '@' + K.toFixed(2); let c = CH[id];
  if (!c) { c = CH[id] = document.createElement('canvas'); c.width = Math.ceil(w * K); c.height = Math.ceil(h * K); const o = x; x = c.getContext('2d'); x.scale(K, K); x.lineJoin = 'round'; fn(); x = o; }
  return c;
};
const cola = (c, a, b, w, h) => x.drawImage(c, a, b, w, h);
A.pega = (ctx, k) => { x = ctx; K = k; x.lineJoin = 'round'; };

// ======================================================================
// GENTE: o busto vem do avatar da vida; o resto do corpo é daqui
// ======================================================================
const img = svg => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" ')); setTimeout(() => ok(i.width ? i : null), 1500); });
const TAM = 3; // o retrato é guardado em 300 px
const busto = i => { // recorta os ombros e põe o contorno de adesivo
  const c = document.createElement('canvas'), d = document.createElement('canvas'), n = 100 * TAM; c.width = c.height = d.width = d.height = n + 24;
  const a = c.getContext('2d'), b = d.getContext('2d');
  a.translate(12, 12); a.beginPath(); a.rect(0, 0, n, 71 * TAM); a.rect(25 * TAM, 70 * TAM, 50 * TAM, 27 * TAM); a.clip(); if (i) a.drawImage(i, 0, 0, n, n);
  b.save(); for (let k = 0; k < 16; k++) b.drawImage(c, Math.cos(k / 16 * 6.283) * 6.4, Math.sin(k / 16 * 6.283) * 6.4); b.globalCompositeOperation = 'source-in'; b.fillStyle = INK; b.fillRect(0, 0, n + 24, n + 24); b.restore();
  b.drawImage(c, 0, 0); return d;
};
const LISA = { skin: 2, hair: 1, style: 1, eye: 0 };
// monta { cor da pele, da roupa, do cabelo, retratos por humor }
A.pessoa = async (p, humores) => {
  const r = { f: p.g === 'f', kid: p.age < 12, pele: '#e3a878', roupa: '#2bb3a3', cab: '#3a2416', h: {}, calvo: false };
  try {
    const k = B.av.look(p, {}); r.pele = B.SKINS[k.av.skin] || r.pele; r.cab = k.cor && k.cor[0] === '#' ? k.cor : r.cab; r.calvo = !!k.bald; r.longo = r.f;
  } catch (e) { }
  for (const m of humores) {
    const q = Object.assign({}, p); if (p.id === 'me') q.hap = m; else q.bond = m;
    let i = null; try { i = await img(B.avatar(q)); } catch (e) { }
    r.h[m] = busto(i);
    if (i && !r.viu) { try { const c = document.createElement('canvas'); c.width = c.height = 50; const z = c.getContext('2d'); z.drawImage(i, 0, 0, 50, 50); const d = z.getImageData(14, 48, 1, 1).data; if (d[3] > 200) { r.roupa = '#' + [d[0], d[1], d[2]].map(v => ('0' + v.toString(16)).slice(-2)).join(''); r.viu = 1; } } catch (e) { } }
  }
  r.calca = ['#3d4a7a', '#5a4a6b', '#39556b', '#6b4a3d'][Math.floor(acaso((p.first || 'a').length * 7 + (p.age || 9)) * 4)];
  return r;
};
A.desconhecido = (n, g, age) => { const a = B.avGen ? B.avGen({}) : LISA; return { id: 'fp' + n, first: 'X' + n, g, age, av: a, bond: 60, alive: true, rel: 'conhecido' }; };
const rosto = (q, m) => q.h[m] || q.h[Object.keys(q.h)[0]];
const CAB = (q, m) => x.drawImage(rosto(q, m), -4, -4, 108, 108);
// boneco em coordenadas do avatar: pés em (0, 0), topo da cabeça perto de -140
// o = { h: humor, pe: [x, y, x, y], br: [[ombro→cotovelo→mão] x 2], frente: braços na frente da cabeça, costas, vira: 0..1 de perfil, nu: pés sem chinelo }
const corpo = (q, o = {}) => {
  const pe = o.pe || [-9, 0, 9, 0], c = q.calca, ro = q.roupa;
  const ps = (a, b, s) => { M([s * 8, -46, (s * 8 + a) / 2 + (o.jo || 0), -22 + b / 2, a, b - 5], 10, c); if (o.nu && o.nu[s < 0 ? 0 : 1]) E(a + 2, b - 2.6, 7.4, 4, q.pele, 1, 2.2); else { E(a + 2, b - 2.6, 7.6, 4.2, o.pes || '#4a4356', 1, 2.2); } };
  ps(pe[0], pe[1], -1); ps(pe[2], pe[3], 1);
  const bra = l => { if (!l) return; M(l, 8.4, ro); C(l[l.length - 2], l[l.length - 1], 5.4, q.pele, 1, 2.2); };
  if (!o.frente) (o.br || []).forEach(bra);
  R(-20, -74, 40, 32, 9, ro, 1, 2.4); R(-20, -52, 40, 14, 6, c, 1, 2.4);
  x.fillStyle = ro; x.fillRect(-18.6, -70, 37.2, 16);
  x.save(); x.translate(0, -76);
  if (o.costas) {
    R(-25, -8, 50, 26, 10, ro, 1, 2.6); R(-7, -14, 14, 10, 3, shade(q.pele, 0.86));
    if (q.longo && !q.calvo) R(-25, -40, 50, 38, 14, shade(q.cab, 0.86), 1, 2.6);
    E(-23, -28, 4, 6, q.pele, 1, 2); E(23, -28, 4, 6, q.pele, 1, 2); E(0, -31, 24, 26, q.calvo ? q.pele : q.cab, 1, 2.6);
    if (q.calvo) Q([-23, -26, 0, -12, 23, -26, 20, -8, 0, -7, -20, -8, -23, -26], q.cab); else { x.strokeStyle = shade(q.cab, 1.35); x.lineWidth = 2; x.beginPath(); x.arc(0, -31, 17, 3.6, 4.6); x.stroke(); }
  } else { const v = o.vira ? 1 - o.vira * 0.55 : 1; x.scale(v, 1); x.translate(-50, -77); CAB(q, o.h || 60); }
  x.restore();
  if (o.frente) (o.br || []).forEach(bra);
};
const boneco = (q, a, b, z, o) => em(a, b, (o && o.g) || 0, z, () => corpo(q, o));

// ======================================================================
// PEÇAS QUE VÁRIAS CENAS USAM
// ======================================================================
const balao = (a, b, t, o = {}) => { // balão de fala
  const z = o.z || 14; x.font = `700 ${z}px Fredoka,system-ui,sans-serif`; const L = [].concat(t), w = Math.max(...L.map(k => x.measureText(k).width)) + 18, h = L.length * (z + 3) + 10, l = lim(a - w / 2, 6, W - w - 6);
  P([a - 6, b - 9, a + 7, b - 9, a + (o.p || 0), b + 1], '#fff', 1, 2.4); R(l, b - h - 6, w, h, 10, '#fff', 1, 2.4); x.fillStyle = '#fff'; x.fillRect(a - 4.6, b - 10, 10, 4.4);
  L.forEach((k, i) => T(k, l + w / 2, b - h - 6 + 5 + (z + 3) * (i + 0.5), z, INK));
};
const nuvem = (a, b, z, c = '#fff') => em(a, b, 0, z, () => { x.beginPath(); x.arc(-22, 0, 13, 0, 7); x.arc(-4, -9, 18, 0, 7); x.arc(18, -2, 14, 0, 7); x.rect(-24, 0, 44, 12); x.fillStyle = c; x.fill(); });
const predios = (n, w, h0, h1, c, luz) => { let a = 0, k = n; while (a < w) { const l = 26 + acaso(k) * 34, h = h0 + acaso(k + 9) * (h1 - h0); x.fillStyle = c; x.fillRect(a, -h, l + 1, h); if (luz) for (let j = 6; j < l - 8; j += 11) for (let m = 8; m < h - 6; m += 14) if (acaso(k * 31 + j * 7 + m) < 0.55) { x.fillStyle = luz; x.fillRect(a + j, -h + m, 5, 7); } a += l; k++; } };
const degrade = (h, ...cs) => { const g = x.createLinearGradient(0, 0, 0, h); cs.forEach((c, i) => g.addColorStop(i / (cs.length - 1), c)); return g; };

// ======================================================================
// 1. LOUÇA
// ======================================================================
const LO = FP.LOUCA;
const COR = ['#ff5a4e', '#2f6fd6', '#2bb3a3', '#e08a1e', '#8e5cf0'];
const PECA = {
  prato: c => { Q([-56, -12, -44, -1, -35, 0, 0, 0, 35, 0, 44, -1, 56, -12], '#fbf7ee', 1); P([-50, -9, 50, -9, 45, -5.4, -45, -5.4], c); },
  fundo: c => { Q([-50, -20, -44, -2, -31, 0, 0, 0, 31, 0, 44, -2, 50, -20], '#fbf7ee', 1); P([-48, -16, 48, -16, 45.4, -10.5, -45.4, -10.5], c); C(0, -5.6, 2, c); C(-14, -5.6, 1.6, c); C(14, -5.6, 1.6, c); },
  travessa: () => { M([-70, -11, -84, -11, -72, -3], 3, '#bfe3e6'); M([70, -11, 84, -11, 72, -3], 3, '#bfe3e6'); Q([-72, -16, -66, -1, -56, 0, 0, 0, 56, 0, 66, -1, 72, -16], '#cdeef0', 1); P([-62, -11, -20, -11, -24, -7.5, -58, -7.5], '#fff'); },
  panela: () => { M([-49, -30, -62, -30], 6, '#3a3442'); M([49, -30, 62, -30], 6, '#3a3442'); R(-49, -40, 98, 40, 7, '#c3c8d4', 1); R(-49, -40, 98, 8, 4, '#dfe3ec', 1); x.fillStyle = '#eef1f6'; x.fillRect(-40, -28, 7, 21); x.fillStyle = '#a9aebd'; x.fillRect(28, -28, 14, 21); C(-20, -14, 3, '#aeb3c1'); },
  forma: () => { P([-63, -24, 63, -24, 57, 0, -57, 0], '#5d5a6e', 1); x.fillStyle = '#77748a'; x.fillRect(-56, -19, 112, 4); Q([-30, -24, -20, -30, -8, -24, 6, -29, 18, -24], '#8a4f2a', 1, 2); },
  tigela: c => { Q([-46, -28, -42, -2, -26, 0, 0, 0, 26, 0, 42, -2, 46, -28], c, 1); P([-44, -24, 44, -24, 42.6, -19, -42.6, -19], '#fff'); for (const k of [-18, 0, 18]) { C(k, -11, 3.6, '#fff'); C(k, -11, 1.4, SOL); } },
  caneca: c => { x.lineWidth = 7; x.strokeStyle = INK; x.beginPath(); x.arc(26, -18, 9, -1.4, 1.4); x.stroke(); x.lineWidth = 3; x.strokeStyle = c; x.stroke(); R(-25, -34, 50, 34, 6, c, 1); Q([0, -11, -12, -20, -6, -24, -1, -26, 0, -21, 1, -26, 6, -24, 12, -20, 0, -11], '#fff'); },
  copo: () => { P([-20, -42, 20, -42, 22.5, 0, -22.5, 0], '#d8f1f4', 1); x.strokeStyle = '#9ccfd6'; x.lineWidth = 2; for (const k of [-13, -4.5, 4.5, 13]) { x.beginPath(); x.moveTo(k * 0.94, -30); x.lineTo(k * 1.08, -4); x.stroke(); } x.fillStyle = '#fff'; x.fillRect(-16, -38, 30, 3.4); }
};
const cozinha = () => {
  x.fillStyle = '#ffe3b8'; x.fillRect(0, 0, W, 470); // parede
  for (let a = 0; a < 10; a++) for (let b = 0; b < 6; b++) R(a * 36 + 1, 254 + b * 36 + 1, 34, 34, 3, (a + b) % 5 ? '#fff6e4' : '#f7e4c2');
  x.fillStyle = '#e9c48d'; x.fillRect(0, 248, W, 6);
  R(22, 60, 104, 118, 6, '#bfe6f5', 1, 3); nuvem(80, 104, 0.7); x.fillStyle = '#8fc47a'; x.beginPath(); x.arc(56, 190, 34, PI, 0); x.arc(98, 186, 26, PI, 0); x.save(); x.clip(); x.fillRect(24, 140, 100, 36); x.restore();
  M([74, 60, 74, 178], 3, '#fff'); M([22, 118, 126, 118], 3, '#fff'); R(14, 178, 120, 9, 3, '#fff', 1);
  C(74, 172, 0.1); R(40, 160, 22, 18, 3, '#d9724a', 1); Q([51, 160, 40, 146, 44, 138, 52, 146, 51, 160, 52, 144, 62, 136, 62, 150, 51, 160], '#58a55c', 1, 2); // vasinho
  C(196, 100, 27, '#fff', 1, 3); M([196, 100, 196, 84], 2, INK, 0); M([196, 100, 207, 106], 2, INK, 0); for (let k = 0; k < 12; k++) C(196 + Math.sin(k / 6 * PI) * 21, 100 - Math.cos(k / 6 * PI) * 21, 1.3, INK);
  R(246, 118, 96, 9, 2, '#a8683c', 1); for (const [a, c, h] of [[254, '#ff8a3d', 26], [276, '#8fc47a', 20], [297, '#c94f4f', 30], [319, '#e8c84a', 22]]) { R(a, 118 - h, 17, h, 4, c, 1); R(a + 1, 113 - h, 15, 6, 2, '#6b5a72', 1); }
  R(252, 168, 78, 62, 3, '#fff', 1); x.fillStyle = TOM; x.fillRect(253, 169, 76, 16); T('AÇOUGUE', 291, 177.500, 10, '#fff'); for (let k = 0; k < 15; k++) { x.fillStyle = k === 9 ? TOM : '#cfc7d6'; x.fillRect(260 + (k % 5) * 13, 192 + Math.floor(k / 5) * 12, 8, 7); }
};
const pia = () => {
  x.fillStyle = '#7d8196'; x.fillRect(0, 0, W, 90); for (let k = 0; k < 90; k++) { x.fillStyle = k % 2 ? '#8f93a8' : '#6a6e83'; x.fillRect(acaso(k) * W, 2 + acaso(k + 200) * 17, 3, 2); }
  x.fillStyle = INK; x.fillRect(0, -1.6, W, 3); x.fillRect(0, 21, W, 3); x.fillStyle = '#a6683f'; x.fillRect(0, 24, W, 80);
  for (const a of [8, 126, 244]) { R(a, 32, 108, 60, 5, '#c07f50', 1); C(a + 96, 44, 4, SOL, 1, 2); }
  // filtro de barro
  em(318, -2, 0, 1, () => { R(-24, -46, 48, 46, 7, '#c8683c', 1); R(-26, -84, 52, 40, 9, '#d67c4c', 1); E(0, -86, 20, 6, '#b85a30', 1); C(0, -92, 4, '#b85a30', 1); M([0, -14, 0, -8], 4, '#e8e4da'); x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(-18, -78, 6, 26); });
  R(8, -42, 26, 40, 6, '#8fd16a', 1); R(14, -52, 14, 10, 3, '#fff', 1); // detergente
  R(42, -14, 34, 12, 3, '#ffd84d', 1); x.fillStyle = '#3f9c56'; x.fillRect(43.4, -13, 31, 4.6); // esponja
};
const laje = () => { // do teto para cima: laje, varal, caixa-d'água
  em(0, 300, 0, 1, () => {
    x.fillStyle = '#b9b2ac'; x.fillRect(0, 0, 116, 50); x.fillRect(244, 0, 116, 50); x.fillStyle = '#8f8882'; x.fillRect(0, 34, 116, 16); x.fillRect(244, 34, 116, 16);
    for (const [a, d] of [[116, 1], [244, -1]]) { P([a, 0, a + d * 9, 8, a + d * 3, 16, a + d * 12, 26, a + d * 4, 36, a + d * 8, 50, a - d * 6, 50, a - d * 6, 0], '#b9b2ac', 1); M([a + d * 6, 12, a + d * 24, 9], 2, '#9a5a3c'); M([a + d * 8, 30, a + d * 22, 33], 2, '#9a5a3c'); }
    x.fillStyle = INK; x.fillRect(0, -1.4, 122, 3); x.fillRect(238, -1.4, 122, 3); x.fillRect(0, 48.6, 110, 3); x.fillRect(250, 48.6, 110, 3);
    for (let a = 0; a < 116; a += 29) { R(a, -34, 29, 17, 1, '#d98a5e', 1, 2); R(a - 14, -17, 29, 17, 1, '#cf7c50', 1, 2); R(a + 246, -34, 29, 17, 1, '#d98a5e', 1, 2); R(a + 232, -17, 29, 17, 1, '#cf7c50', 1, 2); }
    x.clearRect(122, -36, 116, 35); // o vão do meio
    P([262, -40, 344, -40, 336, -108, 270, -108], '#3d8bd8', 1); R(264, -120, 78, 14, 5, '#2f73bd', 1); x.fillStyle = 'rgba(255,255,255,.3)'; x.fillRect(280, -98, 9, 48); T('500 L', 308, -76, 13, '#fff');
    M([22, -36, 22, -190], 3, '#8a8494'); for (let k = 0; k < 5; k++) M([22 - 16 + k * 2, -182 + k * 15, 22 + 16 - k * 2, -182 + k * 15], 2, '#8a8494');
  });
};
const CEU = [[0, '#ffe9b8', '#8fd3f4'], [900, '#9adcf7', '#4fa8e0'], [1350, '#5a7fd0', '#2a3f8f'], [1750, '#1d2454', '#0d0f2a']];
const ceuDe = c => { let k = 0; while (k < CEU.length - 2 && c > CEU[k + 1][0]) k++; const a = CEU[k], b = CEU[k + 1], t = lim((c - a[0]) / (b[0] - a[0]), 0, 1), m = B.av.mix; return [m(a[2], b[2], t), m(a[1], b[1], t)]; };
A.cena.lou = (s, e) => {
  const y = Y => 520 - (Y - s.cam), cam = s.cam;
  if (s.furo) {
    const [c1, c2] = ceuDe(cam); x.fillStyle = degrade(H, c1, c2); x.fillRect(0, 0, W, H);
    if (cam > 1100) for (let k = 0; k < 46; k++) { const b = (acaso(k + 40) * 900 + cam * 0.5) % 640 - 20; alfa((cam - 1100) / 500 * (0.5 + 0.5 * Math.sin(e.t * 2 + k)), () => C(acaso(k) * W, b, 1 + acaso(k + 7) * 1.4, '#fff')); }
    em(0, y(560) + (cam - 200) * 0.45, 0, 1, () => { predios(3, W, 40, 130, '#9db7d6'); em(0, 30, 0, 1, () => predios(20, W, 20, 80, '#86a3c8')); x.fillStyle = '#86a3c8'; x.fillRect(0, 28, W, 400); });
    for (let k = 0; k < 9; k++) { const b = y(760 + k * 92) + (k % 3) * 20; if (b > -40 && b < H + 40) nuvem((acaso(k) * 460 + e.t * (6 + k)) % 460 - 50, b, 0.8 + acaso(k + 3) * 0.7, 'rgba(255,255,255,.85)'); }
    const av = y(1230); if (av > -60 && av < H + 60) em(((e.t * 46) % 700) - 200, av, 0, 1, () => { R(-150, -12, 92, 24, 4, '#fff', 1); T('VENDO SOFÁ', -104, 0.5, 13); M([-58, 0, -34, 0], 1, INK, 0); P([-34, -4, -44, -20, -34, -20, -24, -6], TOM, 1); Q([-36, -6, 20, -12, 32, 0, 20, 9, -30, 7], '#fff', 1); P([-6, 2, -20, 18, -8, 18, 10, 3], TOM, 1); C(20, -2, 2.4, '#4fa8e0'); });
    const lu = y(1640); if (lu > -70 && lu < H + 70) { C(286, lu, 40, '#f3edd2', 1, 3); C(272, lu - 10, 8, '#ddd4b2'); C(298, lu + 12, 11, '#ddd4b2'); C(296, lu - 20, 5, '#ddd4b2'); }
    const st = y(1960); if (st > -60 && st < H + 60) em(70 + Math.sin(e.t * 0.4) * 30, st, 0.3, 1, () => { R(-58, -9, 38, 18, 2, '#3d6bd8', 1); R(20, -9, 38, 18, 2, '#3d6bd8', 1); R(-18, -14, 36, 28, 5, '#e8e4da', 1); T('BOBO', 0, 0.5, 10); });
    if (y(520) > -20) cola(chapa('laje', W, 360, laje), 0, y(520) - 300, W, 360);
    if (y(640) > -30 && y(640) < H) { // varal e pombo
      M([22, y(676), 180, y(664), 270, y(662)], 1.4, '#fff', INK); for (const [a, c, w] of [[52, '#fff', 20], [84, TOM, 26], [226, SOL, 24]]) { const b = y(670) + 3; Q([a, b, a + w / 2, b + 3, a + w, b, a + w + Math.sin(e.t * 2 + a) * 3, b + 16, a + w, b + 30, a + w / 2, b + 27, a, b + 30, a - 1, b + 16, a, b], c, 1, 2); }
      em(296, y(640) - 0.5, 0, 1, () => { M([-3, 0, -3, -6], 1.6, TOM, 0); M([3, 0, 3, -6], 1.6, TOM, 0); E(0, -13, 13, 9, '#8f97ad', 1, 2.2); const g = Math.sin(e.t * 5) > 0.7 ? 3 : 0; C(11 + g, -23, 6, '#7b83a0', 1, 2.2); P([16 + g, -24, 23 + g, -22, 16 + g, -20], SOL, 1, 1.4); C(13 + g, -24, 1.3, '#fff'); });
    }
  }
  else { x.fillStyle = '#c9c2bb'; x.fillRect(0, 0, W, y(470)); x.fillStyle = '#a8a099'; x.fillRect(0, y(470) - 9, W, 9); x.fillStyle = INK; x.fillRect(0, y(470) - 1.4, W, 3); }
  if (y(470) < H) cola(chapa('coz', W, 470, cozinha), 0, y(470), W, 470);
  if (y(0) < H + 10) { cola(chapa('pia', W, 210, () => em(0, 100, 0, 1, pia)), 0, y(0) - 100, W, 210); }
  // a pilha
  const peca = (p, k) => { const d = FP.desvio(s, p.y), g = (FP.desvio(s, p.y + 12) - d) / 12; em(W / 2 + p.x + d, y(p.y), g, 1, () => PECA[p.k](COR[k % 5])); };
  for (let k = 0; k < s.pil.length; k++) { const b = y(s.pil[k].y); if (b > -10 && b < H + 60) peca(s.pil[k], k); }
  for (const q of s.solto) { const b = y(q.y); if (!q.q && b < H + 60) em(W / 2 + q.x, b, q.a, 1, () => PECA[q.k](COR[0])); }
  if (!s.fim) {
    const c = s.cai, my = y(s.topo + 132), ax = W / 2 + FP.maoX(s);
    if (c) em(W / 2 + c.x, y(c.y), 0, 1, () => PECA[c.k](COR[s.pil.length % 5]));
    if (!c && s.n < 6) { x.setLineDash([3, 8]); x.beginPath(); x.moveTo(ax, my + 5); x.lineTo(ax, y(s.topo) - 3); x.strokeStyle = 'rgba(43,34,48,.45)'; x.lineWidth = 3; x.stroke(); x.setLineDash([]); }
    if (!c) em(ax, my, 0, 1, () => PECA[s.mao](COR[s.pil.length % 5]));
    // luva amarela
    const h = LO[c ? c.k : s.mao].h, mx = c ? W / 2 + c.x : ax, sobe = c ? Math.min(60, (s.topo + 132 - c.y) * 0.7) : 0;
    em(mx, my - h - sobe, 0, 1, () => { M([0, -20, 0, -300], 22, '#f0b429'); R(-17, -44, 34, 12, 5, '#ffd84d', 1); Q([-15, -32, -22, -10, -14, 2, -9, 5, -7, -2, 0, 4, 7, -2, 9, 5, 14, 2, 22, -10, 15, -32], '#ffd84d', 1); if (c) { M([-11, -4, -17, 6], 6, '#ffd84d'); M([11, -4, 17, 6], 6, '#ffd84d'); } });
  }
  // a cara de quem está lavando
  const m = s.fim ? 10 : s.risco < 0.35 ? 10 : s.risco < 0.62 ? 45 : 90;
  A.camera(e, 46, 554, m, s.risco < 0.35 && !s.fim);
};
A.camera = (e, a, b, m, treme) => em(a + (treme && !e.calmo ? Math.sin(e.t * 50) * 1.6 : 0), b, 0, 1, () => { C(0, 0, 36, '#fff', 1, 3); x.save(); x.beginPath(); x.arc(0, 0, 32, 0, 7); x.fillStyle = m < 30 ? '#ffb3a7' : m < 60 ? '#ffe3a0' : '#bdeadf'; x.fill(); x.clip(); x.drawImage(rosto(e.cara, m), -46, -44, 92, 92); x.restore(); });

// ======================================================================
// 2. MANGA
// ======================================================================
const mangaD = (r, ouro, n = 1) => {
  M([0, -r - 7, 1, -r + 2], 2.2, '#6b4a2f', 0); Q([1, -r - 2, 12, -r - 12, 19, -r - 3, 11, -r + 3, 1, -r - 2], '#4f9e4a', 1, 1.8);
  Q([0, -r, r * 1.02, -r * 0.92, r * 0.94, 0.1 * r, r * 0.8, r * 1.02, -0.1 * r, r, -r * 1.05, r * 0.86, -r * 0.92, -0.1 * r, -r * 0.84, -r * 0.96, 0, -r], n < 1 ? '#a9c94a' : ouro ? '#ff5f8f' : '#ffb21f', 1, 2.4);
  Q([-r * 0.1, r * 0.92, r * 0.9, r * 0.8, r * 0.86, 0, r * 0.5, r * 0.5, -r * 0.1, r * 0.92], n < 1 ? '#8db03a' : ouro ? '#ffb347' : '#f0713a');
  E(-r * 0.42, -r * 0.35, r * 0.17, r * 0.3, 'rgba(255,255,255,.75)', 0, 0, 0.4);
};
const chineloD = c => { Q([-7, -17, 9, -21, 8, -6, 6, 2, 8, 12, 6, 22, -5, 20, -11, 14, -7, 2, -11, -10, -7, -17], c || '#2f9e6b', 1, 2.4); M([0, -12, -6.5, 0], 2.4, SOL, INK); M([0, -12, 6.5, 0], 2.4, SOL, INK); C(0, -12, 2, SOL); };
const CHI = '#2f9e6b';
const COPA = [[180, 118, 84], [104, 150, 62], [258, 148, 64], [66, 214, 50], [296, 214, 50], [180, 206, 92], [110, 270, 54], [252, 272, 54], [180, 288, 62]];
const quintalM = () => {
  x.fillStyle = degrade(560, '#8fd9f5', '#e4f7e6'); x.fillRect(0, 0, W, H); C(318, 54, 24, '#ffe27a'); C(318, 54, 33, 'rgba(255,226,122,.35)');
  nuvem(60, 60, 1.1, 'rgba(255,255,255,.9)'); nuvem(250, 96, 0.8, 'rgba(255,255,255,.8)');
  P([196, 470, 278, 400, 366, 470], '#c9603f', 1); x.fillStyle = '#f3dfc1'; x.fillRect(214, 462, 160, 60); R(236, 474, 32, 28, 2, '#5b7f95', 1); // casa do vizinho
  P([-20, 474, 40, 424, 104, 474], '#a8536b', 1); x.fillStyle = '#d7e3cf'; x.fillRect(-10, 468, 98, 60);
  for (let b = 0; b < 3; b++) for (let a = -1; a < 11; a++) R(a * 38 + (b % 2) * 19, 500 + b * 17, 38, 17, 1, (a * 3 + b) % 4 ? '#d98a5e' : '#cc7c51', 1, 1.6);
  x.fillStyle = '#7dbb5b'; x.fillRect(0, 549, W, 60); x.fillStyle = '#68a64a'; for (let k = 0; k < 40; k++) P([acaso(k) * W, 556 + acaso(k + 5) * 40, acaso(k) * W + 3, 548 + acaso(k + 5) * 40, acaso(k) * W + 6, 556 + acaso(k + 5) * 40], '#68a64a');
};
const arvore = () => {
  Q([206, 580, 212, 440, 176, 330, 150, 300, 214, 300, 256, 440, 262, 580], '#8a5a3c', 1, 3); Q([222, 560, 224, 460, 206, 380], 0, '#6d432b', 3, 1); Q([240, 540, 240, 470, 226, 410], 0, '#6d432b', 3, 1);
  for (const [a, b, r] of COPA) C(a, b, r + 2.6, INK); for (const [a, b, r] of COPA) C(a, b, r, '#4d9b4a');
  for (const [a, b, r] of COPA) { x.beginPath(); x.arc(a - r * 0.1, b - r * 0.12, r * 0.74, 0, 7); x.fillStyle = 'rgba(110,190,92,.55)'; x.fill(); }
  M([198, 330, 150, 240, 104, 214], 6, '#7a4e33', 0); M([200, 320, 226, 230, 268, 196], 6, '#7a4e33', 0); M([194, 330, 186, 200, 176, 130], 5, '#7a4e33', 0);
  for (let k = 0; k < 90; k++) { const c = COPA[k % 9], g = acaso(k) * 6.28, d = c[2] * Math.sqrt(acaso(k + 50)) * 0.92, a = c[0] + Math.cos(g) * d, b = c[1] + Math.sin(g) * d; E(a, b, 8, 3, k % 3 ? '#3f8740' : '#83cc6d', 0, 0, g); }
};
A.cena.man = (s, e) => {
  const MA = FP.MA, v = s.c < 14 ? 0 : s.vento / 430;
  cola(chapa('qm', W, H, quintalM), 0, 0, W, H);
  // paninho no varal: a direção do vento
  M([0, 446, 90, 452, 180, 446], 1.6, '#fff', INK); em(52, 450, 0, 1, () => { const f = v * 26, o = Math.sin(e.t * (3 + Math.abs(v) * 6)) * (2 + Math.abs(v) * 4); Q([-14, 0, 0, 3, 14, 0, 14 + f * 0.6 + o, 16, 12 + f + o, 30 - Math.abs(v) * 8, f + o, 27 - Math.abs(v) * 8, -16 + f + o, 30 - Math.abs(v) * 8, -14 + f * 0.6 + o, 16, -14, 0], '#fff', 1, 2.2); });
  em(180, 580, Math.sin(e.t * 0.9) * 0.004 + v * 0.018, 1, () => cola(chapa('arv', W, 590, arvore), -180, -580, W, 590));
  if (s.ninho) em(s.ninho.x, s.ninho.y, Math.sin(e.t * 2) * 0.05, 1, () => { M([0, -30, 0, -20], 3, '#6b4a2f'); Q([0, -26, 24, -20, 21, 2, 15, 22, 0, 26, -15, 22, -21, 2, -24, -20, 0, -26], '#b9a184', 1, 2.6); for (const k of [-12, -2, 8]) Q([-19 + Math.abs(k) * 0.3, k, 0, k + 7, 19 - Math.abs(k) * 0.3, k], 0, '#8d7558', 2.4, 1); C(4, 12, 5.4, INK); for (let k = 0; k < 4; k++) { const g = e.t * (3 + k * 0.7) + k * 1.7, a = Math.cos(g) * (30 + k * 3), b = Math.sin(g * 1.3) * 22; E(a, b, 4.4, 2.8, SOL, 1, 1.6); E(a, b - 3.6, 2, 3, 'rgba(255,255,255,.8)'); } });
  for (const m of s.mang) { const p = MA.pos(m, s.t), z = m.n < 1 ? 0.3 + m.n * 0.7 : 1; em(p.x, p.y, Math.cos(s.t * m.w + m.f) * 0.004 * m.a, z, () => { if (m.o) { const r = m.r + 9 + Math.sin(e.t * 6) * 2; C(0, 0, r, 'rgba(255,255,255,.35)'); } mangaD(m.r, m.o, m.n < 0.45 ? 0 : 1); }); if (m.o && m.v < 2.4 && Math.sin(e.t * 18) > 0) C(p.x, p.y, m.r + 4, 'rgba(255,255,255,.35)'); }
  for (const p of s.preso) { const q = p.m ? 9 : MA.preso(s) - p.t; em(p.x, p.y, p.a + Math.sin(e.t * (q < 3 ? 14 : 3)) * (q < 3 ? 0.2 : 0.07), 1.05, () => chineloD(CHI)); }
  for (const m of s.cai) em(m.x, m.y, m.g, 1, () => mangaD(m.r, m.o));
  // quem joga: descalço de um pé para cada chinelo que saiu
  const mi = s.mira, pux = mi ? mi.f : 0, fora = 2 - s.mao;
  E(180, 578, 32, 6, 'rgba(43,34,48,.22)');
  boneco(e.cara, 180, 578, 0.64, { h: s.fim ? 10 : s.preso.length ? 45 : 90, pe: [-11, 0, 11, 0], nu: [fora > 1 || (fora > 0 && !s.mao), fora > 0], pes: CHI, frente: 1, br: s.fim ? [[-20, -66, -30, -56, -24, -42], [20, -66, 30, -56, 24, -42]] : [[-20, -66, -34, -72, -38 - pux * 4, -88], [20, -66, 38, -80 + pux * 16, 26 + pux * 20, -118 + pux * 46]] });
  if (s.mao > 0 && !s.fim) em(197 + pux * 13, 502 + pux * 30, mi ? PI / 2 - mi.a : 0.3, 0.92, () => chineloD(CHI));
  if (mi && s.mao > 0) { // o caminho que o chinelo vai fazer (cada vez menos dele)
    const n = Math.round(mix(17, 8, s.c / 40)), ax = s.c < 14 ? 0 : s.vento; for (let k = 1; k <= n; k++) { const t = k * 0.042, a = MA.px + mi.vx * t + ax * t * t / 2, b = MA.py + mi.vy * t + MA.g * t * t / 2; if (a < 0 || a > W) break; C(a, b, 4.6 - k * 0.13, '#fff', 1, 2); }
  }
  for (const c of s.voa) em(c.x, c.y, c.a, 1, () => chineloD(CHI));
  if (Math.abs(v) > 0.1) for (let k = 0; k < 6; k++) { const a = ((acaso(k) * 500 + e.t * v * 420) % 460 + 460) % 460 - 50, b = 80 + k * 66 + Math.sin(e.t * 3 + k) * 12; E(a, b, 6, 2.6, '#6cb35a', 1, 1.4, e.t * 4 + k); }
};

// ======================================================================
// 3. ÔNIBUS
// ======================================================================
const boloD = (e, z) => { // a base fica em (0, 0)
  E(0, 0, 34, 6, '#e8e4da', 1, 2.4); R(-26, -22, 52, 20, 5, '#ffb3c7', 1); R(-19, -39, 38, 19, 5, '#fff', 1);
  Q([-26, -17, -20, -8, -14, -17, -7, -8, 0, -17, 7, -8, 14, -17, 20, -8, 26, -17, 26, -21, 24, -22, 0, -22, -24, -22, -26, -21, -26, -17], '#fff', 1, 1.8);
  for (const k of [-12, 0, 12]) C(k, -40, 3.6, TOM, 1, 1.8); R(-2, -55, 4, 14, 1, '#7cc4f0', 1, 1.8);
  if (!z) { const f = Math.sin(e.t * 11) * 1.3; Q([0, -55, 5 + f, -60, f, -67, -5 + f, -60, 0, -55], SOL, 1, 1.6); }
};
const CENARIO = [['#9adcf7', '#e6f6e4', '#8db8d6', 0], ['#ffd9a0', '#ffeccb', '#c99a86', 0], ['#7fd3f2', '#d9f4ff', '#f0d9a0', 1], ['#5a4a8a', '#e88a6a', '#3a2f5e', 0], ['#171a3d', '#2c2f63', '#23264f', 0]];
const onibus = () => {
  const P0 = '#e9e4d8', V = [[16, 104], [128, 104], [240, 104]];
  x.fillStyle = P0; x.fillRect(0, 0, W, 520);
  x.fillStyle = '#d6cfbf'; x.fillRect(0, 0, W, 64); x.fillStyle = '#c3baa6'; x.fillRect(0, 330, W, 6); x.fillStyle = '#4f86b8'; x.fillRect(0, 336, W, 128);
  for (const [a, w] of V) { R(a - 5, 152, w + 10, 168, 14, '#5b5566', 1); x.save(); x.globalCompositeOperation = 'destination-out'; R(a, 157, w, 158, 10, '#000'); x.restore(); R(a, 157, w, 158, 10, 0, 1); }
  // teto: propaganda e aviso
  R(14, 84, 118, 48, 5, '#ffd84d', 1); T('CURSO DE', 73, 98, 12); T('EQUILÍBRIO', 73, 115, 17, TOM); R(228, 84, 118, 48, 5, '#fff', 1); T('AO DESCER, LEVE', 287, 98, 11); T('O SEU BOLO', 287, 115, 16, '#2f6fd6');
  x.fillStyle = '#5b5566'; x.fillRect(0, 464, W, 56); x.fillStyle = '#6d6779'; for (let b = 470; b < 520; b += 10) x.fillRect(0, b, W, 3);
  x.fillStyle = INK; x.fillRect(0, 462, W, 3);
};
const pisoBus = () => { x.fillStyle = '#5b5566'; x.fillRect(0, 0, W, 90); x.fillStyle = '#6d6779'; for (let b = 6; b < 90; b += 11) x.fillRect(0, b, W, 3.4); x.fillStyle = SOL; x.fillRect(0, 62, W, 5); };
const banco = l => { R(-44, -126, 88, 92, 16, '#2f5f8f', 1, 3); R(-36, -118, 72, 60, 12, '#3f78b0'); if (l) return; };
A.cena.oni = (s, e) => {
  const ct = CENARIO[s.ponto % CENARIO.length], d = s.dist, noite = s.ponto % 5 === 4, pul = -s.pulo * 0.5;
  // a rua
  x.save(); x.beginPath(); x.rect(10, 150, 340, 172); x.clip();
  x.fillStyle = degrade(330, ct[0], ct[0], ct[1]); x.fillRect(0, 140, W, 190);
  if (noite) C(270, 186, 13, '#f3edd2'); else C(280 - (d * 0.004) % 40, 188, 14, '#fff3b8');
  if (ct[3]) { x.fillStyle = '#3aa6d0'; x.fillRect(0, 252, W, 40); x.fillStyle = '#fff'; for (let k = 0; k < 6; k++) x.fillRect((k * 80 - d * 0.1) % 480 + 0, 262 + (k % 3) * 8, 26, 2); x.fillStyle = '#f0d9a0'; x.fillRect(0, 288, W, 40); }
  else { const c1 = chapa('pr' + (s.ponto % 5), 720, 130, () => em(0, 130, 0, 1, () => predios(s.ponto * 9 + 4, 720, 40, 118, ct[2], noite ? '#ffd84d' : 'rgba(255,255,255,.35)'))), o = (d * 0.16) % 720; cola(c1, -o, 184, 720, 130); cola(c1, 720 - o, 184, 720, 130); }
  for (let k = 0; k < 5; k++) { // postes, árvores e gente no ponto passando depressa
    const a = ((k * 190 - d) % 950 + 950) % 950 - 90, z = (k + Math.floor(d / 950)) % 3;
    if (z === 0) { M([a, 322, a, 190], 4, '#7b7489'); M([a, 192, a + 22, 188], 3, '#7b7489'); C(a + 24, 190, 5, noite ? SOL : '#fff', 1, 1.8); } else if (z === 1) { M([a, 322, a, 280], 7, '#8a5a3c'); C(a, 258, 27, '#58a55c', 1); C(a - 12, 270, 16, '#58a55c'); } else { R(a - 30, 262, 60, 60, 4, k % 2 ? '#e8957a' : '#8fc4b0', 1); R(a - 20, 276, 18, 16, 2, noite ? SOL : '#d7f1fb', 1, 2); R(a + 6, 288, 16, 34, 2, '#7a4e33', 1, 2); }
  }
  x.restore();
  em(0, pul, 0, 1, () => {
    cola(chapa('bus', W, 520, onibus), 0, 0, W, 520);
    // passageiros sentados
    for (const [k, a] of [[0, 62], [1, 298]]) {
      const q = e.gente[k]; em(a, 520, 0, 1, () => { banco(); if (q) { em(0, -4, 0, 0.94, () => { R(-22, -76, 44, 40, 9, q.roupa, 1); x.save(); x.translate(0, -76); x.translate(-50, -77); CAB(q, s.fim ? 10 : s.perigo ? 45 : 60); x.restore(); }); } R(-44, -44, 88, 30, 10, '#2f5f8f', 1, 3); R(-34, -16, 12, 18, 2, '#4a4356', 1); R(22, -16, 12, 18, 2, '#4a4356', 1); });
      if (s.fim && s.bs && ((k === 1) === (s.a > 0))) em(a, 520 - 96, 0, 1, () => { E(0, 0, 30, 24, '#fff', 1); C(-16, 10, 9, '#ffb3c7', 1, 2); C(12, 14, 11, '#fff', 1, 2); C(2, -12, 5, TOM, 1, 2); C(-9, -3, 3, INK); C(9, -3, 3, INK); });
    }
    cola(chapa('piso', W, 90, pisoBus), 0, 512, W, 90);
    // barra e alças balançam junto com o ônibus
    const g = s.emp ? -s.emp.d * lim(s.emp.f / 9, 0, 1) : 0; s.gb = (s.gb || 0) + (g * 0.7 - (s.gb || 0)) * 0.09;
    M([-10, 70, 370, 70], 5, SOL); for (const a of [147, 169, 191, 213]) em(a, 72, s.gb * -1 + Math.sin(e.t * 2.2 + a) * 0.04, 1, () => { M([0, 0, 0, 24], 3.4, '#4a4356'); x.lineWidth = 8; x.strokeStyle = INK; x.beginPath(); x.arc(0, 33, 9, 0, 7); x.stroke(); x.lineWidth = 4; x.strokeStyle = '#fff'; x.stroke(); });
    M([14, 70, 14, 540], 5, SOL); M([346, 70, 346, 540], 5, SOL);
  });
  // quem leva o bolo
  const ca = Math.abs(s.a), m = s.fim ? 10 : ca > 0.6 ? 10 : ca > 0.32 ? 45 : 90, py = 556 - s.pulo;
  E(180, 558, 34, 6, 'rgba(43,34,48,.3)');
  if (s.u && !s.fim) { const l = Math.sign(s.u); alfa(0.25 + Math.abs(s.u) * 0.6, () => { for (let k = 0; k < 3; k++) { const a = 180 + l * (56 + k * 20 + (e.t * 40) % 20); P([a, 566, a + l * 11, 574, a, 582, a + l * 4, 574], '#fff', 1, 2); } }); }
  em(180, py, s.a, 1, () => {
    const o = s.bolo * 0.5; corpo(e.cara, { h: m, frente: 1, pe: [-13 - s.a * 6, Math.max(0, s.a * -14), 13 - s.a * 6, Math.max(0, s.a * 14)], br: s.bs ? [[-20, -66, -44, -84, -40, -112], [20, -66, 44, -84, 40, -112]] : [[-20, -66, -48, -100, -25, -146], [20, -66, 48, -100, 25, -146]] });
    if (!s.bs) em(0, -150, o, 1, () => boloD(e));
  });
  if (s.bv) em(s.bv.x, s.bv.y, s.bv.g, 1, () => boloD(e, 1));
  // o aviso do que vem
  const p = s.prox;
  if (!s.fim && p && p.ja) {
    const q = 1 - lim(p.em / p.av, 0, 1); em(180, 172, 0, 1 + Math.max(0, 0.25 - q) * 0.8, () => {
      R(-46, -34, 92, 68, 16, INK); R(-42, -30, 84, 60, 12, p.k === 'freia' ? TOM : p.k === 'arranca' ? '#2fae6b' : SOL);
      if (p.k === 'freia' || p.k === 'arranca') { R(-11, -24, 22, 48, 7, INK); C(0, -12, 7, p.k === 'freia' ? '#ff8a7e' : '#5b5566'); C(0, 11, 7, p.k === 'arranca' ? '#8ff0b8' : '#5b5566'); }
      else if (p.k === 'curva') { const l = -p.d; Q([-l * 12, 20, -l * 12, -8, l * 8, -8], 0, INK, 8, 1); P([l * 6, -20, l * 24, -8, l * 6, 4], INK); }
      else { M([-30, 8, -16, 8], 5, INK, 0); M([16, 8, 30, 8], 5, INK, 0); Q([-16, 8, 0, 34, 16, 8], INK); C(-8, -10, 4, INK); C(6, -16, 3, INK); }
      x.fillStyle = 'rgba(255,255,255,.85)'; x.fillRect(-36, 24, 72 * (1 - q), 3.6);
    });
    alfa(0.35 + 0.5 * Math.abs(Math.sin(e.t * 10)), () => { const l = p.d, a = 180 + l * 84; for (let k = 0; k < 3; k++) P([a + l * k * 17, 158, a + l * (k * 17 + 12), 172, a + l * k * 17, 186, a + l * (k * 17 + 4), 172], '#fff', 1, 2.4); });
  }
  if (!s.fim && ca > 0.6) alfa((ca - 0.6) * 1.6, () => { const l = Math.sign(s.a), g = x.createLinearGradient(l > 0 ? W : 0, 0, l > 0 ? W - 110 : 110, 0); g.addColorStop(0, '#ff3b2f'); g.addColorStop(1, 'rgba(255,59,47,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); });
};

// ======================================================================
// 4. FEIRA
// ======================================================================
const FRUTA = [
  (a, b) => C(a, b, 7, '#ff8a3d', 1, 1.8), (a, b) => C(a, b, 7, '#e2453b', 1, 1.8), (a, b) => C(a, b, 7.4, '#8fc94a', 1, 1.8),
  (a, b) => Q([a - 9, b - 3, a, b + 10, a + 9, b - 3, a, b + 3, a - 9, b - 3], SOL, 1, 1.8), (a, b) => { E(a, b, 6, 8, '#7a4ea0', 1, 1.8); P([a - 4, b - 7, a, b - 12, a + 4, b - 7], '#4f9e4a'); }
];
const BARRACA = [['#e2453b', 'FRUTA', 0], ['#2f9e6b', 'VERDURA', 1], ['#ffb21f', 'PASTEL', 2], ['#2f6fd6', 'PEIXE', 3], ['#8e5cf0', 'ROUPA', 4], ['#e07a3f', 'CEBOLA', 5]];
const barraca = k => { // 196 de largura, chão em y = 0
  const [c, nome] = BARRACA[k];
  M([-82, 0, -82, -190], 5, '#a6683f'); M([82, 0, 82, -190], 5, '#a6683f');
  x.fillStyle = shade(c, 0.55); x.fillRect(-82, -188, 164, 108);
  if (k === 2) { R(-58, -150, 116, 52, 5, '#3a3140', 1); T('PASTEL', 0, -136, 14, SOL); T('queijo · carne · vento', 0, -117, 9.5, '#fff'); }
  if (k === 3) { for (const a of [-50, 0, 50]) em(a, -126, 0, 1, () => { M([0, -30, 0, -12], 1.6, '#eee', 0); Q([0, -14, 13, 2, 0, 18, -13, 2, 0, -14], '#9fc4d8', 1, 2); P([-7, 26, 0, 16, 7, 26], '#9fc4d8', 1, 2); C(-2, -4, 1.6, INK); }); }
  if (k === 4) { M([-74, -160, 74, -160], 2, '#eee', 0); [['#ff5a4e', -52], ['#ffc83d', -16], ['#2bb3a3', 20], ['#fff', 54]].forEach(([q, a]) => { P([a - 15, -158, a - 21, -142, a - 13, -138, a - 13, -112, a + 13, -112, a + 13, -138, a + 21, -142, a + 15, -158], q, 1, 2); }); }
  if (k === 0 || k === 1 || k === 5) { R(-60, -154, 50, 40, 3, '#fff', 1, 2); T(['2 por 5', 'maço 3', 'só hoje'][k === 5 ? 2 : k], -35, -140, 11, TOM); T(['leva 3', 'fresco', 'chora'][k === 5 ? 2 : k], -35, -125, 10); if (k === 5) for (const a of [18, 44]) { M([a, -186, a, -140], 2, '#d9c08a', 0); for (let j = 0; j < 4; j++) C(a + (j % 2 ? 5 : -5), -146 + j * 9 - 20, 8, '#d9a066', 1, 1.8); } }
  P([-88, -80, 88, -80, 80, -46, -80, -46], '#c98e58', 1); x.fillStyle = '#a6683f'; x.fillRect(-80, -46, 160, 46); for (let a = -80; a < 80; a += 40) R(a, -46, 40, 40, 2, '#b8794a', 1, 2);
  if (k !== 2 && k !== 3 && k !== 4) for (let b = 0; b < 2; b++) for (let a = 0; a < 9; a++) { const i = k === 5 ? -1 : k === 1 ? (a % 3 === 1 ? 2 : -2) : (Math.floor(a / 2) + b) % 5, px = -72 + a * 18, py = -72 + b * 15; if (i === -1) { C(px, py, 7.4, '#d9a066', 1, 1.8); M([px, py - 7, px, py - 12], 1.4, '#8a6a3a', 0); } else if (i === -2) { C(px, py - 2, 8.6, '#5fae4c', 1, 1.8); C(px - 2, py - 4, 4, '#8fd16a'); } else FRUTA[i](px, py); }
  if (k === 2) for (let a = 0; a < 6; a++) P([-70 + a * 26, -56, -62 + a * 26, -74, -44 + a * 26, -72, -48 + a * 26, -56], '#f0c06a', 1, 2);
  if (k === 3) { P([-84, -76, 84, -76, 78, -52, -78, -52], '#e4f3f8'); for (let a = 0; a < 5; a++) em(-58 + a * 29, -64, -0.15, 1, () => { Q([-13, 0, 0, -11, 12, 0, 0, 11, -13, 0], '#8fb4c9', 1, 1.8); P([11, 0, 18, -6, 18, 6], '#8fb4c9', 1, 1.8); }); }
  // toldo
  for (let a = 0; a < 8; a++) { const q = a % 2 ? '#fff' : c, l = -96 + a * 24; P([l * 0.88, -214, (l + 24) * 0.88, -214, l + 24, -184, l, -184], q); x.beginPath(); x.arc(l + 12, -184, 12, 0, PI); x.fillStyle = q; x.fill(); x.strokeStyle = INK; x.lineWidth = 2; x.stroke(); }
  P([-84.5, -214, 84.5, -214, 96, -184, -96, -184], 0, 1);
  R(-40, -240, 80, 22, 6, '#fff', 1); T(nome, 0, -228.500, 14, c);
};
const abacaxi = () => { Q([0, -16, 17, -14, 17, 6, 14, 25, 0, 26, -14, 25, -17, 6, -17, -14, 0, -16], '#f0b429', 1); x.save(); x.clip(); x.strokeStyle = '#b87a18'; x.lineWidth = 1.8; for (let k = -40; k < 40; k += 9) { x.beginPath(); x.moveTo(k, -20); x.lineTo(k + 40, 30); x.moveTo(k + 40, -20); x.lineTo(k, 30); x.stroke(); } x.restore(); for (const g of [-0.75, 0.75, -0.38, 0.38, 0]) em(0, -14, g, 1, () => Q([-5, 0, -5, -16, 0, -30, 5, -16, 5, 0], '#4f9e4a', 1, 2)); };
const NOMEQ = ['Oi, sumido!', 'Oi, sumida!'];
A.cena.sum = (s, e) => {
  const SU = FP.SU, cam = s.x - SU.px, chao = 512, m1 = Math.floor(s.m / 60);
  x.fillStyle = degrade(420, ['#8fd9f5', '#ffd9a0', '#9adcf7', '#c7b7f0'][m1 % 4], '#fff3da'); x.fillRect(0, 0, W, 440);
  const o1 = (cam * 0.25) % 900; for (const k of [0, 1]) cola(chapa('casas', 900, 240, () => em(0, 240, 0, 1, () => { let a = 0, i = 0; while (a < 900) { const w = 900 / 14, h = 90 + acaso(i) * 110, c = ['#f2b8a0', '#a9d6c4', '#f6dd9a', '#b9c6ea', '#e6b3cf'][i % 5]; R(a, -h, w, h + 4, 2, c, 1, 2); P([a - 3, -h, a + w / 2, -h - 22, a + w + 3, -h], '#c9603f', 1, 2); R(a + 12, -h + 18, 14, 18, 2, '#fff', 1, 1.8); R(a + w - 28, -h + 18, 14, 18, 2, '#fff', 1, 1.8); a += w; i++; } })), k * 900 - ((o1 + 900) % 900), 190, 900, 240);
  x.fillStyle = '#c9c0b4'; x.fillRect(0, 430, W, 170); x.fillStyle = '#b8aea1'; x.fillRect(0, 430, W, 12); x.fillStyle = '#ddd5c9'; for (let k = 0; k < 7; k++) { const a = ((k * 60 - cam) % 420 + 420) % 420 - 40; P([a, 520, a + 3, 520, a - 24, 600, a - 29, 600], '#b8aea1'); }
  const b0 = Math.floor((cam - 110) / 196); for (let b = b0; b < b0 + 4; b++) { const a = b * 196 + 40 - cam; if (a > -110 && a < W + 110) cola(chapa('ba' + ((b * 5 + 30) % 6), 200, 250, () => em(100, 246, 0, 1, () => barraca((b * 5 + 30) % 6))), a - 100, 470 - 246, 200, 250); }
  for (let k = 0; k < 14; k++) { const a = ((k * 34 - cam * 1.0) % 476 + 476) % 476 - 50, b = 150 + Math.sin((a + 40) / 440 * PI) * 22; P([a, b, a + 20, b, a + 20, b + 24, a + 10, b + 16, a, b + 24], [TOM, SOL, '#2f6fd6', '#2fae6b', '#f2709c'][(k + Math.floor(cam / 476)) % 5 < 0 ? 0 : k % 5], 1, 1.8); }
  // o olhar no chão: amarelo é aviso, vermelho é flagrante
  for (const g of s.gente) { const a = g.x - cam; if (a < -120 || a > W + 120) continue; const c = g.st === 2 ? '255,70,58' : g.st === 1 ? '255,200,61' : '43,34,48'; E(a, 566, SU.r, 27, `rgba(${c},${g.st === 2 ? 0.55 : g.st === 1 ? 0.5 : 0.1})`); if (g.st) E(a, 566, SU.r, 27, 0, `rgba(${c},1)`, 3); }
  for (const g of s.gente) {
    const a = g.x - cam; if (a < -60 || a > W + 60) continue; const q = e.gente[g.i % e.gente.length]; if (!q) continue;
    E(a, chao + 2, 24, 5, 'rgba(43,34,48,.25)'); const pego = s.fim === 'visto' && s.quem === g.i, ac = Math.sin(e.t * 13) * 7;
    boneco(q, a, chao, 0.74, g.st === 0 ? { costas: 1, br: [[-20, -66, -27, -50, -16, -40], [20, -66, 27, -50, 16, -40]], g: Math.sin(e.t * 1.6 + g.i) * 0.015 } : g.st === 1 ? { vira: 0.7, h: 60, br: [[-16, -66, -24, -52, -20, -40], [16, -66, 24, -52, 20, -40]] } : { h: 90, br: [[-20, -66, -30, -52, -24, -40], [20, -66, 40, -84, 36 + ac, -116]], frente: 1 });
    if (g.st === 1) em(a, chao - 128, 0, 1 + 0.12 * Math.sin(e.t * 20), () => T('?', 0, 0, 30, SOL, 0, 1, 7)); if (g.st === 2 && !pego) T('!', a, chao - 128, 32, TOM, 0, '#fff', 7);
    if (pego) balao(a, chao - 116, [NOMEQ[e.cara.f ? 1 : 0]], { z: 16 });
  }
  // o homem das 214 fotos
  const ca = SU.px - s.atras, q = e.chato; if (q) {
    if (ca > -34) { const f = Math.sin(e.t * 9) * 9; E(ca, 580, 25, 5, 'rgba(43,34,48,.25)'); boneco(q, ca, 578, 0.76, { h: 90, pe: [f, Math.max(0, -f) * -0.4, -f, Math.max(0, f) * -0.4], frente: 1, br: [[-20, -66, -26, -50, 4, -52], [20, -66, 34, -58, 30, -52]] }); em(ca + 20, 578 - 44, -0.12 + Math.sin(e.t * 4) * 0.05, 1, () => { R(-15, -13, 32, 25, 3, '#a8536b', 1); R(-10, -9, 22, 16, 1, '#fff'); C(-2, -2, 3, '#58a55c'); C(5, 1, 3, '#8fd9f5'); }); if (s.atras < 95 && !s.fim) balao(Math.max(48, ca), 578 - 118, ['São 214 fotos!'], { z: 12.5 }); if (s.fim === 'fotos') balao(ca + 20, 578 - 118, ['Essa aqui é a', 'da rodoviária.'], { z: 13 }); }
    else em(24, 540, 0, 1, () => { P([-20, 0, -6, -12, -6, 12], '#fff', 1); C(12, 0, 19, '#ffe3a0', 1, 2.6); x.save(); x.beginPath(); x.arc(12, 0, 16.5, 0, 7); x.clip(); x.drawImage(rosto(q, 90), -14, -26, 52, 52); x.restore(); });
  }
  // você
  const f = s.anda ? Math.sin(s.passo * 0.135) * 13 : 0, z = s.esc, sus = s.fim === 'visto' || s.fim === 'fotos', pulo = s.anda ? Math.abs(Math.cos(s.passo * 0.135)) * 3 : 0;
  E(SU.px, 580, 27, 5, 'rgba(43,34,48,.3)');
  em(SU.px, 579 - pulo + z * 3, s.anda ? 0.06 : 0, [0.78, 0.78 - z * 0.05], () => {
    corpo(e.cara, { h: sus ? 10 : s.anda ? 90 : 45, pe: [-8 * (1 - Math.abs(f) / 13) + f, Math.max(0, -f) * -0.5, 8 * (1 - Math.abs(f) / 13) - f, Math.max(0, f) * -0.5], frente: 1, br: z > 0.4 && !sus ? [[-20, -66, -34, -74, -13, -86], [20, -66, 34, -74, 13, -86]] : [[-20, -66, -26 - f * 0.6, -52, -18 - f, -38], [20, -66, 26 + f * 0.6, -50, 16 + f * 0.6, -40]] });
    if (z > 0.4 && !sus) em(0, -104, 0, 1.18 * Math.min(1, z * 1.1), abacaxi); else { em(16 + f * 0.6, -36, 0, 0.8, () => { M([-6, 0, -4, 6], 2, INK, 0); P([-15, 5, 15, 5, 12, 34, -12, 34], '#e8a9c0', 1); em(4, 0, 0.3, 0.55, abacaxi); P([-15, 5, 15, 5, 12, 34, -12, 34], '#e8a9c0', 1); }); }
  });
};

// ======================================================================
// 5. BEXIGA
// ======================================================================
const BXC = [['#ff5a4e', '#ff9186'], ['#ffc83d', '#ffe38f'], ['#2f8fe0', '#86c5f7'], ['#2fae6b', '#8fe0b2'], ['#f2709c', '#ffb0cb'], ['#8e5cf0', '#c4a6ff']];
const bexiga = c => { P([-5, 38, 5, 38, 0, 31], shade(c[0], 0.85), 1, 2); Q([0, -33, 31, -33, 31, -4, 30, 22, 0, 33, -30, 22, -31, -4, -31, -33, 0, -33], c[0], 1, 2.6); Q([-20, -6, -20, -24, -5, -26, -14, -18, -14, -5, -17, 0, -20, -6], c[1]); };
const bexigao = () => { P([-7, 56, 7, 56, 0, 47], '#c7cede', 1, 2); Q([0, -50, 47, -50, 47, -6, 45, 34, 0, 50, -45, 34, -47, -6, -47, -50, 0, -50], 'rgba(236,240,255,.62)', 1, 2.8); [[-18, 18, 0], [4, 28, 1], [22, 14, 2], [-4, 10, 3], [14, -2, 4], [-24, -2, 5], [-10, 32, 1], [30, -6, 0]].forEach(([a, b, k]) => { P([a - 9, b - 4, a - 9, b + 4, a - 4, b, a - 9, b - 4], BXC[k][1], 1, 1.4); P([a + 9, b - 4, a + 9, b + 4, a + 4, b], BXC[k][1], 1, 1.4); C(a, b, 5, BXC[k][0], 1, 1.6); }); Q([-30, -8, -30, -36, -8, -39, -22, -28, -22, -8, -26, 0, -30, -8], 'rgba(255,255,255,.9)'); };
const sala = () => {
  x.fillStyle = '#ffd8bf'; x.fillRect(0, 0, W, 540); x.fillStyle = '#ffcdb0'; for (let a = 0; a < 12; a++) x.fillRect(a * 32, 0, 15, 540);
  x.fillStyle = '#fff6ea'; x.fillRect(0, 74, W, 9); x.fillStyle = INK; x.fillRect(0, 82, W, 2.6);
  R(8, 176, 78, 128, 5, '#bfe6f5', 1, 3); nuvem(50, 220, 0.6); M([47, 176, 47, 304], 3, '#fff'); // janela
  // bandeirola
  M([92, 96, 226, 140, 354, 96], 2, INK, 0); 'PARABÉNS'.split('').forEach((l, k) => { const u = (k + 0.7) / 8.4, a = 92 + u * 262, b = 96 + Math.sin(u * PI) * 22; P([a - 13, b, a + 13, b, a, b + 32], [TOM, SOL, '#2f8fe0', '#2fae6b'][k % 4], 1, 2); T(l, a, b + 11, 14, '#fff', 0, 1, 3); });
  R(236, 196, 84, 62, 3, '#a8683c', 1); R(243, 203, 70, 48, 1, '#fff'); C(266, 224, 9, '#e3a878'); C(290, 224, 9, '#7c4a2a'); x.fillStyle = '#2f6fd6'; x.fillRect(256, 234, 20, 17); x.fillStyle = TOM; x.fillRect(280, 234, 20, 17);
  x.fillStyle = '#e9b58e'; x.fillRect(0, 470, W, 70); x.fillStyle = INK; x.fillRect(0, 468.6, W, 2.6);
  R(14, 432, 134, 80, 18, '#6b8fd6', 1, 3); R(2, 462, 34, 66, 12, '#5b7dc2', 1, 3); R(126, 462, 34, 66, 12, '#5b7dc2', 1, 3); R(34, 482, 94, 40, 10, '#7fa2e6', 1, 3); // sofá
  x.fillStyle = '#c98e58'; x.fillRect(0, 536, W, 70); x.fillStyle = '#b87d49'; for (let a = 0; a < 6; a++) x.fillRect(a * 66 + 20, 536, 2.4, 70); x.fillStyle = INK; x.fillRect(0, 534.6, W, 3);
  E(180, 578, 128, 16, '#e2607a', 1, 2.4); E(180, 578, 104, 11, '#f3b0bf');
  em(236, 536, 0, 1, () => { R(-40, -52, 80, 8, 3, '#fff', 1); P([-38, -44, 38, -44, 32, -20, 34, 0, 26, 0, 24, -20, -24, -20, -26, 0, -34, 0, -32, -20], '#ffe3a0', 1); em(0, -53, 0, 0.72, () => boloD({ t: 0 })); for (const a of [-32, 32]) C(a, -57, 4, '#5a3420', 1, 1.6); });
};
A.cena.bex = (s, e) => {
  cola(chapa('sala', W, H, sala), 0, 0, W, H);
  const v = s.vento ? 1 : 0; s.cv = (s.cv || 0) + (v - (s.cv || 0)) * 0.08; const f = s.cv * 40, o = Math.sin(e.t * (2 + s.cv * 9)) * (1.5 + s.cv * 6); // cortina
  Q([4, 168, 20, 170, 34, 168, 32 + f * 0.5 + o, 240, 26 + f + o, 312, 14 + f + o, 306, 2 + f * 0.6, 314, 6, 240, 4, 168], '#ff9c8f', 1); M([0, 168, 96, 168], 4, '#a8683c');
  if (s.cv > 0.2) alfa(s.cv, () => { for (let k = 0; k < 5; k++) { const a = (e.t * 260 + k * 90) % 420 - 40, b = 190 + k * 58; M([a, b, a + 26, b - 4, a + 48, b + 2], 2.6, 'rgba(255,255,255,.75)', 0); } });
  if (s.cacto) em(s.cacto.x, 536, 0, 0.3 + 0.7 * s.cacto.n, () => { R(-19, -26, 38, 6, 2, '#a8683c', 1); M([-13, -20, -15, 0], 3, '#a8683c'); M([13, -20, 15, 0], 3, '#a8683c'); P([-12, -42, 12, -42, 9, -27, -9, -27], '#d9724a', 1); R(-8, -72, 16, 32, 8, '#4f9e4a', 1); M([-8, -52, -16, -54, -16, -62], 5, '#4f9e4a'); M([8, -56, 15, -58, 15, -66], 5, '#4f9e4a'); for (const [a, b] of [[-4, -66], [4, -62], [-3, -56], [4, -50], [0, -46]]) { x.fillStyle = '#fff'; x.fillRect(a - 0.8, b - 2, 1.6, 4); } C(0, -74, 4, '#f2709c', 1, 1.6); });
  // quem joga corre para baixo da mais baixa
  const al = s.bex.slice().sort((a, b) => b.y - a.y)[0]; s.gx = s.gx == null ? 180 : s.gx + ((al ? lim(al.x, 40, 300) : 180) - s.gx) * 0.07; const an = al ? Math.abs(al.x - s.gx) > 14 : 0, p = an ? Math.sin(e.t * 16) * 8 : 0, alto = al && al.y > 380 ? 1 : 0;
  E(s.gx, 588, 24, 5, 'rgba(43,34,48,.25)');
  boneco(e.cara, s.gx, 586, 0.62, { h: s.fim ? 10 : alto ? 45 : 90, pe: [-9 + p, Math.max(0, -p) * -0.5, 9 - p, Math.max(0, p) * -0.5], frente: 1, br: s.fim ? [[-20, -66, -30, -56, -24, -42], [20, -66, 30, -56, 24, -42]] : [[-20, -66, -40, -84, -30, -122 - alto * 6], [20, -66, 40, -84, 30, -122 - alto * 6]] });
  for (const b of s.bex) {
    const pisca = b.y + b.r > 440 && b.vy > 0; if (pisca) alfa(0.5 + 0.5 * Math.sin(e.t * 16), () => E(b.x, 536, 20 + (b.y + b.r - 440) * 0.18, 4, TOM));
    em(b.x, b.y, b.a, [1 + b.sq * 0.16, 1 - b.sq * 0.16], () => {
      if (b.k !== 'bala') { const o2 = Math.sin(e.t * 4 + b.id) * 4; Q([0, 38, 5 + o2, 50, 0, 62, -5 - o2, 74, 0, 84], 0, 'rgba(43,34,48,.55)', 1.8, 1); }
      const c = b.k === 'bala' ? chapa('bxg', 110, 124, () => em(55, 55, 0, 1, bexigao)) : chapa('bx' + b.c, 76, 80, () => em(38, 37, 0, 1, () => bexiga(BXC[b.c])));
      if (b.k === 'bala') { cola(c, -55, -55, 110, 124); for (let k = 0; k < 5; k++) C(-20 + k * 10, 63, 3.4, k < b.n ? '#fff' : SOL, 1, 1.6); } else cola(c, -38, -37, 76, 80);
    });
    if (b.y < -b.r) P([b.x - 9, 96, b.x + 9, 96, b.x, 84], SOL, 1);
  }
  if (s.mk) em(s.mx, s.my, 0, 1, () => { C(0, 0, 15, 'rgba(255,255,255,.35)', '#fff', 3); C(0, 0, 3, '#fff'); });
};

// ======================================================================
// 6. PERNILONGO
// ======================================================================
const quarto = () => {
  x.fillStyle = degrade(430, '#23275a', '#343a78'); x.fillRect(0, 0, W, 430); x.fillStyle = 'rgba(255,255,255,.035)'; for (let a = 0; a < 9; a++) x.fillRect(a * 44, 0, 20, 430);
  R(222, 74, 112, 140, 6, '#141739', '#12132e', 4); for (let k = 0; k < 14; k++) C(230 + acaso(k) * 96, 82 + acaso(k + 3) * 122, 1 + acaso(k + 9), '#cfd6ff'); C(294, 118, 20, '#f6efcf'); C(286, 111, 4.6, '#e2d8ac'); C(300, 126, 5.6, '#e2d8ac'); M([278, 74, 278, 214], 3, '#4a4f92', 0); M([222, 146, 334, 146], 3, '#4a4f92', 0); R(214, 212, 128, 9, 3, '#4a4f92');
  P([222, 214, 334, 214, 290, 430, 96, 430], 'rgba(214,222,255,.07)');
  R(40, 118, 66, 84, 3, '#4a4f92', '#12132e', 3); R(47, 125, 52, 70, 1, '#5a60ab'); C(73, 152, 13, '#7a80cf'); R(56, 168, 34, 27, 8, '#7a80cf');
  x.fillStyle = '#1b1e47'; x.fillRect(0, 392, W, 210);
  // cama vista de cima
  R(8, 404, 344, 190, 20, '#1a1033'); R(6, 398, 26, 196, 10, '#7a4e3a', '#120f28', 3); R(24, 408, 326, 176, 16, '#c9cdf0', '#120f28', 3);
  R(36, 420, 86, 152, 22, '#eef0ff', '#120f28', 3); Q([54, 438, 70, 494, 54, 556], 0, '#c3c8ec', 3, 1);
};
const coberta = () => { Q([150, 430, 220, 418, 336, 428, 346, 500, 336, 566, 230, 584, 150, 570, 164, 500, 150, 430], '#5a62c4', '#120f28', 3); Q([150, 430, 172, 428, 190, 426, 202, 500, 190, 577, 170, 574, 150, 570, 164, 500, 150, 430], '#8f97e6', '#120f28', 2.4); for (let k = 0; k < 10; k++) em(216 + (k % 4) * 34 + (k > 7 ? 17 : 0), 452 + Math.floor(k / 4) * 46, 0.4 * k, 1, () => P([0, -9, 2.6, -3, 9, -3, 4, 1.6, 6, 8, 0, 4, -6, 8, -4, 1.6, -9, -3, -2.6, -3], '#ffe08a')); Q([206, 480, 250, 468, 316, 486], 0, '#434aa3', 3, 1); Q([214, 536, 260, 546, 320, 530], 0, '#434aa3', 3, 1); };
const mosqD = (m, t) => { const q = Math.floor(t * 38 + m.f * 3) % 3; cola(chapa('mq' + q + (m.gordo ? 'g' : ''), 56, 56, () => em(28, 28, 0, 1, () => mosq0(m, q))), -28, -28, 56, 56); };
const mosq0 = (m, q) => {
  const z = m.gordo ? 1.5 : 1.12; x.scale(z, z);
  const b = (q - 1) * 0.45; em(-1, -2, -0.6 + b, 1, () => E(-6, -4, 8, 3, 'rgba(235,240,255,.8)')); em(1, -2, 0.6 - b, 1, () => E(6, -4, 8, 3, 'rgba(235,240,255,.8)'));
  M([-2, 2, -6, 8], 1.1, '#e8ebff', 0); M([1, 3, 0, 10], 1.1, '#e8ebff', 0); M([3, 2, 7, 8], 1.1, '#e8ebff', 0); E(0, 1, 3.6, m.gordo ? 7 : 5, m.gordo ? '#ff4b4b' : '#aab2ea', '#12132e', 1.4); C(0, -5, 3.2, '#dfe3ff', '#12132e', 1.4); C(-1.2, -5.4, 1, '#ff4b4b'); C(1.4, -5.4, 1, '#ff4b4b'); M([0, -8, 0, -13], 1.2, '#dfe3ff', 0);
};
const raquete = z => { M([0, 30, 0, 74], 9, '#ffd84d', '#12132e'); M([0, 52, 0, 74], 9, '#ff5a4e', 0); E(0, 0, 28, 33, z ? 'rgba(210,240,255,.85)' : 'rgba(120,190,255,.16)', '#12132e', 9.4); E(0, 0, 28, 33, 0, '#ffd84d', 5); x.save(); x.beginPath(); x.ellipse(0, 0, 25.4, 30.4, 0, 0, 7); x.clip(); x.strokeStyle = z ? '#fff' : 'rgba(200,226,255,.75)'; x.lineWidth = 1.3; x.beginPath(); for (let k = -24; k <= 24; k += 7) { x.moveTo(k, -32); x.lineTo(k, 32); } for (let k = -30; k <= 30; k += 7) { x.moveTo(-28, k); x.lineTo(28, k); } x.stroke(); x.restore(); };
A.cena.mos = (s, e) => {
  const L = FP.MO.alvo, ac = s.fim ? 1 : s.acorda;
  cola(chapa('qt', W, H, quarto), 0, 0, W, H);
  if (s.seis) alfa(lim((s.t - 90) / 4, 0, 0.5), () => { x.fillStyle = '#ffb36b'; x.fillRect(222, 74, 112, 140); });
  // quem dorme (vista de cima, cabeça para a esquerda)
  const h = s.fim ? 10 : ac > 0.35 ? 45 : 90, res = Math.sin(e.t * 1.7) * 0.02;
  R(128, 462, 40, 62, 14, e.cara.roupa, '#120f28', 3);
  em(98, 494, -PI / 2, 0.92 + res, () => { x.translate(-50, -45); x.drawImage(rosto(e.cara, h), -4, -4, 108, 108); });
  M([160, 470, 184, 470, 196, 503], 10, e.cara.roupa, '#120f28'); C(196, 506, 8, e.cara.pele, '#120f28', 2.4);
  E(296, 500, 17, 11, e.cara.pele, '#120f28', 2.6); for (let k = 0; k < 4; k++) C(311 - k * 0.6, 493 + k * 4.4, 3 - k * 0.3, e.cara.pele, '#120f28', 1.4);
  em(0, 0, 0, 1, () => { cola(chapa('cob', 206, 176, () => { x.translate(-146, -414); coberta(); x.globalCompositeOperation = 'destination-out'; E(196, 508, 17, 14, '#000'); E(298, 500, 26, 17, '#000'); }), 146, 414, 206, 176); });
  if (!s.fim) for (let k = 0; k < 3; k++) { const u = (e.t * 0.45 + k / 3) % 1; alfa(Math.sin(u * PI) * (1 - ac), () => T('z', 60 + u * 26 + k * 3, 446 - u * 62, 13 + u * 14, '#cfd6ff')); }
  if (s.fim) balao(120, 430, [e.acorda || 'Quem apagou a luz?'], { z: 15 });
  const bi = s.bic || []; for (const [a, b] of bi) { C(a, b, 6 + Math.sin(e.t * 6), 'rgba(255,75,75,.4)'); C(a, b, 3.6, '#ff4b4b', '#a1202b', 1.4); }
  // relógio
  em(300, 300, 0, 1, () => { R(-40, -22, 80, 44, 9, '#120f28', '#4a4f92', 3); T(FP.hora(s), 0, 1, 26, s.seis ? SOL : '#ff6b5e'); }); R(252, 322, 96, 8, 3, '#7a4e3a', '#120f28', 2.4);
  // claridade em volta da raquete
  if (s.liga) alfa(0.5 + (e.zap || 0), () => { const c = chapa('luz', 260, 260, () => { const g = x.createRadialGradient(130, 130, 10, 130, 130, 130); g.addColorStop(0, 'rgba(150,200,255,.55)'); g.addColorStop(1, 'rgba(150,200,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 260, 260); }); cola(c, s.rx - 130, s.ry - 130, 260, 260); });
  for (const m of s.mos) if (m.ent <= 0) { if (m.st === 1) C(m.x, m.y, 14 + Math.sin(e.t * 22) * 3, 0, '#ff6b5e', 2.4); em(m.x, m.y, m.st === 1 ? PI : Math.sin(m.f) * 0.4, 1, () => mosqD(m, e.t)); }
  const lig = s.liga ? 1 : 0.55; alfa(lig, () => em(s.rx, s.ry, lim((s.rx - (s.lx == null ? s.rx : s.lx)) * 0.02, -0.4, 0.4), 1, () => { const zp = (e.zap || 0) > 0.25; cola(chapa('raq' + (zp ? 1 : 0), 76, 126, () => em(38, 42, 0, 1, () => raquete(zp))), -38, -42, 76, 126); })); s.lx = s.lx == null ? s.rx : s.lx + (s.rx - s.lx) * 0.25;
};

// ======================================================================
// EFEITOS: letras que sobem, cacos, faíscas
// ======================================================================
A.fx = () => ({ p: [], n: [], tr: 0 });
A.solta = (fx, k, a, b, c, n, v = 160, g = 420) => { if (fx.p.length > 90) return; for (let i = 0; i < n; i++) { const an = Math.random() * 6.283, q = v * (0.35 + Math.random() * 0.75); fx.p.push({ k, x: a, y: b, vx: Math.cos(an) * q, vy: Math.sin(an) * q - v * 0.35, g, c: Array.isArray(c) ? c[i % c.length] : c, r: 2.4 + Math.random() * 3.4, t: 0, T: 0.45 + Math.random() * 0.4, a: an }); } };
A.letra = (fx, t, a, b, c, z = 20) => { if (fx.n.length > 7) fx.n.shift(); const m = Math.min(W / 2, Math.max(46, String(t).length * z * 0.3 + 6)); fx.n.push({ t, x: lim(a, m, W - m), y: Math.max(92, b), c, z, u: 0 }); };
A.desenhaFx = (fx, dt) => {
  for (const p of fx.p) { p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; alfa(1 - p.t / p.T, () => { if (p.k === 'raio') { x.strokeStyle = p.c; x.lineWidth = 2.4; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x - p.vx * 0.05 + p.r, p.y - p.vy * 0.025); x.lineTo(p.x - p.vx * 0.08, p.y - p.vy * 0.08); x.stroke(); } else if (p.k === 'caco') em(p.x, p.y, p.a + p.t * 9, 1, () => P([-p.r * 1.3, 0, 0, -p.r * 1.5, p.r * 1.2, p.r], p.c, 1, 1.4)); else if (p.k === 'bala') em(p.x, p.y, p.a + p.t * 7, 1, () => { P([-9, -4, -9, 4, 9, -4, 9, 4], '#fff', 1, 1.2); C(0, 0, 5, p.c, 1, 1.6); }); else C(p.x, p.y, p.r, p.c, 1, 1.4); }); }
  if (fx.p.length) fx.p = fx.p.filter(p => p.t < p.T);
  for (const n of fx.n) { n.u += dt; const u = n.u / 0.85, z = n.u < 0.12 ? 0.6 + n.u * 4.4 : 1.12 - Math.min(0.12, (n.u - 0.12) * 0.8); alfa(1.7 - u * 1.7, () => em(n.x, n.y - u * 34, 0, z, () => T(n.t, 0, 0, n.z, n.c, 0, 1, 5))); }
  if (fx.n.length) fx.n = fx.n.filter(n => n.u < 0.85);
};
Object.assign(A, { T, R, C, P, M, em, alfa, balao, chapa, cola, PECA, bexiga, BXC, chineloD, mangaD, abacaxi, raquete, boloD, corpo, boneco, INK, degrade, vidaIcone: { lou: () => { C(0, 0, 11.5, '#fbf7ee', 1, 2.4); C(0, 0, 6.4, 0, '#2f6fd6', 1.8); }, man: () => em(0, 0, 0.4, 0.7, () => chineloD(CHI)), bex: () => em(0, 0, 0, 0.32, () => bexiga(BXC[0])), mos: () => T('z', 0, 0, 20, '#cfd6ff', 0, 1, 4) } });
})();
