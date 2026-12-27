/* BoboLife — O orelhão da esquina (or_), 2 de 3: a ligação que você recebe aos 9 a 14 anos e devolve depois dos 62. Textos em orelhao_txt.js (antes), tela em orelhao_tela.js (depois).
   A resposta é dada sem que o jogo saiba o futuro; na volta, OR.fato lê a vida que aconteceu e diz em que sentido ela era verdade.
   G.or = { ok: 1 a ligação aconteceu, y, a: ano e idade, t: telefone (X.NOME), cy: cidade, al, pr: alô e prova, op: perguntas oferecidas, q: [[pergunta, resposta, { i, n, g, s: pessoa ou bicho }]],
     ch: quem chamou { i, n, k, g, w: 1 você esperou }, tc, td: a despedida (td: com as suas palavras), l: linha do diário, f: 1 no meio da ligação, n, nu: recusas e ano da última,
     e: ecos [[ano, pergunta, escolha]], ln: ecos de uma linha, vl: onde está o telefone da volta, vp: volta no meio, v: { y, r: [0 o mesmo, 1 a verdade, 2 outra coisa], w }, x: a pergunta que cruzou a linha,
     o: { y, g, em }: quem morreu sem ligar de volta } */
'use strict';
(function () {
const B = window.B, S = B && B.sys, X = S && S.orelhaoTxt; if (!X || !B.addMenu || !B.ev) return;
const OR = S.orelhao = { X }, UI = () => B.ui, cap = s => (s ? s[0].toUpperCase() + s.slice(1) : s);
const DOM = typeof document !== 'undefined' && !!document.head, IDA = [9, 14], VOLTA = 62;
const seg = (f, r) => { try { const v = f(); return v == null ? r : v; } catch (e) { return r; } };
const mudo = OR.mudo = () => !!((S.ese && S.ese.mudo) || (S.modos && S.modos.vivendo));
OR.podeTela = () => !mudo() && !!OR.liga && seg(() => DOM && !!document.body && document.body.children.length > 0 && !!document.getElementById('app') && !!document.createElement('div').querySelector, false);
const hash = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); return (h ^ (h >>> 16)) >>> 0; };
const hv = OR.hv = (G, k) => hash(`${G.me.first}|${G.me.last || ''}|${G.birthYear}|or|${k}`), um = (G, k, L) => L[hv(G, k) % L.length];
const st = OR.st = (G = B.G) => (G && G.or && typeof G.or === 'object' ? G.or : null), dono = OR.dono = (G = B.G) => { const s = st(G); return s && s.ok ? s : null; }, casa = G => st(G) || (G.or = {});
const real = G => !!(S.royal && S.royal.active && S.royal.active(G)), livre = G => !G.dead && !G.prison && !B.away(), asilo = G => seg(() => S.comodo.lugar(G).t === 'asilo', false);
const tipo = G => (real(G) ? 'ouro' : G.country !== 'BR' ? 'cabine' : 'orelha');

// ===== GENTE
const SOMB = { Cachorro: ['o rabo batendo no portão', 'o rabo batendo no portão'], Gato: ['o ronrom dele, rente ao fone', 'o ronrom dela, rente ao fone'], Papagaio: ['ele dizendo “alô” sem parar', 'ela dizendo “alô” sem parar'] };
const quem = G => {
  for (const r of ['mae', 'pai', 'avo', 'padrasto']) {
    const p = G.npcs.find(p => p.rel === r && p.alive && !p.away && !B.outraCasa(p)); if (!p) continue; const f = p.g === 'f', n = r === 'mae' || r === 'pai' ? '' : ' ' + B.first(p);
    return { i: p.id, g: p.g, n: `${f ? 'a sua' : 'o seu'} ${B.relName(p).toLowerCase()}${n}`, k: r === 'mae' ? 'a mãe' : r === 'pai' ? 'o pai' : r === 'avo' ? (f ? 'a vó' : 'o vô') : (f ? 'a' : 'o') + n };
  } return null;
};
const bicho = G => G.npcs.filter(p => p.rel === 'pet' && p.alive && !p.robo && p.age >= 0).sort((a, b) => (b.bond || 0) - (a.bond || 0))[0], amigo = G => B.npcs(['melhoramigo', 'amigo']).filter(p => B.perto(p)).sort((a, b) => (b.rel === 'melhoramigo') - (a.rel === 'melhoramigo') || (b.bond || 0) - (a.bond || 0))[0];
const dado = (G, id) => { const p = id === 'pet' ? bicho(G) : id === 'amigo' ? amigo(G) : null; return p ? Object.assign({ i: p.id, n: B.first(p), g: p.g }, id === 'pet' ? { s: p.species } : {}) : 0; };

