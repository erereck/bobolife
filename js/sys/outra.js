/* BoboLife — Ser outra coisa: uma porta só na tela inicial para os modos em que não se é gente (caramelo, gato, ET). Prefixo ou_.
   Um modo novo entra com B.sys.outra.L.push({ id, n nome, d uma linha, arte(), abre(), cur() → { t, p } em andamento ou null, tem() → { t frase, l [[feito, texto do quadradinho, nome para leitor de tela]] } }).
   Os itens 'vb' e 'gt' continuam em B.TITLE com a marca `la` (js/ext.js não os mostra na capa); VB.abre e GT.abre seguem valendo para quem já os usava. */
'use strict';
(function () {
const B = window.B, OU = B.sys.outra = {}, S = B.sys, esc = s => B.esc(s);
const pl = (n, a, b) => (n === 1 ? '1 ' + a : n + ' ' + b), tenta = (f, d) => { try { return f(); } catch (e) { console.error('ou', e); return d; } };
const CASAS = { farol: '🗼', armazem: '🥫', telegrafo: '📠', navio: '🚢', teatro: '🎭', observatorio: '🔭', apartamento: '🏢', futuro: '🚀' };
const SELO = { tchau: '👋', visita: '🧳', fica: '🏘️', avo: '✉️', casa: '🍛', figura: '📱' };
OU.L = [
  { id: 'vb', n: 'Ser caramelo', d: 'Uma vida inteira de vira-lata, uma estação por vez.', c: '#ffd98a', abre: () => S.caramelo.abre(),
    arte: () => { const V = S.caramelo, c = V.cur(), b = V.livros()[0]; return V.dogSvg({ lk: (c && c.lk) || (b && b.lk) || { t: 0, e: 0, m: 0 }, f: 0, rabo: 1 }); },
    cur: () => { const V = S.caramelo, c = V.cur(); return c ? { t: `${V.nomeP(c) || 'Sem nome ainda'}, ${c.s < 4 ? 'filhote' : pl(Math.floor(c.s / 4), 'ano', 'anos')}` } : null; },
    tem: () => { const V = S.caramelo, l = V.livros(), n = Math.max(l.length, (V.st() || {}).n || 0), ja = new Set(l.map(b => b.p)); return { t: n ? pl(n, 'vida vivida', 'vidas vividas') : '', o: 'destinos', l: Object.entries(V.PATHS).map(([k, x]) => [ja.has(k), x.ic, x.n]) }; } },
  { id: 'gt', n: 'Ser gato', d: 'Sete vidas, sete épocas e muitos copos na beira da mesa.', c: '#cfe3ff', abre: () => S.gato.abre(),
    arte: () => { const G = S.gato, c = G.cur(), u = (S.gato.st ? S.gato.st() : B.meta.gt) || {}; return G.A.gatoSvg('sent', (c && c.k) || (u.u && u.u.k) || 'raj'); },
    cur: () => { const c = S.gato.cur(); return c ? { t: `${c.i + 1}ª vida de 7` } : null; },
    tem: () => { const s = B.meta.gt || {}, v = String(s.v || '').split(','), n = s.n || 0; return { t: n ? pl(n, 'gato completo', 'gatos completos') : '', o: 'casas', l: Object.keys(S.gato.L).map(k => [v.includes(k), CASAS[k] || '🏠', S.gato.L[k].l]) }; } },
  { id: 'et', n: 'Ser ET', d: 'Sete dias passando por gente numa casa brasileira. Um relatório por noite.', c: '#bfe3d2', abre: () => S.et.abre(),
    arte: () => { const E = S.et, c = E.cur(), q = E.relatorios()[0], o = c || q; return E.A.svg(o ? E.A.disfarce({ g: o.g, k: o.k, L: o.L }) : E.A.real({ k: 2, e: 'ok' }), '-2 -8 122 108'); },
    cur: () => { const c = S.et.cur(); return c ? { t: S.et.DIAS[c.d] + (c.v ? `, ${c.v + 1}ª visita` : '') } : null; },
    tem: () => { const s = S.et.st() || {}, v = String(s.fi || '').split(','), n = s.n || 0; return { t: n ? pl(n, 'visita', 'visitas') : '', o: 'finais', l: S.et.FINS.map(k => [v.includes(k), SELO[k] || '★', S.et.FIM[k].n, S.et.FIM[k].d]) }; } }
];
OU.andando = () => OU.L.filter(m => tenta(() => m.cur(), null)).length;
const cartao = m => {
  const c = tenta(() => m.cur(), null), q = tenta(() => m.tem(), { t: '', l: [] }), f = q.l.filter(x => x[0]).length, falta = q.l.find(x => !x[0] && x[3]);
  return `<button class="ou-c" data-ou="${m.id}"><span class="ou-a" style="background:${m.c}">${tenta(m.arte, '')}</span><span class="ou-t"><b>${m.n}</b>${c ? `<em>Continuar: ${esc(c.t)}</em>` : ''}<span>${m.d}</span></span>
  <span class="ou-f"><span class="ou-q" role="img" aria-label="${esc(q.l.filter(x => x[0]).map(x => x[2]).join(', ') || 'Nada vivido ainda')}">${q.l.map(x => `<i class="${x[0] ? 'on' : ''}">${x[0] ? x[1] : ''}</i>`).join('')}</span><small>${q.t ? q.t + ', ' : ''}${f} de ${q.l.length} ${q.o}${f && falta && !c ? `<br>Pista: ${esc(falta[3].charAt(0).toLowerCase() + falta[3].slice(1))}` : ''}</small></span></button>`;
};
OU.tela = () => {
  const R = S.et ? S.et.relatorios() : [];
  return { title: 'Ser outra coisa', items: [{ html: `<div class="ou-l">${OU.L.map(cartao).join('')}</div>${R.length ? `<h3 class="ou-h">Relatórios que a Central recebeu</h3><div class="ou-r">${R.map((q, i) => `<button data-our="${i}"><b>${esc(S.et.ET_nome(q))}</b><span>${esc(q.s)}</span></button>`).join('')}</div>` : ''}` }],
    mount: b => {
      b.querySelectorAll('[data-ou]').forEach(x => { x.onclick = () => { B.sfx('tap'); OU.L.find(m => m.id === x.dataset.ou).abre(); }; });
      b.querySelectorAll('[data-our]').forEach(x => { x.onclick = () => { B.sfx('tap'); S.et.mostra(+x.dataset.our); }; });
    } };
};
OU.abre = () => B.ui.open(OU.tela);
for (const b of B.TITLE) if (b.id === 'vb' || b.id === 'gt') b.la = true;
B.TITLE.push({ id: 'outra', icon: '👽', t: 'Ser outra coisa', get ja() { return OU.andando() > 0; }, fn: OU.abre });
B.css(`
.ou-l{display:flex;flex-direction:column;gap:11px;margin:2px 0 4px}
.ou-c{display:grid;grid-template-columns:86px minmax(0,1fr);gap:9px 13px;align-items:center;text-align:left;width:100%;background:var(--bg2);border-radius:18px;padding:11px 12px 11px 11px;color:var(--tx)}
.ou-c:active{transform:scale(.985)}
.ou-a{width:86px;height:86px;border-radius:14px;overflow:hidden;display:flex;align-items:flex-end;justify-content:center}
.ou-a svg{width:78px;height:78px;display:block}
.ou-t b{display:block;font:600 20px/1.15 var(--f-t)}
.ou-t em{display:inline-block;font:600 14.5px/1.25 var(--f-t);background:var(--tom-d);color:#fff;border-radius:10px;padding:3px 10px;margin:4px 0 2px}
.ou-t span{display:block;font:600 15px/1.35 var(--f-b);color:var(--tx2);margin-top:2px;text-wrap:pretty}
.ou-f{grid-column:1/-1;display:flex;align-items:center;gap:6px 10px;flex-wrap:wrap}
.ou-q{display:flex;gap:4px}
.ou-q i{width:24px;height:24px;border-radius:7px;border:2px dashed var(--line);box-sizing:border-box;display:grid;place-items:center;font-style:normal;font-size:15px;line-height:1;--tg:0}
.ou-q i.on{border:0;background:var(--bg)}
.ou-f small{font:700 13.5px/1.35 var(--f-b);color:var(--tx2)}
.ou-h{font:600 17px var(--f-t);margin:18px 4px 8px}
.ou-r{display:flex;flex-direction:column;gap:8px}
.ou-r button{text-align:left;background:#fbf6e6;color:#2b2230;border-radius:8px;padding:10px 13px;min-height:48px}
.ou-r b{display:block;font:600 16.5px/1.2 var(--f-t)}.ou-r span{font:600 14.5px/1.3 var(--f-b);color:#b3301f}
`);
})();
