/* BoboLife — Grandes aventuras (prefixo xp_): uma história curta, com mochila e alguém da sua vida. Uma por vida, duas no máximo.
   CARREGAR DEPOIS de filme_cena.js, conversa.js, descoberta.js, heirloom.js, sono.js, aventura_arte.js, aventura_txt.js e aventura_txt2.js, ANTES de ese.js.

   Onde: Diversão > Viagens > Grandes aventuras, ou um convite no diário (descoberta.js). Nenhum popup.
   Regras: três histórias por pessoa, sorteadas pela certidão · criança só vai com a escola · oito anos entre uma e outra
   · quem larga no meio volta de onde parou; se o ano virar, a história se resolve sozinha, sem risco · só morre quem escolhe duas vezes o que está avisado.
   O sorteio de dentro da história sai da semente dela: fechar e abrir não muda o que aconteceu.

   G.xp = { d: [as três], h: [{ i, y, a: idade, p: quem foi, f: final, n: quanto já cresceu (0 a 5), k: ano em que contou, s: contou sem quem foi }],
            c: em andamento { i, q: quem, m: [mochila], n: passo, s: cena, v: {}, w: semente, y: ano, f: {efeitos}, u: [cena, escolha, deu certo] },
            z: [vezes que pediram, ano da última], her: { i, de } de quem veio antes }
   B.meta.xp = { história: { final: vezes } } (só o que o jogador viu na tela) */
'use strict';
(function () {
const B = window.B, XP = B && B.sys && B.sys.aventura;
if (!B || !B.on || !XP || !XP.L) return;
const DOM = typeof document !== 'undefined' && !!document.addEventListener, AR = XP.arte, UI = () => B.ui, esc = s => B.esc(s), IT = XP.IT;
const POR = XP.POR = {}; XP.L.forEach(d => { POR[d.id] = d; });
const idade = G => G.me.age, val = (x, c) => (typeof x === 'function' ? x(c) : x);
const hash = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; return h >>> 0; };
const dado = k => hash(k) / 4294967296;
const st = XP.st = G => { const s = G.xp && typeof G.xp === 'object' ? G.xp : (G.xp = {}); if (!Array.isArray(s.d)) s.d = []; if (!Array.isArray(s.h)) s.h = []; if (s.c && !POR[s.c.i]) s.c = null; return s; };
const ve = G => (G && G.xp && typeof G.xp === 'object' ? G.xp : {}), feitas = G => (Array.isArray(ve(G).h) ? ve(G).h : []).filter(h => POR[h.i]);

// ==== GENTE
const pet = p => !!p && p.rel === 'pet', SO1 = ['mae', 'pai', 'padrasto'], CASA = [...SO1, 'avo'];
const meu = p => (pet(p) || ['colega', 'conhecido', 'chefe'].includes(p.rel) ? p.first : `${B.gp(p, 'seu', 'sua')} ${B.relName(p).toLowerCase()}${SO1.includes(p.rel) ? '' : ' ' + p.first}`);
const chama = p => (CASA.includes(p.rel) ? `${B.gp(p, 'seu', 'sua')} ${B.relName(p).toLowerCase()}` : p.first);
const genio = p => { const d = { pai: 'SSPRDSAM', mae: 'DARAMPSR', avo: 'DRPDMASR' }[p.rel] || 'DSMPRADP'; return d[hash(p.id + 'g') % 8]; }; // o mesmo gênio que a pessoa tem na conversa
const aqui = p => !!p && p.alive !== false && !p.away && !p.prison && !p.preso && !p.coma && (p.hea == null || p.hea >= 25);
const PAR = ['conjuge', 'noivo', 'namorado'], ORDEM = [...PAR, 'melhoramigo', 'irmao', 'filho', 'enteado', 'mae', 'pai', 'padrasto', 'amigo', 'primo', 'avo', 'neto', 'tio', 'sobrinho', 'cunhado', 'sogro', 'genro'];
const perto = (x, y) => (y.bond || 0) + (PAR.includes(y.rel) ? 25 : 0) - (x.bond || 0) - (PAR.includes(x.rel) ? 25 : 0);
XP.gente = (G, d) => {
  const a = idade(G), L = (G.npcs || []).filter(p => aqui(p) && ORDEM.includes(p.rel) && (p.bond ?? 50) >= 35);
  if (d.com === 'adulto') return L.filter(p => p.age >= 21 && p.age <= 84 && [...CASA, 'tio', 'irmao'].includes(p.rel)).sort(perto).slice(0, 5);
  if (d.com === 'crianca') return L.filter(p => Math.abs(p.age - a) <= 2 && p.age >= 9 && p.age <= 16 && ['irmao', 'primo', 'amigo', 'melhoramigo'].includes(p.rel)).sort(perto).slice(0, 5);
  const g = L.filter(p => p.age >= 18 && p.age <= 82).sort(perto).slice(0, 6); if (d.cao) { const c = (G.npcs || []).find(p => aqui(p) && pet(p) && p.species === 'Cachorro'); if (c) g.push(c); } return g;
};

// ==== TEXTO
const cap = s => String(s).replace(/^([“"(]*)(\p{Ll})/u, (m, a, b) => a + b.toUpperCase());
// fora do Brasil o pastel vira o salgado de lá (exterior.js); a rapadura viaja como rapadura
const loc = s => { const X = B.sys.exterior; if (!X || !X.fora || !X.fora()) return s; return X.livre(X.tr(s.replace(/apadura/g, 'ap4dura')).replace(/ap4dura/g, 'apadura')); };
const tx = (s, c) => {
  s = String(val(s, c) || ''); const A = c.A || c.pet, f = c.H.g === 'f', af = !!A && A.g === 'f';
  s = s.replace(/\[([^\]|]*)\|([^\]]*)\]/g, (m, a, b) => (f ? b : a)).replace(/\{([^}|]*)\|([^}]*)\}/g, (m, a, b) => (af ? b : a)).replace(/<([^>|]*)\|([^>]*)>/g, (m, a, b) => (f && af ? b : a)).replace(/\$her/g, c.her || '');
  if (A) s = s.replace(/(^|[.!?…]”? |“)?%A/g, (m, a) => (a == null ? chama(A) : a + cap(chama(A))));
  return loc(cap(s));
};
// o que a história sabe da sua vida
const ctx = XP.ctx = (G, r, d = POR[r.i]) => {
  const q = r.q ? B.npc(r.q) : null, A = q && !pet(q) ? q : null, c = { G, H: G.me, A, pet: q && pet(q) ? q : null, v: r.v || {}, famoso: !!B.astro(G), adulto: idade(G) >= 18 && (!A || A.age >= 18) };
  const L = (G.npcs || []).filter(p => p !== A && p.age >= 16);
  if (d.fam) { const V = ['avo', 'mae', 'pai'].map(k => L.filter(p => p.rel === k && p.age >= 40).sort((x, y) => x.id < y.id ? -1 : 1)[0]).filter(Boolean); c.F = V.length ? V[r.w % V.length] : null; if (c.F) { const n = (c.F.alive ? G.year : c.F.deathYear || G.year) - c.F.age + 19; c.data = `${1 + r.w % 27}/${String(1 + r.w % 12).padStart(2, '0')}/${n}`; c.viva = aqui(c.F); } }
  else c.F = ['mae', 'pai', 'avo', ...PAR, 'irmao', 'filho', 'neto', 'melhoramigo'].map(k => L.find(p => p.rel === k && aqui(p) && p.age <= 88 && (p.bond ?? 50) >= 25)).find(Boolean) || null;
  c.FG = (m, f) => (c.F && c.F.g === 'f' ? f : m); c.seu = meu; const h = ve(G).her; c.her = h && h.i === d.id ? h.de : '';
  return c;
};
const linhas = (T, c) => [].concat(val(T, c) || []).map(t => {
  t = val(t, c) || ''; const k = t[0]; if ('+-@!'.includes(k) && k) { if ((k === '+' && !c.A) || (k === '-' && c.A) || (k === '@' && !c.pet) || (k === '!' && !c.famoso)) return ''; t = t.slice(1); }
  return tx(t, c);
}).filter(Boolean);

