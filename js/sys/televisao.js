/* BoboLife — televisão (tw_): as regras. "O Último Centavo" e o seu programa de entrevistas, sem nada de tela.
   CARREGAR DEPOIS de fama.js, vidas.js, predio.js, descoberta.js, televisao_txt.js e televisao_sofa.js; ANTES de televisao_tela.js e de ese.js.
   G.tw = { q: [{ y, i idade, r: 'e' errou | 'p' parou | 'g' ganhou, k senhas certas, v prêmio, q pergunta, a sua resposta, c a certa, o as outras, l quem deu o palpite, ca causa }],
            em: { v, n } partida largada no meio, mo: { y, d dono, a, q, c, o } moeda herdada, e: ano da última linha, ne: quantas linhas,
            s: { n nome, so sofá, h hora, y0, ed edições, u: [quem já veio], b: edições fracas seguidas, off: ano, l: [[ano, nome, pontos, tipo]] } }
   Uma partida (S) e uma edição (E) vivem só na memória; no save fica o que já aconteceu. */
'use strict';
(function () {
const B = window.B, X = B.sys && B.sys.televisaoTxt; if (!X || !B.QUIZ) return;
const TW = B.sys.televisao = { X };
const hash = s => { let h = 7; for (const ch of String(s)) h = (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0; h ^= h >>> 15; h = Math.imul(h, 0x45d9f3b) >>> 0; return (h ^ (h >>> 13)) >>> 0; };
const seguro = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };
const st = TW.st = G => (G.tw && typeof G.tw === 'object' ? G.tw : (G.tw = {}));
const L = G => (G.tw && G.tw.q) || [];
const idade = G => G.me.age, teen = G => G.me.age < 18, mulher = G => G.me.g === 'f';
const br = G => (G.country || 'BR') === 'BR';
const famoso = TW.famoso = G => seguro(() => B.astro(G), false);
const aqui = G => !G.dead && !G.prison && !B.away();
const sorte = l => l[Math.floor(Math.random() * l.length)];
const mistura = l => { const r = l.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const novo = TW.novo = (k, l) => (l.length < 2 ? l[0] : seguro(() => B.freshPick('tw' + k, l), l[0])); // não repete a frase enquanto houver outra
const curto = (s, n = 70) => { s = String(s); if (s.length <= n) return s; const c = s.slice(0, n - 1); return c.slice(0, Math.max(20, c.lastIndexOf(' '))) + '…'; };
const min1 = s => String(s).charAt(0).toLowerCase() + String(s).slice(1);

// ---------- quem atende no guichê: o cargo é de família ----------
const CASA = [[2026, 'Evilásio', 'm', 1974], [2058, 'Evilásia', 'f', 2010], [2090, 'Evilásio Neto', 'm', 2044], [2122, 'Evilásia Neta', 'f', 2078], [2154, 'Evilásio Bisneto', 'm', 2110]];
const quem = TW.quem = y => { let h = CASA[0]; for (const c of CASA) if (y >= c[0]) h = c; const f = h[2] === 'f'; return { n: h[1], g: h[2], age: Math.max(38, Math.min(86, y - h[3])), i: CASA.indexOf(h), HE: f ? 'Ela' : 'Ele', He: f ? 'ela' : 'ele', Hd: f ? 'dela' : 'dele' }; };
TW.rosto = y => { const h = quem(y); return { id: 'twh' + h.i, first: h.n, g: h.g, age: h.age, av: { skin: [2, 2, 3, 3, 2][h.i], hair: 1, style: [2, 5, 3, 3, 1][h.i], eye: 0, glasses: true, beard: h.i === 4 } }; };
const semAspas = TW.semAspas = t => (typeof t === 'string' && /^“[^“”]*”$/.test(t) ? t.slice(1, -1) : t);
const ctx = TW.ctx = (G, o) => {
  if (o) for (const k of ['r', 'c', 'a']) if (o[k]) o[k] = semAspas(o[k]);
  const h = quem(G.year), f = mulher(G), v = idade(G) < 22;
  return Object.assign({ s: v ? 'você' : f ? 'a senhora' : 'o senhor', S: v ? 'Você' : f ? 'A senhora' : 'O senhor', ao: v ? 'para você' : f ? 'à senhora' : 'ao senhor', do: v ? 'de você' : f ? 'da senhora' : 'do senhor', o: f ? 'a' : 'o', nome: G.me.first, H: h.n, HE: h.HE, He: h.He, Hd: h.Hd, o2: h.g === 'f' ? 'a' : 'o', esc: escola(G) }, o);
};
const escola = G => { const s = G.edu && G.edu.school; return s && String(s).length < 44 ? 'a ' + String(s).replace(/^(O|A) /, '') : 'a escola do seu bairro'; };

// ---------- prêmios: o primeiro é redondo, os outros dobram ----------
const redondo = v => { const p = Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.max(1, v))) - 1)); return Math.max(1, Math.round(v / p) * p); };
const escada = TW.escada = G => { const b = redondo(B.price(teen(G) ? 250 : 1000)); return [0, 1, 2, 3, 4, 5, 6, 7].map(i => b * Math.pow(2, i)); };

// ---------- pode ir? ----------
TW.moeda = G => { const l = L(G), u = l[l.length - 1]; return !!(G.tw && G.tw.mo && !l.length) || (l.length === 1 && u.r !== 'g'); };
TW.pode = G => {
  const l = L(G), u = l[l.length - 1];
  if (!aqui(G)) return { why: G.prison ? 'Aqui só pega o canal da igreja e o do leilão' : 'Fora do ar' };
  if (idade(G) < 13) return { why: 'A partir dos 13 anos' };
  if (l.length && u.r === 'g') return { why: 'Você zerou. O programa pede, por favor, que não volte' };
  if (l.length > 1) return { why: 'A moeda já valeu a revanche dela' };
  if (l.length && G.year - u.y < 5) return { why: `A moeda passa a valer em ${u.y + 5}` };
  if (G.tw && G.tw.nv === G.year) return { why: 'Você levantou antes da primeira resposta. Fica para o ano que vem' };
  if (B.bigFull && B.bigFull()) return { why: 'Este ano já foi cheio. Escreva no ano que vem' };
  return { ok: 1, rev: l.length ? 1 : 0, her: !l.length && G.tw && G.tw.mo ? 1 : 0 };
};

