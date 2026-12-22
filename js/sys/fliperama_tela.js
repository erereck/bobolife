/* BoboLife — Fliperama (prefixo fp_), parte 3: a sessão. Relógio, dedo, teclado, som, pausa, fim e "De novo".
   FP.sessao(k, o) => { pts, q, quit, auto, n } · o.fim(pts, s) devolve o que o painel mostra · o.meta = [ok, ótimo] quando o jogo vale por um evento
   A moldura é a M2.session (js/mini2.js): fecha com Esc, com a aba e com o resto do jogo, e devolve o neutro quando não há tela. */
'use strict';
(function () {
const B = window.B, FP = B.sys.fliperama, A = FP.arte, M2 = B.m2 || {};
const W = FP.W, H = FP.H, lim = FP.lim;
const esc = t => B.esc(t), o_ = () => (B.G && B.G.me && B.G.me.g === 'f' ? 'a' : 'o');
const calmo = () => { try { const m = document.documentElement.dataset.mov; if (m) return m === 'menos'; return !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
const vib = n => { try { if (B.meta.settings.vibrate && navigator.vibrate) navigator.vibrate(n); } catch (e) { } };
let ult = {};
const sorte = (k, L) => { let i = Math.floor(Math.random() * L.length); if (L.length > 1 && i === ult[k]) i = (i + 1) % L.length; ult[k] = i; return typeof L[i] === 'function' ? L[i]() : L[i]; };

// ======================================================================
// AS MÁQUINAS
// ======================================================================
// q: pontos de quem joga mal, médio e bem (medidos com robôs) · vov: o que está gravado em primeiro
FP.K = ['lou', 'man', 'oni', 'sum', 'bex', 'mos'];
FP.I = {
  lou: { n: 'Louça de Domingo', icon: '🍽️', d: 'Empilhe o almoço inteiro', r: 'Toque para soltar', kb: 'Espaço solta', c: ['#ffe27a', '#d9442f'], q: [220, 480, 1125], vov: 1480 },
  man: { n: 'Manga no Pé', icon: '🥭', d: 'Dois chinelos e uma mangueira', r: 'Puxe para trás e solte', kb: 'Setas miram, espaço solta', c: ['#8fe05a', '#1f7a4a'], q: [510, 1850, 2650], vov: 3110 },
  oni: { n: 'Bolo no Ônibus', icon: '🎂', d: 'Em pé, com vela acesa', r: 'Puxe para o lado contrário', kb: 'Setas equilibram', c: ['#5fd0ff', '#2457b0'], q: [213, 396, 920], vov: 990 },
  sum: { n: 'Oi, Sumido!', icon: '🍍', d: 'Atravesse a feira sem ser visto', r: 'Segure anda, solte some', kb: 'Segure espaço para andar', c: ['#ffe14d', '#8a3fb0'], q: [59, 208, 266], vov: 301 },
  bex: { n: 'Não Deixa Cair', icon: '🎈', d: 'Bexiga não encosta no chão', r: 'Toque nas bexigas', kb: 'Setas movem, espaço toca', c: ['#ffe38f', '#c2307a'], q: [550, 1155, 1290], vov: 1465 },
  mos: { n: 'Três da Manhã', icon: '🦟', d: 'Só você, a raquete e eles', r: 'Arraste a raquete', kb: 'Setas movem a raquete', c: ['#ffe08a', '#2a2f86'], q: [1053, 4127, 11258], vov: 12030 }
};
const CAUSA = {
  quebrou: ['Três peças no chão. A vassoura já sabe o caminho.', 'O jogo de jantar virou jogo de almoço.', 'A visita ofereceu ajuda. Tarde demais.', 'Sobrou o pote de sorvete, que nem é de sorvete.'],
  desabou: ['O vizinho de baixo perguntou se foi gol.', 'A pilha escolheu a gravidade.', 'O escorredor pediu para não ser citado.', 'Dava para ter lavado em duas vezes.'],
  descalco: [() => `Descalç${o_()} e sem manga.`, 'Dois chinelos na árvore. Vai para casa pulando.', 'A mangueira agora calça 38.', 'Em casa vão perguntar primeiro dos chinelos.'],
  marimbondo: ['O chinelo ficou no ninho. Ninguém vai buscar.', 'Era a casa deles, e o chinelo entrou sem bater.', 'Marimbondo não devolve.', 'Agora são os marimbondos que têm chinelo.'],
  frente: ['Freou. O bolo desceu antes de você.', 'A senhora da frente agora é de coco.', 'O bolo seguiu viagem sentado, no colo dos outros.', 'O motorista pediu um pedaço.'],
  tras: ['Arrancou. O bolo preferiu o ponto anterior.', 'Parabéns para quem estava atrás.', 'Quem vinha atrás perguntou se tinha guaraná.', 'A vela continuou acesa. A blusa também.'],
  visto: [n => `${n} viu você. Quarenta minutos sobre a reforma do banheiro.`, n => `${n} quis saber do emprego, do casamento e do seu joelho.`, n => `${n} criou um grupo chamado Precisamos Marcar.`, n => `${n} lembra de uma história sua da quinta série. Inteira.`],
  fotos: ['Foto 1 de 214: o portão da pousada.', 'Ele explica uma por uma.', 'A foto 37 é igual à 36, só que com o dedo na frente.', 'Na foto 90 ele perguntou se você estava com pressa.'],
  chao: ['Caiu. A criança viu.', 'O chão fez pof, e a festa ficou em silêncio.', 'Sem bexiga, aquilo é só uma reunião com bolo.', 'O aniversariante anotou o seu nome.'],
  cacto: ['Quem decora festa infantil com cacto?', 'O cacto nem se mexeu.', 'O cacto foi presente. Agora se sabe de quem é a culpa.', 'Um a zero para o cacto.'],
  acordou: ['A luz está acesa, e agora é pessoal.', 'Três picadas. O despertador era daqui a pouco.', () => `Acordou coçando e cheio de planos.`, 'O pernilongo dormiu muito bem.'],
  saiu: ['A máquina guardou os pontos.', 'Valeu até onde foi.'],
  meta: ['Já está bom assim.', 'Missão cumprida.']
};
const TITULO = { quebrou: 'Quebrou', desabou: 'Desabou', descalco: 'Acabou o chinelo', marimbondo: 'Marimbondo', frente: 'O bolo foi', tras: 'O bolo ficou', visto: 'Te acharam', fotos: '214 fotos', chao: 'Caiu', cacto: 'Furou', acordou: 'Acordou', saiu: 'Parou', meta: 'Conseguiu' };

// ======================================================================
// SOM: usa o motor geral quando existe (js/sys/conforto.js); sozinho, abre o próprio
// ======================================================================
let ac = null, cxs = null;
const nivel = () => { const s = B.som; if (s && s.nivel) return [0, 0.5, 1, 2][s.nivel()] || 0; return B.meta.settings.sound === false ? 0 : 1; };
const cx = () => { try { if (B.som && B.som.contexto) return B.som.contexto(); if (!ac) { const X = window.AudioContext || window.webkitAudioContext; if (!X) return null; ac = new X(); } if (ac.state === 'suspended') ac.resume(); return ac; } catch (e) { return null; } };
const SO = FP.som = {
  // f: nota · d: duração · ty: onda · v: volume · w: atraso · f2: até onde a nota escorrega
  t(f, d = 0.08, ty = 'triangle', v = 0.05, w = 0, f2) { const n = nivel(), c = n && cx(); if (!c) return; try { const t = c.currentTime + 0.004 + w, o = c.createOscillator(), g = c.createGain(); o.type = ty; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * n, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + 0.03); } catch (e) { } },
  r(d, f, v = 0.06, w = 0, q = 1.2, f2) { const n = nivel(), c = n && cx(); if (!c) return; try { if (!cxs || cxs.c !== c) { const b = c.createBuffer(1, c.sampleRate * 0.6, c.sampleRate), z = b.getChannelData(0); for (let i = 0; i < z.length; i++) z[i] = Math.random() * 2 - 1; cxs = { c, b }; } const t = c.currentTime + 0.004 + w, s = c.createBufferSource(), l = c.createBiquadFilter(), g = c.createGain(); s.buffer = cxs.b; s.loop = true; l.type = 'bandpass'; l.Q.value = q; l.frequency.setValueAtTime(f, t); if (f2) l.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v * n, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(l); l.connect(g); g.connect(c.destination); s.start(t); s.stop(t + d + 0.02); } catch (e) { } }
};
const ESC = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568];
const nota = (n, v = 0.05) => { const f = ESC[Math.min(ESC.length - 1, n)]; SO.t(f, 0.13, 'triangle', v); SO.t(f * 2, 0.09, 'sine', v * 0.5, 0.03); };

// o que cada aviso das regras vira na tela e no ouvido: (z = a sessão, e = o aviso)
const cai = (z, c, n = 10) => A.solta(z.fx, 'caco', c[0], c[1], ['#fbf7ee', '#2f6fd6', '#ff5a4e', '#c3c8d4'], n);
const EV = {
  lou: (z, e, s) => {
    const X = W / 2 + (e.x || 0), Y = 520 - ((e.y || 0) - s.cam);
    if (e.k === 'solta') SO.t(300, 0.06, 'sine', 0.035, 0, 220);
    else if (e.k === 'pousa') { SO.t(1250 + Math.random() * 200, 0.07, 'sine', 0.045); SO.r(0.04, 2600, 0.05); z.tr(1.5); z.n('+' + e.v, X + 64, Y, '#fff', 18); }
    else if (e.k === 'encaixe') { nota(e.v - 1); SO.r(0.04, 3200, 0.04); z.para(0.03); z.p('ponto', X, Y + 6, ['#ffc83d', '#fff'], 7, 150); z.n(e.v > 1 ? 'Encaixe x' + e.v : 'Encaixe!', X, Y - 34, '#ffc83d', 21); vib(8); }
    else if (e.k === 'errou') { SO.t(220, 0.16, 'sawtooth', 0.03, 0, 140); z.tr(4); z.n(['Última chance', 'Restam 2'][e.v - 1] || '', W / 2, Y - 40, '#ff8a7e', 20); vib(30); }
    else if (e.k === 'caco') { SO.r(0.16, 4200, 0.09, 0, 0.8); SO.t(2100, 0.08, 'sine', 0.03, 0.02); cai(z, [X, Math.min(H - 8, Y)], 7); z.tr(3); }
    else if (e.k === 'furo') { SO.r(0.4, 260, 0.16, 0, 0.7, 120); SO.r(0.2, 1800, 0.06, 0.05); z.tr(13); z.para(0.08); z.p('caco', 180, Math.max(60, Y), ['#b9b2ac', '#d98a5e', '#8f8882'], 20, 260); z.n('Furou o teto!', W / 2, Math.max(120, Y + 40), '#ffc83d', 28); vib([40, 30, 60]); }
    else if (e.k === 'range') { SO.t(150, 0.16, 'sawtooth', 0.02, 0, 120); z.n('Tá pendendo!', W / 2, Y - 40, '#ff8a7e', 20); vib(12); }
    else if (e.k === 'desaba') { for (let k = 0; k < 9; k++) { SO.r(0.18, 2600 + Math.random() * 2600, 0.09, k * 0.09, 0.7); SO.t(900 + Math.random() * 1400, 0.09, 'sine', 0.03, 0.04 + k * 0.09); } for (let k = 0; k < 4; k++) cai(z, [70 + k * 74, 420 - k * 40], 7); z.tr(12); vib([40, 40, 90]); }
  },
  man: (z, e, s) => {
    if (e.k === 'lanca') { SO.r(0.16, 700, 0.07, 0, 1, 1900); vib(8); }
    else if (e.k === 'manga') { nota(Math.min(8, e.v.n - 1 + Math.min(3, s.seq >> 2))); SO.r(0.06, 900, 0.07); z.p('ponto', e.x, e.y, ['#6cb35a', '#83cc6d'], 6, 130); z.n('+' + e.v.g, e.x, e.y - 14, '#fff', 17 + e.v.n * 3); if (e.v.n > 1) z.n(['', 'Duas!', 'Três!', 'Quatro!'][Math.min(3, e.v.n - 1)], e.x, e.y - 44, '#ffc83d', 24); z.para(0.035); vib(10); }
    else if (e.k === 'ouro') { [0, 2, 4, 6].forEach((n, i) => SO.t(ESC[n + 1], 0.14, 'triangle', 0.05, i * 0.06)); z.p('ponto', e.x, e.y, ['#ff5f8f', '#ffc83d', '#fff'], 14, 190); z.n('Manga rosa +50', e.x, e.y - 20, '#ff9fc0', 22); z.para(0.06); vib(25); }
    else if (e.k === 'preso') { SO.r(0.1, 500, 0.09); SO.t(190, 0.18, 'square', 0.02, 0.03, 110); z.n(s.mao ? 'Ficou preso' : 'Esse também', e.x, e.y - 16, '#ff8a7e', 18); z.p('ponto', e.x, e.y, ['#6cb35a'], 5, 90); vib(30); }
    else if (e.k === 'livrou') { nota(4); z.n('Soltou o outro +20', e.x, e.y - 18, '#8fe0b2', 20); z.p('ponto', e.x, e.y, ['#6cb35a', '#fff'], 8, 130); vib(16); }
    else if (e.k === 'soltou') { SO.t(500, 0.12, 'sine', 0.035, 0, 300); z.n('Caiu sozinho', e.x, e.y - 14, '#fff', 15); }
    else if (e.k === 'marimbondo') { SO.t(180, 0.5, 'sawtooth', 0.03, 0, 240); z.n('Aí não!', e.x, e.y - 30, '#ff8a7e', 24); z.p('ponto', e.x, e.y, ['#ffc83d', '#2b2230'], 14, 170, 60); z.tr(5); vib([30, 30, 30]); }
    else if (e.k === 'volta') SO.t(140, 0.05, 'sine', 0.05);
    else if (e.k === 'vento') { SO.r(0.5, 420, 0.05, 0, 1.4, 900); if (Math.abs(e.v) > 120 && !z.dv) { z.dv = 1; z.n('Vento!', 180, 120, '#fff', 20); } }
    else if (e.k === 'ninho') { SO.t(210, 0.3, 'sawtooth', 0.02, 0, 260); if (!z.dn) { z.dn = 1; z.n('Cuidado com o ninho', e.x, e.y - 34, '#ffc83d', 18); } }
    else if (e.k === 'cesta') SO.t(e.v ? 700 : 420, 0.05, 'sine', 0.03);
  },
  oni: (z, e) => {
    if (e.k === 'aviso') { SO.t(e.v.k === 'arranca' ? 660 : 520, 0.06, 'square', 0.022); SO.t(e.v.k === 'arranca' ? 880 : 390, 0.09, 'square', 0.022, 0.08); }
    else if (e.k === 'freia') { SO.t(1500, 0.34, 'sawtooth', 0.018, 0, 700); SO.r(0.3, 1800, 0.035, 0, 3, 900); z.tr(6); vib(30); }
    else if (e.k === 'arranca') { SO.t(70, 0.5, 'sawtooth', 0.05, 0, 170); z.tr(4); vib(18); }
    else if (e.k === 'curva') { SO.t(900, 0.4, 'sawtooth', 0.012, 0, 760); z.tr(2); }
    else if (e.k === 'buraco') { SO.t(90, 0.14, 'square', 0.06, 0, 50); SO.r(0.08, 300, 0.09); z.tr(9); vib(35); }
    else if (e.k === 'ufa') { nota(e.v > 20 ? 6 : 3); z.n('Ufa! +' + e.v, 180, 330, '#8fe0b2', e.v > 20 ? 28 : 22); vib(10); }
    else if (e.k === 'ponto') { SO.t(880, 0.16, 'sine', 0.05); SO.t(660, 0.24, 'sine', 0.05, 0.16); z.n('Ponto ' + e.v + '  +50', 180, 220, '#ffc83d', 26); z.p('ponto', 180, 240, ['#ffc83d', '#fff'], 10, 170); }
    else if (e.k === 'caiu') { SO.t(500, 0.4, 'triangle', 0.05, 0, 120); }
    else if (e.k === 'splat') { SO.r(0.2, 380, 0.16, 0, 0.8, 160); SO.t(150, 0.16, 'sine', 0.08, 0, 60); z.p('ponto', e.x, e.y, ['#fff', '#ffb3c7', '#ff5a4e'], 18, 230); z.tr(10); vib([30, 30, 70]); }
  },
  sum: (z, e) => {
    if (e.k === 'anda') SO.t(330, 0.04, 'triangle', 0.03); else if (e.k === 'esconde') { SO.r(0.09, 1300, 0.05); SO.t(240, 0.05, 'sine', 0.03); }
    else if (e.k === 'vira') SO.t(740, 0.07, 'square', 0.018, 0, 880);
    else if (e.k === 'triz') { nota(5); z.n('Por um triz +5', e.x + 60, e.y, '#8fe0b2', 20); vib(14); }
    else if (e.k === 'passou') { SO.t(587, 0.07, 'triangle', 0.035); z.n('+3', e.x, e.y, '#fff', 17); }
    else if (e.k === 'cebola') { [2, 4, 6].forEach((n, i) => SO.t(ESC[n], 0.1, 'triangle', 0.045, i * 0.06)); z.n('Cebola em oferta +25', 180, 330, '#ffc83d', 22); }
    else if (e.k === 'visto') { SO.t(620, 0.12, 'square', 0.04); SO.t(930, 0.3, 'square', 0.04, 0.12); z.tr(8); z.para(0.16); vib([50, 40, 50]); }
    else if (e.k === 'fotos') { SO.r(0.05, 4000, 0.08); SO.r(0.05, 4000, 0.08, 0.14); SO.t(300, 0.4, 'sawtooth', 0.03, 0.2, 200); z.tr(6); vib(60); }
  },
  bex: (z, e, s) => {
    if (e.k === 'tapa') { SO.t(300 + Math.min(12, s.combo) * 26, 0.09, 'sine', 0.075, 0, 460 + Math.min(12, s.combo) * 30); if (e.v) z.n('+' + e.v, e.x, e.y - 40, '#fff', 17); z.p('ponto', e.x, e.y + 26, ['#fff'], 3, 90); vib(8); }
    else if (e.k === 'triz') { SO.t(420, 0.09, 'sine', 0.08, 0, 700); nota(5); z.n('No susto +25', e.x, e.y - 40, '#ffc83d', 22); z.para(0.03); z.p('ponto', e.x, e.y + 30, ['#ffc83d', '#fff'], 8, 140); vib(18); }
    else if (e.k === 'balas') { SO.r(0.12, 1800, 0.14); [1, 3, 5, 7].forEach((n, i) => SO.t(ESC[n], 0.13, 'triangle', 0.05, 0.05 + i * 0.05)); z.p('bala', e.x, e.y, A.BXC.map(c => c[0]), 18, 260); z.n('Bala! +60', e.x, e.y, '#ff9fc0', 28); z.tr(6); z.para(0.05); vib([20, 20, 40]); }
    else if (e.k === 'chao' || e.k === 'furou') { SO.r(0.13, 1500, 0.2, 0, 0.6); SO.t(180, 0.12, 'square', 0.05, 0, 70); z.p('caco', e.x, e.y, ['#ff5a4e', '#ffc83d', '#2f8fe0'], 12, 220); z.tr(9); z.para(0.07); z.n(e.k === 'furou' ? 'O cacto!' : e.v ? (e.v === 1 ? 'Última chance' : 'Restam ' + e.v) : '', e.x, e.y - 50, '#ff8a7e', 22); vib(60); }
    else if (e.k === 'chega') SO.t(e.v === 'bala' ? 520 : 440, 0.16, 'sine', 0.035, 0, 330);
    else if (e.k === 'vento') { SO.r(0.7, 500, 0.06, 0, 1.4, 1000); if (!z.dv) { z.dv = 1; z.n('Olha o vento', 120, 200, '#fff', 20); } }
    else if (e.k === 'cacto') { SO.t(130, 0.2, 'square', 0.04); z.n('Quem trouxe um cacto?', 270, 400, '#8fe0b2', 18); }
  },
  mos: (z, e) => {
    if (e.k === 'zap') { SO.r(0.06, 3600, 0.09, 0, 0.7); SO.t(140 + e.v.c * 26, 0.07, 'square', 0.035); if (e.v.c > 1) SO.t(ESC[Math.min(8, e.v.c - 2)], 0.07, 'triangle', 0.03); z.e.zap = 0.42; z.p('raio', e.x, e.y, ['#fff', '#9fe0ff', '#ffe08a'], 6, 220, 0); if (e.v.c < 3) z.n('+' + e.v.g, e.x, e.y - 24, '#cfe4ff', 15); vib(e.v.c > 2 ? 14 : 8); }
    else if (e.k === 'fecha') { SO.t(ESC[Math.min(8, e.v)], 0.18, 'triangle', 0.05); z.n(e.v + ' de uma vez!', e.x, e.y - 50, '#ffe08a', Math.min(32, 18 + e.v * 1.6)); z.tr(Math.min(6, e.v)); }
    else if (e.k === 'pousa') { SO.t(980, 0.1, 'sawtooth', 0.02, 0, 820); }
    else if (e.k === 'pica') { SO.t(420, 0.2, 'square', 0.05, 0, 170); z.p('ponto', e.x, e.y, ['#ff4b4b'], 8, 120); z.n(e.v ? (e.v === 1 ? 'Quase acordando' : 'Ai!') : '', e.x + 40, e.y - 34, '#ff8a7e', 22); (z.s.bic = z.s.bic || []).push([e.x, e.y]); z.tr(8); vib(60); }
    else if (e.k === 'seis') { [0, 2, 4, 5, 7].forEach((n, i) => SO.t(ESC[n], 0.2, 'triangle', 0.05, i * 0.1)); z.n('06:00  +200', 180, 260, '#ffc83d', 30); }
  }
};

// ======================================================================
// CSS
// ======================================================================
B.css(`
.mini.fp-on{padding:0;background:#17131f}
.mini.fp-on .mini-card{max-width:none;max-height:none;width:100%;height:100%;border-radius:0;box-shadow:none;padding:0;overflow:hidden;background:#17131f;color:#fff}
.mini-card .m2-fp{height:100%;display:flex;flex-direction:column;--a:#ffc83d;--b:#d9442f}
.m2-fp>.m2-x{display:none}
.fp-cab{flex:none;height:calc(50px + env(safe-area-inset-top,0px));padding:env(safe-area-inset-top,0px) 4px 0;display:flex;align-items:center;background:var(--b);border-bottom:4px solid #2b2230;position:relative;z-index:3}
.fp-cab b{flex:1;font:700 20px/1.1 var(--f-t);color:var(--a);text-shadow:0 2px 0 #2b2230;letter-spacing:.3px;white-space:nowrap}
.fp-cab button{flex:none;width:46px;height:46px;display:grid;place-items:center;color:#fff;touch-action:manipulation}
.fp-cab svg{width:22px;height:22px}
.fp-pal{position:relative;flex:1;min-height:0;display:flex;align-items:center;justify-content:center;overflow:hidden;background:#17131f}
.fp-pal canvas{display:block;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.fp-crt{position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(rgba(20,10,30,.09) 0 1px,transparent 1px 3px)}
.fp-pe{flex:none;min-height:0;padding:8px 14px calc(10px + env(safe-area-inset-bottom,0px));display:flex;align-items:center;gap:10px;background:#231c2f;border-top:4px solid #2b2230;font:600 15px/1.25 var(--f-t);text-align:left;color:#d8cfe6}
.fp-pe[hidden]{display:none}
.fp-pe i{flex:none;font:700 15px var(--f-t);font-style:normal;color:#2b2230;background:var(--a);border-radius:8px;padding:5px 8px;letter-spacing:1px}
.fp-pe span{flex:1}.fp-pe b{color:#fff;font-variant-numeric:tabular-nums}
.fp-cam{position:absolute;inset:0;z-index:4;display:flex;flex-direction:column;justify-content:flex-end;background:linear-gradient(rgba(23,19,31,0),rgba(23,19,31,.72) 38%)}
.fp-cam.meio{justify-content:center;background:rgba(23,19,31,.72);padding:18px}
.fp-fim{background:var(--card);color:var(--tx);border-radius:24px 24px 0 0;border-top:4px solid #2b2230;padding:14px 16px calc(14px + env(safe-area-inset-bottom,0px));animation:fp-sobe .22s ease-out}
.fp-cam.meio .fp-fim{border-radius:24px;border:4px solid #2b2230}
@keyframes fp-sobe{from{transform:translateY(60px);opacity:0}}
.fp-cau{font:600 17px/1.3 var(--f-t);margin:0 0 4px;text-wrap:balance}
.fp-pts{font:700 50px/1 var(--f-t);margin:2px 0;font-variant-numeric:tabular-nums}
.fp-sel{display:inline-block;font:700 14px var(--f-t);border-radius:99px;padding:4px 12px;margin:2px 0 4px;background:var(--bg2);color:var(--tx2)}
.fp-sel.rec{background:#ffc83d;color:#2b2230}
.fp-tab{margin:8px 0 10px;border-radius:14px;background:#231c2f;color:#e9e2f4;padding:4px 0;font:600 15px/1 var(--f-t);text-align:left}
.fp-tab div{display:grid;grid-template-columns:26px 50px 1fr auto;gap:8px;align-items:center;padding:7px 12px}
.fp-tab u{text-decoration:none;color:#a79bbb;text-align:right}.fp-tab b{letter-spacing:2px;color:#ffc83d}
.fp-tab span{color:#c9bfda;font-size:14px;line-height:1.15;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fp-tab s{text-decoration:none;font-variant-numeric:tabular-nums}
.fp-tab .eu{background:#ffc83d;color:#2b2230}.fp-tab .eu *{color:#2b2230}
.fp-tab .vov b{color:#ff9fc0}
.fp-tab .pul{padding:0 12px;height:10px;color:#6d6180;line-height:6px;letter-spacing:3px;display:block;text-align:center}
.fp-de{width:100%;touch-action:manipulation}
.fp-out{display:block;width:100%;min-height:46px;margin-top:4px;font:600 16px var(--f-t);color:var(--tx2);touch-action:manipulation}
.fp-auto{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);z-index:3;background:rgba(23,19,31,.78);color:#fff;font:600 15px var(--f-t);border-radius:99px;min-height:44px;padding:0 18px;white-space:nowrap}
@media (prefers-reduced-motion:reduce){.fp-fim{animation:none}}
`);
const IC = { pausa: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="4" width="5" height="16" rx="1.5"/><rect x="14" y="4" width="5" height="16" rx="1.5"/></svg>', sai: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg>' };
// linhas da tabela: { i: iniciais, q: quem é, p: pontos, eu, vov }. Mostra as três de cima e as vizinhas da sua
FP.linhas = (L, n = 5) => {
  const e = L.findIndex(l => l.eu), v = new Set([0, 1, 2]); if (e >= 0) { v.add(e); v.add(e - 1); v.add(e + 1); }
  for (let k = 3; v.size < n && k < L.length; k++) v.add(k);
  const I = [...v].filter(k => k >= 0 && k < L.length).sort((a, b) => a - b); while (I.length > n) { const k = I.findIndex((j, m) => m > 0 && j !== e && j !== e - 1); I.splice(k > 0 ? k : I.length - 1, 1); }
  return `<div class="fp-tab">${I.map((k, m) => `${m && I[m - 1] !== k - 1 ? '<div class="pul">···</div>' : ''}<div class="${L[k].eu ? 'eu' : L[k].vov ? 'vov' : ''}"><u>${k + 1}</u><b>${esc(L[k].i)}</b><span>${esc(L[k].q || '')}</span><s>${L[k].p.toLocaleString('pt-BR')}</s></div>`).join('')}</div>`;
};

// ======================================================================
// GENTE EM CENA
// ======================================================================
const guard = {};
const retrato = async (p, h) => { const k = JSON.stringify([p.av, p.age, p.g, p.hair, h]); const g = guard[p.id] || {}; if (g.k === k) return g.v; const v = await A.pessoa(p, h); if (Object.keys(guard).length > 30) Object.keys(guard).slice(0, 12).forEach(z => { if (z !== 'me') delete guard[z]; }); guard[p.id] = { k, v }; return v; };
const CONHECE = ['ex', 'excon', 'sogro', 'chefe', 'colega', 'cunhado', 'tio', 'primo', 'conhecido', 'inimigo', 'amigo'];
FP.elenco = async k => {
  const G = B.G, e = { t: 0, gente: [], calmo: calmo() };
  e.cara = await retrato(G.me, [90, 45, 10]);
  if (k === 'sum') {
    let L = CONHECE.map(r => B.npcs([r]).filter(p => p.age >= 14 && !p.away)).reduce((a, b) => a.concat(b.slice(0, 2)), []).slice(0, 5); L = L.sort(() => Math.random() - 0.5);
    while (L.length < 5) L.push(A.desconhecido(L.length, L.length % 2 ? 'f' : 'm', 26 + L.length * 9));
    e.nomes = L.map(p => (/^fp/.test(p.id) ? ['O moço da academia', 'A vizinha do 302', 'O pai do Juninho', 'A moça da farmácia', 'O homem do seguro'][+p.id.slice(2)] : B.first(p)));
    for (const p of L) e.gente.push(await retrato(p, [90, 60]));
    e.chato = await retrato(FP._chato = FP._chato || A.desconhecido('c', 'm', 61), [90]);
  } else if (k === 'oni') { FP._bus = FP._bus || [A.desconhecido('b1', 'm', 44), A.desconhecido('b2', 'f', 68)]; for (const p of FP._bus) e.gente.push(await retrato(p, [60, 45, 10])); }
  if (k === 'mos') e.acorda = B.pick(['Eu desisto.', 'Que horas são?', 'Agora é guerra.', 'Foi no dedo!']);
  return e;
};

// ======================================================================
// A MÃO QUE ENSINA: antes do primeiro toque
// ======================================================================
const mao = (a, b, ap) => A.em(a, b, -0.35, ap ? 0.92 : 1, () => { if (ap) A.C(-1, -3, 17, 'rgba(255,255,255,.35)', '#fff', 3); A.M([-4, 38, -13, 27], 8, '#fff'); const D = [[-6, -2, 13, 36, 6.5], [6, 14, 11, 22, 5.5], [15, 16, 11, 20, 5.5], [23, 20, 9, 18, 4.5], [-6, 26, 38, 25, 10]]; D.forEach(d => A.R(...d, 0, 1, 5)); D.forEach(d => A.R(...d, '#fff')); A.M([7, 25, 7, 31], 2, A.INK, 0); A.M([16, 26, 16, 31], 2, A.INK, 0); A.M([24, 28, 24, 32], 2, A.INK, 0); });
const GESTO = {
  lou: t => { const u = t % 1.45; mao(250, 330 + (u < 0.18 ? 6 : 0), u < 0.3); },
  man: t => { const u = (t % 2) / 2, d = u < 0.55 ? u / 0.55 : u < 0.68 ? 1 : 0; mao(184 - d * 34, 420 + d * 92, u < 0.68); },
  oni: t => { const u = Math.sin(t * 2.2); mao(180 + u * 100, 440, 1); },
  sum: t => { const u = t % 2.2; mao(270, 420, u < 1.25); A.T(u < 1.25 ? 'segura: anda' : 'solta: some', 262, 396 - 24, 17, '#fff', 0, 1, 5); },
  bex: t => { const u = t % 1.2; mao(182, 330 + (u < 0.18 ? 6 : 0), u < 0.3); },
  mos: t => { mao(180 + Math.sin(t * 2.4) * 90, 384 + Math.sin(t * 4.8) * 22, 1); }
};

// ======================================================================
// A SESSÃO
// ======================================================================
let NIT = 2; // nitidez: celular que não dá conta de 60 quadros desenha com menos pontos, e o jogo continua liso
FP.sessao = (k, o = {}) => {
  const I = FP.I[k], NADA = { pts: 0, q: 1, auto: true, n: 0 };
  if (!I || typeof M2.session !== 'function' || typeof document === 'undefined') return Promise.resolve(NADA);
  let tecla = null, volta = null; // o Esc pausa antes de fechar: por isso escuta primeiro
  const antes = ev => { if (ev.key === 'Escape' && tecla && tecla()) { ev.preventDefault(); ev.stopImmediatePropagation(); } };
  window.addEventListener('keydown', antes, true);
  const ov = document.getElementById('mini'), fecha = r => { window.removeEventListener('keydown', antes, true); if (ov) ov.classList.remove('fp-on'); A.limpa(); if (volta) try { volta(); } catch (e) { } return r; };
  return M2.session('fp', { fallback: NADA, max: 3 * 3600e3 }, S => {
    if (ov) ov.classList.add('fp-on');
    const res = { pts: 0, q: 0, n: 0, quit: false, auto: false, max: 0 };
    S.render(`<div class="fp-cab"><button type="button" class="fp-bp" aria-label="Pausar">${IC.pausa}</button><b>${esc(I.n)}</b><button type="button" class="fp-bs" aria-label="Sair">${IC.sai}</button></div>
      <div class="fp-pal"><canvas aria-label="${esc(I.n)}. ${esc(I.r)}. No teclado: ${esc(I.kb)}." role="img"></canvas>${(B.G.year || 0) < 2062 ? '<div class="fp-crt"></div>' : ''}</div><div class="fp-pe" hidden></div>`);
    const box = S.q('.m2-fp'), pal = S.q('.fp-pal'), cv = S.q('canvas'), pe = S.q('.fp-pe'), ctx = cv.getContext('2d', { alpha: false });
    box.style.setProperty('--a', I.c[0]); box.style.setProperty('--b', I.c[1]);
    const inp = { d: false, x: 180, y: 300, ox: 180, oy: 300, q: [], s: false, kx: 0, ky: 0, e: false, h: false, kbd: false }, tc = {};
    const z = { fx: A.fx(), s: null, e: null, cong: 0, treme: 0, dv: 0, dn: 0,
      tr: v => { if (z.e && !z.e.calmo) z.treme = Math.max(z.treme, v); }, para: v => { z.cong = Math.max(z.cong, v); },
      n: (t, a, b, c, h) => { if (t) A.letra(z.fx, t, a, b, c, h); }, p: (q, a, b, c, n, v, g) => A.solta(z.fx, q, a, b, c, z.e && z.e.calmo ? Math.ceil(n / 3) : n, v, g) };
    let est = 'carrega', cw = 0, ch = 0, esc2 = 1, ta = 0, tm = 0, tab = [], alvo = null, cam = null, pd = null, paga = 1, zum = null;
    const mede = () => {
      const w = pal.parentNode.clientWidth, h = box.clientHeight - S.q('.fp-cab').offsetHeight, f = Math.min(w / W, h / H); cw = W * f; ch = H * f;
      pe.hidden = !(h - ch >= 58) || !!o.meta; if (!pe.hidden) pe.style.minHeight = Math.min(150, h - ch) + 'px';
      const dpr = Math.min(NIT, window.devicePixelRatio || 1); cv.style.width = cw + 'px'; cv.style.height = ch + 'px'; cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); esc2 = cv.width / W; A.limpa();
    };
    S.listen(window, 'resize', () => { mede(); });
    // ---------- perseguição da tabela ----------
    const persegue = () => {
      const p = z.s ? z.s.pts : 0; let mudou = !alvo;
      while (tab.length && alvo !== 'fim') { const a = tab.filter(l => !l.eu && l.p >= p && !l.pas).sort((x, y) => x.p - y.p)[0]; for (const l of tab) if (!l.eu && !l.pas && l.p < p) { l.pas = 1; mudou = true; if (p > 0 && est === 'jogo') { SO.t(784, 0.1, 'triangle', 0.045); SO.t(1047, 0.16, 'triangle', 0.045, 0.09); z.n(l.vov ? 'Passou VOV' : l.meu ? 'Recorde seu!' : 'Passou ' + l.i, 180, 150, l.meu ? '#8fe0b2' : '#ffc83d', l.vov ? 34 : l.meu ? 28 : 24); if (l.vov) { z.p('ponto', 180, 170, ['#ff9fc0', '#ffc83d', '#fff'], 24, 260); vib([30, 40, 60]); } } } alvo = a || 'fim'; if (!mudou) break; mudou = false; pinta(); break; }
      if (alvo && alvo !== 'fim' && !pe.hidden) { const b = pe.querySelector('b'); if (b) b.textContent = alvo.p - p > 0 ? (alvo.p - p + 1).toLocaleString('pt-BR') : 'empate'; }
    };
    const pinta = () => { if (pe.hidden || !tab.length) return; pe.innerHTML = alvo === 'fim' || !alvo ? `<i>1º</i><span>Ninguém acima de você nesta máquina.</span>` : `<i>${esc(alvo.i)}</i><span>${alvo.meu ? 'Seu recorde:' : esc(alvo.q || 'Alguém do bairro') + (/, /.test(alvo.q || '') ? ', fez' : ' fez')} ${alvo.p.toLocaleString('pt-BR')}<br>Para passar: <b></b></span>`; };
    // ---------- zumbido dos pernilongos ----------
    const zumbe = v => { if (k !== 'mos') return; try { if (!zum) { const c = nivel() && cx(); if (!c) return; const os = c.createOscillator(), g = c.createGain(), l = c.createBiquadFilter(); os.type = 'sawtooth'; os.frequency.value = 590; l.type = 'lowpass'; l.frequency.value = 1500; g.gain.value = 0; os.connect(l); l.connect(g); g.connect(c.destination); os.start(); zum = { os, g, c }; S.offs.push(() => { try { os.stop(); } catch (e) { } }); } zum.g.gain.setTargetAtTime(v * nivel(), zum.c.currentTime, 0.08); zum.os.frequency.setTargetAtTime(560 + Math.sin(tm * 5) * 60, zum.c.currentTime, 0.05); } catch (e) { } };
    // ---------- começo, pausa, fim ----------
    const tira = () => { if (cam) cam.remove(); cam = null; };
    const poe = (html, cls) => { tira(); cam = document.createElement('div'); cam.className = 'fp-cam ' + (cls || ''); cam.innerHTML = html; pal.parentNode.appendChild(cam); return cam; };
    const nova = () => {
      z.s = FP.J[k].cria(Math.random); z.fx = A.fx(); z.cong = z.treme = z.dv = z.dn = 0; inp.d = false; inp.q = []; inp.s = inp.e = false; z.e.zap = 0; alvo = null;
      tab = (o.tabela ? o.tabela() : []).map(l => Object.assign({}, l)); est = 'pronto'; ta = 0; tira(); auto(); pinta(); persegue();
    };
    const auto = () => { if (!o.meta || res.n) return; const b = document.createElement('button'); b.type = 'button'; b.className = 'fp-auto'; b.textContent = 'Resolver no automático'; b.onclick = S.guard(() => { SO.t(660, 0.05); S.end(Object.assign(res, { auto: true, q: 1 })); }); pal.appendChild(b); };
    const comeca = () => { est = 'jogo'; const b = S.q('.fp-auto'); if (b) b.remove(); if (paga && o.paga) o.paga(); paga = 0; };
    const pausa = () => {
      if (est !== 'jogo' && est !== 'volta') return false; est = 'pausa'; inp.d = false; zumbe(0);
      const c = poe(`<div class="fp-fim"><p class="fp-cau">Pausado</p><p class="fp-sel">${z.s.pts.toLocaleString('pt-BR')} pontos</p><button type="button" class="btn primary big fp-de">Continuar</button><button type="button" class="fp-out">${o.meta ? 'Parar por aqui' : 'Encerrar partida'}</button></div>`, 'meio');
      c.querySelector('.fp-de').onclick = S.guard(segue); c.querySelector('.fp-out').onclick = S.guard(() => { z.s.fim = 'saiu'; acaba(true); }); foca(c); return true;
    };
    const segue = () => { tira(); est = 'volta'; ta = 0; SO.t(520, 0.06); };
    const foca = c => inp.kbd && S.after(60, () => { try { c.querySelector('.fp-de').focus({ preventScroll: true }); } catch (e) { } });
    const acaba = quit => {
      const s = z.s; est = 'fim'; ta = 0; zumbe(0); res.n++; res.pts = s.pts; res.max = Math.max(res.max, s.pts); res.quit = !!quit;
      if (o.meta) { res.q = s.pts >= o.meta[1] ? 2 : s.pts >= o.meta[0] ? 1 : 0; }
      M2.last = { game: 'fp_' + k, pts: s.pts, at: Date.now(), quit: !!quit };
      const m = s.fim, nm = z.e.nomes && s.quem >= 0 ? z.e.nomes[s.quem % z.e.nomes.length] : '', L = CAUSA[m] || CAUSA.saiu;
      const f = L[0].length ? L.map(t => (typeof t === 'function' ? () => t(nm) : t)) : L, r = (o.fim && o.fim(s.pts, s, res)) || {};
      const c = poe(`<div class="fp-fim"><p class="fp-cau">${esc(sorte(m, f))}</p><div class="fp-pts">${s.pts.toLocaleString('pt-BR')}</div>${r.selo ? `<div class="fp-sel${r.rec ? ' rec' : ''}">${esc(r.selo)}</div>` : ''}${r.tab ? FP.linhas(r.tab) : ''}<button type="button" class="btn primary big fp-de">${o.meta ? 'Continuar' : 'De novo'}</button>${o.meta ? '' : `<button type="button" class="fp-out">${esc(r.sair || 'Sair')}</button>`}</div>`);
      if (r.rec) { [0, 2, 4, 5, 7].forEach((n, i) => SO.t(ESC[n], 0.16, 'triangle', 0.05, i * 0.08)); if (B.confetti && !z.e.calmo) try { B.confetti(); } catch (e) { } }
      const t0 = performance.now(), b = c.querySelector('.fp-de'), go = S.guard(() => { if (performance.now() - t0 < 320) return; SO.t(660, 0.05); if (o.meta) return S.end(res); if (o.denovo && o.denovo() === false) return S.end(res); paga = 1; nova(); });
      b.onclick = go; const x = c.querySelector('.fp-out'); if (x) x.onclick = S.guard(() => { SO.t(440, 0.05); S.end(res); }); foca(c); de = go;
    };
    let de = null;
    S.onQuit = () => { if (est === 'jogo' || est === 'pausa' || est === 'volta') { if (o.fim && z.s) o.fim(z.s.pts, z.s, res); res.pts = z.s.pts; res.n++; res.quit = true; if (o.meta) res.q = z.s.pts >= o.meta[1] ? 2 : z.s.pts >= o.meta[0] ? 1 : 0; } else if (!res.n) { res.quit = true; if (o.meta) { res.auto = true; res.q = 1; } } return res; };
    S.q('.fp-bp').onclick = S.guard(() => { if (est === 'pausa') segue(); else pausa(); });
    S.q('.fp-bs').onclick = S.guard(() => { if (est === 'jogo' || est === 'volta') pausa(); else if (est === 'pausa') { z.s.fim = 'saiu'; acaba(true); } else S.quit(); });
    S.listen(document, 'visibilitychange', () => { if (document.hidden) pausa(); });
    tecla = () => { if (est === 'jogo' || est === 'volta') { pausa(); return true; } if (est === 'pausa') { segue(); return true; } return false; };
    // ---------- dedo ----------
    const pos = ev => { const r = cv.getBoundingClientRect(); return [(ev.clientX - r.left) / r.width * W, (ev.clientY - r.top) / r.height * H]; };
    const toca = p => { if (est === 'pronto') { if (ta < 0.12) return false; comeca(); } if (est === 'morte') { if (ta > 0.55) ta = 9; return false; } return est === 'jogo'; };
    S.listen(cv, 'pointerdown', ev => { ev.preventDefault(); const p = pos(ev); if (!toca(p)) return; pd = ev.pointerId; try { cv.setPointerCapture(pd); } catch (e) { } inp.d = true; inp.kbd = false; inp.x = inp.ox = p[0]; inp.y = inp.oy = p[1]; inp.q.push(p); });
    S.listen(cv, 'pointermove', ev => { if (ev.pointerId !== pd || !inp.d) return; const p = pos(ev); inp.x = p[0]; inp.y = p[1]; });
    const solta = ev => { if (ev.pointerId !== pd) return; pd = null; if (inp.d) { inp.d = false; if (ev.type !== 'pointercancel') inp.s = true; } };
    S.listen(cv, 'pointerup', solta); S.listen(cv, 'pointercancel', solta);
    S.listen(cv, 'touchstart', ev => ev.preventDefault(), { passive: false }); S.listen(cv, 'contextmenu', ev => ev.preventDefault());
    // ---------- teclado ----------
    const DIR = { ArrowLeft: 'l', a: 'l', ArrowRight: 'r', d: 'r', ArrowUp: 'u', w: 'u', ArrowDown: 'b', s: 'b' };
    const setas = () => { inp.kx = (tc.r ? 1 : 0) - (tc.l ? 1 : 0); inp.ky = (tc.b ? 1 : 0) - (tc.u ? 1 : 0); inp.h = !!(tc.e || tc.r); };
    S.onKey = ev => {
      const q = DIR[ev.key], sp = ev.key === ' ' || ev.key === 'Enter';
      if (est === 'fim' || est === 'pausa') { if (sp && !ev.repeat) { if (est === 'fim') { if (de && !(document.activeElement && document.activeElement.classList.contains('fp-out'))) { de(); return true; } return false; } if (!(document.activeElement && document.activeElement.classList.contains('fp-out'))) { segue(); return true; } } return false; }
      if ((ev.key === 'p' || ev.key === 'P') && pausa()) return true;
      if (!q && !sp) return false; if (ev.repeat) return true;
      if (est === 'pronto') { if (ta < 0.2) return true; comeca(); } if (est === 'morte' && ta > 0.55) { ta = 9; return true; }
      inp.kbd = true; if (q) tc[q] = 1; else { tc.e = 1; if (est === 'jogo') inp.e = true; } setas(); return true;
    };
    S.listen(window, 'keyup', ev => { const q = DIR[ev.key]; if (q) tc[q] = 0; else if (ev.key === ' ' || ev.key === 'Enter') tc.e = 0; setas(); });
    S.listen(window, 'blur', () => { for (const q in tc) tc[q] = 0; setas(); });
    // ---------- quadro ----------
    let ant = 0, media = 16, conta = 0;
    const passo = dt => {
      const s = z.s, n = Math.max(1, Math.ceil(dt / 0.0112));
      for (let i = 0; i < n; i++) {
        FP.J[k].passo(s, inp, dt / n); inp.q = []; inp.s = false; inp.e = false;
        if (s.ev.length) { const L = s.ev; s.ev = []; for (const e of L) EV[k](z, e, s); }
      }
    };
    const voaBolo = dt => { // o bolo sai das mãos e acha alguém
      const s = z.s; if (k !== 'oni' || !s.fim || s.fim === 'saiu') return; const l = Math.sign(s.a) || 1;
      if (!s.bs && !s.bv) s.bv = { x: 180 + Math.sin(s.a) * 150, y: 556 - Math.cos(s.a) * 150, vx: l * 90, vy: -210, g: s.a };
      if (s.bv) { const b = s.bv; b.vy += 1100 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.g += l * 5 * dt; s.bs2 = 1; if (b.y > 424) { EV.oni(z, { k: 'splat', x: b.x, y: 424 }); s.bv = null; s.bs = 1; } }
    };
    const hud = () => {
      const s = z.s, t = z.s.pts.toLocaleString('pt-BR'); z.hp = z.hp == null ? s.pts : z.hp; if (s.pts !== z.hu) { z.hz = 1; z.hu = s.pts; } z.hz = (z.hz || 0) * 0.86;
      A.em(180, 38, 0, 1 + z.hz * 0.16, () => A.T(t, 0, 0, 40, '#fff', 0, 1, 8));
      const V = k === 'man' ? s.mao : s.vida, N = k === 'man' ? 2 : 3, ic = A.vidaIcone[k];
      if (V != null && ic) for (let i = 0; i < N; i++) A.em(26 + i * (k === 'man' ? 25 : 28), 34, 0, 1, () => { if (i < V) ic(); else A.alfa(0.28, ic); });
      if (k === 'sum') A.T(s.m + ' m', 344, 36, 17, '#fff', 'right', 1, 5);
      if (k === 'lou' && !s.fim) { A.C(328, 40, 25, 'rgba(255,255,255,.9)', 1, 2.4); A.em(328, 40 + FP.LOUCA[s.prox].h * 0.17, 0, 0.33, () => A.PECA[s.prox]('#2f6fd6')); }
      if (o.meta) { const m = o.meta[s.pts >= o.meta[0] ? 1 : 0]; A.R(112, 64, 136, 13, 6.5, 'rgba(43,34,48,.55)'); A.R(114, 66, Math.max(9, 132 * lim(s.pts / m, 0, 1)), 9, 4.5, s.pts >= o.meta[0] ? '#8fe0b2' : '#ffc83d'); }
    };
    S.loop(now => {
      if (est === 'carrega') { ant = now; return; }
      if (est === 'jogo' && now - ant < 200) { media += (now - ant - media) * 0.05; if (++conta > 60 && media > 23 && NIT > 1 && (window.devicePixelRatio || 1) > 1) { NIT = NIT > 1.5 ? 1.5 : 1; media = 16; conta = 0; mede(); } }
      let dt = lim((now - ant) / 1000, 0, 0.05); ant = now; if (est === 'pausa') return; tm += dt; ta += dt; z.e.t = tm; const s = z.s;
      if (est === 'pronto') { if (k === 'lou') { FP.J.lou.passo(s, { q: [], kx: 0, ky: 0 }, dt); s.ev = []; } }
      else if (est === 'volta') { if (ta > 0.75) { est = 'jogo'; } }
      else if (est === 'jogo') {
        if (z.cong > 0) z.cong -= dt; else passo(dt);
        persegue(); if (k === 'mos') zumbe(s.fim ? 0 : Math.min(0.011, 0.004 * Math.sqrt(s.mos.length)));
        if (s.fim) { est = 'morte'; ta = 0; zumbe(0); if (A.INK && s.fim !== 'desabou') z.para(0.1); }
        else if (o.meta && s.pts >= o.meta[1] && !z.ok) { z.ok = 1; s.fim = 'meta'; est = 'morte'; ta = 0.3; [2, 4, 6].forEach((n, i) => SO.t(ESC[n], 0.14, 'triangle', 0.05, i * 0.07)); z.n('Conseguiu!', 180, 240, '#8fe0b2', 34); }
      } else if (est === 'morte') { if (z.cong > 0) z.cong -= dt; else if (s.fim !== 'meta') { passo(dt); voaBolo(dt); } if (ta > (s.fim === 'desabou' ? 1.7 : 1.35)) acaba(); }
      else if (est === 'fim' && s.fim !== 'saiu' && s.fim !== 'meta' && ta < 3) { passo(dt); voaBolo(dt); }
      if (z.e.zap) z.e.zap = Math.max(0, z.e.zap - dt * 2.4);
      z.treme *= Math.exp(-dt * 9); if (z.treme < 0.2) z.treme = 0;
      A.pega(ctx, esc2); ctx.setTransform(esc2, 0, 0, esc2, 0, 0); if (z.treme) ctx.translate(Math.sin(tm * 91) * z.treme, Math.cos(tm * 77) * z.treme * 0.7);
      const fm = s.fim; if (fm === 'meta' || fm === 'saiu') s.fim = ''; A.cena[k](s, z.e); s.fim = fm; A.desenhaFx(z.fx, dt); ctx.setTransform(esc2, 0, 0, esc2, 0, 0); if (est !== 'fim') hud();
      if (est === 'pronto') { GESTO[k](tm); const w = I.r.length * 9.4 + 34; A.R(180 - w / 2, 84, w, 38, 19, '#2b2230'); A.T(I.r, 180, 103.500, 18, '#fff'); }
      if (est === 'volta') A.T(ta < 0.4 ? 'Pronto?' : 'Vai!', 180, 280, 46, '#ffc83d', 0, 1, 9);
      if (est === 'morte' && ta < 1.6 && TITULO[s.fim] && s.fim !== 'meta') A.em(180, 200, 0, Math.min(1, 0.5 + ta * 4), () => A.T(TITULO[s.fim], 0, 0, 44, '#fff', 0, 1, 10));
    });
    mede(); FP.elenco(k).then(S.guard(e => { z.e = e; nova(); }), S.fail);
    S.dbg = { z, inp, est: () => est, res, nit: () => NIT }; FP._s = S; volta = () => { FP._s = null; };
  }).then(fecha, e => { fecha(); throw e; });
};
// registrados no lugar dos minijogos para que simulações e testes os troquem do mesmo jeito que os outros
B.mini = B.mini || {};
FP.K.forEach(k => { B.mini['fp_' + k] = o => FP.sessao(k, o); });
})();