// ==== QUAIS E QUANDO
const POR_VIDA = 2, FOLGA = 8, HERDA = { ilha: 'sinal', trem: 'cabine', balao: 'sobe', rio: 'cais', caverna: 'mesa', farol: 'chega', museu: 'chega', acampamento: 'fogueira' };
const eu = G => `${G.me.first}${G.birthYear || 0}`, visto = id => { const m = DOM && B.meta && B.meta.xp && B.meta.xp[id]; return m ? Object.keys(m).length : 0; };
const tres = G => {
  if (ve(G).d && ve(G).d.length) return ve(G).d; const h = ve(G).her;
  const L = XP.L.filter(d => !d.kid).map(d => [d.id, (h && h.i === d.id ? -9 : visto(d.id)) + dado(eu(G) + d.id)]).sort((x, y) => x[1] - y[1]).slice(0, 3).map(x => x[0]);
  return [...L, hash(eu(G) + 'k') % 2 ? 'museu' : 'acampamento'];
};
const travado = G => !!(!G || !G.me || G.dead || G.prison || (B.away && B.away()) || (G.rs && G.rs.in) || G.me.hea < 25 || (B.sys.gravidez && B.sys.gravidez.preg && B.sys.gravidez.preg(G)));
XP.pode = G => {
  if (travado(G) || ve(G).c || (G.career && G.career.pol && G.career.pol.office === 'presidente')) return []; const H = feitas(G), a = idade(G); if (H.length >= POR_VIDA) return [];
  const ult = H.filter(h => !POR[h.i].kid).pop(); if (ult && G.year - ult.y < FOLGA) return [];
  return tres(G).filter(id => { const d = POR[id]; return d && a >= d.min && a <= d.max && !H.some(h => h.i === id || (d.kid && POR[h.i].kid)) && (d.com !== 'adulto' || XP.gente(G, d).length); });
};
const preco = XP.preco = (d, q) => (d.pr ? Math.round(B.price(d.pr) / 10) * 10 * (q && !pet(q) ? 2 : 1) : 0);

// ==== O MOTOR (não sabe de tela: serve para o dedo, para o robô e para o ano que vira)
const anda = (r, d, c) => { const R = d.rota(c); do r.n++; while (R[r.n] && d.c[R[r.n]].pula && d.c[R[r.n]].pula(c)); r.s = R[r.n] || ''; };
const entra = (r, d) => { const e = d.c[r.s]; if (e && e.v) Object.assign(r.v, e.v); };
XP.comeca = (G, id, quem, mochila) => {
  const d = POR[id], s = st(G), q = quem ? B.npc(quem) : null, p = preco(d, q), w = 1 + Math.floor(Math.random() * 99999); if (p && !B.pay(p)) return null;
  if (!s.d.length) s.d = tres(G); if (!d.kid && B.bigUse) B.bigUse(); let i = 0;
  const r = s.c = { i: id, q: q ? q.id : 0, m: d.it.filter(x => (mochila || []).includes(x)).slice(0, 3), n: 0, s: '', v: d.v0 ? d.v0(() => dado(w + 'v' + i++)) : {}, w, y: G.year, f: {}, u: null };
  r.s = d.rota(ctx(G, r))[0]; entra(r, d); return r;
};
const opcoes = (r, d, c) => d.c[r.s].o.map((o, i) => ({ o, i, e: o[2] || {} })).filter(x => (x.o[0][0] !== '+' || c.A) && (!x.e.it || r.m.includes(x.e.it)) && (!x.e.se || x.e.se(c)));
const fala = (f, A) => { if (!f || !A) return ''; const x = f[genio(A)] || f[A.rel] || (A.rel === 'padrasto' && f.pai) || f._; return x || ''; };
XP.cena = (G, r = ve(G).c) => {
  const d = POR[r.i], c = ctx(G, r), e = d.c[r.s], t = linhas(e.t, c); if (c.her && HERDA[r.i] === r.s) t.push(tx(d.her, c)); const f = fala(e.f, c.A);
  return { d, c, a: e.a, dia: tx(e.d, c), t, fala: f ? tx(f, c) : '', pg: val(e.pg, c), ops: opcoes(r, d, c).map(x => ({ i: x.i, t: tx(String(val(x.o[0], c)).replace(/^\+/, ''), c), it: x.e.it, ris: x.e.ris })) };
};
const soma = (r, e) => { for (const k of ['hap', 'hea', 'int', 'karma', 'b', '$']) if (e[k]) r.f[k] = (r.f[k] || 0) + e[k]; };
XP.escolhe = (G, i) => {
  const r = ve(G).c, d = POR[r.i], c = ctx(G, r), k = r.s, o = d.c[k].o[i], e = o[2] || {}, ok = e.p == null || dado(r.w + k + i) < e.p, x = ok ? e : (e.x[1] || {});
  const D = e.dec && c.A && e.dec[genio(c.A)]; Object.assign(r.v, x.v || {}, Array.isArray(D) ? D[1] : {}); soma(r, x); r.u = [k, i, ok ? 1 : 0];
  if (e.vai && ok) { r.s = e.vai; r.vai = 1; } else anda(r, d, c); if (r.v.morte) r.s = ''; entra(r, d);
};
XP.efeito = (G, r = ve(G).c) => { // o que a última escolha deu
  const d = POR[r.i], c = ctx(G, r), [k, i, ok] = r.u, o = d.c[k].o[i], e = o[2] || {}, D = e.dec && c.A && e.dec[genio(c.A)], x = ok ? e : (e.x[1] || {});
  return { c, d, k, a: x.a || d.c[k].a, dia: tx(d.c[k].d, c), t: tx(D ? (Array.isArray(D) ? D[0] : D) : ok ? o[1] : e.x[0], c), it: e.it };
};
const MORRE = { ilha: 'mar aberto numa jangada', balao: 'um balão que subiu demais' };
XP.fim = G => {
  const s = st(G), r = s.c, d = POR[r.i], c = ctx(G, r), id = r.v.morte ? 'morte' : d.fim(c), f = d.f[id], q = c.A || c.pet, x = Object.assign({}, r.f), out = { d, c, id, f, t: linhas(f.t, c), n: tx(f.n, c), chips: [] };
  soma({ f: x }, f); s.c = null; if (f.v) out.c = Object.assign({}, c, { v: Object.assign({}, c.v, f.v) });
  if (id === 'morte') { out.morte = 1; if (c.A) B.bond(c.A, 10); B.die(MORRE[d.id] || 'uma aventura'); return out; }
  const h0 = G.me.hap, hap = B.clamp(x.hap || 6, 4, 18), $ = (d.paga || 0) + (x.$ || 0), n = $ ? Math.round(B.price($) / 10) * 10 || B.price($) : 0;
  B.stat('hap', hap); if (x.hea) B.stat('hea', B.clamp(x.hea, -6, 4)); if (x.int) B.stat('int', Math.min(4, x.int)); if (x.karma) B.stat('karma', x.karma); if (n) B.money(n);
  if (q) { const b0 = q.bond ?? 50; B.bond(q, B.clamp(8 + (x.b || 0), 6, 16)); if (q.bond > b0) out.chips.push(`${q.first} +${Math.round(q.bond - b0)}`); }
  if (G.me.hap > h0) out.chips.unshift(`Felicidade +${G.me.hap - h0}`); if (n) out.chips.push((n > 0 ? '+ ' : '− ') + B.fmt(Math.abs(n)));
  const m = tx(f.m, Object.assign({}, c, { A: null, pet: null })), F = G.me.first; s.h.push({ i: d.id, y: G.year, a: idade(G), p: q ? q.id : 0, f: id, n: 0, k: 0 });
  B.memory(m, d.ic, q ? q.id : undefined); B.log(loc(`${d.ic} Você ${lc(m)}.${!q ? '' : pet(q) ? ` ${q.first} estava junto e não contou para ninguém.` : ` ${cap(meu(q))} estava junto e confirma.`}`), 'good');
  try { const HL = B.sys.heirloom, j = d.j[1], nm = j.slice(2) + ' de ' + F; if (HL && HL.fromCand) { const l = HL.fromCand({ n: cap(nm), nl: nm, a: j[0].toLowerCase(), icon: d.j[0], v: 40, y: G.year, q: 'só vale alguma coisa com a história junto', line: `${F} ${lc(m)}. Sobrou isto. ${tx(d.j[2], c)}` }, G); l.k = 'xp_' + d.id; l.mb = j.slice(2); HL.list(G).push(l); } } catch (e) { console.error('aventura relíquia', e); }
  return out;
};
// joga sozinha até o fim: robô, simulação e ano que virou no meio
XP.auto = (G, tudo) => { let g = 0; while (ve(G).c && ve(G).c.s && g++ < 20) { const L = XP.cena(G).ops.filter(o => tudo || !o.ris); XP.escolhe(G, B.pick(L).i); } return ve(G).c ? XP.fim(G) : null; };
B.on('year', G => { const r = ve(G).c; if (!r || G.dead) return; if (travado(G) && !r.u) { G.xp.c = null; return; } if (G.year > r.y) XP.auto(G); }, 40);
B.on('death', G => { if (G && G.xp) G.xp.c = null; }, 80);
B.on('newLife', (G, legado, old) => { const h = legado && old && old.me ? feitas(old).sort((x, y) => (y.n || 0) - (x.n || 0))[0] : null; if (h && G) G.xp = { d: [], h: [], her: { i: h.i, de: old.me.first } }; }, 60);