// ---------- as perguntas do banco ----------
const CAT = /^(História|Geografia|Ciências|Artes e Literatura|Cultura Geral|Brasil|Culinária|Natureza|Corpo Humano|Mitologia|Folclore|Esportes|Tecnologia)$/;
const FORA = /Turma da|Garota de|Fórmula 1|Maracanã|Nintendo|Sony|Google|Apple|Microsoft|Windows|Android|iPhone|Facebook|Instagram|YouTube|WhatsApp|Disney|Marvel|Harry|Star Wars|Netflix|Pokémon|LEGO|Coca|Nike|presidente|partido|seleção/i;
const DAQUI = /Brasil|brasileir|Bahia|baian|Minas Gerais|mineir|Pernambuco|Rio Grande|São Paulo|paulist|Rio de Janeiro|carioca|Amazon|Nordeste|nordestin|gaúch|Paraná|Ceará|Pará\b|Acre|Brasília|Machado de Assis|Drummond|Cecília|Bandeira|Vinicius|Clarice|Guimarães Rosa|Jorge Amado|Graciliano|Gonçalves Dias|Castro Alves|Bilac|Lobato|Suassuna|João Cabral|Tarsila|Alencar|Ziraldo|castanha-do-pará|tucupi|mico-leão|jararaca|pequi|baião|pão de queijo|brigadeiro|moqueca|vatapá|tapioca|Aedes|Oswaldo Cruz|Santos Dumont|Cabral|Zumbi|Inconfidência|Cerrado|Caatinga|Pantanal|Pampa|Mata Atlântica|araucária|capivara|Tocantins|Amapá|Roraima|Santa Catarina|Espírito Santo|Paraíba|Mato Grosso|Piauí|CLT|Semana de Arte|Aleijadinho|quindim|Guerra do Paraguai|paçoca|Portinari|Niemeyer|Tiradentes|Dom Pedro|D\. Pedro|Saci|Curupira|Iara|feijoada|acarajé|cruzeiro|\breal\b/i;
const banco = G => B.QUIZ.map((q, i) => ({ q, i })).filter(({ q }) => CAT.test(q.cat) && q.a && q.a.length === 4 && q.q.length <= 92 && q.a.every(a => String(a).length <= 34) && !FORA.test(q.q + ' ' + q.a.join(' ')) && (br(G) || !(/^(Brasil|Folclore)$/.test(q.cat) || DAQUI.test(q.q + ' ' + q.a.join(' ')))));
const NIVEL = { a: [1, 1, 2, 2, 2, 3, 3], t: [1, 1, 1, 2, 2, 2, 3] };
const tira = (G, S, lvl) => { // uma pergunta do nível, de assunto que ainda não caiu hoje e que faz tempo que não sai
  const usados = new Set(S.ids), B0 = S.B0 || (S.B0 = banco(G)); let l = B0.filter(x => x.q.lvl === lvl && !usados.has(x.i)); if (!l.length) l = B0.filter(x => !usados.has(x.i));
  const m = l.filter(x => !S.cats.includes(x.q.cat)); if (m.length > 3) l = m;
  const id = seguro(() => B.fresco('twq', l.map(x => x.i)), sorte(l).i), q = B.QUIZ[id]; S.ids.push(id); S.cats.push(q.cat); if (S.cats.length > 5) S.cats.shift();
  return monta(q.q, q.a, { lvl, cat: q.cat });
};
const monta = (q, a, o) => { const c = String(a[0]), l = mistura(a.map(String)); return Object.assign({ q, a: l, c: l.indexOf(c) }, o); };

