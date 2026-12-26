/* BoboLife — Quintal: a febre da rua (bolinha de gude, esconde-esconde e pipa) — carregar depois de quintal_cenas.js e de mini3.js
   Dois minijogos de toque: B.mini.gude e B.mini.esconde, sempre por B.m3.play (tem "Resolver no automático" e respeita os Ajustes).
   G.in.fb = [febre, ano] · G.in.pt = { n bolinhas no pote, e [índices das raras] } */
'use strict';
(function () {
const B = window.B, Q = B && B.sys && B.sys.quintal, M2 = B && B.m2, M3 = B && B.m3;
if (!Q || !M3) return;
const { est, um, gp, amigos, pop, ecoPop, diz } = Q;
const id = G => G.me.age;
const R = Math.random, cl = (v, a, b) => (v < a ? a : v > b ? b : v);
const sfx = k => { try { B.sfx(k); } catch (e) { } };
const vib = p => { try { if (navigator.vibrate && B.meta.settings.vib !== false) navigator.vibrate(p); } catch (e) { } };
const calmo = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
const L = Q.L = {};

// ======================================================================
// 1. BOLINHA DE GUDE: puxe para trás e solte. O que sair do círculo é seu.
// ======================================================================
const GU = L.GU = { W: 320, H: 330, cx: 160, cy: 126, R: 84, r: 10, rt: 13, sx: 160, sy: 284, vmax: 590, at: 370, n: 7, tiros: 4 };
const CORG = [['#4aa3e0', '#d9f0ff'], ['#e2574c', '#ffd9d2'], ['#4fb477', '#dcf7e4'], ['#f2b134', '#fff2cf'], ['#9c6ade', '#ecdfff'], ['#f07fb0', '#ffe1ee'], ['#2d3047', '#c9cfe8']];
L.guMesa = (rnd = R) => {
  const b = [], a0 = rnd() * 6.28;
  for (let i = 0; i < GU.n; i++) { const a = a0 + i * Math.PI / 3, d = i === 6 ? 0 : 34 + rnd() * 10; b.push({ x: GU.cx + Math.cos(a) * d, y: GU.cy + Math.sin(a) * d, vx: 0, vy: 0, r: GU.r, c: i }); }
  return b;
};
// um passo da física: atrito, choque entre bolinhas iguais (a sua pesa um pouco mais). Devolve quantos choques houve
L.guPasso = (bs, dt) => {
  let ch = 0;
  for (const p of bs) { if (p.fora === 2) continue; const v = Math.hypot(p.vx, p.vy); if (v > 0) { const n = Math.max(0, v - GU.at * dt); p.vx *= n / v; p.vy *= n / v; p.x += p.vx * dt; p.y += p.vy * dt; } }
  for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) {
    const a = bs[i], b = bs[j]; if (a.fora || b.fora) continue;
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01, m = a.r + b.r; if (d >= m) continue;
    const nx = dx / d, ny = dy / d, ma = a.t ? 1.5 : 1, mb = b.t ? 1.5 : 1, s = m - d;
    a.x -= nx * s * mb / (ma + mb); a.y -= ny * s * mb / (ma + mb); b.x += nx * s * ma / (ma + mb); b.y += ny * s * ma / (ma + mb);
    const vr = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (vr <= 0) continue;
    const J = 1.75 * vr / (1 / ma + 1 / mb); a.vx -= J / ma * nx; a.vy -= J / ma * ny; b.vx += J / mb * nx; b.vy += J / mb * ny; ch = Math.max(ch, vr);
  }
  return ch;
};
L.guFora = p => Math.hypot(p.x - GU.cx, p.y - GU.cy) > GU.R + 2;
L.guNota = n => (n >= 5 ? 2 : n >= 2 ? 1 : 0);
B.mini.gude = o => {
  o = Object.assign({ title: '🔵 Bolinha de gude', sub: 'O que sair do círculo é seu.' }, o && typeof o === 'object' ? o : {});
  return M2.session('gude', { fallback: 1, max: 600000 }, S => {
    S.render(`<h3>${B.esc(o.title)}</h3><p class="sub m3-sub">${B.esc(o.sub)}</p><div class="m3-hud"><span>No bolso <b class="in-n">0</b></span><span>Jogadas <b class="in-j">${GU.tiros}</b></span></div><div class="m3-st in-gu"><canvas role="img" aria-label="Círculo de terra com sete bolinhas"></canvas><div class="m3-tip">👆 Puxe para trás e solte</div></div>`);
    const c = S.q('canvas'), x = c.getContext('2d'), nE = S.q('.in-n'), jE = S.q('.in-j'), tip = S.q('.m3-tip'); let k = 1;
    const fit = () => { const w = c.clientWidth || GU.W, d = Math.min(2, window.devicePixelRatio || 1); c.width = Math.round(w * d); c.height = Math.round(w * GU.H / GU.W * d); k = w / GU.W; x.setTransform(c.width / GU.W, 0, 0, c.width / GU.W, 0, 0); };
    fit(); S.listen(window, 'resize', fit);
    const mesa = L.guMesa(), tiro = { x: GU.sx, y: GU.sy, vx: 0, vy: 0, r: GU.rt, t: 1 }, todas = mesa.concat(tiro);
    let n = 0, j = GU.tiros, puxa = null, anda = false, fim = false, last = 0, volta = 0, frase = null, tec = { a: -Math.PI / 2, f: 0.7, on: false };
    const grao = Array.from({ length: 70 }, () => [R() * GU.W, R() * GU.H, R() * 1.6 + 0.5]);
    S.jogo = { mesa, tiro, st: () => ({ n, j, anda, fim }) }; M2.cena = S.jogo; // visível para os testes
    const comeca = () => { if (!tip._f) { tip._f = 1; tip.remove(); const a = S.q('.m3-auto'); if (a) a.classList.add('off'); S.onQuit = () => { S.report(n, { q: L.guNota(n), n, quit: true }); return L.guNota(n); }; } };
    const at = e => { const b = c.getBoundingClientRect(); return { x: (e.clientX - b.left) / k, y: (e.clientY - b.top) / k }; };
    const atira = (dx, dy) => { const d = Math.hypot(dx, dy); if (d < 12) return; const f = cl(d / 105, 0.2, 1); tiro.vx = dx / d * GU.vmax * f; tiro.vy = dy / d * GU.vmax * f; anda = true; j--; jE.textContent = j; sfx('tap'); };
    S.listen(c, 'pointerdown', e => { if (anda || fim || volta > 0 || j < 1) return; if (e.cancelable) e.preventDefault(); comeca(); const p = at(e); puxa = { a: p, b: p }; try { c.setPointerCapture(e.pointerId); } catch (z) { } });
    S.listen(c, 'pointermove', e => { if (puxa) puxa.b = at(e); });
    S.listen(c, 'pointerup', e => { if (!puxa) return; const p = puxa; puxa = null; p.b = at(e); atira(p.a.x - p.b.x, p.a.y - p.b.y); });
    S.listen(c, 'pointercancel', () => { puxa = null; });
    S.onKey = e => {
      if (!/^(Arrow|Enter$| $)/.test(e.key) || anda || fim || volta > 0) return false; comeca(); tec.on = true;
      if (e.key === 'ArrowLeft') tec.a -= 0.05; else if (e.key === 'ArrowRight') tec.a += 0.05; else if (e.key === 'ArrowUp') tec.f = Math.min(1, tec.f + 0.08); else if (e.key === 'ArrowDown') tec.f = Math.max(0.2, tec.f - 0.08); else atira(Math.cos(tec.a) * 105 * tec.f, Math.sin(tec.a) * 105 * tec.f);
      return true;
    };
    const bola = (p, a = 1) => {
      const [c1, c2] = p.t ? ['#f7f4ea', '#8fd0c8'] : CORG[p.c % CORG.length]; x.globalAlpha = a;
      x.fillStyle = 'rgba(60,30,10,.28)'; x.beginPath(); x.ellipse(p.x + 2, p.y + p.r * 0.75, p.r * 0.95, p.r * 0.45, 0, 0, 7); x.fill();
      x.fillStyle = c1; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.fill(); x.strokeStyle = '#2a1b12'; x.lineWidth = 2; x.stroke();
      const g = (p.x + p.y) * 0.09; x.strokeStyle = c2; x.lineWidth = p.r * 0.34; x.beginPath(); x.arc(p.x, p.y, p.r * 0.5, g, g + 2); x.stroke();
      x.fillStyle = 'rgba(255,255,255,.9)'; x.beginPath(); x.arc(p.x - p.r * 0.35, p.y - p.r * 0.4, p.r * 0.2, 0, 7); x.fill(); x.globalAlpha = 1;
    };
    const mira = (dx, dy) => {
      const d = Math.hypot(dx, dy); if (d < 12) return; const f = cl(d / 105, 0.2, 1), nx = dx / d, ny = dy / d;
      x.fillStyle = '#fff'; for (let i = 1; i <= 3 + f * 8; i++) { x.globalAlpha = 0.95 - i * 0.07; x.beginPath(); x.arc(tiro.x + nx * (GU.rt + i * 13), tiro.y + ny * (GU.rt + i * 13), 3.2, 0, 7); x.fill(); } x.globalAlpha = 1;
      x.strokeStyle = f > 0.85 ? '#e2574c' : '#fff'; x.lineWidth = 4; x.beginPath(); x.arc(tiro.x, tiro.y, GU.rt + 7, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2); x.stroke();
    };
    const desenha = () => {
      x.fillStyle = '#c98d5a'; x.fillRect(0, 0, GU.W, GU.H); x.fillStyle = 'rgba(110,62,28,.28)'; for (const [a, b, r] of grao) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); }
      x.fillStyle = 'rgba(255,235,205,.22)'; x.beginPath(); x.arc(GU.cx, GU.cy, GU.R, 0, 7); x.fill();
      x.strokeStyle = 'rgba(90,48,20,.75)'; x.lineWidth = 4; x.setLineDash([15, 4, 7, 3]); x.beginPath(); x.arc(GU.cx, GU.cy, GU.R, 0, 7); x.stroke(); x.setLineDash([]);
      for (const p of mesa) if (p.fora !== 2) bola(p, p.fora ? cl(p.al, 0, 1) : 1);
      if (j > 0 || anda) bola(tiro);
      if (puxa) mira(puxa.a.x - puxa.b.x, puxa.a.y - puxa.b.y); else if (tec.on && !anda && !fim && j > 0) mira(Math.cos(tec.a) * 105 * tec.f, Math.sin(tec.a) * 105 * tec.f);
      if (frase) { x.globalAlpha = cl(frase.a, 0, 1); x.font = '700 22px Fredoka,system-ui,sans-serif'; x.textAlign = 'center'; x.lineWidth = 5; x.strokeStyle = '#2a1b12'; const y = frase.y - (calmo() ? 0 : (1 - frase.a) * 18); x.strokeText(frase.t, frase.x, y); x.fillStyle = '#fff'; x.fillText(frase.t, frase.x, y); x.globalAlpha = 1; }
    };
    const acaba = () => {
      fim = true; const q = L.guNota(n); S.report(n, { q, n }); S.onQuit = () => q;
      S.after(500, () => S.finish(q, q === 2 ? { icon: '🏆', title: 'Raspou o chão', text: `${n} bolinhas no bolso. A bermuda está caindo de um lado.`, sound: 'good' } : q === 1 ? { icon: '🔵', title: 'Deu jogo', text: `${n} bolinhas no bolso. Fazem barulho quando você anda.`, sound: 'good' } : { icon: '😶', title: n ? 'Uma só' : 'Bolso vazio', text: n ? 'Uma bolinha. É pequena, mas é sua.' : 'O círculo continua cheio, e o seu bolso, não.', sound: 'bad' }));
    };
    const passo = dt => {
      if (!anda) return;
      const h = dt / 3; let ch = 0; for (let i = 0; i < 3; i++) ch = Math.max(ch, L.guPasso(todas, h));
      if (ch > 60) { sfx('pop'); vib(ch > 250 ? 18 : 8); }
      for (const p of mesa) {
        if (!p.fora && L.guFora(p)) { p.fora = 1; p.al = 1.3; n++; nE.textContent = n; frase = { t: n === GU.n ? 'Todas!' : '+1', x: cl(p.x, 30, 290), y: cl(p.y, 30, 300), a: 1.2 }; sfx('good'); }
        if (p.fora === 1 && (p.al -= dt * 1.4) <= 0) p.fora = 2;
      }
      if (todas.every(p => p.fora === 2 || Math.hypot(p.vx, p.vy) < 4 || p.x < -30 || p.x > GU.W + 30 || p.y < -30 || p.y > GU.H + 30)) {
        todas.forEach(p => { p.vx = p.vy = 0; if (p.fora === 1) p.fora = 2; }); anda = false;
        if (j < 1 || n >= GU.n) acaba(); else volta = 0.25;
      }
    };
    desenha();
    S.loop(now => {
      const dt = last ? Math.min(0.04, (now - last) / 1000) : 0; last = now;
      if (volta > 0 && (volta -= dt) <= 0) { volta = 0; tiro.x = GU.sx; tiro.y = GU.sy; for (const p of mesa) if (!p.fora && Math.hypot(p.x - tiro.x, p.y - tiro.y) < 26) tiro.x += 30; }
      if (frase && (frase.a -= dt * 1.1) <= 0) frase = null;
      passo(dt); desenha();
    });
  });
};