// ==== CONTAR DE NOVO: cada vez cresce um pouco
const ouvinte = (G, sem) => { const L = (G.npcs || []).filter(p => aqui(p) && !pet(p) && p.id !== sem && p.age >= 3 && ORDEM.includes(p.rel) && (p.bond ?? 50) >= 25); return L.filter(p => p.age <= 13 && ['neto', 'filho', 'sobrinho', 'enteado'].includes(p.rel)).sort((x, y) => x.age - y.age)[0] || L.sort(perto)[0] || null; };
XP.contaveis = G => (travado(G) ? [] : feitas(G).filter(h => h.y < G.year));
XP.conta = (G, h, jeito) => { // jeito: 1 aumenta · 0 conta como foi. Devolve os quadros
  const d = POR[h.i], q = h.p ? B.npc(h.p) : null, A = q && !pet(q) ? q : null, L = ouvinte(G), c = { G, H: G.me, A: A || L, pet: null, v: {}, her: '' }, cr = n => tx(d.cr[n], c), vd = `“${tx(d.vd, c)}”`, vs = vd.replace('.”', '”'), N = L ? cap(meu(L)) : '', Q = A ? meu(A) : '';
  const um = V => V[hash(d.id + h.y + h.f) % V.length]; // cada vida ouve um jeito
  const n0 = h.n || 0, o = { d, h, L, A, q, t: [], n: n0 };
  if (A && !A.alive && !h.s && n0 > 0) { h.s = 1; o.n = 0; o.t = [`Desta vez você não aumentou nada. ${cr(0)}`, `Quem corrigia, no fim, era ${A.first}. Você corrigiu por ${B.gp(A, 'ele', 'ela')}: ${vd}`]; }
  else if (n0 >= 5) o.t = L && L.age < 7 ? [`${N} já sabe a história de cor e mexe a boca junto. No fim, gritou antes de você: “${cr(5)}”`, 'E pediu de novo, do começo.'] : L ? B.freshPick('xp_deixa', [[`“Deixa que eu conto”, disse ${meu(L)}. E contou inteirinha, até o fim: ${lc(cr(5))}`, `Contou melhor que você. Você pensou em corrigir. Pensou melhor.`], [`Você começou, e ${meu(L)} foi dizendo junto, meia palavra na frente. O final saiu em duas vozes: “${cr(5)}”`, 'Quem ouviu de fora não soube dizer qual dos dois tinha ido.'], [`“Conta aquela”, pediu ${meu(L)}. Você contou. ${cr(5)}`, `${L.first} riu um segundo antes do final. É assim que se sabe que uma história está pronta.`], [`Na fila, uma pessoa que vocês nunca viram contava a mesma história, com outros nomes. Acabava igual: ${lc(cr(5))}`, `${N} cutucou você. Você deixou a pessoa terminar.`], [`Você pulou uma parte, para ir mais depressa. ${N} fez você voltar e contar direito, até o fim: ${lc(cr(5))}`, 'A parte pulada era inventada. Agora é obrigatória.']]) : [cr(5), 'Você contou para a casa vazia. A casa já sabia, mas ouviu até o fim.'];
  else if (!jeito) { o.n = 0; o.t = [`${vs}, você contou. Do tamanho certo.`, !L ? 'Ninguém reclamou. Também não tinha ninguém.' : L.age <= 13 ? `“Da outra vez foi melhor”, disse ${chama(L)}.` : `${N} esperou um pouco. “E o resto?”`]; }
  else {
    const n = o.n = h.n = n0 + 1; o.t = [cr(n)];
    if (A && aqui(A)) o.t.push(um([[`${vs}, disse ${Q}, lá da cozinha.`, `${cap(Q)} tossiu. ${vs}, disse.`], [`${cap(Q)} abriu a boca para corrigir. Fechou.`, `“Não foi bem assim”, disse ${Q}. Pediram silêncio.`], [`${vs}, disse ${Q}. Ninguém deu ouvidos.`, `${cap(Q)} foi buscar mais café. Voltou na melhor parte.`], [`Agora até ${Q} está em dúvida.`, `${cap(Q)} ajudou com um detalhe. O detalhe também era mentira.`], [`“Foi assim mesmo”, disse ${Q}. “Eu estava lá.”`, `“Você esqueceu a melhor parte”, disse ${Q}. E aumentou mais um pouco.`]][n - 1]));
    else if (L) o.t.push(um([[`${N} parou de mastigar.`, `${N} largou o celular.`], [ `“Da outra vez era menos”, disse ${chama(L)}. “Eu fiquei com vergonha de contar tudo”, você explicou.`, `“Isso é verdade?”, perguntou ${chama(L)}. “Quase toda”, você disse.`], [`${N} pediu para repetir essa parte.`, `${N} chamou mais gente para ouvir.`], [`${N} perguntou se tem foto. Você disse que foto não dá a dimensão.`, `${N} fez as contas nos dedos. Você contou mais depressa.`], [`“Eu já sabia”, disse ${chama(L)}. “Estava esperando você ter coragem.”`, `${N} aplaudiu. Em pé.`]][n - 1]));
    else o.t.push(['Você contou para o espelho. Ele achou plausível.', 'Você contou para a vizinha, no elevador. Ela apertou outro andar.', 'O entregador ouviu até o fim. A pizza, não.', 'Você contou sem ninguém pedir. Foi a melhor versão até hoje.', 'Você já acredita. É assim que se faz.'][n - 1]);
  }
  h.k = G.year; const h0 = G.me.hap; B.stat('hap', 3); if (L) B.bond(L, 3); if (A && aqui(A) && A !== L) B.bond(A, 2); o.hap = G.me.hap - h0; return o;
};
const lc = s => s[0].toLowerCase() + s.slice(1);
// de vez em quando é a criança que pede
B.on('year', G => {
  const s = ve(G); if (!s.h || !s.h.length || travado(G)) return; const z = s.z || [0, 0], H = feitas(G).filter(h => (h.n || 0) < 5 && G.year - h.y >= 3); if (!H.length || z[0] >= 3 || G.year - z[1] < 7 || !B.chance(0.5)) return;
  const L = ouvinte(G), h = H[H.length - 1], d = POR[h.i]; if (!L || L.age > 13 || L.age < 4) return;
  B.cor({ k: 'xp', p: 2, fn: () => { if (!L.alive || h.k === G.year) return ''; h.n = (h.n || 0) + 1; h.k = G.year; s.z = [z[0] + 1, G.year]; B.bond(L, 2); return loc(`${d.ic} “Conta de novo a ${d.de}”, pediu ${meu(L)}. ${tx(d.cr[h.n], { G, H: G.me, A: null, v: {} })}`); } });
}, 62);

