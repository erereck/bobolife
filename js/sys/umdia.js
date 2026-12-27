/* BoboLife — Viver um dia (prefixo ud_): uma vez por ano a pessoa vive UM dia, hora a hora, e nada muda no mundo. Um detalhe fica e volta sozinho até duas vezes.
   Dos 65 em diante dá para voltar a um dia vivido. CARREGAR DEPOIS de umdia_txt.js e ANTES de ese.js. Desenho em umdia_arte.js, tela em umdia_tela.js.
   G.ud = { y ano do último, d [dias], c o aberto, u { momento: vezes }, nx [ano, o que veio da volta], ec ano do último eco }
   dia = { t tipo, y, m, dd, a idade, ab abertura, w semente, tp tempo, P { papel: [id, nome, gênero, idade, parentesco, espécie] }, x marcas da vida, s [[momento, escolha, minutos, papel]],
           f o que ficou, g o da volta, e [anos do eco], r voltas } · aberto: + F marcas, mn minutos, v vaga · volta aberta = { v0 ano do dia, i passo, r usadas, g o que se traz, w } */
'use strict';
(function () {
const B = window.B, UD = B && B.sys && B.sys.umdia;
if (!B || !B.on || !UD || !UD.M) return;
const { M, T, VOLTA: V } = UD, POR = UD.POR = {}, TP = {}; M.forEach(m => { POR[m.id] = m; }); T.forEach(t => { TP[t.id] = t; });
const seg = (f, r) => { try { const v = f(); return v === undefined ? r : v; } catch (e) { return r; } };
const st = UD.st = G => { const s = G.ud || (G.ud = {}); if (!s.d) s.d = []; if (!s.u) s.u = {}; return s; };
const hash = s => { let h = 7; for (const c of String(s)) h = (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0; return h; };
const SEM = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'], MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const semana = (y, m, d) => new Date(Date.UTC(y, m - 1, d)).getUTCDay(), folga = w => w === 0 || w === 6, tem = (s, k) => !!s && s.split(' ').includes(k);

// ==== QUEM ESTÁ NO DIA
const comodo = G => seg(() => B.sys.comodo.lugar(G).t, ''), fora = G => !!(G.dead || G.prison || G.royal || (B.away && B.away()) || comodo(G) === 'sem');
const mora = (G, p) => { // quem dorme na mesma casa
  const H = B.sys.home, r = p.rel, pais = seg(() => H.where(G), '') === 'pais';
  return r === 'conjuge' ? !(p.cdOnde && p.cdOnde !== G.city) : r === 'mae' || r === 'pai' ? !!B.moraCom(p) : r === 'filho' ? p.age < 18 || seg(() => H.comFilho(G) === p, false) : r === 'irmao' ? pais && p.age < 22 && G.me.age < 22 : r === 'padrasto' && pais;
};
const perto = p => seg(() => B.perto(p) && B.sys.home.perto(B.G, p), true), PERTO = /^(mae|pai|avo|conjuge|irmao|melhoramigo|filho|neto|noivo|namorado)$/;
const inventa = (rel, a, b) => { const g = B.chance(0.5) ? 'm' : 'f'; return { id: 0, first: B.freshName(g, B.G.country || 'BR'), g, age: B.rand(a, b), rel }; };
const elenco = G => {
  const a = G.me.age, L = G.npcs.filter(p => p && p.alive && !p.away), P = {}, R = {}, um = (rel, f) => { const v = L.filter(p => rel.test(p.rel) && f(p)); return v.length ? B.pick(v) : null; }, aqui = (x, y) => p => p.age >= x && p.age <= y && mora(G, p), bem = n => p => (p.bond == null || p.bond >= n) && perto(p);
  P.par = um(/^conjuge$/, aqui(0, 199)); P.cria = um(a < 18 ? /^(mae|pai|padrasto)$/ : /^(mae|pai)$/, aqui(0, 199)) || (a < 18 && (um(/^avo$/, perto) || um(/^tio$/, perto)));
  P.fi = um(/^filho$/, aqui(3, 11)); P.fj = um(/^filho$/, aqui(12, 99)); P.bb = um(/^filho$/, aqui(0, 1)); P.ir = um(/^irmao$/, aqui(5, 99)); P.ne = um(/^neto$/, p => p.age > 3 && p.age < 12 && perto(p));
  if (a >= 18) P.ve = um(/^(mae|pai|avo)$/, p => !mora(G, p) && bem(25)(p)); P.am = um(/^(melhor)?amigo$/, p => bem(30)(p) && (a >= 18 || Math.abs(p.age - a) < 4)); P.bi = um(/^pet$/, p => /^(Cachorro|Gato)$/.test(p.species));
  P.mo = G.npcs.find(p => p && !p.alive && !p.away && PERTO.test(p.rel) && p.deathYear === G.year); if (G.job && seg(() => B.temFirma(G), false)) P.co = um(/^colega$/, () => 1) || inventa('co', 22, 60);
  const nb = G.hm && G.hm.nb; P.vz = nb && nb.first ? { id: 0, first: (nb.age >= 55 && (!nb.c || nb.c === 'BR') ? (nb.g === 'f' ? 'Dona ' : 'Seu ') : '') + nb.first, g: nb.g, age: nb.age || 50, rel: 'vz' } : inventa('vz', 35, 54);
  for (const k in P) { const p = P[k]; if (p) R[k] = [p.id || 0, p.first, p.g, p.age, p.rel].concat(p.species || []); } return R;
};
const morreu = (p, y) => { const q = p.id ? B.npc(p.id) : null; return q && !q.alive && q.deathYear != null ? q.deathYear - y : null; };

// o que as frases e o desenho precisam saber
const ctx = UD.ctx = (G, d) => {
  const P = {}; for (const k in d.P) { const f = d.P[k]; P[k] = { id: f[0], first: f[1], g: f[2], age: f[3], rel: f[4], species: f[5], papel: k }; }
  const t = TP[d.t] || TP.semana, w = semana(d.y, d.m, d.dd), c = { G, dia: d, P, t: t.c, tipo: t, a: d.a, w, d: folga(w) ? 'f' : 'u', tempo: d.tp, F: d.F || {}, casa: P.par || P.cria || P.ir || P.fj || P.fi || null };
  'esc job astro cm plan asi br mudou'.split(' ').forEach(k => { c[k] = tem(d.x, k); }); c.j = !!(c.casa || P.bb); return c;
};
const quem = (c, r) => (r === 'casa' ? c.casa : c.P[r]) || null;

// ==== FRASES
const seu = (p, cheio) => { // "sua mãe" e "sua avó Rita" sempre; "sua esposa Ana" na primeira vez do dia, "Ana" depois
  const pais = /^(mae|pai)$/.test(p.rel); if (!pais && !/^(avo|tio)$/.test(p.rel)) { if (!cheio) return p.first; if (p.rel === 'co') return p.first + ', do trabalho,'; if (p.rel === 'vz') return p.first + ', que mora ao lado,'; }
  return B.gp(p, 'seu ', 'sua ') + B.relName(p).toLowerCase() + (!pais || B.G.npcs.some(q => q.id !== p.id && q.rel === p.rel && q.g === p.g) ? ' ' + p.first : '');
};
const de = s => { const m = /^(os|as|o|a) (.+)$/.exec(s); return m ? 'd' + m[1] + ' ' + m[2] : 'de ' + s; };
const NUM = ' um dois três quatro cinco seis sete oito nove dez onze doze'.split(' '), nDe = n => (n <= 0 ? 'alguns meses' : n === 1 ? 'um ano' : (NUM[n] || n) + ' anos');
// o.k = o texto vai ser lido daqui a décadas (dito por inteiro, sem "dele"); o.kk = o detalhe que entra em {k}; o.novo = primeira vez da pessoa no dia
const tx = UD.tx = (s, c, q, o = {}) => {
  if (typeof s === 'function') s = s(c); if (!s) return '';
  const G = B.G, d = c.dia, w = c.w, eu = G.me.g === 'f', f = folga(w), dia = SEM[w], C = B.cap, n = d.fal, P = r => quem(c, r) || { first: 'alguém', g: 'm', rel: '' }; let novo = o.novo;
  s = s.replace(/\{casa\|([^{}]*)\}/g, (m, x) => (c.casa ? seu(c.casa) : x)).replace(/\{([^{}|:]+):(\w+)\|([^{}|:]+):\2\}/g, (m, x, r, y) => B.gp(P(r), x, y)).replace(/\{([pPn]):(\w+)\}/g, (m, k, r) => { const t = seu(P(r)); return k === 'P' ? C(t) : t; });
  if (q) {
    s = s.replace(/\{([pPn])\}/g, (m, k) => { const t = seu(q, novo && k !== 'n'); novo = 0; return k === 'P' ? C(t) : t; }); if (o.k) s = s.replace(/\{dele\}/g, () => 'de ' + seu(q)).replace(/\{ele\}/g, () => seu(q)).replace(/\{Ele\}/g, () => C(seu(q)));
    s = s.replace(/\{([dn]?)([eE])le\}/g, (m, x, e) => x + e + B.gp(q, 'le', 'la')).replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (m, x, y) => B.gp(q, x, y)).replace(/\[([^\][|]*)\|([^\][|]*)\]/g, (m, x, y) => B.gpar(q, x, y));
  }
  const a = (m, y, z = f) => (z ? m : y), am = (w + 1) % 7, D = { dia, Dia: C(dia), odia: a('o ', 'a ') + dia, umdia: a('um ', 'uma ') + dia, Umdia: a('Um ', 'Uma ') + dia, numdia: a('num ', 'numa ') + dia, daquele: a('daquele ', 'daquela ') + dia, outras: a('os outros', 'as outras'), inteir: a('inteiro', 'inteira'),
    amanha: a('o ', 'a ', folga(am)) + SEM[am], a: d.a, a1: d.a + 1, ag: G.me.age, gap: G.year - d.y, y: d.y, k: o.kk, dk: de(o.kk || ''), f: nDe(n), ia: o.ia, ig: nDe(d.a - o.ia), Faltam: a('Falta ', 'Faltam ', n === 1) + nDe(n) }; D.Odia = C(D.odia);
  return s.replace(/<([^<>|]*)\|([^<>|]*)>/g, (m, x, y) => (eu ? y : x)).replace(/\{(\w+)\}/g, (m, k) => (D[k] == null ? '' : D[k])).replace(/,(?=[,.!?])/g, '').replace(/\b([dn]?)(de|em) (seu|sua)(?= )/g, (m, z, p, r) => (z ? m : (p === 'de' ? 'd' : 'n') + (r === 'seu' ? 'o ' : 'a ') + r)).replace(/"([^"]*)"/g, '“$1”');
};
UD.nomeDia = d => { const c = ctx(B.G, d); return tx(c.tipo.n, c); };
UD.data = d => `${B.cap(SEM[semana(d.y, d.m, d.dd)])}, ${d.dd} de ${MES[d.m - 1]} de ${d.y}`;

// ==== O DIA NASCE
const marcas = G => {
  const a = G.me.age, j = G.job, firma = j && seg(() => B.temFirma(G), false), F = { esc: /^(fund|medio|tecnico)$/.test((G.edu && G.edu.stage) || '') && a >= 6 && a <= 18, job: firma, astro: B.astro(G), cm: B.comum(G), br: G.country === 'BR',
    plan: j && /^(vigia|seguranca|porteiro|policial_militar|bombeiro_militar|guarda_municipal|tecnico_enfermagem|enfermeiro|medico_)/.test(j.id || ''), asi: comodo(G) === 'asilo', mudou: a >= 18 && G.dc && G.dc.ky === G.year };
  return Object.keys(F).filter(k => F[k]).join(' ');
};
const idade = (k, a) => !k.a || (a >= k.a[0] && a <= k.a[1]);
const serveTipo = (t, c) => { const k = t.c, P = c.P; return idade(k, c.a) && !((k.mo && !P.mo) || (k.bb && !P.bb) || (k.ve && !P.ve) || (k.s && !k.s(c)) || (c.asi && !/^(semana|domingo|semluz|chuva|vespera|enterro)$/.test(t.id))); };
const data = (G, t) => { // um dia do calendário que combine com o tipo
  const sul = tem('BR AR AO AU', G.country), b = G.me.birth || { d: 5, m: 5 }, id = t.id, k = t.c;
  if (id === 'vespera') { const x = new Date(Date.UTC(G.year, b.m - 1, b.d - 1)); return [x.getUTCMonth() + 1, x.getUTCDate()]; }
  for (let i = 0; i < 80; i++) { const m = id === 'ferias' ? B.pick(sul ? [1, 7] : [8]) : id === 'semescola' ? B.pick([3, 4, 5, 9, 10, 11]) : B.rand(1, 12), d = B.rand(id === 'ferias' ? 22 : 1, 28), w = semana(G.year, m, d); if (id === 'domingo' ? !w : !k.d || (k.d === 'f') === folga(w)) return [m, d]; }
  return [5, 6];
};
const HORA = [0, 400, 450, 570, 750, 920, 1055, 1230, 1390], PLAN = [0, 1050, 1105, 1360, 1620, 1690, 1810, 0, 1940];
const cabe = (c, m, q) => { const k = m.c || {}; return idade(k, c.a) && !((k.cm && !c.cm) || (k.br && !c.br) || (k.cl && c.tempo) || (k.s && !k.s(c))) && (!q || q.split('|').some(r => quem(c, r))); };
UD.novo = G => {
  const s = st(G), d = { y: G.year, a: G.me.age, P: elenco(G), x: marcas(G), w: B.rand(1, 99999), tp: '', s: [], F: {}, m: 5, dd: 5, t: 'semana' }, c0 = ctx(G, d), ha = seg(() => B.frescor.ha, null);
  const t = B.pickW(T.filter(t => serveTipo(t, c0)).map(t => ({ t, w: t.c.w * (s.d.some(q => q.t === t.id) ? 0.03 : 1) * (ha && ha('ud:' + t.id) < 3 ? 0.35 : 1) }))).t, a = 'a' + t.id;
  seg(() => B.frescor.anota('ud:' + t.id)); if (!t.c.mo) delete d.P.mo;
  d.t = t.id; [d.m, d.dd] = data(G, t); d.tp = t.c.t || (!t.c.casa && B.chance(0.12) ? 'nublado' : ''); const c = ctx(G, d), L = t.ab.map((x, i) => i).filter(i => cabe(c, t.ab[i], t.ab[i].q));
  const ub = (s.d.filter(z => z.t === t.id).pop() || {}).ab, L1 = L.length > 1 ? L.filter(i => i !== ub) : L; d.ab = L.length ? (B.fresco ? B.fresco('ud_ab' + t.id, L1) : L1[(s.u[a] || 0) % L1.length]) : 0; s.u[a] = (s.u[a] || 0) + 1; d.mn = t.ab[d.ab].h || (t.c.noite ? PLAN : HORA)[1] + B.rand(-8, 8); s.c = d; poe(G, d, 'ab', t.ab[d.ab]); return d;
};
const serve = (c, m) => {
  const k = m.c, F = c.F; if (k.f ? !F[k.f] : k.tp ? !tem(k.tp, c.tipo.id) : c.t.noite || tem(k.nt, c.tipo.id)) return false;
  if ((k.nf && F[k.nf]) || (k.d && k.d !== c.d) || (k.job && !c.job) || (k.esc && !c.esc) || !cabe(c, m, m.q)) return false;
  return !!(k.tp || k.f) || !((c.t.casa && /^(rua|tra|esc)$/.test(m.lu)) || (c.asi && /^(coz|por|mes|cor|cab)$/.test(m.lu)));
};
const poe = (G, d, id, m) => { // entra um momento: de preferência com quem ainda não apareceu
  const c = ctx(G, d), r = (m.q || '').split('|').filter(r => quem(c, r)), n = r.filter(x => !d.s.some(y => y[3] === x)), L = n.length ? n : r; d.s.push([id, -1, d.mn, L.length ? L[(d.w + d.s.length) % L.length] : '']);
};
UD.segue = (G, d) => { // o próximo momento, conforme o que já aconteceu. Vaga que só tem repetido pode passar em branco, uma vez por dia
  const ha = seg(() => B.frescor.ha, null), velho = m => (m.c.f || !ha ? 1 : [1, 0.06, 0.15, 0.3, 0.5][ha('udm:' + m.id)] || 1); // o que saiu nas últimas vidas espera a vez
  const c = ctx(G, d), s = st(G), H = c.t.noite ? PLAN : HORA, pulou = d.s.length < (d.v || 1), ult = d.s.slice(-2).map(x => x[3]); let v = d.v || 1;
  while (++v <= 7) {
    const L = M.filter(m => m.sl.includes(v) && !d.s.some(x => x[0] === m.id) && serve(c, m)); if (!L.length || (!pulou && !L.some(m => m.c.f || !s.u[m.id]) && d.s.length + 8 - v >= 7)) continue;
    const m = B.pickW(L.map(m => ({ m, w: (m.c.f ? 60 : m.c.tp ? 9 : 1) * (s.u[m.id] ? 0.05 / s.u[m.id] ** 3 : 1) * velho(m) * (m.q ? (m.q.split('|').every(r => ult.includes(r) || !quem(c, r)) ? 0.5 : 1.5) : 1) }))).m;
    d.v = v; d.mn = m.c.h ? Math.max(m.c.h, d.mn + 4) : Math.max(d.mn + 18, H[v] + B.rand(-14, 18)); s.u[m.id] = (s.u[m.id] || 0) + 1; seg(() => B.frescor.anota('udm:' + m.id)); return poe(G, d, m.id, m);
  }
  d.v = 8; d.mn = d.t === 'vespera' ? 1429 : Math.max(d.mn + 25, H[8] + B.rand(-10, 20)); d.s.push(['fim', -1, d.mn, '']);
};
// o mesmo momento num dia de antes: { a idade, k escolha, t rótulo }. A vida se repete, e a tela conta
const antes = (G, d, id) => { const z = POR[id] && st(G).d.filter(z => z.y < d.y && z.s.some(x => x[0] === id)).pop(); if (!z) return null; const x = z.s.find(x => x[0] === id), c = ctx(G, z), o = POR[id].o[x[1]]; return o ? { a: z.a, k: x[1], t: tx(o[0], c, quem(c, x[3])) } : null; };
UD.antes = (G, d, id) => { const z = antes(G, d, id); return z ? `De novo. Aos ${z.a}: ${z.t.replace(/^“|”$/g, '')}` : ''; };
// o passo i, pronto para a tela: { id, c, q pessoa, m momento, lu lugar, mn, t frases, o escolhas [[rótulo, resultado, marcas, detalhe, posição]] }
const olha = UD.passo = (G, d, i) => {
  const c = ctx(G, d), [id, , mn, r] = d.s[i], T1 = c.tipo, n = c.t.noite, q = r ? quem(c, r) : null;
  if (id === 'fim') return { id, c, q, lu: n ? 'cort' : 'noite', mn, t: [tx(T1.fim[d.w % T1.fim.length], c)].concat(Object.keys(c.F).filter(k => UD.ECO[k]).slice(0, 2).map(k => tx(UD.ECO[k], c))), o: [n ? ['Fechar os olhos', 'Você fechou.'] : UD.FIM[0], UD.FIM[1 + d.w % (UD.FIM.length - 1)]].map((o, k) => [o[0], o[1], '', '', k]) };
  const m = id === 'ab' ? T1.ab[d.ab] || T1.ab[0] : POR[id] || POR.no_janela, z = antes(G, d, id), igual = (o, k) => (z && z.k === k && !(m.c.f || m.c.tp) ? [tx(UD.IGUAL[(d.w + i) % UD.IGUAL.length], c, q, { ia: z.a }), ''] : [o[1], o[3] || '']);
  return { id, c, q, m, lu: m.lu || (n ? 'coz' : 'qua'), mn, t: [tx(m.t, c, q, { novo: !d.s.slice(0, i).some(x => x[3] === r) })], o: m.o.map((o, k) => { const r = igual(o, k); return [tx(o[0], c, q), r[0], o[2] || '', r[1], k, o[4]]; }).filter(o => !o[5] || (o[5] === 'j' ? c.j : o[5] === 's' ? !c.j : o[5](c))) };
};
const pega = (p, k) => p.o.find(x => x[4] === k) || p.o[0];
UD.escolhe = (G, d, k) => {
  const i = d.s.length - 1, p = olha(G, d, i), o = pega(p, k), fim = p.id === 'fim', f = p.m && p.m.c && p.m.c.f; d.s[i][1] = o[4];
  o[2].split(' ').forEach(x => { if (x[0] === '+') d.mn += +x; else if (x) d.F[x] = 1; }); if (f) delete d.F[f]; return { t: tx(o[1], p.c, p.q), fim };
};
const feitos = (G, d) => d.s.map((x, i) => { if (x[1] < 0 || x[0] === 'fim') return null; const p = olha(G, d, i), o = pega(p, x[1]); return { i, mn: x[2], t: o[0], k: o[3] && tx(o[3], p.c, p.q, { k: 1 }), w: (p.q ? 2 : 1) * (p.m.c && p.m.c.tp ? 1.6 : 1) }; }).filter(Boolean);
UD.agenda = (G, d) => feitos(G, d).map(x => [x.mn, x.t]); UD.ondeFica = (G, d) => (feitos(G, d).find(z => z.k === d.f) || { i: 0 }).i;
UD.termina = (G, mudo) => { // apagou a luz. Guarda oito dias; dos antigos, sai primeiro o que não tem ninguém
  const s = st(G), d = s.c; if (!d || d.v0) return null; const c = ctx(G, d), L = feitos(G, d).filter(x => x.k), N = L.filter(x => !s.d.some(z => z.f === x.k) && !(s.kf || []).includes(x.k)); d.f = L.length ? B.pickW(N.length ? N : L).k : 'a luz da cozinha, de manhã cedo'; s.kf = (s.kf || []).concat(d.f).slice(-60);
  const e = d.y + B.rand(12, 22), gente = new Set(d.s.map(x => x[3])); d.e = [e, e + B.rand(12, 24)]; delete s.c; delete d.F; delete d.mn; delete d.v; if (!d.tp) delete d.tp; for (const k in d.P) if (!/^(par|cria|fi|fj|ir|bi)$/.test(k) && !gente.has(k)) delete d.P[k];
  s.y = d.y; s.d.push(d); while (s.d.length > 8) { const j = s.d.findIndex((x, i) => i < 7 && !Object.keys(x.P).length); s.d.splice(j < 0 ? 1 : j, 1); } if (mudo) return d;
  B.stat('hap', B.rand(3, 5)); gente.forEach(r => { const p = r && B.npc(d.P[r][0]); if (p && p.alive) B.bond(p, 2); }); B.log(tx(B.freshPick('ud_linha', UD.LINHA), c, null, { kk: d.f }), '', { t: 'Um dia' }); return d;
};

// ==== VOLTAR
UD.podeVoltar = G => (G.me.age >= 65 ? st(G).d.filter(d => G.year - d.y >= 8) : []);
UD.volta = (G, d) => (st(G).c = { v0: d.y, i: 0, r: [], g: [], w: B.rand(1, 9999) });
const doDia = (G, c) => st(G).d.find(d => d.y === c.v0);
const opcoes = (q, a, m) => (!q && /^(rua|tra|esc|hos)/.test(m.lu) ? [V.longe, 'l'] : !q || q.papel === 'mo' || m.c.aus ? [V.so, 's'] : q.species ? [V.bicho, 'b'] : q.age >= 12 ? [V.gente, 'g'] : a < 16 ? [V.igual.map(i => V.gente[i]), 'i'] : [q.age < 3 ? V.crianca.slice(0, 2) : V.crianca, 'c']);
UD.passoV = (G, c) => { // o mesmo momento, com as escolhas de quem já sabe
  const d = doDia(G, c); if (!d) return null; const i = c.i, w = c.w, p = olha(G, d, i), q = p.q, cc = p.c, x = p.o.find(o => o[4] === d.s[i][1]); let O; p.d = d; p.era = x ? x[0] : '';
  const falta = (L, k, n) => { const R = L.map((o, j) => [o, k + j]).filter(o => !c.r.includes(o[1])), r = []; while (r.length < n && R.length) r.push(R.splice(hash(w + k + i + r.length) % R.length, 1)[0]); return r; };
  if (p.id === 'ab') {
    const L = d.t === 'enterro' ? [] : Object.keys(cc.P).map(r => cc.P[r]).filter(z => /^(par|cria|fi|fj|ir|bi|ve|am)$/.test(z.papel) && morreu(z, d.y) != null), z = L[w % (L.length || 1)]; O = falta(V.corpo, 'c', 2); p.t = [tx(V.abre[w % V.abre.length], cc)];
    if (z) { const S = z.species ? V.sabeB : /^(ve|am)$/.test(z.papel) ? V.sabeL : /^f/.test(z.papel) || z.age < 12 ? V.sabeC : V.sabe; d.fal = morreu(z, d.y); p.t.push(tx(S[w % S.length], cc, z, { novo: 1 })); delete d.fal; } else p.t.push(tx(V.todos[w % V.todos.length], cc));
  } else if (p.id === 'fim') { O = [[cc.j ? V.boa : V.fica, 'f0'], [V.apaga, 'f1']]; p.t = [tx(V.fim[w % (cc.j ? V.fim.length : 2)], cc)]; }
  else { O = (p.m.r || []).map((o, j) => [o, p.m.id + j]); O = O.concat(falta(...opcoes(q, d.a, p.m), 2 - O.length)); }
  p.o = O.map(([o, k]) => [tx(o[0], cc, q), o[1], '', o[2], k]); return p;
};
UD.escolheV = (G, c, k) => { const p = UD.passoV(G, c), o = pega(p, k); c.r.push(o[4]); c.g.push([tx(o[3], p.c, p.q, { k: 1 }), o[4][2] === '_' ? (p.q ? 4 : 2) : 1]); return { t: tx(o[1], p.c, p.q), fim: p.id === 'fim' }; };
UD.terminaV = G => { // de volta à poltrona
  const s = st(G), c = s.c, d = c && doDia(G, c); delete s.c; if (!d) return null; const cc = ctx(G, d), k = B.pickW(c.g.map(x => ({ k: x[0], w: x[1] }))).k; s.y = G.year; d.r = (d.r || 0) + 1; d.g = k; s.nx = [G.year + 1, k];
  const vivo = ['par', 'cria', 'fj', 'ir', 'fi', 'am', 've', 'bb', 'ne'].map(r => cc.P[r] && B.npc(cc.P[r].id)).find(p => p && p.alive && !p.away && p.rel !== 'ex'), fala = (n, L, q) => tx(B.freshPick(n, L), cc, q, { novo: 1, kk: k });
  B.stat('hap', B.rand(3, 6)); if (d.r === 1) B.memory(tx('Voltou a {umdia} de {y}', cc), '🕰️'); B.log(fala('ud_lv', V.linha), '', { t: 'Um dia' }); return { d, k, t: [fala('ud_ac', V.acorda)].concat(vivo ? fala('ud_li', V.liga, vivo) : []) };
};
// quem não tem tela (robô, simulação): o dia inteiro de uma vez
UD.auto = (G, qual, v) => {
  const s = st(G), out = [], d = v ? UD.volta(G, v) : s.c && !s.c.v0 ? s.c : UD.novo(G);
  for (let n = 0; n < 14; n++) { const p = v ? UD.passoV(G, d) : olha(G, d, d.s.length - 1), k = qual ? qual(p) : B.pick(p.o)[4], r = v ? UD.escolheV(G, d, k) : UD.escolhe(G, d, k); out.push([p, k, r.t]); if (r.fim) break; if (v) d.i++; else UD.segue(G, d); }
  return { out, fim: v ? UD.terminaV(G) : UD.termina(G) };
};

// ==== O QUE FICA: volta sozinho, muito depois, no lugar de uma linha de rotina
B.on('year', G => { const c = G.ud && G.ud.c; if (!c) return; if (c.v0 ? !c.i : c.s.length < 5) delete G.ud.c; else if (!c.v0 && c.y < G.year) UD.termina(G, 1); }, 40);
B.on('afterYear', G => {
  const s = G.ud; if (!s || !s.d || fora(G)) return; const eco = (n, L, d, kk, fn) => B.cor({ k: n, p: 4, fn: () => { fn(); return tx(B.freshPick(n, L), ctx(G, d), null, { kk }); } });
  if (s.nx && G.year > s.nx[0] + 3) delete s.nx; if (s.nx) return eco('ud_dep', V.depois, s.d[0], s.nx[1], () => { delete s.nx; });
  if ((s.ec && G.year - s.ec < 9) || G.npcs.some(p => p && !p.alive && PERTO.test(p.rel) && G.year - p.deathYear <= 1)) return;
  const d = s.d.find(x => x.e && x.e.length && G.year >= x.e[0]); if (d) eco('ud_eco', UD.ECOA, d, d.f, () => { d.e.shift(); s.ec = G.year; });
}, 60);
B.on('death', G => { const s = G && G.ud, L = ((s && s.d) || []).filter(d => G.year - d.y >= 4), d = L.find(x => x.r) || L[hash(G.me.first + G.year) % (L.length || 1)]; if (d) B.log(tx(B.freshPick('ud_ult', UD.ULTIMA), ctx(G, d), null, { kk: d.g || d.f })); }, 70);

// ==== ONDE SE ENCONTRA
const abre = () => { if (B.sys.modos && B.sys.modos.vivendo) return; if (UD.tela) UD.tela(); else UD.auto(B.G); };
B.addMenu('acts', { id: 'ud_dia', order: 45, min: 5, grupo: 'passa', busca: 'viver um dia hora a hora terça qualquer voltar no tempo lembrança domingo rotina passado',
  cond: G => !!G.me && !fora(G) && !(B.sys.ese && B.sys.ese.mudo), item: G => { const s = G.ud || {}, ja = s.y === G.year, ab = s.c && (s.c.v0 || s.c.y === G.year);
    return { icon: '🕰️', t: 'Viver um dia', s: ab ? 'O dia parou onde você largou' : ja ? 'O deste ano já foi' : s.d && UD.podeVoltar(G).length ? 'O de hoje, ou um que já passou' : 'Um só, hora por hora', go: true, dis: ja && !ab && !UD.tela, fn: abre }; } });
if (B.sys.descoberta) B.sys.descoberta.add({ id: 'ud', de: ['acts', 'ud_dia'], tela: /^Viver um dia$/, ja: G => !!(G.ud && G.ud.d && G.ud.d.length), ok: G => (G.me.age < 9 ? 0 : G.me.age >= 40 || G.me.hap < 45 ? 3 : 2),
  t: [() => '🕰️ Perguntaram o que você fez na terça. Você tentou lembrar de qualquer terça, uma que fosse.', G => (G.job ? '🕰️ O ano passou inteiro enquanto você procurava uma caneta. Ainda dá para salvar um dia dele.' : ''), G => (G.me.age >= 30 ? '🕰️ Você achou uma lista de compras sua, de anos atrás. Leite, pilha, vela. Devia ter sido um bom dia.' : ''), G => (G.me.age <= 16 ? '🕰️ “Como foi hoje?” “Normal.” Você ficou com a impressão de que tinha acontecido uma coisa com um pombo.' : '')] });
UD._t = { hoje: (G, d) => ctx(G, Object.assign({}, d, { a: G.me.age, P: {}, tp: '', t: 'semana' })), elenco, fora };
})();