// ======================================================================
// 2. ESCONDE-ESCONDE: quatro crianças no quintal, espiando. O sol é o relógio.
// ======================================================================
const TEMPO = 24;
// nome, área do toque (x, y, w, h), criança escondida (x, y) e para onde ela espia (dx, dy); m = desenhada atrás do muro, s = tamanho
const LG = L.LG = [
  { n: 'Atrás da árvore', a: [8, 74, 88, 124], k: [50, 106], d: [25, 44] },
  { n: 'Atrás do muro', a: [100, 74, 78, 72], k: [140, 134], d: [0, -31], m: 1 },
  { n: 'Atrás do lençol', a: [184, 96, 104, 104], k: [236, 140], d: [-46, 4] },
  { n: 'Dentro da caixa', a: [84, 176, 74, 72], k: [120, 219], d: [0, -30] },
  { n: 'Atrás da moita', a: [170, 204, 76, 60], k: [208, 240], d: [0, -28] },
  { n: 'Atrás do tambor', a: [252, 196, 62, 80], k: [283, 236], d: [0, -37] },
  { n: 'Atrás da casinha', a: [6, 204, 72, 82], k: [40, 252], d: [0, -46] },
  { n: 'Atrás do carrinho de mão', a: [104, 256, 104, 58], k: [150, 289], d: [0, -24], s: 0.78 }
];
L.esNota = n => (n >= 4 ? 2 : n >= 2 ? 1 : 0);
const PELE = ['#f2c9a1', '#c98a5b', '#8d5a3a', '#e8b48a'], CAB = ['#2b1d16', '#6b3f22', '#171219', '#a4622c'], ROU = ['#e2574c', '#4aa3e0', '#f2b134', '#9c6ade'];
const rosto = i => `<path d="M-13 14q13-9 26 0v6h-26z" fill="${ROU[i]}" stroke="#2a1b2e" stroke-width="2"/><circle r="12.500" fill="${PELE[i]}" stroke="#2a1b2e" stroke-width="2"/><path d="${i % 2 ? 'M-13 1q-1-15 13-15t13 15l1 8-5-2q0-7-4-10-9 2-14-1-1 5 0 11l-5 2z' : 'M-12-2q0-12 12-12t12 12q-5-5-12-5t-12 5z'}" fill="${CAB[i]}"/><circle cx="-4.500" cy="1" r="1.700" fill="#2a1b2e"/><circle cx="4.500" cy="1" r="1.700" fill="#2a1b2e"/><path d="M-4 6q4 3.500 8 0" fill="none" stroke="#2a1b2e" stroke-width="1.700" stroke-linecap="round"/>`;
const GATO = '<path d="M-11-4l-2-12 8 5h10l8-5-2 12q3 14-11 14t-11-14z" fill="#8a8fa3" stroke="#2a1b2e" stroke-width="2"/><circle cx="-4" cy="-1" r="1.800" fill="#f2e24b"/><circle cx="4" cy="-1" r="1.800" fill="#f2e24b"/><path d="M-2 4h4l-2 2z" fill="#f07fb0"/>';
const T = 'stroke="#2a1b2e" stroke-width="2.500" stroke-linejoin="round"';
const FRENTE = [
  `<path d="M40 196l4-66h13l4 66z" fill="#8a5a36" ${T}/><path d="M12 112q-6-24 16-30 6-20 28-14 24-4 26 18 18 10 4 28-12 14-32 6-28 10-42-8z" fill="#4fa35f" ${T}/><path d="M26 98q8-8 18-4M58 88q10-2 14 8" fill="none" stroke="#3b8249" stroke-width="3" stroke-linecap="round"/>`,
  '',
  `<path d="M186 100v98M290 98v100" stroke="#6b4a33" stroke-width="5" stroke-linecap="round"/><path d="M186 104q52 12 104-2" fill="none" ${T}/><path d="M204 107q32 6 66 0l2 74q-10-5-18 0t-17 0-17 0-17 0z" fill="#fdf6e3" ${T}/><path d="M214 118v52M236 120v54M258 118v52" stroke="#a9d4e6" stroke-width="5" opacity=".8"/>`,
  `<path d="M94 204h52v40H94z" fill="#cf9a62" ${T}/><path d="M94 204l-10 10M146 204l10 10" ${T} fill="none"/><path d="M112 204v14h16v-14" fill="#e6bf8e"/><path d="M104 232h14" stroke="#8a5a36" stroke-width="3"/>`,
  `<path d="M172 260q-8-18 10-22 4-16 20-10 14-10 24 4 20 0 18 16 4 8-4 12z" fill="#5cb56a" ${T}/><g fill="#f07fb0"><circle cx="190" cy="246" r="3"/><circle cx="212" cy="238" r="3"/><circle cx="230" cy="250" r="3"/></g>`,
  `<path d="M262 208h42v62h-42z" fill="#4a86b8" ${T}/><ellipse cx="283" cy="208" rx="21" ry="6" fill="#6ba7d6" ${T}/><path d="M262 228h42M262 250h42" ${T}/>`,
  `<path d="M14 244h52v38H14z" fill="#d9774f" ${T}/><path d="M8 246l32-24 32 24z" fill="#a84a3a" ${T}/><path d="M30 282v-16q10-12 20 0v16z" fill="#3a2430"/>`,
  `<path d="M112 278h72l-12 26h-46z" fill="#5fae8f" ${T}/><path d="M184 278l22-10M126 304l-8 10M160 304l6 10" ${T} fill="none"/><circle cx="142" cy="308" r="8" fill="#3a3440" ${T}/>`
];
B.mini.esconde = o => {
  o = Object.assign({ title: '🫣 Esconde-esconde', sub: 'Viu alguém espiar? Toque. O sol é o relógio.', nomes: [] }, o && typeof o === 'object' ? o : {});
  return M2.session('esconde', { fallback: 1, max: 600000 }, S => {
    const ord = LG.map((_, i) => i).sort(() => R() - 0.5), kid = ord.slice(0, 4), gato = ord[4], quem = i => o.nomes[i] || '';
    const g = i => { const p = kid.indexOf(i), G0 = p >= 0 ? rosto(p) : i === gato ? GATO : ''; return G0 ? `<g transform="translate(${LG[i].k.join(' ')})${LG[i].s ? ` scale(${LG[i].s})` : ''}"><g class="in-k" data-k="${i}" style="--dx:${LG[i].d[0]}px;--dy:${LG[i].d[1]}px">${G0}</g></g>` : ''; };
    const muro = LG.findIndex(l => l.m);
    S.render(`<h3>${B.esc(o.title)}</h3><p class="sub m3-sub">${B.esc(o.sub)}</p><div class="m3-hud"><span>Achou <b class="in-n">0 de 4</b></span><span class="in-av" aria-live="polite"></span></div><div class="m3-bar"><i class="in-b"></i></div>
<div class="m3-st in-es"><svg viewBox="0 0 320 320" aria-hidden="true"><rect width="320" height="320" fill="#9fdcf5"/><circle class="in-sol" cx="262" cy="34" r="17" fill="#ffd34d"/><path d="M0 92l24-20 26 20V60h38v32l30-22 28 22V66h44v26l30-24 34 24V72h30v24h36v40H0z" fill="#7fbfd8"/>${g(muro)}
<path d="M0 116h320v62H0z" fill="#e8a679" ${T}/><path d="M0 137h320M0 158h320M30 116v21M90 116v21M150 116v21M210 116v21M270 116v21M60 137v21M120 137v21M180 137v21M240 137v21M300 137v21M30 158v20M90 158v20M150 158v20M210 158v20M270 158v20" stroke="#b9764f" stroke-width="2"/><rect y="177" width="320" height="143" fill="#8ccf6f"/><path d="M0 177h320" ${T}/><path d="M70 300l4-8 4 8M232 286l4-8 4 8M150 200l4-8 4 8M300 300l4-8 4 8" fill="none" stroke="#5a9c48" stroke-width="2.500"/>
${LG.map((l, i) => (l.m ? '' : g(i) + `<g class="in-o" data-o="${i}">${FRENTE[i]}</g>`)).join('')}<rect class="in-noite" width="320" height="320" fill="#1d2050" opacity="0"/></svg>${LG.map((l, i) => `<button type="button" class="in-t" data-i="${i}" aria-label="${l.n}" style="left:${l.a[0] / 3.2}%;top:${l.a[1] / 3.2}%;width:${l.a[2] / 3.2}%;height:${l.a[3] / 3.2}%"></button>`).join('')}<div class="in-conta"><button type="button" class="btn primary in-vai">8, 9, 10... lá vou eu!</button></div></div>`);
    const nE = S.q('.in-n'), av = S.q('.in-av'), bE = S.q('.in-b'), noite = S.q('.in-noite'), sol = S.q('.in-sol'), el = i => S.q(`[data-k="${i}"]`), achou = new Set();
    let on = false, fim = false, multa = 0; const prox = {}, visto = {}; // só vale quem você viu: tocar em tudo a esmo gasta o sol
    M2.cena = { kid, gato, achou, st: () => ({ on, fim, n: achou.size }) };
    const diga = t => { av.textContent = t; };
    const acaba = () => {
      if (fim) return; fim = true; S.stopLoop(); const n = achou.size, q = L.esNota(n), falta = kid.filter(i => !achou.has(i)); S.report(n, { q, n }); S.onQuit = () => q; falta.forEach(i => el(i).classList.add('on'));
      const u = falta.length ? LG[falta[0]].n.toLowerCase() : '';
      S.after(falta.length ? 1300 : 600, () => S.finish(q, q === 2 ? { icon: '🫣', title: 'Achou todo mundo', text: 'Ainda tinha sol. Já querem revanche, e agora quem conta é outro.', sound: 'good' } : q === 1 ? { icon: '🌇', title: 'Acenderam os postes', text: `Faltou gente. Estava ${u} o tempo todo, segurando o riso.`, sound: 'good' } : { icon: '🌙', title: 'Escureceu', text: 'Saíram todos do esconderijo ao mesmo tempo, muito orgulhosos. Você também aplaudiu.', sound: 'bad' }));
    };
    const toca = i => {
      if (!on || fim) return;
      const p = kid.indexOf(i);
      const v = p >= 0 && visto[i] != null && S.clock() / 1000 < visto[i] + 1.4;
      if (v && !achou.has(i)) { achou.add(i); const e = el(i); e.classList.remove('esp'); e.classList.add('on', 'ok'); nE.textContent = `${achou.size} de 4`; diga(quem(p) ? `Achou ${quem(p)}!` : 'Achou!'); sfx('good'); vib(15); if (achou.size >= 4) acaba(); return; }
      if (achou.has(i)) return;
      multa += 1.5; vib(30); sfx('bad');
      if (i === gato) { const e = el(i); e.classList.add('on'); diga('Era o gato.'); S.after(700, () => e.classList.remove('on')); } else diga('Você viu alguém aí?');
      const f = S.q(`[data-o="${i}"]`); if (f && !calmo()) { f.classList.remove('bal'); void f.getBoundingClientRect(); f.classList.add('bal'); }
    };
    S.qa('.in-t').forEach(b => { b.onclick = S.guard(() => toca(+b.dataset.i)); });
    const vai = S.guard(() => {
      if (on) return; on = true; S.q('.in-conta').remove(); const a = S.q('.m3-auto'); if (a) a.classList.add('off'); sfx('tap'); S.restart();
      S.onQuit = () => { const n = achou.size; S.report(n, { q: L.esNota(n), n, quit: true }); return L.esNota(n); };
      kid.concat(gato).forEach((i, x) => { prox[i] = 0.5 + x * 0.55 + R() * 0.8; });
      S.loop(() => {
        const t = S.clock() / 1000, u = cl((t + multa) / TEMPO, 0, 1); if (fim) return;
        bE.style.transform = `scaleX(${(1 - u).toFixed(3)})`; bE.classList.toggle('low', u > 0.75); noite.setAttribute('opacity', (u * u * 0.52).toFixed(3)); sol.setAttribute('cy', (34 + u * 62).toFixed(1));
        for (const k in prox) { const i = +k; if (achou.has(i) || t < prox[k]) continue; const e = el(i), d = 0.95 - u * 0.3; e.classList.add('esp'); visto[i] = t + d; prox[k] = t + d + 1.1 + R() * 2.1; S.after(d * 1000, () => e.classList.remove('esp')); }
        if (u >= 1) acaba();
      });
    });
    S.q('.in-vai').onclick = vai;
    S.onKey = e => { if ((e.key === 'Enter' || e.key === ' ') && !on) { vai(); return true; } if (/^[1-8]$/.test(e.key) && on) { toca(+e.key - 1); return true; } return false; };
  });
};
B.css(`
.in-gu canvas{cursor:grab}
.in-gu .m3-tip{bottom:auto;top:5px;padding:5px 14px}
.in-es svg{display:block;width:100%;height:auto}
.in-k{transform:translate(0,0);transition:transform .16s ease-out}
.in-k.esp,.in-k.on{transform:translate(var(--dx),var(--dy))}
.in-t{position:absolute;padding:0;margin:0;border:0;background:none;border-radius:14px;min-height:0;min-width:0;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.in-t:focus-visible{outline:3px solid var(--ink);outline-offset:-3px}
.in-av{font-weight:700;color:var(--tx)}
.in-b{background:#f2b134!important}.in-b.low{background:var(--tom)!important}
.in-conta{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(30,27,46,.42)}
.in-conta .btn{min-height:52px;padding:10px 22px}
.in-o.bal{animation:in-bal .3s}
@keyframes in-bal{25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}
@media (prefers-reduced-motion:reduce){.in-k{transition:none}.in-o.bal{animation:none}}
`);

