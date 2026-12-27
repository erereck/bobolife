/* BoboLife — Vida em roda: uma vida só, um celular que passa de mão em mão, de 2 a 6 pessoas. Frases em js/sys/roda_txt.js.
   CARREGAR DEPOIS de cenas_liga.js, exterior.js e desafio_tela.js (embrulha UI.modal por fora de todos), antes de ese.js.

   Sem a roda ligada nada acontece aqui: nenhum gancho passa da primeira linha. Com ela, o sorteio de quem joga é próprio (R.z), então a vida sai igual com ou sem roda.
   Prefixo G.rd já era do feed (js/sys/feed.js); por isso aqui é G.roda, B.meta.roda e .rda- no css.

   G.roda = { s semente, z sorteio, nv vidas desta turma, t: [pessoa], f fila da vez, d quem está com o celular (+1 ano e menus), de/ate idades,
     c escolhas até agora, ur/uc última regra e último comentário, ct quantas vezes cada tipo de frase saiu, e: [escolha guardada], k: [casamento], na { id: quem apresentou },
     p placares já dados, dv: [[quem, prenda, idade]], tp: [segundos, quem, título, escolha], off? }
   pessoa = { n nome, b bichinho, x? saiu, u última vez, r acertos (+) ou erros (-) seguidos, l [nota, texto] da última,
     vp vn só a soma boa e só a ruim, q escolhas, qn com três opções ou mais, pr na primeira, ul na última, a anos de +1, v nota, hp hn sp sn kp kn (felicidade, saúde e karma, para cima e para baixo), g l (dinheiro de hoje que saiu e entrou), am amigos, mx [maior gasto, idade, escolha] }
   escolha = { w: [quem], a idade, t título, c opção, r resultado, h s k, d dinheiro de hoje, v nota, m? pelo menu, b? o próprio jogo chamou de bom (1) ou ruim (-1), y? cena triste (não vira piada), x? 'preso' | 'morte' } */
