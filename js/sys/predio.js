/* BoboLife — o prédio (prefixo ap_). CARREGAR DEPOIS de bairro.js, zap.js, exterior*.js, predio_txt.js e predio_arte.js, e ANTES de ese.js.

   Endereço, fichas de texto e o jeito de ocupar a vaga de um popup avulso são os da rua (bairro.js): nenhuma cena daqui aumenta a conta do
   ano, e elas entram primeiro no lugar das do vizinho genérico (hm_nb_*, home.js), que é um dos moradores (m.nb), logo em cima de você.
   A guerra pode ter começado com você: criança (s.cr) ou no dia da sua mudança (g.mu). A explicação chega muitos anos depois.

   G.ap = { p: [prédios, até 3], c: {cena: ano}, uc: ano da última cena, nc: quantas, ul: ano da última linha, cr: { k, y, i } o que você fez criança,
            sd: { k, y0, cx caixa em mil, ap aprovação, n mandatos, u: [casos], ac }, lei: { v, F, y, k }, rp: { y0, y1, g: [[nome, gênero, nasceu, mania, npc]], gd, v } }
   prédio = { k endereço, n nome, nv nome novo, co, sd, y0, y1, ys, inf, f número do andar de cima, sx final do número de cada lado, e sua janela, x a de quem
              ninguém viu, m: [moradores], po: { p, y, t ano do totem }, si quem está na prancheta (-1 você), sy, el: { q quebrou em, nv trocado em },
              g: guerra { k, a, b, e capítulo, y, y0, cr, mu }, ob: { y, n }, rg: [{ k, v, y, ate, tx }], as última assembleia, no: [recusadas] }
   morador = { i janela, p: [nome, gênero, nasceu], t mania, s segredo, sk 1 você sabe, y chegou, st 1 vazio, a quanto gosta de você, hs: [[ano, código, nome]], fx protegido } */
