/* BoboLife — casal ao longo da vida (prefixo kx_): o jeito de cada casal, trinta anos dividindo a pia
   CARREGAR DEPOIS de casal_txt.js e antes de casal_cenas.js (e tudo antes de music.js).

   · Todo casal que mora junto (no papel ou não) ganha uma briga eterna, com um lado para cada pessoa, e de 4 a 6 manias.
     Elas nascem numa cena ou numa linha do diário, voltam mudadas com os anos e aparecem na viuvez, no velório e na casa dos filhos.
   · No diário: no máximo UMA linha do pacote por ano, no lugar da linha de rotina de vidaados.js ou da cor do ano.
   · Popups: nenhum a mais. Uma cena só sai no lugar de um popup morno que ia sair de qualquer jeito (MORNO e GERAL, no fim).
   · No último ano, a briga se resolve. Só se fica sabendo depois.

   Estado: G.kx = {
     c: { idDoPar: { y: ano em que começaram a morar juntos, n: quantas manias vai ter,
                     b: [briga, lado de quem joga, ano, quantas linhas já saíram, ano da última, último placar],
                     m: [[mania, ano, estágio, ano da última], ...],
                     e: { cena: [ano, escolha, 1 se a consequência já veio] },
                     s: { y, g: 's' semana sim, semana não | 'c' com você | 'l' lá, k: [ids], ... } separação, w: { ... } viuvez } },
     ly: ano da última linha, py: ano do último popup, u: brigas e manias já usadas, pais: { a, b, y, br, la, m, s } (herdeiro) } */