// ==== NO VELÓRIO (js/sys/funeral.js chama)
const CRESCE = { ilha: 'aparecia mais um siri', trem: 'aparecia mais um homem de chapéu', balao: 'o balão subia mais um pouco', rio: 'o jacaré crescia um metro', caverna: 'a caverna ganhava mais uma rua', farol: 'a onda subia mais um andar', museu: 'o dinossauro ia um pouco mais longe', acampamento: 'aparecia mais uma onça' };
const maior = G => feitas(G).sort((x, y) => (y.n || 0) - (x.n || 0))[0];
XP.velorio = G => { const h = maior(G); return h && h.n ? `Todo mundo aqui já ouviu ${G.me.first} contar a ${POR[h.i].de}. A cada ano, ${CRESCE[h.i]}. Se alguém souber a versão verdadeira, por favor, não conte.` : ''; };
XP.presente = (p, G = B.G) => { const h = feitas(G).find(x => x.p && x.p === p.id); return !h || pet(p) ? '' : h.n ? `Contou a ${POR[h.i].de} do tamanho certo: “${POR[h.i].vd}” Ficou um silêncio. Aí contou de novo, do seu jeito.` : `Foi com você na ${POR[h.i].de}`.replace(/na d([oa]) /, (m, a) => 'n' + a + ' ') + '. Contou a história toda, e pela primeira vez aumentou um pouco.'; };

// ==== NA CONVERSA: quem foi junto lembra
const Z = B.sys.conversa;
if (Z && Z.T) {
  Z.T.xp = { i: '🎒', b: [4, 7], h: 3, d: ['Lembra $xpd?'],
    r: { _: ['Lembro. E foi assim: $xpv', 'Se eu lembro? Eu conto isso até na fila do banco.'], D: ['Lembro. Nos dias ruins eu lembro mais.'], S: ['Lembro.', 'Lembro. $xpv'], M: ['Eu QUASE MORRI. E você rindo. Foi o melhor dia da minha vida.'], P: ['Lembro. Ainda estou esperando o reembolso.'], R: ['Lembro. Se tivessem me ouvido, durava vinte minutos.'], A: ['Eu ainda sonho com isso. É sonho bom. Tem sirene, mas é bom.'],
      mae: ['Lembro. Você não passou protetor.', 'Lembro de tudo. E não foi do jeito que você conta: $xpv'], pai: ['Aquilo sim. Eu iria de novo amanhã, se o joelho deixasse.', 'Lembro. $xpv Mas pode continuar contando do seu jeito.'], avo: ['Se eu lembro? Eu conto para o médico em toda consulta. Ele já pediu para ver as fotos.'], par: ['Foi lá que eu pensei: ferrou, é com essa pessoa mesmo.'], kid: ['Lembro! Eu nem tive medo! Você teve.'] } };
  const m0 = Z.mais;
  Z.mais = (c, poe) => { if (m0) m0(c, poe); const h = c.p && feitas(c.G).find(x => x.p === c.p.id && x.y < c.G.year); if (!h) return; c.v.xpd = POR[h.i].de; c.v.xpv = POR[h.i].vd; poe('xp', 'nos', 7); };
}