'use strict';
(function () {
const B = window.B; if (!B || !B.sys || !B.sys.roda || !B.sys.roda.X) return;
const RD = B.sys.roda, X = RD.X, UI = () => B.ui, esc = s => B.esc(String(s == null ? '' : s)), el = id => (typeof document !== 'undefined' ? document.getElementById(id) : null);
const LET = 12, COR = ['#ffa869', '#86d982', '#cbaaff', '#ffd54a', '#86caff', '#ffa6ca'], BI = ['🦊', '🐸', '🐙', '🐝', '🐳', '🦩', '🦉', '🐢', '🐧', '🦀', '🐨', '🦖'], LINK = 'https://erereck.github.io/bobolife/';
const quieto = () => !!((B.sys.ese && B.sys.ese.mudo) || (B.sys.modos && B.sys.modos.vivendo));
const de = G => (G && G.roda && !G.roda.off && Array.isArray(G.roda.t) ? G.roda : null);
const junta = L => (L.length > 1 ? L.slice(0, -1).join(', ') + ' e ' + L[L.length - 1] : L[0] || ''), cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const limpa = s => Array.from(B.digitado(s, 60).replace(/[<>\u0000-\u001f\u200b-\u200f\u2028-\u202f\ufeff]/g, '').replace(/\s+/g, ' ').trim()).slice(0, LET).join('').trim();
const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.codePointAt(0), 16777619); return (h ^ h >>> 13) >>> 0; };
const sorte = R => { R.z = (R.z + 0x6D2B79F5) | 0; let t = Math.imul(R.z ^ R.z >>> 15, 1 | R.z); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const ativos = R => R.t.map((p, i) => i).filter(i => !R.t[i].x), nomes = R => ativos(R).map(i => R.t[i].n);
// cada tipo de frase anda uma casa por vez, e cada vida da mesma turma começa em outra
const roda = (R, k, L) => { R.ct = R.ct || {}; const n = R.ct[k] = (R.ct[k] || 0) + 1; return L[(hash(k) + R.nv + n) % L.length]; };
const fixa = (R, k, L) => L[(hash(k) + R.nv) % L.length]; // sempre a mesma na mesma vida
const grana = v => (!/R\$/.test(B.fmt(5)) ? B.fmt(Math.abs(v) * ((B.G && B.G.cpi) || 1)) : B.sys.desafio && B.sys.desafio.grana ? B.sys.desafio.grana(Math.abs(v)) : 'R$ ' + Math.round(Math.abs(v))).replace(/ mi$/, Math.abs(v) < 1.95e6 ? ' milhão' : ' milhões').replace(/ bi$/, Math.abs(v) < 1.95e9 ? ' bilhão' : ' bilhões').replace(/ tri$/, ' trilhões').replace('R$ ', 'R$\u00a0');
const NUM = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez'], num = n => NUM[n] || String(n), pl = (n, a, b) => `${n} ${n === 1 ? a : b}`;
const quando = a => (a < 1 ? 'antes de completar um ano' : a === 1 ? 'com 1 ano' : 'aos ' + a), segs = s => (s < 60 ? pl(Math.round(s), 'segundo', 'segundos') : s < 120 ? 'mais de um minuto' : `mais de ${num(Math.floor(s / 60))} minutos`);

// ======================================================================
// A TURMA
// ======================================================================
// o rascunho: o que está escrito na tela Nova vida (ou na folha), antes de alguém nascer
const ras = RD.ras = { on: false, L: [] };
const daMeta = () => { const m = B.meta && B.meta.roda, L = m && Array.isArray(m.t) ? m.t.slice(0, 6).map((n, i) => ({ n: limpa(n), b: (m.b || [])[i] | 0 })).filter(p => p.n) : []; while (L.length < 2) L.push({ n: '', b: livre(L) }); return L; };
const livre = L => { for (let i = 0; i < BI.length; i++) if (!L.some(p => (p.b | 0) === i)) return i; return 0; };
const prontos = L => { const R = [], ja = new Set(); L.forEach((p, i) => { let n = limpa(p.n) || X.LUGAR[i], k = 2; const n0 = n; while (ja.has(n.toLowerCase())) n = Array.from(n0).slice(0, LET - 2).join('') + ' ' + k++; ja.add(n.toLowerCase()); R.push({ n, b: p.b | 0 }); }); return R.slice(0, 6); };
RD.comeca = (G, L) => {
  L = prontos(L); if (!G || !G.me || L.length < 2) return null;
  const m = (B.meta && B.meta.roda) || {}, s = hash([G.me.first, G.me.last, G.birthYear, G.me.birth && G.me.birth.d, G.gen].concat(L.map(p => p.n)).join('|'));
  const R = G.roda = { s, z: s | 0, nv: m.n || s % 60, t: L, f: [], c: 0, i0: G.me.age, e: [], k: [], p: 0, dv: [] };
  const f = ativos(R); while (f.length) R.f.push(f.splice(Math.floor(sorte(R) * f.length), 1)[0]);
  passa(G, R); foto0(G);
  if (B.meta && !(B.sys.ese && B.sys.ese.mudo)) { B.meta.roda = { t: L.map(p => p.n), b: L.map(p => p.b), n: R.nv + 1 }; if (B.saveMeta) B.saveMeta(); }
  return R;
};
// o celular (o +1 ano e os menus) fica alguns anos com cada um: vai para quem envelheceu menos a pessoa até agora
const passa = (G, R) => {
  const L = ativos(R).filter(i => i !== R.d), a = i => R.t[i].a || 0, mn = Math.min(...L.map(a)), P = L.filter(i => a(i) === mn), n = L.length + 1;
  R.d = P.length ? P[Math.floor(sorte(R) * P.length)] : ativos(R)[0]; R.de = G.me.age; R.ate = G.me.age + (n < 3 ? 5 : n < 4 ? 4 : 3);
};
// vida pronta: a pessoa nasce, o passado corre sozinho, e a roda só começa quando a tela aparece
RD.acorda = (G, R) => { if (!R.c && G.me.age > R.ate && !quieto()) { R.i0 = G.me.age; passa(G, R); foto0(G); } };
const fila = R => { const A = ativos(R); R.f = R.f.filter(i => A.includes(i)); for (const i of A) if (!R.f.includes(i)) R.f.unshift(i); return R.f; };

// ======================================================================
// DE QUEM É A VEZ
// ======================================================================
const opc = d => (d.choices || []).filter(c => { try { return c && (!c.cond || c.cond()); } catch (e) { return false; } });
const so = t => String(t || '').replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim();
const poe = (t, z) => String(t).replace(/([Aa])os \{a\}/g, (m, c) => (c === 'A' ? cap(quando(z.a)) : quando(z.a))).replace(/\{(\w)\}/g, (m, k) => (z[k] == null ? m : z[k]));
const vez = (G, R, def) => {
  const f = fila(R), n = f.length; let i = 0;
  // três ou mais: sorteia entre quem espera há mais tempo, e ninguém fica mais que uma volta e pouco sem jogar. Dois: um e outro, e de vez em quando o mesmo de novo
  if (n === 2) { if (!R.rp && R.c > 1 && sorte(R) < 0.12) i = 1; R.rp = i; } else if (n > 2 && R.c - (R.t[f[0]].u || 0) < n) i = Math.floor(sorte(R) * (n < 5 ? 2 : 3));
  if (n > 2 && i && (R.t[f[i]].q || 0) > (R.t[f[0]].q || 0)) i = 0; // quem espera na frente e escolheu menos não é passado para trás
  const eu = f.splice(i, 1)[0], q = { w: [eu], k: '', l: '' }; f.push(eu); R.c++; R.t[eu].u = R.c;
  const z = { A: R.t[eu].n, P: G.me.first }, curto = so(def.html || def.text).length < 300 && opc(def).length < 5;
  if (n > 1 && curto && R.c > 3 && R.c - (R.ur || 0) >= 7 && sorte(R) < 0.22) {
    const L = X.REGRA.map((r, j) => j).filter(j => X.REGRA[j].k !== 'todos' || n > 2), j = L[(R.nv + (R.ct && R.ct.regra || 0)) % L.length], r = X.REGRA[j], ou = f[0]; roda(R, 'regra', L); R.ur = R.uc = R.c; q.k = r.k;
    if (r.k === 'duo') { f.push(f.shift()); R.t[ou].u = R.c; q.w = [eu, ou]; } else if (r.k === 'todos') { q.w = f.slice(); q.to = 1; }
    if (r.k === 'louca') { const D = X.PRENDA.map((p, y) => y), y = roda(R, 'prenda', D); q.y = y; z.d = X.PRENDA[y][0]; }
    z.B = R.t[ou].n; q.l = poe(roda(R, 'r' + j, r.t), z);
  } else if (R.c - (R.uc || 0) >= 4 && sorte(R) < 0.34) { const t = comenta(G, R, eu, z); if (t) { q.l = t; R.uc = R.c; } }
  return q;
};
const comenta = (G, R, i, z) => {
  const p = R.t[i], L = [], put = (k, x) => L.push([k, x]);
  if (!p.q) put('estreia'); else if (p.r <= -2) put('erros', { n: num(-p.r) }); else if (p.r >= 5 && !p.ac) put('acertos', { n: num(p.r) }); else if (p.l && p.l[0] <= -6 && p.l[1]) put('caro', { x: p.l[1] }); else if (p.l && p.l[0] >= 8 && p.l[1]) put('bom', { x: p.l[1] });
  if (G.me.hea < 30 && G.me.age < 80) put('saude', { x: G.me.hea + '%' }); if (G.me.age > 19 && !G.prison && G.money >= 0 && G.money < B.price(300)) put('pobre', { x: B.fmt(G.money) });
  if (!L.length) return ''; const [k, x] = L[Math.floor(sorte(R) * L.length)]; if (k === 'acertos') p.ac = 1; return cap(poe(roda(R, k, X.COM[k]), Object.assign(z, x)));
};
const quem = (R, q) => (q.to ? 'todo mundo' : junta(q.w.map(i => R.t[i].n)));

// ======================================================================
// O QUE MUDOU, E POR CONTA DE QUEM
// ======================================================================
const foto = G => {
  const f = { G, h: G.me.hap, s: G.me.hea, k: G.karma || 0, c: G.cpi || 1, m: 0, a: 0, fi: 0, par: 0, na: 0, pr: !!G.prison, x: !!G.dead };
  try { f.m = B.netWorth(G); } catch (e) { f.m = G.money || 0; }
  for (const p of G.npcs) if (p.alive) { if (p.rel === 'amigo' || p.rel === 'melhoramigo') f.a++; else if (p.rel === 'filho') f.fi++; else if (p.rel === 'conjuge') f.par = p.id; else if (p.rel === 'namorado' || p.rel === 'noivo') f.na = p.id; }
  return f;
};
const dif = (a, b) => ({ h: b.h - a.h, s: b.s - a.s, k: b.k - a.k, d: Math.round((b.m - a.m) / (b.c || 1)), m0: Math.abs(a.m / (a.c || 1)), a: b.a - a.a, fi: b.fi - a.fi, par: b.par && b.par !== a.par ? b.par : 0, sai: a.par && b.par !== a.par ? a.par : 0, na: b.na && b.na !== a.na ? b.na : 0, pr: b.pr && !a.pr, x: b.x && !a.x });
const nota = d => Math.round(d.h + d.s * 1.3 + d.k * 0.5 + d.a * 4 + Math.max(0, d.fi) * 8 + (d.par ? 10 : 0) + Math.sign(d.d) * 30 * Math.sqrt(Math.min(1, Math.abs(d.d) / (d.m0 + 5000))) - (d.pr ? 40 : 0) - (d.x ? 90 : 0));
const aspas = t => String(t || '').replace(/“/g, '‘').replace(/”/g, '’').replace(/"([^"]*)"/g, '‘$1’').replace(/"/g, '’'); // dentro de outras aspas
const nada = d => !(d.h || d.s || d.k || d.d || d.a || d.fi || d.par || d.sai || d.na || d.pr || d.x);
const lista = (d, sinal) => { const L = [], p = (v, t) => { if (v * sinal > 0 && (Math.abs(v) > 2 || (t !== carma && !L.length))) L.push(t(Math.abs(v))); }, carma = v => v + ' de karma'; p(d.h, v => v + ' de felicidade'); p(d.s, v => v + ' de saúde'); if (Math.abs(d.d) >= 20) p(d.d, grana); p(d.k, carma); return L; };
let marco = null; const foto0 = G => { marco = foto(G); }; // como estava a vida quando a última conta fechou
const casa = (G, R, d, w) => { // casamento, separação e quem apresentou
  const a = G.me.age, n = id => (G.npcs.find(p => p.id === id) || {});
  if (d.sai) { const c = R.k.find(c => c.i === d.sai && c.f == null); if (c) { c.f = a; if (n(d.sai).alive === false) c.lu = 1; } }
  if (d.na && w) R.na = { i: d.na, w: w[0] };
  if (d.par) { R.k.push({ i: d.par, n: n(d.par).first || 'alguém', a, w: w ? w.slice() : null, d: R.d, na: R.na && R.na.i === d.par ? R.na.w : undefined }); if (R.k.length > 6) R.k.shift(); }
};
const soma = (G, R, w, d, c) => { const v = nota(d), ad = (p, k, x) => { if (x) p[k] = Math.round((p[k] || 0) + x); }; for (const i of w) { const p = R.t[i]; ad(p, 'v', v); ad(p, v > 0 ? 'vp' : 'vn', v); ad(p, d.h > 0 ? 'hp' : 'hn', d.h); ad(p, d.s > 0 ? 'sp' : 'sn', d.s); ad(p, d.k > 0 ? 'kp' : 'kn', d.k); ad(p, d.d > 0 ? 'l' : 'g', Math.abs(d.d)); if (d.a > 0) ad(p, 'am', d.a); if (d.d < -200 && !(p.mx && p.mx[0] <= d.d)) p.mx = [d.d, G.me.age, c || '']; } casa(G, R, d, w); return v; };
// o que mudou sem popup e sem ação com resultado (folha de casamento, loja, banco): é de quem está com o celular
const resto = (G, R) => { const agora = foto(G); if (marco && marco.G === G) { const d = dif(marco, agora); if (!nada(d)) soma(G, R, [R.d], d); } marco = agora; };
const TRISTE = /morr(e|i|a)|morte|falec|vel[óo]rio|enterro|funeral|luto\b|c[âa]ncer|aborto|suic|depress|abus|viol[êe]n|\bUTI\b|\bcoma\b|estupr|tumor|internad|acidente|perdeu o beb/i;
const corta = (t, n) => { t = so(t).replace(/\s*\([^)]*R\$[^)]*\)/g, '').replace(/^[\p{Extended_Pictographic}\uFE0F\u200D ]+/u, ''); if (t.length <= n) return t; const s = t.slice(0, n), f = Math.max(s.lastIndexOf('. '), s.lastIndexOf('! '), s.lastIndexOf('? ')); return f > n * 0.4 ? s.slice(0, f + 1) : s.slice(0, s.lastIndexOf(' ')).replace(/[,;:]$/, '') + '…'; };
const guarda = (R, r) => {
  R.e.push(r); if (R.e.length <= 18) return;
  const V = R.e.slice().sort((a, b) => a.v - b.v), D = R.e.slice().sort((a, b) => a.d - b.d), fica = new Set(V.slice(0, 5).concat(V.slice(-5), D.slice(0, 2), V.filter(e => e.x))); R.e = R.e.filter(e => fica.has(e));
};
const anota = (G, R, q, t, d, v, m) => {
  const e = { w: q.w.slice(), a: G.me.age, c: aspas(corta(q.c, 64)), v }; if (t) e.t = aspas(corta(t, 60)); if (q.r) e.r = aspas(corta(q.r, 190)); if (q.to) e.to = 1; if (m) e.m = 1; if (/good/.test(q.cor)) e.b = 1; else if (/bad/.test(q.cor)) e.b = -1;
  for (const k of ['h', 's', 'k', 'd']) e[k] = d[k] || 0; if (d.x) e.x = 'morte'; else if (d.pr) e.x = 'preso'; if (TRISTE.test([t, q.c, q.r].join(' '))) e.y = 1;
  if (Math.abs(v) > 2 || e.x) guarda(R, e);
};

