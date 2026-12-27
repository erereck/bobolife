/* BoboLife — motor de interface: diário, barras, folhas, popups, toasts, som e confete */
'use strict';
(function () {
const B = window.B;
const UI = B.ui = {};
const $ = id => document.getElementById(id);
const esc = B.esc;
UI.$ = $;

// ---------- som (WebAudio sintetizado) ----------
const tone = (...a) => { if (B.som) B.som.tone(...a); }; // (frequência, duração, onda, volume, atraso): o motor fica em js/sys/conforto.js
B.sfx = k => {
  const S = {
    tap: () => tone(660, 0.06, 'triangle', 0.05),
    age: () => { tone(392, 0.1, 'triangle', 0.07); tone(523, 0.1, 'triangle', 0.065, 0.07); tone(784, 0.15, 'triangle', 0.06, 0.14); },
    good: () => { tone(523, 0.11, 'sine', 0.06); tone(659, 0.11, 'sine', 0.06, 0.08); tone(784, 0.18, 'sine', 0.055, 0.16); },
    bad: () => { tone(330, 0.16, 'sawtooth', 0.075); tone(247, 0.27, 'sawtooth', 0.08, 0.12); },
    coin: () => { tone(988, 0.08, 'square', 0.035); tone(1319, 0.2, 'square', 0.034, 0.07); },
    ach: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, 'triangle', 0.06, i * 0.09)); },
    death: () => { [392, 349, 311, 262].forEach((f, i) => { tone(f, 0.36, 'sine', 0.045, i * 0.28); tone(f * 2, 0.3, 'sine', 0.022, i * 0.28); }); }, // a oitava de cima é a que o alto-falante do celular consegue tocar
    pop: () => tone(880, 0.07, 'sine', 0.045)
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
const curta = () => !!window.matchMedia && matchMedia('(max-height:700px) and (orientation:portrait)').matches;
UI.toast = (text, icon = '', cls = '') => {
  if (cls === 'ach' && (anoFixo || mBusy) && curta()) return void setTimeout(() => UI.toast(text, icon, cls), 300); // tela curta: a conquista espera o último popup do ano, senão tapa o título
  const t = document.createElement('div');
  t.className = 'toast ' + cls;
  t.innerHTML = (icon ? `<span class="te">${icon}</span>` : '') + `<span>${esc(text)}</span>`;
  const box = $('toasts'); box.appendChild(t); while (box.children.length > 3) box.firstChild.remove();
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 320); }, cls === 'ach' ? 3200 : B.clamp(String(text).length * 55, 2200, 5000)); // frase comprida fica o tempo de ler
};

// ---------- listas ----------
// hide: guardado numa dobra fechada (o item continua na lista, só não aparece) · fold: linha que abre e fecha a dobra
// cls: classe extra (find, slim, in) · mark: item achado pela busca
UI.items = (items, fns) => items.map(it => {
  if (!it || it.hide) return '';
  if (it.html) return B.cola(it.html);
  if (it.note) return `<p class="note">${B.cola(it.note)}</p>`;
  if (it.empty) return `<p class="empty">${esc(it.empty)}</p>`;
  if (it.h) return `<div class="sec"><span>${esc(it.h)}</span>${it.r ? `<span>${esc(it.r)}</span>` : ''}</div>`;
  if (it.seg) return `<div class="aj${it.mark ? ' mark' : ''}"><span class="ri">${it.icon || '•'}</span><span class="aj-t"><b>${esc(it.t)}</b>${it.s ? `<small>${esc(it.s)}</small>` : ''}</span><div class="seg" role="group" aria-label="${esc(it.t)}">${it.seg.map(x => `<button data-i="${fns.push(x.fn) - 1}" aria-pressed="${!!x.on}"${x.on ? ' class="on"' : ''}>${esc(x.t)}</button>`).join('')}</div></div>`; // opções lado a lado
  if (it.tiles) return `<div class="grid2${it.cls ? ' ' + it.cls : ''}">${it.tiles.map(x => { const i = x.fn && (!x.dis || x.peek) ? fns.push(x.fn) - 1 : -1; return `<button class="tile${x.dis ? ' dis' : ''}${x.mark ? ' mark' : ''}" ${i >= 0 ? `data-i="${i}"` : 'tabindex="-1" aria-disabled="true"'}><span class="te" aria-hidden="true">${x.icon}</span>${esc(x.t)}${x.s ? `<small>${esc(x.s)}</small>` : ''}</button>`; }).join('')}</div>`;
  const i = it.fn && (!it.dis || it.peek) ? fns.push(it.fn) - 1 : -1;
  const ic = it.av ? B.avatar(it.av) : (it.icon || '•');
  const meter = it.meter ? `<div class="mb"><i style="width:${B.clamp(it.meter.v)}%;background:${it.meter.c || barColor(it.meter.v)}"></i></div><span class="so-voz">, ${Math.round(B.clamp(it.meter.v))}%</span>` : '';
  return `<button class="row${it.dis ? ' dis' : ''}${it.hot ? ' hot' : ''}${it.fold ? ' fold' : ''}${it.cls ? ' ' + it.cls : ''}${it.mark ? ' mark' : ''}" ${i >= 0 ? `data-i="${i}"` : 'tabindex="-1" aria-disabled="true"'}${it.fold ? ` data-fold="${esc(it.fold)}" aria-expanded="${!!it.open}"` : ''}>
    <span class="ri" aria-hidden="true"${it.bg ? ` style="background:${it.bg}"` : ''}>${ic}</span>
    <span class="rt"><b>${esc(it.t)}</b>${it.s ? `<small>${esc(it.s)}</small>` : ''}${meter}</span>
    ${it.r != null || it.go ? `<span class="rr${it.go ? ' go' : ''}">${esc(it.r ?? '')}</span>` : ''}</button>`;
}).join('');
const barColor = v => v < 25 ? '#ff5a4e' : v < 50 ? '#ff9f1c' : v < 75 ? '#f5c400' : '#2ec27e';
UI.barColor = barColor;
// a tela acabou de mudar debaixo do dedo: o segundo toque de um toque duplo não vale para o que apareceu ali
let mudou = 0;
const cedo = e => !!e && e.isTrusted && e.detail > 0 && e.timeStamp - mudou < 250;
const bindList = el => {
  el.addEventListener('click', e => { SH.toque = e.target.closest('button'); }, true);
  el.addEventListener('click', e => {
    const t = e.target.closest('[data-i]'); if (!t || !el.contains(t) || cedo(e)) return;
    const f = el._fns && el._fns[+t.dataset.i];
    if (f) { B.sfx('tap'); f(e, t); }
  });
};