'use strict';
(function () {
const B = window.B;
if (!B || !B.on || !B.sys.casal || !B.sys.casal.BR) return;
const KX = B.sys.casal, BR = KX.BR, MN = KX.MN;
const UI = () => B.ui;
KX.RET = KX.RET || {};
KX.C = KX.C || {};

// ======================================================================
// MOLDE E ESTADO
// ======================================================================
const cap = s => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
const esc = s => B.esc(String(s));
const PAR = ['conjuge', 'noivo', 'namorado'];
const st = G => { if (!G.kx || typeof G.kx !== 'object') G.kx = {}; if (!G.kx.c || typeof G.kx.c !== 'object') G.kx.c = {}; if (!Array.isArray(G.kx.u)) G.kx.u = []; return G.kx; };
const rd = G => (G && G.kx && G.kx.c && typeof G.kx.c === 'object' ? G.kx : null);
const reg = (G, id) => { const s = rd(G); return s ? s.c[id] || null : null; };
const livre = G => !!G && !!G.me && !G.dead && !G.prison && !(B.away && B.away());
const real = G => !!(B.sys.royal && B.sys.royal.active && B.sys.royal.active(G));
const anosDe = (G, c) => Math.max(0, G.year - c.y);
// o texto de um casal: lado da briga, gênero do par, de quem joga, dos dois e do filho
const tx = (t, G, p, c, o = {}) => {
  if (t == null) return '';
  const l = o.l != null ? o.l : c && c.b ? c.b[1] : 0, mf = G.me.g === 'f', pf = !!p && p.g === 'f', kf = !!o.k && o.k.g === 'f';
  return String(Array.isArray(t) ? t[l] : t)
    .replace(/%H/g, () => (B.kids().some(k => !k.rlMoved && !k.away) ? '' : 'Moram <dois|duas> na casa. '))
    .replace(/\^([^|^]*)\|([^^]*)\^/g, (m, a, b) => (l ? b : a))
    .replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (m, a, b) => (pf ? b : a))
    .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g, (m, a, b) => (mf ? b : a))
    .replace(/<([^<>|]*)\|([^<>|]*)>/g, (m, a, b) => (mf && pf ? b : a))
    .replace(/\(([^()\/]*)\/([^()\/]*)\)/g, (m, a, b) => (kf ? b : a))
    .replace(/%K/g, o.k ? B.first(o.k) : 'a criança').replace(/%A/g, B.anos(Math.max(1, o.a != null ? o.a : c ? anosDe(G, c) : 1)))
    .replace(/%y/g, String(o.y != null ? o.y : c ? c.y : G.year)).replace(/%D/g, c && c.b ? BR[c.b[0]].de : 'da louça').replace(/%O/g, c && c.b ? BR[c.b[0]].ob : 'uma caneca')
    .replace(/%N/g, p ? B.first(p) : 'alguém');
};
// mora junto: casado, ou namoro que já dividiu a casa
const mora = (G, p) => !!p && p.alive && !p.away && p.age >= 18 && G.me.age >= 18 && (p.rel === 'conjuge' || !!p.livesWith || ((p.together || 0) >= 4 && B.sys.home && B.sys.home.where(G) !== 'pais')) && (!B.perto || B.perto(p));
const junto = (G, p) => { const n = p.rel === 'conjuge' && p.married != null ? G.me.age - p.married : (p.together || 0); return Math.max(0, Math.min(n, G.me.age - 16, p.age - 16)); };
const usa = (G, id) => { const u = st(G).u; if (!u.includes(id)) u.push(id); };
const novaBriga = (G, p) => {
  const s = st(G), h = G.pq && G.pq.s && G.pq.s[p.id], fora = new Set(s.u);
  if (h && (h.m === 'cedo' || h.m2 === 'cedo')) fora.add('hora');
  if ((G.country || 'BR') !== 'BR') fora.add('feijao');
  if (s.pais && s.pais.br && BR[s.pais.br] && !fora.has(s.pais.br) && B.chance(0.4)) return s.pais.br;
  const L = Object.keys(BR).filter(k => !fora.has(k));
  return L.length ? B.fresco ? B.fresco('kx_b', L) : B.pick(L) : B.pick(Object.keys(BR));
};
const novaMania = G => { const u = st(G).u, L = Object.keys(MN).filter(k => !u.includes(k) && !(k === 'naoir' && (G.country === 'JP' || B.rico(G)))); return L.length ? (B.fresco ? B.fresco('kx_m', L) : B.pick(L)) : null; };
const poeBriga = (G, c, id, lado, y) => { usa(G, id); c.b = [id, lado ? 1 : 0, y == null ? G.year : y, 0, G.year, 0]; return c.b; };
const poeMania = (G, c, id, y) => { usa(G, id); if (!Array.isArray(c.m)) c.m = []; if (c.m.some(z => z[0] === id)) return; c.m.push([id, y == null ? G.year : y, 0, G.year]); };
// o registro do casal. Quem já vivia junto antes deste pacote (save antigo, herança) ganha uma história pronta, sem linha nenhuma
const casal = (G, p) => {
  const s = st(G); let c = s.c[p.id];
  if (c) return c;
  const n = junto(G, p);
  c = s.c[p.id] = { y: G.year - n, n: B.rand(4, 6), m: [] };
  if (n >= 6) {
    const b = poeBriga(G, c, novaBriga(G, p), B.chance(0.5), G.year - n + 1), V = BR[b[0]].v;
    b[3] = V.filter(v => v[0] < n - 1).length; b[5] = Math.floor(n / 10) * 10;
    for (let i = 0, q = Math.min(3, 1 + Math.floor(n / 8)); i < q; i++) { const id = novaMania(G); if (id) { poeMania(G, c, id, G.year - n + 2 + i * 3); c.m[i][2] = 1; } }
  }
  return c;
};
const ehPar = p => !!p && PAR.includes(p.rel);
const atual = G => { const p = B.partner(); return p && mora(G, p) ? { p, c: casal(G, p) } : null; };
const filhos = G => B.kids().filter(k => !k.away);
const pequeno = G => { const L = filhos(G).filter(k => k.age >= 5 && k.age <= 16 && !k.rlMoved); return L.length ? B.pick(L) : null; };
Object.assign(KX, { st, rd, reg, tx, mora, casal, atual, livre, real, usa, novaBriga, novaMania, poeBriga, poeMania, anosDe, filhos, pequeno, cap, PAR });