'use strict';
(function () {
const B = window.B;
if (!B || !B.on || !B.sys || !B.sys.bairro || !B.sys.bairro.int || !B.sys.predioTxt || !B.sys.predioArte) return;
const AP = B.sys.predio = {}, X = B.sys.predioTxt, RP = B.sys.predioArte, BZ = B.sys.bairro, HM = B.sys.home, { pes, morre, lutoAgora, faz, MORNO } = BZ.int, T0 = BZ.T, chave = BZ._t.chave;
const UI = () => B.ui, esc = s => B.esc(s), CH = p => B.chance(p), hap = d => B.stat('hap', d), MS = Object.keys(X.M);
const fresco = (k, L) => (B.fresco ? B.fresco(k, L) : B.pick(L)), um = (k, L) => L[fresco(k, L.map((_, i) => i))];
const T = (s, v) => T0(s, v);
const st = AP.st = (G = B.G) => { if (!G.ap || typeof G.ap !== 'object') G.ap = {}; const s = G.ap; if (!Array.isArray(s.p)) s.p = []; if (!s.c) s.c = {}; return s; };
const casaPropria = G => ['casa', 'aluguel'].includes(HM.where(G));

// QUEM É QUEM (as fichas de texto)
const num = (p, i) => String((p.f - (i >> 1)) * 100 + p.sx[i % 2]);
const nome = p => (p.nv != null ? X.NOME[p.nv] : X.NOME[p.n])[0];
const nomesDe = co => X.NOME.map((_, i) => i).filter(i => (co === 'BR' ? X.NOME[i][2] !== 2 : X.NOME[i][2])); // o Conde de Salamanca não mora em Hamburgo
const predioN = s => ({ n: s, g: 'm', art: 1 });
const vivos = p => p.m.filter(m => !m.st && m.p);
const naJanela = (p, i) => p.m.find(m => m.i === i);
const poe = (G, p, v, L, m, y) => { if (!m || !m.p) return v; v[L] = pes(G, p, m.p, y); v['p' + L] = 'do ' + num(p, m.i); v['m' + L] = X.M[m.t].w; v['ap' + L] = num(p, m.i); return v; };
const TOTEM = { n: 'totem da portaria', g: 'm', art: 1 };
const V = (G, p, o = {}, y = G.year) => {
  const v = { N: predioN(nome(p)), N0: nome(p), U: { n: 'você', g: G.me.g }, F: G.me.last || G.me.first, n: 0, apE: num(p, p.e), apX: num(p, p.x) };
  v.P = p.po.t ? TOTEM : p.po.p ? pes(G, p, p.po.p, y) : { n: 'portaria', g: 'f', art: 1 };
  const s = p.si >= 0 ? p.m[p.si] : null; v.S = s && s.p && !s.st ? pes(G, p, s.p, y) : { n: p.si === -1 ? 'administração' : 'subsíndica', g: 'f', art: 1 };
  if (p.g) { v.G = { n: X.G[p.g.k].n, g: 'f', art: 1 }; v.n = y - p.g.y0; }
  for (const k in o) { if (/^[A-Z]$/.test(k) && typeof o[k] === 'number') poe(G, p, v, k, p.m[o[k]], y); else v[k] = o[k]; } return v;
};
const lados = (G, p, o, y) => (p.g ? V(G, p, Object.assign({ A: p.g.a, B: p.g.b }, o), y) : V(G, p, o, y));
const grana = v => Math.max(1, Math.round(B.price(v) / 10)) * 10, mil = x => (x < 0 ? 'menos ' : '') + B.fmt(Math.round(B.price(Math.abs(x) * 1000) / 100) * 100);

// NASCE UM PRÉDIO
const nomes = p => new Set(p.m.map(m => m.p && m.p[0]).concat(p.m.flatMap(m => (m.hs || []).map(h => h[2])), p.po && p.po.p ? p.po.p[0] : [], p.pn || []));
const batiza = (p, g) => { const u = nomes(p); let n = ''; for (let i = 0; i < 14; i++) { n = B.freshName(g, p.co); if (!u.has(n)) break; } return n; };
const mania = p => { const L = MS.filter(t => !p.m.some(m => m.t === t && !m.st)); return fresco('ap_ma', L.length ? L : MS); };
const gente = (p, i, y, t) => { t = t || mania(p); const g = CH(0.5) ? 'f' : 'm', I = X.M[t].id; return { i, t, p: [batiza(p, g), g, y - B.rand(I[0], I[1])], y, a: 0, hs: [] }; };
const segredo = p => { const L = X.SEG.map((_, i) => i).filter(i => !p.m.some(m => m.s === i)); return L.length ? fresco('ap_sg', L) : undefined; };
const KIND = { fofoca: 'fof', barulho: 'mus', prest: 'fur', sindico: 'reg' }, DEKIND = { fof: 'fofoca', mus: 'barulho', reg: 'sindico', fur: 'prest' };
const nova = (G, k) => {
  const s = st(G), y = G.year, h = G.hm, meu = casaPropria(G) && G.me.age >= 18 && h && h.apt ? h.apt : B.rand(2, 12) * 100 + B.rand(1, 4), F = Math.floor(meu / 100), u = meu % 100;
  const lin = Math.min(4, Math.max(B.rand(1, 3), 5 - F)), col = u % 2 ? 0 : 1, ns = nomesDe(G.country).filter(i => !s.p.some(p => p.n === i || p.nv === i));
  const p = { k, n: fresco('ap_no', ns), co: G.country, sd: B.rand(1, 9999), y0: y, ys: y, f: F + lin, sx: col ? [u - 1, u] : [u, u + 1], e: lin * 2 + col, m: [], rg: [], no: [], el: {}, cor: B.rand(0, 5), as: y - B.rand(1, 3), sy: y - B.rand(0, 1) };
  if (G.me.age <= 11 && !s.p.some(q => q.inf)) { p.inf = 1; if (G.me.age <= 5) p.y0 = G.birthYear; }
  const cima = p.e - 2, livres = B.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(i => i !== p.e && i !== cima)); p.x = livres.pop();
  // o andar de cima e o de baixo de alguém têm sempre gente: sem isso não há guerra do cano
  [cima].concat(livres.slice(0, 5)).forEach(i => { p.m.push(gente(p, i, y - B.rand(1, 9))); }); const pg = CH(0.75) ? 'm' : 'f'; p.po = { p: [batiza(p, pg), pg, y - B.rand(34, 52)], y: y - B.rand(4, 14) };
  B.shuffle(p.m.slice()).slice(0, 2).forEach(m => { m.s = segredo(p); }); p.si = p.m.findIndex(m => m.t === 'reg'); if (p.si < 0) p.si = B.rand(0, p.m.length - 1);
  vizinho(G, p); novaGuerra(G, p, y); if (p.g && !p.inf && G.me.age >= 18 && CH(0.55)) p.g.mu = 1; return p;
};
// quem mora em cima de você é o vizinho que o home.js já conhece
const vizinho = (G, p) => {
  const n = G.hm && G.hm.nb, i = p.m.findIndex(m => m.nb), aqui = casaPropria(G) && G.me.age >= 18; if (!aqui) { if (i >= 0) delete p.m[i].nb; return; }
  let m = i >= 0 ? p.m[i] : naJanela(p, p.e - 2); if (!m) return;
  if (i < 0) { m.nb = 1; if (n && !m.st && m.p && p.y0 < G.year) { Object.assign(n, { first: m.p[0], g: m.p[1], age: Math.max(18, G.year - m.p[2]), kind: DEKIND[m.t] || n.kind, since: Math.max(m.y, p.y0) }); } }
  if (!n) { if (!m.st) { m.st = 1; m.y = G.year; } return; }
  if (!m.p || m.p[0] !== n.first) { if (m.p && p.y0 < G.year) reg(m, G.year, 'sa', m.p[0]); m.t = KIND[n.kind] || 'fof'; m.y = G.year; m.a = 0; delete m.s; delete m.sk; }
  m.p = [n.first, n.g, G.year - n.age]; m.st = 0; if (n.kind === 'sindico' && p.si !== -1) p.si = p.m.indexOf(m);
};
const reg = (m, y, c, o) => { m.hs.push(o ? [y, c, o] : [y, c]); if (m.hs.length > 4) m.hs.shift(); };

// a guerra
const pares = (p, k) => { const L = p.m.map((m, j) => [m, j]).filter(x => !x[0].st && x[0].p && !x[0].nb), o = []; for (const [a, i] of L) for (const [b, j] of L) { if (i === j) continue; const cima = b.i === a.i + 2, lado = a.i >> 1 === b.i >> 1; if (k === 'cano' || k === 'gude' ? cima : k === 'tapete' ? lado : k === 'cao' ? a.t !== 'gat' : true) o.push([i, j]); } return o; };
const novaGuerra = (G, p, y, k) => { const L = Object.keys(X.G).filter(q => q !== p.gk && pares(p, q).length); if (!k) { if (!L.length) return; const N = L.filter(q => !st(G).p.some(x => x.gk === q)); k = fresco('ap_gu', N.length ? N : L); } const O = pares(p, k); if (!O.length) return; const [a, b] = B.pick(O); p.g = { k, a, b, e: 1, y, y0: y }; p.gk = k; [a, b].forEach(j => reg(p.m[j], y, 'gi', p.m[j === a ? b : a].p[0])); return p.g; };
const gn = k => 'A ' + X.G[k].n;
const fimGuerra = (p, y) => { const g = p.g; if (!g) return; [g.a, g.b].forEach(j => { const o = p.m[j === g.a ? g.b : g.a]; if (o.p) reg(p.m[j], y, 'gf', o.p[0]); delete p.m[j].fx; }); p.gs = g.k; p.g = null; p.gf = y; };

// O TEMPO PASSA NO PRÉDIO
const passa = (G, p, y) => {
  const ev = [], diz = (c, o, w = 3, t) => { ev.push({ c, w, t: T(t || um('ap_e' + c, X.E[c]), V(G, p, o, y)) }); }, meu = st(G).sd && p.si === -1, aqui = atual1(G) === p;
  p.m.forEach((m, j) => {
    if (m.nb) return; const id = m.p ? y - m.p[2] : 0;
    if (m.st) { if (y - m.y >= 1 && CH(0.6)) { const o = m.p; Object.assign(m, gente(p, m.i, y), { hs: m.hs, st: 0 }); if (CH(0.35)) m.s = segredo(p); else delete m.s; delete m.sk; if (o) reg(m, y, 'mu'); const h = p.g && (p.g.a === j || p.g.b === j); if (h) ev.push({ c: 'he' + p.g.k, w: 5, h: gn(p.g.k), t: T(um('ap_he', X.E.he), V(G, p, { A: j }, y)) }); else diz('mu', { A: j }); } return; }
    if (m.fx && id < 97) return;
    if (morre(id)) { diz('mo', { A: j, i: id }, 4); reg(m, y, 'mo', m.p[0]); m.st = 1; m.y = y; delete m.fx; if (p.si === j) p.si = -2; }
    else if (!m.fx && y - m.y > 3 && CH(0.028)) { diz('sa', { A: j }); reg(m, y, 'sa', m.p[0]); m.st = 1; m.y = y; if (p.si === j) p.si = -2; }
  });
  // a prancheta troca de mão a cada dois anos, às vezes
  if (!meu && (p.si === -2 || (y - p.sy >= 2 && CH(0.2)))) { const L = p.m.map((m, j) => j).filter(j => !p.m[j].st && p.m[j].p && j !== p.si); if (L.length) { p.si = B.pick(L); p.sy = y; reg(p.m[p.si], y, 'si', p.m[p.si].p[0]); diz('si', {}, 2); } }
  // a portaria: quem passou dos 66 se aposenta (a cena da despedida tem dois anos para acontecer)
  const pi = p.po.p ? y - p.po.p[2] : 0; if (!p.po.t && pi >= 66 && !p.po.ap) p.po.ap = y; if (!p.po.t && p.po.ap && (y - p.po.ap >= 3 || !aqui)) { porteiro(p, y); diz('po', {}, 2); }
  // quem saiu já não tem idade para voltar: um dia o totem pifa e contratam gente
  if (p.po.t && y - p.po.t > 9 && y - p.po.v[2] >= 70 && CH(0.2)) { porteiro(p, y); p.rg = p.rg.filter(r => r.k !== 'totem'); diz('po', {}, 2); }
  const el = p.el; if (el.q) { if (y > el.q && CH(0.75)) { const m = B.rand(3, 11); delete el.q; diz('ev', { m }, 2, um('ap_ev', X.EL.v)); } } else if (!(el.nv && y - el.nv < 12) && CH(0.2)) { el.q = y; const F = p.f - (p.e >> 1); diz('eq', { escada: F <= 3 ? `Você mora no ${F}º e mesmo assim comentou com todo mundo.` : `Você mora no ${F}º. As suas pernas mandaram lembranças.` }, 3, um('ap_eq', X.EL.q)); }
  if (p.ob && y - p.ob.y >= p.ob.n) { p.ob = null; p.nova = y; p.cor = (p.cor + 1 + p.sd % 4) % 6; diz('fi', {}, 3); }
  p.rg = p.rg.filter(r => !(r.ate && y > r.ate && ['fachada', 'elev'].includes(r.k)));
  // a guerra anda
  const g = p.g; if (g) { const a = p.m[g.a], b = p.m[g.b]; if (!a.st && !b.st && g.e < 5 && y - g.y >= 2 && CH(0.4)) { g.y = y; g.e++; ev.push({ c: 'g' + g.k + g.e, w: 5, h: gn(g.k), t: T(X.G[g.k].s[g.e - 1], lados(G, p, {}, y)) }); } else if (!g.cr && y - g.y0 > 24 && CH(0.1)) fimGuerra(p, y); }
  else if (y - (p.gf || p.y0) >= 3 && CH(0.25) && novaGuerra(G, p, y)) ev.push({ c: 'g' + p.g.k + 1, w: 5, h: gn(p.g.k), t: T(X.G[p.g.k].s[0], lados(G, p, {}, y)) });
  // assembleia sem você (criança, ou ninguém te chamou)
  if (y - p.as >= 5 && !meu && (!aqui || G.me.age < 18 || CH(0.25))) { p.as = y; const c = pauta(G, p); if (CH(0.6)) { aprova(G, p, c, y); const a = rotulo(p.rg[p.rg.length - 1]), q = X.PAUTA[c.k], sx = q ? q.s : X.REGRA[c.r].s; ev.push({ c: 'as', w: c.k === 'nome' ? 6 : 3, t: T(c.k === 'nome' ? B.freshPick('pr_nome', ['Passou na assembleia: o prédio, que era {N1}, agora se chama {N0}.', 'O prédio mudou de nome: saiu {N1}, entrou {N0}. O carteiro soube por último e foi quem mais sentiu.', 'Trocaram a placa da portaria. Era {N1}, virou {N0}, e sobraram duas letras.', 'A assembleia rebatizou o prédio: {N1} agora é {N0}. A conta da placa nova veio no condomínio.']) : `Passou na assembleia {dN}: ${a ? a.charAt(0).toLowerCase() + a.slice(1) : 'a portaria de volta'}. ` + sx, V(G, p, Object.assign(vPauta(G, p, c), { N1: c.n0 }), y)) }); } }
  return ev;
};
const porteiro = (p, y) => { const g = CH(0.7) ? 'm' : 'f'; if (p.po && p.po.p) p.pn = (p.pn || []).concat(p.po.p[0]).slice(-3); p.po = { p: [batiza(p, g), g, y - B.rand(28, 46)], y }; };
const ate = (G, p) => { let r = []; for (let y = (p.ys || G.year) + 1; y <= G.year; y++) r = r.concat(passa(G, p, y)); p.ys = G.year; return r; };
const nm = L => L.filter(e => e.w > 5).slice(-1).map(e => B.log(e.t));

// entrar, sair, voltar
const ehPredio = G => (G.me.age < 18 ? HM.paisPredio(G) : HM.predio(G));
let onde = null; const atual1 = G => (onde && onde.G === G ? onde.p : null);
const entra = G => {
  const s = st(G); if (!G.me || G.dead) return null; const k = chave(G), ok = k && ehPredio(G) && !(G.me.age > 17 && !G.rent && emRep(G)); let p = ok ? s.p.find(x => x.k === k) : null;
  for (const q of s.p) if (q !== p && q.y1 == null) { q.y1 = G.year; q.m.forEach(m => delete m.nb); }
  onde = { G, p: null }; if (!ok) return null;
  if (!p) { p = nova(G, k); s.p.push(p); while (s.p.length > 3) { const j = s.p.findIndex(x => !x.inf && x !== p); s.p.splice(j < 0 ? 0 : j, 1); } }
  else if (p.y1 != null) { nm(ate(G, p)); if (G.year - p.y1 >= 3) p.vo = G.year - p.y1; delete p.y1; }
  onde.p = p; if (G.hm && G.hm.key === 'p' && G.me.age >= 18) G.hm.apt = +num(p, p.e); return p;
};
const atual = AP.atual = () => { const G = B.G; return G && G.me ? entra(G) : null; };
const mora = (G, p) => p && p.y1 == null && atual1(G) === p;
const infancia = s => s.p.find(p => p.inf);

// A ASSEMBLEIA (o que passou vale por anos)
const TERR = ['horta', 'piscina'];
const pauta = (G, p) => {
  const y = G.year, tem = k => p.rg.some(r => r.k === k), L = [], volta = p.po.t && y - p.po.t >= 2 && p.po.v && y - p.po.v[2] < 70;
  if (!p.ob && !(p.nova && y - p.nova < 20)) L.push('fachada'); if (!(p.el.nv && y - p.el.nv < 18)) L.push('elev'); if (!p.po.t) L.push('totem'); else if (volta) L.push('volta');
  if (p.nv == null) L.push('nome'); for (const k of ['vagas', 'acad', 'camera'].concat(tem('horta') || tem('piscina') ? [] : TERR)) if (!tem(k)) L.push(k);
  const M = L.filter(k => !p.no.includes(k)), R = X.REGRA.map((_, i) => i).filter(i => !p.rg.some(r => r.k === 'regra' && r.v === i) && !p.no.includes('r' + i)); let k = volta && CH(0.6) ? 'volta' : fresco('ap_pa', (M.length ? M : L).concat(R.length ? ['regra', 'regra2'] : [])); if (k === 'regra2') k = 'regra';
  const c = { k }; if (k === 'regra') c.r = fresco('ap_rr', R); if (k === 'nome') c.nn = B.pick(nomesDe(p.co || 'BR').filter(i => i !== p.n)); return c;
};
const vPauta = (G, p, c) => { const o = {}; if (c.nn != null) { o.N2 = X.NOME[c.nn][0]; o.M = predioN(o.N2); } if (/^(elev|piscina|horta)$/.test(c.k)) o.O = c.o ?? c.u; if (p.po.v || p.po.p) o.V = pes(G, p, p.po.v || p.po.p); return o; };
const dados = c => X.PAUTA[c.k], nmPauta = c => (c.k === 'regra' ? 'Uma regra nova' : dados(c).nm);
const aprova = (G, p, c, y = G.year) => {
  c.n0 = nome(p); const d = dados(c), r = { k: c.k, y };
  if (c.k === 'regra') r.v = c.r; if (d && d.tx) { r.tx = d.tx; r.ate = y + d.yr; }
  if (c.k === 'fachada') p.ob = { y, n: B.rand(3, 5) }; if (c.k === 'elev') { p.el = { nv: y }; } if (c.k === 'totem') { p.po.v = p.po.p; p.po.t = y; p.rg = p.rg.filter(x => x.k !== 'volta'); }
  if (c.k === 'volta') { if (p.po.v) p.po = { p: p.po.v, y: p.po.y }; p.rg = p.rg.filter(x => x.k !== 'totem'); return; }
  if (c.k === 'nome') { p.nv = c.nn; return; } p.rg.push(r); while (p.rg.length > 7) { const i = p.rg.findIndex(x => x.k !== 'lei'); p.rg.splice(i, 1); }
};
const rotulo = r => (!r ? '' : r.k === 'regra' ? X.REGRA[r.v].a : r.k === 'lei' ? X.LEI[r.v].a : X.PAUTA[r.k] ? X.PAUTA[r.k].a : '');
const taxa = (G, p) => { if (!casaPropria(G) || G.me.age < 18) return; let t = 0; for (const r of p.rg) if (r.tx && r.y < G.year && r.ate >= G.year) t += r.tx; if (t) B.money(-grana(t)); };
// conta os votos: lado 1 a favor, 0 contra, null ausente; ganho = a pessoa em dúvida foi com você
const conta = (G, p, c, lado, ganho) => { let f = c.vs.filter(x => x === 1).length, k = c.vs.filter(x => x === 0).length; if (lado != null) lado ? f++ : k++; const d = ganho == null ? CH(0.5) : ganho ? lado === 1 : lado === 0; d ? f++ : k++; const ok = f === k ? CH(0.6) : f > k; return { f, k, ok, emp: f === k }; };
const fecha = (G, p, c, lado, ganho, antes) => {
  const r = conta(G, p, c, lado, ganho), o = Object.assign(vPauta(G, p, c), { A: c.u, f: r.f, c: r.k }), v = V(G, p, o); p.as = G.year; let t = r.emp ? X.VOTO.e[0] : B.pick(X.VOTO[r.ok ? 's' : 'n']); const d = dados(c);
  t += c.k === 'regra' ? (r.ok ? X.REGRA[c.r].s : B.pick(X.REG_N)) : r.ok ? d.s : d.n;
  if (r.ok) { aprova(G, p, c); if (d && d.tx && casaPropria(G)) t += ` Taxa extra de ${B.fmt(grana(d.tx))} por ano, até ${G.year + d.yr}.`; } else { p.no.push(c.k === 'regra' ? 'r' + c.r : c.k); if (p.no.length > 6) p.no.shift(); if (c.k === 'elev' && !p.el.q) p.el.q = G.year; }
  const venceu = lado != null && r.ok === (lado === 1); if (lado != null) hap(venceu ? 4 : -1); return { t: T((antes ? antes + ' ' : '') + t, v), icon: venceu ? '🙌' : '🗳️', c: venceu ? 'good' : '', dx: T('Assembleia: ' + (c.k === 'regra' ? X.REGRA[c.r].a : nmPauta(c)).replace(/^./, x => x.toLowerCase()), v) };
};
const salao = (G, p, c) => { const L = c.vs.map((v, j) => ({ m: p.m[j], v, j })).filter(o => o.v != null && o.m && o.m.p).map(o => ({ p: npc(p, o.m.i, o.m.p, G.year), v: o.v })); return `<div class="ap-s">${RP.salao(L.concat([{ p: G.me, v: 2 }]))}</div>`; };
const html = (G, p, c, t) => `${salao(G, p, c)}<p>${esc(t)}</p>`;
const palavra = (G, p, c) => {
  const t = T('O microfone chiou. {A}, {mA}, ainda não se decidiu, e é o voto que falta. De que lado você está?', V(G, p, { A: c.u })), passo = lado => ({ nolog: 1, next: falar(G, p, c, lado) });
  return { nolog: 1, next: { icon: '', title: T(nmPauta(c), V(G, p, vPauta(G, p, c))), text: t, html: html(G, p, c, t), choices: [{ t: 'A favor', cls: 'primary', fx: () => passo(1) }, { t: 'Contra', fx: () => passo(0) }] } };
};
const falar = (G, p, c, lado) => {
  const m = p.m[c.u], f = X.M[m.t].f, L = B.shuffle([f].concat(B.shuffle(Object.keys(X.ARG).filter(k => k !== f)).slice(0, 2))), v = V(G, p, { A: c.u }), t = T(`Todo mundo olhou para você. O que faz {A}, {mA}, levantar a mão?`, v);
  return { icon: '', title: T(nmPauta(c), V(G, p, vPauta(G, p, c))), text: t, html: html(G, p, c, t), choices: L.map((k, i) => ({ t: T(X.ARG[k].b, v), cls: i ? undefined : 'primary', fx: () => { const ok = k === f ? CH(0.93) : CH(0.18); if (ok) m.a = Math.min(9, (m.a || 0) + 1); return fecha(G, p, c, lado, ok, X.ARG[k][ok ? 's' : 'n']); } })) };
};

// CENAS: uma a cada cinco anos, quatro por vida, no máximo, sempre no lugar de um popup avulso
const C = AP.C = [], POR = {};
const cena = d => {
  C.push(d); const tx = (z, G, c) => (typeof z === 'function' ? z(G, c) : z), val = (G, c, p) => (d.v ? d.v(G, c, p) : p ? V(G, p, c) : c);
  POR[d.id] = B.ev({ id: d.id, p: 0, min: d.min, max: d.max, once: false, bz: 1, ap: 1, dx: d.dx, icon: d.icon, title: (G, c) => { const p = entra(G); return d.fora || p ? T(tx(d.title, G, c), val(G, c, p)) : 'O prédio'; }, text: (G, c) => { const p = entra(G), E = B.sys.exterior; if (!(d.fora || p)) return 'O prédio seguiu a vida.'; const t = T(tx(d.text, G, c), val(G, c, p)); return d.fora && E && E.livre ? E.livre(t) : t; }, cond: G => serve(G, d),
    setup: G => { const s = st(G), p = entra(G); if (!p && !d.fora) return null; const c = d.mk(G, p, s); if (!c) return null; s.c[d.id] = G.year; s.uc = G.year; if (!d.pri) s.nc = (s.nc || 0) + 1; return c; },
    choices: d.ch.map(x => ({ t: (G, c) => { const p = entra(G); return T(tx(x[0], G, c), val(G, c, p)); }, cls: x[2] && x[2].pr ? 'primary' : undefined, cond: x[2] && x[2].se, fx: (G, c) => { const p = entra(G); if (!p && !d.fora) return 'Você já não mora mais lá. O prédio decidiu sem você.'; const v = val(G, c, p), z = x[1](G, c, p, st(G)); if (!z) return null; const o = typeof z === 'string' ? { t: z } : z; return o.t ? Object.assign({}, o, { t: T(o.t, v) }) : o; } })) });
};
const serve = (G, d) => { const s = st(G), a = G.me.age; if (a < d.min || a > d.max || (s.c[d.id] && !(d.rep && G.year - s.c[d.id] >= d.rep))) return false; const p = atual1(G); if (!p && !d.fora) return false; try { return !!d.ok(G, p, s); } catch (e) { console.error('predio', d.id, e); return false; } };
const solto = x => x.choices && !x.chain && !x.bz && !x.vhCena && (x.p ?? 0.05) < 0.3 && !/_[2-9]$/.test(x.id);
const ROL = ['fim', 'assembleia', 'elevador', 'bilhete', 'segredo', 'portaria'].map(k => 'ap_' + k); // cada vida mostra duas ou três destas
const doAno = (G, nb) => {
  if (!G || G.dead || G.prison || B.away() || G.me.age < 6) return null; const s = st(G), q = CF && CF.cota && CF.cota('predio', ROL, B.rand(2, 3)), L = C.filter(d => serve(G, d) && (!q || !ROL.includes(d.id) || q.includes(d.id) || (d.id === 'ap_assembleia' && sou(G, atual1(G), s)))); if (!L.length) return null;
  const pr = L.filter(d => d.pri).sort((a, b) => b.pri - a.pri)[0]; if (pr) return pr; const lst = G.year - (s.uc ?? -99);
  if (G.me.age < 18 || lutoAgora(G) || lst < (nb ? 3 : 5) || (s.nc || 0) >= 4 || (!nb && !CH(0.35))) return null;
  const N = L.filter(d => !d.pri), as = N.find(d => d.id === 'ap_assembleia'); if (!N.length) return null; const id = as && CH(0.3) ? as.id : fresco('ap_cn', N.map(q => q.id)); return N.find(d => d.id === id);
};
const CF = B.frescor;
if (CF && CF.sorteia) {
  const s0 = CF.sorteia;
  CF.sorteia = function () {
    const r = s0.apply(this, arguments);
    try {
      const G = B.G; if (!G || !G.ap || r.some(x => x.bz)) return r; let i = r.findIndex(x => /^hm_nb_/.test(x.id) && solto(x)); const nb = i >= 0 && !!atual1(G), d = doAno(G, nb); if (!d) return r;
      if (!nb) { i = r.findIndex(x => solto(x) && MORNO.test(x.id)); if (i < 0 && d.pri) i = r.findIndex(solto); } if (i < 0) return r;
      const n = r.slice(); n.splice(i, 1); return [POR[d.id]].concat(n);
    } catch (er) { console.error('predio cena', er); return r; }
  };
}
const gosta = (p, j, d) => { const m = p && p.m[j]; if (m) m.a = Math.max(0, Math.min(9, (m.a || 0) + d)); };
const alguem = (p, f) => { const L = p.m.map((m, j) => j).filter(j => !p.m[j].st && p.m[j].p && (!f || f(p.m[j], j))); return L.length ? B.pick(L) : null; };
const adulto = G => G.me.age >= 18;

// 1. criança, sem ninguém olhando
cena({ id: 'ap_crianca', min: 6, max: 11, pri: 9, icon: '🤫', title: 'Ninguém olhando', dx: 'Uma tarde no prédio', ok: (G, p, s) => p.inf && G.me.age !== ((B.frescor && B.frescor.fio && B.frescor.fio('rua')) || 8) && !s.cr && CH(G.me.age > 9 ? 0.5 : 0.18) && !G.npcs.some(x => !x.alive && x.deathYear === G.year),
  mk: (G, p) => { const L = Object.keys(X.G).filter(k => pares(p, k).length && !(p.g && p.g.k === k)), k = []; while (k.length < 3 && L.length) { const x = fresco('ap_cr', L); k.push(x); L.splice(L.indexOf(x), 1); } if (k.length < 3) return null; const o = {}; k.forEach(q => { o[q] = B.pick(pares(p, q)); }); return { k, o, tx: fresco('ap_in', [0, 1, 2]) }; },
  text: (G, c) => X.INFANCIA[c.tx],
  ch: [0, 1, 2].map(j => [(G, c) => { const p = entra(G), [a, b] = c.o[c.k[j]]; return p ? T(X.G[c.k[j]].c.b, V(G, p, { A: a, B: b })) : ''; }, (G, c, p, s) => {
    const k = c.k[j], [a, b] = c.o[k], y = G.year; if (p.g) fimGuerra(p, y); p.g = { k, a, b, e: 1, y, y0: y, cr: 1 }; p.gk = k; s.cr = { k, y, i: G.me.age };
    // as duas pessoas ficam no prédio até a verdade aparecer
    [a, b].forEach(q => { const m = p.m[q]; m.fx = 1; m.st = 0; if (y - m.p[2] > 50) m.p[2] = y - B.rand(32, 48); reg(m, y, 'gi', p.m[q === a ? b : a].p[0]); }); hap(4); return { t: T(X.G[k].c.r, V(G, p, { A: a, B: b })), icon: X.G[k].ic, c: 'good' };
  }]).concat([[() => X.BOTOES.b, (G, c, p, s) => { s.cr = { k: '', y: G.year, i: G.me.age }; hap(3); return { t: X.BOTOES.r, icon: '🛗' }; }]]) });

// 2. a verdade, muitos anos depois
const preDesc = (G, s) => { const c = s.cr, p = infancia(s); return c && c.k && !c.f && p && p.g && p.g.cr && G.year - c.y >= 14 && G.me.age >= 20 ? p : null; };
const vDesc = (G, c) => { const s = st(G), p = infancia(s); if (!p) return { n: c.n || 0, A: { n: 'Alguém', g: 'm' }, B: { n: 'alguém', g: 'm' }, P: { n: 'portaria', g: 'f', art: 1 }, N: { n: 'prédio', g: 'm', art: 1 }, U: { g: G.me.g }, lig: '' }; const a = V(G, p, { A: c.a, B: c.b, n: c.n }); a.lig = mora(G, p) ? 'te parou no hall' : T('x te ligou {dN}', a).slice(2); a.P = c.P || a.P; return a; };
cena({ id: 'ap_desc', min: 20, max: 105, pri: 8, fora: 1, icon: '☎️', dx: (G, c) => 'A ' + X.G[c.k].n, title: (G, c) => { const p = infancia(st(G)); return p ? nome(p) : 'O prédio'; }, ok: (G, _, s) => { const p = preDesc(G, s), n = p ? G.year - s.cr.y : 0; return !!p && CH(n < 22 ? 0.09 : n < 36 ? 0.2 : 0.5); },
  mk: (G, _, s) => { const p = preDesc(G, s); if (!p) return null; if (!mora(G, p)) ate(G, p); if (!p.g || !p.m[p.g.a].p || !p.m[p.g.b].p) return null; const v = V(G, p); return { k: p.g.k, a: p.g.a, b: p.g.b, n: G.year - s.cr.y, P: v.P }; },
  v: vDesc, text: (G, c) => X.G[c.k].c.t,
  ch: [0, 1, 2].map(j => [(G, c) => X.G[c.k].c.e[j][0], (G, c, _, s) => { const e = X.G[c.k].c.e[j], p = infancia(s), v = vDesc(G, c); if (s.cr) { s.cr.f = G.year; s.cr.j = j; } if (p && p.g && p.g.cr) fimGuerra(p, G.year); if (p) p.m.forEach(m => delete m.fx); if (e[2]) B.memory(T(e[2], v), e[3]); hap(5); return { t: e[1], icon: X.G[c.k].ic, c: 'good' }; }]) });

// 3. a guerra de gente grande acaba
cena({ id: 'ap_fim', min: 18, max: 105, pri: 5, rep: 12, icon: '🏳️', dx: 'O fim da guerra', title: (G, c) => 'A ' + X.G[c.k].n, ok: (G, p) => p.g && !p.g.cr && p.g.e >= 3 && G.year - p.y0 >= 6 && G.year - p.g.y0 >= 8 && !p.m[p.g.a].st && !p.m[p.g.b].st && CH(0.3),
  mk: (G, p) => ({ k: p.g.k, A: p.g.a, B: p.g.b, n: G.year - p.g.y0, mi: p.g.mu && G.year - p.y0 === G.year - p.g.y0 ? 1 : 0, j: fresco('ap_f' + p.g.k, [0, 1]), q: B.rand(0, 1), G: { n: X.G[p.g.k].n, g: 'f', art: 1 } }),
  text: (G, c) => X.FIM.t[c.q] + (c.mi ? X.G[c.k].mu : X.G[c.k].f[c.j]),
  ch: [0, 1, 2].map(j => [(G, c) => X.FIM[c.mi ? 'm' : 'e'][j][0], (G, c, p) => { fimGuerra(p, G.year); hap(4); if (c.mi && !j) { gosta(p, c.A, 2); gosta(p, c.B, 2); } const r = X.FIM[c.mi ? 'm' : 'e'][j][1]; return { t: Array.isArray(r) ? B.freshPick('ap_fim', r) : r, icon: X.G[c.k].ic, c: 'good' }; }]) });

// 4. a assembleia
cena({ id: 'ap_assembleia', min: 18, max: 95, rep: 4, icon: '', dx: 'Assembleia', title: (G, c) => nmPauta(c), ok: (G, p) => G.year - p.as >= 3 && p.si !== -1 && vivos(p).length >= 4 && !faz(G, 'a_assembleia_condominio', 2) && !faz(G, 'hm_nb_reuniao', 2),
  mk: (G, p) => { const c = pauta(G, p), L = B.shuffle(p.m.map((m, j) => j).filter(j => !p.m[j].st && p.m[j].p)); c.u = L.find(j => j !== p.si) ?? L[0]; c.vs = p.m.map(() => null); c.vs[c.u] = -1; const q = L.filter(j => j !== c.u), h = CH(0.5) ? 1 : 0; q.forEach((j, i) => { c.vs[j] = i % 2 ? 1 - h : h; }); if (/^(elev|piscina|horta)$/.test(c.k)) c.o = q[0]; const pr = c.o ?? (/^(camera|regra)$/.test(c.k) ? p.si : -1); if (c.vs[pr] === 0) { const t = q.find(j => c.vs[j] === 1); if (t != null) c.vs[t] = 0; c.vs[pr] = 1; } c.i = fresco('ap_ini', X.INI.map((_, i) => i)); return c; },
  text: (G, c) => X.INI[c.i] + ' ' + (c.k === 'regra' ? `{S} propõe ${X.REGRA[c.r].t}.` : dados(c).t),
  v: (G, c, p) => (p ? V(G, p, Object.assign(vPauta(G, p, c), { A: c.u })) : c),
  ch: [['Votar a favor', (G, c, p) => fecha(G, p, c, 1), { pr: 1 }], ['Votar contra', (G, c, p) => fecha(G, p, c, 0)], ['Pedir a palavra', (G, c, p) => palavra(G, p, c)],
    [G => `Se esconder atrás da samambaia`, (G, c, p, s) => { if (!s.sd && G.me.age >= 21 && CH(0.4)) { p.as = G.year; return assume(G, p, T(X.ESC.el, V(G, p))); } return fecha(G, p, c, null, null, um('ap_es', X.ESC.ok)); }]] });

// 5. elevador, bilhete, segredo
cena({ id: 'ap_elevador', min: 18, max: 95, rep: 14, icon: '🛗', title: 'Entre dois andares', dx: 'Preso no elevador', ok: (G, p) => !(p.el.nv && G.year - p.el.nv < 8), mk: (G, p) => { const L = [1, 2].concat(p.g && !p.m[p.g.a].st && !p.m[p.g.b].st ? [0] : []), j = fresco('ap_el', L); return j ? { j, A: alguem(p) } : { j, A: p.g.a, B: p.g.b, G: { n: X.G[p.g.k].n, g: 'f', art: 1 } }; },
  text: (G, c) => X.ELEV[c.j].t, ch: [0, 1, 2].map(k => [(G, c) => X.ELEV[c.j].e[k][0], (G, c, p) => { const e = X.ELEV[c.j].e[k]; p.el.q = p.el.q || G.year; hap(e[2]); if (!c.j && k === 1) { gosta(p, c.A, 1); gosta(p, c.B, 1); } return { t: e[1], icon: '🛗', c: 'good' }; }]) });
cena({ id: 'ap_bilhete', min: 18, max: 95, rep: 12, icon: '📝', title: 'Um bilhete no espelho', dx: 'O bilhete do elevador', ok: (G, p) => vivos(p).length > 2, mk: (G, p) => { const j = fresco('ap_bi', X.BIL.map((_, i) => i)); return { j, A: alguem(p, m => (j === 1 ? m.t === 'gat' : j === 2 ? m.t === 'mus' : 1)) ?? alguem(p) }; },
  text: (G, c) => X.BIL[c.j].t, ch: [0, 1, 2].map(k => [(G, c) => X.BIL[c.j].e[k][0], (G, c) => { const e = X.BIL[c.j].e[k]; hap(e[2]); return { t: e[1], icon: '📝', c: 'good' }; }]) });
cena({ id: 'ap_segredo', min: 18, max: 95, rep: 9, icon: '🗝️', title: 'Você não devia ter visto', dx: 'O segredo do prédio', ok: (G, p) => G.year - p.y0 >= 2 && p.m.some(m => m.s != null && !m.sk && !m.st), mk: (G, p) => { const A = alguem(p, m => m.s != null && !m.sk); return A == null ? null : { A, s: p.m[A].s }; },
  text: (G, c) => X.SEG[c.s].t, ch: [[() => X.SEG_C.g, (G, c, p) => { p.m[c.A].sk = 1; gosta(p, c.A, 3); hap(4); if (B.karma) B.karma(2); return { t: X.SEG[c.s].g, icon: '🤐', c: 'good' }; }, { pr: 1 }], [() => X.SEG_C.p, (G, c, p) => { p.m[c.A].sk = 1; hap(3); return p.po.t ? '{P} pediu para você repetir, mais perto da câmera.' : um('ap_sp', X.SEG_C.pr); }], [() => X.SEG_C.r, (G, c, p) => { p.m[c.A].sk = 1; gosta(p, c.A, -4); hap(-2); if (B.karma) B.karma(-3); return um('ap_sr', X.SEG_C.rr); }]] });

// 6. a portaria se aposenta
cena({ id: 'ap_portaria', min: 10, max: 105, pri: 6, icon: '🧢', title: 'O último turno', dx: 'A despedida da portaria', ok: (G, p) => p.po.ap && !p.po.t && G.year - p.y0 >= 4 && G.year - p.po.ap <= 2, mk: (G, p) => ({ P: V(G, p).P, A: alguem(p, m => m.a >= 1) ?? alguem(p), n: G.year - p.po.y, w: p.inf ? 'cri' : fresco('ap_eu', ['noi', 'jo']) }),
  text: () => X.APO.t, ch: [0, 1, 2].map(j => [() => X.APO.e[j][0], (G, c, p) => { porteiro(p, G.year); if (j === 1) p.xs = 1; hap(5); return { t: j < 2 ? X.APO.e[j][1] : X.APO.eu[c.w], icon: '🧢', c: 'good' }; }]) });

// 7. você na prancheta
const posse = (G, p, intro, de) => {
  const s = st(G), sd = s.sd, L = X.LEI.map((_, i) => i).filter(i => !p.rg.some(r => r.k === 'lei' && r.v === i)), op = []; while (op.length < 3) { const x = fresco('ap_le', L); op.push(x); L.splice(L.indexOf(x), 1); }
  const v = V(G, p, { cx: mil(sd.cx), A: alguem(p) }), t = T((intro ? intro + ' ' : '') + (de ? X.POSSE2 : um('ap_ps', X.POSSE)), v);
  return { nolog: 1, next: { icon: '📋', title: B.g('O síndico é você', 'A síndica é você'), text: t, dx: 'O seu primeiro ato', choices: op.map((k, i) => ({ t: X.LEI[k].b, cls: i ? undefined : 'primary', fx: () => {
    p.rg = p.rg.filter(r => !(r.k === 'lei' && r.eu)); p.rg.push({ k: 'lei', v: k, y: G.year, eu: 1 }); s.lei = { v: k, F: G.me.last || G.me.first, y: G.year, k: p.k, N: nome(p), o: p.po.p && !p.po.t ? p.po.p[0] : '' }; hap(4);
    if (!de) B.memory(T(B.g('Virou síndico {dN}', 'Virou síndica {dN}'), v), '📋'); return { t: T(`Você ${de ? 'continua com' : 'assumiu'} a prancheta {dN} e ${de ? 'reescreveu' : 'baixou'} a Lei {F}: ${X.LEI[k].a.charAt(0).toLowerCase() + X.LEI[k].a.slice(1)}. ${X.LEI[k].r}`, v), icon: '📋', c: 'good', dx: '' };
  } })) } };
};
const assume = (G, p, intro) => { const s = st(G); s.sd = { k: p.k, y0: G.year, cx: B.rand(-2, 9), ap: 55, n: 1, u: [] }; p.si = -1; p.sy = G.year; B.setFlag('a_sindico', G.year); return posse(G, p, intro); };
const larga = (G, p, j) => { const s = st(G); delete s.sd; p.si = j != null && p.m[j] && !p.m[j].st ? j : alguem(p) ?? -2; p.sy = G.year; };
const sou = (G, p, s) => !!(s.sd && p && p.si === -1 && s.sd.k === p.k);
cena({ id: 'ap_caso', min: 21, max: 95, pri: 7, rep: 1, icon: '📋', title: (G, c) => { const p = entra(G); return p ? T(X.CASO[c.j].nm, V(G, p, c)) : 'O prédio'; }, dx: 'Problema de prancheta', ok: (G, p, s) => sou(G, p, s) && G.year - s.sd.y0 === 1 && s.sd.cy !== G.year,
  mk: (G, p, s) => { const L = X.CASO.map((_, i) => i).filter(i => !s.sd.u.includes(i)), j = fresco('ap_ca', L.length ? L : X.CASO.map((_, i) => i)); s.sd.u.push(j); s.sd.cy = G.year; const A = alguem(p, m => (X.CASO[j].k === 'festa' ? m.t === 'mus' || m.t === 'coz' : !m.nb)) ?? alguem(p); return { j, A, B: alguem(p, (m, q) => q !== A) ?? A }; },
  text: (G, c) => X.CASO[c.j].t, ch: [0, 1, 2].map(k => [(G, c) => X.CASO[c.j].e[k][0], (G, c, p, s) => { const e = X.CASO[c.j].e[k], sd = s.sd; if (sd) { sd.cx += e[2]; sd.ap = B.clamp(sd.ap + e[3]); } if (e[4] && B.karma) B.karma(e[4]); hap(e[3] > 0 ? 3 : 1); return { t: e[1], icon: X.CASO[c.j].ic }; }]) });
cena({ id: 'ap_contas', min: 21, max: 97, pri: 8, rep: 1, icon: '📊', title: 'Prestação de contas', dx: 'Prestação de contas', ok: (G, p, s) => sou(G, p, s) && G.year - s.sd.y0 >= 2,
  mk: (G, p, s) => { const sd = s.sd, A = alguem(p), B0 = alguem(p, (m, j) => j !== A) ?? A; return { cx: mil(sd.cx), ap: sd.ap, A, B: B0, F: (s.lei && s.lei.F) || G.me.last, hum: X.CONTAS.hum[sd.cx < -2 && sd.ap < 45 ? 0 : sd.ap < 45 ? 1 : sd.ap < 65 ? 2 : 3], b: sd.cx < 0 || sd.ap < 50 ? 1 : 0 }; },
  text: () => X.CONTAS.t,
  ch: [[() => X.CONTAS.re, (G, c, p, s) => { const sd = s.sd; if (!sd) return X.CONTAS.saiR; p.as = G.year; if (CH(B.clamp(sd.ap + 5, 15, 92) / 100)) { sd.n++; sd.y0 = G.year; sd.ap = Math.max(45, sd.ap - 8); hap(4); return posse(G, p, T(sd.n >= 3 ? X.CONTAS.vit : X.CONTAS.reOk, V(G, p, c)), 1); } hap(-3); larga(G, p, c.A); return X.CONTAS.reNo; }, { pr: 1 }],
    [() => X.CONTAS.sai, (G, c, p) => { p.as = G.year; larga(G, p, c.B); hap(5); return { t: X.CONTAS.saiR, icon: '😴', c: 'good' }; }], [() => X.CONTAS.foge, (G, c, p) => { p.as = G.year; larga(G, p, c.B); hap(3); return { t: X.CONTAS.fogeR, icon: '🧢' }; }, { se: (G, c) => !!c.b }]] });
cena({ id: 'ap_multa', min: 24, max: 100, pri: 4, icon: '🧾', title: 'Infração', dx: (G, c) => 'Multa da Lei ' + c.F, ok: (G, p, s) => s.lei && s.lei.k === p.k && p.si !== -1 && G.year - s.lei.y >= 5 && p.rg.some(r => r.k === 'lei' && r.eu) && CH(0.25),
  mk: (G, p, s) => ({ A: alguem(p), F: s.lei.F, k: s.lei.v, a: X.LEI[s.lei.v].a, v: B.fmt(grana(90)) }), text: (G, c) => X.MULTA.t.replace('{m}', X.LEI[c.k].m),
  ch: [[() => X.MULTA.e[0][0], (G, c) => { B.money(-grana(90)); hap(3); return { t: X.MULTA.e[0][1], icon: '🧾', c: 'good' }; }, { pr: 1 }], [() => X.MULTA.e[1][0], (G, c) => { hap(4); return { t: X.LEI[c.k].x, icon: '⚖️', c: 'good' }; }], [() => X.MULTA.e[2][0], () => { hap(2); return { t: X.MULTA.e[2][1], icon: '🗳️' }; }]] });

// DIVIDIR APÊ
const emRep = G => { const f = G.flags || {}, a = G.me.age; if (a < 17 || a > 34 || G.home || G.prison || B.away() || G.npcs.some(p => p.alive && (p.rel === 'conjuge' || p.rel === 'filho'))) return false; return G.rent ? /rep[úu]blica|quarto em/i.test(G.rent.name || '') : !!(f.republica && G.edu && G.edu.stage === 'facul'); };
const pr2 = (G, a) => pes(G, { co: G.country }, a), eDe = (v, L, a) => { v['m' + L] = X.RM[a[3]].w; return v; };
const vRep = (G, c) => { const g = (st(G).rp || {}).g || [], v = { U: { n: 'você', g: G.me.g } }; for (const L of ['A', 'B', 'C']) if (typeof c[L] === 'number' && g[c[L]]) { v[L] = pr2(G, g[c[L]]); eDe(v, L, g[c[L]]); } for (const k in c) if (v[k] == null) v[k] = c[k]; return v; };
const repAno = (G, s) => {
  const em = emRep(G), rp = s.rp;
  if (em && !rp) {
    const n = 3, g = [], ks = Object.keys(X.RM), us = new Set(), a = G.me.age, am = G.npcs.filter(p => p.alive && p.rel === 'amigo' && p.age >= 17 && p.age <= a + 6 && p.met === a)[0];
    for (let i = 0; i < n; i++) { const t = fresco('ap_rm', ks); ks.splice(ks.indexOf(t), 1); if (!i && am) { g.push([am.first, am.g, G.year - am.age, t, am.id]); us.add(am.first); continue; } const x = CH(0.5) ? 'f' : 'm'; let m = ''; for (let q = 0; q < 12; q++) { m = B.freshName(x, G.country); if (!us.has(m)) break; } us.add(m); g.push([m, x, G.year - a - B.rand(-1, 4), t]); }
    s.rp = { y0: G.year, g }; if (G.log && G.log.length > 1) { linha('rep', 5, T(`Dividem o apê com você: ${lista(g.map(a => pr2(G, a).n + ', ' + X.RM[a[3]].w))}. A pia já estava cheia quando você chegou.`, {})); }
  } else if (rp && !rp.y1 && !em) rp.y1 = G.year;
};
const RPop = { fora: 1, v: vRep };
const naRep = (G, s) => !!(s.rp && !s.rp.y1 && emRep(G));
cena(Object.assign({ id: 'ap_rep_pia', min: 17, max: 35, pri: 3, icon: '🍽️', title: 'A pia', dx: 'A louça', ok: (G, p, s) => naRep(G, s) && !faz(G, 'sc_rep_louca', 9) && CH(0.55), mk: (G, p, s) => { const L = B.shuffle([0, 1, 2]); return { A: L[0], B: L[1] }; }, text: () => X.PIA.t,
  ch: [[() => X.PIA.lava[0], (G, c) => { hap(-1); if (B.karma) B.karma(1); return X.PIA.r[0]; }], [() => X.PIA.esp[0], (G, c, p, s) => pia(G, c, s, 1), { pr: 1 }]] }, RPop));
const pia = (G, c, s, n) => {
  const g = s.rp && s.rp.g, v = vRep(G, c); G.evDone.sc_rep_louca = G.me.age; if (CH(n === 1 ? 0.25 : 0.4)) { hap(6); const a = g && g[c.A]; return { t: T(X.PIA.v, Object.assign(v, { l: a ? X.RM[a[3]].l : 'lavou tudo' })), icon: '🏆', c: 'good' }; }
  if (n >= 3) { hap(2); return { t: X.PIA.fim, icon: '📜' }; }
  return { nolog: 1, next: { icon: n === 1 ? '🍽️' : '🫧', title: n === 1 ? 'Quinto dia' : 'Nono dia', text: T(X.PIA.d[n - 1], v), dx: 'A louça', choices: [{ t: X.PIA.lava[1], fx: () => { hap(-1); return T(X.PIA.r[n], v); } }, { t: X.PIA.esp[n], cls: 'primary', fx: () => pia(G, c, s, n + 1) }] } };
};
const lista = L => L.slice(0, -1).join('; ') + '; e ' + L[L.length - 1];
cena(Object.assign({ id: 'ap_rep_gel', min: 17, max: 35, pri: 3, icon: '🍮', title: 'O crime da geladeira', dx: 'O crime da geladeira', ok: (G, p, s) => naRep(G, s) && CH(0.6), mk: (G, p, s) => ({ A: 0, B: 1, C: 2, q: B.rand(0, 2), w: fresco('ap_do', X.DOCE.map((_, i) => i)) }),
  text: (G, c) => { const g = st(G).rp.g; return X.GEL.t.replace('{W}', X.DOCE[c.w]).replace('{L}', lista(g.map(a => pr2(G, a).n + ', ' + X.RM[a[3]].w))).replace('{pista}', X.RM[g[c.q][3]].p); },
  ch: [0, 1, 2].map(j => [(G, c) => 'Foi {' + 'ABC'[j] + '}', (G, c, p, s) => { const g = s.rp.g, v = (a, b) => { const o = { A: pr2(G, g[a]), C: pr2(G, g[b]) }; eDe(o, 'A', g[a]); return eDe(o, 'C', g[b]); }; if (j === c.q) { hap(6); return { t: T('Você acertou. ' + X.RM[g[j][3]].c, v(j, j)), icon: '🔎', c: 'good' }; } hap(-1); return { t: T(X.GEL.no, v(j, c.q)), icon: '😶' }; }]).concat([[() => X.GEL.cad[0], () => { hap(1); return { t: X.GEL.cad[1], icon: '🔒' }; }]]) }, RPop));
cena(Object.assign({ id: 'ap_rep_gas', min: 17, max: 35, pri: 2, icon: '🚿', title: 'A planilha do gás', dx: 'A planilha do gás', ok: (G, p, s) => naRep(G, s) && G.year > s.rp.y0 && CH(0.5), mk: (G, p, s) => { const i = s.rp.g.findIndex(a => a[3] === 'pla'); return { A: i < 0 ? B.rand(0, 2) : i, v: B.fmt(Math.round(B.price(38))) }; }, text: () => X.GAS.t,
  ch: [[() => X.GAS.e[0][0], G => { B.money(-Math.round(B.price(38))); return X.GAS.e[0][1]; }], [() => X.GAS.e[1][0], (G, c, p, s) => { s.rp.gd = c.A; s.rp.gy = G.year; hap(1); return X.GAS.e[1][1]; }], [() => X.GAS.e[2][0], () => { B.stat('hea', -1); return X.GAS.e[2][1]; }]] }, RPop));
// anos depois, uma dessas pessoas reaparece
const juros = (G, rp) => Math.round(B.price(38) * Math.pow(1.13, G.year - rp.gy));
cena(Object.assign({ id: 'ap_rep_volta', min: 26, max: 90, pri: 6, icon: '👋', dx: 'Reencontro', title: (G, c) => { const a = (st(G).rp || { g: [] }).g[c.A]; return a ? 'De novo, ' + a[0] : 'Reencontro'; }, ok: (G, p, s) => s.rp && s.rp.y1 && G.year - s.rp.y1 >= 9 && !lutoAgora(G) && G.country === (s.rp.co || G.country) && CH(G.year - s.rp.y1 > 22 ? 0.3 : 0.12),
  mk: (G, p, s) => {
    const rp = s.rp, L = [0, 1, 2].filter(i => { const a = rp.g[i], q = a && a[4] && B.npc(a[4]); return a && !(q && !q.alive); }); if (!L.length) return null; const A = rp.gd != null && L.includes(rp.gd) ? rp.gd : B.pick(L), c = { A, n: G.year - rp.y1, w: 0 }; if (rp.gd === A) c.v = B.fmt(juros(G, rp));
    const vg = p && casaPropria(G) ? p.m.findIndex(m => m.st && !m.nb && !m.fx) : -1; if (vg >= 0) { c.w = 1; c.apA = num(p, p.m[vg].i); c.N = predioN(nome(p)); c.j = vg; } return c;
  }, text: (G, c) => (c.w ? X.VOLTA.viz : X.RM[st(G).rp.g[c.A][3]].t + ' Faz {n} anos que vocês dividiram apê.'),
  ch: [[() => X.VOLTA.gas[0], (G, c, p, s) => { const rp = s.rp; B.money(-juros(G, rp)); rp.gd = null; rp.f = G.year; hap(4); vem(G, c, p, s); return { t: X.VOLTA.gas[1], icon: '🧾', c: 'good' }; }, { se: (G, c) => !!c.v }], [() => X.VOLTA.gas0[0], (G, c, p, s) => { hap(3); vem(G, c, p, s); return X.VOLTA.gas0[1]; }, { se: (G, c) => !c.v }],
    [() => X.VOLTA.jan[0], (G, c, p, s) => { vem(G, c, p, s); const a = s.rp.g[c.A], q = a[4] && B.npc(a[4]); if (q && q.alive) B.bond(q, 12); else if (B.friends().length < 7) { const z = B.newNpc({ rel: 'amigo', g: a[1], first: a[0], age: Math.max(18, G.year - a[2]), bond: 62 }); a[4] = z.id; } hap(6); return { t: X.VOLTA.jan[1], icon: '🍝', c: 'good' }; }, { pr: 1 }], [() => X.VOLTA.fing[0], (G, c, p, s) => { vem(G, c, p, s); hap(2); return X.VOLTA.fing[1]; }]] }, RPop));
const PARA = { lim: 'reg', eti: 'cai', son: 'ins', vio: 'mus', mae: 'coz', ven: 'cai', nam: 'fof', pla: 'luz', bic: 'gat', pro: 'reg' };
const vem = (G, c, p, s) => { s.rp.vo = c.A; if (!c.w || !p) return; const m = p.m[c.j], a = s.rp.g[c.A]; if (!m || !m.st) return; Object.assign(m, { st: 0, y: G.year, p: [a[0], a[1], a[2]], t: PARA[a[3]], a: 5, fx: 1 }); delete m.s; delete m.sk; reg(m, G.year, 'rp', a[0]); };

// O ANO
// B.cor: no máximo uma linha do prédio a cada dois anos, e a rua cala quando ele fala. Capítulo da guerra (peso 5) que não couber tenta de novo (s.pe)
const diz1 = (G, t, h) => { st(G).ul = BZ.st(G).ul = G.year; if (!h) return t; B.log(t); const b = G.log[G.log.length - 1], it = b && b.items[b.items.length - 1]; if (it && !it.h) it.h = h; return null; };
const linha = (k, w, t, h, y) => {
  const s = st(), n = w >= 5 ? 9 : w >= 4 ? 4 : 2; if (w >= 5) s.pe = [k, w, t, h || '', y || B.G.year]; if (w >= 5) BZ.st().ul = B.G.year;
  for (let j = 0; j < n; j++) B.cor({ k: 'ap_' + k + (j ? '_' + j : ''), p: Math.min(4, w), fn: G => {
    const s = st(G), z = BZ.st(G); if (s.ul === G.year || (w < 5 && z.ul === G.year)) return null; delete s.pe; return diz1(G, t, h);
  } });
};
const LIG = p => (p.po.t ? 'O totem mandou uma mensagem automática' : 'Notícia da portaria');
// antes dos 5 não há o que contar
B.on('year', G => {
  if (!G || !G.me || G.dead || G.me.age < 5) return; const s = st(G), y = G.year, pe = s.pe; repAno(G, s); const p = entra(G);
  if (pe && (y - pe[4] > 3 || (pe[0] === 'rep' ? !naRep(G, s) : !p || !p.g))) delete s.pe; else if (pe && pe[0] === 'rep') linha(...pe);
  if (s.sd && (!p || p.k !== s.sd.k)) { const q = s.p.find(x => x.k === s.sd.k); if (q && !G.prison && !B.away()) { B.log(T(X.MUDOU, V(G, q))); larga(G, q); } else if (q) larga(G, q); else delete s.sd; }
  if (!p) return; vizinho(G, p); const ev = p.ys < y ? passa(G, p, y) : []; nm(ev); p.ys = y; taxa(G, p); p.ev = ev.length ? y : p.ev;
  if (s.sd && y - s.sd.y0 >= 5) larga(G, p);
  const vo = p.vo; delete p.vo;
  if (vo) { const v = V(G, p, { n: vo }); linha('volta', 4, T(`Você voltou a morar {nN}, {n} anos depois. ${p.po.t ? X.PO.tot[1] : p.inf ? X.PO.volta.replace('{i}', String(Math.max(4, p.y0 - G.birthYear + 5))) : '{P} te deu boa-noite pelo nome, como se fosse ontem.'}`, v)); return; }
  // quem acaba de chegar fica sabendo onde mora e que guerra é essa
  if (p.g && !p.ap && y > p.y0) { p.ap = 1; if (y - p.y0 < 9 || p.inf) { diz1(G, T(`O seu prédio se chama ${nome(p)}. ` + X.G[p.g.k].s[p.g.e - 1], lados(G, p)), gn(p.g.k)); return; } }
  if (y - (s.ul ?? -9) < 2) return;
  // a sua lei e as regras do prédio, valendo
  const L = ev.filter(e => e.w < 6), lei = p.rg.find(r => r.k === 'lei' && r.eu); if (lei && p.si !== -1 && y - lei.y >= 3 && s.lei && CH(0.22)) L.push({ c: 'lei', w: 4, t: T(X.LEI_ECO.replace('{x}', X.LEI[lei.v].e), V(G, p, { F: s.lei.F, A: alguem(p) })) });
  if (casaPropria(G) && G.me.age >= 18) { const R = p.rg.filter(r => r.k === 'regra' && y > r.y); if (R.length && CH(0.16)) { const r = B.pick(R), v = grana(60); L.push({ c: 'mu' + r.v, w: 3, t: T(X.REGRA[r.v].m, V(G, p, { v: B.fmt(v) })), fx: () => B.money(-v) }); } }
  const Q = p.rg.filter(r => X.PAUTA[r.k] && X.PAUTA[r.k].e && y > r.y + (r.k === 'fachada' ? 1 : 0)); if (Q.length && CH(0.25)) { const r = B.pick(Q); if (r.k !== 'fachada' || p.ob) L.push({ c: 'pa' + r.k, w: 3, t: T(um('ap_x' + r.k, X.PAUTA[r.k].e), V(G, p, { A: alguem(p), n: y - r.y })) }); }
  if (s.pe && s.pe[0] !== 'rep' && !L.some(e => e.w >= 5)) return linha(...s.pe);
  if (!L.length) return; const w = Math.max(...L.map(e => e.w)), e = B.pick(L.filter(q => q.w === w)); linha(e.c, e.w, e.t, e.h); if (e.fx) e.fx();
}, 76);
// de longe, a sua lei continua: uma notícia a cada dez anos
B.on('year', G => { if (!G || G.dead || !G.ap || !G.ap.lei || G.prison) return; const s = st(G), l = s.lei, p = s.p.find(x => x.k === l.k); if (atual1(G) === p || G.year - (l.z || l.y) < 9 || !CH(0.2)) return; l.z = G.year; const q = p || null; linha('leilonge', 4, q ? T(X.LEI_ECO1.replace('{x}', X.LEI[l.v].e), V(G, q, { F: l.F, lig2: LIG(q), A: alguem(q) }, q.ys)) : `Notícia de longe: a Lei ${l.F} ainda vale no ${l.N}.`); }, 77);

// o grupo do prédio
const hora = (a, b) => `${String(B.rand(a, b)).padStart(2, '0')}:${String(B.rand(0, 59)).padStart(2, '0')}`;
B.on('afterYear', G => {
  const c = G && !G.dead && G.zap && G.zap.c && G.zap.c.cond; if (!c || !Array.isArray(c.msgs) || !Array.isArray(c.x)) return; const p = atual1(G), Z = B.sys.zap; if (!p || !Z || !Z.members) return;
  const viv = p.m.map((m, j) => j).filter(j => !p.m[j].st && p.m[j].p && j !== p.si), v = lados(G, p), rot = j => ({ n: `${pes(G, p, p.m[j].p).n} (${num(p, p.m[j].i)})`, g: p.m[j].p[1], r: 'mor' });
  if (p.bd == null || !viv.includes(p.bd)) p.bd = viv.find(j => ['fof', 'ins', 'pla', 'coz'].includes(p.m[j].t)) ?? viv[0]; if (p.bd == null) return;
  const S = p.si >= 0 && p.m[p.si].p ? p.m[p.si] : null, out = viv.filter(j => j !== p.bd).slice(0, 3); c.nm = nome(p); c.x = [{ k: 'xs', n: S ? (S.p[1] === 'f' ? 'Síndica ' : 'Síndico ') + S.p[0] : 'Administração', g: S ? S.p[1] : 'f', r: 'sind' }, Object.assign({ k: 'xm0' }, rot(p.bd))].concat(out.map((j, i) => Object.assign({ k: 'xm' + (i + 1) }, rot(j))), [{ k: 'xq', n: p.po.t ? 'Totem 📟' : 'Portaria 🏢', g: 'm', r: 'port' }]);
  if (c.left || c.off || !CH(0.6)) return; const mem = Z.members('cond', c), quem = j => mem.find(m => m.n === rot(j).n), O = [], add = (m, t, h, o) => { t = T(t, v); if (m && !c.msgs.some(q => (q.t || '').slice(-20) === t.slice(-20))) O.push(Object.assign({ t, y: G.year, n: m.n, c: m.c, h }, o)); }, z = X.ZAP, sind = mem.find(m => m.r === 'sind'), port = mem.find(m => m.r === 'port');
  if (CH(0.45)) add(quem(p.bd), um('ap_zbd', z.bd), hora(5, 6), { g: 'bomdia' });
  const L = []; if (p.el.q === G.year) L.push(() => add(sind, um('ap_zqb', z.qb), hora(6, 22))); if (p.as === G.year || p.as === G.year - 1) L.push(() => add(sind, um('ap_zas', z.as), '23:58')); if (p.ob) L.push(() => add(sind, z.ob[0], hora(7, 9)));
  if (p.g && quem(p.g.a) && quem(p.g.b)) L.push(() => { const i = B.rand(0, 1); add(quem(p.g.a), z.gA[i], hora(21, 22)); add(quem(p.g.b), z.gB[i], hora(22, 23)); }); const lei = p.rg.find(r => r.k === 'lei' && r.eu); if (lei && S) L.push(() => add(sind, z.lei[0].replace('{x}', X.LEI[lei.v].a.toLowerCase()), hora(7, 21)));
  if (p.po.t) L.push(() => add(port, z.tt[0], hora(0, 23))); else L.push(() => { v.apA = num(p, p.m[B.pick(viv)].i); add(port, um('ap_zpo', z.po), hora(8, 20)); }); L.push(() => add(quem(B.pick(viv)) || quem(p.bd), um('ap_zau', z.au), hora(19, 23), { k: 'a', x: '6:' + String(B.rand(2, 58)).padStart(2, '0'), g: 'audio' }));
  B.pick(L)(); if (!O.length) return; c.msgs.push(...O); if (c.msgs.length > 40) c.msgs.splice(0, c.msgs.length - 40); c.un = Math.min(999, (c.un || 0) + O.length); G.zap.tot = (G.zap.tot || 0) + O.length; c.t = (G.zap.tk = (G.zap.tk || 0) + 1);
}, 95);

// A TELA: o prédio em corte
const npc = (p, i, q, y) => ({ id: 'ap' + p.sd + i + q[0], first: q[0], last: '', g: q[1], age: Math.max(0, y - q[2]), alive: true, rel: 'vizinho' });
const desenha = AP.desenha = (G, p) => {
  const aqui = mora(G, p), y = aqui ? G.year : p.ys, g = p.g, c = []; for (let i = 0; i < 10; i++) { const m = naJanela(p, i), n = num(p, i), h = (p.sd * 7 + y * 3 + i * 11) % 9; if (i === p.e) c.push({ k: aqui ? 'e' : 'v', n, on: 1, p: aqui ? G.me : null }); else if (i === p.x) c.push({ k: 'x', n, on: h > 1 }); else if (!m || m.st || !m.p) c.push({ k: 'v', n }); else c.push({ k: 'm', n, m: m.t, p: npc(p, i, m.p, y), on: h > 0 || m.t === 'ins' || !!m.nb, si: p.m[p.si] === m ? 1 : 0 }); }
  if (aqui && p.si === -1) c[p.e].si = 1; const te = p.rg.find(r => TERR.includes(r.k));
  return RP.svg({ y, sd: p.sd, n: nome(p), f: p.f, cor: p.cor, nova: p.nova && y - p.nova < 15 ? 1 : 0, c, po: { p: p.po.p && !p.po.t ? npc(p, 'po', p.po.p, y) : null, tot: p.po.t ? 1 : 0 }, el: { q: p.el.q ? 1 : 0, nv: p.el.nv ? 1 : 0, r: (p.sd + y) % 5 }, g: g && !p.m[g.a].st && !p.m[g.b].st ? { k: g.k, a: p.m[g.a].i, b: p.m[g.b].i } : null, ob: p.ob ? 1 : 0, te: te ? te.k : '', cam: p.rg.some(r => r.k === 'camera') });
};
const cap = s => s.charAt(0).toUpperCase() + s.slice(1), lin = (G, p, m, h) => T(X.H[h[1]], V(G, p, { A: { n: h[2] || (m.p ? m.p[0] : ''), f: h[2], g: m.p ? m.p[1] : 'm' }, O: h[2] || '', G: { n: 'uma guerra', g: 'f' } }));
const ficha = (G, p, id) => {
  const s = st(G), aqui = mora(G, p), y = aqui ? G.year : p.ys, v = lados(G, p, {}, y), g = p.g, R = L => L[(p.sd + y) % L.length];
  if (id === 'el') return { t: 'O elevador', s: p.el.q ? T(R(X.EL.nao), { n: y > p.el.q ? B.anos(y - p.el.q) : 'uns meses' }) : p.el.nv && y - p.el.nv < 12 ? X.EL.novo : R(X.EL.ok) };
  if (id === 'po') { const q = p.po.v || p.po.p; return { t: p.po.t ? 'O totem' : v.P.n, s: p.po.t ? T(X.PO.totd, { V: pes(G, p, q, y) }) : T(R(X.PO.d), Object.assign(v, { pd: p.po.y })), act: aqui && G.me.age >= 4 && p.po.vy !== G.year ? 'Puxar assunto' : '', foi: aqui && p.po.vy === G.year }; }
  if (id === 'ga') return g && !p.m[g.a].st && !p.m[g.b].st ? { t: cap(X.G[g.k].n), s: T(X.G[g.k].s[g.e - 1], v), b: y > g.y0 ? `Começou em ${g.y0}. Ninguém sabe direito como.` : 'Começou este ano.' } : { t: 'A garagem', s: g ? 'Trégua. Um dos lados está de mudança.' : p.gs ? `Sem guerra desde ${p.gf}. O prédio não sabe o que fazer com o silêncio.` : 'Está tudo em paz. O prédio desconfia.' };
  if (id === 'pl') return { t: nome(p), s: p.nv != null ? T(X.PLACA2, { N0: X.NOME[p.n][0] }) : X.NOME[p.n][1] };
  if (id === 'te') { const r = p.rg.find(q => TERR.includes(q.k)); return { t: r ? X.PAUTA[r.k].a : 'O terraço', s: r ? T(X.PAUTA[r.k].s, v) : 'Uma caixa d\'água e um vento.' }; }
  const i = +id, n = num(p, i), m = naJanela(p, i); if (i === p.e) return aqui ? { t: `Seu apartamento, ${n}`, s: p.si === -1 ? 'A prancheta fica em cima da geladeira. O interfone toca durante o jantar.' : R(X.EU) } : { t: `Você morava aqui, no ${n}`, s: `De ${p.y0} a ${p.y1 || y}. Trocaram a cortina.` };
  if (i === p.x) return p.xs ? { t: `O ${n}`, s: 'Não mora ninguém. A portaria acende a luz às sete e apaga às dez. Você jurou não contar.' } : { t: `O ${n}`, s: T(R(X.NUNCA), v) };
  if (!m || m.st || !m.p) return { t: `Apartamento ${n}`, s: X.VAZIO[(p.sd + i) % 3], h: m ? m.hs.slice(-3).map(h => [h[0], lin(G, p, m, h)]) : [] };
  const A = pes(G, p, m.p, y), j = p.m.indexOf(m), d = X.M[m.t].d, b = [], nv = { A }; if (g && (g.a === j || g.b === j) && !p.m[g.a].st && !p.m[g.b].st) b.push(T(X.G[g.k].s[g.e - 1], v)); if (m.sk && m.s != null) b.push('Você sabe: ' + T(X.SEG[m.s].k, nv).replace(/^./, c => c.toLowerCase()));
  return { t: `${A.n}, ${X.M[m.t].w}`, s: `${p.si === j ? T('{A:Síndico|Síndica}. ', nv) : ''}${T(d[(p.sd + j + Math.floor(y / 5)) % d.length], nv)}`, n, b: b.join(' '), h: m.hs.slice(-3).map(h => [h[0], lin(G, p, m, h)]), act: aqui && G.me.age >= 5 && m.vy !== G.year ? 'Bater na porta' : '', foi: aqui && m.vy === G.year };
};
// bater na porta e puxar assunto: uma vez por ano cada
const bate = (G, p, id) => {
  const s = st(G), v = lados(G, p); if ((s.hv || 0) !== G.year) { s.hv = G.year; s.hn = 0; } if (++s.hn <= 2) hap(1);
  if (id === 'po') { p.po.vy = G.year; return fala(G, p, v); } const m = naJanela(p, +id), j = p.m.indexOf(m), g = p.g; m.vy = G.year; m.a = Math.min(9, (m.a || 0) + 1); const n = m.v = (m.v || 0) + 1, M = X.M[m.t]; v.A = pes(G, p, m.p);
  if (g && (g.a === j || g.b === j) && n > 1 && CH(0.5)) return T(um('ap_vg', X.VISG), v); return T(n <= M.v.length ? M.v[n - 1] : um('ap_vi', X.VIS), v);
};
const fala = (G, p, v) => {
  const P = X.PO; v.A = V(G, p, { A: alguem(p) }).A; v.apA = num(p, p.m[alguem(p)].i); if (p.po.t) return T(um('ap_pt', P.tot), v); if (G.me.age < 13) return T(um('ap_pc', P.cri), v);
  const L = [], x = (k, t, q) => L.push([k, t, q]), pt = B.partner(), kd = B.kids().find(k => k.age >= 12 && k.age <= 25 && !k.away), bc = B.npcs('pet')[0]; if (G.job) x('job', P.job); else if (G.me.age >= 20 && G.me.age < 60 && !(G.flags && G.flags.retired)) x('des', P.des); if (pt && pt.rel === 'conjuge') x('par', P.par, pt); if (kd) x('kid', P.kid, kd); if ((G.fame || 0) >= 45) x('fam', P.fam); if (bc) x('bic', P.bic, bc); if (p.g) x('viu', P.viu); if (p.inf && G.me.age >= 25) x('volta', P.volta.replace('{i}', String(Math.max(5, p.y0 - G.birthYear + 5))));
  P.g.forEach((t, i) => x('g' + i, t)); const kf = fresco('ap_pf', L.map(q => q[0])), e = L.find(q => q[0] === kf); if (e[2]) v.Q = { n: e[2].first, g: e[2].g, f: e[2].first }; return T(e[1].replace('Ele não disse', '{P:Ele|Ela} não disse'), v);
};
let sel = null;
const quadro = (G, p) => {
  const y = mora(G, p) ? G.year : p.ys, svg = desenha(G, p), tq = RP.toque, L = []; for (let i = 0; i < 10; i++) L.push(Object.assign({ id: String(i), a: ficha(G, p, i).t }, RP.sala(i))); for (const [k, a] of [['el', 'O elevador'], ['po', 'A portaria'], ['ga', 'A garagem'], ['pl', 'A placa do prédio'], ['te', 'O terraço']]) if (tq[k]) L.push(Object.assign({ id: k, a }, tq[k]));
  return `<div class="bz ap"><div class="bz-c ap-c" role="group" aria-label="${esc(`${nome(p)} em ${y}: ${vivos(p).length} vizinhos`)}">${svg}<div class="bz-t">${L.map(b => `<button type="button" data-ap="${b.id}" aria-label="${esc(b.a)}" style="left:${(b.x / RP.W * 100).toFixed(2)}%;top:${(b.y / RP.H * 100).toFixed(2)}%;width:${(b.w / RP.W * 100).toFixed(2)}%;height:${(b.h / RP.H * 100).toFixed(2)}%"></button>`).join('')}</div></div><div class="bz-f" aria-live="polite"></div></div>`;
};
const liga = (el, G, p) => {
  const cx = el.querySelector('.ap'); if (!cx || cx._ap) return; cx._ap = 1; const f = cx.querySelector('.bz-f'), t = cx.querySelector('.bz-t');
  const mostra = (id, extra) => {
    sel = id; const q = ficha(G, p, id); t.querySelectorAll('.on').forEach(b => b.classList.remove('on')); const bt = t.querySelector(`[data-ap="${id}"]`); if (bt) bt.classList.add('on');
    f.innerHTML = `<h4>${esc(q.t)}${q.n ? ` <span class="ap-n">${q.n}</span>` : ''}</h4><p>${esc(q.s)}</p>${q.b ? `<p>${esc(q.b)}</p>` : ''}${q.h && q.h.length ? `<ul>${q.h.map(h => `<li><b>${h[0]}</b> ${esc(h[1])}</li>`).join('')}</ul>` : ''}${extra ? `<p class="bz-r">${esc(extra)}</p>` : ''}${q.act ? `<button type="button" class="bz-b">${q.act}</button>` : q.foi && !extra ? '<p class="bz-n">Vocês já conversaram este ano.</p>' : ''}`;
    const b = f.querySelector('.bz-b'); if (b) b.onclick = () => { const x = bate(G, p, id); if (B.sfx) B.sfx('pop'); mostra(id, x); B.save(); UI().render(); };
  };
  f.innerHTML = `<p>${esc(mora(G, p) ? (p.inf && G.me.age > 25 ? 'O mesmo prédio, desde sempre. Toque numa janela.' : 'Toque numa janela para saber quem mora lá.') : p.ys === G.year ? `Como está hoje. Você saiu daqui em ${p.y1}.` : `Como estava em ${p.ys}. O prédio continuou sem você.`)}</p>`;
  t.querySelectorAll('[data-ap]').forEach(b => { b.onclick = () => { if (B.sfx) B.sfx('tap'); mostra(b.dataset.ap); }; }); if (sel && mora(G, p) && t.querySelector(`[data-ap="${sel}"]`)) mostra(sel);
};
const ICR = { fachada: '🧱', elev: '🛗', totem: '📟', vagas: '🅿️', piscina: '🏊', horta: '🍅', acad: '🚲', camera: '📹', regra: '🚫', lei: '📜' };
// abre uma cadeia de popups fora da virada do ano (a posse)
const corre = async (r, ev) => { while (r && r.next) { const d = r.next, j = await UI().modal(Object.assign({}, d, { choices: d.choices.map(c => ({ t: c.t, cls: c.cls })) })); r = d.choices[j >= 0 && j < d.choices.length ? j : 0].fx(); if (typeof r === 'string') r = { t: r }; } return r; };
const mesa = (G, p) => {
  const s = st(G), sd = s.sd, ja = sd.ac === G.year, IC = { cobra: '💸', elev: '🛗', festa: '🎉', vist: '🔦' }, L = [{ h: 'A sua prancheta' }, { icon: '📋', t: `Caixa ${mil(sd.cx)} · ${sd.ap}% de aprovação`, s: `${sd.n}º mandato, até ${sd.y0 + 2}` }];
  if (ja) L.push({ note: 'O prédio já teve novidade demais este ano.' }); else for (const k in X.MESA) { const a = X.MESA[k]; if (k === 'elev' && !p.el.q) continue; L.push({ icon: IC[k], t: a[0], s: a[2] > 0 ? 'Entra dinheiro, sai simpatia' : `Custa ${mil(-a[2])} do caixa`, fn: () => UI().act(() => { sd.ac = G.year; sd.cx += a[2]; sd.ap = B.clamp(sd.ap + a[3]); if (k === 'elev') delete p.el.q; if (a[3] > 0) hap(2); return { t: T(a[1], V(G, p, { A: alguem(p) })), icon: IC[k] }; }) }); }
  return L;
};
const extras = G => { const s = st(G), rp = s.rp; if (!rp) return []; return [{ h: rp.y1 ? 'Dividiu apê com você' : 'Divide apê com você' }].concat(rp.g.map((a, i) => ({ icon: a[1] === 'f' ? '👩' : '👨', t: `${a[0]}, ${X.RM[a[3]].w}`, s: rp.vo === i || (rp.y1 && G.year - rp.y1 >= 20) ? T(X.RM[a[3]].h, { A: { g: a[1], n: a[0] } }) : X.RM[a[3]].d }))); };
const view = AP.view = p0 => { sel = null; return () => {
  const G = B.G, s = st(G), at = atual(), p = p0 && s.p.includes(p0) ? p0 : at, items = [];
  if (!p) return { title: 'O prédio', items: [{ empty: 'Você não mora em prédio. O elevador agradece.' }].concat(outros(G, null)) };
  const aqui = mora(G, p);
  if (aqui) {
    items.push({ icon: '🏘️', t: X.TOP.rua, s: BZ.atual() ? BZ.nome(BZ.atual()) : 'A rua', go: true, fn: () => UI().push(BZ.view(null)) });
    if (sou(G, p, s)) items.push(...mesa(G, p)); else if (casaPropria(G) && G.me.age >= 21) items.push({ icon: '📋', t: B.g(X.TOP.cand[0], X.TOP.cand[1]), s: p.cd && G.year - p.cd < 3 ? 'O prédio ainda lembra da última vez' : G.year - p.sy < 1 ? 'A prancheta acabou de trocar de mão' : 'Dois anos com 61 chaves', dis: !!(p.cd && G.year - p.cd < 3) || G.year - p.sy < 1, fn: (p.cd && G.year - p.cd < 3) || G.year - p.sy < 1 ? null : () => UI().act(async () => { p.cd = G.year; const A = alguem(p); if (CH(0.4 + Math.min(0.4, p.m.reduce((a, m) => a + (m.a || 0), 0) * 0.03) + (B.trait && B.trait('carismatico') ? 0.15 : 0))) return corre(assume(G, p, X.CAND.ok)); hap(-2); return { t: T(X.CAND.no, V(G, p, { A })), icon: '🗳️' }; }) });
  } else if (!G.prison && !B.away()) items.push(G.country !== p.co ? { note: 'Fica em outro país. Daqui, só dá para lembrar.' } : { icon: '👣', t: 'Passar lá', s: s.pv === G.year ? 'Você já passou por lá este ano' : 'Ver como o prédio está hoje', dis: s.pv === G.year, fn: s.pv === G.year ? null : () => UI().act(() => passar(p)) });
  const R = p.rg.slice().reverse().filter(r => rotulo(r)); if (R.length) items.push({ h: 'Em vigor no prédio' }, ...R.map(r => ({ icon: ICR[r.k] || '📌', t: rotulo(r), s: r.k === 'lei' ? (r.eu ? `Lei ${(s.lei && s.lei.F) || ''}, sua, de ${r.y}` : `Desde ${r.y}`) : r.tx && r.ate >= G.year && casaPropria(G) && aqui ? `Desde ${r.y} · taxa de ${B.fmt(grana(r.tx))} por ano até ${r.ate}` : r.k === 'fachada' && p.ob ? `Desde ${r.y}. Previsão: seis meses` : `Desde ${r.y}` })));
  return { title: nome(p), top: quadro(G, p), items: items.concat(aqui ? extras(G).concat(outros(G, p)) : []), mount: el => liga(el, G, p) };
}; };
const outros = (G, p) => { const L = st(G).p.filter(x => x !== p).sort((a, b) => (b.inf || 0) - (a.inf || 0) || (b.y1 || 0) - (a.y1 || 0)); return L.length ? [{ h: 'Prédios onde você morou' }].concat(L.map(x => ({ icon: x.inf ? '🧒' : '🏢', t: nome(x), s: x.inf ? 'Onde você cresceu' : `De ${x.y0} a ${x.y1 || G.year}`, go: true, fn: () => UI().push(view(x)) }))) : []; };
// passar no prédio antigo: uma vez por ano
const passar = async p => {
  const G = B.G, s = st(G); s.pv = G.year; ate(G, p); hap(2);
  if (preDesc(G, s) === p && CH(0.6)) { const e = POR.ap_desc, c = C.find(d => d.id === 'ap_desc').mk(G, null, s); if (c) { s.c.ap_desc = G.year; s.uc = G.year; const j = await UI().modal({ icon: '☎️', title: nome(p), text: e.text(G, c).replace(/ te ligou d[oa] [^.,]+/, ' te viu na calçada e desceu correndo'), choices: e.choices.map((x, q) => ({ t: x.t(G, c), cls: q ? '' : 'primary' })) }); return e.choices[j >= 0 && j < 3 ? j : 0].fx(G, c); } }
  const v = V(G, p); return { t: T(p.po.t ? 'Você passou na frente {dN}. O totem perguntou quem era. Você disse. Ele perguntou de novo.' : p.inf ? `Você passou na frente {dN}. ${X.PO.volta.replace('{i}', String(Math.max(5, p.y0 - G.birthYear + 5)))}` : 'Você passou na frente {dN}. {P} acenou da portaria e apontou para a sua janela antiga: trocaram a cortina.', v), icon: '🏢' };
};

// OUTROS PACOTES
const pop0 = B.popup;
B.popup = function (d) { try { const G = B.G; if (G && d && d.ev === 'ap_assembleia' && d.ctx && !d.html) { const p = entra(G); if (p && d.ctx.vs) d.html = html(G, p, d.ctx, d.text); } } catch (e) { console.error('predio popup', e); } return pop0.apply(this, arguments); };
B.quando(() => {
  // "A rua", em Bens, vira "O prédio" para quem mora em um (e a rua fica a um toque dali)
  const it = (B.MENU.assets || []).find(d => d.id === 'bz_rua'); if (it) { const i0 = it.item; it.item = G => { const r = i0(G), p = atual(), s = st(G); if (p) return Object.assign(r, { icon: '🏢', t: 'O prédio', s: `${nome(p)} · ${sou(G, p, s) ? 'você está na prancheta' : p.g ? X.G[p.g.k].n : p.ev === G.year ? 'tem novidade' : 'os vizinhos'}`, busca: 'prédio condomínio síndico portaria elevador vizinhos rua assembleia república', fn: () => UI().push(view(null)) }); if (naRep(G, s)) r.s = 'Quem divide o apê com você e os vizinhos'; if (s.rp || s.p.length) r.fn = () => { const f = BZ.view(null); UI().push(() => { const z = f(); z.items = (z.items || []).concat(outros(G, null), extras(G)); return z; }); }; return r; }; }
  // a assembleia antiga (adults.js): quem se elege nela assume a prancheta daqui
  const e = B.EVENTS.find(x => x.id === 'a_assembleia_condominio'); if (e && e.choices) { const s0 = e.setup; e.setup = function (G) { const p = entra(G); if (p && (p.si === -1 || G.year - p.as < 2)) return null; return s0 ? s0.apply(this, arguments) : {}; }; const f0 = e.choices[0].fx; e.choices[0].fx = function (G) { const r = f0.apply(this, arguments); try { const p = entra(G); if (p) { p.as = G.year; if (B.flag('a_sindico') === G.year && r && r.t && !st(G).sd) return assume(G, p, r.t); } } catch (er) { console.error('predio eleito', er); } return r; }; }
});
// quem herda a vida e fica no mesmo endereço herda o prédio, com a guerra e a lei
B.on('newLife', (G, leg, old) => {
  G.ap = null; onde = null; const s = st(G); if (!leg || !old || !old.ap || !Array.isArray(old.ap.p)) return; const a = old.ap.p.find(p => p.y1 == null), k = a && chave(G); if (!a || !k || a.co !== G.country || !(k === a.k || (k[0] === 'p' && a.k[0] !== 'f')) || !ehPredio(G)) return;
  const p = JSON.parse(JSON.stringify(a)); p.k = k; delete p.inf; delete p.vo; if (p.g) { delete p.g.cr; delete p.g.mu; } p.m.forEach(m => { m.a = Math.min(2, m.a || 0); delete m.fx; delete m.nb; }); if (p.si === -1) p.si = -2; p.rg.forEach(r => { if (r.eu) { delete r.eu; } }); s.p.push(p);
}, 82);
// na despedida
B.DEATH.push({ id: 'ap', order: 59, sub: () => 'o prédio', html: G => { try {
  const s = G.ap; if (!s) return ''; const L = [], l = s.lei, c = s.cr; if (l) L.push(`A Lei ${l.F} continua valendo no ${l.N}: ${X.LEI[l.v].a.charAt(0).toLowerCase() + X.LEI[l.v].a.slice(1)}. O motivo se perdeu, e a lei ficou.`);
  if (c && c.k && !c.f) { const p = s.p && s.p.find(q => q.inf); if (p && p.g && p.g.cr) L.push(T('A {gn} continua {nN}, desde {y0}. Ninguém nunca descobriu quem começou. Você tinha {i} anos.', { gn: X.G[c.k].n, N: predioN(nome(p)), y0: c.y, i: c.i })); }
  return L.length ? `<div class="bz-d"><h3>O prédio</h3>${L.map(t => `<p>${esc(t)}</p>`).join('')}</div>` : '';
} catch (e) { console.error('predio fim', e); return ''; } } });

B.css(`
.ap-c{aspect-ratio:360/384;background:#2a3566}
.ap .bz-t button{border-radius:6px}
.ap .bz-t button.on{box-shadow:inset 0 0 0 3px #fff,0 0 0 2px rgba(35,18,46,.7)}
.ap-n{display:inline-block;margin-left:4px;padding:1px 8px;border-radius:9px;background:var(--bg2);color:var(--tx2);font:600 14px/1.5 var(--f-t)}
.ap-s{border-radius:12px;overflow:hidden;line-height:0;margin:0 0 10px}.ap-s svg{width:100%;height:auto;display:block}.ap-s+p{margin:0}
@media(orientation:landscape) and (max-height:500px){.ap{grid-template-columns:calc((97vh - 76px)*.94) minmax(0,1fr)}}
`);
AP._t = { passa, entra, POR, ficha, bate, assume, emRep, nome, V }; // para testes
})();
