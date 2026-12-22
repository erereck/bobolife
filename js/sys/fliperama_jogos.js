/* BoboLife — Fliperama (prefixo fp_), parte 1: as regras dos seis jogos, sem tela e sem som.
   Cada jogo é { cria(rnd) => s, passo(s, i, dt) } num palco de 360 x 600. js/sys/fliperama_arte.js desenha s; js/sys/fliperama.js cuida do resto.
   s = { t, pts, fim: '' ou o motivo, ev: [avisos do quadro: { k, x, y, v }] , ... }
   i = o dedo: { d: encostado, x, y, ox, oy: onde encostou, q: [[x, y], ...] toques novos, s: soltou agora, kx, ky: setas (-1 a 1), e: espaço agora, h: espaço ou seta segurados }
   Os robôs que acertaram a dificuldade jogam com estas mesmas funções. */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
const FP = B.sys.fliperama = B.sys.fliperama || {};
const J = FP.J = {};
const W = FP.W = 360, H = FP.H = 600;
const lim = (v, a, b) => (v < a ? a : v > b ? b : v);
const mix = (a, b, t) => a + (b - a) * lim(t, 0, 1);
const pk = (r, a) => a[Math.min(a.length - 1, Math.floor(r() * a.length))];
const novo = r => ({ r, t: 0, pts: 0, fim: '', ev: [] });
const av = (s, k, x, y, v) => { s.ev.push({ k, x, y, v }); };