// ==== O MENU: um item só, em Diversão > Viagens
const volta = d => d.de.slice(1); // da ilha → a ilha
const linha = G => {
  const r = ve(G).c; if (travado(G)) return null;
  if (r && POR[r.i]) return { icon: POR[r.i].ic, t: `Voltar para ${volta(POR[r.i])}`, s: 'A história parou no meio, esperando você', hot: true, go: true, fn: () => abreTela(G) };
  const P = XP.pode(G), C = XP.contaveis(G), h = C[C.length - 1];
  if (P.length) { const k = POR[P[0]]; return { icon: k.kid ? k.ic : '🎒', t: 'Grandes aventuras', s: k.kid ? k.n : 'Uma por vida. Duas, se você insistir', go: true, busca: 'aventura ilha trem balão farol caverna rio museu acampamento', fn: () => UI().push(tela) }; }
  return h ? { icon: POR[h.i].ic, t: `Contar de novo a ${POR[h.i].de}`, s: h.k === G.year ? 'Ano que vem tem mais' : 'Ela cresce um pouco a cada vez', go: true, busca: 'aventura', fn: () => UI().push(tela) } : null;
};
B.addMenu('fun', { id: 'xp_menu', order: 59, min: 6, cond: G => !!linha(G), item: G => linha(G) });
const capa = (G, d, k, q) => { if (!AR) return ''; const [a, b] = d.capa; return AR.svg(d.id, k ? b : a, artes(ctx(G, { i: d.id, q: q ? q.id : 0, v: d.v0 ? d.v0(() => 0.1) : {}, w: 5 }), 5, d.id === 'ilha' ? 1 : 2)); };
const artes = (c, w, n, pg) => ({ H: { p: c.H }, A: c.A ? { p: c.A } : c.pet ? { p: c.pet, pet: c.pet.species } : null, F: c.F, v: c.v, n: n || 0, w, pg });
const quadro = (s, k = '') => `<svg class="${k}" viewBox="0 68 320 280" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${s}</svg>`;
const tela = XP.tela = () => {
  const G = B.G, P = XP.pode(G), C = XP.contaveis(G), s = st(G); if (P.length && DOM && !s.d.length) s.d = tres(G);
  const vai = id => { E = { i: id, q: null, m: [] }; UI().push(prep); }, items = [];
  if (s.c) { const l = linha(G); return { title: 'Grandes aventuras', items: l ? [l] : [{ empty: 'A história espera você voltar.' }] }; }
  if (!P.length && !C.length) return { title: 'Grandes aventuras', items: [{ empty: feitas(G).length ? 'Você acabou de voltar. Ano que vem já dá para contar.' : 'Nenhuma aventura cabe agora.' }] };
  if (P.length) items.push({ html: P.map(id => { const d = POR[id], h = s.her && s.her.i === id; return `<button type="button" class="xp-card" data-xp="${id}" style="--k:${d.cor}">${quadro(capa(G, d), 'xp-capa')}<span class="xp-ct"><b>${esc(d.n)}</b><span>${esc(h ? `A que ${s.her.de} vivia contando. ${d.ch}` : d.ch)}</span><i>${esc(d.kid ? 'A escola leva' : d.paga ? `Paga ${B.fmt(Math.round(B.price(d.paga) / 10) * 10)}` : `${B.fmt(preco(d))} por pessoa`)} · ${esc(d.dur)}</i></span></button>`; }).join('') }, ...P.map(id => ({ hide: true, icon: POR[id].ic, t: POR[id].n, s: POR[id].ch, fn: () => vai(id) })));
  if (C.length) { items.push({ h: P.length ? 'As que você já viveu' : 'Histórias suas' }); C.forEach(h => { const d = POR[h.i], j = h.k === G.year; items.push({ icon: d.ic, t: `Contar de novo a ${d.de}`, s: j ? 'Você já contou este ano. Deixa pedirem' : tx(d.cr[h.n || 0], { G, H: G.me, v: {} }), go: !j, dis: j, fn: () => abreConta(G, h) }); }); }
  return { title: 'Grandes aventuras', items, mount: b => b.querySelectorAll('[data-xp]').forEach(e => { e.onclick = () => { B.sfx('tap'); vai(e.dataset.xp); }; }) };
};
// quem vai e o que cabe na mochila
let E = { i: '', q: null, m: [] };
const prep = XP.prep = () => {
  const G = B.G, d = POR[E.i]; if (!d || !XP.pode(G).includes(E.i)) return null; const L = XP.gente(G, d); if (E.q === null) E.q = L.length ? L[0].id : 0; const q = L.find(p => p.id === E.q) || null, p = preco(d, q), cheio = !d.kid && B.bigFull && B.bigFull(), pobre = p > G.money, so = d.com === 'adulto';
  const G2 = [...L, ...(so ? [] : [null])], quem = x => { E.q = x ? x.id : 0; UI().refresh(); }, parte = () => { const u = UI(); if (cheio) return u.toast(cheio.t, cheio.icon); if (pobre) return u.toast('Falta dinheiro para a passagem.', '💸'); if (!XP.comeca(G, d.id, q ? q.id : 0, E.m)) return; B.sfx('good'); if (B.save) B.save(); abreTela(G); };
  return { title: d.n, top: `<div class="xp-topo">${quadro(capa(G, d, 1, q), 'xp-capa')}</div>`, items: [
    { h: d.com === 'crianca' ? 'Com quem você divide a barraca' : 'Quem vai junto' },
    { html: `<div class="xp-gente" role="group" aria-label="Quem vai junto">${G2.map((x, i) => `<button type="button" class="xp-p" data-q="${i}" aria-pressed="${(x ? x.id : 0) === E.q}"><span class="xp-av" aria-hidden="true">${x ? B.avatar(x) : '🙅'}</span><b>${esc(x ? x.first : 'Ninguém')}</b><small>${esc(x ? (pet(x) ? 'Vai de graça' : B.relName(x)) : 'Só você')}</small></button>`).join('')}</div>` },
    ...G2.map(x => ({ hide: true, icon: '👤', t: x ? `Levar ${x.first}` : 'Ir só', fn: () => quem(x) })),
    { h: 'Na mochila cabem três coisas', r: `${E.m.length} de 3` },
    { tiles: d.it.map(i => ({ icon: IT[i][0], t: loc(IT[i][1]), s: IT[i][2], fn: () => { if (E.m.includes(i)) E.m = E.m.filter(x => x !== i); else if (E.m.length < 3) E.m = [...E.m, i]; else return UI().toast('Só cabem três. Tire uma antes.', '🎒'); B.sfx('tap'); UI().refresh(); } })) },
    { hide: true, icon: '🎒', t: 'Partir', fn: parte }],
    bottom: `<button type="button" class="btn primary big xp-vai">${E.m.length < 3 ? (E.m.length ? 'Partir com espaço na mochila' : 'Partir de mãos vazias') : 'Partir'}${p ? ` · ${B.fmt(p)}` : ''}</button>`,
    mount: b => { b.querySelectorAll('[data-q]').forEach(e => { e.onclick = () => { B.sfx('tap'); const g = b.querySelector('.xp-gente').scrollLeft; quem(G2[+e.dataset.q]); const n = b.querySelector('.xp-gente'); if (n) n.scrollLeft = g; }; }); b.querySelectorAll('.grid2 .tile').forEach((e, i) => { if (d.it[i]) e.setAttribute('aria-pressed', String(E.m.includes(d.it[i]))); }); b.querySelector('.xp-vai').onclick = parte; } };
};

// ==== O CONVITE no diário (sem popup)
const CONV = {
  ilha: '🏝️ O folheto por baixo da porta prometia duas ilhas, frutas e colete. No verso, a caneta, alguém tinha anotado: “conferir a contagem”.',
  trem: '🚂 O trem noturno ainda existe. Sai às nove e quarenta, da última plataforma, e chega com o café passado.',
  balao: '🎈 Às seis e meia da manhã passou um balão por cima da sua rua. Lá do alto, alguém gritou: “COMO É QUE DESCE?”',
  rio: '🛶 No cartaz do porto estava escrito: “Capitão Deodato. Quarenta anos de rio. Nunca se perdeu”. Alguém tinha pendurado outro por cima: “Procura-se Deodato”.',
  caverna: '🕯️ A vizinha visitou uma caverna no feriado. Disse que era bonita. Disse também que a conta do caderno de visitas não fecha, e mudou de assunto.',
  farol: '🗼 No mural da padaria, entre um sofá usado e uma aula de violão: “Precisa-se de faroleiro por um mês. Trazer meia”.',
  museu: '🦕 Veio um bilhete da escola: a turma vai dormir no museu, embaixo do dinossauro. É para levar lanterna, pijama e um adulto.',
  acampamento: '🏕️ Veio um bilhete da escola sobre o acampamento: levar repelente, muda de roupa e nenhuma expectativa.'
};
if (B.sys.descoberta && B.sys.descoberta.add) B.sys.descoberta.add({ id: 'xp', de: ['fun', 'xp_menu'], tela: /^Grandes aventuras$/, ja: G => !!(ve(G).c || feitas(G).length),
  ok: G => { const P = XP.pode(G), a = idade(G); if (!P.length) return 0; if (POR[P[0]].kid) return 3; return a < 20 || a > 74 || !P.some(id => preco(POR[id]) * 3 <= G.money) ? 0 : G.me.hap < 50 || (a >= 38 && a <= 60) ? 3 : 2; },
  t: Object.keys(CONV).map(id => G => (XP.pode(G).includes(id) && preco(POR[id]) * 3 <= Math.max(G.money, 1) ? CONV[id] : '')) });

