/* BoboLife — o estúdio: transforma uma faixa (semente, gênero, clima e quatro versos) em música de 15 a 25 segundos.
   Tudo é gerado na hora, sem arquivo de som. A mesma faixa toca sempre igual; faixas diferentes saem diferentes.
   Parte 1 (teoria, pura, roda no node): separa as sílabas dos versos, encaixa no ritmo do gênero, escreve a melodia e o arranjo.
   Parte 2 (motor, só no navegador): instrumentos sintetizados e uma voz que canta as vogais dos versos; quem canta mal, desafina.
   Quem usa: js/sys/musica.js (B.sys.musicaSom). Não depende de js/music.js; só abaixa a trilha de fundo enquanto toca. */
'use strict';
(function () {
const B = window.B;
if (!B) return;
B.sys = B.sys || {};
const MS = B.sys.musicaSom = {};

// =====================================================================
// 1) SORTEIO COM SEMENTE
// =====================================================================
const hash = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const rng = seed => { let a = (seed >>> 0) || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const pick = (r, a) => a[Math.floor(r() * a.length) % a.length];
const pc = m => ((m % 12) + 12) % 12;
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
Object.assign(MS, { hash, rng, pick, pc, mtof });

// =====================================================================
// 2) SÍLABAS (para a voz cantar uma nota por sílaba)
// =====================================================================
const VOG = 'aáâãàeéêiíoóôõuúü';
const eV = c => !!c && VOG.includes(c);
const ACENTO = /[áâéêíóôú]/;
const TIL = /[ãõ]/;
const JUNTO = new Set(['ch', 'lh', 'nh', 'br', 'cr', 'dr', 'fr', 'gr', 'pr', 'tr', 'vr', 'bl', 'cl', 'fl', 'gl', 'pl', 'tl', 'qU', 'gU']);
const ATONAS = new Set('o a os as e de da do das dos em no na nos nas que se me te lhe um pra pro com por ou mas nem ao à num numa seu sua meu'.split(' '));
// separa uma palavra em sílabas: [{ s, a, z }] (a = início, z = fim) e devolve também o índice da tônica
const palavra = w0 => {
  let w = w0.toLowerCase();
  w = w.replace(/([qg])u(?=[eéêiíaáãoóô])/g, '$1U'); // o u de que, gui, qua fica com a consoante
  const nuc = [];
  for (let i = 0; i < w.length;) {
    if (!eV(w[i])) { i++; continue; }
    let j = i; while (eV(w[j])) j++;
    let k = i;
    while (k < j) {
      const a = w[k], b = w[k + 1], n1 = w[j], n2 = w[j + 1];
      let l = 1;
      if (k + 1 < j) {
        const run = w.slice(k, j);
        if ((a === 'ã' && (b === 'o' || b === 'e')) || (a === 'õ' && b === 'e')) l = 2;
        else if ((b === 'i' || b === 'u') && a !== b) {
          const fecha = k + 2 === j && (n1 === 'n' && n2 === 'h' || ('lrzmn'.includes(n1 || '-') && (!n2 || (!eV(n2) && n2 !== 'h'))));
          const iu = b === 'i' && run[2] === 'u';
          if (!fecha && !iu) l = 2;
        } else if ('iueo'.includes(a) && 'aeo'.includes(b) && k + 2 === j && /^s?$/.test(w.slice(j)) && ACENTO.test(w.slice(0, k))) l = 2; // história, sério, área
      }
      nuc.push([k, k + l]); k += l;
    }
    i = j;
  }
  if (!nuc.length) return { sil: [{ s: w0, a: 0, z: w0.length, n: [0, 0] }], ton: 0, w };
  const cut = [0];
  for (let q = 1; q < nuc.length; q++) {
    const a = nuc[q - 1][1], b = nuc[q][0], c = w.slice(a, b);
    if (c.length <= 1) cut.push(a);
    else if (JUNTO.has(c.slice(-2))) cut.push(b - 2);
    else cut.push(b - 1);
  }
  const sil = nuc.map((n, q) => ({ s: w0.slice(cut[q], cut[q + 1] ?? w0.length), a: cut[q], z: cut[q + 1] ?? w0.length, n }));
  let ton = sil.findIndex(x => ACENTO.test(w.slice(x.a, x.z)));
  if (ton < 0) ton = sil.findIndex(x => TIL.test(w.slice(x.a, x.z)));
  if (ton < 0) ton = sil.length === 1 ? 0 : /[aeo]s?$|[ae]m$|ens$/.test(w) ? sil.length - 2 : sil.length - 1;
  return { sil, ton, w };
};
const VMAP = { a: 'a', á: 'a', à: 'a', â: 'A', ã: 'A', e: 'e', ê: 'e', é: 'E', i: 'i', í: 'i', o: 'o', ô: 'o', õ: 'o', ó: 'O', u: 'u', ú: 'u', ü: 'u' };
const consoante = c => /^(ch|x|j|sh)/.test(c) ? 'x' : /^g[eiéêí]/.test(c) ? 'x' : /^(s|z|ç|c[eiéêí])/.test(c) ? 's' : /^[fv]/.test(c) ? 'f' : /^[tdpbkcqg]/.test(c) ? 't' : /^[mnlr]/.test(c) ? 'm' : '';
// verso → [{ s: pedaço do texto (com espaço e pontuação), v: vogal, w: vogal de saída, k: consoante de entrada, st: tônica }]
MS.silabas = verso => {
  const out = [];
  const toks = String(verso).match(/[\p{L}\p{M}'’-]+|[^\p{L}\p{M}'’-]+/gu) || [];
  let pausa = true;
  for (const tk of toks) {
    if (!/\p{L}/u.test(tk)) { if (out.length) out[out.length - 1].s += tk; if (/[,.;:!?…()"“”–]/.test(tk)) pausa = true; continue; }
    const p = palavra(tk), mono = p.sil.length === 1, frac = ATONAS.has(tk.toLowerCase());
    p.sil.forEach((x, i) => {
      const txt = p.w.slice(x.a, x.z), nv = p.w.slice(x.n[0], x.n[1]), ult = i === p.sil.length - 1, st = !frac && i === p.ton;
      let v = VMAP[nv[0]] || 'a', w = nv.length > 1 ? VMAP[nv[1]] || '' : '';
      if (nv.length > 1 && 'iu'.includes(nv[0]) && !'iu'.includes(nv[1])) { v = VMAP[nv[1]] || v; w = ''; }
      if (/^ã[oe]/.test(nv)) w = nv[1] === 'o' ? 'u' : 'i';
      if (ult && !st && !mono) v = v === 'e' ? 'i' : v === 'o' ? 'u' : v; // "saudade" termina em i, "carro" termina em u
      const nova = { s: x.s, v, w, k: consoante(txt), st: st ? 1 : 0, ab: !p.w.slice(x.n[1], x.z), vi: x.n[0] === x.a || (x.a === 0 && txt[0] === 'h'), p: i === 0 };
      const an = out[out.length - 1];
      // elisão: "que eu", "me esqueceu" viram uma sílaba só, como na fala
      if (i === 0 && !pausa && an && an.ab && nova.vi && !(an.st && nova.st) && !an.el) {
        an.s += nova.s; an.w = nova.w || ''; an.v = nova.st || !an.st ? nova.v : an.v; an.st = an.st || nova.st; an.ab = nova.ab; an.el = 1;
      } else out.push(nova);
      pausa = false;
    });
  }
  if (out.length && !out.some(x => x.st)) out[out.length - 1].st = 1;
  return out;
};
// parte que rima: da última vogal tônica até o fim (usada nos testes)
MS.rima = verso => {
  const ws = String(verso).toLowerCase().match(/[\p{L}]+/gu) || []; if (!ws.length) return '';
  const p = palavra(ws[ws.length - 1]), x = p.sil[p.ton];
  return p.w.slice(x.n[0]).normalize('NFD').replace(/[\u0300\u0301\u0302]/g, '').replace(/U/g, 'u');
};

// =====================================================================
// 3) HARMONIA
// =====================================================================
const CH = {
  maj: [0, 4, 7], min: [0, 3, 7], '7': [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], '6': [0, 4, 7, 9], m6: [0, 3, 7, 9], sus: [0, 5, 7], add9: [0, 4, 7, 14], m9: [0, 3, 7, 10, 14], m7b5: [0, 3, 6, 10], dim: [0, 3, 6, 9], '5': [0, 7]
};
const MAIOR = [0, 2, 4, 5, 7, 9, 11], MENOR = [0, 2, 3, 5, 7, 8, 10], MIXO = [0, 2, 4, 5, 7, 9, 10], LIDB = [0, 2, 4, 6, 7, 9, 10];
// notação curta: 'I', 'vi7'... → [semitons acima da tônica, tipo]
const G1 = { I: 0, II: 2, III: 4, IV: 5, V: 7, VI: 9, VII: 11, bII: 1, bIII: 3, bV: 6, bVI: 8, bVII: 10 };
const cifra = s => { const m = /^(b?[IViv]+)(.*)$/.exec(s); const up = m[1].replace(/[iv]+/, x => x.toUpperCase()); const min = /[iv]/.test(m[1].replace('b', '')); let q = m[2]; if (!q) q = min ? 'min' : 'maj'; else if (q === '7' && min) q = 'm7'; else if (q === '9' && min) q = 'm9'; else if (q === '6' && min) q = 'm6'; else if (q === 'M') q = 'maj7'; else if (q === '9') q = 'add9'; else if (q === 'o') q = 'dim'; else if (q === '%') q = 'm7b5'; return [G1[up], q]; };
const prog = s => s.trim().split(/\s+/).map(cifra);

// =====================================================================
// 4) OS GÊNEROS
// bpm · nb: compassos por verso · st: passos por compasso (16 ou 12) · tr: 12 passos em tercina (12/8); sem ele, 3/4
// rep: repete os dois últimos versos · ac: onde a letra gosta de cair · mel: jeito da melodia
// p: progressões de 8 acordes (2 por verso), por clima; "m" no fim da chave = tom menor
// =====================================================================
const PG = {};
const def = (k, o) => { PG[k] = o; };
def('funk', { bpm: 130, nb: 2, st: 16, u: 2, ac: '9..5..9.7.8.8...', mel: { rep: 0.05, amp: 0.55, leap: 1.1, c: -1 }, menor: 1, p: { x: ['i i bVI bVII i i bVI V7', 'i bVII i bVII bVI bVII i i', 'i iv i V7 i iv V7 i'] }, lead: 'flauta' });
def('sertanejo', { bpm: 132, nb: 2, st: 16, u: 2, ac: '9.6.6.7.8.6.6...', mel: { rep: 0.5, amp: 1, leap: 1, c: 1 }, p: { x: ['I V vi IV I V IV V', 'I IV V I vi IV V I', 'IV V I vi IV V I I'] }, lead: 'sanfona', terca: 1 });
def('guarania', { bpm: 104, nb: 2, st: 12, u: 2, ac: '9.6.7.6.7.5.', mel: { rep: 0.55, amp: 1.15, leap: 1, c: 1 }, p: { x: ['I V V7 I I7 IV V7 I', 'I vi ii7 V7 I vi V7 I', 'vi IV I V vi IV V7 I'] }, lead: 'viola', terca: 1 });
def('pagode', { bpm: 92, nb: 1, st: 16, u: 1, rep: 1, sw: 0.12, ac: '8.787..7.78.7...', mel: { rep: 0.42, amp: 0.95, leap: 1, c: 0 }, p: { x: ['IM VI7 ii7 V7 iii7 VI7 ii7 V7', 'I6 vi7 ii7 V7 IM I7 IVM V7', 'IVM V7 iii7 vi7 ii7 V7 I6 I6'], triste: ['vi7 ii7 V7 IM IVM iii7 ii7 V7', 'IM iii7 IVM iv6 iii7 VI7 ii7 V7'] }, lead: 'cavaco', coro: 1 });
def('rock', { bpm: 146, nb: 2, st: 16, u: 2, ac: '9.7.8.7.8.7.7...', mel: { rep: 0.28, amp: 1, leap: 0.8, c: 2 }, p: { x: ['I V vi IV I V IV IV', 'I bVII IV I I bVII IV V', 'vi IV I V vi IV V V'], menor: ['i bVI bIII bVII i bVI bVII bVII', 'i bVII bVI bVII i bVII bVI V'] }, lead: 'guitarra' });
def('mpb', { bpm: 70, nb: 1, st: 16, u: 1, sw: 0.06, ac: '7.88..8.78.8....', mel: { rep: 0.5, amp: 0.85, leap: 0.9, c: -1 }, p: { x: ['IM VI7 ii9 V7 IM bVII7 VI7 II7', 'IM bIIIo ii7 V7 iii7 VI7 ii7 V7', 'ii9 V7 IM IVM vii% III7 vi7 V7'], triste: ['i9 i9 iv7 bVII7 bIIIM bVIM ii% V7', 'IM IVM iii7 iv6 IM VI7 ii7 bII7'] }, lead: 'flauta' });
def('pop', { bpm: 122, nb: 2, st: 16, u: 2, ac: '8..8..8.7.7.7...', mel: { rep: 0.45, amp: 1.05, leap: 0.8, c: 2 }, p: { x: ['I V vi IV I V vi IV', 'vi IV I V vi IV I V', 'IV I V vi IV I V V', 'I iii vi IV I iii IV V'] }, lead: 'brilho' });
def('trap', { bpm: 140, nb: 2, st: 16, u: 1, ac: '8.77.7.8.77.7...', mel: { rep: -0.05, amp: 0.4, leap: 1.4, c: -2 }, menor: 1, p: { x: ['i i bVI bVI i i V7 V7', 'i bVI bIII bVII i bVI iv V7', 'i iv i iv bVI V7 i i'] }, lead: 'sino' });
def('forro', { bpm: 104, nb: 1, st: 16, u: 1, rep: 1, sw: 0.08, ac: '9.67.7..9.67.7..', mel: { rep: 0.4, amp: 1, leap: 1, c: 1, modo: LIDB }, p: { x: ['I bVII I bVII I IV bVII I', 'I I bVII bVII I I V7 I', 'I IV I V7 I IV V7 I'], triste: ['I V7 I I7 IV I V7 I', 'vi ii V7 I vi ii V7 I'] }, lead: 'sanfona' });
def('gospel', { bpm: 66, nb: 1, st: 12, tr: 1, u: 1, ac: '9.67.68.67..', mel: { rep: 0.45, amp: 1.1, leap: 0.8, c: 1 }, p: { x: ['I V vi IV I V IV V', 'I iii vi IV ii V I I', 'IV I V vi IV I V V'] }, lead: 'piano', coro: 1 });
def('eletronica', { bpm: 126, nb: 2, st: 16, u: 2, ac: '8..8..8...8.....', mel: { rep: 0.35, amp: 1, leap: 0.8, c: 2 }, menor: 1, p: { x: ['i bVI bIII bVII i bVI bIII bVII', 'bVI bVII i i bVI bVII bIII bVII', 'i bVII bVI bVII i bVII bVI bVII'], maior: ['vi IV I V vi IV I V'] }, lead: 'serra' });
def('axe', { bpm: 138, nb: 2, st: 16, u: 2, ac: '9..7..8.8..7....', mel: { rep: 0.35, amp: 1, leap: 0.9, c: 2 }, p: { x: ['I IV V IV I IV V V', 'I V IV V I V IV V', 'I I IV IV V V I V'] }, lead: 'metais', coro: 1 });
def('brega', { bpm: 86, nb: 1, st: 16, u: 1, rep: 1, ac: '8..8..8.7..7....', mel: { rep: 0.4, amp: 1.05, leap: 0.9, c: 1 }, p: { x: ['vi IV I V vi IV V V', 'I V vi IV I V IV V'], menor: ['i bVII bVI V7 i bVII bVI V7'] }, lead: 'teclado' });
def('bolero', { bpm: 122, nb: 2, st: 16, u: 2, ac: '9...7.6.7.6.....', mel: { rep: 0.5, amp: 1.2, leap: 0.9, c: 1 }, menor: 1, p: { x: ['i iv V7 i i7 iv V7 i', 'i bVII bVI V7 i iv V7 i'] }, lead: 'teclado', terca: 1 });
def('infantil', { bpm: 118, nb: 2, st: 16, u: 2, ac: '9.6.8.6.9.6.8...', mel: { rep: 0.4, amp: 0.9, leap: 0.8, c: 0, penta: 1 }, p: { x: ['I I V V I IV V I', 'I IV I V I IV V7 I', 'I vi IV V I vi V7 I'] }, lead: 'xilo', coro: 1 });
MS.PG = PG;
// o clima escolhe a variação: sertanejo e brega de chorar mudam de ritmo; os outros mudam de tom, andamento e acordes
const ESTILO = (g, c) => g === 'sertanejo' && c === 'chorar' ? 'guarania' : g === 'brega' && c === 'chorar' ? 'bolero' : PG[g] ? g : 'pop';
const VEL = { chorar: 0.94, dancar: 1.05, cantar: 1, raiva: 1.04 };
MS.estilo = ESTILO;

// =====================================================================
// 5) MELODIA
// =====================================================================
const FORMAS = [['P', 'P2', 'Q', 'Q0'], ['P', 'Q2', 'P', 'Q0'], ['P', 'P2', 'Q', 'P0'], ['P', 'P2', 'Q', 'Q0']];
const GUIA = {
  P: [[0, 4, 7, 4], [7, 7, 4, 2], [4, 5, 7, 4], [0, 2, 4, 7], [7, 9, 7, 4], [-3, 0, 4, 4], [4, 2, 0, 4]],
  Q: [[7, 9, 12, 9], [9, 12, 9, 7], [4, 7, 12, 7], [12, 11, 9, 7], [7, 7, 9, 12]]
};
const curva = (a, x) => { const p = Math.min(0.9999, Math.max(0, x)) * (a.length - 1), i = Math.floor(p), f = p - i; return a[i] * (1 - f) + a[i + 1] * f; };
const FORCA16 = [1, 0, 0.35, 0.05, 0.7, 0, 0.35, 0.05, 0.9, 0, 0.35, 0.05, 0.7, 0, 0.35, 0.05];
const FORCA34 = [1, 0, 0.3, 0, 0.7, 0, 0.3, 0, 0.7, 0, 0.3, 0];
const FORCA128 = [1, 0.1, 0.25, 0.7, 0.1, 0.25, 0.9, 0.1, 0.25, 0.7, 0.1, 0.25];
const forca = (P, s) => (P.st === 16 ? FORCA16 : P.tr ? FORCA128 : FORCA34)[s % P.st];
// encaixa as sílabas nos passos do verso: tônica em tempo forte, espaçamento natural, última tônica perto do fim
const ritmo = (sy, P, W) => {
  const SL = P.st * P.nb, N = sy.length;
  let ult = 0; sy.forEach((x, i) => { if (x.st) ult = i; });
  const sobra = N - 1 - ult; // sílabas depois da última tônica
  let u = P.u;
  const fimMax = SL - Math.max(2, Math.round(SL * 0.1));
  if (N > Math.floor(fimMax / u) * 0.92) u = 1;
  const alvo = Math.min(SL * 0.75, Math.max(SL * 0.4, (N - 1) * (P.st === 12 ? 2.2 : SL > 16 ? 2.7 : 1.45)));
  const D = Math.max(u, alvo / Math.max(1, ult));
  const INF = 1e9, C = [], R = [];
  for (let k = 0; k < N; k++) { C.push(new Array(SL).fill(INF)); R.push(new Array(SL).fill(-1)); }
  const no = (k, s) => { const f = forca(P, s); return W[s] + (sy[k].st ? (1 - f) * 0.9 : f * 0.3) + (k === ult ? Math.abs(s - alvo) / SL * 7 : 0); };
  for (let s = 0; s <= Math.min(SL * 0.22, 6); s += u) C[0][s] = no(0, s) + s * 0.1;
  for (let k = 1; k < N; k++) {
    const id = D * (sy[k - 1].st ? 1.25 : 0.85);
    for (let s = k * u; s <= fimMax; s += u) {
      let b = INF, q = -1;
      for (let p = Math.max(0, s - Math.ceil(D * 2.6) - 2); p <= s - u; p++) {
        if (C[k - 1][p] >= INF) continue;
        const x = C[k - 1][p] + Math.abs(Math.log2((s - p) / id)) * 1.3;
        if (x < b) { b = x; q = p; }
      }
      if (q >= 0) { C[k][s] = b + no(k, s); R[k][s] = q; }
    }
  }
  let best = INF, s = -1;
  for (let x = 0; x < SL; x++) if (C[N - 1][x] < best) { best = C[N - 1][x]; s = x; }
  const on = new Array(N);
  if (s < 0) { for (let k = 0; k < N; k++) on[k] = Math.min(SL - 1, Math.round(k * (SL - 2) / N)); } // verso comprido demais: distribui
  else for (let k = N - 1; k >= 0; k--) { on[k] = s; s = R[k][s]; }
  void sobra;
  return on.map((a, k) => ({ a, d: k + 1 < N ? on[k + 1] - a : Math.max(2, Math.min(SL - a - (P.st === 12 ? 1 : 1), P.nb > 1 ? 8 : 5)) }));
};
// notas da escala naquele acorde (o acorde manda: a terça maior do V7 no tom menor entra no lugar da vizinha)
const escala = (ton, base, ch) => {
  const s = new Set(base.map(x => pc(ton + x)));
  for (const t of ch.t) if (!s.has(t)) { const a = pc(t + 1), b = pc(t - 1); if (s.has(a) && !ch.t.includes(a)) s.delete(a); else if (s.has(b) && !ch.t.includes(b)) s.delete(b); s.add(t); }
  return s;
};
const melodia = (r, sy, on, P, x) => {
  // x: { ton, base, chAt(passo), guia, fim: 'aberto'|'tonica'|'', lo, hi, ns (ruído por nota, igual para versos do mesmo motivo) }
  const N = sy.length, SL = P.st * P.nb, M = P.mel;
  let ult = 0; sy.forEach((s, i) => { if (s.st) ult = i; });
  const cand = []; for (let m = x.lo; m <= x.hi; m++) cand.push(m);
  const cost = [], back = [];
  for (let k = 0; k < N; k++) {
    const ch = x.chAt(on[k].a), esc = escala(x.ton, x.base, ch), f = forca(P, on[k].a), lon = on[k].d >= (P.nb > 1 ? 6 : 4), g = x.ton + curva(x.guia, on[k].a / SL);
    cost.push([]); back.push([]);
    cand.forEach((m, i) => {
      const c = pc(m);
      if (!esc.has(c)) { cost[k][i] = 1e9; back[k][i] = -1; return; }
      const doAc = ch.t.includes(c);
      let v = Math.abs(m - g) * 0.2 + x.ns[(m * 7 + Math.floor(on[k].a / 2) * 13) % x.ns.length] * 0.55;
      if (!doAc) { v += f * 1.1 + (lon ? 1.6 : 0) + 0.12; if (ch.t.includes(pc(c - 1))) v += 0.5 + (lon ? 2 : 0); }
      if (M.penta && [5, 11].includes(pc(m - x.ton))) v += 0.8;
      if (k >= ult) {
        const d = pc(m - x.ton);
        if (x.fim === 'tonica') v += d === 0 ? 0 : 6; else if (!doAc) v += 2.2;
        if (x.fim === 'aberto' && d === 0) v += 1.4;
      }
      let b = 1e9, q = -1;
      if (!k) { b = 0; q = -2; } else for (let j = 0; j < cand.length; j++) {
        const c0 = cost[k - 1][j]; if (c0 >= 1e9) continue;
        const d = Math.abs(m - cand[j]);
        const t = d === 0 ? M.rep : d <= 2 ? 0 : d <= 4 ? 0.35 : d === 5 ? 0.8 : d === 6 ? 2 : d === 7 ? 1.2 : 2 + (d - 7) * 0.9;
        const y = c0 + t * (d > 2 ? M.leap : 1);
        if (y < b) { b = y; q = j; }
      }
      cost[k][i] = b + v; back[k][i] = q;
    });
  }
  let bi = 0; for (let i = 1; i < cand.length; i++) if (cost[N - 1][i] < cost[N - 1][bi]) bi = i;
  const ms = new Array(N); for (let k = N - 1; k >= 0; k--) { ms[k] = cand[bi]; bi = back[k][bi]; if (bi < 0) bi = 0; }
  return ms;
};
const nota = vs => { // o quanto a melodia é cantável
  const ms = vs.flatMap(v => v.map(n => n.m)); const mn = Math.min(...ms), mx = Math.max(...ms), rg = mx - mn, dist = new Set(ms).size;
  let rep = 0, big = 0, tot = 0, run = 0, mrun = 0;
  for (const v of vs) { run = 0; for (let i = 1; i < v.length; i++) { const d = Math.abs(v[i].m - v[i - 1].m); tot++; if (!d) { rep++; run++; mrun = Math.max(mrun, run); } else run = 0; if (d > 7) big++; } }
  const topo = vs.map(v => Math.max(...v.map(n => n.m)));
  return -(rg < 7 ? (7 - rg) * 0.8 : rg > 14 ? (rg - 14) * 0.7 : 0) - (dist < 5 ? (5 - dist) : 0) - Math.max(0, rep / tot - 0.3) * 6 - big * 0.8 - Math.max(0, mrun - 2) * 0.9 + (topo.indexOf(mx) >= 1 ? 0.6 : 0);
};
const VOZ = { m: 55, f: 65, k: 70 }; // centro da voz (nota MIDI): homem, mulher, criança
// o tema: tom, acordes e melodia de cada verso. Não depende do arranjo, e por isso a versão de elevador é reconhecível
MS.tema = o => {
  const seed = (o.seed >>> 0) || 1, es = ESTILO(o.g, o.c), P = PG[es], r = rng(seed ^ hash(es));
  const triste = o.c === 'chorar', brabo = o.c === 'raiva';
  let banco = P.p.x;
  if (triste && P.p.triste && r() < 0.75) banco = P.p.triste;
  if ((triste || brabo) && P.p.menor && r() < 0.7) banco = P.p.menor;
  if (o.c === 'cantar' && P.p.maior && r() < 0.5) banco = P.p.maior;
  if (!P.menor && !P.p.menor && triste && ['pop'].includes(es) && r() < 0.5) banco = ['vi IV I V vi IV I V'];
  const txt = pick(r, banco), ps = prog(txt), menor = /(^| )i[79]?( |$)/.test(txt);
  const base = menor ? MENOR : P.mel.modo && !triste ? P.mel.modo : MAIOR;
  const cen = (VOZ[o.voz && o.voz.k ? 'k' : o.voz && o.voz.g === 'f' ? 'f' : 'm']) + (P.mel.c || 0);
  const lin = o.v.map(MS.silabas), SL = P.st * P.nb;
  let melhor = null;
  for (let tent = 0; tent < 12; tent++) {
    const q = rng(seed + tent * 7919), ton = cen - 5 + Math.floor(q() * 6);
    const ch = ps.map(([g, t]) => ({ r: pc(ton + g), q: t, t: CH[t].map(z => pc(ton + g + z)) }));
    // o último verso sempre volta para casa: dominante e depois a tônica
    if (ch[7].r === pc(ton + 7)) ch[6] = ch[7];
    const tq = menor ? 'min' : es === 'mpb' || es === 'pagode' ? 'maj7' : 'maj'; ch[7] = { r: pc(ton), q: tq, t: CH[tq].map(z => pc(ton + z)) };
    const forma = pick(q, FORMAS), nr = {}, gu = {}, wn = {};
    for (const L of ['P', 'Q']) { gu[L] = pick(q, GUIA[L]).map(z => 4 + (z - 4) * P.mel.amp); nr[L] = Array.from({ length: 97 }, () => q()); }
    for (const L of ['P', 'Q']) wn[L] = Array.from({ length: SL }, (_, s) => { const a = P.ac[s % P.ac.length]; return (a === '.' ? 0.75 : (9 - +a) * 0.09) + q() * 0.4; });
    const vs = lin.map((sy, i) => {
      const f = forma[i % 4], L = f[0], fim = i % 4 === 3 ? 'tonica' : f[1] === '2' ? 'aberto' : '';
      const g = gu[L].slice(); if (fim === 'tonica') { g[2] = Math.min(g[2], 7); g[3] = 0; } else if (fim === 'aberto') g[3] = Math.max(2, g[3] - 2);
      const on = ritmo(sy, P, wn[L]);
      const ms = melodia(q, sy, on, P, { ton, base, chAt: s => ch[(i * 2 + (s >= SL / 2 ? 1 : 0)) % ch.length], guia: g, fim, lo: Math.max(ton - 5, cen - 10), hi: Math.min(ton + 13, cen + 11), ns: nr[L] });
      return on.map((n, k) => ({ a: n.a, d: n.d, m: ms[k], y: sy[k] }));
    });
    const s = nota(vs);
    if (!melhor || s > melhor.s) melhor = { s, vs, ton, ch, forma };
  }
  return { es, P, menor, base, ton: melhor.ton, ch: melhor.ch, vs: melhor.vs, SL, forma: melhor.forma, nota: melhor.s, seed, vel: VEL[o.c] || 1 };
};

// =====================================================================
// 6) ARRANJOS
// Cada arranjo escreve eventos: { t (segundos), i (instrumento), m (nota) ou nada, d (duração), v (volume), b (canal) }
// =====================================================================
const near = (p, c) => (c - 6) + pc(p - (c - 6));
const low = (p, lo) => lo + pc(p - lo);
const abre = (ch, c, n) => { let t = ch.t.slice(); if (n && t.length > n) t = [t[1], t[2], t[3], t[4]].filter(x => x != null).slice(0, n); return [...new Set(t.map(x => near(x, c)))].sort((a, b) => a - b); };
const arr = {};
// x: { s: passo → segundos, bar, sec, i0 (primeiro compasso da seção), ul (último), f (força 0..1), ch(passo), nx (próximo acorde), r, E (empilha) }
const bat = (x, inst, pat, v = 1, b = 'bat') => { for (let s = 0; s < x.st; s++) { const c = pat[s % pat.length]; if (c && c !== '.') x.E({ t: x.s(s), i: inst, v: v * (+c / 9), b, d: 0.1 }); } };
const baixo = (x, inst, pat, o = {}) => {
  const lo = o.lo || 33, n = pat.length;
  for (let s = 0; s < x.st; s++) {
    const c = pat[s % n]; if (!c || c === '.' || c === '-') continue;
    let e = s + 1; while (e < x.st && pat[e % n] === '-') e++;
    const ch = x.ch(s), R = low(ch.r, lo), q = ch.t[2] ?? pc(ch.r + 7);
    const m = c === 'R' ? R : c === 'O' ? R + 12 : c === 'F' ? low(q, lo) : c === 'T' ? R + pc(ch.t[1] - ch.r) : c === 'a' ? low(x.nx.r, lo) + (x.r() < 0.5 ? -1 : 1) : R;
    x.E({ t: x.s(s), i: inst, m, d: (x.s(e) - x.s(s)) * (o.leg || 0.92), v: o.v || 0.5, b: 'bai' });
  }
};
const base = (x, inst, pat, o = {}) => {
  for (let s = 0; s < x.st; s++) {
    const c = pat[s % pat.length]; if (!c || c === '.' || c === '-') continue;
    let e = s + 1; while (e < x.st && pat[e % pat.length] === '-') e++;
    const d = o.d ? o.d : (x.s(e) - x.s(s)) * 0.95, vs = o.ac === 5 ? [low(x.ch(s).r, o.c || 40), low(x.ch(s).r, o.c || 40) + 7, low(x.ch(s).r, o.c || 40) + 12] : abre(x.ch(s), o.c || 60, o.n);
    const L = o.up && s % 4 === 2 ? vs.slice().reverse() : vs;
    L.forEach((m, k) => x.E({ t: x.s(s) + k * (o.str || 0), i: inst, m, d, v: (o.v || 0.2) * (+c / 9), b: o.b || 'hrm', h: o.h }));
  }
};
const arpejo = (x, inst, pat, o = {}) => { // dígito = nota do acorde aberto
  for (let s = 0; s < x.st; s++) {
    const c = pat[s % pat.length]; if (c === '.' || c == null) continue;
    const vs = abre(x.ch(s), o.c || 60), z = vs.concat(vs.map(m => m + 12), vs.map(m => m + 24)), m = z[Math.min(z.length - 1, +c)];
    x.E({ t: x.s(s), i: inst, m, d: o.d || (x.s(s + 2) - x.s(s)) * 1.6, v: (o.v || 0.2) * (s % 4 ? 0.8 : 1), b: o.b || 'hrm' });
  }
};
const chao = (x, inst, o = {}) => { // acorde sustentado
  const m = x.st / 2, segs = x.ch(0) === x.ch(m) ? [[0, x.st]] : [[0, m], [m, x.st]];
  for (const [a, b] of segs) abre(x.ch(a), o.c || 60, o.n).forEach(n => x.E({ t: x.s(a), i: inst, m: n, d: (x.s(b) - x.s(a)) * 0.98, v: o.v || 0.1, b: 'pad' }));
};
const quente = x => x.sec === 2 || x.sec === 3 || x.sec === 'r'; // a parte que cresce

arr.funk = x => {
  const cheio = x.sec !== 'in' || x.bar % 2 === 1;
  bat(x, 'bumbo', '9.......8.8.....', 1); bat(x, 'caixa', '...7..7.....8...', 0.75); bat(x, 'palma', '............7...', 0.5);
  if (cheio) { bat(x, 'conga', '..............76', 0.6); bat(x, 'chim', '..5...5...5...5.', 0.5); }
  if (quente(x)) bat(x, 'agogo', '7..5..6.....5...', 0.35);
  baixo(x, 'b808', x.bar % 2 ? 'R--.....R.R-....' : 'R-------R.R-----', { v: 0.62, lo: 33 });
  base(x, 'facada', x.bar % 2 ? '......7.....7...' : '7...............', { v: 0.2, c: 62, d: 0.12 });
};
arr.sertanejo = x => {
  bat(x, 'bumbo', '9.......8.....5.', 0.85); bat(x, 'caixa', x.ul && quente(x) ? '....8.......8.77' : '....7.......8...', 0.55); bat(x, 'chim', '6.4.6.4.6.4.6.4.', 0.4);
  baixo(x, 'bdedo', 'R-----F.R-----a.', { v: 0.55 });
  base(x, 'aco', '9.7..67.8.7..67.', { v: 0.17, c: 60, str: 0.011, up: 1, d: 0.35 });
  if (x.sec === 'in' || quente(x)) chao(x, 'sanfona', { v: 0.05, c: 62 });
};
arr.guarania = x => {
  bat(x, 'bumbo', '7...........', 0.6); if (x.sec !== 0 && x.sec !== 'in') bat(x, 'aro', '....6...6...', 0.45); bat(x, 'ganza', '5.3.4.3.4.3.', 0.35);
  baixo(x, 'bdedo', 'R-------F-a.', { v: 0.5 });
  arpejo(x, 'nailon', '0.1.2.3.2.1.', { v: 0.3, c: 55 }); base(x, 'aco', '....7...6...', { v: 0.12, c: 62, str: 0.014, d: 0.5 });
  if (quente(x)) chao(x, 'cordas', { v: 0.055, c: 62 });
};
arr.pagode = x => {
  bat(x, 'surdo', '4...9...4...9..3', 0.95); bat(x, 'tantan', '..5..5.4..5..5.4', 0.5);
  bat(x, 'pandeiro', '7356735673567356', 0.4); if (x.sec !== 0) bat(x, 'tamborim', '7.7.77.7.7.7.77.', 0.42);
  baixo(x, 'bdedo', 'R--FR---F--RF-a.', { v: 0.5 });
  base(x, 'cavaco', '7.6.76.6.7.6.76.', { v: 0.16, c: 69, str: 0.006, d: 0.13, up: 1 });
  base(x, 'nailon', '8--.6-.7--.6-...', { v: 0.12, c: 57, str: 0.008, d: 0.4 });
};
arr.rock = x => {
  const v = quente(x) || x.sec === 'in';
  if (x.i0) bat(x, 'prato', '9...............', 0.7);
  bat(x, 'bumbo', v ? '9.....7.9.7.....' : '9.......9.7.....', 1); bat(x, 'caixa', x.ul && x.sec !== 'fim' ? '....9.....7.9988' : '....9.......9...', 0.95); bat(x, 'chim', '8.6.8.6.8.6.8.6.', v ? 0.35 : 0.5);
  baixo(x, 'bpalheta', 'R.R.R.R.R.R.R.R.', { v: 0.55, leg: 1.7 });
  if (v) base(x, 'dist', '9-----7-9---7---', { v: 0.32, c: 40, ac: 5, b: 'gui' }); else base(x, 'dist', '8.6.8.6.8.6.8.6.', { v: 0.25, c: 40, ac: 5, d: 0.1, b: 'gui', h: 1 });
};
arr.mpb = x => {
  if (x.sec !== 'in') bat(x, 'aro', '7..7..7...7..7..', 0.45);
  bat(x, 'bumbo', '5..35..35..35..3', 0.45); bat(x, 'ganza', '5243524352435243', 0.3);
  baixo(x, 'bdedo', 'R--FF---R--FF---', { v: 0.48 });
  base(x, 'nailon', '8--7--.7-.7-.7--', { v: 0.2, c: 60, str: 0.006, d: 0.42, n: 4 });
  if (quente(x)) chao(x, 'cordas', { v: 0.045, c: 67, n: 3 });
};
arr.pop = x => {
  const v = quente(x);
  if (x.sec !== 'in') { bat(x, 'bumbo', v ? '9...9...9...9...' : '9.....7...8.....', 0.95); bat(x, 'palma', '....8.......8...', 0.65); }
  bat(x, 'chim', v ? '3.7.3.7.3.7.3.73' : '..5...5...5...5.', 0.45);
  baixo(x, 'bsinte', v ? 'R.OR.OR.R.OR.OR.' : 'R-----R---R-----', { v: 0.42, leg: 0.8 });
  arpejo(x, 'brilho', '0.2.3.2.4.2.3.1.', { v: 0.15, c: 62, d: 0.22 });
  chao(x, 'colchao', { v: v ? 0.075 : 0.055, c: 60 }); if (v) base(x, 'piano', '8--..7..8--..7..', { v: 0.14, c: 64, d: 0.35 });
};
arr.trap = x => {
  const a = x.bar % 2;
  if (x.sec !== 'in' || a) { bat(x, 'bumbo', a ? '9..7......8.....' : '9.....6...8..5..', 1); bat(x, 'caixa', '........9.......', 0.85); bat(x, 'palma', '........8.......', 0.5); }
  bat(x, 'chim', a ? '7.5.7.5.7.5.7.5.' : '7.5.755.7.5.7.5.', 0.5);
  if (a) [12, 12.667, 13.333, 14, 14.5, 15, 15.5].forEach((s, k) => x.E({ t: x.s(s), i: 'chim', v: 0.14 + k * 0.03, d: 0.05, b: 'bat' })); // o rufo de prato
  baixo(x, 'b808', a ? 'R--R------R-----' : 'R-----R---R--R--', { v: 0.72, lo: 28 });
  arpejo(x, 'sino', a ? '3..1..2...1.....' : '0..2..3...2..1..', { v: 0.13, c: 72, d: 0.5 }); chao(x, 'colchao', { v: 0.04, c: 55 });
};
arr.forro = x => {
  bat(x, 'zabumba', '9..8....9..8....', 1); bat(x, 'bacalhau', '..4...7...4...7.', 0.5); bat(x, 'triangulo', '4383438343834383', 0.32); if (quente(x)) bat(x, 'agogo', '7..5..6.7..5..6.', 0.22);
  baixo(x, 'bdedo', 'R--F----R--F--a.', { v: 0.55 });
  base(x, 'sanfona', '..7...7...7...76', { v: 0.09, c: 64, d: 0.11 }); base(x, 'nailon', '7..6..6.7..6..6.', { v: 0.09, c: 57, d: 0.2 });
};
arr.gospel = x => {
  const v = quente(x);
  if (v) { bat(x, 'bumbo', '9.....8..5..', 0.7); bat(x, 'caixa', '...7.....8..', 0.5); bat(x, 'chim', '632632632632', 0.3); if (x.i0) bat(x, 'prato', '7...........', 0.45); }
  else if (x.sec !== 'in') bat(x, 'aro', '...5.....5..', 0.35);
  baixo(x, 'bdedo', v ? 'R----FR---a.' : 'R-----R-----', { v: 0.42 });
  arpejo(x, 'piano', '0.12.13.12.1', { v: 0.2, c: 57, d: 0.7 }); base(x, 'piano', '8--...7--...', { v: 0.13, c: 64, d: 1 });
  chao(x, 'orgao', { v: v ? 0.075 : 0.05, c: 60 });
};
arr.eletronica = x => {
  const v = quente(x) || x.sec === 'in';
  if (x.i0 && v) bat(x, 'prato', '8...............', 0.55);
  if (v) { bat(x, 'bumbo', '9...9...9...9...', 1); bat(x, 'palma', '....8.......8...', 0.6); bat(x, 'aberto', '..7...7...7...7.', 0.45); baixo(x, 'bsinte', '..R...R...R...RO', { v: 0.45, leg: 1.6 }); base(x, 'serra', '9..8..8...8..8..', { v: 0.13, c: 64, d: 0.17 }); }
  else { bat(x, 'chim', '..5...5...5...5.', 0.4); bat(x, 'palma', x.sec === 1 && x.ul ? '6...6...7.7.8888' : '................', 0.5); chao(x, 'colchao', { v: 0.08, c: 60 }); baixo(x, 'bsinte', 'R---------------', { v: 0.3 }); }
  arpejo(x, 'brilho', v ? '0.23.1240.23.142' : '0..2..3...2..1..', { v: 0.12, c: 67, d: 0.16 });
  if (x.sec === 1 && x.ul) x.E({ t: x.s(0), i: 'subida', v: 0.16, d: x.s(x.st) - x.s(0), b: 'pad' });
};
arr.axe = x => {
  bat(x, 'surdo', '7...9...7...9.8.', 0.9); bat(x, 'bumbo', '9.......9.......', 0.6); bat(x, 'timbal', '8..7..8.4.8.7..5', 0.55); bat(x, 'caixa', '..4..45.7.4..456', 0.4); bat(x, 'chim', '6.4.6.4.6.4.6.4.', 0.35); if (x.i0) bat(x, 'prato', '7...............', 0.5);
  if (quente(x)) bat(x, 'agogo', '8.7..5.58.7..5..', 0.3);
  baixo(x, 'bdedo', 'R--F--R.R--F--a.', { v: 0.55 }); base(x, 'aco', '..8...8...8...8.', { v: 0.14, c: 66, str: 0.006, d: 0.09 });
  if (x.ul) base(x, 'metais', '........7..7..8.', { v: 0.1, c: 65, d: 0.14 }); else if (quente(x)) base(x, 'metais', '8--.............', { v: 0.08, c: 65, d: 0.25 });
};
arr.brega = x => {
  bat(x, 'bumbo', '9...8...9...8...', 0.95); bat(x, 'caixa', '...7..8....7..8.', 0.65); bat(x, 'palma', '......6.......6.', 0.4); bat(x, 'chim', '5353535353535353', 0.3); if (x.ul && quente(x)) bat(x, 'tom', '............7788', 0.6);
  baixo(x, 'bsinte', 'R--R--F.R--R--F.', { v: 0.45, leg: 0.8 });
  base(x, 'teclado', '....7.7.....7.7.', { v: 0.09, c: 67, d: 0.12 }); chao(x, 'cordas', { v: 0.055, c: 62 });
};
arr.bolero = x => {
  bat(x, 'bumbo', '7.......6...5...', 0.6); bat(x, 'bongo', '7.5.6.5.7.5.6.86', 0.5); bat(x, 'ganza', '5.3.5.3.5.3.5.3.', 0.35); if (x.sec !== 'in' && x.sec !== 0) bat(x, 'aro', '....6.......6...', 0.4);
  baixo(x, 'bdedo', 'R-------F---R-a.', { v: 0.5 }); arpejo(x, 'nailon', '0.1.2.1.3.2.1.2.', { v: 0.26, c: 57 }); chao(x, 'cordas', { v: quente(x) ? 0.07 : 0.045, c: 62 });
};
arr.infantil = x => {
  bat(x, 'bumbo', '6.......6.......', 0.5); bat(x, 'palma', '....7.......7...', 0.5); bat(x, 'ganza', '..5...5...5...5.', 0.35); if (quente(x)) bat(x, 'triangulo', '....6.......6.6.', 0.25);
  baixo(x, 'tuba', 'R---....F---....', { v: 0.5, lo: 36 }); base(x, 'uque', '....8.......8.7.', { v: 0.2, c: 67, str: 0.012, d: 0.25 }); arpejo(x, 'xilo', '0.2.1.2.0.2.1.2.', { v: 0.12, c: 72, d: 0.2 });
};
// ---------- as versões que perseguem você ----------
const VER = {
  // elevador: bossa morna, sem voz; quem canta é o vibrafone
  elev: { bpm: 104, nb: 2, st: 16, sw: 0.1, solo: 'vibra', mudo: 1, dois: 1, semIntro: 1, a: x => { bat(x, 'aro', '6..6..6...6..6..', 0.3); bat(x, 'ganza', '4.2.4.2.4.2.4.2.', 0.25); baixo(x, 'bdedo', 'R-----F-R-----a.', { v: 0.42 }); base(x, 'eletrico', '7--.6---..7--.6-', { v: 0.12, c: 62 }); chao(x, 'cordas', { v: 0.04, c: 67 }); } },
  // velório: órgão de igreja, devagar, só a primeira metade
  velo: { bpm: 72, nb: 2, st: 16, solo: 'igreja', mudo: 1, meio: 1, semIntro: 1, a: x => { chao(x, 'igreja', { v: 0.09, c: 55 }); baixo(x, 'igreja', 'R---------------', { v: 0.12, lo: 36 }); if (x.i0) bat(x, 'sinao', '9...............', 0.5); } },
  // toque de celular
  toque: { bpm: 150, nb: 2, st: 16, solo: 'bip', mudo: 1, dois: 1, meio: 1, semIntro: 1, a: x => { arpejo(x, 'bip', '0.1.2.1.0.1.2.1.', { v: 0.06, c: 60, d: 0.06 }); baixo(x, 'bip', 'R...R...R...R...', { v: 0.09, lo: 43, leg: 0.5 }); bat(x, 'chim', '..5...5...5...5.', 0.3); } },
  // caminhão do gás: caixinha de música saindo de uma corneta de lata
  gas: { bpm: 112, nb: 2, st: 16, solo: 'caixinha', mudo: 1, meio: 1, semIntro: 1, lata: 1, a: x => { arpejo(x, 'caixinha', '0...2...1...2...', { v: 0.12, c: 67, d: 0.4 }); if (x.i0) bat(x, 'buzina', x.sec === 0 ? '9.9.............' : '................', 0.5); } },
  // casamento: harpa e cordas
  casa: { bpm: 84, nb: 2, st: 16, solo: 'violino', mudo: 1, meio: 1, a: x => { arpejo(x, 'harpa', '0123432101234321', { v: 0.16, c: 57, d: 0.8 }); chao(x, 'cordas', { v: 0.09, c: 60 }); baixo(x, 'bdedo', 'R-------R-------', { v: 0.35 }); } },
  // karaokê: teclado barato e bateria de brinquedo
  karao: { bpm: 116, nb: 2, st: 16, solo: 'teclado', mudo: 1, meio: 1, a: x => { bat(x, 'bumbo', '9.......9.......', 0.7); bat(x, 'caixa', '....8.......8...', 0.5); bat(x, 'chim', '6.6.6.6.6.6.6.6.', 0.4); baixo(x, 'bsinte', 'R...F...R...F...', { v: 0.4 }); base(x, 'teclado', '..7...7...7...7.', { v: 0.08, c: 64, d: 0.1 }); } },
  // voz e violão, mais devagar: é assim que ela volta quando você envelhece
  acus: { bpm: 0, nb: 0, st: 0, leve: 1, a: x => { if (x.st === 12) arpejo(x, 'nailon', x.tr ? '012321012321' : '0.1.2.3.2.1.', { v: 0.32, c: 57 }); else arpejo(x, 'nailon', x.nb > 1 ? '0.1.2.1.3.2.1.2.' : '0.12.1320.12.132', { v: 0.3, c: 57 }); baixo(x, 'nailon', x.st === 12 ? 'R-----F-----' : 'R-------F-------', { v: 0.4, lo: 40 }); if (quente(x)) chao(x, 'cordas', { v: 0.035, c: 62 }); } },
  // jingle: ukulele, palma e assobio
  jingle: { bpm: 128, nb: 2, st: 16, assobio: 1, a: x => { bat(x, 'bumbo', '9.......9.......', 0.6); bat(x, 'palma', '....8.......8...', 0.6); bat(x, 'ganza', '5.4.5.4.5.4.5.4.', 0.3); base(x, 'uque', '9..7.77.9..7.77.', { v: 0.18, c: 67, str: 0.01, d: 0.25 }); baixo(x, 'bdedo', 'R---F---R---F-a.', { v: 0.5 }); arpejo(x, 'xilo', '0...2...3...2...', { v: 0.1, c: 72, d: 0.2 }); } },
  // o sample do futuro: a sua voz picotada em cima de uma batida que ainda não existe
  sample: { bpm: 134, nb: 2, st: 16, pica: 1, a: x => { const v = x.sec !== 'in' && x.sec !== 0; bat(x, 'bumbo', v ? '9...9..79...9...' : '9.......9.......', 1); bat(x, 'aberto', '..7...7...7...7.', 0.4); if (v) bat(x, 'palma', '....8.......8..5', 0.6); bat(x, 'agogo', '..5..4....5..4.6', 0.25); baixo(x, 'b808', v ? 'R-.R-.R-R-.R-.O.' : 'R-------R-------', { v: 0.55, lo: 33 }); base(x, 'serra', v ? '..7..7....7..7..' : '................', { v: 0.12, c: 64, d: 0.12 }); arpejo(x, 'bip', '0231021302310213', { v: 0.04, c: 72, d: 0.07 }); chao(x, 'colchao', { v: 0.05, c: 58 }); } }
};
MS.VER = Object.keys(VER);

// monta a música inteira. o = { seed, g, c, v: [4 versos], voz: { g:'m'|'f', k:criança, n:canto 0-100 }, voz2, coro, ver }
MS.compor = o => {
  const T = MS.tema(o), P0 = T.P, V = o.ver && VER[o.ver] ? VER[o.ver] : null, r = rng(T.seed ^ 0x5bd1e995);
  const nb = V && V.nb ? V.nb : P0.nb, st = V && V.st ? V.st : P0.st, tr = V && V.st ? 0 : P0.tr;
  const bpm = V && V.bpm ? V.bpm : P0.bpm * T.vel * (V && V.leve ? 0.92 : 1) * (0.97 + r() * 0.06), sw = V ? V.sw || 0 : P0.sw || 0;
  const ps = 60 / bpm / (tr ? 3 : 4), SL = st * nb, SL0 = T.SL, k = SL / SL0;
  const meio = V && V.meio, nV = meio ? 2 : 4;
  const sec = []; if (!(V && V.semIntro)) sec.push('in');
  for (let i = 0; i < nV; i++) sec.push(meio && i === 1 ? 3 : i);
  if (!V && P0.rep || (V && V.leve && P0.rep)) sec.push('r2', 'r3');
  sec.push('fim');
  const ev = [], falas = [], E = e => { if (Number.isFinite(e.t) && e.v > 0) ev.push(e); };
  const jeito = s => { const f = Math.floor(s); return sw && f % 2 === 1 ? s + sw : s; };
  let t0 = 0.06, vozN = [], voz2N = [], coroN = [], solo = [];
  const lead = V ? V.solo || 'flauta' : P0.lead, A = V ? V.a : arr[T.es] || arr.pop;
  const oit = { flauta: 12, sanfona: 12, viola: 12, cavaco: 12, guitarra: 12, brilho: 12, sino: 12, piano: 12, serra: 12, metais: 0, teclado: 12, xilo: 12, vibra: 12, igreja: 0, bip: 12, caixinha: 12, violino: 12 }[lead] ?? 0;
  const alto = o.voz && (o.voz.k || o.voz.g === 'f') ? 0 : 12;
  sec.forEach((S, si) => {
    const li = S === 'in' ? 0 : S === 'fim' ? 3 : S === 'r2' ? 2 : S === 'r3' ? 3 : S, bars = S === 'fim' ? 1 : nb, at = q => t0 + jeito(q) * ps;
    const chL = q => S === 'fim' ? T.ch0 || (T.ch0 = { r: pc(T.ton), q: T.menor ? 'min' : 'maj', t: CH[T.menor ? 'min' : 'maj'].map(z => pc(T.ton + z)) }) : T.ch[(li * 2 + (q >= SL / 2 ? 1 : 0)) % T.ch.length];
    if (S === 'fim') { // acorde final e silêncio
      const c = chL(0);
      if (V && V.semIntro && (o.ver === 'toque')) { /* toque de celular acaba seco */ } else {
        const inst = { funk: 'facada', sertanejo: 'aco', guarania: 'aco', pagode: 'cavaco', rock: 'dist', mpb: 'nailon', pop: 'piano', trap: 'sino', forro: 'sanfona', gospel: 'piano', eletronica: 'serra', axe: 'metais', brega: 'teclado', bolero: 'nailon', infantil: 'uque' }[T.es];
        const i2 = V ? { elev: 'vibra', velo: 'igreja', gas: 'caixinha', casa: 'harpa', karao: 'teclado', acus: 'nailon', jingle: 'uque', sample: 'serra' }[o.ver] || inst : inst;
        const vs = i2 === 'dist' ? [low(c.r, 40), low(c.r, 40) + 7, low(c.r, 40) + 12] : abre(c, i2 === 'cavaco' || i2 === 'uque' ? 69 : 60).concat(low(c.r, 72));
        const seco = ['facada', 'metais', 'cavaco', 'serra', 'sanfona'].includes(i2);
        vs.forEach((m, q) => E({ t: t0 + q * 0.018, i: i2, m, d: seco ? 0.35 : 1.8, v: 0.2, b: i2 === 'dist' ? 'gui' : 'hrm' }));
        if (!V || !V.mudo || o.ver === 'elev' || o.ver === 'karao') E({ t: t0, i: 'bdedo', m: low(c.r, 33), d: 1.2, v: 0.5, b: 'bai' });
        if (!V && !['mpb', 'guarania', 'gospel', 'bolero'].includes(T.es)) { E({ t: t0, i: T.es === 'pagode' || T.es === 'axe' ? 'surdo' : T.es === 'forro' ? 'zabumba' : 'bumbo', v: 0.9, d: 0.1, b: 'bat' }); if (['rock', 'axe', 'sertanejo', 'eletronica', 'pop'].includes(T.es)) E({ t: t0, i: 'prato', v: 0.5, d: 0.1, b: 'bat' }); }
        if (o.ver === 'jingle') E({ t: t0 + 0.25, i: 'sino', m: low(c.r, 84), d: 0.8, v: 0.3, b: 'sol' });
        if (T.es === 'infantil' && !V) E({ t: t0 + ps * 4, i: 'apito', m: 79, d: 0.45, v: 0.16, b: 'sol' });
      }
      t0 += st * ps * (o.ver === 'toque' ? 0.1 : 0.55); return;
    }
    const sN = S === 'r2' || S === 'r3' ? 'r' : S;
    for (let b = 0; b < bars; b++) {
      const b0 = b * st;
      A({ st, tr, nb, sec: sN, bar: b, i0: b === 0, ul: b === bars - 1, s: q => at(b0 + q), ch: q => chL(b0 + q), nx: b0 + st >= SL ? T.ch[(li * 2 + 2) % T.ch.length] : chL(b0 + st), r, E });
    }
    // melodia: cantada (com voz) ou tocada (introdução e versões sem voz)
    const L = T.vs[li], cantado = S !== 'in' && !(V && V.mudo), nn = L.map(n => ({ t: at(n.a * k), d: Math.max(0.09, n.d * k * ps * 0.93), m: n.m, y: n.y }));
    if (S === 'in' || (V && V.mudo)) {
      const ult = S === 'in' && !V ? nn.filter((_, q) => q % (nn.length > 9 ? 1 : 1) === 0) : nn;
      const up = lead === 'metais' || lead === 'igreja' ? alto : oit && alto ? 12 : lead === 'guitarra' && !alto ? 0 : oit && !alto ? (nn[0].m > 72 ? 0 : 12) : 0;
      if (S === 'in' && !V && P0.coro && ['pagode', 'axe'].includes(T.es)) { // "laiá laiá"
        coroN.push(...nn.map((n, q) => ({ t: n.t, d: n.d, m: n.m, y: { v: 'a', w: '', k: q % 2 ? '' : 'm', st: 1 } })));
      }
      ult.forEach(n => {
        solo.push({ t: n.t, m: n.m + up, d: n.d });
        E({ t: n.t, i: lead, m: n.m + up, d: Math.max(0.12, n.d), v: V ? 0.32 : 0.26, b: 'sol' });
        if ((P0.terca && !V) || (V && V.dois)) { const g = terca(T, li, n, k, SL0); if (g) E({ t: n.t, i: lead, m: g + up, d: Math.max(0.12, n.d), v: V ? 0.13 : 0.17, b: 'sol' }); }
      });
    }
    if (S === 'in') { t0 += SL * ps; return; }
    falas.push({ l: li, a: t0, z: t0 + SL * ps, s: nn.map(n => ({ t: n.t, d: n.d, s: n.y.s })) });
    if (cantado) {
      if (V && V.pica) { // sample: o começo do verso repetido em pedaços
        const p = nn.slice(0, 3); for (const off of [0, 6, 12, 16, 22, 28]) { const n = p[(off / 2) % p.length | 0] || p[0]; vozN.push({ t: at(off), d: ps * 2.2, m: n.m + (off % 12 === 0 ? 12 : 0), y: n.y }); }
      } else {
        vozN.push(...nn);
        const cresce = sN === 2 || sN === 3 || sN === 'r';
        if ((o.voz2 || P0.terca) && (cresce || (o.voz2 && P0.terca))) nn.forEach(n => { const g = terca(T, li, n, k, SL0); if (g) voz2N.push({ t: n.t, d: n.d, m: g, y: n.y }); });
        if ((P0.coro || o.coro) && cresce && !(V && V.leve)) coroN.push(...nn.map(n => ({ t: n.t + 0.012, d: n.d, m: n.m, y: n.y })));
        if (V && V.assobio) nn.forEach(n => E({ t: n.t, i: 'assobio', m: n.m + 12 + alto, d: n.d, v: 0.07, b: 'sol' }));
        // resposta do instrumento no fim do verso, no espaço em que a voz respira
        const fim = nn[nn.length - 1], livre = t0 + SL * ps - (fim.t + Math.min(fim.d, ps * 5));
        if (!V && !['trap', 'funk'].includes(T.es) && si % 2 === 0 && livre > ps * 3) {
          const c = T.ch[(li * 2 + 1) % T.ch.length], z = abre(c, lead === 'metais' ? 65 : 76); let q = Math.ceil((fim.a || 0) * 0 + (fim.t + Math.min(fim.d, ps * 5) - t0) / ps); q += q % 2;
          [0, 2, 1].forEach((g, j) => { const s = q + j * 2; if (s < SL - 0.5) E({ t: at(s), i: lead, m: z[g % z.length], d: ps * 1.8, v: 0.13, b: 'sol' }); });
        }
      }
    }
    t0 += SL * ps;
  });
  const cauda = o.ver === 'velo' || T.es === 'gospel' ? 2 : 1.3, dur = t0 + cauda;
  const vozes = [];
  if (vozN.length) vozes.push({ n: vozN, z: o.voz || { g: 'm', n: 60 }, g: 1, pan: 0, r: 0.2 });
  if (voz2N.length) vozes.push({ n: voz2N, z: o.voz2 || o.voz || { g: 'm', n: 70 }, g: o.voz2 ? 0.62 : 0.4, pan: 0.28, r: 0.25, se: 7 });
  if (coroN.length) for (const [d, p] of [[-9, -0.55], [8, 0.5]]) vozes.push({ n: coroN, z: { g: p < 0 ? 'm' : 'f', k: T.es === 'infantil', n: 92 }, g: 0.26, pan: p, r: 0.45, det: d, se: 11 + d, oit: p < 0 || T.es === 'infantil' ? 0 : 0 });
  return { es: T.es, ver: o.ver || '', bpm, ps, dur, ev, vozes, falas, tema: T, solo, lata: !!(V && V.lata), seed: T.seed };
};
// segunda voz: uma terça abaixo, dentro da escala do acorde
const terca = (T, li, n, k, SL0) => {
  const src = T.vs[li].find(z => z.y === n.y && z.m === n.m) || T.vs[li][0], ch = T.ch[(li * 2 + (src.a >= SL0 / 2 ? 1 : 0)) % T.ch.length], esc = escala(T.ton, T.base, ch);
  const c = [n.m - 4, n.m - 3, n.m - 5].filter(m => esc.has(pc(m))); if (!c.length) return null;
  return c.find(m => ch.t.includes(pc(m))) ?? c[0];
};

MS._teste = { palavra, ritmo, escala, PG, VER, CH };

// =====================================================================
// 7) MOTOR — a faixa inteira é calculada aqui mesmo, amostra por amostra, e só depois vai para o alto-falante.
// Sai igual em qualquer aparelho, não trava a tela (trabalha em fatias) e dá para medir no node.
// =====================================================================
const W = typeof window !== 'undefined' ? window : {};
const AC = W.AudioContext || W.webkitAudioContext || null;
MS.temSom = !!(AC && typeof document !== 'undefined' && document && document.addEventListener);
const SR = MS.SR = 32000, TL = 2048, TAU = Math.PI * 2;
const noop = () => { };
const ruidao = (() => { const q = rng(4242), a = new Float32Array(65536); for (let i = 0; i < a.length; i++) a[i] = q() * 2 - 1; return a; })();

// ondas: receita de harmônicos de cada timbre, sempre cortada antes do limite para não chiar
const serie = (n, f) => Array.from({ length: n }, (_, i) => f(i + 1));
const ONDA = {
  seno: [1], orgao: [1, 0.8, 0.5, 0.32, 0.05, 0.2, 0.02, 0.12], igreja: [1, 0.65, 0.35, 0.5, 0.12, 0.25, 0.04, 0.3, 0, 0.08], palheta: [0.7, 0.75, 0.85, 0.55, 0.6, 0.4, 0.4, 0.28, 0.22, 0.18, 0.13, 0.1, 0.08, 0.06, 0.05, 0.04],
  flauta: [1, 0.3, 0.13, 0.05, 0.03], teclado: [1, 0.08, 0.4, 0.05, 0.26, 0.03, 0.18, 0, 0.12, 0, 0.08], piano: [1, 0.6, 0.42, 0.3, 0.22, 0.16, 0.12, 0.09, 0.07, 0.05, 0.04, 0.03], tuba: [1, 0.7, 0.45, 0.25, 0.13, 0.07, 0.04], arco: [1, 0.62, 0.52, 0.4, 0.34, 0.25, 0.2, 0.16, 0.13, 0.1, 0.08, 0.06, 0.05, 0.04],
  metal: [0.7, 0.9, 1, 0.85, 0.7, 0.58, 0.45, 0.35, 0.27, 0.2, 0.15, 0.11, 0.08, 0.06], prega: serie(60, n => Math.pow(n, -0.95)), serra: serie(48, n => 1 / n), quad: serie(48, n => (n % 2 ? 1 / n : 0)), tri: serie(16, n => (n % 2 ? ((n - 1) / 2 % 2 ? -1 : 1) / (n * n) : 0))
};
const tabs = new Map();
const tabela = (k, f) => {
  const a = ONDA[k]; let n = Math.max(1, Math.min(a.length, Math.floor(SR * 0.45 / f))); if (n > 12) n -= n % 4;
  const id = k + n; let t = tabs.get(id); if (t) return t;
  t = new Float32Array(TL + 1); let s = 0;
  for (let h = 1; h <= n; h++) { const v = a[h - 1]; if (!v) continue; const w = TAU * h / TL; for (let i = 0; i < TL; i++) t[i] += v * Math.sin(w * i); s += v * v; }
  const g = 0.5 / Math.sqrt(s / 2); for (let i = 0; i < TL; i++) t[i] *= g; t[TL] = t[0]; tabs.set(id, t); return t;
};
// ---------- blocos: todos somam (ou filtram) dentro de um pedaço de som b ----------
const novo = seg => new Float32Array(Math.max(8, Math.ceil(seg * SR)));
const kx = seg => Math.exp(-1 / Math.max(1, seg * SR));
// oscilador com envelope: a ataque, q queda (constante de tempo), s sustento, d duração, r soltura. o: { det, vib, pe, pt }
const som = (b, onda, f, d, v, a, q, s, r, o = {}) => {
  const T = tabela(onda, f), n = b.length, na = Math.max(1, a * SR), nd = Math.max(na, d * SR), kq = kx(q), kr = kx(r), f0 = f * Math.pow(2, (o.det || 0) / 1200) * TL / SR, vib = o.vib || 0, pe = o.pe || 0, kp = pe ? kx(o.pt || 0.02) : 0;
  let ph = (o.ph || 0) * TL, e = 0, p = pe, inc = f0;
  for (let i = 0; i < n; i++) {
    if (i < na) e = i / na; else if (i < nd) e = s + (e - s) * kq; else { e *= kr; if (e < 0.0004) break; }
    if (pe) { p *= kp; inc = f0 * (1 + p); }
    if (vib && !(i & 31)) { const t = i / SR - (o.va || 0.15); inc = f0 * (1 + p + (t > 0 ? vib * Math.min(1, t * 6) * Math.sin(TAU * (o.vh || 5.4) * t) : 0)); }
    ph += inc; if (ph >= TL) ph -= TL; const j = ph | 0; b[i] += (T[j] + (T[j + 1] - T[j]) * (ph - j)) * e * v;
  }
  return b;
};
// pancada: seno (ou outra onda) que despenca de f0 para f1 e some
const pele = (b, f0, f1, td, tau, v, onda = 'seno') => { const T = tabela(onda, Math.min(f0, 2000)), n = b.length, k = kx(td), kt = kx(tau); let ph = 0, df = f0 - f1, e = v; for (let i = 0; i < n && e > 0.0002; i++) { ph += (f1 + df) * TL / SR; while (ph >= TL) ph -= TL; const j = ph | 0; b[i] += (T[j] + (T[j + 1] - T[j]) * (ph - j)) * e * (i < 24 ? i / 24 : 1); df *= k; e *= kt; } return b; };
// filtro (variável de estado): vai de f0 a f1 com constante tc
const passa = (b, tipo, f0, Q = 0.7, f1 = f0, tc = 0) => {
  let s1 = 0, s2 = 0, g = 0, a1 = 0, a2 = 0, a3 = 0; const k = 1 / Q, kt = tc ? Math.exp(-32 / (tc * SR)) : 0; let df = f0 - f1; const n = b.length, lp = tipo === 'lp', bp = tipo === 'bp';
  for (let i = 0; i < n; i++) {
    if (!(i & 31) && s1 < 1e-12 && s1 > -1e-12) s1 = s2 = 0; // número pequeno demais deixa a conta lenta
    if (!(i & 31) && (tc || !i)) { g = Math.tan(Math.PI * Math.min(0.47, Math.max(20, f1 + df) / SR)); a1 = 1 / (1 + g * (g + k)); a2 = g * a1; a3 = g * a2; df *= kt; }
    const x = b[i], v3 = x - s2, v1 = a1 * s1 + a2 * v3, v2 = s2 + a2 * s1 + a3 * v3; s1 = 2 * v1 - s1; s2 = 2 * v2 - s2; b[i] = lp ? v2 : bp ? v1 * k : x - k * v1 - v2;
  }
  return b;
};
// chiado filtrado que some: a base de toda caixa, prato e chocalho
let rseed = 7;
const chia = (b, v, tau, tipo, f, Q, at = 0) => { const n = Math.min(b.length, Math.ceil(tau * 7 * SR + at * SR)), t = new Float32Array(n), kt = kx(tau), na = Math.max(8, at * SR); rseed = (rseed * 7919 + 13) & 65535; let e = v * 1.6; for (let i = 0; i < n; i++) { t[i] = ruidao[(i + rseed) & 65535] * (i < na ? e * i / na : (e *= kt)); } passa(t, tipo, f, Q); for (let i = 0; i < n; i++) b[i] += t[i]; return b; };
// cordas dedilhadas (Karplus-Strong afinado): b brilho do ataque, a amortecimento, T quanto dura, p onde a corda é beliscada
const CORDA = {
  nailon: { b: 0.5, a: 0.4, T: 1.6, p: 0.24 }, aco: { b: 0.9, a: 0.24, T: 1.9, p: 0.16 }, cavaco: { b: 1, a: 0.3, T: 0.55, p: 0.13 }, viola: { b: 0.95, a: 0.22, T: 1.6, p: 0.14 }, uque: { b: 0.65, a: 0.4, T: 0.7, p: 0.22 },
  harpa: { b: 0.55, a: 0.3, T: 2.2, p: 0.32 }, bdedo: { b: 0.4, a: 0.4, T: 1.5, p: 0.26 }, bpalheta: { b: 0.85, a: 0.32, T: 1.4, p: 0.12 }, dist: { b: 0.9, a: 0.25, T: 4, p: 0.15 }
};
const corda = (k, m) => {
  const c = CORDA[k], f = mtof(m), P = SR / f - c.a, N = Math.max(3, Math.floor(P - 0.1)), fr = P - N, C = (1 - fr) / (1 + fr), T = c.T * Math.pow(2, (52 - m) / 28), len = Math.floor(SR * Math.min(3, T * 1.1 + 0.05)), y = new Float32Array(len), g = Math.pow(10, -3 / (f * T)), z = rng(m * 31 + k.length), cb = 0.1 + c.b * 0.9;
  let lp = 0, soma = 0, s0 = 0, ap = 0, pk = 0;
  for (let i = 0; i < N; i++) { const e = (i < c.p * N ? 1 : -c.p / (1 - c.p)) * 0.7 + (z() * 2 - 1) * 0.55 * c.b; lp += (e - lp) * cb; y[i] = lp; soma += lp; }
  for (let i = 0; i < N; i++) y[i] -= soma / N;
  for (let i = N; i < len; i++) { const s = g * ((1 - c.a) * y[i - N] + c.a * (i > N ? y[i - N - 1] : 0)); ap = C * s + s0 - C * ap; s0 = s; y[i] = ap; }
  for (let i = 0; i < len; i++) { const a = Math.abs(y[i]); if (a > pk) pk = a; } pk = 0.9 / (pk || 1); for (let i = 0; i < len; i++) y[i] *= pk * Math.min(1, (len - i) / 800, (i + 1) / 12);
  return y;
};
// ---------- instrumentos: devolvem o som pronto de uma nota, em volume 1. f: força de quem toca (0 fraco, 1 médio, 2 forte) ----------
const PERC = {
  bumbo: () => chia(pele(novo(0.42), 175, 50, 0.026, 0.1, 1.5), 0.45, 0.004, 'lp', 3500, 0.7),
  caixa: () => { const b = novo(0.32); chia(b, 0.9, 0.05, 'bp', 2200, 0.6); chia(b, 0.45, 0.035, 'hp', 5200, 0.7); return pele(b, 235, 182, 0.02, 0.035, 0.8, 'tri'); },
  palma: () => { const b = novo(0.28); [[0, 0.5], [0.011, 0.6], [0.023, 1]].forEach(([t, k]) => chia(b.subarray(Math.floor(t * SR)), k * 1.25, k === 1 ? 0.045 : 0.005, 'bp', 1500, 0.9)); return b; },
  chim: () => chia(novo(0.1), 0.75, 0.013, 'hp', 8200, 0.8),
  aberto: () => chia(novo(0.4), 0.65, 0.06, 'hp', 7400, 0.8),
  prato: () => chia(chia(novo(2), 0.5, 0.42, 'hp', 5200, 0.5), 0.3, 0.12, 'bp', 3600, 0.8),
  aro: () => pele(chia(novo(0.09), 1, 0.006, 'bp', 2800, 2.5), 1740, 1660, 0.02, 0.012, 0.8, 'tri'),
  ganza: () => chia(novo(0.14), 0.85, 0.016, 'bp', 6800, 0.8, 0.014),
  surdo: f => { const b = novo(f > 1 ? 0.75 : 0.35); pele(b, 98, 67, 0.05, f > 1 ? 0.17 : 0.06, 1.35); pele(b, 200, 135, 0.03, 0.04, 0.42); return chia(b, 0.4, 0.006, 'lp', 1300, 0.7); },
  tantan: () => chia(pele(novo(0.32), 225, 172, 0.03, 0.06, 1.1), 0.5, 0.004, 'bp', 1700, 1),
  pandeiro: f => { const b = chia(novo(0.2), 0.8, f > 1 ? 0.024 : 0.015, 'hp', 7000, 1.2); return f > 1 ? pele(b, 310, 255, 0.02, 0.03, 0.8) : b; },
  tamborim: () => chia(pele(novo(0.12), 740, 650, 0.01, 0.016, 1, 'tri'), 0.9, 0.007, 'bp', 3600, 1),
  conga: f => chia(pele(novo(0.32), f > 1 ? 340 : 255, f > 1 ? 305 : 228, 0.02, 0.055, 1.3), 0.6, 0.004, 'bp', 2100, 1),
  bongo: f => chia(pele(novo(0.2), f > 1 ? 530 : 395, f > 1 ? 495 : 372, 0.015, 0.032, 1.2), 0.5, 0.0035, 'bp', 2800, 1),
  timbal: f => chia(pele(novo(0.28), f > 1 ? 440 : 295, f > 1 ? 385 : 258, 0.02, 0.045, 1.2), 0.8, 0.007, 'bp', 2500, 0.9),
  tom: () => chia(pele(novo(0.45), 175, 108, 0.05, 0.09, 1.4), 0.4, 0.006, 'bp', 2000, 1),
  zabumba: () => chia(pele(novo(0.6), 135, 62, 0.045, 0.13, 1.5), 0.55, 0.006, 'lp', 1500, 0.7),
  bacalhau: () => chia(novo(0.1), 1.2, 0.011, 'bp', 3000, 1.1),
  triangulo: f => { const b = novo(f > 1 ? 0.6 : 0.12), t = f > 1 ? 0.11 : 0.016; pele(b, 4210, 4210, 1, t, 0.5); pele(b, 5870, 5870, 1, t * 0.9, 0.45); return pele(b, 7930, 7930, 1, t * 0.7, 0.3); },
  agogo: f => { const b = novo(0.3), g = f > 1 ? 1245 : 880; pele(b, g, g, 1, 0.05, 0.7, 'tri'); pele(b, g * 1.51, g * 1.51, 1, 0.035, 0.35); return pele(b, g * 2.62, g * 2.62, 1, 0.02, 0.2); },
  sinao: () => { const b = novo(3); [[1, 0.4, 0.8], [2, 0.5, 0.6], [2.4, 0.3, 0.45], [3, 0.22, 0.35], [4.5, 0.12, 0.2]].forEach(([k, a, z]) => pele(b, 196 * k, 196 * k, 1, z, a)); return b; },
  buzina: () => { const b = novo(0.16); som(b, 'quad', 587, 0.09, 0.5, 0.01, 1, 1, 0.012); return som(b, 'quad', 740, 0.09, 0.5, 0.01, 1, 1, 0.012); }
};
const NOTA = {
  b808: (f, d) => som(novo(d + 0.25), 'seno', f, d, 1.5, 0.004, 0.45, 0.5, 0.045, { pe: 1.3, pt: 0.016 }),
  bsinte: (f, d) => { const b = novo(d + 0.12); som(b, 'serra', f, d, 0.8, 0.005, 0.15, 0.7, 0.025); som(b, 'quad', f, d, 0.35, 0.005, 0.15, 0.7, 0.025, { det: -6 }); passa(b, 'lp', 2200, 1.3, 620, 0.09); return som(b, 'seno', f, d, 0.6, 0.006, 0.2, 0.7, 0.025); },
  tuba: (f, d) => som(novo(d + 0.2), 'tuba', f, d, 1.1, 0.025, 0.15, 0.65, 0.035),
  piano: (f, d) => { const b = novo(Math.min(2.4, d + 0.4)); som(b, 'piano', f, d, 0.9, 0.003, 0.32, 0.12, 0.08, { det: -2 }); som(b, 'piano', f, d, 0.55, 0.003, 0.4, 0.1, 0.08, { det: 3, ph: 0.3 }); passa(b, 'lp', Math.min(11000, 3200 + f * 6), 0.6, 1000 + f * 2.2, 0.22); return chia(b, 0.12, 0.006, 'bp', 1800, 0.8); },
  eletrico: (f, d) => { const b = novo(d + 0.35); som(b, 'seno', f, d, 1, 0.004, 0.45, 0.3, 0.07); som(b, 'seno', f * 2, d, 0.28, 0.004, 0.3, 0.3, 0.07); return som(b, 'seno', f * 7, 0.1, 0.22, 0.002, 0.05, 0, 0.03); },
  teclado: (f, d) => { const b = novo(d + 0.2), vb = d > 0.22 ? 0.009 : 0; som(b, 'teclado', f, d, 0.75, 0.01, 0.12, 0.8, 0.035, { det: -5, vib: vb, vh: 5.8, va: 0.1 }); som(b, 'teclado', f, d, 0.5, 0.01, 0.12, 0.8, 0.035, { det: 6, vib: vb, vh: 5.8, va: 0.1 }); return passa(b, 'lp', 6500, 0.7); },
  xilo: f => chia(pele(pele(novo(0.6), f, f, 1, 0.085, 1.3), f * 3.93, f * 3.93, 1, 0.022, 0.55), 0.4, 0.004, 'bp', 3400, 1),
  vibra: f => { const b = novo(1.6); pele(b, f, f, 1, 0.5, 1.25); pele(b, f * 4, f * 4, 1, 0.09, 0.4); for (let i = 0; i < b.length; i++) b[i] *= 1 + 0.2 * Math.sin(TAU * 5 * i / SR); return b; },
  sino: f => pele(pele(pele(novo(1.6), f, f, 1, 0.3, 1.2), f * 2.76, f * 2.76, 1, 0.11, 0.42), f * 5.4, f * 5.4, 1, 0.045, 0.22),
  caixinha: f => pele(pele(pele(novo(1.4), f, f, 1, 0.25, 1.2), f * 3, f * 3, 1, 0.09, 0.45), f * 6.2, f * 6.2, 1, 0.02, 0.28),
  bip: (f, d) => { const z = Math.max(0.03, d * 0.8); return som(novo(z + 0.04), 'quad', f, z, 0.75, 0.003, 0.5, 0.9, 0.006); },
  apito: (f, d) => { const b = novo(d + 0.12); return som(b, 'flauta', f * 1.6, d, 1, 0.03, 1, 1, 0.02, { pe: -0.45, pt: d * 0.5 }); },
  flauta: (f, d) => { const b = novo(d + 0.25); som(b, 'flauta', f, d, 1.1, 0.04, 0.2, 0.8, 0.045, { pe: -0.018, pt: 0.03, vib: d > 0.25 ? 0.007 : 0, vh: 5.2, va: 0.16 }); return chia(b, 0.2, 0.05, 'bp', Math.min(7000, f * 2.5), 1.2, 0.02); },
  assobio: (f, d) => { const b = novo(d + 0.2); som(b, 'seno', f, d, 1.1, 0.035, 1, 1, 0.035, { pe: -0.06, pt: 0.025, vib: 0.01, vh: 5.6, va: 0.08 }); return chia(b, 0.35, d * 0.5, 'bp', f, 6, 0.03); },
  sanfona: (f, d) => { const b = novo(d + 0.22); som(b, 'palheta', f, d, 0.6, 0.03, 0.4, 0.85, 0.04, { det: -8 }); som(b, 'palheta', f, d, 0.6, 0.03, 0.4, 0.85, 0.04, { det: 8, ph: 0.4 }); som(b, 'palheta', f / 2, d, 0.22, 0.03, 0.4, 0.85, 0.04); return passa(b, 'lp', 6500, 0.6); },
  metais: (f, d) => { const b = novo(d + 0.2); som(b, 'metal', f, d, 0.7, 0.028, 0.09, 0.78, 0.035, { det: -6 }); som(b, 'metal', f, d, 0.6, 0.034, 0.09, 0.78, 0.035, { det: 7, ph: 0.3 }); return passa(b, 'lp', 7500, 0.8, 3600, 0.12); },
  violino: (f, d) => { const b = novo(d + 0.4); som(b, 'arco', f, d, 0.7, 0.08, 1, 0.9, 0.07, { det: -4, vib: 0.008, va: 0.12 }); som(b, 'arco', f, d, 0.5, 0.09, 1, 0.9, 0.07, { det: 5, vib: 0.008, vh: 5.7, va: 0.1, ph: 0.5 }); return passa(b, 'lp', 5200, 0.6); },
  cordas: (f, d) => { const b = novo(d + 0.7), a = Math.min(0.35, d * 0.4); som(b, 'arco', f, d, 0.6, a, 9, 1, 0.16, { det: -9 }); som(b, 'arco', f, d, 0.6, a, 9, 1, 0.16, { det: 8, ph: 0.4 }); return passa(b, 'lp', 3600, 0.5); },
  colchao: (f, d) => { const b = novo(d + 0.6), a = Math.min(0.3, d * 0.3); som(b, 'serra', f, d, 0.6, a, 9, 1, 0.13, { det: -10 }); som(b, 'serra', f, d, 0.6, a, 9, 1, 0.13, { det: 10, ph: 0.3 }); return passa(b, 'lp', 2300, 0.6); },
  orgao: (f, d) => som(som(novo(d + 0.3), 'orgao', f, d, 0.75, 0.025, 9, 1, 0.06, { vib: 0.003, vh: 6.2, va: 0 }), 'seno', f * 3, d, 0.12, 0.005, 0.06, 0.2, 0.05),
  igreja: (f, d) => som(som(novo(d + 0.5), 'igreja', f, d, 0.7, 0.06, 9, 1, 0.1, { det: -4 }), 'igreja', f, d, 0.4, 0.08, 9, 1, 0.1, { det: 5, ph: 0.4 }),
  facada: (f, d) => { const b = novo(d + 0.12); for (const k of [-12, 0, 11]) som(b, 'serra', f, d, 0.5, 0.003, 0.06, 0.45, 0.025, { det: k, ph: (k + 12) / 40 }); return passa(b, 'lp', 5200, 1.2, 2600, 0.06); },
  serra: (f, d) => { const b = novo(d + 0.2); for (const k of [-16, 0, 15]) som(b, 'serra', f, d, 0.5, 0.005, 0.15, 0.75, 0.04, { det: k, ph: (k + 16) / 50 }); return passa(b, 'lp', 8500, 0.7); },
  brilho: (f, d) => { const b = novo(d + 0.35); som(b, 'serra', f, d, 0.8, 0.003, 0.1, 0.3, 0.07, { det: -6 }); som(b, 'quad', f, d, 0.4, 0.003, 0.1, 0.3, 0.07, { det: 6, ph: 0.3 }); return passa(b, 'lp', 9500, 1.1, 1700, 0.09); },
  subida: (f, d) => { const b = novo(d + 0.02), n = b.length; for (let i = 0; i < n; i++) b[i] = ruidao[i & 65535] * Math.pow(i / n, 1.6); return passa(b, 'bp', 400, 0.9, 7500, d * 1.1); }
};
MS.INST = Object.keys(PERC).concat(Object.keys(NOTA), Object.keys(CORDA), ['guitarra']);
MS._inst = { PERC, NOTA, CORDA, corda, mtof };

// ---------- a voz: pregas vocais (onda rica) passando por quatro formantes que mudam a cada sílaba ----------
const FORM = { a: [760, 1250, 2650, 3500], A: [580, 1180, 2500, 3400], E: [560, 1800, 2550, 3550], e: [410, 2000, 2650, 3600], i: [300, 2250, 2950, 3700], O: [570, 900, 2500, 3400], o: [420, 820, 2500, 3400], u: [330, 760, 2400, 3300] };
const CONS = { s: [7200, 0.16, 0.075], x: [3400, 0.16, 0.07], f: [6000, 0.06, 0.06], t: [3200, 0.2, 0.014] };
const FQ = [7, 9, 10, 11], FG = [1.45, 1.25, 1, 0.62];
const canta = (vz, dur) => {
  const N = vz.n, z = vz.z || {}, n = Math.ceil(dur * SR), out = new Float32Array(n); if (!N.length) return out;
  const esc = z.k ? 1.3 : z.g === 'f' ? 1.15 : 1, hab = Math.max(0, Math.min(100, z.n == null ? 60 : z.n)), r = rng(hash([z.g, z.k ? 1 : 0, vz.se || 0].join('|')) ^ N.length), gs = () => (r() + r() + r() - 1.5) / 0.87, det = Math.pow(2, (vz.det || 0) / 1200);
  // partitura do cantor: para cada nota, o que ele tenta (e o que ele consegue)
  const P = N.map((q, i) => {
    const p = N[i - 1], x = N[i + 1], y = q.y || { v: 'a', w: '', k: '', st: 1 }, t = Math.max(0.03, q.t + (100 - hab) * 0.00018 * gs()), f0 = mtof(q.m) * det, erro = gs() * Math.max(0, 88 - hab) * 0.62;
    const F = (FORM[y.v] || FORM.a).map(v => v * esc), S = y.w ? (FORM[y.w] || FORM.a).map(v => v * esc) : null; F[0] = Math.max(F[0], f0 * 1.02); if (S) S[0] = Math.max(S[0], f0 * 1.02);
    return { t, z: t + q.d, f1: f0 * Math.pow(2, erro / 1200), f2: f0 * Math.pow(2, erro * 0.45 / 1200), F, S, vai: t + q.d * 0.62, pic: y.st ? 1 : 0.82, k: y.k, c: CONS[y.k], lg: q.d > 0.3, junto: !!(p && q.t - (p.t + p.d) < 0.05), seg: !!(x && x.t - (q.t + q.d) < 0.05) };
  });
  const BL = 32, dt = BL / SR, su = tc => 1 - Math.exp(-dt / tc);
  let i = 0, f = P[0].f1 * 0.96, a = 0, vb = 0, ph = 0, ph2 = 0, a0 = 0, cn = 0, cn0 = 0, T = null, tk = 0; const Fm = P[0].F.slice(), s1 = [0, 0, 0, 0], s2 = [0, 0, 0, 0], A1 = [0, 0, 0, 0], A2 = [0, 0, 0, 0], A3 = [0, 0, 0, 0], sopro = 0.012 + (100 - hab) * 0.00012, prof = 0.007 + hab * 0.00006, vh = 5.3 + r() * 0.5; let c1 = 0, c2 = 0, ca1 = 0, ca2 = 0, ca3 = 0, b1 = 0; const kc = 1 / 1.1, ini = Math.max(0, Math.floor((P[0].t - 0.12) * SR / BL) * BL), kb = 1 - Math.exp(-TAU * 650 * esc / SR);
  for (let s = ini; s < n; s += BL) {
    const t = s / SR; while (i + 1 < P.length && t >= P[i + 1].t - 0.012) { i++; if (!P[i].junto) f = P[i].f1 * 0.965; }
    const c = P[i], x = P[i + 1];
    // afinação: escorrega até a nota e vai se corrigindo
    f += ((t > c.t + 0.14 && c.lg ? c.f2 : c.f1) - f) * su(c.junto ? 0.02 : 0.013);
    vb += ((c.lg && t > c.t + 0.2 && t < c.z ? prof : 0) - vb) * su(0.09);
    const jit = Math.sin(t * 31.7) * 0.0012 + Math.sin(t * 47.1) * 0.0009, fi = f * (1 + jit + vb * Math.sin(TAU * vh * (t - c.t)));
    // boca
    const alvoF = c.S && t > c.vai ? c.S : c.F; for (let q = 0; q < 4; q++) Fm[q] += (alvoF[q] - Fm[q]) * su(alvoF === c.S ? 0.035 : 0.016);
    // volume: abre na vogal, fecha na consoante seguinte
    let al = 0, tc = 0.03; if (t >= c.t - 0.004 && t < c.z) { al = c.pic * (c.lg && t > c.t + 0.16 ? 0.86 : 1); tc = 0.014; }
    if (x && x.junto && t > c.t) { const f8 = x.c ? (x.k === 't' ? 0.042 : 0.055) : x.k === 'm' ? 0.035 : 0; if (f8 && t > x.t - f8) { al = x.c ? 0.03 : 0.42; tc = 0.009; } else if (t >= c.z) al = c.pic * 0.8; }
    a += (al - a) * su(tc);
    // chiado das consoantes
    cn = 0; for (const q of [c, x]) if (q && q.c && t >= q.t - q.c[2] && t < q.t + 0.012) { cn = q.c[1]; if (tk !== q.c[0]) { tk = q.c[0]; const g = Math.tan(Math.PI * tk / SR); ca1 = 1 / (1 + g * (g + kc)); ca2 = g * ca1; ca3 = g * ca2; } }
    for (let q = 0; q < 4; q++) { const g = Math.tan(Math.PI * Math.min(0.45, Fm[q] / SR)), k = 1 / FQ[q]; A1[q] = 1 / (1 + g * (g + k)); A2[q] = g * A1[q]; A3[q] = g * A2[q]; }
    if (a < 0.001 && a0 < 0.001 && !cn && !cn0) { a0 = a; continue; }
    T = tabela('prega', fi); const inc = fi * TL / SR, da = (a - a0) / BL, dc = (cn - cn0) / BL, m = Math.min(BL, n - s);
    for (let j = 0; j < m; j++) {
      ph += inc; if (ph >= TL) ph -= TL; ph2 += inc * 1.0031; if (ph2 >= TL) ph2 -= TL; const p1 = ph | 0, p2 = ph2 | 0, rd = ruidao[(s + j) & 65535];
      const src = T[p1] + (T[p1 + 1] - T[p1]) * (ph - p1) + 0.3 * T[p2] + rd * sopro * 2; let y = 0;
      for (let q = 0; q < 4; q++) { const v3 = src - s2[q], v1 = A1[q] * s1[q] + A2[q] * v3, v2 = s2[q] + A2[q] * s1[q] + A3[q] * v3; s1[q] = 2 * v1 - s1[q]; s2[q] = 2 * v2 - s2[q]; y += v1 * FG[q] / FQ[q]; }
      b1 += (src - b1) * kb; y += b1 * 0.2; a0 += da; cn0 += dc; let o = y * a0;
      if (cn0 > 0.0005) { const v3 = rd - c2, v1 = ca1 * c1 + ca2 * v3, v2 = c2 + ca2 * c1 + ca3 * v3; c1 = 2 * v1 - c1; c2 = 2 * v2 - c2; o += v1 * kc * cn0; }
      out[s + j] = o;
    }
    a0 = a; cn0 = cn;
  }
  // segura os picos: a voz fica na frente sem gritar
  let ev = 0; const ka = kx(0.004), kr = kx(0.11); for (let q = 0; q < n; q++) { const v = Math.abs(out[q]); ev = v > ev ? v + (ev - v) * ka : v + (ev - v) * kr; if (ev > 0.12) out[q] *= Math.pow(0.12 / ev, 0.6); }
  return out;
};
MS._canta = canta;

// ---------- mesa de som ---------- canal: [volume, lado, quanto vai para a sala]
const CANAL = { bat: [0.7, 0, 0.06], bai: [0.66, 0, 0.02], hrm: [2.6, -0.16, 0.2], pad: [1.8, 0, 0.35], gui: [0.8, 0, 0.12], sol: [1.7, 0.14, 0.32], voz: [1.6, 0, 0.2] };
const PAN = { chim: 0.25, aberto: 0.25, ganza: -0.3, triangulo: 0.4, agogo: -0.4, tamborim: 0.35, pandeiro: -0.25, aro: -0.2, bongo: 0.3, timbal: -0.2, conga: 0.25, bacalhau: 0.15, tantan: 0.2, palma: -0.08 };
// ajuste fino por gênero: o que na vida real vem mais na frente ou mais atrás
const MESA = { guarania: { bat: 1.8 }, mpb: { bat: 1.8, voz: 1.15 }, bolero: { bat: 1.5 }, infantil: { bat: 1.9 }, gospel: { bat: 1.5, bai: 1.4, voz: 0.92 }, trap: { bai: 0.8, voz: 1.15 }, axe: { bat: 0.86, voz: 1.1 }, eletronica: { voz: 0.85, hrm: 1.25, bat: 1.15 }, rock: { bai: 1.35 }, pagode: { voz: 0.9, bai: 1.1 }, forro: { hrm: 1.2 }, brega: { hrm: 1.35 } };
const RESPIRA = { eletronica: 1, pop: 1 };
// sala: pentes e passa-tudo (reverberação clássica)
const sala = (Z, L, R, rt, g) => {
  const n = Z.length, CB = [1116, 1188, 1277, 1356, 1491, 1617], AP = [556, 341];
  [[L, 0], [R, 23]].forEach(([O, sp]) => {
    const w = new Float32Array(n);
    for (const c of CB) { const d = Math.round((c + sp) * SR / 44100), buf = new Float32Array(d), fb = Math.pow(10, -3 * d / (rt * SR)); let p = 0, lp = 0; for (let i = 0; i < n; i++) { const y = buf[p]; w[i] += y; lp = y * 0.72 + lp * 0.28; buf[p] = Z[i] + 1e-9 + lp * fb; if (++p >= d) p = 0; } }
    for (const c of AP) { const d = Math.round((c + sp) * SR / 44100), buf = new Float32Array(d); let p = 0; for (let i = 0; i < n; i++) { const y = buf[p], x = w[i]; w[i] = y - x * 0.5; buf[p] = x + y * 0.5; if (++p >= d) p = 0; } }
    for (let i = 0; i < n; i++) O[i] += w[i] * g;
  });
};
const folga = () => new Promise(ok => { if (typeof MessageChannel === 'undefined') return ok(); const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); ok(); }; c.port2.postMessage(0); });
const hora = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
// devolve [L, R]. so: lista de canais/instrumentos (testes); cru: sem nivelar; segue(): false interrompe
MS.desenha = async (cp, so, cru, segue) => {
  const n = Math.ceil(cp.dur * SR), L = new Float32Array(n), R = new Float32Array(n), Z = new Float32Array(n), M = { gui: null, solo: null, b808: null }, r = rng(cp.seed ^ 0xabcdef), prontos = new Map(), mesa = cp.ver ? {} : MESA[cp.es] || {}; let t0 = hora(); rseed = 7;
  const fatia = async () => { if (hora() - t0 > 14) { await folga(); t0 = hora(); if (segue && !segue()) throw new Error('parou'); } };
  // o acorde "respira" com o bumbo
  let duck = null; if (RESPIRA[cp.es] || cp.ver === 'sample') { duck = new Float32Array(n).fill(1); for (const e of cp.ev) if (e.i === 'bumbo' && e.v > 0.6) { const a = Math.floor(e.t * SR); for (let i = 0; i < 0.26 * SR && a + i < n; i++) duck[a + i] = Math.min(duck[a + i], 0.35 + 0.65 * Math.min(1, i / (0.24 * SR))); } }
  const poe = (b, t, v, k, pan, d, rel) => { // d/rel: solta a corda depois de d
    const c = CANAL[k], a = Math.floor(t * SR), g = v * c[0] * (mesa[k] || 1), an = (pan + 1) * Math.PI / 4, gl = g * Math.cos(an) * 1.2, gr = g * Math.sin(an) * 1.2, gz = g * c[2], nd = d ? Math.floor(d * SR) : 1e9, kr = kx(rel || 0.045), m = Math.min(b.length, n - a), dk = duck && (k === 'hrm' || k === 'pad') ? duck : null; let e = 1;
    for (let i = 0; i < m; i++) { if (i > nd) { e *= kr; if (e < 0.001) break; } let y = b[i] * e; if (dk) y *= dk[a + i]; L[a + i] += y * gl; R[a + i] += y * gr; Z[a + i] += y * gz; }
  };
  const mono = (k, b, t, v, d) => { const B0 = M[k] || (M[k] = new Float32Array(n)), a = Math.floor(t * SR), nd = d ? Math.floor(d * SR) : 1e9, kr = kx(0.035), m = Math.min(b.length, n - a); let e = 1; for (let i = 0; i < m; i++) { if (i > nd) { e *= kr; if (e < 0.001) break; } B0[a + i] += b[i] * e * v; } };
  const de = (id, f) => { let x = prontos.get(id); if (!x) prontos.set(id, x = f()); return x; };
  for (const e of cp.ev) {
    if (so && !so.includes(e.b) && !so.includes(e.i)) continue;
    const bt = e.b === 'bat', t = Math.max(0.005, e.t + (bt ? 0 : (r() - 0.5) * 0.006)), v = e.v * (1 + (r() - 0.5) * (bt ? 0.16 : 0.1)), pan = bt ? PAN[e.i] || 0 : CANAL[e.b][1];
    if (PERC[e.i]) { const f = e.v > 0.31 ? 2 : 0; poe(de(e.i + f, () => PERC[e.i](f)), t, v, 'bat', pan); }
    else if (CORDA[e.i] || e.i === 'guitarra') {
      const c = e.i === 'guitarra' ? 'dist' : e.i, b = de(c + e.m, () => corda(c, e.m)), d = e.h ? Math.min(e.d, 0.09) : e.d;
      if (e.i === 'guitarra') mono('solo', b, t, v * 2.4, d);
      else if (e.b === 'gui') mono('gui', b, t, v * (e.h ? 0.8 : 1), d);
      else { poe(b, t, v, e.b, pan, d); if (c === 'viola') { poe(de('viola' + (e.m + 12), () => corda('viola', e.m + 12)), t + 0.008, v * 0.32, e.b, pan + 0.2, d); poe(b, t + 0.011, v * 0.6, e.b, pan - 0.25, d); } if (e.b === 'bai' && c !== 'nailon') { const q = Math.round(e.d * 20) / 20; poe(de('gr' + e.m + q, () => som(novo(q + 0.15), 'tri', mtof(e.m), q, 0.9, 0.008, 0.35, 0.45, 0.035)), t, v * 0.55, e.b, 0); } }
    } else if (NOTA[e.i]) {
      const q = Math.max(0.05, Math.round(e.d * 25) / 25), b = de(e.i + e.m + '|' + q, () => NOTA[e.i](mtof(e.m || 60), q));
      if (e.i === 'b808') mono('b808', b, t, v); else poe(b, t, v, e.b, pan);
    }
    await fatia();
  }
  // caixas próprias: guitarra distorcida (dobrada nos dois lados) e o grave quente do 808
  if (M.gui) { const b = passa(M.gui, 'hp', 85); for (let i = 0; i < n; i++) b[i] = Math.tanh(b[i] * 9); passa(passa(b, 'lp', 4600, 0.8), 'lp', 5200, 0.6); await fatia(); const at = Math.floor(0.013 * SR), g = CANAL.gui[0] * 0.42; for (let i = 0; i < n; i++) { L[i] += b[i] * g; R[i] += (i >= at ? b[i - at] : 0) * g; Z[i] += b[i] * g * 0.12; } }
  if (M.solo) { const b = passa(M.solo, 'hp', 120); for (let i = 0; i < n; i++) b[i] = Math.tanh(b[i] * 5); passa(b, 'lp', 5200, 0.8); await fatia(); const g = 0.2; for (let i = 0; i < n; i++) { L[i] += b[i] * g * 0.85; R[i] += b[i] * g * 1.1; Z[i] += b[i] * g * 0.35; } }
  if (M.b808) { const b = M.b808; for (let i = 0; i < n; i++) b[i] = Math.tanh(b[i] * 2.6) * 0.5; passa(b, 'lp', 3000); await fatia(); const g = CANAL.bai[0] * (mesa.bai || 1); for (let i = 0; i < n; i++) { const y = b[i] * g; L[i] += y; R[i] += y; } }
  if (!so || so.includes('voz')) for (const vz of cp.vozes) { const b = canta(vz, cp.dur); await fatia(); const c = CANAL.voz, g = c[0] * vz.g * (mesa.voz || 1), an = ((vz.pan || 0) + 1) * Math.PI / 4, gl = g * Math.cos(an) * 1.2, gr = g * Math.sin(an) * 1.2, gz = g * (vz.r || c[2]); for (let i = 0; i < n; i++) { const y = b[i]; L[i] += y * gl; R[i] += y * gr; Z[i] += y * gz; } await fatia(); }
  sala(Z, L, R, cp.ver === 'velo' || cp.es === 'gospel' ? 2.4 : 1.3, 0.11); await fatia();
  for (const b of [L, R]) { passa(b, 'hp', 34, 0.7); let q = 0; const kq = 1 - Math.exp(-TAU * 3200 / SR); for (let i = 0; i < n; i++) { q += (b[i] - q) * kq; b[i] += (b[i] - q) * 0.75; } // um pouco de brilho
    if (cp.lata) { passa(b, 'hp', 700, 0.8); passa(b, 'lp', 3300, 0.8); } await fatia(); }
  if (cru) return [L, R];
  // compressor suave de mesa e nivelamento: toda faixa sai no mesmo volume, sem estourar
  let ev = 0, s = 0, pk = 0; const ka = kx(0.008), kr = kx(0.16);
  for (let i = 0; i < n; i++) { const a = Math.max(Math.abs(L[i]), Math.abs(R[i])); ev = a > ev ? a + (ev - a) * ka : a + (ev - a) * kr; if (ev > 0.22) { const g = Math.pow(0.22 / ev, 0.5); L[i] *= g; R[i] *= g; } s += L[i] * L[i] + R[i] * R[i]; const b = Math.max(Math.abs(L[i]), Math.abs(R[i])); if (b > pk) pk = b; }
  const rms = Math.sqrt(s / (2 * n)) || 1e-6, g = Math.min(0.15 / rms, 2.4 / (pk || 1)), fd = Math.floor(SR * 0.25), teto = v => { const y = v * g, a = Math.abs(y); return a > 0.7 ? (y < 0 ? -1 : 1) * (0.7 + 0.25 * Math.tanh((a - 0.7) / 0.25)) : y; };
  for (let i = 0; i < n; i++) { const e = i > n - fd ? (n - i) / fd : 1; L[i] = teto(L[i]) * e; R[i] = teto(R[i]) * e; }
  MS._ult = { g, pk, rms };
  return [L, R];
};

// ---------- tocador ----------
let ctx = null, fonte = null, ganho = null, now = null, vez = 0;
const cache = new Map();
const cfg = () => (B.meta && B.meta.settings) || {};
MS.mudo = () => !MS.temSom || cfg().sound === false;
const VOLT = { 1: 0.45, 2: 0.75, 3: 1 };
// a trilha de fundo se cala enquanto a sua música toca, sem perder o lugar
const TRI = [0, 0.035, 0.06, 0.09];
const trilha = liga => { try { const E = B.music && B.music._E; if (!E || !E.ac || !E.master) return; const g = E.master.gain, t = E.ac.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(liga ? TRI[[1, 2, 3].includes(cfg().musicVol) ? cfg().musicVol : 2] : 0.00001, t, liga ? 0.5 : 0.06); } catch (e) { } };
const relogio = () => hora() / 1000;
// o AudioContext nasce (e acorda) dentro do toque do jogador, senão o celular não deixa
const acorda = () => {
  if (MS.mudo()) return false;
  try { if (!ctx || ctx.state === 'closed') ctx = new AC(); if (ctx.state !== 'running') { const p = ctx.resume(); if (p && p.catch) p.catch(noop); } const b = ctx.createBuffer(1, 1, 22050), s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(0); return true; } catch (e) { return false; }
};
MS.agora = () => { if (!now) return null; const t = now.pronto ? (now.som ? Math.max(0, ctx.currentTime - now.t0) : relogio() - now.t0) : 0; return { id: now.id, pronto: now.pronto, som: now.som, t, dur: now.cp.dur, falas: now.cp.falas }; };
MS.parar = () => {
  if (!now) return; const n = now; now = null; vez++;
  try { if (fonte && ganho && ctx) { const t = ctx.currentTime; ganho.gain.cancelScheduledValues(t); ganho.gain.setValueAtTime(ganho.gain.value, t); ganho.gain.linearRampToValueAtTime(0.0001, t + 0.12); fonte.onended = null; fonte.stop(t + 0.15); } } catch (e) { }
  fonte = ganho = null; if (n.som) trilha(true); if (n.fim) try { n.fim(n.id); } catch (e) { }
};
// toca. id: o que está tocando (para a tela saber); spec: o que MS.compor recebe; fim(id): avisou que acabou
MS.tocar = async (id, spec, fim) => {
  MS.parar();
  const som1 = acorda(), cp = MS.compor(spec), v = ++vez, eu = now = { id, cp, fim, som: som1, pronto: false, t0: relogio() };
  if (!som1) { eu.pronto = true; return true; }
  trilha(false);
  const ch = JSON.stringify([spec.seed, spec.g, spec.c, spec.v, spec.voz, spec.voz2, spec.coro, spec.ver]);
  try {
    let ond = cache.get(ch);
    if (!ond) { await folga(); ond = await MS.desenha(cp, null, false, () => v === vez); if (cache.size > 2) cache.delete(cache.keys().next().value); cache.set(ch, ond); }
    if (v !== vez) return false;
    if (ctx.state !== 'running') await Promise.race([ctx.resume().catch(noop), new Promise(z => setTimeout(z, 600))]);
    if (v !== vez) return false;
    if (ctx.state !== 'running') throw new Error('som bloqueado pelo aparelho');
    const buf = ctx.createBuffer(2, ond[0].length, SR); buf.getChannelData(0).set(ond[0]); buf.getChannelData(1).set(ond[1]);
    fonte = ctx.createBufferSource(); fonte.buffer = buf; ganho = ctx.createGain(); ganho.gain.value = VOLT[cfg().musicVol] || 0.75; fonte.connect(ganho); ganho.connect(ctx.destination);
    fonte.onended = () => { if (v === vez) MS.parar(); };
    eu.t0 = ctx.currentTime + 0.03; eu.pronto = true; fonte.start(eu.t0);
  } catch (e) { if (v !== vez) return false; console.warn('BoboLife estúdio: sem som,', e && e.message); trilha(true); eu.som = false; eu.pronto = true; eu.t0 = relogio(); }
  return true;
};
// chamado pela tela a cada quadro: encerra a versão muda e mantém a trilha calada
MS.vigia = () => { if (!now) return; if (now.pronto && !now.som && relogio() - now.t0 > now.cp.dur) return MS.parar(); if (now.som && B.music && B.music._E && B.music._E.master && B.music._E.master.gain.value > 0.004) trilha(false); if (now.som && MS.mudo()) MS.parar(); };
if (MS.temSom) document.addEventListener('visibilitychange', () => { if (document.hidden) MS.parar(); });
})();
