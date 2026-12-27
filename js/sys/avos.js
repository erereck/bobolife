/* BoboLife — Velhice com assunto (prefixo vh_): a vida depois dos 65.
   CARREGAR DEPOIS de senior.js, diario.js, arvore.js e descoberta.js e ANTES de music.js. Em seguida: avos_netos.js, avos_cenas.js.

   Como funciona
   · Cena (VH.cena): evento comum do jogo com p 0, menos no ano em que foi sorteada. No máximo UMA por ano, e ela ocupa um dos dois
     lugares de popup que o ano já tinha: o total não sobe. O segundo lugar deixa de ir sempre para as piadas avulsas (D.ordena).
   · Fio: recomeço contado em capítulos (raia, viz, banco, banda...). G.vh.f[fio] = { c: capítulo, y: ano, v: [escolhas], p: id da pessoa, d: 1 acabou }
   · Netos: p.vh = { j: jeito, q: [pergunta, resposta sua, ano], w: quem respondeu, a: 1 já respondeu, p: [plano, conselho, ano, 1 contado],
     e: [ensinos], t: [ensinos que já deram fruto], l: linhas de jeito já usadas }. Vai junto na herança: neto vira filho ou sobrinho com a mesma história.
   · O que fica: G.vh.k = [{ i, p, d }], pequenas pendências, só pelo menu, nunca por popup.
   · Ecos: G.vh.m (marcas que você deixou) vira G.vh.h na vida do herdeiro e volta em linhas de diário. */
