/* BoboLife — frescor: cada vida, uma vida nova (prefixo cf_)
   CARREGAR DEPOIS de todos os pacotes de js/sys que criam ou trocam eventos (inclusive diario.js e longas.js) e ANTES de js/music.js.

   1. MEMÓRIA ENTRE VIDAS. O diário (diario.js) já lembra as frases e as notícias; aqui ficam os POPUPS. js/game.js entrega os
      candidatos do ano a B.frescor.sorteia: o dado de sempre decide QUANTOS popups saem, e a memória decide QUAIS (nunca visto primeiro,
      visto há pouco quase nunca). O total por ano não muda. Marco da vida (p >= 0,3) e capítulo de história não perdem a vez.
   2. CARAS. B.frescor.caras(id, [...]) dá outras situações a um evento que já existe (textos em frescor_caras*.js). A cara sorteada fica
      no contexto do popup (c.cf), então salva, recarrega e valida como sempre.
   3. ECO. Raro, no máximo um por vida: alguém ou alguma coisa de uma vida sua que já acabou (frescor_eco.js).

   4. FIOS. Cada vida sorteia quais histórias longas vai ter (turma, rua, rival, lata...). Ver CF.fio.

   Vida: G.cf = { id, u: marcas de 3 letras do que já apareceu nesta vida, ec: o eco desta vida }.
   Entre vidas: B.meta.cf = { v: [[id, u], ...] }, da mais recente para a mais antiga, com teto. Some sem problema ao apagar os dados. */
