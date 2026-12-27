/* BoboLife — Do outro lado (ld_): a vida que acabou, contada por quem estava nela. CARREGAR DEPOIS de filme.js e outrolado_txt.js, ANTES de ese.js.
   Só existe depois do fim (tela de morte e lápide). Nada muda no jogo, nada usa o sorteio dele. Da vida sai K, que mora na lápide (cemetery[i].ld) e se reconta sempre igual:
     K = { v, n nome, g, b nasceu, a idade no fim, y ano, mx idade em que a mãe se foi (999: não foi), pr idade em que foi para a cela e não saiu, z semente, P: [quem conta] }
     P = { r papel, n, g, d idade de quem viveu quando ela nasceu, m quando se conheceram, x quando ela se foi (null: ficou), sp separação, e fim do convívio, t anos, w bandeiras, av rosto,
           f fatos { chave: [idade, detalhe, nome, gênero] }, q os cinco momentos [[trecho, idade], …], o [escolha 1, escolha 2], i onde parou, ok terminou }
   B.meta.ld = { u: trechos já lidos (4 letras cada), v: últimas vozes } */
'use strict';
(function () {
const B = window.B, S = B && B.sys, TX = S && S.outroladoTxt, EL = S && S.filme;
if (!TX || !EL || !EL.fatos || !B.DEATH) return;
const LD = S.outrolado = {}, V = 1;
const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const rng = s => { let a = hash(s); return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const up = s => s.charAt(0).toUpperCase() + s.slice(1), nc = p => String(p.first || '').split(' ')[0];
const BICHO = r => r === 'cao' || r === 'gato';
const ALL = [], RE = /^([@#?][^§]{1,60})§/;
const le = (r, sec, k, x) => {
  const L = Array.isArray(x) ? x : [x], m = RE.exec(L[0]), o = { r, sec, k, t: m ? L[0].slice(m[0].length) : L[0], op: sec === 's' ? null : L.length > 1 ? L.slice(1) : null, c: sec === 's' ? L[1] : '', tag: sec === 's' ? L[2] || '' : '', id: (hash(r + L[0]) % 1679616).toString(36).padStart(4, '0') };
  for (const p of (m ? m[1] : '').match(/[@#?][^@#?]+/g) || []) { if (p[0] === '?') o.b = p.slice(1).split(','); else o[p[0] === '@' ? 'at' : 'nt'] = p.slice(1).split('-').map(Number); } ALL.push(o); return o;
};
for (const r in TX) { const v = TX[r]; v.A = []; for (const k in v.ab) for (const x of v.ab[k]) v.A.push(le(r, 'ab', k, x)); v.M = []; for (const k in v.m) for (const x of v.m[k]) v.M.push(le(r, 'm', k, x)); v.S = v.s.map(x => le(r, 's', '', x)); v.F = []; for (const k in v.f) for (const x of v.f[k]) v.F.push(le(r, 'f', k, x)); }
LD.ALL = ALL;
// o nome do trecho vem do próprio texto: texto novo ou cortado não embaralha o que as lápides guardam
const POR = Object.fromEntries(ALL.map(x => [x.id, x])), TR = id => POR[id];

// ---------- da vida para K ----------
const FAMA = /^(hit|hit2|estreia|mundial|boladeouro|premiomus|estrela0?|premioator|eleito|presidente|astronauta|orbita|lua|marte|ouro|medalha|huespecial|tvprog|circocartaz|enredo|bobel|mudou|trono|viral)$/;
const TEMA = { bicinp: 'bici', colegio: 'formou', mudacid: 'muda', viaja: 'mala', cruzeiro: 'mala', namoro2: 'namoro', separa: 'separa ruim', adota: 'filho', preso: 'preso ruim', cura: 'doenca', mae: 'paisM maeM luto', pai: 'paisM luto', viuvo: 'luto', rival_lado: 'lado', dividas: 'aperto ruim', despejo: 'aperto ruim', falencia: 'aperto ruim', loteria: 'grana', heranca: 'grana', fortuna: 'grana' }; // tema do filme -> fatos daqui
for (const t of ['festa1', 'palavra', 'escola', 'bici', 'time', 'formou', 'turma', 'muda', 'namoro', 'filho', 'aposenta']) TEMA[t] = t;
const paiMae = { mae: { mae: 'a sua mãe', irmao: 'a mãe', filho: 'a vó' }, pai: { mae: 'o seu pai', irmao: 'o pai', filho: 'o vô' } };
LD.fatos = (G, solto) => {
  const X = EL.fatos(G, solto), me = G.me, a = me.age, b = G.birthYear, F = {}, dif = X.dif, L = (G.log || []).flatMap(q => (q.items || []).map(i => [q.age, String(i.t || '')]));
  const poe = (k, ag, det, p) => { (F[k] = F[k] || []).push([ag, det || 0, p ? nc(p) : 0, p ? p.g : 0, p ? p.id : 0]); };
  for (const c of X.cs) {
    const t = c.tema, p = c.p[0], m1 = (c.m || [])[1], ag = c.a, ks = TEMA[t] || (/^casamento/.test(t) ? 'casou' : FAMA.test(t) ? 'fama' : ''), gente = /^(namoro|casou|separa|filho)/.test(ks); if (!ks || (gente && !p) || (ks === 'muda' && !m1) || (ks === 'time' && ag > 24) || (t === 'pai' && G.npcs.some(q => q.rel === 'pai' && q.away))) continue;
    const det = t === 'mudacid' ? 'em ' + m1 : /^paisM/.test(ks) ? t : /^(festa1|palavra|time|turma|muda)$/.test(ks) ? m1 : 0; for (const k of ks.split(' ')) poe(k, ag, k === 'ruim' || k === 'luto' ? 0 : det, gente ? p : null);
    const nv = ks === 'casou' ? 'você resolveu se casar' : ks === 'filho' ? `${t === 'filho' ? 'nasceu' : 'chegou'} ${nc(p)}` : ks === 'muda' && ag > 16 ? `você foi morar ${det}` : ''; if (nv) poe('noticia', ag, nv);
  }
  for (const m of G.moments || []) { let x; if (/^Boletim só com nota/.test(m.t)) poe('nota10', m.age); else if ((x = /^Ganhou uma? rival, .+?, por causa d(?:e )?(.+)/.exec(m.t))) poe('rival', m.age, x[1]); }
  for (const [ag, t] of L) if (/você (?:foi|saiu) demitid/i.test(t) && ag >= 16) { poe('aperto', ag); poe('ruim', ag); }
  const H = G.hist || [], hosp = H.find(h => h.a > 5 && h.a < a - 2 && h.hea < 22); if (hosp && !F.doenca) poe('doenca', hosp.a);
  const maes = G.npcs.filter(p => p.rel === 'mae'), mm = maes[0], fim = p => (p.alive !== false ? null : B.clamp((p.deathYear || p.rlDied || b + dif(p) + (p.deathAge ?? p.age ?? 0)) - b, 0, a));
  const K = { v: V, n: nc(me), g: me.g, b, a, y: G.year, z: hash(B.name(me) + b + a) % 1e6, P: [] }; if (mm) K.mx = fim(mm) ?? 999; if (G.prison && F.preso) K.pr = Math.max(...F.preso.map(q => q[0]));
  // ---- quem pode contar ----
  const cig = L.some(q => /sumiu pra "comprar cigarro"/.test(q[1])), C = [], rz = G.rv && G.npcs.find(p => p.id === G.rv.id), R = rng('ld' + K.z);
  const cand = (p, r, base, o = {}) => {
    const d = dif(p), x = fim(p), m = o.m ?? Math.max(p.met ?? 0, d, 0), e = Math.min(o.e ?? a, x ?? a); if (e - m < (o.min ?? 3)) return;
    const w = o.w || {}; if (d < 0) w.velho = 1; if (d > 0) w.novo = 1; if (m < 13) w.cedo = 1; const t = e - m;
    C.push({ s: base + (p.bond ?? 60) * 0.3 + Math.min(20, t) * 0.8 + R() * 26, p, o: { r, n: r === 'cao' || r === 'gato' ? p.first : nc(p), g: p.g, d, m, x, e, t, w, sp: o.sp } });
  };
  for (const p of G.npcs) {
    const r = p.rel, d = dif(p), x = fim(p); if (!p.first || p.oculto || p.robo) continue;
    if (r === 'mae') cand(p, 'mae', 62); else if (r === 'pai') { if (!p.away && !cig) cand(p, 'pai', 54); } else if (r === 'avo') cand(p, 'avo', 46, { min: 5 });
    else if (r === 'irmao') { const jt = Math.max(p.met ?? 0, d, 0) <= Math.max(d, 0) + 1 && Math.abs(d) <= 9; cand(p, 'irmao', 46, { min: 5, w: jt ? { junto: 1 } : {} }); }
    else if (r === 'amigo' || r === 'melhoramigo') { if (Math.abs(d) < 25 || (p.met ?? 0) > 30) cand(p, 'amigo', r === 'amigo' ? 40 : 54, { min: 4 }); }
    else if (r === 'conjuge' || ((r === 'namorado' || r === 'noivo') && a >= 21)) { const m = Math.max(p.met ?? 0, 0); if (a >= 20 && a - d >= 20) cand(p, 'par', r === 'conjuge' ? 60 : 44, { min: 2, m: Math.min(m, p.married ?? m) }); }
    else if (r === 'ex' || r === 'excon') { const m = p.met ?? 0, s = (F.separa || []).find(q => q[4] === p.id), sp = s ? s[0] : p.together ? m + p.together : null; if (m >= 17 && m - d >= 17 && sp != null) cand(p, 'ex', r === 'excon' ? 50 : 32, { min: 2, sp }); }
    else if (r === 'filho') { if (p.alive !== false && a - d >= 4) cand(p, 'filho', 56, { w: (p.met ?? d) - d <= 1 && !p.adopted ? { berco: 1 } : {} }); }
    else if (r === 'pet' && /^(Cachorro|Gato)$/.test(p.species)) cand(p, p.species === 'Gato' ? 'gato' : 'cao', p.species === 'Gato' ? 46 : 52, { min: 2 });
  }
  if (rz && (F.rival || []).length) cand(rz, 'rival', 58, { m: F.rival[0][0] });
  // ---- três: quem criou, quem escolheu ficar, quem ninguém esperava ----
  const vv = String((B.meta.ld && B.meta.ld.v) || '').split(',').slice(-5), CASA = ['mae', 'pai', 'avo', 'irmao'], PERTO = ['par', 'filho', 'amigo', 'ex']; C.forEach(c => { if (vv.includes(c.o.r)) c.s -= 24; }); C.sort((x, y) => y.s - x.s);
  const E = []; for (const t of [c => CASA.includes(c.o.r), c => PERTO.includes(c.o.r), c => !CASA.includes(c.o.r) && !PERTO.includes(c.o.r)]) { const c = C.find(t); if (c) E.push(c); }
  if (a > 2) for (const min of [4, 3]) for (const c of [...E, ...C]) { // cinco momentos; quatro só se faltar gente
    if (K.P.length > 2 || K.P.some(z => z.r === c.o.r)) continue; const o = c.o, W = TX[o.r], quer = new Set([...W.M.map(x => x.k), ...ALL.filter(x => x.r === o.r).flatMap(x => (x.b || []).map(q => q.replace('!', ''))), 'mala', 'rival']), f = {}, P = { r: o.r, n: o.n, g: o.g, d: o.d, m: o.m, x: o.x, e: o.e, t: o.t, w: o.w, f };
    if (S.album && S.album.avCode && c.p.av) P.av = S.album.avCode(c.p.av); if (!P.av && !BICHO(o.r)) P.i0 = c.p.id; if (o.sp != null) P.sp = o.sp;
    for (const k in F) for (const q of F[k]) {
      let kk = k; const ag = q[0], eu = q[4] && q[4] === c.p.id; if (ag < o.m || ag > o.e || (ag === a && a > 12)) continue;
      if (eu) kk = { casou: 'ncasou', separa: o.r === 'ex' ? (c.p.rel === 'excon' ? 'divorcio' : 'fimnamoro') : '' }[k] || '';
      if (o.r === 'par' && k === 'filho') kk = 'nfilho'; if (k === 'mala') kk = o.r === 'cao' ? 'muda' : ''; if (k === 'noticia' && o.r === 'irmao' && ag < 20) continue; if (k === 'muda' && ag < 17 && /^(mae|pai|avo|irmao)$/.test(o.r)) continue;
      if (o.r === 'ex' && /^(casou|filho|fama|maeM)$/.test(k) && !(ag > o.sp)) continue; if (o.r === 'filho' && k === 'separa' && !(c.p.otherParent && q[4] === c.p.otherParent)) continue; if (o.r === 'par' && /^(casou|separa|namoro)$/.test(kk)) continue;
      if (k === 'namoro' && ag < 13) continue; if (o.r === 'filho' && k === 'filho') continue; if (!kk || !quer.has(kk)) continue;
      if (f[kk] && !(kk === 'filho' && f[kk][0] > ag)) continue; let det = q[1]; if (k === 'paisM') det = (paiMae[det] || {})[o.r] || paiMae[det].mae; f[kk] = [ag, det, q[2], q[3]].slice(0, q[2] ? 4 : det ? 2 : 1);
    }
    if (o.r === 'ex' && !f.divorcio && !f.fimnamoro && o.sp < a) f[c.p.rel === 'excon' ? 'divorcio' : 'fimnamoro'] = [o.sp]; const q = LD.monta(K, P); if (q.length > min && q.some(x => TR(x[0]).sec === 's')) K.P.push(P); // sem segredo que caiba, conta outra pessoa
  }
  return K;
};

// ---------- os cinco momentos ----------
const band = (K, P, q, a) => {
  switch (q) {
    case 'adulto': case 'crescido': return a >= 18; case 'mae': return K.mx != null && a <= K.mx; case 'longo': return P.t >= 6; case 'depois': return P.sp != null && a > P.sp;
    case 'grande': return a - P.d >= 16; case 'palavramama': return !!P.f.palavra && /^m[aã]m[aãe]/i.test(P.f.palavra[1]); case 'velho': case 'novo': case 'junto': case 'cedo': case 'berco': return !!P.w[q];
  } return !!P.f[q];
};
const serve = (K, P, x, a) => (!x.at || (a >= x.at[0] && a <= x.at[1])) && (!x.nt || (a - P.d >= x.nt[0] && a - P.d <= x.nt[1])) && !(x.b || []).some(q => (q[0] === '!' ? band(K, P, q.slice(1), a) : !band(K, P, q, a)));
LD.monta = (K, P, lidos) => {
  const R = rng(K.z + P.r + P.n), W = TX[P.r], fim = P.e, novo = x => !lidos || !lidos.includes(x.id), um = L => { const n = L.filter(novo), z = n.length ? n : L; return z[Math.floor(R() * z.length)]; };
  const entre = (lo, hi) => (hi <= lo ? lo : lo + Math.floor(R() * (hi - lo + 1))), adult = P.w.junto ? 17 : 999;
  // 1. como começou
  const ab = W.A.filter(x => (x.k === 'x' || (x.k === 'nasc' ? P.m === 0 : P.f[x.k])) && serve(K, P, x, P.m)), k1 = ab.filter(x => x.k !== 'x'), q1 = um(k1.length ? k1 : ab);
  // 4. o segredo vem antes: o que ele usa não se gasta nos momentos
  const sg = W.S.filter(x => serve(K, P, x, fim)), esp = sg.filter(x => x.tag && novo(x)), q4 = um(esp.length && R() < 0.6 ? esp : sg);
  // 2 e 3. um para ver, um para decidir
  const L = [], lo = P.m + (P.m < fim - 2 ? 1 : 0);
  for (const x of W.M) {
    if (x.k !== 'dia') { const f = P.f[x.k]; if (f && x.k !== (q4 && q4.tag) && serve(K, P, x, f[0]) && (BICHO(P.r) || f[0] - P.d >= 4 || x.nt)) L.push([x, f[0]]); continue; }
    let l = Math.max(lo, x.at ? x.at[0] : 0, BICHO(P.r) ? 0 : P.d + (x.nt ? x.nt[0] : 4)), h = Math.min(fim - (fim > lo + 2 ? 1 : 0), x.at ? x.at[1] : adult, x.nt ? P.d + x.nt[1] : 999); if ((x.b || []).includes('depois')) l = Math.max(l, P.sp + 2);
    if (K.pr) h = Math.min(h, K.pr - 1); if (h < l) continue; const a = entre(l, Math.min(h, l + 24)); if (serve(K, P, x, a)) L.push([x, a]);
  }
  const sorteia = (F, vetos) => { let z = L.filter(q => F(q) && !vetos.some(v => v && (v[0] === q[0] || (v[0].k === q[0].k && q[0].k !== 'dia')))); const lg = z.filter(q => !vetos.some(v => v && v[1] === q[1])); if (lg.length) z = lg; const n = z.filter(q => novo(q[0])); if (n.length) z = n; const fa = z.filter(q => q[0].k !== 'dia'); if (fa.length && R() < 0.72) z = fa; return z[Math.floor(R() * z.length)]; };
  const qa = sorteia(q => q[0].op, []), qb = sorteia(q => !q[0].op, [qa]) || sorteia(() => true, [qa]);
  // 5. o fim: ela foi antes, vocês se afastaram, ou ela ficou
  const foi = P.x != null, ff = W.F.filter(x => x.k === (foi ? 'foi' : 'vivo') && serve(K, P, x, fim)), q5 = um(ff.length ? ff : W.F.filter(x => serve(K, P, x, fim)));
  const q = [[q1, P.m], ...[qa, qb].filter(Boolean).sort((x, y) => x[1] - y[1]), [q4, fim], [q5, fim]].filter(x => x[0]); return q.map(([x, a]) => [x.id, a]);
};
const vale = P => Array.isArray(P.q) && P.q.length > 2 && P.q.every(x => TR(x[0]) && TR(x[0]).r === P.r);
const conta = n => String(n).replace(/\B(?=(\d{3})+$)/g, '.');
const com = (p, e) => (/^([oa]s?|aquel[ea]) /.test(e) ? p : p === 'd' ? 'de ' : 'em ') + e; // d + o = do, n + aquela = naquela
const tx = LD.tx = (s, K, P, c = {}) => {
  const f = c.f || [], eu = K.g === 'f', el = P.g === 'f', y = { N: K.n, P: P.n, Q: f[2] || '', 1: f[1] || '', A: c.a, Y: K.b + (c.a || 0), V: el ? 'vó' : 'vô', T: P.t, D: conta(Math.max(2, ((c.a || 0) - P.m) * 365 + (K.z % 300) + 9)) };
  return String(s).replace(/~([^~|]*)\|([^~|]*)~/g, (m, a, b) => (eu && el ? b : a)).replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (m, a, b) => (eu ? b : a)).replace(/\[([^[\]|]*)\|([^[\]|]*)\]/g, (m, a, b) => (el ? b : a)).replace(/<([^<>|]*)\|([^<>|]*)>/g, (m, a, b) => (f[3] === 'f' ? b : a))
    .replace(/%DE/g, () => up(com('d', c.eco || ''))).replace(/%dE/g, () => com('d', c.eco || '')).replace(/%nE/g, () => com('n', c.eco || '')).replace(/%cE/g, () => 'com ' + (c.eco || '')).replace(/%E/g, () => c.eco || '').replace(/%([NPQ1AYVTD])/g, (m, k) => y[k]);
};
LD.titulo = (K, P) => { const h = TX[P.r].h; return tx(Array.isArray(h) ? h[P.g === 'f' ? 1 : 0] : h, K, P); };
const REL = { mae: 'mãe', avo: 'avô|avó', irmao: 'irmão|irmã', amigo: 'amigo|amiga', filho: 'filho|filha', cao: 'cachorro|cachorra', gato: 'gato|gata' };
LD.rel = P => { const q = (REL[P.r] || P.r).split('|'); return q[P.g === 'f' ? 1 : 0] || q[0]; };
// a cena n (0 a 4), pronta para a tela
LD.cena = (K, P, n) => {
  const N = P.q.length, [id, a] = P.q[n], x = TR(id), f = P.f[x.k] || P.f[x.tag] || (x.b || []).map(q => P.f[q]).find(Boolean) || [], c = { a, f }, op1 = P.q.findIndex((q, i) => i < N - 2 && TR(q[0]).op), e1 = op1 >= 0 && P.o && P.o[0] != null ? TR(P.q[op1][0]).op[P.o[0]] : null; if (e1) c.eco = tx(e1[2], K, P, c);
  const t = [tx(x.t, K, P, c)], ult = n === N - 1, foi = x.k === 'foi'; if (ult && c.eco) t.unshift(tx(TX[P.r].eco, K, P, c));
  const cab = n === N - 2 ? 'O que você não soube' : ult ? (x.k === 'vivo' ? 'Depois de você' : `${K.b + a} · a última vez`) : a < 1 ? `${K.b} · você acabou de chegar` : `${K.b + a} · você com ${B.anos(a)}`;
  return { n, N, x, a, t, cab, ult, foi, seg: n === N - 2, op: x.op ? x.op.map(o => ({ t: tx(o[0], K, P, c), r: tx(o[1], K, P, c) })) : null, qual: ult ? 1 : 0 };
};
LD.cartao = (K, P) => { const N = P.q.length, s = TR(P.q[N - 2][0]), z = TR(P.q[N - 1][0]), c = { a: P.e, f: P.f[s.tag] || [] }, o = z.op && P.o && P.o[1] != null ? z.op[P.o[1]][2] : ''; return { h: LD.titulo(K, P), f: tx(s.c, K, P, c), pe: o ? tx(o, K, P, c) : '', de: `${P.n}, ${P.r === 'par' ? 'com' : LD.rel(P) + ' de'} ${K.n}` }; };

// ---------- onde K mora ----------
const lapide = G => (B.meta.cemetery || []).find(q => q.name === B.name(G.me) && q.died === G.year);
const vK = K => !!K && K.v === V && Array.isArray(K.P); let ult = null;
const guarda = LD.guarda = () => { if (S.ese && S.ese.mudo) return; let n = 0; for (const q of B.meta.cemetery || []) if (q.ld) { if (n < (q.ld.P.some(p => p.ok || p.o || p.i != null) ? 20 : 8)) n++; else delete q.ld; } B.saveMeta(); }; // as 8 mais novas e até 20 das já abertas
LD.doMorto = G => { const l = lapide(G); if (l && vK(l.ld)) return l.ld; const k = B.name(G.me) + G.birthYear + G.me.age; if (!ult || ult.k !== k) ult = { k, K: LD.fatos(G) }; if (l && !(S.ese && S.ese.mudo)) { l.ld = ult.K; guarda(); } return ult.K; };
// lápide de antes daqui: o elenco do filme e as lembranças que sobraram, do jeito que o gibi faz. Só quem se conhece de berço, para não inventar data
LD.daLapide = l => {
  if (vK(l.ld)) return l.ld; const ps = ((l.el && l.el.e) || []).map((p, i) => ({ id: 'gl' + i, first: p.n, g: p.g, av: p.av || {}, rel: p.r, species: p.pt, _d: p.d || 0, age: Math.max(1, (p.x != null ? p.x : l.age) - (p.d || 0)), alive: p.x == null, deathYear: p.x != null ? l.born + p.x : 0, deathAge: p.x != null ? p.x - (p.d || 0) : undefined, bond: 60 })).filter(p => /^(mae|pai|avo|irmao|filho)$/.test(p.rel) || (p.rel === 'pet' && p._d > 0));
  const [first, ...r] = String(l.name || '').split(' '), G = { me: { first, last: r.join(' '), g: l.g || 'm', age: l.age || 0, av: l.av || {} }, birthYear: l.born, year: l.died, cpi: 1, moments: (l.moments || []).slice(), npcs: ps, hist: [], jobsHad: [], record: [], flags: {}, career: {}, log: [], country: 'BR', dead: { cause: '' } };
  const K = LD.fatos(G, n => ps.find(p => p.first === n) || null); return (l.ld = K);
};
const marca = LD.marca = P => { const m = B.meta.ld = B.meta.ld && typeof B.meta.ld === 'object' ? B.meta.ld : {}; let u = String(m.u || ''); for (const [id] of P.q) { u = (u.match(/.{4}/g) || []).filter(q => q !== id).join('') + id; } m.u = u.slice(-400); m.v = String(m.v || '').split(',').filter(Boolean).concat(P.r).slice(-5).join(','); };
LD.prepara = (K, P) => { if (!vale(P)) { P.q = LD.monta(K, P, (String((B.meta.ld && B.meta.ld.u) || '').match(/.{4}/g) || [])); delete P.o; delete P.ok; } return P; };
LD.pode = K => vK(K) && K.a >= 3 && K.P.length > 0;
})();