// ======================================================================
// 1. LOUÇA DE DOMINGO: um toque solta a peça; a pilha aceita desaforo até onde o peso deixa
// ======================================================================
// t largura em cima · b largura do pé · h altura · m peso
const LOUCA = FP.LOUCA = {
  travessa: { t: 144, b: 112, h: 16, m: 1.7 }, prato: { t: 112, b: 70, h: 12, m: 1 }, fundo: { t: 100, b: 62, h: 20, m: 1.1 },
  panela: { t: 98, b: 92, h: 40, m: 2.1 }, forma: { t: 126, b: 114, h: 24, m: 1.5 }, tigela: { t: 92, b: 52, h: 28, m: 1 },
  caneca: { t: 48, b: 50, h: 34, m: 0.7 }, copo: { t: 40, b: 46, h: 42, m: 0.5 }
};
const pecaNova = s => {
  const n = s.pil.length, r = s.r, u = r();
  const cabe = s.pil.length && ['copo', 'caneca'].includes(s.pil[n - 1].k); // depois de uma peça fininha vem sempre uma que assenta
  if (cabe) return pk(r, ['prato', 'tigela', 'fundo', 'prato']);
  if (n < 5) return pk(r, ['prato', 'panela', 'fundo', 'forma']);
  if (u < (n < 12 ? 0.05 : 0.13)) return pk(r, ['copo', 'caneca']);
  return pk(r, ['prato', 'prato', 'fundo', 'panela', 'forma', 'tigela', 'tigela', 'travessa']);
};
const apoio = (c, p) => { const C = LOUCA[c.k], P = LOUCA[p.k]; return [Math.max(c.x - C.b / 2, p.x - P.t / 2), Math.min(c.x + C.b / 2, p.x + P.t / 2)]; };
// quanto a pilha saiu do lugar na altura y (o balanço cresce para cima)
FP.desvio = (s, y) => Math.pow(Math.max(0, y) / Math.max(60, s.topo), 1.5) * (s.amp * Math.sin(s.fb) + s.pende);
const maoX = s => 108 * Math.sin(s.mf);
J.lou = {
  cria: r => {
    const s = Object.assign(novo(r), { pil: [{ k: 'travessa', x: 0, y: 0 }], topo: LOUCA.travessa.h, vida: 3, combo: 0, n: 0, amp: 0, tremor: 0, fb: 0, pende: 0, risco: 1, cai: null, solto: [], mf: -Math.PI / 2, lado: 1, cam: 0, esp: 0 });
    s.mao = 'prato'; s.prox = pecaNova(s);
    return s;
  },
  passo: (s, i, dt) => {
    s.t += dt;
    s.fb += dt * (1.5 + s.n * 0.012);
    s.tremor *= Math.exp(-dt * 0.9);
    s.amp = Math.min(30, s.n * 0.62) + s.tremor;
    s.cam += ((s.fim ? 0 : Math.max(0, s.topo - 190)) - s.cam) * Math.min(1, dt * (s.fim ? 2.2 : 5));
    for (const q of s.solto) { q.vy -= 1500 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.va * dt; if (!q.q && q.y < 0 && q.vy < 0) { q.q = 1; q.vy = 0; q.vx = 0; q.va = 0; q.y = 0; av(s, 'caco', q.x, q.y, q.k); } }
    if (s.solto.length > 24) s.solto = s.solto.filter(q => !q.q).slice(-24);
    if (s.fim) return;
    if (!s.cai) {
      if (s.esp > 0) s.esp -= dt; else s.mf += dt * 2 * Math.PI / Math.max(1.3, 2.9 - s.n * 0.036);
      if (s.esp <= 0 && (i.q.length || i.e)) { s.cai = { k: s.mao, x: maoX(s), y: s.topo + 132, vy: -240 }; av(s, 'solta', s.cai.x, s.cai.y); }
      return;
    }
    const c = s.cai, P = s.pil[s.pil.length - 1];
    c.vy -= 2600 * dt; c.y += c.vy * dt;
    if (c.y > s.topo) return;
    // encostou: a pilha está um pouco fora do lugar, e é lá que a peça cai
    const nova = { k: c.k, x: c.x - FP.desvio(s, s.topo), y: s.topo }, de = nova.x - P.x;
    let I = apoio(nova, P);
    s.cai = null; s.esp = 0.06; s.mf = s.lado > 0 ? Math.PI / 2 : -Math.PI / 2; s.lado = -s.lado;
    s.mao = s.prox;
    if (nova.x < I[0] - 1 || nova.x > I[1] + 1 || I[1] <= I[0]) {
      const l = Math.sign(de) || 1;
      s.solto.push({ k: nova.k, x: c.x, y: s.topo, vx: l * 120, vy: 160, a: 0, va: l * 5 });
      s.vida--; s.combo = 0; s.tremor = Math.min(20, s.tremor + 4); s.prox = pecaNova(s);
      av(s, 'errou', c.x, s.topo, s.vida);
      if (s.vida <= 0) s.fim = 'quebrou';
      return;
    }
    const perf = Math.abs(de) <= 7;
    nova.x = P.x + (perf ? 0 : de * 0.5); // louça se ajeita: escorrega um pouco para o meio da de baixo
    if (perf) { s.combo++; s.tremor *= 0.45; } else { if (Math.abs(de) > 18) s.combo = 0; s.tremor = Math.min(20, s.tremor + Math.abs(de) * 0.12); }
    s.pil.push(nova); s.topo += LOUCA[nova.k].h; s.n++;
    if (!s.furo && s.topo > 440) { s.furo = 1; av(s, 'furo', 0, 490); }
    const g = 10 + (perf ? Math.min(5, s.combo) * 5 : 0);
    s.pts += g; s.prox = pecaNova(s);
    av(s, perf ? 'encaixe' : 'pousa', nova.x, s.topo, perf ? s.combo : g);
    // o peso de tudo o que está acima de cada peça tem que cair dentro do apoio dela
    let m = 0, mx = 0, risco = 1, lado = 0, cede = -1;
    for (let k = s.pil.length - 1; k > 0; k--) {
      const a = s.pil[k], w = LOUCA[a.k].m; m += w; mx += w * a.x;
      const cm = mx / m; I = apoio(a, s.pil[k - 1]);
      const meia = (I[1] - I[0]) / 2, meio = (I[0] + I[1]) / 2, f = 1 - Math.abs(cm - meio) / meia;
      if (f < risco) { risco = f; lado = Math.sign(cm - meio); }
      if (f < -0.1) cede = k;
    }
    s.risco = Math.max(0, risco); s.pende = lado * Math.pow(1 - s.risco, 2) * 20;
    if (cede > 0) {
      const l = lado || 1;
      s.pil.splice(cede).forEach((a, n) => s.solto.push({ k: a.k, x: a.x + FP.desvio(s, a.y), y: a.y, vx: l * (40 + n * 26 + s.r() * 40), vy: 60 + s.r() * 120, a: 0, va: l * (1 + s.r() * 5) }));
      s.fim = 'desabou'; s.pende = 0; av(s, 'desaba', 0, s.topo);
    } else if (s.risco < 0.28) av(s, 'range', 0, s.topo, lado);
  }
};

