/* BoboLife — Quem me conhece? (prefixo qz_): as folhas. CARREGAR DEPOIS de prova.js.
   Em vida: Gente > "Quem me conhece?" (escolher, apostar, corrigir). No fim: a porta "A despedida" ganha a prova final e a pilha da família, pelo html/mount da própria porta (B.PORTAS).
   Tudo na folha do jogo, sem relógio: fechar no meio não perde nada. O papel é claro também no tema escuro. */
'use strict';
(function () {
const B = window.B; if (!B || !B.sys || !B.sys.prova || !B.sys.prova.fatos) return;
const QZ = B.sys.prova, UI = () => B.ui, esc = s => B.esc(String(s == null ? '' : s)), folha = v => (UI().sheetOpen && !UI().sheetOpen() ? UI().open(v) : UI().push(v)), NB = QZ.nota;
const rel = p => B.relName(p).toLowerCase(), liga = (el, q, f) => el.querySelectorAll(q).forEach(b => { b.onclick = () => { B.sfx('tap'); f(b); }; });
const visto = ok => `<svg class="qz-v" viewBox="0 0 24 24" role="img" aria-label="${ok ? 'certo' : 'errado'}"><path d="${ok ? 'M3 13c2 1 4 4 5 7C10 13 15 6 22 3' : 'M4 4c5 4 11 10 16 16M20 4C14 9 9 14 4 20'}"/></svg>`;
const bola = n => `<span class="qz-n" aria-label="Nota ${n}"><svg viewBox="0 0 100 80" aria-hidden="true"><path d="M60 6C28 2 5 18 6 42c1 22 26 34 50 31 24-3 40-18 38-38C92 14 70 4 40 9"/></svg><b>${n}</b></span>`;
const papel = (G, dir, corpo) => `<div class="qz-f${G.dead && G.me.age < 13 ? ' azul' : ''}"><div class="qz-c"><span>${esc(QZ.escola(G))}</span><span>${dir}</span></div>${corpo}</div>`;
const guarda = (d, bt) => { if (bt.disabled) return; const t = bt.textContent; bt.disabled = true; bt.textContent = 'Passando a limpo…'; const fim = () => { bt.disabled = false; bt.textContent = t; }; Promise.resolve().then(() => cartao(d)).then(c => B.mandaImg(c, `prova-${QZ.nor(d.arq || d.nome).replace(/ /g, '-')}.png`, d.frase)).then(r => { fim(); if (r === 'baixou') UI().toast('Prova guardada', '📝'); }).catch(e => { console.error('qz imagem', e); fim(); UI().toast('A impressora da escola travou. Tente de novo.', '⚠️'); }); };

// ---------- em vida: escolher ----------
QZ.view = () => {
  const G = B.G, L = QZ.quem(G), sel = QZ._sel = (QZ._sel || []).filter(id => L.some(p => p.id === id && !QZ.jaFez(G, p))), h = ((G.qz || {}).h || []).slice().reverse();
  const rot = () => { const v = sel.map(id => L.find(p => p.id === id).first); return v.length ? `Entregar a prova para ${v.join(' e ')}` : 'Escolha quem vai responder'; };
  return { title: 'Quem me conhece?', items: [
    { html: `<p class="qz-i">Uma prova sobre você, com cinco perguntas. Escolha uma ou duas pessoas e aposte se elas acertam.</p><div class="qz-g">${L.map(p => { const ja = QZ.jaFez(G, p); return `<button type="button" data-p="${esc(p.id)}" aria-pressed="${sel.includes(p.id)}"${ja ? ' disabled' : ''}><span class="qz-av" aria-hidden="true">${B.avatar(p)}</span><b>${esc(p.first)}</b><small>${ja ? 'já fez este ano' : esc(rel(p))}</small></button>`; }).join('')}</div><div class="qz-pe"><button type="button" class="btn primary" data-vai${sel.length ? '' : ' disabled'}>${esc(rot())}</button></div>` },
    h.length ? { h: 'Provas na gaveta' } : null,
    ...h.slice(0, 8).map(x => ({ html: `<p class="qz-h"><b>${x[0]} · ${esc(x[6])} · ${NB(x[2] * 2)}</b>${x[5] ? `<span>“${esc(x[5])}”</span>` : ''}</p>` }))
  ], mount: el => {
    const b = el.querySelector('[data-vai]');
    liga(el, '[data-p]', x => { const id = x.dataset.p, i = sel.indexOf(id); if (i >= 0) sel.splice(i, 1); else { sel.push(id); if (sel.length > 2) sel.shift(); } el.querySelectorAll('[data-p]').forEach(y => y.setAttribute('aria-pressed', sel.includes(y.dataset.p))); b.disabled = !sel.length; b.textContent = rot(); });
    if (b) b.onclick = () => { if (!sel.length) return; B.sfx('tap'); const ps = sel.map(id => L.find(p => p.id === id)); QZ._sel = []; emVida(G, ps); };
  } };
};

// ---------- em vida: a prova ----------
const APOSTA = [['Você errou quase todas as apostas. Da próxima vez, a prova é para você.', 'Nas apostas, você foi pior do que {ele|ela} na prova.'], ['Metade das apostas. Vocês ainda têm assunto.', 'Apostas no meio do caminho. {Ele|Ela} ainda te surpreende.'], ['Quase todas as apostas certas. Você também estava prestando atenção.', 'Você sabe direitinho o que {ele|ela} não sabe.']];
const emVida = (G, ps) => {
  let P; try { P = QZ.aplica(G, ps); } catch (e) { console.error('qz', e); } if (!P || P.q.length < 3) { UI().toast('A sua vida ainda não enche uma folha.', '📝'); return; }
  const n = P.q.length, dois = ps.length > 1, par = dois ? (ps[0].g === 'f' && ps[1].g === 'f' ? 'As duas' : 'Os dois') : '', ap = []; let i = 0, fim = null;
  const certo = k => { const a = P.q[k].a.map(x => x.ok); return dois ? (a[0] && a[1] ? 3 : a[0] ? 1 : a[1] ? 2 : 0) : a[0] ? 1 : 0; }, OP = dois ? [[1, `Só ${ps[0].first}`], [2, `Só ${ps[1].first}`], [3, par], [0, 'Ninguém']] : [[1, 'Vai acertar'], [0, 'Vai errar']];
  const resp = (q, an) => q.a.map((a, j) => `<div class="qz-r ${an ? 'an' : ''}"><small>${dois ? esc(ps[j].first) : 'Resposta'}</small><p class="qz-m qz-${QZ.voz(ps[j])}">${esc(a.t)}</p>${visto(a.ok)}</div>`).join('') + (q.cola ? `<p class="qz-t">${esc(q.cola)}</p>` : '');
  const questao = () => { const q = P.q[i], ja = ap[i] != null, bom = ja && ap[i] === certo(i); return papel(G, `Questão ${i + 1} de ${n}`, `<p class="qz-a">Quem responde: ${ps.map(p => `<span class="qz-m qz-${QZ.voz(p)}">${esc(p.first)}</span>`).join(' e ')}</p><h4 class="qz-q">${esc(q.f.t)}</h4><p class="qz-s">Resposta certa: <b>${esc(q.f.c.t)}</b></p><div aria-live="polite">${ja ? resp(q, 1) + `<p class="qz-b ${bom ? 'ok' : ''}">${bom ? 'Você acertou a aposta.' : 'Você errou a aposta.'}</p>` : ''}</div>`) + (ja ? `<div class="qz-pe"><button type="button" class="btn primary" data-ir>${i + 1 < n ? 'Próxima questão' : 'Ver a nota'}</button></div>` : `<p class="qz-i ce">${dois ? 'Quem acerta esta?' : `${esc(ps[0].first)} acerta esta?`}</p><div class="qz-op">${OP.map(o => `<button type="button" class="btn" data-ap="${o[0]}">${esc(o[1])}</button>`).join('')}</div>`); };
  const boletim = () => { const c = ap.filter((x, k) => x === certo(k)).length, L = APOSTA[c < n * 0.35 ? 0 : c < n * 0.75 ? 1 : 2]; return fim.map((o, j) => papel(G, `${G.year}`, `<div class="qz-to"><div><p class="qz-a">Nome: <span class="qz-m qz-${QZ.voz(o.p)}">${esc(o.p.first)}</span></p><p class="qz-a">Matéria: ${esc(G.me.first)}</p></div>${bola(NB(o.nota))}</div>${P.q.map(q => `<div class="qz-l"><p>${esc(q.f.t)}</p><p class="qz-m qz-${QZ.voz(o.p)}">${esc(q.a[j].t)}</p>${visto(q.a[j].ok)}${q.a[j].ok ? '' : `<p class="qz-t">${esc(q.f.c.t)}</p>`}</div>`).join('')}<p class="qz-fr">${esc(/^“/.test(o.fr) ? `${o.p.first}: ${o.fr}` : o.fr.replace(/^([A-ZÀ-Ú])/, (m, a) => `${o.p.first} ${a.toLowerCase()}`))}</p>`) + `<div class="qz-pe"><button type="button" class="btn" data-im="${j}">Guardar esta prova</button></div>`).join('') + `<p class="qz-i ce"><b>Suas apostas: ${c} de ${n}.</b> ${esc(QZ.veste(G, L[dois ? 0 : (G.year + c) % L.length], ps[0]))}</p>`; };
  const v = () => ({ title: fim ? 'As notas' : 'A prova', items: [{ html: fim ? boletim() : questao() }], mount: el => {
    liga(el, '[data-ap]', b => { ap[i] = +b.dataset.ap; const bom = ap[i] === certo(i); UI().refresh(); setTimeout(() => B.sfx(bom ? 'good' : 'bad'), 350); const x = document.querySelector('[data-ir]'); if (x) { x.focus({ preventScroll: true }); x.scrollIntoView({ block: 'nearest' }); } });
    liga(el, '[data-ir]', () => { if (++i >= n) { try { fim = QZ.fecha(G, P, ap.filter((x, k) => x === certo(k)).length); } catch (e) { console.error('qz', e); return; } if (fim.some(o => o.nota === 10) && B.confetti) B.confetti(); } UI().refresh(); const t = document.getElementById('sheetBody'); if (t) t.scrollTop = 0; });
    liga(el, '[data-im]', b => { const o = fim[+b.dataset.im], j = +b.dataset.im; guarda({ G, nome: `${o.p.first}, ${rel(o.p)}`, arq: o.p.first, ma: G.me.first, nota: NB(o.nota), voz: QZ.voz(o.p), L: P.q.map(q => ({ q: q.f.t, t: q.a[j].t, ok: q.a[j].ok, c: q.f.c.t })), fala: o.fr, frase: `📝 ${o.p.first} fez uma prova sobre a vida de ${G.me.first} e tirou ${NB(o.nota)}.` }, b); });
  } });
  folha(v);
};

// ---------- a despedida: a prova final ----------
const LT = ['A', 'B', 'C', 'D'];
QZ.abreFinal = G => {
  const P = QZ.final(G); if (!P) return; const m = QZ.marcadas(G, P).slice(), n = P.q.length; let aberta = m.length >= n;
  const questao = () => { const k = m.length, q = P.q[k]; return papel(G, `Questão ${k + 1} de ${n}`, `<h4 class="qz-q">${esc(q.f.t)}</h4><div class="qz-al">${q.o.map((o, z) => `<button type="button" data-o="${z}"><i>${LT[z]}</i><span>${esc(o.t)}</span></button>`).join('')}</div>`); };
  const folhaC = () => { const C = QZ.corrige(G, P, m), tem = QZ.pilha(G, P).length; return papel(G, `${G.birthYear}–${G.year}`, `<div class="qz-to"><div><p class="qz-a">Matéria: <b>${esc(B.name(G.me))}</b></p><p class="qz-a">Aluno: você</p></div>${P.mi ? '<span class="qz-es" aria-hidden="true">⭐</span>' : bola(NB(C.nota))}</div>${P.q.map((q, k) => { const L = C.L[k]; return `<div class="qz-l"><p>${k + 1}. ${esc(q.f.t)}</p><p class="qz-m qz-voce">${esc((q.o[m[k]] || {}).t)}</p>${P.mi && !L.ok ? '' : visto(L.ok)}<p class="qz-t">${L.ok || P.mi ? '' : `<b>${esc(L.certa)}.</b> `}${esc(L.tx)}</p></div>`; }).join('')}<p class="qz-t gr">${esc(C.fala)}</p><p class="qz-as">${esc(QZ.professora(G))}</p>`) + `${tem ? '' : '<p class="qz-i ce">Ninguém mais entregou. A sua é a única folha da pilha.</p>'}<div class="qz-pe"><button type="button" class="btn primary" data-pi>${tem ? (P.mi ? 'Tem mais uma folha' : 'Ver as provas da família') : 'Fechar'}</button><button type="button" class="btn" data-im>Guardar a folha</button></div>`; };
  folha(() => ({ title: P.mi ? 'Uma folha' : 'Prova final', items: [{ html: aberta ? folhaC() : (m.length ? '' : `<p class="qz-i">${P.mi ? `Quatro perguntas sobre ${esc(G.me.first)}. Sem nota e sem pressa.` : `${n} perguntas sobre a vida de ${esc(G.me.first)}. Você estava lá.`}</p>`) + questao() }], mount: el => {
    liga(el, '[data-o]', b => { if (el._qz) return; el._qz = 1; b.classList.add('on'); m.push(+b.dataset.o); setTimeout(() => { el._qz = 0; aberta = m.length >= n; QZ.marca(G, P, m); UI().refresh(); const t = document.getElementById('sheetBody'); if (t) t.scrollTop = 0; if (aberta) { B.sfx(P.mi || QZ.corrige(G, P, m).nota >= 5 ? 'good' : 'bad'); porta(); } }, 260); });
    liga(el, '[data-pi]', () => { if (QZ.pilha(G, P).length) pilha(G, P); else UI().close(); });
    liga(el, '[data-im]', b => { const C = QZ.corrige(G, P, m); guarda({ G, nome: 'você', arq: G.me.first, ma: B.name(G.me), nota: P.mi ? '⭐' : NB(C.nota), voz: 'voce', L: P.q.map((q, k) => ({ q: q.f.t, t: q.o[m[k]].t, ok: C.L[k].ok || (P.mi ? null : false), c: (P.mi ? '' : C.L[k].certa + '. ') + C.L[k].tx })), fala: C.fala, frase: P.mi ? `📝 Uma folha sobre ${G.me.first}.` : `📝 Fiz a prova final sobre a vida de ${B.name(G.me)} e tirei ${NB(C.nota)}. Eu estava lá.` }, b); });
  } }));
};
// a pilha: uma folha por vez, e a última com a questão que ninguém perguntou
const pilha = (G, P) => {
  const F = QZ.pilha(G, P); let i = 0; if (!F.length) return;
  const um = x => { const v = 'qz-' + x.voz, topo = `<div class="qz-to"><div><p class="qz-a">Nome: <span class="qz-m ${x.bicho ? 'qz-pata' : v}">${x.bicho ? '🐾' : esc(x.p.first)}</span></p><p class="qz-a">${esc(B.cap(x.bicho ? `${x.p.first}, ${rel(x.p)}` : rel(x.p)))}</p></div>${x.nota == null ? '' : bola(NB(x.nota))}</div>`;
    return papel(G, `Folha ${i + 1} de ${F.length}`, topo + (x.bicho ? `<p class="qz-t gr">${esc(x.bicho)}</p>` : x.m.map(y => `<div class="qz-l"><p>${y.i + 1}. ${esc(y.q)}</p><p class="qz-m ${v}">${esc(y.t)}</p>${visto(y.ok)}${y.ok ? '' : `<p class="qz-t">${esc(y.c)}</p>`}</div>`).join('')) + (x.oito ? `<div class="qz-8"><p>${P.q.length + 1}.</p><p class="qz-m ${v}">${esc(x.oito)}</p><p class="qz-t">${esc(x.on)}</p></div>` : '')); };
  folha(() => ({ title: 'As provas da família', items: [{ html: (i ? '' : `<p class="qz-i">${F.length === 1 ? 'Chegou mais uma folha. Alguém fez a mesma prova.' : 'A mesma prova passou de mão em mão.'}</p>`) + um(F[i]) + `<div class="qz-pe"><button type="button" class="btn primary" data-px>${i + 1 < F.length ? 'Próxima folha' : 'Juntar as folhas'}</button>${F[i].oito ? '<button type="button" class="btn" data-im>Guardar esta</button>' : ''}</div>` }], mount: el => {
    liga(el, '[data-px]', () => { if (++i >= F.length) { i = F.length - 1; UI().close(); return; } UI().refresh(); const t = document.getElementById('sheetBody'); if (t) t.scrollTop = 0; });
    liga(el, '[data-im]', b => { const x = F[i]; guarda({ G, nome: `${x.p.first}, ${rel(x.p)}`, arq: x.p.first, ma: B.name(G.me), nota: x.nota == null ? '' : NB(x.nota), voz: x.voz, L: x.m.concat({ q: `${P.q.length + 1}.`, t: x.oito, ok: null, c: x.on }), fala: '', frase: `📝 ${x.p.first} respondeu uma pergunta que não estava na prova.` }, b); });
  } }));
};
// a porta "A despedida" (js/ext.js) ganha o cartão, sem mexer no arquivo dela
const cartaoPorta = G => { const P = QZ.final(G); if (!P) return ''; const f = QZ.marcadas(G, P).length >= P.q.length, C = f && !P.mi ? QZ.corrige(G, P, QZ.marcadas(G, P)) : null; return `<button type="button" class="qz-pt" data-qz><i aria-hidden="true">${P.mi ? '⭐' : '📝'}</i><span><b>${P.mi ? `Uma folha sobre ${esc(G.me.first)}` : 'Prova final'}</b><small>${f ? `${C ? `Nota ${NB(C.nota)}. ` : ''}A folha e as provas da família` : P.mi ? 'Quatro perguntas, sem nota' : `${P.q.length} perguntas sobre a vida que você viveu`}</small></span></button>`; };
const porta = () => { const el = document.querySelector('.qz-porta'); if (el && B.G && B.G.dead) { el.innerHTML = cartaoPorta(B.G); liga(el, '[data-qz]', () => QZ.abreFinal(B.G)); } };
const daMorte = () => { const P = (B.PORTAS || []).find(p => p.id === 'adeus'); if (!P || P._qz) return; const h0 = P.html, m0 = P.mount, s0 = P.s; P._qz = 1;
  const tem = G => { try { return cartaoPorta(G); } catch (e) { console.error('qz porta', e); return ''; } };
  P.html = G => { const c = tem(G), a = h0 ? h0(G) : ''; return (c ? `<div class="qz-porta">${c}</div>` : '') + (a || ''); }; P.mount = (el, G) => { if (m0) m0(el, G); liga(el, '[data-qz]', () => QZ.abreFinal(G)); };
  if (!s0) P.s = G => { try { return QZ.final(G) ? 'e uma prova' : ''; } catch (e) { return ''; } }; };
if (B.quando) B.quando(daMorte); else daMorte();

// ---------- a folha em imagem ----------
const MAO = { mae: "'Segoe Script','Bradley Hand',cursive", par: "'Segoe Script','Snell Roundhand',cursive", avo: "'Segoe Script','Snell Roundhand',cursive", rival: "'Courier New',monospace" }, COR = { mae: '#1f3f9e', pai: '#1e1b2e', avo: '#27459c', irmao: '#0d6b4f', par: '#6a2c91', filho: '#1f3f9e', neto: '#5a5a66', amigo: '#1e1b2e', rival: '#1e1b2e', longe: '#3b3b4a', crianca: '#c2410c', voce: '#1f3f9e' }, mao = v => MAO[v] || "'Ink Free','Noteworthy','Comic Sans MS',casual,cursive";
const cartao = d => {
  const W = 1080, H = 1350, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = H; const P = "Nunito,'Segoe UI',sans-serif", T = "Fredoka,'Trebuchet MS',sans-serif", V = d.G.dead && d.G.me.age < 13 ? '#27459c' : '#c8201a', E = '#1e1b2e';
  const quebra = (t, w) => { const o = []; let l = ''; for (const p of String(t).split(' ')) { const n = l ? l + ' ' + p : p; if (x.measureText(n).width > w && l) { o.push(l); l = p; } else l = n; } if (l) o.push(l); return o; };
  const monta = z => { // devolve a altura; com z negativo só mede
    const s = Math.abs(z), dz = z > 0; let y = 250; const txt = (t, f, tam, cor, px, w, ent) => { x.font = f.replace('#', Math.round(tam * s)); x.fillStyle = cor; for (const l of quebra(t, w)) { y += tam * s * ent; if (dz) { x.fillText(l, px, y); if (f[0] === '4') { x.strokeStyle = cor; x.lineWidth = 0.9; x.strokeText(l, px, y); } } } };
    for (const l of d.L) { txt(l.q, `700 #px ${P}`, 33, E, 130, 800, 1.24); const y0 = y; y += 8; txt(l.t, `400 #px ${mao(d.voz)}`, 42, COR[d.voz] || '#1f3f9e', 150, 770, 1.28); if (l.ok != null && dz) { const cy = (y0 + y) / 2 + 14; x.strokeStyle = V; x.lineWidth = 9; x.lineCap = 'round'; x.beginPath(); if (l.ok) { x.moveTo(952, cy + 4); x.lineTo(970, cy + 24); x.lineTo(1010, cy - 28); } else { x.moveTo(958, cy - 22); x.lineTo(1004, cy + 22); x.moveTo(1004, cy - 22); x.lineTo(958, cy + 22); } x.stroke(); } if (l.c && !l.ok) txt(l.c, `italic 700 #px ${P}`, 30, V, 150, 780, 1.3); y += 26 * s; }
    if (d.fala) { y += 14; txt(d.fala, `italic 800 #px ${P}`, 36, V, 130, 850, 1.26); } return y; };
  x.fillStyle = '#fffdf4'; x.fillRect(0, 0, W, H); x.strokeStyle = '#cfe0f2'; x.lineWidth = 2; for (let y = 230; y < H; y += 46) { x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); } x.strokeStyle = '#f0a6a0'; x.lineWidth = 3; x.beginPath(); x.moveTo(100, 0); x.lineTo(100, H); x.stroke();
  x.fillStyle = E; x.font = `600 30px ${P}`; x.fillText(QZ.escola(d.G).slice(0, 46), 130, 66); x.font = `600 46px ${T}`; x.fillText(`Matéria: ${d.ma}`.slice(0, 32), 130, 128); x.font = `700 34px ${P}`; x.fillText('Nome:', 130, 188); x.font = `400 44px ${mao(d.voz)}`; x.fillStyle = COR[d.voz] || E; x.fillText(d.nome, 240, 188);
  if (d.nota) { x.strokeStyle = V; x.lineWidth = 8; x.beginPath(); x.ellipse(930, 112, 104, 76, -0.12, 0.35, Math.PI * 2 + 0.7); x.stroke(); x.fillStyle = V; x.font = `700 84px ${T}`; x.textAlign = 'center'; x.fillText(d.nota, 930, 142); x.textAlign = 'left'; }
  let z = 1; while (z > 0.5 && monta(-z) > H - 40) z -= 0.04; monta(z); return c;
};
QZ.cartao = cartao;

if (B.css) B.css(`
.qz-i{margin:4px 4px 12px;font-size:16px;line-height:1.4}.qz-i.ce{text-align:center;margin:14px 8px 10px;text-wrap:balance}
.qz-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.qz-g button{min-height:104px;padding:8px 4px;border:2px solid var(--line);border-radius:16px;background:var(--card);color:var(--tx);display:flex;flex-direction:column;align-items:center;gap:2px;min-width:0;font:inherit}.qz-g button[aria-pressed=true]{border-color:#c8201a;box-shadow:inset 0 0 0 2px #c8201a}.qz-g button:disabled{opacity:.55}
.qz-av{width:52px;height:52px;display:block}.qz-av svg,.qz-av .av{width:100%;height:100%}.qz-g b{font:600 15px/1.15 var(--f-t);max-width:100%;overflow-wrap:anywhere}.qz-a .qz-m{margin-left:4px}@media(max-width:374px){.qz-g b{font-size:14px}}.qz-g small{font-size:13px;line-height:1.15;font-weight:700;opacity:.85}
.qz-pe{display:grid;gap:8px;margin:12px 0 4px}.qz-pe .btn,.qz-op .btn{min-height:50px;margin:0;width:100%;white-space:normal}.qz-g+.qz-pe{position:sticky;bottom:-28px;padding:8px 0 10px;background:var(--bg);z-index:2}.qz-pe .btn:disabled{opacity:.6}
.qz-op{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.qz-h{margin:0 0 8px;padding:10px 12px;border-radius:12px;background:var(--card);border:1px solid var(--line);font-size:15px;line-height:1.35}.qz-h b{display:block}.qz-h span{display:block;margin-top:2px}
.qz-f{position:relative;margin:4px 3px 10px;padding:10px 14px 18px 38px;border-radius:4px 4px 10px 4px;color:#1e1b2e;background:linear-gradient(90deg,#0000 27px,#f0a6a0 27px,#f0a6a0 28.5px,#0000 28.5px),repeating-linear-gradient(#0000 0 29px,#e2ebf6 29px 30px) 0 8px,#fffdf4;box-shadow:0 2px 10px #0003}
.qz-c{display:flex;justify-content:space-between;gap:10px;font-size:13px;line-height:1.25;font-weight:700;color:#55506a;margin-bottom:10px}.qz-c span:last-child{flex:none}
.qz-f p,.qz-f h4{margin:0}.qz-a{font-size:15px;line-height:1.5}.qz-f .qz-q{font:600 21px/1.28 var(--f-t);margin:10px 0 8px;text-wrap:pretty}.qz-f .qz-q{font-kerning:none}.qz-s{font-size:15px;line-height:1.35;color:#55506a}.qz-s b{color:#1e1b2e}
.qz-m{font-size:20px;line-height:1.32;font-family:'Ink Free','Noteworthy','Comic Sans MS',casual,cursive;color:#1f3f9e;-webkit-text-stroke:.35px;overflow-wrap:anywhere}
.qz-mae{font-family:'Segoe Script','Bradley Hand',cursive;font-size:18px}.qz-pai{color:#1e1b2e;font-variant:small-caps;letter-spacing:.4px}.qz-avo{font-family:'Segoe Script','Snell Roundhand',cursive;font-size:21px;color:#27459c;letter-spacing:.6px}.qz-irmao{color:#0d6b4f}.qz-par{font-family:'Segoe Script','Snell Roundhand',cursive;font-size:18px;color:#6a2c91}.qz-filho{color:#1f3f9e}.qz-neto{color:#4c4c58}.qz-amigo{color:#1e1b2e}.qz-rival{font-family:'Courier New',monospace;font-size:16px;font-weight:700;color:#1e1b2e}.qz-longe{color:#3b3b4a}.qz-crianca{font-size:24px;color:#b23a06;font-weight:700}
.qz-r,.qz-l{position:relative;padding:8px 40px 4px 0}.qz-r small{display:block;font-size:13px;font-weight:800;color:#55506a}.qz-r.an{animation:qzr .5s ease-out both}.qz-r.an+.qz-r.an{animation-delay:.25s}@keyframes qzr{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
.qz-l{border-bottom:1px dashed #c9c3d8;padding-bottom:9px}.qz-l>p:first-child{font-size:15px;line-height:1.35;font-weight:700}
.qz-v{position:absolute;right:0;top:14px;width:30px;height:30px;fill:none;stroke:#c8201a;stroke-width:3;stroke-linecap:round}
.qz-f .qz-t{font-size:15px;line-height:1.35;font-weight:700;font-style:italic;color:#b81c16;margin-top:3px}.qz-f .qz-t.gr{font-size:18px;margin-top:14px}.qz-t b{font-style:normal}.qz-f.azul .qz-t{color:#27459c}.azul .qz-v{stroke:#27459c}.qz-f .qz-as{font-size:14px;font-weight:700;color:#55506a;text-align:right;margin-top:8px}.qz-f .qz-b{margin-top:10px;font-size:15px;font-weight:800;color:#8a3a12}.qz-f .qz-b.ok{color:#146b3a}.qz-f .qz-fr{margin-top:12px;font-size:16px;line-height:1.4;font-weight:700}
.qz-to{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:4px}.qz-to>div{min-width:0}.qz-n{position:relative;flex:none;width:92px;height:74px;display:grid;place-items:center;transform:rotate(-5deg);color:#c8201a}.qz-n svg{position:absolute;inset:0;width:100%;height:100%;fill:none;stroke:#c8201a;stroke-width:3.4;stroke-linecap:round}.qz-n b{font:600 33px/1 var(--f-t)}.qz-es{font-size:44px;line-height:1}
.qz-al{display:grid;gap:8px;margin-top:12px}.qz-al button{display:flex;align-items:center;gap:10px;min-height:52px;padding:8px 12px 8px 8px;border:2px solid #cbc5da;border-radius:12px;background:#fff;color:#1e1b2e;text-align:left;font:700 16px/1.3 var(--f-b)}.qz-al i{flex:none;width:32px;height:32px;border:2px solid #1e1b2e;border-radius:50%;display:grid;place-items:center;font:600 16px/1 var(--f-t)}.qz-al button.on{border-color:#1f3f9e}.qz-al .on i{background:#1f3f9e;border-color:#1f3f9e;color:#fff}.qz-al span{min-width:0;overflow-wrap:anywhere}.qz-al button:focus-visible{outline:3px solid #1f3f9e;outline-offset:2px}
.qz-8{margin-top:16px;padding-top:4px}.qz-8>p:first-child{font-size:15px;font-weight:700}.qz-8 .qz-m{font-size:22px;line-height:1.4}.qz-8 .qz-mae,.qz-8 .qz-par{font-size:20px}.qz-8 .qz-rival{font-size:18px}.qz-8 .qz-crianca{font-size:26px}
.qz-pt{display:flex;align-items:center;gap:14px;width:100%;min-height:76px;padding:10px 14px;border-radius:16px;background:#fffdf4;color:#1e1b2e;text-align:left;font:inherit}.qz-pt>span:last-child{min-width:0}.qz-pt>span>b{display:block;font:600 18px/1.2 var(--f-t)}.qz-pt small{display:block;font-size:14px;line-height:1.25;font-weight:700;color:#55506a;margin-top:2px}
.qz-pt i{font-style:normal;font-size:32px}
@media(prefers-reduced-motion:reduce){.qz-r.an{animation:none}}
@media(max-width:374px){.qz-n{width:78px;height:64px}.qz-n b{font-size:28px}.qz-f{padding-left:35px;padding-right:11px}}
`);
})();
