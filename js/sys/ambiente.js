/* BoboLife — som do lugar: um fundo baixinho e opcional que muda com onde você está (rua, bairro, praia, sítio, cela, nave).
   Desligado por padrão: Ajustes → "Som do lugar". Tudo calculado aqui mesmo, sem arquivo de som.
   Parte 1 é conta pura (dá para medir no node); parte 2 toca, no mesmo AudioContext dos efeitos (B.som). Carregar depois de music.js. */
'use strict';
(function () {
const B = window.B;
if (!B) return;
const AM = B.ambiente = {};
const SR = AM.SR = 24000, TAU = Math.PI * 2;

// ======================================================================
// 1) AS ONDAS
// ======================================================================
const rng = seed => { let a = (seed >>> 0) || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
// filtro de estado variável, amostra por amostra: devolve grave, meio ou agudo
const filtro = (tipo, f, Q = 0.7) => {
  let a = 0, b = 0, g = 0, k = 1 / Q, a1 = 0; const poe = v => { g = Math.tan(Math.PI * Math.min(0.45, v / SR)); a1 = 1 / (1 + g * (g + k)); }; poe(f);
  const r = x => { const v3 = x - b, v1 = a1 * (a + g * v3), v2 = b + g * v1; a = 2 * v1 - a; b = 2 * v2 - b; return tipo === 'lp' ? v2 : tipo === 'bp' ? v1 * k : x - k * v1 - v2; };
  r.poe = poe; return r;
};
const suave = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
// fundo contínuo de cada lugar: { seg, passo(t) }, sem nada que se repita de um jeito que dê para reconhecer
const CAMA = {
  cidade: r => {
    const g = filtro('lp', 260), m = filtro('bp', 620, 0.5), a = filtro('lp', 1500), f = [r() * TAU, r() * TAU];
    return { seg: 14, passo: t => { const n = r() * 2 - 1, o = 0.75 + 0.25 * Math.sin(TAU * 2 * t / 14 + f[0]), p = 0.7 + 0.3 * Math.sin(TAU * 3 * t / 14 + f[1]); return g(n) * 0.95 * o + m(n) * 0.2 * p + a(n) * 0.035; } };
  },
  bairro: r => {
    const g = filtro('lp', 380), m = filtro('bp', 760, 0.6), f = r() * TAU;
    return { seg: 14, passo: t => { const n = r() * 2 - 1, o = 0.55 + 0.45 * Math.sin(TAU * t / 14 + f) * Math.sin(TAU * 3 * t / 14); return g(n) * 0.5 + m(n) * 0.17 * o; } };
  },
  praia: r => {
    // três ondas por volta: a água junta devagar, quebra e escorre chiando pela areia
    const S = 26, O = [0, 8.3, 17.4].map((x, i) => ({ x, d: [8.3, 9.1, 8.6][i], v: [1, 0.8, 0.92][i] })), g = filtro('lp', 320), m = filtro('bp', 700, 0.5), h = filtro('bp', 1700, 0.6);
    return { seg: S, passo: t => { const n = r() * 2 - 1; let e = 0, c = 0; for (const o of O) { const u = (((t - o.x) % S) + S) % S, w = u / o.d; if (w >= 1.25) continue; e += o.v * suave(w / 0.34) * (1 - suave((w - 0.36) / 0.6)); c += o.v * suave((w - 0.24) / 0.16) * Math.pow(1 - suave((w - 0.36) / 0.86), 1.6); } return g(n) * (0.22 + 0.85 * e) + m(n) * (0.06 + 0.46 * e) + h(n) * (0.012 + 0.11 * c); } };
  },
  sitio: r => {
    const g = filtro('lp', 420), m = filtro('bp', 950, 0.5), f = r() * TAU, S = 15, gr = [[3350, 0.0105, 0.62, 0], [3720, 0.0062, 0.75, 0.31]];
    // dois grilos longe: três raspadas curtas e uma pausa
    return { seg: S, passo: t => { const n = r() * 2 - 1, o = 0.6 + 0.4 * Math.sin(TAU * 2 * t / S + f); let c = 0; for (const [q, v, p, d] of gr) { const u = (((t + d) % p) + p) % p, k = Math.floor(u / 0.052), w = (u % 0.052) / 0.036; if (k < 3 && w < 1) c += v * Math.sin(TAU * q * t) * Math.sin(Math.PI * w) ** 2; } return g(n) * 0.36 + m(n) * 0.15 * o + c; } };
  },
  cela: r => {
    const g = filtro('lp', 210), m = filtro('bp', 640, 0.7), S = 12;
    return { seg: S, passo: t => { const n = r() * 2 - 1, z = Math.sin(TAU * 120 * t) * 0.028 + Math.sin(TAU * 240 * t) * 0.012 * (0.7 + 0.3 * Math.sin(TAU * 2 * t / S)) + Math.sin(TAU * 360 * t) * 0.005; return g(n) * 0.42 + m(n) * 0.24 + z; } };
  },
  nave: r => {
    const g = filtro('lp', 300), m = filtro('bp', 700, 0.7), S = 12;
    return { seg: S, passo: t => { const n = r() * 2 - 1, b = 0.75 + 0.25 * Math.sin(TAU * t / S); return g(n) * 0.36 + m(n) * 0.2 + (Math.sin(TAU * 90 * t) * 0.035 + Math.sin(TAU * 180.25 * t) * 0.02 + Math.sin(TAU * 270 * t) * 0.012) * b; } };
  }
};
const ENC = 1.2; // segundos de emenda entre o fim e o começo
// calcula em fatias para não segurar a tela; folga() devolve a vez
AM.cama = async (k, seed = 1, folga = null) => {
  const c = CAMA[k](rng(seed)), n = Math.round(c.seg * SR), e = Math.round(ENC * SR), y = new Float32Array(n + e);
  for (let i = -2400; i < n + e; i++) { const v = c.passo(i / SR); if (i >= 0) y[i] = v; if (folga && !(i & 2047)) await folga(); }
  const o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = i < e ? y[i] * Math.sin(Math.PI / 2 * i / e) + y[n + i] * Math.cos(Math.PI / 2 * i / e) : y[i];
  return o;
};
// um acontecimento curto: passarinho, cachorro longe, carro que passa, pingo, porta de ferro...
const eco = (x, T) => { const n = x.length, o = new Float32Array(n + Math.round(SR * 0.9)); o.set(x); const lp = filtro('lp', 1700); for (let i = 0; i < o.length; i++) { let s = 0; for (const [d, v] of T) { const j = i - Math.round(d * SR); if (j >= 0) s += o[j] * v; } o[i] += lp(s); } return o; };
const tira = (seg, f) => { const n = Math.round(seg * SR), y = new Float32Array(n); for (let i = 0; i < n; i++) y[i] = f(i / SR) * Math.min(1, i / 60, (n - i) / 240); return y; };
const PASSA = {
  passaro: r => { // assobio de 2 a 5 notas, cada uma escorregando
    const n = 2 + Math.floor(r() * 4), N = []; let t = 0, f = 1900 + r() * 500; for (let i = 0; i < n; i++) { const d = 0.06 + r() * 0.1, f2 = f * (0.82 + r() * 0.42); N.push([t, d, f, f2]); t += d + 0.03 + r() * 0.09; f = 1850 + r() * 700; }
    let ph = 0; const y = tira(t + 0.05, x => { for (const [a, d, f1, f2] of N) if (x >= a && x < a + d) { const w = (x - a) / d; ph += TAU * (f1 + (f2 - f1) * w) / SR; return Math.sin(ph) * Math.sin(Math.PI * w) ** 1.5; } return 0; }); return eco(y, [[0.09, 0.16], [0.17, 0.1]]);
  },
  cachorro: r => { // dois ou três latidos lá da outra rua
    const n = 2 + Math.floor(r() * 2), p = 0.26 + r() * 0.12, f0 = 300 + r() * 160, a = filtro('bp', 760, 1.6), b = filtro('bp', 1250, 2), lp = filtro('lp', 1500); let ph = 0;
    return eco(tira(n * p + 0.1, x => { const k = Math.floor(x / p), u = x - k * p; let s = 0; if (k < n && u < 0.15) { const w = u / 0.15; ph += f0 * (1.25 - 0.55 * w) / SR; s = ((ph % 1) * 2 - 1 + (r() - 0.5) * 0.6) * Math.sin(Math.PI * Math.pow(w, 0.55)); } return lp(a(s) + b(s) * 0.55); }), [[0.13, 0.22], [0.24, 0.16], [0.41, 0.1]]);
  },
  carro: r => { // vem, passa e some
    const S = 5 + r() * 1.5, a = filtro('bp', 420, 0.6), b = filtro('lp', 240), c = filtro('bp', 1300, 0.6);
    return tira(S, x => { const w = x / S, e = Math.exp(-Math.pow((w - 0.46) / 0.17, 2)), n = r() * 2 - 1; if (!(Math.round(x * SR) & 63)) a.poe(w < 0.46 ? 520 : 520 - 170 * suave((w - 0.46) / 0.2)); return (a(n) * 0.9 + b(n) * 0.9 + c(n) * 0.16 * e) * e; });
  },
  buzina: r => { const f = 390 + r() * 60, lp = filtro('lp', 820); return eco(tira(0.42, x => { const on = x < 0.12 || (x > 0.2 && x < 0.36); return lp(on ? (Math.sin(TAU * f * x) + Math.sin(TAU * f * 1.26 * x) * 0.8) * 0.5 : 0); }), [[0.16, 0.2], [0.31, 0.14]]); },
  pingo: r => { const f = 780 + r() * 420; let ph = 0; return eco(tira(0.09, x => { ph += TAU * (f + 5200 * x) / SR; return Math.sin(ph) * Math.exp(-x * 46); }), [[0.071, 0.42], [0.113, 0.34], [0.187, 0.26], [0.29, 0.18]]); },
  porta: r => { // porta de ferro batendo lá no fim do corredor
    const P = [187, 311, 428, 673, 951].map(f => [f * (0.96 + r() * 0.08), r() * TAU]), lp = filtro('lp', 1800);
    return eco(tira(1.5, x => { let s = 0; P.forEach(([f, p], i) => { s += Math.sin(TAU * f * x + p) * Math.exp(-x * (3.2 + i * 1.5)) / (1 + i * 0.2); }); return lp(s * 0.4 + (r() - 0.5) * Math.exp(-x * 60)); }), [[0.083, 0.36], [0.149, 0.28], [0.27, 0.2]]);
  },
  passos: r => { const n = 5 + Math.floor(r() * 3), p = 0.58 + r() * 0.08, lp = filtro('bp', 620, 0.6), vai = r() < 0.5; return eco(tira(n * p, x => { const k = Math.floor(x / p), u = x - k * p, v = 0.35 + 0.65 * (vai ? 1 - k / n : (k + 1) / n); return lp((Math.sin(TAU * 150 * u) * Math.exp(-u * 45) + (r() - 0.5) * Math.exp(-u * 70) * 3) * v); }), [[0.09, 0.34], [0.17, 0.24]]); },
  bipe: r => { const f = 740 + Math.floor(r() * 3) * 110; return eco(tira(0.3, x => (x < 0.07 || (x > 0.15 && x < 0.22) ? Math.sin(TAU * f * x) * 0.6 : 0)), [[0.12, 0.2]]); },
  gaivota: r => { const n = 2 + Math.floor(r() * 2), lp = filtro('bp', 1500, 0.8); let ph = 0; return eco(tira(n * 0.42, x => { const k = Math.floor(x / 0.42), u = (x - k * 0.42) / 0.3; if (u >= 1) return lp(0); ph += (1050 + 420 * Math.sin(Math.PI * Math.min(1, u * 1.3)) - 260 * u) / SR; const q = ph % 1; return lp((Math.sin(TAU * q) + Math.sin(TAU * 2 * q) * 0.5 + Math.sin(TAU * 3 * q) * 0.25) * Math.sin(Math.PI * u) * 0.6); }), [[0.19, 0.14]]); }
};
AM.evento = (k, seed) => PASSA[k](rng(seed));
// volume do fundo, o que acontece em cada lugar ([o quê, peso, volume]) e de quanto em quanto tempo, em segundos
const LUGAR = AM.LUGAR = {
  cidade: { n: 'rua movimentada', v: 1, ev: [['carro', 5, 1], ['buzina', 1, 0.5], ['cachorro', 1, 0.45]], t: [7, 20] },
  bairro: { n: 'rua tranquila', v: 1.2, ev: [['passaro', 6, 0.3], ['cachorro', 2, 0.6], ['carro', 1, 0.6]], t: [5, 17] },
  praia: { n: 'mar', v: 0.7, ev: [['gaivota', 1, 0.4]], t: [16, 45] },
  sitio: { n: 'sítio', v: 1.1, ev: [['passaro', 5, 0.34], ['cachorro', 1, 0.45]], t: [5, 16] },
  cela: { n: 'cela', v: 1.3, ev: [['pingo', 5, 0.7], ['passos', 2, 1.2], ['porta', 1, 0.45]], t: [4, 14] },
  nave: { n: 'nave', v: 1.2, ev: [['bipe', 1, 0.3]], t: [12, 34] }
};
const DE = { cela: 'cela', nave: 'nave', marte: 'nave', maternidade: '', sitio: 'sitio', praia: 'praia', ilha: 'praia', apto: 'cidade', paisap: 'cidade', cobertura: 'cidade', kit: 'cidade', quarto: 'cidade', republica: 'cidade' };
AM.onde = G => {
  if (!G || !G.me) return 'bairro';
  if (G.dead) return '';
  if (G.prison) return 'cela';
  const V = B.sys && (B.sys.paisagem || B.sys.vi); let l = ''; try { l = V && V.lugar ? V.lugar(G).l : ''; } catch (e) { }
  return l in DE ? DE[l] : 'bairro';
};

// ======================================================================
// 2) TOCAR
// ======================================================================
const DOM = typeof document !== 'undefined' && !!document.head && typeof document.addEventListener === 'function';
const cfg = () => (B.meta && B.meta.settings) || {};
const VOL = [0, 0.5, 1, 1.9];
AM.nivel = () => ([1, 2, 3].includes(cfg().fundo) ? cfg().fundo : 0);
let geral = null, atual = null, relogio = 0, prox = 0, vez = 0, ouvindo = false;
const feitas = new Map(), folga = () => new Promise(r => setTimeout(r, 0));
const guarda = (ac, y) => { const b = ac.createBuffer(1, y.length, SR); b.getChannelData(0).set(y); return b; };
const lado = (ac, p) => { if (!ac.createStereoPanner) return ac.createGain(); const x = ac.createStereoPanner(); x.pan.value = p; return x; };
const solta = (ac, seg) => { if (!atual) return; const a = atual, t = ac.currentTime; atual = null; try { a.g.gain.cancelScheduledValues(t); a.g.gain.setValueAtTime(Math.max(0.0001, a.g.gain.value), t); a.g.gain.linearRampToValueAtTime(0.0001, t + seg); a.s.forEach(s => s.stop(t + seg + 0.1)); setTimeout(() => { try { a.g.disconnect(); } catch (e) { } }, (seg + 0.5) * 1000); } catch (e) { } };
const troca = async (ac, k) => {
  const eu = ++vez; solta(ac, 2.5); if (!k) { atual = { k, g: ac.createGain(), s: [] }; return; }
  const a = atual = { k, g: ac.createGain(), s: [] }; a.g.gain.value = 0.0001; a.g.connect(geral);
  if (!feitas.has(k)) { const y = await AM.cama(k, 11 + Object.keys(LUGAR).indexOf(k), folga); feitas.set(k, guarda(ac, y)); if (feitas.size > 2) feitas.delete(feitas.keys().next().value); }
  if (eu !== vez || atual !== a) return;
  const buf = feitas.get(k), t = ac.currentTime;
  // o mesmo som duas vezes, defasado e um de cada lado: abre no fone e disfarça a volta
  [[-0.6, 0], [0.6, 0.46]].forEach(([p, o]) => { const s = ac.createBufferSource(), pn = lado(ac, p); s.buffer = buf; s.loop = true; s.connect(pn); pn.connect(a.g); s.start(t, buf.duration * o); a.s.push(s); });
  a.g.gain.setValueAtTime(0.0001, t); a.g.gain.linearRampToValueAtTime(LUGAR[k].v, t + 3); prox = t + 2.5 + Math.random() * 6;
};
const acontece = ac => {
  const L = LUGAR[atual.k]; if (!L || !atual.s.length || ac.currentTime < prox) return; prox = ac.currentTime + L.t[0] + Math.random() * (L.t[1] - L.t[0]);
  let x = Math.random() * L.ev.reduce((s, e) => s + e[1], 0); const e = L.ev.find(q => (x -= q[1]) <= 0) || L.ev[0];
  const s = ac.createBufferSource(), g = ac.createGain(), pn = lado(ac, Math.random() * 1.6 - 0.8); s.buffer = guarda(ac, AM.evento(e[0], (Math.random() * 4294967295) >>> 0)); s.playbackRate.value = 0.94 + Math.random() * 0.12; g.gain.value = e[2] * (0.55 + Math.random() * 0.45) * AM.EV;
  s.connect(g); g.connect(pn); pn.connect(atual.g); s.start(); s.onended = () => { try { pn.disconnect(); } catch (z) { } };
};
AM.CAMA = 0.05; AM.EV = 0.5; // o fundo fica abaixo da música e bem abaixo dos efeitos
// a música que você compôs e o filme pedem silêncio
const calado = () => { try { return !!document.querySelector('.el-tela') || !!(B.sys.musicaSom && B.sys.musicaSom.agora && B.sys.musicaSom.agora()); } catch (e) { return false; } };
const passo = () => {
  const n = AM.nivel(), ac = n && B.som && B.som.contexto(); if (!ac) return;
  try {
    if (!geral || geral.context !== ac) { geral = ac.createGain(); geral.gain.value = 0.0001; geral.connect(ac.destination); atual = null; feitas.clear(); }
    geral.gain.setTargetAtTime(calado() ? 0.0001 : VOL[n] * AM.CAMA, ac.currentTime, 0.25);
    const k = B.ui && B.ui.cur === 'game' ? AM.onde(B.G) : B.ui && B.ui.cur === 'death' ? '' : 'bairro';
    if (!atual || atual.k !== k) troca(ac, k).catch(e => console.warn('som do lugar', e && e.message)); else if (ac.state === 'running') acontece(ac);
  } catch (e) { console.warn('som do lugar', e && e.message); clearInterval(relogio); relogio = 0; }
};
const gesto = () => { if (AM.nivel() && !relogio) AM.liga(); else if (AM.nivel() && B.som) B.som.contexto(); };
AM.liga = () => {
  if (!DOM) return;
  if (!AM.nivel()) { clearInterval(relogio); relogio = 0; vez++; const ac = geral && geral.context; if (ac) solta(ac, 0.6); return; }
  if (!ouvindo) { ouvindo = true; for (const e of ['pointerdown', 'keydown', 'touchend']) document.addEventListener(e, gesto, { capture: true, passive: true }); document.addEventListener('visibilitychange', () => { if (!document.hidden && relogio) passo(); }); }
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return; // o primeiro toque liga
  if (!relogio) relogio = setInterval(() => { if (!document.hidden) passo(); }, 1000); passo();
};
AM.agora = () => (relogio && atual ? atual.k : null);
if (B.addMenu) B.addMenu('cfg', { id: 'fundo', order: 5.1, prison: true, item: () => {
  const n = AM.nivel(), k = AM.agora(), poe = i => { const s = cfg(); if (i) s.fundo = i; else delete s.fundo; B.saveMeta(); AM.liga(); if (B.ui) B.ui.refresh(); };
  if (!(window.AudioContext || window.webkitAudioContext)) return null;
  return { icon: '🌊', t: 'Som do lugar', s: n && k && LUGAR[k] ? 'Agora: ' + LUGAR[k].n : 'Mar, grilo, rua ou cela: muda com onde você mora', seg: ['Desligado', 'Baixo', 'Médio', 'Alto'].map((t, i) => ({ t, on: i === n, fn: () => poe(i) })), fn: () => poe((n + 1) % 4), busca: 'ambiente fundo praia chuva rua grilo mar natureza', aj: 'som', ord: 2 };
} });
if (DOM && AM.nivel()) AM.liga();
})();
