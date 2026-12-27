/* BoboLife — a folha de hoje (prefixo hj_): o dia de verdade na capa, a página da folhinha e o dia em que o personagem nasceu. DEPOIS de hoje_txt.js.
   HJ.dia(y, m, d) = { n: nome, f: frase, k: data que muda de dia ou '', i, ja: a da casa que cedeu a vez }. HJ.fixo(m, d) = [nome, frase].
   HJ.faz[chave] = h => ({ i, t, fn }) ou null: o que há para fazer num toque (js/sys/hoje_mimos.js). Chave: 'm/d', a data que muda, ou a data de daily.js.
   Numa vida entra só o nome do dia do nascimento, que sai de G.me.birth. O relógio é sempre B.sys.calendario.
   B.meta.dt: hj = último dia em que o de hoje foi feito; o resto é de cada brinquedo. */
'use strict';
(function () {
const B = window.B, HJ = B && B.sys && B.sys.hoje, CAL = B && B.sys && B.sys.calendario, DT = B && B.sys && B.sys.datas;
if (!HJ || !HJ.MESES || !CAL) return;
const esc = s => B.esc(String(s)), DIAS = HJ.MESES.map(m => m.split('\n').map(l => { const p = l.split('|'); return [p[0][0] === '=' ? p[0].slice(1) : 'Dia ' + p[0], p[1]]; }));
const MES = HJ.MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'], SEM = HJ.SEM = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
HJ.fixo = (m, d) => (DIAS[m - 1] || [])[d - 1] || null;
// com artigo: "o Dia de…", "a Véspera de…", "Natal"
const art = HJ.art = n => (/^(Dia|Último|Primeiro|Aniversário|Meio|Domingo|Sábado)/.test(n) ? 'o ' : /^(Véspera|Antevéspera|Sexta|Segunda|Terça|Quarta)/.test(n) ? 'a ' : '') + n;

// AS QUE MUDAM DE DIA. Estações pela conta de Meeus (erro de minutos), no dia de Brasília
const P14 = [485, 324.96, 1934.136, 203, 337.23, 32964.467, 199, 342.08, 20.186, 182, 27.85, 445267.112, 156, 73.14, 45036.886, 136, 171.52, 22518.443, 77, 222.54, 65928.934, 74, 296.72, 3034.906, 70, 243.58, 9037.513, 58, 119.81, 33718.147, 52, 297.17, 150.678, 50, 21.02, 2281.226, 45, 247.54, 29929.562, 44, 325.15, 31555.956];
const BASE = [[2451623.80984, 365242.37404, 0.05169, -0.00411], [2451716.56767, 365241.62603, 0.00325, 0.00888], [2451810.21715, 365242.01767, -0.11575, 0.00337], [2451900.05952, 365242.74049, -0.06223, -0.00823]], R = Math.PI / 180, cE = {};
HJ.estacoes = y => { // [[mês, dia], …]: outono, inverno, primavera, verão
  if (cE[y]) return cE[y];
  return (cE[y] = BASE.map(b => {
    const Y = (y - 2000) / 1000, j = b[0] + b[1] * Y + b[2] * Y * Y + b[3] * Y * Y * Y, T = (j - 2451545) / 36525, W = (35999.373 * T - 2.47) * R; let S = 0;
    for (let i = 0; i < P14.length; i += 3) S += P14[i] * Math.cos((P14[i + 1] + P14[i + 2] * T) * R);
    const t = new Date((j + 0.00001 * S / (1 + 0.0334 * Math.cos(W) + 0.0007 * Math.cos(2 * W)) - 2440587.5) * 864e5 - 108e5 - 7e4); return [t.getUTCMonth() + 1, t.getUTCDate()];
  }));
};
const movel = (y, m, d) => {
  const q = CAL.qual(y, m, d) || { k: '', i: 0 }, s = CAL.semana(y, m, d), md = m * 100 + d;
  if (HJ.MOVEL[q.k] && HJ.MOVEL[q.k][q.i]) return [q.k, q.i];
  // a primeira segunda-feira de fevereiro que não for de carnaval
  if (m === 2 && s === 1 && (d < 8 || (d < 15 && (CAL.qual(y, 2, d - 7) || {}).k === 'carnaval'))) return ['aulas', 0];
  // a sexta-feira depois da quarta quinta-feira de novembro
  if (m === 11 && s === 5 && d > 22 && d < 30) return ['dobro', 0];
  const e = HJ.estacoes(y).findIndex(x => x[0] * 100 + x[1] === md); return e < 0 ? null : ['estacao', e];
};
HJ.dia = (y, m, d) => { const f = HJ.fixo(m, d), v = f && movel(y, m, d); if (!f) return null; if (!v) return { n: f[0], f: f[1], k: '', i: 0, ja: '' }; const x = HJ.MOVEL[v[0]][v[1]]; return { n: x[0], f: x[1], k: v[0], i: v[1], ja: f[0] }; };

// O DIA EM QUE ELE NASCEU: fora do Brasil não há feriado daqui, e o que era nacional vira mundial
HJ.nasc = (G = B.G) => { const b = G && G.me && G.me.birth, f = b && HJ.fixo(b.m, b.d); if (!f) return ''; const la = ((B.sys.travel && B.sys.travel.born && B.sys.travel.born(G)) || G.country) !== 'BR'; return la ? (HJ.SOBR.has(b.m + '/' + b.d) ? '' : f[0].replace(' Nacional', ' Mundial')) : f[0]; };
// o diário guardado não muda (o bebê que nasce antes de este arquivo chegar tem de ser igual ao outro): o nome do dia entra quando a tela desenha a linha
HJ.linha = it => { const t = String(it.t); if (t.slice(0, 13) !== 'Você nasceu u') return t; const n = /no dia \d+\/\d+\/\d+\./.test(t) && B.G && B.G.log && B.G.log[0] && B.G.log[0].items.includes(it) && HJ.nasc(); return n ? t.replace(/(no dia \d+\/\d+\/\d+)\./, `$1, ${n}.`) : t; };
if (typeof document !== 'undefined' && document.getElementById) { const L = document.getElementById('log'); if (L) { L._len = -1; L._anos = null; } }
if (!DT || !DT.palco) return;
if (B.addMenu) B.addMenu('me', { id: 'hj_nasc', order: 57, prison: true, space: true, busca: 'aniversario nascimento data dia folhinha', cond: G => !!HJ.nasc(G), item: G => ({ icon: '🗓️', t: `Nasceu em ${G.me.birth.d === 1 ? '1º' : G.me.birth.d} de ${MES[G.me.birth.m - 1]}`, s: HJ.nasc(G), go: true, fn: () => HJ.abre({ y: G.birthYear, m: G.me.birth.m, d: G.me.birth.d, nasc: 1 }) }) });

// O QUE HÁ PARA FAZER HOJE
HJ.faz = {};
const chaves = h => { const q = HJ.dia(h.y, h.m, h.d); return [q && q.k && q.k + q.i, q && q.k, h.m + '/' + h.d, h.k].filter(Boolean); };
HJ.temFaz = h => chaves(h).some(k => HJ.faz[k]);
HJ.hoje = h => { for (const k of chaves(h)) { try { const r = HJ.faz[k] && HJ.faz[k](h); if (r) return r; } catch (e) { console.error('hj', k, e); } } return null; };
const sel = h => `${h.y}-${h.m}-${h.d}`;
HJ.feito = h => { if (DT.M().hj !== sel(h)) DT.grava('hj', sel(h)); };
const faz = (h, o) => { HJ.feito(h); o.fn(); };

// NA CAPA: a frase, a plaquinha e a folha no canto
const fr0 = DT.frase, longe = h => h.k === 'reis' || h.k === 'virada';
DT.frase = h => { if (!h) return fr0(h); if (!h.seu && h.m === 1 && h.d === 6 && DT.M()['x' + h.y]) return 'A árvore desceu. As luzes também.'; const f = fr0(h), q = HJ.dia(h.y, h.m, h.d); return f && !(longe(h) && !h.seu && !/^Você prometeu/.test(f)) ? f : q ? `Hoje é ${art(q.n)}.` : f; };
for (const k of ['', 'reis', 'virada', 'natal', 'carnaval', 'bissexto', 'pascoa', 'maes', 'pais', 'criancas', 'sexta13', 'niver', 'junina', 'patria']) {
  const f0 = DT.mimo[k];
  DT.mimo[k] = h => { const o = HJ.hoje(h), p = o ? { i: o.i, t: o.t, fn: () => faz(h, o) } : null; const q = f0 && f0(h); return p && (o.ja || !q || (q.vi && DT.M().hj !== sel(h))) ? p : q || p; }; // a folhinha do ano, depois de vista, cede a plaquinha ao que há para fazer hoje
}
B.css(`
.hj-fo{position:absolute;left:calc(12px + env(safe-area-inset-left));top:calc(10px + env(safe-area-inset-top));z-index:3;width:54px;min-height:58px;padding:0;background:#fffdf4;color:var(--ink);border:3px solid var(--ink);border-radius:10px;box-shadow:0 3px 0 var(--ink);display:flex;flex-direction:column;align-items:stretch;text-align:center;font-family:var(--f-t);--tg:0}
.hj-fo small{background:var(--tom-d);color:#fff;font:600 12px/1 var(--f-t);letter-spacing:.8px;padding:4px 0;border-radius:6px 6px 0 0}
.hj-fo b{font:700 27px/1 var(--f-t);padding:4px 0 5px;letter-spacing:-.5px}
.hj-fo.tem::after{content:'';position:absolute;right:-7px;top:-7px;width:15px;height:15px;border-radius:50%;background:#14a39a;border:3px solid var(--ink);box-sizing:border-box}
.hj-fo:active{transform:translateY(2px);box-shadow:0 1px 0 var(--ink)}.hj-fo:focus-visible{outline:3px solid var(--ink);outline-offset:3px}
.hj .dt-fl{min-height:286px;cursor:pointer}.hj .dt-g{flex:none;min-height:96px}.hj .dt-g strong{font-size:96px}.hj .dt-fl h3{margin-top:0}
.hj .dt-fl.dom .dt-g strong{color:#c4291f}.hj .dt-g strong{color:var(--ink)}.hj .dt-to{text-transform:lowercase}
#scr-title .tag{text-wrap:balance}.hj .dt-qu b{position:relative}.hj .dt-to span{white-space:nowrap}
.hj .hj-ex{font:700 14px/1.35 var(--f-b);color:#5d5769;margin:0 0 8px}
.dt-par.hj .dt-bts{margin:26px auto 0;gap:9px}.hj .dt-bts+.hj-nav{margin:9px auto auto}
.hj-nav{display:grid;grid-template-columns:1fr 1.15fr 1fr;gap:8px;width:100%;max-width:340px;flex:none;padding-bottom:4px}.hj-nav .btn{padding:6px 2px;font-size:15px;min-height:44px;border-width:2px;box-shadow:0 2px 0 var(--ink)}
.hj-es{display:flex;gap:10px;width:100%;max-width:340px;margin:10px 0 4px}.hj-es select{flex:1;min-height:52px;border-radius:12px;border:3px solid var(--ink);background:#fff;color:var(--ink);padding:6px 10px;font:700 17px var(--f-b)}
@media(max-height:700px){.hj .dt-qu svg{margin:-30px 0 -14px}.hj .dt-fl{min-height:252px}.hj .dt-g{min-height:80px}.hj .dt-g strong{font-size:78px}}
.hj-pg{display:contents}
@media(orientation:landscape) and (max-height:500px){.hj-pg{flex:1;width:100%;max-width:720px;display:grid;grid-template-columns:minmax(0,316px) minmax(0,1fr);gap:0 24px;align-content:center;justify-items:center}.hj-pg .dt-fo{grid-row:1/3;margin:0}.hj-pg .dt-qu svg,.hj-pg .dt-pg{display:none}.hj-pg .dt-fl{min-height:0!important}.hj-pg .dt-g{min-height:62px!important}.hj-pg .dt-g strong{font-size:58px!important}.dt-par .hj-pg .dt-bts{margin:0 auto;align-self:end}.hj-pg .hj-nav{align-self:start;margin:9px auto 0!important;grid-template-columns:auto auto auto}.hj-pg .hj-nav .btn{white-space:nowrap;letter-spacing:-.2px}}
@media(max-height:740px){[data-texto] .hj .dt-fl{min-height:240px}[data-texto] .hj .dt-g{min-height:64px}[data-texto] .hj .dt-g strong{font-size:60px}}
`);
const folhinha = () => { // a folha do canto acompanha a capa
  const tg = document.querySelector('#scr-title .tag'); if (tg && tg.offsetHeight && !tg.style.height) for (let q = parseFloat(getComputedStyle(tg).fontSize); q > 14 && tg.offsetHeight > q * 1.5 * 2 + 4; q--) tg.style.fontSize = q - 1 + 'px'; // nome comprido com letra Maior: duas linhas, no máximo
  const t = document.getElementById('scr-title'), h = DT.hoje(); if (!t || !t.querySelector) return; let b = t.querySelector('.hj-fo');
  if (!h) { if (b) b.remove(); return; }
  const q = HJ.dia(h.y, h.m, h.d), tem = !!HJ.hoje(h) && DT.M().hj !== sel(h);
  if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'hj-fo'; b.onclick = () => { DT.som('tap'); HJ.abre(); }; t.insertBefore(b, t.firstChild); }
  b.classList.toggle('tem', tem); const x = `<small>${MES[h.m - 1].slice(0, 3).toUpperCase()}</small><b>${h.d}</b>`; if (b.innerHTML !== x) b.innerHTML = x;
  b.setAttribute('aria-label', `Folhinha: ${h.d} de ${MES[h.m - 1]}, ${q.n}${tem ? '. Tem uma coisa para fazer hoje' : ''}`);
};
DT.depois = folhinha;

// A PÁGINA
const anda = (o, n) => { const t = new Date((CAL.num(o.y, o.m, o.d) + n) * 864e5); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() }; };
const nDia = o => CAL.num(o.y, o.m, o.d), vivo = o => { try { const s = B.loadSave(), b = s && !s.dead && s.me && s.me.birth; return b && b.d === o.d && b.m === o.m ? s.me.first : ''; } catch (e) { return ''; } };
const an = o => { const a = DT.M().an; return !!a && a === o.d + '/' + o.m; };
const folha = (o, h) => {
  const q = HJ.dia(o.y, o.m, o.d), s = CAL.semana(o.y, o.m, o.d), am = anda(o, 1), qa = HJ.dia(am.y, am.m, am.d), n = h ? nDia(o) - nDia(h) : 1, ex = [], nm = vivo(o);
  if (o.nasc) ex.push(`Foi quando ${B.G && B.G.me ? B.G.me.first : 'você'} nasceu.`); else { if (q.ja) ex.push(HJ.ADIA[(o.y + o.d) % 3](q.ja)); if (an(o)) ex.push('É o seu dia. A folhinha guarda bolo.'); if (nm) ex.push(`${nm}, da vida que está salva, faz anos.`); if (n > 0 && h && HJ.temFaz({ y: o.y, m: o.m, d: o.d, k: (CAL.qual(o.y, o.m, o.d) || {}).k })) ex.push('Neste dia vai ter o que fazer aqui.'); }
  return `<div class="dt-fl${s ? '' : ' dom'}"><div class="dt-to"><span>${MES[o.m - 1]}${h && h.y === o.y ? '' : ` de ${o.y}`}</span><span>${SEM[s]}</span></div><div class="dt-g"><strong>${o.d}</strong></div><h3>${esc(q.n)}</h3><p>${esc(q.f)}</p>${ex.slice(0, 2).map(x => `<p class="hj-ex">${esc(x)}</p>`).join('')}<div class="dt-pe">${n === 0 ? 'Amanhã' : 'No dia seguinte'}: ${esc(qa.n)}.</div></div>`;
};
HJ.abre = o => {
  if (typeof document === 'undefined') return; const h = DT.hoje(); if (!h && !o) return; const P = DT.palco({ nome: 'A folhinha', cls: 'dt-par hj' }); if (!P) return; pagina(P, o || { y: h.y, m: h.m, d: h.d });
};
const pagina = (P, o, foco) => {
  const h = DT.hoje(), ehHoje = h && !o.nasc && nDia(o) === nDia(h), f = ehHoje ? HJ.hoje(h) : null;
  const el = P.poe(`<div class="hj-pg"><div class="dt-fo"><i class="dt-pg"></i><div class="dt-qu"><svg viewBox="0 6 320 84" aria-hidden="true">${DT.paisagem || ''}</svg><b>MERCEARIA DO SEU BOBO · FIADO SÓ AMANHÃ</b></div><div class="dt-bl">${folha(o, h)}</div></div><div class="dt-bts">${f ? `<button type="button" class="btn primary big" data-f><span aria-hidden="true">${f.i}</span> ${esc(f.t)}</button>` : ''}<button type="button" class="btn${f ? '' : ' primary big'}" data-m>Mandar no grupo</button></div><div class="hj-nav"><button type="button" class="btn" data-n="-1">‹ Antes</button><button type="button" class="btn" data-e>${ehHoje || !h ? 'Outro dia' : 'Hoje'}</button><button type="button" class="btn" data-n="1">Depois ›</button></div></div>`, foco || (f ? '[data-f]' : '[data-m]'));
  const bl = el.querySelector('.dt-bl'), q = HJ.dia(o.y, o.m, o.d), vai = n => {
    const p = anda(o, n); if (p.y < 1900 || p.y > 2700) return; const v = n > 0 && !DT.calmo() ? bl.firstElementChild.cloneNode(true) : null; DT.som(n > 0 ? 'pop' : 'tap'); pagina(P, p, `[data-n="${n}"]`);
    if (v) { v.classList.add('dt-cai'); v.setAttribute('aria-hidden', 'true'); P.el.querySelector('.dt-bl').appendChild(v); setTimeout(() => v.remove(), 620); }
  };
  el.querySelectorAll('[data-n]').forEach(b => { b.onclick = () => vai(+b.dataset.n); }); bl.onclick = () => vai(1);
  const vigia = () => { if (!bl.isConnected) return; const a = DT.hoje(), n = a ? nDia(a) - nDia(h) : 0; if (!n) { P.espera(1000, vigia); return; } if (a.y !== h.y) { P.fecha(); DT.olha(); } else if (n === 1) vai(1); else pagina(P, { y: a.y, m: a.m, d: a.d }); }; if (ehHoje) P.espera(1000, vigia); // meia-noite com a folha aberta: ela vira sozinha
  el.querySelector('[data-e]').onclick = () => { DT.som('tap'); if (ehHoje || !h) escolhe(P, o); else pagina(P, { y: h.y, m: h.m, d: h.d }); };
  if (f) el.querySelector('[data-f]').onclick = () => { DT.som('tap'); P.fecha(); faz(h, f); };
  el.querySelector('[data-m]').onclick = e => HJ.manda(P, e.currentTarget, { arq: `${o.d}-${o.m}`, topo: `${MES[o.m - 1]} de ${o.y}`, lado: SEM[CAL.semana(o.y, o.m, o.d)], num: String(o.d), nome: q.n, frase: q.f, texto: ehHoje ? `Bom dia! Hoje é ${art(q.n)}. ${q.f}` : `${o.d}/${o.m}: ${q.n}. ${q.f}`, volta: () => pagina(P, o) });
};
const escolhe = (P, o) => {
  const ops = (n, f, s) => Array.from({ length: n }, (_, i) => `<option value="${i + 1}"${i + 1 === s ? ' selected' : ''}>${f(i)}</option>`).join('');
  const el = P.poe(`<div class="dt-meio"><h2>Que dia você quer ver?</h2><p>O do seu aniversário, o de alguém, o da prova.</p><div class="hj-es"><select data-d aria-label="Dia">${ops(31, i => i + 1, o.d)}</select><select data-ms aria-label="Mês">${ops(12, i => MES[i], o.m)}</select></div><div class="dt-bts"><button type="button" class="btn primary big" data-v>Ver esse dia</button><button type="button" class="btn" data-a>É o meu aniversário</button><button type="button" class="btn liso" data-x2>Voltar</button></div></div>`, '[data-d]');
  const pega = () => { const m = +el.querySelector('[data-ms]').value, d = Math.min(+el.querySelector('[data-d]').value, DIAS[m - 1].length); let y = o.y; if (m === 2 && d === 29) while (new Date(Date.UTC(y, 1, 29)).getUTCMonth() !== 1) y++; return { y, m, d }; };
  el.querySelector('[data-v]').onclick = () => { DT.som('tap'); pagina(P, pega()); };
  el.querySelector('[data-a]').onclick = () => { const p = pega(); DT.som('good'); DT.grava('an', p.d + '/' + p.m); pagina(P, p); };
  el.querySelector('[data-x2]').onclick = () => { DT.som('tap'); pagina(P, o); };
};

