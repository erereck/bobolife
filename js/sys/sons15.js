/* BoboLife — os sons dos pacotes da versão 15 (circo, palco, televisão, álbum, ateliê, gambiarras, aventuras, ET, casa, poder, país, boato, despedida).
   Tudo sintetizado na hora, sem arquivo, no mesmo motor e no mesmo volume dos toques (B.som, js/sys/conforto.js). Carregar antes de ese.js.
   Nenhum pacote sabe que este arquivo existe. A campainha é o próprio B.sfx: a cada toque, S15 fotografa o que interessa na vida e na tela, e o que
   mudou toca. O "E se?" e o passado das vidas prontas trocam B.sfx por nada e ligam mudo/vivendo: aqui também não toca nada.
   Sorteio próprio: Math.random é da vida de quem joga, e um som não pode mudar uma vida.
   Som novo: uma receita em RC (devolve quantos segundos dura), o volume em GANHO (medido, para ficar do tamanho dos outros) e uma linha em depois(). */
'use strict';
(function () {
const B = window.B;
if (!B || !B.quando || typeof document === 'undefined' || !document.head || typeof document.addEventListener !== 'function' || !B.som) return;
const S15 = B.sys.sons15 = {}, ST = window.setTimeout.bind(window), SI = window.setInterval.bind(window), $ = id => document.getElementById(id), UI = () => B.ui;
let sem = (Date.now() ^ 0x5bd1e995) >>> 0;
const R = () => { sem = (sem + 0x6D2B79F5) | 0; let t = Math.imul(sem ^ (sem >>> 15), 1 | sem); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const E = (a, b) => a + R() * (b - a);
S15.semente = n => { sem = n >>> 0; };

// ======================================================================
// 1) O INSTRUMENTO: k.nota (som com altura), k.chia (ruído filtrado), k.gente (boca). Tempo em segundos a partir do começo do som.
//    Todo volume sai do zero e volta ao zero: é isso que evita o estalo.
// ======================================================================
const chiados = typeof WeakMap === 'function' ? new WeakMap() : null;
const chiado = ac => { let b = chiados && chiados.get(ac); if (!b) { const n = Math.round(ac.sampleRate * 1.7); b = ac.createBuffer(1, n, ac.sampleRate); const y = b.getChannelData(0); for (let i = 0; i < n; i++) y[i] = R() * 2 - 1; if (chiados) chiados.set(ac, b); } return b; };
const kit = S15.kit = (ac, saida, t0) => {
  const k = { fontes: [], ac, saida };
  const liga = (s, a, d) => { s.start(t0 + a, s.buffer && s.loop ? R() * 1.5 : 0); s.stop(t0 + a + d); k.fontes.push(s); return s; };
  // curva: [v0, v1, …] espalhados por igual entre a e a+d
  const curva = k.curva = (p, L, a, d, exp) => { if (!Array.isArray(L)) { p.setValueAtTime(L, t0 + a); return; } p.setValueAtTime(L[0], t0 + a); for (let i = 1; i < L.length; i++) p[exp ? 'exponentialRampToValueAtTime' : 'linearRampToValueAtTime'](L[i], t0 + a + d * i / (L.length - 1)); };
  const g = k.g = (v, para) => { const x = ac.createGain(); x.gain.value = v; x.connect(para || saida); return x; };
  k.filtro = (tipo, f, q, para, a = 0, d = 1) => { const x = ac.createBiquadFilter(); x.type = tipo; x.Q.value = q; curva(x.frequency, f, a, d, true); x.connect(para || saida); return x; };
  // volume de uma nota: e = curva própria; senão, batida (sobe em at, some sozinha)
  const vol = (v, a, d, o) => { const x = ac.createGain(), p = x.gain, at = o.at || 0.004; if (o.e) curva(p, [0].concat(o.e.map(z => z * v), 0), a, d); else { p.setValueAtTime(0, t0 + a); p.linearRampToValueAtTime(v, t0 + a + at); p.exponentialRampToValueAtTime(v * 0.002, t0 + a + d - 0.008); p.linearRampToValueAtTime(0, t0 + a + d); } x.connect(o.para || saida); return x; };
  k.nota = (tipo, f, a, d, v, o = {}) => { const s = ac.createOscillator(); s.type = tipo; curva(s.frequency, f, a, d, true); s.connect(vol(v, a, d, o)); if (o.vib) { const l = ac.createOscillator(); l.frequency.value = o.vib[0]; const p = ac.createGain(); p.gain.value = o.vib[1]; l.connect(p); p.connect(s.frequency); liga(l, a, d + 0.01); } return liga(s, a, d + 0.01); };
  k.chia = (f, a, d, v, o = {}) => { const s = ac.createBufferSource(); s.buffer = chiado(ac); s.loop = true; s.connect(k.filtro(o.t || 'bandpass', f, o.q == null ? 0.8 : o.q, vol(v, a, d, o), a, d)); return liga(s, a, d + 0.01); };
  // madeira batendo
  k.toc = (a, v, f = 420) => { k.nota('triangle', [f, f * 0.66], a, 0.075, v); k.chia(2300, a, 0.022, v * 0.7, { at: 0.002 }); };
  // uma boca: o que entra sai com cara de vogal
  k.boca = (F, v) => { const x = ac.createGain(); x.gain.value = v; F.forEach(([f, q, z]) => { const p = g(z); x.connect(k.filtro('bandpass', f, q, p)); }); return x; };
  k.liga = liga; return k;
};
const VOGAL = { a: [[760, 5, 1], [1280, 7, 0.6], [2700, 8, 0.18]], o: [[470, 5, 1], [860, 7, 0.55], [2500, 9, 0.06]], i: [[390, 5, 0.6], [2250, 9, 1.3], [3000, 9, 0.5]] };
// uma pessoa rindo: n sílabas "ha", cinco por segundo, a voz cai um pouco em cada uma, e o sopro vem na frente
const ri = (k, para, f, a, n, v) => {
  const p = E(0.165, 0.205), d = n * p + 0.06, s = [], h = []; let t = a; const o = k.ac.createOscillator(); o.type = 'sawtooth'; const x = k.ac.createGain(); x.connect(para); o.connect(x); k.curva(x.gain, 0, a, 0); k.curva(o.frequency, f, a, 0);
  for (let i = 0; i < n; i++) { const c = 1 - 0.55 * i / n, z = f * (1.16 - 0.24 * i / n) * E(0.97, 1.04); k.curva(o.frequency, [z * 1.12, z * 0.9], t + 0.02, 0.1, true); k.curva(x.gain, [0, v * c, v * c * 0.7, 0], t + 0.022, 0.1); k.chia(1500, t, 0.06, v * c * 0.5, { q: 0.7, at: 0.02, para }); s.push(z); h.push(c); t += p * E(0.94, 1.08); }
  k.liga(o, a, t - a + 0.02); return t - a + 0.02;
};
// palmas: cada par de mãos tem o seu som e o seu ritmo; a conta sai pronta, numa fonte só
const palmas = (k, a, d, n, v, junto) => {
  const SR = 24000, N = Math.round(d * SR), b = k.ac.createBuffer(1, N, SR), y = b.getChannelData(0);
  for (let m = 0; m < n; m++) { const f = E(850, 2100) * Math.PI * 2 / SR, dec = E(0.0045, 0.009) * SR, p = E(0.19, 0.27), z = E(0.5, 1); let t = junto ? E(0, 0.02) : E(0, 0.35); while (t < d - 0.06) { const i0 = Math.floor(t * SR), q = z * E(0.7, 1) * (junto ? 1 : Math.min(1, 0.35 + t * 3) * Math.min(1, (d - t) / (d * 0.45))); for (let i = 0; i < dec * 5 && i0 + i < N; i++) y[i0 + i] += q * Math.min(1, i / 14) * Math.exp(-i / dec) * ((R() * 2 - 1) * 0.75 + Math.sin(f * i) * 0.45); t += p * E(0.9, 1.12); } }
  const c = 1 / Math.sqrt(Math.max(1, n * 0.6)); for (let i = 0; i < N; i++) y[i] *= c * Math.min(1, (N - i) / 700);
  const s = k.ac.createBufferSource(); s.buffer = b; s.connect(k.filtro('highpass', 480, 0.6, k.g(v))); k.liga(s, a, d); return a + d;
};
const onda = (k, a, d, v, f = 1) => { k.chia([320 * f, 700 * f, 2300 * f, 1300 * f, 520 * f], a, d, v, { t: 'lowpass', q: 0.4, e: [0.12, 0.4, 1, 0.62, 0.3, 0.1] }); k.chia(4200, a + d * 0.42, d * 0.5, v * 0.22, { q: 0.5, e: [1, 0.6, 0.25, 0.08] }); };

// ======================================================================
// 2) AS RECEITAS
// ======================================================================
const RC = S15.RC = {
  // CIRCO: a caixa rufa e cresce; se ninguém pula, o braço do baterista cansa
  rufo: (k, o) => {
    const d = o.d || 5.6, x = k.g(0), p = k.g(0.5, x); k.curva(x.gain, 0, 0, 0); k.curva(x.gain, [0, 0.3], 0, 0.08); k.curva(x.gain, [0.3, 0.42, 0.62, 0.85, 1], 0.08, d * 0.55); k.curva(x.gain, [1, 0.85, 0.4, 0], d * 0.55 + 0.08, d * 0.45 - 0.08);
    const l = k.ac.createOscillator(), lg = k.ac.createGain(); l.type = 'sawtooth'; k.curva(l.frequency, [19, 22, 21, 23, 20], 0, d); lg.gain.value = -0.5; l.connect(lg); lg.connect(p.gain); k.liga(l, 0, d);
    k.chia(2000, 0, d, 1, { q: 0.55, e: [1, 1, 1], para: p }); k.nota('triangle', 236, 0, d, 0.13, { e: [1, 1, 1], para: p }); return d;
  },
  prato: k => { k.chia(6200, 0, 0.95, 1, { t: 'highpass', q: 0.4 }); k.chia(3600, 0, 0.32, 0.8, { q: 0.9 }); k.nota('triangle', [165, 90], 0, 0.14, 0.5); return 0.95; },
  rede: k => { k.nota('triangle', [170, 380, 210, 340, 215, 300, 220, 262], 0, 0.8, 1, { at: 0.012 }); k.nota('triangle', [340, 760, 420, 680, 430, 600, 440, 524], 0, 0.75, 0.75, { at: 0.012 }); return 0.8; },
  // PLATEIA: n 0 silêncio com grilo · 1 um riso amarelo · 2 pequena · 3 média · 4 a casa vem abaixo · so: uma pessoa só na plateia
  riso: (k, o) => {
    const n = o.n | 0, A = k.boca(VOGAL.a, 1), O = k.boca(VOGAL.a.map(([f, q, z]) => [f * 1.17, q, z]), 1); let d = 0;
    if (n <= 0) return RC.grilo(k, { em: 0.45 });
    const Q = o.so ? [n > 2 ? 7 : 4] : [[], [3], [3, 5], [4, 6, 5, 7, 5], [6, 8, 7, 9, 6, 8, 7, 5]][n]; Q.forEach((s, i) => { const m = i % 2 !== (n & 1), f = m ? E(205, 285) : E(112, 168); d = Math.max(d, (i ? E(0.02, 0.13 * Q.length ** 0.5) : 0) + ri(k, m ? O : A, f, i ? E(0.02, 0.26) : 0, s, (o.so ? 1 : [0, 0.9, 1.35, 1.9, 2.6][n]) / Math.sqrt(Q.length)) + 0.2); });
    if (n === 1) k.chia(1300, 0.95, 0.12, 0.22, { q: 1.2, at: 0.02 }); if (n > 3 && !o.so) d = Math.max(d, palmas(k, 0.55, 1.75, 12, 0.75));
    return Math.max(d, n === 1 ? 1.08 : 0);
  },
  grilo: (k, o) => { let t = o.em || 0; for (let i = 0; i < 3; i++) { for (let j = 0; j < 3; j++) k.nota('sine', [4250, 4480], t + j * 0.034, 0.024, 1, { e: [1, 1] }); t += i ? 0.36 : 0.5; } return t; },
  palmas: (k, o) => palmas(k, 0, [0.9, 0.9, 1.5, 2.5][o.n || 2], [1, 4, 11, 15][o.n || 2], 1, false),
  soum: k => palmas(k, 0, 0.85, 1, 1, true),
  coro: (k, o) => { const d = 0.95, b = k.boca(VOGAL[o.v] || VOGAL.o, 1), c = o.v === 'a' ? [1.1, 1.02, 0.86, 0.74] : [0.88, 1.08, 1.12, 0.98]; [118, 149, 212, 251].forEach(f => { const z = f * E(0.96, 1.05); k.nota('sawtooth', c.map(q => q * z), E(0, 0.07), d - 0.08, 0.4, { e: [0.8, 1, 0.8, 0.35], para: b }); }); return d; },
  tosse: k => { const b = k.boca(VOGAL.a, 1); [0, 0.24].forEach((a, i) => { k.chia(900, a, 0.15, 1 - i * 0.3, { q: 0.5, at: 0.006, para: b }); k.nota('sawtooth', [190, 120], a, 0.11, 0.5, { at: 0.008, para: b }); }); return 0.41; },
  assobio: k => { k.nota('sine', [900, 2100, 2200], 0, 0.3, 1, { e: [1, 1, 0.8] }); k.nota('sine', [2200, 2300, 1100], 0.36, 0.3, 1, { e: [1, 0.9, 0.5] }); return 0.68; },
  // TELEVISÃO: o carimbo está no ar (1,05 s na tela): dois corações e duas cordas que não combinam
  suspense: k => { const d = 1.02; [[0, 1], [0.19, 0.7], [0.54, 1], [0.73, 0.75]].forEach(([a, v]) => { k.nota('sine', [150, 72], a, 0.17, v * 0.62, { at: 0.006 }); k.nota('triangle', [430, 210], a, 0.1, v * 0.42); }); const f = k.filtro('lowpass', [700, 2200], 0.7, null, 0, d), t = k.g(0.6, f), l = k.ac.createOscillator(), p = k.ac.createGain(); k.curva(l.frequency, [7, 13], 0, d); p.gain.value = 0.4; l.connect(p); p.connect(t.gain); k.liga(l, 0, d); [311.1, 329.6, 622.3].forEach((h, i) => k.nota('sawtooth', [h, h * 1.012], 0, d, i > 1 ? 0.26 : 0.36, { e: [0.15, 0.35, 0.6, 1, 0.9], para: t })); return d; },
  moedas: k => { for (let i = 0; i < 6; i++) { const a = i * 0.13 + E(0, 0.05), f = E(2100, 2900); k.nota('sine', f, a, 0.22, 0.7); k.nota('sine', f * 1.51, a, 0.12, 0.35); } return 1.05; },
  gaveta: k => { k.chia([700, 1500], 0, 0.24, 0.9, { q: 0.7, e: [0.6, 0.8, 1] }); k.toc(0.24, 0.9, 390); return 0.33; },
  // ÁLBUM: papel metalizado rasga aos trancos; no bafo, a mão desce e as figurinhas viram
  rasgo: k => { let t = 0; while (t < 0.3) { const d = E(0.022, 0.05); k.chia(E(2600, 3400) + t * 7000, t, d, E(0.4, 1), { q: 0.6, at: 0.003 }); t += d * E(0.45, 0.8); } k.chia(5200, 0.31, 0.07, 0.8, { q: 0.7, at: 0.003 }); return 0.38; },
  bafo: (k, o) => { k.chia(1250, 0, 0.075, 1.9, { q: 0.5, at: 0.002 }); k.nota('triangle', [390, 180], 0, 0.08, 0.6, { at: 0.003 }); const n = o.n > 1 ? 5 : 2; for (let i = 0; i < n; i++) k.chia(E(2700, 3900), 0.09 + i * 0.045, 0.03, 0.5 - i * 0.06, { q: 1.4, at: 0.003 }); return 0.12 + n * 0.045; },
  vento: k => { k.chia([420, 1300, 480], 0, 0.3, 1, { q: 1.3, e: [0.5, 1, 0.4] }); return 0.3; },
  // ATELIÊ: três marteladas, o plim, e o quadro que escorrega um dedo para o lado
  quadro: k => { [0, 0.17, 0.34].forEach((a, i) => k.toc(a, 0.8 + i * 0.1, 520 + i * 30)); [[1318.5, 1], [1975.5, 0.45], [2637, 0.3]].forEach(([f, v]) => k.nota('sine', f, 0.56, 0.75, v * 0.8)); k.nota('sawtooth', [330, 410, 350], 1.02, 0.13, 0.16, { e: [1, 0.7, 0.9], para: k.filtro('bandpass', 1500, 5) }); return 1.31; },
  // BANCADA: a coisa pega no tranco; ou funciona, ou não
  gambiarra: (k, o) => {
    let t = 0; const n = o.mal ? 5 : 7; for (let i = 0; i < n; i++) { k.nota('square', [150 + i * 9, 92 + i * 7], t, 0.085, 0.42, { para: k.filtro('lowpass', 1300, 0.6) }); k.chia(900 + i * 90, t, 0.06, 0.4, { q: 0.8 }); t += 0.17 - i * 0.013; }
    if (!o.mal) { t += 0.04; k.nota('sine', 1046.5, t, 0.55, 0.62); k.nota('sine', 2093, t, 0.3, 0.2); k.nota('sine', 1568, t + 0.1, 0.6, 0.5); return t + 0.7; }
    t += 0.05; k.chia([3600, 1500, 420], t, 0.7, 2, { t: 'lowpass', q: 0.5, at: 0.003 }); k.nota('triangle', [330, 90], t, 0.28, 0.65, { at: 0.004 }); [0.55, 0.72, 0.82].forEach((a, i) => k.nota('triangle', [1900 - i * 160, 1750 - i * 160], t + a, 0.1, 0.24 - i * 0.05)); return t + 0.92;
  },
  // AVENTURAS
  mar: (k, o) => { onda(k, 0, 2.3, 1); onda(k, 1.55, 2.35, 0.72, 0.85); if (o.g) [2.05, 2.32].forEach(a => k.nota('triangle', [1500, 2050, 1350], a, 0.2, 0.09, { e: [1, 0.9, 0.5] })); return 3.9; },
  tempo: k => { onda(k, 0, 1.9, 1, 1.25); onda(k, 1.2, 2.2, 1, 1.1); k.chia([1400, 420, 260], 0.7, 1.9, 1.5, { t: 'lowpass', q: 0.6, e: [1, 0.45, 0.8, 0.4, 0.5, 0.2, 0.1] }); return 3.4; },
  trem: (k, o) => { const P = 0.56, n = 5; for (let i = 0; i < n; i++) [0, 0.135].forEach((a, j) => { const v = (i > 2 ? 1.3 - (i - 2) * 0.33 : 1.3) * (j ? 0.75 : 1); k.chia(1250, i * P + a, 0.09, 1.9 * v, { q: 0.9, at: 0.003 }); k.nota('triangle', [360, 200], i * P + a, 0.1, 0.42 * v); }); if (o.ap) [[0.5, 0.26], [0.88, 0.85]].forEach(([a, d]) => { [587, 740, 880].forEach(f => k.nota('triangle', [f * 0.93, f, f, f * 0.97], a, d, 0.2, { e: [1, 1, 0.9, 0.7] })); k.chia(2600, a, d, 0.12, { q: 0.8, e: [1, 0.8, 0.6] }); }); return n * P; },
  balao: k => { [[0, 1.25, 1], [1.75, 0.65, 0.75]].forEach(([a, d, v]) => { k.chia([380, 1000, 1150, 900, 420], a, d, v, { t: 'lowpass', q: 0.5, e: [0.7, 1, 0.95, 0.8, 0.3] }); k.chia(2700, a, d, v * 0.3, { q: 0.6, e: [1, 0.9, 0.8, 0.2] }); }); k.chia([600, 900, 600], 1.1, 1.4, 0.12, { q: 1.5, e: [0.6, 1, 0.5] }); return 2.5; },
  gota: k => { [0, 0.62, 1.35].forEach((a, i) => { const f = [980, 1240, 860][i] * E(0.96, 1.04); [1, 0.4, 0.17].forEach((v, j) => k.nota('sine', [f, f * 1.75], a + j * 0.17, 0.075, v, { at: 0.005 })); }); return 1.8; },
  // ET: o alarme do disfarce, uí-uó; quando cai tudo, a pilha acaba no meio
  sirene: (k, o) => { const n = o.l ? 4 : 2, c = 0.27, L = [], f = k.filtro('lowpass', 2600, 0.6); for (let i = 0; i < n; i++) L.push(640, 1080); L.push(640); const e = L.map(() => 1), d = n * c; k.nota('triangle', L, 0, d, 0.75, { e }); k.nota('square', L.map(x => x * 1.006), 0, d, 0.2, { e, para: f }); if (!o.l) return d; k.nota('triangle', [640, 820, 300, 340, 120], d, 0.75, 0.75, { e: [1, 0.9, 0.8, 0.6, 0.3], vib: [9, 22] }); return d + 0.75; },
  nave: k => { k.nota('sine', [1700, 1350, 900, 560, 420], 0, 1.15, 0.8, { e: [0.4, 0.9, 1, 0.9, 0.4], vib: [6.5, 26] }); k.nota('triangle', [1275, 1010, 675, 420, 315], 0, 1.15, 0.28, { e: [0.4, 0.9, 1, 0.9, 0.4], vib: [6.1, 18] }); [1.24, 1.36].forEach(a => k.nota('triangle', 1245, a, 0.08, 0.5)); return 1.45; },
  // CASA: a dobradiça envelhece junto (i de 0 a 1): cada vez mais comprida, mais grossa e com mais opinião
  porta: (k, o) => { const i = Math.max(0, Math.min(1, o.i || 0)), d = 0.32 + 0.85 * i, n = Math.round(4 + 8 * i), f = [], e = []; for (let j = 0; j < n; j++) { f.push((235 - 95 * i) * E(0.72, 1.35) * (1 + 0.35 * j / n)); e.push(E(0.35, 1)); } const b = k.boca([[690 - 90 * i, 6, 0.8], [1420 - 180 * i, 8, 1], [2550, 9, 0.7]], 1); k.nota('sawtooth', f, 0, d, 1, { e, para: b }); k.chia(1900, 0, d, 0.12, { q: 3, e }); k.toc(d + 0.03, 0.22, 300 - 70 * i); return d + 0.11; },
  // PODER: a harpa de quem recebeu um dom, e o ar saindo dele · v: a virada, a única vez em que não esvazia · u: usou
  poder: (k, o) => {
    const H = [523.3, 587.3, 659.3, 784, 880, 1046.5, 1174.7, 1318.5, 1568], n = o.u ? 5 : 9; let t = 0; for (let i = 0; i < n; i++) { k.nota('triangle', H[i + (o.u ? 4 : 0)], t, 0.4, 0.42); t += 0.055; }
    if (o.u) return t + 0.35; [2093, 2637, 3136].forEach((f, i) => k.nota('sine', f, t + i * 0.05, 0.6, 0.13, { vib: [7, 14] })); if (o.v) { [523.3, 659.3, 784, 1046.5].forEach(f => k.nota('triangle', f, t + 0.12, 1.1, 0.3, { at: 0.02 })); return t + 1.24; }
    k.nota('sine', [1250, 900, 480, 250], t + 0.42, 0.5, 0.5, { e: [0.8, 1, 0.8, 0.4], vib: [11, 24] }); k.toc(t + 0.97, 0.5, 260); return t + 1.06;
  },
  // PAÍS: carimbo na mesa; martelo de quem encerra o assunto
  carimbo: k => { k.chia(1500, 0, 0.05, 0.12, { q: 1, e: [0.6, 1] }); k.nota('sine', [210, 90], 0.07, 0.13, 0.6, { at: 0.003 }); k.nota('triangle', [470, 260], 0.07, 0.1, 0.75, { at: 0.003 }); k.chia(1700, 0.07, 0.055, 1.7, { q: 0.6, at: 0.002 }); k.chia(2600, 0.24, 0.05, 0.13, { q: 1, at: 0.012 }); return 0.3; },
  martelo: k => { k.toc(0, 0.85, 640); k.toc(0.2, 1, 590); k.nota('sine', [240, 170], 0.2, 0.16, 0.3); return 0.37; },
  // BOATO: uma pessoa cochicha para a outra, e a história sobe de tom a cada boca
  cochicho: (k, o) => { const n = Math.max(1, Math.min(5, o.n || 3)); let t = 0; for (let p = 0; p < n; p++) { const r = Math.pow(1.13, p), s = 3 + Math.floor(R() * 2), v = 0.72 + 0.28 * p / n; for (let i = 0; i < s; i++) { const f = r * E(0.86, 1.16); k.chia(980 * f, t, 0.085, v, { q: 3, e: [1, 0.8, 0.5] }); k.chia(2300 * f, t, 0.075, v * 0.55, { q: 4, e: [1, 0.7, 0.3] }); k.nota('triangle', 262 * r * E(0.97, 1.03), t, 0.08, v * 0.16, { e: [1, 0.8] }); t += E(0.085, 0.105); } t += 0.1; } return t; },
  // DESPEDIDA: o trinco e a folha virando; f: fechando
  portinha: (k, o) => { const m = 1 + ((o.n || 0) % 5) * 0.045; if (o.f) { k.chia([1300, 600], 0, 0.13, 0.35, { q: 0.8, e: [0.5, 1, 0.5] }); k.toc(0.12, 0.8, 430 * m); return 0.2; } k.nota('triangle', [980 * m, 760 * m], 0, 0.035, 0.42, { at: 0.002 }); k.chia(3000, 0, 0.018, 0.4, { at: 0.002 }); k.chia([600, 1500 * m, 900], 0.045, 0.2, 0.7, { q: 0.9, e: [0.5, 1, 0.45] }); k.toc(0.23, 0.65, 500 * m); return 0.31; }
};
// medido em OfflineAudioContext contra B.sfx (100 ms mais fortes, com o peso do ouvido): tudo entre "tap" e "bad"
const GANHO = S15.GANHO = { rufo: 0.0508, prato: 0.0183, rede: 0.0294, riso: 0.0835, grilo: 0.0148, palmas: 0.112, soum: 0.103, coro: 0.1057, tosse: 0.3398, assobio: 0.0128, suspense: 0.0549, moedas: 0.0332, gaveta: 0.0574, rasgo: 0.0784, bafo: 0.0783, vento: 0.0706, quadro: 0.0267, gambiarra: 0.027, mar: 0.0369, tempo: 0.0332, trem: 0.0444, balao: 0.051, gota: 0.0429, sirene: 0.0238, nave: 0.022, porta: 0.09, poder: 0.0383, carimbo: 0.0721, martelo: 0.0851, cochicho: 0.0743, portinha: 0.0723, traco: 0.03 };

// ======================================================================
// 3) TOCAR E CALAR
// ======================================================================
const VOLS = [0, 0.5, 1, 2], vozes = S15.vozes = new Set(); let vigia = 0, gesto = false, risco = null;
const on = id => { const e = $(id); return !!e && e.classList.contains('on'); };
const longe = () => !!(B.sys.ese && B.sys.ese.mudo) || !!(B.sys.modos && B.sys.modos.vivendo); // não é a vida de quem joga: é a do "E se?", ou a que se adianta sozinha
const calado = S15.calado = () => !B.som || !B.som.nivel() || document.hidden || longe();
const treme = p => { try { if (B.meta.settings.vibrate && navigator.vibrate) navigator.vibrate(p); } catch (e) { } };
// o som é da tela em que nasceu: saiu dela, acabou
const daqui = () => { const c = UI().cur, f = on('sheet'), m = on('mini'), t = document.querySelector('.tw-tela,.xp-tela,.dzt'); return () => UI().cur === c && (!f || on('sheet')) && (!m || on('mini')) && (!t || (t.isConnected && !t.classList.contains('xp-sai'))); };
const solta = v => { vozes.delete(v); try { v.g.disconnect(); } catch (e) { } v.f.forEach(s => { try { s.stop(); } catch (e) { } }); };
const para = S15.para = (v, seg = 0.06) => { if (!v || !vozes.has(v) || v.fim < 0) return; const p = v.g.gain, t = v.ac.currentTime; try { p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(0, t + seg); } catch (e) { } v.fim = -1; ST(() => solta(v), seg * 1000 + 60); };
const mudos = S15.mudos = () => { [...vozes].forEach(solta); risco = null; };
const ronda = () => { const t = performance.now(), q = calado(); for (const v of [...vozes]) { if (v.fim < 0) continue; if (q || !v.vale()) para(v); else if (t > v.fim) solta(v); else if (v.passo) v.passo(t); } if (!vozes.size) { clearInterval(vigia); vigia = 0; } };
const voz = (nome, o) => {
  if (!gesto || vozes.size > 9 || calado()) return null; const ac = B.som.contexto(); if (!ac) return null;
  const g = ac.createGain(); g.gain.value = VOLS[B.som.nivel()] * (GANHO[nome] || 0.05) * (o.v2 || 1); g.connect(ac.destination);
  const v = { nome, g, ac, f: [], fim: 0, vale: o.vale || daqui() }; vozes.add(v); if (!vigia) vigia = SI(ronda, 110); return v;
};
const toca = S15.toca = (nome, o = {}) => {
  try { const v = voz(nome, o); if (!v) return null; const em = o.em2 || 0, k = kit(v.ac, v.g, v.ac.currentTime + 0.012 + em), d = RC[nome](k, o); v.f = k.fontes; v.fim = performance.now() + (d + em) * 1000 + 180; S15.ult = nome; return v; } catch (e) { console.warn('sons15', nome, e && e.message); return null; }
};
for (const e of ['pointerdown', 'keydown', 'touchend']) document.addEventListener(e, () => { gesto = true; }, { capture: true, passive: true, once: true });
document.addEventListener('visibilitychange', () => { if (document.hidden) mudos(); }); window.addEventListener('pagehide', mudos);

// O TRAÇO: o único som que dura o quanto o dedo quiser. Giz raspa, pincel alisa; dedo parado não faz barulho
const comeca = e => {
  const c = e.target && e.target.closest && e.target.closest('.dzt-f canvas'); if (!c || risco || (e.pointerType === 'mouse' && e.button)) return;
  const giz = !!c.closest('.dzt.g'), v = voz('traco', {}); if (!v) return; const p = S15.traco(v.ac, v.g, v.ac.currentTime, giz); v.f = p.fontes; v.fim = Infinity;
  let x = e.clientX, y = e.clientY, t = performance.now(); const id = e.pointerId;
  const anda = q => { if (q.pointerId !== id) return; const n = performance.now(), d = Math.hypot(q.clientX - x, q.clientY - y) / Math.max(4, n - t); x = q.clientX; y = q.clientY; t = n; p.forca(Math.min(1, d / 0.9), v.ac.currentTime); };
  const fim = q => { if (q && q.pointerId !== id) return; risco = null; for (const k of ['pointermove', 'pointerup', 'pointercancel']) document.removeEventListener(k, k === 'pointermove' ? anda : fim, true); para(v, 0.05); };
  v.passo = n => { if (n - t > 100) p.forca(0, v.ac.currentTime); if (!c.isConnected) fim(); }; risco = v;
  document.addEventListener('pointermove', anda, { capture: true, passive: true }); document.addEventListener('pointerup', fim, true); document.addEventListener('pointercancel', fim, true);
};
S15.traco = (ac, saida, t0, giz) => {
  const g = ac.createGain(), s = ac.createBufferSource(), f = ac.createBiquadFilter(), gr = ac.createGain(), l = ac.createBufferSource(), lf = ac.createBiquadFilter(), lg = ac.createGain();
  g.gain.setValueAtTime(0, t0); s.buffer = l.buffer = chiado(ac); s.loop = l.loop = true; f.type = 'bandpass'; f.frequency.value = giz ? 2700 : 1050; f.Q.value = giz ? 0.8 : 0.6; gr.gain.value = giz ? 0.6 : 0.9; lf.type = 'lowpass'; lf.frequency.value = giz ? 70 : 18; lg.gain.value = giz ? 9 : 5; // o grão do papel
  s.connect(f); f.connect(gr); gr.connect(g); l.connect(lf); lf.connect(lg); lg.connect(gr.gain); g.connect(saida); s.start(t0, R()); l.start(t0, R());
  return { fontes: [s, l], forca: (v, t) => { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(v ? 0.25 + 0.75 * v : 0, t, v ? 0.025 : 0.04); } };
};
document.addEventListener('pointerdown', comeca, { capture: true, passive: true });

// ======================================================================
// 4) ONDE TOCA
// ======================================================================
const seguro = f => { try { return f(); } catch (e) { console.warn('sons15', e && e.message); return null; } };
let A = null; // a última fotografia
const foto = () => {
  const G = B.G, c = UI().cur, q = { G, c }; if (c === 'et') q.et = !!(B.sys.et && B.sys.et.cur && B.sys.et.cur());
  if (c === 'death') { const p = document.querySelector('.dpt[aria-expanded="true"]'); q.pt = p ? p.dataset.porta : ''; }
  if (!G || c !== 'game') return q; const h = G.hu && G.hu.o, m = G.mn;
  if (h) { q.huR = h.f === 'r' && h.R ? h.R[h.i] : null; q.huF = h.f === 'f' ? h : null; q.huX = h.f === 'y' ? h.x : null; q.so = h.a === 'um'; }
  q.dz = G.dz && G.dz.ob ? G.dz.ob.filter(o => o.on === 'p').map(o => o.i) : []; q.iv = G.iv && G.iv.m && G.iv.m.t; q.sp = G.sp && G.sp.y ? G.sp.n : null; if (m && m.L) { q.mn = m.r + m.L.length * 1000; q.cb = m.v && m.v[m.v.length - 1]; }
  if (on('sheet')) { const b = document.querySelector('#sheetBody .bt-c'); if (b) { q.bt = b.textContent.slice(0, 90); q.btN = document.querySelectorAll('#sheetBody .bt-p').length - 1; } }
  return q;
};
const MAL = /Foram-se|uma mordida\. |alagada|Não combinaram|foi empurrad|no refrão\.$|em cinco\.$|queimou a l|Encolheu|deu ré|acabar a pilha|da mesa e da coz|não resistiu|se mudou|toalha de renda|acorde era|quintal do viz|no telhado|boiaram|que desce até|cabo de vass|outra rua\.$|Comeu o|Morde vis|pão mordeu|trincou|no segundo\.$|no pescoço|galo na testa|na testa\.$/; // os testes que acabam mal, pelo texto
// troca o toque comum pelo som da cena; devolve true quando trocou
const troca = (k, n) => {
  if (A && A.G === n.G) {
    if (n.huR && n.huR !== A.huR) return !!toca('riso', { n: n.huR.n, so: n.so });
    if (k === 'pop' && n.iv && n.iv !== A.iv) { const mal = MAL.test(n.iv.x || ''); if (mal) treme([20, 30, 60]); return !!toca('gambiarra', { mal }); }
  }
  if (k === 'bad' && n.c === 'et') return !!toca('sirene', { l: (B.sys.et.cur() || {}).f === 'fim' });
  if ((k === 'tap' || k === 'bad') && on('mini')) { const a = $('kpAn'), p = a && /\bp([012])\b/.exec(a.className); if (p) return !!toca(p[1] === '0' ? 'vento' : 'bafo', { n: +p[1] }); }
  return false;
};
const depois = () => {
  if (longe()) return;
  const n = foto(), a = A; A = n;
  if (a && a.G === n.G && a.c === n.c && n.G) {
    if (n.huF && n.huF !== a.huF) toca('palmas', { n: [1, 1, 1, 2, 2, 3][n.huF.g] });
    if (n.huX && n.huX !== a.huX) toca('riso', { n: n.huX.n, so: n.so });
    if (n.dz && a.dz && n.dz.some(i => !a.dz.includes(i))) { toca('quadro'); treme([10, 160, 10, 160, 10]); }
    if (n.cb !== a.cb && n.cb) { toca('carimbo'); treme(18); } else if (n.mn != null && n.mn !== a.mn && !(a.mn != null && n.mn < a.mn)) toca('martelo');
    if (n.sp != null && a.sp != null && n.sp > a.sp) toca('poder', { u: 1 });
    if (n.bt && n.bt !== a.bt) toca('cochicho', { n: n.btN });
    if (n.pt !== a.pt) toca('portinha', n.pt ? { n: [...document.querySelectorAll('.dpt')].findIndex(b => b.dataset.porta === n.pt) } : { f: 1 });
  }
  if (n.c === 'et' && a && a.c === 'et' && n.et && !a.et) toca('nave');
  const p = $('kpPac'); if (p && !p._s15 && p.classList.contains('ab')) { p._s15 = 1; toca('rasgo'); treme([6, 30, 8]); }
  seguro(aparelho); seguro(casa);
};
// TELEVISÃO: a legenda entre colchetes é a partitura
const LEG = [[/CARIMBO NO AR/, 'suspense'], [/EM PÉ/, 'palmas', { n: 3 }], [/RISOS E PALMAS/, 'riso', { n: 3 }], [/BATE PALMA E PARA/, 'soum'], [/CONSOLO|SEGUNDA FILEIRA|FORA DO RITMO/, 'palmas', { n: 1 }], [/APLAUSO|PALMAS/, 'palmas', { n: 2 }], [/RISO DE UMA PESSOA/, 'riso', { n: 2, so: 1 }], [/NERVOSO/, 'riso', { n: 1 }], [/RISO|JOELHO/, 'riso', { n: 2 }], [/^.O+H?.$/, 'coro', { v: 'o' }], [/^.(A+H|OA).$/, 'coro', { v: 'a' }], [/^.I+H.$/, 'coro', { v: 'i' }], [/TOSSE|ESPIRRO/, 'tosse'], [/ASSOBIO/, 'assobio'], [/RANGE/, 'porta', { i: 0.3 }], [/MOEDAS/, 'moedas'], [/GAVETA/, 'gaveta'], [/PACOTE/, 'rasgo', { v2: 0.6 }], [/TAMBOR/, 'rufo', { d: 1.8, v2: 0.55 }], [/SILÊNCIO|CHÃO/, 'grilo', { em: 0.5 }]];
const legenda = t => { const L = LEG.find(l => l[0].test(t)); return L ? [L[1], L[2] || {}] : null; };
S15.legenda = legenda;
const aparelho = () => {
  const t = document.querySelector('.tw-tela'), l = t && !t._s15 && t.querySelector('.tw-leg'); if (!l) return; t._s15 = 1; let ult = '', s = null;
  const le = () => { const c = l.querySelector('.tw-cc'), x = c ? c.textContent : ''; if (x === ult) return; ult = x; para(s, 0.03); s = null; const r = x && legenda(x); if (r) { const v = toca(r[0], Object.assign({ em2: r[0] === 'suspense' ? 0 : 0.24 }, r[1])); if (r[0] === 'suspense') s = v; } };
  if (typeof MutationObserver !== 'undefined') new MutationObserver(() => seguro(le)).observe(l, { childList: true }); le();
};
// CASA: range quem escolheu ranger, e quem cutucou a parede
const casa = () => {
  const p = UI().cur === 'kz' && $('kzPalco'); if (!p || p._s15) return; p._s15 = 1;
  new MutationObserver(() => { if (p.dataset.g !== 'ranger') return; const y = parseInt(($('kzAno') || {}).textContent, 10) || 1926; seguro(() => toca('porta', { i: (y - 1926) / 100 })); }).observe(p, { attributes: true, attributeFilter: ['data-g'] });
};
// AVENTURA: o som acompanha o desenho, quando ele muda
const AV = { ilha: ['mar', { praia: { g: 1 } }], farol: ['mar', { tempestade: 'tempo' }], rio: ['mar', {}], trem: ['trem', { estacao: { ap: 1 } }], balao: ['balao', {}], caverna: ['gota', {}], acampamento: ['', { noite: 'grilo', barraca: 'grilo', fogueira: 'grilo', barulho: 'grilo' }], museu: ['', { armadura: 'porta', escura: 'porta' }] };
let quad = null, quando = -1e4;
const cenario = (h, c) => {
  const t = document.querySelector('.xp-tela:not(.xp-sai)'), q = t && t.querySelector('.xp-vem'); if (!q || q === quad || !AV[h]) return; quad = q; const d = AV[h], x = d[1][c], nm = typeof x === 'string' ? x : d[0], a = performance.now(); if (!nm || a - quando < 4000) return;
  quando = a; toca(nm, Object.assign({ v2: t._s15 ? 0.75 : 1, i: 0.9 }, typeof x === 'object' ? x : {})); t._s15 = 1;
};
// CIRCO: as bolinhas da nota contam no que deu
const nota = (c, f) => { const e = c.querySelector('.cx-pts'); if (e) new MutationObserver(() => { const L = [...e.children].filter(i => i.className); if (L.length) seguro(() => f(L[L.length - 1].className, L.length)); }).observe(e, { childList: true }); };
const NUM = {
  tr: c => { const b = c.querySelector('.cx-b'); let n = 0, r = null; const vai = () => { r = n++ < 4 ? toca('rufo') : null; }; // o último é sem música: a banda parou para ver
    new MutationObserver(() => { if (b.disabled) { para(r, 0.05); r = null; } else if (!r) vai(); }).observe(b, { attributes: true, attributeFilter: ['disabled'] }); nota(c, k => toca(k === 'c' ? 'rede' : 'prato', { v2: k === 'b' ? 0.55 : 1 })); vai(); },
  pa: c => nota(c, k => toca('riso', { n: k === 'a' ? 3 : k === 'b' ? 1 : 0, em2: 0.3 }))
};

B.quando(() => seguro(() => {
  const s0 = B.sfx; B.sfx = function (k) { const n = seguro(foto); if (!n) return s0.apply(this, arguments); const foi = seguro(() => troca(k, n)); A = n; ST(() => seguro(depois), 0); ST(() => seguro(depois), 170); if (!foi) return s0.apply(this, arguments); };
  // a casa já rangia com quatro notas de serra; a dobradiça nova entra no lugar delas
  // e a banda do circo tocava dentro do "E se?": ninguém estava no circo
  const t0 = B.som.tone; B.som.tone = function (f, d, tipo) { if (longe()) return; if (tipo === 'sawtooth' && f < 170 && UI().cur === 'kz' && gesto) return; return t0.apply(this, arguments); };
  const m0 = UI().modal; UI().modal = function (def) { if (def && (def.ev === 'sp_desc' || def.ev === 'sp_vira')) ST(() => toca('poder', { v: def.ev === 'sp_vira', em2: 0.3, vale: () => UI().modalOpen() }), 30); return m0.apply(this, arguments); };
  const AR = B.sys.aventura && B.sys.aventura.arte; if (AR && AR.quadro) { const q0 = AR.quadro; AR.quadro = function (h, c) { ST(() => seguro(() => cenario(h, c)), 30); return q0.apply(this, arguments); }; }
  const J = B.sys.circo && B.sys.circo.J; if (J) for (const k of Object.keys(NUM)) if (J[k]) { const j0 = J[k]; J[k] = function () { const p = j0.apply(this, arguments), c = document.querySelector('#miniCard .m2-cx' + k); if (c) seguro(() => NUM[k](c)); return p; }; }
}));
})();