// ===== O TEXTO
const GEN = [/\{([^{}|]*)\|([^{}|]*)\}/g, /<([^<>|]*)\|([^<>|]*)>/g, /\[([^[\]|]*)\|([^[\]|]*)\]/g];
const T = OR.T = (t, G, s, q, V = {}) => {
  if (!t) return ''; const c = s.ch, d = (q && q[2]) || {}, oT = X.OBJ[s.t || 'orelha'];
  const W = { y: s.a, Y: s.y, M: c ? c.n : 'alguém', Q: c ? cap(c.n) : 'Alguém', K: c ? cap(c.k) : 'Alguém', B: d.n, A: d.n, O: cap(oT), o: oT, F: G.country === 'BR' ? 'Arroz, feijão' : 'Sopa, batata', n: Math.max(0, G.year - s.y), G: d.g === 'f' && G.me.g === 'f' ? 'amigas' : 'amigos', U: d.g === 'f' && G.me.g === 'f' ? 'Uma das duas vai ser testemunha da outra' : 'Um dos dois vai ser testemunha do outro', D: s.td || '' };
  t = t.replace(/%([A-Za-z$])/g, (m, k) => (V[k] != null ? V[k] : W[k] != null ? W[k] : m));
  t = [G.me.g, V.g || d.g, c && c.g].reduce((r, g, i) => r.replace(GEN[i], g === 'f' ? '$2' : '$1'), t);
  return t.replace(/São (?:um|1) anos/g, 'É um ano').replace(/\b1 anos\b/g, 'um ano').replace(/([Ff])az 0 anos/g, '$1az uns meses').replace(/([Ff])azia 0 anos/g, '$1azia uns meses').replace(/por 0 anos/g, 'por uns meses');
};
const per = OR.per = (G, s, q) => T(X.Q[q[0]].p, G, s, q), res = OR.res = (G, s, q) => T(X.Q[q[0]].a[q[1]].r, G, s, q);

