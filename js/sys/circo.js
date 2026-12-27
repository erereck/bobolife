/* BoboLife — O circo (3 de 3): a chegada, a trupe, o seu número, a estrada, a volta para casa e a última noite. Prefixo cx_.
   CARREGAR DEPOIS de circo_txt.js, circo_jogo.js, emprego.js, special.js, menus.js, descoberta.js e frescor.js; antes de ese.js.

   Onde se entra: um popup por vida, no máximo (cx_chega, entre 8 e 25 anos, em idade secreta e não em toda vida), ou Carreira > O circo, dos 18 em diante.
   A cidade da pessoa não muda: o circo tem entressafra, e a casa continua onde estava. Emprego: G.job com nome próprio ({ custom, base, cx: 1 }).

   Estado G.cx = { k: idade em que ele chega (0 = não vem sozinho) }; depois da chegada, também:
     v ano em que veio · nm nome do circo · ci cidade onde veio · ca cachorro · yc ano do coelho · t gente [{ r papel, q quem é a sexta, n, g, b nasceu, h história, c capítulo, hs [[ano, cidade]], l laço, st, s segredo }]
     rl { TRDM: [cas|bri, ano], MGPA } · an quem passou pelo cartaz · on na estrada · y desde · yt temporadas · num · pn nome de palco · sk { número: 0 a 100 } · no tamanho do nome · lo lona
     sh a apresentação do ano { c cidade, p plateia, d resultado } · as assunto do ano · nv o que houve na trupe · cs [[ano, cidade, plateia, nota, número]] · dn dono · df 1 se já foi dono · sa { y, h } saída · mus já ouviu a música */