// ---------- a escolha do popup ----------
const FILA = new WeakSet(); // popups da vida que não são evento de lista (os de sistema); confirmar, digitar e resultado de menu não gastam a vez de ninguém
let atual = null;
const agora = () => (typeof performance !== 'undefined' ? performance.now() : 0);
RD.embrulha = modal0 => function (def) {
  const G = B.G, R = de(G);
  if (!R || quieto() || !def || G.dead || !(def.ev || FILA.has(def)) || def.input || opc(def).length < 2 || !def.choices.some(c => c && c.fx)) return modal0.apply(this, arguments);
  resto(G, R); const antes = marco, q = vez(G, R, def), t0 = agora(), foi = (i, c) => { if (q.c != null) return; q.i = i; q.c = c.t; q.s = (agora() - t0) / 1000; };
  const veste = (L, dentro) => (L || []).map((c, i) => (!c || !c.fx ? c : Object.assign({}, c, { fx() {
    if (!dentro) foi(i, c); q.em = 1; // em: a resposta ainda está em andamento (dar nome, confirmar)
    const z = r => { q.em = 0; const o = typeof r === 'string' ? { t: r } : r; if (o && typeof o.t === 'string') q.r = o.t; if (B.G === G) { q.v = nota(dif(antes, foto(G))); q.dead = !!G.dead; q.cor = (o && o.c) || ''; } q.foi = 1; return o && o.next ? Object.assign({}, o, { next: Object.assign({}, o.next, { _rda: q, choices: veste(o.next.choices, 1) }) }) : r; };
    let r; try { r = c.fx.apply(this, arguments); } catch (e) { q.em = 0; throw e; } return r && r.then ? r.then(z, e => { q.em = 0; throw e; }) : z(r);
  } })));
  const p = modal0.apply(this, [Object.assign({}, def, { _rda: q, choices: veste(def.choices) })].concat([].slice.call(arguments, 1)));
  return Promise.resolve(p).then(i => { try { if (q.c == null && def.choices[i]) foi(i, def.choices[i]); if (B.G === G && q.c != null) fecha(G, R, q, def, antes); } catch (e) { console.error('roda', e); } return i; });
};
const fecha = (G, R, q, def, antes) => {
  const d = dif(antes, foto(G)); if (/^A situação mudou e essa opção/.test(q.r || '')) { foto0(G); return; }
  const v = soma(G, R, q.w, d, corta(q.c, 60)), n = opc(def).length, bom = v >= 3, mau = v <= -3, x = lista(d, v < 0 ? -1 : 1)[0] || '';
  for (const i of q.w) { const p = R.t[i]; p.q = (p.q || 0) + 1; if (n > 2 && !q.to) { p.qn = (p.qn || 0) + 1; if (!q.i) p.pr = (p.pr || 0) + 1; if (q.i === n - 1) p.ul = (p.ul || 0) + 1; } p.r = bom ? Math.max(0, p.r || 0) + 1 : mau ? Math.min(0, p.r || 0) - 1 : p.r || 0; p.l = [v, x]; }
  if (q.s >= 12 && q.s < 300 && !q.k && !(R.tp && R.tp[0] >= q.s) && !TRISTE.test(def.title + ' ' + def.text)) R.tp = [Math.round(q.s), q.w[0], aspas(corta(def.title || def.text, 60)), aspas(corta(q.c, 60))];
  if (q.y != null && mau && R.dv.length < 6) R.dv.push([q.w[0], q.y, G.me.age]);
  anota(G, R, q, def.title, d, v); foto0(G);
};