// ======================================================================
// 2. MANGA NO PÉ: puxa e solta o chinelo. Chinelo que não derruba nada fica na árvore, e são só dois
// ======================================================================
const MA = FP.MA = { g: 1500, px: 180, py: 494, copa: 352, vm: 1240, puxa: 130 };
MA.tiro = (dx, dy) => { // do puxão do dedo para a velocidade (ou nada, se foi curto)
  const d = Math.hypot(dx, dy); if (d < 16) return null;
  const f = Math.min(1, d / MA.puxa), a = lim(Math.atan2(dy, -dx), 0.3, Math.PI - 0.3), v = MA.vm * (0.42 + 0.58 * f);
  return { vx: Math.cos(a) * v, vy: -Math.sin(a) * v, a, f };
};
MA.preso = s => mix(6, 15, s.c / 30) + mix(0, 13, (s.c - 60) / 90); // quanto o chinelo fica na árvore antes de cair sozinho
const maVento = s => (s.c < 14 ? 0 : s.vento);
MA.pos = (m, t) => ({ x: m.x + Math.sin(t * m.w + m.f) * m.a, y: m.y + Math.abs(Math.cos(t * m.w + m.f)) * m.a * 0.12 });
const maLivre = (s, x, y, d) => s.mang.every(m => Math.hypot(m.x - x, m.y - y) > d) && s.preso.every(p => Math.hypot(p.x - x, p.y - y) > 44) && (!s.ninho || Math.hypot(s.ninho.x - x, s.ninho.y - y) > 62);
const maPoe = (s, ouro) => {
  for (let k = 0; k < 40; k++) {
    const x = 44 + s.r() * 272, y = 108 + s.r() * 216, bx = (x - 180) / 160, by = (y - 205) / 140;
    if (bx * bx + by * by > 1 || !maLivre(s, x, y, k < 25 ? 58 : 44)) continue;
    const c = s.c;
    s.mang.push({ x, y, r: mix(24, 15.5, c / 45) - mix(0, 4, (c - 60) / 90), a: (ouro ? 46 : Math.min(42, 2 + c * 1.0) + mix(0, 34, (c - 60) / 90)) * (0.7 + s.r() * 0.6), w: (1.1 + Math.min(1.3, c * 0.026)) * (0.8 + s.r() * 0.4) * (ouro ? 1.3 : 1), f: s.r() * 6.28, n: 0, o: ouro ? 1 : 0, v: ouro ? 7 : 0 });
    return true;
  }
  return false;
};
J.man = {
  cria: r => {
    const s = Object.assign(novo(r), { mao: 2, voa: [], preso: [], mang: [], cai: [], ninho: null, c: 0, lanc: 0, seq: 0, vento: 0, mira: null, ka: Math.PI / 2, kp: 0.7, kb: 0, repoe: 0, volta: 0 });
    for (let k = 0; k < 8; k++) maPoe(s);
    s.mang.forEach(m => { m.n = 1; });
    return s;
  },
  passo: (s, i, dt) => {
    s.t += dt;
    for (const m of s.cai) { m.vy += 1500 * dt; m.x += m.vx * dt; m.y += m.vy * dt; m.g += dt * 5; if (m.y > 566 && !m.q) { m.q = 1; av(s, 'cesta', m.x, 560, m.o); } }
    s.cai = s.cai.filter(m => m.y < 575);
    if (s.fim) { s.mira = null; return; }
    for (const m of s.mang) { m.n = Math.min(1, m.n + dt * 1.6); if (m.v) { m.v -= dt; if (m.v <= 0) m.foi = 1; } }
    if (s.mang.some(m => m.foi)) s.mang = s.mang.filter(m => !m.foi);
    for (const p of s.preso) { p.t += dt; if (!p.m && p.t > MA.preso(s)) { p.foi = 1; s.voa.push({ x: p.x, y: p.y, vx: 10, vy: 0, a: p.a, n: 1, l: 1 }); av(s, 'soltou', p.x, p.y); } }
    if (s.preso.some(p => p.foi)) s.preso = s.preso.filter(p => !p.foi);
    const alvo = Math.round(mix(8, 4, s.c / 45) - mix(0, 1, (s.c - 60) / 60));
    if (s.mang.filter(m => !m.o).length < alvo && (s.repoe -= dt) <= 0) { maPoe(s); s.repoe = 0.35; }
    if (s.c >= 20 && !s.ninho && s.lanc % 5 === 4) for (let k = 0; k < 30 && !s.ninho; k++) { const x = 70 + s.r() * 220, y = 130 + s.r() * 150; if (maLivre(s, x, y, 56)) { s.ninho = { x, y, n: s.lanc }; av(s, 'ninho', x, y); } }
    // mira: pelo dedo (puxa para trás) ou pelas setas
    s.mira = null;
    if (i.kx || i.ky) { s.kb = 1; s.ka = lim(s.ka - i.kx * dt * 1.5, 0.3, Math.PI - 0.3); s.kp = lim(s.kp + i.ky * -dt * 0.9, 0.15, 1); }
    if (i.d) { s.kb = 0; s.mira = MA.tiro(i.x - i.ox, i.y - i.oy); }
    else if (s.kb) { const d = s.kp * MA.puxa; s.mira = MA.tiro(-Math.cos(s.ka) * d, Math.sin(s.ka) * d); }
    const vai = i.s ? MA.tiro(i.x - i.ox, i.y - i.oy) : i.e && s.kb ? s.mira : null;
    if (vai && s.mao > 0) {
      s.mao--; s.lanc++; s.voa.push({ x: MA.px, y: MA.py, vx: vai.vx, vy: vai.vy, a: 0, n: 0 }); av(s, 'lanca', MA.px, MA.py);
      if (s.lanc % 3 === 0 && s.c >= 12) { s.vento = (s.r() < 0.5 ? -1 : 1) * Math.min(430, 120 + s.c * 6) * (0.5 + s.r() * 0.5); av(s, 'vento', 180, 80, s.vento); }
    }
    for (const c of s.voa) {
      const n = Math.ceil(dt / 0.005), d = dt / n;
      for (let k = 0; k < n && !c.f; k++) {
        c.vy += MA.g * d; c.vx += maVento(s) * d; c.x += c.vx * d; c.y += c.vy * d;
        for (const m of s.mang) {
          if (m.foi || m.n < 0.45) continue;
          const p = MA.pos(m, s.t);
          if (Math.hypot(p.x - c.x, p.y - c.y) > m.r + mix(17, 13, s.c / 25)) continue;
          m.foi = 1; c.n++; s.c++; const g = m.o ? 50 : 10 * c.n; s.pts += g; s.seq++;
          s.cai.push({ x: p.x, y: p.y, vx: c.vx * 0.12, vy: -120, g: 0, r: m.r, o: m.o });
          c.vx *= 0.82; c.vy *= c.vy < 0 ? 0.86 : 1;
          av(s, m.o ? 'ouro' : 'manga', p.x, p.y, { g, n: c.n });
        }
        const li = s.preso.findIndex(p => !p.m && Math.hypot(p.x - c.x, p.y - c.y) < 30);
        if (li >= 0) { const p = s.preso.splice(li, 1)[0]; c.n++; s.pts += 20; s.voa.push({ x: p.x, y: p.y, vx: 30, vy: -80, a: p.a, n: 1, l: 1 }); av(s, 'livrou', p.x, p.y, 20); }
        if (s.ninho && !c.n && Math.hypot(s.ninho.x - c.x, s.ninho.y - c.y) < 27) { c.f = 1; s.preso.push({ x: s.ninho.x + 8, y: s.ninho.y + 16, a: 0.6, m: 1, t: 0 }); av(s, 'marimbondo', s.ninho.x, s.ninho.y); s.seq = 0; s.ninho = null; break; }
        const fora = c.x < 8 || c.x > W - 8;
        if (!c.n && (c.vy > 170 || (fora && c.y < MA.copa)) && c.y < MA.copa) { c.f = 1; s.seq = 0; const x = lim(c.x, 34, W - 34), y = lim(c.y, 78, MA.copa - 12); s.preso.push({ x, y, a: c.a % 6.28, t: 0 }); av(s, 'preso', x, y); }
        else if (c.y > 548 || c.x < -40 || c.x > W + 40) { c.f = 1; s.mao++; if (!c.n && !c.l) s.seq = 0; av(s, 'volta', c.x, 548); }
      }
      c.a += dt * (c.vx >= 0 ? 14 : -14);
    }
    s.voa = s.voa.filter(c => !c.f);
    if (s.mang.some(m => m.foi)) { s.mang = s.mang.filter(m => !m.foi); s.repoe = Math.max(s.repoe, 0.25); if (s.c >= 5 && !s.mang.some(m => m.o) && s.r() < 0.16) maPoe(s, 1); }
    if (s.ninho && s.lanc - s.ninho.n > 6) s.ninho = null;
    if (!s.mao && !s.voa.length && !s.preso.some(p => !p.m && MA.preso(s) - p.t < 3)) { s.fim = s.preso.some(p => p.m) ? 'marimbondo' : 'descalco'; av(s, 'acabou', 180, 300); }
  }
};

