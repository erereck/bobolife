/* BoboLife — Passa o celular: telas, duelos de dois dedos, imagem do fim e a porta de entrada em "Vidas prontas".
   A regra da partida está em dois.js e os textos em dois_textos.js. CARREGAR DEPOIS dos dois e de modos_tela.js. */
'use strict';
(function () {
const B = window.B, VV = B && B.sys && B.sys.dois;
if (!VV || !VV._ || !VV.T || !VV.T.J) return;
const T = VV.T, { esc, cara, lim, R, um, sobe } = VV._;
const UI = () => B.ui;
const $ = id => (typeof document !== 'undefined' && document.getElementById ? document.getElementById(id) : null);
const NOP = () => { };

let feitoCss = false;
const estilo = () => {
  if (feitoCss) return; feitoCss = true;
  B.css(`
#scr-vv{--v0:#ff5a4e;--v1:#2bb3a3;--vi:#1c1530;--vq:var(--sun);background:var(--bg);font:600 18px/1.5 var(--f-b);color:var(--tx);-webkit-user-select:none;user-select:none}
#scr-vv.q0{--vq:var(--v0)}#scr-vv.q1{--vq:var(--v1)}
#scr-vv button{font-family:var(--f-t);touch-action:manipulation}
.vv-top{flex:none;display:flex;align-items:center;gap:6px;padding:7px 8px 7px 12px;min-height:58px;background:var(--vq);color:var(--vi)}
.vv-top.dd{background:linear-gradient(100deg,var(--v0) 50%,var(--v1) 50.2%)}
.vv-top .av{width:44px;height:44px;flex:none;border-radius:50%;background:#fff;overflow:hidden;display:grid;place-items:center}
.vv-top .av svg{width:44px;height:44px;display:block}
.vv-top b{flex:1;font:600 19px/1.1 var(--f-t);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.vv-top.dd b{display:flex;justify-content:space-between;padding-right:8px}
.vv-top.dd b span{overflow:hidden;text-overflow:ellipsis;max-width:46%}
.vv-top .ib{flex:none;color:var(--vi);background:rgba(255,255,255,.34)}
.vv-b{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;display:flex;flex-direction:column;padding:18px 18px 10px}
.vv-c{margin:auto 0;width:100%;max-width:560px;align-self:center;text-align:center;display:flex;flex-direction:column;align-items:center;gap:10px}
.vv-i{font-size:52px;line-height:1.1}
.vv-tag{font:700 14.5px/1.3 var(--f-b);color:var(--tx2)}
.vv-sub{font:700 16px/1.35 var(--f-b);color:var(--tx2)}
.vv-h{font:600 25px/1.2 var(--f-t);margin:0;text-wrap:balance}
.vv-x{margin:0;font-size:18.5px;line-height:1.48;text-wrap:pretty}
.vv-n{margin:0;font:700 15px/1.4 var(--f-b);color:var(--tx2)}
.vv-avs{display:flex;justify-content:center;gap:10px}
.vv-avs>span{display:block;width:132px;height:132px;border-radius:50%;overflow:hidden;background:var(--card);border:5px solid var(--v0)}
.vv-avs>span.a1{border-color:var(--v1)}
.vv-avs.p2>span{width:112px;height:112px}
.vv-avs svg{width:100%;height:100%;display:block}
.vv-l{list-style:none;margin:0;padding:0;width:100%;display:flex;flex-direction:column;gap:10px;text-align:left}
.vv-l li{display:flex;gap:11px;align-items:flex-start;background:var(--card);border:2px solid var(--line);border-radius:16px;padding:11px 13px;font-size:17.5px;line-height:1.42}
.vv-l li>i{flex:none;min-width:34px;height:28px;border-radius:9px;background:var(--vq);color:var(--vi);font:600 16px/28px var(--f-t);text-align:center}
.vv-l li.c0{border-color:var(--v0)}.vv-l li.c1{border-color:var(--v1)}
.vv-f{flex:none;display:flex;flex-direction:column;gap:9px;padding:10px 16px calc(14px + env(safe-area-inset-bottom,0px));width:100%;max-width:560px;align-self:center}
.vv-o{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:56px;padding:9px 14px;border-radius:17px;border:2px solid var(--line);background:var(--card);color:var(--tx);font-size:17.5px;font-weight:600;line-height:1.25;text-align:center;text-wrap:balance;transition:transform .08s}
.vv-o:active{transform:translateY(2px)}
.vv-o small{font:700 13.5px/1.3 var(--f-b);color:var(--tx2);margin-top:2px}
.vv-o.pri{background:var(--vq);border-color:var(--vq);color:var(--vi);font-size:19px}
.vv-o.q0{background:var(--v0);border-color:var(--v0);color:var(--vi)}
.vv-o.q1{background:var(--v1);border-color:var(--v1);color:var(--vi)}
.vv-o.fo{background:transparent;color:var(--tx);border-width:3px}
.vv-o.fan{background:transparent;border-style:dashed;min-height:50px;font-size:16.5px}
.vv-f.par{flex-direction:row}.vv-f.par .vv-o{flex:1}
.vv-ct{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%;perspective:800px}
.vv-ct>div{border:3px solid var(--v0);border-radius:18px;background:var(--card);min-height:104px;padding:9px 9px 12px;display:flex;flex-direction:column;gap:6px;overflow:hidden}
.vv-ct>div.c1{border-color:var(--v1)}
.vv-ct small{font:600 14.5px/1.2 var(--f-t);color:var(--tx2);overflow:hidden;text-overflow:ellipsis}
.vv-ct b{margin:auto;font:600 18px/1.25 var(--f-t);overflow-wrap:anywhere}
.vv-ct>div.no{background:repeating-linear-gradient(45deg,var(--v0) 0 10px,transparent 10px 20px)}
.vv-ct>div.no.c1{background:repeating-linear-gradient(45deg,var(--v1) 0 10px,transparent 10px 20px)}
.vv-ct>div.no small{background:var(--card);border-radius:8px;padding:2px 6px;align-self:center;color:var(--tx)}
.vv-ct>div.no b{width:48px;height:48px;border-radius:50%;background:var(--card);display:grid;place-items:center;font-size:26px}
.vira .vv-ct>div{animation:vvvira .45s ease-out both}
.vira .vv-ct>div.c1{animation-delay:.12s}
.vira .vv-x,.vira .vv-dep{animation:vvsobe .5s ease-out .75s both}
@keyframes vvvira{from{transform:rotateY(90deg)}to{transform:none}}
@keyframes vvsobe{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.vv-pr{background:var(--sun);color:var(--ink);border-radius:16px;padding:12px 15px;font:600 17.5px/1.35 var(--f-t);width:100%}
.mau .vv-h{color:var(--bad)}.bom .vv-h{color:var(--good)}
.vv-rt{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%}
.vv-rt>div{background:var(--card);border:3px solid var(--v0);border-radius:18px;padding:9px 8px 11px;font:700 14.5px/1.35 var(--f-b);min-width:0}
.vv-rt>div.c1{border-color:var(--v1)}
.vv-rt .av{display:block;width:78px;height:78px;margin:0 auto 3px}
.vv-rt .av svg{width:100%;height:100%;display:block}
.vv-rt.mini .av{width:58px;height:58px}
.vv-rt b{display:block;font:600 18px/1.15 var(--f-t);overflow:hidden;text-overflow:ellipsis}
.vv-rt em{display:block;font-style:normal;color:var(--tx2)}
.vv-mt{display:flex;gap:7px;margin-top:7px}
.vv-mt span{flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;font-size:14px;line-height:1;min-width:0}
.vv-mt i{width:100%;height:8px;border-radius:5px;background:var(--bg2);overflow:hidden}
.vv-mt i::after{content:'';display:block;height:100%;width:var(--w);border-radius:5px;background:var(--tx2)}
.vv-la{display:flex;gap:5px;justify-content:center}
.vv-la i{width:24px;height:10px;border-radius:5px;background:var(--bg2);border:1px solid var(--line)}
.vv-la i.on{background:linear-gradient(90deg,var(--v0),var(--v1));border-color:transparent}
.vv-pl{font:600 17px/1.2 var(--f-t)}
.vv-in{width:100%;border:3px solid var(--vq);border-radius:16px;background:var(--card);color:var(--tx);font:600 18px/1.45 var(--f-b);padding:12px 14px;-webkit-user-select:text;user-select:text}
textarea.vv-in{height:122px;resize:none}
.vv-in.nao{animation:vvtre .3s}
@keyframes vvtre{25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}
.vv-ch{display:flex;flex-wrap:wrap;gap:7px;justify-content:center}
.vv-ch button{min-height:44px;padding:6px 13px;border-radius:22px;background:var(--bg2);color:var(--tx);font-size:15.5px;font-weight:500}
.vv-pp{width:100%;text-align:left;background:#fffdf3;color:#2a2340;border-radius:6px;padding:20px 18px 14px;font:italic 700 19px/32px var(--f-b);background-image:repeating-linear-gradient(transparent 0 31px,#cfd9ea 31px 32px);background-position:0 20px;box-shadow:0 4px 0 rgba(0,0,0,.16);white-space:pre-wrap;overflow-wrap:anywhere;transform:rotate(-.7deg);-webkit-user-select:text;user-select:text}
.vv-pp cite{display:block;text-align:right;font-style:italic}
.vv-pp.ve{background-color:#efe1bd;transform:rotate(.8deg);background-image:linear-gradient(90deg,transparent 49.6%,rgba(90,60,20,.26) 50%,transparent 50.4%),linear-gradient(transparent 49.6%,rgba(90,60,20,.26) 50%,transparent 50.4%),repeating-linear-gradient(transparent 0 31px,rgba(120,100,60,.3) 31px 32px);background-position:0 0,0 0,0 20px}
.vv-ci{width:100%;text-align:left;font-size:20px;line-height:1.5;display:flex;flex-direction:column;gap:12px;border-left:6px solid var(--vq);padding-left:14px}
.vv-ci p{margin:0}
.vv-fa{width:100%;display:flex;flex-direction:column;gap:10px}
.vv-fa p{margin:0;max-width:84%;padding:11px 15px;border-radius:18px;font:600 19px/1.3 var(--f-t);background:var(--v0);color:var(--vi);align-self:flex-start;text-align:left}
.vv-fa p.c1{background:var(--v1);align-self:flex-end}
#scr-vv.noite{--bg:#1c1838;--card:#2a2450;--bg2:#352e61;--line:#473f7c;--tx:#f6f1ff;--tx2:#c4bbe8;--good:#7fe0b0;--bad:#ff9c92}
#scr-vv.ps{background:var(--vq);color:var(--vi)}
.ps .vv-h{font-size:36px}
.ps .vv-x,.ps .vv-tag,.ps .vv-n{color:var(--vi)}
.ps .vv-tag{font-size:19px}
.ps .vv-avs>span{width:168px;height:168px;border-color:var(--vi);background:#fff}
.ps .vv-o{background:var(--vi);border-color:var(--vi);color:#fff;min-height:66px;font-size:22px}
#scr-vv.me{background:linear-gradient(100deg,var(--v0) 50%,var(--v1) 50.2%)}
.me .vv-c>div:last-child,.me .vv-cx{background:var(--card);color:var(--tx);border-radius:22px;padding:18px;width:100%}
.me .vv-avs>span{border-color:var(--vi)!important;width:122px;height:122px;background:#fff}
.vv-d{flex:1;min-height:300px;display:grid;grid-template-columns:1fr 1fr;gap:0;position:relative;touch-action:none;-webkit-touch-callout:none}
.vv-m{border:0;color:var(--vi);background:var(--v0);display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:4px;padding:14px 8px 24px;touch-action:none!important;font-size:17px;border-radius:20px 0 0 20px;min-width:0}
.vv-m.m1{background:var(--v1);border-radius:0 20px 20px 0}
.vv-m b{font:600 21px/1.1 var(--f-t);max-width:100%;overflow:hidden;text-overflow:ellipsis}
.vv-m span{font:700 15.5px/1.3 var(--f-b);min-height:42px}
.vv-m.ap{filter:brightness(1.16);box-shadow:inset 0 0 0 7px rgba(28,21,48,.5)}
.vv-al{position:absolute;left:50%;top:36%;transform:translate(-50%,-50%);width:150px;height:150px;border-radius:50%;background:#fff;color:#1c1530;border:6px solid #1c1530;display:grid;place-items:center;text-align:center;font:600 44px/1.05 var(--f-t);pointer-events:none;z-index:2;padding:6px}
.vv-al.tx{font-size:19px;line-height:1.2}
.vv-al.on{background:#ffd23d}
.vv-al.fora{font-size:24px}
.vv-cb{position:absolute;left:8%;right:8%;top:62%;height:16px;border-radius:8px;background:rgba(28,21,48,.4);pointer-events:none;z-index:2}
.vv-cb i{position:absolute;top:-9px;width:34px;height:34px;margin-left:-17px;border-radius:50%;background:#fff;border:5px solid #1c1530;left:50%}
.vv-lk{align-self:center;min-height:44px;padding:4px 14px;background:none;color:var(--tx2);font-size:15.5px;font-weight:500;text-decoration:underline}
.vv-cr{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.vv-cr>div{background:var(--card);border:3px solid var(--v0);border-radius:20px;padding:10px;display:flex;flex-direction:column;gap:8px;min-width:0}
.vv-cr>div.c1{border-color:var(--v1)}
.vv-cr .rosto{display:block;position:relative;width:104px;height:104px;margin:0 auto;padding:0;background:none}
.vv-cr .rosto svg{width:104px;height:104px;display:block}
.vv-cr .rosto em{position:absolute;right:-12px;bottom:-2px;width:36px;height:36px;border-radius:50%;background:var(--bg2);font-style:normal;font-size:18px;display:grid;place-items:center}
.vv-cr input{width:100%;min-width:0;height:46px;border:2px solid var(--line);border-radius:12px;background:var(--bg);color:var(--tx);font:600 18px var(--f-t);text-align:center;padding:0 6px}
.vv-sg{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:6px}
.vv-sg button{min-height:46px;border-radius:12px;background:var(--bg2);color:var(--tx);font-size:16.5px;font-weight:600;padding:4px}
.vv-sg button.on{background:var(--ink);color:#fff}
.vv-sg.gr button{min-height:78px;font-size:16.5px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px}
.vv-sg.gr span{font-size:26px;line-height:1.1}
.vv-q{margin:16px 2px 7px;font:600 18px/1.2 var(--f-t);text-align:left}
.vv-q small{display:block;font:700 14px/1.35 var(--f-b);color:var(--tx2);margin-top:3px}
.vv-hi{display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:var(--card);border:2px solid var(--line);border-radius:16px;padding:9px 12px;color:var(--tx);margin-bottom:8px;min-height:62px}
.vv-hi span{font-size:28px}.vv-hi b{display:block;font:600 17px/1.2 var(--f-t)}.vv-hi small{font:700 14px/1.3 var(--f-b);color:var(--tx2)}
.vv-st{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%}
.vv-st div{border:3px solid var(--v0);border-radius:16px;background:var(--card);padding:9px;font:700 15px/1.45 var(--f-b);min-width:0}
.vv-st div.c1{border-color:var(--v1)}.vv-st b{display:block;font:600 18px/1.2 var(--f-t)}
.vv-img{width:100%;max-height:56vh;object-fit:contain;border-radius:12px}
@media(max-height:700px){.vv-avs>span{width:98px;height:98px}.vv-avs.p2>span{width:88px;height:88px}.vv-i{font-size:42px}.vv-b{padding-top:12px}.vv-c{gap:8px}.vv-rt .av{width:60px;height:60px}.vv-rt.mini .av{width:44px;height:44px}textarea.vv-in{height:92px}.vv-top{min-height:0}#scr-vv:has(.vv-f>:nth-child(4)) .vv-avs{display:none}
[data-texto] #scr-vv.jg:has(.vv-f>:nth-child(3)){overflow-y:auto;overscroll-behavior:contain}[data-texto] .jg:has(.vv-f>:nth-child(3))>.vv-top{position:sticky;top:0;z-index:4}[data-texto] .jg:has(.vv-f>:nth-child(3))>.vv-b:not([style]){flex:1 0 auto;overflow:visible}
[data-texto] .jg .vv-d{min-height:210px}[data-texto] .jg .vv-al{width:104px;height:104px;top:58px;border-width:5px;--tg:0}[data-texto] .jg .vv-al.tx{font-size:16px}[data-texto] .jg .vv-cb{top:120px}[data-texto] .jg .vv-m{padding:112px 6px 10px;--tg:0}[data-texto] .jg .vv-m span{--tg:0}[data-texto] .jg>.vv-b[style] .vv-c{--tg:.04}}
`);
};

// ======================================================================
// DESENHO
// ======================================================================
let tela = 'casa', tR = 0, parar = NOP;
const agora = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());
const ab = cls => { const s = $('scr-vv'); s.className = 'scr on' + (cls ? ' ' + cls : ''); return s; };
const nm = (V, q) => V.p[q].n;
const oc = (V, q, pre) => VV.tx(V, q, '{' + (pre || 'o') + 'X}');
const avs = (V, L, v) => (L && L.length ? `<div class="vv-avs${L.length > 1 ? ' p2' : ''}" role="img" aria-label="${esc(L.map(q => nm(V, q)).join(' e '))}">${L.map(q => `<span class="a${q}">${cara(V, q, { age: v.age, bond: v.bond })}</span>`).join('')}</div>` : '');
const op = (o, i) => `<button class="vv-o ${o.c || ''}" data-op="${i}">${esc(o.t)}${o.s ? `<small>${esc(o.s)}</small>` : ''}</button>`;
const topo = (V, q) => (q == null
  ? `<header class="vv-top dd"><b><span>${esc(nm(V, 0))}</span><span>${esc(nm(V, 1))}</span></b><button class="ib" data-vv="menu" aria-label="Menu">☰</button></header>`
  : `<header class="vv-top"><span class="av">${cara(V, q)}</span><b>${esc(nm(V, q))}</b><button class="ib" data-vv="tapa" aria-label="Esconder a tela">🙈</button><button class="ib" data-vv="menu" aria-label="Menu">☰</button></header>`);
const METR = ['alegria', 'bolso', 'saúde'], MIC = ['🙂', '💰', '❤️'];
const corpo = (V, v) => {
  let h = '';
  if (v.tag) h += `<div class="vv-tag">${esc(v.tag)}</div>`;
  if (v.i && !(v.av && v.av.length)) h += `<div class="vv-i" aria-hidden="true">${v.i}</div>`;
  if (v.cls !== 'cap' || !v.ret) h += avs(V, v.av, v);
  if (v.cls === 'cap') h += `<h2 class="vv-h" style="font-size:29px">${esc(v.h)}</h2><div class="vv-sub">${esc(v.sub)}</div>`;
  else { if (v.sub && !v.falas) h += `<div class="vv-sub${v.cls === 'vira' ? ' vv-dep' : ''}" style="order:${v.cls === 'vira' ? 2 : 0}">${esc(v.sub)}</div>`; if (v.h) h += `<h2 class="vv-h">${esc(v.h)}</h2>`; }
  if (v.falas) h += `<div class="vv-fa">${v.falas.map(f => `<p class="c${f.q}">${esc(f.t)}</p>`).join('')}</div>`;
  if (v.ret) h += `<div class="vv-rt${v.mini ? ' mini' : ''}">${v.ret.map(r => `<div class="c${r.q}"><span class="av">${cara(V, r.q)}</span><b>${esc(r.n)}</b>${r.ap ? `<em>“${esc(r.ap)}”</em>` : ''}${r.L.map(x => `<div>${esc(x)}</div>`).join('')}<div class="vv-mt">${r.m.map((n, i) => `<span aria-label="${METR[i]}: ${Math.round(n)} de 100">${MIC[i]}<i style="--w:${Math.round(n)}%"></i></span>`).join('')}</div></div>`).join('')}</div>`;
  if (v.laco != null) h += `<div class="vv-sub">${v.lt ? esc(v.lt) : ''}</div><div class="vv-la" aria-hidden="true">${[0, 1, 2, 3, 4, 5, 6].map(i => `<i class="${i <= v.laco ? 'on' : ''}"></i>`).join('')}</div>`;
  if (v.pl) h += `<div class="vv-pl">Placar da rivalidade: ${esc(nm(V, 0))} ${v.pl[0]} × ${v.pl[1]} ${esc(nm(V, 1))}</div>`;
  if (v.cartas) h += `<div class="vv-ct">${v.cartas.map((t, q) => `<div class="c${q}${t == null ? ' no' : ''}"><small>${esc(nm(V, q))}</small><b>${t == null ? '?' : esc(t)}</b></div>`).join('')}</div>`;
  if (v.L) h += `<ul class="vv-l">${v.L.map(l => `<li class="${l.q != null ? 'c' + l.q : ''}">${l.a != null ? `<i aria-label="aos ${l.a} anos">${l.a}</i>` : ''}<span>${esc(l.t)}</span></li>`).join('')}</ul>`;
  if (v.cita) h += `<div class="vv-ci">${v.cita.map(t => `<p>${esc(t)}</p>`).join('')}</div>`;
  if (v.velha && v.x) h += `<p class="vv-x">${esc(v.x)}</p>`;
  if (v.papel != null) h += `<div class="vv-pp${v.velha ? ' ve' : ''}">${esc(v.papel)}<cite>${esc(v.ass)}</cite></div>`;
  if (v.x && !v.velha) h += `<p class="vv-x"${v.cls === 'vira' ? ' style="order:3"' : ''}>${esc(v.x)}</p>`;
  if (v.stats) h += `<div class="vv-st">${v.stats.map(r => `<div class="c${r.q}"><b>${esc(r.n)}</b>${r.L.map(esc).join('<br>')}</div>`).join('')}</div>`;
  if (v.inp) h += (v.inp.area ? `<textarea class="vv-in" id="vvIn" maxlength="${v.inp.max}" placeholder="${esc(v.inp.ph)}" aria-label="${esc(v.h)}"></textarea>` : `<input class="vv-in" id="vvIn" maxlength="${v.inp.max}" placeholder="${esc(v.inp.ph)}" aria-label="${esc(v.h)}" autocomplete="off" enterkeyhint="done">`) + (v.inp.chips ? `<div class="vv-ch">${v.inp.chips.map((c, i) => `<button data-chip="${i}">${esc(c.trim())}…</button>`).join('')}</div>` : '');
  if (v.pr) h += `<div class="vv-pr">${esc(v.pr)}</div>`;
  if (v.nota) h += `<p class="vv-n">${esc(v.nota)}</p>`;
  return h;
};
let atual = null;
const pinta = (som) => {
  const V = VV.cur(); parar(); parar = NOP;
  if (!V) return casa();
  tela = 'jogo';
  let v;
  try { v = VV.vm(V); } catch (e) { console.error('dois', e); V.f.shift(); VV.guarda(); return erro(); }
  atual = v; tR = agora();
  if (v.p != null && V.quem !== v.p) return passa(V, v.p);
  if (v.p == null && V.quem != null) return meio(V);
  const s = ab('jg ' + (v.p == null ? '' : 'q' + v.p) + ' ' + (v.cls || '')); s.scrollTop = 0;
  if (v.duelo) {
    s.innerHTML = topo(V, null) + `<div class="vv-b" style="overflow:hidden"><div class="vv-c" style="margin:0 0 10px;align-self:center"><h2 class="vv-h">${esc(v.h)}</h2><p class="vv-x" style="font-size:17px;line-height:1.38">${esc(v.x)}</p></div></div>`;
    parar = duelo(s.querySelector('.vv-b'), V, v.duelo, r => { VV.faz(V, 0, r); VV.guarda(); pinta('age'); });
    return;
  }
  const par2 = v.ops.length === 2 && v.ops.every(o => o.t.length < 15);
  s.innerHTML = topo(V, v.p) + `<div class="vv-b"><div class="vv-c ${v.cls || ''}">${corpo(V, v)}</div></div><div class="vv-f${par2 ? ' par' : ''}">${v.ops.map(op).join('')}</div>`;
  const k = V.f[0].k;
  if (v.cls === 'mau') B.sfx('bad'); else if (v.cls === 'bom') B.sfx('good'); else if (som) B.sfx(som);
  if (k === 'romR' && v.av) B.confetti && B.confetti(70);
  if (k === 'votosR' || k === 'fim') { B.sfx('ach'); B.confetti && B.confetti(90); }
  if (k === 'morte' || k === 'morre2') B.sfx('death');
  if (v.inp && v.inp.v == null) { const e = $('vvIn'); if (e && e.addEventListener && !v.inp.area) e.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); toca(0); } }); }
};
const erro = () => { const s = ab(''); s.innerHTML = `<div class="vv-b"><div class="vv-c"><div class="vv-i">🧦</div><h2 class="vv-h">Caiu um ponto</h2><p class="vv-x">Uma cena se perdeu no caminho. A história continua da próxima.</p></div></div><div class="vv-f"><button class="vv-o pri" data-vv="segue">Continuar</button></div>`; };