// ---------- a oitava: a sua própria vida ----------
const SEU = { mae: 1, pai: 1, irmao: 1, avo: 1, tio: 1, primo: 1, amigo: 1, melhoramigo: 1, namorado: 1, noivo: 1, conjuge: 1, ex: 1, excon: 1, filho: 1, neto: 1, padrasto: 1, enteado: 1, sogro: 1, cunhado: 1, sobrinho: 1, colega: 1, rival: 1 };
const nomeDe = TW.nomeDe = p => { const r = SEU[p.rel] ? B.relName(p).toLowerCase() : ''; if (!r) return B.first(p); const m = p.g === 'f'; return `${m ? 'a sua' : 'o seu'} ${r}${p.rel === 'mae' || p.rel === 'pai' ? '' : ' ' + B.first(p)}`; };
const deDe = s => (/^a /.test(s) ? 'da ' + s.slice(2) : /^o /.test(s) ? 'do ' + s.slice(2) : 'de ' + s);
const vivos = (r, f) => B.npcs(r).filter(p => !p.away && p.age >= 6 && (!f || f(p)));
const outros = (certo, l, n = 3) => { const s = new Set([String(certo).toLowerCase()]), r = []; for (const x of mistura(l)) { const k = String(x).toLowerCase(); if (!x || s.has(k)) continue; s.add(k); r.push(String(x)); if (r.length === n) break; } return r.length === n ? r : null; };
const nomes = (G, g, fora, n = 3) => { const r = new Set(fora.map(x => String(x).toLowerCase())), o = []; for (let i = 0; i < 40 && o.length < n; i++) { const f = seguro(() => B.firstName(g, G.country || 'BR'), ''); if (f && !r.has(f.toLowerCase())) { r.add(f.toLowerCase()); o.push(f); } } return o.length === n ? o : null; };
const vida = TW.vida = G => {
  const M = G.moments || [], I = G.inf || {}, V = [], VD = X.VD, me = G.me, by = G.birthYear;
  const pais = vivos(['mae', 'pai', 'avo', 'padrasto']), casa = pais.concat(vivos(['tio', 'irmao'], p => p.age >= me.age + 4 && !p.rlHalf));
  const bota = (id, q, c, w, L, sem) => { if (c == null || c === '' || String(c).length > 38 || !w || w.length < 3) return; const p = L.length ? L.sort((a, b) => (b.bond || 0) - (a.bond || 0))[0] : null; V.push({ id, q, a: [String(c)].concat(w.slice(0, 3).map(String)), quem: p ? nomeDe(p) : sem }); };
  const m = re => { for (const x of M) { const z = String(x.t || '').match(re); if (z) return { z, x }; } return null; };
  const par = vivos(['conjuge', 'noivo', 'namorado']), ami = vivos(['melhoramigo', 'amigo']).filter(p => me.age - (p.met || me.age) >= 0);
  if (I.w && (br(G) || VD.palavra.includes(I.w))) bota('w', 'Qual foi a primeira palavra que você disse na vida?', `“${I.w}”`, (outros(I.w, VD.palavra) || []).map(x => `“${x}”`), casa.slice(), 'o livro do bebê, que ainda existe');
  { const t = m(/^Festa de 1 ano: tema (.+?)\.?$/); if (t) bota('t', 'Na sua festa de 1 ano, qual era o tema da decoração?', B.cap(t.z[1]), (outros(t.z[1], VD.tema) || []).map(B.cap), casa.slice(), 'uma foto antiga, com data atrás'); }
  if (I.pel && I.pel.n) bota('p', `Quando era bebê, você dormia com ${I.pel.a === 'a' ? 'uma' : 'um'} ${I.pel.t} de pelúcia. Que nome tinha?`, I.pel.n, outros(I.pel.n, VD.pelucia), casa.slice(), 'uma etiqueta costurada, lavada muitas vezes');
  if (I.des) bota('d', 'Que desenho você assistia sem piscar quando era bem criança?', I.des, outros(I.des, VD.des), casa.slice(), 'uma fita gravada por cima de um casamento');
  if (I.amg && I.amg.n) bota('a', `Como se chamava ${I.amg.g === 'f' ? 'a sua primeira amiguinha' : 'o seu primeiro amiguinho'} da creche?`, I.amg.n, nomes(G, I.amg.g || 'm', [I.amg.n, me.first]), pais.slice(), 'a lista de chamada da creche');
  { const t = m(/^Primeiro beijo, com ([^,.]+)/); if (t && me.age >= 15) { const n = t.z[1].trim().split(' ')[0], p = G.npcs.find(x => x.first === n); bota('b', 'Com quem foi o seu primeiro beijo?', n, nomes(G, p ? p.g : sorte(['m', 'f']), [n, me.first]), vivos(['melhoramigo', 'irmao', 'amigo'], x => x.age >= 13).slice(), 'um diário com cadeado, que não segurou'); } }
  { const p = par[0]; if (p) { const t = M.find(x => /^Começou a namorar /.test(x.t || '') && (x.pid === p.id || String(x.t).includes(p.first))); if (t && t.age != null && me.age - t.age >= 1) bota('n', `Quantos anos você tinha quando começou a namorar ${B.first(p)}?`, B.anos(t.age), (outros(t.age, [t.age - 1, t.age + 1, t.age + 2, t.age - 2].filter(x => x >= 12)) || []).map(x => B.anos(+x)), [p], ''); } }
  { const p = par.find(x => x.rel === 'conjuge'); if (p && p.married && me.age - 2 > p.married - by) bota('c', `Em que ano você e ${B.first(p)} se casaram?`, p.married, outros(p.married, [p.married - 1, p.married + 1, p.married + 2, p.married - 2].filter(y => y <= G.year)), [p], ''); }
  { const s = G.edu && G.edu.school; if (s) bota('e', 'Em que escola você estudou?', curto(s, 38), outros(s, br(G) ? VD.escola : VD.escolaF), ami.concat(casa), 'a secretaria da escola'); }
  { const l = G.jobsHad || [], d = l.length && B.jobDef(l[0]), n = d && d.ladder && d.ladder[0] && (mulher(G) && B.fem ? B.fem(d.ladder[0][0]) : d.ladder[0][0]); if (n && me.age >= 20) bota('j', 'Qual foi o seu primeiro emprego?', B.cap(n), outros(n, mistura(B.JOBS.filter(j => !j.pt && j.id !== l[0] && !(j.req && j.req.major))).slice(0, 9).map(j => (mulher(G) && B.fem ? B.fem(j.ladder[0][0]) : j.ladder[0][0]))), casa.concat(par), 'a sua carteira de trabalho'); }
  { const l = G.npcs.filter(p => p.rel === 'pet' && p.first), p = l[0]; if (p) bota('x', 'Como se chamava o seu primeiro bicho de estimação?', p.first, outros(p.first, ['Farofa', 'Tapioca', 'Quindim', 'Jiló', 'Paçoca', 'Amora', 'Pamonha', 'Chuchu', 'Mingau', 'Pipoca'].concat(l.slice(1).map(z => z.first))), casa.concat(par), 'a coleira, que alguém guardou'); }
  { const R = G.rv && seguro(() => B.sys.rival.OR[G.rv.o].d, ''), p = R && G.rv.id && B.npc(G.rv.id); if (p) bota('r', `Você e ${B.first(p)} não se suportam desde a história…`, `…${R}`, (outros(R, VD.rival) || []).map(x => '…' + x), p.alive && !p.away ? [p] : ami.slice(), 'uma testemunha que pediu para não aparecer'); }
  { const n = G.am && G.am.nm; if (n) bota('g', 'Que nome a sua turma de amigos deu para ela mesma?', n, outros(n, VD.turma), ami.slice(), 'uma camiseta que ninguém devolveu'); }
  { const t = m(/^Sonho: (.+?)\.?$/); if (t && me.age >= 18) bota('s', 'Na adolescência, qual era o seu maior sonho?', t.z[1], outros(t.z[1], VD.sonho.concat(['Fazer um doutorado', 'Ter a casa própria quitada', 'Viver aventuras épicas'])), ami.concat(casa), 'uma redação da escola, nota sete'); }
  { const l = [...new Set(M.filter(x => /^Começou a namorar /.test(x.t || '')).map(x => x.t))].length; if (l >= 2 && me.age >= 22) bota('q', 'Contando direitinho: quantos namoros você já teve?', l, outros(l, [l - 1, l + 1, l + 2, l + 3].filter(x => x > 0)), vivos(['irmao', 'melhoramigo', 'mae']).slice(), 'um grupo de mensagens que você não conhece'); }
  { const l = B.npcs(['avo', 'mae', 'pai']).filter(p => p.birth || p.age), p = l.find(x => x.rel === 'mae') || l[0]; if (p && p.age) bota('i', `Quantos anos ${p.rel === 'mae' ? 'a sua mãe' : nomeDe(p)} tem hoje?`, p.age, outros(p.age, [p.age - 1, p.age + 1, p.age + 2, p.age - 2]), [p], ''); }
  return V;
};
const daVida = (G, S) => {
  const l = vida(G).filter(v => v.quem); if (!l.length) return null;
  const forte = l.filter(v => !/^(i|e|q)$/.test(v.id)), L1 = forte.length ? forte : l, id = seguro(() => B.freshPick('twv', L1.map(v => v.id)), L1[0].id), v = L1.find(x => x.id === id) || L1[0];
  return monta(v.q, v.a, { lvl: 3, cat: 'A sua vida', vida: v.quem, vid: v.id });
};

