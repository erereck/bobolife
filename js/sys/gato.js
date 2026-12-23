/* BoboLife — As sete vidas do gato (3 de 3): um jogo curto dentro do jogo. Sete vidas de um minuto, uma pessoa em cada uma.
   O cachorro (caramelo.js) se joga com escolhas; o gato, com o dedo.
   Textos em gato_txt.js, desenhos em gato_arte.js. Ordem de carga: gato_txt.js → gato_arte.js → gato.js, depois de caramelo.js e vidas.js.
   Estado: B.meta.gt = { cur: a partida em andamento em TEXTO | '', n: partidas terminadas, v: lugares já vistos (do mais antigo ao último),
     u: { n nome, k cor, g, h a vida da sétima } do último gato, d: gestos que a pessoa já sabe, t: 1 depois dos sete copos }
   cur é texto porque a nuvem junta o meta campo a campo: um objeto viraria mistura de duas partidas.
   Igual ao caramelo, nada aqui toca em B.G nem no save da vida: o modo NÃO usa B.saveMeta/B.save/B.log/UI.act. GT.salva grava só o meta. */
'use strict';
(function () {
const B = window.B;
const GT = B.sys.gato, A = GT.A, L = GT.L, C = A.C;
const UI = () => B.ui, $ = id => document.getElementById(id), esc = s => B.esc(s);
const TEM = () => typeof document !== 'undefined' && !!document.head && typeof document.createElement === 'function';
const R = () => Math.random(), um = a => a[Math.floor(R() * a.length)], lim = (v, a, b) => Math.max(a, Math.min(b, v));
const mistura = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const calmo = () => !!(B.conforto && B.conforto.calmo && B.conforto.calmo());
const IDS = Object.keys(L), CORES = Object.keys(A.PEL);

// ===== ESTADO
const META = 'bobolife.meta.v1';
const st = () => { const m = B.meta && B.meta.gt; return m && typeof m === 'object' && !Array.isArray(m) ? m : null; };
const casa = () => { if (!st()) B.meta.gt = { cur: '', n: 0, v: '' }; return B.meta.gt; };
GT.salva = ja => { B.store.set(META, B.meta); if (B.cloud && B.cloud.schedule) B.cloud.schedule(ja ? 1 : 8000); };
// J: k cor, g gênero, or os seis lugares, i a vida (0 a 6), me [[lugar, tipo]], cp copos, u lembranças usadas, h a sétima, nf o nome que ficou
const escreve = J => ['1', J.k, J.g, J.or.join(','), J.i, J.me.map(x => x.join('.')).join(','), J.cp.map(x => (x ? 1 : 0)).join(''), J.u.map(x => (x ? 1 : 0)).join(''), encodeURIComponent(J.h || ''), encodeURIComponent(J.nf || '')].join('|');
const le = t => {
  const p = String(t || '').split('|'); if (p[0] !== '1' || p.length < 10) return null;
  const or = p[3].split(',').filter(x => L[x]), bits = s => Array.from({ length: 7 }, (_, i) => (s[i] === '1' ? 1 : 0)); if (or.length !== 6 || new Set(or).size !== 6) return null;
  const i = lim(parseInt(p[4], 10) || 0, 0, 6), me = p[5].split(',').map(x => x.split('.')).filter(x => L[x[0]] && GT.TIPO[x[1]]).slice(0, 5); let h = '', nf = ''; try { h = decodeURIComponent(p[8]); nf = decodeURIComponent(p[9]); } catch (e) { }
  return { k: A.PEL[p[1]] ? p[1] : 'raj', g: p[2] === 'f' ? 'f' : 'm', or, i, me, cp: bits(p[6]), u: bits(p[7]), h, nf };
};
let J = null;
const guarda = () => { casa().cur = J ? escreve(J) : ''; GT.salva(true); };
// primeiro os lugares ainda não vistos. A ordem evita repetir gesto em vidas seguidas
const sorteia = v => {
  const vis = String(v || '').split(',').filter(x => L[x]), novos = mistura(IDS.filter(x => !vis.includes(x))), seis = novos.concat(vis).slice(0, 6);
  let best = null, nota = 99; for (let k = 0; k < 40 && nota; k++) { const o = mistura(seis); let q = 0; for (let i = 1; i < 6; i++) { const a = L[o[i - 1]], b = L[o[i]]; if (a.g1.g === b.g1.g) q++; if (a.g2.g === b.g2.g) q++; if (a.g2.g === b.g1.g) q++; } if (q < nota) { nota = q; best = o; } } return best;
};
const lemb = ([id, t]) => (t === 'n' ? 'o nome ' + L[id].nm : L[id].lem[t]);
const fmt = (s, o = {}) => String(s).replace(/\{([^{}|]*)\|([^{}]*)\}/g, (_, m, f) => (J && J.g === 'f' ? f : m)).replace(/\{o\}/g, J && J.g === 'f' ? 'a' : 'o').replace(/\{([A-Z]+)\}/g, (m, k) => (o[k] != null ? o[k] : m));

// ===== SOM: miado, ronrom, vidro e unha, feitos na hora
const VOL = [0, 0.5, 1, 1.8];
const ctx = () => { try { return B.som && B.som.nivel() ? B.som.contexto() : null; } catch (e) { return null; } };
const cabo = (...l) => { l.reduce((x, y) => { x.connect(y); return y; }); };
let ruidoB = null;
const ruido = (f, d, v, q = 1.2, quando = 0) => { const a = ctx(); if (!a) return; try { if (!ruidoB || ruidoB.sampleRate !== a.sampleRate) { ruidoB = a.createBuffer(1, a.sampleRate, a.sampleRate); const x = ruidoB.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = R() * 2 - 1; } const s = a.createBufferSource(), b = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + quando; s.buffer = ruidoB; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v * VOL[B.som.nivel()], t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); cabo(s, b, g, a.destination); s.start(t, R() * 0.6, d + 0.05); } catch (e) { } };
const miado = () => {
  const a = ctx(); if (!a) return () => { };
  try {
    const o = a.createOscillator(), o2 = a.createOscillator(), b = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime, v = 0.05 * VOL[B.som.nivel()], base = 400 + R() * 60;
    o.type = 'sawtooth'; o2.type = 'triangle'; b.type = 'bandpass'; b.Q.value = 1.6; b.frequency.setValueAtTime(700, t); b.frequency.linearRampToValueAtTime(1500, t + 0.3);
    for (const [x, k] of [[o, 1], [o2, 2]]) { x.frequency.setValueAtTime(base * k * 0.8, t); x.frequency.linearRampToValueAtTime(base * k * 1.45, t + 0.22); x.frequency.linearRampToValueAtTime(base * k * 1.3, t + 2.4); x.connect(b); x.start(t); }
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.07); cabo(b, g, a.destination);
    let fim = false; return () => { if (fim) return; fim = true; try { const q = a.currentTime; g.gain.cancelScheduledValues(q); g.gain.setTargetAtTime(0.0001, q + 0.05, 0.07); b.frequency.cancelScheduledValues(q); b.frequency.setTargetAtTime(420, q, 0.08); for (const x of [o, o2]) { x.frequency.cancelScheduledValues(q); x.frequency.setTargetAtTime(base * 0.75, q, 0.12); x.stop(q + 0.6); } } catch (e) { } };
  } catch (e) { return () => { }; }
};
let rrr = null;
const ronrom = liga => { const a = liga ? ctx() : null; if (!liga || !a) { if (rrr) { const r = rrr; rrr = null; try { r.g.gain.setTargetAtTime(0.0001, r.a.currentTime, 0.2); r.o.forEach(x => x.stop(r.a.currentTime + 1)); } catch (e) { } } return; } if (rrr) return; try { const o = a.createOscillator(), m = a.createOscillator(), mg = a.createGain(), f = a.createBiquadFilter(), g = a.createGain(), v = 0.05 * VOL[B.som.nivel()]; o.type = 'sawtooth'; o.frequency.value = 74; m.type = 'square'; m.frequency.value = 23; mg.gain.value = v * 0.5; f.type = 'lowpass'; f.frequency.value = 340; g.gain.setValueAtTime(0.0001, a.currentTime); g.gain.setTargetAtTime(v * 0.6, a.currentTime, 0.3); m.connect(mg); mg.connect(g.gain); cabo(o, f, g, a.destination); o.start(); m.start(); rrr = { a, g, o: [o, m] }; } catch (e) { rrr = null; } };
const vidro = () => { [2093, 3136, 2637, 4186, 3520].forEach((f, i) => B.som && B.som.tone && B.som.tone(f, 0.16 + R() * 0.12, 'triangle', 0.05, i * 0.035 + R() * 0.02)); ruido(5200, 0.22, 0.12, 0.7); };
const treme = p => { try { if (B.meta.settings.vibrate && navigator.vibrate) navigator.vibrate(p); } catch (e) { } };
const sfx = s => { try { B.sfx(s); } catch (e) { } };
const clica = (id, fn) => { const e = $(id); if (e) e.onclick = () => { sfx('tap'); fn(); }; };

// ===== O PALCO
let tok = 0, viva = false, vb = { x: 0, y: 0, w: 360, h: 380 }, cam = null, alvo = null, prop = 380 / 360, fundoBase = 0, ges = null, seg = null, gat = null, K = null, tela = '', id0 = '', sexta = false, dedo = null, tocou = null, ult = 0, rafId = 0;
const espera = ms => { const t = tok; return new Promise(r => setTimeout(() => { if (t === tok) r(); }, ms)); };
const palco = () => $('gtPalco');
const cheio = () => { const w = Math.min(360, 380 / prop), h = w * prop; return { x: (360 - w) / 2, y: fundoBase ? 380 - h : lim(196 - h / 2, 0, 380 - h), w }; };
// c = [x, y, largura]; 'sala' = só o cômodo
const enquadra = c => {
  if (!c) return cheio(); if (c === 'sala') { const w = Math.min(360, 300 / prop); return { x: (360 - w) / 2, y: 300 - w * prop, w }; } const t = cheio(), w = Math.min(c[2], t.w), h = w * prop, cy = c[1] + c[2] * 0.5; return { x: lim(c[0] + (c[2] - w) / 2, 0, 360 - w), y: lim(cy - h / 2, 0, 380 - h), w };
};
let camP = null;
const vai = c => { camP = c || null; alvo = enquadra(c); if (!cam || calmo()) { cam = Object.assign({}, alvo); poeCam(); } };
const poeCam = () => { vb = { x: cam.x, y: cam.y, w: cam.w, h: cam.w * prop }; const v = `${vb.x.toFixed(2)} ${vb.y.toFixed(2)} ${vb.w.toFixed(2)} ${vb.h.toFixed(2)}`; for (const i of ['gtS', 'gtT']) { const e = $(i); if (e) e.setAttribute('viewBox', v); } };
const mede = () => { const p = palco(); if (!p || !p.clientWidth) return; prop = p.clientHeight / p.clientWidth; $('gtDock').style.height = 80 / (cheio().w * prop) * 100 + '%'; alvo = enquadra(camP); cam = Object.assign({}, alvo); poeCam(); poePontos(); };
const parada = () => cam && alvo && Math.abs(cam.w - alvo.w) < 2 && Math.abs(cam.x - alvo.x) < 2 && Math.abs(cam.y - alvo.y) < 2;
const px = () => { const p = palco(); return vb.w / ((p && p.clientWidth) || 360); };
const ponto = e => { const q = palco().getBoundingClientRect(); return { x: vb.x + (e.clientX - q.left) / q.width * vb.w, y: vb.y + (e.clientY - q.top) / q.height * vb.h, X: e.clientX, Y: e.clientY, t: e.timeStamp || Date.now() }; };
const naTela = (x, y) => [(x - vb.x) / vb.w * 100, (y - vb.y) / vb.h * 100];
const poe = (id, s) => { const e = $(id); if (e) e.innerHTML = s; };
const tr = (id, t) => { const e = $(id); if (e) e.setAttribute('transform', t); };