'use strict';
(function () {
const B = window.B;
const CX = B.sys.circo; if (!CX || !CX.X || !CX.J || !B.ev) return;
const X = CX.X, J = CX.J, UI = () => B.ui;
const esc = s => B.esc(s), P = v => B.price(v), lim = (v, a, b) => Math.max(a, Math.min(b, v)), cap = s => B.cap(s);
const id = G => G.me.age, C = () => B.sys.career, SP = () => B.sys.special;
const qt = (n, a, b) => `${n} ${n === 1 ? a : b}`;
const fp = (k, l) => (B.freshPick ? B.freshPick(k, l) : B.pick(l));

// GENTE E TEXTO
const ficha = p => X.G[p.q || p.r];
const gente = (G, r) => ((G.cx && G.cx.t) || []).find(p => p.r === r) || null;
const pes = (G, r) => { const p = gente(G, r); return p && p.st !== 'fora' && p.st !== 'morto' ? p : null; };
const nome = p => { const d = ficha(p), t = d.t ? d.t[p.g === 'f' ? 1 : 0] : ''; return t + p.n; };
const papel = p => ficha(p).r[p.g === 'f' ? 1 : 0];
const circo = G => X.CIRCO[G.cx.nm][0];
const onde = G => (G.cx.on && G.cx.sh && G.cx.sh.c) || G.cx.ci || G.city;
const mestre = G => { const c = G.cx, d = X.NUM[c.num]; return d ? pes(G, d.mestre) || pes(G, 'PA') || pes(G, 'DO') : null; };
// null quando a frase cita quem não está na trupe
const tx = (G, s, o = {}) => {
  let ok = true; const c = G.cx, v = o.v || {};
  const r = String(s).replace(/\{([^{}]*)\}/g, (m, k) => {
    if (v[k] != null) return v[k];
    if (k === 'c') return B.emCid(o.c || onde(G)); if (k === 'd') return B.deCid(o.c || onde(G)); if (k === 'circo') return circo(G); if (k === 'CA') return X.CAO[c.ca]; if (k === 'yc') return c.yc;
    if (k === 'E') return o.E ? nome(o.E) : (ok = false, ''); if (k === 'ME') { const p = mestre(G); return p && p !== o.E ? nome(p) : (ok = false, ''); }
    const q = k.match(/^(?:([A-Z]{2}):)?([^|]*)\|([^|]*)$/); if (q) { const p = q[1] ? pes(G, q[1]) : o.E; if (!p) { ok = false; return ''; } return p.g === 'f' ? q[3] : q[2]; }
    if (/^[A-Z]{2}$/.test(k)) { const p = pes(G, k); if (!p) { ok = false; return ''; } return nome(p); }
    ok = false; return '';
  }).replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g, (m, a, b) => B.g(a, b));
  return ok ? cap(r) : null;
};
const txs = (G, l, o) => l.map(s => tx(G, s, o)).filter(Boolean);
const diz = (G, k, l, o) => { const v = txs(G, l, o); return v.length ? fp('cx_' + k, v) : ''; };

const nasce = (G, r, o = {}) => {
  const c = G.cx, q = r === 'SX' ? o.q || (B.fresco ? l => B.fresco('cx_sx', l) : B.pick)(X.SEXTA.filter(x => !(c.t || []).some(p => p.q === x) && !(c.an || []).some(a => a[1] === x))) || 'CZ' : '', d = X.G[q || r], g = d.g || (B.chance(0.5) ? 'f' : 'm');
  const us = new Set((c.t || []).map(p => p.n).concat((c.an || []).map(a => a[0]), [G.me.first], G.npcs.filter(p => p && p.alive).map(p => p.first))), L = (d.nm.x || d.nm[g] || []).filter(n => !us.has(n));
  const p = { r, n: L.length ? B.pick(L) : B.freshName(g, G.country), g, b: G.year - B.rand(o.i ? o.i[0] : d.id[0], o.i ? o.i[1] : d.id[1]), h: d.B ? o.h || (B.fresco ? B.fresco('cx_h' + r + (q || ''), ['A', 'B']) : B.chance(0.5) ? 'A' : 'B') : 'A', c: 0, l: B.rand(30, 45), av: B.avGen() }; if (q) p.q = q; return p;
};
const elenco = G => { const c = G.cx, tr = nasce(G, 'TR'); c.t = []; for (const r of ['DO', 'PA']) c.t.push(nasce(G, r)); c.t.push(tr); c.t.push(nasce(G, 'MG')); c.t.push(nasce(G, 'DM', tr.h === 'B' ? { h: 'A' } : {})); c.t.push(nasce(G, 'SX')); };

// QUANDO ELE VEM
const modo = G => !!(G.ql && G.ql.m === 'circo'); // quem nasceu no picadeiro já tem o circo da família
const sorteio = G => { if (modo(G)) return 0; const h = B.frescor && B.frescor.ha ? B.frescor.ha('e:cx_chega') : 99; return B.chance(h <= 1 ? 0.3 : h < 99 ? 0.55 : 0.8) ? B.rand(8, 25) : 0; };
const luto = G => G.npcs.some(p => p && !p.alive && ['mae', 'pai', 'irmao', 'conjuge', 'filho', 'avo'].includes(p.rel) && p.deathYear != null && G.year - p.deathYear <= 1);
const livre = G => !G.prison && !B.away() && !G.royal && !modo(G);
const chega = G => { // a trupe passa a existir
  const c = G.cx = G.cx || { k: 0 }; if (c.v) return c;
  Object.assign(c, { v: G.year, nm: B.fresco ? B.fresco('cx_nm', X.CIRCO.map((x, i) => i)) : B.rand(0, X.CIRCO.length - 1), ci: G.city, ca: B.fresco ? B.fresco('cx_ca', X.CAO.map((x, i) => i)) : B.rand(0, X.CAO.length - 1), yc: G.year - B.rand(6, 14), rl: {}, an: [], cs: [], sk: {}, no: 0, lo: 64, yt: 0, on: 0, num: '', pn: '' }); elenco(G); return c;
};
// motivo para não poder ir agora (texto), ou vazio
const barra = G => {
  const a = id(G); if (a < 16) return 'Dos 18 em diante. Aos 16, com assinatura em casa'; if (a > 66) return 'O trailer 4 tem três degraus altos, e a estrada pede outro joelho';
  if (!livre(G)) return 'Agora não dá'; const k = G.career || {}; if (k.fb && k.fb.stage === 'pro') return 'Antes, pendure as chuteiras'; if (k.pol && k.pol.office) return 'Antes, termine o mandato';
  if (G.me.hea < 15) return 'Antes, cuide da saúde'; return (SP() && SP().agendaFull && SP().agendaFull(G, 'cx')) || '';
};

// EMPREGO
const oque = G => { const c = G.cx, n = X.NUM[c.num]; return c.dn ? B.g('Dono', 'Dona') : n ? B.g(n.n, n.nf || n.n) : 'Artista'; };
const salario = G => { const c = G.cx; return Math.round(c.dn ? 30000 + c.lo * 420 + c.no * 320 : 21000 + c.no * 430 + Math.min(30, c.yt) * 260); };
const emprega = G => {
  const c = G.cx; if (!c.on || id(G) < 18) return; const t = `${oque(G)} do ${circo(G)}`;
  if (!G.job || !G.job.cx) { if (G.job) C().quit(true); G.job = { custom: t, base: 0, lvl: 0, perf: 60, yrs: 0, yrsLvl: 0, raise: 0, cx: 1 }; c.jb = 1; }
  G.job.custom = t; G.job.base = salario(G); G.job.perf = lim(G.job.perf, 48, 100);
  if (c.num === 'pa') { G.jobsHad = G.jobsHad || []; if (!G.jobsHad.includes('palhaco_circo')) G.jobsHad.push('palhaco_circo'); }
};
if (B.sys.career && C().items) { const i0 = C().items; C().items = function () { return B.G && B.G.job && B.G.job.cx ? [] : i0.apply(this, arguments); }; } // no circo não há RH: tudo o que há para fazer está na tela dele
if (SP() && SP().FULL) SP().FULL.push({ k: 'cx', n: 'o circo', on: G => !!(G.cx && G.cx.on) });

// IR E VOLTAR
const palco = (G, n) => { const v = { n: G.me.first, O: B.g('O', 'A'), o: B.g('o', 'a'), a: B.g('', 'a'), e: B.g('e', 'a') }; return X.PALCO[n].map(s => s.replace(/\{(\w)\}/g, (m, k) => (v[k] != null ? v[k] : m))); };
const temporada = G => {
  const c = G.cx, L = ((B.COUNTRIES[G.country] || {}).cities || [G.city]), ja = c.cs.slice(-Math.max(1, L.length - 2)).map(x => x[1]); let l = L.filter(x => !ja.includes(x)); if (!l.length) l = L;
  const up = c.cs.slice(-16).map(x => x[2]); const pl = X.PLA.map((_, i) => i).filter(i => !up.includes(i) && i < X.PLA.length - 1), cid = B.pick(l); const jv = B.frescor && B.frescor.ha && !pl.some(i => B.frescor.ha('f:cx_pl#' + i) > 2) ? 1 : 0; c.sh = { c: cid, v: jv, p: cid === G.city ? X.PLA.length - 1 : B.fresco ? B.fresco('cx_pl', pl) : B.pick(pl) };
};
const entra = (G, cena) => { // sobe no caminhão; devolve o cartão em que se escolhe o número
  const c = G.cx, volta = !!c.num, tinha = G.job && !G.job.cx; if (tinha) C().quit(true); if (id(G) >= 18 && SP() && SP().endFor) SP().endFor(G, ['edu']);
  c.on = 1; c.y = G.year; c.sa0 = c.sa ? 1 : 0; delete c.sa; c.lo = Math.max(c.lo, 50); c.as = null; c.nv = []; temporada(G); B.stat('hap', 10);
  if (volta) { emprega(G); B.memory('Voltou para a estrada com o circo', '🎪'); return { icon: '🎪', title: circo(G), text: cena, choices: [{ t: 'Entrar', fx: () => null }] }; }
  B.memory('Foi embora com o circo', '🎪');
  return pergunta(G, cena);
};
const pergunta = (G, cena) => {
  return { icon: '🎪', title: 'O que você sabe fazer?', text: `${cena ? cena + '\n\n' : ''}${tx(G, X.QUE) || 'Perguntaram o que você sabe fazer. Você disse a verdade. "Então escolhe."'}`, choices: Object.keys(X.NUM).map(k => { const d = X.NUM[k]; return { t: `${d.ic} ${B.g(d.n, d.nf || d.n)}`, sub: `${d.s}. ${cap(d.d)}`, fx: () => numero(G, k) }; }) };
};
const numero = (G, k) => {
  const c = G.cx; c.num = k; c.sk[k] = Math.max(c.sk[k] || 0, 8); c.pn = B.pick(palco(G, k)); c.no = Math.max(c.no, 3); emprega(G); const p = mestre(G), d = p && ficha(p).be ? tx(G, ficha(p).be, { E: p }) : '';
  return { t: `${p ? `Quem vai te ensinar é ${nome(p)}. ${d}\n\n` : ''}No cartaz, você é "${c.pn}". Está na última linha.`, title: 'Trailer número 4', icon: X.NUM[k].ic, c: 'good big', nolog: true };
};
const LARGA = { casa: 1, vendeu: 1, ultima: 1, fora: 1, preso: 1 };
const larga = (G, h) => { const c = G.cx; c.on = 0; c.dn = 0; c.sa = { y: G.year, h: LARGA[h] ? h : 'fora' }; c.as = null; c.jb = 0; if (G.job && G.job.cx) C().quit(true); };
// outra coisa tirou você da estrada (prisão, outro emprego, coroa, aposentadoria)
const confere = G => {
  const c = G.cx; if (!c || !c.on) return false; const oj = G.rb && G.rb.oj; if (oj && oj.j && oj.j.cx && !G.job && !G.prison) { if (!G.rb.s) { G.job = oj.j; G.rb.oj = null; } return true; } /* saiu para um reality: o trailer espera */ const h = G.prison ? 'preso' : B.away() || G.royal || (c.jb && !(G.job && G.job.cx)) ? 'fora' : ''; if (!h) return true;
  if (h === 'fora' && id(G) >= 75 && c.yt > 1) { const t = ultima(G); larga(G, 'ultima'); B.log(t.log, 'big'); return false; }
  larga(G, h); B.log(h === 'fora' ? B.freshPick('cx_fora', [X.SAIU.fora, 'A trupe foi embora de madrugada, para não ter despedida. Teve: buzinaram na sua rua até a esquina.', 'O circo seguiu sem você. No terreno ficou um círculo de grama amassada e uma peruca verde.', 'A trupe partiu. O seu número foi dividido entre três pessoas, e dizem que nenhuma acerta o final.']) : X.SAIU[h], ''); return false;
};
// quem abre a porta
const porta = G => {
  const v = B.partner(), f = B.npcs('filho').find(p => p.alive && p.age >= 4 && p.age <= 17), m = B.npcs('mae').find(p => !p.away), p = B.npcs('pai').find(q => !q.away), k = f ? ['filho', f] : v ? ['par', v] : m && (id(G) < 45 || B.chance(0.6)) ? ['mae', m] : p ? ['pai', p] : ['so', null];
  if (k[1]) B.bond(k[1], 12); return tx(G, fp('cx_casa' + k[0], X.CASA[k[0]]), { v: { p: k[1] ? B.first(k[1]) : '' } });
};
const herdeiro = G => pes(G, 'AP') || pes(G, 'TR') || pes(G, 'DM') || pes(G, 'SX') || pes(G, 'PA');

// O NÚMERO DO ANO
const corpo = (G, k) => { const a = id(G), s = G.me.hea < 35 ? 0.85 : 1; return s * (k === 'tr' ? lim(1 - (a - 35) * 0.024, 0.3, 1) : k === 'ma' ? lim(1 - (a - 54) * 0.018, 0.45, 1) : 1); };
const mostra = (G, toque) => {
  if (!G.cx.num) { numero(G, B.pick(Object.keys(X.NUM))); const q = X.NUM[G.cx.num]; B.log(tx(G, `Você ainda não tinha dito o que sabe fazer. {DO} respondeu por você: ${B.g(q.n, q.nf || q.n).toLowerCase()}.`) || `Você ainda não tinha dito o que sabe fazer. Responderam por você: ${B.g(q.n, q.nf || q.n).toLowerCase()}.`); }
  const c = G.cx, sh = c.sh, k = c.num, pl = X.PLA[sh.p], bd = corpo(G, k), sk = c.sk[k] || 8;
  const v = lim((toque == null ? sk * bd * 0.8 + B.rand(-6, 24) : toque * 0.72 + sk * bd * 0.36) + (pl[1] === k ? 6 : 0), 3, 100), n = v < 40 ? 0 : v < 76 ? 1 : 2;
  const fez = n === 0 && k === 'tr' && bd < 0.72 && B.chance(0.6) ? fp('cx_corpo', X.CORPO) : k === 'tr' && G.me.g === 'f' && B.sys.gravidez && B.sys.gravidez.preg && B.sys.gravidez.preg(G) ? 'Você fez o número a meio metro do chão, de barriga, com três redes embaixo e o circo inteiro em volta das redes.' : fp('cx_f' + k + n, X.FEZ[k][n]), rea = tx(G, pl[2][n]) || pl[2][1];
  c.sk[k] = Math.min(100, Math.round((sk + (100 - sk) * (0.055 + (toque == null ? 0 : 0.05 * toque / 100)) + 0.6) * 10) / 10);
  const antes = c.no; c.no = Math.round(lim(c.no + [0.9, 2.3, 3.6][n], 0, 100) * 10) / 10; c.lo = lim(c.lo + [-2, 3, 7][n], 0, 100); sh.d = n + 1; c.cs.push([G.year, sh.c, sh.p, n, k]); if (c.cs.length > 45) c.cs.splice(1, 1);
  B.stat('hap', [1, 4, 8][n]); if (n === 2 && c.no > 60) G.fame = Math.min(100, Math.max(G.fame || 0, Math.min(38, (G.fame || 0) + 1)));
  return { n, fez, rea, pla: pl[0], sobe: X.LEG.filter(l => l[0] <= c.no).length > X.LEG.filter(l => l[0] <= antes).length };
};
const linhaShow = (G, r, cid, viu) => `${cap(B.emCid(cid))}, ${r.pla[0].toLowerCase() + r.pla.slice(1)}. ${viu ? '' : r.fez + ' '}${viu > 1 ? '' : r.rea}`.trim(); // viu 1: o número acabou de sair na janela, o diário guarda a plateia · 2: plateia de vida recente, só o nome dela
const apresenta = async G => {
  const c = G.cx; if (!confere(G) || c.sh.d) return null; let toque = null;
  if (!(B.m3 && B.m3.off && B.m3.off())) toque = await J.joga(c.num, { sk: c.sk[c.num] || 0, mestre: mestre(G) ? nome(mestre(G)) : '' });
  if (B.G !== G || G.dead || c.sh.d) return null; c.at = 1;
  const r = mostra(G, toque); emprega(G); B.log(linhaShow(G, r, c.sh.c, c.sh.v ? 2 : 1), r.n === 2 ? 'good' : '');
  if (r.n === 2) J.musica(0.13, 9);
  return { icon: ['🫣', '👏', '🌟'][r.n], title: ['Foi', 'Foi bem', 'Foi lindo'][r.n], nolog: true, keep: true, confetti: r.n === 2, c: r.n ? 'good' : '', html: `<div class="cx-res"><p>${esc(r.fez)}</p><p>${esc(r.rea)}</p>${r.sobe ? `<p><b>${esc(X.LEG.filter(l => l[0] <= c.no).pop()[1])}</b></p>` : ''}</div>` };
};

// A TRUPE ANDA
const PAR = { TR: 'TRDM', DM: 'TRDM', MG: 'MGPA', PA: 'MGPA' };
const capitulo = (G, menos) => {
  const c = G.cx, L = [];
  for (const p of c.t) { if (p === menos || p.st === 'morto' || p.st === 'parou') continue; const cs = ficha(p)[p.h] || [], q = cs[p.c]; if (!q) continue; const [s, e] = Array.isArray(q) ? q : [q, {}]; if (p.st === 'fora' ? !e.volta : e.volta) continue; const rk = c.rl[PAR[p.r]], de = rk && rk[0]; if (e.sai && de) continue; if ((e.paz && de !== 'bri') || (e.bri && PAR[p.r] === 'TRDM' && de !== 'cas') || (p.r === 'TR' && p.h === 'B' && !p.c && c.t.some(q => q.r === 'DM' && q.h === 'B' && q.c < 3))) { if (p.c) p.c = cs.length; continue; } const t = tx(G, s, { E: p }); if (t) { L.push([p, t, e]); if (p.st === 'fora') L.push([p, t, e], [p, t, e]); } }
  if (!L.length) return null; const cap1 = z => 'cxk' + (z.q || z.r) + z.h + z.c, H = B.frescor && B.frescor.ha, [p, t, e] = H ? B.pickW(L.map(z => ({ z, w: [0.1, 0.12, 0.3, 0.6][H(cap1(z[0]))] || 1 }))).z : B.pick(L); if (H) B.frescor.anota(cap1(p)); p.c++; (p.hs = p.hs || []).push([G.year, onde(G)]); const k = PAR[p.r];
  if (e.cas) c.rl[k] = ['cas', G.year]; if (e.bri) c.rl[k] = ['bri', G.year]; if (e.paz) { if (k === 'TRDM') c.rl[k] = ['cas', G.year]; else delete c.rl[k]; } if (e.sai) p.st = 'fora'; if (e.volta) p.st = '';
  return { t, p, f: +!!(e.cas || e.bri || e.paz || e.sai || e.volta) };
};
const tempo = G => { // idade, despedidas e gente nova
  const c = G.cx, N = [];
  for (const p of c.t.slice()) {
    const a = G.year - p.b, k = PAR[p.r];
    if (p.st === 'morto' || p.st === 'parou') { if (p.r === 'DO' && (c.dn || (p.st === 'parou'))) { /* a dona antiga fica por perto */ } else if (G.year > p.sy && p.r !== 'AP') { c.an.push([nome(p), p.q || p.r, p.st === 'morto' ? 1 : 0]); if (c.an.length > 9) c.an.shift(); if (k) delete c.rl[k]; const nv = nasce(G, p.r, { h: p.h === 'A' && ficha(p).B ? 'B' : 'A', i: p.r === 'DO' ? [41, 47] : p.r === 'PA' || p.r === 'MG' ? [30, 42] : p.r === 'SX' ? [28, 44] : null }); if (nv.r === 'DM' && gente(G, 'TR').h === 'B') nv.h = 'A'; c.t[c.t.indexOf(p)] = nv; N.push({ t: tx(G, p.r === 'DO' ? X.NOVAD : fp('cx_novo', X.NOVO), { E: nv }), f: 1 }); continue; } }
    if (p.st !== 'morto' && a >= 78 && B.chance((a - 76) * 0.028) && !(p.r === 'DO' && c.on && !c.dn && a < 88)) { p.st = 'morto'; p.sy = G.year; if (k) delete c.rl[k]; if (c.on) B.stat('hap', -5); N.push({ t: tx(G, fp('cx_morre', X.MORRE), { E: p }), f: 2 }); continue; }
    if (!p.st && p.r !== 'DO' && p.r !== 'AP' && a >= ({ TR: 47, HB: 56 }[p.q || p.r] || 71) && B.chance(0.3)) { p.st = 'parou'; p.sy = G.year; N.push({ t: tx(G, fp('cx_para', X.PARA), { E: p }), f: 1 }); }
  }
  if (c.on && !gente(G, 'AP') && c.yt >= 7 && (c.cri ? G.year - c.cri >= 6 : c.yt >= 11) && B.chance(0.45)) { const p = nasce(G, 'AP'); p.l = 55; p.y = G.year; if (c.cri) p.cv = 1; c.t.push(p); N.push({ t: tx(G, X.APCHEGA[c.cri ? 0 : 1], { E: p }), f: 2 }); }
  if (G.year - (c.cg || c.v) >= 13 && B.chance(0.4)) { c.cg = G.year; c.cn = (c.cn || 0) + 1; N.push({ t: tx(G, X.CAOFI[c.cn > 1 ? 1 : 0]), f: 0 }); }
  return N.filter(x => x.t);
};

// o assunto do ano: uma situação da estrada, ou uma carta de casa
const SITU = {}; X.EST.concat(X.DONO, [X.SEM, X.CERCA]).forEach(e => { SITU[e[0]] = e; });
const opcoes = (G, e, o) => e.map((x, i) => [i, tx(G, x[0], o), tx(G, x[1], o)]).filter(x => x[1] && x[2]);
const remet = (G, rels) => { const l = B.npcs(rels.split(' ')).filter(p => p.alive && !p.away && (p.bond == null || p.bond >= 25) && (p.age || 0) >= 5 && !(p.rel === 'filho' && p.age > 14) && !(p.rel === 'neto' && p.age > 14)); return l.length ? B.pick(l) : null; };
const assunto = G => {
  const c = G.cx; c.as = null; const ue = c.ue = c.ue || [], uc = c.uc = c.uc || [];
  if (c.lo <= 9) { c.as = { k: 'e', i: 'sem' }; return; }
  if (c.yt >= 4 && !c.cr0 && B.chance(0.35)) { c.cr0 = 1; c.as = { k: 'e', i: 'cerca' }; return; }
  if (B.chance(0.62)) { const l = X.EST.concat(c.dn ? X.DONO : []).filter(e => !ue.includes(e[0]) && tx(G, e[3]) && opcoes(G, e[4]).length > 1); const d = c.dn ? l.filter(e => X.DONO.includes(e)) : [], q = d.length && B.chance(0.6) ? d : l; if (q.length) { const e = B.pick(q); ue.push(e[0]); if (ue.length > 20) ue.shift(); c.as = { k: 'e', i: e[0] }; return; } }
  if (B.chance(0.8)) { const l = []; X.CARTA.forEach((e, i) => { if (uc.includes(i)) return; const p = e[0] ? remet(G, e[0]) : null; if (e[0] && !p) return; l.push([i, p]); if (e[0]) l.push([i, p]); }); if (l.length) { const [i, p] = B.pick(l); uc.push(i); if (uc.length > 9) uc.shift(); c.as = { k: 'c', i, p: p ? p.id : 0 }; } }
};
const efeito = (G, e = {}) => {
  const c = G.cx; if (e.l) c.lo = lim(c.lo + e.l, 0, 100); if (e.h) B.stat('hap', e.h); if (e.s) B.stat('hea', e.s); if (e.k) B.stat('karma', e.k); if (e.p) c.no = lim(c.no + e.p, 0, 100);
  if (e.m > 0) B.earn(P(e.m)); if (e.m < 0) B.money(P(e.m)); if (e.f) G.fame = Math.min(100, (G.fame || 0) + e.f); if (e.t) c.t.forEach(p => { p.l = lim(p.l + e.t * 4, 0, 100); }); if (e.b) for (const r in e.b) { const p = pes(G, r); if (p) p.l = lim(p.l + e.b[r] * 7, 0, 100); } if (e.cv) c.cri = G.year;
};
// { ic, ti, x, o: [[i, botão, resultado]] } do assunto guardado
const cena = (G, as) => {
  if (!as) return null; if (as.k === 'e') { const e = SITU[as.i]; if (!e) return null; const x = tx(G, e[3]); if (!x) return null; const o = opcoes(G, e[4]).filter(q => { const f = e[4][q[0]][2] || {}; return !(f.m < 0) || G.money >= P(-f.m); }); return o.length ? { ic: e[1], ti: e[2], x, o } : null; }
  const e = X.CARTA[as.i], p = as.p ? G.npcs.find(q => q.id === as.p && q.alive) : null; if (!e || (as.p && !p)) return null; const v = p ? { v: { P: B.sys.descoberta ? B.sys.descoberta.nome(p) : B.first(p), p: B.first(p) } } : {}; const x = tx(G, e[1], v), o = opcoes(G, e[2], v).filter(q => { const f = e[2][q[0]][3] || {}; return !(f.m < 0) || G.money >= P(-f.m); }); return x && o.length ? { ic: '✉️', ti: 'Carta de casa', x, o } : null;
};
const responde = (G, as, i, r) => {
  if (as.k === 'e') efeito(G, SITU[as.i][4][i][2]); else { const e = X.CARTA[as.i][2][i], p = as.p ? G.npcs.find(q => q.id === as.p) : null; if (p && e[2]) B.bond(p, e[2]); efeito(G, e[3] || { h: 2 }); }
  G.cx.as = null; return { t: r, c: 'good' };
};
const cartao = (G, as) => { const s = cena(G, as); return s && { icon: s.ic, title: s.ti, text: s.x, choices: s.o.map(q => ({ t: q[1], fx: () => (G.cx.as === as ? responde(G, as, q[0], q[2]) : null) })) }; };

// O ANO
// crise no país não demite do circo: lá o público paga com o que tem
let guarda = null; // [vida, emprego]: só durante a virada do ano
// cenas de quem bate ponto não combinam com quem mora num trailer
const PONTO = ['ya_largar_tudo', 'a_burnout', 'gr_mentor', 'a_aposentadoria', 'w_aposentar_pergunta', 'a_reencontro_turma', 'w_reencontro_turma', 'rl_reencontro_turma'];
const semPonto = () => { for (const k of PONTO) { const e = B.EVENTS.find(x => x.id === k); if (!e || e.cx0) continue; const c = e.cond; e.cx0 = 1; e.cond = (G, x) => !(G.cx && G.cx.on) && (!c || c(G, x)); } };
semPonto();
B.on('year', G => { guarda = G.cx && G.cx.on && G.job && G.job.cx ? [G, G.job] : null; if (guarda) semPonto(); }, 1);
const crise = G => {
  const j = guarda && guarda[0] === G ? guarda[1] : null; guarda = null; if (!j || G.job || G.prison || G.dead) return;
  const b = G.log[G.log.length - 1], i = b ? b.items.findIndex(x => /^(A crise chegou e os clientes|Com a crise, ninguém|Os clientes foram sumindo|Sem cliente e sem pedido|As avaliações caíram)/.test(x.t)) : -1; if (i < 0) return;
  const cr = /crise/.test(b.items[i].t); G.job = j; j.perf = Math.max(j.perf || 0, 60); B.stat('hap', 12); if (G.flags.fired > 0) G.flags.fired--; b.items.splice(i, 1); if (cr) B.log(X.CRISE);
};
B.on('year', G => {
  const a = id(G); if (a < 5) return; const c = G.cx || (G.cx = { k: sorteio(G) }); if (!c.v) return; crise(G); if (!c.on && G.job && G.job.cx) C().quit(true);
  const estava = c.on, sh = estava && c.sh, L = [];
  if (estava && c.y < G.year && sh && !sh.d && G.year - 1 >= c.y && !G.prison) { c.at = 0; const y = G.year; G.year = y - 1; let r; try { r = mostra(G, null); } finally { G.year = y; } L.push({ t: linhaShow(G, r, sh.c), f: 0 }); }
  if (estava) confere(G); const on = c.on; if (on) { c.yt++; c.lo = lim(c.lo - 6.5, 0, 100); }
  const cap0 = on ? { t: null } : null; let N = tempo(G);
  if (on && c.lo <= 4) { c.lo = 46; N.push({ t: diz(G, 'semp', X.SEMP), f: 1 }); }
  if (on) temporada(G);
  if (B.chance(on ? 0.85 : 0.4)) { const k = capitulo(G); if (k) N.push(k); if (k && on && B.chance(0.3)) { const j = capitulo(G, k.p); if (j) N.push(j); } }
  if (!on) return;
  c.nv = N.map(x => x.t).slice(-3); if (cap0) c.t.forEach(p => { if (p.st !== 'fora' && B.chance(0.5)) p.l = lim(p.l + 1, 0, 100); });
  if (a < 18) B.money(P(6500)); emprega(G); assunto(G);
  if (c.no >= 90 && !c.top) { c.top = 1; B.memory(`O maior nome do cartaz: ${c.pn}`, '🎪'); B.stat('hap', 12); L.unshift({ t: `Chegou da gráfica o cartaz novo do ${circo(G)}. O maior nome, de uma ponta à outra, é "${c.pn}". Pediram o seu documento para conferir a letra.`, f: 3 }); }
  // no diário, uma linha por ano: o que mudou na trupe vale mais do que a temporada
  const T = N.concat(L).sort((x, y) => y.f - x.f); const q = T.find(x => x.f > 0) || (L.length && (!N.length || B.chance(0.55)) ? L[0] : N.length && (L.length || B.chance(0.3)) ? N[0] : null); if (q) B.log(q.t, q.f === 3 ? 'big' : '');
}, 58);

// POPUPS (todos ocupam a vaga de um popup comum do ano)
const vaiJunto = (G, foi) => entra(G, foi);
const partida = G => (B.astro(G) || B.rico(G) ? diz(G, 'foib', X.FOIBANCA) : fp('cx_foi', X.FOI.map(s => tx(G, s)).filter(Boolean)));
const vePal = (G, k) => { const c = G.cx; c.cv = 1; const v = diz(G, 'viu' + k, X.VIU[k]), q = diz(G, 'conv', X.CONVITE) || ''; B.stat('hap', 8); B.memory(`O ${circo(G)} passou pela cidade`, '🎪'); B.log(v, 'good'); if (B.diario) B.diario.assunto({ dx: circo(G) }, { t: v }); J.musica(0.14); return { t: `${v}\n\n${q}`, c: 'good big', nolog: true, icon: { ver: '🎪', ajuda: '🪢', cerca: '🧒' }[k] }; };
const EVCHEGA = B.ev({ id: 'cx_chega', min: 8, max: 25, p: 1, once: true, chain: true, icon: '🎪', dx: 'O circo na cidade', title: (G, x) => x.n, text: (G, x) => x.t,
  cond: G => !!(G.cx && !G.cx.v && G.cx.k && id(G) >= G.cx.k && livre(G) && !luto(G)),
  setup: G => { chega(G); return { n: circo(G), t: tx(G, fp('cx_chega', X.CHEGA)) }; },
  choices: [
    { t: 'Sentar na primeira fila', fx: G => vePal(G, 'ver') },
    { t: 'Ajudar a montar', fx: G => vePal(G, 'ajuda') },
    { t: 'Olhar da cerca', cond: G => id(G) < 16, fx: G => vePal(G, 'cerca') },
    { t: 'Pedir para ir junto', cond: G => id(G) >= 16 && id(G) < 18 && !barra(G), fx: G => pede(G) },
    { t: 'Ir embora com eles', cond: G => id(G) >= 18 && !barra(G), fx: G => { const s = partida(G); B.log(`Você foi embora com o ${circo(G)}. ${s}`, 'big'); return { t: s, nolog: true, next: vaiJunto(G, s) }; } }
  ] });
// 16 e 17 anos: só com assinatura em casa
const pede = G => {
  const c = G.cx, L = B.parents().filter(p => !p.away), b = L.length ? L.reduce((s, p) => s + (p.bond ?? 50), 0) / L.length : 60; c.cv = 1; c.pd = id(G);
  if (B.chance(lim((b - 25) / 75, 0.15, 0.85))) { const s = fp('cx_ass', X.ASSINA); B.log(`Você foi embora com o ${circo(G)}, com assinatura e tudo. ${s}`, 'big'); return { t: s, nolog: true, next: vaiJunto(G, s) }; }
  const t = diz(G, 'nao', X.NAOASSINA); B.log(t); return { t, nolog: true, icon: '📜' };
};
B.ev({ id: 'cx_estrada', min: 16, max: 92, p: 0.17, chain: true, icon: '🚚', dx: 'O circo na estrada', title: (G, x) => x.ti, text: (G, x) => x.x, cond: G => !!(G.cx && G.cx.on && G.cx.as && G.cx.num), setup: G => { const as = G.cx.as, s = cena(G, as); return s && s.o.length > 1 ? { ic: s.ic, ti: s.ti, x: s.x, o: s.o, as } : null; },
  choices: [0, 1, 2].map(i => ({ t: (G, x) => x.o[i][1], cond: (G, x) => !!(x && x.o[i]), fx: (G, x) => { if (!G.cx.as || G.cx.as.i !== x.as.i) return null; return responde(G, x.as, x.o[i][0], x.o[i][2]); } })) });
const FICA = (G, k) => { const c = G.cx, d = gente(G, 'DO'); if (k === 'pede') { c.hd = G.year; return { t: tx(G, X.FICA.pede[0]), c: 'good' }; } c.hd = 9999; const t = k === 'sim' ? tx(G, X.FICA.sim[0]) : null;
  if (k === 'sim') { c.dn = 1; c.df = 1; d.st = 'parou'; d.sy = G.year; B.stat('hap', 14); B.memory(`Herdou o ${circo(G)}`, '🔑'); emprega(G); return { t, c: 'good big', confetti: true, icon: '🔑' }; }
  c.an.push([nome(d), 'DO', 0]); const nv = nasce(G, 'DO', { i: [41, 47], h: d.h === 'A' ? 'B' : 'A' }), s = tx(G, X.FICA.nao[0], { v: { OU: nome(nv) + ', sobrinha dela' } }); c.t[c.t.indexOf(d)] = nv; return { t: s, c: 'good' }; };
B.ev({ id: 'cx_herda', min: 24, max: 74, p: 1, chain: true, icon: '🔑', dx: 'A lata de biscoito', title: 'A lata de biscoito', text: G => tx(G, X.HERDA) || '', cond: G => { const c = G.cx; if (!c || !c.on || c.dn || c.yt < 7) return false; const d = pes(G, 'DO'); return !!d && G.year - d.b >= 70 && !(c.hd && G.year - c.hd < 4); },
  choices: [{ t: 'Aceitar o circo', fx: G => FICA(G, 'sim') }, { t: 'Pedir mais uns anos', cond: G => !G.cx.hd, fx: G => FICA(G, 'pede') }, { t: 'Dizer que não', fx: G => FICA(G, 'nao') }] });
const faz = (G, y) => (G.year - y === 1 ? 'um ano' : (G.year - y) + ' anos');
B.ev({ id: 'cx_musica', min: 26, max: 96, p: 0.4, once: true, chain: true, icon: '🎶', dx: 'A música do circo', title: 'Lá fora', text: (G, x) => x.t, cond: G => { const c = G.cx; return !!(c && !c.on && c.sa && !c.fim && c.yt > 0 && G.year - c.sa.y >= 10 && livre(G) && !luto(G)); }, setup: G => { G.cx.mus = 1; return { t: tx(G, fp('cx_mus', X.MUSICA), { v: { n: faz(G, G.cx.sa.y) } }) }; },
  choices: [
    { t: 'Ir até a lona', fx: G => { J.musica(0.2); B.stat('hap', 12); const t = diz(G, 'rever', X.REVER) || 'Você comprou ingresso como todo mundo. Na hora do agradecimento, a trupe deixou um espaço na fila, como faz toda noite.'; B.memory('Reencontrou o circo', '🎶'); return { t, c: 'good big' }; } },
    { t: 'Assobiar junto', fx: () => { J.musica(0.2); B.stat('hap', 6); return { t: 'Você assobiou até o carro virar a esquina. Uma vizinha perguntou que música era. Você disse que era de ninar, e só então percebeu que era mesmo.', c: 'good' }; } },
    { t: 'Fechar a janela', fx: () => { B.stat('hap', 2); return { t: 'Você fechou a janela devagar, para a música não perceber. Ela entrou pela cozinha.' }; } }
  ] });
B.ev({ id: 'cx_ultima', min: 67, max: 90, p: 0.3, chain: true, icon: '🌙', dx: 'A última noite do circo', title: 'Quando é a última?', text: G => `A trupe não pergunta. ${tx(G, '{CA} pergunta: agora dorme na porta do seu trailer, atravessado.') || ''} Você subiu os três degraus e parou no segundo.`, cond: G => { const c = G.cx; return !!(c && c.on && c.yt >= 5 && !(c.ad && G.year - c.ad < 3)); },
  choices: [{ t: 'Esta temporada é a última', fx: G => { const u = ultima(G); J.musica(0.42); larga(G, 'ultima'); B.log(u.log, 'big'); return { html: u.html, title: 'A última noite', icon: '🌙', nolog: true, t: u.log }; } }, { t: 'Ainda não', fx: G => { G.cx.ad = G.year; B.stat('hap', 4); return { t: 'Você subiu o terceiro degrau. Demorou um pouco, e ninguém viu, a não ser todo mundo.' }; } }] });

// A ÚLTIMA NOITE
const ultima = G => {
  const c = G.cx, cid = onde(G), L = [], os = c.t.filter(p => !p.st || p.st === 'parou'), ve = fp('cx_ve', X.ULTIMA.ve); L.push(diz(G, 'uini', X.ULTIMA.ini, { v: { VE: ve } }) || `A sua última noite foi ${B.emCid(cid)}, e lotou. ${ve}`);
  for (const r of ['PA', 'TR', 'MG', 'SX', 'DM', 'DO', 'AP']) { const p = os.find(q => q.r === r); if (p) { const t = tx(G, ficha(p).uf, { E: p }); if (t) L.push([nome(p), t.charAt(0).toLowerCase() + t.slice(1)]); } }
  const m = c.t.filter(p => p.st === 'morto').map(nome).concat(c.an.filter(x => x[2]).map(x => x[0])).slice(-3); if (m.length) L.push(X.ULTIMA.vazio.replace('{L}', m.length > 1 ? m.slice(0, -1).join(', ') + ' e ' + m[m.length - 1] : m[0]));
  const fim = fp('cx_ufim', X.ULTIMA.fim); L.push(fim); if (c.dn) { const h = herdeiro(G); if (h) L.push(tx(G, X.ADEUSD, { v: { OU: nome(h) } })); }
  c.ul = [G.year, cid]; B.stat('hap', 14); B.memory(`A última noite no ${circo(G)}`, '🌙');
  return { log: `A sua última noite no ${circo(G)} foi ${B.emCid(cid)}, depois de ${qt(c.yt, 'temporada', 'temporadas')}. ${fim}`, html: `<div class="cx-fim">${J.cartaz(dados(G, { so: 1 })).svg}${L.map((t, i) => `<p style="--i:${Math.min(i, 9)}">${Array.isArray(t) ? `<b>${esc(t[0])}</b> ${esc(t[1])}` : esc(t)}</p>`).join('')}</div>` };
};

// O CARTAZ DE HOJE
const legenda = G => { const c = G.cx; return c.ul && !c.on ? X.LEGU : !c.num ? X.LEG0 : c.on ? X.LEG.filter(l => l[0] <= c.no).pop()[1] : X.LEGF; };
const dados = (G, o = {}) => {
  const c = G.cx, L = [], BASE = { PA: 78, TR: 71, MG: 62, DM: 53, SX: 42 }, rel = c.rl || {}, casal = rel.TRDM && rel.TRDM[0] === 'cas' && pes(G, 'TR') && pes(G, 'DM'), so = o.so || (c.ul && !c.on), eu = c.num && (c.pn || G.me.first);
  if (so) L.push({ t: eu, s: 100, me: 1 });
  else {
    for (const p of c.t) { if (p.r === 'DO' || (casal && p.r === 'DM')) continue; const q = { t: nome(p), s: p.r === 'AP' ? lim(16 + (G.year - (p.y || G.year)) * 2.4, 16, 66) : BASE[p.r] * (p.st === 'parou' ? 0.72 : 1), fora: p.st === 'fora', mor: p.st === 'morto' };
      if (p.r === 'TR' && casal) { q.t += ' & ' + nome(pes(G, 'DM')); q.sub = 'casados, até prova em contrário'; } else if (p.r === 'DM') q.t += ' e ' + X.CAO[c.ca], q.sub = p.st === 'fora' ? '' : rel.TRDM && rel.TRDM[0] === 'bri' ? 'o sofá é do cachorro' : 'o cachorro não obedece'; else if (p.r === 'MG' && !p.st) q.sub = rel.MGPA && rel.MGPA[0] === 'bri' ? 'a pedido, longe do palhaço' : p.h === 'A' && p.c >= 4 ? 'doam-se coelhos' : p.h === 'A' ? 'procura-se um coelho' : 'nada na manga'; else if (p.r === 'SX' && !p.st) q.sub = papel(p).toLowerCase(); L.push(q); }
    if (casal) L.push({ t: X.CAO[c.ca], s: 40, sub: 'o cachorro não obedece' });
    if (eu) L.push({ t: eu, s: Math.max(1, c.no * 1.0), me: 1, fora: !c.on });
    L.sort((x, y) => y.s - x.s); const i = L.findIndex(q => q.me); if (i === 0 && c.no >= 80) L[0].s = 100;
  }
  const d = gente(G, 'DO'), top = so || (c.on && L[0] && L[0].me), fig = { pa: 'pa', ma: 'ma', tr: 'tr', mg: 'mg' }, an = c.an.filter(x => x[2]).map(x => x[0]).slice(-3); let av = '';
  if (top) try { av = B.avatar(G.me, { plain: true }); } catch (e) { av = ''; }
  return { id: so ? 'u' : 'c', nm: circo(G), lema: X.CIRCO[c.nm][1], cid: so && c.ul ? c.ul[1] : onde(G), ano: so && c.ul ? c.ul[0] : c.on || c.num ? G.year : c.v, dona: so ? '' : c.dn ? `${G.me.first} apresenta` : d ? `${nome(d)} apresenta` : '', L, av: /^<svg/.test(av) ? av : '', fig: c.on && c.no > 44 ? fig[c.num] : 'lona', sempre: an.length && !so ? `Para sempre: ${an.join(' · ')}` : '', rod: so ? 'A CASA AGRADECE' : 'TRÊS DIAS SÓ · CHOVA OU FAÇA SOL', fala: `Cartaz do ${circo(G)}. ${L.map(q => q.t + (q.me ? ' (você)' : '')).join(', ')}. ${legenda(G)}` };
};
const cartaz = (G, o) => J.cartaz(dados(G, o));
const salva = async G => {
  try {
    if (await B.mandaImg(await J.png(cartaz(G)), 'cartaz-bobolife.png', '🎪 O circo chegou. Três dias só, chova ou faça sol.') === 'baixou') UI().toast('Cartaz salvo.', '🎪');
  } catch (e) { UI().toast('Não deu para salvar a imagem. O print funciona.', '📸'); }
};

// TELAS
const topo = G => `<div class="cx-top"><button type="button" class="cx-abre" aria-label="Ver o cartaz inteiro">${cartaz(G).svg}</button><p class="cx-leg">${esc(legenda(G))}</p></div>`;
const liga = b => { const e = b.querySelector('.cx-abre'); if (e) e.onclick = () => { B.sfx('tap'); UI().push(vCartaz); }; };
const vCartaz = () => { const G = B.G; if (!G.cx || !G.cx.v) return null; return { title: 'O cartaz', top: `<div class="cx-top">${cartaz(G).svg}<p class="cx-leg">${esc(legenda(G))}</p></div>`, items: [{ icon: '🖼️', t: 'Guardar a imagem', fn: () => salva(G) }] }; };
const bem = l => (l >= 85 ? 'É família' : l >= 65 ? 'Guarda lugar para você na mesa' : l >= 45 ? 'Já te chama pelo nome' : 'Ainda te chama de "trailer 4"');
const fio = L => `<ol class="cx-fio">${L.map(x => `<li><b>${esc(x[0])}</b>${esc(x[1])}</li>`).join('')}</ol>`;
const vPessoa = r => () => {
  const G = B.G, p = G.cx && G.cx.t && gente(G, r); if (!p) return null; const d = ficha(p), a = G.year - p.b, it = [], perto = G.cx.on && p.st !== 'morto' && p.st !== 'fora', L = [];
  for (let i = 0; i < p.c; i++) { const q = d[p.h][i], h = (p.hs || [])[i] || [G.year, G.city], t = tx(G, Array.isArray(q) ? q[0] : q, { E: p, c: h[1] }); if (t) L.push([h[0], t]); }
  if (perto) it.push({ icon: '💬', t: p.r === 'DM' ? `Sentar com ${nome(p)} e ${X.CAO[G.cx.ca]}` : `Sentar com ${nome(p)}`, s: B.used('cx_c' + r) ? 'Vocês já se sentaram este ano' : bem(p.l), dis: !!B.used('cx_c' + r), fn: () => UI().act(() => conversa(G, r)) });
  if (p.s) it.push({ h: 'O que só você sabe' }, { note: esc(tx(G, p.r === 'AP' && !p.cv ? X.APSEG : d.sg, { E: p }) || '') }); else if (perto) it.push({ note: esc([`Tem uma coisa que ${nome(p)} ainda não contou a ninguém.`, `${nome(p)} quase disse uma coisa ontem. Depois perguntou das horas.`, `Tem um assunto em que ${nome(p)} sempre troca de assunto.`, `${nome(p)} guarda uma lata embaixo da cama do trailer. Não é de biscoito.`][(p.b + G.birthYear) % 4]) });
  if (L.length) it.push({ h: 'Na estrada' }, { html: fio(L.reverse()) });
  return { title: nome(p), top: `<div class="cx-top"><div style="width:104px;margin:0 auto 6px">${B.avatar({ id: 'cx' + r + p.n, first: p.n, g: p.g, age: lim(a, 18, 99), av: p.av, bond: p.l, alive: p.st !== 'morto' })}</div><p class="cx-leg">${esc(`${papel(p)}, ${B.anos(a)}${p.st === 'morto' ? '. O nome fica no cartaz' : p.st === 'fora' ? '. Fora da trupe, por enquanto' : p.st === 'parou' ? '. Não se apresenta mais' : ''}`)}</p><p class="cx-leg" style="color:var(--tx)">${esc(tx(G, d.ma, { E: p }) || '')}</p></div>`, items: it };
};
const conversa = (G, r) => {
  const c = G.cx, p = pes(G, r); if (!p || !c.on) return null; if (!B.limit('cx_c' + r)) return { t: 'Vocês já conversaram este ano. O resto é silêncio, e é bom também.', icon: '💬' }; p.l = lim(p.l + B.rand(9, 14), 0, 100); B.stat('hap', 3);
  if (p.l >= 72 && !p.s) { p.s = 1; return { icon: '🤫', title: nome(p), t: tx(G, p.r === 'AP' && !p.cv ? X.APSEG : ficha(p).sg, { E: p }), c: 'good', nolog: true, keep: true }; }
  return { icon: ficha(p).ic, title: nome(p), t: diz(G, 'cv' + (p.q || r), ficha(p).cv, { E: p }), c: 'good', nolog: true, keep: true };
};
const vEstradas = () => { const G = B.G, c = G.cx; if (!c || !c.cs) return null; return { title: 'A estrada', items: [{ note: esc(`${qt(c.yt, 'temporada', 'temporadas')}, ${qt(new Set(c.cs.map(x => x[1])).size, 'cidade', 'cidades')}.`) }, { html: fio(c.cs.slice().reverse().map(x => [`${x[0]} · ${x[1]}`, `${X.PLA[x[2]][0]}. ${tx(G, X.PLA[x[2]][2][x[3]]) || ''}`])) }] }; };
const vNumero = () => {
  const G = B.G, c = G.cx; if (!c || !c.on) return null; const it = [{ h: 'Nome no cartaz', r: c.pn }];
  it.push({ icon: '✏️', t: 'Mudar o nome de palco', s: B.used('cx_pn') ? 'A gráfica só troca uma vez por ano' : 'Três sugestões, ou o que você quiser', dis: !!B.used('cx_pn'), fn: () => UI().act(async () => {
    const L = B.shuffle(palco(G, c.num).filter(x => x !== c.pn)).slice(0, 3), i = await UI().modal({ icon: '✏️', title: 'Nome de palco', text: 'Como a gráfica escreve?', plain: true, choices: L.map(t => ({ t })).concat([{ t: 'Escrever outro' }, { t: 'Deixa' }]) }); let n = L[i];
    if (i === 3) n = await UI().ask('Nome de palco', 'Até 24 letras. A gráfica cobra por letra.', c.pn); n = String(n || '').trim().slice(0, 24); if (!n || !B.limit('cx_pn')) return null; c.pn = n; return { t: `Agora você é "${n}".`, icon: '✏️', nolog: true, toast: true }; }) });
  it.push({ h: 'O número' }); Object.keys(X.NUM).forEach(k => { const d = X.NUM[k], eu = k === c.num, v = c.sk[k] || 0; it.push({ icon: d.ic, t: B.g(d.n, d.nf || d.n), s: eu ? `O seu número. ${d.s}` : v ? `Você já fez. ${cap(d.d)}` : `${d.s}. ${cap(d.d)}`, r: eu ? '✓' : '', dis: eu || !!B.used('cx_nu'), fn: () => UI().act(async () => { if (!await UI().confirm(B.g(d.n, d.nf || d.n) + '?', `Você ${v ? 'volta a treinar o que já sabia' : 'começa de novo, do primeiro tombo'}. O tamanho do seu nome no cartaz diminui um pouco.`, 'Trocar', 'Ficar como está', d.ic)) return null; if (!B.limit('cx_nu')) return null; const x = c.no; numero(G, k); c.no = Math.max(3, x * 0.86); return { t: `Você trocou de número. ${mestre(G) ? `Quem ensina agora é ${nome(mestre(G))}.` : ''}`, icon: d.ic, nolog: true, keep: true }; }) }); });
  return { title: 'O seu número', items: it };
};
const ensaia = G => { const c = G.cx, k = c.num; if (!B.limit('cx_en')) return { t: 'Vocês já ensaiaram este ano até o vizinho decorar.', icon: '🔁' }; const p = mestre(G), s = c.sk[k] || 8; c.sk[k] = Math.min(100, Math.round((s + (100 - s) * 0.06 + 0.5) * 10) / 10); if (p) p.l = lim(p.l + 5, 0, 100); c.en = (c.en || 0) + 1; const t = c.en <= X.EN[k].length ? diz(G, 'en' + k, X.EN[k]) : ''; return t ? { t, icon: X.NUM[k].ic, c: 'good', nolog: true, keep: true } : { t: B.freshPick('cx_enm', X.ENM).replace('{QM}', p ? nome(p) : 'A lona'), icon: X.NUM[k].ic, nolog: true, toast: true }; };
const paraCasa = G => UI().act(async () => {
  const c = G.cx; if (!await UI().confirm('Voltar para casa?', 'O trailer 4 fica fechado, e o seu nome fica no cartaz, embaixo de uma tira de papel. Dá para voltar.', 'Fazer a mala', 'Ficar', '🧳')) return null;
  const n = c.yt, s = porta(G); larga(G, 'casa'); B.memory('Voltou da estrada para casa', '🧳'); B.log(`${n > 1 ? `Depois de ${n} temporadas na estrada, você` : 'Você'} voltou para casa. ${s}`, 'big'); return { icon: '🚪', title: 'Em casa', t: `${X.ADEUS}\n\n${s}`, nolog: true, keep: true }; });
const valor = G => 70000 + G.cx.lo * 900 + G.cx.no * 1100 + Math.min(40, G.cx.yt) * 1500;
const vende = G => UI().act(async () => {
  const c = G.cx, L = X.VENDE.map(v => [tx(G, v[0]), tx(G, v[1]), v[2]]).map((v, i) => v.concat(i)).filter(v => v[0] && v[1]), i = await UI().modal({ icon: '🏷️', title: 'Vender o circo', text: 'Onze trailers, uma lona, um mastro e a lata de biscoito. A lata não entra na conta.', plain: true, choices: L.map(v => ({ t: v[0], sub: B.fmt(P(valor(G) * v[2])) })).concat([{ t: 'Não vender' }]) }); const v = L[i]; if (!v) return null;
  const s = porta(G); B.earn(P(valor(G) * v[2])); if (v[3] === 1) c.fim = 1; if (v[3] === 2) B.stat('karma', 5); c.dn = 0; larga(G, 'vendeu'); const d = gente(G, 'DO'); if (d && d.st) { c.an.push([nome(d), 'DO', d.st === 'morto' ? 1 : 0]); c.t.splice(c.t.indexOf(d), 1, nasce(G, 'DO', { i: [38, 46] })); } B.memory(`Vendeu o ${circo(G)}`, '🏷️'); B.log(`Você vendeu o ${circo(G)}. ${v[1]}`, 'big'); return { icon: '🏷️', title: 'Vendido', t: `${v[1]}\n\n${s}`, nolog: true, keep: true }; });
const fazUltima = G => UI().act(async () => {
  if (!await UI().confirm('A última noite?', 'Você se despede do picadeiro com todo mundo em volta. Depois dela, o cartaz é outro, com um nome só.', 'Esta é a última', 'Ainda não', '🌙')) return null; const u = ultima(G); J.musica(0.42); larga(G, 'ultima'); G.cx.dn = 0; B.log(u.log, 'big'); return { icon: '', title: 'A última noite', html: u.html, t: u.log, nolog: true, keep: true, choices: [{ t: 'Sair pela frente' }] }; });

const vEstrada = G => {
  if (!G.cx.num) return { title: circo(G), top: topo(G), mount: liga, items: [{ icon: '🎪', t: 'O que você sabe fazer?', s: 'A trupe está esperando a resposta', go: true, hot: true, fn: () => UI().act(async () => { await UI().modal(pergunta(G, '')); return null; }) }, { icon: '🧳', t: 'Voltar para casa', s: 'O trailer 4 espera', fn: () => paraCasa(G) }] };
  const c = G.cx, d = X.NUM[c.num], it = [], sh = c.sh, s = cena(G, c.as), feito = sh.d ? c.cs[c.cs.length - 1] : null;
  it.push({ h: `${sh.c}, ${G.year}`, r: c.lo >= 60 ? 'Lona boa' : c.lo >= 28 ? 'Lona com goteira' : 'Lona por um fio' });
  if (feito) it.push({ icon: ['🫣', '👏', '🌟'][feito[3]], t: ['A noite não foi boa', 'A noite foi boa', 'A noite foi linda'][feito[3]], s: tx(G, X.PLA[feito[2]][2][feito[3]]) || '' });
  else it.push({ icon: d.ic, t: 'Entrar em cena', s: X.PLA[sh.p][0], go: true, hot: true, busca: 'circo picadeiro numero apresentar', fn: () => UI().act(() => apresenta(G)) });
  if (s) it.push({ icon: s.ic, t: s.ti, s: s.x, go: true, fn: () => UI().act(async () => { const k = cartao(G, c.as); if (k) await UI().modal(k); return null; }) });
  if (c.nv && c.nv.length) it.push({ note: c.nv.map(esc).join('<br><br>') });
  it.push({ h: 'A trupe' }); for (const p of c.t) it.push({ av: { id: 'cx' + p.r + p.n, first: p.n, g: p.g, age: lim(G.year - p.b, 18, 99), av: p.av, bond: p.l, alive: p.st !== 'morto' }, t: nome(p) + (p.r === 'DM' && !p.st ? ` e ${X.CAO[c.ca]}` : ''), s: `${papel(p)}. ${p.st === 'morto' ? 'O nome fica no cartaz' : p.st === 'fora' ? 'Fora da trupe, por enquanto' : p.st === 'parou' ? 'Na coxia' : p.l >= 45 ? bem(p.l) : ''}`.replace(/\. $/, ''), go: true, fn: () => UI().push(vPessoa(p.r)) });
  it.push({ h: 'Você', r: c.pn }, { icon: '🔁', t: mestre(G) ? `Ensaiar com ${nome(mestre(G))}` : 'Ensaiar', s: B.used('cx_en') ? 'Já ensaiaram este ano' : 'O número melhora um pouco', dis: !!B.used('cx_en'), fn: () => UI().act(() => ensaia(G)) }, { icon: d.ic, t: 'O seu número', s: `${B.g(d.n, d.nf || d.n)}, "${c.pn}"`, go: true, fn: () => UI().push(vNumero) });
  if (c.cs.length) it.push({ icon: '🗺️', t: 'A estrada', s: `${qt(c.yt || 1, 'temporada', 'temporadas')} até aqui`, go: true, fn: () => UI().push(vEstradas) });
  if (c.dn) { const v = P(26000); it.push({ h: 'O circo é seu' }, { icon: '🎪', t: 'Trocar a lona', s: c.lo >= 70 ? 'A de agora ainda aguenta' : `${B.fmt(v)}, instalada e com janela só onde é para ter`, dis: c.lo >= 70 || G.money < v, fn: () => UI().act(() => { if (!B.pay(v)) return null; c.lo = 100; return { t: 'A lona nova subiu ao meio-dia. O Pato, que era um remendo, foi costurado nela no mesmo lugar, a pedido geral.', icon: '🎪', c: 'good' }; }) }, { icon: '🏷️', t: 'Vender o circo', fn: () => vende(G) }); }
  it.push({ h: 'Descer do caminhão' }); if (!c.dn) it.push({ icon: '🧳', t: 'Voltar para casa', s: 'O trailer 4 espera', fn: () => paraCasa(G) }); if (c.dn || id(G) >= 55 || c.yt >= 12) it.push({ icon: '🌙', t: 'Fazer a última noite', s: 'Com todo mundo no picadeiro', fn: () => fazUltima(G) });
  return { title: circo(G), top: topo(G), mount: liga, items: it };
};
const embarca = G => UI().act(async () => {
  const c = G.cx, b = barra(G); if (b) return { t: b + '.', icon: '📜', toast: true, nolog: true }; const menor = id(G) < 18;
  if (!await UI().confirm(c.num ? 'Voltar para a estrada?' : 'Ir embora com o circo?', menor ? 'Em casa, alguém precisa assinar. A escola vai junto.' : `Você sai numa segunda, que é folga deles${G.job ? ', e deixa o emprego' : ''}. A casa fica onde está: o circo tem entressafra.`, menor ? 'Pedir a assinatura' : 'Subir no caminhão', 'Ficar', '🎪')) return null;
  if (menor && !c.num) { if (c.pd === id(G)) return { t: 'Você já perguntou este ano. A resposta continua a mesma, com o mesmo abraço em volta.', icon: '📜', nolog: true, keep: true }; const r = pede(G); if (r.next) await UI().modal(r.next); return r.next ? null : Object.assign(r, { keep: true }); }
  const s = c.num ? diz(G, 'volta', X.VOLTA) : partida(G); B.log(c.num ? `Você voltou para a estrada com o ${circo(G)}. ${s}` : `Você foi embora com o ${circo(G)}. ${s}`, 'big'); J.musica(0.14, 9); await UI().modal(entra(G, s)); return null; });
const visita = G => UI().act(() => { const c = G.cx; if (!B.limit('cx_vi')) return { t: 'O circo já desmontou. Este ano, só ano que vem.', icon: '🎪' }; const L = c.t.filter(p => !p.st && p.r !== 'DO'), p = B.pick(L.length ? L : c.t), l = ((B.COUNTRIES[G.country] || {}).cities || [G.city]); p.l = lim(p.l + 6, 0, 100); B.stat('hap', 5); B.stat('karma', 1); return { t: diz(G, c.num ? 'vis' : 'vis0', c.num ? X.VISITA : X.VISITA0, { c: B.pick(l), v: { QM: nome(p) } }), icon: '🎟️', c: 'good', keep: true }; });
const vFora = G => {
  const c = G.cx, b = barra(G), it = [], saiu = !!c.num;
  if (c.fim) it.push({ note: 'O circo virou um salão de festas, com ar-condicionado. O Pato, que era um remendo, está na sua parede.' });
  else {
    it.push({ icon: '📜', t: saiu ? 'Voltar para a estrada' : 'Vale um trailer', s: b || (saiu ? 'O trailer 4 continua fechado, com a sua chave' : tx(G, 'Sem data. É a letra de {DO}') || 'Sem data'), dis: !!b, go: !b, hot: !b && !saiu && id(G) <= 24, busca: 'circo convite trailer fugir', fn: () => embarca(G) });
    if (livre(G)) it.push({ icon: '🎟️', t: 'Ver o circo onde ele estiver', s: B.used('cx_vi') ? 'Já foi este ano' : 'Uma viagem e uma noite de lona', dis: !!B.used('cx_vi') || id(G) < 14, fn: () => visita(G) });
  }
  it.push({ h: saiu ? 'A trupe' : 'Quem está no cartaz' }); for (const p of c.t) it.push({ av: { id: 'cx' + p.r + p.n, first: p.n, g: p.g, age: lim(G.year - p.b, 18, 99), av: p.av, bond: p.l, alive: p.st !== 'morto' }, t: nome(p), s: papel(p), go: true, fn: () => UI().push(vPessoa(p.r)) });
  if (c.cs.length) it.push({ h: 'O que ficou' }, { icon: '🗺️', t: 'A estrada', s: qt(c.yt || 1, 'temporada', 'temporadas'), go: true, fn: () => UI().push(vEstradas) });
  return { title: circo(G), top: topo(G), mount: liga, items: it };
};
const vPoste = G => ({ title: 'O circo', items: [{ note: 'Tem um cartaz novo no poste da esquina. Diz que é um circo, que fica três dias e que não precisa trazer cadeira.' }, { icon: '🎪', t: 'Ir até a lona', s: 'É no terreno depois do posto', go: true, hot: true, fn: () => { if (!G.cx) G.cx = { k: 0 }; if (G.cx.v || !livre(G)) return; if (B.fireEvent(EVCHEGA)) Promise.resolve(UI().pump()).then(() => UI().refresh()); } }] });
CX.view = () => { const G = B.G, c = G.cx; if (!c || !c.v) return vPoste(G); return c.on && confere(G) ? vEstrada(G) : vFora(G); };

// MENU E CONVITE
B.addMenu('career', { id: 'cx_circo', order: 41, min: 8, cond: G => !modo(G) && !G.royal && ((G.cx && G.cx.v) || (id(G) >= 18 && id(G) <= 62)), item: G => {
  const c = G.cx; if (!c || !c.v) return { icon: '🎪', t: 'O circo', s: 'Uma lona, onze trailers e um cachorro que não obedece', busca: 'circo palhaco trapezio malabares magico fugir estrada trupe picadeiro', go: true, fn: () => UI().push(CX.view) };
  return { icon: '🎪', t: circo(G), s: c.on && c.sh ? (c.sh.d ? `${oque(G)}, "${c.pn}". ${cap(B.emCid(c.sh.c))} este ano` : `${cap(B.emCid(c.sh.c))}. Falta entrar em cena`) : c.num ? 'O trailer 4 espera' : 'Um papel dobrado em quatro: "Vale um trailer"', r: c.on && id(G) >= 18 ? B.fmt(P(salario(G))) + '/ano' : '', go: true, hot: !!(c.on && !c.sh.d && (c.at || c.yt < 2)) || (!c.on && !c.num && id(G) === 18 && !barra(G)), busca: 'circo palhaco trapezio malabares magico fugir estrada trupe picadeiro', fn: () => UI().push(CX.view) };
} });
if (B.sys.descoberta && B.sys.descoberta.add) B.sys.descoberta.add({ id: 'cx', de: ['career', 'cx_circo'], tela: /^O circo$/, ja: G => !!(G.cx && G.cx.v), ok: G => (id(G) >= 18 && id(G) <= 55 && livre(G) && (!G.cx || !G.cx.v) && !(G.cx && G.cx.k >= id(G)) ? 1 : 0), t: [
  G => { const p = B.npcs(['amigo', 'melhoramigo', 'irmao']).filter(q => !q.away && q.age >= 14)[0]; return p ? `${B.sys.descoberta.nome(p)} viu um cartaz de circo no poste da padaria e jura que o cachorro da foto se mexeu.` : ''; },
  () => 'Uma lona apareceu no terreno depois do posto. O carro de som passou tantas vezes que você já assobia a música sem querer.' ] });

Object.assign(CX, { chega, entra, numero, mostra, larga, ultima, cartaz, dados, cena, assunto, tempo, capitulo, tx, gente, pes, nome, barra, temporada, emprega, cartao });
})();