// ---------- uma partida ----------
TW.cartas = G => { const a = idade(G), k = a < 18 ? 'j' : a >= 60 ? 'v' : 'a', mae = vivos(['mae']).length; const rico = a >= 18 && seguro(() => B.rico(G), false), R = X.CARTA.filter(c => c[1] === 'r'), l = X.CARTA.filter(c => !(rico && /^(nunca|preciso|sair)$/.test(c[0]))).filter(c => c[1].includes(k) || (c[1].includes('m') && k === 'j' && mae)).filter(c => (c[0] !== 'mae' || mae) && (c[4] !== 'BR' || br(G))); return mistura(rico ? R.concat(mistura(l).slice(0, 2)) : mistura(l).slice(0, 3)); };
TW.causas = G => mistura(Object.keys(X.CAUSA)).slice(0, 3).map(k => { const c = X.CAUSA[k]; return { k, icon: c[0], n: c[1](ctx(G)), fala: c[2](ctx(G)) }; });
TW.comeca = (G, o = {}) => {
  const p = TW.pode(G); if (!p.ok) return null;
  const w = st(G), l = L(G), S = { G, n: 0, ids: [], cats: [], E: escada(G), niv: teen(G) ? NIVEL.t : NIVEL.a, aj: { liga: 1, plat: 1, ad: 1 }, teen: teen(G), causa: o.causa || '', carta: o.carta || null, rev: p.rev ? l[l.length - 1] : p.her ? w.mo : null, her: p.her, lig: null };
  if (B.bigUse) B.bigUse();
  w.em = { v: 0, n: 0 }; S.at = prox(G, S);
  return S;
};
const prox = (G, S) => { // monta a pergunta da vez
  if (S.n === 0 && S.rev && S.rev.r !== 'p' && S.rev.q && S.rev.o) return monta(S.rev.q, [S.rev.c].concat(S.rev.o), { lvl: 1, cat: 'Assunto antigo', mesma: 1 });
  if (S.n === 7) return daVida(G, S) || tira(G, S, 3);
  return tira(G, S, S.niv[S.n]);
};
TW.val = (S, n) => (n > 0 ? S.E[n - 1] : 0); // quanto está na mão depois de n certas
TW.abertura = S => {
  const G = S.G, x = ctx(G), h = quem(G.year), r = S.rev, o = [];
  if (r) {
    Object.assign(x, { y: r.y, a: r.a, q: r.q && min1(curto(r.q, 80)), v0: r.v ? B.fmt(r.v) : '', dono: r.d, pai: CASA[Math.max(0, h.i - 1)][1] });
    if (S.her) o.push(X.VOLTA_H(x)); else { const k = r.r === 'p' ? 'p' : 'e'; o.push(quem(r.y).i !== h.i ? X.VOLTA_F[k](x) : novo('v' + k, X.VOLTA[k])(x)); }
  } else o.push(h.i ? novo('af', X.ABRE_F)(x) : novo('ab', X.ABRE)(x));
  if (!br(G) && !r) o.push(novo('fo', X.FORA));
  return o;
};
TW.senha = S => novo('se', X.SENHA)(X.NUM[S.n]);
TW.duvida = S => novo('du', X.DUVIDA)(ctx(S.G));
TW.responde = (S, i) => {
  const G = S.G, q = S.at, x = ctx(G, { r: q.a[i], c: q.a[q.c] });
  if (i === q.c) {
    S.n++; st(G).em = { v: TW.val(S, S.n), n: S.n, ca: S.causa || undefined }; if (S.n < 8 && B.save) B.save();
    const fala = q.vida ? novo('oc', X.OITO_CERTO)(x) : q.mesma ? X.MESMA_OK[0](x) : novo('ce', X.CERTO)(x);
    if (S.n >= 8) return Object.assign(fim(S, 'g'), { ok: 1, fala });
    const era = q; S.at = null; S.at = prox(G, S); return { ok: 1, fala, cc: novo('cb', X.CC_BOM), era };
  }
  const fala = S.n === 0 && q.mesma ? X.MESMA_NO(x) : S.n === 0 ? X.ERRO1(x) : q.vida ? novo('e8', X.ERRO8)(x) : novo('er', X.ERRO)(x);
  return Object.assign(fim(S, 'e', i), { ok: 0, fala, cc: novo('cr', X.CC_RUIM) });
};
TW.para = S => fim(S, 'p');
const fim = (S, r, i) => { // fecha a conta: dinheiro, livro-caixa, diário
  const G = S.G, w = st(G), q = S.at, n = S.n, v = r === 'e' ? 0 : TW.val(S, n), x = ctx(G, { v: B.fmt(v), V: B.fmt(v) }), out = { fim: r, v, linhas: [] };
  const era = q || {}; const reg = { y: G.year, i: idade(G), r, k: n, v };
  if (r !== 'g' && era.q) { reg.q = era.q; reg.c = semAspas(era.a[era.c]); if (r === 'e') { reg.a = semAspas(era.a[i]); reg.o = era.a.filter((_, j) => j !== era.c); if (S.lig && S.lig.n === n && S.lig.i === i) reg.l = S.lig.nome; } }
  if (S.causa && v) reg.ca = S.causa;
  delete w.em; w.q = L(G).concat([reg]).slice(-2);
  out.causa = S.causa && v ? X.CAUSA[S.causa] : null;
  if (v) paga(G, S, v);
  if (r === 'e') { out.linhas.push(L(G).length > 1 ? novo('m2', X.MOEDA2)(x) : novo('mo', X.MOEDA)(x)); if (S.causa || famoso(G)) { x.r = reg.a; x.c = reg.c; out.linhas.push(novo('mi', X.MICO)(x)); B.fame(1); } B.stat('hap', n ? -3 : -4); }
  if (r === 'p') { x.c = reg.c; out.linhas.push(novo('pa', X.PAROU)(x)); if (q && q.vida) out.linhas.push(X.PAROU_8(x)); else if (reg.c) out.linhas.push(novo('pe', X.PAROU_ERA)(x)); B.stat('hap', 5); }
  if (r === 'g') { out.linhas.push(novo('ga', X.GANHOU)(x), X.GANHOU_F(x)); B.stat('hap', 14); B.fame(famoso(G) ? 3 : 6); B.memory('Zerou “O Último Centavo”', '🪙'); }
  if (S.causa && v) B.stat('karma', Math.min(12, 3 + n));
  if (S.teen && v) out.linhas.push(X.TEEN_PG(B.fmt(v)));
  diario(G, S, reg);
  if (B.save) B.save();
  out.reg = reg; return out;
};
const paga = (G, S, v) => {
  if (S.causa) return;
  if (S.teen) { G.kidSave = (G.kidSave || 0) + v; G.kidSaveY = (G.kidSaveY || 0) + v; G.lifeEarned = (G.lifeEarned || 0) + v; return; }
  B.earn(v);
};
const senhas = n => (n === 1 ? 'uma senha' : n === 2 ? 'duas senhas' : `${X.NUM[n - 1]} senhas`);
const diario = (G, S, r) => {
  const x = ctx(G, { k: senhas(r.k), q: curto(r.q || '', 74), a: r.a, c: r.c, v: B.fmt(r.v) });
  let t = r.r === 'g' ? X.DIA.g[0](x) : r.r === 'p' ? X.DIA.p[0](x) : r.k === 0 ? X.DIA.e0(x) : novo('di', X.DIA.e)(x);
  if (r.ca) t += X.DIA.c[0]({ para: min1(X.CAUSA[r.ca][1](x)).replace(/^para /, 'para ') });
  else if (r.v && !S.teen && seguro(() => B.rico(G), false)) t += X.DIA.r[0];
  B.log(t, r.r === 'g' ? 'gold' : r.r === 'p' ? 'good' : '');
  return t;
};
// partida largada no meio: vale como "parou"
TW.acerta = G => { const e = G.tw && G.tw.em; if (!e) return 0; const S = { G, n: e.n || 0, E: escada(G), teen: teen(G), causa: e.ca || '' }; if (!S.n) { TW.foiEmbora(G); return 0; } fim(S, 'p'); return 1; };
TW.foiEmbora = G => { const w = st(G); delete w.em; w.nv = G.year; }; // saiu antes da primeira resposta: a vez não se perde, mas o ano sim
TW.oitava = x => novo('oi', X.OITO)(Object.assign(x, { quem2: deDe(x.quem) }));

