/* BoboLife — esportes: atleta de 12 modalidades (e do paradesporto), do bairro às Olimpíadas, e o que vem depois. Prefixo ob_, estado G.ob.
   Carregar depois de special.js, holidays.js, mini3.js, diario.js, esportes_lances.js e esportes_cenas.js; antes de music.js.
   G.ob = { v, c: carreira em curso, jg: [jogos disputados], rv: rival, dc: categoria do paradesporto, pos: vida depois, fr: [jogo, lugar] do quadro,
            hr: quadro herdado, vl/vc/vv: cenas já vistas, tt: títulos, ex: última modalidade }
   Quem nunca abre a tela não tem G.ob: nenhum evento, nenhuma linha. Quem começou e só aperta +1 ganha no máximo uma linha por ano.          */
'use strict';
(function () {
const B = window.B;
const SP = B.sys.special, D = B.obD;
const OB = B.sys.esportes = {};
const UI = () => B.ui;
const R = (a, b) => B.rand(a, b), CH = p => B.chance(p), PK = a => B.pick(a), FP = (k, a) => B.freshPick('ob_' + k, a);
const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
const esc = s => B.esc(s);
const cap1 = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
const g = (m, f) => B.g(m, f);
const pl = (n, s, p) => `${n} ${n === 1 ? s : p}`;
const EV = id => B.EVENTS.find(e => e.id === id);
const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) * 1.41;   // ~N(0, 0,7)
const NUMX = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove', 'vinte'];
const ORDN = ['', 'primeiro', 'segundo', 'terceiro', 'quarto', 'quinto', 'sexto', 'sétimo', 'oitavo', 'nono', 'décimo'];
const ord = n => ORDN[n] || n + 'º';

// =====================================================================
// ESTADO
// =====================================================================
const st = (G = B.G) => {
  const S = G && G.ob; if (!S || typeof S !== 'object') return null;
  for (const k of ['jg', 'vl', 'vc', 'vv']) if (!Array.isArray(S[k])) S[k] = [];
  if (S.c && !D.ESP[S.c.m]) S.c = null;
  return S;
};
const cria = G => (st(G) || (G.ob = { v: 1, jg: [], vl: [], vc: [], vv: [] }));
const E = c => D.ESP[c.m];
const nomeEsp = c => { const e = E(c), k = c.pc && e.cn && e.cn[c.pc]; return k || (c.pv && e.pv ? `${e.n} · ${e.pv[c.pv][0]}` : e.n); };
const patria = G => (G.flags && G.flags.tr_born) || G.country || 'BR';
const faltam = G => (4 - G.year % 4) % 4;
const sede = y => { const i = Math.floor(y / 4); return D.SEDES[((i * 7 + 3) % D.SEDES.length + D.SEDES.length) % D.SEDES.length]; };
const deSede = L => (D.SEDEN[L] || 'de') + ' ' + L;
const parado = G => !!G.prison || B.away();
const gravida = G => { try { const p = B.sys.gravidez && B.sys.gravidez.preg(G); return !!(p && p.g === 'eu'); } catch (e) { return false; } };
const master = (c, a) => !!c.ms || a > E(c).fim;
const temMini = () => { try { return !!(B.m3 && B.m3.play && !B.m3.off()); } catch (e) { return false; } };

// quem fica acordado em casa
const casa = G => {
  const L = [['avo'], ['mae'], ['pai']], vivos = k => B.npcs(k).filter(p => !p.away);
  for (const k of L) { const v = vivos(k), p = k[0] === 'avo' ? v.sort((a, b) => (b.g === 'f') - (a.g === 'f') || (b.bond || 0) - (a.bond || 0))[0] : v[0]; if (p) return { p, n: k[0] === 'avo' ? (p.g === 'f' ? 'sua avó' : 'seu avô') : k[0] === 'mae' ? 'sua mãe' : 'seu pai', f: p.g === 'f' }; }
  const pt = B.partner(); if (pt) return { p: pt, n: B.first(pt), f: pt.g === 'f', nu: 1 };
  const x = B.npcs(['irmao', 'filho', 'tio', 'amigo']).filter(p => p.age >= 12)[0]; if (x) return { p: x, n: B.first(x), f: x.g === 'f', nu: 1 };
  return { p: null, n: 'sua vizinha', f: true };
};
const forma = (n, f, nu) => nu ? { o: n, d: 'de ' + n, a: 'para ' + n } : { o: (f ? 'a ' : 'o ') + n, d: (f ? 'da ' : 'do ') + n, a: (f ? 'à ' : 'ao ') + n };
const possd = n => /^sua /.test(n) ? 'da ' + n : /^seu /.test(n) ? 'do ' + n : 'de ' + n;
const PSEM = { BR: 1, PT: 1, AO: 1, BO: 1 };
const novoProf = G => {
  const f = CH(0.5), k = G.country || 'BR';
  // quem já deu treino (ou já morreu) não volta com o mesmo nome
  const S = st(G) || {}, us = (S.pn || []).concat(S.c && S.c.pf ? S.c.pf.n : [], (S.c && S.c.pf0) || []), T = D.PROF[f ? 'f' : 'm'], L = T.filter(x => !us.includes(x));
  const n = PSEM[k] ? PK(L.length ? L : T) : B.firstName(f ? 'f' : 'm', k); if (S.v) S.pn = us.concat(n).filter((x, i, a) => a.indexOf(x) === i).slice(-8);
  return { n, g: f ? 'f' : 'm', b: 50, i: R(44, 62), j: R(0, D.JEITO.length - 1), h: R(0, D.HIST.length - 1) };
};
const vaga = (L, id, n) => { L.push(id); while (L.length > n) L.shift(); };

// =====================================================================
// TEXTO
// =====================================================================
const monta = (s, X) => String(s)
  .replace(/<([^<>|]*)\|([^<>|]*)>/g, (m, a, b) => X.fe ? b : a)
  .replace(/\{(\w+):([^{}|]*)\|([^{}|]*)\}/g, (m, k, a, b) => X.gf[k] ? b : a)
  .replace(/\{(\w+)\}/g, (m, k, off, str) => {
    let v = X.v[k]; if (v == null) return '';
    if (/^(C|oR|S|q|q2|adv|X|EQ)$/.test(k) && (off === 0 || /(^|[^.])[.!?]"?\s"?$|^"$/.test(str.slice(Math.max(0, off - 4), off)))) v = cap1(v);
    return v;
  });
const EQC = { atle: { cad: 'a luva' }, basq: { cad: 'a cinta', pro: 'a cinta' }, skate: { cad: 'o capacete' } };
const icE = c => c.m === 'atle' && c.pc === 'cad' ? '🦽' : E(c).ic;
const eqp = c => (EQC[c.m] || {})[c.pc] || E(c).eq;
const paraL = L => (/^d[ao]$/.test(D.SEDEN[L] || '') ? D.SEDEN[L][1] + ' ' : '') + L, emL = L => (/^d[ao]$/.test(D.SEDEN[L] || '') ? 'n' + D.SEDEN[L][1] + ' ' : 'em ') + L;
const ctx = (G, o = {}) => {
  const S = st(G) || {}, c = o.c || S.c || S.ex || { m: 'judo' }, e = E(c), P = c.pf || { n: 'Seu Nilo', g: 'm' }, h = casa(G), A = c.du || { n: 'Bia', g: 'f' }, rv = S.rv, ad = o.ad, al = S.pos && S.pos.al;
  const F = P.g === 'f', rf = rv && forma(rv.n, rv.g === 'f'), af = ad ? (ad.nu ? forma(ad.n, ad.f, 1) : forma(ad.n, ad.f)) : forma(G.me.g === 'f' ? 'adversária' : 'adversário', G.me.g === 'f');
  const pt = o.x || B.partner(), L = o.L || sede(G.year + faltam(G));
  return {
    G, c, S, fe: G.me.g === 'f',
    gf: { P: F, C: h.f, A: A.g === 'f', v: ad ? ad.f : G.me.g === 'f', R: !!(rv && rv.g === 'f'), FF: !!(rv && rv.g === 'f' && G.me.g === 'f'), J: !!(al && al.g === 'f'), PP: F && G.me.g === 'f', JJ: !!(al && al.g === 'f' && G.me.g === 'f'), X: !!(pt && pt.g === 'f'), cad: c.pc === 'cad', pro: c.pc === 'pro', bra: c.pc === 'bra', vis: c.pc === 'vis', par: !!c.pc },
    v: Object.assign({
      N: G.me.first, P: P.n, dP: (F ? 'da ' : 'do ') + P.n, C: h.n, dC: possd(h.n), A: A.n, dA: (A.g === 'f' ? 'da ' : 'do ') + A.n, S: e.n.toLowerCase(), nS: e.e, dS: e.d, L, dL: deSede(L),
      PA: (B.COUNTRIES[patria(G)] || {}).name || '', dPA: D.DPA[patria(G)] || 'do seu país', EQ: eqp(c), EQC: cap1(eqp(c)), pL: paraL(L), eL: cap1(emL(L)),
      R: rv ? rv.n : '', oR: rf ? rf.o : '', dR: rf ? rf.d : '', aR: rf ? rf.a : '', pR: rv ? D.DPA[rv.c] || '' : '',
      adv: af.o, Adv: cap1(af.o), dadv: af.d, aadv: af.a, J: al ? al.n : '', JI: al ? al.a : '', X: pt ? B.first(pt) : '', a: G.me.age
    }, o.v || {})
  };
};
const TX = (G, s, o) => monta(s, o && o.v && o.gf ? o : ctx(G, o));

// =====================================================================
// CARTÃO: situação, três escolhas, resultado no mesmo cartão (funciona com minijogo no meio)
// =====================================================================
const cartao = async (def, ops) => {
  let done = null;
  const roda = async k => { if (done) return done; await null; const r = await ops[k].fx(); done = r || { t: '' }; return done; };
  const i = await UI().modal(Object.assign({ plain: true }, def, {
    choices: ops.map((o, k) => ({ t: o.t, sub: o.sub, cls: o.cls || 'soft', fx: () => (o.as ? roda(k) : (() => { const r = o.fx(); done = r || { t: '' }; return Object.assign({ nolog: true }, done); })()) }))
  }));
  if (!done && ops[i]) await roda(i);
  return done;
};
const chips = L => { const l = (L || []).filter(x => x && x[1]); return l.length ? `<p class="ob-ch">${l.map(x => `<span class="${(typeof x[1] === 'string' ? !/^[−-]/.test(x[1]) : x[1] > 0) ? 'up' : 'dn'}">${esc(x[0])} ${typeof x[1] === 'string' ? esc(x[1]) : (x[1] > 0 ? '+' : '−') + Math.abs(x[1])}</span>`).join('')}</p>` : ''; };
const res = (t, o = {}) => ({ t, html: `<p class="ob-r">${esc(t)}</p>${o.ex || ''}${chips(o.ch)}`, c: o.c || '', nolog: true, icon: o.icon, title: o.title, ok: o.ok });
const seco = p => p >= 0.75 ? 'quase certo' : p >= 0.6 ? 'boa chance' : p >= 0.45 ? 'meio a meio' : p >= 0.3 ? 'arriscado' : 'loucura';

const paga = (G, v) => { v = Math.round(v); if (v > 0) SP.starEarn(v); else if (v < 0) B.money(v); return v; };
const ACAO = {
  vaq: (G, S) => { S.vaq = (S.vaq || 0) + 1; }, barra: (G, S, c) => { c.sp = 'barra'; }, bolsa: (G, S, c) => { c.bo = 1; },
  liga: (G) => { const h = casa(G); if (h.p) B.bond(h.p, 6); }, dop: (G, S, c) => { c.cy = G.year; },
  grande: (G, S, c) => { c.gr = 1; c.pv0 = { n: c.pf.n, g: c.pf.g }; c.pf = novoProf(G); c.pf.b = 45; }, fica: (G, S, c) => { c.gr = 0; c.fi = 1; }, grandeP: (G, S, c) => { c.gr = 2; },
  semente: (G, S) => { S.sem = 1; }, preta: (G, S, c) => { c.fx = 1; B.memory('Amarrou a faixa preta', '🥋'); },
  'par+': () => { const p = B.partner(); if (p) B.bond(p, 8); }, 'par-': () => { const p = B.partner(); if (p) B.bond(p, -5); },
  les: (G, S, c) => { c.ls = G.year; }, troca: (G, S, c) => { const f = G.me.g; c.du = { n: B.firstName(f, G.country), g: f, am: 40 }; }
};
const efe = (G, S, e) => {
  const c = S.c, ch = []; if (!e) return ch;
  if (c && e.sk) { const o = c.sk; c.sk = clamp(c.sk + (e.sk > 0 && c.sk > teto(c) ? e.sk * 0.3 : e.sk), 0, 99); if (Math.round(c.sk) !== Math.round(o)) ch.push(['🎯 técnica', Math.round(c.sk) - Math.round(o)]); }
  if (c && e.fo) { const o = c.fo; c.fo = clamp(c.fo + e.fo, -10, 10); if (c.fo !== o) ch.push(['⚡ forma', c.fo - o]); }
  if (c && e.pf && c.pf) { c.pf.b = clamp(c.pf.b + e.pf); ch.push([`📋 ${c.pf.n}`, e.pf]); }
  if (c && e.am && c.du) { c.du.am = clamp(c.du.am + e.am); ch.push([`🤝 ${c.du.n}`, e.am]); }
  if (e.al && S.pos && S.pos.al) { S.pos.al.p = clamp(S.pos.al.p + e.al); ch.push([`🌱 ${S.pos.al.n}`, e.al]); }
  if (e.rs && S.rv) S.rv.s = clamp(S.rv.s + e.rs, -6, 20);
  if (e.hap) { B.stat('hap', e.hap); ch.push(['🙂 felicidade', e.hap]); }
  if (e.hea) { B.stat('hea', e.hea); ch.push(['❤️ saúde', e.hea]); }
  if (e.int) B.stat('int', e.int);
  if (e.kar) B.stat('karma', e.kar);
  if (e.fama) B.fame(e.fama);
  if (e.din) { const v = B.price(e.din); paga(G, v); ch.push(['💰', (v > 0 ? '+' : '−') + B.fmt(Math.abs(v))]); }
  if (e.fn && ACAO[e.fn]) ACAO[e.fn](G, S, c || {});
  return ch;
};
const custa = (G, e) => (e && e.din < 0 ? B.price(-e.din) : 0);
const cenaGente = async (G, S, sc, X, kick) => {
  let L = sc.o.filter(o => custa(G, o[3]) <= Math.max(0, G.money || 0) && (!custa(G, o[3]) || G.me.age >= 16)); if (L.length < 2) L = sc.o;
  return cartao({ icon: sc.i, title: TX(G, sc.t, X), html: `${kick ? `<p class="ob-k">${esc(kick)}</p>` : ''}<p>${esc(TX(G, sc.x, X))}</p>` }, L.map(o => ({
    t: TX(G, o[0], X), sub: TX(G, o[1], X) + (o[2] < 1 ? ' · ' + seco(o[2]) : ''),
    fx: () => { const ok = o[2] >= 1 || !o[6] || CH(o[2]), e = ok ? o[3] : o[5] || {}, ch = efe(G, S, e); return res(TX(G, ok ? o[4] : o[6], X), { ch, c: ok ? 'good' : 'bad' }); }
  })));
};
const tira = (pool, seen, n) => { const f = pool.filter(x => !seen.includes(x.id)), P = f.length ? f : pool.slice().sort((a, b) => seen.lastIndexOf(a.id) - seen.lastIndexOf(b.id)).slice(0, 3), s = PK(P); if (s) vaga(seen, s.id, n); return s; };

// =====================================================================
// LANCES
// =====================================================================
const vale = (q, G, c, f) => {
  if (!q) return true; const t = q.split(' '), pc = c.pc || '';
  const cls = t.filter(x => ['cad', 'vis', 'pro', 'bra', 'par'].includes(x)); if (cls.length && !cls.some(x => x === 'par' ? pc : x === pc)) return false;
  return t.every(x => x === 's' ? !pc : x[0] === '-' && ['cad', 'vis', 'pro', 'bra'].includes(x.slice(1)) ? pc !== x.slice(1) : x === 'f' ? G.me.g === 'f' : x === 'm' ? G.me.g === 'm' : x === 'e' ? f === 0 : x === 'fim' ? f === 2 : x === 'jov' ? G.me.age <= 19 : x === 'vet' ? G.me.age >= 34 : /^p/.test(x) && !['par', 'pro'].includes(x) ? c.pv === x : x === '-pdis' ? c.pv !== 'pdis' : true);
};
const lances = (c, G, f, o = {}) => D.LANCES.filter(l => l.m === c.m && vale(l.q, G, c, f) && !(o.sem || []).includes(l.id) && !(o.riv && / ?\bnv\b/.test(l.q)));
const NEED = [18, 40, 58, 74];
const chance = (c, risco, need, ex = 0) => clamp([0, 0.72, 0.55, 0.37][risco] + (c.sk - need) / 140 + c.fo / 90 + ex, 0.07, 0.93);
// a memória com a cara da modalidade, e não a de invasão de computador
const SIM = {
  gin: { icons: ['🤸', '🙆', '💃', '🦵', '✋', '🦶', '🌀', '⬆️', '🎯'], win: 'A série inteira voltou, na ordem.', ic: ['🤸', '😶'] },
  xadrez: { icons: ['♟️', '♞', '♝', '♜', '♛', '♚', '⏱️', '⬛', '⬜'], win: 'Todos os lances, na ordem. O tabuleiro ficou claro.', ic: ['♟️', '🤔'] }
};
const MINI = { t: ['timing', { speed: 1.15 }], s: ['simon', { rounds: 5 }], r: ['rhythm', {}], L: ['ob_largada', {}] };
// joga um lance: devolve { ok, r: risco } depois de mostrar o resultado (com o fecho da fase, quando houver)
const jogaLance = async (G, S, c, f, o) => {
  const sc = o.sc || tira(lances(c, G, f, o), S.vl, 9), X = ctx(G, { c, ad: o.ad, L: o.L }); if (!sc) { const s = { ok: CH(0.5), r: 1, id: '' }; if (o.apos) o.apos(s); return s; }
  let out = null;
  const nv = /\bnv\b/.test(sc.q || '');
  if (nv && o.novo) { const a = o.novo(); X.v.adv = forma(a.n, a.f).o; X.v.Adv = cap1(X.v.adv); X.v.dadv = forma(a.n, a.f).d; X.v.aadv = forma(a.n, a.f).a; X.gf.v = a.f; }
  await cartao({ icon: icE(c), title: TX(G, sc.t, X), html: `<div class="ob-hd"><span>${esc(o.fase)}</span><span>${esc(o.lado || '')}</span></div>${o.kick ? `<p class="ob-k">${esc(o.kick)}</p>` : ''}<p>${esc(TX(G, sc.x, X))}</p>` }, sc.o.map(z => {
    const p = chance(c, z[1], o.need, o.ex), M = z[4] && temMini() ? z[4] : null;
    return {
      t: TX(G, z[0], X), sub: seco(p) + (M ? ' · na sua mão' : ''), as: !!M,
      fx: () => {
        const fim = ok => { out = { ok, r: z[1], id: sc.id }; const a = o.apos ? o.apos(out) : null; return res(TX(G, ok ? z[2] : z[3], X), { c: ok ? 'good' : 'bad', ex: a ? a.html : '', title: a && a.title, ch: a && a.ch }); };
        if (!M) return fim(CH(p));
        const mk = MINI[M[0]] || MINI.t;
        return B.m3.play(mk[0], Object.assign({ title: M[1], sub: M[2] }, mk[1], M[0] === 's' ? SIM[c.m] : null)).then(r => { const q = r && r.q != null ? r.q : 1; return fim(q === 2 ? CH(clamp(p + 0.34, 0.9, 1)) : q === 1 ? CH(p) : CH(p * 0.35)); });
      }
    };
  }));
  return out || { ok: false, r: 1 };
};
const PT = [0, 1, 1.75, 2.7], PN = [0, -0.9, -1, -1.2];
const pontos = r => r.ok ? PT[r.r] : PN[r.r];

// adversário da vez (com artigo certo)
const catG = (G, c) => c.m === 'xadrez' ? CH(0.5) : G.me.g === 'f';
const advJogos = (G, c) => { const f = catG(G, c), L = Object.keys(D.GENT).filter(k => k !== patria(G) && k !== 'BO'); return { n: D.GENT[PK(L)].split('|')[f ? 1 : 0], f }; };
const advAno = (G, c) => { const f = catG(G, c); if (c.lv >= 3) return advJogos(G, c); if (c.lv >= 1 && patria(G) === 'BR' && !c.ms) return { n: PK(D.UF).split('|')[f ? 1 : 0], f }; return { n: B.firstName(f ? 'f' : 'm', G.country), f }; };
const advNovo = (G, c) => () => { const f = catG(G, c); return { n: B.firstName(f ? 'f' : 'm', G.country), f }; };

// o placar com o jeito de cada modalidade
const dec = (v, n = 2) => v.toFixed(n).replace('.', ',');
const placar = (c, f, ok) => {
  const rd = () => Math.random(), fa = c.pc ? 1.09 : 1, fe = c.fe, v = c.pv;
  switch (c.m) {
    case 'judo': return ok ? PK(['por ippon', 'por waza-ari', 'no tempo extra', 'por imobilização']) : PK(['por ippon', 'por waza-ari', 'no tempo extra', 'por punição']);
    case 'boxe': return ok ? PK(['5 a 0', '4 a 1', '3 a 2', 'nocaute no 2º assalto']) : PK(['1 a 4', '2 a 3', '2 a 3']);
    case 'mesa': return ok ? PK(['4 sets a 1', '4 sets a 2', '4 sets a 3']) : PK(['1 set a 4', '2 sets a 4', '3 sets a 4']);
    case 'xadrez': return ok ? PK(['1 a 0, 34 lances', '1 a 0, 61 lances', '1 a 0, seis horas']) : PK(['0 a 1, 47 lances', 'meio a meio, 88 lances', '0 a 1, no relógio']);
    case 'volei': return ok ? PK(['3 sets a 0', '3 sets a 1', '3 sets a 2']) : PK(['0 set a 3', '1 set a 3', '2 sets a 3']);
    case 'praia': return ok ? PK(['2 sets a 0', '2 a 1, com 15 a 13', '2 a 1, com 17 a 15']) : PK(['0 set a 2', '1 a 2, com 13 a 15', '1 a 2, com 15 a 17']);
    case 'basq': { const a = R(68, 92), b = R(1, 9); return ok ? `${a} a ${a - b}` : `${a - b} a ${a}`; }
    case 'nata': { if (v === 'pabe') { const m = (fe ? 118 : 109) * fa + rd() * 1.6 + (ok ? 0 : 1.2); return `${Math.floor(m / 60)}h${String(Math.floor(m % 60)).padStart(2, '0')}min`; } const t = (fe ? 114.6 : 105) * fa + rd() * 1 + (ok ? 0 : 0.9) - f * 0.3; return `1min${String(Math.floor(t - 60)).padStart(2, '0')}s${String(Math.floor(t % 1 * 100)).padStart(2, '0')}`; }
    case 'atle': { if (v === 'pmar') { const m = (fe ? 145 : 129) * (c.pc === 'cad' ? 0.72 : fa) + rd() * 1.8 + (ok ? 0 : 1.6); return `${Math.floor(m / 60)}h${String(Math.floor(m % 60)).padStart(2, '0')}min`; } if (v === 'pdis') return dec((fe ? 6.88 : 8.18) / fa + rd() * 0.12 - (ok ? 0 : 0.14)) + ' m'; const t = (fe ? 10.98 : 10.02) * (c.pc === 'cad' ? 1.38 : fa) + rd() * 0.07 + (ok ? 0 : 0.09) - f * 0.02; return `${Math.floor(t)}s${String(Math.floor(t % 1 * 100)).padStart(2, '0')}`; }
    case 'gin': return 'nota ' + dec(13.9 + rd() * 0.7 + (ok ? 0.3 : -0.8), 3);
    case 'skate': return 'nota ' + dec(82 + rd() * 6 + (ok ? 6 : -12));
    case 'surfe': return 'soma ' + dec(12.4 + rd() * 2 + (ok ? 1.9 : -2.4));
  }
  return '';
};
const linha = (a, b, ok) => `<div class="ob-pl ${ok ? 'V' : 'D'}"><span>${esc(a)}</span><b>${esc(b)}</b></div>`;

// =====================================================================
// OS JOGOS
// =====================================================================
const LIG = {
  passaF: ['Mesmo assim, deu.', 'O resto você consertou no braço.', 'Passou raspando. Raspando também passa.', 'Foi só um susto, e ainda sobrou jogo.'],
  caiO: ['Foi bonito, e faltou um pedaço.', 'O lance entrou. O resto da história, não.', 'Deu certo ali. Só ali.'],
  caiF: ['E foi isso.', 'Dali em diante foi ladeira.', 'Não teve conserto.']
};
const BASE = c => (c.sk - 84 + AJ(c)) / 8.5 + c.fo / 9;
// f = 0, 1, 2 · decide a passagem de fase; o final sai de um sorteio que pesa técnica, forma e os três lances
const corte = (c, s, f) => { const p = clamp((E(c).tp === 'luta' ? [0.52, 0.29] : [0.76, 0.54])[f] + s * 0.12, 0.04, 0.95); return CH(p); };
const medalha = (c, s, ok, tipo) => {   // tipo: 'F' final de dois · 'B' disputa do bronze · 'G' final com muita gente
  if (tipo === 'F') return CH(clamp((ok ? 0.38 : 0.08) + s * 0.055, 0.03, 0.72)) ? 1 : 2;
  if (tipo === 'B') return CH(clamp((ok ? 0.58 : 0.2) + s * 0.05, 0.08, 0.85)) ? 3 : 4;
  const x = s + gauss() * 1.7 + (ok ? 0.5 : -1);
  return x > 6 ? 1 : x > 4.6 ? 2 : x > 3.3 ? 3 : x > 2 ? 4 : clamp(Math.round(8 - (x + 2) * 0.7), 5, 8);
};
const vizinhos = (G, S, c, r, rr) => {   // quem está nos outros degraus: [nome, país, gênero, rosto]
  const L = [], us = [], f0 = catG(G, c); const n = r <= 3 ? 2 : r === 4 ? 3 : 0, ks = B.shuffle(Object.keys(D.GENT).filter(k => k !== patria(G) && k !== 'BO'));
  for (let i = 0; i < n; i++) { const f = c.m === 'xadrez' ? CH(0.5) : f0, k = ks[i]; let nm = B.firstName(f ? 'f' : 'm', k); if (us.includes(nm)) nm = B.firstName(f ? 'f' : 'm', k); us.push(nm); L.push([nm, k, f ? 'f' : 'm', avDe(k)]); }
  const rv = S.rv; if (rv && rv.d && rr && rr <= 3 && rr !== r) { const lug = [1, 2, 3].filter(x => x !== r), i = lug.indexOf(rr); if (L[i]) L[i] = [rv.n, rv.c, rv.g, rv.av, 1]; }
  return L;
};
// rosto de quem vem de fora: tom de pele e cabelo que combinam com o país, sem virar carimbo
const TOM = { JP: [0, 2], KR: [0, 2], DE: [0, 3], IT: [0, 3], ES: [0, 3], AR: [0, 3], PT: [0, 4], MX: [2, 4], AO: [5, 6] };
const avDe = k => { const t = TOM[k], o = {}; if (t && (/^(JP|KR|AO)$/.test(k) || CH(0.8))) o.skin = R(t[0], t[1]); if (k === 'JP' || k === 'KR') { o.hair = R(0, 1); o.tx = 0; } return limpaAv(B.avGen(o)); };
const limpaAv = a => { const o = {}; for (const k in a) if (a[k] !== false && a[k] != null && typeof a[k] !== 'object') o[k] = a[k]; return o; };
const rivalNovo = (G, S, c) => {
  const o = G.me.orient, mg = G.me.g, op = mg === 'm' ? 'f' : 'm';
  const d = c.m === 'xadrez' ? 1 : o === 'g' ? 1 : CH(o === 'b' ? 0.6 : 0.5) ? 1 : 0;
  const gg = d ? (c.m === 'xadrez' && o !== 'g' && CH(0.6) ? op : mg) : op, lg = k => (B.COUNTRIES[k] || {}).lang, k = PK(Object.keys(D.GENT).filter(x => x !== patria(G) && x !== 'BO' && x !== G.country && lg(x) !== lg(patria(G))));
  S.rv = { n: B.firstName(gg, k), l: B.lastName(k), g: gg, c: k, av: avDe(k), s: 0, d, v: 0, w: [0, 0], i: clamp(G.me.age + R(-3, 3), 15, 60) - G.year };
  return S.rv;
};
const cenaRival = async (G, S, c) => {
  let rv = S.rv; const novo = !rv; if (!rv) rv = rivalNovo(G, S, c); rv.v++;
  const X = ctx(G, { c }), cl = rv.s < 0 ? 'f' : rv.s >= 6 ? 'q' : 'm';
  const t = novo ? FP('ri' + rv.d, D.RIV.intro[rv.d ? 'd' : 'a']) : FP('rv' + cl, D.RIV.volta[cl]);
  const ops = novo ? D.RIV.o0 : D.RIV.o1;
  return cartao({ html: `<div class="ob-rv">${rosto(rv, G)}<div><b>${esc(rv.n)} ${esc(rv.l)}</b><small>${esc(cap1(D.GENT[rv.c].split('|')[rv.g === 'f' ? 1 : 0]))}${novo ? '' : ` · ${rv.d ? `placar ${rv.w[0]} a ${rv.w[1]}` : 'a aposta continua'}`}</small></div></div><p>${esc(TX(G, t, X))}</p>` }, ops.map((o, i) => ({
    t: TX(G, o[0], X), sub: TX(G, o[1], X), fx: () => { const ch = efe(G, S, o[2]); return res(TX(G, FP('ro' + (novo ? 0 : 1) + i, o[3]), X), { ch, c: 'good' }); }
  })));
};
const VILAX = { volta: (S) => S.jg.length > 0 };
// a edição inteira, jogada
const jogaJogos = async G => {
  const S = st(G), c = S && S.c; if (!c || c.qu !== G.year || S.jg.some(j => j.y === G.year)) return null;
  if (gravida(G)) { c.qu = 0; return { t: TX(G, D.AUTO.gravida, { L: sede(G.year) }), icon: '🤰', c: '' }; }
  c.fe = G.me.g === 'f';
  const L = sede(G.year), e = E(c), eq = !!e.eqp;
  c.jy = G.year;   // começou: quem recarrega no meio volta para a vila
  // vila
  const vs = D.VILA.filter(v => !VILAX[v.id] || VILAX[v.id](S)), vi = S.jg.length && !S.vv.includes('volta') ? vs.find(v => v.id === 'volta') : tira(vs, S.vv, 8); if (vi && vi.id === 'volta') vaga(S.vv, 'volta', 8);
  const rv0 = await cenaGente(G, S, vi, ctx(G, { c }), `Vila dos atletas · ${L}`);
  if (vi.id === 'broche' && rv0 && /lagosta no peito/.test(rv0.t)) S.lag = 1;
  await cenaRival(G, S, c);
  // prova
  const rv = S.rv, enc = rv.d && CH(0.65) ? (CH(0.6) ? 2 : 1) : -1, usados = [], need = [66, 74, 81];
  let s = BASE(c), r = 0, tipo = e.tp === 'luta' ? 'F' : 'G', rr = 0, fecho = null, seg = [];
  for (let f = 0; f < 3 && !r; f++) {
    const riv = enc === f && !(tipo === 'B'), ad = riv ? { n: rv.n, f: rv.g === 'f' } : advJogos(G, c), bz = f === 2 && tipo === 'B';
    const fase = bz ? 'Disputa do bronze' : e.fs[f];
    const o = await jogaLance(G, S, c, f, {
      sem: usados, riv, ad, novo: advNovo(G, c), need: need[f], L, fase: `${fase} · ${L}`, lado: riv ? 'contra ' + rv.n : e.eqp === 2 ? 'com ' + c.du.n : '', kick: f === 2 ? (bz ? 'Perder a semifinal e ter que voltar para jogar mais uma. O bronze é isso.' : 'Todo mundo que você conhece está olhando para a mesma tela.') : '',
      apos: x => {
        s += pontos(x);
        if (f < 2) {
          if (e.tp === 'mono') { seg.push(x.ok); return { html: linha(e.fs[f], placar(c, f, x.ok), x.ok) }; }
          const pas = corte(c, s, f), vence = pas;
          let txt = pas ? (x.ok ? '' : PK(LIG.passaF)) : (x.ok ? PK(LIG.caiO) : PK(LIG.caiF));
          const rot = e.tp === 'luta' ? (vence ? 'Venceu' : 'Perdeu') : pas ? 'Classificad' + B.o() : 'Fora';
          if (!pas) { if (f === 1 && e.tp === 'luta') { tipo = 'B'; txt += ' Agora é o bronze ou nada.'; } else r = f === 0 ? (e.tp === 'luta' ? R(9, 16) : R(17, 30)) : R(9, 14); if (riv) rr = Math.max(1, r ? r - R(1, 7) : R(1, 2)); }
          else if (riv) rr = f === 1 ? R(3, 5) : R(9, 12);
          return { html: `${linha(rot, placar(c, f, pas), pas)}${txt ? `<p class="ob-m">${esc(txt)}</p>` : ''}` };
        }
        if (e.tp === 'mono') { seg.push(x.ok); r = medalha(c, s + 0.4, x.ok, 'G'); if (seg.filter(Boolean).length === 0) r = R(18, 40); }
        else r = medalha(c, s, x.ok, tipo);
        if (riv) rr = tipo === 'F' ? 3 - r : r > 1 && CH(0.5) ? Math.max(1, r - 1) : r + 1;
        return { html: linha(tipo === 'F' ? (r === 1 ? 'Venceu a final' : 'Perdeu a final') : tipo === 'B' ? (r === 3 ? 'Venceu' : 'Perdeu') : 'Resultado', tipo === 'G' ? (r <= 20 ? r + 'º lugar · ' : '') + placar(c, 2, r <= 3) : placar(c, 2, r === 1 || r === 3), r <= 3 && (r !== 2 || tipo === 'G')) };
      }
    });
    usados.push(o.id);
  }
  if (!rr) { do rr = R(1, 12); while (rr === r); }
  return fechaJogos(G, S, c, r, rr, false);
};
const MED = ['', 'ouro', 'prata', 'bronze'], MIC = ['', '🥇', '🥈', '🥉'];
const PREM = [0, 250000, 150000, 100000];
const registra = (G, S, c, r, rr, L) => {
  const rv = S.rv, e = E(c), nb = vizinhos(G, S, c, r, rr), j = { y: G.year, m: c.m, r, a: G.me.age, L, n: nb };
  if (c.pv) j.v = c.pv; if (c.pc) j.p = c.pc; if (rv) { j.rr = rr; rv.w[r < rr ? 0 : 1]++; }
  S.jg.push(j); c.qu = 0; c.ju = G.year; c.cy = G.year;
  if (r <= 3) {
    const v = B.price(PREM[r] * (e.eqp === 1 ? 0.4 : e.eqp === 2 ? 0.7 : 1)); if (G.me.age >= 16) paga(G, v); j.d$ = 0; delete j.d$; c.bp = G.year + 4; c.md = r;
    B.fame([0, 22, 14, 10][r] * (S.jg.filter(x => x.r <= 3).length > 1 ? 0.6 : 1)); B.stat('hap', [0, 25, 14, 18][r]);
    B.memory(`${['', 'Ganhou o ouro', 'Ganhou a prata', 'Ganhou o bronze'][r]} ${e.e} nas Olimpíadas ${deSede(L)}`, MIC[r]);
    S.fr = [S.jg.length - 1, S.fr ? S.fr[1] : -1];
  } else { B.fame(r <= 8 ? 5 : 2); B.stat('hap', r === 4 ? -8 : r <= 8 ? 4 : -3); B.memory(r === 4 ? `Ficou em quarto lugar ${e.e} nas Olimpíadas ${deSede(L)}` : `Competiu ${e.e} nas Olimpíadas ${deSede(L)}`, r === 4 ? '🍃' : '🎽'); const m = S.fr && S.jg[S.fr[0]]; if (!m || (m.r > 4 && r < m.r)) S.fr = [S.jg.length - 1, S.fr ? S.fr[1] : -1]; }
  return j;
};
const fechaJogos = async (G, S, c, r, rr) => {
  const L = sede(G.year), j = registra(G, S, c, r, rr, L), X = ctx(G, { c, L, ad: S.rv && S.rv.d && rr < r ? { n: S.rv.n, f: S.rv.g === 'f' } : null }), i = S.jg.length - 1;
  let extra = '', tdiario = '';
  if (r <= 3) {
    const t = TX(G, FP('m' + r, r === 1 ? D.OURO : r === 2 ? D.PRATA : D.BRONZE), X), falt = r === 2 ? TX(G, D.FALTOU[c.m][1], X) : '';
    if (UI().confetti) UI().confetti(r === 1 ? 160 : 80);
    await cartao({ title: r === 1 ? 'Ouro' : r === 2 ? 'Prata' : 'Bronze', html: `<div class="ob-fg">${podio(G, j)}</div>${falt ? `<p class="ob-m">${esc(falt)}</p>` : ''}<p>${esc(t)}</p>${chips([['💰 prêmio', '+' + B.fmt(B.price(PREM[r] * (E(c).eqp === 1 ? 0.4 : E(c).eqp === 2 ? 0.7 : 1)))]])}` }, [
      { t: 'Procurar a câmera e falar com casa', sub: 'é madrugada lá', fx: () => { ACAO.liga(G); return res(TX(G, FP('cam', ['Você disse "oi" para o mundo inteiro e não lembrou de mais nada. {C} respondeu para a televisão.', 'Você mandou beijo para dezessete pessoas em doze segundos. {C} apareceu na janela, de camisola, com uma panela.', '"Mãe, vó, gente, olha", você disse, e mostrou a medalha. Bastou. A rua inteira gritou "OLHA".']), X), { c: 'good' }); } },
      { t: TX(G, 'Pôr a medalha no pescoço {dP}', X), sub: 'só um minutinho', fx: () => { if (c.pf) c.pf.b = clamp(c.pf.b + 20); B.stat('karma', 2); return res(TX(G, FP('pesc', ['{P} segurou a medalha com as duas mãos, como quem segura um passarinho. Depois devolveu, ajeitou a sua gola e disse: "agora vai tomar banho".', '{P} não quis. Você pôs mesmo assim. Ficaram {PP:os dois parados|as duas paradas} no meio da quadra, até apagarem a primeira fileira de luzes.', '"Pesa", disse {P}. Ficou um tempo olhando. "Achei que pesava mais."']), X), { c: 'good' }); } },
      { t: 'Morder a medalha', sub: 'é a tradição', fx: () => { B.stat('hap', 3); return res(FP('morde', ['Tem gosto de moeda e de quatro anos. O dentista pediu para nunca mais.', 'Lascou o dente da frente. É o preço de uma foto, e ela ficou ótima até o canino.', 'Você mordeu, o fotógrafo pediu de novo, você mordeu de novo. Na sétima vez já estava com fome.']), { c: 'good' }); } }
    ]);
    const lug = D.LUGAR.map((l, k) => ({ l, k })).filter(x => x.k !== 3 || c.pf), esq = B.shuffle(lug.slice(1)).slice(0, 2);
    await cartao({ icon: '🖼️', title: 'Uma parede para isso', html: `<p>${esc(TX(G, 'Mandaram a foto oficial do pódio, numa moldura. {C} já está com o martelo na mão.', X))}</p>` }, [lug[0]].concat(esq).map(x => ({ t: TX(G, x.l[0], X), sub: '', fx: () => { S.fr = [i, x.k]; const ce = D.CHEGADA[(R(0, 99) + r) % D.CHEGADA.length]; const k = FP('cheg', D.CHEGADA) || ce; return res(TX(G, `O quadro ficou ${x.l[1]}. ${k[1]}`, X), { c: 'good', title: k[0] }); } })));
  } else if (r === 4) {
    const q = D.Q4; let esc4 = -1;
    await cartao({ icon: '🍃', title: 'Quarto lugar', html: `<p>${esc(TX(G, D.FALTOU[c.m][0], X))}</p><p class="ob-m">Três pessoas foram chamadas para o corredor do pódio. Você era a seguinte.</p>` }, q.map((o, k) => ({ t: o[0], sub: o[1], fx: () => { esc4 = k; j.d = k; if (k === 1) ACAO.liga(G); if (k === 2) B.stat('karma', 3); return res(TX(G, FP('q4' + k, o[2]), X), { c: '', icon: ['🚪', '📞', '👏'][k] }); } })));
    if (S.fr && S.fr[0] === i) S.fr = [i, 0];
    await UI().modal({ plain: true, title: 'A foto', html: `<div class="ob-fg">${podio(G, j)}</div><p>${esc(TX(G, 'Semanas depois chegou a foto oficial. Era do pódio, com três pessoas. {C} mandou enquadrar por causa da quarta, no canto, meio cortad<o|a>.', X))}</p>`, choices: [{ t: 'Pendurar', cls: 'primary' }] });
  } else {
    const q = r <= 8 ? TX(G, FP('meio', D.MEIO), Object.assign(X, { v: Object.assign(X.v, { q: ord(r) }) })) : TX(G, FP('cedo', D.CEDO), X);
    await cartao({ icon: r <= 8 ? '📜' : '🎒', title: `${cap1(ord(r))} lugar`, html: `<p>${esc(q)}</p>` }, [
      { t: 'Ligar para casa', sub: 'é madrugada lá', fx: () => { ACAO.liga(G); return res(TX(G, FP('lig', D.Q4[1][2].slice(1, 3).concat(['"Já vi de tudo nessa televisão", disse {C}. "Nunca tinha visto você." Precisou desligar, porque a rua queria falar também.', '{C} perguntou se você tinha passado frio. Depois perguntou quem era o juiz, com nome completo.'])), X), { c: 'good' }); } },
      { t: TX(G, 'Ficar com {P} na arquibancada', X), sub: 'até o fim do dia', fx: () => { if (c.pf) c.pf.b = clamp(c.pf.b + 10); return res(TX(G, FP('arq', ['Vocês viram todas as finais comendo amendoim. {P} errou todos os palpites e acertou uma coisa: "você cabe aqui".', '{P} abriu o caderno numa página em branco e escreveu a data dos próximos jogos. Só isso.', '{P} dormiu no seu ombro na segunda final. Você assistiu às outras cinco sem se mexer.', '"De novo?", você perguntou. "De novo", disse {P}.']), X), { c: 'good' }); } },
      { t: 'Conhecer a cidade', sub: 'você só viu o corredor', fx: () => { B.stat('hap', 7); return res(TX(G, FP('cid', ['{eL} ninguém te reconheceu. Você tomou sorvete, se perdeu, comprou um ímã de geladeira e voltou andando devagar.', 'Você andou por {L} com a credencial no pescoço. Uma senhora te ofereceu bolo e explicou a cidade em uma língua que você não fala.', 'Você viu {L} de um ônibus de turismo, no segundo andar, com chuva. Foi o melhor dia da viagem.']), X), { c: 'good' }); } }
    ]);
  }
  // o rival, depois da prova
  extra = await posRival(G, S, c, r, rr, X);
  const med = r <= 3;
  tdiario = med ? `${['', 'OURO', 'PRATA', 'BRONZE'][r]} ${e2(c)} nas Olimpíadas ${deSede(L)}!` : r === 4 ? `Quarto lugar ${e2(c)} nas Olimpíadas ${deSede(L)}. Quarto do mundo.` : `${cap1(ord(r))} lugar ${e2(c)} nas Olimpíadas ${deSede(L)}.`;
  B.log(tdiario, med ? 'good big' : '');
  return { t: tdiario, nolog: true, keep: true, icon: med ? MIC[r] : '🏟️', title: `Olimpíadas ${deSede(L)}`, c: med ? 'good big' : '', confetti: false, html: `<p class="ob-r">${esc(tdiario)}</p>${extra}<p class="ob-m">${esc(TX(G, FP('fimj', ['Daqui a quatro anos tem outra. {P} já fez a conta da sua idade.', 'No avião de volta, você dormiu antes de decolar e acordou depois de pousar.', 'A mochila voltou mais pesada do que foi. É roupa suja, quase tudo.', 'Na segunda-feira, às cinco da manhã, {P} estava no portão, como sempre.']), X))}</p>` };
};
const e2 = c => E(c).e;
const compat = (G, g2) => { const o = G.me.orient; return o === 'b' || (o === 'g' ? g2 === G.me.g : g2 !== G.me.g); };
const posRival = async (G, S, c, r, rr, X) => {
  const rv = S.rv; if (!rv) return ''; let h = '';
  if (rv.d) h = `<p class="ob-m">${esc(rr < r ? `${rv.n} ficou em ${ord(rr)}. O placar entre vocês está ${rv.w[0]} a ${rv.w[1]}.` : `${rv.n} ficou em ${ord(rr)}, atrás de você. O placar entre vocês está ${rv.w[0]} a ${rv.w[1]}.`)}</p>`;
  else { h = `<p class="ob-m">${esc(TX(G, D.RIV.jantar[r < rr ? 'g' : 'p'], X))}</p>`; rv.s = clamp(rv.s + 1, -6, 20); }
  const idr = rv.i + G.year;
  if (rv.id == null && rv.v >= 2 && rv.s >= 8 && !B.partner() && G.me.age >= 18 && idr >= 18 && compat(G, rv.g) && !rv.nao) {
    const X2 = ctx(G, { c, v: { NE: ['', '', 'Segunda', 'Terceira', 'Quarta', 'Quinta', 'Sexta'][rv.v] || 'Mais uma', NA: NUMX[(rv.v - 1) * 4] } }), tx = rv.v >= 3 ? D.RIV.amor[0] : D.RIV.amor[1];
    await cartao({ html: `<div class="ob-rv">${rosto(rv, G)}<div><b>${esc(rv.n)}</b><small>escada de incêndio, 2h da manhã</small></div></div><p>${esc(TX(G, tx, X2))}</p>` }, [
      { t: 'Dizer que também acha pouco', cls: 'primary', fx: () => { const p = B.newNpc({ rel: 'namorado', g: rv.g, age: idr, first: rv.n, last: rv.l, country: rv.c, av: Object.assign({}, rv.av), bond: 84 }); p.job = rv.g === 'f' ? 'atleta' : 'atleta'; rv.id = p.id; rv.f = 'amor'; B.memory(`Começou a namorar ${rv.n}, o rival de ${pl(rv.v, 'edição', 'edições')}`.replace('o rival', rv.g === 'f' ? 'a rival' : 'o rival'), '💘', p.id); B.stat('hap', 15); return res(TX(G, FP('amS', D.RIV.amorS), X2), { c: 'good' }); } },
      { t: 'Dizer que quatro anos passam rápido', fx: () => { rv.nao = 1; return res(TX(G, FP('amN', D.RIV.amorN), X2), { c: '' }); } }
    ]);
  }
  if (rv.id == null && rv.v >= 2 && rv.s >= 5) {
    const p = B.newNpc({ rel: 'amigo', g: rv.g, age: idr, first: rv.n, last: rv.l, country: rv.c, av: Object.assign({}, rv.av), bond: 74 }); rv.id = p.id; rv.f = 'amigo'; B.memory(`Trocou de agasalho com ${rv.n}, ${rv.g === 'f' ? 'a' : 'o'} rival`, '🧥', p.id);
    h += `<p>${esc(TX(G, D.RIV.amigo[0], X))}</p>`;
  }
  return h;
};
// quem não quis jogar: resultado sozinho, uma linha no diário
const autoJogos = (G, y, quieto) => {
  const S = st(G), c = S && S.c; if (!c || S.jg.some(j => j.y === y)) return null; const e = E(c);
  if (gravida(G) && y === G.year) { c.qu = 0; return { t: TX(G, D.AUTO.gravida, { c, L: sede(y) }) }; }
  let s = BASE(c); for (let i = 0; i < 3; i++) s += CH(chance(c, 2, [66, 74, 81][i])) ? 0.95 : -0.95; const z = s + gauss() * 1.7;
  const r = z > 5.6 ? 1 : z > 4.5 ? 2 : z > 3.3 ? 3 : z > 2.3 ? 4 : z > -0.5 ? R(5, 8) : R(9, 26); if (!S.rv) rivalNovo(G, S, c).v = 1; else S.rv.v++;
  let rr; do rr = R(1, 12); while (rr === r); const y0 = G.year; let j; const L = sede(y); j = registra(G, S, c, r, rr, L); if (y !== y0) { j.y = y; j.a = G.me.age - (y0 - y); }
  const X = ctx(G, { c, L, v: { q: ord(r), MED: ['', 'o OURO', 'a PRATA', 'o BRONZE'][r] } });
  return { t: TX(G, FP('aj' + (r <= 3 ? 'm' : ''), r <= 3 ? D.AUTO.medalha : D.AUTO.jogos), X), c: r <= 3 ? 'good big' : '', icon: r <= 3 ? MIC[r] : e.ic, r };
};

// =====================================================================
// O ANO
// =====================================================================
const TETO = [40, 58, 74];
const teto = c => 57 + 44 * (c.tl - 0.75) + (c.pf && c.pf.b >= 70 ? 3 : 0) + Math.min(5, c.ex || 0) + (c.gr ? 2 : 0) + (c.ls2 ? -2 : 0);
const idadeF = (c, a) => { const p = E(c).pk; return a < p[0] ? 1 : a <= p[1] ? 0.85 : 0.45; };
const cresce = (G, c, t, a) => {
  const e = E(c), F = [1.25, 1, 0.42][t];
  c.sk = clamp(c.sk + 11 * c.tl * F * idadeF(c, a) * Math.max(-0.12, 1 - c.sk / teto(c)), 0, 99);
  if (a > e.pk[1]) c.sk = clamp(c.sk - (a - e.pk[1]) * e.dc * 0.32, 5, 99);
};
const nivel = (G, S, c) => {   // muda de turma; devolve 1, -1 ou 0
  const mx = c.ms ? 2 : 3; if (c.lv < mx && c.sk >= TETO[c.lv] && G.me.age >= [0, 9, 12, 14][c.lv + 1]) { c.lv++; return 1; }
  if (c.lv > 0 && c.sk < TETO[c.lv - 1] - 9) { c.lv--; return -1; } return 0;
};
const LVN = ['a turma do bairro', 'o clube da cidade', 'o circuito nacional', 'a seleção'];
const rotulo = G => g('Atleta ', 'Atleta ') + (st(G) && st(G).c ? E(st(G).c).d : '');
const marcaEsp = G => {   // rótulo de ocupação: só quando vive disso
  const S = st(G), c = S && S.c, t = G.career && G.career.special, meu = /^Atleta d[ao] /.test(t || ''); if (!G.career) return;
  if (c && c.lv >= 3 && !c.ms && G.me.age >= 16 && !G.job && !parado(G)) { if (!t || meu) G.career.special = rotulo(G); } else if (meu) G.career.special = null;
};
const juntaTit = (t, x) => t + (/[?!.…]$/.test(t) ? ' ' : ': ') + x; // "E isso dá dinheiro?: Ele respondeu" ficava com dois sinais
const encerra = (G, S, t, c0) => { const c = S.c; if (!c) return; S.ex = { m: c.m, pv: c.pv, pc: c.pc, pf: c.pf, du: c.du, y0: c.y0, y1: G.year, lv: Math.max(c.lv, c.mx || 0), ms: c.ms, p2: c.pf0 || c.pv0 || G.birthYear + 10 < c.y0 ? 1 : 0 }; S.c = null; marcaEsp(G); if (t) B.log(t, c0 || ''); };
// a despedida só fala do tempo de criança se o professor for o mesmo desde o começo
const adeusP = (G, c) => D.ADEUSP.filter((t, i) => i === 0 || i === 3 || !(c.p2 != null ? c.p2 : c.pf0 || c.pv0 || G.birthYear + 10 < c.y0));
const BOLSA = [0, 0, 11000, 23000];
const CHC = { voltou: 0 };
const ano = (G, S) => {
  const c = S.c, y = G.year, a = G.me.age, X = () => ctx(G, { c }); let disse = false;
  const diz = (t, k) => { if (disse) return; disse = true; B.log(t, k || ''); };
  if (parado(G)) { c.pr = (c.pr || 0) + 1; if (c.pr >= 2) encerra(G, S, G.prison ? TX(G, D.AUTO.preso, X()) : '', 'bad'); marcaEsp(G); return; }
  c.pr = 0;
  const jogou = c.ty === y - 1 || c.cy === y - 1 || c.by === y - 1; c.sem = jogou ? 0 : (c.sem || 0) + 1;
  // os jogos que ficaram para trás sem ninguém abrir a tela
  if (c.qu === y - 1 && (y - 1) % 4 === 0) { const r = autoJogos(G, y - 1); if (r) diz(r.t, r.c); }
  // o ano que passou
  cresce(G, c, c.ty === y - 1 ? c.t : c.sem > 3 ? 2 : c.t === 0 ? 1 : c.t ?? 1, a);
  if (c.cy !== y - 1 && !c.ms) { if ((y - 1) % 4 === 3 && c.lv >= 2) seleAuto(G, S, c, y); else if (CH(0.06 + (c.sk - NEED[c.lv]) / 200)) S.tt = (S.tt || 0) + 1; }
  c.fo = c.ls === y - 1 ? -3 : 0; c.sc = null; c.ct = null;
  // professor
  if (c.pf && c.pf.i + (y - c.y0) > 74 && CH(0.09)) { const t = TX(G, FP('pmo', D.AUTO.prof), X()); c.pf0 = c.pf.n; B.stat('hap', -8); B.memory(`Despediu-se ${c.pf.g === 'f' ? 'da' : 'do'} ${c.pf.n}`, '🕯️'); c.pf = novoProf(G); disse = true; B.log(`${t} Na segunda-feira, quem abriu o portão foi ${c.pf.n}.`, 'bad'); c.pf.b = 40; c.pf.i -= y - c.y0; }
  // idade de seleção
  if (!c.ms && a > E(c).fim) { const t = TX(G, FP('fim', D.AUTO.fim), X()); encerra(G, S); S.pd = 1; diz(t); return; }
  if (c.lv <= 1 && c.sem >= 4 && !S.jg.length) { const t = TX(G, FP('larg', D.AUTO.largou), X()); encerra(G, S); if (!S.jg.length && !S.rv) S.ex.cedo = 1; diz(t); return; }
  if (c.ms && c.sem >= 3) { encerra(G, S); return; }
  const n = nivel(G, S, c); c.mx = Math.max(c.mx || 0, c.lv);
  if (n && !disse && (n > 0 || c.lv >= 1)) diz(TX(G, FP(n > 0 ? 'sob' : 'des', D.AUTO[n > 0 ? 'sobe' : 'desce']), ctx(G, { c, v: { LV: LVN[c.lv] } })), n > 0 ? 'good' : '');
  // bolsa e patrocínio
  if (a >= 16 && !c.ms) { let v = 0; if (c.bp >= y) v = [0, 84000, 70000, 60000][c.md || 3]; else if (c.lv >= 2 && (c.bo || c.lv >= 3)) v = BOLSA[c.lv]; else if (c.bo) v = 7000; if (v) paga(G, B.price(v)); c.rd = v; }
  marcaEsp(G);
  if (!S.dc && !c.ms && c.lv >= 1 && a >= 16 && a <= 40 && !S.ac && !G.yr.npop && CH(0.0045)) { S.ac = y; const e = EV('ob_acidente'); if (e) { B.fireEvent(e); return; } }
  if (y % 4 === 0) {
    if (c.qu === y) { if (gravida(G)) { c.qu = 0; diz(TX(G, D.AUTO.gravida, ctx(G, { c, L: sede(y) }))); return; } const e = EV('ob_jogos'); if (e) B.fireEvent(e); }
    else if (c.lv >= 2 && !c.ms && c.sf !== y) diz(TX(G, FP('fora', D.AUTO.fora), ctx(G, { c, L: sede(y) })));
  }
};
// vaga nos jogos: ganha no ano anterior (campeonato jogado) ou por sorteio, para quem não abriu a tela
const AJ = c => ({ gin: 14, atle: 5, nata: 9, skate: 7, mesa: -2, xadrez: -2, surfe: -1 }[c.m] || 0);
const pSele = c => clamp(0.35 + (c.sk - 75 + AJ(c)) / 22 + c.fo / 40 - Math.max(0, ((st(B.G) || {}).jg || []).length - 2) * 0.13, 0.01, 0.95);
const seleAuto = (G, S, c, y) => { if (c.lv >= 2 && CH(pSele(c) * 0.85)) c.qu = y; };
B.on('year', G => { const S = st(G); if (!S) return; try { if (S.c) ano(G, S); else if (S.pos) anoPos(G, S); else corQuadro(G, S); } catch (e) { console.error('ob ano', e); } }, 78);
const corQuadro = (G, S) => { if (!S.fr || !S.jg.length || parado(G) || G.me.age < 30 || !CH(0.09) || !B.cor) return; const j = S.jg[S.fr[0]]; if (!j || j.r > 4) return; B.cor({ k: 'ob_quadro', p: 1, fn: () => FP('vis', D.VISITA) }); };
for (const id of ['hol_olimp', 'hol_olimp_kid']) { const e = EV(id); if (e) { const c0 = e.cond; e.cond = G => { const S = G.ob, c = S && S.c; return !(c && (c.qu === G.year || c.ju === G.year || c.lv >= 2)) && (!c0 || c0(G)); }; } }
SP.FULL.push({ k: 'ob', n: 'o esporte de seleção', on: G => { const c = G.ob && G.ob.c; return !!(c && c.lv >= 3 && !c.ms && (c.sem || 0) < 3); } });
const endFor0 = SP.endFor;
SP.endFor = function (G, what) { const r = endFor0.apply(this, arguments); try { if (G && G.ob && G.ob.c && B.away()) { encerra(G, st(G)); } } catch (e) { console.error('ob endFor', e); } return r; };

// ---------- treino, campeonato, bastidor, intercâmbio, professor ----------
const travado = (G, c) => gravida(G) ? 'Este ano o corpo já está treinando para outra coisa.' : (G.me.hea || 0) < 14 ? 'O médico escondeu o seu tênis. Primeiro a saúde.' : c.ls === G.year ? 'Você está de molho até o ano que vem.' : '';
const treina = async G => {
  const S = st(G), c = S.c; if (!c || c.ty === G.year) return null; const X = ctx(G, { c }), t = CH(0.42) ? FP('tr' + c.m, D.TREINO[c.m]) : FP('trg', D.TREINOG);
  const cheia = c.lv >= 3 && SP.agendaFull ? SP.agendaFull(G, 'ob') : null;
  return cartao({ icon: '⏰', dx: 'O acidente no esporte', title: PK(['Cinco da manhã', 'O treino do ano', 'De novo']), html: `<p>${esc(TX(G, t, X))}</p><p class="ob-k">Como vai ser o resto do ano?</p>` }, D.TREI.map((o, k) => ({
    t: o[0], sub: k === 0 && cheia ? 'a agenda está lotada' : o[1], fx: () => {
      if (k === 0 && cheia) k = 1; const D1 = D.TREI[k]; c.ty = G.year; c.t = k; const vet = G.me.age > E(c).pk[1], les = k === 0 && CH(vet ? 0.14 : 0.05) || k === 1 && CH(vet ? 0.05 : 0.015);
      const ch = efe(G, S, k === 0 ? { fo: les ? -5 : 4, hap: -3, hea: vet ? -1 : 2, pf: 2 } : k === 1 ? { fo: les ? -4 : 2, hea: 2, hap: 1 } : { fo: -3, hap: 4, pf: -2 });
      if (les) c.sk = clamp(c.sk - 2, 0, 99);
      return res(TX(G, FP('td' + k, D1[2]), X) + (les ? ' ' + TX(G, FP('les', D.LES), X) : ''), { ch, c: les ? 'bad' : 'good', icon: les ? '🩼' : '⏰' });
    }
  })));
};
const nomeTorneio = (G, c) => { if (c.ct) return c.ct; const L = c.ms ? D.TORNM : D.TORN[c.lv]; c.ct = FP('tn' + (c.ms ? 'm' : c.lv), L); return c.ct; };
const ehSele = (G, c) => G.year % 4 === 3 && c.lv >= 2 && !c.ms;
const compete = async G => {
  const S = st(G), c = S.c; if (!c || c.cy === G.year) return null; c.fe = G.me.g === 'f';
  if (ehSele(G, c)) return seletiva(G, S, c);
  const need = NEED[c.ms ? 2 : c.lv] - (c.ms ? 6 : 0), n = nomeTorneio(G, c), ad = advAno(G, c); c.cy = G.year;
  let r = 'm', pr = 0, sub = 0;
  await jogaLance(G, S, c, R(0, 2), { ad, novo: advNovo(G, c), need, fase: n, lado: E(c).eqp === 2 && c.du ? 'com ' + c.du.n : D.NIVEL[c.lv], ex: 0.04,
    apos: x => {
      const z = pontos(x) * 1.05 + (c.sk - need) / 12 + c.fo / 8 + gauss() * 1.3; r = z > 3.3 ? 'o' : z > 1.6 ? 'p' : z > -0.6 ? 'm' : 'f';
      const ch = efe(G, S, { o: { hap: 6, sk: 2, fo: 1, fama: c.lv }, p: { hap: 4, sk: 1 }, m: { hap: 1, sk: 1 }, f: { hap: -3 } }[r]);
      if (r === 'o') { S.tt = (S.tt || 0) + 1; pr = [0, 0, 5000, 26000][c.lv]; if (c.ms) pr = 900; if (c.lv >= 2 && !c.ms) B.memory(`Ganhou o ${n} ${E(c).e}`.replace(/^Ganhou o (Copa|Etapa)/, 'Ganhou a $1'), '🏆'); } else if (r === 'p') pr = [0, 0, 1500, 9000][c.lv];
      if (pr && G.me.age >= 16) { const v = B.price(pr); paga(G, v); ch.push(['💰 prêmio', '+' + B.fmt(v)]); }
      return { ch, html: `${linha({ o: 'Ouro', p: 'Pódio', m: 'Meio da tabela', f: 'Eliminad' + B.o() }[r], (c.m === 'judo' && r === 'm' ? 'perdeu ' : '') + placar(c, 1, r === 'o' || r === 'p'), r === 'o' || r === 'p')}<p>${esc(TX(G, FP('c' + r, D.COMP[r]), ctx(G, { c })))}</p>` };
    } });
  if (c.lv >= 1 && r === 'o' && !c.ms) { const t = `${B.g('Campeão', 'Campeã')} ${E(c).e}: ${n}.${FP('cpn', ['', ` ${c.pf ? c.pf.n : 'O ginásio'} recortou a notícia do jornal e deixou o anúncio de geladeira junto.`, ' A medalha ficou uma semana na maçaneta do quarto.', ' O bairro soube pela sua mochila, que tilintava.', ' No pódio, a escada era mais alta do que parecia.', ' Você ligou para casa e só conseguiu dizer "oi".', ' O prêmio incluía uma cesta de frutas. Quem carregou a cesta foi você.'])}`; if (B.lgt) B.lgt(t, { k: 'ob', cm: 1 }); B.log(t, 'good'); }
  return { t: '', silencio: 1 };
};
const seletiva = async (G, S, c) => {
  const L = sede(G.year + 1), ad = advAno(G, c); c.cy = G.year; let ok = false;
  await jogaLance(G, S, c, 1, { ad, novo: advNovo(G, c), need: 70, fase: `Seletiva · Olimpíadas ${deSede(L)}`, lado: 'uma vaga', kick: 'É hoje. A vaga sai agora, ou só daqui a quatro anos.', L,
    apos: x => {
      ok = CH(clamp(pSele(c) + (x.ok ? 0.1 + x.r * 0.07 : -0.24), 0.01, 0.96)); if (ok) c.qu = G.year + 1; else c.sf = G.year + 1; const X = ctx(G, { c, L });
      const ch = efe(G, S, ok ? { hap: 12, fama: 2, pf: 3 } : { hap: -8 });
      return { ch, title: ok ? 'Convocad' + B.o() : 'Fora da lista', html: `${linha(ok ? 'Classificad' + B.o() : 'Fora', placar(c, 1, ok), ok)}<p>${esc(TX(G, FP('se' + (ok ? 1 : 0), ok ? D.SELE.ok : D.SELE.no), X))}</p>` };
    } });
  if (ok) { if (UI().confetti) UI().confetti(60); B.log(`Vaga garantida nas Olimpíadas ${deSede(L)}, ${E(c).e}!`, 'good big'); if (!S.jg.length) B.memory(`Conseguiu a vaga para as Olimpíadas ${deSede(L)}`, '🎽'); } else B.log(`Ficou fora das Olimpíadas ${deSede(L)} na seletiva ${E(c).d}.${FP('sel', ['', ' A mala já estava no corredor. Ficou lá mais uns dias.', ' Foi por tão pouco que o placar teve de mostrar outra casa.', ' No dia seguinte, às cinco, você estava na porta do treino. Ninguém tinha marcado.', ' Você viu a abertura de casa e reconheceu onze pessoas no desfile.'])}`, 'bad');
  return { t: '', silencio: 1 };
};
const cond = (sc, G, S, c) => (sc.q || '').split(' ').filter(Boolean).every(t => {
  if (t === 'once') return !S.vc.includes(sc.id) && !(S.un || []).includes(sc.id); if (/^lv\d/.test(t)) return c.lv >= +t[2]; if (/^-lv\d/.test(t)) return c.lv <= +t[3];
  const a = G.me.age;
  switch (t) {
    case 'kid': return a <= 14; case 'jov': return a >= 11 && a <= 17; case 'adu': return a >= 18; case 'a16': return a >= 16; case 'esc': return !!(B.inSchool && B.inSchool()) && a >= 8 && a <= 17; case 'trab': return !!G.job; case 'par': { const p = B.partner(); return !!p && a >= 18 && !p.away; }
    case 'vet': return a > E(c).pk[1] - 1 && a >= 26; case 'br': return patria(G) === 'BR'; case 's': return !c.pc; case '-prf': return !c.gr && !c.fi; case 'jg1': return S.jg.length > 0;
  }
  if (/^m:/.test(t)) return c.m === t.slice(2); return true;
});
const bastidor = (G, S, c) => {   // a cena do ano fica escolhida, para o cartão da lista já contar do que se trata
  if (c.by === G.year) return null; if (c.sc) { const s = D.CENAS.find(x => x.id === c.sc); if (s && cond(Object.assign({}, s, { q: s.q.replace('once', '') }), G, S, c)) return s; }
  const P = D.CENAS.filter(s => cond(s, G, S, c)); if (!P.length || c.nb === G.year) return null; const fr = P.filter(s => !S.vc.includes(s.id)), pr = fr.filter(s => /m:/.test(s.q));
  if (!fr.length && CH(0.55)) { c.nb = G.year; return null; } // já viu todas: melhor um ano quieto do que a mesma cena outra vez
  const s = PK(pr.length && CH(0.45) ? pr : fr.length ? fr : P.slice().sort((a, b) => S.vc.lastIndexOf(a.id) - S.vc.lastIndexOf(b.id)).slice(0, 3)); c.sc = s.id; return s;
};
const jogaBastidor = async G => {
  const S = st(G), c = S.c, sc = bastidor(G, S, c); if (!sc) return null; c.by = G.year; c.sc = null; vaga(S.vc, sc.id, 30); if (/once/.test(sc.q)) { S.un = S.un || []; if (!S.un.includes(sc.id)) S.un.push(sc.id); }
  return cenaGente(G, S, sc, ctx(G, { c }));
};
const PRECO_EXT = 7500;
const fora = async G => {
  const S = st(G), c = S.c, v = B.price(PRECO_EXT); if (!c || c.ey === G.year) return null;
  if (!await UI().confirm('Treinar fora', `Três semanas num centro de treinamento no exterior. Passagem e hospedagem: ${B.fmt(v)}.`, 'Fazer a mala', 'Ficar')) return null;
  if (!B.pay(v)) return { t: FP('exn', ['O dinheiro não deu nem para o adesivo da mala.', 'Você somou a passagem, a hospedagem e a comida. Depois somou de novo, sem a comida. Não deu.', 'A agência segurou a reserva por dois dias e a esperança por três. Faltou dinheiro.', 'Você vendeu uma rifa para pagar a viagem. Sobrou rifa.', 'O preço da passagem subiu enquanto você digitava o nome. Fica para outro ano.', 'Você abriu a planilha da viagem e a planilha pediu para ser fechada.', 'O centro de treinamento mandou o orçamento em outra moeda. Convertido, ficou pior.']), icon: '🧳', keep: true };
  c.ey = G.year; c.ex = (c.ex || 0) + 1; const ch = efe(G, S, { sk: R(2, 4), fo: 2, hap: 3 }); return Object.assign(res(TX(G, FP('ext', D.EXT), ctx(G, { c })), { ch, c: 'good', icon: '🧳', title: 'Três semanas longe' }), { keep: true });
};
const cafe = async G => {
  const S = st(G), c = S.c; if (!c || !c.pf) return null; const X = ctx(G, { c }), p = c.pf, J = D.JEITO[p.j];
  const novo = c.hy !== G.year; if (novo) { c.hy = G.year; p.b = clamp(p.b + 4); } let t;
  if (!p.hs && p.b >= 58) { p.hs = 1; t = TX(G, D.HIST[p.h], X); } else if (c.pv0 && CH(0.3)) t = TX(G, FP('velho', D.VELHO), Object.assign(X, { v: Object.assign(X.v, { V: c.pv0.n }), gf: Object.assign(X.gf, { V: c.pv0.g === 'f' }) })); else t = TX(G, FP('caf', D.CAFE), X);
  const ap = !p.ji || G.year - p.ji >= 9; if (ap) p.ji = G.year; // o jeito da pessoa se apresenta uma vez, e não em toda conversa
  return { t, keep: true, nolog: true, icon: '☕', title: p.n, html: `${ap ? `<p class="ob-m">${esc(J[0])} Bordão: “${esc(J[1])}”</p>` : ''}<p>${esc(t)}</p>${novo ? chips([[`📋 ${p.n}`, 4]]) : ''}` };
};
const temCarta = (G, S) => { const rv = S.rv; return !!(rv && rv.s >= -4 && rv.cy !== G.year && G.year % 4 !== 0 && (G.year + (rv.n.length || 0)) % 2 === 0 && !(rv.id != null && rv.f === 'amor')); };
const carta = async G => {
  const S = st(G), rv = S.rv; if (!rv) return null; rv.cy = G.year; const X = ctx(G, { c: S.c || S.ex });
  return cartao({ html: `<div class="ob-rv">${rosto(rv, G)}<div><b>${esc(rv.n)}</b><small>${esc(cap1(D.GENT[rv.c].split('|')[rv.g === 'f' ? 1 : 0]))} · ${esc((B.COUNTRIES[rv.c] || {}).name || '')}</small></div></div><p>${esc(TX(G, FP('cart', D.RIV.carta), X))}</p>` }, D.RIV.oc.map((o, i) => ({ t: TX(G, o[0], X), sub: o[1], fx: () => { if (rv.id != null && B.npc(rv.id)) B.bond(B.npc(rv.id), 4); return res(TX(G, FP('cr' + i, o[3]), X), { ch: efe(G, S, o[2]), c: 'good' }); } })));
};

// =====================================================================
// ACIDENTE (raro, só com quem está competindo) E O PARADESPORTO
// =====================================================================
const classeCurta = k => D.CLASSE[k][2];
const muda = (G, S, k) => { S.dc = k; const c = S.c; if (c) { c.pc = k; if (c.m !== 'xadrez') c.sk = Math.round(clamp(c.sk * 0.72, 8, 99)); c.fo = 0; c.qu = 0; c.ty = c.cy = G.year; } };
B.ev({ id: 'ob_acidente', p: 0, once: false, min: 16, max: 45, cond: G => { const S = st(G), c = S && S.c; return !!(c && !S.dc && !c.ms && !parado(G)); }, icon: '🏥', title: 'O ano do hospital',
  setup: G => { const S = st(G), c = S && S.c; if (!c) return null; const L = E(c).cl.length ? E(c).cl : ['cad', 'pro', 'vis'], k = PK(L.filter(x => D.ACI[x])) || 'vis'; return { k, X: 1 }; },
  text: (G, x) => TX(G, D.ACI[x.k][0] + '\n\n' + D.ACI[x.k][1]),
  choices: [
    { t: 'Voltar aos treinos', sub: 'outra categoria, o mesmo professor', cond: G => { const S = st(G), c = S && S.c; return !!(c && E(c).cl.length); }, fx: (G, x) => { const S = st(G); if (!S || !S.c) return 'O ano passou devagar.'; B.stat('hea', -18); B.stat('hap', -8); const k = E(S.c).cl.includes(x.k) ? x.k : E(S.c).cl[0]; muda(G, S, k); S.c.pf.b = clamp(S.c.pf.b + 15); B.memory('Voltou a treinar depois do hospital', '🏥'); return TX(G, D.ACI.o.volta[2]); } },
    { t: 'Tentar outro esporte', sub: 'com o mesmo despertador', fx: (G, x) => { const S = st(G); if (!S || !S.c) return 'O ano passou devagar.'; B.stat('hea', -18); B.stat('hap', -8); const t = TX(G, D.ACI.o.outro[2]); S.dc = x.k; encerra(G, S); return t; } },
    { t: 'Parar por aqui', sub: 'e cuidar da vida', cls: 'soft', fx: (G, x) => { const S = st(G); if (!S || !S.c) return 'O ano passou devagar.'; B.stat('hea', -18); B.stat('hap', -10); const t = TX(G, D.ACI.o.para[2]); S.dc = x.k; encerra(G, S); return t; } }
  ] });
B.ev({ id: 'ob_jogos', p: 0, once: false, min: 10, max: 80, cond: G => { const S = st(G), c = S && S.c; return !!(c && c.qu === G.year && !parado(G)); }, icon: '🏟️', title: 'É este ano',
  text: G => { const S = st(G), c = S && S.c; if (!c) return 'As Olimpíadas começam em julho.'; return TX(G, FP('ch', ['As Olimpíadas {dL} começam em três semanas, e o seu nome está na lista, {nS}. {P} já fez a mala. Faz duas semanas que ela está na porta.', 'Chegou a caixa com o agasalho da delegação. Está enorme. {C} já bordou o seu nome por dentro, "para não trocarem".', 'O avião para {pL} sai às cinco da manhã. {P} achou o horário perfeito.', 'Faltam três semanas para {pL}. Na padaria não te deixam mais pagar o pão, por enquanto.'])); },
  choices: [
    { t: 'Embarcar', cls: 'primary', sub: 'vila, rival e três decisões', fx: async G => { await null; return await jogaJogos(G) || 'O avião já tinha saído.'; } },
    { t: 'Embarcar depois', sub: 'ainda este ano, na tela do esporte', cls: 'soft', fx: () => ({ t: 'A mala continua na porta.', nolog: true }) },
    { t: 'Deixar acontecer', sub: 'o resultado sai sozinho', cls: 'soft', fx: G => { const r = autoJogos(G, G.year); return r ? { t: r.t, c: r.c, icon: r.icon } : 'O avião já tinha saído.'; } }
  ] });
// alguém com um apito na calçada: porta de entrada para quem ainda não abriu a tela
B.ev({ id: 'ob_convite', p: 0.022, once: true, min: 8, max: 13, cond: G => !(G.ob && (G.ob.c || G.ob.ex)) && !parado(G) && !(G.career && G.career.fb), icon: '📋', dx: 'O convite do esporte', title: 'Alguém estava olhando',
  setup: G => { const L = B.shuffle(D.ORD.filter(m => G.me.age >= D.ESP[m].ini[0] && G.me.age <= D.ESP[m].ini[1])), pf = novoProf(G); return { m: L[0] || 'judo', pf }; },
  text: (G, c) => { const e = D.ESP[c.m], pv = { judo: 'cair da escada e levantar no mesmo movimento', nata: 'atravessar o açude atrás de uma bola', atle: 'correr atrás do ônibus e chegar primeiro', gin: 'andar em cima do muro, de ponta a ponta, comendo um sorvete', volei: 'salvar um copo que ia cair da mesa', basq: 'acertar a lixeira do outro lado da rua', praia: 'mergulhar na areia por uma bola que nem era sua', skate: 'descer a ladeira em cima de uma tábua de passar', surfe: 'ficar em pé numa onda em cima de uma porta', boxe: 'brigar com um lençol no varal e vencer', mesa: 'rebater ervilhas com uma colher', xadrez: 'ganhar três partidas de damas do dono do bar' }[c.m]; return `${c.pf.n} viu você ${pv} e anotou o seu nome num guardanapo. Dá aula ${e.d} ${e.lu}. "Sábado, cinco da manhã", disse. "Se vier, já é meio caminho."`; },
  choices: [
    { t: 'Ir no sábado', cls: 'primary', fx: (G, c) => { inicia(G, c.m, null, c.pf); const S = st(G); return TX(G, 'Você foi. ' + PK(D.COMECO[c.m]) + ' O resto está em Carreira, no botão de atleta.', { c: S.c }); } },
    { t: 'Sábado tem desenho', cls: 'soft', fx: (G, c) => `Você não foi. ${c.pf.n} guardou o guardanapo.` }
  ] });
const netoDe = G => B.npcs(['neto']).filter(p => p.age >= 4 && p.age <= 11 && !p.away)[0] || null;
const doQuadro = S => S && S.fr && S.jg[S.fr[0]] ? S.jg[S.fr[0]] : null;
const netoK = j => j.r <= 3 ? 'm' : j.r === 4 ? 'q' : 'p';
B.ev({ id: 'ob_neto', p: 0, once: true, min: 42, max: 100, cond: G => { const S = st(G); return !!(doQuadro(S) && !S.c && !parado(G) && netoDe(G)); }, icon: '🖼️', dx: 'A pergunta sobre as Olimpíadas', title: 'A pergunta',
  setup: G => { const S = st(G), j = doQuadro(S); if (!j) return null; const p = netoDe(G); return { k: netoK(j), p, q: p ? B.first(p) : 'Uma criança da vizinhança', f: p ? p.g === 'f' : true, d: j.d || 0, o: D.NETO.o[netoK(j)].map(o => o.slice()), i: R(0, D.NETO[netoK(j)].length - 1) }; },
  text: (G, c) => netoTx(G, c, D.NETO[c.k][c.i]),
  choices: [0, 1, 2].map(i => ({ t: (G, c) => netoTx(G, c, netoO(c, i)[0]), cls: 'soft', fx: (G, c) => { const S = st(G), j = doQuadro(S); B.stat('hap', 9); if (c.p) B.bond(c.p, 9); if (j && (c.k === 'q' && i === 0 || c.k === 'm' && c.i === 1)) j.z = 1; B.memory(`Contou para ${c.q} a história do quadro`, '🖼️', c.p && c.p.id); const t = netoTx(G, c, netoO(c, i)[2]); return { t, c: 'good', html: j && j.z ? `<div class="ob-fg sm">${podio(G, j)}</div><p>${esc(t)}</p>` : undefined }; } })) });
const netoO = (c, i) => c.k === 'q' && i === 2 ? D.NETO.q3[c.d] || D.NETO.q3[0] : c.o[i];
const netoTx = (G, c, s) => { const S = st(G), X = ctx(G, { c: S.ex || S.c }); X.v.q = c.q; X.v.q2 = c.f ? 'ela' : 'ele'; X.gf.q = c.f; return TX(G, s, X); };

// =====================================================================
// O QUADRO: pódio desenhado com o seu rosto. Quarto lugar também sai na foto, no canto.
// =====================================================================
const vv = (a, b, c) => `<path d="M0 0h20v40H0z" fill="${a}"/><path d="M20 0h20v40H20z" fill="${b}"/><path d="M40 0h20v40H40z" fill="${c}"/>`;
const hh = (a, b, c, m = 13.4) => `<path d="M0 0h60v40H0z" fill="${b}"/><path d="M0 0h60v${m}H0z" fill="${a}"/><path d="M0 ${40 - m}h60V40H0z" fill="${c}"/>`;
const BAND = {
  BR: '<path d="M0 0h60v40H0z" fill="#1f9d55"/><path d="M30 5 55 20 30 35 5 20Z" fill="#ffd43b"/><circle cx="30" cy="20" r="8" fill="#23479b"/>',
  PT: '<path d="M0 0h60v40H0z" fill="#c62839"/><path d="M0 0h24v40H0z" fill="#12704a"/><circle cx="24" cy="20" r="7" fill="#ffd43b"/><circle cx="24" cy="20" r="3.4" fill="#c62839"/>',
  US: '<path d="M0 0h60v40H0z" fill="#fff"/><path d="M0 0h60v5.7H0zM0 11.4h60v5.7H0zM0 22.8h60v5.7H0zM0 34.2h60V40H0z" fill="#d7263d"/><path d="M0 0h27v22.8H0z" fill="#23479b"/><path d="M5 6h2M13 6h2M21 6h2M9 11h2M17 11h2M5 16h2M13 16h2M21 16h2" stroke="#fff" stroke-width="2"/>',
  AR: hh('#8cc7ef', '#fff', '#8cc7ef') + '<circle cx="30" cy="20" r="4" fill="#f2b705"/>',
  JP: '<path d="M0 0h60v40H0z" fill="#fff"/><circle cx="30" cy="20" r="11" fill="#d7263d"/>',
  IT: vv('#12804a', '#fff', '#d7263d'), FR: vv('#23479b', '#fff', '#d7263d'), DE: hh('#1c1c22', '#d7263d', '#f2b705'), ES: hh('#c62839', '#f2b705', '#c62839', 10),
  MX: vv('#12704a', '#fff', '#c62839') + '<circle cx="30" cy="20" r="4.4" fill="#8a5a2b"/>',
  GB: '<path d="M0 0h60v40H0z" fill="#23479b"/><path d="M0 0 60 40M60 0 0 40" stroke="#fff" stroke-width="7"/><path d="M0 0 60 40M60 0 0 40" stroke="#d7263d" stroke-width="2.4"/><path d="M30 0v40M0 20h60" stroke="#fff" stroke-width="12"/><path d="M30 0v40M0 20h60" stroke="#d7263d" stroke-width="7"/>',
  CA: '<path d="M0 0h60v40H0z" fill="#fff"/><path d="M0 0h15v40H0zM45 0h15v40H45z" fill="#d7263d"/><path d="m30 8 3 6 5-1-2 7 3 2-7 5v5h-4v-5l-7-5 3-2-2-7 5 1z" fill="#d7263d"/>',
  AO: '<path d="M0 0h60v20H0z" fill="#c62839"/><path d="M0 20h60v20H0z" fill="#1c1c22"/><path d="M25 12a9 9 0 1 1-2 14M24 28l14 5" fill="none" stroke="#ffd43b" stroke-width="3"/>',
  KR: '<path d="M0 0h60v40H0z" fill="#fff"/><path d="M20 20a10 10 0 0 1 20 0z" fill="#d7263d"/><path d="M20 20a10 10 0 0 0 20 0z" fill="#23479b"/><path d="M8 8l7 5M52 32l-7-5M52 8l-7 5M8 32l7-5" stroke="#1c1c22" stroke-width="3"/>',
  AU: '<path d="M0 0h60v40H0z" fill="#23479b"/><path d="M0 0h26v18H0z" fill="#fff"/><path d="M13 0v18M0 9h26" stroke="#d7263d" stroke-width="4"/><circle cx="13" cy="30" r="3.4" fill="#fff"/><circle cx="46" cy="8" r="2" fill="#fff"/><circle cx="46" cy="31" r="2.4" fill="#fff"/><circle cx="39" cy="19" r="2" fill="#fff"/><circle cx="53" cy="17" r="2" fill="#fff"/>',
  BO: '<path d="M0 0h60v40H0z" fill="#8e5bd6"/><circle cx="30" cy="20" r="11" fill="#ffd43b"/><path d="M24 22q6 7 12 0" fill="none" stroke="#5b2fa0" stroke-width="2.4" stroke-linecap="round"/>'
};
const COR = { BR: ['#ffd02e', '#1f9d55'], PT: ['#c62839', '#12704a'], US: ['#2f55b5', '#ffffff'], AR: ['#8cc7ef', '#ffffff'], JP: ['#f6f6fa', '#d7263d'], IT: ['#3a7bd5', '#ffffff'], FR: ['#23479b', '#ffffff'], DE: ['#33333d', '#f2b705'], ES: ['#d7263d', '#f2b705'], MX: ['#12704a', '#ffffff'], GB: ['#1d3f8f', '#e5484d'], CA: ['#d7263d', '#ffffff'], AO: ['#b3202f', '#ffd43b'], KR: ['#f4f4f8', '#23479b'], AU: ['#1c7a50', '#ffd02e'], BO: ['#8e5bd6', '#ffd43b'] };
const MCOR = ['', ['#f6c22d', '#b5830a'], ['#cfd6e2', '#8791a3'], ['#d08a4e', '#8f5423']];
const semente = s => { let h = 7; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
const bandeira = (k, x, y, w = 60) => `<svg x="${x}" y="${y}" width="${w}" height="${w / 1.5}" viewBox="0 0 60 40" preserveAspectRatio="none">${BAND[k] || '<path d="M0 0h60v40H0z" fill="#9aa3b5"/>'}<path d="M0 0h60v40H0z" fill="none" stroke="#0002" stroke-width="2"/></svg>`;
const rostoSvg = p => { const G = B.G, dz = G && G.dis; let h = ''; try { if (G && p.id === 'me') G.dis = []; h = B.avatar(p, { plain: true }); } catch (e) { console.error('ob rosto', e); } finally { if (G && p.id === 'me') G.dis = dz; } return h; };
const cabeca = p => `<svg x="0" y="-8" width="100" height="86" viewBox="0 -8 100 86">${rostoSvg(p).replace(/^<svg [^>]*>/, '<svg x="0" y="0" width="100" height="100" viewBox="0 0 100 100">')}</svg>`;
// gente inteira, em pé (ou na cadeira). Base dos pés em y=166. o: { k país, pc classe, med, pose: 'V' braços no alto · 'f' flor no alto · 'b' flor no peito · 'p' palmas · 'a' aceno }
const pessoa = (p, o) => {
  const [c1, c2] = COR[o.k] || ['#4d7cfe', '#fff'], pele = (B.SKINS || [])[p.av && p.av.skin] || '#c98a5a', cad = o.pc === 'cad', calca = c1 === '#33333d' ? '#55555f' : '#2d3242', esc2 = v => v;
  const br = (d, w = 13) => `<path d="${d}" fill="none" stroke="#0002" stroke-width="${w + 2}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c1}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const mao = (x, y) => `<circle cx="${x}" cy="${y}" r="6.4" fill="${pele}"/>`;
  const flor = (x, y) => `<path d="M${x} ${y + 12}l-3-10M${x} ${y + 12}l4-10" stroke="#2f8f4e" stroke-width="3"/><circle cx="${x - 5}" cy="${y}" r="5" fill="#ff7b9c"/><circle cx="${x + 5}" cy="${y + 1}" r="5" fill="#ffd43b"/><circle cx="${x}" cy="${y - 5}" r="5" fill="#fff"/>`;
  let s = '';
  if (cad) s += `<ellipse cx="13" cy="132" rx="6" ry="27" fill="none" stroke="#22252f" stroke-width="5"/><ellipse cx="87" cy="132" rx="6" ry="27" fill="none" stroke="#22252f" stroke-width="5"/><path d="M14 132h72" stroke="#7d879b" stroke-width="4"/><path d="M33 128v18M67 128v18" stroke="${calca}" stroke-width="15" stroke-linecap="round"/><path d="M26 155h20M54 155h20" stroke="#f4f4f8" stroke-width="8" stroke-linecap="round"/><path d="M24 160h52" stroke="#7d879b" stroke-width="3"/>`;
  else {
    s += `<path d="M62 126v32" stroke="${calca}" stroke-width="16"/><path d="M56 162h15" stroke="#f4f4f8" stroke-width="8" stroke-linecap="round"/>`;
    s += o.pc === 'pro' ? `<path d="M38 124v12" stroke="${calca}" stroke-width="16"/><path d="M38 138v6q-13 5-7 15 3 5 14 5" fill="none" stroke="#22252f" stroke-width="5" stroke-linecap="round"/><path d="M33 140h10" stroke="#7d879b" stroke-width="5"/>` : `<path d="M38 126v32" stroke="${calca}" stroke-width="16"/><path d="M29 162h15" stroke="#f4f4f8" stroke-width="8" stroke-linecap="round"/>`;
  }
  const P = o.pose, curto = o.pc === 'bra';
  let tr = '', fr = '';   // braços de trás e da frente
  if (P === 'V') { tr += (curto ? br('M26 93 17 82') : br('M26 93 9 66') + mao(7, 60)) + br('M74 93 91 66') + mao(93, 60); fr = flor(94, 46); }
  else if (P === 'f' || P === 'a') { tr += (curto ? br('M26 93 21 106') : br('M26 93 19 121') + mao(18, 127)) + br('M74 93 91 68') + mao(93, 62); if (P === 'f') fr = flor(94, 48); else fr = '<path d="M103 52l5-4M105 61h7M101 45l2-7" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>'; }
  else if (P === 'b') { tr += curto ? br('M26 93 21 106') : br('M26 93 19 113 38 122'); fr = br('M74 93 81 113 60 121') + mao(57, 121) + flor(57, 105); }
  else if (P === 'p') { tr += ''; fr = (curto ? br('M26 93 21 106') + br('M74 93 80 114 60 114') + mao(56, 113) : br('M26 93 20 114 42 112') + br('M74 93 80 114 58 112') + mao(47, 110) + mao(53, 110)) + '<path d="M40 98l-5-6M50 95v-8M60 98l5-6" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>'; }
  s = tr + s + `<path d="M22 100Q22 81 41 74 50 83 59 74 78 81 78 100L74 131Q50 136 26 131Z" fill="${c1}" stroke="#0002" stroke-width="1.5"/><path d="M50 82v51" stroke="${c2}" stroke-width="2.4"/><path d="M23.5 106q26 8 53 0l-1 8q-25 8-51 0z" fill="${c2}" opacity=".9"/>` + cabeca(p);
  if (o.pc === 'vis' && semente(p.first || '') % 3 === 0) s += '<path d="M27 39.500q23-4 46 0 2 8-3 12-5 3-13 1-5-1-7-5-2 4-7 5-8 2-13-1-5-4-3-12z" fill="#1d1d28"/><path d="M33 43l6-1M61 42l6 1" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".7"/>';
  if (o.med) { const m = MCOR[o.med]; s += `<path d="M40 77 50 103 60 77" fill="none" stroke="#e5484d" stroke-width="5" stroke-linejoin="round"/><path d="M40 77 50 103 60 77" fill="none" stroke="#fff" stroke-width="1.4"/><circle cx="50" cy="109" r="10" fill="${m[0]}" stroke="${m[1]}" stroke-width="2"/><path d="m50 102.500 2 4.300 4.700.6-3.400 3.300.8 4.600-4.100-2.200-4.100 2.200.8-4.600-3.400-3.300 4.700-.6z" fill="${m[1]}" opacity=".75"/>`; }
  if (o.cred) s += '<path d="M41 77 48 104M59 77 52 104" stroke="#2bb3a3" stroke-width="3"/><rect x="40" y="103" width="20" height="25" rx="3" fill="#fff" stroke="#0003"/><circle cx="50" cy="112" r="4.500" fill="#c9d2e3"/><path d="M44 121h12" stroke="#2bb3a3" stroke-width="3"/>';
  return s + fr;
};
const poe = (p, o, x, y, s) => `<g transform="translate(${(x - 50 * s).toFixed(1)} ${(y - 166 * s).toFixed(1)}) scale(${s})">${pessoa(p, o)}</g>`;
const torcida = (h, y0, n, cor) => { let s = ''; for (let r = 0; r < n; r++) for (let i = 0; i < 15; i++) { h = (h * 1103515245 + 12345) >>> 0; const t = (h >>> 8) % 100; if (t < 8) continue; s += `<circle cx="${(i * 24 + (r % 2 ? 12 : 0) + (t % 7) - 3)}" cy="${y0 + r * 17 + (t % 5)}" r="7" fill="${cor[t % cor.length]}"/>`; } return s; };
const MULT = ['#f3c9a5', '#c98a5a', '#7c4a2a', '#ffb3a7', '#a9d6c8', '#f7dc8f', '#b9c6ef'];
const fundo = (bg, h) => {
  if (bg === 'mar') return '<path d="M0 0h328v170H0z" fill="#9fdcf2"/><circle cx="278" cy="46" r="24" fill="#ffe28a"/><path d="M30 60q14-16 30 0 18-6 20 8H22q0-8 8-8zM170 34q10-12 22 0 14-4 16 6h-44q0-6 6-6z" fill="#fff" opacity=".9"/><path d="M0 150h328v70H0z" fill="#2f9fc4"/><path d="M0 170q20-9 41 0t41 0 41 0 41 0 41 0 41 0 41 0 41 0v50H0z" fill="#46b7d6"/><path d="M0 204q40-10 82 0t82 0 82 0 82 0v140H0z" fill="#f2d9a0"/>' + '<path d="M34 262l24-8M250 236l18 5M296 300l16-5" stroke="#dcbd7c" stroke-width="4" stroke-linecap="round"/>';
  if (bg === 'rua') return '<path d="M0 0h328v340H0z" fill="#ffd9b8"/><path d="M0 0h328v90H0z" fill="#ffc49a"/><path d="M10 176V96h36v80M58 176v-58h30v58M238 176V78h34v98M284 176v-66h34v66" fill="#e39b78"/><path d="M116 176q4-60-4-104M112 74q-22-10-32 8 18-8 32-8zM112 74q-10-20-30-16 20 4 30 16zM112 74q10-20 28-12-20 2-28 12zM112 74q22-8 30 10-14-10-30-10z" fill="#4d8f6a" stroke="#4d8f6a" stroke-width="5"/><path d="M0 172h328v168H0z" fill="#b9bdca"/><path d="M0 172q60 0 78 78H0zM328 172q-60 0-78 78h78z" fill="#d3d6df"/><path d="M0 172h42M328 172h-42" stroke="#6d7488" stroke-width="5"/><path d="M0 250h328" stroke="#a3a8b8" stroke-width="2"/>';
  if (bg === 'sal') return '<path d="M0 0h328v340H0z" fill="#355c50"/><path d="M0 0h328v14H0z" fill="#274840"/><path d="M22 30h64v120H22zM242 30h64v120h-64z" fill="#2c4d44"/><g fill="#24413a"><path d="M42 140h24l-4-14 2-40h5v-8h-6v-7h-4v7h-2v-7h-4v7h-2v-7h-4v7h-6v8h5l2 40z"/><path d="M262 140h24l-4-14 2-32q4-14-10-22-14 8-10 22l2 32z"/></g><path d="M0 206h328v134H0z" fill="#8a5a3a"/><path d="M0 232h328M0 262h328M0 296h328M60 206v26M180 206v26M120 232v30M250 232v30M40 262v34M200 262v34" stroke="#744a2f" stroke-width="2.500"/><path d="M0 196h328v10H0z" fill="#6a4329"/>';
  const cor = MULT; let s = `<path d="M0 0h328v340H0z" fill="${bg === 'pis' ? '#cfeaf3' : bg === 'pista' ? '#bfe3f7' : '#e4e0f2'}"/><path d="M0 62h328v106H0z" fill="${bg === 'pista' ? '#8f9bc0' : '#a79fc9'}"/>` + torcida(h, 78, 5, cor) + '<path d="M0 162h328v14H0z" fill="#5a5f7c"/>';
  if (bg === 'pis') s += '<path d="M0 176h328v164H0z" fill="#e9eef4"/><path d="M0 176h328v52H0z" fill="#39b2d8"/><path d="M0 190h328M0 208h328" stroke="#fff" stroke-width="3.500" stroke-dasharray="13 8"/><path d="M0 199h328" stroke="#ff7b6b" stroke-width="3.500" stroke-dasharray="13 8"/><path d="M0 228h328v8H0z" fill="#2c8fb0"/><path d="M0 262h328M0 296h328M54 236v104M110 236v104M218 236v104M274 236v104" stroke="#d3dbe5" stroke-width="2"/>';
  else if (bg === 'pista') s += '<path d="M0 176h328v164H0z" fill="#d9674a"/><path d="M0 176h328v22H0z" fill="#58b368"/><path d="M0 218h328M0 244h328M0 274h328M0 308h328" stroke="#fff" stroke-width="3"/>';
  else s += '<path d="M0 176h328v164H0z" fill="#e2b27a"/><path d="M0 200h328M0 228h328M0 260h328M0 296h328M70 176v24M210 176v24M130 200v28M280 200v28M50 228v32M190 228v32M110 260v36M260 260v36" stroke="#cc9a62" stroke-width="2.500"/>';
  return s;
};
const DEGR = [null, { x: 164, y: 234, c: ['#fff6d8', '#f3cf5b'] }, { x: 60, y: 254, c: ['#f3f5fa', '#c5cddb'] }, { x: 268, y: 266, c: ['#fbeee2', '#d9a272'] }];
const bloco = (l, nm, k) => { const d = DEGR[l], w = 104, x = d.x - 52; return `<path d="M${x} ${d.y}h${w}v${340 - d.y}h-${w}z" fill="${d.c[0]}"/><path d="M${x} ${d.y}h${w}v9h-${w}z" fill="${d.c[1]}"/><text x="${d.x}" y="${d.y + 41}" text-anchor="middle" font-size="31" font-weight="800" fill="${d.c[1]}">${l}</text><text x="${d.x}" y="${d.y + (l === 1 ? 66 : 59)}" text-anchor="middle" font-size="${nm.length > 10 ? 10 : 12.5}" font-weight="700" fill="#2d3242">${esc(nm.length > 14 ? nm.slice(0, 13) + '.' : nm)}</text>`; };
let UID = 0;
const eu = (G, j, H) => H ? { id: 'ob_h', first: H.f, g: H.g, age: j.a, av: j.av || H.av, bond: j.r <= 3 ? 95 : 62, traits: [], alive: true } : { id: 'me', first: G.me.first, g: G.me.g, age: j.a, av: j.av || G.me.av, hap: j.r <= 3 ? 95 : 62, traits: [] };
// H: herança { f nome, l sobrenome, g, av, k país }
const podio = (G, j, H) => {
  const e = D.ESP[j.m], nome = H ? H.f : G.me.first, sob = H ? H.l : G.me.last, k = H ? H.k : (j.k || patria(G)), h = semente(j.L + j.y), O = { k, pc: j.p }, dup = e.eqp === 2;
  const viz = (n, x) => ({ id: 'ob' + n[0] + x, first: n[0], g: n[2], age: 25, av: n[3], bond: x === 1 ? 95 : 85, alive: true });
  let s = fundo(j.v === 'pabe' ? 'mar' : e.bg, h), alt = '';
  const time = (g2, k2, l, x, y, z, sd) => { // equipe atrás, ou a dupla ao lado
    if (!e.eqp) return ''; const L = dup ? [[27, 1]] : [[-34, 0.86], [34, 0.86]]; return L.map((q, i) => { const n = 'c' + ((h >> i) % 97) + sd + i; return poe({ id: n, first: n, g: e.eqp && g2, age: 24, av: { skin: (h >> (i * 3 + l)) % 7, hair: (h >> (i + l)) % 5, style: (h >> (i * 2 + l)) % 6, eye: 0 }, bond: 90, alive: true }, { k: k2, med: l <= 3 ? l : 0, pose: dup ? 'b' : 'z', pc: j.p === 'cad' ? 'cad' : dup ? j.p : '' }, x + q[0] * z, y - (dup ? 0 : 7), 0.86 * z * q[1] * (dup ? 0.95 : 1)); }).join('');
  };
  const meG = H ? H.g : G.me.g;
  if (j.r <= 4 && j.n.length >= 2) {
    const q = j.r === 4, ord3 = [2, 3, 1], lug = {}; let i = 0; for (const l of [1, 2, 3]) lug[l] = l === j.r ? null : j.n[i++];
    const gente = l => { const n = lug[l], d = DEGR[l], x = d.x - (dup ? 24 : 0), z = dup ? 0.76 : 0.88; return time(n ? n[2] : meG, n ? n[1] : k, l, d.x, d.y + 2, 1, l + (n ? n[0] : 'eu')) + (n ? poe(viz(n, l), { k: n[1], pc: j.p, med: l, pose: ['', 'V', dup ? 'b' : 'f', 'b'][l] }, x, d.y + 2, z) : poe(eu(G, j, H), Object.assign({ med: l, pose: ['', 'V', dup ? 'b' : 'f', 'b'][l] }, O), x, d.y + 2, z)); };
    const cena = `<path d="M0 16h328" stroke="#59607a" stroke-width="3"/>` + [1, 2, 3].map(l => { const kk = lug[l] ? lug[l][1] : k, x = DEGR[l].x; return `<path d="M${x - 24} 16v${[0, 6, 14, 20][l]}M${x + 24} 16v${[0, 6, 14, 20][l]}" stroke="#59607a" stroke-width="1.500"/>${bandeira(kk, x - 27, [0, 20, 28, 34][l], 54)}`; }).join('') + ord3.map(l => bloco(l, lug[l] ? lug[l][0] : nome, 0)).join('') + ord3.map(gente).join('');
    if (q) { s += `<g transform="translate(-14 28) scale(.83)">${cena}</g>${poe(eu(G, j, H), Object.assign({ pose: 'p' }, O), 306, 366, 1.24)}`; alt = `Foto do pódio: ${j.n.map(n => n[0]).join(', ')} com as medalhas. No canto, cortad${meG === 'f' ? 'a' : 'o'} pela moldura, ${nome} bate palmas.`; }
    else { s += cena; if (j.r === 1) for (let t = 0, z = h; t < 22; t++) { z = (z * 1103515245 + 12345) >>> 0; s += `<rect x="${(z >>> 6) % 328}" y="${(z >>> 14) % 220}" width="5" height="8" rx="1" fill="${['#ff7b9c', '#ffd43b', '#4d7cfe', '#2bb3a3'][z >>> 9 & 3]}" transform="rotate(${(z >>> 4) % 90} ${(z >>> 6) % 328} ${(z >>> 14) % 220})"/>`; } alt = `Pódio desenhado: ${nome} no ${j.r}º degrau, com a medalha de ${MED[j.r]}. Ao lado, ${j.n.map(n => n[0]).join(' e ')}.`; }
  } else {
    s += `<path d="M0 0h328v46H0z" fill="#2bb3a3"/><text x="164" y="30" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">${esc(j.L.toUpperCase())} ${j.y}</text>${bandeira(k, 18, 62, 78)}` + [[70, 0.92, 'l'], [258, 0.92, 'r']].map((q, i) => { const n = 'd' + (h % 89) + i; return poe({ id: n, first: n, g: i ? 'f' : 'm', age: 26, av: { skin: (h >> i * 3) % 7, hair: (h >> i) % 5, style: (h >> i * 2) % 6, eye: i }, bond: 80, alive: true }, { k, pose: 'b2', cred: 1 }, q[0], 318, q[1]); }).join('') + poe(eu(G, j, H), Object.assign({ pose: 'a', cred: 1 }, O), 164, 336, 1.3);
    alt = `Retrato da delegação ${emL(j.L)}, ${j.y}: ${nome} acena, com a credencial no pescoço.`;
  }
  // o que as crianças fizeram no vidro
  if (j.z) s += j.r === 4 ? '<path d="M276 246q18 30 30 34 12-6 24-36" fill="none" stroke="#ffd42a" stroke-width="5" stroke-linecap="round"/><path d="M306 280q-17-1-17 15 1 17 18 16 17-2 15-18-2-14-18-13z" fill="#ffd42a88" stroke="#ffd42a" stroke-width="5"/><path d="M302 288l5-3v18" fill="none" stroke="#c99a00" stroke-width="3.500" stroke-linecap="round"/>' : `<g transform="translate(${DEGR[j.r] ? DEGR[j.r].x + 6 : 180} ${DEGR[j.r] ? DEGR[j.r].y - 52 : 220}) rotate(24)" fill="none" stroke="#6b3f22" stroke-width="2" opacity=".6"><ellipse rx="4" ry="6"/><ellipse rx="8" ry="11"/><ellipse rx="12" ry="16"/></g>`;
  const yy = (B.G && B.G.year) || j.y, vel = clamp((yy - j.y) / 160, 0, 0.3); if (vel > 0.04) s += `<path d="M0 0h328v340H0z" fill="#c8a05a" opacity="${vel.toFixed(2)}"/>`;
  const pl2 = j.r <= 3 ? MCOR[j.r] : ['#e9dcc3', '#8a6b45'], mold = j.r === 1 ? ['#8a5a2b', '#f3cf5b'] : j.r <= 3 ? ['#6f4a2c', '#d8c39a'] : ['#7a5638', '#c9ab7c'];
  const n1 = `${nome} ${sob || ''}`.trim(), n0 = j.p && e.cn && e.cn[j.p] ? e.cn[j.p] : j.v && e.pv ? e.pv[j.v][0] : e.n, n2 = `${j.r <= 3 ? ['', 'Ouro', 'Prata', 'Bronze'][j.r] : j.r <= 20 ? j.r + 'º lugar' : 'Delegação'}`;
  const f = "var(--f-t,'Trebuchet MS'),sans-serif", u = 'ob' + (++UID), pla = `${n0} · ${n2} · ${j.L}, ${j.y}`, tx = (y, z, t, w, c) => `<text x="180" y="${y}" text-anchor="middle" font-size="${z}" font-weight="${w}" fill="${c}"${t.length * z * 0.5 > 262 ? ' textLength="262" lengthAdjust="spacingAndGlyphs"' : ''}>${esc(t)}</text>`;
  return `<svg class="ob-svg" viewBox="0 0 360 440" role="img" aria-label="${esc(alt)}"><defs><linearGradient id="${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><rect width="360" height="440" rx="10" fill="${mold[0]}"/><rect x="7" y="7" width="346" height="426" rx="6" fill="none" stroke="${mold[1]}" stroke-width="3"/><g font-family="${f}"><svg x="16" y="16" width="328" height="340" viewBox="0 0 328 340">${s}<path d="M0 0h328v340H0z" fill="url(#${u})"/></svg><rect x="16" y="16" width="328" height="340" fill="none" stroke="#0003" stroke-width="2"/><rect x="34" y="367" width="292" height="56" rx="7" fill="${pl2[0]}" stroke="${pl2[1]}" stroke-width="2"/><circle cx="43" cy="376" r="2.400" fill="${pl2[1]}"/><circle cx="317" cy="376" r="2.400" fill="${pl2[1]}"/><circle cx="43" cy="414" r="2.400" fill="${pl2[1]}"/><circle cx="317" cy="414" r="2.400" fill="${pl2[1]}"/>${pla.length > 40 ? tx(385, n1.length > 24 ? 14 : 17, n1, 800, '#2d2418') + tx(401, 12, n0, 700, '#4a3b26') + tx(416, 12, `${n2} · ${j.L}, ${j.y}`, 700, '#4a3b26') : tx(391, n1.length > 24 ? 14 : 18, n1, 800, '#2d2418') + tx(411, 13, pla, 700, '#4a3b26')}</g></svg>`;
};
const rosto = (rv, G) => `<div class="ob-ro">${B.avatar({ id: 'ob_rv', first: rv.n, g: rv.g, age: clamp(rv.i + G.year, 14, 99), av: rv.av, bond: clamp(55 + rv.s * 5), alive: true })}</div>`;
OB.podio = podio;
OB.quadro = G => { const S = st(G), j = doQuadro(S); return j ? podio(G, j) : S && S.hr ? podio(G, S.hr.j, S.hr) : ''; };
const salvaQuadro = async (G, j, H) => {
  try {
    const s = podio(G, j, H).replace('<svg class="ob-svg" ', '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1320" '), img = new Image(), url = URL.createObjectURL(new Blob([s], { type: 'image/svg+xml;charset=utf-8' }));
    await new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = url; });
    const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1320; cv.getContext('2d').drawImage(img, 0, 0, 1080, 1320); URL.revokeObjectURL(url);
    if (await B.mandaImg(cv, 'podio-bobolife.png', 'Isto está na parede da sala, e a visita é obrigada a comentar.') === 'baixou') UI().toast('Quadro salvo.', '🖼️');
  } catch (e) { UI().toast('Não deu para salvar a imagem. O print funciona.', '📸'); }
};
const verQuadro = async (G, S, i, H) => {
  const j = H ? H.j : S.jg[i]; if (!j) return null; const at = S.fr && S.fr[0] === i, L = S.fr && S.fr[1] >= 0 ? D.LUGAR[S.fr[1]][1] : 'na sala, em cima da televisão';
  const k = await UI().modal({ plain: true, title: H ? 'O quadro da família' : at ? 'O quadro' : `Olimpíadas ${deSede(j.L)}`, html: `<div class="ob-fg">${podio(G, j, H)}</div>${H ? `<p class="ob-m">${esc(H.t)}</p>` : at ? `<p class="ob-m">${esc(TX(G, `Está ${L}.`, { c: S.c || S.ex }))}</p>` : ''}`, choices: [{ t: 'Fechar', cls: 'primary' }, { t: 'Salvar a imagem', cls: 'soft' }].concat(H || at ? [] : [{ t: 'Pôr este na parede', cls: 'soft' }]) });
  if (k === 1) await salvaQuadro(G, j, H); if (k === 2) { S.fr = [i, S.fr && S.fr[1] >= 0 ? S.fr[1] : 0]; return { t: 'Você trocou o quadro. Na parede ficou a marca do outro, mais clara.', icon: '🖼️', nolog: true, keep: true }; }
  return null;
};

// =====================================================================
// TELAS
// =====================================================================
const HAB = { xadrez: 'xadrez', nata: 'natacao', judo: 'luta', boxe: 'luta', gin: 'danca' };
// quem começa num esporte tendo pai, mãe ou avós atletas
const deCasa = c => {
  const h = B.deCasa ? B.deCasa('ob') : null, e0 = h && D.ESP[h.m]; if (!e0) return '';
  const P = c.pf.n, igual = h.m === c.m, eq = eqp(c), L = igual ? [
    `${P} leu o sobrenome na ficha duas vezes. Depois foi ao armário e voltou com ${eq} que era ${h.da}.`,
    `Na parede tem uma foto ${h.da} com a mesma cara de susto que você fez ao entrar.`,
    `No primeiro dia, três pessoas te chamaram de ${h.n}. Na segunda semana, só uma.`,
    `Você cresceu ouvindo a porta bater quando ${h.q} voltava do treino. Agora a porta é por sua conta.`,
    `${P} avisou que não ia comparar você com ${h.q}. Comparou antes do primeiro intervalo.`
  ] : [
    `${h.Q} era ${e0.d}. Em casa, a notícia foi recebida como mudança de religião.`,
    `Esperavam você ${e0.e}, como ${h.q}. Você preferiu passar vergonha num lugar novo.`,
    `Você queria um esporte em que ninguém conhecesse ${h.q}. ${P} perguntou o sobrenome e disse “ah”.`,
    `Você levou ${e0.eq} ${h.da} na mochila, para dar sorte. Não serve para nada aqui, e ninguém comentou.`
  ];
  if (h.md && igual) L.push(`A medalha ${h.da} está em casa, numa gaveta. Ninguém falou nela na aula, e todo mundo pensou.`, `“${h.fi[0].toUpperCase() + h.fi.slice(1)} de medalhista aquece igual aos outros”, disse ${P}, e mandou dar vinte voltas.`);
  return ' ' + B.freshPick('ob_decasa' + (igual ? 1 : 0), L);
};
const inicia = (G, m, pv, pf) => {
  const S = cria(G), e = D.ESP[m], a = G.me.age, x = S.ex, mesmo = x && x.m === m, hb = HAB[m] ? ((G.skills || {})[HAB[m]] || 0) : 0; if (e.pv && !pv) pv = PK(Object.keys(e.pv));
  const pc = S.dc && e.cl.includes(S.dc) ? S.dc : undefined, ms = a > e.fim - 4;
  let sk = clamp(8 + Math.max(0, a - 8) * 0.9, 8, 18) + hb / 8 + R(0, 5); if (mesmo) sk = Math.max(sk, ([22, 42, 60, 74][x.lv] || 20) - Math.min(26, (G.year - (x.y1 || G.year)) * 1.6)); sk = Math.min(sk, 78);
  const c = S.c = { m, y0: G.year, lv: 0, sk, fo: 0, tl: +clamp(0.82 + Math.random() * 0.34 + (B.trait('atleta') ? 0.12 : 0) + hb / 500 - Math.max(0, a - e.ini[1]) * 0.014, 0.6, 1.32).toFixed(3), pf: pf || (mesmo && x.pf ? x.pf : novoProf(G)) };
  if (pv) c.pv = pv; if (pc) c.pc = pc; if (ms) c.ms = 1; while (c.lv < (ms ? 1 : 3) && sk >= TETO[c.lv] + 2 && mesmo) c.lv++;
  if (e.eqp === 2) c.du = mesmo && x.du ? x.du : { n: B.freshName ? B.freshName(G.me.g, G.country) : B.firstName(G.me.g, G.country), g: G.me.g, am: 45 };
  S.pos = null; S.pd = 0;
  B.log(`Começou ${ms ? 'na turma dos veteranos ' + e.d : e.e}${c.pc ? ` (${classeCurta(c.pc).toLowerCase()})` : ''}, com ${c.pf.n}.${deCasa(c)}`);
  return c;
};
const idadeMin = m => D.ESP[m].ini[0];
const escolhe = async m => {
  const G = B.G, S = cria(G), e = D.ESP[m], P = novoProf(G); let pv = null; if (S.c) return null;
  if (e.pv) {
    const L = Object.keys(e.pv).filter(k => !(S.dc === 'cad' && k === 'pdis')), k = await UI().modal({ icon: e.ic, title: 'Qual prova?', plain: true, text: S.dc && e.cn && e.cn[S.dc] ? e.cn[S.dc] : e.n, choices: L.map(k => ({ t: e.pv[k][0], sub: e.pv[k][1], cls: 'soft' })).concat([{ t: 'Pensar melhor' }]) });
    if (k == null || !L[k]) return null; pv = L[k];
  }
  const pf = S.ex && S.ex.m === m && S.ex.pf ? S.ex.pf : P, X = ctx(G, { c: { m, pf } }), ms = G.me.age > e.fim - 4, J = D.JEITO[pf.j];
  const i = await UI().modal({ icon: e.ic, title: S.dc && e.cn && e.cn[S.dc] ? e.cn[S.dc] : e.n, plain: true, html: `<p>${esc(TX(G, `{P} dá aula ${e.lu}. ${J[0]}`, X))}</p><p class="ob-k">“${esc(J[1])}”</p>${ms ? '<p class="ob-m">Na sua idade é a turma dos veteranos: campeonatos de verdade, sem Olimpíadas. O lanche é melhor.</p>' : ''}`, choices: [{ t: 'Aparecer na primeira aula', cls: 'primary' }, { t: 'Ver outro esporte', cls: 'soft' }] });
  if (i !== 0) return null; inicia(G, m, pv, pf); const t = TX(G, FP('ini' + m, D.COMECO[m]), X);
  return { t, icon: e.ic, title: 'Primeira aula', nolog: true, keep: true, c: 'good' };
};
const itPara = (G, S) => S && S.dc ? { icon: D.CLASSE[S.dc][0], t: classeCurta(S.dc), s: 'Os esportes abaixo já estão na sua categoria', go: true, fn: () => UI().act(async () => { const i = await UI().modal({ plain: true, icon: D.CLASSE[S.dc][0], title: classeCurta(S.dc), text: D.PARA, choices: [{ t: 'Certo', cls: 'primary' }].concat(S.ac ? [] : [{ t: 'Mudar isso', cls: 'soft' }]) }); if (i === 1) { S.dc = undefined; delete S.dc; } return null; }) }
  : { icon: '🦽', t: 'Tenho uma deficiência', s: 'Mesmos jogos, mesma cidade, mesma medalha', go: true, fn: () => UI().act(async () => {
    const K = Object.keys(D.CLASSE), i = await UI().modal({ plain: true, icon: '🏅', title: 'É assim desde que você nasceu', text: D.PARA, choices: K.map(k => ({ t: D.CLASSE[k][1], cls: 'soft' })).concat([{ t: 'Deixar para lá' }]) });
    if (K[i]) cria(G).dc = K[i]; return null;
  }) };
const vEscolhe = () => {
  const G = B.G, S = st(G), a = G.me.age, dc = S && S.dc, it = [];
  it.push({ note: a <= 17 ? 'Escolha um esporte. Treino às cinco da manhã, campeonato no fim do ano, e a cada quatro anos, para meia dúzia, as Olimpíadas.' : 'Dá para começar em qualquer idade. Quem começa cedo pode chegar às Olimpíadas. Quem começa tarde chega ao lanche dos veteranos, que é melhor.' });
  for (const m of D.ORD) {
    const e = D.ESP[m], nao = dc && !e.cl.includes(dc), novo = a < idadeMin(m), tarde = a > e.fim - 4;
    it.push({ icon: e.ic, t: dc && e.cn && e.cn[dc] ? e.cn[dc] : e.n, s: novo ? `A partir dos ${idadeMin(m)} anos` : nao ? 'Os jogos ainda não abriram categoria para o seu caso' : e.g, r: tarde && !novo && !nao ? 'veteranos' : '', dis: novo || nao, go: true, fn: novo || nao ? null : () => UI().act(() => escolhe(m)) });
  }
  it.push({ h: 'Paradesporto' }, itPara(G, S));
  if (S && (S.jg.length || S.hr)) it.unshift(...itParede(G, S));
  return { title: 'Escolher um esporte', items: it };
};
const itParede = (G, S) => {
  const L = []; if (S.hr) L.push({ html: `<div class="ob-qd">${podio(G, S.hr.j, S.hr)}<span><b>O quadro de ${esc(S.hr.f)}</b>${esc(S.hr.t)}</span></div>` }, { icon: '🖼️', t: 'Ver de perto', s: `${S.hr.j.L}, ${S.hr.j.y}`, go: true, fn: () => UI().act(() => verQuadro(G, S, 0, S.hr)) });
  if (S.jg.length) { const i = S.fr ? S.fr[0] : 0, j = S.jg[i], n = S.jg.length; L.push({ icon: '🖼️', t: 'A sua parede', s: `${n === 1 ? 'Um quadro' : n + ' quadros'} · ${j.r <= 3 ? cap1(MED[j.r]) + ' ' + emL(j.L) : j.r === 4 ? 'aquele quarto lugar' : 'a delegação ' + emL(j.L)}`, go: true, fn: () => UI().push(vParede) }); }
  return L;
};
const vParede = () => {
  const G = B.G, S = st(G); if (!S) return { title: 'A parede', items: [{ empty: 'Só tem o prego.' }] };
  const it = [], j0 = doQuadro(S); if (j0) it.push({ html: `<div class="ob-fg">${podio(G, j0)}</div>` });
  S.jg.map((j, i) => [j, i]).reverse().forEach(([j, i]) => it.push({ icon: j.r <= 3 ? MIC[j.r] : j.r === 4 ? '🍃' : '🎽', t: `${j.L}, ${j.y}`, s: `${D.ESP[j.m].n} · ${j.r <= 3 ? MED[j.r] : j.r + 'º lugar'}${S.fr && S.fr[0] === i ? ' · na parede' : ''}`, go: true, fn: () => UI().act(() => verQuadro(G, S, i)) }));
  if (S.hr) it.push({ icon: '🖼️', t: `O quadro de ${S.hr.f}`, s: `${S.hr.j.L}, ${S.hr.j.y}`, go: true, fn: () => UI().act(() => verQuadro(G, S, 0, S.hr)) });
  return { title: 'A parede', items: it };
};
const FORMA = f => f >= 6 ? ['voando', 'up'] : f >= 2 ? ['boa', 'up'] : f > -2 ? ['normal', ''] : f > -6 ? ['pesada', 'dn'] : ['no gelo', 'dn'];
const VINC = b => b >= 85 ? 'é da família' : b >= 70 ? 'confia em você' : b >= 55 ? 'já sorriu uma vez' : b >= 35 ? 'está de olho' : 'anda decepcionad';
const cabecalho = (G, S, c) => {
  const e = E(c), n = faltam(G), L = sede(G.year + n), f = FORMA(c.fo), alvo = c.ms ? null : c.lv < 3 ? [TETO[c.lv], ['clube da cidade', 'circuito nacional', 'seleção'][c.lv]] : [74, 'nível de Olimpíadas'], foi = S.jg.some(j => j.y === G.year);
  const cd = c.ms ? '' : c.qu === G.year && !foi ? '<div class="ob-cd hj"><b>É</b><small>agora</small></div>' : n === 0 ? `<div class="ob-cd"><b>4</b><small>anos para<br>a próxima</small></div>` : `<div class="ob-cd${c.qu ? ' hj' : ''}"><b>${n}</b><small>${n === 1 ? 'ano' : 'anos'} para<br>${esc(paraL(L))}</small></div>`;
  return `<div class="ob-cab"><div class="ob-ic">${e.ic}</div><div class="ob-nm"><b>${esc(nomeEsp(c))}</b><small>${c.ms ? 'Turma dos veteranos' : D.NIVEL[c.lv]}${c.pc ? ' · ' + classeCurta(c.pc).toLowerCase() : ''}</small></div>${cd}</div>
<div class="ob-br" role="img" aria-label="Técnica ${Math.round(c.sk)} de 100${alvo ? `, ${alvo[1]} em ${alvo[0]}` : ''}"><span>Técnica</span><i><u style="width:${Math.round(c.sk)}%"></u>${alvo && alvo[0] > c.sk ? `<em style="left:${alvo[0]}%"></em>` : ''}</i><b>${Math.round(c.sk)}</b></div>
<div class="ob-sb"><span>${alvo && alvo[0] > c.sk ? `O risco marca: ${alvo[1]}` : c.ms ? 'Aqui ninguém corta ninguém' : c.lv >= 3 ? 'Você está entre os melhores do mundo' : 'Pronto para subir de turma'}</span><span class="${f[1]}">Forma ${f[0]}</span></div>`;
};
const vAtleta = () => {
  const G = B.G, S = st(G);
  if (parado(G)) return { title: 'Esporte', items: [{ empty: B.away() ? 'Aqui a gravidade não ajuda ninguém a treinar. Fica para a volta.' : 'O treino das cinco ficou do lado de fora.' }] };
  if (!S || !S.c) return S && (S.jg.length || S.pos || S.pd || (S.ex && S.ex.lv >= 2)) ? vDepois() : vEscolhe();
  const c = S.c, X = ctx(G, { c }), e = E(c), tr = travado(G, c), it = [], y = G.year, foi = S.jg.some(j => j.y === y), F = '✓';
  it.push({ html: cabecalho(G, S, c) });
  if (tr) it.push({ note: tr });
  if (c.qu === y && !foi && !tr) it.push({ icon: '✈️', t: `Embarcar para ${paraL(sede(y))}`, s: 'Vila dos atletas, rival e três decisões', hot: true, go: true, fn: () => UI().act(() => jogaJogos(G)) });
  if (c.qu === y + 1) it.push({ note: `🎽 A sua vaga nas Olimpíadas ${deSede(sede(y + 1))} está garantida. É no ano que vem.` });
  it.push({ h: 'Este ano' });
  const ft = c.ty === y, fc = c.cy === y, sel = ehSele(G, c);
  it.push({ icon: '⏰', t: 'Treinar', s: ft ? ['Foi pesado', 'Foi certinho', 'Foi leve, e a consciência também'][c.t] : 'Cinco da manhã, como sempre', r: ft ? F : '', dis: ft || !!tr, go: !ft, fn: ft || tr ? null : () => UI().act(() => treina(G).then(() => null)) });
  if (c.ju !== y) it.push({ icon: sel ? '🎟️' : '🏆', t: sel ? `Seletiva para ${paraL(sede(y + 1))}` : cap1(nomeTorneio(G, c)), s: fc ? 'Já foi, este ano' : sel ? 'Uma vaga, um lance. É hoje' : ft ? 'O campeonato do ano' : 'O campeonato do ano. Quem treina antes vai melhor', r: fc ? F : '', hot: sel && !fc, dis: fc || !!tr, go: !fc, fn: fc || tr ? null : () => UI().act(async () => { const r = await compete(G); return r && r.silencio ? null : r; }) });
  const sc = bastidor(G, S, c); if (sc) it.push({ icon: sc.i, t: TX(G, sc.t, X), s: 'Aconteceu esta semana', go: true, fn: () => UI().act(async () => { const r = await jogaBastidor(G); if (r && r.t) { const t = juntaTit(TX(G, sc.t, X), r.t); if (B.lgt) B.lgt(t, { k: 'ob' }); B.log(t, r.c); } return null; }) });
  it.push({ h: 'Gente' });
  const vb = VINC(c.pf.b) + (/ad$/.test(VINC(c.pf.b)) ? (c.pf.g === 'f' ? 'a' : 'o') : '');
  it.push({ icon: c.pf.g === 'f' ? '👩‍🏫' : '👨‍🏫', t: c.pf.n, s: `${c.pf.g === 'f' ? 'Professora' : 'Professor'} · ${vb}`, r: c.hy === y ? '' : 'conversar', go: true, fn: () => UI().act(() => cafe(G)) });
  if (c.du) it.push({ icon: '🤝', t: c.du.n, s: `Sua dupla · ${c.du.am >= 75 ? 'nem precisam mais falar' : c.du.am >= 45 ? 'brigam pouco' : 'discutem até no aquecimento'}` });
  itRival(G, S, it);
  it.push({ h: 'O resto' });
  if (G.me.age >= 16 && c.lv >= 1 && !c.ms && !tr) it.push({ icon: '🧳', t: 'Três semanas treinando fora', s: c.ey === y ? 'Já foi, este ano' : 'Num centro de treinamento no exterior', r: B.fmt(B.price(PRECO_EXT)), dis: c.ey === y, go: c.ey !== y, fn: c.ey === y ? null : () => UI().act(() => fora(G)) });
  it.push(...itParede(G, S));
  it.push({ icon: '📋', t: 'Como se chega lá', s: 'Vaga, idade, dinheiro', go: true, fn: () => UI().act(async () => { await UI().modal({ plain: true, icon: '📋', title: 'Como se chega lá', html: ajuda(G, S, c), choices: [{ t: 'Entendi', cls: 'primary' }] }); return null; }) });
  it.push({ icon: '🚪', t: 'Parar', s: `Largar ${e.n === 'Natação' || e.n === 'Ginástica' ? 'a' : 'o'} ${e.n.toLowerCase()}`, go: true, fn: () => UI().act(() => para(G)) });
  return { title: 'Atleta', items: it };
};
const ajuda = (G, S, c) => { const e = E(c), v = B.fmt(B.price(BOLSA[2])), w = B.fmt(B.price(BOLSA[3])); return `<ul class="ob-aj"><li>Treine e dispute o campeonato todo ano. A técnica leva você do bairro ao clube, ao circuito e à seleção.</li><li>A seletiva é no ano anterior às Olimpíadas. Só entra quem está no circuito ou na seleção.</li><li>${esc(cap1(e.e))} o auge vai dos ${e.pk[0]} aos ${e.pk[1]} anos, e a seleção aceita até os ${e.fim}. Depois existe a turma dos veteranos.</li><li>Bolsa: ${v} por ano no circuito e ${w} na seleção, a partir dos 16. Medalha dá prêmio. Quase ninguém enriquece.</li><li>Quase ninguém ganha ouro, também.</li></ul>`; };
const itRival = (G, S, it) => {
  const rv = S.rv; if (!rv) return; const q = temCarta(G, S);
  if (rv.id != null) { const p = B.npc(rv.id); if (!p || !p.alive) return; }
  it.push({ icon: '📮', t: `${rv.n}, ${rv.c in D.DPA ? D.DPA[rv.c] : ''}`, s: q ? 'Chegou uma carta' : rv.f === 'amor' ? 'Seu amor de quatro em quatro anos' : rv.d ? `Seu rival · ${rv.w[0]} a ${rv.w[1]}`.replace('Seu', rv.g === 'f' ? 'Sua' : 'Seu') : 'A aposta do jantar continua', hot: q, go: q, dis: !q, fn: q ? () => UI().act(() => carta(G).then(() => null)) : null });
};
const para = async G => {
  const S = st(G), c = S.c; if (!c) return null; const X = ctx(G, { c }), grande = c.lv >= 2 || S.jg.length;
  if (!await UI().confirm('Parar', TX(G, grande ? 'Parar mesmo? {P} vai fingir que já sabia.' : 'Largar {S}? {P} guarda a sua vaga por um tempo.', X), 'Parar', 'Continuar')) return null;
  const t = grande && !c.ms ? TX(G, D.ADEUS[c.m], X) + ' ' + TX(G, FP('adp', adeusP(G, c)), X) : TX(G, FP('ad0', D.ADEUS0), X);
  encerra(G, S); B.log(`Parou de competir ${D.ESP[S.ex.m].e} aos ${B.anos(G.me.age)}.`); if (grande) B.memory(`Despediu-se ${D.ESP[S.ex.m].d}`, '👋');
  return { t, icon: '👋', title: 'A última vez', nolog: true, keep: true };
};

// =====================================================================
// DEPOIS: a próxima geração, a madrugada na televisão, o galpão
// =====================================================================
const novoAluno = (G, S) => { const f = CH(0.5) ? 'f' : 'm', a = R(9, 13); S.pos.al = { n: B.freshName ? B.freshName(f, G.country) : B.firstName(f, G.country), g: f, a, y: G.year, p: R(14, 28), av: limpaAv(B.avGen()), ed: 0 }; return S.pos.al; };
const idAl = (G, al) => al.a + G.year - al.y;
const ctxP = (G, o) => { const S = st(G), X = ctx(G, Object.assign({ c: S.ex }, o)); if (S.pos && S.pos.al) X.v.JI = idAl(G, S.pos.al); return X; };
const comecaPos = async (G, k) => {
  const S = st(G), d = D.DEP[k]; if (!S || !S.ex) return null; const y0 = S.pos;
  S.pos = { k, y0: G.year, y: G.year, r: y0 && y0.r || [] }; if (k !== 'com') novoAluno(G, S); S.pd = 0; const X = ctxP(G);
  B.log(k === 'prof' ? `Abriu uma turma de ${D.ESP[S.ex.m].n.toLowerCase()}, às cinco da manhã.` : k === 'com' ? `Virou comentarista de ${D.ESP[S.ex.m].n.toLowerCase()}, de madrugada.` : `Abriu um projeto de ${D.ESP[S.ex.m].n.toLowerCase()} no bairro.`, 'good');
  return { t: TX(G, d.e, X) + (S.pos.al ? '\n\n' + TX(G, FP('alu', D.ALU.novo), X) : ''), icon: d.i, title: TX(G, d.n, X), nolog: true, keep: true, c: 'good' };
};
const anoPos = (G, S) => {
  const P = S.pos, y = G.year; if (parado(G)) return; if (y - 1 - P.y > 2) return;   // sem visita, a turma segue sem incomodar ninguém
  if (P.al && P.al.p < tetoAl(P.al)) P.al.p = clamp(P.al.p + 1.5);
  if (P.k !== 'proj') paga(G, B.price(P.k === 'com' ? 9000 : 7000)); else B.stat('karma', 1);
  corQuadro(G, S);
};
const TRAL = [
  ['Repetir o básico', 'até enjoar, e depois', 7, 1, ['{J} fez a mesma coisa duzentas vezes. Na ducentésima primeira fez diferente, melhor, e olhou para ver se você tinha visto.', 'Você disse "de novo". {J} disse "de novo?". Você ouviu a própria voz de trinta anos atrás e quase pediu desculpa.', 'Foi um mês só de base. {J} reclamou para o pai, para o cachorro e para o bebedouro. Depois parou de reclamar, porque estava dando certo.', 'Três meses no mesmo movimento. {J} já fazia dormindo, segundo a mãe, que quase levou um tapa.', '{J} perguntou para que servia aquilo. No sábado serviu.', 'Você corrigiu um dedo. {J} achou exagero. O dedo mudou tudo.']],
  ['Levar a um campeonato grande', 'para perder com gente boa', 10, 0.62, ['{J} perdeu na primeira rodada e fez uma lista do que precisa melhorar. A lista tem desenhos.', '{J} ganhou uma e perdeu a outra. Na volta dormiu no ônibus com a boca aberta e a medalha de participação na mão.', '{J} esqueceu a garrafa, a toalha e o medo. Só a garrafa fez falta.', '{J} terminou em sexto e ficou meia hora olhando o primeiro guardar o material.', 'Na hora de entrar, {J} procurou você na arquibancada. Achou, fez que sim com a cabeça e foi.'], ['{J} travou, chorou no ônibus e disse que ia largar. Largou por quatro dias.', 'Foi uma surra. {J} quis saber se acontecia com você. Você disse que sim, com datas.', '{J} entrou depressa, errou depressa e saiu devagar.', '{J} perdeu para alguém dois anos mais novo e passou a semana sem querer falar do assunto. Falou na sexta.']],
  ['Não falar de treino hoje', 'ir comer pastel', 4, 1, ['Vocês comeram pastel e {J} contou que o irmão vai embora, que tem prova de matemática e que tem medo de elevador. O treino do dia seguinte rendeu por três.', '{J} comeu quatro pastéis e perguntou se você era feliz quando competia. Você pediu mais um para pensar.', '{J} te ensinou um jogo de celular. Você perdeu onze vezes. Agora sabem {JJ:os dois|as duas} como é.', '{J} falou de uma pessoa da escola durante quarenta minutos. Você só fez uma pergunta, e era a certa.', 'Vocês foram ver o rio. {J} jogou pedra, você jogou pedra, e ninguém corrigiu o braço de ninguém.']]
];
// cada aluno tem um teto, que o jogador só descobre treinando
const tetoAl = al => 58 + semente(al.n + (al.y || 0)) % 41;
const treinaAluno = async G => {
  const S = st(G), P = S.pos, al = P && P.al; if (!al || al.ty === G.year) return null; const X = ctxP(G); P.y = G.year;
  return cartao({ html: `<div class="ob-rv"><div class="ob-ro">${B.avatar({ id: 'ob_al', first: al.n, g: al.g, age: idAl(G, al), av: al.av, bond: 80, alive: true })}</div><div><b>${esc(al.n)}</b><small>${B.anos(idAl(G, al))}</small></div></div><p>${esc(TX(G, (al.ty == null ? '' : FP('alq', D.ALUQ) + ' ') + 'O que {J} precisa este ano?', X))}</p>` }, TRAL.map((o, k) => ({ t: o[0], sub: o[1] + (o[3] < 1 ? ' · ' + seco(o[3]) : ''), fx: () => { al.ty = G.year; const ok = CH(o[3]), v0 = ok ? o[2] + R(0, 3) : 2, v = Math.max(1, Math.round(v0 * clamp((tetoAl(al) - al.p) / 32, 0.08, 1))); al.p = clamp(al.p + v); B.stat('hap', 3); return res(TX(G, FP('tal' + k + (ok ? 1 : 0), ok ? o[4] : o[5]), X), { ch: [[`🌱 ${al.n}`, v]], c: ok ? 'good' : '' }); } })));
};
const jogosAluno = async G => {
  const S = st(G), P = S.pos, al = P && P.al; if (!al || al.jy === G.year) return null; al.jy = G.year; P.y = G.year; al.ed = (al.ed || 0) + 1; const L = sede(G.year), m = S.ex.m; let X = ctxP(G, { L }), r = 9;
  await cartao({ icon: '🎟️', title: `Olimpíadas ${deSede(L)}`, html: `<p>${esc(TX(G, D.ALU.jogos[Math.min(al.ed, 3) - 1] || D.ALU.jogos[0], X))}</p><p class="ob-k">${esc(TX(G, 'Agora falta a final. {J} vem até a grade, sem ar, e olha para você. São quinze segundos.', X))}</p>` }, D.ALJ.map(o => ({
    t: TX(G, o[0], X), sub: ['é o que você tem', 'sem enfeite', 'se der, deu'][o[1] - 1], fx: () => {
      const ok = CH([0, 0.72, 0.55, 0.36][o[1]] + (al.p - 78) / 160), z = (al.p - 72) / 15 + (ok ? o[1] * 0.55 : -0.9) + gauss() * 1.1; r = z > 3.7 ? 1 : z > 3 ? 2 : z > 2.35 ? 3 : z > 1.8 ? 4 : R(5, 14);
      return res(TX(G, ok ? o[2] : o[3], X), { c: ok ? 'good' : 'bad' });
    }
  })));
  X.v.q = cap1(ord(r)); const j = { y: G.year, m, r, a: idAl(G, al), L, k: patria(G), n: vizinhos(Object.assign({}, G, { me: Object.assign({}, G.me, { g: al.g }) }), {}, { m }, r, 0) }, H = { f: al.n, l: '', g: al.g, av: al.av, k: patria(G) };
  X.v.q2 = ord(r); const t = TX(G, r <= 4 ? D.ALR[r] : FP('alr', D.ALR[9]), X); if (r <= 3) { if (UI().confetti) UI().confetti(90); B.memory(`Viu ${al.n}, da sua turma, ganhar ${['', 'o ouro', 'a prata', 'o bronze'][r]}`, MIC[r]); }
  B.stat('hap', r <= 3 ? 20 : 8); B.stat('karma', 4); P.r.push([al.n, G.year, r]); while (P.r.length > 4) P.r.shift(); if (r <= 3 && (!P.q || r < P.q.j.r)) P.q = { j, f: al.n, l: '', g: al.g, av: al.av, k: H.k, t: `${al.n} aprendeu com você.` };
  B.log(`${al.n}, da sua turma, ${r <= 3 ? `ganhou ${['', 'o OURO', 'a PRATA', 'o BRONZE'][r]}` : `ficou em ${ord(r)} lugar`} nas Olimpíadas ${deSede(L)}.`, r <= 3 ? 'good big' : 'good');
  return { t, nolog: true, keep: true, title: r <= 3 ? `${al.n}: ${MED[r]}` : `${al.n} ${emL(L)}`, c: 'good', html: `${r <= 4 ? `<div class="ob-fg">${podio(G, j, H)}</div>` : ''}<p>${esc(t)}</p>` };
};
const cenaPos = async G => { const S = st(G), P = S.pos; if (P.sy === G.year) return null; const L = D.CENAS2.filter(x => x.k === P.k && !S.vc.includes(x.id)); P.sy = G.year; P.y = G.year;
  if (!L.length || (S.vc.length > 3 && CH(0.4))) { if (S.vc.length > 5) S.vc.shift(); B.stat('hap', 3); if (P.al && P.al.p < tetoAl(P.al)) P.al.p = clamp(P.al.p + 1); return { t: TX(G, FP('cal' + P.k, D.CALMO[P.k]), ctxP(G)), icon: D.DEP[P.k].i, keep: true, nolog: true }; }
  const sc = PK(L); vaga(S.vc, sc.id, 30); const r = await cenaGente(G, S, sc, ctxP(G)); if (r && r.t) B.log(juntaTit(TX(G, sc.t, ctxP(G)), r.t), r.c); return null; };
const vDepois = () => {
  const G = B.G, S = st(G), it = [], x = S.ex, P = S.pos, X = x ? ctxP(G) : null, y = G.year;
  if (x) { const b = S.jg.slice().sort((a, b) => a.r - b.r)[0], anos = (x.y1 || y) - x.y0; it.push({ html: `<div class="ob-cab"><div class="ob-ic">${D.ESP[x.m].ic}</div><div class="ob-nm"><b>${esc(cap1(monta(`<${D.ESP[x.m].c}>`, { fe: G.me.g === 'f', gf: {}, v: {} })))}</b><small>${anos > 0 ? B.anos(anos) + ' de treino' : 'Passagem rápida'}${S.jg.length ? ` · ${pl(S.jg.length, 'edição', 'edições')} dos jogos` : ''}${b ? ` · ${b.r <= 3 ? 'melhor: ' + MED[b.r] : 'melhor: ' + b.r + 'º lugar'}` : ''}</small></div></div>` }); }
  if (S.pd && x) it.push({ icon: '👋', t: 'A última vez', s: `Fechar o ginásio com ${x.pf ? x.pf.n : 'a turma'}`, hot: true, go: true, fn: () => UI().act(() => { S.pd = 0; const X2 = ctx(G, { c: x }); B.memory(`Despediu-se ${D.ESP[x.m].d}`, '👋'); return { t: TX(G, D.ADEUS[x.m], X2) + '\n\n' + TX(G, FP('adp', adeusP(G, x)), X2), icon: '👋', title: 'A última vez', nolog: true, keep: true }; }) });
  if (P) {
    const al = P.al, ia = al ? idAl(G, al) : 0; if (al && (ia >= 34 || al.ed >= 3 || (ia > 24 && al.p < 66))) { const v = al.n; novoAluno(G, S); it.push({ note: `${v} foi cuidar da vida, com o que aprendeu. Chegou gente nova na turma.` }); }
    const A = P.al; it.push({ h: TX(G, D.DEP[P.k].n, X) });
    if (A && y % 4 === 0 && A.p >= 70 && idAl(G, A) >= 16 && A.jy !== y) it.push({ icon: '✈️', t: `${A.n} nas Olimpíadas`, s: `Você vai junto para ${paraL(sede(y))}`, hot: true, go: true, fn: () => UI().act(() => jogosAluno(G)) });
    if (P.sy !== y) it.push({ icon: D.DEP[P.k].i, t: P.k === 'com' ? (y % 4 === 0 ? `Comentar as Olimpíadas ${deSede(sede(y))}` : 'Entrar no ar') : P.k === 'prof' ? 'Abrir o ginásio' : 'Abrir o galpão', s: P.k === 'com' ? 'No meio da madrugada' : 'Às cinco da manhã', go: true, fn: () => UI().act(() => cenaPos(G)) });
    else it.push({ icon: D.DEP[P.k].i, t: P.k === 'com' ? 'Fora do ar' : 'Tudo fechado', s: 'Até o ano que vem', dis: true });
    if (A) it.push({ icon: idAl(G, A) >= 18 ? (A.g === 'f' ? '👩' : '👨') : A.g === 'f' ? '👧' : '👦', t: `${A.n}, ${B.anos(idAl(G, A))}`, s: A.p >= 88 ? 'Melhor do que você era' : A.p >= 70 ? 'Já é nível de Olimpíadas' : A.p >= 45 ? 'Está começando a dar trabalho' : 'Tropeça no próprio cadarço', r: A.ty === y ? '✓' : 'treinar', dis: A.ty === y, go: A.ty !== y, fn: A.ty === y ? null : () => UI().act(() => treinaAluno(G).then(() => null)) });
    if (P.r.length) it.push({ note: P.r.map(z => `${esc(z[0])}, ${z[1]}: ${z[2] <= 3 ? MED[z[2]] : z[2] + 'º lugar'}`).join(' · ') });
    if (P.q) it.push({ icon: '🖼️', t: `O quadro de ${P.q.f}`, s: `${P.q.j.L}, ${P.q.j.y} · ${MED[P.q.j.r]}`, go: true, fn: () => UI().act(() => verQuadro(G, S, 0, P.q)) });
    it.push({ icon: '🔑', t: 'Passar a chave adiante', s: 'E dormir até as sete', go: true, fn: () => UI().act(async () => { if (!await UI().confirm('Passar a chave', 'Alguém da turma fica com o apito e com o horário.', 'Entregar', 'Ficar')) return null; S.pd = 0; S.pos = null; return { t: 'Você entregou a chave. No dia seguinte acordou às quatro e quarenta, olhou para o teto e ficou ouvindo os ônibus.', icon: '🔑', keep: true }; }) });
  } else if (x && G.me.age >= 20 && G.me.age <= 85 && (x.lv >= 2 || S.jg.length)) {
    it.push({ h: 'E agora?' }); for (const k of ['prof', 'com', 'proj']) if (k !== 'com' || S.jg.length || x.lv >= 3) it.push({ icon: D.DEP[k].i, t: TX(G, D.DEP[k].n, X), s: TX(G, D.DEP[k].s, X), go: true, fn: () => UI().act(() => comecaPos(G, k)) });
  }
  if (S.rv) { const L = []; itRival(G, S, L); if (L.length) it.push({ h: 'De longe' }, ...L); }
  const W = itParede(G, S); if (W.length) it.push({ h: 'Guardado' }, ...W);
  if (!P) it.push({ h: 'De novo' }, { icon: '🎒', t: 'Voltar a treinar', s: x && G.me.age > D.ESP[x.m].fim - 4 ? 'Turma dos veteranos, ou outro esporte' : 'O mesmo esporte ou outro', go: true, fn: () => UI().push(vEscolhe) });
  return { title: x ? 'Depois do esporte' : 'Esporte', items: it };
};
OB.view = vAtleta;

const items0 = SP.items;
SP.items = () => {
  const L = items0(); try {
    const G = B.G, S = st(G), c = S && S.c; if (!G || G.me.age < 5) return L; let s = 'Judô, natação, skate, xadrez e mais oito', hot = false, t = 'Atleta';
    if (c) { t = `Atleta · ${E(c).n}`; const q = c.qu === G.year && !S.jg.some(j => j.y === G.year); hot = q || (ehSele(G, c) && c.cy !== G.year); s = q ? `Olimpíadas ${deSede(sede(G.year))}: é agora` : ehSele(G, c) && c.cy !== G.year ? 'Tem seletiva este ano' : `${c.ms ? 'Turma dos veteranos' : D.NIVEL[c.lv]} · com ${c.pf.n}`; }
    else if (S && S.pos) { t = `Atleta · ${TX(G, D.DEP[S.pos.k].n, { c: S.ex })}`; s = S.pos.al ? `${S.pos.al.n} já está na porta` : 'No ar às duas da manhã'; }
    else if (S && S.pd) { s = 'Falta fechar o ginásio'; }
    else if (S && (S.jg.length || S.hr)) s = S.jg.length ? 'Tem um quadro na parede' : `Tem um quadro de ${S.hr.f} na parede`;
    const it = { icon: c ? icE(c) : '🏅', t, s, go: true, hot, fn: () => UI().push(vAtleta) }, i = L.findIndex(x => x && x.icon === '⚽'), k = i >= 0 ? i + 1 : Math.max(0, L.findIndex(x => x && x.icon === '🎬')); L.splice(k, 0, it);
  } catch (e) { console.error('ob items', e); }
  return L;
};

// ---------- 🔫 a largada: reagir ao bip, sem queimar ----------
if (B.mini) B.mini.ob_largada = o => (B.m2 && B.m2.session ? B.m2.session('ob_largada', { fallback: 1, max: 40000 }, S => {
  o = o || {}; let fase = 0, t0 = 0, erro = 0, id = null;
  S.render(`<h3>${esc(o.title || 'A largada')}</h3><p class="sub">${esc(o.sub || 'Espere o verde e toque. Antes dele, queimou.')}</p><button type="button" class="ob-lg" aria-live="assertive"><b>Às suas marcas</b><small>toque para se posicionar</small></button>`);
  const b = S.q('.ob-lg'), diz = (t, s, k) => { b.className = 'ob-lg ' + (k || ''); b.innerHTML = `<b>${t}</b><small>${s}</small>`; };
  S.onQuit = () => 0;
  const prep = () => { fase = 1; diz('Prontos', 'espere o verde', 'p'); id = S.after(R(1300, 3400), () => { fase = 2; t0 = performance.now(); diz('JÁ!', 'agora', 'v'); id = S.after(1600, () => { fase = 3; S.report(0); S.finish(0, { icon: '🐢', title: 'Ficou na linha', text: 'O estádio inteiro largou. Você ainda estava pensando.', sound: 'bad' }); }); }); };
  const toca = () => {
    if (fase === 0) return prep();
    if (fase === 1) { S.cancel(id); if (erro++) { fase = 3; S.report(0); S.finish(0, { icon: '🚫', title: 'Queimou de novo', text: 'Dois tiros, duas pressas. O fiscal levantou o cartão com pena.', sound: 'bad' }); return; } fase = 0; diz('Queimou!', 'só pode uma vez. Toque para voltar', 'r'); return; }
    if (fase === 2) { S.cancel(id); fase = 3; const ms = Math.round(performance.now() - t0), q = ms < 290 ? 2 : ms < 480 ? 1 : 0; S.report(Math.max(0, 1000 - ms)); S.finish(q, { icon: ['🐢', '👟', '⚡'][q], title: `${dec(ms / 1000, 3)} s`, text: ['Saiu no eco.', 'Saiu junto com todo mundo.', 'Saiu antes do pensamento.'][q], sound: q ? 'good' : 'bad' }); }
  };
  S.tap(b, toca); S.onKey = e => (e.key === ' ' || e.key === 'Enter') ? (toca(), true) : false;
}) : Promise.resolve(1));

// =====================================================================
// HERANÇA, DESPEDIDA, CONQUISTAS, SONHO
// =====================================================================
B.on('newLife', (G, legacy, old) => {
  try {
    const S = legacy && old && old.ob; if (!S) return; const j = S.fr && S.jg && S.jg[S.fr[0]]; const h = j ? { j, f: old.me.first, l: old.me.last, g: old.me.g, av: j.av || limpaAv(old.me.av || {}), k: patria(old), t: '' } : S.hr; if (!h) return;
    if (j) h.t = j.r <= 3 ? `Veio com a casa, com o prego e com a história ${deSede(j.L)}.` : j.r === 4 ? `${old.me.first} é quem bate palmas, no canto. Ninguém na família deixa tirar da parede.` : `${old.me.first} é quem acena. Veio com a credencial colada atrás.`;
    G.ob = { v: 1, jg: [], vl: [], vc: [], vv: [], hr: h };
  } catch (e) { console.error('ob legado', e); }
}, 71);
B.on('year', G => { const S = G.ob; if (!S || !S.jg || !S.jg.length || S.c || G.evDone.ob_neto != null || G.me.age < 42 || parado(G) || !doQuadro(S) || !netoDe(G) || G._queue.length > 1 || !CH(0.4)) return; const e = EV('ob_neto'); let c = null; try { c = e.setup(G); } catch (er) { console.error('ob neto', er); } if (!c) return; G.evDone.ob_neto = G.me.age; const j = doQuadro(S); B.popup({ icon: '', title: e.title, html: `<div class="ob-fg sm">${podio(G, j)}</div><p>${esc(e.text(G, c))}</p>`, choices: B.wrapChoices(e, c), ev: e.id, ctx: c }); }, 92);
B.DEATH.push({ id: 'ob', order: 71, html: G => {
  const S = st(G); if (!S) return ''; const j = doQuadro(S), P = S.pos, al = P && P.r && P.r.slice().sort((a, b) => a[2] - b[2])[0]; if (!j) return '';
  const rp = S.rv && S.rv.id != null ? B.npc(S.rv.id) : null, vivo = !!(rp && rp.alive), n = S.jg.length, L = ['', 'a medalha de ouro', 'a medalha de prata', 'a medalha de bronze'], q = j.r <= 3 ? `${cap1(L[j.r])} ${deSede(j.L)} ficou na caixa de sapatos.${S.fr && S.jg[S.fr[0]] === j && [0, 1, 4].includes(S.fr[1]) ? ` A foto do pódio ficou ${D.LUGAR[S.fr[1]][1]}.` : ''}` : j.r === 4 ? `${cap1(emL(j.L))}, ficou em quarto. Quarto do mundo.` : `Esteve ${emL(j.L)}. Guardou a credencial.`;
  return `<div class="ob-dt"><div class="ob-fg mi">${podio(G, j)}</div><div><b>${esc(D.ESP[j.m].n)}, ${pl(n, 'edição', 'edições')} dos jogos</b><p>${esc(q)}</p>${S.rv && (S.rv.id == null || vivo) ? `<p>${vivo && S.rv.f === 'amor' && !/^ex/.test(rp.rel || '') ? `Dois agasalhos de países diferentes continuam na mesma gaveta, dobrados por ${esc(S.rv.n)}.` : vivo && S.rv.f === 'amigo' ? `${esc(S.rv.n)} veio ${esc(D.DPA[S.rv.c] || 'de longe')}, sentou na última fileira e deixou uma barrinha de cereal.` : `${esc(S.rv.n)}, ${esc(D.DPA[S.rv.c] || '')}, soube pela internet e ficou um tempo olhando para a parede.`}</p>` : ''}${al ? `<p>${esc(al[0])} aprendeu ${monta('com <ele|ela>', { fe: G.me.g === 'f', gf: {}, v: {} })} e ${al[2] <= 3 ? 'subiu ao pódio' : 'chegou aos jogos'} em ${al[1]}.</p>` : ''}</div></div>`;
} });
try {
  const ALL = B.sys.ach && B.sys.ach.ALL, S = () => (B.G && B.G.ob) || {}, J = () => S().jg || [];
  if (ALL) for (const [id, icon, n, d, chk] of [
    ['ob_jogos', '🎽', 'Credencial no pescoço', 'Dispute uma edição das Olimpíadas', () => J().length >= 1],
    ['ob_medalha', '🥉', 'No degrau', 'Ganhe uma medalha olímpica', () => J().some(j => j.r <= 3)],
    ['ob_ouro', '🥇', 'O hino inteiro', 'Ganhe o ouro nas Olimpíadas', () => J().some(j => j.r === 1)],
    ['ob_quarto', '🍃', 'Quarto do mundo', 'Fique em quarto lugar nas Olimpíadas', () => J().some(j => j.r === 4)],
    ['ob_quatro', '🗓️', 'De quatro em quatro', 'Dispute quatro edições das Olimpíadas', () => J().length >= 4],
    ['ob_rival', '🧥', 'Troca de agasalho', 'Faça as pazes com o rival de outro país', () => !!(S().rv && S().rv.id != null)],
    ['ob_aluno', '📋', 'De novo', 'Leve alguém da sua turma às Olimpíadas', () => !!(S().pos && (S().pos.r || []).length)],
    ['ob_lagosta', '🦞', 'A lagosta', 'Consiga o broche de lagosta na vila dos atletas', () => !!S().lag]
  ]) if (!ALL.some(x => x.id === id)) ALL.push({ id, icon, n, d, chk, death: false });
} catch (e) { console.error('ob ach', e); }
try { const DR = B.sys.dreams; if (DR && DR.LIST && !DR.LIST.some(d => d.id === 'ob_podio')) { DR.LIST.push({ id: 'ob_podio', icon: '🏅', n: 'Subir num pódio olímpico', chk: G => !!(G.ob && (G.ob.jg || []).some(j => j.r <= 3)) }); DR.MAXAGE.ob_podio = 24; } } catch (e) { console.error('ob sonho', e); }

B.css(`
.ob-fg{max-width:330px;margin:2px auto 12px}.ob-fg.sm{max-width:236px}.ob-fg.mi{width:128px;flex:none;margin:0}
.ob-svg{display:block;width:100%;height:auto;border-radius:9px;box-shadow:0 7px 18px -7px rgba(40,25,10,.55)}
.ob-r{margin:0 0 6px}.ob-k{font-weight:700;color:var(--tx2);font-size:14.5px;margin:0 0 9px}.ob-m{color:var(--tx2);font-size:15px;margin:8px 0}
.ob-ch{display:flex;flex-wrap:wrap;gap:5px;justify-content:center;margin:9px 0 0}.ob-ch span{font-size:12.5px;font-weight:800;padding:3px 9px;border-radius:99px;background:var(--bg2)}.ob-ch .up{color:var(--good)}.ob-ch .dn{color:var(--bad)}
.ob-hd{display:flex;justify-content:space-between;gap:10px;font-size:13px;font-weight:800;color:var(--tx2);border-bottom:2px solid var(--line);padding-bottom:6px;margin-bottom:9px;text-align:left}.ob-hd span:last-child{text-align:right}.ob-hd span:empty{display:none}.ob-hd:has(span:empty){justify-content:center}
.ob-pl{display:flex;justify-content:space-between;align-items:center;gap:10px;margin:9px 0;padding:8px 13px;border-radius:12px;background:var(--bg2);border-left:5px solid var(--tx2);font-size:15px;font-weight:700;text-align:left}.ob-pl b{font:700 16px var(--f-t);text-align:right}.ob-pl.V{border-color:var(--good)}.ob-pl.D{border-color:var(--bad)}
.ob-rv{display:flex;align-items:center;gap:12px;text-align:left;margin-bottom:10px}.ob-rv b{display:block;font:700 18px var(--f-t)}.ob-rv small{color:var(--tx2);font-weight:700;font-size:13px}.ob-ro{width:72px;height:72px;border-radius:20px;overflow:hidden;background:var(--bg2);flex:none}.ob-ro .av{width:100%;height:100%;display:block}
.ob-cab{display:flex;align-items:center;gap:12px;padding:4px 4px 10px}.ob-ic{width:58px;height:58px;border-radius:18px;background:var(--bg2);display:grid;place-items:center;font-size:32px;flex:none}.ob-nm{flex:1;min-width:0}.ob-nm b{display:block;font:700 18px/1.2 var(--f-t)}.ob-nm small{color:var(--tx2);font-weight:700;font-size:13.5px}
.ob-cd{flex:none;text-align:center;background:var(--bg2);border-radius:14px;padding:6px 10px;min-width:66px;max-width:96px}.ob-cd b{display:block;font:700 22px/1.05 var(--f-t)}.ob-cd small{display:block;font-size:11px;line-height:1.2;font-weight:800;color:var(--tx2)}.ob-cd.hj{background:var(--sun);color:var(--ink)}.ob-cd.hj small{color:var(--ink)}
.ob-br{display:grid;grid-template-columns:62px 1fr 26px;gap:8px;align-items:center;font-size:13px;font-weight:800;color:var(--tx2);padding:0 4px}.ob-br i{position:relative;display:block;height:12px;border-radius:99px;background:var(--bg2);border:1px solid var(--line)}.ob-br u{display:block;height:100%;border-radius:99px;background:var(--teal);text-decoration:none}.ob-br em{position:absolute;top:-4px;bottom:-4px;width:3px;margin-left:-1px;border-radius:2px;background:var(--tom)}.ob-br b{text-align:right;color:var(--tx)}
.ob-sb{display:flex;justify-content:space-between;gap:8px;font-size:12.5px;font-weight:700;color:var(--tx2);padding:5px 4px 4px}.ob-sb .up{color:var(--good)}.ob-sb .dn{color:var(--bad)}
.ob-aj{margin:0;padding-left:18px;text-align:left}.ob-aj li{margin:0 0 8px}
.ob-qd{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:10px;border-radius:16px;background:var(--card);border:1px solid var(--line);margin-bottom:8px;font-size:13.5px;color:var(--tx2);font-weight:600}.ob-qd .ob-svg{width:96px;flex:none}.ob-qd b{display:block;font:700 16px var(--f-t);color:var(--tx)}
.ob-dt{display:flex;gap:14px;align-items:center;text-align:left;width:100%;box-sizing:border-box;padding:12px 14px;border-radius:14px;background:rgba(255,255,255,.08)}.ob-dt>div:last-child{min-width:0;flex:1}.ob-dt p{margin:5px 0 0;font-size:14px}
.ob-lg{width:100%;min-height:210px;border-radius:20px;background:var(--bg2);color:var(--tx);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;touch-action:manipulation}.ob-lg b{font:700 30px var(--f-t)}.ob-lg small{font-weight:700;font-size:14px;opacity:.85}.ob-lg.p{background:#f2b705;color:#2d2418}.ob-lg.v{background:#17803f;color:#fff}.ob-lg.r{background:#d7263d;color:#fff}
`);
OB._t = { anoTeste: G => { const S = st(G); if (S && S.c) ano(G, S); }, st, inicia, jogaJogos, autoJogos, registra, chance, podio, sede, treina, compete, jogaBastidor, cafe, carta, cenaRival, vAtleta, vDepois, vEscolhe, vParede, BASE, corte, medalha, jogaLance, pSele, comecaPos, jogosAluno };
})();
