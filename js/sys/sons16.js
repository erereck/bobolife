/* BoboLife — os sons dos pacotes da versão 16 (baralho, treinador, feira, sorte, um dia, planta, prova, carro).
   CARREGAR DEPOIS de sons15.js e ANTES de ese.js. O instrumento, o volume, o silêncio e o "E se?" são os de sons15.js (S15.toca): aqui só há
   receitas novas em S15.RC, a força de cada uma em S15.GANHO (medida do mesmo jeito) e o lugar onde cada uma toca.
   Nenhum pacote sabe que este arquivo existe. Som que troca uma nota do pacote só troca se tocou de verdade: senão, a nota antiga continua. */
'use strict';
(function () {
const B = window.B, S15 = B && B.sys && B.sys.sons15;
if (!S15 || !S15.RC || !S15.toca || typeof MutationObserver === 'undefined') return;
const UI = () => B.ui, $ = id => document.getElementById(id), ST = window.setTimeout.bind(window), seguro = f => { try { return f(); } catch (e) { console.warn('sons16', e && e.message); return null; } };
// variação miúda, sem gastar o sorteio da vida: anda um passo a cada uso
let passo = Date.now() % 97; const E = (a, b) => { passo = (passo * 57 + 23) % 101; return a + (b - a) * passo / 100; };

// ======================================================================
// 1) AS RECEITAS: cada uma devolve quantos segundos dura
// ======================================================================
Object.assign(S15.RC, {
  // BARALHO: a carta estala no pano; a mão aberta desce, e o que estava na mesa pula
  carta: (k, o) => { k.chia(o.q ? 2300 : 2900, 0, 0.032, 1.1, { q: 0.6, at: 0.002 }); k.nota('triangle', [o.q ? 470 : 560, 300], 0.004, 0.06, 0.36, { at: 0.003 }); k.chia(5200, 0.02, 0.03, 0.22, { q: 0.8, at: 0.004 }); return 0.09; },
  embaralha: k => { let t = 0; for (let i = 0; i < 15; i++) { k.chia(E(2500, 3600), t, 0.024, 0.45 + i * 0.035, { q: 0.9, at: 0.002 }); t += 0.036 - i * 0.0011; } k.chia([1500, 3200], t + 0.03, 0.12, 0.5, { q: 0.8, e: [0.5, 1, 0.4] }); k.toc(t + 0.17, 0.55, 420); return t + 0.26; },
  tapa: k => { k.chia(1050, 0, 0.055, 1.7, { q: 0.5, at: 0.002 }); k.nota('triangle', [540, 210], 0, 0.13, 0.7, { at: 0.003 }); [0.085, 0.13, 0.162].forEach((a, i) => { k.nota('sine', 2350 + i * 210, a, 0.05, 0.16 - i * 0.04); k.chia(3000, a, 0.018, 0.3 - i * 0.08, { at: 0.002 }); }); return 0.23; },
  // TREINADOR: apito com bolinha. n 1 começa · 2 intervalo · 3 acabou
  apito: (k, o) => { let t = 0; for (const d of [[0.42], [0.16, 0.5], [0.17, 0.17, 0.72]][Math.max(0, Math.min(2, (o.n || 1) - 1))]) { const e = [0.9, 1, 0.95, 1, 0.7]; k.nota('sine', [2180, 2330, 2320, 2250], t, d, 0.8, { e, vib: [31, 95] }); k.nota('triangle', [2290, 2440, 2430, 2360], t, d, 0.22, { e, vib: [31, 95] }); k.chia(2700, t, d, 0.3, { q: 1.2, e }); t += d + 0.075; } return t - 0.075; },
  // FEIRA: sineta de mão, duas badaladas, a segunda sem querer
  sino: k => { [[0, 1], [0.23, 0.72], [0.31, 0.25]].forEach(([a, v], j) => { [[1174, 1, 0.75], [2360, 0.5, 0.5], [3190, 0.34, 0.34], [4720, 0.16, 0.2]].forEach(([f, z, d]) => k.nota('sine', f * (j ? 1.004 : 1), a, d * (j > 1 ? 0.5 : 1), v * z, { at: 0.002 })); k.chia(4200, a, 0.02, v * 0.5, { at: 0.002 }); }); return 0.99; },
  // SORTE: a unha joga a moeda, ela gira no ar e cai de pé, quase
  moeda: k => { k.nota('sine', 2790, 0, 0.3, 0.7, { at: 0.002 }); k.nota('sine', 4210, 0, 0.18, 0.3, { at: 0.002 }); for (let i = 0; i < 7; i++) k.nota('sine', [3300 + i * 60, 3150 + i * 60], 0.07 + i * 0.044, 0.034, 0.16 + (i % 2) * 0.08); [[0.42, 0.85], [0.53, 0.6], [0.6, 0.42], [0.645, 0.3], [0.675, 0.2]].forEach(([a, v]) => { k.nota('sine', 2460, a, 0.12, v * 0.7, { at: 0.002 }); k.nota('sine', 3710, a, 0.07, v * 0.4, { at: 0.002 }); }); return 0.8; },
  // UM DIA: tique, taque
  relogio: k => { [[0, 2350, 1], [0.31, 1760, 0.85]].forEach(([a, f, v]) => { k.nota('triangle', [f, f * 0.8], a, 0.03, v * 0.7, { at: 0.002 }); k.chia(f * 1.5, a, 0.014, v, { q: 1.4, at: 0.001 }); k.nota('triangle', [420, 330], a + 0.004, 0.05, v * 0.3); }); return 0.37; },
  // PLANTA: o fio de água dura enquanto o dedo segura, e o vaso vai enchendo; terra são três punhados e dois tapinhas
  agua: k => { const d = 4.4; k.chia([1700, 2300, 2000, 2500, 2100, 2600], 0, d, 0.5, { q: 0.7, e: [0.9, 1, 0.9, 1, 0.95, 1] }); let t = 0.06; while (t < d - 0.12) { const f = (430 + 210 * t / d) * E(0.8, 1.45); k.nota('sine', [f, f * 1.7], t, 0.06, E(0.25, 0.7), { at: 0.006 }); t += E(0.035, 0.12); } return d; },
  terra: k => { [0, 0.2, 0.37].forEach((a, i) => { k.chia([1100, 480], a, 0.15, 1.3 - i * 0.15, { t: 'lowpass', q: 0.5, at: 0.012 }); for (let j = 0; j < 5; j++) k.chia(E(1900, 3300), a + 0.03 + j * 0.026, 0.016, E(0.25, 0.6), { q: 1.6, at: 0.002 }); }); [0.62, 0.78].forEach(a => { k.nota('triangle', [480, 290], a, 0.07, 0.42, { at: 0.004 }); k.chia(800, a, 0.04, 0.6, { q: 0.6, at: 0.003 }); }); return 0.87; },
  // PROVA: a caneta vermelha. l: [1 certo | 0 errado, …]. Visto é um risco curto e um comprido; xis são dois, com raiva
  caneta: (k, o) => { const l = (o.l || [1]).slice(0, 10), P = l.length > 2 ? 0.2 : 0.3; l.forEach((ok, i) => { const a = i * P, z = l.length > 2 ? 0.72 : 1, risco = (b, d, f, v) => { k.chia(f, a + b * z, d * z, v, { q: 1.5, e: [0.6, 1, 0.8] }); k.chia(5400, a + b * z, d * z, v * 0.35, { q: 0.8, e: [0.5, 1, 0.6] }); }; if (ok) { risco(0, 0.05, [2300, 1900], 0.8); risco(0.055, 0.15, [2000, 3700], 1); } else { risco(0, 0.085, [3300, 2100], 1.1); risco(0.125, 0.085, [3200, 2000], 1.2); } }); return l.length * P; },
  // CARRO: a maçaneta, a porta pesada, a fivela do cinto que responde; o motor velho pensa três vezes antes de pegar
  portacarro: k => { k.chia(2600, 0, 0.02, 0.6, { at: 0.002 }); k.nota('triangle', [900, 640], 0, 0.03, 0.4, { at: 0.002 }); k.chia([500, 900, 600], 0.06, 0.2, 0.25, { q: 0.8, e: [0.4, 1, 0.4] }); k.nota('triangle', [430, 120], 0.29, 0.17, 0.85, { at: 0.003 }); k.nota('triangle', [820, 520], 0.292, 0.06, 0.35, { at: 0.003 }); k.chia([1300, 500], 0.29, 0.1, 1.5, { t: 'lowpass', q: 0.6, at: 0.002 }); [0.36, 0.4].forEach(a => k.chia(3000, a, 0.016, 0.22, { q: 2, at: 0.002 })); return 0.47; },
  motor: k => {
    const f = k.filtro('bandpass', 760, 0.7), h = k.filtro('bandpass', 1050, 0.6); let t = 0; for (const n of [3, 3, 4]) { for (let i = 0; i < n; i++) { k.nota('sawtooth', [150, 205, 160], t, 0.115, 0.8, { e: [0.5, 1, 0.5], para: f }); k.chia(1500, t + 0.02, 0.07, 0.35, { q: 0.9, e: [0.6, 1, 0.4] }); t += 0.125; } t += 0.17; }
    const L = [], e = [], d = 1.35; for (let i = 0; i < 26; i++) { L.push((i < 5 ? 150 + i * 28 : 176 + (i % 2) * 14) * E(0.96, 1.04)); e.push(i < 5 ? 1 : (i % 2 ? 0.9 : 0.45) * (1 - Math.max(0, i - 18) / 9)); } k.nota('sawtooth', L, t - 0.1, d, 1, { e, para: h }); k.nota('square', L.map(x => x / 2), t - 0.1, d, 0.6, { e, para: f }); k.chia([900, 1700, 1000, 900], t - 0.1, d, 0.5, { q: 0.6, e: [1, 0.9, 0.5, 0.45, 0.4, 0.2] }); [0.5, 0.86].forEach(a => { k.nota('triangle', [330, 120], t + a, 0.09, 0.6, { at: 0.003 }); k.chia(1100, t + a, 0.05, 0.7, { q: 0.6, at: 0.002 }); }); return t - 0.1 + d;
  }
});
// medido em OfflineAudioContext, como os de sons15.js: tudo entre "tap" e "bad"
Object.assign(S15.GANHO, { carta: 0.1392, embaralha: 0.1011, tapa: 0.0877, apito: 0.0145, sino: 0.0185, moeda: 0.0294, relogio: 0.0952, agua: 0.0384, terra: 0.1443, caneta: 0.0442, portacarro: 0.0705, motor: 0.0352 });

// ======================================================================
// 2) ONDE TOCA
// ======================================================================
const toca = (n, o) => S15.toca(n, o), preso = el => () => !!el && el.isConnected, folha = q => { const s = $('sheet'); return s && s.classList.contains('on') ? document.querySelector('#sheetBody ' + q) : null; };
const RISCO = '.qz-r.an .qz-v, .qz-l .qz-v', certos = L => L.map(v => (v.getAttribute('aria-label') === 'certo' ? 1 : 0));
// a fotografia: o que, mudando, faz barulho
const foto = () => {
  const G = B.G, q = { G }; if (!G || UI().cur !== 'game') return q; const o = G.td && G.td.o, s = G.fj;
  q.td = o ? o.y * 10 + (o.c | 0) : 0; q.fj = s && s.e ? [s.y, s.e, s.v, s.en ? 1 : 0].join('|') : ''; q.kr = !!(G.kr && G.kr.r); const v = folha('.kr-gar'); q.pc = !!v; const z = document.querySelectorAll('#sheetBody .qz-f ' + RISCO.replace(', ', ', #sheetBody .qz-f ')); q.qz = z.length ? z[0] : null; q.qn = [...z]; q.bi = !!document.querySelector('.bj .bj-ini'); return q;
};
let A = null;
const depois = () => {
  if (S15.calado()) { A = null; return; } const n = foto(), a = A; A = n; if (!a || a.G !== n.G || !n.G || a.td == null || n.td == null) return; // só compara tela de jogo com tela de jogo
  if (n.td !== a.td && n.td > a.td) { const c = n.td % 10; if (c === 2) toca('apito', { n: 2, em2: 0.12 }); else if (c === 5) toca('apito', { n: 3, em2: 0.12 }); else if (c === 4) toca('apito', { n: 1, em2: 0.12 }); }
  if (a.bi && !n.bi) { const m = document.querySelector('.bj'); if (m) toca('embaralha', { vale: preso(m) }); }
  if (n.qz && n.qz !== a.qz) toca('caneta', { l: certos(n.qn), em2: 0.05 });
  if (n.kr && !a.kr) toca('motor', { em2: 0.35 }); else if (n.pc && !a.pc && !n.kr) toca('portacarro');
};
// a planta fala "good" depois de plantar, trocar de vaso ou enterrar: no lugar entra a terra
const troca = (k, n) => !!(k === 'good' && A && A.G === n.G && n.fj && n.fj !== A.fj && folha('.fj') && toca('terra', {}));

// as notas que os pacotes já tocavam: carta na mesa, embaralhar, a moeda da sorte. d: até quando o resto da mesma batida fica calado
let cala = null; const engole = f => !!cala && performance.now() < cala.t && cala.f.includes(f);
const nota = (f, d, tipo) => {
  if (engole(f)) return true; const so = (v, F) => { if (v) cala = { f: F, t: performance.now() + 60 }; return !!v; }, m = document.querySelector('.bj');
  if (m) {
    if (tipo === 'triangle' && d === 0.07 && (f === 150 || f === 180)) return so(toca('carta', { q: f === 150, vale: preso(m) }), [900, 1100]);
    if (tipo === 'triangle' && d === 0.03 && f === 700) return so(toca('embaralha', { vale: preso(m) }), [760, 820]);
    if ((d === 0.11 || d === 0.15) && [330, 440, 196, 262].includes(f) && !(cala && cala.tp && performance.now() < cala.tp)) { toca('tapa', { vale: preso(m) }); cala = { f: [], t: 0, tp: performance.now() + 250 }; } // o pedido de truco continua; a mão na mesa vem junto
    return false;
  }
  return UI().cur === 'lk' && tipo === 'sine' && f === 659 && d === 0.08 ? so(toca('moeda', {}), [880, 1175]) : false;
};
// ÁGUA: dura o quanto o dedo segurar. O fio desenhado aparece e some: é ele que manda
const rega = () => {
  const p = document.querySelector('#sheetBody .fj-pi'); if (!p || p._s16) return; p._s16 = 1; let v = null;
  new MutationObserver(() => { const on = p.getAttribute('opacity') !== '0' && p.isConnected; if (on && !v) v = toca('agua', { vale: preso(p) }); else if (!on && v) { S15.para(v, 0.09); v = null; } }).observe(p, { attributes: true, attributeFilter: ['opacity'] });
};
for (const e of ['pointerdown', 'keydown']) document.addEventListener(e, () => seguro(rega), { capture: true, passive: true });

B.quando(() => seguro(() => {
  const s0 = B.sfx; B.sfx = function (k) { if (S15.calado()) { A = null; return s0.apply(this, arguments); } const n = seguro(foto), foi = n && seguro(() => troca(k, n)); if (n) { if (!A || A.G !== n.G || foi) A = n; else { A.bi = n.bi; A.pc = A.pc && n.pc; } } ST(() => seguro(depois), 0); ST(() => seguro(depois), 180); if (!foi) return s0.apply(this, arguments); };
  const t0 = B.som.tone; B.som.tone = function (f, d, tipo) { if (!S15.calado() && seguro(() => nota(f, d, tipo))) return; return t0.apply(this, arguments); };
  // telas cheias que nascem penduradas no corpo da página
  new MutationObserver(L => { for (const m of L) for (const e of m.addedNodes) { const c = e.classList; if (!c) continue; if (c.contains('bc-tela')) seguro(() => toca('sino', { vale: preso(e) })); else if (c.contains('ud-tela')) { const r = e.querySelector('.ud-rel'); if (r) new MutationObserver(() => seguro(() => toca('relogio', { vale: preso(e) }))).observe(r, { attributes: true, attributeFilter: ['aria-label'] }); } } }).observe(document.body, { childList: true });
}));
S15._16 = { foto, nota }; // para as provas
})();