// a tela de passar: nada de segredo aqui, só de quem é a vez
const passa = (V, q, tapada) => {
  const s = ab('ps q' + q), f = V.f[0];
  if (f.es == null) { const li = T.espera.map((_, i) => i).filter(i => !V.esp.includes(i)); f.es = um(li.length ? li : [0]); V.esp = V.esp.concat(f.es).slice(-16); VV.guarda(); }
  s.innerHTML = `<div class="vv-b"><div class="vv-c">${avs(V, [q], {})}<div class="vv-tag">${tapada ? esc(um(T.cortina)) : 'Passa o celular'}</div><h2 class="vv-h">${esc(tapada ? nm(V, q) : VV.tx(V, q, '{proX}'))}</h2>${tapada ? '' : `<p class="vv-x">${esc(VV.tx(V, q, T.espera[f.es] || T.espera[0]))}</p>`}</div></div><div class="vv-f"><button class="vv-o" data-vv="sou">Sou ${esc(oc(V, q))}</button><button class="vv-lk" style="color:var(--vi)" data-vv="menu">Menu</button></div>`;
  if (!tapada) B.sfx('pop');
};
const meio = V => {
  const s = ab('me');
  s.innerHTML = `<div class="vv-b"><div class="vv-c">${avs(V, [0, 1], {})}<div class="vv-cx"><h2 class="vv-h">Celular no meio</h2><p class="vv-x">${esc(VV.tx(V, null, '{2:Os dois|As duas} olhando agora.', { A: 0 }))}</p></div></div></div><div class="vv-f"><button class="vv-o" style="background:var(--vi);border-color:var(--vi);color:#fff;font-size:20px;min-height:62px" data-vv="meio">Estamos vendo</button></div>`;
  B.sfx('pop');
};

