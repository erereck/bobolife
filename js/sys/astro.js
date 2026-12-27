/* BoboLife — astro (prefixo aa_, estado G.aa): o motor. Quem já é famoso ganha assunto dos 35 aos 80.
   Textos das linhas em astro_txt.js, cenas em astro_cenas.js. Carrega depois de fama.js e das carreiras, antes de ese.js.

   · Popups: nenhum a mais. Uma cena só sai no lugar de um popup de qualquer pessoa (carteira na calçada, torneio do bairro), nunca de saga, família ou carreira.
     Divide a vez com fama.js: no máximo uma cena das duas por ano. Popup adiado volta outro ano; popup morno (FA.MORNO) conta como visto.
   · Linhas: entram no lugar de uma linha que se repete (manchete genérica do jornal, frase que esta vida já leu) ou num ano magro. Nunca no ano em que
     fama.js já escreveu, e no máximo uma a cada dois anos, quase sempre.
   · Sorteio próprio (semSorte): as outras contas do ano não mudam.

   G.aa = { r: semente, c: { cena: { y: ano, v: escolha, ...o que a cena guardou } }, l: { linha: ano }, ly/py: ano da última linha e da última cena } */
'use strict';
(function () {
const B = window.B, AA = B && B.sys && B.sys.astro, X = AA && AA.X, FA = B && B.sys && B.sys.fama;
if (!X || !FA || !FA.st) return;
const g2 = (p, m, f) => (p && p.g === 'f' ? f : m);
const hash = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };

// ======================================================================
// ESTADO E SORTEIO PRÓPRIO
// ======================================================================
const st = G => {
  const s = G.aa && typeof G.aa === 'object' ? G.aa : (G.aa = {});
  if (!(s.r >= 0)) s.r = hash(G.me.first + ':' + G.birthYear + ':astro');
  for (const k of ['c', 'l']) if (!s[k] || typeof s[k] !== 'object') s[k] = {};
  return s;
};
AA.st = st;
let dentro = false;
const semSorte = fn => {
  const G = B.G; if (dentro || !G) return fn();
  const s = st(G), r0 = Math.random; let a = s.r;
  Math.random = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  dentro = true;
  try { return fn(); } finally { Math.random = r0; dentro = false; s.r = a >>> 0; }
};

// ======================================================================
// OS FATOS DA VIDA
// ======================================================================
const DE = 35, ATE = 80;
const famoso = G => !!(G && G.fa && G.fa.y0);
const vale = G => !!(G && G.me && !G.dead && !G.prison && !G.royal && !B.away());
const PERTO = ['mae', 'pai', 'irmao', 'conjuge', 'filho', 'melhoramigo', 'namorado', 'noivo', 'avo', 'neto', 'padrasto'];
const luto = G => G.npcs.some(p => p && !p.alive && p.deathYear === G.year && PERTO.includes(p.rel));
const alguem = (G, g, pais) => { const c = pais || G.country, s = B.takenNames ? B.takenNames(true) : new Set(); g = g || (B.chance(0.5) ? 'm' : 'f'); let n = B.firstName(g, c); for (let i = 0; i < 60 && s.has(n); i++) n = B.firstName(g, c); return { n, g }; };
const no = l => (/^(Arena|Vila|Ilha|Fonte|Toca|Casa)\b/.test(l) ? 'na ' : 'no ') + l;
const ativa = (G, k) => { const c = G.career || {}; return k === 'fb' ? !!(c.fb && c.fb.stage === 'pro') : k === 'mu' ? !!(c.music && !c.music.kid) : k === 'pl' ? !!(c.pol && c.pol.office) : k === 'tb' ? !!G.tube : k === 'cn' ? !!(c.act && G.year - (c.act.last || 0) <= 3) : false; };
const futebol = G => {
  const f = G.career && G.career.fb, S = G.ft; if (!f || !S || !['pro', 'aposentado'].includes(f.stage)) return null;
  const T = {}; for (const h of S.hs || []) T[h.c] = (T[h.c] || 0) + (h.j || 0);
  const id = Object.keys(T).sort((a, b) => T[b] - T[a])[0] || S.cid; let c = null; try { c = B.sys.futebol.club(id); } catch (e) { /* clube antigo */ }
  const gb = S.gb && S.gb.r && S.gb.y ? { r: (S.gb.ra ? S.gb.ra + ' ' : '') + S.gb.r, y: S.gb.y } : null; // com artigo: “contra o Uruguai”
  return { cl: c ? c.s : f.club, st: c && c.st, no: c && c.st ? no(c.st) : 'no estádio', num: S.num || 0, pos: S.pos, an: f.seasons || 1, gb, y1: f.stage === 'aposentado' ? S.fim || S.dsp || G.year : 0, cp: S.cp && S.cp.fim ? S.cp.y : 0, pro: f.stage === 'pro' };
};
const musica = G => {
  const M = B.sys.musica, m = G.career && G.career.music; let f = null; try { f = M && M.famosa ? M.famosa(G) : null; } catch (e) { /* sem catálogo */ }
  let t = ''; try { t = f ? M.tit(f) : ''; } catch (e) { /* sem título */ } return { t, y: f && f.l ? f.l : G.year, on: !!(m && !m.kid) };
};
const cinema = G => {
  let L = []; try { L = B.sys.cinema.obras(G).filter(w => w.papel !== 'figuração' && w.papel !== 'direção' && w.q >= 0 && w.ano < G.year); } catch (e) { /* sem filmografia */ }
  if (!L.length) return null; L = L.slice().sort((a, b) => b.q - a.q); // a primeira é a mais falada
  return { L, b: L.find(w => w.papel === 'protagonista') || null, v: L.find(w => /^vil/.test(w.papel) && w.ano >= G.year - 25) || null };
};
const ctx = AA.ctx = G => {
  const s = st(G), z = FA.st(G), cs = (z.cs || []).filter(k => k !== 'mk'), x = { G, s, cs, o: B.o(), nome: G.me.first, px: Math.max(z.px || 0, G.fame || 0), n: G.year - (z.y0 || G.year), tem: k => cs.includes(k), at: k => ativa(G, k) };
  x.fb = x.tem('fb') ? futebol(G) : null; x.mu = x.tem('mu') ? musica(G) : null; x.cn = x.tem('cn') ? cinema(G) : null;
  x.pl = x.tem('pl') ? { of: z.of || 'vereador', ex: !ativa(G, 'pl') } : null;
  x.tb = x.tem('tb') ? { n: (G.tube && G.tube.name) || 'o seu canal', y: (G.tube && G.tube.born) || z.y0, on: !!G.tube } : null;
  return x;
};
AA.alguem = alguem; AA.g2 = g2;
// marca o que a cena deixou para depois
AA.fica = (k, v, mais) => { const G = B.G; st(G).c[k] = Object.assign({ y: G.year, v }, mais || {}); };

// ======================================================================
// AS LINHAS
// ======================================================================
const linhas = x => {
  const s = x.s, G = x.G, L = [];
  for (const k in X.ECO) { const d = X.ECO[k], c = s.c[d.de]; if (s.l[k] || !c || G.year - c.y < d.n || (d.v && !d.v.includes(c.v)) || (d.dp && !s.l[d.dp])) continue; L.push({ k, p: 5, c: d.c, t: () => { x.d = c; x.n = G.year - c.y; return d.t(x); } }); }
  for (const k in X.DUO) {
    const d = X.DUO[k], q = d[0]; if (s.l[k] || (q === 3 ? x.cs.length < 3 : !q.every(z => x.tem(z)))) continue;
    if (Array.isArray(q) && ((q.includes('fb') && !x.fb) || (q.includes('cn') && !x.cn))) continue;
    try { if (d[2] && !d[2](x)) continue; } catch (e) { continue; } L.push({ k, p: 4, t: () => d[1](x) });
  }
  const ge = Object.keys(s.l).filter(k => /^ge/.test(k)).length >= 3; // as que servem a qualquer famoso: três por vida, para a próxima vida ter outras
  for (const k in X.SO) { const d = X.SO[k]; if (s.l[k] || (ge && /^ge/.test(k)) || (d.dp && !(s.l[d.dp] && G.year - s.l[d.dp] >= (d.n || 1)))) continue; let ok = false; try { ok = d.c(x); } catch (e) { console.error('astro linha', k, e); } if (ok) L.push({ k, p: d.dp ? 4 : /^ge/.test(k) ? 1.3 : 2, t: () => d.t(x) }); }
  return L;
};
AA.linhas = linhas;
// primeiro a família da frase (o que volta, duas carreiras, uma só), depois a menos vista nas últimas vidas
const sorteia = L => { const p = B.pickW(L, z => z.p).p, M = L.filter(z => z.p === p), id = B.fresco ? B.fresco('aa_ln', M.map(z => z.k)) : B.pick(M).k; return M.find(z => z.k === id) || M[0]; };
B.on('afterYear', G => {
  if (!G || G.dead || !famoso(G) || !vale(G) || G.me.age < DE - 1 || luto(G)) return;
  try { semSorte(() => {
    const s = st(G); if ((G.fa.ly === G.year) || s.ly === G.year || (s.ly && G.year - s.ly < 3 && B.chance(0.75))) return;
    const b = G.log[G.log.length - 1]; if (!b || b.age !== G.me.age) return;
    const faz = s.ly ? G.year - s.ly : 9, i = vaga(G, b, faz); if (i < 0 && b.items.length > (faz >= 4 ? 7 : 4)) return;
    const L = linhas(ctx(G)); if (!L.length) return; const z = sorteia(L), t = z.t(); s.l[z.k] = G.year; if (!t) return;
    if (i >= 0) b.items.splice(i, 1);
    s.ly = G.year; B.log(t, z.c || ''); const nv = b.items[b.items.length - 1]; if (nv && nv.t === t) nv.aa = 1; /* o corte do ano cheio (longas.js) tira outra */
  }); } catch (e) { console.error('astro linha', e); }
}, 97); // depois que o diário soltou o que cabia (95) e antes de arrumar a ordem (1000)
// a linha que cede o lugar: a que esta vida já leu, sem dinheiro nem notícia de ninguém; na falta dela, a manchete genérica do jornal
const FIXA = /R\$|morr|falec|enterr|nasceu|diagnostic|contato se perdeu|eleit|coroad|campe|→|inscritos|seguidor/i, SO_COR = /^(📰|Você sonhou|🏚️|📝|Bodas|\d+ anos (de casamento|juntos)|No Hotel)/;
const enx = t => String(t).replace(/<[^>]*>/g, '').replace(/[\d.,]+/g, '#').replace(/[^\p{L}#]/gu, '').slice(0, 80);
const vaga = (G, b, faz) => {
  const c = b.items.map((it, i) => [it, i]).filter(([it]) => it && typeof it.t === 'string' && !it.k && !it.f && !it.lg && !it.nr && !/big|good|bad/.test(it.c || '') && !FIXA.test(it.t) && SO_COR.test(it.t.replace(/<[^>]*>/g, '')));
  if (!c.length) return -1;
  const ja = new Set(); for (const o of G.log) if (o !== b) for (const it of o.items || []) if (it && typeof it.t === 'string') ja.add(enx(it.t));
  const r = c.find(([it]) => ja.has(enx(it.t))); if (r) return r[1];
  const j = c.find(([it]) => /^📰 O Diário|^📰 [^:]{3,40}: "/.test(it.t)); if (j && B.chance(0.7)) return j[1];
  const n = faz >= 3 && c.find(([it]) => /^(📰|📝)/.test(it.t) && !/gripe|virose|v[ií]rus|crise|guerra|greve|infla|preço/i.test(it.t)); return n ? n[1] : -1; // faz tempo que a fama não aparece: vale a notícia do mundo
};
// quem jogou uma Copa não assiste à seguinte como qualquer um (chamado por copa.js)
AA.copa = G => {
  try {
    if (!G || !G.career || !G.career.fb || G.career.fb.stage !== 'aposentado' || !(G.career.fb.caps > 0)) return '';
    const x = { G, fb: futebol(G), o: B.o() }; if (!x.fb || !x.fb.cp || !x.fb.y1 || x.fb.y1 >= G.year) return '';
    return B.freshPick('aa_copa', X.COPA)(x);
  } catch (e) { console.error('astro copa', e); return ''; }
};

// ======================================================================
// AS CENAS, E A VAGA QUE ELAS OCUPAM
// ======================================================================
const CN = AA.CN = {};
AA.cena = (id, d) => { const c0 = d.cond || (() => true); CN[id] = B.ev(Object.assign({ min: DE, max: ATE, p: 0 }, d, { id: 'aa_' + id, cond: G => vale(G) && famoso(G) && c0(G, ctx(G)) })); CN[id].aaP = d.peso || 1; };
const usados = (() => { const s = new Set(), S = B.sys.saga && B.sys.saga.X; if (S) for (const T of ['F', 'PE']) for (const k in S[T] || {}) for (const w of S[T][k].w || []) s.add(w[0]); return s; })();
// popup de qualquer pessoa: sorteio solto do dia a dia. Família, casal, turma, sagas e carreiras ficam de fora
const QUALQUER = /^(rz|md|a|gr|hm|pt|cr|ol|hb|tr|ya|tp|x|w|ph|bz|ci|hol|wk)_/, NUNCA = /^(md_hosp|md_pais|hm_casa|a_heranca|a_burnout|a_checkup|x_mandato|x_novela|x_show|x_feat|x_debate|x_publi|tr_cidadania|tr_vi)/;
const daQualquer = e => FA.MORNO.has(e.id) || (e.p > 0 && e.p < 0.3 && !e.urg && QUALQUER.test(e.id) && !NUNCA.test(e.id) && !usados.has(e.id) && !(B.sys.ese && B.sys.ese.EV && B.sys.ese.EV[e.id]));
const prontas = AA.prontas = G => Object.values(CN).filter(e => G.evDone[e.id] == null && G.me.age >= e.min && G.me.age <= e.max && (() => { try { return e.cond(G); } catch (er) { console.error('astro cond', e.id, er); return false; } })());
const escolhe = G => {
  const s = st(G), ha = Math.min(s.py == null ? 9 : G.year - s.py, G.fa.py == null ? 9 : G.year - G.fa.py);
  if (ha < 1 || Math.random() > (ha >= 4 ? 0.95 : ha === 3 ? 0.8 : ha === 2 ? 0.55 : 0.25)) return null;
  let L = prontas(G); if (Object.values(CN).filter(e => e.aaP === 1 && G.evDone[e.id] != null).length >= 6) L = L.filter(e => e.aaP > 1); if (!L.length) return null; // seis cenas gerais por vida
  const p = B.pickW(L, e => e.aaP).aaP, M = L.filter(e => e.aaP === p), id = B.fresco ? B.fresco('aa_cn', M.map(e => e.id)) : B.pick(M).id;
  return M.find(e => e.id === id) || M[0];
};
const fire0 = B.fireEvent;
B.fireEvent = function (e, force) {
  const G = B.G;
  if (e && e.choices && !force && !e.chain && famoso(G) && G.me.age >= DE && G.me.age <= ATE && vale(G) && !luto(G) && daQualquer(e)) {
    let z = null; try { z = semSorte(() => escolhe(G)); } catch (er) { console.error('astro vaga', er); }
    if (z && semSorte(() => fire0.call(B, z, true))) { if (FA.MORNO.has(e.id)) G.evDone[e.id] = G.me.age; const s = st(G); s.py = G.year; return true; }
  }
  return fire0.apply(this, arguments);
};
AA._ = { semSorte, sorteia, daQualquer, futebol, musica, cinema, luto };
})();