// ==== A TELA DA HISTÓRIA
const calmo = () => { try { return !!window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
let aberto = null;
const palco = nome => {
  if (aberto) aberto(); const quieto = calmo(), tela = document.createElement('div'), outros = [...document.body.children].filter(e => !e.hasAttribute('inert') && !/^(SCRIPT|STYLE|LINK)$/.test(e.tagName));
  tela.className = 'xp-tela' + (quieto ? ' xp-calmo' : ''); tela.setAttribute('role', 'dialog'); tela.setAttribute('aria-modal', 'true'); tela.setAttribute('aria-label', nome); tela.tabIndex = -1;
  tela.innerHTML = '<div class="xp-q"></div><button type="button" class="xp-x" aria-label="Parar por aqui"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12 19 6.4 17.6 5 12 10.6z"/></svg></button><div class="xp-pe"><div class="xp-tx" aria-live="polite"></div><div class="xp-bt"></div></div>';
  document.body.appendChild(tela); outros.forEach(e => e.setAttribute('inert', '')); const $ = q => tela.querySelector(q), q = $('.xp-q'), pe = $('.xp-pe'), leg = $('.xp-tx'), bt = $('.xp-bt'); let morto = false, desde = 0, segue = null, ult = '', T = { fim: null };
  // o desenho só troca se mudou · m: { cam, dia, t, fala, quem, extra, bts: [{ t, s, ic, cl, fn }] }
  T.mostra = m => {
    if (m.cam !== ult) { [...q.children].forEach(e => { e.className = 'xp-palco xp-vai'; setTimeout(() => e.remove(), quieto ? 0 : 420); }); const d = document.createElement('div'); d.className = 'xp-palco xp-vem'; d.innerHTML = m.cam; q.appendChild(d); } ult = m.cam;
    leg.innerHTML = (m.dia ? `<div class="xp-dia">${esc(m.dia)}</div>` : '') + (m.tit ? `<h2>${esc(m.tit)}</h2>` : '') + m.t.map(t => `<p>${esc(t)}</p>`).join('') + (m.fala ? `<div class="xp-fala"><span class="xp-av" aria-hidden="true">${B.avatar(m.quem)}</span><p><b>${esc(m.quem.first)}</b>${esc(m.fala)}</p></div>` : '') + (m.extra || '');
    bt.innerHTML = ''; bt.className = 'xp-bt' + (m.bts.length === 1 ? ' xp-um' : ''); desde = performance.now(); segue = m.bts.length === 1 ? m.bts[0].fn : null;
    m.bts.forEach(x => { const b = document.createElement('button'); b.type = 'button'; b.className = 'xp-b' + (x.cl ? ' ' + x.cl : ''); b.innerHTML = (x.ic ? `<span aria-hidden="true">${x.ic}</span>` : '') + `<span>${esc(x.t)}${x.s ? `<small>${esc(x.s)}</small>` : ''}</span>`; b.onclick = () => { if (morto || performance.now() - desde < 280) return; B.sfx('tap'); x.fn(); }; bt.appendChild(b); });
    leg.className = 'xp-tx'; void leg.offsetWidth; leg.className = 'xp-tx xp-novo' + (m.res ? ' xp-res' : ''); pe.scrollTop = 0; tela.style.removeProperty('--m'); tela.classList.remove('xp-ap'); const falta = () => pe.scrollHeight - pe.clientHeight, cede = k => { const f = falta(); if (f > 1) tela.style.setProperty('--m', Math.max(q.clientHeight - f, innerHeight * k) + 'px'); }; cede(0.23); if (falta() > 1) { tela.classList.add('xp-ap'); cede(0.17); } sobra(); tela.focus({ preventScroll: true });
  };
  const sobra = () => pe.classList.toggle('mais', !segue && pe.scrollHeight - pe.clientHeight - pe.scrollTop > 9); pe.addEventListener('scroll', sobra, { passive: true }); // o pé esmaece enquanto houver opção escondida
  T.fecha = () => { if (morto) return; morto = true; aberto = null; document.removeEventListener('keydown', tecla, true); outros.forEach(e => e.removeAttribute('inert')); tela.classList.add('xp-sai'); setTimeout(() => tela.remove(), quieto ? 0 : 260); if (T.fim) T.fim(); };
  const tecla = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); T.fecha(); } else if (e.key === 'Tab') { const f = [...tela.querySelectorAll('button')], i = f.indexOf(document.activeElement); e.preventDefault(); e.stopPropagation(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); } else e.stopPropagation(); };
  q.onclick = () => { if (segue && !morto && performance.now() - desde > 500) { B.sfx('tap'); segue(); } }; $('.xp-x').onclick = () => { B.sfx('tap'); T.fecha(); }; document.addEventListener('keydown', tecla, true); aberto = T.fecha; tela._xp = T; return T;
};
const nota = L => { try { L.forEach((f, i) => B.som.tone(f, 0.5, 'triangle', 0.05, i * 0.11)); } catch (e) { } };
const camadas = (d, k, c, w, n, pg) => (AR ? AR.camadas(AR.quadro(d.id, k, artes(c, w, n, pg))) : '');
const abreTela = XP.abre = G => {
  const r0 = ve(G).c; if (!r0 || !r0.s && !r0.u) return false;
  if (!DOM || !document.body) { const o = XP.auto(G); if (o && UI().refresh) UI().refresh(); return !!o; }
  const T = palco(POR[r0.i].n), guarda = () => { if (B.save) B.save(); }; let acabou = null;
  T.fim = () => { if (B.G !== G) return; if (acabou && acabou.morte) { UI().close(); return UI().pump(); } guarda(); UI().close(); if (!acabou && UI().toast) UI().toast('A história espera por você em Viagens.', POR[r0.i].ic); };
  const cena = () => { const r = G.xp.c; if (!r.s) return final(); const x = XP.cena(G); T.mostra({ cam: camadas(x.d, x.a, x.c, r.w, 0, x.pg), dia: x.dia, t: x.t, fala: x.fala, quem: x.c.A, bts: x.ops.map(o => ({ t: o.t, s: o.ris, ic: o.it ? IT[o.it][0] : '', cl: o.it ? 'xp-it' : o.ris ? 'xp-ris' : '', fn: () => { XP.escolhe(G, o.i); guarda(); feito(); } })) }); };
  const feito = () => { const r = G.xp.c, x = XP.efeito(G); if (!x.t) { r.u = null; return cena(); } if (x.it) nota([523, 659, 784]); T.mostra({ cam: camadas(x.d, x.a, x.c, r.w, 0, x.d.c[x.k].pg && val(x.d.c[x.k].pg, x.c)), dia: x.dia, t: [x.t], res: 1, bts: [{ t: 'Continuar', cl: 'xp-c', fn: () => { r.u = null; guarda(); cena(); } }] }); };
  const final = () => {
    const r = G.xp.c, o = acabou = XP.fim(G), M = B.meta.xp && typeof B.meta.xp === 'object' ? B.meta.xp : (B.meta.xp = {}), m = M[o.d.id] || (M[o.d.id] = {}); m[o.id] = (m[o.id] || 0) + 1; if (B.saveMeta) B.saveMeta(); guarda(); nota(o.morte ? [392, 330, 262] : [523, 659, 784, 1047]); if (!o.morte && B.sfx) B.sfx('good');
    const todos = Object.keys(o.d.f).filter(k => k !== 'morte'), v = todos.filter(k => m[k]).length, j = o.d.j;
    T.mostra({ cam: camadas(o.d, o.f.a, o.c, r.w, o.f.a === (AR && AR.conta[o.d.id]) ? 2 : 0, val(o.f.pg, o.c)), dia: 'Fim', tit: o.n, t: o.t, extra: o.morte ? '' : `<div class="xp-chips">${o.chips.map(c => `<span>${esc(c)}</span>`).join('')}</div><div class="xp-lemb"><span aria-hidden="true">${j[0]}</span><p><b>${esc(j[1])}</b>${esc(tx(j[2], o.c))}</p></div><small class="xp-ou">${v >= todos.length ? 'Você já viu todos os finais desta história.' : `Esta história tem outros ${todos.length - 1} finais.`}</small>`, bts: [{ t: o.morte ? 'Continuar' : 'Voltar para casa', cl: 'xp-c', fn: T.fecha }] });
  };
  if (r0.u) feito(); else cena(); return true;
};
const abreConta = XP.abreConta = (G, h) => {
  if (h.k === G.year) return; const d = POR[h.i], n0 = h.n || 0, L = ouvinte(G), conta = j => { const o = XP.conta(G, h, j); B.cor({ k: 'xp', fn: () => loc(`${d.ic} Você contou de novo a ${d.de}. ${o.t[0]}`) }); if (B.save) B.save(); return o; };
  const q0 = h.p ? B.npc(h.p) : null, c = { G, H: G.me, A: q0 && !pet(q0) ? q0 : null, pet: q0 && pet(q0) ? q0 : null, v: d.v0 ? d.v0(() => 0.1) : {} };
  if (!DOM || !document.body) { conta(1); if (UI().refresh) UI().refresh(); return; }
  const T = palco(`Contar de novo a ${d.de}`), k = AR && AR.conta[d.id], cam = n => camadas(d, k, c, h.y, n), luto = c.A && !c.A.alive && !h.s && n0 > 0; T.fim = () => { UI().render(); UI().refresh(); };
  const fim = j => { const o = conta(j); nota(j ? [523, 659, 880] : [523, 494]); T.mostra({ cam: cam(o.n), t: o.t, res: 1, extra: o.hap > 0 ? `<div class="xp-chips"><span>Felicidade +${o.hap}</span></div>` : '', bts: [{ t: 'Acabou a história', cl: 'xp-c', fn: T.fecha }] }); };
  const pede = !L ? `Ninguém pediu, mas você vai contar de novo a ${d.de}.` : L.age <= 13 ? `“Conta de novo a ${d.de}”, pediu ${meu(L)}.` : `Bastou ${meu(L)} puxar assunto. Lá vem você com a ${d.de}.`;
  T.mostra({ cam: cam(n0), dia: `${G.year - h.y === 1 ? 'Um ano' : G.year - h.y + ' anos'} depois`, t: [pede, tx(d.cr[n0], c)], bts: n0 >= 5 || luto ? [{ t: 'Contar', cl: 'xp-c', fn: () => fim(1) }] : [{ t: 'Aumentar só um pouquinho', fn: () => fim(1) }, { t: 'Contar exatamente como foi', fn: () => fim(0) }] });
};