const toca = i => {
  const V = VV.cur(), v = atual; if (!V || !v || agora() - tR < 260) return;
  const o = v.ops[i]; if (!o) return;
  if (o.f === 'img') return imagem(VV.dados().l[0]);
  if (o.f === 'novo' || o.f === 'sair') { VV.descarta(); B.sfx('tap'); return o.f === 'novo' ? novo(V) : sai(); }
  const inp = $('vvIn'), d = inp && v.inp ? inp.value : undefined;
  let ok; try { ok = VV.faz(V, i, d); } catch (e) { console.error('dois', e); V.f.shift(); ok = true; }
  if (ok === false) { if (inp) { inp.classList.remove('nao'); void inp.offsetWidth; inp.classList.add('nao'); inp.focus(); } B.sfx('bad'); return; }
  if (inp && inp.blur) inp.blur();
  VV.guarda(); pinta('tap');
};

// ======================================================================
// NO DEDO: cada um cuida de metade da tela
// ======================================================================
const duelo = (box, V, id, fim) => {
  const d = T.D[id], el = document.createElement('div'); el.style.cssText = 'flex:1;min-height:0;display:flex;flex-direction:column;gap:4px;align-self:stretch';
  el.innerHTML = `<div class="vv-d"><button class="vv-m" data-m="0"><b>${esc(nm(V, 0))}</b><span></span></button><button class="vv-m m1" data-m="1"><b>${esc(nm(V, 1))}</b><span></span></button><div class="vv-al tx" aria-live="polite"></div>${d.k === 'cabo' ? '<div class="vv-cb"><i></i></div>' : ''}</div><button class="vv-lk" data-par="1">Resolver no par ou ímpar</button>`;
  box.appendChild(el);
  const M = [...el.querySelectorAll('.vv-m')], al = el.querySelector('.vv-al'), area = el.querySelector('.vv-d'), bola = el.querySelector('.vv-cb i');
  let fase = 'pronto', vivo = true, tm = [], raf = 0, t0 = 0;
  const pr = [0, 0], dn = [0, 0], q = [0, 0], n = [0, 0], tp = [0, 0], rel = [0, 0];
  const dep = (f, ms) => { tm.push(setTimeout(() => { if (vivo) f(); }, ms)); };
  const diz = (i, t) => { M[i].querySelector('span').textContent = t; };
  const mostra = (t, c) => { al.className = 'vv-al' + (c ? ' ' + c : ''); al.textContent = t; al.style.transform = ''; };
  const acaba = (r, ms) => { if (fase === 'fim') return; fase = 'fim'; tm.forEach(clearTimeout); tm = []; clearInterval(raf); dep(() => { limpa(); fim(r); }, ms == null ? 900 : ms); };
  const conta3 = f => { fase = 'conta'; [0, 1].forEach(i => diz(i, '')); ['3', '2', '1'].forEach((x, i) => dep(() => { mostra(x); B.sfx('tap'); }, i * 620)); dep(f, 1860); };
  const seg = ms => (ms / 1000).toFixed(1).replace('.', ',') + ' s';
  // reflexo, com iscas
  const rapido = () => {
    fase = 'espera'; mostra(d.fal ? '…' : '');
    let t = R(900, 1700); const nf = d.fal ? R(2, 4) : 0; let ant = '';
    for (let i = 0; i < nf; i++) { dep(() => { let x = um(d.fal); if (x === ant) x = um(d.fal.filter(z => z !== ant)); ant = x; mostra(x); B.sfx('pop'); }, t); t += R(620, 1250); }
    if (!nf) t += R(0, 2600);
    dep(() => { fase = 'ja'; t0 = agora(); mostra(d.e, 'on'); B.sfx('good'); }, t);
  };
  const rodada = { i: 0, ds: [] };
  const junto = () => { tp[0] = tp[1] = 0; conta3(() => { fase = 'ja'; t0 = agora(); mostra('Já!', 'on'); B.sfx('good'); dep(() => { if (fase === 'ja') fechaJ(); }, 2600); }); };
  const fechaJ = () => {
    if (fase !== 'ja') return; fase = 'mostra'; tm.forEach(clearTimeout); tm = [];
    const df = tp[0] && tp[1] ? Math.round(Math.abs(tp[0] - tp[1])) : 700; rodada.ds.push(df); rodada.i++;
    mostra(df >= 700 ? 'Faltou um' : df + ' ms', 'fora' + (df < 80 ? ' on' : '')); B.sfx(df < 160 ? 'pop' : 'bad');
    [0, 1].forEach(i => diz(i, rodada.i < 3 ? (df >= 700 ? '' : tp[i] < tp[1 - i] ? 'você foi antes' : 'você foi depois') : ''));
    if (rodada.i < 3) dep(junto, 1700); else { const md = Math.round(rodada.ds.reduce((a, b) => a + b, 0) / 3); acaba({ n: md <= 65 ? 2 : md <= 170 ? 1 : 0, ms: md }, 1500); }
  };
  const cabo = () => {
    fase = 'ja'; t0 = agora(); mostra('Vai!', 'on'); [0, 1].forEach(i => diz(i, '0'));
    raf = setInterval(() => { const f = 6000 - (agora() - t0); if (f <= 0) { clearInterval(raf); const w = n[0] === n[1] ? R(0, 1) : n[0] > n[1] ? 0 : 1; mostra(nm(V, w), 'tx on'); acaba({ w, t: nm(V, 0) + ' ' + n[0] + ' × ' + n[1] + ' ' + nm(V, 1) }, 1300); } else if (f < 5200) mostra(String(Math.ceil(f / 1000))); }, 80);
  };
  let est = 0;
  const cresce = () => {
    fase = 'ja'; t0 = agora(); est = R(3600, 9600); rel[0] = rel[1] = 0; [0, 1].forEach(i => diz(i, 'segurando'));
    mostra(d.e, 'on');
    raf = setInterval(() => {
      const t = agora() - t0, tr = t / 9600;
      al.style.transform = `translate(-50%,-50%) scale(${(0.7 + tr * 0.85).toFixed(3)}) rotate(${(Math.sin(t / (90 - tr * 55)) * (1 + tr * 7)).toFixed(1)}deg)`;
      if (t >= est) { clearInterval(raf); mostra('💥', 'on'); B.sfx('bad'); const w = rel[0] ? 0 : rel[1] ? 1 : -1; [0, 1].forEach(i => { if (!rel[i]) diz(i, 'estourou na sua mão'); }); acaba({ w, t: w < 0 ? '' : nm(V, 1 - w) + ' segurou até estourar' }, 1400); }
    }, 50);
  };
  const escuro = () => { fase = 'ja'; t0 = agora(); mostra('Valendo', 'tx on'); B.sfx('good'); [0, 1].forEach(i => diz(i, 'toque aos ' + d.s + ' segundos')); dep(() => mostra('?'), 900); dep(() => { [0, 1].forEach(i => { if (!tp[i]) tp[i] = 15000; }); fechaC(); }, 15000); };
  const fechaC = () => { if (fase !== 'ja') return; const e = tp.map(t => Math.abs(t - d.s * 1000)), w = e[0] <= e[1] ? 0 : 1; [0, 1].forEach(i => diz(i, seg(tp[i]))); mostra(nm(V, w), 'tx on'); acaba({ w, t: nm(V, 0) + ': ' + seg(tp[0]) + ' · ' + nm(V, 1) + ': ' + seg(tp[1]) }, 1900); };
  const vai = () => { if (d.k === 'segura') { fase = 'pega'; mostra('Segurem', 'tx'); [0, 1].forEach(i => diz(i, 'segure o dedo aqui')); if (dn[0] && dn[1]) cresce(); return; } if (d.k === 'junto') return junto(); conta3({ rapido, cabo, conta: escuro }[d.k]); };
  const baixa = i => {
    if (!vivo || dn[i]) return; dn[i] = 1; M[i].classList.add('ap');
    if (fase === 'pronto') { pr[i] = 1; diz(i, 'pronto'); B.sfx('tap'); if (pr[0] && pr[1]) { fase = 'vai'; mostra('Vai começar', 'tx'); dep(vai, 550); } return; }
    if (d.k === 'segura') { if (fase === 'pega' && dn[0] && dn[1]) cresce(); return; }
    if (d.k === 'cabo' && fase === 'ja') { n[i]++; diz(i, String(n[i])); bola.style.left = lim(50 + (n[1] - n[0]) * 2.6, 2, 98) + '%'; return; }
    if (d.k === 'rapido') {
      if (fase === 'ja') { const ms = Math.round(agora() - t0); mostra(nm(V, i), 'tx on'); return acaba({ w: i, t: id === 'nasce' ? '' : 'em ' + ms + ' milésimos' }); }
      if (fase === 'espera') {
        q[i]++; tm.forEach(clearTimeout); tm = []; B.sfx('bad');
        if (q[i] > 1) { mostra(nm(V, 1 - i), 'tx on'); diz(i, 'queimou de novo'); return acaba({ w: 1 - i, t: nm(V, i) + ' queimou a largada duas vezes' }, 1300); }
        fase = 'queima'; mostra('Queimou!', 'tx'); diz(i, 'cedo demais'); dep(() => { diz(i, 'mais uma e perde'); rapido(); }, 1300);
      }
      return;
    }
    if (d.k === 'junto' && fase === 'ja' && !tp[i]) { tp[i] = agora(); if (tp[1 - i]) fechaJ(); return; }
    if (d.k === 'conta' && fase === 'ja' && !tp[i]) { tp[i] = agora() - t0; diz(i, 'marcado'); B.sfx('tap'); if (tp[1 - i]) fechaC(); }
  };
  const solta = i => {
    if (!vivo || !dn[i]) return; dn[i] = 0; M[i].classList.remove('ap');
    if (d.k === 'segura' && fase === 'ja' && !rel[i]) { rel[i] = agora() - t0; diz(i, 'largou aos ' + seg(rel[i])); B.sfx('pop'); if (rel[1 - i]) { clearInterval(raf); mostra(nm(V, i), 'tx on'); acaba({ w: i, t: 'Largou aos ' + seg(rel[i]) + '. Estourava aos ' + seg(est) }, 1500); } }
  };
  const TEC = { a: 0, l: 1 };
  const kd = e => { const i = TEC[(e.key || '').toLowerCase()]; if (i != null && !e.repeat) { e.preventDefault(); baixa(i); } }, ku = e => { const i = TEC[(e.key || '').toLowerCase()]; if (i != null) solta(i); };
  const nao = e => e.preventDefault();
  M.forEach((b, i) => {
    b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) { } baixa(i); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(k => b.addEventListener(k, () => solta(i)));
    b.addEventListener('contextmenu', nao);
  });
  area.addEventListener('touchstart', nao, { passive: false });
  document.addEventListener('keydown', kd); document.addEventListener('keyup', ku);
  const limpa = () => { vivo = false; tm.forEach(clearTimeout); clearInterval(raf); document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); };
  el.querySelector('[data-par]').onclick = () => { if (fase === 'fim') return; B.sfx('tap'); limpa(); fim(d.k === 'junto' ? { n: R(0, 2) } : { w: R(0, 1) }); };
  mostra('Toque no seu lado', 'tx'); [0, 1].forEach(i => diz(i, 'toque aqui quando estiver com o dedo pronto'));
  return limpa;
};
VV.duelo = duelo;