// ======================================================================
// 3. A FEBRE DO ANO
// ======================================================================
const FE = {
  gude: { n: 'Bolinha de gude', ic: '🔵', min: 5, s: 'Quatro jogadas, e o que sair é seu' },
  esconde: { n: 'Esconde-esconde', ic: '🫣', min: 5, s: 'Até acenderem os postes' },
  pipa: { n: 'Pipa', ic: '🪁', min: 6, s: 'Tem vento, tem linha e tem fio no caminho' }
};
Q.febre = G => {
  const s = est(G); let f = s.fb;
  if (!Array.isArray(f) || f[1] !== G.year || !FE[f[0]]) { const L0 = Object.keys(FE).filter(k => id(G) >= FE[k].min && !(f && f[0] === k)); f = s.fb = [um(L0), G.year]; }
  return Object.assign({ k: f[0] }, FE[f[0]]);
};
const RARA = ['Olho de Gato', 'Leitosa', 'Planeta', 'Bola de Ferro', 'Noite de São João', 'Casca de Melancia', 'Gota de Petróleo', 'Fantasma'];
const pote = G => { const s = est(G); if (!s.pt || typeof s.pt !== 'object') s.pt = { n: 0, e: [] }; if (!Array.isArray(s.pt.e)) s.pt.e = []; return s.pt; };
const jogarGude = async (G, k) => {
  const r = await M3.play('gude'), n = r.auto || !r.l ? 2 : Math.max(0, r.l.n | 0), q = r.auto ? 1 : r.q, p = pote(G); let ex = '';
  p.n += n; if (n && !est(G).m.pote) Q.marca(G, 'pote', 1);
  if (q === 2) { const f = RARA.map((_, i) => i).filter(i => !p.e.includes(i)); if (f.length) { const i = um(f); p.e.push(i); ex = ` Veio junto a ${RARA[i]}, que a rua inteira conhecia pelo nome.`; } }
  B.stat('hap', [1, 4, 6][q]); if (k && q) B.bond(k, 3);
  return { t: diz('gude' + q, [
    ['Você perdeu até a emprestada. Voltou pra casa com terra no bolso, que pelo menos era sua.', 'A bolinha passou por todas sem encostar em nenhuma. Foi bonito de ver, disseram.'],
    ['Você ganhou umas, perdeu outras e brigou por uma sem dono. Uma tarde completa.', 'O bolso voltou mais pesado do que foi. Na máquina de lavar, fez um barulho de fim do mundo.', 'Jogaram até ninguém mais enxergar o círculo. Depois discutiram se tinha acabado.'],
    ['Você limpou o círculo. Um menino maior pediu pra ver a sua mão.', 'Você ganhou de todo mundo e devolveu três, pra ter com quem jogar amanhã.']
  ][q], {}) + ex, icon: '🔵', c: q ? 'good' : '', keep: true };
};
const jogarEsconde = async (G, k) => {
  const nomes = amigos(G).map(p => p.first).concat(G.npcs.filter(p => p.alive && !p.away && ['irmao', 'primo'].includes(p.rel) && p.age >= 4 && p.age <= 13).map(p => p.first)).slice(0, 4);
  const r = await M3.play('esconde', { nomes }), q = r.auto ? 1 : r.q; B.stat('hap', [2, 4, 6][q]); B.stat('hea', 1); if (k) B.bond(k, [1, 3, 4][q]);
  return { t: diz('esco' + q, [
    ['Você contou até dez e procurou até as sete. Todos se esconderam no mesmo lugar: a cozinha, comendo.', 'Você não achou quase ninguém. Uma criança ficou tão bem escondida que só apareceu na hora da janta.'],
    ['Faltou achar uma pessoa. Ela saiu do esconderijo às oito da noite, invicta e com fome.', 'Você achou quase todos. Dois deles estavam no seu esconderijo, o que foi uma falta de respeito.'],
    ['Você achou todo mundo antes de escurecer. Ouviu o riso, viu o tênis, reconheceu a tosse.', 'Ninguém mais quer que você conte. Disseram que você conhece demais o quintal.']
  ][q], {}), icon: '🫣', c: q ? 'good' : '', keep: true };
};
const jogarPipa = async G => { const r = await M3.play('pipa', { who: B.g('👦', '👧') }); return M3.pipaFx(r, null); };
const JOGA = { gude: jogarGude, esconde: jogarEsconde, pipa: jogarPipa };
const chave = k => (k === 'pipa' ? 'm3_vento' : 'in_j_' + k);
const joga = (G, k) => { if (!B.limit(chave(k), 1)) return { t: 'Por este ano, já deu. A rua mudou de assunto.', icon: FE[k].ic }; const f = Q.febre(G); if (f.k === k) B.limit('in_rua', 9); return JOGA[k](G, um(amigos(G))); };
Q.itensRua = G => {
  if (id(G) < 5) return [];
  const f = Q.febre(G), p = pote(G), out = [{ h: 'Na rua' }];
  const it = (k, s) => { const ja = !!B.used(chave(k)); return { icon: FE[k].ic, t: FE[k].n, s: ja ? 'Você já jogou este ano' : s, dis: ja, hot: k === f.k && !ja, fn: () => B.ui.act(() => joga(B.G, k)) }; };
  out.push(it(f.k, 'A febre deste ano · ' + FE[f.k].s.toLowerCase()));
  for (const k of Object.keys(FE)) if (k !== f.k && id(G) >= FE[k].min) out.push(it(k, FE[k].s));
  if (p.n) out.push({ note: B.esc(`🫙 No pote: ${p.n} ${p.n === 1 ? 'bolinha' : 'bolinhas'}${p.e.length ? `, com ${p.e.map(i => RARA[i]).join(', ').replace(/, ([^,]*)$/, ' e $1')}` : ''}.`) });
  return out;
};
pop({ id: 'moda', fixo: 1, min: 5, max: 8, p: 0.3, ic: '🏘️', dx: 'A rua só fala em {f}', t: 'A rua só fala nisso', cond: G => !Q.ry(G) && !!(B.frescor && B.frescor.fio ? B.frescor.fio('moda') : 1), setup: G => { const f = Q.febre(G), a = um(amigos(G)); return Object.assign({ f: f.n.toLowerCase(), k: f.k }, a ? { a } : {}); },
  x: 'Começou na segunda-feira, e já tem três famílias dizendo que foi na casa delas. Agora a rua só fala em {f}. Quem não joga assiste, e quem não assiste não existe.',
  c: [
    ['Jogar também', '', '', { fx: (G, c) => { B.limit(chave(c.k), 1); B.limit('in_rua', 9); return JOGA[c.k](G, c.a); } }],
    ['Assistir da calçada e aprender', 'int3 hap1', 'Você ficou de cócoras a semana toda, sem falar nada. Na sexta, deu um palpite. Estava certo. Abriram espaço.'],
    ['Lançar outra moda', 'hap3 int1', 'Você propôs corrida de tampinha na água da sarjeta. Riram. Na sexta, já tinha torcida organizada.']
  ] });