// ===== O QUE ACONTECEU DE VERDADE
const trampo = G => { let j = ''; if (G.job) j = B.jobTitle(); if (!j || j === '—') j = seg(() => B.screens.lastProfession(G), ''); if (typeof j !== 'string' || !j || j === '—' || /^Aposentad|^Ex-/.test(j)) { const h = G.jobsHad || [], d = h.length && B.jobDef(h[h.length - 1]); j = d ? B.jt(d.name || d.ladder[0][0]) : typeof j === 'string' && /^Ex-/.test(j) ? j : ''; } return j; };
const nasc = (G, p) => (p.alive ? G.year - p.age : (p.deathYear || G.year) - (p.deathAge ?? p.age)), conta = ['nenhuma', 'uma', 'duas', 'três', 'quatro', 'cinco', 'seis'];
const fato = OR.fato = (G, s, q) => {
  const [id, ai, d] = q, p = d && d.i ? B.npc(d.i) : null, y = G.year, V = {}; let k = '*';
  if (id === 'fama') k = B.astro(G) || Math.max(G.fame || 0, ...(G.hist || []).map(h => h.fame || 0)) >= 45 ? 'sim' : s.ch ? 'nao' : '*';
  else if (id === 'par') {
    const L = r => G.npcs.filter(p => p.rel === r), v = L('conjuge').filter(p => !p.alive).sort((a, b) => (b.deathYear || 0) - (a.deathYear || 0))[0], x = L('excon').sort((a, b) => (b.married || 0) - (a.married || 0))[0], a = B.partner(), n = (G.flags && G.flags.marriages) || (a && a.rel === 'conjuge' || v || x ? 1 : 0), e = a || v || x;
    k = a ? 'sim' : v ? 'viu' : x ? 'sep' : 'nao'; V.v = conta[n] || n;
    if (e) { V.N = B.first(e); V.g = e.g; V.n = a ? Math.max(1, G.me.age - (e.married ?? e.met ?? G.me.age - 1)) : y - (e.deathYear || y); if (ai === 0 && s.y - nasc(G, e) < 1) k = 'cedo'; }
    if (ai === 2) k = !n ? 'nao' : n === 1 ? 'um' : '*'; if (ai === 2 && n === 1 && !e) k = 'sem';
  } else if (id === 'pet') { if (p && p.alive) V.k = p.age; else { k = 'foi'; V.d = (p && p.deathYear) || 'outro século'; V.s = SOMB[d.s] ? B.gp(d, ...SOMB[d.s]) : 'a criança dizendo o nome ' + B.gp(d, 'dele', 'dela') + ', baixinho'; } }
  else if (id === 'bem') k = G.prison ? 'preso' : G.me.hea < 40 || G.me.hap < 30 ? 'mal' : '*';
  else if (id === 'mae') Object.assign(V, OR.chamou(G, s)), k = V.key;
  else if (id === 'amigo') k = !p ? 'longe' : /^(conjuge|noivo|namorado)$/.test(p.rel) && p.alive ? 'par' : /^(ex|excon)$/.test(p.rel) ? 'ex' : !p.alive ? 'foi' : /amigo$/.test(p.rel) ? 'sim' : 'longe', V.d = p && p.deathYear;
  else if (id === 'trampo') { const j = trampo(G); if (j) { k = 'sim'; V.J = cap(j); } }
  else if (id === 'casa') { k = G.prison ? 'preso' : G.city === s.cy ? 'mesma' : '*'; V.C = G.city; }
  else if (id === 'rico') k = B.rico(G) ? 'sim' : '*';
  else { const e = (s.e || []).find(x => x[1] === id); if (e) { k = e[2] ? 'ob' : 'de'; V.e = e[0]; V.h = y - e[0]; } }
  return { k, V };
};
// quem chamou para o jantar: ainda está aí?
OR.chamou = (G, s) => { const p = s.ch && B.npc(s.ch.i); return p && p.alive ? { key: '*', k: p.age } : { key: 'foi', n: G.year - ((p && p.deathYear) || G.year), d: (p && p.deathYear) || 'outro ano' }; };
OR.leitura = (G, s, q) => { const f = fato(G, s, q), z = X.Q[q[0]].a[q[1]].z; return T(z[f.k] || z['*'], G, s, q, f.V); };
OR.verdade = (G, s, q) => { const f = fato(G, s, q), v = X.Q[q[0]].a[q[1]].v || X.Q[q[0]].v; return (v[f.k] || v['*']).map(t => T(t, G, s, q, f.V)); };
OR.outra = (G, s, q) => { const o = X.Q[q[0]].o, j = trampo(G); return o.map((t, i) => (i === 4 ? t : T(t, G, s, q, { W: j ? `Você abriu com cuidado. Está escrito “${j}”, com letra de criança e a data daquele ano.` : 'Você abriu com cuidado. Está escrito “astronauta de cachorro”, com letra de criança.' }))); };

