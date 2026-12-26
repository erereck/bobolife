/* BoboLife — E se? (prefixo zs_): a seção na tela de morte, a volta para a primeira vida, o verso da lápide e o banco de praça.
   CARREGAR DEPOIS de js/sys/ese_txt.js e ANTES de js/music.js e js/ext.js. */
'use strict';
(function () {
const B = window.B, ZS = B && B.sys && B.sys.ese;
if (!ZS || !ZS.conta) return;
const UI = () => B.ui, S = () => B.screens, esc = B.esc, DOM = typeof document !== 'undefined', PAR = ['conjuge', 'noivo', 'namorado'];
const calmo = () => { try { return !!window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
const low = s => { s = String(s || ''); return /^[A-ZÀ-Ú]{2,}/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1); };
const tabela = (t, a, b) => `<table class="zs-t"><thead><tr><td></td><th scope="col">${a}</th><th scope="col">${b}</th></tr></thead><tbody>${t.map(r => `<tr><th scope="row">${esc(r[0])}</th><td>${esc(r[1]).replace(/R\$\s/, 'R$\u00a0')}</td><td>${esc(r[2]).replace(/R\$\s/, 'R$\u00a0')}</td></tr>`).join('')}</tbody></table>`;
const aviso = t => UI().toast(t, '🚪');

// ======================================================================
// A SEÇÃO NA TELA DE MORTE
// ======================================================================
const cartao = (G, e) => {
  const tem = ZS.temRetrato(G, e);
  return `<div class="zs-c" data-n="${esc(e.n)}"><small>Aos ${B.anos(e.a)}</small><b>${esc(e.q)}</b><p>${esc(e.f)}</p><p class="zs-d"><i>A porta que fechou</i>${esc(e.d)}</p>${
    e.r ? `<p class="zs-d"><i>Você já viveu</i>Morreu aos ${e.r.a}. ${esc(B.cap(e.r.c))}.</p><button type="button" class="btn" data-zs="duas">Ver as duas vidas</button>`
      : `${e.v || tem ? `<button type="button" class="btn" data-zs="ver">${e.v ? 'Reler o outro caminho' : 'Ver o outro caminho'}</button>` : ''}${tem ? '<button type="button" class="btn zs-sec" data-zs="vive">Viver esse caminho</button>' : ''}${!tem && !e.v ? '<p class="zs-n">Desta porta só sobrou a pergunta.</p>' : ''}`}</div>`;
};
const secao = G => {
  const p = ZS.par(G);
  if (p) return p.r ? `<p class="zs-n">${esc(p.q)} Agora você sabe.</p>${tabela(p.r.t, 'A primeira', 'Esta')}` : '';
  const L = (G.zs && G.zs.e) || []; return L.length ? L.map(e => cartao(G, e)).join('') : '';
};
ZS.sub = G => { const p = ZS.par(G); if (p) return 'As duas vidas, lado a lado'; const L = (G.zs && G.zs.e) || [], e = L.slice().sort((a, b) => ZS.nota(b, G) - ZS.nota(a, G))[0]; return e ? e.q : ''; };
if (B.DEATH) B.DEATH.push({ id: 'ese', order: 5, sub: G => ZS.sub(G), html: secao, mount: (el, G) => { el.querySelectorAll('[data-zs]').forEach(b => { b.onclick = () => { B.sfx('tap'); toque(el, G, b); }; }); } });
const refaz = (el, G) => { el.innerHTML = B.DEATH.find(d => d.id === 'ese').html(G); el.querySelectorAll('[data-zs]').forEach(b => { b.onclick = () => { B.sfx('tap'); toque(el, G, b); }; }); };
let para = null; // cancela a simulação em andamento
const toque = async (el, G, b) => {
  const q = b.dataset.zs, n = b.closest('.zs-c').dataset.n, e = (G.zs.e || []).find(x => x.n === n); if (!e || B.G !== G) return;
  if (q === 'duas') return void UI().modal({ icon: '🚪', title: e.q, html: tabela(e.r.t, 'Esta', 'A outra'), choices: [{ t: 'Fechar' }] });
  if (q === 'vive') return viver(n);
  if (para) return void para();
  if (!e.v) {
    let vai = true; para = () => { vai = false; }; const outros = [...el.querySelectorAll('button')].filter(x => x !== b); outros.forEach(x => { x.disabled = true; });
    b.classList.add('zs-anda'); b.textContent = `Vivendo os ${e.a}… toque para parar`;
    const v = await ZS.ver(n, a => { if (b.isConnected) b.textContent = `Vivendo os ${a}… toque para parar`; return vai && b.isConnected; }); para = null;
    if (!el.isConnected || B.G !== G) return; refaz(el, G);
    if (!v) { if (vai) aviso('O outro caminho não abriu. Tente de novo.'); return; }
  }
  mostra(G, e);
};
const mostra = async (G, e) => {
  let quer = 0; const tem = ZS.temRetrato(G, e) && !e.r, dv = { id: 'zs', first: G.me.first, g: G.me.g, age: e.v.a, av: G.me.av, alive: true };
  await UI().modal({ av: dv, title: e.q, html: `<div class="zs-v">${e.v.l.map(l => `<p><b>${l[0]}</b><span>${esc(l[1])}</span></p>`).join('')}</div>${tabela(e.v.t, 'Aqui', 'Lá')}`, choices: [tem ? { t: 'Viver esse caminho', fx: () => { quer = 1; } } : null, { t: 'Fechar', cls: tem ? 'ghost' : '' }].filter(Boolean) });
  if (quer) viver(e.n);
};
const viver = async n => {
  const G = B.G, e = (G.zs.e || []).find(x => x.n === n); if (!e) return;
  const ok = await UI().confirm(`Voltar aos ${e.a} anos?`, `A outra escolha já vai estar feita. A vida que acabou aqui fica guardada neste aparelho${B.cloud && B.cloud.ready ? ' e na sua conta' : ''}, e dá para voltar a ela pela sua ficha.`, `Voltar aos ${e.a}`, 'Agora não', '🚪');
  if (!ok || B.G !== G) return;
  const r = await ZS.vive(n);
  if (r.erro) return aviso(r.erro === 'cheio' ? 'O aparelho está sem espaço para guardar duas vidas. Nada mudou.' : 'Esta porta não abriu. Nada mudou.');
  const x = r.r, ini = ZS.comeco(), m = UI().modal({ icon: x.ic || '🚪', title: `Aos ${B.anos(e.a)}, de novo`, html: `<p>${esc(x.t)}</p><p class="zs-n">${esc(ini)}</p>`, choices: [{ t: 'Seguir', fx: () => (x.next ? { nolog: true, t: x.t, next: x.next } : null) }] });
  S().game(); await m; if (B.G && !B.G.dead) { abreTela(x.depois); UI().pump(); }
};
const abreTela = d => { try { if (d === 'uni') UI().open(() => B.sys.school.viewUni()); else if (d === 'emp') UI().open(() => B.sys.career.viewJobs()); } catch (e) { console.error('zs tela', e); } };

// ======================================================================
// VOLTAR PARA A PRIMEIRA VIDA
// ======================================================================
// a primeira vida mora no aparelho em que a porta se abriu, e uma cópia vai para a conta (js/cloud.js)
const busca = async () => { try { return !!(B.cloud && B.cloud.primeira && await B.cloud.primeira()); } catch (e) { return false; } };
const volta = async pergunta => {
  const G = B.G, p = ZS.par(G); if (!p) return;
  if (pergunta && !await UI().confirm('Voltar para a primeira vida?', `Esta fica sem final, aos ${B.anos(G.me.age)}. A primeira está onde você deixou: no fim.`, 'Voltar', 'Ficar', '🚪')) return;
  if (B.G !== G) return; if (!ZS.guardada(G)) await busca(); if (B.G !== G) return; if (!ZS.volta()) return aviso('A primeira vida ainda não chegou neste aparelho.');
  UI().close(); S().death();
};
const telaPrimeira = () => {
  const G = B.G, p = ZS.par(G); if (!p) return { title: 'A primeira vida', items: [{ empty: 'Só existe esta.' }] };
  const o = p.o, tem = ZS.guardada(G), fam = [o.sp && o.sp.m >= 2 ? `${B.anos(o.sp.m)} com ${o.sp.n}` : '', o.nk ? `${o.nk} filho${o.nk > 1 ? 's' : ''}` : ''].filter(Boolean).join(' e ');
  return { title: 'A primeira vida', top: `<div class="zs-top"><b>${esc(p.q)}</b><p>Lá, você viveu ${B.anos(o.a)}${o.tr ? ` e foi ${esc(low(o.tr))}` : ''}${fam ? `. Foram ${esc(fam)}` : ''}. Aqui, ainda não se sabe.</p></div>`,
    items: [tem ? { icon: '🚪', t: 'Voltar para a primeira vida', s: 'Esta fica sem final', fn: () => volta(true) } : { icon: '🚪', t: 'Voltar para a primeira vida', s: B.cloud && B.cloud.ready ? 'Ela está em outro aparelho. Toque para buscar' : 'Ela ficou em outro aparelho', dis: !(B.cloud && B.cloud.ready), fn: async () => { if (await busca()) { UI().refresh(); volta(true); } else aviso('Ela não está na sua conta. Abra o jogo no aparelho em que você abriu a porta.'); } },
      { note: 'Uma vida paralela não abre lápide nova nem conta recorde. O que ela tiver de bom vai para o verso da lápide da primeira.' }] };
};
B.addMenu('me', { id: 'zs', order: 3, prison: true, space: true, busca: 'e se vida paralela outra vida voltar porta', cond: G => !!ZS.par(G), item: () => ({ icon: '🚪', t: 'A primeira vida', s: ZS.guardada(B.G) ? 'Está onde você deixou' : 'Ficou em outro aparelho', go: true, fn: () => UI().push(telaPrimeira) }) });

// ======================================================================
// A MORTE DO OUTRO LADO E O VERSO DA LÁPIDE
// ======================================================================
const cova = (G, p) => ((B.meta && B.meta.cemetery) || []).find(z => z.name === B.name(G.me) && z.died === p.o.y && z.age === p.o.a);
const botao = bar => {
  if (!bar || bar.querySelector('#zsVolta')) return;
  bar.querySelectorAll('.btn').forEach(b => b.classList.remove('primary')); bar.classList.toggle('d3', !!bar.querySelector('#dSeg'));
  const v = document.createElement('button'); v.type = 'button'; v.className = 'btn primary'; v.id = 'zsVolta'; v.textContent = 'Voltar à primeira'; v.onclick = () => { B.sfx('tap'); volta(false); }; bar.insertBefore(v, bar.firstChild);
};
const arruma = (G, p) => { // a tela de morte da paralela: volta em primeiro plano, e quem segue por aqui sabe o que deixa
  const el = document.getElementById('scr-death'), tomb = el.querySelector('.tomb'), tem = ZS.guardada(G); if (!tomb) return;
  tomb.insertAdjacentHTML('afterend', `<p class="zs-selo">🚪 O outro caminho. Vai para o verso da lápide.</p>`);
  const bar = el.querySelector('.dbar'), novo = el.querySelector('#dNew');
  if (tem) botao(bar);
  const pergunta = (b, t, x, sim) => { let ok = false; b.addEventListener('click', async ev => { if (ok || !ZS.guardada(G)) return; ev.stopImmediatePropagation(); ev.preventDefault(); if (await UI().confirm(t, x, sim, 'Cancelar', '🚪') && B.G === G) { ok = true; b.click(); } }, true); };
  el.querySelectorAll('[data-kid]').forEach(b => pergunta(b, 'Seguir por este lado?', `A família continua por aqui${p.o.hk ? ', e a do outro lado fica para trás' : ''}. A primeira vida não volta mais. A lápide fica.`, 'Seguir'));
  if (novo && p.o.hk) pergunta(novo, 'Nova vida?', 'A família da primeira vida também fica para trás. A lápide fica.', 'Nova vida');
};
B.quando(() => {
  const X = B.screens; if (!X || !X.death || X.death._zs) return;
  const d0 = X.death, w = function () {
    const G = B.G, p = G && G.dead && ZS.par(G); if (!p) return d0.apply(this, arguments);
    ZS.enterra(G); const r = d0.apply(this, arguments);
    try { arruma(G, p); if (!ZS.guardada(G)) busca().then(ok => { if (ok && B.G === G && UI().cur === 'death') botao(document.querySelector('#scr-death .dbar')); }); if (p.fim == null) ZS.passaBanco(G); } catch (e) { console.error('zs morte', e); }
    return r;
  };
  for (const k in d0) w[k] = d0[k]; w._zs = true; X.death = w;
  const g0 = X.viewGrave; if (g0) X.viewGrave = function (l) {
    const v = g0.apply(this, arguments); if (!v || !l || !Array.isArray(l.zs) || !l.zs.length) return v;
    const BQ = ['', 'No banco, escolheu a primeira.', 'No banco, escolheu a outra.', 'No banco, quis as duas.'];
    const L = (v.items || []).slice(), i = L.findIndex(x => x && x.h), verso = [{ h: 'No verso da lápide' }].concat(l.zs.map(z => ({ icon: '🚪', t: z.q, s: `Aos ${z.a}, ${z.y}. ${(z.l || []).join(' ')} ${B.cap(z.c || '')}.${BQ[z.b] ? ' ' + BQ[z.b] : ''}`.replace(/\s+/g, ' ') })));
    L.splice(i < 0 ? L.length : i, 0, ...verso); return Object.assign({}, v, { items: L });
  };
});

// ======================================================================
// O BANCO: as duas versões, uma cena, no fim da vida paralela
// 0 = quem acabou de chegar (a paralela) · 1 = quem já estava (a primeira) · 2 = narração
// ======================================================================
const pg = (k, L) => ZS.pega('bc_' + k, L);
ZS.banco = (G = B.G) => {
  const p = ZS.par(G), o = p.o, dif = G.me.age - o.a, f = G.me.g === 'f', r = p.r || {}, L = [], T = [];
  L.push([2, pg('ini', [`Um banco de praça, fim de tarde. Já tem alguém sentado. É você.`, 'Fim de tarde, um banco de praça. A pessoa do lado está com o seu casaco.'])]);
  if (dif > 3) L.push(...pg('mais', [[[1, 'Você demorou.'], [0, 'Vim pelo caminho mais comprido.']], [[1, `${dif} anos de atraso.`], [0, 'Perdi o ponto.']]]));
  else if (dif < -3) L.push(...pg('menos', [[[1, 'Já?'], [0, 'Pois é. Nem terminei o pão.']], [[1, 'Você chegou cedo.'], [0, 'Não foi ideia minha.']]]));
  else L.push([1, 'Chegamos quase juntos.'], [0, 'Pontual, pela primeira vez.'], [1, 'Nas duas vidas.']);
  L.push([1, 'Passei a vida pensando em “e se”.'], [0, 'Eu também. No seu.']);
  const nomes = new Set(G.npcs.map(n => n.first)), k = o.ks.find(x => !nomes.has(x[0])), meus = G.npcs.filter(n => n.rel === 'filho');
  if (k) T.push([[0, `Quem é ${k[1] === 'f' ? 'essa' : 'esse'} na foto?`], [1, `${k[0]}. ${k[1] === 'f' ? 'Nossa filha' : 'Nosso filho'}.`], [0, 'Tem o nosso queixo.'], [1, `${k[1] === 'f' ? 'Ela' : 'Ele'} reclama até hoje.`]]);
  else if (meus.length && !o.nk) T.push([[1, `Quem é ${meus[0].g === 'f' ? 'essa' : 'esse'} na sua carteira?`], [0, `${meus[0].first}. ${meus[0].g === 'f' ? 'Nossa filha' : 'Nosso filho'}.`], [1, 'Tem o nosso queixo.'], [0, `${meus[0].g === 'f' ? 'Coitada' : 'Coitado'}. ${meus[0].g === 'f' ? 'Ela' : 'Ele'} sabe.`]]);
  const s = o.sp, la = s && G.npcs.find(n => n.id === s.id), am = ZS.amor(G), meu = am && am.m >= 3 ? am.p : null, foi = la && ['ex', 'excon'].includes(la.rel);
  if (s && s.m >= 3) {
    if (foi) T.push([[0, `Fiquei com ${s.n} também.`], [1, 'E deu certo?'], [0, 'Por um tempo.'], [1, 'Já é muito.']]);
    else if (la && PAR.includes(la.rel)) T.push([[0, `Fiquei com ${s.n}.`], [1, 'Eu também.'], [0, 'Deixava a luz do banheiro acesa aí?'], [1, 'Todo dia.']]);
    else if (la && s.nova) T.push([[0, `Conheci ${s.n}. ${f && s.g === 'f' ? 'Ficamos amigas' : 'Ficamos amigos'}.`], [1, `Eu fiquei ${s.m} anos.`], [0, 'Faz sentido. Eu sabia como tomava café.']]);
    else if (p.cal && s.nova) T.push([[1, `Vivi ${s.m} anos com ${s.n}.`], [0, 'Passou por mim na calçada, um dia.'], [1, 'E você?'], [0, 'Fiquei olhando até a esquina.']]);
    else if (s.nova) T.push([[1, `Vivi ${s.m} anos com ${s.n}.`], [0, `Quem é ${s.n}?`], [1, 'Ia gostar de você. Gostou de mim.']]);
    else if (!meu) T.push([[1, `Vivi ${s.m} anos com ${s.n}.`], [0, 'Eu dormi na diagonal a vida inteira.'], [1, 'Que inveja.']]);
  } else if (meu) T.push([[0, `Vivi com ${meu.first}.`], [1, 'Eu dormi na diagonal a vida inteira.'], [0, 'Que inveja.']]);
  const a = r.t && r.t[1] ? r.t[1][2] : '', b = o.tr;
  const X2 = []; if (a && b && a !== 'nenhum') X2.push(a === b ? [[0, `Fui ${low(a)}.`], [1, 'Eu também.'], [0, 'Nem com outra vida a gente escapa.']] : [[0, `Fui ${low(a)}. E você?`], [1, `${B.cap(low(b))}.`], [0, 'Era bom?'], [1, 'Tinha café.']]);
  let nw = 0; try { nw = B.real(B.netWorth(G), G); } catch (e) { /* sem bens */ }
  if (Math.abs(nw - o.nw) > 50000) X2.push(nw > o.nw ? pg('rico', [[[1, 'Juntou muito?'], [0, 'Mais que você.'], [1, 'E trouxe quanto?'], [0, 'Não deixam.']], [[0, 'Fiquei com mais dinheiro que você.'], [1, 'E gastou com quê?'], [0, 'Não deu tempo.']]]) : [[0, 'Juntei menos que você.'], [1, 'Trouxe quanto?'], [0, 'Nada.'], [1, 'Então empatou.']]);
  X2.push(pg('nada', [
    [[0, 'Você também conta os degraus?'], [1, 'Dezessete.'], [0, 'Dezessete.']],
    [[1, 'Aprendeu a nadar?'], [0, 'Não. E você?'], [1, 'Também não. Fica para a próxima.']],
    [[0, 'Ainda tem medo de barata?'], [1, 'Só da que voa.'], [0, 'Todas voam.']],
    [[1, 'Pediu desculpa para aquela pessoa?'], [0, 'Escrevi a mensagem.'], [1, 'Eu também só escrevi.']],
    [[0, 'O que você fazia quando ninguém estava olhando?'], [1, 'Falava com você.']]]));
  for (const t of T.slice(0, 2)) L.push(...t); const B2 = B.shuffle(X2); for (let i = 0; i < B2.length && i < Math.max(1, 3 - T.length); i++) L.push(...B2[i]);
  L.push([1, 'Se desse para escolher de novo?']);
  return { l: L, op: ['A sua.', 'A minha.', 'As duas.'], rs: [[[1, 'Engraçado. Eu ia dizer a sua.']], [[1, 'Que bom. Eu digo o mesmo da minha.']], [[1, 'Não cabe.'], [2, 'Silêncio.'], [1, 'Chega um pouco para lá.']]], fim: `O poste acendeu. Na hora de levantar, ${f ? 'as duas' : 'os dois'} fizeram o mesmo barulho com o joelho.` };
};
const guardaBanco = (G, p, n) => { if (B.G !== G || p.fim != null) return; p.fim = n; const l = cova(G, p), z = l && (l.zs || []).find(x => x.n === p.n); if (z && n) { z.b = n; B.saveMeta(); } B.save(); };
const desenho = (G, p) => {
  const AT = B.sys.filme && B.sys.filme.arte; if (!AT || !AT.cena) return '';
  const pes = a => ({ p: { id: 'zsb' + a, first: G.me.first, g: G.me.g, age: a, av: G.me.av } });
  try { const z = AT.cena('fimbanco', { h: pes(G.me.age), a: [pes(p.o.a)], o: { dois: 1 }, r: B.cartaz && B.cartaz.semente ? B.cartaz.semente('zs' + p.n) : Math.random });
    const sv = (s, c) => `<svg class="${c || ''}" viewBox="0 0 320 324" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">${s}</svg>`; // corta na altura do assento
    return sv(z.f + z.m) + z.g.map((g, i) => sv(g.s, 'zs-r zs-r' + i)).join('') + sv(z.p) + (z.fx && AT.fx && !calmo() ? `<div class="zs-fx"><svg viewBox="0 0 320 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${AT.fx(z.fx, Math.random)}</svg></div>` : '');
  } catch (e) { console.error('zs desenho', e); return ''; }
};
ZS.passaBanco = G => {
  const p = ZS.par(G); if (!DOM || !p || document.querySelector('.zs-b')) return null;
  const R = ZS.banco(G), tela = document.createElement('div'), antes = document.activeElement, outros = [...document.body.children].filter(e => !e.inert && !/^(SCRIPT|STYLE|LINK)$/.test(e.tagName));
  tela.className = 'zs-b' + (calmo() ? ' zs-calmo' : ''); tela.setAttribute('role', 'dialog'); tela.setAttribute('aria-modal', 'true'); tela.setAttribute('aria-label', 'Um banco de praça');
  tela.innerHTML = `<div class="zs-ar">${desenho(G, p)}<button type="button" class="zs-x">Pular</button></div><div class="zs-f" aria-live="polite"></div><div class="zs-o"><button type="button" class="btn zs-vai">Continuar</button></div>`;
  document.body.appendChild(tela); outros.forEach(e => { e.inert = true; });
  const cx = tela.querySelector('.zs-f'), op = tela.querySelector('.zs-o'), foca = () => { try { op.querySelector('button').focus({ preventScroll: true }); } catch (e) { /* sem foco */ } };
  let fila = R.l.slice(), fase = 0, morto = false, res = 0, ult = 0;
  const diz = ([q, t]) => { const d = document.createElement('p'); d.className = 'zs-q' + q; d.innerHTML = (q < 2 ? `<span class="zs-so">${q ? 'A primeira: ' : 'Você: '}</span>` : '') + esc(t); cx.appendChild(d); while (cx.children.length > 7) cx.firstChild.remove(); cx.scrollTop = cx.scrollHeight; };
  const fecha = () => { if (morto) return; morto = true; guardaBanco(G, p, res); document.removeEventListener('keydown', tecla, true); outros.forEach(e => { e.inert = false; }); tela.classList.add('zs-sai'); setTimeout(() => tela.remove(), calmo() ? 0 : 320); try { if (antes && antes.isConnected) antes.focus({ preventScroll: true }); } catch (e) { /* sem foco */ } };
  const anda = () => {
    if (morto) return; if (fila.length) { diz(fila.shift()); if (fila.length || fase) { if (!fila.length && fase === 1) { fase = 2; } return; } }
    if (fase === 0) { op.innerHTML = R.op.map((t, i) => `<button type="button" class="btn" data-i="${i}">${esc(t)}</button>`).join(''); fase = -1; foca(); op.querySelectorAll('[data-i]').forEach(b => { b.onclick = ev => { ev.stopPropagation(); if (performance.now() - ult < 250) return; B.sfx('tap'); const i = +b.dataset.i; res = i + 1; guardaBanco(G, p, res); diz([0, R.op[i]]); fila = R.rs[i].concat([[2, R.fim]]); fase = 1; op.innerHTML = '<button type="button" class="btn zs-vai">Continuar</button>'; foca(); }; }); return; }
    if (fase === 2) { fase = 3; op.innerHTML = '<button type="button" class="btn primary zs-vai">Levantar</button>'; foca(); return; }
    if (fase === 3) fecha();
  };
  const toca = () => { const t = performance.now(); if (t - ult < 180) return; ult = t; if (fase !== -1) { B.sfx('tap'); anda(); if (fase === 2) anda(); } };
  const tecla = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fecha(); } else if (e.key === 'Tab') { const L = [...tela.querySelectorAll('button')], i = L.indexOf(document.activeElement); e.preventDefault(); L[(i + (e.shiftKey ? L.length - 1 : 1)) % L.length].focus(); } else if (/^(Enter| )$/.test(e.key) && !(document.activeElement && tela.contains(document.activeElement) && document.activeElement.tagName === 'BUTTON')) { e.preventDefault(); toca(); } };
  tela.querySelector('.zs-x').onclick = ev => { ev.stopPropagation(); B.sfx('tap'); fecha(); }; tela.addEventListener('click', toca); document.addEventListener('keydown', tecla, true);
  anda(); foca(); return { toca, fecha, tela };
};

// ---------- estilo ----------
if (B.css) B.css(`
.dx-ese{text-align:left}.zs-c{background:rgba(255,255,255,.07);border-radius:14px;padding:12px 14px 14px;margin:0 0 10px}
.zs-c>small{display:block;font-size:13px;font-weight:700;opacity:.75}.zs-c>b{display:block;font:600 18px/1.25 var(--f-t);color:var(--sun);margin:2px 0 6px;text-wrap:balance}
.zs-c>p{margin:0 0 6px;font-size:15px;line-height:1.4;font-weight:600}.zs-d i{display:block;font-style:normal;font-size:13px;font-weight:700;opacity:.7}.zs-n{margin:6px 0 8px;font-size:14px;line-height:1.4;font-weight:600;opacity:.8}
.dz .zs-c .btn{max-width:none;margin-top:8px}.dz .zs-c .zs-sec{background:transparent;color:#fff;box-shadow:inset 0 0 0 2px #fff4}.dz .zs-c .zs-anda{font-size:15px;--tg:.05;padding-left:6px;padding-right:6px;white-space:nowrap;font-variant-numeric:tabular-nums}
.zs-selo{margin:14px 0 0;font-size:14px;font-weight:700;opacity:.85}
.zs-v{text-align:left}.zs-v p{display:flex;gap:10px;margin:0;padding:6px 0;border-bottom:1px solid var(--line);font-size:15px;line-height:1.38}.zs-v p b{flex:none;width:28px;font:600 16px/1.3 var(--f-t);color:var(--tx2)}.zs-v p span{flex:1;min-width:0}
.zs-t{width:100%;border-collapse:collapse;margin:12px 0 2px;font-size:14px;line-height:1.3;text-align:left}.zs-t th,.zs-t td{padding:5px 6px 5px 0;vertical-align:top;overflow-wrap:anywhere}.zs-t thead th{font:600 14px var(--f-t);opacity:.75}.zs-t tbody th{font-weight:700;opacity:.7;width:1%;white-space:nowrap;padding-right:12px}.zs-t tbody td{font-weight:700;width:50%;overflow-wrap:break-word;min-width:0}
.zs-top{padding:4px 6px 8px}.zs-top b{font:600 18px/1.25 var(--f-t)}.zs-top p{margin:6px 0 0;font-size:15px;line-height:1.45}
.zs-b{position:fixed;inset:0;z-index:400;background:#2a1a22;color:#fff;display:flex;flex-direction:column;align-items:center;animation:zs-ab .5s ease-out;user-select:none;-webkit-user-select:none;touch-action:manipulation;cursor:pointer}
@keyframes zs-ab{from{opacity:0}}.zs-b.zs-sai{opacity:0;transition:opacity .3s}
.zs-ar{position:relative;flex:1 1 46%;min-height:150px;width:100%;overflow:hidden}.zs-ar>svg,.zs-fx{position:absolute;inset:0;width:100%;height:100%;display:block}.zs-fx{height:200%;pointer-events:none;animation:zs-cai 13s linear infinite}.zs-fx svg{width:100%;height:100%;display:block}@keyframes zs-cai{from{transform:translateY(-50%)}to{transform:none}}
.zs-r{transform-origin:50% 88%;animation:zs-rs 2.8s ease-in-out infinite alternate}.zs-r1{animation-delay:-1.3s}@keyframes zs-rs{to{transform:scaleY(1.012)}}
.zs-x{position:absolute;top:calc(8px + env(safe-area-inset-top));right:10px;min-width:64px;min-height:44px;border:0;border-radius:22px;background:#2a1a22b8;color:#fff;font:600 15px var(--f-t);cursor:pointer}
.zs-f{flex:0 1 auto;width:100%;max-width:460px;height:36vh;overflow:hidden;padding:12px 14px 4px;display:flex;flex-direction:column;justify-content:flex-end;gap:7px}
.zs-f p{margin:0;max-width:82%;padding:9px 13px;border-radius:17px;font-size:16px;line-height:1.35;font-weight:700;color:#22202b;animation:zs-ab .25s ease-out;flex:none}.zs-f p:not(:last-child){opacity:.62}
.zs-f .zs-q0{align-self:flex-start;background:#ffe3a3;border-bottom-left-radius:5px}.zs-f .zs-q1{align-self:flex-end;background:#fff;border-bottom-right-radius:5px}.zs-f .zs-q2{align-self:center;max-width:94%;background:none;color:#fff;text-align:center;font-weight:600}
.zs-so{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.zs-o{width:100%;max-width:460px;display:flex;gap:8px;padding:8px 14px calc(14px + env(safe-area-inset-bottom))}.zs-o .btn{flex:1;min-width:0;min-height:50px;padding:10px 6px}.zs-o .btn:not(.primary){background:#f5f4f0;color:#1e1b2e}.zs-b button:focus-visible{outline:3px solid #ffc83d;outline-offset:2px}
@media(orientation:landscape) and (max-height:500px){.zs-b{display:grid;grid-template:minmax(0,1fr) auto/1fr 1fr;justify-items:center}.zs-ar{grid-row:1/3;height:100%}.zs-f{height:100%}}
.zs-calmo,.zs-calmo *{animation:none!important}
@media (prefers-reduced-motion:reduce){.zs-b,.zs-b *{animation:none!important}}
`);
})();