// o pote volta: a única partida que dá para terminar quarenta anos depois
const peq = () => um(B.G.npcs.filter(p => p.alive && !p.away && ['filho', 'neto'].includes(p.rel) && p.age >= 5 && p.age <= 12));
ecoPop('pote', { tit: 'O pote de bolinhas', min: 32, max: 100, p: 0.12, ic: '🫙', t: 'Fazem barulho quando mexe', setup: G => { const k = peq(); if (!k) return null; const p = pote(G); return { k, q: p.n, e: p.e.length ? RARA[p.e[0]] : '' }; },
  x: (G, c) => `{k.} saiu do armário com um pote na mão e balançou perto do ouvido. São as suas bolinhas de gude: ${c.q}, contadas. “Isso é valioso?”, perguntou.${c.e ? ` A ${c.e} está por cima, onde você deixou.` : ''}`,
  c: [
    ['Riscar um círculo no chão', '', '', { fx: async (G, c) => { const r = await M3.play('gude', { sub: 'Valendo, contra ' + c.k.first + '. O que sair é seu.' }), q = r.auto ? 1 : r.q; B.stat('hap', 8); B.bond(c.k, 9); B.memory(`Jogou bolinha de gude com ${c.k.first}`, '🔵'); return { t: Q.tx(['Você errou quase todas, e a culpa foi do joelho. {k.} ganhou o pote inteiro e te emprestou duas, pra você ter com que treinar.', 'Deu empate, depois de muita discussão sobre uma regra que só você conhecia. {k.} dormiu com uma bolinha na mão.', 'A mão não esqueceu. {k.} ficou olhando pra você como se tivesse acabado de te conhecer.'][q], c), icon: '🔵', c: 'good' }; } }],
    ['Contar de onde veio cada uma', 'hap6 k6', (G, c) => (c.e ? `Você lembrava de todas, até da rua. Quando chegou na ${c.e}, falou mais baixo. {k.} pediu pra segurar.` : 'Você lembrava de todas, até da rua. A azul foi numa quinta, contra um menino de boné. {k.} pediu pra segurar.')],
    ['Dar o pote de presente', 'hap4 k8 karma2', '{k.} saiu correndo pra rua, e o pote foi fazendo barulho até a esquina. Você ficou na porta, ouvindo.']
  ] });
})();