// ===== A IDA
const podeIda = G => livre(G) && G.me.age >= IDA[0] && G.me.age <= IDA[1] && !dono(G);
const oferta = G => {
  const rica = /^(rica|milionaria)$/.test(G.cls) || real(G), fora = { fama: (G.fame || 0) >= 45 || real(G), rico: rica, trampo: real(G), pet: !bicho(G), amigo: !amigo(G), casa: real(G) };
  const L = X.ORDEM.filter(id => !fora[id]).sort((a, b) => hv(G, a) - hv(G, b)), F = ['nao'].concat(quem(G) ? ['mae'] : []); return F.concat(L.slice(0, 6 - F.length)).sort((a, b) => hv(G, a + '2') - hv(G, b + '2'));
};
OR.comeca = G => { const s = casa(G); if (s.f || s.ok) return s; Object.assign(s, { f: 1, y: G.year, a: G.me.age, t: tipo(G), cy: G.city, pr: B.freshPick('or_pr', X.PROVA.map((x, i) => i)), op: oferta(G), q: [] }); const c = quem(G); if (c) s.ch = c; return s; };
OR.pergunta = (G, id) => { const s = st(G), tem = (k, i) => s.q.some(q => q[0] === k && q[1] === i), nao = i => (id === 'nao' && i === 4 && tem('compra', 0)) || (id === 'compra' && !i && tem('nao', 4)); // as três fichas só vêm de um lugar
  const q = [id, B.freshPick('or_' + id, X.Q[id].a.map((x, i) => i).filter(i => !nao(i))), dado(G, id)]; s.q.push(q); return q; };
OR.prevista = (G, id) => [id, 0, dado(G, id)];
const linha = (t, h, c = '') => { const G = B.G; B.log(t, c); const b = G.log[G.log.length - 1], i = b && b.items[b.items.length - 1]; if (i && i.t === t && h) i.h = h; return t; };
OR.fimIda = (G, dizer) => {
  const s = st(G); delete s.f; delete s.op; s.ok = 1; s.l = T(um(G, 'dia', X.DIA), G, s); B.stat('hap', 4); B.memory(`Atendeu ${T('%o', G, s)}`, '📞'); if (!dizer) linha(s.l, 'A ligação', 'good'); return s.l;
};
// sem tela (robô, "E se?", ano que virou no meio): a conversa acontece do mesmo jeito
const completa = (G, dizer) => { const s = OR.comeca(G); if (s.al == null) s.al = hv(G, 'al') % 3; for (const id of s.op.filter(id => !s.q.some(q => q[0] === id))) if (s.q.length < 3) OR.pergunta(G, id); if (s.ch && s.ch.w == null) s.ch.w = hv(G, 'w') % 2; if (s.tc == null) s.tc = hv(G, 'tc') % 3; return OR.fimIda(G, dizer); };
// a tela só abre depois que a janela do evento fechou, e a promessa segura a fila: o próximo popup do ano espera o fone voltar para o gancho
const espera = OR.espera = (G, f, y = G.year) => new Promise(ok => { const vai = () => setTimeout(() => { if (B.G !== G || G.dead || G.year !== y) return ok(); if (UI().ocupada && UI().ocupada()) return vai(); let T = null; try { T = f(); } catch (e) { console.error(e); } if (T) T.fim = ok; else ok(); }, 120); vai(); });
OR.atende = G => { if (OR.podeTela()) { OR.comeca(G); return espera(G, () => OR.telaIda(G)); } return { t: completa(G, 1), c: 'good' }; };
const convidada = G => hv(G, 'vem') % 3 === 0 && !(G.de && Array.isArray(G.de.l) && G.de.l.includes('or'));
B.ev({ id: 'or_toca', min: IDA[0], max: IDA[1], p: 2.2, once: false, icon: '📞', dx: 'A ligação', title: G => (st(G) && st(G).n ? 'Tocou de novo' : 'Está tocando'), cond: G => { const s = st(G); return podeIda(G) && convidada(G) && !(s && (s.f || s.n > 1 || s.nu === G.year)); },
  text: G => { const s = st(G); return s && s.n ? X.TOCA2 : um(G, 'toca', X.TOCA[tipo(G)]); },
  choices: [{ t: 'Atender', cls: 'primary', fx: G => OR.atende(G) }, { t: 'Deixar tocar', fx: G => { const s = casa(G); s.n = (s.n || 0) + 1; s.nu = G.year; return X.DEIXA[s.n > 1 ? 1 : 0]; } }] });