// ---------- ajudas ----------
const ORDEM = ['mae', 'pai', 'avo', 'conjuge', 'noivo', 'namorado', 'irmao', 'melhoramigo', 'filho', 'neto', 'padrasto', 'enteado', 'amigo', 'tio', 'primo', 'rival', 'ex', 'excon', 'sogro', 'cunhado', 'sobrinho', 'colega'];
const sabeDe = (G, p) => { const j = String((p.job && (p.job.t || p.job.n || p.job)) || ''), e = X.SABE_J.find(x => x[0].test(j)); if (e) return e[1]; const s = X.SABE[p.rel]; if (s && p.age >= 7) return s; const k = Object.keys(X.SABE_N).filter(c => br(G) || !/^(Brasil|Folclore)$/.test(c)); const h = hash((p.id || '') + p.first); return [k[h % k.length], k[(h >> 5) % k.length]]; };
const TEMPO = p => (p.rel === 'filho' && p.age >= 18 ? 'filhoa' : ['noivo', 'namorado', 'conjuge'].includes(p.rel) ? 'conjuge' : p.rel === 'excon' ? 'ex' : p.rel === 'melhoramigo' ? 'amigo' : ['tio', 'primo', 'sogro', 'cunhado', 'sobrinho', 'enteado'].includes(p.rel) ? 'parente' : p.rel === 'padrasto' ? 'pai' : p.rel);
TW.agenda = (G, S) => {
  const q = S.at, vistos = {}, l = [];
  for (const p of B.npcs(ORDEM).filter(p => !p.away && p.age >= 7 && (p.bond == null || p.bond >= 12 || p.rel === 'ex' || p.rel === 'rival')).sort((a, b) => ORDEM.indexOf(a.rel) - ORDEM.indexOf(b.rel) || (b.bond || 0) - (a.bond || 0))) {
    const k = TEMPO(p); if ((vistos[k] || 0) >= 1 || (p.rel === 'ex' && vistos.conjuge)) continue; vistos[k] = 1; l.push(p); if (l.length === 5) break;
  }
  const out = l.slice(0, 5).map(p => { const s = sabeDe(G, p), pode = !(q.vida && nomeDe(p) === q.vida); return { p, nome: B.cap(nomeDe(p)).replace(/^(A|O) (sua|seu) /, (_, a, b) => B.cap(b) + ' '), sabe: [...new Set(s.map(c => X.SABE_N[c]).filter(Boolean))].slice(0, 2).join(' e '), dis: !pode }; });
  // ninguém para ligar: atende quem o programa sorteia
  if (!out.length) out.push({ p: { id: 'twz', first: 'Zoroastro', g: 'm', age: 71, rel: 'desconhecido', av: { skin: 2, hair: 2, style: 1, eye: 0 } }, nome: 'Um número qualquer', sabe: 'quem atender', dis: false });
  return out;
};
TW.liga = (S, id) => {
  const G = S.G, a = TW.agenda(G, S).find(x => x.p.id === id); if (!a || !S.aj.liga) return null; S.aj.liga = 0;
  const p = a.p, q = S.at, sabe = q.vida ? (['mae', 'pai', 'avo', 'irmao', 'conjuge', 'melhoramigo'].includes(p.rel) ? 0.42 : 0.12) : sabeDe(G, p).includes(q.cat) ? 0.35 : 0;
  let ch = 0.38 + ((p.int == null ? 50 : p.int) / 100) * 0.25 + sabe - q.lvl * 0.06 - (p.age < 11 ? 0.12 : 0); if (p.rel === 'rival' && q.lvl > 1) ch -= 0.2; ch = Math.max(0.15, Math.min(0.95, ch));
  const ok = Math.random() < ch, i = ok ? q.c : sorte(q.a.map((_, j) => j).filter(j => j !== q.c)), F = X.LIGA[TEMPO(p)] || { f: [x => `“${x.r}. Quem está falando?”`, x => `“Olha, eu estava passando perto do telefone. ${x.r}.”`] };
  const x = { r: semAspas(q.a[i]) }, dv = !F.t && ch < 0.62; const l = dv ? (F.d || []).concat(X.LIGA_D) : F.f;
  let fala = novo((dv ? 'ld' : 'lf') + TEMPO(p), l)(x);
  if (p.rel === 'pai' && !dv && B.npcs('mae').some(m => !m.away) && !S.at.vida && Math.random() < 0.3) fala = `“Vou passar para a sua mãe.” Ouviram-se passos. “Ela disse que é ${x.r}.”`;
  S.lig = { n: S.n, i, nome: a.nome }; q.dica = i;
  return { p, nome: a.nome, fala, i };
};
TW.plateia = S => { // a plateia acerta bastante no fácil; a quinta barra é das outras pessoas
  if (!S.aj.plat) return null; S.aj.plat = 0;
  const q = S.at, ch = q.vida ? 0.42 : [0, 0.9, 0.74, 0.55][q.lvl], ok = Math.random() < ch, top = ok ? q.c : sorte([0, 1, 2, 3].filter(j => j !== q.c));
  const forca = (q.vida ? 32 : [0, 62, 47, 38][q.lvl]) + Math.floor(Math.random() * 13) - 6, x = 2 + Math.floor(Math.random() * 6); let r = 100 - forca - x; const pc = [0, 0, 0, 0]; pc[top] = forca;
  const resto = mistura([0, 1, 2, 3].filter(j => j !== top)); const a = Math.round(r * (0.4 + Math.random() * 0.15)), b = Math.round((r - a) * (0.5 + Math.random() * 0.2)); pc[resto[0]] = Math.min(forca - 3, a); pc[resto[1]] = b; pc[resto[2]] = 0; pc[resto[2]] = 100 - x - pc[0] - pc[1] - pc[2] - pc[3];
  if (pc[resto[2]] >= forca) { const d = pc[resto[2]] - forca + 4; pc[resto[2]] -= d; pc[top] += d; }
  return { pc, x, xt: novo('px', X.PLAT_X), fala: novo('pl', X.PLAT)(ctx(S.G)) };
};
TW.comercial = S => { if (!S.aj.ad) return null; S.aj.ad = 0; const ad = novo('ad', X.AD), era = S.at; S.at = era.vida ? daVida2(S, era) : tira(S.G, S, era.mesma ? 1 : S.niv[S.n] || 3); return { ad, volta: novo('av', X.AD_VOLTA)(ctx(S.G)) }; };
const daVida2 = (S, era) => { for (let i = 0; i < 6; i++) { const v = daVida(S.G, S); if (v && v.vid !== era.vid) return v; } return tira(S.G, S, 3); };

