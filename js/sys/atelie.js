/* BoboLife — ateliê (4 de 6): os quadros de uma vida. Pintar, dar nome, emoldurar, vender, dar, pendurar, deixar de herança.
   Estado, só em G.dz:
     sm semente da vida · gl { d, y, a, tm, s, u, b (em branco), v: [[id, quem, o que viu]], lu: c casa de infância | m comigo | w carteira | x foi embora, n: voltas, uy, rp: o que era }
     ob [{ i, d traço, n título, y, a, m moldura, s segundos, u arrependimentos, q nota, on: g guardado | p parede | v vendido | d dado, to, tn, lu, pr preço, py, c crítica, j jornal, ck, nt verso, hr herdado de, mu museu, vi de cabeça para baixo }]
     n contador · cv críticas · c0 ano da primeira · tt traços na vida · ve vendidos · x arcos já vividos
   Nada aqui escreve em B.meta: o museu (atelie_museu.js) é quem guarda, na morte.
   Sem tela (robô, simulação, "E se?"), a tinta decide e tudo segue igual. */
'use strict';
(function () {
const B = window.B, Z = B.sys.atelie, X = Z.X, UI = () => B.ui, esc = s => B.esc(s);
const VIVOS = 12, PAREDE = 4, PORANO = 3;
const st = Z.st = (G = B.G) => G.dz || (G.dz = { sm: Z.hash([B.name(G.me), G.birthYear, G.city || '', G.me.g].join('|')) % 1e9, ob: [], n: 0 });
const tem = Z.tem = (G = B.G) => !!(G && G.dz && G.dz.ob && G.dz.ob.length);
const seguro = Z.seguro = (f, d) => { try { return f(); } catch (e) { console.error('ateliê', e); return d; } };
const cap = Z.cap = s => s.charAt(0).toUpperCase() + s.slice(1), lc = s => s.charAt(0).toLowerCase() + s.slice(1);

// ---------- gente ----------
const quem = Z.quem = p => { const f = p.g === 'f'; if (p.rel === 'mae' || p.rel === 'pai') return f ? 'a sua mãe' : 'o seu pai'; if (['avo', 'tio', 'irmao', 'padrasto', 'primo', 'sogro', 'cunhado'].includes(p.rel)) return (f ? 'a sua ' : 'o seu ') + lc(B.relName(p)) + ' ' + p.first; return p.first; };
const de = Z.de = p => { const q = quem(p); return /^[ao] seu|^[ao] sua/.test(q) ? 'd' + q : 'de ' + q; };
Z.para = p => { const q = quem(p); return /^o /.test(q) ? 'ao ' + q.slice(2) : /^a /.test(q) ? 'à ' + q.slice(2) : 'a ' + q; };
const ele = Z.ele = p => (p.g === 'f' ? 'ela' : 'ele');

// ---------- medidas (com o que só a mão sabe) ----------
const cacheM = new Map();
const mede = Z.medidas = o => { let m = cacheM.get(o.d); if (!m) { m = Z.mede(o.d); if (cacheM.size > 60) cacheM.clear(); cacheM.set(o.d, m); } return Object.assign({ s: o.s | 0, u: o.u | 0, ti: o.n || '', nota: o.q | 0 }, m); };
const mao = Z.mao = (G = B.G) => (G.skills && G.skills.desenho) || 0;
const nota = (G, m, sem) => { const esf = Math.min(1, m.n / 34) * 0.4 + Math.min(1, m.nc / 5) * 0.3 + Math.min(1, (1 - m.vz) * 1.7) * 0.3; return Math.round(B.clamp(mao(G) * 0.62 + esf * 26 + (sem % 14) + (m.branco ? 9 : 0), 1, 100)); };
// valor de hoje, sem inflação: a mão, as medidas, a fama e quantos já foram vendidos
const valor = Z.valor = (G, o) => { const s = st(G), f = Math.min(100, G.fame || 0) / 100, v = (70 + o.q * o.q * 0.34) * (1 + Math.pow(f, 1.7) * 22) * (1 + Math.min(8, s.ve | 0) * 0.1) * (s.x && s.x.ex ? 1.25 : 1) * (o.hr ? 0.8 : 1); return v; };
const redondo = v => { const k = Math.pow(10, Math.max(1, Math.floor(Math.log10(Math.max(10, v))) - 1)); return Math.max(10, Math.round(v / k) * k); };
Z.redondo = redondo;

// ======================================================================
// IMAGENS
// ======================================================================
const DOM = Z.DOM = typeof document !== 'undefined' && !!document.head && typeof document.createElement === 'function';
if (DOM) B.css(`
.dz-q{--e:9px;position:relative;display:inline-block;line-height:0;vertical-align:top;filter:drop-shadow(0 5px 5px rgba(20,10,30,.28))}
.dz-q>svg{display:block;width:100%;height:auto}
.dz-q.r{padding:var(--e);background:repeating-linear-gradient(92deg,#c79a63 0 7px,#b98a53 7px 9px,#d2a872 9px 15px)}.dz-q.r::after{content:"";position:absolute;inset:var(--e);box-shadow:0 0 0 1px #8b6236,inset 0 2px 5px rgba(0,0,0,.35)}
.dz-q.p{padding:calc(var(--e)*.55);background:#221f29}.dz-q.p>svg{outline:calc(var(--e)*.6) solid #f8f5ee;outline-offset:0;margin:calc(var(--e)*.6);width:calc(100% - var(--e)*1.2)}
.dz-q.m{padding:var(--e);background:linear-gradient(135deg,#6d4226,#4a2a17 55%,#633a21);box-shadow:inset 0 0 0 2px #8a5a38,inset 0 0 0 calc(var(--e) - 2px) transparent,inset 0 0 0 var(--e) #2f1a0e00}.dz-q.m::after{content:"";position:absolute;inset:calc(var(--e) - 2px);border:2px solid #c69a5b}
.dz-q.d{padding:var(--e);background:linear-gradient(135deg,#f3d27a,#c8952c 40%,#f6dc91 60%,#b17f1f);box-shadow:inset 0 0 0 2px #8d6414}.dz-q.d::after{content:"";position:absolute;inset:calc(var(--e)*.45);border:2px solid #9a6f1a;opacity:.55}
.dz-q.b{padding:calc(var(--e)*1.5);background:radial-gradient(circle at 50% 50%,#f7e19b 0 22%,#c08a23 24% 46%,transparent 48%) 0 0/calc(var(--e)*1.5) calc(var(--e)*1.5) round,linear-gradient(135deg,#d9a93f,#9a6b16)}.dz-q.b::after{content:"";position:absolute;inset:calc(var(--e)*1.3);border:2px solid #7c5510}
.dz-q.v{padding:var(--e);background:#e9e1cf;border-radius:46% 46% 6px 6px/30% 30% 4px 4px;box-shadow:inset 0 0 0 3px #b9a27a}.dz-q.v>svg{border-radius:46% 46% 0 0/28% 28% 0 0}
.dz-q.c::before,.dz-q.c::after{content:"";position:absolute;z-index:1;width:34%;height:13px;background:#e9d9a6e6;top:-5px;left:-8%;transform:rotate(-32deg)}.dz-q.c::after{left:auto;right:-8%;transform:rotate(31deg)}
.dz-rec{position:relative;margin:4px 0 2px;padding:14px 14px 12px;background:#f1ead9;color:#2b2622;text-align:left;clip-path:polygon(0 0,100% 0,100% 98%,94% 100%,88% 98.6%,78% 100%,66% 98.8%,55% 100%,42% 98.8%,30% 100%,18% 98.7%,8% 100%,0 98.4%)}
.dz-rec h4{margin:0 0 8px;padding-bottom:5px;border-bottom:3px double #2b262299;font:700 15px/1.2 Georgia,'Times New Roman',serif;display:flex;justify-content:space-between;gap:10px;align-items:baseline}.dz-rec h4 small{font:400 11px/1.2 Georgia,serif;opacity:.75;white-space:nowrap}
.dz-rec .dz-q{float:left;width:37%;max-width:132px;margin:3px 12px 6px 2px}.dz-rec p{margin:0 0 6px;font:400 15px/1.45 Georgia,'Times New Roman',serif}.dz-rec p.as{clear:both;margin:4px 0 0;text-align:right;font-style:italic;font-size:13px}
.dz-gel{position:relative;margin:2px auto 12px;padding:26px 0 22px;border-radius:16px 16px 6px 6px;background:linear-gradient(90deg,#dfe7ea,#f7fafb 16%,#eef3f5 82%,#cfd9dd);box-shadow:inset 0 0 0 2px #b9c5ca,inset 0 -26px 24px -18px #9fb0b766;text-align:center}
.dz-gel::after{content:"";position:absolute;right:14px;top:22px;bottom:26px;width:9px;border-radius:6px;background:linear-gradient(90deg,#aab7bd,#e8eef0 45%,#8d9ba1)}
.dz-fo{position:relative;display:inline-block;width:52%;max-width:190px;line-height:0;transform:rotate(-2.2deg);filter:drop-shadow(0 4px 4px rgba(20,30,40,.25))}.dz-fo>svg{width:100%;height:auto;display:block}
.dz-fo::before,.dz-fo::after{content:"";position:absolute;top:-8px;width:20px;height:20px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ff9a8f,#df332a 60%,#a9221b);left:10%;z-index:1}.dz-fo::after{left:auto;right:10%;top:-6px;background:radial-gradient(circle at 35% 30%,#ffe9a8,#f2b320 60%,#b67f0d)}
.dz-fo.dob::before,.dz-fo.dob::after{border-radius:0;background:none;width:auto;height:auto;inset:0;left:0;right:0;top:0;background:linear-gradient(90deg,transparent 24.4%,#0002 24.8%,#fff9 25.4%,transparent 26%,transparent 49.300%,#0003 49.800%,#fffa 50.300%,transparent 51%,transparent 74.300%,#0002 74.800%,#fff9 75.300%,transparent 76%)}.dz-fo.dob::after{background:linear-gradient(transparent 49%,#0003 49.700%,#fffa 50.300%,transparent 51.200%)}.dz-fo.dob>svg{filter:sepia(.42) saturate(.75) brightness(.97)}
.dz-fo.vel>svg{filter:sepia(.38) saturate(.8)}.dz-fo.fita::before,.dz-fo.fita::after{border-radius:0;width:42px;height:14px;background:#f4e6b0cc;transform:rotate(-24deg);left:-14px;top:2px}.dz-fo.fita::after{left:auto;right:-14px;transform:rotate(28deg);top:4px}
.dz-cen{text-align:center;margin:2px 0 12px}.dz-pg{margin:0 0 8px}.dz-vz{margin:0;padding:0;list-style:none;text-align:left}.dz-vz li{padding:7px 0;border-top:1px solid var(--line)}.dz-vz li:first-child{border:0}.dz-vz b{font-family:var(--f-t);font-weight:600}.dz-fe{margin:10px 0 0;font-style:italic;color:var(--tx2)}
.dz-ga{display:grid;grid-template-columns:repeat(3,1fr);gap:14px 12px;padding:6px 2px 4px}.dz-ga button{padding:0;text-align:center;display:flex;flex-direction:column;gap:7px;align-items:center;justify-content:flex-start;min-height:44px}.dz-ga .dz-q{--e:5px;width:100%;max-width:120px;transition:transform .1s}.dz-ga button:active .dz-q{transform:scale(.97)}.dz-ga span{font:600 13px/1.25 var(--f-t);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}.dz-ga small{display:block;font:400 12px/1.3 var(--f-b);color:var(--tx2)}
.dz-pa{margin:-4px -4px 12px;padding:26px 14px 30px;text-align:center;border-radius:14px;background:linear-gradient(transparent 84%,#0001 84% 85%,transparent 85%),light-dark(#e9dfcd,#38322f);box-shadow:inset 0 -12px 0 light-dark(#c9a878,#5a4431)}.dz-pa .dz-q{width:62%;max-width:240px}
.dz-pa p{margin:16px auto 0;display:inline-block;background:light-dark(#fffdf6,#efe9dc);color:#2b2622;padding:7px 14px;border-radius:3px;box-shadow:0 1px 2px #0004;font:400 13px/1.35 Georgia,serif;max-width:92%}.dz-pa p b{display:block;font-size:15px}
.dz-du{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:4px 0 12px;text-align:center}.dz-du .dz-q{--e:6px;width:100%}.dz-du small{display:block;margin-top:7px;font-weight:700}
.dz-li{margin:8px 0 0;padding:12px 14px;border-radius:4px 12px 12px 4px;text-align:left;color:#2b2622;background:repeating-linear-gradient(#fffdf4 0 27px,#d9e3ea 27px 28px);box-shadow:inset 5px 0 0 #8c2340,0 2px 5px #0003}.dz-li p{margin:0;font:400 16px/28px 'Segoe Print','Bradley Hand','Comic Sans MS',cursive}.dz-li p i{font-size:13px;opacity:.75}
.dz-ri{stroke-dasharray:1;animation:dzri 1s linear both}@keyframes dzri{0%{stroke-dashoffset:1;opacity:0}2%{opacity:var(--o)}100%{stroke-dashoffset:0;opacity:var(--o)}}.dz-ap{animation:dzap .3s ease-out both}@keyframes dzap{from{opacity:0}to{opacity:var(--o)}}
@media(max-height:820px){.modal-card .dz-gel{padding:16px 0 12px}}@media(max-height:700px){.modal-card .dz-gel{padding:9px 0 7px}.modal-card .dz-gel .dz-fo{max-width:88px}}
@media(orientation:landscape) and (max-height:480px){.modal-card :is(.dz-cen,.dz-du) .dz-q,.modal-card .dz-fo{max-width:104px}.modal-card .dz-gel{padding:14px 0 10px}}
`);
// refazer o desenho na frente do jogador: uma vez por abertura, e nunca com o movimento reduzido
const anda = s => (s && DOM && !(B.conforto && B.conforto.calmo && B.conforto.calmo()) ? s : 0);
const quadro = Z.quadro = (o, x = {}) => `<span class="dz-q ${o.m && o.m !== 'n' ? o.m : ''}"${x.w ? ` style="width:${x.w}"` : ''}>${Z.svg(o.d, { vira: x.vira, leve: x.leve, anima: anda(x.anima), alt: x.alt === undefined ? `Quadro “${o.n}”` : x.alt })}</span>`;
const folha = Z.folha = (d, c = '', anima) => `<span class="dz-fo ${c}">${Z.svg(d, { alt: 'O desenho', anima: anda(anima) })}</span>`;
Z.geladeira = d => `<div class="dz-gel">${folha(d)}</div>`;

// ======================================================================
// A CRÍTICA
// ======================================================================
const critico = Z.critico = G => X.CRITICOS[st(G).sm % X.CRITICOS.length];
const anosPal = n => X.ext(n) + (n === 1 ? ' ano' : ' anos');
const fala = (G, f, m) => { const s = st(G), c = critico(G); return (typeof f === 'function' ? f(m) : f).replace(/\{ti\}/g, m.ti).replace(/\{nome\}/g, B.name(G.me)).replace(/\{EL\}/g, G.me.g === 'f' ? 'Ela' : 'Ele').replace(/\{n\}/g, X.ext(Math.max(2, G.year - (s.c0 || G.year)))).replace(/\{v\}/g, X.ext(s.cv | 0, 1)).replace(/\{tt\}/g, B.fmtNum ? B.fmtNum(s.tt | 0) : String(s.tt | 0).replace(/\B(?=(\d{3})+$)/g, '.')).replace(/\{cr\}/g, c[0]); };
const fresca = (k, L, G, m) => fala(G, B.freshPick('dz_' + k, L), m);
const ORDM = ['', '', 'segundo', 'terceiro', 'quarto', 'quinto', 'sexto', 'sétimo'], ORDF = ['', '', 'segunda', 'terceira', 'quarta', 'quinta', 'sexta', 'sétima'];
const criticar = Z.criticar = (G, o) => {
  const s = st(G), m = mede(o), jov = G.me.age < 18, nv = o.q < 26 ? 0 : o.q < 48 ? 1 : o.q < 70 ? 2 : o.q < 88 ? 3 : 4, ult = s.ob.filter(x => x !== o && x.ck).slice(-2).map(x => x.ck).join(' ').split(' ');
  s.tt = (s.tt | 0) + m.n; const L = Object.keys(X.OBS).map(k => [k, X.OBS[k].w(m)]).filter(x => x[1] > 0).map(([k, w]) => [k, w * (ult.includes(k) ? 0.55 : 1) * B.randf(0.82, 1.18)]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  const a = L[0], b = L.find((k, i) => i && k !== 'meio'); o.ck = [a, b].filter(Boolean).join(' ');
  if (jov) { o.j = X.JORNAL.esc[(s.sm + o.i) % 3]; s.fr = fresca('o_' + a, X.OBS[a].t, G, m); o.c = s.fr + ' ' + fresca('prof', X.PROF, G, m); o.cq = 'a professora de Artes'; return o; }
  s.cv = (s.cv | 0) + 1; if (s.c0 == null) s.c0 = G.year; const anos = G.year - s.c0, c = critico(G); o.cq = c[0];
  const T = X.JORNAL[nv >= 2 || (G.fame || 0) > 30 || (s.x && s.x.ex) ? 'cul' : 'bai']; o.j = T[s.sm % 3];
  if (s.cv >= 7 && anos >= 22 && !s.ul) { s.ul = G.year; s.fr = ''; o.c = fala(G, X.ULTIMA, m); return o; }
  if (s.ul) { const n = X.CRITICOS[(s.sm + 3) % X.CRITICOS.length]; o.cq = n[0]; }
  const P = [];
  if (!s.ul && anos >= 6 && s.cv >= 4 && B.chance(0.45)) P.push(fresca('abrev', X.ABREV, G, m)); else { const x = B.freshPick('dz_abre', X.ABRE); if (x) P.push(x); }
  s.fr = fresca('o_' + a, X.OBS[a].t, G, m); P.push(s.fr); if (b) P.push(fresca('o_' + b, X.OBS[b].t, G, m));
  const rep = s.ob.filter(x => x !== o && x.n.toLowerCase() === o.n.toLowerCase()).length + 1;
  if (rep > 1 && rep < 8) P.push(fresca('tr', X.TITREP, G, m).replace('{q}', ORDM[rep]).replace('{Q}', cap(ORDM[rep])).replace('{os}', rep === 2 ? 'O outro foi avisado?' : 'Os outros foram avisados?').replace('{qa}', ORDF[rep])); else { const t = X.TIT.findIndex(x => x[0].test(o.n)); if (t < X.TIT.length - 1 ? B.chance(0.7) : B.chance(0.3)) P.push(fresca('t' + t, X.TIT[t][1], G, m)); }
  P.push((G.fame || 0) >= 55 && nv < 4 && B.chance(0.6) ? fresca('fama', X.FAMA, G, m) : fresca('f' + nv, X.FIM[nv], G, m)); o.c = P.join(' '); return o;
};
Z.recorte = (o, x = {}) => `<div class="dz-rec"><h4><span>${esc(o.j || 'A Voz do Bairro')}</span><small>${o.y}</small></h4>${x.semFoto ? '' : quadro(o)}<p>${esc(o.c || '')}</p><p class="as">${esc(o.cq || '')}</p></div>`;

// ======================================================================
// PINTAR
// ======================================================================
const semente = (G, k) => (st(G).sm + (k | 0) * 7919 + G.year * 31) >>> 0;
const poda = Z.poda = s => {
  const com = s.ob.filter(o => o.d), fora = com.filter(o => (o.on === 'v' || o.on === 'd') && !o.mu).sort((a, b) => a.y - b.y).concat(com.filter(o => o.on === 'g' && !o.mu && !o.nt).sort((a, b) => a.q - b.q));
  for (let k = com.length - VIVOS; k > 0 && fora.length; k--) { const o = fora.shift(); if (o.on === 'g') s.ob = s.ob.filter(x => x !== o); else { o.d = ''; delete o.c; delete o.ck; } }
  while (s.ob.length > 34) { const i = s.ob.findIndex(o => !o.d); if (i < 0) break; s.ob.splice(i, 1); }
  const peso = () => s.ob.reduce((t, o) => t + (o.d ? o.d.length : 0), 0); for (let k = 0; peso() > 15000 && k < 12; k++) { const o = s.ob.filter(x => x.d.length > 900).sort((a, b) => b.d.length - a.d.length)[0]; if (!o) break; o.d = Z.encolhe(o.d, 900); }
};
Z.encolhe = (d, max) => { if (!d || d.length <= max) return d; const D = Z.le(d); return Z.escreve(D.k, D.bg, D.t, max); };
const sugere = (G, o, tipo) => {
  const m = mede(o), L = [], u = k => { const l = X.SUG[k]; if (l) L.push(B.freshPick('dz_s' + k, l)); }; if (tipo && X.NOMES[tipo]) L.push(B.freshPick('dz_n' + tipo, X.NOMES[tipo]));
  if (m.branco) u('branco'); else { const c = m.cs[0] && X.SUG.cores[m.cs[0][0]]; if (c && !tipo) L.push(B.freshPick('dz_sc' + m.cs[0][0], c)); if (!tipo) { if (m.n === 1) u('n1'); else if (m.fe >= 4) u('fe'); else if (m.re >= 6) u('re'); else if (m.pt > 18) u('pt'); if (m.vz > 0.85) u('vz'); else if (m.vz < 0.12) u('cheio'); } }
  while (L.length < 3) { const x = B.freshPick('dz_sg', X.SUG.g); if (!L.includes(x)) L.push(x); } const ja = new Set(st(G).ob.map(x => x.n)); return [...new Set(L.filter(x => !ja.has(x)).concat(L))].slice(0, 3);
};
const batiza = async (G, o, tipo) => {
  const L = sugere(G, o, tipo), k = await UI().modal({ icon: '', title: 'Falta o nome', html: `<div class="dz-cen">${quadro(o, { w: '46%' })}</div>`, choices: L.map(t => ({ t: `“${t}”` })).concat({ t: 'Escrever outro' }) });
  if (k == null || k < L.length) return L[k || 0]; const v = await UI().ask('O nome do quadro', '', '', { icon: '🖌️', max: 40, ok: 'Assinar', placeholder: L[0] }); return (v || '').replace(/\s+/g, ' ').trim().slice(0, 40) || L[0];
};
const pinta = Z.pintar = async (auto, velho) => {
  const G = B.G, s = st(G); if (B.used('dz_pinta') >= PORANO) return { t: 'Três telas em um ano. A mão pediu para ver televisão.', icon: '🖌️', toast: true, nolog: true };
  let r; const ch = 'a' + s.sm + (velho ? '.' + velho.i : ''); if (auto || !Z.podeTela()) { r = Z.pinta('t', semente(G, s.n + 1)); if (velho) { const V = Z.le(velho.d); r = { d: Z.escreve('t', V.bg, V.t.concat(Z.le(r.d).t.slice(-9))), s: r.s, u: r.u }; } }
  else r = await Z.desenha({ k: 't', ch, titulo: velho ? `“${velho.n}”` : 'A sua tela', chama: 'A tela está em branco. Ela não tem pressa.', ini: velho && velho.d });
  if (!r) return null; if (B.G !== G || G.dead) return null; B.limit('dz_pinta', PORANO);
  const o = velho || { i: ++s.n, n: '', y: G.year, a: G.me.age, m: 'n', on: 'g' }; o.d = r.d; o.s = (velho ? velho.s | 0 : 0) + r.s; o.u = (velho ? velho.u | 0 : 0) + r.u; if (!velho) s.ob.push(o);
  const m = mede(o); o.q = nota(G, m, semente(G, o.i)); if (!velho) o.n = await batiza(G, o, r.tipo); criticar(G, o); B.skill('desenho', B.rand(2, 5)); if (B.used('dz_pinta') === 1) B.stat('hap', B.rand(3, 6)); poda(s);
  if (s.n === 1 && !velho) B.memory(`Pintou o primeiro quadro, “${o.n}”`, '🎨');
  return { t: `${velho ? 'Você retocou' : 'Você pintou'} “${o.n}”. ${s.fr ? `${o.cq === 'a professora de Artes' ? 'No mural da escola' : G.prison ? 'O jornal chegou enrolado no pão' : 'No jornal'}: “${s.fr}”` : `No jornal saiu a última coluna de ${o.cq}. É sobre os seus quadros.`}`, icon: '', title: `“${o.n}”`, html: Z.recorte(o), c: 'good', keep: true, choices: [{ t: 'Recortar e guardar' }] };
};

// ======================================================================
// O QUE FAZER COM UM QUADRO
// ======================================================================
const paga = v => (B.sys.special && B.sys.special.starEarn ? B.sys.special.starEarn(v) : (B.earn(v), v));
Z.paga = paga;
const vende = async o => {
  const G = B.G, s = st(G); if (B.used('dz_vende') >= 2) return { t: 'Você já vendeu dois este ano. Mais que isso vira loja.', icon: '🖼️', toast: true, nolog: true };
  const m = mede(o), R = Z.rng(semente(G, o.i * 13)), V = s.cp || (s.cp = []), P = (P0 => { const n = P0.filter(c => !V.includes(X.COMP.indexOf(c))); return n.length >= 3 ? n : (V.length = 0, P0); })(X.COMP.filter(c => !c.ok || seguro(() => c.ok(m)))), L = []; while (L.length < 3 && P.length) L.push(P.splice(Math.floor(R() * P.length), 1)[0]);
  const pr = L.map(c => redondo(B.price(valor(G, o) * c.f * (0.82 + R() * 0.36)))), k = await UI().modal({ icon: '', title: `Três interessados em “${o.n}”`, html: `<div class="dz-cen">${quadro(o, { w: '38%' })}</div><ul class="dz-vz">${L.map(c => `<li><b>${esc(c.q)}</b> ${esc(c.t(m))}</li>`).join('')}</ul>`, choices: L.map((c, i) => ({ t: `${c.q.replace(/^(Um|Uma) (.*)$/, (a, b, d) => cap(d))} · ${B.fmt(pr[i])}` })).concat({ t: 'Não vender' }) });
  if (k == null || k >= L.length || G.dead) return null; B.limit('dz_vende', 2); const c = L[k]; V.push(X.COMP.indexOf(c)); const v = paga(pr[k]); Object.assign(o, { on: 'v', lu: c.lu, pr: v, py: G.year, tn: lc(c.q) }); s.ve = (s.ve | 0) + 1; B.stat('hap', 3); if (s.ve === 1) B.memory(`Vendeu o primeiro quadro, “${o.n}”`, '🖼️'); if (s.ve % 3 === 0) B.fame(1); poda(s);
  return { t: `Você vendeu “${o.n}” por ${B.fmt(v)}. Agora mora ${c.lu}.`, icon: '🖼️', title: 'Vendido', c: 'good money' };
};
const DAR = ['mae', 'pai', 'padrasto', 'avo', 'irmao', 'conjuge', 'noivo', 'namorado', 'filho', 'neto', 'enteado', 'tio', 'primo', 'melhoramigo', 'amigo', 'sogro', 'cunhado', 'sobrinho', 'colega', 'chefe'];
const pessoas = G => B.npcs(DAR).filter(p => !p.away && p.age >= 3).sort((a, b) => (b.bond ?? 50) - (a.bond ?? 50));
const da = (o, p) => {
  const G = B.G, s = st(G); if (!B.limit('dz_dar', 2)) return { t: 'Dois quadros dados no mesmo ano. As pessoas começam a trancar a porta.', icon: '🎁', toast: true, nolog: true };
  const m = mede(o), g = (p.bond ?? 50) + (o.q - 45) * 0.35 + B.rand(-14, 14) - (m.branco ? 12 : 0), k = p.age <= 10 ? 1 : g > 84 ? 0 : g > 62 ? 1 : g > 42 ? 2 : g > 26 ? 3 : 4, f = p.age <= 10 ? B.freshPick('dz_darc', X.DARC) : B.freshPick('dz_dar' + k, X.DAR[k]);
  Object.assign(o, { on: 'd', to: p.id, tn: p.first, lu: p.age <= 10 ? 'no quarto' : X.LUG[k], py: G.year }); B.bond(p, [10, 8, 4, 3, 2][k]); B.stat('hap', [6, 5, 3, 2, 0][k]); if (!k) B.memory(`Deu “${o.n}” ${Z.para(p)}`, '🎁', p.id); poda(s);
  return { t: `Você deu “${o.n}” ${Z.para(p)}. ${f(p, o)}`, icon: '🎁', title: `Para ${p.first}`, c: k < 3 ? 'good' : '' };
};
const viewDar = o => () => ({ title: 'Para quem?', items: pessoas(B.G).slice(0, 40).map(p => ({ av: p, t: B.name(p), s: B.relName(p) + ' · ' + B.anos(p.age), meter: { v: p.bond ?? 50, c: '#14a39a' }, fn: () => { const ui = UI(); ui.back(); ui.back(); ui.act(() => da(o, p)); } })).concat(pessoas(B.G).length ? [] : [{ empty: 'Ninguém por perto para receber um quadro.' }]) });
const viewMold = o => () => {
  const G = B.G, jov = G.me.age < 18, L = Object.keys(X.MOLD).filter(k => k !== (o.m || 'n') && !(jov && X.MOLD[k][1] > 50) && !(k === 'v' && !G.npcs.some(p => p.rel === 'avo' && p.alive === false)));
  return { title: 'Moldura', top: `<div class="dz-pa">${quadro(o)}</div>`, items: L.map(k => { const [n, p, t] = X.MOLD[k], v = B.price(jov ? 0 : p); return { icon: { n: '🔨', r: '🪵', p: '⬛', m: '🟫', d: '✨', b: '👼', c: '🩹', v: '👵' }[k], t: n, s: t, r: v ? B.fmt(v) : 'Grátis', fn: () => { if (v && !B.pay(v)) return UI().toast('Faltou dinheiro para a moldura.', '💸'); o.m = k; B.sfx('coin'); B.save(); UI().render(); UI().back(); UI().toast(`“${o.n}” ganhou moldura`, '🖼️'); } }; }) };
};
const pendura = o => { const s = st(), L = s.ob.filter(x => x.on === 'p'); if (L.length >= PAREDE) L.sort((a, b) => (a.pe | 0) - (b.pe | 0))[0].on = 'g'; o.on = 'p'; o.pe = B.G.year; seguro(() => { const c = B.G.dc; if (c && c.x) delete c.x['dz:' + o.i]; }); B.save(); UI().toast(L.length >= PAREDE ? 'Entrou na parede. O mais antigo desceu.' : 'Está na parede. Um pouco torto.', '🔨'); UI().refresh(); };
const verso = async o => { const G = B.G, v = await UI().ask('No verso, a lápis', 'Quem ficar com o quadro vai ler.', o.nt || '', { icon: '✏️', max: 90, ok: 'Escrever', placeholder: 'Não era para ser bonito.' }); if (v == null || B.G !== G) return; o.nt = v.trim().slice(0, 90); if (!o.nt) delete o.nt; else UI().toast('Escrito no verso. Só se lê tirando da parede.', '✏️'); B.save(); UI().refresh(); };
const ondeEsta = Z.ondeEsta = o => (o.on === 'p' ? 'Na sua parede' : o.on === 'v' ? cap(o.lu || 'vendido') : o.on === 'd' ? `Com ${o.tn}, ${o.lu}` : 'Encostado no ateliê') + (o.vi ? ', de cabeça para baixo' : '');
const viewObra = Z.viewObra = i => () => {
  const G = B.G, s = st(G), o = s.ob.find(x => x.i === i && x.d); if (!o) return null; const meu = o.on === 'g' || o.on === 'p', adu = G.me.age >= 18 && !G.prison, U = UI(), L = [];
  if (meu && !G.dead) {
    if (!G.prison) L.push(o.on === 'p' ? { icon: '⬇️', t: 'Tirar da parede', fn: () => { o.on = 'g'; B.save(); U.refresh(); } } : { icon: '🔨', t: 'Pendurar em casa', s: 'Aparece na casa por dentro', fn: () => pendura(o) });
    L.push({ icon: '🖼️', t: 'Moldura', s: X.MOLD[o.m || 'n'][0], go: true, fn: () => U.push(viewMold(o)) });
    if (!G.prison) L.push({ icon: '🎁', t: 'Dar para alguém', go: true, fn: () => U.push(viewDar(o)) });
    if (adu) L.push({ icon: '💰', t: 'Vender', s: 'Sempre aparece alguém com um motivo', fn: () => { U.act(async () => { const r = await vende(o); if (r && o.on === 'v') U.back(); return r; }); } });
    if (!o.hr) L.push({ icon: '🖌️', t: 'Mexer mais um pouco', s: 'Conta como um quadro do ano', fn: () => U.act(() => pinta(false, o)) });
    L.push({ icon: '✏️', t: 'Escrever no verso', s: o.nt ? `“${o.nt}”` : 'Um recado para quem herdar', fn: () => verso(o) });
  }
  if (!o.hr) L.push({ icon: '🏛️', t: o.mu ? 'Reservado para o museu' : 'Reservar para o museu', s: o.mu ? 'Vai quando a vida acabar. Toque para desistir' : 'Na morte, vai para a parede do museu', fn: () => { if (o.mu) delete o.mu; else { const q = s.ob.filter(x => x.mu); if (q.length >= 2) delete q[0].mu; o.mu = 1; } B.save(); U.refresh(); } });
  if (DOM) L.push({ icon: '📤', t: 'Guardar a imagem', fn: () => Z.imagem(o, B.name(o.hr ? { first: o.hr } : G.me)) });
  return { title: o.n, top: `<div class="dz-pa">${quadro(o, { vira: o.vi })}<br><p><b>${esc(o.n)}</b>${esc(o.hr || B.name(G.me))}, ${o.y}<br>${esc(ondeEsta(o))}</p></div>${o.c ? Z.recorte(o, { semFoto: true }) : ''}`, items: L };
};

// ======================================================================
// A TELA DO ATELIÊ (dentro de Hobbies)
// ======================================================================
const viewAtelie = Z.view = () => {
  const G = B.G, s = st(G), U = UI(), usados = B.used('dz_pinta'), meus = s.ob.filter(o => o.d && (o.on === 'g' || o.on === 'p')).sort((a, b) => (b.on === 'p') - (a.on === 'p') || b.i - a.i), fora = s.ob.filter(o => o.on === 'v' || o.on === 'd').sort((a, b) => b.py - a.py), r = Z.rascunho && Z.rascunho('a' + s.sm), L = [];
  const lim = usados >= PORANO; L.push({ icon: '🎨', t: r ? 'Voltar à tela do cavalete' : 'Pintar com o dedo', s: lim ? 'Só no ano que vem' : r ? 'Ficou pela metade, secando' : usados ? `${usados} de ${PORANO} telas este ano` : 'Um a três minutos, ou o quanto quiser', dis: lim, fn: () => U.act(() => pinta(false)) });
  L.push({ icon: '🫳', t: 'Deixar que a tinta decida', s: 'Você segura o pincel. Ela faz o resto', dis: lim, fn: () => U.act(() => pinta(true)) });
  if (s.gl && s.gl.lu === 'm') L.push({ icon: '🧲', t: 'O desenho da geladeira', s: `De quando você tinha ${B.anos(s.gl.a)}`, go: true, fn: () => U.push(Z.viewGeladeira) });
  if (meus.length) { L.push({ h: 'Seus quadros' }, { html: `<div class="dz-ga">${meus.map(o => `<button type="button" data-dzo="${o.i}" aria-label="Quadro ${esc(o.n)}">${quadro(o, { leve: 1, alt: '' })}<span>${esc(o.n)}</span><small>${o.on === 'p' ? 'na parede' : o.hr ? 'de ' + esc(o.hr) : o.y}</small></button>`).join('')}</div>` }); }
  if (fora.length) { L.push({ h: 'Pelo mundo' }); for (const o of fora.slice(0, 12)) L.push({ icon: o.on === 'v' ? '💰' : '🎁', t: o.n, s: ondeEsta(o) + (o.on === 'v' && o.pr ? ` · ${B.fmt(o.pr)}, ${o.py}` : ''), go: !!o.d, fn: o.d ? () => U.push(viewObra(o.i)) : undefined }); }
  if (Z.museu && Z.museu().length) L.push({ h: 'Fora daqui' }, Z.itemMuseu());
  return { title: 'Ateliê', items: L, mount: el => el.querySelectorAll('[data-dzo]').forEach(b => { b.onclick = () => { B.sfx('tap'); U.push(viewObra(+b.dataset.dzo)); }; }) };
};
Z.viewGeladeira = () => { const G = B.G, g = st(G).gl; if (!g) return null; return { title: 'O desenho da geladeira', top: `<div class="dz-gel">${folha(g.d, 'vel', 2.6)}</div><ul class="dz-vz">${g.v.map(v => `<li><b>${esc(v[1])}:</b> “${esc(v[2])}”</li>`).join('')}${g.rp ? `<li><b>${g.rq ? esc(g.rq) + ', que acertou' : 'Você'}:</b> “${esc(g.rp)}”</li>` : ''}</ul>`, items: DOM ? [{ icon: '📤', t: 'Guardar a imagem', fn: () => Z.imagem({ d: g.d, n: g.b ? 'Hoje não' : cap(X.TEMA[g.tm][0]), y: g.y, m: 'n' }, B.name(G.me)) }] : [] }; };
const item = G => { const L = G.dz ? G.dz.ob.filter(o => o.d && (o.on === 'g' || o.on === 'p')) : [], n = L.length, p = L.filter(o => o.on === 'p').length; return { _dz: true, icon: '🎨', t: 'Ateliê', s: n ? `${n} ${n > 1 ? 'quadros' : 'quadro'}, ${p ? `${p} na parede` : 'nenhum na parede'}` : 'Pintar um quadro com o dedo, dar nome e pendurar', go: true, busca: 'desenhar desenho pintar pintura quadro tela dedo arte museu', fn: () => B.ui.push(Z.view) }; };
const pode = Z.pode = (G = B.G) => !!(G && G.me && !G.dead && G.me.age >= 12 && !B.away());
const gancho = () => {
  const A = B.sys && B.sys.acts; if (!A || typeof A.viewHobbies !== 'function' || A.viewHobbies._dz) return; const f0 = A.viewHobbies;
  const w = function (...a) { const v = f0.apply(this, a); try { if (v && Array.isArray(v.items) && pode() && !v.items.some(i => i && i._dz)) { const i = v.items.findIndex(x => x && x.note); v.items.splice(i >= 0 ? i + 1 : 0, 0, item(B.G)); } } catch (e) { console.error('ateliê hobbies', e); } return v; };
  w._dz = w._hbw = true; A.viewHobbies = w;
};
gancho(); B.on('newLife', gancho, 2);
Z._t = { vende, da, pessoas, nota, valor, poda }; // para os testes
// só para o convite do diário achar o caminho: não aparece em menu nenhum
B.addMenu('dz_hob', { id: 'dz_at', min: 12, max: 130, cond: () => pode(), item: G => item(G) });
if (B.sys.descoberta) B.sys.descoberta.add({
  id: 'dz', de: ['dz_hob', 'dz_at'], tela: /^Ateliê$/, ja: G => !!(G.dz && G.dz.n), ok: G => (!pode(G) || G.prison ? 0 : mao(G) >= 20 ? 3 : G.dz && G.dz.gl ? 2 : 1),
  t: [
    G => (G.me.age <= 17 ? '🎨 A escola está jogando fora três cavaletes. Um deles ficou na calçada, com uma tela pela metade, olhando para você.' : ''),
    G => (G.dz && G.dz.gl && G.me.age >= 18 ? `🎨 Na loja de material de construção você parou no corredor das tintas. Tinha ido buscar uma torneira.` : ''),
    G => (G.me.age >= 18 ? '🎨 Um vizinho se mudou e deixou uma caixa de tintas na escada. Em cima, um bilhete: “ainda prestam”.' : ''),
    G => (G.me.age >= 50 ? '🎨 A parede da sala tem um prego sem nada há uns quinze anos. Hoje você reparou no prego.' : ''),
    () => '🎨 Você rabiscou no canto de um envelope enquanto esperava no telefone. Atenderam, e você pediu para esperarem um pouco.'
  ]
});

// ======================================================================
// O ANO, A HERANÇA
// ======================================================================
B.on('afterYear', G => {
  const s = G.dz; if (!s || G.dead) return;
  if (s.hv && G.year > s.hv.y) { const h = s.hv; delete s.hv; B.log(`✏️ Você tirou “${h.n}” da parede para limpar. No verso, a lápis, com a letra de ${h.de}: “${h.t}”`, 'good'); return; }
  const v = s.ob.find(o => o.on === 'd' && o.d && o.to && (p => p && p.alive === false)(G.npcs.find(p => p.id === o.to)));
  if (v && (s.vo | 0) < 2) { const p = G.npcs.find(x => x.id === v.to); const f = p.deathYear == null ? 9 : G.year - p.deathYear; if (f >= 1 && f <= 3 && !G.prison) { s.vo = (s.vo | 0) + 1; Object.assign(v, { on: 'g', tv: p.first }); delete v.vi; if (p.rel === 'conjuge') { v.on = s.ob.filter(x => x.on === 'p').length < PAREDE ? 'p' : 'g'; B.log(`“${v.n}” era d${p.g === 'f' ? 'a sua esposa' : 'o seu marido'}, ${p.first}. ${v.on === 'p' ? 'Ficou onde estava. Agora é você quem tira o pó.' : 'Você tirou do prego, limpou e guardou com o verso para fora.'}`, 'good'); return; } B.log(B.freshPick('dz_volta', X.VOLTA)(v, ('de ' + quem(p)).replace(/^de ([ao]) /, 'd$1 ')), 'good'); return; } if (f > 3) v.to = 0; }
  const q = s.ob.filter(o => o.on === 'p'); if (q.length && !G.prison && (s.vy == null || G.year - s.vy >= 7) && B.chance(0.3)) B.cor({ k: 'dz_visita', p: 1, fn: () => { s.vy = G.year; return '🖼️ ' + B.freshPick('dz_visita', X.VISITA)(B.pick(q)); } });
}, 60);
B.on('newLife', (G, her, old) => {
  if (!her || !old || !old.dz || !old.dz.ob) return; seguro(() => {
    const L = old.dz.ob.filter(o => o.d && (o.on === 'g' || o.on === 'p')).sort((a, b) => (b.nt ? 1 : 0) - (a.nt ? 1 : 0) || (b.on === 'p') - (a.on === 'p') || b.q - a.q).slice(0, 4); if (!L.length) return; const s = st(G);
    s.ob = L.map(o => { const x = { i: ++s.n, d: o.d, n: o.n, y: o.y, a: o.a, m: o.m, s: o.s, u: o.u, q: o.q, on: o.on, hr: o.hr || B.name(old.me), pe: G.year }; if (o.nt) x.nt = o.nt; return x; }); s.n = 0; s.ob.forEach((o, i) => { o.i = 900 + i; });
    const v = L.find(o => o.nt); if (v) s.hv = { y: G.year, n: v.n, t: v.nt, de: old.me.first };
  });
}, 70);
// a casa por dentro (js/sys/comodo.js pergunta o que tem na parede)
Z.naCasa = (G, ate) => {
  const s = G.dz; if (!s) return []; const agora = ate >= G.year, L = [];
  if (s.ob) s.ob.filter(o => o.d && (o.on === 'p' || (!agora && o.pe)) && o.y <= ate && (o.pe == null || o.pe <= ate)).slice(0, PAREDE).forEach((o, i) => L.push({ id: 'dz:' + o.i, k: 'dzq', tk: o.hr ? 'dzh' : 'dzq', dado: { n: o.n, y: o.y, hr: o.hr }, o: { d: Z.encolhe(o.d, 900), m: o.m || 'n' }, w: 97 - i, t: `“${o.n}”`, y: o.y }));
  return L;
};
Z.naGeladeira = (G, ate) => { const g = G.dz && G.dz.gl; if (!g || ate < g.y) return null; if (g.lu === 'c' && G.me.age - (G.year - ate) < 18) return g; return g.lu === 'm' && ate >= G.year ? g : null; };
seguro(() => {
  const D = B.sys.comodoDes, T = B.sys.comodoTxt; if (!D || !T) return; const BOR = { n: ['#d9cfb8', 0.7], r: ['#c79a63', 2.4], p: ['#221f29', 1.7], m: ['#5a3420', 2.6], d: ['#d9a93f', 2.6], b: ['#c08a23', 4], c: ['#d9cfb8', 0.7], v: ['#e9e1cf', 2.4] };
  D.OB.dzq = { z: 'p', w: 28, h: 34, f: o => { const [c, e] = BOR[o.m] || BOR.n, w = 28, i = w - e * 2, j = i * 1.25; return `<rect x="${-w / 2 + 1.2}" y="${-(j + e * 2) / 2 + 1.8}" width="${w}" height="${j + e * 2}" fill="#23122e" opacity=".24"/><rect x="${-w / 2}" y="${-(j + e * 2) / 2}" width="${w}" height="${j + e * 2}" fill="${c}"/>${Z.svg(o.d, { x: -i / 2, y: -j / 2, w: i, h: j, leve: 2.2 })}`; } };
  T.OB.dzq = X.NAPAREDE; T.OB.dzh = X.HERDADO;
});
})();