// ===== NO MEIO DA VIDA: o conselho aparece na hora em que servia (no máximo dois ecos)
const cenaDe = q => X.Q[q[0]].a[q[1]].c, ecos = s => (s.e || []).length + (s.ln || []).length, alvo = (G, id) => (id === 'nao' ? 21 + hv(G, 'alvo') % 17 : 30 + hv(G, 'alvo2') % 17);
const pend = G => { const s = dono(G); if (!s || s.v || ecos(s) > 1 || !livre(G) || real(G) || (s.e || []).some(e => G.year - e[0] < 5)) return null; return s.q.find(q => cenaDe(q) && !(s.e || []).some(e => e[1] === q[0]) && G.me.age >= alvo(G, q[0]) && (!cenaDe(q).$ || G.money >= B.price(cenaDe(q).$) * 3)) || null; };
const LEMBRA = ['Você tinha %y anos quando uma voz disse: %R', 'Veio inteira, de repente, uma voz de telefone: %R', 'Aos %y anos, com um fone na mão, você ouviu: %R'];
B.ev({ id: 'or_eco', min: 21, max: 56, p: 1, once: false, icon: '📞', dx: (G, c) => X.Q[c.id].a[c.a].c.t, title: (G, c) => X.Q[c.id].a[c.a].c.t, cond: G => !!pend(G),
  setup: G => { const q = pend(G); return q ? { id: q[0], a: q[1], ic: cenaDe(q).i, v: B.price(cenaDe(q).$ || 0) } : null; },
  text: (G, c) => { const s = st(G), r = /“[^”]+”/.exec(X.Q[c.id].a[c.a].r); return T(X.Q[c.id].a[c.a].c.q + ' ' + LEMBRA[(c.a + hv(G, 'le')) % 3], G, s, null, { $: B.fmt(c.v), R: r ? r[0] : '' }); },
  choices: [0, 1].map(i => ({ t: (G, c) => X.Q[c.id].a[c.a].c.o[i][0], fx: (G, c) => { const s = st(G), o = X.Q[c.id].a[c.a].c.o[i]; (s.e = s.e || []).push([G.year, c.id, i]); if (o[3]) B.pay(c.v * o[3]); B.stat('hap', o[2]); if (c.id === 'nao' && c.a === 1 && !i) B.stat('look', -3); return { t: T(o[1], G, s), c: o[2] > 2 ? 'good' : '' }; } })) });
const LIN = {
  fama0: G => (G.fame || 0) >= 45, fama2: G => (G.fame || 0) >= 45, rico0: G => B.rico(G) && G.me.age >= 25,
  par0: G => casou(G, 0, 1), par1: G => casou(G, 1, 4), par3: G => casou(G, 1, 6), pet0: (G, d) => { const p = B.npc(d.i); return p && !p.alive && G.year - p.deathYear <= 1 && { g: p.g }; },
  amigo1: (G, d) => { const p = B.npc(d.i); return p && p.alive && /amigo$/.test(p.rel) && G.me.age >= 24 + hv(G, 'li') % 20 && { g: p.g }; }
};
const casou = (G, a, b) => { const p = B.spouse(), n = p && p.married != null ? G.me.age - p.married : -1; return n >= a && n <= b && { N: B.first(p), g: p.g }; };
B.on('year', G => {
  const s = st(G); if (!s || G.dead) return;
  if (s.f && !s.ok) { completa(G, 1); linha(T(X.RESTO, G, s), 'A ligação'); B.log(s.l, 'good'); } delete s.vp;
  if (s.o && G.year >= s.o.em && G.me.age >= 7 && livre(G)) { linha(X.HERDA.l.replace('%O', s.o.g === 'f' ? 'a sua mãe' : 'o seu pai').replace('%Y', s.o.y), 'Ninguém falou nada'); delete s.o; } // uma vez na vida: não disputa lugar com o enchimento do ano
  if (s.n > 1 && !s.ok && !s.nn && G.me.age === 24 + hv(G, 'nn') % 14 && G.country === 'BR' && livre(G)) B.cor({ k: 'or_n', p: 3, fn: () => { s.nn = 1; return X.NUNCA; } });
  if (!s.ok || s.v || ecos(s) > 1 || !livre(G) || G.year - s.y < 2 || G.year <= Math.max(0, ...(s.e || []).map(e => e[0]), ...(s.ln || []).map(l => l[0])) + 3) return;
  for (const q of s.q) { const k = q[0] + q[1], f = LIN[k]; if (!f || (s.ln || []).some(l => l[1] === k)) continue; const V = seg(() => f(G, q[2]), null); if (!V) continue; (s.ln = s.ln || []).push([G.year, k]); linha(T(X.LINHA[k], G, s, q, V === true ? {} : V), 'Um telefone antigo'); break; }
}, 88);

