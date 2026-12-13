/* BoboLife — trilha sonora procedural OPCIONAL (lo-fi/bossa fofinho), 100% sintetizada com Web Audio.
   Desligada por padrão: Ajustes → "🎵 Música de fundo". Muda com a tela e a fase da vida:
   título = tema próprio · bebê = caixinha de música (valsa) · criança = caixinha + recreio · adolescente = pop animadinho ·
   adulto = lo-fi · idoso = bossa lenta · infeliz = lo-fi menor · preso = gaita triste de cadeia · morte = despedida e silêncio.
   Integração: <script src="js/music.js"></script> depois de ui.js/screens.js (e de ext.js), antes de main.js.
   Parte 1 (teoria) é pura e testável no node; parte 2 (motor) só roda se existir document + AudioContext. */
'use strict';
(function () {
const B = window.B;
if (!B) return;

// =====================================================================
// 1) TEORIA MUSICAL PURA — nada de áudio aqui
// =====================================================================
const T = {};
// gerador pseudoaleatório com semente (mulberry32) → músicas reprodutíveis nos testes
const rng = seed => { let a = (seed >>> 0) || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const pick = (r, a) => a[Math.floor(r() * a.length) % a.length];
const wpick = (r, a, w) => { let tot = 0; for (const x of w) tot += x; if (!(tot > 0)) return pick(r, a); let x = r() * tot; for (let i = 0; i < a.length; i++) { x -= w[i]; if (x <= 0) return a[i]; } return a[a.length - 1]; };
const pc = m => ((m % 12) + 12) % 12;
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
const NOTE = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];

// acordes: notas do acorde (baixo/melodia), voicing do teclado (sem fundamental, jeitão jazz) e escala pentatônica
const CH = {
  maj: { tones: [0, 4, 7], voice: [0, 4, 7], sc: 'maj', n: '' },
  six: { tones: [0, 4, 7, 9], voice: [4, 7, 9, 14], sc: 'maj', n: '6' },
  add9: { tones: [0, 4, 7], voice: [4, 7, 12, 14], sc: 'maj', n: 'add9' },
  maj7: { tones: [0, 4, 7, 11], voice: [4, 7, 11, 14], sc: 'maj', n: '7M' },
  min: { tones: [0, 3, 7], voice: [0, 3, 7], sc: 'min', n: 'm' },
  m7: { tones: [0, 3, 7, 10], voice: [3, 7, 10, 14], sc: 'min', n: 'm7' },
  dom7: { tones: [0, 4, 7, 10], voice: [4, 9, 10, 14], sc: 'dom', n: '7' },
  m7b5: { tones: [0, 3, 6, 10], voice: [0, 3, 6, 10], sc: 'hdim', n: 'm7(b5)' },
  sus4: { tones: [0, 5, 7], voice: [0, 5, 7], sc: 'sus', n: 'sus4' }
};
const SC = { maj: [0, 2, 4, 7, 9], min: [0, 3, 5, 7, 10], dom: [0, 2, 4, 7, 10], hdim: [0, 3, 5, 6, 10], sus: [0, 2, 5, 7, 9] };
const DRUMS = { kick: 1, snare: 1, hat: 1, rim: 1, shaker: 1 };
const INSTS = ['bell', 'lead', 'keys', 'pad', 'bass', 'pluck', 'harp'];

const N = (t, d, m, v, i) => ({ t, d, m, v, i });          // nota com altura (MIDI)
const D = (t, i, v) => ({ t, d: 0.1, m: null, v, i });       // batida
const mk = (key, x) => ({ r: pc(key + x[0]), q: x[1] });    // [grau em semitons, qualidade] → acorde
const chName = ch => NOTE[ch.r] + (CH[ch.q] || CH.maj).n;
const fold = (pcs, lo, hi) => { const o = []; for (let m = lo; m <= hi; m++) if (pcs.includes(pc(m))) o.push(m); return o; };
const near = (p, c) => (c - 6) + pc(p - (c - 6));            // nota da classe p mais perto de c
const low = (p, lo) => lo + pc(p - lo);                      // nota da classe p logo acima de lo
const voicing = (ch, center, full) => { const C = CH[ch.q] || CH.maj; return [...new Set((full ? C.tones : C.voice).map(x => near(ch.r + x, center)))].sort((a, b) => a - b); };
// swing: colcheias do contratempo atrasam (0 = reto, 0.33 = tercina)
const swing = (notes, sw) => notes.map(n => { const f = n.t - Math.floor(n.t); return Object.assign({}, n, { t: sw && Math.abs(f - 0.5) < 1e-6 ? Math.floor(n.t) + 0.5 + sw * 0.5 : n.t }); });

// ritmos de melodia ([início, duração] em tempos)
const P4 = {
  calm: [[[0, 2], [2, 2]], [[0, 3], [3, 1]], [[0, 4]], [[0, 1], [1, 1], [2, 2]], [[0, 1.5], [1.5, 0.5], [2, 2]], [[0, 2], [2, 1], [3, 1]]],
  mid: [[[0, 1], [1, 1], [2, 1], [3, 1]], [[0, 1.5], [1.5, 0.5], [2, 2]], [[0, 0.5], [0.5, 0.5], [1, 1], [2, 1.5], [3.5, 0.5]], [[0, 1], [1.5, 0.5], [2, 1.5], [3.5, 0.5]], [[0.5, 0.5], [1, 1], [2.5, 0.5], [3, 1]], [[0, 2], [2, 1], [3, 1]]],
  busy: [[[0, 0.5], [0.5, 0.5], [1, 0.5], [1.5, 0.5], [2, 1], [3, 0.5], [3.5, 0.5]], [[0, 0.5], [0.5, 1], [1.5, 0.5], [2, 0.5], [2.5, 1], [3.5, 0.5]], [[0, 1], [1, 0.5], [1.5, 0.5], [2, 0.5], [2.5, 0.5], [3, 1]], [[0.5, 0.5], [1, 0.5], [1.5, 1], [2.5, 0.5], [3, 1]]],
  end: [[[0, 4]], [[0, 2], [2, 2]], [[0, 1], [1, 3]], [[0, 3]]]
};
const P3 = {
  all: [[[0, 1], [1, 1], [2, 1]], [[0, 2], [2, 1]], [[0, 1.5], [1.5, 0.5], [2, 1]], [[0, 1], [1, 0.5], [1.5, 0.5], [2, 1]], [[0, 1], [1, 2]], [[0, 0.5], [0.5, 0.5], [1, 1], [2, 1]]],
  end: [[[0, 3]], [[0, 2], [2, 1]], [[0, 1], [1, 2]]]
};

// um compasso de melodia: passeio pela pentatônica do acorde, notas do acorde nos tempos fortes, passos curtos
const melBar = (r, ch, c, s, cad) => {
  const C = CH[ch.q] || CH.maj;
  const scale = SC[C.sc].map(x => pc(ch.r + x)), tones = C.tones.map(x => pc(ch.r + x));
  const cand = fold(scale, c.lo, c.hi), mid = (c.lo + c.hi) / 2;
  const pat = pick(r, cad && r() < 0.75 ? c.endPats : c.pats);
  const out = [];
  let last = Number.isFinite(s.last) ? s.last : mid;
  pat.forEach(([t, d], k) => {
    if (k > 0 && r() < c.rest) return;
    const strong = c.beats === 3 ? t === 0 : t % 2 === 0;
    let pool = strong || (cad && k === pat.length - 1) ? cand.filter(m => tones.includes(pc(m))) : cand;
    if (!pool.length) pool = cand;
    const w = pool.map(m => { const dd = Math.abs(m - last); let x = Math.exp(-dd / (c.step || 2.5)); if (dd === 0) x *= 0.3; if (dd > (c.leap || 7)) x *= 0.15; return x * Math.exp(-Math.abs(m - mid) / 9); });
    const m = wpick(r, pool, w);
    out.push(N(t, d * 0.95, m, c.vel * (strong ? 1 : 0.85), c.inst));
    last = m;
  });
  s.last = last;
  return out;
};
// repete um compasso já tocado (motivo!) mudando algumas notas para o vizinho na escala
const mutate = (r, notes, ch, c, s, p) => {
  if (!notes || !notes.length) return melBar(r, ch, c, s, false);
  const C = CH[ch.q] || CH.maj, cand = fold(SC[C.sc].map(x => pc(ch.r + x)), c.lo, c.hi);
  const out = notes.map(n => {
    let m = n.m;
    if (r() < p) { const i = cand.indexOf(m); if (i >= 0) m = cand[Math.max(0, Math.min(cand.length - 1, i + (r() < 0.5 ? -1 : 1)))]; }
    return N(n.t, n.d, m, n.v, n.i);
  });
  s.last = out[out.length - 1].m;
  return out;
};

// música em frases de 4 compassos, forma A A' B A' (A' = A com variações → motivo reconhecível)
const FORM = ['A', 'A2', 'B', 'A2'];
const phrase = c => ({
  label: c.label, cut: c.cut, crackle: !!c.crackle, g: c.g || 1,
  init: r => ({ key: pick(r, c.keys), bpm: c.bpm + Math.round((r() * 2 - 1) * (c.bpmVar || 0)), last: NaN, cyc: null }),
  bar: (r, s, i) => {
    const pos = i % 16, sec = pos >> 2, bi = pos & 3;
    if (pos === 0 || !s.cyc) s.cyc = { pA: pick(r, c.progA).map(x => mk(s.key, x)), pB: pick(r, c.progB).map(x => mk(s.key, x)), mA: [] };
    const part = FORM[sec], prog = part === 'B' ? s.cyc.pB : s.cyc.pA, ch = prog[bi];
    const nx = bi < 3 ? prog[bi + 1] : (FORM[(sec + 1) % 4] === 'B' ? s.cyc.pB[0] : s.cyc.pA[0]);
    let mel;
    if (part === 'A') mel = s.cyc.mA[bi] = melBar(r, ch, c.mel, s, bi === 3);
    else if (part === 'A2') mel = mutate(r, s.cyc.mA[bi], ch, c.mel, s, c.mut ?? 0.2);
    else mel = melBar(r, ch, c.mel, s, bi === 3);
    return { bpm: s.bpm, beats: c.beats, notes: swing(mel.concat(c.arr(r, s, ch, nx, bi)), c.swing || 0), chord: chName(ch), part };
  }
});

const KIDS_A = [[[0, 'maj'], [5, 'maj'], [7, 'maj'], [0, 'maj']], [[0, 'maj'], [9, 'min'], [5, 'maj'], [7, 'maj']], [[0, 'maj'], [7, 'maj'], [9, 'min'], [5, 'maj']], [[0, 'six'], [5, 'maj'], [0, 'maj'], [7, 'maj']]];
const KIDS_B = [[[5, 'maj'], [0, 'maj'], [2, 'min'], [7, 'maj']], [[9, 'min'], [5, 'maj'], [0, 'maj'], [7, 'maj']], [[5, 'maj'], [7, 'maj'], [4, 'min'], [9, 'min']]];

const MOODS = {};
// bebê: caixinha de música em 3/4, sem bateria
MOODS.baby = phrase({
  label: 'Caixinha de música', cut: 6500, g: 0.9, beats: 3, bpm: 84, bpmVar: 3, keys: [0, 5, 7, 2], progA: KIDS_A, progB: KIDS_B, mut: 0.2,
  mel: { lo: 74, hi: 91, pats: P3.all, endPats: P3.end, rest: 0.06, step: 2.4, vel: 0.3, inst: 'bell', beats: 3 },
  arr: (r, s, ch) => {
    const C = CH[ch.q] || CH.maj, o = [N(0, 2.6, low(ch.r, 48), 0.2, 'bell')];
    const dy = [near(ch.r + C.tones[1], 67), near(ch.r + C.tones[2], 67)];
    for (const t of [1, 2]) for (const m of dy) o.push(N(t, 0.8, m, 0.09, 'bell'));
    return o;
  }
});
// criança: caixinha + baixo pizzicato + chocalho de recreio
MOODS.kid = phrase({
  label: 'Caixinha de música (hora do recreio)', cut: 6500, g: 0.9, beats: 4, bpm: 92, bpmVar: 3, keys: [0, 5, 7, 2], progA: KIDS_A, progB: KIDS_B, mut: 0.2,
  mel: { lo: 72, hi: 91, pats: P4.mid, endPats: P4.end, rest: 0.08, vel: 0.27, inst: 'bell', beats: 4 },
  arr: (r, s, ch) => {
    const C = CH[ch.q] || CH.maj, o = [], root = low(ch.r, 60), third = root + C.tones[1], fifth = root + C.tones[2];
    [root, fifth, third, fifth, root, fifth, third, fifth].forEach((m, k) => o.push(N(k / 2, 0.45, m, 0.085, 'bell')));
    o.push(N(0, 0.9, low(ch.r, 43), 0.28, 'pluck'), N(2, 0.9, low(ch.r + 7, 43), 0.24, 'pluck'), D(0, 'kick', 0.16));
    for (const t of [0.5, 1.5, 2.5, 3.5]) o.push(D(t, 'shaker', 0.05));
    return o;
  }
});
// adolescente: pop animadinho, teclado no contratempo
MOODS.teen = phrase({
  label: 'Pop animadinho', cut: 5200, g: 0.9, beats: 4, bpm: 96, bpmVar: 2, keys: [0, 2, 5, 7], mut: 0.25,
  progA: [[[0, 'add9'], [7, 'maj'], [9, 'min'], [5, 'maj']], [[9, 'min'], [5, 'maj'], [0, 'maj'], [7, 'maj']], [[0, 'maj'], [9, 'min'], [5, 'maj'], [7, 'maj']], [[0, 'maj'], [4, 'min'], [5, 'maj'], [7, 'maj']]],
  progB: [[[5, 'maj7'], [7, 'maj'], [4, 'min'], [9, 'min']], [[2, 'm7'], [7, 'dom7'], [0, 'maj'], [0, 'add9']], [[5, 'maj'], [0, 'maj'], [7, 'maj'], [7, 'dom7']]],
  mel: { lo: 67, hi: 86, pats: P4.busy.concat(P4.mid), endPats: P4.end, rest: 0.07, step: 2.2, vel: 0.24, inst: 'lead', beats: 4 },
  arr: (r, s, ch, nx, bi) => {
    const o = [], v = voicing(ch, 64), root = low(ch.r, 40), fifth = low(ch.r + 7, 40);
    for (const t of [0.5, 1.5, 2.5, 3.5]) for (const m of v) o.push(N(t, 0.28, m, 0.06, 'keys'));
    [[0, root, 0.4], [0.5, root + 12, 0.25], [1.5, root, 0.4], [2, fifth, 0.4], [2.5, root + 12, 0.25], [3.5, fifth, 0.4]].forEach(([t, m, d]) => o.push(N(t, d, m, 0.28, 'bass')));
    o.push(D(0, 'kick', 0.48), D(1.5, 'kick', 0.26), D(2, 'kick', 0.42), D(1, 'snare', 0.24), D(3, 'snare', 0.26));
    for (let k = 0; k < 8; k++) o.push(D(k / 2, 'hat', k % 2 ? 0.05 : 0.08));
    if (bi === 3) o.push(D(3.5, 'snare', 0.14), D(3.75, 'snare', 0.12));
    return o;
  }
});
// adulto: lo-fi com swing, acordes com sétima, baixo com aproximação cromática e chiado de vinil
const lofiArr = (r, s, ch, nx) => {
  const o = [], v = voicing(ch, 62), root = low(ch.r, 38), fifth = low(ch.r + 7, 38);
  for (const [t, d] of pick(r, [[[0, 3.6]], [[0, 1.4], [2.5, 1.3]], [[0, 0.9], [1.5, 2.2]], [[0.5, 1], [2, 1.8]]])) for (const m of v) o.push(N(t, d, m, 0.085, 'keys'));
  o.push(N(0, 1.4, root, 0.34, 'bass'));
  if (r() < 0.7) o.push(N(2.5, 0.45, r() < 0.5 ? root : fifth, 0.26, 'bass'));
  if (r() < 0.6) o.push(N(3.5, 0.4, low(nx.r, 38) + (r() < 0.5 ? -1 : 1), 0.24, 'bass'));
  o.push(D(0, 'kick', 0.5), D(2.5, 'kick', 0.38), D(1, 'snare', 0.16), D(3, 'snare', 0.18));
  if (r() < 0.35) o.push(D(1.75, 'kick', 0.25));
  for (let k = 0; k < 8; k++) if (r() > 0.12) o.push(D(k / 2, 'hat', k % 2 ? 0.05 : 0.075));
  return o;
};
MOODS.adult = phrase({
  label: 'Lo-fi pra relaxar', cut: 2600, crackle: true, g: 1, beats: 4, bpm: 82, bpmVar: 4, swing: 0.28, keys: [0, 2, 3, 5, 7, 10], mut: 0.2,
  progA: [[[0, 'maj7'], [9, 'm7'], [2, 'm7'], [7, 'dom7']], [[2, 'm7'], [7, 'dom7'], [0, 'maj7'], [0, 'six']], [[0, 'maj7'], [2, 'dom7'], [2, 'm7'], [1, 'dom7']], [[5, 'maj7'], [4, 'm7'], [2, 'm7'], [0, 'maj7']], [[0, 'maj7'], [4, 'dom7'], [9, 'm7'], [7, 'dom7']]],
  progB: [[[5, 'maj7'], [7, 'dom7'], [4, 'm7'], [9, 'm7']], [[5, 'maj7'], [5, 'm7'], [0, 'maj7'], [7, 'dom7']], [[2, 'm7'], [7, 'dom7'], [4, 'm7'], [9, 'dom7']], [[4, 'm7'], [9, 'dom7'], [2, 'm7'], [7, 'dom7']]],
  mel: { lo: 65, hi: 84, pats: P4.mid.concat(P4.mid, P4.calm), endPats: P4.end, rest: 0.2, vel: 0.22, inst: 'lead', beats: 4 },
  arr: lofiArr
});
// idoso: bossa lenta, pad macio, vibrafone e vassourinha
MOODS.elder = phrase({
  label: 'Bossa de cadeira de balanço', cut: 2800, g: 0.95, beats: 4, bpm: 72, bpmVar: 3, swing: 0.16, keys: [0, 5, 7, 10, 3], mut: 0.15,
  progA: [[[0, 'maj7'], [5, 'maj7'], [4, 'm7'], [9, 'm7']], [[0, 'six'], [9, 'm7'], [2, 'm7'], [7, 'dom7']], [[5, 'maj7'], [0, 'maj7'], [2, 'm7'], [7, 'sus4']]],
  progB: [[[5, 'maj7'], [5, 'm7'], [0, 'maj7'], [0, 'six']], [[2, 'm7'], [7, 'dom7'], [0, 'maj7'], [9, 'm7']], [[4, 'm7'], [9, 'm7'], [2, 'm7'], [7, 'dom7']]],
  mel: { lo: 62, hi: 81, pats: P4.calm, endPats: P4.end, rest: 0.18, vel: 0.2, inst: 'bell', beats: 4 },
  arr: (r, s, ch) => {
    const o = [], root = low(ch.r, 36), fifth = low(ch.r + 7, 36);
    for (const m of voicing(ch, 58, true)) o.push(N(0, 3.9, m, 0.06, 'pad'));
    o.push(N(0, 1.8, root, 0.3, 'bass'), N(2, 1.8, fifth, 0.22, 'bass'), D(0, 'kick', 0.16), D(1, 'shaker', 0.035), D(3, 'shaker', 0.035));
    return o;
  }
});
// felicidade baixa: tom menor, mais lento, chuva de vinil
MOODS.sad = phrase({
  label: 'Lo-fi melancólico', cut: 1900, crackle: true, g: 1, beats: 4, bpm: 68, bpmVar: 3, swing: 0.2, keys: [9, 2, 4, 0, 7], mut: 0.15,
  progA: [[[0, 'm7'], [5, 'm7'], [10, 'dom7'], [3, 'maj7']], [[0, 'm7'], [8, 'maj7'], [5, 'm7'], [7, 'dom7']], [[0, 'm7'], [0, 'm7'], [5, 'm7'], [5, 'm7']], [[8, 'maj7'], [10, 'dom7'], [0, 'm7'], [0, 'm7']]],
  progB: [[[5, 'm7'], [10, 'dom7'], [3, 'maj7'], [8, 'maj7']], [[2, 'm7b5'], [7, 'dom7'], [0, 'm7'], [0, 'm7']], [[8, 'maj7'], [7, 'dom7'], [0, 'm7'], [5, 'm7']]],
  mel: { lo: 62, hi: 81, pats: P4.calm.concat(P4.mid.slice(0, 2)), endPats: P4.end, rest: 0.34, vel: 0.2, inst: 'lead', beats: 4 },
  arr: (r, s, ch) => {
    const o = [], v = voicing(ch, 60), root = low(ch.r, 36);
    for (const [t, d] of pick(r, [[[0, 3.8]], [[0, 1.5], [2, 1.9]]])) for (const m of v) o.push(N(t, d, m, 0.075, 'keys'));
    o.push(N(0, 3.2, root, 0.3, 'bass'));
    if (r() < 0.5) o.push(N(3, 0.8, low(ch.r + 7, 36), 0.2, 'bass'));
    o.push(D(0, 'kick', 0.36), D(2.5, 'kick', 0.22), D(2, 'snare', 0.12));
    for (let k = 0; k < 4; k++) o.push(D(k, 'hat', 0.045));
    return o;
  }
});

// título: tema próprio (bossa em Fá) — A fixo de 8 compassos, B gerado, A com glockenspiel na volta
const TITLE_A = [
  [[0, 7, 0.5], [0.5, 9, 0.5], [1, 11, 1], [2.5, 9, 0.5], [3, 7, 1]],
  [[0, 9, 1.5], [1.5, 7, 0.5], [2, 4, 1], [3, 7, 1]],
  [[0, 5, 0.5], [0.5, 4, 0.5], [1, 2, 1], [2, 9, 1.5], [3.5, 7, 0.5]],
  [[0, 5, 1], [1, 4, 0.5], [1.5, 0, 0.5], [2, 2, 2]],
  [[0, 7, 0.5], [0.5, 9, 0.5], [1, 11, 1], [2.5, 14, 0.5], [3, 12, 1]],
  [[0, 12, 1.5], [1.5, 9, 0.5], [2, 7, 1], [3, 9, 1]],
  [[0, 9, 0.5], [0.5, 7, 0.5], [1, 5, 1], [2, 4, 0.5], [2.5, 2, 0.5], [3, 4, 1]],
  [[0, 4, 1], [1, 2, 1], [2, 0, 2]]
];
const TITLE_PA = [[0, 'maj7'], [9, 'm7'], [2, 'm7'], [7, 'dom7'], [0, 'maj7'], [9, 'm7'], [7, 'dom7'], [0, 'six']];
const TITLE_PB = [[5, 'maj7'], [4, 'm7'], [2, 'm7'], [7, 'dom7'], [5, 'maj7'], [4, 'm7'], [2, 'm7'], [7, 'dom7']];
const TITLE_MEL = { lo: 65, hi: 84, pats: P4.mid, endPats: P4.end, rest: 0.12, vel: 0.24, inst: 'lead', beats: 4 };
MOODS.title = {
  label: 'Tema de abertura', cut: 5200, g: 1,
  init: () => ({ key: 5, bpm: 96, last: 72, mB: [] }),
  bar: (r, s, i) => {
    const pos = i % 32, sec = pos >> 3, bi = pos & 7, isA = sec % 2 === 0, prog = isA ? TITLE_PA : TITLE_PB;
    const ch = mk(s.key, prog[bi]);
    let mel;
    if (isA) {
      mel = TITLE_A[bi].map(([t, x, d]) => N(t, d * 0.95, 65 + x, 0.26, 'lead'));
      if (sec === 2) mel = mel.concat(mel.map(n => N(n.t, n.d, n.m + 12, 0.08, 'bell')));
      s.last = 65 + TITLE_A[bi][TITLE_A[bi].length - 1][1];
    } else if (bi < 4) mel = s.mB[bi] = melBar(r, ch, TITLE_MEL, s, bi === 3);
    else mel = mutate(r, s.mB[bi - 4], ch, TITLE_MEL, s, 0.25);
    // bossa: baixo raiz-quinta, teclado sincopado, aro em clave 3-2, chocalho
    const o = [], v = voicing(ch, 64), root = low(ch.r, 41), fifth = low(ch.r + 7, 41);
    for (const [t, d] of (pos % 2 ? [[0.5, 0.9], [2, 0.9], [3.5, 0.45]] : [[0, 0.9], [1.5, 0.45], [3, 0.9]])) for (const m of v) o.push(N(t, d, m, 0.07, 'keys'));
    o.push(N(0, 1.4, root, 0.3, 'bass'), N(1.5, 0.45, fifth, 0.24, 'bass'), N(2, 1.4, root, 0.28, 'bass'), N(3.5, 0.45, fifth, 0.22, 'bass'));
    o.push(D(0, 'kick', 0.32), D(2, 'kick', 0.28));
    for (const t of (pos % 2 ? [1, 2] : [0, 1.5, 3])) o.push(D(t, 'rim', 0.12));
    for (let k = 0; k < 8; k++) o.push(D(k / 2, 'shaker', k % 2 ? 0.04 : 0.06));
    return { bpm: s.bpm, beats: 4, notes: mel.concat(o), chord: chName(ch), part: isA ? 'A' : 'B' };
  }
};

// cadeia: blues menor de 12 compassos, gaita chorosa (frases prontas + respostas) e violão "pum-pá" com shuffle
const BLUES12 = [[0, 'm7'], [0, 'm7'], [0, 'm7'], [0, 'm7'], [5, 'm7'], [5, 'm7'], [0, 'm7'], [0, 'm7'], [8, 'dom7'], [7, 'dom7'], [0, 'm7'], [7, 'dom7']];
const LICKS = [
  [[[0, 7, 1], [1, 6, 1], [2, 5, 1], [3, 3, 1]], [[0, 0, 3.5]]],            // uá-uá-uá-uááá
  [[[0, 12, 1.5], [1.5, 10, 0.5], [2, 7, 2]], [[0, 5, 1], [1, 3, 1], [2, 0, 2]]],
  [[[0.5, 3, 0.5], [1, 5, 0.5], [1.5, 7, 2.5]], [[0, 10, 1], [1, 7, 3]]],
  [[[0, 0, 1], [1, 3, 1], [2, 5, 0.5], [2.5, 6, 0.5], [3, 7, 1]], [[0, 7, 2], [2, 3, 2]]],
  [[[0, 15, 2], [2, 12, 2]], [[0, 10, 1.5], [1.5, 7, 2.5]]]
];
const RESP = [-5, -2, 0, 3, 5, 6, 7, 10, 12];
MOODS.prison = {
  label: 'Gaita triste da cadeia', cut: 3200, g: 0.9,
  init: r => ({ key: pick(r, [7, 2, 9]), bpm: 64 + Math.floor(r() * 5), lick: null }),
  bar: (r, s, i) => {
    const pos = i % 12, line = Math.floor(pos / 4), bi = pos % 4, ch = mk(s.key, BLUES12[pos]), tonic = low(s.key, 62);
    let h = [];
    if (bi === 0 && line < 2) s.lick = pick(r, LICKS);
    if (line < 2 && bi < 2 && s.lick) h = s.lick[bi];
    else if (pos === 11) h = [[0, 7, 3]];
    else if (bi === 2 || line === 2) {
      let t = pick(r, [0, 0.5, 1]);
      const n = 2 + Math.floor(r() * 2);
      for (let k = 0; k < n && t < 3.5; k++) { const d = Math.min(pick(r, [0.5, 1, 1]), 4 - t); h.push([t, pick(r, RESP), d]); t += d; }
    } else if (r() < 0.5) h = [[0.5, pick(r, [0, 3, 7]), 2.5]];
    const notes = h.map(([t, x, d]) => N(t, d, tonic + x, 0.17, 'harp'));
    const root = low(ch.r, 40), fifth = low(ch.r + 7, 40), v = voicing(ch, 57, true);
    notes.push(N(0, 1, root, 0.3, 'pluck'), N(2, 1, fifth, 0.26, 'pluck'));
    for (const t of [1, 3]) v.forEach((m, k) => notes.push(N(t + k * 0.04, 0.6, m, 0.06, 'pluck')));
    return { bpm: s.bpm, beats: 4, notes: swing(notes, 0.33), chord: chName(ch) };
  }
};

// morte: 8 compassos lentos e solenes de despedida… e depois silêncio
const DEATH_P = [[0, 'add9'], [9, 'min'], [5, 'maj7'], [7, 'sus4'], [9, 'm7'], [5, 'maj'], [0, 'sus4'], [0, 'maj']];
const DEATH_M = [[[0, 16, 3], [3, 14, 1]], [[0, 12, 4]], [[0, 9, 2], [2, 12, 2]], [[0, 12, 2], [2, 14, 2]], [[0, 16, 3], [3, 14, 1]], [[0, 12, 2], [2, 9, 2]], [[0, 7, 2], [2, 5, 2]], [[0, 4, 4]]];
MOODS.death = {
  label: 'Despedida', cut: 3000, g: 0.95,
  init: r => ({ key: pick(r, [0, 3, 5]), bpm: 54 }),
  bar: (r, s, i) => {
    if (i >= DEATH_P.length) return null;
    const ch = mk(s.key, DEATH_P[i]), last = i === DEATH_P.length - 1, dur = last ? 7 : 4;
    const notes = DEATH_M[i].map(([t, x, d]) => N(t, d, 60 + s.key + x, 0.2, 'bell'));
    for (const m of voicing(ch, 57, true)) notes.push(N(0, dur, m, 0.065, 'pad'));
    notes.push(N(0, dur, low(ch.r, 36), 0.22, 'bass'));
    return { bpm: s.bpm, beats: 4, notes, chord: chName(ch), end: last };
  }
};

// cria uma "música" (sequência infinita de compassos, ou finita na morte)
T.song = (mood, seed) => {
  const id = MOODS[mood] ? mood : 'adult', Dm = MOODS[id], r = rng(seed == null ? 1 : seed), s = Dm.init(r);
  let i = 0, done = false;
  return { mood: id, bpm: s.bpm, next() { if (done) return null; let b = null; try { b = Dm.bar(r, s, i++); } catch (e) { b = null; } if (!b || b.end) done = true; return b; } };
};
// escolhe o clima a partir do estado observado (prev = clima atual, para histerese da tristeza)
T.moodFor = (st, prev) => {
  st = st || {};
  const scr = st.screen || 'title';
  if (scr === 'death') return 'death';
  if (scr === 'title' || scr === 'create' || st.hasLife === false) return 'title';
  if (st.dead) return 'death';
  if (st.prison) return 'prison';
  const age = Number.isFinite(+st.age) ? +st.age : 0, hap = Number.isFinite(+st.hap) ? +st.hap : 60;
  if (age >= 6 && (prev === 'sad' ? hap < 38 : hap < 28)) return 'sad';
  if (age <= 5) return 'baby';
  if (age <= 12) return 'kid';
  if (age <= 17) return 'teen';
  if (age >= 60) return 'elder';
  return 'adult';
};
Object.assign(T, { rng, mtof, MOODS, DRUMS, INSTS, CH });

// =====================================================================
// 2) MOTOR DE ÁUDIO (Web Audio) — só no navegador, à prova de falhas
// =====================================================================
const W = typeof window !== 'undefined' ? window : {};
const AC = W.AudioContext || W.webkitAudioContext || null;
const HAS_DOM = typeof document !== 'undefined' && !!document && typeof document.addEventListener === 'function';
const AVAIL = !!(AC && HAS_DOM);
const LOOK = 0.3, TICK = 100, POLL = 2000;
const VOL = [0, 0.035, 0.06, 0.09], VOLN = ['', 'Baixo', 'Médio', 'Alto'];
const noop = () => { };
const S = () => (B.meta && B.meta.settings) || {};
const volIdx = () => [1, 2, 3].includes(S().musicVol) ? S().musicVol : 2;
const want = () => !!(S().music && S().sound !== false);
const hidden = () => HAS_DOM && !!document.hidden;
const E = { ac: null, bus: null, lp: null, master: null, noise: null, sb: null, timer: 0, poll: 0, offT: 0, song: null, next: null, startAt: 0, barT: 0, q: [], mood: null, crackle: null, paused: false, broken: false };

const fail = e => {
  if (E.broken) return;
  E.broken = true;
  try { console.warn('BoboLife música desativada:', e); } catch (x) { }
  try { clearInterval(E.timer); clearInterval(E.poll); E.timer = E.poll = 0; if (E.ac && E.ac.close) E.ac.close().catch(noop); } catch (x) { }
};
const P = x => { try { if (x && x.catch) x.catch(noop); } catch (e) { } };

const ensure = gesture => {
  if (E.ac) return true;
  if (E.broken || !AVAIL || !gesture) return false;   // AudioContext só nasce dentro de um gesto do usuário
  try {
    const ac = E.ac = new AC();
    E.master = ac.createGain(); E.master.gain.value = VOL[volIdx()];
    E.lp = ac.createBiquadFilter(); E.lp.type = 'lowpass'; E.lp.frequency.value = 4000; E.lp.Q.value = 0.5;
    E.bus = ac.createGain(); E.bus.gain.value = 1;
    E.bus.connect(E.lp); E.lp.connect(E.master);
    let tail = E.master;
    try { const c = ac.createDynamicsCompressor(); c.threshold.value = -16; c.knee.value = 12; c.ratio.value = 4; c.attack.value = 0.01; c.release.value = 0.3; E.master.connect(c); tail = c; } catch (e) { }
    tail.connect(ac.destination);
    const n = ac.createBuffer(1, ac.sampleRate, ac.sampleRate), d = n.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    E.noise = n;
    return true;
  } catch (e) { fail(e); return false; }
};

// ---------- instrumentos ----------
const gainAt = (t, v0) => { const g = E.ac.createGain(); g.gain.setValueAtTime(v0, t); return g; };
const osc = (type, f, t, end, dest, det) => { const o = E.ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (det) o.detune.setValueAtTime(det, t); o.connect(dest); o.start(t); o.stop(end); return o; };
const lowpass = (t, f, dest) => { const lp = E.ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(f, t); lp.connect(dest); return lp; };
const tidy = (o, ...nodes) => { o.onended = () => { for (const n of nodes) try { n.disconnect(); } catch (e) { } }; };
const VOICE = {
  // caixinha de música / vibrafone: senoide com batida metálica curtinha
  bell: (t, f, d, v, out) => {
    const dec = Math.min(2.4, 0.9 + d * 0.5), g = gainAt(t, 0), g2 = gainAt(t, 0);
    g.gain.linearRampToValueAtTime(v, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dec); g.connect(out);
    g2.gain.linearRampToValueAtTime(v * 0.18, t + 0.002); g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.18); g2.connect(out);
    tidy(osc('sine', f, t, t + dec + 0.05, g), g);
    tidy(osc('sine', Math.min(f * 3, 9000), t, t + 0.22, g2), g2);
  },
  // flautinha/assobio (triângulo macio)
  lead: (t, f, d, v, out) => {
    const g = gainAt(t, 0);
    g.gain.linearRampToValueAtTime(v, t + 0.02); g.gain.setTargetAtTime(v * 0.65, t + 0.02, 0.2); g.gain.setTargetAtTime(0, t + Math.max(0.03, d), 0.07); g.connect(out);
    tidy(osc('triangle', f, t, t + d + 0.5, g), g);
  },
  // piano elétrico lo-fi: senoide + triângulo levemente desafinado
  keys: (t, f, d, v, out) => {
    const g = gainAt(t, 0), g2 = E.ac.createGain();
    g.gain.linearRampToValueAtTime(v, t + 0.008); g.gain.setTargetAtTime(v * 0.35, t + 0.008, 0.45); g.gain.setTargetAtTime(0, t + Math.max(0.02, d), 0.09); g.connect(out);
    g2.gain.value = 0.35; g2.connect(g);
    const end = t + d + 0.6;
    tidy(osc('sine', f, t, end, g), g);
    tidy(osc('triangle', f, t, end, g2, 5), g2);
  },
  // colchão suave (morte/idoso)
  pad: (t, f, d, v, out) => {
    const g = gainAt(t, 0), lp = lowpass(t, 1600, out);
    g.gain.linearRampToValueAtTime(v, t + Math.min(0.6, d * 0.4)); g.gain.setValueAtTime(v, t + d); g.gain.setTargetAtTime(0, t + d, 0.45); g.connect(lp);
    const end = t + d + 2.4;
    osc('triangle', f, t, end, g, -6);
    tidy(osc('sine', f, t, end, g, 6), g, lp);
  },
  bass: (t, f, d, v, out) => {
    const g = gainAt(t, 0), lp = lowpass(t, 750, out);
    g.gain.linearRampToValueAtTime(v, t + 0.012); g.gain.setTargetAtTime(v * 0.55, t + 0.012, 0.25); g.gain.setTargetAtTime(0, t + Math.max(0.03, d), 0.05); g.connect(lp);
    tidy(osc('triangle', f, t, t + d + 0.35, g), g, lp);
  },
  // violão/pizzicato
  pluck: (t, f, d, v, out) => {
    const g = gainAt(t, 0), lp = lowpass(t, 2800, out);
    lp.frequency.exponentialRampToValueAtTime(900, t + 0.25);
    g.gain.linearRampToValueAtTime(v, t + 0.004); g.gain.setTargetAtTime(0, t + 0.004, Math.min(0.25, 0.06 + d * 0.12)); g.connect(lp);
    tidy(osc('triangle', f, t, t + 1.3, g), g, lp);
  },
  // gaita de cadeia: serra + quadrada num passa-banda, entra "escorregando" e ganha vibrato
  harp: (t, f, d, v, out) => {
    const ac = E.ac, end = t + d + 0.4, g = gainAt(t, 0), bp = ac.createBiquadFilter(), g2 = ac.createGain();
    g.gain.linearRampToValueAtTime(v, t + 0.07); g.gain.setTargetAtTime(v * 0.8, t + 0.07, 0.3); g.gain.setTargetAtTime(0, t + Math.max(0.08, d), 0.09);
    bp.type = 'bandpass'; bp.frequency.setValueAtTime(Math.min(3000, f * 2.2), t); bp.Q.setValueAtTime(0.9, t);
    g.connect(bp); bp.connect(out); g2.gain.value = 0.45; g2.connect(g);
    const o1 = ac.createOscillator(), o2 = ac.createOscillator(), lfo = ac.createOscillator(), lg = ac.createGain();
    o1.type = 'sawtooth'; o2.type = 'square';
    for (const o of [o1, o2]) { o.frequency.setValueAtTime(f * 0.94, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.1); }
    o1.connect(g); o2.connect(g2);
    lfo.frequency.setValueAtTime(5.3, t); lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * 0.012, t + Math.min(0.5, Math.max(0.1, d)));
    lfo.connect(lg); lg.connect(o1.frequency); lg.connect(o2.frequency);
    for (const o of [o1, o2, lfo]) { o.start(t); o.stop(end); }
    tidy(o1, g, bp, g2, lg);
  }
};
// bateria baixinha: ruído filtrado + senoides
const noise = (t, dur, type, freq, q, v, out) => {
  const ac = E.ac, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = gainAt(t, 0);
  s.buffer = E.noise; f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.setValueAtTime(q, t);
  g.gain.linearRampToValueAtTime(v, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(out);
  s.start(t, Math.random() * 0.8); s.stop(t + dur + 0.02);
  tidy(s, f, g);
};
const blip = (t, type, f0, f1, dur, v, out) => {
  const g = gainAt(t, 0), o = E.ac.createOscillator();
  g.gain.linearRampToValueAtTime(v, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); g.connect(out);
  o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.45);
  o.connect(g); o.start(t); o.stop(t + dur + 0.02); tidy(o, g);
};
const DRUM = {
  kick: (t, v, out) => { blip(t, 'sine', 115, 42, 0.28, v, out); noise(t, 0.025, 'lowpass', 1200, 0.7, v * 0.25, out); },
  snare: (t, v, out) => { noise(t, 0.14, 'bandpass', 1900, 0.8, v, out); blip(t, 'sine', 185, 160, 0.07, v * 0.5, out); },
  hat: (t, v, out) => noise(t, 0.04, 'highpass', 7500, 0.7, v, out),
  shaker: (t, v, out) => noise(t, 0.06, 'bandpass', 5200, 1.1, v, out),
  rim: (t, v, out) => { noise(t, 0.025, 'bandpass', 2400, 3, v, out); blip(t, 'triangle', 1650, 1650, 0.03, v * 0.5, out); }
};
// chiado de vinil (lo-fi): buffer em loop com ruído baixinho e estalos
const crackle = on => {
  const ac = E.ac;
  if (on && !E.crackle) {
    const len = ac.sampleRate * 2, b = ac.createBuffer(1, len, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * 0.012;
    for (let i = 0; i < len; i++) if (Math.random() < 0.00035) { const a = (Math.random() * 2 - 1) * 0.6; for (let k = 0; k < 24 && i + k < len; k++) d[i + k] += a * Math.exp(-k / 4); }
    const s = ac.createBufferSource(), g = gainAt(ac.currentTime, 0), lp = lowpass(ac.currentTime, 3800, g);
    s.buffer = b; s.loop = true; s.connect(lp); g.connect(E.bus);
    g.gain.linearRampToValueAtTime(0.35, ac.currentTime + 2);
    s.start(); E.crackle = { s, g, lp };
  } else if (!on && E.crackle) {
    const c = E.crackle, t = ac.currentTime; E.crackle = null;
    c.g.gain.cancelScheduledValues(t); c.g.gain.setValueAtTime(Math.max(0.0001, c.g.gain.value || 0), t); c.g.gain.linearRampToValueAtTime(0.0001, t + 0.8);
    c.s.stop(t + 1); tidy(c.s, c.lp, c.g);
  }
};

const play = ev => {
  const n = ev.n, ac = E.ac, out = E.sb;
  if (!out) return;
  const at = Math.max(ac.currentTime + 0.005, ev.at + (Math.random() - 0.5) * 0.012);
  const v = Math.min(1, n.v * (0.92 + Math.random() * 0.16));
  if (!(v > 0)) return;
  if (DRUMS[n.i]) return DRUM[n.i](at, v, out);
  const f = mtof(n.m), d = Math.max(0.05, n.d * ev.spb);
  if (!(f > 20 && f < 5000) || !Number.isFinite(d)) return;
  (VOICE[n.i] || VOICE.lead)(at, f, d, v, out);
};

// agendamento com antecedência (lookahead): a cada 100 ms agenda o que cai nos próximos 0,3 s
const tick = () => {
  if (!E.ac || E.broken) return;
  try {
    if (E.ac.state !== 'running') return;
    const now = E.ac.currentTime;
    if (E.next && now + LOOK >= E.startAt) {
      const Dm = MOODS[E.next.mood] || {};
      E.song = E.next; E.next = null; E.q = [];
      E.barT = Math.max(E.startAt, now + 0.05);
      E.sb = E.ac.createGain(); E.sb.gain.setValueAtTime(0.0001, now); E.sb.gain.setValueAtTime(0.0001, E.barT); E.sb.gain.linearRampToValueAtTime(Dm.g || 1, E.barT + 1.2); E.sb.connect(E.bus);
      E.lp.frequency.setTargetAtTime(Dm.cut || 4000, now, 0.4);
      crackle(!!Dm.crackle);
    }
    if (!E.song) return;
    if (!E.q.length && E.barT < now - 0.5) E.barT = now + 0.05;   // ficou para trás (aba congelada, CPU ocupada)
    for (let guard = 0; guard < 8; guard++) {
      if (!E.q.length) {
        if (E.barT > now + LOOK) break;
        const bar = E.song.next();
        if (!bar) { E.song = null; break; }                       // fim (despedida) → silêncio
        const spb = 60 / (bar.bpm || 80);
        for (const n of bar.notes) if (Number.isFinite(n.t)) E.q.push({ at: E.barT + n.t * spb, n, spb });
        E.q.sort((a, b) => a.at - b.at);
        E.barT += (bar.beats || 4) * spb;
      }
      while (E.q.length && E.q[0].at < now + LOOK) play(E.q.shift());
      if (E.q.length) break;
    }
  } catch (e) { fail(e); }
};

// troca de clima com fade: o "bus" da música antiga desce, a nova entra suave
const switchTo = mood => {
  const ac = E.ac, now = ac.currentTime, old = E.sb;
  E.mood = mood; E.q = [];
  const had = !!(E.song || E.next);
  E.song = null; E.sb = null;
  if (old) {
    old.gain.cancelScheduledValues(now); old.gain.setValueAtTime(Math.max(0.0001, old.gain.value || 0), now); old.gain.linearRampToValueAtTime(0.0001, now + 1.1);
    setTimeout(() => { try { old.disconnect(); } catch (e) { } }, 2500);
  }
  E.next = T.song(mood, (Math.random() * 4294967295) >>> 0);
  E.startAt = now + (had ? 1.25 : 0.1);
};
const readState = () => {
  let scr = '';
  try { const el = document.querySelector('.scr.on'); if (el && el.id) scr = String(el.id).replace(/^scr-/, ''); } catch (e) { }
  if (!scr && B.ui && B.ui.cur) scr = B.ui.cur;
  const G = B.G, me = G && G.me;
  return { screen: scr || 'title', age: me ? me.age : 0, hap: me ? me.hap : 60, prison: !!(G && G.prison), dead: !!(G && G.dead), hasLife: !!me };
};
const check = () => { if (!E.ac || E.broken) return; const m = T.moodFor(readState(), E.mood); if (m !== E.mood) switchTo(m); };
const resume = () => { try { if (E.ac && E.ac.state !== 'running' && E.ac.state !== 'closed') P(E.ac.resume()); } catch (e) { } };
const suspend = () => { try { if (E.ac && E.ac.state === 'running') P(E.ac.suspend()); } catch (e) { } };

const start = gesture => {
  if (!ensure(gesture)) return false;
  try {
    clearTimeout(E.offT); E.offT = 0; E.paused = false;
    resume();
    const now = E.ac.currentTime;
    E.master.gain.setTargetAtTime(VOL[volIdx()], now, 0.08);
    E.bus.gain.cancelScheduledValues(now); E.bus.gain.setTargetAtTime(1, now, 0.1);
    if (!E.timer) E.timer = setInterval(tick, TICK);
    check(); tick();
    return true;
  } catch (e) { fail(e); return false; }
};
const stop = (fade = 0.6) => {
  clearInterval(E.timer); E.timer = 0;
  if (!E.ac) return;
  try {
    const now = E.ac.currentTime, g = E.bus.gain;
    g.cancelScheduledValues(now); g.setValueAtTime(Math.max(0.0001, g.value || 0), now); g.linearRampToValueAtTime(0.0001, now + fade);
    E.song = null; E.next = null; E.q = []; E.mood = null;
    crackle(false);
    clearTimeout(E.offT); E.offT = setTimeout(() => { E.offT = 0; if (!E.timer) suspend(); }, (fade + 0.4) * 1000);
  } catch (e) { fail(e); }
};
// pausa (aba oculta): congela o relógio de áudio sem perder o lugar na música
const pause = () => { clearInterval(E.timer); E.timer = 0; E.paused = true; suspend(); };
const sync = gesture => {
  if (!AVAIL || E.broken) return;
  try {
    if (hidden()) { if (E.timer) pause(); return; }
    if (want()) { if (!E.timer || (E.ac && E.ac.state !== 'running')) start(gesture); }
    else if (E.timer || E.mood) stop();
  } catch (e) { fail(e); }
};
// vigia a cada ~2 s: tela/fase da vida/humor e o liga-desliga dos Sons
const poll = () => {
  if (!AVAIL || E.broken || hidden()) return;
  try {
    if (!want()) { if (E.timer || E.mood) stop(); return; }
    if (!E.timer) { if (E.ac) start(false); return; }
    check();
  } catch (e) { fail(e); }
};

if (AVAIL) {
  const onGesture = () => { if (want() && !hidden() && !E.broken && (!E.ac || E.ac.state !== 'running' || !E.timer)) sync(true); };
  try {
    document.addEventListener('pointerdown', onGesture, true);
    document.addEventListener('keydown', onGesture, true);
    document.addEventListener('touchend', onGesture, { capture: true, passive: true });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { if (E.timer) pause(); }
      else if (E.paused) { E.paused = false; if (want()) start(false); }
    });
    E.poll = setInterval(poll, POLL);
  } catch (e) { fail(e); }
}

