/* BoboLife — O seu signo (prefixo hz_): o zodíaco de dentro de casa. CARREGAR DEPOIS de signo_txt.js, destiny.js, descoberta.js, boato_txt.js e convite.js, antes de ese.js.
   O signo sai de G.me.birth (B.zodiac, js/data/base.js) e mora em G.me.sign; o dos outros sai do id de cada um (p.hz só quando não dá para calcular de novo).
   A semente é da própria pessoa: nada aqui gasta o sorteio do jogo sem o jogador tocar. Sem popup. No diário, o convite e, para quem já abriu a tela, o dia do cartório.
   G.hz = { z semente, h: 1 sabe o ascendente, p: { y ano, c id da previsão certa | e posição da errada, q m dados, a conselho, w com quem, r o que deu }, u: { y, a mesma coisa, r: 1 acertou | 0 errou },
     n previsões abertas, o conferidas, c acertos, k conselhos seguidos, b seguiu o da escada, q idade do cartório, x: { a idade, s signo antigo, t signo certo, e [dia, mês], z dias, i história, r: 1 assumiu | 2 ficou com o antigo } } */
'use strict';
(function () {
const B = window.B, SG = B && B.sys && B.sys.signo; if (!SG || !SG.X || !B.addMenu || !B.SIGNOS) return;
const X = SG.X, N = B.SIGNOS, UI = () => B.ui, esc = s => B.esc(String(s == null ? '' : s)), DOM = typeof document !== 'undefined' && !!document.createElementNS;
const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.codePointAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return (h ^ h >>> 13) >>> 0; };
const rng = s => { let a = hash('hz' + s); return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const um = (r, L) => L[Math.floor(r() * L.length)], pesa = (r, L, w) => { let s = r() * L.reduce((a, x) => a + w(x), 0); return L.find(x => (s -= w(x)) < 0) || L[L.length - 1]; };
const cap = s => s.replace(/^([“"]?)(\p{L})/u, (m, a, b) => a + b.toLocaleUpperCase('pt-BR'));
const st = G => { if (!G.hz || typeof G.hz !== 'object') G.hz = {}; const s = G.hz; if (s.z == null) { s.z = hash([G.me.first, G.birthYear, G.me.birth && G.me.birth.d, G.me.birth && G.me.birth.m, G.gen].join('|')) % 1e6; const r = rng(s.z + 'cert'); if (r() < 0.45) s.q = Math.max(G.me.age + 5, 21 + Math.floor(r() * 40)); } return s; };
const BR = G => G.country === 'BR', vivo = p => !!p && p.alive, fora = () => !!(B.away && B.away());

// ---------- quem é o quê ----------
const meu = SG.meu = G => { const i = N.findIndex(s => G.me.sign && s[0] === G.me.sign[0]); if (i >= 0) return i; const b = G.me.birth || { d: 1, m: 1 }; G.me.sign = B.zodiac(b.d, b.m); return N.findIndex(s => s[0] === G.me.sign[0]); }; // save de antes do almanaque
const asc = SG.asc = G => Math.floor(rng(st(G).z + 'asc')() * 12);
const de = SG.de = p => { // gêmeos nasceram no mesmo dia (gem e achado: os seus)
  if (p.hz != null) return p.hz; if ((p.gem || p.achado) && p.rel === 'irmao' && B.G && B.G.me) return meu(B.G); let id = p.id; if (B.G && /^(filho|irmao)$/.test(p.rel)) for (const q of B.G.npcs) if (q !== p && q.rel === p.rel && q.age === p.age && !q.adopted === !p.adopted && String(q.id) < String(id)) id = q.id; const i = hash(id) % 12; if (id !== p.id) p.hz = i; return i;
};
SG.nome = p => N[de(p)][0];
const par = (i, j) => { if (i > j) [i, j] = [j, i]; const [s, ...t] = X.PAR[i * 12 - i * (i - 1) / 2 + j - i].split('|'); return { s: +s, t: t.join('|') }; };
SG.par = par;
const lugar = (i, j) => { let [a, b] = [X.S[i][0], X.S[j][0]].sort(); return X.LUGAR[[0, 4, 7, 9][a] + b - a].split('|')[(i * 5 + j * 5) % 3]; };
const dia = ([d, m]) => `${d === 1 ? '1º' : d} de ${X.MES[m - 1]}`, datas = i => `10 de ${X.MES[i]} a 9 de ${X.MES[(i + 1) % 12]}`, por = s => 'por ' + s, pel = s => por(s).replace(/^por (o|a) /, 'pel$1 ');
// ---------- texto ----------
const curto = p => (p.rel === 'mae' ? 'sua mãe' : p.rel === 'pai' ? 'seu pai' : p.rel === 'avo' ? B.gp(p, 'seu avô ', 'sua avó ') + p.first : p.rel === 'pet' ? p.first : B.first(p));
const comArt = p => curto(p).replace(/^s(ua|eu) /, (m, x) => (x === 'ua' ? 'a sua ' : 'o seu '));
// lá fora o texto passa por js/sys/exterior.js, mas os signos são os mesmos no mundo todo
const RS = new RegExp('(^|[^A-Za-zÀ-ÿ])((?:' + N.map(s => s[0]).join('|') + '|Ventilador|Panelas? de Pressão|Duas Panelas|Chinelos Virados)s?)(?![A-Za-zÀ-ÿ])', 'g');
const EX = () => { const E = B.sys.exterior; return E && E.tr && E.livre && E.fora && E.fora(B.G) ? E : null; };
const livre = s => { const E = EX(); return E ? E.livre(s) : s; };
const loc = s => { const E = EX(); if (!E) return s; const P = []; s = E.tr(s.replace(RS, (m, a, n) => { P.push(n); return a + '\uE100' + String.fromCharCode(0xE200 + P.length - 1); })); return E.livre(s.replace(/\uE100([\uE200-\uE2FF])/g, (m, c) => P[c.charCodeAt(0) - 0xE200])); };
const fala = (s, v = {}, p, G = B.G) => {
  const g = G.me.g === 'f', f = p && p.g === 'f'; if (p) { v.a = curto(p); v.A = cap(v.a); v.T = v.T || N[de(p)][0]; } v.S = v.S || (G.me.sign || N[0])[0];
  return loc(cap(String(s).replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (m, a, b) => (g ? b : a)).replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g, (m, a, b) => (f ? b : a)).replace(/%([a-zA-Z])/g, (m, k) => (v[k] == null ? m : v[k]))));
};
SG.fala = fala;

// OS DOZE DESENHOS (64 x 64, um traço só e uma cor)
const TINTA = '#22305e', PAPEL = '#fdf3da', CORC = ['#f39a3d', '#5fb36b', '#f2c33d', '#6aa9e0'];
const D = [
  '<path fill="A" d="M16 7h32v48l-5-4-6 4-5-4-5 4-6-4-5 4z"/><path d="M22 16h12M22 23h20"/><path d="M22 32v10M26 32v10M31 32v10M34 32v10M38 32v10M42 32v10" stroke-width="2.2"/>',
  '<g transform="rotate(18 32 32)"><path d="M21 27c-9 4-9 13-3 18M43 27c9 4 9 13 3 18" stroke-width="4.5"/><path fill="A" d="M32 5c9 0 13 8 12 17-1 8-3 10-3 16 0 9 1 20-9 20s-9-11-9-20c0-6-2-8-3-16C19 13 23 5 32 5z"/><path d="M26 15h12M25 21h14M27 44h10M27 50h10" stroke-width="2.4"/></g>',
  '<path fill="A" d="M6 33C7 18 18 10 32 10s25 8 26 23c-4-5-13-5-17 0-4-5-14-5-18 0-4-5-13-5-17 0z"/><path d="M32 10V5M32 31v20c0 8-11 8-11 0M23 33c1-12 5-19 9-23 4 4 8 11 9 23"/>',
  '<rect x="11" y="6" width="42" height="52" rx="3" fill="A"/><rect x="17" y="20" width="30" height="38" fill="#fff8e8"/><path d="M32 20v38M27 36v8M37 36v8M22 15l4-5 4 5M34 10l4 5 4-5"/>',
  '<path fill="A" d="M18 24h24v31a3 3 0 0 1-3 3H21a3 3 0 0 1-3-3z"/><path d="M22 24v-7h16v7M26 17v-6h13l10 5M42 30h6c6 0 6 18 0 18h-6M18 33h24M18 49h24"/>',
  '<path fill="A" d="M13 45c0-17 8-26 19-26s19 9 19 26z"/><path d="M7 46h50l-6 11H13zM24 13c-3-4 3-4 0-8M33 13c-3-4 3-4 0-8M42 13c-3-4 3-4 0-8"/><path d="M26 36h.1M33 28h.1M39 37h.1M32 39h.1M24 41h.1M27 29h.1M44 41h.1" stroke-width="3.6"/>',
  '<path d="M32 3l-9 17M32 3l9 17" stroke-width="2.4"/>' + ['stroke="L" stroke-width="10" stroke-dasharray="4 2" stroke-linecap="butt"', 'stroke-width="2"'].map(a => `<path ${a} d="M27 27C14 21 7 33 7 50M37 27c13-6 20 6 20 23M29 29c-9 4-11 15-10 30M35 29c9 4 11 15 10 30M32 29v28"/>`).join('') + '<path fill="#fff8e8" d="M20 19h24l-4 13H24z"/>',
  '<path fill="#e3a552" d="M18 20c3-9 25-9 28 0 2 8 1 14-1 20-3 11-7 16-13 16s-10-5-13-16c-2-6-3-12-1-20z"/><path fill="#9c5a26" d="M19 16C9 13 5 27 11 40c5 0 8-6 8-14zM45 16c10-3 14 11 8 24-5 0-8-6-8-14z"/><path d="M26 29h.1M38 29h.1" stroke-width="5"/><path fill="I" d="M28 38h8l-4 5z"/><path d="M32 43v4c-2 3-6 3-7 0M32 47c2 3 6 3 7 0"/>',
  '<path fill="A" d="M12 22c0-13 17-14 18-1 1 7 5 9 13 10l16 4c-4 4-8 4-12 5-3 11-13 15-22 11-11-5-13-17-13-29z"/><path d="M12 19l-8 4 8 3M25 34c4 9 15 8 19 1M26 52v7M34 52v7M22 59h6M30 59h6"/><path d="M20 19h.1" stroke-width="5"/><path d="M5 58h.1M12 55h.1" stroke-width="3.6"/>',
  '<path fill="A" d="M6 41c0-11 9-16 19-16 7 0 9-2 12-7 3-4 8-6 13-4l6 3c3 2 3 5 2 9l-1 3c-1 4-5 5-10 5-1 8-3 15-4 20h-7v-9H20v9h-7c-1-5-7-7-7-13z"/><path d="M39 15c-2-6 4-7 5-2M50 28c3 1 5 1 7 0"/><path d="M47 21h.1M56 20h.1" stroke-width="4.4"/><circle cx="50" cy="7" r="4" fill="#ff9d2e" stroke-width="2.4"/>',
  '<path d="M32 3v12"/><path fill="A" d="M24 21L5 16c-4-1-4 11 0 11l19-1zM40 21l19-5c4-1 4 11 0 11l-19-1zM27 15h10a5 5 0 0 1 5 5v4a5 5 0 0 1-5 5H27a5 5 0 0 1-5-5v-4a5 5 0 0 1 5-5z"/><path fill="#fff8e8" d="M25 29h14c0 11-14 11-14 0z"/><path d="M10 36c3 5 7 8 12 10M54 36c-3 5-7 8-12 10M14 47c3 4 6 6 10 7M50 47c-3 4-6 6-10 7" stroke-width="2.4"/>',
  '<path fill="A" d="M10 31h44v18a7 7 0 0 1-7 7H17a7 7 0 0 1-7-7z"/><path d="M11 31c0-8 9-11 21-11s21 3 21 11M32 20v-5M27 15h10v-5H27zM54 37h7M10 37H3M43 13c4-1 2-5 6-6M21 13c-4-1-2-5-6-6M20 42h24"/>'
];
const miolo = (i, c) => `<g fill="none" stroke="${TINTA}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${D[i].replace(/fill="A"/g, `fill="${c || CORC[X.S[i][0]]}"`).replace(/stroke="L"/g, `stroke="${c || '#3f9a52'}"`).replace(/fill="I"/g, `fill="${TINTA}"`)}</g>`;
const simb = SG.simb = (i, z = 40, alt) => `<svg class="hz-sv" viewBox="0 0 64 64" width="${z}" height="${z}" ${alt ? `role="img" aria-label="${esc(alt)}"` : 'aria-hidden="true"'}>${miolo(i)}</svg>`;

// A PREVISÃO DO ANO
const emprestimo = G => (G.loan && G.loan.left > 0 ? G.loan : null), CLT = G => !!(G.job && !G.job.custom && B.temFirma(G)), filhoDe = (G, a) => B.npcs('filho').find(p => p.age === a && !p.away);
// [peso, G => pode (ou { q, m }), (G, d) => aconteceu mesmo?, vale preso ou no espaço]. O que está aqui já estava marcado quando a pessoa abriu
const CERTA = {
  bebe: [9, G => !!(G.gv && G.gv.p) && { q: B.npcs('filho').length }, (G, d) => G.npcs.filter(p => p.rel === 'filho').length > d.q],
  solto: [9, G => !!G.prison && G.prison.left <= 1, G => !G.prison, 1],
  casa: [8, G => B.npcs('noivo').length > 0, G => !!B.spouse()],
  canudo: [8, G => G.edu.stage === 'facul' && (G.edu.year || 0) >= ((B.majorDef(G.edu.major) || { yrs: 4 }).yrs || 4) - 1, G => G.edu.stage !== 'facul'],
  fim: [8, G => G.edu.stage === 'medio' && G.me.age === 17, G => G.edu.stage !== 'medio'],
  maior: [7, G => G.me.age === 17],
  tia: [9, G => G.me.age === 5 && G.edu.stage !== 'fund'],
  oito: [7, G => G.me.age === 10 && G.edu.stage === 'fund' && BR(G)],
  quita: [8, G => !!emprestimo(G) && G.loan.left <= (G.loan.yearly || 0) * 1.05, G => !emprestimo(G)],
  parcela: [4, G => G.me.age >= 18 && (!!emprestimo(G) && G.loan.left > (G.loan.yearly || 0) * 2 || (G.assets || []).some(a => a.loan > B.price(20000)))],
  redondo: [7, G => G.me.age >= 29 && (G.me.age + 1) % 10 === 0 && { q: G.me.age + 1 }, 0, 1],
  lei: [6, G => { const p = filhoDe(G, 17); return p && { m: B.first(p), i: p.id }; }, (G, d) => vivo(B.npc(d.i))],
  treze: [6, G => { const p = filhoDe(G, 12); return p && { m: B.first(p), i: p.id }; }, (G, d) => vivo(B.npc(d.i))],
  bodas: [6, G => { const p = B.spouse(), k = p && p.married != null ? G.me.age + 1 - p.married : 0; return [10, 20, 25, 30, 40, 50, 60].includes(k) && { q: k, i: p.id }; }, (G, d) => { const p = B.npc(d.i); return vivo(p) && p.rel === 'conjuge'; }],
  velas: [5, G => { const p = B.npcs(['avo', 'mae', 'pai']).find(x => !x.away && x.age >= 79 && (x.age + 1) % 10 === 0); return p && { m: cap(curto(p)), q: p.age + 1, i: p.id }; }, (G, d) => vivo(B.npc(d.i)), 1],
  prova: [5, G => !!G.flags.retired && G.me.age >= 60 && BR(G)],
  copa: [4, G => G.year % 4 === 2],
  bis: [3, G => G.year % 4 === 0 && (G.year % 100 !== 0 || G.year % 400 === 0), 0, 1],
  leao: [2, G => BR(G) && G.me.age >= 25 && !!(G.job || G.career.special)],
  decimo: [3, G => BR(G) && CLT(G) && G.me.age >= 18 && B.comum(G)],
  quando: [2, G => G.me.age >= 26 && G.me.age <= 55 && !B.spouse() && !B.npcs('noivo').length && !G.flags.marriages && B.npcs(['mae', 'pai', 'tio', 'avo']).length > 0, G => !B.spouse()],
  passa: [1, BR], taca: [1, G => G.me.age >= 18], nada: [1, G => G.me.age >= 14]
};
const letra = a => (a < 12 ? 'k' : a < 18 ? 't' : a < 62 ? 'a' : 'v');
const bate = (G, L) => { const pr = !!G.prison, es = fora(); return i => { const [id, tg] = L[i], q = c => tg.includes(c); if (!id.includes(letra(G.me.age))) return false; if (es) return q('x') || q('E'); if (q('E') || (pr ? !q('x') && !q('P') : q('P'))) return false; return !(q('T') && !G.job) && !(q('F') && !B.astro(G)) && !(q('N') && (G.fame || 0) >= 40); }; };
const fresco = (k, ids) => (B.fresco ? B.fresco(k, ids) : B.pick(ids));
const usa = (s, k, ids, max) => { s.v = s.v || {}; const u = s.v[k] = s.v[k] || []; let L = ids.filter(i => !u.includes(i)); if (!L.length) { u.splice(0, u.length - Math.floor(max / 3)); L = ids.filter(i => !u.includes(i)); if (!L.length) L = ids; } const i = fresco('hz_' + k, L); u.push(i); if (u.length > max) u.shift(); return i; };
// com quem o conselho mexe
const emCasa = G => { const c = B.npcs(['conjuge']).find(p => !p.away); if (c) return c; return B.npcs(['mae', 'pai', 'avo']).find(p => !p.away && (G.me.age < 18 || (B.moraCom && B.moraCom(p)))) || null; };
const paraLigar = (G, r) => { const L = B.npcs(['amigo', 'melhoramigo', 'irmao', 'primo', 'tio', 'filho', 'avo']).filter(p => !p.away && p.age >= 14 && !(B.moraCom && p.rel !== 'amigo' && B.moraCom(p) && p.rel !== 'filho') && !(p.rel === 'filho' && p.age < 20)); return L.length ? L.sort((a, b) => a.bond - b.bond)[Math.floor(r() * Math.min(3, L.length))] : null; };
const conselho = (G, s, r) => {
  const ok = bate(G, X.CONS), casa = emCasa(G), liga = paraLigar(G, r), ami = B.npcs(['amigo', 'melhoramigo', 'irmao', 'cunhado']).find(p => !p.away && p.age >= 18);
  const ids = X.CONS.map((c, i) => i).filter(i => { const c = X.CONS[i], t = c[1]; return ok(i) && !(t.includes('C') && !casa) && !(t.includes('M') && !(casa && casa.rel === 'conjuge')) && !(t.includes('A') && !liga) && !(t.includes('$') && G.money < B.price(200)) && !(c[5] === 'escada' && !ami); });
  if (!ids.length) return {}; const a = usa(s, 'a', ids, 12), t = X.CONS[a][1], w = t.includes('A') ? liga : X.CONS[a][5] === 'escada' ? ami : /[CM]/.test(t) ? casa : null; return { a, w: w ? w.id : undefined };
};
const CUSTO = { planta: 35, cabo: 40, rifa: 10 };
const EFEITO = {
  escada: (p, s) => { B.bond(p, -2); B.stat('hap', 2); s.b = 1; }, casa: p => { B.bond(p, 2); B.stat('hap', 1); }, planta: () => B.stat('hap', 3), bom: () => B.stat('hap', 2), mau: () => B.stat('hap', -1), cama: () => B.stat('hap', 1),
  liga: p => { B.bond(p, 6); B.stat('hap', 2); }, saude: () => B.stat('hea', 2), cabo: () => B.stat('hap', -1), conta: () => B.stat('int', 1), franja: () => { B.stat('look', -2); B.stat('hap', 1); }, rifa: () => B.stat('hap', 2), luz: p => { B.bond(p, -2); B.stat('hap', 2); }, degrau: () => { B.stat('hea', -1); B.stat('hap', 1); }
};
const diz = (p, i) => { const L = p.c ? (X.CERTA2[p.c] || [])[(p.v || 0) - 1] || X.CERTA[p.c] : X.ERRA[p.e]; return L ? fala(L[p.c ? i : i + 2] || '', { q: p.q, m: p.m }) : ''; };
const confere = (G, s) => { const p = s.p; if (!p) return; let ok = 0; if (p.c) { const f = (CERTA[p.c] || [])[2]; try { ok = !f || f(G, p) ? 1 : 0; } catch (e) { ok = 0; } } s.o = (s.o || 0) + 1; if (ok) s.c = (s.c || 0) + 1; s.u = { y: p.y, c: p.c, e: p.e, q: p.q, m: p.m, r: ok }; };
SG.prevista = G => !!(G.hz && G.hz.p && G.hz.p.y === G.year);
SG.preve = G => {
  const s = st(G); if (SG.prevista(G)) return s.p; confere(G, s);
  const n = s.n || 0, r = rng(s.z + 'p' + G.year), vez = Math.floor(rng(s.z + 'v' + Math.floor(n / 3))() * 3) === n % 3, p = { y: G.year }, preso = !!G.prison || fora(); // uma em cada três
  s.n = n + 1; s.l = s.l || [];
  if (vez) {
    const L = []; for (const k in CERTA) { const c = CERTA[k]; if (s.l.slice(-4).includes(k)) continue; if (preso && !(c[3] && !(k === 'solto' && fora()))) continue; let d = false; try { d = c[1](G); } catch (e) { } if (d) L.push({ k, d: d === true ? {} : d, w: c[0] ** 2 / (s.l.includes(k) ? 40 : 1) }); }
    if (L.length) { const c = pesa(r, L, x => x.w); Object.assign(p, c.d, { c: c.k }); if (X.CERTA2[c.k]) p.v = fresco('hz_v' + c.k, [0].concat(X.CERTA2[c.k].map((q, n) => n + 1))); s.l.push(c.k); if (s.l.length > 14) s.l.shift(); }
  }
  if (!p.c) { const ok = bate(G, X.ERRA), ids = X.ERRA.map((e, i) => i).filter(ok); p.e = usa(s, 'e', ids, 30); }
  Object.assign(p, conselho(G, s, r)); s.p = p; return p;
};
SG.segue = G => {
  const s = st(G), p = s.p, c = p && X.CONS[p.a]; if (!c || p.r || p.y !== G.year) return ''; const w = p.w ? B.npc(p.w) : null, v = CUSTO[c[5]] ? B.price(CUSTO[c[5]]) : 0;
  if (p.w && !vivo(w)) return ''; if (v && !B.pay(v)) return ''; try { EFEITO[c[5]](w, s); } catch (e) { console.error('hz conselho', e); } s.k = (s.k || 0) + 1; p.r = fala(c[4], { d: B.fmt(v) }, w); return p.r;
};

// A COMBINAÇÃO
// s.fa: { y ano, m: { id: frase } } o que já se leu este ano · s.fs: as últimas frases, que não voltam tão cedo
const conta = SG.conta = (G, p) => {
  const i = meu(G), j = de(p), P = par(i, j), a = G.me.age, kids = B.npcs('filho').filter(f => f.otherParent === p.id).length, sangue = /^(mae|pai|irmao|filho|neto|avo|tio|primo|sobrinho)$/.test(p.rel);
  const meuT = B.sys.time && B.sys.time.team && B.sys.time.team(G), tc = p.tc && p.tc !== '-' ? p.tc : null;
  const x = { mesmo: i === j, m: p.met || 0, d: p.age - a, c: p.together || 0, gem: !!(p.gem || p.achado), half: !!(p.rlHalf || p.adopted), sp: p.species, tm: meuT && tc ? (meuT === tc ? 1 : -1) : 0, j: p.age >= 18 && p.job && !/^(Aposentad|Estudante|Sem emprego|Desempregad|Do lar)/.test(p.job) ? p.job : '', s: P.s, r: 100 - P.s, b: p.bond == null ? 50 : p.bond, n: p.age, i: B.anos(p.age), eu: a, y: Math.max(0, sangue ? Math.min(a, p.age) : a - (p.met || 0)), k: p.rel === 'conjuge' && p.married != null ? Math.max(0, a - p.married) : 0, f: kids, fora: !!p.away, pai: B.npcs('pai').some(q => !q.away), fama: (G.fame || 0) >= 60, pet: p.rel === 'pet' };
  const z = st(G); if (!z.fa || z.fa.y !== G.year) z.fa = { y: G.year, m: {} }; const V = z.fa.m, U = z.fs = z.fs || []; let f = V[p.id];
  if (f == null || !(X.FATO[f][0].test(p.rel) && X.FATO[f][1](x))) {
    const L = X.FATO.map((q, n) => n).filter(n => { const q = X.FATO[n]; return !(X.UMA.test(q[3]) && U.includes(n)) && q[0].test(p.rel) && q[1](x) && (!q[4] || q[4](x)) && (!x.fora || q[2] === 99); }), novas = L.filter(n => !U.includes(n)); f = V[p.id] = L.length ? pesa(rng(st(G).z + '|' + p.id + '|' + G.year), novas.length ? novas : L, n => X.FATO[n][2] * (B.frescor && B.frescor.ha ? [1, 0.05, 0.1, 0.2, 0.35, 0.5][B.frescor.ha('hz_f' + n)] || 1 : 1)) : null; if (f != null) { if (B.frescor && B.frescor.anota) B.frescor.anota('hz_f' + f); U.push(f); if (U.length > 26) U.splice(Math.max(0, U.findIndex(n => !X.UMA.test(X.FATO[n][3]))), 1); }
  }
  const q = f == null ? null : X.FATO[f];
  return { i, j, s: P.s, t: P.t, l: lugar(i, j), f: q ? fala(q[3], Object.assign({}, x, q[4] ? q[4](x) : null), p) : '' };
};
const contou = {};
SG.podeContar = (G, p) => !G.prison && !fora() && !p.away && vivo(p) && !((G.yr && G.yr.acts && G.yr.acts['hz_' + p.id]) >= 1);
SG.conte = (G, p) => {
  if (!SG.podeContar(G, p) || !B.limit('hz_' + p.id, 1)) return ''; const s = conta(G, p).s, L = p.rel === 'pet' ? X.MANDAP : p.age < 4 ? X.MANDAB : X.MANDA[de(p)];
  B.bond(p, s >= 40 ? 3 : 2); B.stat('hap', 1); return contou[p.id + G.year] = fala(B.freshPick(p.rel === 'pet' ? 'hz_mp' : p.age < 4 ? 'hz_mb' : 'hz_m' + de(p), L), {}, p);
};
const ORDEM = ['conjuge', 'noivo', 'namorado', 'mae', 'pai', 'filho', 'irmao', 'melhoramigo', 'rival', 'avo', 'neto', 'amigo', 'pet', 'excon', 'ex', 'amante', 'sogro', 'cunhado', 'genro', 'padrasto', 'enteado', 'chefe', 'colega', 'tio', 'primo', 'sobrinho', 'inimigo', 'conhecido'];
const gente = SG.gente = G => G.npcs.filter(p => p && p.alive && p.first && ORDEM.includes(p.rel) && !(p.away && p.rel !== 'pai' && p.rel !== 'mae')).sort((a, b) => (a.away ? 1 : 0) - (b.away ? 1 : 0) || ORDEM.indexOf(a.rel) - ORDEM.indexOf(b.rel) || (b.bond || 0) - (a.bond || 0));

// O DIA EM QUE A CERTIDÃO ESTAVA ERRADA
const cartorio = SG.cartorio = G => {
  const s = st(G), b = G.me.birth || { d: 1, m: 1 }, r = rng(s.z + 'data'), i = meu(G); let d, m, z;
  // a data de verdade é antes da registrada, logo na beira do signo anterior
  if (b.d >= 10) { m = b.m; d = 1 + Math.floor(r() * 9); z = b.d - d; } else { m = (b.m + 10) % 12 + 1; d = 1 + Math.floor(r() * 9); z = 30 - d + b.d; }
  const L = X.CERT.map((c, n) => n).filter(n => !X.CERT[n][0] || G.npcs.some(p => p.rel === X.CERT[n][0] && !p.away)), t = N.findIndex(q => q[0] === B.zodiac(d, m)[0]);
  return { a: G.me.age, s: i, t, e: [d, m], z, i: um(r, L) };
};
B.on('afterYear', G => {
  const s = G && G.hz; if (!s || !s.q || s.x || G.dead || G.me.age < s.q || G.me.age > 88 || G.prison || G.royal || fora()) return;
  const b = G.log[G.log.length - 1]; if ((G.de && G.de.y === G.year) || (b && b.items.length > 8) || G.npcs.some(p => p && !p.alive && p.deathYear === G.year)) return; // espera um ano tranquilo
  const x = cartorio(G); if (x.t === x.s) { delete s.q; return; } s.x = x; delete s.q;
  const t = fala(X.CERTL[s.z % 2], { S: N[x.s][0], T: N[x.t][0], e: dia(x.e) }); B.log(livre('📄 ' + t), 'big');
  B.memory(livre(`Descobriu que o signo era outro: ${N[x.t][0]}`), '📄');
  const it = b && G.log[G.log.length - 1].items.slice(-1)[0]; if (it && B.sys.descoberta && G.de) { it.k = 'c'; G.de.o = 'hz2'; G.de.y = G.year; }
}, 1002);
SG.reacoes = G => { // metade sempre soube
  const x = st(G).x, r = rng(st(G).z + 'cart'), L = gente(G).filter(p => p.rel !== 'pet' && p.age >= 6 && !p.away).slice(0, 6), out = [], us = new Set(), v = p => ({ S: N[x.s][0], T: N[x.t][0], y: G.year - 2 - Math.floor(r() * Math.max(1, Math.min(G.me.age, G.me.age - (p.met || 0)) / 2)), g: p.met || 0, p });
  L.forEach((p, n) => { const y = v(p), par2 = /^(conjuge|noivo|namorado|melhoramigo)$/.test(p.rel) && !us.has('x'); if (n % 2 && par2) { us.add('x'); out.push([p, fala(X.CERTX[Math.floor(r() * 2)], Object.assign(y, { u: par(x.s, de(p)).s, v: par(x.t, de(p)).s }), p), 0]); return; }
    const F = n % 2 ? X.NAOSABIA : X.SABIA, C = F.filter(f => !us.has(f) && (!f[1] || f[1](y))), f = um(r, C); if (!f) return; us.add(f); out.push([p, fala(f[0], y, p), n % 2 ? 0 : 1]); });
  return out;
};
SG.assume = (G, sim) => { const s = st(G), x = s.x; if (!x || x.r) return; x.r = sim ? 1 : 2; if (sim) G.me.sign = N[x.t].slice(); B.stat('hap', 2); };
// quem continua a família com um filho leva o signo que ele já tinha, e quem se foi continua com o seu
B.on('newLife', (G, legacy, old) => {
  if (!legacy || !old || !old.me || !G || !G.me) return; const L = old.npcs || [], k = L.find(p => p.rel === 'filho' && p.av && p.av === G.me.av) || L.find(p => p.rel === 'filho' && p.first === G.me.first && p.age === G.me.age);
  if (k && G.me.birth) { const g0 = B.G; let i; try { B.G = old; i = de(k); } finally { B.G = g0; } const b = G.me.birth; b.m = b.d >= 10 ? i + 1 : (i + 1) % 12 + 1; G.me.sign = B.zodiac(b.d, b.m); }
  const m = G.npcs.find(p => !p.alive && /^(mae|pai)$/.test(p.rel) && p.first === old.me.first && p.deathAge === old.me.age); if (m) m.hz = meu(old);
  for (const p of G.npcs) if (p.rel === 'irmao' && p.hz == null) { const q = L.find(z => z.id === p.id && z.rel === 'filho'); if (q) { const g0 = B.G; try { B.G = old; p.hz = de(q); } finally { B.G = g0; } } }
}, 4);

// O MAPA DA VIDA
const soVelho = /^(votou|titulo|medio|emprego|promo|casa|casou|noivo|namoro|filho|neto|bicho|habil|aluno|vest|formou|mudou|saiu|viagem|time|mei|cigana|aposen)$/;
// o que ficou nas lembranças: [peso, qual, (casou, todas as iguais) => frase]
const LEMBRA = [
  [5, /^Viu (.+?) cair pra /, (q, t, a, m) => (t.length > 1 ? `Viu ${q[1]} cair ${t.length} vezes e renovou a camisa.` : `Viu ${q[1]} cair de divisão e foi ${m.age < 18 ? 'para a aula' : 'trabalhar'} no dia seguinte com a mesma cara.`)],
  [2.8, /^Viu (.+?) ser campeã?o? ?do mundo/, (q, t) => `Viu ${q[1]} ganhar a Copa${t.length > 1 ? ` ${t.length} vezes` : ''} e abraçou gente que não conhecia.`], [5, /^Achou o botão de \+1 ano/, () => 'Achou o botão de +1 ano. Apertou.'],
  [8, /^Foi abduzid[oa] /, () => 'Foi abduzid{o|a} por alienígenas. Em casa, perguntaram se já tinha jantado.'], [2.2, /^Primeira palavra: “(.+)”/, q => `A primeira palavra foi “${q[1]}”. A mais usada foi “calma”.`],
  [1.8, /^Festa de 1 ano: tema (.+)/, q => `Teve festa de 1 ano com tema ${q[1]} e dormiu antes do bolo.`], [6, /^Ficou sabendo da verdade sobre (o mistério (?!de todo).+)/, q => `Descobriu a verdade sobre ${q[1]}. Prometeu não contar e contou.`],
  [8, /^Perdeu (.+) para (.+) \(ainda dói\)/, (q, t, a, m) => a - m.age >= 5 && `Perdeu ${q[1]} para ${q[2]}. Faz ${a - m.age} anos e ainda refaz a conta.`], [8, /^Deixou a mão no cimento/, (q, t, a, m) => a >= 25 && `Deixou a mão no cimento da calçada aos ${m.age} anos. É o imóvel mais antigo no seu nome.`],
  [6, /^Plantou (uma?) (\S+) com /, (q, t, a, m) => a - m.age >= 10 && `Plantou ${q[1]} ${q[2]} aos ${m.age} anos. Só um dos dois continuou crescendo.`], [6, /^Foi mesári/, () => 'Foi mesári{o|a} e viu o documento do bairro inteiro. Ninguém saiu bem na foto.'],
  [8, /^Procurou o culpado e era você/, () => 'Procurou o culpado por dias e se encontrou.'], [5, /^Festa surpresa de (\d+) anos, armada por (.+)/, q => `Ganhou festa surpresa aos ${q[1]}. ${q[2]} perguntou três vezes se ${B.G.me.g === 'f' ? 'ela' : 'ele'} ia estar em casa.`],
  [6, /^Ganhou .* no bolão/, () => 'Ganhou no bolão e conferiu o bilhete até rasgar. Valeu com fita.'], [5, /^Tornou-se (\S+)$/, (q, t) => t.length > 2 && `Já foi ${t[0][1]}, ${t[1][1]} e ${t[2][1]}. O signo ficou onde estava.`],
  [4, /^Sonho: (\S)(.+)/, (q, t, a) => t.length > 1 && a >= 40 && !(B.G.dreamsDone || []).length && `Quis ${t[0][1].toLowerCase() + t[0][2]}, quis ${t[1][1].toLowerCase() + t[1][2]} e almoçou todos os dias.`],
  [6, /^Enterrou uma lata/, () => !B.G.moments.some(m => /^Abriu a cápsula/.test(m.t)) && 'Enterrou uma lata com a turma e esqueceu de qual lado da árvore.'], [6, /^Ganhou uma turma no banco da praça/, () => 'Ganhou uma turma no banco da praça. O banco tem lugar marcado, e ai de quem sentar.'],
  [4, /^Nasceu a turma (“.+?”)/, (q, t, a, m) => a - m.age >= 12 && `Passou ${a - m.age} anos na turma ${q[1]} sem conseguir marcar um jantar com todo mundo.`], [6, /^Abriu a cápsula do tempo/, () => 'Abriu uma cápsula do tempo. A maior surpresa foi o cheiro.'],
  [6, /^Defendeu o que fez na rua aos (\d+) anos/, (q, t, a, m) => `Defendeu aos ${m.age} o que fez aos ${q[1]}, com os mesmos argumentos.`]
];
const FEZ = [ // [peso, G => o que a pessoa fez]
  [2.6, (G, a) => { const h = (G.hist || []).filter(x => x.a >= 8 && x.a <= a - 4); if (a < 25 || h.length < 8) return ''; const m = h.reduce((p, q) => (q.hap > p.hap ? q : p)); return m.hap >= 80 && `O ano mais feliz foi o dos ${m.a}. Ninguém avisou na hora.`; }],
  [6, G => { const n = G.flags.inssYears || 0; return n >= 28 && G.flags.retired && `Trabalhou ${n} anos. Aposentou, e o corpo ainda acorda para o ônibus.`; }],
  [7, (G, a) => { const n = G.flags.marriages || 0; return n >= 3 && `Casou ${n} vezes e foi otimista em todas.`; }],
  [6, (G, a) => { const p = G.npcs.find(q => q.rel === 'conjuge' && q.married != null), k = p ? (p.alive ? a : a - Math.max(0, G.year - (p.deathYear || G.year))) - p.married : 0; return k >= 15 && `Dividiu um cobertor com ${p.first} por ${k} anos e perdeu quase todas as noites.`; }],
  [3, (G, a) => a >= 45 && !G.flags.marriages && 'Nunca casou. Perguntaram o motivo em todos os almoços.'],
  [6, G => { const n = G.npcs.filter(p => p.rel === 'filho').length; return n >= 4 && `Teve ${n} filhos e chamou cada um pelo nome do outro.`; }],
  [5, G => { const n = new Set(G.jobsHad || []).size; return n >= 6 && `Passou por ${n} empregos. Em todos disseram que ali era uma família.`; }],
  [3, (G, a) => a >= 50 && new Set(G.jobsHad || []).size === 1 && !G.career.special && 'Teve um emprego só. A cadeira já tinha o seu formato.'],
  [6, G => (G.flags.fired || 0) >= 2 && `Foi demitid{o|a} ${G.flags.fired} vezes e trouxe a caneca de todas.`],
  [7, G => G.moments.some(m => /^Pres[oa] por /.test(m.t)) && 'Passou um tempo com hora marcada para o banho de sol. Não recomenda a cama.'],
  [6, G => { const f = Math.max(G.fame || 0, ...(G.hist || []).map(h => h.fame || 0)); return f >= 65 && 'Ficou tão conhecid{o|a} que já ouviu “você é a cara daquela pessoa famosa”.'; }],
  [6, G => { const v = B.netWorth(G) / (G.cpi || 1); return v >= 5e6 && `Juntou ${B.fmtReal ? B.fmtReal(B.netWorth(G)) : B.fmt(B.netWorth(G))} e continuou pedindo desconto.`; }],
  [6, G => { const v = B.netWorth(G); return v < -B.price(5000) && `Chegou aqui devendo ${B.fmt(-v)}. Atende o telefone imitando outra pessoa.`; }],
  [6, G => { const n = (G.flags.countries || 0) + (B.sys.travel && B.sys.travel.vistos ? B.sys.travel.vistos(G) : 0); return n >= 3 && `Pisou em ${n} países e procurou feijão em todos.`; }],
  [5, G => { const n = G.npcs.filter(p => p.rel === 'pet').length; return n >= 4 && `Deu nome a ${n} bichos e obedeceu a todos.`; }],
  [5, (G, a) => { const p = G.npcs.find(q => q.rel === 'melhoramigo' && q.alive && a - (q.met || 0) >= 15); return p && `Está com ${p.first} há ${a - (p.met || 0)} anos, sem contrato e sem multa.`; }],
  [6, (G, a) => { const p = G.npcs.find(q => q.rel === 'rival'), k = p ? a - (p.met || a) : 0; return k >= 8 && `Passou ${k} anos dizendo que nem pensa em ${p.first}.`; }],
  [3, (G, a) => a >= 40 && G.licenses && !G.licenses.carro && !G.prison && 'Nunca tirou carteira e sempre soube o melhor caminho.'],
  [4, G => G.karma >= 88 && 'Devolveu tudo o que emprestaram, menos um pote.'],
  [6, G => { const k = Object.entries(G.skills || {}).sort((x, y) => y[1] - x[1])[0], T = { culinaria: 'Cozinhou tão bem que nunca mais foi só convidad{o|a}.', violao: 'Tocou violão até o vizinho decorar e pedir outra.', xadrez: 'Pensou doze jogadas à frente e perdeu o ônibus.', jardinagem: 'Fez nascer uma planta que o vendedor garantiu que já estava morta.', danca: 'Dançou em todo casamento, inclusive num a que não foi convidad{o|a}.', desenho: 'Desenhou bem, menos mãos.', marcenaria: 'Fez uma cadeira que não balança. Calçou com um papelão mesmo assim.', ingles: 'Aprendeu inglês e corrige a legenda em voz alta.' }; return k && k[1] >= 75 && T[k[0]]; }],
  [4, G => G.hz && (G.hz.k || 0) >= 4 && `Seguiu ${G.hz.k} conselhos do almanaque.${G.hz.b ? ' Um envolvia uma escada.' : ' Está inteir{o|a}.'}`],
  [9, G => { const x = G.hz && G.hz.x; return x && x.r === 1 ? `Foi ${N[x.s][0]} até os ${x.a} anos. Aí leu a certidão.` : x && x.r === 2 && `Descobriu que era ${N[x.t][0]} e decidiu que não era.`; }],
  [4, G => G.hz && (G.hz.n || 0) >= 6 && `Disse que não acredita em signo e abriu o almanaque ${G.hz.n} vezes.`],
  [1.5, (G, a) => a >= 12 && !(G.hz && G.hz.x) && `Foi ${G.me.sign[0]} por ${a} anos, sem faltar um dia.`],
];
SG.verdades = G => {
  const a = G.me.age, z = st(G).z, r = rng(z + 'm' + (G.dead ? 'fim' : G.year)), L = [], f = s => fala(s, {}, null, G);
  FEZ.forEach(([w, fn], i) => { let t = ''; try { t = fn(G, a); } catch (e) { } if (t) L.push({ w: w ** 2, t: f(t), i }); });
  const ja = new Set(); LEMBRA.forEach(([w, re, fn], i) => { const t = [], M = []; for (const m of G.moments || []) { const q = re.exec(m.t); if (q) { t.push(q); M.push(m); ja.add(m); } } if (!t.length) return; let s = ''; try { s = fn(t[0], t, a, M[0]); } catch (e) { } if (s) L.push({ w: w ** 2, t: f(s), i: 50 + i }); });
  const F = (B.sys.boatoTxt && B.sys.boatoTxt.F) || [], C = X.COISA.slice(), est = [];
  for (const m of G.moments || []) for (const e of F) { if (ja.has(m) || soVelho.test(e[0]) || m.age < (e[4] || 0)) continue; const q = e[1].exec(m.t); if (!q) continue; const t = e[2].replace(/\$([12])/g, (x, n) => q[n] || ''); if (/\$/.test(t) || est.some(x => x.k === e[0])) break; est.push({ k: e[0], t: cap(fala(t, {}, null, G)) }); break; }
  if (est.length) { const e = um(r, est); L.push({ w: 90, t: `${e.t}. ${fala(um(r, C), { A: G.me.first }, null, G)}`, i: 99 }); }
  const out = []; while (out.length < 3 && L.length) { const e = pesa(r, L, x => x.w); out.push(e); L.splice(L.indexOf(e), 1); } return out.map(e => e.t);
};
const LT = "Fredoka,Nunito,'Segoe UI',sans-serif", LB = "Nunito,'Segoe UI',sans-serif", n1 = v => Math.round(v * 10) / 10;
let CX = null; const larg = (t, z, f, b) => { if (DOM && !CX) CX = document.createElement('canvas').getContext('2d'); if (!CX || !CX.measureText) return t.length * z * 0.54; CX.font = `${b} ${z}px ${f}`; return CX.measureText(t).width; };
const quebra = (t, z, f, b, w) => { const L = ['']; for (const p of t.replace(/R\$ /g, 'R$\u00a0').split(' ')) { const u = L[L.length - 1]; if (u && larg(u + ' ' + p, z, f, b) > w) L.push(p); else L[L.length - 1] = u ? u + ' ' + p : p; } return L; };
SG.mapa = G => { // { W, H, A desenho, T letras, alt }
  const i = meu(G), a = asc(G), A = [], T = [], W = 360, cx = 180, cy = 194, R = 108, r1 = 78, ang = k => (k * 30 - 90) * Math.PI / 180, pt = (k, r) => [n1(cx + Math.cos(ang(k)) * r), n1(cy + Math.sin(ang(k)) * r)];
  const tx = (t, x, y, z, o = {}) => T.push(Object.assign({ t, x, y, z, f: LB, b: 700, c: TINTA, a: 'middle' }, o)), fatia = (k, c) => { const [x0, y0] = pt(k - 0.5, R), [x1, y1] = pt(k + 0.5, R), [x2, y2] = pt(k + 0.5, r1), [x3, y3] = pt(k - 0.5, r1); A.push(`<path d="M${x0} ${y0}A${R} ${R} 0 0 1 ${x1} ${y1}L${x2} ${y2}A${r1} ${r1} 0 0 0 ${x3} ${y3}z" fill="${c}"/>`); };
  let z = 26; const nm = B.name(G.me); while (z > 13 && larg(nm, z, LT, 700) > 300) z -= 1; tx('MAPA DA VIDA', cx, 32, 11.5, { b: 800, c: '#b3402f' }); tx(nm, cx, 57, z, { f: LT }); tx(G.dead ? `${G.birthYear} a ${G.year}` : `Aos ${B.anos(G.me.age)}`, cx, 74, 12.5);
  A.push(`<circle cx="${cx}" cy="${cy}" r="${R}" fill="#fffaf0"/>`); fatia(i, CORC[X.S[i][0]]); if (a !== i) fatia(a, '#f6dfa6');
  A.push(`<g fill="none" stroke="${TINTA}"><circle cx="${cx}" cy="${cy}" r="${R}" stroke-width="2.4"/><circle cx="${cx}" cy="${cy}" r="${r1}" stroke-width="1.6"/><path d="${N.map((_, k) => { const [x0, y0] = pt(k + 0.5, r1), [x1, y1] = pt(k + 0.5, R); return `M${x0} ${y0}L${x1} ${y1}`; }).join('')}" stroke-width="1.2"/></g>`);
  N.forEach((_, k) => { const [x, y] = pt(k, (R + r1) / 2); A.push(`<g transform="translate(${n1(x - 11.5)} ${n1(y - 11.5)}) scale(.36)">${miolo(k, k === i ? '#fffaf0' : 0)}</g>`); });
  // cada pessoa no signo dela: linha cheia combina, tracejada discute
  const S = {}, P = gente(G).filter(p => !p.away).slice(0, 7), dots = []; for (const p of P) { const k = de(p), q = S[k] = (S[k] || 0) + 1; if (q > 2) continue; const [x, y] = pt(k + (q > 1 ? 0.22 : 0), q > 1 ? 40 : 58), s = par(i, k).s; A.push(`<path d="M${cx} ${cy}L${x} ${y}" stroke="${s < 40 ? '#c8442f' : '#3f8f55'}" stroke-width="${s < 40 ? 1.3 : 1.8}"${s < 40 ? ' stroke-dasharray="3 3"' : ''}/>`); dots.push([x, y, q > 1, String(p.first).split(' ')[0].slice(0, 9)]); }
  dots.forEach(([x, y, q, n]) => { A.push(`<circle cx="${x}" cy="${y}" r="3.4" fill="${TINTA}"/>`); tx(n, x, y + ((y < cy + 34) !== q ? -5.5 : 10.5), 8.6, { b: 800, h: '#fffaf0' }); });
  A.push(`<circle cx="${cx}" cy="${cy}" r="25" fill="${CORC[X.S[i][0]]}" stroke="${TINTA}" stroke-width="2"/><g transform="translate(${cx - 17.6} ${cy - 17.6}) scale(.55)">${miolo(i, '#fffaf0')}</g>`);
  let y = 330; const f = s => fala(s, {}, null, G), t1 = `${f(X.S[i][2])} com ascendente em ${N[a][0]}`, t2 = `${X.S[i][3]} e ${a === i ? 'fez questão de repetir' : X.S[a][4]}.`; quebra(t1, 18, LT, 700, 300).forEach(l => { tx(l, cx, y, 18, { f: LT, c: '#b3402f' }); y += 21; }); y -= 1; quebra(cap(f(t2)), 14, LB, 800, 296).forEach(l => { tx(l, cx, y, 14, { b: 800 }); y += 18; });
  y += 10; const V = SG.verdades(G); V.forEach((v, k) => { A.push(`<circle cx="42" cy="${y - 0.5}" r="11" fill="${TINTA}"/>`); tx(String(k + 1), 42, y + 4, 13, { f: LT, c: PAPEL }); const L = quebra(v, 13.5, LB, 700, 258); L.forEach((l, q) => tx(l, 62, y + 4 + q * 17, 13.5, { a: 'start' })); y += Math.max(26, L.length * 17 + 9); });
  const H = Math.round(y + 12); A.unshift(`<rect width="${W}" height="${H}" fill="${PAPEL}"/><rect x="8" y="8" width="${W - 16}" height="${H - 16}" rx="10" fill="none" stroke="${TINTA}" stroke-width="2.4"/><rect x="13" y="13" width="${W - 26}" height="${H - 26}" rx="7" fill="none" stroke="${TINTA}" stroke-width="1"/>`);
  return { W, H, A: A.join(''), T, t1, alt: `Mapa da vida de ${nm}. ${t1}: ${f(t2)} ${V.join(' ')}` };
};
const mapaSvg = M => `<svg viewBox="0 0 ${M.W} ${M.H}" role="img" aria-label="${esc(M.alt)}">${M.A}${M.T.map(t => `<text x="${t.x}" y="${t.y}" font-size="${t.z}" font-weight="${t.b}" font-family="${esc(t.f)}" fill="${t.c}" text-anchor="${t.a}"${t.h ? ` stroke="${t.h}" stroke-width="2.6" paint-order="stroke" stroke-linejoin="round"` : ''}>${esc(t.t)}</text>`).join('')}</svg>`;
const pinta = M => new Promise((ok, no) => { const k = 3, im = new Image(); im.onerror = () => no(new Error('desenho')); im.onload = () => { try { const cv = document.createElement('canvas'); cv.width = M.W * k; cv.height = M.H * k; const c = cv.getContext('2d'); c.drawImage(im, 0, 0, cv.width, cv.height); c.scale(k, k); c.lineJoin = 'round'; for (const t of M.T) { c.font = `${t.b} ${t.z}px ${t.f}`; c.textAlign = t.a === 'middle' ? 'center' : 'left'; if (t.h) { c.strokeStyle = t.h; c.lineWidth = 2.6; c.strokeText(t.t, t.x, t.y); } c.fillStyle = t.c; c.fillText(t.t, t.x, t.y); } ok(cv); } catch (e) { no(e); } }; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${M.W} ${M.H}" width="${M.W * k}" height="${M.H * k}">${M.A}</svg>`); });
const guarda = async (M, G, bt) => {
  if (bt.disabled) return; const T0 = bt.textContent, fim = () => { bt.disabled = false; bt.textContent = T0; }; bt.disabled = true; bt.textContent = 'Desenhando…';
  try { const r = await B.mandaImg(await pinta(M), `signo-${String(G.me.first).normalize('NFD').replace(/[^A-Za-z0-9]/g, '').toLowerCase() || 'bobolife'}.png`, `${N[meu(G)][1]} ${M.t1}. E você, é o quê?`); if (r === 'baixou') UI().toast('Mapa guardado', '🖼️'); } catch (e) { console.error('hz mapa', e); UI().toast('O mapa não saiu. Tente de novo.', '⚠️'); } fim();
};

// AS TELAS
const nega = {}; let mais = false, hora = {};
const bt = (el, q, f) => el.querySelectorAll(q).forEach(b => { b.onclick = () => { B.sfx('tap'); f(b); }; }), salva = () => { if (B.save) B.save(); };
const quemSabe = G => { const v = r => G.npcs.filter(p => p.alive && !p.away && p.rel === r); return v('mae')[0] || v('pai')[0] || v('avo')[0] || v('irmao').filter(p => p.age - G.me.age >= 4)[0] || null; };
SG.perguntaHora = G => { const s = st(G), p = quemSabe(G), L = X.HORA[p ? p.rel : '']; s.h = 1; return hora[s.z + '|' + G.year] = fala(um(rng(s.z + 'h'), L), { n: p ? B.anos(p.age - G.me.age) : '' }, p); };
const previsao = G => {
  const s = st(G), h = [], p = s.p, u = s.u, hoje = SG.prevista(G);
  if (hoje && u) { const t = diz(u, u.r || !u.c ? 1 : 2); if (t) h.push(`<p class="hz-ant"><b>${u.y === G.year - 1 ? 'No ano passado' : 'Em ' + u.y}:</b> “${esc(diz(u, 0))}” <i>${esc(t)}</i></p>`); }
  if (!hoje) return `<section class="hz-pv"><h4>Previsão de ${G.year}</h4>${p ? `<p class="hz-ant">${esc(`O que o almanaque disse em ${p.y} já dá para conferir.`)}</p>` : ''}<button type="button" class="btn primary" data-pv>Abrir a previsão</button></section>`;
  const r = rng(s.z + 'c' + G.year), c = X.CONS[p.a], w = p.w ? B.npc(p.w) : null, v = c && CUSTO[c[5]] ? B.price(CUSTO[c[5]]) : 0, dado = { d: B.fmt(v), n: w ? B.first(w) : '', l: w ? w.first[0] : '' };
  h.unshift(`<p class="hz-pr">${esc(diz(p, 0))}</p><dl><div><dt>Cor</dt><dd>${esc(um(r, X.COR))}</dd></div><div><dt>Número</dt><dd>${esc(um(r, X.NUM))}</dd></div><div><dt>Evite</dt><dd>${esc(um(r, X.EVITE))}</dd></div></dl>`);
  if (c) h.splice(1, 0, `<p class="hz-co"><b>Conselho:</b> ${esc(fala(c[2], dado))}</p>${p.r ? `<p class="hz-re" role="status">${esc(p.r)}</p>` : p.w && !vivo(w) ? '' : `<button type="button" class="btn" data-sg>${esc(fala(c[3], dado))}</button>`}`);
  return `<section class="hz-pv"><h4>Previsão de ${G.year}</h4>${h.join('')}${s.o ? `<p class="hz-pl">${X.PLACAR[(s.z + s.o) % X.PLACAR.length || 0].replace('%c', s.c || 0).replace('%o', s.o)}</p>` : ''}</section>`;
};
const creusa = G => {
  const v = G.dst && G.dst.v; if (!v || G.year - v.y > 45) return ''; const s = st(G), i = meu(G), r = rng(s.z + 'mc' + G.year); let E = null; try { E = B.sys.destiny.evalV(G); } catch (e) { }
  const L = X.CREUSA.filter((t, n) => n !== 2 || (E && E.tot && E.hits > 0 && s.o > 1)); return `<p class="hz-mc">🔮 ${esc(fala(um(r, L), { w: X.S[i][8], h: E ? E.hits : 0, t: E ? E.tot : 0, c: s.c || 0, o: s.o || 0 }))}</p>`;
};
SG.view = () => {
  const G = B.G; if (!G || !G.me) return null; const s = st(G), i = meu(G), a = asc(G), S = X.S[i], g = nega[s.z] || (nega[s.z] = []), quem = quemSabe(G), L = gente(G), x = s.x, it = [];
  if (x && !x.r) it.push({ html: `<section class="hz-ct"><p><b>${esc(fala('Chegou um papel do cartório.'))}</b> Parece que você nasceu em outro dia.</p><button type="button" class="btn primary" data-ct>Ler o papel</button></section>` });
  it.push({ html: `<section class="hz-cab"><span class="hz-em">${simb(i, 92, N[i][0])}</span><div><h3>${esc(N[i][0])}</h3><p>${datas(i)}</p><p>Signo de ${X.COM[S[0]]}, regido ${pel(S[1])}</p></div></section>` });
  it.push({ html: `<section class="hz-as">${s.h ? `<span>${simb(a, 44)}</span><p><b>Ascendente em ${esc(N[a][0])}.</b> ${hora[s.z + '|' + G.year] ? esc(hora[s.z + '|' + G.year]) + ' ' : ''}${esc(a === i ? 'É o mesmo de fora e de dentro. Não tem para onde fugir.' : fala(S === X.S[a] ? '' : X.S[a][5]))}</p>` : `<p><b>Falta o ascendente</b>, que é quem atende a porta. Depende da hora em que você nasceu.</p><button type="button" class="btn" data-as>${quem ? `Perguntar para ${esc(comArt(quem))}` : 'Procurar a certidão'}</button>`}</section>` });
  it.push({ html: previsao(G) });
  it.push({ html: `<section class="hz-tr"><h4>Quem é de ${esc(N[i][0])}</h4><p class="hz-di">${X.TOQUE[(s.z + G.year) % X.TOQUE.length || 0]}</p>${S[7].map((t, k) => `<button type="button" data-tr="${k}" aria-pressed="${g.includes(k)}"${g.includes(k) ? ' class="nao"' : ''}>${esc(fala(t))}</button>`).join('')}<p class="hz-ne" role="status">${g.length ? esc(g.length === 5 ? `Você negou os cinco. Negar os cinco é o sexto traço de ${N[i][0]}.` : fala(S[6]) + (g.length > 2 ? ` É a ${['terceira', 'quarta'][g.length - 3]} vez.` : '')) : ''}</p></section>` });
  if (L.length) { it.push({ h: 'Combina com quem?' }); const T = L.length > 8 && !mais ? L.slice(0, 7) : L; T.forEach(p => it.push({ av: p, t: p.rel === 'pet' ? p.first : B.name(p), s: livre(`${B.relName(p)} · ${N[de(p)][0]}`), go: true, fn: () => UI().push(() => SG.viewPar(p.id)) })); if (T.length < L.length) it.push({ icon: '👥', t: 'Ver mais gente', s: `${L.length - T.length} pessoas e bichos`, fn: () => { mais = true; UI().refresh(); } }); }
  if (G.me.age >= 12) it.push({ html: `<button type="button" class="hz-mp" data-mp><span aria-hidden="true">${simb(i, 34)}${simb(a, 34)}</span><b>O mapa da sua vida</b><small>Três verdades sobre você, num cartão para guardar</small></button>` });
  const mc = creusa(G); if (mc) it.push({ html: mc });
  return { title: 'O seu signo', items: it, mount: el => {
    const G1 = B.G, de0 = f => { f(); salva(); UI().refresh(); };
    bt(el, '[data-as]', () => de0(() => SG.perguntaHora(G1))); bt(el, '[data-pv]', () => de0(() => SG.preve(G1))); bt(el, '[data-sg]', () => de0(() => SG.segue(G1))); bt(el, '[data-ct]', () => UI().push(SG.viewCert)); bt(el, '[data-mp]', () => { st(G1).h = 1; UI().push(SG.viewMapa); });
    bt(el, '[data-tr]', b => { const k = +b.dataset.tr, j = g.indexOf(k); if (j < 0) g.push(k); else g.splice(j, 1); UI().refresh(); });
  } };
};
SG.viewPar = id => {
  const G = B.G, p = B.npc(id); if (!p || !p.alive) return null; const c = conta(G, p), k = contou[p.id + G.year], pode = SG.podeContar(G, p), nm = B.first(p);
  return { title: `Você e ${comArt(p)}`, items: [{ html: `<section class="hz-pa"><div class="hz-du"><span>${simb(c.i, 76)}<b>${esc(N[c.i][0])}</b><small>Você</small></span><strong>${c.s}<i>%</i></strong><span>${simb(c.j, 76)}<b>${esc(N[c.j][0])}</b><small>${esc(nm)}</small></span></div><p class="hz-lu">${esc(c.l)}</p><p class="hz-fr">${esc(c.t)}</p>${c.f ? `<p class="hz-fa">${esc(c.f)}</p>` : ''}</section>${k ? `<p class="hz-re" role="status">${esc(k)}</p>` : pode ? `<div class="hz-bt"><button type="button" class="btn primary" data-co>Contar para ${esc(comArt(p))}</button></div>` : ''}` }], mount: el => bt(el, '[data-co]', () => { SG.conte(B.G, p); salva(); UI().refresh(); }) };
};
SG.viewCert = () => {
  const G = B.G, x = st(G).x; if (!x) return null; const s0 = N[x.s][0], s1 = N[x.t][0], b = G.me.birth || { d: 1, m: 1 }, v = () => ({ S: s0, T: s1, z: x.z, n: x.a }), R = SG.reacoes(G), sim = R.filter(r => r[2]).length, F = x.r ? X.CERTF[x.r - 1] : null;
  return { title: 'A certidão', items: [{ html: `<section class="hz-ce"><p>Consta neste livro que você nasceu em <s>${dia([b.d, b.m])}</s> <b>${dia(x.e)}</b>.</p><p>${esc(fala(X.CERT[x.i][1], v()))}</p><div class="hz-tk"><span>${simb(x.s, 56)}<s>${esc(s0)}</s></span><i aria-hidden="true">→</i><span>${simb(x.t, 56)}<b>${esc(s1)}</b></span></div></section>` },
    ...(R.length ? [{ h: 'A notícia se espalhou', r: sim > 1 ? `${sim} de ${R.length} já sabiam` : '' }] : []), ...R.map(([p, t]) => ({ html: `<div class="hz-rq"><span aria-hidden="true">${B.avatar(p)}</span><p>${esc(t)}</p></div>` })),
    { html: F ? `<p class="hz-re" role="status">${esc(fala(F[0], v()))} ${esc(F[1])}</p>` : `<div class="hz-bt"><button type="button" class="btn primary" data-n>Assumir ${esc(s1)}</button><button type="button" class="btn" data-v>Continuar ${esc(s0)}</button></div>` }], mount: el => { const f = k => { SG.assume(B.G, k); salva(); UI().refresh(); }; bt(el, '[data-n]', () => f(true)); bt(el, '[data-v]', () => f(false)); } };
};
SG.viewMapa = () => { const G = B.G; if (!G) return null; const M = SG.mapa(G); return { title: 'O mapa da vida', items: [{ html: `<div class="hz-mv">${mapaSvg(M)}</div><div class="hz-bt"><button type="button" class="btn primary" data-g>Guardar como imagem</button></div>` }], mount: el => {
  bt(el, '[data-g]', b => guarda(SG.mapa(G), G, b));
  if (DOM && document.fonts && document.fonts.load && !SG._f) Promise.all(['700 18px Fredoka', '700 13px Nunito', '800 13px Nunito'].map(x => document.fonts.load(x))).then(() => { SG._f = 1; const q = el.querySelector('.hz-mv'); if (q && q.isConnected) q.innerHTML = mapaSvg(SG.mapa(G)); }).catch(() => { });
} }; };
const mostra = v => { const u = UI(); (u.sheetOpen && !u.sheetOpen() ? u.open : u.push)(v); };
SG.abre = () => mostra(SG.view);

B.addMenu('me', { id: 'hz', order: 23, min: 5, prison: true, space: true, busca: 'signo signos zodiaco horoscopo ascendente mapa astral previsao do ano combinacao almanaque', item: G => ({ icon: G.me.sign[1], t: 'O seu signo', s: G.hz && G.hz.x && !G.hz.x.r ? 'Chegou um papel sobre o seu nascimento' : livre(`${G.me.sign[0]}${SG.prevista(G) ? '' : ' · previsão nova'}`), go: true, fn: () => UI().push(SG.view) }) }); // push: é por aqui que a linha do diário abre a tela (DE.abre)
if (B.sys.descoberta && B.sys.descoberta.add) {
  const sg = G => G.me.sign[0], ic = G => G.me.sign[1] + ' ', quem = (R, f) => { const L = B.npcs(R).filter(p => !p.away && p.age >= 12 && p.bond >= 25); return L.length ? f(B.pick(L)) : ''; };
  B.sys.descoberta.add({ id: 'hz', de: ['me', 'hz'], tela: /^O seu signo$/, ja: G => !!(G.hz && G.hz.n), ok: G => (G.me.age < 12 ? 0 : G.me.age < 36 && B.partner() ? 3 : 2), t: [
    G => quem(['conjuge', 'noivo', 'namorado'], p => `${ic(G)}${B.first(p)} perguntou o seu signo. Você disse “${sg(G)}”. ${B.first(p)} disse “ah”, e foi um “ah” comprido.`),
    G => quem(['tio', 'avo', 'mae', 'sogro', 'cunhado'], p => `${ic(G)}No almoço, alguém deixou cair um copo e ${curto(p)} olhou direto para você: “${sg(G)}, né?”`),
    G => quem(['amigo', 'melhoramigo', 'irmao', 'primo'], p => `${ic(G)}${B.first(p)} leu em voz alta o que o almanaque da farmácia fala de ${sg(G)}. Todo mundo riu e olhou para você. Você disse que não acredita nisso e pediu para ler de novo.`),
    G => `${ic(G)}Na sala de espera, uma senhora perguntou o seu signo, ouviu “${sg(G)}” e segurou a bolsa com a outra mão.`,
    G => `${ic(G)}O almanaque preso na geladeira abriu sozinho na página de ${sg(G)}. Tinha uma frase sublinhada. A caneta era sua.`] });
  B.sys.descoberta.add({ id: 'hz2', de: ['me', 'hz'], tela: /^A certidão$/, ja: () => false, ok: () => 0, t: [] }); // a linha do cartório também se toca; nunca sai por conta própria
}
// ---------- despedida: só para quem abriu o almanaque em vida ----------
if (B.DEATH) B.DEATH.push({ id: 'hz', order: 27.5, sub: () => 'o seu signo', html: G => { try { if (!G.hz || !G.hz.z || G.me.age < 12 || !(G.hz.n || G.hz.h)) return ''; const i = meu(G); return `<button type="button" class="hz-mp fim" id="hzMapa"><span aria-hidden="true">${simb(i, 34)}</span><b>O mapa da vida</b><small>${esc(fala(X.S[i][2], {}, null, G))} até o fim. Três verdades, num cartão para guardar</small></button>`; } catch (e) { console.error('hz fim', e); return ''; } }, mount: el => { const b = el.querySelector('#hzMapa'); if (b) b.onclick = () => { B.sfx('tap'); mostra(SG.viewMapa); }; } });
if (B.css) B.css(`
.hz-sv{display:block;flex:none}.hz-cab,.hz-pa,.hz-ce{background:${PAPEL};color:${TINTA};border:2.5px solid ${TINTA};border-radius:16px;box-shadow:inset 0 0 0 3px ${PAPEL},inset 0 0 0 4px ${TINTA}55}
.hz-cab{display:flex;align-items:center;gap:14px;padding:14px;margin:2px 0 10px}.hz-em{flex:none}.hz-cab div{min-width:0}.hz-cab h3{margin:0 0 3px;font:700 25px/1.1 var(--f-t);text-wrap:balance}.hz-cab p{margin:0;font-size:15px;line-height:1.35;font-weight:700}
.hz-as{display:flex;align-items:center;gap:12px;margin:0 2px 12px;font-size:15.5px;line-height:1.4}.hz-as p{margin:0;flex:1}.hz-as span{background:${PAPEL};border-radius:12px;padding:4px}.hz-as .btn{flex:none;max-width:46%;font-size:15.5px;line-height:1.15;padding:10px 12px}@media(max-width:374px){[data-texto="2"] .hz-as{flex-wrap:wrap}[data-texto="2"] .hz-as p:first-child{flex:1 1 100%}[data-texto="2"] .hz-as p:first-child~.btn{max-width:none;width:100%}}
.hz-pv,.hz-tr,.hz-ct{background:var(--card);border:1.5px solid var(--line);border-radius:16px;padding:12px 14px;margin:0 0 12px}.hz-pv h4,.hz-tr h4{margin:0 0 4px;font:700 17px var(--f-t)}.hz-pv>.btn,.hz-ct .btn{width:100%;margin-top:6px}
.hz-pr{font:600 20px/1.3 var(--f-t);margin:4px 0 10px;text-wrap:pretty}.hz-pr{font-kerning:none}.hz-co{margin:12px 0 2px;font-size:16px}.hz-pv dl{display:grid;gap:3px;margin:12px 0 0;font-size:14.5px}.hz-pv dl div{display:flex;gap:8px}.hz-pv dt{flex:0 0 4.6em;color:var(--tx2);font-weight:700}.hz-pv dd{margin:0;font-weight:700}
.hz-ant{margin:12px 0 0;padding-top:10px;border-top:1.5px dashed var(--line);font-size:15px;line-height:1.4}.hz-pv h4+.hz-ant{border:0;padding:0;margin:0 0 4px}.hz-ant i{font-style:normal;font-weight:800}.hz-pl{margin:8px 0 0;font-size:14px;color:var(--tx2);font-weight:700}
.hz-re{margin:8px 0 4px;padding:10px 12px;border-radius:12px;background:color-mix(in srgb,var(--sun) 20%,transparent);font-size:16px;line-height:1.4;font-weight:700}
.hz-ct p{margin:0}.hz-ct{border:2px dashed var(--sun-d)}.hz-di{margin:0 0 6px;font-size:14px;color:var(--tx2);font-weight:700}
.hz-tr button{display:block;width:100%;min-height:44px;text-align:left;padding:9px 10px 9px 30px;position:relative;font:700 15.5px/1.35 var(--f-b);color:var(--tx);background:none;border:0;border-top:1px solid var(--line)}.hz-tr button::before{content:'✓';position:absolute;left:8px;top:9px;color:#2ec27e;font-weight:900}.hz-tr button.nao{color:var(--tx2);text-decoration:line-through}.hz-tr button.nao::before{content:'✗';color:#e0533f}.hz-tr button:focus-visible{outline:3px solid var(--tom);outline-offset:-3px;border-radius:8px}
.hz-ne{margin:8px 0 0;font-weight:800;font-size:15.5px}.hz-ne:empty{display:none}.hz-cab h3,.hz-tr h4,.hz-fr,.hz-du b{word-spacing:.12em}
.hz-pa{padding:16px 12px;text-align:center;margin:2px 0 12px}.hz-du{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:4px}.hz-du span{display:flex;flex-direction:column;align-items:center;min-width:0}.hz-du b{font:700 15.5px/1.15 var(--f-t);margin-top:6px;text-wrap:balance}.hz-du small{font-size:14px;font-weight:700;overflow-wrap:anywhere}.hz-du strong{font:700 46px/1 var(--f-t);color:#b3402f}.hz-du strong i{font-style:normal;font-size:24px}
.hz-lu{margin:12px 0 0;font-size:14px;font-weight:800;color:#6b5a2e}.hz-fr{font:600 19px/1.3 var(--f-t);margin:4px 0 0;text-wrap:pretty}.hz-fr{font-kerning:none}.hz-fa{margin:12px 6px 0;padding-top:12px;border-top:1.5px dashed ${TINTA}66;font-size:16.5px;line-height:1.4;font-weight:700;text-wrap:pretty}
.hz-bt{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:6px 0 10px}.hz-bt .btn{flex:1 1 150px;max-width:340px}
.hz-ce{padding:16px;margin:2px 0 12px;font-size:16px;line-height:1.45}.hz-ce>p{margin:0 0 10px}.hz-tk{display:flex;align-items:center;justify-content:center;gap:16px}.hz-tk span{display:flex;flex-direction:column;align-items:center;gap:4px;font:700 15px var(--f-t);text-align:center;max-width:120px}.hz-tk i{font:700 26px var(--f-t)}
.hz-rq{display:flex;align-items:center;gap:10px;margin:0 2px 9px}.hz-rq>span{flex:none;width:44px;height:44px;border-radius:50%;overflow:hidden}.hz-rq>span svg{width:100%;height:100%;display:block}.hz-rq p{margin:0;font-size:15.5px;line-height:1.35}
.hz-mp{display:grid;grid-template-columns:auto 1fr;column-gap:12px;align-items:center;width:100%;margin:12px 0;padding:12px;border:2.5px solid ${TINTA};border-radius:16px;background:${PAPEL};color:${TINTA};text-align:left;font:inherit}.hz-mp span{grid-row:1/3;display:flex;gap:2px}.hz-mp b{font:700 17px/1.2 var(--f-t)}.hz-mp small{font-size:14px;font-weight:700;line-height:1.3}.hz-mp:active{transform:scale(.985)}.hz-mp:focus-visible{outline:3px solid var(--tom);outline-offset:2px}.hz-mp.fim{max-width:420px;margin:6px auto 12px}
.hz-mc{margin:4px 6px 12px;font-size:15px;line-height:1.4;font-weight:700;color:var(--tx2)}.hz-mv{max-width:440px;margin:2px auto 12px;border-radius:12px;overflow:hidden;box-shadow:0 3px 14px #0004}.hz-mv svg{display:block;width:100%;height:auto}
`);
})();