// ======================================================================
// 3. BOLO NO ÔNIBUS: em pé, com o bolo nas mãos. O dedo puxa o corpo para o lado em que encosta
// ======================================================================
const ON = FP.ON = { lim: 0.98, u: 8.8, tam: 118 };
const TRANCO = { freia: { d: 1, f: 6.2, t: 0.5, a: 0.85 }, arranca: { d: -1, f: 5.6, t: 0.55, a: 0.85 }, curva: { d: 0, f: 2.7, t: 1.5, a: 0.8 }, buraco: { d: 0, f: 0, t: 0.12, a: 0.6 } };
const onProx = s => {
  const u = s.r(), t = s.t, ult = s.ev0;
  let k = u < 0.3 ? 'freia' : u < 0.52 ? 'curva' : u < 0.74 ? 'buraco' : 'arranca';
  if (ult === 'freia' && u > 0.35) k = 'arranca'; // quem freou uma hora arranca
  if (k === ult) k = pk(s.r, ['curva', 'buraco', 'freia']);
  s.ev0 = k; const T = TRANCO[k], q = mix(0.34, 1, t / 24) * mix(1, 1.62, t / 75);
  s.prox = { k, d: T.d || (s.r() < 0.5 ? -1 : 1), f: T.f * q, dur: T.t, em: mix(1.9, 0.62, t / 70) * (0.75 + s.r() * 0.5) + T.a * mix(1, 0.72, t / 90), av: T.a * mix(1, 0.72, t / 90) };
};
J.oni = {
  cria: r => { const s = Object.assign(novo(r), { a: 0.04, w: 0, u: 0, pulo: 0, vp: 0, vel: 0, dist: 0, emp: null, prox: null, ev0: '', ponto: 0, perigo: 0, bolo: 0, vb: 0, para: 0 }); onProx(s); s.prox.em = 2.4; return s; },
  passo: (s, i, dt) => {
    s.t += dt;
    s.vp -= 900 * dt; s.pulo = Math.max(0, s.pulo + s.vp * dt); if (!s.pulo && s.vp < 0) s.vp = 0;
    if (s.fim) { s.w += Math.sin(s.a) * 9 * dt; s.a = lim(s.a + s.w * dt, -1.5, 1.5); if (Math.abs(s.a) >= 1.5) s.w = 0; s.vel *= Math.exp(-dt * 2); s.dist += s.vel * dt; return; }
    const g = mix(1.1, 2.7, s.t / 24) + mix(0, 2.6, (s.t - 16) / 80);
    s.u = i.d ? lim((i.x - W / 2) / 104, -1, 1) : i.kx || 0;
    if (i.d && Math.abs(s.u) < 0.08) s.u = 0;
    let emp = 0;
    const p = s.prox; p.em -= dt;
    if (p.em <= p.av && !p.ja) { p.ja = 1; av(s, 'aviso', 180, 120, p); }
    if (p.em <= 0) {
      if (p.k === 'buraco') { s.w += p.d * (1.05 + s.t * 0.008) * mix(0.4, 1, s.t / 24); s.vp = 170; av(s, 'buraco', 180, 500); }
      else { s.emp = { k: p.k, d: p.d, f: p.f, t: p.dur }; av(s, p.k, 180, 300, p.d); }
      onProx(s);
    }
    if (s.emp) { const e = s.emp; e.t -= dt; emp = e.d * e.f; if (e.t <= 0) s.emp = null; }
    s.w += (g * Math.sin(s.a) + (emp + ON.u * s.u) * Math.cos(s.a) - mix(3.4, 1.7, s.t / 30) * s.w) * dt;
    s.a += s.w * dt;
    // o bolo atrasa em relação ao corpo: só enfeite, mas dá aflição
    s.vb += ((s.a * 0.9 - s.bolo) * 60 - s.vb * 5) * dt; s.bolo += s.vb * dt;
    const alvo = s.emp && s.emp.k === 'freia' ? 60 : 210 + Math.min(150, s.t * 2);
    s.vel += (alvo - s.vel) * Math.min(1, dt * 2.4); s.dist += s.vel * dt;
    s.pm = (s.pm || 0) + dt * mix(6, 10, s.t / 60); while (s.pm >= 1) { s.pm--; s.pts++; }
    // quase caiu e voltou
    const ab = Math.abs(s.a);
    if (ab > 0.66) s.perigo = Math.max(s.perigo, ab); else if (s.perigo && ab < 0.3) { const g2 = s.perigo > 0.84 ? 40 : 20; s.pts += g2; s.perigo = 0; av(s, 'ufa', 180, 200, g2); }
    const pt = Math.floor(s.t / 15); if (pt > s.ponto) { s.ponto = pt; s.pts += 50; av(s, 'ponto', 180, 90, pt); }
    if (ab > ON.lim) { s.fim = s.a > 0 ? 'frente' : 'tras'; av(s, 'caiu', 180 + Math.sign(s.a) * 80, 330); }
  }
};

