/* BoboLife — Vida em roda (telas): a opção na tela Nova vida, a faixa no alto do popup, a tira do +1 ano, a folha da roda, o placar e "De quem foi a culpa".
   Motor em js/sys/roda.js. Todo nome digitado passa por esc antes de virar tela. */
'use strict';
(function () {
const B = window.B, RD = B && B.sys && B.sys.roda; if (!RD || !RD.embrulha || typeof document === 'undefined' || !document.createElement || !document.head) return;
const { X, de, ativos, nomes, BI, COR, junta, limpa } = RD, UI = () => B.ui, esc = s => B.esc(String(s == null ? '' : s)), el = id => document.getElementById(id), ras = RD.ras;

B.css(`
.rda-bi{width:44px;height:44px;flex:none;border-radius:50%;display:grid;place-items:center;font-size:25px;line-height:1;--tg:0;background:var(--c);box-shadow:inset 0 0 0 2.5px #1e1b2e}
.rda-pq .rda-bi,.rda-bi.pq{width:32px;height:32px;font-size:18px;box-shadow:inset 0 0 0 2px #1e1b2e}
.rda-bs{display:flex;flex:none}.rda-bs>*+*{margin-left:-12px}
/* a faixa: uma aba presa no alto do cartão. O cartão cede a altura, e se faltar lugar o emoji sai antes de qualquer botão */
.modal.rda-on{display:flex;flex-direction:column;align-items:center;justify-content:center;padding-top:10px;padding-bottom:10px}
.modal.rda-on>.modal-card{flex:0 1 auto;min-height:0;max-height:none}
#rdaFx{position:relative;z-index:1;flex:none;display:flex;align-items:center;gap:9px;max-width:min(392px,calc(100% - 20px));min-height:44px;margin-bottom:-13px;padding:4px 16px 4px 5px;border-radius:24px;background:var(--c);color:#1e1b2e;box-shadow:0 0 0 4px var(--ink);text-align:left;animation:rda-cai .34s cubic-bezier(.3,1.5,.5,1)}
#rdaFx .rda-bi{width:36px;height:36px;font-size:21px;background:#fff}
#rdaFx .rda-bs>*+*{margin-left:-14px}
#rdaFx b{display:block;font:600 18px/1.15 var(--f-t);overflow-wrap:anywhere}
#rdaFx small{display:block;font:700 14px/1.22 var(--f-b);text-wrap:pretty}
#rdaFx.rda-re{border-radius:24px 24px 18px 18px}
.modal.rda-on:not(.rda-ar)>.modal-card{padding-top:26px}
.modal.rda-on .m-ico.rda-some{display:none}
#toasts.rda-tr0{z-index:1}
@keyframes rda-cai{from{transform:translateY(-16px) rotate(-3deg)}}
[data-texto="2"] #rdaFx{--tg:.14}
/* a tira: de quem é o +1 ano */
#rdaBar{grid-column:1/-1;position:relative;display:flex;align-items:center;gap:7px;min-height:32px;width:100%;padding:0 10px 0 4px;border-radius:99px;background:var(--c);color:#1e1b2e;font:600 15px/1.1 var(--f-t);text-align:left}
#rdaBar::after{content:'';position:absolute;inset:-7px 0}
#rdaBar i{font-style:normal;font-size:19px;--tg:0;width:26px;text-align:center}
#rdaBar span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#rdaBar small{font:800 12.5px var(--f-b);white-space:nowrap}
#rdaBar.rda-nv{animation:rda-pisca .5s ease-in-out 5 alternate}
@keyframes rda-pisca{to{box-shadow:0 0 0 4px var(--tom)}}
/* quem está na roda */
.rda-abre{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:9px 12px;min-height:56px;border-radius:14px;border:2px dashed var(--line);background:none;color:var(--tx)}
.rda-abre i{font-style:normal;font-size:25px;--tg:0}.rda-abre b{display:block;font:600 16px/1.2 var(--f-t)}.rda-abre small{display:block;font:600 13.5px/1.3 var(--f-b);color:var(--tx2)}
.rda-cx{border:2px solid var(--line);border-radius:16px;padding:10px 10px 8px;background:var(--bg2)}
.rda-cx h4{margin:0 2px 2px;font:600 16px var(--f-t)}.rda-cx>p{margin:0 2px 9px;font:600 13.5px/1.35 var(--f-b);color:var(--tx2)}
.rda-p{display:flex;align-items:center;gap:8px;margin-bottom:7px}
.rda-p input{flex:1;min-width:0;width:auto;min-height:44px;padding:8px 12px;border-radius:12px;border:2px solid var(--line);background:var(--bg);font:700 16px var(--f-b);color:var(--tx)}
.rda-tr{width:44px;height:44px;flex:none;border-radius:12px;font-size:17px;color:var(--tx2)}
.rda-ln{display:flex;gap:8px;flex-wrap:wrap}.rda-ln button{flex:1 1 auto;min-height:44px;padding:6px 12px;border-radius:12px;font:600 15px/1.15 var(--f-t);color:var(--tx);background:var(--bg);border:2px solid var(--line)}
.rda-ln button.fraco{border-color:transparent;background:none;color:var(--tx2);text-decoration:underline;text-underline-offset:4px}
.rda-ed{margin-bottom:12px}
/* o placar e a culpa */
.rda-cab{display:flex;gap:12px;align-items:center;margin:2px 4px 12px}.rda-cab .av{width:66px;height:66px;flex:none;border-radius:50%;background:var(--bg2)}
.rda-cab p{margin:0;font:500 18px/1.3 var(--f-t);text-wrap:pretty;overflow-wrap:anywhere}
.rda-b{display:block;width:100%;text-align:left;border-radius:18px;padding:11px 14px 12px;margin:0 0 9px;background:var(--card);border:2px solid var(--line);color:var(--tx)}
.rda-b h4{display:flex;align-items:center;gap:8px;margin:0;font:600 15.5px/1.2 var(--f-t);color:var(--tx2)}.rda-b h4 i{font-style:normal;font-size:20px;--tg:0}
.rda-b.fech{display:flex;align-items:center;gap:10px;min-height:56px;padding:9px 12px;border-style:dashed;background:var(--bg2)}
.rda-b.fech h4{flex:1;color:var(--tx);font-size:17px}.rda-b.fech em{font:600 14px var(--f-t);color:var(--tx2);white-space:nowrap}
.rda-b.ab{animation:rda-vira .38s ease-out}@keyframes rda-vira{from{transform:rotateX(70deg);opacity:0}}
.rda-q{display:flex;align-items:center;gap:10px;margin:6px 0 5px}.rda-q b{font:600 25px/1.1 var(--f-t);overflow-wrap:anywhere;min-width:0}
.rda-b>p{margin:0;font-size:16px;line-height:1.45;overflow-wrap:anywhere;text-wrap:pretty}
.rda-fi{display:grid;grid-template-columns:44px minmax(0,1fr);gap:2px 11px;align-items:center;padding:9px 0;border-top:1px solid var(--line)}.rda-fi:first-of-type{border-top:0}
.rda-fi b{display:block;font:600 17px/1.2 var(--f-t);overflow-wrap:anywhere}.rda-fi b u{text-decoration:none;color:var(--tx2);font-weight:500}.rda-fi small{display:block;font:600 14.5px/1.35 var(--f-b);color:var(--tx2);overflow-wrap:anywhere}
.rda-fim{font:500 19px/1.3 var(--f-t);text-align:center;margin:14px 8px 12px;text-wrap:balance}
.rda-bt{display:grid;gap:8px;margin:4px 0 6px}.rda-bt .btn{width:100%;white-space:normal;line-height:1.2}
.rda-tudo{display:block;margin:0 0 8px auto;min-height:44px;padding:0 8px;font:700 14.5px var(--f-b);color:var(--tx2);text-decoration:underline;text-underline-offset:4px}
.rda-msg{display:block;width:100%;min-height:200px;margin:0 0 10px;padding:10px 12px;border-radius:14px;border:2px solid var(--line);background:var(--bg2);color:var(--tx);font:600 14.5px/1.4 var(--f-b);resize:vertical}
.rda-nt{font-size:13.5px;line-height:1.4;color:var(--tx2);margin:4px 4px 8px}
.li.rda-l{margin:8px 0 6px;padding:10px 34px 10px 12px;min-height:48px;border:1.5px dashed var(--tx2);border-radius:14px;background:var(--bg2);cursor:pointer;-webkit-tap-highlight-color:transparent}
.li.rda-l::before{display:none}
.li.rda-l::after{content:'';position:absolute;right:15px;top:50%;width:8px;height:8px;border:solid var(--tx2);border-width:2.5px 2.5px 0 0;transform:translateY(-50%) rotate(45deg)}
.li.rda-l:focus-visible{outline:3px solid var(--tom);outline-offset:2px}
@media(orientation:landscape) and (max-height:500px){#rdaFx{min-height:38px}#rdaFx .rda-bi{width:30px;height:30px;font-size:18px}}
@media(prefers-reduced-motion:reduce){#rdaFx,#rdaBar.rda-nv,.rda-b.ab{animation:none}}
`);
const cor = i => COR[i % COR.length], bicho = (p, i, cl) => `<span class="rda-bi${cl ? ' ' + cl : ''}" style="--c:${cor(i)}" aria-hidden="true">${BI[p.b] || BI[0]}</span>`;
const varios = (R, w, cl) => `<span class="rda-bs">${w.slice(0, 4).map(i => bicho(R.t[i], i, cl)).join('')}</span>`;

// ======================================================================
// A FAIXA DO POPUP (js/ui.js chama UI.aoDesenhar a cada cartão desenhado)
// ======================================================================
let atual = null;
const tiraFaixa = m => { const f = el('rdaFx'); if (f) f.remove(); m.classList.remove('rda-on', 'rda-ar'); const t = el('toasts'); if (t) t.classList.remove('rda-tr0'); atual = null; };
const faixa = (m, card, R, q, b, l) => {
  let f = el('rdaFx'); if (f) f.remove(); f = document.createElement('div'); f.id = 'rdaFx'; f.style.setProperty('--c', q.w.length > 1 ? '#ffd54a' : cor(q.w[0])); if (l) f.className = 'rda-re';
  f.innerHTML = `${varios(R, q.w)}<span><b>${esc(b)}</b>${l ? `<small>${esc(l)}</small>` : ''}</span>`; m.insertBefore(f, card); m.classList.add('rda-on'); m.classList.toggle('rda-ar', !!card.querySelector('.ar_q'));
  card.setAttribute('aria-labelledby', 'rdaFx ' + (card.getAttribute('aria-labelledby') || '').replace(/^rdaFx /, ''));
  requestAnimationFrame(() => { if (el('rdaFx') !== f) return; const t = el('toasts'); if (t) t.classList.toggle('rda-tr0', f.offsetTop < 130); const i = card.querySelector('.m-ico'); if (i && i.parentNode === card && card.scrollHeight > card.clientHeight + 2 && (!i.querySelector('svg') || i.querySelector('.av'))) i.classList.add('rda-some'); });
};
const nosso = (R, q) => (q.to ? 'todo mundo' : junta(q.w.map(i => R.t[i].n)));
const veredito = (R, q) => {
  const bom = q.v >= 3 || (q.v > -3 && /good/.test(q.cor)), mau = q.v <= -3 || (q.v < 3 && /bad/.test(q.cor)), k = q.dead ? 'morte' : bom ? 'bom' : mau ? 'ruim' : 'nada', L = q.y != null && q.v <= -3 && !q.dead ? X.PAGA : X.FOI[k]; q.foi = 2;
  return RD.poe(L[(R.c + R.nv) % L.length], { A: nosso(R, q), d: q.y != null ? X.PRENDA[q.y][1] : '' });
};
const liga = () => {
  const U = UI(); if (!U || !U.modal || U._rda) return; U._rda = true;
  const em = RD.embrulha(U.modal); U.modal = function () { const p = em.apply(this, arguments); if (de(B.G) && p && p.then) p.then(() => { const q = atual; if (q) setTimeout(() => { if (atual === q && !q.em && !U.modalOpen()) tiraFaixa(el('modal')); }, 260); }); return p; }; U.act = RD.embrulhaAcao(U.act);
  U.aoDesenhar = (d, isRes, m, card) => {
    const R = de(B.G), q = d && d._rda; if (!R || !m) { if (el('rdaFx')) tiraFaixa(m); return; }
    if (q) { const novo = atual !== q; atual = q; if (novo || q.foi) faixa(m, card, R, q, q.foi && !novo ? 'Ainda é a vez de ' + nosso(R, q) : 'Vez de ' + nosso(R, q), q.foi ? '' : q.l); q.foi = 0; return; }
    if (isRes && atual && atual.foi === 1) return faixa(m, card, R, atual, veredito(R, atual), '');
    if (atual && atual.em) return faixa(m, card, R, atual, 'Ainda é a vez de ' + nosso(R, atual), ''); // pergunta dentro da pergunta: a vez não muda
    if (el('rdaFx')) tiraFaixa(m);
  };
  const r0 = U.render; U.render = function () { const r = r0.apply(this, arguments); if ((B.G && B.G.roda) || el('rdaBar')) try { tira(); } catch (e) { console.error('roda', e); } return r; };
};

// ======================================================================
// A TIRA DO +1 ANO
// ======================================================================
const tira = () => {
  const G = B.G, R = de(G), st = el('stats'); let b = el('rdaBar'); if (!R || G.dead || UI().cur !== 'game' || !st || !st.children.length) { if (b) b.remove(); return; }
  if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = 'rdaBar'; b.onclick = () => { B.sfx('tap'); UI().open(RD.vRoda); }; }
  if (b.parentNode !== st) st.insertBefore(b, st.firstChild);
  RD.acorda(G, R); const p = R.t[R.d], nv = R.de === G.me.age, k = [R.d, p.n, p.b, nv, R.ate, R.s].join('|'); if (b._k === k) return; const era = b._k; b._k = k;
  b.style.setProperty('--c', cor(R.d)); b.innerHTML = `<i aria-hidden="true">${BI[p.b] || BI[0]}</i><span>${esc(nv && G.me.age ? 'Passe para ' + p.n : '+1 ano é com ' + p.n)}</span><small>${esc('até os ' + R.ate)}</small>`;
  b.setAttribute('aria-label', `O mais um ano é com ${p.n}, até os ${R.ate} anos. Abrir a roda`); b.classList.toggle('rda-nv', nv && !!era);
};

// ======================================================================
// QUEM ESTÁ NA RODA: o mesmo formulário na tela Nova vida e na folha
// ======================================================================
const garante = () => { if (ras.L.length < 2) ras.L = RD.daMeta(); };
const editor = () => { garante(); return `${ras.L.map((p, i) => `<div class="rda-p"><button type="button" class="rda-bi" style="--c:${cor(i)}" data-rda="bi" data-n="${i}" aria-label="Trocar o bichinho de ${esc(p.n || X.LUGAR[i])}">${BI[p.b]}</button><input data-rda="nm" data-n="${i}" maxlength="${12}" autocomplete="off" autocapitalize="words" enterkeyhint="next" value="${esc(p.n)}" placeholder="${X.LUGAR[i]}" aria-label="Nome ${i + 1}">${ras.L.length > 2 ? `<button type="button" class="rda-tr" data-rda="tr" data-n="${i}" aria-label="Tirar ${esc(p.n || X.LUGAR[i])}">✕</button>` : ''}</div>`).join('')}`; };
const LINHAS = 'Cada escolha é de uma pessoa, e no fim sai de quem foi a culpa. Sem nome, vale o lugar na sala.';
RD.campo = () => `<div class="fld" id="rdaCampo">${miolo()}</div>`;
const miolo = () => (ras.on ? `<div class="rda-cx"><h4>👥 Quem está na roda</h4><p>${LINHAS}</p>${editor()}<div class="rda-ln">${ras.L.length < 6 ? '<button type="button" data-rda="mais">＋ Mais alguém</button>' : ''}<button type="button" class="fraco" data-rda="lig">Jogar sem roda</button></div></div>` : '<button type="button" class="rda-abre" data-rda="lig"><i aria-hidden="true">👥</i><span><b>Jogar em roda</b><small>Um celular, a sala inteira, uma vida só.</small></span></button>');
// os toques do formulário, onde quer que ele esteja (caixa: o elemento que é refeito)
const mexe = (raiz, caixa, faz) => {
  const refaz = i => { const c = raiz.querySelector(caixa); if (!c) return; c.innerHTML = faz(); if (i != null) { const x = c.querySelectorAll('input')[i]; if (x) x.focus({ preventScroll: true }); } };
  raiz.addEventListener('click', e => {
    const b = e.target.closest('[data-rda]'); if (!b || b.tagName === 'INPUT' || !raiz.contains(b)) return; const k = b.dataset.rda, n = +b.dataset.n; B.sfx('tap');
    if (k === 'lig') { ras.on = !ras.on; garante(); refaz(); const c = raiz.querySelector(caixa); if (ras.on && c) c.scrollIntoView({ block: 'nearest' }); }
    else if (k === 'bi') { let j = ras.L[n].b; do j = (j + 1) % BI.length; while (ras.L.some((p, i) => i !== n && p.b === j)); ras.L[n].b = j; b.textContent = BI[j]; }
    else if (k === 'tr') { ras.L.splice(n, 1); refaz(); } else if (k === 'mais' && ras.L.length < 6) { ras.L.push({ n: '', b: RD.livre(ras.L) }); refaz(ras.L.length - 1); }
  });
  raiz.addEventListener('input', e => { const t = e.target; if (t && t.dataset && t.dataset.rda === 'nm') ras.L[+t.dataset.n].n = limpa(t.value); });
  raiz.addEventListener('keydown', e => { const t = e.target; if (e.key !== 'Enter' || !t || !t.dataset || t.dataset.rda !== 'nm') return; e.preventDefault(); const x = raiz.querySelectorAll('input[data-rda=nm]')[+t.dataset.n + 1]; if (x) x.focus(); else t.blur(); });
};
{ const c = el('createBody'); if (c) mexe(c, '#rdaCampo', miolo); }
// código de desafio e vida pronta não passam pela tela Nova vida: uma linha na folha deles
RD.vTurma = nova => ({
  title: 'Jogar em roda', top: `<div class="rda-ed"><p class="rda-nt">${LINHAS}</p><div id="rdaEd">${ras.L = ras.L.length ? ras.L : RD.daMeta(), corpo()}</div></div>`,
  items: !nova && B.G && !B.G.dead && UI().cur === 'game' ? [{ icon: '👥', t: 'Começar a roda', s: 'Daqui para a frente. O que já passou não é culpa de ninguém', hot: true, fn: () => { const G = B.G, L = ras.L; if (G.roda) delete G.roda; RD.comeca(G, L); ras.on = false; B.save(); UI().close(); UI().render(); } }]
    : [{ icon: '👥', t: ras.on ? 'Pronto' : 'Ligar a roda', s: 'Vale para a próxima vida que nascer', hot: true, fn: () => { ras.on = true; UI().back(); } }, ras.on ? { icon: '🙋', t: 'Jogar sem roda', fn: () => { ras.on = false; UI().back(); } } : null].filter(Boolean),
  mount: b => { const r = b.querySelector('.rda-ed'); if (r) mexe(r, '#rdaEd', corpo); }
});
const corpo = () => editor() + (ras.L.length < 6 ? '<div class="rda-ln"><button type="button" data-rda="mais">＋ Mais alguém</button></div>' : '');
const convite = () => ({ icon: '👥', t: 'Jogar em roda', s: ras.on ? junta(RD.prontos(ras.L).map(p => p.n)) : 'Um celular, a sala inteira, uma vida só', go: true, fn: () => { garante(); UI().push(() => RD.vTurma(1)); } }); // 1: é a roda da vida que vai nascer, mesmo com outra aberta
const DL = B.sys.desafio; if (DL && DL.vVida) { const v0 = DL.vVida; DL.vVida = function () { const f = v0.apply(this, arguments); return () => { const v = f(), L = v && v.items, i = L ? L.findIndex(x => x && x.cls === 'dl-go') : -1; if (i >= 0) L.splice(i + 1, 0, convite()); return v; }; }; }
const QL = B.sys.modos; if (QL && QL.detalhe) { const d0 = QL.detalhe; QL.detalhe = function () { const U = UI(), o0 = U.open; U.open = function (v) { U.open = o0; if (v && Array.isArray(v.items)) { const L = v.items; Object.defineProperty(v, 'items', { configurable: true, enumerable: true, get: () => L.concat(convite()) }); } return o0.call(this, v); }; try { return d0.apply(this, arguments); } finally { U.open = o0; } }; }

// ======================================================================
// A FOLHA DA RODA, no meio da vida
// ======================================================================
RD.vRoda = () => {
  const G = B.G, R = G && G.roda; if (!R || R.off) return RD.vTurma();
  const A = ativos(R);
  return { title: 'A roda', items: [
    ...A.map(i => ({ icon: bicho(R.t[i], i), bg: 'none', t: R.t[i].n, s: `${R.t[i].q ? (R.t[i].q === 1 ? '1 escolha' : R.t[i].q + ' escolhas') : 'Ainda não escolheu nada'}${i === R.d ? `. Está com o celular até os ${R.ate}` : ''}`, go: true, fn: () => UI().push(vPessoa(i)) })),
    A.length < 6 ? { icon: '➕', t: 'Pôr mais alguém', s: 'Chegou visita', fn: async () => { const n = limpa(await UI().ask('Quem chegou?', 'Até doze letras. Apelido vale.', '', { max: 12, icon: '👋', ok: 'Entrar na roda' })); if (!n) return; const v = R.t.findIndex(p => p.x && p.n.toLowerCase() === n.toLowerCase()); if (v >= 0) delete R.t[v].x; else { const L = RD.prontos(R.t.concat([{ n, b: RD.livre(R.t) }]).slice(-6)); R.t.push(L[L.length - 1]); } meta(R); salva(); } } : null,
    { h: 'Agora' },
    A.length > 1 ? { icon: '📱', t: 'Passar o celular já', s: 'O +1 ano vai para outra pessoa', fn: () => { RD.passa(G, R); salva(); UI().close(); } } : null,
    R.c > 2 ? { icon: '📋', t: 'Placar até aqui', s: R.c + ' escolhas', go: true, fn: () => UI().push(RD.vPlacar('z')) } : null,
    { icon: '🚪', t: 'Sair da roda', s: 'A vida continua com quem estiver com o celular', fn: async () => { if (await UI().confirm('Sair da roda?', 'As escolhas voltam a ser de uma pessoa só. O que já foi anotado aparece na despedida.', 'Sair', 'Ficar', '🚪')) { R.off = 1; salva(); UI().close(); } } }
  ].filter(Boolean) };
};
const salva = () => { const G = B.G, R = G.roda; if (!R.off && R.t[R.d].x) RD.passa(G, R); B.save(); UI().render(); UI().refresh(); };
const meta = R => { const L = ativos(R).map(i => R.t[i]); B.meta.roda = Object.assign({}, B.meta.roda, { t: L.map(p => p.n), b: L.map(p => p.b) }); B.saveMeta(); };
const vPessoa = i => () => {
  const R = de(B.G), p = R && R.t[i]; if (!p || p.x) return null;
  return { title: p.n, items: [
    { icon: '✏️', t: 'Trocar o nome', fn: async () => { const n = limpa(await UI().ask('Qual é o nome?', 'Até doze letras. Apelido vale.', p.n, { max: 12 })); if (n) { p.n = n; meta(R); salva(); } } },
    { icon: bicho(p, i), bg: 'none', t: 'Trocar o bichinho', fn: () => { let j = p.b; do j = (j + 1) % BI.length; while (R.t.some((z, k) => k !== i && !z.x && z.b === j)); p.b = j; meta(R); salva(); } },
    { icon: '👋', t: 'Tirar da roda', s: ativos(R).length > 2 ? 'Foi embora, dormiu ou pediu para sair' : 'Com uma pessoa só, a roda acaba', fn: () => { p.x = 1; if (ativos(R).length < 2) { R.off = 1; delete p.x; salva(); UI().close(); return; } meta(R); UI().back(); salva(); } }
  ] };
};
B.addMenu('menu', { id: 'roda', top: true, order: 40, prison: true, space: true, item: G => { const R = de(G); return R ? { icon: '👥', t: 'A roda', s: junta(nomes(R)), go: true, busca: 'roda turma amigos celular vez placar', fn: () => UI().push(RD.vRoda) } : { icon: '👥', t: G.roda ? 'Voltar para a roda' : 'Jogar em roda', s: G.roda ? junta(nomes(G.roda)) : 'Um celular, a sala inteira, uma vida só', go: true, busca: 'roda turma amigos grupo familia festa celular juntos jogar jogadores duas pessoas multiplayer', fn: () => { if (G.roda) { delete G.roda.off; RD.foto0(G); B.save(); UI().close(); UI().render(); } else { garante(); UI().push(RD.vTurma); } } }; } });

// ======================================================================
// O PLACAR
// ======================================================================
const fichas = L => L.map(f => `<div class="rda-fi">${bicho(f, f.i)}<div><b>${esc(f.n)} <u>· ${esc(f.cargo)}</u></b><small>${esc(f.t)}</small></div></div>`).join('');
RD.vPlacar = k => () => {
  const G = B.G, R = G && G.roda; if (!R) return null; const L = RD.fichas(G, R).sort((a, b) => b.v - a.v), com = L.filter(f => f.q);
  return { title: 'Placar da roda', top: `<div class="rda-cab">${B.avatar(G.me)}<p>${esc(RD.poe(RD.fixa(R, 'pl' + k, X.PLACAR[k] || X.PLACAR.z), { P: G.me.first, i: G.me.age }))}</p></div><div class="rda-b">${fichas(L)}</div>${com.length > 1 ? `<p class="rda-fim">${esc(`Na frente, ${com[0].n}. Na lanterna, ${com[com.length - 1].n}.`)}</p>` : ''}`, items: [] };
};
const D = B.diario; if (D && D.cls) { const c0 = D.cls; D.cls = (its, i) => (its[i].k === 'rda' ? ' rda-l' : c0(its, i)); }
const naLinha = () => {
  const log = el('log'); if (!log || log._rda) return; log._rda = 1;
  const toca = e => { const b = e.target && e.target.closest && e.target.closest('.rda-l'); if (!b || !B.G || !B.G.roda || (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ')) return; e.preventDefault(); B.sfx('tap'); const u = B.G.log[B.G.log.length - 1], it = u && u.items.find(x => x.k === 'rda'); UI().open(RD.vPlacar(it ? it.rda : 'z')); };
  log.addEventListener('click', toca); log.addEventListener('keydown', toca);
  const veste = () => log.querySelectorAll('.rda-l:not([role])').forEach(b => { b.setAttribute('role', 'button'); b.tabIndex = 0; }); if (typeof MutationObserver !== 'undefined') new MutationObserver(veste).observe(log, { childList: true, subtree: true }); veste();
};

// ======================================================================
// DE QUEM FOI A CULPA
// ======================================================================
const copia = async txt => {
  try { await navigator.clipboard.writeText(txt); return true; } catch (e) { }
  try { const t = document.createElement('textarea'); t.value = txt; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; document.body.appendChild(t); t.select(); t.setSelectionRange(0, txt.length); const ok = document.execCommand('copy'); t.remove(); return ok; } catch (e) { return false; }
};
let aberto = { G: null }; // o que já foi virado nesta despedida
RD.vCulpa = () => {
  const G = B.G, R = G && G.roda; if (!R || !G.dead) return null; const C = RD.culpa(G), cedo = RD.cedo(G); if (aberto.G !== G) aberto = { G }; if (cedo) C.blocos.forEach(o => { aberto[o.k] = 1; });
  const bloco = (o, i) => (aberto[o.k] ? `<section class="rda-b"><h4><i aria-hidden="true">${o.ic}</i>${esc(o.h)}</h4><div class="rda-q">${o.w.length ? varios(R, o.w) : ''}<b>${esc(o.n)}</b></div><p>${esc(o.x)}</p></section>` : `<button type="button" class="rda-b fech" data-b="${i}"><h4><i aria-hidden="true">${o.ic}</i>${esc(o.h)}</h4><em>Foi…</em></button>`);
  return {
    title: cedo ? 'A turma toda' : 'De quem foi a culpa',
    top: `<div class="rda-cu"><div class="rda-cab">${B.avatar(Object.assign({}, G.me, { alive: true, hap: Math.max(60, G.me.hap || 0) }))}<p>${esc(C.abre)}</p></div>${C.blocos.some(o => !aberto[o.k]) ? '<button type="button" class="rda-tudo">Virar tudo de uma vez</button>' : ''}<div id="rdaBl">${C.blocos.map(bloco).join('')}</div>
      <section class="rda-b"><h4><i aria-hidden="true">🗂️</i>${esc(cedo ? 'Quem esteve aqui' : X.H.fichas)}</h4>${fichas(C.fichas)}</section>${C.contas ? `<section class="rda-b"><h4><i aria-hidden="true">🧽</i>${esc(X.H.contas)}</h4><p style="margin-top:5px">${esc(C.contas)}</p></section>` : ''}
      <p class="rda-fim">${esc(C.fecha)}</p><div id="rdaTx"></div><div class="rda-bt">${cedo ? '' : '<button type="button" class="btn primary" id="rdaCop">Copiar para mandar no grupo</button>'}<button type="button" class="btn" id="rdaOut">Outra vida com a mesma turma</button></div>${C.cpi ? '<p class="rda-nt">Dinheiro em valores de hoje, para ninguém pôr a culpa na inflação.</p>' : ''}</div>`,
    items: [],
    mount: b => {
      const r = b.querySelector('.rda-cu'); if (!r) return;
      r.addEventListener('click', async e => {
        const f = e.target.closest('.rda-b.fech'), t = e.target.closest('.rda-tudo');
        if (f) { const o = C.blocos[+f.dataset.b]; aberto[o.k] = 1; B.sfx(/^(salva|melhor|casou)$/.test(o.k) ? 'good' : 'pop'); f.insertAdjacentHTML('afterend', bloco(o)); const n = f.nextElementSibling; f.remove(); n.classList.add('ab'); n.tabIndex = -1; n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest' }); if (C.blocos.every(z => aberto[z.k])) { const x = r.querySelector('.rda-tudo'); if (x) x.remove(); } return; }
        if (t) { B.sfx('tap'); C.blocos.forEach(o => { aberto[o.k] = 1; }); UI().refresh(); return; }
        if (e.target.closest('#rdaOut')) { B.sfx('tap'); RD.deNovo(); return; }
        if (!e.target.closest('#rdaCop')) return; B.sfx('tap'); const m = RD.mensagem(G), c = r.querySelector('#rdaCop');
        if (await copia(m)) { c.textContent = 'Copiada ✓'; UI().toast('Copiada. Agora é colar no grupo e sair de perto.', '⚖️'); return; }
        const x = r.querySelector('#rdaTx'); x.innerHTML = '<textarea class="rda-msg" readonly aria-label="A mensagem"></textarea>'; const a = x.firstChild; a.value = m; a.focus(); a.select(); try { a.setSelectionRange(0, m.length); } catch (er) { } UI().toast('O aparelho não deixou copiar. O texto está marcado: copie por ele.', '⚠️');
      });
    }
  };
};
// das Novidades: a tela Nova vida já com o campo aberto e à vista
RD.chama = nova => { ras.on = true; nova(); setTimeout(() => { const c = el('rdaCampo'); if (c) c.scrollIntoView({ block: 'center' }); }, 350); };
RD.deNovo = () => { const R = B.G && B.G.roda; if (R) { const A = ativos(R).length > 1 ? ativos(R) : R.t.map((p, i) => i); ras.L = A.slice(0, 6).map(i => ({ n: R.t[i].n, b: R.t[i].b })); ras.on = true; } UI().close(); B.clearSave(); B.G = null; B.screens.create(); const c = el('rdaCampo'); if (c) c.scrollIntoView({ block: 'nearest' }); };
const porta = G => !!(G.roda && Array.isArray(G.roda.t) && G.roda.c >= 3) && !(B.sys.ese && B.sys.ese.mudo);
B.PORTAS.push({ id: 'roda', order: 0.5, larga: 1, icon: '⚖️', t: 'De quem foi a culpa', s: G => { const n = nomes(G.roda).length ? nomes(G.roda) : G.roda.t.map(p => p.n); return n.length > 3 ? `${n.slice(0, 2).join(', ')} e mais ${n.length - 2} no banco dos réus` : junta(n) + ' no banco dos réus'; }, cond: G => porta(G) && !RD.cedo(G), fn: () => UI().open(RD.vCulpa) });
B.PORTAS.push({ id: 'rodac', order: 0.5, larga: 1, icon: '💛', t: 'A turma toda', s: G => junta(nomes(G.roda).length ? nomes(G.roda) : G.roda.t.map(p => p.n)), cond: G => porta(G) && RD.cedo(G), fn: () => UI().open(RD.vCulpa) });

if (B.quando) B.quando(() => { liga(); naLinha(); }); else { liga(); naLinha(); }
})();