// ======================================================================
// QUEM SAIU, QUEM VOLTOU
// ======================================================================
const LUTO = ['mae', 'pai', 'irmao', 'conjuge', 'noivo', 'namorado', 'filho', 'neto', 'melhoramigo', 'avo'];
const luto = G => G.npcs.some(q => q && !q.alive && q.deathYear === G.year && LUTO.includes(q.rel));
KX.luto = luto;
// d: há quantos anos a separação aconteceu (na abertura do ano, o que se acha é do ano que acabou de passar)
const sincroniza = (G, d = 0) => {
  const s = rd(G); if (!s) return;
  for (const id of Object.keys(s.c)) {
    const c = s.c[id], p = B.npc(id);
    if (!p) { delete s.c[id]; continue; }
    if (!p.alive) continue;
    if (!ehPar(p)) {
      if (!c.s) {
        // só conta como separação quando houve uma casa para dividir
        if (!c.b && !(c.m || []).length && anosDe(G, c) - d < 2) { delete s.c[id]; continue; }
        c.s = { y: G.year - d, k: B.kids().filter(k => k.age < 18 && (!k.otherParent || k.otherParent === id)).map(k => k.id), mk: B.kids().filter(k => k.married).map(k => k.id) };
        c.t = Math.max(0, anosDe(G, c) - d);
        if (KX.saiu) KX.saiu(G, p, c);
      }
    } else if (c.s) { c.vo = G.year; c.y = G.year - (c.t || 0); c.sv = c.s.y; delete c.s; }
  }
};

