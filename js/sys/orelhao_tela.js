/* BoboLife — O orelhão da esquina (or_), 3 de 3: o desenho, a ligação em tela cheia e a conta. CARREGAR DEPOIS de orelhao.js.
   A conversa inteira é refeita a partir de G.or a cada toque: fechar no meio não perde nada. */
'use strict';
(function () {
const B = window.B, S = B && B.sys, OR = S && S.orelhao; if (!OR) return;
const X = OR.X, esc = s => B.esc(String(s == null ? '' : s)), DOM = typeof document !== 'undefined' && !!document.head;

// ===== O DESENHO: cena de 360 x 160. id = lugar da volta (X.VOLTA) ou tipo de telefone (X.NOME)
const P = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`, L = (d, c, w, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`, Q = (x, y, w, h, f, r = 0, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${e}/>`;
const caixa = (x, y, c, e) => Q(x, y, 32, 46, c, 5) + Q(x + 5, y + 5, 22, 7, '#17142a', 2) + [0, 1, 2, 3].map(l => [0, 1, 2].map(k => Q(x + 6 + k * 7.4, y + 16 + l * 5.6, 5.2, 3.8, e, 1.2)).join('')).join('') + Q(x + 11, y + 40, 10, 3, '#17142a', 1.5);
const FUNDO = {
  orelha: () => Q(176, 104, 8, 50, '#59506e') + P('M128 112C108 38 146 10 180 10s72 28 52 102q-6 5-13 0Z', '#f0692f') + P('M141 110C126 48 154 26 180 26s54 22 39 84Z', '#3b2140') + P('M136 62C140 34 156 20 172 16c-14 10-24 24-27 46Z', '#ffa262', 'opacity=".8"') + caixa(160, 48, '#8c93a8', '#e9ecf5'),
  cabine: () => Q(136, 8, 88, 146, '#b3322f', 6) + Q(144, 26, 72, 124, '#20334a', 2) + Q(142, 12, 76, 9, '#f6e6c8', 2) + L('M168 26V150M192 26V150M144 62H216M144 106H216', '#b3322f', 2.5) + caixa(160, 54, '#5e6478', '#e9ecf5'),
  ouro: () => Q(128, 100, 104, 8, '#7a3f22', 2) + L('M138 108V152M222 108V152', '#7a3f22', 6) + P('M152 100q4-26 16-28h24q12 2 16 28Z', '#e5b23c') + `<circle cx="180" cy="86" r="10" fill="#fff3cd"/><circle cx="180" cy="86" r="4" fill="#b9821c"/>` + L('M158 70q22-12 44 0', '#b9821c', 5) + Q(96, 8, 168, 4, '#e5b23c', 2),
  parede: () => Q(140, 30, 80, 84, '#e3dccb', 8) + Q(146, 36, 68, 72, '#cfc6b0', 6) + caixa(164, 48, '#4d5468', '#f0f2f8')
};
const MAIS = {
  mesmo: () => P('M150 154q-10-20-22-22 14-2 20 10 0-20-8-28 14 6 14 26 6-14 16-14-12 8-12 28Z', '#5fa35a'), livro: () => ['#d94f4f', '#3f86c4', '#e8b93b', '#4b9b6b', '#a865b5'].map((c, i) => Q(146 + i * 6, 88 - (i % 3) * 3, 5, 20 + (i % 3) * 3, c, 1)).join(''),
  museu: () => L('M84 104V152M276 104V152', '#d6a93a', 4) + L('M84 108Q180 150 276 108', '#a8283a', 4), farmacia: () => Q(62, 40, 62, 4, '#b6ab92') + [0, 1, 2, 3].map(i => Q(66 + i * 14, 22, 9, 18, ['#c4585a', '#5c9ec2', '#d8a83e', '#6fae78'][i], 2)).join('') + Q(62, 78, 62, 4, '#b6ab92') + [0, 1, 2].map(i => Q(68 + i * 18, 62, 12, 16, ['#e8e2f2', '#d99a6c', '#8fb6a4'][i], 2)).join(''),
  repouso: () => Q(82, 84, 30, 68, '#dfe7ee', 4) + Q(87, 66, 20, 20, '#8fc7e6', 5), corredor: () => L('M60 8V152M78 8V152M96 8V152M114 8V152', '#6b7284', 4), cabine: () => P('M146 148q-4-22 10-30 0 16 6 20 2-18 14-24 0 16-2 34Z', '#5fa35a') + P('M184 148q0-20 12-28 0 14 2 18 6-12 14-14 0 14-6 24Z', '#74b36a')
};
// quem está com o fone: a criança de um lado da vida, a pessoa velha do outro. O cotovelo é o mesmo
const pele = () => (B.SKINS || [])[((B.G && B.G.me && B.G.me.av) || {}).skin] || '#e6b48c', cabelo = () => (B.HAIR_COLORS || [])[((B.G && B.G.me && B.G.me.av) || {}).hair] || '#4a2c25';
const gente = v => (v ? P('M226 152q-2-46 18-46t20 46Z', '#6d5a8c') + `<circle cx="243" cy="90" r="13" fill="${pele()}"/>` + P('M229 88q0-15 14-15t14 15q-6-7-14-7t-14 7Z', '#e9e6ee') + L('M236 114Q222 108 230 94', '#6d5a8c', 7) + Q(226, 82, 5, 18, '#17142a', 2.5) : P('M228 152q-2-32 14-32t16 32Z', '#ffc83d') + `<circle cx="242" cy="107" r="12.5" fill="${pele()}"/>` + P('M229 106q-1-14 13-14t13 14q-6-6-13-6t-13 6Z', cabelo()) + L('M236 128Q222 124 229 111', '#ffc83d', 6) + Q(225, 99, 5, 17, '#17142a', 2.5));
const ficha = (i, usada, cai) => `<g class="or-f${usada ? ' u' : ''}${cai ? ' c' : ''}"><circle cx="${32 + i * 22}" cy="140" r="9.5" fill="#c9a35a"/><circle cx="${32 + i * 22}" cy="140" r="7" fill="none" stroke="#8a6a2c" stroke-width="1.2"/><path d="M${29.5 + i * 22} 136v8M${34.5 + i * 22} 136v8" stroke="#8a6a2c" stroke-width="1.6"/></g>`;
OR.arte = (id, o = {}) => {
  const v = X.VOLTA[id], t = v && o.v !== 0 ? v[1] : FUNDO[id] ? id : 'orelha', dentro = t === 'parede' || t === 'ouro', velho = o.v != null ? !!o.v : false, ceu = dentro ? '#4a4360' : velho ? '#6c94a8' : '#e98a5b', chao = dentro ? '#2f2a42' : velho ? '#4d6470' : '#57345a';
  const fio = o.g ? L(velho ? 'M192 84q6 18 12 8t9 6 8-2 6 2' : 'M192 84q6 26 12 16t9 8 8 2 5 4', '#17142a', 2.2) : L('M160 60q-10 4-8 16t-4 18', '#17142a', 2) + Q(143, 92, 6, 18, '#17142a', 3);
  return `<svg class="or-a" viewBox="0 0 360 160" role="img" aria-label="${esc(v && velho ? 'O telefone, hoje' : X.NOME[t])}">${Q(0, 0, 360, 160, ceu)}${dentro ? '' : velho ? P('M0 118V58h22V40h30v44h16V24h34v50h18v44ZM250 118V48h26V30h30v36h14V44h40v74Z', '#5c8093') : `<circle cx="300" cy="52" r="20" fill="#ffd27a"/>` + P('M0 118V84h26V70h34v24h22v24ZM262 118V88h30V74h38v18h30v26Z', '#a85a5e')}${Q(0, 118, 360, 42, chao)}${FUNDO[t]()}${velho && MAIS[id] ? MAIS[id]() : ''}${fio}${o.g ? gente(velho) : ''}${o.f != null ? [0, 1, 2].map(i => ficha(i, i < o.f, o.c && i === o.f - 1)).join('') : ''}</svg>`;
};
// ===== A CONTA
OR.conta = G => {
  const s = OR.st(G), v = s.v; if (!v) return ''; const li = (a, b) => `<div><span>${esc(a)}</span><b>${esc(b)}</b></div>`, D = v.y - s.y;
  return `<div class="or-ct"><h3>Conta telefônica</h3>${li('De', `${s.y}, ${s.a} anos`)}${li('Para', `${v.y}, ${v.a} anos`)}${li('Duração da chamada', B.anos ? B.anos(D) : D + ' anos')}<ul>${s.q.map((q, i) => `<li><em>${esc(OR.per(G, s, q))}</em><p>${esc((v.z || [])[i] || '')}</p><small>Você disse ${X.DISSE[v.r[i]]}</small></li>`).join('')}</ul>${li('Total a pagar', X.TOTAL[s.pr] || X.TOTAL[0])}</div>`;
};
if (!DOM) return;
B.css(`
.or{position:fixed;inset:0;z-index:400;background:#251d3a;color:#fff;outline:0;font-family:var(--f-b);-webkit-user-select:none;user-select:none}.or.v{background:#1c3038}
[data-texto="2"] .or{--tg:.19}[data-texto="1"] .or{--tg:.1}
.or-i{max-width:480px;height:100%;margin:0 auto;display:flex;flex-direction:column;padding:max(4px,env(safe-area-inset-top)) 0 max(8px,env(safe-area-inset-bottom));box-sizing:border-box}
.or-t{display:flex;align-items:center;min-height:46px;padding:0 8px;flex:none}.or-t p{flex:1;margin:0 0 0 44px;text-align:center;font:600 15px/1.2 var(--f-t)}.or-t button{width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,.14);color:#fff;display:grid;place-items:center}
.or-a{display:block;width:100%;border-radius:14px}.or .or-c{flex:none;padding:0 12px}.or .or-a{height:min(23vh,170px)}
.or-l{flex:1;min-height:80px;overflow:auto;overscroll-behavior:contain;padding:10px 14px 6px;display:flex;flex-direction:column;gap:8px}.or-l>:first-child{margin-top:auto}
.or-l p{margin:0;font-size:15px;line-height:1.4}.or-l .n{color:#e6def2;text-align:center;padding:2px 8px}
.or-l .v,.or-l .e{max-width:84%;padding:9px 13px;border-radius:16px;color:#241c36}.or-l .v{align-self:flex-start;background:#f6ecd6;border-bottom-left-radius:4px;box-shadow:-3px 0 0 -1px #f6ecd6,3px 2px 0 rgba(255,255,255,.12)}.or-l .e{align-self:flex-end;background:#ffc83d;border-bottom-right-radius:4px}
.or-q{background:rgba(255,255,255,.1);border-radius:14px;padding:10px 13px}.or-q b{display:block;font:600 12.5px/1.3 var(--f-t);color:#ffd98a}.or-q p+b{margin-top:8px}
.or-l .nv{animation:orIn .34s both;animation-delay:calc(var(--i)*.42s)}@keyframes orIn{from{opacity:0;transform:translateY(7px)}}
.or-b{flex:none;max-height:54%;overflow:auto;padding:6px 12px 0;display:flex;flex-direction:column;gap:7px}.or-b button{min-height:44px;padding:8px 14px;border-radius:13px;background:rgba(255,255,255,.13);color:#fff;font:600 15px/1.25 var(--f-b);text-align:left;flex:none}.or-b button.p{background:#ffc83d;color:#241c36;text-align:center}.or-b small{display:block;font-weight:500;font-size:12.5px;opacity:.86}
.or button:focus-visible,.or input:focus-visible{outline:3px solid #fff;outline-offset:-3px}
.or-d{display:flex;gap:7px}.or-d input{flex:1;min-width:0;min-height:44px;box-sizing:border-box;border:0;border-radius:13px;padding:8px 13px;background:#f6ecd6;color:#241c36;font:500 16px/1.2 var(--f-b);-webkit-user-select:text;user-select:text}.or-d button{text-align:center}
.or-f.u{opacity:.2}.or-f.c{opacity:1;animation:orFi .7s ease-in both}@keyframes orFi{40%{transform:translate(60px,-84px)}80%{opacity:1}to{transform:translate(104px,-50px) scale(.3);opacity:0}}
.or-ct{background:#fbf4e2;color:#2b2438;border-radius:6px;padding:14px 15px 12px;font-size:14px;line-height:1.4;box-shadow:0 2px 0 rgba(0,0,0,.16);margin:4px 0}.or-ct h3{margin:0 0 8px;font:700 17px/1.2 var(--f-t);text-align:center;color:#2b2438}.or-ct>div{display:flex;justify-content:space-between;gap:12px;padding:5px 0;border-top:1px dashed #c9bb98}.or-ct>div b{text-align:right}.or-ct ul{list-style:none;margin:0;padding:6px 0;border-top:1px dashed #c9bb98}.or-ct li{padding:5px 0}.or-ct em{font-style:normal;font-weight:700}.or-ct li p{margin:1px 0;font-size:14px}.or-ct small{font-size:12.5px;color:#6a5c3c}
.or-mn{margin:0 0 10px}.or-lb{padding:9px 2px;border-bottom:1px solid var(--line,rgba(128,120,140,.25))}.or-lb p{margin:2px 0 0;line-height:1.4}
@media(max-height:700px){.or .or-a{height:112px}}
:root[data-mov=menos] .or *,:root[data-mov=menos] .or-f.c{animation:none!important}:root[data-mov=menos] .or-f.c{opacity:.2}
@media(prefers-reduced-motion:reduce){:root:not([data-mov=tudo]) .or *{animation:none!important}:root:not([data-mov=tudo]) .or-f.c{opacity:.2}}`);

// ===== SOM: curto, de linha
const som = (f, d, v, q = 0, t = 'triangle') => { try { B.som.tone(f, d, t, v, q); } catch (e) { /* sem som */ } };
const SOM = { ficha: () => { som(1500, 0.05, 0.05); som(1100, 0.06, 0.05, 0.12); som(420, 0.1, 0.07, 0.3); }, disca: () => [523, 659, 587, 784].forEach((f, i) => som(f, 0.09, 0.05, i * 0.17, 'sine')), cai: () => [0, 0.42, 0.84].forEach(q => som(425, 0.2, 0.05, q, 'sine')), voz: () => som(230, 0.04, 0.03), toca: () => [0, 0.09, 0.18, 0.27].forEach((q, i) => som(i % 2 ? 880 : 1040, 0.08, 0.04, q)) };

// ===== A TELA CHEIA
let aberta = null;
const liga = OR.liga = (G, titulo, volta, retoma, roteiro) => {
  if (aberta) aberta.fecha();
  const t = document.createElement('div'), outros = [...document.body.children].filter(e => !e.hasAttribute('aria-hidden') && !/^(SCRIPT|STYLE|LINK)$/.test(e.tagName)), foco = document.activeElement; let vivo = true, vistos = 0, fx = 0, quando = Date.now(), resto = '';
  t.className = 'or' + (volta ? ' v' : ''); t.tabIndex = -1; t.setAttribute('role', 'dialog'); t.setAttribute('aria-modal', 'true'); t.setAttribute('aria-label', titulo);
  t.innerHTML = `<div class="or-i"><header class="or-t"><p>${esc(titulo)}</p><button data-k="sai" aria-label="Largar o telefone"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/></svg></button></header><div class="or-c"></div><div class="or-l" role="log" aria-live="polite" tabindex="0" aria-label="A conversa"></div><div class="or-b"></div></div>`;
  document.body.appendChild(t); outros.forEach(e => e.setAttribute('aria-hidden', 'true'));
  const cena = t.querySelector('.or-c'), log = t.querySelector('.or-l'), bts = t.querySelector('.or-b');
  const pinta = () => {
    const r = roteiro(), novos = r.l.slice(vistos), tinha = vistos > 0; let i = 0;
    cena.innerHTML = r.arte(tinha && r.f > fx); if (tinha && r.f > fx) SOM.ficha(); fx = r.f;
    if (r.limpa) { log.innerHTML = ''; vistos = 0; }
    for (const [k, h] of r.limpa ? r.l : novos) { const d = document.createElement(k === 'h' ? 'div' : 'p'); d.className = k + (retoma && !tinha ? '' : ' nv'); d.style.setProperty('--i', i++); if (k === 'h') d.innerHTML = h; else d.textContent = h; log.appendChild(d); }
    vistos = r.l.length; const opc = r.b.map(([k, a, c, s]) => (k === 'td' ? `<div class="or-d"><input maxlength="60" aria-label="Dizer com as suas palavras" placeholder="Ou com as suas palavras" autocomplete="off"><button data-k="td" class="p">Dizer</button></div>` : `<button data-k="${k}" class="${c || ''}">${esc(a)}${s ? `<small>${esc(s)}</small>` : ''}</button>`)).join('');
    bts.innerHTML = opc; bts.scrollTop = 0; resto = '';
    // tela pequena ou letra grande: o que não coube é lido antes, e as escolhas vêm depois
    const alvo = log.children[log.children.length - i], y = alvo ? alvo.offsetTop - log.offsetTop - 8 : 0;
    if (r.limpa) log.scrollTop = 0; else if (alvo && log.scrollHeight - y > log.clientHeight + 14) { if (r.b.length > 1 && !(retoma && !tinha)) { resto = opc; bts.innerHTML = '<button data-k="mais" class="p">Continuar</button>'; } log.scrollTop = retoma && !tinha ? log.scrollHeight : y; } else log.scrollTop = log.scrollHeight;
    (bts.querySelector('button') || t).focus({ preventScroll: true });
  };
  const T = { fecha: () => { if (!vivo) return; vivo = false; aberta = null; document.removeEventListener('keydown', tecla, true); outros.forEach(e => e.removeAttribute('aria-hidden')); t.remove(); try { B.save(); B.ui.render(); B.ui.refresh(); const q = foco && foco.isConnected && foco !== document.body ? foco : B.ui.sheetOpen && B.ui.sheetOpen() ? document.getElementById('sheetTitle') : document.getElementById('btnAge'); if (q) { if (q.id === 'sheetTitle') q.tabIndex = -1; q.focus({ preventScroll: true }); } } catch (e) { console.error(e); } if (T.fim) T.fim(); } };
  const toca = k => { if (k === 'sai') { B.sfx('tap'); return T.fecha(); } if (Date.now() - quando < 220) return; quando = Date.now(); if (k === 'mais') { const falta = log.scrollHeight - log.scrollTop - log.clientHeight; if (falta > 14) log.scrollTop += Math.min(falta, log.clientHeight - 48); else { bts.innerHTML = resto; log.scrollTop = log.scrollHeight; bts.querySelector('button').focus({ preventScroll: true }); } return B.sfx('tap'); }
    const i = t.querySelector('.or-d input'), v = k === 'td' ? String(B.digitado ? B.digitado(i.value, 60) : i.value).trim() : ''; if (k === 'td' && !v) return i.focus(); SOM.voz(); roteiro(k, v); B.save(); pinta(); };
  const tecla = e => {
    if (e.key === 'Escape') { e.preventDefault(); T.fecha(); }
    if (e.key === 'Enter' && e.target && e.target.tagName === 'INPUT' && t.contains(e.target)) { e.preventDefault(); toca('td'); }
    if (e.key === 'Tab') { const l = [...t.querySelectorAll('button,input,.or-l')], i = l.indexOf(document.activeElement); if (i < 0 || (e.shiftKey ? i === 0 : i === l.length - 1)) { e.preventDefault(); l[e.shiftKey ? l.length - 1 : 0].focus(); } }
    e.stopPropagation();
  };
  t.addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if (b) toca(b.dataset.k); });
  document.addEventListener('keydown', tecla, true); aberta = T; t.focus({ preventScroll: true }); pinta(); return T;
};
// uma fala por balão: aspas seguidas trocam de lado; frase com "disse a criança" fica inteira, como narração
const fala = (l, k, t, volta) => {
  if (/”,|[a-z:,] “/.test(t)) { l.push(['n', t]); return l; }
  let antes = '', q = k; for (const x of t.match(/“[^”]*”|[^“]+/g) || []) { const c = x.trim(); if (!c) continue; if (c[0] !== '“') { l.push(['n', c]); antes = c; continue; } if (antes) q = volta && /^Você/.test(antes) ? 'e' : 'v'; l.push([q, c]); q = q === 'v' ? 'e' : 'v'; antes = ''; }
  return l;
};

// ===== A IDA
OR.telaIda = G => {
  const s = OR.st(G); if (!s || (!s.f && !s.ok)) return; const t = (x, q) => OR.T(x, G, s, q);
  SOM.toca();
  return liga(G, X.NOME[s.t], 0, s.al != null, (k, v) => {
    if (k) {
      const n = +k.slice(1);
      if (k[0] === 'a') s.al = n; else if (k[0] === 'q') { if (s.q.length < 3) OR.pergunta(G, k.slice(1)); } else if (k[0] === 'w') { if (s.ch) s.ch.w = n; else s.pw = n; } else if (s.f) { if (k === 'td') { s.td = v; s.tc = 3; } else s.tc = n; OR.fimIda(G); SOM.cai(); } return;
    }
    const l = [['n', X.PEGOU]]; let b = [];
    if (s.al == null) b = X.ALO.map((x, i) => ['a' + i, x[0]]);
    else {
      fala(l, 'e', X.ALO[s.al][0]); fala(l, 'v', t(X.ALO[s.al][1])); fala(l, 'v', t(X.PROVA[s.pr][0])); fala(l, 'v', X.FICHAS[0]);
      s.q.forEach((q, i) => { l.push(['e', OR.per(G, s, q)]); fala(l, 'v', OR.res(G, s, q)); if (i < 2) l.push(['n', X.FICHAS[i + 1]]); });
      if (s.q.length < 3) b = s.op.filter(id => !s.q.some(q => q[0] === id)).map(id => ['q' + id, OR.per(G, s, OR.prevista(G, id))]);
      else {
        const c = s.ch, w = c ? c.w : s.pw; if (c) l.push(['n', t(X.CHAMA.i[s.t])], ['n', t(X.CHAMA.i2)]); else l.push(['n', X.CHAMA.p[0]]);
        if (w == null) b = c ? [['w1', X.CHAMA.o[0][0]], ['w0', X.CHAMA.o[1][0]]] : X.CHAMA.p[1].map((x, i) => ['w' + i, x[0]]);
        else {
          if (c) l.push(['n', t(X.CHAMA.o[w ? 0 : 1][1])]); else { l.push(['e', X.CHAMA.p[1][w][0]]); fala(l, 'v', X.CHAMA.p[1][w][1]); }
          if (s.tc == null) { l.push(['n', X.CAI]); b = X.TCHAU.map((x, i) => ['t' + i, t(x[0])]).concat([['td']]); }
          else { l.push(['e', s.tc === 3 ? `“${s.td}”` : t(X.TCHAU[s.tc][0])]); fala(l, 'v', t(s.tc === 3 ? X.TCHAUE[0] : X.TCHAU[s.tc][1])); b = [['sai', 'Pôr o fone no gancho', 'p']]; }
        }
      }
    }
    return { l, b, f: s.q.length, arte: c => OR.arte(s.t, { v: 0, g: 1, f: s.q.length, c }) };
  });
};
// ===== A VOLTA
OR.telaVolta = G => {
  const s = OR.dono(G); if (!s || s.v) return; const p = s.vp = s.vp && Array.isArray(s.vp.r) ? s.vp : { r: [] }, t = (x, q, V) => OR.T(x, G, s, q, V), lu = OR.lugarV(G), c = s.ch && OR.chamou(G, s); let fim = '';
  SOM.disca();
  return liga(G, `A ligação de ${s.y}`, 1, p.r.length > 0, k => {
    if (k) { const n = +k.slice(1); if (k[0] === 'r') { if (p.r.length < 3) p.r.push(n); } else if (k[0] === 'w') p.w = n; else if (k[0] === 'z') p.z = n; else if (k === 'fim' && !s.v) { fim = OR.fimVolta(G, p.r, p.w); SOM.cai(); } return; }
    const arte = c => OR.arte(lu, { v: 1, g: 1, f: s.v ? 3 : p.r.length, c });
    if (s.v) { const l = [['n', fim], ['h', OR.conta(G)]]; if (s.x) l.push(['h', `<div class="or-q"><b>${esc(`Diário, ${s.y}`)}</b><p>${esc(s.l)}</p></div>`]); return { l, limpa: 1, f: 3, arte, b: [['sai', 'Guardar a conta', 'p']] }; }
    const l = [['n', t(X.DISCA)], ['n', t(X.ALO[s.al][2])], ['n', t(X.PROVA[s.pr][1])]]; let b = null;
    for (let i = 0; i < s.q.length && !b; i++) {
      const q = s.q[i], r = p.r[i], vd = OR.verdade(G, s, q), ou = OR.outra(G, s, q); l.push(['v', `“${OR.per(G, s, q)}”`], ['h', `<div class="or-q"><b>O que você ouviu</b><p>${esc(OR.res(G, s, q))}</p><b>O que aconteceu</b><p>${esc(OR.leitura(G, s, q))}</p></div>`]);
      if (r == null) b = [['r0', X.OP[0]], ['r1', vd[0], '', X.OP[1]], ['r2', ou[0], '', X.OP[2]]];
      else if (r === 0) l.push(['n', X.REPETE[i]], ['n', X.MESMA[(OR.hv(G, 'ms') + i) % X.MESMA.length]]); else { l.push(['e', r === 1 ? vd[0] : ou[0]]); fala(l, 'v', r === 1 ? vd[1] : ou[1], 1); }
    }
    if (!b) {
      l.push(['n', c ? t(X.CHAMA.v[c.key][OR.hv(G, 'cv') % X.CHAMA.v[c.key].length], null, c) : X.CHAMA.p[2]]);
      if (p.w == null) b = c ? [['w1', t(X.CHAMA.vo[0])], ['w0', X.CHAMA.vo[1]]] : X.CHAMA.p[3].map((x, i) => ['w' + i, x]);
      else {
        l.push(['e', c ? t(X.CHAMA.vo[p.w ? 0 : 1]) : X.CHAMA.p[3][p.w]], ['n', c ? t(X.CHAMA.vr[`${s.ch.w ? 1 : 0}${p.w}`]) : t(X.CHAMA.p[4][p.w])]);
        if (s.tc === 2 && p.z == null) { l.push(['v', X.TCHAU[2][0]]); b = X.FELIZ.map((x, i) => ['z' + i, `“${x}.”`]); }
        else { if (s.tc === 2) l.push(['v', X.TCHAU[2][0]], ['e', `“${X.FELIZ[p.z]}.”`], ['n', X.SOS]); else l.push(['n', t(s.tc === 3 ? X.TCHAUE[1] : X.TCHAU[s.tc][2])]); if (c && c.key === '*') l.push(['n', t(X.CHAMA.viva).trim()]); b = [['fim', 'Pôr o fone no gancho', 'p']]; }
      }
    }
    return { l, b, f: p.r.length, arte };
  });
};
// ===== O OBJETO QUE APARECE EM CASA (comodo.js desenha)
try {
  const D = S.comodoDes, X2 = S.comodoTxt, st = (d, c, w) => L(d, c, w), F = {
    orp: () => Q(-9, -20, 18, 20, '#f3e7c9', 1) + st('M-6 -16q3-2 5 0t6-1M-6 -12q4-2 6 0t5 0M-6 -8q3-2 5 0t6-1M-6 -4h7', '#6a5c8a', 0.9), orb: () => P('M-7 -6h11l3 3-3 3H-7Z', '#e88fa0') + Q(-7, -6, 6, 6, '#5a8fc0', 1), orn: () => P('M-13 0q-2-9 3-10h20q5 1 3 10Z', '#b5553f') + st('M-9 -7h18M-10 -3.5h20', '#ffd98a', 1.2) + st('M-4 -9l2 2M3 -5l2-2', '#fff', 0.6),
    ord: () => `<circle cx="0" cy="-10" r="10" fill="#eef3f7"/><circle cx="0" cy="-10" r="6.6" fill="#dbe6ef"/>` + st('M-3 -9h6l-1.4 2h-3.2ZM0 -9v-4', '#7fa6c4', 0.9), orl: () => Q(-13, -9, 8, 9, '#b9c0cc', 1.5) + Q(5, -9, 8, 9, '#b9c0cc', 1.5) + Q(-13, -6.5, 8, 4, '#d94f4f') + Q(5, -6.5, 8, 4, '#3f86c4') + st('M-9 -9q9-9 18 0', '#a98452', 1), ort: o => { const n = [...String((o && o.n) || 'EU').toUpperCase()].slice(0, 7), k = Math.min(3.6, 22 / n.length); return Q(-13, -10, 26, 10, '#a86f42', 1) + n.map((c, i) => `<text transform="translate(${((i - (n.length - 1) / 2) * k).toFixed(1)} -3) scale(${i === 1 ? -1 : 1} 1)" text-anchor="middle" font-size="5.4" font-weight="700" fill="#4a2a12">${esc(c)}</text>`).join(''); }
  };
  if (D && X2) { D.OB.orv = { z: 'e', w: 27, h: 22, f: o => (F[o && o.k] || F.orp)(o) }; X2.OB.orv = [d => d.t]; }
} catch (e) { /* sem a casa por dentro */ }
})();