// O CARTÃO PARA O GRUPO: { arq, topo, lado, num (número ou estrelas), nome, frase, texto, volta }
const I = '#1e1b2e', FT = "Fredoka,'Trebuchet MS',sans-serif", FB = "Nunito,'Segoe UI',sans-serif";
const cartao = o => {
  const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1080; const x = cv.getContext('2d'), ret = (a, b, w, h, c, r) => { x.fillStyle = c; x.beginPath(); const [p, q, s, t] = Array.isArray(r) ? r : [r, r, r, r], z = a + w, v = b + h; x.moveTo(a + p, b); x.arcTo(z, b, z, v, q); x.arcTo(z, v, a, v, s); x.arcTo(a, v, a, b, t); x.arcTo(a, b, z, b, p); x.closePath(); x.fill(); };
  const linhas = (s, max) => { const L = []; let l = ''; for (const w of s.split(' ')) { const t = l ? l + ' ' + w : w; if (l && x.measureText(t).width > max) { L.push(l); l = w; } else l = t; } return L.concat(l); };
  const bloco = (s, y, tam, fo, p, c, max, n) => { let L; do { x.font = `${p} ${tam}px ${fo}`; L = linhas(s, max); tam -= 3; } while ((L.length > n || L.some(l => x.measureText(l).width > max)) && tam > 26); for (let m = max - 20; m > 200; m -= 20) { const K = linhas(s, m); if (K.length > L.length || K.some(l => x.measureText(l).width > m)) break; L = K; } x.fillStyle = c; for (const l of L) { x.fillText(l, 540, y); y += (tam + 3) * 1.16; } return y; };
  ret(0, 0, 1080, 1080, '#ffc83d', 0); ret(104, 108, 880, 880, I, 44); ret(90, 84, 900, 880, I, 44); ret(100, 94, 880, 860, '#fffdf4', 36); ret(100, 94, 880, 96, '#c4291f', [36, 36, 0, 0]);
  x.fillStyle = I; for (const a of [300, 780]) { x.beginPath(); x.arc(a, 94, 22, 0, 7); x.fill(); }
  x.textBaseline = 'alphabetic'; x.fillStyle = '#fff'; x.font = `600 46px ${FT}`; x.textAlign = 'left'; x.fillText(o.topo, 140, 160); x.textAlign = 'right'; x.fillText(o.lado, 940, 160); x.textAlign = 'center';
  const est = !/^\d/.test(o.num); x.font = `700 ${est ? 130 : 290}px ${FT}`; x.fillStyle = o.lado === 'domingo' ? '#c4291f' : est ? '#e0a100' : I; x.fillText(o.num, 540, est ? 370 : 462);
  let y = bloco(o.nome, est ? 480 : 570, 78, FT, 700, I, 790, 3); bloco(o.frase, y + 12, 46, FB, 700, '#4a4458', 780, 4);
  x.font = `700 44px ${FT}`; const b = x.measureText('Bobo').width, l = x.measureText('Life').width; x.textAlign = 'left'; x.fillStyle = I; x.fillText('Bobo', 540 - (b + l) / 2, 920); x.fillStyle = '#ff5a4e'; x.fillText('Life', 540 - (b + l) / 2 + b, 920);
  return cv;
};
HJ.cartao = cartao;
HJ.manda = (P, bt, o) => DT.mostra(P, bt, { nome: `bobolife-${o.arq}.png`, frase: o.texto, alt: `${o.nome}. ${o.frase}`, rot: 'Mandar no grupo', pe: 'Voltar', volta: o.volta, faz: async () => { try { await Promise.race([Promise.all(['700 80px Fredoka', '700 40px Nunito'].map(s => document.fonts.load(s))), new Promise(r => setTimeout(r, 1500))]); } catch (e) { } return cartao(o); } });
})();
