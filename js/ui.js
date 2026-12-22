/* BoboLife — motor de interface: diário, barras, folhas, popups, toasts, som e confete */
'use strict';
(function () {
const B = window.B;
const UI = B.ui = {};
const $ = id => document.getElementById(id);
const esc = B.esc;
UI.$ = $;

// ---------- som (WebAudio sintetizado) ----------
let ac = null;
const tone = (f, d = 0.08, type = 'sine', v = 0.06, when = 0) => {
  if (!B.meta.settings.sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const t = ac.currentTime + when, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + 0.02);
  } catch (e) { }
};
B.sfx = k => {
  const S = {
    tap: () => tone(660, 0.04, 'triangle', 0.03),
    age: () => { tone(392, 0.09, 'triangle'); tone(523, 0.09, 'triangle', 0.06, 0.07); tone(784, 0.14, 'triangle', 0.06, 0.14); },
    good: () => { tone(523, 0.1, 'sine'); tone(659, 0.1, 'sine', 0.06, 0.08); tone(784, 0.18, 'sine', 0.06, 0.16); },
    bad: () => { tone(330, 0.15, 'sawtooth', 0.035); tone(247, 0.25, 'sawtooth', 0.035, 0.12); },
    coin: () => { tone(988, 0.07, 'square', 0.03); tone(1319, 0.2, 'square', 0.03, 0.07); },
    ach: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, 'triangle', 0.06, i * 0.09)); },
    death: () => { [392, 349, 311, 262].forEach((f, i) => tone(f, 0.35, 'sine', 0.06, i * 0.28)); },
    pop: () => tone(880, 0.05, 'sine', 0.04)
  };
  (S[k] || S.tap)();
};
const vib = n => { if (B.meta.settings.vibrate) try { navigator.vibrate && navigator.vibrate(n); } catch (e) { } };

// ---------- confete ----------
let parts = [], raf = 0, fxR = null; // fxR: medida do canvas, guardada para não forçar o desenho da página no meio do ano
window.addEventListener('resize', () => { fxR = null; });
B.confetti = UI.confetti = (n = 90, colors) => {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = $('fx'), r = fxR || (fxR = cv.getBoundingClientRect()), w = Math.floor(r.width * devicePixelRatio), h = Math.floor(r.height * devicePixelRatio);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const cs = colors || ['#ffc83d', '#ff5a4e', '#14a39a', '#4d7cfe', '#f2709c', '#ffffff'];
  for (let i = 0; i < n; i++) parts.push({ x: r.width / 2 + B.randf(-60, 60), y: r.height * 0.35, vx: B.randf(-7, 7), vy: B.randf(-13, -4), s: B.randf(5, 10), c: B.pick(cs), a: B.randf(0, 6), va: B.randf(-0.3, 0.3), life: 1 });
  if (!raf) loop();
  clearTimeout(cfT); cfT = setTimeout(cfClear, 4500);
};
let cfT = 0;
const cfClear = () => { parts = []; if (raf) { cancelAnimationFrame(raf); raf = 0; } const cv = $('fx'); if (cv) cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); };
document.addEventListener('visibilitychange', () => { if (document.hidden) cfClear(); });
function loop() {
  const cv = $('fx'), ctx = cv.getContext('2d'), d = devicePixelRatio;
  ctx.clearRect(0, 0, cv.width, cv.height);
  parts.forEach(p => { p.vy += 0.38; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.a += p.va; p.life -= 0.008; ctx.save(); ctx.translate(p.x * d, p.y * d); ctx.rotate(p.a); ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.c; ctx.fillRect(-p.s * d / 2, -p.s * d / 4, p.s * d, p.s * d / 2); ctx.restore(); });
  parts = parts.filter(p => p.life > 0 && p.y < cv.height / d + 40);
  raf = parts.length ? requestAnimationFrame(loop) : (ctx.clearRect(0, 0, cv.width, cv.height), 0);
}

// ---------- toasts ----------
UI.toast = (text, icon = '', cls = '') => {
  const t = document.createElement('div');
  t.className = 'toast ' + cls;
  t.innerHTML = (icon ? `<span class="te">${icon}</span>` : '') + `<span>${esc(text)}</span>`;
  const box = $('toasts'); box.appendChild(t); while (box.children.length > 3) box.firstChild.remove();
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 320); }, cls === 'ach' ? 3200 : 2200);
};

