/* BoboLife — Baralho na mesa (bj_): as cartas desenhadas, a mesa e a caderneta. CARREGAR DEPOIS de baralho.js.
   BJ.mesa(p) abre a tela cheia. Sair a qualquer hora não perde nada: a partida mora em G.bj.j e a pessoa espera.
   O cacoete aparece na linha de gesto, com o mesmo tamanho e a mesma cor de qualquer outro gesto. Nada na tela pode denunciar qual é qual. */
'use strict';
(function () {
const B = window.B, BJ = B && B.sys && B.sys.baralho; if (!BJ || !BJ.nova) return;
const X = BJ.X, UI = () => B.ui, esc = s => B.esc(String(s == null ? '' : s)), cap = s => (s ? s[0].toUpperCase() + s.slice(1) : s), N = p => B.first(p), CH = p => Math.random() < p;
const DOM = typeof document !== 'undefined' && !!document.head && typeof document.createElement === 'function';
BJ.podeTela = () => { try { return DOM && !!document.body && document.body.children.length > 0 && !!document.getElementById('app') && !!document.createElement('div').querySelector; } catch (e) { return false; } };

// ---------- as cartas ----------
const NP = ['M0-10Q3-4 7.5 0 3 4 0 10-3 4-7.5 0-3-4 0-10Z', 'M0-10C4-5 9-2 9 3 9 8 3 8.5 1 5 1 7.5 2 9 4 10H-4C-2 9-1 7.5-1 5-3 8.5-9 8-9 3-9-2-4-5 0-10Z', 'M0 9.5C-5 5-9 1-9-4-9-8-6-9-4.5-9-2-9-.5-7.5 0-5.5 .5-7.5 2-9 4.5-9 6-9 9-8 9-4 9 1 5 5 0 9.5Z', 'M0-10a4.7 4.7 0 0 1 3.6 7.7A4.7 4.7 0 1 1 1 4.5C1 7 2 9 4 10H-4C-2 9-1 7-1 4.5a4.7 4.7 0 1 1-2.6-6.8A4.7 4.7 0 0 1 0-10Z'];
const COR = ['#c9302c', '#1f2036', '#c9302c', '#1f2036'];
const np = (n, x, y, s, r = 0, ex = '') => `<path d="${NP[n]}" transform="translate(${x} ${y}) rotate(${r}) scale(${s})" fill="${COR[n]}" ${ex}/>`;
const PIP = { 0: [[25, 26], [41, 26], [25, 66], [41, 66]], 1: [[25, 26], [41, 26], [33, 46], [25, 66], [41, 66]], 2: [[25, 26], [41, 26], [25, 46], [41, 46], [25, 66], [41, 66]], 3: [[25, 26], [41, 26], [33, 36], [25, 46], [41, 46], [25, 66], [41, 66]], 8: [[32, 28], [32, 64]], 9: [[32, 25], [32, 46], [32, 67]] };
// dama, valete e rei: metade de cima, repetida de cabeça para baixo
const FIG = (v, n) => {
  const V = n === 0 || n === 2, a = V ? '#c9302c' : '#2d4a86', b = V ? '#2d4a86' : '#c9302c', o = '#eab63c', p = '#f3c9a0', c = v === 6 ? (V ? '#a9642c' : '#5b5560') : V ? '#d98d33' : '#3a2a26';
  const rosto = `<circle cx="32" cy="29" r="7" fill="${p}"/><path d="M29.5 28.5v1M34.5 28.5v1" stroke="#2a2030" stroke-width="1.5" stroke-linecap="round"/>`, corpo = `<path d="M17 46q1-9 10-10l5 4 5-4q9 1 10 10Z" fill="${a}"/><path d="M28 36.5 32 46l4-9.5-4 3Z" fill="${o}"/><path d="M19 46q1-6 5-7M45 46q-1-6-5-7" stroke="${b}" stroke-width="1.8" fill="none"/>`;
  if (v === 4) return `<path d="M23 41V27q0-9 9-9t9 9v14Z" fill="${c}"/>${corpo}${rosto}<path d="M25 26q7-1 9-5 3 5 5 5-1-8-7-8t-7 8Z" fill="${c}"/><path d="M26 19l2.5 2L32 16l3.5 5L38 19l-1 4H27Z" fill="${o}"/><path d="M30 32.5q2 1.6 4 0" stroke="#b03a3a" stroke-width="1.4" fill="none" stroke-linecap="round"/><circle cx="43" cy="38" r="2.6" fill="${b}"/><circle cx="43" cy="38" r="1" fill="${o}"/>`;
  if (v === 5) return `<path d="M24 34v-8h16v8l-2 2H26Z" fill="${c}"/>${corpo}${rosto}<path d="M23 25q1-8 10-8 8 0 9 6l-3 2Z" fill="${b}"/><path d="M38 19q8-6 9 1-4 1-8 3Z" fill="${o}"/><path d="M30 32.8q2.5 1 4-.6" stroke="#8a4a3a" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
  return `${corpo}${rosto}<path d="M25 29q0 11 7 11t7-11q-2 3-4 2.5-3-1-6 0-2 .5-4-2.5Z" fill="${c}"/><path d="M30.5 34h3" stroke="#6b2a2a" stroke-width="1.3" stroke-linecap="round"/><path d="M23.5 24 22 14l5 4 5-6 5 6 5-4-1.5 10Z" fill="${o}"/><circle cx="32" cy="20" r="1.7" fill="${b}"/>`;
};
// verso e frente de quem entrou no lugar da carta que sumiu
const MT = [
  '<rect width="64" height="92" rx="4" fill="#e9b949"/><rect y="78" width="64" height="14" fill="#6b4630"/><path d="M0 81h64M0 85h64M0 89h64" stroke="#3f281b" stroke-width="1.5" stroke-dasharray="2 2"/><path d="M-4 0h30L10 78H-4Z" fill="#c9302c"/>',
  '<rect width="64" height="92" rx="4" fill="#f4f7f6"/><rect y="10" width="64" height="13" fill="#2f9c8f"/><rect y="80" width="64" height="4" fill="#2f9c8f"/><text x="32" y="19.5" font-size="5.6" font-weight="800" text-anchor="middle" fill="#fff">TOMAR COM ÁGUA</text>',
  '<rect x="1" y="1" width="62" height="90" fill="#f1e6cf" stroke="#f1e6cf" stroke-width="4" stroke-dasharray="3 2"/><text x="32" y="84" font-size="6.5" font-style="italic" text-anchor="middle" fill="#7a6a52">não sei quem é</text>'
];
const XADREZ = [18, 32, 46, 60].map(a => `M4 ${a} ${a} 4M${a} 88 60 ${a + 28}M4 ${a} ${64 - a + 28 > 60 ? 60 : 92 - a} 88M${a} 4 60 ${64 - a}`).join('') + 'M4 88 60 32M4 74 60 18M4 18 60 74M4 4 60 60';
const carta = BJ.carta = (c, o = {}) => {
  const n = c & 3, v = c >> 2, base = 'viewBox="0 0 64 92" aria-hidden="true"';
  if (o.m != null) { // material: a frente é um valor escrito à caneta
    const m = MT[o.m] || MT[0]; if (o.verso) return `<svg ${base} class="bjc">${m}${o.m === 0 ? '<text x="40" y="36" font-size="15" font-weight="800" text-anchor="middle" fill="#7c1d1a" transform="rotate(-8 40 36)">TOCO</text><path d="M38 66q-8-9 1-19 0 6 4 8 3 6-5 11Z" fill="#c9302c"/>' : ''}</svg>`;
    return `<svg ${base} class="bjc">${m}<rect x="7" y="${o.m === 1 ? 27 : 17}" width="50" height="${o.m === 1 ? 49 : 57}" rx="3" fill="#fffbf0" opacity=".9"/><g transform="rotate(-4 32 46)"><text x="21" y="58" font-size="${v === 4 || v === 6 ? 27 : 31}" font-weight="600" text-anchor="middle" fill="#28399a" style="font-family:'Segoe Print','Bradley Hand','Comic Sans MS',cursive">${BJ.VAL[v]}</text><path d="${NP[n]}" transform="translate(43 48) scale(1.05)" fill="none" stroke="#28399a" stroke-width="2.2" stroke-linejoin="round"/></g></svg>`;
  }
  if (o.verso) return `<svg ${base} class="bjc"><rect x=".5" y=".5" width="63" height="91" rx="6" fill="#fffaf0" stroke="#cfc3a8"/><rect x="4" y="4" width="56" height="84" rx="4" fill="#a83a35"/><path d="${XADREZ}" stroke="#fff" stroke-opacity=".3" stroke-width="1.3"/><circle cx="32" cy="46" r="10" fill="#fffaf0"/>${np(3, 32, 46, 0.6, 0)}</svg>`;
  const canto = `<text x="9.5" y="17" font-size="17" font-weight="700" text-anchor="middle" fill="${COR[n]}">${BJ.VAL[v]}</text>${v < 4 ? '' : np(n, 9.5, 25, 0.5)}`;
  const meio = v === 7 ? np(n, 32, 46, 1.9) + (n === 1 ? '<circle cx="32" cy="47" r="4" fill="none" stroke="#fffaf0" stroke-width="1.5"/>' : '') : PIP[v] ? PIP[v].map(([x, y]) => np(n, x, y, PIP[v].length < 4 ? 0.8 : 0.66, y > 46 ? 180 : 0)).join('') : `<rect x="16" y="11" width="32" height="70" rx="3" fill="${v === 5 ? '#f6ecd2' : '#fbf1da'}" stroke="#d9c79c"/>${[0, 180].map(r => `<g transform="rotate(${r} 32 46)">${FIG(v, n)}</g>`).join('')}`;
  return `<svg ${base} class="bjc"><rect x=".5" y=".5" width="63" height="91" rx="6" fill="${o.velho ? '#f8edd3' : '#fffdf8'}" stroke="#cfc3a8"/>${meio}${canto}<g transform="rotate(180 32 46)">${canto}</g></svg>`;
};
// risquinhos: quatro em pé e um atravessado
const risco = (n, cor = '#28399a') => { const m = Math.min(n, 40); let s = 'M0 0'; for (let i = 0; i < m; i++) { const k = i / 5 | 0, x = (k % 4) * 32 + 4, y = (k / 4 | 0) * 25 + 3, z = i % 5, t = i * 7 % 5 - 2; s += z < 4 ? `M${x + z * 6} ${y + t * 0.5}l${t * 0.4} 17` : `M${x - 4} ${y + 13 + t}l27-9`; } return `<svg viewBox="0 0 130 ${Math.max(1, Math.ceil(m / 20)) * 25}" class="bjr" aria-hidden="true"><path d="${s}" fill="none" stroke="${cor}" stroke-width="2" stroke-linecap="round"/></svg>`; };
const IC = { x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/></svg>' };

// --w é a largura das cartas em cada lugar. A letra maior vem de conforto.js; aqui ela só cresce menos, para a mesa caber
if (DOM) B.css(`
.bj{position:fixed;inset:0;z-index:400;background:var(--pano) radial-gradient(110% 70% at 50% 40%,rgba(255,255,255,.06),rgba(0,0,0,.34));color:#fff;overflow:auto;outline:0;overscroll-behavior:contain;-webkit-user-select:none;user-select:none;font-family:var(--f-b)}
.bj-i{max-width:460px;min-height:100%;margin:0 auto;display:flex;flex-direction:column;padding:max(6px,env(safe-area-inset-top)) 12px max(10px,env(safe-area-inset-bottom));box-sizing:border-box}
.bj-t{display:flex;align-items:center;gap:8px;min-height:46px}.bj-t p{flex:1;margin:0;text-align:center;font:600 14px/1.2 var(--f-t)}.bj-t button{width:44px;height:44px;border-radius:50%;background:rgba(0,0,0,.24);color:#fff;display:grid;place-items:center;font:700 20px var(--f-t)}.bj-t svg{width:20px}
.bj-c,.bj-ini{flex:1;display:flex;flex-direction:column;gap:6px}.bjc{display:block;width:var(--w);height:auto;border-radius:8px}.bj .bjc{box-shadow:0 2px 6px rgba(0,0,0,.35)}
.bj .av{width:var(--a);height:var(--a);flex:none}.bj .av svg{width:100%;height:100%}.bj-op{--a:66px;display:flex;gap:10px;align-items:flex-start;min-height:96px}
.bj-bl{flex:1;min-width:0}.bj-f{position:relative;margin:4px 0 0;background:#fffdf6;color:#1e1b2e;border-radius:16px;padding:9px 13px;font:700 16px/1.28 var(--f-b);width:fit-content;max-width:100%;box-sizing:border-box}.bj-f.gr{font-size:20px}
.bj-f:before{content:"";position:absolute;left:-7px;top:17px;border:7px solid transparent;border-left:0;border-right-color:#fffdf6}.bj-ini .bj-f:before{left:calc(50% - 7px);top:-7px;border:7px solid transparent;border-top:0;border-bottom-color:#fffdf6}
.bj-g{margin:5px 2px 0;font:italic 400 14.5px/1.25 var(--f-b);min-height:18px}
.bj-v{--w:34px;display:flex;justify-content:center;gap:5px;min-height:calc(var(--w)*1.44)}
.bj-pl{display:flex;align-items:center;justify-content:space-between;gap:8px;font:600 13px var(--f-t);background:rgba(0,0,0,.2);border-radius:14px;padding:7px 11px}.bj-pl b{font-size:19px}.bj-pl .d{text-align:right}.bj-pl span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:110px}
.bj-pl .bj-fe{display:flex;flex-wrap:wrap;gap:3px;max-width:112px;margin-top:3px}.bj-pl .d .bj-fe{justify-content:flex-end}.bj-fe i{width:13px;height:9px;border-radius:55% 45% 60% 40%;background:rgba(255,255,255,.2)}.bj-fe i:nth-child(2n){transform:rotate(-14deg)}.bj-fe i.s{background:#6b2d1c;box-shadow:inset 2px 2px 0 #a75a3b}
.bj-vl{text-align:center;flex:none;background:#ffc83d;color:#1e1b2e;border-radius:12px;padding:4px 11px}.bj-vl b{display:block;font-size:22px;line-height:1}.bj-vl.pe{background:#ff6a5e}
.bj-m{--w:74px;flex:1;display:flex;align-items:center;justify-content:center;gap:16px;min-height:calc(var(--w)*1.86);position:relative}.bj-s{width:var(--w);border-radius:8px}.bj-vz{aspect-ratio:16/23;border:2px dashed rgba(255,255,255,.28);box-sizing:border-box}
.bj-s.e1{transform:rotate(4deg) translateY(-7px)}.bj-s.e0{transform:rotate(-5deg) translateY(7px)}.bj-s.pr{opacity:.55}.bj .g .bjc{box-shadow:0 0 0 3px #ffc83d,0 6px 14px rgba(0,0,0,.4)}
.bj-vi{text-align:center;font:600 12.5px/1.15 var(--f-t)}.bj-vi .bjc{width:calc(var(--w)*.78);transform:rotate(8deg);margin:0 auto 9px}.bj-vi b{display:block;font-size:15px;color:#fff}
.bj-cai{animation:bjcai .24s ease-out}@keyframes bjcai{from{transform:translateY(var(--y,60px)) scale(1.25);opacity:.2}}.bj-s.e1{--y:-60px}
.bj-av2{min-height:20px;text-align:center;font:700 14.5px/1.25 var(--f-b);margin:0}
.bj-rd{position:absolute;right:0;display:grid;gap:6px}.bj-rd i{width:13px;height:13px;border-radius:50%;border:2px solid rgba(255,255,255,.5);box-sizing:border-box}.bj-rd i.v{background:#ffc83d;border-color:#ffc83d}.bj-rd i.d{background:#1e1b2e;border-color:#1e1b2e}.bj-rd i.e{background:linear-gradient(90deg,#ffc83d 50%,#1e1b2e 50%);border-color:#fff}
.bj-h{--w:min(27vw,96px);display:flex;justify-content:center;gap:8px;min-height:calc(var(--w)*1.44)}.bj-h.r{--w:min(20.5vw,82px)}.bj-h button{position:relative;padding:0;background:none;border-radius:10px;transition:transform .12s;touch-action:manipulation}.bj-h button:not([disabled]){transform:translateY(-4px)}.bj-h button:active{transform:translateY(-10px)}.bj button:focus-visible{outline:3px solid #ffc83d;outline-offset:3px}
.bj-mn:after{content:"manilha";position:absolute;left:44%;bottom:5px;transform:translateX(-50%);background:#ffc83d;color:#1e1b2e;font:700 11.5px/1 var(--f-t);padding:4px 7px;border-radius:9px}
.bj-b{display:flex;flex-wrap:wrap;gap:8px;min-height:50px}.bj-b button{flex:1 1 28%;min-height:50px;border-radius:16px;background:#fffdf6;color:#1e1b2e;font:700 16px/1.15 var(--f-t);padding:6px 10px;box-shadow:0 3px 0 rgba(0,0,0,.28)}.bj-b button:active{transform:translateY(2px)}.bj .p{background:#ffc83d}.bj .v{background:#ff6a5e}.bj-b button[disabled]{background:rgba(0,0,0,.22);color:rgba(255,255,255,.78);box-shadow:none}
.bj-l{align-self:center;min-height:44px;background:none;color:#fff;font:700 14px var(--f-b);text-decoration:underline;text-underline-offset:3px;padding:0 14px}
.bj-ini{--a:104px;gap:10px;justify-content:center;text-align:center}.bj-ini .av,.bj-ini .bj-f,.bj-n{margin:0 auto}.bj-ini h2{margin:0;font:600 21px/1.15 var(--f-t)}.bj-n{font-size:15px;line-height:1.35;max-width:350px}
.bj-q{border:0;margin:0;padding:0;min-width:0}.bj-q legend{font:600 14px var(--f-t);padding:0 0 6px;margin:0 auto}.bj-q div{display:flex;flex-wrap:wrap;gap:7px;justify-content:center}.bj-q button{min-height:44px;padding:6px 14px;border-radius:22px;background:rgba(0,0,0,.24);color:#fff;font:700 14.5px/1.15 var(--f-b);border:2px solid transparent}.bj-q button[aria-pressed=true]{background:#fffdf6;color:#1e1b2e;border-color:#ffc83d}
.bj-rg{position:fixed;inset:0;z-index:3;background:rgba(10,8,18,.62);display:grid;place-items:center;padding:16px;overflow:auto}.bj-rg>div{background:#fffdf6;color:#1e1b2e;border-radius:20px;padding:18px 18px 14px;max-width:400px}.bj-rg h2{font:600 19px var(--f-t);margin:0 0 8px}.bj-rg ol{margin:0 0 12px;padding-left:20px;font-size:15.5px;line-height:1.38}.bj-rg li{margin-bottom:6px}.bj-rg button{width:100%;min-height:48px;border-radius:14px;background:#ffc83d;color:#1e1b2e;font:700 16px var(--f-t)}
.bj-mt{--w:52px;display:flex;flex-wrap:wrap;justify-content:center;gap:7px;align-content:center;flex:1;min-height:calc(var(--w)*3)}.bj-mo{--w:46px;display:flex;align-items:center;gap:9px;font:600 14px/1.2 var(--f-t)}.bj-pi{width:var(--w);border-radius:6px}.bj-mo.e{flex-direction:row-reverse;text-align:right}
.bj-cd{background:#fbf5e3 repeating-linear-gradient(#0000 0 27px,#bfd3e6 27px 28px);color:#26315f;border-radius:6px 14px 14px 6px;border-left:9px solid #a83a35;padding:12px 14px 14px;font-size:15px;line-height:28px;text-align:left;margin:0 0 4px}.bj .bj-cd{padding:0 12px 14px}
.bj-cd h3{margin:0;font:600 19px/28px var(--f-t);color:#26315f}.bj-cd p{margin:0}.bj-du{display:grid;grid-template-columns:1fr 1fr;gap:12px}.bj-du b{display:block;font:600 15px/28px var(--f-t);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bjr{display:block;width:100%;max-width:140px}.bj-mg{color:#a83a35;font-style:italic}
.bj-gv{--w:58px;display:flex;gap:12px;align-items:center;margin:8px 0;line-height:1.35}.bj-gv .bjc{flex:none}
[data-texto="2"] .bj{--tg:.19}[data-texto="1"] .bj{--tg:.1}
@media(max-height:700px){.bj-c{gap:4px}.bj-i{padding-bottom:4px}.bj-op{--a:56px;min-height:78px}.bj-v{--w:25px}.bj-m{--w:62px;min-height:98px}.bj-h{--w:min(22.5vw,81px)}.bj-ini{--a:80px;gap:8px}.bj-mt{--w:44px;min-height:112px}.bj-mo{--w:40px}[data-texto="2"] .bj-h{--w:min(20.5vw,74px)}[data-texto="2"] .bj-m{--w:58px;min-height:88px}}
@media(min-height:760px){.bj-op{--a:76px}.bj-v{--w:42px}.bj-m{--w:88px}.bj-mt{--w:62px}.bj-mo{--w:58px}.bj-ini{--a:128px;gap:14px}}
@media(prefers-reduced-motion:reduce){.bj *{animation:none!important;transition:none!important}}`);

// ---------- a tela cheia ----------
let aberta = null;
const liga = (p, cor, aoSair) => {
  if (aberta) aberta.fecha();
  const t = document.createElement('div'), outros = [...document.body.children].filter(e => !e.hasAttribute('aria-hidden') && !/^(SCRIPT|STYLE|LINK)$/.test(e.tagName)), foco = document.activeElement, rel = []; let vivo = true;
  t.className = 'bj'; t.tabIndex = -1; t.setAttribute('role', 'dialog'); t.setAttribute('aria-modal', 'true'); t.setAttribute('aria-label', 'Baralho com ' + N(p)); t.style.setProperty('--pano', cor);
  t.innerHTML = `<div class="bj-i"><header class="bj-t"><button data-k="sai" aria-label="Levantar da mesa">${IC.x}</button><p></p><button data-k="regra" aria-label="Ver a regra">?</button></header><div class="bj-c"></div></div>`;
  document.body.appendChild(t); outros.forEach(e => e.setAttribute('aria-hidden', 'true'));
  const T = { el: t, vivo: () => vivo, corpo: t.querySelector('.bj-c'), titulo: s => { t.querySelector('.bj-t p').textContent = s; },
    depois: (f, ms) => { const id = setTimeout(() => { if (vivo) f(); }, ms); rel.push(id); return id; }, limpa: () => { rel.forEach(clearTimeout); rel.length = 0; },
    pinta: h => { const a = document.activeElement, k = a && t.contains(a) && a.dataset ? a.dataset.k : null; T.corpo.innerHTML = h; if (k) { const b = [...t.querySelectorAll('[data-k]')].find(x => x.dataset.k === k && !x.disabled) || t; b.focus({ preventScroll: true }); } },
    fecha: () => { if (!vivo) return; vivo = false; aberta = null; T.limpa(); document.removeEventListener('keydown', tecla, true); outros.forEach(e => e.removeAttribute('aria-hidden')); t.remove(); try { if (aoSair) aoSair(); B.save(); B.ui.render(); B.ui.refresh(); { const q = foco && foco.isConnected && foco !== document.body ? foco : B.ui.sheetOpen && B.ui.sheetOpen() ? document.getElementById('sheetTitle') : document.getElementById('btnAge'); if (q) { if (q.id === 'sheetTitle') q.tabIndex = -1; q.focus({ preventScroll: true }); } } } catch (e) { console.error(e); } } };
  const tecla = e => {
    if (e.key === 'Escape') { e.preventDefault(); const r = t.querySelector('.bj-rg'); if (r) r.remove(); else T.fecha(); }
    if (e.key === 'Tab') { const l = [...(t.querySelector('.bj-rg') || t).querySelectorAll('button')].filter(b => !b.disabled), i = l.indexOf(document.activeElement); if (l.length && (i < 0 || (e.shiftKey ? i === 0 : i === l.length - 1))) { e.preventDefault(); l[e.shiftKey ? l.length - 1 : 0].focus(); } }
    e.stopPropagation();
  };
  t.addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if (!b || b.disabled) return; const k = b.dataset.k; if (k === 'sai') { B.sfx('tap'); T.fecha(); } else if (k === 'regra') { B.sfx('tap'); regra(T); } else if (T.toque) T.toque(k, b); });
  document.addEventListener('keydown', tecla, true); aberta = T; t.focus({ preventScroll: true }); return T;
};
const regra = T => { const i = T.regra || 0, d = document.createElement('div'); d.className = 'bj-rg'; d.innerHTML = `<div role="document"><h2>${i === 2 ? 'Rouba-monte' : 'Truco'} em seis linhas</h2><ol>${X.REGRA[i].map(l => `<li>${esc(l)}</li>`).join('')}</ol><button>Entendi</button></div>`; T.el.appendChild(d); const f = () => { d.remove(); T.el.focus({ preventScroll: true }); }; d.addEventListener('click', e => { if (e.target === d || e.target.tagName === 'BUTTON') { e.stopPropagation(); f(); } }); d.querySelector('button').focus(); };
const som = (f, d = 0.05, v = 0.05, t = 'triangle', at = 0) => { try { B.som.tone(f, d, t, v, at); } catch (e) { /* sem som */ } };
const dois = (a, b) => { som(a, 0.11, 0.08); som(b, 0.15, 0.08, 'triangle', 0.1); };
const bate = q => { som(q ? 150 : 180, 0.07, 0.09, 'triangle'); som(q ? 900 : 1100, 0.02, 0.02, 'square'); };
const bt = (k, t, c = '', x = '') => `<button data-k="${k}" class="${c}" ${x}>${t}</button>`;
const balao = (t, gr) => (t ? `<p class="bj-f${gr ? ' gr' : ''}">${esc(t)}</p>` : '');
const av = p => `<div class="av">${B.avatar(p)}</div>`;

// ---------- a mesa ----------
BJ.mesa = p => {
  const G = B.G, s = BJ.st(G), r0 = BJ.ler(G, p.id), cr = BJ.crianca(p); let j = s.j && s.j.p === p.id && (s.j.k === 'r') === cr ? s.j : null;
  const lu = j ? j.lu : BJ.lugar(G, p), L = BJ.LU(lu), casa = !!L.casa, T = liga(p, L.c), nome = N(p);
  if (casa) BJ.familia(G);
  // outra partida ficou no meio, com outra pessoa: vira anotação na caderneta dela
  if (s.j && s.j !== j) { if (s.j.k !== 'r' && s.j.t[0] + s.j.t[1] > 0) BJ.reg(G, s.j.p).x = [s.j.t[0], s.j.t[1], BJ.vezDe(s.j), s.j.a]; delete s.j; }
  const mt = c => { const d = casa && s.d && s.d.find(x => x[0] === c); return d ? d[1] : null; };
  const cd = (c, x = {}) => carta(c, Object.assign({ m: mt(c), velho: casa }, x));
  const placarT = () => { const r = BJ.ler(G, p.id); return cap(BJ.onde(lu, p)) + (r && r.v + r.d ? ` · caderneta ${r.v} a ${r.d}` : ''); };
  let fala = '', ges = '', aviso = '', grande = 0, ini = {};
  const minas = () => BJ.deMinas(p) && (BJ.reg(G, p.id).m || 1) === 1;

  // ---------- antes de cortar ----------
  const X0 = r0 && r0.x && !cr ? r0.x : null;
  const inicio = () => {
    const r = BJ.ler(G, p.id), jaV = r && r.v + r.d, q = BJ.pergunta(G, p); T.regra = cr ? 2 : BJ.deMinas(p) && r && r.m === 1 ? 1 : 0; T.titulo(placarT());
    ini = { ap: '', a: 6, L: BJ.apostas(p), q, f: '', nota: '' };
    const E = B.sys.exterior, longe = !cr && !jaV && E && E.fora && E.fora(G) && !(E.br && E.br(G));
    if (BJ.alz(G, p)) ini.nota = BJ.tx(BJ.novo(X.ALZ), p);
    else { ini.f = BJ.fala(p, cr ? 'rabre' : 'abre'); if (longe) ini.nota = X.FORA; }
    if (!ini.nota && X0) ini.nota = `Da última vez a partida parou em ${X0[0]} a ${X0[1]}. ${X0[2] ? `${nome} diz que era a vez ${B.gp(p, 'dele', 'dela')}.` : 'A vez era sua.'}`;
    if (q && q.k === 'q') { ini.f = BJ.tx(BJ.novo(X.PERG.map(t => (t[1] === '|' ? (t[0] === BJ.grupo(p) ? t.slice(2) : '') : t)).filter(Boolean)), p, { y: q.d[0], n: G.year - q.d[0], v: BJ.vnome(q.d[2]) }); ini.per = 1; }
    pintaIni();
  };
  const chip = (k, t, on) => `<button data-k="${k}" aria-pressed="${!!on}">${esc(t)}</button>`;
  const rotA = b => (typeof b.t === 'function' ? b.t(G, p) : b.t);
  const pintaIni = () => {
    const r = BJ.ler(G, p.id), q = ini.q, L2 = BJ.lista, dv = r && r.o && !ini.per ? BJ.aposta(r.o[0]) : null, xq = q && { L: cap(L2(q.d[1])), l: L2(q.d[1]), y: q.d[0], n: G.year - q.d[0] };
    T.pinta(`<div class="bj-ini">${av(p)}<h2>${esc(nome)}</h2>${balao(ini.f)}${ini.nota ? `<p class="bj-n">${esc(ini.nota)}</p>` : ''}${ini.per
      ? `<div class="bj-b">${bt('tinha', 'Tinha')}${bt('nada', `Não. Tinha ${esc(L2(q.d[1]))}`)}${bt('tumulo', 'Levar para o túmulo')}</div>`
      : ini.mi ? `<div class="bj-b">${X.MINASR.map((m, i) => bt('mi' + i, m[0], i ? '' : 'p')).join('')}</div>`
      : `<fieldset class="bj-q"><legend>Valendo</legend><div>${ini.L.map(b => chip('ap:' + b.id, rotA(b), ini.ap === b.id)).join('')}${chip('ap:', 'Só a honra', !ini.ap)}</div></fieldset>${cr ? '' : `<fieldset class="bj-q"><legend>Partida</legend><div>${X0 ? chip('a0', `Seguir de ${X0[0]} a ${X0[1]}`, ini.a === 0) : ''}${chip('a6', 'Até 6', ini.a === 6)}${chip('a12', 'Até 12', ini.a === 12)}</div></fieldset>`}<div class="bj-b">${bt('vai', 'Dar as cartas', 'p')}</div>${dv ? `<button class="bj-l" data-k="cobra">Cobrar ${esc(dv.o)} de ${r.o[1]}</button>` : ''}${q && q.k === 'r' && !ini.ja ? `<button class="bj-l" data-k="perg">Perguntar do ${BJ.vnome(q.d[2])} de ${q.d[0]}</button>` : ''}`}</div>`);
    T.toque = k => {
      B.sfx('tap'); if (k === 'vai') return corta(); if (k.startsWith('ap:')) ini.ap = k.slice(3); else if (/^a\d/.test(k)) ini.a = +k.slice(1);
      else if (k === 'cobra') { ini.nota = BJ.tx(BJ.novo(dv.v), p); ini.f = ''; delete r.o; }
      else if (k === 'perg') { ini.nota = BJ.tx(BJ.novo(X.RRESP), p, xq); ini.f = ''; ini.ja = 1; delete r.r; }
      else if (k === 'tinha' || k === 'nada' || k === 'tumulo') { ini.nota = BJ.tx(BJ.novo(k === 'tinha' ? X.TINHA : k === 'nada' ? X.NTINHA : X.TUMULO), p, xq); ini.f = ''; ini.per = 0; if (k === 'nada') { delete r.q; B.bond(p, 3); } else if (k === 'tinha') r.q[4] = 1; else r.q[3] = G.year; }
      else if (k === 'mi0' || k === 'mi1') { const i = +k[2]; r.m = i ? 2 : 1; aviso = BJ.tx(X.MINASR[i][1], p); return comeca(); }
      pintaIni();
    };
  };
  const corta = () => { const r = BJ.reg(G, p.id); if (!cr && BJ.deMinas(p) && !r.m) { ini.mi = 1; ini.f = ''; ini.nota = BJ.tx(X.MINAS, p); return pintaIni(); } comeca(); };
  const comeca = () => {
    const r = BJ.reg(G, p.id), re = !cr && ini.a === 0 && X0; if (cr) j = BJ.novaR(p, { lu, ap: ini.ap }); else { j = BJ.nova(p, { lu, ap: ini.ap, a: re ? X0[3] || 6 : ini.a || 6, t: re ? [X0[0], X0[1]] : null, mn: minas() }); if (re) delete r.x; }
    s.j = j; if (ini.per || ini.mi || !ini.f) fala = ''; else fala = ini.f; ges = ''; T.regra = cr ? 2 : j.mn ? 1 : 0; T.titulo(placarT()); if (!cr) deu(); (cr ? segueR : segue)();
  };

  // ---------- truco ----------
  const P = BJ.perfil(p); let ult = null, nova = -1, calas = 0;
  const diz = (k, x) => { const t = BJ.fala(p, k, x); if (t) fala = t; grande = k === 'pede' || k === 'sobe' ? 1 : 0; };
  // o gesto sai igual para quem tem carta e para quem não tem. Só a escolha do gesto muda
  const gest = bl => { const i = BJ.gesto(p, bl), r = BJ.reg(G, p.id), v = r.vi || (r.vi = []); ges = `${nome} ${BJ.gestoTxt(p, i)}.`; if (!v.includes(i)) { v.push(i); if (v.length > 9) v.shift(); } };
  const deu = () => { const d = casa && s.d ? s.d.map(x => x[0]) : [], a = j.c[0].find(c => d.includes(c)), b = j.c[1].find(c => d.includes(c)); ges = ''; if (j.fe && !j.oz) { j.oz = 1; diz('onze'); } const mat = c => (mt(c) === 2 ? 'da ' : 'de ') + X.MATERIAL[mt(c)]; if (!aviso) aviso = a != null ? `Veio para você a carta ${mat(a)}. ${nome} também viu.` : b != null ? `${nome} recebeu a carta ${mat(b)}. O verso entrega.` : ''; };
  const feijao = (n, a) => `<span class="bj-fe" aria-hidden="true">${Array.from({ length: a }, (_, i) => `<i class="${i < n ? 's' : ''}"></i>`).join('')}</span>`;
  const vira = () => { if (j.mn) return '<div class="bj-vi">Regra<b>de Minas</b></div>'; const m = BJ.VAL[((j.vi >> 2) + 1) % 10]; return `<div class="bj-vi" role="img" aria-label="Vira: ${BJ.nome(j.vi)}. Manilha: ${m}">${cd(j.vi)}manilha<b>${m}</b></div>`; };
  const pinta = () => {
    const vez = BJ.vezDe(j) === 0 && !ult && !j.fm && T.livre, pd = j.pd, me = ult ? ult.c : j.me, fim = ult || j.fm;
    const slot = q => (me[q] >= 0 ? `<div class="bj-s e${q}${nova === q ? ' bj-cai' : ''}${ult && ult.w === q ? ' g' : ult && ult.w === 1 - q ? ' pr' : ''}" role="img" aria-label="${q ? esc(nome) : 'Você'}: ${BJ.nome(me[q])}">${cd(me[q])}</div>` : `<div class="bj-s bj-vz e${q}"></div>`);
    const btn = j.on === 0 ? bt('vai3', 'Jogar valendo 3', 'p') + bt('foge', 'Entregar 1 tento') : pd && pd.q === 1 ? bt('sim', 'Aceitar', 'p') + bt('nao', 'Correr') + (BJ.podeSubir(j, 0) ? bt('mais', cap(BJ.vnome(j.pd.v === 3 ? 6 : j.pd.v === 6 ? 9 : 12)) + '!', 'v') : '') : bt('pede', cap(BJ.vnome({ 1: 3, 3: 6, 6: 9 }[j.v] || 12)) + '!', 'v', vez && BJ.podePedir(j, 0) ? '' : 'disabled');
    T.pinta(`<section class="bj-op">${av(p)}<div class="bj-bl" aria-live="polite">${balao(fala, grande)}<p class="bj-g">${esc(ges)}</p></div></section>
<div class="bj-v" role="img" aria-label="${esc(nome)} tem ${j.c[1].length} ${j.c[1].length === 1 ? 'carta' : 'cartas'}">${j.c[1].map(c => cd(c, { m: mt(c), verso: 1 })).join('')}</div>
<section class="bj-m">${vira()}${slot(1)}${slot(0)}<div class="bj-rd" role="img" aria-label="Rodadas: ${j.r.map(w => ['sua', 'de ' + esc(nome), 'empate'][w]).join(', ') || 'nenhuma'}">${[0, 1, 2].map(i => `<i class="${j.r[i] === 0 ? 'v' : j.r[i] === 1 ? 'd' : j.r[i] === 2 ? 'e' : ''}"></i>`).join('')}</div></section>
<p class="bj-av2" aria-live="polite">${esc(aviso)}</p>
<section class="bj-h" data-on="${vez && !pd && j.on < 0 ? 1 : 0}">${j.c[0].map((c, i) => `<button data-k="c${c}" class="${BJ.forca(c, j.vi, j.mn) >= 10 ? 'bj-mn' : ''}" aria-label="Jogar ${BJ.nome(c)}" ${vez && !pd && j.on < 0 ? '' : 'disabled'}>${cd(c)}</button>`).join('')}</section>
<section class="bj-pl"><div><span>Você</span><b>${j.t[0]}</b>${feijao(j.t[0], j.a)}</div><div class="bj-vl${pd ? ' pe' : ''}">${pd ? 'pediu' : 'vale'}<b>${pd ? pd.v : j.v}</b></div><div class="d"><span>${esc(nome)}</span><b>${j.t[1]}</b>${feijao(j.t[1], j.a)}</div></section>
<div class="bj-b">${btn}</div><button class="bj-l" data-k="auto">Resolver no automático</button>`); nova = -1;
    T.toque = k => {
      if (k === 'auto') { B.sfx('tap'); T.limpa(); ult = null; return fim_(BJ.auto(G, p, j)); } if (!T.livre) return;
      if (/^c\d/.test(k)) return joga(0, +k.slice(1));
      if (k === 'pede') { BJ.pede(j, 0); fala = ''; ges = ''; aviso = `Você pediu ${BJ.vnome(j.pd.v)}.`; dois(330, 440); return segue(900); }
      if (k === 'sim') { BJ.responde(j, 'sim'); aviso = `Valendo ${j.v}.`; fala = ''; bate(0); return segue(); }
      if (k === 'mais') { BJ.responde(j, 'mais'); aviso = `Você pediu ${BJ.vnome(j.pd.v)}.`; fala = ''; ges = ''; dois(440, 587); return segue(1000); }
      if (k === 'nao') { BJ.guardaBlefe(G, j, 0); BJ.responde(j, 'nao'); j.correu = 0; fala = ''; ges = `${nome} devolve as cartas ao monte, viradas para baixo.`; return segue(); }
      if (k === 'vai3' || k === 'foge') { BJ.onze(j, k === 'vai3'); aviso = k === 'vai3' ? 'Valendo 3, sem truco.' : ''; fala = ''; return segue(); }
    };
  };
  const joga = (q, c) => {
    const f = BJ.forca(c, j.vi, j.mn), R = BJ.joga(j, q, c); if (!R) return; bate(q); nova = q; aviso = '';
    if (q === 1) { if (f >= 10 && CH(0.5)) diz('manilha'); else if (R.vaza == null && CH(0.5)) fala = ''; if (CH(0.18)) ges = `${nome} ${BJ.gestoTxt(p, B.pick(BJ.manias(p)))}.`; }
    if (R.vaza != null) { ult = { c: j.ca[j.ca.length - 1], w: R.vaza }; if (!R.fm && !(q === 1 && f >= 10) && CH(0.4)) diz(R.vaza === 1 ? 'vazaG' : R.vaza === 0 ? 'vazaP' : 'empata'); if (R.vaza === 2) aviso = 'Empatou.'; }
    segue();
  };
  const pensa = () => {
    const d = BJ.pensa(j, 1, P, BJ.ler(G, p.id)); aviso = '';
    if (d.k === 'carta') return joga(1, d.c);
    if (d.k === 'pede') { BJ.pede(j, 1); diz('pede'); gest(d.bl); dois(196, 262); }
    else if (d.k === 'mais') { BJ.responde(j, 'mais'); diz('sobe', { X: cap(BJ.vnome(j.pd.v)) }); gest(d.bl); dois(262, 349); }
    else if (d.k === 'sim') { BJ.responde(j, 'sim'); diz('aceita'); gest(d.bl); aviso = `Valendo ${j.v}.`; }
    else if (d.k === 'nao') { BJ.guardaBlefe(G, j, 1); BJ.responde(j, 'nao'); j.correu = 1; diz('corre'); ges = 'Você devolve as cartas ao monte sem mostrar.'; }
    else { BJ.onze(j, d.k === 'vai'); if (d.k === 'vai') { diz('aceita'); gest(d.bl); aviso = 'Valendo 3, sem truco.'; } else { diz('corre'); ges = ''; } }
    segue();
  };
  const segue = ms => {
    T.limpa(); const el = BJ.vezDe(j) === 1; T.livre = !ult && !j.fm && !el;
    if (j.fm && !ult) { const f = j.fm; aviso = f.w === 2 ? 'Tudo empatado. Ninguém leva.' : `${f.w ? nome + ' leva' : 'Você leva'} ${f.v === 1 ? '1 tento' : f.v + ' tentos'}.`; if (f.w === 0) som(523, 0.1, 0.05); else if (f.w === 1) som(233, 0.12, 0.05); }
    pinta();
    if (ult) return void T.depois(() => { ult = null; segue(); }, 1250);
    if (j.fm) { if (j.correu == null) BJ.contaPedido(G, j); const w = BJ.acabou(j); return void T.depois(() => { if (w >= 0) return fim_(w); j.correu = null; BJ.dar(j, p); fala = ''; aviso = ''; deu(); [700, 760, 820].forEach((f, i) => som(f, 0.03, 0.03, 'triangle', i * 0.08)); segue(); }, j.correu != null ? 2300 : 1700); }
    if (el) return void T.depois(pensa, ms || (j.pd ? 1000 : 650) + Math.random() * 500);
    if (calas < 3) T.depois(() => { calas++; diz('cala'); pinta(); }, 16000);
  };

  // ---------- rouba-monte ----------
  let esc0 = -1;
  const segueR = () => {
    T.limpa(); if (j.fim) return void T.depois(() => { const [a, b] = BJ.placarR(j); fim_(a > b ? 0 : b > a ? 1 : 2); }, 900);
    T.livre = j.vz === 0; pintaR(); if (j.vz === 1) T.depois(() => { const d = BJ.pensaR(j, 1, p); fazR(1, d.c, d.finge); }, 900 + Math.random() * 500); else T.depois(() => { diz('cala'); pintaR(); }, 22000);
  };
  const fazR = (q, c, finge) => {
    const R = BJ.jogaR(j, q, c, finge); if (!R) return; bate(q); esc0 = -1; nova = R.k === 'larga' ? c : -1; fala = ''; ges = ''; aviso = '';
    if (finge) aviso = BJ.tx(BJ.novo(q ? X.F.rfinge : X.F.eufinge), p);
    else if (R.k === 'rouba') { diz(q ? 'rrouba' : 'rlevou'); aviso = `${q ? nome + ' levou o seu monte' : 'Você levou o monte de ' + nome}: ${R.n} ${R.n === 1 ? 'carta' : 'cartas'}.`; [392, 494, 587].forEach((f, i) => som(q ? f / 2 : f, 0.09, 0.05, 'triangle', i * 0.07)); }
    else aviso = R.k === 'pega' ? `${q ? nome + ' pegou' : 'Você pegou'} ${R.n === 1 ? 'uma da mesa' : R.n + ' da mesa'}.` : q ? `${nome} largou ${BJ.artigo(c)}.` : '';
    segueR();
  };
  const pintaR = () => {
    const vez = T.livre, pi = q => { const m = j.mt[q]; return `<div class="bj-pi${m.length ? '' : ' bj-vz'}">${m.length ? cd(m[m.length - 1]) : ''}</div>`; }, n = q => `${j.mt[q].length} ${j.mt[q].length === 1 ? 'carta' : 'cartas'}`, dl = esc0 >= 0;
    T.pinta(`<section class="bj-op">${av(p)}<div class="bj-bl" aria-live="polite">${balao(fala)}<p class="bj-g">${esc(ges)}</p></div></section>
<div class="bj-mo e">${pi(1)}<div>Monte de ${esc(nome)}<br>${n(1)}</div></div>
<section class="bj-mt" role="img" aria-label="Mesa: ${j.me.map(BJ.nome).join(', ') || 'vazia'}">${j.me.map(c => (c === nova ? `<div class="bj-cai">${cd(c)}</div>` : cd(c))).join('')}</section>
<p class="bj-av2" aria-live="polite">${esc(aviso || (vez ? 'Sua vez. Toque numa carta.' : ''))}</p>
<div class="bj-mo">${pi(0)}<div>Seu monte<br>${n(0)}</div></div>
<section class="bj-h r" data-on="${vez && !dl ? 1 : 0}">${j.c[0].map(c => `<button data-k="c${c}" aria-label="Jogar ${BJ.nome(c)}" ${vez && !dl ? '' : 'disabled'}>${cd(c)}</button>`).join('')}</section>
${dl ? `<div class="bj-b">${bt('rouba', 'Roubar o monte', 'v')}${bt('finge', 'Fingir que não viu')}</div>` : ''}<button class="bj-l" data-k="auto">Resolver no automático</button>`); nova = -1;
    T.toque = k => { if (k === 'auto') { B.sfx('tap'); T.limpa(); return fim_(BJ.auto(G, p, j)); } if (!T.livre) return; if (k === 'rouba') return fazR(0, esc0); if (k === 'finge') return fazR(0, esc0, 1); const c = +k.slice(1); if (G.me.age >= 16 && p.age < 10 && BJ.podeRoubar(j, 0, c)) { T.limpa(); esc0 = c; aviso = `Essa leva o monte inteiro de ${nome}.`; return pintaR(); } fazR(0, c); };
  };

  // ---------- fim ----------
  const fim_ = w => {
    const f = BJ.termina(G, p, j, w), r = BJ.ler(G, p.id), kR = j.k === 'r', novaC = casa && !kR ? BJ.some(G, p) : '', pl = f.pl; T.titulo(cap(BJ.onde(lu, p))); B.sfx(w === 0 ? 'good' : w === 1 ? 'bad' : 'pop');
    const F = w === 2 ? '' : BJ.fala(p, (kR ? 'r' : '') + (w === 0 ? 'perde' : 'ganha'), { pl0: pl[1] });
    T.pinta(`<div class="bj-ini">${av(p)}<h2>${w === 2 ? `Empate: ${pl[0]} cartas para cada um` : w === 0 ? `Você ganhou por ${pl[0]} a ${pl[1]}` : `${esc(nome)} ganhou por ${pl[1]} a ${pl[0]}`}</h2>${balao(F)}${f.ap ? `<p class="bj-n">${esc(f.ap)}</p>` : ''}${f.volta ? `<p class="bj-n">Fazia ${B.anos(f.volta)} que vocês não jogavam.</p>` : ''}${novaC ? `<p class="bj-n">${esc(novaC)}</p>` : ''}<div class="bj-cd">${dupla(r, p)}</div><div class="bj-b">${bt('mais', kR ? 'Mais uma' : 'Revanche', 'p')}${bt('sai', 'Levantar da mesa')}</div></div>`);
    T.toque = k => { if (k === 'mais') { B.sfx('tap'); const a = j.a || 6; ini = { ap: '', a }; aviso = ''; calas = 0; comeca(); } };
  };

  if (j) { T.titulo(placarT()); T.regra = cr ? 2 : j.mn ? 1 : 0; if (cr) segueR(); else { if (j.fm) { const w = BJ.acabou(j); if (w >= 0) return fim_(w); j.correu = null; BJ.dar(j, p); } deu(); fala = BJ.fala(p, 'cala'); segue(); } } else inicio();
};

// ---------- a caderneta ----------
const dupla = (r, p, eu = 'Você') => `<div class="bj-du"><div><b>${esc(eu)}: ${r.v}</b>${risco(r.v)}</div><div><b>${esc(N(p))}: ${r.d}</b>${risco(r.d, '#a83a35')}</div></div>`;
const nota = (p, i) => `Quando ${BJ.gestoTxt(p, i)}, é mentira.`;
const pagina = (G, id) => {
  const r = BJ.ler(G, id), p = BJ.gente(id); if (!r || !p) return ''; const o = [], vivo = p.alive, L = BJ.lista, ele = B.gp(p, 'ele', 'ela'), Ele = cap(ele), nm = N(p), u = r.u, bl = r.q, th = r.r;
  if (u) o.push(`${r.y0 === r.y1 ? '' : `De ${r.y0} a ${r.y1}. `}A última foi em ${r.y1}, ${BJ.onde(u[2], p)}: ${Math.max(u[0], u[1])} a ${Math.min(u[0], u[1])}${r.k ? ' no rouba-monte' : ''}${u[0] === u[1] ? '' : u[0] > u[1] ? ' para você' : ` para ${nm}`}.`);
  if (r.x) o.push(vivo ? `Tem uma partida parada em ${r.x[0]} a ${r.x[1]}.` : `Ficou uma partida no meio: ${r.x[0]} a ${r.x[1]}. Era a vez ${r.x[2] ? B.gp(p, 'dele', 'dela') : 'sua'}.`);
  if (r.o) o.push(vivo ? `${nm} deve ${BJ.aposta(r.o[0]).o} desde ${r.o[1]}.` : `${Ele} ficou devendo ${BJ.aposta(r.o[0]).o}. Está perdoad${B.gp(p, 'o', 'a')}. Quase.`);
  if (r.f && !vivo) o.push(p.age < G.me.age || r.s ? '' : `${['', 'Uma vez', 'Duas vezes', 'Três vezes'][r.f] || r.f + ' vezes'}, no rouba-monte, ${ele} fingiu que não viu. Você também fingiu que não viu.`);
  if (bl) { const v = BJ.vnome(bl[2]), c = L(bl[1]); o.push(vivo ? (bl[4] ? `Em ${bl[0]} você correu com ${nm} da mesa pedindo ${v} com ${c}. ${Ele} perguntou, e você disse que tinha carta.` : `Em ${bl[0]} você pediu ${v} com ${c}, e ${nm} correu. Só você sabe.`) : bl[4] ? `${nm} morreu achando que você tinha carta em ${bl[0]}. Você tinha ${c}.` : `${nm} morreu sem saber se você tinha carta em ${bl[0]}. Você tinha ${c}.`); }
  if (th) { const v = BJ.vnome(th[2]); o.push(r.s ? `Em ${th[0]} ${ele} pediu ${v} e você correu. Do lado ${B.gp(p, 'dele', 'dela')} da caderneta está escrito: “${cap(L(th[1]))}. Não contar.”` : vivo ? `Em ${th[0]} ${nm} pediu ${v} e você correu. Até hoje ${ele} não disse o que tinha.` : `Em ${th[0]} ${nm} pediu ${v} e você correu. Agora não tem mais para quem perguntar.`); }
  let m = ''; if (r.n != null) { m = nota(p, r.n); if (!vivo) m += r.n === BJ.cacoete(p) ? ' Era isso mesmo.' : ` Não era. Você passou ${G.year - r.ny > 3 ? 'anos' : 'esse tempo todo'} olhando para o gesto errado.`; }
  return `<div class="bj-cd"><h3>${esc(BJ.placar(r, p) === 'nenhuma partida ainda' ? nm : cap(BJ.placar(r, p)))}</h3>${dupla(r, p)}${o.filter(Boolean).map(t => `<p>${esc(t)}</p>`).join('')}${m ? `<p class="bj-mg">Na margem: ${esc(m)}</p>` : ''}</div>`;
};
BJ.vPagina = id => () => {
  const G = B.G, p = BJ.gente(id), r = BJ.ler(G, id); if (!p || !r) return { title: 'A caderneta', items: [{ empty: 'Essa página foi arrancada.' }] };
  const it = [{ html: pagina(G, id) }]; if (BJ.pode(p)) it.push({ icon: '🃏', t: BJ.nomeJ(p), go: true, fn: BJ.chama(p) });
  if (p.alive && r.vi && r.vi.length) it.push({ icon: '✏️', t: r.n == null ? 'Escrever na margem' : 'Mudar o que está na margem', s: 'O que você acha que quer dizer mentira', go: true, fn: () => UI().push(() => ({ title: 'Escrever na margem', items: [{ note: `Quando ${N(p)} faz isto, é mentira:` }, ...r.vi.map(i => ({ icon: r.n === i ? '✅' : '▫️', t: cap(BJ.gestoTxt(p, i)), fn: () => { r.n = i; r.ny = G.year; UI().back(); } })), ...(r.n == null ? [] : [{ icon: '🧽', t: 'Apagar', fn: () => { delete r.n; delete r.ny; UI().back(); } }])] })) });
  return { title: `Caderneta: ${N(p)}`, items: it };
};
BJ.vBaralho = () => ({ title: 'O baralho da família', items: [{ html: `<div>${(B.G.bj.d || []).map(d => `<div class="bj-gv">${carta(d[0], { m: d[1] })}<div><b>${esc(cap(BJ.nome(d[0])))}, desde ${d[2]}</b><br>${esc(d[3])} No lugar, ${BJ.material(d[1])}.</div></div>`).join('')}</div>` }, { note: `As outras ${40 - (B.G.bj.d || []).length} são de fábrica. O verso entrega quem está com as remendadas, e todo mundo finge que não.` }] });
BJ.vCaderneta = () => {
  const G = B.G, s = BJ.st(G), it = [], ids = Object.keys(s.p).filter(id => s.p[id].v + s.p[id].d > 0 && BJ.gente(id)).sort((a, b) => (s.p[b].y1 || 0) - (s.p[a].y1 || 0)), lin = id => { const p = BJ.gente(id), r = s.p[id]; return { av: p, t: N(p), s: cap(BJ.placar(r, p)), go: true, fn: () => UI().push(BJ.vPagina(id)) }; }, v = ids.filter(id => BJ.gente(id).alive), m = ids.filter(id => !BJ.gente(id).alive);
  if (v.length) it.push({ h: 'Em aberto' }, ...v.map(lin)); if (m.length) it.push({ h: 'Fechadas' }, ...m.map(lin));
  if (s.h) it.push({ h: `A caderneta de ${s.h.n}` }, { html: `<div class="bj-cd">${s.h.l.map(([n, a, b, g, id, ok]) => { const p = id && B.npc(id); return `<p><b>${esc(n)}</b>: ${a} a ${b}${g >= 0 ? `. <span class="bj-mg">${esc(p ? cap(BJ.gestoTxt(p, g)) : cap(BJ.tx(X.GESTO[g][0], { g: 'm', first: n })))} = mentira.${ok ? ' (Sublinhado duas vezes.)' : ''}</span>` : ''}</p>`; }).join('')}</div>` });
  if (s.d && s.d.length) it.push({ h: 'O baralho' }, { icon: '🎴', t: 'O baralho da família', s: `${s.d.length === 1 ? 'Uma carta remendada' : s.d.length + ' cartas remendadas'}`, go: true, fn: () => UI().push(BJ.vBaralho) });
  if (!it.length) it.push({ empty: 'Nenhuma partida anotada.' }); return { title: 'A caderneta', items: it };
};
// quem já morreu continua com a página: um atalho na ficha
const PP = B.sys.people; if (PP && PP.viewPerson) { const v0 = PP.viewPerson; PP.viewPerson = id => { const v = v0(id), p = B.npc(id), r = BJ.ler(B.G, id); if (v && p && !p.alive && r && r.v + r.d && Array.isArray(v.items)) v.items.push({ icon: '📓', t: 'A caderneta', s: cap(BJ.placar(r, p)), go: true, fn: () => UI().push(BJ.vPagina(id)) }); return v; }; }
})();
