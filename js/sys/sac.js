/* BoboLife — A sua ligação é muito importante (nn_), 3 de 4: o motor, sem tela (o robô de teste joga por aqui).
   G.nn = { l: [{ y ano, e empresa, f fim, m minutos, r: 1 já voltou, x: nomes }], co: [colega, gênero], u: { lugar em que o protocolo serviu: ano }, c: 1 já convidou, k: 1 apertou tudo em criança, j: a ligação em andamento, rt: a empresa ligou de volta }
   J = { e, y, s semente, i passo, h linhas ouvidas, m minutos, v contratou, w Wagner, er erros, ca cantou, z zeros, tn: { H, G, C: tom }, k mentira, cs: [o que houve em casa], q sorteios, a, b, sb: 1 espera no meio do menu }
   O mapa sai da semente (vida + empresa + quantas vezes já resolveu): quem cai e liga de novo encontra as mesmas portas. Protocolo não se guarda: sai do mesmo hash. */
'use strict';
(function () {
const B = window.B, X = B && B.sys && B.sys.sacTxt; if (!X || !X.F || !B.addMenu) return;
const NN = B.sys.sac = { X }, seg = (f, r) => { try { const v = f(); return v == null ? r : v; } catch (e) { return r; } }, S = B.sys;
const hash = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); return (h ^ (h >>> 16)) >>> 0; };
const baralha = (L, s) => L.map((x, i) => [hash(s + '~' + i), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
const vida = G => G.me.first + G.birthYear + (G.me.last || ''), IDS = Object.keys(X.E), LIM = NN.LIM = 58, anos = n => (n === 1 ? 'um ano' : n + ' anos');
const est = NN.est = G => { const s = G.nn && typeof G.nn === 'object' ? G.nn : (G.nn = {}); if (!Array.isArray(s.l)) s.l = []; if (!s.u) s.u = {}; return s; };
NN.mudo = () => !!((S.ese && S.ese.mudo) || (S.modos && S.modos.vivendo));

// ==== NOMES E TEXTO
const vivo = f => { const L = B.G.npcs.filter(p => p.alive && !p.away && p.first && f(p)); return L[0]; };
const neto = NN.neto = G => G.npcs.filter(p => p.alive && !p.away && p.first && ((p.rel === 'neto' && p.age >= 8) || (p.rel === 'filho' && p.age >= 12))).sort((a, b) => (b.rel === 'neto') - (a.rel === 'neto') || a.age - b.age)[0];
const morto = G => { const L = G.npcs.filter(p => !p.alive && /^(avo|mae|pai)$/.test(p.rel) && p.first && p.deathYear && G.year - p.deathYear >= 2 && p.deathYear - G.birthYear >= 5); return L.length ? L[hash(vida(G) + 'mor') % L.length] : null; };
const deQuem = p => ({ avo: B.gp(p, 'do seu avô ', 'da sua avó '), mae: 'da sua mãe, ', pai: 'do seu pai, ' }[p.rel] || 'de ') + p.first;
const casaDe = G => { const nb = G.hm && G.hm.nb, p = B.partner(), n = neto(G), pe = vivo(q => q.rel === 'pet' && /Cachorro|Gato|Coelho|Porco|Macaco|Capivara|Bode/.test(q.species || '')), f = vivo(q => q.rel === 'filho' && q.age >= 4 && q.age <= 16); const br = (G.country || 'BR') === 'BR'; return { n: G.me.first, caldo: br ? 'caldo de cana' : 'suco de laranja', coxa: br ? 'coxinha' : 'sopa', viz: (nb && seg(() => S.home.nbName(), '')) || '', par: p && B.perto(p) ? p.first : '', pet: pe ? pe.first : '', cao: pe && pe.species === 'Cachorro' ? pe.first : '', fil: f ? f.first : '', net: n ? n.first : '' }; };
const tx = NN.tx = (s, c, g) => { let falta = 0; const t = String(s).replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (m, a, b) => B.g(a, b)).replace(/\[([^[\]|]*)\|([^[\]|]*)\]/g, (m, a, b) => (g === 'f' ? b : a)).replace(/\{(\w+)\}/g, (m, k) => { const v = c[k]; if (v == null || v === '') { falta = 1; return ''; } return v; }); return falta ? '' : t; };
const prot = NN.prot = (G, c) => { const h = String(hash(vida(G) + '|' + c.y + c.e)).padStart(10, '7'); return `${c.y} ${h.slice(1, 4)} ${h.slice(4, 8)}`; };
const ctxC = NN.ctxC = (G, c) => { const p = prot(G, c), k = G.year - c.y; return Object.assign(casaDe(G), c.x || {}, { emp: X.E[c.e].n, y: c.y, p, p4: p.slice(-4), k: k < 1 ? 'pouco tempo' : anos(k) }); };
const ctx = NN.ctx = J => { const G = B.G, k = G.year - J.y; return Object.assign(casaDe(G), J.x, { emp: X.E[J.e].n, min: J.m, a: J.a[0], b: J.b, c: est(G).co ? est(G).co[0] : '', k: k < 1 ? 'pouco tempo' : anos(k), y: J.y }); };
const rn = J => hash(J.s + '#' + (J.q = (J.q || 0) + 1)) / 4294967296, um = (J, L) => L[Math.floor(rn(J) * L.length)];

// ==== O MAPA
const ROTA = ['MHEMTGEMCF', 'MEHMTGMECF', 'MHTMECMEGF', 'MHETMCEMGF'];
const rota = J => ROTA[hash(J.s + 'rota') % 4], passo = NN.passo = J => (J.sb ? 'E' : rota(J)[J.i]), nMenu = J => rota(J).slice(0, J.i).split('M').length - 1;
const MEMO = {};
const sala = NN.sala = J => {
  const n = nMenu(J), key = J.s + n; if (MEMO.k === key) return MEMO.v; const E = X.E[J.e], s = J.s + 'm', R = k => hash(key + k) / 4294967296;
  const tipo = baralha([0, 1, 2], s)[n], C = baralha(E.o.filter(o => o[0] !== 'x'), s + 'c'), D = baralha(E.o.filter(o => o[0] === 'x'), s + 'x'), gs = baralha(X.G, J.gv), g0 = (IDS.indexOf(J.e) * 6 + n * 2) % X.G.length, L = C.slice(n * 3, n * 3 + 3).concat([gs[g0], gs[g0 + 1]]), O = baralha(L, key);
  if (D[n]) O.splice(1 + Math.floor(R('x') * 2), 0, D[n]);
  const sai = ['s', E.S[tipo], '']; if (tipo !== 1) O.splice(3 + Math.floor(R('s') * (O.length - 2)), 0, sai);
  // o número que falta na contagem é a dica: às vezes é ele que sai no fim, quando ninguém mais está ouvindo
  const furo = tipo === 1 || R('f') < 0.3 ? 2 + Math.floor(R('n') * 4) : 0; let d = 0; const V = [{ t: E.i[n] }]; for (const o of O) { d++; if (d === furo) d++; if (d > 8) break; V.push({ d, k: o[0], t: o[1], r: o[2] }); }
  V.push({ d: 9, k: 'r', t: X.REP[hash(key + 'r') % X.REP.length] }); if (tipo === 1) V.push({ sil: 1, t: X.SIL[hash(key + 'q') % X.SIL.length] }, { d: furo, k: 's', t: E.S[1] });
  MEMO.k = key; return (MEMO.v = V);
};

// ==== COMEÇAR
const resolvidas = (G, e) => est(G).l.filter(c => c.e === e && !/^(caiu|desligou)$/.test(c.f)).length;
NN.nova = (G, e) => {
  const s = est(G), g = () => (B.chance(0.5) ? 'm' : 'f'), nome = q => B.freshName(q, G.country || 'BR'), ag = g(), v = resolvidas(G, e);
  if (!s.co) { const q = g(), t = S.travel, pa = t && t.born ? seg(() => t.born(G), G.country) : G.country; s.co = [B.freshName(q, pa || 'BR'), q]; }
  let b = nome('f'); for (let i = 0; i < 9 && (b === s.co[0] || b === G.me.first); i++) b = nome('f'); let a = nome(ag); for (let i = 0; i < 9 && (a === s.co[0] || a === b); i++) a = nome(ag);
  const J = { e, y: G.year, s: vida(G) + e + v, gv: vida(G) + v, i: 0, h: 1, m: 1, v: 0, w: 0, er: 0, ca: 0, z: 0, tn: {}, cs: [], q: hash(G.year + 'q') % 1000, a: [a, ag], b, nx: 4, o: 0, im: 1, x: {} };
  // a última pergunta pode vir no nome errado: de quem mora ao lado, ou de quem abriu a conta e já se foi
  const nb = G.hm && G.hm.nb, mo = !s.mo && morto(G), z = rn(J); if (mo && z < 0.24 && e !== 'ad') { J.d = 'mor'; J.x.mor = deQuem(mo); J.x.mn = mo.first; J.x.ela = B.gp(mo, 'ele', 'ela'); } else if (nb && z > 0.55) { J.d = 'viz'; J.x.viz2 = seg(() => S.home.nbName(), nb.first); }
  if (e === 'ba') { J.nf = {}; for (const q of ['f', 'm']) J.nf[q] = [0, 1, 2].map(() => nome(q)); }
  s.j = J; s.vi = 0; return J;
};

// ==== O TEMPO PASSA, E A CASA TAMBÉM. Devolve o que aconteceu na cozinha, ou ''
// o pombo só traz o outro se o primeiro já veio
const PRE = (i, J) => /^(cafe|pombo|tv|risco)$/.test(X.CASA[i][1]) && X.CASA.some((h, j) => j < i && h[1] === X.CASA[i][1] && !J.cs.includes(j));
const tempo = NN.tempo = (J, n) => {
  J.m = Math.min(LIM, J.m + n); if (J.m < J.nx) return ''; J.nx = J.m + 4 + Math.floor(rn(J) * 3);
  const f = J.m < 14 ? 0 : J.m < 33 ? 1 : 2, c = ctx(J), foi = est(B.G).cz || (est(B.G).cz = []), L = X.CASA.map((h, i) => i).filter(i => X.CASA[i][0] === f && !J.cs.includes(i) && !PRE(i, J) && tx(X.CASA[i][2], c)); let N = L.filter(i => !foi.includes(i)); if (!N.length) N = L; if (!N.length) return '';
  const i = um(J, N); J.cs.push(i); foi.push(i); if (foi.length > 18) foi.shift(); return tx(X.CASA[i][2], c);
};
NN.casa = J => J.cs.map(i => X.CASA[i][1]); NN.caiu = J => J.m >= LIM;
const anda = J => { if (J.sb) { J.sb = 0; return; } J.i++; J.h = 1; J.et = 0; J.z = 0; };

// ==== O MENU. ouve: a próxima linha, ou null quando a voz se cansou e vai recomeçar
NN.ouve = J => { const V = sala(J); if (J.h >= V.length) { J.h = 1; return { fim: 1, t: X.AINDA[hash(J.s + J.m) % 3], casa: tempo(J, 1) }; } const l = V[J.h++]; if (l.d) J.o++; return Object.assign({ casa: tempo(J, l.sil ? 2 : 1) }, l); };
NN.ouvidas = J => sala(J).slice(0, J.h);
NN.aperta = (J, d) => {
  const c = ctx(J), V = sala(J), l = V.find(x => x.d === d), R = (t, n, x) => Object.assign({ t: tx(t, c) || t, casa: tempo(J, n) }, x);
  if (d === 0) { const z = J.z++; if (z === 3 && !J.zz) { J.zz = 1; anda(J); return R(X.ZERO[3], 1, { anda: 1 }); } return R(X.ZERO[z > 2 ? 4 : z], 1); }
  if (d === '*' || d === '#') return R(um(J, d === '*' ? X.EST : X.JOG), 1);
  if (!l) { J.er++; return R(um(J, X.VAZIO), 1); }
  if (l.k === 's') { anda(J); return R('', 1, { anda: 1, sai: 1 }); }
  if (l.k === 'r') { J.h = 1; return R('', 1, { volta: 1 }); }
  if (/Wagner|começa com W/i.test(l.r) && !(J.wv || []).includes(l.r.length)) { J.w++; (J.wv = J.wv || []).push(l.r.length); }
  if (l.k === 'd') { anda(J); return R(l.r, 2, { anda: 1 }); }
  J.er++; if (l.k === 'v') { J.v++; return R(l.r, 2); } if (l.k === 'e') { J.sb = 1; J.et = 0; return R(l.r, 1, { anda: 1 }); } if (l.k === 'l') { J.h = 1; return R(l.r, 3, { volta: 1 }); } return R(l.r, l.k === 'x' ? 2 : 1);
};

// ==== A ESPERA: três voltas da música. Quem canta nas duas vezes não canta só
NN.TE = 3;
NN.espera = (J, canta) => { J.et = (J.et || 0) + 1; J.im++; let t = ''; if (canta && !J.cq) { J.ca++; J.cq = 1; t = X.CANTA[(J.ca - 1) % X.CANTA.length]; } const casa = tempo(J, J.et > 1 ? 1 : 2), fim = J.et >= NN.TE; if (fim) { J.cq = 0; anda(J); J.et = 0; } return { t, casa, fim }; };
NN.avisoEspera = J => { const u = J.ae || (J.ae = []); let L = X.ESP.map((t, i) => i).filter(i => !u.includes(i)); if (!u.length) L = [0]; const i = um(J, L); u.push(i); return X.ESP[i]; };

// ==== A PERGUNTA DE SEGURANÇA E AS OUTRAS TRAVAS
NN.trava = J => {
  const T = X.E[J.e].T, G = B.G; if (!T.seg) return { t: T.t, o: T.o.map(o => ({ t: o[0], r: o[1], m: o[2] })) };
  const pe = G.npcs.filter(p => p.rel === 'pet' && p.first)[0], mae = G.npcs.find(p => p.rel === 'mae' && p.first), av = G.npcs.find(p => p.rel === 'avo' && p.first), Q = [pe && ['Qual era o nome do seu primeiro bicho?', pe.first, B.PETNAMES], mae && ['Qual é o primeiro nome da sua mãe?', mae.first, J.nf.f], av && [`Como se chama ${B.gp(av, 'um avô seu', 'uma avó sua')}?`, av.first, J.nf[av.g] || J.nf.f]].filter(Boolean);
  const [q, ok, F] = Q.length ? Q[hash(J.s + 'seg') % Q.length] : ['Em que ano você nasceu?', String(G.birthYear), [String(G.birthYear + 1), String(G.birthYear - 9)]], E = baralha(F.filter(n => n !== ok), J.s).slice(0, 2);
  return { t: `${T.t} ${q}`, o: baralha([ok].concat(E), J.s + 'o').map(n => (n === ok ? { t: n, r: 'Correto. Estranho, aqui consta outra coisa. Vamos confiar em você desta vez.', m: 1 } : { t: n, r: 'Errado. Se você fosse você, saberia. Vou deixar passar, porque a voz é parecida.', m: 5, er: 1 })) };
};
NN.respTrava = (J, i) => { const o = NN.trava(J).o[i]; if (o.er) J.er++; const casa = tempo(J, o.m); anda(J); return { t: o.r, casa }; };

// ==== GENTE
const quem = p => (p === 'H' ? 'a' : p === 'G' ? 'b' : 'c');
NN.gente = J => {
  const p = passo(J), G = B.G, s = est(G), c = ctx(J), fam = B.astro(G), ve = s.l.length, pega = (L, k) => L[hash(vida(G) + p + k) % L.length], de = (L, k) => baralha(L, vida(G) + p)[(ve + k) % L.length];
  let D = p === 'H' ? (fam && ve % 2 === 0 ? X.H1A : de(X.H1, 0)) : p === 'G' ? (J.e === 'rv' && !resolvidas(G, 'rv') ? X.H2R : de(X.H2, 0)) : s.l.some(x => x.cv) ? X.H3V : pega(X.H3, 'c'), g = p === 'H' ? J.a[1] : p === 'G' ? 'f' : (s.co || [])[1];
  let O = D.o.map((o, i) => (D === X.H2R && o[0] === 'f' && s.k ? X.H2K : o)); const fora = hash(J.s + p + 'fora') % 3; if (p === 'H') O = O.filter((o, i) => i !== fora + 1); // na primeira conversa sobra lugar para a oferta
  return { p, g, nome: c[quem(p)], t: tx(D.t, c, g), o: O.map(o => ({ k: o[0], t: tx(o[1], c, g), r: tx(o[2], c, g), mk: o[3] })).concat(p === 'H' ? [{ k: 'z', t: X.ACEITA[hash(J.s + 'ac') % 3] }] : D === X.H2R ? [{ k: 'zz', t: X.FICA }] : []) };
};
NN.fala = (J, i) => { const N = NN.gente(J), o = N.o[i]; if (o.k === 'z') return { fim: 'credito' }; if (o.k === 'zz') return { fim: 'ficou' }; J.tn[N.p] = o.k; if (o.mk) J.k = o.mk; if (N.p === 'C') J.cv = 1; const casa = tempo(J, 2); anda(J); return { t: o.r, casa }; };

// ==== A ÚLTIMA PERGUNTA
const velho = NN.velho = G => est(G).l.find(c => G.year - c.y >= 5 && !(est(G).u.lig));
NN.confirma = J => { const G = B.G, v = velho(G), q = J.dc ? '' : J.d; return { quem: q === 'viz' ? J.x.viz2 : q === 'mor' ? J.x.mn : B.name(G.me), o: [{ k: 1, t: 'Confirmar' }, { k: 2, t: 'O nome está errado' }].concat(v ? [{ k: 3, t: `Ler o protocolo de ${v.y}` }] : []) }; };
NN.confere = (J, k) => {
  const G = B.G; if (k === 3) { const v = velho(G); est(G).u.lig = G.year; J.x.py = v.y; return { fim: 'protocolo' }; } if (J.d === 'mor') { est(G).mo = 1; return { fim: 'titular' }; }
  if (J.d === 'viz' && !J.dc) { if (k === 1) return { fim: 'vizinha' }; J.dc = 1; return { t: `Tem razão. Era o contrato de ${J.x.viz2}. A gente quase. Confirma agora, em nome de ${B.name(G.me)}?`, casa: tempo(J, 1) }; }
  if (k === 2 && !J.dc) { J.dc = 1; return { t: 'Não havia nada para corrigir. Corrigimos assim mesmo. Confirma?', casa: tempo(J, 2) }; }
  return { fim: destino(J) };
};
const livreP = G => !G.job && B.eduLevel() >= 2 && G.me.age >= 19 && G.me.age <= 58 && !G.flags.retired && B.comum(G) && !(G.career && G.career.special) && !B.inSchool();
const destino = J => {
  const G = B.G, T = Object.values(J.tn), n = k => T.filter(x => x === k).length, z = rn(J), r = rn(J), foi = est(G).l.map(c => c.f), nao = f => !foi.includes(f);
  if (J.w >= 2 && nao('wagner')) return 'wagner'; if (J.ca >= 2 && nao('coral')) return 'coral'; if (n('c') >= 2) return nao('choro') ? 'choro' : 'cancelou'; if (n('m') >= 2 && J.k && nao(J.k)) return J.k; if (J.v >= 2 && G.money > B.price(X.E[J.e].mes * 4)) return 'maior';
  const esp = { ac: 'presencial', sa: 'carencia', ba: 'apagado', fi: 'fantasma', ad: 'fantasma' }[J.e]; if (esp && nao(esp) && z < 0.38) return esp;
  if (n('g') >= 2 && r < 0.85) { const L = [J.tn.H === 'g' && nao('amigo') && B.friends().length < 9 && 'amigo', J.tn.G === 'g' && nao('gerente') && J.e !== 'rv' && 'gerente', J.tn.C === 'g' && nao('colega') && 'colega'].filter(Boolean); if (L.length) return um(J, L); }
  if (n('f') >= 2 && J.er < 2 && nao('voz') && nao('contratado')) return livreP(G) ? 'contratado' : 'voz';
  if ((G.me.age >= 60 || J.m >= 50) && !J.ca && nao('dormiu') && r < 0.3) return 'dormiu'; return nao('fantasma') && r > 0.72 ? 'fantasma' : 'cancelou';
};

// ==== O FIM: dinheiro, gente e uma linha no diário
NN.acaba = (J, f) => {
  const G = B.G, s = est(G), F = X.F[f], E = X.E[J.e], x = J.x, base = E.mes; let ex = ''; delete s.j;
  if (f === 'maior') { const v = Math.round(base * 0.3) * 10; x.R = B.fmt(B.price(v)); B.money(-B.price(v)); } else if (f === 'credito') { x.R = B.fmt(B.price(base)); B.money(B.price(base)); } else if (f === 'voz') { x.R = B.fmt(B.price(400)); B.earn(B.price(400)); }
  else if (f === 'cancelou' && hash(J.s + 'multa') % 2 && G.money > B.price(E.multa)) { ex = ` A multa foi de ${B.fmt(B.price(E.multa))}.`; B.money(-B.price(E.multa)); }
  if (f === 'amigo') B.newNpc({ rel: 'amigo', g: J.a[1], first: J.a[0], age: B.clamp(G.me.age + B.rand(-6, 6), 19, 80), bond: 62 });
  B.stat('hap', F.c === 'good' ? 4 : F.c === 'bad' ? -2 : 1); if (Object.values(J.tn).filter(k => k === 'g').length > 1) B.stat('karma', 1);
  const c = ctx(J), t = tx(F.t.length > 1 ? B.freshPick('nn_' + f, F.t) : F.t[0], Object.assign(c, x), J.a[1]) + ex, k = { y: G.year, e: J.e, f, m: J.m, x: {} };
  for (const q of ['viz2', 'mor', 'ela', 'a']) if (c[q] && (F.v || []).concat(F.n).some(v => v.includes(`{${q}}`))) k.x[q] = c[q]; if (J.cv) k.cv = 1; if (f === 'mor' || J.y !== G.year) k.y0 = J.y;
  s.l.push(k); if (s.l.length > 14) s.l.splice(1, 1); s.n = (s.n || 0) + 1; const D = { f, F, k, J, t, p: prot(G, k), min: J.m };
  const lim = t.replace(/^“Pronto”, disse a voz\. /, ''); B.log(/^Você ligou/.test(lim) ? lim : `Você ligou para cancelar ${E.n}. ${lim}`, F.c); if (/^(wagner|coral|choro|gerente|protocolo)$/.test(f)) B.memory(F.n === 'O Wagner existe' ? 'Falou com o Wagner' : F.n === 'O coral da fila' ? 'Cantou no coral da fila de espera' : f === 'choro' ? 'Fez um andar inteiro chorar por telefone' : f === 'gerente' ? 'Pediu demissão com a gerente, por telefone' : 'Um protocolo antigo finalmente serviu', F.ic); return D;
};
NN.contrata = G => { const d = B.jobDef('telemarketing'); return d && S.career && S.career.hire ? S.career.hire(d, 'depois de tentar cancelar uma conta') : null; };
// largou no meio: fica no viva-voz. Voltou anos depois: a fila andou
NN.volta = J => { const G = B.G, k = G.year - J.y; if (k < 1) return ''; J.sb = 0; J.i = rota(J).length - 1; J.m = Math.min(J.m, 45); J.cs = X.CASA.map((h, i) => i).filter(i => X.CASA[i][0] && tx(X.CASA[i][2], ctx(J))); return tx(X.VOLTOU[hash(J.s) % 2], ctx(J)); };

NN.dura = (J, y = B.G.year) => { const k = y - J.y; return k > 0 ? anos(k) : J.m === 1 ? '1 minuto' : J.m + ' minutos'; };

// ==== O QUE DÁ PARA CANCELAR
NN.pode = G => G.me.age >= 19 && !G.prison && !G.royal && !B.away();
NN.contas = G => {
  const s = est(G), a = G.me.age; return IDS.filter(e => { const E = X.E[e]; if (e === 'ad') return s.l.length >= 2; return a >= E.min && a <= (E.max || 120); }).map(e => { const u = s.l.filter(c => c.e === e && !/^(caiu|desligou)$/.test(c.f)).pop(); return { e, E: X.E[e], u, fe: s.fe === e, ok: s.fe !== e && (!u || G.year - u.y >= 4) }; }).filter(c => !(s.fx || []).includes(c.e));
};
// a empresa que fechou na vida do pai continua fechada na do filho
{ const c0 = B.continueAs; if (c0) B.continueAs = function () { const s = (B.G && B.G.nn) || {}, fx = (s.fx || []).concat(s.fe || []).slice(-3), r = c0.apply(this, arguments); if (r && fx.length && B.G) est(B.G).fx = fx; return r; }; }
NN.auto = (G, e) => {
  const J = NN.nova(G, e); let n = 0; while (n++ < 260) {
    if (NN.caiu(J)) return NN.acaba(J, 'caiu'); const p = passo(J);
    if (p === 'M') { const V = sala(J); if (J.h < V.length && B.chance(0.86)) { NN.ouve(J); continue; } const l = B.chance(0.6) ? V.find(x => x.k === 's') : B.pick(NN.ouvidas(J).filter(x => x.d)) || { d: B.rand(0, 9) }; NN.aperta(J, l.d); }
    else if (p === 'E') NN.espera(J, B.chance(0.12)); else if (p === 'T') NN.respTrava(J, B.rand(0, NN.trava(J).o.length - 1)); else if (p === 'F') { const r = NN.confere(J, B.pick(NN.confirma(J).o).k); if (r.fim) return NN.acaba(J, r.fim); }
    else { const N = NN.gente(J), r = NN.fala(J, B.chance(0.93) && /^z/.test(N.o[N.o.length - 1].k) ? B.rand(0, N.o.length - 2) : B.rand(0, N.o.length - 1)); if (r.fim) return NN.acaba(J, r.fim); }
  } return NN.acaba(J, 'desligou');
};

// ==== O NETO, A CRIANÇA, O TURNO
NN.pedeNeto = (G, e) => { const p = neto(G); if (!p || !B.limit('nn_neto', 1)) return 'Por este ano, já pediu bastante.'; const k = { y: G.year, e, f: 'neto', m: 4, x: {} }; est(G).l.push(k); B.bond(p, 3); B.stat('hap', 2); return { t: `${X.E[e].n}: ${tx(B.freshPick('nn_neto', X.NETO), { net: p.first }, p.g)}`, icon: X.E[e].ic, c: 'good', keep: true }; };
NN.crianca = G => { est(G).cr = (est(G).cr || 0) + 1; const L = G.npcs.filter(p => p.alive && !p.away && /^(avo|pai|mae|tio)$/.test(p.rel) && B.perto(p)), v = L.find(p => p.rel === 'avo') || L[0], i = B.freshPick('nn_cri', v ? [0, 1, 2] : [1, 2]), D = X.CRI[i], q = v ? { avo: B.gp(v, 'o seu avô', 'a sua avó'), mae: 'a sua mãe', pai: 'o seu pai', tio: B.gp(v, 'o seu tio', 'a sua tia') }[v.rel] : '', c = { av: q, Av: B.cap(q), n: G.me.first }; return { icon: '☎️', title: 'Alô?', text: tx(D.t, c), choices: D.o.map(o => ({ t: o[0], fx: () => { if (o[2]) est(G).k = 1; B.stat('hap', 3); if (v && D.k) B.bond(v, 2); return { t: tx(o[1], c) }; } })) }; };
NN.turno = G => { const p = G.npcs.find(q => q.alive && !q.away && /^(mae|pai|avo)$/.test(q.rel)), L = X.LADO.map((l, i) => i).filter(i => !X.LADO[i].fam || p), I = []; while (I.length < 3) { const i = B.freshPick('nn_lado' + (p ? '' : 's'), L); if (!I.includes(i)) I.push(i); } return { L: I, i: 0, n: { r: 0, h: 0, t: 0 }, P: p, c: { fam: p ? { mae: 'a sua mãe', pai: 'o seu pai', avo: B.gp(p, 'o seu avô', 'a sua avó') }[p.rel] : 'x' }, g: p ? p.g : 'f' }; };
const famG = (V, s) => s.replace(/\{(educado|atendido)\|(\w+)\}/g, (m, a, b) => (a === 'educado' ? B.g(a, b) : V.g === 'f' ? b : a));
NN.linha = V => { const l = X.LADO[V.L[V.i]], g = hash(V.i + l.t) % 2 ? 'f' : 'm'; return { q: l.fam ? B.cap(V.c.fam) : B.cap(l.q), t: tx(famG(V, l.t), V.c, g), o: l.o.map(o => ({ k: o[0], t: tx(o[1], V.c, g), r: tx(famG(V, o[2]), V.c, g) })) }; };
NN.atende = (V, i) => { const o = NN.linha(V).o[i]; V.n[o.k]++; V.i++; return o.r; };
NN.fimTurno = (V, G = B.G) => { const k = ['h', 'r', 't'].find(q => V.n[q] >= 2) || 'x', t = B.freshPick('nn_lf' + k, X.LFIM[k]); if (G.job) G.job.perf = B.clamp((G.job.perf || 50) + { h: 1, r: 3, t: -1, x: 1 }[k]); B.stat('hap', k === 'r' ? 0 : 3); if (k === 'h') B.stat('karma', 2); B.log(`Na central, três ligações seguidas. ${t}`, k === 'h' ? 'good' : ''); return t; };
NN.autoTurno = G => { const V = NN.turno(G); while (V.i < 3) NN.atende(V, B.rand(0, 2)); return { t: NN.fimTurno(V, G), nolog: true, keep: true, icon: '🎧' }; };

// ==== O QUE VOLTA
const LUTO = G => G.npcs.some(p => p && p.alive === false && p.deathYear === G.year && /^(mae|pai|irmao|conjuge|filho|neto|melhoramigo|avo)$/.test(p.rel));
// escreve direto, no lugar de um enchimento (só quem ligou chega aqui): três anos entre uma linha e outra, e nunca em ano cheio
B.on('afterYear', G => {
  const s = G.nn; if (!s || !Array.isArray(s.l) || G.dead || G.prison || G.royal || B.away() || LUTO(G)) return; const mc = s.l.find(c => c.f === 'carencia' && !c.r && G.year - c.y >= 4); if (mc) { mc.r = 1; s.ld = G.year; B.log(tx(X.F.carencia.v[0], ctxC(G, mc))); return; } const b = G.log[G.log.length - 1]; if (G.year - (s.ld || 0) < 3 || (b && b.items.length > 5)) return; const diz = t => { s.ld = G.year; B.log(t, '', { e: 2 }); };
  if (s.j) { const k = G.year - s.j.y; const i = s.vi || 0; if (i < 3 && k >= [1, 6, 15][i]) { s.vi = i + 1; diz(tx(X.VIVA[i], { emp: X.E[s.j.e].n, k: anos(k) })); return; } }
  for (const c of s.l) { const F = X.F[c.f]; if (c.r || !F || !F.v || c.e === s.fe) continue; const k = G.year - c.y, h = hash(vida(G) + c.y + c.e); if (F.vy || k < 2 + h % 4) continue; if (k > 16 || (c.f === 'vizinha' && seg(() => S.home.nbName(), '') !== (c.x || {}).viz2)) { c.r = 1; continue; } if (c.f === 'maior' && k < 6) continue; const t = tx(F.v[h % F.v.length], ctxC(G, c)); c.r = 1; if (t) { diz(t); return; } }
  const us = Object.keys(s.u).filter(k => k !== 'lig'), ult = Math.max(0, ...us.map(k => s.u[k])); if (us.length >= 3 || G.year - ult < 8 || hash(vida(G) + 'pr' + G.year) % 100 >= 20) return;
  const L = []; for (const p of X.P) if (s.u[p[0]] == null && G.me.age >= p[2]) for (const c of baralha(s.l, G.year + p[0])) if (c.f !== 'neto' && G.year - c.y >= p[1] && !(p[0] === 'leilao' && /ba|ad/.test(c.e))) { const t = tx(p[3], ctxC(G, c)); if (t && !(p[0] === 'quarto' && !G.dis.length)) { L.push([p[0], t, c.e]); break; } }
  if (L.length) { const [id, t, e] = L[hash(vida(G) + G.year + 'q') % L.length]; s.u[id] = G.year; if (id === 'leilao') s.fe = e; diz(t); }
}, 63);
B.on('death', G => {
  const s = G && G.nn; if (!s || !Array.isArray(s.l)) return; if (s.j) { B.log(`A ligação para ${X.E[s.j.e].n} continuou no viva-voz, em cima da geladeira. Quem ficou com a casa ficou na linha.`); s.u.fim = G.year; return; }
  const L = s.l.filter(c => c.f !== 'neto' && G.year - c.y >= 3); if (!L.length) return; const c = L[0], h = hash(vida(G) + 'fim') % 3; s.u.fim = G.year; B.log(tx(X.FIMP[h], ctxC(G, c)));
}, 71);
B.evCap(B.ev({ id: 'nn_ret', p: 0.1, min: 34, max: 100, icon: '☎️', dx: 'A ligação de volta', title: 'Estamos retornando', cond: G => !!(G.nn && !G.nn.rt && !G.prison && !G.royal && !B.away() && (G.nn.l || []).some(c => c.f !== 'neto' && G.year - c.y >= 14)),
  setup: G => { const c = est(G).l.find(q => q.f !== 'neto' && G.year - q.y >= 14); if (!c) return null; est(G).rt = 1; return { c }; }, text: (G, x) => tx(X.RET.t, ctxC(G, x.c)),
  choices: X.RET.o.map((o, i) => ({ t: o[0], cls: i ? '' : 'primary', fx: (G, x) => { B.stat('hap', 3); est(G).u.ret = G.year; return { t: tx(o[1], ctxC(G, x.c)), c: 'good' }; } })) }), { max: 1 });
NN.hash = hash; NN.rota = rota; NN.resolvidas = resolvidas;
})();
