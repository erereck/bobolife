/* BoboLife — Vidas prontas (prefixo ql_): começos fora do comum. Este arquivo é o motor: catálogo, estrelas, passado vivido e telas.
   Os começos moram em modos_vidas.js (B.sys.modos.vida({...})), os desenhos em modos_arte.js, e a vida de trás para a frente em modos_tras.js.

   Como um começo no meio da vida ganha biografia: o jogo VIVE os anos anteriores de verdade, no automático e em silêncio
   (B.newLife + B.ageUp), com um roteiro que garante os marcos (emprego, casamento, filho, prisão). Escola, amigos, rival, turma,
   INSS e álbum saem dos sistemas de sempre, e por isso o resto do jogo entende tudo. No fim, o diário antigo é resumido.

   Estado: G.ql = { m: id do começo, s: [idade em que cada estrela saiu, ou 0], ...o que o começo guardar }
   Entre vidas: B.meta.ql = { v: { id: estrelas em bits }, en: enfeite da tela inicial } */
'use strict';
(function () {
const B = window.B;
if (!B || !B.on) return;
B.sys = B.sys || {};
const QL = B.sys.modos = { V: [], arte: {}, vivendo: false };
const esc = s => B.esc(String(s == null ? '' : s));
const UI = () => B.ui;
const seguro = (fn, d) => { try { const v = fn(); return v === undefined ? d : v; } catch (e) { return d; } };
QL.seguro = seguro;

// d: { id, gr: 'meio'|'berco'|'regra', n, d (frase), rg (a regra, uma linha), idade, st: [{ t, ok(G), pr?(G), fim? }] × 3,
//      nasce?(o) opções de nascimento · passado? { de, ano(a, G, h), pronto(G, h) } · abre?(G) popup de abertura
//      nova?(G) logo depois do nascimento · ano?(G) fim de ano · pop?(G, def) mexe num popup · itens?(G) linhas da tela · herda?(G, velho) }
QL.vida = d => { QL.V.push(d); return d; };
QL.idade = (v, g) => (v && v.idade && typeof v.idade === 'object' ? v.idade[g] || v.idade.f : (v && v.idade) || 0);
QL.def = id => QL.V.find(v => v.id === id) || null;
QL.de = (G = B.G) => (G && G.ql && G.ql.m ? QL.def(G.ql.m) : null);
QL.e = (id, G = B.G) => !!(G && G.ql && G.ql.m === id && !G.dead);

// ======================================================================
// ESTRELAS (guardadas entre vidas; servem só de enfeite)
// ======================================================================
const M = () => { const m = B.meta; if (!m.ql || typeof m.ql !== 'object') m.ql = { v: {} }; if (!m.ql.v || typeof m.ql.v !== 'object') m.ql.v = {}; return m.ql; };
const bits = id => M().v[id] | 0;
const conta = b => (b & 1) + ((b >> 1) & 1) + ((b >> 2) & 1);
QL.estrelas = id => conta(bits(id));
QL.total = () => QL.V.reduce((s, v) => s + QL.estrelas(v.id), 0);
QL.maximo = () => QL.V.reduce((s, v) => s + v.st.length, 0);
QL.feito = id => M().v[id] != null;
QL.marca = (id, i) => { const m = M(), b = bits(id), n = i == null ? b : b | (1 << i); if (m.v[id] === n) return false; m.v[id] = n; B.saveMeta(); return n !== b; };
QL.M = M;

const gx = (t, G = B.G) => { const f = !!(G && G.me && G.me.g === 'f'); return String(t).replace(/\{([^|{}]*)\|([^{}]*)\}/g, (_, m, x) => (f ? x : m)).replace(/@/g, f ? 'a' : 'o'); };
QL.gx = gx;
const metaTxt = (s, G) => gx(typeof s.t === 'function' ? s.t(G) : s.t, G);
// confere as estrelas da vida atual; fim = a vida acabou
QL.confere = (G = B.G, fim) => {
  const v = QL.de(G); if (!v || G.god || QL.vivendo) return 0;
  const q = G.ql; q.s = Array.isArray(q.s) ? q.s : [0, 0, 0];
  let n = 0;
  v.st.forEach((s, i) => {
    if (q.s[i] || (s.fim && !fim) || !seguro(() => s.ok(G), false)) return;
    q.s[i] = G.me.age || 1; n++;
    QL.marca(v.id, i);
    const t = metaTxt(s, G);
    if (!fim) {
      B.log(`⭐ Estrela ${conta(q.s.reduce((x, y, j) => x | (y ? 1 << j : 0), 0))} de 3: ${t}.`, 'good big');
      B.memory('Ganhou uma estrela: ' + t, '⭐');
      if (UI() && UI().toast) UI().toast('Estrela: ' + t, '⭐', 'ach');
      B.sfx('ach'); B.confetti(70);
    }
  });
  return n;
};
B.on('afterYear', G => { if (!G.ql || QL.vivendo) return; const v = QL.de(G); if (v && v.ano && !G.dead) seguro(() => v.ano(G)); }, 60);
B.on('afterYear', G => { if (G.ql && !G.dead) QL.confere(G); }, 96);
B.on('death', G => { if (G && G.ql) QL.confere(G, true); }, 40);

// ======================================================================
// O COMEÇO ENTRA NA VIDA
// ======================================================================
let PROX = null; // { id } enquanto a vida nova nasce
B.on('newLife', (G, legacy, o) => {
  if (legacy) {
    const velho = o && o.ql && QL.def(o.ql.m);
    delete G.ql;
    if (velho && velho.herda) seguro(() => velho.herda(G, o));
    return;
  }
  if (!PROX) return;
  const v = QL.def(PROX.id); if (!v) return;
  G.ql = { m: v.id, s: [0, 0, 0] };
  if (v.cedo) { try { v.cedo(G, o); } catch (e) { console.error('ql cedo', v.id, e); } }
}, 2);
B.on('newLife', (G, legacy, o) => {
  if (legacy || !G.ql || QL.vivendo) return;
  const v = QL.de(G); if (v && v.nova) { try { v.nova(G, o); } catch (e) { console.error('ql nova', v.id, e); } }
}, 200);

// ======================================================================
// POPUPS: alguns começos mexem no que a vida pergunta
// ======================================================================
const passa = def => { const G = B.G, v = !QL.vivendo && def && !def._ql ? QL.de(G) : null; if (!v || !v.pop || G.dead) return def; try { const r = v.pop(G, def) || def; r._ql = 1; return r; } catch (e) { console.error('ql popup', v.id, e); return def; } };
const pop0 = B.popup;
B.popup = function (def) { return pop0.call(this, passa(def)); };
if (B.restoreQueue) { const rq0 = B.restoreQueue; B.restoreQueue = function (G) { const r = rq0.apply(this, arguments); if (G && G._queue && G.ql) G._queue = G._queue.map(passa); return r; }; }

// ======================================================================
// O PASSADO VIVIDO
// ======================================================================
const ARRISCA = /roub|furt|assalt|trapace|\btrair|suborn|fugir|larg|abandon|apost|casar|casamento agora|noiv|ador?t|engravid|bebê|um filho|emigr|mudar (de|para|pra)|sociedade|delat|espi|duelo|divórc|separa|termin|pular|provar?|brig|soco|xing|process|empresta|investir|comprar|SIM! 💍|jogar tudo|pegar a grana|ficar com o dinheiro|esconder|mentir/i;
const FORA_EV = /^(ag_|as_|he_|hs_|tb_reality|ry_|spy|k_viral|a_viralizou|s_|s2_|cr_heranca|cr_fas|w_heranca|a_heranca_tio|a_bolao|pt_heranca|md_|ol_|rb_|bb_|x_loteria|w_namoro_pede|a_primeiro_ape|k_golpe|a_golpe|s_golpe|ol_golpe|rz_golpe|a_mudanca|cn_|ft_|mu_|pl_|cv_|fu_|mq_|pq_|oc_|ob_|em_|ce_|si_|pz_|cu_|ln_|vb_|vs_|ar_|dc_|vi_)/;
// coisa de hoje não cabe na lembrança de ontem
const DE_HOJE = /zap|\bapps?\b|aplicativo|\blives?\b|selfie|stories|streaming|bobflix|\bpix\b|influenc|seguidor|bobogram|bobotube|drone|podcast|\bmeme|viraliz|\blinks?\b|home office|h[íi]brido|trabalho remoto|ubobo|\bsites?\b|grupo da família|no grupo|wi-?fi|celular|smart|notebook|e-mail|\bgps\b|online|internet|videochamada|figurinha|áudio de|vídeo|elei[çt]|votou|\burna|\bcopa\b|mundial|olimp|censo|pandemia|bobovirus|Bobo Brother|patinete|QR ?code|playlist|câmera|robô|foto nova|inflação|campe[ãa]o? do mundo|📰/i;

const troca = (o, k, v, vol) => { if (!o) return; const f0 = o[k], tinha = Object.prototype.hasOwnProperty.call(o, k); o[k] = v; vol.push(() => { if (tinha) o[k] = f0; else delete o[k]; }); };
// cala a interface e os minijogos enquanto o passado corre; devolve a função que põe tudo de volta
const silencio = dir => {
  const vol = [], fila = [], U = B.ui, nada = () => {}, W = typeof window !== 'undefined' ? window : globalThis;
  const metaAntes = JSON.stringify(B.meta);
  const S = { fila, resp: [] }, marca = k => { const b = B.G.log[B.G.log.length - 1], it = b && b.items[b.items.length - 1]; if (it) it[k] = 1; };
  const op = d => (d.choices && d.choices.length ? d.choices : [{ t: 'OK' }]);
  S.escolhe = d => {
    if (S.resp.length) return S.resp.shift();
    const c = op(d), bom = c.map((x, i) => i).filter(i => !ARRISCA.test(String(c[i].t) + ' ' + String(c[i].sub || '')));
    return bom.length ? B.pick(bom) : c.length - 1;
  };
  const roda = async d => {
    const c = op(d), i = B.clamp(S.escolhe(d), 0, c.length - 1), x = c[i];
    if (x && x.fx) { let r = x.fx(); if (r && r.then) r = await r; for (let k = 0; r && k < 4; k++) { const o = typeof r === 'string' ? { t: r } : r; if (o.t && !o.nolog) { B.log(o.t, o.c || ''); marca('pr'); } if (!o.next) break; const n = op(o.next), y = n[B.clamp(S.escolhe(o.next), 0, n.length - 1)]; r = y && y.fx ? await y.fx() : null; } }
    return i;
  };
  S.roda = roda;
  ['render', 'refresh', 'close', 'back', 'push', 'open', 'toast', 'pump', 'confetti', 'deathSoon', 'show', 'resetLog'].forEach(k => troca(U, k, nada, vol));
  troca(U, 'modal', async d => (d.input ? d.value || '' : roda(d)), vol);
  troca(U, 'confirm', async () => (S.resp.length ? !!S.resp.shift() : true), vol);
  troca(U, 'ask', async (t, x, v) => v || null, vol);
  troca(U, 'info', async () => 0, vol);
  troca(U, 'act', async fn => { const r = await fn(); const o = typeof r === 'string' ? { t: r } : r; if (o && o.t && !o.nolog) B.log(o.t, o.c || ''); }, vol);
  troca(B, 'sfx', nada, vol); troca(B, 'confetti', nada, vol); troca(B, 'save', nada, vol); troca(B, 'saveMeta', nada, vol);
  const vida = !!(dir && dir.vida); // vida de verdade adiantada (+10 anos): morte, conquistas e recordes valem
  if (!vida) troca(B, 'die', () => { const me = B.G && B.G.me; if (me) me.hea = Math.max(me.hea || 0, 45); }, vol);
  if (!vida && B.sys.ach) troca(B.sys.ach, 'unlock', nada, vol);
  const fe0 = B.fireEvent;
  troca(B, 'fireEvent', function (e) { if (e && (FORA_EV.test(e.id || '') || (dir && dir.sem && dir.sem.test(e.id || '')))) return false; return fe0.apply(this, arguments); }, vol);
  // caso de trabalho resolvido no passado: as pessoas ficam guardadas, a linha solta não entra no diário resumido
  const cor0 = B.cor;
  if (!vida && typeof cor0 === 'function') troca(B, 'cor', function (d) {
    if (!d || !/^oc(_causo)?:/.test(d.k || '') || typeof d.fn !== 'function') return cor0.apply(this, arguments);
    const f0 = d.fn; return cor0.call(this, Object.assign({}, d, { fn: function () { const a = new Set(((B.G.log.slice(-1)[0] || {}).items) || []), r = f0.apply(this, arguments); for (const it of ((B.G.log.slice(-1)[0] || {}).items) || []) if (!a.has(it)) it.qx = 1; return r; } }));
  }, vol);
  // minijogo do passado sai pelo resultado bom, sem abrir
  const MI = { quiz: async o => { const n = (o && o.n) || 4; return { correct: Math.max(1, n - B.rand(0, 1)), total: n }; }, interview: async () => 3, simon: async o => (o && o.rounds) || 4, maze: async () => true, fight: async () => true, penalty: async o => (o && o.n) || 4 };
  const mi = B.mini || {}; for (const k of new Set(Object.keys(mi).concat(Object.keys(MI)))) if (MI[k] || typeof mi[k] === 'function') troca(mi, k, MI[k] || (async () => 2), vol);
  if (B.m3 && B.m3.play) troca(B.m3, 'play', async () => ({ q: 1, auto: true }), vol);
  // os setTimeout do jogo (nome do bebê, tela da faculdade...) rodam na hora certa, dentro do passado
  const st0 = W.setTimeout; troca(W, 'setTimeout', f => { if (typeof f === 'function') fila.push(f); return 0; }, vol);
  S.espera = ms => new Promise(r => st0.call(W, r, ms || 0));
  S.escoa = async () => { let n = 0; while (fila.length && n++ < 60) { const f = fila.shift(); try { const r = f(); if (r && r.then) await r; } catch (e) { /* tela que não existe durante o passado */ } } };
  S.volta = () => {
    while (vol.length) vol.pop()();
    if (vida) return;
    // o passado não conta para as conquistas, recordes e álbuns de quem joga
    try { const a = JSON.parse(metaAntes), m = B.meta; for (const k of Object.keys(m)) if (!(k in a)) delete m[k]; for (const k of Object.keys(a)) m[k] = a[k]; } catch (e) { console.error('ql meta', e); }
  };
  return S;
};

const TRAB_GERAL = ['vendedor_loja', 'recepcionista', 'motorista_onibus', 'cozinheiro', 'mecanico', 'caixa_supermercado', 'cabeleireiro'];
// ajudantes do roteiro: cada um chama o sistema de verdade
const ajudantes = S => {
  const h = { S };
  h.log = (t, c) => { B.log(t, c || ''); const b = B.G.log[B.G.log.length - 1], it = b && b.items[b.items.length - 1]; if (it) it.ql = 1; }; // linha do roteiro: sempre fica no resumo
  h.res = r => { if (!r) return; const o = typeof r === 'string' ? { t: r } : r; if (o.t && !o.nolog) B.log(o.t, o.c || ''); };
  h.emprego = (ids, o = {}) => {
    const C = B.sys.career, G = B.G; if (!C || G.prison) return null;
    const ok = d => d && !C.check(d).length; if ((G.edu.level || 0) < 2 && G.me.age < 21) return null; // termina a escola primeiro
    let d = [].concat(ids || []).map(B.jobDef).find(ok);
    if (!d && !o.so) d = TRAB_GERAL.map(B.jobDef).find(ok) || B.pick(B.JOBS.filter(x => !x.pt && !x.concurso && !/^ml_/.test(x.id) && !(x.req && x.req.maxAge) && ok(x)));
    if (!d) return null;
    if (d.concurso) B.setFlag('passouConcurso');
    h.res(C.hire(d, d.concurso ? 'após passar no concurso público' : ''));
    if (G.job) G.job.perf = 70;
    return G.job;
  };
  h.par = (o = {}) => {
    const G = B.G, P = B.sys.people; let p = B.partner(); if (p) return p;
    p = B.newNpc({ rel: 'namorado', g: o.g || P.prefG(), age: G.me.age + B.rand(-4, 4), bond: B.rand(74, 90), look: B.rand(45, 90), int: B.rand(45, 90) });
    p.together = 0; B.incFlag('partners'); B.stat('hap', 8);
    B.memory('Começou a namorar ' + B.first(p), '💘', p.id);
    B.log(`Você começou a namorar ${B.name(p)}. 💘`, 'good big');
    return p;
  };
  h.casa = async (p = B.partner()) => {
    if (!p || p.rel === 'conjuge') return p;
    const G = B.G, m0 = G.money;
    if (p.rel === 'namorado') { p.rel = 'noivo'; B.memory('Ficou noiv' + B.o() + ' de ' + B.first(p), '💍', p.id); }
    p.bond = Math.max(p.bond, 78); G.money = B.price(60000); S.resp = [B.rand(0, 1)];
    h.res(await B.sys.people.wedding(p)); S.resp = [];
    G.money = m0; // festa paga pelas famílias
    if (p.rel !== 'conjuge') { p.rel = 'conjuge'; p.married = G.me.age; B.incFlag('marriages'); B.memory('Casou-se com ' + B.first(p), '💒', p.id); }
    if (G.flags.marriedAge == null) G.flags.marriedAge = G.me.age;
    return p;
  };
  h.filho = async (p = B.partner(), o = {}) => {
    const G = B.G, k = B.newNpc({ rel: 'filho', g: o.g || (B.chance(0.5) ? 'm' : 'f'), age: 0, last: G.me.last, av: B.mixAv(G.me.av, p ? p.av : null), bond: B.rand(78, 96) });
    if (p) k.otherParent = p.id;
    B.incFlag('kids'); B.stat('hap', 10);
    const ad = p && p.g === G.me.g;
    B.memory((ad ? 'Chegou ' : 'Nasceu ') + B.gp(k, 'o filho ', 'a filha ') + k.first, '👶', k.id);
    B.log(ad ? `A adoção saiu, e ${B.gp(k, 'seu filho', 'sua filha')} ${k.first} chegou em casa com uma sacola de fraldas e a cara de quem já morava ali. 👶` : `Nasceu ${B.gp(k, 'seu filho', 'sua filha')} ${k.first}! 👶`, 'good big');
    return k;
  };
  h.divorcia = async (delas) => { const p = B.spouse(); if (!p) return null; p.bond = Math.min(p.bond, 25); if (delas) B.sys.people.divorce(p, true); else { S.resp = [1]; h.res(await B.sys.people.divorce(p)); S.resp = []; } return p; };
  h.aluga = (nome, custo) => { const G = B.G; if (G.home) return; G.rent = { name: nome || 'Apartamento de 1 quarto', cost: custo || 14000, city: G.city }; B.setFlag('movedOut'); if (B.sys.home && B.sys.home.sync) B.sys.home.sync(G); };
  h.imovel = (o = {}) => {
    const G = B.G, v = B.price(o.value || 240000);
    const it = B.addItem({ kind: 'casa', name: o.name || 'Casa simples', icon: o.icon || '🏠', value: v, price: v, cond: o.cond || 78, cat: o.cat || 'casa', addr: '' });
    G.home = it.uid; G.rent = null; B.setFlag('movedOut'); B.incFlag('housesBought');
    if (!o.mudo) { B.memory(o.mem || 'Comprou a casa própria', '🔑'); B.log(o.log || `Você comprou a casa própria: ${it.name}. A chave é pequena para o tamanho da dívida.`, 'good big'); }
    if (B.sys.home && B.sys.home.sync) B.sys.home.sync(G);
    return it;
  };
  h.amigo = (n = 1) => { const G = B.G, L = B.friends(); while (L.length < n) { const p = B.newNpc({ rel: 'amigo', age: B.clamp(G.me.age + B.rand(-2, 2), 4, 99), bond: B.rand(58, 82) }); B.incFlag('friendsMade'); L.push(p); B.log(`Você fez amizade com ${B.name(p)}${G.me.age < 18 ? ' na escola' : ''}.`, 'good'); } return L; };
  h.faculdade = async (cursos) => {
    const G = B.G, e = G.edu, Sc = B.sys.school; if (!Sc || ['facul', 'tecnico', 'pos'].includes(e.stage) || (e.level || 0) < 2) return;
    const m = B.majorDef(B.pick([].concat(cursos))); if (!m) return;
    G.me.int = Math.max(G.me.int, (m.int || 40) + 6); G.yr.enem = 860; // a nota que passou
    S.resp = [0]; try { await Sc.enroll(m, 'facul'); } catch (er) { /* segue sem faculdade */ } S.resp = [];
  };
  return h;
};

// o passado inteiro fica em reais de hoje: o que a inflação do ano inflou volta ao tamanho
const deflaciona = G => {
  const f = G.cpi || 1; G.cpi = 1; if (!(f > 0) || f === 1) return;
  if (G.money > 0) G.money = Math.round(G.money / f); if (G.kidSave) G.kidSave = Math.round(G.kidSave / f);
  for (const a of G.assets) { if (a.value) a.value = Math.max(1, Math.round(a.value / f)); if (a.price) a.price = a.value && a.kind === 'casa' ? a.value : a.price; }
  for (const b of G.biz || []) if (b.value) b.value = Math.round(b.value / f);
  for (const n of G.npcs) if (n.money > 0) n.money = Math.round(n.money / f);
};
// um ano do passado no piloto automático
const anoAuto = async (dir, S, h) => {
  const G = B.G, a = G.me.age, e = G.edu, jb = (dir.estavel || (dir._ate && a >= dir._ate - 4)) && G.job ? Object.assign({}, G.job) : null, ch = jb && B.npcs('chefe')[0];
  if (!dir.vida && G.job && G.job.perf < 52) G.job.perf = B.rand(52, 66); // o passado de quem se vira: ninguém começa demitido por preguiça do piloto automático
  if (!B.ageUp()) { G._queue = []; B.ageUp(); }
  await S.escoa();
  let n = 0; while (G._queue.length && n++ < 20) { const d = G._queue.shift(); if (d.valid && !seguro(() => d.valid(), false)) continue; try { await S.roda(d); } catch (er) { /* popup que perdeu o sentido */ } await S.escoa(); }
  deflaciona(G);
  if (G.dead) { G._queue = []; return; }
  if (!dir.vida && G.me.hea < 35) G.me.hea = 35;
  for (const x of G.assets) if (x.kind === 'casa' && (x.cond ?? 90) < 62) x.cond = B.rand(66, 82);
  if (jb && !G.job && !G.prison && !G.flags.retired) { G.job = jb; if (ch) ch.rel = 'chefe'; const u = G.log[G.log.length - 1]; if (u) u.items = u.items.filter(i => !/demi[ts]|desempreg|cortes|faliu|exonerad|crise chegou/i.test(i.t)); }
  const b = a + 1;
  if (['fund', 'medio', 'facul', 'tecnico'].includes(e.stage) && B.sys.school && B.chance(0.35)) { try { const r = B.sys.school.study(); if (r && r.then) await r; } catch (er) { /* sem aula */ } if (e.grade < 55) e.grade = B.rand(55, 70); }
  if (b === 7) h.amigo(1); else if (b === 12 || b === 16) h.amigo(2);
  if (b >= 8 && b % 4 === 0 && B.SKILLS) { const L = QL._hob || (QL._hob = B.shuffle(Object.keys(B.SKILLS)).slice(0, 3)); B.skill(B.pick(L), B.rand(3, 9)); }
  if (dir.ano) await dir.ano(b, G, h);
  if (dir.curso && (b === 18 || b === 19 || b === 20) && e.stage === 'done' && (e.level || 0) < 4 && !dir._cf && (dir._cf = 1) && B.chance(dir.cp || 0.7)) await h.faculdade(dir.curso);
  if (!(typeof dir.parado === 'function' ? dir.parado(b) : dir.parado) && b >= 18 && !G.job && !G.prison && !['facul', 'tecnico', 'pos'].includes(e.stage) && !G.flags.retired) h.emprego(dir.jobs);
  await S.escoa();
  if (G._queue.length) G._queue = [];
};

// diário resumido: o nascimento, os marcos e, de vez em quando, uma miudeza
const nota = it => { const c = it.c || '', t = String(it.t || ''); if (!t) return 0; if (it.ql) return 12; if (it.qx) return 0; if (it.pr && it.k !== 'm') return 0; if (t.length > 260 || /diagnosticad|curou|Exame limpo|recuperou de|Alta médica|ZapZap|→|tela /.test(t)) return 0; return (/contratad|primeiro emprego|se mudou|alugou|faleceu|condenad/.test(t) ? 6 : 0) + (it.k === 'm' || it.k === 'l' ? 6 : 0) + (/\bbig\b/.test(c) ? 3 : 0) + (/^(Você (se |foi |começou|alugou|comprou|concluiu|virou|ficou|fez)|Nasceu|Sua? )/.test(t) ? 1 : 0) + (/\bgood\b|\bbad\b/.test(c) ? 1 : 0); };
QL.resume = (G, de0) => {
  const novo = []; let seco = 0;
  for (const b of G.log) {
    if (de0 != null && b.age <= de0) { novo.push(b); continue; }
    const L = (b.items || []).filter(it => it && it.t && (it.ql || (de0 != null ? !/^(Conhecid|Cunhad|Chefe|Ex-|Sogr).* faleceu|elei[çt]/.test(it.t) : !DE_HOJE.test(it.t))));
    if (b.age === 0) { novo.push({ age: 0, year: b.year, items: L.filter(it => !/^Traços de personalidade|^Sua família é/.test(it.t)).slice(0, 6) }); continue; }
        const P = L.map((it, i) => ({ it, i, n: nota(it) })).sort((x, y) => y.n - x.n || x.i - y.i);
    const fim = b.age >= G.me.age; let q = P.filter(x => x.n >= 6).slice(0, fim ? 5 : 3); if (!q.length) q = P.filter(x => x.n >= 3).slice(0, 1);
    if (!q.length) { if (++seco < 3 || fim || !P.length || P[0].n < 1) continue; q = P.slice(0, 1); }
    seco = 0; q.sort((x, y) => x.i - y.i);
    novo.push({ age: b.age, year: b.year, items: q.map(x => { const o = { t: x.it.t, c: x.it.c || '' }; if (x.it.k && x.it.k !== 'j') o.k = x.it.k; if (x.it.h) o.h = x.it.h; return o; }) });
  }
  G.log = novo;
  if (de0 == null) G.moments = (G.moments || []).filter(m => m && !DE_HOJE.test(m.t));
};

// vive tudo e devolve a vida pronta; tela(G, a, ate) desenha o progresso
QL.vive = async (v, o, tela) => {
  const dir = v.passado, ate = QL.idade(v, o.g), S = silencio(dir); let G = null;
  QL.vivendo = true; QL._hob = null; dir._cf = 0; dir._ate = ate; PROX = { id: v.id };
  const h = ajudantes(S);
  try {
    B.newLife(Object.assign({}, o, { cls: o.cls || v.cls || B.pick(['pobre', 'media', 'media']), year: 2026 - ate }));
    G = B.G; G._queue = [];
    if (dir.nasce) await dir.nasce(G, h);
    let t0 = Date.now();
    while (G.me.age < ate) {
      await anoAuto(dir, S, h);
      if (tela && Date.now() - t0 > 28 && !(typeof document !== 'undefined' && document.hidden)) { tela(G, G.me.age, ate); await S.espera(0); t0 = Date.now(); }
    }
    G.dead = null; G.prison = null; G._queue = []; G._deltas = {}; G.yr = { acts: {} }; G.cpi = 1; G.infl = 0.035;
    G.dis = G.dis.filter(d => !(B.DISEASES[d.id] || {}).lethal); // ninguém começa com sentença
    if (G.me.int > 86) G.me.int = B.rand(62, 86);
    const n0 = new Set(); for (const it of (G.log[G.log.length - 1] || { items: [] }).items) n0.add(it);
    if (dir.pronto) await dir.pronto(G, h);
    for (const it of G.log[G.log.length - 1].items) if (!n0.has(it)) it.ql = 1; // o que o roteiro escreve por último fica
    await S.escoa(); G._queue = []; G._deltas = {}; G.yr = { acts: {} };
    QL.resume(G); lido(G);
    if (G.hist.length) Object.assign(G.hist[G.hist.length - 1], { nw: B.netWorth(), hap: G.me.hap, hea: G.me.hea });
    B.sys.ach && (G.achLife = []);
  } finally { S.volta(); QL.vivendo = false; PROX = null; }
  B.meta.lives = (B.meta.lives || 0) + 1; QL.marca(v.id); B.saveMeta();
  return G;
};

// o celular de quem já viveu: as mensagens antigas estão lidas, só as três conversas mais recentes têm novidade
const lido = G => { const C = G.zap && G.zap.c; if (!C) return; Object.values(C).filter(c => c && !c.left).sort((a, b) => (b.t || 0) - (a.t || 0)).forEach((c, i) => { c.un = i < 3 ? Math.min(c.un || 0, 3 - i) : 0; }); };

// adianta anos de uma vida em andamento, no automático (a vida em três minutos)
QL.adianta = async (G, dir, anos) => {
  const S = silencio(dir), h = ajudantes(S), a0 = G.me.age; QL.vivendo = true; QL._hob = null; dir._cf = 0;
  try { for (let i = 0; i < anos && !G.dead; i++) { if (G.prison && i) break; await anoAuto(dir, S, h); } await S.escoa(); }
  catch (e) { console.error('ql adianta', e); } finally { S.volta(); QL.vivendo = false; }
  G._queue = []; G._deltas = {}; QL.resume(G, a0); lido(G);
};

// ======================================================================
// COMEÇAR
// ======================================================================
const temVida = () => { const s = B.loadSave && B.loadSave(); return !!(s && !s.dead); };
QL.pessoa = (v, g0) => {
  const g = g0 || (B.chance(0.5) ? 'm' : 'f'), ns = v.nasce ? seguro(() => v.nasce(g), {}) || {} : {}, country = ns.country || 'BR';
  const o = Object.assign({ g, country, city: B.pick(B.COUNTRIES[country].cities), last: B.lastName(country), cls: '', traits: [], av: B.avGen() }, ns, { g });
  o.first = ns.first ? (typeof ns.first === 'function' ? ns.first(g) : ns.first) : B.firstName(g, country);
  return o;
};
QL.comeca = async (id, o) => {
  const v = QL.def(id); if (!v || QL.vivendo) return null;
  o = o || QL.pessoa(v);
  B.clearSave(); B.G = null;
  const S = B.screens;
  if (v.passado) {
    if (B.ui.show && QL.telaVive) QL.telaVive(v, o);
    let G = null;
    try { G = await QL.vive(v, { g: o.g, first: o.first, last: o.last, country: o.country, city: o.city, cls: o.cls || undefined, traits: o.traits && o.traits.length ? o.traits : undefined }, QL.passoVive); }
    catch (e) { console.error('ql passado', id, e); B.G = null; UI().toast('Essa vida enguiçou no caminho. Tente de novo.', '🛠️'); if (S && S.title) S.title(); return null; }
    if (o.av) G.me.av = Object.assign({}, o.av);
    try { v.abre && v.abre(G); } catch (e) { console.error('ql abre', id, e); }
    B.save();
    if (S && S.game) S.game();
    return G;
  }
  PROX = { id };
  if (v.nl) { const n0 = B.newLife; B.newLife = x => { B.newLife = n0; return n0(Object.assign({}, x, v.nl(o))); }; }
  try {
    const d = { g: o.g, first: o.first, last: o.last, country: o.country, city: o.city, cls: o.cls || '', traits: (o.traits || []).slice(), av: o.av ? Object.assign({}, o.av) : null, challenge: '', mode: v.modo || '' };
    if (S && S.startLife && B.ui.show) S.startLife(d); else B.newLife(Object.assign({}, d, { cls: d.cls || undefined, traits: d.traits.length ? d.traits : undefined, challenge: null, mode: v.modo || null }));
  } finally { PROX = null; }
  QL.marca(v.id);
  try { v.abre && v.abre(B.G); } catch (e) { console.error('ql abre', id, e); }
  B.save(); if (B.ui.render) { B.ui.render(); if (B.ui.pump) B.ui.pump(); }
  return B.G;
};
// abertura padrão de um começo: popup com a situação e a regra
// (se a página fechar antes da resposta, a pergunta volta quando a vida for reaberta)
QL.capitulo = (v, text, choices) => { const G = B.G; G.ql.ab = 1; B.popup({ icon: v.ic, title: v.n, text, choices: (choices || [{ t: v.bt || 'Vamos lá' }]).map(c => Object.assign({}, c, { fx: () => { if (B.G && B.G.ql) delete B.G.ql.ab; return c.fx ? c.fx() : null; } })), _ql: 1 }); };
if (B.restoreQueue) { const rq0 = B.restoreQueue; B.restoreQueue = function (G) { const r = rq0.apply(this, arguments); const v = G && !G.dead && G.ql && G.ql.ab ? QL.de(G) : null; if (v && v.abre) seguro(() => v.abre(G)); return r; }; }
B._qlTemVida = temVida;
})();