// =====================================================================
// 3) AJUSTES — "🎵 Música de fundo" e "Volume da música"
// =====================================================================
const label = m => (MOODS[m] || {}).label || '';
const toggle = () => {
  const s = S();
  s.music = !s.music;
  if (s.music && ![1, 2, 3].includes(s.musicVol)) s.musicVol = 2;
  try { B.saveMeta(); } catch (e) { }
  sync(true);   // o clique é o gesto que libera o áudio
  if (s.music && s.sound === false && B.ui && B.ui.toast) B.ui.toast('Ligue também os Sons para ouvir a música.', '🔇');
  if (B.ui && B.ui.refresh) B.ui.refresh();
};
const cycleVol = () => {
  const s = S();
  s.musicVol = volIdx() % 3 + 1;
  try { B.saveMeta(); } catch (e) { }
  try { if (E.ac) E.master.gain.setTargetAtTime(VOL[s.musicVol], E.ac.currentTime, 0.08); } catch (e) { }
  if (B.ui && B.ui.refresh) B.ui.refresh();
};
const cfgItems = () => {
  if (!AVAIL || E.broken) return [{ icon: '🎵', t: 'Música de fundo', s: 'Indisponível neste navegador', dis: true, _mus: 1 }];
  const s = S(), on = !!s.music;
  let sub = 'Trilha lo-fi fofinha, gerada na hora, que muda com a sua fase da vida';
  if (on && s.sound === false) sub = 'Os Sons estão desligados: ligue-os para ouvir a música';
  else if (on && E.timer && E.mood) sub = E.mood === 'death' && !E.song && !E.next ? 'Silêncio respeitoso…' : 'Tocando agora: ' + label(E.mood);
  else if (on) sub = 'Toque em qualquer lugar para começar';
  const out = [{ icon: '🎵', t: 'Música de fundo · ' + (on ? 'Ligada' : 'Desligada'), s: sub, hot: on, fn: toggle, _mus: 1 }];
  if (on) out.push({ icon: '🎚️', t: 'Volume da música', s: 'Toque para mudar', r: VOLN[volIdx()], fn: cycleVol, _mus: 1 });
  return out;
};
if (B.addMenu) B.addMenu('cfg', { id: 'music', order: 5, item: () => cfgItems() });