// ===== A VOLTA
const lugarV = G => { const s = st(G); if (G.prison) return 'corredor'; if (real(G)) return 'ouro'; if (asilo(G)) return 'repouso'; if (G.country !== 'BR') return 'cabine'; const m = G.city === s.cy && s.t === 'orelha'; if (!s.vl || !X.VOLTA[s.vl] || (!m && /mesmo|livro/.test(s.vl)) || /corredor|ouro|repouso|cabine/.test(s.vl)) s.vl = um(G, 'vl', m ? ['mesmo', 'livro', 'museu', 'farmacia', 'mesmo'] : ['museu', 'farmacia']); return s.vl; };
OR.lugarV = lugarV; OR.arteV = G => X.VOLTA[lugarV(G)][1];
OR.abertura = G => { const s = st(G), q = s.q.find(q => (q[0] === 'nao' && q[1] === 4) || (q[0] === 'compra' && !q[1])), l = lugarV(G), vh = l === 'farmacia' && G.evDone && G.evDone.vh_orelhao != null, ld = !vh && G.ln && Array.isArray(G.ln.f) && G.ln.f.includes('orelhao'); return X.VOLTA[l][0] + (vh ? X.VH : ld ? X.LENDA : '') + ' ' + X.BOLSO[!q ? 0 : q[0] === 'nao' ? 3 : (s.e || []).some(e => e[1] === 'compra' && !e[2]) ? 1 : 2]; };
const podeVolta = OR.podeVolta = G => { const s = dono(G); return !!s && !s.v && G.me.age >= VOLTA && !B.away() && !G.dead; };
const cruza = (G, s) => {
  const i = s.v.r.indexOf(2); if (i < 0) return; const q = s.q[i], o = OR.outra(G, s, q), nova = T(X.TOCOU, G, s) + o[2]; s.x = [q[0], i, G.year];
  for (const b of G.log) if (b.year === s.y || b.year === s.y + 1) for (const it of b.items) if (it.t === s.l) it.t = nova; s.l = nova;
};
OR.fimVolta = (G, r, w, dizer) => {
  const s = st(G), V = { y: G.year, a: G.me.age, r, w, z: s.q.map(q => OR.leitura(G, s, q)) }; delete s.vp; s.v = V; cruza(G, s); B.stat('hap', 10); B.memory(`Ligou para a criança que atendeu o telefone em ${s.y}`, '☎️');
  const t = T(um(G, 'fim', X.FIM), G, s) + (s.x ? ' ' + T(X.CRUZOU, G, s) : ''); if (!dizer) linha(t, `A ligação de ${s.y}`, 'good big'); return t;
};
OR.disca = G => { if (OR.podeTela()) return espera(G, () => OR.telaVolta(G)); const s = st(G); return { t: OR.fimVolta(G, s.q.map((q, i) => hv(G, 'r' + i) % 3), hv(G, 'vw') % 2, 1), c: 'good big' }; };
B.ev({ id: 'or_volta', min: VOLTA, max: 104, p: 1.2, once: false, prison: true, icon: '☎️', dx: G => `A ligação de ${st(G).y}`, title: G => (G.prison ? X.NOME.parede : 'Três fichas'), cond: G => { const s = st(G); return podeVolta(G) && !(s.vn > 1) && !(s.vu != null && G.year - s.vu < 5); },
  text: G => (st(G).vn ? X.DENOVO : OR.abertura(G)), choices: [{ t: 'Discar', cls: 'primary', fx: G => OR.disca(G) }, { t: 'Ainda não', fx: G => { const s = st(G); s.vn = (s.vn || 0) + 1; s.vu = G.year; return T(s.vn > 1 ? X.AINDA2 : X.AINDA, G, s); } }] });
