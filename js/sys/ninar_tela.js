/* BoboLife — História de dormir (ni_): o quarto, o corredor, a história da família e a imagem. CARREGAR DEPOIS de ninar.js, ANTES de costura.js.
   A sombra na parede é o próprio ícone, pintado de escuro; o que não tem ícone tem um contorno em SIL. */
'use strict';
(function () {
const B = window.B, NI = B && B.sys && B.sys.ninar; if (!NI) return;
const { X, S, pecas, fill, quem, nomeR, ultima, acha, plateia, papelK, filhos, rn, um, vida, cap, esc, tira, texto, diz, resumoF, NO, EU, ref, HP } = NI, UI = () => B.ui, DOM = typeof document !== 'undefined' && !!document.getElementById;

// ==== AS SOMBRAS
const SIL = {
  geladeira: 'M14 2h12a3 3 0 0 1 3 3v8H11V5a3 3 0 0 1 3-3zM11 15h18v18a2 2 0 0 1-2 2v3h-3v-3h-8v3h-3v-3a2 2 0 0 1-2-2zM14 6v5h1.500V6zM14 18v7h1.500v-7z',
  roupeiro: 'M5 2h30v3h-2v29h-2v4h-4v-4H13v4H9v-4H7V5H5zM19.400 7v25h1.200V7zM16.500 17v5h1.200v-5zM22.300 17v5h1.200v-5z',
  ventilador: 'M20 1a12.500 12.500 0 1 0 .01 0zM20 3.500a10 10 0 1 1-.01 0zM20 11.500c-1-7 5-8 6-5s-3 5-4 6c4-2 8 2 6 4.500s-6-1-7-2.500c1 5-3 9-6 7s1-6 3.500-7.500c-5 1-9-3-7-6s7 1 8.500 3.500zM18.700 25h2.600v9h7v4H11.700v-4h7z',
  chinelo: 'M13 4c5-4 13-1 14 7 .8 6-2 9-2 15 0 6-1 12-6 12s-7-5-7-11c0-7-3-17 1-23zM15 15c4-3 7-3 10 1l-1.200 1.200c-2.600-2.800-4.600-3-7.600-1z',
  panela: 'M18 3h4v3h-4zM17 7h6v3h6a3 3 0 0 1 3 3H8a3 3 0 0 1 3-3h6zM8 15h24v17a5 5 0 0 1-5 5H13a5 5 0 0 1-5-5zM33 17h6v4h-6zM1 17h6v4H1z',
  travesseiro: 'M4 11c5 2 27 2 32 0 2 6 2 13 0 19-6-2-26-2-32 0-2-6-2-13 0-19z', bacia: 'M2 14h36v4h-2l-4 15a3 3 0 0 1-3 2H11a3 3 0 0 1-3-2L4 18H2z', pote: 'M7 9h26v6H7zM9 17h22l-2 17a3 3 0 0 1-3 3H14a3 3 0 0 1-3-3z',
  montanha: 'M1 37L13 13l5 8 8-16 13 32z',
  gente: 'M20 2a7 7 0 1 0 .01 0zM11 18h18a5 5 0 0 1 5 5v15H6V23a5 5 0 0 1 5-5z', crianca: 'M20 4a8 8 0 1 0 .01 0zM14 21h12l5 17H9zM12 6l-4-3 1 6zM28 6l4-3-1 6z'
};
const sil = k => `<svg viewBox="0 0 40 40"><path fill-rule="evenodd" d="${SIL[k]}"/></svg>`, figH = v => (v.h === 'p' ? (p => (p.t === 'a' ? p.i || '🐾' : p.t === 'e' ? 'crianca' : 'gente'))(HP(B.G)) : X.H[v.h][0] || v.h), figJ = v => X.J[v.j][0] || v.j, figO = v => (v.o ? (SIL[v.o] ? v.o : X.O[v.o][0]) : ''), desenho = f => (SIL[f] ? sil(f) : `<b>${f}</b>`);
const parede = (v, so) => `<div class="ni-pa" aria-hidden="true"><i class="ni-lz"></i>${v.d || so ? '<i class="ni-ja"></i>' : ''}${v.h ? `<span class="ni-s1">${desenho(figH(v))}</span><span class="ni-s2">${desenho(figJ(v))}</span>` : ''}${v.o ? `<span class="ni-s3">${desenho(figO(v))}</span>` : ''}<u></u></div>`;

// ==== A CENA
let C = null; const viva = () => { const G = B.G, s = S(G); if (C && C.G === G) return C.T; if (s && s.t) { C = { G, T: s.t }; return s.t; } return null; };
const TIT = { o: 'História de dormir', r: 'História de dormir', c: 'História de dormir', i: 'História de dormir', p: 'Do corredor', d: 'História de dormir' };
const vCena = NI.vCena = () => {
  const G = B.G, T = viva(); if (!G || !T) return null; const nv = T.nv == null ? -1 : T.nv, crianca = T.m === 'o' || T.m === 'r', cl = { h: 'h', c: 'h', v: T.m === 'd' ? 'k' : 'h', k: 'k', a: 'a', e: 'e' };
  const linhas = T.l.map((l, i) => `<p class="ni-${cl[l[0]]}${i >= nv && nv >= 0 ? ' ni-nv' : ''}">${tira(esc(l[1]))}</p>`).join(''), x = T.x, mostra = crianca || T.m === 'i' ? (T.l.some(l => l[0] === 'h') ? { h: x.h, j: x.j, d: x.d, o: x.o } : {}) : { h: x.h, j: x.j, d: x.d, o: T.s > 0 || T.fim ? x.o : '' };
  const it = [{ html: `<div class="ni-q">${parede(mostra)}<div class="ni-tx" aria-live="polite">${linhas}</div></div>` }];
  if (T.fim) it.push({ icon: '📖', t: 'A história da família', s: S(G) && S(G).v.length > 1 ? `Já são ${S(G).v.length} versões` : 'Ficou guardada aqui', go: true, fn: () => UI().push(vFam) }, { icon: '🌙', t: 'Apagar a luz', s: 'Boa noite', fn: () => { C = null; UI().close(); if (B.save) B.save(); } });
  else for (const o of T.op) it.push({ icon: o[1], t: o[2], s: o[3] || '', cls: 'ni-op', fn: () => { if (!viva() || B.G !== G) return; NI.escolhe(G, T, o[0]); if (B.save) B.save(); UI().render(); UI().refresh(); } });
  return { title: TIT[T.m], items: it, mount: el => { const n = el && el.querySelector && el.querySelector('.ni-nv'), p = el && el.querySelector && el.querySelector('.ni-pa'); if (n && n.getBoundingClientRect) el.scrollTop += n.getBoundingClientRect().top - el.getBoundingClientRect().top - (p ? p.offsetHeight : 0) - 12; } };
};
const vai = v => { if (UI().sheetOpen && !UI().sheetOpen()) UI().open(v); else UI().push(v); };
const comeca = (m, o) => { const G = B.G; if (!G || G.dead) return; C = { G, T: NI.abre(G, m, o) }; if (B.save) B.save(); vai(vCena); };

// ==== O QUE DÁ PARA FAZER HOJE
const faz = G => {
  const s = S(G), a = G.me.age, L = []; if (s && s.t && s.t.y === G.year && s.t.op && s.t.op.length) L.push({ icon: '🌙', t: 'Continuar de onde parou', s: 'A luz ainda está acesa', go: true, hot: true, fn: () => { C = { G, T: s.t }; UI().push(vCena); } });
  if (s && s.p && G.year - s.lc <= 2) { const v = s.v.find(q => q.u === s.p); if (v && NI.vivo(G, v.w[0])) { const e = quem(v.w, v.k); L.push({ icon: '🚪', t: 'Ouvir do corredor', s: `${cap(e.t)} está contando para ${e.k}`, go: true, hot: true, fn: () => comeca('p', { v, w: v.w, k: v.k }) }); } }
  if (a <= 10) { const ja = s && s.o0 === G.year, w = NI.conta(G), tem = s && s.v.length; L.push({ icon: '🛏️', t: tem ? fill('Pedir a {dh} de novo', ultima(s), null, G) : 'Pedir uma história', s: ja ? 'Por este ano, a luz já apagou' : tem ? `${cap(nomeR(w))} conta. Você confere` : `${cap(nomeR(w))} começa. Você interrompe`, go: true, dis: !!ja, fn: () => comeca(tem ? 'r' : 'o', { w }) }); }
  if (a >= 11) for (const k of plateia(G)) { const p = k[0] && B.npc(k[0]), ja = B.used('ni_c_' + (k[0] || 'v')); L.push(Object.assign(p ? { av: p } : { icon: '🧒' }, { t: `Contar para ${k[1]}`, s: ja ? 'Este ano já teve' : papelK(k), go: true, dis: !!ja, fn: () => comeca(s && s.v.length ? 'c' : 'i', { k }) })); }
  if (s && s.v.length && (a >= 50 || (a >= 30 && G.me.hea < 25))) for (const p of filhos(G).filter(q => q.age >= 16 && B.perto(q)).slice(0, 2)) L.push({ av: p, t: `Pedir a história para ${B.first(p)}`, s: s.ld === G.year ? 'Este ano já teve' : s.v.length && acha(s, s.o[p.id][0]).w[3] !== 'eu' ? 'Ouviu da cama do lado' : s.o[p.id][1] ? 'Quem contava era você' : 'Dormiu antes do fim, daquela vez', go: true, dis: s.ld === G.year, hot: !s.ld && (a >= 72 || G.me.hea < 25), fn: () => comeca('d', { w: ref(p) }) });
  return L;
};
const vMenu = NI.vMenu = () => {
  const G = B.G, s = S(G), L = faz(G); if (!G) return null; if (s && s.v.length) L.push({ icon: '📖', t: 'A história da família', s: fill('{U}', ultima(s), null, G) + (s.v.length > 1 ? ` · ${s.v.length} versões` : ''), go: true, fn: () => { CMP = null; UI().push(vFam); } });
  if (!L.length) L.push({ empty: 'Falta quem ouça. Uma história de dormir precisa de alguém que não queira dormir.' }); const v = s && ultima(s);
  return { title: 'História de dormir', items: [{ html: `<div class="ni-q">${parede(v || {}, 1)}</div>` }, { note: esc(v ? texto(v, G)[0] : G.me.age <= 10 ? 'Alguém começa por uma princesa. O resto é com você.' : 'Você começa. Alguém de pijama não deixa você continuar.') }].concat(L) };
};
const sub = G => { const s = S(G); if (s && s.p && G.year - s.lc <= 2) return 'Dá para ouvir do corredor'; if (G.me.age <= 10) return s && s.v.length ? fill('A {dh}, de novo', ultima(s), null, G) : `${cap(nomeR(NI.conta(G)))} começa, você interrompe`; const k = NI.criancas(G)[0]; if (k) return `${B.first(k)} já está de pijama`; return s && s.v.length ? fill('{U} que queria {d}', ultima(s), null, G) : 'Uma que ainda não existe'; };
B.addMenu('acts', { id: 'ni_menu', order: 44.6, min: 4, grupo: 'gente', busca: 'historia de dormir contar historia crianca ninar era uma vez conto fabula filho neto cama', cond: G => !NO(G), item: G => ({ icon: '🌙', t: 'História de dormir', s: sub(G), go: true, fn: () => { const L = faz(G), s = S(G); if (L.length === 1 && !L[0].dis && !(s && s.v.length)) L[0].fn(); else UI().push(vMenu); } }) });
B.addMenu('person', { id: 'ni_pessoa', order: 9.5, cond: (G, p) => !!p && !NO(G) && G.me.age >= 11 && NI.criancas(G).includes(p) && !B.used('ni_c_' + p.id), item: (G, p) => { const s = S(G); return { icon: '🌙', t: 'Contar uma história', s: s && s.v.length ? fill('A {dh}', ultima(s), null, G) : 'Inventada na hora', go: true, fn: () => comeca(s && s.v.length ? 'c' : 'i', { k: ref(p) }) }; } });

// ==== A HISTÓRIA DA FAMÍLIA
let CMP = null; const LIN = ['Era uma vez', 'Levava', 'Queria', 'No caminho', 'Esperou', 'No fim'];
const colunas = (v, G) => { const c = pecas(v, G); return [v.h === 'p' ? c.u : `${c.uh}, ${c.nn}`, c.uj, fill('{d}', v, null, G), c.ub, c.q, v.f ? resumoF(v, G) : 'ninguém sabe']; };
const conto = v => { const w = v.w, k = v.k; return w[3] === 'eu' ? `você contou para ${quem(w, k).k}` : `${nomeR(w)} contou${k[1] ? ` para ${quem(w, k).k}` : ''}`; }, cab = v => `<th scope="col"><b>${v.y}</b><span>${esc(cap(nomeR(v.w)))}</span></th>`;
const tabela = (a, b, G) => { const A = colunas(a, G), Z = colunas(b, G); return `<table class="ni-tb"><thead><tr>${cab(a)}${cab(b)}</tr></thead><tbody>${LIN.map((t, i) => `<tr class="ni-li"><th colspan="2" scope="rowgroup">${t}</th></tr><tr><td>${esc(A[i])}</td><td>${A[i] === Z[i] ? esc(Z[i]) : `<mark>${esc(Z[i])}</mark>`}</td></tr>`).join('')}</tbody></table>`; };
const autor = v => (v.fa ? `O fim é de ${v.fa}.` : '');
const vFam = NI.vFam = () => {
  const G = B.G, s = S(G); if (!s || !s.v.length) return null; const V = s.v, u = V[V.length - 1], a = V[0], b = V.find(v => v.u === CMP) || u, it = [];
  it.push({ html: `<div class="ni-q">${parede(u)}</div><article class="ni-pg"><small>${esc(`${u.y}, ${conto(u)}`)}</small>${texto(u, G).map(t => `<p>${esc(t)}</p>`).join('')}${autor(u) ? `<em>${esc(autor(u))}</em>` : ''}</article>` });
  if (V.length > 1) { it.push({ h: 'O que mudou' }, { html: tabela(a, b === a ? u : b, G) }, { h: 'De boca em boca' }); V.forEach((v, i) => it.push({ icon: v.w[3] === 'eu' ? '💬' : '👂', t: `${v.y}: ${conto(v)}`, s: i ? cap(diz(v, G) || (colunas(v, G).join() === colunas(V[i - 1], G).join() ? 'igualzinha' : 'já veio mudada')) : 'A primeira vez', cls: 'slim', mark: v.u === b.u && i > 0, fn: i ? () => { CMP = v.u; UI().refresh(); if (DOM) { const t = document.querySelector('.ni-tb'); if (t && t.scrollIntoView) t.scrollIntoView({ block: 'center' }); } } : () => { CMP = null; UI().refresh(); } })); }
  it.push({ html: '<button type="button" class="btn primary ni-im">Guardar como imagem</button>' });
  return { title: 'A história da família', items: it, mount: el => { const bt = el.querySelector && el.querySelector('.ni-im'); if (bt) bt.onclick = () => guarda(G, bt); } };
};

// ==== A IMAGEM: a primeira versão de um lado, a de agora do outro
const FT = "Fredoka,Nunito,'Trebuchet MS',sans-serif", FB = "Nunito,'Trebuchet MS',sans-serif", quebra = (c, t, w) => { const L = ['']; for (const p of String(t).split(' ')) { const u = L[L.length - 1], n = u ? u + ' ' + p : p; if (u && c.measureText(n).width > w) L.push(p); else L[L.length - 1] = n; } return L; };
const sombra = (f, z) => { const cv = document.createElement('canvas'); cv.width = cv.height = z * 1.3; const c = cv.getContext('2d'); if (SIL[f]) { c.translate(z * 0.15, z * 0.15); c.scale(z / 40, z / 40); c.fill(new Path2D(SIL[f]), 'evenodd'); c.setTransform(1, 0, 0, 1, 0, 0); } else { c.font = `${z * 0.9}px ${FB}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(f, z * 0.65, z * 0.7); } c.globalCompositeOperation = 'source-in'; c.fillStyle = '#3b2b56'; c.fillRect(0, 0, cv.width, cv.height); return cv; };
NI.pinta = (G, mede) => {
  const s = S(G), a = s.v[0], b = ultima(s), W = 1080, dois = a !== b, cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.width = W; cv.height = mede || 10; const A = colunas(a, G), Z = colunas(b, G), P = (t, x, y, f, cor, al) => { c.font = f; c.fillStyle = cor; c.textAlign = al || 'left'; c.fillText(t, x, y); };
  c.fillStyle = '#2b2350'; c.fillRect(0, 0, W, cv.height); const g = c.createRadialGradient(540, 240, 40, 540, 240, 400); g.addColorStop(0, '#ffe7a8'); g.addColorStop(0.62, '#f3bf6e'); g.addColorStop(1, 'rgba(43,35,80,0)'); c.fillStyle = g; c.fillRect(0, 0, W, 640); c.fillStyle = '#4b3d86'; c.beginPath(); c.ellipse(540, 640, 900, 240, 0, 0, 7); c.fill(); c.fillStyle = '#2b2350'; c.fillRect(0, 640, W, cv.height);
  const h = sombra(figH(b), 260), j = sombra(figJ(b), 120), o = sombra(figO(b), 210); c.drawImage(h, 245, 118); c.drawImage(j, 505, 80); c.drawImage(o, 645, 172);
  const t0 = fill('A história {dh}', a, null, G); let z = 74; do { c.font = `700 ${z}px ${FT}`; z -= 2; } while (c.measureText(t0).width > 960 && z > 40); P(t0, 540, 540, `700 ${z + 2}px ${FT}`, '#fff', 'center'); P(dois ? `Do jeito que foi contada em ${a.y} e em ${b.y}` : `Contada pela primeira vez em ${a.y}`, 540, 596, `700 32px ${FB}`, '#fff', 'center');
  let y = 672; const y0 = y, larg = dois ? 470 : 960, col = (t, x, f) => { c.font = f; return quebra(c, t, larg - 50); }, cx = [60, 550], linhas = LIN.map((t, i) => [t, col(A[i], 0, `700 34px ${FB}`), dois ? col(Z[i], 0, `800 34px ${FB}`) : null, dois && A[i] !== Z[i]]), alt = 96 + linhas.reduce((q, l) => q + 52 + Math.max(l[1].length, (l[2] || []).length) * 42 + 18, 0);
  (dois ? cx : [60]).forEach((x, i) => { c.fillStyle = '#fff8e6'; c.beginPath(); c.rect(x, y0, larg, alt); c.fill(); P(String(i ? b.y : a.y), x + 25, y0 + 54, `700 40px ${FT}`, '#b3402f'); c.font = `700 40px ${FT}`; const w = c.measureText('0000 ').width; let n = cap(nomeR(i ? b.w : a.w)); c.font = `700 28px ${FB}`; while (c.measureText(n).width > larg - w - 45 && n.length > 6) n = n.replace(/.…?$/, '…'); P(n, x + 25 + w, y0 + 52, `700 28px ${FB}`, '#5a4a6e'); });
  y += 92; for (const l of linhas) { const n = Math.max(l[1].length, (l[2] || []).length); [l[1], l[2]].forEach((L, i) => { if (!L) return; const x = cx[i] + 25; P(l[0], x, y + 30, `700 25px ${FB}`, '#8a7a9c'); if (i && l[3]) { c.fillStyle = '#ffdc7a'; c.fillRect(x - 10, y + 40, larg - 30, L.length * 42 + 8); } L.forEach((t, k) => P(t, x, y + 74 + k * 42, `${i ? 800 : 700} 34px ${FB}`, '#2e2440')); }); y += 52 + n * 42 + 18; } y = y0 + alt + 62;
  const fr = (b.a || []).map(q => (NI.QI[q[0]] && NI.cabe(NI.QI[q[0]][1], b, G) ? [fill(NI.QI[q[0]][2], b, { k: q[2] || '' }, G), fill(NI.QI[q[0]][3 + q[1]][0], b, { k: q[2] || '' }, G)] : null)).filter(Boolean)[0];
  if (fr) { c.font = `700 36px ${FT}`; quebra(c, `— ${fr[0]}`, 940).forEach(t => { P(t, 70, y, `700 36px ${FT}`, '#ffd98a'); y += 46; }); c.font = `700 34px ${FB}`; quebra(c, `— ${fr[1]}`, 940).forEach(t => { P(t, 70, y, `700 34px ${FB}`, '#fff'); y += 44; }); y += 6; }
  return mede ? cv : NI.pinta(G, Math.round(y + 10));
};
const guarda = async (G, bt) => { if (bt.disabled) return; const T0 = bt.textContent; bt.disabled = true; bt.textContent = 'Desenhando…'; try { if (document.fonts && document.fonts.load) await Promise.race([Promise.all([document.fonts.load('700 40px Fredoka'), document.fonts.load('700 30px Nunito')]), new Promise(r => setTimeout(r, 1500))]); const r = await B.mandaImg(NI.pinta(G), 'historia-de-dormir.png', fill('Na minha família contam a história {dh}, que queria {d}. E na sua?', ultima(S(G)), null, G)); if (r === 'baixou') UI().toast('História guardada', '🖼️'); } catch (e) { console.error('ni imagem', e); UI().toast('A imagem não saiu. Tente de novo.', '⚠️'); } bt.disabled = false; bt.textContent = T0; };

// ==== DEPOIS DO FIM
const vFim = () => {
  const G = B.G, s = S(G), v = NI.derradeira(G); if (!v) return vFam(); const e = quem(v.w, v.k), z = vida(G) + 'dr', so = !v.k[1], T = texto(v, G), y0 = (s.v.find(q => !q.f) || s.v[0]).y, pr = (t, x) => `<p class="ni-${x || 'a'}">${tira(esc(fill(t, v, Object.assign({ ano: y0 }, e), G)))}</p>`;
  return { title: 'História de dormir', items: [{ html: `<div class="ni-q">${parede(v)}<div class="ni-tx">${pr(um(z + 't', so ? X.FIM_SO : X.FIM_T))}${T.slice(0, 3).map(t => `<p class="ni-h">${esc(t)}</p>`).join('')}${v.nf ? pr(X.FIM_V) : ''}<p class="ni-h">${esc(T[3])}</p>${pr(um(z + 'z', so ? X.FIM_S : X.FIM_Z))}</div></div>` }, { icon: '📖', t: 'A história da família', s: s.v.length > 1 ? `${s.v.length} versões, desde ${s.v[0].y}` : `Desde ${s.v[0].y}`, go: true, fn: () => { CMP = null; UI().push(vFam); } }] };
};
if (B.PORTAS) B.PORTAS.push({ id: 'ni', order: 23, icon: '🌙', cond: G => { const s = S(G); return !!s && s.v.length > 0; }, t: 'A história, mais uma vez', s: G => fill('{U} que queria {d}', ultima(S(G)), null, G), fn: () => { CMP = null; vai(vFim); } });

// a linha do diário que se toca
{ const D = B.diario; if (D && D.cls) { const c0 = D.cls; D.cls = (its, i) => (its[i].k === 'ni' ? ' ni-l' : c0(its, i)); } }
if (DOM && document.addEventListener) {
  const liga = () => { const log = document.getElementById('log'); if (!log || !log.addEventListener || log._ni) return; log._ni = 1;
    const toca = ev => { const b = ev.target && ev.target.closest && ev.target.closest('.ni-l'); if (!b || (ev.type === 'keydown' && ev.key !== 'Enter' && ev.key !== ' ')) return; ev.preventDefault(); const G = B.G, s = S(G); if (!G || G.dead || !s || NO(G)) return; if (B.sfx) B.sfx('tap'); const p = faz(G).find(q => q.icon === '🚪'); if (p) p.fn(); else { CMP = null; vai(vFam); } };
    log.addEventListener('click', toca); log.addEventListener('keydown', toca); const veste = () => log.querySelectorAll('.ni-l:not([role])').forEach(b => { b.setAttribute('role', 'button'); b.tabIndex = 0; }); if (typeof MutationObserver !== 'undefined') new MutationObserver(veste).observe(log, { childList: true, subtree: true }); veste(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', liga); else liga();
}
B.on('year', G => { if (S(G)) for (const b of G.log.slice(-5)) for (const i of b.items) if (i.k === 'ni') delete i.k; }, 2);
if (B.css) B.css(`
.li.ni-l{margin:8px 0 6px;padding:10px 34px 10px 12px;min-height:48px;border:1.5px dashed #8d7cc9;border-radius:14px;background:#8d7cc922;cursor:pointer;-webkit-tap-highlight-color:transparent}.li.ni-l::before{display:none}
.li.ni-l::after{content:'';position:absolute;right:15px;top:50%;width:8px;height:8px;border:solid var(--tx2);border-width:2.5px 2.5px 0 0;transform:translateY(-50%) rotate(45deg)}.li.ni-l:focus-visible{outline:3px solid var(--tom);outline-offset:2px}
.ni-q{margin:0 0 12px;border-radius:18px;background:#2b2350;color:#fff}
.ni-pa{position:sticky;top:-9px;z-index:2;height:112px;border-radius:18px;overflow:hidden;background:#2b2350}.ni-lz{position:absolute;left:50%;top:-46px;width:300px;height:210px;margin-left:-150px;border-radius:50%;background:radial-gradient(closest-side,#ffe7a8 0,#f3bf6e 64%,#f3bf6e00 100%)}
.ni-ja{position:absolute;right:14px;top:14px;width:22px;height:22px;border-radius:50%;box-shadow:inset -6px -3px 0 0 #fff3c4}
.ni-pa span{position:absolute;color:#3b2b56;line-height:1}.ni-pa span svg{display:block;width:100%;height:100%;fill:currentColor}.ni-pa span b{display:grid;place-items:center;width:100%;height:100%;font-weight:400;filter:brightness(0) invert(17%) sepia(18%) saturate(2200%) hue-rotate(222deg)}
.ni-s1{left:50%;bottom:20px;width:62px;height:62px;margin-left:-84px;font-size:54px;animation:nis 5s ease-in-out infinite}.ni-s2{left:50%;bottom:54px;width:30px;height:30px;margin-left:-20px;font-size:26px}.ni-s3{left:50%;bottom:20px;width:54px;height:54px;margin-left:34px;font-size:46px;animation:nis 6.500s ease-in-out infinite reverse}
.ni-pa u{position:absolute;left:0;right:0;bottom:0;height:18px;background:#4b3d86;border-radius:50% 50% 0 0/14px 14px 0 0;text-decoration:none}@keyframes nis{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(3deg)}}
.ni-tx{padding:12px 14px 14px}.ni-tx p{margin:0 0 11px;font-size:16.5px;line-height:1.45;overflow-wrap:anywhere}.ni-tx p:last-child{margin-bottom:2px}.ni-tx i{font-style:italic;color:#cfc4f2}
.ni-k{width:fit-content;max-width:86%;margin-left:auto!important;padding:8px 13px;border-radius:16px 16px 4px 16px;background:#ffd98a;color:#33230a}.ni-tx .ni-k i{color:#6b4a12}.ni-a{color:#cfc4f2;font-style:italic}.ni-e{padding-left:12px;border-left:3px solid #ffd98a;color:#ffe7b8}
.ni-nv{animation:nin .5s ease-out both}@keyframes nin{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.ni-pg{margin:0 0 6px;padding:16px 16px 12px;border-radius:6px 16px 16px 6px;background:#fff8e6;color:#2e2440;border-left:7px solid #8d7cc9}.ni-pg small{display:block;margin-bottom:8px;font-size:14px;font-weight:700;color:#8a3a2c}.ni-pg p{margin:0 0 10px;font-size:16.5px;line-height:1.5}.ni-pg em{font-size:15px;color:#5a4a6e}
.ni-tb{width:100%;table-layout:fixed;border-collapse:separate;border-spacing:0;margin:0 0 10px;padding:10px 12px;border-radius:16px;background:#fff8e6;color:#2e2440}.ni-tb th,.ni-tb td{text-align:left;vertical-align:top;padding:2px 6px;font-size:15px;line-height:1.3;overflow-wrap:anywhere}.ni-tb thead b{display:block;font-family:var(--f-t);font-size:20px;color:#b3402f}.ni-tb thead span{font-size:14px;font-weight:700;color:#5a4a6e}.ni-li th{padding-top:9px;font-size:13px;font-weight:700;color:#75668a}.ni-tb mark{padding:0 4px;margin-left:-4px;border-radius:5px;background:#ffdc7a;color:#2e2440;font-weight:800;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.ni-im{display:block;width:100%;margin:14px 0 6px}
@media (max-height:700px){.ni-pa{height:88px}.ni-s1{width:50px;height:50px;font-size:42px;bottom:16px}.ni-s2{bottom:44px}.ni-s3{width:44px;height:44px;font-size:37px;bottom:16px}[data-texto="2"] .ni-pa{height:76px}[data-texto="2"] .ni-s1,[data-texto="2"] .ni-s3{bottom:9px}[data-texto="2"] .ni-s2{bottom:36px}[data-texto="2"] .ni-tx{padding:9px 12px 10px}[data-texto="2"] .ni-tx p{margin-bottom:8px;font-size:15px;line-height:1.36}}
@media (prefers-reduced-motion:reduce){:root:not([data-mov=tudo]) :is(.ni-s1,.ni-s3,.ni-nv){animation:none}}:root[data-mov=menos] .ni-s1,:root[data-mov=menos] .ni-s3,:root[data-mov=menos] .ni-nv{animation:none}`);
Object.assign(NI, { vFim, faz, colunas, comeca });
})();
