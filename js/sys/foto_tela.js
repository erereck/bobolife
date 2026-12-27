/* BoboLife — A foto de todo ano (prefixo oh_): a tela. Arrumar (uma troca de lugar), bater (uma vez só), a foto pronta e a parede com todas, deslizando.
   OH.tela() abre a parede, ou o sofá se ainda não há foto · OH.tela('foto') vai direto para o sofá · OH.tela('fim') é a parede de quem já morreu.
   Largar antes de bater não perde nada: a foto só existe depois do toque. Regras: foto.js. Desenho: foto_arte.js. */
'use strict';
(function () {
const B = window.B, OH = B && B.sys && B.sys.foto, A = B && B.sys && B.sys.fotoArte;
if (!OH || !A || !A.cena || typeof document === 'undefined' || !document.addEventListener || !document.head) return;
const X = B.sys.fotoTxt, esc = s => B.esc(String(s == null ? '' : s)), tap = () => B.sfx('tap'), hash = A.hash;
const calmo = () => { try { const m = document.documentElement.dataset.mov; if (m) return m === 'menos'; return !!window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
const clique = () => { try { B.som.tone(1900, 0.03, 'square', 0.05, 0); B.som.tone(900, 0.05, 'square', 0.05, 0.07); } catch (e) { } };
const papel = (svg, leg, o = {}) => `<figure class="oh-p${o.c || ''}"><div class="oh-q">${svg}</div><figcaption>${leg}</figcaption></figure>`;
let aberto = null;
OH.tela = (modo, op) => {
  const G = B.G; if (!G || !G.me || (G.dead && modo !== 'fim')) return false; if (aberto) aberto();
  const tela = document.createElement('div'), antes = document.activeElement, outros = [...document.body.children].filter(e => !e.inert && !/^(SCRIPT|STYLE|LINK)$/.test(e.tagName)), quieto = calmo();
  tela.className = 'oh-tela' + (quieto ? ' oh-calmo' : ''); tela.setAttribute('role', 'dialog'); tela.setAttribute('aria-modal', 'true'); tela.setAttribute('aria-label', 'A foto da família'); tela.tabIndex = -1;
  tela.innerHTML = '<div class="oh-topo"><h2></h2><button type="button" class="oh-x" aria-label="Fechar"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="oh-palco"></div><div class="oh-pe"><div class="oh-leg" aria-live="polite"></div><div class="oh-bt"></div></div>';
  document.body.appendChild(tela); outros.forEach(e => { e.inert = true; });
  const $ = q => tela.querySelector(q), palco = $('.oh-palco'), leg = $('.oh-leg'), bt = $('.oh-bt'), h2 = $('h2'); let morto = false, mudou = 0, anda = 0, bateu = null, desde = 0, toca = 0, passo = 0;
  const botoes = L => { bt.innerHTML = ''; desde = performance.now(); L.filter(Boolean).forEach(([t, f, c]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'oh-b' + (c ? ' ' + c : ''); b.innerHTML = c === 'oh-disp' ? `<i></i><span>${esc(t)}</span>` : esc(t); b.onclick = () => { if (!morto && performance.now() - desde > 260) f(b); }; bt.appendChild(b); }); tela.focus({ preventScroll: true }); };
  const etapa = k => { tela.dataset.e = k; cancelAnimationFrame(anda); clearTimeout(toca); clearTimeout(passo); bateu = null; palco.className = 'oh-palco oh-e-' + k; };

  // 1. arrumar: duas pessoas trocam de lugar, uma vez
  const arruma = () => {
    posa(OH.pronta(G, op || {})); op = null;
  };
  const posa = D => {
    let sel = null, trocou = D.po != null; etapa('arruma'); h2.textContent = D.t; tela.classList.toggle('oh-noite', /^(nat|jun|luz)$/.test(D.oc[0]));
    const quem = i => (i < 0 ? D.ft.r : D.L[i].r), pinta = () => {
      palco.innerHTML = `<div class="oh-q">${A.cena(OH.desenho(G, D, null))}${trocou ? '' : D.L.map((e, i) => { const L = A.lugar(e.s, e.a), t = Math.max(50, 54 * L.k); return `<button type="button" class="oh-alvo${sel === i ? ' on' : ''}" data-i="${i}" style="left:${(L.x / 3.6).toFixed(2)}%;top:${(L.y / 3.4).toFixed(2)}%;width:${(t / 3.6).toFixed(2)}%" aria-pressed="${sel === i}" aria-label="${esc(e.r[0] === 'me' ? 'Você' : OH.nome(G, e.r))}"></button>`; }).join('')}</div>`;
      palco.querySelectorAll('.oh-alvo').forEach(b => { b.onclick = () => escolhe(+b.dataset.i); });
    };
    const fala = t => { leg.innerHTML = `<p>${esc(t)}</p>` + (D.ft ? `<button type="button" class="oh-cam${sel === -1 ? ' on' : ''}"${trocou ? ' disabled' : ''} aria-pressed="${sel === -1}">📷 <span>Quem bate: <b>${esc(D.ft.r[0] === 'me' ? 'você' : OH.nome(G, D.ft.r))}</b></span></button>` : D.po != null ? '' : '<p class="oh-m">📷 No automático, em cima de uma pilha de livros.</p>') + (trocou ? '' : '<p class="oh-m">Toque em dois para trocar de lugar. Só dá uma vez.</p>'); const c = leg.querySelector('.oh-cam'); if (c && !trocou) c.onclick = () => escolhe(-1); };
    let dito = D.g; const escolhe = i => {
      if (trocou) return; tap(); if (sel === i) { sel = null; pinta(); return fala(dito); } if (sel == null) { sel = i; pinta(); return fala(`${i < 0 ? 'A câmera' : quem(i)[0] === 'me' ? 'Você' : quem(i)[1]} troca com quem?`); }
      const r = OH.troca(G, D, sel, i); sel = null; if (r && r.ok) { trocou = true; B.sfx('pop'); } dito = (r && r.t) || D.g; pinta(); fala(dito);
    };
    pinta(); fala(dito); botoes([['Todo mundo pronto', () => { B.sfx('pop'); quieto ? tres(D) : vale(D); }, 'oh-c']]);
  };

  // 2. bater: o relógio anda, cada um faz a sua, e o toque é um só
  const vale = D => {
    etapa('bate'); const d = OH.desenho(G, D, null, 1); palco.innerHTML = `<div class="oh-q oh-mira">${A.viva(d)}<div class="oh-grito" aria-hidden="true"></div></div>`; const TR = A.TR.slice(0, D.L.length), svg = palco.querySelector('svg'), GS = D.L.map((e, i) => { const g = svg.querySelector(`[data-i="${i}"]`), o = {}, t = {}; g.querySelectorAll('[data-o]').forEach(q => { o[q.dataset.o] = q; }); svg.querySelectorAll(`[data-t="${i}"]`).forEach(q => { t[q.dataset.c] = q; }); return { g, o, t, m: g.querySelector('.oh-m'), k: g.querySelector('.oh-g'), l: g.querySelector('[data-b=l]'), r: g.querySelector('[data-b=r]'), c: '.' }; }), fr = svg.querySelector('.oh-fr'), pb = svg.querySelector('.oh-bi'), gr = palco.querySelector('.oh-grito'), vb = pb && [A.bicho(d.b), A.bicho(d.b, { v: 1 })].map(s => `<g transform="translate(${d.b.x} ${d.b.y})">${s}</g>`);
    svg.querySelectorAll('.oh-r').forEach((g, i) => { g.style.animationDelay = -(hash(i + 'r' + D.y) % 30) / 10 + 's'; });
    const usa = (S, c, i) => { if (S.c === c) return; const k0 = S.o[S.c], t0 = S.t[S.c]; if (k0) k0.setAttribute('display', 'none'); if (t0) t0.setAttribute('display', 'none'); const k = TR[i].T[c] || {}, L = TR[i].L; if (S.o[c]) S.o[c].removeAttribute('display'); if (S.t[c]) S.t[c].removeAttribute('display'); for (const [q, n] of [[S.l, k.nl], [S.r, k.nr]]) if (n) q.setAttribute('display', 'none'); else q.removeAttribute('display'); if (k.tr) S.k.setAttribute('transform', k.tr); else S.k.removeAttribute('transform'); S.m.setAttribute('transform', (k.fora ? `translate(${(k.fora * (L.x < 180 ? L.x + 10 : 370 - L.x)).toFixed(1)} 0) ` : '') + TR[i].tr); S.g.classList.toggle('oh-tr', !!k.treme); S.c = c; };
    let t0 = performance.now(), visto = t0, ult = -1, frs = '', pv = -1, gt = ''; const TQ = OH.TQ, s0 = hash(D.y + 'g'), LIM = TQ * 3;
    const quadro = () => {
      if (morto) return; const ag = performance.now(); if (ag - visto > 800) t0 += ag - visto; visto = ag; /* saiu do jogo e voltou: ninguém bateu por você */ const T = (ag - t0) / OH.DT; if (T >= LIM) return foto(D, 40.5, X.AUTO[s0 % X.AUTO.length]); const v = Math.floor(T / TQ), t = T % TQ, j = Math.floor(t);
      if (j !== ult) {
        ult = j; const f0 = OH.passa(D, t); d.g.forEach((q, i) => { q.c = D.L[i].t[j]; usa(GS[i], q.c, i); }); if (pb) { const w = D.b.t[j] === 'v' ? 1 : 0; if (w !== pv) { pv = w; pb.innerHTML = vb[w]; } if (f0 && /^(rb|fo)$/.test(f0[0])) pb.setAttribute('display', 'none'); else pb.removeAttribute('display'); }
        const g = j >= 28 && j < 44 ? X.TRES[(s0 + v) % X.TRES.length][(j - 28) >> 2] : j >= 4 && j < 13 ? X.GRITO[(s0 + v * 5) % X.GRITO.length] : j >= 17 && j < 25 ? X.DEPOIS[(s0 + v * 3) % X.DEPOIS.length] : ''; if (g !== gt) { gt = g; gr.textContent = g; gr.className = 'oh-grito' + (g ? ' on' : '') + (j >= 28 ? ' oh-tres' : ''); }
      }
      const p = OH.passa(D, t), k = p ? p.join() : ''; if (k !== frs) { frs = k; const torto = p && p[0] === 'to'; svg.style.transform = torto ? `rotate(${p[1] % 2 ? -8 : 8}deg) scale(1.09)` : ''; fr.innerHTML = p && !torto ? A.FRENTE[p[0]](p[1], d) : ''; }
      anda = requestAnimationFrame(quadro);
    };
    bateu = () => { if (performance.now() - t0 < 500) return; foto(D, ((performance.now() - t0) / OH.DT) % TQ); };
    leg.innerHTML = `<p class="oh-m">${esc(X.POSE[s0 % X.POSE.length])}</p>`; botoes([['Bater a foto', () => bateu && bateu(), 'oh-disp']]); quadro();
  };
  const tres = D => { // movimento reduzido: três instantes parados
    etapa('tres'); const T = [9, 22, 39].map(a => [a, a + 1, a + 2, a + 3].sort((p, q) => hash(D.y + '|' + p) - hash(D.y + '|' + q))[0]); palco.innerHTML = '<div class="oh-tri">' + T.map((t, i) => `<button type="button" class="oh-ins" data-t="${t}" aria-label="${['Antes da contagem', 'No meio', 'No três'][i]}">${A.cena(OH.desenho(G, D, t))}<span>${['Antes da contagem', 'No meio', 'No três'][i]}</span></button>`).join('') + '</div>';
    leg.innerHTML = '<p>Qual das três?</p><p class="oh-m">Só uma vai para a parede.</p>'; botoes([]); palco.querySelectorAll('.oh-ins').forEach(b => { b.onclick = () => foto(D, +b.dataset.t); }); palco.querySelector('.oh-ins').focus({ preventScroll: true });
  };

  // 3. a foto que saiu
  const foto = (D, t, porque) => {
    if (morto) return; etapa('foto'); clique(); const f = OH.bate(G, D, t); mudou = 1; B.save(); h2.textContent = ''; const po = f.po != null ? G.oh.f[f.po] : null;
    palco.innerHTML = '<div class="oh-flash"></div>' + (po ? `<div class="oh-par">${papel(A.cena(OH.dados(G, po)), `<b>${po.y}</b>`)}${papel(A.cena(OH.dados(G, f)), `<b>${f.y}</b>`)}</div>` : papel(A.cena(OH.dados(G, f)), `<b>${esc(OH.titulo(G, f))}, ${f.y}</b>`, { c: ' oh-nova' }));
    leg.innerHTML = `${porque ? `<p class="oh-m">${esc(porque)}</p>` : ''}<p class="oh-l">${esc(f.l)}</p><p class="oh-m">${esc(OH.miuda(f))}</p>${D.nota ? `<p class="oh-n">${esc(D.nota)}</p>` : ''}`;
    botoes([['Pôr na parede', () => { tap(); parede(OH.batidas(G).length - 1); }, 'oh-c m'], ['Mandar', b => manda(b, po ? [po, f] : [f]), 'm']]); if (D.v.length) try { B.som.tone(392, 0.9, 'sine', 0.03, 0.3); B.som.tone(330, 1.2, 'sine', 0.03, 0.6); } catch (e) { }
  };

  // 4. a parede
  const parede = (ini, fica) => {
    etapa('parede'); const s = OH.st(G), F = s.f.slice(), H = OH.antes(G), batidas = OH.batidas(G), fim = modo === 'fim' || G.dead; h2.textContent = F.length || !H ? 'A foto de todo ano' : `A última de ${s.h.n}`; tela.classList.remove('oh-noite');
    const S = (H ? [{ h: 1, y: s.h.f.y, svg: A.cena(H), l: OH.T(G, X.HERDA[s.sd % X.HERDA.length], { x: { N: s.h.n } }), t: OH.titulo(G, s.h.f) }] : []).concat(F.map(f => (f.z ? { f, y: f.y, z: 1, svg: A.quadroVazio(), l: f.z, t: 'Sem foto' } : { f, y: f.y, svg: A.cena(OH.dados(G, f)), l: f.l, t: OH.titulo(G, f), m: OH.miuda(f) })));
    let at = ini == null ? S.length - 1 : ini < 0 ? 0 : S.findIndex(q => q.f === batidas[ini]); if (at < 0) at = S.length - 1; if (fim && ini == null) at = 0;
    palco.innerHTML = `<div class="oh-fila" tabindex="0" role="group" aria-label="As fotos, em ordem">${S.map(q => papel(q.svg, `<b>${esc(q.t)}, ${q.y}</b><span>${esc(q.l)}</span>${q.m ? `<small>${esc(q.m)}</small>` : ''}`, { c: q.z ? ' oh-vazia' : '' })).join('')}</div><div class="oh-anos">${S.map((q, i) => `<button type="button" data-i="${i}" aria-label="Foto de ${q.y}"${q.z ? ' class="z"' : ''}>${q.y}</button>`).join('')}</div>`;
    const fila = palco.querySelector('.oh-fila'), P = [...fila.children], N = [...palco.querySelectorAll('.oh-anos button')], vai = (i, seco) => { const p = P[i]; if (p) fila.scrollTo({ left: p.offsetLeft - (fila.clientWidth - p.offsetWidth) / 2, behavior: seco || quieto ? 'auto' : 'smooth' }); };
    const acoes = () => {
      const q = S[at], h = q && q.f && !fim ? OH.detalhe(G, q.f) : null, po = !fim && OH.podePose(G), dev = !fim && OH.devida(G), L = [];
      if (h) L.push(['Reparar no fundo desta', () => { tap(); repara(q.f); }]); if (po) L.push([`Refazer a de ${s.f[po.i].y} com ${po.p.first.split(' ')[0]}`, () => { B.sfx('pop'); posa(OH.pronta(G, { po })); }]);
      if (batidas.length > 1) L.push(['Ver os anos passarem', () => { tap(); filme(S, vai); }, 'm']); if (batidas.length) L.push([batidas.length > 1 ? 'Mandar todas' : 'Mandar para a família', b => manda(b, batidas), (fim ? 'oh-c' : '') + (batidas.length > 1 ? ' m' : '')]);
      if (dev) L.unshift(['Tirar outra', () => { B.sfx('pop'); arruma(); }, 'oh-c']); const k = L.map(x => x[0]).join('|'); if (bt.dataset.k === k && bt.children.length) return; bt.dataset.k = k; botoes(L); };
    const marca = () => { N.forEach((b, i) => { if (i === at) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }); P.forEach((p, i) => p.classList.toggle('on', i === at)); const b = N[at], c = b && b.parentNode; if (c) c.scrollLeft = b.offsetLeft - (c.clientWidth - b.offsetWidth) / 2; acoes(); };
    bt.dataset.k = ''; const C = fim || batidas.length >= 3 ? OH.contas(G) : []; leg.innerHTML = C.map(t => `<p class="oh-ct">${esc(t)}</p>`).join('') || (S.length ? '' : '<p>A parede tem um prego e nenhuma foto.</p>'); vai(at, 1); marca();
    fila.onscroll = () => { const m = fila.scrollLeft + fila.clientWidth / 2; let b = 0, d = 1e9; P.forEach((p, i) => { const e = Math.abs(p.offsetLeft + p.offsetWidth / 2 - m); if (e < d) { d = e; b = i; } }); if (b !== at) { at = b; marca(); } };
    N.forEach((b, i) => { b.onclick = () => { tap(); vai(i); }; }); tela._vai = d => { const i = Math.max(0, Math.min(S.length - 1, at + d)); vai(i); }; if (fica) return;
  };
  const filme = (S, vai) => { // no mesmo enquadramento, uma por cima da outra: o sofá fica, a vida passa
    etapa('filme'); const L = S.filter(q => !q.h); palco.innerHTML = `<div class="oh-p oh-rolo"><div class="oh-q">${L.map(q => `<div>${q.svg}</div>`).join('')}</div><figcaption><b></b></figcaption></div>`; const D = [...palco.querySelectorAll('.oh-q>div')], y = palco.querySelector('b'); leg.innerHTML = ''; let i = -1;
    const segue = () => { if (morto) return; i++; if (i >= L.length) { passo = setTimeout(() => parede(), 900); return; } D.forEach((e, j) => e.classList.toggle('on', j === i)); y.textContent = `${L[i].y}, ${B.anos(L[i].f.a)}`; try { B.som.tone([392, 440, 494, 523, 587, 659, 698, 784, 880][i % 9], 0.7, 'sine', 0.03, 0); } catch (e) { } passo = setTimeout(segue, L[i].z ? 900 : 1500); };
    botoes([['Voltar para a parede', () => { tap(); parede(); }]]); segue();
  };
  const FOCO = f => { const L = f.dm ? A.lugar(f.dm, 30) : null; return { jan: [298, 44], esp: [180, 58], qd: [180, 58], mal: [290, 282], sap: [140, 282], car: [180, 236], mao: L ? [L.x + 14, L.y + 22] : [180, 170] }[f.d] || [66, 58]; };
  const repara = f => {
    const h = OH.repara(G, f), rel = OH.detalhe(G, f)[0] === 'rel', [x, y] = rel ? [66, 58] : FOCO(f), i = OH.batidas(G).indexOf(f); etapa('repara'); h2.textContent = `A foto de ${f.y}`; const w = !rel && /^(jan|car|sap)$/.test(f.d) ? 104 : 132, k = 340 / 360, cx = Math.max(0, Math.min(360 - w, x - w / 2)), cy = Math.max(0, Math.min(340 - w * k, y - w * k / 2));
    palco.innerHTML = papel(A.cena(OH.dados(G, f), { vb: `${cx.toFixed(1)} ${cy.toFixed(1)} ${w} ${(w * k).toFixed(1)}` }), `<b>${esc(h.t)}</b>`, { c: ' oh-lupa' }); leg.innerHTML = `<p>${esc(h.x)}</p>`;
    botoes(h.o.map(([t, fx]) => [t, () => { B.sfx('pop'); const r = fx(); mudou = 1; B.save(); leg.innerHTML = `<p>${esc(r)}</p>`; leg.scrollTop = 0; botoes([['Pendurar de volta', () => { tap(); parede(i); }, 'oh-c']]); }]));
  };

  // a imagem que se manda
  const quebra = (t, n) => { const L = ['']; String(t).split(' ').forEach(w => { if ((L[L.length - 1] + ' ' + w).length > n && L[L.length - 1]) L.push(w); else L[L.length - 1] += (L[L.length - 1] ? ' ' : '') + w; }); return L; };
  const tx = (t, x, y, z, c, o = '') => `<text x="${x}" y="${y}" font-size="${z}" font-family="Fredoka,Nunito,sans-serif" fill="${c}"${o}>${esc(t)}</text>`;
  const quadroImg = (f, x, y, w, z, n) => { const h = Math.round((w - 28) * 340 / 360), L = quebra(f.l, n), alto = h + 28 + z * 1.7 + L.length * z * 1.22 + z * 0.7, u = 'ohc' + f.y + x; return { h: alto, s: `<rect x="${x}" y="${y}" width="${w}" height="${alto}" rx="6" fill="#fffdf7"/><clipPath id="${u}"><rect width="360" height="340"/></clipPath><g transform="translate(${x + 14} ${y + 14}) scale(${((w - 28) / 360).toFixed(4)})"><g clip-path="url(#${u})">${A.miolo(OH.dados(G, f))}</g></g>` + tx(`${OH.titulo(G, f)}, ${f.y}`, x + 18, y + h + 14 + z * 1.35, z * 1.08, '#2b2230', ' font-weight="600"') + L.map((l, i) => tx(l, x + 18, y + h + 14 + z * (2.75 + i * 1.22), z, '#5f5768')).join('') }; };
  const manda = async (b, F) => {
    if (b.disabled) return; const era = b.textContent, dentro = !!(window.claude || window.top !== window), some = v => { if (dentro) { tela.hidden = v; outros.forEach(e => { e.inert = !v; }); } }; let r = ''; b.disabled = true; b.textContent = 'Revelando…'; tap(); await new Promise(z => setTimeout(z, 30)); try {
      const W = 1080, um = F.length === 1; let y = 40, s = ''; if (!um) { s += tx('A foto de todo ano', 44, 92, 58, '#2b2230', ' font-weight="700"') + tx(`Família ${G.me.last || G.me.first}, de ${F[0].y} a ${F[F.length - 1].y}. O mesmo sofá.`, 46, 138, 30, '#5f5768'); y = 172; }
      if (um) { const q = quadroImg(F[0], 40, y, W - 80, 40, 46); s += q.s; y += q.h + 40; } else for (let i = 0; i < F.length;) { const so = F.length % 2 && i === F.length - 1, w = so ? W - 80 : 490, L = (so ? [F[i]] : [F[i], F[i + 1]]).map((f, k) => quadroImg(f, 40 + k * 510, y, w, so ? 34 : 24, so ? 54 : 37)); s += L.map(q => q.s).join(''); y += Math.max(...L.map(q => q.h)) + 24; i += so ? 1 : 2; }
      if (!um) { y += 40; for (const c of OH.contas(G)) for (const l of quebra(c, 62)) { s += tx(l, 46, y, 32, '#2b2230'); y += 42; } y -= 18; } const h = Math.ceil(y + 6), svg = `<svg viewBox="0 0 ${W} ${h}" fill="none" stroke-linecap="round" stroke-linejoin="round"><rect width="${W}" height="${h}" fill="#e7d9c0"/>${s}</svg>`, cv = await B.svgImg(svg, W, h); some(true); r = await B.mandaImg(cv, um ? `foto-da-familia-${F[0].y}.png` : 'a-foto-de-todo-ano.png', um ? `${OH.titulo(G, F[0])}, ${F[0].y}. ${F[0].l}` : `${F.length} fotos no mesmo sofá, de ${F[0].y} a ${F[F.length - 1].y}. Repare no relógio.`);
    } catch (e) { console.error('foto: imagem', e); r = 'erro'; } some(false); if (morto) return; b.disabled = false; b.textContent = { baixou: 'Imagem salva', mandou: 'Foi', erro: 'Não deu. Tire um print' }[r] || era; setTimeout(() => { b.textContent = era; }, 2600);
  };

  const tecla = e => {
    if (tela.hidden) return; e.stopPropagation(); const E = tela.dataset.e;
    if (e.key === 'Escape') { e.preventDefault(); return fecha(); } if (E === 'bate' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); if (!e.repeat && bateu) bateu(); return; }
    if (E === 'parede' && /^Arrow(Left|Right)$/.test(e.key) && tela._vai) { e.preventDefault(); return tela._vai(e.key === 'ArrowLeft' ? -1 : 1); }
    if (e.key === 'Tab') { const f = [...tela.querySelectorAll('button:not([disabled])')], i = f.indexOf(document.activeElement); e.preventDefault(); if (f.length) f[i < 0 && e.shiftKey ? f.length - 1 : (i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
  };
  const fecha = () => {
    if (morto) return; morto = true; aberto = null; cancelAnimationFrame(anda); clearTimeout(passo); document.removeEventListener('keydown', tecla, true); outros.forEach(e => { e.inert = false; }); tela.classList.add('oh-sai'); setTimeout(() => tela.remove(), quieto ? 0 : 240);
    if (G === B.G && mudou && !G.dead) { const l = document.getElementById('log'); if (l) l._len = -1; B.ui.render(); B.save(); } if (tela._sai) tela._sai(); try { antes.focus({ preventScroll: true }); } catch (e) { }
  };
  $('.oh-x').onclick = () => { tap(); fecha(); }; tela._fecha = fecha; document.addEventListener('keydown', tecla, true); aberto = fecha; palco.addEventListener('pointerdown', e => { if (tela.dataset.e === 'bate' && bateu) { e.preventDefault(); bateu(); } });
  const tem = OH.batidas(G).length || (G.oh && G.oh.h); if (modo === 'foto' ? OH.devida(G) : !tem) arruma(); else parede(); return tela;
};
OH.vista = () => { let ja = 0; return { title: 'A foto da família', top: '', items: [{ icon: '📷', t: 'Voltar para o sofá', fn: () => OH.tela() }], mount: () => { if (ja) return; ja = 1; const t = OH.tela(); if (t) t._sai = () => { const h = document.getElementById('sheetTitle'); if (h && h.textContent === 'A foto da família') B.ui.back(); }; } }; };
B.css(`
.oh-tela{--ub:light-dark(#f3e9d8,#1d1922);--tx:light-dark(#2b2230,#f6f1ea);--tx2:light-dark(#655a68,#bdb3c2);--card:light-dark(#fffdf7,#2d2735);--line:light-dark(#dccfb8,#4a4153);position:fixed;inset:0;z-index:380;display:flex;flex-direction:column;background:var(--ub);color:var(--tx);outline:0;font-family:var(--f-t);animation:oh-in .25s both;overflow:hidden}
.oh-tela[hidden]{display:none}
.oh-noite{--ub:light-dark(#e5dcd8,#17141f)}
.oh-tela>div{width:100%;max-width:560px;margin:0 auto;box-sizing:border-box}
.oh-topo{flex:none;display:flex;align-items:center;gap:8px;min-height:48px;padding:calc(6px + env(safe-area-inset-top,0px)) 8px 4px 16px}
.oh-topo h2{flex:1;margin:0;font:700 20px/1.2 var(--f-t)}
.oh-tela h2,.oh-tela p,.oh-tela b,.oh-tela span{font-kerning:none}
.oh-x{flex:none;width:46px;height:46px;border:0;border-radius:50%;display:grid;place-items:center;background:transparent;color:var(--tx);cursor:pointer}
.oh-palco{flex:none;position:relative;padding:0 12px}
.oh-q{position:relative;overflow:hidden;border-radius:4px;aspect-ratio:360/340;max-height:62vh;margin:0 auto}
.oh-e-bate .oh-q{background:#3a3040}
.oh-q svg{display:block;width:100%;height:100%}
.oh-e-arruma .oh-q,.oh-e-bate .oh-q{border-radius:14px;max-width:calc(58vh * 1.06)}
.oh-alvo{position:absolute;aspect-ratio:1;transform:translate(-50%,-50%);border:0;border-radius:50%;background:transparent;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
.oh-alvo.on{box-shadow:0 0 0 4px #ffc83d,0 0 0 7px rgba(43,34,48,.55)}
.oh-mira{cursor:pointer;touch-action:manipulation}
.oh-mira::after{content:"";position:absolute;inset:9px;pointer-events:none;--c:#fff;background:linear-gradient(var(--c),var(--c)) 0 0/26px 3px,linear-gradient(var(--c),var(--c)) 0 0/3px 26px,linear-gradient(var(--c),var(--c)) 100% 0/26px 3px,linear-gradient(var(--c),var(--c)) 100% 0/3px 26px,linear-gradient(var(--c),var(--c)) 0 100%/26px 3px,linear-gradient(var(--c),var(--c)) 0 100%/3px 26px,linear-gradient(var(--c),var(--c)) 100% 100%/26px 3px,linear-gradient(var(--c),var(--c)) 100% 100%/3px 26px;background-repeat:no-repeat;opacity:.9}
.oh-grito{position:absolute;left:50%;top:14px;max-width:84%;padding:6px 14px;border-radius:14px;background:rgba(43,34,48,.88);color:#fff;font:600 17px/1.25 var(--f-t);text-align:center;width:max-content;box-sizing:border-box;opacity:0;transform:translate(-50%,-6px);transition:opacity .15s,transform .15s;pointer-events:none}
.oh-grito.on{opacity:1;transform:translate(-50%,0)}.oh-tres{font-size:24px;background:#ffc83d;color:#2b2230}
.oh-v .oh-r{animation:oh-resp 3s ease-in-out infinite}.oh-v .oh-tr{animation:oh-treme .16s linear infinite}
@keyframes oh-resp{50%{transform:translateY(1.4px)}}@keyframes oh-treme{0%{transform:translateX(-4px)}50%{transform:translateX(4px)}100%{transform:translateX(-4px)}}
.oh-pe{flex:1;min-height:0;display:flex;flex-direction:column;padding:10px 16px calc(12px + env(safe-area-inset-bottom,0px))}
.oh-leg{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch}
.oh-leg p{margin:0 0 7px;font:500 17px/1.36 var(--f-b)}
.oh-leg .oh-m{font-size:15px;color:var(--tx2)}.oh-leg .oh-l{font-size:19px;font-weight:700}.oh-leg .oh-n{padding-top:7px;border-top:1.5px solid var(--line);font-size:16px}.oh-leg .oh-ct{font-size:16px}
.oh-cam{display:inline-flex;align-items:center;gap:8px;min-height:44px;margin:0 0 7px;padding:6px 14px;border:1.5px solid var(--line);border-radius:22px;background:var(--card);color:var(--tx);font:15px/1.25 var(--f-t);text-align:left;cursor:pointer}
.oh-cam[disabled]{cursor:default}.oh-cam.on{border-color:#b98500;box-shadow:0 0 0 3px #ffc83d}
.oh-bt{flex:none;display:grid;gap:8px;padding-top:8px}
.oh-b{min-height:48px;padding:9px 16px;border:1.5px solid var(--line);border-radius:16px;background:var(--card);color:var(--tx);font:600 16px/1.25 var(--f-t);cursor:pointer;-webkit-tap-highlight-color:transparent}
.oh-b:active{transform:scale(.985)}.oh-b[disabled]{opacity:.6}.oh-c{background:#a83c32;border-color:#a83c32;color:#fff}
.oh-bt .m{grid-column:span 1}.oh-tela[data-e=parede] .oh-bt,.oh-tela[data-e=foto] .oh-bt{grid-template-columns:1fr 1fr}.oh-tela[data-e=parede] .oh-b:not(.m){grid-column:1/-1}
.oh-tela[data-e=parede]{overflow-y:auto}.oh-tela[data-e=parede]>div{flex:none}.oh-tela[data-e=parede] .oh-leg{order:2;flex:none;padding-top:12px}
.oh-tela[data-e=bate] .oh-leg{flex:none;text-align:center}.oh-tela[data-e=bate] .oh-bt{margin:auto 0}.oh-tela[data-e=filme] .oh-leg{display:none}.oh-tela[data-e=filme] .oh-pe{flex:none}.oh-tela[data-e=filme] .oh-palco{margin:auto}
.oh-disp{justify-self:center;display:grid;justify-items:center;gap:6px;padding:0 20px;border:0;background:none;font-size:15px;color:var(--tx2)}
.oh-disp i{width:84px;height:84px;border-radius:50%;background:#d8473b;border:7px solid var(--card);box-shadow:0 0 0 3px var(--tx);box-sizing:border-box}.oh-disp:active i{background:#a83c32}
.oh-tela button:focus-visible,.oh-fila:focus-visible{outline:3px solid #b98500;outline-offset:2px}
.oh-p{position:relative;margin:0;padding:10px 10px 12px;background:#fffdf7;color:#2b2230;border-radius:5px;box-shadow:0 2px 5px rgba(43,34,48,.22),0 10px 26px rgba(43,34,48,.16);box-sizing:border-box}
.oh-p figcaption{padding:8px 4px 0}.oh-p b{display:block;font:700 17px/1.25 var(--f-t)}.oh-p span{display:block;margin-top:2px;font-size:16px;line-height:1.34}.oh-p small{display:block;margin-top:3px;font-size:13px;color:#6b6070}
.oh-e-foto{padding:4px 20px 6px}.oh-nova{max-width:calc(54vh * 1.06);margin:0 auto;transform:rotate(-1.4deg);animation:oh-revela 1.1s both}
@keyframes oh-revela{0%{filter:brightness(2.6) saturate(.1);transform:rotate(3deg) scale(.94)}100%{filter:none;transform:rotate(-1.4deg)}}
.oh-flash{position:fixed;inset:0;z-index:2;background:#fff;pointer-events:none;opacity:0;animation:oh-flash .5s}@keyframes oh-flash{from{opacity:1}}
.oh-par{display:grid;grid-template-columns:1fr 1fr;gap:10px}.oh-par .oh-p{padding:6px 6px 8px}
.oh-tela .oh-e-parede{padding:0;max-width:100%}
.oh-fila{position:relative;display:flex;align-items:flex-start;gap:14px;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;padding:6px max(24px,calc(50vw - 230px)) 22px;-webkit-overflow-scrolling:touch;scrollbar-width:none}.oh-fila::-webkit-scrollbar{display:none}
.oh-fila .oh-p{flex:none;width:min(100vw - 48px,460px,calc((100vh - 372px) * 1.06 + 20px));scroll-snap-align:center;scroll-snap-stop:always}
.oh-fila .oh-p:first-child{margin-left:auto}.oh-fila .oh-p:last-child{margin-right:auto}
.oh-vazia{background:transparent;color:var(--tx);box-shadow:none;border:2px dashed var(--tx2)}.oh-vazia small{color:var(--tx2)}
.oh-anos{position:relative;display:flex;gap:4px;overflow-x:auto;padding:0 12px 4px;scrollbar-width:none}.oh-anos::-webkit-scrollbar{display:none}.oh-anos button:first-child{margin-left:auto}.oh-anos button:last-child{margin-right:auto}
.oh-anos button{flex:none;min-width:48px;min-height:44px;padding:0 6px;border:0;border-bottom:3px solid transparent;background:none;color:var(--tx2);font:600 15px/1 var(--f-t);cursor:pointer}.oh-anos button[aria-current]{color:var(--tx);border-color:#c94a3d}.oh-anos .z{font-weight:400;opacity:.75}
.oh-rolo{max-width:calc(58vh * 1.06);margin:6px auto 0}.oh-rolo .oh-q>div{position:absolute;inset:0;opacity:0;transition:opacity .55s}.oh-rolo .oh-q>.on{opacity:1}.oh-rolo b{text-align:center;font-size:22px}
.oh-lupa{max-width:calc(40vh * 1.06);margin:4px auto 0}
.oh-tri{display:grid;gap:8px;grid-template-columns:1fr 1fr}.oh-ins{padding:6px;border:1.5px solid var(--line);border-radius:12px;background:var(--card);color:var(--tx);font:600 15px/1.3 var(--f-t);cursor:pointer}.oh-ins svg{display:block;width:100%;height:auto;border-radius:6px;margin-bottom:4px}.oh-ins:first-child{grid-column:1/-1;justify-self:center;width:50%}
.oh-sai{animation:oh-out .24s both;pointer-events:none}@keyframes oh-in{from{opacity:0}}@keyframes oh-out{to{opacity:0}}
@media(max-height:680px){.oh-nova{max-width:calc(43vh * 1.06)}.oh-nova figcaption{padding-top:4px}[data-texto="2"] .oh-e-arruma .oh-q{max-width:calc(47vh * 1.06)}[data-texto="2"] .oh-lupa{max-width:calc(29vh * 1.06)}[data-texto="2"] .oh-fila{padding-bottom:10px}[data-texto="2"] .oh-fila .oh-p{width:min(100vw - 48px,calc((100vh - 410px) * 1.06 + 20px))}[data-texto="2"] .oh-tela[data-e=parede] .oh-pe{padding-top:4px}[data-texto="2"] .oh-tela[data-e=parede] .oh-leg{padding-top:0}.oh-leg p{font-size:16px}.oh-leg .oh-l{font-size:18px}.oh-leg .oh-m{font-size:14px}.oh-disp i{width:72px;height:72px}.oh-e-parede .oh-p span{font-size:15px}}
@media(orientation:landscape) and (max-height:520px){.oh-tela{flex-flow:row wrap}.oh-tela>.oh-topo{max-width:none}.oh-tela>.oh-palco{flex:0 0 52%;margin:0}.oh-tela>.oh-pe{flex:1;max-width:none;height:calc(100% - 60px)}}
.oh-calmo,.oh-calmo *{animation:none!important;transition:none!important}
`);
})();
