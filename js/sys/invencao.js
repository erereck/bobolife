/* BoboLife — Bancada de gambiarras (4 de 4): junte duas coisas que não têm nada a ver, veja o que nasce e o que o mundo faz com isso,
   inclusive décadas depois (prefixo iv_, estado G.iv). Ordem de carga: invencao_arte → invencao_pares → invencao_txt → invencao.

   G.iv = { v, k contador, l: [invenções], m: a mesa de agora, pf: [nome, gênero] de quem dá a feira de ciências, up: ano do último popup, np: quantos, ul: ano da última linha, dn: [filho, ano] }
   mesa m = { o: as coisas, y, tr trocas no ano, s: a primeira escolhida, f: [a, b] já juntas, t: { n nome, g, id, x teste, d fala } }
   invenção = { i, a, b, y, ag idade, s semente, e destino, yv, yf, nm/na nome dado, te: [quem testou, gênero], gv gaveta, cx caixas em casa, vd vendidas, vz: 1 mostrada ao mundo,
     tv: { b brinde, lg, vd, q, d, r }, pt: { y, n, s }, ng recusada, fc: nota da feira de ciências, ry renda por ano, r saldo, vo ano em que voltou, u: [já aconteceu], au: [autor, gênero] }
   destino e: C cedo demais (o mundo precisa em yv) · A moda agora (acaba em yf) · N uma pessoa só usa · O muda a vida (yv logo ali) · J já existia. Ninguém mostra isso; a tela diz só se o mundo ri, parou de rir ou está pedindo.
   Quem nunca abre a tela não gasta um sorteio: todo gancho começa por tem(G). */
