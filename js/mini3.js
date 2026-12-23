/* BoboLife — minijogos da vida (mini3): baliza, pedidos, pipa, mudança e caça-golpe + ligações dos minijogos antigos a atividades reais.
   Usa o motor de sessão do mini2 (B.m2.session). Carregar depois de todos os pacotes de js/sys e antes de music.js/ext.js. */
'use strict';
(function () {
const B = window.B;
const MI = B.mini = B.mini || {};
const M2 = B.m2 = B.m2 || {};
const M3 = B.m3 = B.m3 || {};
const L = M3.L = {};          // lógica pura (testável sem DOM)
const RND = () => Math.random();
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const num = v => { v = +v; return isFinite(v) ? v : 0; };
const obj = o => (o && typeof o === 'object' ? o : {});
const esc = s => B.esc(s);
const q02 = v => clamp(Math.round(num(v)), 0, 2);
const doc = () => (typeof document !== 'undefined' ? document : null);
const byId = id => { const d = doc(); return d && d.getElementById ? d.getElementById(id) : null; };
const sfx = k => { try { B.sfx(k); } catch (e) { } };
const vib = n => { try { if (B.meta.settings.vibrate && typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(n); } catch (e) { } };
const calm = () => { try { return !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
const session = (n, o, f) => (M2.session ? M2.session(n, o, f) : Promise.resolve(o.fallback));
let AC = null;
const tone = (f, d = 0.1, type = 'triangle', v = 0.04) => {
  if (B.som) return B.som.tone(f, d, type, v); // um motor de som para o jogo inteiro (js/sys/conforto.js)
  try {
    if (!B.meta.settings.sound) return;
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    AC = AC || new C(); if (AC.state === 'suspended') AC.resume();
    const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0005, t + d);
    o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d + 0.02);
  } catch (e) { }
};
const INK = '#1e1b2e', SUN = '#ffc83d', TOM = '#ff5a4e', TEAL = '#14a39a';

// =====================================================================
// CSS (prefixo m3-)
// =====================================================================
B.css(`
.m3-sub{min-height:20px;margin-bottom:8px!important}
.m3-st{position:relative;border:3px solid var(--ink);border-radius:18px;overflow:hidden;background:var(--bg2);-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;touch-action:none}
.m3-st canvas{display:block;width:100%;touch-action:none}
.m3-tip{position:absolute;left:0;right:0;bottom:12px;margin:auto;width:max-content;max-width:92%;background:#1e1b2e;color:#fff;border-radius:99px;padding:8px 16px;font:600 15px var(--f-t);pointer-events:none;z-index:3;animation:m3-bob 1.2s ease-in-out infinite}
.m3-pk .m3-tip{bottom:auto;top:12px}
@keyframes m3-bob{50%{transform:translateY(-5px)}}
.m3-auto{display:block;margin:8px auto -8px;min-height:44px;padding:6px 16px;font:600 14px var(--f-t);color:var(--tx2);text-decoration:underline;text-underline-offset:3px;touch-action:manipulation}
.m3-auto.rep{text-decoration:none;color:var(--tx);background:var(--bg2);border-radius:99px;margin:10px auto 0}
.m3-auto.off{visibility:hidden}
.m3-pz{position:absolute;inset:0;width:100%;display:grid;place-items:center;background:rgba(30,27,46,.72);color:#fff;font:700 20px var(--f-t);z-index:6}
.m3-pz[hidden]{display:none}
.m3-hud{display:flex;justify-content:space-between;align-items:center;gap:8px;font:600 14px var(--f-t);color:var(--tx2);margin:0 2px 6px;min-height:22px}
.m3-hud b{color:var(--tx)}
.m3-bar{height:8px;border-radius:9px;background:var(--bg2);overflow:hidden;margin:0 0 8px}
.m3-bar i{display:block;height:100%;width:100%;background:var(--teal);transform-origin:0 50%;border-radius:9px}
.m3-bar i.low{background:var(--tom)}
.m3-shk{animation:m3-shk .28s}
@keyframes m3-shk{25%{transform:translateX(-6px)}60%{transform:translateX(5px)}}

.m3-q{display:flex;align-items:flex-end;gap:6px;height:52px;padding:0 10px;background:linear-gradient(var(--bg2),var(--bg2))}
.m3-q span{position:relative;font-size:30px;line-height:36px;transition:opacity .2s}
.m3-q span i{position:absolute;left:3px;right:3px;bottom:-7px;height:4px;border-radius:4px;background:var(--teal);transform-origin:0 50%}
.m3-q span i.low{background:var(--tom)}
.m3-q small{margin-left:auto;align-self:center;font:600 13px var(--f-t);color:var(--tx2)}
.m3-ct{display:flex;align-items:stretch;gap:8px;padding:12px 10px 10px;background:var(--card);border-top:3px solid var(--ink);height:138px}
.m3-cu{flex:1;min-width:0;display:flex;flex-direction:column;align-items:flex-start;justify-content:space-between}
.m3-cu .fc{font-size:44px;line-height:50px}
.m3-tk{display:flex;gap:4px}
.m3-tk i{width:42px;height:46px;border-radius:12px;background:var(--bg2);border:3px solid transparent;display:grid;place-items:center;font-style:normal;font-size:25px;line-height:1;opacity:.75}
.m3-tk i.now{border-color:var(--sun);background:var(--card);opacity:1;transform:translateY(-3px);box-shadow:0 3px 0 var(--sun)}
.m3-tk i.ok{opacity:.35}
.m3-pl{position:relative;width:96px;flex:none}
.m3-pl::after{content:'';position:absolute;left:0;right:0;bottom:0;height:12px;border-radius:0 0 40px 40px;background:#fff;border:3px solid var(--ink)}
.m3-pl b{position:absolute;left:10px;right:10px;height:24px;border-radius:9px;border:3px solid var(--ink);display:grid;place-items:center;font-size:19px;line-height:1;animation:m3-drop .16s ease-out}
.m3-pl.go{transition:transform .22s ease-in,opacity .22s;transform:translateX(-120px) scale(.7);opacity:0}
@keyframes m3-drop{from{transform:translateY(-34px)}}
.m3-ty{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px}
.m3-ty button{min-height:72px;border-radius:16px;border:3px solid var(--ink);box-shadow:0 4px 0 var(--ink);background:var(--card);color:var(--tx);display:grid;place-items:center;align-content:center;font-size:31px;line-height:1.1;touch-action:none;transition:transform .05s,box-shadow .05s}
.m3-ty button small{font:600 12px var(--f-t);color:var(--tx2)}
.m3-ty button.on{transform:translateY(3px);box-shadow:0 1px 0 var(--ink)}
.m3-ty button.no{background:var(--tom);animation:m3-shk .28s}
.m3-ty button.tip{border-color:var(--sun);box-shadow:0 4px 0 var(--sun),0 0 0 4px rgba(255,200,61,.35)}

.m3-mv{overflow:visible;border:0;border-radius:0;background:none}
.m3-mv .m3-tip{bottom:auto;top:140px}
.m2-mudanca .m3-go{margin-top:12px;visibility:hidden}
.m2-mudanca .m3-go.on{visibility:visible}
.m2-mudanca .m3-auto{position:absolute;left:0;right:0;bottom:4px;margin:auto;width:max-content}
.m3-tr{position:absolute;border:4px solid var(--ink);border-radius:6px 6px 10px 10px;background-color:#e9dfcf}
.m3-cab{position:absolute;border:4px solid var(--ink);border-bottom:0;border-radius:18px 18px 4px 4px;background:var(--tom)}
.m3-cab::after{content:'';position:absolute;left:14%;right:14%;top:9px;height:12px;border-radius:7px;background:#bfe7f5;border:3px solid var(--ink)}
.m3-gh{position:absolute;background:rgba(20,163,154,.45);border-radius:6px;pointer-events:none}
.m3-slot{position:absolute;border-radius:12px;background:var(--bg2)}
.m3-pc{position:absolute;left:0;top:0;transform-origin:0 0;touch-action:none;transition:transform .16s ease-out;z-index:2;cursor:grab}
.m3-pc.dr{transition:none;z-index:9;filter:drop-shadow(0 8px 5px rgba(0,0,0,.35))}
.m3-pc i{position:absolute;border:3px solid #1e1b2e;border-radius:8px}
.m3-pc span{position:absolute;display:grid;place-items:center;line-height:1;pointer-events:none}
.m3-mv.go{transition:transform .7s ease-in;transform:translateY(-130%)}

.m3-gp{height:268px;overflow:hidden;background:var(--bg2)}
.m3-ms{position:absolute;left:14px;right:14px;top:34px;min-height:176px;border-radius:20px;border:3px solid var(--ink);background:var(--card);box-shadow:0 5px 0 var(--ink);padding:14px 16px;text-align:left;touch-action:none;cursor:grab;will-change:transform}
.m3-ms.bk{top:44px;left:24px;right:24px;box-shadow:none;opacity:.5}
.m3-ms.sn{transition:transform .2s ease-out}
.m3-ms.fly{transition:transform .22s ease-in,opacity .22s}
.m3-ms b{display:flex;align-items:center;gap:8px;font:700 16px var(--f-t);color:var(--tx)}
.m3-ms b span{width:34px;height:34px;border-radius:50%;background:var(--bg2);display:grid;place-items:center;font-size:19px;flex:none}
.m3-ms p{margin:10px 0 0;font-size:18px;line-height:1.38;font-weight:700;color:var(--tx)}
.m3-ms em{position:absolute;bottom:12px;font:700 20px var(--f-t);padding:3px 12px;border-radius:10px;border:3px solid;opacity:0;background:var(--card);z-index:2}
.m3-ms em.l{right:12px;color:var(--bad);transform:rotate(7deg)}
.m3-ms em.r{left:12px;color:var(--good);transform:rotate(-7deg)}
.m3-ms.er{border-color:var(--bad);box-shadow:0 5px 0 var(--bad)}
.m3-ms.er p{font-size:16px}
.m3-ms.er p+p{color:var(--bad)}
.m3-dots{position:absolute;left:0;right:0;top:11px;display:flex;justify-content:center;gap:6px}
.m3-dots i{width:12px;height:12px;border-radius:50%;background:var(--line)}
.m3-dots i.a{background:var(--good)}.m3-dots i.b{background:var(--bad)}
.m3-gb{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}
.m3-gb .btn{min-height:58px;padding-left:4px;padding-right:4px;font-size:16px;white-space:nowrap;touch-action:manipulation}
@media (prefers-reduced-motion:reduce){.m3-tip,.m3-shk,.m3-pl b,.m3-ty button.no{animation:none}.m3-mv.go{transition:none}}
`);

// =====================================================================
// peças comuns: moldura, dica, botão de resolver no automático, pausa e relógio
// =====================================================================
const AUTO_T = ['', 'Resolver no automático', 'Já joguei este ano: resolver no automático'];
const autoHtml = a => (a ? `<button class="m3-auto${a === 2 ? ' rep' : ''}" type="button">${AUTO_T[a === 2 ? 2 : 1]}</button>` : '');
// monta a tela e devolve { begin, run }: nada anda antes do primeiro toque, e o relógio congela em segundo plano
const stage = (S, o, p) => {
  S.render(`<h3>${esc(o.title)}</h3><p class="sub m3-sub">${esc(o.sub)}</p>${p.hud || ''}<div class="m3-st ${p.cls || ''}">${p.body}${p.tip ? `<div class="m3-tip">${esc(p.tip)}</div>` : ''}<div class="m2-fb"></div><button class="m3-pz" type="button" hidden>⏸ Toque para continuar</button></div>${p.foot || ''}${autoHtml(o.auto)}`);
  const d = doc(), st = S.q('.m3-st'), au = S.q('.m3-auto'), tip = S.q('.m3-tip'), pz = S.q('.m3-pz'), root = S.root;
  const T = { on: false, paused: false, over: false, t: 0, st, fb: S.q('.m2-fb') };
  // sair antes de começar, na vida real, vale como pular (resultado médio); no fliperama, é desistir
  S.onQuit = () => { S.report(0, o.auto ? { auto: true } : { quit: true }); return o.auto ? 1 : 0; };
  if (au) au.onclick = S.guard(() => { if (T.on) return; sfx('tap'); S.report(0, { auto: true }); S.end(1); });
  T.begin = () => {
    if (T.on) return;
    T.on = true;
    if (tip) tip.remove();
    if (au) au.classList.add('off');
    S.onQuit = () => { S.report(p.pts ? p.pts() : 0, Object.assign({ quit: true }, p.extra ? p.extra() : null)); return 0; };
  };
  const pause = () => { if (T.on && !T.over && !T.paused) { T.paused = true; pz.hidden = false; if (p.onPause) p.onPause(); } };
  S.listen(d, 'visibilitychange', () => { if (d.hidden) pause(); });
  if (pz) pz.onclick = S.guard(() => { T.paused = false; pz.hidden = true; });
  // passo do jogo em segundos, com teto: aba lenta ou volta do segundo plano não dá salto
  T.run = step => {
    let last = 0;
    S.loop(now => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now;
      if (T.paused || d.hidden) { if (d.hidden) last = 0; return; }
      if (T.on && !T.over) T.t += dt;
      step(dt);
    });
  };
  T.shake = () => { if (calm()) return; st.classList.remove('m3-shk'); void st.offsetWidth; st.classList.add('m3-shk'); };
  T.stop = () => { T.over = true; };
  if (root && root.scrollTo) root.scrollTop = 0;
  return T;
};
const canvas = (S, W, H) => {
  const c = S.q('canvas'), C = { c, x: c.getContext('2d'), k: 1 };
  const fit = () => {
    const w = c.clientWidth || W, r = Math.min(2, window.devicePixelRatio || 1);
    c.width = Math.round(w * r); c.height = Math.round(w * H / W * r); C.k = w / W;
    C.x.setTransform(c.width / W, 0, 0, c.width / W, 0, 0);
  };
  fit(); S.listen(window, 'resize', fit);
  C.at = e => { const b = c.getBoundingClientRect(); return { x: (e.clientX - b.left) / C.k, y: (e.clientY - b.top) / C.k }; };
  return C;
};
const rr = (x, a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
const box = (x, a, b, w, h, r, f, s, lw) => { rr(x, a, b, w, h, r); if (f) { x.fillStyle = f; x.fill(); } if (s) { x.strokeStyle = s; x.lineWidth = lw || 2.5; x.stroke(); } };
const emo = (x, t, a, b, s) => { x.font = s + 'px system-ui,"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = INK; x.fillText(t, a, b); };
const txt = (x, t, a, b, s, f) => { x.font = `700 ${s}px Fredoka,system-ui,sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = f || INK; x.fillText(t, a, b); };
const bar = (el, f) => { if (!el) return; f = clamp(f, 0, 1); el.style.transform = `scaleX(${f.toFixed(3)})`; el.classList.toggle('low', f < 0.25); };
const hold = (c, id) => { try { c.setPointerCapture(id); } catch (e) { } };

// =====================================================================
// 1. BALIZA — puxar o carro com o dedo; ele anda e esterça como carro. 0..2
// =====================================================================
const PK = L.PK = { W: 320, H: 336, hw: 16, hl: 32, curb: 270, lane: 215, wb: 44, vmax: 92, st: 0.72, amax: 0.86, soft: 26, time: 45 };
L.pkLevel = (diff, rnd = RND) => {
  const gap = 130 - clamp(num(diff), 0, 2) * 9, gy = 160 + rnd() * 22, bx = 244;
  const cars = [{ x: bx, y: gy - gap / 2 - PK.hl - 1, a: 0 }, { x: bx, y: gy + gap / 2 + PK.hl + 1, a: 0 }, { x: bx, y: gy - gap / 2 - PK.hl * 3 - 13, a: 0 }, { x: bx, y: gy + gap / 2 + PK.hl * 3 + 13, a: 0 }];
  cars.forEach((c, i) => { c.a = (rnd() - 0.5) * 0.06; c.c = i; });
  return { gap, gy, bay: { x0: PK.lane, x1: PK.curb, y0: gy - gap / 2, y1: gy + gap / 2, x: bx, y: gy }, cars, car: { x: 158, y: 262, a: 0, v: 0, s: 0 } };
};
L.pkQuad = (c, g = 0) => { const s = Math.sin(c.a), k = Math.cos(c.a), w = PK.hw + g, l = PK.hl + g; return [[-w, -l], [w, -l], [w, l], [-w, l]].map(([u, v]) => [c.x + u * k - v * s, c.y + u * s + v * k]); };
// separação por eixos entre dois retângulos girados
L.pkOver = (P, Q) => {
  for (const R of [P, Q]) for (let i = 0; i < 2; i++) {
    const ax = R[i + 1][1] - R[i][1], ay = R[i][0] - R[i + 1][0];
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (const p of P) { const d = p[0] * ax + p[1] * ay; a0 = Math.min(a0, d); a1 = Math.max(a1, d); }
    for (const p of Q) { const d = p[0] * ax + p[1] * ay; b0 = Math.min(b0, d); b1 = Math.max(b1, d); }
    if (a1 < b0 || b1 < a0) return false;
  }
  return true;
};
L.pkHit = (c, lv) => {
  const q = L.pkQuad(c, -1.5);
  if (q.some(p => p[0] > PK.curb + 3)) return 'guia';
  if (q.some(p => p[0] < 40)) return 'guia';
  if (q.some(p => p[1] < 4 || p[1] > PK.H - 4)) return 'fim';
  for (const o of lv.cars) if (L.pkOver(q, L.pkQuad(o, -1))) return 'carro';
  return '';
};
// carro com direção: T é o ponto para onde o dedo puxa. Atrás do carro = marcha a ré
L.pkStep = (c, T, dt, lv) => {
  let vt = 0, st = 0;
  if (T) {
    const dx = T.x - c.x, dy = T.y - c.y, s = Math.sin(c.a), k = Math.cos(c.a);
    const al = dx * s - dy * k, la = dx * k + dy * s;
    if (Math.abs(al) > 5) vt = clamp(al * 3.4, -PK.vmax * 0.82, PK.vmax);
    if (Math.hypot(dx, dy) > 5) { const m = al < 0 ? PK.st * 0.72 : PK.st; st = clamp(Math.atan2(la, Math.abs(al) + 4) * 1.25, -m, m); }
  }
  c.s += (st - c.s) * Math.min(1, dt * 12);
  c.v += (vt - c.v) * Math.min(1, dt * 9);
  if (Math.abs(c.v) < 0.6) c.v = 0;
  // eixo traseiro segue a direção do carro; o centro vai junto
  const h = PK.wb / 2, da = c.v / PK.wb * Math.tan(c.s) * dt;
  let rx = c.x - Math.sin(c.a) * h, ry = c.y + Math.cos(c.a) * h;
  rx += Math.sin(c.a) * c.v * dt; ry -= Math.cos(c.a) * c.v * dt;
  if (Math.abs(c.a + da) < PK.amax || Math.abs(c.a + da) < Math.abs(c.a)) c.a += da;
  // dentro da vaga, cada vaivém ajuda a endireitar e a encostar na guia
  if (lv && L.pkState(c, lv).half) { const m = Math.abs(c.v) * dt; c.a -= c.a * Math.min(1, m / 48); rx += (lv.bay.x - rx) * Math.min(1, m / 52); }
  c.x = rx + Math.sin(c.a) * h; c.y = ry - Math.cos(c.a) * h;
  return c;
};
// anda e resolve a batida: volta um passo, solta um pouco do obstáculo e devolve { w: onde, v: força }
L.pkMove = (c, T, dt, lv) => {
  const o = { x: c.x, y: c.y, a: c.a };
  L.pkStep(c, T, dt, lv);
  const w = L.pkHit(c, lv);
  if (!w) return null;
  const v = Math.abs(c.v), sv = c.v;
  Object.assign(c, o); c.v = -sv * 0.3;
  const n = lv.cars.reduce((a, b) => (Math.hypot(b.x - c.x, b.y - c.y) < Math.hypot(a.x - c.x, a.y - c.y) ? b : a)), d = Math.hypot(n.x - c.x, n.y - c.y) || 1;
  const px = w === 'guia' ? (c.x > 150 ? -1.4 : 1.4) : (c.x - n.x) / d * 1.4, py = w === 'fim' ? (c.y > 150 ? -1.4 : 1.4) : w === 'guia' ? 0 : (c.y - n.y) / d * 1.4;
  c.x += px; c.y += py;
  if (L.pkHit(c, lv)) Object.assign(c, o);
  return { w, v };
};
L.pkState = (c, lv) => {
  const b = lv.bay, q = L.pkQuad(c);
  const inn = q.every(p => p[0] >= b.x0 - 5 && p[0] <= b.x1 + 4 && p[1] >= b.y0 - 2 && p[1] <= b.y1 + 2);
  const deg = Math.abs(((c.a * 180 / Math.PI + 90) % 180 + 180) % 180 - 90);
  const half = c.x > b.x0 - 6 && c.x < b.x1 && c.y > b.y0 && c.y < b.y1;
  return { in: inn && deg <= 16, half, deg };
};
L.pkScore = (parked, deg, hits, half) => (hits >= 3 ? 0 : parked ? (hits === 0 && deg <= 5 ? 2 : 1) : (half && hits <= 1 ? 1 : 0));

const CARC = ['#14a39a', '#7c5cff', '#4d9de0', '#e07a3f'];
const drawCar = (x, c, col, me) => {
  x.save(); x.translate(c.x, c.y); x.rotate(c.a);
  x.fillStyle = INK;
  for (const s of [-1, 1]) {
    x.save(); x.translate(s * 15, -19); x.rotate(c.s || 0); x.fillRect(-3.5, -7, 7, 14); x.restore();
    x.fillRect(s * 15 - 3.5, 13, 7, 14);
  }
  box(x, -16.5, -32.5, 33, 65, 9, col, INK, 2.5);
  box(x, -11.5, -17, 23, 11, 3, '#bfe7f5', INK, 1.8);
  box(x, -10, 17, 20, 7, 3, '#bfe7f5', INK, 1.8);
  x.fillStyle = '#fff3b0'; x.fillRect(-13, -31, 7, 4); x.fillRect(6, -31, 7, 4);
  if (me) {
    box(x, -13, -4, 26, 13, 2, SUN, INK, 1.6);
    txt(x, 'ESCOLA', 0, 3, 6.4);
    x.fillStyle = me.v < -2 ? '#fff' : '#b3261e'; x.fillRect(-13, 28, 7, 4); x.fillRect(6, 28, 7, 4);
  } else { x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(-9, -3, 18, 16); x.fillStyle = '#b3261e'; x.fillRect(-13, 28, 7, 4); x.fillRect(6, 28, 7, 4); }
  x.restore();
};
MI.baliza = o => {
  o = Object.assign({ title: '🚗 Baliza', sub: 'Puxe o carro com o dedo até a vaga.' }, obj(o));
  const lv = L.pkLevel(o.diff), car = lv.car, b = lv.bay, tm = clamp(num(o.time) || PK.time, 15, 90);
  return session('baliza', { fallback: 1, max: 1500000 }, S => {
    let g = null, tgt = null, hits = 0, lastHit = -9, cut = 0, settle = 0, pop = null, keys = {}, beep = 0, reducer = calm(), demo = 0;
    const T = stage(S, o, {
      hud: '<div class="m3-hud"><span>Batidas <b class="m3-h">0 de 3</b></span><span class="m3-f" style="font-size:22px;line-height:1">🙂</span><span>⏱️ <b class="m3-t"></b></span></div>',
      cls: 'm3-pk', body: '<canvas></canvas>', tip: 'Arraste: o carro segue o dedo'
    });
    const C = canvas(S, PK.W, PK.H), x = C.x, hEl = S.q('.m3-h'), tEl = S.q('.m3-t'), fEl = S.q('.m3-f');
    tEl.textContent = tm + ' s';
    const point = e => { const p = C.at(e); if (g) tgt = { x: g.cx + (p.x - g.x) * 1.15, y: g.cy + (p.y - g.y) * 1.15 }; };
    S.listen(C.c, 'pointerdown', e => {
      if (T.over || (g && g.id !== e.pointerId)) return;
      if (e.cancelable) e.preventDefault();
      T.begin(); hold(C.c, e.pointerId);
      const p = C.at(e); g = { id: e.pointerId, x: p.x, y: p.y, cx: car.x, cy: car.y }; tgt = { x: car.x, y: car.y };
    });
    S.listen(C.c, 'pointermove', e => { if (g && g.id === e.pointerId) point(e); });
    const up = e => { if (g && g.id === e.pointerId) { g = null; tgt = null; } };
    S.listen(C.c, 'pointerup', up); S.listen(C.c, 'pointercancel', up);
    const KEY = { ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r', w: 'u', s: 'd', a: 'l', d: 'r' };
    S.onKey = e => { const k = KEY[e.key]; if (!k) return false; keys[k] = 1; T.begin(); return true; };
    S.listen(window, 'keyup', e => { const k = KEY[e.key]; if (k) delete keys[k]; });
    const end = parked => {
      if (T.over) return;
      T.stop();
      const z = L.pkState(car, lv), q = L.pkScore(parked, z.deg, hits, z.half), left = Math.max(0, tm - T.t);
      const pts = q ? Math.round(40 * q + left + Math.max(0, 16 - z.deg) + (hits ? 0 : 15)) : 0;
      S.report(pts, { q, hits, secs: Math.round(T.t) }); S.onQuit = () => q;
      const by = o.by || 'O examinador';
      S.after(parked ? 450 : 700, () => S.finish(q, q === 2
        ? { icon: '🅿️', title: 'Na régua!', text: `Sem encostar em nada, em ${Math.round(T.t)} segundos. ${by} guardou a caneta.`, sound: 'good' }
        : q === 1 ? { icon: '🚗', title: parked ? 'Estacionou' : 'Quase dentro', text: hits ? `Valeu, com ${hits === 1 ? 'uma encostadinha' : 'duas encostadinhas'}. Para-choque serve para isso.` : parked ? 'Ficou meio torto, mas a vaga aceitou.' : 'O tempo acabou com o carro meio para fora. Passou raspando.', sound: 'good' }
          : { icon: '🚧', title: hits >= 3 ? 'Três batidas' : 'Acabou o tempo', text: hits >= 3 ? `${by} desceu do carro e foi a pé.` : 'A vaga continua lá, vazia e invicta.', sound: 'bad' }));
    };
    const draw = () => {
      const z = L.pkState(car, lv);
      x.fillStyle = '#6a6680'; x.fillRect(0, 0, PK.W, PK.H);
      x.fillStyle = '#e9dfcf'; x.fillRect(0, 0, 36, PK.H); x.fillRect(PK.curb + 4, 0, 60, PK.H);
      x.fillStyle = '#b9ab94'; x.fillRect(33, 0, 5, PK.H); x.fillRect(PK.curb + 2, 0, 5, PK.H);
      x.fillStyle = 'rgba(30,27,46,.10)'; for (let y = 20; y < PK.H; y += 40) { x.fillRect(0, y, 33, 1.5); x.fillRect(PK.curb + 7, y, 60, 1.5); }
      x.fillStyle = '#ffe08a'; for (let y = 6; y < PK.H; y += 34) x.fillRect(112, y, 4, 18);
      box(x, b.x0 - 2, b.y0 + 3, b.x1 - b.x0, b.y1 - b.y0 - 6, 6, z.in ? 'rgba(80,220,140,.55)' : z.half ? 'rgba(255,200,61,.35)' : 'rgba(255,255,255,.14)');
      x.setLineDash([9, 7]); x.lineWidth = 3; x.strokeStyle = z.in ? '#b8ffd6' : '#fff'; x.stroke(); x.setLineDash([]);
      if (!z.half) txt(x, 'P', b.x, b.y, 34, 'rgba(255,255,255,.85)');
      for (const c of lv.cars) drawCar(x, c, CARC[c.c % 4]);
      emo(x, '🌳', 299, 40, 30); emo(x, '🌳', 299, 300, 30); emo(x, '🏠', 16, 70, 24); emo(x, '🏪', 16, 215, 24);
      emo(x, '📋', 303, b.y + 18, 15); emo(x, ['🙂', '😬', '😰', '😱'][Math.min(3, hits)], 296, b.y, 27);
      if (tgt && !T.over) {
        x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 3; x.setLineDash([2, 7]); x.lineCap = 'round';
        x.beginPath(); x.moveTo(car.x, car.y); x.lineTo(tgt.x, tgt.y); x.stroke(); x.setLineDash([]); x.lineCap = 'butt';
      }
      drawCar(x, car, TOM, car);
      if (tgt && !T.over) { x.beginPath(); x.arc(tgt.x, tgt.y, 9, 0, 7); x.fillStyle = 'rgba(255,200,61,.9)'; x.fill(); x.strokeStyle = INK; x.lineWidth = 2.5; x.stroke(); }
      if (settle > 0.05) { x.beginPath(); x.arc(car.x, car.y, 24, -1.57, -1.57 + 6.283 * Math.min(1, settle)); x.strokeStyle = '#b8ffd6'; x.lineWidth = 5; x.stroke(); }
      if (pop) txt(x, pop.t, clamp(pop.x, 84, 236), pop.y - pop.a * 22, 21, '#fff');
      // antes do primeiro toque, uma mão mostra o gesto: puxar o carro para cima e para a vaga
      if (!T.on) { const u = reducer ? 0.6 : Math.min(1, (demo % 2.2) / 1.5), hx = car.x + 10 + u * u * 60, hy = car.y + 14 - u * 92; x.strokeStyle = SUN; x.lineWidth = 4; x.setLineDash([3, 8]); x.lineCap = 'round'; x.beginPath(); x.moveTo(car.x, car.y); x.quadraticCurveTo(car.x + 6, hy + 30, hx, hy); x.stroke(); x.setLineDash([]); x.lineCap = 'butt'; emo(x, '👆', hx + 6, hy + 14, 34); }
    };
    T.run(dt => {
      if (pop && (pop.a += dt * 1.6) > 1) pop = null;
      demo += dt;
      if (!T.on || T.over) { draw(); return; }
      const left = tm - T.t;
      tEl.textContent = Math.ceil(Math.max(0, left)) + ' s';
      let t = tgt;
      const kx = (keys.r ? 1 : 0) - (keys.l ? 1 : 0), ky = (keys.d ? 1 : 0) - (keys.u ? 1 : 0);
      if (kx || ky) t = { x: car.x + kx * 40, y: car.y + ky * 46 };
      if (cut > 0) { cut -= dt; t = null; }
      const im = L.pkMove(car, t, dt, lv);
      if (im) {
        cut = 0.16;
        // encostar devagar não conta: só pancada
        if (im.v > (im.w === 'guia' ? PK.soft * 2.6 : PK.soft) && im.w !== 'fim' && T.t - lastHit > 1.1) {
          lastHit = T.t; hits++;
          pop = { t: im.w === 'guia' ? 'Subiu na guia!' : ['Toc!', 'Crec!', 'Pow!'][Math.min(2, hits - 1)], x: car.x, y: car.y - 40, a: 0 };
          hEl.textContent = hits + ' de 3'; fEl.textContent = ['🙂', '😬', '😰', '😱'][Math.min(3, hits)];
          tone(110, 0.18, 'square', 0.05); vib(50); if (!reducer) T.shake();
          if (hits >= 3) { draw(); end(false); return; }
        }
      }
      if (car.v < -8) { beep += dt; if (beep > 0.55) { beep = 0; tone(980, 0.07, 'square', 0.012); } } else beep = 0.4;
      const z = L.pkState(car, lv);
      if (z.in && Math.abs(car.v) < 5) settle += dt / (g ? 1.15 : 0.6); else settle = 0;
      if (settle >= 1) { sfx('pop'); draw(); end(true); return; }
      if (left <= 0) { end(false); draw(); return; }
      draw();
    });
  });
};

// =====================================================================
// 2. PEDIDOS — montar na ordem do pedido enquanto a fila cresce. 0..2
// =====================================================================
L.MENUS = {
  bolo: { t: '🍰 Bolo de pote', s: 'Monte cada pote na ordem do pedido.', i: [['🍫', 'chocolate', '#8a5a3c'], ['🍓', 'morango', '#ff8fa3'], ['🥥', 'coco', '#f4efe6'], ['🍒', 'cereja', '#d9364f'], ['🥜', 'paçoca', '#d9a45b'], ['🍯', 'mel', '#ffc83d']] },
  prato: { t: '🍛 Prato feito', s: 'Monte cada prato na ordem do pedido.', i: [['🍚', 'arroz', '#fffaf0'], ['🍲', 'feijão', '#8a4b32'], ['🍗', 'frango', '#e0a050'], ['🥗', 'salada', '#8fce6a'], ['🍳', 'ovo', '#ffe27a'], ['🍟', 'batata', '#ffc83d']] }
};
L.FACES = ['👵', '🧔', '👩‍🦰', '👦', '👴', '👩', '👨‍🦱', '👧', '🧕', '👱', '👨‍🦳', '👩‍🦱'];
L.PD = { time: 32, cap: 6, pat: 18 };
// pedido novo: 2 itens no começo, 3 no meio, até 4 no fim; sem repetir ingrediente
L.pdOrder = (t, rnd = RND) => {
  const k = t < 6 ? 2 : t < 18 ? 3 : (rnd() < 0.5 ? 3 : 4), a = [0, 1, 2, 3, 4, 5], out = [];
  while (out.length < k) out.push(a.splice(Math.floor(rnd() * a.length), 1)[0]);
  return out;
};
L.pdGap = t => Math.max(1.9, 3.1 - t * 0.05);
L.pdScore = (served, lost, err, diff) => { const p = served - lost * 0.5 - err * 0.25, d = num(diff) * 0.5; return p >= 11 + d ? 2 : p >= 5 + d ? 1 : 0; };
MI.pedidos = o => {
  o = obj(o);
  const M = L.MENUS[o.menu] || L.MENUS.prato, I = M.i;
  o = Object.assign({ title: M.t, sub: M.s }, o);
  const diff = clamp(num(o.diff), 0, 4), tm = L.PD.time;
  return session('pedidos', { fallback: 1, max: 1500000 }, S => {
    let served = 0, lost = 0, err = 0, nx = 0, id = 0, busy = false, lastF = '';
    const Q = [];
    const T = stage(S, o, {
      hud: '<div class="m3-hud"><span>Servidos <b class="m3-n">0</b></span><span>Foram embora <b class="m3-l">0</b></span></div><div class="m3-bar"><i class="m3-b"></i></div>',
      body: '<div class="m3-q"></div><div class="m3-ct"><div class="m3-cu"><span class="fc"></span><div class="m3-tk"></div></div><div class="m3-pl"></div></div>',
      foot: `<div class="m3-ty">${I.map((g, i) => `<button type="button" data-i="${i}">${g[0]}<small>${g[1]}</small></button>`).join('')}</div>`,
      pts: () => served * 10
    });
    const qEl = S.q('.m3-q'), fc = S.q('.fc'), tk = S.q('.m3-tk'), pl = S.q('.m3-pl'), nEl = S.q('.m3-n'), lEl = S.q('.m3-l'), bEl = S.q('.m3-b'), bt = S.qa('.m3-ty button');
    const add = () => { let f; do { f = L.FACES[Math.floor(RND() * L.FACES.length)]; } while (f === lastF); lastF = f; Q.push({ id: ++id, f, o: L.pdOrder(T.t), i: 0, p: 1 }); };
    const tipBtn = () => bt.forEach((b, i) => b.classList.toggle('tip', served === 0 && !!Q[0] && Q[0].o[Q[0].i] === i));
    const drawQ = () => { qEl.innerHTML = Q.slice(1).map(c => `<span data-q="${c.id}">${c.f}<i></i></span>`).join('') + (Q.length > 1 ? '' : '<small>Fila vazia</small>'); Q.forEach(c => { c.e = c === Q[0] ? null : S.q(`[data-q="${c.id}"] i`); }); };
    const drawC = () => {
      const c = Q[0]; pl.className = 'm3-pl';
      fc.textContent = c ? c.f : '🫥'; tk.innerHTML = c ? c.o.map((n, i) => `<i class="${i < c.i ? 'ok' : i === c.i ? 'now' : ''}">${I[n][0]}</i>`).join('') : '';
      pl.innerHTML = c ? c.o.slice(0, c.i).map((n, i) => `<b style="bottom:${9 + i * 22}px;background:${I[n][2]}">${I[n][0]}</b>`).join('') : '';
      tipBtn();
    };
    const next = () => { Q.shift(); if (!Q.length) add(); drawQ(); drawC(); busy = false; };
    const tap = i => {
      if (T.over || T.paused || busy) return;
      T.begin();
      const c = Q[0], b = bt[i];
      if (!c) return;
      b.classList.add('on'); S.after(90, () => b.classList.remove('on'));
      if (c.o[c.i] !== i) {
        err++; c.p = Math.max(0.05, c.p - 0.2); b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); S.after(300, () => b.classList.remove('no'));
        tone(170, 0.14, 'sawtooth', 0.03); vib(40); return;
      }
      c.i++;
      tone(420 + c.i * 90, 0.08, 'triangle', 0.05); vib(8);
      const n = c.o[c.i - 1], e = doc().createElement('b');
      e.style.bottom = 9 + (c.i - 1) * 22 + 'px'; e.style.background = I[n][2]; e.textContent = I[n][0]; pl.appendChild(e);
      Array.prototype.forEach.call(tk.children, (k, j) => { k.className = j < c.i ? 'ok' : j === c.i ? 'now' : ''; });
      if (c.i < c.o.length) { tipBtn(); return; }
      busy = true; served++; nEl.textContent = served; fc.textContent = '😋'; sfx('pop');
      S.after(110, () => pl.classList.add('go')); S.after(300, next);
    };
    bt.forEach((b, i) => S.tap(b, () => tap(i)));
    S.onKey = e => { const i = +e.key - 1; if (!(i >= 0 && i < 6)) return false; tap(i); return true; };
    add(); add(); drawQ(); drawC();
    const end = () => {
      T.stop();
      const q = L.pdScore(served, lost, err, diff);
      S.report(served * 10 - lost * 4 - err * 2, { q, served, lost }); S.onQuit = () => q;
      const n = served === 1 ? '1 pedido' : served + ' pedidos', foi = lost ? ` ${lost === 1 ? 'Uma pessoa desistiu' : lost + ' pessoas desistiram'} da fila.` : '';
      S.finish(q, q === 2 ? { icon: '👑', title: 'Mão de fada!', text: `${n} no capricho.${foi || ' E ninguém foi embora com fome.'}`, sound: 'good' }
        : q === 1 ? { icon: '🍽️', title: 'Deu conta', text: `${n} servidos.${foi || ' A fila andou.'}`.replace('1 pedido servidos', '1 pedido servido'), sound: 'good' }
          : { icon: '🥵', title: 'A fila venceu', text: `${served ? 'Só ' + n : 'Nenhum pedido'} em meio minuto.${foi}`, sound: 'bad' });
    };
    T.run(dt => {
      if (!T.on || T.over) return;
      bar(bEl, 1 - T.t / tm);
      if (T.t >= tm) { end(); return; }
      if ((nx += dt) >= L.pdGap(T.t) - diff * 0.12 && Q.length < L.PD.cap) { nx = 0; add(); drawQ(); }
      let gone = false;
      for (let j = Q.length - 1; j >= 0; j--) {
        const c = Q[j]; if (busy && j === 0) continue;
        c.p -= dt / L.PD.pat;
        if (c.e) bar(c.e, c.p);
        if (c.p <= 0) { Q.splice(j, 1); lost++; gone = true; }
      }
      if (gone) { lEl.textContent = lost; tone(150, 0.2, 'sawtooth', 0.03); if (!Q.length) add(); drawQ(); drawC(); S.pop(T.fb, 'Desistiu da fila!', 'bad'); S.after(700, () => { T.fb.textContent = ''; }); }
      if (Q[0] && !busy) { const p = Q[0].p; fc.textContent = p > 0.6 ? Q[0].f : p > 0.3 ? '😐' : '😤'; }
    });
  });
};

// =====================================================================
// 3. PIPA — segurar puxa a linha (sobe), soltar dá linha (desce). 0..2
// =====================================================================
const KT = L.KT = { W: 320, H: 300, x: 104, time: 27, dp: 2, top: 20, bot: 246, up: -430, dn: 360, vm: 138 };
L.ktX = t => 80 * t + 0.62 * t * t;   // começa devagar e vai apertando
L.ktLevel = (diff, rnd = RND) => {
  const wires = [], rib = [], birds = [], d = clamp(num(diff), 0, 2), end = L.ktX(KT.time);
  let X = 470, i = 0, py = 130;
  while (X < end - 60) {
    const kind = i === 0 ? 'lo' : i === 1 ? 'hi' : i === 2 ? 'two' : ['lo', 'hi', 'two', 'bird', 'two'][Math.floor(rnd() * 5)], w = 105 + rnd() * 45;
    let y = 130;
    if (kind === 'lo') { const h = 150 + rnd() * 30; wires.push({ x: X, w, y: h }); y = h - 68; }
    else if (kind === 'hi') { const h = 92 + rnd() * 28; wires.push({ x: X, w, y: h }); y = h + 76; }
    else if (kind === 'two') { const m = 108 + rnd() * 50, g = 64 - d * 7; wires.push({ x: X, w, y: m - g }, { x: X, w, y: m + g }); y = m; }
    else { const h = rnd() < 0.5 ? 86 : 178; birds.push({ x: X + 230, y: h, f: rnd() * 6 }); y = h < 130 ? 190 : 78; }
    // laços: um trio no caminho seguro e um solto na travessia até ele
    rib.push({ x: X - 86, y: clamp((py + y) / 2, 40, 226) });
    for (let j = 0; j < 3; j++) rib.push({ x: X + w * (0.15 + j * 0.35), y: clamp(y + (rnd() - 0.5) * 16, 36, 230) });
    py = y; X += w + 235 - Math.min(35, i * 5) - d * 12; i++;
  }
  return { wires, rib, birds };
};
L.ktWire = (w, X) => { const t = (X - w.x) / w.w; return t < 0 || t > 1 ? null : w.y + 36 * t * (1 - t); };
L.ktStep = (k, h, dt) => {
  k.v += (h ? KT.up : KT.dn) * dt; k.v *= 1 - KT.dp * dt; k.v = clamp(k.v, -KT.vm, KT.vm); k.y += k.v * dt;
  if (k.y < KT.top) { k.y = KT.top; k.v = Math.max(0, k.v); }
  if (k.y > KT.bot) { k.y = KT.bot; k.v = Math.min(0, k.v); }
  return k;
};
L.ktHit = (k, X, lv, t) => {
  for (const w of lv.wires) { const y = L.ktWire(w, X); if (y != null && Math.abs(k.y - y) < 8) return 'fio'; }
  for (const b of lv.birds) { const bx = b.x - 46 * t * 0.5, by = b.y + Math.sin(t * 3 + b.f) * 14; if (Math.abs(bx - X) < 17 && Math.abs(by - k.y) < 14) return 'passaro'; }
  return '';
};
L.ktScore = (got, total, hits) => { const f = total ? got / total : 0; return hits >= 3 ? 0 : f >= 0.8 && hits <= 1 ? 2 : f >= 0.35 || hits === 0 ? 1 : 0; };
const drawKite = (x, a, b, r, s) => {
  x.save(); x.translate(a, b); x.rotate(r); x.scale(s || 1, s || 1);
  const P = [[0, -17], [14, 0], [0, 19], [-14, 0]], F = [TOM, SUN, TEAL, '#7c5cff'];
  for (let i = 0; i < 4; i++) { const p = P[i], n = P[(i + 1) % 4]; x.beginPath(); x.moveTo(0, 0); x.lineTo(p[0], p[1]); x.lineTo(n[0], n[1]); x.closePath(); x.fillStyle = F[i]; x.fill(); }
  x.beginPath(); P.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.closePath(); x.strokeStyle = INK; x.lineWidth = 2.5; x.lineJoin = 'round'; x.stroke();
  x.restore();
};
const RIBC = [TOM, SUN, TEAL, '#ff8fc7', '#7c5cff'];
MI.pipa = o => {
  o = Object.assign({ title: '🪁 Pipa no céu', sub: 'Pegue os laços e fuja dos fios.', who: '🧒' }, obj(o));
  const lv = L.ktLevel(o.diff), total = lv.rib.length;
  return session('pipa', { fallback: 1, max: 1500000 }, S => {
    let press = false, got = 0, hits = 0, inv = 0, sag = 10, wob = 0, pop = null, fall = [];
    const k = { y: 140, v: 0 }, trail = [];
    const T = stage(S, o, {
      hud: '<div class="m3-hud"><span>Laços <b class="m3-n">0</b></span><span>Linha <b class="m3-h">🧵🧵🧵</b></span></div><div class="m3-bar"><i class="m3-b"></i></div>',
      body: '<canvas></canvas>', tip: '👆 Segure: sobe · Solte: desce', pts: () => got, onPause: () => { press = false; }
    });
    T.st.m3 = { k, lv, T };   // estado visível para os testes
    const C = canvas(S, KT.W, KT.H), x = C.x, nEl = S.q('.m3-n'), hEl = S.q('.m3-h'), bEl = S.q('.m3-b');
    const down = e => { if (T.over) return; if (e.cancelable) e.preventDefault(); T.begin(); press = true; hold(C.c, e.pointerId); };
    S.listen(C.c, 'pointerdown', down);
    const up = () => { press = false; };
    S.listen(C.c, 'pointerup', up); S.listen(C.c, 'pointercancel', up); S.listen(C.c, 'lostpointercapture', up);
    S.onKey = e => { if (e.key !== ' ' && e.key !== 'ArrowUp' && e.key !== 'Enter') return false; T.begin(); press = true; return true; };
    S.listen(window, 'keyup', e => { if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'Enter') { press = false; if (e.key === ' ') e.preventDefault(); } });
    const end = () => {
      if (T.over) return;
      T.stop();
      const q = L.ktScore(got, total, hits);
      S.report(got, { q, hits, total }); S.onQuit = () => q;
      const n = got === 1 ? '1 laço' : got + ' laços';
      S.after(hits >= 3 ? 900 : 500, () => S.finish(q, q === 2 ? { icon: '🪁', title: 'Lá no alto!', text: `${n} na rabiola. Daqui de baixo, ela é um pontinho.`, sound: 'good' }
        : q === 1 ? { icon: '🪁', title: 'Voou bonito', text: `${n} na rabiola e ${hits ? (hits === 1 ? 'um susto' : hits + ' sustos') : 'nenhum susto'}.`, sound: 'good' }
          : { icon: '⚡', title: hits >= 3 ? 'Enroscou no fio' : 'Voo baixo', text: hits >= 3 ? 'A linha não aguentou. Pipa em fio a gente deixa lá.' : `Só ${n}. O vento estava bom, a mão nem tanto.`, sound: 'bad' }));
    };
    const draw = X0 => {
      const s = x.createLinearGradient(0, 0, 0, KT.H); s.addColorStop(0, '#6cc6f5'); s.addColorStop(0.75, '#d8f2ff'); s.addColorStop(1, '#fff1cf');
      x.fillStyle = s; x.fillRect(0, 0, KT.W, KT.H);
      emo(x, '☀️', 284, 30, 32);
      x.fillStyle = 'rgba(255,255,255,.85)';
      for (let i = 0; i < 4; i++) { const cx = 360 - ((X0 * 0.22 + i * 127) % 440), cy = 34 + (i * 41) % 90; x.beginPath(); x.arc(cx, cy, 13, 0, 7); x.arc(cx + 16, cy - 6, 16, 0, 7); x.arc(cx + 34, cy, 12, 0, 7); x.fill(); }
      // casario
      const HC = ['#ff9f7a', '#ffd36b', '#8fd6cf', '#c9b3ff', '#f7a8c0', '#a9d98b'];
      const off = (X0 * 0.55) % 312, base = Math.floor(X0 * 0.55 / 312) * 6;
      for (let i = 0; i < 13; i++) {
        const n = (i + base) % 6, hx = i * 52 - off, hh = 26 + ((i + base) * 37 % 24);
        box(x, hx, KT.H - hh, 50, hh + 6, 2, HC[n], INK, 2);
        x.fillStyle = '#5a5470'; x.fillRect(hx + 9, KT.H - hh + 9, 9, 10); x.fillRect(hx + 30, KT.H - hh + 9, 9, 10);
        if (n % 3 === 0) { box(x, hx + 14, KT.H - hh - 11, 20, 11, 3, '#3f8fd9', INK, 2); }
      }
      // fios: postes claros atrás, fio grosso na frente
      for (const w of lv.wires) {
        const a = w.x - X0 + KT.x; if (a > KT.W + 20 || a + w.w < -20) continue;
        x.globalAlpha = 0.42; x.fillStyle = '#8c7460'; x.strokeStyle = INK; x.lineWidth = 1;
        for (const p of [a, a + w.w]) { x.fillRect(p - 3, w.y - 12, 6, KT.H - w.y); x.strokeRect(p - 3, w.y - 12, 6, KT.H - w.y); x.fillRect(p - 11, w.y - 7, 22, 4); }
        x.globalAlpha = 1; x.strokeStyle = INK; x.lineWidth = 3.5;
        for (const d of [-2, 4]) { x.beginPath(); x.moveTo(a, w.y + d); x.quadraticCurveTo(a + w.w / 2, w.y + 18 + d, a + w.w, w.y + d); x.stroke(); }
        emo(x, '⚡', a + w.w / 2, w.y + 9, 17);
      }
      for (const r of lv.rib) { if (r.g) continue; const a = r.x - X0 + KT.x; if (a > -20 && a < KT.W + 20) emo(x, '🎀', a, r.y + (calm() ? 0 : Math.sin(T.t * 4 + r.x) * 2.5), 23); }
      for (const p of lv.birds) { const a = p.x - 23 * T.t - X0 + KT.x; if (a > -20 && a < KT.W + 20) emo(x, '🐦', a, p.y + Math.sin(T.t * 3 + p.f) * 14, 25); }
      // laje, criança e linha
      box(x, -6, KT.H - 34, 58, 44, 3, '#d98b5f', INK, 2.5); emo(x, o.who, 24, KT.H - 48, 29);
      x.strokeStyle = '#fff'; x.lineWidth = 2; x.beginPath(); x.moveTo(35, KT.H - 52); x.quadraticCurveTo((35 + KT.x) / 2 + 8, (KT.H - 52 + k.y) / 2 + sag, KT.x, k.y + 4); x.stroke();
      // rabiola: cresce com os laços
      const n = Math.min(16, 3 + got);
      let lx = KT.x, ly = k.y + 17; x.lineWidth = 2;
      for (let i = 0; i < n; i++) {
        const tr = trail[Math.min(trail.length - 1, 3 + i * 3)], tx = KT.x - 5 - i * 6.2, ty = (tr == null ? k.y : tr) + 21 + i * 1.2;
        x.strokeStyle = 'rgba(30,27,46,.7)'; x.beginPath(); x.moveTo(lx, ly); x.lineTo(tx, ty); x.stroke();
        x.fillStyle = RIBC[i % 5]; x.beginPath(); x.moveTo(tx, ty); x.lineTo(tx - 5, ty - 5); x.lineTo(tx - 5, ty + 5); x.closePath(); x.fill(); x.beginPath(); x.moveTo(tx, ty); x.lineTo(tx + 5, ty - 5); x.lineTo(tx + 5, ty + 5); x.closePath(); x.fill();
        lx = tx; ly = ty;
      }
      for (const f of fall) emo(x, '🎀', f.x, f.y, 18);
      if (!(inv > 0 && Math.floor(inv * 9) % 2)) drawKite(x, KT.x, k.y, clamp(k.v / 330, -0.5, 0.5) + 0.25 + Math.sin(wob) * 0.05, 1.12);
      if (pop) txt(x, pop.t, 150, pop.y - pop.a * 20, 22, pop.c || '#fff');
    };
    draw(0);
    T.run(dt => {
      wob += dt * 7;
      if (pop && (pop.a += dt * 1.5) > 1) pop = null;
      fall.forEach(f => { f.v += 420 * dt; f.y += f.v * dt; f.x -= 60 * dt; }); if (fall.length) fall = fall.filter(f => f.y < KT.H + 20);
      if (!T.on) { k.y = 140 + (calm() ? 0 : Math.sin(wob * 0.35) * 14); trail.unshift(k.y); if (trail.length > 60) trail.pop(); draw(0); return; }
      const X = L.ktX(T.t);
      if (T.over) { if (hits >= 3) { k.y = Math.min(KT.H + 40, k.y + 130 * dt); } trail.unshift(k.y); if (trail.length > 60) trail.pop(); draw(X); return; }
      bar(bEl, 1 - T.t / KT.time);
      L.ktStep(k, press, dt); sag += ((press ? 2 : 34) - sag) * Math.min(1, dt * 6);
      trail.unshift(k.y); if (trail.length > 60) trail.pop();
      inv = Math.max(0, inv - dt);
      for (const r of lv.rib) if (!r.g && Math.abs(r.x - X) < 24 && Math.abs(r.y - k.y) < 30) { r.g = 1; got++; nEl.textContent = got; tone(520 + (got % 8) * 60, 0.09, 'sine', 0.05); vib(8); }
      if (!inv) {
        const h = L.ktHit(k, X, lv, T.t);
        if (h) {
          hits++; inv = 1.4; hEl.textContent = '🧵'.repeat(Math.max(0, 3 - hits)) || '✂️';
          const lose = Math.min(2, got); got -= lose; nEl.textContent = got; for (let i = 0; i < lose; i++) fall.push({ x: KT.x - 10 - i * 12, y: k.y + 20, v: -60 });
          pop = { t: h === 'fio' ? 'Zzzt!' : 'Piu!', y: k.y - 8, a: 0, c: '#fff' };
          tone(90, 0.25, 'sawtooth', 0.05); vib([40, 30, 40]); T.shake();
          if (hits >= 3) { end(); return; }
        }
      }
      if (T.t >= KT.time) { end(); draw(X); return; }
      draw(X);
    });
  });
};

// =====================================================================
// 4. MUDANÇA — encaixar a casa inteira no caminhão. 0..2
// =====================================================================
const TR = L.TR = { w: 4, h: 5, time: 45 };
// peças: células [coluna, linha]; g = nome com artigo (para dizer o que ficou para trás)
L.PCS = [
  { k: 'cama', g: 'a cama', i: '🛏️', c: '#8fc7ff', w: 2, h: 3 }, { k: 'mesa', g: 'a mesa da sala', i: '🍽️', c: '#e0a870', w: 2, h: 2 }, { k: 'maq', g: 'a máquina de lavar', i: '🧺', c: '#d9e4ee', w: 2, h: 2 },
  { k: 'sofa', g: 'o sofá', i: '🛋️', c: '#ff9f7a', w: 3, h: 1 }, { k: 'arm', g: 'o armário', i: '🚪', c: '#c98b5a', w: 1, h: 3 }, { k: 'canto', g: 'o sofá de canto', i: '🛋️', c: '#b7a2ff', s: [[0, 0], [0, 1], [1, 1]] },
  { k: 'estante', g: 'a estante', i: '📚', c: '#d9a45b', s: [[0, 0], [1, 0], [0, 1]] }, { k: 'gela', g: 'a geladeira', i: '🧊', c: '#cfeef5', w: 1, h: 2 }, { k: 'viol', g: 'o violão', i: '🎸', c: '#ffc27a', w: 1, h: 2 },
  { k: 'tv', g: 'a TV', i: '📺', c: '#a9a4c4', w: 2, h: 1 }, { k: 'bike', g: 'a bicicleta', i: '🚲', c: '#8fd6cf', w: 2, h: 1 }, { k: 'cx', g: 'a caixa de cabos misteriosos', i: '📦', c: '#dcb27c', w: 1, h: 1 },
  { k: 'cacto', g: 'o cacto', i: '🌵', c: '#bfe3a0', w: 1, h: 1 }, { k: 'cad', g: 'a cadeira', i: '🪑', c: '#f2c078', w: 1, h: 1 }, { k: 'urso', g: 'o urso de pelúcia', i: '🧸', c: '#f7c6a3', w: 1, h: 1 }
].map(p => { const s = p.s || []; if (!p.s) for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) s.push([x, y]); return Object.assign({}, p, { s, w: Math.max(...s.map(c => c[0])) + 1, h: Math.max(...s.map(c => c[1])) + 1 }); });
L.trFits = (G, p, x, y, me) => p.s.every(([a, b]) => { const X = x + a, Y = y + b; return X >= 0 && Y >= 0 && X < TR.w && Y < TR.h && (G[Y][X] == null || G[Y][X] === me); });
L.trGrid = () => Array.from({ length: TR.h }, () => Array(TR.w).fill(null));
// sorteia um caminhão que comprovadamente fecha: preenche a grade e entrega as peças embaralhadas
L.trLevel = (diff, rnd = RND) => {
  const sh = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  for (let t = 0; t < 2000; t++) {
    const G = L.trGrid(), use = [], big = sh(L.PCS.filter(p => p.s.length >= 4))[0];
    const pool = sh(L.PCS.filter(p => p.s.length > 1 && p.s.length < 4)), small = sh(L.PCS.filter(p => p.s.length === 1));
    const put = (p, a, b) => { const n = use.length; p.s.forEach(c => { G[b + c[1]][a + c[0]] = n; }); use.push(Object.assign({}, p, { sol: [a, b] })); };
    let slack = 0, ones = 0;
    // a peça grande entra em lugar sorteado; o resto preenche em volta
    put(big, Math.floor(rnd() * (TR.w - big.w + 1)), Math.floor(rnd() * (TR.h - big.h + 1)));
    for (let y = 0; y < TR.h; y++) for (let x = 0; x < TR.w; x++) {
      if (G[y][x] != null) continue;
      const m = p => { const c0 = p.s.reduce((a, c) => (c[1] < a[1] || (c[1] === a[1] && c[0] < a[0]) ? c : a)); return [x - c0[0], y - c0[1]]; };
      const j = rnd() < 0.16 && ones < 2 ? -1 : pool.findIndex(p => { const [a, b] = m(p); return L.trFits(G, p, a, b); });
      if (j >= 0) { const p = pool.splice(j, 1)[0]; put(p, ...m(p)); }
      else if (ones < 2 && small.length) { put(small.pop(), x, y); ones++; }
      else { slack++; G[y][x] = -1; }
    }
    if (use.length === (diff > 0 ? 8 : 7) && slack === (diff > 0 ? 0 : 1)) return sh(use);
  }
  return [];
};
L.trScore = (placed, all) => {
  const cells = a => a.reduce((s, p) => s + p.s.length, 0), n = all.length - placed.length, left = cells(all) - cells(placed);
  return !all.length || n === 0 ? 2 : n <= 2 && left <= 5 ? 1 : 0;
};
L.listE = (a, max = 3) => (a.length > max + 1 ? `${a.slice(0, max).join(', ')} e mais ${a.length - max} coisas` : a.length <= 1 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1]);
MI.mudanca = o => {
  o = Object.assign({ title: '🚚 Mudança', sub: 'Encaixe tudo no caminhão. É uma viagem só.' }, obj(o));
  const all = L.trLevel(num(o.diff)), tm = clamp(num(o.time) || TR.time, 20, 120);
  if (!all.length) return Promise.resolve(1);
  return session('mudanca', { fallback: 1, max: 1500000 }, S => {
    const G = L.trGrid(), NW = TR.w, NH = TR.h;
    let g = null, ghost = [];
    const inside = () => P.filter(p => p.at), left = () => P.filter(p => !p.at).map(p => p.g);
    const T = stage(S, o, {
      hud: '<div class="m3-hud"><span>No caminhão <b class="m3-n">0 de ' + all.length + '</b></span><span>⏱️ <b class="m3-t">' + tm + ' s</b></span></div><div class="m3-bar"><i class="m3-b"></i></div>',
      cls: 'm3-mv', tip: '👆 Arraste para o caminhão', body: '<div class="m3-cab"></div><div class="m3-tr"></div>', foot: '<button class="btn dark big m2-big m3-go" type="button">🚚 Partir assim mesmo</button>',
      pts: () => inside().length * 5
    });
    const st = T.st, d = doc(), W = st.clientWidth || 311, c = Math.floor(Math.min(50, (W - 40) / NW, Math.max(28, ((window.innerHeight || 780) - 460) / NH))), tx = Math.round((W - c * NW) / 2), ty = 34;
    const sw = Math.floor((W - 8 * 3) / 4), shh = 62, y0 = ty + c * NH + 20;
    st.style.height = y0 + shh * 2 + 8 + 'px';
    const cab = S.q('.m3-cab'), tr = S.q('.m3-tr'), nEl = S.q('.m3-n'), tEl = S.q('.m3-t'), bEl = S.q('.m3-b'), go = S.q('.m3-go');
    Object.assign(cab.style, { left: tx + 14 + 'px', width: c * NW - 28 + 'px', top: '0px', height: '36px' });
    Object.assign(tr.style, { left: tx - 4 + 'px', top: ty - 4 + 'px', width: c * NW + 8 + 'px', height: c * NH + 8 + 'px', backgroundImage: 'linear-gradient(rgba(30,27,46,.13) 2px,transparent 2px),linear-gradient(90deg,rgba(30,27,46,.13) 2px,transparent 2px)', backgroundSize: `${c}px ${c}px`, backgroundPosition: '-1px -1px' });
    const P = all.map((p, i) => {
      const e = d.createElement('div'), sl = d.createElement('div'), sx = (i % 4) * (sw + 8), sy = y0 + Math.floor(i / 4) * (shh + 8), k = Math.min(0.62, (sw - 12) / (p.w * c), (shh - 10) / (p.h * c));
      sl.className = 'm3-slot'; Object.assign(sl.style, { left: sx + 'px', top: sy + 'px', width: sw + 'px', height: shh + 'px' }); st.appendChild(sl);
      const has = (a, b) => p.s.some(q => q[0] === a && q[1] === b);
      e.className = 'm3-pc'; e.style.width = p.w * c + 'px'; e.style.height = p.h * c + 'px';
      // cada célula perde a borda onde encosta em outra da mesma peça, e a peça vira uma forma só
      const full = p.s.length === p.w * p.h;
      // riscos nas casas: na calçada as peças ficam em escalas diferentes, e é por eles que se conta o tamanho
      const ln = (n, h) => (n > 1 ? Array.from({ length: n - 1 }, (_, j) => `linear-gradient(rgba(30,27,46,.2),rgba(30,27,46,.2)) ${h ? `0 ${(j + 1) * c - 5}px/100% 2px` : `${(j + 1) * c - 5}px 0/2px 100%`} no-repeat,`).join('') : '');
      e.innerHTML = full ? `<i style="inset:1px;background:${ln(p.w)}${ln(p.h, 1)}${p.c}"></i>`
        : p.s.map(([a, b]) => { const n = [has(a, b - 1), has(a + 1, b), has(a, b + 1), has(a - 1, b)]; return `<i style="left:${a * c + (n[3] ? -1 : 1)}px;top:${b * c + (n[0] ? -1 : 1)}px;width:${c - (n[3] ? 0 : 1) - (n[1] ? -1 : 1)}px;height:${c - (n[0] ? 0 : 1) - (n[2] ? -1 : 1)}px;background:${p.c};border-width:${n.map(v => (v ? 0 : 3) + 'px').join(' ')};${n[2] ? 'box-shadow:inset 0 -2px rgba(30,27,46,.2);' : n[1] ? 'box-shadow:inset -2px 0 rgba(30,27,46,.2);' : ''}border-radius:${n[0] || n[3] ? 0 : 8}px ${n[0] || n[1] ? 0 : 8}px ${n[2] || n[1] ? 0 : 8}px ${n[2] || n[3] ? 0 : 8}px"></i>`; }).join('');
      const m = full ? [p.w / 2, p.h / 2] : [p.s[p.k === 'canto' ? 1 : 0][0] + 0.5, p.s[p.k === 'canto' ? 1 : 0][1] + 0.5], fs = Math.round(c * (Math.min(p.w, p.h) > 1 && full ? 1.15 : 0.66));
      e.innerHTML += `<span style="left:${m[0] * c - c}px;top:${m[1] * c - c}px;width:${2 * c}px;height:${2 * c}px;font-size:${fs}px">${p.i}</span>`;
      st.appendChild(e);
      const r = Object.assign({}, p, { e, sl, i, at: null, k, hx: sx + (sw - p.w * c * k) / 2, hy: sy + (shh - p.h * c * k) / 2 });
      return r;
    });
    const put = (p, x, y, s) => { p.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${s})`; };
    const home = p => { p.at = null; put(p, p.hx, p.hy, p.k); };
    const mark = (p, v) => { for (let y = 0; y < NH; y++) for (let x = 0; x < NW; x++) if (G[y][x] === p.i) G[y][x] = null; if (v) p.s.forEach(([a, b]) => { G[v[1] + b][v[0] + a] = p.i; }); };
    P.forEach(home);
    st.m3 = { P, c, tx, ty, T };
    const wipe = () => { ghost.forEach(e => e.remove()); ghost = []; };
    // melhor encaixe perto de onde a peça está: tolera quase uma casa de erro
    const best = p => {
      const fx = (g.x - tx) / c, fy = (g.y - ty) / c; let b = null, bd = 0.85;
      for (let y = Math.floor(fy); y <= Math.floor(fy) + 1; y++) for (let x = Math.floor(fx); x <= Math.floor(fx) + 1; x++) { const dd = Math.hypot(x - fx, y - fy); if (dd < bd && L.trFits(G, p, x, y)) { bd = dd; b = [x, y]; } }
      return b;
    };
    const move = e => {
      const r = st.getBoundingClientRect(); g.x = e.clientX - r.left - g.dx; g.y = e.clientY - r.top - g.dy;
      put(g.p, g.x, g.y, 1);
      const b = best(g.p), key = b ? b.join() : '';
      if (key !== g.key) {
        g.key = key; g.b = b; wipe();
        if (b) { tone(620, 0.03, 'sine', 0.02); g.p.s.forEach(([a, h]) => { const q = d.createElement('div'); q.className = 'm3-gh'; Object.assign(q.style, { left: tx + (b[0] + a) * c + 2 + 'px', top: ty + (b[1] + h) * c + 2 + 'px', width: c - 4 + 'px', height: c - 4 + 'px' }); st.appendChild(q); ghost.push(q); }); }
      }
    };
    const grab = (p, e) => {
      if (g || T.over || T.paused) return;
      if (e.cancelable) e.preventDefault();
      T.begin(); go.classList.add('on'); mark(p, null); p.at = null;
      // a peça sobe um pouco acima do dedo, para ele não tapar o encaixe
      const lift = e.pointerType === 'mouse' ? 0 : 34;
      g = { p, id: e.pointerId, dx: p.w * c / 2, dy: p.h * c / 2 + lift, key: null, b: null, x: 0, y: 0 };
      p.e.classList.add('dr'); hold(st, e.pointerId); sfx('tap'); vib(8); move(e); hud();
    };
    const hud = () => { nEl.textContent = `${inside().length} de ${P.length}`; };
    const drop = e => {
      if (!g || g.id !== e.pointerId) return;
      const p = g.p, b = e.type === 'pointercancel' ? null : g.b, y = g.y;
      p.e.classList.remove('dr'); wipe(); g = null;
      if (b) { p.at = b; mark(p, b); put(p, tx + b[0] * c, ty + b[1] * c, 1); tone(200, 0.09, 'square', 0.04); vib(14); hud(); if (inside().length === P.length) end(); }
      else { home(p); if (y < ty + c * (NH - 0.5)) tone(140, 0.1, 'sawtooth', 0.02); }
    };
    P.forEach(p => { S.listen(p.e, 'pointerdown', e => grab(p, e)); S.listen(p.sl, 'pointerdown', e => { if (!p.at) grab(p, e); }); });
    S.listen(st, 'pointermove', e => { if (g && g.id === e.pointerId) move(e); });
    S.listen(st, 'pointerup', drop); S.listen(st, 'pointercancel', drop);
    const end = () => {
      if (T.over) return;
      if (g) { wipe(); g.p.e.classList.remove('dr'); home(g.p); g = null; }
      T.stop();
      const inn = inside(), q = L.trScore(inn, P), lf = left(), secs = Math.max(0, tm - T.t);
      S.report(inn.length * 10 + (lf.length ? 0 : secs), { q, left: lf }); S.onQuit = () => q;
      go.style.visibility = 'hidden';
      P.forEach(p => { p.sl.style.visibility = 'hidden'; if (!p.at) p.e.style.opacity = 0.35; });
      S.after(250, () => { tone(130, 0.5, 'sawtooth', 0.03); st.classList.add('go'); });
      const f = L.listE(lf);
      S.after(calm() ? 500 : 950, () => S.finish(q, q === 2 ? { icon: '🚚', title: 'Coube tudo!', text: 'Nem o motorista acreditou.', sound: 'good' }
        : q === 1 ? { icon: '🚚', title: 'Quase tudo', text: `Ficou na calçada: ${f}.`, sound: 'good' }
          : { icon: '📦', title: 'Metade ficou', text: `Na calçada: ${f}.`, sound: 'bad' }));
    };
    go.onclick = S.guard(() => { if (T.over || T.paused) return; sfx('tap'); end(); });
    T.run(() => {
      if (!T.on || T.over) return;
      const l = tm - T.t; tEl.textContent = Math.ceil(Math.max(0, l)) + ' s'; bar(bEl, l / tm);
      if (l <= 0) end();
    });
  });
};

// =====================================================================
// 5. CAÇA-GOLPE — separar mensagem falsa de verdadeira. 0..2
// =====================================================================
// g: 1 = golpe; w: a pista; c: condição para aparecer
L.MSG = [
  { g: 1, i: '🏦', n: 'Banco (número novo)', t: 'Sua conta foi BLOQUEADA. Confirme a senha em até 10 minutos.', w: 'Banco nenhum pede senha.' },
  { g: 1, i: '👤', n: 'Número desconhecido', t: 'Oi, troquei de celular. Faz um Pix de 980 pra mim? Depois explico.', w: 'Número novo pedindo Pix: ligue para o antigo.' },
  { g: 1, i: '🎁', n: 'Promoção Oficial', t: 'PARABÉNS! Você ganhou uma geladeira. Pague só o frete.', w: 'Prêmio de sorteio em que você nem entrou.' },
  { g: 1, i: '💼', n: 'Vagas Já', t: 'Ganhe R$ 900 por dia curtindo vídeos. Taxa de inscrição: R$ 60.', w: 'Emprego que cobra para contratar.' },
  { g: 1, i: '🛠️', n: 'Suporte do Celular', t: 'Achamos 47 vírus no seu aparelho. Instale nosso aplicativo agora.', w: 'Ninguém examina o seu celular de longe.' },
  { g: 1, i: '📈', n: 'Rei dos Investimentos', t: 'Dobro o seu dinheiro em 24 horas. Restam 2 vagas!', w: 'Lucro garantido e com pressa não existe.' },
  { g: 1, i: '📦', n: 'Entrega Retida', t: 'Seu pacote está preso. Pague R$ 12,37 neste link para liberar.', w: 'Taxa surpresa por link é golpe clássico.' },
  { g: 1, i: '💳', n: 'Central do Cartão', t: 'Compra de R$ 4.890 aprovada! Não foi você? Ligue e digite a senha.', w: 'O susto serve para você ligar para eles.' },
  { g: 1, i: '🪖', n: 'Capitão Smith', t: 'Me apaixonei pela sua foto. Mande R$ 2 mil para eu ir te ver.', w: 'Amor de internet que já chega cobrando.' },
  { g: 1, i: '⚖️', n: 'Escritório de Heranças', t: 'Um parente distante te deixou 4 milhões. Adiante só o cartório.', w: 'Herança não cobra entrada.' },
  { g: 1, i: '🔢', n: 'Alguém', t: 'Mandei um código de 6 números para você sem querer. Me passa?', w: 'O código é a chave da sua conta.' },
  { g: 1, i: '🏍️', n: 'Segurança do Banco', t: 'Seu cartão foi clonado. Um motoboy vai buscar aí. Deixe a senha anotada.', w: 'Banco não manda buscar cartão em casa.' },
  { g: 1, i: '🚗', n: 'Leilão Oficial', t: 'Carro zero por R$ 9 mil, só hoje! Pix direto para o gerente.', w: 'Barato demais, com pressa e Pix para pessoa.' },
  { g: 1, i: '🏖️', n: 'Dona da Casa de Praia', t: 'Metade do preço! Muita procura: deposite antes de visitar.', w: 'Nunca pague o sinal sem conhecer o lugar.' },
  { g: 1, i: '🎤', n: 'Fã-clube', t: 'Seu cantor favorito quer falar com você. Compre um cartão-presente.', w: 'Famoso não cobra em cartão-presente.' },
  { g: 1, i: '🔥', n: 'Loja Queima Total', t: 'Tênis de R$ 600 por R$ 59. Só aceitamos Pix e não fazemos troca.', w: 'Só Pix, sem troca e barato demais.' },
  { g: 1, i: '⚡', n: 'Companhia de Luz', t: 'Fatura em atraso. Evite o corte hoje: use este novo código de pagamento.', w: 'Boleto se confere no site da empresa, não na mensagem.' },
  { g: 1, i: '🧾', n: 'Restituição do Leão', t: 'Você tem R$ 1.842 a receber. Informe os dados do cartão para liberar.', w: 'Para receber, ninguém precisa do seu cartão.' },
  { g: 1, i: '🚓', n: 'Multa Digital', t: 'Pague em 1 hora com 80% de desconto e evite perder a carteira.', w: 'Multa tem prazo de semanas, não de uma hora.' },
  { g: 1, i: '🏠', n: 'Corretor (novo contato)', t: 'Oi! O aluguel deste mês é em outra conta, tá? Segue a chave nova.', w: 'Conta trocada por mensagem: ligue para confirmar.' },
  { g: 1, i: '🐶', n: 'Achei seu cachorro', t: 'Vi o anúncio. Estou com ele! Mande o valor da gasolina e eu levo aí.', w: 'Peça uma foto antes. Ela nunca chega.' },
  { g: 1, i: '🗳️', n: 'Pesquisa Rápida', t: 'Responda 3 perguntas e ganhe um vale. Depois, confirme o código que chegar.', w: 'A pesquisa era só para pegar o código.' },
  { g: 1, i: '🙏', n: 'Campanha do Bem', t: 'Ajude o menino Davi. A conta está no nome de outra pessoa, mas é dele.', w: 'História triste com conta de desconhecido: confira antes.' },
  { g: 0, i: '⚡', n: 'Eletricista', t: 'O conserto ficou em R$ 180, como combinado. Pode pagar quando eu terminar.', w: 'Preço combinado e pago depois do serviço.' },
  { g: 0, i: '🏦', n: 'Seu gerente', t: 'Seu cartão novo chegou. Retire na agência, com documento.', w: 'Tudo na agência, sem senha por mensagem.' },
  { g: 0, i: '🎟️', n: 'Bilheteria', t: 'O show foi adiado para o dia 20. Seu ingresso continua valendo.', w: 'Não pediu nada. Só estragou o seu sábado.' },
  { g: 0, i: '👵', n: 'Tia Célia', t: 'Bom dia!!! 🌹🌹🌹 Que a sua quarta seja abençoada.', w: 'Era só um bom dia. Com três rosas.' },
  { g: 0, i: '🔧', n: 'Oficina', t: 'O carro está pronto. Era só a vela. Guardamos a peça velha para você ver.', w: 'Oficina que mostra a peça velha é joia rara.' },
  { g: 0, i: '🗳️', n: 'Cartório Eleitoral', t: 'Seu local de votação mudou de sala. Confira no site oficial.', w: 'Mandou conferir no site oficial, sem link.' },
  { g: 0, i: '💇', n: 'Salão', t: 'Abriu um horário amanhã às 10h. Quer?', w: 'Era só um horário vago. Você precisava.' },
  { g: 0, i: '🔢', n: 'Código de acesso', t: 'Seu código é 402913. Não passe para ninguém.', w: 'Foi você que pediu o código. E ele avisa para não passar.' },
  { g: 0, i: '🦷', n: 'Dentista', t: 'Sua consulta é quinta, às 14h. Responda SIM para confirmar.', w: 'Era só o dentista. Lá se foi a consulta.' },
  { g: 0, i: '🚰', n: 'Aviso do bairro', t: 'Amanhã falta água das 8h às 12h. Encham os baldes.', w: 'Ninguém te pediu nada. Vai faltar banho.' },
  { g: 0, i: '🏦', n: 'Aplicativo do banco', t: 'Sua fatura fechou. Veja o valor aqui no aplicativo.', w: 'Aviso dentro do próprio aplicativo, sem link.' },
  { g: 0, i: '💊', n: 'Farmácia da esquina', t: 'Seu remédio chegou. É só passar no balcão.', w: 'Não pediu dinheiro nem dado nenhum.' },
  { g: 0, i: '👨‍👩‍👧', n: 'Grupo da família', t: 'Domingo tem almoço. Quem vier, traga cadeira.', w: 'Era almoço. De graça.' },
  { g: 0, i: '👔', n: 'Chefe', t: 'A reunião das 9h passou para as 10h. Vai ter bolo.', w: 'Era verdade, até o bolo.', c: G => !!(G && G.job) },
  { g: 0, i: '👩', n: 'Vizinha do 12', t: 'Seu portão ficou aberto. Fechei para você.', w: 'Era só gentileza.' },
  { g: 0, i: '📚', n: 'Biblioteca', t: 'O livro que você pegou vence na sexta. Renove no balcão.', w: 'Biblioteca não dá golpe. Dá multa.' },
  { g: 0, i: '💉', n: 'Posto de saúde', t: 'Vacinação até sábado, de graça. Traga um documento.', w: 'De graça, presencial e no posto.' },
  { g: 0, i: '🧥', n: 'Primo Beto', t: 'Você esqueceu a blusa aqui. Vou usar até você vir buscar.', w: 'Era o primo. A blusa já era.' },
  { g: 0, i: '🗑️', n: 'Condomínio', t: 'A coleta de lixo muda para terça a partir desta semana.', w: 'Aviso chato quase sempre é verdade.' },
  { g: 0, i: '🥖', n: 'Padaria', t: 'Sua encomenda está pronta. Pagamento na retirada.', w: 'Paga na hora, vendo o bolo.' },
  { g: 0, i: '📦', n: 'Entregador', t: 'Cheguei com o seu pacote. Estou no portão, de colete azul.', w: 'Ele estava mesmo no portão.' },
  { g: 0, i: '🏫', n: 'Curso de violão', t: 'O professor está gripado. A aula de hoje fica para sexta.', w: 'Sem link, sem taxa, com gripe.' }
];
L.GP = { n: 8, time: 48 };
// metade de cada lado, com folga de um, para não dar para adivinhar contando
L.gpDeck = (G, rnd = RND) => {
  const sh = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const k = 3 + Math.floor(rnd() * 3), ok = L.MSG.filter(m => !m.c || m.c(G)), out = sh(sh(ok.filter(m => m.g)).slice(0, k).concat(sh(ok.filter(m => !m.g)).slice(0, L.GP.n - k)));
  return out;
};
L.gpScore = (right, n) => (right >= n - 1 ? 2 : right >= n - 3 ? 1 : 0);
MI.golpe = o => {
  o = Object.assign({ title: '🕵️ Caça-golpe', sub: 'É golpe ou é de verdade?' }, obj(o));
  const deck = L.gpDeck(B.G), n = deck.length, tm = L.GP.time;
  return session('golpe', { fallback: 1, max: 1500000 }, S => {
    let i = 0, right = 0, fell = 0, threw = 0, g = null, lock = false;
    const T = stage(S, o, {
      hud: '<div class="m3-bar"><i class="m3-b"></i></div>', cls: 'm3-gp', body: `<div class="m3-dots">${'<i></i>'.repeat(n)}</div>`,
      foot: '<div class="m3-gb"><button class="btn m3-g1" type="button" style="background:var(--tom-d);color:#fff">👈 É golpe</button><button class="btn good m3-g0" type="button">De verdade 👉</button></div>',
      pts: () => right
    });
    const st = T.st, d = doc(), bEl = S.q('.m3-b'), dots = S.qa('.m3-dots i');
    let card = null, back = null;
    const html = m => `<em class="l">GOLPE</em><em class="r">VERDADE</em><b><span>${m.i}</span>${esc(m.n)}</b><p>${esc(m.t)}</p>`;
    const mk = (m, c) => { const e = d.createElement('div'); e.className = 'm3-ms ' + c; e.innerHTML = html(m); st.insertBefore(e, S.q('.m2-fb')); return e; };
    const tilt = dx => { card.style.transform = `translateX(${dx}px) rotate(${dx / 22}deg)`; const a = clamp(Math.abs(dx) / 80, 0, 1); card.querySelector('.l').style.opacity = dx < 0 ? a : 0; card.querySelector('.r').style.opacity = dx > 0 ? a : 0; };
    const deal = () => {
      if (back) back.remove(); if (card) card.remove(); card = back = null;
      if (i + 1 < n) back = mk({ i: '', n: '', t: '' }, 'bk');
      card = mk(deck[i], ''); lock = false;
      S.listen(card, 'pointerdown', e => { if (lock || g || T.paused) return; if (e.cancelable) e.preventDefault(); g = { id: e.pointerId, x: e.clientX }; hold(card, e.pointerId); card.classList.remove('sn'); T.begin(); });
      S.listen(card, 'pointermove', e => { if (g && g.id === e.pointerId) tilt(e.clientX - g.x); });
      const up = e => { if (!g || g.id !== e.pointerId) return; const dx = e.clientX - g.x; g = null; if (e.type === 'pointerup' && Math.abs(dx) > 62) answer(dx < 0 ? 1 : 0); else { card.classList.add('sn'); tilt(0); } };
      S.listen(card, 'pointerup', up); S.listen(card, 'pointercancel', up);
    };
    const answer = v => {
      if (lock || T.over || T.paused) return;
      T.begin(); lock = true;
      const m = deck[i], ok = m.g === v;
      dots[i].className = ok ? 'a' : 'b';
      if (ok) {
        right++; sfx('pop'); vib(10); card.classList.add('fly'); tilt(v ? -420 : 420); card.style.opacity = 0;
        S.after(230, step);
      } else {
        // errou: a mensagem volta e mostra a pista que passou batida (o relógio espera)
        if (m.g) fell++; else threw++;
        tone(150, 0.22, 'sawtooth', 0.04); vib(50); card.classList.add('sn', 'er'); tilt(0);
        card.innerHTML = `<b><span>${m.i}</span>${m.g ? 'Era golpe!' : 'Era de verdade!'}</b><p>${esc(m.t)}</p><p>${esc(m.w)}</p>`;
        T.hold = true; let done = false;
        const nx = S.guard(() => { if (done) return; done = true; T.hold = false; step(); });
        S.after(2600, nx); S.after(500, () => S.listen(card, 'pointerdown', nx));
      }
    };
    const step = () => { i++; if (i >= n) end(); else deal(); };
    const end = () => {
      if (T.over) return;
      T.stop();
      const q = L.gpScore(right, n);
      S.report(right, { q, fell, threw, n }); S.onQuit = () => q;
      const er = fell && threw ? `${fell === 1 ? 'Um golpe passou' : fell + ' golpes passaram'} e ${threw === 1 ? 'uma mensagem boa foi' : threw + ' mensagens boas foram'} para o lixo.` : fell ? `${fell === 1 ? 'Um golpe passou' : fell + ' golpes passaram'}.` : threw ? `${threw === 1 ? 'Uma mensagem boa foi' : threw + ' mensagens boas foram'} para o lixo.` : '';
      S.finish(q, q === 2 ? { icon: '🕵️', title: right === n ? 'Faro perfeito!' : 'Faro fino!', text: right === n ? `${n} de ${n}. Golpista nenhum almoça às suas custas.` : er, sound: 'good' }
        : q === 1 ? { icon: '🔎', title: `${right} de ${n}`, text: er || 'O tempo acabou antes das mensagens.', sound: 'good' }
          : { icon: '🎣', title: `Só ${right} de ${n}`, text: er || 'O tempo acabou antes das mensagens.', sound: 'bad' });
    };
    S.q('.m3-g1').onclick = S.guard(() => answer(1)); S.q('.m3-g0').onclick = S.guard(() => answer(0));
    S.onKey = e => { if (e.key === 'ArrowLeft') { answer(1); return true; } if (e.key === 'ArrowRight') { answer(0); return true; } return false; };
    deal();
    T.run(dt => { if (!T.on || T.over) return; if (T.hold) { T.t -= dt; return; } bar(bEl, 1 - T.t / tm); if (T.t >= tm) end(); });
  });
};

// =====================================================================
// NA VIDA — cada minijogo ligado a uma atividade que já existia. Regra: pulou = o resultado de sempre (o sorteio antigo)
// =====================================================================
const UI = () => B.ui;
const S = B.sys = B.sys || {};
const fp = (k, a) => (B.freshPick ? B.freshPick('m3_' + k, a) : a[Math.floor(RND() * a.length)]);
const R$ = v => B.fmt(v);
const st3 = G => (G.m3 = G.m3 && typeof G.m3 === 'object' ? G.m3 : {});
const livre = G => !!G && !!G.me && !G.dead && !G.prison && !(B.away && B.away());
const seu = p => `${B.gp(p, 'seu', 'sua')} ${B.relName(p).toLowerCase()}`;
const Cap = t => t.charAt(0).toUpperCase() + t.slice(1);
const NOVO = { baliza: 1, pedidos: 1, pipa: 1, mudanca: 1, golpe: 1 };
// nota 0..2 dos minijogos antigos
const QM = {
  rhythm: r => (num(r) >= 78 ? 2 : num(r) >= 50 ? 1 : 0),
  darts: r => (num(r) >= 85 ? 2 : num(r) >= 40 ? 1 : 0),
  fishing: (r, l) => { const n = l && Array.isArray(l.list) ? l.list.filter(f => !f.j).length : Math.round(num(r)); return n >= 2 ? 2 : n >= 1 ? 1 : 0; }
};
// Ajustes → Minijogos desligados, ou Modo rápido: nada abre
M3.off = () => { const s = (B.meta && B.meta.settings) || {}; return !!s.fast || s.minis === false; };
// os dois antigos do mini.js não têm moldura nem jeito de sair: o botão fica no próprio cartão e quem chama não espera por eles
const ANTIGO = { timing: 1, simon: 1 };
const fechaAntigo = () => {
  const g = byId('tGo'), m = byId('mini'), s = B.sfx; B.sfx = () => { };
  try { if (g && !g.disabled) g.click(); } finally { B.sfx = s; }
  if (m) { m.classList.remove('on'); m.setAttribute('aria-hidden', 'true'); }
};
// botão "resolver no automático" por cima dos minijogos do mini2, que não têm o seu
const pular = (rep, fn, ant) => {
  const root = byId('miniCard'), bx = root && root.querySelector ? root.querySelector('.m2') || (ant ? root : null) : null, d = doc();
  if (!bx || typeof bx.appendChild !== 'function' || !d.createElement) return;
  const b = d.createElement('button'); b.type = 'button'; b.className = 'm3-auto' + (rep ? ' rep' : ''); b.textContent = AUTO_T[rep ? 2 : 1];
  b.onclick = () => { sfx('tap'); if (ant) fechaAntigo(); fn(); M2.closeAll(); };
  bx.appendChild(b);
};
// joga valendo: { q: 0..2, auto, quit, l }. auto = pulou (ou está desligado): quem chama usa o resultado médio
M3.play = async (k, o) => {
  const G = B.G, f = B.mini && B.mini[k];
  if (typeof f !== 'function' || M3.off()) return { q: 1, auto: true };
  const rep = !!G && B.used('m3_' + k) > 0, t0 = Date.now();
  if (G) B.limit('m3_' + k, 99);
  let sk = false, r = 0, solta = null;
  if (typeof requestAnimationFrame === 'function') await new Promise(z => { requestAnimationFrame(() => setTimeout(z)); setTimeout(z, 250); }); // o toque responde primeiro; montar o minijogo segura o celular fraco
  try {
    const p = f(Object.assign({}, o, NOVO[k] ? { auto: rep ? 2 : 1 } : null));
    if (!NOVO[k]) pular(rep, () => { sk = true; if (solta) solta(0); }, ANTIGO[k]);
    r = await (ANTIGO[k] ? Promise.race([p, new Promise(z => { solta = z; })]) : p);
  } catch (e) { console.error('m3 ' + k, e); return { q: 1, auto: true }; }
  const l = M2.last && M2.last.game === k && M2.last.at >= t0 ? M2.last : null;
  if (sk || (l && l.auto)) return { q: 1, auto: true };
  return { q: l && l.quit && NOVO[k] ? 0 : QM[k] ? QM[k](r, l) : q02(r), quit: !!(l && l.quit), l };
};
const wrapFn = (o, k, w) => { if (!o || typeof o[k] !== 'function' || o[k]._m3) return; const f0 = o[k], f = w(f0); f._m3 = true; o[k] = f; };
const evDe = id => (B.EVENTS || []).find(e => e && e.id === id);
const trocaFx = (id, re, w) => { const e = evDe(id), ch = e && (e.choices || []).find(c => c && typeof c.t === 'string' && re.test(c.t)); if (ch && ch.fx && !ch.fx._m3) { const f0 = ch.fx; ch.fx = w(f0); ch.fx._m3 = true; } };

// ---------- 🪁 pipa ----------
const crianca = G => (B.npcs(['filho', 'neto', 'enteado', 'sobrinho']) || []).find(p => p.alive !== false && p.age >= 5 && p.age <= 12) || null;
M3.pipaFx = (r, p) => {
  const G = B.G, s = st3(G), n = p ? B.first(p) : '', q = r.q;
  if (r.quit) { B.stat('hap', 1); return { t: 'Você recolheu a linha no meio do voo. O vento ficou sem entender.', icon: '🪁', keep: true }; }
  B.stat('hap', [1, 4, 7][q]); B.stat('hea', 1); if (p) B.bond(p, [3, 5, 8][q]);
  if (q === 2 && !p && G.me.age < 14 && !s.pipa) { s.pipa = G.year; B.memory('Teve a pipa mais alta do bairro', '🪁'); }
  const T = p ? [
    [`A pipa foi parar no fio em dois minutos. ${n} disse que acontece, com a mão no seu ombro.`, `${n} viu a pipa enroscar no poste e perguntou, sem maldade, se você já tinha feito isso antes.`],
    [`Você e ${n} mantiveram a pipa no alto a tarde inteira. O almoço esfriou sem ninguém reclamar.`, `${n} segurou a linha sozinh${B.gp(p, 'o', 'a')} pela primeira vez. Você só fingiu que não estava olhando.`],
    [`A pipa subiu tanto que ${n} ficou em silêncio. Isso nunca tinha acontecido.`, `${n} contou na escola inteira que a pipa mais alta do bairro era de vocês. Desta vez, não era exagero.`]
  ] : [
    ['A pipa enroscou no fio do poste. Você deu tchau e voltou para casa só com o carretel.', 'O poste da esquina ganhou mais uma pipa para a coleção. A sua ficou ao lado da do vizinho.', 'Vento, poste, silêncio. A pipa durou menos que a cola secando.'],
    ['A pipa voou a tarde toda, com dois sustos perto do fio. Os dois foram culpa do vento, claro.', 'Subiu, desceu, quase beijou o poste e voltou inteira para a gaveta.', 'Deu para voar até o poste acender. Na sua rua, é ele quem manda todo mundo entrar.'],
    ['Sua pipa virou um pontinho no céu. Os meninos grandes vieram perguntar quem tinha feito.', 'Você soltou a linha toda, e a pipa ainda pediu mais.', 'Nenhuma pipa ficou acima da sua hoje, nem a do homem que vende pipa.']
  ];
  return { t: fp('pipa' + (p ? 'p' : '') + q, T[q]), icon: '🪁', c: q ? 'good' : '', confetti: q === 2, keep: true };
};
const empinar = async p => {
  const G = B.G, a = G.me.age;
  if (!B.limit('m3_vento', 1)) return { t: 'Pipa, só no ano que vem. O vento também tem agenda.', icon: '🪁' };
  return M3.pipaFx(await M3.play('pipa', p ? { title: '🪁 Pipa com ' + B.first(p), who: B.gp(p, '👦', '👧') } : { who: a < 14 ? B.g('👦', '👧') : '🧑' }), p);
};
trocaFx('k_pipa', /papel de seda/, f0 => async (G, c) => {
  if (B.used('m3_vento')) return f0(G, c);
  B.limit('m3_vento', 1);
  const r = await M3.play('pipa', { sub: 'Você fez, agora voa. Fuja dos fios!', who: B.g('👦', '👧') });
  return r.auto ? f0(G, c) : M3.pipaFx(r, null);
});

// ---------- 🚚 mudança: vale para o "Sair de casa" e, nas outras mudanças, para o item da tela Minha casa ----------
M3.mudaFx = r => {
  const G = B.G, h = G.hm, q = r.q, lf = (r.l && r.l.left) || [], f = L.listE(lf);
  const as = d => { if (h && typeof h.astral === 'number') h.astral = clamp(Math.round(h.astral + d), 0, 100); };
  if (q === 2) { as(8); B.stat('hap', 3); return fp('muda2', ['Na mudança, coube tudo numa viagem só. O motorista tirou foto para mostrar aos colegas.', 'O caminhão fechou com a casa inteira dentro, e nada chegou quebrado. O setor de mudanças perdeu um talento.', 'Coube até o que você jurava que ia ficar. A casa nova já amanheceu com cara de casa.']); }
  if (q === 1) { as(3); return lf.length ? fp('muda1', [`Não coube no caminhão: ${f}. Uma vizinha adotou antes de você virar a esquina.`, `Ficou na calçada: ${f}. Você chamou de desapego.`, `Ficou para trás: ${f}. Meia hora depois, já tinha dono novo.`]) : 'Na mudança, quase nada quebrou.'; }
  const c = Math.min(B.price(450), Math.max(0, B.cash())); if (c > 0) B.pay(c);
  as(-5); B.stat('hap', -1);
  return c > 0 ? fp('muda0', [`Metade da casa ficou na calçada, e a segunda viagem do caminhão custou ${R$(c)}.`, `O caminhão partiu quase vazio. A segunda viagem saiu ${R$(c)}, fora o olhar do motorista.`]) : 'Metade da casa ficou na calçada. Você voltou para buscar de ônibus, uma sacola por vez.';
};
const O_MUDA = () => ({ sub: 'Encaixe tudo no caminhão. É uma viagem só.' });
wrapFn(S.home, 'moveOut', f0 => async function () {
  const G0 = B.G, r = await f0.apply(this, arguments);
  if (!r || r.icon !== '📦' || r.c !== 'good' || B.G !== G0 || !livre(G0) || B.used('m3_mudou')) return r;
  B.limit('m3_mudou', 1);
  const m = await M3.play('mudanca', O_MUDA());
  return m.auto || B.G !== G0 ? r : Object.assign({}, r, { t: r.t + ' ' + M3.mudaFx(m), keep: true });
});
const mudouAgora = G => livre(G) && G.me.age >= 18 && !!(G.rent || G.home) && !!G.hm && G.hm.movedY === G.year && !B.used('m3_mudou');
const caixas = async () => {
  if (!mudouAgora(B.G) || !B.limit('m3_mudou', 1)) return { t: 'As caixas já foram todas abertas. Menos aquela.', icon: '📦' };
  const m = await M3.play('mudanca', O_MUDA());
  const t = m.auto ? 'A mudança chegou inteira, tirando uma caixa que ninguém sabe de onde é.' : M3.mudaFx(m);
  if (m.auto && B.G.hm) B.G.hm.astral = clamp((B.G.hm.astral || 50) + 3, 0, 100);
  return { t, icon: m.q ? '🚚' : '📦', c: m.q ? 'good' : '', keep: true };
};
wrapFn(S.home, 'view', f0 => function () {
  const v = f0.apply(this, arguments), G = B.G;
  try { if (v && Array.isArray(v.items) && mudouAgora(G)) v.items.splice(1, 0, { icon: '🚚', t: 'Carregar o caminhão da mudança', s: 'Minijogo · quanto melhor o encaixe, melhor chega a casa', hot: true, fn: () => UI().act(caixas) }); } catch (e) { console.error('m3 casa', e); }
  return v;
});

// ---------- 🕵️ caça-golpe na tela Minhas finanças ----------
const cacaGolpe = async () => {
  const G = B.G, g = G.fz && G.fz.gp;
  if (!B.limit('m3_faxina', 1)) return { t: 'Suas mensagens já passaram pelo pente-fino este ano.', icon: '🕵️' };
  const r = await M3.play('golpe', { sub: 'Uma dessas mensagens pode custar caro.' });
  if (r.auto) { B.stat('int', 1); return { t: 'Você passou o olho nas mensagens e apagou as piores. Sobraram 41 correntes da família.', icon: '🧹', keep: true }; }
  const n = (r.l && r.l.fell) || 0, th = (r.l && r.l.threw) || 0;
  if (r.quit) return { t: 'Você largou as mensagens no meio. O celular continua apitando.', icon: '📱', keep: true };
  let perda = 0;
  if (n) { perda = Math.min(Math.max(0, B.cash()), B.price(130) * n); if (perda > 0) { B.pay(perda); if (g) { g.nok = (g.nok || 0) + 1; g.lost = (g.lost || 0) + perda / (G.cpi || 1); } } }
  if (r.q === 2) {
    st3(G).vac = G.year + 2; B.stat('int', 2); if (g && !perda) g.ok = (g.ok || 0) + 1;
    return { t: (perda ? `Um golpe passou e levou ${R$(perda)}, mas você aprendeu o truque.` : fp('gp2', ['Você farejou todos os golpes e ainda respondeu o dentista.', 'Oito mensagens e nenhum golpe passou. O gerente do banco pediu umas dicas.', 'Nenhum golpe passou. O "Capitão Smith" vai ter que procurar outro amor.'])) + ' Pelos próximos dois anos, vai ser mais difícil te enganar.', icon: '🕵️', c: 'good', keep: true };
  }
  if (perda) return { t: fp('gp1', [`Você acreditou ${n === 1 ? 'na mensagem errada' : `em ${n} mensagens erradas`} e perdeu ${R$(perda)}. O banco prometeu apurar, com muita calma.`, `Lá se foram ${R$(perda)} para alguém que escreve "oficial" no próprio nome.`, `O prêmio não existia, e os ${R$(perda)}, até ontem, sim.`]), icon: '🎣', c: 'bad', keep: true };
  if (n) return { t: 'Você acreditou no golpe, mas a conta estava vazia. O golpista desejou melhoras.', icon: '🎣', keep: true };
  if (th) { B.stat('hap', -1); return { t: fp('gpx', ['Nenhum golpe passou, nem o lembrete do dentista. Você apagou tudo com a mesma firmeza.', 'Você desconfiou até do grupo da família. No domingo, almoçou sozinh' + B.o() + '.']), icon: '🗑️', keep: true }; }
  return { t: 'Você olhou metade das mensagens com cuidado. A outra metade ficou para o ano que vem.', icon: '📱', keep: true };
};
wrapFn(S.fz, 'view', f0 => function () {
  const v = f0.apply(this, arguments), G = B.G;
  try {
    const i = v && Array.isArray(v.items) ? v.items.findIndex(x => x && /^Golpes evitados/.test(x.t || '')) : -1;
    if (i >= 0 && livre(G)) { const us = B.used('m3_faxina'), vac = G.m3 && G.m3.vac >= G.year; v.items.splice(i + 1, 0, { icon: '🕵️', t: 'Separar golpe de mensagem de verdade', s: us ? (vac ? `Olho treinado até ${G.m3.vac}` : 'Já fez este ano') : 'Minijogo · 8 mensagens · 1x por ano', dis: !!us, hot: !us && !!(G.fz && G.fz.gp && G.fz.gp.nok) && !vac, fn: us ? null : () => UI().act(cacaGolpe) }); }
  } catch (e) { console.error('m3 fz', e); }
  return v;
});
// olho treinado: por dois anos, metade dos golpes nem chega a virar problema
for (const id of ['a_golpe_pix', 'a_golpe_link', 'a_falso_sequestro', 'a_central_falsa', 'a_piramide', 'ol_golpe_parente', 'ol_falso_inss', 'ol_bilhete_premiado', 'rz_golpe_boleto', 'ya_vaga_falsa', 'ya_kit_canetas', 'k_golpe_sorteio', 'fz_pix_engano', 'fz_maquininha', 'fz_restituicao_falsa', 'fz_loja_falsa', 'fz_cartao_clonado', 'w_golpe_ligacao']) {
  const e = evDe(id); if (!e || e._m3) continue;
  const c0 = e.cond; e._m3 = true;
  e.cond = function (G) { if (G && G.m3 && G.m3.vac >= G.year && B.chance(0.5)) return false; return c0 ? c0.apply(this, arguments) : true; };
  e.cond.toString = () => (c0 ? String(c0) : '');
}

// ---------- 🎤 karaokê, 🎡 barraca dos dardos ----------
wrapFn(S.acts, 'karaoke', f0 => async function () {
  if (B.used('karaoke') >= 1 || !livre(B.G)) return f0.apply(this, arguments);
  const m = await M3.play('rhythm', { title: '🎤 Karaokê', sub: 'Acerte as notas para não atravessar a música.', diff: 0.95, dur: 16000 });
  const r = f0.apply(this, arguments);
  if (m.auto || !r) return r;
  if (m.quit) { B.stat('hap', -2); return { t: 'Você largou o microfone no refrão. Um desconhecido terminou a música, e melhor.', icon: '🎤', keep: true }; }
  if (m.q === 1) return Object.assign({}, r, { keep: true });
  if (m.q === 2) { B.stat('hap', 3); B.skill('canto', 2); return { t: fp('kar2', ['No refrão, o bar inteiro cantou com você. Até o garçom, com a bandeja na mão.', 'Você cantou tão no tempo que pediram bis. O dono fingiu que ia desligar o som e aumentou.', 'Nota 98 na máquina. Você tirou foto do placar, não de quem estava com você.']), icon: '🎤', c: 'good', confetti: true, keep: true }; }
  B.stat('hap', -2);
  return { t: fp('kar0', ['A música acabou e você continuou por mais uma estrofe.', 'Você desafinou com tanta coragem que a mesa ao lado pediu a conta.', 'A máquina deu nota 12 e sugeriu descanso vocal.']), icon: '🎤', keep: true };
});
wrapFn(S.acts, 'park', f0 => async function () {
  const G = B.G, r = f0.apply(this, arguments);
  if (!r || r.icon !== '🎡' || !livre(G)) return r;
  const m = await M3.play('darts', { title: '🎯 Barraca do urso', sub: 'Três dardos. O urso gigante está olhando para você.', wobble: 1 });
  if (m.auto || m.quit) return r;
  const par = B.partner && B.partner(), k = crianca(G), p = G.me.age >= 18 && k ? k : par || null;
  if (m.q === 2) {
    B.stat('hap', 3); if (p) B.bond(p, 6);
    return { t: p ? fp('urso_p', [`Você ganhou o urso gigante na barraca dos dardos e deu para ${B.first(p)}, que não soltou mais. O urso voltou no banco da frente.`, `Três dardos, um urso maior que a porta do carro. ${B.first(p)} já deu nome: Dardinho.`]) : fp('urso', ['Você ganhou o urso gigante na barraca dos dardos. Ele ocupa metade do seu quarto e não paga nada.', 'Três dardos, um urso maior que a porta do carro. Ele voltou para casa com cinto de segurança.']), icon: '🧸', c: 'good', confetti: true, keep: true };
  }
  return Object.assign({}, r, { t: r.t + (m.q ? ' Na barraca dos dardos, você ganhou um chaveiro e uma lição sobre expectativa.' : ' Na barraca dos dardos, você acertou o balde do dono. Duas vezes.'), keep: true });
});

// ---------- 💃 baile da terceira idade ----------
{
  const A = S.senior && Array.isArray(S.senior.acts) ? S.senior.acts.find(x => x && x.k === 'baile') : null;
  if (A) wrapFn(A, 'fn', f0 => async function (G, pay) {
    if (num(G.me.hea) < 35 || G.me.age >= 88) return f0.apply(this, arguments);
    const m = await M3.play('rhythm', { title: '💃 Baile', sub: 'Dois pra lá, dois pra cá: pise no tempo da música.', diff: 0.75, bpm: 92, dur: 16000 });
    const r = f0.apply(this, arguments);
    if (r && typeof r === 'object') r.keep = true;
    if (m.auto || m.quit || !r || r.icon === '💘' || m.q === 1) return r;
    if (m.q === 2) { B.stat('hap', 3); B.skill('danca', 2); return Object.assign({}, r, { t: fp('baile2', ['Você abriu a roda no meio do salão, e ninguém quis entrar depois. Voltou para casa com três convites e o mesmo joelho.', 'Dançou o bolero inteiro sem olhar para o chão. A banda pediu seu nome para dedicar a próxima.', 'Quando a orquestra parou, o salão bateu palma. Você olhou para trás para ver quem era. Era você.']) }); }
    return Object.assign({}, r, { t: fp('baile0', ['No baile, você pisou no mesmo pé quatro vezes. A pessoa agradeceu a dança e foi procurar gelo.', 'No baile, seu forró saiu em ritmo de valsa. Ninguém corrigiu: naquela idade, chamam de estilo.']) });
  });
}

// ---------- 🧠 jogo da memória com quem envelhece ----------
const MEMO = ['mae', 'pai', 'avo', 'padrasto'];
const memoria = async p => {
  const G = B.G;
  if (!B.limit('m3_mem_' + p.id, 1)) return { t: 'O baralho da memória já voltou para a gaveta este ano.', icon: '🃏' };
  let al = 0; try { const c = G.cu && G.cu.p && G.cu.p[p.id]; al = c ? num(c.m) : 0; } catch (e) { al = 0; }
  const m = await M3.play('memory', { title: '🃏 Memória com ' + seu(p), sub: 'Ache os pares antes que o café esfrie.', pairs: G.me.age < 9 ? 5 : 6 });
  const q = m.q, Q = Cap(seu(p)), ele = B.gp(p, 'ele', 'ela');
  B.bond(p, al ? 8 : [6, 5, 5][q]); B.stat('hap', al ? 2 : 3);
  if (typeof p.hea === 'number') p.hea = clamp(p.hea + 1, 0, 100);
  if (al >= 1) { B.stat('karma', 1); return { t: fp('mem_al', [`${Q} esqueceu seu nome no meio da partida e achou o par do barquinho de primeira.`, `${Q} virava a mesma carta e ria de novo, como se fosse a primeira vez. Vocês jogaram até escurecer.`, `Hoje ${seu(p)} lembrou de todos os pares e do seu aniversário. Foi um dia bom.`, `${Q} perguntou três vezes de quem era a vez. Nas três, você disse que era d${ele}.`]), icon: '🃏', c: 'good', keep: true }; }
  const T = [
    [`${Q} te deu uma surra no jogo da memória sem tirar os olhos da novela.`, `Você perdeu feio. ${Q} ofereceu um biscoito de consolação e outra partida.`, `${Q} lembrou de todas as cartas e, de brinde, de uma nota vermelha sua.`],
    [`Deu empate, com pausa para o café. ${Q} contou uma história que você nunca tinha ouvido.`, `${Q} jurou que ganhou por um par. Você deixou.`, `Vocês empataram. ${Q} guardou o baralho com um elástico, para continuar outro dia.`],
    [`Você achou todos os pares. ${Q} pediu revanche, embaralhou devagar e ganhou a segunda.`, `${Q} disse que as cartas estavam marcadas. Estavam mesmo: de café, de tanto jogo.`, `Você ganhou, e ${seu(p)} saiu contando para os vizinhos como se a vitória fosse d${ele}.`]
  ];
  return { t: fp('mem' + q, T[q]), icon: '🃏', c: 'good', keep: true };
};
B.addMenu('person', {
  id: 'm3_mem', order: 81, min: 5,
  cond: (G, p) => livre(G) && !!p && p.alive !== false && !p.away && MEMO.includes(p.rel) && p.age >= 62,
  item: (G, p) => ({ icon: '🃏', t: 'Jogo da memória', s: B.used('m3_mem_' + p.id) ? 'Já jogaram este ano' : 'Minijogo · 1x por ano', dis: !!B.used('m3_mem_' + p.id), fn: () => UI().act(() => memoria(p)) })
});

// ---------- 🎣 pescaria com a turma ----------
trocaFx('md_pescaria', /Pescar de verdade/, f0 => async (G, c) => {
  const m = await M3.play('fishing', { title: '🎣 Pescaria com a turma', sub: 'Puxe só quando o peixe morder de verdade.' });
  if (m.auto) return f0(G, c);
  const f = c && c.f; if (f) B.bond(f, 4);
  B.stat('hap', [3, 5, 8][m.q]);
  const n = f ? B.first(f) : 'O dono do barco';
  if (m.quit) return { t: 'Você largou a vara no primeiro beliscão e foi cuidar do isopor. Alguém tinha que cuidar.', icon: '🎣', keep: true };
  return { t: fp('pesca' + m.q, [
    [`Nenhum peixe. ${n} fisgou o próprio boné e comemorou mesmo assim.`, 'Você passou o dia dando comida para peixe. Eles agradeceram, de longe.'],
    ['Um peixe só. Na foto, você esticou os braços e ele cresceu uns vinte centímetros.', `${n} viu o tamanho do seu peixe e sugeriu fotografar bem de perto.`],
    [`Você tirou um peixe atrás do outro. ${n} trocou de lugar no barco três vezes e culpou o sol.`, 'O isopor voltou cheio de peixe, e não de latinha. Ninguém em casa acreditou.']
  ][m.q]), icon: '🎣', c: m.q ? 'good' : '', keep: true };
});

// ---------- ⌨️ concurso: quem fica por uma questão disputa a vaga na digitação ----------
let TIE = null;
const FRASES = ['Venho por meio deste', 'Segue em anexo o anexo', 'Carimbar em três vias', 'O sistema está fora do ar', 'Favor retirar a senha', 'Volte na segunda-feira', 'Conforme conversado ontem'];
wrapFn(MI, 'quiz', q0 => async function (o) {
  const t = TIE; TIE = null;
  const r = await q0.apply(this, arguments);
  if (!t || !r || num(o && o.n) !== 5 || r.correct !== t.need - 1 || M3.off()) return r;
  const i = await UI().modal({ icon: '⌨️', title: 'Empate na linha de corte', text: `Você acertou ${r.correct} de 5 e empatou com outra pessoa. O edital manda desempatar na prova prática: digitação.`, choices: [{ t: 'Fazer a prova prática' }, { t: 'Resolver no automático' }] });
  const p = i === 0 ? await M3.play('typing', { title: '⌨️ Prova prática', sub: 'Digite antes que o fiscal recolha a folha.', phrases: B.shuffle ? B.shuffle(FRASES.slice()) : FRASES, n: 3 }) : { q: 1, auto: true };
  const ok = !p.quit && (p.q === 2 || (p.q === 1 && B.chance(p.auto ? 0.4 : 0.6)));
  UI().toast(ok ? 'No desempate, você digitou mais rápido. A vaga é sua.' : 'No desempate, a outra pessoa tinha feito curso de datilografia em 1987.', '⌨️');
  return Object.assign({}, r, ok ? { correct: r.correct + 1 } : { perdeuEmpate: true });
});
const comTie = need => f0 => async function () { TIE = null; const n = need.apply(null, arguments); if (n) TIE = { need: n }; try { return await f0.apply(this, arguments); } finally { TIE = null; } };
wrapFn(S.career, 'apply', comTie(d => (d && d.concurso ? 4 - (B.G.me.int >= ((d.req && d.req.int) || 0) + 25 ? 1 : 0) : 0)));
wrapFn(S.cursos, 'exam', comTie(() => 3));

// ---------- 🕹️ Fliperama do Bairro: as cinco máquinas novas entram na mesma lista, com a mesma ficha ----------
const ARC = [
  { k: 'baliza', icon: '🚗', n: 'Baliza Nervosa', d: 'Vaga apertada, motorista também', o: { title: '🚗 Baliza Nervosa', diff: 1, by: 'O dono do fliperama' }, u: p => `${p} pts` },
  { k: 'pedidos', icon: '🍛', n: 'Hora do Rush', d: 'A fila só cresce', o: { title: '🍛 Hora do Rush', menu: 'prato', diff: 1 }, u: p => `${p} pts` },
  { k: 'pipa', icon: '🪁', n: 'Pipa no Céu', d: 'Laços sim, fios não', o: { diff: 1 }, u: p => (p === 1 ? '1 laço' : `${p} laços`) },
  { k: 'mudanca', m: 1, icon: '🚚', n: 'Caminhão Cheio', d: 'Encaixe a casa inteira', o: { title: '🚚 Caminhão Cheio', diff: 1 }, u: p => `${p} pts` },
  { k: 'golpe', m: 1, icon: '🕵️', n: 'Caça-Golpe', d: 'Falso ou verdadeiro?', o: {}, u: p => `${p} de 8` }
];
const FICHAS = 6;
const fichaJogo = async g => {
  const G = B.G, cost = B.price(5);
  let pai = null;
  if (!B.canPay(cost)) { pai = G.me.age < 14 ? B.parents()[0] : null; if (!pai) return { t: 'Sem trocado nem para uma ficha. O moço do fliperama te olhou com pena.', icon: '🪙' }; }
  if (!B.limit('m2_arcade', FICHAS)) return { t: 'Acabaram suas fichas do ano. O dono do fliperama mandou você tomar um sol.', icon: '🕹️' };
  if (!pai) B.money(-cost);
  const t0 = Date.now(); let r = 0;
  try { r = await B.mini[g.k](Object.assign({}, g.o)); } catch (e) { console.error('m3 arcade', e); }
  const l = M2.last && M2.last.game === g.k && M2.last.at >= t0 ? M2.last : null, pts = Math.max(0, Math.round(num(l ? l.pts : r)));
  const rec = B.meta.arcade = B.meta.arcade && typeof B.meta.arcade === 'object' ? B.meta.arcade : {}, old = rec[g.k];
  const novo = pts > 0 && (old == null || pts > old);
  if (novo) { rec[g.k] = pts; B.saveMeta(); }
  B.stat('hap', B.rand(1, 3) + (novo ? 2 : 0));
  const by = pai ? ` (Ficha patrocinada ${pai.rel === 'mae' ? 'pela sua mãe' : 'pelo seu pai'}.)` : '';
  if (l && l.quit) return { t: `Você largou ${g.m ? 'o' : 'a'} ${g.n} no meio. A máquina engoliu a ficha.${by}`, icon: g.icon, keep: true, nolog: true };
  return { t: `${g.n}: ${g.u(pts)}.${novo ? (old == null ? ' Primeiro recorde registrado na máquina!' : ` 🏆 NOVO RECORDE! (antes: ${g.u(old)})`) : old != null ? ` Seu recorde continua ${g.u(old)}.` : ' A máquina riu de você em 8 bits.'}${by}`, icon: novo ? '🏆' : g.icon, c: novo ? 'good' : '', confetti: novo && old != null, keep: true, nolog: !(novo && old != null && B.limit('m2_arcrec', 1)) };
};
const verFliper = () => {
  const v = M2.viewArcade(), rec = (B.meta && B.meta.arcade) || {}, left = Math.max(0, FICHAS - B.used('m2_arcade'));
  if (v && Array.isArray(v.items) && !v._m3) {
    v._m3 = true; const i = v.items.findIndex(x => x && x.h);
    v.items.splice(i + 1, 0, ...ARC.filter(g => B.mini && typeof B.mini[g.k] === 'function').map(g => ({ icon: g.icon, t: g.n, s: g.d, r: rec[g.k] != null ? '🏆 ' + g.u(rec[g.k]) : 'Nova', dis: !left, fn: left ? () => UI().act(() => fichaJogo(g)) : null })));
  }
  return v;
};
{
  const d = ((B.MENU && B.MENU.fun) || []).find(x => x && x.id === 'm2_fun');
  if (d && !d._m3 && typeof M2.viewArcade === 'function') {
    d._m3 = true; const i0 = d.item;
    d.item = function (G) {
      const out = [].concat(i0.apply(this, arguments) || []), a = G.me.age;
      const f = out.find(x => x && /^Fliperama/.test(x.t || '')); if (f) { f.fn = () => UI().push(verFliper); f.s = String(f.s || '').replace(/^\d+/, n => +n + ARC.length); }
      const p = a >= 18 ? crianca(G) : null, i = out.findIndex(x => x && /^Pescar/.test(x.t || ''));
      if ((a >= 6 && a <= 13) || p) out.splice(i >= 0 ? i + 1 : out.length, 0, { icon: '🪁', t: p ? 'Empinar pipa com ' + B.first(p) : 'Empinar pipa', s: B.used('m3_vento') ? 'Já empinou este ano' : 'Minijogo · 1x por ano', dis: !!B.used('m3_vento'), fn: () => UI().act(() => empinar(p)) });
      return out;
    };
  }
}

// ---------- ⚙️ Ajustes ----------
M3.cfg = () => {
  const s = B.meta.settings, on = s.minis !== false;
  return { _di: 1, icon: '🕹️', t: 'Minijogos · ' + (on ? 'Ligados' : 'Desligados'), s: s.fast ? 'O Modo rápido já resolve tudo sozinho' : on ? 'Baliza, mudança, karaokê e outros abrem para você jogar' : 'O dia a dia se resolve sozinho. Torneios e fliperama continuam abrindo', hot: on && !s.fast, fn: () => { s.minis = !on; B.saveMeta(); UI().refresh(); } };
};
B.addMenu('cfg', { id: 'm3_cfg', order: 6, item: M3.cfg });
Object.assign(M3, { empinar, caixas, cacaGolpe, memoria, verFliper, fichaJogo, ARC });
})();