// o que apareceu na casa quando a linha cruzou (comodo.js pergunta)
OR.naCasa = (G, ate) => { const s = dono(G); if (!s || !s.x || s.x[2] > ate) return []; const q = s.q[s.x[1]], o = OR.outra(G, s, q), k = /^or/.test(o[4]) ? 'orv' : o[4]; return [{ id: 'or', k, tk: 'orv', dado: { t: o[5] }, o: { k: o[4], n: o[4] === 'ort' ? G.me.first : undefined }, w: 91, t: o[3], y: s.y }]; };

// ===== QUEM MORREU SEM LIGAR DE VOLTA
const herdeiro = G => G.npcs.filter(p => p.alive && !p.away && p.age >= 8 && /^(filho|conjuge|neto|irmao|melhoramigo|sobrinho|amigo)$/.test(p.rel)).sort((a, b) => ['filho', 'conjuge', 'neto', 'irmao', 'sobrinho', 'melhoramigo', 'amigo'].indexOf(a.rel) - ['filho', 'conjuge', 'neto', 'irmao', 'sobrinho', 'melhoramigo', 'amigo'].indexOf(b.rel) || (b.bond || 0) - (a.bond || 0))[0];
const deveu = G => { const s = dono(G); return !!s && !s.v && !!herdeiro(G); };
if (B.PORTAS) B.PORTAS.push({ id: 'or', order: 25, icon: '☎️', cond: deveu, t: X.HERDA.t, s: G => X.HERDA.s.replace('%H', B.first(herdeiro(G))), fn: G => { const p = herdeiro(G), n = B.first(p); UI().modal({ icon: '☎️', title: X.HERDA.t, text: X.HERDA.q.replace('%H', `${n}, ${B.gp(p, 'seu', 'sua')} ${B.relName(p).toLowerCase()},`).replace(/%H/g, n) + ' ' + X.HERDA.f.replace('%Y', st(G).y) }); } });
B.on('newLife', (G, legado, old) => { const s = old && old.or; if (!legado || !s || !s.ok || s.v) return; G.or = { o: { y: s.y, g: old.me.g, em: G.year + 1 + hv(G, 'h') % 3 } }; }, 83);