'use strict';
(function () {
const B = window.B;
if (!B || !B.sys || !B.sys.invencaoTxt || !B.sys.invencaoArte) return;
const X = B.sys.invencaoTxt, A = B.sys.invencaoArte, IV = B.sys.invencao = {}, UI = () => B.ui, esc = B.esc, P = v => B.price(v);
const cap = s => String(s).charAt(0).toUpperCase() + String(s).slice(1), O = X.O;
const fp = (k, L) => L[B.freshPick('iv_' + k, L.map((x, i) => i))];
const MAX = 16, POR_ANO = 2, TROCAS = 2, VALE = 20;

const tem = G => !!(G && G.iv && Array.isArray(G.iv.l) && G.iv.l.length);
const st = G => { if (!G.iv || typeof G.iv !== 'object' || !Array.isArray(G.iv.l)) G.iv = { v: 1, k: 0, l: [] }; return G.iv; };
const acha = (G, i) => (G.iv && G.iv.l || []).find(I => I.i === i) || null;
const PERTO = ['mae', 'pai', 'irmao', 'conjuge', 'noivo', 'namorado', 'filho', 'neto', 'melhoramigo', 'avo'];
const luto = G => G.npcs.some(p => p && !p.alive && PERTO.includes(p.rel) && p.deathYear === G.year);
const fora = G => !!(G.prison || (B.away && B.away()));
const usou = (I, k) => (I.u || []).includes(k), marca = (I, k) => { (I.u = I.u || []).push(k); };

// ======================================================================
// NOME, PROMESSA E TESTE: escritos à mão ou montados pela gramática (a mesma dupla dá sempre a mesma coisa)
// ======================================================================
const chave = (a, b) => [a, b].sort().join('.');
const gram = (t, g) => { const pl = g.length > 1; return String(t).replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (m, s, p) => (pl ? p : s)).replace(/<([^<>|]*)\|([^<>|]*)>/g, (m, h, f) => (g[0] === 'a' ? f : h)); };
const MEMO = {};
const base = IV.base = (a, b) => {
  const k = chave(a, b); if (MEMO[k]) return MEMO[k]; if (X.PAR[k]) return (MEMO[k] = Object.assign({ m: 1 }, X.PAR[k]));
  const R = A.rng(A.cod(k + 'n')), um = L => L[Math.floor(R() * L.length)], [p, q] = R() < 0.5 ? k.split('.') : k.split('.').reverse(), Z = O[p], W = O[q], verbo = R() < 0.42;
  const q0 = um(W.q), ja = q0.toLowerCase().match(/[a-zà-ú]{5,}/g) || [], pr = W.p.filter(x => verbo || !ja.some(y => x.toLowerCase().includes(y.slice(0, 5)))); // a promessa não repete o nome
  return (MEMO[k] = { n: verbo ? W.w + '-' + Z.c : Z.c + ' ' + gram(q0, Z.g), g: verbo ? 'o' : Z.g, p: um(Z.k) + ' ' + um(pr.length ? pr : W.p), x: um(R() < 0.6 ? W.x : Z.x) });
};
const nome = I => I.nm || base(I.a, I.b).n, art = I => (I.nm ? I.na || 'o' : base(I.a, I.b).g);
const UM = { o: 'um', a: 'uma', os: 'uns', as: 'umas' }, MES = { o: 'O', a: 'A', os: 'Os', as: 'As' };
const coisa = id => UM[O[id].g] + ' ' + O[id].n;
const ctx = (G, I, x) => {
  const g = art(I), n = nome(I), q = `“${n}”`;
  return Object.assign({ g, N: MES[g] + ' ' + q, nn: g + ' ' + q, dn: 'd' + g + ' ' + q, n, NG: n.toUpperCase(), OG: MES[g].toUpperCase(), um: UM[g], y5: G.year - 52, chegou: g.length > 1 ? 'Chegaram' : 'Chegou', ua: coisa(I.a), ub: coisa(I.b), y: I.y, an: B.anos(Math.max(1, G.year - I.y)), oj: B.o(), cx: I.cx || 0 }, x);
};
const T = IV.T = (t, c) => {
  let s = String(t).replace(/\{(\w+)\}/g, (m, k) => (c[k] != null ? c[k] : m)); if (c.g) s = gram(s, c.g);
  s = s.replace(/\[([^[\]|]*)\|([^[\]|]*)\]/g, (m, h, f) => (c.pg === 'f' ? f : h)); return s.charAt(0).toUpperCase() + s.slice(1);
};
const contem = (a, b) => `Contém: ${coisa(a)}, ${coisa(b)} e fita isolante.`;
IV.nome = nome;

// ======================================================================
// A MESA
// ======================================================================
const quantas = G => (G.me.age < 12 ? 3 : 6);
const poeMesa = (G, ant) => {
  const n = quantas(G), pool = X.IDS.filter(x => !(ant || []).includes(x)); let bom = null, nota = -1;
  for (let k = 0; k < 5; k++) { const L = B.shuffle(pool).slice(0, n); let q = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (X.PAR[chave(L[i], L[j])]) q++; if (q > nota) { nota = q; bom = L; } }
  return bom;
};
const mesa = G => { const s = st(G), m = s.m; if (!m || (!m.f && (m.y !== G.year || m.o.length !== quantas(G)))) s.m = { o: poeMesa(G, m && m.o), y: G.year, tr: 0 }; return s.m; };
const junta = (G, a, b) => { const m = mesa(G); m.f = [a, b]; delete m.s; delete m.t; return m; };
const desmonta = G => { const m = mesa(G); delete m.f; delete m.t; delete m.s; };
const feitas = () => B.used('iv_inv');

// ---------- quem testa ----------
const SEU = ['mae', 'pai', 'avo'];
const casa = G => { let L = G.npcs.filter(p => p && p.alive && !p.away && p.first && p.rel !== 'pet' && p.age >= 5 && X.FALA[p.rel === 'noivo' ? 'namorado' : p.rel === 'melhoramigo' ? 'amigo' : p.rel] && (p.bond == null || p.bond >= 20)); try { L = L.filter(p => B.sys.home.perto(G, p)); } catch (e) { } return L; };
const testa = G => {
  const m = mesa(G), I = { a: m.f[0], b: m.f[1] }, L = casa(G), p = L.length ? B.pickW(L, q => (['conjuge', 'filho', 'neto'].includes(q.rel) ? 3 : SEU.includes(q.rel) ? 2 : 1) * (q.id === st(G).ut ? 0.3 : 1)) : null;
  let n, g, d; if (p) { g = p.g; n = SEU.includes(p.rel) ? B.gp(p, 'seu ', 'sua ') + B.relName(p).toLowerCase() : p.first; st(G).ut = p.id; B.bond(p, 1);
    const k = p.rel === 'noivo' ? 'namorado' : p.rel === 'melhoramigo' ? 'amigo' : p.rel; d = p.age < 12 ? fp('fk', X.CRIANCA) : B.chance(0.62) ? fp('f_' + k + (X.FALA[k + '18'] && p.age >= 16 ? '18' : ''), (p.age >= 16 && X.FALA[k + '18'] || X.FALA[k]).filter(x => !(/^Seu avô/.test(x) && g === 'm') && !(/minha fita/.test(x) && G.me.age > 45))) : fp('f', X.FALA['']);
    if ((/casei/.test(d) && p.rel !== 'conjuge') || (/meus pais/.test(d) && G.me.age > 30)) d = X.FALA[''][0]; }
  else { g = B.chance(0.5) ? 'f' : 'm'; n = (g === 'f' ? 'Dona ' : 'Seu ') + B.firstName(g, G.country); d = fp('f', X.FALA['']); }
  m.t = { n, g, id: p ? p.id : 0, x: T(base(I.a, I.b).x, { F: cap(n), f: n, pg: g }), d }; return m.t;
};

// ======================================================================
// NASCE UMA PÁGINA DO CADERNO
// ======================================================================
const destino = (G, I) => {
  const u = !!base(I.a, I.b).u, a = G.me.age, r = Math.random(); let e = r < 0.012 ? 'O' : r < (u ? 0.24 : 0.1) ? 'A' : r < (u ? 0.38 : 0.36) ? 'N' : 'C'; if (a < 18 && e !== 'N') e = 'C'; if (base(I.a, I.b).j) e = 'J';
  const E = st(G).l.filter(J => (J.e === 'C' || J.e === 'O') && !J.vo && J.yv); if (e === 'C' && E.length >= 3 && B.chance(0.55)) e = 'N';
  I.e = e; if (e === 'O') I.yv = G.year + B.rand(3, 12); else if (e === 'A') I.yf = G.year + B.rand(6, 15); else if (e === 'C') { let k = 0; do I.yv = G.year + (a >= 62 ? B.rand(5, 24) : Math.min(B.rand(13, 42), 86 - a)); while (k++ < 5 && E.some(J => Math.abs(J.yv - I.yv) < 6)); }
};
const poda = s => { // o caderno tem fim: sai a página que já contou tudo o que tinha para contar
  while (s.l.length > MAX) { const nota = I => (I.vo ? 3 : 0) + (I.cx ? 3 : 0) + (I.fc != null ? 4 : 0) + (I.pt ? 3 : 0) + (I.e === 'C' || I.e === 'O' ? 4 : 0) + (I.nm ? 2 : 0) - (I.au ? 1 : 0); const v = s.l.slice(0, -2).sort((x, y) => nota(x) - nota(y) || x.y - y.y)[0]; s.l.splice(s.l.indexOf(v), 1); }
};
const cria = G => {
  const s = st(G), m = mesa(G), I = { i: ++s.k, a: m.f[0], b: m.f[1], y: G.year, ag: G.me.age, s: B.rand(1, 99999), r: 0 }; if (m.t) I.te = [m.t.n, m.t.g];
  destino(G, I); s.l.push(I); poda(s); desmonta(G); B.limit('iv_inv', 99); return I;
};
IV.nova = (G, a, b) => { junta(G, a, b); testa(G); return cria(G); };

// o que o mundo acha hoje
const estado = IV.estado = (G, I) => {
  if (I.e === 'J') return 'ja'; if (I.vo) return 'vo'; const t = G.year;
  if (I.e === 'A') return t < I.yf ? (I.vz ? 'mo' : 'nd') : I.vz ? 'po' : 'nd';
  if (I.e === 'N') return !I.vz ? 'nd' : t - I.y < 6 ? 'ri' : 'um';
  const p = (t - I.y) / Math.max(1, I.yv - I.y); return p >= 1 ? 'pe' : !I.vz ? 'nd' : p < 0.55 ? 'ri' : 'pa';
};
const chance = (G, I) => { const e = estado(G, I), u = base(I.a, I.b).u ? 0.1 : 0; if (e === 'nd') return I.e === 'A' ? (G.year < I.yf ? 0.92 : 0.1) : 0.2 + u; return { ri: 0.2 + u, pa: 0.52 + u, pe: 0.98, vo: 0.96, mo: 0.95, po: 0.08, um: 0.12, ja: 0.3 }[e]; };

// ---------- contas (reais de hoje; quem cobra e quem mostra usa a mesma conta) ----------
const redondo = v => (v >= 300 ? Math.round(v / 50) * 50 : Math.round(v / 10) * 10);
const custoUn = I => 0.55 * (O[I.a].v + O[I.b].v) + 4;
const precoUn = I => P(Math.max(10, Math.round((1.15 * (O[I.a].v + O[I.b].v) + 9) / 10) * 10) - 0.1);
const lote = (I, v, a, z) => Math.max(a, Math.min(z, Math.floor(v / custoUn(I))));
const feiraDe = I => (I.cx ? { q: Math.min(20, I.cx), v: 0, cx: 1 } : (q => ({ q, v: P(redondo(custoUn(I) * q)) }))(lote(I, 300, 2, 20)));
const tvDe = I => { const q = lote(I, 1900, 5, 90); return { q, v: P(redondo(900 + custoUn(I) * q)) }; };
const lab = G => !!(G.ce && (G.ce.l || []).some(J => J && !J.au)), PATN = 290, custoPat = G => P(lab(G) ? 800 : 1100); // quem já tem laboratório conhece o caminho do guichê
const ganha = (I, v) => { if (v > 0) B.earn(v); else if (v < 0) B.money(v); I.r = (I.r || 0) + v; };
const diz = (G, t, c, h) => { B.log(t, c || ''); const b = G.log[G.log.length - 1], i = b && b.items[b.items.length - 1]; if (h && i && i.t === t && !i.h && !t.includes(h) && h.length <= 34) i.h = h; };
const vende = (G, I, q, f) => { const vd = Math.max(0, Math.min(q, Math.round(q * f + (Math.random() - 0.5)))); I.vd = (I.vd || 0) + vd; I.vz = 1; return vd; };
const nivel = (vd, q) => (vd >= q * 0.85 ? 2 : vd >= q * 0.5 ? 1 : 0);
const RICO = { l: [' Quem cuida do seu dinheiro pediu a nota, para emoldurar.', ' Foi o dinheiro mais suado do seu ano.', ' Você contou duas vezes, na frente de todo mundo.', ' O banco ligou para saber se estava tudo bem.', ' Você guardou separado do resto, num pote.', ' Não paga o estacionamento, e você não trocaria.', ' Foi o único dinheiro do ano que veio em moeda.'], p: [' Você já perdeu mais do que isso no bolso de um casaco.', ' O contador perguntou se podia lançar como lazer.', ' Foi o prejuízo mais divertido do ano.', ' Quem cuida do seu dinheiro pediu para não ver a planilha.', ' O cafezinho das suas reuniões custa mais.', ' Você já pagou mais caro para se divertir menos.'] };
const saldoR = (G, v) => { const L = v && B.rico(G) ? (v > 0 ? RICO.l : RICO.p) : null; return saldo(v) + (L ? L[(G.year + Math.abs(Math.round(v))) % L.length] : ''); }; // para quem é rico, o tamanho da conta é a piada
const saldo = v => (v > 0 ? `Lucro de ${B.fmt(v)}.` : v < 0 ? `Prejuízo de ${B.fmt(-v)}.` : 'Nem lucro, nem prejuízo.');

// ======================================================================
// OS CAMINHOS
// ======================================================================
const fig = (I, o) => A.par(I.a, I.b, Object.assign({ r: 0.92, folga: 0.06, alt: 'Desenho: ' + nome(I) }, o));
const caixinhas = (vd, q) => { const n = Math.min(q, 24), v = q <= 24 ? vd : Math.round(vd / q * 24); return `<div class="iv-cxs" role="img" aria-label="Vendeu ${vd} de ${q}">${Array.from({ length: n }, (_, i) => `<i${i < v ? ' class="v"' : ''}></i>`).join('')}</div>`; };
const res = (I, t, x) => `<div class="iv-res">${fig(I)}</div>${x || ''}<p>${esc(t)}</p>`;

// a feira do bairro
const feira = async (G, alvo) => {
  const pv = alvo || { a: mesa(G).f[0], b: mesa(G).f[1] }, F = feiraDe(pv), c = ctx(G, Object.assign({ y: G.year }, pv), { q: F.q });
  const L = X.PREGAO.map(p => ({ k: p.k, t: T(fp('pg' + p.k, p.t), c) })), j = await UI().modal({ icon: '🧺', title: 'Banca montada', text: `${F.q} unidades em cima de um pano. ${fp('pano', ['Alguém diminuiu o passo.', 'Uma senhora parou para amarrar o sapato e já está olhando.', 'Um menino pegou uma e está procurando onde liga.', 'O vizinho de barraca, que vende alho, está torcendo.', 'Duas pessoas já perguntaram o preço do pano.', 'Um homem parou e disse “ah, não”, com interesse.'])} O que você diz?`, choices: L.map(p => ({ t: p.t, cls: ' ' })).concat({ t: 'Desmontar a banca' }), plain: true });
  const p = L[j]; if (!p || G.money < F.v || !B.limit('iv_feira', 2)) return null;
  const I = alvo || cria(G), as = B.astro(G), mei = !!(G.mi && (G.mi.on || G.mi.at) && !G.mi.fim); let f = chance(G, I) + (mei ? 0.08 : 0), pr = precoUn(I);
  if (p.k === 'g') f += 0.04; if (p.k === 's') f += base(I.a, I.b).u ? 0.1 : -0.03; if (p.k === 'd') f += B.pick([-0.18, 0.05, 0.24]); if (p.k === 'b') { f += 0.14; pr = Math.round(pr * 0.8); } if (as) f = Math.max(f, 0.85);
  const vd = vende(G, I, F.q, f), v = vd * pr - F.v, n = nivel(vd, F.q); if (F.cx) I.cx -= vd; else I.cx = (I.cx || 0) + F.q - vd; ganha(I, v);
  const g1 = T(vd ? fp('lv', vd > 1 ? X.LEVOU : X.LEVOU.slice(0, -1)) : fp('nl', X.NAOLEVOU), ctx(G, I)), g2 = mei && vd && B.chance(0.5) ? ' ' + fp('mei', X.MEI) : n === 0 && vd ? ' ' + fp('nl', X.NAOLEVOU) : '', K = as && n ? 'f' : n;
  const t = T(fp('fe' + K, X.FEIRA[K]), Object.assign(ctx(G, I), { vd, q: F.q, gente: g1 + g2 })); diz(G, `${t} ${saldoR(G, v)}`, v > 0 ? 'good' : '', nome(I)); B.stat('hap', n === 2 ? 5 : n ? 3 : 1);
  return { html: res(I, t, caixinhas(vd, F.q)) + `<p class="iv-sal">${esc(saldoR(G, v))}${I.cx ? ` ${I.cx === 1 ? 'Sobrou 1 caixa. Ela vai' : `Sobraram ${I.cx} caixas. Elas vão`} para a sala.` : ''}</p>`, title: n === 2 ? 'Acabou tudo!' : n ? 'Vendeu bem' : vd ? 'Vendeu. Pouco' : 'Ninguém levou', keep: true, c: n === 2 ? 'good' : '', confetti: n === 2 };
};
// três horas da manhã
let QT = 0, seg = 0, visto = 0; // seg: o que as vendas renderam e a tela ainda não contou
const segredo = () => { const na = typeof document !== 'undefined' && !!document.querySelector('#sheetBody .iv-tv'); if (!UI().sheetOpen() || QT >= CENAS - 1 || (visto && !na)) seg = 0; visto = na; return seg; };
const conta = () => { QT = CENAS - 1; UI().refresh(); UI().render(); };
const comercial = async (G, alvo) => {
  const pv = alvo || { a: mesa(G).f[0], b: mesa(G).f[1] }, C = tvDe(pv), L = B.shuffle(X.IDS.filter(x => x !== pv.a && x !== pv.b)).slice(0, 3);
  const j = await UI().modal({ icon: '📺', title: 'E não é só isso!', text: fp('brinde', ['Todo comercial precisa de um brinde. Ligando agora, a pessoa leva também…', 'O diretor quer saber qual é o brinde. Você esqueceu o brinde. Ligando agora, a pessoa leva também…', 'Sobrou um minuto de fita e um canto da mesa. Ligando agora, a pessoa leva também…', 'O apresentador já disse “mas espere”. Estão todos esperando. A pessoa leva também…']), choices: L.map(x => ({ t: O[x].b, cls: ' ' })).concat({ t: 'Pensando bem, não' }), plain: true });
  if (!L[j] || G.money < C.v || !B.limit('iv_tv', 1)) return null;
  const I = alvo || cria(G), as = B.astro(G), f = Math.max(chance(G, I) + 0.17 + (O[L[j]].v > 60 ? 0.06 : 0), as ? 0.6 : 0), vd = vende(G, I, C.q, f), n = nivel(vd, C.q), v = vd * precoUn(I) - C.v, K = as && n < 2 ? 'f' : n;
  I.cx = (I.cx || 0) + C.q - vd; ganha(I, v); const lg = vd + B.rand(4, 19) + (n === 2 ? B.rand(40, 200) : 0), r = B.freshPick('iv_tvr' + K, X.TVR[K].map((x, i) => i));
  I.tv = { b: L[j], lg, vd, q: C.q, d: B.freshPick('iv_dep', X.TV.dep.map((x, i) => i)), k: K, r, v }; B.stat('hap', n + 2); if (n === 2) B.fame(1);
  diz(G, `${T('{N} {passou|passaram} num comercial de madrugada.', ctx(G, I))} ${tvRes(G, I)} ${saldoR(G, v)}`, v > 0 ? 'good' : '', nome(I)); QT = 0; seg = v + C.v; visto = 0; UI().segredo = segredo; return I;
};
const tvRes = (G, I) => T(X.TVR[I.tv.k][I.tv.r] || X.TVR[I.tv.k][0], ctx(G, I, { lg: I.tv.lg, vd: I.tv.vd, q: I.tv.q, eng: Math.max(3, Math.min(9, I.tv.lg - I.tv.vd)) }));
// o Instituto
const patenteia = async (G, alvo) => {
  const pv = alvo || { a: mesa(G).f[0], b: mesa(G).f[1] }, S = [cap((base(pv.a, pv.b).p.replace(/[“”]/g, '').match(/[^.?!]+[.?!]*/g) || ['Serve']).pop().trim())].concat(B.shuffle(X.SERVE).slice(0, 2));
  const j = await UI().modal({ icon: '📜', title: 'Guichê 4', text: (lab(G) ? 'A funcionária do Instituto já conhece você, do laboratório. Olhou para a coisa e procurou o resto atrás de você.' : 'A funcionária do Instituto olhou para o formulário, olhou para a coisa e voltou para o formulário.') + ' “Campo 12. Para que serve?”', choices: S.map(t => ({ t: `“${t}”`, cls: ' ' })).concat({ t: 'Sair de fininho' }), plain: true });
  if (!S[j]) return null; const nega = !!base(pv.a, pv.b).j, v = nega ? P(PATN) : custoPat(G); if (G.money < v || !B.limit('iv_pat', 3)) return null;
  const I = alvo || cria(G); ganha(I, -v); let t;
  if (nega) { I.ng = G.year; t = fp('pn', X.PATNAO); } else { I.pt = { y: G.year, n: `${G.country || 'BR'} 10 ${G.year} ${String(B.rand(1001, 9899)).padStart(6, '0')}`, s: S[j] }; t = fp('pk', X.PATOK); }
  diz(G, `${T('Você tentou patentear {nn}.', ctx(G, I))} ${t}`.replace('tentou patentear', nega ? 'tentou patentear' : 'patenteou'), '', nome(I)); B.stat('hap', nega ? -1 : 3);
  return { html: papel(G, I, 1) + `<p>${esc(t)}</p><p class="iv-sal">${nega ? `A taxa foi de ${B.fmt(v)}, sem devolução.` : `Custou ${B.fmt(v)} e vale até ${I.pt.y + VALE}.`}</p>`, keep: true, title: nega ? 'Não foi desta vez' : 'Com carimbo' };
};
const guarda = (G, alvo) => { const I = alvo || cria(G); I.gv = 1; const t = T(fp('gv', X.GAVETA), ctx(G, I)); diz(G, t, '', nome(I)); return { html: res(I, t), keep: true, title: 'Na gaveta' }; };
// quem já tem um negócio
const loja = G => (G.biz || []).find(b => b && b.name && !b.fech);
const VIT = ['{N} {ficou|ficaram} na vitrine de {lj}. A freguesia entra para perguntar o que é e sai com outra coisa. O caixa agradece.', '{N} {foi|foram} para a prateleira de {lj}, entre o que vende e o que nunca vendeu. {vd} pessoas levaram, uma delas por engano.', 'Você pôs {nn} no balcão de {lj}. A equipe votou. Perdeu você, mas {ficou|ficaram}. Saíram {vd}.'];
const vitrine = (G, alvo) => { const b = loja(G); if (!b || !B.limit('iv_vit', 1)) return null; const I = alvo || cria(G), vd = 1 + vende(G, I, 8, chance(G, I)), v = Math.round(vd * precoUn(I) * 0.4); I.vit = 1; ganha(I, v); const t = T(fp('vi', VIT), ctx(G, I, { lj: b.name, vd })); diz(G, `${t} ${saldo(v)}`, '', nome(I)); return { html: res(I, t) + `<p class="iv-sal">${esc(saldo(v))}</p>`, keep: true, title: 'Na vitrine' }; };

// a feira de ciências
const profe = G => {
  const s = st(G), e = G.es && Array.isArray(G.es.p) ? G.es.p.find(p => p && p.n && ['tia', 'hum', 'port', 'mat'].includes(p.r)) : null;
  if (e) return [e.n, e.g === 'm' ? 'm' : 'f']; if (!s.pf) { const g = B.chance(0.8) ? 'f' : 'm'; s.pf = [B.firstName(g, G.country), g]; } return s.pf;
};
const ciencias = (G, alvo) => {
  if (!B.limit('iv_fc', 1)) return null; const I = alvo || cria(G), pf = profe(G), r = Math.random() + (base(I.a, I.b).u ? 0.12 : 0) + (G.me.int - 50) / 400, k = r > 0.9 ? 2 : r > 0.55 ? 1 : 0, nt = k === 2 ? 10 : k ? B.rand(8, 9) : B.rand(5, 7);
  I.fc = nt; I.pf = [pf[0], pf[1], B.rand(29, 46)]; I.vz = 1; const c = ctx(G, I), t = T(fp('fc' + k, X.FC[k]), c), d = T(fp('pf', X.PROF), c), pr = pf[1] === 'm' ? 'O professor ' + pf[0] : 'A professora ' + pf[0];
  B.stat('hap', 3 + k * 2); B.stat('int', 1 + (k > 1)); if (G.edu && typeof G.edu.grade === 'number') G.edu.grade = B.clamp(G.edu.grade + k * 2); if (k === 2) B.memory(`Ganhou a feira de ciências com ${art(I)} “${nome(I)}”`, '🪛');
  diz(G, `${T('Você levou {nn} à feira de ciências.', c)} ${t}`, k ? 'good' : '', nome(I));
  return { html: `<div class="iv-res">${fig(I)}<b class="iv-fita n${k}">${['Participação', 'Menção', '1º lugar'][k]}</b></div><p>${esc(t)}</p><p class="iv-fala"><b>${esc(pr)}</b>“${esc(d)}”</p><p class="iv-sal">Nota ${nt}</p>`, title: 'Feira de ciências', keep: true, c: k === 2 ? 'good' : '', confetti: k === 2 };
};

// ======================================================================
// TELAS
// ======================================================================
let NOVA = '', topoJa = 0;
const topo = () => { const b = typeof document !== 'undefined' && document.getElementById('sheetBody'); if (b) b.scrollTop = 0; };
const age = (fn, dep) => { const r = UI().act(fn); return r && r.then ? r.then(() => { if (dep) dep(); }) : r; };
// o que dá para fazer com ela; alvo nulo = a que está na mesa
const caminhos = (G, alvo) => {
  const pv = alvo || { a: mesa(G).f[0], b: mesa(G).f[1] }, it = [], a = G.me.age, cheio = !alvo && feitas() >= POR_ANO, fim = alvo ? null : topo;
  if (cheio) return [{ note: 'Já são duas este ano. A fita isolante acabou, e a paciência da casa também. Ela espera na mesa até o ano que vem.' }];
  if (a < 18) {
    if (!alvo && G.edu && ['fund', 'medio'].includes(G.edu.stage)) { const u = B.used('iv_fc'); it.push({ icon: '🏅', t: 'Levar para a feira de ciências', s: u ? 'A deste ano já foi. Ainda estão varrendo' : 'A cartolina já está comprada', dis: !!u, hot: !u, fn: () => age(() => ciencias(G, alvo), fim) }); }
  } else {
    const F = feiraDe(pv), uf = B.used('iv_feira') >= 2, C = tvDe(pv), ut = B.used('iv_tv'), b = loja(G);
    it.push({ icon: '🧺', t: F.cx ? 'Levar as caixas para a feira' : 'Vender na feira', s: uf ? 'O fiscal pediu um tempo. Ano que vem' : F.cx ? `${F.q === 1 ? 'A que sobrou' : `${F.q} das que sobraram`} · a ${B.fmt(precoUn(pv))} cada` : `${F.q} unidades, a ${B.fmt(precoUn(pv))} cada`, r: F.v ? B.fmt(F.v) : null, dis: uf || G.money < F.v, fn: () => age(() => feira(G, alvo), fim) });
    if (!(alvo && alvo.tv)) it.push({ icon: '📺', t: 'Comercial de madrugada', s: ut ? 'A emissora ainda está respondendo cartas' : `“Ligue agora!” · com ${C.q} em estoque`, r: B.fmt(C.v), dis: !!ut || G.money < C.v, fn: () => { let I = null; return age(async () => { I = await comercial(G, alvo); return null; }, () => { if (I) { UI().push(verTV(I.i)); } }); } });
    if (!alvo || (!alvo.pt && !alvo.ng && !alvo.vo)) it.push({ icon: '📜', t: 'Patentear', s: `É sua por ${VALE} anos, no papel`, r: B.fmt(custoPat(G)), dis: G.money < custoPat(G), fn: () => age(() => patenteia(G, alvo), fim) });
    if (b && !(alvo && alvo.vit)) it.push({ icon: b.icon || '🏪', t: 'Pôr na vitrine', s: `De ${b.name}, sem custo`, dis: !!B.used('iv_vit'), fn: () => age(() => vitrine(G, alvo), fim) });
  }
  if (!alvo) it.push({ icon: '🗄️', t: 'Guardar na gaveta', s: ['De graça. Às vezes é só cedo demais', 'De graça. A gaveta não julga', 'De graça. Tem companhia lá dentro', 'De graça, e longe das visitas'][(G.year + (G.iv && G.iv.l || []).length) % 4], fn: () => age(() => guarda(G, alvo), fim) });
  return it;
};
const cxCard = (a, b, o = {}) => { const Z = base(a, b), I = { a, b }; return `<section class="iv-caixa${o.nova ? ' nova' : ''}" aria-live="polite">${o.nova ? `<div class="iv-voa" aria-hidden="true"><span>${A.coisa(a)}</span><span>${A.coisa(b)}</span></div>` : ''}<div class="iv-cxd"><i class="iv-novo" aria-hidden="true">NOVO!</i>${fig(I, { r: 0.86 })}<h4>${esc(cap(Z.n))}</h4><p>${esc(Z.p)}</p><small>${esc(contem(a, b))}</small></div></section>`; };
const verMesa = IV.view = () => {
  const G = B.G, m = mesa(G), s = G.iv, it = [], crianca = G.me.age < 12, n = s.l.length; let top, mount;
  if (m.f) {
    const [a, b] = m.f, nova = NOVA === chave(a, b); NOVA = '';
    if (m.t) {
      const p = m.t.id && B.npc(m.t.id), av = p ? B.avatar(p) : m.t.g === 'f' ? '👵' : '👴';
      top = `<section class="iv-t"><div class="iv-tf">${fig({ a, b })}</div><h4>${esc(cap(base(a, b).n))}</h4><p>${esc(m.t.x)}</p><div class="iv-diz"><span class="iv-av" aria-hidden="true">${av}</span><p><b>${esc(cap(m.t.n))}</b>“${esc(m.t.d)}”</p></div></section>`;
      it.push({ h: G.me.age < 18 ? 'E agora?' : 'E agora, o mundo' }, ...caminhos(G, null), { icon: '🧰', t: 'Desmontar e começar de novo', s: 'Ninguém precisa saber', fn: () => { desmonta(G); UI().refresh(); topo(); } });
    } else {
      top = cxCard(a, b, { nova });
      it.push({ icon: '🙋', t: 'Pedir para alguém testar', s: casa(G).length ? 'Quem estiver passando pela sala' : 'Alguém da vizinhança não vai desconfiar', hot: true, fn: () => { testa(G); if (B.sfx) B.sfx('pop'); UI().refresh(); topo(); if (B.save) B.save(); } });
      it.push({ icon: '🧰', t: 'Desmontar e juntar outra coisa', s: 'A fita sai. Quase toda', fn: () => { desmonta(G); UI().refresh(); topo(); } });
    }
  } else {
    top = `<section class="iv-b"><p class="iv-dz" aria-live="polite">${m.s != null ? `${esc(cap(coisa(m.o[m.s])))} com…` : 'Toque em duas coisas.'}</p><div class="iv-m${m.o.length < 4 ? ' tres' : ''}">${m.o.map((x, i) => `<button type="button" data-iv="${i}" aria-pressed="${m.s === i}"${m.s === i ? ' class="on"' : ''}>${A.coisa(x)}<span>${esc(cap(O[x].n))}</span></button>`).join('')}</div></section>`;
    mount = body => body.querySelectorAll('[data-iv]').forEach(b => b.addEventListener('click', () => pega(G, +b.dataset.iv)));
    it.push({ icon: '🎲', t: 'Pegar duas de olhos fechados', s: 'Foi assim que inventaram quase tudo', fn: () => { const L = B.shuffle(m.o); une(G, L[0], L[1]); } });
    const falta = TROCAS - (m.tr || 0); if (falta > 0) it.push({ icon: '🧺', t: 'Pegar outras coisas pela casa', s: falta > 1 ? 'Ninguém vai dar falta' : 'Já estão dando falta', fn: () => { const o = m.o; m.o = poeMesa(G, o); m.tr = (m.tr || 0) + 1; delete m.s; UI().refresh(); topo(); } });
    if (n) it.push({ icon: '📓', t: 'Caderno de invenções', s: resumo(G), r: String(n), go: true, hot: s.l.some(I => pede(G, I)), fn: () => UI().push(verCaderno) });
    else if (crianca) it.push({ note: 'A feira de ciências é na escola. As três coisas são da casa. Uma delas vai fazer falta.' });
  }
  return { title: 'Bancada de gambiarras', top, items: it, mount };
};
const une = (G, a, b) => { junta(G, a, b); NOVA = chave(a, b); if (B.sfx) B.sfx('good'); try { if (B.meta.settings.vibrate && navigator.vibrate) navigator.vibrate([20, 40, 30]); } catch (e) { } UI().refresh(); topo(); if (B.save) B.save(); };
const pega = (G, i) => { const m = mesa(G); if (B.sfx) B.sfx('tap'); if (m.f || !m.o[i]) return; if (m.s == null) m.s = i; else if (m.s === i) delete m.s; else return une(G, m.o[m.s], m.o[i]); UI().refresh(); };
// o mundo quer e ela está parada em casa
const pede = (G, I) => !I.vo && estado(G, I) === 'pe' && G.me.age >= 18;
const resumo = G => { const L = G.iv.l, p = L.find(I => pede(G, I)); return p ? `O mundo está pedindo ${art(p)} “${nome(p)}”` : L.length === 1 ? `Na primeira página: ${nome(L[0])}` : `Última página: ${nome(L[L.length - 1])}`; };

// ---------- o comercial ----------
const CENAS = 6;
const verTV = i => () => {
  const G = B.G, I = acha(G, i); if (!I || !I.tv) return null; const c = ctx(G, I, { tv: O[I.s % 2 ? I.a : I.b].tv }), V = X.TV, S = I.s, pr = precoUn(I) , q = [
    () => `<div class="iv-q pb"><span class="iv-ator">${B.avatar(G.me)}</span><span class="iv-cs">${A.coisa(S % 2 ? I.a : I.b)}</span></div><p>${esc(T(V.sofre[S % V.sofre.length], c))}</p>`,
    () => `<div class="iv-q sol">${fig(I)}</div><p><b>${esc(T(V.chegou[S % V.chegou.length], c))}</b></p>`,
    () => `<div class="iv-q dep"><span>${esc(T(V.dep[I.tv.d] || V.dep[0], c))}</span><small>${esc(V.quem[S % V.quem.length])}</small></div><p>${esc(cap(base(I.a, I.b).p.replace(/[“”]/g, '')))}</p>`,
    () => `<div class="iv-q sol dois">${fig(I)}<b>+</b>${A.coisa(I.tv.b)}</div><p><b>E não é só isso!</b> Ligando agora, você leva também: ${esc(O[I.tv.b].b.charAt(0).toLowerCase() + O[I.tv.b].b.slice(1))}.</p>`,
    () => `<div class="iv-q pre"><s>${esc(B.fmt(pr * 4))}</s><b>${esc(B.fmt(pr))}</b><em>Ligue agora!</em><small>${esc(V.letra)}</small></div><p>${['Ligue já. Nossas atendentes estão acordadas, coitadas.', 'Ligue já. A Sandra atende. É só a Sandra.', 'Ligue já. Se der ocupado, somos nós ligando para nós.', 'Ligue já. Quem ligar depois paga o mesmo, mas com vergonha.'][S % 4]}</p>`,
    () => `<div class="iv-q fim"><b>${I.tv.lg}</b><span>ligações</span>${caixinhas(I.tv.vd, I.tv.q)}</div><p>${esc(tvRes(G, I))} ${esc(saldo(I.tv.v))}</p>`
  ];
  const k = Math.min(QT, CENAS - 1), fim = k === CENAS - 1;
  return { title: 'Três da manhã', top: `<section class="iv-tv" aria-live="polite"><div class="iv-tela"><i class="iv-hora">${esc(V.hora[S % V.hora.length])}</i>${q[k]()}</div><div class="iv-pe" aria-hidden="true">${Array.from({ length: CENAS }, (_, z) => `<i${z <= k ? ' class="v"' : ''}></i>`).join('')}</div></section>`,
    items: fim ? [{ icon: '🔁', t: 'Passar de novo', s: 'Para mostrar a alguém', fn: () => { QT = 0; UI().refresh(); topo(); } }, { icon: '📓', t: 'Desligar a televisão', s: I.cx ? `${I.cx === 1 ? 'Sobrou 1 caixa' : `Sobraram ${I.cx} caixas`} na sala` : 'Não sobrou nada em casa', fn: () => { QT = 0; UI().back(); topo(); } }]
      : [{ icon: '▶️', t: 'Continuar', s: `Cena ${k + 1} de ${CENAS}`, hot: true, fn: () => { if (B.sfx) B.sfx(k + 1 === CENAS - 1 ? 'coin' : 'pop'); if (k + 1 === CENAS - 1) return conta(); QT = k + 1; UI().refresh(); } }, { icon: '⏭️', t: 'Quanto vendeu?', s: 'Pular para o fim', fn: conta }] };
};

// ---------- o caderno ----------
const CAR = (G, I) => [I.fc != null ? ['Feira de ciências', 'v'] : 0, I.vd && !I.tv ? ['Vendida na feira', 'v'] : 0, I.tv ? ['Passou na TV', 'z'] : 0, I.pt ? (G.year > I.pt.y + VALE ? ['Patente vencida', 'c'] : ['Patenteada', 'r']) : 0, I.ng ? ['Indeferida', 'c'] : 0, I.gv && !I.vz ? ['Gaveta', 'c'] : 0, I.vo ? ['Essencial', 'r'] : 0].filter(Boolean).slice(-3);
const papel = (G, I, bate) => `<div class="iv-pp"><small>${I.pt ? 'PATENTE ' + esc(I.pt.n) : 'PEDIDO DE PATENTE'}</small>${fig(I, { r: 0.8 })}<h4>${esc(cap(nome(I)))}</h4><p>Para que serve: ${I.pt ? `“${esc(I.pt.s)}”` : '“?”'}</p><b class="iv-car ${I.pt ? 'r' : 'c'}${bate ? ' bate' : ''}">${I.pt ? 'Concedida' : 'Indeferido'}</b></div>`;
const pag = (G, I) => `<div class="iv-pg"><small>${I.au ? esc(I.au[0]) + ', ' : ''}${I.y}${I.ag != null && !I.au ? ` · ${B.anos(I.ag)}` : ''}</small><h4>${esc(cap(nome(I)))}</h4>${fig(I, { r: 0.82 })}<div class="iv-cars">${CAR(G, I).map((x, k) => `<b class="iv-car ${x[1]} g${k}">${esc(x[0])}</b>`).join('')}</div><p>${esc(base(I.a, I.b).p)}</p></div>`;
const vida = (G, I) => {
  const L = []; if (I.te) L.push(`Primeira vítima: ${I.te[0]}.`); if (I.fc != null) L.push(`Feira de ciências: nota ${I.fc}, com ${I.pf[1] === 'm' ? 'o professor' : 'a professora'} ${I.pf[0]}.`); if (I.vd) L.push(`${I.vd === 1 ? 'Uma pessoa levou' : `${I.vd} pessoas levaram`} para casa.`);
  if (I.cx) L.push(`${I.cx === 1 ? 'Uma caixa continua' : `${I.cx} caixas continuam`} na sala.`); if (I.pt) L.push(G.year > I.pt.y + VALE ? `A patente venceu em ${I.pt.y + VALE}.` : `A patente vale até ${I.pt.y + VALE}.`); if (I.cop) L.push(`Copiaram. A cópia se chama “${I.cop}”.`); if (I.vo) L.push(`Em ${I.vo}, o mundo precisou dela.`);
  return L;
};
const verPag = i => () => {
  const G = B.G, I = acha(G, i); if (!I) return null; const e = estado(G, I), it = [], a = G.me.age, preso = fora(G);
  it.push({ html: `<div class="iv-md ${e}"><b>${esc(X.MUNDO[e])}</b>${vida(G, I).map(t => `<span>${esc(t)}</span>`).join('')}</div>` });
  if (a >= 18 && !preso) it.push(...caminhos(G, I));
  if (I.tv) it.push({ icon: '📺', t: 'Rever o comercial', s: 'Três da manhã, outra vez', go: true, fn: () => { QT = 0; UI().push(verTV(I.i)); } });
  if (a >= 6) it.push({ icon: '🏷️', t: 'Dar outro nome', s: I.nm ? 'Trocar outra vez' : 'O nome é seu, se quiser outro', fn: () => age(() => batiza(G, I)) });
  if (I.r) it.push({ note: I.r > 0 ? `Já rendeu ${B.fmt(I.r)}, descontado o que custou.` : `Até hoje, custou ${B.fmt(-I.r)}. Invenção é assim.` });
  return { title: `Página ${G.iv.l.indexOf(I) + 1}`, top: pag(G, I), items: it };
};
const batiza = async (G, I) => { const n = await UI().ask('Dar outro nome', `Hoje se chama ${nome(I)}.`, nome(I), { max: 26, icon: '🏷️', ok: 'Batizar' }), v = String(n || '').trim().replace(/\s+/g, ' ').replace(/^(o|a|os|as) (?=\S)/i, ''); if (!v || v === nome(I)) return null; const i = await UI().modal({ icon: '🏷️', title: v, text: 'E como se fala?', choices: [{ t: `O ${v}`, cls: ' ' }, { t: `A ${v}`, cls: ' ' }] }); I.nm = cap(v); I.na = i === 1 ? 'a' : 'o'; return { t: `Agora se chama ${I.nm}. A etiqueta velha foi por baixo.`, icon: '🏷️', toast: true, nolog: true, keep: true }; };
const linhaCad = (G, I) => ({ icon: A.par(I.a, I.b, { r: 1 }), bg: '#fbf4e2', t: nome(I), s: `${I.au ? I.au[0].split(' ')[0] + ', ' : ''}${I.y} · ${X.MUNDO[estado(G, I)]}`, go: true, hot: pede(G, I), fn: () => UI().push(verPag(I.i)) });
const herdeiros = G => B.npcs(['filho', 'neto', 'enteado', 'sobrinho']).filter(p => p.age >= 6 && !p.away && p.first);
const verCaderno = () => {
  const G = B.G; if (!tem(G)) return { title: 'Caderno de invenções', items: [{ empty: X.VAZIO }] }; const L = G.iv.l.slice().reverse(), M = L.filter(I => !I.au), F = L.filter(I => I.au), it = [];
  if (M.length) it.push({ h: 'Suas', r: String(M.length) }, ...M.map(I => linhaCad(G, I))); if (F.length) it.push({ h: 'De outras mãos', r: String(F.length) }, ...F.map(I => linhaCad(G, I)));
  if (!G.iv.dn && G.me.age >= 25 && M.length >= 2 && !fora(G) && herdeiros(G).length) it.push({ h: 'O caderno' }, { icon: '🎁', t: 'Passar o caderno adiante', s: 'Emprestado. Ou quase', fn: () => age(() => passa(G)) }); else if (G.iv.dn) it.push({ note: `O caderno dorme na casa de ${esc(G.iv.dn[0])}. Você visita os dois e leva as páginas novas.` });
  return { title: 'Caderno de invenções', items: it };
};
// passa para um filho, e ele desenha a primeira página dele
const passa = async G => {
  const L = herdeiros(G).slice(0, 5), j = await UI().modal({ icon: '📓', title: 'Passar o caderno', text: 'Para quem?', choices: L.map(p => ({ t: `${p.first}, ${B.anos(p.age)}`, cls: ' ' })).concat({ t: 'Ainda não' }), plain: true }), p = L[j]; if (!p) return null;
  const s = st(G), us = new Set(s.l.map(I => chave(I.a, I.b))); let a, b, k = 0; do { [a, b] = B.shuffle(X.IDS); } while ((us.has(chave(a, b)) || !X.PAR[chave(a, b)]) && k++ < 60);
  const I = { i: ++s.k, a, b, y: G.year, s: B.rand(1, 99999), r: 0, au: [p.first, p.g], kd: 1, gv: 1 }; destino(G, I); s.l.push(I); poda(s); s.dn = [p.first, G.year]; B.bond(p, 14); B.stat('hap', 6);
  const t = T(fp('dar', X.DAR), Object.assign(ctx(G, I), { K: p.first })); diz(G, t, 'good', 'O caderno de invenções'); return { html: `<div class="iv-res kd">${fig(I)}</div><p>${esc(t)}</p>`, title: `A página de ${p.first}`, keep: true, c: 'good' };
};
IV.caderno = verCaderno;

B.addMenu('acts', { id: 'iv_bancada', order: 47.5, min: 6, grupo: 'passa', cond: G => !!G.me && !fora(G), item: G => {
  const s = G.iv, m = s && s.m, L = (s && s.l) || [], p = L.find(I => pede(G, I));
  return { icon: '🪛', t: 'Bancada de gambiarras', s: p ? `O mundo está pedindo ${art(p)} “${nome(p)}”` : m && m.f ? `Em cima da mesa: ${base(m.f[0], m.f[1]).n}` : L.length ? `${L.length === 1 ? 'Uma invenção' : `${L.length} invenções`} no caderno` : 'Junte duas coisas que não têm nada a ver', go: true, hot: !!p, busca: 'invencao inventar invento gambiarra oficina patente feira comercial madrugada caderno juntar maluca professor pardal', fn: () => UI().push(verMesa) };
} });

// ======================================================================
// A VOLTA (três cenas na vida, no máximo, com oito anos entre uma e outra)
// ======================================================================
const quieto = G => fora(G) || G.me.age < 7 || luto(G) || (B.anoCheio && B.anoCheio(G)) || (G._queue && G._queue.length > 1);
const vale = (G, I) => !!I.pt && G.year <= I.pt.y + VALE;
const motivo = (G, I) => { const Z = base(I.a, I.b); if (Z.f) return Z.f; const L = O[I.a].f.concat(O[I.b].f); return fp('mo_' + I.a + I.b, L); };
const PAPEL = (G, I) => { const k = I.au ? 0 : vale(G, I) ? 'ok' : I.pt ? 'fim' : I.cx ? 'cx' : I.gv ? 'gv' : '', m = I.cx > 1; return k === 0 ? '' : T(fp('pap' + k, X.PAPEL[k]), { ate: I.pt ? I.pt.y + VALE : 0, cxs: m ? `as ${I.cx} caixas` : 'a caixa', Elas: m ? 'Elas pareciam' : 'Ela parecia', altas: m ? 'altas' : 'alta' }); };
const mostra = (G, I) => {
  const c = ctx(G, I, { pq: motivo(G, I) }); let t;
  if (I.fc != null && !I.au && G.year - I.y >= 12 && I.pf) { const ip = I.pf[2] + G.year - I.y; const e = I.pf[1] === 'm' ? 'ele' : 'ela'; if (ip <= 101) t = T(fp('vpf', X.VOLTAPROF), Object.assign(c, { prof: (I.pf[1] === 'm' ? 'o professor ' : 'a professora ') + I.pf[0], Prof: (I.pf[1] === 'm' ? 'O professor ' : 'A professora ') + I.pf[0], ip, nt: I.fc, pv: I.fc === 10 ? 'ganhado a fita e sumido no fundo de um armário' : 'ficado atrás de um vulcão de bicarbonato', dei: I.fc === 10 ? `“Eu dei dez”, disse ${e}, na televisão. “E olha que eu fiquei com medo.”` : `“Eu dei ${I.fc}”, disse ${e}, na televisão. “Era para dar dez. Eu fiquei com medo.”` })); }
  if (!t && I.au) t = T(I.kd ? fp('vkd', X.VOLTAKD) : fp('vfa', X.VOLTAFAM), Object.assign(c, { au: I.au[0] })); if (!t) t = T(fp('vol', X.VOLTA), c); const p = PAPEL(G, I); return p ? t + ' ' + p : t;
};
const pronta = G => G.iv.l.find(I => !I.vo && I.yv && G.year >= I.yv && G.year - I.y >= 3);
const poe = (G, v) => { B.earn(v); return B.fmt(v); };
const doC = c => acha(B.G, c.i);
B.ev({
  id: 'iv_volta', min: 7, p: 0, once: false, icon: '🪛', dx: (G, c) => { const I = c && doC(c); return I ? nome(I) : 'A gambiarra que voltou'; }, title: (G, c) => c.h,
  cond: G => tem(G) && !fora(G) && !!pronta(G),
  setup: G => { const I = pronta(G); if (!I) return null; const t = mostra(G, I); I.vo = G.year; I.vz = 1; return { i: I.i, t, h: fp('vt', X.VT), l: P(I.e === 'O' ? B.rand(1500, 3800) * 1000 : B.rand(24, 82) * 1000), g: P(B.rand(7, 26) * 1000) }; },
  text: (G, c) => c.t,
  choices: [
    { t: (G, c) => `Vender a patente por ${B.fmt(c.l)}`, cond: (G, c) => { const I = doC(c); return !!I && vale(G, I) && G.me.age >= 18; }, fx: (G, c) => { const I = doC(c); I.r = (I.r || 0) + c.l; I.pt.v = 1; const s = poe(G, c.l); B.stat('hap', 14); if (I.e === 'O') B.memory(`${cap(art(I))} “${nome(I)}” ${art(I).length > 1 ? 'mudaram' : 'mudou'} a sua vida`, '🪛'); return { t: I.e === 'O' ? `Você assinou por ${s} e perguntou se podia ficar com a caneta. Podia. ${B.rico(G) ? 'Foi da caneta que você falou no jantar.' : 'Na volta para casa, passou no mercado e não olhou preço de nada. Voltou com um queijo.'}` : T(fp('vep', X.VENDEU.p), ctx(G, I, { s })), c: 'good big' }; } },
    { t: 'Ficar com a patente e receber todo ano', cond: (G, c) => { const I = doC(c); return !!I && vale(G, I) && G.me.age >= 18 && G.year < I.pt.y + VALE - 1; }, fx: (G, c) => { const I = doC(c), n = I.pt.y + VALE - G.year; I.ry = Math.round(B.real(c.l) * 1.35 / Math.max(3, n)); B.stat('hap', 9); return { t: `Todo janeiro pinga ${B.fmt(P(I.ry))}, até ${I.pt.y + VALE}. No primeiro depósito, a descrição dizia só: “gambiarra”.`, c: 'good' }; } },
    { t: (G, c) => { const I = doC(c); return I && I.cx === 1 ? 'Vender a caixa que sobrou' : `Vender as ${I ? I.cx : 0} caixas da sala`; }, cond: (G, c) => { const I = doC(c); return !!I && I.cx > 0 && G.me.age >= 18; }, fx: (G, c) => { const I = doC(c), n = I.cx, v = Math.round(n * precoUn(I) * 2.2); I.cx = 0; I.vd = (I.vd || 0) + n; I.r = (I.r || 0) + v; const s = poe(G, v); B.stat('hap', 8); return { t: n === 1 ? `A última caixa saiu por ${s}, para um colecionador de luva branca. Ele não quis abrir. Você avisou que era melhor mesmo.` : T(fp('vec', X.VENDEU.c), ctx(G, I, { s, cx: n })), c: 'good' }; } },
    { t: 'Abrir a gaveta na frente das câmeras', cond: (G, c) => { const I = doC(c); return !!I && !vale(G, I) && !I.cx && I.gv && !I.au && G.me.age >= 18; }, fx: (G, c) => { const I = doC(c); I.r = (I.r || 0) + c.g; const s = poe(G, c.g); B.fame(2); B.stat('hap', 8); return { t: T(fp('veg', X.VENDEU.g), ctx(G, I, { s })), c: 'good' }; } },
    { t: 'Assinar o contrato', cond: (G, c) => { const I = doC(c); return !!I && !!I.au && !I.kd && !vale(G, I) && !I.cx && G.me.age >= 18; }, fx: (G, c) => { const I = doC(c); I.r = (I.r || 0) + c.g; const s = poe(G, c.g); B.stat('hap', 9); return { t: `No campo “inventor”, você escreveu ${I.au[0]}, devagar, com a letra mais bonita que tem. Pagaram ${s}. A caneta era boa. Você ficou com ela.`, c: 'good' }; } },
    { t: 'Dar uma entrevista', fx: (G, c) => { const I = doC(c); B.fame(G.fame > 40 ? 1 : 3); B.stat('hap', 7); return { t: I.au ? T(fp('en' + (I.kd ? 'k' : 'f'), I.kd ? X.ENTKD : X.ENTFAM), { au: I.au[0] }) : fp('ent', [`Perguntaram qual tinha sido a inspiração. Você respondeu a verdade: “eram as duas coisas que estavam na mesa”. Virou frase de caneca.`, `Você explicou tudo em quarenta minutos. Foram ao ar seis segundos, e neles você diz “fita isolante”.`, `O repórter quis saber se você já imaginava. Você disse que sim. Na sala, alguém da família tossiu.`, `Pediram para você inventar outra ali, na hora. Você olhou em volta, pegou o microfone e uma maçã. Cortaram para o intervalo.`]), c: 'good' }; } },
    { t: () => ['Comprar uma e não dizer nada', 'Entrar e comprar uma, como qualquer um', 'Pedir uma para ver de perto e levar'][B.G.year % 3], fx: (G, c) => { const I = doC(c); const v = precoUn(I); if (G.me.age >= 18 && G.money >= v) B.money(-v); B.stat('hap', 6); B.karma(2); return { t: fp('cal', [`Você entrou na loja, pagou o preço inteiro e pediu para embrulhar. “É para presente?” Era.`, `A vendedora explicou as funções. Você ouviu até o fim, com muita atenção. Ela esqueceu uma, e você deixou passar.`, `Você comprou, levou para casa e pôs do lado da original. São iguais. A original faz mais barulho.`]), c: 'good' }; } }
  ]
});
B.ev({
  id: 'iv_cliente', min: 18, p: 0, once: false, icon: '✉️', dx: 'A única pessoa que usa', title: 'Remetente desconhecido',
  cond: G => tem(G) && !fora(G) && G.iv.l.some(cabeCli(G)),
  setup: G => { const I = G.iv.l.find(cabeCli(G)); if (!I) return null; marca(I, 'cli'); const g = B.chance(0.5) ? 'f' : 'm', q = (g === 'f' ? 'Dona ' : 'Seu ') + B.freshName(g, G.country); let cid = ''; try { const L = (B.COUNTRIES[G.country] || {}).cities || []; cid = B.pick(L.filter(x => typeof x === 'string' && x !== G.city)) || ''; } catch (e) { } return { i: I.i, q, g, t: T(fp('cli', X.CLIENTE), ctx(G, I, { Cq: q, cid: cid || 'longe daqui', y2: I.y + 1, an2: B.anos(G.year - I.y - 1) })) }; },
  text: (G, c) => c.t,
  choices: [
    { t: 'Fazer a pecinha e mandar', fx: (G, c) => { const v = P(60); if (G.money >= v) B.money(-v); B.stat('hap', 7); B.karma(4); return { t: `Você passou o domingo refazendo uma peça que ninguém mais no mundo sabe fazer. Um mês depois chegou um pote de doce, sem remetente. Era de ${c.q}. O doce tinha a mesma cor da pecinha.`, c: 'good' }; } },
    { t: 'Entregar em pessoa', fx: (G, c) => { const v = P(240); if (G.money >= v) B.money(-v); B.stat('hap', 10); B.karma(5); const I = doC(c); return { t: `${c.q} abriu a porta e não fez pergunta nenhuma. ${T('{N} {estava|estavam} na sala, no lugar da televisão, com um paninho de crochê por cima.', ctx(G, I))} Vocês tomaram café olhando.`, c: 'good' }; } },
    { t: 'Mandar outra, novinha', cond: (G, c) => { const I = doC(c); return !!I && I.cx > 0; }, fx: (G, c) => { const I = doC(c); I.cx--; B.stat('hap', 6); B.karma(4); return { t: `Você mandou uma caixa fechada. Voltou pelo correio, com um bilhete educado: “Muito obrigad${c.g === 'f' ? 'a' : 'o'}, mas a minha já me conhece”. Junto, a pecinha quebrada, para conserto.`, c: 'good' }; } }
  ]
});
function cabeCli(G) { return I => I.e === 'N' && !I.au && I.vd > 0 && G.year - I.y >= 9 && !usou(I, 'cli') && G.me.age >= 18; }
const rival = G => { const r = G.rv && G.rv.id && G.rv.o && B.npc(G.rv.id); return r && r.alive ? r : null; };
function cabeCop(G) { return I => I.e === 'A' && !I.au && I.vz && !I.cop && G.year < I.yf && G.year - I.y >= 1 && G.me.age >= 18; }
B.ev({
  id: 'iv_copia', min: 18, p: 0, once: false, icon: '👯', dx: 'A cópia', title: 'Você já viu isso antes',
  cond: G => tem(G) && !fora(G) && G.iv.l.some(cabeCop(G)),
  setup: G => { const I = G.iv.l.find(cabeCop(G)); if (!I) return null; const r = rival(G), n = B.pick(X.NOVACOPIA).replace('{n}', nome(I)), q = r ? r.first : 'uma empresa com nome de duas letras', w = B.rand(18, 90) * 1000; I.cop = n;
    return { i: I.i, r: r ? r.id : 0, q, n, v: P(B.rand(9, 26) * 1000), t: r ? `Na propaganda do ônibus, ${r.first}, de braços cruzados, ao lado de um cartaz: “${n}. Uma ideia de ${r.first}”. É igual ${T('{dn}', ctx(G, I)).replace(/^D/, 'a').replace(/^a(o|os) /, 'a$1 ').replace(/^aa/, 'à')}. Vendeu ${B.num(w)} em um mês. A fita isolante da foto é a sua.` : `No supermercado, uma pilha até o teto: “${n}”, de uma empresa com nome de duas letras. É igual ${T('{dn}', ctx(G, I)).replace(/^D/, 'a').replace(/^aa/, 'à')}, sem a fita isolante. Vendeu ${B.num(w)} em um mês.` }; },
  text: (G, c) => c.t,
  choices: [
    { t: 'Procurar a Justiça', fx: (G, c) => { const I = doC(c), ok = vale(G, I); if (c.r) B.bond(B.npc(c.r), -8); if (ok) { I.r = (I.r || 0) + c.v; const s = poe(G, c.v); B.stat('hap', 9); return { t: `A juíza pediu para ver a patente. Leu, olhou para as duas e disse: “A verdadeira é a que dá medo”. Você recebeu ${s}.`, c: 'good' }; } const v = Math.min(P(1800), Math.max(0, G.money)); B.money(-v); B.stat('hap', -4); return { t: `A juíza perguntou pela patente. Você mostrou um guardanapo. Ela achou o desenho muito bom. O advogado custou ${B.fmt(v)}.`, c: 'bad' }; } },
    { t: 'Comprar uma e desmontar', fx: (G, c) => { const I = doC(c), v = precoUn(I); if (G.money >= v) B.money(-v); B.stat('hap', 4); B.stat('int', 1); return { t: 'Por dentro, no lugar da fita isolante, tinha uma peça de verdade, moldada, com número de série. Copiaram a fita. Alguém recebeu salário para desenhar a sua fita.', c: '' }; } },
    { t: 'Mandar parabéns, com a data da sua', fx: (G, c) => { const I = doC(c); B.stat('hap', 5); B.karma(3); if (c.r) { B.bond(B.npc(c.r), 6); return { t: `Você mandou um cartão: “Ficou ótima. A minha é de ${I.y}”. ${c.q} respondeu com uma caixa e três palavras: “Eu sei. Desculpa.”`, c: 'good' }; } return { t: `Você mandou um cartão: “Ficou ótima. A minha é de ${I.y}”. A empresa respondeu com um cupom de cinco por cento.`, c: '' }; } }
  ]
});

// ---------- o ano ----------
B.on('year', G => {
  if (!tem(G) || G.dead) return; const s = G.iv;
  for (const I of s.l) if (I.ry && I.pt) { if (G.year > I.pt.y + VALE) delete I.ry; else { const v = P(I.ry); B.earn(v); I.r = (I.r || 0) + v; } }
  // ninguém espera a volta para sempre: preso, em luto ou em ano cheio, ela fica para o ano seguinte
  if (!quieto(G) && (s.np || 0) < 3 && G.year - (s.up || -99) >= 8) for (const id of ['iv_volta', 'iv_copia', 'iv_cliente']) { const e = B.EVENTS.find(x => x.id === id); if (!e.cond(G) || (id !== 'iv_volta' && !B.chance(0.3))) continue; if (B.fireEvent(e)) { s.up = G.year; s.np = (s.np || 0) + 1; return; } }
  // passou da conta: a volta vira uma linha
  if ((s.np || 0) >= 3 && !fora(G) && !luto(G) && G.year - (s.ul || -99) >= 5) { const I = pronta(G); if (I) { I.vo = G.year; I.vz = 1; s.ul = G.year; diz(G, `${motivo(G, I)} ${T(fp('dep3', X.DEPOIS), ctx(G, I))}`, 'good', nome(I)); return; } }
  if (fora(G) || luto(G) || G.year - (s.ul || -99) < 4 || !B.chance(0.3)) return;
  const L = []; for (const I of s.l) { const e = estado(G, I); if (I.cx >= 3 && !usou(I, 'cx') && G.year > I.y) L.push([I, 'cx', X.CASA]); if (e === 'po' && I.vd > 3 && !usou(I, 'po')) L.push([I, 'po', X.PORTA]); if (e === 'pa' && !usou(I, 'pa')) L.push([I, 'pa', X.PAROU]); if (e === 'mo' && !usou(I, 'mo') && G.year > I.y) L.push([I, 'mo', X.MODA]); }
  if (!L.length) return; const [I, k, V] = B.pick(L); B.cor({ k: 'iv_' + k, p: 3, fn: () => { marca(I, k); s.ul = G.year; return { t: T(fp('l' + k, V), ctx(G, I)), c: '' }; } });
}, 63);

// o caderno passa para quem continua a família
B.on('newLife', (G, leg, old) => {
  if (!G) return; const o = leg && old && old.iv; if (!o || !Array.isArray(o.l) || !o.l.length) { delete G.iv; return; }
  const eu = [B.name(old.me), old.me.g], nota = I => (I.vo ? 1 : 4) + (I.cx ? 3 : 0) + (I.fc != null ? 2 : 0) + (I.nm ? 1 : 0) + (I.e === 'C' || I.e === 'O' ? 3 : 0);
  let l = o.l.map(I => { const J = JSON.parse(JSON.stringify(I)); if (!J.au) J.au = eu; else if (J.kd && J.au[0] === G.me.first) { delete J.au; delete J.kd; } return J; }); const f = l.slice().sort((x, y) => nota(y) - nota(x)).slice(0, 8); l = l.filter(I => f.includes(I)); G.iv = { v: 1, k: o.k || l.length, l };
}, 60);

// o popup nasce com texto simples (é o que fica salvo); o desenho entra na hora de mostrar
const pop0 = B.popup;
B.popup = function (d) { if (d && !d.html && d.ctx && /^iv_/.test(d.ev || '')) { try { const I = acha(B.G, d.ctx.i); if (I) { d.html = `<div class="iv-pop${d.ev === 'iv_volta' ? ' ouro' : ''}">${fig(I)}<b>${esc(cap(nome(I)))}</b><small>${I.y}</small></div><p>${esc(d.text)}</p>`; d.icon = ''; } } catch (e) { console.error('invenção', e); } } return pop0.apply(this, arguments); };

if (B.sys.descoberta) B.sys.descoberta.add({ id: 'iv', de: ['acts', 'iv_bancada'], tela: /^Bancada de gambiarras$/, ja: tem, ok: G => (G.me.age < 6 ? 0 : G.me.age < 14 ? 2 : (G.me.int || 0) >= 65 || G.me.age >= 60 ? 2 : 1), t: X.CONVITE });
{ const AC = B.sys.ach; if (AC && AC.ALL) [
  ['iv_uma', '🪛', 'Fita isolante', 'Leve uma gambiarra até o fim', G => tem(G) && G.iv.l.some(I => !I.au)],
  ['iv_tv', '📺', 'Ligue agora', 'Anuncie uma invenção às três da manhã', G => tem(G) && G.iv.l.some(I => I.tv && !I.au)],
  ['iv_volta', '⏳', 'Era cedo demais', 'Veja o mundo precisar de uma invenção que ele tinha recusado', G => tem(G) && G.iv.l.some(I => I.vo)]
].forEach(([id, icon, n, d, chk]) => { if (!AC.ALL.some(a => a.id === id)) AC.ALL.push({ id, icon, n, d, chk, death: false }); }); }

// ======================================================================
B.css(`
.iv-svg{display:block;width:100%;height:auto;overflow:visible}
.iv-b{margin:4px 0 12px;padding:10px 10px 12px;border-radius:var(--r);background:light-dark(#d9a56c,#6d4a2c);background-image:repeating-linear-gradient(0deg,rgba(60,30,8,.09) 0 2px,transparent 2px 34px);border-bottom:7px solid light-dark(#a9743f,#472d18)}
.iv-dz{margin:0 0 8px;font:600 19px/1.25 var(--f-t);text-align:center;color:light-dark(#3b2411,#fff1dd)}
.iv-m{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.iv-m button{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:2px;padding:6px 0 8px;border-radius:16px;background:#fff8ea;color:#33241a;box-shadow:0 3px 0 rgba(60,30,8,.28);transition:transform .12s}
.iv-m button svg{width:min(100%,96px)}.iv-m button span{font-size:13px;font-weight:700;line-height:1.15;text-align:center;letter-spacing:-.02em;overflow-wrap:anywhere}
.iv-m button:active{transform:translateY(2px)}.iv-m button.on{background:#ffe48f;transform:translateY(-5px) rotate(-2deg);box-shadow:0 9px 0 rgba(60,30,8,.2),0 0 0 3px #ff5a4e}
.iv-caixa{position:relative;margin:4px 0 12px}
.iv-cxd{position:relative;padding:14px 14px 12px;border-radius:14px;background:#ffd95e;color:#2b2230;text-align:center;border:3px solid #2b2230;box-shadow:0 6px 0 #2b2230;overflow:hidden}
.iv-cxd:before{content:'';position:absolute;inset:0;background:repeating-conic-gradient(from 0deg at 50% 38%,rgba(255,255,255,.42) 0 9deg,transparent 9deg 18deg)}
.iv-cxd>*{position:relative}.iv-cxd svg{width:min(68%,232px);margin:0 auto}
.iv-cxd h4{margin:4px 0 2px;font:700 26px/1.1 var(--f-t);text-wrap:balance;overflow-wrap:anywhere}.iv-cxd p{margin:0 auto;font-size:16.5px;font-weight:700;line-height:1.35;max-width:300px;text-wrap:balance}.iv-cxd small{display:block;margin-top:8px;font-size:12.5px;line-height:1.3;font-weight:600;color:#5b4310}
.iv-novo{position:absolute!important;z-index:1;right:10px;top:12px;padding:6px 9px;border-radius:9px;background:#d5342a;color:#fff;font:700 14px var(--f-t);font-style:normal;transform:rotate(10deg);border:2px solid #2b2230}
.iv-voa{position:absolute;inset:0;z-index:3;pointer-events:none}.iv-voa span{position:absolute;top:14%;width:38%;opacity:0}.iv-voa span:first-child{left:0}.iv-voa span:last-child{right:0}
.iv-t{margin:4px 0 6px;padding:10px 14px 14px;border-radius:var(--r);background:var(--bg2);border:1px solid var(--line)}.iv-tf{width:min(46%,170px);margin:0 auto;padding:6px;border-radius:16px;background:#fbf4e2}
.iv-t h4{margin:8px 0 4px;font:600 21px/1.15 var(--f-t);text-align:center;text-wrap:balance;overflow-wrap:anywhere}.iv-t>p{margin:0 0 10px;font-size:16.5px;line-height:1.42;text-align:center;text-wrap:pretty}
.iv-diz{display:flex;align-items:center;gap:10px}.iv-av{flex:none;width:54px;height:54px;border-radius:50%;overflow:hidden;display:grid;place-items:center;font-size:32px;background:var(--card)}.iv-av svg{width:100%;height:100%}
.iv-diz p{position:relative;flex:1;margin:0;padding:8px 12px;border-radius:14px;background:var(--card);border:1px solid var(--line);font-size:15.5px;line-height:1.35}.iv-diz p b{display:block;font-size:13px;color:var(--tx2)}
.iv-res{position:relative;width:min(62%,200px);margin:0 auto 10px;padding:6px;border-radius:16px;background:#fbf4e2}.iv-res.kd{filter:saturate(1.3) contrast(1.05);transform:rotate(-3deg)}
.iv-cxs{display:flex;flex-wrap:wrap;justify-content:center;gap:4px;max-width:236px;margin:0 auto 10px}.iv-cxs i{width:16px;height:16px;border-radius:4px;border:2px solid var(--tx2);opacity:.55}.iv-cxs i.v{background:#2ec27e;border-color:#1b8a56;opacity:1}
.m-x .iv-sal{margin:8px 0 0;font-size:14px;font-weight:700;color:var(--tx2)}.m-x .iv-fala{margin:10px 0 0;padding:8px 12px;border-radius:14px;background:var(--bg2);font-size:15.5px}.iv-fala b{display:block;font-size:13px;color:var(--tx2)}
.iv-fita{position:absolute;right:-16px;bottom:6px;padding:5px 9px;border-radius:8px;background:#c9ced6;color:#2b2230;font:700 14px var(--f-t);transform:rotate(-8deg);border:2px solid #2b2230}.iv-fita.n1{background:#ffd0e0}.iv-fita.n2{background:#ffc83d}
.iv-pp,.iv-pg{position:relative;margin:4px 0 12px;padding:14px 14px 16px;background:#fbf6e6;color:#2b2420;text-align:center;border-radius:6px;box-shadow:0 1px 0 #cfc4a6,0 6px 16px rgba(30,20,0,.2)}
.iv-pg{background-image:linear-gradient(rgba(77,124,254,.13) 1px,transparent 1px),linear-gradient(90deg,rgba(77,124,254,.13) 1px,transparent 1px);background-size:20px 20px;padding-left:30px}.iv-pg:before{content:'';position:absolute;left:18px;top:0;bottom:0;border-left:2px solid rgba(255,90,78,.45)}
.iv-pp small,.iv-pg small{display:block;font-size:12.5px;font-weight:700;letter-spacing:.02em;color:#6f6350}.iv-pp svg{width:min(56%,180px);margin:6px auto}.iv-pg svg{width:min(64%,214px);margin:4px auto}
.iv-pp h4,.iv-pg h4{margin:4px 0;font:700 23px/1.12 var(--f-t);text-wrap:balance;overflow-wrap:anywhere}.iv-pp p,.iv-pg p{margin:4px 0 0!important;font-size:15px;line-height:1.35}.iv-pp{border:2px solid #2b2420;padding-bottom:52px}
.iv-cars{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin:2px 0 11px}.iv-car{display:inline-block;padding:3px 9px;border:3px solid;border-radius:7px;font:700 15px var(--f-t);text-transform:uppercase;letter-spacing:.03em;opacity:.86;transform:rotate(-6deg)}
.iv-car.g1{transform:rotate(4deg)}.iv-car.g2{transform:rotate(-2deg)}.iv-car.r{color:#c62f28}.iv-car.v{color:#12805c}.iv-car.z{color:#3559c9}.iv-car.c{color:#6b6473}.iv-pp .iv-car{position:absolute;right:12px;bottom:8px;font-size:21px;transform:rotate(-9deg)}
.iv-md{margin:0 0 8px;padding:10px 14px;border-radius:14px;background:var(--bg2);display:flex;flex-direction:column;gap:3px;font-size:14.5px;line-height:1.35}.iv-md b{font:600 18px var(--f-t)}.iv-md.pe b,.iv-md.vo b,.iv-md.mo b{color:light-dark(#08714f,#45d6a2)}.iv-md span{color:var(--tx2)}
.iv-tv{margin:4px 0 12px;padding:12px 12px 8px;border-radius:22px;background:#4a3527;box-shadow:inset 0 0 0 3px #2b1d13}
.iv-tela{position:relative;border-radius:18px;background:#1b1830;color:#fff;overflow:hidden;text-align:center;padding-bottom:12px}.iv-tela:after{content:'';position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(0,0,0,.13) 0 1px,transparent 1px 4px)}
.iv-tela>p{margin:10px 14px 0;font-size:18px;font-weight:700;line-height:1.3;min-height:3.95em;text-wrap:balance}.iv-hora{position:absolute;z-index:2;left:10px;top:9px;font:700 13px var(--f-t);font-style:normal;padding:2px 7px;border-radius:6px;background:rgba(0,0,0,.62)}
.iv-q{height:224px;display:flex;align-items:center;justify-content:center;gap:6px;padding:28px 12px 6px;color:#2b2230}.iv-q svg{height:100%;width:auto;max-width:78%}
.iv-q.pb{background:#cfcfcf;filter:grayscale(1) contrast(1.15)}.iv-ator{height:150px;width:150px}.iv-cs{height:112px;width:112px}
.iv-q.sol{background:repeating-conic-gradient(from 0deg at 50% 55%,#ffd95e 0 10deg,#ffb52e 10deg 20deg)}.iv-q.dois svg{max-width:44%;height:auto;width:44%}.iv-q.dois b{font:700 40px var(--f-t)}
.iv-q.dep{flex-direction:column;background:#bfe6e0;font:600 22px/1.25 var(--f-t);text-wrap:balance}.iv-q.dep small{font:700 14px var(--f-b)}
.iv-q.pre{height:auto;min-height:224px;padding:36px 12px 10px;flex-direction:column;gap:0;background:#d5342a;color:#fff}.iv-q.pre s{font-size:19px;font-weight:700}.iv-q.pre b{font:700 46px/1.1 var(--f-t);color:#ffe48f}.iv-q.pre em{font:700 23px var(--f-t);font-style:normal}.iv-q.pre small{margin-top:7px;font-size:12px;line-height:1.25}
.iv-q.fim{flex-direction:column;gap:0;color:#fff}.iv-q.fim b{font:700 60px/1 var(--f-t);color:#ffc83d}.iv-q.fim span{font-weight:700;margin-bottom:12px}.iv-q.fim .iv-cxs{margin:0}
.iv-pe{display:flex;justify-content:center;gap:6px;padding:8px 0 2px}.iv-pe i{width:9px;height:9px;border-radius:50%;background:#7c614c}.iv-pe i.v{background:#ffc83d}
.iv-pop{width:min(50%,158px);margin:0 auto 12px;padding:8px 8px 10px;border-radius:16px;background:#fbf4e2;color:#2b2230;text-align:center}.iv-pop b{display:block;font:700 19px/1.15 var(--f-t);overflow-wrap:anywhere}.iv-pop small{font-weight:700;color:#6f6350}.iv-pop.ouro{background:radial-gradient(circle at 50% 38%,#fff6cf,#ffd45a);box-shadow:0 0 0 3px #d79a1c}
.row .ri .iv-svg{width:38px;height:38px}
@media (max-height:700px){.iv-q{height:176px;padding-top:24px}.iv-q.pre{height:auto;min-height:176px}.iv-ator{height:124px;width:124px}.iv-pop{width:min(40%,124px)}.iv-tf{width:min(38%,130px)}}
@media (prefers-reduced-motion:no-preference){
.iv-gira{transform-box:view-box;transform-origin:50% 41.4%}
.iv-caixa.nova .iv-cxd{animation:ivNasce .5s .62s cubic-bezier(.2,1.6,.4,1) both}.iv-caixa.nova .iv-voa span:first-child{animation:ivEsq .66s ease-in both}.iv-caixa.nova .iv-voa span:last-child{animation:ivDir .66s ease-in both}
.iv-car.bate{animation:ivBate .34s .35s cubic-bezier(.3,1.5,.5,1) both}.iv-q.pb .iv-cs{animation:ivTreme .3s infinite}.iv-q.sol>.iv-svg:first-child{animation:ivPula 1.1s ease-in-out infinite}.iv-q.pre em{animation:ivPula .7s ease-in-out infinite}}
@keyframes ivNasce{from{transform:scale(.2) rotate(-14deg);opacity:0}to{transform:none;opacity:1}}
@keyframes ivEsq{0%{opacity:1;transform:none}60%{opacity:1;transform:translateX(82%) rotate(24deg)}80%{opacity:1;transform:translateX(74%) rotate(-10deg)}100%{opacity:0;transform:translateX(82%) scale(1.5)}}
@keyframes ivDir{0%{opacity:1;transform:none}60%{opacity:1;transform:translateX(-82%) rotate(-24deg)}80%{opacity:1;transform:translateX(-74%) rotate(10deg)}100%{opacity:0;transform:translateX(-82%) scale(1.5)}}
@keyframes ivBate{from{transform:scale(3) rotate(8deg);opacity:0}to{transform:rotate(-9deg);opacity:.86}}
@keyframes ivTreme{50%{transform:translate(2px,-2px) rotate(3deg)}}
@keyframes ivPula{50%{transform:scale(1.06)}}
`);
Object.assign(IV, { st, mesa, junta, testa, cria, feira, comercial, patenteia, guarda, ciencias, vitrine, passa, verTV, verPag, chance, ctx, quieto, pronta, acha });
})();
