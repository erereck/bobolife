/* BoboLife — O que contaram de você (prefixo bt_): o motor e a tela. CARREGAR DEPOIS de boato_txt.js, boato_fatos.js, bairro.js, diario.js e sono.js.
   Uma coisa que você fez volta para você depois de passar por quatro pessoas da rua: uma linha do diário que se toca, no lugar de uma de
   rotina, nunca um popup. Você desmente, confirma ou solta um boato seu, que volta anos depois. Textos em boato_txt.js, fatos em boato_fatos.js.
   G.bt = { l: [boatos, no máximo 5], p: idade do próximo, n: contador, us: o que já saiu nesta vida, ad: adiamentos, pl: { k, y, q, m } o seu, a caminho, uso, op }
   boato = { i, y, a, f o fato, k ficha, s [nome, gênero, 1 se trocaram], R pedaços, c [elos], v como voltou, z 0 aberto 1 desmentiu 2 confirmou 3 mudou de assunto, r no que deu, vi 1 já abriu, e o eco, eu 1 se é seu }
   elo = [nome, papel, gênero, idade, id, fala com «…», motivo, mania]
   Entre vidas: B.meta.bt = { u } (gravado só na morte, nunca no "E se?"). Calar o boato num ano: B.sys.boato.cala.push(G => verdadeiro). */