// o gato em cena
const pinta = () => { if (!gat) return; const o = { o: gat.o, ol: gat.ol, bo: gat.bo, gi: gat.gi }, c = [gat.pose, JSON.stringify(o), gat.x.toFixed(1), gat.y.toFixed(1), gat.k, gat.fl, gat.dy || 0, gat.on].join(); if (c === gat.c) return; const e = $('gtGato'); if (!e) return; if (gat.c1 !== gat.pose + JSON.stringify(o)) { gat.c1 = gat.pose + JSON.stringify(o); e.innerHTML = A.gato(gat.pose, J.k, o); } gat.c = c; e.setAttribute('transform', `translate(${gat.x.toFixed(1)} ${(gat.y - (gat.dy || 0)).toFixed(1)}) scale(${((gat.fl ? -1 : 1) * gat.k).toFixed(3)} ${gat.k.toFixed(3)})`); e.style.opacity = gat.on === 0 ? 0 : 1; };
const pose = (p, o) => { Object.assign(gat, { pose: p, bo: 0, gi: 0, pisca: '' }, o || {}); pinta(); };
const anda = (x, y, p, o = {}) => new Promise(res => {
  const t = tok, x0 = gat.x, y0 = gat.y, d = Math.hypot(x - x0, y - y0), k1 = o.k || gat.k, k0 = gat.k, fim = () => { gat.x = x; gat.y = y; gat.dy = 0; gat.k = k1; gat.mov = null; gat.c = ''; pose(p || 'sent', { o: o.o || 'm' }); res(); };
  if (d < 6 || calmo()) return fim();
  const dur = lim(d * 4.2, 260, 900), pulo = Math.abs(y - y0) > 34 ? 30 + Math.abs(y - y0) * 0.16 : 0; gat.fl = x < x0 ? 1 : 0; pose('anda', { o: 'a' }); let s = 0;
  gat.mov = dt => { if (t !== tok) return; s += dt; const f = Math.min(1, s / dur), q = f < 0.5 ? 2 * f * f : 1 - 2 * (1 - f) * (1 - f); gat.x = x0 + (x - x0) * q; gat.y = y0 + (y - y0) * q; gat.k = k0 + (k1 - k0) * q; gat.dy = pulo * Math.sin(Math.PI * q); if (f >= 1) { gat.fl = 0; fim(); } };
});
const olha = q => { if (!gat || !['a', 'm', 'g'].includes(gat.o) || gat.pose === 'dorme' || gat.pose === 'costas') return; const dx = q.x - gat.x, dy = q.y - (gat.y - 55 * gat.k), d = Math.hypot(dx, dy) || 1; const f = gat.fl ? -1 : 1; const ol = [Math.round(dx / d * 2) * 0.8 * f, Math.round(dy / d * 2) * 0.7]; if (!gat.ol || ol[0] !== gat.ol[0] || ol[1] !== gat.ol[1]) { gat.ol = ol; pinta(); } };
const pata = (q, unha) => { const e = $('gtPata'); if (!e) return; if (!q) { e.style.opacity = 0; return; } const u = unha ? 1 : 0; if (e.dataset.u !== String(u) || e.dataset.k !== J.k) { e.dataset.u = u; e.dataset.k = J.k; e.innerHTML = A.pata(J.k, unha); } const bx = vb.x + vb.w * 0.5 + (q.x - vb.x - vb.w * 0.5) * 0.35, by = vb.y + vb.h * 1.45, ang = Math.atan2(q.x - bx, by - q.y) * 180 / Math.PI, k = vb.w / 360 * (q.k || 1.05); e.style.opacity = 1; e.setAttribute('transform', `translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) rotate(${ang.toFixed(1)}) scale(${k.toFixed(3)})`); };

// a pessoa
let pes = null;
const pintaPes = (bond, o = {}) => { if (!pes) return; if (bond != null) pes.b = bond; Object.assign(pes, o); const [x, y, k] = pes.pe; poe('gtPes', A.pessoa(pes.P, pes.P.a, x, y, k, pes.b) + (pes.dorme ? palpebras(pes.P, x, y, k) : '')); };
const palpebras = (P, x, y, k) => { const s = k / 100, pele = B.SKINS[P.av.skin]; return `<g transform="translate(${x} ${y}) scale(${s})">${[41, 59].map(v => A.el(v, 46, 4.4, 4.8, pele) + A.st(`M${v - 4} 46.6Q${v} 50 ${v + 4} 46.6`, '#2b2230', 1.7)).join('')}</g>`; };

// o texto e os botões
const diz = (s, o = {}) => { const e = $('gtTxt'); if (!e) return; e.innerHTML = `<p>${esc(s)}</p>${o.q ? `<p class="gt-q"><b>Não quero nada.</b> <i>(${esc(o.q)})</i></p>` : ''}${o.d ? `<p class="gt-dica">${esc(o.d)}</p>` : ''}`; e.scrollTop = 0; sobra(); };
const dica = s => { const e = $('gtTxt'); if (!e || !s) return; const v = e.querySelector('.gt-dica'); if (v) v.textContent = s; else e.insertAdjacentHTML('beforeend', `<p class="gt-dica">${esc(s)}</p>`); };
const botoes = (l, cls = '') => {
  const e = $('gtBts'); if (!e) return; const foco = !!(document.activeElement && (e.contains(document.activeElement) || document.activeElement === document.body && tecla)); e.className = 'gt-bts ' + cls;
  e.innerHTML = l.map((b, i) => `<button class="btn ${b.c || ''}" data-i="${i}">${b.ic ? `<i aria-hidden="true">${b.ic}</i>` : ''}<span>${esc(b.t)}</span></button>`).join(''); e.querySelectorAll('button').forEach(x => x.onclick = ev => { const b = l[+x.dataset.i]; if (!b.mudo) sfx('tap'); b.fn(ev); });
  if (foco) { const b = e.querySelector('button'); if (b) b.focus({ preventScroll: true }); } sobra();
};
let tecla = false;
// texto que não coube: o primeiro toque desce, o segundo continua
const sobra = () => { const e = $('gtTxt'), n = e.scrollHeight - e.clientHeight - e.scrollTop > 9; e.classList.toggle('mais', n); return n; };
const resto = () => { const e = $('gtTxt'); if (!sobra()) return false; e.scrollTop += e.clientHeight - 34; sobra(); return true; };
const cont = (t = 'Continuar') => new Promise(res => { const k = tok; let ok = false; const f = () => { if (ok || k !== tok || resto()) return; ok = true; tocou = null; semNota(); botoes([]); res(); }; botoes([{ t, c: 'primary', fn: f }]); setTimeout(() => { if (!ok && k === tok) tocou = f; }, 350); });
const fala = (s, o) => { diz(s, o); return cont(); };
// recado por cima da cena: o que a pessoa faz ou diz sem parar o jogo
let notaT = 0;
const nota = (s, ms = 5200) => { const e = $('gtNota'); if (!e) return; e.textContent = s; e.classList.add('on'); clearTimeout(notaT); notaT = setTimeout(() => e.classList.remove('on'), ms); };
const semNota = () => { clearTimeout(notaT); const e = $('gtNota'); if (e) e.classList.remove('on'); };

// ===== O COPO. Está em toda cena. Ninguém explica.
const copoPoe = () => { if (!K) return; tr('gtCopo', `translate(${(K.x + K.off * K.d).toFixed(2)} ${(K.y + (K.q || 0)).toFixed(2)}) rotate(${(K.r || 0).toFixed(1)})`); };
const copoNovo = (c, id, facil) => { K = { x: c.x, y: c.y, d: c.d, ate: Math.abs(c.b - c.x) + 5, c: c.c, t: c.t, id, off: 0, volta: c.t === 'lev' ? 1 : 0, facil }; poe('gtCopo', `<g class="gt-cp">${A.copo(c.t)}</g>${A.r(-16, -30, 32, 36, '#000', 0, ' opacity="0"')}`); copoPoe(); const e = $('gtCopo'); e.setAttribute('tabindex', '0'); e.setAttribute('role', 'button'); e.setAttribute('aria-label', 'Um copo na beirada'); e.style.display = ''; };
const copoPerto = q => K && !K.fim && !(ges && ges.semCopo) && Math.abs(q.x - (K.x + K.off * K.d)) < Math.max(15, 25 * px()) && Math.abs(q.y - (K.y - 10)) < Math.max(17, 27 * px()) && K.x > vb.x + 4 && K.x < vb.x + vb.w - 4;
const pataC = () => pata({ x: K.x + (K.off - 13) * K.d, y: K.y - 4, k: 0.55 });
const copoNao = () => { K.trav = 700; const l = L[K.id] || K.l; nota(fase2 && l.nao2 ? l.nao2 : um(l.nao), 1900); sfx('tap'); treme(12); };
const copoAnda = (dpx, vel) => { if (K.fim || K.trav > 0) return; const a = dpx * K.d; if (a > 0 && vel > 1.05 && !K.facil) return copoNao(); K.off = Math.max(-8, K.off + a * 0.42 * px()); K.r = K.off > K.ate - 7 ? (K.off - K.ate + 7) * 1.6 * K.d : 0; if (a > 0 && Math.floor(K.off / 4) !== K.risco) { K.risco = Math.floor(K.off / 4); ruido(2600, 0.03, 0.03, 3); } if (K.off > K.ate) copoCai(); copoPoe(); };
const copoCai = () => {
  if (K.volta) { K.volta--; K.trav = 900; K.sobe = 1; nota('O copo cai um palmo, pensa melhor e volta sozinho.', 3000); sfx('bad'); return; }
  K.fim = 1; K.vy = 0; pata(null); const e = $('gtCopo'); e.removeAttribute('tabindex'); e.removeAttribute('role'); if (calmo()) copoChao();
};
const copoChao = () => {
  K.vy = null; K.q = K.c - K.y; K.r = 0; K.off += 4; poe('gtCopo', A.cacos(K.t)); copoPoe(); if (K.t === 'caneca') { ruido(900, 0.25, 0.2, 4); [520, 480, 500].forEach((f, i) => B.som && B.som.tone(f, 0.12, 'triangle', 0.06, i * 0.16)); } else vidro(); treme([18, 40, 12]);
  J.cp[J.i] = 1; pontosTopo(); const l = L[K.id] || K.l; nota(fase2 && l.cp2 ? l.cp2 : l.cp, 6500); if (gat && gat.pose !== 'dorme' && !gat.mov) { const o = gat.o; gat.o = 'a'; pinta(); setTimeout(() => { if (gat && gat.o === 'a') { gat.o = o; pinta(); } }, 1500); }
};
const copoTick = dt => {
  if (!K) return; if (K.trav > 0) K.trav -= dt;
  if (K.sobe) { K.q = (K.q || 0) + (K.trav > 450 ? dt * 0.05 : 0); if (K.trav <= 450) { K.q *= 0.86; K.off *= 0.9; K.r = 0; if (K.trav <= 0) { K.q = 0; K.off = 0; K.sobe = 0; } } copoPoe(); return; }
  if (K.fim && K.vy != null) { K.vy += dt * 0.0022; K.q = (K.q || 0) + K.vy * dt; K.off += dt * 0.012; K.r = (K.r || 0) + dt * 0.28 * K.d; if (K.q >= K.c - K.y) copoChao(); else copoPoe(); return; }
  if (!K.fim && id0 === 'navio' && !dedo && !calmo()) { K.off = lim(K.off + Math.sin(relogio / 1100) * dt * 0.0045, -6, K.ate - 6); copoPoe(); }
};

