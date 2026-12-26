/* BoboLife — "As suas vidas", a tela (prefixo cl_). CARREGAR DEPOIS de vidas.js e ANTES de ese.js.
   Fica no lugar do Cemitério (S.viewCem): a prateleira com uma vida em cada livro, os recordes e a ficha de sempre; na outra aba, o álbum. */
'use strict';
(function () {
const B = window.B, CL = B && B.sys && B.sys.vidas;
if (!CL || !CL.vidas) return;
const X = CL.X, COD = X.COD, UI = () => B.ui, S = () => B.screens, esc = s => B.esc(String(s));
let aba = null, todas = false, recs = false;
const POUCAS = 24;

const vidasN = n => (n === 1 ? '1 vida' : `${B.num(n)} vidas`);
const MARCA = { p: 'vida pronta', d: 'desafio', v: 'vida do dia', e: 'vida paralela', g: 'modo deus', h: 'herança da família' };
const pessoa = r => { const l = CL.lapide(r); return { l, av: l ? { id: 'c' + l.name, age: l.age, g: l.g, av: l.av, alive: false, first: l.name } : null }; };

// A PRATELEIRA
const LOMBO = ['#d9534f', '#2f7dd1', '#2f9e6b', '#8a5cd6', '#c9741a', '#3b4a6b', '#b8407a', '#177e89', '#6b5b3e', '#4c6b2f'];
const gatoJ = n => (B.sys.gato && B.sys.gato.estante ? B.sys.gato.estante(n) : ''); // o último gato das sete vidas (js/sys/gato.js)
const estante = L => {
  const n = L.length, tam = n <= 10 ? 0 : n <= 40 ? 1 : 2, alt = [118, 92, 66][tam], bs = L.slice().reverse().map((r, i) => {
    const h = parseInt(r.h, 36), w = [22 + r.a * 0.2, 13 + r.a * 0.14, 5 + r.a * 0.07][tam], a = alt - (h % 5) * [6, 4, 3][tam], nome = tam === 0 || (tam === 1 && w >= 17);
    return `<i class="cl-b${r.w >= 1e6 || r.fam >= 5 ? ' ouro' : ''}${r.mk === 'e' ? ' par' : ''}" data-h="${r.k}" style="width:${w.toFixed(1)}px;height:${a}px;background-color:${LOMBO[(h >> 3) % LOMBO.length]}">${nome ? `<em>${esc(r.n)}</em>` : ''}</i>`;
  }).join('');
  return `<div class="cl-est t${tam}" role="img" aria-label="Estante com ${n === 1 ? 'um livro' : n + ' livros'}, um para cada vida. Quanto mais longa a vida, mais grosso o livro." style="--cl-a:${alt + 17}px">${bs}${gatoJ(n) || (n < 6 ? `<i class="cl-pl" aria-hidden="true">${n < 3 ? '🐈' : '🪴'}</i>` : '')}</div>`;
};
const recordes = L => {
  const I = L.filter(r => r.mk !== 'e' && r.mk !== 'g'), F = I.filter(r => !r.pc), o = []; if (I.length < 2) return o;
  const max = (A, f) => A.reduce((a, b) => (a && f(a) >= f(b) ? a : b), null), bota = (i, t, r, s) => r && o.push([i, t, `${r.n}${s ? ', ' + s : ''}`]);
  const curta = max(I, r => -r.a), longa = max(I, r => r.a); bota('🐇', 'A mais curta', curta, B.anos(curta.a)); bota('🐢', 'A que não queria ir', longa, B.anos(longa.a));
  const rica = max(I, r => r.w); if (rica.w >= 1e5) bota('💰', 'A mais rica', rica, 'perto de ' + B.fmt(redondo(rica.w)));
  const cas = max(F, r => r.cas); if (cas && cas.cas >= 2) bota('💒', 'Quem mais casou', cas, `${cas.cas} vezes`);
  const casa = max(F.filter(r => r.fixo && r.a >= 40 && r.cid.length), r => r.a); if (casa) bota('🏠', 'Nunca saiu da cidade', casa, `${B.anos(casa.a)} ${B.emCid(casa.cid[0])}`);
  const deve = max(I, r => -r.w); if (deve.w < -1000) bota('🧾', 'Saiu devendo mais', deve, 'perto de ' + B.fmt(redondo(-deve.w)));
  const filhos = max(I, r => r.kids); if (filhos.kids >= 3) bota('👶', 'A casa mais barulhenta', filhos, `${filhos.kids} filhos`);
  const emp = max(F, r => r.jobs.length); if (emp && emp.jobs.length >= 3) bota('🪪', 'Mais crachás', emp, `${emp.jobs.length} profissões`);
  const mao = max(F, r => r.s.length); if (mao && mao.s.length >= 3) bota('🖐️', 'Aprendeu de tudo', mao, `${mao.s.length} coisas`);
  const nm = {}; for (const r of I) nm[r.n] = (nm[r.n] || 0) + 1; const rep = Object.entries(nm).sort((a, b) => b[1] - a[1])[0]; if (rep && rep[1] >= 3) o.push(['🔁', 'O nome que volta', `${rep[0]}, ${rep[1]} vezes`]);
  return o;
};
const redondo = v => { const p = 10 ** Math.max(0, Math.floor(Math.log10(Math.max(1, v)))); return Math.round(v / p) * p; };
const cidade = () => (B.sys.minhaCidade && B.sys.minhaCidade.itens ? B.sys.minhaCidade : null); // js/sys/minhacidade_tela.js: a aba da rua
const abreVida = CL.abreVida = r => {
  const { l } = pessoa(r), SC = S(), v = l && SC.viewGrave ? SC.viewGrave(l) : { title: r.n, items: [{ html: `<div class="cl-so"><span aria-hidden="true">📕</span><h4>${esc(r.n)}, ${B.anos(r.a)}</h4><p>${esc(linhaDe(r))}</p></div>` }, { note: r.mk === 'e' ? 'Foi uma vida paralela: a lápide é a da primeira, e o outro lado está escrito no verso.' : 'A lápide já se apagou, para dar lugar às mais novas. O livro continua aqui.' }] };
  const fig = [...new Map(r.c.map(c => [String(CL.figDe(c)), c])).values()].map(CL.nomeFig).filter(Boolean);
  v.items = (l ? [{ html: `<p class="cl-lin">${esc(linhaDe(r))}</p>` }] : []).concat(v.items); if (fig.length) v.items.push({ h: 'O que esta vida pôs no álbum' }, { html: `<div class="cl-chs">${fig.map(x => `<span>${x[0]} ${esc(x[1])}</span>`).join('')}</div>` });
  return v;
};
// as frases da prateleira evitam se repetir entre vizinhas: são montadas da mais antiga para a mais nova
let frases = null;
const linhaDe = r => { const L = CL.vidas(); if (!frases || frases.L !== L) { const u = new Set(), m = {}; for (let i = L.length - 1, n = 0; i >= 0; i--, n++) { if (n % 30 === 0) u.clear(); m[L[i].k] = CL.linha(L[i], u); } frases = { L, m }; } return frases.m[r.k] || ''; };
const prateleira = () => {
  const L = CL.vidas(), m = CL.M(), n = CL.total(), itens = [];
  if (!n) return [{ html: `<div class="cl-vaz"><div class="cl-est t0" style="--cl-a:130px" aria-hidden="true">${gatoJ(0) || '<i class="cl-pl">🐈</i>'}</div><h4>Nenhuma vida terminada ainda</h4><p>${B.G && !B.G.dead ? `${esc(B.G.me.first)} continua por aí, então a prateleira pode esperar.` : 'Cada vida que você viver vira um livro aqui.'} Por enquanto, quem usa o espaço é o gato.</p></div>` }];
  itens.push({ html: estante(L) + `<p class="cl-res">${vidasN(n)}, ${B.num(CL.contas().anos)} anos vividos${n === 1 ? '. O gato ainda tem espaço.' : ''}</p>` });
  if (m.q && (m.hv || 0) < 3) itens.push({ html: `<p class="cl-hon">${m.q === 1 ? 'Da vida que você já tinha vivido, o jogo só guardou a lápide' : `Das vidas que você já tinha vivido, o jogo só guardou ${m.q} lápides`} e as conquistas. ${m.r ? `Deu para recuperar ${m.r === 1 ? 'uma figurinha' : m.r + ' figurinhas'}.` : ''} O resto começa a contar agora.</p>` });
  const R = recordes(L); if (R.length) itens.push({ html: `<div class="cl-rec">${R.slice(0, recs ? 99 : 4).map(x => `<div><i aria-hidden="true">${x[0]}</i><span>${x[1]}</span><b>${esc(x[2])}</b></div>`).join('')}${R.length > 4 ? `<button type="button" data-clrec aria-expanded="${recs}">${recs ? 'Só os primeiros' : `Mais ${R.length - 4}`}</button>` : ''}</div>` });
  else if (n === 1 && L[0]) itens.push({ html: `<p class="cl-hon">Vida mais longa, mais curta, mais rica e mais pobre: ${esc(L[0].n)}. Por enquanto.</p>` });
  itens.push({ h: 'Da mais nova para a mais antiga' });
  for (const r of L.slice(0, todas ? 999 : POUCAS)) { const p = pessoa(r); itens.push({ [p.av ? 'av' : 'icon']: p.av || '📕', cls: 'cl-v', t: `${r.n}, ${r.a}`, s: linhaDe(r) + (MARCA[r.mk] && r.mk !== 'h' ? ` (${MARCA[r.mk]})` : ''), go: true, fn: () => UI().push(() => abreVida(r)) }); }
  if (!todas && L.length > POUCAS) itens.push({ icon: '📚', t: `Mostrar mais ${L.length - POUCAS}`, s: 'As vidas mais antigas', fn: () => { todas = true; UI().refresh(); } });
  if (m.fn) itens.push({ note: `E mais ${vidasN(m.fn)} de antes disso. Os livros viraram papel, mas ${B.num(m.fa)} anos e todas as figurinhas continuam contando.` });
  return itens;
};

// O ÁLBUM
const agoraTem = () => { const G = B.G, s = new Set(); if (!G || G.dead || !G.me || G.god) return s; try { for (const c of CL.colhe(G).concat((G.cl && G.cl.c || '').match(/../g) || [])) { const d = CL.figDe(c); if (d && !CL.album().fig[d[0]][d[1]]) s.add(d.join()); } } catch (e) { } return s; };
const capaTile = (c, ag) => {
  const n = CL.quantas(c.k), t = X.F[c.k].length, cheia = n >= t, nov = [...ag].filter(x => x[0] === c.k).length;
  return `<button type="button" class="cl-cp${cheia ? ' cheia' : ''}" data-clcp="${c.k}" style="--cl-c:${c.cor}" aria-label="${esc(c.n)}: ${n} de ${t}${cheia ? ', completa' : ''}"><i aria-hidden="true">${c.i}</i><b>${c.n}</b><small>${esc(c.s)}</small><span class="cl-br"><u style="width:${(n / t * 100).toFixed(1)}%"></u></span><em>${n} de ${t}${nov ? ` <mark>+${nov}</mark>` : ''}</em></button>`;
};
const albumV = () => {
  const ag = agoraTem(), G = B.G, itens = [], LN = B.sys.lendas, A = B.sys.ach && B.sys.ach.ALL;
  itens.push({ html: `<p class="cl-res">${CL.figs()} de ${CL.todas} figurinhas${ag.size ? `. ${esc(G.me.first)} já juntou <b>${ag.size === 1 ? 'mais uma' : 'mais ' + ag.size}</b>, que ${ag.size === 1 ? 'entra' : 'entram'} no álbum quando a vida acabar` : CL.total() ? '' : '. Elas entram no álbum quando uma vida termina'}.</p><div class="cl-cps">${X.CAPAS.map(c => capaTile(c, ag)).join('')}</div>` });
  itens.push({ h: 'Outras coleções' });
  if (LN && LN.view && LN.total) itens.push({ icon: '🎴', t: 'Lendas', s: `${LN.total()} de ${LN.LISTA.length}. As histórias que quase ninguém vive`, go: true, fn: () => UI().push(LN.view) });
  if (B.sys.atelie && B.sys.atelie.itemMuseu) itens.push(B.sys.atelie.itemMuseu()); // os quadros de todas as vidas (atelie_museu.js)
  if (A && S().viewAch) itens.push({ icon: '🏆', t: 'Conquistas', s: `${Object.keys(B.meta.ach || {}).length} de ${A.length}`, go: true, fn: () => UI().push(S().viewAch) });
  return itens;
};
// quão comum é, medido em vidas simuladas do começo ao fim (X.RARO: em cada 100)
const raro = (k, i) => { const p = ((X.RARO || {})[k] || [])[i]; if (p == null) return null; if (!p && !/[mpc]/.test(k)) return { c: 2, t: 'Não cai do céu: só para quem vai atrás' }; const u = p > 0 ? Math.round(100 / p) : 0; return { c: p >= 12 ? 0 : p >= 3 ? 1 : p >= 0.8 ? 2 : 3, t: p >= 60 ? 'Acontece em quase toda vida' : p >= 40 ? 'Acontece em metade das vidas' : u && u < 200 ? `Acontece em 1 de cada ${u} vidas` : 'Quase nunca acontece' }; };
const icone = (k, i) => X.F[k][i][0] || '📍';
const selo = (k, i, x, ag) => {
  const F = X.F[k][i], r = raro(k, i), n = x ? x.ids.size : 0;
  return `<button type="button" class="cl-f r${r ? r.c : 0}${x ? '' : ' ag'}" data-clfig="${k}${i}" aria-label="${esc(F[1])}${x ? (n > 1 ? `, ${n} vidas` : '') : ', nesta vida'}"><i aria-hidden="true">${icone(k, i)}</i><b>${esc(F[1])}</b>${n > 1 ? `<small>${n}x</small>` : ''}${x ? '' : '<small class="nv">nesta vida</small>'}</button>`;
};
const falta = (k, i) => `<div class="cl-n"><i aria-hidden="true">${icone(k, i)}</i><p><span class="so-voz">Falta uma. Pista: </span>${esc(X.F[k][i][2])}</p></div>`;
const grupo = (k, ids, ag) => {
  const fig = CL.album().fig[k], tem = ids.filter(i => fig[i]), nesta = ids.filter(i => !fig[i] && ag.has(k + ',' + i)), sem = ids.filter(i => !fig[i] && !nesta.includes(i));
  return `${tem.length + nesta.length ? `<div class="cl-fs">${tem.map(i => selo(k, i, fig[i])).join('')}${nesta.map(i => selo(k, i, null)).join('')}</div>` : ''}${sem.length ? `<div class="cl-ns">${sem.map(i => falta(k, i)).join('')}</div>` : ''}`;
};
CL.verCapa = k => () => {
  const c = X.CAPAS.find(q => q.k === k), ag = agoraTem(), n = CL.quantas(k), t = X.F[k].length, itens = [];
  itens.push({ html: `<div class="cl-top" style="--cl-c:${c.cor}"><i aria-hidden="true">${c.i}</i><div><b>${n} de ${t}</b><span>${esc(c.s)}</span><span class="cl-br"><u style="width:${(n / t * 100).toFixed(1)}%"></u></span></div></div>` });
  const mt = CL.metade(k), fr = n >= mt ? CL.frase(k) : '';
  if (fr) itens.push({ html: `<div class="cl-voce" style="--cl-c:${c.cor}"><small>Esta figurinha é você</small><p>${esc(fr)}</p></div>` });
  if (k === 'c') { const R = CL.regioes(), fig = CL.album().fig.c; for (const r in R) itens.push({ h: `${X.REG[r] || ''} ${r}`, r: `${R[r].filter(i => fig[i]).length} de ${R[r].length}` }, { html: grupo(k, R[r], ag) }); }
  else itens.push({ html: grupo(k, X.F[k].map((_, i) => i), ag) });
  if (!fr) itens.push({ html: `<div class="cl-ult"><i aria-hidden="true">✍️</i><p>Uma figurinha está em branco. Ela se escreve quando a capa chegar à metade${n < mt ? `: ${mt - n === 1 ? 'falta 1' : `faltam ${mt - n}`}` : ', e você já tiver mais vidas para contar'}.</p></div>` });
  if (CL.album().fig[k].some((x, i) => x && (raro(k, i) || {}).c > 0)) itens.push({ note: 'Borda verde: poucas vidas têm. Roxa: quase nenhuma. Dourada: pode contar vantagem.' });
  return { title: c.n, items: itens, mount: liga };
};
const verFig = (k, i) => () => {
  const F = X.F[k][i], x = CL.album().fig[k][i], r = raro(k, i), c = X.CAPAS.find(q => q.k === k), itens = [], n = x ? x.ids.size : 0;
  const quem = x && x.r ? `${n > 1 ? `Já foram ${n} das suas vidas. A primeira foi` : 'Foi'} ${esc(x.r.n)}, que viveu ${B.anos(x.r.a)}.` : x ? 'Veio de uma vida antiga, de quando o jogo ainda não anotava quem fez o quê.' : `${esc(B.G ? B.G.me.first : '')} acabou de juntar esta. Ela entra no álbum quando a vida acabar.`;
  itens.push({ html: `<div class="cl-det" style="--cl-c:${c.cor}"><i aria-hidden="true">${icone(k, i)}</i><h4>${esc(F[1])}</h4><p class="cl-pi">${esc(F[2])}</p><p>${quem}</p>${r ? `<p class="cl-ra r${r.c}">${r.t}</p>` : ''}</div>` });
  // dentro do ramo, cada profissão: quem já fez e a pista das que faltam
  if (k === 'r') {
    const A = CL.album(), J = B.JOBS.filter(j => j.cat === COD.r[i]), tem = J.filter(j => A.tem.has(CL.cod('j', j.id))), sem = J.filter(j => !tem.includes(j)), leg = d => String((typeof d === 'function' ? '' : d) || '').trim();
    itens.push({ h: 'Profissões', r: `${tem.length} de ${J.length}` }, { html: `${tem.length ? `<div class="cl-chs">${tem.map(j => { const q = A.tem.get(CL.cod('j', j.id)); return `<span>${j.icon} ${esc(j.name)}${q[0] > 1 ? ` <b>${q[0]}x</b>` : ''}</span>`; }).join('')}</div>` : ''}<div class="cl-ns">${sem.map(j => `<div class="cl-n"><i aria-hidden="true">${j.icon}</i><p><span class="so-voz">Falta uma. Pista: </span>${esc(leg(j.desc) || 'Ninguém soube explicar o que fazia.')}</p></div>`).join('')}</div>` });
  }
  return { title: c.n, items: itens };
};

// A FOLHA
const liga = el => {
  const em = (s, f) => el.querySelectorAll(s).forEach(b => { b.onclick = e => { if (B.sfx) B.sfx('tap'); f(b, e); }; });
  em('[data-clcp]', b => UI().push(CL.verCapa(b.dataset.clcp))); em('[data-clfig]', b => UI().push(verFig(b.dataset.clfig[0], +b.dataset.clfig.slice(1)))); em('[data-clrec]', () => { recs = !recs; UI().refresh(); });
  em('[data-claba]', b => { if (aba === +b.dataset.claba) return; aba = +b.dataset.claba; UI().refresh(); el.scrollTop = 0; const t = el.querySelector(`[data-claba="${aba}"]`); if (t) t.focus({ preventScroll: true }); });
  if (aba === 2 && cidade()) cidade().liga(el);
  // tocar no livro abre a vida; em livro fininho vale o mais perto do dedo. Para teclado e leitor de tela, a lista logo abaixo faz o mesmo
  const est = el.querySelector('.cl-est[role]'); if (est) est.onclick = e => { let m = null, d = 1e9; est.querySelectorAll('.cl-b').forEach(b => { const q = b.getBoundingClientRect(), x = Math.max(q.left - e.clientX, 0, e.clientX - q.right), y = Math.max(q.top - e.clientY, 0, e.clientY - q.bottom), z = x * x + y * y; if (z < d) { d = z; m = b; } }); const r = m && d < 900 && CL.vidas().find(v => v.k === m.dataset.h); if (r) { if (B.sfx) B.sfx('tap'); UI().push(() => abreVida(r)); } };
};
CL.view = () => {
  CL.monta();
  const CI = cidade(); if (aba == null) aba = CI && CL.total() ? 2 : 0; if (aba === 2 && !CI) aba = 0;
  const ab = (i, t) => `<button type="button" data-claba="${i}" aria-pressed="${aba === i}"${aba === i ? ' class="on"' : ''}>${t}</button>`;
  return { title: 'As suas vidas', top: `<div class="seg cl-abas" role="group" aria-label="O que ver">${CI ? ab(2, 'Cidade') : ''}${ab(0, 'Prateleira')}${ab(1, CI ? `Álbum <small>${CL.figs()}/${CL.todas}</small>` : `Álbum · ${CL.figs()} de ${CL.todas}`)}</div>`, items: aba === 2 ? CI.itens() : aba ? albumV() : prateleira(), mount: liga };
};
CL.abre = onde => { todas = false; recs = false; aba = onde === 'cidade' ? 2 : onde ? 1 : null; if (cidade()) cidade().solta(); UI().open(CL.view); if (onde && X.CAPAS.some(c => c.k === onde)) UI().push(CL.verCapa(onde)); };
const troca = () => { const SC = S(); if (SC && !(SC.viewCem && SC.viewCem._cl)) { SC.viewCem = () => { return CL.view(); }; SC.viewCem._cl = true; } };
troca(); if (B.quando) B.quando(troca);

// a linha do convite no diário também abre o álbum
const D = B.diario;
if (D && D.cls) { const c0 = D.cls; D.cls = (its, i) => (its[i].k === 'cl' ? ' cl-l' : c0(its, i)); }
if (typeof document !== 'undefined' && document.addEventListener && document.getElementById) {
  const prende = () => {
    const log = document.getElementById('log'); if (!log || !log.addEventListener || log._cl) return; log._cl = 1;
    const toca = e => { const b = e.target && e.target.closest && e.target.closest('.cl-l'); if (!b || (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ')) return; e.preventDefault(); if (B.sfx) B.sfx('tap'); CL.abre('album'); };
    log.addEventListener('click', toca); log.addEventListener('keydown', toca);
    const veste = () => log.querySelectorAll('.cl-l:not([role])').forEach(b => { b.setAttribute('role', 'button'); b.tabIndex = 0; });
    if (typeof MutationObserver !== 'undefined') new MutationObserver(veste).observe(log, { childList: true, subtree: true }); veste();
  };
  if (B.quando) B.quando(prende); else prende();
}

// ESTILO
B.css(`
.cl-abas{margin:4px 0 8px;flex-wrap:nowrap}.cl-abas button{white-space:nowrap;flex:1 1 auto}.cl-abas small{font-size:.8em;opacity:.75}
.cl-est{display:flex;flex-wrap:wrap;align-items:flex-end;align-content:flex-start;padding:0 8px;border-radius:14px 14px 6px 6px;cursor:pointer;background:repeating-linear-gradient(180deg,light-dark(#efe3cf,#2c2536) 0 calc(var(--cl-a) - 9px),light-dark(#a9743f,#6d4a2c) calc(var(--cl-a) - 9px) calc(var(--cl-a) - 2px),light-dark(#7f5429,#4a311c) calc(var(--cl-a) - 2px) var(--cl-a));border:3px solid light-dark(#a9743f,#6d4a2c);border-top-width:7px}
.cl-b{position:relative;display:block;flex:none;border-radius:3px 3px 1px 1px;margin-bottom:9px;background-image:linear-gradient(90deg,rgba(255,255,255,.28),rgba(255,255,255,0) 30%,rgba(0,0,0,.22));box-shadow:inset 0 7px 0 -4px rgba(255,255,255,.45),inset 0 -9px 0 -6px rgba(255,255,255,.35)}
.cl-b.ouro{box-shadow:inset 0 8px 0 -3px #ffd45e,inset 0 -10px 0 -5px #ffd45e}
.cl-b.par{opacity:.72;outline:1px dashed rgba(255,255,255,.8);outline-offset:-3px}
.cl-b em{position:absolute;left:0;right:0;top:13px;bottom:13px;writing-mode:vertical-rl;transform:rotate(180deg);display:flex;align-items:center;justify-content:flex-end;font:600 13px/1 var(--f-t);--tg:0;font-style:normal;color:#fff;white-space:nowrap;overflow:hidden;text-shadow:0 1px 1px rgba(0,0,0,.4)}
.t1 .cl-b em{font-size:11px;top:10px;bottom:10px}
.cl-pl{font-style:normal;font-size:40px;--tg:0;line-height:1;margin:0 4px 7px auto;align-self:flex-end}
.cl-res{margin:8px 4px 10px;color:var(--tx2);font-weight:700;font-size:14px;line-height:1.4}.cl-res b{color:var(--tx)}
.cl-hon{margin:0 0 10px;padding:10px 12px;border-radius:14px;background:var(--bg2);font-size:14px;line-height:1.4}
.cl-vaz{text-align:center;padding:4px 0 20px}.cl-vaz .cl-est{height:140px;align-content:flex-end;cursor:default}.cl-vaz h4{margin:18px 0 4px;font:600 19px var(--f-t)}.cl-vaz p{margin:0 14px;color:var(--tx2);font-size:15px;line-height:1.45}
.cl-rec{border:1px solid var(--line);border-radius:16px;padding:4px 12px;background:var(--card)}
.cl-rec div{display:flex;align-items:center;gap:8px;padding:8px 0;border-bottom:1px dashed var(--line);font-size:14px;line-height:1.3}.cl-rec div:last-child{border-bottom:0}
.cl-rec i{font-style:normal;font-size:18px;flex:none}.cl-rec span{color:var(--tx2);font-weight:700;flex:1 1 42%}.cl-rec b{font-weight:800;text-align:right;flex:1 1 50%}
.cl-rec button{width:100%;min-height:44px;font:600 14px var(--f-t);color:var(--tx2)}
.row.cl-v .rt small{white-space:normal;line-height:1.35}
.cl-lin{margin:4px 4px 12px;font-size:16px;line-height:1.45;font-weight:700}
.cl-so{text-align:center;padding:10px 8px 4px}.cl-so span{font-size:52px;line-height:1}.cl-so h4{margin:6px 0 4px;font:600 21px var(--f-t)}.cl-so p{margin:0;font-size:16px;line-height:1.45}
.cl-chs{display:flex;flex-wrap:wrap;gap:6px;margin:2px 0 10px}.cl-chs span{padding:6px 10px;border-radius:12px;background:var(--bg2);border:1px solid var(--line);font-size:13px;font-weight:700;line-height:1.25}
.cl-cps{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:6px}
.cl-cp{position:relative;display:flex;flex-direction:column;align-items:flex-start;text-align:left;padding:12px 12px 10px 18px;border-radius:8px 16px 16px 8px;color:#fff;background:linear-gradient(90deg,rgba(0,0,0,.28) 0 7px,rgba(255,255,255,.16) 7px 9px,rgba(0,0,0,0) 9px),linear-gradient(160deg,rgba(0,0,0,.18),rgba(0,0,0,.42)),var(--cl-c);box-shadow:0 2px 6px rgba(30,27,46,.25);min-height:138px}
.cl-cp:active{transform:scale(.98)}
.cl-cp i{font-style:normal;font-size:30px;line-height:1.1;--tg:0}.cl-cp b{font:600 18px/1.2 var(--f-t);margin-top:4px;overflow-wrap:anywhere}.cl-cp small{font-size:12px;font-weight:700;line-height:1.3;flex:1}
.cl-cp em{font:600 13px var(--f-t)}.cl-cp mark{background:#ffd45e;color:#2a2540;border-radius:8px;padding:0 6px}
.cl-br{display:block;width:100%;height:6px;border-radius:6px;background:rgba(255,255,255,.32);margin:8px 0 5px;overflow:hidden}.cl-br u{display:block;height:100%;border-radius:6px;background:#ffd45e}
.cl-cp.cheia{box-shadow:0 0 0 3px #ffd45e,0 3px 8px rgba(30,27,46,.3)}.cl-cp.cheia::after{content:'completa';position:absolute;right:8px;top:10px;padding:2px 8px;border-radius:9px;background:#ffd45e;color:#2a2540;font:600 12px var(--f-t)}
.cl-top{display:flex;gap:12px;align-items:center;padding:12px 14px;border-radius:16px;color:#fff;background:linear-gradient(160deg,rgba(0,0,0,.18),rgba(0,0,0,.42)),var(--cl-c);margin-bottom:12px}.cl-top i{font-style:normal;font-size:38px;line-height:1;--tg:0}.cl-top div{flex:1}.cl-top b{display:block;font:600 20px/1.2 var(--f-t)}.cl-top span{font-size:13.5px;font-weight:700}
.cl-fs{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px;margin-bottom:12px}
.cl-f{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:3px;padding:10px 5px 8px;border-radius:14px;background:var(--card);border:2px solid var(--line);min-height:88px;text-align:center}
.cl-f:active{transform:scale(.97)}.cl-f i{font-style:normal;font-size:30px;line-height:1.15;--tg:0}.cl-f b{font-weight:800;font-size:12.5px;line-height:1.2;overflow-wrap:anywhere}
.cl-f small{position:absolute;right:5px;top:4px;font:600 11.5px var(--f-t);color:var(--tx2)}.cl-f small.nv{position:static;color:var(--good)}.cl-f.ag{border-style:dashed;border-color:var(--good)}
.cl-f.r1{border-color:#14a39a}.cl-f.r2{border-color:#8a5cd6}.cl-f.r3{border-color:#f0b429;background:linear-gradient(180deg,rgba(240,180,41,.2),rgba(240,180,41,0)),var(--card)}
.cl-ns{display:grid;gap:6px;margin-bottom:12px}
.cl-n{display:flex;align-items:center;gap:12px;padding:8px 12px;border-radius:14px;border:1.5px dashed var(--line);min-height:50px}.cl-n i{font-style:normal;font-size:26px;line-height:1;width:34px;text-align:center;flex:none;filter:brightness(0) opacity(.28);--tg:0}
.cl-n p{margin:0;font-size:14px;line-height:1.35;color:var(--tx2);font-weight:700}
:root[data-theme=dark] .cl-n i{filter:brightness(0) invert(1) opacity(.3)}@media (prefers-color-scheme:dark){:root:not([data-theme=light]) .cl-n i{filter:brightness(0) invert(1) opacity(.3)}}
.cl-ult{display:flex;gap:12px;align-items:center;padding:12px;border-radius:14px;background:var(--bg2);margin-top:4px}.cl-ult i{font-style:normal;font-size:24px;line-height:1.2;flex:0 0 34px;text-align:center;--tg:0}.cl-ult p{margin:0;font-size:14px;line-height:1.4;color:var(--tx2)}
.cl-voce{padding:16px 16px 18px;border-radius:16px;margin-bottom:14px;color:#2a2540;background:#fff3cf;border:3px solid #ffd45e;text-align:center}.cl-voce small{font:600 13px var(--f-t);color:#7a5b00}.cl-voce p{margin:6px 0 0;font:600 20px/1.35 var(--f-t)}
.cl-det{text-align:center;padding:12px 10px 6px}.cl-det>i{display:inline-grid;place-items:center;width:104px;height:104px;border-radius:26px;font-style:normal;font-size:56px;--tg:0;background:linear-gradient(160deg,rgba(255,255,255,.72),rgba(255,255,255,.5)),var(--cl-c)}.cl-det h4{margin:12px 0 4px;font:600 22px var(--f-t)}.cl-det p{margin:0 0 8px;font-size:15px;line-height:1.45}.cl-det .cl-pi{color:var(--tx2)}
.cl-ra{display:inline-block;padding:4px 12px;border-radius:12px;background:var(--bg2);font-weight:800}
.cl-dx{width:100%;max-width:420px;margin:0 auto 12px;text-align:center}.cl-dx p{margin:0 0 8px;font-size:14.5px;line-height:1.45}.cl-dx .cl-dfe{color:#ffd45e;font-weight:800}
.cl-l{cursor:pointer}.cl-l:hover{text-decoration:underline dotted}
`);
})();
