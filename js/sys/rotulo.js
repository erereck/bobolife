/* BoboLife — Com o seu nome na embalagem (3 de 3): produto, rótulo, fábrica, preço, comercial, e o próprio rosto na prateleira pelo resto da vida (prefixo mr_).
   Escalas: f famoso adulto · c receita da família (13+) · k barraca na calçada (6 a 12). Quem nunca abre a tela não gasta um sorteio: todo gancho começa por tem(G).
   G.mr = { l: [produtos], m: o rótulo em cima da mesa (st 0 proposta, 1 rótulo, 2 fábrica e preço, 3 comercial), up, np: último popup e quantos, ul: última linha, us, cu: já usadas }
   produto = { k escala, i, n nome, f frase (índice ou [frase, miúda]), c cor, s selo, e rosto, a idade no rótulo, y ano, z inflação do ano, fb boa|bar|gal, pr, pz preço, gp dono do galpão,
     st n novo | p na prateleira | x saiu em yx, cl clássico, vd vendidas, v1 no primeiro ano, r saldo, q fabricadas, cx caixas na garagem, rk vai ter recall, rc ig fo ne (já aconteceu), au { n, g, av } de quem é o rosto herdado } */
'use strict';
(function () {
const B = window.B; if (!B || !B.sys || !B.sys.rotuloTxt || !B.sys.rotuloArte || !B.addMenu) return;
const X = B.sys.rotuloTxt, A = B.sys.rotuloArte, MR = B.sys.rotulo = {}, UI = () => B.ui, esc = s => B.esc(String(s == null ? '' : s)), P$ = v => B.price(v), DOM = typeof document !== 'undefined';
const cap = s => { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }, fp = (k, L, ok) => { let r; for (let i = 0; i < 9; i++) { r = B.freshPick('mr_' + k, L); if (!ok || ok(r)) return r; } return L.find(ok) || r; }, idade = G => G.me.age, CAT = { f: X.F, c: X.C, k: X.K };
const tem = G => !!(G && G.mr && Array.isArray(G.mr.l) && G.mr.l.length), st = G => { if (!G.mr || typeof G.mr !== 'object' || !Array.isArray(G.mr.l)) G.mr = { l: [] }; return G.mr; };
const meus = G => (tem(G) ? G.mr.l.filter(p => !p.au) : []), adultos = G => meus(G).filter(p => p.k !== 'k');
const fora = G => !!(G.prison || (B.away && B.away())), famoso = G => idade(G) >= 18 && ((G.fame || 0) >= 35 || (G.followers || 0) >= 1e5 || !!(B.astro && B.astro(G)));
const PERTO = ['mae', 'pai', 'irmao', 'conjuge', 'noivo', 'namorado', 'filho', 'neto', 'melhoramigo', 'avo'], luto = G => G.npcs.some(p => p && !p.alive && PERTO.includes(p.rel) && p.deathYear === G.year);
const escala = G => (idade(G) < 6 ? '' : idade(G) < 13 ? 'k' : famoso(G) ? 'f' : 'c');
const vaga = G => { const k = escala(G); return k === 'k' ? !meus(G).some(p => p.k === 'k') : !!k && adultos(G).length < 3 && (k === 'f' || adultos(G).filter(p => p.k === 'c').length < 2); };
const R = (k, i) => (CAT[k] || X.F)[i] || X.F.molho, def = p => R(p.k, p.i);

// gente
const SEU = ['mae', 'pai', 'avo', 'tio', 'irmao', 'primo', 'filho', 'neto', 'conjuge', 'cunhado', 'sobrinho', 'sogro', 'enteado', 'padrasto', 'noivo', 'namorado'], UNICO = ['mae', 'pai', 'conjuge', 'noivo', 'namorado'];
const nome = p => (!p ? '' : SEU.includes(p.rel) ? `${B.gp(p, 'seu', 'sua')} ${B.relName(p).toLowerCase()}${UNICO.includes(p.rel) ? '' : ' ' + B.first(p)}` : B.first(p));
const gente = (rels, f) => B.npcs(rels).filter(p => B.perto(p) && (!B.sys.home || !B.sys.home.perto || B.sys.home.perto(B.G, p)) && !p.coma && p.age >= 6 && (!f || f(p))), um = (rels, f) => { const L = gente(rels, f); return L.length ? B.pick(L) : null; };
const FAM = ['mae', 'pai', 'avo', 'irmao', 'tio', 'primo', 'conjuge', 'noivo', 'namorado', 'filho', 'neto', 'cunhado'], AMG = ['amigo', 'melhoramigo'], bicho = () => B.npcs(['pet'])[0] || null;
const GRU = { mae: 'mae', pai: 'pai', padrasto: 'pai', avo: 'avo', irmao: 'irmao', conjuge: 'conjuge', noivo: 'conjuge', namorado: 'conjuge', amigo: 'amigo', melhoramigo: 'amigo' }, grupo = p => GRU[p.rel] || (p.age < 18 && ['filho', 'neto', 'sobrinho', 'enteado'].includes(p.rel) ? (p.age < 12 ? 'cria' : 'teen') : 'outro');

// texto
const T = MR.T = (t, c) => String(t).replace(/\[([^[\]|]*)\|([^[\]|]*)\]/g, (m, h, f) => ((c.eg || (B.G && B.G.me.g)) === 'f' ? f : h)).replace(/<([^<>|]*)\|([^<>|]*)>/g, (m, h, f) => (c.pg === 'f' ? f : h)).replace(/\{(\w+)\}/g, (m, k, i, all) => { const v = c[k]; if (v == null) return m; const a = all.slice(0, i); return !a || /[.!?…]["”]?\s+["“]?$/.test(a) ? cap(v) : String(v); });
const ctx = (G, p, x) => { const D = def(p), g = D[2], eu = p.au || { n: G.me.first }; return Object.assign({ N: `“${p.n}”`, n: p.n, p: D[1], o: g, do: 'd' + g, no: 'n' + g, ao: g === 'a' ? 'à' : 'ao', um: (g === 'a' ? 'uma ' : 'um ') + D[1], us: p.vd === 1 ? D[3] : D[4], sai: p.vd === 1 ? 'saiu' : 'saíram', som: p.i === 'racao' ? 'Au.' : 'Miau.', vd: B.num(p.vd || 0), y: p.y, a: B.anos(p.a), id: B.anos(idade(G)), AN: B.anos(Math.max(1, G.year - p.y)), cx: p.cx || 0, ast: dita(p)[1], de: eu.n, E: G.me.first, A: g.toUpperCase(), T: D[1].toUpperCase(), T2: umDe(D) }, x); };
const umDe = D => `${D[5] === 'a' ? 'uma' : 'um'} ${D[1].startsWith(D[3]) ? D[1] : D[3] + ' de ' + D[1]}`; // “um pote de molho de tomate”, mas “um colchão”
const frase = p => (Array.isArray(p.f) ? p.f : def(p)[13][p.f] || def(p)[13][0]);
const MIUDA = { f: 'O jurídico pediu este asterisco.', c: 'Palavra de quem lavou a panela.', k: 'Fui eu que escrevi.' };
const dita = (p, f) => { const c = { E: p.au ? p.au.n : B.G.me.first, eg: p.au && p.au.g }; return (f || frase(p)).map(t => T(t, c)); }, FR = p => def(p)[13].map(f => dita(p, f)); // a frase é de quem está no rótulo, mesmo depois de herdado
const nomes = (G, m) => { const b = bicho(), c = { S: G.me.last || G.me.first, E: G.me.first, B: b && b.first, V: m.v || 'a Casa', DE: B.g('do ', 'da ') + G.me.first }; return R(m.k, m.i)[12].filter(n => !/\{B\}/.test(n) || b).map(n => T(n, c).slice(0, 26)); };
const selos = (G, m) => (m.k === 'k' ? X.SELOK : m.k === 'c' ? X.SELOC : X.SELO.concat(B.npcs('mae').some(p => !p.away) ? ['Aprovado pela minha mãe'] : []));
const rostos = (G, m) => X.ROSTO.filter(r => (r[0] !== 'mini' || idade(G) >= 20) && (m.k !== 'k' || ['ri', 'chora'].includes(r[0])));

// preço com centavos
const preco = (G, k, i, j) => { const b = R(k, i)[8][j], v = b * (G.cpi || 1); return v >= 100 ? Math.round(v / 10) * 10 - (v >= 1000 ? 10 : 0) : b % 1 ? Math.max(0.99, Math.floor(v) + 0.9) : Math.max(1, Math.round(v)); };
const reais = v => (v % 1 ? 'R$ ' + v.toFixed(2).replace('.', ',') : B.fmt(v)).replace(' ', '\u00a0');

// o desenho
const carinha = (o, e, hap, a) => { const p = { id: 'mrx', first: o.n || o.first, g: o.g, av: o.av, age: a, hap, bond: hap, alive: true, rel: 'amigo' }; try { return B.avatar ? B.avatar(p, Object.assign({ plain: true }, e === 'esc' ? { x: Object.assign({}, o.av && o.av.x, { o: 'esc' }) } : {})) : ''; } catch (er) { return ''; } };
const rostoDe = (G, p) => { const o = p.au || { n: G.me.first, g: G.me.g, av: G.me.av }, r = X.ROSTO.find(x => x[0] === p.e) || X.ROSTO[0]; if (p.k === 'k') return A.lapis(o.av, o.g, r[2]); return carinha(o, p.e, r[2], p.e === 'mini' ? 7 : p.a); };
const dados = MR.dados = (G, p) => { const D = def(p), f = dita(p); return { sh: D[6], c: p.c, n: p.n, t: D[1], f: f[0], a: f[1], s: p.s, e: D[0], e2: p.i === 'chinelo' ? D[0] : '', m: D[10] || '', j: p.k === 'f' ? '' : p.k, v: p.y ? Math.max(0, G.year - p.y) : 0, r: rostoDe(G, p) }; };
const mini = (G, p) => A.pack(dados(G, p)), cena = (G, p, o) => A.cena(dados(G, p), Object.assign({ pr: p.pz ? reais(p.pz) : '' }, o));
const miuda = p => { const f = dita(p); return f[1] ? `<p class="mr-as">*${esc(f[1])}</p>` : ''; };

// A MESA: propostas, rótulo, fábrica, comercial
const receita = G => { const p = ['avo', 'mae', 'tio', 'pai'].map(r => G.npcs.find(p => p.rel === r)).find(Boolean), n = p && ' ' + B.first(p); return p ? (p.g === 'f' ? 'a ' : 'o ') + { avo: B.gp(p, 'Vô', 'Vó') + n, mae: 'Mãe', pai: 'Pai', tio: B.gp(p, 'Tio', 'Tia') + n }[p.rel] : ''; }; // de quem veio, para o nome do pote
const mesa = G => { const s = st(G), k = escala(G), ja = meus(G).map(p => p.i); if (!s.m || s.m.k !== k) s.m = { k, st: 0, of: B.shuffle(Object.keys(CAT[k]).filter(i => !ja.includes(i))) }; return s.m; };
const sorteia = (G, m) => { m.n = B.pick(nomes(G, m)); m.f = B.rand(0, R(m.k, m.i)[13].length - 1); m.c = B.rand(0, 7); m.s = B.pick(selos(G, m)); m.e = B.chance(0.4) ? 'ri' : B.pick(rostos(G, m))[0]; };
const monta = (G, m, i) => { m.i = i; m.of = m.of.filter(x => x !== i).concat(i); m.v = m.k === 'c' ? receita(G) : ''; sorteia(G, m); m.a = idade(G); m.st = m.pr = 1; for (const k of ['fb', 'cm', 've', 'pz']) delete m[k]; };
const gira = (L, v) => L[(L.indexOf(v) + 1) % L.length];
const troca = (G, m, q) => {
  if (q === 'n') m.n = gira(nomes(G, m), m.n); else if (q === 'f') m.f = Array.isArray(m.f) ? 0 : (m.f + 1) % R(m.k, m.i)[13].length; else if (q === 'c') m.c = (m.c + 1) % A.PAL.length; else if (q === 's') m.s = gira(selos(G, m).concat(''), m.s); else if (q === 'e') m.e = gira(rostos(G, m).map(r => r[0]), m.e);
  else { const c = m.c; do sorteia(G, m); while (m.c === c); }
};
const escreve = async (G, m, q) => {
  const N = q === 'n', L = N ? nomes(G, m).map(t => ({ t })) : FR(m).map(f => ({ t: f[0], sub: '*' + f[1] })), j = await UI().modal({ icon: N ? '🏷️' : '💬', title: N ? 'Qual é o nome?' : 'O que vai escrito?', choices: L.concat({ t: '✏️ Escrever eu' }), plain: true });
  if (j == null || j < 0 || !G.mr || G.mr.m !== m) return null; if (j < L.length) { if (N) m.n = L[j].t; else m.f = j; return null; }
  const v = await UI().ask(N ? 'O nome no rótulo' : 'A frase do rótulo', N ? 'Até 22 letras. Cabe um sobrenome.' : m.k === 'f' ? 'Até 44 letras. A letra miúda é com o jurídico.' : 'Até 44 letras. O asterisco vem de brinde.', N ? m.n : '', { max: N ? 22 : 44, ok: 'Imprimir' }); if (!v || !String(v).trim()) return null;
  if (N) m.n = String(v).trim(); else m.f = [String(v).trim(), MIUDA[m.k]]; return null;
};
// alguém da casa olha o rótulo pronto
const olha = (G, m) => {
  const bom = p => p.bond == null || p.bond > 25, L = gente(FAM, bom), p = L.length && B.chance(0.8) ? B.pick(L) : um(AMG, bom) || (L.length ? B.pick(L) : null); if (!p) { m.ve = null; return; }
  const V = X.VE, c = ctx(G, m, { pg: p.g }), esp = [].concat(V[m.e] || [], m.c === 4 ? V.c4 : [], m.c === 7 && m.k === 'f' ? V.c7 : []), rel = (V[grupo(p)] || V.outro).filter(t => idade(G) >= 20 || !/mudança|da minha escola/.test(t));
  m.ve = [p.id, T(p.rel === 'mae' && /minha mãe/.test(m.s) ? V.maeselo[0] : esp.length && B.chance(0.55) ? B.pick(esp) : fp('ve_' + grupo(p), V[grupo(p)] || V.outro, t => rel.includes(t)), c)];
};

// contas (em reais de hoje)
const F = G => Math.max(30, Math.min(100, G.fame || 0, 100)), FORCA = G => Math.max(F(G), (G.followers || 0) > 1e5 ? 38 : 0);
const redondo = v => (v >= 1000 ? Math.round(v / 500) * 500 : Math.round(v / 10) * 10);
const custo = (G, m, fb) => { if (m.k === 'k' || idade(G) < 18) return 0; if (m.k === 'c') return P$({ boa: 320, bar: 140, gal: 180 }[fb]); const f = FORCA(G); return P$(redondo({ boa: 18000 + f * 700, bar: 6000 + f * 250, gal: 15000 + f * 500 }[fb])); };
const lote = (G, m) => { const D = R(m.k, m.i); return Math.max(40, Math.round((15000 + FORCA(G) * 500) / (0.45 * D[8][1]) / 10) * 10); };
const LUGAR = {
  c: { boa: ['⛪', 'Na feira da rua da igreja', 'Movimento bom, toalha emprestada'], bar: ['🚪', 'No portão de casa', 'Você, uma cadeira e quem passar'], gal: ['⚽', 'Na beira do campinho', 'Dois times e a torcida de um só'] },
  k: { boa: ['🌳', 'Na calçada', 'Passa gente, passa cachorro'], bar: ['🏫', 'Na saída da escola', 'Todo mundo com sede e sem dinheiro'], gal: ['🏠', 'No portão, com a casa inteira olhando', 'Se faltar freguês, eles descem'] }
};
const donoGalpao = G => um(['primo', 'cunhado', 'tio', 'irmao', 'sobrinho'], p => p.age >= 20) || um(AMG, p => p.age >= 20);
const fabricas = (G, m) => {
  if (m.k !== 'f') return ['boa', 'bar', 'gal'].map(k => ({ k, i: LUGAR[m.k][k][0], t: LUGAR[m.k][k][1], s: LUGAR[m.k][k][2], v: custo(G, m, k) })); if (m.gp === undefined) { const p = donoGalpao(G); m.gp = p ? p.id : 0; } const p = m.gp && B.npc(m.gp), q = lote(G, m), D = R('f', m.i);
  return [{ k: 'boa', i: '🏭', t: 'Uma fábrica de verdade', s: 'Touca, crachá e laudo. Você fica com 6% das vendas', v: custo(G, m, 'boa') }, { k: 'bar', i: '🧪', t: 'Barato e cheiroso', s: 'O cheiro ainda não foi identificado. Você fica com 7%', v: custo(G, m, 'bar') }, { k: 'gal', i: '🛖', t: `${p ? cap(nome(p)) : 'Um primo de alguém da equipe'} tem um galpão`, s: `Cabem ${B.num(q)} ${D[4]}. O que vender é seu; o que sobrar, também`, v: custo(G, m, 'gal') }];
};
const PRECO = { f: ['Vende mais e rende pouco', 'O mesmo preço do produto ao lado', 'Quem compra conta para todo mundo quanto pagou'], c: ['Preço de vizinho', 'Preço de feira', 'Preço de loja de aeroporto'], k: ['Barato demais. O pessoal desconfia', 'O preço que um adulto sugeriu', 'Vendendo um, já dá para a bicicleta'] };

// o comercial
const cats = (m, D) => (m.k === 'f' ? D[7] + '*' : m.k === 'c' ? 'f' : 'l');
const paraP = (G, q, m) => (q === 'M' ? um(['mae', 'pai']) : m.k === 'k' ? um(['mae', 'pai', 'avo', 'irmao', 'padrasto'], p => p.age >= 14) : um(FAM.concat(AMG), p => p.age >= 14));
const quem = s => [s[2][3], s[3][3]].find(x => x && x !== 'F') || (/\{P\}/.test(s[2][1] + s[3][1]) ? 'P' : '');
const falas = (G, m) => { const D = R(m.k, m.i), C = cats(m, D); let L = X.CM.map((s, i) => i).filter(i => { const s = X.CM[i]; if (![...s[0]].some(c => C.includes(c)) || (s[0] === '*' && m.k !== 'f')) return false; const pp = quem(s); return !pp || !!paraP(G, pp, m); }); const us = G.mr.cu || [], novo = L.filter(i => !us.includes(i)); if (novo.length >= 3) L = novo; const pr = B.shuffle(L.filter(i => X.CM[i][0] !== '*')), ge = B.shuffle(L.filter(i => X.CM[i][0] === '*')); return B.shuffle(pr.slice(0, 2).concat(ge, pr.slice(2)).slice(0, 3)); };
const grava = (G, m, i) => { const s = X.CM[i], q = quem(s), p = q ? paraP(G, q, m) : null; m.cm = i; m.pp = p ? p.id : 0; G.mr.cu = (G.mr.cu || []).concat(i).slice(-12); };
const fala = (G, p, i) => T(X.CM[i][1], ctx(G, p, { N: p.n }));
const quadros = (G, p) => {
  const s = X.CM[p.cm], q = p.pp ? G.npcs.find(x => x.id === p.pp) : null, c = ctx(G, p, { P: q ? nome(q) : 'alguém da equipe', pg: q && q.g, N: p.n }), d = dados(G, p), eu = h => carinha(G.me, p.e === 'esc' ? 'esc' : '', h, p.a), ele = () => carinha(q, '', 60, q.age);
  return [{ h: 90, leg: '', fala: fala(G, p, p.cm) }].concat([s[2], s[3]].map(z => ({ h: z[0], leg: T(z[1], c), fala: z[2] ? T(z[2], c) : '', de: z[3] === 'F' ? 2 : z[3] && q ? 1 : 0, b: (/\{P\}/.test(z[1]) || (z[3] && z[3] !== 'F')) && q ? ele() : '' }))).map((z, k) => ({ leg: z.leg, svg: A.quadro(k, d, { a: eu(z.h), b: z.b, fala: z.fala, de: z.de, leg: z.leg }) }));
};
const tira = (G, p, nova) => `<div class="mr-tira${nova ? ' nova' : ''}">${quadros(G, p).map(q => `<figure>${q.svg}${q.leg ? `<figcaption>${esc(q.leg)}</figcaption>` : ''}</figure>`).join('')}</div>`;

// pôr na prateleira
const LANCA = ['{N} chegou às prateleiras: {um}, com o seu rosto e a sua palavra.', 'Você lançou {um}, {N}. Na festa, o nome saiu errado no bolo.', 'Saiu {N}, {um} assinad{o} por você. A assinatura é maior que o aviso de alergia.', 'O primeiro caminhão de {N} saiu às cinco da manhã. Você acenou. O motorista pediu para ver a nota.'];
const diz = (G, t, c, h) => { B.log(t, c || ''); const b = G.log[G.log.length - 1], i = b && b.items[b.items.length - 1]; if (h && i && i.t === t && !i.h && h.length <= 34) i.h = h; };
const recebe = (G, v) => { if (v > 0) { const SP = B.sys.special; return SP && SP.starEarn ? SP.starEarn(v) : (B.earn(v), v); } if (v < 0) { v = -Math.min(-v, Math.max(0, G.money)); B.money(v); } return v; };
const lanca = G => {
  const m = G.mr && G.mr.m; if (!m || m.st !== 3 || m.cm == null || !m.fb) return null; const v = custo(G, m, m.fb), D = R(m.k, m.i);
  if (m.k === 'f' && B.bigFull && B.bigFull()) return B.bigFull(); if (v > Math.max(0, G.money)) return { t: `Faltam ${B.fmt(v - Math.max(0, G.money))}. O rótulo fica guardado aqui até o dinheiro aparecer.`, icon: '💸' }; if (!B.limit('mr_lanca', 1)) return { t: 'Um lançamento por ano. A gráfica pediu.', icon: '🖨️' };
  if (v) B.money(-v); if (m.k === 'f' && B.bigUse) B.bigUse();
  const p = { k: m.k, i: m.i, n: m.n, f: m.f, c: m.c, s: m.s, e: m.e, a: m.a || idade(G), y: G.year, z: Math.round((G.cpi || 1) * 100) / 100, fb: m.fb, pr: m.pr, pz: preco(G, m.k, m.i, m.pr), st: 'n', vd: 0, r: -v }; if (m.gp && m.fb === 'gal') p.gp = m.gp; if (m.k === 'f' && m.fb === 'gal') p.q = lote(G, m);
  const s = st(G); s.l.push(p); delete s.m; B.stat('hap', 5);
  if (p.k === 'f') { B.fame(1); diz(G, T(fp('lc', LANCA), ctx(G, p)), 'good', p.n); B.memory(`Pôs o próprio rosto n${umDe(D)}: “${p.n}”`, D[0]); }
  else feira(G, p); return p;
};
const pmDe = G => { const p = um(['mae', 'pai', 'avo', 'padrasto']) || um(FAM) || um(AMG); return p ? nome(p) : 'alguém da vizinhança'; };
// a feira e a calçada contam no mesmo dia
const feira = (G, p) => {
  const D = def(p), k = p.k === 'k', base = k ? { boa: 14, bar: 11, gal: 9 }[p.fb] : { boa: 60, bar: 26, gal: 38 }[p.fb], q = Math.round(base * D[9]), f = B.clamp((k ? [1, 0.75, 0.06] : [0.98, 0.78, 0.42])[p.pr] + B.randf(-0.3, 0.22), 0.05, 1); p.vd = Math.max(1, Math.round(q * f)); if (k && p.pr === 2) p.vd = B.chance(0.7) ? 1 : 2;
  const n = f > 0.8 ? 2 : f > 0.42 ? 1 : 0, bruto = Math.round(p.vd * p.pz), t = T(fp('fe' + (k ? 'k' : '') + n, k ? X.FEIRA['k' + n] : X.FEIRA[n], t => (p.vd > 3 || !/, todos|a maior parte|, dois para|metade/.test(t)) && (D[6] === 'jarra' && p.i !== 'brigadeiro' || !/bebeu/.test(t)) && (p.fb === 'boa' || !/bênção|barraca do lado/.test(t)) && (D[3] === 'pote' || !/pote vazio/.test(t))), ctx(G, p, { PM: pmDe(G) })); p.v1 = p.vd; p.r += bruto; if (k || idade(G) < 18) B.money(bruto); else B.earn(bruto);
  if (!k && n === 2 && B.chance(0.6)) { p.st = 'p'; p.cl = 1; } else { p.st = 'x'; p.yx = G.year; } if (!k && q - p.vd > 11) p.cx = Math.max(1, Math.round((q - p.vd) / 12)); B.stat('hap', n + 2);
  p.fr = `${t} ${k ? `No bolso, ${B.fmt(bruto)}.` : p.r >= 0 ? `Sobraram ${B.fmt(p.r)}.` : `Faltaram ${B.fmt(-p.r)} para empatar.`}`; diz(G, `${k ? `Você abriu uma barraca de ${D[1]}, com rótulo e tudo.` : `Você vendeu ${p.n}, ${D[2]} ${D[1]} da família.`} ${p.fr}`, n ? 'good' : '', p.n); if (n === 2) B.memory(k ? `Teve uma barraca de ${D[1]} na calçada` : `Vendeu ${D[2]} ${D[1]} da família na feira`, D[0]);
};

// o ano da fábrica
const procura = (G, p) => { const D = def(p); return 60000 * D[9] * Math.pow(10, (FORCA(G) - 50) / 40) * [1.6, 1, 0.4][p.pr] * (p.fb === 'gal' ? 0.12 : p.fb === 'boa' ? 1.1 : 1); };
const rende = (p, vd) => vd * p.pz * (p.fb === 'boa' ? 0.06 : p.fb === 'bar' ? 0.07 : 0.8);
const bonito = v => (v > 1e5 ? Math.round(v / 1000) * 1000 : v > 1000 ? Math.round(v / 10) * 10 : Math.round(v));
const primeiroAno = (G, p) => {
  const D = def(p), sorte = Math.exp(B.gauss(0, 0.55)); let vd = Math.min(4e6, procura(G, p) * sorte); if (p.q) { if (B.chance(0.2)) vd *= 0.35; vd = Math.min(p.q, vd); } p.vd = p.v1 = Math.max(9, bonito(vd));
  const g = recebe(G, Math.round(rende(p, p.vd))); p.r += g; const n = p.q ? (p.vd >= p.q * 0.85 ? 2 : p.vd >= p.q * 0.45 ? 1 : 0) : sorte > 1.5 && p.r >= 0 ? 2 : p.r < 0 || sorte < 0.45 ? 0 : sorte > 1.1 ? 2 : 1; p.st = 'p'; if (B.chance([0.08, 0.34, 0.6][n])) p.cl = 1; if (p.q && p.q > p.vd) p.cx = Math.max(1, Math.min(400, Math.round((p.q - p.vd) / 24)));
  if (B.chance({ boa: 0.05, bar: 0.4, gal: 0.3 }[p.fb])) p.rk = 1; if (n === 2) B.fame(1);
  const vo = um(['avo']) || um(['mae']), q = p.gp && B.npc(p.gp), c = ctx(G, p, { PM: pmDe(G), VO: vo ? nome(vo) : '', CI: cidade(G), dl: D[5] === 'a' ? 'delas' : 'deles' }); let t = T(fp('an' + n, X.ANO[n], t => !/\{VO\}/.test(t) || (vo && p.vd > 40)), c); if (q && q.alive && B.chance(0.6)) t += ' ' + T(fp('gp', X.GALPAO), { Q: B.first(q), QD: B.gp(q, 'o ', 'a ') + B.first(q), pg: q.g });
  diz(G, `${t} ${T(fp('sd' + (p.r >= 0 ? 'm' : 'p'), p.r >= 0 ? X.SALDO.m : X.SALDO.p), { R: B.fmt(Math.abs(p.r)) })}`, n === 2 ? 'good' : p.r < 0 ? 'bad' : '', p.n);
};
const outroAno = (G, p) => {
  const vd = Math.round((p.ua || p.v1) * (p.cl ? B.randf(0.86, 1.08) : B.randf(0.42, 0.78))); p.ua = vd; if (p.q && !p.cl) { p.st = 'x'; p.yx = G.year; return; }
  if (!p.cl && (vd < p.v1 * 0.22 || G.year - p.y > 6)) { p.st = 'x'; p.yx = G.year; return; } p.vd += vd; const g = Math.round(vd * p.pz * (G.cpi || 1) / (p.z || 1) * 0.04 * Math.max(0.08, 1 - (G.year - p.y) / 10)); p.r += recebe(G, g);
};

// O QUE VOLTA
const quieto = G => fora(G) || idade(G) < 6 || luto(G) || (B.anoCheio && B.anoCheio(G)) || (G._queue && G._queue.length > 1);
const doC = c => (B.G.mr && B.G.mr.l || [])[c.i] || null;
const eco = G => {
  const s = G.mr, us = s.us = s.us || [], L = [], Q = { PP: um(['pai', 'tio', 'avo'], p => p.g === 'm'), AM: um(AMG), VO2: um(['mae', 'avo']), FI: um(['filho', 'neto', 'sobrinho'], p => p.age <= 12) };
  const V = { pr: (p, n) => p.st === 'p' && n <= 24, cx: p => p.cx > 3, saiu: p => p.st === 'x' && G.year - p.yx <= 2, vel: (p, n) => n >= 22, cla: (p, n) => p.cl && p.st === 'p' && n >= 15 && p.a <= idade(G) - 15 };
  X.ECO.forEach(([k, t, q], i) => { if (!us.includes(i) && !(q in Q && !Q[q])) for (const p of s.l) { const n = G.year - p.y; if (!p.au && n > 0 && (k === 'casa' ? p.k === q.toLowerCase() && n >= 15 : p.k === 'f' && V[k](p, n)) && (def(p)[3] === 'pote' || !/um pote/.test(t))) L.push([p, i]); } });
  if (!L.length) return null; const [p, i] = B.pick(L), N = {}; for (const k in Q) N[k] = Q[k] && nome(Q[k]);
  return () => { us.push(i); return T(X.ECO[i][1], ctx(G, p, Object.assign(N, { PM: pmDe(G), VZ: reais(Math.max(20, Math.round(p.pz * (G.cpi || 1) / (p.z || 1) * 4))), CH: reais(p.pz), CI: cidade(G) }))); };
};
const cidade = G => { const C = ((B.COUNTRIES || {})[G.country] || {}).cities || ['Bobópolis'], L = C.filter(c => c !== G.city); return B.pick(L.length ? L : C); };
B.on('year', G => {
  if (!tem(G) || G.dead) return; const s = G.mr, novo = s.l.find(p => p.st === 'n' && p.y < G.year);
  if (!fora(G)) for (const p of s.l) if (p.k === 'f' && !p.au && p.st === 'p') outroAno(G, p); if (novo) { primeiroAno(G, novo); s.ul = G.year; return; }
  if (quieto(G) || G.year - (s.ul || -99) < 4 || !B.chance(0.45)) return;
  const h = s.l.find(p => p.au && p.st === 'p' && !p.hl), e = h && idade(G) >= 8 ? () => { h.hl = 1; return T(fp('he', X.HERDA), ctx(G, h, { de: deQuem(G, h) })); } : eco(G); if (e) B.cor({ k: 'mr_eco', p: 3, fn: g => { s.ul = g.year; return e(); } });
}, 64);
const deQuem = (G, p) => { const q = G.npcs.find(x => ['mae', 'pai', 'avo'].includes(x.rel) && x.first === p.au.n); return q ? `d${B.gp(q, 'o seu ', 'a sua ')}${B.relName(q).toLowerCase()}${q.rel === 'avo' ? ' ' + q.first : ''}` : 'de ' + p.au.n; };

// popups: cada um só uma vez, no máximo três na vida, com seis anos entre um e outro; entram no sorteio do ano, no lugar de outro
const abre = (G, k, f) => (!tem(G) || quieto(G) || (G.mr.np || 0) >= 3 || G.year - (G.mr.up || -99) < 6 || G.mr.l.some(p => p[k]) ? null : G.mr.l.find(p => !p.au && f(p, G.year - p.y)) || null);
const naLoja = p => p.k === 'f' && p.st === 'p' && p.v1;
// opção = [o que se lê, (G, produto, c) => [texto, cor, humor, fama, dinheiro]]; {R} é o que entrou ou saiu de verdade
const cena1 = (id, mk, o, f, x, L) => B.ev(Object.assign({ id, once: false, cor: false, min: 18, cond: G => !!abre(G, mk, f), setup: G => { const p = abre(G, mk, f), c = p && x(G, p); if (!c) return null; p[mk] = G.mr.up = G.year; G.mr.np = (G.mr.np || 0) + 1; c.t = T(c.t, ctx(G, p)); return Object.assign({ i: G.mr.l.indexOf(p) }, c); }, text: (G, c) => c.t,
  choices: L.map(([t, fx]) => ({ t, fx: (G, c) => { const p = doC(c), [s, cor, hap, fama, v] = fx(G, p, c); B.stat('hap', hap); if (fama) B.fame(fama); const r = v ? recebe(G, Math.round(v)) : 0; p.r += r; return { t: T(s, ctx(G, p, { R: B.fmt(Math.abs(r)), P: c.nq })), c: cor }; } })) }, o));
cena1('mr_recall', 'rc', { p: 1.2, icon: '☎️', dx: 'O recall', title: 'Sobre o seu produto' }, p => naLoja(p) && p.rk, (G, p) => ({ v: P$(redondo(14000 + FORCA(G) * 320)), t: 'O telefone tocou às sete da manhã. Era da fábrica, com voz de quem já estava em pé há horas. ' + def(p)[14] }), [
  ['Recolher tudo e pedir desculpas', (G, p, c) => { B.karma(4); return [fp('rca', ['Recolher {N} custou {R}. Uma senhora não quis devolver. Disse que já tinha se apegado.', 'Os caminhões voltaram cheios. Custou {R}, e o seu pedido de desculpas foi elogiado por gente que nem comprou.']), '', -2, 1, -c.v]; }],
  ['Dizer que é edição de colecionador', (G, p, c) => { if (B.chance(0.55)) return ['Funcionou. Teve gente procurando justamente {N} com defeito, e você ganhou {R} com a sobra. A fábrica quer saber se dá para errar de novo.', 'good', 6, 2, c.v * 0.8]; p.st = 'x'; p.yx = G.year; return ['Ninguém colecionou. O órgão de defesa do consumidor, sim: {R} em multa, e {N} fora da prateleira.', 'bad', -5, -3, -c.v * 1.5]; }],
  ['Gravar um vídeo usando, sem medo', () => (B.chance(0.5) ? ['Você usou {N} por um minuto inteiro, olhando para a câmera, sem piscar. As vendas voltaram. O seu olho esquerdo também, na quinta.', 'good', 5, 3] : ['No segundo quarenta, a câmera pegou você olhando para a saída. O vídeo tem trilha de suspense agora.', 'bad', -3, -1])]
]);
cena1('mr_igual', 'ig', { p: 0.3, icon: '👯', dx: 'A imitação', title: 'Você já viu esse rótulo' }, (p, n) => naLoja(p) && n >= 1, G => { const r = G.rv && G.rv.id && B.npc(G.rv.id), n = B.pick(['O Verdadeiro', 'Quase Isso', 'Sem Rosto, Mais Barato']); return { t: r && r.alive && r.age >= 18 ? `${r.first} também lançou {um}. A mesma cor, a mesma tampa e um sorriso meio centímetro maior que o seu. O nome é “${n}” e foi posto na prateleira exatamente ao lado.` : `Apareceu {um} igual ao seu: a mesma cor, a mesma letra e, no lugar do seu rosto, um desenho de alguém muito parecido com você. O nome é “${n}”.` }; }, [
  ['Fazer uma prova às cegas, em público', () => (B.chance(0.55) ? ['De cem pessoas vendadas, 71 escolheram {N}. As outras escolheram a venda, que era macia.', 'good', 6, 2] : ['Você participou da prova, com venda. Escolheu o outro. Duas vezes.', 'bad', -4, 2])],
  ['Escrever “O original” no seu', (G, p) => { p.s = 'O original'; return ['Na semana seguinte, o outro dizia “O anterior ao original”.', '', 3]; }]
]);
cena1('mr_fora', 'fo', { p: 0.5, icon: '🌍', dx: 'Febre lá fora', title: 'Febre em outro país' }, (p, n) => naLoja(p) && n >= 2 && n <= 18, (G, p) => { const C = B.COUNTRIES || {}, L = ['JP', 'IT', 'AR', 'PT', 'US', 'FR', 'DE', 'AU', 'CA', 'MX', 'ES'].filter(k => C[k] && k !== G.country), pa = L.length && C[B.pick(L)].name; return pa && { v: P$(redondo(20000 + FORCA(G) * 900)), t: `Sem ninguém explicar, {N} virou febre num lugar: ${pa}. Venderam ${B.num(Math.round(p.v1 * B.randf(0.6, 1.4) / 10) * 10 + 7)} num mês. Lá, ${def(p)[15]}.` }; }, [
  ['Ir até lá ver com os próprios olhos', (G, p, c) => [fp('foi', ['No aeroporto, quarenta pessoas gritaram o nome {do} {p}, e não o seu. Você voltou com {R} e uma medalha de um prefeito.', 'Fizeram uma estátua sua de quatro metros, de braços abertos, segurando {o} {p}. Pagaram {R}. A estátua ficou parecida com o seu tio.']), 'good', 9, 3, c.v]],
  ['Mandar um vídeo explicando para que serve', () => ['O vídeo passou lá no horário nobre, no programa de humor. Continuam achando que quem não entendeu {o} {p} foi você.', '', 2, 1]]
]);
const netinho = q => q.age >= 5 && q.age <= 13;
cena1('mr_neto', 'ne', { p: 0.8, min: 45, icon: '🫙', dx: 'O rosto no pote', title: 'Quem é essa pessoa?' }, (p, n) => p.k !== 'k' && n >= 15 && !!um(['neto'], netinho), (G, p) => { const q = um(['neto'], netinho); return q && { q: q.id, nq: q.first, t: `${q.first} achou {N} no fundo do armário, de {y}. Virou o rótulo, limpou com o dedo e ficou olhando. “Quem é essa pessoa?” ${p.st === 'p' ? 'O mercado ainda vende igual.' : 'Venceu faz tempo.'}` }; }, [
  ['Dizer que é você', (G, p, c) => { const q = B.npc(c.q); if (q) B.bond(q, 8); return ['{P} olhou para o rótulo, para você e de novo para o rótulo. Pediu um documento. Depois levou a embalagem para a escola e cobrou ingresso.', 'good', 8]; }],
  ['Dizer que é um parente distante', (G, p, c) => { const q = B.npc(c.q); if (q) B.bond(q, 4); return ['{P} achou [o|a] parente bonit[o|a] e perguntou se ainda estava viv[o|a]. Você respondeu que sim, que anda por aí.', '', 5]; }]
]);
// o popup nasce com texto simples (é o que fica salvo); a embalagem entra na hora de mostrar
const pop0 = B.popup;
B.popup = function (d) { if (d && !d.html && d.ctx && /^mr_/.test(d.ev || '')) { try { const p = doC(d.ctx); if (p) { d.html = `<div class="mr-pop">${mini(B.G, p)}</div><p>${esc(d.text)}</p>`; d.icon = ''; } } catch (e) { console.error('rótulo', e); } } return pop0.apply(this, arguments); };

// quem continua a família herda o rosto na prateleira
B.on('newLife', (G, leg, old) => {
  if (!G) return; const o = leg && old && old.mr; if (!o || !Array.isArray(o.l)) { delete G.mr; return; } const L = o.l.filter(p => p.k !== 'k' && p.st === 'p').slice(-2).map(p => { const q = JSON.parse(JSON.stringify(p)); if (!q.au) q.au = { n: old.me.first, g: old.me.g, av: JSON.parse(JSON.stringify(old.me.av || {})) }; delete q.hl; delete q.fr; return q; }); if (L.length) G.mr = { l: L }; else delete G.mr;
}, 61);

// TELAS
const atualiza = () => UI().refresh(), topo = () => { atualiza(); const b = DOM && document.getElementById('sheetBody'); if (b) b.scrollTop = 0; }, passo = (m, n) => { m.st = n; topo(); };
const TIT = { f: ['O que vai levar o seu nome?', 'O rótulo', 'Fábrica e preço', 'O comercial'], c: ['O que vai para o pote?', 'O rótulo', 'Onde e por quanto', 'A propaganda'], k: ['O que vai ter na barraca?', 'O rótulo a lápis', 'Onde e por quanto', 'O que você grita'] };
let novaTira = 0;
const vCria = MR.vCria = () => {
  const G = B.G, m = mesa(G), k = m.k, t = TIT[k], D = m.i ? R(k, m.i) : null, prox = (icon, tx, fn, o) => Object.assign({ icon, t: tx, hot: true, go: true, cls: 'mr-vai', fn }, o);
  if (m.st === 0) return { title: t[0], items: m.of.slice(0, 3).map(i => { const E = R(k, i), b = { k, i, n: nomes(G, { k, i, v: null })[0], f: 0, c: (i.length * 3 + i.charCodeAt(1)) % 8, s: '', e: 'ri', a: idade(G) }; return { cls: 'mr-op', icon: mini(G, b), t: cap(E[1]), s: E[11], fn: () => { monta(G, m, i); passo(m, 1); } }; }).concat({ icon: '🔄', t: k === 'f' ? 'Nada disso. Mostra mais' : 'Outra ideia', s: k === 'f' ? 'A agência trouxe a pasta inteira' : '', cls: 'slim', fn: () => { m.of = m.of.slice(3).concat(m.of.slice(0, 3)); atualiza(); } }) };
  if (m.st === 1) return { title: t[1], top: `<div class="mr-pal" data-mr-pal>${cena(G, m, { pr: '', vb: '30 8 300 342' })}</div>${miuda(m)}<p class="mr-dica">Toque em qualquer pedaço do rótulo para trocar.</p>`,
    items: [{ cls: 'mr-tl', tiles: [['🏷️', 'Nome', 'n'], ['💬', 'Frase', 'f'], ['🙂', 'Rosto', 'e'], ['🎨', 'Cor', 'c'], ['✴️', 'Selo', 's'], ['🎲', 'Surpresa', '*']].map(([icon, t, q]) => ({ icon, t, fn: () => { if ('nf'.includes(q)) return UI().act(() => escreve(G, m, q)); troca(G, m, q); atualiza(); } })) }, prox('✅', 'É este', () => { olha(G, m); passo(m, 2); }, { s: k === 'f' ? 'Falta a fábrica, o preço e o comercial' : k === 'c' ? 'Falta escolher onde e por quanto' : 'Falta achar uma mesinha' }), { icon: '↩️', t: k === 'k' ? 'Vender outra coisa' : 'Escolher outro produto', cls: 'slim', fn: () => passo(m, 0) }],
    mount: el => { const p = el.querySelector('[data-mr-pal]'); if (p) p.addEventListener('click', e => { const g = e.target.closest && e.target.closest('[data-mr]'), q = g ? g.dataset.mr : 'c'; if (B.sfx) B.sfx('tap'); troca(G, m, q); atualiza(); }); } };
  if (m.st === 2) {
    const L = fabricas(G, m), q = m.ve && B.npc(m.ve[0]), v = m.fb ? custo(G, m, m.fb) : 0, falta = v > Math.max(0, G.money); m.pz = preco(G, k, m.i, m.pr);
    return { title: t[2], top: `<div class="mr-ve"><div class="mr-ve-p">${mini(G, m)}</div>${q ? `<div class="mr-ve-q"><span class="mr-ve-a">${B.avatar ? B.avatar(q) : ''}</span><p><b>${esc(cap(nome(q)))}</b>${esc(m.ve[1])}</p></div>` : ''}</div>`,
      items: [{ h: k === 'f' ? 'Onde fabricar' : 'Onde vender' }].concat(L.map(f => ({ icon: f.i, t: f.t, s: f.s, r: m.fb === f.k ? '✓' : k === 'k' ? '' : f.v ? B.fmt(f.v) : 'a casa paga', cls: m.fb === f.k ? 'mr-on' : '', fn: () => { m.fb = f.k; atualiza(); } })), { h: k === 'f' ? 'Na prateleira' : 'Quanto custa' }, { icon: '🏷️', t: reais(m.pz), s: PRECO[k][m.pr], seg: [0, 1, 2].map(j => ({ t: reais(preco(G, k, m.i, j)), on: m.pr === j, fn: () => { m.pr = j; atualiza(); } })) }, falta ? { note: `Faltam ${esc(B.fmt(v - Math.max(0, G.money)))} para essa opção. O rótulo espera.` } : null, prox(k === 'k' ? '📣' : k === 'c' ? '🧺' : '🎬', k === 'k' ? 'Escolher o grito' : k === 'c' ? 'Arrumar a mesa' : 'Gravar o comercial', () => { m.cf = falas(G, m); delete m.cm; passo(m, 3); }, { dis: !m.fb || falta, hot: !!m.fb && !falta, s: m.fb ? '' : k === 'f' ? 'Escolha onde fabricar' : 'Escolha onde vender' }), { icon: '↩️', t: 'Voltar ao rótulo', cls: 'slim', fn: () => passo(m, 1) }) };
  }
  if (m.cm == null) return { title: t[3], top: `<div class="mr-ve"><div class="mr-ve-p">${mini(G, m)}</div><p class="mr-dir">${k === 'k' ? 'A mesinha está pronta. Alguém vem vindo. O que você grita?' : k === 'c' ? 'Está tudo em cima da mesa. O primeiro freguês diminuiu o passo. O que você diz?' : 'Luz, câmera e um cenário de cozinha que não é de ninguém. O que você diz?'}</p></div>`, items: (m.cf || (m.cf = falas(G, m))).map(i => { const f = fala(G, m, i); return { icon: f === '…' ? '🤫' : '💬', t: f === '…' ? 'Não dizer nada' : `“${f}”`, cls: 'mr-fala', fn: () => { grava(G, m, i); novaTira = 1; topo(); } }; }).concat({ icon: '↩️', t: 'Voltar', cls: 'slim', fn: () => passo(m, 2) }) };
  const v = custo(G, m, m.fb), nv = novaTira; novaTira = 0;
  return { title: t[3], top: tira(G, m, nv), items: [prox(k === 'f' ? '🚚' : '⛱️', k === 'f' ? 'Pôr na prateleira' : k === 'c' ? 'Abrir a barraca' : 'Abrir a barraca!', () => { let p = null; const r = UI().act(() => { p = lanca(G); return p && p.st ? null : p; }); Promise.resolve(r).then(() => { if (p && p.st) { UI().back(); UI().push(vProd(p, 1)); } }); }, { r: v ? B.fmt(v) : null }), { icon: '🎬', t: 'Gravar de novo, com outra fala', cls: 'slim', fn: () => { m.cf = falas(G, m); delete m.cm; topo(); } }] };
};
const situa = (G, p) => { const D = def(p), n = p.vd ? `${B.num(p.vd)} ${p.vd === 1 ? D[3] : D[4]}` : ''; return p.st === 'n' ? 'Acabou de chegar às lojas' : p.k === 'k' ? `Aos ${B.anos(p.a)} · ${n}` : p.st === 'p' ? (p.k === 'c' ? `A vizinhança ainda pede · desde ${p.y}` : `Na prateleira desde ${p.y} · ${n}`) : `${p.y}${p.yx && p.yx > p.y ? ' a ' + p.yx : ''} · ${n}`; };
const vProd = (p, nova) => () => {
  const G = B.G, D = def(p), v = p.r || 0;
  return { title: p.n, top: `<div class="mr-pal${nova ? ' nova' : ''}">${cena(G, p)}</div>${miuda(p)}${nova && p.fr ? `<p class="mr-fr">${esc(p.fr)}</p>` : nova ? '<p class="mr-fr">O ano que vem conta como foi.</p>' : ''}`,
    items: [{ note: esc(`${situa(G, p)}.${p.k === 'f' && p.v1 ? ` ${v >= 0 ? 'Rendeu' : 'Custou'} ${B.fmt(Math.abs(v))} até aqui.` : ''}${p.cx > 3 ? ` Tem ${p.cx} caixas na garagem.` : ''}${p.au ? ` O rosto é ${deQuem(G, p)}.` : ''}`) }, { icon: '📤', t: 'Guardar a imagem', s: 'Para mandar a quem não acredita', fn: () => salva(G, p) }] };
};
const vCasa = MR.vCasa = () => {
  const G = B.G, L = tem(G) ? G.mr.l : [], m = G.mr && G.mr.m, v = vaga(G), k = escala(G);
  return { title: 'Com o seu nome', top: `<div class="mr-est">${L.slice().reverse().map(p => `<div class="mr-it" aria-hidden="true">${mini(G, p)}<small>${p.y}</small></div>`).join('')}</div>`, items: L.slice().reverse().map(p => ({ icon: def(p)[0], t: p.n, s: situa(G, p), go: true, fn: () => UI().push(vProd(p)) })).concat(v ? { icon: '✨', t: m && m.st && m.k === k ? `Terminar o rótulo: ${m.n}` : k === 'k' ? 'Abrir uma barraca' : k === 'f' ? 'Lançar outra coisa' : 'Pôr outra receita no pote', s: B.used('mr_lanca') ? 'Dá para ir desenhando. A gráfica só imprime no ano que vem' : '', hot: !!(m && m.st && m.k === k), go: true, fn: () => UI().push(vCria) } : { note: k === 'k' ? 'A mesinha já foi devolvida para a cozinha.' : 'Três rostos seus já é bastante. O mercado pediu espaço para os outros.' }) };
};

// guardar em imagem (B.svgImg está em copa.js)
const salva = async (G, p) => { try { const cv = await B.svgImg(cena(G, p), 1080, 1420), f = dita(p), n = String(p.n), a = n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'rotulo'; if (await B.mandaImg(cv, `bobolife-${a}.png`, `${def(p)[0]} Lancei ${ctx(G, p).um}: “${p.n}”. ${f[0]}* (*${f[1]})`) === 'baixou') UI().toast('Imagem salva.', '🖼️'); } catch (e) { console.error('rótulo: imagem', e); UI().toast('Não deu para salvar a imagem. O print funciona.', '📸'); } };

// portas de entrada
const pode = G => !!G.me && !fora(G) && !!escala(G) && (tem(G) || vaga(G));
B.addMenu('acts', { id: 'mr_menu', order: 47.6, min: 6, grupo: 'passa', cond: pode, item: G => {
  const k = escala(G), m = G.mr && G.mr.m, L = tem(G) ? G.mr.l : [], u = L[L.length - 1];
  return { icon: k === 'k' ? '🍋' : k === 'c' ? '🫙' : '🏷️', t: k === 'k' && !L.length ? 'Barraca na calçada' : k === 'c' && !L.length ? 'A receita da família num pote' : 'Com o seu nome na embalagem', s: m && m.st && m.k === k ? `Na mesa: ${m.n}` : u ? L.map(p => p.n).slice(-2).join(', ') : k === 'k' ? 'Uma mesinha e um rótulo a lápis' : k === 'c' ? 'Rótulo, preço e uma barraca' : 'Molho, perfume, chinelo. Só falta o rosto', go: true, busca: 'produto marca rotulo embalagem lancar comercial propaganda barraca limonada feira receita vender', fn: () => UI().push(tem(G) ? vCasa : vCria) };
} });
if (B.sys.descoberta && B.sys.descoberta.add) B.sys.descoberta.add({ id: 'mr', de: ['acts', 'mr_menu'], tela: /^(Com o seu nome|O que vai (levar o seu nome|para o pote|ter na barraca)\?)$/, ja: G => tem(G) || !!(G.mr && G.mr.m && G.mr.m.st), ok: G => ({ f: 3, c: idade(G) >= 25 ? 1 : 0, k: idade(G) >= 7 ? 2 : 0 }[escala(G)] || 0), t: ['f', 'c', 'k'].reduce((o, k) => o.concat(X.CONVITE[k].map((f, i) => G => (escala(G) === k ? ({ f: '🏷️ ', c: '🫙 ', k: '🍋 ' })[k] + f(G) : ''))), []) });
// morreu com o rosto ainda na prateleira
if (B.DEATH) B.DEATH.push({ id: 'mr', order: 46, sub: () => 'o rosto na prateleira', html: G => { try { const p = tem(G) && meus(G).filter(x => x.st === 'p' && x.k === 'f').sort((a, b) => b.vd - a.vd)[0]; if (!p) return ''; return `<section class="mr-d"><div class="mr-pop">${mini(G, p)}</div><p><b>${esc(p.n)}</b>${esc(X.FIM[(G.birthYear + p.n.length) % X.FIM.length])}</p></section>`; } catch (e) { console.error('rótulo fim', e); return ''; } } });
{ const AC = B.sys.ach; if (AC && AC.ALL) [
  ['mr_um', '🏷️', 'Com rosto', 'Ponha o seu rosto num produto', G => meus(G).some(p => p.k === 'f')],
  ['mr_cla', '🛒', 'Corredor quatro', 'Fique vinte anos na prateleira', G => meus(G).some(p => p.k === 'f' && p.st === 'p' && G.year - p.y >= 20)]
].forEach(([id, icon, n, d, chk]) => { if (!AC.ALL.some(a => a.id === id)) AC.ALL.push({ id, icon, n, d, chk, death: false }); }); }
B.css(`
.mr-svg{display:block;width:100%;height:auto}
.mr-pal{margin:0 auto 4px;width:min(100%,325px);border-radius:20px;overflow:hidden;box-shadow:0 0 0 1px var(--line)}
[data-mr-pal]{cursor:pointer;-webkit-tap-highlight-color:transparent}
.mr-as,.mr-dica,.mr-fr{margin:6px 8px 4px;text-align:center;font-weight:700;font-size:15px;line-height:1.35;text-wrap:balance}.mr-dica{margin:2px 8px 9px;font-size:13.5px;color:var(--tx2)}.mr-fr{font-size:16px;font-weight:400}
.row.mr-op .ri{width:104px;height:122px;background:none;border-radius:0;overflow:visible}.row.mr-op{gap:14px;padding:12px}.row.mr-op .rt b{font:600 19px/1.15 var(--f-t)}.row.mr-op .rt small{font-size:15px;line-height:1.35;margin-top:5px}
.grid2.mr-tl{grid-template-columns:repeat(3,1fr);margin-bottom:9px}.mr-tl .tile{min-height:58px;padding:7px 4px;gap:1px}.mr-tl .tile .te{font-size:21px;line-height:1.15}
.row.mr-on{border-color:var(--ink);box-shadow:inset 0 0 0 1.5px var(--ink);background:var(--bg2)}.row.mr-on .rr{font-size:20px;color:var(--tx)}
.mr-ve{display:flex;align-items:center;gap:12px;margin:0 0 6px;padding:10px 12px;border-radius:18px;background:var(--bg2)}.mr-ve-p{flex:none;width:104px}.mr-dir{margin:0;font-size:16.5px;line-height:1.4;font-weight:600}
.mr-ve-q{flex:1;min-width:0}.mr-ve-a{display:block;width:52px;height:52px;border-radius:50%;overflow:hidden;background:var(--card)}.mr-ve-a .av{width:100%;height:100%}.mr-ve-q p{margin:6px 0 0;font-size:15.5px;line-height:1.35}.mr-ve-q b{display:block;font-size:13px;color:var(--tx2)}
.mr-fala .rt b{font:600 17px/1.25 var(--f-t)}
.mr-tira{display:flex;flex-direction:column;gap:12px;margin:0 auto 12px;max-width:370px}.mr-tira figure{margin:0;border:3px solid var(--ink);border-radius:14px;overflow:hidden;background:#fffdf4;color:#2b2230}.mr-tira figcaption{padding:9px 12px 10px;font-size:15.5px;line-height:1.35;font-weight:700;border-top:3px solid var(--ink);text-wrap:pretty}
.mr-est{display:flex;justify-content:center;align-items:flex-end;gap:6px;padding:14px 10px 0;margin:0 0 12px;border-radius:18px 18px 6px 6px;background:var(--bg2);border-bottom:9px solid #a98f6d}.mr-it{flex:0 1 112px;min-width:0;text-align:center}.mr-it small{display:block;font:600 12px var(--f-t);color:var(--tx2);padding:0 0 5px}
.mr-pop{width:min(50%,150px);margin:0 auto 10px}
.mr-d{display:flex;align-items:center;gap:12px;text-align:left}.mr-d .mr-pop{flex:none;width:104px;margin:0}.mr-d p{margin:0;font-size:15.5px;line-height:1.4}.mr-d b{display:block;font:600 18px/1.2 var(--f-t);margin-bottom:3px}
@media (max-height:700px){[data-mr-pal]{width:262px}}
@media (prefers-reduced-motion:no-preference){.mr-pal.nova{animation:mrCai .5s cubic-bezier(.3,1.5,.5,1) both}.mr-tira.nova figure{animation:mrQ .4s ease-out both}.mr-tira.nova figure:nth-child(2){animation-delay:.75s}.mr-tira.nova figure:nth-child(3){animation-delay:1.7s}}
@keyframes mrCai{from{transform:translateY(-34px) scale(.94);opacity:0}to{transform:none;opacity:1}}@keyframes mrQ{from{transform:translateY(16px);opacity:0}to{transform:none;opacity:1}}
`);
Object.assign(MR, { st, mesa, monta, troca, lanca, falas, grava, fabricas, custo, olha, ctx, escala, vaga, famoso, frase, def, quadros });
})();
