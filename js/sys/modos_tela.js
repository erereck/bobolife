/* BoboLife — Vidas prontas: as telas (galeria, detalhe do começo, passado correndo, tela dentro da vida, bloco na despedida) */
'use strict';
(function () {
const B = window.B, QL = B && B.sys && B.sys.modos;
if (!QL) return;
const UI = () => B.ui;
const esc = s => B.esc(String(s == null ? '' : s));
const $ = id => (typeof document !== 'undefined' && document.getElementById ? document.getElementById(id) : null);
const seguro = QL.seguro;

B.css(`
#scr-ql{background:var(--bg)}
#scr-ql .bar{flex:none}
#scr-ql .bar .ql-n{font:600 15px var(--f-t);min-width:44px;text-align:right;padding-right:6px}
.ql-b{flex:1;overflow-y:auto;padding:14px 14px 34px;overscroll-behavior:contain}
.ql-sur{width:100%;margin-bottom:4px}
.ql-h{display:flex;justify-content:space-between;align-items:baseline;margin:20px 2px 8px;font:600 18px var(--f-t)}
.ql-h small{font:700 13px var(--f-b);color:var(--tx2)}
.ql-g{display:grid;grid-template-columns:1fr 1fr;gap:12px}
@media(min-width:480px){.ql-g{gap:14px}}
.ql-c{display:flex;flex-direction:column;text-align:left;background:var(--card);border:2px solid var(--line);border-radius:18px;overflow:hidden;padding:0 0 10px;transition:transform .08s}
.ql-c:active{transform:translateY(2px)}
.ql-c .ar{display:block;width:100%;aspect-ratio:16/10;background:var(--bg2)}
.ql-c .ar svg,.ql-d .ar svg{display:block;width:100%;height:100%}
.ql-c b{font:600 16px/1.2 var(--f-t);padding:9px 11px 0}
.ql-c span.f{font-size:13.5px;line-height:1.35;color:var(--tx2);padding:3px 11px 0;flex:1}
.ql-c span.s{padding:6px 11px 0;font-size:15px;letter-spacing:2px;color:var(--tx2)}
.ql-c.ouro{border-color:var(--sun-d);box-shadow:0 0 0 2px var(--sun)}
.ql-c.lar{grid-column:1/-1}
.ql-c.lar .ar{aspect-ratio:16/7}
.ql-c.lar b{font-size:20px}
.ql-c.lar span.f{font-size:15px}
.ql-e{color:#e0a100;letter-spacing:1px}
.ql-e i{font-style:normal;color:var(--tx2);opacity:.55}
.ql-d .ar{border-radius:16px;overflow:hidden;aspect-ratio:16/9;background:var(--bg2)}
.ql-go{position:sticky;bottom:-28px;z-index:2;margin-top:4px;padding:10px 0 8px;background:linear-gradient(transparent,var(--bg) 26%)}
.ql-d .f{font-size:17px;line-height:1.4;margin:12px 2px 4px;font-weight:700}
@media(orientation:landscape) and (max-height:500px){.ql-g{grid-template-columns:repeat(3,1fr)}.ql-c.lar{display:grid;grid-template-columns:38% 1fr;grid-template-rows:1fr auto auto 1fr;padding:0}.ql-c.lar .ar{grid-row:1/5;aspect-ratio:16/8;height:100%}.ql-c.lar b{align-self:end}.ql-d .ar{float:left;width:40%;margin:0 16px 8px 0}.ql-d :is(.ql-m,.rg){overflow:hidden}.ql-d .ql-q,.ql-d .ql-go{clear:both}}
.ql-d .rg{margin:0 2px 6px;color:var(--tx2);font-size:15px;line-height:1.45}
.ql-m{list-style:none;margin:8px 0 0;padding:0}
.ql-m li{display:flex;gap:10px;align-items:flex-start;padding:8px 10px;background:var(--bg2);border-radius:12px;margin-bottom:6px;font-size:15px;line-height:1.35}
.ql-m li span{flex:none;font-size:17px;line-height:1.2;color:var(--tx2)}
.ql-m li.ok span{color:#e0a100}
.ql-q{display:flex;align-items:center;gap:12px;margin:14px 0 10px;padding:10px;border:2px solid var(--line);border-radius:16px}
.ql-q .av{width:100%;height:100%}
.ql-q .a{width:64px;height:64px;border-radius:50%;overflow:hidden;background:var(--bg2);flex:none}
.ql-q .n{flex:1;font:600 17px/1.2 var(--f-t)}
.ql-q .n small{display:block;font:600 13px/1.3 var(--f-b);color:var(--tx2);margin-top:2px}
.ql-q button{flex:none;width:44px;height:44px;border-radius:12px;background:var(--bg2);font-size:20px}
.ql-v{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px;gap:8px;background:var(--sun);color:var(--ink)}
.ql-v .a{width:150px;height:150px;border-radius:50%;background:#fff;overflow:hidden;box-shadow:0 0 0 5px var(--ink)}
.ql-v .i{font:700 54px/1 var(--f-t);margin-top:14px}
.ql-v .i small{font-size:20px}
.ql-v p{margin:0;min-height:3em;max-width:300px;font-weight:700;font-size:16px;line-height:1.4}
.ql-v .t{width:220px;height:10px;border-radius:9px;background:#0002;overflow:hidden}
.ql-v .t i{display:block;height:100%;width:0;background:var(--tom);border-radius:9px}
button.chip.ql-chip{font-family:var(--f-b);background:var(--sun);color:var(--ink);border-color:var(--sun-d);min-height:26px;line-height:1.3;position:relative}.ql-chip::after{content:'';position:absolute;inset:-9px 0}
.ql-en{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.ql-en button{display:flex;flex-direction:column;align-items:center;gap:2px;border:2px solid var(--line);border-radius:14px;padding:8px 4px;font:600 13px/1.2 var(--f-t);min-height:74px;justify-content:center}
.ql-en button span{font-size:24px;line-height:1.1}
.ql-en button.on{border-color:var(--tom)}
.ql-en button.no{opacity:.55}
#scr-title .ql-orn{position:absolute;inset:0;pointer-events:none;overflow:hidden}
#scr-title .title-wrap{position:relative;z-index:1}
/* a tira de fotos da tela de morte passava da largura do celular (420 em 375) */
#dExtra{width:100%;max-width:420px}
.ql-dx{width:100%;max-width:420px;margin:4px 0 14px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);border-radius:18px;padding:12px 14px;text-align:left;color:#fff}
.ql-dx .ql-m li{background:rgba(255,255,255,.07)}.ql-dx .ql-m li span{color:rgba(255,255,255,.55)}.ql-dx .ql-m li.ok span{color:var(--sun)}
.ql-dx h4{margin:0 0 2px;font:600 17px var(--f-t)}
.ql-dx .btn{width:100%;margin-top:8px}
`);

const est = n => { let h = ''; for (let i = 0; i < 3; i++) h += i < n ? '★' : '<i>★</i>'; return `<span class="ql-e" role="img" aria-label="${n} de 3 estrelas">${h}</span>`; };
QL.est = est;
const arte = v => seguro(() => (typeof QL.arte[v.id] === 'function' ? QL.arte[v.id]() : QL.arte[v.id]), '') || `<svg viewBox="0 0 160 100" aria-hidden="true"><rect width="160" height="100" fill="#ffc83d"/><text x="80" y="66" font-size="44" text-anchor="middle">${v.ic || '🎭'}</text></svg>`;
QL.desenho = arte;
const GR = [['meio', 'No meio da vida', 'o passado já aconteceu'], ['berco', 'Desde o berço', 'nascer já foi uma história'], ['regra', 'Uma regra só', 'o resto é com você']];

// ======================================================================
// ENFEITES DA TELA INICIAL (o prêmio das estrelas, só para olhar)
// ======================================================================
const cor = ['#ff5a4e', '#14a39a', '#ffffff', '#8e5cf0', '#4d7cfe'];
const ENF = [
  { id: 'band', n: 'Bandeirinhas', ic: '🎏', q: 3, svg: () => `<svg viewBox="0 0 375 90" style="position:absolute;top:0;left:0;width:100%" aria-hidden="true"><path d="M-5 8Q95 60 188 16T380 10" fill="none" stroke="#1e1b2e" stroke-width="2"/>${[12, 46, 80, 114, 148, 190, 226, 262, 298, 334].map((x, i) => { const y = x < 188 ? 12 + 26 * Math.sin((x / 188) * 3) : 12 + 5 * Math.sin(((x - 188) / 188) * 3); return `<path d="M${x} ${y.toFixed(0)}h22v28l-11-9l-11 9z" fill="${cor[i % 5]}" stroke="#1e1b2e" stroke-width="2"/>`; }).join('')}</svg>` },
  { id: 'pipa', n: 'Pipa no alto', ic: '🪁', q: 8, svg: () => '<svg viewBox="0 0 120 220" style="position:absolute;top:18px;right:6px;width:104px" aria-hidden="true"><g><animateTransform attributeName="transform" type="rotate" values="-6 60 40;7 60 40;-6 60 40" dur="5s" repeatCount="indefinite"/><path d="M60 8L92 44L60 92L28 44Z" fill="#ff5a4e" stroke="#1e1b2e" stroke-width="3"/><path d="M60 8V92M28 44H92" stroke="#1e1b2e" stroke-width="2"/><path d="M60 92Q40 120 62 146T54 200" fill="none" stroke="#1e1b2e" stroke-width="2"/><path d="M50 116l12 6l-12 6zM66 150l-12 6l12 6z" fill="#14a39a" stroke="#1e1b2e" stroke-width="1.5"/></g></svg>' },
  { id: 'papa', n: 'Papagaio espião', ic: '🦜', q: 15, svg: () => '<svg viewBox="0 0 120 120" style="position:absolute;top:26px;left:8px;width:92px" aria-hidden="true"><path d="M4 100H116" stroke="#7a4a21" stroke-width="7" stroke-linecap="round"/><path d="M52 98Q34 60 56 34Q74 18 86 38Q94 66 70 98Z" fill="#2ec27e" stroke="#1e1b2e" stroke-width="3"/><path d="M52 98L44 118L62 100Z" fill="#4d7cfe" stroke="#1e1b2e" stroke-width="2"/><path d="M84 40q16 2 8 18q-4-8-12-8z" fill="#1e1b2e"/><circle cx="74" cy="40" r="7" fill="#fff" stroke="#1e1b2e" stroke-width="2"/><circle cx="76" cy="40" r="3" fill="#1e1b2e"><animate attributeName="cx" values="76;72;76;76" dur="4s" repeatCount="indefinite"/></circle><path d="M52 60q12 12 4 30" stroke="#0c8a66" stroke-width="4" fill="none"/></svg>' },
  { id: 'lona', n: 'Lona de circo', ic: '🎪', q: 26, svg: () => `<svg viewBox="0 0 375 70" preserveAspectRatio="none" style="position:absolute;top:0;left:0;width:100%;height:64px" aria-hidden="true">${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<path d="M${i * 42} 0h42v40q-21 26-42 0z" fill="${i % 2 ? '#fff' : '#ff5a4e'}" stroke="#1e1b2e" stroke-width="2"/>`).join('')}</svg>` },
  { id: 'balao', n: 'Balões', ic: '🎈', q: 40, svg: () => `<svg viewBox="0 0 375 760" preserveAspectRatio="xMidYMax slice" style="position:absolute;inset:0;width:100%;height:100%" aria-hidden="true">${[[34, 690, 0], [340, 640, 1], [18, 560, 3], [352, 500, 4], [30, 420, 1], [346, 370, 0]].map(([x, y, c], i) => `<g><animateTransform attributeName="transform" type="translate" values="0 0;${i % 2 ? 5 : -5} -14;0 0" dur="${4 + i % 3}s" repeatCount="indefinite"/><path d="M${x} ${y + 24}q6 22 -2 46" stroke="#1e1b2e" stroke-width="1.5" fill="none"/><ellipse cx="${x}" cy="${y}" rx="18" ry="23" fill="${cor[c]}" stroke="#1e1b2e" stroke-width="2.5"/></g>`).join('')}</svg>` },
  { id: 'ouro', n: 'Chuva de estrelas', ic: '🌠', q: 60, svg: () => `<svg viewBox="0 0 375 760" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%" aria-hidden="true">${[[34, 52], [322, 116], [30, 206], [346, 236], [92, 40], [330, 716], [52, 690], [284, 36], [196, 734]].map(([x, y], i) => `<path d="M${x} ${y}l5 11l12 1l-9 8l3 12l-11-6l-11 6l3-12l-9-8l12-1z" fill="#fff" stroke="#1e1b2e" stroke-width="2"><animate attributeName="opacity" values="1;.25;1" dur="${2 + i % 4}s" repeatCount="indefinite"/></path>`).join('')}</svg>` }
];
QL.ENF = ENF;
const enfeita = () => {
  const t = $('scr-title'); if (!t || !t.querySelector || !document.createElement) return;
  const old = t.querySelector('.ql-orn'); if (old && old.remove) old.remove();
  const e = ENF.find(x => x.id === QL.M().en); if (!e || QL.total() < e.q) return;
  const d = document.createElement('div'); d.className = 'ql-orn'; d.innerHTML = e.svg(); if (t.insertBefore) t.insertBefore(d, t.firstChild);
};

// ======================================================================
// GALERIA
// ======================================================================
const tela = () => {
  let s = $('scr-ql'); if (s && s._ql) return s;
  const app = $('app'); if (!app || !document.createElement || !app.insertBefore) return null;
  s = document.createElement('section'); s.id = 'scr-ql'; s.className = 'scr'; s._ql = 1;
  app.insertBefore(s, $('sheet') || null);
  return s;
};
let rolou = 0;
const cartao = (v, lar) => { const n = QL.estrelas(v.id); return `<button class="ql-c${lar ? ' lar' : ''}${n === 3 ? ' ouro' : ''}" data-v="${v.id}"><span class="ar">${arte(v)}</span><b>${esc(v.n)}</b><span class="f">${esc(v.d)}</span>${v.st ? `<span class="s">${est(n)}</span>` : ''}</button>`; };
QL.abre = () => {
  const s = tela(); if (!s) return;
  const tot = QL.total(), tr = QL.TRAS;
  s.innerHTML = `<header class="bar"><button class="ib" id="qlBack" aria-label="Voltar">‹</button><h2>Vidas prontas</h2><span class="ql-n" aria-label="${tot} de ${QL.maximo()} estrelas">★ ${tot}</span></header>
  <div class="ql-b"><button class="btn big primary ql-sur" id="qlSur">🎲 Me surpreenda</button>
  ${tr ? `<div class="ql-h">Só tem uma dessas<small>${QL.M().tf ? `já feita ${QL.M().tf === 1 ? 'uma vez' : QL.M().tf + ' vezes'}` : 'uns 5 minutos'}</small></div><div class="ql-g">${cartao(tr, true)}</div>` : ''}
  ${GR.map(([k, t, sub]) => { const L = QL.V.filter(v => v.gr === k); return L.length ? `<div class="ql-h">${t}<small>${sub}</small></div><div class="ql-g">${L.map((v, i) => cartao(v, L.length % 2 && !i)).join('')}</div>` : ''; }).join('')}
  <div class="ql-h">Enfeites da tela inicial<small>${tot} de ${QL.maximo()} ★</small></div>
  <div class="ql-en">${ENF.map(e => `<button data-en="${e.id}" class="${QL.M().en === e.id && tot >= e.q ? 'on' : ''}${tot < e.q ? ' no' : ''}"${tot < e.q ? ' disabled' : ''} aria-label="${e.n}${tot < e.q ? `, com ${e.q} estrelas` : ''}"><span>${tot < e.q ? '🔒' : e.ic}</span>${tot < e.q ? `${e.q} ★` : e.n}</button>`).join('')}</div></div>`;
  UI().show('ql');
  const bx = s.querySelector('.ql-b'); if (bx) { bx.scrollTop = rolou; bx.onscroll = () => { rolou = bx.scrollTop; }; }
  $('qlBack').onclick = () => { B.sfx('tap'); B.screens.title(); };
  $('qlSur').onclick = () => { B.sfx('tap'); QL.sorteia(); };
  s.querySelectorAll('[data-v]').forEach(b => { b.onclick = () => { B.sfx('tap'); const id = b.dataset.v; if (tr && id === tr.id) tr.abre(); else QL.detalhe(id); }; });
  s.querySelectorAll('[data-en]').forEach(b => { b.onclick = () => { B.sfx('tap'); const m = QL.M(); m.en = m.en === b.dataset.en ? null : b.dataset.en; B.saveMeta(); s.querySelectorAll('[data-en]').forEach(x => x.classList.toggle('on', x.dataset.en === m.en)); UI().toast(m.en ? 'Enfeite na tela inicial' : 'Tela inicial sem enfeite', m.en ? ENF.find(e => e.id === m.en).ic : '🧹'); }; });
};
// sorteia, de preferência, um começo ainda não vivido
let ultimo = '';
QL.sorteia = () => { const L = QL.V.filter(v => v.id !== ultimo && v.gr !== 'oculto'), novo = L.filter(v => !QL.feito(v.id)); const v = B.pick(novo.length ? novo : L); ultimo = v.id; QL.detalhe(v.id, true); };

const idadeDe = (v, g) => (v.idade ? `começa aos ${QL.idade(v, g)}` : 'começa no berço');
QL.detalhe = (id, sorte) => {
  const v = QL.def(id); if (!v) return;
  let o = QL.pessoa(v);
  const n0 = QL.M().v[id] | 0;
  const G0 = () => ({ me: { g: o.g } });
  const quem = () => `<div class="a">${B.avatar({ id: 'demo', first: o.first, last: o.last, g: o.g, av: o.av, age: QL.idade(v, o.g) || 1, hap: 72, bond: 90, alive: true })}</div><div class="n">${esc(o.first)} ${esc(o.last)}<small>${esc(v.cid ? v.cid(o) : o.city)}, ${idadeDe(v, o.g)}</small></div>`;
  const alvo = (s, i) => `<li class="${n0 >> i & 1 ? 'ok' : ''}"><span>${n0 >> i & 1 ? '★' : '☆'}</span><div>${esc(QL.gx(s.d || (typeof s.t === 'function' ? s.t(null) : s.t), G0()))}</div></li>`;
  UI().open({
    title: v.n,
    top: `<div class="ql-d"><div class="ar">${arte(v)}</div><p class="f">${esc(v.d)}</p><p class="rg">${esc(v.rg)}</p><ul class="ql-m">${v.st.map(alvo).join('')}</ul>
    <div class="ql-q" id="qlQ">${quem()}<button id="qlG" aria-label="Trocar entre homem e mulher">⚧</button><button id="qlR" aria-label="Sortear outra pessoa">🎲</button></div>
    <div class="ql-go"><button class="btn big primary" id="qlGo" style="width:100%">${v.go || 'Começar'}</button></div>${sorte ? '<button class="btn" id="qlOut" style="width:100%;margin-top:8px">🎲 Sortear outra vida</button>' : ''}</div>`,
    items: [],
    mount: body => {
      const liga = () => {
        const q = body.querySelector('#qlQ'); if (!q) return;
        body.querySelector('#qlG').onclick = () => { B.sfx('tap'); o = QL.pessoa(v, o.g === 'f' ? 'm' : 'f'); red(); };
        body.querySelector('#qlR').onclick = () => { B.sfx('tap'); o = QL.pessoa(v, o.g); red(); };
      };
      const red = () => { const q = body.querySelector('#qlQ'); q.innerHTML = quem() + q.innerHTML.slice(q.innerHTML.indexOf('<button id="qlG"')); const li = body.querySelector('.ql-m'); if (li) li.innerHTML = v.st.map(alvo).join(''); liga(); };
      liga();
      const go = body.querySelector('#qlGo');
      if (go) go.onclick = async () => {
        B.sfx('tap');
        if (B._qlTemVida() && !(await UI().confirm('Começar outra vida?', B.adeus(), 'Começar', 'Cancelar', v.ic))) return;
        go.disabled = true; UI().close(); QL.comeca(id, o);
      };
      const ou = body.querySelector('#qlOut'); if (ou) ou.onclick = () => { B.sfx('tap'); QL.sorteia(); };
    }
  });
};

// ======================================================================
// O PASSADO CORRENDO
// ======================================================================
const FRASE = ['Nascendo de novo, só que com pressa…', 'Repetindo a tabuada…', 'Perdendo o guarda-chuva de sempre…', 'Conhecendo gente…', 'Pagando a conta de luz de anos atrás…', 'Procurando os documentos…', 'Quase lá. Falta lembrar a senha…'];
const vis = () => typeof document !== 'undefined' && !document.hidden;
QL.telaVive = (v, o) => {
  const s = tela(); if (!s) return;
  s.innerHTML = `<div class="ql-v" aria-live="off"><div class="a" id="qlVa">${B.avatar({ id: 'demo', first: o.first, g: o.g, av: o.av, age: 0, hap: 80, bond: 90, alive: true })}</div><div class="i"><span id="qlVi">0</span> <small>anos</small></div><p id="qlVp">${FRASE[0]}</p><div class="t"><i id="qlVt"></i></div></div>`;
  QL._av = o.av; QL._ph = 0;
  UI().show('ql');
};
QL.passoVive = (G, a, ate) => {
  const i = $('qlVi'); if (!i) return;
  i.textContent = a; const t = $('qlVt'); if (t && t.style) t.style.width = Math.round(100 * a / ate) + '%';
  const av = $('qlVa'); if (av) av.innerHTML = B.avatar({ id: 'demo', first: G.me.first, g: G.me.g, av: QL._av || G.me.av, age: a, hap: 75, bond: 90, alive: true });
  const m = G.moments[G.moments.length - 1], p = $('qlVp'); if (p) p.textContent = m && m.age >= a - 3 && !/^(Aprendeu|Sonho)/.test(m.t) ? `${m.icon || ''} ${m.t}` : FRASE[Math.min(FRASE.length - 1, Math.floor(FRASE.length * a / ate))];
};

// ======================================================================
// DENTRO DA VIDA: ficha, etiqueta e despedida
// ======================================================================
const nEst = q => (q.s || []).filter(Boolean).length;
QL.viewVida = () => {
  const G = B.G, v = QL.de(G); if (!v) return null;
  const q = G.ql, ex = (v.itens && seguro(() => v.itens(G), [])) || [];
  return {
    title: v.n,
    top: `<div class="ql-d"><div class="ar">${(v.cena && seguro(() => v.cena(G), '')) || arte(v)}</div><p class="rg" style="margin-top:10px">${esc(QL.gx(typeof v.rg2 === 'function' ? seguro(() => v.rg2(G), v.rg) : v.rg, G))}</p></div>`,
    items: ex.filter(Boolean).concat([{ h: 'Três estrelas', r: '★'.repeat(nEst(q)) + '☆'.repeat(3 - nEst(q)) }], v.st.map((s, i) => {
      const ok = q.s[i], p = !ok && s.pr ? seguro(() => s.pr(G), null) : null;
      return { icon: ok ? '⭐' : '☆', t: QL.gx(typeof s.t === 'function' ? s.t(G) : s.t, G), s: ok ? `Conseguiu aos ${B.anos(ok)}` : p ? p[1] : s.fim ? 'Conferida no fim da vida' : '', meter: ok ? { v: 100, c: '#f5c400' } : p ? { v: p[0] * 100, c: '#f5c400' } : null };
    }))
  };
};
QL.verVida = () => UI().open(QL.viewVida);
B.addMenu('me', { id: 'ql', order: 4, prison: true, cond: G => !!QL.de(G), item: G => { const v = QL.de(G); return [{ h: 'Vida pronta' }, { icon: v.ic, t: v.n, s: v.chama ? seguro(() => QL.gx(v.chama(G), G), '') : 'Regra, estrelas e o que dá para fazer', r: '★'.repeat(nEst(G.ql)) + '☆'.repeat(3 - nEst(G.ql)), go: true, fn: () => UI().push(QL.viewVida) }]; } });
// etiqueta tocável na barra da vida: é a porta de entrada do brinquedo
if (B.ui && B.ui.render) {
  const r0 = B.ui.render;
  B.ui.render = function () {
    const r = r0.apply(this, arguments);
    try {
      const G = B.G, v = B.ui.cur === 'game' && !QL.vivendo ? QL.de(G) : null, c = $('chips');
      if (v && !G.dead && c && c.insertAdjacentHTML) {
        c.insertAdjacentHTML('afterbegin', `<button class="chip ql-chip" id="qlChip">${v.ic} ${esc(v.chip ? QL.gx(seguro(() => v.chip(G), v.n), G) : v.n)} ${'★'.repeat(nEst(G.ql))}</button>`);
        c.style.display = ''; $('qlChip').onclick = () => { B.sfx('tap'); QL.verVida(); };
      }
    } catch (e) { console.error('ql chip', e); }
    return r;
  };
}
B.DEATH.push({
  id: 'ql', order: 21,
  html: G => { const v = QL.de(G); if (!v) return ''; const q = G.ql, fim = v.fim ? seguro(() => QL.gx(v.fim(G), G), '') : ''; return `<div class="ql-dx"><h4>${v.ic} ${esc(v.n)} ${est(nEst(q))}</h4>${fim ? `<p style="margin:2px 0 6px;font-size:15px;line-height:1.4">${esc(fim)}</p>` : ''}<ul class="ql-m">${v.st.map((s, i) => `<li class="${q.s[i] ? 'ok' : ''}"><span>${q.s[i] ? '★' : '☆'}</span><div>${esc(QL.gx(typeof s.t === 'function' ? s.t(G) : s.t, G))}</div></li>`).join('')}</ul><button class="btn" data-ql="r">${v.dn || 'Viver esse começo de novo'}</button><button class="btn ghost" data-ql="g">Ver as vidas prontas</button></div>`; },
  mount: (box, G) => { const v = QL.de(G); box.querySelectorAll('[data-ql]').forEach(b => { b.onclick = () => { B.sfx('tap'); if (b.dataset.ql === 'g') return QL.abre(); if (v.denovo) return v.denovo(); QL.detalhe(v.id); }; }); }
});

// ======================================================================
// PORTA DE ENTRADA na tela inicial
// ======================================================================
B.TITLE.unshift({ id: 'ql', icon: '🎭', t: 'Vidas prontas', fn: () => { rolou = 0; QL.abre(); } });
const prepara = () => { const S = B.screens; if (!S || !S.title || S.title._ql) return; const t0 = S.title; S.title = function () { const r = t0.apply(this, arguments); try { enfeita(); } catch (e) { console.error('ql enfeite', e); } return r; }; S.title._ql = true; S.title._ext = t0._ext; };
prepara();
QL.vis = vis;
})();
