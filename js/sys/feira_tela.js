/* BoboLife — feira de domingo (bc_), 4 de 4: a tela cheia (barracas, mesa, venda de garagem), a folha em Ações e o convite. CARREGAR DEPOIS de feira.js e ANTES de ese.js. */
'use strict';
(function () {
const B = window.B, FE = B && B.sys && B.sys.feira, X = FE && FE.X, A = FE && FE.A; if (!FE || !FE.abre || !A || !A.cara) return;
const esc = s => B.esc(String(s == null ? '' : s)), real = FE.real, num = v => real(v).replace(/R\$\s/, ''), cap = B.cap;
const calmo = () => { try { return !!window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
const temTela = () => { try { return !(B.sys.modos && B.sys.modos.vivendo) && !(B.sys.ese && B.sys.ese.mudo) && typeof document !== 'undefined' && !!document.body && !!document.body.children && document.body.children.length > 0 && typeof document.body.appendChild === 'function' && !!document.createElement('div').querySelector; } catch (e) { return false; } };
const som = (l, v = 0.035, d = 0.1, t = 'triangle') => { try { l.forEach((f, i) => B.som.tone(f, d, t, v, i * 0.085)); } catch (e) { } };
// cada feirante tem uma voz, mais alta quando está nervoso
const voz = (F, k) => { const b = (F.P.g === 'f' ? 330 : 220) * (F.idade < 14 ? 1.7 : 1); som((k === 'sua' || k === 'susto' ? [1.3, 1.5, 1.4] : k === 'bravo' ? [0.8, 0.7] : k === 'ri' ? [1, 1.2, 1, 1.2] : [1, 1.12, 0.95]).map(x => b * x), 0.028, 0.07, 'square'); };
const TOM = { neutro: 'à espera', firme: 'de cara fechada', pensa: 'fazendo conta', sua: 'suando', ri: 'rindo', bravo: 'com raiva', sorri: 'sorrindo muito', contente: 'contente', triste: 'triste', susto: 'de boca aberta' };

let aberto = null;
const abreTela = (nome, aoFechar) => {
  if (aberto) aberto.fecha(); const quieto = calmo(), tela = document.createElement('div'), outros = [...document.body.children].filter(e => !e.inert && !/^(SCRIPT|STYLE|LINK)$/.test(e.tagName)), foco = document.activeElement, rel = []; let morto = false;
  tela.className = 'bc-tela' + (quieto ? ' bc-calmo' : ''); tela.tabIndex = -1; tela.setAttribute('role', 'dialog'); tela.setAttribute('aria-modal', 'true'); tela.setAttribute('aria-label', nome);
  tela.innerHTML = `<div class="bc-col"><div class="bc-topo"><h2>${esc(nome)}</h2><button class="bc-x" aria-label="Fechar">✕</button></div><div class="bc-corpo"></div></div>`; document.body.appendChild(tela); outros.forEach(e => { e.inert = true; });
  const cabe = () => tela.scrollHeight <= tela.clientHeight + 4, T = {
    $: q => tela.querySelector(q), depois: (f, ms) => { rel.push(setTimeout(() => { if (!morto) f(); }, quieto ? 30 : ms)); },
    // põe o corpo e liga os botões. Não coube (aparelho baixo, letra maior): aperta a cena e o texto antes de rolar
    corpo: (h, c, f) => { const e = T.$('.bc-corpo'); e.className = 'bc-corpo ' + c; e.innerHTML = h; tela.classList.remove('bc-a1', 'bc-a2', 'bc-a3'); if (!cabe()) tela.classList.add('bc-a1'); if (!cabe()) tela.classList.add('bc-a2'); if (!cabe()) tela.classList.add('bc-a3'); tela.scrollTop = 0; try { tela.focus({ preventScroll: true }); } catch (x) { } T.preso = 0; [...e.querySelectorAll('[data-k]')].forEach(b => { b.onclick = () => { if (T.preso || b.disabled) return; B.sfx('tap'); f(b.dataset.k); }; }); },
    fecha: () => { if (morto) return; morto = true; aberto = null; rel.forEach(clearTimeout); document.removeEventListener('keydown', tecla, true); outros.forEach(e => { e.inert = false; }); tela.remove(); try { aoFechar(); B.save(); B.ui.render(); B.ui.refresh(); { const q = foco && foco.isConnected && foco !== document.body ? foco : B.ui.sheetOpen && B.ui.sheetOpen() ? document.getElementById('sheetTitle') : document.getElementById('btnAge'); if (q) { if (q.id === 'sheetTitle') q.tabIndex = -1; q.focus({ preventScroll: true }); } } if (B.ui.pump) B.ui.pump(); } catch (e) { console.error('feira', e); } }
  };
  const tecla = e => { if (e.key === 'Escape') { e.preventDefault(); T.fecha(); } if (e.key === 'Tab') { const l = [...tela.querySelectorAll('button,input')].filter(b => !b.disabled && b.offsetParent), i = l.indexOf(document.activeElement); if (l.length && (i < 0 || i === (e.shiftKey ? 0 : l.length - 1))) { e.preventDefault(); l[e.shiftKey ? l.length - 1 : 0].focus(); } } e.stopPropagation(); }; // o Tab dá a volta: reserva de quem não tem inert
  T.$('.bc-x').onclick = () => { B.sfx('tap'); T.fecha(); }; document.addEventListener('keydown', tecla, true); aberto = T; return T;
};
const bt = (k, t, c = '', off) => `<button class="bc-b ${c}" data-k="${k}"${off ? ' disabled' : ''}>${esc(t)}</button>`, linha = (c, t) => (t ? `<p class="bc-${c}"${/fala|gesto/.test(c) ? ' aria-live="polite"' : ''}>${esc(t)}</p>` : '');
const figura = (d, p) => `<figure>${A.solto(d.ds, d.ex)}<figcaption>${esc(d.l)}<b>${p}</b></figcaption></figure>`;
const fecho = (T, fig, t, b) => T.corpo(`<div class="bc-fim">${fig ? `<div class="bc-leva">${fig}</div>` : ''}<p>${esc(t)}</p></div><div class="bc-pe">${bt('ok', b, 'bc-vai')}</div>`, 'bc-casa', T.fecha);

// ---------- a feira ----------
FE.joga = (G = B.G) => {
  const V = FE.abre(G); if (!V) return false; const T = abreTela(V.nome, () => FE.fim(V));
  const feira = ouvi => {
    T.corpo(linha('ceu', V.ceu) + V.b.map((b, i) => { const F = b.F, ok = (b.N || {}).ok; return `<button class="bc-card" data-k="${i}"${b.feito ? ' disabled' : ''} style="--a:${F.d.cor[0]};--b:${F.d.cor[1]}"><i class="bc-toldo" aria-hidden="true"></i><span class="bc-ros" aria-hidden="true">${F.d.par === 3 ? `<svg viewBox="-26 -42 52 46">${A.cao('contente')}</svg>` : A.cara(F.P, ok ? 'contente' : 'neutro')}</span><span class="bc-tx"><b>${esc(F.t)}</b>${F.t.startsWith(F.first) ? '' : `<small>${esc(F.n)}</small>`}<em>${esc(b.feito ? (ok ? 'Vendido.' : 'Hoje não deu.') : F.j)}</em></span>${ok ? '' : `<span class="bc-min" aria-hidden="true">${A.solto(b.o.ds, b.o.ex)}</span>`}</button>`; }).join('')
      + (ouvi ? `<p class="bc-ouvi"><small>De longe, você ainda ouviu:</small>${esc(ouvi)}</p>` : '') + `<div class="bc-pe">${bt('casa', V.b.some(b => b.feito) ? 'Ir para casa' : 'Só olhar e ir embora', 'bc-leve')}</div>`, 'bc-feira', k => (k === 'casa' ? casa() : mesa(FE.mesa(V, +k))));
  };
  const casa = () => { if (!V.b.some(b => b.N)) return T.fecha(); const t = FE.fim(V); fecho(T, V.L.map(it => figura(FE.def(it), it.p ? real(it.p) : 'de graça')).join(''), t, 'Pronto'); if (V.L.length) som([523, 659, 784]); };
  const mesa = N => {
    const { F, o } = N, d = F.d, fim = N.fase === 'fim', novo = !N.visto, tem = V.tem(), max = Math.min(Math.floor(tem), N.pr - 1), st = FE.passo(N.pr), caro = tem + 0.01 < N.pr, meu = N.meu && !fim && novo; N.visto = 1;
    N.v = Math.min(max, N.of ? N.of + st : Math.max(1, Math.round(N.pr * 0.34 / st) * st));
    const acao = fim ? bt('feira', 'Andar mais um pouco', 'bc-vai')
      : N.fase === 'graca' ? bt('leva', N.su ? 'Levar o que é seu' : 'Aceitar', 'bc-vai') + (N.su ? '' : bt('sai', 'Agradecer e sair', 'bc-leve'))
      : N.fase !== 'mesa' ? bt('leva', caro ? `Faltam ${real(N.pr - tem)}` : `${N.fase === 'volta' ? 'Voltar e levar' : 'Levar'} por ${real(N.pr)}`, 'bc-vai', caro) + bt('sai', N.fase === 'volta' ? 'Continuar andando' : 'Ir embora', 'bc-leve')
      : `<div class="bc-args" role="group" aria-label="O que dizer">${FE.args(N).map(a => `<button class="bc-arg${a.k === 'meu' ? ' bc-seu' : ''}" data-k="a:${a.k}"${a.usado || N.falou ? ' disabled' : ''}${a.usado ? ' data-ja="1"' : ''}><i aria-hidden="true">${a.e}</i><span>${esc(a.t)}</span></button>`).join('')}</div>`
        + (max > 0 ? `<div class="bc-reg"><small><span>${X.LANCE[N.l]}</span><span>${V.grana == null ? '' : `Você tem ${real(tem)}`}</span></small><input type="range" min="1" max="${max}" value="${N.v}" aria-label="Quanto oferecer"></div>${bt('of', `Oferecer ${real(N.v)}`, 'bc-vai')}` : linha('cap', 'Você não tem nem para começar a conversa.'))
        + `<div class="bc-dois">${bt('leva', caro ? 'Não dá' : `Pagar ${real(N.pr)}`, '', caro)}${bt('sai', 'Ir embora')}</div>`;
    const cena = A.barraca({ cor: d.cor, P: F.P, par: F.par, cara: N.cara, cara2: d.par === 2 ? (/sua|pensa|bravo/.test(N.cara) ? 'bravo' : 'firme') : 'contente', ob: [o.ds, o.ex], pr: fim ? null : N.pr ? num(N.pr) : 'grátis', vel: N.pr && N.pr !== N.ask ? num(N.ask) : '', some: fim && N.ok, alt: `${F.n}, ${TOM[N.cara]}. Na mesa: ${o.l}.` });
    T.corpo(`<div class="bc-cena${novo ? ' bc-chega' : ''}">${cena}</div><div class="bc-txt"><p class="bc-nome"><b>${esc(cap(o.l))}</b>${novo && !N.su ? `<span>${d.mu ? 'Na plaquinha: ' : ''}“${esc(N.hist)}”</span>` : ''}</p>${meu ? linha('meu', N.meu) : ''}${linha(d.mu && !/^“|sem dinheiro/.test(N.fala) ? 'gesto' : 'fala', N.fala)}${meu || (d.mu && !novo) ? '' : linha('cap', N.cap)}${fim && N.ok ? `<div class="bc-leva"><figure>${A.solto(o.ds, o.ex)}<b>${N.pago ? `Você pagou ${real(N.pago)}` : 'Não custou nada'}</b></figure></div>` : ''}</div><div class="bc-ac">${acao}</div>`, 'bc-mesa', k => {
      const era = N.fase; if (k === 'feira') return feira(N.lado); if (k[1] === ':') FE.arg(N, k.slice(2)); else if (k === 'of') FE.oferta(N, N.v); else if (k === 'leva') FE.leva(N); else { FE.sai(N); return era === 'graca' ? feira() : anda(N); } if (N.ok) B.sfx('good'); mesa(N);
    });
    voz(F, N.cara); const rg = T.$('input[type=range]'); if (rg) rg.oninput = () => { N.v = +rg.value; if (N.v < max) N.v = Math.max(1, Math.round(N.v / st) * st); T.$('[data-k="of"]').textContent = `Oferecer ${real(N.v)}`; rg.setAttribute('aria-valuetext', real(N.v)); };
  };
  // ir embora: três passos de costas, sem saber
  const anda = N => {
    T.preso = 1; T.$('.bc-cena').classList.add('bc-longe'); T.$('.bc-txt').innerHTML = '<p class="bc-passos" aria-live="polite">Você deu as costas.</p>'; T.$('.bc-ac').innerHTML = '';
    ['Um passo.', B.pick(['Dois passos.', 'Você não vai olhar para trás.'])].forEach((x, i) => T.depois(() => { T.$('.bc-passos').textContent = x; som([180, 150], 0.03, 0.05); }, 620 * (i + 1))); T.depois(() => mesa(N), 2000);
  };
  feira(); return true;
};

// ---------- a venda de garagem ----------
const RUA = [['m', 71, { t: 'pal', r: 'pal', k: 9 }], ['f', 26, { r: 'reg', k: 5 }], ['f', 24, { r: 'jar', k: 4 }]];
FE.monta = (G = B.G) => {
  const W = FE.venda(G); if (!W) return false; const T = abreTela(W.t, () => FE.vfim(W));
  const cena = (R, cara, some) => { const d = RUA[Math.max(0, X.VG.des.indexOf(R.T))], P = R.p || { id: 'bcv' + d[1], first: '', g: d[0], age: d[1], av: { skin: (G.year + d[1]) % 5, hair: G.year % 3, style: d[1] % 5, x: d[2] } }; return A.barraca({ cor: ['#4f8f86', '#f6efe0'], P, cara, ob: [R.it.k || R.it.ds, R.it.o], pr: some ? null : num(R.it.v), some, alt: `Na mesa: ${R.it.l}.` }); };
  const rodada = () => {
    const R = W.r[W.i]; if (!R) return fecho(T, W.sobra.slice(0, 2).map(s => figura({ ds: s.k || s.ds, ex: s.o, l: s.l }, 'ficou')).join(''), FE.vfim(W), 'Fechar o portão');
    T.corpo(`<div class="bc-cena bc-chega">${cena(R, 'pensa')}</div><div class="bc-txt"><p class="bc-nome"><b>${esc(cap(R.it.l))}</b>${W.i ? '' : `<span>${esc(W.s)}</span>`}</p>${linha('gesto', FE.vfala(R, 0))}</div><div class="bc-ac">${bt('0', `Vender por ${real(R.of)}`, 'bc-vai')}<div class="bc-dois">${bt('1', `Pedir ${real(R.mais)}`)}${bt('2', 'Não vender')}</div></div>`, 'bc-mesa', k => {
      const r = FE.vresp(W, +k); if (r.ok) som([523, 784]); T.corpo(`<div class="bc-cena">${cena(R, r.ok ? (k === '1' ? 'firme' : 'contente') : k === '2' ? 'neutro' : 'triste', r.ok)}</div><div class="bc-txt">${linha('gesto', r.t)}${r.ok ? linha('cap', `Entraram ${real(r.v)}.`) : ''}</div><div class="bc-ac">${bt('ok', W.i < W.r.length ? 'Quem mais?' : 'Recolher a mesa', 'bc-vai')}</div>`, 'bc-mesa', rodada);
    });
  };
  rodada(); return true;
};

// ---------- a folha em ações ----------
const linhaDe = o => { const d = FE.def(o), v = FE.vale(o); return { icon: `<span class="bc-ic">${A.solto(d.ds, d.ex)}</span>`, t: cap(d.l), s: o.w === 'd' ? `Com ${o.tn}.` : v ? `Vale ${real(v)}. Você pagou ${real(o.p)}.` : FE.madura(o) ? 'Tem alguma coisa aí.' : o.w === 's' ? 'Na sala.' : `${o.p ? real(o.p) : 'De graça'}, em ${o.y}.`, hot: !!v, go: true, fn: () => B.ui.push(coisa(o)) }; };
const coisa = o => () => {
  const G = B.G, d = FE.def(o), O = d.f.O, v = FE.vale(o), I = [], poe = (icon, t, s, fn, x) => I.push(Object.assign({ icon, t, s, fn: () => B.ui.act(fn) }, x));
  if (/[cs]/.test(o.w)) {
    if (!o.r && d.q) poe('🔍', /[fd]/.test(d.q[0]) ? 'Olhar de perto' : 'Usar de verdade', 'O feirante contou a parte dele.', async () => { const r = FE.olha(o); if (r.op) { const k = await B.ui.modal({ icon: '🚪', title: O, text: r.t, choices: r.op.map(x => ({ t: x[0] })) }); r.t += ' ' + FE.responde(o, k === 1 ? 1 : 0); } return { t: r.t, icon: '🔍', title: O, nolog: !o.r, keep: true }; }, { hot: FE.madura(o) });
    if (v && G.me.age > 17) poe('💰', `Vender por ${real(v)}`, 'Para quem entende.', () => ({ t: `Você vendeu ${d.f.o} por ${real(FE.vende(o))}. Tinha custado ${real(o.p)}. A pessoa saiu depressa, e isso ficou na sua cabeça.`, icon: '💰', c: 'good' }));
    if (B.sys.comodo) poe('🛋️', o.w === 's' ? 'Tirar da sala' : 'Pôr na sala', o.w === 's' ? 'Volta para o armário.' : 'Cabem três coisas da feira.', () => ({ t: FE.sala(o) ? `${O} foi para a sala.` : `${O} voltou para o armário.`, toast: true, nolog: true, icon: '🛋️' }));
    I.push({ icon: '🎁', t: 'Dar de presente', s: 'Cada um recebe do seu jeito.', go: true, dis: !FE.gente(o).length || B.used('bc_dar') > 1, fn: () => B.ui.push(() => ({ title: 'Para quem?', items: FE.gente(o).map(p => ({ av: p, t: B.name(p), s: B.relName(p), fn: () => B.ui.act(() => { if (!/[cs]/.test(o.w) || !B.limit('bc_dar', 2)) return 'Chega de surpresa por este ano.'; const r = FE.da(o, p); B.ui.back(); return r; }) })) })) });
    if (FE.podeRel(o)) poe('🏺', 'Deixar para a família', 'Vira relíquia. Alguém vai ter que explicar.', () => { FE.reliquia(o); return { t: `${O} virou relíquia de família. A história você contou do jeito do feirante.`, icon: '🏺', c: 'good' }; });
  } else I.push({ note: esc({ d: `Está com ${o.tn}.`, v: 'Vendido. Você sabe para quem, e prefere não passar na frente.', x: 'Acabou. Foi bonito.', h: 'Voltou para quem era.', r: 'É da família agora.' }[o.w]) });
  return { title: cap(d.c), top: `<div class="bc-obj">${A.solto(d.ds, d.ex)}<b>${esc(cap(d.l))}</b>${d.h ? `<p>“${esc(d.h)}”</p>` : ''}<small>${o.p ? real(o.p) : 'De graça'}, em ${o.y}</small>${o.r && d.q && d.q[0] !== 'h' ? `<p class="bc-ver">${esc(FE.diz(d.q[2], d.f))}</p>` : ''}</div>`, items: I };
};
const folha = () => {
  const G = B.G, foi = B.used('bc_ida') > 1, m = FE.motivo(G), L = FE.meus(G).reverse(), D = FE.est(G).o.filter(o => o.w === 'd').slice(-6).reverse(), vai = (tela, auto) => () => { if (temTela()) tela(B.G); else B.ui.act(() => auto(B.G)); };
  return { title: X.LUGAR[G.country] || X.LUGAR.BR, items: [{ icon: '🧺', t: 'Ir à feira', s: foi ? 'Já desmontaram. Só no ano que vem.' : 'Três barracas, nenhuma nota fiscal.', dis: foi, fn: vai(FE.joga, FE.auto) }].concat(m ? { icon: '🏷️', t: X.VG[m.k][0], s: X.VG[m.k][1], fn: vai(FE.monta, FE.autoVenda) } : [], L.length ? { h: 'O que veio de lá' } : [], L.map(linhaDe), D.length ? { h: 'O que você deu' } : [], D.map(linhaDe)) };
};
B.addMenu('acts', { id: 'bc_feira', order: 57, min: 5, grupo: 'passa', cond: FE.pode, item: G => ({ icon: '🧺', t: X.LUGAR[G.country] || X.LUGAR.BR, s: G.me.age < 12 ? `Vá com alguém e ${real(5)}.` : 'Pechinche. Metade das histórias é verdade.', busca: 'feira brechó antiguidade pechinchar pechincha barraca velharia objeto garagem venda usado relíquia presente', go: true, fn: () => B.ui.push(folha) }) });
if (B.sys.descoberta) B.sys.descoberta.add({ id: 'bc', de: ['acts', 'bc_feira'], tela: /^(Feira|Venda|Mercad|Beco)/, ja: G => !!(G.bc && G.bc.n), ok: G => (!FE.pode(G) || G.me.age < 7 ? 0 : G.me.age >= 25 && G.me.age <= 70 ? 2 : 1), t: [
  () => '🧺 Um homem na esquina jura que é a última peça. Ele está ali desde que você se mudou.',
  G => (G.me.age >= 18 ? '🧺 Montaram uma feira na sua rua. Um senhor vende um telefone sem fio que toca, e ninguém atende.' : ''),
  () => { const m = B.npcs(['mae', 'avo', 'tio'])[0]; return m ? `🧺 ${B.sys.descoberta.nome(m)} voltou da feira com uma sacola e não quis dizer quanto foi.` : ''; }] });

const ESCURO = '--p:#261c15;--i:#f6ead2;--s:#cdb593;--k:#3a2c21;--l:rgba(255,225,180,.3);--v:#ff9a86';
B.css(`
.bc-tela{--p:#f3e7cf;--i:#33241a;--s:#6b5138;--k:#fffaf0;--l:rgba(80,50,20,.3);--v:#b7281f;position:fixed;inset:0;z-index:400;background:var(--p);color:var(--i);overflow:auto;outline:0;overscroll-behavior:contain;font-family:var(--f-b)}
:root[data-theme=dark] .bc-tela{${ESCURO}}@media (prefers-color-scheme:dark){:root:not([data-theme=light]) .bc-tela{${ESCURO}}}
.bc-col{max-width:480px;min-height:100%;margin:0 auto;display:flex;flex-direction:column;box-sizing:border-box;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)}
.bc-topo{display:flex;align-items:center;justify-content:space-between;padding:4px 6px 2px 16px}.bc-topo h2{margin:0;font:700 20px/1.15 var(--f-t);color:inherit}.bc-x{width:44px;height:44px;border:0;background:none;color:inherit;font-size:19px;flex:none}
.bc-corpo{flex:1;display:flex;flex-direction:column}.bc-tela p{margin:0}.bc-tela button{font-family:var(--f-b);cursor:pointer}.bc-tela button:focus-visible{outline:3px solid #2f6fd6;outline-offset:2px}.bc-tela b,.bc-passos,.bc-fim p{font-family:var(--f-t);line-height:1.2}
.bc-feira{padding:2px 14px 14px;gap:12px}.bc-ceu{font-size:15.5px;line-height:1.38;color:var(--s)}
.bc-card{position:relative;display:flex;align-items:center;gap:10px;text-align:left;padding:28px 12px 12px;border:0;border-radius:6px 6px 14px 14px;background:var(--k);color:var(--i);box-shadow:0 8px 18px -10px rgba(80,50,20,.5);overflow:hidden}.bc-card:disabled{opacity:.62}
.bc-toldo{position:absolute;left:0;right:0;top:0;height:20px;background:repeating-linear-gradient(90deg,var(--a) 0 22px,var(--b) 22px 44px);--z:radial-gradient(circle 11px at 11px 9px,#000 98%,transparent) 0 0/22px 20px repeat-x,linear-gradient(#000,#000) 0 0/100% 9px no-repeat;-webkit-mask:var(--z)}
.bc-ros{flex:none;width:62px}.bc-tela svg,.bc-ic svg{width:100%;height:auto;display:block}.bc-tx{flex:1;min-width:0;display:grid;gap:1px;font-size:14.5px;line-height:1.3}.bc-tx b{font-size:17px}.bc-tx small{font-size:13.5px;color:var(--s)}.bc-tx em{font-style:normal}
.bc-min{flex:none;width:50px;padding:4px}.bc-min,.bc-leva svg,.bc-ic,.bc-obj svg{background:#ecdcb9;border-radius:18%}
.bc-ouvi{padding:8px 14px;border-left:4px solid var(--v);font-size:16.5px;line-height:1.3}.bc-ouvi small{display:block;font-size:13.5px;color:var(--s)}.bc-pe{margin-top:auto;padding-top:8px;display:grid}
.bc-b,.bc-arg{min-height:48px;padding:6px 12px;border-radius:13px;border:1.5px solid var(--l);background:var(--k);color:var(--i);font-size:16px;font-weight:600;line-height:1.2}.bc-b:disabled{opacity:.45}.bc-b.bc-vai{background:#b7281f;border-color:#b7281f;color:#fff}.bc-b.bc-leve{background:none;border-color:transparent;text-decoration:underline;text-underline-offset:3px}
.bc-cena{overflow:hidden;flex:none;background:linear-gradient(#cfe6ee 84%,#d9c7a4 0)}.bc-tela .bc-svg{transition:transform 1.5s cubic-bezier(.3,.7,.3,1);transform-origin:50% 100%}.bc-chega .bc-svg{animation:bcchega .45s}.bc-longe .bc-svg{transform:scale(.62)}
.bc-txt{padding:10px 16px 2px;display:grid;gap:7px;font-size:16.5px;line-height:1.34}.bc-nome b{font-size:18px}.bc-nome span{display:block;font-size:15px;color:var(--s)}
.bc-fala{position:relative;margin-top:4px!important;padding:10px 14px;background:var(--k);border-radius:16px}.bc-fala:before{content:"";position:absolute;left:74px;top:-9px;border:solid transparent;border-width:0 9px 10px;border-bottom-color:var(--k)}
.bc-cap{font-size:14.5px;color:var(--s)}.bc-meu{padding:8px 13px;border-radius:12px}.bc-meu,.bc-tela .bc-seu{background:#ffe39a;color:#33241a}
.bc-ac{margin-top:auto;padding:8px 14px 12px;display:grid;gap:8px}.bc-args,.bc-dois{display:grid;grid-template-columns:1fr 1fr;gap:7px}.bc-arg{display:flex;align-items:center;gap:7px;text-align:left;border-style:dashed;background:none;font-size:14.5px;font-weight:400}.bc-arg i{flex:none;width:22px;font-style:normal;font-size:17px}.bc-arg:disabled{opacity:.5}.bc-arg[data-ja]{text-decoration:line-through;opacity:.4}.bc-seu{grid-column:1/-1;justify-content:center;font-weight:700}
.bc-reg small{display:flex;justify-content:space-between;font-size:13.5px;color:var(--s)}.bc-reg input{width:100%;height:46px;margin:-6px 0 0;accent-color:#b7281f;touch-action:pan-y}
.bc-passos{margin-top:18px!important;text-align:center;font-size:21px;font-weight:600}.bc-tela b[class],.bc-leva b{color:var(--v)}
.bc-casa{padding:0 16px 14px}.bc-fim{margin:auto 0;display:grid;gap:18px;text-align:center}.bc-fim p{font-size:20px;font-weight:600;line-height:1.36}.bc-leva{display:flex;justify-content:center;gap:14px;flex-wrap:wrap}.bc-leva figure{margin:0;width:min(132px,30vw);font-size:14.5px;line-height:1.25;text-align:center}.bc-leva b{display:block;font-size:16px}.bc-leva figure:only-child{width:auto;max-width:280px}.bc-leva figure:only-child svg{width:min(132px,30vw);margin:0 auto 4px}
.bc-ic{display:block;width:34px}.bc-obj{text-align:center;padding:4px 18px 10px}.bc-obj svg{width:130px;display:block;margin:0 auto 6px}.bc-obj b{font:700 20px/1.2 var(--f-t)}.bc-obj p{margin:6px 0 0;line-height:1.38}.bc-obj small{display:block;margin-top:5px;color:var(--tx2)}.bc-obj .bc-ver{margin-top:12px;padding:11px 14px;border-radius:14px;background:var(--bg2);text-align:left}
.bc-a1 .bc-svg{margin-top:-9%}.bc-a1 .bc-txt{padding-top:6px;gap:4px}.bc-a1 .bc-ac{gap:5px;padding:5px 14px 7px}.bc-a1 .bc-b,.bc-a1 .bc-arg{min-height:44px;padding-top:3px;padding-bottom:3px}.bc-a1 .bc-fala{padding:7px 13px}.bc-a1 .bc-reg input{height:44px;margin:-10px 0 0}
.bc-a2 .bc-svg{width:72%;margin:-6.5% auto 0}.bc-a2 .bc-ao,.bc-a2 .bc-cap,.bc-a2 .bc-nome span,.bc-a2 .bc-arg i{display:none}.bc-a2 .bc-txt{line-height:1.22}.bc-a3 .bc-svg{width:58%}
@keyframes bcchega{from{transform:translateX(46px);opacity:0}}.bc-calmo *{animation:none!important;transition:none!important}
`);
})();
