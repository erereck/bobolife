/* BoboLife — Festas da vida adulta (prefixo fe_, estado G.fe).
   Aniversários redondos (18, 21, 30, 40, 50, 60, 70, 80, 90, 100) com convidados de verdade: o par, a família viva,
   a turma de amigos (amizades.js), os colegas da firma (trampo.js), o vizinho (home.js) e a turma da praça (senior.js).
   No ano redondo: uma linha no diário e a tela "Minha festa" em Ações (churrasco na laje, barzinho, festa temática,
   viagem em vez de festa, jantar pequeno ou deixar passar). Raramente, festa surpresa organizada pelo par ou pela turma.
   Dos 80 em diante, quem organiza é a família. Preso: bolo na visita. Em Marte: cupcake desidratado. Morando fora:
   amigos de lá e chamada de vídeo. Realeza: baile no palácio. Luto no ano: sugere não fazer festa.
   Outras festas: chá de casa nova (casa própria nova), despedida quando você se muda (cidades.js e emigrar),
   festa de aposentadoria (career.js/emprego.js) e o registro do chá revelação (gravidez.js) e da festa em casa (home.js).
   Tela "Minhas festas" na ficha: as festas, quem nunca falta e a mais memorável.
   Popups: só a festa surpresa dos 21 (fora de ano de Retrospectiva e com o ano vazio); o resto é diário e tela.
   Wrappers em tempo de execução (nenhum arquivo do núcleo foi editado): B.sys.home.doParty e .sync,
   B.sys.acts.emigrate, B.sys.career.retire, B.sys.gravidez.cha e o cond de eventos de aniversário que esta tela
   substitui (hol_niver_18…100, ol_aniversario_80, sn_niver90) ou que não combinam com o ano redondo. */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
const FE = B.sys.festas = {};
// ajustes de teste (QA): surp = chance da festa surpresa no ano redondo
FE.knob = {};
const UI = () => B.ui;