// ---------- listas ----------
// hide: guardado numa dobra fechada (o item continua na lista, só não aparece) · fold: linha que abre e fecha a dobra
// cls: classe extra (find, slim, in) · mark: item achado pela busca
UI.items = (items, fns) => items.map(it => {
  if (!it || it.hide) return '';
  if (it.html) return it.html;
  if (it.note) return `<p class="note">${it.note}</p>`;
  if (it.empty) return `<p class="empty">${esc(it.empty)}</p>`;
  if (it.h) return `<div class="sec"><span>${esc(it.h)}</span>${it.r ? `<span>${esc(it.r)}</span>` : ''}</div>`;
  if (it.tiles) return `<div class="grid2">${it.tiles.map(x => { const i = x.fn && (!x.dis || x.peek) ? fns.push(x.fn) - 1 : -1; return `<button class="tile${x.dis ? ' dis' : ''}${x.mark ? ' mark' : ''}" ${i >= 0 ? `data-i="${i}"` : 'tabindex="-1"'}><span class="te">${x.icon}</span>${esc(x.t)}${x.s ? `<small>${esc(x.s)}</small>` : ''}</button>`; }).join('')}</div>`;
  const i = it.fn && (!it.dis || it.peek) ? fns.push(it.fn) - 1 : -1;
  const ic = it.av ? B.avatar(it.av) : (it.icon || '•');
  const meter = it.meter ? `<div class="mb"><i style="width:${B.clamp(it.meter.v)}%;background:${it.meter.c || barColor(it.meter.v)}"></i></div>` : '';
  return `<button class="row${it.dis ? ' dis' : ''}${it.hot ? ' hot' : ''}${it.fold ? ' fold' : ''}${it.cls ? ' ' + it.cls : ''}${it.mark ? ' mark' : ''}" ${i >= 0 ? `data-i="${i}"` : 'tabindex="-1"'}${it.fold ? ` data-fold="${esc(it.fold)}" aria-expanded="${!!it.open}"` : ''}>
    <span class="ri"${it.bg ? ` style="background:${it.bg}"` : ''}>${ic}</span>
    <span class="rt"><b>${esc(it.t)}</b>${it.s ? `<small>${esc(it.s)}</small>` : ''}${meter}</span>
    ${it.r != null || it.go ? `<span class="rr${it.go ? ' go' : ''}">${esc(it.r ?? '')}</span>` : ''}</button>`;
}).join('');
const barColor = v => v < 25 ? '#ff5a4e' : v < 50 ? '#ff9f1c' : v < 75 ? '#f5c400' : '#2ec27e';
UI.barColor = barColor;
const bindList = el => {
  el.addEventListener('click', e => {
    const t = e.target.closest('[data-i]'); if (!t || !el.contains(t)) return;
    const f = el._fns && el._fns[+t.dataset.i];
    if (f) { B.sfx('tap'); f(e, t); }
  });
};