// ======================================================================
// ANTES E DEPOIS DO JOGO
// ======================================================================
let ras = null;
const RELS = [['amigos', '🧃', 'Amigos', 'Amigas', 'Um sabe tudo do outro. Quase tudo.'], ['irmaos', '👯', 'Irmãos', 'Irmãs', 'Gêmeos. A mesma barriga, a mesma mãe, a mesma panela.'], ['rivais', '⚔️', 'Rivais', 'Rivais', 'Com placar. Vale a vida inteira.']];
const falsa = o => ({ p: o.p.map(p => ({ n: p.n || '?', g: p.g, av: p.av, fe: 80 })), f: [], cap: 4, fim: null });
const novo = de => {
  tela = 'novo'; parar(); parar = NOP;
  if (de && de.p) ras = { p: de.p.map(p => ({ n: p.n.replace(/^Outr[ao] /, ''), g: p.g, av: B.avGen() })), rel: de.rel, rom: !!de.rom, cid: um(B.COUNTRIES.BR.cities) };
  if (!ras) ras = { p: [{ n: '', g: 'm', av: B.avGen() }, { n: '', g: 'f', av: B.avGen() }], rel: 'amigos', rom: false, cid: um(B.COUNTRIES.BR.cities) };
  desenhaNovo();
};
const parecidos = () => { if (ras.rel === 'irmaos') { ras.p[1].av.skin = ras.p[0].av.skin; ras.p[1].av.hair = ras.p[0].av.hair; } };
const desenhaNovo = () => {
  parecidos(); tR = agora();
  const s = ab(''), old = s.querySelector('.vv-b'), rl = old && s._novo ? old.scrollTop : 0, F = falsa(ras), ff = ras.p.every(p => p.g === 'f'), r = RELS.find(x => x[0] === ras.rel), L = VV.dados().l; s._novo = 1;
  s.innerHTML = `<header class="vv-top" style="--vq:var(--sun)"><button class="ib" data-vv="fora" aria-label="Voltar">‹</button><b>Passa o celular</b><button class="ib" data-vv="como" aria-label="Como funciona">?</button></header>
  <div class="vv-b" style="display:block"><div style="max-width:560px;margin:0 auto">
  <p class="vv-x" style="margin-bottom:12px">Duas pessoas, um celular. Duas vidas que nascem no mesmo dia e não largam uma da outra. Uns 30 minutos.</p>
  <div class="vv-cr">${ras.p.map((p, i) => `<div class="c${i}"><button class="rosto" data-vv="rosto" data-q="${i}" aria-label="Trocar o rosto">${cara(F, i, { age: 24 })}<em aria-hidden="true">🎲</em></button><input data-nome="${i}" maxlength="14" placeholder="Seu nome" aria-label="Nome da pessoa ${i + 1}" value="${esc(p.n)}" autocomplete="off"><div class="vv-sg"><button class="${p.g === 'm' ? 'on' : ''}" data-vv="sexo" data-q="${i}" data-g="m" aria-pressed="${p.g === 'm'}">Ele</button><button class="${p.g === 'f' ? 'on' : ''}" data-vv="sexo" data-q="${i}" data-g="f" aria-pressed="${p.g === 'f'}">Ela</button></div></div>`).join('')}</div>
  <div class="vv-q">O que vocês são?<small>${esc(ras.rel === 'irmaos' && ff ? r[4].replace('Gêmeos', 'Gêmeas') : ras.rel === 'amigos' && ff ? 'Uma sabe tudo da outra. Quase tudo.' : r[4])}</small></div>
  <div class="vv-sg gr">${RELS.map(x => `<button class="${ras.rel === x[0] ? 'on' : ''}" data-vv="rel" data-r="${x[0]}" aria-pressed="${ras.rel === x[0]}"><span aria-hidden="true">${x[1]}</span>${ff ? x[3] : x[2]}</button>`).join('')}</div>
  ${ras.rel === 'irmaos' ? '' : `<div class="vv-q">Pode virar romance?<small>Só na vida adulta, e só se cada um disser sim em segredo.</small></div><div class="vv-sg"><button class="${ras.rom ? '' : 'on'}" data-vv="rom" data-r="0" aria-pressed="${!ras.rom}">Nem pensar</button><button class="${ras.rom ? 'on' : ''}" data-vv="rom" data-r="1" aria-pressed="${ras.rom}">Pode</button></div>`}
  <div class="vv-q">Onde?</div><div class="vv-sg"><button data-vv="cid">📍 ${esc(ras.cid)} 🎲</button></div>
  ${L.length ? `<div class="vv-q" style="margin-top:24px">Nossas histórias</div>${L.map((h, i) => `<button class="vv-hi" data-vv="hist" data-i="${i}"><span aria-hidden="true">${h.tit.i}</span><div><b>${esc(h.tit.n)}</b><small>${esc(h.n.join(' e '))}, ${h.id2[0]} e ${h.id2[1]} anos</small></div></button>`).join('')}` : ''}
  </div></div><div class="vv-f"><button class="vv-o pri" style="--vq:var(--sun);color:var(--ink)" data-vv="nasce">Nascer</button></div>`;
  s.querySelector('.vv-b').scrollTop = rl;
  s.querySelectorAll('[data-nome]').forEach(e => { e.oninput = () => { ras.p[+e.dataset.nome].n = e.value; }; });
};
const quando = V => { const i = VV.idade(V, 0); return V.f[0] && V.f[0].k === 'fim' ? 'a história acabou, falta ver a imagem' : V.fim ? 'perto do fim' : i ? i + ' anos' : 'acabaram de nascer'; };
const casa = () => {
  const V = VV.cur(); if (!V) return novo();
  tela = 'casa'; parar(); parar = NOP; const s = ab('me'); s._novo = 0; tR = agora();
  s.innerHTML = `<header class="vv-top" style="background:none"><button class="ib" data-vv="fora" aria-label="Voltar">‹</button><b></b></header><div class="vv-b"><div class="vv-c">${avs(V, [0, 1], {})}<div class="vv-cx"><h2 class="vv-h">${esc(nm(V, 0) + ' e ' + nm(V, 1))}</h2><p class="vv-x">Vocês pararam no meio: ${esc(quando(V))}.</p></div></div></div><div class="vv-f"><button class="vv-o" style="background:var(--vi);border-color:var(--vi);color:#fff;font-size:20px;min-height:62px" data-vv="cont">Continuar</button><button class="vv-o" data-vv="outra">Começar outra</button></div>`;
};
const COMO = '<p>Um joga, passa o celular, o outro joga. O que aparece na sua vez é segredo.</p><p>Depois, celular no meio: as respostas viram juntas e um tenta pegar a mentira do outro.</p><p>O que ninguém descobrir fica guardado numa caixa. Ela abre no fim.</p>';
const como = () => UI().modal({ icon: '📱', title: 'Como funciona', html: COMO, choices: [{ t: 'Entendi' }] });
let menuAb = false;
const menu = async () => {
  if (menuAb) return; menuAb = true;
  const V = VV.cur();
  try {
    const i = await UI().modal({ icon: '⏸️', title: 'Pausa', text: 'A partida já está guardada neste ponto.', choices: [{ t: 'Voltar para o jogo' }, { t: 'Como funciona' }, { t: 'Parar por hoje' }, { t: 'Desistir desta história' }] });
    if (i === 1) await como();
    else if (i === 2) { V.quem = null; VV.guarda(); sobe(true); sai(); }
    else if (i === 3 && await UI().confirm('Desistir?', 'A história de ' + nm(V, 0) + ' e ' + nm(V, 1) + ' some, e não dá para recuperar.', 'Desistir', 'Continuar jogando', '🗑️')) { VV.descarta(); sai(); }
  } finally { menuAb = false; }
};
const sai = () => { parar(); parar = NOP; tela = 'fora'; const s = $('scr-vv'); if (s) s._novo = 0; const Q = B.sys.modos; if (Q && Q.abre) Q.abre(); else B.screens.title(); };
const historia = async i => {
  const h = VV.dados().l[i]; if (!h) return;
  const c = h.ca || ['', ''];
  const r = await UI().modal({ icon: h.tit.i, title: h.tit.n, html: `<p>${esc(h.n[0])} (${h.id2[0]} anos) e ${esc(h.n[1])} (${h.id2[1]} anos), ${esc(h.cid)}.</p>${[0, 1].map(q => (c[q] ? `<div class="vv-pp" style="margin:12px 0;font-size:17px">${esc(c[q])}<cite>${esc(h.n[q])}, aos 17</cite></div>` : '')).join('')}`, choices: [{ t: 'Ver a imagem' }, { t: 'Apagar esta história' }, { t: 'Fechar' }] });
  if (r === 0) return imagem(h);
  if (r === 1 && await UI().confirm('Apagar?', 'A história e as duas cartas somem daqui.', 'Apagar', 'Cancelar', '🗑️')) { const d = VV.dados(), h = d.l.splice(i, 1)[0]; if (h) d.x = (d.x || []).concat(h.id).slice(-60); VV.guarda(); desenhaNovo(); }
};

