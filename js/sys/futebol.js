/* BoboLife — futebol de verdade: base, temporada jogável, contrato, seleção, segunda vida, álbum de figurinhas e o gol no rádio.
   Estado: G.ft (só existe para quem entrou no futebol). G.career.fb continua com os campos de sempre
   (tier, stage, club, goals, seasons, caps, titles, ballon), lidos por conquistas, jornal e time do coração.
   Textos em js/sys/futebol_cenas.js (B.ftD). Carregar depois de special.js e time.js, e antes de music.js. */
'use strict';
(function () {
const B = window.B;
const SP = B.sys.special, D = B.ftD;
const FT = B.sys.futebol = {};
const UI = () => B.ui;
const R = (a, b) => B.rand(a, b), CH = p => B.chance(p), PK = a => B.pick(a);
const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
const esc = s => B.esc(s);
const pl = (n, s, p) => `${B.num ? B.num(n) : n} ${n === 1 ? s : p}`;
const cap1 = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
const low1 = s => s ? s.charAt(0).toLowerCase() + s.slice(1) : s;
const vg = n => (Math.round(n * 10) / 10).toFixed(1).replace('.', ',');
const g = (m, f) => B.g(m, f);
const fem = (G = B.G) => G.me.g === 'f';
const fbOf = (G = B.G) => (G && G.career && G.career.fb) || null;
const EV = id => B.EVENTS.find(e => e.id === id);
const ageAt = (G, y) => y - G.birthYear;

// =====================================================================
// CLUBES
// =====================================================================
const CORES = { verde: '#1f8a4c', branco: '#ffffff', cinza: '#8a8f99', vermelho: '#d0312d', preto: '#1d1d1d', azul: '#2455b5', amarelo: '#ffc83d', marrom: '#6b4226', laranja: '#f07f2c', 'azul-celeste': '#6fb7e8', 'azul-marinho': '#17304f', 'amarelo-pequi': '#e9b824', 'verde-musgo': '#5b6b2f', mostarda: '#d9a514', vinho: '#7a1f3d', roxo: '#6a3fa0', dourado: '#d4a72c' };
const CLASS = { 'bobense|garoa': 'Clássico do Guarda-Chuva', 'bobofogo|regatas': 'Clássico do Fósforo Molhado', 'cruzeiro|paodequeijo': 'Clássico do Cafezinho', 'inter|tapetao': 'Clássico do Chimarrão', 'bobolandia|maracatu': 'Clássico do Frevo', 'acaraje|dende': 'Clássico do Tabuleiro', 'paysandobo|remelexo': 'Clássico do Açaí', 'pequi|vilanova': 'Clássico do Cerrado', 'pinhao|vina': 'Clássico da Geada', 'bobofc|ypiranguinha': 'Clássico da Várzea', 'plebeu|realbo': 'Clássico da Coroa' };
const TIM = () => (B.sys.time && B.sys.time.teams) || {};
const meuTime = G => { try { return B.sys.time && B.sys.time.team ? B.sys.time.team(G) || '' : ''; } catch (e) { return ''; } };
const DIV = { A: 2, B: 1, C: 0 };
const memo = {};
// { id, n nome, s curto, i ícone, a cor 1, b cor 2, k país, ci cidade, st estádio, t divisão, rv rival }
const club = FT.club = id => {
  if (memo[id]) return memo[id];
  const t = TIM()[id];
  let c = null;
  if (t) {
    const cs = t.cor.split(' e ');
    c = { id, n: t.n, s: t.s, i: t.i, a: CORES[cs[0]] || '#2455b5', b: CORES[cs[1]] || '#ffffff', k: t.bo ? 'BO' : 'BR', ci: t.c[0] || '', cs: t.c, st: t.st, t: DIV[(t.d0 || 'B')[0]], rv: t.rv, sz: t.sz };
  } else if (D.FORA[id]) {
    const x = D.FORA[id]; c = { id, n: x[0], s: x[1], i: x[2], a: x[3], b: x[4], k: x[5], ci: x[6], cs: [x[6]], st: 'Arena ' + x[1], t: x[7], rv: x[8] };
  } else if (/^[A-Z]{2}\d$/.test(id || '') && D.LOCAL[id.slice(0, 2)]) {
    const x = D.LOCAL[id.slice(0, 2)][+id[2]]; if (x) c = { id, n: x[1], s: x[2], i: x[3], a: x[4], b: x[5], k: id.slice(0, 2), ci: x[6], cs: [x[6]], st: 'Estádio de ' + x[6], t: x[0], rv: '' };
  } else if (/^[ezs]:/.test(id || '')) {   // sub-13, várzea e seleção de quem treina (js/sys/treinador.js)
    const n = id.slice(2), sl = id[0] === 's', e = id[0] === 'e', br = n === 'BR'; c = sl ? { id, n: 'Selecionado Nacional', s: 'Selecionado', i: (B.COUNTRIES[n] || {}).flag || '🏳️', a: br ? '#ffd23f' : '#2455b5', b: br ? '#1f8a4c' : '#ffffff', k: n, ci: '', cs: [], st: 'Estádio Nacional', t: 5, rv: '' } : { id, n, s: n, i: e ? '🧒' : '🥅', a: e ? '#f07f2c' : '#1f8a4c', b: '#ffffff', k: '', ci: '', cs: [], st: e ? 'campinho' : 'campo de terra', t: e ? -2 : -1, rv: '' };
  } else if (/^c:/.test(id || '')) {
    const n = id.slice(2); c = { id, n: 'Unidos de ' + n, s: 'Unidos de ' + n, i: '🏟️', a: '#66758c', b: '#ffffff', k: '', ci: n, cs: [n], st: 'Estádio Municipal', t: 1, rv: '' };
  } else if (/^v:/.test(id || '')) {   // clube de save antigo que não existe mais no registro
    const n = id.slice(2); c = { id, n, s: n, i: '⚽', a: '#2455b5', b: '#ffffff', k: 'BR', ci: '', cs: [], st: 'estádio', t: 1, rv: '' };
  }
  c = c || { id: 'v:', n: 'Bobo Futebol Clube', s: 'Bobo FC', i: '🃏', a: '#ffc83d', b: '#2455b5', k: 'BR', ci: '', cs: [], st: 'Campo do Bobão', t: 0, rv: '' };
  return (memo[id] = c);
};
const idDe = nome => {
  const T = TIM(), k = Object.keys(T).find(x => T[x].n === nome || T[x].s === nome); if (k) return k;
  const f = Object.keys(D.FORA).find(x => D.FORA[x][0] === nome || nome.startsWith(D.FORA[x][0])); if (f) return f;
  for (const c in D.LOCAL) { const i = D.LOCAL[c].findIndex(x => x[1] === nome); if (i >= 0) return c + i; }
  return 'v:' + nome;
};
// divisão em que o clube está hoje (a do time do coração segue o time do coração)
const divDe = (G, id) => {
  const S = G.ft || {}, c = club(id);
  if (S.dv && S.dv[id] != null) return S.dv[id];
  if (G.td && G.td.dv && G.td.dv[id] != null) return G.td.dv[id];
  if (id === meuTime(G) && G.tc && DIV[G.tc.d] != null) return DIV[G.tc.d];
  return c.t;
};
const doPais = (G, k) => {
  const T = TIM();
  if (k === 'BR') return Object.keys(T).filter(x => !T[x].bo);
  if (k === 'BO') return Object.keys(T).filter(x => T[x].bo);
  return (D.LOCAL[k] || []).map((x, i) => k + i).concat(Object.keys(D.FORA).filter(x => D.FORA[x][5] === k));
};
const patria = G => { const x = (G.flags && G.flags.tr_born) || G.country || 'BR'; return x; };
const nomeDiv = (G, S, f) => { const c = club(S.cid); return f.tier >= 3 ? SP.TIERS[f.tier].n : c.k === 'BR' || /^v:/.test(c.id) ? SP.TIERS[f.tier].n : ['terceira divisão', 'segunda divisão', 'primeira divisão'][f.tier]; };
// competições: [nome, artigo, código do time.js]
const comp = (G, S, f, y) => {
  const k = club(S.cid).k;
  if (f.tier >= 3) return { l: ['Superliga', 'a', 'b'], c: ['Liga dos Bobões', 'a', 'l'] };
  if (k === 'BO') return { l: ['Liga Real', 'a', 'b'], c: ['Taça da Coroa', 'a', 'c'] };
  if (k === 'BR') return { l: [['Série C', 'a'], ['Série B', 'a'], ['Bobrasileirão', 'o']][f.tier].concat('b'), c: f.tier === 2 && S.lib === y ? ['Libertabobos', 'a', 'l'] : ['Copa do Bobrasil', 'a', 'c'] };
  return { l: [['Terceira Liga', 'Segunda Liga', 'Liga Nacional'][f.tier] || 'Liga Nacional', 'a', 'b'], c: ['Copa Nacional', 'a', 'c'] };
};

// =====================================================================
// ESTADO
// =====================================================================
const NEED = [32, 46, 58, 70, 80];
const skT = G => (G.skills.futebol || 0) + (B.trait('atleta') ? 8 : 0);
// nome novo sem repetir quem já está na história (treinador, camisa 10, amigo do time...)
const nomeL = (gg, c) => {
  const S = B.G.ft || {}, t = [B.G.me.first, S.tm].concat([S.tec, S.dez, S.pro, S.v2 && S.v2.jo].map(x => x && x.n), S.s && S.s.tm, S.nvn); let n = '';
  for (let i = 0; i < 14; i++) { n = B.freshName(gg, B.COUNTRIES[c] ? c : 'BR'); if (!t.includes(n)) break; }
  return n;
};
const novoTec = (G, S) => {
  const ks = Object.keys(D.TEC).filter(k => !S.tec || k !== S.tec.t), gg = CH(fem(G) ? 0.5 : 0.15) ? 'f' : 'm';
  S.tec = { n: nomeL(gg, S.cid && CH(0.7) ? club(S.cid).k : 'BR'), g: gg, t: PK(ks), y: G.year }; S.mor = 50;
};
const tecN = S => { const t = D.TEC[S.tec.t] || D.TEC.pai; return t.n.split('|')[S.tec.g === 'f' ? 1 : 0]; };
const novoDez = (G, S) => { S.dez = { n: nomeL(G.me.g, B.COUNTRIES[patria(G)] ? patria(G) : 'BR'), b: 40, c: 0, y: G.year }; };
const amigo = (G, S) => { const p = S.ami != null ? B.npc(S.ami) : null; return p && p.alive ? p : null; };
const NUMS = { gol: [1, 12, 1], zag: [3, 4, 13, 33], lat: [2, 6, 22], mei: [8, 5, 20, 28], ata: [9, 11, 7, 19, 99] };
const cria = (G, pos) => {
  const S = G.ft = Object.assign({ v: 1 }, G.ft || {});
  S.pos = pos || S.pos || 'ata';
  S.est = S.est || { R: 0, A: 0, F: 0, T: 0 };
  S.un = S.un || []; S.vs = S.vs || []; S.vl = S.vl || []; S.hs = S.hs || []; S.fig = S.fig || [];
  S.tor = S.tor ?? 50; S.mor = S.mor ?? 50; S.fis = S.fis ?? 10; S.j = S.j || 0; S.a = S.a || 0; S.cs = S.cs || 0;
  S.num = S.num || PK(NUMS[S.pos]); S.ape = S.ape || PK(D.APELIDO); S.nt = S.nt || 6.4;
  if (!S.tec) novoTec(G, S);
  if (!S.dez) novoDez(G, S);
  return S;
};
// save da versão 9 no meio da carreira: monta o estado a partir do que ele tinha
const st = (G = B.G) => {
  const f = fbOf(G); if (!f) return G.ft && G.ft.pos ? G.ft : null;
  let S = G.ft;
  if (S && S.pos && S.cid) { S.pr = S.pr || []; return S; }
  S = cria(G, S && S.pos); S.pr = S.pr || [];
  if (!S.cid) {
    S.cid = idDe(f.club || 'Bobo Futebol Clube');
    if (f.stage !== 'base') {
      S.y = S.pg = G.year; S.ini = G.year - (f.seasons || 0);
      S.j = Math.round((f.seasons || 0) * 31);
      S.con = { ate: G.year + R(1, 2), sal: SP.TIERS[f.tier].sal };
      S.cl = { a: G.year - Math.min(2, f.seasons || 0), j: 0, g: 0, ti: 0 };
      if (f.goals > 0 && !S.gb) golSim(G, S, f, G.year - Math.max(0, Math.min((f.seasons || 1) - 1, R(0, 4))));
      cola(G, S, f.stage === 'aposentado' ? 'des' : f.tier >= 2 ? 'cra' : 'est');
      if (f.caps) cola(G, S, 'sel');
      if (f.ballon) cola(G, S, 'ouro');
      if (G.flags.worldCup) cola(G, S, 'mun');
    } else { S.y = G.year; cola(G, S, 'base'); }
  }
  return S;
};
FT.st = st;
// machucado agora, ou com a temporada perdida contada neste ano do diário (a que o jogo simula sai no ano seguinte)
FT.machucado = G => { const S = G.ft, r = S && S.r; return !!S && !!(G.career.fb && G.career.fb.stage === 'pro') && !!(S.les || (S.s && S.s.fora) || (r && r.fo && (r.y === G.year || (r.y === G.year - 1 && S.pl !== r.y)))); };
const nk = (G, S) => S.nk || G.me.first;
const marca = S => { const e = S.est, k = Object.keys(e).sort((x, y) => e[y] - e[x])[0]; return e[k] >= 5 && e[k] >= 1.2 * Object.keys(e).filter(x => x !== k).reduce((m, x) => Math.max(m, e[x]), 0) ? k : ''; };
const foraDeCasa = G => patria(G) !== G.country;
const longe = G => !!G.prison || B.away();
const once = (S, id) => S.un.includes(id);
const vi = (L, id, n) => { L.push(id); while (L.length > n) L.shift(); };

// =====================================================================
// TEXTO
// =====================================================================
const monta = (s, X) => String(s)
  .replace(/<([^<>|]*)\|([^<>|]*)>/g, (m, a, b) => X.fe ? b : a)
  .replace(/\{(\w+):([^{}|]*)\|([^{}|]*)\}/g, (m, k, a, b) => X.gf[k] ? b : a)
  .replace(/\{(\w+)\}/g, (m, k, off, str) => {
    let v = X.v[k]; if (v == null) return '';
    if (/^(MAE|PAI|FAM|CIDA|aCIDA)$/.test(k) && (off === 0 || /(^|[^.])[.!?]"?\s$/.test(str.slice(Math.max(0, off - 4), off)))) v = cap1(v);
    return v;
  });
const artig = (o, n, m) => m === '' ? n : m + ' ' + n;
const forma = (n, a) => ({ o: (a ? a + ' ' : '') + n, d: (a ? 'd' + a + ' ' : 'de ') + n, n: (a ? 'n' + a + ' ' : 'em ') + n, a: (a === 'a' ? 'à ' : a === 'o' ? 'ao ' : 'a ') + n });
const familia = G => { const p = B.npcs(['pai']).find(x => !x.away), m = B.npcs(['mae']).find(x => !x.away); return { pai: p, mae: m }; };
const NUMX = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'];
const extenso = n => n < 20 ? NUMX[n] : n < 100 ? ['vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'][Math.floor(n / 10) - 2] + (n % 10 ? ' e ' + NUMX[n % 10] : '') : String(n);
const exc = S => { const L = S.hs.filter(h => h.c !== (S.v2 || {}).cid && h.j > 0).sort((x, y) => y.j - x.j)[0]; return L ? 'o ' + club(L.c).s : ''; };
const ctx = (G, o = {}) => {
  const S = st(G) || G.ft || {}, f = fbOf(G) || {}, me = S.cid ? club(S.cid) : null, am = amigo(G, S), fm = familia(G);
  const op = o.op || null, cop = o.copa || null, tm = (cop && cop.tm) || (S.s && S.s.tm) || S.tm || (S.cid ? (S.tm = nomeL(G.me.g, G.country)) : 'Lito');
  const fam = fm.mae || fm.pai, gr = fm.pai || fm.mae, br = patria(G) === 'BR';
  const c0 = cop ? forma('seleção', 'a') : me ? forma(me.s, 'o') : forma('time', 'o');
  const r0 = op ? (Array.isArray(op) ? forma(op[0], op[1]) : forma(op.s, 'o')) : forma('adversário', 'o');
  const tn = cop ? cop.tn : S.tec ? S.tec.n : 'o treinador';
  const junto = am && !cop && (S.amj || f.stage !== 'pro');
  const X = {
    G, f, S, a: G.me.age, w: o.w ?? 0, op, copa: cop, fe: fem(G), ami: junto ? am : null, mae: fam, pai: gr,
    exterior: foraDeCasa(G), escola: !!(B.inSchool && B.inSchool()), semAmigo: !am && f.stage !== 'aposentado' && !once(S, 'quarto') && !once(S, 'corte'),
    quaseSel: S.qs === G.year && f.called !== G.year && S.sv !== G.year - 1, v2: S.v2 || {},
    gf: { T: cop ? false : !!(S.tec && S.tec.g === 'f'), MAE: !!(fam && fam.g === 'f'), PAI: !!(gr && gr.g === 'f'), J: !!(S.v2 && S.v2.jo && S.v2.jo.g === 'f') },
    v: {
      N: nk(G, S), A: junto ? am.first : tm, AD: cap1(extenso(Math.max(2, G.year - ((S.dez && S.dez.y) || S.ini || G.year - 2)))) + ' anos', EXC: S.v2 && S.hs && S.hs.length ? exc(S) : '', D: S.dez ? S.dez.n : 'Tonico', T: tn, m: o.m || 80,
      c: cop ? 'seleção' : me ? me.s : 'time', oc: c0.o, dc: c0.d, nc: c0.n, ac: c0.a, Oc: cap1(c0.o),
      r: op ? (Array.isArray(op) ? op[0] : op.s) : 'adversário', or: r0.o, dr: r0.d, nr: r0.n, ar: r0.a, Or: cap1(r0.o),
      MAE: fam ? (fam.g === 'f' ? 'sua mãe' : 'seu pai') : 'sua família', PAI: gr ? (gr.g === 'f' ? 'sua mãe' : 'seu pai') : 'seu tio', dPAI: gr ? (gr.g === 'f' ? 'da sua mãe' : 'do seu pai') : 'do seu tio',
      CIDA: br ? 'a Dona Cida' : 'a senhora que benze', aCIDA: br ? (foraDeCasa(G) ? 'a Dona Cida por vídeo' : 'a Dona Cida') : 'uma senhora do bairro', dCIDA: br ? 'da Dona Cida' : 'de uma senhora do bairro',
      APE: S.ape, PRI: G.me.first, SOB: G.me.last, NOV: S.pro ? S.pro.n : S.nvn || 'Juninho', PFN: S.pf ? S.pf.n : '',
      J: S.v2 && S.v2.jo ? S.v2.jo.n : '', JI: S.v2 && S.v2.jo ? S.v2.jo.a : '',
      CAB: G.me.age >= 33 ? 'O diretor comentou que a luz vai "ajudar com o resto".' : 'O diretor chamou o seu cabelo de "matéria-prima".',
      EX: o.ex || '', FAM: o.fam || '', L: o.les != null ? D.LESAO.t[o.les] : ''
    }
  };
  X.v = Object.assign(X.v, o.v || {});
  X.v_ = X.v; if (S.v2) X.v.bor = undefined;
  // as cenas da segunda vida leem X.v como estado: junta os dois
  if (S.v2) for (const k of ['bor', 'jo']) if (X.v[k] === undefined) X.v[k] = S.v2[k];
  return X;
};
const TX = (s, X) => monta(s, X);

// =====================================================================
// CENA: um cartão com três escolhas. Funciona na tela real (o resultado aparece no mesmo cartão) e nos testes
// =====================================================================
const cartao = async (def, ops) => {
  let done = null;
  const roda = async k => { if (done) return done; await null; if (done) return done; const r = await ops[k].fx(); done = r || { t: '' }; return done; };
  const i = await UI().modal(Object.assign({ plain: true }, def, {
    choices: ops.map((o, k) => ({ t: o.t, sub: o.sub, cls: 'soft', fx: () => (o.as ? roda(k) : (() => { const r = o.fx(); done = r || { t: '' }; return Object.assign({ nolog: true }, done); })()) }))
  }));
  if (!done && ops[i]) await roda(i);
  return done;
};
const chips = L => { const l = L.filter(Boolean); return l.length ? `<p class="ft-ch">${l.map(x => `<span class="${x[1] > 0 ? 'up' : 'dn'}">${esc(x[0])} ${x[1] > 0 ? '+' : '−'}${Math.abs(x[1])}</span>`).join('')}</p>` : ''; };
const res = (t, o = {}) => Object.assign({ t: o.pl ? `${t} (${o.pl})` : t, html: `<p class="ft-r">${esc(t)}</p>${o.ex || ''}${o.ch ? chips(o.ch) : ''}`, c: o.c || '', nolog: true, icon: o.icon, title: o.title }, {});
const seco = p => p >= 0.75 ? 'quase certo' : p >= 0.6 ? 'boa chance' : p >= 0.45 ? 'meio a meio' : p >= 0.3 ? 'arriscado' : 'loucura';

// efeitos comuns dos bastidores
const paga = (G, v) => { v = Math.round(v); if (v > 0) SP.starEarn(v); else if (v < 0) B.money(v); return v; };
const salAno = (G, S, f) => B.price((S.con && S.con.sal) || SP.TIERS[f.tier || 0].sal);
const efe = (G, S, e, X) => {
  const ch = []; if (!e) return ch;
  const f = fbOf(G) || { tier: 0 };
  if (e.tor) { const o = S.tor; S.tor = clamp(S.tor + e.tor); if (S.tor !== o) ch.push(['📣 torcida', S.tor - o]); }
  if (e.mor && !(X && X.copa)) { const o = S.mor; S.mor = clamp(S.mor + e.mor); if (S.mor !== o) ch.push(['📋 treinador', S.mor - o]); }
  if (e.dez && S.dez) S.dez.b = clamp(S.dez.b + e.dez);
  if (e.ami && X && X.ami) { B.bond(X.ami, e.ami); ch.push(['🫂 amizade', e.ami]); }
  if (e.hap) { B.stat('hap', e.hap); ch.push(['🙂 felicidade', e.hap]); }
  if (e.hea) { B.stat('hea', e.hea); ch.push(['❤️ saúde', e.hea]); }
  if (e.int) B.stat('int', e.int);
  if (e.kar) B.stat('karma', e.kar);
  if (e.fama) B.fame(e.fama);
  if (e.sk) { B.skill('futebol', e.sk); ch.push([e.sk > 0 ? '⚽ futebol' : '⚽ futebol', e.sk]); }
  if (e.fis) { S.fis = clamp(S.fis + e.fis); ch.push(['🥵 cansaço', e.fis]); }
  if (e.sal) { const v = paga(G, salAno(G, S, f) * e.sal); if (v) ch.push(['💰', 0]); }
  if (e.din) paga(G, B.price(e.din));
  if (e.ligue && X && X.mae) B.bond(X.mae, 10);
  if (e.e) S.est[e.e] = (S.est[e.e] || 0) + 1;
  if (e.fn && ACAO[e.fn]) ACAO[e.fn](G, S, X);
  return ch.filter(x => x[1]);
};
const ACAO = {
  amigo: (G, S, X) => { if (amigo(G, S)) return; const p = B.newNpc({ rel: 'amigo', first: X.v.A, g: G.me.g, age: Math.max(12, G.me.age + R(-2, 2)), bond: R(66, 80) }); p.job = G.me.age >= 16 ? g('jogador de futebol', 'jogadora de futebol') : ''; S.ami = p.id; S.amj = 1; if (S.un.indexOf('quarto') < 0) S.un.push('quarto'); B.memory(`Ficou ${g('amigo', 'amiga')} de ${p.first} no alojamento`, '🫂', p.id); },
  zaga: (G, S) => { S.pos = 'zag'; S.rec = 1; S.num = PK(NUMS.zag); },
  patC: (G, S) => { S.pat = 'C'; }, patP: (G, S) => { S.pat = 'P'; }, patN: (G, S) => { S.pat = 'N'; },
  apoD: (G, S) => { S.apo = 1; B.memory('Denunciou um esquema de apostas', '⚖️'); }, apoN: (G, S) => { S.apo = 1; }, apoS: (G, S) => { S.apo = 2; S.apy = G.year; },
  lin: (G, S) => { S.lin = 1; }, casa: (G, S) => { S.cas = 1; }, jura: (G, S) => { S.jur = G.year; }, valor: (G, S) => { S.val = G.year; },
  capitao: (G, S) => { S.cap = S.cid; B.memory(`Virou ${g('capitão', 'capitã')} do ${club(S.cid).s}`, '🎖️'); },
  novS: (G, S, X) => { S.pro = { n: X.v.NOV, b: 2, y: G.year }; }, novM: (G, S, X) => { S.pro = { n: X.v.NOV, b: 1, y: G.year }; }, novN: (G, S, X) => { S.pro = { n: X.v.NOV, b: 0, y: G.year }; },
  nonato: (G, S) => { S.ron = 1; }, lembra: (G, S) => { S.lem = 1; },
  gomides: (G, S) => { S.emp = 'g'; }, famAg: (G, S) => { S.emp = 'f'; },
  nkA: (G, S) => { S.nk = S.ape; }, nkP: (G, S) => { S.nk = G.me.first; }, nkS: (G, S) => { S.nk = G.me.last; },
  taca: (G, S) => { S.tac = (S.tac || 0) + 1; },
  bor1: (G, S) => { S.v2.bor = 'Aí tem que ter chuteira!'; }, bor2: (G, S) => { S.v2.bor = 'Isso minha avó domina de costas.'; }, bor3: (G, S) => { S.v2.bor = 'Calma. Calma. Agora pode.'; }
};
const custo = (G, S, f, e) => (e && e.sal < 0 ? -e.sal * salAno(G, S, f) : 0) + (e && e.din < 0 ? -B.price(e.din) : 0);
// cena de gente (bastidores e base)
const cenaGente = async (G, S, sc, X, kick) => {
  const f = fbOf(G) || { tier: 0 };
  const L = sc.o.filter(o => custo(G, S, f, o[3]) <= (G.money || 0) || !custo(G, S, f, o[3]));
  const ops = (L.length >= 2 ? L : sc.o).map(o => ({
    t: TX(o[0], X), sub: TX(o[1], X) + (o[2] < 1 ? ' · ' + seco(o[2]) : ''),
    fx: () => { const ok = CH(o[2]), e = ok ? o[3] : o[5] || {}, ch = efe(G, S, e, X); return res(TX(ok ? o[4] : o[6], X), { ch, c: ok ? 'good' : 'bad' }); }
  }));
  return cartao({ icon: sc.i, title: TX(sc.t, X), html: `${kick ? `<p class="ft-k">${esc(kick)}</p>` : ''}<p>${esc(TX(sc.x, X))}</p>` }, ops);
};
const tira = (pool, S, k, n) => {   // sorteia uma cena evitando as últimas vistas
  const L = S[k], fresco = pool.filter(x => !L.includes(x.id));
  const pr = fresco.filter(x => x.pri), base = pr.length ? pr : fresco.length ? fresco : pool.slice().sort((a, b) => L.lastIndexOf(a.id) - L.lastIndexOf(b.id)).slice(0, 3);
  const sc = PK(base.length ? base : pool); if (sc) vi(L, sc.id, n); return sc;
};

// =====================================================================
// A TEMPORADA
// s = { y, i, m:[{ k, r, w, t, id, q:[a,b], v:'V'|'E'|'D', x }], cam, nt, g, a, cs, tm }
// k: les · liga · cls · gente · copa · copa2 · fim (sub: tit ace que meio)
// =====================================================================
const adversarios = (G, S, f) => {
  const me = club(S.cid);
  if (f.tier >= 3) return Object.keys(D.FORA).filter(x => D.FORA[x][7] >= 3 && x !== S.cid);
  if (me.k === 'BR' || me.k === 'BO' || /^v:/.test(S.cid)) { const L = doPais(G, me.k === 'BO' ? 'BO' : 'BR').filter(x => x !== S.cid), mesma = L.filter(x => Math.abs(divDe(G, x) - f.tier) === 0); return mesma.length >= 3 ? mesma : L; }
  const c = B.COUNTRIES[me.k]; return doPais(G, me.k).filter(x => x !== S.cid).concat((c ? c.cities : []).filter(x => x !== me.ci).map(x => 'c:' + x));
};
const oponente = (G, S, f, k) => {
  const me = club(S.cid); if (k === 'cls' && me.rv) return me.rv;
  const L = adversarios(G, S, f), ex = S.hs.map(h => h.c).filter(x => x !== S.cid && L.includes(x));
  if (ex.length && k === 'liga' && CH(0.45)) return PK(ex);
  const usados = (S.s ? S.s.m : []).map(n => n.r), z = L.filter(x => !usados.includes(x) && x !== me.rv);
  return PK(z.length ? z : L);
};
const nova = (G, S, f, y) => {
  const me = club(S.cid), sk = skT(G);
  const s = S.s = { y, i: 0, m: [], cam: Math.round(clamp(42 + clamp((sk - NEED[f.tier]) / 5, -9, 8) + B.gauss(0, 8), 24, 62)), nt: 6 + clamp((sk - NEED[f.tier]) / 60, -0.4, 0.5), g: 0, a: 0, cs: 0, tm: nomeL(G.me.g, me.k === 'BR' || !B.COUNTRIES[me.k] ? 'BR' : me.k), t: S.tor };
  if (S.les) s.m.push({ k: 'les' });
  s.m.push({ k: me.rv && CH(0.55) ? 'cls' : 'liga' }, { k: 'gente' }, { k: 'copa' }, { k: 'fim' });
  return s;
};
const temp = (G, S, f) => (S.s && S.s.y === G.year ? S.s : S.y < G.year ? nova(G, S, f, G.year) : null);
const prep = (G, S, f, s) => {
  const n = s.m[s.i]; if (!n || n.k === 'gente' || n.k === 'les' || n.r) return n;
  n.r = oponente(G, S, f, n.k); n.w = R(0, D.CLIMA.length - 1); n.t = R(71, 89);
  if (n.k === 'fim') n.x = s.cam >= 69 ? 'tit' : f.tier < 2 && s.cam >= 54 ? 'ace' : s.cam <= 29 && (f.tier === 1 || f.tier === 2) ? 'que' : 'meio';
  if (n.k === 'liga' && n.r === club(S.cid).rv) n.k = 'cls';
  return n;
};
const NOME = (G, S, f, s, n) => {
  const cp = comp(G, S, f, s.y), me = club(S.cid);
  if (n.k === 'les') return ['🩼', 'Departamento médico'];
  if (n.k === 'gente') return ['🚪', 'Fora de campo'];
  if (n.k === 'cls') return ['🔥', CLASS[[S.cid, n.r].sort().join('|')] || 'Clássico'];
  if (n.k === 'liga') return ['📅', S.j ? 'Rodada ' + (3 + (s.y * 7 + S.cid.length) % 24) : 'Estreia'];
  if (n.k === 'copa') return ['🏆', 'Quartas · ' + cp.c[0]];
  if (n.k === 'copa2') return ['🏆', 'Final · ' + cp.c[0]];
  return n.x === 'tit' ? ['👑', 'Vale o título'] : n.x === 'ace' ? ['⬆️', 'Vale o acesso'] : n.x === 'que' ? ['🪂', 'Vale a permanência'] : n.x ? ['📅', f.tier >= 3 ? 'Vale vaga na Liga dos Bobões' : f.tier === 2 ? 'Vale vaga no continente' : 'Última rodada'] : ['🎬', 'Reta final'];
};
const placar0 = (sc, sd) => sc.v ? [[1, 0], [1, 0], [2, 1]][sd % 3] : [[0, 0], [1, 1], [0, 0], [2, 2]][sd % 4];
// chance de dar certo: a jogada, o seu futebol para esta divisão (e o que sobra dele, para quem é craque), o corpo, a torcida e o treinador
const prob = (G, S, f, o, extra = 0) => {
  const base = [0, 0.7, 0.55, 0.4][o[2]], mk = marca(S) === o[1] ? 0.06 : 0, tier = f.stage === 'base' ? null : f.tier;
  const nd = tier == null ? 10 + Math.max(0, G.me.age - 10) * 4 : NEED[tier];
  return clamp(base + clamp((skT(G) - nd) / 170, -0.22, 0.12) + clamp((skT(G) - 99) / 140, 0, 0.07) + mk + ((S.mor || 50) - 50) / 700 + (S.pat === 'P' ? 0.02 : 0) - (S.fis || 0) / 700 - (S.dor ? 0.08 : 0) + extra, 0.1, 0.93);
};
const poolLance = (G, S, X, k) => {
  const c = D.POS[S.pos].c, ok = l => { try { return !l.cond || l.cond(X); } catch (e) { return false; } };
  const L = D.LANCES.filter(l => l.k !== 'x' && (l.pos === '*' || l.pos.includes(c)) && ok(l));
  if (k === 'S') return L.filter(l => l.k === 'S' || (l.pos !== '*' && l.k !== 'mf'));
  return L.filter(l => l.k !== 'S' && (l.k !== 'mf' || k === 'copa' || k === 'copa2' || k === 'fim'));
};
const lance = id => D.LANCES.find(l => l.id === id);
// cenas que o contexto impõe: banco, casa antiga, time do coração
const forcado = (G, S, f, n) => {
  const my = meuTime(G);
  if (n.k === 'copa' || n.k === 'copa2') return null;
  if (my && S.cid === my && !once(S, 'coracao')) { S.un.push('coracao'); return 'coracao'; }
  if (my && n.r === my && !once(S, 'traicao' + S.cid)) { S.un.push('traicao' + S.cid); return 'traicao'; }
  if (S.hs.some(h => h.c === n.r) && !once(S, 'volta' + n.r)) { S.un.push('volta' + n.r); return 'volta'; }
  if (S.mor < 28 && n.k !== 'fim') return S.pos === 'gol' ? 'bancog' : 'banco';
  return null;
};
const famFrase = (G, contra) => {
  const T = B.sys.time, p = (() => { try { const id = G.tc && G.tc.by; return id != null ? B.npc(id) : null; } catch (e) { return null; } })(), fm = familia(G), q = p && p.alive ? p : fm.pai || fm.mae;
  if (!q) return contra ? 'Na arquibancada de lá, uma faixa antiga ainda tem o seu nome de criança.' : 'Quem te ensinou a torcer ia gostar de ver isso.';
  const nm = `${B.gp(q, 'seu', 'sua')} ${B.relName(q).toLowerCase()}`;
  return contra ? `Na arquibancada de lá está ${nm}, com a camisa de sempre e a cara no chão.` : `Na arquibancada está ${nm}, com a camisa antiga que não fecha mais.`;
};
const ctxJogo = (G, S, f, n) => {
  const h = S.hs.filter(x => x.c === n.r).pop();
  return ctx(G, { op: club(n.r), w: n.w, m: n.t, ex: h ? D.SAI[h.s] || D.SAI.livre : '', fam: famFrase(G, n.r === meuTime(G)) });
};
const escolheLance = (G, S, f, n, X) => {
  if (n.id && lance(n.id)) return lance(n.id);
  const fc = forcado(G, S, f, n), sc = fc ? lance(fc) : tira(poolLance(G, S, X, n.k), S, 'vl', 16);
  n.id = sc.id; return sc;
};
const SCORE = (a, b) => `${a} a ${b}`;
const linhaPl = (a, q, b, v) => `<div class="ft-pl ${v}"><span>${esc(a)}</span><b>${q[0]} x ${q[1]}</b><span>${esc(b)}</span></div>`;
// aplica o que aconteceu no lance e devolve { v, q, pen }
// du = chance de eles empatarem no fim, mesmo com o seu lance dando certo (só em mata-mata)
const desfecho = (G, S, sc, o, ok, mata, sd, du = 0) => {
  const q = placar0(sc, sd).slice(); let v;
  if (sc.v) { if (ok) { v = 'V'; if ('ga'.includes(o[3])) q[0]++; } else { q[1]++; v = 'E'; if (CH([0, 0.15, 0.3, 0.5][o[2]])) { q[1]++; v = 'D'; } } }
  else if (ok) { q[0]++; v = 'V'; }
  else { v = 'E'; if (CH([0, 0.35, 0.4, 0.45][o[2]])) { q[1]++; v = 'D'; } }
  let pen = '', tarde = false;
  if (mata && v === 'V' && q[0] - q[1] === 1 && CH(du)) { q[1]++; v = 'E'; tarde = true; }
  if (mata && v === 'E') { pen = CH((S.pos === 'gol' ? 0.48 : 0.38) - (mata === 2 ? 0.07 : 0)) ? 'V' : 'D'; }
  return { v, q, pen, tarde };
};
const conta = (S, s, o, ok, res0, peso = 1) => {   // nota, números e torcida
  const ch = [], tor = S.tor, mor = S.mor, tp = o[3];
  if (ok) {
    if ('gpf'.includes(tp)) { s.g++; S.tor += (3 + o[2]) * peso; s.nt += 0.34 + 0.13 * o[2]; }
    else if (tp === 'a') { s.a++; S.tor += 3 * peso; S.mor += 3; s.nt += 0.38; }
    else { S.tor += (2 + o[2]) * peso; s.nt += 0.32 + 0.1 * o[2]; }
    S.mor += D.TEC[S.tec.t] && D.TEC[S.tec.t].g === o[1] ? 5 : 1;
  } else { S.tor -= (2 + (o[2] === 3 ? 1 : 0)) * peso; s.nt -= 0.3; S.mor -= D.TEC[S.tec.t] && D.TEC[S.tec.t].g === o[1] ? 0 : 3; }
  S.est[o[1]] = (S.est[o[1]] || 0) + 1;
  if (s.tn) S.mor = mor;   // na Copa quem está no banco é o treinador da seleção
  S.tor = clamp(Math.round(S.tor)); S.mor = clamp(Math.round(S.mor));
  if (S.tor !== tor) ch.push(['📣 torcida', S.tor - tor]);
  if (S.mor !== mor) ch.push(['📋 treinador', S.mor - mor]);
  return ch;
};
// um jogo: mostra o cartão, resolve (com minijogo quando for o caso) e devolve o resultado
const TARDE = { final1: 90, gsobe: 90, cera: 84, mao: 88, cprorro: 112, gprorro: 112 };   // cenas que dizem a hora no texto
const jogo = async (G, S, f, X, sc, inf) => {
  let out = null; if (TARDE[sc.id]) { inf.m = TARDE[sc.id]; X.v.m = inf.m; }
  const pts = placar0(sc, inf.sd), sub = o => {
    const mini = 'pfs'.includes(o[3]) && !(B.m3 && B.m3.off && B.m3.off());
    return `${D.EST[o[1]].i} ${D.EST[o[1]].n}${marca(S) === o[1] ? ' · sua marca' : ''} · ${mini ? 'é com você' : seco(inf.p(o))}`;
  };
  const resolve = (o, ok) => {
    const d = desfecho(G, S, sc, o, ok, inf.mata, inf.sd, inf.du || 0); let ch = conta(S, inf.s, o, ok, d, inf.peso);
    if (ok && o[7]) ch = ch.concat(efe(G, S, o[7], X)); else if (o[7] && !ok) efe(G, S, { kar: o[7].kar, dez: o[7].dez ? -2 : 0 }, X);
    if (ok && (o[6] || 'gpfs'.includes(o[3]))) candidato(G, S, f, X, sc, o, inf, d);
    out = Object.assign({ o, ok }, d);
    const dz = S.dez && S.dez.g ? `<p class="ft-m">🔟 O passe foi de <b>${esc(S.dez.n)}</b>. Você demorou a comemorar, de susto.</p>` : ''; if (dz) delete S.dez.g;
    const pt = inf.k === 'fim'; const pen = d.pen ? `<p class="ft-m">${pt ? (d.pen === 'V' ? PK(['Empate. Faltava saber do outro jogo. O radinho do massagista contou primeiro: o empate bastou.', 'O empate bastou. Vocês fizeram a conta três vezes antes de comemorar.', 'Empate. O concorrente tropeçou a quatrocentos quilômetros dali, e vocês comemoraram o tropeço como gol.']) : PK(['Empate. Faltou um ponto. Você sabe exatamente em que jogo ele ficou.', 'O empate não bastou. O concorrente ganhou aos noventa e quatro, e o seu radinho avisou sem dó.', 'Empate. Pela conta do assessor, dava. O assessor contou errado.'])) : d.pen === 'V' ? PK(['Empate. Nos pênaltis, deu vocês: a última cobrança bateu na trave, nas costas de alguém e entrou.', 'Empate. Nos pênaltis, passaram no sufoco e na oração.', 'Empate no jogo, vitória nos pênaltis. Ninguém no banco olhou.', 'Foi para os pênaltis e vocês não erraram nenhum. Nem no treino isso acontece.']) : PK(['Empate. Nos pênaltis, a última bola foi parar na cabine de rádio.', 'Empate. Nos pênaltis, acabou. Ninguém falou no ônibus.', 'Empate no jogo, derrota nos pênaltis, silêncio no vestiário.', 'Foi para os pênaltis. O deles entrou, o de vocês pensou demais.'])}</p>` : '';
    const tarde = d.tarde ? `<p class="ft-m">${PK(['Só que ainda tinha jogo. No último ataque, uma bola perdida achou o pé errado e eles empataram.', 'Já tinha gente na escada quando eles empataram. O gol foi de canela.', 'Aí o juiz deu cinco de acréscimo. Eles precisaram de quatro para empatar.', 'Durou pouco: escanteio, bate e rebate, empate. O goleiro deles veio comemorar na sua área.'])}</p>` : '';
    const ex = linhaPl(inf.a, d.q, inf.b, d.pen || d.v) + dz + tarde + pen + (inf.depois ? inf.depois(d) : '');
    return res(TX(ok ? o[4] : o[5], X), { ch, ex, pl: `${inf.a} ${SCORE(d.q[0], d.q[1])} ${inf.b}${d.pen ? pt ? d.pen === 'V' ? ', e bastou' : ', e não bastou' : d.pen === 'V' ? ', venceu nos pênaltis' : ', caiu nos pênaltis' : ''}`, c: (d.pen || d.v) === 'V' ? 'good' : (d.pen || d.v) === 'D' ? 'bad' : '', icon: (d.pen || d.v) === 'V' ? '🎉' : (d.pen || d.v) === 'D' ? '🥀' : '🤝' });
  };
  const ops = sc.o.map(o => ({
    t: TX(o[0], X), sub: sub(o), as: 'pfs'.includes(o[3]),
    fx: !'pfs'.includes(o[3]) ? () => resolve(o, CH(inf.p(o))) : async () => {
      let ok;
      try {
        const r = B.m3 && B.m3.play ? await B.m3.play(o[3] === 's' ? 'ft_defesa' : 'ft_chute', { falta: o[3] === 'f', sk: skT(G), nome: X.v.N, title: o[3] === 's' ? 'Defenda!' : o[3] === 'f' ? 'Cobrança de falta' : 'Pênalti' }) : { auto: true };
        ok = r.auto ? CH(inf.p(o)) : r.q >= 1;
      } catch (e) { ok = CH(inf.p(o)); }
      return resolve(o, ok);
    }
  }));
  await cartao({ icon: '', title: TX(sc.t, X), html: `<div class="ft-hd"><span>${inf.ic} ${esc(inf.nome)}</span><span>${D.CLIMA[inf.w][1]} ${inf.m}' · ${SCORE(pts[0], pts[1])}</span></div><p class="ft-vs">${esc(inf.a)} x ${esc(inf.b)}</p><p>${esc(TX(sc.x, X))}</p>` }, ops);
  return out;
};
const aplica = (S, s, n, d) => {   // efeito do resultado na campanha
  const v = d.pen || d.v; n.q = d.q; n.v = v;
  if (n.k === 'liga' || n.k === 'cls') s.cam = clamp(s.cam + (v === 'V' ? 13 : v === 'D' ? -13 : 0)); else if (n.k === 'copa') s.cam = clamp(s.cam + (v === 'V' ? 3 : -2));
  if (n.k === 'cls') S.tor = clamp(S.tor + (v === 'V' ? 4 : v === 'D' ? -4 : 0));
  S.ult = v;
};
// depois das quartas, a semifinal é com os colegas
const semi = (S, s, n) => {
  if (n.v !== 'V') return '';
  if (CH(0.4)) { s.m.splice(s.i + 1, 0, { k: 'copa2' }); return PK(['Na semifinal, os colegas resolveram sem você precisar aparecer na foto.', 'A semifinal foi um a zero, feio, chorado e suficiente.', 'Na semi, deu nos pênaltis. Vocês estão na final.']); }
  return PK(['Na semifinal, a sorte acabou na trave. Fim de copa.', 'A semifinal foi um três a zero que ninguém quis comentar.', 'Caíram na semi. O ônibus voltou sem música.']);
};
const jogaNo = async (G, S, f) => {
  const s = temp(G, S, f); if (!s) return null;
  const n = prep(G, S, f, s); if (!n) return fecha(G, S, f, s);
  if (n.k === 'les') await cenaLesao(G, S, f, s);
  else if (n.k === 'gente') { await bastidor(G, S, f, s); n.v = 'ok'; }
  else {
    const X = ctxJogo(G, S, f, n), sc = escolheLance(G, S, f, n, X), nm = NOME(G, S, f, s, n), c = club(S.cid), r = club(n.r);
    const mata = n.k === 'copa' || n.k === 'copa2' || (n.k === 'fim' && (n.x === 'tit' || n.x === 'ace'));
    let ap = '';
    const d = await jogo(G, S, f, X, sc, { s, w: n.w, m: n.t, sd: n.t + n.w, ic: nm[0], nome: nm[1], a: c.s, b: r.s, mata, peso: n.k === 'cls' ? 1.4 : n.k === 'copa2' || mata ? 1.3 : 1, k: n.k, du: mata ? 0.12 : 0, p: o => prob(G, S, f, o, n.k === 'copa2' || n.x === 'tit' ? -0.1 : n.k === 'copa' ? -0.05 : 0),
      depois: d => { aplica(S, s, n, d); if (n.k === 'copa') ap = semi(S, s, n); return ap ? `<p class="ft-m">${esc(ap)}</p>` : ''; } });
    if (!d) return null;
    if (sc.id === 'volta' && d.o[7]) { const h = S.hs.filter(x => x.c === n.r).pop(); if (h) { h.t = clamp((h.t || 50) + d.o[7].exr * 12); if (d.o[7].exr < 0 && d.ok) h.s = h.s === 'rival' ? 'rival' : 'grana'; } }
  }
  s.i++;
  if (s.i >= s.m.length) return fecha(G, S, f, s);
  return null;
};
const cenaLesao = async (G, S, f, s) => {
  const L = S.les, X = ctx(G, { les: L.p }), D0 = D.LESAO;
  const parar = () => { s.m = s.m.slice(0, s.i + 1); s.fora = 1; };
  await cartao({ icon: '🩼', title: `Lesão no ${D0.t[L.p]}`, html: `<p>${esc(TX(D0.x[L.x], X))}</p>` }, D0.o.map((o, i) => ({
    t: TX(o[0], X), sub: TX(o[1], X), fx: () => {
      if (i === 0) { parar(); B.stat('hea', -4); S.fis = clamp(S.fis - 25); S.les = null; S.dor = 0; return res(TX(o[2], X), { c: 'good' }); }
      if (i === 1) { const ok = CH(clamp(0.62 - S.fis / 250, 0.2, 0.7)); S.les = null; if (ok) { S.dor = 1; S.tor = clamp(S.tor + 5); S.fis = clamp(S.fis + 8); return res(TX(o[2], X), { c: 'good', ch: [['📣 torcida', 5], ['🥵 cansaço', 8]] }); } parar(); S.dor = 1; B.stat('hea', -14); B.skill('futebol', -7); S.gl = (S.gl || 0) + 1; return res(TX(o[3], X), { c: 'bad', ch: [['⚽ futebol', -7], ['❤️ saúde', -14]] }); }
      const ok = CH(0.5); S.les = null; if (ok) { S.dor = 0; S.fis = clamp(S.fis - 10); return res(TX(o[2], X), { c: 'good' }); } S.dor = 1; s.nt -= 0.3; return res(TX(o[3], X), { c: 'bad' });
    }
  })));
  s.volta = 1;
};
const bastidor = async (G, S, f, s) => {
  if (!S.nvn) S.nvn = nomeL(G.me.g, 'BR');
  const X = ctx(G, { op: club(PK(adversarios(G, S, f))) });
  if (!S.gri && S.tor >= 62) { await cenaGrito(G, S, X); return; }
  const br = patria(G) === 'BR';
  const pool = D.BAST.filter(b => { try { return !once(S, b.id) && (!b.br || br) && (!b.cond || b.cond(X)); } catch (e) { return false; } });
  const lis = X.quaseSel && G.year - (S.lsy || 0) >= 7 && pool.find(b => b.id === 'lista');
  const sc = lis || tira(pool.filter(b => b.id !== 'lista'), S, 'vs', 16); if (!sc) return; if (lis) S.lsy = G.year;
  if (['dez1', 'dez2', 'quarto', 'recuo', 'aposta', 'novato', 'nonato', 'casamae', 'lingua', 'chuteira', 'faixa', 'filme', 'tatuagem', 'videogame', 'amnegocio'].includes(sc.id)) S.un.push(sc.id);
  await cenaGente(G, S, sc, X, 'Fora de campo');
  if (sc.id === 'dez1') S.dez.c = 1; if (sc.id === 'dez2') S.dez.c = 2;
};

// ---------- o grito da torcida, com o seu nome e o seu jeito ----------
const grito = (G, S) => {
  const N = nk(G, S), f = fem(G), art = s => s.replace(/\{no\}/g, f ? 'na' : 'no').replace(/\{o\}/g, f ? 'a' : 'o').replace(/\{pro\}/g, f ? 'pra' : 'pro').replace(/\{da\}/g, f ? 'da' : 'do').replace(/\{N\}/g, N);
  const L = [], r = D.RIMA.find(x => x[0].test(N.toLowerCase())); if (r) L.push(r[1]);
  if (D.GRITO[S.pos]) L.push(...D.GRITO[S.pos]); L.push(...(D.GRITO[marca(S)] || D.GRITO[PK(['R', 'A', 'F', 'T'])]));
  return art(CH(0.5) && r ? r[1] : PK(L));
};
const versos = t => t.split('\n').map(esc).join('<br>');
const cenaGrito = async (G, S, X) => {
  S.gri = grito(G, S);
  const N = nk(G, S);
  B.memory(`A torcida do ${club(S.cid).s} fez um grito para você`, '📣');
  await cartao({ icon: '📣', title: 'Fizeram um grito para você', html: `<p>Começou num canto da arquibancada, atrás do placar. Aos trinta minutos, o estádio inteiro cantava:</p><p class="ft-gr">${versos(S.gri)}</p>` }, [
    { t: 'Aplaudir de volta', sub: 'gentileza', fx: () => res('Você aplaudiu com as mãos em cima da cabeça. O canto atrás do placar jura que foi para eles, e foi.', { ch: efe(G, S, { tor: 6, hap: 8, e: 'T' }, X), c: 'good' }) },
    { t: 'Fingir que não ouviu e jogar mais', sub: 'frieza', fx: () => res('Você não olhou nenhuma vez. No banho, cantou baixinho.', { ch: efe(G, S, { mor: 4, hap: 8, e: 'F' }, X), c: 'good' }) },
    { t: 'Reger com os braços', sub: 'arte', fx: () => res(`Você regeu a segunda estrofe. ${N} por ${N}, com quarenta mil vozes de apoio.`, { ch: efe(G, S, { tor: 8, mor: -2, hap: 10, e: 'A' }, X), c: 'good' }) }
  ]);
};

// ---------- resolver sozinho (quem não joga) ----------
const autoNo = (G, S, f, s) => {
  const n = prep(G, S, f, s);
  if (n.k === 'les') { s.m = s.m.slice(0, s.i + 1); s.fora = 1; S.les = null; B.stat('hea', -R(6, 14)); S.fis = clamp(S.fis - 20); }
  else if (n.k === 'gente') n.v = 'ok';
  else {
    const X = ctxJogo(G, S, f, n), sc = PK(poolLance(G, S, X, n.k)) || D.LANCES[0], o = PK(sc.o), mata = n.k.startsWith('copa') || (n.k === 'fim' && (n.x === 'tit' || n.x === 'ace'));
    const ok = CH(prob(G, S, f, o, -0.14)), d = desfecho(G, S, sc, o, ok, mata, n.t + n.w), est = Object.assign({}, S.est);
    conta(S, s, o, ok, d, 0.6); S.est = est; if (o[3] === 'g' && ok) s.g--; if (o[3] === 'a' && ok) s.a--;
    if (ok && o[6]) candidato(G, S, f, X, sc, o, { k: n.k, x: n.x, w: n.w, m: n.t, sd: n.t + n.w, auto: 1, comp: n.k }, d);
    aplica(S, s, n, d); if (n.k === 'copa') semi(S, s, n);
  }
  s.i++;
};
const numeros = (pos, r) => {
  const L = [], gl = pl(r.g, 'gol', 'gols'), as = pl(r.a, 'passe para gol', 'passes para gol'), cs = pl(r.cs, 'jogo sem levar gol', 'jogos sem levar gol');
  if (pos === 'gol') L.push(cs); else if (pos === 'zag') { L.push(cs); if (r.g) L.push(gl); } else if (pos === 'ata') { L.push(gl); if (r.a > 3) L.push(as); } else { if (r.a || !r.g) L.push(as); if (r.g) L.push(gl); }
  return L.join(' e ');
};
const TOT = (S, f, pos = S.pos) => pos === 'gol' ? [[S.j, 'jogos'], [S.cs, 'sem gol'], [f.titles, 'títulos']] : pos === 'zag' ? [[S.j, 'jogos'], [S.cs, 'sem gol'], [f.goals, 'gols']] : pos === 'ata' ? [[S.j, 'jogos'], [f.goals, 'gols'], [f.titles, 'títulos']] : [[S.j, 'jogos'], [S.a, 'passes'], [f.goals, 'gols']];
// ---------- fim de temporada ----------
const fecha = (G, S, f, s, auto) => {
  const a = ageAt(G, s.y), sk = skT(G), P0 = D.POS[S.pos], fora = !!s.fora, part = fora ? (s.i > 1 ? 0.5 : 0.25) : 1;
  const bruto = Math.max(0, B.gauss(sk / 4 * (G.me.hea / 100), 4) - f.tier * 2) * part * clamp(1 + (s.nt - 6.5) * 0.24, 0.5, 1.3);
  const r = { y: s.y, c: S.cid, g: Math.round(bruto * P0.g) + s.g, a: Math.round(bruto * P0.a) + s.a, cs: S.pos === 'gol' || S.pos === 'zag' ? Math.round(clamp(B.gauss(9 + (sk - NEED[f.tier]) / 6, 3), 1, 22) * part) : 0 };
  const j = Math.round(R(27, 44) * part); S.j += j; S.a += r.a; S.cs += r.cs; f.goals += r.g; f.seasons++; S.cl.j += j; S.cl.g += r.g;
  let nt = s.nt + (bruto - 10) / 24 + B.gauss(0, 0.16) + (fora ? -0.2 : 0); nt = Math.round(clamp(nt, 4, 9.9) * 10) / 10; r.nt = nt; S.nt = nt;
  if (r.cs) { const c0 = r.cs; r.cs = Math.round(clamp(c0 * 0.3 + (5 + (nt - 5) * 4.2) * 0.7 * part, 1, Math.min(22, j))); S.cs += r.cs - c0; } // o número acompanha o adjetivo do ano
  const cp = comp(G, S, f, s.y), c = club(S.cid), my = proMine(G), ti = [];
  const ult = s.m[s.m.length - 1], fim = !fora && ult && ult.k === 'fim' ? ult : null, cf = s.m.find(n => n.k === 'copa2');
  const ganha = cc => {
    f.titles++; S.cl.ti++; ti.push(cc); S.tor = clamp(S.tor + 8);
    if (my && G.tc && Array.isArray(G.tc.tit)) { G.tc.tit.push([G.year, cc[2], S.cid]); G.tc.ul = G.year; G.tc.pt = f.titles; if (!G.tc.mt) { G.tc.mt = 1; B.memory(`${g('Campeão', 'Campeã')} em campo pelo ${c.s}, o time do coração`, '🏆'); } else B.memory(`${g('Campeão', 'Campeã')} d${cc[1]} ${cc[0]} pelo ${c.s}`, '🏆'); S.tco = 1; }
    else if (S.cl.ti === 1 || cc[2] === 'l') B.memory(`${g('Campeão', 'Campeã')} d${cc[1]} ${cc[0]} pelo ${c.s}`, '🏆');
  };
  if (cf && cf.v === 'V') ganha(cp.c);
  if (fim && fim.x === 'tit' && fim.v === 'V') { ganha(cp.l); if (f.tier === 2 && c.k === 'BR') S.lib = s.y + 1; }
  let mv = '';
  if (fim && f.tier < 2 && ((fim.x === 'tit' && fim.v !== 'D') || (fim.x === 'ace' && fim.v === 'V'))) { f.tier++; mv = 'subiu'; } else if (fim && fim.x === 'que' && fim.v === 'D') { f.tier--; mv = 'caiu'; }
  if (mv) { S.dv = S.dv || {}; S.dv[S.cid] = f.tier; const ks = Object.keys(S.dv); if (ks.length > 8) delete S.dv[ks[0]]; if (my && G.tc) G.tc.d = 'CBA'[f.tier]; if (mv === 'caiu') S.tor = clamp(S.tor - 8); }
  S.tor = Math.round(clamp(S.tor + (nt >= 7.4 ? 5 : nt >= 6.8 ? 2 : nt < 6 ? -4 : 0) + (S.tor > 60 && auto ? -1 : 0)));
  // seleção, Bola de Ouro e fama
  const pf = Math.max(0, S.pos === 'ata' ? r.g : (nt - 5) * 7);
  B.fame(Math.max(0, Math.round(pf / 10) + f.tier - 1));
  let ouro = false, sel = false; const se = SP.selecao(G), nS = se.br ? 72 : ['AO', 'KR', 'AU', 'CA', 'US', 'JP', 'BO'].includes(se.k) ? 58 : 66;
  if (!fora && f.tier >= (nS >= 72 ? 2 : 1) && sk >= nS && !G.royal && CH(nt >= 7.2 ? 0.62 : 0.32)) { f.caps += R(2, 7); sel = true; S.sv = s.y; if (!G.flags.selecao) { G.flags.selecao = true; B.memory('Convocad' + B.o() + ' para a ' + se.n, '🟡'); S.sel1 = 1; } }
  else if (f.tier >= 1 && sk >= nS - 9 && nt >= 6.6) S.qs = s.y + (auto ? 1 : 1);
  if (f.tier >= 3 && nt >= (auto ? 7.8 : 8.4) && CH((nt >= 8.9 ? 0.28 : 0.12) / (1 + f.ballon * 0.5))) { f.ballon++; ouro = true; B.fame(12); B.memory('Ganhou a Bola de Ouro', '🥇'); }
  if (auto && r.g && CH(0.25)) golSim(G, S, f, s.y);
  S.fis = clamp(S.fis - 3 + (a >= 31 ? 3 : 0) - (auto ? 3 : 0)); S.dor = 0;
  Object.assign(r, { ti: ti.map(x => x[0]), mv, fo: fora ? 1 : 0, ouro: ouro ? 1 : 0, sel: sel ? 1 : 0, cp: s.m.filter(n => n.k.startsWith('copa')).pop() ? (cf ? (cf.v === 'V' ? 'V' : 'F') : 'Q') : '' });
  S.y = s.y; S.r = r; S.s = null; if (!auto) { S.pl = s.y; S.ns = (S.ns || 0) + 1; }
  // figurinhas da fase
  cola(G, S, 'est', s.y); if (f.tier >= 2 && a <= 33 || nt >= 8) cola(G, S, 'cra', s.y); if (my) cola(G, S, 'cor', s.y); if (foraDeCasa(G)) cola(G, S, 'ext', s.y); if (sel) cola(G, S, 'sel', s.y); if (ouro) cola(G, S, 'ouro', s.y); if (a >= 34) cola(G, S, 'vet', s.y);
  // uma linha no diário
  const X = ctx(G); X.v.num = numeros(S.pos, r);
  let t;
  if (fora) t = `Você perdeu quase toda a temporada por lesão. ${B.freshPick('ft_les', ['O fisioterapeuta virou padrinho de alguém da família.', 'Viu os jogos pela TV, corrigindo o narrador.', 'Voltou a andar sem mancar no dia da última rodada.', 'Aprendeu crochê, truco e o nome de onze músculos.', 'O carimbo do hospital já te conhece.'])}`;
  else { let q = nt >= 7.4 ? 'otimo' : nt >= 6.6 ? 'bom' : nt >= 5.9 ? 'morno' : 'ruim'; if (q === 'ruim' && r.g + r.a >= 14) q = 'morno'; if (q === 'ruim' && ti.length) q = 'taca'; const LT = D.TEMP[q].concat(S.pos === 'gol' ? D.TEMPG[q] || [] : []).filter(l => !(/quentinhas/.test(l) && (f.tier > 1 || c.k !== 'BR')) && !(/marcador do rival/.test(l) && (S.pos === 'gol' || S.pos === 'zag')) && !(/anulado/.test(l) && S.pos === 'gol') && !(/banco/.test(l) && r.g + r.a + r.cs > 7)); t = TX(B.freshPick('ft_t_' + q, LT), X); }
  const ex = [];
  if (ti.length) ex.push(`E o ${c.s} foi campeão ${ti.map(x => `d${x[1]} ${x[0]}`).join(' e ')}! 🏆`);
  if (mv === 'subiu') ex.push(`O ${c.s} subiu de divisão.`); if (mv === 'caiu') ex.push(`O ${c.s} caiu de divisão, e a cidade amanheceu com cara de segunda-feira.`);
  if (ouro) ex.push('E a BOLA DE OURO é sua: melhor do mundo! 🥇');
  if (sel && S.sel1) { ex.push(`Você foi convocad${B.o()} para a ${se.n.toUpperCase()}! ${se.flag}`); S.sel1 = 0; }
  const tl = t + (ex.length ? ' ' + ex.join(' ') : ''); if (B.lgt && !fora) B.lgt(tl, { k: 'fut', n: X.v.num, q: c.s, h: ti.length ? 1 : 0, ab: f.titles > 4 && !ouro && !/SELE/.test(ex.join('')) ? 1 : 0 });
  B.log(tl, ouro || ti.length || (sel && /SELE/.test(ex.join(''))) ? 'good big' : mv === 'caiu' || fora ? 'bad' : nt >= 7.4 ? 'good' : '');
  return r;
};
const proMine = G => { try { return !!(B.sys.time && B.sys.time.proRel && B.sys.time.proRel(G) === 'mine' && fbOf(G).stage === 'pro'); } catch (e) { return false; } };
const simula = (G, S, f, y) => {
  let s = S.s && S.s.y === y ? S.s : null; const pura = !s; if (!s) s = nova(G, S, f, y);
  let gd = 0; while (s.i < s.m.length && gd++ < 9) autoNo(G, S, f, s);
  return fecha(G, S, f, s, pura || s.i < 3);
};

// =====================================================================
// CONTRATO E JANELA
// =====================================================================
const mercado = (G, S, t) => SP.TIERS[t].sal * clamp(0.82 + (skT(G) - NEED[t]) / 90 + (S.nt - 6.4) / 8 + (S.val === G.year || S.val === G.year - 1 ? 0.12 : 0), 0.65, 1.55);
const red = v => { const p = Math.pow(10, Math.max(3, Math.floor(Math.log10(Math.max(v, 1))) - 1)); return Math.round(v / p) * p; };
// perto do fim ninguém assina por três anos: o contrato termina, no máximo, no ano em que o corpo manda parar
const contrato = (G, S, t, sal, an) => { if (G.me.age >= 33) an = Math.min(an, Math.max(1, (S.pos === 'gol' ? 41 : 38) - G.me.age)); S.con = { ate: G.year + an - 1, sal: Math.round(sal) }; };
const podeFora = G => G.me.age >= 18 && !G.royal && !longe(G);
const escolheClube = (G, S, t, no) => {
  const casa = patria(G), aqui = G.country, tem = k => doPais(G, k).filter(x => divDe(G, x) === t && x !== S.cid && !(no || []).includes(x));
  if (t >= 3) return PK(Object.keys(D.FORA).filter(x => D.FORA[x][7] === t && x !== S.cid && !(no || []).includes(x)));
  let L = tem(aqui); if (!L.length) L = tem(casa); if (!L.length) L = doPais(G, aqui).filter(x => x !== S.cid); if (!L.length) L = doPais(G, 'BR');
  return PK(L);
};
const janela = (G, S, f) => {
  S.pr = []; const sk = skT(G), a = G.me.age, my = meuTime(G), c = club(S.cid), add = (id, t, tp, mult, an) => {
    if (S.pr.length >= 3 || S.pr.some(p => p.c === id) || !id) return;
    const k = club(id); if (k.k && k.k !== G.country && k.k !== 'BO' && !podeFora(G)) return;
    if (k.k === 'BO' && G.country !== 'BO') return;
    const sal = red(mercado(G, S, t) * mult); S.pr.push({ c: id, t, tp, sal, luv: red(sal * (tp === 'cor' || tp === 'casa' ? 0.05 : R(15, 40) / 100)), an });
  };
  let lvl = 0; NEED.forEach((n, i) => { if (sk >= n + (i ? 3 : 0)) lvl = i; });
  if (S.nt < 6) lvl = Math.min(lvl, f.tier);
  const emAlta = S.nt >= 7.2 ? 0.25 : 0;
  if (lvl > f.tier && CH(0.45 + emAlta)) { const t = f.tier + 1; if (t < 3 || podeFora(G)) add(escolheClube(G, S, t), t, 'sobe', 1, R(3, 5)); }
  const td = my ? divDe(G, my) : 9, br = club(my || 'x').k;
  if (my && my !== S.cid && td <= lvl && a >= 17 && (br === 'BO' ? G.country === 'BO' : true) && !G.royal && CH(td >= f.tier ? 0.3 : a >= 30 ? 0.35 : 0.12)) add(my, td, 'cor', td >= f.tier ? 0.8 : 0.75, 3);
  if (c.rv && lvl >= divDe(G, c.rv) && divDe(G, c.rv) >= f.tier && CH(0.14 + emAlta / 2)) add(c.rv, divDe(G, c.rv), 'rival', 1.6, 4);
  if (a >= 32 && S.hs.length && f.tier > 0 && CH(0.3)) { const h = S.hs[0]; if (h.c !== S.cid && club(h.c).k === patria(G)) add(h.c, Math.min(divDe(G, h.c), 2), 'casa', 0.8, 2); }
  if (a >= 31 && (G.fame || 0) >= 35 && podeFora(G) && CH(0.3)) add(PK(D.DOURADO.filter(x => x !== S.cid)), 2, 'doura', 3.2, 2);
  if (sk >= NEED[f.tier] - 4 && S.nt >= 6.5 && CH(0.25)) add(escolheClube(G, S, f.tier), f.tier, 'grana', R(120, 145) / 100, 3);
  if (S.con && S.con.ate < G.year) S.pr = S.pr.slice(0, 2);
};
const PORQ = {
  sobe: ['Viram três jogos seus e um lance no celular do porteiro.', 'O olheiro deles te segue há um ano, de óculos escuros.', 'Querem alguém da sua posição desde que o titular descobriu a vocação para DJ.', 'O presidente deles disse o seu nome errado, mas com muito carinho.', 'Mandaram uma camisa pronta, com o seu nome e o número. O tamanho é de quando você tinha dezesseis anos.', 'O técnico deles te ligou e falou quarenta minutos de tática. Você entendeu "corre".', 'Fizeram uma planilha sobre você com onze abas. Uma delas é sobre o seu almoço.', 'Eles perderam para o seu time este ano, e a reunião de compra foi no ônibus da volta.'],
  rival: ['É o maior rival. O telefone tocou de um número privado, e a voz falou baixo.', 'É o rival. Você sabe, eles sabem, e o muro da sua casa também vai saber.', 'O rival oferece muito. Uma parte do dinheiro é pela sua coragem.'],
  grana: ['Mesmo campeonato, conta bancária melhor.', 'Não vão ser campeões, mas pagam em dia e adiantado.', 'O dono vende colchão e tem pressa.', 'O estádio é pequeno, e o cofre fica embaixo dele.', 'Ofereceram também um carro. A cor já está escolhida, e é a do clube.'],
  doura: ['Sol, ingresso caro e um futebol de velocidade agradável para os joelhos.', 'Querem o seu nome na camisa e na fachada do shopping.', 'Prometeram casa, escola e um robô que corta grama.'],
  casa: ['Foi ali que tudo começou. O roupeiro ainda é o mesmo.', 'Querem você de volta para casa, com a camisa que era sua.'],
  cor: ['É o time da sua infância. O dinheiro é pouco, e eles estão com vergonha de dizer.', 'É o clube do pôster na parede do seu quarto. Ligaram sem saber que você ia ficar em silêncio por um minuto.', 'O seu time quer você. O outro lado da linha achou que a ligação tinha caído.']
};
const TIPO = { sobe: ['⬆️', 'Divisão maior'], rival: ['🧨', 'O maior rival'], grana: ['💰', 'Paga mais'], doura: ['🌴', 'Aposentadoria dourada'], casa: ['🏠', 'Onde tudo começou'], cor: ['❤️', 'O time do seu coração'] };
const descPr = (G, S, f, p) => { const c = club(p.c); return `${p.t >= 3 ? SP.TIERS[p.t].n : c.k === 'BR' ? SP.TIERS[p.t].n : (B.COUNTRIES[c.k] || {}).name || ''}${c.ci ? ' · ' + c.ci : ''} · ${B.fmt(B.price(p.sal))}/ano`; };
// como a torcida vai lembrar da saída
const tipoSaida = (G, S, f, p) => { const c = club(S.cid), livre = !S.con || S.con.ate <= G.year; return p.c === c.rv ? 'rival' : (S.jur && G.year - S.jur <= 3) ? 'grana' : p.t > f.tier || p.tp === 'cor' || p.tp === 'casa' ? (S.tor >= 55 ? 'amor' : 'livre') : livre ? (S.tor >= 70 ? 'amor' : 'livre') : 'grana'; };
const EMP = { BR: 'no Brasil', PT: 'em Portugal', US: 'nos Estados Unidos', AR: 'na Argentina', JP: 'no Japão', IT: 'na Itália', FR: 'na França', DE: 'na Alemanha', ES: 'na Espanha', MX: 'no México', GB: 'na Inglaterra', CA: 'no Canadá', AO: 'em Angola', KR: 'na Coreia do Sul', AU: 'na Austrália', BO: 'na Bobolândia' };
const EM = k => EMP[k] || 'em ' + ((B.COUNTRIES[k] || {}).name || 'outro país');
const PRA = k => EM(k).replace(/^em /, 'para ').replace(/^n(os?|a) /, 'para $1 ');
const mudaPais = async (G, c, tec) => {
  let tx = mudaCidade(G, c);
  if (c.k && c.k !== G.country && B.COUNTRIES[c.k]) {
    const k = B.COUNTRIES[c.k], pt = B.partner(), volta = c.k === patria(G);
    if (pt && pt.rel === 'conjuge') tx = ` ${B.first(pt)} ${B.freshPick('ft_junto', ['foi junto, com três malas e uma panela', 'foi junto e fez a lista do que não cabia no avião', 'foi junto: já tinha pesquisado o mercado mais perto da casa nova', 'foi junto e chegou sabendo dizer bom dia, obrigado e "sem cebola" na língua de lá', 'foi junto e escolheu o lado da cama antes de ver a cama', 'foi junto e fez amizade no avião com quem ia sentar atrás de você no estádio', 'foi junto. As plantas ficaram com a vizinha, com um bilhete de duas páginas'])}.`;
    else if (pt) {
      const i = await UI().modal({ icon: '🧳', title: 'E o namoro?', text: `${B.first(pt)} ficou olhando o contrato em cima da mesa. ${c.ci} fica longe.`, choices: [{ t: `Chamar ${B.first(pt)} para ir junto`, cls: 'primary' }, { t: 'Terminar com carinho antes de ir' }] });
      if (i === 0 && CH(clamp((pt.bond || 50) / 100 + (pt.rel === 'noivo' ? 0.25 : 0.1), 0.1, 0.95))) { B.bond(pt, 6); pt.livesWith = true; tx = ` ${B.first(pt)} topou e foi junto.`; }
      else { pt.rel = 'ex'; pt.bond = Math.min(pt.bond || 0, 40); B.stat('hap', -6); tx = i === 0 ? ` ${B.first(pt)} ficou. Vocês se despediram no aeroporto, sem pressa.` : ` Você e ${B.first(pt)} terminaram antes do embarque, com carinho.`; }
    }
    G.country = c.k; G.city = c.ci || PK(k.cities);
    const casa = (G.assets || []).find(x => x.kind === 'casa' && (x.city === G.city || (volta && !x.city)));
    if (casa && volta) { G.home = casa.uid; G.rent = null; } else { G.home = null; G.rent = { name: 'Apartamento mobiliado perto do CT', cost: 48000, city: G.city }; }
    B.setFlag('movedOut'); B.incFlag('countries'); S0lin(G);
    try { if (B.sys.home && B.sys.home.sync) B.sys.home.sync(G); } catch (e) { }
    B.memory(volta ? `Voltou ${PRA(c.k)}, contratad${B.o()} pelo ${c.s}` : `Foi ${tec ? 'treinar' : 'jogar'} ${EM(c.k)}, no ${c.s}`, k.flag);
    const ch = volta && B.sys.travel && B.sys.travel.chegou ? B.sys.travel.chegou(G) : ''; if (ch) tx += ' ' + ch;
  }
  return tx;
};
// clube de outra cidade do mesmo país: a pessoa vai morar perto dele (o imóvel antigo fica em Bens)
const mudaCidade = (G, c) => {
  if (!c.ci || c.k !== G.country || (c.cs || []).includes(G.city) || G.me.age < 18 || G.prison) return '';
  const casa = (G.assets || []).find(x => x.kind === 'casa' && x.city === c.ci);
  G.city = c.ci; if (casa) { G.home = casa.uid; G.rent = null; } else { G.home = null; G.rent = { name: 'Apartamento mobiliado perto do CT', cost: 48000, city: c.ci }; }
  B.setFlag('movedOut'); S0lin(G);
  try { if (B.sys.cidades && B.sys.cidades.track) B.sys.cidades.track(G); if (B.sys.home && B.sys.home.sync) B.sys.home.sync(G); } catch (e) { }
  return casa ? ` Você foi morar no seu imóvel ${B.emCid(c.ci).replace(/^(no|em) /, (m, p) => (p === 'no' ? 'do ' : 'de '))}.` : ` Casa nova ${B.emCid(c.ci)}, perto do CT, com os móveis de outra pessoa.`;
};
const S0lin = G => { if (G.ft) delete G.ft.lin; };
const registraSaida = (G, S, tp) => { if (!S.cid || !S.cl) return; S.hs.push({ c: S.cid, a: S.cl.a, b: G.year, s: tp, t: S.tor, j: S.cl.j, g: S.cl.g, ti: S.cl.ti }); if (S.hs.length > 14) S.hs.splice(1, 1); };
const entra = (G, S, f, id, t, sal, an) => {
  const c = club(id);
  f.tier = t; f.club = c.n; f.stage = 'pro'; f.moved = G.year; S.cid = id; S.cl = { a: G.year, j: 0, g: 0, ti: 0 };
  contrato(G, S, t, sal, an); novoTec(G, S); if (S.ami != null) S.amj = CH(0.28) ? 1 : 0; S.dzc = (S.dzc || 0) + 1; S.cap = null; S.jur = null; S.pr = []; S.s = null; S.tm = null;
  S.tor = id === meuTime(G) ? 66 : 48; const vel = S.hs.filter(h => h.c === id).pop(); if (vel) S.tor = vel.s === 'amor' ? 72 : vel.s === 'livre' ? 55 : 26;
  G.career.special = B.g('Jogador do ', 'Jogadora do ') + c.s;
  if (G.job) B.sys.career.quit(true);
  // o time do coração já anuncia a contratação: a linha é minha, para não sair duas vezes
  if (G.tc) G.tc.pc = 'pro:' + c.n;
};
const assina = async (G, S, f, p) => {
  const de = club(S.cid), para = club(p.c), tp = tipoSaida(G, S, f, p), livre = !S.con || S.con.ate <= G.year;
  let multa = 0;
  if ((p.tp === 'cor' || p.tp === 'casa') && !livre && !p.ok) { multa = red(S.con.sal * 0.4); if (!B.pay(B.price(multa))) return { t: `O ${para.s} não tem como pagar a multa e você também não. Faltam ${B.fmt(B.price(multa))}.`, icon: '💸', c: 'bad', nolog: true }; }
  if (f.stage === 'pro') registraSaida(G, S, tp);
  entra(G, S, f, p.c, p.t, p.sal, p.an);
  const luv = SP.starEarn(B.price(p.luv)), my = meuTime(G);
  const via = await mudaPais(G, para);
  if (p.c === my) { if (G.tc) G.tc.mp = 1; B.memory(`${S.hs.some(h => h.c === my) ? 'Voltou a vestir' : 'Vestiu'} a camisa do ${para.s}, o time do coração`, '❤️'); }
  else if (!(para.k !== de.k)) B.memory('Transferid' + B.o() + ' para o ' + para.s, '✈️');
  const am = amigo(G, S), dzl = p.c === my || !S.dez ? '' : ' ' + (S.dzc === 1 ? `A camisa 10 deles também tem ${g('dono novo, anunciado', 'dona nova, anunciada')} no mesmo dia: ${S.dez.n}.` : S.dzc === 2 ? `${S.dez.n} também assinou e disse que é coincidência.` : TX(B.freshPick('ft_dezc', D.DEZC), Object.assign(ctx(G), {}))) + (am && S.amj ? ` ${am.first} chegou na mesma van que você.` : '');
  const reac = { amor: `A torcida do ${de.s} foi ao aeroporto se despedir.`, livre: `No ${de.s}, tiraram a sua foto do corredor com cuidado.`, grana: `No ${de.s}, jogaram moedas no seu carro. Você contou: dava um café.`, rival: `Os muros da cidade amanheceram com o seu nome e três palavras que não cabem aqui.` }[tp];
  const volt = S.hs.some(h => h.c === my), qf = famFrase(G, false), qn = (qf.match(/está (.+?), com/) || [])[1];
  const t = p.c === my ? `Você ${volt ? 'voltou para o' : 'assinou com o'} ${para.s}, o time do seu coração. ${qn ? B.freshPick('ft_apr', [`Na apresentação estava ${qn}, com a camisa antiga que não fecha mais.`, `Na apresentação, ${qn} chorou antes de você e culpou o ar-condicionado.`, `Na apresentação estava ${qn}, com o pôster do seu quarto debaixo do braço, ainda com as marcas de fita.`, `Na apresentação, ${qn} filmou tudo com o dedo na frente da câmera.`]) : qf}${via}` : `Contrato assinado: você é do ${para.s} até ${S.con.ate}. ${reac}${via}${dzl}`;
  return { t, icon: para.i, c: 'good big', confetti: p.c === my || p.t > 2, html: `<p class="ft-r">${esc(t)}</p><p class="ft-m">Luvas: <b>${B.fmt(luv)}</b> · salário: <b>${B.fmt(B.price(p.sal))}</b> por ano${multa ? ` · multa que você pagou: <b>${B.fmt(B.price(multa))}</b>` : ''}</p>` };
};
const verProposta = async (G, S, f, p) => {
  const c = club(p.c), de = club(S.cid), livre = !S.con || S.con.ate <= G.year, X = ctx(G), rest = S.con ? Math.max(0, S.con.ate - G.year + 1) : 0;
  const tp = tipoSaida(G, S, f, p), aviso = tp === 'rival' ? `A torcida do ${de.s} nunca vai perdoar.` : tp === 'grana' ? `A torcida do ${de.s} vai lembrar que foi por dinheiro.${S.jur ? ' Você beijou o escudo, e tem vídeo.' : ''}` : tp === 'amor' ? `A torcida do ${de.s} vai entender.` : `No ${de.s}, você sai sem festa e sem briga.`;
  const pay = (p.tp === 'cor' || p.tp === 'casa') && !livre;
  const fora = c.k && c.k !== G.country && B.COUNTRIES[c.k];
  let out = null;
  await UI().modal({
    icon: c.i, title: c.n, plain: true,
    html: `<p>${esc(p.pq || (p.pq = B.freshPick('ft_pq_' + p.tp, PORQ[p.tp])))}</p><table class="ft-tb"><tr><td>Divisão</td><td>${esc(p.t >= 3 || c.k === 'BR' ? SP.TIERS[p.t].n : 'primeira divisão')}${fora ? ` · ${esc(fora.name)} ${fora.flag}` : ''}</td></tr><tr><td>Salário</td><td><b>${B.fmt(B.price(p.sal))}</b>/ano <small>(hoje: ${B.fmt(B.price(S.con ? S.con.sal : 0))})</small></td></tr><tr><td>Luvas</td><td>${B.fmt(B.price(p.luv))}</td></tr><tr><td>Contrato</td><td>${B.anos(p.an)}</td></tr><tr><td>Multa</td><td>${livre ? 'nenhuma, seu contrato acabou' : pay ? `${B.fmt(B.price(red(S.con.sal * 0.4)))}, do <b>seu</b> bolso` : `o ${esc(c.s)} paga (${B.fmt(B.price(red(S.con.sal * (0.5 + rest * 0.6))))})`}</td></tr></table><p class="ft-m">📣 ${esc(aviso)}</p>`,
    choices: [
      { t: `Assinar com o ${c.s}`, cls: 'primary', fx: async () => { out = await assina(G, S, f, p); return Object.assign({}, out); } },
      { t: 'Recusar', sub: p.t > f.tier || p.sal > (S.con ? S.con.sal : 0) * 1.2 ? 'a torcida vai saber' : '', fx: () => { out = recusa(G, S, f, p); return out; } },
      { t: 'Deixar em cima da mesa', cls: 'soft' }
    ]
  });
  return out;
};
const FICO = ['Um senhor te parou no mercado, segurou o seu braço e não conseguiu falar.', 'No jogo seguinte, estenderam uma faixa com o seu nome. Faltou uma letra e ninguém ligou.', 'O roupeiro soube antes de todo mundo e passou a sua camisa duas vezes.', 'A padaria do bairro criou um salgado com o seu nome. Tem muito recheio.', 'Seu telefone tocou até de madrugada. Era a torcida, uma pessoa de cada vez.', 'Batizaram três crianças com o seu nome naquele mês. Uma delas, com o apelido.', 'O presidente chorou na sala dele. Depois chorou de novo, fazendo a conta do salário.', 'Pintaram você no muro do estádio. O nariz é de outra pessoa.'];
const recusa = (G, S, f, p) => {
  S.pr = S.pr.filter(x => x !== p); const de = club(S.cid), c = club(p.c);
  if (p.tp === 'cor') { B.stat('hap', -3); return { t: `Você disse não para o ${c.s}. Do outro lado, alguém respondeu "a gente entende" e não entendeu.`, icon: '📵', nolog: true }; }
  if (p.t > f.tier || p.sal > (S.con ? S.con.sal : 0) * 1.2) {
    S.tor = clamp(S.tor + 12); S.fico = (S.fico || 0) + 1; B.memory(`Recusou o ${c.s} para ficar no ${de.s}`, '❤️');
    const fico = `Você recusou o ${c.s} e ficou no ${de.s}. ${B.freshPick('ft_fico', FICO)}`;
    return { t: fico, icon: '❤️', c: 'good', html: `<p class="ft-r">${esc(fico)}</p>${chips([['📣 torcida', 12]])}` };
  }
  return { t: `O ${c.s} agradeceu a atenção e ligou para o próximo da lista.`, icon: '📵', nolog: true };
};
const conversaCon = async (G, S, f) => {
  if (!B.limit('ft_con', 1)) return { t: 'O diretor já te recebeu este ano. A porta dele tem uma placa nova: "Em reunião".', icon: '🗂️' };
  const c = club(S.cid); let out = null; const X = ctx(G);
  const ops = [
    { t: 'Renovar por amor', sub: '−20% de salário, mais 3 anos, torcida nas nuvens', fx: () => { S.con.sal = Math.round(S.con.sal * 0.8); S.con.ate = Math.max(S.con.ate, G.year) + 3; S.fico = (S.fico || 0) + 1; return (out = res(`Você renovou com o ${c.s} por menos. O diretor pediu para repetir, porque achou que tinha ouvido errado.`, { ch: efe(G, S, { tor: 14, hap: 4 }, X), c: 'good' })); } },
    { t: 'Pedir aumento', sub: seco(clamp(0.25 + (S.nt - 6.4) * 0.35, 0.08, 0.9)), fx: () => { if (CH(clamp(0.25 + (S.nt - 6.4) * 0.35, 0.08, 0.9))) { S.con.sal = Math.round(S.con.sal * 1.25); S.con.ate = Math.max(S.con.ate, G.year) + 2; return (out = res('Saiu: 25% a mais e dois anos de contrato. O diretor assinou olhando para o teto.', { c: 'good', ch: efe(G, S, { tor: -2 }, X) })); } return (out = res('O diretor te mostrou a planilha, o buraco na planilha e a foto dos filhos. Você saiu pedindo desculpa.', { c: 'bad', ch: efe(G, S, { mor: -2 }, X) })); } }
  ];
  if (S.emp === 'g') ops.push({ t: 'Romper com o Dr. Gomides', sub: `ele fica com 30% de tudo · multa ${B.fmt(B.price(red(S.con.sal * 0.5)))}`, fx: () => { const v = B.price(red(S.con.sal * 0.5)); if (!B.pay(v)) return (out = res('Faltou dinheiro para a multa. O Dr. Gomides ofereceu um empréstimo.', { c: 'bad' })); S.emp = 'f'; B.memory('Se livrou do Dr. Gomides', '🕴️'); return (out = res('Você pagou a multa e leu a página nove para ele, em voz alta. Agora o seu salário é seu.', { c: 'good', ch: efe(G, S, { hap: 8 }, X) })); } });
  ops.push({ t: 'Só dar bom-dia', sub: 'sair como entrou', fx: () => (out = res('Você deu bom-dia. O diretor ficou desconfiado o resto da semana.')) });
  await cartao({ icon: '🗂️', title: 'Sala do diretor', html: `<p>Contrato até <b>${S.con.ate}</b>, ${B.fmt(B.price(S.con.sal))} por ano${S.emp === 'g' ? ', menos a parte do Dr. Gomides' : ''}. O diretor ofereceu café e não ofereceu cadeira.</p>` }, ops);
  return null;
};

// =====================================================================
// O ANO (roda sozinho)
// =====================================================================
const popProposta = (G, S, f) => {
  const p = S.pr.find(x => x.tp === 'cor' && x.t >= f.tier - 1) || S.pr.find(x => x.t > f.tier); if (!p) return;
  if (S.pp && G.year - S.pp < 4) return; if (B.anoCheio && B.anoCheio(G)) return;
  if (!CH(p.t >= 2 ? 0.7 : 0.35)) return;
  S.pp = G.year; const e = EV('ft_proposta'); if (e) B.fireEvent(e);
};
const subirPro = (G, S, f) => {
  const sk = skT(G), base = club(S.cid), lv = sk >= 58 ? 2 : sk >= 46 ? 1 : 0, dc = divDe(G, S.cid); let id = S.cid, t = Math.min(dc, lv), emp = false;
  if (dc > lv) { emp = true; id = escolheClube(G, S, lv) || S.cid; t = club(id).t <= 2 ? divDe(G, id) : lv; if (t > lv) t = lv; }
  S.hs = emp ? [{ c: S.cid, a: S.ini || G.year, b: G.year, s: 'amor', t: 55, j: 0, g: 0, ti: 0 }] : S.hs;
  const X0 = S.tor, aj = S.amj; entra(G, S, f, id, t, SP.TIERS[t].sal, 3); f.moved = null; S.amj = aj; S.dzc = 0; S.tor = clamp(Math.round(X0 * 0.4 + 28)); S.y = S.pg = G.year - 1; S.ini = G.year;
  const c = club(id);
  B.log(emp ? `Você subiu para o profissional do ${base.s} e já saiu emprestad${B.o()} para o ${c.s}, para "ganhar rodagem". ⚽` : `Você subiu para o time profissional do ${c.s}! ⚽`, 'good big');
  B.memory('Estreou como profissional no ' + c.s, '⚽');
};
SP.fbAno = G => {
  const f = fbOf(G); if (!f) return;
  if (f.stage === 'aposentado') { if (G.ft && G.ft.pos && !G.ft.v2 && !longe(G) && f.seasons >= 3 && CH(0.13)) B.cor({ k: 'ft', p: 1, fn: () => B.freshPick('ft_ex', D.EXCRAQUE) }); return; }
  if (longe(G)) { SP.endFor(G, ['fb']); return; } // contrato não sobrevive à cadeia nem a 3 anos em Marte
  const S = st(G), a = G.me.age;
  if (f.stage === 'base') {
    const jogou = S.y === G.year - 1 && S.pl === G.year - 1;
    B.skill('futebol', jogou ? R(1, 4) : R(2, 6)); const sk = skT(G); S.s = null; S.y = Math.min(S.y ?? G.year - 1, G.year - 1);
    if (a >= 16 && sk >= 40 && SP.agendaFull(G, 'fb')) { if (CH(0.5)) B.log('O clube queria te profissionalizar, mas sua agenda não deixa.'); }
    else if (a >= 16 && sk >= 40) subirPro(G, S, f);
    else if (a >= 19) { B.log(`Você foi dispensad${B.o()} da base do ${club(S.cid).s}. O treinador leu o seu nome sem levantar os olhos. O sonho acabou num banco de rodoviária.`, 'bad'); G.career.fb = null; S.disp = G.year; }
    else B.cor({ k: 'ft', p: 1, fn: () => TX(B.freshPick('ft_base', D.BASEANO), ctx(G)) });
    return;
  }
  const y0 = G.year - 1;
  // suspensão do caso das apostas
  if (S.apo === 2 && G.year - S.apy >= 2 && CH(0.4)) { S.apo = 3; S.susp = G.year; S.tor = clamp(S.tor - 30); B.fame(-6); B.stat('hap', -12); S.s = null; S.y = G.year; S.pg = Math.max(S.pg || 0, y0); f.seasons++; B.log('O caderno do senhor simpático apareceu, com o seu nome na letra S. Um ano de suspensão, e o vestiário mudou de assunto quando você entrou.', 'bad big'); B.memory('Suspens' + B.o() + ' por um cartão amarelo vendido', '🟨'); return; }
  if (S.y < y0) simula(G, S, f, y0);
  if ((S.pg ?? y0) < y0) { const v = SP.starEarn(B.price(S.con ? S.con.sal : SP.TIERS[f.tier].sal)); if (S.emp === 'g') B.money(-Math.round(v * 0.3)); S.pg = y0; }
  if (a >= 31) B.skill('futebol', -R(2, 5) + (S.pl === y0 ? 1 : 0)); else B.skill('futebol', R(0, 3));
  const sk = skT(G), lim = (S.pos === 'gol' ? 41 : 38) + (S.pl === y0 ? 2 : 0);
  if (a >= lim || (a >= 33 && sk < 40 && S.pl !== y0) || (a >= 36 && sk < 34)) { const r = aposenta(G, S, f, true); B.log(r.t, 'good'); return; }
  if (S.tec && G.year - S.tec.y >= 2 && CH(0.4)) { novoTec(G, S); S.ntc = G.year; }
  // fim de contrato que ninguém resolveu na tela
  if (S.con && S.con.ate < y0) S.con.ate = y0;
  if (S.con && S.con.ate === y0) {
    if (sk < NEED[f.tier] - 13 && f.tier > 0 && f.tier !== 2 || sk < NEED[f.tier] - 20 && f.tier > 0) {
      const t = Math.min(f.tier - 1, 2), id = escolheClube(G, S, t), velho = club(S.cid).s; registraSaida(G, S, S.tor >= 70 ? 'amor' : 'livre');
      const c = club(id), tr = club(S.cid); entra(G, S, f, id, t, mercado(G, S, t), 2);
      let mv = ''; if (c.k && c.k !== G.country) mudaPaisAuto(G, c); else mv = mudaCidade(G, c);
      B.log(`O ${velho} não renovou. Quem ligou foi o ${c.s}, e você atendeu no segundo toque.${mv}`, 'bad');
    } else { contrato(G, S, f.tier, Math.max(mercado(G, S, f.tier) * (S.emp === 'g' ? 0.95 : 1), SP.TIERS[f.tier].sal * 0.65), R(2, 3)); S.ren = G.year; }
  }
  // corpo
  if (!S.les && G.year - (S.ly || 0) >= 2 && CH(0.06 + S.fis / 500 + (a >= 31 ? 0.03 : 0))) { S.les = { p: R(0, 3), x: R(0, 2) }; S.ly = G.year; }
  const am = amigo(G, S); if (am && !S.amj && f.moved !== G.year && CH(0.14)) { S.amj = 1; B.bond(am, 8); B.cor({ k: 'ft', p: 2, fn: () => `🫂 ${am.first} assinou com o ${club(S.cid).s}. Pediram o mesmo quarto na concentração antes de perguntar o salário.` }); }
  janela(G, S, f);
  if (f.called !== G.year) popProposta(G, S, f);
  // quem você ensinou
  if (S.pro && S.pro.b && !S.pro.f && G.year - S.pro.y >= 4 && CH(0.4)) { S.pro.f = 1; B.cor({ k: 'ft', p: 2, fn: () => S.pro.b === 2 ? `⚽ ${S.pro.n} fez um gol de escanteio e apontou para a câmera: "Esse ${g('o senhor', 'a senhora')} me ensinou." Você assistiu em pé.` : `⚽ ${S.pro.n} estourou de vez. Numa entrevista, disse que você ensinou "quase tudo". Fez uma pausa no quase.` }); }
  if (f.called === G.year && G.year % 4 === 2 && SP.copaRes(G) == null) { const e = EV('ft_copa'); if (e) B.fireEvent(e); }
};
const mudaPaisAuto = (G, c) => { const volta = c.k === patria(G), k = B.COUNTRIES[c.k]; if (!k) return; G.country = c.k; G.city = c.ci || PK(k.cities); const casa = volta && (G.assets || []).find(x => x.kind === 'casa'); if (casa) { G.home = casa.uid; G.rent = null; } else { G.home = null; G.rent = { name: 'Apartamento mobiliado perto do CT', cost: 48000, city: G.city }; } B.incFlag('countries'); S0lin(G); try { B.sys.home.sync(G); } catch (e) { } B.memory(volta ? `Voltou ${PRA(c.k)}` : `Foi jogar ${EM(c.k)}, no ${c.s}`, k.flag); const ch = volta && B.sys.travel && B.sys.travel.chegou ? B.sys.travel.chegou(G) : ''; if (ch) B.log(ch, 'good'); };
const aposenta = (G, S, f, sozinho) => {
  registraSaida(G, S, S.tor >= 55 ? 'amor' : 'livre'); f.stage = 'aposentado'; if (/^Jogador/.test(G.career.special || '')) G.career.special = null;
  S.fim = G.year; S.pr = []; S.s = null; S.les = null; S.dsp = S.dsp || 0; cola(G, S, 'des', G.year);
  B.memory('Pendurou as chuteiras', '👟');
  const am = amigo(G, S); if (am && am.job && /^jogador/.test(am.job)) am.job = am.g === 'f' ? 'ex-jogadora de futebol' : 'ex-jogador de futebol';
  const t = `Você pendurou as chuteiras: ${pl(S.j, 'jogo', 'jogos')}, ${S.pos === 'gol' ? pl(S.cs, 'jogo sem levar gol', 'jogos sem levar gol') : pl(f.goals, 'gol', 'gols')} e um joelho que prevê chuva. ${sozinho ? `O ${melhorClube(G, S).s} quer fazer um jogo de despedida.` : ''}`.trim();
  return { t, icon: '👟', c: 'good' };
};
const melhorClube = (G, S) => { const L = S.hs.slice().sort((x, y) => (y.t + (y.b - y.a) * 4 + y.ti * 5) - (x.t + (x.b - x.a) * 4 + x.ti * 5)); return club(L.length ? L[0].c : S.cid); };

// ---------- as funções antigas continuam valendo ----------
SP.signFb = (tier, stage) => {
  const G = B.G; let f = fbOf(G); if (!f) f = G.career.fb = { goals: 0, seasons: 0, caps: 0, titles: 0, ballon: 0 };
  const S = cria(G, G.ft && G.ft.pos); const id = escolheClube(G, S, tier) || 'bobofc';
  if (stage === 'pro') { entra(G, S, f, id, tier, SP.TIERS[tier].sal, 2); S.y = S.pg = G.year - 1; S.ini = G.year; } else entraBase(G, S, f, id);
};
SP.fbRetire = () => aposenta(B.G, st(B.G), fbOf(B.G), true);
SP.transfer = () => {
  const G = B.G, f = fbOf(G), S = st(G);
  if (f.moved === G.year) return { t: 'Você acabou de trocar de clube este ano. Deixa a poeira baixar antes de arrumar as malas de novo.', icon: '✈️' };
  if (!B.limit('fbtransfer', 1)) return { t: 'Seu empresário já ligou para todo mundo este ano. Dois deles mudaram de número.', icon: '📵' };
  const n0 = S.pr.length, sk = skT(G); S.val = G.year;
  let lvl = 0; NEED.forEach((n, i) => { if (sk >= n - 1) lvl = i; });
  const t = CH(0.5) && lvl > f.tier && (f.tier < 2 || podeFora(G)) ? f.tier + 1 : CH(0.45) && sk >= NEED[f.tier] - 6 ? f.tier : -1;
  if (t >= 0) { const id = escolheClube(G, S, t, S.pr.map(p => p.c)); if (id) { const sal = red(mercado(G, S, t) * (t > f.tier ? 1 : 1.15)); S.pr.push({ c: id, t, tp: t > f.tier ? 'sobe' : 'grana', sal, luv: red(sal * 0.2), an: 3 }); } }
  S.tor = clamp(S.tor - 4);
  return S.pr.length > n0 ? { t: `Seu telefone tocou: o ${club(S.pr[S.pr.length - 1].c).s} quer conversar. A proposta está na sua mesa.`, icon: '📞', c: 'good', nolog: true, keep: true } : { t: B.freshPick('ft_semprop', ['Ninguém se interessou. Seu empresário disse que o mercado está "em contemplação".', 'Seu empresário mandou o seu DVD para onze clubes. Voltaram nove, um deles rebobinado.', 'Nada por enquanto. Um clube pediu para falar com você e era cobrança.', 'O mercado está frio. Seu empresário também, faz uma semana.']), icon: '📵', c: 'bad', nolog: true, keep: true };
};

// ---------- base ----------
const entraBase = (G, S, f, id) => {
  const c = club(id); f.tier = 0; f.stage = 'base'; f.club = c.n; S.cid = id; S.cl = { a: G.year, j: 0, g: 0, ti: 0 }; S.y = G.year - 1; S.ini = G.year; S.tor = 40; S.mor = 50; S.s = null; delete S.disp;
  G.career.special = null; cola(G, S, 'base', G.year);
};
const clubeBase = G => {
  const my = meuTime(G), L = doPais(G, G.country === 'BO' ? 'BO' : G.country), c = id => club(id);
  if (my && c(my).k === (G.country === 'BO' ? 'BO' : 'BR') && (G.country === 'BR' || G.country === 'BO') && CH(c(my).cs.includes(G.city) ? 0.6 : 0.3)) return my;
  const perto = L.filter(x => c(x).cs.includes(G.city) && c(x).t <= 2); if (perto.length) return PK(perto);
  const peq = L.filter(x => c(x).t <= 1); return PK(peq.length ? peq : L.length ? L : ['bobofc']);
};
const escolhePos = async G => {
  const ks = Object.keys(D.POS); let r = null;
  const i = await UI().modal({ icon: '📋', title: 'Você joga de quê?', plain: true, text: 'O treinador pergunta sem levantar os olhos da prancheta. A resposta muda os lances, os números e a sua vida no vestiário.', choices: ks.map(k => ({ t: `${D.POS[k].i} ${D.POS[k].n[fem(G) ? 1 : 0]}`, sub: D.POS[k].d, cls: 'soft' })) });
  r = ks[i] || 'ata'; return r;
};
SP.peneira = async () => {
  const G = B.G;
  if (!B.limit('peneira', 1)) return { t: 'Uma peneira por ano. O treinador já te viu, e você também já viu o treinador.', icon: '⏳' };
  const pos = await escolhePos(G), sk = skT(G), pf = G.ft && G.ft.pf, pai = pf ? 0.08 : 0; let ok, tx = '';
  const pp = b => clamp(b - 0.22 + sk / 90 + pai, 0.08, 0.92);
  if (pos === 'ata') { const n = await B.mini.penalty({ title: '🥅 Peneira', sub: 'Escolha o canto. 5 cobranças.', n: 5 }); ok = n >= 3 && (sk >= 20 || n === 5) || (n === 2 && sk >= 45); tx = `Você fez ${n} de 5.`; }
  else if (pos === 'gol') { const r = B.m3 && B.m3.play ? await B.m3.play('ft_defesa', { n: 3, sk, title: 'Peneira', nome: G.me.first }) : { auto: true }; ok = r.auto ? CH(pp(0.4)) : r.q >= 1 && (sk >= 12 || r.q === 2 || CH(0.5)); tx = ok ? 'Você fechou o gol.' : 'Passaram algumas, e uma delas por baixo.'; }
  else {
    let q = null; const op = [['Fazer o simples, sem errar', 0.42, 'F', 'Você não errou nada. O treinador sublinhou "não errou nada".', 'Você fez o simples. Quarenta e nove outros também.'], ['Correr até alguém reparar', 0.38, 'R', 'Você correu tanto que o treinador cansou e te aprovou.', 'Repararam. Mandaram beber água.'], ['Inventar moda', 0.3, 'A', 'Você deu um drible que o treinador pediu para repetir, para ter certeza.', 'O drible era novo até para você.']];
    await cartao({ icon: '🥅', title: 'Peneira', text: D.PENEIRA[pos] }, op.map(o => ({ t: o[0], sub: `${D.EST[o[2]].i} ${D.EST[o[2]].n} · ${seco(pp(o[1]))}`, fx: () => { ok = CH(pp(o[1])); q = o; return res(o[ok ? 3 : 4], { c: ok ? 'good' : 'bad' }); } })));
  }
  if (ok) {
    let f = fbOf(G); if (!f) f = G.career.fb = { goals: 0, seasons: 0, caps: 0, titles: 0, ballon: 0 };
    const S = cria(G, pos); S.num = PK(NUMS[pos]); entraBase(G, S, f, clubeBase(G)); if (pos === 'zag' || pos === 'gol') delete S.rec;
    B.skill('futebol', 5); const c = club(S.cid); B.memory('Passou na peneira do ' + c.s, '⚽');
    if (G.tc && S.cid === meuTime(G)) G.tc.pc = 'base:' + c.n;
    return { t: `${tx} Passou na peneira do ${c.s}${S.cid === meuTime(G) ? ', o time do seu coração' : ''}! ${pf && pf.n ? B.freshPick('ft_decasa', [`Na lista escreveram “${g('o menino', 'a menina')} de ${pf.n}”, e só depois o seu nome.`, `O treinador viu ${pf.n} jogar no ${pf.c}. Avisou que vai te cobrar o dobro, por carinho.`, `O porteiro contou um lance de ${pf.n} inteiro, com gestos, antes de abrir o portão para você sair.`, `O roupeiro te deu a camisa e disse que ${pf.n} também reclamava do tamanho.`]) : 'O roupeiro te entregou uma camisa dois números maior e disse que era para crescer dentro dela.'} ⚽`.trim(), icon: c.i, c: 'good big', confetti: true };
  }
  B.skill('futebol', 2); B.stat('hap', -3); if (G.ft) G.ft.pn = (G.ft.pn || 0) + 1;
  return { t: `${tx} ${B.freshPick('ft_penf', [`O treinador disse: "Volta ano que vem, ${g('garoto', 'garota')}." Falou isso para quarenta e um.`, 'Leram onze nomes. O décimo primeiro parecia o seu até a última sílaba.', 'Você voltou de ônibus, com a chuteira no colo e a janela aberta.', 'O treinador apertou a sua mão. Com quem passava, ele só fazia que sim com a cabeça.'])}`.trim(), icon: '🥅', c: 'bad' };
};
// um ano de base: um lance e um dia de alojamento
const jogaBase = async (G, S, f) => {
  const et = S.s && S.s.y === G.year ? S.s.i : 0; if (!S.s || S.s.y !== G.year) S.s = { y: G.year, i: 0, tm: nomeL(G.me.g, G.country), b: 1, nt: 6, g: 0, a: 0, cs: 0, m: [] };
  const s = S.s;
  if (et === 0) {
    const n = { r: PK(adversariosBase(G, S)), w: R(0, 5), t: R(60, 78) }, X = ctx(G, { op: club(n.r), w: n.w, m: n.t });
    const pool = poolLance(G, S, X, 'liga').filter(l => !['tela', 'caramelo', 'luz', 'vaia', 'dezpede', 'goltorto', 'nove', 'zagfalta'].includes(l.id));
    const sc = tira(pool.filter(l => l.pos !== '*' && !['ggrade', 'zamarelo', 'dezm', 'gmenos'].includes(l.id)), S, 'vl', 16);
    const sk0 = S.mor;
    const d = await jogo(G, S, f, X, sc, { s, w: n.w, m: n.t, sd: n.t + n.w, ic: '🌱', nome: `Sub-${Math.min(20, Math.max(11, G.me.age + 1))}`, a: club(S.cid).s, b: club(n.r).s, mata: false, peso: 1, k: 'base', p: o => prob(G, S, f, o) });
    if (d) { B.skill('futebol', d.ok ? 3 : 1); s.i = 1; }
  } else {
    const X = ctx(G), pool = D.BASE.filter(b => { try { return !once(S, b.id) && (!b.cond || b.cond(X)); } catch (e) { return false; } });
    const sc = tira(pool.length ? pool : D.BASE.filter(b => ['aloja', 'olheiro', 'finalsub', 'tamanho'].includes(b.id)), S, 'vs', 13); S.un.push(sc.id);
    await cenaGente(G, S, sc, X, 'Alojamento da base'); s.i = 2; S.y = G.year; S.pl = G.year; S.s = null;
  }
  return null;
};
const adversariosBase = (G, S) => { const L = doPais(G, club(S.cid).k || 'BR').filter(x => x !== S.cid); return L.length >= 3 ? L : L.concat(((B.COUNTRIES[G.country] || {}).cities || ['Vila Nova']).map(x => 'c:' + x)); };

// =====================================================================
// SELEÇÃO E COPA
// =====================================================================
// antes do calendário (world.js, ordem 4): se você está na lista, o resultado é com você
B.on('year', G => {
  const f = fbOf(G), S = G.ft; if (!f || !S) return;
  if (S.cp && S.cp.y < G.year && S.cp.fim == null) S.cp = null; // fim 0 é "caiu nas oitavas": a campanha acabou e conta como Copa jogada
  if (f.stage !== 'pro' || G.year % 4 !== 2 || longe(G) || G.me.age < 18 || G.royal) return;
  const se = SP.selecao(G); if (SP.copaRes(G) != null) return;
  const sk = skT(G), nS = se.br ? 72 : ['AO', 'KR', 'AU', 'CA', 'US', 'JP', 'BO'].includes(se.k) ? 58 : 66;
  const mal = S.les || (S.s && S.s.fora) || (S.r && S.r.y === G.year - 1 && S.r.fo);   // machucado não vai para a Copa
  const vai = !mal && f.tier >= (se.br ? 2 : 1) && sk >= nS - (S.lem ? 8 : 0) && CH(S.sv >= G.year - 1 ? 0.9 : S.nt >= 7 ? 0.7 : 0.4);
  if (!vai) { if (f.tier >= 1 && sk >= nS - 14) S.qs = G.year; return; }
  f.called = G.year; S.lem = 0; S.cop_ = 1;
  if (!G.flags.selecao) { G.flags.selecao = true; B.memory('Convocad' + B.o() + ' para a ' + se.n, '🟡'); }
  S.fw = [G.flags.w_copa, G.flags.selFora]; if (se.br) G.flags.w_copa = G.year; else G.flags.selFora = G.year;
}, 3);
B.on('year', G => {
  const S = G.ft; if (!S || !S.cop_) return; delete S.cop_;
  const [a, b] = S.fw || []; delete S.fw; const se = SP.selecao(G);
  if (se.br) { if (a == null) delete G.flags.w_copa; else G.flags.w_copa = a; } else if (b == null) delete G.flags.selFora; else G.flags.selFora = b;
}, 5);
const FASES = ['Oitavas de final', 'Quartas de final', 'Semifinal', 'Final'];
const copaCria = (G, S) => {
  const se = SP.selecao(G), L = B.shuffle(D.PAISES.filter(p => p[3] !== se.k)), top = L.filter(p => ['AR', 'FR', 'DE', 'IT', 'ES', 'GB', 'BR', 'NL'].includes(p[3])), o = [L.find(p => !top.includes(p)), top[0], top[1], top[2]];
  S.cp = { y: G.year, i: 0, r: o.map(x => D.PAISES.indexOf(x)), tm: nomeL(G.me.g, se.k === 'BO' || !B.COUNTRIES[se.k] ? 'BR' : se.k), tn: nomeL('m', se.k === 'BO' || !B.COUNTRIES[se.k] ? 'BR' : se.k), q: [], nt: 6, g: 0, a: 0, cs: 0 };
  return S.cp;
};
const nomeSel = se => (B.COUNTRIES[se.k] || {}).name || 'Seleção';
const copaFecha = (G, S, f, cp, campeao, auto) => {
  const se = SP.selecao(G); cp.fim = campeao ? 'V' : cp.i; f.caps += Math.max(3, cp.q.length + 2);
  if (campeao) {
    f.titles++; G.flags.worldCup = true; if (G.tc && G.tc.pt != null) G.tc.pt++;
    if (se.br) G.flags.w_copa = G.year; else { G.flags.selCopa = G.year; if (G.flags.w_copa !== G.year) G.flags.quiz_copa_fora = G.year; }
    B.fame(20); B.stat('hap', 25); B.memory(B.g('CAMPEÃO DO MUNDO!', 'CAMPEÃ DO MUNDO!'), '🏆'); cola(G, S, 'mun', G.year); if (B.confetti) B.confetti(160); S.tor = clamp(S.tor + 10);
    B.log(`${se.br ? 'O BRASIL' : 'A ' + se.n.toUpperCase()} É CAMPE${se.br ? 'ÃO' : 'Ã'} DO MUNDO, e você estava lá dentro! ${se.flag}🏆 ${B.freshPick('ft_mundo', ['A taça é mais leve do que parece. Você, não: chorou até o ônibus.', 'Seu telefone recebeu nove mil mensagens. Você abriu uma, a de casa.', 'Você dormiu com a medalha e acordou com a marca dela no peito.', 'Na sua rua, soltaram fogos até acabar o estoque do bairro.'])}`, 'good big');
  } else {
    if (se.br) G.flags.quiz_copa_fora = G.year; else G.flags.selFora = G.year;
    const fs = FASES[Math.min(3, cp.i)].toLowerCase(), em = fs === 'final' ? 'na final' : fs === 'semifinal' ? 'na semifinal' : `nas ${fs}`;
    B.stat('hap', cp.i >= 3 ? -14 : -9); B.fame(cp.i >= 2 ? 5 : 2);
    B.log(`Você jogou a Copa, e ${se.br ? 'o Brasil' : 'a ' + se.n} caiu ${em}. ${B.freshPick('ft_copafora', ['No avião de volta, ninguém pediu o cardápio.', 'Você trouxe a areia do hotel no tênis e não quis limpar.', 'No aeroporto, uma criança te deu um desenho em que vocês ganhavam.', 'O vestiário ficou em silêncio até o massagista tossir.', 'Você guardou a camisa sem lavar.'])}`, 'bad');
  }
};
const copaJoga = async (G) => {
  const S = st(G), f = fbOf(G); if (!f || f.called !== G.year) return null;
  const cp = S.cp && S.cp.y === G.year ? S.cp : copaCria(G, S); if (cp.fim != null) return null;
  const se = SP.selecao(G), a = nomeSel(se), pre = SP.copaRes(G); let gd = 0;
  while (!cp.fim && gd++ < 5) {
    const op = D.PAISES[cp.r[cp.i]], w = R(0, 5), m = cp.i === 3 ? R(84, 90) : R(74, 89);
    const X = ctx(G, { op, w, m, copa: cp }), pool = poolLance(G, S, X, 'S').filter(l => !['caramelo', 'luz', 'goltorto', 'vaia'].includes(l.id));
    const fim = cp.i === 3 ? pool.filter(l => l.k === 'S' && l.id !== 'chino') : cp.i === 0 ? pool.filter(l => !/prorro/.test(l.id)) : pool, sc = tira(fim.length ? fim : pool, S, 'vl', 16);
    const f2 = Object.assign({}, f, { tier: Math.min(4, se.br ? 3 : 2) });
    // na Copa o craque aparece, e a preparação cura o cansaço e a dor do ano
    const d = await jogo(G, S, f2, X, sc, { s: cp, w, m, sd: m + w, ic: '🌍', nome: FASES[cp.i] + ' da Copa', a: a, b: op[0], mata: 2, du: [0.1, 0.16, 0.22, 0.28][cp.i], peso: 1.2, k: 'S', x: cp.i, p: o => prob(G, S, f2, o, [-0.33, -0.52, -0.64, -0.7][cp.i] + clamp((skT(G) - 88) / 190, 0, 0.11) + (S.fis || 0) / 700 + (S.dor ? 0.08 : 0)) });
    if (!d) return null;
    let v = d.pen || d.v; if (pre === 'fora' && cp.i === 3) v = 'D'; if (pre === 'campeao') v = 'V';
    cp.q.push([op[0], d.q[0], d.q[1], v]);
    if (v !== 'V') { copaFecha(G, S, f, cp, false); break; }
    cp.i++; if (cp.i >= 4) { copaFecha(G, S, f, cp, true); break; }
  }
  return copaResumo(G, S, cp, se);
};
const copaResumo = (G, S, cp, se) => {
  const ok = cp.fim === 'V', a = nomeSel(se), li = cp.q.map((x, i) => `<li class="${x[3]}"><small>${FASES[i]}</small><span>${esc(a)} <b>${x[1]} x ${x[2]}</b> ${esc(x[0])}${x[1] === x[2] ? x[3] === 'V' ? ' (pên.)' : ' (pên.)' : ''}</span></li>`).join('');
  const t = ok ? `${B.g('CAMPEÃO', 'CAMPEÃ')} DO MUNDO! Você beijou a taça e ela estava com gosto de quatorze outras pessoas.` : cp.i >= 3 ? 'Vice. A medalha é bonita e você ainda não consegue olhar para ela.' : 'Acabou a Copa. Você ficou no gramado até apagarem a luz.';
  return { t, icon: ok ? '🏆' : '🥀', title: ok ? 'O mundo é seu' : 'Fim de Copa', nolog: true, keep: true, c: ok ? 'good big' : 'bad', confetti: ok, html: `<p class="ft-r">${esc(t)}</p><div class="ft-cw">${ok ? `<div class="ft-one sm">${figSvg(G, S, S.fig.find(x => x[0] === 'mun'))}</div>` : ''}<ul class="ft-cp">${li}</ul></div>` };
};
const copaAuto = G => {
  const S = st(G), f = fbOf(G); if (!f || f.called !== G.year) return null; const cp = S.cp && S.cp.y === G.year ? S.cp : copaCria(G, S); if (cp.fim != null) return null;
  const pre = SP.copaRes(G), ok = pre === 'campeao' || (pre !== 'fora' && CH(0.03)); while (cp.i < 3 && (ok || CH(0.6))) cp.i++; if (ok) cp.i = 4; copaFecha(G, S, f, cp, ok, true);
  return { t: ok ? 'Você é ' + B.g('campeão', 'campeã') + ' do mundo e ainda está tentando entender.' : 'A Copa acabou antes da hora. Você desfez a mala devagar.', nolog: true, icon: ok ? '🏆' : '🥀', c: ok ? 'good big' : 'bad' };
};
SP.copaFinal = G => !(st(G) && st(G).cp && st(G).cp.y === G.year && st(G).cp.fim != null);

// =====================================================================
// O LANCE MAIS BONITO, NO RÁDIO
// gb = { y, a idade, c clube, r adversário, ra artigo, m minuto, w clima, q placar antes, k jogo, id cena, o opção, p passador, pt 'ami'|'dez'|'', b beleza, ct cidade, es estádio, f fatos, s semente, ps posição, n nome }
// =====================================================================
const candidato = (G, S, f, X, sc, o, inf, d) => {
  const oi = sc.o.indexOf(o); if (!o[6]) return;
  const kk = inf.k === 'S' ? 'S' : inf.k, ex = S.hs.some(h => X.op && h.c === X.op.id);
  let b = o[2] * 15 + (o[1] === 'A' ? 12 : 0) + ({ cls: 12, copa: 8, copa2: 22, fim: 10, S: 24 + (inf.x || 0) * 8, base: -18 }[kk] || 0) + (inf.m >= 85 ? 6 : 0) + R(0, 10) + (X.w === 3 ? 5 : 0) - (inf.auto ? 14 : 0);
  if (kk === 'fim' && inf.x === 'tit') b += 14; if (S.pos === 'gol' && o[3] === 'g') b += 30; if (S.pos === 'zag' && o[3] === 'g') b += 10;
  if (S.gb && S.gb.b >= b) return;
  const am = X.ami, pt = o[3] === 'g' && !['penal', 'falta', 'gsobe', 'contra', 'ponta'].includes(sc.id) ? (S.dez && S.dez.b >= 60 && !S.dez.p && kk !== 'base' && CH(0.35) ? 'dez' : am && CH(0.6) ? 'ami' : '') : '-';
  const fc = [], a = G.me.age, my = meuTime(G);
  if (S.s && S.s.volta) fc.push('les'); if (kk !== 'S' && X.op && X.op.id === my) fc.push('tra'); else if (kk !== 'S' && S.cid === my) fc.push('cor'); else if (ex) fc.push('ex');
  if (S.tor < 36) fc.push('vaia'); if (a <= 19) fc.push('jov'); if (a >= 34) fc.push('vet'); if (S.cap === S.cid && kk !== 'S') fc.push('cap'); if (S.pf) fc.push('pf'); if (S.hs.length === 0 && kk !== 'S' && a > 24) fc.push('uma'); if (S.pat === 'C') fc.push('chu');
  const fam = familia(G), q = fam.mae || fam.pai; if (q) fc.push(q.g === 'f' ? 'mae' : 'pai');
  const me = club(S.cid), casa = kk === 'S' ? null : CH(0.6) ? me : X.op && X.op.st ? X.op : me;
  S.gb = { y: S.s && kk !== 'S' ? S.s.y : G.year, a, c: kk === 'S' ? nomeSel(SP.selecao(G)) : me.s, r: X.v.r, ra: X.op && Array.isArray(X.op) ? X.op[1] : 'o', m: inf.m, w: X.w, q: placar0(sc, inf.sd), k: kk + (kk === 'S' ? inf.x : inf.x || ''), id: sc.id, o: oi, p: pt === 'dez' ? S.dez.n : pt === 'ami' ? am.first : pt === '-' ? '' : X.v.A, pt: pt === '-' ? '' : pt, b, es: casa ? casa.st : 'Estádio da Copa', cn: kk === 'cls' ? CLASS[[S.cid, X.op.id].sort().join('|')] || 'Clássico' : '', f: fc.slice(0, 6), s: R(1, 9999), ps: S.pos, n: nk(G, S) };
  S.gbn = 1;
  if (pt === 'dez') { S.dez.p = 1; S.dez.x = 1; S.dez.g = 1; B.memory(`${S.dez.n} passou a bola para você, uma vez`, '🔟'); }
};
// gol de quem deixa a vida andar sozinha: mais simples, mas de verdade
const golSim = (G, S, f, y) => {
  const c = D.POS[S.pos].c, L = D.LANCES.filter(l => !l.k && !l.cond && l.pos.includes(c) && l.o.some(o => o[6])); if (!L.length) return;
  const sc = PK(L), o = PK(sc.o.filter(x => x[6])), op = PK(adversarios(G, S, f)), X = ctx(G, { op: club(op), w: R(0, 5), m: R(60, 90) });
  const a0 = G.me.age; candidato(G, S, f, X, sc, o, { k: 'liga', w: X.w, m: X.v.m, sd: R(0, 9), auto: 1 }, null);
  if (S.gb) { if (S.gb.y === G.year || S.gb.y == null) { S.gb.y = y; S.gb.a = ageAt(G, y); } }
};
const seed = (n, i) => { let h = (n * 2654435761 + i * 40503) >>> 0; h ^= h >>> 13; h = Math.imul(h, 1274126177) >>> 0; return (h ^ (h >>> 16)) >>> 0; };
const alonga = n => { const m = n.match(/^(.*[aeiouáéíóúâêôãõ])([^aeiouáéíóúâêôãõ]*)$/i); return m ? m[1] + m[1].slice(-1).repeat(5) + m[2] : n + '!'; };
const jogoNome = b => /^S/.test(b.k) ? FASES[+b.k[1] || 0] + ' da Copa do Mundo' : b.k === 'cls' ? b.cn : b.k === 'copa2' ? 'Final de copa' : b.k === 'copa' ? 'Mata-mata' : b.k === 'fimtit' ? 'Jogo do título' : b.k === 'fimace' ? 'Jogo do acesso' : b.k === 'fimque' ? 'Jogo contra a queda' : b.k === 'base' ? 'Categoria de base' : 'Rodada de campeonato';
const narra = FT.narra = (G = B.G) => {
  const S = G.ft, b = S && S.gb; if (!b) return null;
  const sc = lance(b.id), o = sc && sc.o[b.o]; if (!o) return null;
  const pk = (i, L) => L[seed(b.s, i) % L.length], fe = fem(G), f = b.f || [], def = !'gpf'.includes(o[3]), N = b.n;
  const X = { fe, gf: {}, v: { N, A: b.p || 'o time', D: S.dez ? S.dez.n : '', m: b.m } };
  const L = [];
  L.push(['a', `${b.es}, ${b.y}. ${cap1(D.CLIMA[b.w][2])}. ${jogoNome(b)}: ${b.c} e ${b.r}.`]);
  L.push(['', pk(1, [`São ${b.m} minutos, amigo ouvinte, ${SCORE(b.q[0], b.q[1])}, e eu já fumei a unha inteira.`.replace('fumei', 'roí'), `${b.m} minutos no relógio, ${SCORE(b.q[0], b.q[1])} no placar, zero unha no meu dedo.`, `Tem ${b.m} de jogo, ${SCORE(b.q[0], b.q[1])}, e o meu comentarista está rezando.`])]);
  if (f.includes('vaia')) L.push(['', pk(2, [`${N} pega na bola e olha a vaia, olha a vaia...`, `A torcida já pediu a saída de ${N} duas vezes hoje.`])]);
  if (!def && b.p) L.push(['', b.pt === 'dez' ? pk(3, [`${b.p} tem a bola. ${b.p}, que não passa a bola nem para a própria sombra... PASSOU! ${b.p} PASSOU A BOLA!`, `Olha isso, minha gente: ${b.p} levantou a cabeça e tocou. Anota a data, que ${b.p} tocou!`]) : b.pt === 'ami' ? pk(3, [`Vem ${b.p}, que divide quarto com ${N} e sabe onde ${fe ? 'ela' : 'ele'} está até de olho fechado...`, `${b.p} procura ${N}. Esses dois se acham no escuro.`.replace('Esses dois', fe ? 'Essas duas' : 'Esses dois')]) : pk(3, [`${b.p} levanta a cabeça, procura alguém...`, `Vem ${b.p}, ajeita, olha, pensa...`, `A bola passa por ${b.p}, que não quer problema...`])]);
  if (f.includes('jov')) L.push(['', pk(4, [`${N} tem ${b.a} anos! ${b.a} anos! Eu tenho sapato mais velho!`, `São ${b.a} anos de idade, gente. ${b.a}!`])]);
  L.push(['j', cap1(TX(o[6] || '{N} aparece', X)) + '...']);
  L.push(['g', def ? pk(5, ['DEFENDEEEEEU!', 'NÃÃÃÃO! NÃO ENTROU!', 'SALVOOOOU!']) : 'GOOOOOOOOOOL!']);
  L.push(['n', `${alonga(N)}!`]);
  const F = {
    les: ['Esse joelho estava numa mesa de cirurgia faz sete meses, minha senhora!', 'O médico disse que não dava. Alguém liga para o médico!'], cor: [`${fe ? 'Essa menina' : 'Esse menino'} dormia com essa camisa, gente. Dormia com essa camisa!`, 'É o time da infância! Olha a mão no escudo, olha a mão no escudo!'],
    tra: ['É contra o time do coração! Não comemora. Põe a mão no rosto. Eu respeito, eu respeito!', `Marcou no time que amava quando era criança. Isso o cinema não inventa.`], ex: ['Contra a ex-casa! Baixou a cabeça, não comemora. Que educação, que educação!', `Eles venderam! O ${b.r} vendeu! Alguém assinou esse papel!`],
    vaia: ['E agora, cadê a vaia? CADÊ A VAIA?', 'A vaia virou palma no meio do caminho, eu ouvi, eu ouvi!'], vet: [`Aos ${b.a} anos! Tem gente dessa idade que não amarra o sapato!`, `Tem ${b.a} anos e corre para a bandeirinha como quem perdeu o ônibus!`], cap: ['A braçadeira! Beijou a braçadeira!', 'É quem manda nesse time, e mandou!'],
    pf: [`${fe ? 'Filha' : 'Filho'} de quem é! Eu narrei ${S.pf ? S.pf.n : 'essa família'} e estou narrando de novo!`, 'O sobrenome é o mesmo, o frio na barriga também!'], uma: [`Uma camisa só na vida! Uma camisa só!`, `Nunca saiu do ${b.c}. Nunca quis!`], chu: ['E com aquela chuteira horrorosa! Eu retiro o que disse da chuteira!'],
    mae: ['Tem uma mãe na arquibancada abraçando um desconhecido. O desconhecido também chora!', 'Procura a mãe, aponta para a mãe! Oi, mãe!'], pai: ['O pai está lá em cima e perdeu o boné, a voz e o radinho!', 'Aponta para o pai na arquibancada. O pai não viu, está de olho fechado!']
  };
  let k = 0; for (const x of f) { if (k >= (f.length > 3 ? 3 : 2)) break; if (F[x]) { L.push(['', pk(10 + k, F[x])]); k++; } }
  L.push(['', pk(20, [`Segura esse ${SCORE(b.q[0] + (def ? 0 : 1), b.q[1])} na parede da sala!`, 'Eu já narrei eclipse, enchente e eleição. Nunca narrei isso.', 'Se você está dirigindo, encosta o carro.', 'Quem saiu para ir ao banheiro, meus sentimentos.', 'Desliga a panela, minha senhora, desliga a panela!'])]);
  if (S.gri) L.push(['c', S.gri]);
  return L;
};
const gbTit = b => { const sc = lance(b.id), o = sc && sc.o[b.o], d = o && !'gpf'.includes(o[3]); return d ? (b.ps === 'gol' ? 'Sua defesa mais bonita' : 'Seu lance mais bonito') : 'Seu gol mais bonito'; };
const radioHtml = G => { const L = narra(G); return L ? `<div class="ft-rd" role="group" aria-label="Narração de rádio"><div class="ft-rt"><i></i>RÁDIO BOBOLÂNDIA AM <span>${G.ft.gb.y}</span></div>${L.map((x, i) => `<p class="k${x[0]}" style="animation-delay:${(i * 0.55).toFixed(2)}s">${x[0] === 'c' ? '🎶 ' + versos(x[1]) : esc(x[1])}</p>`).join('')}</div>` : ''; };
// a memória aumenta com a idade: a verdade do rádio x a sua versão
const VERS = [
  ['Marcadores', b => String(2 + b.s % 2), ['3', '5', '8', '11, contando o banco', 'o time deles, o nosso e um bombeiro']],
  ['Distância', b => `${['contra', 'gsobe', 'tabela'].includes(b.id) ? 30 : 12 + b.s % 9} metros`, ['25 metros', '40 metros', '70 metros', 'do estacionamento', 'da cidade vizinha']],
  ['Tempo', b => D.CLIMA[b.w][0], ['chovia', 'chovia granizo', 'um ciclone', 'terremoto leve', 'neve, em pleno janeiro']],
  ['Público', b => `${(9 + b.s % 23)} mil`, ['40 mil', '90 mil', '200 mil', 'meio milhão', 'todo mundo que existia']],
  ['Você estava', b => (b.f || []).includes('les') ? 'voltando de lesão' : 'bem', ['com dor no pé', 'com febre', 'com febre e uma perna só', 'de olhos vendados', 'tecnicamente em coma']]
];
const versaoHtml = G => {
  const b = G.ft.gb, i = clamp(Math.floor((G.me.age - 40) / 10), 0, 4);
  return `<table class="ft-vz"><caption>${esc(gbTit(b))}, ${b.y}</caption><tr><th></th><th>📻 No rádio</th><th>🗣️ Aos ${G.me.age}</th></tr>${VERS.map(v => `<tr><td>${v[0]}</td><td>${esc(v[1](b))}</td><td>${esc(v[2][i])}</td></tr>`).join('')}</table>`;
};
const textoGol = G => { const b = G.ft.gb, L = narra(G); return `📻 ${gbTit(b)} (${b.c} x ${b.r}, ${b.y})\n\n` + L.map(x => x[1]).join('\n'); };
const copia = async t => { t = B.convida(t); try { if (navigator.share) { await navigator.share({ text: t }); return true; } } catch (e) { if (e && e.name === 'AbortError') return true; } return B.copia(t, 'Copiado. Agora é só colar para alguém.'); };
const ouvir = async G => {
  const S = G.ft; S.gbn = 0; const vel = G.me.age >= 45;
  const i = await UI().modal({ icon: '📻', title: gbTit(S.gb), html: radioHtml(G), plain: true, choices: [{ t: 'Guardar de novo', cls: 'primary' }, vel ? { t: 'Contar do meu jeito', cls: 'soft' } : null, { t: 'Mandar para alguém', cls: 'soft' }].filter(Boolean) });
  const k = vel ? i : i === 1 ? 2 : i;
  if (k === 1) await UI().modal({ icon: '🗣️', title: 'A sua versão', html: versaoHtml(G) + '<p class="ft-m">Quem estava lá não discute. Quem estava lá também tem a sua idade.</p>', choices: [{ t: 'Foi exatamente assim' }] });
  if (k === 2) await copia(textoGol(G));
};

// =====================================================================
// ÁLBUM DE FIGURINHAS
// fig = [fase, ano, idade, clube, posição, jogos, n2, n3, número]
// =====================================================================
const FASE = {
  base: ['Promessa', '🌱', 'Entre na base de um clube'], est: ['Estreia', '👕', 'Termine a primeira temporada'], cra: ['Craque', '⭐', 'Brilhe na Série A'], cor: ['Do coração', '❤️', 'Jogue pelo time da infância'],
  ext: ['No exterior', '✈️', 'Jogue em outro país'], sel: ['Seleção', '🟡', 'Seja convocado|Seja convocada'], ouro: ['Bola de Ouro', '🥇', 'Seja o melhor do mundo|Seja a melhor do mundo'], mun: ['Do mundo', '🏆', 'Ganhe a Copa'], vet: ['Veterano|Veterana', '🧊', 'Jogue aos 34'], des: ['Lenda|Lenda', '👟', 'Pendure as chuteiras'], v2: ['Segunda vida', '📋', 'Trabalhe com futebol depois']
};
const FK = Object.keys(FASE);
const cola = (G, S, k, y) => {
  if (!S.fig || S.fig.some(x => x[0] === k)) return; const f = fbOf(G) || {}; y = y || G.year; const T = TOT(S, f);
  S.fig.push([k, y, ageAt(G, y), k === 'v2' && S.v2 && S.v2.cid ? S.v2.cid : S.cid, S.pos, T[0][0], T[1][0], T[2][0], S.num]); S.fgn = (S.fgn || 0) + 1;
};
const ph = (s, G) => { const p = s.split('|'); return p[fem(G) && p[1] ? 1 : 0]; };
let uid = 0;
const claro = h => { const n = parseInt(h.slice(1), 16); return ((n >> 16) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114) > 165; };
const figSvg = FT.figSvg = (G, S, x, o = {}) => {
  if (!x) return ''; const [k, y, a, cid, pos, n1, n2, n3, num] = x, c = club(cid), id = 'ftg' + (++uid), sel = k === 'sel' || k === 'mun', se = SP.selecao(G);
  const SC = { BR: ['#ffd23d', '#1f8a4c'], AR: ['#7fc4ea', '#fff'], PT: ['#b8242e', '#1f8a4c'], US: ['#fff', '#17304f'], JP: ['#1d3f91', '#fff'], IT: ['#2455b5', '#fff'], FR: ['#1d2f63', '#fff'], DE: ['#fff', '#1d1d1d'], ES: ['#c8283c', '#ffd23d'], MX: ['#1f7a4c', '#fff'], GB: ['#fff', '#17304f'], CA: ['#d0312d', '#fff'], AO: ['#c0282d', '#1d1d1d'], KR: ['#d0312d', '#fff'], AU: ['#ffc83d', '#1f6f3c'], BO: ['#6a3fa0', '#d4a72c'] }[se.k] || ['#ffd23d', '#1f8a4c'];
  const A = sel ? SC[0] : c.a, Bb = sel ? SC[1] : c.b, ouro = k === 'ouro' || k === 'mun', v2 = k === 'v2', fundo = ouro ? '#e9b83a' : claro(A) && !claro(Bb) ? Bb : A, f2 = fundo === A ? Bb : A, est = (cid.length + cid.charCodeAt(0)) % 4;
  const gm = Object.assign({}, G.me, { age: a <= 14 ? Math.min(11, Math.max(8, a)) : a, hap: Math.max(65, G.me.hap || 0) }); let av = '';
  const E = B.sys.espelho, vis = E && E.naFoto && E.naFoto([0, a], G); if (vis) gm.av = Object.assign({}, gm.av, { x: vis });   // cabelo daquela época
  const dz = G.dis; try { G.dis = (dz || []).filter(d => G.year - (d.yrs || 0) <= y); av = B.avatar(gm, { plain: true }); } catch (e) { } finally { G.dis = dz; }   // a careca de hoje não aparece na foto de ontem
  const pq = a <= 14, corpo = pq ? 'M16 104 Q17 81 41 76 Q50 84 59 76 Q83 81 84 104Z' : 'M10 104 Q10 77 40 73 Q50 83 60 73 Q90 77 90 104Z';
  const pad = est === 0 ? `<path d="M30 70h8v36h-8zM62 70h8v36h-8zM46 78h8v28h-8z" fill="${Bb}"/>` : est === 1 ? `<path d="M8 88h84v8H8z" fill="${Bb}"/>` : est === 2 ? `<path d="M22 70L34 70L88 106L70 106Z" fill="${Bb}"/>` : `<path d="M8 70h16v36H8zM76 70h16v36H76z" fill="${Bb}"/>`;
  const jersey = v2 ? '' : `<clipPath id="${id}j"><path d="${corpo}"/></clipPath><path d="${corpo}" fill="${A}"/><g clip-path="url(#${id}j)">${pad}</g><path d="${corpo}" fill="none" stroke="#2b2230" stroke-width="1.6"/><path d="${pq ? 'M41 76 Q50 84 59 76' : 'M40 73 Q50 83 60 73'}" fill="none" stroke="${Bb}" stroke-width="2.4"/><circle cx="66" cy="92" r="5.4" fill="#fff" stroke="#2b2230" stroke-width=".8"/><text x="66" y="94.8" font-size="7.4" text-anchor="middle">${sel ? se.flag : c.i}</text>`;
  av = av.replace(/<\/svg>\s*$/, jersey + '</svg>').replace('<svg ', '<svg x="26" y="38" width="148" height="148" ');
  const nome = v2 ? nk(G, S) : S.nk && k !== 'base' ? S.nk : S.nk || G.me.first, tit = ph(FASE[k][0], G), L = v2 && S.v2 ? [[S.v2.an || 1, 'anos'], [S.v2.pr ?? S.v2.au ?? S.v2.nm ?? 40, S.v2.k === 'tec' ? 'prestígio' : S.v2.k === 'com' ? 'audiência' : 'fama'], [S.v2.tit || (S.v2.fo || []).length || 0, S.v2.k === 'esc' ? 'craques' : S.v2.k === 'com' ? 'acertos' : 'títulos']] : [[n1, 'jogos'], [n2, { gol: 'sem gol', zag: 'sem gol', ata: 'gols' }[pos] || 'passes'], [n3, { gol: 'títulos', ata: 'títulos' }[pos] || 'gols']];
  const t1 = claro(fundo) ? '#1e1b2e' : '#fff';
  const lugar = sel ? cap1(se.n) : v2 ? { tec: 'Na área técnica', com: 'Na cabine', esc: 'Na escolinha' }[(S.v2 || {}).k] || c.s : c.s;
  return `<svg viewBox="0 0 200 280" class="ft-fig${ouro ? ' ouro' : ''}" role="img" aria-label="${esc(`Figurinha ${tit}: ${nome}, ${lugar}, ${y}`)}"><defs><linearGradient id="${id}f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${ouro ? '#fff3b8' : f2}"/><stop offset=".5" stop-color="${ouro ? '#e9b83a' : f2}"/><stop offset="1" stop-color="${ouro ? '#fff0a6' : f2}"/></linearGradient><clipPath id="${id}c"><rect x="10" y="10" width="180" height="196" rx="12"/></clipPath></defs>
<rect x="1" y="1" width="198" height="278" rx="16" fill="#fffdf6" stroke="#1e1b2e" stroke-width="2"/>
<g clip-path="url(#${id}c)"><rect x="10" y="10" width="180" height="196" fill="${fundo}"/><path d="M10 206 L70 10 H110 L50 206Z M110 206 L170 10 H190 V80 L150 206Z" fill="url(#${id}f)" opacity="${ouro ? 0.75 : 0.28}"/>${av}</g>
<rect x="10" y="10" width="180" height="196" rx="12" fill="none" stroke="#1e1b2e" stroke-width="2.4"/>
<text x="22" y="46" font-size="34" font-weight="700" font-family="Fredoka,Nunito,sans-serif" fill="${t1}">${v2 ? FASE.v2[1] : num}</text><text x="${v2 ? 23 : 23}" y="60" font-size="10.5" font-weight="800" font-family="Nunito,sans-serif" fill="${t1}">${v2 ? '' : { gol: 'GOL', zag: 'ZAG', lat: 'LAT', mei: 'MEI', ata: 'ATA' }[pos]}</text>
<text x="178" y="44" font-size="25" text-anchor="end">${sel ? se.flag : c.i}</text>
<g transform="translate(100 206)"><rect x="-62" y="-13" width="124" height="22" rx="11" fill="${ouro ? '#1e1b2e' : '#ffc83d'}" stroke="#1e1b2e" stroke-width="2"/><text y="3" text-anchor="middle" font-size="12.5" font-weight="800" font-family="Nunito,sans-serif" fill="${ouro ? '#ffc83d' : '#1e1b2e'}">${esc((FASE[k][1] + ' ' + tit).slice(0, 24))}</text></g>
<text x="100" y="236" text-anchor="middle" font-size="${nome.length > 12 ? 16 : 20}" font-weight="700" font-family="Fredoka,Nunito,sans-serif" fill="#1e1b2e">${esc(nome.toUpperCase().slice(0, 18))}</text><text x="100" y="249" text-anchor="middle" font-size="9.6" font-weight="700" font-family="Nunito,sans-serif" fill="#5b5570">${esc(`${lugar} · ${y}`.slice(0, 40))}</text>
${L.map((z, i) => `<g transform="translate(${38 + i * 62} 262)"><text text-anchor="middle" font-size="13" font-weight="800" font-family="Nunito,sans-serif" fill="#1e1b2e">${B.num ? B.num(z[0]) : z[0]}</text><text y="10" text-anchor="middle" font-size="7.6" font-weight="700" font-family="Nunito,sans-serif" fill="#5b5570">${z[1]}</text></g>`).join('')}</svg>`;
};
const cotacao = (G, S, f) => { const v = (G.fame || 0) + f.tier * 8 + f.titles * 2 + f.ballon * 30; return v < 12 ? 'No recreio, trocam a sua por qualquer uma. Às vezes por um chiclete.' : v < 35 ? 'No recreio, a sua vale duas repetidas e um chiclete.' : v < 70 ? 'No recreio, a sua vale cinco. Já teve briga.' : v < 110 ? 'No recreio, ninguém troca a sua. Mostram de longe.' : 'No recreio, dizem que a sua não existe. Um menino jura que viu.'; };
const verAlbum = () => {
  const G = B.G, S = st(G), f = fbOf(G) || { tier: 0, titles: 0, ballon: 0 }; S.fgn = 0;
  const tem = FK.filter(k => S.fig.some(x => x[0] === k)), falta = FK.filter(k => !tem.includes(k));
  const html = `<div class="ft-al">${tem.map(k => `<button type="button" class="ft-s" data-f="${k}" aria-label="Ver figurinha ${esc(ph(FASE[k][0], G))}">${figSvg(G, S, S.fig.find(x => x[0] === k))}</button>`).join('')}${falta.map(k => `<div class="ft-s no"><span>?</span><b>${esc(ph(FASE[k][0], G))}</b><small>${esc(ph(FASE[k][2], G))}</small></div>`).join('')}</div>`;
  return { title: 'Álbum de figurinhas', items: [{ note: `${tem.length} de ${FK.length} coladas. ${cotacao(G, S, f)}` }, { html }], mount: el => { const r = el && el.querySelectorAll ? el : document; r.querySelectorAll('.ft-s[data-f]').forEach(b => b.onclick = () => { B.sfx && B.sfx('tap'); verFig(G, S, b.dataset.f); }); } };
};
const verFig = async (G, S, k) => {
  const x = S.fig.find(z => z[0] === k), i = await UI().modal({ title: ph(FASE[k][0], G), html: `<div class="ft-one">${figSvg(G, S, x)}</div>`, plain: true, choices: [{ t: 'Fechar', cls: 'primary' }, { t: 'Salvar imagem', cls: 'soft' }] });
  if (i === 1) await salvaFig(G, S, x);
};
const salvaFig = async (G, S, x) => {
  try {
    let s = figSvg(G, S, x).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1120" ');
    const img = new Image(), url = URL.createObjectURL(new Blob([s], { type: 'image/svg+xml;charset=utf-8' }));
    await new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = url; });
    const cv = document.createElement('canvas'); cv.width = 800; cv.height = 1120; cv.getContext('2d').drawImage(img, 0, 0, 800, 1120); URL.revokeObjectURL(url);
    if (await B.mandaImg(cv, 'figurinha-bobolife.png', 'Virei figurinha. Troco por duas repetidas.') === 'baixou') UI().toast('Figurinha salva.', '🖼️');
  } catch (e) { UI().toast('Não deu para salvar a imagem. O print funciona.', '📸'); }
};

// =====================================================================
// DESPEDIDA E SEGUNDA VIDA
// =====================================================================
const oEstadio = s => (/^(Arena|Vila|Ilha|Fonte|Toca|Casa)\b/.test(s) ? 'a ' : 'o ') + s;
const despedida = async (G, S, f) => {
  const c = melhorClube(G, S), amb = S.dez && S.dez.c >= 1 && !S.dez.x, sc = D.DESPEDIDA[amb ? 0 : 1], X = ctx(G);
  S.dsp = G.year; let tx = '';
  await cartao({ icon: c.i, title: sc.t, html: `<p class="ft-k">${esc(c.st)} · ${esc(c.s)} x ${g('Amigos', 'Amigas')} de ${esc(nk(G, S))}</p><p>${esc(TX(sc.x, X))}</p>` }, sc.o.map(o => ({ t: TX(o[0], X), sub: '', fx: () => { tx = TX(o[1], X); if (sc.dez && S.dez) { S.dez.p = 1; S.dez.b = 100; } B.stat('hap', 15); B.fame(2); return res(tx, { c: 'good', ex: S.gri ? `<p class="ft-gr">${versos(S.gri)}</p>` : '' }); } })));
  B.memory(sc.dez ? `Jogo de despedida: ${S.dez.n} finalmente passou a bola` : `Jogo de despedida no ${c.s}`, '👋');
  B.log(sc.dez ? `Seu jogo de despedida encheu ${oEstadio(c.st)}. Aos quarenta do segundo tempo, ${S.dez.n} passou a bola para você. 👋` : `Seu jogo de despedida encheu ${oEstadio(c.st)}. Você saiu aos quarenta e dois, ouvindo o próprio nome. 👋`, 'good big');
  return { t: S.tor >= 80 || S.hs.some(h => h.b - h.a >= 8) ? `No fim, o ${c.s} aposentou a camisa ${S.num}. Vai ficar numa parede, perto do bebedouro.` : 'No fim, você levou um pedaço de grama no bolso. Está num vaso, e pegou.', icon: '👋', nolog: true, keep: true, c: 'good', confetti: true };
};
const V2N = { tec: ['📋', () => g('Técnico', 'Técnica'), 'Escale, grite e seja demitid{o} com dignidade'], com: ['🎙️', () => 'Comentarista', 'Fale mal dos outros com autoridade'], esc: ['⚽', () => 'Escolinha', 'Ache a próxima joia num campo de terra'] };
const comeca2 = (G, S, k) => {
  if (k === 'tec') { const full = SP.agendaFull(G, 'job'); if (full) return { t: full, icon: '🗓️' }; }
  const f = fbOf(G), v = S.v2 = { k, y0: G.year, y: G.year - 1, an: 0, i: 0, tit: 0 };
  if (k === 'tec') { if (G.job) B.sys.career.quit(true); v.pr = clamp(25 + f.titles * 2 + f.tier * 5 + (S.cap ? 5 : 0), 20, 60); v.gr = 55; tecClube(G, S, v, clamp(v.pr >= 50 ? 1 : 0, 0, 1)); }
  if (k === 'com') { v.au = clamp(30 + (G.fame || 0) / 4, 30, 55); v.ac = 0; }
  if (k === 'esc') { v.al = 18; v.nm = 30; v.nom = `Escolinha ${nk(G, S)}`; v.fo = []; novaJoia(G, S, v); }
  especial2(G, S, v);
  B.memory({ tec: `Virou ${g('técnico', 'técnica')} do ${v.cid ? club(v.cid).s : ''}`, com: 'Virou comentarista de futebol', esc: `Abriu a ${v.nom}` }[k], V2N[k][0]);
  return { t: { tec: `O ${v.cid ? club(v.cid).s : ''} te entregou um apito, uma prancheta e um elenco em crise. Agora é você quem escolhe quem fica no banco.`, com: 'Te deram um paletó, um fone e uma cadeira que gira. A primeira frase saiu com o microfone desligado, e foi a melhor.', esc: `A ${v.nom} abriu com dezoito crianças, onze coletes e uma bola que alguém trouxe de casa.` }[k], icon: V2N[k][0], c: 'good big' };
};
const especial2 = (G, S, v) => { if (G.job && v.k !== 'tec') return; if (v.k === 'tec' && !v.cid) { if (/^Técnic/.test(G.career.special || '')) G.career.special = null; return; } G.career.special = v.k === 'tec' ? g('Técnico do ', 'Técnica do ') + club(v.cid).s : v.k === 'com' ? 'Comentarista de futebol' : g('Dono da ', 'Dona da ') + v.nom; };
const tecClube = (G, S, v, t) => { const L = doPais(G, G.country).filter(x => divDe(G, x) === t && x !== v.cid && x !== v.dc), vt = v.dc && B.sys.longas && B.sys.longas.volta ? B.sys.longas.volta(G, v) : null, id = vt || PK(L.length ? L : doPais(G, G.country).concat([]).length ? doPais(G, G.country) : ['bobofc']); v.cid = id; v.t = Math.min(4, vt ? divDe(G, vt) : L.length ? t : club(id).t); v.gr = 55; v.cy = G.year; };
// outro clube repara no seu trabalho
const convite2 = (G, S, v) => {
  if (G.year - (v.cy || 0) < 2) return; const alvo = v.pr >= 84 && podeFora(G) && G.me.age < 66 ? R(3, 4) : v.pr >= 58 && v.t < 2 ? v.t + 1 : v.t; if (!CH(alvo > v.t ? 0.4 : 0.12)) return;
  const L = alvo >= 3 ? Object.keys(D.FORA).filter(x => D.FORA[x][7] === alvo && x !== v.cid) : doPais(G, G.country).filter(x => divDe(G, x) === alvo && x !== v.cid), my = meuTime(G); if (!L.length) return;
  v.cv = { c: L.includes(my) && CH(0.6) ? my : PK(L), t: alvo };
};
const aceita2 = async (G, S, v) => {
  const c = club(v.cv.c), de = club(v.cid).s, my = v.cv.c === meuTime(G); let ok = false;
  await UI().modal({ icon: c.i, title: `O ${c.s} quer você no banco`, text: `${my ? 'É o time da sua infância. ' : ''}Pagam ${B.fmt(B.price(SAL2.tec[v.cv.t]))} por ano e prometem paciência até outubro. No ${de}, o elenco já percebeu que o seu telefone vibra diferente.`, plain: true, choices: [{ t: `Assumir o ${c.s}`, cls: 'primary', fx: () => { ok = true; return { t: '', nolog: true }; } }, { t: `Ficar no ${de}`, sub: 'o grupo vai saber', fx: () => { v.cv = null; v.gr = clamp(v.gr + 12); return res(`Você ficou. No treino seguinte, ninguém chegou atrasado no ${de}.`, { ch: [['👥 grupo', 12]], c: 'good' }); } }] });
  if (!ok) return null; const via = await mudaPais(G, c, 1); v.cid = c.id; v.t = v.cv.t; v.cv = null; v.gr = 50; v.cy = G.year; v.i = 0; v.sm = 0; especial2(G, S, v); B.memory(`Assumiu o ${c.s} como ${g('técnico', 'técnica')}`, '📋');
  return { t: `Você assumiu o ${c.s}.${my ? ' A primeira coisa que fez foi sentar na arquibancada vazia, no lugar de antigamente.' : ` No ${de}, deixaram a sua cadeira virada para a parede.`}${via}`, icon: c.i, c: 'good big' };
};
const novaJoia = (G, S, v) => { const gg = CH(0.5) ? 'f' : 'm'; v.jo = { n: nomeL(gg, G.country), g: gg, a: R(9, 12), p: R(28, 45) }; };
const SAL2 = { tec: [90e3, 220e3, 700e3, 2e6, 5e6, 6e6] };
const nomeT = t => t === 5 ? 'Seleção' : t >= 3 ? SP.TIERS[t].n : ['terceira divisão', 'segunda divisão', 'primeira divisão'][t] || (t === -1 ? 'várzea' : 'sub-13');
const cena2 = async (G, S, v) => {
  const X = ctx(G); X.v2 = v; X.v.jo = v.jo; X.v.bor = v.bor;
  if (v.k === 'tec') { X.v.D = S.dez ? S.dez.n : 'Tonico'; X.v.A = X.ami ? X.ami.first : X.v.A; }
  const pool = D.V2[v.k].filter(c => { try { return (!c.cond || c.cond({ ...X, v })) && (!c.joia || v.jo) && !(c.id === 'joia1' && v.jv); } catch (e) { return false; } });
  const sc = tira(pool.some(c => c.id === 'joia1') ? pool.filter(c => c.id === 'joia1') : pool, S, 'vs', { tec: 12, com: 8, esc: 11 }[v.k]); if (!sc) return 0; if (sc.id === 'joia1') v.jv = 1; let soma = 0;
  const L = sc.o.filter(o => { const e = o[2]; return !(e && e.din < 0 && G.money < -B.price(e.din)); });
  await cartao({ icon: sc.i, title: TX(sc.t, X), html: `<p class="ft-k">${esc(v.k === 'tec' ? club(v.cid).s : v.k === 'com' ? 'Mesa redonda, ao vivo' : v.nom)}</p><p>${esc(TX(sc.x, X))}</p>` }, L.map(o => ({
    t: TX(o[0], X), sub: o[1] < 1 ? seco(o[1]) : '', fx: () => {
      const ok = CH(o[1] + (v.k === 'tec' ? ((v.gr || 50) - 50) / 400 : 0)), e = (ok ? o[2] : o[4]) || {}, t = TX(ok ? o[3] : o[5], X), ch = [];
      const m = (k, n, q) => { if (e[k]) { v[k] = clamp((v[k] || 0) + e[k], 0, k === 'al' ? 140 : 100); ch.push([n, e[k]]); } };
      m('pr', '🏅 prestígio'); m('gr', '👥 grupo'); m('au', '📺 audiência'); m('al', '🧒 alunos'); m('nm', '🌟 fama da escolinha');
      if (e.jo && v.jo) { v.jo.p = clamp(v.jo.p + e.jo, 0, 100); ch.push([`💎 ${v.jo.n}`, e.jo]); }
      if (e.r) { soma += e.r; ch.push(['📈 campanha', e.r]); }
      const r2 = Object.assign({}, e); if (v.k === 'com') delete r2.pr; delete r2.e; const c2 = efe(G, S, r2, X);
      return res(t, { ch: ch.concat(c2), c: ok ? 'good' : 'bad' });
    }
  })));
  return soma;
};
const livreV2 = G => !G.prison && !longe(G);
const naPol = G => !!(G.career.pol && G.career.pol.office);
const liga2 = (G, S, v, soma, auto) => {   // fim de temporada do técnico
  const LG = B.sys.longas || {}; let j = 0; const cp = r => { const z = LG.banco && LG.banco(G, S, v, r, c.s); if (z) j = 1; return z; };
  // depois de quatro anos no mesmo banco, a conversa gasta
  const camp = 43 + soma + (v.pr - 45) / 6 + (v.gr - 50) / 7 + B.gauss(0, auto ? 12 : 10) - v.t * 2 - Math.min(26, Math.max(0, G.year - (v.cy || G.year) - 4) * 2.4), c = club(v.cid); let t, k = '';
  v.an++; SP.starEarn(B.price(SAL2.tec[v.t] * clamp(0.8 + v.pr / 200, 0.8, 1.3)));
  if (camp >= 70) { v.tit++; v.pr = clamp(v.pr + 9); k = 'good big'; t = `O ${c.s} foi campeão com você na área técnica! 🏆 ${B.freshPick('ft_tt', ['Jogaram água gelada em você. Era a do balde das chuteiras.', 'Te levantaram três vezes. Na quarta, erraram.', 'Na entrevista, você agradeceu até ao treinador que te punha no banco.', 'Você guardou a prancheta. Tem uma seta que ninguém sabe explicar.', 'O roupeiro te deu a chave do vestiário. Não abre nada, é só a chave.', 'O ônibus deu a volta na cidade e errou o caminho de propósito.', `Seu auxiliar chorou, o do outro time também, e trocaram de lenço.`, 'Uma senhora te entregou uma promessa paga: três quilos de vela. O título era dela.', 'Você ficou no campo depois que apagaram a luz. Dava para ouvir a cidade.'])}`; if (v.t < 2) { v.t++; S.dv = S.dv || {}; S.dv[v.cid] = v.t; } if (v.mt !== v.cid) { v.mt = v.cid; B.memory(`${g('Campeão', 'Campeã')} como ${g('técnico', 'técnica')} do ${c.s}`, '🏆'); } if (S.fig && !S.fig.some(x => x[0] === 'v2')) cola(G, S, 'v2'); }
  else if (camp >= 52) { v.pr = clamp(v.pr + 3); t = cp('tb') || B.freshPick('ft_tb', [`Boa campanha com o ${c.s}. O presidente te chamou de "projeto".`, `O ${c.s} terminou na parte de cima da tabela. Você dormiu a noite inteira, duas vezes.`, `Ano sólido no ${c.s}. Ninguém pediu a sua cabeça, o que já é título.`, `O ${c.s} brigou lá em cima até a última rodada. Você perdeu a voz em outubro e ela ainda não voltou.`, `O ${c.s} fez um bom campeonato. O auxiliar disse que a ideia foi dele, e a parte ruim, sua.`, `Boa temporada do ${c.s}. O gandula já dá instrução com as suas palavras.`, `O ${c.s} deu gosto. Um senhor da arquibancada tirou o radinho do ouvido no segundo tempo.`, `O ${c.s} foi longe, e o pipoqueiro do estádio trocou de carro.`, `Ano bom no ${c.s}. Você repetiu o mesmo agasalho em trinta e oito jogos, e ninguém teve coragem de lavar.`, `O ${c.s} jogou bonito em casa e feio fora, na medida certa.`].concat(naPol(G) ? [`O ${c.s} terminou na parte de cima da tabela. Você escalou o time no verso de um decreto.`, `Boa campanha do ${c.s}. A oposição pediu para ver a prancheta.`] : [])); }
  else if (camp >= 31) { v.pr = clamp(v.pr - 1); t = cp('tm') || B.freshPick('ft_tm', [`O ${c.s} ficou no meio da tabela, onde a grama é mais macia.`, `Campanha morna no ${c.s}. A torcida reclamou com educação.`, `O ${c.s} empatou muito. Você envelheceu um empate por vez.`, `O ${c.s} ficou onde estava. A imprensa chamou de estabilidade, a torcida chamou de outra coisa.`, `Ano comum no ${c.s}. O gramado foi trocado e recebeu mais elogios que o time.`, `O ${c.s} ganhou dos grandes e perdeu dos pequenos. Você desenhou setas até para o motorista do ônibus.`, `O ${c.s} terminou em nono. O capitão pediu para emoldurar.`, `O ${c.s} treinou escanteio o ano inteiro. Fez um gol de lateral.`, `Nem bom nem ruim no ${c.s}. O mascote pediu transferência.`, `O ${c.s} perdeu do lanterna e ganhou do líder, na mesma semana. O bolão da firma acabou.`].concat(naPol(G) ? [`O ${c.s} ficou no meio da tabela. Você perdeu dois treinos por causa de uma inauguração.`, `Campanha morna no ${c.s}. Na coletiva, perguntaram do escanteio e do orçamento, nessa ordem.`] : [])); }
  else { v.pr = clamp(v.pr - 8); k = 'bad'; t = `O ${c.s} te demitiu por ${B.freshPick('ft_td', ['telefone, no meio de um churrasco', 'mensagem, com um emoji de aperto de mão', 'nota oficial, com o seu nome errado', 'rádio, enquanto você dava treino', 'intermédio do porteiro, que chorou', 'telão, no intervalo de outro jogo', 'bilhete, preso no limpador do seu carro', 'videochamada, com a câmera do presidente virada para o teto'])}.`; t = (LG.demitido && LG.demitido(G, v)) || t; v.dc = v.cid; v.cid = null; v.dem = G.year; v.cv = null; }
  if (B.lgt) B.lgt(t, { k: 'tec', q: c.s });
  return { t, k, j };
};
const palpites = (G, S, v) => { const L = Object.keys(TIM()).filter(x => !TIM()[x].bo && divDe(G, x) === 2); return B.shuffle(L).slice(0, 4); };
const palpitar = async (G, S, v) => {
  const L = palpites(G, S, v); let e = null;
  await cartao({ icon: '🔮', title: 'Quem vai ser campeão?', html: '<p>O apresentador pede o seu palpite para o Bobrasileirão, com a mão no seu ombro. Vão guardar a gravação.</p>' }, L.map(id => ({ t: `${club(id).i} ${club(id).s}`, fx: () => { v.pal = { y: G.year, c: id }; return res(`Você cravou o ${club(id).s}, ao vivo, sem piscar. A torcida ${doRival(id)} já mandou guardar o vídeo.`); } })));
};
const doRival = id => { const r = club(id).rv; return r ? 'do ' + club(r).s : 'adversária'; };
const joga2 = async (G, S) => {
  const v = S.v2; if (v.y === G.year) return null;
  if (v.k === 'tec') {
    if (!v.cid) return null; const s = await cena2(G, S, v); v.sm = (v.sm || 0) + s; v.i++;
    if (v.i < 2) return null; const r = liga2(G, S, v, v.sm); v.y = G.year; v.i = 0; v.sm = 0; B.log(r.t, r.k); especial2(G, S, v); return { t: r.t, icon: '📋', c: r.k, nolog: true, keep: true, confetti: /big/.test(r.k), title: 'Fim de campeonato' };
  }
  if (v.k === 'com') { if (!v.i) { await cena2(G, S, v); v.i = 1; return null; } await palpitar(G, S, v); v.i = 0; v.y = G.year; return null; }
  await cena2(G, S, v); v.y = G.year; return null;
};
const fim2 = (G, S, t, icon) => { const v = S.v2; if (!v) return; if (v.k === 'tec' && G.td) G.td.o = null; S.v2f = { k: v.k, a: v.y0, b: G.year, n: v.nom || '', tit: v.tit || 0 }; if (!S.fig.some(x => x[0] === 'v2')) cola(G, S, 'v2'); if (/^Técnic|^Comentarista de futebol|^Don[oa] da Escolinha/.test(G.career.special || '')) G.career.special = null; S.v2 = null; if (t) { B.log(t); B.memory({ tec: 'Largou a prancheta', com: 'Desligou o microfone', esc: `Passou a ${v.nom} adiante` }[v.k], icon || '👋'); } };
B.on('year', G => {
  const S = G.ft, v = S && S.v2; if (!v || G.dead) return; const a = G.me.age;
  if (longe(G)) { fim2(G, S, { tec: 'O clube arranjou outro treinador antes de você terminar de explicar.', com: 'A emissora pôs um cactus na sua cadeira. A audiência se manteve.', esc: `A ${v.nom} ficou com os pais das crianças, que se revezam no apito.` }[v.k]); return; }
  if (v.k === 'tec' && G.job && !G.job.custom) { fim2(G, S); return; }
  const lim = { tec: 74, com: 82, esc: 84 }[v.k]; if (a >= lim) { fim2(G, S, { tec: 'Você entregou a prancheta. O auxiliar achou nela quatro setas e uma receita de bolo.', com: `Foi o seu último programa.${v.bor ? ` Você fechou com "${v.bor}", e o estúdio inteiro disse junto.` : ''}`, esc: `Você passou o apito da ${v.nom} para uma ex-aluna. Ela já grita igual.` }[v.k]); return; }
  const parado = v.y < G.year - 1;
  if (v.k === 'tec') {
    if (!v.cid) { if (G.year - (v.dem || 0) >= 1 && CH(0.45)) { tecClube(G, S, v, v.pr >= 75 ? 2 : v.pr >= 45 ? 1 : 0); v.y = G.year - 1; B.log((B.sys.longas && B.sys.longas.chegada && B.sys.longas.chegada(G, v)) || B.freshPick('ft_tn', (c => [`O ${c} precisava de alguém para ontem. Você chegou hoje, de prancheta nova.`, `O ${c} te chamou no meio da semana. O agasalho que te deram ainda tinha as iniciais do anterior.`, `Você assumiu o ${c}. Na apresentação, o presidente errou o seu nome e acertou o salário.`, `Novo desafio: o ${c}. O elenco te recebeu com palmas e uma lista de reclamações do ônibus.`, `O ${c} ligou primeiro para outros três. Você atendeu.`, `Você voltou ao banco de reservas, agora no ${c}. O banco é aquecido, o que já é um avanço.`])(club(v.cid).s))); } else if (G.year - (v.dem || 0) >= 4) fim2(G, S, 'O telefone parou de tocar e você descobriu que gosta de almoçar sem escalação.'); }
    else { v.cv = null; if (!parado || v.pr >= 60) convite2(G, S, v); }
    if (v.cid && parado && v.cy !== G.year) { v.y = G.year - 1; const r = liga2(G, S, v, R(-8, 10), true); if (r.k || r.j) B.log(r.t, r.k); else B.cor({ k: 'ft', p: 1, fn: () => r.t }); }
  } else if (v.k === 'com') {
    const cab = B.sys.longas && B.sys.longas.cabine && livreV2(G) ? B.sys.longas.cabine(G, S, v) : ''; if (cab) B.log(B.lgt ? B.lgt(cab, { k: 'com' }) : cab);
    v.an++; SP.starEarn(B.price(90000 + (G.fame || 0) * 900 + v.au * 1100)); v.au = clamp(v.au + (parado ? R(-4, 2) : R(-3, 1)), 8, 100);
    if (v.pal && v.pal.y === G.year - 1) {
      const T = G.tc || {}, my = T.t, camp = (T.tit || []).find(x => x[0] === v.pal.y && x[1] === 'b' && x[2] === my), ok = camp ? v.pal.c === my : v.pal.c === my ? false : CH(0.36), out = camp ? my : ok ? v.pal.c : PK(palpites(G, S, v).filter(x => x !== v.pal.c && x !== my));
      if (ok) { v.ac++; v.tit = v.ac; v.au = clamp(v.au + 9); } else v.au = clamp(v.au + 1);
      const c = club(v.pal.c).s, o = club(out || v.pal.c).s; v.pal = null;
      const palp = () => (ok ? B.freshPick('ft_pok', [`Você cravou: o ${c} foi campeão. Reprisaram o seu palpite onze vezes, e você assistiu a doze.`, `Deu ${c}, como você disse. Agora te pedem número de loteria na padaria.`, `O ${c} foi campeão e você levou o vídeo do palpite para o almoço de domingo.`, `Acertou o ${c}. O apresentador pediu desculpa por ter rido, com menos vontade do que riu.`, `O ${c} ganhou e um torcedor te mandou um queijo. Você passou a palpitar com mais carinho.`, `Deu ${c}. A produção emoldurou o seu palpite e pendurou perto do bebedouro.`, `O ${c} foi campeão, como você avisou. Seu vizinho apostou um botijão e veio agradecer com ele.`, `Você acertou o ${c}. No estúdio ninguém lembrava, então você lembrou. Quatro vezes.`, `Campeão: ${c}. O seu palpite virou toque de celular na portaria da emissora.`]) : B.freshPick('ft_pno', [`Você cravou o ${c}. Deu ${o}. O vídeo tem três milhões de visualizações e uma trilha triste.`, `O campeão foi o ${o}. A mesa redonda te recebeu com um bolo escrito "${c}".`, `Você disse ${c}, o mundo disse ${o}. A emissora repetiu os dois, em tela dividida.`, `Deu ${o}. Você explicou por quatro minutos por que, moralmente, era o ${c}.`, `O ${o} foi campeão e mandou um ônibus dar três voltas no quarteirão da emissora.`, `Você errou o campeão. Consolo: ${o} também não acreditava.`, `Você apostou no ${c}, que terminou em décimo primeiro. A vinheta do programa agora ri de você.`, `Campeão: ${o}. O estagiário apagou o seu palpite do quadro com muito cuidado, olhando para você.`, `Deu ${o}. Você culpou o gramado, o calendário e um primo que te deu a dica.`, `O ${c} nem chegou perto. Mandaram uma coroa de flores para o seu palpite, com cartão.`]));
      if (cab) { /* um capítulo já contou o ano */ } else if (v.ac + v.an < 9 || (ok && v.an % 2)) { const pt = palp(); B.log(B.lgt ? B.lgt(pt, { k: 'com' }) : pt, ok ? 'good' : ''); } else B.cor({ k: 'ft', p: 1, fn: palp });
    }
  } else {
    v.an++; v.al = clamp(v.al + (parado ? R(-3, 3) : R(0, 6)), 6, 140); paga(G, B.price(v.al * 1100 + v.nm * 350 - 14000));
    const j = v.jo;
    if (j) {
      j.a++; j.p = clamp(j.p + (parado ? R(0, 3) : R(2, 5)));
      if (j.a >= 18) {
        v.jo = null; v.jv = 0; const ok = j.p >= 78, meio = j.p >= 55, id = ok ? escolheClube(G, S, 2) : escolheClube(G, S, meio ? 1 : 0), c = club(id).s;
        v.fo.push([j.n, ok ? c : meio ? c : '', G.year]); if (v.fo.length > 6) v.fo.shift(); v.tit = v.fo.length;
        const JO = j.g === 'f' ? 'a' : 'o';
        if (ok) { v.nm = clamp(v.nm + 18); B.memory(`${j.n}, da ${v.nom}, assinou com o ${c}`, '💎'); SP.starEarn(B.price(180000)); const EL = JO === 'a' ? 'ela' : 'ele'; B.log(`${j.n} assinou com o ${c}. ${B.freshPick('ft_joiac', [`Na apresentação, perguntaram quem ensinou, e ${EL} disse o seu nome inteiro, devagar, para ninguém escrever errado. A taxa de formação pagou o campo novo.`, `Mandou entregar na escolinha uma camisa autografada e um cartão: "desculpa a vidraça". A taxa de formação pagou a vidraça e o telhado.`, `Na primeira entrevista, ${EL} pediu para cortar a parte do choro. Passaram só a parte do choro. A taxa de formação comprou quarenta pares de chuteira.`, `No domingo, a escolinha inteira parou para ver ${EL} sentad${JO} no banco, com muito orgulho. A taxa de formação trocou as redes.`])} 💎`, 'good big'); }
        else B.log(meio ? `${j.n} virou profissional no ${c}. Manda foto do vestiário toda semana.` : `${j.n} não virou profissional. Vai prestar vestibular e pediu para continuar treinando às quintas.`, 'good');
      }
    } else if (CH(0.5)) novaJoia(G, S, v);
  }
  if (S.v2) { especial2(G, S, S.v2); if (S.v2.an >= 3) cola(G, S, 'v2'); }
}, 78);
if (SP.FULL && !SP.FULL.some(x => x.k === 'ftec')) SP.FULL.push({ k: 'ftec', n: 'o cargo de treinador', on: G => !!((G.ft && G.ft.v2 && G.ft.v2.k === 'tec' && G.ft.v2.cid) || (G.td && G.td.v && G.td.v.cid && G.td.v.t >= 0)) });
// o que a beira do campo (js/sys/treinador.js) usa daqui: a carreira de quem jogou continua em G.ft.v2, com as mesmas regras
FT.tec = { est: st, comeca2, tecClube, convite2, aceita2, especial2, fim2, doPais, divDe, podeFora, longe, cola, nk, fbOf, patria, nomeT, SAL: SAL2.tec };
const endFor0 = SP.endFor;
SP.endFor = (G, what) => { const f = fbOf(G), era = f && f.stage === 'pro' && (!what || what.includes('fb')), r = endFor0(G, what); try { const S = G.ft; if (era && S && S.pos) { if (S.cl) registraSaida(G, S, 'livre'); S.fim = G.year; S.pr = []; S.s = null; S.les = null; cola(G, S, 'des', G.year); } if (S && S.v2 && (!what || what.includes('fb')) && S.v2.k === 'tec') fim2(G, S, `O ${S.v2.cid ? club(S.v2.cid).s : 'clube'} agradeceu os serviços e pediu a prancheta de volta.`); } catch (e) { console.error('ft endFor', e); } return r; };

// =====================================================================
// TELA
// =====================================================================
const bar = (n, v, c, d) => `<div class="ft-me"><span>${n}</span><i><b style="width:${clamp(v)}%;background:${c}"></b></i><em>${d}</em></div>`;
const humor = (v, L) => L[clamp(Math.floor(v / 20), 0, 4)];
const topo = (G, S, f) => {
  const c = club(S.cid), P0 = D.POS[S.pos], ult = S.fig.length ? S.fig[S.fig.length - 1] : null;
  const l1 = f.stage === 'base' ? 'Categoria de base' : f.stage === 'aposentado' ? `${g('Aposentado', 'Aposentada')} dos gramados` : `${nomeDiv(G, S, f)} · camisa ${S.num}${S.cap === S.cid ? ' · 🎖️' : ''}`;
  const viva = f.stage === 'aposentado' ? ult : ['x', G.year, G.me.age, S.cid, S.pos].concat(TOT(S, f).map(x => x[0]), S.num);
  const fg = f.stage === 'aposentado' ? figSvg(G, S, S.fig.find(x => x[0] === 'des') || ult) : figSvg(G, S, [f.stage === 'base' ? 'base' : G.me.age >= 34 ? 'vet' : f.tier >= 2 ? 'cra' : 'est'].concat(viva.slice(1)));
  const m = f.stage === 'pro' ? bar('📣 Torcida', S.tor, 'var(--tom)', humor(S.tor, ['te xinga na feira', 'desconfia', 'aplaude', 'canta seu nome', 'te ama'])) + bar('📋 ' + S.tec.n, S.mor, 'var(--teal)', humor(S.mor, ['esqueceu seu nome', 'te olha torto', 'conta com você', 'confia em você', 'te adotou'])) + bar('🥵 Cansaço', S.fis, 'var(--sun)', humor(S.fis, ['inteiro|inteira', 'dá para o gasto', 'pesado|pesada', 'no limite', 'pedindo cama']).split('|')[fem(G) && S.fis < 60 && S.fis >= 40 || fem(G) && S.fis < 20 ? 1 : 0]) : '';
  return `<div class="ft-top"><div class="ft-tf">${fg}</div><div class="ft-ti"><h4>${esc(nk(G, S))}</h4><p>${esc(P0.n[fem(G) ? 1 : 0])} ${f.stage === 'aposentado' ? '' : `· ${esc(c.s)}`}</p><p>${esc(l1)}</p>${m}${f.stage === 'pro' ? `<p class="ft-v">🔟 ${esc(S.dez.n)}: ${S.dez.p ? '1 passe para você' : 'nenhum passe para você'} em ${B.anos(Math.max(1, G.year - (S.dez.y || S.ini || G.year)))}${amigo(G, S) ? `<br>🫂 ${esc(amigo(G, S).first)} ${S.amj ? 'joga com você' : 'está em outro clube'}` : ''}</p>` : `<p class="ft-m">${pl(f.goals, 'gol', 'gols')} · ${pl(f.titles, 'título', 'títulos')} · ${pl(f.caps, 'jogo', 'jogos')} pela seleção</p>`}</div></div>`;
};
const linhaNo = (G, S, f, s, n, i) => {
  const nm = NOME(G, S, f, s, n), feito = i < s.i, vez = i === s.i, sub = n.r ? `${club(S.cid).s} ${n.q ? `${n.q[0]} x ${n.q[1]}` : 'x'} ${club(n.r).s}` : n.k === 'gente' ? (feito ? 'resolvido' : 'gente, dinheiro e vestiário') : n.k === 'les' ? (feito ? 'decidido' : 'o médico quer falar com você') : 'adversário a definir';
  return `<li class="${feito ? 'f ' + (n.v || '') : vez ? 'v' : ''}"><span class="ic">${nm[0]}</span><span class="tx"><b>${esc(nm[1])}</b><small>${esc(sub)}</small></span><span class="rs">${feito ? { V: 'vitória', E: 'empate', D: 'derrota' }[n.v] || '✓' : vez ? 'agora' : ''}</span></li>`;
};
const resumoAno = (G, S, f) => { const r = S.r; if (!r) return ''; return `<div class="ft-rs"><b class="nt" aria-label="Nota ${vg(r.nt)}">${vg(r.nt)}</b><div><b>Temporada de ${r.y}</b><small>${esc(numeros(S.pos, r))}${r.ti && r.ti.length ? ' · 🏆 ' + esc(r.ti.join(' e ')) : ''}${r.mv === 'subiu' ? ' · ⬆️ acesso' : r.mv === 'caiu' ? ' · 🪂 queda' : ''}${r.ouro ? ' · 🥇 Bola de Ouro' : ''}</small></div></div>`; };
const act = fn => () => UI().act(fn);
const itGol = (G, S) => S.gb ? { icon: '📻', t: gbTit(S.gb), s: `${S.gb.c} x ${S.gb.r}, ${S.gb.y} · ouvir no rádio${S.gbn ? ' · nova gravação' : ''}`, go: true, busca: 'gol narração rádio', fn: act(async () => { await ouvir(G); return null; }) } : null;
const itAlb = (G, S) => ({ icon: '📒', t: 'Álbum de figurinhas', s: `${S.fig.length} de ${FK.length} coladas${S.fgn ? ' · tem figurinha nova' : ''}`, go: true, busca: 'figurinha card', fn: () => UI().push(verAlbum) });
const itClubes = (G, S) => S.hs.length || S.cl ? { icon: '🗺️', t: 'Clubes e torcidas', s: 'Quem ainda te aplaude', go: true, fn: () => UI().push(verClubes) } : null;
const verClubes = () => {
  const G = B.G, S = st(G), f = fbOf(G), L = S.hs.slice().reverse(), R0 = { amor: ['💚', 'aplaude em pé'], livre: ['🤝', 'lembra com educação'], grana: ['🪙', 'joga moeda'], rival: ['🧨', 'não perdoa'] };
  const it = L.map(h => { const c = club(h.c), r = R0[h.s] || R0.livre; return { icon: c.i, t: c.s, s: `${h.a}${h.b !== h.a ? ' a ' + h.b : ''}${h.j ? ` · ${pl(h.j, 'jogo', 'jogos')}` : ' · base'}${h.g ? ` · ${pl(h.g, 'gol', 'gols')}` : ''}${h.ti ? ` · 🏆 ${h.ti}` : ''}`, r: `${r[0]} ${r[1]}` }; });
  if (f && f.stage === 'pro') { const c = club(S.cid); it.unshift({ icon: c.i, t: c.s, s: `desde ${S.cl.a} · ${pl(S.cl.j, 'jogo', 'jogos')} · ${pl(S.cl.g, 'gol', 'gols')}${S.cl.ti ? ` · 🏆 ${S.cl.ti}` : ''}`, r: 'hoje' }); }
  if (S.gri) it.push({ h: 'O grito' }, { html: `<p class="ft-gr">${versos(S.gri)}</p>` });
  return { title: 'Clubes e torcidas', items: it.length ? it : [{ empty: 'Ainda não tem história aqui.' }] };
};
const it2 = (G, S) => {
  const v = S.v2, L = []; if (!v) return L; const N = V2N[v.k];
  if (v.k === 'tec') {
    L.push({ h: `📋 ${g('Técnico', 'Técnica')}${v.cid ? ' do ' + club(v.cid).s : ' sem clube'}` });
    L.push({ html: `<div class="ft-bx">${bar('🏅 Prestígio', v.pr, 'var(--sun)', humor(v.pr, ['ninguém liga', 'promessa', 'respeito', 'renome', 'estátua']))}${v.cid ? bar('👥 Grupo', v.gr, 'var(--teal)', humor(v.gr, ['rachado', 'desconfiado', 'unido', 'fechado', 'uma família'])) : ''}<p class="ft-m">${v.cid ? `${v.tit ? `${pl(v.tit, 'título', 'títulos')} como ${g('técnico', 'técnica')}` : 'Nenhuma taça ainda'}. ${cap1(nomeT(v.t))}.` : 'O telefone deve tocar no ano que vem. Ou no outro.'}</p></div>` });
    const TD = B.sys.treinador && B.sys.treinador.item ? B.sys.treinador : null, it = TD && (!v.i || TD.aberta(G)) ? TD.item(G) : null; if (it) L.push(it);
    if (v.cid && !(TD && TD.aberta(G))) L.push(v.y === G.year ? { note: 'O campeonato deste ano acabou. A diretoria está "avaliando o cenário".' } : { icon: v.i ? '⏱️' : '🗣️', t: v.i ? 'Reta final do campeonato' : 'Resolver o vestiário', s: `Decisão ${v.i + 1} de 2${it ? ' · o jeito curto' : ''}`, hot: !it, fn: act(() => joga2(G, S)) });
    if (v.cid && v.cv && !v.i) { const k = club(v.cv.c); L.push({ icon: k.i, t: `O ${k.s} quer você`, s: `${nomeT(v.cv.t)} · ${B.fmt(B.price(SAL2.tec[v.cv.t]))}/ano`, go: true, fn: act(() => (TD && TD.aceita ? TD.aceita(G) : aceita2(G, S, v))) }); }
  } else if (v.k === 'com') {
    L.push({ h: '🎙️ Comentarista' }, { html: `<div class="ft-bx">${bar('📺 Audiência', v.au, 'var(--plum)', humor(v.au, ['só a família', 'morna', 'boa', 'alta', 'para o país']))}<p class="ft-m">${v.bor ? `Bordão: "${esc(v.bor)}" · ` : ''}${v.ac ? pl(v.ac, 'palpite certo', 'palpites certos') : 'Nenhum palpite certo, por enquanto'}</p></div>` });
    L.push(v.y === G.year ? { note: v.pal ? `Palpite gravado: ${club(v.pal.c).s}. No ano que vem, a verdade.` : 'O programa voltou ano que vem.' } : { icon: v.i ? '🔮' : '🔴', t: v.i ? 'Dar o palpite do ano' : 'Entrar no ar', s: v.i ? 'vão guardar o vídeo' : 'ao vivo, sem corte', hot: true, fn: act(() => joga2(G, S)) });
  } else {
    L.push({ h: `⚽ ${v.nom}` }, { html: `<div class="ft-bx">${bar('🌟 Fama', v.nm, 'var(--sun)', humor(v.nm, ['só na rua', 'no bairro', 'na cidade', 'no estado', 'no país']))}<p class="ft-m">${v.al} alunos${v.jo ? `. De olho em <b>${esc(v.jo.n)}</b>, ${B.anos(v.jo.a)}` : ''}.${v.fo && v.fo.length ? ` Saíram daqui: ${esc(v.fo.map(x => x[0] + (x[1] ? ` (${x[1]})` : '')).join(', '))}.` : ''}</p>${v.jo ? bar('💎 ' + esc(v.jo.n), v.jo.p, 'var(--teal)', humor(v.jo.p, ['tímida|tímido', 'leva jeito', 'promessa', 'talento', 'fenômeno']).split('|')[v.jo.g === 'f' || v.jo.p >= 20 ? 0 : 1]) : ''}</div>` });
    L.push(v.y === G.year ? { note: 'Treino encerrado. Os coletes estão de molho.' } : { icon: '🧒', t: 'Dia de treino', s: 'as crianças já chegaram', hot: true, fn: act(() => joga2(G, S)) });
  }
  L.push({ icon: '👋', t: { tec: 'Largar a prancheta', com: 'Desligar o microfone', esc: 'Passar a escolinha adiante' }[v.k], fn: act(async () => { if (!await UI().confirm('Parar por aqui?', 'Você pode escolher outra vida no futebol depois.', 'Parar', 'Continuar')) return null; const n = { tec: 'Você deixou a prancheta em cima do banco de reservas, virada para baixo.', com: 'Você tirou o fone, deu boa-noite e esqueceu o paletó.', esc: `Você entregou as chaves da ${S.v2.nom}. A bola murcha ficou com você.` }[v.k], TD = B.sys.treinador; if (v.k === 'tec' && TD && TD.fim) TD.fim(G); else fim2(G, S); B.memory({ tec: 'Largou a prancheta', com: 'Desligou o microfone', esc: 'Passou a escolinha adiante' }[v.k], '👋'); return { t: n, icon: '👋' }; }) });
  return L;
};
SP.viewFb = () => {
  const G = B.G, f = fbOf(G), a = G.me.age;
  if (!f) {
    const pai = G.ft && G.ft.pf, sk = B.skill('futebol');
    return { title: 'Futebol', items: [
      { note: `${pai ? `${B.g('Filho', 'Filha')} de ${esc(pai.n)}, que jogou no ${esc(pai.c)}. O sobrenome abre a porta e aumenta a cobrança. ` : ''}Seu futebol hoje: <b>${sk}</b>. Dá para treinar em Ações, nos hobbies. As peneiras vão dos 10 aos 17 anos.` },
      a >= 10 && a <= 17 ? { icon: '🥅', t: 'Fazer uma peneira', s: 'Escolha a posição e mostre serviço', hot: true, fn: act(SP.peneira) } : { icon: '⏰', t: a > 17 ? 'Você passou da idade das peneiras' : B.g('Muito novo', 'Muito nova') + ' para peneiras', dis: true },
      a > 17 && a < 30 && sk >= 70 ? { icon: '🤝', t: 'Bater na porta de um clube pequeno', s: 'Seu talento fala por você', fn: act(async () => { const full = SP.agendaFull(G, 'fb'); if (full) return { t: full, icon: '🗓️' }; if (!B.limit('lateFb', 1)) return { t: 'O porteiro já te conhece. Volte no ano que vem.', icon: '⚽' }; if (CH(0.35)) { const p = await escolhePos(G); cria(G, p); SP.signFb(0, 'pro'); return { t: `Você foi contratad${B.o()} pelo ${club(G.ft.cid).s}! Aos ${a}, quem diria.`, icon: '⚽', c: 'good' }; } return { t: 'O treinador disse que você é velh' + B.o() + ' demais para promessa e nov' + B.o() + ' demais para ex-jogador' + (fem(G) ? 'a' : '') + '.', icon: '⚽', c: 'bad' }; }) } : null] };
  }
  const S = st(G), items = [], c = club(S.cid);
  if (f.stage === 'base') {
    const i = S.s && S.s.y === G.year ? S.s.i : 0;
    items.push(S.y === G.year ? { note: `O ano na base acabou. ${a >= 15 ? 'O clube decide quem sobe no fim do ano: treine.' : 'Ano que vem tem mais.'}` } : { icon: i ? '🛏️' : '🌱', t: i ? 'Vida de alojamento' : 'Jogo da base', s: i ? 'o que acontece fora do campo' : 'mostre alguma coisa', hot: true, fn: act(() => jogaBase(G, S, f)) });
    items.push({ icon: '🏃', t: 'Treinar pesado', s: 'melhora o futebol e a saúde', fn: act(treina) });
    items.push(itAlb(G, S), itGol(G, S), { note: `Para virar profissional: 16 anos e 40 de futebol. Você tem ${skT(G)}.` });
    return { title: c.s, top: topo(G, S, f), items: items.filter(Boolean) };
  }
  if (f.stage === 'pro' && longe(G)) return { title: c.s, top: topo(G, S, f), items: [{ note: 'O campo fica longe demais daqui. O clube está decidindo se espera.' }, itAlb(G, S), itGol(G, S)].filter(Boolean) };
  if (f.stage === 'pro') {
    if (f.called === G.year && G.year % 4 === 2 && !(S.cp && S.cp.y === G.year && S.cp.fim != null) && SP.copaRes(G) == null) items.push({ icon: '🌍', t: 'Jogar a Copa do Mundo', s: `${FASES[S.cp && S.cp.y === G.year ? S.cp.i : 0]} · ${SP.selecao(G).flag}`, hot: true, fn: act(() => copaJoga(G)) });
    const s = temp(G, S, f), usaJ = !s || s.i === 0;
    if (s) {
      prep(G, S, f, s); const n = s.m[s.i], nm = NOME(G, S, f, s, n);
      items.push({ h: `Temporada de ${G.year}`, r: S.ntc === G.year ? `${S.tec.n} chegou agora` : `${S.tec.n}, ${low1(tecN(S))}` });
      items.push({ html: `<ol class="ft-se">${s.m.map((x, i) => linhaNo(G, S, f, s, x, i)).join('')}</ol>` });
      items.push({ icon: nm[0], t: n.r ? `Jogar: ${nm[1]}` : n.k === 'les' ? 'Decidir com o médico' : 'Viver a semana', s: n.r ? `contra o ${club(n.r).s}` : n.k === 'les' ? 'voltar já ou voltar inteiro'.replace('inteiro', g('inteiro', 'inteira')) : 'o que acontece fora de campo', hot: true, fn: act(async () => { const r = await jogaNo(G, S, f); return r ? fimTela(G, S, f, r) : null; }) });
      items.push({ icon: '⏩', t: 'Deixar o resto acontecer', s: 'a temporada se joga sozinha', fn: act(() => { const r = simula(G, S, f, G.year); return fimTela(G, S, f, r); }) });
    } else if (S.susp === G.year) items.push({ note: 'Você está em suspensão até o fim do ano. Treine, durma e evite cafés com desconhecidos.' });
    else items.push(S.r ? { html: resumoAno(G, S, f) } : null, { note: S.r ? 'Temporada encerrada. A próxima começa no ano que vem.' : 'A temporada deste ano já passou. A do ano que vem você joga: três ou quatro lances por ano, decididos por você.' });
    items.push({ h: 'Janela de transferências', r: S.con ? `contrato até ${S.con.ate}` : '' });
    if (!usaJ) items.push({ note: 'A janela fecha enquanto a bola rola. Termine a temporada para negociar.' });
    else if (S.pr.length) S.pr.forEach(p => { const k = club(p.c); items.push({ icon: k.i, t: k.s, s: `${TIPO[p.tp][0]} ${TIPO[p.tp][1]} · ${descPr(G, S, f, p)}`, go: true, hot: p.tp === 'cor' || p.t > f.tier, fn: act(() => verProposta(G, S, f, p).then(() => null)) }); });
    else items.push({ note: 'Nenhuma proposta na mesa.' });
    items.push({ h: 'Rotina' }, { tiles: [
      { icon: '🏃', t: 'Treinar', s: B.used('fbtrain') >= 2 ? 'chega por este ano' : 'futebol e saúde', dis: B.used('fbtrain') >= 2, fn: act(treina) },
      { icon: '🛌', t: 'Folga', s: B.used('fbtrain') >= 2 ? 'acabou o tempo livre' : 'tira o cansaço', dis: B.used('fbtrain') >= 2, fn: act(() => { if (!B.limit('fbtrain', 2)) return null; S.fis = clamp(S.fis - 14); B.stat('hap', 3); return { t: B.freshPick('ft_folga', ['Você dormiu até meio-dia e acordou com a marca do lençol na testa. O corpo agradeceu.', 'Dois dias sem olhar para uma bola. No terceiro você chutou uma laranja.', 'Piscina, sombra e celular desligado. O preparador físico aprovou por mensagem, que você só viu na segunda.', 'Você foi pescar. Não pegou nada, e era essa a ideia.']), icon: '🛌', c: 'good', nolog: true, keep: true }; }) },
      { icon: '🎙️', t: 'Entrevista', s: B.used('fbint') ? 'já falou este ano' : 'um pouco de fama', dis: !!B.used('fbint'), fn: act(() => { if (!B.limit('fbint', 1)) return null; B.fame(f.tier + 1); return { t: B.freshPick('ft_int', D.ENTREV), icon: '🎙️' }; }) },
      { icon: '🗂️', t: 'Diretoria', s: `${B.fmt(B.price(S.con ? S.con.sal : 0))}/ano`, fn: act(() => conversaCon(G, S, f)) },
      { icon: '📞', t: 'Empresário', s: S.emp === 'g' ? 'Dr. Gomides (30%)' : 'procurar clube', dis: !usaJ, fn: act(SP.transfer) },
      { icon: '👕', t: `Camisa ${S.num}`, s: nk(G, S), fn: act(() => camisa(G, S)) }
    ] });
    items.push({ h: 'Sua história' }, itAlb(G, S), itGol(G, S), itClubes(G, S));
    if (a >= 28) items.push({ icon: '👟', t: 'Pendurar as chuteiras', s: a >= 34 ? 'o joelho vota a favor' : '', fn: act(async () => { if (!await UI().confirm('Aposentar?', 'Encerrar a carreira de jogador' + (fem(G) ? 'a' : '') + '? Depois ainda tem o jogo de despedida e uma segunda vida no futebol.', 'Aposentar', 'Cancelar')) return null; if (S.s && S.s.i > 0) simula(G, S, f, G.year); return aposenta(G, S, f, true); }) });
    return { title: c.s, top: topo(G, S, f), items: items.filter(Boolean) };
  }
  // depois do último apito
  if (!S.dsp && S.fim && G.year - S.fim <= 6 && f.seasons >= 3 && !longe(G)) items.push({ icon: '👋', t: 'Jogo de despedida', s: `O ${melhorClube(G, S).s} guardou a data`, hot: true, fn: act(() => despedida(G, S, f)) });
  if (S.v2) items.push(...it2(G, S));
  else if (a <= 68 && f.seasons >= 3 && !longe(G)) {
    items.push({ h: 'Segunda vida' });
    for (const k of ['tec', 'com', 'esc']) items.push({ icon: V2N[k][0], t: V2N[k][1](), s: V2N[k][2].replace('{o}', B.o()), go: true, fn: act(async () => { if (!await UI().confirm(V2N[k][1]() + '?', { tec: 'Treinar um time é tempo integral: quem tem emprego precisa largar.', com: 'Dá para levar junto com outro trabalho.', esc: 'Dá para levar junto com outro trabalho. Custa pouco e rende histórias.' }[k], 'Topar', 'Pensar mais')) return null; return comeca2(G, S, k); }) });
  }
  items.push({ h: 'Sua história' }, itGol(G, S), itAlb(G, S), itClubes(G, S));
  return { title: 'Futebol', top: topo(G, S, f), items: items.filter(Boolean) };
};
const treina = () => { if (!B.limit('fbtrain', 2)) return { t: 'O preparador escondeu a chave do campo. Chega por este ano.', icon: '🗝️' }; const G = B.G; B.skill('futebol', R(2, 5)); B.stat('hea', 2); const S = st(G); if (S) S.fis = clamp(S.fis + 2); return { t: TX(S && S.pos === 'gol' ? B.freshPick('ft_trg', D.TREINOG) : B.freshPick('ft_tr', D.TREINO), ctx(G)) + ` Futebol: ${B.skill('futebol')}.`, icon: '🏃', c: 'good', nolog: true, keep: true }; };
const camisa = async (G, S) => {
  const nomes = [...new Set([G.me.first, G.me.last, S.ape])].filter(x => x !== nk(G, S)), ns = NUMS[S.pos].filter((x, i, L) => L.indexOf(x) === i && x !== S.num).slice(0, 2);
  if (!B.limit('ft_cam', 1)) return { t: 'O roupeiro já estampou a sua camisa duas vezes este ano. Ano que vem ele volta a falar com você.', icon: '👕' };
  let out = null; const op = nomes.map(n => ({ t: `Escrever "${n}" nas costas`, cls: 'soft', fx: () => { S.nk = n; out = 1; return res(n === S.ape ? `Agora é ${n}. A sua família vai levar uns três anos.` : `${n}, ${S.num}. O roupeiro conferiu cada letra duas vezes.`, { c: 'good' }); } })).concat(ns.map(n => ({ t: `Trocar para a ${n}`, cls: 'soft', fx: () => { S.num = n; out = 1; return res(`A ${n} é sua. As crianças que compraram a outra vão usar assim mesmo.`, { c: 'good' }); } })), [{ t: 'Deixar como está', cls: 'soft' }]);
  await UI().modal({ icon: '👕', title: `${nk(G, S)}, ${S.num}`, text: 'O roupeiro está com a prensa quente e pouca paciência.', plain: true, choices: op });
  if (!out) G.yr.acts.ft_cam = 0; return null;
};
const fimTela = (G, S, f, r) => {
  const nova = S.fig.filter(x => x[1] === r.y).pop();
  const t = r.ti && r.ti.length ? `${g('Campeão', 'Campeã')}! ${r.ti.join(' e ')}.` : r.mv === 'subiu' ? B.freshPick('ft_sobe', ['Acesso! A cidade buzinou até acabar a bateria.', 'Subiu! O prefeito quis discursar e a banda não deixou.', 'Acesso! Deram folga na segunda e ninguém perguntou quem deu.']) : r.mv === 'caiu' ? B.freshPick('ft_cai', ['Queda. O ônibus voltou em silêncio.', 'Rebaixamento. O rapaz do placar apagou os números um por um.', 'Queda. No dia seguinte, a padaria vendeu pão sem comentar nada.']) : B.freshPick('ft_fim' + (r.nt >= 7.4 ? 'o' : r.nt >= 6.4 ? 'b' : 'r'), D.FIM[r.nt >= 7.4 ? 'o' : r.nt >= 6.4 ? 'b' : 'r']);
  return { icon: '📰', title: 'Fim de temporada', t, nolog: true, keep: true, confetti: !!(r.ti && r.ti.length), c: r.ti && r.ti.length ? 'good big' : r.mv === 'caiu' ? 'bad' : 'good', html: `<p class="ft-r">${esc(t)}</p>${resumoAno(G, S, f)}${nova ? `<p class="ft-m">Saiu figurinha nova no álbum:</p><div class="ft-one sm">${figSvg(G, S, nova)}</div>` : ''}` };
};
// subtítulo na lista de carreiras
const items0 = SP.items;
SP.items = () => {
  const L = items0(); try {
    const G = B.G, f = fbOf(G); if (!f) return L; const S = st(G), it = L.find(x => x && x.icon === '⚽' && /^Futebol · /.test(x.t || '')); if (!it) return L;
    if (f.stage === 'pro') { it.t = `Futebol · ${club(S.cid).s}`; it.s = `${nomeDiv(G, S, f)} · ${S.y < G.year ? 'a temporada está esperando' : S.pr.length ? 'tem proposta na mesa' : pl(f.goals, 'gol', 'gols') + ' na carreira'}`; }
    else if (f.stage === 'base') { it.t = `Futebol · ${club(S.cid).s}`; it.s = 'Categoria de base'; }
    else if (S.v2) { it.t = `Futebol · ${V2N[S.v2.k][1]()}`; it.s = S.v2.k === 'tec' ? (S.v2.cid ? club(S.v2.cid).s : 'sem clube') : S.v2.k === 'esc' ? S.v2.nom : 'mesa redonda'; }
    else { it.t = 'Futebol · suas histórias'; it.s = `${pl(f.goals, 'gol', 'gols')}, ${pl(f.titles, 'título', 'títulos')}, um joelho`; }
  } catch (e) { console.error('ft items', e); }
  return L;
};

// =====================================================================
// EVENTOS (poucos): proposta grande, Copa e o gol contado de novo
// =====================================================================
B.ev({ id: 'ft_proposta', p: 0, once: false, min: 16, max: 42, cond: G => { const f = fbOf(G); return !!f && f.stage === 'pro' && !!G.ft && !!(G.ft.pr || []).length && !longe(G); }, icon: '📞', title: 'Proposta na mesa',
  setup: G => { const S = st(G), f = fbOf(G), p = S.pr.find(x => x.tp === 'cor') || S.pr.find(x => x.t > f.tier) || S.pr[0]; return p ? { id: p.c, n: club(p.c).s, sal: B.price(p.sal), de: club(S.cid).s, tp: p.tp, dv: p.t >= 3 ? SP.TIERS[p.t].n : club(p.c).k === 'BR' ? SP.TIERS[p.t].n : 'primeira divisão', ci: club(p.c).ci } : null; },
  text: (G, c) => `${c.tp === 'cor' ? `O ${c.n} ligou.` : `O ${c.n} (${c.dv}${c.ci ? ', ' + c.ci : ''}) quer você.`} Oferecem ${B.fmt(c.sal)} por ano. ${B.freshPick('ft_pq_' + (PORQ[c.tp] ? c.tp : 'sobe'), PORQ[c.tp] || PORQ.sobe)}`,
  choices: [
    { t: 'Assinar', fx: async (G, c) => { const S = st(G), f = fbOf(G), p = S.pr.find(x => x.c === c.id); if (!p || f.stage !== 'pro') return 'Quando você ligou de volta, a vaga já tinha dono.'; return assina(G, S, f, p); } },
    { t: (G, c) => `Ficar no ${c.de}`, sub: 'a torcida vai saber', fx: (G, c) => { const S = st(G), f = fbOf(G), p = S.pr.find(x => x.c === c.id); return p ? recusa(G, S, f, p) : 'Você ficou.'; } },
    { t: 'Ver com calma na tela do futebol', cls: 'soft' }
  ] });
const copaVelha = G => { const p = G.ft && G.ft.cp; return p && p.y < G.year && p.fim != null ? p : null; }; // a Copa anterior que a pessoa jogou
B.ev({ id: 'ft_copa', p: 0, once: false, min: 18, max: 45, cond: G => { const f = fbOf(G); return !!f && f.stage === 'pro' && f.called === G.year && G.year % 4 === 2 && SP.copaRes(G) == null && !longe(G); }, icon: '🌍', title: G => { const p = copaVelha(G); return !p ? 'Você está na Copa' : p.fim === 'V' ? 'A taça na mala de ida' : G.me.age >= 34 ? 'Mais uma Copa' : 'Copa, de novo'; },
  text: G => { const se = SP.selecao(G), p = copaVelha(G), L = D.COPATX[!p ? 'um' : p.fim === 'V' ? 'cam' : G.me.age >= 34 ? 'vet' : 'dois'], fs = p && typeof p.fim === 'number' ? ['nas oitavas', 'nas quartas', 'na semifinal', 'na final'][Math.min(3, p.fim)] : 'antes da hora'; return TX(L[(G.year >> 2) % L.length].replace(/\[F\]/g, fs), ctx(G)) + ` ${se.flag} A ${se.n} passou da primeira fase, e agora é mata-mata: quatro jogos até a taça.`; },
  choices: [
    { t: 'Entrar em campo', cls: 'primary', sub: 'quatro decisões, uma por jogo', fx: async G => { await null; const r = await copaJoga(G); if (r && r.confetti && UI().confetti) UI().confetti(); return r || 'A Copa já tinha acabado.'; } },
    { t: 'Deixar acontecer', sub: 'o resultado sai sozinho', fx: G => copaAuto(G) || 'A Copa já tinha acabado.' }
  ] });
const ouvinte = G => { const L = B.npcs(['neto']).filter(p => p.age >= 4 && p.age <= 25)[0] || B.npcs(['filho', 'sobrinho']).filter(p => p.age >= 6 && !p.away)[0]; return L || null; };
B.ev({ id: 'ft_neto', p: 0.14, min: 56, max: 92, cond: G => { const f = fbOf(G); return !!(f && f.stage === 'aposentado' && G.ft && G.ft.gb && narra(G) && G.year - G.ft.gb.y >= 18); }, icon: '📻', dx: 'O seu lance na fita antiga', title: 'Uma fita no fundo do armário',
  setup: G => { const p = ouvinte(G); return { p, q: p ? `${B.first(p)}, ${B.gp(p, 'seu', 'sua')} ${B.relName(p).toLowerCase()},` : 'Uma criança da vizinhança', d: gbTit(G.ft.gb).split(' ')[1] }; },
  text: (G, c) => `${c.q} achou uma gravação de rádio de ${G.ft.gb.y} e quer saber daquele${c.d === 'defesa' ? 'a defesa' : c.d === 'lance' ? ' lance' : ' gol'} contra ${G.ft.gb.ra === 'a' ? 'a' : 'o'} ${G.ft.gb.r}. Você pigarreou, arrumou a almofada e apagou a TV.`,
  choices: [
    { t: 'Contar do seu jeito', sub: 'com pequenos ajustes', fx: (G, c) => { B.stat('hap', 8); if (c.p) B.bond(c.p, 8); B.memory(`Contou ${gbTit(G.ft.gb).replace(/^Seu |^Sua /, m => m === 'Sua ' ? 'a sua ' : 'o seu ')} mais uma vez`, '🗣️', c.p && c.p.id); return { t: 'Você contou o lance em vinte e dois minutos. Ele durou nove segundos. Ninguém corrigiu nada.', c: 'good', html: `<p class="ft-r">Você contou o lance em vinte e dois minutos. Ele durou nove segundos.</p>${versaoHtml(G)}` }; } },
    { t: 'Apertar o play', sub: 'a voz do rádio não envelheceu', fx: (G, c) => { B.stat('hap', 10); if (c.p) B.bond(c.p, 6); return { t: `Vocês ouviram a narração inteira em silêncio. No fim, ${c.p ? B.first(c.p) : 'a criança'} pediu para voltar a fita.`, c: 'good', html: radioHtml(G) }; } },
    { t: 'Dizer que foi sorte', fx: (G, c) => { B.stat('karma', 2); if (c.p) B.bond(c.p, 4); return `"Foi sorte." ${c.p ? B.first(c.p) : 'A criança'} ouviu a gravação <mais> três vezes e não acreditou em você.`.replace('<mais> ', ''); } }
  ] });
// quem está na Copa não organiza bolão da Copa
for (const id of ['hol_copa_bolao', 'hol_copa_rua', 'hol_copa_expediente', 'hol_copa_longe', 'hol_copa_idoso', 'rz_figurinha_copa']) { const e = EV(id); if (e) { const c0 = e.cond; e.cond = G => { const f = fbOf(G); return !(f && f.called === G.year) && (!c0 || c0(G)); }; } }

// quem joga bola aparece na família: o herdeiro nasce com a história pronta
B.on('newLife', (G, legacy, old) => {
  try {
    const S = legacy && old && old.ft, f = old && old.career && old.career.fb; if (!S || !S.pos || !f || f.stage === 'base' || f.seasons < 3) return;
    const L = (S.hs || []).slice().sort((x, y) => y.j - x.j)[0];
    G.ft = { v: 1, pf: { n: S.nk || old.me.first, c: club(L ? L.c : S.cid).s, g: f.goals, t: f.titles, mu: old.flags.worldCup ? 1 : 0 } };
    if (S.gri) G.ft.pf.gr = S.gri;
  } catch (e) { console.error('ft legado', e); }
}, 70);
// na despedida da vida: a figurinha e o lance
B.DEATH.push({ id: 'ft', order: 72, html: G => {
  const S = G.ft, f = fbOf(G); if (!S || !S.pos || !f || f.stage === 'base' || !S.fig || !S.fig.length) return '';
  const k = ['mun', 'ouro', 'cor', 'cra', 'des', 'est'].find(x => S.fig.some(z => z[0] === x)); if (!k) return ''; const b = S.gb;
  return `<div class="ft-dt"><div class="ft-one sm">${figSvg(G, S, S.fig.find(z => z[0] === k))}</div><div><b>${pl(S.j, 'jogo', 'jogos')}, ${pl(f.goals, 'gol', 'gols')}, ${pl(f.titles, 'título', 'títulos')}</b>${b ? `<p>${esc(gbTit(b).replace(/^Seu/, 'O').replace(/^Sua/, 'A'))} foi em ${b.y}, contra ${b.ra} ${esc(b.r)}, aos ${b.m} minutos.</p>` : ''}${S.dez && S.dez.p ? `<p>${esc(S.dez.n)} passou a bola uma vez. Foi para você.</p>` : ''}${S.gri ? `<p class="ft-gr">${versos(S.gri)}</p>` : ''}</div></div>`;
} });
// conquistas
try {
  const ALL = B.sys.ach && B.sys.ach.ALL, F = () => fbOf(B.G) || {}, S = () => (B.G && B.G.ft) || {};
  if (ALL) for (const [id, icon, n, d, chk] of [
    ['ft_album', '📒', 'Álbum quase completo', 'Junte 8 figurinhas suas no futebol', () => (S().fig || []).length >= 8],
    ['ft_camisa', '👕', 'Uma camisa só', 'Aposente-se com 10 anos ou mais no mesmo clube', () => F().stage === 'aposentado' && (S().hs || []).some(h => h.b - h.a >= 10)],
    ['ft_dez', '🔟', 'Passou!', 'Receba um passe do camisa 10', () => !!(S().dez && S().dez.p)],
    ['ft_coracao', '❤️', 'Campeão(ã) de infância', 'Ganhe um título em campo pelo seu time do coração', () => !!S().tco],
    ['ft_joia', '💎', 'Olho clínico', 'Forme um craque na sua escolinha', () => (S().v2 && S().v2.fo || []).some(x => x[1]) || (S().v2f && S().v2f.k === 'esc' && S().v2f.tit > 1)]
  ]) if (!ALL.some(x => x.id === id)) ALL.push({ id, icon, n, d, chk, death: false });
} catch (e) { console.error('ft ach', e); }

// =====================================================================
// MINIJOGOS: cobrança (pênalti e falta) e defesa. Motor do mini2; jogados pelo M3.play (com "resolver no automático")
// =====================================================================
const MI = B.mini = B.mini || {}, M2 = B.m2 || {};
const golDes = 'M20 22H300V150M20 22V150';
const rede = `<path d="M20 22H300V150H20Z" fill="#a9cfe0"/><g stroke="#fff" stroke-width="1.3" opacity=".75">${Array.from({ length: 13 }, (_, i) => `<path d="M${20 + i * 23.3} 22V150"/>`).join('')}${Array.from({ length: 6 }, (_, i) => `<path d="M20 ${22 + i * 24}H300"/>`).join('')}</g><path d="${golDes}" fill="none" stroke="#1e1b2e" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
const campo = `<rect width="320" height="230" fill="#4caf6a"/><rect y="150" width="320" height="80" fill="#43a05f"/><rect width="320" height="150" fill="#bfe3f2"/><path d="M0 150H320" stroke="#fff" stroke-width="3"/>`;
MI.ft_chute = (o = {}) => M2.session ? M2.session('ft_chute', { fallback: 1, max: 60000 }, S => {
  const falta = !!o.falta, sk = clamp(o.sk || 40), lado = R(0, 1) ? 1 : -1, honesto = CH(0.72), pende = honesto ? lado : -lado, bx = falta ? R(110, 190) : 0;
  S.render(`<h3>${falta ? '🎯' : '🥅'} ${esc(o.title || 'Pênalti')}</h3><p class="sub ft-ms" aria-live="polite">Toque para travar a direção</p>
<div class="ft-cx" role="button" tabindex="0" aria-label="Chutar"><svg viewBox="0 0 320 230" aria-hidden="true">${campo}${rede}<g class="kp" transform="translate(160 0)"><g class="kb" transform="rotate(${pende * 7} 0 150)"><circle cy="84" r="13" fill="#f2c49b" stroke="#1e1b2e" stroke-width="2.4"/><path d="M-19 148 L-15 100 H15 L19 148Z" fill="#6a4bb0" stroke="#1e1b2e" stroke-width="2.4"/><circle cx="-24" cy="108" r="7.5" fill="#ffc83d" stroke="#1e1b2e" stroke-width="2.2"/><circle cx="24" cy="108" r="7.5" fill="#ffc83d" stroke="#1e1b2e" stroke-width="2.2"/></g></g>${falta ? `<g class="ba" transform="translate(${bx} 0)">${[-36, -12, 12, 36].map(x => `<g transform="translate(${x} 0)"><circle cy="112" r="9" fill="#d9a579" stroke="#1e1b2e" stroke-width="2"/><rect x="-10" y="121" width="20" height="46" rx="5" fill="#d0312d" stroke="#1e1b2e" stroke-width="2"/></g>`).join('')}</g>` : ''}<g class="mi"><path class="mv" d="M0 14V158" stroke="#ff5a4e" stroke-width="3" stroke-dasharray="7 5"/><path class="mh" d="M-15 0H15M0 -15V15" stroke="#ff5a4e" stroke-width="4" stroke-linecap="round" opacity="0"/></g><g class="bo" transform="translate(160 204)"><circle r="11" fill="#fff" stroke="#1e1b2e" stroke-width="2.6"/><path d="M-4 -3L0 -6L4 -3L3 3H-3Z" fill="#1e1b2e"/></g></svg></div><p class="m-x ft-dl">${falta ? 'Por cima da barreira, por baixo do travessão.' : 'Repare para onde <o goleiro|a goleira> está pendendo. Às vezes é truque.'.replace(/<([^|]*)\|([^>]*)>/, fem() ? '$2' : '$1')}</p>`);
  const cx = S.q('.ft-cx'), ms = S.q('.ft-ms'), mi = S.q('.mi'), mv = S.q('.mv'), mh = S.q('.mh'), bo = S.q('.bo'), kb = S.q('.kb'), kp = S.q('.kp'); if (!cx) { S.end(1); return; }
  let f = 0, X = 160, Y = 86, t0 = 0; const fa = [Math.random() * 6.28, Math.random() * 6.28], vel = 1.75 - sk / 200, per = 1500 / vel * 0.95 + 300;
  S.onQuit = () => 0;
  S.loop(() => { const t = S.clock() - t0, u = Math.sin(t / per * Math.PI * 2 + fa[f ? 1 : 0]); if (f === 0) { X = 160 + u * 158; mi.setAttribute('transform', `translate(${X.toFixed(1)} 0)`); } else if (f === 1) { Y = 80 - u * 78; mh.setAttribute('transform', `translate(0 ${Y.toFixed(1)})`); } });
  const chuta = () => {
    f = 2; const fora = X < 27 || X > 293 || Y < 27, chao = Y > 146, barr = falta && Math.abs(X - bx) < 52 && Y > 98, kx = 160 + lado * (falta ? 62 : 74), alc = 47 - sk / 12, pega = !fora && !barr && Math.abs(X - kx) < alc && Y > 40 || !fora && !barr && Math.abs(X - 160) < 22 && Y > 92 && CH(0.35);
    const ok = !fora && !barr && !pega; const yy = Math.min(Y, 142); mi.style.display = 'none';
    kp.style.transition = 'transform .38s ease-out'; kp.setAttribute('transform', `translate(${kx} 0)`); kb.setAttribute('transform', `rotate(${lado * 62} 0 130)`);
    const a0 = S.clock(); S.loop(() => { const u = clamp((S.clock() - a0) / 420, 0, 1), px = 160 + (X - 160) * u, py = 204 + ((barr ? 128 : yy) - 204) * u - Math.sin(u * Math.PI) * 14, k = 1 - u * 0.42; bo.setAttribute('transform', `translate(${px.toFixed(1)} ${py.toFixed(1)}) scale(${k.toFixed(2)}) rotate(${(u * 340).toFixed(0)})`); if (u >= 1) S.stopLoop(); });
    try { B.sfx('tap'); } catch (e) { }
    S.after(900, () => { const canto = ok && (X < 78 || X > 242) && Y < 70; S.report(ok ? (canto ? 100 : 60) : 0); S.finish(ok ? (canto ? 2 : 1) : 0, { icon: ok ? '⚽' : '🧤', title: ok ? (canto ? 'No ângulo!' : 'Gol!') : barr ? 'Na barreira' : fora ? (Y < 27 ? 'Por cima' : 'Para fora') : 'Defendeu', text: ok ? (canto ? 'Onde a coruja dorme. A coruja acordou.' : 'Entrou, e o resto é conversa.') : barr ? 'A barreira pulou só por educação e bastou.' : fora ? 'O gandula já estava lá.' : 'Foi bem batido. Do outro lado também tinha gente treinando.', sound: ok ? 'good' : 'bad' }); });
  };
  const toca = () => { if (f === 0) { f = 1; t0 = S.clock(); mv.setAttribute('opacity', '.35'); mh.setAttribute('opacity', '1'); ms.textContent = 'Agora a altura'; try { B.sfx('tap'); } catch (e) { } } else if (f === 1) { ms.textContent = 'Chutou!'; chuta(); } };
  S.tap(cx, toca); S.onKey = e => (e.key === ' ' || e.key === 'Enter') ? (toca(), true) : false;
}) : Promise.resolve(1);
MI.ft_defesa = (o = {}) => M2.session ? M2.session('ft_defesa', { fallback: 1, max: 60000 }, S => {
  const n = o.n || 1, sk = clamp(o.sk || 40), Z = [[66, 52], [160, 46], [254, 52], [66, 118], [160, 122], [254, 118]]; let i = 0, ac = 0, alvo = -1, t0 = 0, vivo = false, dur = 0;
  S.render(`<h3>🧤 ${esc(o.title || 'Defenda!')}</h3><p class="sub ft-ms" aria-live="polite">Olhe o pé de quem chuta. Toque onde a bola vai.</p>
<div class="ft-cx gd"><svg viewBox="0 0 320 230" aria-hidden="true">${campo}${rede}<g class="kk" transform="translate(160 196)"><circle cy="-30" r="9" fill="#d9a579" stroke="#1e1b2e" stroke-width="2"/><rect x="-9" y="-21" width="18" height="24" rx="5" fill="#d0312d" stroke="#1e1b2e" stroke-width="2"/><path class="pe" d="M0 4L0 18" stroke="#1e1b2e" stroke-width="6" stroke-linecap="round"/></g><g class="bo" transform="translate(160 212) scale(.5)"><circle r="17" fill="#fff" stroke="#1e1b2e" stroke-width="3"/><path d="M-6 -4L0 -9L6 -4L4 5H-4Z" fill="#1e1b2e"/></g><text class="lu" font-size="38" text-anchor="middle" opacity="0">🧤</text></svg><div class="zz">${Z.map((z, k) => `<button type="button" data-z="${k}" aria-label="${['Alto esquerdo', 'Alto no meio', 'Alto direito', 'Baixo esquerdo', 'Baixo no meio', 'Baixo direito'][k]}"></button>`).join('')}</div></div><p class="m-x ft-dl">${n > 1 ? 'Três chutes. Defenda dois.' : 'Um chute só. O corpo dele avisa antes.'.replace('dele', fem() ? 'dela' : 'dele')}</p>`);
  const ms = S.q('.ft-ms'), bo = S.q('.bo'), kk = S.q('.kk'), pe = S.q('.pe'), lu = S.q('.lu'); if (!bo) { S.end(1); return; }
  S.onQuit = () => 0;
  const prox = () => {
    if (i >= n) { const ok = n === 1 ? ac >= 1 : ac >= 2; S.report(Math.round(ac / n * 100)); S.finish(ok ? (ac === n && n > 1 ? 2 : 1) : 0, { icon: ok ? '🧤' : '🥅', title: ok ? 'Defendeu!' : 'Gol deles', text: ok ? 'A luva está quente. A trave te deu dois tapinhas.' : 'A bola escolheu o canto em que você não estava.', sound: ok ? 'good' : 'bad' }); return; }
    alvo = R(0, 5); vivo = false; ms.textContent = n > 1 ? `Chute ${i + 1} de ${n}` : 'Atenção...'; lu.setAttribute('opacity', '0'); bo.setAttribute('transform', 'translate(160 212) scale(.5)');
    const dx = [-1, 0, 1][alvo % 3], alto = alvo < 3; kk.setAttribute('transform', 'translate(130 196)'); pe.setAttribute('d', 'M0 4L0 18');
    S.after((i ? 700 : 1500) + R(0, 500), () => { kk.setAttribute('transform', `translate(148 196) rotate(${-dx * 13} 0 0)`); pe.setAttribute('d', `M0 4L${10 + dx * 7} ${alto ? 10 : 18}`); S.after(300, () => { vivo = true; t0 = S.clock(); dur = 560 + sk * 3.4; ms.textContent = 'Agora!'; const z = Z[alvo]; S.loop(() => { const u = clamp((S.clock() - t0) / dur, 0, 1); bo.setAttribute('transform', `translate(${(160 + (z[0] - 160) * u).toFixed(1)} ${(212 + (z[1] - 212) * u).toFixed(1)}) scale(${(0.5 + u * 0.75).toFixed(2)}) rotate(${(u * 300).toFixed(0)})`); if (u >= 1 && vivo) { vivo = false; S.stopLoop(); fimC(false, -1); } }); }); });
  };
  const fimC = (ok, z) => { i++; if (ok) ac++; if (z >= 0) { lu.setAttribute('x', Z[z][0]); lu.setAttribute('y', Z[z][1] + 13); lu.setAttribute('opacity', '1'); } ms.textContent = ok ? 'Pegou!' : z >= 0 ? 'Do outro lado...' : 'Passou.'; try { B.sfx(ok ? 'good' : 'bad'); } catch (e) { } S.after(850, prox); };
  S.qa('[data-z]').forEach(b => S.tap(b, () => { if (!vivo) return; vivo = false; const z = +b.dataset.z; if (z === alvo) { S.stopLoop(); const q = Z[z]; bo.setAttribute('transform', `translate(${q[0]} ${q[1]}) scale(1.1)`); } fimC(z === alvo, z); }));
  prox();
}) : Promise.resolve(1);

// =====================================================================
// ESTILO
// =====================================================================
B.css(`
.ft-top{display:flex;gap:12px;align-items:center;background:var(--card);border:2px solid var(--line);border-radius:18px;padding:10px;margin-bottom:10px}
.ft-tf{flex:0 0 112px}.ft-fig{display:block;width:100%;height:auto;filter:drop-shadow(0 3px 0 rgba(30,27,46,.18))}
.ft-ti{flex:1;min-width:0}.ft-ti h4{font:700 21px/1.1 var(--f-t);margin:0 0 2px;overflow-wrap:anywhere}.ft-ti p{margin:0 0 2px;font-size:13.5px;font-weight:700;color:var(--tx2);line-height:1.3}
.ft-me{display:grid;grid-template-columns:auto 1fr;gap:1px 8px;align-items:center;margin-top:6px;font-size:12.5px;font-weight:800}
.ft-me span{white-space:nowrap}.ft-me em{font-style:normal;font-weight:700;color:var(--tx2);text-align:right;font-size:12px}
.ft-me i{grid-column:1/-1;height:7px;border-radius:9px;background:var(--bg2);overflow:hidden;order:3}.ft-me i b{display:block;height:100%;border-radius:9px}
.ft-ti .ft-v{margin-top:7px;font-size:12.5px;color:var(--tx)}
.ft-se{list-style:none;margin:0 0 8px;padding:4px 10px;background:var(--card);border:2px solid var(--line);border-radius:16px}
.ft-se li{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1.5px solid var(--line)}.ft-se li:last-child{border:0}
.ft-se .ic{font-size:20px;width:26px;text-align:center;flex:none}.ft-se .tx{flex:1;min-width:0}.ft-se b{display:block;font:600 15px/1.2 var(--f-t)}.ft-se small{display:block;color:var(--tx2);font-weight:700;font-size:12.5px;line-height:1.3}
.ft-se .rs{font-size:12px;font-weight:800;color:var(--tx2);flex:none}.ft-se li:not(.f):not(.v){opacity:.62}
.ft-se li.V .rs{color:var(--good)}.ft-se li.D .rs{color:var(--bad)}.ft-se li.v .rs{background:var(--sun);color:#1e1b2e;border-radius:99px;padding:3px 9px}
.ft-hd{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:13px;font-weight:800;color:var(--tx2);background:var(--bg2);border-radius:12px;padding:7px 11px;margin-bottom:6px;text-align:left}
.ft-vs{font:600 16px var(--f-t);margin:0 0 6px}.ft-k{font-size:13px;font-weight:800;color:var(--tx2);margin:0 0 6px}
.ft-r{margin:0 0 8px}.ft-m{font-size:14px;color:var(--tx2);margin:6px 0 0;line-height:1.4}
.ft-pl{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:10px;border-radius:14px;padding:9px 10px;margin:8px 0 4px;background:var(--bg2);font:600 14px/1.2 var(--f-t)}
.ft-pl b{font-size:22px;white-space:nowrap}.ft-pl span:first-child{text-align:right}.ft-pl span:last-child{text-align:left}.ft-pl.V{box-shadow:inset 0 0 0 2.5px var(--good)}.ft-pl.D{box-shadow:inset 0 0 0 2.5px var(--bad)}
.ft-ch{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:8px 0 0}.ft-ch span{font-size:12.5px;font-weight:800;border-radius:99px;padding:4px 10px;background:var(--bg2)}.ft-ch .up{color:var(--good)}.ft-ch .dn{color:var(--bad)}
.ft-gr{font:600 17px/1.35 var(--f-t);text-align:center;background:var(--bg2);border-radius:14px;padding:12px;margin:8px 0;color:var(--tx)}
.ft-rs{display:flex;gap:12px;align-items:center;background:var(--card);border:2px solid var(--line);border-radius:16px;padding:10px 12px;margin:6px 0;text-align:left}
.ft-rs .nt{font:700 26px/1 var(--f-t);background:var(--sun);color:#1e1b2e;border-radius:12px;padding:10px 9px;min-width:54px;text-align:center}.ft-rs b{display:block;font:600 15px var(--f-t)}.ft-rs small{display:block;font-size:13px;font-weight:700;color:var(--tx2);line-height:1.35}
.ft-tb{width:100%;border-collapse:collapse;text-align:left;font-size:14px;margin:6px 0}.ft-tb td{padding:7px 4px;border-bottom:1.5px solid var(--line);vertical-align:top}.ft-tb td:first-child{color:var(--tx2);font-weight:800;width:78px}.ft-tb small{color:var(--tx2)}
.ft-al{display:grid;grid-template-columns:1fr 1fr;gap:12px}.ft-s{display:block;padding:0;background:none;border:0;min-width:0}
.ft-s.no{aspect-ratio:200/280;border:2.5px dashed var(--line);border-radius:16px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:10px;text-align:center;color:var(--tx2)}
.ft-s.no span{font:700 40px/1 var(--f-t);opacity:.45}.ft-s.no b{font:600 15px var(--f-t)}.ft-s.no small{font-size:12.5px;font-weight:700;line-height:1.3}
.ft-one{max-width:240px;margin:4px auto}.ft-one.sm{max-width:150px}
.ft-cp{list-style:none;margin:8px 0;padding:0;text-align:left}.ft-cp li{display:flex;flex-direction:column;padding:7px 11px;border-left:5px solid var(--good);background:var(--bg2);border-radius:8px;margin-bottom:6px;font-weight:700;font-size:14px}.ft-cp li.D{border-color:var(--bad)}.ft-cp small{color:var(--tx2);font-size:12px}
.ft-cw{display:flex;gap:10px;align-items:center}.ft-cw .ft-one{flex:0 0 132px;margin:0}.ft-cw .ft-cp{flex:1;min-width:0}.ft-cw .ft-one+.ft-cp li{padding:5px 9px;font-size:13px}
.ft-rd{background:#241d33;color:#f6ecd9;border-radius:18px;padding:14px 14px 16px;text-align:left;font-size:15px;line-height:1.45}
.ft-rd p{margin:0 0 8px;opacity:0;animation:ft-in .5s ease-out forwards}.ft-rd .ka{color:#c9b9e6;font-size:13px;font-weight:700}.ft-rd .kj{font-weight:800}
.ft-rd .kg{font:700 25px/1.1 var(--f-t);color:#ffc83d;letter-spacing:.5px;overflow-wrap:anywhere}.ft-rd .kn{font:700 21px/1.1 var(--f-t);color:#ff8a7a;overflow-wrap:anywhere}.ft-rd .kc{font-style:italic;color:#c9b9e6;margin:10px 0 0}
.ft-rt{display:flex;align-items:center;gap:8px;font:700 12px var(--f-t);letter-spacing:.8px;color:#ffc83d;border-bottom:1.5px dashed #55486e;padding-bottom:9px;margin-bottom:10px}.ft-rt i{width:9px;height:9px;border-radius:50%;background:#ff5a4e;animation:ft-pi 1.2s infinite}.ft-rt span{margin-left:auto;color:#c9b9e6}
@keyframes ft-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}@keyframes ft-pi{50%{opacity:.25}}
.ft-vz{width:100%;border-collapse:collapse;font-size:14px;text-align:left;margin:6px 0}.ft-vz caption{font:600 16px var(--f-t);padding-bottom:6px}.ft-vz th{font-size:12.5px;color:var(--tx2);padding:5px 6px}.ft-vz td{padding:8px 6px;border-top:1.5px solid var(--line);vertical-align:top;font-weight:700}.ft-vz td:first-child{color:var(--tx2);font-size:12.5px}.ft-vz td:last-child{background:var(--bg2);color:var(--tx)}
.ft-bx{background:var(--card);border:2px solid var(--line);border-radius:16px;padding:6px 12px 12px;margin-bottom:8px}
.ft-dt{display:flex;gap:12px;align-items:center;text-align:left;color:#fff;background:rgba(255,255,255,.08);border-radius:18px;padding:12px;margin:10px 0}.ft-dt .ft-one{flex:0 0 104px;margin:0}.ft-dt p{margin:6px 0 0;font-size:14px;line-height:1.4}.ft-dt .ft-gr{font-size:14px;padding:8px;color:#fff;background:rgba(255,255,255,.1)}
.ft-cx{position:relative;border:3px solid var(--ink);border-radius:18px;overflow:hidden;touch-action:manipulation;user-select:none;-webkit-user-select:none;cursor:pointer}.ft-cx svg{display:block;width:100%}
.ft-cx .zz{position:absolute;left:6.25%;right:6.25%;top:9.5%;height:55.7%;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:1fr 1fr;gap:4px}.ft-cx .zz button{background:rgba(255,255,255,.14);border:2px dashed rgba(30,27,46,.25);border-radius:12px;touch-action:manipulation}.ft-cx .zz button:active{background:rgba(255,200,61,.6)}
.ft-ms{min-height:22px;font-weight:800}
@media (prefers-reduced-motion:reduce){.ft-rd p{animation:none;opacity:1}.ft-rt i{animation:none}}
`);
})();
