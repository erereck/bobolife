/* BoboLife — ateliê (6 de 6): o museu. Uma sala em Suas vidas com quadros de todas as vidas, até 20.
   B.meta.dz = { m<chave>: 'traço|título|quem|ano|idade|segundos|arrependimentos|ordem|moldura|tipo|resposta', x<chave>: 1 (tirado pelo jogador) }
   Chaves soltas de propósito: a conta na nuvem junta os dois aparelhos chave por chave. Só se escreve na morte, e nunca dentro do "E se?". */
'use strict';
(function () {
const B = window.B, Z = B.sys.atelie, X = Z.X, UI = () => B.ui, esc = s => B.esc(s), DOM = Z.DOM;
const MAX = 20, PESO = 1000, mudo = () => !!(B.sys.ese && B.sys.ese.mudo);
const limpo = s => String(s == null ? '' : s).replace(/[|\n\r]/g, ' ').trim();
const le = (k, v) => { const p = String(v).split('|'); return p.length > 8 && /^[gt][0-9a-f]/.test(p[0]) ? { k, d: p[0], n: p[1], q: p[2], y: +p[3] || 0, a: +p[4] || 0, s: +p[5] || 0, u: +p[6] || 0, or: +p[7] || 0, m: p[8] || 'n', tp: p[9] || 'o', rp: p[10] || '' } : null; };
const pecas = Z.museu = () => { const M = (B.meta && B.meta.dz) || {}; return Object.keys(M).filter(k => k[0] === 'm' && !M['x' + k.slice(1)]).map(k => le(k, M[k])).filter(Boolean).sort((a, b) => b.or - a.or || (a.k < b.k ? -1 : 1)).slice(0, MAX); };
const entra = (k, o) => { const M = B.meta.dz = B.meta.dz || {}; M['m' + k] = [Z.encolhe(o.d, PESO), limpo(o.n).slice(0, 40), limpo(o.q).slice(0, 30), o.y, o.a, o.s | 0, o.u | 0, o.or, o.m || 'n', o.tp, limpo(o.rp).slice(0, 110)].join('|'); };
const enxuga = () => { const M = B.meta.dz; if (!M) return; const fica = new Set(pecas().map(p => p.k)); for (const k of Object.keys(M)) if (k[0] === 'm' && !fica.has(k)) delete M[k]; const X0 = Object.keys(M).filter(k => k[0] === 'x'); if (X0.length > 60) X0.slice(0, X0.length - 60).forEach(k => { if (!M['m' + k.slice(1)]) delete M[k]; }); };
// o que cada vida deixa: o desenho da geladeira e um quadro (dois, se o jogador reservou dois)
const legado = Z.legado = G => {
  const s = G.dz; if (!s) return []; const L = [], nome = B.name(G.me), g = s.gl; const O = (s.ob || []).filter(o => o.d && !o.hr), R = O.filter(o => o.mu).slice(0, 2), T = R.length ? R : O.slice().sort((a, b) => b.q - a.q).slice(0, 1);
  if (g && !(g.b && pecas().some(p => p.tp === 'g' && Z.vazio(p.d)))) { const v = g.v.map(q => q[2]); L.push(['g', { d: g.d, n: g.b ? 'Hoje não' : Z.cap(X.TEMA[g.tm][0].replace(/^a sua /, 'a ')), q: nome, y: g.y, a: g.a, s: g.s, u: g.u, m: 'n', tp: 'g', rp: g.rp ? '=' + g.rp : v.join('~') }]); }
  for (const o of T) L.push(['o' + o.i, { d: o.d, n: o.n, q: nome, y: o.y, a: o.a, s: o.s, u: o.u, m: o.m, tp: 'o', rp: '' }]); return L;
};
B.on('death', G => { if (mudo() || !G.dz) return; Z.seguro(() => { const L = legado(G); if (!L.length) return; const or = pecas().reduce((m, p) => Math.max(m, p.or), 0) + 1; for (const [k, o] of L) entra(st36(G) + k, Object.assign(o, { or })); enxuga(); }); }, 60); // js/screens.js grava o meta logo em seguida
const st36 = G => (G.dz.sm >>> 0).toString(36);
const placa = p => {
  if (p.tp === 'g') { if (p.rp[0] === '=') return `Giz sobre sulfite. Era ${p.rp.slice(1)}.`; return `Giz sobre sulfite. Segundo a família: ${p.rp.split('~').map(t => `“${t}”`).join(', ').replace(/, (“[^”]+”)$/, ' e $1')}. Ninguém perguntou.`; }
  const m = Z.medidas({ d: p.d, s: p.s, u: p.u, n: p.n }), h = Z.hash(p.k + p.n), L = X.PLACA.filter(x => x[0](m)), l = L[L.length > 1 ? h % (L.length - 1) : 0][1], t = l[(h >>> 4) % l.length]; return typeof t === 'function' ? t(m) : t;
};
Z.placa = placa;
if (DOM) B.css(`
.dz-mu{margin:-6px -16px 14px;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x proximity;-webkit-overflow-scrolling:touch;scrollbar-width:none;background:linear-gradient(light-dark(#d8cdbb,#231f24) 0 12px,light-dark(#efe7d8,#322c33) 12px 85%,light-dark(#b9a48a,#1c181d) 85% 86.500%,light-dark(#a97c50,#4a3527) 86.500%)}.dz-mu::-webkit-scrollbar{display:none}
.dz-mu>div{display:flex;align-items:flex-start;gap:30px;padding:0 30px;width:max-content;height:392px;position:relative}
.dz-mu figure{margin:0;width:172px;scroll-snap-align:center;position:relative;padding-top:52px;text-align:center}.dz-mu figure::before{content:"";position:absolute;left:-14px;right:-14px;top:12px;height:300px;pointer-events:none;background:radial-gradient(ellipse 62% 78% at 50% 18%,light-dark(#fffbe8d9,#ffe9b83d),transparent 72%)}.dz-mu figure::after{content:"";position:absolute;left:50%;top:12px;width:34px;height:11px;margin-left:-17px;border-radius:0 0 9px 9px;background:light-dark(#6d6459,#0f0d10)}
.dz-mu button{padding:0;position:relative;z-index:1;width:100%;display:block}.dz-mu .dz-q{width:100%;max-width:152px;--e:8px}.dz-mu .dz-q:not([class*=" "])>svg,.dz-mu .dz-q[class$="q "]>svg{outline:1px solid #0002}
.dz-mu figcaption{position:relative;z-index:1;margin:14px auto 0;background:#fffdf6;color:#2b2622;border-radius:2px;box-shadow:0 1px 2px #0005;padding:5px 9px 6px;font:400 12px/1.3 Georgia,serif;width:max-content;max-width:168px;text-align:left}.dz-mu figcaption b{display:block;font-size:13px;overflow-wrap:anywhere}
.dz-vi{width:104px;flex:none;align-self:flex-end;margin-bottom:10px}.dz-vi svg{display:block;width:100%}.dz-vi .zz{animation:dzz 3.4s ease-in-out infinite}@keyframes dzz{0%{opacity:0;transform:translate(0,6px)}40%{opacity:1}100%{opacity:0;transform:translate(8px,-12px)}}
@media(prefers-reduced-motion:reduce){.dz-vi .zz{animation:none}}
.dz-gr{padding:20px 14px 24px;margin:-4px -4px 12px;border-radius:12px;text-align:center;background:light-dark(#efe7d8,#322c33)}.dz-gr .dz-q,.dz-gr .dz-fo{width:78%;max-width:300px}.dz-gr p{display:inline-block;margin:18px auto 0;background:#fffdf6;color:#2b2622;padding:9px 16px;border-radius:2px;box-shadow:0 1px 3px #0005;font:400 14px/1.4 Georgia,serif;text-align:left;max-width:94%}.dz-gr p b{display:block;font-size:16px}
`);
const vigia = '<div class="dz-vi" role="img" aria-label="Um vigia dormindo numa cadeira"><svg viewBox="0 0 104 128"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M22 60v62M22 92h46v30M20 58h5" stroke="#7a4d2b" stroke-width="5"/><path d="M36 54q-7 26 0 36h28q4-20-4-36Z" fill="#2c3f63"/><path d="M36 90h36l4 30M44 92h20l2 28" stroke="#23314e" stroke-width="10"/><path d="M72 122h14M62 122h12" stroke="#1b1722" stroke-width="6"/><path d="M42 64q14 16 26 10M60 60q8 6 6 16" stroke="#3a5080" stroke-width="7"/><circle cx="68" cy="75" r="4.500" fill="#c98f68"/><g transform="rotate(20 52 42)"><circle cx="52" cy="38" r="14" fill="#d6a07a"/><path d="M37 31q15-13 30 0l2 3H35Z" fill="#2c3f63"/><path d="M56 34h16" stroke="#1b1722" stroke-width="3"/><path d="M46 40q2.500 2 5 0M57 40q2.500 2 5 0" stroke="#3b2a22" stroke-width="1.600"/><path d="M50 47q6-3 11 0" stroke="#6b6460" stroke-width="3.400"/></g></g><g fill="#8f8794" font-family="Fredoka,Nunito,sans-serif" font-weight="700"><text class="zz" x="76" y="26" font-size="13">z</text><text class="zz" x="86" y="14" font-size="17" style="animation-delay:.9s">z</text></g></svg></div>';
const nota = p => `${esc(p.q)}, ${p.tp === 'g' ? B.anos(p.a) : p.y}`;
const viewPeca = k => () => {
  const p = pecas().find(q => q.k === k); if (!p) return null; const U = UI();
  return { title: p.n, top: `<div class="dz-gr">${p.tp === 'g' ? Z.folha(p.d, 'vel', 2.6) : Z.quadro(p, { anima: 3 })}<br><p><b>${esc(p.n)}</b>${esc(p.q)}, ${p.y}${p.a ? `, aos ${B.anos(p.a)}` : ''}<br>${esc(placa(p))}</p></div>`,
    items: [{ icon: '📤', t: 'Guardar a imagem', fn: () => Z.imagem(p, p.q) }, { icon: '🚪', t: 'Tirar do museu', s: 'Abre espaço na parede', fn: async () => { if (!(await U.confirm('Tirar do museu?', `“${p.n}” sai da parede e não volta. O vigia não vai notar.`, 'Tirar', 'Deixar', '🚪'))) return; const M = B.meta.dz; delete M[k]; M['x' + k.slice(1)] = 1; B.saveMeta(); U.back(); } }] };
};
const viewMuseu = Z.viewMuseu = () => {
  const L = pecas(), U = UI(), n = L.length, dia = B.G ? B.G.year : n, em = n ? Math.min(n, 1 + (dia % 3)) : 0, fi = L.map(p => `<figure><button type="button" data-dzm="${esc(p.k)}" aria-label="${esc(p.n)}, de ${esc(p.q)}">${Z.quadro(p, { leve: 0.8, alt: '' })}</button><figcaption><b>${esc(p.n)}</b>${nota(p)}</figcaption></figure>`); fi.splice(em, 0, vigia);
  return { title: 'Museu', top: `<div class="dz-mu" tabindex="0" role="region" aria-label="Sala do museu"><div>${n ? fi.join('') : `<figure><span class="dz-q r" style="width:152px"><svg viewBox="0 0 256 320" aria-hidden="true"><rect width="256" height="320" fill="#f4eee0"/></svg></span><figcaption><b>Reservado</b>Artista a confirmar</figcaption></figure>${vigia}`}</div></div><p class="note">${esc(n ? X.VIGIA[(dia + n) % X.VIGIA.length] : X.MUSEU0)}</p>`,
    items: n ? [{ note: `${n} de ${MAX} lugares ocupados.${n >= MAX ? ' Quando chega um quadro novo, o mais antigo vai para o depósito.' : ''}` }] : [], mount: el => el.querySelectorAll('[data-dzm]').forEach(b => { b.onclick = () => { B.sfx('tap'); U.push(viewPeca(b.dataset.dzm)); }; }) };
};
Z.itemMuseu = () => { const n = pecas().length; return { icon: '🏛️', t: 'Museu', s: n ? `${n} ${n > 1 ? 'obras' : 'obra'} de vidas passadas e um vigia dormindo` : 'Uma sala vazia e um vigia dormindo', go: true, fn: () => UI().push(viewMuseu) }; };

// ======================================================================
// GUARDAR A IMAGEM
// ======================================================================
Z.imagem = async (o, nome) => {
  if (!DOM) return; try {
    const W = 1080, H = 1500, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), F = "Georgia,'Times New Roman',serif", M = { n: ['#ffffff', 0], c: ['#ffffff', 0], r: ['#c79a63', 34], p: ['#221f29', 26], m: ['#5a3420', 36], d: ['#d2a13a', 38], b: ['#c08a23', 60], v: ['#e9e1cf', 34] }[o.m || 'n'] || ['#fff', 0];
    c.fillStyle = '#ece3d3'; c.fillRect(0, 0, W, H); c.fillStyle = '#a97c50'; c.fillRect(0, H - 110, W, 110); c.fillStyle = '#c9b699'; c.fillRect(0, H - 122, W, 12); const w = 800 - M[1], h = w * 1.25, x = (W - w) / 2, y = 90 + M[1];
    c.save(); c.shadowColor = 'rgba(30,20,20,.4)'; c.shadowBlur = 40; c.shadowOffsetY = 22; c.fillStyle = M[0]; c.fillRect(x - M[1], y - M[1], w + M[1] * 2, h + M[1] * 2); c.restore();
    if (M[1]) { c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 4; c.strokeRect(x - M[1] + 6, y - M[1] + 6, w + M[1] * 2 - 12, h + M[1] * 2 - 12); c.strokeStyle = 'rgba(0,0,0,.3)'; c.strokeRect(x - 3, y - 3, w + 6, h + 6); }
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y); c.scale(w / 256, w / 256); Z.noCanvas(c, o.d); c.restore();
    c.textAlign = 'center'; let z = 40; const t = o.n; do { c.font = `700 ${z}px ${F}`; z -= 2; } while (c.measureText(t).width > 760 && z > 18); const l2 = `${nome}, ${o.y}`; c.font = `400 27px ${F}`; const pw = Math.max(300, Math.min(900, c.measureText(l2).width + 80)); c.font = `700 ${z + 2}px ${F}`; const pl = Math.max(pw, c.measureText(t).width + 80), py = y + h + M[1] + 44;
    c.fillStyle = '#fffdf6'; c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 8; c.shadowOffsetY = 3; c.fillRect((W - pl) / 2, py, pl, 122); c.shadowColor = 'transparent'; c.fillStyle = '#2b2622'; c.fillText(t, W / 2, py + 54); c.font = `400 27px ${F}`; c.fillText(l2, W / 2, py + 94); c.fillStyle = '#fff4e0'; c.font = '700 34px Fredoka,Nunito,sans-serif'; c.fillText(B.MARCA, W / 2, H - 42);
    const arq = `bobolife-${o.n.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'quadro'}.jpg`, blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.92)), u = URL.createObjectURL(blob); let file = null; try { file = new File([blob], arq, { type: 'image/jpeg' }); } catch (e) { file = null; }
    let pode = false; try { pode = !!(file && navigator.canShare && navigator.share && navigator.canShare({ files: [file] })); } catch (e) { pode = false; }
    const i = await UI().modal({ icon: '', title: o.n, html: `<img src="${u}" alt="O quadro com a plaquinha" style="display:block;width:100%;border-radius:8px"><p style="margin-top:10px">Para guardar, segure o dedo na imagem.</p>`, choices: (pode ? [{ t: 'Compartilhar' }] : [{ t: 'Baixar' }]).concat({ t: 'Fechar' }) });
    if (i === 0) { if (pode) try { await navigator.share({ files: [file], text: B.convida(`🖼️ “${o.n}”. Fiz com o dedo.`) }); } catch (e) { /* desistiu */ } else { const a = document.createElement('a'); a.href = u; a.download = arq; a.style.display = 'none'; document.body.appendChild(a); a.click(); a.remove(); } } setTimeout(() => URL.revokeObjectURL(u), 9000);
  } catch (e) { console.error('ateliê imagem', e); UI().toast('Não consegui gerar a imagem.', '⚠️'); }
};
})();
