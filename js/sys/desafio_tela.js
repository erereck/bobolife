/* BoboLife — 📨 viva a minha vida (telas): mandar, colar, aceitar e a comparação do fim. Formato e contas em js/sys/desafio.js, frases em js/sys/desafio_txt.js.
   Tudo que veio de um código passa por esc antes de virar tela. Nada é enviado: o jogador copia e cola onde quiser. */
'use strict';
(function () {
const B = window.B, DL = B.sys.desafio, esc = B.esc, UI = () => B.ui, S = () => B.screens;
if (!DL || !DL.X || !DL.X.MANDA) return;

B.css(`
.dl-b{min-height:44px;padding:0 12px;border-radius:12px;font:700 14px var(--f-b);color:var(--ink);background:rgba(255,255,255,.6);white-space:nowrap}
.dl-q{display:flex;gap:12px;align-items:center;padding:4px 4px 12px}
.dl-q .av{width:74px;height:74px;flex:none}
.dl-q b{display:block;font:600 21px/1.15 var(--f-t);overflow-wrap:anywhere}
.dl-q small{display:block;color:var(--tx2);font-weight:700;font-size:14px;line-height:1.35;margin-top:3px}
.dl-m{position:relative;background:var(--bg2);border-radius:18px 18px 18px 5px;padding:12px 14px;margin:2px 0 12px;font-size:15.5px;line-height:1.45;text-align:left;overflow-wrap:anywhere;white-space:pre-wrap;user-select:text;-webkit-user-select:text}
.dl-m i{display:block;font:600 12px/1.45 ui-monospace,Menlo,Consolas,monospace;color:var(--tx2);margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.dl-m.tudo i{white-space:normal;word-break:break-all}
.dl-2{display:flex;gap:8px;margin:0 0 12px}.dl-2 .btn{flex:1;white-space:normal;line-height:1.15;padding:10px 8px;font-size:16px}
.dl-l{display:block;font-weight:800;font-size:14px;margin:4px 2px 5px}
.dl-in{width:100%;min-height:46px;border-radius:12px;border:2px solid var(--line);background:var(--card);padding:8px 12px;font:600 16px var(--f-b);color:var(--tx)}
textarea.dl-in{min-height:132px;resize:vertical;line-height:1.4;display:block}
.dl-e{color:var(--bad);font-weight:700;font-size:14.5px;line-height:1.35;margin:8px 2px 0;min-height:1.35em}
.dl-n{font-size:13.5px;line-height:1.4;color:var(--tx2);margin:10px 2px}
.dl-t{width:100%;text-align:left;border-collapse:collapse;margin:2px 0 10px}
.dl-t div{display:grid;grid-template-columns:98px 1fr;gap:10px;padding:8px 4px;border-bottom:1px solid var(--line)}.dl-t div:last-child{border:0}
.dl-t span{color:var(--tx2);font-weight:700;font-size:14px;line-height:1.45}.dl-t b{font-weight:800;line-height:1.35;overflow-wrap:anywhere}
.dl-ep{font:500 18px/1.3 var(--f-t);text-align:center;margin:4px 6px 14px;overflow-wrap:anywhere}
.dl-p{width:100%;max-width:420px;margin:4px auto 14px;border-radius:18px;padding:14px 12px 12px;background:rgba(128,122,150,.16);text-align:center}
.dl-p h3{font:600 20px/1.2 var(--f-t);margin:0 0 10px;overflow-wrap:anywhere}
.dl-c{display:grid;grid-template-columns:1fr 1fr;gap:0 10px}
.dl-c .av{width:66px;height:66px;margin:0 auto;display:block}.dl-c strong{display:block;font:600 16px/1.2 var(--f-t);margin:2px 0 6px;overflow-wrap:anywhere}
.dl-c em{grid-column:1/-1;font:800 12.5px var(--f-b);opacity:.72;margin-top:8px;padding-top:7px;border-top:1px solid rgba(128,122,150,.38)}
.dl-c p{margin:2px 0 0;font-weight:700;font-size:15px;line-height:1.3;overflow-wrap:anywhere}
.dl-v{margin:12px 0 0;padding:0;list-style:none;text-align:left}
.dl-v li{background:rgba(128,122,150,.2);border-radius:14px;padding:9px 12px;margin-top:7px;font-weight:700;font-size:15px;line-height:1.35;overflow-wrap:anywhere}
.dl-f{font:500 17px/1.35 var(--f-t);margin:13px 4px 4px;overflow-wrap:anywhere}
.dx-dl{width:100%;max-width:420px}
[data-contraste=alto] .dl-c em{opacity:1}
`);

const pessoa = (c, idade, vivo) => ({ id: 'dl' + c.sem, first: c.n, last: c.s, g: c.g, age: Math.max(1, idade), av: c.av, alive: vivo !== false, bond: 80 });
const inteiro = c => (c.n + ' ' + c.s).trim(), pais = c => { const P = B.COUNTRIES[c.pais]; return `${B.emCid(c.cid)}, ${P.name}`; };
// quem é quem: [como aparece, como se fala dele no meio da frase]
const NOS = { eu: ['Você', 'você'], quem: q => (q ? [q, q] : ['Quem mandou', 'quem mandou']), agora: ['Esta vida', 'esta vida'], antes: ['A outra vida', 'a outra vida'] };

// ======================================================================
// A COMPARAÇÃO
// ======================================================================
DL.par = (c, A, C, nA, nC, eu) => {
  [A, C] = DL.outroFeito(A, C);
  const a = DL.cinco(A), b = DL.cinco(C), J = Math.min(A.a, C.a) < 14 ? null : DL.julga(c, A, C, [nA, nC], eu);
  return `<div class="dl-p"><h3>Duas vezes ${esc(inteiro(c))}</h3><div class="dl-c">
    <div>${B.avatar(pessoa(c, A.a))}<strong>${esc(nA[0])}</strong></div><div>${B.avatar(pessoa(c, C.a))}<strong>${esc(nC[0])}</strong></div>
    ${a.map((x, i) => `<em>${esc(x[0])}</em><p>${esc(x[1])}</p><p>${esc(b[i][1])}</p>`).join('')}</div>
    ${J ? `<ul class="dl-v">${J.leva.map(t => `<li>${esc(t)}</li>`).join('')}</ul><p class="dl-f">${esc(J.fecha)}</p>` : '<p class="dl-f">Uma das duas foi curta demais para comparar. O berço continua lá.</p>'}${A.deus || C.deus ? '<p class="dl-n">Teve Modo Deus no meio. O júri fingiu que não viu.</p>' : ''}</div>`;
};

// ======================================================================
// MANDAR
// ======================================================================
const assina = v => { const m = B.meta.dl && typeof B.meta.dl === 'object' ? B.meta.dl : {}; if (v === undefined) return DL.limpa(m.q, 14, true); v = DL.limpa(v, 14, true); if (v !== (m.q || '')) { B.meta.dl = Object.assign({}, m, { q: v }); B.saveMeta(); } return v; };
const copia = async txt => {
  try { await navigator.clipboard.writeText(txt); return true; } catch (e) { }
  try { const t = document.createElement('textarea'); t.value = txt; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; document.body.appendChild(t); t.select(); t.setSelectionRange(0, txt.length); const ok = document.execCommand('copy'); t.remove(); return ok; } catch (e) { return false; }
};
// janela de compartilhar do celular, quando ele tem
const temJanela = () => { try { return !!navigator.share && matchMedia('(pointer: coarse)').matches; } catch (e) { return false; } };
// o: { c, p } · volta: é a resposta para quem mandou
DL.vManda = (o, volta) => {
  let k = 0, m = null; const quem = o.p.length - 1;
  const conta = () => { const q = assina(), p = o.p.slice(); p[quem] = Object.assign({}, p[quem], { q }); m = DL.mensagem({ c: o.c, p }, k); return m; };
  const balao = () => { conta(); const i = m.txt.lastIndexOf('\n'); return `${esc(m.txt.slice(0, i))}<i>${esc(m.txt.slice(i + 1))}</i>`; };
  return () => ({
    title: volta ? 'Mandar de volta' : 'Desafiar alguém',
    top: `<div class="dl-q">${B.avatar(pessoa(o.c, volta ? o.p[quem].a : 1))}<div><b>${esc(inteiro(o.c))}</b><small>${volta ? 'O placar das duas vidas vai junto, e dá para pedir revanche.' : 'Quem receber nasce no mesmo berço, com a mesma família.'}</small></div></div>
      <div class="dl-2">${temJanela() ? '<button type="button" class="btn primary" id="dlJan">Mandar</button><button type="button" class="btn" id="dlCop">Copiar</button>' : '<button type="button" class="btn primary" id="dlCop">Copiar mensagem</button>'}<button type="button" class="btn" id="dlTro">Trocar a frase</button></div>
      <div class="dl-m" id="dlMsg" aria-live="polite">${balao()}</div>
      <label class="dl-l" for="dlQ">Quem está mandando? Se quiser dizer</label><input class="dl-in" id="dlQ" maxlength="14" autocomplete="off" placeholder="Pode ser apelido" value="${esc(assina())}">
      <p class="dl-n">Depois é só colar numa conversa. O código leva o nome, a família, o rosto e um resumo desta vida, e o jogo não manda nada sozinho.</p>`,
    items: volta ? [] : [{ icon: '🔁', t: 'Ou viva você de novo', s: 'Mesmo berço, contra você. A comparação sai no fim', go: true, fn: () => DL.aceita({ c: o.c, p: [o.p[quem]], cod: DL.faz({ c: o.c, p: [o.p[quem]] }) }, true) }],
    mount: el => {
      const $ = i => el.querySelector('#' + i), pinta = () => { $('dlMsg').innerHTML = balao(); $('dlCop').textContent = $('dlJan') ? 'Copiar' : 'Copiar mensagem'; };
      if ($('dlJan')) $('dlJan').onclick = async () => { B.sfx('tap'); conta(); try { await navigator.share({ text: m.txt }); } catch (e) { if (!e || e.name !== 'AbortError') $('dlCop').click(); } };
      $('dlTro').onclick = () => { B.sfx('tap'); k++; pinta(); }; $('dlQ').oninput = e => { assina(e.target.value); pinta(); };
      $('dlCop').onclick = async () => { B.sfx('tap'); conta(); if (await copia(m.txt)) { $('dlCop').textContent = 'Copiada ✓'; UI().toast('Mensagem copiada. Agora é colar na conversa.', '📨'); return; } $('dlMsg').classList.add('tudo'); try { const r = document.createRange(); r.selectNodeContents($('dlMsg')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); } catch (e) { } UI().toast('O aparelho não deixou copiar. A mensagem está marcada: copie por ela.', '⚠️'); };
    }
  });
};

// ======================================================================
// COLAR E ACEITAR
// ======================================================================
DL.vCola = () => {
  let txt = '';
  return () => ({
    title: 'Tenho um código', top: `<p class="dl-n" style="margin-top:2px;font-size:15px">Alguém mandou uma vida para você? Cole aqui a mensagem, inteira mesmo.</p><textarea class="dl-in" id="dlT" maxlength="6000" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Mensagem com o código" aria-describedby="dlE" placeholder="VIVA…">${esc(txt)}</textarea><p class="dl-e" id="dlE" role="alert"></p>
      <div class="dl-2">${typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.readText ? '<button type="button" class="btn primary" id="dlC">Colar</button><button type="button" class="btn" id="dlA">Abrir</button>' : '<button type="button" class="btn primary" id="dlA">Abrir</button>'}</div>`, items: [],
    mount: el => {
      const $ = i => el.querySelector('#' + i), T = $('dlT'), abre = () => { txt = T.value; const o = DL.le(txt); if (o.erro) { $('dlE').textContent = DL.X.ERRO[o.erro] || DL.X.ERRO.torto; T.setAttribute('aria-invalid', 'true'); T.focus({ preventScroll: true }); return; } UI().push(DL.vVida(o)); };
      T.oninput = () => { txt = T.value; $('dlE').textContent = ''; T.removeAttribute('aria-invalid'); }; $('dlA').onclick = () => { B.sfx('tap'); abre(); };
      if ($('dlC')) $('dlC').onclick = async () => { B.sfx('tap'); try { const t = String(await navigator.clipboard.readText()).slice(0, 6000); if (!T.isConnected) return; T.value = txt = t; abre(); } catch (e) { if (T.isConnected) { $('dlE').textContent = 'O aparelho não deixou eu ler. Segure o dedo no campo e escolha Colar.'; T.focus(); } } };
    }
  });
};
// este placar é de uma vida que terminou neste aparelho?
const meu = (c, p) => ((B.meta && B.meta.cemetery) || []).some(l => { if (!l || typeof l.dl !== 'string' || l.age !== p.a) return false; const o = DL.le(l.dl); if (o.erro) return false; const q = o.p[o.p.length - 1]; return o.c.n === c.n && o.c.sem === c.sem && q.a === p.a && q.w === p.w && q.c === p.c; });
DL.vVida = o => () => {
  const c = o.c, n = o.p.length, p = o.p[n - 1], minha = meu(c, p), quem = minha ? 'Você' : p.q || 'Quem mandou', irm = c.irm.length, fam = [c.pais2.filter(x => !x.fora && x.n).map(x => x.n).join(' e '), irm ? (irm === 1 ? (c.irm[0].g === 'f' ? 'uma irmã' : 'um irmão') + ' mais velh' + (c.irm[0].g === 'f' ? 'a' : 'o') : irm + ' irmãos mais velhos') : ''].filter(Boolean).join(', ');
  const topo = `<div class="dl-q">${B.avatar(pessoa(c, 25))}<div><b>${esc(inteiro(c))}</b><small>${esc(`Nasce ${pais(c)}, em ${c.d}/${c.m}/${c.ano}`)}${fam ? `<br>${esc('Família: ' + fam)}` : ''}</small></div></div>`;
  const vive = { icon: '👶', cls: 'dl-go', t: minha ? 'Viver de novo' : n > 1 ? 'Quero revanche' : 'Eu topo', s: n > 1 || minha ? 'Nascer outra vez no mesmo berço' : `Nascer como ${c.n} e fazer do seu jeito`, go: true, fn: () => DL.aceita(o, minha) }, nao = { icon: '👋', t: 'Agora não', s: 'O código continua valendo', fn: () => UI().close() };
  if (n > 1) { const A = o.p[0], eu = !minha && meu(c, A); return { title: 'O placar', top: DL.par(c, A, p, eu ? NOS.eu : A.q ? [A.q, A.q] : ['Quem começou', 'quem começou'], minha ? NOS.eu : p.q ? [p.q, p.q] : ['Quem respondeu', 'quem respondeu']), items: minha ? [{ icon: '📨', t: 'Mandar de volta', s: 'Com o placar das duas vidas', go: true, fn: () => UI().push(DL.vManda({ c, p: o.p.slice() }, true)) }, vive] : [vive, nao] }; }
  return { title: 'Uma vida para você', top: topo + `<p class="dl-l">${esc(`${quem} já passou por aqui. Terminou assim:`)}</p><div class="dl-t">${DL.cinco(p).map(x => `<div><span>${esc(x[0])}</span><b>${esc(x[1])}</b></div>`).join('')}</div>${p.e ? `<p class="dl-ep">${esc('“' + p.e.replace(/[“”]/g, '') + '”')}</p>` : ''}`, items: [vive, nao] };
};
let indo = false;
DL.aceita = async (o, eu) => {
  if (indo) return; indo = true;
  try {
    const g = B.G && !B.G.dead ? B.G : B.loadSave(); if (g && !g.dead && g.me && !await UI().confirm('Começar outra vida?', B.adeus(g), 'Nascer', 'Cancelar', '👶')) return;
    await new Promise(r => { if (B.quando) B.quando(r); else r(); }); UI().close(); B.clearSave(); B.G = null; const G = DL.nasce(o, eu); if (G) UI().toast(eu ? `${G.me.first}, de novo. Agora você já sabe onde fica o banheiro.` : DL.gen(`Pronto: ${G.me.first} é s{eu/ua}.`, o.c.g), '📨');
  } finally { indo = false; }
};
DL.cola = () => UI().open(DL.vCola());
// quem colou o código de uma vida no lugar das cópias também chega aqui
const SE = B.sys.seguro; if (SE && SE.abre && !SE.abre._dl) { const a0 = SE.abre; SE.abre = function (v) { if (typeof v === 'string' && !/BOBO[12]:/.test(v)) { const o = DL.le(v); if (!o.erro) { UI().open(DL.vVida(o)); return Promise.resolve(); } } return a0.apply(this, arguments); }; SE.abre._dl = true; }
if (B.addMenu) B.addMenu('cfg', { id: 'dl_cod', order: 92, prison: true, space: true, item: () => ({ aj: 'dados', ord: 2.5, icon: '📨', t: 'Abrir o código de uma vida', s: 'Se alguém desafiou você', busca: 'desafio amigo viva colar mensagem comparar placar', go: true, fn: () => UI().push(DL.vCola()) }) });

// ======================================================================
// ONDE APARECE
// ======================================================================
// tela de morte: um botão só; quando a vida veio de um código, a comparação e o botão de devolver
B.DEATH.push({ id: 'dl', order: 3,
  html: G => {
    if (B.sys.ese && B.sys.ese.mudo) return ''; const o = DL.fecha(G), r = DL.rival(G); if (!o || (G.me.age < 10 && !r)) return ''; const eu = !!(G.dl && G.dl.eu), b = (id, t, c) => `<button type="button" class="btn${c || ''}" id="${id}">${t}</button>`;
    if (r && G.me.age < 10) return DL.par(o.c, o.p[0], r.p, NOS.eu, eu ? NOS.antes : NOS.quem(r.p.q), eu) + b('dlOut', 'Tentar de novo', ' primary');
    return r ? DL.par(o.c, o.p[0], r.p, eu ? NOS.agora : NOS.eu, eu ? NOS.antes : NOS.quem(r.p.q), eu) + (eu ? b('dlMan', '📨 Desafiar alguém') : b('dlVol', '📨 Mandar de volta', ' primary') + b('dlMan', 'Desafiar outra pessoa')) : b('dlMan', '📨 Desafiar alguém');
  },
  mount: (el, G) => { const o = DL.fecha(G), r = DL.rival(G), v = el.querySelector('#dlVol'), m = el.querySelector('#dlMan'), t = el.querySelector('#dlOut'); if (t) t.onclick = () => { B.sfx('tap'); DL.aceita(DL.le(G.dl.c), !!G.dl.eu); }; if (v) v.onclick = () => { B.sfx('tap'); UI().open(DL.vManda({ c: o.c, p: [r.p, o.p[0]] }, true)); }; if (m) m.onclick = () => { B.sfx('tap'); UI().open(DL.vManda({ c: o.c, p: [o.p[0]] })); }; }
});
// vidas terminadas (a lápide aberta na estante): o mesmo botão
const naLapide = () => { const SC = S(); if (!SC || !SC.viewGrave || SC.viewGrave._dl) return; const g0 = SC.viewGrave; SC.viewGrave = function (l) { const v = g0.apply(this, arguments); try { const L = v && Array.isArray(v.items) && l && l.age >= 10 ? v.items : null; if (L && !L.some(i => i && i.dl)) L.splice((L.findIndex(i => i && i.h) + 1 || L.length + 1) - 1, 0, { dl: 1, icon: '📨', t: 'Desafiar alguém', s: 'Dar este começo de vida para outra pessoa, ou para você de novo', go: true, fn: () => { const o = DL.codigo(l); if (o) UI().push(DL.vManda({ c: o.c, p: [o.p[o.p.length - 1]] })); else UI().toast('Desta vida sobrou pouco para mandar.', '🪦'); } }, ...(typeof l.dl === 'string' && l.dl.length > 40 && DL.le(l.dl).p && DL.le(l.dl).p.length > 1 ? [{ icon: '⚖️', t: 'Ver o placar', s: 'Esta vida veio de um código', go: true, fn: () => UI().push(DL.vVida(DL.le(l.dl))) }] : [])); } catch (e) { console.error('desafio lápide', e); } return v; }; SC.viewGrave._dl = true; };
naLapide(); if (B.quando) B.quando(naLapide);
// Nova vida: o canto direito do cabeçalho, que era vazio
const naCriacao = () => { if (typeof document === 'undefined' || !document.querySelector) return; const h = document.querySelector('#scr-create header'), v = h && h.querySelector('span:last-child'); if (!v || h.querySelector('#dlCod')) return; const b = document.createElement('button'); b.type = 'button'; b.id = 'dlCod'; b.className = 'dl-b'; b.textContent = '📨 Código'; b.setAttribute('aria-label', 'Tenho o código de uma vida'); b.onclick = () => { B.sfx('tap'); DL.cola(); }; v.replaceWith(b); };
naCriacao();
// link com o código depois do #: lê, tira do endereço e espera a vez (o aviso de boas-vindas vem antes)
DL.doLink = () => {
  let h = ''; try { h = String(location.hash || '').slice(1, 1200); } catch (e) { return false; } if (!/^VIVA\d/.test(h)) return false;
  try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { } const o = DL.le(h); let n = 0;
  const vai = () => { if (n++ < 240 && (UI().modalOpen && UI().modalOpen() || n < 3)) return setTimeout(vai, 250); if (UI().sheetOpen && UI().sheetOpen()) UI().close(); if (o.erro) { UI().open(DL.vCola()); const e = document.getElementById('dlE'); if (e) e.textContent = DL.X.ERRO[o.erro] || DL.X.ERRO.torto; } else UI().open(DL.vVida(o)); };
  if (B.quando) B.quando(() => setTimeout(vai, 250)); else setTimeout(vai, 250); return true;
};
if (typeof window !== 'undefined' && window.addEventListener && typeof location !== 'undefined') { window.addEventListener('hashchange', () => { DL.doLink(); }); DL.doLink(); }
})();