// ---------- folha (sheet) com pilha ----------
const SH = { stack: [] };
UI.open = view => { SH.stack = [view]; drawSheet(true); $('sheet').classList.add('on'); $('sheet').setAttribute('aria-hidden', 'false'); };
UI.push = view => { SH.stack.push(view); drawSheet(true); };
UI.back = () => { if (SH.stack.length > 1) { SH.stack.pop(); drawSheet(true); } else UI.close(); };
UI.close = () => { $('sheet').classList.remove('on'); $('sheet').setAttribute('aria-hidden', 'true'); SH.stack = []; UI.render(); };
UI.refresh = () => { if (SH.stack.length) drawSheet(false); };
UI.sheetOpen = () => SH.stack.length > 0;
function drawSheet(anim) {
  const v = SH.stack[SH.stack.length - 1];
  let view;
  try { view = typeof v === 'function' ? v() : v; } catch (e) { console.error(e); view = { title: 'Ops', items: [{ empty: 'Algo deu errado aqui.' }] }; }
  if (!view) { SH.stack.pop(); if (SH.stack.length) return drawSheet(anim); return UI.close(); }
  $('sheetTitle').textContent = view.title || '';
  const lupa = SH.stack.length < 2 && !!B.G && UI.cur === 'game' && !!(B.sys.menus && B.sys.menus.lupa && B.sys.menus.lupa(view)); // na primeira tela, a lupa ocupa o lugar do voltar
  $('sheetBack').hidden = lupa; $('sheetFind').hidden = !lupa;
  $('sheetBack').style.visibility = SH.stack.length > 1 ? 'visible' : 'hidden';
  const body = $('sheetBody');
  const st = anim ? 0 : body.scrollTop;
  body._fns = [];
  const html = (view.top || '') + UI.items(view.items || [], body._fns) + (view.bottom || '');
  body.classList.toggle('leve', !!anim && SH.stack.length < 2 && !/ mark"/.test(html)); // menu principal: as linhas lá de baixo só são desenhadas quando a rolagem chega perto (nas telas de dentro não compensou)
  body.innerHTML = html;
  body.classList.remove('anim'); if (anim) { void body.offsetWidth; body.classList.add('anim'); }
  body.scrollTop = st;
  if (view.mount) view.mount(body);
}

// ---------- modais ----------
const mq = []; let mBusy = false;
UI.modal = def => new Promise(res => { mq.push({ def, res }); nextModal(); });
UI.modalOpen = () => mBusy;
function nextModal() {
  if (mBusy || !mq.length) return;
  mBusy = true;
  const { def, res } = mq.shift();
  const m = $('modal'), card = $('modalCard');
  let closed = false;
  const close = val => {
    if (closed) return; closed = true;
    m.classList.remove('on'); m.setAttribute('aria-hidden', 'true');
    mBusy = false; res(val);
    nextModal();
  };
  const draw = (d, isRes) => {
    card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop');
    const ico = d.av ? B.avatar(d.av) : (d.icon || '');
    const okc = c => { try { return !c.cond || c.cond(); } catch (e) { return false; } };
    const all = (d.choices && d.choices.length ? d.choices : [{ t: 'OK' }]);
    const idx = all.map((c, i) => i).filter(i => okc(all[i]));
    const chs = idx.length ? idx.map(i => all[i]) : [{ t: 'OK' }];
    card.innerHTML = `${ico ? `<div class="m-ico">${ico}</div>` : ''}${d.title ? `<h3 class="m-t">${esc(d.title)}</h3>` : ''}<div class="m-x${isRes ? ' res' : ''}">${d.html || esc(d.text || '')}</div>${d.input ? `<input class="m-in" id="mIn" maxlength="${d.max || 24}" value="${esc(d.value || '')}" placeholder="${esc(d.placeholder || '')}">` : ''}<div class="m-ch">${chs.map((c, i) => `<button class="btn ${c.cls || (i === 0 && chs.length > 1 && !d.plain ? 'dark' : i === 0 ? 'primary' : '')}" data-c="${i}">${esc(c.t)}${c.sub ? `<small>${esc(c.sub)}</small>` : ''}</button>`).join('')}</div>`;
    const inp = card.querySelector('#mIn');
    if (inp) { setTimeout(() => inp.focus(), 50); inp.addEventListener('keydown', e => { if (e.key === 'Enter') card.querySelector('[data-c="0"]').click(); }); }
    card.querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', async () => {
      B.sfx('tap');
      const c = chs[+b.dataset.c];
      const oi = idx.length ? idx[+b.dataset.c] : 0;
      if (d.input) return close(+b.dataset.c === 0 ? inp.value.trim() : null);
      if (c.fx) {
        card.querySelectorAll('button').forEach(x => x.disabled = true);
        let r;
        try { r = c.fx(); if (r && r.then) { m.classList.remove('on'); mBusy = false; nextModal(); r = await r; while (mBusy) await new Promise(z => setTimeout(z, 50)); mBusy = true; m.classList.add('on'); } } catch (e) { console.error(e); mBusy = true; }
        if (r) {
          const o = typeof r === 'string' ? { t: r } : r;
          if (o.t && !o.nolog) { B.log(o.t, o.c || ''); assunto(d, o.t); }
          if (o.c && o.c.includes('good')) B.sfx('good'); else if (o.c && o.c.includes('bad')) B.sfx('bad');
          UI.render();
          if (o.next) { draw(o.next, false); return; }
          draw({ icon: o.icon || d.icon, av: o.av || d.av, title: o.title || d.title, text: o.t, html: o.html, choices: [{ t: 'OK' }] }, true);
          return;
        }
        UI.render();
      }
      close(oi);
    }));
  };
  draw(def, !!def.res);
  m.classList.add('on'); m.setAttribute('aria-hidden', 'false');
}
// o resultado de um popup vai para o diário com o assunto na frente, porque lá a pergunta não aparece mais
const assunto = (d, t) => {
  const G = B.G, b = G && G.log[G.log.length - 1], it = b && b.items[b.items.length - 1], h = String(d.title || '').replace(/[.:!]+$/, '');
  if (!it || it.t !== t || it.k === 'm' || !d.ev || !h || h.length > 32 || !/^[A-ZÀ-Ú"]/.test(t) || t.toLowerCase().includes(h.toLowerCase())) return;
  it.h = h;
};
UI.ask = (title, text, value = '', o = {}) => UI.modal(Object.assign({ icon: o.icon || '✏️', title, text, input: true, value, choices: [{ t: o.ok || 'Confirmar' }, { t: 'Cancelar' }] }, o));
UI.confirm = (title, text, yes = 'Sim', no = 'Cancelar', icon = '❓') => UI.modal({ icon, title, text, choices: [{ t: yes, cls: 'primary' }, { t: no }] }).then(i => i === 0);
UI.info = (title, text, icon = 'ℹ️') => UI.modal({ icon, title, text, choices: [{ t: 'OK' }] });

// o navegador ficou sem espaço para guardar a vida: avisa uma vez e entrega o código, que leva tudo para outro lugar
let avisouEspaco = false;
UI.avisaEspaco = (como, antes) => {
  if (!como) { if (antes) UI.toast('Voltou a salvar neste aparelho.', '💾'); return; }
  if (como === 'resumo') { UI.toast('Pouco espaço no navegador: a vida foi salva com o diário resumido.', '💾'); return; }
  if (avisouEspaco) return; avisouEspaco = true;
  const nuvem = !!(B.cloud && B.cloud.ready && B.cloud.state === 'on');
  const copia = async () => { try { await navigator.clipboard.writeText('BOBO1:' + btoa(unescape(encodeURIComponent(JSON.stringify(B.loadSave()))))); return { t: 'Código copiado. Cole num bloco de notas ou mande para você mesmo. Para voltar: Ajustes → Colar código de save.', nolog: true }; } catch (e) { return { t: 'Não deu para copiar por aqui. Tente em Ajustes → Copiar código do save.', nolog: true }; } };
  setTimeout(() => UI.modal({ icon: '💾', title: 'O navegador não está salvando', text: nuvem ? 'Acabou o espaço deste navegador. A sua vida continua sendo guardada na sua conta, mas vale liberar espaço no aparelho.' : 'Acabou o espaço deste navegador, ou ele bloqueia salvar (acontece na aba anônima). Dá para continuar jogando, mas fechar a página perde o que veio depois do último save. Copie o código para não perder nada.', choices: [{ t: 'Copiar o código da vida', cls: 'primary', fx: copia }, { t: 'Agora não' }] }), 0);
};
window.addEventListener('beforeunload', e => { if (B.semEspaco === 'cheio' && B.G && !B.G.dead && !(B.cloud && B.cloud.state === 'on')) e.preventDefault(); });

// executar uma ação de menu e mostrar o resultado
UI.act = async fn => {
  const G = B.G; if (!G || G.dead) return;
  let r;
  const before = B.sig(), logN = G.log.reduce((s, b) => s + b.items.length, 0);
  try { r = fn(); if (r && r.then) r = await r; } catch (e) { console.error(e); r = { t: 'Algo deu errado.', c: 'bad' }; }
  if (r) {
    const o = typeof r === 'string' ? { t: r } : r;
    const changed = B.sig() !== before || (B.G && B.G.log.reduce((s, b) => s + b.items.length, 0) !== logN);
    if (!changed && !o.choices && !o.html && !o.keep) { o.toast = true; o.nolog = true; }
    if (o.t && !o.nolog) B.log(o.t, o.c || '');
    if (o.c && o.c.includes('good')) B.sfx('good'); else if (o.c && o.c.includes('bad')) B.sfx('bad');
    if (o.confetti) UI.confetti();
    if (o.toast) UI.toast(o.t, o.icon);
    else if (o.t || o.html) await UI.modal({ icon: o.icon, av: o.av, title: o.title || '', text: o.t, html: o.html, choices: o.choices || [{ t: 'OK' }], res: true });
  }
  UI.render(); UI.refresh();
  B.save();
  UI.pump();
};

// fila de eventos do jogo
let pumping = false;
UI.pump = async () => {
  if (pumping) return; pumping = true;
  try {
    await null; // o ano termina de rodar antes de abrir a primeira pergunta (se você morrer nele, a fila some e nada abre)
    while (B.G && B.G._queue.length) {
      const def = B.G._queue.shift();
      if (B.G.dead && def && def.ev && !def.afterDeath) continue; // evento não pergunta nada a quem já morreu
      if (def && def.valid) { let ok = false; try { ok = def.valid(); } catch (e) { ok = false; } if (!ok) continue; } // o mundo mudou desde que entrou na fila
      UI.render();
      await UI.modal(def);
      UI.render(); UI.refresh();
      if (B.G && B.G._queue.length) B.save(); // a fila restante fica salva (sem repetir o popup já respondido)
    }
  } finally { pumping = false; }
  if (B.G) { B.save(); UI.render(); if (B.G.dead) UI.deathSoon(); }
  anoFixo = false;
};
UI.deathSoon = () => { if (UI._dying) return; UI._dying = true; setTimeout(() => { UI._dying = false; UI.close(); B.screens.death(); }, 500); };

// ---------- telas ----------
UI.show = id => { document.querySelectorAll('.scr').forEach(s => s.classList.toggle('on', s.id === 'scr-' + id)); UI.cur = id; $('app').scrollTop = 0; };

// ---------- render principal ----------
let lastCount = 0;
UI.render = () => {
  const G = B.G; if (!G || UI.cur !== 'game') return;
  const me = G.me;
  $('meAv').innerHTML = B.avatar(me);
  $('meName').textContent = B.name(me);
  $('meSub').textContent = `${B.anos(me.age).replace(" ", "\u00a0")}\u00a0· ${UI.status()}`;
  const mo = $('meMoney'); mo.textContent = B.fmt(G.money); mo.classList.toggle('neg', G.money < 0);
  // atributos
  const st = $('stats');
  const icons = { hap: '😊', hea: '❤️', int: '🧠', look: '✨' };
  if (!st.children.length) {
    st.innerHTML = Object.keys(B.STATS).map(k => `<div class="st" id="st-${k}"><span class="lb"><i>${icons[k]}</i><em>${B.STATS[k]}</em></span><span class="tr"><span class="fl"></span></span><span class="pc"></span></div>`).join('') + `<div class="chips" id="chips"></div>`;
  }
  for (const k of Object.keys(B.STATS)) {
    const v = me[k], row = $('st-' + k);
    row.querySelector('.fl').style.transform = `translateX(${(v - 100) / 2}%)`; // desliza em vez de mudar a largura: não refaz a página a cada quadro
    row.querySelector('.fl').style.background = barColor(v);
    row.querySelector('.pc').textContent = v + '%';
  }
  const chips = [];
  if (G.prison) chips.push(/Socioeducativo/.test(G.prison.name || '') ? `🏫 Na unidade · ${B.anos(G.prison.left)}` : `⛓️ Pres${B.o()} · ${B.anos(G.prison.left)}`);
  if (G.fame > 0) chips.push(`⭐ Fama ${G.fame}%`);
  if (G.followers > 999) chips.push(`📱 ${B.short(G.followers)} seguidores`);
  const doe = G.dis.filter(d => (B.DISEASES[d.id] || {}).hit > 0).length; // miopia, acne e calvície não contam como doença
  if (doe) chips.push(`🤒 ${doe === 1 ? '1 doença' : doe + ' doenças'}`);
  if (G.edu.loan > 0) chips.push(`🎓 FIES ${B.fmt(G.edu.loan)}`);
  if (G.flags.wanted) chips.push('🚨 Procurad' + B.o());
  $('chips').innerHTML = chips.map(c => `<span class="chip">${esc(c)}</span>`).join('');
  $('chips').style.display = chips.length ? '' : 'none';
  // deltas
  const d = G._deltas || {};
  for (const k of Object.keys(B.STATS)) if (d[k]) floatDelta($('st-' + k), d[k]);
  if (d.money && Math.abs(d.money) >= 1) { if (d.money > 0) B.sfx('coin'); }
  G._deltas = {};
  // botão
  const ab = $('btnAge');
  ab.classList.toggle('wait', !!G._queue.length || !!G.dead);
  // diário
  renderLog();
  // ticker
  const tk = $('ticker');
  if (G.news && G.news.year === G.year) {
    tk.hidden = false;
    const key = G.year + '|' + G.news.t; // só recria quando a notícia muda (senão a rolagem reinicia)
    if (tk._key !== key) { tk._key = key; tk.innerHTML = `<span>📰 ${esc(G.news.t)}</span>`; }
  } else { tk.hidden = true; tk._key = null; }
  if (UI.renderSides) UI.renderSides();
};
// ofício de quem vive de tela e palco (papel ou disco nos últimos anos); um só, no topo, vira "Estrela de Boboywood"
const oficios = G => {
  const c = G.career || {}, a = c.act, m = c.music, L = [];
  if (a && a.lvl >= 2 && G.year - (a.last || 0) <= 3) L.push(B.g('ator', 'atriz'));
  if (m && !m.kid && (m.label || m.fans >= 1e5 || (m.fans >= 1e4 && G.year - (m.rel || 0) <= 3))) L.push(B.g('cantor', 'cantora'));
  if (L.length === 1 && a && a.lvl >= 5 && L[0] === B.g('ator', 'atriz')) L.topo = B.g('Astro de Boboywood', 'Estrela de Boboywood');
  return L;
};
UI.status = () => {
  const G = B.G, me = G.me, of = oficios(G), mais = t => (of.length === 1 && me.age >= 16 ? `${t} e ${of[0]}` : t);
  if (G.prison) return /Socioeducativo/.test(G.prison.name || '') ? 'Centro Socioeducativo' : 'Presidiári' + B.o();
  if (G.career && G.career.pol && G.career.pol.office && B.sys.special && B.sys.special.office) { const o = B.sys.special.office(G.career.pol.office); if (o) return mais(B.sys.special.offN(o)); }
  const t = B.jobTitle(); if (t) return t;
  const sp = G.career.special, bola = /^(Jogador|Técnic|Comentarista|Don[oa] d)/.test(sp || '');
  if (sp && !(of.length > 1 && bola && !/^Jogador/.test(sp))) return bola ? mais(sp) : sp;
  if (of.length && me.age >= 18) return of.topo || B.cap(of.join(' e '));
  if (G.edu.stage === 'facul') return 'Estudante de ' + (B.majorDef(G.edu.major) || {}).name;
  if (G.edu.stage === 'pos') return 'Pós-graduand' + B.o();
  if (G.edu.stage === 'tecnico') return 'Alun' + B.o() + ' do técnico';
  if (G.edu.stage === 'medio') return (G.edu.year + 1) + 'º ano do Médio';
  if (G.edu.stage === 'fund') return (G.edu.year + 1) + 'º ano da escola';
  if (G.edu.stage === 'creche') return 'Creche';
  if (me.age < 3) return 'Bebê';
  if (me.age < 6) return 'Criança';
  if (G.flags.retired) return 'Aposentad' + B.o();
  if (me.age >= 18 && G.career.pol && G.career.pol.endOff && B.sys.special) { const o = B.sys.special.office(G.career.pol.endOff); if (o) return 'Ex-' + B.sys.special.offN(o).toLowerCase().replace('república', 'República'); }
  if (me.age >= 18 && G.career.fb && G.career.fb.stage === 'aposentado') return B.g('Ex-jogador', 'Ex-jogadora');
  if (me.age >= 18) return 'Desempregad' + B.o();
  return 'Criança';
};
function floatDelta(row, v) {
  if (!row) return;
  const s = document.createElement('span');
  s.className = 'dl ' + (v > 0 ? 'up' : 'down');
  s.textContent = (v > 0 ? '+' : '') + v;
  row.appendChild(s); setTimeout(() => s.remove(), 1400);
}
// rolagem do diário: ano novo abre pelo cabeçalho (idade e ano à vista) e fica ali enquanto os popups do ano são respondidos;
// linha nova no mesmo ano só é trazida para a vista, sem pular para o fim
let anoFixo = false;
const topoDoAno = L => { const y = L.lastElementChild; if (y) L.scrollTop += y.getBoundingClientRect().top - L.getBoundingClientRect().top - 6; };
const mostraLinha = L => { const u = L.querySelector('.yr:last-child .li:last-child'); if (!u) return; const f = u.getBoundingClientRect().bottom + 10 - L.getBoundingClientRect().bottom; if (f > 0) L.scrollTop += f; };
// altura provável de um ano, para o navegador pular o que está fora da tela sem a rolagem dar saltos (regra .yr no css)
const altura = b => b.items.reduce((s, it) => s + 6 + 22 * Math.ceil((String(it.t).length + (it.h ? it.h.length + 2 : 0)) / 42), 28);
const anoHtml = (b, D, n, novas) => `<div class="yr" style="--h:${altura(b)}px"><div class="yr-h"><b>${b.age === 0 ? 'Nascimento' : B.anos(b.age)}</b><small>${b.year}</small></div>`
  + b.items.map((it, i) => `<div class="li ${it.c || ''}${D ? D.cls(b.items, i) : ''}${n + i >= novas ? ' new' : ''}">${it.h ? `<b class="li-h">${esc(it.h)}${/[?…]$/.test(it.h) ? '' : '.'}</b> ` : ''}${esc(it.t)}</div>`).join('') + '</div>';
// só redesenha o ano que mudou: refazer a vida inteira a cada linha custava mais que todo o resto do +1 ano
function renderLog() {
  const D = B.diario;
  if (D && D.noAno()) return; // o ano ainda está sendo escrito: desenha quando fechar
  const G = B.G, L = $('log');
  const total = G.log.reduce((s, b) => s + b.items.length, 0);
  const novas = lastCount === 0 || lastCount > total ? total : lastCount;
  const anoNovo = L._len !== G.log.length || !L.firstChild, changed = total !== lastCount || anoNovo;
  lastCount = total; L._len = G.log.length;
  if (!changed) return;
  const y0 = L.scrollTop, rola = anoNovo || anoFixo ? topoDoAno : mostraLinha;
  const ant = L._anos && L._anos.log === G.log && L.children.length === L._anos.size ? L._anos : null, anos = new Map(), muda = [];
  anos.log = G.log;
  let n = 0;
  for (const b of G.log) {
    const v = [n + b.items.length > novas]; for (const it of b.items) v.push(it.t, it.c, it.k, it.h);
    const e = ant && ant.get(b);
    if (e && !v[0] && v.length === e.v.length && v.every((x, i) => x === e.v[i])) anos.set(b, e);
    else { const x = { v, el: null }; anos.set(b, x); muda.push([x, anoHtml(b, D, n, novas), e]); }
    n += b.items.length;
  }
  if (!ant) { L.innerHTML = muda.map(m => m[1]).join(''); let el = L.firstElementChild; for (const x of anos.values()) { x.el = el; el = el.nextElementSibling; } }
  else {
    for (const [b, e] of ant) if (!anos.has(b)) e.el.remove();
    for (const [x, html, e] of muda) { if (e) { e.el.insertAdjacentHTML('afterend', html); x.el = e.el.nextElementSibling; e.el.remove(); } else { L.insertAdjacentHTML('beforeend', html); x.el = L.lastElementChild; } }
  }
  L._anos = anos; L.scrollTop = y0;
  rola(L); requestAnimationFrame(() => rola(L));
}
UI.resetLog = () => { lastCount = 0; $('log').innerHTML = ''; $('log')._len = -1; $('log')._anos = null; $('stats').innerHTML = ''; };

// ---------- gráfico de linhas ----------
UI.chart = (hist, series, h = 120) => {
  if (!hist || hist.length < 2) return '<p class="note">Viva mais um pouco para ver o gráfico.</p>';
  const W = 300, H = h, pad = 6;
  const xs = i => pad + (i / (hist.length - 1)) * (W - pad * 2);
  let out = '';
  for (const s of series) {
    const vals = hist.map(s.get);
    let mn = s.min ?? Math.min(...vals), mx = s.max ?? Math.max(...vals);
    if (mx === mn) { mx += 1; mn -= 1; }
    const ys = v => H - pad - ((v - mn) / (mx - mn)) * (H - pad * 2);
    const pts = vals.map((v, i) => `${xs(i).toFixed(1)},${ys(v).toFixed(1)}`).join(' ');
    if (s.fill) out += `<polygon points="${xs(0)},${H - pad} ${pts} ${xs(vals.length - 1)},${H - pad}" fill="${s.c}" opacity=".15"/>`;
    out += `<polyline points="${pts}" fill="none" stroke="${s.c}" stroke-width="2.5" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/>`;
  }
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${out}</svg><div class="lg">${series.map(s => `<span><i style="background:${s.c}"></i>${esc(s.name)}</span>`).join('')}</div>`;
};
UI.spark = (arr, c) => {
  if (!arr || arr.length < 2) return '';
  const mn = Math.min(...arr), mx = Math.max(...arr) || 1, W = 84, H = 30;
  const pts = arr.map((v, i) => `${(i / (arr.length - 1) * W).toFixed(1)},${(H - 3 - ((v - mn) / ((mx - mn) || 1)) * (H - 6)).toFixed(1)}`).join(' ');
  return `<svg class="spark" viewBox="0 0 ${W} ${H}"><polyline points="${pts}" fill="none" stroke="${c || (arr[arr.length - 1] >= arr[0] ? '#2ec27e' : '#ff5a4e')}" stroke-width="2"/></svg>`;
};

// ---------- init de eventos ----------
UI.init = () => {
  bindList($('sheetBody'));
  const find = document.createElement('button');
  find.id = 'sheetFind'; find.className = 'ib'; find.hidden = true; find.textContent = '🔎'; find.setAttribute('aria-label', 'Buscar em todos os menus');
  $('sheetBack').after(find);
  find.addEventListener('click', () => { B.sfx('tap'); UI.push(B.sys.menus.viewBusca); });
  $('sheetBack').addEventListener('click', () => { B.sfx('tap'); UI.back(); });
  $('sheetClose').addEventListener('click', () => { B.sfx('tap'); UI.close(); });
  document.querySelector('.sheet-scrim').addEventListener('click', UI.close);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && UI.sheetOpen() && !mBusy) UI.back();
    if ((e.key === ' ' || e.key === 'Enter') && UI.cur === 'game' && !UI.sheetOpen() && !mBusy && document.activeElement === document.body) { e.preventDefault(); UI.age(); }
  });
  $('btnAge').addEventListener('click', UI.age);
  document.querySelectorAll('#dock [data-tab]').forEach(b => b.addEventListener('click', () => {
    B.sfx('tap');
    const t = b.dataset.tab; const s = B.sys[t];
    if (s && s.view) UI.open(s.view);
  }));
  $('meAv').addEventListener('click', () => { B.sfx('tap'); UI.open(B.screens.sheetMe); });
  document.querySelector('.top-id').addEventListener('click', () => { B.sfx('tap'); UI.open(B.screens.sheetMe); });
  // arrastar o cabeçalho do painel para baixo fecha
  const sh = document.querySelector('.sheet-h'), card = document.querySelector('.sheet-card');
  let y0 = null;
  sh.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; y0 = e.clientY; card.style.transition = 'none'; sh.setPointerCapture(e.pointerId); });
  sh.addEventListener('pointermove', e => { if (y0 == null) return; const dy = Math.max(0, e.clientY - y0); card.style.transform = `translateY(${dy}px)`; });
  const end = e => { if (y0 == null) return; const dy = e.clientY - y0; y0 = null; card.style.transition = ''; card.style.transform = ''; if (dy > 90) UI.close(); };
  sh.addEventListener('pointerup', end); sh.addEventListener('pointercancel', end);
  $('btnMenu').addEventListener('click', () => { B.sfx('tap'); UI.open(B.screens.menu); });
};
UI.age = async () => {
  const G = B.G;
  if (!G || G.dead || G._queue.length || mBusy || pumping || $('mini').classList.contains('on')) return;
  B.sfx('age'); vib(12);
  const ab = $('btnAge'); ab.classList.remove('pulse');
  anoFixo = true; // até o último popup do ano (UI.pump desliga)
  B.ageUp();
  UI.render();
  UI.pump();
};

})();
