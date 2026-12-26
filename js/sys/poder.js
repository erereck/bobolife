/* BoboLife — Um poder inútil (prefixo sp_): uma vida em cada seis descobre, entre 6 e 14 anos, um superpoder ridículo.
   CARREGAR DEPOIS de poder_txt.js e de descoberta.js, ANTES de ese.js. Quem tem ou não tem sai de uma conta com a certidão (hash): vida sem poder não gasta sorteio nenhum.

   Uma vez por ano dá para usar (ajudar, tirar vantagem, exibir). Uma vez na vida, usando ou não, o poder é exatamente o que falta: é o evento sp_vira.
   G.sp = { k: poder, a: idade em que aparece, y: ano da descoberta, q: 0 todo mundo sabe · 1 uma pessoa · 2 ninguém, n: usos, t: ano a partir do qual a virada pode vir
            c: { situação: [ano em que ajudou, tirou vantagem, exibiu] }, m: { y, c, j } a do ano, v: { y, o, p } a virada, h: { n, y, c, b, p } o herói,
            l: { m: [quatro da Liga], y, t, h: [histórias ouvidas], x: [missões], v }, r: { n, g, e, y, t } o rival, j: ano do jornal, vl: ano em que enfraqueceu, nt: { id, first, g, rel, y } o neto, her: de quem veio }
   G.spf = o poder que ficou com o neto, enquanto a vida é a de outra pessoa da família */