// ======================================================================
// 4. OI, SUMIDO!: segura para andar, solta para se esconder. Conhecido olhando + você andando = quarenta minutos de conversa
// ======================================================================
const SU = FP.SU = { px: 132, r: 92, m: 28 };
const suGente = s => {
  const t = s.t, n = s.n++, x = n ? s.ult + mix(330, 186, t / 70) * (0.88 + s.r() * 0.3) : 430;
  s.ult = x;
  s.gente.push({ i: n, x, st: 0, tm: 0.7 + s.r() * 1.3, vi: 0, ped: 0 });
};
J.sum = {
  cria: r => { const s = Object.assign(novo(r), { x: 0, v: 0, anda: 0, gente: [], n: 0, ult: 0, atras: 205, m: 0, passo: 0, parou: 9, dentro: 0, ceb: 0, esc: 0, quem: -1 }); while (s.ult < 760) suGente(s); return s; },
  passo: (s, i, dt) => {
    s.t += dt;
    if (s.fim) { s.esc = Math.max(0, s.esc - dt * 6); return; }
    const quer = i.d || i.h, vm = mix(118, 172, s.t / 70);
    if (quer && !s.anda) av(s, 'anda', SU.px, 470); if (!quer && s.anda) { av(s, 'esconde', SU.px, 420); s.parou = 0; }
    s.anda = quer ? 1 : 0; s.parou += quer ? 0 : dt;
    s.v += ((quer ? vm : 0) - s.v) * Math.min(1, dt * (quer ? 20 : 32));
    s.esc = lim(s.esc + (quer ? -dt * 9 : dt * 12), 0, 1);
    s.x += s.v * dt; s.passo += s.v * dt;
    const m = Math.floor(s.x / SU.m); if (m > s.m) { s.pts += m - s.m; s.m = m; }
    while (s.ult < s.x + 820) suGente(s);
    if (s.gente[0] && s.gente[0].x < s.x - 200) s.gente.shift();
    const mov = quer && s.v > 24;
    for (const g of s.gente) {
      const d = g.x - s.x; // distância até você
      if (d > 400) continue;
      const perto = Math.abs(d) < SU.r;
      g.tm -= dt;
      if (g.tm <= 0) {
        if (g.st === 0) { g.st = 1; g.tm = mix(0.85, 0.4, s.t / 60); g.finge = s.t > 25 && s.r() < 0.16; av(s, 'vira', g.x - s.x + SU.px, 330, g.i); }
        else if (g.st === 1 && g.finge) { g.st = 0; g.tm = 0.5 + s.r() * 0.7; }
        else if (g.st === 1) { g.st = 2; g.tm = mix(0.95, 1.25, s.t / 60) * (0.75 + s.r() * 0.5); g.ol = 0; if (perto && !quer && s.parou < 0.24) { s.pts += 5; av(s, 'triz', SU.px, 400, 5); } }
        else { g.st = 0; g.tm = mix(2.1, 1.15, s.t / 65) * (0.72 + s.r() * 0.6); }
      }
      if (g.st === 2) { g.ol += dt; if (perto && mov && g.ol > 0.13) { s.fim = 'visto'; s.quem = g.i; s.v = 0; av(s, 'visto', d + SU.px, 330, g.i); return; } }
      if (!g.ok && d < -SU.r) { g.ok = 1; s.pts += 3; av(s, 'passou', SU.px, 380, g.i); }
    }
    // o chato das 214 fotos vem atrás e não para
    const vc = vm * mix(0.34, 0.62, s.t / 100);
    s.atras = Math.min(mix(215, 180, s.t / 60), s.atras + (s.v - vc) * dt);
    if (s.atras < 26) { s.fim = 'fotos'; s.v = 0; av(s, 'fotos', 90, 330); return; }
    const cb = Math.floor(s.m / 60); if (cb > s.ceb) { s.ceb = cb; s.pts += 25; av(s, 'cebola', SU.px + 20, 400, 25); }
  }
};