const TOQUE = {
  menu, como, fora: () => { B.sfx('tap'); sai(); }, segue: () => pinta('tap'),
  sou: () => { const V = VV.cur(); if (!V || agora() - tR < 260) return; const v = VV.vm(V); V.quem = v.p; VV.guarda(); pinta('tap'); },
  meio: () => { const V = VV.cur(); if (!V || agora() - tR < 260) return; V.quem = null; VV.guarda(); pinta('tap'); },
  tapa: () => { const V = VV.cur(); if (V && atual && atual.p != null) { guardaTexto(); V.quem = null; VV.guarda(); tR = agora(); passa(V, atual.p, true); } },
  cont: () => { const V = VV.cur(); if (V) V.quem = null; pinta('age'); },
  outra: async () => { if (await UI().confirm('Começar outra?', 'A história que está no meio some.', 'Começar outra', 'Cancelar', '👶')) { VV.descarta(); novo(); } },
  rosto: t => { ras.p[+t.dataset.q].av = B.avGen(); if (ras.rel === 'irmaos') ras.p[0].av = Object.assign({}, ras.p[0].av, { skin: ras.p[+t.dataset.q].av.skin, hair: ras.p[+t.dataset.q].av.hair }); B.sfx('pop'); desenhaNovo(); },
  sexo: t => { ras.p[+t.dataset.q].g = t.dataset.g; B.sfx('tap'); desenhaNovo(); },
  rel: t => { ras.rel = t.dataset.r; B.sfx('tap'); desenhaNovo(); },
  rom: t => { ras.rom = t.dataset.r === '1'; B.sfx('tap'); desenhaNovo(); },
  cid: () => { ras.cid = um(B.COUNTRIES.BR.cities.filter(c => c !== ras.cid)); B.sfx('tap'); desenhaNovo(); },
  hist: t => { B.sfx('tap'); historia(+t.dataset.i); },
  nasce: () => { if (agora() - tR < 200) return; const s = $('scr-vv'); s._novo = 0; VV.dados().cur = VV.nova(ras); ras = null; VV.guarda(); pinta('ach'); }
};
// se alguém estava escrevendo e a tela foi coberta, o texto volta depois
let rasT = null;
const guardaTexto = () => { const e = $('vvIn'), V = VV.cur(); rasT = e && V ? { s: V.f[0], t: e.value } : null; };
const voltaTexto = () => { const e = $('vvIn'), V = VV.cur(); if (rasT && e && V && rasT.s === V.f[0]) e.value = rasT.t; rasT = null; };