// ===== O MENU
const nomeT = G => { const s = st(G); return X.NOME[G.prison ? 'parede' : s && s.ok && podeVolta(G) ? OR.arteV(G) === 'parede' ? 'orelha' : OR.arteV(G) : s && s.t ? s.t : tipo(G)]; };
const mudoF = G => (B.limit('or_mudo', 1) ? { t: B.freshPick('or_mudo', G.country === 'BR' && !real(G) ? X.MUDO : X.MUDO.filter(t => !/padaria/.test(t))), icon: '📞', nolog: 1 } : { t: 'Continua mudo. Telefone não gosta de insistência.', icon: '📞', nolog: 1 });
OR.vMenu = () => {
  const G = B.G, s = st(G), it = [], arte = OR.arte ? OR.arte(...(s && s.ok && (podeVolta(G) || s.v) ? [lugarV(G), { v: 1 }] : [s && s.t ? s.t : tipo(G)])) : ''; if (arte) it.push({ html: `<div class="or-mn">${arte}</div>` });
  if (!s || !s.ok) { const no = !(s && s.f); it.push({ note: no ? tipo(G) === 'ouro' ? 'O mordomo limpa esse telefone toda manhã. Ninguém nunca viu para quê.' : 'Ninguém da rua lembra de ter ouvido esse telefone tocar.' : 'O fone está pendurado, balançando. A voz continua lá.' }, { icon: '📞', t: no ? 'Tirar do gancho' : 'Pegar o fone', s: no ? 'Só para ver se dá linha' : 'A voz continua na linha', go: true, hot: !no, fn: () => { if (OR.podeTela()) { OR.comeca(G); OR.telaIda(G); } else UI().act(() => OR.atende(G)); } }); return { title: nomeT(G), items: it }; }
  if (podeVolta(G)) it.push({ note: B.esc(OR.abertura(G)) }, { icon: '☎️', t: `Discar ${s.y}`, s: 'O número é o ano', go: true, hot: true, fn: () => { if (OR.podeTela()) OR.telaVolta(G); else UI().act(() => OR.disca(G)); } });
  else if (s.v) { it.push({ note: `Você já ligou de volta, em ${s.v.y}. A conta veio.` }); if (OR.conta) it.push({ html: OR.conta(G) }); return { title: nomeT(G), items: it }; }
  else it.push({ note: 'Está mudo desde aquele dia.' }, { icon: '📞', t: 'Tirar do gancho', s: 'Vai que', fn: () => UI().act(() => mudoF(G)) });
  it.push({ h: `O que a voz disse em ${s.y}` }, ...s.q.map(q => ({ html: `<div class="or-lb"><b>${B.esc(per(G, s, q))}</b><p>${B.esc(res(G, s, q))}</p></div>` })));
  return { title: nomeT(G), items: it };
};
B.addMenu('acts', { id: 'or_menu', order: 46, min: IDA[0], prison: true, grupo: 'gente', busca: 'orelhao telefone ficha cabine ligacao voz futuro passado crianca discar', cond: G => { if (B.away()) return false; const s = st(G); return s && s.ok ? !G.prison || podeVolta(G) : podeIda(G); },
  item: G => { const s = st(G), v = podeVolta(G); return { icon: v || (s && s.v) ? '☎️' : '📞', t: nomeT(G), s: s && s.f ? 'O fone está pendurado, balançando' : !s || !s.ok ? (tipo(G) === 'ouro' ? 'Ninguém tira do gancho' : 'Dizem que não funciona') : v ? 'Você tem três fichas' : s.v ? `A conta da ligação de ${s.y}` : `Mudo desde ${s.y}`, go: true, hot: !!(s && s.f), fn: () => UI().push(OR.vMenu) }; } });
if (S.descoberta && S.descoberta.add) S.descoberta.add({ id: 'or', de: ['acts', 'or_menu'], tela: /^(O orelhão da esquina|A cabine da esquina|O telefone dourado)$/, ja: G => !!(G.or && (G.or.ok || G.or.n)), ok: G => (podeIda(G) && !convidada(G) ? 2 : 0),
  t: [G => (tipo(G) === 'orelha' ? '📞 Um menino da rua jurou que o orelhão da esquina tocou ontem. Ninguém acreditou. Hoje ele foi pela outra calçada.' : ''), G => (tipo(G) === 'orelha' ? '📞 O orelhão da esquina ganhou um bilhete: “não funciona”. Embaixo, com outra letra: “depende”.' : ''), G => (tipo(G) === 'cabine' ? '📞 A cabine da esquina ganhou um bilhete: “não funciona”. Embaixo, com outra letra: “depende”.' : '')] });
OR._ = { completa, pend, oferta, trampo, lugarV, convidada, herdeiro };
})();