// ======================================================================
// O ANO: uma linha, quando tem o que contar
// ======================================================================
const placar = (G, p, c, n) => {
  // b[7] e b[8]: o que já estava contado no placar anterior (o número só cresce)
  const b = c.b, P = BR[b[0]].pl, prim = !b[8], de0 = b[5] || 0, novo = Math.max(3, Math.round((n - (prim ? 0 : de0)) * P[3] * (0.93 + Math.random() * 0.05))), a = (prim ? 0 : b[7]) + Math.round(novo * (0.46 + Math.random() * 0.08)), tot = (prim ? 0 : b[8]) + novo, f = v => (v >= 1000 ? String(v).replace(/(\d)(?=(\d{3})+$)/g, '$1.') : String(v));
  b[5] = n; if (b[6] == null) b[6] = 0; b[7] = a; b[8] = tot;
  return tx(`${cap(B.anos(n))} <juntos|juntas>. Placar ${BR[b[0]].de}: ${f(a)} ${P[0]}, ${f(tot - a)} ${P[1]}. ${prim ? P[2] : B.freshPick('kx_pl', KX.PLF)}`, G, p, c);
};
const MARCO = [10, 25, 40, 50, 60];
const proximaBriga = (G, c) => {
  const b = c.b; if (!b) return null;
  // a frase que passou muito da idade dela fica para trás
  const V = BR[b[0]].v, idade = G.year - b[2]; while (V[b[3] + 1] && idade >= V[b[3]][0] + 9 && idade >= V[b[3] + 1][0]) b[3]++; if (G.mt && G.mt.k === 'verdade' && V[b[3]] && /mentiu/.test(V[b[3]][1])) b[3]++;
  const v = V[b[3]]; if (!v || idade < v[0]) return null;
  if (v[2] === 'k') { const k = pequeno(G); if (!k) { if (G.year - b[2] >= v[0] + 6) b[3]++; return null; } return { v, k }; }
  return { v };
};
const ESTAGIO = [['cr', 5], ['c2', 13], ['ve', 24]];
const velhos = (G, p) => G.me.age >= 60 && p.age >= 58;
const proximaMania = (G, p, c) => {
  const L = (c.m || []).filter(m => {
    const e = ESTAGIO[m[2]]; if (!e || !MN[m[0]] || G.year - m[3] < 5) return false;
    if (e[0] === 've') return velhos(G, p) && G.year - m[1] >= 8;
    return G.year - m[1] >= e[1] && !(velhos(G, p) && m[2] === 1);
  });
  // na velhice, o estágio do meio que não saiu fica para trás
  (c.m || []).forEach(m => { if (m[2] === 1 && velhos(G, p) && G.year - m[1] >= 8) m[2] = 2; });
  return L.length ? L.sort((a, b) => a[3] - b[3])[0] : null;
};
const devido = (G, c, p) => {
  for (const id of Object.keys(c.e || {})) {
    const e = c.e[id], R = KX.RET[id], r = R && R.r && R.r[e[1]];
    if (!r || e[2] || G.year - e[0] < r.d || (r.ok && !r.ok(G, p, c))) continue;
    return { e, r };
  }
  return null;
};
const contaCasal = (G, p, c) => {
  const n = anosDe(G, c), s = st(G), folga = s.ly == null ? 9 : G.year - s.ly, L = [];
  // o que não pode esperar
  if (c.vo && !c.vf && G.year - c.vo > 1) c.vf = 1; // passou a hora de contar a primeira noite
  if (c.vo && !c.vf && c.b) return { ja: 1, u: 1, fn: () => { c.vf = 1; const nm = B.first(p), t = tx(BR[c.b[0]].vo, G, p, c); return `${nm} voltou para casa. ${t.startsWith(nm + ' ') ? B.gp(p, 'Ele', 'Ela') + t.slice(nm.length) : t}`; } };
  if (!c.b && n >= 2) return { ja: 1, fn: () => { const b = poeBriga(G, c, novaBriga(G, p), B.chance(0.5)); return tx(BR[b[0]].oa, G, p, c) + (s.pais && s.pais.br === b[0] ? ' Os seus pais começaram assim.' : ''); } };
  const r = devido(G, c, p);
  if (r && folga >= 1) return { ja: 1, u: r.r.u, cl: r.r.c, fn: () => { r.e[2] = 1; if (r.r.fx) r.r.fx(G, p, c); return tx(typeof r.r.t === 'function' ? r.r.t(G, p, c) : r.r.t, G, p, c, { k: r.r.k ? r.r.k(G, p, c) : null, y: r.e[0] }); } };
  const dz = MARCO.filter(x => x <= n).pop() || 0;
  if (c.b && dz && c.b[5] < dz && n > dz && n - dz <= 3 && c.b[3] >= 1) return { ja: 1, fn: () => placar(G, p, c, n) };
  if (s.pais && s.pais.m && !s.pais.t && n >= 1 && MN[s.pais.m]) return { ja: 1, fn: () => { s.pais.t = 1; return tx(B.freshPick('kx_he', [`Você ${MN[s.pais.m].he}. %N perguntou de onde tinha saído aquilo. Você achava que em toda casa era assim.`, `Sem pensar, você ${MN[s.pais.m].he}. %N achou graça e esperou a explicação. Você ligou para a infância e ninguém soube explicar.`]), G, p, c); } };
  const ant = !c.nv && n >= 1 && n <= 5 && anterior(G, p);
  if (ant) return { ja: 1, fn: () => { c.nv = 1; return tx(BR[ant.b[0]].nov, G, p, c, { l: ant.b[1] }); } };
  // o resto espera a vez
  const pb = proximaBriga(G, c); if (pb && G.year - c.b[4] >= 3) L.push([4, () => { c.b[3]++; c.b[4] = G.year; return tx(pb.v[1], G, p, c, { k: pb.k, a: n }); }]);
  const nasc = (c.m || []).length, ult = nasc ? c.m[nasc - 1][1] : c.y;
  if (nasc < c.n && n >= 1 && (nasc < 2 ? G.year - ult >= (nasc ? 2 : 0) : G.year - ult >= 3)) L.push([nasc < 2 ? 5 : 2.5, () => { const id = novaMania(G); if (!id) return ''; poeMania(G, c, id); return tx(MN[id].na, G, p, c); }]);
  const pm = proximaMania(G, p, c); if (pm) L.push([3, () => { const k = ESTAGIO[pm[2]][0]; pm[2]++; pm[3] = G.year; return tx(MN[pm[0]][k], G, p, c, { y: pm[1] }); }]);
  if (!L.length || !B.chance(folga <= 1 ? 0.3 : folga === 2 ? 0.65 : 1)) return null;
  return { ja: folga >= 3, fn: B.pickW(L, z => z[0])[1] };
};
// de quem se perdeu ou se separou antes: para o par novo que concorda com você em tudo
const anterior = (G, p) => {
  const s = rd(G); if (!s) return null;
  const L = Object.keys(s.c).filter(id => id !== p.id && s.c[id].b && (s.c[id].s || (B.npc(id) && !B.npc(id).alive))).map(id => s.c[id]);
  return L.length ? L[L.length - 1] : null;
};