if (B.css) B.css(`
.xp-card{display:block;width:100%;margin:0 0 12px;padding:0;border-radius:18px;overflow:hidden;background:var(--card);color:var(--tx);text-align:left;box-shadow:0 1px 0 var(--line),0 0 0 1px var(--line);transition:transform .1s}
.xp-card:active{transform:scale(.985)}
.xp-capa{display:block;width:100%;height:138px;background:var(--k,var(--bg2))}
.xp-topo{margin:0 0 4px;border-radius:18px;overflow:hidden}
.xp-ct{display:block;padding:10px 14px 13px}
.xp-ct b{display:block;font:600 19px/1.2 var(--f-t)}
.xp-ct span{display:block;margin:3px 0 5px;line-height:1.35}
.xp-ct i{font-style:normal;font-size:14px;color:var(--tx2)}
.xp-gente{display:flex;gap:8px;margin:0 -16px 6px;padding:4px 16px 8px;overflow-x:auto;scrollbar-width:none}
.xp-gente::-webkit-scrollbar{display:none}
.xp-p{flex:0 0 92px;padding:9px 4px 8px;border-radius:16px;background:var(--card);color:var(--tx);text-align:center;box-shadow:inset 0 0 0 1.5px var(--line)}
.xp-p[aria-pressed=true]{box-shadow:inset 0 0 0 3px var(--teal);background:color-mix(in srgb,var(--teal) 14%,var(--card))}
.xp-p b{display:block;font:600 15px/1.2 var(--f-t);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.xp-p small{display:block;font-size:12.5px;line-height:1.2;color:var(--tx2)}
.xp-av{display:flex;align-items:center;justify-content:center;width:52px;height:52px;margin:0 auto 4px;border-radius:50%;overflow:hidden;background:var(--bg2);font-size:28px}
.xp-av svg{display:block;width:100%;height:100%}
#sheetBody .grid2 .tile[aria-pressed=true]{box-shadow:inset 0 0 0 3px var(--teal);border-color:var(--teal);outline:0;background:color-mix(in srgb,var(--teal) 14%,var(--card))}
.xp-vai{display:flex;width:100%;margin:14px 0 6px}
.xp-tela{outline:none;--q:min(88vw,44vh,440px,var(--m,440px));position:fixed;inset:0;z-index:400;display:flex;flex-direction:column;align-items:center;overflow:hidden;background:var(--bg);color:var(--tx);animation:xp-abre .35s ease-out;touch-action:manipulation;user-select:none;-webkit-user-select:none}
@keyframes xp-abre{from{opacity:0}}
.xp-tela.xp-sai{opacity:0;transition:opacity .24s;pointer-events:none}
.xp-q{position:relative;flex:none;width:100%;max-width:560px;height:var(--q);overflow:hidden;background:#1c2a44}
.xp-palco{position:absolute;inset:0}
.xp-vem{animation:xp-vem .45s cubic-bezier(.2,.7,.2,1)}
.xp-vai.xp-palco{margin:0;display:block;animation:xp-some .4s ease-in forwards}
@keyframes xp-vem{from{opacity:0;transform:translateX(26px)}}
@keyframes xp-some{to{opacity:0}}
.xp-cam{position:absolute;inset:0;transform-origin:50% 70%}
.xp-cam svg{display:block;width:100%;height:100%}
.xp-x{position:absolute;z-index:3;top:calc(8px + env(safe-area-inset-top,0px));right:max(8px,calc(50% - 272px));width:44px;height:44px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(16,18,36,.62);color:#fff}
.xp-pe{flex:1;min-height:0;width:100%;max-width:560px;display:flex;flex-direction:column;overflow-y:auto;overscroll-behavior:contain;padding:14px 18px calc(16px + env(safe-area-inset-bottom,0px))}
.xp-tx p{margin:0 0 9px;font-size:18px;line-height:1.42;text-wrap:pretty}
.xp-tx{margin:auto 0}
.xp-res{padding-bottom:6%}
.xp-pe.mais{-webkit-mask:linear-gradient(#000 calc(100% - 46px),#0000)}
.xp-ap .xp-pe{padding-top:10px;padding-bottom:calc(10px + env(safe-area-inset-bottom,0px))}.xp-ap .xp-tx p{margin-bottom:6px;line-height:1.34}.xp-ap .xp-b{min-height:46px;padding-top:7px;padding-bottom:7px}.xp-ap .xp-bt{gap:7px}.xp-ap .xp-um{--b:calc(10px + env(safe-area-inset-bottom,0px))}
.xp-res p{font-size:21px;line-height:1.36}
.xp-tx h2{margin:0 0 6px;font:600 25px/1.15 var(--f-t)}
.xp-novo>*{animation:xp-sobe .4s both}.xp-novo>:nth-child(2){animation-delay:.07s}.xp-novo>:nth-child(3){animation-delay:.14s}.xp-novo>:nth-child(n+4){animation-delay:.21s}
@keyframes xp-sobe{from{opacity:0;transform:translateY(8px)}}
.xp-dia{margin:0 0 5px;font:600 14.5px/1.2 var(--f-t);color:light-dark(#0c6f69,#5fd6cb)}
.xp-fala{display:flex;gap:10px;align-items:center;margin:2px 0 10px}
.xp-fala .xp-av{flex:none;width:44px;height:44px;margin:0}
.xp-fala p{margin:0;padding:8px 13px 9px;border-radius:4px 16px 16px 16px;background:var(--card);box-shadow:0 0 0 1px var(--line);font-size:16.5px;line-height:1.35}
.xp-fala b{display:block;font:600 13.5px/1.2 var(--f-t);color:var(--tx2)}
.xp-bt{display:flex;flex-direction:column;gap:8px;padding-top:6px}
.xp-um{--b:calc(16px + env(safe-area-inset-bottom,0px));position:sticky;bottom:calc(0px - var(--b));margin-bottom:calc(0px - var(--b));padding:14px 0 var(--b);background:linear-gradient(transparent,var(--bg) 14px)}
.xp-b{display:flex;align-items:center;gap:10px;width:100%;min-height:50px;padding:9px 16px;border-radius:15px;background:var(--card);color:var(--tx);box-shadow:inset 0 0 0 1.5px var(--line);font:600 17px/1.2 var(--f-t);text-align:left}
.xp-b:active{transform:translateY(2px)}
.xp-b>span:first-child:not(:last-child){font-size:22px;line-height:1}
.xp-b small{display:block;margin-top:2px;font:600 14px/1.2 var(--f-b)}
.xp-b.xp-it{background:light-dark(#fff3cf,#4a3d17);box-shadow:inset 0 0 0 2px var(--sun-d)}
.xp-b.xp-ris{box-shadow:inset 0 0 0 2px light-dark(#c9302a,#ff8d84)}.xp-ris small{color:light-dark(#b3241d,#ff9f97)}
.xp-b.xp-c{justify-content:center;background:var(--tom-d);color:#fff;box-shadow:none}
.xp-chips{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 10px}
.xp-chips span{padding:4px 11px;border-radius:20px;background:light-dark(#dff3e6,#1f4535);color:light-dark(#17573a,#a6ecc6);font:600 14.5px/1.3 var(--f-t)}
.xp-lemb{display:flex;gap:11px;align-items:center;margin:0 0 8px;padding:8px 13px;border-radius:15px;background:var(--card);box-shadow:0 0 0 1px var(--line)}
.xp-lemb>span{font-size:27px;line-height:1}
.xp-lemb p{margin:0;font-size:15px;line-height:1.3;color:var(--tx2)}
.xp-lemb b{display:block;font:600 16.5px/1.25 var(--f-t);color:var(--tx)}
.xp-ou{display:block;margin:0 0 4px;font-size:14px;color:var(--tx2)}
[data-texto] .xp-p{flex-basis:108px}
.xp-a-onda{animation:xp-onda 5s ease-in-out infinite alternate}
.xp-a-resp{animation:xp-resp 3.2s ease-in-out infinite alternate}
.xp-a-boia,.xp-a-some{animation:xp-boia 4s ease-in-out infinite alternate}
.xp-a-balanca{animation:xp-balanca 4.4s ease-in-out infinite alternate}
.xp-a-treme{animation:xp-treme .5s ease-in-out 5}
.xp-a-pula{animation:xp-pula .7s ease-in-out infinite alternate}
.xp-a-chama{animation:xp-chama 1.7s ease-in-out infinite alternate}
.xp-a-pisca{animation:xp-pisca 5.5s linear infinite}
.xp-a-pisca2{animation:xp-pisca 4s linear infinite}
.xp-a-chove{animation:xp-chove .8s linear infinite}
.xp-a-anda,.xp-a-passa2{animation:xp-anda 9s ease-in-out infinite alternate}
.xp-a-corre3,.xp-a-corre2{animation:xp-anda 7s ease-in-out infinite alternate-reverse}
.xp-cam .xp-a-corre{animation:xp-corre 9s linear infinite}
@keyframes xp-onda{from{transform:translateX(-7px)}to{transform:translateX(7px)}}
@keyframes xp-resp{to{transform:scale(1.012)}}
@keyframes xp-boia{from{transform:translateY(3px)}to{transform:translateY(-4px)}}
@keyframes xp-balanca{from{transform:rotate(-1.1deg)}to{transform:rotate(1.1deg) translateY(-3px)}}
@keyframes xp-treme{25%{transform:translateX(-2px)}75%{transform:translateX(2px)}}
@keyframes xp-pula{to{transform:translateY(-7px)}}
@keyframes xp-chama{from{opacity:.82}to{opacity:1}}
@keyframes xp-pisca{0%,90%,94%,100%{opacity:1}92%,97%{opacity:.15}}
@keyframes xp-chove{from{transform:translate(5px,-22px)}to{transform:translate(-5px,22px)}}
@keyframes xp-anda{from{transform:translateX(-11px)}to{transform:translateX(11px)}}
@keyframes xp-corre{to{transform:translateX(-400px)}}
.xp-calmo,.xp-calmo *{animation:none!important;transition:none!important}
@media(prefers-reduced-motion:reduce){.xp-tela *{animation:none!important}}
@media(orientation:landscape) and (max-height:480px){.xp-tela{flex-direction:row;justify-content:center;--q:100vh}.xp-q{width:44%;height:100%}.xp-pe{width:56%;height:100%}.xp-x{right:auto;left:calc(8px + env(safe-area-inset-left,0px))}}
`);
})();