const monta = () => {
  estilo();
  let s = $('scr-vv');
  if (!s || !s.dataset) {
    s = document.createElement('section'); s.id = 'scr-vv'; s.className = 'scr';
    const antes = $('sheet'), app = $('app'); if (antes && antes.parentNode === app) app.insertBefore(s, antes); else app.appendChild(s);
    s.addEventListener('click', e => {
      const o = e.target.closest('[data-op]'); if (o) return toca(+o.dataset.op);
      const c = e.target.closest('[data-chip]'); if (c) { const i = $('vvIn'), t = atual && atual.inp && atual.inp.chips[+c.dataset.chip]; if (i && t) { i.value = (i.value && !/\s$/.test(i.value) ? i.value + ' ' : i.value) + t; i.focus(); B.sfx('tap'); } return; }
      const t = e.target.closest('[data-vv]'); if (!t) return; const f = TOQUE[t.dataset.vv]; if (f) f(t);
      if (t.dataset.vv === 'sou') voltaTexto();
    });
    // quem sai do navegador no meio do segredo volta numa tela coberta
    document.addEventListener('visibilitychange', () => { const V = VV.cur(); if (document.hidden && UI().cur === 'vv' && tela === 'jogo' && V && atual && atual.p != null && V.quem === atual.p) TOQUE.tapa(); });
  }
  try {
    const M = B.music && B.music.T;
    if (M && M.moodFor && !M.moodFor._vv) { const m0 = M.moodFor; M.moodFor = function (st) { if (st && st.screen === 'vv') { const V = VV.cur(), c = V ? V.cap : 0; return tela !== 'jogo' || !V ? 'title' : V.fim ? 'elder' : c < 3 ? 'kid' : c === 3 ? 'teen' : c < 8 ? 'adult' : 'elder'; } return m0.apply(this, arguments); }; M.moodFor._vv = true; }
  } catch (e) { }
  return s;
};
VV.abre = () => {
  if (typeof document === 'undefined' || !$('app')) return;
  monta(); UI().close(); UI().show('vv');
  casa();
  VV.desce().then(ok => { if (ok && UI().cur === 'vv' && tela !== 'jogo') casa(); }).catch(NOP);
};
VV.pinta = pinta;