'use strict';
(function () {
const B = window.B;
if (!B || !B.on || !B.fireEvent) return;
const CF = B.frescor = B.sys.frescor = {};
// "sua avó" só se houver uma viva; senão, outra pessoa da casa ou da rua (textos antigos de js/events)
// quem passou dos 24 sem nunca ter tido par: o encontro que a vida já oferece dá certo mais vezes (sem popup a mais)
B.tarda = p => p + (B.G.me.age >= 24 && !B.G.npcs.some(n => /^(namorado|noivo|conjuge|ex|amante)$/.test(n.rel)) ? 0.19 : 0);
B.vovo = (alt = 'a vizinha') => (B.npcs('avo').some(p => p.g === 'f') ? 'sua avó' : alt);

// ======================================================================
// MEMÓRIA
// ======================================================================
const NUNCA = 99, VIDAS = 24, TETO = 9000, NESTA = 960; // vidas lembradas, marcas somadas das vidas passadas, marcas da vida atual
const ABC = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_';
const conta = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; h = (h ^ (h >>> 15)) >>> 0; return ABC[h & 63] + ABC[(h >>> 6) & 63] + ABC[(h >>> 12) & 63]; };
const MARCAS = new Map(), marca = s => { let h = MARCAS.get(s); if (h === undefined) { if (MARCAS.size > 6000) MARCAS.clear(); MARCAS.set(s, h = conta(s)); } return h; }; // as mesmas milhares de chaves voltam todo ano
const fatia = u => { const s = new Set(); for (let i = 0; i + 3 <= u.length; i += 3) s.add(u.substr(i, 3)); return s; };
const VELHAS = new Map(); // as vidas passadas não mudam: a mesma lista volta de quatro em quatro anos
const fatiaV = u => { let s = VELHAS.get(u); if (!s) { if (VELHAS.size > 60) VELHAS.clear(); VELHAS.set(u, s = fatia(u)); } return s; };
const est = (G = B.G) => {
  if (!G.cf || typeof G.cf !== 'object') G.cf = {};
  if (!G.cf.id) G.cf.id = marca(String(Math.random())) + marca(String(Date.now() + Math.random()));
  if (typeof G.cf.u !== 'string') G.cf.u = '';
  return G.cf;
};
CF.st = est;
const metaV = () => { const m = B.meta && B.meta.cf; return m && Array.isArray(m.v) ? m.v.filter(x => Array.isArray(x) && typeof x[1] === 'string') : []; };
let mem = null;
const vezes = L => { const m = new Map(); for (let i = L.length - 1; i >= 0; i--) for (const h of L[i]) m.set(h, i + 1); return m; }; // marca -> há quantas vidas foi a última vez
const memo = () => {
  const d = est();
  if (!mem || mem.id !== d.id || mem.meta !== (B.meta && B.meta.cf)) mem = { id: d.id, meta: B.meta && B.meta.cf, eu: fatia(d.u), ant: vezes(metaV().filter(x => x[0] !== d.id).map(x => fatiaV(x[1]))) };
  return mem;
};
// há quantas vidas isto apareceu: 0 = nesta · 1 = na passada · ... · NUNCA
const ha = k => { const m = memo(), h = marca(k); return m.eu.has(h) ? 0 : m.ant.get(h) || NUNCA; };
const anota = k => {
  const m = memo(), h = marca(k); if (m.eu.has(h)) return;
  const d = est(); m.eu.add(h); d.u += h;
  if (d.u.length > NESTA * 3) { d.u = d.u.slice(-NESTA * 3); m.eu = fatia(d.u); }
};
CF.ha = ha; CF.anota = anota;
// entre várias caras que servem, a que faz mais vidas que não sai
CF.menos = (k, ids) => {
  if (!ids.length) return null;
  let best = -1, out = [];
  for (const i of ids) { const v = ha(k + '#' + i); if (v > best) { best = v; out = [i]; } else if (v === best) out.push(i); }
  const r = out[Math.floor(Math.random() * out.length)];
  anota(k + '#' + r);
  return r;
};
CF.fp = (k, arr) => arr[CF.menos(k, arr.map((_, i) => i))];
// a mesma escolha sem gastar sorteio (vale desde o berço): o empate sai do nome e da data de nascimento
CF.quieto = (k, ids) => {
  const G = B.G, me = G.me;
  if (!G.cf || !G.cf.id) G.cf = Object.assign({ u: '' }, G.cf, { id: ('000000' + Date.now().toString(36)).slice(-6) });
  let best = -1, out = [], h = 7;
  for (const i of ids) { const v = ha(k + '#' + i); if (v > best) { best = v; out = [i]; } else if (v === best) out.push(i); }
  for (const c of k + me.first + me.last + (me.birth ? me.birth.d * 31 + me.birth.m : 0) + G.year) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const r = out[((h ^ (h >>> 13)) >>> 0) % out.length];
  anota(k + '#' + r);
  return r;
};
// B.freshPick, flavor.js e time.js perguntam a B.fresco (diario.js), que só lembrava de 3 vidas: agora são as mesmas 24 daqui
if (B.fresco) B.fresco = (k, ids) => (!B.G || !B.G.me || !ids.length ? B.pick(ids) : CF.menos('f:' + k, ids));
// leva a memória desta vida para fora do save; marca repetida só fica na vida mais recente
const guarda = () => {
  const G = B.G; if (!G || !B.meta) return;
  const d = est(G); if (!d.u) return;
  const vistas = new Set(), v = []; let n = 0;
  for (const [id, u] of [[d.id, d.u]].concat(metaV().filter(x => x[0] !== d.id)).slice(0, VIDAS + 1)) {
    let s = '';
    for (const h of id === d.id ? fatia(u) : fatiaV(u)) { if (vistas.has(h) || n >= TETO) continue; vistas.add(h); s += h; n++; }
    if (s) v.push([id, s]);
  }
  B.meta.cf = Object.assign({}, B.meta.cf, { v });
  if (mem) mem.meta = B.meta.cf;
  if (!B.diario && B.saveMeta) B.saveMeta(); // com o diário, quem grava é ele, logo depois (mesma hora, um salvamento só)
};
const hFim = G => { try { if (G && G.me && (G.dead || G.me.age % 4 === 0)) guarda(); } catch (e) { console.error('frescor guarda', e); } };
hFim.afterDeath = true;
B.on('afterYear', hFim, 990);
B.on('death', () => { try { guarda(); } catch (e) { console.error('frescor morte', e); } }, 90);
B.on('newLife', G => { mem = null; if (G) G.rt = {}; }, 1);

// ======================================================================
// OS FIOS DA VIDA (G.rt)
// Toda vida tinha a mesma cena na rua aos 8, a mesma turma aos 12 e a mesma lata aos 15. Agora cada uma sorteia os seus fios aos 5 anos
// (antes disso o jogo pode estar só com os arquivos do berço), e o fio da vida passada quase nunca volta na seguinte.
// CF.fio(k): a idade em que o fio começa (1 = quando der), ou 0 se esta vida não tem. Save da 13 não tem G.rt e fica com todos, na idade de lá.
// ======================================================================
// e: eventos que abrem o fio (a memória entre vidas já lembra deles) · v: idade de sempre · a: idades possíveis, com peso
const FIOS = {
  turma: { e: ['ig_turma'], v: 12, a: [[12, 5], [13, 3], [14, 2]] }, rua: { e: ['bz_oito'], v: 8, a: [[7, 2], [8, 3], [9, 3], [10, 2]] },
  rival: { e: ['pastel', 'vulcao', 'penalti', 'caneta', 'etiqueta', 'moletom'].map(k => 'rv_' + k) }, lata: { e: ['ig_lata'], v: 15, a: [[15, 5], [16, 3], [17, 2]] },
  moda: { e: ['in_moda'] }, vaga: { e: ['ph_vaga'] }, amor: { e: ['ph_amor'] }, frase: { e: ['sz_frase'] },
  onibus: { e: ['sz_on'], v: 8, a: [[7, 2], [8, 3], [9, 3], [10, 3], [11, 2]] }
};
const GRANDES = ['turma', 'rua', 'rival']; // toda vida tem um; uma em cada cinco tem dois
const tece = (G, r) => {
  const h = {}; for (const k in FIOS) h[k] = Math.min(...FIOS[k].e.map(i => ha('e:' + i))); // há quantas vidas
  const vem = k => B.chance(h[k] <= 1 ? 0.2 : 0.6);
  const L = GRANDES.map(k => [Math.pow(Math.random(), 1 / ([1, 0.15, 0.6][h[k]] || 1)), k]).sort((x, y) => y[0] - x[0]).slice(0, B.chance(0.2) ? 2 : 1).map(x => x[1]);
  if (L.includes('turma') && B.chance(0.7)) L.push('lata');
  for (const k of ['moda', 'vaga', 'amor', 'frase', 'onibus']) if (vem(k)) L.push(k);
  for (const k of L) r[k] = FIOS[k].a ? B.pickW(FIOS[k].a, x => x[1])[0] : 1;
  r.y = G.year;
};
CF.fio = k => {
  const G = B.G, r = G && G.rt; if (!G || !G.me) return 0; if (!r) return FIOS[k].v || 1;
  if (!r.y) { if (G.me.age < 5) return 0; tece(G, r); }
  return r[k] || 0;
};
// de uma família de cenas (ids), as n que esta vida pode mostrar: sorteadas uma vez, as da vida passada quase nunca. Save da 13: todas.
CF.cota = (k, ids, n) => {
  const r = B.G && B.G.rt; if (!r) return ids; const c = r.c || (r.c = {});
  return c[k] || (c[k] = ids.map(i => [Math.pow(Math.random(), 1 / ([1, 0.2, 0.6][ha('e:' + i)] || 1)), i]).sort((x, y) => y[0] - x[0]).slice(0, n).map(x => x[1]));
};
B.on('year', G => { if (G.rt && !G.rt.y && G.me.age >= 5) CF.fio('rua'); }, 3);

// ======================================================================
// A ORDEM DOS CANDIDATOS DO ANO (chamado por js/game.js)
// ======================================================================
const MARCO = 0.3;
// peso de um popup pelo número de vidas desde a última vez (índice 0 = já saiu nesta vida)
const PESO = [0.01, 0.004, 0.007, 0.011, 0.016, 0.023, 0.032, 0.044, 0.06, 0.08, 0.11, 0.3, 0.43, 0.48, 0.53, 0.58, 0.63, 0.68, 0.73, 0.78, 0.82, 0.86, 0.9, 0.94, 0.97];
// a raiz achata a chance: evento de 0,02 disputa de verdade com o de 0,1 (antes a mesma centena de favoritos levava a vaga em toda vida)
const leve = p => (p <= 0.012 ? p * 4.5 : Math.sqrt(p)); // herança da gata e bilhete dourado são raros de propósito: não entram no achatamento
// o que não muda num evento (a marca na memória e se é continuação) é calculado uma vez só
const FICHA = new Map(), ficha = e => { let f = FICHA.get(e); if (!f || f.id !== e.id) FICHA.set(e, f = { id: e.id, h: marca('e:' + e.id), c: /_[2-9]$/.test(e.id) }); return f; };
// vida sem o fio do amor (ou da vaga): solteiro (ou sem emprego), quem puxa assunto é o encontro às cegas, o ex, o antigo chefe... eventos que já existiam e quase não saíam
const CHAMA = { amor: ['a_app_encontro', 'a_paquera_onibus', 'a_crush_trabalho', 'rl_encontro_cegas', 'hol_namor_solteiro', 'a_ex_oi_sumida', 'ya_ex_mercado', 'pt_pet_parque', 'rz_casamento_caipira'], vaga: ['wk_ex_chefe'] };
const chama = G => (G.rt && G.me.age >= 20 ? [].concat(!CF.fio('amor') && !B.partner() ? CHAMA.amor : [], !CF.fio('vaga') && !G.job ? CHAMA.vaga : []) : []);
// marco da vida, capítulo de história e continuação (_2, _3...) não perdem a vez
const fixo = e => !!e.chain || ficha(e).c || (e.p ?? 0.05) >= MARCO;
// parte dos sorteados sempre deu em nada (a cena pede um gato, um cunhado...). Quem nunca viu a cena tropeça mais nisso do que quem
// repete as mesmas, então a perda de sempre é descontada aqui e a vaga que sobra vai para o próximo da roda.
const FALHA = a => (a < 5 ? 0.06 : a < 18 ? 0.18 : 0.33);
let vez = null; // { s: sorteados do ano, l: próximos da roda }
// a roda dos que não são marco, na ordem do peso (chance do evento x tempo sem aparecer, sem repor). A condição só é conferida quando chega a vez de cada um
const fazRoda = (G, todos) => {
  const ch = chama(G), m = memo(), E = [], W = [];
  let tot = 0;
  for (const e of todos) {
    if (!e.choices || e.chain) continue; const f = ficha(e); if (f.c) continue; const p = e.p ?? 0.05; if (!(p > 0) || p >= MARCO) continue;
    let w = leve(p); if (m.eu.has(f.h)) w *= PESO[0]; else { const v = m.ant.get(f.h); if (v) w *= PESO[v] ?? 1; } if (ch.length && ch.includes(e.id)) w *= 10;
    E.push(e); W.push(w = Math.max(1e-6, w)); tot += w;
  }
  let n = E.length;
  return { shift() {
    while (n > 0) {
      let r = Math.random() * tot, i = 0, u = -1;
      for (; i < E.length; i++) { if (!W[i]) continue; u = i; r -= W[i]; if (r <= 0) break; }
      if (u < 0) break; tot -= W[u]; W[u] = 0; n--;
      if (B.podeSair(E[u], G)) return E[u];
    }
    n = 0; return null;
  } };
};
// L: quem já ganhou no dado do ano e pode sair; todos: quem tem a idade (a condição ainda não foi olhada)
CF.sorteia = (L, todos) => {
  const autos = L.filter(e => !e.choices), q = FALHA(B.G.me.age);
  // 1) o dado de sempre: quantos popups passariam, e em que ordem
  const saiu = L.filter(e => e.choices && (fixo(e) || !B.chance(q)));
  if (!saiu.length) return autos;
  // 2) quem não é marco cede a vaga para o mais novo da roda
  if (saiu.every(fixo)) return saiu.concat(autos);
  const roda = fazRoda(B.G, todos), r = saiu.map(e => (fixo(e) ? e : roda.shift())).filter(Boolean);
  vez = { s: new Set(r.filter(e => !fixo(e))), l: roda };
  return r.concat(autos);
};
B.on('year', () => { vez = null; }, 91);
const viu = e => { try { anota('e:' + e.id); } catch (er) { console.error('frescor viu', er); } };
// popup sorteado com um botão só ("Recusar", porque o dinheiro não dá para o resto) não é escolha: a vez passa para o próximo da roda.
// Quem tem uma saída só de propósito diz uma: 1 no evento. Escolha que depende do contexto da cena conta como disponível
const sobram = (L, G, c) => L.filter(ch => { try { return !ch.cond || !!ch.cond(G, c); } catch (er) { return true; } }).length;
const umaSo = (e, G) => !e.uma && !CARAS[e.id] && e.choices.length > 1 && sobram(e.choices.filter(ch => !(ch.cond && ch.cond.length > 1)), G, {}) + e.choices.filter(ch => ch.cond && ch.cond.length > 1).length < 2;
const fire0 = B.fireEvent;
B.fireEvent = function (e) {
  const G = B.G, dado = !!(e && e.choices && G && vez && vez.s.has(e)); let r = false; if (!dado || !umaSo(e, G)) { exige = dado; try { r = fire0.apply(this, arguments); } finally { exige = false; } }
  if (!e || !e.choices || !G) return r;
  if (r) { viu(e); return r; }
  if (!vez || !vez.s.has(e)) return r;
  for (let n = 0; n < 20 && !(G.yr && G.yr.dsCap <= 0); n++) { const x = vez.l.shift(); if (!x) break; if (umaSo(x, G)) continue; exige = true; let s = false; try { s = fire0(x); } finally { exige = false; } if (s) { viu(x); return true; } }
  return false;
};

// ======================================================================
// QUEM E O QUE VOCÊ TEM NA VIDA (para as caras usarem a sua história)
// Tudo devolve gente viva e por perto, ou null. CF.v.nome(p): "sua mãe", "seu irmão Caio", "Juliano".
// ======================================================================
const SEU = ['mae', 'pai', 'avo', 'tio', 'irmao', 'primo', 'filho', 'neto', 'conjuge', 'cunhado', 'sobrinho', 'padrasto', 'enteado', 'sogro', 'genro', 'namorado', 'noivo'], UNICO = ['mae', 'pai', 'conjuge', 'namorado', 'noivo'];
const F = p => (p ? p.first : '');
const nome = p => (!p ? '' : SEU.includes(p.rel) ? B.gp(p, 'seu ', 'sua ') + B.relName(p).toLowerCase() + (UNICO.includes(p.rel) ? '' : ' ' + F(p)) : F(p));
const perto = p => { const H = B.sys.home; try { return B.perto(p) && (!H || !H.perto || H.perto(B.G, p)); } catch (e) { return !p.away; } };
const um = (rel, min = 0, max = 130, bond = 25) => { const L = B.npcs(rel).filter(p => p.age >= min && p.age <= max && (p.bond == null || p.bond >= bond) && perto(p)); return L.length ? B.pick(L) : null; };
const low = x => (x && !/^DJ/.test(x) ? x.charAt(0).toLowerCase() + x.slice(1) : x);
CF.v = {
  F, nome, Nome: p => B.cap(nome(p)), de: p => (SEU.includes(p.rel) ? B.gp(p, 'do ', 'da ') : 'de ') + nome(p), ele: p => B.gp(p, 'ele', 'ela'), um, low, perto,
  mae: () => um('mae'), pai: () => um('pai'), resp: () => um('mae') || um('pai') || um('avo'), avo: () => um('avo'), irmao: (a, b) => um('irmao', a, b),
  par: () => { const p = B.partner(); return p && p.alive && !p.away ? p : null; },
  filho: (a, b) => um('filho', a, b), neto: (a, b) => um('neto', a, b),
  amigo: a => um('melhoramigo', a || 0) || um('amigo', a || 0),
  bicho: sp => { const L = B.npcs('pet').filter(p => !sp || [].concat(sp).includes(p.species)); return L.length ? B.pick(L) : null; },
  rival: () => { try { const R = B.sys.rival, r = R && R.rival && R.rival(B.G); return r && r.alive && !r.away && B.G.rv && B.G.rv.ok && B.G.rv.ct === B.G.country ? r : null; } catch (e) { return null; } },
  // o emprego de agora, em minúsculas ("professora de matemática"); null para quem não tem
  prof: () => { const G = B.G; if (!G.job || G.prison) return null; const t = B.jobTitle(); return t && t !== '—' ? (/^[A-ZÀ-Ý]{2}/.test(t) ? t : low(t)) : null; }, // VP continua VP
  br: () => B.G.country === 'BR', livre: () => !B.G.prison && !B.away(), comum: () => !B.G.prison && !B.away() && !(B.G.royal && B.G.royal.st && B.G.royal.st !== 'ex')
};

// ======================================================================
// CARAS DE UM EVENTO
// B.frescor.caras('id', [{ q: (G, c) => contexto a mais | true | nada (não serve agora), i: ícone, t: título, x: texto, o: [escolhas] }, ...])
// Sem "o", ficam as escolhas de sempre. A cena original continua no páreo como mais uma cara.
// ======================================================================
const val = (v, G, c) => (typeof v === 'function' ? v(G, c) : v);
const CARAS = CF.CARAS = {}; let exige = false; // exige: popup sorteado (não é capítulo de história), que precisa de pelo menos duas opções
const serve = (k, G, c) => { if (!k.q) return {}; try { const r = k.q(G, c); return r ? (r === true ? {} : r) : null; } catch (e) { console.error('cara', e); return null; } };
CF.caras = (id, L) => {
  const e = B.EVENTS.find(x => x.id === id); if (CARAS[id]) return null;
  if (!e && B.falta && B.falta()) return B.tarde(() => CF.caras(id, L)); // o arquivo do evento chega depois (as ondas do index.html)
  if (!e || !e.choices) return null;
  CARAS[id] = L;
  const s0 = e.setup, t0 = e.title, x0 = e.text, d0 = e.dx;
  e.setup = function (G) {
    const c = s0 ? s0.apply(this, arguments) : {}; if (!c) return c;
    const ks = CF._forca != null ? [CF._forca] : [0].concat(L.map((_, i) => i + 1)), ok = {};
    let ids = ks.filter(i => i === 0 || (ok[i] = serve(L[i - 1], G, c)));
    if (CF._forca == null && !e.uma) { const da = ids.filter(i => sobram(e.choices, G, Object.assign({}, c, ok[i], { cf: i })) > 1); if (da.length) ids = da; else if (exige) return null; } // cara em que só sobrou um botão fica para quem pode pagar
    const n = CF.menos('c:' + id, ids.length ? ids : [0]);
    if (!n) return c;
    const r = Object.assign({}, c, ok[n], { cf: n });
    if (L[n - 1].i) r.ic = val(L[n - 1].i, G, r);
    return r;
  };
  const cara = c => (c && c.cf && L[c.cf - 1]) || null;
  e.dx = (G, c) => { const k = cara(c); return val(!k ? d0 : k.dx != null ? k.dx : k.o ? null : d0, G, c); }; // assunto da linha no diário (diario.js)
  e.title = (G, c) => { const k = cara(c); return val(k && k.t != null ? k.t : t0, G, c); };
  e.text = (G, c) => { const k = cara(c); return val(k ? k.x : x0, G, c); };
  e.choices = e.choices.map(ch => { const q0 = ch.cond; return Object.assign({}, segue(ch), { cond: (G, c) => { const k = cara(c); return !(k && k.o) && (!q0 || q0(G, c)); } }); })
    .concat(...L.map((k, i) => (k.o || []).map(ch => { const q0 = ch.cond; return Object.assign({}, ch, { cond: (G, c) => !!c && c.cf === i + 1 && (!q0 || q0(G, c)) }); })));
  return e;
};

// ======================================================================
// A MESMA CENA, CONTADA DE OUTRO JEITO (palavra*.js)
// B.frescor.voz('id', [{ q, i, t, x, dx, r: [resposta, resposta, ...] }, ...]): r na ordem das escolhas do evento.
// Escolhas, ordem e efeitos são os do evento: o fx de sempre roda, e só o texto dele é trocado.
// resposta: texto | (c, r0, G) => texto (r0.t é o que o evento diria) | { b: se deu certo, m: se deu errado, n: nem um nem outro } | [rótulo novo da escolha, resposta] | nada (fica a de sempre)
// Sem q, a voz serve para a vida comum (fora da cela, na Terra, sem coroa).
// ======================================================================
const responde = (q, c, r0, G) => (typeof q === 'function' ? q(c, r0, G) : q && typeof q === 'object' ? (/good/.test(r0.c || '') ? q.b : /bad/.test(r0.c || '') ? q.m : q.n) : q);
CF.voz = (id, L) => {
  const e = B.EVENTS.find(x => x.id === id);
  if (!e) { if (B.falta && B.falta()) return B.tarde(() => CF.voz(id, L)); (CF.semEvento = CF.semEvento || []).push(id); return null; }
  if (!e.choices) return null;
  const N = L.map(k => Object.assign({}, k, { q: k.q || (() => CF.v.comum()) }));
  let A = CARAS[id];
  if (A) A.push(...N); else { A = N; if (!CF.caras(id, A)) return null; }
  const n0 = e.choices.length - A.reduce((s, k) => s + (k.o ? k.o.length : 0), 0), voz = c => { const k = c && c.cf && A[c.cf - 1]; return k && k.r ? k.r : null; };
  e.choices = e.choices.map((ch, i) => {
    if (i >= n0 || !ch.fx) return ch;
    const t0 = ch.t, f0 = ch.fx, de = c => { const r = voz(c); return r ? r[i] : null; };
    return Object.assign({}, ch, {
      t: (G, c) => { const q = de(c); return val(Array.isArray(q) && q[0] != null ? q[0] : t0, G, c); },
      fx: function (G, c) {
        const r = f0.apply(this, arguments), q0 = de(c), q = Array.isArray(q0) ? q0[1] : q0; if (!q) return r;
        const troca = x => { const o = typeof x === 'string' ? { t: x } : x; if (!o || typeof o.t !== 'string' || o.next) return x; let t = null; try { t = responde(q, c, o, G); } catch (er) { console.error('voz', id, er); } return t ? Object.assign({}, o, { t }) : x; };
        return r && typeof r.then === 'function' ? r.then(troca) : troca(r);
      }
    });
  });
  return e;
};
// ======================================================================
// CARAS DE UM POPUP DE SISTEMA (metas, sonho, retrospectiva... os que não são evento)
// B.frescor.troca(id, def => serve?, [{ q, f: (def, ctx, G) => { icon, title, text, html, choices } }, ...], { outro: chance })
// outro: se só sobrou cara vista nesta vida ou na passada, essa chance de dar a vaga a um evento que você nunca viu.
// cede: [quantas vezes na vida antes de começar a ceder, chance de ceder a vaga a um evento que você nunca viu]
// ======================================================================
const TROCAS = CF.TROCAS = [];
CF.troca = (id, test, L, o = {}) => TROCAS.push({ id, test, L, o });
// um evento de escolhas que não aparece há mais de dez vidas (ou nunca visto) e que caiba neste ano (null se não houver)
const novidade = G => {
  const a = G.me.age, L = B.EVENTS.filter(e => e.choices && !fixo(e) && (e.p ?? 0.05) > 0 && a >= (e.min ?? 0) && a <= (e.max ?? 130) && G.evDone[e.id] == null && (!G.prison || e.prison) && ha('e:' + e.id) > 10 && (!e.cond || (() => { try { return e.cond(G); } catch (er) { return false; } })()));
  const R = L.map(e => [Math.pow(Math.random(), 1 / Math.max(1e-6, leve(e.p ?? 0.05))), e]).sort((x, y) => y[0] - x[0]);
  for (const [, e] of R.slice(0, 12)) if (B.fireEvent(e)) return e;
  return null;
};
CF.novidade = novidade;
// popup de sistema que já saiu n vezes nesta vida dá a vaga, às vezes, a um evento que quase ninguém vê
CF.cede = (k, n, p) => { const G = B.G, d = est(G), q = d.q || (d.q = {}); if ((q[k] || 0) >= n && G._queue.length < 3 && B.chance(p) && novidade(G)) return true; q[k] = (q[k] || 0) + 1; return false; };
// a cara nova de um popup de sistema (o próprio def, se ninguém quis trocar; null se a vaga foi para um evento novo)
const ASSUNTO = { metas: 'A meta do ano', retro: 'Os últimos dez anos', sonho: 'O seu grande sonho', sonho2: 'Outro sonho, talvez', pos: 'Depois da escola', caps1: 'A cápsula do tempo', caps2: 'A cápsula do tempo', caps3: 'A cápsula do tempo', pedido: 'O pedido de casamento' }; // no diário (diario.js)
const vira = (def, preso) => {
  const G = B.G, T = TROCAS.find(x => x.test(def)); if (!T) return def;
  try {
    const ctx = {}, ids = T.L.map((k, i) => i).filter(i => (ctx[i] = serve(T.L[i], G, def)));
    if (!ids.length) return def;
    const melhor = Math.max(...ids.map(i => ha('s:' + T.id + '#' + i)));
    if (!preso && T.o.outro && melhor <= 2 && B.chance(T.o.outro) && novidade(G)) return null;
    if (!preso && T.o.cede && CF.cede(T.id, ...T.o.cede)) return null;
    const n = CF.menos('s:' + T.id, ids), r = T.L[n].f(def, ctx[n], G);
    return r ? Object.assign({}, def, { dx: ASSUNTO[T.id] || null }, r, { _cf: T.id }) : def;
  } catch (e) { console.error('frescor troca', T.id, e); return def; }
};
// a segunda tela de um popup ({ next }) não passa por B.popup: troca a cara dela também
const emenda = d => { const r = vira(d, true); return Object.assign({}, r, { choices: (r.choices || []).map(segue) }); };
const segue = ch => (!ch.fx ? ch : Object.assign({}, ch, { fx: function () { const r = ch.fx.apply(this, arguments); if (r && r.next && !r.next._cf) r.next = emenda(r.next); return r; } }));
const pop0 = B.popup;
B.popup = function (def) {
  const G = B.G;
  if (def && !def.ev && !def._cf && G && !G.dead) { const d = vira(def); if (!d) return; arguments[0] = d; }
  return pop0.apply(this, arguments);
};
})();