'use strict';
(function () {
const B = window.B, SP = B && B.sys && B.sys.poder; if (!SP || !SP.L || !B.addMenu) return;
const UI = () => B.ui, esc = s => B.esc(String(s == null ? '' : s)), id = G => G.me.age, de = G => (G.sp && SP.P[G.sp.k]) || null;
const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const sorte = (G, k) => hash([k, G.me.first, G.me.last, G.birthYear, G.me.birth && G.me.birth.d, G.me.birth && G.me.birth.m, G.city0 || '', (G.npcs[0] || {}).id].join('|'));
const fora = G => !!(G.prison || (B.away && B.away()) || (G.rs && G.rs.in));
const fresh = (k, L) => L[B.fresco ? B.fresco('sp_' + k, L.map((_, i) => i)) : B.rand(0, L.length - 1)];

// ==== O TEXTO
const UNICO = ['mae', 'pai', 'conjuge', 'namorado', 'noivo'];
const chama = p => (p.ps === 'cr' ? B.gp(p, 'o menino', 'a menina') + ' da casa ao lado' : B.gp(p, 'o seu ', 'a sua ') + (p.ps ? B.gp(p, 'vizinho ', 'vizinha ') + p.first : B.relName(p).toLowerCase() + (UNICO.includes(p.rel) ? '' : ' ' + p.first)));
const curto = p => (p.ps === 'cr' ? B.gp(p, 'o menino', 'a menina') : !p.ps && (UNICO.includes(p.rel) || p.rel === 'avo') ? B.gp(p, 'o seu ', 'a sua ') + B.relName(p).toLowerCase() : p.first);
const T = SP.tx = (t, c = {}) => {
  const p = c.p || { first: '', g: 'm', rel: 'amigo' }, q = chama(p), s = curto(p), G = B.G, d = B.gpar(p, 'os', 'as');
  const M = { p: q, P: B.cap(q), s, S: B.cap(s), do: 'd' + q, n: p.first, os: d, osdois: d === 'os' ? 'os dois' : 'as duas', Osdois: d === 'os' ? 'Os dois' : 'As duas', aosdois: d === 'os' ? 'aos dois' : 'às duas', eu: G.me.first, v: c.v || '', jg: G.country === 'BR' ? 'a musiquinha do gás' : 'a musiquinha do sorvete', x: c.x, op: c.op, du: c.du, m: c.m };
  return (B.sys.exterior ? B.sys.exterior.tr : String)(String(t)).replace(/\{(\w+)\}/g, (m, k) => (M[k] != null ? M[k] : m)).replace(/\[([^\]/[]*)\/([^\]]*)\]/g, (_, a, b) => B.g(a, b)).replace(/<([^>/<]*)\/([^>]*)>/g, (_, a, b) => B.gp(p, a, b));
};
const par = t => esc(t).split(/\n\n+/).map(x => `<p>${x}</p>`).join('');
const guarda = p => (p ? { id: p.id, first: p.first, g: p.g, rel: p.rel, ps: p.ps } : null);

// ==== QUEM ESTÁ NA CENA
const perto = p => p.alive && !p.away && p.rel !== 'pet' && B.perto(p);
const melhor = L => { L = L.slice().sort((a, b) => (b.bond || 0) - (a.bond || 0)); return L.length > 1 && B.chance(.3) ? L[1] : L[0] || null; };
const cria = G => melhor(B.npcs(['mae', 'pai']).filter(perto)) || melhor(B.npcs('avo').filter(perto)) || melhor(B.npcs(['tio', 'irmao', 'padrasto']).filter(p => perto(p) && p.age >= 16)) || { first: B.firstName('f', G.country), g: 'f', rel: 'vizinho', ps: 1, age: 58 };
const luto = G => G.npcs.some(p => !p.alive && p.deathYear === G.year && ['mae', 'pai', 'conjuge', 'filho', 'irmao', 'avo', 'melhoramigo', 'neto'].includes(p.rel));
SP.elenco = (G, v, vale) => {
  if (!v.velha && v.r.length) {
    const L = v.morto ? G.npcs.filter(p => !p.alive && !p.away && v.r.includes(p.rel) && p.deathYear < G.year && p.deathYear - G.birthYear >= 9 && (p.bond || 50) >= 30) : B.npcs(v.r).filter(p => perto(p) && p.age >= v.a && p.age <= v.b && (p.bond || 50) >= 25);
    if (L.length) return melhor(L); if (!vale) return null;
  }
  const g = v.velha ? B.pick(['m', 'f']) : v.f[0];
  return { first: B.freshName ? B.freshName(g, G.country) : B.firstName(g, G.country), g, rel: v.velha ? 'amigo' : 'vizinho', ps: v.velha ? 0 : v.cr ? 'cr' : 1, age: v.velha ? id(G) : v.f[1] };
};

// ==== A VIDA COM ELE
const nasce = SP.nasce = (G, k) => { const P = SP.P[k = k || SP.L[B.fresco ? B.fresco('sp_k', SP.L.map((_, i) => i)) : B.rand(0, SP.L.length - 1)]], velho = P.v.a >= 60; G.sp = { k, a: Math.max(id(G), 6 + Math.floor(sorte(G, 'idade') * 9)), n: 0, q: 0, c: {}, t: G.birthYear + (velho ? 28 : 21) + Math.floor(sorte(G, 'vira') * 25) }; return G.sp; };
B.on('year', G => {
  const a = id(G), s = G.sp; if (!s) { if (a >= 6 && a <= 14 && sorte(G, 'tem') < 1 / 6) nasce(G); return; }
  if (!s.y || fora(G)) return; const P = de(G); if (!P) return;
  if (!s.j && s.q === 0 && (s.n >= 4 || s.v) && a >= 12 && B.chance(.35)) { s.j = G.year; B.log('📰 O jornal do bairro fez uma reportagem sobre o seu poder. Página 6, entre o horóscopo e a receita de bolo. Erraram o seu nome.', 'good'); B.memory('Saiu no jornal do bairro, com o nome errado', '📰'); }
  if (!s.vl && !s.nt && s.v && s.v.y < G.year && a >= 74 && B.chance(.25)) { s.vl = G.year; B.log(P.i + ' ' + T(P.vl)); }
}, 40);
const conta = (G, q) => { const s = G.sp; if (q < s.q) { const era = s.q; s.q = q; return era === 2 && s.y < G.year - 1 ? ` O segredo tinha durado ${B.anos(G.year - s.y)}.` : ''; } return ''; };
const ev = o => B.ev(Object.assign({ chain: true, once: false, icon: '✨' }, o)); // quem impede a repetição é o estado: se o popup se perder no caminho, a cena volta no ano seguinte
ev({ id: 'sp_desc', min: 6, max: 17, p: 1, dx: G => 'Um poder: ' + de(G).n.toLowerCase(), title: 'Você tem um poder', cond: G => !!(G.sp && !G.sp.y && de(G) && id(G) >= G.sp.a && !fora(G)),
  setup: G => { const P = de(G); return P ? { p: cria(G), ic: P.i } : null; }, text: (G, c) => T(de(G).d, c) + `\n\n${de(G).s}. Esse é o poder inteiro.`,
  choices: [['Mostrar para a família', 0], ['Contar para uma pessoa só', 1], ['Não contar para ninguém', 2]].map(([t, q]) => ({ t, fx: (G, c) => {
    const s = G.sp, P = de(G); s.y = G.year; s.q = q; B.stat('hap', q === 2 ? 2 : 5); if (q < 2 && c.p.id) B.bond(c.p, 5); B.memory(`Descobriu um poder: ${P.n.toLowerCase()}`, P.i);
    return T(q === 2 ? fresh('seg', SP.SEG) : P.dr[q], c); } })) });
// a virada: vem para quem tem o poder, tenha usado ou não. Espera a pessoa certa por uns anos; depois, serve quem mora ao lado
const linhaV = (P, i, c) => T(P.v.o[i][1] + (P.v.z ? ' ' + P.v.z : ''), c);
ev({ id: 'sp_vira', min: 18, max: 110, p: .55, dx: false, title: G => de(G).v.t, cond: G => !!(G.sp && G.sp.y && !G.sp.v && !G.sp.nt && G.year >= G.sp.t && de(G) && !fora(G) && !luto(G)),
  setup: G => { const P = de(G); if (!P) return null; const p = SP.elenco(G, P.v, G.year >= G.sp.t + 6); return p ? { p, ic: P.i } : null; }, text: (G, c) => T(de(G).v.x, c),
  choices: [0, 1].map(i => ({ t: (G, c) => T(de(G).v.o[i][0], c), fx: (G, c) => {
    const s = G.sp, P = de(G); let p = c.p; if (P.v.velha) { p = B.newNpc({ rel: 'amigo', g: p.g, first: p.first, age: id(G), bond: 88 }); }
    s.v = { y: G.year, o: i, p: guarda(p) }; B.stat('hap', 18); B.karma(6); if (p.id && p.alive) B.bond(p, 25);
    const m = T(P.v.m, { p }); B.log(`${P.i} ${m}.`, 'good'); B.memory(m, P.i, p.id); return { t: linhaV(P, i, { p }), html: `<div class="sp-v">${par(linhaV(P, i, { p }))}</div>`, nolog: true, c: 'good', av: p.id && p.alive && p.av ? p : undefined }; } })) });
const netos = G => B.npcs('neto').filter(p => perto(p) && p.age >= 5 && p.age <= 14);
ev({ id: 'sp_neto', min: 55, max: 105, p: .3, dx: 'O poder mudou de dono', title: 'De família', cond: G => !!(G.sp && G.sp.y && !G.sp.nt && (G.sp.v || id(G) > 72) && de(G) && !fora(G) && netos(G).length),
  setup: G => { const p = melhor(netos(G)); return p && de(G) ? { p, ic: de(G).i, cfav: p } : null; }, text: (G, c) => T(de(G).nt, c),
  choices: SP.NETO.map(([t, r]) => ({ t: (G, c) => T(t, c), fx: (G, c) => { G.sp.nt = Object.assign(guarda(c.p), { y: G.year }); B.bond(c.p, 12); B.stat('hap', 8); B.memory(`O poder passou para ${c.p.first}`, de(G).i, c.p.id); return T(r, c); } })) });
const intimo = G => melhor(B.npcs(['conjuge', 'filho', 'neto', 'irmao', 'melhoramigo', 'amigo']).filter(p => perto(p) && p.age >= 10 && (p.bond || 0) >= 40 && !(G.sp.v && G.sp.v.p && G.sp.v.p.id === p.id)));
ev({ id: 'sp_segredo', min: 74, max: 110, p: .35, icon: '🤫', dx: 'O segredo', title: SP.FIM.t, cond: G => !!(G.sp && G.sp.y && G.sp.q === 2 && !G.sp.sg && !G.sp.nt && G.year - G.sp.y >= 50 && !fora(G)), setup: G => { const p = intimo(G); return p ? { p, cfav: p } : null; },
  text: (G, c) => T(SP.FIM.x, { p: c.p, x: G.year - G.sp.y }) + (G.sp.v ? '\n\nSó quem estava lá naquele dia sabe, e nunca tocou no assunto.' : ''), choices: SP.FIM.o.map(([t, r], i) => ({ t, fx: (G, c) => { G.sp.sg = 1; if (!i) { G.sp.q = 1; B.bond(c.p, 15); } B.stat('hap', i ? 4 : 9); B.memory(i ? 'Guardou um segredo a vida inteira' : `Contou o maior segredo da vida para ${c.p.first}`, '🤫'); return T(r, c); } })) });
// herdou de quem veio antes
B.on('newLife', (G, her, old) => { const n = her && old && (old.sp && old.sp.nt ? Object.assign({ k: old.sp.k, de: old.me.first }, old.sp.nt, { t: undefined }) : old.spf); if (!n || !SP.P[n.k]) return; if (n.first !== G.me.first || n.g !== G.me.g) { G.spf = n; return; } const s = nasce(G, n.k); s.y = Math.min(G.year, n.y); s.her = n.de; B.log(`${de(G).i} ${n.de} te deixou um poder. ${de(G).s}.`, 'good'); });

// ==== A OCASIÃO DO ANO
const VOLTA = 40, JEITO = [['🤝', 'Ajudar'], ['🪙', 'Tirar vantagem'], ['🎭', 'Exibir']];
const livre = (G, i, j) => { const u = G.sp.c[i]; return !u || !u[j] || G.year - u[j] >= VOLTA; };
const ocasiao = G => {
  const s = G.sp, P = de(G); if (s.m && s.m.y === G.year) return s.m; const ant = s.m ? s.m.c : -1, U = [].concat(...Object.values(s.c)).filter(Boolean); let L = []; // as três primeiras vêm seguidas; depois, uma ocasião de verdade a cada quatro anos
  P.c.forEach((c, i) => { const n = [0, 1, 2].filter(j => livre(G, i, j)).length; if (n && !(s.c[i] && G.year - Math.max(...s.c[i]) < 3) && id(G) >= c[0] && id(G) <= (c[5] || 130) && (U.length < 3 || G.year - Math.max(...U) >= 4)) L.push([i, n + (i === ant ? -5 : 0) + sorte(G, 'oc' + G.year + i)]); });
  L.sort((a, b) => b[1] - a[1]); return (s.m = { y: G.year, c: L.length ? L[0][0] : -1, f: L.length ? 0 : B.fresco ? B.fresco('sp_fo', SP.FOLGA.map((_, i) => i)) : 0 });
};
const cena = (G, c, i) => ((G.sp.c[i] || []).some(y => y && y < G.year) ? 'Outra vez. ' : '') + T(c[1]);
const usa = SP.usa = (G, j) => {
  const s = G.sp, P = de(G), m = ocasiao(G), c = m.c >= 0 && P.c[m.c]; if (!c || m.j != null || !livre(G, m.c, j) || fora(G)) return;
  const o = c[2 + j], v = o[2] ? B.price(o[2]) : 0; m.j = j; (s.c[m.c] = s.c[m.c] || [0, 0, 0])[j] = G.year; s.n++;
  if (v) { if (id(G) >= 18) B.earn(v); else B.money(v); } B.stat('hap', j === 1 ? 2 : 4); B.karma([3, -2, 0][j]);
  m.t = T(o[1], { v: B.fmt(v) }) + (j === 2 ? (B.astro(G) ? ' ' + fresh('fama', SP.FAMA) : '') + conta(G, 0) : ''); m.g = B.rand(0, 2);
  B.log(`${P.i} ${cena(G, c, m.c)} ${m.t}`, j === 0 ? 'good' : ''); if (B.save) B.save(); UI().refresh();
};

// ==== O DESENHO: a carteirinha
const EST = (n, a, b) => ({ x: `<path d="M0 0h8v8H0zM8 8h8v8H8z" fill="${b}"/>`, f: `<circle cx="4" cy="4" r="2.6" fill="${b}"/><circle cx="12" cy="12" r="2" fill="#fff"/>`, b: `<circle cx="5" cy="5" r="2.8" fill="${b}"/><circle cx="13" cy="13" r="2.8" fill="${b}"/>`, l: `<path d="M0 5h16M0 12h16" stroke="${b}" stroke-width="2"/>`, n: `<path d="M0 14h16" stroke="${b}" stroke-width="1.6" stroke-dasharray="3 2"/>`, r: `<path d="M0 0h16v8H0z" fill="${b}"/>` }[n]);
const retrato = G => {
  const h = G.sp.h, C = h && SP.CAPA[h.c], r = []; for (let i = 0; i < 12; i++) r.push(`<path d="M60 60L${60 + 90 * Math.cos(i * .5236)} ${60 + 90 * Math.sin(i * .5236)}L${60 + 90 * Math.cos(i * .5236 + .26)} ${60 + 90 * Math.sin(i * .5236 + .26)}z"/>`);
  return `<div class="sp-re" aria-hidden="true"><svg viewBox="0 0 120 120"><rect width="120" height="120" fill="#ffc83d"/><g fill="#ffe08a">${r.join('')}</g>${C ? `<defs><pattern id="spc" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M0 0h16v16H0z" fill="${C[0]}"/>${EST(C[2], C[0], C[1])}</pattern></defs><path d="M34 62Q14 88 6 122H114Q106 88 86 62Q60 80 34 62z" fill="url(#spc)" stroke="#1e1b2e" stroke-width="2.5"/>` : ''}</svg><div class="sp-av">${B.avatar(G.me)}</div><i>${de(G).i}</i></div>`;
};
const utilidade = s => (s.v ? `uma vez, em ${s.v.y}. Bastou` : s.n === 0 ? 'em estudo' : s.n < 4 ? 'duvidosa' : 'pouca, mas com estilo');
const quem = (G, s) => { if (s.h) { const i = Math.min(SP.QUEM.length - 1, G.year - s.h.y); return `Identidade secreta. Quem já descobriu: ${i || s.h.p ? SP.QUEM[i] : 'o espelho'}`; } return 'Quem sabe: ' + (s.q === 2 ? (s.v ? 'só quem estava lá naquele dia' : 'ninguém') : s.q === 1 ? 'uma pessoa' : 'quem quiser saber'); };
const carteira = G => { const s = G.sp, P = de(G); return `<div class="sp-c${s.v ? ' ok' : ''}">${retrato(G)}<div><small>${s.h ? B.g('Herói', 'Heroína') + ' de bairro' : 'Poder'}</small><h3>${esc(s.h ? s.h.n : P.n)}</h3><p>${esc(P.s)}.</p></div><ul><li>Utilidade: ${esc(utilidade(s))}</li><li>${esc(quem(G, s))}</li>${s.her ? `<li>Veio de ${esc(s.her)}, em ${s.y}</li>` : ''}</ul></div>`; };
if (B.css) B.css(`.sp-c{display:grid;grid-template-columns:104px 1fr;gap:4px 14px;align-items:center;background:var(--card);border:2.5px solid var(--tx);border-radius:18px;padding:12px;margin:2px 0 14px;box-shadow:4px 4px 0 var(--sun-d)}.sp-c.ok{border-color:var(--sun-d);box-shadow:4px 4px 0 var(--tom)}
.sp-c small{font:600 13px var(--f-t);color:var(--tx2)}.sp-c h3{font:700 22px/1.1 var(--f-t);margin:2px 0 6px;overflow-wrap:anywhere}.sp-c p{margin:0;font-size:15px;line-height:1.35}.sp-c ul{grid-column:1/-1;list-style:none;margin:8px 0 0;padding:8px 0 0;border-top:1.5px dashed var(--line);font-size:14px;line-height:1.4;color:var(--tx2)}
.sp-re{position:relative;width:104px;height:104px;border-radius:14px;overflow:hidden;border:2px solid #1e1b2e}.sp-re>svg{display:block;width:100%;height:100%}.sp-av{position:absolute;left:16px;top:18px;width:72px;height:72px;overflow:hidden;border-radius:50%}.sp-av>*{width:72px;height:72px;background:none}.sp-re i{position:absolute;right:3px;bottom:3px;width:30px;height:30px;border-radius:50%;background:#fff;border:2px solid #1e1b2e;font:normal 16px/26px sans-serif;text-align:center}
.sp-t{font-size:17px;line-height:1.45;margin:0 4px 12px}.sp-t.r{font:600 18px/1.42 var(--f-t)}.sp-t.s{font-size:15px;color:var(--tx2)}.sp-v{font-weight:500;text-align:left}.sp-v p,.sp-l p{margin:0 0 12px}.sp-l{font-size:17px;line-height:1.5;margin:0 4px 10px}
.sp-j{background:#f4ecd8;color:#2b2230;border-radius:4px;padding:16px;margin:4px 0 12px;transform:rotate(-.7deg);box-shadow:0 3px 10px rgba(0,0,0,.25)}.sp-j small{display:block;font-size:12.5px;border-bottom:2px solid #2b2230;padding-bottom:5px;margin-bottom:10px}.sp-j h3{font:700 23px/1.18 Georgia,serif;margin:0 0 10px;color:#2b2230}.sp-j p{font:15.5px/1.45 Georgia,serif;margin:0 0 8px}.sp-j p:last-child{font-size:13.5px;opacity:.85}
.sp-cp{height:56px;border-radius:12px;margin:0 0 10px;border:2px solid var(--tx);overflow:hidden}.sp-cp svg{display:block;width:100%;height:100%}`);

// ==== HERÓI DE BAIRRO
const vNome = () => {
  const G = B.G, P = de(G), vai = n => { n = String(n || '').replace(/\s+/g, ' ').trim().slice(0, 24); if (n) UI().push(() => vCapa(n)); };
  return { title: 'O nome', top: `<p class="sp-t">Todo mundo que tem um poder precisa de um nome para gritar. Você testou estes na frente do espelho.</p>`, items: P.h.map(n => ({ icon: P.i, t: T(n), fn: () => vai(T(n)) })).concat({ icon: '✏️', t: 'Escrever outro', fn: async () => vai(await UI().ask('O seu nome de ' + B.g('herói', 'heroína'), '', '', { placeholder: 'Até 24 letras', max: 24 })) }) };
};
const vCapa = n => {
  const G = B.G, L = B.npcs(['avo', 'mae', 'pai', 'tio', 'conjuge', 'irmao', 'filho', 'neto', 'primo', 'padrasto', 'melhoramigo']).filter(p => perto(p) && p.age >= 9).sort((a, b) => (b.bond || 0) - (a.bond || 0)).slice(0, 4);
  const faz = p => { UI().back(); UI().back(); UI().act(() => { const s = G.sp; if (s.h) return; const c = Math.floor(sorte(G, 'capa' + n) * SP.CAPA.length), b = B.rand(0, SP.BOLSO.length - 1); s.h = { n, y: G.year, c, b, p: guarda(p) }; const x = conta(G, 0); if (p) B.bond(p, 6); B.stat('hap', 6); B.memory(`Virou ${B.g('herói', 'heroína')} de bairro: ${n}`, '🦸');
    return { t: `${p ? T(SP.CAPA[c][3], { p }) + ' ' + SP.BOLSO[b] : 'Você costurou sozinh' + B.o() + ', à noite, com linha de pesca. Um ombro ficou mais alto. Virou o seu estilo.'} Na rua, a primeira pessoa que passou disse: “oi, ${G.me.first}”.${x}`, title: n, icon: '🦸', c: 'good' }; }); };
  return { title: 'A capa', top: `<p class="sp-t">Falta a roupa de <b>${esc(n)}</b>. Quem costura?</p>`, items: L.map(p => ({ av: p, t: B.cap(chama(p)), fn: () => faz(p) })).concat({ icon: '🪡', t: 'Costurar sozinh' + B.o(), fn: () => faz(null) }) };
};
// ==== A LIGA DOS QUASE
const vLiga = () => {
  const G = B.G, s = G.sp, novo = !s.l; if (novo) s.l = { m: SP.LIGA.map((_, i) => i).sort((a, b) => sorte(G, 'lg' + a) - sorte(G, 'lg' + b)).slice(0, 4).sort((a, b) => a - b), h: [], x: [] };
  const l = s.l, m = l.m.map(i => SP.LIGA[i]).filter(Boolean);
  if (l.y !== G.year) {
    const h = l.m.filter(i => !l.h.includes(i)), x = SP.MIS.map((_, i) => i).filter(i => !l.x.includes(i)); let t;
    if (novo) t = `Embaixo da sua porta tinha um bilhete: “Quinta, oito da noite, salão dos fundos da padaria. Sabemos do seu poder. Traga um prato”. Você levou um prato. Eram quatro pessoas, uma toalha bordada e um bolo. “Senta”, disseram. “O nosso também não serve.”`;
    else if (s.v && !l.v) { l.v = 1; t = T(SP.CONTOU, { m: m[0][0] }); } else if (h.length && (!x.length || l.x.length > l.h.length)) { const i = h[0]; l.h.push(i); t = SP.LIGA[i][2]; } else if (x.length) { const i = SP.MIS.indexOf(fresh('mis', x.map(j => SP.MIS[j]))); l.x.push(i); t = SP.MIS[i]; } else t = fresh('paz', SP.PAZ);
    l.y = G.year; l.t = t; B.stat('hap', 4); if (novo) { B.memory('Entrou para a Liga dos Quase', '🥪'); B.log('🥪 Você entrou para a Liga dos Quase: gente do bairro com poderes tão inúteis quanto o seu. A reunião é às quintas e tem bolo.', 'good'); } if (B.save) B.save();
  }
  return { title: 'A Liga dos Quase', top: `<div class="sp-l">${par(l.t)}</div>`, items: [{ h: 'Quem vem' }].concat(m.map(x => ({ html: `<p class="sp-t s"><b style="color:var(--tx)">${esc(x[0])}.</b> ${esc(x[1])}</p>` })), { note: 'A próxima reunião que rende história é ano que vem. Nas outras, o assunto é o bolo.' }) };
};
// ==== O CONTRÁRIO
const temR = G => { const s = G.sp, r = s.r; return !s.vl && !s.nt && id(G) >= 12 && (r ? r.e < SP.RIV.length && G.year - r.y >= 2 : s.n >= 2 || !!s.h); };
const vRival = () => {
  const G = B.G, s = G.sp, P = de(G); if (!s.r) { const g = B.pick(['m', 'f']); s.r = { first: B.freshName(g, G.country), g, rel: 'conhecido', e: 0, y: G.year - 2 }; } const r = s.r;
  if (r.t) return { title: r.tt, top: `<div class="sp-l">${par(r.t)}</div>`, items: [{ icon: '🚶', t: 'Voltar', fn: () => UI().back() }] };
  const d = SP.RIV[r.e]; if (!d || !temR(G)) return null; const c = { p: r }; c.op = T(P.rv[0], c); c.du = T(P.rv[1], c);
  return { title: d[0], top: `<div class="sp-l">${par(T(d[1], c))}</div>`, items: d[2].map(o => ({ icon: '🪞', t: o[0], fn: () => {
    r.t = T(o[1], c); r.tt = d[0]; r.e++; r.y = G.year; B.stat('hap', 3); if (r.e === 1) B.log(`🪞 Apareceu ${r.first}, o seu contrário exato. ${T(P.rv[1], c)} Empate técnico.`);
    if (r.e === SP.RIV.length) { const p = B.newNpc({ rel: 'amigo', g: r.g, first: r.first, age: id(G), bond: 90 }); r.id = p.id; B.log(`🪞 Você e ${r.first} usaram o poder ao mesmo tempo, e um anulou o outro. Depois de anos de duelo, é a pessoa que mais te entende.`, 'good'); B.memory(`${r.first}, o seu contrário exato, virou ${B.gp(r, 'amigo', 'amiga')}`, '🪞', p.id); }
    if (B.save) B.save(); UI().refresh(); } })) };
};
const vVira = () => { const G = B.G, s = G.sp, P = de(G), c = { p: s.v.p }; return { title: P.v.t, top: `<p class="sp-t s">${s.v.y}, aos ${B.anos(s.v.y - G.birthYear)}</p><div class="sp-l">${par(T(P.v.x, c))}${par(linhaV(P, s.v.o, c))}</div>`, items: [] }; };
const vJornal = () => { const G = B.G, s = G.sp, P = de(G), n = G.me.first, e = n.length > 3 ? n.slice(0, -2) + n.slice(-1) + n.slice(-2, -1) : n + 'h'; return { title: 'O recorte', top: `<div class="sp-j"><small>Jornal do Bairro · ${s.j} · página 6</small><h3>“${esc(P.s)}”, garante ${B.g('morador', 'moradora')}</h3><p>${esc(e)}, ${s.j - G.birthYear} anos, afirma ter o dom desde criança. A reportagem pediu uma demonstração, viu e pediu outra.</p><p>“Não serve para muita coisa”, admite. ${s.v ? 'Depois pensa um pouco. “Serviu uma vez.”' : 'A vizinhança discorda, mas não soube dar exemplo.'}</p><p>Errata: na edição passada, a receita do bolo saiu sem o ovo.</p></div>`, items: [] }; };

// ==== A TELA
const vPoder = SP.view = () => {
  const G = B.G, s = G && G.sp, P = G && de(G); if (!s || !s.y || !P) return null; const it = []; let top = carteira(G);
  if (s.nt) {
    const p = G.npcs.find(x => x.id === s.nt.id) || s.nt, cg = B.used('sp_nt'); top += `<p class="sp-t">Desde ${s.nt.y}, o poder é de ${esc(p.first)}. Você ficou com a prática.</p>`;
    if (cg) top += `<p class="sp-t r">${esc(s.nt.t || '')}</p>`; else if (p.alive !== false) it.push({ av: p.av ? p : undefined, icon: P.i, t: 'Perguntar como vai o poder', s: p.first, fn: () => { if (!B.limit('sp_nt')) return; s.nt.t = T(fresh('nt', SP.NT), { p }); B.stat('hap', 3); if (p.av) B.bond(p, 3); if (B.save) B.save(); UI().refresh(); } });
  } else if (s.vl) top += `<p class="sp-t">${esc(T(P.vl))}</p>`;
  else {
    const m = ocasiao(G), c = m.c >= 0 && P.c[m.c];
    if (!c) {
      top += `<p class="sp-t${m.t ? ' s' : ''}">${esc(T(SP.FOLGA[m.f] || SP.FOLGA[0]))}</p>` + (m.t ? `<p class="sp-t r" aria-live="polite">${esc(m.t)}</p>` : '');
      if (!m.t) it.push({ icon: P.i, t: 'Usar mesmo assim', s: 'Só por gosto', fn: () => { if (m.t) return; m.t = T(fresh('so', SP.SO)); s.n++; B.stat('hap', 3); if (B.save) B.save(); UI().refresh(); } });
    }
    else if (m.j != null) top += `<p class="sp-t s">${esc(cena(G, c, m.c))}</p><p class="sp-t r" aria-live="polite">${esc(m.t)}</p><p class="sp-t s">${esc(SP.FEITO[m.g] || SP.FEITO[0])}</p>`;
    else { top += `<p class="sp-t">${esc(cena(G, c, m.c))}</p>`; JEITO.forEach(([i, n], j) => { const ok = livre(G, m.c, j); it.push({ icon: i, t: T(c[2 + j][0]), s: ok ? n + (j === 2 && s.q ? ', e aí todo mundo fica sabendo' : '') : `Você já fez isso, em ${s.c[m.c][j]}`, dis: !ok, fn: () => usa(B.G, j) }); }); }
  }
  const X = [];
  if (!s.h && !s.vl && !s.nt && id(G) >= 7) X.push({ icon: '🦸', t: `Virar ${B.g('herói', 'heroína')} de bairro`, s: 'Falta um nome e uma capa', go: true, fn: () => UI().push(vNome) });
  if (s.h && id(G) >= 10 && G.year > s.h.y) X.push({ icon: '🥪', t: s.l ? 'A Liga dos Quase' : 'Um bilhete embaixo da porta', s: s.l ? (s.l.y === G.year ? 'Já teve reunião este ano' : 'Quinta tem reunião') : '“Sabemos do seu poder. Traga um prato”', go: true, fn: () => UI().push(vLiga) });
  if (temR(G)) X.push({ icon: '🪞', t: s.r ? s.r.first : 'Alguém te encara do outro lado da rua', s: s.r ? 'O seu contrário exato' : 'Faz dias', go: true, fn: () => { if (G.sp.r) G.sp.r.t = ''; UI().push(vRival); } });
  if (s.v) X.push({ icon: '⭐', t: P.v.t, s: `O dia em que serviu, em ${s.v.y}`, go: true, fn: () => UI().push(vVira) });
  if (s.j) X.push({ icon: '📰', t: 'O recorte do jornal', s: 'Página 6, com o nome errado', go: true, fn: () => UI().push(vJornal) });
  return { title: 'O seu poder', top, items: it.concat(X.length ? [{ h: 'A vida com ele' }] : [], X) };
};
B.addMenu('acts', { id: 'sp_poder', order: 45, min: 6, grupo: 'passa', cond: G => !!(G.sp && G.sp.y && de(G) && !fora(G)), item: G => ({ icon: de(G).i, t: 'O seu poder', s: G.sp.h ? G.sp.h.n : de(G).n, busca: 'poder superpoder heroi heroina capa liga dos quase inutil ' + de(G).n, go: true, fn: () => UI().push(vPoder) }) });
if (B.sys.descoberta && B.sys.descoberta.add) B.sys.descoberta.add({ id: 'sp', de: ['acts', 'sp_poder'], tela: /^O seu poder$/, ja: G => !!(G.sp && G.sp.n), ok: G => (G.sp && G.sp.y && !G.sp.n && !G.sp.nt && !G.sp.vl && G.year - G.sp.y >= 2 && !fora(G) ? 3 : 0),
  t: [G => `${de(G).i} ${T('Tem um poder guardado na sua gaveta, embaixo das meias. Hoje ele se mexeu.')}`, G => `${de(G).i} Você tem um superpoder e está há ${B.anos(G.year - G.sp.y)} sem usar. Ele não reclamou. Só suspirou.`] });

// ==== O FIM: quem escondeu a vida inteira tem o seu
B.DEATH.push({ id: 'sp', order: 41, sub: G => (G.sp && G.sp.y ? (G.sp.q ? 'o poder que quase ninguém viu' : 'o poder') : ''), html: G => { const s = G.sp, P = de(G); if (!s || !s.y || !P) return ''; const L = SP.LEMB; return `<div class="sp-d"><b>${P.i} ${esc(s.h ? s.h.n : P.n)}</b><p>${esc(T(s.nt ? `O poder ficou com ${s.nt.first}.` : s.q && !s.h ? P.fm : L[s.h ? (s.l ? 1 : 0) : 2]))}</p>${s.v ? `<small>${esc(T(P.v.m, { p: s.v.p }))}.</small>` : ''}</div>`; } });
if (B.css) B.css('.sp-d{text-align:left;padding:6px 2px 12px}.sp-d b{font:600 17px var(--f-t)}.sp-d p{margin:4px 0 6px;font-size:16px;line-height:1.42}.sp-d small{font-size:14px;line-height:1.4;opacity:.8;display:block}');
SP.testa = { ocasiao, vNome, vCapa, vLiga, vRival, vVira, vJornal, temR, linhaV };
})();
