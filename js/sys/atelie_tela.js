/* BoboLife — ateliê (3 de 4): a folha em que se desenha com o dedo.
   Z.desenha(o) → Promise<{ d, s: segundos, u: vezes que voltou atrás } | null>. null = saiu sem terminar (o rascunho fica guardado no aparelho).
   o: { k: 'g' giz | 't' tinta, ch: chave do rascunho, titulo, dica: [frases], ini: desenho por baixo, novo: ignora o rascunho }
   O desenho mora em traços, nunca em pixels: girar a tela, mudar de tamanho e desfazer redesenham tudo a partir deles. */
'use strict';
(function () {
const B = window.B, Z = B.sys.atelie, UI = () => B.ui;
const DOM = typeof document !== 'undefined' && !!document.head && typeof document.createElement === 'function';
const RASC = 'bobolife.dz.r', TINTA = 2400, W = Z.W, H = Z.H;
const guardaR = r => { try { if (r) localStorage.setItem(RASC, JSON.stringify(r)); else localStorage.removeItem(RASC); } catch (e) { /* sem espaço: só não retoma */ } };
const leR = () => { try { return JSON.parse(localStorage.getItem(RASC) || 'null'); } catch (e) { return null; } };
Z.rascunho = ch => { if (!DOM) return null; const r = leR(); return r && r.ch === ch && typeof r.d === 'string' && r.d.length > 5 ? r : null; };
Z.semRascunho = () => { if (DOM) guardaR(null); };
Z.podeTela = () => DOM && !(B.sys.ese && B.sys.ese.mudo) && !(B.sys.modos && B.sys.modos.vivendo) && !!UI() && !!document.getElementById('app') && !!window.PointerEvent;

const GIZES = [2, 4, 5, 3, 1], TINTAS = [1, 13, 11, 12, 9, 15, 2, 6, 3, 5, 14, 10, 4, 7, 8, 0];
const NOME = c => (c ? Z.NCOR[c] : 'borracha');
const giz = c => `<svg viewBox="0 0 34 70" aria-hidden="true"><path d="M8 20 12.500 5q4.500-5 9 0L26 20V68H8Z" fill="${Z.COR[c]}"/><path d="M8 30H26V60H8Z" fill="#fffdf6" opacity=".55"/><path d="M11 45q3-5 6 0t6 0" fill="none" stroke="${Z.COR[c]}" stroke-width="2.500" stroke-linecap="round"/><path d="M13 7 10 20" stroke="#fff" stroke-width="2" opacity=".45" stroke-linecap="round"/></svg>`;
const borracha = '<svg viewBox="0 0 34 70" aria-hidden="true"><path d="M6 34 12 22h16l-2 34q0 6-5 6H9q-5 0-4-6Z" fill="#f3a9bd"/><path d="M4.500 46h23l-1 12q-1 4-5 4H9q-5 0-5-6Z" fill="#5a7fb8"/></svg>';
const IC = { desf: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5 4 10l5 5M4.500 10H14a5.500 5.500 0 0 1 0 11h-3" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg>', x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6 18 18M18 6 6 18" stroke="currentColor" stroke-width="2.800" stroke-linecap="round"/></svg>', balde: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 12 8-8 8 8-7 7a2 2 0 0 1-3 0Z" fill="currentColor"/><path d="M8.500 7.500 6 3M20 14q3 4 .5 5.500T18 17Z" fill="currentColor" stroke="currentColor" stroke-width="1.600" stroke-linecap="round"/></svg>' };

if (DOM) B.css(`
.dzt{position:absolute;inset:0;z-index:55;display:flex;flex-direction:column;background:var(--bg2);color:var(--tx);touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;overscroll-behavior:none;animation:dzsobe .22s ease-out}
@keyframes dzsobe{from{transform:translateY(16px);opacity:0}}
.dzt.g{background:light-dark(#dcebee,#33424d)}.dzt.t{background:light-dark(#e6dccb,#2b2622)}
.dzt-c{display:flex;align-items:center;gap:8px;padding:max(8px,env(safe-area-inset-top)) 10px 6px;min-height:52px}
.dzt-c h2{flex:1;margin:0;font:600 17px/1.2 var(--f-t);text-align:center;text-wrap:balance;outline:none}
.dzt-b{width:44px;height:44px;flex:none;border-radius:50%;background:var(--card);display:grid;place-items:center;color:var(--tx);transition:transform .08s}.dzt-b:active{transform:scale(.92)}.dzt-b svg{width:23px;height:23px}.dzt-b[disabled]{opacity:.35}
.dzt-m{flex:1;min-height:0;display:grid;place-items:center;position:relative;overflow:hidden}
.dzt-f{position:relative;box-shadow:0 2px 0 rgba(0,0,0,.14),0 10px 26px -8px rgba(0,0,0,.4);background:#fffdf6;border-radius:3px}
.dzt-f canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;border-radius:3px;display:block}.dzt-f canvas+canvas{cursor:crosshair}
.dzt-f p{position:absolute;inset:auto 0 44%;margin:0;padding:0 22px;text-align:center;font:600 19px/1.3 var(--f-t);color:#8b8577;pointer-events:none;transition:opacity .25s}.dzt-f.foi p{opacity:0}
.dzt-p{padding:8px 10px max(10px,env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:9px;align-items:center}
.dzt-g{display:flex;justify-content:center;align-items:flex-end;gap:2px;height:66px;overflow:hidden;align-self:stretch}
.dzt-g button{width:52px;height:78px;margin-bottom:-26px;padding:0;transition:transform .14s;display:grid;place-items:end center}.dzt-g svg{width:36px;height:74px;display:block;pointer-events:none}.dzt-g button[aria-pressed=true]{transform:translateY(-22px)}
.dzt-t{display:grid;grid-template-columns:repeat(8,1fr);gap:0;width:100%;max-width:372px}
.dzt-t button{height:44px;padding:0;display:grid;place-items:center}.dzt-t i{width:31px;height:31px;border-radius:50% 46% 52% 48%/48% 52% 46% 54%;display:grid;place-items:center;box-shadow:inset 0 0 0 1px light-dark(#0000002e,#ffffff40),inset -3px -4px 0 rgba(0,0,0,.1);transition:transform .12s}.dzt-t button[aria-pressed=true] i{transform:scale(1.18);box-shadow:0 0 0 2.5px var(--bg2),0 0 0 5px var(--tx)}
.dzt-t .bo{border-radius:8px;background:#f3a9bd;width:27px;height:21px;transform:rotate(-14deg)}.dzt-t button[aria-pressed=true] .bo{transform:rotate(-14deg) scale(1.15)}
.dzt-l{display:flex;gap:6px;align-items:center;width:100%;max-width:420px}
.dzt-l .gr{display:flex;background:var(--card);border-radius:14px}.dzt-l .gr button{width:44px;height:46px;display:grid;place-items:center;border-radius:12px;padding:0}.dzt-l .gr button[aria-pressed=true]{background:light-dark(#0000001c,#ffffff2b)}.dzt-l .gr i{border-radius:50%;background:var(--tx);display:block}
.dzt-l .btn{flex:1;white-space:nowrap;padding:8px 6px}.dzt-l .fu{flex:none;background:var(--card);height:46px;min-height:46px;padding:0 9px;font-size:15px}.dzt-l .fu svg{width:21px;height:21px}
.dzt.dei{display:grid;grid-template:auto 1fr/minmax(0,1fr) minmax(264px,46%);column-gap:4px}.dzt.dei .dzt-m{grid-area:1/1/3/2}.dzt.dei .dzt-c{grid-area:1/2}.dzt.dei .dzt-p{grid-area:2/2;justify-content:center;overflow:auto}
@media(max-width:350px){.dzt-l .fu span{display:none}.dzt-t{gap:0 1px}}.dzt.dei .fu span{display:none}.dzt.dei .dzt-t{grid-template-columns:repeat(6,1fr)}.dzt.dei .fu{min-width:44px}

@media(prefers-reduced-motion:reduce){.dzt{animation:none}.dzt *{transition:none!important}}
`);

// ======================================================================
// PINTURA NO CANVAS (mesmas camadas do SVG)
// ======================================================================
const risca = (x, k, q, fundo, cru) => {
  const g = Z.LARG[k][q.w], cs = Z.camadas(k, Z.COR[q.c], q.w, !q.c, fundo), pt = new Path2D(Z.caminho(q.p)); x.lineCap = x.lineJoin = 'round'; void g; void cru;
  for (const c of cs) { x.save(); if (c[2] || c[3]) x.translate(c[2], c[3]); x.globalAlpha = c[4]; x.strokeStyle = c[0]; x.lineWidth = c[1]; if (c[5]) x.setLineDash(c[5]); x.stroke(pt); x.restore(); }
};
Z.noCanvas = (x, d) => { const D = Z.le(d), f = Z.fundoDe(d); x.fillStyle = f; x.fillRect(0, 0, W, H); for (const q of D.t) risca(x, D.k, q, f); };

let aberta = null;
Z.fechaTela = () => { if (aberta) aberta(null); };
Z.desenha = o => new Promise(res => {
  if (aberta) aberta(null);
  const k = o.k === 'g' ? 'g' : 't', app = document.getElementById('app'), el = document.createElement('section'), volta = document.activeElement;
  let T = [], bg = 0, cor = k === 'g' ? 2 : 4, lar = 1, desf = 0, seg = 0, ult = 0, vivo = null, pid = null, quadro = 0, tam = 0, fim = false, esc = 1, avisou = false; const hist = [];
  const r0 = o.novo ? null : Z.rascunho(o.ch), de = r0 ? r0.d : o.ini; if (de) { const D = Z.le(de); T = D.t; bg = D.bg; } if (r0) { desf = r0.u | 0; seg = r0.s | 0; if (o.ini) hist.length = 0; }
  const peso = q => Z.escreve(k, 0, [q], 1e6).length - 2; for (const q of T) tam += peso(q);
  el.className = 'dzt ' + k; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', o.titulo);
  const vazia = o.vazia || (k === 'g' ? 'Hoje não' : 'Assinar');
  el.innerHTML = `<div class="dzt-c">${o.sai === false ? '<span class="dzt-b" style="visibility:hidden"></span>' : `<button class="dzt-b" data-a="sai" aria-label="Sair e guardar o rascunho">${IC.x}</button>`}<h2 tabindex="-1">${B.esc(o.titulo)}</h2><button class="dzt-b" data-a="desf" aria-label="Desfazer o último traço">${IC.desf}</button></div>
<div class="dzt-m"><div class="dzt-f"><canvas></canvas><canvas role="img" aria-label="${k === 'g' ? 'Folha de papel' : 'Tela'} para desenhar com o dedo"></canvas>${o.chama ? `<p>${B.esc(o.chama)}</p>` : ''}</div></div>
<div class="dzt-p">${k === 'g' ? `<div class="dzt-g" role="group" aria-label="Gizes">${GIZES.concat(0).map(c => `<button data-c="${c}" aria-label="${c ? 'Giz ' + NOME(c) : 'Borracha'}">${c ? giz(c) : borracha}</button>`).join('')}</div>` : `<div class="dzt-t" role="group" aria-label="Tintas">${TINTAS.map(c => `<button data-c="${c}" aria-label="${B.cap(NOME(c))}"><i${c ? ` style="background:${Z.COR[c]}"` : ' class="bo"'}></i></button>`).join('')}</div>`}
<div class="dzt-l"><div class="gr" role="group" aria-label="Grossura">${[7, 13, 21].map((v, i) => `<button data-l="${i}" aria-label="${['Fino', 'Médio', 'Grosso'][i]}"><i style="width:${v}px;height:${v}px"></i></button>`).join('')}</div>${k === 't' ? `<button class="btn fu" data-a="fundo" aria-label="Pintar o fundo com esta cor">${IC.balde}<span>Fundo</span></button>` : ''}<button class="btn primary" data-a="ok"></button></div></div>`;
  app.appendChild(el);
  const $ = s => el.querySelector(s), [cb, cv] = el.querySelectorAll('canvas'), xb = cb.getContext('2d'), xv = cv.getContext('2d'), folha = $('.dzt-f'), meio = $('.dzt-m');
  const fundo = () => (bg ? Z.COR[bg] : Z.PAPEL[k]);
  const tudo = () => { xb.setTransform(esc, 0, 0, esc, 0, 0); xb.fillStyle = fundo(); xb.fillRect(0, 0, W, H); for (const q of T) risca(xb, k, q, fundo()); };
  const limpaV = () => { xv.setTransform(1, 0, 0, 1, 0, 0); xv.clearRect(0, 0, cv.width, cv.height); };
  const botoes = () => {
    el.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.c === cor))); el.querySelectorAll('[data-l]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.l === lar)));
    $('[data-a=desf]').disabled = !T.length && !hist.length; $('[data-a=ok]').textContent = T.length || bg ? o.ok || 'Pronto' : vazia; folha.classList.toggle('foi', !!(T.length || bg || vivo));
  };
  const mede = () => {
    if (fim) return; const a = app.getBoundingClientRect(); el.classList.toggle('dei', a.width > a.height * 1.05);
    const m = meio.getBoundingClientRect(), w = Math.max(80, Math.floor(Math.min(m.width - 20, (m.height - 14) * W / H))), h = Math.round(w * H / W), dpr = Math.min(3, window.devicePixelRatio || 1), cw = Math.min(1080, Math.round(w * dpr));
    folha.style.width = w + 'px'; folha.style.height = h + 'px'; if (cb.width !== cw) { cb.width = cv.width = cw; cb.height = cv.height = Math.round(cw * H / W); } esc = cb.width / W; tudo(); pede();
  };
  // o traço vivo: a linha segue o dedo com um pouco de amaciante; ao soltar, os pontos que não fazem falta somem
  const pinta = () => { quadro = 0; limpaV(); if (!vivo) return; xv.setTransform(esc, 0, 0, esc, 0, 0); risca(xv, k, { c: vivo.c, w: vivo.w, p: vivo.p.concat(vivo.x, vivo.y) }, fundo()); };
  const pede = () => { if (!quadro) quadro = requestAnimationFrame(pinta); };
  const onde = e => { const r = folha.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
  const pr = v => Math.max(0, Math.min(v, 255)), pry = v => Math.max(0, Math.min(v, 319));
  const salvaR = () => { if (o.ch) guardaR(T.length || bg ? { ch: o.ch, d: Z.escreve(k, bg, T, 4000), s: Math.round(seg), u: desf } : null); };
  const desce = e => {
    if (fim || vivo || (e.pointerType === 'mouse' && e.button)) return; e.preventDefault();
    if (tam > TINTA) { if (!avisou) { avisou = true; UI().toast(k === 'g' ? 'Acabou o giz. A família tem orçamento.' : 'A tinta acabou. Hora de assinar ou de desfazer.', k === 'g' ? '🖍️' : '🎨'); setTimeout(() => { avisou = false; }, 2500); } return; }
    pid = e.pointerId; try { cv.setPointerCapture(pid); } catch (er) { /* segue sem captura */ }
    const [x, y] = onde(e), t = performance.now(); if (ult) seg += Math.min(20, (t - ult) / 1000); ult = t; vivo = { c: cor, w: lar, p: [pr(x), pry(y)], x: pr(x), y: pry(y), sx: x, sy: y }; folha.classList.add('foi'); pede();
  };
  const anda = e => {
    if (!vivo || e.pointerId !== pid) return; e.preventDefault(); const L = e.getCoalescedEvents ? e.getCoalescedEvents() : [], ev = L.length ? L : [e];
    for (const q of ev) { const [x, y] = onde(q); vivo.sx += (x - vivo.sx) * 0.62; vivo.sy += (y - vivo.sy) * 0.62; const n = vivo.p.length, a = pr(vivo.sx), b = pry(vivo.sy); if (Math.hypot(a - vivo.p[n - 2], b - vivo.p[n - 1]) > 1.3) vivo.p.push(a, b); vivo.x = pr(x); vivo.y = pry(y); }
    pede();
  };
  const sobe = e => {
    if (!vivo || (e && e.pointerId !== pid)) return; const q = vivo; vivo = null; pid = null; const t = performance.now(); seg += Math.min(60, (t - ult) / 1000); ult = t;
    if (Math.hypot(q.x - q.p[q.p.length - 2], q.y - q.p[q.p.length - 1]) > 0.8) q.p.push(q.x, q.y); const f = { c: q.c, w: q.w, p: Z.enxuga(q.p, 0.55) }; T.push(f); f.t = peso(f); tam += f.t; hist.push(1); xb.setTransform(esc, 0, 0, esc, 0, 0); risca(xb, k, f, fundo()); limpaV(); botoes(); salvaR();
  };
  const desfaz = () => { if (vivo) { vivo = null; pede(); return; } const h = hist.pop(); if (h && h.bg != null) bg = h.bg; else if (T.length) { const q = T.pop(); tam -= q.t || peso(q); } else return; desf++; tudo(); botoes(); salvaR(); };
  const sai = async x => {
    if (fim) return; if (vivo) sobe(); fim = true; aberta = null; if (quadro) cancelAnimationFrame(quadro); ro && ro.disconnect(); window.removeEventListener('keydown', tecla, true); window.removeEventListener('orientationchange', mede); el.remove(); try { if (volta && volta.isConnected) volta.focus({ preventScroll: true }); } catch (e) { /* sem foco */ } res(x);
  };
  aberta = sai;
  const pronto = () => { if (vivo) sobe(); const d = Z.escreve(k, bg, T, TINTA); guardaR(null); B.sfx('pop'); sai({ d, s: Math.round(seg), u: desf }); };
  const tecla = e => {
    if (fim) return; e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); if (o.sai === false) return; sai(null); } else if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); desfaz(); }
    else if (e.key === 'Tab') { const L = [...el.querySelectorAll('button:not([disabled])')], i = L.indexOf(document.activeElement); e.preventDefault(); L[(i + (e.shiftKey ? -1 : 1) + L.length) % L.length].focus(); }
  };
  cv.addEventListener('pointerdown', desce); cv.addEventListener('pointermove', anda); cv.addEventListener('pointerup', sobe); cv.addEventListener('pointercancel', sobe); cv.addEventListener('lostpointercapture', sobe);
  for (const t of ['touchstart', 'touchmove']) el.addEventListener(t, e => { if (e.target === cv || t === 'touchmove') e.preventDefault(); }, { passive: false }); el.addEventListener('contextmenu', e => e.preventDefault());
  // no toque, o botão responde ao levantar o dedo: logo depois de um traço o navegador às vezes engole o clique. O touchend cancelado evita que um clique atrasado caia no que está atrás
  let alvo = null, feito = 0;
  el.addEventListener('pointerdown', e => { alvo = e.pointerType === 'mouse' ? null : e.target.closest('button'); });
  el.addEventListener('pointerup', e => { const b = alvo, r = b && b.getBoundingClientRect(); alvo = null; if (!b || b.disabled || e.clientX < r.left - 8 || e.clientX > r.right + 8 || e.clientY < r.top - 8 || e.clientY > r.bottom + 8) return; feito = performance.now(); aperta(b); });
  el.addEventListener('touchend', e => { if (performance.now() - feito < 300 && e.cancelable) e.preventDefault(); }, { passive: false });
  el.addEventListener('click', e => { if (performance.now() - feito > 600) aperta(e.target.closest('button')); });
  const aperta = b => {
    if (!b || fim) return; if (b.dataset.c != null) { cor = +b.dataset.c; B.sfx('tap'); botoes(); return; } if (b.dataset.l != null) { lar = +b.dataset.l; B.sfx('tap'); botoes(); return; }
    const a = b.dataset.a; if (a === 'desf') desfaz(); else if (a === 'fundo') { if (bg !== cor) { hist.push({ bg }); bg = cor; tudo(); botoes(); salvaR(); } } else if (a === 'ok') pronto(); else if (a === 'sai') { salvaR(); const tem = T.length || bg; sai(null); if (tem) UI().toast(k === 'g' ? 'A folha ficou guardada.' : 'A tela ficou no cavalete, secando.', '🖌️'); }
  };
  window.addEventListener('keydown', tecla, true); window.addEventListener('orientationchange', mede);
  const ro = window.ResizeObserver ? new ResizeObserver(mede) : null; if (ro) ro.observe(meio); mede(); botoes(); $('h2').focus({ preventScroll: true });
});
})();