// ======================================================================
// 5. NÃO DEIXA CAIR: bexiga no ar. Quanto mais perto do chão você salva, mais vale
// ======================================================================
const BX = FP.BX = { teto: 92, chao: 536, dedo: 30 };
const BXT = [0, 7, 20, 38, 62, 88, 115];
const bxNova = (s, k) => { const r = k === 'bala' ? 50 : 33; s.bex.push({ k, r, x: 70 + s.r() * 220, y: -r, vx: (s.r() - 0.5) * 40, vy: 60, c: s.cor++ % 6, a: 0, sq: 0, n: k === 'bala' ? 5 : 0, id: ++s.id, i: 0 }); av(s, 'chega', s.bex[s.bex.length - 1].x, 40, k); };
J.bex = {
  cria: r => { const s = Object.assign(novo(r), { bex: [], cor: Math.floor(r() * 6), id: 0, vida: 3, onda: 0, combo: 0, cacto: null, vento: 0, tv: 14, bala: 26, mx: 180, my: 330, mk: 0, toque: 0 }); return s; },
  passo: (s, i, dt) => {
    s.t += dt;
    if (s.fim) { for (const b of s.bex) { b.vy += (90 - b.vy) * 1.6 * dt; b.y = Math.min(BX.chao - b.r, b.y + b.vy * dt); b.x += b.vx * dt; } return; }
    if (s.onda < BXT.length && s.t >= BXT[s.onda] * (s.onda ? 1 : 0)) { s.onda++; bxNova(s, 'n'); }
    if (!s.bex.some(b => b.k === 'n') && s.onda) bxNova(s, 'n');
    if (s.t > s.bala) { s.bala = s.t + 24; bxNova(s, 'bala'); }
    if (!s.cacto && s.t > 28) { s.cacto = { x: 336, y: 484, n: 0 }; av(s, 'cacto', 320, 460); }
    if (s.cacto) s.cacto.n = Math.min(1, s.cacto.n + dt * 1.5);
    // vento da janela: avisa pela cortina, depois empurra
    s.tv -= dt; if (s.tv <= 0 && s.t > 12) { if (s.vento) { s.vento = 0; s.tv = mix(9, 5, s.t / 90) * (0.8 + s.r() * 0.4); } else { s.vento = mix(70, 150, s.t / 90); s.tv = 1.7; av(s, 'vento', 30, 220); } }
    const vq = 74 + Math.min(200, s.t * 1.6), toques = i.q.slice();
    if (i.kx || i.ky) { s.mk = 1; s.mx = lim(s.mx + i.kx * 430 * dt, 20, W - 20); s.my = lim(s.my + i.ky * 430 * dt, 100, 520); }
    if (i.e) toques.push([s.mx, s.my + 12]);
    for (const [x, y] of toques) {
      let m = null, md = 1e9; // a mais baixa entre as que o dedo alcança
      for (const b of s.bex) { const d = Math.hypot(b.x - x, b.y - y); if (d < b.r + BX.dedo && d - b.y * 0.2 < md) { m = b; md = d - b.y * 0.2; } }
      if (!m) { av(s, 'vazio', x, y); continue; }
      const desce = m.vy > -40, baixo = (m.y + m.r - 330) / (BX.chao - 330);
      m.vy = m.k === 'bala' ? -350 : -430; m.vx = lim(m.vx * 0.3 + (m.x - x) * 5.2, -210, 210); m.sq = 1; m.i++;
      if (!desce) { av(s, 'tapa', m.x, m.y, 0); continue; } // subir a que já está subindo não vale nada
      const g = baixo > 0.72 ? 25 : baixo > 0.2 ? 10 : 5; s.combo++; s.pts += g; s.toque++;
      if (m.k === 'bala' && --m.n <= 0) { m.foi = 1; s.pts += 60; av(s, 'balas', m.x, m.y, 60); } else av(s, g === 25 ? 'triz' : 'tapa', m.x, m.y, g);
    }
    for (const b of s.bex) {
      if (b.foi) continue;
      const q = b.k === 'bala' ? vq * 0.8 + 14 : vq;
      b.vy += (q - b.vy) * 1.65 * dt; b.vx += (s.vento * (1 - b.x / 420) * 1.2 - b.vx * 0.55) * dt;
      b.x += b.vx * dt; b.y += b.vy * dt; b.sq *= Math.exp(-dt * 7); b.a += (b.vx * 0.0022 - b.a) * dt * 4;
      if (b.x < b.r + 4) { b.x = b.r + 4; b.vx = Math.abs(b.vx) * 0.8; } if (b.x > W - b.r - 4) { b.x = W - b.r - 4; b.vx = -Math.abs(b.vx) * 0.8; }
      if (b.y < BX.teto + b.r && b.vy < 0) { b.y = BX.teto + b.r; b.vy = 20; }
      const cacto = s.cacto && s.cacto.n >= 1 && Math.hypot(b.x - s.cacto.x, b.y - s.cacto.y) < b.r + 9;
      if (b.y + b.r >= BX.chao || cacto) {
        b.foi = 1; s.vida--; s.combo = 0; av(s, cacto ? 'furou' : 'chao', b.x, b.y, s.vida);
        if (s.vida <= 0) { s.fim = cacto ? 'cacto' : 'chao'; }
      }
    }
    // as bexigas se empurram de leve
    for (let a = 0; a < s.bex.length; a++) for (let c = a + 1; c < s.bex.length; c++) {
      const p = s.bex[a], q = s.bex[c], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, f = p.r + q.r - d;
      if (f > 0 && !p.foi && !q.foi) { const k = f * 5 * dt / d; p.vx -= dx * k * 8; q.vx += dx * k * 8; p.x -= dx * k * 0.6; q.x += dx * k * 0.6; }
    }
    if (s.bex.some(b => b.foi)) s.bex = s.bex.filter(b => !b.foi);
  }
};