// ======================================================================
// A IMAGEM
// ======================================================================
const CW = 1080, CH = 1350, INK = '#1c1530', C0 = '#ff5a4e', C1 = '#2bb3a3', FT = "Fredoka, 'Trebuchet MS', sans-serif", FB = "Nunito, 'Segoe UI', sans-serif";
const rosto = (h, q) => new Promise(res => {
  let url = null, fim = false; const fin = im => { if (fim) return; fim = true; if (url) setTimeout(() => URL.revokeObjectURL(url), 2000); res(im); };
  try {
    const V = { p: h.n.map((n, i) => ({ n, g: h.g[i], av: h.av[i], fe: 85 })), f: [], cap: 8, fim: null };
    let svg = cara(V, q, { age: Math.min(h.id2[q], 76), bond: 95 }); const i = svg.indexOf('<svg'), j = svg.lastIndexOf('</svg>'); if (i < 0 || j < 0) return fin(null);
    svg = svg.slice(i, j + 6); const cab = svg.slice(0, svg.indexOf('>')); let c2 = cab.replace(/\s(width|height)="[^"]*"/g, ''); if (!/xmlns=/.test(c2)) c2 = c2.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    svg = c2.replace('<svg', '<svg width="480" height="480"') + svg.slice(cab.length);
    url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
    const im = new Image(); im.onload = () => fin(im); im.onerror = () => fin(null); setTimeout(() => fin(null), 3000); im.src = url;
  } catch (e) { fin(null); }
});
const cabe = (x, t, w, a, b, p, f) => { let s = a; do { x.font = `${p} ${s}px ${f}`; if (x.measureText(t).width <= w) break; s -= 2; } while (s > b); return s; };
const quebra = (x, t, w, m) => { const L = []; let l = ''; String(t).split(' ').forEach(p => { const z = l ? l + ' ' + p : p; if (x.measureText(z).width > w && l) { L.push(l); l = p; } else l = z; }); if (l) L.push(l); if (L.length > m) { L.length = m; L[m - 1] = L[m - 1].replace(/\s*\S*$/, '…'); } return L; };
const rr = (x, a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
const NREL = h => { const ff = h.g[0] === 'f' && h.g[1] === 'f', mm = h.g[0] === 'm' && h.g[1] === 'm'; return h.cas ? (ff ? 'CASADAS' : 'CASADOS') : { amigos: ff ? 'AMIGAS' : 'AMIGOS', irmaos: ff ? 'IRMÃS GÊMEAS' : 'IRMÃOS GÊMEOS', rivais: 'RIVAIS' }[h.rel]; };
const quadro = async (h, comRosto) => {
  try { if (document.fonts && document.fonts.load) await Promise.race([Promise.all(['600 80px Fredoka', '800 40px Nunito', '700 32px Nunito'].map(s => document.fonts.load(s))), new Promise(r => setTimeout(r, 1500))]); } catch (e) { }
  const ims = comRosto ? await Promise.all([rosto(h, 0), rosto(h, 1)]) : [null, null];
  const cv = document.createElement('canvas'); cv.width = CW; cv.height = CH; const x = cv.getContext('2d');
  x.fillStyle = C0; x.fillRect(0, 0, CW, CH); x.fillStyle = C1; x.beginPath(); x.moveTo(CW * 0.6, 0); x.lineTo(CW, 0); x.lineTo(CW, CH); x.lineTo(CW * 0.4, CH); x.closePath(); x.fill();
  x.lineWidth = 16; x.strokeStyle = INK; x.strokeRect(8, 8, CW - 16, CH - 16);
  x.textAlign = 'center'; x.fillStyle = INK; x.font = `800 30px ${FB}`; x.fillText(NREL(h) + ' · ' + h.cid.toUpperCase(), CW / 2, 78);
  [0, 1].forEach(q => {
    const cx = q ? 782 : 298, cy = 270, r = 158;
    x.fillStyle = INK; x.beginPath(); x.arc(cx + 10, cy + 12, r + 6, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
    if (ims[q]) { x.save(); x.beginPath(); x.arc(cx, cy, r - 3, 0, 7); x.clip(); x.drawImage(ims[q], cx - r, cy - r + 6, r * 2, r * 2); x.restore(); } else { x.fillStyle = INK; x.font = `600 150px ${FT}`; x.fillText(h.n[q][0].toUpperCase(), cx, cy + 54); }
    x.lineWidth = 10; x.strokeStyle = INK; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke();
    x.fillStyle = INK; cabe(x, h.n[q], 420, 66, 34, 600, FT); x.fillText(h.n[q], cx, 508);
    x.font = `800 32px ${FB}`; x.fillText((h.ap[q] ? '“' + h.ap[q] + '”, ' : '') + h.id2[q] + ' anos', cx, 554, 440);
  });
  x.fillStyle = INK; rr(x, 68, 604, 960, 262, 40); x.fill(); x.fillStyle = '#fff'; rr(x, 60, 594, 960, 262, 40); x.fill(); x.lineWidth = 7; x.stroke();
  x.fillStyle = INK; x.font = `700 38px ${FB}`; const lt = quebra(x, h.tit.t, 860, 3), y0 = 725 - (58 + lt.length * 48) / 2, tt = h.tit.i + ' ' + h.tit.n;
  lt.forEach((l, i) => x.fillText(l, CW / 2, y0 + 106 + i * 48)); cabe(x, tt, 880, 66, 36, 600, FT); x.fillText(tt, CW / 2, y0 + 46);
  
  [0, 1].forEach(q => {
    const a = 60 + q * 490, c = h.c[q], L = [h.job[q], c[0] + (c[0] === 1 ? ' mentira' : ' mentiras'), c[2] >= c[3] && c[2] ? c[2] + (c[2] === 1 ? ' bondade escondida' : ' bondades escondidas') : c[3] ? 'aprontou ' + c[3] + (c[3] === 1 ? ' vez' : ' vezes') : c[4] + (c[4] === 1 ? ' duelo ganho' : ' duelos ganhos')].filter(Boolean);
    x.fillStyle = INK; rr(x, a + 7, 905, 470, 210, 32); x.fill(); x.fillStyle = '#fffdf3'; rr(x, a, 896, 470, 210, 32); x.fill(); x.lineWidth = 6; x.stroke();
    x.fillStyle = INK; L.slice(0, 3).forEach((l, i) => { cabe(x, l, 420, i ? 35 : 40, 24, i ? 700 : 600, i ? FB : FT); x.fillText(l, a + 235, 962 + i * 56); });
  });
  const m = (h.met || '|').split('|');
  x.font = `600 56px ${FT}`; const w0 = x.measureText(m[0]).width, w1 = x.measureText(m[1]).width, wt = w0 + w1 + 96, xa = (CW - wt) / 2;
  x.fillStyle = '#ffd23d'; rr(x, xa, 1144, wt, 86, 43); x.fill(); x.lineWidth = 6; x.strokeStyle = INK; x.stroke();
  const xm = xa + 42 + w0 + 6; x.setLineDash([9, 8]); x.beginPath(); x.moveTo(xm + 6, 1144); x.lineTo(xm - 6, 1230); x.stroke(); x.setLineDash([]);
  x.fillStyle = INK; x.textAlign = 'left'; x.fillText(m[0], xa + 38, 1206); x.fillText(m[1], xm + 12, 1206);
  x.font = `700 54px ${FT}`; const b0 = x.measureText('bobo').width, b1 = x.measureText('life').width; x.font = `700 32px ${FB}`; const xb = (CW - b0 - b1 - 22 - x.measureText(B.ONDE).width) / 2; x.fillText(B.ONDE, xb + b0 + b1 + 22, 1303); x.font = `700 54px ${FT}`; x.fillText('bobo', xb, 1304); x.fillStyle = '#fff'; x.fillText('life', xb + b0, 1304);
  return cv;
};
VV.quadro = quadro;
let des = false;
const imagem = async h => {
  if (!h || des) return; des = true; UI().toast('Revelando a foto…', '🖼️');
  try {
    let cv = await quadro(h, true), url; try { url = cv.toDataURL('image/png'); } catch (e) { cv = await quadro(h, false); url = cv.toDataURL('image/png'); }
    const nome = 'bobolife-' + (h.n.join('-e-').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]+/g, '-').toLowerCase() || 'dois') + '.png';
    let file = null; const blob = await new Promise(r => { try { cv.toBlob(r, 'image/png'); } catch (e) { r(null); } });
    if (blob) try { file = new File([blob], nome, { type: 'image/png' }); } catch (e) { file = null; }
    let pode = false; try { pode = !!(file && navigator.canShare && navigator.share && navigator.canShare({ files: [file] })); } catch (e) { pode = false; }
    const ch = (pode ? [{ t: 'Mandar para alguém', k: 'm' }] : []).concat(blob ? [{ t: 'Baixar a imagem', k: 'b' }] : [], [{ t: 'Fechar', k: 'f' }]);
    const i = await UI().modal({ icon: '', title: h.tit.n, html: `<img class="vv-img" src="${esc(url)}" alt="${esc('Imagem da história de ' + h.n.join(' e ') + ': ' + h.tit.n + '. ' + h.tit.t)}"><p style="font-size:14.5px;margin:8px 0 0">Se preferir, segure o dedo na imagem para salvar.</p>`, choices: ch.map(c => ({ t: c.t })) });
    const k = ch[i] && ch[i].k;
    if (k === 'm') { try { await navigator.share({ files: [file], text: B.convida(h.n.join(' e ') + ': ' + h.tit.n + '. ' + h.tit.t) }); } catch (e) { } }
    if (k === 'b') { const a = document.createElement('a'), u = URL.createObjectURL(blob); a.href = u; a.download = nome; a.rel = 'noopener'; a.style.display = 'none'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 8000); }
  } catch (e) { console.error('dois imagem', e); UI().toast('A foto não saiu. Tenta de novo.', '⚠️'); } finally { des = false; }
};