// ======================================================================
// OS ANOS
// ======================================================================
const ALVO = [18, 40, 62];
B.on('newLife', (G, legado, old) => {
  if (!G || (B.sys.ese && B.sys.ese.mudo)) return;
  if (legado) { const o = old && de(old); if (o && ativos(o).length > 1) RD.comeca(G, ativos(o).map(i => ({ n: o.t[i].n, b: o.t[i].b }))); return; }
  if (ras.on) { RD.comeca(G, ras.L); ras.on = false; }
}, 990);
B.on('year', G => { const R = de(G); if (!R || quieto()) return; G.me.age--; try { resto(G, R); } finally { G.me.age++; } R.um = R.d; const p = R.t[R.d]; p.a = (p.a || 0) + 1; }, -1e6);
const fimDoAno = G => {
  const R = de(G); if (!R || quieto()) return;
  const f = foto(G); if (marco && marco.G === G) { const d = dif(marco, f); if (d.par || d.sai || d.na) casa(G, R, d, null); } marco = f;
  for (const d of G._queue || []) FILA.add(d);
  if (G.dead) return;
  if (G.me.age >= R.ate || R.t[R.d].x) passa(G, R);
  while (R.p < 3 && ALVO[R.p] + 4 < R.i0) R.p++;
  const al = ALVO[R.p] + (R.s >> 5) % 4; if (R.p < 3 && G.me.age >= al && R.c >= 5) { const k = 'abc'[R.p++]; linha(G, R, k); }
};
B.on('afterYear', fimDoAno, 1e6);
if (B.popup) { const pop0 = B.popup; B.popup = function () { const r = pop0.apply(this, arguments), G = B.G; if (de(G) && !quieto() && G._queue && G._queue.length) FILA.add(G._queue[G._queue.length - 1]); return r; }; }
// a linha do diário não diz nome nenhum: quem quiser saber toca (e o nome digitado não vai para lugar nenhum junto com o diário)
const linha = (G, R, k) => { const t = poe(roda(R, 'linha' + k, X.LINHA[k]), { i: G.me.age, n: R.c, P: G.me.first }); B.log(t); const b = G.log[G.log.length - 1], it = b && (b.items.find(x => x.t === t) || b.items[b.items.length - 1]); if (it) // o narrador pode mudar o texto
     { it.k = 'rda'; it.rda = k; } };