// ---------- folha (sheet) com pilha ----------
const SH = { stack: [], mem: [], toque: null, volta: null };
UI.open = view => { if (!SH.stack.length) SH.volta = $('modal').classList.contains('on') ? mVolta : document.activeElement; SH.stack = [view]; SH.mem = []; drawSheet(true); $('sheet').classList.add('on'); $('sheet').setAttribute('aria-hidden', 'false'); focaFolha(); };
UI.push = view => { SH.mem[SH.stack.length - 1] = lugarFolha(); SH.stack.push(view); drawSheet(true); focaFolha(); };
UI.back = () => { if (SH.stack.length > 1) { SH.stack.pop(); drawSheet(true, SH.mem[SH.stack.length - 1]); focaFolha(); } else UI.close(); };
UI.close = () => { const era = SH.stack.length; $('sheet').classList.remove('on'); $('sheet').setAttribute('aria-hidden', 'true'); SH.stack = []; UI.render(); if (era) { mudou = performance.now(); devolveFoco(SH.volta); } };
// voltar para a lista cai na mesma linha de onde a pessoa saiu, na mesma altura da tela
const textoDe = b => (b.querySelector('b') || b).textContent.slice(0, 60);
const lugarFolha = () => { const L = $('sheetBody'), b = SH.toque; return Object.assign({ st: L.scrollTop }, b && L.contains(b) ? { i: [...L.querySelectorAll('button')].indexOf(b), t: textoDe(b), y: b.getBoundingClientRect().top } : {}); };
const voltaLugar = (L, m) => {
  L.scrollTop = m.st; if (m.t == null) return;
  const bs = [...L.querySelectorAll('button')], b = bs[m.i] && textoDe(bs[m.i]) === m.t ? bs[m.i] : bs.find(x => textoDe(x) === m.t); if (!b) return;
  L.scrollTop += b.getBoundingClientRect().top - m.y; b.focus({ preventScroll: true });
};
// quem usa teclado ou leitor de tela entra na folha pelo título; ao fechar, volta para o botão que abriu
const focaFolha = () => { if (!$('modal').classList.contains('on') && !$('sheetBody').contains(document.activeElement)) $('sheetTitle').focus({ preventScroll: true }); };
const devolveFoco = el => {
  const a = document.activeElement, F = SH.stack.length ? $('sheet') : null; if ($('modal').classList.contains('on') || (a && a !== document.body && (F ? F.contains(a) || !a.closest('.scr,#modal') : !a.closest('#modal,#sheet')))) return;
  const x = el && el !== document.body && el.isConnected && el.getClientRects().length && (F ? F.contains(el) : !el.closest('#modal,#sheet')) ? el : SH.stack.length ? $('sheetTitle') : UI.cur === 'game' ? $('btnAge') : null;
  if (x) x.focus({ preventScroll: true });
};
UI.refresh = () => { if (SH.stack.length) drawSheet(false); };
UI.sheetOpen = () => SH.stack.length > 0;
function drawSheet(anim, lugar) {
  const v = SH.stack[SH.stack.length - 1];
  let view;
  try { view = typeof v === 'function' ? v() : v; } catch (e) { console.error(e); view = { title: 'Ops', items: [{ empty: 'Algo deu errado aqui.' }] }; }
  if (!view) { SH.stack.pop(); if (SH.stack.length) return drawSheet(anim, SH.mem[SH.stack.length - 1]); return UI.close(); }
  $('sheetTitle').textContent = view.title || '';
  const lupa = SH.stack.length < 2 && !!B.G && UI.cur === 'game' && !!(B.sys.menus && B.sys.menus.lupa && B.sys.menus.lupa(view)); // na primeira tela, a lupa ocupa o lugar do voltar
  $('sheetBack').hidden = lupa; $('sheetFind').hidden = !lupa;
  $('sheetBack').style.visibility = SH.stack.length > 1 ? 'visible' : 'hidden';
  const body = $('sheetBody');
  const st = anim ? 0 : body.scrollTop, foco = !anim && body.contains(document.activeElement) ? [...body.querySelectorAll('button,input,select')].indexOf(document.activeElement) : -1;
  body._fns = [];
  const topo = UI.topo || (h => h), html = B.cola(topo(view.top || '', view)) + UI.items(view.items || [], body._fns) + B.cola(topo(view.bottom || '', view)); // topo: a língua do mundo torto
  body.classList.toggle('leve', !!anim && !lugar && SH.stack.length < 2 && !/ mark"/.test(html)); // menu principal: as linhas lá de baixo só são desenhadas quando a rolagem chega perto (nas telas de dentro não compensou)
  body.innerHTML = html;
  body.classList.remove('anim'); if (anim) { void body.offsetWidth; body.classList.add('anim'); }
  body.scrollTop = st; if (anim) mudou = performance.now();
  if (lugar) voltaLugar(body, lugar);
  if (view.mount) view.mount(body);
  if (foco >= 0 && !body.contains(document.activeElement)) { const x = body.querySelectorAll('button,input,select')[foco]; if (x) x.focus({ preventScroll: true }); }
}

// ---------- modais ----------
const mq = []; let mBusy = false, mVolta = null;
UI.modal = def => new Promise(res => { mq.push({ def, res }); nextModal(); });
UI.modalOpen = () => mBusy;
// popup aberto ou tela cheia de brinquedo (telefone, foto, um dia…: filhas diretas da página com aria-modal). Quem abre tela sozinho espera isto acabar
UI.ocupada = () => !!mBusy || (typeof document !== 'undefined' && document.body ? Array.from(document.body.children || []).some(e => e.getAttribute && e.getAttribute('aria-modal') === 'true') : false);
// popup maior que a tela: o pé esmaece enquanto houver opção mais para baixo
const temMais = () => { const c = $('modalCard'); c.classList.toggle('mais', c.scrollHeight - c.clientHeight - c.scrollTop > 12); };
function nextModal() {
  if (mBusy || !mq.length) return;
  mBusy = true;
  const { def, res } = mq.shift();
  const m = $('modal'), card = $('modalCard');
  let closed = false;
  if (!m.contains(document.activeElement)) mVolta = document.activeElement;
  const foca = () => { if (!card.contains(document.activeElement)) card.focus({ preventScroll: true }); };
  const close = val => {
    if (closed) return; closed = true;
    m.classList.remove('on'); m.setAttribute('aria-hidden', 'true');
    mBusy = false; mudou = performance.now(); res(val);
    nextModal();
    setTimeout(() => { if (!mBusy) devolveFoco(mVolta); }, 0);
  };
  const draw = (d, isRes) => {
    if (card.classList.contains('pop')) { card.classList.remove('pop'); void getComputedStyle(card).animationName; } // recomeça a animação sem medir a página
    card.classList.add('pop');
    const ico = d.av ? B.avatar(d.av) : (d.icon || '');
    const okc = c => { try { return !c.cond || c.cond(); } catch (e) { return false; } };
    const all = (d.choices && d.choices.length ? d.choices : [{ t: 'OK' }]);
    const idx = all.map((c, i) => i).filter(i => okc(all[i]));
    const chs = idx.length ? idx.map(i => all[i]) : [{ t: 'OK' }];
    card.innerHTML = `${ico ? `<div class="m-ico">${ico}</div>` : ''}${d.title ? `<h3 class="m-t" id="mTit">${esc(d.title)}</h3>` : ''}<div class="m-x${isRes ? ' res' : ''}" id="mTxt">${d.html ? B.cola(d.html) : esc(d.text || '')}</div>${d.input ? `<input class="m-in" id="mIn" maxlength="${d.max || 24}" value="${esc(d.value || '')}" placeholder="${esc(d.placeholder || '')}" aria-label="${esc(d.title || 'Resposta')}">` : ''}<div class="m-ch">${chs.map((c, i) => `<button class="btn ${c.cls || (i === 0 && chs.length > 1 && !d.plain ? 'dark' : i === 0 ? 'primary' : '')}" data-c="${i}">${esc(c.t)}${c.sub ? `<small>${esc(c.sub)}</small>` : ''}</button>`).join('')}</div>`;
    card.setAttribute('aria-labelledby', d.title ? 'mTit' : 'mTxt'); mudou = performance.now();
    if (UI.aoDesenhar) UI.aoDesenhar(d, isRes, m, card); // de quem é a vez (js/sys/roda_tela.js)
    requestAnimationFrame(() => { if (closed) return; card.scrollTop = 0; if (m.classList.contains('on')) foca(); temMais(); }); // rolagem, foco e medida juntos, antes de pintar
    const inp = card.querySelector('#mIn');
    if (inp) { setTimeout(() => inp.focus(), 50); inp.addEventListener('keydown', e => { if (e.key === 'Enter') card.querySelector('[data-c="0"]').click(); }); }
    card.querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', async ev => {
      if (cedo(ev)) return;
      B.sfx('tap');
      const c = chs[+b.dataset.c];
      const oi = idx.length ? idx[+b.dataset.c] : 0;
      if (d.input) return close(+b.dataset.c === 0 ? (d.max > 1000 ? inp.value.trim() : B.digitado(inp.value, d.max)) : null); // max gigante: é o código de uma cópia
      if (c.fx) {
        card.querySelectorAll('button').forEach(x => x.disabled = true);
        const G0 = B.G, m0 = G0 ? G0.money : 0; let r;
        try { r = c.fx(); if (r && r.then) { m.classList.remove('on'); mBusy = false; nextModal(); r = await r; while (mBusy) await new Promise(z => setTimeout(z, 50)); mBusy = true; m.classList.add('on'); } } catch (e) { console.error(e); mBusy = true; }
        if (r) {
          const o = typeof r === 'string' ? { t: r } : r;
          if (o.t && !o.nolog) { B.log(o.t, o.c || ''); if (B.diario) B.diario.assunto(d, o); }
          if (o.c && o.c.includes('good')) B.sfx('good'); else if (o.c && o.c.includes('bad')) B.sfx('bad');
          UI.render();
          if (o.next) { draw(o.next, false); return; }
          const din = noBolso(d, c, o, G0, m0);
          draw({ icon: o.icon || d.icon, av: o.av || d.av, title: o.title || d.title, text: o.t, html: din ? (o.html || esc(o.t || '')) + din : o.html, choices: [{ t: 'OK' }] }, true);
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
// resposta que mexeu no bolso sem falar em valor: o cartão do resultado diz quanto
const noBolso = (d, c, o, G, m0) => {
  const v = G && G === B.G && !G.dead ? Math.round(G.money - m0) : 0;
  const tx = [d.text, d.html, c.t, c.sub, o.t, o.html].join(' '), un = B.fmt(5).replace(/[\d\s.,]/g, ''); // un: a moeda deste mundo (batata, pão de queijo)
  return !v || Math.abs(v) < B.price(300) || /R\$|\breais\b/.test(tx) || (un && tx.includes(un)) ? '' : `<span class="m-din">${v < 0 ? '−' : '+'} ${esc(B.fmt(Math.abs(v)))} na conta</span>`;
};
// popup no teclado: 1 a 9 escolhe, setas andam, Enter ou espaço fecha o que só tem um botão, Esc cancela
const teclaModal = e => {
  const card = $('modalCard'), L = [...card.querySelectorAll('[data-c]')], a = document.activeElement, campo = a && /^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName), n = L.length;
  const ir = b => { if (!b) return; e.preventDefault(); if (!e.repeat) b.click(); };
  if (e.key === 'Escape') return ir(n === 1 ? L[0] : /^(cancelar|agora não|não|fechar|voltar|deixa)/i.test(n ? L[n - 1].textContent : '') ? L[n - 1] : null);
  if (campo || e.ctrlKey || e.metaKey || e.altKey) return;
  if (/^[1-9]$/.test(e.key)) return ir(L[e.key - 1]);
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { const i = L.indexOf(a), d = e.key === 'ArrowDown' ? 1 : -1; if (i < 0 && (d > 0 ? card.scrollTop + card.clientHeight < card.scrollHeight - 4 : card.scrollTop > 0)) return; e.preventDefault(); L[i < 0 ? (d > 0 ? 0 : n - 1) : (i + d + n) % n].focus(); return; }
  if (e.key === 'Enter' || e.key === ' ') { if (e.repeat) return e.preventDefault(); if (n === 1 && (a === card || a === document.body)) ir(L[0]); }
};
UI.ask = (title, text, value = '', o = {}) => UI.modal(Object.assign({ icon: o.icon || '✏️', title, text, input: true, value, choices: [{ t: o.ok || 'Confirmar' }, { t: 'Cancelar' }] }, o));
UI.confirm = (title, text, yes = 'Sim', no = 'Cancelar', icon = '❓') => UI.modal({ icon, title, text, choices: [{ t: yes, cls: 'primary' }, { t: no }] }).then(i => i === 0);
UI.info = (title, text, icon = 'ℹ️') => UI.modal({ icon, title, text, choices: [{ t: 'OK' }] });

// o navegador ficou sem espaço para guardar a vida: avisa e entrega o código, que leva tudo para outro lugar. Enquanto nada for salvo, uma tarja fica na tela do jogo e reabre o aviso
let avisouEspaco = false, tarja = null;
const naConta = () => !!(B.cloud && B.cloud.ready && B.cloud.state === 'on');
UI.tarja = () => {
  const s = B.semEspaco === 'cheio' && !naConta(), e = document.getElementById('stats'), L = document.getElementById('log'); if (L) L.classList.toggle('semsv', s); if (!s) { if (tarja) tarja.remove(); tarja = null; return; } if (tarja || !e) return;
  B.css('.semsalvar{flex:none;min-height:44px;margin:0 10px 6px;padding:6px 12px;border-radius:12px;background:var(--sun);color:var(--ink);font:700 14px/1.25 var(--f-b);text-wrap:balance}@media (orientation:landscape) and (max-height:500px){#scr-game>.semsalvar{grid-row:3;align-self:end;z-index:2}#scr-game>#log.semsv{margin-bottom:58px}}');
  tarja = document.createElement('button'); tarja.className = 'semsalvar'; tarja.textContent = '💾 Esta vida não está sendo salva. Toque para guardar'; tarja.onclick = () => { avisouEspaco = false; UI.avisaEspaco('cheio'); }; e.before(tarja);
};
UI.avisaEspaco = (como, antes) => {
  UI.tarja(); if (!como) { avisouEspaco = false; if (antes) UI.toast('Voltou a salvar neste aparelho.', '💾'); return; }
  if (como === 'resumo') { UI.toast('Pouco espaço no navegador: a vida foi salva com o diário resumido.', '💾'); return; }
  if (avisouEspaco) return; avisouEspaco = true;
  const nuvem = naConta();
  const copia = async () => ({ t: await B.sys.seguro.codigo() ? 'Código copiado. Cole num bloco de notas ou mande para você. Para voltar: Ajustes → Abrir uma cópia.' : 'Não deu para copiar por aqui. Tente em Ajustes → Guardar uma cópia.', nolog: true });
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
UI.show = id => { $('app').scrollTop = 0; document.querySelectorAll('.scr').forEach(s => s.classList.toggle('on', s.id === 'scr-' + id)); UI.cur = id; }; // rola antes de trocar: depois, a página seria calculada à toa

// ---------- render principal ----------
// a tela é refeita umas três vezes por ano, quase sempre igual: só escreve o que mudou, senão o navegador mede e pinta tudo de novo
const poe = (e, v) => { if (e.textContent !== v) e.textContent = v; }; // olha o que está escrito, não o que foi pedido: um mundo torto pode ter trocado o texto depois
let lastCount = 0, noToque = null; // noToque: onde o diário estava no toque do +1 ano, lido com a página ainda parada
UI.render = () => {
  const G = B.G; if (!G || UI.cur !== 'game') return;
  const me = G.me, y0 = rolando ? rolando.y : noToque != null ? noToque : $('log')._anos ? $('log').scrollTop : 0; // lido antes de mexer na tela: depois, custaria um cálculo de página inteiro
  const av = $('meAv'), cara = B.avatar(me); if (av._pos !== cara || !av.firstChild) { av.innerHTML = cara; av._pos = cara; }
  poe($('meName'), B.name(me));
  poe($('meSub'), `${B.anos(me.age).replace(" ", "\u00a0")}\u00a0· ${UI.status()}`);
  const mo = $('meMoney'), din = G.money - (UI.segredo ? UI.segredo() : 0); poe(mo, B.fmt(din)); mo.classList.toggle('neg', din < 0); // UI.segredo: quanto ainda não foi contado (o comercial em invencao.js)
  // atributos
  const st = $('stats');
  const icons = { hap: '😊', hea: '❤️', int: '🧠', look: '✨' };
  if (!st.children.length) {
    st.innerHTML = Object.keys(B.STATS).map(k => `<div class="st" id="st-${k}" role="img"><span class="lb"><i>${icons[k]}</i><em>${B.STATS[k]}</em></span><span class="tr"><span class="fl"></span></span><span class="pc"></span></div>`).join('') + `<div class="chips" id="chips"></div>`;
  }
  for (const k of Object.keys(B.STATS)) {
    const v = me[k], row = $('st-' + k);
    row.querySelector('.fl').style.transform = `translateX(${(v - 100) / 2}%)`; // desliza em vez de mudar a largura: não refaz a página a cada quadro
    row.querySelector('.fl').style.background = barColor(v);
    const diz = `${B.STATS[k]} ${v}%`; poe(row.querySelector('.pc'), v + '%'); if (row.getAttribute('aria-label') !== diz) row.setAttribute('aria-label', diz);
  }
  const chips = [];
  if (G.prison) chips.push(/Socioeducativo/.test(G.prison.name || '') ? `🏫 Na unidade · ${B.anos(G.prison.left)}` : `⛓️ Pres${B.o()} · ${B.anos(G.prison.left)}`);
  if (G.fame > 0) chips.push(`⭐ Fama ${G.fame}%`);
  if (G.followers > 999) chips.push(`📱 ${B.short(G.followers)} seguidores`);
  const doe = G.dis.filter(d => (B.DISEASES[d.id] || {}).hit > 0).length; // miopia, acne e calvície não contam como doença
  if (doe) chips.push(`🤒 ${doe === 1 ? '1 doença' : doe + ' doenças'}`);
  if (G.edu.loan > 0) chips.push(`🎓 FIES ${B.fmt(G.edu.loan)}`);
  if (G.flags.wanted) chips.push('🚨 Procurad' + B.o());
  const ch = $('chips'), etq = chips.map(c => `<span class="chip">${esc(c)}</span>`).join('');
  if (ch._pos !== etq || ch.children.length !== chips.length) { ch.innerHTML = etq; ch._pos = etq; } // vida pronta põe a etiqueta dela aqui depois
  ch.style.display = chips.length ? '' : 'none';
  // deltas
  const d = G._deltas || {};
  for (const k of Object.keys(B.STATS)) if (d[k]) floatDelta($('st-' + k), d[k]);
  if (d.money && Math.abs(d.money) >= 1) { if (d.money > 0) B.sfx('coin'); }
  G._deltas = {};
  // botão
  const ab = $('btnAge');
  ab.classList.toggle('wait', !!G._queue.length || !!G.dead);
  // diário
  renderLog(y0);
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
  if (B.sys.comedia && B.sys.comedia.ativo(G)) L.push('comediante');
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
const topoDoAno = L => { const y = L.lastElementChild; if (y) L.scrollTop += y.getBoundingClientRect().top - L.getBoundingClientRect().top - 1; };
const mostraLinha = L => { const u = L.querySelector('.yr:last-child .li:last-child'); if (!u) return; const f = u.getBoundingClientRect().bottom + 10 - L.getBoundingClientRect().bottom; if (f > 0) L.scrollTop += f; };
// altura provável de um ano, para o navegador pular o que está fora da tela sem a rolagem dar saltos (regra .yr no css)
const NR = () => B.sys && B.sys.narrador && B.sys.narrador.li && B.sys.narrador; // linha contada por um narrador (it.nr, js/sys/narrador.js)
const altura = b => b.items.reduce((s, it) => s + 6 + 22 * Math.ceil((it.nr && NR() ? NR().tam(it) : String(it.t).length + (it.h ? it.h.length + 2 : 0)) / 42), 33);
const linhaHtml = it => { const h = `${it.h ? `<b class="li-h">${esc(it.h)}${/[?…]$/.test(it.h) ? '' : '.'}</b> ` : ''}${esc(B.sys && B.sys.hoje && B.sys.hoje.linha ? B.sys.hoje.linha(it) : it.t)}`; return it.nr && NR() ? NR().li(it, h) : h; };
// o ano em pedaços: a = abertura (dobrado ou não), h = altura, n = linhas a mais, t = título, l = cada linha
const anoPartes = (b, D, n, novas, m = D ? D.mel(b, n + b.items.length > novas) : -1) => ({ m, h: m < 0 ? altura(b) : 97, n: b.items.length - 1, t: `<b>${b.age === 0 ? 'Nascimento' : B.anos(b.age)}</b>`, y: b.year,
  l: b.items.map((it, i) => `<div class="li ${it.c || ''}${D ? D.cls(b.items, i) : ''}${n + i >= novas ? ' new' : ''}${i === m ? ' mel' : ''}${it.nr && NR() ? ' nr' : ''}">${linhaHtml(it)}</div>`) });
const anoHtml = p => `<div class="yr${p.m < 0 ? '' : ' dob'}" style="--h:${p.h}px"><div class="yr-h" role="button" tabindex="0" aria-expanded="${p.m < 0}">${p.t}<small data-n="${p.n}">${p.y}</small></div>${p.l.join('')}</div>`;
// o último ano, quando só ganhou linha no fim, fica onde está: tira a marca de nova e acrescenta o que falta. O que deixou de ser o último é refeito: remendado, a tela parava até 57 px fora do lugar
const NOVA = /^(<div class="li[^">]*?) new(?=[ "])/, semNova = s => s.replace(NOVA, '$1');
const remenda = (el, a, p) => {
  const F = el.children, k = a.l.length; if (a.m >= 0 || p.m >= 0 || a.t !== p.t || a.y !== p.y || p.l.length < k || F.length !== k + 1) return false;
  for (let i = 0; i < k; i++) if (NOVA.test(p.l[i]) || semNova(a.l[i]) !== p.l[i]) return false;
  for (let i = 0; i < k; i++) if (NOVA.test(a.l[i])) F[i + 1].classList.remove('new');
  if (a.h !== p.h) el.setAttribute('style', `--h:${p.h}px`);
  if (a.n !== p.n) F[0].querySelector('small').dataset.n = p.n;
  if (p.l.length > k) el.insertAdjacentHTML('beforeend', p.l.slice(k).join(''));
  return true;
};
// só redesenha o ano que mudou: refazer a vida inteira a cada linha custava mais que todo o resto do +1 ano
let rolando = null; // rolagem do diário marcada para o próximo quadro: { y: onde estava, f: o que fazer }
function renderLog(y0) {
  const D = B.diario;
  if (D && D.noAno()) return; // o ano ainda está sendo escrito: desenha quando fechar
  const G = B.G, L = $('log');
  const total = G.log.reduce((s, b) => s + b.items.length, 0);
  const novas = lastCount === 0 || lastCount > total ? total : lastCount;
  const anoNovo = L._len !== G.log.length || !L.firstChild, changed = total !== lastCount || anoNovo;
  lastCount = total; L._len = G.log.length;
  if (!changed) return;
  const rola = anoNovo || anoFixo ? topoDoAno : mostraLinha;
  const ant = L._anos && L._anos.log === G.log && L.children.length === L._anos.size ? L._anos : null, anos = new Map(), muda = [];
  anos.log = G.log;
  let n = 0; const fim = G.log[G.log.length - 1];
  for (const b of G.log) {
    const v = [n + b.items.length > novas]; for (const it of b.items) v.push(it.t, it.c, it.k, it.h, it.nr && it.nr[1]);
    const e = ant && ant.get(b);
    if (e && !v[0] && v.length === e.v.length && v.every((x, i) => x === e.v[i])) anos.set(b, e);
    else { const p = anoPartes(b, D, n, novas), x = { v, el: null, p: v[0] ? p : null }; anos.set(b, x); muda.push([x, p, e, b === fim]); } // p: só enquanto o ano ainda pode mudar
    n += b.items.length;
  }
  if (!ant) { L.innerHTML = muda.map(m => anoHtml(m[1])).join(''); let el = L.firstElementChild; for (const x of anos.values()) { x.el = el; el = el.nextElementSibling; } }
  else {
    for (const [b, e] of ant) if (!anos.has(b)) e.el.remove();
    for (const [x, p, e, u] of muda) { if (u && e && e.p && remenda(e.el, e.p, p)) { x.el = e.el; continue; } const html = anoHtml(p); if (e) { e.el.insertAdjacentHTML('afterend', html); x.el = e.el.nextElementSibling; e.el.remove(); } else { L.insertAdjacentHTML('beforeend', html); x.el = L.lastElementChild; } }
  }
  L._anos = anos;
  // tudo no mesmo quadro, antes de pintar: a página é medida uma vez só, com o diário e o popup já no lugar
  if (rolando) { rolando.f.push(rola); return; }
  rolando = { y: y0, f: [rola] };
  requestAnimationFrame(() => { const r = rolando; rolando = null; L.scrollTop = r.y; r.f.forEach(f => f(L)); });
}
UI.resetLog = () => { const L = $('log'); L.setAttribute('aria-live', 'off'); setTimeout(() => L.setAttribute('aria-live', 'polite'), 1500); lastCount = 0; $('log').innerHTML = ''; $('log')._len = -1; $('log')._anos = null; $('stats').innerHTML = ''; };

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
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${esc('Gráfico da vida inteira: ' + series.map(s => { const v = hist.map(s.get), n = x => Math.round(x) + (s.max === 100 ? '%' : ''); return s.name + (s.max === 100 ? ` começou em ${n(v[0])} e está em ${n(v[v.length - 1])}` : v[v.length - 1] > v[0] ? ' subiu' : v[v.length - 1] < v[0] ? ' caiu' : ' ficou igual'); }).join(', '))}">${out}</svg><div class="lg">${series.map(s => `<span><i style="background:${s.c}"></i>${esc(s.name)}</span>`).join('')}</div>`;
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
  $('modalCard').addEventListener('scroll', temMais, { passive: true });
  window.addEventListener('resize', temMais); // girar o celular ou a barra do navegador muda o que cabe
  if (window.ResizeObserver) new ResizeObserver(() => temMais()).observe($('modalCard'));
  const find = document.createElement('button');
  find.id = 'sheetFind'; find.className = 'ib'; find.hidden = true; find.textContent = '🔎'; find.setAttribute('aria-label', 'Buscar em todos os menus');
  $('sheetBack').after(find);
  find.addEventListener('click', () => { B.sfx('tap'); UI.push(B.sys.menus.viewBusca); });
  $('sheetBack').addEventListener('click', () => { B.sfx('tap'); UI.back(); });
  $('sheetClose').addEventListener('click', () => { B.sfx('tap'); UI.close(); });
  document.querySelector('.sheet-scrim').addEventListener('click', UI.close);
  let dedo = false; // por último a pessoa usou o mouse ou o dedo: o foco que voltou para um botão do menu não rouba o espaço do +1 ano
  document.addEventListener('pointerdown', () => { dedo = true; }, true);
  document.addEventListener('keydown', e => {
    if (e.key === 'Tab') dedo = false;
    if (mBusy) { if ($('modal').classList.contains('on') && !e.defaultPrevented) teclaModal(e); return; }
    if (e.key === 'Escape' && UI.sheetOpen() && !$('mini').classList.contains('on')) UI.back();
    if (e.repeat && (e.key === ' ' || e.key === 'Enter') && document.activeElement === $('btnAge')) e.preventDefault(); // tecla segurada não faz os anos voarem
    if (!e.repeat && (e.key === ' ' || e.key === 'Enter') && UI.cur === 'game' && !UI.sheetOpen() && !mBusy) { const a = document.activeElement, solto = dedo && e.key === ' ' && a !== $('btnAge') && $('scr-game').contains(a); if (a === document.body || solto) { e.preventDefault(); if (solto) a.blur(); UI.age(); } }
  });
  $('btnAge').addEventListener('click', e => UI.age(e)); // pacote que chega depois também embrulha UI.age
  document.querySelectorAll('#dock [data-tab]').forEach(b => b.addEventListener('click', e => {
    if (cedo(e)) return;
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
let ultAno = 0;
UI.age = async e => {
  if (cedo(e) || (e && e.isTrusted && e.detail > 0 && e.timeStamp - ultAno < 300)) return; // toque duplo no +1 vale um ano só
  const G = B.G;
  if (!G || G.dead || G._queue.length || mBusy || pumping || $('mini').classList.contains('on')) return;
  if (e && e.timeStamp) ultAno = e.timeStamp;
  if (B.espera && B.espera(() => UI.age())) return; // o jogo ainda está chegando (js/core.js)
  noToque = $('log')._anos ? $('log').scrollTop : null;
  B.sfx('age'); vib(12);
  const ab = $('btnAge'); ab.classList.remove('pulse');
  anoFixo = true; // até o último popup do ano (UI.pump desliga)
  try { if (!B.umAno) B.ageUp(); else if (!B.umAno(() => UI.age())) { anoFixo = false; return; }
    UI.render(); } finally { noToque = null; }
  const fim = UI.pump();
  if (!B.meta.tut && G.me.age > 2 && fim) fim.then(() => { if (B.G === G && !G.dead && !UI.sheetOpen() && UI.cur === 'game') B.sys.dreams.tutorial(); }); // as dicas ficam para depois do berço, no fim de um ano
};

})();