// ======================================================================
// UTILIDADES
// ======================================================================
const P = x => B.price(x);
const R$ = v => B.fmt(v);
const S = (k, d) => B.stat(k, d);
const F = p => B.first(p);
const o = () => B.o();
const g = (m, f) => B.g(m, f);
const gp = (p, m, f) => B.gp(p, m, f);
const ele = p => gp(p, 'ele', 'ela');
const Ele = p => gp(p, 'Ele', 'Ela');
const dele = p => gp(p, 'dele', 'dela');
const oP = p => gp(p, 'o', 'a');
const de = p => gp(p, 'do', 'da') + ' ' + F(p);
const esc = s => B.esc(String(s ?? ''));
const cap = s => B.cap(String(s || ''));
const one = a => (a && a.length ? B.pick(a) : null);
const lista = a => (a.length <= 1 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1]);
const uniq = arr => arr.filter((p, i) => p && arr.indexOf(p) === i);
const fem = arr => arr.length > 0 && arr.every(p => p && p.g === 'f');
const NUM = ['nenhum', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez'];
const NUMF = ['nenhuma', 'uma', 'duas', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez'];
const nW = (n, f) => (n >= 0 && n <= 10 ? (f ? NUMF : NUM)[n] : String(n));
const BRp = G => (G.country || 'BR') === 'BR';
const firstSent = t => { const s = String(t || '').replace(/^\S*[\u{1F300}-\u{1FAFF}\u2600-\u27BF]\uFE0F?\s*/u, ''); const m = /^(.{20,220}?[.!?])(\s|$)/.exec(s); return m ? m[1] : s.slice(0, 200); };
const roundTo = (v, n = 10) => Math.round(v / n) * n;
const minAge = (arr, a) => arr.filter(p => (p.age || 0) >= a);

// "sua mãe Rosa", "seu irmão Léo", "sua namorada Ana"
const quem = p => `${gp(p, 'seu', 'sua')} ${B.relName(p).toLowerCase()} ${F(p)}`;
const Quem = p => cap(quem(p));
const PAR = ['namorado', 'noivo', 'conjuge'];
const AMIG = ['amigo', 'melhoramigo'];
const isPar = p => !!p && PAR.includes(p.rel);

// ======================================================================
// IDADES REDONDAS
// ======================================================================
const REDONDAS = [18, 21, 30, 40, 50, 60, 70, 80, 90, 100];
const redonda = a => REDONDAS.includes(a);
FE.REDONDAS = REDONDAS;

// ======================================================================
// ESTADO — G.fe (criado sob demanda; saves antigos não têm)
//   h: festas [{ y ano, a idade, k tipo (niver|casa|desp|apos|cha), t estilo, nm nome, x destaque, n convidados, g [ids], s nota }]
//   g: { id: presenças } · u: frases já usadas · R: { a, y, k: aberto|feito|pulou|prisao|marte, l: luto } (o aniversário redondo do ano)
//   hm/hmY: casa própria vista e o ano em que ela mudou · hw: casas já inauguradas · cy/ct: cidade e país vistos
//   pop: ano do último popup do pacote
// ======================================================================
const st = (G = B.G) => {
  if (!G) return { h: [], g: {}, u: {}, hw: [] };
  let s = G.fe;
  if (!s || typeof s !== 'object') { s = G.fe = { v: 1, hm: G.home || null, cy: G.city || null, ct: G.country || null }; }
  if (!Array.isArray(s.h)) s.h = [];
  if (!Array.isArray(s.hw)) s.hw = [];
  for (const k of ['g', 'u']) if (!s[k] || typeof s[k] !== 'object' || Array.isArray(s[k])) s[k] = {};
  return s;
};
FE.st = st;

// variações sem repetir na mesma vida (guarda só os índices)
const vary = (key, arr, c) => {
  const s = st(), u = Array.isArray(s.u[key]) ? s.u[key] : (s.u[key] = []);
  const ok = [];
  arr.forEach((f, i) => { let t = null; try { t = typeof f === 'function' ? f(c) : f; } catch (e) { console.error('fe texto', key, e); t = null; } if (t && typeof t === 'string') ok.push([i, t]); });
  if (!ok.length) return null;
  let fr = ok.filter(x => !u.includes(x[0]));
  // acabaram as frases: recomeça, mas sem repetir a última usada
  if (!fr.length) { const last = u[u.length - 1]; s.u[key] = u.filter(i => !ok.some(x => x[0] === i)); fr = ok.length > 1 ? ok.filter(x => x[0] !== last) : ok; }
  const v = B.fresco ? B.fresco('fe_' + key, fr.map(x => x[0])) : null, [i, t] = fr.find(x => x[0] === v) || B.pick(fr);
  s.u[key].push(i);
  return t;
};

const registra = (G, e) => {
  const s = st(G);
  const ent = { y: e.y != null ? e.y : G.year, a: e.a != null ? e.a : G.me.age, k: e.k || 'niver', t: e.t || 'festa', nm: e.nm || 'Festa', x: e.x || '', n: e.n | 0, g: (e.g || []).slice(0, 10), s: Math.round(e.s || 0) };
  s.h.push(ent);
  if (s.h.length > 40) s.h.splice(0, s.h.length - 40);
  for (const id of ent.g) s.g[id] = (s.g[id] | 0) + 1;
  return ent;
};

// ======================================================================
// QUEM É QUEM
// ======================================================================
const royalOn = G => !!(B.sys.royal && B.sys.royal.active && B.sys.royal.active(G));
const TRv = () => B.sys.travel || null;
const fora = G => { const T = TRv(); try { if (T && T.abroad) return !!T.abroad(G); } catch (e) { } return !BRp(G); };
const nasceu = G => { const T = TRv(); try { if (T && T.born) return T.born(G); } catch (e) { } return 'BR'; };
const cName = k => (B.COUNTRIES && B.COUNTRIES[k] && B.COUNTRIES[k].name) || 'sua terra';
const noP = k => { const T = TRv(); try { if (T && T.noP) return T.noP(k); } catch (e) { } return 'em ' + cName(k); };
const doP = k => { const T = TRv(); try { if (T && T.doP) return T.doP(k); } catch (e) { } return 'de ' + cName(k); };
const LINGUA = { pt: 'português', en: 'inglês', es: 'espanhol', ja: 'japonês', it: 'italiano', fr: 'francês', de: 'alemão', ko: 'coreano', bo: 'bobonês' };
const lingua = k => LINGUA[(B.COUNTRIES && B.COUNTRIES[k] && B.COUNTRIES[k].lang) || 'pt'] || 'a língua de lá';
const emCid = c => { const CD = B.sys.cidades; try { if (CD && CD.em) return CD.em(c); } catch (e) { } return 'em ' + c; };
const deCid = c => { const CD = B.sys.cidades; try { if (CD && CD.de) return CD.de(c); } catch (e) { } return 'de ' + c; };
const juv = G => !!G.prison && (G.me.age < 18 || /Socioeducativo/.test(G.prison.name || ''));

// família viva e presente (pai ausente não conta)
const FAM_ALL = ['mae', 'pai', 'irmao', 'avo', 'tio', 'primo', 'sobrinho', 'filho', 'neto', 'sogro', 'cunhado', 'genro', 'enteado', 'padrasto'];
const FAM_PERTO = ['mae', 'pai', 'irmao', 'filho', 'neto', 'avo'];
const familia = (rels = FAM_ALL) => B.npcs(rels).filter(p => !p.away);
const aqui = (G, p) => B.sys.home.perto(G, p); // está no mesmo país que você (home.js)
const famAqui = G => familia().filter(p => aqui(G, p));
const pais = () => B.parents().filter(p => !p.away);
const paisW = ps => (ps.length > 1 ? (ps.every(p => p.rel === 'mae') ? 'Suas mães' : 'Seus pais') : ps.length ? (ps[0].rel === 'mae' ? 'Sua mãe' : ps[0].rel === 'pai' ? 'Seu pai' : gp(ps[0], 'Seu padrasto', 'Sua madrasta')) : 'A família');
const paisM = ps => paisW(ps).replace(/^./, x => x.toLowerCase());
const dosPais = ps => 'd' + (/^su/.test(paisM(ps)) ? 'a' : 'o') + (ps.length > 1 ? 's ' : ' ') + paisM(ps); // "dos seus pais", "da sua mãe"

// a turma de amigos (amizades.js): quem está perto e quem mora longe (esse manda áudio)
const ART = { 'Canadá': 'o', 'Japão': 'o', 'Chile': 'o', 'Uruguai': 'o', 'México': 'o', 'Irlanda': 'a', 'Austrália': 'a', 'Alemanha': 'a', 'Itália': 'a', 'Argentina': 'a', 'Espanha': 'a', 'França': 'a', 'Inglaterra': 'a', 'Rio de Janeiro': 'o', 'Recife': 'o', 'Porto': 'o', 'Cairo': 'o' };
const emL = l => (ART[l] === 'o' ? 'no ' : ART[l] === 'a' ? 'na ' : 'em ') + l;
const deL = l => (ART[l] === 'o' ? 'do ' : ART[l] === 'a' ? 'da ' : 'de ') + l;
// onde/de onde: "em Lisboa" / "de Lisboa"; fuso: se mora em outro país (o áudio chega de madrugada)
const turma = (G, ref) => {
  const s = G.am;
  if (!s || !s.nm || !Array.isArray(s.ids)) return { nm: null, perto: [], longe: [], onde: () => 'longe', deOnde: () => 'de longe', fuso: () => false };
  const ms = s.ids.map(id => B.npc(id)).filter(p => p && p.alive && AMIG.includes(p.rel));
  const lg = s.lg && typeof s.lg === 'object' ? s.lg : {};
  const r = ref || { city: G.city, country: G.country };
  const euLonge = !!(s.cid && (r.country !== s.ct || r.city !== s.cid)), euFora = !!(s.ct && r.country !== s.ct);
  const perto = euLonge ? [] : ms.filter(p => !lg[p.id]);
  const longe = ms.filter(p => euLonge || lg[p.id]);
  const onde = p => (lg[p.id] && lg[p.id][0] ? emL(lg[p.id][0]) : euLonge && s.cid ? emCid(s.cid) : 'longe');
  const deOnde = p => (lg[p.id] && lg[p.id][0] ? deL(lg[p.id][0]) : euLonge && s.cid ? deCid(s.cid) : 'de longe');
  const fuso = p => (lg[p.id] ? lg[p.id][1] === 1 : euFora);
  return { nm: s.nm, perto, longe, onde, deOnde, fuso, euLonge };
};
const NMt = nm => `“${nm}”`;
// colegas da firma (trampo.js) e a chefia
const colegas = G => { const t = G.tp; if (!G.job || !t || !t.firma || !Array.isArray(t.cast)) return []; return t.cast.map(id => B.npc(id)).filter(p => p && p.alive && ['colega', 'amigo', 'melhoramigo'].includes(p.rel) && p.job && !/^(Aposentad|Desempregad)/.test(p.job)); };
const chefe = G => (G.job && G.tp && G.tp.firma ? B.npcs('chefe')[0] || null : null);
// o vizinho (home.js): não é NPC, é um objeto do G.hm
const vizinho = G => {
  const H = B.sys.home; if (!H || !H.where) return null;
  let w = null; try { w = H.where(G); } catch (e) { return null; }
  if (w !== 'casa' && w !== 'aluguel') return null;
  const nb = G.hm && G.hm.nb; if (!nb || !nb.first) return null;
  let nm = nb.first; try { nm = (H.nbName && H.nbName()) || nb.first; } catch (e) { }
  return { nb, nm, g: nb.g, kind: nb.kind };
};
const vizW = v => (v.g === 'f' ? 'a vizinha' : 'o vizinho');
// turma da praça (senior.js), dos 60 em diante
const praca = G => { const SN = B.sys.senior; if (G.me.age < 60 || !SN || !SN.turma) return []; try { return SN.turma().filter(p => p && p.alive && !isPar(p)); } catch (e) { return []; } };
const seuDona = p => (p.age >= 55 ? (p.g === 'f' ? 'Dona ' : 'Seu ') : '') + F(p);
// amigos de lá (quem mora fora): amigos feitos no país atual
const amigosLa = G => B.friends().filter(p => aqui(G, p));
// bisnetos: o jogo só guarda o momento (old.js: "Virou bisavó: nasceu a Ana")
const bisnetos = G => (G.moments || []).map(m => /^Virou bisav[óô]: nasceu (o|a) (.+)$/.exec(m.t || '')).filter(Boolean).map(m => ({ g: m[1] === 'a' ? 'f' : 'm', n: m[2] }));

// luto: o par, os pais ou um filho morreram neste ano ou no anterior
const LUTO = ['conjuge', 'namorado', 'noivo', 'mae', 'pai', 'filho'];
const lutoDe = G => (G.npcs || []).filter(p => p && !p.alive && !p.away && LUTO.includes(p.rel) && typeof p.deathYear === 'number' && G.year - p.deathYear <= 1).sort((a, b) => b.deathYear - a.deathYear)[0] || null;
const falecido = p => (p.rel === 'mae' ? 'sua mãe' : p.rel === 'pai' ? 'seu pai' : p.rel === 'filho' ? `${gp(p, 'seu filho', 'sua filha')} ${F(p)}` : F(p));
FE.luto = lutoDe;

// ======================================================================
// CONVIDADOS
// ======================================================================
// quem vem, por estilo de festa: par, pais, família (all|perto|jovem), turma, amigos de fora da turma, colegas, vizinho, praça
const QUEM = {
  laje: { par: 1, fam: 'all', turma: 1, am: 3, col: 2, viz: 0.6, pr: 1, ext: [4, 12] },
  bar: { par: 1, fam: 'jovem', turma: 1, am: 3, col: 3, viz: 0, pr: 0, ext: [1, 5] },
  tema: { par: 1, fam: 'all', turma: 1, am: 3, col: 2, viz: 0.35, pr: 1, ext: [8, 22] },
  palacio: { par: 1, fam: 'all', turma: 1, am: 2, col: 0, viz: 0, pr: 0, ext: [150, 400] },
  jantar: { par: 1, fam: 'perto', turma: 0, am: 1, col: 0, viz: 0, pr: 0, ext: [0, 0] },
  familia: { par: 1, fam: 'all', turma: 0.6, am: 2, col: 0, viz: 0.7, pr: 1, ext: [5, 15] },
  surpresa: { par: 1, fam: 'perto', turma: 1, am: 3, col: 2, viz: 0.3, pr: 1, ext: [3, 10] },
  casa: { par: 1, fam: 'perto', turma: 1, am: 2, col: 1, viz: 1, pr: 0, ext: [2, 6] }
};
const vem = p => B.chance(B.clamp(0.55 + (p.bond ?? 50) / 150, 0.5, 0.97));
// lista de convidados: { par, fam: [], turma: [], tnm, longe: [], am: [], col: [], chefe, viz, pr: [], video: [], n, ids }
// sim = false: só a lista provável (prévia da tela), sem sorteio de quem falta
const convidados = (G, k, sim = true) => {
  const q = QUEM[k] || QUEM.laje, abroad = fora(G), a = G.me.age;
  const c = { k, par: null, fam: [], turma: [], tnm: null, longe: [], am: [], col: [], chefe: null, viz: null, pr: [], video: [], ids: [] };
  const ok = p => !sim || vem(p);
  const par = B.partner();
  if (q.par && par) c.par = par;
  // família
  let fam = [];
  if (q.fam === 'all') fam = familia();
  else if (q.fam === 'perto') fam = familia(FAM_PERTO);
  else if (q.fam === 'jovem') fam = familia(['irmao', 'primo', 'cunhado']).filter(p => p.age >= 18 && Math.abs(p.age - a) <= 15);
  fam = fam.filter(p => p !== par);
  if (abroad) {
    // morando fora: a família fica na terra natal e entra por chamada de vídeo (filhos menores moram com você)
    const comigo = fam.filter(p => aqui(G, p));
    c.video = fam.filter(p => !comigo.includes(p) && ['mae', 'pai', 'irmao', 'avo', 'filho', 'neto'].includes(p.rel)).slice(0, 6);
    fam = comigo;
  }
  c.fam = fam.filter(p => p.age < 18 || ok(p));
  // turma
  const T = turma(G);
  if (q.turma && T.nm && B.chance(q.turma >= 1 ? 1 : q.turma)) {
    c.tnm = T.nm; c.turma = T.perto.filter(ok); c.longe = T.longe.slice(0, 2);
  }
  // turma da praça (60+) e amigos de fora da turma
  const tIds = new Set(T.perto.concat(T.longe).map(p => p.id));
  const pr = q.pr ? praca(G).filter(p => !tIds.has(p.id)).slice(0, 3) : [];
  const prAll = new Set(praca(G).map(p => p.id));
  c.pr = pr.filter(ok);
  let am = B.friends().filter(p => aqui(G, p));
  am = am.filter(p => !tIds.has(p.id) && !prAll.has(p.id) && p !== par && (a >= 18 ? p.age >= 16 : true));
  am.sort((x, y) => (y.bond || 0) - (x.bond || 0));
  c.am = am.slice(0, q.am).filter(ok);
  // colegas
  if (q.col) { c.col = B.shuffle(colegas(G)).slice(0, q.col).filter(p => !c.am.includes(p) && !c.turma.includes(p) && ok(p)); const ch = chefe(G); if (ch && k === 'laje' && B.chance(sim ? 0.25 : 0)) c.chefe = ch; }
  // vizinho
  if (q.viz) { const v = vizinho(G); if (v && (!sim || B.chance(q.viz))) c.viz = v; }
  const all = uniq([c.par].concat(c.fam, c.turma, c.am, c.col, [c.chefe], c.pr));
  c.ids = all.map(p => p.id);
  c.named = all.length + (c.viz ? 1 : 0);
  const ext = q.ext || [0, 0];
  c.ext = sim ? B.rand(ext[0], ext[1]) : Math.round((ext[0] + ext[1]) / 2);
  if (k === 'palacio' || k === 'jantar' || k === 'familia') c.ext = Math.min(c.ext, k === 'palacio' ? 400 : 15);
  c.n = c.named + c.ext + 1;
  return c;
};
FE.convidados = convidados;

const PLURAL = { irmao: ['irmãos', 'irmãs'], avo: ['avós', 'avós'], tio: ['tios', 'tias'], primo: ['primos', 'primas'], sobrinho: ['sobrinhos', 'sobrinhas'], sogro: ['sogros', 'sogras'], cunhado: ['cunhados', 'cunhadas'], genro: ['genros', 'noras'], enteado: ['enteados', 'enteadas'], padrasto: ['padrastos', 'madrastas'] };
// texto de quem veio: "Ana, sua mãe Rosa, a turma “Os de Sempre” (Léo e Bia) e dois colegas da firma"
// grupos com mais de um nome vão entre parênteses, e "mais N parentes" fecha a lista (nada de "e ... e ... e")
// c.listed = quem aparece com nome no texto (os momentos só citam essas pessoas); sem = quem não entra (o organizador da surpresa)
const quemVeio = (c, sem) => {
  const ch = [], L = [];
  const nome = p => { L.push(p); return p; };
  if (c.par && c.par !== sem) ch.push(quem(nome(c.par)));
  const fam = c.fam.filter(p => p !== sem);
  const ps = fam.filter(p => p.rel === 'mae' || p.rel === 'pai');
  if (ps.length === 2) { ps.forEach(nome); ch.push(`${paisM(ps)} (${F(ps[0])} e ${F(ps[1])})`); }
  else if (ps.length) ch.push(quem(nome(ps[0])));
  const fl = fam.filter(p => p.rel === 'filho');
  if (fl.length === 1) ch.push(quem(nome(fl[0])));
  else if (fl.length > 1) { fl.forEach(nome); ch.push(`${fem(fl) ? 'suas filhas' : 'seus filhos'} (${lista(fl.map(F))})`); }
  const nt = fam.filter(p => p.rel === 'neto');
  if (nt.length === 1) ch.push(quem(nome(nt[0])));
  else if (nt.length > 1) ch.push(`${nW(nt.length, fem(nt))} ${fem(nt) ? 'netas' : 'netos'}`);
  // os outros parentes, agrupados por parentesco ("seus irmãos (Léo e Bia)", "suas noras (Ana e Lu)"); até 2 grupos com nome
  const outros = fam.filter(p => !['mae', 'pai', 'filho', 'neto'].includes(p.rel));
  const grupos = [];
  for (const p of outros) { const gr = grupos.find(x => x.rel === p.rel); if (gr) gr.ps.push(p); else grupos.push({ rel: p.rel, ps: [p] }); }
  let soltos = 0;
  grupos.forEach((gr, i) => {
    if (i >= 2) { soltos += gr.ps.length; return; }
    if (gr.ps.length === 1) { ch.push(quem(nome(gr.ps[0]))); return; }
    const ps3 = gr.ps.slice(0, 3); soltos += gr.ps.length - ps3.length; ps3.forEach(nome);
    const f = fem(ps3), pl = PLURAL[gr.rel];
    // nora e genro juntos: cada um com o seu nome ("seus genros" trocaria a nora por genro)
    const misto = ['genro', 'padrasto'].includes(gr.rel) && !f && ps3.some(p => p.g === 'f');
    ch.push(pl && !misto ? `${f ? 'suas' : 'seus'} ${pl[f ? 1 : 0]} (${lista(ps3.map(F))})` : lista(ps3.map(quem)).replace(/ e /g, ', '));
  });
  if (c.tnm && c.turma.length) { const tm = c.turma.filter(p => p !== sem); tm.forEach(nome); if (tm.length) ch.push(`a turma ${NMt(c.tnm)} (${lista(tm.map(F))})`); }
  const am = c.am.filter(p => p !== sem);
  if (am.length === 1) ch.push(quem(nome(am[0])));
  else if (am.length > 1) { am.forEach(nome); ch.push(`${fem(am) ? 'suas amigas' : 'seus amigos'} (${lista(am.map(F))})`); }
  if (c.col.length === 1) ch.push(`${F(nome(c.col[0]))} da firma`);
  else if (c.col.length > 1) ch.push(`${nW(c.col.length, fem(c.col))} colegas da firma`);
  if (c.chefe) ch.push(`até ${gp(c.chefe, 'o chefe', 'a chefe')} ${F(nome(c.chefe))}`);
  const pr = c.pr.filter(p => p !== sem);
  if (pr.length) { pr.forEach(nome); ch.push(`a turma da praça (${lista(pr.map(seuDona))})`); }
  if (c.viz) ch.push(`${vizW(c.viz)} ${c.viz.nm}`);
  if (soltos > 0) ch.push(soltos === 1 ? 'mais um parente' : `mais ${soltos} parentes`);
  c.listed = L;
  return ch;
};
// o número de pessoas inclui gente sem nome: a lista fecha a conta com "mais N pessoas"
const oResto = (n, k) => {
  if (!(n > 0)) return null;
  if (n === 1) return 'mais uma pessoa que ninguém soube dizer quem convidou';
  const N = nW(n, true);
  return k === 'palacio' ? vary('resto_p', [
    `mais ${N} pessoas, entre embaixadores, duques e gente que jurou ser prima da Coroa`,
    `mais ${N} pessoas, contando a corte, a imprensa e dois penetras de fraque`,
    `mais ${N} pessoas que o cerimonial anunciou uma por uma`
  ]) : vary('resto', [
    `mais ${N} pessoas, entre vizinhos e amigos de amigos`,
    `mais ${N} pessoas que vieram com alguém e ficaram até o fim`,
    `mais ${N} pessoas, das quais você conhecia metade`,
    `mais ${N} pessoas que souberam do bolo`
  ]);
};
const pess = n => (n === 1 ? 'uma pessoa' : `${n} pessoas`);
const comResto = (ch, n, k) => { const r = oResto(n, k); return lista(r ? ch.concat(r) : ch); };
// quem faltou: o amigo que mora longe manda áudio; a família de longe entra por vídeo
const quemFaltou = (c, G) => {
  const out = [];
  if (c.longe.length) {
    const f = c.longe[0], T = turma(G), min = B.rand(2, 7);
    out.push(vary('audio', [
      () => `${F(f)}, que mora ${T.onde(f)}, mandou um áudio de ${min} minutos cantando parabéns, e a festa parou pra ouvir no viva-voz.`,
      () => `${F(f)} mora ${T.onde(f)} e não pôde vir: mandou um áudio chorando, outro rindo e um terceiro pedindo pra guardarem um pedaço de bolo.`,
      () => `${cap(T.deOnde(f))}, ${F(f)} mandou um áudio de ${min} minutos que começou com "não vou chorar" e terminou chorando.`,
      () => T.fuso(f) ? `${F(f)} fez chamada de vídeo ${T.deOnde(f)}, de madrugada no fuso ${dele(f)}, e passou a festa apoiad${oP(f)} na garrafa de refrigerante, em cima da mesa.` : `${F(f)} fez chamada de vídeo ${T.deOnde(f)} e passou a festa inteira apoiad${oP(f)} na garrafa de refrigerante, em cima da mesa, dando palpite em tudo.`
    ], {}));
  }
  if (c.video.length) {
    const v = c.video, nm = v.length === 1 ? quem(v[0]) : lista(v.slice(0, 3).map(F));
    out.push(vary('video', [
      () => `A família apareceu numa chamada de vídeo: ${nm}${v.length > 3 ? ' e mais gente que não coube na tela' : ''}, todo mundo falando ao mesmo tempo e alguém sempre no mudo.`,
      () => `Na chamada de vídeo com a família, ${nm} ${v.length === 1 ? 'cantou' : 'cantaram'} parabéns com três segundos de atraso. Teve dois parabéns, e os dois valeram.`,
      () => `${v.length === 1 ? Quem(v[0]) + ' ligou' : 'A família ligou'} por vídeo na hora do bolo e pediu pra virar a câmera pra mesa "pra ver se tinha brigadeiro".`
    ], {}));
  }
  return out;
};

// ======================================================================
// MOMENTOS DA FESTA
// ======================================================================
// contexto c: G, a, k, cv (convidados), br, tema, ...; cada momento devolve texto ou null
const adultos = cv => uniq([cv.par].concat(cv.fam, cv.turma, cv.am, cv.col, cv.pr)).filter(p => p && p.age >= 14);
const MOM_DISC = [
  c => { const p = c.pai || c.mae; if (!p || c.a > 21) return null; return `${p.rel === 'pai' ? 'Seu pai' : 'Sua mãe'} pegou o microfone "só pra dizer duas palavras" e falou vinte minutos sobre responsabilidade, boleto e "na minha época". Terminou ${gp(p, 'emocionado', 'emocionada')}, e você também, um pouco.`; },
  c => { const p = c.pai || c.mae; if (!p || c.a > 21) return null; return `No discurso, ${p.rel === 'pai' ? 'seu pai' : 'sua mãe'} mostrou uma foto sua de fralda pra todo mundo e disse que "parece que foi ontem". Pra você, parece que foi ontem também: a vergonha.`; },
  c => { const p = c.pai || c.mae; if (!p || c.a <= 21 || c.a > 60) return null; return `${p.rel === 'pai' ? 'Seu pai' : 'Sua mãe'} fez o discurso de sempre: o dia em que você nasceu, com todos os detalhes (o hospital, o trânsito, a primeira fralda). Foi aplaudid${oP(p)} de pé.`; },
  c => { const p = c.pai || c.mae; if (!p || c.a <= 21 || c.a > 60) return null; return `${p.rel === 'pai' ? 'Seu pai' : 'Sua mãe'} pediu silêncio pro discurso, esqueceu o que ia dizer e improvisou: "eu tenho muito orgulho, e pronto". Foi o discurso mais curto e mais aplaudido da noite.`; },
  c => { const p = c.pai || c.mae; if (!p || c.a <= 60) return null; return `${p.rel === 'pai' ? 'Seu pai' : 'Sua mãe'}, aos ${p.age}, pediu o microfone e disse só: "ainda lembro de você pequenininh${o()}". Não sobrou ninguém sem lenço no salão.`; }
];
const MOM_TIA = [
  c => `${c.tia} exagerou no espumante, puxou um trenzinho que ninguém pediu e às ${c.dia ? 'quatro da tarde' : 'dez da noite'} estava cantando no karaokê com o microfone desligado.`,
  c => `${c.tia} tomou "só uma", depois "só mais uma", e passou o resto da festa contando pra todo mundo o seu apelido de infância.`,
  c => `${c.tia} bebeu além da conta e fez um brinde a você com o nome errado. Duas vezes. Na terceira acertou e foi ovacionada.`,
  c => `${c.tia} passou da conta no ponche e decidiu que era a hora certa de revelar quem quebrou o vaso da avó em ${c.G.year - c.a + 9}. Foi você.`
];
const MOM_BOLO = [
  c => `O bolo de ${c.andares} andares tombou no caminho da mesa. ${F(c.sv)} salvou o andar de cima com um mergulho de ${gp(c.sv, 'goleiro', 'goleira')}; o de baixo virou "pavê de emergência".`,
  () => 'O bolo chegou inclinado feito torre e, na hora do parabéns, desabou devagarinho, em câmera lenta. Todo mundo comeu de colher, direto da bandeja. Foi o melhor bolo da sua vida.',
  c => `Na hora de cortar o bolo, a faca encontrou isopor: era bolo cenográfico. O de verdade ficou esquecido na geladeira até ${c.dia ? 'o fim da tarde' : 'a hora de lavar a louça'}.`,
  c => `${F(c.sv)} quis tirar uma foto do bolo de cima, subiu numa cadeira de plástico, e a cadeira não quis. ${Ele(c.sv)} saiu ${gp(c.sv, 'inteiro', 'inteira')}; o bolo, nem tanto.`
];
const MOM_DJ = [
  c => `${F(c.dj)} assumiu a playlist e só tocou sofrência de quinze anos atrás. Na terceira música a pista lotou, e ninguém admitiu que sabia as letras.`,
  c => `A playlist ${de(c.dj)} tinha 400 músicas e 380 eram bregas. Você dançou todas, inclusive a do comercial de margarina.`,
  c => c.dia ? null : `${F(c.dj)} esqueceu a playlist e deixou tocando a rádio da madrugada. Às duas da manhã, a festa inteira cantava junto o jingle da loja de colchões.`,
  c => `${F(c.dj)} jurou que a playlist era "eclética": tinha pagode, axé, sertanejo e um forró que ninguém sabia de onde vinha. Foi o forró que fez a festa.`
];
const MOM_PARABENS = [
  c => `Na hora do parabéns teve tudo: "É pique, é pique", "é hora, é hora", "rá-tim-bum" e ${c.par && c.par.rel === 'conjuge' ? 'o "com quem será" (já respondido no cartório, mas cantaram mesmo assim)' : c.par ? `o "com quem será" com o nome ${de(c.par)} gritado em coro` : 'o "com quem será" com três nomes diferentes gritados ao mesmo tempo'}.`,
  () => 'O parabéns saiu em três tons diferentes e terminou no "É pique, é pique" mais demorado da história, com a festa batendo palma fora do ritmo.',
  c => `No "É pique, é pique", ${c.x ? F(c.x) : 'alguém'} puxou o "${B.me().first}, ${B.me().first}!" igual torcida de estádio, e o vizinho da esquina respondeu.`
];
// quem emigrou: duas línguas na mesma vela (ou a mesma língua com uma estrofe diferente)
const MOM_PARABENS_FORA = [
  c => c.lg === c.lb ? null : `Na hora do parabéns, metade cantou em ${c.lb} e metade em ${c.lg}. Terminaram juntos só no "viva", e mesmo assim desafinado.`,
  c => c.lg === c.lb ? null : `Os amigos de lá cantaram parabéns em ${c.lg}, e você puxou a versão ${c.born === 'BR' ? 'brasileira' : 'da sua terra'} em seguida. Ganhou quem cantou mais alto: você.`,
  c => c.lg !== c.lb ? null : 'Os amigos de lá cantaram o parabéns com uma estrofe a mais do que você conhecia. Você mexeu a boca, sorriu e torceu pra acabar.',
  c => c.lg !== c.lb ? null : 'O parabéns daqui tem a mesma música e outra letra no final. Você cantou a sua, eles cantaram a deles, e o "viva" saiu dobrado.'
];
// quem nasceu e festeja no mesmo país, fora do Brasil
const MOM_PARABENS_NAT = [
  () => 'O parabéns saiu em três tons diferentes e terminou com a festa inteira batendo palma fora do ritmo.',
  () => 'Na hora do parabéns, metade começou antes, metade começou depois, e a vela esperou todo mundo com muita paciência.',
  c => `${c.x ? F(c.x) : 'Alguém'} puxou o parabéns tão agudo que só o cachorro do vizinho acompanhou até o fim.`
];
const MOM_IDADE = {
  18: [
    c => `No meio da festa, alguém gritou "agora já pode ser ${g('preso', 'presa')}!" e todo mundo riu, menos ${c.mae ? 'sua mãe' : 'você'}.`,
    c => `Seu primeiro presente de adulto foi uma carteira vazia e um boleto de mentirinha embrulhado em papel de presente. A piada foi ${c.x ? de(c.x) : 'da turma'}, e você vai lembrar dela no primeiro boleto de verdade.`,
    () => 'Você mostrou o documento pra todo mundo da festa, inclusive pra quem não pediu. Maioridade é pra ser exibida.'
  ],
  21: [
    () => 'Alguém lembrou que, em certos países, a maioridade é aos 21. Você comemorou a sua pela segunda vez, por garantia.',
    c => ['bar', 'tema'].includes(c.k) ? `Aos 21, você descobriu que já não aguenta virar a noite como aos 18: às três da manhã estava ${g('cochilando sentado', 'cochilando sentada')} no sofá, com a coxinha na mão.` : null,
    () => 'Você ganhou uma coleção de canecas com o número 21 e nenhuma ideia do que fazer com 21 anos. As canecas, pelo menos, vieram com café.',
    c => `${c.x ? F(c.x) : 'Alguém'} pediu que você dissesse uma frase sábia sobre a vida adulta. Você disse "guardem a nota fiscal". Foi mais aplaudida do que merecia.`
  ],
  30: [
    () => 'Lá pela meia-noite bateu a crise dos 30: você fez um balanço da vida, em cima de uma cadeira de plástico. A conclusão foi "tá tudo bem" e mais um pedaço de bolo.',
    () => 'A crise dos 30 chegou na hora das velas: você olhou pro bolo e pensou "e agora?". Agora era cortar o bolo, e você cortou.',
    c => `${c.x ? F(c.x) : 'A turma'} te deu de presente um kit "crise dos 30": creme anti-idade, gel pra dor nas costas e um caderno escrito "metas (de novo)".`
  ],
  40: [
    c => `${c.x ? F(c.x) : 'Alguém'} te deu um "vale-${g('exame de próstata', 'mamografia')}" com laço de fita. A festa riu; você guardou o vale e, na segunda, marcou o exame.`,
    () => `A faixa dizia "A vida começa aos 40". Embaixo, alguém escreveu à caneta: "o check-up também". Você riu e, no dia seguinte, marcou ${g('o urologista', 'a mamografia')}.`,
    () => `Na roda dos quarentões, o assunto foi joelho, colesterol e ${g('o primeiro exame de próstata', 'a primeira mamografia')}. Você percebeu que virou adulto de verdade quando achou o assunto interessante.`
  ],
  50: [
    () => `A faixa dizia "${g('Cinquentão', 'Cinquentona')} e ${g('enxuto', 'enxuta')}". Você posou com ela a noite inteira e já reservou pra usar no Carnaval.`,
    c => `${c.x ? F(c.x) : 'Alguém'} fez as contas em voz alta: "meio século são mais de 18 mil dias, uns 6 mil dormindo". Você pediu pra descontar os que passou em fila de banco.`,
    () => `Você ganhou uma camiseta escrita "${g('cinquentão', 'cinquentona')}, mas com corpinho de 49". Vestiu na hora, por cima da roupa da festa.`
  ],
  60: [
    c => `${c.x ? F(c.x) : 'Alguém'} te entregou um kit de boas-vindas aos 60: carteirinha de meia-entrada, um vale-bingo e o folheto da hidroginástica. Você fingiu ofensa e guardou tudo ${g('no bolso', 'na bolsa')}.`,
    c => c.k === 'jantar' ? null : 'Teve discurso sobre "a terceira idade", e você corrigiu no microfone: "melhor idade, por favor, e com fila preferencial". Aplausos de pé (de quem ainda levanta rápido).',
    c => c.pr.length ? `A turma da praça, com ${seuDona(c.pr[0])} no comando, trouxe bolo de fubá e um baralho, "caso a festa ficasse parada". Não ficou.` : null
  ],
  70: [
    c => c.k === 'jantar' ? null : `Aos 70, você dançou mais que os jovens e foi ${g('o último', 'a última')} a sair da pista. O joelho só reclamou no dia seguinte, e baixinho.`,
    () => `Na hora das velas, você pediu ajuda "só pra ver se alguém se oferecia". Assoprou sozinh${o()}, de primeira, e ainda sobrou fôlego pra discursar.`
  ],
  80: [
    c => c.bis.length ? `A foto oficial teve quatro gerações: você no meio, ${c.bis[0].g === 'f' ? 'a bisneta' : 'o bisneto'} ${c.bis[0].n} no colo e alguém cortando a cabeça de todo mundo.` : null,
    c => c.nt.length >= 2 ? `Os netos fizeram um painel com fotos de todas as fases da sua vida. Teve foto ${g('de costeleta', 'de permanente')} que você jurava ter queimado.` : null,
    c => c.k === 'jantar' ? 'Você assoprou as 80 velinhas em parcelas, com a mesa toda torcendo como em final de campeonato. Na última, teve até grito de gol.' : 'Você assoprou as 80 velinhas em etapas, com plateia torcendo como em final de campeonato. Quando apagou a última, o salão veio abaixo.'
  ],
  90: [
    () => 'Não couberam 90 velas no bolo: veio um 9 e um 0. O detector de fumaça apitou mesmo assim, por respeito.',
    c => c.par && c.k !== 'jantar' ? `Você e ${F(c.par)} abriram a pista com uma valsa lenta. No meio, o tecladista emendou um forró, e ninguém mais segurou o salão.` : null,
    c => c.bis.length ? `${c.bis.length === 1 ? (c.bis[0].g === 'f' ? 'A bisneta' : 'O bisneto') + ' ' + c.bis[0].n : 'Os bisnetos'} ${c.bis.length === 1 ? 'te ajudou' : 'te ajudaram'} a soprar as velas e ${c.bis.length === 1 ? 'ganhou' : 'ganharam'} o primeiro pedaço de bolo por isso.` : null
  ],
  100: [
    c => `Um repórter do jornal “${c.jornal}” fotografou você assoprando as velas e perguntou o segredo de chegar aos 100. Você respondeu "${B.pick(['feijão, cochilo e não guardar rancor', 'não ter pressa pra nada', 'fofoca em dia', 'nunca recusar um pedaço de bolo'])}" e voltou pro bolo.`,
    c => `As 100 velas foram acesas por turnos, com um extintor de prontidão. Você apagou a última com a ajuda ${c.nt.length || c.cv.fam.some(p => p.rel === 'filho') ? 'de três gerações soprando junto' : 'do salão inteiro soprando junto'}.`
  ]
};
const MOM_VIZ = {
  fofoca: c => `${c.viz.nm}, ${vizW(c.viz)}, passou a festa anotando quem chegou, com quem e a que horas. Amanhã o bairro sabe.`,
  barulho: c => `${c.viz.nm}, ${vizW(c.viz)}, achou a festa silenciosa demais e trouxe a própria caixa de som. Ninguém pediu, todo mundo dançou.`,
  prest: c => `${c.viz.nm}, ${vizW(c.viz)}, passou metade da festa ajudando na churrasqueira e a outra metade lavando copo. Ninguém conseguiu impedir.`,
  sindico: c => `${c.viz.nm}, ${vizW(c.viz)}, passou a festa de olho no relógio: às ${c.dia ? 'seis' : 'dez'} em ponto lembrou da lei do silêncio e, quinze minutos depois, estava pedindo a receita do vinagrete.`
};
const MOM_COL = [
  c => `${F(c.col)}, da firma, tentou falar de trabalho ${c.dia ? 'antes da sobremesa' : 'às duas da manhã'} e foi ${gp(c.col, 'expulso', 'expulsa')} da roda com vaias.`,
  c => `${F(c.col)}, da firma, descobriu o seu apelido de infância e você já sabe que vai ouvir ele na próxima reunião.`,
  c => c.chefe ? `${cap(gp(c.chefe, 'o chefe', 'a chefe'))} apareceu, ficou exatos vinte minutos, elogiou o vinagrete e foi embora. Na segunda, comentou a festa na reunião.` : null
];
const MOM_TURMA = [
  c => `A turma ${NMt(c.cv.tnm)} fez uma retrospectiva com fotos suas antigas no telão. Teve foto que você nem sabia que existia, e devia continuar sem saber.`,
  c => `${F(c.tm)}, da turma, fez um brinde e esqueceu o que ia dizer no meio. A turma completou a frase em coro, sem errar uma palavra.`,
  c => c.k === 'surpresa'
    ? `A turma ${NMt(c.cv.tnm)}, que ensaiou o silêncio por meia hora no escuro, entregou um presente coletivo: um quadro com o print da primeira mensagem do grupo.`
    : `A turma ${NMt(c.cv.tnm)} chegou junta, atrasada e com um presente coletivo: um quadro com o print da primeira mensagem do grupo.`
];
const MOM_BAR = [
  () => 'O garçom trouxe uma vela espetada num pastel, em vez de bolo. Foi o parabéns de boteco mais bonito que o bar já viu.',
  c => `${c.x ? F(c.x) : 'Alguém'} fez amizade com a mesa do lado e, no fim da noite, a mesa do lado também cantou parabéns pra você.`,
  () => 'O bar desligou o som às duas da manhã. A turma continuou cantando na calçada até o vizinho de cima aplaudir, pedindo silêncio.'
];
const MOM_TEMA = {
  anos80: c => `Todo mundo foi de anos 80: ombreira, polaina e laquê. ${c.x ? F(c.x) : 'Alguém'} foi de anos 70 e passou a noite explicando que "é tudo a mesma coisa".`,
  boteco: c => `Teve toalha xadrez, porção de mandioca, placa de "fiado só amanhã" e ${c.x ? F(c.x) : 'um primo'} de garçom, de gravata-borboleta, anotando pedido no bloquinho.`,
  cafona: c => `Tema "cafona": oncinha, dourado e muito brilho. ${c.x ? F(c.x) : 'Alguém'} foi com a roupa de sempre e ganhou o concurso de fantasia.`,
  havai: c => `Colar de flor, abacaxi na mesa e camisa florida em pleno inverno. ${c.x ? F(c.x) : 'Alguém'} chegou de boia de patinho e se recusou a tirar.`,
  junina: c => `Arraiá fora de época: bandeirinha, quentão e casamento caipira com ${c.x ? `${F(c.x)} de ${gp(c.x, 'noivo', 'noiva')}` : 'um primo de noivo'} e você ${g('de padre', 'de juíza de paz')}. Teve até delegado.`,
  y2k: () => 'Tema anos 2000: calça de cintura baixa, óculos de lente colorida e um celular de flip que ainda tirava foto. Ninguém conseguiu sentar direito.'
};
const TEMAS = [['anos80', 'Anos 80'], ['boteco', 'Boteco'], ['cafona', 'Cafona'], ['havai', 'Luau havaiano'], ['junina', 'Arraiá fora de época'], ['y2k', 'Anos 2000']];
const MOM_PALACIO = [
  () => 'O protocolo proibiu trenzinho no Salão dos Espelhos. O trenzinho aconteceu mesmo assim, puxado por um embaixador estrangeiro.',
  () => 'A orquestra real tocou valsa atrás de valsa, até que, às duas da manhã, alguém pediu "aquele pagode". O maestro obedeceu.',
  c => `Os tabloides publicaram a foto ${c.tia ? 'da sua tia' : 'de uma duquesa'} dançando em cima da mesa do bufê. Foi a matéria mais lida do ano no Reino.`
];
const MOM_LUTO = [
  c => `Antes do bolo, ${c.par ? F(c.par) : 'alguém'} fez um brinde em silêncio a ${falecido(c.lu)}. Depois, alguém lembrou uma história engraçada, e a noite terminou em risada.`,
  c => `Na mesa, ficou um lugar vazio pra ${falecido(c.lu)}, com um pedaço de bolo no prato. Ninguém comentou, e todo mundo entendeu.`,
  c => `No parabéns, a voz embargou no meio. ${c.x ? F(c.x) : 'Alguém'} segurou a sua mão e cantou mais alto, pra você poder só ouvir.`
];
const MOM_JANTAR = [
  () => 'Foi um jantar pequeno: comida de casa, conversa comprida e ninguém olhando o celular. Quando viram, já era uma da manhã.',
  c => `${c.x ? F(c.x) : 'Alguém'} trouxe a sobremesa da sua infância, feita do jeito antigo. Você comeu devagar, pra durar.`
];
const MOM_VIAGEM = [
  c => c.par ? `${F(c.par)} esqueceu os documentos e vocês voltaram do meio da estrada. Chegaram tarde, mas chegaram.` : null,
  () => 'Choveu três dos quatro dias. Teve baralho, comida demais e tanta risada que a chuva virou detalhe.',
  () => 'No jantar do aniversário, o restaurante apagou a luz, cantou parabéns e trouxe uma sobremesa com vela. Você chorou de leve em cima do pudim.',
  () => `Você postou tantas fotos que ${familia().length ? 'o grupo da família perguntou' : 'os amigos perguntaram'} se tinha se mudado de vez.`
];

// fechamento por estilo
const FECHO = {
  laje: ['Sobrou carne pra semana inteira e farofa pra mais duas.', 'A festa acabou às três, mas a última roda de conversa só se desfez às cinco, no portão.', c => `No dia seguinte, ${c.lugar || 'a laje'} amanheceu com doze copos de plástico e um chinelo sem dono.`],
  bar: ['Você voltou pra casa sem voz e com o coração cheio.', 'A comanda ficou de lembrança na carteira, dobrada em quatro.', 'Às quatro da manhã, o último pastel foi dividido em seis.'],
  tema: [() => `As fotos vão rodar no grupo ${familia().length ? 'da família' : 'da festa'} pelos próximos dez anos.`, 'O salão cobrou hora extra. O segurança dançou a última.', 'Teve gente que foi embora ainda fantasiada, de ônibus.'],
  viagem: [() => `Na volta, ${familia().length && !fora(B.G) ? 'a família cobrou' : 'os vizinhos cobraram'}: "e o bolo?". Teve bolo de padaria no domingo, pra ninguém dizer que passou em branco.`, 'Foi o melhor presente que você já se deu.', 'Na volta, a mala pesava o dobro: metade era doce da região.'],
  palacio: ['No dia seguinte, a popularidade da Coroa subiu, e a dor nos pés também.', 'Os lustres sobreviveram. Os sapatos, não.'],
  jantar: ['Foi pequeno, e foi do tamanho certo.', 'Ninguém postou nada, e foi melhor assim.'],
  familia: [
    c => c.cv.fam.length ? 'Foi a foto mais bonita do álbum da família.' : 'A foto foi parar na porta da geladeira, no lugar de honra.',
    c => c.cv.fam.length >= 3 ? 'A família foi embora com marmita de bolo e a promessa de repetir ano que vem.' : c.cv.video.length ? 'Todo mundo foi embora com marmita de bolo, e a família foi a última a desligar a chamada.' : 'Todo mundo foi embora com marmita de bolo e a promessa de repetir ano que vem.', 'Você dormiu cedo, de sapato, com um sorriso que ainda estava lá no café da manhã.'],
  surpresa: ['Você jura que desconfiava. Não desconfiava de nada.', () => `Você passou uns dias contando como foi ${g('enganado', 'enganada')} direitinho.`, 'Foi a melhor mentira que já te contaram.']
};
const fecho = (k, c) => vary('fe_' + k, FECHO[k] || FECHO.laje, c);

// monta os momentos (2 no máximo, sem repetir na vida)
const momentos = (G, k, cv, extra = {}) => {
  const a = G.me.age, br = BRp(G);
  // os momentos só citam quem apareceu com nome na lista (ou, sem lista, quem estava lá)
  const ad = (Array.isArray(cv.listed) && cv.listed.length ? cv.listed : adultos(cv)).filter(p => p && p.age >= 14);
  const tiaN = cv.fam.find(p => p.rel === 'tio' && p.g === 'f' && p.age >= 25);
  const c = Object.assign({
    G, a, k, cv, par: cv.par, br,
    pai: cv.fam.find(p => p.rel === 'pai') || null, mae: cv.fam.find(p => p.rel === 'mae') || null,
    tia: tiaN ? `Sua tia ${F(tiaN)}` : 'Uma tia sem dono conhecido',
    sv: one(ad) || null, dj: one(ad.filter(p => p.age <= 50 && !['mae', 'pai', 'avo'].includes(p.rel))) || null,
    x: one(ad.filter(p => p !== cv.par && !['mae', 'pai', 'avo'].includes(p.rel))) || one(ad.filter(p => p !== cv.par)) || cv.par || null,
    lugar: (() => { const em = lugarLaje(G).em; return em === 'na laje' ? 'a laje' : em === 'no quintal' ? 'o quintal' : em === 'no salão do prédio' ? 'o salão do prédio' : 'a casa'; })(),
    viz: cv.viz, col: one(cv.col) || null, chefe: cv.chefe, tm: one(cv.turma) || null, pr: cv.pr,
    dia: k === 'laje' && a >= 70, // almoço de domingo: nada de "duas da manhã"
    andares: B.pick(['dois', 'três']), lg: lingua(G.country), lb: lingua(nasceu(G)), born: nasceu(G), bis: bisnetos(G), nt: cv.fam.filter(p => p.rel === 'neto'),
    jornal: (() => { try { return B.sys.press && B.sys.press.paper ? B.sys.press.paper(G).n : 'Tribuna do bairro'; } catch (e) { return 'Tribuna do bairro'; } })()
  }, extra);
  const pool = [];
  const add = (key, arr, w = 1) => { if (arr) pool.push({ key, arr, w }); };
  // por idade (sempre que existir)
  const ia = MOM_IDADE[a] || (a >= 80 ? MOM_IDADE[80] : null);
  // estilo
  if (k === 'bar') add('bar', MOM_BAR, 2);
  if (k === 'tema' && c.tema && MOM_TEMA[c.tema]) add('tema_' + c.tema, [MOM_TEMA[c.tema]], 5);
  if (k === 'palacio') add('palacio', MOM_PALACIO, 3);
  if (k === 'jantar') add('jantar', MOM_JANTAR, 3);
  if (k === 'viagem') add('viagem', MOM_VIAGEM, 4);
  // gerais (só quando faz sentido no estilo)
  const festao = ['laje', 'tema', 'familia', 'surpresa', 'palacio'].includes(k);
  if (festao && (c.pai || c.mae)) add('disc', MOM_DISC, 2);
  if (festao && k !== 'palacio' && !c.lu && cv.fam.some(p => p.age >= 18)) add('tia', MOM_TIA, 1.2);
  if (k !== 'viagem' && c.sv) add('bolo', MOM_BOLO, 1.2);
  if (['laje', 'tema', 'surpresa'].includes(k) && c.dj) add('dj', MOM_DJ, 1);
  if (k !== 'viagem' && k !== 'palacio' && k !== 'jantar') { const nat = !br && !fora(G); add(br ? 'parabens' : nat ? 'parabens_nat' : 'parabens_fora', br ? MOM_PARABENS : nat ? MOM_PARABENS_NAT : MOM_PARABENS_FORA, 0.8); }
  if (c.viz && MOM_VIZ[c.viz.kind]) add('viz_' + c.viz.kind, [MOM_VIZ[c.viz.kind]], 1.5);
  if (c.col) add('col', MOM_COL, 1);
  if (c.tm && cv.tnm) add('turma', MOM_TURMA, 1.2);
  const out = [];
  // ano de luto: o brinde a quem partiu vem primeiro, e a piada da idade fica pra outro ano
  if (c.lu) { const t = vary('luto_m', MOM_LUTO, c); if (t) out.push(t); }
  else if (ia && k !== 'viagem') { const t = vary('idade' + Math.min(a, 100), ia, c); if (t) out.push(t); }
  const nomes = ad.map(F);
  const repete = t => out.some(o => nomes.some(n => o.includes(n) && t.includes(n)));
  let guard = 0, reserva = null;
  while (out.length < 2 && pool.length && guard++ < 10) {
    const it = B.pickW(pool, x => x.w);
    pool.splice(pool.indexOf(it), 1);
    const t = vary(it.key, it.arr, c);
    if (!t || out.includes(t)) continue;
    if (repete(t) && pool.length) { reserva = reserva || t; continue; }
    out.push(t);
  }
  if (out.length < 2 && reserva) out.push(reserva);
  return { list: out, c };
};
FE.momentos = momentos;

// ======================================================================
// ESTILOS DE FESTA (tela "Minha festa")
// ======================================================================
const myHouse = G => (G.home ? (G.assets || []).find(a => a.uid === G.home && a.kind === 'casa') || null : null);
const comPais = G => !G.home && !G.rent && B.parents().some(p => !p.away);
const noPredio = G => { const H = B.sys.home; try { return !!(H && H.predio && H.predio(G)); } catch (e) { return false; } };
const lugarLaje = G => {
  if (fora(G)) return { n: amigosLa(G).length ? 'Churrasco improvisado com os amigos de lá' : 'Churrasco improvisado no quintal', em: 'no quintal' };
  if (comPais(G)) { const dp = dosPais(pais()); return { n: `Churrasco ${BRp(G) ? 'na laje' : 'no quintal'} ${dp}`, em: `na casa ${dp}` }; }
  if (noPredio(G)) return { n: 'Churrasco no salão de festas do prédio', em: 'no salão do prédio' };
  return { n: BRp(G) ? 'Churrasco na laje' : 'Churrasco no quintal', em: BRp(G) ? 'na laje' : 'no quintal' };
};
const mult = G => (G.lifestyle === 'luxo' ? 2 : G.lifestyle === 'simples' ? 0.75 : 1);
// custo em reais de hoje (sem inflação), pela lista provável
const custoBase = (G, k, n) => {
  const m = mult(G);
  const base = { laje: 500 + 45 * n, bar: 300 + 20 * n, tema: 2200 + 70 * n, jantar: 350 + 70 * n, familia: 900 + 40 * n, casa: 400 + 25 * n }[k];
  if (k === 'viagem') { const par = B.partner(); return roundTo((par ? 4500 : turma(G).perto.length >= 2 ? 2200 : 2800) * m); }
  if (k === 'palacio' || royalOn(G)) return 0;
  return roundTo((base || 1000) * m);
};
// estilos disponíveis para a idade e o momento
const ESTILOS = G => {
  const a = G.me.age, L = [];
  const nf = famAqui(G).length; // parentes que dá para convidar de verdade
  if (royalOn(G)) {
    L.push({ k: 'palacio', icon: '👑', n: 'Baile de gala no palácio', d: 'A Casa Real paga; você só escolhe a valsa' });
    L.push({ k: 'jantar', icon: '🕯️', n: 'Jantar íntimo nos seus aposentos', d: 'Só a família e quem é de casa' });
    return L;
  }
  if (a < 80) {
    const lj = lugarLaje(G);
    L.push({ k: 'laje', icon: '🍖', n: a >= 70 ? (nf >= 2 ? 'Almoço de domingo com a família toda' : nf ? 'Almoço de domingo em família' : 'Almoço de domingo com quem é de casa') : lj.n, d: a >= 70 ? 'Feijoada, pudim e mesa comprida' : fora(G) ? 'Carne, farofa e quem estiver por perto' : nf >= 2 ? 'Carne, farofa, vinagrete e parente que não acaba' : 'Carne, farofa, vinagrete e quem sentir o cheiro', casa: !fora(G) });
  }
  if (a < 70) L.push({ k: 'bar', icon: '🍻', n: fora(G) ? (amigosLa(G).length ? 'Barzinho com os amigos de lá' : 'Barzinho perto de casa') : 'Barzinho com a turma', d: 'Mesa grande, comanda única e bolo de padaria' });
  L.push({ k: 'tema', icon: '🪩', n: a >= 70 ? 'Festa no salão, com tema' : 'Festa temática', d: 'Salão, decoração e fantasia obrigatória' });
  if (a >= 80) L.push({ k: 'familia', icon: '👨‍👩‍👧‍👦', n: nf >= 2 ? 'Festa com a família inteira' : 'Festa com todo mundo que te quer bem', d: nf >= 2 ? 'Todo mundo junto, do mais velho ao mais novo' : 'Salão, bolo e a porta aberta' });
  if (a <= 85) L.push({ k: 'viagem', icon: '✈️', n: 'Viagem em vez de festa', d: B.partner() ? `Você e ${F(B.partner())}, sem bolo pra dividir` : turma(G).perto.length >= 2 ? 'Com a turma, cada um paga o seu' : 'Uma viagem só sua' });
  L.push({ k: 'jantar', icon: '🕯️', n: 'Jantar só com os mais próximos', d: 'Pequeno, sem som alto e sem discurso' });
  return L;
};

// quem paga: aos 18, os pais ajudam com 70% (até o que a classe da família aguenta); sem a sua parte, eles cobrem o
// que der e o resto fica com você
const TETO_PAIS = { pobre: 900, media: 3500, rica: 12000, milionaria: 60000 };
const divisao = (G, total) => {
  const ps = pais();
  if (G.me.age <= 18 && ps.length && total > 0) {
    const teto = P(TETO_PAIS[G.cls] || 3500);
    let pp = Math.min(roundTo(total * 0.7), teto);
    if (G.money < total - pp) pp = Math.min(total, teto);
    return { voce: total - pp, pais: pp, ps };
  }
  return { voce: total, pais: 0, ps: [] };
};

// ======================================================================
// FAZER A FESTA
// ======================================================================
const NOTA = { laje: 50, bar: 40, tema: 58, viagem: 55, surpresa: 72, palacio: 66, jantar: 34, familia: 64, casa: 42 };
const nota = (G, k, cv, ms) => {
  let s = NOTA[k] || 40;
  s += Math.min(18, Math.round((cv.n || 0) / 2));
  if (G.me.age >= 80) s += 10;
  if (G.me.age === 100) s += 20;
  if (ms.some(t => /bolo/i.test(t))) s += 6;
  if (ms.some(t => /discurso|microfone/i.test(t))) s += 4;
  return B.clamp(s + B.rand(0, 14), 0, 100);
};
const efeitos = (G, cv, hapA, hapB) => {
  const ps = uniq([cv.par].concat(cv.fam, cv.turma, cv.am, cv.col, cv.pr));
  ps.forEach(p => B.bond(p, B.rand(2, 5)));
  if (cv.viz && cv.viz.nb) cv.viz.nb.bond = B.clamp((cv.viz.nb.bond || 40) + 3);
  S('hap', B.rand(hapA, hapB));
  if ((G.fame || 0) >= 50) B.followers(B.rand(500, 6000));
};
const memoria = (G, a, txt, icon, pid) => { B.memory(txt, icon || '🎂', pid); };

const TITULO = { laje: '🍖', bar: '🍻', tema: '🪩', viagem: '✈️', palacio: '👑', jantar: '🕯️', familia: '🎂', surpresa: '🎉', casa: '🏠' };
const DESTINOS = {
  BR: ['pra Serra Gaúcha', 'pra Bonito', 'pra Chapada dos Bobos', 'pra Porto Bobo de Galinhas', 'pra Paraty', 'pra Jericoacoara', 'pra Gramado', 'pra Ilha Bela de Bobópolis'],
  X: ['pra uma cidadezinha a duas horas de trem', 'pra uma cabana na montanha', 'pra uma praia que só os locais conhecem', 'pra capital vizinha']
};
const viagemCom = G => { const par = B.partner(), T = turma(G); if (par) return { tipo: 'par', par }; if (T.perto.length >= 2) return { tipo: 'turma', ps: B.shuffle(T.perto).slice(0, 3), nm: T.nm }; return { tipo: 'solo' }; };

// a festa em si: devolve { t, x, n, ids, s, cv, vieram, resto } (resto = quem faltou, momentos e fechamento)
const fazer = (G, k, op = {}) => {
  const a = G.me.age;
  let cv, intro, vieram = [];
  if (k === 'viagem') {
    const vc = viagemCom(G), dest = B.pick(BRp(G) ? DESTINOS.BR : DESTINOS.X);
    cv = { k, par: vc.par || null, fam: [], turma: vc.ps || [], tnm: vc.nm || null, longe: [], am: [], col: [], chefe: null, viz: null, pr: [], video: [], ids: [] };
    cv.ids = uniq([cv.par].concat(cv.turma)).map(p => p.id); cv.n = cv.ids.length + 1;
    const vcs = vc.tipo === 'par' ? `você e ${F(vc.par)} foram` : vc.tipo === 'turma' ? `você e a turma (${lista(vc.ps.map(F))}) foram` : `você foi ${g('sozinho', 'sozinha')}`;
    intro = `✈️ Em vez de festa, ${vcs} ${dest} comemorar os seus ${a}.`;
    B.incFlag('trips');
    op.dest = dest;
  } else {
    cv = convidados(G, k, true);
    // quem organizou está na festa (mesmo morando longe: veio de lá pra isso)
    const org = op.org;
    if (org && org.alive && !cv.ids.includes(org.id)) {
      cv.video = cv.video.filter(p => p !== org);
      if (FAM_ALL.includes(org.rel)) cv.fam.unshift(org); else if (!isPar(org)) cv.am.unshift(org);
      cv.ids.push(org.id); cv.n++; cv.named++;
    }
    vieram = quemVeio(cv, op.org);
    const nm = op.nm || (ESTILOS(G).find(e => e.k === k) || {}).n || 'Festa';
    const lead = k === 'tema' && op.temaN ? `🪩 Festa temática "${op.temaN}" dos seus ${a}` : k === 'palacio' ? `👑 Baile de gala dos seus ${a} anos no palácio` : k === 'jantar' ? `🕯️ Jantar dos seus ${a}` : k === 'familia' ? `🎂 ${op.nm || (famAqui(G).length >= 2 ? 'Festa com a família inteira' : 'Festa com todo mundo que te quer bem')} pelos seus ${a}` : `${TITULO[k] || '🎉'} ${nm} pelos seus ${a}`;
    if (!vieram.length) intro = `${lead}: ${cv.n > 2 ? `apareceram só ${cv.n - 1} pessoas, entre primos de alguém e amigos de amigos` : 'não apareceu quase ninguém'}. Você fez cara de quem planejou assim.`;
    else intro = `${lead}, com ${k === 'palacio' ? `${cv.n - 1} convidados da nobreza e da plebe` : k === 'jantar' ? 'pouca gente e gente certa' : pess(cv.n - 1)}: ${comResto(vieram, k === 'jantar' ? 0 : cv.n - 1 - cv.named, k)}.`;
  }
  const faltou = k === 'viagem' ? [] : quemFaltou(cv, G);
  // furão (confirmou e não veio): só quando tem turma ou amigos sobrando
  let furao = null;
  if (!['viagem', 'jantar', 'palacio', 'familia'].includes(k)) {
    const T = turma(G), longe = new Set(T.longe.map(p => p.id));
    const cand = uniq(T.perto.concat(B.friends().filter(p => aqui(G, p)))).filter(p => p.alive && !cv.ids.includes(p.id) && !longe.has(p.id) && p.age >= 16 && !isPar(p));
    if (cand.length && B.chance(0.45)) {
      furao = one(cand); B.bond(furao, -2);
      faltou.push(vary('furao', [
        () => `${F(furao)} confirmou presença com três emojis de foguinho e não apareceu. Mandou "tô chegando" às 23h50 e "foi mal" às nove da manhã.`,
        () => `${F(furao)} jurou que vinha, mas "surgiu um imprevisto": o imprevisto apareceu nos stories, numa pizzaria.`,
        () => `${F(furao)} sumiu do mapa na véspera e reapareceu três dias depois com um "parabéns atrasado!!!" e um áudio de desculpas.`
      ], {}));
    }
  }
  const mm = momentos(G, k, cv, op);
  const ms = mm.list;
  const fim = fecho(k === 'surpresa' ? 'surpresa' : k, mm.c);
  const s = nota(G, k, cv, ms);
  const resto = faltou.concat(ms, fim ? [fim] : []).filter(Boolean);
  return { t: [intro].concat(resto).join(' '), x: ms[0] || fim || '', n: cv.n, ids: cv.ids, s, cv, vieram, resto };
};
FE.fazer = fazer;

// ação da tela: dar a festa do aniversário redondo
const darFesta = async (k) => {
  const G = B.G; if (!G || !G.me || G.dead) return null;
  const s = st(G), a = G.me.age, R = s.R;
  if (!R || R.y !== G.year || R.k !== 'aberto') return { t: 'A festa deste ano já ficou pra história.', icon: '🎂' };
  const est = ESTILOS(G).find(e => e.k === k); if (!est) return null;
  if (est.casa && k === 'laje' && B.used('houseparty') >= 1) return { t: 'A casa já teve festa este ano. Os vizinhos pediram uma trégua.', icon: '🙉' };
  const op = { nm: est.n };
  const lu = lutoDe(G); if (lu) op.lu = lu;
  if (k === 'tema') {
    const ops = B.shuffle(TEMAS.slice(2)).slice(0, 2).concat(TEMAS.slice(0, 2));
    const i = await UI().modal({ icon: '🪩', title: 'Qual vai ser o tema?', text: 'Fantasia obrigatória. Quem vier sem, paga prenda.', choices: ops.map(t => ({ t: t[1] })).concat([{ t: 'Voltar' }]) });
    const tm = ops[i]; if (!tm) return null;
    op.tema = tm[0]; op.temaN = tm[1];
  }
  if (B.G !== G || s.R !== R || R.k !== 'aberto') return null;
  const prev = convidados(G, k === 'viagem' ? 'jantar' : k, false);
  const total = P(custoBase(G, k, prev.n));
  const dv = divisao(G, total);
  if (dv.voce > 0 && !B.pay(dv.voce)) return { t: `A festa sai uns ${R$(total)}, e o seu saldo não chega lá. Sempre dá pra fazer um bolo de caneca.`, icon: '💸' };
  if (est.casa && k === 'laje') B.limit('houseparty', 1);
  if (k === 'palacio') { B.limit('ry_ball', 1); if (G.royal && typeof G.royal.pop === 'number') G.royal.pop = B.clamp(G.royal.pop + B.rand(2, 4)); }
  const f = fazer(G, k, op);
  const HAP = { laje: [6, 9], bar: [5, 8], tema: [7, 10], viagem: [8, 12], palacio: [6, 9], jantar: [4, 6], familia: [8, 11] }[k] || [5, 8];
  efeitos(G, f.cv, HAP[0], HAP[1]);
  let conta = '';
  const pl = dv.ps.length > 1;
  if (total > 0) conta = dv.pais > 0 ? (dv.voce <= 0 ? ` ${paisW(dv.ps)} ${pl ? 'bancaram' : 'bancou'} tudo: ${R$(total)}.` : dv.pais >= dv.voce ? ` ${paisW(dv.ps)} ${pl ? 'bancaram' : 'bancou'} a maior parte; a sua foi ${R$(dv.voce)}.` : ` ${paisW(dv.ps)} ${pl ? 'ajudaram' : 'ajudou'} com ${R$(dv.pais)}; o resto, ${R$(dv.voce)}, saiu do seu bolso.`) : ` Conta da festa: ${R$(total)}.`;
  R.k = 'feito';
  const nm = k === 'tema' ? `Festa temática: ${op.temaN}` : k === 'viagem' ? `Viagem ${op.dest}` : est.n;
  registra(G, { k: 'niver', t: k, nm, x: f.x, n: f.n, g: f.ids, s: f.s });
  if (f.s >= 78 || a >= 80) memoria(G, a, `Festa de ${a} anos: ${nm.charAt(0).toLowerCase() + nm.slice(1)}`, '🎂');
  const jornal = a === 100 ? imprensa(G, nm) : '';
  return { t: f.t + conta + jornal, icon: TITULO[k] || '🎉', c: 'good', confetti: f.s >= 70 };
};
FE.darFesta = darFesta;

const PULOU = {
  jovem: [
    c => `Você deixou os ${c.a} passarem sem festa: pizza em casa, série e cama cedo. ${c.mae ? 'Sua mãe fez um bolo mesmo assim, "pra não passar em branco".' : 'O grupo da turma mandou 40 figurinhas de bolo. Quase a mesma coisa.'}`,
    c => `Sem festa nos ${c.a}: você preferiu um dia normal, com o celular vibrando de parabéns a cada cinco minutos. Respondeu todo mundo com o mesmo emoji.`
  ],
  adulto: [
    c => `Os ${c.a} chegaram e você não fez festa nenhuma. Comemorou com um pão de queijo e a certeza de que ninguém precisa saber a sua idade.`,
    c => `Você deixou os ${c.a} passarem em silêncio. ${c.par ? `${F(c.par)} apareceu com um bolinho e uma vela de número trocado, e foi a melhor festa que você não deu.` : 'À noite, um bolo de padaria e um "parabéns pra mim" baixinho, na cozinha.'}`,
    c => `Nada de festa nos ${c.a}: você trabalhou, voltou pra casa e dormiu às dez. No dia seguinte, ${c.mae ? 'sua mãe ligou ofendida' : 'a turma reclamou no grupo'}.`
  ],
  luto: [
    c => `Você deixou os ${c.a} passarem em silêncio, como pedia o ano. À noite, alguém deixou um bolinho na sua porta, sem bilhete. Você soube quem foi.`,
    c => `Sem festa nos ${c.a}, e ninguém cobrou. ${c.par ? F(c.par) : famAqui(B.G).length ? 'A família' : 'Quem te conhece'} passou o dia por perto, com café e pouca conversa. Foi do tamanho certo.`
  ],
  velho: [
    c => `Sem festa nos ${c.a}: você preferiu um dia tranquilo, com novela e pudim. Ligou tanta gente que no fim deu quase no mesmo.`,
    c => `Você pediu "nada de festa" e foi obedecid${o()}. Meio decepcionad${o()}, até: ${c.par ? F(c.par) : 'alguém'} ainda apareceu com um bolo de fubá e uma vela só.`
  ]
};
const pular = () => {
  const G = B.G; if (!G || !G.me || G.dead) return null;
  const s = st(G), R = s.R, a = G.me.age;
  if (!R || R.y !== G.year || R.k !== 'aberto') return null;
  R.k = 'pulou';
  const c = { a, par: B.partner(), mae: pais().find(p => p.rel === 'mae') };
  const fase = R.l || lutoDe(G) ? 'luto' : a <= 21 ? 'jovem' : a < 70 ? 'adulto' : 'velho';
  const t = vary('pulou_' + fase, PULOU[fase], c);
  registra(G, { k: 'niver', t: 'pulou', nm: 'Passou em branco', x: t, n: 0, s: 4 });
  S('hap', B.rand(0, 2));
  return { t: '🙈 ' + t, icon: '🙈', keep: true };
};

// 100 anos: a matéria no jornal do bairro (recorte na ficha, press.js); devolve a frase que fecha o texto da festa
const imprensa = (G, nm) => {
  try {
    const PR = B.sys.press;
    if (!PR || !PR.paper) return '';
    const paper = PR.paper(G).n;
    if (!G.press || typeof G.press !== 'object') G.press = {};
    if (!Array.isArray(G.press.clips)) G.press.clips = [];
    if (G.press.clips.some(x => x && x.fe100)) return '';
    const N = B.name(G.me);
    const t = `${N} chega aos 100 com ${/viagem/i.test(nm) ? 'viagem' : 'festa'} e bolo de três andares; família garante que ${g('ele', 'ela')} ainda decide o cardápio`;
    G.press.clips.push({ y: G.year, a: G.me.age, t, p: paper, k: 'm', fe100: 1 });
    if (G.press.clips.length > 30) G.press.clips = G.press.clips.slice(-30);
    return ` 📰 Saiu no jornal (${paper}): "${t}".`;
  } catch (e) { console.error('fe jornal', e); return ''; }
};

// ======================================================================
// EVENTOS DO ANO REDONDO (p: 0; quem dispara é o gancho do ano, uma vez por idade redonda)
// ======================================================================
const EVX = d => { d.p = 0; if (d.once == null) d.once = false; return B.ev(d); };
const abre = (G, k, extra) => { const s = st(G); s.R = Object.assign({ a: G.me.age, y: G.year, k }, extra || {}); return s.R; };

// o aviso no diário (a festa fica na tela)
const AVISO = {
  18: [
    c => `🎂 ${paisW(c.ps)} já ${c.ps.length > 1 ? 'perguntaram' : 'perguntou'} se vai ter festa, quanto vai custar e se não dá pra ser "uma coisa simples". A festa se organiza em Ações → Minha festa.`,
    c => `🎂 No grupo da turma, a pergunta do dia é "vai ter churrasco ou não vai?".${c.ps.length ? ` ${paisW(c.ps)} já ${c.ps.length > 1 ? 'ofereceram' : 'ofereceu'} ajuda com a conta.` : ''} Dá pra organizar em Ações → Minha festa.`,
    c => `🎂 Dezoito! ${c.ps.length ? `${paisW(c.ps)} ${c.ps.length > 1 ? 'já separaram' : 'já separou'} o álbum de fotos do banho para mostrar aos convidados` : 'Um vizinho já separou a caixa de som'}. Só falta a festa, em Ações → Minha festa.`,
    () => '🎂 Dezoito anos. Uma vela em forma de 1 e outra em forma de 8, compradas com antecedência e guardadas ao contrário. A festa fica em Ações → Minha festa.',
    () => '🎂 Você fez 18 e já tem quem queira DJ, quem queira brigadeiro e quem queira os dois. Quem decide é você: Ações → Minha festa.',
    () => '🎂 Você fez 18! O primeiro parabéns do dia veio de uma operadora de cartão. Para juntar gente de verdade, Ações → Minha festa.',
    () => '🎂 Dezoito anos. Pediram o seu documento, e você entregou devagar, com gosto. A festa se marca em Ações → Minha festa.',
    () => '🎂 Dezoito! Você acordou, olhou no espelho e era a mesma pessoa, só que podendo assinar. Festa: Ações → Minha festa.'
  ],
  21: [
    () => '🎂 Vinte e um: velho demais pra festa de criança, novo demais pra festa com discurso. A turma acha que é a idade perfeita pra um bar. (Ações → Minha festa)',
    () => '🎂 21 anos! Tudo o que você podia aos 18, agora com uma dorzinha nas costas de vez em quando. Festa? Em Ações → Minha festa.',
    () => '🎂 Vinte e um anos. O bolo veio com uma vela só, por economia. Quem quiser mais que uma vela organiza em Ações → Minha festa.',
    () => '🎂 Vinte e um. Em filme estrangeiro isso é uma coisa enorme. Aqui foi uma quinta-feira. Se quiser festa: Ações → Minha festa.',
    () => '🎂 21 anos! O grupo combinou de comemorar “qualquer dia desses”. Para ter dia de verdade, Ações → Minha festa.',
    () => '🎂 Você fez 21. Já dá para dizer “na minha época” com alguma dúvida. A festa fica em Ações → Minha festa.',
    () => '🎂 Vinte e um. Você contou os presentes e contou as contas do mês, e deu empate. A festa fica em Ações → Minha festa.',
    () => '🎂 21 anos! Uma tia disse que te pegou no colo “outro dia mesmo”. Se quiser convidar a tia: Ações → Minha festa.',
    () => '🎂 Você fez 21 e dormiu depois do almoço, por escolha. É um começo. Festa, para quem aguentar, em Ações → Minha festa.'
  ],
  30: [
    () => '🎂 Trinta. A crise dos 30 chegou pontualmente à meia-noite: você olhou pro teto e fez um balanço da vida. Pra mudar de assunto, dá pra organizar uma festa em Ações → Minha festa.',
    () => '🎂 Trintou! No grupo, alguém já mandou "vai ter festa ou vai continuar com 29?". A resposta fica em Ações → Minha festa.',
    () => '🎂 Trinta anos. Você ganhou uma panela boa e ficou feliz de verdade com a panela. Se quiser festa também, é em Ações → Minha festa.',
    () => '🎂 Trinta! O corpo mandou um aviso, por escrito, na região lombar. Festa, com cadeira: Ações → Minha festa.',
    () => '🎂 Trinta anos. O aplicativo do banco mandou parabéns antes da família. Dá para reunir os dois lados em Ações → Minha festa.',
    () => '🎂 Você fez 30 e recusou um convite para sair porque “amanhã tem coisa”. Não tinha. Se mudar de ideia, Ações → Minha festa.',
    () => '🎂 Trinta anos. Tocaram uma música da sua escola numa rádio de sucessos antigos. Você mudou de rádio. Festa em Ações → Minha festa.',
    () => '🎂 Trinta! Você pediu bolo de cenoura e ganhou bolo de cenoura e um jogo de potes com tampa. Todas as tampas servem. Festa: Ações → Minha festa.'
  ],
  40: [
    () => `🎂 Quarenta! Junto com os parabéns veio o pedido ${g('do primeiro exame de próstata', 'da primeira mamografia')}, entregue pelo médico com sorriso de quem já viu de tudo. A festa (essa é mais divertida) fica em Ações → Minha festa.`,
    () => `🎂 Quarentou! ${familia().length ? 'A família quer' : 'Os amigos querem'} saber o tema da festa, e o seu joelho quer saber se vai ter cadeira. Tudo em Ações → Minha festa.`,
    () => '🎂 Quarenta anos. Você esticou o braço para ler o cartão de aniversário. Depois esticou mais. A festa fica em Ações → Minha festa.',
    () => '🎂 Quarenta! Disseram que é aí que a vida começa. Você perguntou o que tinha sido aquilo até agora. Festa em Ações → Minha festa.',
    () => '🎂 Você fez 40 e ganhou azeite de cinco pessoas que não se conhecem. É a idade do azeite. Quem quiser festa também vai em Ações → Minha festa.',
    () => '🎂 Quarenta! Você abaixou para pegar uma vela que caiu e aproveitou para ver o que mais tinha lá embaixo. Festa em Ações → Minha festa.',
    () => '🎂 Quarenta anos. O bolo dizia “40”, e um convidado de seis anos perguntou se isso existia. A festa fica em Ações → Minha festa.',
    () => '🎂 Você fez 40. Puseram uma vela em forma de interrogação, e você achou de muito mau gosto e muito exata. Festa: Ações → Minha festa.'
  ],
  50: [
    () => `🎂 Meio século! Agora você é oficialmente ${g('um cinquentão', 'uma cinquentona')}, com opinião sobre tudo e óculos pendurado no pescoço. Festa? Em Ações → Minha festa.`,
    () => `🎂 Cinquenta! ${g('Cinquentão', 'Cinquentona')} e ${g('inteiro', 'inteira')}, segundo você; "quase", segundo o ortopedista. Dá pra comemorar em Ações → Minha festa.`,
    () => '🎂 Cinquenta anos. Cantaram parabéns num tom alto demais, e foram até o fim assim, heroicos. Para a versão com banda: Ações → Minha festa.',
    () => '🎂 Cinquenta! Deram a você uma camiseta escrita “50”. Você já está na idade de usar em casa. Festa em Ações → Minha festa.',
    () => '🎂 Meio século. A vela em forma de 5 é a mesma dos seus cinco anos, e alguém guardou de propósito. A festa fica em Ações → Minha festa.',
    () => '🎂 Cinquenta anos. Fizeram um vídeo com fotos suas, e a música durou menos que as fotos. Tocaram duas vezes. Festa em Ações → Minha festa.',
    () => '🎂 Cinquenta! Você ganhou três meias iguais de três pessoas diferentes. Parece um recado. A festa fica em Ações → Minha festa.'
  ],
  60: [
    () => '🎂 Sessenta! A carteirinha de meia-entrada chegou no mesmo dia que o convite pro baile da terceira idade. A sua festa, com ou sem baile, fica em Ações → Minha festa.',
    () => '🎂 Sessentou! Fila preferencial liberada, autoridade pra dar conselho em fila de mercado e um bolo a caminho, se você quiser: Ações → Minha festa.',
    () => '🎂 Sessenta anos. No ônibus, uma moça levantou para você sentar. Você olhou para trás, procurando a pessoa. Festa em Ações → Minha festa.',
    () => '🎂 Sessenta! Você soprou as velas de uma vez, e teve gente anotando. A festa fica em Ações → Minha festa.',
    () => '🎂 Você fez 60 e usou a fila preferencial pela primeira vez. Estava mais comprida que a outra. Festa em Ações → Minha festa.',
    () => '🎂 Sessenta anos. O farmacêutico cantou parabéns inteiro, com o seu nome certo. Vocês já se conhecem bem. Festa em Ações → Minha festa.',
    () => '🎂 Sessenta! Você fez um pedido antes de apagar as velas e esqueceu qual era. Pediu outro. A festa fica em Ações → Minha festa.'
  ],
  70: [
    () => '🎂 Setenta anos! Você ainda acorda às seis sem precisar, e agora tem tempo de sobra pra planejar uma festa: Ações → Minha festa.',
    c => `🎂 Setentou! ${c.nt ? 'Os netos já perguntaram se vai ter brigadeiro' : 'A vizinhança já perguntou se vai ter bolo'}. Dá pra organizar em Ações → Minha festa.`,
    () => '🎂 Setenta anos. Perguntaram o segredo, e você inventou um na hora. Já tem gente comendo ameixa por sua causa. Festa: Ações → Minha festa.',
    () => '🎂 Setenta! O bolo era sem açúcar, a pedido do médico. O segundo bolo foi pedido seu. A festa fica em Ações → Minha festa.',
    () => '🎂 Setenta anos. Ligaram tantas pessoas que o café esfriou três vezes. Você não reclamou de nenhuma. Festa: Ações → Minha festa.',
    () => '🎂 Setenta! Alguém disse que você nem parece. Você perguntou o quê, e a conversa mudou de assunto. Festa em Ações → Minha festa.',
    () => '🎂 Você fez 70 e contou uma história do seu tempo. Corrigiram uma data. O resto da história ninguém teve coragem. Festa: Ações → Minha festa.'
  ],
  80: [() => '🎂 Oitenta! Desta vez, quem organiza é você: nada de festa surpresa que todo mundo sabe. (Ações → Minha festa)', () => '🎂 Oitenta anos. Leram um discurso com oitenta motivos para gostar de você. Repetiram dois. A festa fica em Ações → Minha festa.', () => '🎂 Oitenta! Você contou uma história de quando tudo era mato, e um rapaz perguntou se tinha foto. A festa fica em Ações → Minha festa.', () => '🎂 Você fez 80 e avisou que não queria presente. Conferiu todos os embrulhos mesmo assim. Festa em Ações → Minha festa.'],
  90: [() => '🎂 Noventa anos! O médico disse "parabéns, continue assim", como se fosse fácil. A festa fica em Ações → Minha festa.', () => '🎂 Noventa. As velas não couberam, e o corpo de bombeiros agradeceu a preferência. A festa fica em Ações → Minha festa.', () => '🎂 Noventa anos! Alguém cantou parabéns devagar, por respeito. Você mandou apressar. Festa em Ações → Minha festa.'],
  100: [() => '🎂 CEM ANOS! O telefone não parou o dia inteiro. A festa do século (literalmente) fica em Ações → Minha festa.', () => '🎂 CEM ANOS! O formulário do banco só aceitava dois números na idade. Tiveram que ligar para a matriz. A festa fica em Ações → Minha festa.']
};
const avisoTxt = G => {
  const a = G.me.age, c = { ps: pais(), nt: B.npcs('neto').length > 0 };
  if (royalOn(G)) return vary('aviso_rl', [
    () => `👑 ${a} anos! O cerimonial da Casa Real já imprimiu 600 convites com brasão e só espera você escolher o cardápio do baile. (Ações → Minha festa)`,
    () => `👑 ${a} anos! Os tabloides já especulam sobre ${g('o terno', 'o vestido')} da festa, o bolo e quem vai dançar a primeira valsa. A decisão é sua, em Ações → Minha festa.`
  ], c);
  if (fora(G)) {
    const b = nasceu(G), fm = familia().length > 0, la = amigosLa(G).length > 0;
    return vary('aviso_fora', [
      () => `🎂 Você fez ${a} anos, e o bolo é ${doP(G.country)}! ${la ? 'Os amigos de lá' : 'Os vizinhos'} querem saber como é festa de aniversário ${b === 'BR' ? 'no Brasil' : noP(b)}${fm ? `, e a família ${doP(b)} já marcou a chamada de vídeo` : ''}. A festa fica em Ações → Minha festa.`,
      () => `🎂 Mais uma idade redonda longe de casa: ${a}. A saudade bateu cedo, mas ${la ? 'os amigos de lá prometeram festa' : 'a confeitaria da esquina promete'}${fm ? ' e a família prometeu ligar' : ''}. É só organizar em Ações → Minha festa.`,
      () => (fm ? `🎂 ${a} anos, com parabéns em dobro: um ao vivo e outro por chamada de vídeo, com meio verso de atraso. Agora só falta a festa, em Ações → Minha festa.` : null),
      () => `🎂 ${a} anos, longe de casa. Você soprou a vela e cantaram parabéns em duas línguas, uma por cima da outra. A festa de verdade se marca em Ações → Minha festa.`,
      () => `🎂 Hoje são ${a}. Com o fuso, o seu aniversário durou quase dois dias, com parabéns chegando em prestações. Para juntar todo mundo, Ações → Minha festa.`
    ], c);
  }
  const L = AVISO[a];
  if (!L) return `🎂 ${a} anos! Dá pra comemorar em Ações → Minha festa.`;
  return vary('aviso' + a, L, c);
};
EVX({
  id: 'fe_aviso', min: 18, max: 120, icon: '🎂', dica: { so: 1 },
  cond: G => !G.prison && !B.away(),
  fx: G => { abre(G, 'aberto'); return avisoTxt(G); }
});

// preso: bolo na visita
EVX({
  id: 'fe_prisao', min: 18, max: 120, prison: true, icon: '🎂',
  cond: G => !!G.prison,
  setup: G => {
    const par = B.partner(), mae = B.npcs('mae').find(p => !p.away), pai = B.npcs('pai').find(p => !p.away);
    const pt = f => p => !!p && aqui(G, p) && (!f || f(p)), ad = p => p.age >= 18;
    const v = par || (pt()(mae) ? mae : null) || (pt()(pai) ? pai : null) || one(B.kids().filter(pt(ad))) || one(B.npcs('irmao').filter(pt(ad))) || one(B.friends().filter(pt(p => (p.bond || 0) >= 60))) || null;
    // preso em outro país: quem ficou na terra natal manda carta, não aparece no dia de visita
    return { v, lg: v ? null : mae || pai || one(B.kids().filter(ad)) || one(B.npcs('irmao').filter(ad)) || null };
  },
  fx: (G, c) => {
    const a = G.me.age, V = c.v ? (isPar(c.v) || ['mae', 'pai', 'filho', 'irmao'].includes(c.v.rel) ? quem(c.v) : F(c.v)) : null;
    abre(G, 'prisao');
    let t;
    if (!V && c.lg) t = vary('pr_longe', [
      () => `🎂 ${a} anos atrás das grades e longe de casa. Chegou carta ${doP(nasceu(G))}: ${quem(c.lg)} mandou a receita do seu bolo preferido escrita à mão, "pra você fazer quando sair". O papel ainda tinha cheiro de baunilha.`,
      () => `🎂 No seu aniversário de ${a}, a prisão liberou uma ligação internacional de cinco minutos. ${cap(quem(c.lg))} usou os cinco cantando parabéns, bem devagar, pra durar.`
    ], c);
    else if (!V) t = `🎂 Ninguém veio na visita do seu aniversário de ${a}, mas a pastoral passou com um bolo de padaria e cantou parabéns pra ala inteira. Você ganhou o primeiro pedaço.`;
    else if (juv(G)) t = vary('pr_juv', [
      () => `🎂 Seus ${a} anos na unidade: no dia de visita, ${V} trouxe um bolo de cenoura que passou pela revista inteiro, e os colegas de alojamento cantaram parabéns no refeitório.`,
      () => `🎂 Aniversário na unidade: ${V} veio na visita com bolo e um cartão. O monitor deixou vocês cantarem parabéns no pátio, baixinho.`
    ], c);
    else t = vary('pr', [
      () => `🎂 Seus ${a} anos caíram num dia de visita: ${V} trouxe um bolo de cenoura com cobertura de chocolate. O agente revistou, cutucou com faca de plástico e liberou. Vocês cantaram parabéns baixinho no pátio.`,
      () => `🎂 ${a} anos atrás das grades. ${cap(V)} chegou na visita com um bolo embrulhado em papel-alumínio e uma vela que não pôde entrar. A vela ficou na portaria; o desejo você fez assim mesmo.`,
      () => `🎂 No dia da visita, ${V} levou um bolo de fubá e a notícia de que lá fora todo mundo mandou parabéns. Na cela, os colegas cantaram junto, desafinados e sinceros.`
    ], c);
    if (c.v || c.lg) B.bond(c.v || c.lg, 4);
    S('hap', 3);
    registra(G, { k: 'niver', t: 'prisao', nm: c.lg ? 'Aniversário por carta' : 'Bolo na visita', x: firstSent(t), n: c.v ? 2 : 1, g: c.v ? [c.v.id] : [], s: 30 });
    return t;
  }
});

// em Marte: cupcake desidratado
EVX({
  id: 'fe_marte', min: 18, max: 120, space: true, icon: '🧁',
  cond: G => B.away(),
  fx: G => {
    const a = G.me.age, sp = G.space && G.space.away, y = sp ? sp.y | 0 : 2;
    const onde = y <= 1 ? 'a caminho de Marte' : y === 2 ? 'em Marte' : 'voltando de Marte';
    const par = B.partner(), mae = B.npcs('mae').find(p => !p.away);
    const msg = par ? `${F(par)} mandou um vídeo de parabéns que levou vinte minutos pra chegar, e você assistiu onze vezes.` : mae ? 'Sua mãe mandou um vídeo de parabéns com bolo de verdade na mão, o que foi quase cruel.' : 'O controle da missão mandou um "parabéns" por rádio, com chiado e tudo.';
    abre(G, 'marte');
    const t = `🧁 Seus ${a} anos ${onde}: a tripulação comemorou com um cupcake desidratado que, reidratado, virou uma papa marrom. A vela foi a lanterna de um capacete, apontada pra cima, e o parabéns saiu com eco de nave. ${msg}`;
    S('hap', 3);
    registra(G, { k: 'niver', t: 'marte', nm: 'Cupcake desidratado ' + onde, x: msg, n: 4, s: 55 });
    return t;
  }
});

// luto no ano: ninguém fala em festa (a tela continua aberta, com o jantar pequeno sugerido)
EVX({
  id: 'fe_luto', min: 18, max: 120, icon: '🕯️',
  cond: G => !G.prison && !B.away() && !!lutoDe(G) && G.evDone.md_niver_40 !== G.me.age && G.evDone.md_niver_50 !== G.me.age,
  setup: G => { const lu = lutoDe(G); if (!lu) return null; const viv = uniq([B.partner()].concat(B.kids().filter(k => k.age >= 12), B.friends().filter(p => (p.bond || 0) >= 60), B.npcs('irmao').filter(p => p.age >= 12))); const pt = viv.filter(p => aqui(G, p)); return { lu, x: pt.find(p => p === B.partner()) || one(pt) || one(viv), v: !pt.length }; },
  fx: (G, c) => {
    const a = G.me.age;
    abre(G, 'aberto', { l: 1 });
    const cons = c.x && c.v ? `${F(c.x)}, de longe, deixou a chamada de vídeo ligada a tarde inteira, cada um com o seu café e pouca conversa, do jeito certo.` : c.x ? `${F(c.x)} passou o dia com você, com bolo de caixinha e pouca conversa, do jeito certo.` : 'Você passou o dia em casa, com as fotos antigas e um café passado na hora.';
    return vary('luto', [
      () => `🕯️ Os seus ${a} chegaram num ano de luto, sem ${falecido(c.lu)}. Festa não combinava, e tudo bem. ${cons} Se der vontade, um jantar pequeno pode ser marcado em Ações → Minha festa.`,
      () => `🕯️ ${a} anos, e a primeira vez sem ${falecido(c.lu)}. ${familia().length ? 'A família sugeriu' : 'Quem ligou sugeriu'} deixar a festa pra outra hora. ${cons}`
    ], c);
  }
});

// dos 80 em diante: a família (ou a turma da praça) organiza tudo
// (morando fora, um filho adulto vem de longe para isso; os outros parentes ligam por vídeo)
const podeFamilia = G => B.kids().some(k => k.age >= 18) || B.npcs(['neto', 'irmao', 'sobrinho']).some(p => p.age >= 18 && aqui(G, p)) || praca(G).length >= 2 || turma(G).perto.length >= 2;
EVX({
  id: 'fe_familia', min: 70, max: 120, icon: '🎂',
  cond: G => !G.prison && !B.away() && podeFamilia(G),
  setup: G => {
    const fl = B.kids().filter(k => k.age >= 18).sort((x, y) => (y.bond || 0) - (x.bond || 0));
    const org = fl.find(k => aqui(G, k)) || fl[0] || one(B.npcs(['neto', 'sobrinho', 'irmao']).filter(p => p.age >= 18 && aqui(G, p))) || one(praca(G)) || one(turma(G).perto) || null;
    return org ? { org } : null;
  },
  fx: (G, c) => {
    const a = G.me.age, org = c.org, real = royalOn(G);
    abre(G, 'feito');
    const f = fazer(G, real ? 'palacio' : 'familia', { org });
    const longe = !real && !aqui(G, org), fi = f.cv.fam.length >= 3;
    const lugar = real ? 'mandou abrir o Salão dos Espelhos do palácio' : B.pick(['alugou o salão da paróquia', 'alugou o salão de festas do bairro', longe ? 'transformou a sua sala em salão de festas' : `abriu a própria casa pra ${fi ? 'parentada' : 'todo mundo'}`, 'alugou um salão com pista de dança e tecladista']);
    const quemOrg = ['filho', 'neto', 'sobrinho', 'irmao'].includes(org.rel) ? quem(org) : seuDona(org);
    const lead = `${real ? '👑' : '🎂'} ${a} anos! ${cap(quemOrg)} ${longe ? `chegou de viagem dois dias antes, sem avisar, e ${lugar}` : `organizou tudo e ${lugar}`}.`;
    // quem organizou já foi citado: não entra de novo na lista nem na conta
    const nv = f.cv.n - 2;
    const vieram = f.vieram.length ? ` ${nv === 1 ? 'Veio' : `Vieram ${nv} pessoas:`} ${comResto(f.vieram, nv - (f.cv.named - 1), real ? 'palacio' : 'familia')}.` : nv >= 3 ? ` Vieram ${nv} pessoas, entre vizinhos e amigos de amigos.` : ' Veio pouca gente, mas a gente certa.';
    const t = [lead + vieram].concat(f.resto).join(' ');
    efeitos(G, f.cv, 8, 12);
    if (org) B.bond(org, 5);
    const nm = real ? 'Baile no palácio, com a família real' : fi ? 'Festa com a família inteira' : 'Festa com todo mundo que te quer bem';
    registra(G, { k: 'niver', t: real ? 'palacio' : 'familia', nm, x: f.x, n: f.n, g: f.ids, s: f.s });
    memoria(G, a, fi || real ? `Festa de ${a} anos com a família inteira` : `Festa de ${a} anos organizada por ${F(org)}`, '🎂', org.id);
    const jornal = a === 100 ? imprensa(G, nm) : '';
    return { t: t + jornal, c: 'good' };
  }
});

// festa surpresa: quem organiza
const organizador = G => {
  const par = B.partner();
  if (par && (par.bond || 0) >= 60) return { p: par, tipo: 'par' };
  const a = G.me.age;
  if (a >= 50) { const k = B.kids().filter(x => x.age >= 22 && (x.bond || 0) >= 55 && aqui(G, x)); if (k.length) return { p: B.pick(k), tipo: 'filho' }; }
  const T = turma(G); const tm = T.perto.filter(p => (p.bond || 0) >= 50);
  if (tm.length) return { p: B.pick(tm), tipo: 'turma' };
  const bf = B.npcs('melhoramigo').filter(p => (p.bond || 0) >= 55 && aqui(G, p));
  if (bf.length) return { p: B.pick(bf), tipo: 'amigo' };
  if (a <= 21) { const ps = pais().filter(p => (p.bond || 0) >= 50 && aqui(G, p)); if (ps.length) return { p: B.pick(ps), tipo: 'pais' }; }
  const ir = B.npcs('irmao').filter(p => p.age >= 18 && (p.bond || 0) >= 60 && aqui(G, p));
  if (ir.length) return { p: B.pick(ir), tipo: 'irmao' };
  return null;
};
const chanceSurpresa = G => { const par = B.partner(); let p = 0.1; if (par && (par.bond || 0) >= 80) p += 0.06; if (B.trait('carismatico')) p += 0.04; if (B.trait('timido')) p -= 0.03; if (turma(G).perto.length >= 3) p += 0.03; return B.clamp(p, 0.04, 0.25); };
const DESCULPA = {
  par: c => [`um jantar "só a dois"`, 'que o carro estava fazendo um barulho estranho e precisava de você pra "ouvir"', `uma visita rápida ${B.npcs('sogro').length ? 'à casa da família ' + dele(c.p) : 'a um casal de amigos'}`],
  filho: () => ['um almoço de domingo "normal"', 'uma visita rapidinha "pra mostrar a reforma da cozinha"', 'que precisava de ajuda com um documento no cartório'],
  turma: () => ['uma "reunião de emergência"', 'que precisava de ajuda pra carregar um armário', 'que tinha brigado com alguém e precisava desabafar num bar'],
  amigo: () => ['um café rapidinho', 'que precisava de ajuda pra montar um guarda-roupa', 'uma carona até o mecânico'],
  pais: () => ['um almoço de domingo "normal"', 'que precisava de ajuda pra arrumar a garagem'],
  irmao: () => ['um churrasco "só da família"', 'que precisava de ajuda com uma mudança']
};
const quemOrgW = org => (org.tipo === 'turma' ? `${F(org.p)}, da turma,` : ['par', 'filho', 'pais', 'irmao'].includes(org.tipo) ? quem(org.p) : F(org.p));
const surpresaCtx = G => {
  const org = organizador(G); if (!org) return null;
  const cv = convidados(G, 'surpresa', true);
  if (!cv.ids.includes(org.p.id)) { cv.ids.push(org.p.id); if (!isPar(org.p) && !cv.fam.includes(org.p) && !cv.turma.includes(org.p) && !cv.am.includes(org.p)) cv.am.unshift(org.p); cv.n++; cv.named++; }
  return { org, cv, desc: B.pick(DESCULPA[org.tipo]({ p: org.p })) };
};
const surpresaFim = (G, c, extra) => {
  const a = G.me.age;
  abre(G, 'feito');
  const mm = momentos(G, 'surpresa', c.cv, {});
  const fim = fecho('surpresa', mm.c);
  efeitos(G, c.cv, 8, 12); B.bond(c.org.p, 6);
  const s = nota(G, 'surpresa', c.cv, mm.list);
  registra(G, { k: 'niver', t: 'surpresa', nm: `Festa surpresa (de ${F(c.org.p)})`, x: mm.list[0] || fim, n: c.cv.n, g: c.cv.ids, s });
  memoria(G, a, `Festa surpresa de ${a} anos, armada por ${F(c.org.p)}`, '🎉', c.org.p.id);
  return [extra].concat(mm.list, fim ? [fim] : []).filter(Boolean).join(' ');
};
EVX({
  id: 'fe_surpresa_d', min: 18, max: 79, icon: '🎉',
  cond: G => !G.prison && !B.away() && !!organizador(G),
  setup: G => surpresaCtx(G),
  fx: (G, c) => {
    const vieram = quemVeio(c.cv, c.org.p);
    const nv = Math.max(3, c.cv.n - 2);
    const lead = `🎉 Festa surpresa nos seus ${G.me.age}! ${cap(quemOrgW(c.org))} inventou ${c.desc} e, quando você abriu a porta, ${nv} pessoas gritaram "SURPRESA!" ao mesmo tempo${vieram.length ? ': ' + comResto(vieram, nv - (c.cv.named - 1), 'surpresa') : ''}.`;
    const falt = quemFaltou(c.cv, G);
    return { t: surpresaFim(G, c, [lead].concat(falt).join(' ')), c: 'good' };
  }
});
// o único popup do pacote: a surpresa dos 21 (fora de ano de Retrospectiva, com o ano ainda vazio)
EVX({
  id: 'fe_surpresa', min: 18, max: 79, icon: '🎉', title: 'Surpresa!',
  cond: G => !G.prison && !B.away() && !!organizador(G),
  setup: G => { const c = surpresaCtx(G); if (c) st(G).pop = G.year; return c; },
  text: (G, c) => {
    const vieram = quemVeio(c.cv, c.org.p);
    return `${cap(quemOrgW(c.org))} inventou ${c.desc} pra te tirar de casa. Na volta, a luz da sala estava apagada e lá dentro alguém tossiu. Quando você acendeu: "SURPRESA!". Estavam lá ${vieram.length ? `${lista(vieram)}, e mais um monte de gente` : 'os vizinhos, a moça da padaria e um monte de gente agachada atrás do sofá'}.`;
  },
  choices: [
    { t: 'Chorar de emoção', fx: (G, c) => { S('hap', 3); return { t: surpresaFim(G, c, [`Você chorou antes do parabéns, durante o parabéns e depois do parabéns. ${F(c.org.p)} chorou junto.`].concat(quemFaltou(c.cv, G)).join(' ')), c: 'good' }; } },
    { t: 'Fingir que já sabia', fx: (G, c) => ({ t: surpresaFim(G, c, ['"Eu já sabia", você disse. Ninguém acreditou: a sua cara na hora da luz acesa já estava no grupo da família.'].concat(quemFaltou(c.cv, G)).join(' ')), c: 'good' }) },
    { t: 'Ir direto pro bolo', fx: (G, c) => ({ t: surpresaFim(G, c, ['Você cumprimentou todo mundo com a boca cheia de brigadeiro. Prioridades.'].concat(quemFaltou(c.cv, G)).join(' ')), c: 'good' }) }
  ]
});

// ======================================================================
// O GANCHO DO ANO: um destes por idade redonda
// ======================================================================
const fire = (G, id) => {
  const e = B.EVENTS.find(x => x.id === id); if (!e) return false;
  let ok = false; try { ok = !e.cond || !!e.cond(G); } catch (er) { ok = false; }
  if (!ok) return false;
  return !!B.fireEvent(e);
};
const popOk = G => {
  const s = st(G), W = B.sys.world;
  if (G.me.age !== 21 || (B.meta && B.meta.settings && B.meta.settings.fast)) return false;
  if (W && W.retroYear && W.retroYear(G)) return false;
  if (B.anoCheio && B.anoCheio(G)) return false;
  if ((G.yr && G.yr.npop) || (G._queue || []).length) return false;
  return s.pop == null || G.year - s.pop >= 4;
};
// casa própria nova: vista na hora (menu) ou no gancho do ano; a casa da família herdada não conta
const casaNova = (G, s = st(G)) => {
  const h = myHouse(G);
  if ((G.home || null) !== (s.hm || null)) { s.hm = G.home || null; s.hmY = G.year; }
  if (!h || h.fam || s.hw.includes(h.uid) || s.hmY == null || G.year - s.hmY > 1 || royalOn(G)) return null;
  return h;
};
FE.casaNova = casaNova;
B.on('year', G => {
  if (!G || !G.me || G.dead) return;
  const s = st(G), a = G.me.age;
  casaNova(G, s);
  s.cy = G.city; s.ct = G.country;
  // o aniversário redondo do ano que passou e ficou sem festa
  if (s.R && s.R.y !== G.year && s.R.k === 'aberto') {
    registra(G, { y: s.R.y, a: s.R.a, k: 'niver', t: 'pulou', nm: 'Passou em branco', x: s.R.l ? 'Ano de luto: ninguém falou em festa.' : 'Ninguém organizou nada, nem você.', n: 0, s: 3 });
    s.R.k = 'pulou';
  }
  if (a < 18 || !redonda(a) || (s.R && s.R.y === G.year)) return;
  let ok = false;
  if (G.prison) ok = fire(G, 'fe_prisao');
  else if (B.away()) ok = fire(G, 'fe_marte');
  else if (lutoDe(G)) ok = fire(G, 'fe_luto');
  else if (a >= 80 && B.chance(0.8)) ok = fire(G, 'fe_familia');
  else if (a < 80 && B.chance(FE.knob.surp != null ? FE.knob.surp : chanceSurpresa(G))) {
    if (popOk(G)) { ok = fire(G, 'fe_surpresa'); if (ok && G.yr) G.yr.dsCap = Math.min(G.yr.dsCap == null ? 1 : G.yr.dsCap, 1); }
    if (!ok) ok = fire(G, 'fe_surpresa_d');
  }
  if (!ok && !G.prison && !B.away()) ok = fire(G, 'fe_aviso');
  if (!ok) abre(G, G.prison ? 'prisao' : B.away() ? 'marte' : 'aberto');
}, 88);
B.on('newLife', G => { if (G) { const s = st(G); s.hm = G.home || null; s.cy = G.city; s.ct = G.country; } }, 60);

// ======================================================================
// CHÁ DE CASA NOVA
// ======================================================================
const PRESENTES = ['três panos de prato iguais', 'dois porta-retratos sem foto', 'um abridor de garrafa (você já tinha quatro)', 'uma planta que vai precisar de muita fé', 'um jogo de copos que não fecha a dúzia', 'um quadro "Lar doce lar" com erro de ortografia', 'uma panela de pressão que assusta só de olhar', 'um tapete de porta escrito "volte sempre (mas avise)"'];
const CHA_MOM = [
  c => c.viz ? `${c.viz.nm}, ${vizW(c.viz)}, veio conhecer "${g('o vizinho novo', 'a vizinha nova')}" e saiu sabendo a metragem, o valor da parcela e o seu signo.` : null,
  c => c.x ? `${F(c.x)} pediu um tour pela casa e abriu todos os armários, inclusive o da bagunça, que ninguém deveria abrir.` : null,
  () => 'A brincadeira foi adivinhar o presente pelo pacote. Você errou todos e pagou prenda: imitar o corretor fazendo a visita.',
  c => c.x ? `${F(c.x)} trouxe sal grosso e arruda "pra proteger a casa" e espalhou pelos cantos antes de qualquer um tirar o casaco.` : null
];
const chaCasa = async () => {
  const G = B.G; if (!G || !G.me || G.dead) return null;
  const s = st(G), h = casaNova(G, s); if (!h) return { t: 'O chá de casa nova já passou da hora: a casa já não é tão nova assim.', icon: '🏠' };
  const prev = convidados(G, 'casa', false);
  const total = P(custoBase(G, 'casa', prev.n));
  if (!B.pay(total)) return { t: `O chá sai uns ${R$(total)}, entre salgadinho e refrigerante. Por enquanto, a casa nova fica só pra você.`, icon: '💸' };
  const cv = convidados(G, 'casa', true);
  const vieram = quemVeio(cv), ad = (cv.listed && cv.listed.length ? cv.listed : adultos(cv)).filter(p => p && p.age >= 14);
  const pr = B.shuffle(PRESENTES).slice(0, 3);
  const c = { viz: cv.viz, x: one(ad) };
  const mom = vary('cha_mom', CHA_MOM, c);
  const nome = h.name ? String(h.name).replace(/ \(na planta\)$/, '') : 'casa nova';
  const t = `🏠 Chá de casa nova (${nome}), com ${pess(cv.n - 1)}${vieram.length ? ': ' + comResto(vieram, cv.n - 1 - cv.named, 'casa') : ''}. Presentes: ${lista(pr)}. ${mom || ''} Conta: ${R$(total)}.`.replace(/\s+/g, ' ');
  s.hw.push(h.uid); if (s.hw.length > 12) s.hw.splice(0, s.hw.length - 12);
  efeitos(G, cv, 4, 7);
  const H = B.sys.home; if (G.hm && typeof G.hm.astral === 'number') G.hm.astral = B.clamp(G.hm.astral + 4);
  if (H && B.limit) B.limit('houseparty', 1);
  registra(G, { k: 'casa', t: 'casa', nm: `Chá de casa nova: ${nome}`, x: mom || `Presentes: ${lista(pr)}.`, n: cv.n, g: cv.ids, s: nota(G, 'casa', cv, [mom || '']) });
  return { t, icon: '🏠', c: 'good' };
};
FE.chaCasa = chaCasa;

// ======================================================================
// DESPEDIDA (mudança de cidade pelo cidades.js ou de país pelo Emigrar)
// ======================================================================
const DESP = {
  cidade: [
    c => `🎈 Despedida ${deCid(c.de)}: ${lista(c.ch)} ${c.v('se juntou', 'se juntaram')} ${c.lugar} pra te dar tchau. Teve faixa, bolo e um discurso ${c.x ? de(c.x) : 'da turma'} que começou engraçado e terminou com todo mundo chorando.`,
    c => `🎈 Antes da mudança, ${lista(c.ch)} ${c.v('fez', 'fizeram')} uma despedida ${c.lugar}. ${c.mae ? 'Sua mãe mandou junto uma marmita congelada "pra primeira semana" e uma lista de recomendações de três páginas.' : `${c.x ? F(c.x) : 'Alguém'} te deu uma camiseta escrita "volta logo". Você ainda nem tinha ido.`}`,
    c => `🎈 Despedida ${deCid(c.de)} ${c.lugar}, com ${lista(c.ch)}. ${c.x ? F(c.x) : 'Alguém'} ficou ${c.x ? gp(c.x, 'encarregado', 'encarregada') : 'encarregado'} de mandar foto da rua todo mês, "pra você não esquecer". Você não vai esquecer.`
  ],
  pais: [
    c => `🎈 Despedida antes do embarque: ${lista(c.ch)} ${c.v('fez um churrasco, assinou', 'fizeram um churrasco, assinaram')} uma bandeira ${c.band} pra você levar e ${c.v('escondeu', 'esconderam')} ${c.doce} na sua mala "pra saudade".`,
    c => `🎈 No aeroporto, ${lista(c.ch)} ${c.v('apareceu', 'apareceram')} com cartaz, balão e choro coletivo. O segurança perguntou se era casamento. Era despedida, que é quase a mesma coisa.`,
    c => `🎈 A despedida foi ${c.lugar}, com ${lista(c.ch)}. Na saída, ${c.x ? F(c.x) : 'alguém'} te entregou um envelope "pra abrir só lá". Era uma foto de todo mundo e um bilhete: "${c.casa ? 'não perde o sotaque daqui' : 'não volta com sotaque'}".`
  ]
};
// o que vai escondido na mala, conforme o país de onde se sai
const DOCE = { BR: 'um engradado de doce de leite', PT: 'duas caixas de pastel de nata', AO: 'um pacote de doce de ginguba', US: 'três potes de pasta de amendoim', CA: 'duas garrafas de xarope de bordo', GB: 'quatro caixas de chá', AU: 'três pacotes de biscoito de aveia', JP: 'uma coleção de biscoitos de arroz', KR: 'um pote de kimchi muito bem fechado', AR: 'duas caixas de alfajor', ES: 'três barras de torrone', MX: 'um saco de doce de tamarindo', FR: 'três potes de geleia de damasco', IT: 'dois pacotes de biscoito de amêndoa', DE: 'uma lata de biscoito de gengibre', BO: 'um bolinho real embrulhado em papel com brasão' };
// de0/ct0: cidade e país de onde você está saindo (a turma e a família contam a partir de lá)
const despedida = (G, tipo, de0, ct0) => {
  if (!G || !G.me || G.dead || G.me.age < 16) return null;
  const ref = { city: de0 || G.city, country: ct0 || G.country };
  const T = turma(G, ref), longeDeCasa = ref.country !== nasceu(G);
  // quem fica: a turma de lá, os amigos e a família adulta (morando fora, a família já estava longe)
  const tm = T.perto;
  const fam = longeDeCasa ? [] : familia(['mae', 'pai', 'irmao', 'avo', 'filho']).filter(p => p.age >= 18 && !p.livesWith).slice(0, 3);
  const am = (longeDeCasa ? B.friends().filter(p => p.tr_from === ref.country) : B.friends()).filter(p => !tm.includes(p) && !T.longe.includes(p)).sort((x, y) => (y.bond || 0) - (x.bond || 0)).slice(0, 2);
  const ps = uniq(fam.concat(tm, am)).filter(p => !isPar(p));
  if (!ps.length || !B.chance(0.85)) return null;
  const ch = [];
  const pp = ps.filter(p => p.rel === 'mae' || p.rel === 'pai');
  if (pp.length === 2) ch.push(paisM(pp)); else if (pp.length) ch.push(quem(pp[0]));
  const outros = ps.filter(p => !pp.includes(p) && !tm.includes(p)).slice(0, 2);
  outros.forEach(p => ch.push(quem(p)));
  if (tm.length && T.nm) ch.push(`a turma ${NMt(T.nm)}`);
  const pl = ch.length > 1 || pp.length === 2;
  const c = { de: ref.city, ch, v: (a1, b1) => (pl ? b1 : a1), x: one(ps.filter(p => !['mae', 'pai'].includes(p.rel))), mae: pp.find(p => p.rel === 'mae'), lugar: B.pick(longeDeCasa ? ['no bar de sempre', 'na pracinha do bairro', 'no apartamento apertado de alguém'] : ['no bar de sempre', pp.some(p => p.rel === 'mae') ? 'na casa da sua mãe' : 'na calçada da sua rua', 'na pracinha do bairro', 'num rodízio de pizza']), doce: DOCE[ref.country] || DOCE.BR, casa: longeDeCasa, band: ref.country === 'BR' ? 'do Brasil' : doP(ref.country) };
  if (!c.mae && c.lugar === 'na casa da sua mãe') c.lugar = 'no bar de sempre';
  const t = vary('desp_' + tipo, DESP[tipo], c);
  if (!t) return null;
  ps.forEach(p => B.bond(p, B.rand(2, 4)));
  S('hap', B.rand(1, 3));
  registra(G, { k: 'desp', t: tipo, nm: tipo === 'pais' ? `Despedida ${ref.country === 'BR' ? 'do Brasil' : doP(ref.country)}` : `Despedida ${deCid(ref.city)}`, x: firstSent(t), n: ps.length + B.rand(3, 10), g: ps.map(p => p.id), s: 40 + B.rand(0, 20) });
  return t;
};
FE.despedida = despedida;

// ======================================================================
// FESTA DE APOSENTADORIA (na firma; com informal ou servidor, a família faz o almoço)
// ======================================================================
let QUIET_APOS = false;
const festaApos = (G, an) => {
  if (!an) return '';
  const cols = an.cols.filter(p => p && p.alive), ch = an.chefe && an.chefe.alive ? an.chefe : null, col = one(cols);
  let t;
  if (an.firma && (cols.length || ch)) {
    t = vary('apos_f', [
      () => `🎂 Festa de despedida na firma: bolo, discurso ${ch ? `${gp(ch, 'do chefe', 'da chefe')} ${F(ch)}` : 'do RH'} e um quadro com a sua foto do crachá de anos atrás (cabelo duvidoso).${cols.length >= 2 ? ` ${F(cols[0])} e ${F(cols[1])} disputaram quem fica com a sua cadeira.` : col ? ` ${F(col)} já sentou na sua cadeira pra "testar".` : ''}`,
      () => `🎂 Na despedida da firma, ${col ? F(col) : 'o pessoal'} organizou um amigo secreto de aposentadoria em que todo mundo te deu um pijama. Você saiu com ${B.rand(5, 9)} pijamas e nenhum remorso.`,
      () => `🎂 Teve bolo de despedida, cartão assinado pela firma e ${col ? F(col) + ' chorando mais que você' : 'gente que você nem conhecia chorando mais que você'}. Na saída, o porteiro bateu continência.`
    ], {});
  } else {
    const fam = uniq([B.partner()].concat(B.kids().filter(k => k.age >= 14), pais())).filter(p => p && aqui(G, p));
    const x = one(fam) || one(B.friends().filter(p => aqui(G, p))), xN = x ? (AMIG.includes(x.rel) ? F(x) : quem(x)) : famAqui(G).length ? 'a família' : 'a vizinhança';
    t = vary('apos_c', [
      () => `🎂 Pra comemorar a aposentadoria, ${xN} fez um almoço com faixa escrita "${g('Aposentado', 'Aposentada')}, enfim!" e um despertador embrulhado pra presente, "pra você jogar pela janela".`,
      () => `🎂 A aposentadoria teve churrasco no domingo, com ${xN} na churrasqueira e um bolo em forma de rede. Você deitou na rede de verdade logo depois.`
    ], {});
    cols.length = 0;
  }
  const g0 = cols.slice(0, 4).concat(ch ? [ch] : []);
  g0.forEach(p => B.bond(p, 3));
  S('hap', B.rand(2, 4));
  registra(G, { k: 'apos', t: an.firma ? 'firma' : 'casa', nm: 'Festa de aposentadoria', x: firstSent(t), n: g0.length + B.rand(6, 20), g: g0.map(p => p.id), s: 45 + B.rand(0, 15) });
  return QUIET_APOS ? '' : t;
};

// ======================================================================
// TELAS
// ======================================================================
const INTRO = {
  18: 'Maioridade! E a conta da festa, pela última vez, tem ajuda dos seus pais.',
  21: 'Vinte e um: a idade perfeita pra uma festa sem discurso (ou quase).',
  30: 'A crise dos 30 se cura com festa (dizem).',
  40: 'Quarenta: a vida começa, a festa também.',
  50: 'Meio século merece festa à altura.',
  60: 'Sessenta: a festa pode acabar às dez, e ninguém vai reclamar.',
  70: 'Setenta anos de história pra contar no microfone.',
  80: 'Oitenta! A família inteira está esperando um sinal seu.',
  90: 'Noventa anos: cada vela é um capítulo.',
  100: 'Cem anos. Não existe festa grande demais.'
};
const previa = (G, k) => {
  const cv = convidados(G, k === 'viagem' ? 'jantar' : k, false);
  return cv;
};
const viewFesta = () => {
  const G = B.G, s = st(G), a = G.me.age, R = s.R, items = [];
  const aberto = R && R.y === G.year && R.k === 'aberto';
  const casa = casaNova(G, s);
  if (aberto) {
    const intro = a === 18 ? (pais().length ? INTRO[18].replace('dos seus pais', dosPais(pais())) : 'Maioridade! Agora a festa, e a conta, são com você.') : a === 80 && famAqui(G).length < 2 ? 'Oitenta! E ainda sobra fôlego pra escolher o sabor do bolo.' : INTRO[a];
    items.push({ note: esc(royalOn(G) ? 'O cerimonial da Casa Real aguarda as suas ordens.' : fora(G) ? 'Longe de casa: festa com os amigos de lá e a família por chamada de vídeo.' : (intro || `${a} anos: dá pra comemorar do seu jeito.`)) });
    const lu = R.l ? lutoDe(G) : null;
    if (R.l) items.push({ note: esc(`🕯️ Ano de luto${lu ? `, sem ${falecido(lu)}` : ''}. Ninguém vai estranhar se a festa ficar pra depois; um jantar pequeno também é comemoração.`) });
    items.push({ h: `Festa de ${a} anos` });
    const ests = ESTILOS(G);
    if (R.l) ests.sort((x, y) => (y.k === 'jantar') - (x.k === 'jantar'));
    for (const e of ests) {
      const cv = previa(G, e.k), tot = P(custoBase(G, e.k, cv.n)), dv = divisao(G, tot);
      const casaCheia = e.casa && e.k === 'laje' && B.used('houseparty') >= 1;
      const falta = dv.voce > 0 && G.money < dv.voce;
      let sub = e.d;
      if (casaCheia) sub = 'A casa já teve festa este ano';
      else if (falta) sub = `Faltam ${R$(dv.voce - G.money)}`;
      else if (e.k !== 'viagem' && e.k !== 'palacio') sub += cv.n > 1 ? ` · uns ${cv.n} convidados` : ' · só você e quem passar na porta';
      if (dv.pais > 0 && !casaCheia) sub += ` · ${paisM(dv.ps)} ${dv.voce > 0 ? (dv.ps.length > 1 ? 'ajudam' : 'ajuda') : dv.ps.length > 1 ? 'pagam' : 'paga'}`;
      items.push({ icon: e.icon, t: e.n, s: sub, r: tot > 0 ? R$(dv.voce > 0 ? dv.voce : tot) : 'grátis', dis: casaCheia || falta, hot: R.l && e.k === 'jantar', fn: () => UI().act(() => darFesta(e.k)) });
    }
    items.push({ icon: '🙈', t: 'Deixar passar', s: R.l ? 'Sugerido neste ano' : 'Sem festa este ano (ninguém precisa saber a idade)', fn: () => UI().act(pular) });
    const cv = convidados(G, royalOn(G) ? 'palacio' : 'laje', false), ch = quemVeio(cv), falt = turma(G).longe;
    items.push({ h: 'Lista de convidados' });
    items.push({ icon: '👥', t: ch.length ? `${cv.named} ${cv.named === 1 ? 'pessoa' : 'pessoas'} na lista` : 'A lista está curtinha', s: ch.length ? cap(lista(ch)) : 'Quem vier, vem pelo bolo', r: '' });
    if (falt.length) items.push({ icon: '🎙️', t: `${lista(falt.slice(0, 3).map(F))} ${falt.length === 1 ? 'mora' : 'moram'} longe`, s: 'Deve chegar áudio de parabéns' });
    if (cv.video.length) items.push({ icon: '📱', t: 'Chamada de vídeo com a família', s: lista(cv.video.slice(0, 4).map(F)) });
  }
  if (casa) {
    const cv = convidados(G, 'casa', false), tot = P(custoBase(G, 'casa', cv.n));
    items.push({ h: 'Casa nova' });
    items.push({ icon: '🏠', t: 'Chá de casa nova', s: `${String(casa.name || 'Casa nova').replace(/ \(na planta\)$/, '')} · ${cv.n > 1 ? `uns ${cv.n} convidados` : 'convidados: os vizinhos'}${G.money < tot ? ` · faltam ${R$(tot - G.money)}` : ''}`, r: R$(tot), dis: G.money < tot, fn: () => UI().act(chaCasa) });
  }
  if (!aberto && !casa) items.push({ empty: 'Nenhuma festa pendente por enquanto.' });
  if (s.h.length) items.push({ icon: '🎉', t: 'Minhas festas', s: `${s.h.length === 1 ? '1 registro' : s.h.length + ' registros'}`, go: true, fn: () => UI().push(viewMinhas) });
  return { title: aberto ? `Minha festa de ${a} anos` : 'Minha festa', items };
};
FE.viewFesta = viewFesta;

// "Minhas festas": as festas, quem nunca falta e a mais memorável
const NOME_K = { niver: '🎂', casa: '🏠', desp: '🎈', apos: '🏖️', cha: '🎈' };
const ICON_T = { laje: '🍖', bar: '🍻', tema: '🪩', viagem: '✈️', palacio: '👑', jantar: '🕯️', familia: '🎂', surpresa: '🎉', casa: '🏠', prisao: '🎂', marte: '🧁', pulou: '🙈', cidade: '🎈', pais: '🧳', firma: '🏖️', revelacao: '🎈', bebe: '🍼' };
const OUTRAS = [
  [/^Festa de 15 anos/, '👑', () => 'Festa de 15 anos'],
  [/^Casou-se com (.+)$/, '💒', m => `Casamento com ${m[1]}`],
  [/^Bodas de (prata|ouro) com (.+)$/, '🥂', m => `Bodas de ${m[1]} com ${m[2]}`],
  [/^Formou-se (?:em|no|na) (.+)$/, '🎓', m => `Formatura: ${m[1]}`]
];
const viewMinhas = () => {
  const G = B.G, s = st(G), items = [];
  const fs = s.h.filter(e => e.t !== 'pulou'), pul = s.h.filter(e => e.t === 'pulou');
  if (!s.h.length) return { title: 'Minhas festas', items: [{ empty: 'Nenhuma festa por aqui ainda. O bolo está esperando.' }] };
  const conv = fs.reduce((x, e) => x + (e.n || 0), 0);
  items.push({ tiles: [
    { icon: '🎉', t: String(fs.length), s: fs.length === 1 ? 'festa' : 'festas' },
    { icon: '👥', t: B.num(conv), s: 'convidados, somando tudo' },
    { icon: '🙈', t: String(pul.length), s: pul.length === 1 ? 'aniversário em branco' : 'aniversários em branco' },
    { icon: '🎂', t: String(fs.filter(e => e.k === 'niver').length), s: 'aniversários comemorados' }
  ] });
  if (pul.length >= 3 && !fs.length) items.push({ note: esc(`Você deixou ${pul.length} aniversários redondos passarem em branco. Recorde de discrição.`) });
  const best = fs.slice().sort((x, y) => (y.s || 0) - (x.s || 0))[0];
  if (best) {
    items.push({ h: 'A mais memorável' });
    items.push({ icon: ICON_T[best.t] || '🎉', t: best.k === 'niver' ? `${best.a} anos · ${best.nm}` : best.nm, s: best.x || (best.n > 1 ? `${best.n} convidados` : 'Festa pequena'), r: String(best.y) });
  }
  const ranking = Object.entries(s.g).map(([id, n]) => [B.npc(id), n]).filter(x => x[0] && x[0].rel !== 'pet' && x[1] >= 2).sort((x, y) => y[1] - x[1]).slice(0, 3);
  if (ranking.length) {
    items.push({ h: 'Quem nunca falta' });
    for (const [p, n] of ranking) items.push({ av: p, t: `${F(p)}${p.alive ? '' : ' ✝'}`, s: `${B.relName(p)}${p.alive ? '' : ' (saudade)'}`, r: `${n} festas` });
  }
  items.push({ h: 'Todas as festas' });
  for (const e of s.h.slice().reverse()) {
    const t = e.k === 'niver' ? `${e.a} anos · ${e.nm}` : e.nm;
    items.push({ icon: ICON_T[e.t] || NOME_K[e.k] || '🎉', t, s: e.t === 'pulou' ? 'Sem festa' : `${e.n ? pess(e.n) + ' · ' : ''}${e.a} anos`, r: String(e.y), fn: e.x ? () => UI().info(t, e.x, ICON_T[e.t] || '🎉') : null });
  }
  const outras = [];
  for (const m of (G.moments || [])) for (const [re, ic, f] of OUTRAS) { const r = re.exec(m.t || ''); if (r) { outras.push({ icon: ic, t: f(r), s: `${m.age} anos`, r: String(m.year || '') }); break; } }
  if (outras.length) { items.push({ h: 'Outras festas da vida' }); items.push(...outras.slice(-8)); }
  return { title: 'Minhas festas', items };
};
FE.viewMinhas = viewMinhas;

// Ações: só aparece quando tem festa pra dar (aniversário redondo aberto ou casa nova)
const pendente = G => { if (!G || !G.me || G.dead || G.me.age < 18) return null; const s = st(G), R = s.R, ab = !!(R && R.y === G.year && R.k === 'aberto'); const casa = casaNova(G, s); return ab || casa ? { ab, casa } : null; };
B.addMenu('acts', {
  id: 'fe_festa', order: 14, min: 18, top: true,
  cond: G => !!pendente(G),
  item: G => {
    const pd = pendente(G); if (!pd) return null;
    const a = G.me.age;
    if (pd.ab && pd.casa) return { icon: '🎉', t: 'Festas', s: `Seus ${a} anos e o chá de casa nova`, hot: true, go: true, fn: () => UI().push(viewFesta) };
    if (pd.ab) return { icon: '🎂', t: `Minha festa de ${a} anos`, s: st(G).R.l ? 'Ano de luto: um jantar pequeno, se quiser' : royalOn(G) ? 'Baile no palácio ou jantar íntimo' : 'Churrasco, barzinho, tema ou viagem', hot: !st(G).R.l, go: true, fn: () => UI().push(viewFesta) };
    return { icon: '🏠', t: 'Chá de casa nova', s: 'Casa nova pede festa (e pano de prato)', hot: true, go: true, fn: () => UI().push(viewFesta) };
  }
});
B.addMenu('me', {
  id: 'fe_minhas', order: 62, prison: true,
  cond: G => !!(G.fe && Array.isArray(G.fe.h) && G.fe.h.length),
  item: G => { const n = G.fe.h.filter(e => e.t !== 'pulou').length; return { icon: '🎉', t: 'Minhas festas', s: n ? `${n === 1 ? '1 festa' : n + ' festas'} na conta` : 'Até agora, só aniversários em branco', go: true, fn: () => UI().push(viewMinhas) }; }
});

// ======================================================================
// GANCHOS EM EVENTOS E FUNÇÕES DE OUTROS PACOTES (wrappers em tempo de execução, encadeados)
// ======================================================================
const EV = id => B.EVENTS.find(e => e && e.id === id);
const andCond = (id, f) => {
  const e = EV(id); if (!e || e._feC) return;
  const c0 = e.cond;
  e.cond = function (G) { let ok = true; try { ok = !!f(G); } catch (er) { ok = true; } if (!ok) return false; return !c0 || c0.apply(this, arguments); };
  e._feC = true;
};
const ganchos = () => {
  // as festas dos aniversários redondos agora são a tela "Minha festa" (com convidados de verdade): os popups antigos saem
  for (const id of ['hol_niver_18', 'hol_niver_30', 'hol_niver_40', 'hol_niver_50', 'hol_niver_60', 'hol_niver_80', 'hol_niver_100', 'ol_aniversario_80', 'sn_niver90']) andCond(id, () => false);
  // "seu aniversário" genérico (diário e o bar de 30 confirmados) não cai no ano redondo, que já tem a festa
  for (const id of ['hol_niver_surpresa', 'hol_niver_dia', 'hol_niver_prisao', 'ya_aniversario', 'ya_confirmados', 'am_niver', 'sn_niver_turma', 'as_aniversario']) andCond(id, G => !(G && G.me && redonda(G.me.age)));
  // aniversários dos outros anos que viram festa de verdade entram no registro (sem texto novo)
  const REG = [
    ['hol_niver_surpresa', /SURPRESA|fez a festa/, r => (/SURPRESA/.test(r) ? ['surpresa', 'Festa surpresa'] : ['casa', 'Festa que você mesmo organizou'])],
    ['ya_confirmados', /aparece|mesa|jantar/i, r => (/jantar/.test(r) ? ['jantar', 'Jantar com os íntimos'] : ['bar', 'Aniversário no bar'])]
  ];
  for (const [id, re, tipo] of REG) {
    const e = EV(id); if (!e || !Array.isArray(e.choices)) continue;
    for (const ch of e.choices) {
      if (!ch || typeof ch.fx !== 'function' || ch._feR) continue;
      const fx0 = ch.fx;
      ch.fx = function (G) {
        const r = fx0.apply(this, arguments);
        try { const t = r && (typeof r === 'string' ? r : r.t); if (G && G.me && typeof t === 'string' && re.test(t)) { const [k, nm] = tipo(t); registra(G, { k: 'niver', t: k, nm: nm.replace('mesmo', B.g('mesmo', 'mesma')), x: t.length <= 220 ? t : firstSent(t), n: k === 'jantar' ? 6 : B.rand(6, 20), g: B.friends().slice(0, 4).map(p => p.id), s: 35 + B.rand(0, 20) }); } } catch (er) { console.error('fe registro', er); }
        return r;
      };
      ch._feR = true;
    }
  }
  // a_aposentadoria já conta o bolo de despedida: a festa só fica registrada
  const ap = EV('a_aposentadoria');
  if (ap && Array.isArray(ap.choices)) for (const ch of ap.choices) {
    if (!ch || typeof ch.fx !== 'function' || ch._fe) continue;
    const fx0 = ch.fx;
    ch.fx = function () { const pv = QUIET_APOS; QUIET_APOS = true; try { return fx0.apply(this, arguments); } finally { QUIET_APOS = pv; } };
    ch._fe = true;
  }
};
ganchos();

// home.js: a festa em casa do tipo "Aniversário" vale como a festa do ano redondo (e não repete depois dela)
const HMx = B.sys.home;
if (HMx && typeof HMx.doParty === 'function' && !HMx.doParty._fe) {
  const d0 = HMx.doParty;
  const w = function (k) {
    const G = B.G;
    if (k === 'niver' && G && G.me) {
      const s = st(G), R = s.R;
      if (R && R.y === G.year && R.a === G.me.age && R.k !== 'aberto' && redonda(G.me.age)) return { t: `Os seus ${G.me.age} anos já tiveram festa este ano. Mais um bolo e a família pede exame de glicemia.`, icon: '🎂' };
    }
    const r = d0.apply(this, arguments);
    try {
      if (G && G.me && r && typeof r.t === 'string' && (r.c === 'good' || r.keep) && (k === 'niver' || k === 'cha')) {
        const s = st(G), m = /com (.+?)\. /.exec(r.t);
        const nomes = m ? m[1].split(/, | e /) : [];
        const ids = nomes.map(n => (G.npcs || []).find(p => p.alive && p.first === n && p.rel !== 'pet')).filter(Boolean).map(p => p.id);
        if (k === 'niver') {
          if (s.R && s.R.y === G.year && s.R.k === 'aberto') s.R.k = 'feito';
          registra(G, { k: 'niver', t: 'casa', nm: 'Festa em casa', x: firstSent(r.t.replace(/^.*?\. /, '')), n: ids.length + 1, g: ids, s: 38 + B.rand(0, 15) });
        } else registra(G, { k: 'cha', t: 'bebe', nm: 'Chá de bebê', x: firstSent(r.t.replace(/^.*?\. /, '')), n: ids.length + 1, g: ids, s: 40 + B.rand(0, 15) });
      }
    } catch (er) { console.error('fe casa', er); }
    return r;
  };
  w._fe = true; HMx.doParty = w;
}
// home.js sync: o cidades.js chama ao mudar de cidade (depois de trocar G.city): é a hora da despedida
if (HMx && typeof HMx.sync === 'function' && !HMx.sync._fe) {
  const s0 = HMx.sync;
  const w = function (G0) {
    const r = s0.apply(this, arguments);
    try {
      const G = G0 || B.G;
      if (G && G.me && !G.dead && G.fe) {
        const s = st(G);
        if (s.cy && G.city !== s.cy && G.country === s.ct && G.yr && G.yr.acts && (G.yr.acts.cd_mudar || 0) >= 1) { const t = despedida(G, 'cidade', s.cy, s.ct); if (t) B.log(t, 'good'); }
        s.cy = G.city; s.ct = G.country;
      }
    } catch (er) { console.error('fe mudança', er); }
    return r;
  };
  w._fe = true; HMx.sync = w;
}
// emigrar (acts.js; o cidadania.js já embrulha): a despedida sai antes da linha da mudança
const Ax = B.sys.acts;
if (Ax && typeof Ax.emigrate === 'function' && !Ax.emigrate._fe) {
  const e0 = Ax.emigrate;
  const w = async function () {
    const G = B.G, ct0 = G && G.country, cy0 = G && G.city;
    const r = await e0.apply(this, arguments);
    try {
      if (G && B.G === G && G.me && !G.dead && G.country !== ct0) {
        const t = despedida(G, 'pais', cy0, ct0);
        if (t) B.log(t, 'good');
        const s = st(G); s.cy = G.city; s.ct = G.country;
      }
    } catch (er) { console.error('fe emigrar', er); }
    return r;
  };
  w._fe = true; Ax.emigrate = w;
}
// aposentadoria (career.js, já embrulhada pelo emprego.js): festa na firma
const Cx = B.sys.career;
if (Cx && typeof Cx.retire === 'function' && !Cx.retire._fe) {
  const r0 = Cx.retire;
  const w = function (auto) {
    const G = B.G;
    let an = null;
    try { if (G && G.me && G.job && !(G.flags && G.flags.retired)) an = { firma: !!(G.tp && G.tp.firma), cols: colegas(G).slice(0, 4), chefe: chefe(G) }; } catch (er) { an = null; }
    const r = r0.apply(this, arguments);
    try {
      if (an && G && B.G === G && !G.dead && G.flags && G.flags.retired) {
        const t = festaApos(G, an);
        if (t) { if (!auto && r && typeof r.t === 'string') r.t += ' ' + t.replace(/^\S+ /, ''); else B.log(t, 'good'); }
      }
    } catch (er) { console.error('fe aposentadoria', er); }
    return r;
  };
  w._fe = true; Cx.retire = w;
}
// gravidez.js: o chá revelação entra no registro das festas
const GVx = B.sys.gravidez;
if (GVx && typeof GVx.cha === 'function' && !GVx.cha._fe) {
  const c0 = GVx.cha;
  const w = async function () {
    const G = B.G;
    const r = await c0.apply(this, arguments);
    try {
      if (G && B.G === G && r && r.c === 'good' && typeof r.t === 'string') {
        const ps = B.npcs(['mae', 'pai', 'irmao', 'avo', 'sogro', 'melhoramigo', 'amigo']).filter(x => !x.away && x.age >= 4).slice(0, 8);
        const par = B.partner();
        const ids = uniq((par ? [par] : []).concat(ps)).map(p => p.id);
        registra(G, { k: 'cha', t: 'revelacao', nm: 'Chá revelação', x: firstSent(r.t), n: ids.length + 1, g: ids, s: 50 + B.rand(0, 15) });
      }
    } catch (er) { console.error('fe chá', er); }
    return r;
  };
  w._fe = true; GVx.cha = w;
}

// exposto para testes
FE._qa = { pendente, ESTILOS, custoBase, organizador, lutoDe, turma, colegas, vizinho, praca, quemVeio, fire, popOk, festaApos, abre, pular };
})();
