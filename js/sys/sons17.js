/* BoboLife — os sons do que ainda estava mudo nos sete brinquedos da versão 17: o gancho do telefone, a luz e a coberta de quem ouve história, a mola do sofá,
   o prego da parede, a máquina que conta notas, a cadeira e a taça da festa, o ímã da geladeira e o aperto de mão do tratado.
   CARREGAR DEPOIS de sons15.js e dos sete pacotes; ANTES de ese.js. O instrumento, o volume, o silêncio e o "E se?" são os de sons15.js (S15.toca): aqui só há
   receitas novas em S15.RC, a força de cada uma em S15.GANHO (medida do mesmo jeito) e o lugar onde cada uma toca.
   Nenhum pacote sabe que este arquivo existe: ele escuta o toque no botão. Som que troca uma nota do pacote só troca se tocou de verdade. */
'use strict';
(function () {
const B = window.B, S15 = B && B.sys && B.sys.sons15;
if (!S15 || !S15.RC || !S15.toca || typeof MutationObserver === 'undefined') return;
const ST = window.setTimeout.bind(window), seguro = f => { try { return f(); } catch (e) { console.warn('sons17', e && e.message); return null; } };
// variação miúda, sem gastar o sorteio da vida: anda um passo a cada uso
let passo = Date.now() % 97; const E = (a, b) => { passo = (passo * 57 + 23) % 101; return a + (b - a) * passo / 100; };

// ======================================================================
// 1) AS RECEITAS: cada uma devolve quantos segundos dura
// ======================================================================
Object.assign(S15.RC, {
  // ORELHÃO e atendimento: o fone bate no gancho, escorrega e encaixa; a campainha de dentro responde baixinho
  gancho: k => { k.chia(1900, 0, 0.022, 1, { q: 0.7, at: 0.002 }); k.nota('triangle', [640, 400], 0, 0.05, 0.55, { at: 0.002 }); k.chia(1300, 0.085, 0.03, 1.3, { q: 0.6, at: 0.002 }); k.nota('triangle', [470, 240], 0.085, 0.08, 0.8, { at: 0.003 }); k.nota('sine', 1960, 0.09, 0.32, 0.12, { at: 0.002 }); k.nota('sine', 2630, 0.09, 0.22, 0.07, { at: 0.002 }); return 0.42; },
  // NINAR: o abajur de cordinha (n 2: os três disjuntores do salão)
  abajur: (k, o) => { if (o.n === 2) { [0, 0.17, 0.36].forEach((a, i) => { k.nota('triangle', [420 - i * 60, 190 - i * 20], a, 0.1, 0.8, { at: 0.002 }); k.chia(1500 - i * 250, a, 0.03, 1.2, { q: 0.6, at: 0.002 }); }); return 0.48; } for (let i = 0; i < 4; i++) k.chia(E(4200, 5200), i * 0.018, 0.01, 0.5, { q: 1.4, at: 0.001 }); k.chia(2700, 0.085, 0.014, 1.9, { q: 0.9, at: 0.001 }); k.nota('triangle', [1250, 800], 0.085, 0.03, 0.95, { at: 0.002 }); k.chia(1900, 0.15, 0.016, 1.3, { q: 0.9, at: 0.001 }); k.nota('triangle', [820, 520], 0.15, 0.04, 0.75, { at: 0.002 }); return 0.2; },
  // a coberta sobe até o queixo, e alguém se ajeita
  coberta: k => { k.chia([700, 1700, 900], 0, 0.3, 0.8, { q: 0.5, e: [0.25, 1, 0.15] }); k.chia([1100, 2100, 800], 0.24, 0.26, 0.55, { q: 0.6, e: [0.2, 1, 0.3, 0.1] }); k.nota('triangle', [250, 170], 0.46, 0.09, 0.4, { at: 0.012 }); return 0.56; },
  // a porta do quarto, encostada com todo o cuidado do mundo
  rangido: k => { const f = k.filtro('bandpass', 980, 2.2), h = k.filtro('bandpass', 2050, 3); for (const p of [f, h]) k.nota('sawtooth', [58, 84, 71, 112, 93, 138], 0, 0.62, p === f ? 1 : 0.5, { e: [0.25, 0.9, 0.35, 1, 0.55, 0.12], para: p }); k.nota('triangle', [330, 200], 0.66, 0.06, 0.3, { at: 0.004 }); return 0.72; },
  // FOTO: a mola do sofá, de um lado e depois do outro
  mola: k => { [[0, 1, 1], [0.2, 0.7, 1.22]].forEach(([a, v, z]) => { k.nota('triangle', [190, 430, 250, 370, 280, 330].map(x => x * z), a, 0.36, 0.75 * v, { e: [1, 0.75, 0.5, 0.35, 0.2, 0.08] }); k.nota('sine', [570, 1290, 750, 1110].map(x => x * z), a, 0.2, 0.18 * v, { e: [1, 0.5, 0.2, 0.05] }); k.chia(620, a, 0.07, 0.9 * v, { q: 0.5, at: 0.006 }); }); return 0.57; },
  // a parede: duas marteladas no prego, e a moldura encosta
  prego: k => { [[0, 0.8], [0.21, 1]].forEach(([a, v]) => { k.nota('triangle', [1500, 850], a, 0.035, 0.6 * v, { at: 0.002 }); k.nota('sine', E(3050, 3250), a, 0.13, 0.22 * v, { at: 0.002 }); k.chia(1250, a, 0.03, 1.2 * v, { q: 0.6, at: 0.002 }); k.nota('triangle', [300, 170], a, 0.06, 0.6 * v, { at: 0.003 }); }); k.chia([2300, 1500], 0.44, 0.09, 0.3, { q: 0.8, e: [0.4, 1, 0.3] }); k.toc(0.53, 0.45, 340); return 0.61; },
  // NOTA DE VINTE: a máquina do banco conta o maço, e você é a última
  maquina: k => { let t = 0; for (let i = 0; i < 17; i++) { k.chia(E(2100, 3000), t, 0.018, 0.55 + 0.02 * i, { q: 0.8, at: 0.002 }); k.nota('triangle', [E(300, 340), 220], t, 0.016, 0.3, { at: 0.002 }); t += i < 3 ? 0.05 : i > 13 ? 0.055 : 0.029; } k.chia([1800, 3600], t + 0.03, 0.09, 0.8, { q: 0.7, e: [0.5, 1, 0.2] }); return t + 0.13; },
  // MESA: a cadeira arrasta e recebe alguém; a colher pede atenção na taça
  cadeira: k => { const f = k.filtro('bandpass', 1150, 1.3); k.nota('sawtooth', [96, 118, 104, 128].map(x => x * E(0.92, 1.08)), 0, 0.17, 0.9, { e: [0.4, 1, 0.7, 0.9, 0.2], para: f }); k.chia([900, 1500, 1200], 0, 0.17, 0.45, { q: 0.8, e: [0.4, 1, 0.6, 0.2] }); k.nota('triangle', [290, 150], 0.2, 0.09, 0.7, { at: 0.004 }); k.chia(700, 0.2, 0.04, 0.6, { q: 0.5, at: 0.003 }); return 0.3; },
  taca: k => { [[0, 0.8], [0.19, 0.9], [0.38, 1]].forEach(([a, v], i) => { [[2093, 1, 0.8], [4310, 0.35, 0.4], [6120, 0.16, 0.22]].forEach(([f, z, d]) => k.nota('sine', f * (1 + i * 0.002), a, i === 2 ? d : d * 0.45, v * z * 0.8, { at: 0.002 })); k.chia(5000, a, 0.012, 0.4 * v, { at: 0.001 }); }); return 1.2; },
  // ATENDIMENTO: o papel do protocolo e o ímã que gruda antes da hora
  ima: k => { k.chia([2300, 3900, 3000], 0, 0.13, 0.45, { q: 0.7, e: [0.4, 1, 0.5, 0.2] }); k.nota('triangle', [1050, 560], 0.16, 0.035, 0.8, { at: 0.002 }); k.chia(2100, 0.16, 0.018, 1, { q: 0.8, at: 0.001 }); k.nota('triangle', [350, 230], 0.163, 0.08, 0.5, { at: 0.003 }); return 0.26; },
  // IRMÃOS: cuspe na mão, um e depois o outro, e o aperto que vale como cartório
  trato: k => { [0, 0.26].forEach((a, i) => { k.chia([5200, 2400], a, 0.05, 0.9 - i * 0.15, { q: 0.7, at: 0.004 }); k.nota('sine', [900 + i * 160, 380], a + 0.008, 0.04, 0.3, { at: 0.004 }); }); k.chia(1050, 0.6, 0.05, 1.7, { q: 0.5, at: 0.002 }); k.nota('triangle', [430, 170], 0.6, 0.11, 0.75, { at: 0.003 }); k.chia([1500, 700], 0.63, 0.09, 0.4, { q: 0.7, e: [1, 0.5, 0.1] }); [0.76, 0.88].forEach((a, i) => k.nota('triangle', [260, 180], a, 0.06, 0.35 - i * 0.1, { at: 0.006 })); return 0.95; }
});
// medido em OfflineAudioContext, como os de sons15.js: tudo entre "tap" e "bad"
Object.assign(S15.GANHO, { gancho: 0.0824, abajur: 0.0796, coberta: 0.0526, rangido: 0.1057, mola: 0.0374, prego: 0.086, maquina: 0.0731, cadeira: 0.089, taca: 0.0205, ima: 0.0943, trato: 0.0768 });

// ======================================================================
// 2) ONDE TOCA
// ======================================================================
const doc = document, toca = (n, o) => S15.toca(n, Object.assign({ vale: () => true }, o)); // o botão some junto com a tela: o som acaba sozinho, em menos de um segundo
let cala = null, vez = null; const agora = () => performance.now();
const em = (n, o, F) => { const v = toca(n, o); if (v) cala = { t: agora() + 90, F: F || ['tap'] }; return v; }; // tocou: o "tap" de sempre deste mesmo toque fica calado
const dentro = q => !!doc.querySelector(q);
// [o botão, o que ele faz]. O primeiro que servir ganha
const MAPA = [
  ['.or [data-k="sai"]', () => em('gancho')],
  ['.nn .nn-cer', () => em('gancho', {}, ['tap', 320])],
  ['.nn.nn-fim [data-k="ok"]', b => /geladeira/.test(b.textContent) && em('ima')],
  ['.tk [data-fim]', () => em('abajur', { n: 2 })],
  ['.tk [data-abre], .tk [data-mae]', b => (b.matches('[data-abre]') ? em('taca', {}, ['good', 'tap']) : (vez = { t: agora() + 90, k: 'good', n: 'taca' }))],
  ['.tk [data-i], .tk [data-m]', b => { const s = doc.querySelector('.tk [data-i][aria-pressed="true"]'); const m = b.closest('[data-m]'); if (s && m && s.closest('[data-m]') !== m) vez = { t: agora() + 90, k: 'tap', n: 'cadeira' }; }],
  ['.oh-alvo, .oh-cam', b => { if (!b.classList.contains('on') && dentro('.oh-alvo.on, .oh-cam.on')) vez = { t: agora() + 90, k: 'pop', n: 'mola' }; }],
  ['.oh-c', b => /^Pôr na parede$/.test(b.textContent.trim()) && em('prego')],
  ['#vtIr', () => em('maquina')]
];
const TRATO = () => !!(B.G && B.G.im && B.G.im.t), cena = () => dentro('#sheetBody .ni-tx');
const clique = e => {
  if (S15.calado() || !e.target || !e.target.closest) return; cala = vez = null; for (const [q, f] of MAPA) { const x = e.target.closest(q); if (x) { f(x); return; } }
  const G = B.G, b = e.target.closest('button, [role="button"], .row, .it'); if (!G || !b) return; const t = b.textContent || '';
  if (/Apagar a luz/.test(t) && cena()) { em('abajur'); return; } if (/Ouvir do corredor/.test(t) && dentro('#sheetBody .ni-q')) { em('rangido'); return; }
  // o que só se sabe depois do toque: a história começou, o tratado foi assinado
  const c0 = cena(), t0 = TRATO(); ST(() => seguro(() => { if (B.G !== G) return; if (!t0 && TRATO()) toca('trato', { em2: 0.1 }); else if (!c0 && cena()) toca('coberta'); }), 140);
};
doc.addEventListener('click', e => seguro(() => clique(e)), true);

B.quando(() => seguro(() => {
  const s0 = B.sfx; B.sfx = function (k) { const n = agora(); if (vez && n < vez.t && vez.k === k) { const v = vez; vez = null; if (seguro(() => em(v.n, {}, [k]))) return; } if (cala && n < cala.t && cala.F.includes(k)) return; return s0.apply(this, arguments); };
  const t0 = B.som.tone; B.som.tone = function (f) { if (cala && agora() < cala.t && cala.F.includes(f)) return; return t0.apply(this, arguments); };
}));
S15._17 = { clique, MAPA }; // para as provas
})();