// ======================================================================
// 6. TRÊS DA MANHÃ: a raquete elétrica segue o dedo. Passada boa pega vários de uma vez
// ======================================================================
const MO = FP.MO = { r: 27, sobe: 52, alvo: [[112, 470], [196, 506], [292, 500]] };
const moVoa = (s, o) => { s.mos.push(Object.assign({ x: 0, y: 0, v: 74, f: s.r() * 6.28, z: 16, w: 5, al: Math.floor(s.r() * 3), st: 0, tm: 0, ent: 0 }, o)); };
const moBorda = s => { const u = s.r(); return u < 0.5 ? [30 + s.r() * 300, 34] : u < 0.75 ? [-14, 90 + s.r() * 200] : [W + 14, 90 + s.r() * 200]; };
const moOnda = s => {
  const t = s.t, v = Math.min(320, 74 + t * 2.1), u = s.r(), b = moBorda(s), al = Math.floor(s.r() * 3);
  if (t < 5 || u < 0.3) { moVoa(s, { x: b[0], y: b[1], v, al }); if (t > 30 && s.r() < 0.5) { const c = moBorda(s); moVoa(s, { x: c[0], y: c[1], v }); } }
  else if (u < 0.6) { const n = 3 + Math.min(4, Math.floor(t / 14)), f = s.r() * 6; for (let k = 0; k < n; k++) moVoa(s, { x: b[0], y: b[1], v: v * 0.95, al, f, z: 26, w: 3.4, ent: k * 0.16 }); }
  else if (u < 0.82) { const n = 4 + Math.min(4, Math.floor(t / 18)), cx = 90 + s.r() * 180, cy = 130 + s.r() * 80; for (let k = 0; k < n; k++) moVoa(s, { st: 3, cx, cy, f: k / n * 6.283, x: cx, y: -20, v, al: k % 3, tm: 2.1 + s.r() * 0.2, g: 44 }); }
  else { const n = 2 + Math.min(3, Math.floor(t / 22)); for (let k = 0; k < n; k++) moVoa(s, { x: 60 + 240 * (k + 0.5) / n, y: 20, v: v * 1.12, al: k % 3, z: 8, ent: k * 0.1 }); }
  s.prox = (0.28 + 1.8 * Math.exp(-t / 29)) * (0.85 + s.r() * 0.3);
};
J.mos = {
  cria: r => Object.assign(novo(r), { mos: [], rx: 180, ry: 330, liga: 0, vr: 0, vida: 3, acorda: 0, comb: 0, tc: 0, prox: 0.5, n: 0, seis: 0 }),
  passo: (s, i, dt) => {
    s.t += dt; s.acorda = Math.max(0, s.acorda - dt * 0.8);
    if (s.fim) { for (const m of s.mos) { m.y -= 60 * dt; } return; }
    const ax = s.rx, ay = s.ry;
    if (i.d) { s.liga = 1; const k = 1 - Math.exp(-dt * 42); s.rx += (lim(i.x, 12, W - 12) - s.rx) * k; s.ry += (lim(i.y - MO.sobe, 40, 540) - s.ry) * k; }
    else if (i.kx || i.ky) { s.liga = 1; s.rx = lim(s.rx + i.kx * 520 * dt, 12, W - 12); s.ry = lim(s.ry + i.ky * 520 * dt, 40, 540); }
    else if (!i.kbd) s.liga = 0;
    const vr = Math.hypot(s.rx - ax, s.ry - ay) / Math.max(dt, 0.001); s.vr += (vr - s.vr) * Math.min(1, dt * 14);
    if ((s.prox -= dt) <= 0) moOnda(s);
    if (s.tc > 0 && (s.tc -= dt) <= 0) { if (s.comb >= 3) av(s, 'fecha', s.rx, s.ry, s.comb); s.comb = 0; }
    for (const m of s.mos) {
      if (m.ent > 0) { m.ent -= dt; continue; }
      const [tx, ty] = MO.alvo[m.al];
      if (m.st === 3) { // roda: gira no alto e depois mergulha
        m.f += dt * 2.6; m.tm -= dt; m.x = m.cx + Math.cos(m.f) * m.g; m.y += (m.cy + Math.sin(m.f) * m.g * 0.7 - m.y) * Math.min(1, dt * 4);
        if (m.tm <= 0) { m.st = 0; m.z = 12; m.w = 5; }
      } else if (m.st === 0) {
        const dx = tx - m.x, dy = ty - m.y, d = Math.hypot(dx, dy) || 1; m.f += dt * m.w;
        let vx = dx / d * m.v, vy = dy / d * m.v; const o = Math.cos(m.f) * m.z * m.w;
        vx += -dy / d * o; vy += dx / d * o;
        // raquete parada não espanta ninguém: eles dão a volta
        const rx = m.x - s.rx, ry = m.y - s.ry, rd = Math.hypot(rx, ry) || 1;
        if (s.liga && s.vr < 120 && rd < 92) { const f = (1 - rd / 92) * 330 * (1 - s.vr / 120); vx += (rx / rd - ry / rd * 0.7) * f; vy += (ry / rd + rx / rd * 0.7) * f; }
        // mosquito voa aos trancos: para, pensa, dispara
        const tr = 0.35 + 1.3 * Math.max(0, Math.sin(s.t * 3.1 + m.f * 0.3 + m.al)); m.x += vx * tr * dt; m.y += vy * tr * dt;
        if (d < 14) { m.st = 1; m.tm = mix(0.95, 0.42, s.t / 80); av(s, 'pousa', m.x, m.y, m.al); }
      } else if (m.st === 1) {
        m.tm -= dt; if (m.tm <= 0) { m.st = 2; m.gordo = 1; s.vida--; s.acorda = 1; s.comb = 0; av(s, 'pica', m.x, m.y, s.vida); if (s.vida <= 0) { s.fim = 'acordou'; return; } }
      } else { m.y -= 62 * dt; m.x += Math.sin(s.t * 3 + m.f) * 34 * dt; if (m.y < -20) m.foi = 1; }
      if (s.liga && Math.hypot(m.x - s.rx, m.y - s.ry) < MO.r + 7) {
        m.foi = 1; s.n++; s.comb++; s.tc = 0.55; const g = Math.min(6, s.comb) * 2 + 1 + (m.gordo ? 5 : 0); s.pts += g;
        av(s, 'zap', m.x, m.y, { g, c: s.comb, gordo: m.gordo });
      }
    }
    if (s.mos.some(m => m.foi)) s.mos = s.mos.filter(m => !m.foi);
    // o relógio da cabeceira: três horas de sono em noventa segundos
    if (!s.seis && s.t >= 90) { s.seis = 1; s.pts += 200; av(s, 'seis', 180, 120, 200); }
  }
};
// que horas são no quarto
FP.hora = s => { const m = 180 + Math.floor(s.t * 2); return ('0' + Math.floor(m / 60) % 24).slice(-2) + ':' + ('0' + m % 60).slice(-2); };
Object.assign(FP, { lim, mix, maoX });
})();