// ---------- quem ficou ----------
const viuvez = G => {
  const s = rd(G); if (!s) return null;
  const L = Object.keys(s.c).map(id => ({ p: B.npc(id), c: s.c[id] })).filter(z => z.p && !z.p.alive && ehPar(z.p) && !z.c.s && typeof z.p.deathYear === 'number');
  L.sort((a, b) => b.p.deathYear - a.p.deathYear);
  return L[0] || null;
};
const contaViuvez = G => {
  const z = viuvez(G); if (!z) return null;
  const { p, c } = z, d = G.year - p.deathYear, w = c.w || (c.w = {}), s = st(G); if (d < 1) return null;
  const com = !!B.partner();
  if (c.b && !w.f && d <= 3) return { ja: 1, u: d === 3, fn: () => { w.f = 1; w.y = G.year; return tx(BR[c.b[0]].falta, G, p, c); } };
  if (com) return null;
  if (w.y != null && G.year - w.y < 2) return null;
  const L = [];
  if (c.b && w.f && !w.g && d >= 3) L.push([2, () => { w.g = 1; return tx(BR[c.b[0]].f2, G, p, c); }]);
  const M = (c.m || []).filter(m => MN[m[0]] && !(w.m || []).includes(m[0]));
  if (M.length && (w.m || []).length < 4) L.push([3, () => { const m = B.pick(M); (w.m = w.m || []).push(m[0]); return tx(MN[m[0]].sd, G, p, c); }]);
  if (!L.length || !B.chance(0.7)) return null;
  const fn = B.pickW(L, x => x[0])[1];
  return { ja: w.y == null || G.year - w.y >= 4, fn: () => { w.y = G.year; return fn(); } };
};

const temCena = G => (G._queue || []).some(q => q && typeof q.ev === 'string' && q.ev.startsWith('kx_'));
B.on('year', G => { if (G && G.me && !G.dead) { try { sincroniza(G, 1); } catch (e) { console.error('casal separação', e); } } }, -900);
B.on('year', G => {
  if (!G || !G.me || G.dead) return;
  try {
    sincroniza(G);
    if (KX.ano) KX.ano(G);
    if (!livre(G) || G.me.age < 18 || luto(G) || temCena(G)) return;
    const a = atual(G);
    if (!rd(G)) return;
    const sp = KX.separado && KX.separado(G), x = sp || contaViuvez(G) || (a && contaCasal(G, a.p, a.c)) || (KX.soltos && KX.soltos(G));
    if (!x) return;
    // ano cheio: o casal espera o próximo, a não ser que perca a hora
    const bl = G.log[G.log.length - 1], peso = (bl && bl.age === G.me.age ? bl.items.length : 0) + ((G.yr && G.yr.npop) || 0);
    if (peso >= 5 && !sp && !x.u) return;
    const s = st(G), diz = () => { const t = x.fn(); if (t) { s.ly = G.year; return { t, c: x.cl || '' }; } return null; };
    if (!x.ja && B.cor) { B.cor({ k: 'vd_kx', p: 4, fn: diz }); return; }
    const r = diz(); if (!r) return;
    B.log(r.t, r.c);
    if (G.vd && typeof G.vd === 'object') G.vd.ly = G.year; // a rotina de vidaados.js cede a vez
  } catch (e) { console.error('kx ano', e); }
}, 91);