'use strict';
(function () {
const B = window.B; if (!B || !B.on || !B.sys.boatoTxt) return;
const X = B.sys.boatoTxt, BT = B.sys.boato = { cala: [] };
const UI = () => B.ui, esc = s => B.esc(s), DOM = typeof document !== 'undefined' && !!document.getElementById;
const st = BT.st = (G = B.G) => { if (!G.bt || typeof G.bt !== 'object') G.bt = {}; const s = G.bt; if (!Array.isArray(s.l)) s.l = []; if (!Array.isArray(s.us)) s.us = []; return s; };
const cap = s => s.replace(/^([«“]?)(\p{Ll})/u, (m, a, b) => a + b.toUpperCase()), limpo = s => s.replace(/[«»]/g, '');
const local = t => { const E = B.sys.exterior; return E && E.tr && E.fora && E.fora(B.G) ? E.tr(t) : t; };
// ---------- texto ----------
// {A} {dA} {A:o|a} quem conta · {o|a} gênero de quem é o assunto · {x} o resto
const tx = (s, v) => cap(String(s).replace(/\{A:([^|{}]*)\|([^{}]*)\}/g, (m, a, b) => (v.A && v.A.g === 'f' ? b : a)).replace(/\{([^|{}:]*)\|([^{}]*)\}/g, (m, a, b) => (v.g === 'f' ? b : a))
  .replace(/\{(\w+)\}/g, (m, k) => (k === 'A' ? v.A.n : k === 'dA' ? de(v.A) : v[k] != null ? v[k] : m)).replace(/([.!?]["”]? )(\p{Ll})/gu, (m, a, b) => a + b.toUpperCase()));
const de = a => (a.f ? 'd' + a.n : a.t ? (a.g === 'f' ? 'da ' : 'do ') + a.n : 'de ' + a.n);
// a frase do boato; novo: o pedaço que acabou de entrar vai marcado
const frase = (R, g, novo) => { let t = R.p, cheio = /,| (e|que|porque) /.test(limpo(t).replace(/“.*?”/g, '')); for (const k of X.ORDEM) if (R[k]) { t += (k === 'vz' && !cheio ? ' ' : k === 'fi' ? (cheio ? ', e ' : ' e ') : ', ') + (novo === k ? '«' + R[k] + '»' : R[k]); cheio = true; } return (novo ? t : limpo(t)).replace(/\{([^|{}:]*)\|([^{}]*)\}/g, (m, a, b) => (g === 'f' ? b : a)); };
// o que faz mais tempo que não sai: nesta vida pesa mais do que na passada
const vez = (k, L, ok) => {
  const s = st(), ant = (B.meta && B.meta.bt && B.meta.bt.u) || [], I = L.map((x, i) => i).filter(i => !ok || ok(L[i])); if (!I.length) return null;
  const nota = i => { const c = k + i; return s.us.filter(z => z === c).length * 4 + (ant.includes(c) ? 1 : 0); }, m = Math.min(...I.map(nota)), i = B.pick(I.filter(j => nota(j) === m));
  s.us.push(k + i); if (s.us.length > 70) s.us.shift(); return L[i];
};
// ---------- quem conta ----------
const TRAT = { BR: ['Seu ', 'Dona '], AO: ['Seu ', 'Dona '], PT: ['Sr. ', 'Dona '] };
const FAMILIA = { mae: 'mãe', pai: 'pai', avo: ['avô', 'avó'], tio: ['tio', 'tia'], irmao: ['irmão', 'irmã'], filho: ['filho', 'filha'] };
const rua = G => {
  const Z = B.sys.bairro, r = Z && Z.atual && !G.royal ? Z.atual() : null, out = []; if (!r || !Z.int) return out;
  const P = B.sys.bairroTxt.PAPEL;
  for (const i of [0, 1, 2, 3, 5]) {
    const h = r.h[i]; if (!h || !h.p || h.st || h.nb || h.mb || !X.CASA[h.t] || G.year - h.p[2] < 18) continue;
    const p = Z.int.pes(G, r, h.p); out.push({ A: { n: p.n, g: p.g, t: p.t }, papel: h.t === 'nov' ? (h.n ? (h.g === 'f' ? 'da ' : 'do ') + h.n : 'da rua') : P[h.t] || 'da rua', m: X.CASA[h.t], id: 'bz' + r.sd + i + h.p[0], nome: h.p[0], age: G.year - h.p[2], viz: 1 });
  }
  return out;
};
const deFora = (G, d) => { const g = B.chance(0.5) ? 'f' : 'm', n = B.freshName ? B.freshName(g, G.country) : B.firstName(g, G.country), age = B.rand(d[2], d[3]), t = age >= 62 && TRAT[G.country] ? TRAT[G.country][g === 'f' ? 1 : 0] : ''; return { A: { n: t + n, g, t: t ? 1 : 0 }, papel: d[1], m: [d[0]], id: 'bt' + n + age, nome: n, age }; };
const parente = G => {
  const L = G.npcs.filter(p => p.alive && !p.away && !p.species && FAMILIA[p.rel] && p.age >= 18 && (p.bond || 0) >= 50); if (!L.length) return null;
  const p = B.pick(L), r = FAMILIA[p.rel], w = Array.isArray(r) ? r[p.g === 'f' ? 1 : 0] : r; return { A: { n: `${B.gp(p, 'o seu', 'a sua')} ${w} ${p.first}`, g: p.g, f: 1 }, papel: 'da família', m: ['org'], id: p.id, nome: p.first, age: p.age, fam: 1 };
};
const primo = G => { const p = G.npcs.find(q => q.alive && q.rel === 'primo' && !q.away && q.age >= 14); return p ? { A: { n: B.gp(p, 'o seu primo ', 'a sua prima ') + p.first, g: p.g, f: 1 }, papel: 'da família', m: ['moto'], id: p.id, nome: p.first, age: p.age, fam: 1 } : null; };
const GRUPO = { A: { n: 'o grupo da rua', g: 'm', f: 1 }, papel: 'no ZapZap', m: ['zap'], id: '@📱', nome: 'Grupo da rua', age: 0 };
const PAGINA = { A: { n: 'a página', g: 'f', f: 1 }, papel: 'página de fofoca', m: ['fam'], id: '@📸', nome: 'De Olho no Portão', age: 0 };
// ---------- a corrente ----------
const par = G => { try { const p = B.partner(); return p && p.alive && G.me.age >= 18 ? p.first : null; } catch (e) { return null; } };
const elenco = G => { // a rua primeiro; gente de fora completa e traz as manias que a rua não tem
  const E = { L: rua(G).sort(() => Math.random() - 0.5), F: (G.royal ? X.PALACIO : X.FORA).slice().sort(() => Math.random() - 0.5), u: new Set(), nm: new Set([G.me.first]) }, pr = primo(G), pa = B.chance(0.4) ? parente(G) : null;
  if (pr) E.L.splice(B.rand(0, E.L.length), 0, pr); if (pa) E.L.splice(B.rand(0, E.L.length), 0, pa); return E;
};
const chama = (G, E, m) => { // alguém com esta mania ("*": qualquer pessoa da rua)
  const serve = q => !E.u.has(q.id) && !E.nm.has(q.nome) && (m === '*' ? !q.fam : q.m.includes(m)); let q = E.L.find(serve);
  if (!q) { const D = E.F.filter(d => !E.u.has(d[1]) && (m === '*' || d[0] === m)), d = D[0] || (m === 'org' ? null : [m, 'da rua de trás', 26, 60]); if (!d) return null; for (let i = 0; i < 6; i++) { q = deFora(G, d); if (!E.nm.has(q.nome)) break; } E.u.add(d[1]); }
  E.u.add(q.id); E.nm.add(q.nome); return q;
};
// no máximo dois pedaços pendurados: o mais velho cai
const pendura = (R, k, t) => { const o = (R.o || []).filter(z => z !== k); let y = null; if (o.length > 1) { y = R[o[0]]; delete R[o.shift()]; } R[k] = t; R.o = o.concat(k); return y; };
const pedaco = (G, R, m, v) => { // o que esta mania pendura na frase: [lugar, texto] ou nada
  const M = X.M[m]; if (!M || M.z || !M.s || (M.i && G.me.age < M.i) || R[M.s]) return null;
  const comPar = m === 'rom' && v.par; return [M.s, tx1(vez((comPar ? 'q' : 'a') + m, comPar ? M.ap : M.a), v)];
};
const tx1 = (t, v) => t.replace(/\{v\}/g, v.v).replace(/\{par\}/g, v.par || '');
const outroNome = G => { const f = G.me.first.normalize('NFD').replace(/[\u0300-\u036f]/g, ''), L = X.NOME[f[0].toUpperCase()] || X.NOME.A, g = G.me.g, n = L[g === 'f' ? 1 : 0]; return [n === G.me.first ? X.NOME.Z[g === 'f' ? 1 : 0] : n, g]; };
const chamado = (G, q) => { const t = !q.fam && G.me.age >= 65 && TRAT[G.country]; return (t ? t[G.me.g === 'f' ? 1 : 0] : '') + G.me.first; };
const fala = (G, R, S, q, novo) => {
  const m = q.m[0], F0 = frase(R, S[1], novo || 'x'), nome = novo === 'nome' ? '«' + S[0] + '»' : S[2] ? S[0] : chamado(G, q);
  const T = m === 'zap' ? X.ABRE_Z : m === 'fam' ? X.ABRE_F : X.ABRE, t = vez(m === 'zap' ? 'bz' : m === 'fam' ? 'bf' : 'b', T, z => !q.ab.has(z) && (F0.length < 110 || !/\{p\}|\{P\}/.test(z))) || T[0]; q.ab.add(t);
  return local(cap(t.replace('{F}', nome + ' ' + F0).replace('{p}', F0).replace('{P}', cap(F0)).replace('{S}', nome).replace(/([.!?:] )(«?)(\p{Ll})/u, (z, a, b, c) => (a === ': ' ? z : a + b + c.toUpperCase()))));
};
const elo = (q, f, m, mania) => [q.A.f && !q.fam ? q.nome : q.fam ? cap(q.A.n) : q.A.n, q.papel, q.A.g, q.age, q.id, f, m, mania];
const motivo = (G, m, q) => local(tx(vez('m' + m, X.M[m].m), { A: q.A, g: G.me.g, l: G.me.first[0] }));
const tirou = (G, q, y) => local(tx(vez('t', X.TIRA), { A: q.A, g: G.me.g, y: limpo(y).replace(/\{([^|{}:]*)\|([^{}]*)\}/g, '$1') }));
const troca = (t, v) => t.replace(/\$1/g, v.$1 || '').replace(/\$2/g, v.$2 || '').replace(/\$u/g, v.$u || '').replace(/\$g/g, v.$g || '');
// monta tudo: f = { f fato, L escada ou nada, v {$1,$2} } · desenho: c degrau · a pedaço · n nome trocado · s segredo · z grupo · f página
const monta = BT.monta = (G, f, o = {}) => {
  const E = elenco(G), R = { p: f.f }, S = [G.me.first, G.me.g, 0], C = [], v = { v: B.fmt(Math.max(1, Math.round(B.price(B.rand(3, 19)))) ), par: par(G) }, us = new Set((X.SEM[f.k] || '').split(' ')), ab = new Set(), a = G.me.age; let deg = 0, x = null, ult = null;
  const casa = f.L || null, ZP = !G.royal && a >= 12 && B.chance(0.22), PG = !G.royal && (G.fame || 0) >= 45 && B.chance(0.55);
  let D = o.d || (casa ? B.pickW([['caca', 3], ['ccaa', 2], ['acca', 2], ['caac', 2], ['cacn', 2.2], ['accn', 1.6], ['caas', 1.2]], y => y[1])[0] : 'aaas');
  if (!o.d && (PG || ZP) && /a$/.test(D)) D = D.slice(0, 3) + (PG ? 'f' : 'z');
  if (casa) for (const d of casa) us.add(d[0]);
  for (const d of D) {
    let q = null, novo = null, mo = null, m = null;
    if (d === 'c') {
      const [mn, p, por] = casa[deg++]; m = mn; q = chama(G, E, mn === 'ouv' ? '*' : mn) || chama(G, E, '*'); R.p = troca(p, f.v || {}).replace(/\{dA\}/g, de(q.A));
      mo = por ? local(tx(troca(por, f.v || {}), { A: q.A, g: G.me.g, l: G.me.first[0] })) : motivo(G, mn, q); novo = 'p'; ult = 'c';
    } else if (d === 'n' || d === 's') {
      m = d === 'n' ? 'nome' : 'seg'; q = chama(G, E, m); if (d === 'n') { const n = outroNome(G); S[0] = n[0]; S[1] = n[1]; S[2] = 1; novo = 'nome'; } else { R.p = 'fez «uma coisa»'; novo = 'p'; } mo = motivo(G, m, q); ult = m;
    } else {
      let pd = null; if (d === 'z' || d === 'f') { m = d === 'z' ? 'zap' : 'fam'; q = d === 'z' ? GRUPO : PAGINA; pd = pedaco(G, R, m, v); }
      else { // a primeira pessoa da rua que ainda tem o que pendurar
        const ok = z => z !== 'ouv' && !(z === 'rom' && v.par && f.f.includes(v.par)) && !us.has(z) && X.M[z] && !X.M[z].z && X.M[z].s && !R[X.M[z].s] && !(X.M[z].i && a < X.M[z].i), L = E.L.filter(z => !E.u.has(z.id) && !E.nm.has(z.nome) && z.m.some(ok));
        const w = B.chance(0.8) && L[0]; if (w) { m = B.pick(w.m.filter(ok)); q = w; E.u.add(w.id); E.nm.add(w.nome); } else { const D2 = E.F.filter(z => !E.u.has(z[1]) && ok(z[0]))[0]; m = D2 ? D2[0] : Object.keys(X.M).filter(ok)[0]; q = chama(G, E, m); }
        pd = pedaco(G, R, m, v);
      }
      let y = null; if (pd) { y = pendura(R, pd[0], pd[1]); novo = pd[0]; x = pd[1]; } us.add(m); mo = y && B.chance(0.6) ? tirou(G, q, y) : motivo(G, m, q); ult = m;
    }
    const t = fala(G, R, S, Object.assign({}, q, { m: [m], ab }), novo); R.p = limpo(R.p); C.push(elo(q, t, mo, m));
  }
  return { R, S, C, x: x && x.replace(/\{([^|{}:]*)\|([^{}]*)\}/g, (z, p, q) => (S[1] === 'f' ? q : p)), ult, par: v.par };
};
// ---------- o que você fez ----------
const EU = /\b(eu|me|meu|minha|meus|minhas|você|vocês|te|contigo|seu nome)\b/i;
const TEM_OBJ = /^\S+ (o|a|os|as|um|uma|uns|umas|dois|duas|três|quatro) /, GENTE = /\b(m[ãa]e|pais?|av[óôo]s?|ti[oa]s?|irm[ãa]o?s?|filh[oa]s?|net[oa]s?|prim[oa]s?|espos[oa]|marido|mulher|namorad[oa]|noiv[oa]|sogr[oa]|cunhad[oa]|ele|ela|eles|elas|dele|dela|nele|nela|nada|tudo|isso|senhor[a]?|professor[a]?|amig[oa]s?|galera|idosos|pessoas?|criança|vizinh[oa]s?|segredo|bilhetes?|terço|ferid[oa]|Mega-Bobo)\b/i;
const simples = (G, t, max) => { // "Pegou uma chuva de meias" vira "pegou uma chuva de meias"
  t = String(t).replace(/^[\p{Extended_Pictographic}\uFE0F\u200D\s]+/u, '').replace(/\s*\([^)]*\)\s*$/, '').replace(/,? aos \d+ anos$/, '').replace(/[.!]+$/, '').trim();
  if (t.length > max || t.length < 14 || X.NAO.test(t) || EU.test(t) || /[.:;,“”"()!?—\d]| e | (e|de|que|para|pra|com)$|^\S+ a \S+[aeio]r | \S+[aei]rem |^\S+ [oa]s? d[aeo]s? | com ele| (fora|de volta)$|^\S+ \S+ (noites?|dias?|tardes?|manhãs?|semanas?|horas?|vez(es)?|anos?|m[êe]s(es)?|resto|lado|tempo|caminho|fim|jeito|mundo|favor|ideia|mão)\b/.test(t) || !X.SIM.test(t) || !TEM_OBJ.test(t) || GENTE.test(t)) return null;
  const p = t.split(' ')[0]; if (G.npcs.some(q => q.first === p)) return null;
  if (G.npcs.some(q => q.first && q.first.length > 2 && t.includes(q.first))) return null;
  return p.toLowerCase() + t.slice(p.length);
};
// fato sem ficha: alguém troca o verbo e outra pessoa tira a conclusão
const degraus = f => { const o = f.slice(f.indexOf(' ')); return X.VERBO.filter(w => !f.startsWith(w[0])).map(w => [['ouv', '«' + w[0] + '»' + o, w[1]], [w[2], w[0] + o + ' «' + w[3] + '»', w[4]]]); };
BT.fatos = G => {
  const s = st(G), out = [], ja = new Set(s.l.map(r => r.f)), jk = new Set(s.l.map(r => r.k)), a = G.me.age;
  const vivo = m => { const p = m.pid && G.npcs.find(q => q.id === m.pid); return !p || p.alive; };
  for (const m of G.moments || []) {
    const d = a - m.age; if (!(d >= 0 && d <= 6) || m.age < 5 || !vivo(m)) continue; let achou = false;
    for (const F of X.F) {
      const r = F[1].exec(m.t); if (!r) continue; achou = true; if (jk.has(F[0]) || (F[4] && m.age < F[4]) || (F[5] && !F[5](G))) break;
      const v = { $1: r[1], $2: r[2], $g: /^as? /.test(r[1] || '') ? 'a' : 'o' }; if (/^[A-ZÀ-Ú][a-zà-ú]/.test(v.$1 || '') && /^(emprego|promo|eleito)$/.test(F[0])) v.$1 = v.$1[0].toLowerCase() + v.$1.slice(1);
      const mo = /^(o|a) (filho|filha|neto|neta)$/.exec(v.$1 || ''); if (mo) v.$u = (mo[1] === 'a' ? 'uma ' : 'um ') + mo[2]; if (/^(casou|noivo|namoro)$/.test(F[0])) { const p = B.partner(); if (!p || p.first !== v.$1 || p.rel !== { casou: 'conjuge', noivo: 'noivo', namoro: 'namorado' }[F[0]]) break; }
      out.push({ k: F[0], f: troca(F[2], v), v, Ls: F[3], w: 8 - d }); break;
    }
    if (!achou && d < 3) { const t = simples(G, m.t, 56); if (t) out.push({ k: 'livre', f: t, w: 2.6 }); }
  }
  for (const b of (G.log || []).slice(-3)) if (b.age >= 6 && b.year >= G.year - 2) for (const it of b.items) { if (it.k === 'bt' || it.k === 's' || it.k === 'c' || it.nr) continue; const m = /^(?:\p{Extended_Pictographic}\uFE0F? ?)?Você (\p{Ll}[^.!?]+)[.!?]?/u.exec(it.t || ''); if (!m) continue; const t = simples(G, cap(m[1]), 50); if (t) out.push({ k: 'livre', f: t, w: 1 }); }
  return out.filter((x, i) => !ja.has(x.f.replace(/\{([^|{}:]*)\|([^{}]*)\}/g, (z, p, q) => (G.me.g === 'f' ? q : p))) && out.findIndex(y => y.f === x.f) === i);
};
const voce = (G, t) => limpo(t).replace(/\{([^|{}:]*)\|([^{}]*)\}/g, (z, p, q) => (G.me.g === 'f' ? q : p));
// ---------- a linha do ano ----------
const luto = G => G.npcs.some(p => p && !p.alive && ['mae', 'pai', 'avo', 'irmao', 'conjuge', 'filho', 'neto', 'melhoramigo', 'noivo', 'namorado'].includes(p.rel) && p.deathYear != null && G.year - p.deathYear <= 1);
const bloco = G => { const b = G.log[G.log.length - 1]; return b && b.age === G.me.age ? b : null; };
const peso = G => { const b = bloco(G); return (b ? b.items.length : 0) + ((G.yr && G.yr.npop) || 0); };
const naoDa = G => !!(G.dead || G.prison || (B.away && B.away()) || (G.rs && G.rs.in) || G._queue.length > 2 || luto(G) || (G.so && G.so.y === G.year) || (G.fa && Array.isArray(G.fa.bo) && G.fa.bo.some(b => b.y === G.year)) || BT.cala.some(f => { try { return f(G); } catch (e) { return false; } }));
let nova = null;
const poe = (G, r, t) => { t = local(t).replace(/“([^“”]*)“([^“”]*)”([^“”]*)”/g, '“$1‘$2’$3”'); B.log('🗣️ ' + t); const b = bloco(G), it = b && b.items[b.items.length - 1]; if (!it) return false; nova = { G, it, t: it.t, i: r.i }; return true; };
const cabe = (G, s, r) => { while (s.l.length > 5 || (s.l.length > 2 && JSON.stringify(s.l).length > 5400)) { const j = s.l.findIndex(z => z !== r && z.y < G.year - 3); s.l.splice(j < 0 ? (s.l[0] === r ? 1 : 0) : j, 1); } }; // no máximo 5, e uns 6 KB no save: sai o mais antigo
const guarda = (G, s, r) => { r.i = s.n = (s.n || 0) + 1; r.y = G.year; r.a = G.me.age; s.l.push(r); cabe(G, s, r); };
const zapeia = (G, r) => { // quem está no grupo da família recebe a própria história de volta
  try { const S = G.zap, c = S && S.s && S.c && S.c.fam; if (!c || c.left || c.off || !Array.isArray(c.msgs) || G.me.age < 12) return; const u = c.msgs.slice().reverse().find(m => m && !m.me && m.k !== 'y' && m.n); if (!u) return; const m = { t: cap(r.S[0] + ' ' + frase(r.R, r.S[1])) + '!!! Alguém conhece?', y: G.year, k: 'w' }; for (const k of ['n', 'r', 'id', 'h', 'c', 'p']) if (u[k] != null) m[k] = u[k]; c.msgs.push(m); c.un = Math.min(999, (c.un || 0) + 1); } catch (e) { console.error('boato zap', e); }
};
BT.novo = (G, x) => {
  const s = st(G); if (!x) { let L = BT.fatos(G); const Q = L.filter(z => z.k !== 'livre'); if (Q.length && B.chance(0.85)) L = Q; if (!L.length) return false; const nota = z => (s.us.includes('k' + z.k) ? 0.3 : 1) * (((B.meta && B.meta.bt && B.meta.bt.u) || []).includes('k' + z.k) && z.k !== 'livre' ? 0.3 : 1); x = B.pickW(L, z => z.w * nota(z)); }
  s.us.push('k' + x.k); if (x.k === 'livre') x.L = vez('lv', degraus(x.f)); else if (x.Ls) x.L = x.Ls.length > 1 ? vez('l' + x.k, x.Ls) : x.Ls[0];
  const m = monta(G, x), f = voce(G, x.f), M = X.M[m.ult], q = voce(G, m.R.p); let v;
  if (m.S[2]) v = tx(vez('vnome', M.v), { g: G.me.g, S: m.S[0] }) + ' ' + tx(vez('vn', X.VERDADE_N), { g: G.me.g, S: m.S[0], f });
  else {
    const par0 = m.ult === 'rom' && m.par, L = par0 ? M.vp : M && M.v;
    const t = x.L && m.ult !== 'seg' && (m.ult === 'c' || !L || B.chance(0.5)) ? tx(vez('v', X.VOLTA), { g: G.me.g, q }) : tx(vez((par0 ? 'w' : 'v') + m.ult, L, z => !/\{x\}/.test(z) || m.x), { g: G.me.g, S: m.S[0], x: m.x, par: m.par });
    v = t + ' ' + tx(vez('vd', X.VERDADE, z => !/ só |curta|e fim/.test(z) || !/^(casou|noivo|namoro|filho|neto)$/.test(x.k)), { g: G.me.g, f });
  }
  const r = { f, k: x.k, s: m.S, R: m.R, c: m.C, v: local(v), z: 0 }; guarda(G, s, r); if (!poe(G, r, v)) return false; if (m.C.some(c => c[7] === 'zap')) zapeia(G, { S: m.S, R: m.R }); return r;
};
// o seu boato chega de volta
const meu = (G, s) => {
  const p = s.pl, d = X.SEUS[p.k]; s.pl = null; if (!d) return false; const mes = X.MES[p.m || 0], t = z => z.replace(/\{mes\}/g, mes);
  const m = monta(G, { k: 'eu', f: t(d.t), L: d.L.map(z => [z[0], t(z[1]), t(z[2])]), v: {} }, { d: B.pick(['caca', 'acca', 'ccaa']) }), v = tx(t(vez('f' + p.k, d.f)), { g: G.me.g });
  const r = { f: voce(G, t(d.t)), k: 'eu_' + p.k, s: m.S, R: m.R, c: m.C, v: local(v), z: 0, eu: 1, de: G.year - p.y }; guarda(G, s, r); B.stat('hap', 2); if (G._deltas) delete G._deltas.hap;
  return poe(G, r, v) && r;
};
// um boato velho, anos depois, com mais duas pessoas no caminho
const eco = (G, s) => {
  const L = s.l.filter(r => !r.e && !r.eu && G.year - r.y >= 6 && G.year - r.y <= 40); if (!L.length) return false; const r = B.pickW(L, z => (z.z === 1 ? 3 : z.z === 2 ? 2 : 1)), R = Object.assign({}, r.R, { o: (r.R.o || []).slice() }), C = [], v = { v: B.fmt(Math.max(1, Math.round(B.price(B.rand(3, 19))))), par: null }, nm = new Set(r.c.map(c => c[0]).concat(G.me.first));
  const ab = new Set(), us = new Set(r.c.map(c => c[7]).concat((X.SEM[r.k] || '').split(' '))), QL = X.ECO_Q.slice().sort(() => Math.random() - 0.5), livre = Object.keys(X.M).filter(m => { const M = X.M[m]; return M.s && !M.z && !us.has(m) && !['zap', 'fam', 'org', 'rom', 'apo', 'ven'].includes(m) && !R[M.s]; }).sort(() => Math.random() - 0.5);
  for (let i = 0; i < 2 && livre[i]; i++) { const m = livre[i], M = X.M[m]; if (R[M.s]) continue; let q; for (let j = 0; j < 6; j++) { q = deFora(G, [m].concat(QL[i])); if (!nm.has(q.A.n)) break; } nm.add(q.A.n); q.ab = ab; const pd = pedaco(G, R, m, v); if (!pd) continue; const y = pendura(R, pd[0], pd[1]); C.push(elo(q, fala(G, R, r.s, q, pd[0]), y ? tirou(G, q, y) : motivo(G, m, q), m)); }
  if (!C.length) return false;
  const kR = { p: R.p }; X.ORDEM.filter(k => R[k]).slice(-2).forEach(k => { kR[k] = R[k]; }); const z = r.z === 1 ? 1 : r.z === 2 ? 2 : 0, d = { g: G.me.g, n: B.anos(G.year - r.y), Q: 'uma pessoa que ' + frase(kR, 'f'), F: r.s[0] + ' ' + frase(kR, r.s[1]), P: frase(kR, G.me.g) };
  const t = tx(vez('e' + z, X.ECO[z]), d); r.e = { y: G.year, n: G.year - r.y, c: C, t: local(t) }; r.R = { p: r.R.p }; cabe(G, s, r); return poe(G, r, t) && r;
};
BT.ano = G => {
  if (!G || !G.me || G.dead || G.me.age < 7) return; const s = st(G), a = G.me.age; if (s.p == null) s.p = a <= 11 ? B.rand(Math.max(a, 8), 12) : a + B.rand(1, 6);
  const volta = s.pl && G.year >= s.pl.y + s.pl.q; if ((!volta && a < s.p) || naoDa(G) || a > 97) return;
  if (peso(G) >= ((s.ad || 0) >= 2 ? 8 : 6)) { s.ad = (s.ad || 0) + 1; return; }
  let ok = volta ? meu(G, s) : null; const u = s.l.length ? Math.max(...s.l.map(r => Math.max(r.y, r.e ? r.e.y : 0))) : -99; if (!volta && G.year - u < 4) return;
  if (!ok) ok = (B.chance(0.4) && eco(G, s)) || BT.novo(G) || eco(G, s);
  if (ok) { s.ad = 0; s.p = volta ? Math.max(s.p, a + 4) : a + B.rand(6, 11); }
};
B.on('afterYear', G => { try { BT.ano(G); } catch (e) { console.error('boato', e); } }, 94.2);
B.on('afterYear', G => { // depois de o diário fechar: vai para o fim do ano e fica de tocar
  const n = nova; nova = null; if (!n || n.G !== G) return; const b = bloco(G); if (!b) return; let i = b.items.indexOf(n.it); if (i < 0) i = b.items.findIndex(x => x.t === n.t); if (i < 0) return; const it = b.items.splice(i, 1)[0]; delete it.f; it.k = 'bt'; it.bt = n.i; b.items.push(it); calado = true;
}, 1000.6);
let calado = false;
B.on('afterYear', () => { calado = false; }, 1002.5);
if (B.anoCheio) { const ac0 = B.anoCheio; B.anoCheio = function () { return calado || ac0.apply(this, arguments); }; } // uma linha de tocar por ano: o convite de descoberta.js espera
B.on('newLife', G => { nova = null; if (G) delete G.bt; }, 62);
B.on('death', G => { if (!G || !G.bt || !B.meta || (B.sys.ese && B.sys.ese.mudo)) return; B.meta.bt = { u: [...new Set(st(G).us)].slice(-70) }; if (B.saveMeta) B.saveMeta(); }, 91);
// O QUE VOCÊ FAZ
const acha = i => st().l.find(r => r.i === i) || null;
const aberto = (G, r) => !r.z && !r.eu && !r.e && G.year - r.y <= 3;
const decide = BT.decide = (G, r, z) => { // 1 desmentir · 2 confirmar
  if (!aberto(G, r)) return ''; const ms = r.c.map(c => c[7]).reverse(), nm = r.s[2] ? 'nome' : null, m = nm || (r.k !== 'livre' && B.chance(0.45) ? null : ms.find(k => X.M[k] && X.M[k][z === 1 ? 'd' : 'c'])), el = m && r.c.find(c => c[7] === m);
  const L = m ? X.M[m][z === 1 ? 'd' : 'c'] : z === 1 ? X.DESM : X.CONF, A = el ? { n: el[0], g: el[2], f: 0 } : { n: 'Alguém', g: 'm' };
  r.z = z; r.r = local(tx(vez((z === 1 ? 'd' : 'c') + (m || ''), L), { A, g: G.me.g, S: r.s[0] })); B.stat('hap', z === 1 ? -1 : 2); if (G._deltas) delete G._deltas.hap; return r.r;
};
const podeSoltar = G => { const s = st(G); return !s.pl && !G.prison && !(B.away && B.away()) && G.me.age >= 7 && !(G.mt && G.mt.k === 'verdade') && !(s.uso != null && G.year - s.uso < 5); };
BT.tres = G => { const s = st(G), usados = new Set(s.l.filter(r => r.eu).map(r => r.k.slice(3))); if (!s.op || s.op.y !== G.year) { const K = Object.keys(X.SEUS).filter(k => !usados.has(k) && !(X.SEUS[k].i > G.me.age) && !(k === 'rei' && G.royal)); let L = K.sort(() => Math.random() - 0.5); const ant = (B.meta && B.meta.bt && B.meta.bt.u) || []; L.sort((a, b) => ant.some(c => c.startsWith('f' + a)) - ant.some(c => c.startsWith('f' + b))); let m = B.rand(0, 11); if (m === G.me.birth.m - 1 || m === G.me.birth.m) m = (m + 5) % 12; s.op = { y: G.year, k: L.slice(0, 3), m }; } return s.op; };
BT.solta = (G, k) => { const s = st(G), o = BT.tres(G); if (!podeSoltar(G)) return ''; const E = elenco(G), q = chama(G, E, '*'); s.pl = { k, y: G.year, q: B.rand(3, 8), m: o.m }; s.uso = G.year; delete s.op; B.stat('hap', 1); if (G._deltas) delete G._deltas.hap; return local(tx(vez('so', X.SOLTA), { A: q.A, g: G.me.g })); };
// A TELA
const marca = t => esc(t).replace(/«/g, '<mark>').replace(/»/g, '</mark>');
const rosto = c => (String(c[4])[0] === '@' ? `<span class="bt-em">${String(c[4]).slice(1)}</span>` : B.avatar(B.G.npcs.find(p => p.id === c[4]) || { id: c[4], first: c[0], last: '', g: c[2], age: c[3], alive: true, rel: 'vizinho', bond: 70 }));
const passo = (c, i) => `<li class="bt-p" style="--i:${i}"><span class="bt-av" aria-hidden="true">${rosto(c)}</span><div><b>${esc(c[0])}</b> <small>${esc(c[1])}</small><p class="bt-b">${marca(c[5])}</p><p class="bt-m">${esc(c[6])}</p></div></li>`;
const corrente = (G, r) => {
  const f = r.eu ? `Você contou que ${r.f}` : `Você ${r.f}`, viz = B.sys.narrador && B.sys.narrador.q && B.sys.narrador.q() === 'viz'; let n = 1;
  return `<div class="bt"><ol class="bt-c"><li class="bt-p bt-0" style="--i:0"><span class="bt-av" aria-hidden="true">${B.avatar(G.me)}</span><div><b>${r.eu ? 'O que você soltou' : 'O que aconteceu'}</b> <small>${r.eu ? `${B.anos(Math.max(1, r.de))} antes` : r.y}</small><p class="bt-b">${esc(f)}.</p></div></li>${r.c.map(c => passo(c, n++)).join('')}`
    + `</ol><div class="bt-v" style="--i:${n++}"><b>${r.eu ? 'No que deu' : 'Como chegou em você'}</b><p>${esc(r.v)}</p>${r.r ? `<p class="bt-r">${esc(r.r)}</p>` : ''}</div>`
    + (r.e ? `<p class="bt-dep">${esc(cap(B.anos(r.e.n)))} depois</p><ol class="bt-c">${r.e.c.map(c => passo(c, n++)).join('')}</ol><div class="bt-v" style="--i:${n++}"><p>${esc(r.e.t)}</p></div>` : '') + (viz ? `<p class="bt-z">🪟 <b>A vizinha da janela:</b> ${esc(X.VIZ[r.i % X.VIZ.length])}</p>` : '') + '</div>';
};
const refaz = () => { const l = DOM && document.getElementById('log'); if (l) l._len = -1; if (UI().refresh) UI().refresh(); if (B.save) B.save(); };
const linha = r => { const G = B.G; for (let j = G.log.length - 1; j >= 0; j--) { const it = G.log[j].items.find(z => z.k === 'bt' && z.bt === r.i); if (it) return it; } return null; };
const FIM = ['', ' Você desmentiu.', ' Você confirmou.', ' Você mudou de assunto.'];
const fecha = r => { const it = linha(r); if (it && !it.bf) { it.bf = 1; it.t += FIM[r.z]; } };
BT.view = i => () => {
  const G = B.G, r = acha(i); if (!r) return { title: 'O que contaram de você', items: [{ empty: 'Essa história já foi esquecida. Foi a única.' }] }; const items = [];
  if (!G.dead && aberto(G, r)) {
    const vai = z => () => { decide(G, r, z); fecha(r); if (B.sfx) B.sfx(z === 1 ? 'bad' : 'good'); refaz(); desce(); };
    items.push({ icon: '🙅', t: 'Desmentir', s: 'Contar como foi de verdade', fn: vai(1) }, { icon: '😌', t: 'Confirmar', s: 'Foi isso mesmo, e daí?', fn: vai(2) });
    if (podeSoltar(G)) items.push({ icon: '🤫', t: 'Soltar um boato seu', s: 'Mudar de assunto e ver no que dá', go: true, fn: () => UI().push(BT.escolhe(r)) });
  } else if (!r.eu && !r.z && !r.e) items.push({ note: X.QUIETO });
  return { title: r.eu ? 'O boato que você soltou' : 'O que contaram de você', top: corrente(G, r), items };
};
const desce = () => { if (!DOM) return; const v = document.querySelector('#sheetBody .bt-r'); if (v && v.scrollIntoView) v.scrollIntoView({ block: 'center' }); };
BT.escolhe = r => () => {
  const G = B.G; if (!podeSoltar(G)) return { title: 'Soltar um boato', items: [{ empty: G.mt && G.mt.k === 'verdade' ? 'Aqui a mentira não sai da boca. A sua, muito menos.' : st(G).pl ? 'O último ainda está andando por aí. Dê uns anos para ele.' : 'A rua ainda está descansando do último.' }] };
  const o = BT.tres(G); return { title: 'Soltar um boato', items: [{ note: 'Conte uma coisa sobre você, em segredo, para a pessoa errada. Daqui a alguns anos ela volta.' }].concat(o.k.map(k => ({ icon: '🤫', t: 'Você ' + voce(G, X.SEUS[k].t.replace('{mes}', X.MES[o.m])), s: 'Contar em segredo', fn: () => { const t = BT.solta(G, k); if (r && aberto(G, r)) { r.z = 3; r.r = t; fecha(r); } if (B.sfx) B.sfx('pop'); refaz(); UI().back(); if (UI().toast) UI().toast(t, '🤫'); } }))) };
};
BT.lista = () => {
  const G = B.G, s = st(G), items = [], pode = podeSoltar(G);
  if (!G.dead) items.push({ icon: '🤫', t: 'Soltar um boato seu', s: s.pl ? 'O último ainda está andando por aí' : pode ? 'Conte para a pessoa errada e espere uns anos' : 'A rua ainda está descansando do último', dis: !pode, go: pode, fn: pode ? () => UI().push(BT.escolhe()) : null });
  if (s.l.length) { items.push({ h: 'O que já rodou por aí' }); for (const r of s.l.slice().reverse()) items.push({ icon: r.eu ? '🤫' : '👂', t: cap(voce(G, r.R.p)), s: `${r.eu ? 'Você soltou' : 'De verdade'}: ${r.f} · ${r.y}`, go: true, fn: () => { r.vi = 1; UI().push(BT.view(r.i)); } }); } else items.push({ empty: 'Ainda não contaram nada de você. Dê motivo, ou solte um boato.' });
  return { title: 'O que contaram de você', items };
};
BT.abre = i => { const r = B.G && acha(i); if (!r) return false; if (!r.vi) { r.vi = 1; refaz(); } UI().open(BT.view(i)); return true; };
// ==== a linha que se toca
const D = B.diario;
if (D && D.cls) { const c0 = D.cls; D.cls = (its, i) => { const it = its[i]; if (it.k !== 'bt') return c0(its, i); const r = B.G && B.G.bt && acha(it.bt); return r ? ' bt-l' + (r.vi ? ' bt-lv' : '') : ''; }; }
if (DOM) {
  const liga = () => {
    const log = document.getElementById('log'); if (!log || !log.addEventListener || log._bt) return; log._bt = 1;
    const toca = ev => { const b = ev.target && ev.target.closest && ev.target.closest('.bt-l'); if (!b || !B.G || (ev.type === 'keydown' && ev.key !== 'Enter' && ev.key !== ' ')) return; const y = b.closest('.yr'), bl = y && B.G.log[[].indexOf.call(log.children, y)], it = bl && bl.items.find(z => z.k === 'bt'); if (!it) return; ev.preventDefault(); if (B.sfx) B.sfx('tap'); BT.abre(it.bt); };
    log.addEventListener('click', toca); log.addEventListener('keydown', toca);
    const veste = () => log.querySelectorAll('.bt-l:not([role])').forEach(b => { b.setAttribute('role', 'button'); b.tabIndex = 0; b.setAttribute('aria-label', b.textContent + ' Toque para ver quem contou.'); });
    if (typeof MutationObserver !== 'undefined') new MutationObserver(veste).observe(log, { childList: true, subtree: true }); veste();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', liga); else liga();
}
B.addMenu('acts', { id: 'bt_rua', order: 47, min: 8, grupo: 'gente', cond: G => !G.prison && !B.away() && G.me.age >= 8, item: G => { const s = st(G), u = s.l[s.l.length - 1]; return { icon: '👂', t: 'O que contaram de você', s: u ? cap(voce(G, u.R.p)) : 'E o que você pode soltar por aí', go: true, busca: 'boato fofoca rua vizinhos mentira contar espalhar', fn: () => UI().push(BT.lista) }; } });
if (B.sys.descoberta && B.sys.descoberta.add) B.sys.descoberta.add({ id: 'bt', de: ['acts', 'bt_rua'], tela: /^(O que contaram de você|O boato que você soltou|Soltar um boato)$/, ja: G => !!(G.bt && (G.bt.uso != null || G.bt.l.some(r => r.vi))), ok: G => (G.me.age < 12 || G.prison ? 0 : G.me.age <= 16 || G.me.age >= 60 ? 3 : 2), t: [
  () => '🗣️ Você passou por um portão, e a conversa parou. Passou de volta, e parou de novo. Se é para falarem, podia ser alguma coisa boa.',
  () => '🗣️ A vizinha te contou, em segredo, um segredo que era seu. Estava errado, e bem melhor.',
  () => '🗣️ Um vizinho espalhou que já foi goleiro, e hoje deixam ele passar na frente na fila. Você nunca contou nada de você.'] });
if (B.css) B.css(`
.li.bt-l{margin:8px 0 6px;padding:10px 34px 10px 12px;min-height:48px;border:1.5px dashed light-dark(#d08a4e,#b77b48);border-radius:14px 14px 14px 4px;background:light-dark(#fdf0e2,#3a2a1e);cursor:pointer;-webkit-tap-highlight-color:transparent}
.li.bt-l::before{display:none}
.li.bt-l::after{content:'';position:absolute;right:15px;top:50%;width:8px;height:8px;border:solid var(--tx2);border-width:2.5px 2.5px 0 0;transform:translateY(-50%) rotate(45deg)}
.li.bt-l.bt-lv{border-style:solid;border-color:light-dark(#ecd3ba,#54402f)}
.li.bt-l:active{transform:scale(.985)}
.li.bt-l:focus-visible{outline:3px solid var(--tom);outline-offset:2px}
.bt{margin:4px 2px 12px}
.bt-c{list-style:none;margin:0;padding:0}
.bt-p{position:relative;display:flex;gap:10px;padding:0 0 14px;animation:bt-e .35s both;animation-delay:calc(var(--i)*.16s)}
.bt-p::before{content:'';position:absolute;left:22px;top:46px;bottom:-2px;border-left:2.5px dotted light-dark(#d08a4e,#b77b48)}
.bt-av{flex:none;width:46px;height:46px;border-radius:50%;overflow:hidden;background:var(--bg2);display:grid;place-items:center}
.bt-av svg{width:46px;height:46px;display:block}.bt-em{font-size:25px;line-height:1}
.bt-p>div{flex:1;min-width:0}
.bt-p b{font-size:15px}.bt-p small{color:var(--tx2);font-weight:700;font-size:13px}
.bt-b{margin:3px 0 0;padding:8px 11px;border-radius:4px 14px 14px 14px;background:var(--card);border:1px solid var(--line);font-size:15.5px;line-height:1.4;overflow-wrap:break-word}
.bt-0 .bt-b{background:var(--bg2);border-color:transparent}
.bt-b mark{background:light-dark(#ffe08a,#6b4e12);color:inherit;border-radius:4px;padding:0 3px;font-weight:700;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.bt-m{margin:4px 2px 0;color:var(--tx2);font-size:14px;line-height:1.35}
.bt-v{padding:11px 13px;border-radius:14px;background:light-dark(#fdf0e2,#3a2a1e);animation:bt-e .35s both;animation-delay:calc(var(--i)*.16s)}
.bt-v b{font-size:14px}.bt-v p{margin:3px 0 0;font-size:15.5px;line-height:1.42}
.bt-v .bt-r{margin-top:9px;padding-top:9px;border-top:1.5px dashed light-dark(#d08a4e,#b77b48);font-weight:700}
.bt-dep{margin:16px 0 10px;text-align:center;font-weight:800;font-size:14px;color:var(--tx2)}
.bt-z{margin:12px 4px 0;font-size:14.5px;line-height:1.4;color:var(--tx2)}
@keyframes bt-e{from{opacity:0;transform:translateY(8px)}}
#sheetBody:not(.anim) .bt-p,#sheetBody:not(.anim) .bt-v{animation:none}
@media(prefers-reduced-motion:reduce){.bt-p,.bt-v{animation:none}}
`);
})();