// ======================================================================
// A PORTA: um cartão em "Vidas prontas"
// ======================================================================
const ARTE = '<svg viewBox="0 0 320 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M0 0h172l-24 140H0z" fill="#ff5a4e"/><path d="M172 0h148v140H148z" fill="#2bb3a3"/><g stroke="#1c1530" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M22 140q4-42 46-42t48 42z" fill="#ffd23d"/><circle cx="68" cy="66" r="33" fill="#f2b98c"/><path d="M36 60q2-32 34-32t32 28q-16 2-26-10-14 14-40 14z" fill="#3a2418"/><path d="M204 140q4-42 48-42t46 42z" fill="#fff"/><circle cx="252" cy="66" r="33" fill="#8a5a3a"/><path d="M219 74q-8-46 33-46t33 46q-6-24-22-28-22 8-44 28z" fill="#1c1530"/><path d="M80 66v5M94 66v5M226 66v5M240 66v5" fill="none" stroke-width="6"/><path d="M80 83q8 7 16 0M224 82q8 8 16 0" fill="none"/><path d="M112 122q18-4 28-18M208 122q-18-4-28-18" fill="none" stroke-width="13"/><path d="M112 122q18-4 28-18" fill="none" stroke="#f2b98c" stroke-width="7"/><path d="M208 122q-18-4-28-18" fill="none" stroke="#8a5a3a" stroke-width="7"/><rect x="138" y="58" width="44" height="66" rx="9" fill="#1c1530"/><rect x="144" y="66" width="32" height="48" rx="4" fill="#fff" stroke="none"/></g><text x="160" y="101" text-anchor="middle" font-size="30" font-weight="700" font-family="Fredoka,sans-serif" fill="#1c1530">?</text></svg>';
const porta = () => {
  const s = $('scr-ql'), bx = s && s.querySelector && s.querySelector('.ql-b'); if (!bx || !bx.querySelector || bx.querySelector('[data-vv]')) return;
  const V = VV.cur(), n = VV.dados().n || 0, st = bx.scrollTop, d = document.createElement('div');
  const sub = V ? `Continuar: ${nm(V, 0)} e ${nm(V, 1)}, ${quando(V)}.` : 'Duas pessoas no mesmo celular, duas vidas que se cruzam. Cada um joga um pedaço e passa.';
  d.innerHTML = `<div class="ql-h">Para jogar em dupla<small>${n ? (n === 1 ? 'uma história terminada' : n + ' histórias terminadas') : 'uns 30 minutos'}</small></div><div class="ql-g"><button class="ql-c lar" data-vv="entra"><span class="ar">${ARTE}</span><b>Passa o celular</b><span class="f">${esc(sub)}</span></button></div>`;
  const hs = bx.querySelectorAll('.ql-h'), tras = B.sys.modos.TRAS; bx.insertBefore(d, (tras && hs[1]) || hs[0] || null);
  d.querySelector('[data-vv]').onclick = () => { B.sfx('tap'); VV.abre(); };
  bx.scrollTop = st;
};
const Q = B.sys.modos;
if (Q && Q.abre && !Q.abre._vv) { const a0 = Q.abre; Q.abre = function () { const r = a0.apply(this, arguments); try { porta(); } catch (e) { console.error('dois porta', e); } return r; }; Q.abre._vv = true; }
})();