// ===== OS GESTOS. Cada um devolve { baixa, move, solta, tick, sozinho }. fim() encerra
const dentro = (q, a, f = 1) => Math.abs(q.x - a.x) < a.w * f + 10 && Math.abs(q.y - a.y) < a.h * f + 14;
const erra = d => { if (d.er) nota(fmt(um(d.er)), 2200); };
const G = {};
// caçar: o alvo corre, para, corre. Só vale quando ele para
G.cacar = (d, a, fim) => {
  const bixo = !!a.bixo; let i = 0, x = a.pts[0][0], y = a.pts[0][1], fase = 'para', s = 900, n = 0, de = [x, y], dur = 1, preso = false;
  if (!bixo) poe('gtObj', `<g id="gtAlvo">${A.el(0, 0, 30, 26, 'url(#gtF3)', ' opacity=".95"') + A.el(0, 0, 14, 12, '#fffbe2', ' opacity=".9"')}</g>`); const al = bixo ? 'gtBixo' : 'gtAlvo', bota = () => tr(al, `translate(${x.toFixed(1)} ${y.toFixed(1)})`); bota();
  const acerta = () => {
    n++; sfx('pop'); treme(15); preso = true;
    anda(x, y + (bixo ? -4 : 22), 'pao', { k: bixo ? 0.62 : 0.9, o: 'g' }).then(() => { if (n >= 2) { if (bixo) { let t = 0; self.tick = dt => { t += dt; x = lim(x + Math.sin(t / 900) * dt * 0.09, 60, 300); gat.x = x; gat.c = ''; gat.o = 'm'; bota(); pinta(); if (t > 2400) fim(); }; } else { poe('gtObj', ''); gat.o = 'a'; pinta(); fim(); } } else { nota(bixo ? 'Ele escapou por baixo. Estudei o jeito dele.' : 'Passou por cima da minha pata. Isso não fica assim.', 2200); preso = false; fase = 'anda'; s = 0; prox(); pose('sent', { o: 'g' }); } });
  };
  const prox = () => { de = [x, y]; i = (i + 1) % a.pts.length; dur = Math.hypot(a.pts[i][0] - x, a.pts[i][1] - y) * (bixo ? 6.4 : 4.4); s = 0; fase = 'anda'; };
  const self = {
    tick: dt => { if (preso) return; s += dt; if (fase === 'anda') { const f = Math.min(1, s / dur), q = f * f * (3 - 2 * f); x = de[0] + (a.pts[i][0] - de[0]) * q; y = de[1] + (a.pts[i][1] - de[1]) * q; if (f >= 1) { fase = 'para'; s = 0; } } else if (s > 1350) prox(); bota(); if (gat && !gat.mov) olha({ x, y }); },
    baixa: q => { if (preso || gat.mov) return; const p = Math.hypot(q.x - x, q.y - y) < a.r + 8; if (p && fase === 'para') return acerta(); erra(d); preso = true; anda(lim(q.x, 40, 320), Math.max(q.y + 20, 120), 'sent', { o: 'g', k: 0.9 }).then(() => { preso = false; if (fase === 'para') prox(); }); },
    sozinho: () => { if (!preso) { fase = 'para'; n = 1; acerta(); } }
  }; gat.o = 'g'; pinta(); return self;
};
// arranhar: o que conta é o caminho do dedo dentro da área
G.arranhar = (d, a, fim) => {
  const fita = a.t === 'fita', pano = a.t === 'pano', meta = fita ? 1000 : 1500; let f = 0, u = null, s = '', ac = 0, acabou = false; vai(a.cam); gat.on = 0; pinta();
  const zona = q => q.x > a.x0 - 16 && q.x < a.x1 + 16 && q.y > a.y0 - 14 && q.y < a.y1 + 16, alvoG = pano ? 'gtPano' : 'gtObj';
  if (pano) $('gtPano').insertAdjacentHTML('beforeend', '<g id="gtRisco"></g>');
  const mostra = () => { if (!fita) return; const c = f / meta, h = c * 92, rolo = `M125 ${(212 + h).toFixed(1)}` + Array.from({ length: Math.floor(c * 16) }, (_, i) => (i % 2 ? `q-34 ${8 - (i % 3) * 5} -4 -3` : `q30 ${8 - (i % 3) * 5} 6 6`)).join(''); poe('gtFita', A.p(`M118 200H132V${(212 + h).toFixed(1)}H118Z`, '#fbf3dc') + A.st(Array.from({ length: Math.floor(h / 9) }, (_, i) => `M125 ${206 + i * 9}v${i % 3 ? 2 : 5}`).join(''), '#3a3038', 2) + (c > 0.3 ? A.st(rolo, '#fbf3dc', 7) + A.st(rolo, '#c9b48e', 0.8) : '')); };
  const acaba = () => {
    if (acabou) return; acabou = true; pata(null); treme(20);
    if (pano) { let t = 0; self.tick = dt => { t += dt; const e = $('gtPano'); if (e) { const q = Math.min(1, t / 800); e.setAttribute('transform', `translate(0 ${(326 * q * q * 0.86).toFixed(1)}) scale(1 ${(1 - q * q * 0.86).toFixed(3)})`); if (q > 0.3) pintaPes(90); } if (t > 1000) { self.tick = null; vai(null); gat.on = 1; pinta(); sfx('ach'); fim(); } }; return; }
    if (a.t === 'pag') { poe('gtObj', A.p('M205 212L212 193L222 201L229 191L238 203L246 193V212Z', '#fbf3dc') + A.p('M249 212V196L258 205L264 192L273 204L281 193L289 212Z', '#fbf3dc') + A.st('M214 224l9 5l-3 9M270 222l-7 8l5 8M240 226l4 10', '#fbf3dc', 5)); }
    setTimeout(() => { vai(null); gat.on = 1; pinta(); sfx('good'); fim(); }, 420);
  };
  const self = {
    semCopo: 1, baixa: q => { if (!acabou) { u = q; pata(q, 1); } },
    move: q => {
      if (!u || acabou) return; pata(q, 1); const dx = q.X - u.X, dy = q.Y - u.Y, m = Math.hypot(dx, dy); if (m < 5) return;
      if (zona(q)) { const v = fita ? Math.max(0, dy) : m; f += v; ac += v; if (!fita) { const k = px(), nx = -dy / m * 5 * k * 1.6, ny = dx / m * 5 * k * 1.6; s += [-1, 0, 1].map(j => `M${(u.x + nx * j).toFixed(1)} ${(u.y + ny * j).toFixed(1)}L${(q.x + nx * j).toFixed(1)} ${(q.y + ny * j).toFixed(1)}`).join(''); if (s.length > 9000) s = s.slice(-7000).replace(/^[^M]*/, ''); poe(pano ? 'gtRisco' : 'gtObj', A.st(s, pano ? '#4a0f1a' : '#2f4a44', 1.5)); } else mostra(); if (ac > 60) { ac = 0; ruido(fita ? 1500 : 2900, 0.07, 0.07, 1.6); treme(5); } if (f >= meta) acaba(); }
      u = q;
    },
    solta: () => { u = null; pata(null); }, sozinho: () => { f = meta; mostra(); acaba(); }
  }; return self;
};
// deitar: levar o gato até o lugar. Com mov, o lugar anda (e foge uma vez)
G.deitar = (d, a, fim) => {
  let preso = false, pega = null, fugiu = 0, s = 0, ax = a.x, casaG = { x: gat.x, y: gat.y, k: gat.k, p: gat.pose }; const al = () => ({ x: ax, y: a.y, w: a.w, h: a.h }); vai(a.cam || null); gat.o = 'a'; pinta();
  if (a.mov) { ax = 250; tr('gtFoco', `translate(${ax} ${a.y})`); } else poe('gtObj', lugar(a));
  const assenta = () => { preso = true; poe('gtObj', ''); const p = a.pou || [ax, a.y + 8, a.mov ? 'sent' : 'pao', gat.k]; anda(p[0], p[1], p[2], { k: p[3], o: 'm' }).then(() => { sfx('good'); treme(14); fim(); }); };
  return {
    tick: dt => { if (a.mov) { s += dt; if (fugiu && fugiu < 1e4) fugiu += dt; const vel = fugiu === 0 ? 0.00075 : 0.0005; ax = 176 + Math.sin(s * vel + 0.9) * 96; if (fugiu > 0 && fugiu < 900) ax += Math.sin(fugiu / 900 * Math.PI) * (gat.x > ax ? -70 : 70); ax = lim(ax, 70, 300); if (preso) ax = gat.x; tr('gtFoco', `translate(${ax.toFixed(1)} ${a.y})`); if (pega && !fugiu && Math.hypot(gat.x - ax, gat.y - a.y) < 74) { fugiu = 1; nota('A luz fugiu. Isso não acontece com um gato.', 1800); } } },
    baixa: q => { if (preso || gat.mov) return; pega = { x: q.x, y: q.y, m: 0 }; },
    move: q => { if (!pega || preso) return; pega.m += Math.abs(q.x - pega.x) + Math.abs(q.y - pega.y); pega.x = q.x; pega.y = q.y; if (pega.m > 9) { if (gat.pose !== 'sent') pose('sent', { o: 'g' }); gat.o = 'g'; gat.x += (q.x - gat.x) * 0.6; gat.y += (q.y + 34 * gat.k - gat.y) * 0.6; gat.c = ''; pinta(); } },
    solta: q => { if (!pega || preso) return; const m = pega.m; pega = null; const onde = m > 9 ? { x: gat.x, y: gat.y - 26 * gat.k } : q; if (dentro(onde, al(), 1) || dentro(q, al(), 1)) return assenta(); if (m > 9) { erra(d); preso = true; anda(casaG.x, casaG.y, casaG.p === 'dorme' ? 'sent' : casaG.p, { k: casaG.k, o: 'm' }).then(() => { preso = false; gat.o = 'a'; pinta(); }); } else erra(d); },
    sozinho: () => { if (!preso) assenta(); }
  };
};
// presente: a mesma viagem, mas quem vai é a coisa
G.presente = (d, a, fim) => {
  const c = C[id0]; let x = a.ix, y = a.iy, pega = false, preso = false; vai(a.cam || null); const bota = () => tr('gtItem', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
  poe('gtObj', `${lugar(a)}<g id="gtItem">${c.item()}</g>`); bota(); gat.o = 'a'; pinta();
  const chega = () => { preso = true; pata(null); x = a.x; y = a.y; bota(); semLug(); sfx('good'); treme(14); setTimeout(() => { vai(null); fim(); }, 380); };
  const self = {
    baixa: q => { if (!preso && Math.hypot(q.x - x, q.y - y) < Math.max(30, 40 * px())) { pega = true; pata({ x: q.x, y: q.y + 4 }); } },
    move: q => { if (!pega || preso) return; x = q.x; y = q.y - 16; bota(); pata({ x: q.x, y: q.y + 4 }); olha(q); },
    solta: q => { if (!pega || preso) return; pega = false; pata(null); if (dentro(q, a, 1) || dentro({ x, y }, a, 1)) return chega(); erra(d); preso = true; const x0 = x, y0 = y; let t = 0; self.tick = dt => { t += dt; const f = Math.min(1, t / 320); x = x0 + (a.ix - x0) * f; y = y0 + (a.iy - y0) * f; bota(); if (f >= 1) { self.tick = null; preso = false; } }; },
    sozinho: () => { if (!preso) chega(); }
  }; return self;
};
// miar: quanto mais tempo o dedo fica, maior o miado
G.miar = (d, a, fim) => {
  const meta = 4200; let f = 0, t0 = 0, para = null, on = false, acabou = false, ds = 0; if (a.cam) vai(a.cam);
  const px0 = a.porta ? 262 : 178, py0 = 322; anda(px0, py0, 'sent', { k: a.porta ? 0.86 : 1, o: 'a' });
  if (!a.porta) { tr('gtHalo', 'scale(1)'); $('gtHalo').style.opacity = 0; $('gtLente').style.opacity = 0.25; $('gtNoite').setAttribute('opacity', '.42'); sfx('bad'); }
  const efeito = () => { const q = Math.min(1, f / meta); if (a.porta) { const e = $('gtPorta'); if (e) e.style.transform = `scaleX(${(1 - q * 0.72).toFixed(3)})`; } else if (q > 0.45 && pes.dorme === 1) { pes.dorme = 2; nota('Ela vira para o outro lado.', 1600); } };
  const balao = () => { const n = Math.min(14, Math.floor(ds / 110)), s = 'Mi' + 'a'.repeat(1 + n) + 'u'; const w = 26 + s.length * 6.6; poe('gtFx', ds ? `<g transform="translate(${lim(gat.x, vb.x + w / 2 + 6, vb.x + vb.w - w / 2 - 6)} ${gat.y - 92 * gat.k})">${A.r(-w / 2, -15, w, 24, '#fff', 12) + A.p('M-5 8L0 17L6 8Z', '#fff') + A.tx(0, 2.4, s, 12.5, '#26202e')}</g>` : ''); };
  const cala = () => { if (!on) return; on = false; if (para) para(); para = null; f += Math.min(1900, ds); if (ds < 260) nota('Isso foi um pigarro.', 1500); ds = 0; pose('sent', { o: 'a' }); balao(); efeito(); if (f >= meta && !acabou) { acabou = true; setTimeout(async () => { if (!a.porta) { pintaPes(88, { dorme: 0 }); $('gtHalo').style.opacity = 1; $('gtLente').style.opacity = 1; $('gtNoite').setAttribute('opacity', '.12'); } sfx('good'); if (a.porta) { await espera(500); await anda(292, 326, 'costas', { k: 0.86 }); await espera(900); pose('sent', { o: 'm' }); await espera(500); $('gtPes').style.opacity = 0; } vai(null); fim(); }, 260); } };
  return { baixa: () => { if (acabou || on || gat.mov) return; on = true; ds = 0; para = miado(); pose('sent', { o: 'f', bo: 1 }); treme(10); }, solta: cala, tick: dt => { if (on) { ds += dt; balao(); if (ds > 2600) cala(); } }, sozinho: () => { f = meta; ds = 300; on = true; cala(); }, sai: () => { if (para) para(); } };
};
// amassar: uma pata, depois a outra
G.amassar = (d, a, fim) => {
  const meta = 14; let n = 0, lado = 0, s = 0, press = 0, acabou = false; vai(a.cam); gat.on = 0; pinta(); pes.dorme = 1; pintaPes();
  const bota = () => { poe('gtFx', [-1, 1].map(k => `<g transform="translate(${a.x + k * 15 + (k < 0 ? 0 : 4)} ${a.y + (press === k ? -2 : 12)}) rotate(${k * -5}) scale(.42)">${A.pata(J.k)}</g>`).join('') + (n ? `<g transform="translate(${a.x} ${vb.y + vb.h * 0.16})">${Array.from({ length: n }, (_, i) => (i % 3 === 1 ? A.r(-52 + i * 8, -2, 6, 3, '#fff', 1.5) : A.c(-49 + i * 8, -0.5, 1.7, '#fff'))).join('')}</g>` : '')); const c = $('gtChave'); if (c) c.style.transform = `rotate(${press ? 4 : 0}deg)`; };
  setTimeout(bota, 60); const t = tok;
  const acaba = async () => { if (acabou) return; acabou = true; ronrom(false); await espera(500); poe('gtFx', ''); for (let i = 0; i < 6; i++) { if (t !== tok) return; B.som && B.som.tone(620, i % 2 ? 0.16 : 0.06, 'square', 0.03); const c = $('gtChave'); if (c) c.style.transform = `rotate(${i % 2 ? 0 : 4}deg)`; await espera(130); } vai(null); gat.on = 1; pintaPes(90, { dorme: 0 }); pinta(); sfx('good'); fim(); };
  return { semCopo: 1, tick: dt => { if (press) { s += dt; if (s > 150) { press = 0; bota(); } } }, baixa: q => { if (acabou) return; const k = q.x < vb.x + vb.w / 2 ? -1 : 1; press = k; s = 0; if (k !== lado) { lado = k; n++; if (n === 3) ronrom(true); } else if (n > 1) nota(k < 0 ? 'Agora a direita.' : 'Agora a esquerda.', 1100); B.som && B.som.tone(k < 0 ? 760 : 820, n % 3 === 2 ? 0.15 : 0.05, 'square', 0.03); treme(8); bota(); if (n >= meta) acaba(); }, sozinho: () => { n = meta; bota(); acaba(); }, sai: () => ronrom(false) };
};
// roçar: vaivém
G.rocar = (d, a, fim) => {
  const meta = 7, cor = A.PEL[J.k]; let u = null, dir = 0, corre = 0, n = 0, pelos = '', acabou = false; vai(a.cam); anda(a.x0, 322, 'anda', { k: 0.74, o: 'm' });
  const acaba = () => { if (acabou) return; acabou = true; ronrom(false); setTimeout(() => { vai(null); pose('sent', { o: 'm' }); sfx('good'); fim(); }, 420); };
  const passa = () => { n++; for (let i = 0; i < 9; i++) { const x = a.x0 + 4 + R() * (a.x1 - a.x0 - 8), y = a.y0 + 4 + R() * (a.y1 - a.y0 - 6); pelos += `M${x.toFixed(1)} ${y.toFixed(1)}q${(R() * 6 - 3).toFixed(1)} ${(R() * 4 - 2).toFixed(1)} ${(R() * 8 - 4).toFixed(1)} ${(3 + R() * 4).toFixed(1)}`; } poe('gtPelo', A.st(pelos, cor.tp === 'f' ? '#e9e4dc' : cor.p1 || (cor.tp ? cor.b : '#5a5466'), 0.9)); ruido(700, 0.12, 0.05, 0.8); treme(8); if (n === 2) ronrom(true); if (n >= meta) acaba(); };
  return { semCopo: 1, baixa: q => { u = q; }, move: q => { if (!u || acabou || gat.mov) return; const dx = q.X - u.X; if (Math.abs(dx) < 3) return; const s = dx > 0 ? 1 : -1; if (s !== dir) { dir = s; corre = 0; } corre += Math.abs(dx); if (corre > 62) { corre = -900; passa(); } gat.x = lim(q.x, a.x0 - 6, a.x1 + 6); gat.fl = s < 0 ? 1 : 0; gat.c = ''; pinta(); u = q; }, solta: () => { u = null; }, sozinho: () => { while (n < meta) passa(); }, sai: () => ronrom(false) };
};
// fingir que não ouviu: ganha quem não mexe
G.ouvir = (d, a, fim) => {
  const meta = 6800; let f = 0, prox = 500, k = 0, acabou = false; const fala = d.fala; if (a.cam) vai(a.cam); const caixa = $('gtFalas'); caixa.innerHTML = '<i class="gt-arco"><b></b></i>'; const arco = caixa.querySelector('b'); if (a.pou) anda(a.pou[0], a.pou[1], a.pou[2], { k: a.pou[3], o: 'm' }); else { gat.o = 'm'; pinta(); }
  const solta = () => { const e = document.createElement('span'); e.className = 'gt-fala'; e.textContent = fala[k % fala.length]; const pos = [[8, 12], [46, 6], [22, 26], [54, 22], [6, 38], [50, 40]][k % 6]; e.style.left = pos[0] + '%'; e.style.top = pos[1] + '%'; k++; caixa.appendChild(e); sfx('tap'); setTimeout(() => e.remove(), 2300); };
  const acaba = () => { if (acabou) return; acabou = true; caixa.innerHTML = ''; vai(null); sfx('good'); fim(); };
  return { tick: dt => { if (acabou || gat.mov) return; f += dt; prox -= dt; if (prox < 0) { prox = Math.max(520, 1250 - k * 90); solta(); } arco.style.width = Math.min(100, f / meta * 100) + '%'; if (f >= meta) acaba(); }, baixa: () => { if (acabou || f < 300) return; f = Math.max(0, f - 2300); erra(d); gat.gi = R() < 0.5 ? -9 : 9; gat.o = 'a'; pinta(); treme(14); setTimeout(() => { if (gat) { gat.gi = 0; gat.o = 'm'; pinta(); } }, 700); }, sozinho: acaba, sai: () => { caixa.innerHTML = ''; } };
};
// um gesto do começo ao fim: texto, dica se for novo, ajuda se demorar
const gesto = (d, a) => new Promise(res => {
  const t = tok, sabe = String(st().d || '').split(','), sei = sabe.includes(d.g) && d.g !== 'arranhar'; let acabou = false;
  const fim = () => { if (acabou || t !== tok) return; acabou = true; ges = null; pata(null); botoes([]); if (!sabe.includes(d.g)) { casa().d = sabe.concat(d.g).filter(Boolean).join(','); } semLug(); res(); };
  diz(fmt(d.t), sexta || sei ? {} : { d: d.d }); botoes([]); const g = G[d.g](d, a, fim); ges = g;
  espera(sexta ? 9000 : 5000).then(() => acabou || dica(d.d));
  espera(tecla ? 600 : 9000).then(() => acabou || botoes([{ t: 'Deixar o gato fazer sozinho', c: 'ghost gt-aj', fn: () => { botoes([]); if (ges === g) g.sozinho(); } }]));
});
const lugar = a => `<g class="gt-lug">${A.el(a.x, a.y, a.w * 0.73, a.h * 0.74, 'none', ' stroke="#fff" stroke-width="2.4" stroke-dasharray="5 6"')}</g>`;
const semLug = () => document.querySelectorAll('#gtObj .gt-lug').forEach(e => e.remove());

// ===== OS OLHOS
const olhos = v => { const e = $('scr-gt'); if (e) e.style.setProperty('--f', v); };
const abreOlhos = async () => { const e = $('scr-gt'); e.classList.remove('preto', 'gt-seg'); void e.offsetWidth; olhos(0); await espera(calmo() ? 80 : 850); };
const fechaOlhos = () => new Promise(res => { // segura o dedo; soltar antes abre de novo
  const t = tok; let f = 0, on = false, ok = false; const e = $('scr-gt'), acaba = () => { if (ok || t !== tok) return; ok = true; seg = null; ronrom(false); e.classList.remove('gt-seg'); e.classList.add('preto'); olhos(1); treme(10); botoes([]); espera(700).then(res); };
  e.classList.add('gt-seg'); ronrom(true); pose('dorme', { o: 'f' });
  seg = { baixa: () => { on = true; }, solta: () => { on = false; }, tick: dt => { if (ok) return; f = lim(f + (on ? dt / 1700 : -dt / 900), 0, 1); olhos((f * f * (3 - 2 * f)).toFixed(3)); if (f >= 1) acaba(); } };
  botoes([{ t: 'Fechar os olhos', c: 'ghost gt-aj', mudo: 1, fn: () => { seg = null; acaba(); } }]); espera(200).then(() => ok || dica('Segure o dedo na tela para fechar os olhos.'));
});
const escuro = html => { const e = $('gtEsc'), w = document.querySelector('.gt-pataf'); if (w) w.remove(); if (e) { e.innerHTML = html; e.hidden = !html; e.className = 'gt-esc' + (/class="gt-fim"/.test(html) ? ' gt-ef' : / gt-sete"/.test(html) ? ' gt-es' : ''); } };

// ===== UMA VIDA
let fase2 = false, relogio = 0;
const camada = i => `<g id="${i}"></g>`;
const frenteDo = nome => { poe('gtT', `${camada('gtGato')}${camada('gtFx')}<g id="gtPata" style="opacity:0"></g>`); poe('gtFalas', ''); poe('gtPts', ''); palco().setAttribute('aria-label', nome); };
const monta = id => {
  id0 = id; fase2 = false; ges = seg = null; tocou = null; semNota(); fundoBase = 0; const c = C[id], l = L[id]; pes = { P: l.P, pe: c.pe, b: 50, dorme: id === 'farol' ? 1 : 0 };
  poe('gtS', `<defs>${c.defs()}</defs><g id="gtBal" class="${id === 'navio' ? 'gt-mar' : ''}"><g>${c.fundo()}${c.atras ? c.atras() : ''}</g>${camada('gtPes')}<g>${c.frente ? c.frente() : ''}</g>${camada('gtPelo')}<g>${c.meio ? c.meio() : ''}</g>${camada('gtObj')}<g id="gtCopo"></g>${c.luz ? c.luz() : ''}</g>`);
  frenteDo(l.l + ', ' + l.a);
  if (c.a1.bixo) tr('gtBixo', `translate(${c.a1.pts[0].join(' ')})`); if (id === 'teatro') tr('gtFoco', 'translate(250 292)'); if (c.item) { const a = c.a1.ix ? c.a1 : c.a2; poe('gtObj', `<g transform="translate(${a.ix} ${a.iy})">${c.item()}</g>`); }
  gat = { x: c.ca[0], y: c.ca[1], k: c.ca[3], pose: c.ca[2], fl: 0, o: 'm' }; pintaPes(); pinta(); copoNovo(c.co, id, J.i === 5); J.cp[J.i] = 0; cam = null; mede(); vai(null); pontosTopo();
};
// os pontos da cena onde dá para mexer
let ptL = [];
const poePontos = () => { const e = $('gtPts'); if (!e || !ptL.length) return; const w = palco().clientWidth; e.querySelectorAll('.gt-pt').forEach((b, i) => { const [x, y] = naTela(ptL[i].x, ptL[i].y), meio = b.offsetWidth / 2 / w * 100; b.style.left = lim(x, meio + 1.5, 98.5 - meio) + '%'; b.style.top = lim(y, 8, 98 - (b.offsetHeight - 18) / palco().clientHeight * 100) + '%'; }); };
const pontos = (l, fn) => { ptL = l; poe('gtPts', l.map((q, i) => `<button class="gt-pt" data-i="${i}"><i aria-hidden="true"></i><span>${esc(q.l)}</span></button>`).join('')); $('gtPts').querySelectorAll('.gt-pt').forEach(b => b.onclick = () => { sfx('tap'); fn(+b.dataset.i); }); poePontos(); };
const semPontos = () => { ptL = []; poe('gtPts', ''); };
const escolha = (id, l, c) => new Promise(res => {
  const e = l.es, me = J.me, t = tok, sai = r => { if (t !== tok) return; semPontos(); botoes([]); res(r); };
  if (sexta) { diz(GT.SEX.es); botoes(me.map(m => ({ t: lemb(m), ic: GT.TIPO[m[1]][0], c: 'lemb', fn: () => sai({ m }) })), 'dupla'); return; }
  diz(fmt(e.t)); const ps = c.pt.map((q, i) => ({ x: q[0], y: q[1], l: e.o[i].l })); pontos(ps, i => sai({ i })); const m = me[me.length - 1]; if (m) botoes([{ t: lemb(m), ic: GT.TIPO[m[1]][0], c: 'lemb', fn: () => sai({ m }) }]);
});
const usaDe = (id, m) => fmt(L[id].usa[m[1]], { L: lemb(m), N: L[m[0]].nm });
const vive = async () => {
  ++tok; const t = tok, i = J.i; if (i >= 6) return setima(); const id = J.or[i], l = L[id], c = C[id]; sexta = i === 5; tela = 'vida'; monta(id); escuro(''); botoes([]);
  diz(sexta ? um(GT.SEX.ab) + ' ' + fmt(l.ab) : fmt(l.ab), { q: sexta ? GT.SEX.q.replace('{Q}', l.q) : l.q }); await abreOlhos(); await cont(sexta ? 'Vamos' : 'Levantar');
  await gesto(l.g1, c.a1); diz(fmt(l.g1.f)); if (id !== 'farol') pintaPes(62); await cont();
  const r = await escolha(id, l, c); let m = null;
  if (r.m) { m = r.m; J.u[i] = 1; const q = c.pt[1]; await anda(lim(q[0], 50, 310), Math.max(q[1] + 30, 250), 'sent', { k: 0.9, o: 'a' }); diz(usaDe(id, m) + (sexta ? ' ' + fmt(GT.SEX.dep, { P: l.P.f }) : '')); }
  else { const q = c.pt[r.i]; await anda(lim(q[0], 40, 320), Math.max(q[1] + 26, 92), 'sent', { k: q[1] < 150 ? 0.7 : 0.9, o: 'a' }); diz(fmt(l.es.o[r.i].t)); if (id !== 'farol') pintaPes(70); }
  await cont(); await anda(c.ca[0], c.ca[1], c.ca[2], { k: c.ca[3], o: 'a' });
  await gesto(l.g2, c.a2); fase2 = true; if (id !== 'farol' && id !== 'telegrafo') pintaPes(92); await fala(fmt(l.g2.f));
  await anda(c.bo[0], c.bo[1], 'pao', { k: c.bo[2], o: 'm' });
  if (sexta) { diz(fmt(l.bo) + ' ' + GT.SEX.bo); }
  else {
    diz(fmt(l.bo) + ' O que eu levo daqui?'); const tem = J.me.map(x => x[1]), quer = (r.i != null ? l.es.o[r.i].m : m[1]).split(''), ordem = quer.concat(mistura('cnmsj'.split(''))).filter((x, k, a) => a.indexOf(x) === k), tr3 = ordem.filter(x => !tem.includes(x)).concat(ordem.filter(x => tem.includes(x))).slice(0, 3);
    const esc3 = await new Promise(res => botoes(tr3.map(x => ({ t: lemb([id, x]), ic: GT.TIPO[x][0], c: 'lemb', fn: () => res(x) })), 'tres')); if (t !== tok) return; J.me.push([id, esc3]); diz('Levo ' + lemb([id, esc3]) + '. O resto não pesa.');
  }
  await fechaOlhos(); if (t !== tok) return; J.i++; const s = casa(); s.v = String(s.v || '').split(',').filter(x => L[x] && x !== id).concat(id).join(','); guarda(); entre();
};
const bolas = (i, cp = []) => Array.from({ length: 7 }, (_, k) => `<i class="${k < i ? 'foi' : k === i ? 'ja' : ''}${cp[k] ? ' cp' : ''}"></i>`).join('');
// entre uma vida e outra: no escuro, dá para parar
const entre = () => {
  ++tok; tela = 'entre'; K = null; ges = seg = null; semNota(); semPontos(); botoes([]); $('scr-gt').classList.add('preto'); olhos(1); pontosTopo(); const i = J.i, m = J.me[J.me.length - 1];
  escuro(`<div class="gt-cx">${i ? `<div class="gt-bol">${bolas(i)}</div>` : ''}<h2>${GT.ORD[i]} vida</h2><p>${i === 6 ? 'É a última. Ninguém me avisou. Eu é que sei contar.' : i === 0 ? 'Está escuro porque os olhos estão fechados.' : i === 5 ? 'Trago cinco coisas. Já não cabe mais nada.' : `Trago ${esc(lemb(m))}.`}</p><button class="btn primary big" id="gtAbre">Abrir os olhos</button>${i ? '<button class="btn ghost" id="gtPara">Parar por aqui e voltar depois</button>' : ''}</div>`);
  clica('gtAbre', vive); clica('gtPara', GT.sai); if (tecla) $('gtAbre').focus();
};

// ===== A SÉTIMA: a sala de uma vida que já foi sua, com o botão que passava os anos
const TRISTE = /morr|enterr|perdeu|partiu|herd|luto|pres[oa]\b|cadeia|falec|acidente|doen|câncer|velório|divórc|separ|trai|falên|dívida/i;
const quadros = (l, ano) => (l.moments || []).filter(m => m && m.t && (m.year || (l.born + (m.age || 0))) <= ano && !TRISTE.test(m.t)).map(m => ({ a: m.year || l.born + (m.age || 0), t: String(m.t), ic: m.emoji || m.icon || '⭐' }));
const casas = () => { // vidas com lápide e sala possível: { h, l, ano }
  const CL = B.sys.vidas; if (!CL || !CL.vidas) return []; const o = [];
  for (const r of CL.vidas()) { let l = null; try { l = CL.lapide(r); } catch (e) { } if (!l || !l.av || !(l.age >= 14) || !(l.died - 5 >= l.born + 8)) continue; const teto = l.died - 5, piso = Math.max(l.born + 8, teto - 40); const an = (l.moments || []).map(m => m.year || l.born + (m.age || 0)).filter(y => y >= piso && y <= teto).sort((x, y) => x - y); let ano = an.length ? an[Math.min(an.length - 1, Math.floor(an.length * 0.7))] + 1 : Math.round((piso + teto) / 2); ano = lim(ano, piso, teto); o.push({ h: r.h, l, ano, q: quadros(l, ano) }); }
  return o;
};
const NOMES0 = [['Dalva', 'f'], ['Nélio', 'm'], ['Cleonice', 'f'], ['Wanderley', 'm'], ['Ivete', 'f'], ['Osmar', 'm']];
const moradia = () => {
  if (J.h && J.h[0] === 'v') { const [, h, a] = J.h.split('~'), x = casas().find(q => q.h === h); if (x) return Object.assign(x, { ano: +a || x.ano, q: quadros(x.l, +a || x.ano) }); }
  if (!(J.h && J.h[0] === 'd')) { const u = (st().u || {}).h, l = casas(); let c = l.filter(x => x.h !== u); if (!c.length) c = l; const bom = c.filter(x => x.q.length >= 2); if (bom.length) c = bom; if (c.length) { const x = c[Math.floor(R() * R() * c.length)]; J.h = `v~${x.h}~${x.ano}`; guarda(); return x; } J.h = 'd~' + Math.floor(R() * 1e6); guarda(); }
  const s = parseInt(J.h.split('~')[1], 10) || 1, [n, g] = NOMES0[s % NOMES0.length], ano = new Date().getFullYear() - 1; const l = { name: n, g, born: ano - 34 - (s % 30), died: ano + 40, av: { skin: s % 7, hair: (s >> 3) % 4, style: 1, eye: 0, glasses: false, beard: false, tx: (s >> 5) % 4, cs: s % 90 }, moments: [] }; return { l, ano, q: [], est: 1 };
};
const retrato = (l, ano, bond) => ({ id: 'gt7', g: l.g, av: l.av, age: Math.max(3, ano - l.born), first: String(l.name).split(' ')[0], alive: true, bond });
const desenhaSala = (M, ano) => {
  const D = B.sys.comodoDes, l = M.l, s = D ? D.hash(l.name + l.born) : 7, pz = {}, um2 = (k, o, i) => { const ks = Object.keys(o).filter(x => /^[dvm]\d/.test(x)); pz[k] = [ks[(s >> i) % ks.length], 2, '']; };
  if (!D) return A.r(0, 0, 360, 300, '#e9d3b4') + A.r(0, 206, 360, 94, '#a8713f'); um2('sofa', D.SOF, 2); um2('cortina', D.COR, 5); um2('planta', D.PLA, 9); pz.luz = ['d0', 2, '']; pz.tapete = ['d0', 2, ''];
  const v = D.cena({ t: 'sala', hr: (ano % 3 === 1 ? 1 : 0), sd: s % 9999, tv: ano < 1975 ? 0 : ano < 2005 ? 1 : 2, vista: 'cid', pz, quadro: [], enfeite: [], ob: [], mad: D.MADS[s % 4] });
  return v.svg.replace(/^<svg[^>]*>/, '<svg x="0" y="0" width="360" height="300" viewBox="0 0 360 300">');
};
const moldura = (x, y, w, h, q, i) => `<g transform="translate(${x} ${y}) rotate(${[-1.5, 1, -0.6, 1.4, -1, 0.8][i % 6]})">${A.r(-w / 2 + 1.5, -h / 2 + 2, w, h, '#23122e', 1, ' opacity=".25"') + A.r(-w / 2, -h / 2, w, h, ['#6b4226', '#c08a3a', '#26232f', '#f4f1ea'][i % 4], 1.5) + A.r(-w / 2 + 2.6, -h / 2 + 2.6, w - 5.2, h - 5.2, '#fbf3e2')}${q}</g>`;
const setima = async () => {
  ++tok; const t = tok, S = GT.SET, M = moradia(), l = M.l, P = String(l.name).split(' ')[0]; let ano = M.ano; tela = 'sete'; sexta = false; id0 = 'sala'; fase2 = false; escuro(''); ges = seg = null; semNota(); fundoBase = 1; pes = null; K = null;
  const v = o => fmt(o, { P, ANO: ano, ID: ano - l.born }), pinP = b => poe('gtPes', A.p('M150 208Q150 190 170 188H222Q242 190 242 208Z', '#23122e', ' opacity=".12"') + B.avatar(retrato(l, ano, b), { plain: true }).replace(/^<svg[^>]*>/, '<svg x="153" y="112" width="86" height="86" viewBox="0 0 100 100" preserveAspectRatio="xMidYMax meet">'));
  const QS = M.est ? J.or : M.q.slice(-3), lugs = M.est ? J.or.map((_, i) => [144 + (i % 3) * 36, 58 + Math.floor(i / 3) * 36]) : [[152, 72], [196, 60], [238, 74]];
  const sala = () => poe('gtSala', desenhaSala(M, ano) + QS.map((q, i) => (M.est ? moldura(lugs[i][0], lugs[i][1], 30, 32, A.pessoa(L[q].P, L[q].P.a, -11, -12.4, 22, 60), i) : moldura(lugs[i][0], lugs[i][1], 34, 30, `<text x="0" y="6" font-size="17" text-anchor="middle">${esc(q.ic)}</text>`, i))).join(''));
  poe('gtS', `<g id="gtSala"></g>${camada('gtPes')}${camada('gtObj')}<g id="gtCopo"></g>`); frenteDo('Uma sala'); sala(); pinP(60);
  gat = { x: 64, y: 282, k: 0.86, pose: 'sent', fl: 0, o: 'a' }; pinta(); copoNovo({ x: 219, y: 243, d: 1, b: 229, c: 286, t: 'vidro' }, 'sala', false); K.l = { nao: S.nao.map(v), cp: v(S.cp) }; J.cp[6] = 0; pontosTopo();
  // o rodapé do jogo, com o botão dele
  const dk = $('gtDock'), bt = $('gtAno'); dk.hidden = false; dk.classList.remove('on'); bt.classList.remove('dorm'); cam = null; camP = 'sala'; mede();
  diz(v(S.ab)); botoes([]); await abreOlhos(); await cont('Olhar em volta'); await fala(v(M.est ? S.quem0 : S.quem));
  // os quadros
  if (QS.length) {
    diz(M.est ? S.par0 : S.par); const com = mistura(S.com); await new Promise(res => { const seguir = () => botoes([{ t: 'Continuar', c: 'primary', fn: res }]); pontos(QS.map((q, i) => ({ x: lugs[i][0], y: lugs[i][1], l: M.est ? String(L[q].a) : String(q.a) })), i => { if (t !== tok) return; const q = QS[i]; anda(lugs[i][0], 178, 'costas', { k: 0.66 }); diz(M.est ? `${L[q].P.f}, ${L[q].a}. ${L[q].a > ano ? S.fut : L[q].ep}` : `${q.a}. «${q.t.replace(/[.!]+$/, '')}.» ${v(com[i % com.length])}`); seguir(); }); $('gtPts').className = M.est ? 'qd seis' : 'qd'; }); $('gtPts').className = ''; semPontos(); if (M.est) await fala(v(S.feira));
  }
  // os nomes: atende quando quiser
  await anda(110, 284, 'sent', { k: 0.86, o: 'm' }); const nomes = mistura(J.or.map(x => L[x].nm)); diz(v(M.est ? S.nom0 : S.nom), { d: S.nomd });
  const nome = await new Promise(res => { let k = -1, s = 1200, ok = false; const cx = $('gtFalas'), quero = () => { if (ok || k < 0 || t !== tok) return; ok = true; ges = null; cx.innerHTML = ''; res(nomes[k % 6]); }; ges = { tick: dt => { s -= dt; if (s > 0 || ok) return; k++; if (k >= 12) { ok = true; ges = null; cx.innerHTML = ''; return res(''); } s = 1900; cx.innerHTML = `<span class="gt-fala g">${esc(nomes[k % 6])}?</span>`; sfx('tap'); }, baixa: quero }; botoes([{ t: 'Virar a cabeça', c: 'ghost gt-aj', mudo: 1, fn: quero }]); });
  J.nf = nome || 'Gato'; gat.gi = -10; gat.o = 'a'; pinta(); sfx('good'); diz(nome ? v(S.sim).replace('{N}', nome) : S.gato); pinP(90); await cont(); gat.gi = 0; pinta();
  // o botão que passa os anos
  dk.classList.add('on'); vai(null); bt.classList.add('pulse'); let passou = 0, deitou = false, rr = 0; diz(S.bot); botoes([]); const c0 = { x: 180, y: 338 };
  const passaAno = () => { sfx('age'); treme(12); if (passou >= 3 || ano >= l.died - 2) return; ano++; passou++; sala(); pinP(90); bt.classList.remove('pulse'); const q = M.est ? null : quadros(l, ano).find(x => x.a === ano); diz(q ? `${ano}. «${q.t.replace(/[.!]+$/, '')}.» Eu estava dormindo perto.` : v(S.passa[(passou - 1) % 3])); if (passou >= 3) espera(2600).then(() => deitou || diz(S.quente, { d: S.dbot })); };
  bt.onclick = () => { if (t !== tok) return; if (deitou) { sfx('pop'); ronrom(true); clearTimeout(rrT); rrT = setTimeout(() => ronrom(false), 1300); diz(v(S.rr[rr++ % S.rr.length])); gat.gi = rr % 2 ? 5 : -5; pinta(); return; } if (passou >= 3) return diz(S.quente, { d: S.dbot }); passaAno(); };
  espera(7000).then(() => deitou || passou || diz(S.bot + ' ' + S.quente, { d: S.dbot }));
  await new Promise(res => { gat.o = 'g'; pinta(); const g = G.deitar({ er: ['Aqui, não. Quero o redondo.'] }, { x: c0.x, y: c0.y, w: 46, h: 40, pou: [180, 362, 'pao', 1.18] }, () => { ges = null; semLug(); res(); }); poe('gtObj', ''); ges = g; espera(tecla ? 800 : 12000).then(() => ges === g && botoes([{ t: 'Deitar no botão', c: 'ghost gt-aj', fn: () => { botoes([]); g.sozinho(); } }])); });
  deitou = true; bt.classList.remove('pulse'); bt.classList.add('dorm'); bt.setAttribute('aria-label', 'O gato está deitado em cima do botão'); diz(v(S.deita)); ronrom(true); setTimeout(() => ronrom(false), 1500); await cont(); diz(S.fecha); await fechaOlhos(); await espera(1300); if (t !== tok) return;
  pose('pao', { o: 'a' }); diz(v(S.volta)); await abreOlhos(); await cont(); diz(S.ainda);
  const fica = await new Promise(res => botoes([{ t: 'Ficar', c: 'primary', fn: () => res(1) }, { t: 'Sair', c: '', fn: () => res(0) }], 'lado')); if (t !== tok) return; botoes([]);
  if (fica) { pose('dorme', { o: 'f' }); diz(S.fica); } else { await anda(52, 214, 'costas', { k: 0.6 }); gat.on = 0; pinta(); diz(S.sai); await espera(1500); gat.x = 296; gat.y = 128; gat.k = 0.5; gat.on = 1; gat.c = ''; pose('sent', { o: 'm' }); await espera(900); await anda(180, 362, 'pao', { k: 1.18, o: 'm' }); }
  await cont(); if (t !== tok) return; termina(M, ano, P, fica);
};
let rrT = 0;

// ===== O FIM
let vizinho = null;
const termina = (M, ano, P, fica) => {
  const s = casa(), F = Object.assign({}, J, { P, ano, fica }), sete = F.cp.every(Boolean);
  s.n = (s.n || 0) + 1; s.u = { n: F.nf, k: F.k, g: F.g, h: M.est ? '' : M.h }; s.cur = ''; if (sete) s.t = 1; GT.salva(true); vizinho = M.est ? retrato(M.l, ano, 95) : null; J.i = 7; cartao(F, sete);
};
const TXT = F => ['🐈 As sete vidas de ' + F.nf].concat(F.or.map((id, i) => `${i + 1}. ${L[id].nm}, ${L[id].em}, ${L[id].a}`), `7. ${F.nf}, na casa de ${F.P}, ${F.ano}. ${F.fica ? 'Ficou.' : 'Saiu e voltou pela janela.'}`, 'BoboLife').join('\n');
const cartao = (F, sete) => {
  ++tok; const t = tok; tela = 'fim'; ges = seg = null; semNota(); semPontos(); K = null; const e = $('scr-gt'); e.classList.remove('preto', 'gt-seg'); olhos(0); const caco = i => (F.cp[i] ? `<svg class="gt-caco" viewBox="-20 -14 40 17" role="img" aria-label="um copo no chão">${A.cacos('vidro')}</svg>` : '');
  escuro(`<div class="gt-fim"><div class="gt-cart" id="gtCart"><div class="gt-ret">${A.gatoSvg('pao', F.k)}</div><h2>${esc(F.nf)}</h2><p class="gt-sub">Sete vidas, nenhuma pressa</p><ol>${F.or.map((id, i) => `<li><b>${esc(L[id].nm)}</b> <span>${esc(L[id].em)}, ${L[id].a}</span>${caco(i)}<small>${esc(F.u[i] && L[id].e2 ? L[id].e2 : L[id].ep)}</small></li>`).join('')}<li class="ult"><b>${esc(F.nf)}</b> <span>na casa de ${esc(F.P)}, ${F.ano}</span>${caco(6)}<small>${esc(GT.SET.ep)}</small></li></ol></div><div class="gt-fb"><button class="btn primary" id="gtF1">Tela inicial</button><button class="btn" id="gtF2">Outras sete vidas</button><button class="btn ghost" id="gtF3">Copiar as sete vidas</button></div></div>`);
  // os sete copos: a pata espera a pessoa ler até o fim ou tentar sair
  let caiu = !sete; const cai = () => { if (caiu) return false; caiu = true; derruba(F, t); return true; }, cx = $('gtEsc');
  cx.onscroll = () => { if (!caiu && cx.scrollHeight - cx.clientHeight - cx.scrollTop < 30) espera(3500).then(cai); };
  clica('gtF1', () => cai() || GT.sai()); clica('gtF2', () => cai() || inicio()); clica('gtF3', async () => { const b = $('gtF3'); let ok = false; try { await navigator.clipboard.writeText(TXT(F)); ok = true; } catch (er) { try { const a = document.createElement('textarea'); a.value = TXT(F); a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); ok = document.execCommand('copy'); a.remove(); } catch (e2) { } } b.textContent = ok ? 'Copiado' : 'Não deu para copiar'; });
  sfx('ach');
};
// quem derrubou os sete: o cartão também estava na beirada
const derruba = async (F, t) => {
  const c = $('gtCart'); if (!c) return; const w = document.createElement('div'); w.className = 'gt-pataf'; w.innerHTML = `<svg viewBox="-30 -14 60 330" aria-hidden="true">${A.pata(F.k)}</svg>`; $('scr-gt').appendChild(w); await espera(60); w.classList.add('a'); await espera(900); for (let i = 1; i <= 4; i++) { c.style.transform = `translateX(${i * 7}%) rotate(${i * 0.7}deg)`; w.style.marginLeft = `${i * 7}%`; ruido(1200, 0.08, 0.05, 1); await espera(i === 3 ? 900 : 420); }
  c.classList.add('cai'); treme([20, 60, 20]); await espera(620); vidro(); w.classList.remove('a'); await espera(700); if (t !== tok) return;
  escuro(`<div class="gt-cx gt-sete"><div class="gt-ret">${A.gatoSvg('sent', F.k)}</div>${GT.COPOS.map((x, i) => `<p style="--i:${i}">${esc(x)}</p>`).join('')}<button class="btn primary" id="gtF4">Tela inicial</button></div>`); clica('gtF4', GT.sai);
};

// ===== ENTRAR E SAIR
const pontosTopo = () => { const e = $('gtVidas'); if (!e || !J) return; e.innerHTML = bolas(J.i, J.cp); e.setAttribute('aria-label', `${GT.ORD[Math.min(6, J.i)]} vida de sete`); $('gtTit').textContent = tela === 'vida' && L[id0] ? `${L[id0].l}, ${L[id0].a}` : tela === 'sete' ? 'Uma sala' : 'Sete vidas'; };
const inicio = () => {
  ++tok; tela = 'inicio'; ges = seg = null; K = null; const s = casa(), u = s.u || {}; J = { k: A.PEL[u.k] ? u.k : um(CORES), g: u.g === 'f' ? 'f' : 'm', or: sorteia(s.v), i: 0, me: [], cp: Array(7).fill(0), u: Array(7).fill(0), h: '', nf: '' }; $('scr-gt').classList.add('preto'); olhos(1); pontosTopo();
  const des = () => { escuro(`<div class="gt-cx gt-ini"><h2>Ser gato</h2><div class="gt-ret">${A.gatoSvg('sent', J.k)}</div><p>Sete vidas, um minuto cada. Dá para parar entre uma e outra. O gato se joga com o dedo.</p><div class="gt-cor" role="radiogroup" aria-label="Pelo">${CORES.map(k => `<button role="radio" aria-checked="${k === J.k}" data-k="${k}" aria-label="${esc(fmt(A.PEL[k].n))}">${A.rosto(k, { o: 'a' })}</button>`).join('')}</div><div class="gt-gen" role="radiogroup" aria-label="Gato ou gata">${[['m', 'Gato'], ['f', 'Gata']].map(([g, n]) => `<button role="radio" aria-checked="${g === J.g}" data-g="${g}">${n}</button>`).join('')}</div><button class="btn primary big" id="gtVai">Começar</button></div>`); const e = $('gtEsc'); e.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { sfx('pop'); J.k = b.dataset.k; des(); }); e.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { sfx('pop'); J.g = b.dataset.g; des(); }); clica('gtVai', () => { guarda(); vive(); }); }; des();
};
const retoma = () => {
  entre(); const c = document.querySelector('#gtEsc .gt-cx'); if (!c) return; const p = $('gtPara'); if (p) p.remove(); const b = document.createElement('button'); b.className = 'btn ghost'; let q = 0; b.textContent = 'Começar com outro gato'; b.onclick = () => { sfx('tap'); if (!q++) { b.textContent = `Perder ${J.i === 1 ? 'a vida' : `as ${J.i} vidas`} deste? Toque de novo`; return; } casa().cur = ''; GT.salva(true); inicio(); }; if (J.i) c.appendChild(b);
};
const quadro = agora => { if (!viva) return; rafId = requestAnimationFrame(quadro); const dt = Math.min(60, agora - ult || 16); ult = agora; relogio += dt; if (tela !== 'vida' && tela !== 'sete') return; if (cam && alvo && !(cam.x === alvo.x && cam.w === alvo.w && cam.y === alvo.y)) { const f = 1 - Math.exp(-dt * 0.0085); for (const k of ['x', 'y', 'w']) { cam[k] += (alvo[k] - cam[k]) * f; if (Math.abs(alvo[k] - cam[k]) < 0.05) cam[k] = alvo[k]; } poeCam(); } if (gat && gat.mov) { gat.mov(dt); gat.c = ''; pinta(); } if (seg) seg.tick(dt); if (ges && ges.tick) ges.tick(dt); copoTick(dt); if (gat && !gat.mov && !calmo() && relogio > (gat.pis || 0)) { const pi = gat.pisca; if (!pi && gat.o !== 'f' && gat.pis) { gat.pisca = gat.o; gat.o = 'f'; gat.pis = relogio + 150; } else { if (pi && gat.o === 'f') gat.o = pi; gat.pisca = ''; gat.pis = relogio + 2600 + R() * 3200; } pinta(); } };
const secao = () => {
  if ($('scr-gt')) return $('scr-gt'); const s = document.createElement('section'); s.id = 'scr-gt'; s.className = 'scr';
  s.innerHTML = `<header class="gt-top"><button id="gtSai" aria-label="Voltar para a tela inicial">‹</button><b id="gtTit">Sete vidas</b><span id="gtVidas" class="gt-bol" role="img"></span></header><div class="gt-palco" id="gtPalco" role="group"><svg id="gtS" class="gt-svg" preserveAspectRatio="xMidYMid meet"></svg><div class="gt-dock" id="gtDock" hidden><button class="age-btn" id="gtAno" aria-label="Envelhecer um ano"><b>+1</b><small>ANO</small></button></div><svg id="gtT" class="gt-svg gt-t" aria-hidden="true" preserveAspectRatio="xMidYMid meet"></svg><div id="gtFalas" aria-hidden="true"></div><div id="gtPts"></div><p id="gtNota" role="status"></p></div><div class="gt-pan"><div id="gtTxt" aria-live="polite"></div><div class="gt-bts" id="gtBts"></div></div><i class="gt-pal c"></i><i class="gt-pal b"></i><div class="gt-esc" id="gtEsc" hidden></div>`;
  $('app').insertBefore(s, $('sheet') || null); clica('gtSai', GT.sai); const p = $('gtPalco'); $('gtTxt').onscroll = sobra;
  const baixa = e => { if (e.button > 0 || dedo || e.target.closest('.gt-pt')) return; tecla = false; const noBot = e.target.closest('#gtAno'), q = ponto(e); if (noBot && !(ges && gat && Math.hypot(q.x - gat.x, q.y - gat.y + 25) < 34)) return; dedo = { id: e.pointerId, q, u: q, c: copoPerto(q) && !seg, m: 0, v: 0 }; try { p.setPointerCapture(e.pointerId); } catch (er) { } if (dedo.c) return pataC(); if (ges && ges.baixa) ges.baixa(q); };
  const move = e => { if (!dedo || dedo.id !== e.pointerId) return; const q = ponto(e); if (dedo.c) { const dx = q.X - dedo.u.X, dt = Math.max(1, q.t - dedo.u.t); dedo.v = dedo.v * 0.6 + Math.abs(dx) / dt * 0.4; dedo.m += Math.abs(dx); copoAnda(dx, dedo.v); if (!K.fim) pataC(); dedo.u = q; return; } dedo.m += Math.hypot(q.X - dedo.u.X, q.Y - dedo.u.Y); dedo.u = q; olha(q); if (ges && ges.move) ges.move(q); };
  const solta = e => { if (!dedo || dedo.id !== e.pointerId) return; const d = dedo, q = ponto(e); dedo = null; if (d.c) { pata(null); return; } if (ges && ges.solta) ges.solta(q); else if (!ges && !seg && tocou && d.m < 12 && e.type === 'pointerup') { sfx('tap'); tocou(); } };
  p.addEventListener('pointerdown', baixa); p.addEventListener('pointermove', move); p.addEventListener('pointerup', solta); p.addEventListener('pointercancel', solta);
  s.addEventListener('pointerdown', e => { if (seg && !e.target.closest('button')) { seg.baixa(); e.preventDefault(); } }); for (const n of ['pointerup', 'pointercancel']) s.addEventListener(n, () => { if (seg) seg.solta(); }); s.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('keydown', e => { if (!viva) return; tecla = true; if (e.key === 'Escape') { e.stopPropagation(); GT.sai(); } else if ((e.key === 'Enter' || e.key === ' ') && e.target.id === 'gtCopo') { e.preventDefault(); copoAnda(20 * K.d / px(), 0); } });
  if (typeof ResizeObserver === 'function') new ResizeObserver(() => { if (viva) mede(); }).observe(p); return s;
};
GT.cur = () => { const s = st(); return s && s.cur ? le(s.cur) : null; };
GT.abre = () => {
  secao(); try { const T = B.music && B.music.T; if (T && T.moodFor && !T.moodFor._gt) { const m0 = T.moodFor; T.moodFor = function (s) { return s && s.screen === 'gt' ? (tela === 'sete' || tela === 'fim' ? 'elder' : 'baby') : m0.apply(this, arguments); }; T.moodFor._gt = true; } } catch (e) { }
  if (UI().close) UI().close(); UI().show('gt'); viva = true; ult = 0; cancelAnimationFrame(rafId); rafId = requestAnimationFrame(quadro); $('gtDock').hidden = true; diz(''); botoes([]); J = GT.cur(); if (J) retoma(); else inicio();
};
GT.sai = () => { ++tok; if (ges && ges.sai) ges.sai(); ges = seg = null; dedo = tocou = null; ronrom(false); semNota(); viva = false; J = null; cancelAnimationFrame(rafId); B.screens.title(); };
GT._ = { le, escreve, sorteia, casas, get J() { return J; }, get K() { return K; }, get ges() { return ges; }, get cam() { return vb; }, get gat() { return gat; } };

// ===== FORA DO MODO
const ult1 = () => { const s = st(); return s && s.u && A.PEL[s.u.k] ? s.u : null; };
const corDe = u => A.PEL[u.k].n.replace(/\{([^|]*)\|([^}]*)\}/g, u.g === 'f' ? '$2' : '$1');
// o gato da estante de "As suas vidas": sem partida nenhuma, continua o de sempre
GT.estante = n => { const u = ult1(); return u ? `<i class="cl-pl gt-pl" role="img" aria-label="${esc(u.n)}, ${u.g === 'f' ? 'gata' : 'gato'} ${esc(corDe(u))}">${A.gatoSvg(n > 5 ? 'dorme' : 'sent', u.k)}<em>${esc(u.n)}</em></i>` : ''; };
// lado a lado com o caramelo: se ele caiu na coluna da direita, o vizinho dele vai para o fim da fila
const iv = B.TITLE.findIndex(x => x.id === 'vb'); if (iv % 2 === 1) B.TITLE.push(B.TITLE.splice(iv - 1, 1)[0]);
B.TITLE.splice(1 + B.TITLE.findIndex(x => x.id === 'vb') || B.TITLE.length, 0, { id: 'gt', icon: '🐱', get t() { const c = GT.cur(); return c && c.i ? `${c.i + 1}ª vida do gato` : 'Ser gato'; }, fn: () => GT.abre() });
if (TEM()) {
  // depois dos sete copos, o gato mora em cima do nome do jogo, e uma letra não aguentou
  const enfeita = () => {
    const h = document.querySelector('#scr-title .logo'); if (vizinho && $('titleAv') && !B.loadSave()) $('titleAv').innerHTML = B.avatar(vizinho); vizinho = null; if (!h) return; const v = h.querySelector('.gt-logo'); if (v) v.remove(); const s = st(), u = ult1(); if (!s || !s.t || !u) return;
    if (!h.querySelector('.gt-let')) { const p = h.querySelector('span'), x = p && p.lastChild; if (x && x.nodeType === 3 && x.data.length > 1) { const e = document.createElement('b'); e.className = 'gt-let'; e.textContent = x.data.slice(-1); x.data = x.data.slice(0, -1); p.appendChild(e); } }
    h.classList.add('gt-h'); h.insertAdjacentHTML('beforeend', `<i class="gt-logo" aria-hidden="true">${A.gatoSvg('sent', u.k)}</i>`);
  };
  const poeTit = () => { const S = B.screens; if (!S || !S.title || S.title._gt) return; const t0 = S.title; S.title = function (...a) { const r = t0.apply(this, a); try { enfeita(); } catch (e) { console.error('gato título', e); } return r; }; Object.assign(S.title, t0, { _gt: true }); };
  poeTit(); if (!(B.screens && B.screens.title && B.screens.title._gt)) document.addEventListener('DOMContentLoaded', poeTit);
}
// na vida comum: um gato olha como quem lembra. Uma linha, no lugar de uma de rotina, no máximo uma vez
B.ev({
  id: 'gt_olha', min: 6, max: 96, p: 0.12, once: true, cor: 2, dx: 'Um gato', icon: '🐈', cond: g => !g.prison && !(g.space && g.space.inSpace),
  fx: g => { const u = ult1(), i = B.rand(0, 3), t = u && i < 2 ? GT.VIDAN[i] : GT.VIDA[i]; const cor = u ? corDe(Object.assign({}, u, { g: 'm' })) : 'cinza'; return t.replace('{C}', cor).replace('{G}', u ? u.n : ''); }
});

