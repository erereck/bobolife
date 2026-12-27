/* BoboLife — Viver um dia (prefixo ud_): a tela. Cena em cima com o relógio, frase e escolhas embaixo; à noite a tela inteira escurece. Dá para sair no meio: o dia espera
   até o ano virar. B.sys.umdia.tela() abre o dia em andamento, um dia novo ou os dias guardados. Regras e textos: umdia.js e umdia_txt.js. */
'use strict';
(function () {
const B = window.B, UD = B && B.sys && B.sys.umdia;
if (!UD || !UD.passo || typeof document === 'undefined' || !document.addEventListener || !document.head) return;
const esc = s => B.esc(String(s)), ps = L => [].concat(L).filter(Boolean).map(t => `<p>${esc(t)}</p>`).join(''), tap = () => B.sfx('tap');
const calmo = () => { try { return !!window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
const som = (L, v = 0.035) => { try { L.forEach((f, i) => B.som.tone(f, 0.9, 'sine', v, i * 0.12)); } catch (e) { } };
const hm = m => { m = ((Math.round(m) % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
const TOM = { a: [494, 587], m: [523, 659], d: [587, 740], t: [494, 659], n: [392, 494] };
let aberto = null;
UD.tela = () => {
  const G = B.G; if (!G || G.dead) return false; if (aberto) aberto();
  const s = UD.st(G), tela = document.createElement('div'), antes = document.activeElement, outros = [...document.body.children].filter(e => !e.inert && !/^(SCRIPT|STYLE|LINK)$/.test(e.tagName)), quieto = calmo();
  tela.className = 'ud-tela' + (quieto ? ' ud-calmo' : ''); tela.setAttribute('role', 'dialog'); tela.setAttribute('aria-modal', 'true'); tela.setAttribute('aria-label', 'Viver um dia'); tela.tabIndex = -1;
  tela.innerHTML = `<div class="ud-alto"><div class="ud-cena"></div><div class="ud-rel" role="img"><span class="ud-dg">${[0, 1, 2, 3].map(i => (i === 2 ? '<b>:</b>' : '') + `<i><u>${[...'0123456789'].join('<br>')}</u></i>`).join('')}</span><small></small></div><button type="button" class="ud-x" aria-label="Sair do dia"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="ud-pe"><div class="ud-leg" aria-live="polite"></div><div class="ud-bt"></div></div>`;
  document.body.appendChild(tela); outros.forEach(e => { e.inert = true; });
  const $ = q => tela.querySelector(q), cena = $('.ud-cena'), leg = $('.ud-leg'), bt = $('.ud-bt'), rel = $('.ud-rel'); let morto = false, desde = 0, segue = null, mudou = 0, qual = '';
  const cabe = () => { tela.style.removeProperty('--m'); tela.classList.remove('ud-ap'); const falta = () => leg.scrollHeight - leg.clientHeight, f = falta(), m = innerHeight * 0.24; if (f < 2) return; tela.style.setProperty('--m', Math.max(cena.clientHeight - f - 2, m) + 'px'); if (falta() > 1) tela.classList.add('ud-ap'); }; // texto grande em tela pequena: encolhe a cena, depois aperta
  const pinta = (p, k, sub) => { // p = passo (UD.passo); sub = a data, quando o relógio aparece
    const l = UD.luz(p.mn), v = !!(s.c && s.c.v0), h = hm(p.mn); tela.dataset.l = sub ? l : 'd'; tela.classList.toggle('ud-v', v); rel.hidden = !sub;
    if (sub) { rel.querySelectorAll('u').forEach((u, i) => { u.style.transform = `translateY(-${h[i + (i > 1)] * 10}%)`; }); $('small').textContent = sub; rel.setAttribute('aria-label', h + ', ' + sub); som(TOM[l], 0.022); }
    if (k === qual) return; qual = k; [...cena.children].forEach(e => { e.className = 'ud-q ud-vai'; setTimeout(() => e.remove(), quieto ? 0 : 480); }); const d = document.createElement('div'); d.className = 'ud-q ud-vem'; d.innerHTML = UD.arte(p.c, p.lu, p.q, p.mn, p.id); cena.appendChild(d);
  };
  const mostra = (html, bts, toca) => { // bts = [[texto, ação, forte]]; toca: a cena também segue
    leg.innerHTML = html; leg.scrollTop = 0; bt.innerHTML = ''; desde = performance.now(); segue = toca ? bts[0][1] : null;
    bts.forEach(([t, f, c]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'ud-b' + (c ? ' ud-c' : ''); b.textContent = t; b.onclick = () => { if (!morto && performance.now() - desde > 260) f(); }; bt.appendChild(b); });
    cabe(); tela.focus({ preventScroll: true });
  };
  const passo = () => {
    const c = s.c, v = c.v0, p = v ? UD.passoV(G, c) : UD.passo(G, c, c.s.length - 1); if (!p) { delete s.c; return album(); } const d = p.d || c, dt = UD.data(d).replace(/^(...)[^,]*/, '$1');
    pinta(p, 'p' + (v ? c.i : c.s.length), v ? dt : dt.replace(/ de \d+$/, ''));
    const era = v ? `Em ${d.y}: ${p.era.replace(/^“|”$/g, '')}` : UD.antes(G, c, p.id);
    mostra((era ? `<span class="ud-era">${esc(era)}</span>` : '') + ps(p.t), p.o.map(o => [o[0], () => {
      B.sfx('pop'); mudou = 1; const r = v ? UD.escolheV(G, c, o[4]) : UD.escolhe(G, c, o[4]);
      mostra(`<span class="ud-esc">${esc(o[0])}</span>` + ps(r.t), [[r.fim ? (v ? 'Voltar' : 'Dormir') : 'Seguir o dia', () => { tap(); if (r.fim) return v ? fimV() : fim(); if (v) c.i++; else UD.segue(G, c); passo(); }, 1]], 1);
    }]));
  };
  const ficou = (t, k) => `<p class="ud-f"><small>${t}</small>${esc(k)}</p>`, retrato = (d, k) => pinta(UD.passo(G, d, UD.ondeFica(G, d)), k);
  const ficha = d => `<h2>${esc(UD.nomeDia(d))}</h2><small class="ud-dt">${esc(UD.data(d))} · ${B.anos(d.a)}</small><ol class="ud-h">${UD.agenda(G, d).map(([m, t]) => `<li><b>${hm(m)}</b><span>${esc((t[0] === '“' ? t : t[0].toLowerCase() + t.slice(1)).replace(/\.$/, ''))}</span></li>`).join('')}</ol>` + ficou('Ficou', d.f) + (d.g ? ficou('Da volta, você trouxe', d.g) : '');
  const fim = () => { const d = UD.termina(G); if (!d) return fecha(); som([523, 659, 784]); retrato(d, 'fim'); mostra('<p class="ud-n">Nada aconteceu.</p>' + ficha(d), [['Guardar o dia', () => { tap(); fecha(); }, 1]]); };
  const fimV = () => { const r = UD.terminaV(G); if (!r) return fecha(); som([392, 494, 587]); pinta({ c: UD._t.hoje(G, r.d), lu: 'sal', mn: 1000, id: 'volta' }, 'volta'); mostra(ps(r.t) + ficou('Você trouxe', r.k), [['Levantar da poltrona', () => { tap(); fecha(); }, 1]]); };
  const comeca = () => { mudou = 1; UD.novo(G); passo(); };
  const album = () => { // os dias guardados
    const ja = s.y === G.year, pode = UD.podeVoltar(G); if (!s.d.length) return ja ? fecha() : comeca(); const L = s.d.slice().reverse(); retrato(L[0], 'album');
    mostra(`<h2>Dias guardados</h2><p class="ud-s1">${ja ? 'O deste ano já foi. Os outros estão aqui.' : pode.length ? 'Dá para viver o de hoje, ou voltar a um destes. Um só.' : 'Nenhum foi importante. Você guardou assim mesmo.'}</p><div class="ud-l">${L.map(d => `<button type="button"><b>${esc(UD.nomeDia(d))}</b><span>${d.y}, ${B.anos(d.a)}</span><em>${esc(d.f)}</em></button>`).join('')}</div>`, [ja ? ['Fechar', () => { tap(); fecha(); }, 1] : ['Viver o dia de hoje', () => { B.sfx('pop'); comeca(); }, 1]]);
    leg.querySelectorAll('.ud-l button').forEach((b, i) => { b.onclick = () => { tap(); const d = L[i], o = [['Os outros dias', () => { tap(); album(); }]]; if (!ja && pode.includes(d)) o.unshift(['Voltar a este dia', () => { som([587, 494, 392]); mudou = 1; UD.volta(G, d); passo(); }, 1]); retrato(d, 'd' + d.y); mostra(ficha(d), o); }; });
  };
  const tecla = e => { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); fecha(); } else if (e.key === 'Tab') { const f = [...tela.querySelectorAll('.ud-leg button,.ud-b,.ud-x')], i = f.indexOf(document.activeElement); e.preventDefault(); f[i < 0 && e.shiftKey ? f.length - 1 : (i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); } };
  const fecha = () => {
    if (morto) return; morto = true; aberto = null; document.removeEventListener('keydown', tecla, true); removeEventListener('resize', cabe); outros.forEach(e => { e.inert = false; }); tela.classList.add('ud-sai'); setTimeout(() => tela.remove(), quieto ? 0 : 260);
    if (G === B.G && mudou) { const l = document.getElementById('log'); if (l) l._len = -1; B.ui.render(); B.save(); } try { antes.focus({ preventScroll: true }); } catch (e) { }
  };
  cena.onclick = () => { if (segue && performance.now() - desde > 450) segue(); }; $('.ud-x').onclick = () => { tap(); fecha(); }; tela._fecha = fecha;
  document.addEventListener('keydown', tecla, true); addEventListener('resize', cabe); aberto = fecha;
  if (s.c && (s.c.v0 || s.c.y === G.year)) passo(); else { delete s.c; album(); } return tela;
};
B.css(`
.ud-tela{--ub:light-dark(#f4f9fc,#17191f);--tx:light-dark(#1e1b2e,#f4f2f8);--tx2:light-dark(#5f5b6e,#b4afc4);--card:light-dark(#fff,#2a2738);--line:light-dark(#ddd6cc,#454058);position:fixed;inset:0;z-index:380;display:flex;flex-direction:column;background:var(--ub);color:var(--tx);outline:0;font-family:var(--f-t);animation:ud-in .3s both;transition:background-color .9s,color .9s}
.ud-tela[data-l=a]{--ub:light-dark(#f1ecfb,#1d1a2b)}.ud-tela[data-l=m]{--ub:light-dark(#fff8e6,#1f1b1a)}.ud-tela[data-l=t]{--ub:light-dark(#fff0e4,#231a1b)}
.ud-tela[data-l=n]{color-scheme:dark;--cl: ;--es:initial;--ub:#171533}
.ud-tela>div{width:100%;max-width:520px;margin:0 auto}
.ud-alto{position:relative;flex:none;height:var(--m,min(43vh,78vw,390px));overflow:hidden}
.ud-cena,.ud-q{position:absolute;inset:0}.ud-s{display:block;width:100%;height:100%;--tg:0}
.ud-vem{animation:ud-in .45s both}.ud-vai{animation:ud-out .45s both}
.ud-v .ud-cena{filter:sepia(.42) saturate(.82) brightness(1.04)}
.ud-rel{position:absolute;left:10px;top:calc(8px + env(safe-area-inset-top,0px));max-width:calc(100% - 74px);box-sizing:border-box;display:flex;align-items:center;gap:9px;padding:2px 11px;border-radius:14px;background:rgba(28,22,48,.84);color:#fff}
.ud-rel[hidden]{display:none}
.ud-dg{display:flex;flex:none;font:700 21px/1.3 var(--f-t);height:1.3em;overflow:hidden}
.ud-dg i{font-style:normal;min-width:.6em;text-align:center}.ud-dg u{display:block;text-decoration:none;transition:transform .8s cubic-bezier(.3,.9,.3,1)}.ud-dg b{padding:0 1px}
.ud-rel small{font-size:12px;line-height:1.15}
.ud-x{position:absolute;right:8px;top:calc(8px + env(safe-area-inset-top,0px));width:46px;height:46px;border:0;border-radius:50%;display:grid;place-items:center;background:rgba(28,22,48,.74);color:#fff;cursor:pointer}
.ud-pe{flex:1;min-height:0;display:flex;flex-direction:column;padding:16px 18px calc(16px + env(safe-area-inset-bottom,0px));box-sizing:border-box}
.ud-tela .ud-leg,.ud-tela .ud-leg *{font-kerning:none}.ud-leg{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch}
.ud-leg p{margin:0 0 10px;font-size:19px;line-height:1.42}
@media(min-height:740px){.ud-leg p{font-size:21px}}
.ud-leg h2{margin:0 0 2px;font:700 22px/1.2 var(--f-t)}
.ud-ap .ud-rel{display:flex;align-items:baseline;gap:9px;padding:3px 11px}.ud-ap .ud-dg{font-size:19px}.ud-ap .ud-pe{padding-top:10px;padding-bottom:10px}.ud-ap .ud-leg p{margin-bottom:5px;line-height:1.32}.ud-ap .ud-era{margin-bottom:5px;padding:2px 10px}.ud-ap .ud-bt{gap:7px;padding-top:6px}.ud-ap .ud-b{min-height:46px;padding:7px 16px}
.ud-esc,.ud-era{display:inline-block;margin:0 0 10px;padding:5px 11px;border:1.5px solid transparent;border-radius:12px;font-size:14px;line-height:1.35}
.ud-esc{background:light-dark(#e2d9fb,#3f3670)}.ud-era{border:1.5px dashed var(--tx2);color:var(--tx2)}
.ud-bt{flex:none;display:grid;gap:9px;padding-top:10px}
.ud-b{min-height:52px;padding:10px 16px;border:1.5px solid var(--line);border-radius:16px;background:var(--card);color:var(--tx);font:600 17px/1.25 var(--f-t);text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent}
.ud-b:active{transform:scale(.985)}.ud-c{background:#5a48b8;border-color:#5a48b8;color:#fff;text-align:center}
.ud-tela button:focus-visible{outline:3px solid var(--sun);outline-offset:2px}
.ud-leg .ud-n{margin:0 0 8px;font:700 24px/1.2 var(--f-t)}.ud-n~h2{font-size:17px}
.ud-dt{display:block;margin:0 0 8px;font-size:13px;color:var(--tx2)}
.ud-h{list-style:none;margin:0 0 10px;padding:8px 0;border:solid var(--line);border-width:1.5px 0}
.ud-h li{display:flex;gap:12px;padding:2.5px 0;font-size:15px;line-height:1.35}.ud-h b{flex:none;min-width:3em;color:var(--tx2);font-weight:600}
.ud-leg .ud-f{margin:0 0 8px;font-size:17px;font-weight:600}.ud-f small{display:block;font-size:13px;font-weight:400;color:var(--tx2)}
.ud-leg .ud-s1{font-size:15px;color:var(--tx2)}
.ud-l{display:grid;gap:8px;padding:3px}
.ud-l button{display:grid;grid-template-columns:1fr auto;gap:2px 10px;min-height:56px;padding:10px 14px;border:1.5px solid var(--line);border-radius:14px;background:var(--card);color:var(--tx);font:15px/1.3 var(--f-t);text-align:left;cursor:pointer}
.ud-l span{font-size:13px;color:var(--tx2)}.ud-l em{grid-column:1/-1;font-style:normal;font-size:14px;color:var(--tx2)}
.ud-sai{animation:ud-out .26s both;pointer-events:none}
@keyframes ud-in{from{opacity:0}}@keyframes ud-out{to{opacity:0}}
@media(orientation:landscape) and (max-height:520px){.ud-tela{flex-direction:row}.ud-tela>.ud-alto{height:auto;flex:0 0 44%;margin:0}.ud-tela>.ud-pe{max-width:none}}
.ud-calmo *,.ud-calmo{animation:none!important;transition:none!important}
`);
})();