// B.menuItems ignora Ajustes sem vida em andamento (tela inicial) e põe os extras no fim da lista:
// no navegador, embrulha S.viewCfg (depois que ext.js já embrulhou) para mostrar a música logo abaixo de "Sons".
const install = () => {
  try {
    const Sc = B.screens;
    if (!Sc || typeof Sc.viewCfg !== 'function' || Sc.viewCfg._mus) return;
    const f = Sc.viewCfg;
    const w = function (...a) {
      const v = f.apply(this, a);
      try {
        if (v && Array.isArray(v.items)) {
          const its = v.items.filter(x => !(x && x._mus));
          const at = its.findIndex(x => x && x.icon === '🔊');
          its.splice(at < 0 ? 0 : at + 1, 0, ...cfgItems());
          v.items = its;
        }
        setTimeout(poll, 30);   // ex.: acabou de mexer em "Sons" → a música reage na hora
      } catch (e) { }
      return v;
    };
    w._mus = true; if (f._ext) w._ext = true;
    Sc.viewCfg = w;
  } catch (e) { }
};
if (HAS_DOM) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install); else install(); }

B.music = {
  T, available: AVAIL,
  state: () => ({ on: !!S().music, playing: !!E.timer, mood: E.mood, label: label(E.mood), broken: E.broken }),
  sync: () => sync(false),
  _E: E, _tick: tick, _poll: poll, _items: cfgItems
};
})();