// ======================================================================
// O ÚLTIMO ANO: a briga se resolve
// ======================================================================
const ond0 = B.onNpcDeath;
B.onNpcDeath = function (p) {
  const r = ond0 ? ond0.apply(this, arguments) : undefined;
  try {
    const G = B.G, c = G && p && !G.dead && reg(G, p.id);
    if (c && ehPar(p) && !c.s && c.b && G.year - c.b[2] >= 4) {
      if (!c.b[6]) { c.b[6] = G.year; B.log(tx(BR[c.b[0]].fim, G, p, c), ''); }
    }
  } catch (e) { console.error('kx fim', e); }
  return r;
};

// ---------- e quando quem vai primeiro é você ----------
const PONTO = (G, m) => m[2] * 10 + (G.year - m[1]) / 10;
KX.velorio = p => {
  const G = B.G, c = G && p && reg(G, p.id); if (!c || c.s || (p.bond ?? 50) < 40 || !(c.m || []).length) return '';
  const m = c.m.filter(z => MN[z[0]]).sort((a, b) => PONTO(G, b) - PONTO(G, a))[0];
  return m && G.year - m[1] >= 2 ? tx(MN[m[0]].vl, G, p, c) : '';
};
const morte = G => {
  const s = rd(G); if (!s) return '';
  const id = Object.keys(s.c).filter(k => s.c[k].b && !s.c[k].s).sort((a, b) => (s.c[b].t || G.year - s.c[b].y) - (s.c[a].t || G.year - s.c[a].y)).sort((a, b) => ((B.npc(b) || {}).alive ? 1 : 0) - ((B.npc(a) || {}).alive ? 1 : 0))[0];
  const p = id && B.npc(id); if (!p || !ehPar(p)) return '';
  const c = s.c[id], X = BR[c.b[0]], ate = p.alive ? G.year : p.deathYear || G.year, n = Math.max(1, ate - c.b[2]);
  let t = '', q = '';
  if (p.alive) { if (n < 3) return ''; t = tx(X.eu, G, p, c); q = `${cap(B.anos(n))} de briga, sem vencedor`; }
  else {
    const k = B.kids().filter(z => z.age >= 14)[0]; if (n < 5 || !k) return '';
    t = tx(`Quando foram esvaziar a casa, sobrou ${X.ob}. ${['Ninguém quis levar e ninguém deixou jogar fora. Está na casa de %K, atrapalhando.', '%K levou para casa e pôs num lugar onde não serve para nada. Já teve que explicar para três visitas.', 'Puseram na calçada às nove. Às dez, %K foi buscar.'][n % 3]}`, G, p, c, { k }); q = `${cap(B.anos(n))} de briga com ${B.first(p)}`;
  }
  return `<div class="kx-m"><h4>${X.ic} ${esc(cap(X.n))}</h4><small>${esc(q)}</small><p>${esc(t)}</p></div>`;
};
B.DEATH.push({ id: 'kx', order: 27, html: G => { try { return morte(G); } catch (e) { console.error('kx morte', e); return ''; } } });
B.css && B.css('.kx-m{background:rgba(255,255,255,.07);border-radius:16px;padding:12px 14px;margin:0 0 12px;text-align:left}.kx-m h4{margin:0;font:600 16px var(--f-t);color:var(--sun)}.kx-m small{display:block;opacity:.8;font-weight:700;font-size:12.5px;margin:2px 0 6px}.kx-m p{margin:0;line-height:1.45}');

// ---------- herdeiro: leva a mania dos pais para a casa dele ----------
B.on('newLife', (G, legado, old) => {
  try {
    if (!legado || !old || !old.kx || !old.kx.c) return;
    const kid = (old.npcs || []).find(n => n.rel === 'filho' && n.first === G.me.first && n.g === G.me.g && n.age === G.me.age) || {};
    const ids = Object.keys(old.kx.c), id = ids.find(k => k === kid.otherParent) || ids.find(k => old.kx.c[k].b); if (!id) { delete G.kx; return; }
    const c = old.kx.c[id], p = (old.npcs || []).find(q => q.id === id) || {}, m = (c.m || []).filter(z => MN[z[0]]).sort((a, b) => b[2] - a[2])[0];
    G.kx = { c: {}, u: [], pais: { a: old.me.first, b: p.first || '', br: c.b ? c.b[0] : '', m: m ? m[0] : '', s: c.s ? c.s.g || 1 : 0 } };
    if (m) G.kx.u.push(m[0]);
  } catch (e) { console.error('kx herança', e); }
}, 71);