// ======================================================================
// O SEU PROGRAMA
// ======================================================================
const luto = G => seguro(() => G.npcs.some(p => p && !p.alive && ['mae', 'pai', 'conjuge', 'filho', 'irmao'].includes(p.rel) && p.deathYear === G.year), false);
TW.podeShow = G => {
  const s = G.tw && G.tw.s;
  if (!aqui(G)) return { why: 'Agora não dá' };
  if (idade(G) < 18) return { why: 'A partir dos 18 anos' };
  if (!(s && s.off) && G.career && G.career.pol && G.career.pol.office === 'presidente') return { why: 'O seu programa agora é outro, em cadeia nacional' };
  if (s && !s.off && luto(G)) return { why: 'Este não é o ano' };
  if (s && !s.off) { if (B.used && B.used('tw_show') || s.uy === G.year) return { why: 'A edição deste ano já foi ao ar' }; return { ok: 1 }; }
  if (s && s.off) return { why: `Saiu do ar em ${s.off}. Passa de madrugada` };
  if (G.royal) return { why: 'A Coroa não senta em sofá de emissora' };
  if (!famoso(G)) return { why: 'Quando te reconhecerem na padaria' };
  if (luto(G)) return { why: 'Este não é o ano' };
  return { ok: 1, cria: 1 };
};
const nomeEu = G => seguro(() => (G.career && G.career.stage) || G.me.first, G.me.first);
TW.nomesShow = G => { const x = { M: curto(String(nomeEu(G)), 14).replace('…', '') }; return mistura(X.NOMES).slice(0, 4).map(f => f(x)).filter(n => n.length <= 26); };
TW.limpa = s => B.digitado(s, 26).replace(/[<>&"“”]/g, '').replace(/\s+/g, ' ').trim().slice(0, 26);
TW.cria = (G, o) => { const s = st(G).s = { n: TW.limpa(o.n) || 'Não Repara a Bagunça', so: o.so | 0, h: o.h | 0, y0: G.year, ed: 0, u: [], b: 0, l: [] }; B.log(X.ART(X.ESTREIA[0]({ pr: s.n, hr: X.HORA[s.h][2] })), 'gold'); B.memory(`Estreou o programa “${s.n}”`, '📺'); return s; };
// quem pode sentar no sofá este ano
const PETS = ['Gato', 'Cachorro', 'Caramelo', 'Papagaio', 'Coelho', 'Tartaruga', 'Porco', 'Galo', 'Pato', 'Bode', 'Hamster'];
const convidados = TW.convidados = G => {
  const s = st(G).s, u = new Set(s.u), out = [], q = (k, tipo, p, peso, extra) => { if (!p || u.has(k) || !X.CV[tipo]) return; out.push(Object.assign({ k, tipo, p, peso }, extra)); };
  const doMeio = l => l.filter(p => !p.away && p.age >= 5);
  for (const p of doMeio(B.npcs(['mae', 'pai', 'irmao', 'conjuge', 'noivo', 'namorado', 'ex', 'excon', 'filho', 'neto', 'avo', 'melhoramigo', 'amigo', 'rival']).filter(p => !(p.rel === 'irmao' && p.rlHalf)))) {
    const t = ['noivo', 'namorado'].includes(p.rel) ? 'conjuge' : p.rel === 'excon' ? 'ex' : p.rel === 'melhoramigo' ? 'amigo' : p.rel;
    if (t === 'conjuge' && p.rel !== 'conjuge' && G.year - (p.met || G.year) < 1) continue;
    const par = t === 'irmao' && hash(p.first + p.id) % 2 ? 'irmao2' : t === 'amigo' && (u.has('t:amigo') || hash(p.first + p.id) % 2) ? 'amigo2' : t;
    if ((par === 'irmao2' || par === 'irmao') && u.has('t:' + par)) continue; if (u.has('t:' + par)) continue;
    q(p.id, par, p, { rival: 9, ex: 7, mae: 8, pai: 7, conjuge: 7, filho: 7, irmao: 6, neto: 7, avo: 8, amigo: 5 }[t] || 4);
  }
  if (idade(G) <= 68) q('prof', 'professora', prof(G), 8);
  const S = seguro(() => { const p = B.sys.predio.atual(); return p && p.si !== -1 ? B.sys.predio._t.V(G, p).S : null; }, null); if (S && S.n) q('sind', 'sindico', { first: B.sys.predio.curto ? S.n : S.n, g: S.g || 'm', age: 58, id: 'twsi' }, 8);
  const nb = G.hm && G.hm.nb; if (nb && nb.first) q('viz', 'vizinho', { first: nb.first, g: nb.g || 'm', age: Math.max(25, nb.age || 45), id: 'twvz', av: nb.av }, 6);
  const F = G.fa || {}; if (F.fn && F.fn.n) q('fa', 'fa', { first: F.fn.n, g: F.fn.g || 'f', age: Math.max(16, G.year - (F.fn.b || G.year - 30)), id: 'twfa' }, 7); if (F.fo && F.fo.n) q('fo', 'portao', { first: F.fo.n, g: F.fo.g || 'm', age: Math.max(24, G.year - (F.fo.b || G.year - 45)), id: 'twfo' }, 8); if (F.as && F.as.n) q('as', 'assessor', { first: F.as.n, g: F.as.g || 'f', age: Math.max(24, G.year - (F.as.b || G.year - 40)), id: 'twas' }, 6);
  if (L(G).length) { const h = quem(G.year); q('caixa', 'caixa', Object.assign(TW.rosto(G.year), {}), 10); }
  const pet = B.npcs('pet').find(p => PETS.includes(p.species)); if (pet) q('pet', 'pet', pet, 7);
  if (s.ed >= 2 || s.h === 2) { const v = outraVida(G); if (v) q('vida', 'vida', v, 9); }
  return out;
};
const prof = G => { const me = G.me, h = hash(me.first + me.last + G.birthYear), n = seguro(() => ['Dalva', 'Ivone', 'Neusa', 'Zuleide', 'Marlene', 'Odete', 'Lourdes', 'Celeste'][h % 8], 'Dalva'), F = { US: 'Dorothy', PT: 'Fernanda', AR: 'Graciela', FR: 'Odile', IT: 'Graziella', JP: 'Haruko', DE: 'Helga', ES: 'Remedios', GB: 'Margaret' }[G.birthCountry || G.country || 'BR']; return { first: (G.birthCountry || G.country || 'BR') === 'BR' ? n : F || n, g: 'f', age: Math.min(94, me.age + 28), id: 'twpr', av: { skin: h % 5, hair: 2, style: 3, eye: 0 } }; };
const outraVida = G => seguro(() => { const l = B.sys.vidas.vidas().filter(v => v && v.n && v.a >= 18 && !(String(v.n).split(' ')[0] === G.me.first)); if (!l.length) return null; const v = l[hash(G.me.first + G.birthYear + 'v') % l.length], t = seguro(() => B.sys.vidas.lapide(v), {}) || {}; return { first: String(v.n).split(' ')[0], g: v.g || 'm', age: Math.min(80, v.a), a: v.a, id: 'twvi', av: t.av || v.av }; }, null);
TW.opcoes = G => { // três ou quatro convites possíveis, com peso; a planta entra quando falta gente
  let l = convidados(G); const s = st(G).s, r = [];
  while (l.length && r.length < 4) { let t = l.reduce((a, x) => a + x.peso, 0) * Math.random(), i = 0; for (; i < l.length - 1; i++) { t -= l[i].peso; if (t <= 0) break; } const e = l[i].tipo.replace(/2$/, ''); r.push(l[i]); l = l.filter(z => z.tipo.replace(/2$/, '') !== e || (e !== 'amigo' && z !== r[r.length - 1])); }
  if (!r.length && s.ed >= 5) r.push({ k: 'mm' + s.ed, tipo: 'melhores', p: { first: 'Melhores momentos' } });
  if (r.length < 2 && !s.u.includes('planta')) r.push({ k: 'planta', tipo: 'planta', p: { first: 'A planta do cenário', g: 'f' } });
  if (!r.length) r.push({ k: 'mm' + s.ed, tipo: 'melhores', p: { first: 'Melhores momentos' } });
  return r.map(g => Object.assign(g, { rot: rotulo(G, g) }));
};
const rotulo = (G, g) => { const p = g.p; switch (g.tipo) {
  case 'professora': return [`Dona ${p.first}`, ['Sua professora do terceiro ano', 'Do terceiro ano. Trouxe o seu caderno', 'Do terceiro ano. Ainda corrige você'][hash(p.first + p.id) % 3]];
  case 'sindico': return [p.first, 'Cuida do seu prédio, e das bicicletas'];
  case 'vizinho': return [p.first, 'Mora do outro lado da sua parede'];
  case 'fa': return [p.first, 'Escreve cartas para você'];
  case 'portao': return [p.first, 'Fotografa o seu portão há anos'];
  case 'assessor': return [p.first, 'Escreve as suas frases'];
  case 'caixa': return [p.first, ['De “O Último Centavo”. Pediu a passagem adiantada', 'De “O Último Centavo”. Vem a pé e vai cobrar a sola', 'De “O Último Centavo”. Quer recibo do lanche'][hash(p.first + p.id + G.birthYear) % 3]];
  case 'vida': return [p.first, 'Não consta na lista. Está na recepção'];
  case 'pet': return [p.first, 'Exige camarim com pote'];
  case 'planta': return [p.first, 'Nunca faltou a uma gravação'];
  case 'melhores': return [p.first, 'Ninguém novo aceitou este ano'];
  default: return [B.cap(nomeDe(p)).replace(/^(A|O) (sua|seu) /, (_, a, b) => B.cap(b) + ' '), { ...(q => ({ rival: q('Aceitou antes de você convidar', 'Já está maquiad' + (p.g === 'f' ? 'a' : 'o'), 'Pediu para sentar mais alto'), ex: q('Perguntou se podia levar uma caixa', 'Quer ler um trecho', 'Só vem se for ao vivo'), mae: q('Já escolheu a sua roupa', 'Avisou o prédio inteiro', 'Trouxe fotos. Muitas'), pai: q('Quer saber onde estaciona', 'Quer conhecer o cabo da luz', 'Vai dizer “hum”'), conjuge: q('Perguntou se valia jantar', 'Sabe o que você não vai contar', 'Combinou um sinal com você') }))((...z) => z[hash(p.first + p.id + 'l') % z.length]), filho: p.age < 13 ? 'Aceitou em troca de sobremesa' : 'Aceitou com um “tá”', neto: 'Quer apertar um botão', avo: 'Leva comida', irmao: ['Tem uma foto', 'Vem de carona com a sua mãe', 'Quer falar do vaso', 'Já sabe o que vai negar'][!B.npcs('mae').some(p => !p.away) && hash(p.first + p.id) % 4 === 1 ? 0 : hash(p.first + p.id) % 4], amigo: ['Vai chegar atrasad' + (p.g === 'f' ? 'a' : 'o'), 'Pediu para levar mais três pessoas', 'Já contou para o bairro inteiro', 'Vai de graça e pelo sanduíche', 'Prometeu não falar daquilo'][hash(p.first + p.id) % 5] }[g.tipo.replace(/2$/, '')] || '']; } };
// uma edição
TW.edicao = (G, g) => {
  const s = st(G).s, p = g.p, g2 = (m, f) => (p.g === 'f' ? f : m), T = X.CV[g.tipo], l = L(G), u = l[l.length - 1];
  const x = { n: B.first(p) || p.first, i: p.a || p.age, e: g2('ele', 'ela'), E: g2('Ele', 'Ela'), d: g2('dele', 'dela'), o: g2('o', 'a'), g2, M: nomeEu(G), o1: mulher(G) ? 'a' : 'o', pr: s.n, ano: G.year, pw: G.inf && G.inf.w, sp: p.species, R$: v => B.fmt(redondo(B.price(v))), casa: !p || p.rel === 'conjuge' || !!p.livesWith, pm: mulher(G) ? 'a mãe' : 'o pai', gen: G.npcs.some(z => z.rel === 'mae') ? 'a mãe' : 'o pai', vv: mulher(G) ? 'a sua avó' : 'o seu avô', ne: s.ed, mm: seguro(() => { const b = s.l.slice().sort((a, c) => c[2] - a[2])[0]; return `o de ${b[0]}, com ${b[1]}`; }, 'o da estreia') };
  x.seu = SEU[p.rel] ? g2('o seu ', 'a sua ') + B.relName(p).toLowerCase() : x.n; x.sN = SEU[p.rel] ? B.cap(g2('seu ', 'sua ') + B.relName(p).toLowerCase() + ' ' + x.n) : x.n; x.SN = B.cap(g2('o seu ', 'a sua ') + (SEU[p.rel] ? B.relName(p).toLowerCase() : 'avó'));
  if (g.tipo === 'rival') x.hist = seguro(() => B.sys.rival.OR[G.rv.o].d, 'de vocês'); if (g.tipo === 'fa') { x.f2 = 0; const fa = G.fa || {}, n = Math.max(1, G.year - ((fa.fn && fa.fn.y0) || fa.y0 || G.year - 6)); x.anosF = n < 2 ? 'há meses' : `há ${n} anos`; x.f2 = n > 2; } if (u) x.cx = { r: u.r === 'e' ? 'e' : 'p', y: u.y, a: u.a, c: u.c, v0: B.fmt(u.v) };
  const bom = p.bond == null ? true : p.bond >= 45, E = { G, g, p, x, T, bom, ponto: 0, feitas: [], tom: [] };
  if (g.tipo === 'melhores') E.melhores = X.MELHORES.ent[0](x);
  E.ent = g.tipo === 'melhores' ? E.melhores : novo('en' + g.tipo, T.ent)(x); E.cc0 = novo('ce', X.SOFA_CC.e);
  E.perg = T ? T.p.map((q, i) => ({ i, q: q.q(x) })).filter(q => q.q) : [];
  return E;
};
TW.pergunta = (E, i) => { const q = E.T.p[i], r = (E.bom || !q.m ? q.b : q.m)(E.x); E.feitas.push(i); E.ponto += [0.6, 2, 2.6][i] + (E.bom && i === 0 ? 0.5 : 0) + (!E.bom && i === 2 ? 1.2 : 0); E.tom.push(i); return { fala: r, cc: novo(E.bom ? 'sb' : 'sm', E.bom ? X.SOFA_CC.b : X.SOFA_CC.m) }; };
TW.volta = E => { const v = E.T.v, f = z => (typeof z === 'function' ? z(E.x) : z); return { q: v.q(E.x), r: v.r.map(o => f(o[0])) }; };
TW.devolve = (E, i) => { const o = E.T.v.r[i]; if (o[3]) B.earn(redondo(B.price(o[3]))); E.ponto += o[2] * 0.7; E.dev = i; return { fala: o[1](E.x), cc: novo('sb', X.SOFA_CC.b) }; };
TW.encerra = E => {
  const G = E.G, s = st(G).s, g = E.g, base = [5.2, 7.4, 1.1][s.h], fama = Math.min(100, G.fame || 60) / 100, forca = { rival: 2.4, ex: 2.2, caixa: 2, vida: 1.6, pet: 2.8, planta: 1.2, mae: 1.4, melhores: -1.6 }[g.tipo] || 0.6;
  const cansa = Math.min(4.5, s.ed * 0.45), sorteio = (Math.random() + Math.random()) * 3 - 3; let pts = (base * (0.55 + fama * 0.6) + (E.ponto * 0.62 + forca) * (s.h === 2 ? 0.25 : 1) + sorteio * (s.h === 2 ? 0.3 : 1)) - (s.h === 2 ? 0 : cansa); pts = Math.max(0.3, Math.round(pts * 10) / 10);
  const est = s.ed === 0 && s.h !== 2 ? 2.4 : 0; pts = Math.round((pts + est) * 10) / 10;
  const nota = X.NOTA.find(n => (s.h === 2 ? pts * 3.2 : pts) >= n[0]), out = { pts, txt: String(pts).replace('.', ','), man: novo('no' + nota[0], nota[1])(E.x) };
  s.ed++; s.uy = G.year; s.u.push(g.k); if (X.CV[g.tipo] && /^(mae|pai|rival)$/.test(g.tipo) === false && g.p.rel) s.u.push('t:' + g.tipo); s.u = [...new Set(s.u)].slice(-40); s.l = s.l.concat([[G.year, g.tipo === 'planta' ? 'a planta do cenário' : g.tipo === 'melhores' ? 'todo mundo' : B.first(g.p) || g.p.first, pts, g.p.rel && g.p.id ? g.p.id : g.tipo]]).slice(-14);
  if (B.limit) B.limit('tw_show', 1); if (B.bigUse) B.bigUse();
  out.pago = seguro(() => B.sys.special.starEarn(redondo(B.price(20000 + pts * 4500))), 0); B.fame(pts >= 9 ? 2 : pts >= 5 ? 1 : 0); B.stat('hap', pts >= 5 ? 4 : 0);
  if (g.p.rel && g.p.bond != null && B.bond) { const d = (E.bom ? 4 : 1) - (E.tom.includes(2) && !E.bom ? 6 : 0) + (E.tom.includes(0) ? 2 : 0); B.bond(g.p, d); out.bond = d; }
  s.b = pts < [4, 7, 0][s.h] ? (s.b || 0) + 1 : 0;
  const dia = X.ART((g.tipo === 'melhores' ? X.MELHORES.dia : E.T.dia)(E.x)); B.log(`${dia} ${pts < 1 ? 'Audiência: quase um ponto.' : `Deu ${out.txt} ponto${pts < 2 ? '' : 's'}.`}`, pts >= 9 ? 'good' : '');
  if (s.h !== 2 && s.b >= 2) { out.corte = novo('co', X.CORTADO)(E.x); tiraDoAr(G, 1); }
  if (B.save) B.save(); return out;
};
const edicoes = n => (n === 1 ? 'uma edição' : `${n} edições`);
const tiraDoAr = (G, dela) => { const s = G.tw.s; s.off = G.year; const x = { pr: s.n, ed: edicoes(s.ed), lug: X.NOLUGAR[hash(s.n + G.year) % X.NOLUGAR.length] }; const t = X.ART(dela ? X.FIM(x) : X.FIM_EU[0](x)); B.log(t, dela ? 'bad' : ''); return t; };
TW.encerrar = G => tiraDoAr(G, 0);

// ======================================================================
// SEM TELA: o robô de teste, a simulação e quem desligou os jogos de dedo
// ======================================================================
TW.auto = (G, o = {}) => {
  const S = TW.comeca(G, o); if (!S) return null; const int = G.me.int || 50; let r;
  for (let k = 0; k < 20; k++) {
    const q = S.at, sab = Math.max(0.2, Math.min(0.97, (q.vida ? 0.6 : [0, 0.86, 0.66, 0.44][q.lvl]) + (int - 50) / 200)); const v = TW.val(S, S.n);
    if (S.n >= 4 && Math.random() > sab + 0.18) { r = TW.para(S); break; }
    let i = Math.random() < sab ? q.c : sorte([0, 1, 2, 3].filter(j => j !== q.c));
    if (i !== q.c && S.aj.plat) { const p = TW.plateia(S); i = p.pc.indexOf(Math.max(...p.pc)); } else if (i !== q.c && S.aj.liga) { const l = TW.liga(S, TW.agenda(G, S)[0].p.id); if (l) i = l.i; }
    r = TW.responde(S, i); if (r.fim) break; if (S.n === 7 && Math.random() < 0.5) { r = TW.para(S); break; }
  }
  if (!r || !r.fim) r = TW.para(S);
  return { t: r.linhas.concat(r.fala ? [r.fala] : []).join('\n\n'), c: r.fim === 'g' ? 'gold' : r.fim === 'p' ? 'good' : '', icon: '📺', r };
};
TW.autoShow = (G, g) => { const E = TW.edicao(G, g || TW.opcoes(G)[0]); if (E.T) { const f = E.perg.map(q => q.i); const a = sorte(f); const t1 = TW.pergunta(E, a), t2 = TW.pergunta(E, sorte(f.filter(z => z !== a))), d = TW.devolve(E, Math.floor(Math.random() * 2)); E.falas = [t1, t2, d]; } const r = TW.encerra(E); return { t: [E.ent].concat((E.falas || []).map(z => z.fala), [r.man]).join('\n\n'), c: 'good', icon: '📺', r, E }; };

// ======================================================================
// O TEMPO PASSA: raras linhas, sempre da mesma vida (nada de sorteio)
// ======================================================================
TW.eco = G => { // devolve o texto, ou '' (também usado pelos testes)
  const w = G.tw, l = L(G), u = l[l.length - 1], s = w && w.s; if (!w) return '';
  if ((w.ne || 0) >= 3 || G.year - (w.e || -99) < 6) return '';
  const h = hash(G.me.first + G.birthYear + G.year + 'tw'), x = ctx(G);
  if (s && s.off && G.year - s.off >= 3 && h % 9 === 0) {
    const mt = s.l.map(q => B.npc(q[3])).find(p => p && !p.alive), k = { pr: s.n, quem: mt ? nomeDe(mt) : '' };
    return mt && ['mae', 'pai', 'avo', 'conjuge', 'irmao', 'melhoramigo', 'amigo', 'filho', 'ex', 'excon'].includes(mt.rel) ? X.ART(X.REPRISE_L(k)) : X.ART(X.REPRISE[h % X.REPRISE.length](k));
  }
  if (!u) return '';
  const n = G.year - u.y; if (n < 3 || h % 11) return '';
  if (u.ca && X.CAUSA[u.ca]) return X.CAUSA[u.ca][3](x);
  if (u.l && u.r === 'e' && h % 3 === 0) return X.ECO.l[0](Object.assign(x, { lig: u.l, a: u.a }));
  const F = X.ECO[u.r], y = Object.assign(x, { n, y: u.y, a: u.a, c: u.c, q: curto(u.q || '', 60) }), ok = F.filter((f, i) => u.r !== 'p' || i || u.c); return ok[h % ok.length](y);
};
if (B.on) {
  B.on('newLife', (G, heir, old) => { if (!heir || !old || !old.tw) return; const l = (old.tw.q || []), u = l[l.length - 1]; if (!u || u.r !== 'e' || l.length > 1 || G.tw && G.tw.mo) return; const p = G.npcs.find(z => (z.rel === 'mae' || z.rel === 'pai') && z.first === old.me.first); G.tw = Object.assign(G.tw || {}, { mo: { y: u.y, d: p ? nomeDe(p) : old.me.first, a: u.a, q: u.q, c: u.c, o: u.o, r: 'e' } }); });
  B.on('afterYear', G => { if (!G || G.dead || !G.tw || idade(G) < 16) return; if (G.tw.em) TW.acerta(G); if (TW.eco(G)) B.cor({ k: 'tw_eco', p: 3, fn: g => { const t = TW.eco(g); if (!t) return ''; g.tw.e = g.year; g.tw.ne = (g.tw.ne || 0) + 1; return t; } }); });
}
})();