'use strict';
(function () {
const B = window.B;
if (!B || !B.on || !B.ev) return;
const VH = B.sys.avos = { JEITO: [], PERG: [], PLANO: [], ENSINA: [], C: [], POR: {}, FIM: {}, ECO: {} };
const UI = () => B.ui;

// ======================================================================
// UTILIDADES
// ======================================================================
const st = (G = B.G) => { if (!G.vh || typeof G.vh !== 'object') G.vh = {}; if (!G.vh.f || typeof G.vh.f !== 'object') G.vh.f = {}; return G.vh; };
const P = x => B.price(x), R$ = x => B.fmt(x), S = (k, d) => B.stat(k, d);
const ok = t => ({ t, c: 'good' }), ruim = t => ({ t, c: 'bad' });
const one = a => (a && a.length ? B.pick(a) : null);
const N = p => B.first(p);
const ele = p => B.gp(p, 'ele', 'ela'), Ele = p => B.gp(p, 'Ele', 'Ela'), dele = p => B.gp(p, 'dele', 'dela'), oa = p => B.gp(p, 'o', 'a');
const seu = p => (p.g === 'f' ? 'Dona ' : 'Seu ') + p.first;
const rot = p => `${B.gp(p, 'seu', 'sua')} ${B.relName(p).toLowerCase()} ${N(p)}`, Rot = p => B.cap(rot(p));
const vo = () => B.g('vô', 'vó');
const netos = (a = 0, b = 200) => B.npcs('neto').filter(n => n.age >= a && n.age <= b && !n.away);
const sorte = () => (B.trait('sortudo') ? 0.12 : 0) - (B.trait('azarado') ? 0.12 : 0);
const L = p => B.chance(B.clamp(p + sorte(), 0.03, 0.97));
const livre = G => !G.prison && !B.away();
const real = G => !!(B.sys.royal && B.sys.royal.active && B.sys.royal.active(G)); /* quem perdeu o trono volta a ter vida comum */
const lista = a => (a.length > 1 ? a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1] : a[0] || '');
const fp = (k, a) => B.freshPick('vh_' + k, a);
const tx = (s, p, x = {}) => String(s).replace(/\{([\wã]+)\}/g, (m, k) => {
  if (x[k] != null) return x[k];
  switch (k) {
    case 'N': return N(p); case 'o': return oa(p); case 'ele': return ele(p); case 'Ele': return Ele(p); case 'dele': return dele(p);
    case 'a': return B.gp(p, '', 'a'); case 'ao': return B.gp(p, 'ão', 'ã'); case 'O': return B.o(); case 'vo': return vo(); case 'dois': return B.gpar(p, 'vocês dois', 'vocês duas');
  }
  return m;
});
VH.st = st;
VH.h = { st, P, R$, S, ok, ruim, one, N, ele, Ele, dele, oa, seu, rot, Rot, vo, netos, L, livre, lista, fp, tx };

// ---------- fios ----------
const aberto = (G, f) => !!f && !f.d && G.year - f.y <= 7;
const abertos = G => Object.values(st(G).f).filter(f => aberto(G, f)).length;
VH.fio = id => st().f[id];
VH.anda = (id, c, v, x) => { const F = st().f, f = F[id] || (F[id] = { c: 0, v: [] }); f.c = c; f.y = B.G.year; if (v != null) f.v.push(v); if (x) Object.assign(f, x); return f; };
VH.fecha = (id, c, v, x) => { const f = VH.anda(id, c, v, x); f.d = 1; return f; };
VH.quem = id => { const f = VH.fio(id), p = f && f.p && B.npc(f.p); return p && p.alive ? p : null; };
VH.marca = (k, x) => { const s = st(); s.m = (s.m || []).filter(z => z[0] !== k); s.m.push(x == null ? [k, B.G.year] : [k, B.G.year, x]); };

// ---------- cenas ----------
const podeCena = d => G => {
  if (d.prison ? !G.prison || B.away() : !livre(G)) return false;
  if (real(G) && !d.rei) return false;
  if (d.fis && (G.me.hea || 0) < 30) return false;
  const F = G.vh && G.vh.f ? G.vh.f : {};
  if (d.ini && (F[d.ini] || abertos(G) >= 2)) return false;
  if (d.fio) { const f = F[d.fio[0]]; if (!f || f.d || f.c !== d.fio[1] - 1 || G.year - f.y < (d.fio[2] || 1)) return false; if (f.p && !B.npcs().some(p => p.id === f.p)) return false; }
  return !d.cond || !!d.cond(G);
};
VH.cena = d => {
  const e = Object.assign({}, d); e.cond = podeCena(d); e.vhCena = true;
  Object.defineProperty(e, 'p', { enumerable: true, get: () => (B.G && B.G.yr && B.G.yr.vh === d.id ? 1 : 0) });
  VH.C.push(e); VH.POR[d.id] = e; B.ev(e); return e;
};
// conversa que só faz sentido com alguém que morreu ou sumiu no meio do caminho: o fio se encerra sozinho
B.on('year', G => {
  if (!G.vh || !G.vh.f) return;
  for (const k in G.vh.f) { const f = G.vh.f[k]; if (!f.d && f.p && !G.npcs.some(p => p.id === f.p && p.alive)) f.d = 1; }
}, 88);

// o ano sorteia no máximo uma cena; pergunta de neto e capítulo seguinte passam na frente
const sorteia = G => {
  const a = G.me.age;
  const pool = VH.C.filter(d => a >= (d.min ?? 65) && a <= (d.max ?? 130) && (d.once === false || G.evDone[d.id] == null) && (() => { try { return d.cond(G); } catch (e) { console.error('vh', d.id, e); return false; } })());
  if (!pool.length) return null;
  const pri = pool.filter(d => d.pri).sort((x, y) => y.pri - x.pri);
  if (pri.length && B.chance(0.9)) return pri[0].id;
  if (a < 65 || !B.chance(a < 68 ? 0.62 : 0.84)) return null;
  const cap = pool.filter(d => d.fio && !d.pri);
  if (cap.length && B.chance(0.62)) return B.pickW(cap, d => 1 + G.year - G.vh.f[d.fio[0]].y).id;
  let L0 = pool.filter(d => !d.fio && !d.pri); if (!L0.length) return cap.length ? B.pick(cap).id : null;
  const ids = [];
  while (ids.length < 7 && L0.length) { const d = B.pickW(L0, x => x.w || 1); ids.push(d.id); L0 = L0.filter(x => x !== d); }
  return B.fresco ? B.fresco('e', ids) : ids[0];
};
B.on('year', G => { if (G.dead || G.me.age < 38 || !G.yr) return; const id = sorteia(G); if (id) G.yr.vh = id; }, 89);

// o segundo popup do ano: depois dos 65, piada avulsa e golpe repetido perdem a vez para o que é da vida da pessoa
const AVULSO = /^(rz|a|pt|md|wk|gr|hm|tr|fz|hb|cr|hol)_/;
const CANSOU = new Set(['a_vizinho_festa', 'rz_troco_bala', 'rz_onibus_lotado', 'rz_black_friday', 'rz_galo', 'rz_fila_banco', 'ol_bingo', 'sn_domino', 'a_domino_praca', 'a_checkup', 'sn_exame', 'a_pressao_farmacia', 'a_curso_informatica', 'ol_fake_news', 'ol_feira', 'ol_senha', 'ol_cruzeiro', 'ol_tatuagem', 'ol_doce_proibido', 'a_viagem_casal', 'hol_natal_sogra', 'hol_namor_casal', 'pt_vizinho_viaja', 'hm_nb_vazamento', 'a_excursao', 'a_conselho_ponto']);
const GOLPE = new Set(['w_golpe_ligacao', 'a_central_falsa', 'sn_falso_neto', 'a_golpe_link', 'ol_golpe_parente', 'ol_falso_inss', 'ol_bilhete', 'fz_maquininha', 's_golpe_1']);
const D = B.diario;
if (D && D.ordena) {
  const ord0 = D.ordena;
  D.ordena = function (Lx) {
    const G = B.G, id = G && G.yr && G.yr.vh, vez = id && Lx.find(e => e.id === id);
    let r = ord0.call(this, Lx.filter(e => !e.vhCena));
    if (G && G.me.age >= 65) {
      const fim = [];
      r = r.filter(e => {
        if (!e.choices) return true;
        if (GOLPE.has(e.id)) return true;
        if (B.chance(CANSOU.has(e.id) ? 0.85 : AVULSO.test(e.id) ? 0.6 : 0)) { fim.push(e); return false; }
        return true;
      }).concat(fim);
    }
    if (vez && B.chance(0.22)) r = r.filter(e => !e.choices); // o ano da cena às vezes é só dela: a conta de popups não sobe
    return vez ? [vez].concat(r) : r;
  };
}
// depois dos 65, um golpe a cada seis anos no máximo, e nem sempre
B.quando(() => { for (const e of B.EVENTS) if (GOLPE.has(e.id) && !e._vhG) { const c0 = e.cond; e._vhG = 1; e.cond = function (G) { const f = G.flags; if (G.me.age >= 65 && ((f.vh_golpe != null && G.year - f.vh_golpe < 6) || [...GOLPE].some(id => G.evDone[id] >= Math.max(65, G.me.age - 5)) || !B.chance(0.6))) return false; return !c0 || c0.apply(this, arguments); }; } });
{ const f0 = B.fireEvent; B.fireEvent = function (e) { const r = f0.apply(this, arguments); if (r && e && GOLPE.has(e.id) && B.G && B.G.me.age >= 65) B.G.flags.vh_golpe = B.G.year; return r; }; }

// ano de várias despedidas distantes: uma linha só (os de perto continuam com a linha deles)
B.on('afterYear', G => {
  if (G.me.age < 65) return;
  const b = G.log[G.log.length - 1]; if (!b || b.age !== G.me.age) return;
  const re = /^(Conhecid[oa]|Prim[oa]|Cunhad[oa]|Colega) (.+?) faleceu aos (\d+) anos \(.+\)\.$/, v = b.items.filter(i => re.test(i.t || '') && !i.k);
  if (v.length < 2) return;
  const g = v.map(i => { const m = i.t.match(re); return (/^Prim|^Cunh/.test(m[1]) ? (/a$/.test(m[1]) ? 'a ' : 'o ') + m[1].toLowerCase() + ' ' : '') + m[2] + ' (' + m[3] + ')'; });
  v[0].t = fp('desp', ['Ano de despedidas: ', 'Você tirou a roupa escura do armário mais de uma vez este ano: ', 'Foram embora este ano: ', 'A caderneta de telefones ficou mais leve: ']) + lista(g) + '.';
  b.items = b.items.filter(i => i === v[0] || !v.includes(i));
}, 97);

// ======================================================================
// NETOS: JEITO
// ======================================================================
const DA = ['neto', 'filho', 'sobrinho'];
const cria = p => { if (!p.vh || typeof p.vh !== 'object') p.vh = {}; if (p.vh.j == null) { const u = new Set(B.npcs('neto').map(n => n.vh && n.vh.j)); const c = VH.JEITO.map((_, i) => i).filter(i => !u.has(i)); p.vh.j = B.pick(c.length ? c : VH.JEITO.map((_, i) => i)); } return p.vh; };
const fase = a => (a < 12 ? 0 : a < 20 ? 1 : 2);
VH.cria = cria;
VH.jeito = p => { const j = VH.JEITO[cria(p).j]; return j ? j.c[fase(p.age)] : ''; };
const bisn = G => { const z = G.ar && G.ar.s && G.ar.s.bz; return (Array.isArray(z) ? z : []).map(b => { let h = b[2] || 0; for (const c of String(b[0])) h = (h * 31 + c.charCodeAt(0)) % 9973; const age = Math.max(0, G.year - b[2]); return { n: b[0], g: b[1], age, j: VH.JEITO[h % VH.JEITO.length] }; }); };
VH.bisnetos = bisn;
B.on('year', G => { if (G.me.age >= 35) for (const n of B.npcs('neto')) if (!n.vh || n.vh.j == null) cria(n); }, 87);

B.ev({ id: 'vh_jeito', min: 40, max: 120, p: 0.24, once: false, cor: 2, cond: G => livre(G) && netos(4).some(n => !((cria(n).l || 0) & (1 << fase(n.age)))),
  setup: () => ({ n: one(netos(4).filter(n => !((cria(n).l || 0) & (1 << fase(n.age))))) }),
  fx: (G, c) => { const n = c.n; if (!n) return null; const v = cria(n), f = fase(n.age); v.l = (v.l || 0) | (1 << f); B.bond(n, 1); return tx(VH.JEITO[v.j].l[f], n).replace(/^(\S+)/, m => m === N(n) ? Rot(n) : m); } });
B.ev({ id: 'vh_bis', min: 66, max: 125, p: 0.12, once: false, cor: 2, cond: G => livre(G) && bisn(G).some(b => b.age >= 3 && b.age <= 11 && !(G.vh && G.vh.bl || []).includes(b.n)),
  fx: G => { const s = st(G), b = one(bisn(G).filter(x => x.age >= 3 && x.age <= 11 && !(s.bl || []).includes(x.n))); if (!b) return null; s.bl = (s.bl || []).concat(b.n).slice(-6); const p = { first: b.n, g: b.g }; return tx(b.j.l[0], p).replace(/^(\S+)/, m => m === b.n ? `${B.gp(p, 'Seu bisneto', 'Sua bisneta')} ${b.n}` : m); } });

// ======================================================================
// A PERGUNTA AOS 6 E A RESPOSTA AOS 30
// ======================================================================
const semQ = n => n.age >= 5 && n.age <= 7 && !(n.vh && n.vh.q) && (n.bond ?? 50) >= 20;
const qLivre = G => { const u = new Set(G.npcs.map(p => p.vh && p.vh.q && p.vh.q[0]).filter(x => x != null)); return VH.PERG.map((_, i) => i).filter(i => !u.has(i) && (!VH.PERG[i].se || VH.PERG[i].se(G))); };
const falaQ = (n, q, r) => tx(VH.PERG[q].a[r][0], n);
const resp30 = (n, viva) => { const q = n.vh.q, r = VH.PERG[q[0]].a[q[1]][2]; return tx(Array.isArray(r) ? r[viva ? 0 : 1] : r, n, { Y: q[2] }); };
const pt = s => (/[?!.…]$/.test(s) ? s : s + '.');
const idQ = (p, v) => Math.max(5, p.age - (B.G.year - v.q[2]));
VH.falaQ = falaQ; VH.resp30 = resp30; VH.idQ = idQ;

VH.cena({ id: 'vh_pergunta', min: 38, max: 120, once: false, pri: 5, rei: true,
  cond: G => netos(5, 7).some(semQ) && qLivre(G).length > 0 && ((G.vh && G.vh.nq) || 0) < 2 && !(G.vh && G.vh.nqy > G.year - 6), // duas por vida, com anos no meio: a terceira já parecia a primeira
  setup: G => { const v = netos(5, 7).filter(semQ).sort((a, b) => Math.abs(a.age - 6) - Math.abs(b.age - 6) || b.bond - a.bond)[0], l = qLivre(G); return v && l.length ? { n: v, q: B.fresco ? B.fresco('vhq', l) : B.pick(l), z: B.freshPick('vh_zq', [0, 1, 2]) } : null; },
  icon: '🙋', dx: (G, c) => `${N(c.n)} perguntou: “${VH.PERG[c.q].p}”`, title: (G, c) => (G.vh && G.vh.nq ? `Agora é a vez de ${N(c.n)}` : `${N(c.n)} quer saber uma coisa`),
  text: (G, c) => `${Rot(c.n)}, ${B.anos(c.n.age)}, ${VH.jeito(c.n)}. ${[`Hoje, ${VH.PERG[c.q].on}, ficou muito séri${oa(c.n)} e perguntou:`, `Estava quiet${oa(c.n)} demais ${VH.PERG[c.q].on}. Aí veio:`, `${B.cap(VH.PERG[c.q].on)}, baixou a voz:`][c.z || 0]}\n"${VH.PERG[c.q].p}"`,
  choices: [0, 1, 2].map(i => ({
    t: (G, c) => `"${falaQ(c.n, c.q, i)}"`,
    fx: (G, c) => { const n = c.n, v = cria(n); v.q = [c.q, i, G.year]; v.w = G.me.first; v.wg = G.me.g; st(G).nq = (G.vh.nq || 0) + 1; G.vh.nqy = G.year; B.bond(n, 6); S('hap', 5); B.memory(`${N(n)} perguntou: "${VH.PERG[c.q].p}"`, VH.PERG[c.q].ic, n.id); return ok(tx(VH.PERG[c.q].a[i][1], n)); }
  })) });

const pronto = p => p.alive && !p.away && p.vh && p.vh.q && !p.vh.a && p.age >= 30 && p.age <= 45;
const responde = (G, n, viva) => { n.vh.a = n.age; st(G).nr = (G.vh.nr || 0) + 1; const r = resp30(n, viva); B.memory(`${N(n)} respondeu, aos ${n.age}, a pergunta que fez aos ${idQ(n, n.vh)}`, '🎁', n.id); return r; };
VH.cena({ id: 'vh_resposta', min: 45, max: 125, once: false, pri: 9, rei: true,
  cond: G => ((G.vh && G.vh.nr) || 0) < 2 && B.npcs('neto').some(pronto), setup: () => ({ n: B.npcs('neto').filter(pronto).sort((a, b) => b.bond - a.bond)[0] }),
  icon: '🎁', title: (G, c) => `${N(c.n)} voltou com a resposta`,
  text: (G, c) => { const q = c.n.vh.q; return `${N(c.n)} fez ${c.n.age} anos, esperou todo mundo ir para o bolo e sentou do seu lado.\n"Em ${q[2]} eu perguntei para você: ${VH.PERG[q[0]].p} Você disse: ${pt(falaQ(c.n, q[0], q[1]))}"\nRespirou.\n"Acho que agora eu sei."`; },
  choices: [
    { t: 'Ouvir sem interromper', fx: (G, c) => { const r = responde(G, c.n, true); B.bond(c.n, 12); S('hap', 14); return ok(`"${r}" Vocês ficaram ali até acabarem as velas.`); } },
    { t: 'Chutar a resposta antes', fx: (G, c) => { const r = responde(G, c.n, true); B.bond(c.n, 10); S('hap', 12); return ok(`Você chutou três vezes e errou as três, uma delas por pouco. ${N(c.n)} contou: "${r}"`); } },
    { t: 'Chamar a família para ouvir também', fx: (G, c) => { const r = responde(G, c.n, true); B.bond(c.n, 7); B.npcs(['filho', 'neto', 'conjuge']).forEach(p => B.bond(p, 3)); S('hap', 12); return ok(`A mesa inteira parou, com o prato na mão. "${r}" Ninguém falou por um tempo, e aí alguém pediu mais bolo.`); } }
  ] });
// você partiu antes: a resposta chega na vida de quem ficou (filho ou sobrinho do herdeiro)
VH.cena({ id: 'vh_resposta_h', min: 38, max: 125, once: false, pri: 8, rei: true,
  cond: G => ((G.vh && G.vh.nr) || 0) < 2 && !(G.vh && G.vh.nh) && B.npcs(['filho', 'sobrinho']).some(p => pronto(p) && p.vh.w), setup: () => ({ n: B.npcs(['filho', 'sobrinho']).filter(p => pronto(p) && p.vh.w).sort((a, b) => b.bond - a.bond)[0] }),
  icon: '🎁', title: 'A resposta chegou atrasada',
  text: (G, c) => { const v = c.n.vh, q = v.q, e = v.wg === 'f' ? 'ela' : 'ele'; st(G).nh = 1; return `${Rot(c.n)} fez ${c.n.age} anos e puxou você para um canto da festa.\n"Quando eu era criança, em ${q[2]}, perguntei para ${v.wg === 'f' ? 'a vó' : 'o vô'} ${v.w}: ${VH.PERG[q[0]].p} E ${e} disse: ${pt(falaQ(c.n, q[0], q[1]))}"\n"Agora eu tenho a resposta, e ${e} não está aqui. Posso contar para você?"`; },
  choices: [
    { t: 'Pode. Eu guardo', fx: (G, c) => { const r = responde(G, c.n, false); B.bond(c.n, 10); S('hap', 9); return ok(`"${r}" Você guardou, como prometeu.`); } },
    { t: 'Vamos contar no lugar certo', fx: (G, c) => { const w = c.n.vh.w, r = responde(G, c.n, false); B.bond(c.n, 13); S('hap', 10); return ok(`Vocês foram até onde ${w} está, com flores de posto. ${N(c.n)} falou em voz alta: "${r}" ${fp('lugar', [`Ventou na hora. ${B.gpar(c.n, 'Os dois', 'As duas')} fizeram de conta que não repararam.`, 'Um passarinho respondeu alguma coisa. Vocês aceitaram.', 'Na volta, ninguém ligou o rádio.'])}`); } }
  ] });
// da terceira resposta em diante, uma linha no diário (e já da segunda, quando é filho ou sobrinho de quem herdou)
const vezL = (G, p) => ((G.vh && G.vh.nr) || 0) >= 2 || (p.rel !== 'neto' && !!(G.vh && G.vh.nh));
B.ev({ id: 'vh_resposta_l', min: 38, max: 125, p: 0.6, once: false, cond: G => livre(G) && B.npcs(DA).some(p => pronto(p) && p.vh.w && vezL(G, p)), setup: G => ({ n: one(B.npcs(DA).filter(p => pronto(p) && p.vh.w && vezL(G, p))) }),
  fx: (G, c) => { const n = c.n; if (!n) return null; const q = n.vh.q, r = responde(G, n, n.rel === 'neto'); B.bond(n, 6); S('hap', 7); return ok(`🎁 ${Rot(n)} voltou com a resposta de ${q[2]}. "${VH.PERG[q[0]].p}" ${B.cap(ele(n))} disse: "${r}"`); } });
// e se a pergunta era sua: o neto virou quem você joga
VH.cena({ id: 'vh_minha', min: 30, max: 60, pri: 8, rei: true,
  cond: G => !!(G.vh && G.vh.eu && G.vh.eu.q && !G.vh.eu.a), icon: '🎁', title: 'A pergunta era sua',
  text: G => { const v = G.vh.eu, q = v.q; return `Numa caixa da família, um papel com a letra ${v.wg === 'f' ? 'da sua avó' : 'do seu avô'} ${v.w}: "${q[2]}. ${G.me.first} me perguntou hoje: ${VH.PERG[q[0]].p} Eu disse: ${pt(falaQ(G.me, q[0], q[1]))} Falta saber o que ${B.g('ele', 'ela')} acha."\nEmbaixo, um espaço em branco do tamanho de uma resposta.`; },
  choices: [
    { t: 'Escrever a sua resposta', fx: G => { const v = G.vh.eu; v.a = 1; S('hap', 12); B.memory(`Respondeu a pergunta que fez aos ${idQ(G.me, v)} anos`, '🎁'); return ok(`Você escreveu: "${resp30({ first: G.me.first, g: G.me.g, vh: v }, false)}" Coube certinho.`); } },
    { t: 'Deixar em branco e fazer a pergunta a uma criança', fx: G => { const v = G.vh.eu; v.a = 1; S('hap', 9); const k = one(B.npcs(['filho', 'sobrinho', 'neto', 'primo']).filter(p => p.age >= 4 && p.age <= 10)); if (k) B.bond(k, 6); return ok(`Você perguntou a ${k ? N(k) : 'uma criança da vizinhança'}: "${VH.PERG[v.q[0]].p}" ${k ? Ele(k) : 'Ela'} pensou, olhou para o teto e disse: "Me dá uns anos."`); } }
  ] });

// ======================================================================
// O PLANO (14 a 17) E NO QUE DEU
// ======================================================================
const semP = n => n.age >= 14 && n.age <= 17 && !(n.vh && n.vh.p) && (n.bond ?? 50) >= 20;
const pLivre = G => { const u = new Set(G.npcs.map(p => p.vh && p.vh.p && p.vh.p[0]).filter(x => x != null)); return VH.PLANO.map((_, i) => i).filter(i => !u.has(i)); };
const plan = (n, c, G) => { const v = cria(n); v.p = [c.q, c.r, G.year]; v.w = v.w || G.me.first; v.wg = v.wg || G.me.g; };
VH.cena({ id: 'vh_plano', min: 45, max: 120, once: false, pri: 3, rei: true,
  cond: G => netos(14, 17).some(semP) && pLivre(G).length > 0 && (!G.vh || (G.vh.np || 0) < 3) && (!G.vh || G.vh.py == null || G.year - G.vh.py >= 2),
  setup: G => { const n = one(netos(14, 17).filter(semP)), l = pLivre(G); if (!n || !l.length) return null; const pref = l.filter(i => ((n.vh && n.vh.e) || []).some(e => VH.ENSINA[e] && VH.ENSINA[e].id === VH.PLANO[i].en)); st(G).py = G.year; G.vh.np = (G.vh.np || 0) + 1; return { z: B.freshPick('vh_zp', [0, 1, 2]), n, q: pref.length && B.chance(0.7) ? B.pick(pref) : B.fresco ? B.fresco('vhp', l) : B.pick(l) }; },
  icon: '📌', title: (G, c) => `O plano de ${N(c.n)}`,
  text: (G, c) => `${Rot(c.n)}, ${c.n.age} anos, ${VH.jeito(c.n)}. ${['No meio do almoço, avisou a família que vai', 'Entre o parabéns e o bolo, anunciou que vai', 'Esperou todo mundo estar de boca cheia e disse que vai'][c.z || 0]} ${VH.PLANO[c.q].q}. ${VH.PLANO[c.q].d}\n${[`Os pais olharam para o prato. ${N(c.n)} olhou para você.`, `Ninguém cortou o bolo. ${N(c.n)} procurou você com os olhos.`, `Um garfo caiu. Todo mundo olhou para ${N(c.n)}, e ${N(c.n)}, para você.`][c.z || 0]}`,
  choices: [
    { t: '"Começa quando?"', fx: (G, c) => { c.r = 0; plan(c.n, c, G); B.bond(c.n, 9); S('hap', 5); return ok(fp('pl0', [`"Já comecei", disse ${N(c.n)}. Os pais olharam para você como quem anota.`, `${N(c.n)} respondeu a data, a hora e o que levar. Estava esperando alguém perguntar.`, `"Quinta", disse ${N(c.n)}. Não tinha pensado nisso até você perguntar, e agora tem.`])); } },
    { t: 'Fazer a pergunta difícil', fx: (G, c) => { c.r = 1; plan(c.n, c, G); B.bond(c.n, 5); S('hap', 3); return fp('pl1', [`Você perguntou justo a parte que ${ele(c.n)} estava torcendo para ninguém notar. ${N(c.n)} ficou calad${oa(c.n)} até a sobremesa e voltou com uma folha de papel.`, `Você perguntou o que acontece quando der errado. ${N(c.n)} abriu a boca, fechou e pediu uma caneta.`, `A sua pergunta estragou o domingo de ${N(c.n)} e melhorou o plano. Na semana seguinte tinha uma versão dois.`]); } },
    { t: 'Sugerir uma coisa mais segura', fx: (G, c) => { c.r = 2; plan(c.n, c, G); B.bond(c.n, -4); return fp('pl2', [`Os pais respiraram. ${N(c.n)} disse "tá" do jeito que se fecha uma gaveta.`, `Você falou em estabilidade. ${N(c.n)} concordou com a cabeça e foi tirar a mesa sem ninguém pedir.`, `${N(c.n)} ouviu tudo, agradeceu e nunca mais tocou no assunto. Você preferia que tivesse discutido.`]); } },
    { t: 'Pagar a primeira parte', sub: '💸 patrocínio de família', cond: G => G.money >= P(1500), fx: (G, c) => { c.r = 0; plan(c.n, c, G); const v = P(1500); B.money(-v); B.bond(c.n, 12); S('hap', 6); return ok(`Você pôs ${R$(v)} em cima da mesa, ao lado da farofa. ${N(c.n)} escreveu o seu nome num caderno, em "sócios". Era a única linha.`); } }
  ] });
const planoFim = p => p.alive && p.vh && p.vh.p && !p.vh.p[3] && p.age >= 24 && p.age <= 40;
const textoPlano = n => { const v = n.vh, X = VH.PLANO[v.p[0]], r = v.p[1]; let t = tx([X.ok, X.pe, X.co][r], n); if (r < 2 && (v.e || []).some(i => VH.ENSINA[i].id === X.en) && B.G.me.first === v.w) t += ' ' + tx(X.sv, n); return t; };
B.ev({ id: 'vh_plano_fim', min: 38, max: 125, p: 0.5, once: false, prison: true, cond: G => !B.away() && B.npcs(DA).some(planoFim), setup: () => ({ n: one(B.npcs(DA).filter(planoFim)) }),
  fx: (G, c) => { const n = c.n; if (!n) return null; n.vh.p[3] = 1; const X = VH.PLANO[n.vh.p[0]]; B.bond(n, n.vh.p[1] < 2 ? 5 : 0); S('hap', n.vh.p[1] < 2 ? 5 : 1); if (n.rel === 'neto') B.memory(`Viu no que deu o plano de ${N(n)}: ${X.q}`, X.ic, n.id); const t = textoPlano(n).replace(new RegExp('^' + N(n) + '(?=[\\s,.])'), Rot(n)); const id = n.age - (G.year - n.vh.p[2]), k = B.freshPick('vh_plf', [0, 1, 2]);
    const ini = [`Lembra do plano de ${X.q}? ${t}`, `Aos ${id}, ${N(n)} ia ${X.q}. ${textoPlano(n).replace(new RegExp('^' + N(n) + '(?=[\\s,.])'), Ele(n))}`, `O assunto daquele domingo era ${X.q}. ${t}`][k];
    return { t: `${X.ic} ${ini}`, c: n.vh.p[1] < 2 ? 'good' : '' }; } });

// ======================================================================
// O QUE VOCÊ ENSINA
// ======================================================================
const podeAprender = n => n.age >= 6 && n.age <= 17;
const sugere = n => { const v = cria(n), l = VH.ENSINA.map((_, i) => i).filter(i => !(v.e || []).includes(i)), k = (String(n.id).charCodeAt(0) || 7) + n.age * 5, o = []; while (o.length < 5 && l.length) o.push(l.splice((k + o.length * 3) % l.length, 1)[0]); return o; };
const ensina = (n, i) => {
  const E = VH.ENSINA[i], v = cria(n);
  if (!B.limit('vh_ens_' + n.id, 1)) return { t: `Uma coisa por ano. ${N(n)} ainda está treinando a última.`, icon: '⏳', keep: true };
  v.e = (v.e || []).concat(i); v.w = v.w || B.G.me.first; v.wg = v.wg || B.G.me.g;
  B.bond(n, 8); S('hap', 5); if (E.id === 'dancar' || E.id === 'nadar') S('hea', 1);
  if (E.id === 'cozinhar') { n.czk = n.czk && typeof n.czk === 'object' ? n.czk : {}; n.czk.sig = Math.min(80, (n.czk.sig || 0) + 25); }
  B.memory(`Ensinou ${N(n)} a ${E.t.charAt(0).toLowerCase() + E.t.slice(1)}`, E.ic, n.id);
  return { t: tx(fp('en_' + E.id, E.h), n), icon: E.ic, c: 'good' };
};
VH.telaEnsina = id => { const n = B.npc(id); if (!n) return { title: 'Ensinar', items: [] }; const feito = B.used('vh_ens_' + id);
  return { title: `Ensinar ${N(n)}`, items: [{ note: feito ? `Uma coisa por ano. ${esc(N(n))} ainda está treinando.` : `O que você ensinar volta um dia, na vida ${dele(n)} e na de quem vier depois.` }].concat(sugere(n).map(i => ({ icon: VH.ENSINA[i].ic, t: VH.ENSINA[i].t, s: VH.ENSINA[i].s, dis: !!feito, fn: () => UI().act(() => ensina(n, i)) }))) }; };
B.addMenu('person', { id: 'vh_neto', order: 8, min: 16,
  cond: (G, p) => !!p && p.alive !== false && !p.away && (p.rel === 'neto' || (DA.includes(p.rel) && p.vh && (p.vh.q || p.vh.p || (p.vh.e || []).length))),
  item: (G, p) => {
    const v = cria(p), o = [], X = v.p && VH.PLANO[v.p[0]], q = v.q && VH.PERG[v.q[0]], de = p.rel === 'neto' ? 'você' : v.w || 'a família';
    const t = [`${N(p)} ${VH.jeito(p)}.`];
    if (q) t.push(v.a ? `Perguntou "${q.p}" aos ${idQ(p, v)} e respondeu aos ${v.a > 9 ? v.a : 30}.` : `Em ${v.q[2]}, perguntou a ${de}: "${q.p}"`);
    if (X) t.push(v.p[3] ? `Um dia, ia ${X.q}.` : `Plano: ${X.q}.`);
    if ((v.e || []).length) t.push(`Aprendeu com ${de}: ${lista(v.e.map(i => VH.ENSINA[i].t.charAt(0).toLowerCase() + VH.ENSINA[i].t.slice(1)))}.`);
    if (p.age >= 3) o.push({ note: esc(t.join(' ')) });
    if (p.rel === 'neto' && podeAprender(p) && G.me.age >= 40 && !G.prison) o.push({ icon: '🎓', t: `Ensinar uma coisa a ${N(p)}`, s: B.used('vh_ens_' + p.id) ? 'Já teve aula este ano' : 'Consertar, nadar, mentir no baralho...', go: true, fn: () => UI().push(() => VH.telaEnsina(p.id)) });
    return o;
  } });
// o que foi ensinado aparece anos depois, com você vivo ou na vida do herdeiro
const comFruto = p => p.alive && !p.away && p.age >= 18 && p.vh && (p.vh.e || []).some(i => !(p.vh.t || []).includes(i));
B.ev({ id: 'vh_fruto', min: 38, max: 125, p: 0.3, once: false, cond: G => !B.away() && !G.prison && B.npcs(DA).some(comFruto), setup: () => ({ n: one(B.npcs(DA).filter(comFruto)) }),
  fx: (G, c) => { const n = c.n; if (!n) return null; const v = n.vh, i = v.e.find(x => !(v.t || []).includes(x)); v.t = (v.t || []).concat(i); S('hap', 4); B.bond(n, 3); const E = VH.ENSINA[i]; const t = tx(B.pick(E.f), n, n.rel === 'neto' ? {} : { vo: v.wg === 'f' ? 'a vó' : 'o vô' }).replace(new RegExp('^' + N(n) + '(?=[\\s,.])'), Rot(n)).replace(/lembrou de você/, n.rel === 'neto' ? 'lembrou de você' : `lembrou de ${v.w}`).replace(/por sua causa/, n.rel === 'neto' ? 'por sua causa' : `por causa de ${v.w}`); return ok(`${E.ic} ${t}`); } });
B.ev({ id: 'vh_eu_ensino', min: 18, max: 90, p: 0.3, once: false, cond: G => livre(G) && !!(G.vh && G.vh.eu && (G.vh.eu.e || []).some(i => !(G.vh.eu.t || []).includes(i))),
  fx: G => { const v = G.vh.eu, i = v.e.find(x => !(v.t || []).includes(x)); v.t = (v.t || []).concat(i); const f = v.wg === 'f'; S('hap', 5); return ok(`${VH.ENSINA[i].ic} ${tx(VH.ENSINA[i].eu, G.me, { vo: f ? 'sua avó' : 'seu avô', vo2: f ? 'Sua avó' : 'Seu avô', dvo: f ? 'da sua avó' : 'do seu avô', X: f ? 'a' : 'o' })}`); } });

// ======================================================================
// O QUE FICA: pequenas pendências (só menu)
// ======================================================================
VH.FICA = [];
const fica = d => VH.FICA.push(d);
const dF = i => VH.FICA.find(x => x.id === i);
const geraFica = G => {
  const s = st(G); if (s.k) return s.k;
  const c = []; for (const d of VH.FICA) { let x = null; try { x = d.ok(G); } catch (e) { x = null; } if (x) c.push([d, x]); }
  const fixos = c.filter(z => z[0].pes), r = B.shuffle(c.filter(z => !z[0].pes));
  s.k = fixos.slice(0, 2).concat(r).slice(0, 6).map(([d, x]) => (x.id ? { i: d.id, p: x.id } : { i: d.id }));
  return s.k;
};
VH.geraFica = geraFica;
const vale = (G, k) => { const d = dF(k.i); if (!d) return false; if (k.p) { const p = B.npc(k.p); if (!p) return false; if (!p.alive && !d.morto) return false; } return true; };
B.on('year', G => {
  if (G.dead || (G.vh && G.vh.k) || !livre(G)) return;
  if (G.me.age >= 75 || (G.me.age >= 69 && (G.me.hea || 0) < 32)) { const n = geraFica(G).length; if (n) B.log(`${B.freshPick('vh_onde', ['Procurando uma pilha na gaveta da cozinha', 'Procurando o manual da geladeira', 'Num envelope de exame antigo', 'Dentro de um livro que você nunca terminou', 'Atrás do calendário da cozinha', 'No bolso do casaco de frio', 'Procurando os óculos, que estavam na testa', 'Embaixo do jogo americano que fica só para visita', 'Na capa do carnê da geladeira, já quitada'])}, você achou uma lista com a sua letra: ${n} coisas pequenas que ficaram para depois. (Ações → Melhor idade → O que fica.)`); }
}, 92);
VH.telaFica = () => {
  const G = B.G, ks = geraFica(G).filter(k => k.d || vale(G, k)), ab = ks.filter(k => !k.d), fe = ks.filter(k => k.d), it = [];
  it.push({ note: ab.length ? 'Coisas pequenas que ficaram para depois. Dá para resolver uma ou duas por ano, na ordem que quiser. Dá para deixar também.' : 'A lista acabou. Você virou a folha para ver se tinha verso.' });
  for (const k of ab) { const d = dF(k.i), p = k.p && B.npc(k.p); it.push({ icon: d.ic, t: d.t(G, p), s: d.s(G, p), r: d.cost ? R$(P(d.cost)) : '', fn: () => UI().act(async () => {
    if (B.used('vh_fica') >= 2) return { t: 'Por este ano está bom. Coisa pequena também cansa.', icon: '🍃', keep: true };
    if (d.cost && G.money < P(d.cost)) return { t: `Faltou dinheiro: custa ${R$(P(d.cost))}.`, icon: '💸', keep: true };
    const r = await d.fx(G, p, k); if (!r) return null;
    if (d.cost) B.money(-P(d.cost)); B.limit('vh_fica', 9); k.d = G.year; S('hap', 5);
    // no diário, a linha diz qual das coisas pequenas foi
    const o = Object.assign({ icon: d.ic, c: 'good' }, typeof r === 'string' ? { t: r } : r); if (o.t && !o.nolog) { B.log(o.t, o.c || ''); if (B.diario && B.diario.assunto) B.diario.assunto({ dx: d.t(G, p) }, o); o.nolog = true; } return o;
  }) }); }
  if (fe.length) { it.push({ h: 'Resolvido', r: `${fe.length} de ${ks.length}` }); fe.forEach(k => { const d = dF(k.i), p = k.p && B.npc(k.p); it.push({ icon: '✔️', t: d.feito(G, p, k), s: `em ${k.d}` }); }); }
  return { title: 'O que fica', items: it };
};
const escolhe = async (icon, title, text, ops) => { const i = await UI().modal({ icon, title, text, choices: ops.map(t => ({ t })) }); return typeof i === 'number' && i >= 0 && i < ops.length ? i : 0; };

fica({ id: 'livro', ic: '📕', ok: G => G.me.age >= 60, t: () => 'Devolver um livro à biblioteca', s: G => `Era para 15 dias. Faz ${G.me.age - 14} anos`, feito: () => 'O livro da biblioteca voltou para a estante',
  fx: async G => { const an = G.me.age - 14, i = await escolhe('📕', 'Com um pequeno atraso', `O carimbo diz ${G.year - an}. A bibliotecária olhou a data, olhou para você e foi chamar outra pessoa para ver.`, ['Perguntar quanto é a multa', 'Contar o final do livro para ela', 'Pedir para renovar']);
    S('karma', 3); return [`A multa daria um apartamento. Ela riscou tudo e cobrou uma história. Você contou por que nunca devolveu, e apareceu gente das outras mesas para ouvir.`, `Ela nunca tinha chegado ao fim, porque o único exemplar estava com você. ${an} anos de fila de espera acabaram ali, no balcão.`, `Ela carimbou mais quinze dias, séria. Você devolveu no décimo quarto, de cabeça erguida.`][i]; },
  pend: () => 'um livro da biblioteca', eco: h => `Numa caixa ${h.dn}, você achou um livro da biblioteca da cidade com ${B.G.year - h.y + 60} anos de atraso. Você devolveu. A bibliotecária tirou uma foto do carimbo e da sua cara.` });
fica({ id: 'desculpa', ic: '🕊️', pes: 1, ok: () => one(B.npcs(['irmao', 'inimigo', 'excon', 'ex', 'filho', 'primo', 'amigo', 'melhoramigo']).filter(p => (p.bond ?? 50) < 38 && p.age >= 18 && !p.away).sort((a, b) => a.bond - b.bond).slice(0, 3)),
  t: (G, p) => `Pedir desculpa a ${N(p)}`, s: (G, p) => `${B.relName(p)}. Faz tempo que vocês só se cumprimentam`, feito: (G, p, k) => k.r === 0 ? `${p ? N(p) : 'A pessoa'} ouviu, e foi só isso` : `Você e ${p ? N(p) : 'a pessoa'} voltaram a se falar`,
  fx: async (G, p, k) => { const i = await escolhe('🕊️', N(p), `${N(p)} abriu a porta até a metade. Não disse nada, mas também não fechou.`, ['"Eu estava errad' + B.o() + '"', '"Nem lembro mais por que foi"', 'Entregar um bolo e esperar']);
    const v = L([0.75, 0.45, 0.62][i]); k.r = v ? 1 : 0; if (v) { B.bond(p, 40); if (p.rel === 'inimigo') p.rel = 'conhecido'; } else B.bond(p, 8);
    return v ? [`${N(p)} pediu para você repetir. Você repetiu. "Demorou", disse ${ele(p)}, e abriu a outra metade da porta.`, `${N(p)} lembrava, com data, hora e a roupa que você estava usando. Contou tudo. No fim, ${B.gpar(p, 'os dois', 'as duas')} acharam o motivo pequeno demais para o tamanho dos anos.`, `${N(p)} comeu uma fatia em pé, na porta. Na segunda, puxou duas cadeiras.`][i] : [`${N(p)} ouviu até o fim, disse "tá bom" e encostou a porta devagar. Não bateu. Já é alguma coisa.`, `"Eu lembro", disse ${N(p)}, e explicou por que não queria conversa. Você ouviu tudo. Era justo.`, `${N(p)} ficou com o bolo e devolveu a forma pelo correio, lavada.`][i]; },
  pend: (p) => `uma desculpa para ${p ? N(p) : 'alguém'}`, eco: (h, x) => `Uma pessoa procurou você e disse que ${h.quem} ${h.n} devia uma desculpa a ela. Você pediu no lugar. Ela aceitou e ficou para o café.` });
fica({ id: 'receita', ic: '📜', pes: 1, ok: G => one(B.npcs(['neto', 'filho', 'sobrinho', 'enteado']).filter(p => p.age >= 9 && !p.away && (p.bond ?? 50) >= 30)), t: (G, p) => `Ensinar a receita a ${N(p)}`, s: () => 'Aquela que você faz sem medir e ninguém consegue repetir', feito: (G, p) => `A receita está com ${p ? N(p) : 'a família'}`,
  fx: async (G, p, k) => { const i = await escolhe('📜', 'A receita', `${N(p)} veio com caderno e balança. Quer tudo em gramas.`, ['Passar a receita certinha', 'Passar tudo, menos o segredo', 'Deixar errar três vezes e só olhar']); k.r = i; p.czk = p.czk && typeof p.czk === 'object' ? p.czk : {}; p.czk.sig = Math.max(p.czk.sig || 0, [55, 35, 70][i]); B.bond(p, 8); VH.marca('receita', [N(p), i]);
    return [`${N(p)} anotou "um punhado" em gramas: 38. Pela primeira vez na história da família, existe uma versão por escrito.`, `${N(p)} fez, provou e franziu a testa: "Está faltando alguma coisa." Você disse que devia ser o fogão.`, `Na terceira vez saiu igual. ${N(p)} chamou você, e você já vinha vindo, pelo cheiro.`][i]; },
  pend: () => 'uma receita que ninguém tem por escrito', eco: h => `A família tentou refazer a receita ${h.dn} no almoço de domingo. Foram quatro tentativas e três opiniões. A quarta passou perto o bastante para a mesa ficar quieta.` });
fica({ id: 'arvore', ic: '🌳', ok: () => ({ x: 1 }), t: () => 'Plantar uma árvore de fruta', s: () => 'Dá daqui a uns quinze anos. Você sabe fazer conta', feito: (G, p, k) => `Uma jabuticabeira ${['no quintal da família', 'na praça', 'na calçada da escola'][k.r || 0]}`,
  fx: async (G, p, k) => { const i = await escolhe('🌳', 'Uma jabuticabeira', 'O rapaz do viveiro avisou, com jeito, que essa demora uns quinze anos para dar a primeira fruta. Você disse que sabia.', ['No quintal da família', 'Na praça, para quem passar', 'Na calçada da escola']); k.r = i; B.skill('jardinagem', 3); VH.marca('arvore', i); B.memory('Plantou uma jabuticabeira que não vai ver dar fruta', '🌳');
    return [`Você cavou um palmo, e a família ficou em volta dando palpite no buraco. Batizaram a muda com o seu nome. Tem quarenta centímetros e nenhuma pressa.`, `Você plantou às seis da manhã, sem pedir licença. Às oito já tinha um cercadinho em volta, posto por alguém que também não disse nada.`, `Uma turma inteira de 7 anos ajudou a pisar a terra. A professora explicou que eles vão ter 22 quando der fruta. Um menino chorou de tão longe que é.`][i]; },
  pend: () => 'uma árvore que não chegou a ser plantada', eco: () => null });
fica({ id: 'fotos', ic: '📷', ok: () => ({ x: 1 }), t: () => 'Escrever os nomes atrás das fotos', s: () => 'Só você ainda sabe quem é aquele de bigode', feito: () => 'As fotos têm nome, data e fofoca atrás',
  fx: async (G, p, k) => { const i = await escolhe('📷', 'A caixa de fotos', 'São 214 fotos e uma caneta. Na primeira, você está rindo com alguém que tinha esquecido que existia.', ['Só nome e ano', 'Nome, ano e a fofoca', 'Inventar o que não lembrar']); k.r = i; S('int', 1); VH.marca('fotos', i);
    return ['Você passou três tardes nisso. O de bigode chamava Osmar. Agora ele chama Osmar para sempre.', 'Atrás de uma foto de casamento você escreveu: "Ele não queria. Ela também não. Deu certo." A família vai brigar por essa caixa.', 'O que você não lembrou, inventou com capricho. Um tio-avô virou domador. Ninguém vivo pode desmentir.'][i]; },
  pend: () => 'uma caixa de fotos sem nome atrás', eco: h => `Você abriu a caixa de fotos ${h.dn}. Tem um homem de bigode em onze delas, sempre rindo, e ninguém vivo sabe quem é. A família resolveu chamar de Osmar.` });
fica({ id: 'fiado', ic: '🧾', ok: G => (G.royal ? null : { x: 1 }), t: () => 'Pagar um fiado antigo', s: () => 'Um refrigerante e dois pães, na mercearia que nem existe mais', feito: () => 'O fiado da mercearia está pago', cost: 60,
  fx: async (G, p, k) => { const i = await escolhe('🧾', 'Fiado', 'A mercearia virou uma loja de capinha de celular. A moça do balcão é neta do dono antigo.', ['Pagar com correção', 'Pagar e contar como o avô dela era', 'Pagar e pedir mais um fiado']); S('karma', 3);
    return ['Ela não queria aceitar. Você fez questão do recibo. Está escrito: "Dois pães, com juros."', 'Ela não conheceu o avô. Você contou que ele fingia não ver criança pegando bala. Ela fechou a loja por dez minutos, para ouvir direito.', 'Ela abriu um caderno novo só para isso. Você é a primeira linha: uma capinha. Nem celular daquele modelo você tem.'][i]; },
  pend: () => 'um refrigerante e dois pães fiados', eco: h => `Uma mulher de uma loja de capinhas parou você na rua: o avô dela tinha um caderno de fiado, e ${h.quem} ${h.n} estava nele. Um refrigerante e dois pães. Você pagou, ela riscou, e as duas famílias ficaram quites depois de um século.` });
fica({ id: 'professora', ic: '🍎', ok: G => (G.me.age <= 84 ? { x: 1 } : null), t: () => 'Agradecer a uma professora', s: G => `Ela tem ${Math.min(104, G.me.age + 21)} anos e a memória inteira`, feito: () => 'A professora leu a sua carta (e corrigiu)',
  fx: async (G, p, k) => { const i = await escolhe('🍎', 'A professora', 'Você descobriu o endereço da professora que ensinou você a ler. Ela mora com a filha, a dois ônibus daqui.', ['Escrever uma carta', 'Ir pessoalmente', 'Confessar quem quebrou o globo']);
    return ['A resposta chegou em uma semana. Era a sua própria carta, com três vírgulas corrigidas em vermelho e um "Muito bem!" no canto.', `Ela olhou para você por um tempo e disse o seu nome completo, na ordem da chamada. Depois disse o nome de quem sentava atrás.`, '"Eu sempre soube", disse ela. "Botei a culpa na faxineira, e ela botou a culpa no gato." Vocês três estão perdoados, o gato também.'][i]; },
  pend: () => 'uma carta para a professora', eco: h => `Chegou uma carta endereçada a ${h.n}, de uma professora de mais de cem anos: "Eu soube que você queria me agradecer. De nada. Cuidado com a crase."` });
fica({ id: 'voz', ic: '🎙️', ok: () => ({ x: 1 }), t: () => 'Gravar a sua voz', s: () => 'Para quem ainda não chegou', feito: (G, p, k) => ['Uma gravação com a história da família', 'Uma gravação de você rindo', 'Uma gravação com o nome de todo mundo'][k.r || 0],
  fx: async (G, p, k) => { const i = await escolhe('🎙️', 'Gravando', 'A luzinha vermelha acendeu. Você nunca gostou da sua voz gravada.', ['Contar como a família começou', 'Contar uma piada e rir antes do fim', 'Falar o nome de cada um, devagar']); k.r = i; VH.marca('voz2', i); B.memory('Gravou a própria voz para quem vier depois', '🎙️');
    return ['Eram para ser cinco minutos. Foram duas horas e dez, com três versões do mesmo casamento.', 'Você errou o final da piada e riu tanto que a gravação ficou com quatro minutos de risada. Ninguém cortou.', 'Você falou os nomes dos vivos, dos que se foram e deixou uma pausa no fim. "É para os próximos", explicou.'][i]; },
  pend: () => 'uma gravação que não chegou a ser feita', eco: () => null });
fica({ id: 'chave', ic: '🗝️', ok: () => ({ x: 1 }), t: () => 'Descobrir o que abre aquela chave', s: () => 'Está na mesma gaveta desde sempre', feito: (G, p, k) => ['A chave abria o portão da casa velha', 'A chave não abria nada, e ganhou um prego na parede', 'A chave abria um cadeado que já não prende nada'][k.r || 0],
  fx: async (G, p, k) => { const i = await escolhe('🗝️', 'A chave', 'Pequena, de latão, com um furinho torto. Você já mudou de casa e ela veio junto, todas as vezes.', ['Testar na casa onde você cresceu', 'Testar em tudo que tem fechadura', 'Perguntar ao chaveiro mais velho do bairro']); k.r = i;
    return ['A casa hoje é de outra gente. Deixaram você tentar. O portão rangeu e abriu, na primeira volta. Os donos novos pularam aquele portão por onze anos.', 'Você testou em 61 fechaduras, três diários e um piano. Nada. Pendurou num prego na sala: "Chave de reserva do mundo".', '"Isso é de cadeado de bicicleta", disse ele, sem levantar os óculos. A bicicleta foi roubada quando você tinha 11 anos. O cadeado ainda está no poste.'][i]; },
  pend: () => 'uma chave que ninguém sabe o que abre', eco: h => `Entre as coisas ${h.dn} tinha uma chave de latão com um bilhete: "Não sei." Você testou em tudo. Abriu a gaveta de baixo do guarda-roupa ${h.dele}. Dentro havia outra chave.` });
fica({ id: 'promessa', ic: '🎡', pes: 1, ok: () => one(B.npcs('filho').filter(p => p.age >= 25 && !p.away)), t: (G, p) => `Cumprir uma promessa a ${N(p)}`, s: (G, p) => `"Um dia eu te levo no parque." ${Ele(p)} tinha 7 anos`, feito: (G, p) => `Você levou ${p ? N(p) : 'a criança'} ao parque, com ${p ? 'uns anos' : 'anos'} de atraso`, cost: 220,
  fx: async (G, p, k) => { const i = await escolhe('🎡', 'O parque', `${N(p)} tem ${p.age} anos, dor nas costas e uma reunião às quatro. Você apareceu com dois ingressos.`, ['Roda-gigante', 'Trem fantasma', 'Só o algodão-doce, no banco']); B.bond(p, 14);
    return [`Lá em cima a roda parou, como sempre para. ${N(p)} desmarcou a reunião de lá mesmo.`, `${N(p)} segurou a sua mão no escuro e disse que era para você não ter medo. Era para isso mesmo que você tinha comprado.`, `${N(p)} comeu o algodão inteiro e ficou com a cara grudenta. Você molhou o lenço com saliva e limpou, e ${ele(p)} deixou.`][i]; },
  pend: (p) => `uma ida ao parque com ${p ? N(p) : 'um filho'}`, eco: h => `Você passou na frente de um parque de diversões e lembrou: ${h.quem} ${h.n} tinha prometido. Entrou, foi sozinh${B.o()} na roda-gigante e pagou dois ingressos.` });
fica({ id: 'senhas', ic: '🗂️', ok: () => ({ x: 1 }), t: () => 'Deixar as coisas explicadas', s: () => 'Onde fecha a água, qual é a senha, o que tem naquela caixa', feito: () => 'O caderno "Para quem precisar" está na segunda gaveta',
  fx: async (G, p, k) => { const i = await escolhe('🗂️', 'Para quem precisar', 'Você abriu um caderno novo e escreveu na capa: "Para quem precisar".', ['Ser prátic' + B.o(), 'Pôr as opiniões também', 'Pôr as opiniões primeiro']); k.r = i; VH.marca('caderno', i);
    return ['Registro da água: atrás do tanque, gira ao contrário. Senha do banco: a de sempre. Quem precisar vai saber que "a de sempre" é o nome do seu primeiro cachorro.', 'Na página da luz você escreveu: "Pagar até o dia 10. E parar de deixar a do corredor acesa, que eu sei."', 'São nove páginas sobre como se dobra uma toalha. O registro da água ficou na última, espremido.'][i]; },
  pend: () => 'o segredo de onde fecha a água', eco: h => `Estourou um cano na casa da família e ninguém sabia onde fechava a água. Só ${h.n} sabia. Foram três horas, dois baldes e um tio de guarda-chuva até acharem: atrás do tanque, girando ao contrário.` });
fica({ id: 'carta', ic: '💌', pes: 1, morto: 1, ok: () => one(B.allNpcs(['ex', 'excon', 'namorado', 'amigo', 'melhoramigo', 'conjuge']).filter(p => !p.alive && (p.bond ?? 50) >= 45)), t: (G, p) => `Entregar uma carta a ${N(p)}`, s: () => 'Você escreveu, selou e nunca mandou. Agora é tarde, ou não', feito: (G, p, k) => ['A carta foi lida em voz alta, no lugar certo', 'A carta virou barco', 'A carta foi para a família, fechada'][k.r || 0],
  fx: async (G, p, k) => { const i = await escolhe('💌', `Para ${N(p)}`, `O selo é antigo, a letra é sua, e ${N(p)} já não está para receber.`, ['Ler em voz alta para ' + ele(p), 'Fazer um barquinho com ela', 'Entregar à família, sem abrir']); k.r = i;
    return [`Você leu inteira, sentad${B.o()} na grama, com a voz que dava. No fim pediu desculpa pela demora. Um passarinho reclamou de alguma coisa.`, 'O barquinho foi bem até a curva. Você acompanhou pela margem o quanto o joelho deixou.', `Ligaram dois dias depois. Não contaram o que acharam. Perguntaram se você queria almoçar lá no domingo.`][i]; },
  pend: () => 'uma carta que nunca foi mandada', eco: h => `Dentro de um livro ${h.dn} tinha uma carta selada e nunca mandada. Você não abriu. Pôs no correio. Voltou em um mês, com um carimbo: "Destinatário mudou-se." Você achou que era um jeito bonito de dizer.` });

// ======================================================================
// ECOS: o que a sua velhice deixou na vida de quem ficou
// ======================================================================
// VH.ECO[marca] = { min: anos depois, t: (h, dado, G) => texto ou nada, fx? }
VH.ECO.arvore = { min: 10, t: (h, i) => { S('hap', 8); B.memory(`Colheu a jabuticabeira que ${h.n} plantou`, '🌳'); return [`A jabuticabeira do quintal deu pela primeira vez, no tronco inteiro, de uma noite para a outra. ${h.n} plantou em ${h.x}. Você comeu a primeira em pé, encostad${B.o()} nela.`, `A jabuticabeira da praça deu fruta. Ninguém no bairro sabe quem plantou. Você sabe: foi ${h.n}, em ${h.x}, sem pedir licença. Você contou para uma criança só.`, `A jabuticabeira da escola deu a primeira fruta. Uma turma de gente de uns 20 e poucos anos apareceu para ver. Disseram que tinham pisado aquela terra com ${h.n}, em ${h.x}.`][i]; } };
VH.ECO.receita = { min: 2, t: (h, x) => [`${x[0]} fez a receita ${h.dn} no Natal, com balança. Ficou exata. Alguém perguntou quem tinha ensinado, e a mesa toda respondeu ao mesmo tempo.`, `${x[0]} fez a receita ${h.dn} e avisou, como todo ano, que falta alguma coisa. Falta mesmo. ${h.n} levou o segredo e deve estar rindo.`, `O cheiro veio da casa de ${x[0]}, e você atravessou a rua sem perceber. Era a receita ${h.dn}, igualzinha.`][x[1]] };
VH.ECO.fotos = { min: 1, t: (h, i) => [`Você achou uma foto antiga e virou: "Osmar, ${h.x - 48}." Era o suficiente. Osmar tem nome.`, `Atrás de uma foto de casamento, a letra ${h.dn}: "Ele não queria. Ela também não. Deu certo." São os seus bisavós.`, `Atrás de uma foto, a letra ${h.dn}: "Tio-avô Anselmo, domador." Você foi pesquisar. Era contador. Você não vai contar para ninguém.`][i] };
VH.ECO.voz2 = { min: 2, t: (h, i) => { S('hap', 5); return [`Você ouviu a gravação ${h.dn} contando como a família começou. São duas horas. No minuto 40, dá para ouvir você, criança, pedindo água.`, `Você ouviu a gravação ${h.dn}: uma piada sem final e quatro minutos de risada. Você riu junto, sozinh${B.o()}, no carro parado.`, `Você ouviu a gravação ${h.dn} falando o nome de cada um. No fim tem uma pausa. Você falou o seu, em voz alta, e desligou.`][i]; } };
VH.ECO.caderno = { min: 1, t: (h, i) => [`Estourou um cano. Você abriu o caderno ${h.dn}: "Atrás do tanque, gira ao contrário." Levou quarenta segundos.`, `Você foi ver a data da conta no caderno ${h.dn}. Embaixo, estava escrito: "E apaga a luz do corredor." Estava acesa.`, `Você dobrou uma toalha do jeito do caderno ${h.dn}, seguindo as nove páginas. Ficou perfeita. Não serve para nada, e ficou perfeita.`][i] };

const nomeH = h => Object.assign({}, h, { quem: h.g === 'f' ? 'sua mãe' : 'seu pai', dn: h.g === 'f' ? 'da sua mãe' : 'do seu pai', dele: h.g === 'f' ? 'dela' : 'dele' });
// o que as cenas de events/old.js deixam (marca() de lá): vontades, livro, folheto, cofre, ipê, orquídea, netos postiços
Object.assign(VH.ECO, {
  vontades: { min: 1, t: (h, i) => [`Um ano depois, ainda param você na rua para elogiar a despedida ${h.dn}. Foi roda de samba, picanha e pudim, como estava escrito. Uma pessoa perguntou quando é a próxima.`,
    `Você releu a carta que ${h.n} deixou para você. São duas páginas. A segunda é uma lista do que está emprestado, para quem e desde quando.`,
    `O clube do coração ${h.dn} respondeu o e-mail de ${h.x}: "Vamos conversar." Você foi. Deixaram você sentar no banco de reservas por uma tarde, com a camisa ${h.dele}.`][i] },
  memorias: { min: 1, t: (h, v) => ({ verdade: `No Natal, alguém leu em voz alta o capítulo do vaso, do livro ${h.dn}. Um primo de vocês levou a culpa por aquele vaso a vida inteira. Fizeram um prato para ele levar.`,
    florear: `Uma criança da família levou o livro ${h.dn} para a escola, para um trabalho sobre onças. Tirou dez. Você achou melhor não comentar.`,
    familia: `Você fez o pudim da página 64 do caderno ${h.dn}. No canto da folha estava escrito: "Não abra o forno, que eu te conheço." Você já tinha aberto.`,
    gaveta: `Você abriu o embrulho ${h.dn}. Por cima estava escrito: "Só quando eu não estiver mais aqui. Ou se acabar a internet." Você leu até o capítulo 3 e apareceu lá, com 6 anos, mordendo um dentista.` }[v]) },
  folheto: { min: 1, id: 16, t: (h, l) => `Na gaveta ${h.dn} tinha um folheto de viagem (${l}) com uma conta a lápis atrás, de ${h.x}. Faltava pouco. Você passou o folheto para a sua gaveta.` },
  gastar: { min: 1, id: 16, t: h => `No cofre ${h.dn} tinha um envelope com o seu nome. Dentro, três recibos de cruzeiro e um bilhete: "Eu avisei."` },
  ipe: { min: 2, t: h => `O ipê que ${h.quem} ${h.n} plantou em ${h.x} encheu a rua de flor. Um vizinho reclamou da sujeira. Você varreu tudo e deixou o montinho na porta dele, arrumado.` },
  orquidea: { min: 1, id: 16, t: h => `A orquídea teimosa ${h.dn} mora com você. Este ano, numa terça, abriu uma flor. Você ficou sem jeito e foi mostrar para a foto ${h.dele}.` },
  postico: { min: 1, t: h => `Uma pessoa que você nunca viu parou você no mercado. Quando era criança, chamava ${h.n} de ${h.g === 'f' ? 'vó' : 'vô'}, junto com a rua toda. Quis saber se você joga xadrez.` }
});
const ecoOk = G => { const h = G.vh && G.vh.h; if (!h || !h.e) return []; return h.e.filter(e => (e[0] === '-' ? G.year - h.y >= 2 && G.me.age >= 16 : VH.ECO[e[0]] && G.year - (e[0] === 'arvore' ? e[1] : h.y) >= (VH.ECO[e[0]].min || 1) && G.me.age >= (VH.ECO[e[0]].id || 8))); };
B.ev({ id: 'vh_eco', min: 8, max: 110, p: 0.34, once: false, cond: G => livre(G) && ecoOk(G).length > 0 && (G.vh.h.u == null || G.year - G.vh.h.u >= 2),
  fx: G => { const h = G.vh.h, e = B.pick(ecoOk(G)); h.e = h.e.filter(x => x !== e); h.u = G.year; const H = nomeH(h); let t = null;
    if (e[0] === '-') { const d = dF(e[1]); t = d && d.eco(H, e[2]); } else { H.x = e[1]; t = VH.ECO[e[0]].t(H, e[2], G); }
    if (!t) return null; if (!h.e.length) delete h.e; S('hap', 3); return ok(t); } });

// ---------- herança ----------
let KID = null;
{ const c0 = B.continueAs; B.continueAs = function (id) { const k = B.G && B.npc(id); KID = k && k.vh ? JSON.parse(JSON.stringify(k.vh)) : null; try { return c0.apply(this, arguments); } finally { KID = null; } }; }
B.on('newLife', (G, legado, old) => {
  if (!legado || !old || old === G) return;
  const o = old.vh || {}, e = (o.m || []).slice();
  for (const k of o.k || []) { const d = dF(k.i); if (d && !k.d && d.eco && !['arvore', 'voz'].includes(k.i)) e.push(['-', k.i]); }
  const s = {}; if (e.length) s.h = { n: old.me.first, g: old.me.g, y: old.year, e: B.shuffle(e).slice(0, 9) };
  if (KID) { const eu = {}; for (const k of ['j', 'q', 'a', 'w', 'wg', 'e']) if (KID[k] != null) eu[k] = KID[k]; if (eu.q || (eu.e && eu.e.length)) { s.eu = eu; (eu.e || []).forEach(i => { const E = VH.ENSINA[i]; if (E && E.sk) B.skill(E.sk, 15); }); } }
  if (s.h || s.eu) { s.f = {}; G.vh = s; }
}, 60);

// ======================================================================
// A TELA "MELHOR IDADE"
// ======================================================================
const ofertas = G => { const L0 = VH.C.filter(d => d.ini && d.menu && G.me.age >= (d.min ?? 65) && G.me.age <= (d.max ?? 130) && G.evDone[d.id] == null && d.cond(G)).map(d => d.id), k = G.year; const v = L0.slice(), o = []; while (o.length < 3 && v.length) o.push(v.splice((k * 7 + o.length * 5) % v.length, 1)[0]); return o; };
VH.comeca = id => { const G = B.G, d = VH.POR[id]; if (!d) return null; if (!B.limit('vh_comeca', 1)) return { t: 'Um começo por ano já é bastante coisa.', icon: '🌱', keep: true }; if (G.yr) G.yr.vhm = id; B.fireEvent(d, true); return null; };
VH.telaComeca = () => { const G = B.G, o = ofertas(G), usado = B.used('vh_comeca'); return { title: 'Começar uma coisa', items: [{ note: usado ? 'Um começo por ano já é bastante coisa.' : 'Três ideias que apareceram este ano. Ano que vem aparecem outras.' }].concat(o.length ? o.map(id => { const m = VH.POR[id].menu; return { icon: VH.POR[id].icon, t: m[0], s: m[1], dis: !!usado, fn: () => UI().act(() => VH.comeca(id)) }; }) : [{ empty: abertos(G) >= 2 ? 'Você já tem dois assuntos em aberto. Termine um primeiro.' : 'Nada novo este ano.' }]) }; };
VH.telaNetos = () => {
  const G = B.G, v = netos(0).sort((a, b) => b.age - a.age), b = bisn(G), it = [];
  for (const n of v) { const x = cria(n), q = x.q && VH.PERG[x.q[0]]; it.push({ av: n, t: `${N(n)}, ${B.anos(n.age)}`, s: n.age < 3 ? 'Ainda está decidindo quem vai ser' : B.cap(VH.jeito(n)) + (q && !x.a ? `. Pergunta em aberto: "${q.p}"` : ''), go: true, fn: () => UI().push(() => B.sys.people.viewPerson(n.id)) }); }
  if (b.length) { it.push({ h: 'Bisnetos' }); b.forEach(z => it.push({ icon: z.g === 'f' ? '👧' : '👦', t: `${z.n}, ${B.anos(z.age)}`, s: z.age < 3 ? 'Ainda está decidindo quem vai ser' : B.cap(z.j.c[fase(z.age)]) })); }
  return { title: 'Os netos', items: it };
};
const SN = B.sys.senior;
if (SN && SN.view) {
  const v0 = SN.view;
  SN.view = () => {
    const v = v0(), G = B.G; if (!v || !Array.isArray(v.items) || !livre(G)) return v;
    const a = G.me.age, top = [], F = st(G).f, ab = Object.keys(F).filter(k => aberto(G, F[k]) && VH.FIM[k]), pod = a >= 65 && !real(G);
    if (ab.length || pod) {
      top.push({ h: 'Assunto em aberto' });
      ab.forEach(k => { const f = VH.FIM[k]; top.push({ icon: f.ic, t: f.t, s: f.s(F[k]) }); });
      if (pod) top.push({ icon: '🌱', t: 'Começar uma coisa', s: B.used('vh_comeca') ? 'Já começou uma este ano' : 'Três ideias para este ano', go: true, fn: () => UI().push(VH.telaComeca) });
    }
    const ns = netos(0); if (ns.length) top.push({ icon: '🧒', t: 'Os netos', s: ns.length === 1 ? `${N(ns[0])}, ${VH.jeito(ns[0]) || 'recém-chegado'}` : lista(ns.slice(0, 3).map(N)) + (ns.length > 3 ? ` e mais ${ns.length - 3}` : ''), go: true, fn: () => UI().push(VH.telaNetos) });
    if (a >= 70 || G.vh.k) { const ks = G.vh.k || []; const res = ks.filter(k => k.d).length; top.push({ icon: '🗒️', t: 'O que fica', s: ks.length ? `${res} de ${ks.length} coisas pequenas resolvidas` : 'Uma lista na gaveta da cozinha', go: true, fn: () => UI().push(VH.telaFica) }); }
    const i = v.items.findIndex(x => x && x.h); v.items.splice(i < 0 ? 0 : i, 0, ...top);
    return v;
  };
}

// ======================================================================
// A TELA DE MORTE (dentro de "Quem ficou")
// ======================================================================
const esc = s => B.esc(String(s == null ? '' : s));
VH.morte = G => {
  if (!G || !G.me) return ''; const o = [];
  const v = G.npcs.filter(p => p.rel === 'neto' && p.alive && p.vh && p.vh.q);
  for (const n of v.sort((a, b) => b.age - a.age).slice(0, 5)) {
    const q = n.vh.q, X = VH.PERG[q[0]], y = G.year + Math.max(1, 30 - n.age);
    o.push(`<div class="vh-q"><p><b>${esc(N(n))}</b>, em ${q[2]}: “${esc(X.p)}”</p><p class="vh-r">Você: “${esc(falaQ(n, q[0], q[1]))}”</p>${n.vh.a || n.age >= 30 ? `<p class="vh-a">Aos ${n.vh.a > 9 ? n.vh.a : 30}: “${esc(resp30(n, !!n.vh.a))}”</p>` : `<button type="button" class="vh-b" data-vh="${esc(n.id)}">Ver o que ${esc(ele(n))} responde em ${y}</button>`}</div>`);
  }
  const f = G.vh || {}, ks = f.k || [];
  const fios = Object.keys(f.f || {}).filter(k => VH.FIM[k] && f.f[k].d && VH.FIM[k].z).map(k => { try { const t = VH.FIM[k].z(f.f[k]); return t ? `<li>${VH.FIM[k].ic} ${esc(t)}</li>` : ''; } catch (e) { return ''; } }).filter(Boolean);
  if (fios.length) o.push(`<h4>Depois dos 65</h4><ul class="vh-l">${fios.join('')}</ul>`);
  if (ks.length) { const r = ks.filter(k => k.d), p = ks.filter(k => !k.d && dF(k.i)); const nm = k => { const d = dF(k.i); return d.pend(k.p && G.npcs.find(x => x.id === k.p)); };
    o.push(`<h4>O que ficou</h4>${r.length ? `<ul class="vh-l">${r.map(k => { const d = dF(k.i); return d ? `<li>✔️ ${esc(d.feito(G, k.p && G.npcs.find(x => x.id === k.p), k))}</li>` : ''; }).join('')}</ul>` : ''}${p.length ? `<p class="vh-r">Ficou para alguém resolver: ${esc(lista(p.slice(0, 3).map(nm)))}.</p>` : '<p class="vh-r">Não ficou nada na gaveta.</p>'}`); }
  return o.length ? `<div class="vh-m"><h3>${v.length ? 'As perguntas' : 'Os últimos assuntos'}</h3>${o.join('')}</div>` : '';
};
B.DEATH.push({ id: 'vh', order: 24, sub: G => (G.npcs.some(p => p.rel === 'neto' && p.alive && p.vh && p.vh.q) ? 'as perguntas dos netos' : 'os últimos assuntos'), html: G => { try { return VH.morte(G); } catch (e) { console.error('vh morte', e); return ''; } },
  mount: (root, G) => root.querySelectorAll('[data-vh]').forEach(b => b.addEventListener('click', () => { const n = G.npcs.find(p => p.id === b.dataset.vh); if (!n) return; B.sfx && B.sfx('tap'); const p = document.createElement('p'); p.className = 'vh-a'; p.textContent = `Em ${G.year + Math.max(1, 30 - n.age)}, aos 30: “${resp30(n, false)}”`; b.replaceWith(p); })) });
B.css(`.vh-m{text-align:left;padding:2px 2px 10px}.vh-m h3{font:600 17px var(--f-t);margin:4px 0 8px}.vh-m h4{font:600 15px var(--f-t);margin:14px 0 6px}.vh-q{background:rgba(255,255,255,.08);border-radius:14px;padding:10px 12px;margin:0 0 8px}.vh-m p{margin:0 0 4px;font-size:14.5px;line-height:1.4}.vh-r{opacity:.85}.vh-a{font-weight:700}.vh-b{min-height:44px;width:100%;margin-top:6px;border:0;border-radius:12px;padding:8px 12px;font:700 14px var(--f-b,inherit);background:var(--sun,#ffd34d);color:#2a2540;cursor:pointer}.vh-l{margin:0 0 6px;padding:0;list-style:none;font-size:14.5px;line-height:1.5}`);

// ---------- descoberta ----------
if (B.sys.descoberta && B.sys.descoberta.add) B.sys.descoberta.add({ id: 'vh', de: ['acts', 'sn_menu'], tela: /^Melhor idade$/, ja: G => !!(G.vh && (Object.keys(G.vh.f || {}).length || G.vh.k)), ok: G => (G.me.age >= 66 && !G.prison && !real(G) ? 3 : 0), t: [
  G => { const p = one(B.friends().filter(x => x.age >= 60)); return p ? `🌱 ${N(p)} começou a aprender uma coisa nova e está insuportável. Tem lista de ideias em Melhor idade.` : ''; },
  () => { const n = one(netos(6, 14)); return n ? `🌱 ${Rot(n)} perguntou o que você está aprendendo este ano. Você abriu a boca e não veio nada.` : ''; }
] });
})();