// ======================================================================
// "O JEITO DE VOCÊS": uma linha dentro de Nossa história
// ======================================================================
const volta = (p, c) => {
  const G = B.G; if (!B.limit('kx_re' + p.id, 1)) return { t: 'Vocês já discutiram isso este ano. O assunto precisa descansar.', icon: BR[c.b[0]].ic };
  B.bond(p, 3); B.stat('hap', 2);
  return { t: tx(B.freshPick('kx_re', KX.RE), G, p, c), icon: BR[c.b[0]].ic };
};
const view = id => {
  const G = B.G, p = B.npc(id), c = reg(G, id); if (!p || !c) return { title: 'O jeito de vocês', items: [{ empty: 'Essa história ficou para trás.' }] };
  const items = [], vivo = p.alive;
  if (c.b) {
    const X = BR[c.b[0]], a = X.ig[c.b[1]], b = X.ig[1 - c.b[1]];
    items.push({ h: 'A briga eterna' }, { icon: X.ic, t: cap(X.n), s: vivo ? `Você ${a}. ${B.first(p)} ${b}. Desde ${c.b[2]}.` : `Foi de ${c.b[2]} a ${p.deathYear}. ${tx(X.fim, G, p, c)}` });
    if (vivo && ehPar(p) && livre(G)) items.push({ icon: '🗯️', t: 'Voltar ao assunto', s: B.used('kx_re' + p.id) ? 'Este ano já deu' : 'Vocês têm material novo', fn: () => UI().act(() => volta(p, c)) });
  }
  const M = (c.m || []).filter(m => MN[m[0]]);
  if (M.length) items.push({ h: 'Só nesta casa' }, ...M.map(m => ({ icon: MN[m[0]].ic, t: MN[m[0]].n, s: `Desde ${m[1]}` })));
  const E = Object.keys(c.e || {}).filter(k => KX.RET[k] && KX.RET[k].h);
  if (E.length) items.push({ h: 'O que vocês atravessaram' }, ...E.map(k => ({ icon: KX.RET[k].ic || '🌦️', t: KX.RET[k].h, s: `${c.e[k][0]}${KX.RET[k].s && KX.RET[k].s[c.e[k][1]] ? ' · ' + tx(KX.RET[k].s[c.e[k][1]], G, p, c) : ''}` })));
  if (!items.length) items.push({ note: 'Vocês ainda estão descobrindo por que vão brigar.' });
  return { title: 'O jeito de vocês', items };
};
KX.view = view;
// chamado por viewHist, em vidaados.js
KX.item = (G, p) => {
  const c = reg(G, p.id) || (p.alive && ehPar(p) && mora(G, p) ? casal(G, p) : null); if (!c || (!c.b && !(c.m || []).length)) return null;
  const n = (c.m || []).length, m = n ? (n === 1 ? 'uma mania' : n + ' manias') : '';
  return { icon: c.b ? BR[c.b[0]].ic : '🏠', t: 'O jeito de vocês', s: cap([c.b ? BR[c.b[0]].n : '', m].filter(Boolean).join(' e ')), go: true, fn: () => UI().push(() => view(p.id)) };
};

// conquistas
const AC = B.sys.ach, conq = d => { if (AC && Array.isArray(AC.ALL) && !AC.ALL.some(a => a.id === d.id)) AC.ALL.push(Object.assign({ death: false }, d)); };
const maior = G => { const s = rd(G); return s ? Object.keys(s.c).reduce((m, id) => { const c = s.c[id], p = B.npc(id); return c.b && p && p.alive && !c.s ? Math.max(m, G.year - c.b[2]) : m; }, 0) : 0; };
conq({ id: 'kx_empate', icon: '🪟', n: 'Empate técnico', d: 'Passe 30 anos na mesma briga, com a mesma pessoa', chk: G => maior(G) >= 30 });
})();
