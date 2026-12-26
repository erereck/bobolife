/* BoboLife — televisão (tw_): o aparelho ligado. A partida de "O Último Centavo", a gravação do seu programa, a entrada no menu e o convite.
   CARREGAR DEPOIS de televisao_arte.js e ANTES de ese.js. As regras moram em televisao.js; aqui só se mostra e se toca.
   Sem tela de verdade (robô de teste, simulação), as mesmas entradas resolvem tudo em texto: TW.auto e TW.autoShow. */
'use strict';
(function () {
const B = window.B, TW = B.sys && B.sys.televisao, A = TW && TW.arte; if (!A) return;
const X = TW.X, esc = s => B.esc(String(s == null ? '' : s));
const calmo = () => { try { return !!window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
const temTela = TW.temTela = () => { try { return !(B.sys.modos && B.sys.modos.vivendo) && typeof document !== 'undefined' && !!document.body && !!document.body.children && document.body.children.length > 0 && typeof document.body.appendChild === 'function' && !!document.createElement('div').querySelector; } catch (e) { return false; } };
const som = (l, v = 0.04, d = 0.12, t = 'triangle') => { try { l.forEach((f, i) => B.som.tone(f, d, t, v, i * 0.09)); } catch (e) { } };
const val = v => B.fmt(v);

// ---------- o aparelho ----------
let aberto = null; TW.aberta = () => !!aberto;
const liga = (nome, aoFechar) => {
  if (aberto) aberto.fecha(1);
  const quieto = calmo(), tela = document.createElement('div'), outros = [...document.body.children].filter(e => !e.inert && !/^(SCRIPT|STYLE|LINK)$/.test(e.tagName)), foco = document.activeElement;
  tela.className = 'tw-tela' + (quieto ? ' tw-calmo' : ''); tela.tabIndex = -1; tela.setAttribute('role', 'dialog'); tela.setAttribute('aria-modal', 'true'); tela.setAttribute('aria-label', nome);
  tela.innerHTML = '<div class="tw-col"><div class="tw-tv"><div class="tw-vidro"><div class="tw-cena"></div><span class="tw-vivo" aria-hidden="true">AO VIVO</span><div class="tw-leg" aria-live="polite"></div></div><div class="tw-pe"><span class="tw-marca" aria-hidden="true">BOBO TV</span><i aria-hidden="true"></i><i aria-hidden="true"></i><button class="tw-off" aria-label="Desligar a televisão"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M12 3v8M6.4 6.6a8 8 0 1 0 11.2 0"/></svg></button></div></div><div class="tw-corpo"></div></div>';
  document.body.appendChild(tela); outros.forEach(e => { e.inert = true; });
  const $ = q => tela.querySelector(q), rel = []; let morto = false, sair = null, tranca = 0;
  const T = {
    tela, $, quieto,
    vivo: () => !morto,
    depois: (f, ms) => { rel.push(setTimeout(() => { if (!morto) f(); }, quieto ? Math.min(ms, 80) : ms)); },
    cena: s => { $('.tw-cena').innerHTML = s; },
    selo: t => { const e = $('.tw-vivo'); e.textContent = t; e.hidden = !t; },
    leg: (quem, t, cc) => { $('.tw-leg').innerHTML = (t ? `<p>${quem ? `<b>${esc(quem)}:</b> ` : ''}${esc(t)}</p>` : '') + (cc ? `<span class="tw-cc">${esc(cc)}</span>` : ''); },
    corpo: (h, mudo) => { const c = $('.tw-corpo'); c.innerHTML = h; tela.scrollTop = 0; if (!mudo) T.foca(); T.cabe(); return c; },
    cabe: () => { const passa = () => tela.scrollHeight > tela.clientHeight + 6; tela.classList.remove('tw-baixo', 'tw-curto'); if (passa()) tela.classList.add('tw-baixo'); if (passa() && tela.querySelector('.tw-op')) tela.classList.add('tw-curto'); },
    foca: () => { try { tela.focus({ preventScroll: true }); } catch (e) { } },
    toca: (q, f) => { [...tela.querySelectorAll('.tw-corpo ' + q)].forEach(b => { b.onclick = () => { if (tranca) return; f(b, b.dataset.i == null ? b.dataset.k : +b.dataset.i); }; }); },
    tranca: v => { tranca = v; },
    aoSair: f => { sair = f; },
    fecha: ja => { if (morto || (!ja && tranca)) return; if (!ja && sair && sair() === false) return; /* carimbo no ar: o desligar espera */ morto = true; aberto = null; rel.forEach(clearTimeout); document.removeEventListener('keydown', tecla, true); outros.forEach(e => { e.inert = false; }); tela.remove(); if (aoFechar) aoFechar(); try { B.ui.render(); B.ui.refresh(); const f = foco && foco.isConnected ? foco : document.querySelector('#sheetBody button'); if (f) f.focus({ preventScroll: true }); } catch (e) { } }
  };
  // Tab dá a volta dentro do aparelho: é a reserva de quem não tem inert
  const tecla = e => {
    if (e.key === 'Escape') { e.preventDefault(); T.fecha(); }
    if (e.key === 'Tab') { const l = [...tela.querySelectorAll('button,input')].filter(b => !b.disabled && b.offsetParent), a = document.activeElement, i = l.indexOf(a); if (l.length && (i < 0 || (e.shiftKey ? i === 0 : i === l.length - 1))) { e.preventDefault(); l[e.shiftKey ? l.length - 1 : 0].focus(); } }
    e.stopPropagation();
  };
  $('.tw-off').onclick = () => { B.sfx('tap'); T.fecha(); }; document.addEventListener('keydown', tecla, true);
  if (!quieto) { tela.classList.add('tw-liga'); T.depois(() => tela.classList.remove('tw-liga'), 520); }
  aberto = T; T.foca(); return T;
};
const bt = (t, k, c = '') => `<button class="tw-b ${c}" data-k="${k}">${t}</button>`;

// ======================================================================
// O ÚLTIMO CENTAVO
// ======================================================================
const LETRA = ['A', 'B', 'C', 'D'];
TW.joga = G => {
  const p = TW.pode(G); if (!p.ok) return null;
  const T = liga('O Último Centavo'), fam = TW.famoso(G), h = TW.rosto(G.year), hx = TW.ctx(G); let S = null, humor = 'serio', eu = 'neutro', esc0 = null, som1 = 0;
  const cena = (o = {}) => T.cena(A.guiche(Object.assign({ n: S ? S.n : 0, host: h, me: G.me, hm: humor, mm: eu, k: G.me.first, led: S && S.n < 8 ? 'SENHA ' + String(S.n + 1).padStart(3, '0') : 'BOA NOITE' }, o)));
  const fala = (t, cc) => { const so = /^“[^”]*”$/.test(t); T.leg(t.includes(h.first) || (!so && /“/.test(t) && /^“|^(Ela|Ele|Na volta)/.test(t)) ? '' : h.first, so ? t.slice(1, -1) : t, cc); };

  // 1. a carta (ou a causa, ou a moeda)
  const entra = () => {
    T.cena(A.vinheta()); T.selo('AO VIVO'); som([392, 523, 659, 523], 0.035);
    if (p.rev || p.her) { T.leg('', 'Voltamos com “O Último Centavo”.', '[MÚSICA DE ABERTURA]'); T.corpo(`<p class="tw-tx">A moeda ainda está no seu bolso. Vale uma revanche, a única.</p><div class="tw-moedona" aria-hidden="true"><svg viewBox="-24 -24 48 48" width="92" height="92">${A.moeda(0, 0, 20, 1)}</svg></div><div class="tw-pes">${bt('Pôr a moeda no balcão', 'vai', 'tw-ouro')}</div>`); T.toca('.tw-b', () => { B.sfx('coin'); if (fam) causa(); else comeca({}); }); return; }
    if (fam) return causa();
    const C = TW.cartas(G); T.leg('', `Hoje, no guichê: ${G.me.first} ${G.me.last || ''}.`, '[MÚSICA DE ABERTURA]');
    T.corpo(`<p class="tw-tx">Chamaram a sua carta. O que você tinha escrito?</p><div class="tw-lista">${C.map((c, i) => `<button class="tw-l tw-carta" data-i="${i}"><b>${esc(c[2])}</b></button>`).join('')}</div>`);
    T.toca('.tw-l', (b, i) => { B.sfx('tap'); esc0 = C[i][3](hx); comeca({ carta: C[i][0] }); });
  };
  const causa = () => { const L = TW.causas(G); T.leg(h.first, TW.novo('f0', X.FAMA0)(hx)); T.corpo(`<p class="tw-tx">Se você ganhar, o dinheiro vai para onde?</p><div class="tw-lista">${L.map((c, i) => `<button class="tw-l" data-i="${i}"><span aria-hidden="true">${c.icon}</span><b>${esc(c.n)}</b></button>`).join('')}</div>`); T.toca('.tw-l', (b, i) => { B.sfx('tap'); esc0 = L[i].fala; comeca({ causa: L[i].k }); });
  };
  const comeca = o => { // 2. o apresentador
    S = TW.comeca(G, o); if (!S) return T.fecha(1);
    T.aoSair(() => { if (!S || S.acabou) return true; pergunta0(); return false; });
    const ab = TW.abertura(S), rev = S.rev; humor = rev ? 'bravo' : 'triste'; cena({ moeda: !!rev }); fala(ab[0], rev ? '[SILÊNCIO]' : '[APLAUSOS]');
    const extra = [esc0, ab[1]].filter(Boolean);
    T.corpo(`${extra.map(t => `<p class="tw-tx tw-dele">${esc(t)}</p>`).join('')}${rev ? '' : `<p class="tw-mini">${esc(X.REGRA(hx))} Você tem três ajudas.</p>`}<div class="tw-pes">${bt('Sentar na banqueta', 'vai', 'tw-ouro')}</div>`);
    T.toca('.tw-b', () => { B.sfx('tap'); senha(); });
  };
  // desligar no meio: vira "parar" com o que já é seu
  let volta = null; const pergunta0 = () => {
    const v = TW.val(S, S.n), c = T.$('.tw-corpo'); if (T.$('.tw-sair')) { volta && volta(); return; } const velho = [...c.childNodes]; volta = () => { c.innerHTML = ''; velho.forEach(n => c.appendChild(n)); T.cabe(); volta = null; };
    c.innerHTML = ''; c.insertAdjacentHTML('beforeend', `<div class="tw-sair"><p class="tw-tx">${v ? `Se desligar agora, você para aqui e leva ${esc(val(v))}.` : 'Se desligar agora, você sai antes da primeira resposta. Fica para outro ano.'}</p><div class="tw-pes">${bt('Continuar no programa', 'fica', 'tw-ouro')}${bt(v ? 'Parar e desligar' : 'Ir embora', 'sai')}</div></div>`);
    T.toca('.tw-sair .tw-b', (b, k) => { B.sfx('tap'); if (k === 'fica') return volta(); S.acabou = 1; if (v) TW.para(S); else TW.foiEmbora(G); T.fecha(1); });
  };

  // 3. a senha da vez
  const senha = (dito) => {
    const q = S.at, v = TW.val(S, S.n); humor = S.n >= 5 ? 'medo' : S.n >= 3 ? 'triste' : 'serio'; eu = S.n >= 5 ? 'medo' : 'neutro';
    if (S.n === 7 && q.vida && !S.abriu) { // a oitava avisa antes
      cena({ led: 'SENHA 008', hm: 'neutro' }); fala(TW.oitava(Object.assign({}, hx, { quem: q.vida })), '[TAMBOR, BEM BAIXINHO]'); som([196, 185, 175], 0.04, 0.3);
      T.corpo(`<div class="tw-ficha tw-fechada"><i>SENHA 008 · VALE ${esc(val(S.E[7]))}</i><b>Assunto: a sua vida</b></div><div class="tw-pes">${bt(X.OITO_OK[0], 'abre', 'tw-ouro')}${bt(esc(X.OITO_OK[1](val(v))), 'para')}</div>`);
      T.toca('.tw-b', (b, k) => { B.sfx('tap'); if (k === 'para') return acaba(TW.para(S)); S.abriu = 1; senha(q.mesma ? '' : 'Está aberta. Sem pressa. Com um pouco de pressa.'); }); return;
    }
    cena(); fala(dito || (q.mesma ? 'Só por curiosidade. É a mesma pergunta.' : TW.senha(S)));
    let sel = -1, pc = null;
    const pinta = () => {
      const v = TW.val(S, S.n), q = S.at;
      T.corpo(`<div class="tw-ficha"><i>SENHA ${String(S.n + 1).padStart(3, '0')} · VALE ${esc(val(S.E[S.n]))}</i><b>${esc(q.q)}</b></div>
<div class="tw-ops">${q.a.map((a, i) => `<button class="tw-op${sel === i ? ' tw-sel' : ''}" data-i="${i}" aria-pressed="${sel === i}">${pc ? `<u style="--p:${pc.pc[i]}%"></u>` : ''}<span>${LETRA[i]}</span><b>${esc(a)}</b>${S.lig && S.lig.n === S.n && S.lig.i === i && q.dica === i ? '<em aria-label="palpite do telefone">📞</em>' : ''}${pc ? `<em>${pc.pc[i]}%</em>` : ''}</button>`).join('')}</div>${pc ? `<p class="tw-quinta">E ${pc.x}% ${esc(pc.xt)}</p>` : ''}
${sel >= 0 ? `<div class="tw-pes">${bt('Pode carimbar', 'ok', 'tw-ouro')}</div>` : `<div class="tw-aj"${S.aj.liga || S.aj.plat || S.aj.ad ? '' : ' hidden'}>${[['liga', '📞', 'Ligar'], ['plat', '🙋', 'Plateia'], ['ad', '🧃', 'Comercial']].map(z => `<button class="tw-a" data-k="${z[0]}"${S.aj[z[0]] ? '' : ' disabled'}><span aria-hidden="true">${z[1]}</span>${z[2]}</button>`).join('')}</div>${v && !q.vida ? `<div class="tw-pes">${bt(`Parar e levar ${esc(val(v))}`, 'para', 'tw-leve')}</div>` : ''}`}`, 1);
      T.toca('.tw-op', (b, i) => { if (sel === i) return carimba(i); const era = sel; sel = i; B.sfx('tap'); pinta(); if (S.n >= 3) { if (era < 0 || Math.random() < 0.5) { cena({ hm: 'neutro' }); fala(TW.duvida(S), TW.novo('cd', X.CC_DUV)); } } const o = T.$(`.tw-op[data-i="${i}"]`); if (o) try { o.focus({ preventScroll: true }); } catch (e) { } });
      T.toca('.tw-pes .tw-b', (b, k) => { if (k === 'ok') return carimba(sel); B.sfx('tap'); para(); });
      T.toca('.tw-a', (b, k) => { B.sfx('tap'); ({ liga: telefone, plat: plateia, ad: comercial })[k](); });
    };
    const para = () => acaba(TW.para(S));
    const plateia = () => { pc = TW.plateia(S); cena({ hm: 'neutro' }); fala(pc.fala, '[OITOCENTOS BOTÕES]'); pinta(); };
    const telefone = () => {
      const L = TW.agenda(G, S); fala('Uma ligação só. É interurbano. Tudo é interurbano.', '[TOM DE DISCAR]');
      T.corpo(`<p class="tw-tx">Ligar para quem?</p><div class="tw-lista">${L.map((z, i) => `<button class="tw-l tw-g" data-i="${i}"${z.dis ? ' disabled' : ''}><span class="tw-av" aria-hidden="true">${B.avatar(z.p)}</span><b>${esc(z.nome)}<small>${z.dis ? esc(X.LIGA_NAO) : 'Entende de ' + esc(z.sabe)}</small></b></button>`).join('')}</div><div class="tw-pes">${bt('Desistir de ligar', 'x', 'tw-leve')}</div>`);
      T.toca('.tw-l', (b, i) => { B.sfx('tap'); som([440, 440], 0.03, 0.3, 'sine'); const r = TW.liga(S, L[i].p.id); T.leg(L[i].p.id === 'twz' ? 'Voz de senhor' : L[i].nome, '', '[CHAMANDO…]'); pinta(); T.tranca(1); T.depois(() => { T.tranca(0); T.leg('', `${r.nome}: ${r.fala}`, '[LIGAÇÃO CAIU]'); }, 900); });
      T.toca('.tw-pes .tw-b', () => { B.sfx('tap'); fala(TW.senha(S)); pinta(); });
    };
    const comercial = () => {
      const r = TW.comercial(S), ad = r.ad; T.cena(A.anuncio(ad)); T.selo('COMERCIAL'); T.leg('', ad[2], '[JINGLE]'); som([523, 659, 784, 659, 1047], 0.03, 0.1, 'square');
      T.corpo(`<div class="tw-ad" style="--a:${ad[4]};--b:${ad[5]}"><b>${esc(ad[1])}</b><span>${esc(ad[2])}</span><small>${esc(ad[3])}</small></div><div class="tw-pes">${bt('Voltar do intervalo', 'v', 'tw-ouro')}</div>`);
      T.toca('.tw-b', () => { B.sfx('tap'); T.selo('AO VIVO'); senha(r.volta); });
    };
    const carimba = i => {
      if (i < 0) return; T.tranca(1); const q = S.at, tenso = S.n >= 3; T.tela.classList.add('tw-tenso'); [...T.tela.querySelectorAll('.tw-op')].forEach((b, j) => { if (j !== i) b.classList.add('tw-apaga'); });
      if (tenso) { cena({ hm: 'medo', mm: 'medo' }); T.leg('', '', '[CARIMBO NO AR]'); som([130, 123], 0.06, 0.35, 'sine'); }
      T.depois(() => {
        T.tela.classList.remove('tw-tenso'); T.tranca(0); const r = TW.responde(S, i); if (r.fim) S.acabou = 1; /* a conta já fechou: desligar aqui não paga de novo */ if (r.ok) { B.sfx('good'); som([523 + 60 * S.n, 784 + 60 * S.n], 0.03); } else { B.sfx('bad'); }
        humor = r.ok ? (S.n >= 5 ? 'chora' : 'triste') : 'feliz'; eu = r.ok ? 'riso' : 'triste'; cena({ led: r.ok ? 'CERTO' : 'ERRADO', hm: humor, mm: eu });
        fala(r.fala, r.cc);
        const bs = [...T.tela.querySelectorAll('.tw-op')]; bs.forEach((b, j) => { b.classList.remove('tw-apaga', 'tw-sel'); b.disabled = true; if (j === q.c) b.classList.add('tw-certo'); else if (j === i) b.classList.add('tw-errado'); else b.classList.add('tw-apaga'); });
        const b0 = bs[r.ok ? q.c : i]; if (b0) { b0.querySelectorAll('em').forEach(e => e.remove()); b0.insertAdjacentHTML('beforeend', `<strong class="tw-carimbo">${r.ok ? 'CONFERE' : 'NÃO'}</strong>`); }
        const c = T.$('.tw-corpo'), pe = c.querySelector('.tw-pes'); if (c.querySelector('.tw-aj')) c.querySelector('.tw-aj').remove();
        const novoPe = `<p class="tw-mao">${r.fim ? (r.ok ? '' : 'Na mão: um centavo') : `Na mão: <b>${esc(val(TW.val(S, S.n)))}</b>`}</p>${bt(r.fim ? (r.ok ? 'Receber' : 'Ouvir o resto') : S.n === 7 ? 'A última senha' : 'Próxima senha', 'vai', 'tw-ouro')}`;
        if (pe) pe.innerHTML = novoPe; else c.insertAdjacentHTML('beforeend', `<div class="tw-pes">${novoPe}</div>`); T.cabe(); T.foca(); bs[q.c].scrollIntoView({ block: 'nearest' });
        T.toca('.tw-pes .tw-b', () => { B.sfx('tap'); if (r.fim) acaba(r); else senha(); });
      }, tenso ? 1050 : 380);
    };
    pinta(); T.foca();
  };

  // 4. o recibo
  const acaba = r => {
    S.acabou = 1; const g = r.fim === 'g', pa = r.fim === 'p'; humor = g ? 'chora' : pa ? 'bravo' : 'feliz'; eu = g ? 'riso' : pa ? 'feliz' : 'triste';
    cena({ fim: r.fim, led: g ? 'FECHADO' : pa ? 'PAGO' : '0,01', hm: humor, mm: eu, moeda: !pa, n: g ? 0 : pa ? 0 : S.n });
    fala(g ? 'Pode levar. Leva logo.' : pa ? 'Próximo.' : 'Boa noite. Cuidado com o degrau.', g ? '[PLATEIA EM PÉ, MENOS UM SENHOR]' : pa ? '[APLAUSOS]' : '[PALMAS DE CONSOLO]'); if (g) { B.sfx('ach'); try { B.confetti(); } catch (e) { } } else B.sfx('coin');
    const n = S.n; T.corpo(`<div class="tw-recibo"><i>BANCO DA GAVETA · RECIBO</i><dl><dt>Senhas certas</dt><dd>${n} de 8</dd><dt>${r.causa ? esc(r.causa[1](hx)) : S.teen && r.v ? 'Bolsa de estudo' : 'A pagar'}</dt><dd class="tw-tot">${r.v ? esc(val(r.v)) : 'um centavo'}</dd></dl>${r.linhas.map(t => `<p>${esc(t)}</p>`).join('')}</div><div class="tw-pes">${bt('Voltar para casa', 'x', 'tw-ouro')}</div>`);
    T.toca('.tw-b', () => { B.sfx('tap'); T.fecha(1); });
  };
  entra(); return T;
};

// ======================================================================
// O SEU PROGRAMA
// ======================================================================
TW.estreia = G => {
  const T = liga('O seu programa de entrevistas'), N = TW.nomesShow(G), o = { n: N[0], so: 0, h: 1 }; T.selo('ENSAIO');
  const cena = () => T.cena(A.estudio({ s: o, me: G.me, mm: 'feliz' })); T.leg('', TW.novo('cv', X.CONVITE)({}), '');
  const op = (l, k) => l.map((z, i) => `<button class="tw-l tw-p" data-g="${k}" data-i="${i}" aria-pressed="${o[k] === i}"><b>${esc(z[0])}<small>${esc(z[1])}</small></b></button>`).join('');
  T.corpo(`<h3 class="tw-h">Nome</h3><div class="tw-nomes">${N.map((n, i) => `<button class="tw-n" data-i="${i}" aria-pressed="${i === 0}">${esc(n)}</button>`).join('')}</div><label class="tw-campo"><span>Ou escreva outro</span><input maxlength="26" autocomplete="off" enterkeyhint="done"></label><h3 class="tw-h">Sofá</h3><div class="tw-tres">${op(X.SOFA, 'so')}</div><h3 class="tw-h">Horário</h3><div class="tw-tres">${op(X.HORA, 'h')}</div><div class="tw-pes tw-gruda">${bt('Estrear', 'vai', 'tw-ouro')}</div>`);
  const marca = (q, b) => T.tela.querySelectorAll(q).forEach(e => e.setAttribute('aria-pressed', String(e === b))), inp = T.$('.tw-campo input');
  T.toca('.tw-n', (b, i) => { B.sfx('tap'); o.n = N[i]; inp.value = ''; marca('.tw-n', b); cena(); });
  T.toca('.tw-p', (b, i) => { B.sfx('tap'); o[b.dataset.g] = i; marca(`.tw-p[data-g="${b.dataset.g}"]`, b); cena(); });
  inp.oninput = () => { const v = TW.limpa(inp.value); o.n = v || N[0]; marca('.tw-n', v ? null : T.$('.tw-n')); cena(); };
  T.toca('.tw-pes .tw-b', () => { B.sfx('good'); TW.cria(G, o); T.aoSair(null); grava(G, T); });
  cena(); return T;
};
const CARA = { e: 'neutro', b: ['feliz', 'riso', 'galante'], m: ['bravo', 'serio', 'mau'] };
const grava = TW.grava = (G, T) => {
  const s = TW.st(G).s; if (!T) T = liga(s.n); T.selo('BASTIDORES'); const L = TW.opcoes(G); let E = null;
  const cena = (o = {}) => T.cena(A.estudio(Object.assign({ s, me: G.me, mm: 'feliz' }, E ? { g: E.g } : {}, o)));
  cena(); T.leg('', `“${s.n}”, ${X.HORA[s.h][2]}. ${s.ed ? `Edição ${s.ed + 1}.` : 'Primeira edição.'} Quem senta no sofá?`, '[A BANDA AFINA]');
  T.corpo(`<div class="tw-lista">${L.map((g, i) => `<button class="tw-l tw-g" data-i="${i}"><span class="tw-av" aria-hidden="true">${g.tipo === 'planta' ? '🪴' : g.tipo === 'melhores' ? '📼' : g.p.av || g.p.species ? B.avatar(g.p) : avDe(g.p)}</span><b>${esc(g.rot[0])}<small>${esc(g.rot[1])}</small></b></button>`).join('')}</div>`);
  T.toca('.tw-l', (b, i) => { B.sfx('tap'); const g = L[i]; if (!g.p.av && !g.p.species) g.p.av = avPara(g.p); E = TW.edicao(G, g); entrada(); });
  const entrada = () => {
    T.selo('AO VIVO'); T.aoSair(() => { if (E.fim) return true; termina(); return false; }); cena({ gm: 'feliz', gb: 'acena' }); T.leg('', E.ent, E.cc0); som([392, 494, 587, 784], 0.03);
    if (!E.T) { T.corpo(`<div class="tw-pes">${bt('Rodar a fita', 'v', 'tw-ouro')}</div>`); return T.toca('.tw-b', () => { B.sfx('tap'); termina(); }); }
    perguntas('Uma pergunta para começar:');
  };
  const humor = E1 => (E1.bom ? CARA.b : CARA.m)[E1.feitas.length % 3];
  const perguntas = t => {
    const l = E.perg.filter(q => !E.feitas.includes(q.i));
    T.corpo(`<p class="tw-tx">${esc(t)}</p><div class="tw-lista">${l.map(q => `<button class="tw-l tw-q" data-i="${q.i}"><span aria-hidden="true">${X.TOM[q.i][1]}</span><b><small>${esc(X.TOM[q.i][0])}</small>${esc(q.q)}</b></button>`).join('')}</div>`);
    T.toca('.tw-l', (b, i) => {
      B.sfx('tap'); const q = E.perg.find(z => z.i === i), r = TW.pergunta(E, i); cena({ gm: 'serio', mm: i === 2 ? 'mau' : 'feliz', mb: i === 2 ? 'queixo' : '' }); T.leg('Você', q.q.replace(/^“|”$/g, ''), ''); T.corpo('', 1); T.tranca(1);
      T.depois(() => { T.tranca(0); cena({ gm: humor(E), gb: E.feitas.length > 1 ? 'solto' : '' }); T.leg('', r.fala, r.cc); som(E.bom ? [523, 587] : [220, 208], 0.03); if (E.feitas.length < 2) perguntas('E agora?'); else { T.corpo(`<div class="tw-pes">${bt('Agradecer a presença', 'v', 'tw-ouro')}</div>`); T.toca('.tw-b', () => { B.sfx('tap'); devolve(); }); } }, 750);
    });
  };
  const devolve = () => {
    const v = TW.volta(E); cena({ gm: 'neutro', gb: 'uma' }); T.leg('', /^“/.test(v.q) ? `Mas ${E.g.tipo === 'professora' ? 'a professora' : E.x.n} ainda não tinha terminado. ${v.q}` : v.q, '[SILÊNCIO]');
    T.corpo(`<p class="tw-tx">Você responde:</p><div class="tw-lista">${v.r.map((r, i) => `<button class="tw-l" data-i="${i}"><b>${esc(r)}</b></button>`).join('')}</div>`);
    T.toca('.tw-l', (b, i) => {
      B.sfx('tap'); const r = TW.devolve(E, i), some = E.g.tipo === 'vida'; cena({ gm: 'riso', mm: 'riso' }); T.leg('', r.fala, some ? '[A LUZ PISCA]' : r.cc); if (some) { T.tela.classList.add('tw-pisca'); T.depois(() => { T.tela.classList.remove('tw-pisca'); cena({ vazio: 1, mm: 'medo' }); }, 1300); }
      T.corpo(`<div class="tw-pes">${bt('Boa noite, e até o ano que vem', 'v', 'tw-ouro')}</div>`); T.toca('.tw-b', () => { B.sfx('tap'); termina(); });
    });
  };
  const termina = () => {
    if (E.fim) return; const r = TW.encerra(E); E.fim = 1; T.selo('NO DIA SEGUINTE'); T.cena(A.medidor(s.l, r.txt)); T.leg('', r.man, ''); som(r.pts >= 9 ? [523, 659, 784, 1047] : [330, 294], 0.04); if (r.pts >= 14) try { B.confetti(); } catch (e) { }
    T.corpo(`<div class="tw-recibo tw-nota"><dl><dt>Convidado</dt><dd>${esc(E.g.rot[0])}</dd><dt>Audiência</dt><dd class="tw-tot">${esc(r.txt)}</dd>${r.pago ? `<dt>Cachê</dt><dd>${esc(val(r.pago))}</dd>` : ''}</dl>${r.corte ? `<p>${esc(r.corte)}</p><p><b>“${esc(s.n)}” saiu do ar.</b> As reprises passam de madrugada.</p>` : ''}</div><div class="tw-pes">${bt(r.corte ? 'Levar a caneca' : 'Apagar as luzes', 'x', 'tw-ouro')}</div>`);
    T.toca('.tw-b', () => { B.sfx('tap'); T.fecha(1); });
  };
  return T;
};
const hz = s => { let h = 7; for (const ch of String(s)) h = (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0; return h; };
const avPara = p => { const h = hz(p.first + p.id); return { skin: h % 6, hair: (h >> 3) % 3, style: (h >> 6) % 5, eye: (h >> 9) % 3, acc: 0 }; };
const avDe = p => B.avatar(Object.assign({}, p, { av: avPara(p) }));

// ======================================================================
// NO MENU: uma linha só, em Passatempos
// ======================================================================
const linhaQ = r => `${r.y} · ${r.r === 'g' ? 'zerou' : r.r === 'p' ? 'parou' : 'errou'} · ${r.v ? val(r.v) : 'um centavo'}`;
const view = TW.view = () => {
  const G = B.G, w = G.tw || {}; if (w.em && !aberto) { TW.acerta(G); if (B.save) B.save(); }
  const l = w.q || [], p = TW.pode(G), sh = w.s, ps = TW.podeShow(G), fam = TW.famoso(G), it = [], h = TW.quem(G.year);
  it.push({ icon: '🪙', t: 'O Último Centavo', s: p.ok ? (p.rev ? 'Você ainda tem a moeda. Vale uma revanche' : p.her ? `Você herdou a moeda ${/^(a|o) /.test(w.mo.d) ? 'd' + w.mo.d : 'de ' + w.mo.d}. Vale uma revanche` : fam ? 'Perguntas valendo dinheiro para uma causa' : 'Oito perguntas. O prêmio dobra a cada uma') : p.why, dis: !p.ok, hot: !!(p.ok && (p.rev || p.her)), go: true, fn: () => (temTela() ? TW.joga(G) : B.ui.act(() => TW.auto(G, fam ? { causa: TW.causas(G)[0].k } : {}))) });
  if (idade(G) >= 18 || sh) it.push({ icon: '🛋️', t: sh ? `“${sh.n}”` : 'O seu programa de entrevistas', s: ps.ok ? (ps.cria ? 'A Bobo TV ofereceu um horário' : 'A edição deste ano ainda não tem convidado') : ps.why, dis: !ps.ok, go: true, fn: () => { const ps = TW.podeShow(G); if (!ps.ok) return; if (!temTela()) return B.ui.act(() => { if (ps.cria) TW.cria(G, { n: TW.nomesShow(G)[0], so: hz(G.me.first) % 3, h: 1 }); return TW.autoShow(G); }); return ps.cria ? TW.estreia(G) : grava(G); } });
  if (l.length) { it.push({ h: 'No livro-caixa' }); l.forEach(r => it.push({ html: `<div class="tw-livro"><i>${esc(linhaQ(r))}</i>${r.q ? `<b>${esc(r.q)}</b>` : `<b>Oito senhas certas</b>`}<p>${r.r === 'e' ? `Você disse “${esc(r.a)}”. Era “${esc(r.c)}”.` : r.r === 'p' && r.c ? `Você não respondeu. Era “${esc(r.c)}”.` : `${esc(h.n)} ainda não superou.`}</p></div>` })); }
  if (sh && sh.l.length) { it.push({ h: 'Já sentaram no sofá' }); it.push({ html: `<div class="tw-grade">${sh.l.slice().reverse().slice(0, 8).map(q => `<div><span>${q[0]}</span><b>${esc(B.cap(q[1]))}</b><em>${esc(String(q[2]).replace('.', ','))}</em></div>`).join('')}</div>` }); if (!sh.off) it.push({ icon: '💡', t: 'Encerrar o programa', s: 'Apagar a luz e levar a caneca', fn: async () => { if (await B.ui.confirm(`Encerrar o “${esc(sh.n)}”?`, 'Não tem volta. Só reprise.', 'Apagar a luz', 'Deixar acesa', '💡')) B.ui.act(() => ({ t: TW.encerrar(G), icon: '💡' })); } }); }
  return { title: 'Televisão', items: it };
};
const idade = G => G.me.age;
B.addMenu('acts', { id: 'tw_menu', order: 58, min: 13, grupo: 'passa', cond: G => !G.prison, item: G => {
  const w = G.tw || {}, s = w.s, l = w.q || [], p = TW.pode(G), ps = TW.podeShow(G);
  return { icon: '📺', t: 'Televisão', s: s && !s.off ? `“${s.n}”${ps.ok ? ', falta gravar' : ''}` : ps.ok && ps.cria ? 'Querem um programa seu' : p.ok && (p.rev || p.her) ? 'Uma moeda vale uma revanche' : l.length ? 'O Último Centavo' : 'Um programa de perguntas valendo dinheiro', busca: 'tv televisao programa perguntas quiz ultimo centavo premio auditorio entrevista sofa convidado talk show audiencia moeda', go: true, fn: () => B.ui.push(view) };
} });

// o convite, uma vez por vida
const DE = B.sys.descoberta;
if (DE && DE.add) DE.add({ id: 'tw', de: ['acts', 'tw_menu'], tela: /^Televisão$/, ja: G => !!(G.tw && (G.tw.q || G.tw.s)),
  ok: G => { if (!TW.pode(G).ok) return 0; const a = idade(G); if (TW.famoso(G)) return a >= 18 ? 3 : 1; return a < 13 ? 0 : a >= 58 ? 2 : (G.me.int || 0) >= 72 ? 3 : (G.me.int || 0) >= 55 ? 2 : 1; },
  t: [
    G => { if (TW.famoso(G)) return ''; const p = B.npcs(['mae', 'avo', 'tio']).find(q => !q.away && q.bond >= 25); return p && G.me.age < 60 ? `📺 ${DE.nome(p)} respondeu em voz alta uma pergunta de “O Último Centavo”. Você já tinha respondido, da cozinha. “Escreve para lá”, veio da sala.` : ''; },
    G => (TW.famoso(G) ? '' : `📺 “O Último Centavo” leu no ar o nome de quem mandou carta. Você não estava na lista. Você não mandou carta.`),
    G => (TW.famoso(G) || idade(G) < 58 ? '' : '📺 Você acertou sete seguidas de “O Último Centavo”, em voz alta, para uma sala vazia. Alguém deveria ver isso.'),
    G => (TW.famoso(G) && !G.royal && idade(G) >= 18 ? '📺 A Bobo TV ligou: tem um horário livre, um cenário e um sofá. Falta alguém que saiba perguntar.' : ''),
    G => (TW.famoso(G) ? '📺 “O Último Centavo” convidou você para jogar por uma causa. A carta veio sem selo, para você pagar na entrega.' : '')
  ] });

// ======================================================================
B.css(`
.tw-tela{position:fixed;inset:0;z-index:400;background:#14181b;background-image:radial-gradient(120% 60% at 50% 0,#29413a 0,#14181b 72%);color:#f6ecd4;overflow:auto;outline:0;overscroll-behavior:contain}
.tw-col{min-height:100%;max-width:500px;margin:0 auto;display:flex;flex-direction:column;padding:calc(8px + env(safe-area-inset-top)) 0 0}
.tw-tv{margin:0 8px;padding:8px 8px 0;border-radius:22px 22px 16px 16px;background:linear-gradient(#6b4a34,#452d1f);box-shadow:inset 0 1.5px 0 #96704f,0 10px 26px rgba(0,0,0,.45)}
.tw-vidro{position:relative;border-radius:15px;overflow:hidden;background:#07090b;box-shadow:0 0 0 2px #1d130c}
.tw-cena{position:relative;aspect-ratio:360/200;background:#07090b}.tw-svg{display:block;width:100%;height:100%}
.tw-cena::after{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(rgba(0,0,0,.09) 0 1px,transparent 1px 3px),radial-gradient(130% 100% at 30% 0,rgba(255,255,255,.12),transparent 45%)}
.tw-vivo{position:absolute;left:9px;top:9px;padding:3px 7px;border-radius:4px;background:#c8321f;color:#fff;font:700 11px/1.2 var(--f-b);letter-spacing:.06em}.tw-vivo[hidden]{display:none}
.tw-leg{min-height:92px;padding:9px 12px 10px;background:#07090b;display:flex;flex-direction:column;justify-content:center;gap:3px;text-align:center}
.tw-leg p{margin:0;font:600 16px/1.36 var(--f-b);color:#fff;text-wrap:pretty}.tw-leg b{color:#ffd98a;font-weight:800}.tw-cc{font:700 12.5px/1.3 var(--f-b);letter-spacing:.05em;color:#8fd8c4}
.tw-pe{display:flex;align-items:center;gap:8px;height:38px;padding:0 2px 0 8px}.tw-marca{flex:1;font:700 12px/1 var(--f-t);letter-spacing:.18em;color:#d9b48c}.tw-pe i{width:9px;height:9px;border-radius:50%;background:#2b1b11;box-shadow:inset 0 -1px 0 #96704f}
.tw-off::after{content:'';position:absolute;inset:-6px 0}.tw-off{position:relative;width:44px;height:38px;border:0;background:none;color:#ffb67a;display:grid;place-items:center;cursor:pointer}
.tw-corpo{flex:1;display:flex;flex-direction:column;gap:10px;padding:12px 14px calc(14px + env(safe-area-inset-bottom))}
.tw-tx{margin:2px 2px 0;font:500 17px/1.42 var(--f-b);text-wrap:pretty}.tw-dele{padding:10px 13px;border-left:3px solid #c9773f;background:rgba(255,255,255,.05);border-radius:0 10px 10px 0}.tw-mini{margin:0 2px;font-size:14.5px;line-height:1.4;color:rgba(246,236,212,.78)}
.tw-ficha{padding:9px 14px 12px;background:#f6ecd4;color:#2a2018;border-radius:4px;-webkit-mask:radial-gradient(circle 4px at 50% 0,transparent 98%,#000) -7px 0/14px 100%}
.tw-ficha i{display:block;margin:2px 0 5px;font:700 12.5px/1.3 'Courier New',monospace;letter-spacing:.04em;color:#8a4a22}.tw-ficha b{display:block;font:600 18.5px/1.28 var(--f-t);text-wrap:balance}.tw-fechada{text-align:center;padding:22px 14px 26px}
.tw-ops,.tw-lista{display:grid;gap:8px}
.tw-op,.tw-l,.tw-n,.tw-a,.tw-b{font-family:var(--f-b);color:#f6ecd4;cursor:pointer;border:1.5px solid rgba(255,182,122,.34);background:#1c2b27;border-radius:12px;-webkit-tap-highlight-color:transparent}
.tw-op{position:relative;overflow:hidden;display:flex;align-items:center;gap:11px;min-height:50px;padding:7px 12px 7px 8px;text-align:left}.tw-op span{flex:none;width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:#a65c28;color:#fff;font:700 15px/1 var(--f-t)}.tw-op b{flex:1;font:600 16.5px/1.25 var(--f-b);position:relative}.tw-op em{position:relative;font:700 14.5px/1 var(--f-b);color:#ffd98a}
.tw-op u{position:absolute;left:0;top:0;bottom:0;width:var(--p);background:rgba(143,216,196,.24);animation:twBarra .7s ease-out}.tw-op span{position:relative}
.tw-sel{background:#ffd98a;border-color:#ffd98a;color:#2a2018}.tw-sel em{color:#8a4a22}
.tw-apaga{opacity:.42}.tw-certo{scroll-margin-bottom:104px;background:#2f7d57;border-color:#8fe0b4;color:#fff;opacity:1}.tw-errado{background:#8a2f24;border-color:#ff9d86;color:#fff}.tw-op:disabled{cursor:default}
.tw-carimbo{flex:none;padding:3px 8px;border:2.5px solid currentColor;border-radius:5px;font:700 13px/1.1 var(--f-t);letter-spacing:.06em;transform:rotate(-8deg);animation:twCarimba .28s cubic-bezier(.2,1.6,.5,1);background:inherit}
.tw-quinta{margin:-2px 4px 0;font-size:14.5px;line-height:1.3;color:#8fd8c4;text-align:right}
.tw-aj[hidden]{display:none}.tw-aj{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.tw-a{min-height:46px;padding:5px 4px;font-size:14px;font-weight:700;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:1px 6px;background:none}.tw-a span{font-size:17px}.tw-a:disabled{opacity:.36;text-decoration:line-through;cursor:default}
.tw-pes{display:grid;gap:8px;margin-top:auto}.tw-b{min-height:50px;padding:9px 14px;font:600 16.5px/1.2 var(--f-t);text-align:center}.tw-ouro{background:#ffd98a;border-color:#ffd98a;color:#2a2018}.tw-leve{background:none;min-height:46px}
.tw-mao{margin:0;text-align:center;font-size:15.5px}.tw-mao b{color:#ffd98a;font:700 19px/1 var(--f-t)}
.tw-l{display:flex;align-items:center;gap:11px;min-height:52px;padding:9px 13px;text-align:left}.tw-l>span{flex:none;font-size:22px}.tw-l b{flex:1;font:600 16.5px/1.3 var(--f-b)}.tw-l small{display:block;font:500 14px/1.35 var(--f-b);opacity:.78}.tw-l:disabled{opacity:.45}
.tw-carta{background:#f6ecd4;border-color:#f6ecd4;color:#2a2018;border-radius:4px}.tw-carta b{font-style:italic}
.tw-av{width:46px;height:46px;border-radius:50%;overflow:hidden;background:#d8e6df;display:grid;place-items:center}.tw-av svg{width:46px;height:46px;display:block}
.tw-q{align-items:flex-start}.tw-q small{color:#ffd98a;opacity:1;font-weight:700}
.tw-moedona{display:grid;place-items:center;padding:12px}
.tw-ad{padding:18px 16px;border-radius:12px;background:var(--a);color:var(--b);text-align:center;display:grid;gap:5px}.tw-ad b{font:700 23px/1.15 var(--f-t)}.tw-ad span{font:600 17px/1.35 var(--f-b)}.tw-ad small{font-size:12.5px;line-height:1.35}
.tw-recibo{padding:14px 16px 18px;background:#f6ecd4;color:#2a2018;border-radius:4px;-webkit-mask:radial-gradient(circle 4px at 50% 100%,transparent 98%,#000) -7px 0/14px 100%}
.tw-recibo i{display:block;text-align:center;font:700 12.5px/1.3 'Courier New',monospace;color:#8a4a22;letter-spacing:.05em}.tw-recibo dl{margin:8px 0 4px;display:grid;grid-template-columns:1fr auto;gap:5px 12px;align-items:baseline;font-size:15.5px;line-height:1.3}.tw-recibo dt{color:#6b5138}.tw-recibo dd{margin:0;font-weight:700;text-align:right}.tw-recibo .tw-tot{font:700 21px/1.1 var(--f-t)}.tw-recibo p{margin:9px 0 0;padding-top:9px;border-top:1.5px dashed #cdb894;font:500 16px/1.42 var(--f-b);text-wrap:pretty}
.tw-h{margin:4px 2px -3px;font:600 15px/1.2 var(--f-t);color:#ffd98a}.tw-nomes{display:flex;flex-wrap:wrap;gap:8px}.tw-n{min-height:44px;padding:8px 13px;font-size:15.5px;font-weight:600}.tw-n[aria-pressed=true],.tw-p[aria-pressed=true]{background:#ffd98a;border-color:#ffd98a;color:#2a2018}
.tw-tres{display:grid;gap:7px}.tw-p{min-height:48px;padding:7px 13px}.tw-campo{display:grid;gap:4px;font-size:14px}.tw-campo input{min-height:46px;padding:8px 12px;border-radius:12px;border:1.5px solid rgba(255,182,122,.5);background:#0f1614;color:#f6ecd4;font:600 16.5px/1.2 var(--f-b)}
.tw-gruda{position:sticky;bottom:0;padding:8px 0;margin-bottom:-8px;background:linear-gradient(transparent,#14181b 12px)}
.tw-tela button:focus-visible,.tw-campo input:focus-visible{outline:3px solid #8fd8c4;outline-offset:2px}.tw-b:active,.tw-op:active,.tw-l:active{transform:scale(.985)}
.tw-tenso .tw-cena{animation:twTreme .18s linear infinite}.tw-liga .tw-cena{animation:twLiga .5s ease-out}.tw-pisca .tw-cena{animation:twPisca .42s steps(2) 3}.tw-turvo{filter:blur(.9px)}
.tw-brilho{animation:twBrilha 2.2s ease-in-out infinite}.tw-gira{transform-box:fill-box;transform-origin:center;animation:twGira 1.1s cubic-bezier(.3,1.4,.6,1)}.tw-pula{transform-box:fill-box;transform-origin:center;animation:twPula .8s ease-in-out infinite alternate}.tw-sobe{transform-box:fill-box;transform-origin:bottom;animation:twSobe .9s cubic-bezier(.3,1.3,.6,1)}.tw-papel{animation:twCai 2.6s linear var(--d) infinite both}.tw-host{animation:twSopra 3.4s ease-in-out infinite alternate}
.tw-livro{padding:11px 14px;border-radius:5px;background:var(--card);border:1.5px dashed #c9773f}.tw-livro i{font:700 12.5px/1.3 'Courier New',monospace;opacity:.8}.tw-livro b{display:block;margin:3px 0;font:600 15.5px/1.3 var(--f-b)}.tw-livro p{margin:0;font-size:14.5px;line-height:1.4}
.tw-grade{border-radius:12px;background:var(--card);padding:5px 14px}.tw-grade div{display:flex;gap:12px;align-items:baseline;padding:8px 0;font-size:15px;line-height:1.3}.tw-grade div+div{border-top:1px solid rgba(128,128,128,.22)}.tw-grade span{opacity:.7}.tw-grade b{flex:1;font-weight:600}.tw-grade em{font:700 15px/1 var(--f-t)}
@keyframes twBarra{from{width:0}}@keyframes twCarimba{from{transform:rotate(-8deg) scale(2.4);opacity:0}}@keyframes twTreme{50%{transform:translate(.7px,-.7px)}}@keyframes twLiga{0%{transform:scaleY(.01);filter:brightness(6)}55%{transform:scaleY(.04) ;filter:brightness(4)}}@keyframes twPisca{50%{filter:brightness(.15)}}@keyframes twBrilha{50%{opacity:.15}}@keyframes twGira{from{transform:rotate(-200deg) scale(.2)}}@keyframes twPula{to{transform:translateY(-7px) rotate(3deg)}}@keyframes twSobe{from{transform:scaleY(.02)}}@keyframes twCai{from{transform:translate(0,-60px)}to{transform:translate(var(--x),190px)}}@keyframes twSopra{to{transform:translateY(1.6px)}}
.tw-baixo .tw-pes{position:sticky;bottom:0;padding:8px 0 2px;background:linear-gradient(transparent,#14181b 10px)}.tw-baixo .tw-cena{aspect-ratio:360/138}.tw-baixo .tw-est{margin-top:-15px;height:calc(100% + 15px)}.tw-baixo .tw-leg{min-height:58px;padding:6px 10px}.tw-curto .tw-cena{aspect-ratio:360/84!important}.tw-curto .tw-leg{min-height:0}.tw-curto .tw-a span,.tw-curto .tw-cc,.tw-curto .tw-quinta{display:none}.tw-curto .tw-a{min-height:44px}.tw-curto .tw-ops{gap:5px}.tw-sair{display:grid;gap:14px}.tw-p{scroll-margin-bottom:84px}
@media (max-height:700px){.tw-col{padding-top:calc(4px + env(safe-area-inset-top))}.tw-tv{padding:6px 6px 0}.tw-cena{aspect-ratio:360/164}.tw-baixo .tw-cena{aspect-ratio:360/112}.tw-baixo .tw-vivo{display:none}.tw-leg{min-height:62px;padding:6px 10px}.tw-leg p{font-size:15.5px;line-height:1.32}.tw-pe{height:32px}.tw-off{height:32px}.tw-corpo{gap:7px;padding-top:9px;padding-bottom:calc(9px + env(safe-area-inset-bottom))}.tw-ficha{padding:7px 12px 9px}.tw-ficha b{font-size:17px}.tw-ops{gap:6px}.tw-op{min-height:44px;padding:4px 10px 4px 7px}.tw-op span{width:28px;height:28px}.tw-a{min-height:44px}.tw-b{min-height:46px}.tw-leve{min-height:44px}.tw-lista{gap:6px}}
@media(orientation:landscape) and (max-height:500px){.tw-col{flex-direction:row;align-items:flex-start;max-width:880px;padding-left:env(safe-area-inset-left)}.tw-tv{flex:0 0 46%;position:sticky;top:6px;margin-right:0}.tw-tela .tw-cena{aspect-ratio:360/164!important}.tw-tela .tw-est{margin-top:0;height:100%}.tw-corpo{align-self:stretch;min-width:0}}
.tw-calmo *{animation:none!important;transition:none!important}.tw-calmo .tw-papel{display:none}
`);
})();