// ===== ESTILO
B.css(`
#scr-gt{--f:1;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;overflow:hidden}
.gt-top{flex:none;display:flex;align-items:center;gap:8px;padding:calc(6px + env(safe-area-inset-top)) 12px 6px 4px;min-height:46px}
.gt-top button{flex:none;width:44px;height:44px;font:600 30px/1 var(--f-t);color:var(--tx);border-radius:12px;padding:0 0 4px}
.gt-top b{flex:1;min-width:0;font:600 16px/1.15 var(--f-t)}
.gt-bol{--b:var(--tx2);--j:var(--tx);flex:none;display:flex;gap:5px}
.gt-esc .gt-bol{--b:#8f86a0;--j:#fff;gap:7px}
.gt-bol i{width:11px;height:11px;border-radius:50%;border:2px solid var(--b);box-sizing:border-box}
.gt-bol .foi{background:var(--b)}
.gt-bol .ja{background:var(--sun);border-color:var(--j)}
.gt-bol .cp{clip-path:polygon(0 0,52% 0,40% 46%,78% 30%,100% 58%,100% 100%,0 100%)}
.gt-palco{position:relative;flex:0 1 auto;aspect-ratio:360/380;width:100%;min-height:212px;overflow:hidden;background:#17121f;touch-action:none;cursor:grab}
.gt-svg,.gt-ret svg,.gt-cor svg,.gt-pataf svg,.gt-logo svg,.gt-pl svg{width:100%;height:100%;display:block;--tg:0}
.gt-svg{position:absolute;inset:0}
.gt-svg *{--tg:0}
.gt-t{pointer-events:none;z-index:3}
.gt-pan{flex:1 0 0;min-height:176px;display:flex;flex-direction:column;padding:12px 18px calc(14px + env(safe-area-inset-bottom));gap:10px;overflow:hidden}
#gtTxt{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;max-width:460px;width:100%;margin:0 auto}
#gtTxt p{margin:0 0 7px;font:600 17px/1.42 var(--f-b);animation:gtapa .35s ease-out both}
#gtTxt.mais{-webkit-mask:linear-gradient(#000 calc(100% - 34px),#0000);mask:linear-gradient(#000 calc(100% - 34px),#0000)}
#gtTxt .gt-q b{font-weight:800}
#gtTxt .gt-q i{color:var(--tx2)}
#gtTxt .gt-dica{font:600 14.5px/1.3 var(--f-t);color:var(--tx2)}
#gtTxt .gt-dica::before{content:'👆 '}
@keyframes gtapa{from{opacity:0;transform:translateY(5px)}}
.gt-bts{flex:none;display:flex;flex-direction:column;gap:8px;max-width:460px;width:100%;margin:0 auto}
.gt-bts:empty{display:none}
#scr-gt .btn{width:100%;white-space:normal;line-height:1.2}
.gt-bts .btn i{font-style:normal;flex:none}
.gt-bts .gt-aj{min-height:44px;font-size:14.5px;color:var(--tx2);background:none}
.gt-bts .btn.lemb{justify-content:flex-start;text-align:left;background:var(--bg2);border:2px dashed var(--tx2);font-size:15.5px;padding:8px 12px}
.gt-bts.dupla{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.gt-bts.dupla .btn{font-size:14px;padding:6px 8px;gap:6px}
.gt-bts.dupla .btn:last-child{grid-column:1/-1}
.gt-bts.tres{gap:6px}
.gt-bts.lado{flex-direction:row}
#gtPts,#gtFalas{position:absolute;inset:0;pointer-events:none;z-index:4}#gtPts{z-index:6}
.gt-pt{position:absolute;transform:translate(-50%,-18px);pointer-events:auto;display:flex;flex-direction:column;align-items:center;gap:3px;padding:0;min-width:56px;min-height:58px}
.gt-pt i{width:36px;height:36px;border-radius:50%;background:#ffffff47;border:3px solid #fff;box-shadow:0 0 0 2px #140e1c8c;animation:gtpul 1.7s ease-in-out infinite}
.gt-pt span{font:600 13.5px/1.15 var(--f-t);background:#140e1cdb;color:#fff;border-radius:9px;padding:4px 9px;white-space:nowrap}
.gt-pt:active i{background:#fff}
@keyframes gtpul{50%{transform:scale(1.14)}}
#gtPts.qd .gt-pt{min-width:34px;min-height:52px}#gtPts.qd .gt-pt i{width:30px;height:30px}#gtPts.qd .gt-pt span{padding:3px 6px;font-size:12.5px;line-height:1}
#gtPts.seis .gt-pt{transform:translate(-50%,-50%);min-width:44px;min-height:44px}#gtPts.seis .gt-pt i{width:36px;height:36px;border-radius:8px;background:none}#gtPts.seis .gt-pt span{position:absolute;opacity:0}
#gtNota{position:absolute;left:10px;right:10px;top:8px;z-index:5;margin:0 auto;width:fit-content;max-width:calc(100% - 20px);box-sizing:border-box;background:#140e1ce6;color:#fff;font:600 15px/1.35 var(--f-b);border-radius:14px;padding:8px 13px;opacity:0;transform:translateY(-8px);transition:opacity .2s,transform .2s;pointer-events:none}
#gtNota.on{opacity:1;transform:none}
.gt-fala{position:absolute;max-width:60%;background:#fff;color:#26202e;font:700 15.5px/1.2 var(--f-t);border-radius:14px 14px 14px 3px;padding:7px 12px;box-shadow:0 2px 0 #140e1c4d;animation:gtfala 2.3s ease-out both}
.gt-fala.g{left:50%;top:25%;transform:translateX(-50%);font-size:24px;padding:9px 18px;animation:gtapa2 .25s ease-out both;border-radius:18px 18px 18px 4px}
@keyframes gtfala{0%{opacity:0;transform:scale(.7)}10%,80%{opacity:1;transform:none}100%{opacity:0}}
@keyframes gtapa2{from{opacity:0}}
.gt-arco{position:absolute;left:14px;right:14px;bottom:10px;height:8px;border-radius:9px;background:#140e1c99;overflow:hidden}
.gt-arco b{display:block;height:100%;width:0;background:#ffd23f}
.gt-lug{animation:gtlug 1.4s ease-in-out infinite}
@keyframes gtlug{50%{opacity:.35}}
.gt-rabo{animation:gtrabo 2.6s ease-in-out infinite}
@keyframes gtrabo{50%{transform:rotate(-9deg)}}
.gt-resp{transform-box:fill-box;transform-origin:50% 100%;animation:gtresp 3.2s ease-in-out infinite}
@keyframes gtresp{50%{transform:scale(1.015,1.035)}}
.gt-pe1{animation:gtpe .34s ease-in-out infinite alternate}.gt-pe2{animation:gtpe .34s ease-in-out infinite alternate-reverse}
@keyframes gtpe{from{transform:rotate(-13deg)}to{transform:rotate(13deg)}}
.gt-mar{transform-box:view-box;transform-origin:180px 420px;animation:gtmar 6.8s ease-in-out infinite}
@keyframes gtmar{0%,100%{transform:rotate(-1.5deg)}50%{transform:rotate(1.5deg)}}
#gtPorta{transition:transform .3s}#gtHalo,#gtLente,#gtPes{transition:opacity .5s}#gtChave{transition:transform .06s}
.gt-pal{position:absolute;left:-6%;right:-6%;height:64%;background:#0c0912;z-index:7;pointer-events:none;transition:transform .8s cubic-bezier(.5,0,.3,1)}
.gt-pal.c{top:0;border-radius:0 0 50% 50%/0 0 20% 20%;transform:translateY(calc(var(--f)*101% - 101%))}
.gt-pal.b{bottom:0;border-radius:50% 50% 0 0/20% 20% 0 0;transform:translateY(calc(101% - var(--f)*101%))}
.gt-seg .gt-pal{transition:none}
.gt-dock{position:absolute;left:0;right:0;bottom:0;height:21.6%;background:var(--bg2);border-top:1px solid var(--line);z-index:2;display:flex;justify-content:center;transform:translateY(130%);transition:transform .6s ease-out;visibility:hidden}
.gt-dock.on{transform:none;visibility:visible}
.gt-dock[hidden]{display:none}
.gt-dock .age-btn{touch-action:none;top:-14px;margin:0;flex:none}
.gt-dock .age-btn.dorm{animation:none}
.gt-esc{position:absolute;inset:0;z-index:8;overflow-y:auto;color:#f4efe6;display:flex;padding:calc(16px + env(safe-area-inset-top)) 18px calc(18px + env(safe-area-inset-bottom))}
.gt-esc[hidden]{display:none}
.gt-cx{margin:auto;width:100%;max-width:380px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:12px}
.gt-esc h2{font:600 32px/1.1 var(--f-t);margin:0;color:#fff}
.gt-cx p{margin:0 0 6px;font:600 17px/1.45 var(--f-b);color:#d9d2e0}
.gt-esc .btn:not(.primary){background:#2a2336;color:#f4efe6}
.gt-esc .btn.ghost{background:none;color:#c9c0d4;font-size:15px}
.gt-ini .gt-ret{background:#5f8f86;border-radius:50%;width:148px;height:148px;overflow:hidden;padding:14px 8px 0;box-sizing:border-box}
.gt-cor{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;width:100%}
.gt-cor button{padding:3px;border-radius:14px;border:3px solid transparent;background:#5f8f86;min-height:46px}
.gt-cor button[aria-checked=true]{border-color:#ffd23f}
.gt-cor svg{height:auto}
.gt-gen{display:flex;gap:8px;width:100%}
.gt-gen button{flex:1;min-height:44px;border-radius:12px;border:2px solid #6b6180;color:#f4efe6;font:600 16px var(--f-t)}
.gt-gen button[aria-checked=true]{background:#f4efe6;color:#17121f;border-color:#f4efe6}
#scr-gt.preto{background:#0c0912}
.gt-esc.gt-ef{background:#241b30;padding-left:12px;padding-right:12px}
.gt-esc.gt-es{background:#0c0912}
.gt-fim{margin:auto;width:100%;max-width:430px;display:flex;flex-direction:column;gap:14px}
.gt-cart{background:#fbf6ea;color:#2b2430;border-radius:20px;padding:14px 16px 16px;transition:transform .35s ease-out}
.gt-cart.cai{transition:transform .8s cubic-bezier(.5,0,.9,.5),opacity .8s;transform:translate(70%,130vh) rotate(38deg)!important}
.gt-cart .gt-ret{width:128px;height:92px;margin:0 auto}
.gt-cart h2{color:#2b2430;text-align:center;font-size:28px}
.gt-sub{text-align:center;margin:2px 0 10px;font:600 14.5px var(--f-b);color:#6d6274}
.gt-cart ol{list-style:none;margin:0;padding:0;counter-reset:v}
.gt-cart li{counter-increment:v;position:relative;padding:8px 0 8px 32px;border-top:1px solid #e2d8c6;font:600 15px/1.3 var(--f-b)}
.gt-cart li::before{content:counter(v);position:absolute;left:0;top:8px;width:22px;height:22px;border-radius:50%;background:#2b2430;color:#fbf6ea;font:700 13px/22px var(--f-t);text-align:center}
.gt-cart li b{font:600 16.5px var(--f-t)}.gt-cart li span{color:#6d6274}
.gt-cart li small{display:block;margin-top:2px;font:600 14px/1.38 var(--f-b);color:#4a4150}
.gt-cart li.ult::before{background:#c9402f}
.gt-caco{width:30px;height:13px;margin-left:6px;vertical-align:-1px}
.gt-fb{display:flex;flex-direction:column;gap:8px}
.gt-pataf{position:absolute;left:4%;bottom:0;width:104px;height:62%;transform:translateY(105%);transition:transform .7s ease-out,margin .35s ease-out;z-index:9;pointer-events:none}
.gt-pataf.a{transform:none}.gt-pataf svg{height:auto}
.gt-sete .gt-ret{width:150px;height:176px}
.gt-sete p{font-size:19px;color:#fff;animation:gtapa2 .8s ease-out calc(.4s + var(--i)*1.5s) both}
.cl-pl.gt-pl{position:relative;width:62px;height:70px;font-size:12px}
.cl-pl.gt-pl svg{height:58px;filter:drop-shadow(0 0 1px #fff9) drop-shadow(0 0 1px #fff9)}
.cl-pl.gt-pl em{display:block;text-align:center;font:600 12px/12px var(--f-t);font-style:normal;white-space:nowrap}
.gt-h{position:relative}
.gt-logo{position:absolute;right:16%;top:-51px;width:52px;height:62px;pointer-events:none}
.gt-let{display:inline-block;font-weight:inherit;transform:translate(6px,10px) rotate(62deg)}
#titleExtra .btn:last-child:nth-child(odd){grid-column:1/-1}
@media(min-height:760px){#gtTxt p{font-size:19px}.gt-pan{padding-top:16px}}
@media(max-height:700px){.gt-palco{max-height:50vh}[data-texto] .gt-palco{max-height:45vh}[data-texto] #gtNota{top:auto;bottom:8px}.gt-pan{padding-top:9px;gap:7px}.gt-ini .gt-ret{width:112px;height:112px}.gt-cx{gap:9px}}
`);
})();