// ======================================================================
// AS CONTAS DO FIM
// ======================================================================
const Frase = (t, z) => { const s = poe(t, z).replace(/ilhão foram/g, 'ilhão foi').replace(/ilhão mudaram/g, 'ilhão mudou'); return cap(s).replace(/([.!?]”?) ([a-zà-ú])/g, (m, a, b) => a + ' ' + b.toUpperCase()); };
const pesa = (e, s) => (e.h * s > 0 || e.s * s > 0 ? 0 : 1); // só dinheiro ou karma: conta depois do que mexeu com a pessoa
// quem mais tirou e quem mais deu
const reus = R => { const J = R.t.map((p, j) => j).filter(j => R.t[j].v != null), ru = J.slice().sort((a, b) => (R.t[a].vn || 0) - (R.t[b].vn || 0))[0]; return [ru, J.filter(j => j !== ru).sort((a, b) => (R.t[b].vp || 0) - (R.t[a].vp || 0))[0]]; };
// um cargo por pessoa, do mais merecido para o menos
RD.fichas = (G, R) => {
  const T = R.t, L = T.map((p, i) => i).filter(i => !T[i].x || T[i].q), tot = Math.max(1, L.reduce((s, i) => s + (T[i].a || 0), 0)), C = [
    ['estrago', p => -(p.hn || 0) / 25, p => -(p.hn || 0)], ['osso', p => -(p.sn || 0) / 18, p => -(p.sn || 0)], ['gasto', p => (p.g || 0) / 6000, p => grana(p.g)], ['encrenca', p => -(p.kn || 0) / 8, p => -(p.kn || 0)], ['santo', p => (p.kp || 0) / 9, p => p.kp],
    ['gente', p => (p.am || 0) / 2, p => pl(p.am, 'amigo novo', 'amigos novos')], ['alegria', p => (p.hp || 0) / 30, p => p.hp], ['saude', p => (p.sp || 0) / 12, p => p.sp], ['cofre', p => (p.l || 0) / 9000, p => grana(p.l)],
    ['primeira', p => ((p.qn || 0) >= 6 && p.pr / p.qn >= 0.55 ? 2.2 * p.pr / p.qn : 0), p => `${p.pr} de ${p.qn}`], ['lento', (p, i) => (R.tp && R.tp[1] === i ? R.tp[0] / 25 : 0), () => segs(R.tp[0])], ['volante', p => (p.a || 0) / tot * L.length * 0.9 * ((p.a || 0) > 5 ? 1 : 0), p => pl(p.a, 'ano', 'anos')]];
  const [ru, sa] = reus(R), RUIM = /^(estrago|osso|gasto|encrenca)$/, P = []; for (const i of L) for (const c of C) { const v = c[1](T[i], i), l = L.every(j => j === i || c[1](T[j], j) < v); if (v >= (l ? 0.5 : 1)) P.push([Math.min(v, 6) + (l ? 6 : 0) + (i === ru ? (RUIM.test(c[0]) ? 8 : -4) : i === sa ? (RUIM.test(c[0]) ? -9 : 4) : 0), i, c]); }
  P.sort((a, b) => b[0] - a[0] || a[1] - b[1]); const dei = {}, foi = new Set(); for (const [, i, c] of P) if (!dei[i] && !foi.has(c[0])) { dei[i] = c; foi.add(c[0]); }
  let calmo = R.nv % 4; return L.map(i => { const p = T[i], c = dei[i], k = c ? c[0] : (p.q || 0) > 2 ? 'raro' + ['', 2, 3, 4][calmo++ % 4] : 'novo', V = X.CARGO[k]; return { i, n: p.n, b: p.b, cargo: V[0], v: p.v || 0, q: p.q || 0, t: Frase(fixa(R, k + i, V[1]), { x: c ? c[2](p) : '', P: G.me.first, q: pl(p.q || 0, 'escolha', 'escolhas') }) }; });
};
// os blocos da despedida: { ic, h, w: [quem], n?: quem por extenso, x: texto, m: linha da mensagem }
RD.cedo = G => ((G.dead && G.dead.age) || G.me.age) < 18;
RD.culpa = G => {
  const R = G.roda, T = R.t, me = G.me, i = (G.dead && G.dead.age) || me.age, z0 = { P: me.first, i, j: i - 1, n: R.c, o: B.g('o', 'a') }, cedo = i < 18, O = [];
  const fr = (k, L, z) => Frase(fixa(R, k, L), Object.assign({}, z0, z)), H = k => poe(X.H[k], z0), bota = (k, ic, w, x, m, n) => O.push({ k, ic, h: H(k), w, n: n || junta(w.map(j => T[j].n)), x, m });
  const q = j => pl(T[j].q || 0, 'escolha', 'escolhas'), sm = (p, k) => ({ h: p['h' + k] || 0, s: p['s' + k] || 0, k: p['k' + k] || 0, d: k === 'n' ? -(p.g || 0) : p.l || 0 });
  const [ru, sa] = reus(R);
  if (!cedo && ru != null) { const x = lista(sm(T[ru], 'n'), -1); if ((T[ru].vn || 0) <= -6 && x.length) bota('ruina', '🧨', [ru], fr('ruina', X.RUINA, { x: junta(x), q: q(ru) }), '🧨 Arruinou: {q}'); else bota('ruina', '🧨', [], fr('ruina0', X.RUINA0), '', 'Ninguém'); }
  if (sa != null && !cedo) { const x = lista(sm(T[sa], 'p'), 1); bota('salva', '🛟', [sa], (T[sa].vp || 0) > 4 && x.length ? fr('salva', X.SALVA, { x: junta(x) }) : fr('salva0', X.SALVA0), '🛟 Salvou: {q}'); }
  if (!cedo) {
    const g = T.map((p, j) => j).sort((a, b) => (T[b].g || 0) - (T[a].g || 0))[0], v = T[g].g || 0, e = T[g].mx;
    if (v >= 1500) bota('gasto', '💸', [g], fr('gasto', X.GASTO, { v: grana(v) }) + (e && e[0] < -v * 0.12 && e[0] > -v * 0.95 ? ' ' + fr('gasto2', X.GASTO2[e[2] ? 'c' : 'm'], { a: e[1], c: aspas(e[2]), w: grana(e[0]) }) : '') + ' ' + fr('gastof', X.GASTO_F), '💸 Gastou o dinheiro: {q}'); else if (i > 25) bota('gasto', '💸', [], fr('gasto0', X.GASTO0), '', 'Ninguém');
    casorio(G, R, i, fr, bota);
  }
  const E = R.e.filter(e => !e.y && !e.x && (e.m || e.c)), boa = E.filter(e => e.v < -2 && e.b !== 1).sort((a, b) => (a.m || 0) - (b.m || 0) || pesa(a, -1) - pesa(b, -1) || a.v + 6 * (a.b || 0) - b.v - 6 * (b.b || 0))[0], melhor = E.filter(e => e.v > 2 && e.b !== -1).sort((a, b) => (a.m || 0) - (b.m || 0) || pesa(a, 1) - pesa(b, 1) || b.v + 6 * (b.b || 0) - a.v - 6 * (a.b || 0))[0], onde = e => `${quando(e.a)}, ${e.m ? 'sem ninguém pedir' : `com “${e.c}”`}`;
  const cena = (k, e, custo, fim) => { const z = { a: e.a, t: e.t, c: e.c, r: e.r }, g = /R\$/.test(e.r || ''), L = lista(g ? Object.assign({}, e, { d: 0 }) : e, e.v < 0 ? -1 : 1); return [e.m ? fr(k + 'm', X.CENAM, z) : fr(k, e.t && e.t !== e.c ? X.CENA : X.CENA0, z), e.r ? fr(k + 'd', X.DEU, z) : e.m ? `“${e.c}”` : '', L.length ? fr(k + 'c', custo, { x: junta(L) }) : '', fr(k + 'f', fim)].filter(Boolean).join(' '); };
  if (boa && !cedo) boa.v > -6 && lista(boa, -1).length ? bota('pior', '👎', boa.w, fr('pior0', X.PIOR0, { x: junta(lista(boa, -1)) }) + ` Foi ${onde(boa).replace(', com', ', em')}.`, `👎 Pior escolha: {q}, ${onde(boa)}`, boa.to ? 'A sala inteira' : '') : bota('pior', '👎', boa.w, cena('pior', boa, X.CUSTO, X.PIOR_F), `👎 Pior escolha: {q}, ${onde(boa)}`, boa.to ? 'A sala inteira' : '');
  if (melhor && cedo) bota('guarda', '💛', melhor.w, fr('guarda', X.GUARDA, { t: melhor.t || melhor.c, c: melhor.c, a: melhor.a, r: melhor.r || '' }), '', melhor.to ? 'A sala inteira' : ''); else if (melhor) bota('melhor', '🏅', melhor.w, cena('melhor', melhor, X.LUCRO, X.MELHOR_F), `🏅 Melhor escolha: {q}, ${onde(melhor)}`, melhor.to ? 'A sala inteira' : '');
  if (!cedo) {
    const pr = R.e.find(e => e.x === 'preso' && e.c), mo = R.e.find(e => e.x === 'morte' && e.c && !/suic/i.test(e.c + e.r)); if (pr) bota('preso', '⛓️', pr.w, fr('preso', X.PRESO, { a: pr.a, c: pr.c }), '⛓️ Pôs na cadeia: {q}', pr.to ? 'A sala inteira' : '');
    if (mo) bota('morte', '⚰️', mo.w, fr('mortee', X.MORTE_E, { a: mo.a, c: mo.c }), '⚰️ Última escolha: {q}', mo.to ? 'A sala inteira' : ''); else if (R.um != null) bota('morte', '👆', [R.um], fr('morte', X.MORTE), '👆 Apertou o último +1 ano: {q}');
    const ex = [], tp = R.tp, dd = T.map((p, j) => [Math.max(p.pr || 0, p.ul || 0) / Math.max(1, p.qn || 0), j]).filter(x => (T[x[1]].qn || 0) >= 7 && x[0] >= 0.55).sort((a, b) => b[0] - a[0])[0];
    if (tp && tp[0] >= 20) ex.push(() => bota('demora', '🐌', [tp[1]], fr('demora', X.DEMORA, { s: segs(tp[0]), t: tp[2], c: tp[3] }), `🐌 Pensou ${segs(tp[0])}: {q}`));
    if (dd) ex.push(() => { const p = T[dd[1]], u = (p.ul || 0) > (p.pr || 0); bota('dedo', '🙈', [dd[1]], fr('dedo', X.DEDO[u ? 'u' : 'p'], { x: u ? p.ul : p.pr, n: p.qn }), '🙈 Não leu as opções: {q}'); }); if (ex.length) ex[(R.s + R.nv) % ex.length]();
  }
  for (const o of O) if (o.m) o.m = o.m.replace('{q}', o.n);
  const dv = (cedo ? [] : R.dv.slice(0, 4)).map((d, j) => Frase(X.DEVE[j ? 1 : 0], { A: T[d[0]].n, d: X.PRENDA[d[1]][1] }));
  return { abre: cedo ? fr('cedo', X.ABRE_CEDO, { i: i < 1 ? 'menos de um ano' : B.anos(i) }) : fr('abre', X.ABRE), blocos: O, fichas: cedo ? T.map((p, j) => ({ i: j, n: p.n, b: p.b, cargo: X.JUNTO[0], v: 0, q: p.q || 0, t: poe(X.JUNTO[p.q ? (p.hp || 0) > 2 ? 1 : 2 : 3], { q: q(j), P: me.first, x: p.hp }) })) : RD.fichas(G, R), contas: dv.length ? dv.join(' ') + ' ' + fr('devef', X.DEVE_F) : '', fecha: fr('fecha', cedo ? X.FECHA_CEDO : X.FECHA), cpi: (G.cpi || 1) > 1.3 && O.some(o => /R\$/.test(o.x)) };
};
const casorio = (G, R, i, fr, bota) => {
  const L = R.k.map(c => Object.assign({}, c, { dur: (c.f == null ? i : c.f) - c.a })).sort((a, b) => b.dur - a.dur), c = L[0]; if (!c) { if (i >= 30 && R.i0 < 20 && !(G.flags && G.flags.marriages)) bota('casou', '💍', [], fr('casou0', X.CASOU.nada), '', 'Ninguém'); return; }
  const d = c.dur < 1 ? 'menos de um ano' : B.anos(c.dur), k = !c.w ? 'tempo' : c.f != null && c.lu ? 'luto' : c.f != null ? (c.dur < 1 ? 'pouco' : 'ex') : c.dur >= 10 ? 'fim' : 'so', z = { n: c.n, a: c.a, d, D: d, A: R.t[c.d].n }, o = L.slice(1).find(x => x.w && x.n !== c.n && x.f != null && x.a < c.a);
  bota('casou', '💍', c.w || [], fr('casou' + k, X.CASOU[k], z) + (c.w && !o && c.na != null && !c.w.includes(c.na) && !c.lu ? fr('apres', X.APRES, { A: R.t[c.na].n, n: c.n }) : '') + (o ? fr('casou2', X.CASOU2, { A: R.t[o.w[0]].n, n: o.n }) : ''), c.w ? `💍 Casou ${G.me.first} com ${c.n}: {q}` : '', c.w ? '' : 'Ninguém assume');
};
RD.mensagem = G => { const C = RD.culpa(G), R = G.roda, i = G.dead ? G.dead.age : G.me.age, L = C.blocos.map(o => o.m).filter(Boolean); return `⚖️ De quem foi a culpa\n${G.me.first} viveu ${B.anos(i)} na mão de ${junta(nomes(R).length ? nomes(R) : R.t.map(p => p.n))}.\n${fixa(R, 'msg', X.MSG)}\n\n${L.join('\n')}${R.dv.length ? '\n🧽 ' + C.contas : ''}\n\n${fixa(R, 'msgf', X.MSG_F)}\n${LINK}`; };
Object.assign(RD, { de, ativos, nomes, BI, COR, junta, limpa, passa, resto, foto0, linha, vez, fimDoAno, num, daMeta, livre, prontos, fixa, poe, quieto });

// ======================================================================
// AS AÇÕES DO MENU: de quem está com o celular
// ======================================================================
RD.embrulhaAcao = act0 => function (fn) {
  const G = B.G, R = de(G); if (!R || quieto() || G.dead || typeof fn !== 'function') return act0.apply(this, arguments);
  return act0.call(this, () => {
    resto(G, R); const antes = marco, z = r => { try { if (B.G === G) { const f = foto(G), d = dif(antes, f), o = typeof r === 'string' ? { t: r } : r; marco = f; if (!nada(d)) { const v = soma(G, R, [R.d], d); if (o && o.t && Math.abs(v) >= 10) anota(G, R, { w: [R.d], c: o.title || '', r: o.t, cor: o.c }, '', d, v, 1); } } } catch (e) { console.error('roda ação', e); } return r; };
    const r = fn(); return r && r.then ? r.then(z) : z(r);
  });
};
})();
