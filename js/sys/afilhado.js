/* BoboLife — Afilhado (prefixo af_): alguém da sua vida te escolhe, e a criança cresce anotando o que você diz.
   O convite é o evento rl_padrinho_batismo (relations.js). Depois, quase tudo parte do jogador: Ações > gente, ou a ficha da pessoa.
   G.af = { ok: 1 sim · 2 pensando · 3 não, y: ano, id: NPC, p/pn/pg: quem convidou, n/g/b: nome, gênero, nascimento, j: jeito, ct/cy: país e cidade do convite, e/k: lição e segredo,
     pr: presente, c: [par, gênero], f: [filho, gênero, ano], m: [ano, resposta, valor], u: último contato, nd/ns: avisos, x: marcas, h: [[ano, cena, a, b, frase sua]], o: o da vida anterior } */
'use strict';
(function () {
const B = window.B, X = B && B.sys && B.sys.afilhadoTxt;
if (!X || !B.addMenu) return;
const AF = B.sys.afilhado = {}, UI = () => B.ui, esc = s => B.esc(s), DOM = typeof document !== 'undefined' && !!document.getElementById;
const mudo = () => !!((B.sys.ese && B.sys.ese.mudo) || (B.sys.modos && B.sys.modos.vivendo));
const S = (G = B.G) => (G && G.af && typeof G.af === 'object' ? G.af : null), dono = () => { const s = S(); return s && s.ok === 1 ? s : null; };
// sorteio que não gasta a sorte do jogo: sai da pessoa e do assunto
const hash = t => { let h = 2166136261; for (const c of String(t)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h = Math.imul(h ^ (h >>> 15), 0x45d9f3b); return (h ^ (h >>> 13)) >>> 0; };
const rn = (s, k) => hash(s.n + s.b + k) / 4294967296, um = (s, k, L) => L[Math.floor(rn(s, k) * L.length)], mistura = (s, k, L) => L.map((x, i) => [rn(s, k + i), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
const kid = s => (s && s.id && B.npc(s.id)) || null, idade = (s, y = B.G.year) => y - s.b, vivo = s => { const k = kid(s); return !!k && k.alive; };
const tocou = s => s.h.some(e => !/^(F|X|NAO)$/.test(e[1])), feito = (s, id) => s.h.some(e => e[1] === id), marca = (s, k, v = 1) => { s.x[k] = v; }, tem = (s, k) => !!s.x[k];

// O TEXTO
const cx = id => (id === 'oi' ? X.OI : /^nao$/i.test(id) ? X.NAO : X.C[id]);
// a mesma cena com outra história: cada vida pega a que faz mais tempo que não aparece. s.vr guarda qual foi, e o caderno anota a certa
const cv = (s, id) => {
  const A = X.C2[id], C = cx(id); if (!A || !s || !s.h) return C; const r = s.vr = s.vr || {};
  if (r[id] == null) r[id] = s.h.some(e => e[1] === id) || !B.fresco ? 0 : B.fresco('af_v' + id, [0].concat(A.map((x, i) => i + 1)));
  return r[id] ? Object.assign({}, C, A[r[id] - 1]) : C;
};
const GEN = [/\{([^{}|]*)\|([^{}|]*)\}/g, /<([^<>|]*)\|([^<>|]*)>/g, /\[([^[\]|]*)\|([^[\]|]*)\]/g, /~([^~|]*)\|([^~|]*)~/g];
// eu: gênero de quem é <padrinho|madrinha> (na vida seguinte, o de antes) · y: ano da anotação · extra: { u, $, '#' }
const T = AF.T = (t, s, o = {}) => {
  if (!t) return ''; const G = B.G, y = o.y || G.year, eu = s.dg || G.me.g, a = idade(s, y), menor = a < 13, L = s.e && X.L[s.e], k = L ? L.k[s.k || 0][1] : '', C = s.c || ['alguém', 'm'], F = s.f || ['a criança', 'f', y];
  const d = eu === 'f' ? 'dinda' : 'dindo', ar = eu === 'f' ? 'a' : 'o', pm = s.pg === 'f', M = menor ? (pm ? 'a mamãe' : 'o papai') : (pm ? 'minha mãe' : 'meu pai');
  const V = { N: s.n, P: s.pn, D: `${ar} ${d}`, O: `${ar.toUpperCase()} ${d}`, E: `d${ar} ${d}`, d, M, R: B.cap(M), W: menor ? 'd' + M : (pm ? 'da ' : 'do ') + M, V: L ? L.v : 'ajudar', k, K: B.cap(k), C: C[0], F: F[0], a: B.anos(Math.max(0, a)), f: B.anos(Math.max(0, y - F[2])), u: B.anos(Math.max(1, y - (s.u || s.y))), n: String((s.h || []).length), Q: s.dg === 'f' ? 'da sua mãe' : 'do seu pai' };
  t = t.replace(/%([A-Za-z$#])/g, (m, c) => (o[c] != null ? o[c] : V[c] != null ? V[c] : m));
  return [s.g, eu, s.pg, F[1]].reduce((r, g, i) => r.replace(GEN[i], g === 'f' ? '$2' : '$1'), t);
};
const ASS = [[[523, 0], [659, 0.17], [784, 0.34]], [[659, 0], [784, 0.15], [659, 0.3], [523, 0.45], [659, 0.6]], [[784, 0], [659, 0.16], [659, 0.5]]];
const assobia = s => { if (DOM && !mudo() && s.e === 'assobiar' && B.som && B.som.tone) for (const [f, w] of ASS[s.k || 0]) B.som.tone(f * 2, 0.22, 'sine', 0.05, w); };

// O CONVITE (js/sys/relations.js)
const AMIGO = ['irmao', 'amigo', 'melhoramigo', 'primo'], daqui = p => B.perto(p) && (!B.sys.home || !B.sys.home.perto || !!B.sys.home.perto(B.G, p)), terra = p => p.tr_from || (B.G.flags && B.G.flags.tr_born) || 'BR';
AF.pode = G => { const s = S(G); return !(s && s.ok) && !G.prison && !B.away() && !G.royal; };
AF.convite = G => {
  const s = S(G), of = s && s.of && B.npc(s.of), L = B.npcs(AMIGO).filter(p => p.age >= 20 && p.age <= 45 && (p.bond ?? 50) >= 45 && Math.abs(p.age - G.me.age) <= 20 && daqui(p));
  const p = of && of.alive && of.age <= 50 ? of : L.length ? B.pickW(L, x => (x.rel === 'melhoramigo' ? 4 : x.rel === 'irmao' ? 3 : 1.5) + (x.bond || 0) / 50) : null; if (!p) return null;
  const g = B.chance(0.5) ? 'm' : 'f'; return { s: p, bg: g, nm: B.freshName(g, p.country || G.country), of: of ? 1 : 0 };
};
const falso = c => ({ n: c.nm, g: c.bg, pn: B.first(c.s), pg: c.s.g, b: B.G.year, y: B.G.year });
AF.texto = c => T(c.of ? X.CONVP[0] : B.freshPick('af_conv', X.CONV), falso(c));
const novo = (c, ok) => { const G = B.G, v = S(G) || {}; return G.af = Object.assign(falso(c), { ok, p: c.s.id, ct: daqui(c.s) ? G.country : terra(c.s), cy: daqui(c.s) ? G.city : '', u: G.year, h: [], x: {} }, v.o ? { o: v.o } : null); };
// a criança vira gente do jogo: sobrinha se é de irmão, senão um laço próprio
const nasce = s => {
  const G = B.G, P = B.npc(s.p), ja = s.id && B.npc(s.id);
  const k = ja || B.newNpc({ rel: P && P.rel === 'irmao' ? 'sobrinho' : 'afilhado', first: s.n, g: s.g, age: G.year - s.b, last: P ? P.last : undefined, av: P ? B.mixAv(P.av, null) : undefined, bond: 60, country: s.ct || G.country });
  s.id = k.id; s.n = k.first; return k;
};
const comeca = s => {
  const G = B.G, k = nasce(s); k.af = 1; s.ok = 1; s.u = G.year; s.j = s.j || B.freshPick('af_j', Object.keys(X.J)); B.bond(k, 10);
  const m = s.x; m.fi = B.allNpcs('filho').length; const sp = B.spouse(); if (sp) m.casou = 1; if (B.rico()) m.rico = 1; if ((G.fame || 0) >= 45) m.fama = 1; const po = G.career && G.career.pol; if (po && po.office) m.pol = 1;
  B.incFlag('rl_afilhados'); B.memory(`Virou ${B.g('padrinho', 'madrinha')} de ${s.n}`, '🧸', k.id); return k;
};
AF.aceita = c => { const s = novo(c, 1); comeca(s); return s; };
const espera = ok => c => { const s = novo(c, ok); if (c.s.rel === 'irmao') nasce(s); return s; };
AF.pensa = espera(2); AF.recusa = espera(3);

// QUANDO CADA CENA PODE
const LONGE = 9, longe = s => idade(s) >= 16 && B.G.year - (s.u || s.y) >= LONGE;
const paiMorto = s => { const p = s.p && B.npc(s.p); return p && !p.alive && B.G.year - (p.deathYear || 0) <= 3 ? p : null; };
// das cenas que saíram na última vida com afilhado, até três tiram folga nesta (s.fo). As que seguram a história (presente, ensinar, casamento, consulta, caderno) vêm sempre
const OPC = ['noite', 'segredo', 'corrige', 'grana', 'plano', 'versao'], fora = (s, id) => {
  if (!B.frescor || !B.frescor.ha || !OPC.includes(id)) return false;
  if (s.fo == null) { const V = OPC.map(z => B.frescor.ha('afc:' + z) || 99), m = Math.min(...V); s.fo = OPC.filter((z, i) => !feito(s, z) && V[i] === m && m < 25 && B.chance(0.65)).sort(() => B.rand(0, 1) - 0.5).slice(0, 3).join(','); }
  return s.fo.split(',').includes(id);
};
const cabe = (id, G, s) => {
  const c = X.C[id], a = idade(s); if (!c || feito(s, id) || a < c.de || a > c.ate || (c.eu && G.me.age < c.eu) || fora(s, id)) return false;
  if (c.on && G.country !== s.ct) return false; if (c.on === 'cid' && G.city !== s.cy) return false;
  const f = s.f ? G.year - s.f[2] : -1;
  switch (id) {
    case 'ensina': return !s.e;
    case 'mudo': return G.year - (s.u || s.y) >= 2 && !B.used('af_liga');
    case 'luto': return !!paiMorto(s);
    case 'casa': return !tem(s, 'casada');
    case 'plano': return feito(s, 'medico') && !G.royal;
    case 'versao': return f >= 5 && f <= 14;
    case 'volta': return !!s.e;
    case 'caderno': return s.h.length >= 4 && (G.me.age >= 78 || feito(s, 'medico'));
  }
  return true;
};
const prontas = AF.prontas = (G = B.G) => {
  const s = dono(); if (!s || G.prison || B.away() || G.dead) return [];
  if (!vivo(s)) return feito(s, 'caderno') || s.h.length < 3 ? [] : ['caderno'];
  if (longe(s)) return ['oi'];
  if (cabe('mudo', G, s) && !cabe('luto', G, s) && !cabe('medico', G, s)) return ['mudo']; if (s.h.some(e => e[1] === 'mudo' && e[0] === G.year)) return [];
  return Object.keys(X.C).filter(id => cabe(id, G, s)).sort((p, q) => { const v = i => (i === 'luto' ? -2 : i === 'medico' ? -1 : X.C[i].ate); return v(p) - v(q); }).slice(0, 2);
};

// AS CENAS: uma pergunta, o que você faz, o que você diz. Só guarda no fim: largar no meio não perde nada
const linha = (t, h, c = 'good', dica) => { const G = B.G; B.log(t, c, dica); const b = G.log[G.log.length - 1], i = b && b.items[b.items.length - 1]; if (i && i.t === t && h) i.h = h; return i; };
const fecha = (s, id, a, b, t, d, own, diz) => {
  if (B.frescor && B.frescor.anota) B.frescor.anota('afc:' + id);
  const G = B.G, e = [G.year, id, a, b == null ? 0 : b]; if (own) e.push(own); s.h.push(e); s.u = G.year; const k = kid(s); if (k) B.bond(k, d == null ? 6 : d);
  B.stat('hap', d < 0 ? -2 : 4); B.stat('karma', d < 0 ? 0 : 1); linha(diz || t, T(cv(s, id).t, s).replace(/\?$/, ''), d < 0 ? 'bad' : 'good');
  return { t, c: d < 0 ? 'bad' : 'good', nolog: 1, av: k && k.alive ? k : undefined };
};
const escreve = () => DOM && !mudo() && !!(UI() && UI().ask);
// o que você diz: três frases da cena e, se quiser, as suas palavras
const fala = (s, id, a, antes, qf, F, d, fim) => {
  const c = cv(s, id), k = kid(s), vai = (b, own) => { const f = own ? null : F[b]; if (f && f[3]) marca(s, f[3]); return fecha(s, id, a, own ? 9 : b, [own ? T(um(s, id + own.length, ['{Ele|Ela} ficou olhando para você e repetiu baixinho, para decorar.', '{Ele|Ela} mexeu a boca, como quem anota sem lápis.', '{Ele|Ela} fez que sim com a cabeça, bem devagar.']), s) : T(f[1], s), fim].filter(Boolean).join(' '), d, own, antes || undefined); };
  const L = mistura(s, id + 'f', F.map((x, i) => i)).slice(0, 3), ch = L.map(i => ({ t: T(F[i][0], s), fx: () => vai(i) }));
  const eu = { av: k, title: T(c.t, s), text: [antes, T(qf, s)].filter(Boolean).join(' '), choices: ch };
  if (escreve()) ch.push({ t: 'Dizer com as suas palavras', fx: async () => { const v = await UI().ask(T(c.t, s), T(qf, s), '', { max: 70, icon: '💬', ok: 'Dizer', placeholder: 'O que você diz?' }); const t = v && String(v).replace(/[“”"%{}<>~[\]]/g, '').trim(); return t ? vai(9, t) : { nolog: 1, next: eu }; } });
  return eu;
};
const preco = v => B.price(v), valor = s => preco(B.rico() ? 25000 : 4000);
const presente = s => {
  const c = cv(s, 'presente'), K = mistura(s, 'pr', Object.keys(X.P)), barato = K.find(i => X.P[i].c <= 110), L = K.slice(0, 3); if (!L.includes(barato)) L[2] = barato;
  const dar = i => { const P = X.P[i], v = preco(P.c); B.pay(v); s.pr = i; return { nolog: 1, next: fala(s, 'presente', i, T(P.a, s), c.qf, c.f, 7) }; };
  return { av: kid(s), title: T(c.t, s), text: T(X.J[s.j].v + ' ' + c.q, s), choices: L.map(i => ({ t: B.cap(X.P[i].n), sub: B.fmt(preco(X.P[i].c)), cond: () => B.canPay(preco(X.P[i].c)), fx: () => dar(i) })).concat({ t: c.nada[0], sub: 'de graça', fx: () => fecha(s, 'presente', 'nada', 0, T(c.nada[1], s), 8) }) };
};
const ensina = s => {
  const c = X.C.ensina, L = mistura(s, 'le', Object.keys(X.L)).slice(0, 4);
  const lic = i => { const l = X.L[i]; return { av: kid(s), title: B.cap(l.v), text: T(c.q2, Object.assign({}, s, { e: i, k: 0 })), choices: l.k.map((x, n) => ({ t: x[0], fx: () => { s.e = i; s.k = n; assobia(s); return fecha(s, 'ensina', i, n, T(`${l.a} ${c.fim}`, s), 10); } })).concat({ t: 'Pensar em outra coisa', fx: () => ({ nolog: 1, next: ensina(s) }) }) }; };
  return { av: kid(s), title: T(c.t, s), text: T(c.q, s), choices: L.map(i => ({ t: X.L[i].i + ' ' + B.cap(X.L[i].v), sub: T(X.L[i].s, s), fx: () => ({ nolog: 1, next: lic(i) }) })) };
};
const noite = s => { const c = X.C.noite, r = s.vr = s.vr || {}, i = r.nq = r.nq == null ? (B.fresco ? B.fresco('af_nq', c.p.map((x, n) => n)) : Math.floor(rn(s, 'nq') * c.p.length)) : r.nq, q = c.p[i]; return fala(s, 'noite', i, '', c.q + q[0], q[1], 9); };
const casal = s => { if (!s.c) { const g = rn(s, 'cg') < 0.12 ? s.g : s.g === 'f' ? 'm' : 'f'; s.c = [B.freshName(g, s.ct || B.G.country), g]; } return s.c; };
// o começo próprio de cada cena
const ANTES = { segredo: s => T(X.J[s.j].s, s), versao: s => `“${T(X.J[s.j].r[0], s)}”`, volta: s => T(X.L[s.e].z, s), medico: s => um(s, 'dor', X.C.medico.dor) };
const cena = AF.cena = id => {
  const G = B.G, s = S(G), k = kid(s); if (!s) return null;
  if (id === 'presente') return presente(s); if (id === 'ensina') return ensina(s); if (id === 'noite') return noite(s);
  if (id === 'oi' || id === 'nao') { const c = cx(id), u = T('%u', s), v2 = id === 'oi' && s.h.some(e => e[1] === 'oi'); return { icon: c.ic, av: id === 'oi' ? k : undefined, title: T(c.t, s), text: T(v2 ? c.q2 : c.q, s), choices: c.o.map((o, i) => [o, i]).filter(x => (x[1] > 2) === v2).map(([o, i]) => ({ t: T(o[0], s), fx: () => { if (id === 'nao') { comeca(s); marca(s, 'tarde'); } return Object.assign(fecha(s, id === 'nao' ? 'NAO' : 'oi', i, id === 'oi' ? u : 0, T(o[1], s, { u }), o[3]), { av: kid(s) }); } })) }; }
  if (id === 'casa') casal(s);
  const c = cv(s, id), J = X.J[s.j], L = s.e && X.L[s.e], morta = !k || !k.alive;
  if (id === 'caderno') return { av: k, title: morta ? `O caderno de ${s.n}` : T(c.t, s), text: morta ? T(`Era um caderno de capa verde, com o elástico frouxo. Estava na gaveta d{ele|ela}. ${paisVivos(s) ? '“Acho que é seu”, disse %P.' : 'Veio pelo correio, com o seu nome.'}`, s) : T(c.q, s), choices: [{ t: 'Abrir', fx: () => { AF._abre = 1; } }] };
  const v = valor(s), o$ = { $: B.fmt(v), '#': T(J.d[0], s) }, q = id === 'corrige' ? um(s, 'co', c.q2) : id === 'medico' ? `${tem(s, 'ch') ? 'Você ouviu a chave na porta. Era %N, com a cópia que você deu há muitos anos. ' : 'A campainha tocou às sete e dez. Era %N. '}${c.q}` : c.q;
  const fim = id === 'medico' ? [L && T(L.h, s), !B.kids().length && T('No formulário, em “parente responsável”, {ele|ela} pôs o próprio nome. Em “grau de parentesco”, escreveu “sim”.', s)].filter(Boolean).join(' ') : id === 'plano' ? T(J.p, s) + (B.rico() ? T(' Você podia pagar o exame cem vezes. %N disse que não era essa a questão.', s) : '') : '';
  if (id === 'casa' || id === 'medico' || id === 'volta') assobia(s);
  return { av: k, title: T(c.t, s), text: T(q, s, o$) + (ANTES[id] ? ANTES[id](s) : ''), choices: c.o.map((o, i) => ({
    t: T(o[0], s), sub: id === 'grana' && i < 2 ? B.fmt(v) : undefined, cond: () => (id !== 'grana' || i > 1 || B.canPay(v)) && !(o[4] === 'pais' && G.country !== s.ct),
    fx: () => {
      if (id === 'grana') { if (i < 2) B.pay(v); s.m = [G.year, i, i < 2 ? v : 0]; }
      if (id === 'medico') B.stat('hea', 5);
      let t = id === 'versao' && i === 1 ? T(J.r[1], s) + T(' ~Ele|Ela~ ouviu até o fim e disse que preferia a outra.', s) : T(o[1], s);
      if (id === 'escola' && !c.sj) t += ' ' + T(J.e, s);
      if (id === 'casa') { casada(s); t = [T(um(s, 'w', [J.w, L && L.w].filter(Boolean)), s), t].filter(Boolean).join(' '); }
      if (c.f) return { nolog: 1, next: fala(s, id, i, t, id === 'segredo' && i === 1 ? c.q3 : c.qf, c.f, o[3]) };
      return fecha(s, id, i, 0, [t, fim].filter(Boolean).join(' '), o[3], '', id === 'plano' ? T(J.p, s) : id === 'volta' ? T(L.z, s) : id === 'corrige' ? T(q, s) + ' ' + t : t);
    } })) };
};
const paisVivos = s => { const p = s.p && B.npc(s.p); return !!(p && p.alive); };
const casada = s => { const k = kid(s); marca(s, 'casada'); marca(s, 'cy', B.G.year); if (k) k.married = true; };
const abre = AF.abre = async id => {
  const G = B.G; if (!G || G.dead || !dono() && id !== 'nao') return; if (id !== 'caderno' && !B.limit('af_cena', 2)) { UI().toast('Por este ano, chega. Até criança enjoa.', '🧸'); return; }
  AF._abre = 0; const d = cena(id); if (!d) return; await UI().modal(d); if (B.G !== G) return;
  const s = S(G); if (id === 'caderno' && AF._abre) { if (!feito(s, 'caderno')) { s.h.push([G.year, 'caderno', 0, 0]); B.stat('hap', 12); B.memory(`Leu o caderno em que ${s.n} anotava tudo`, '📓', s.id); linha(T('%N anotava tudo o que você dizia, desde pequen{o|a}, com data. São %n frases. Você lembrava de quatro.', s), 'O caderno', 'good big'); } UI().push(caderno); }
  UI().render(); UI().refresh(); if (B.save) B.save(); if (UI().pump) UI().pump();
};

// O ANO
const cartao = (s, t, c, e) => linha(T(t, s), '', c || '', e && { e });
B.on('year', G => {
  const s = S(G); if (!s || G.dead) return;
  if (s.of && !s.ok) { // você se ofereceu: no ano seguinte, a pergunta vem
    if (G.year > s.y && AF.pode(G)) { const e = B.EVENTS.find(x => x.id === 'rl_padrinho_batismo'), p = B.npc(s.of); if (!p || !p.alive || G.year - s.y > 3) { if (s.o) G.af = { o: s.o }; else delete G.af; } else if (e && G.me.age <= 54 && G.year - s.y >= 1 + (hash(s.of) & 1)) B.fireEvent(e); } return;
  }
  if (!s.ok) return; const a = idade(s), P = s.p && B.npc(s.p);
  if (P) s.pn = P.first;
  if (s.ok === 2) {
    if (!P || !P.alive || G.prison || B.away()) return;
    if (a === 1) cartao(s, '%P perguntou se você já pensou. Você disse que está quase. %N já senta {sozinho|sozinha}.');
    else if (a >= 2) { comeca(s); s.h.push([G.year, 'X', 'sim']); cartao(s, '%P parou de perguntar e começou a apresentar você como <padrinho|madrinha> de %N. Você procurou uma brecha e não achou.', 'good'); } return;
  }
  if (s.ok === 3) { if (a === 9 && P && P.alive && !G.prison && !B.away() && !G.npcs.some(n => n.rel === 'sobrinho' && n.alive && n.first === s.n)) aviso(G, s, 'nao', X.NAO.n); return; }
  const k = kid(s); if (!k) { s.ok = 0; return; } s.n = k.first;
  if (!k.alive) { if (!tem(s, 'mor')) { marca(s, 'mor'); if (s.h.length >= 3) cartao(s, paisVivos(s) ? '%P trouxe um caderno verde que estava na gaveta de %N. “Acho que é seu”, disse.' : 'Chegou pelo correio um caderno verde que era de %N. No envelope, o seu nome.', 'bad'); } return; }
  // a vida dela
  // aviso que ficou esperando vaga no diário e já perdeu a hora não sai mais
  if (G.di && G.di.f) G.di.f = G.di.f.filter(x => !x.af || (x.af === 'liga' ? G.year - s.u > 5 : prontas(G).includes(x.af)));
  if (a === 21 && s.pr) { const P0 = X.P[s.pr], r = rn(s, 'job') < 0.55 ? P0.s : P0.x; k.job = r[0][s.g === 'f' ? 1 : 0]; cartao(s, r[1], 'good'); }
  if (s.m && G.year === s.m[0] + 3 && s.m[1] !== 2) { const bom = rn(s, 'mm') < 0.65 || s.m[1] === 3, v = Math.round(s.m[2] * 1.15); let t = T(X.J[s.j].d[bom ? 1 : 2], s); if (s.m[1] === 0) { if (bom) { B.money(v); t += ` Devolveu ${B.fmt(v)}, contando os juros, e quis recibo.`; } else t += ' No dinheiro ninguém fala. Todo domingo aparece um bolo.'; } linha(t, '', bom ? 'good' : ''); }
  if (a === X.C.casa.ate + 1 && !tem(s, 'casada') && rn(s, 'cs') < 0.7) { casal(s); casada(s); s.h.push([G.year, 'X', 'casa']); cartao(s, '%N casou com %C. Você soube pela foto.'); }
  if (!s.f && a >= 25 && (tem(s, 'casada') ? G.year - s.x.cy >= 1 + Math.floor(rn(s, 'fy') * 4) : a === 37) && rn(s, 'fi') < 0.85) { const g = rn(s, 'fg') < 0.5 ? 'm' : 'f'; s.f = [B.freshName(g, G.country), g, G.year]; cartao(s, longe(s) ? 'Você viu numa foto que %N tem ~um filho|uma filha~.' : `%N teve ~um filho|uma filha~: %F. Mandou a foto para você antes de mandar para %P.`, 'good', 2); }
  // o que {ele|ela} deixou de ter para contar
  for (const id of ['presente', 'escola', 'noite', 'segredo']) if (a === X.C[id].ate + 1 && !feito(s, id) && !fora(s, id) && (id !== 'noite' && id !== 'escola' || !feito(s, id === 'noite' ? 'escola' : 'noite')) && (id !== 'presente' && id !== 'noite' || G.country === s.ct) && s.y < G.year - 2 && !tem(s, 'tarde')) s.h.push([G.year, 'X', id]); // com oceano no meio, ninguém fica na janela esperando
  if (longe(s) && !tem(s, 'branco')) { marca(s, 'branco'); s.h.push([G.year, 'X', 'mudo']); }
  fato(G, s, a);
  if (G.prison || B.away()) return;
  if (a >= 13 && a <= 17 && s.e && !tem(s, 't') && rn(s, 'ty') < (a - 12) / 5) { marca(s, 't'); return cartao(s, X.L[s.e].t, '', 1); }
  s.ns = s.ns || []; const id = prontas(G)[0]; if (a >= 14 && id !== 'mudo' && G.year - s.u === 5) return aviso(G, s, 'liga', Math.max(s.nd || 0, s.f ? s.f[2] || 0 : 0, s.m ? s.m[0] + 3 : 0) > s.u ? B.freshPick('af_cincom', X.CINCOM) : B.freshPick('af_cinco', X.CINCO));
  if (!id || s.ns.includes(id) || (s.nd && G.year - s.nd < 4 && id !== 'luto')) return;
  if (!tocou(s) && s.ns.length >= 3 && id !== 'oi') return; // quem não quis brincar não é cutucado
  aviso(G, s, id, cv(s, id).n);
}, 88);
// a linha do diário que abre a cena com um toque (vale até a virada do ano)
const aviso = (G, s, id, t) => { const i = cartao(s, t, '', 1); if (i) { i.k = 'af'; i.af = id; } s.nd = G.year; (s.ns = s.ns || []).push(id); };
B.on('year', G => { if (S(G)) for (const b of G.log.slice(-4)) for (const i of b.items) if (i.k === 'af') { delete i.k; delete i.af; } }, 2);
const fato = (G, s, a) => {
  if (a < 5 || s.h.filter(e => e[1] === 'F').length >= 7) return; const x = s.x, c = G.career || {}, sp = B.spouse(), filhos = B.allNpcs('filho').length;
  const L = [['preso', !!G.prison], ['fama', (G.fame || 0) >= 45], ['pol', !!(c.pol && c.pol.office)], ['fora', G.country !== s.ct && !G.prison && !B.away()], ['filho', filhos > (x.fi || 0)], ['casou', !!sp], ['rico', B.rico()]];
  const f = L.find(([k, v]) => v && !x[k]); if (!f) return;
  x[f[0]] = 1; if (G.year - (s.u || s.y) < LONGE && !(f[0] === 'casou' && G.country !== s.ct)) s.h.push([G.year, 'F', f[0], a < 13 ? 0 : 1]);
};
// dois dos encontros vêm sozinhos, e só para quem já entrou na vida dela
const vem = (id, min, max, dx) => B.ev({ id: 'af_' + id, min, max, p: 0.6, icon: X.C[id].ic, dx, title: () => T(cv(S(), id).t, S()), cond: G => { const s = dono(); return !!s && tocou(s) && !longe(s) && G.year !== s.nd && !(G.yr.acts && G.yr.acts.af_cena) && prontas(G).includes(id); },
  setup: () => { const s = dono(), k = kid(s); return k ? { k, d: cena(id) } : null; }, text: (G, c) => c.d.text,
  choices: [0, 1, 2].map(i => ({ t: (G, c) => (c.d.choices ? c.d : cena(id)).choices[i].t, fx: () => { B.limit('af_cena', 2); return cena(id).choices[i].fx(); } })) });
vem('segredo', 30, 72, 'O segredo'); vem('medico', 65, 100, 'A consulta');

// O CADERNO
const TROCA = [[/ss/, 'ç'], [/ss/, 's'], [/ç/, 's'], [/ch/, 'x'], [/x/, 'ch'], [/lh/, 'li'], [/rr/, 'r'], [/ou$/, 'o'], [/ei(?=[rjx])/, 'e'], [/([aeiou])s(?=[aeiou])/, '$1z'], [/z/, 's'], [/^h/, ''], [/^H/, ''], [/c(?=[ei])/, 's'], [/gu(?=[ei])/, 'g'], [/qu(?=[ei])/, 'q'], [/[^c]o$/, m => m[0] + 'u'], [/e$/, 'i'], [/l$/, 'u'], [/m(?=[pb])/, 'n'], [/[áàâã]/, 'a'], [/[éê]/, 'e'], [/[óôõ]/, 'o'], [/í/, 'i'], [/ú/, 'u']];
const erra = AF.erra = (t, a, sd, nomes) => {
  if (a >= 14 || a < 5) return t; const p = a < 8 ? 0.5 : a < 9 ? 0.36 : a < 11 ? 0.2 : 0.08; let i = 0;
  return t.replace(/\p{L}+/gu, w => { const h = hash(sd + '|' + ++i); if (w.length < 3 || nomes.includes(w) || w === w.toUpperCase() || (h % 1000) / 1000 > p) return w; const L = TROCA.filter(r => r[0].test(w)); if (!L.length) return w; const r = L[(h >>> 10) % L.length], v = w.replace(r[0], r[1]); return /^\p{Lu}/u.test(w) ? B.cap(v) : v; });
};
// uma anotação: o que está escrito, com a letra daquela idade
const nota = (s, e) => {
  const [y, id, a, b, own] = e, o = { y }, pt = /[.!?…]$/.test(own || '') ? '' : '.', eu = `%O falou: “${own}”${pt}`, c = X.C[id] && cv(s, id), f = own ? '' : c && c.f && c.f[b] ? c.f[b][2] : ''; let t = '';
  if (id === 'F') t = (X.F[a] || [])[b] || ''; else if (id === 'X') { const L = X.FALTA[a]; t = L ? um(s, 'x' + a, L) : ''; }
  else if (id === 'presente') t = a === 'nada' ? c.nada[2] + '.' : `Ganhei ${X.P[a].l}. ${own ? `No cartão está escrito: ${own}${pt}` : f}`;
  else if (id === 'ensina') t = X.L[a].l; else if (id === 'noite') t = own ? `Perguntei uma coisa difícil de noite. ${eu}` : c.p[a][1][b][2];
  else if (id === 'oi') { o.u = b; t = X.OI.o[a][2]; } else if (id === 'NAO') t = X.NAO.o[a][2];
  else if (id === 'grana') { o.$ = s.m && s.m[2] ? B.fmt(s.m[2]) : 'dinheiro'; t = c.o[a][2]; }
  else if (id === 'eu') t = own; else if (c && c.o) t = [c.o[a][2], own ? eu : f].filter(Boolean).join(' ');
  if (!t) return null; const i = idade(s, y); if (id !== 'eu') t = T(t, s, o); const nomes = [s.n, s.pn, s.c && s.c[0], s.f && s.f[0]].filter(Boolean), h = hash(s.n + y + id), niver = id === 'presente' || (id === 'X' && a === 'presente'), hb = hash(s.n + s.b), q = niver ? hb : h;
  return { y, id, i, own: id === 'eu', q: [1 + (q >>> 6) % 12, 1 + q % 28], t: id === 'eu' ? t : erra(t, i, s.n + y + id, nomes), branco: id === 'X' && a === 'mudo' };
};
const RIS = { presente: 'M8 18h24v16H8zM6 12h28v7H6zM20 12v22M20 12c-9-1-10-9-4-8 3 .500 4 5 4 8 1-3 2-8 5-8 5 0 4 8-5 8', escola: 'M9 16q0-9 11-9t11 9v18H9zM14 34V24h12v10M15 8q0-4 5-4t5 4', noite: 'M27 6a15 15 0 1 0 8 21A13 13 0 0 1 27 6zM10 6l1 3 3 1-3 1-1 3-1-3-3-1 3-1z', segredo: 'M20 34S5 25 7 14c2-8 11-7 13-1 2-6 11-7 13 1 2 11-13 20-13 20z', casa: 'M14 24a8 8 0 1 0 .1 0M26 24a8 8 0 1 0 .1 0M17 8l3 4 3-4', medico: 'M16 6h8v10h10v8H24v10h-8V24H6v-8h10z', ensina: 'M20 4l4 10 11 1-8 7 3 11-10-6-10 6 3-11-8-7 11-1z', F: 'M20 12a8 8 0 1 0 .1 0M20 2v6M20 32v6M2 20h6M32 20h6M7 7l5 5M28 28l5 5M33 7l-5 5M12 28l-5 5' };
const risco = (s, n) => { const k = n.id === 'NAO' ? 'casa' : n.id === 'X' ? '' : RIS[n.id] ? n.id : ''; return k && n.i < 17 ? `<svg class="af-ri" viewBox="0 0 40 40" aria-hidden="true"><path d="${RIS[k]}" fill="none" stroke="${['#e0483e', '#2f6fd6', '#2e9e5b', '#c77400', '#8e4fc7'][hash(s.n + n.y) % 5]}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>` : ''; };
const ultima = (s, G) => { const x = s.x, eu = G.dead || s.dg; return !eu ? '' : x.gr ? 'gr' : x.vl ? 'vale' : x.ch ? 'ch' : longe(s) || x.branco ? 'branco' : s.e && s.f ? 'neto' : s.e ? 'licao' : 'conta'; };
const folhas = (s, G) => {
  const L = s.h.map(e => { try { return nota(s, e); } catch (er) { return null; } }).filter(Boolean), P = []; let at = null;
  // no mesmo ano, as datas andam para a frente
  for (const y of new Set(L.map(n => n.y))) { const M = L.filter(n => n.y === y), Q = M.map(n => n.q).sort((a, b) => a[0] - b[0] || a[1] - b[1]); M.forEach((n, i) => { n.d = `${Q[i][1]}/${Q[i][0]}/${y}`; }); }
  for (const n of L) { const w = n.t.length * (n.i < 9 ? 1.35 : 1); if (!at || at.w + w > (DOM && window.innerHeight < 700 ? 200 : 290) || at.L.length > 2 || n.branco) { at = { w: 0, L: [] }; P.push(at); } at.L.push(n); at.w += w + 50; if (n.branco) at.w = 999; }
  return P.map(p => p.L);
};
let PG = 0;
const pagina = (s, G, L, n) => {
  if (!n) return `<div class="af-capa"><div><b>${esc(erra(T('Coisas que %D fala', s), 6, s.n, []))}</b><span>${esc(T('Este caderno é de %N', s))}</span><small>não mexer</small></div></div>`;
  if (n > L.length) { const k = ultima(s, G), t = k ? T(X.FIM[k], s) : ''; return `<div class="af-pg af-ad"><p class="af-n"><i>${k ? 'a última' : ''}</i>${t ? esc(t) : '<em>O resto está em branco.</em>'}</p></div>`; }
  return `<div class="af-pg${L[n - 1][0].i < 9 ? ' af-cr' : L[n - 1][0].i < 17 ? ' af-jo' : ' af-ad'}">${L[n - 1].map(x => `${risco(s, x)}<p class="af-n${x.own ? ' af-eu' : ''}"><i>${x.d}${x.i < 5 ? ` · ditado, letra ${esc(T('%W', s, { y: x.y }))}` : x.own ? ' · letra sua' : ''}</i>${esc(x.t)}</p>`).join('')}</div>`;
};
const verCaderno = (s, G, fim, rec) => () => {
  const L = folhas(s, G), tot = L.length + 1; PG = Math.min(PG, tot);
  return { title: T('Coisas que %D fala', s), items: [{ html: `<div class="af-cad">${pagina(s, G, L, PG)}</div><div class="af-vira"><button type="button" class="btn" aria-label="Página anterior">‹</button><span aria-live="polite"></span><button type="button" class="btn primary" aria-label="Virar a página">Virar ›</button></div>` }].concat(rec ? { note: esc(rec) } : []).concat(fim && PG >= tot ? fim() : []), mount: el => {
    const c = el.querySelector('.af-cad'), sp = el.querySelector('.af-vira span'), [v, p] = el.querySelectorAll('.af-vira button'); if (!c) return;
    const poe = () => { sp.textContent = PG ? `${PG} de ${tot}` : 'capa'; v.disabled = !PG; p.disabled = PG >= tot; }, vira = d => { const n = B.clamp(PG + d, 0, tot); if (n === PG) return; const era = PG; PG = n; if (B.sfx) B.sfx('tap'); if (fim && (era === tot || n === tot)) { UI().refresh(); const q = document.querySelector('.af-vira .btn.primary'); if (q && !q.disabled) q.focus({ preventScroll: true }); return; } c.innerHTML = pagina(s, G, L, PG); c.classList.remove('af-vd'); void c.offsetWidth; c.classList.add('af-vd'); poe(); };
    v.onclick = () => vira(-1); p.onclick = () => vira(1); let x0 = null; c.addEventListener('pointerdown', e => { x0 = e.clientX; }); c.addEventListener('pointerup', e => { const d = x0 == null ? 0 : e.clientX - x0; x0 = null; if (Math.abs(d) > 36) vira(d < 0 ? 1 : -1); else if (Math.abs(d) < 8) vira(1); }); c.addEventListener('pointercancel', () => { x0 = null; }); poe();
  } };
};
const assina = async t => { const s = dono(), G = B.G; if (!s || s.h.some(e => e[1] === 'eu')) return; let v = t; if (!v) { v = await UI().ask('Uma linha sua', T('%N deixou você escrever no fim. Uma linha só.', s), '', { max: 90, icon: '✏️', ok: 'Escrever' }); v = v && String(v).replace(/[“”"%{}<>~[\]]/g, '').trim(); if (!v || B.G !== G) return; } s.h.push([G.year, 'eu', 0, 0, v]); B.stat('hap', 5); PG = folhas(s, G).length; UI().toast(T('%N leu, fechou o caderno e pediu a data. Você pôs a data.', s), '✏️'); UI().refresh(); if (B.save) B.save(); };
const caderno = () => { const s = S(), G = B.G; return verCaderno(s, G, () => (s.h.some(e => e[1] === 'eu') || !vivo(s) || !feito(s, 'caderno') ? [] : [{ h: 'A última folha é sua' }, escreve() && { icon: '✏️', t: 'Escrever uma linha', s: T('%N emprestou a caneta', s), fn: () => assina() }, ...X.LINHA.map(t => ({ icon: '💬', t: `“${t}”`, fn: () => assina(t) }))].filter(Boolean)))(); };

// A TELA
// o desenho na geladeira: {ele|ela} desenhou vocês, com a mão que tinha naquela idade
const desenho = s => {
  const a = B.clamp(idade(s), 3, 14), G = B.G, k = kid(s), n = a < 5 ? 3 : a < 8 ? 1.8 : a < 11 ? 1 : 0.4; let i = 0;
  const an = Math.max(0, idade(s) - 14), cor = p => { try { return B.av.look(Object.assign({}, p, { age: Math.max(3, (p.age || 0) - an) }), {}).cor; } catch (e) { return '#4a3426'; } }, z = v => (v + (rn(s, 'd' + ++i + (a < 6 ? 0 : a < 10 ? 1 : 2)) - 0.5) * 2 * n).toFixed(1), W = 2.4;
  const risca = (d, c, w) => `<path d="${d}" stroke="${c}" stroke-width="${w || W}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const gente = (x, h, c, cab, comp) => {
    const y = 104 - h, r = a < 6 ? h * 0.27 : h * 0.17, t = y + r * 2, m = a < 5 ? t : t + h * 0.34; let o = risca(`M${z(x)} ${z(y)}C${z(x + r * 1.3)} ${z(y)} ${z(x + r * 1.3)} ${z(t)} ${z(x)} ${z(t)}S${z(x - r * 1.3)} ${z(y)} ${z(x)} ${z(y)}`, '#3a3340');
    o += risca(`M${z(x - r * 0.4)} ${z(y + r * 0.8)}v1.500M${z(x + r * 0.4)} ${z(y + r * 0.8)}v1.500`, '#3a3340', 3.2) + risca(`M${z(x - r * 0.5)} ${z(y + r * 1.35)}Q${z(x)} ${z(y + r * 1.8)} ${z(x + r * 0.5)} ${z(y + r * 1.3)}`, '#e0483e');
    for (let j = -3; j <= 3; j++) o += risca(`M${z(x + j * r * 0.28)} ${z(y + Math.abs(j) * 0.9)}q${z(j * 1.2)} -4 ${z(j * 1.6)} ${comp && (a < 6 || Math.abs(j) > 1) ? z(r * 1.7) : z(-3)}`, cab, 2.8);
    if (a >= 5) o += risca(`M${z(x)} ${z(t)}L${z(x - h * 0.15)} ${z(m)}L${z(x + h * 0.15)} ${z(m)}Z`, c, 3) + risca(`M${z(x)} ${z(t + h * 0.1)}L${z(x - h * 0.24)} ${z(t + h * 0.2)}M${z(x)} ${z(t + h * 0.1)}L${z(x + h * 0.24)} ${z(t + h * 0.2)}`, '#3a3340');
    return o + risca(`M${z(x - 4)} ${z(m)}L${z(x - 5)} ${z(104)}M${z(x + 4)} ${z(m)}L${z(x + 5)} ${z(104)}`, '#3a3340');
  };
  let o = risca(`M${z(12)} ${z(8)}q8 5 1 12q-9 1 -9 -8M${z(28)} ${z(12)}l7 -1M${z(22)} ${z(24)}l5 5M${z(9)} ${z(28)}l0 7`, '#f2a900', 3) + risca(`M4 ${z(106)}Q60 ${z(101)} 110 ${z(106)}T196 ${z(104)}`, '#3a9e52', 3.4);
  o += gente(68, 66, '#2f6fd6', cor(G.me), G.me.g === 'f') + gente(126, 30 + a * 2, '#8e4fc7', cor(k || {}), s.g === 'f');
  if (s.e) { const l = { assobiar: 'M92 30v12q-5 1-5 4t5 2 4-5V32l8-2v10q-5 1-5 4t5 2 4-5V26z', bicicleta: 'M158 92a9 9 0 1 0 .1 0M184 92a9 9 0 1 0 .1 0M158 100l10-14h12l4 14M168 86l4 14 8-14M165 82h6' }[s.e]; if (l) o += risca(l, '#c77400', 2.6); }
  const d = eu => (eu === 'f' ? 'DINDA' : 'DINDO');
  return `<div class="af-gel${an > 5 ? ' af-vel' : ''}"><svg viewBox="0 0 200 124" role="img" aria-label="${esc(T('Desenho de %N: você e {ele|ela}, de mãos quase dadas', s))}">${o}<text x="68" y="${118 + n}" text-anchor="middle" transform="rotate(${(-n).toFixed(1)} 68 118)">${a < 7 ? d(G.me.g).replace('N', 'И') : d(G.me.g)}</text><text x="126" y="118" text-anchor="middle" transform="rotate(${n.toFixed(1)} 126 118)">${esc(a < 6 ? 'EU' : s.n)}</text></svg></div>`;
};
const nomeTela = s => (s.g === 'f' ? 'Sua afilhada' : 'Seu afilhado');
const ligar = s => { const G = B.G, k = kid(s), a = idade(s); if (!B.limit('af_liga', 1)) return { t: 'Vocês já se falaram este ano. Deixa assunto para o outro.', icon: '📞' };
  const f = a < 12 ? 'c' : a < 18 ? 't' : G.me.age >= 66 ? 'v' : 'a', L = X.LIGA[f], t = T(B.freshPick('af_l' + f, L), s); s.u = G.year; B.bond(k, 4); B.stat('hap', 2); return { t, av: k, c: 'good' }; };
const rotulo = (s, e) => { const [y, id, a, b, own] = e, c = cv(s, id); if (/^(F|X|eu|caderno)$/.test(id)) return null; const i = id === 'ensina' ? X.L[a].i : c.ic;
  const t = id === 'presente' ? (a === 'nada' ? 'Você foi o presente' : B.cap(X.P[a].n)) : id === 'ensina' ? B.cap(X.L[a].v) : T(c.t, s);
  const f = own ? `“${own}”` : id === 'noite' ? c.p[a][1][b][0] : id === 'ensina' ? `“${X.L[a].k[b][1]}”` : c && c.f && c.f[b] && !(id === 'presente' && a === 'nada') ? c.f[b][0] : c && c.o ? c.o[a][0] : ''; return { icon: i, t, s: `${y} · ${T(f, s)}` }; };
const tela = AF.tela = () => {
  const G = B.G, s = S(G); if (!s || !s.ok) return oferecer(); if (s.ok === 2) return { title: 'O convite', items: [{ note: T('%P ainda espera a resposta. %N também, do jeito d{ele|ela}.', s) }] }; if (s.ok === 3) return { title: 'Ficou o convite', items: [{ note: T('%N abre a porta se você tocar a campainha.', s) }, { icon: X.NAO.ic, t: 'Ir até lá', s: T(X.NAO.s, s), go: true, fn: () => abre('nao') }] };
  const k = kid(s), v = k && k.alive, R = prontas(G), it = [], J = X.J[s.j], ho = s.h.map(e => { try { return rotulo(s, e); } catch (er) { return null; } }).filter(Boolean).reverse();
  if (v && idade(s) >= 3) it.push({ html: desenho(s) });
  it.push({ html: `<p class="af-q"><b>${esc(s.n)}</b> ${v ? `${esc(B.anos(k.age))} · ${esc(T(J.n, s))}${k.job && k.age >= 18 ? ' · ' + esc(k.job.toLowerCase()) : ''}` : 'faz falta'}</p>` });
  if (R.length) it.push({ h: 'Agora' }, ...R.map(id => { const c = cv(s, id); if (id === 'casa') casal(s); return { icon: c.ic, t: T(c.t, s), s: T(c.s, s), go: true, hot: true, fn: () => abre(id) }; }));
  else if (v) it.push({ note: esc(T(idade(s) < 1 ? '%N ainda não anda. Por enquanto, o seu trabalho é segurar a cabeça.' : idade(s) < 14 ? 'Nada marcado este ano. %N está crescendo sem ajuda.' : 'Nada marcado este ano. Dá para ligar sem motivo.', s)) });
  if (v && idade(s) >= 5 && !longe(s)) it.push({ icon: '📞', t: 'Ligar para saber da vida', s: B.used('af_liga') ? 'Já se falaram este ano' : 'Sem assunto mesmo', fn: () => UI().act(() => ligar(s)) });
  if (feito(s, 'caderno')) it.push({ icon: '📓', t: T('Coisas que %D fala', s), s: 'O caderno está com você', go: true, fn: () => { PG = 0; UI().push(caderno); } });
  if (ho.length) it.push({ h: 'O que já foi' }, ...ho.map(x => Object.assign(x, { cls: 'slim' })));
  if (k) it.push({ av: k, t: 'Ver a ficha', s: B.relName(k), go: true, fn: () => UI().push(() => B.sys.people.viewPerson(k.id)) });
  return { title: nomeTela(s), items: it };
};
// ninguém pediu? Dá para se oferecer
const oferecer = () => {
  const G = B.G, L = B.npcs(AMIGO).filter(p => p.age >= 20 && p.age <= 45 && daqui(p)).sort((a, b) => (b.bond || 0) - (a.bond || 0)).slice(0, 6), s = S(G), of = s && s.of && B.npc(s.of), o = B.g('padrinho', 'madrinha');
  if (of) return { title: `Ser ${o}`, items: [{ note: esc(`O recado está dado. ${B.first(of)} disse que avisa quando for a hora.`) }] };
  const de = p => ({ av: p, t: B.name(p), s: `${B.relName(p)} · ${B.anos(p.age)}` });
  return { title: `Ser ${o}`, items: [{ note: fl(G) ? 'A criança que você apadrinhou há muito tempo mudou de cidade e manda figurinha no Natal. Cabe mais uma.' : 'Ninguém pediu ainda. Dá para se oferecer: é meio feio e costuma funcionar.' },
    ...(L.length ? [{ h: 'Ainda não nasceu' }, ...L.map(p => Object.assign(de(p), { fn: () => UI().act(() => { const v = S(G) || {}; G.af = Object.assign(v.o ? { o: v.o } : {}, { of: p.id, y: G.year }); B.bond(p, 3); UI().back(); return { t: `Você se ofereceu para ${o} de um filho de ${B.first(p)}. ${p.rel === 'irmao' && G.npcs.some(n => n.rel === 'sobrinho' && (n.ofSib ? n.ofSib === p.id : n.parentId === p.id || B.npcs('irmao').length < 2)) ? `${B.first(p)} disse que os de agora já têm ${o}, e que o próximo é seu` : `${B.first(p)} não tem filho`}. “Fica anotado”, disse, e anotou mesmo.`, icon: '📝', c: 'good' }; }) }))] : [{ empty: 'Falta gente. Faça amigos primeiro.' }])] };
};
const fl = G => (G.flags && G.flags.rl_afilhados) || 0;
B.addMenu('acts', { id: 'af_menu', order: 45, min: 8, grupo: 'gente', busca: 'afilhado afilhada padrinho madrinha dindo dinda compadre comadre criança caderno',
  cond: G => { const s = S(G); if (s && s.ok) return s.ok === 1 || s.ok === 3 && (idade(s) >= 9 && idade(s) <= 17 && !!(B.npc(s.p) || {}).alive); return G.me.age >= 20 && G.me.age <= 50 && AF.pode(G); },
  item: G => { const s = S(G), go = { go: true, fn: () => { PG = 0; UI().push(tela); } }; if (!s || !s.ok) return Object.assign(go, { icon: '🧸', t: `Ser ${B.g('padrinho', 'madrinha')} de alguém`, s: s && s.of ? 'O recado está dado' : 'Ninguém pediu ainda' }); if (s.ok === 3) return Object.assign(go, { icon: '🚪', t: X.NAO.t, s: T(X.NAO.s, s) });
    const R = prontas(G), k = kid(s), v = k && k.alive; if (R[0] === 'casa') casal(s); return Object.assign(go, { icon: v ? '🧸' : '📓', t: v ? `${s.n}, ${nomeTela(s).toLowerCase()}` : `O que ficou de ${s.n}`, s: R.length ? T(cx(R[0]).t, s) : v ? T(X.J[s.j].n, s) : 'Um caderno verde' }); } });
// na ficha da pessoa, logo no alto
const naFicha = (G, p) => { const s = S(G), R = prontas(G); if (!s || !p || !p.alive || G.prison || B.away() || G.me.age < 8) return null;
  if (s.o && p.id === s.o.id) return { icon: '📓', t: T('Coisas que %D fala', s.o), s: T('O caderno %Q', s.o), go: true, fn: () => { PG = 0; UI().push(heranca); } };
  return s.ok === 1 && p.id === s.id ? { icon: R[0] ? cx(R[0]).ic : '🧸', t: R[0] ? T(cv(s, R[0]).t, s) : 'Vocês', s: R[0] ? T(cv(s, R[0]).s, s) : 'O que já foi e o que vem', go: true, hot: !!R[0], fn: () => { PG = 0; UI().push(tela); } } : null; };
{ const PE = B.sys.people, a0 = PE.actionsFor; PE.actionsFor = function (p) { const L = a0.apply(this, arguments), i = naFicha(B.G, p); if (i && Array.isArray(L)) L.splice(L[0] && L[0].h ? 1 : 0, 0, i); return L; }; }
if (B.sys.descoberta && B.sys.descoberta.add) B.sys.descoberta.add({ id: 'af', de: ['acts', 'af_menu'], tela: /^(Seu afilhado|Sua afilhada|Ser padrinho|Ser madrinha)$/, ja: G => !!(G.af && (G.af.ok || G.af.of)), ok: G => (G.me.age >= 24 && G.me.age <= 46 && AF.pode(G) && B.npcs(AMIGO).some(p => p.age >= 20 && p.age <= 45 && (p.bond || 0) >= 50 && daqui(p)) ? (B.kids().length ? 1 : 3) : 0),
  t: [G => { const p = B.npcs(AMIGO).filter(x => x.age >= 20 && x.age <= 45 && x.bond >= 50 && daqui(x))[0]; return p ? `🧸 ${B.first(p)} perguntou se você leva jeito com criança. Perguntou olhando para o lado.` : ''; }] });

// NOMES, DESPEDIDA E A VIDA SEGUINTE
if (B.REL) B.REL.afilhado = 'Afilhada(o)';
const rn0 = B.relName;
B.relName = p => { if (!p || (p.rel !== 'afilhado' && !(p.af && p.rel === 'sobrinho'))) return rn0(p); const t = p.g === 'f' ? 'filhada' : 'filhado'; return p.rel === 'sobrinho' ? `${rn0(p)} e a${t}` : `A${t}${p.afDe ? (p.afDe === 'f' ? ' da sua mãe' : ' do seu pai') : ''}`; };
// na tela de morte, o caderno tem porta própria
if (B.PORTAS) B.PORTAS.push({ id: 'af', order: 24, icon: '📓', cond: G => { const s = S(G); return !!s && s.ok === 1 && s.h.length >= 3; }, t: G => T('Coisas que %D fala', S(G)), s: G => `O caderno de ${S(G).n}`,
  fn: G => { const s = S(G), k = kid(s); PG = 0; const v = verCaderno(s, G, null, T(!k || !k.alive ? '%N foi antes. O caderno ficou.' : feito(s, 'caderno') ? '%N trouxe o caderno de volta. Tinha uma página nova.' : 'No fim do velório, %N tirou da bolsa um caderno verde. Anotava o que você dizia desde pequen{o|a}. Você nunca soube.', s)); if (UI().sheetOpen()) UI().push(v); else UI().open(v); } });
const heranca = () => { const G = B.G, o = S(G).o, L = o.e && X.L[o.e]; return verCaderno(o, G, () => (L && !o.ap ? [{ h: 'No fim do caderno' }, { icon: L.i, t: `Aprender a ${L.v}`, s: T('Com %N, que guardou o segredo %Q', o), fn: () => UI().act(() => { o.ap = 1; B.stat('hap', 8); B.stat('int', 1); const k = B.npc(o.id); if (k) B.bond(k, 12); assobia(o); return { t: T(`%N ensinou você a %V numa tarde. O segredo é o mesmo: %k. Na hora de explicar, {ele|ela} fez uma cara que você conhecia %Q.`, o), av: k, c: 'good big' }; }) }] : []))(); };
B.on('newLife', (G, legacy, old) => {
  if (!legacy || !old || !old.af || old.af.ok !== 1) return; try {
    const s0 = old.af, p0 = old.npcs.find(p => p.id === s0.id); if (!p0 || !p0.alive || (s0.h || []).length < 3 || (p0.first === G.me.first && p0.av === G.me.av)) return;
    const o = JSON.parse(JSON.stringify(s0)); delete o.o; o.dg = old.me.g; G.af = { o }; let k = G.npcs.find(p => p.id === p0.id); if (!k) { k = Object.assign({}, p0, { rel: 'afilhado', bond: B.rand(45, 70) }); G.npcs.push(k); } delete k.af; k.afDe = o.dg;
    if (G.me.age >= 8 && !G.royal) { const i = linha(T(`No fim do velório, %N, {afilhado|afilhada} %Q, lavou toda a louça e disse que tem um caderno para mostrar a você.`, o), '', ''); if (i) i.k = 'af'; }
  } catch (e) { console.error('af legado', e); }
}, 82);

// a linha do diário que se toca
const D = B.diario;
if (D && D.cls) { const c0 = D.cls; D.cls = (its, i) => (its[i].k === 'af' ? ' af-l' : c0(its, i)); }
if (DOM && document.addEventListener) {
  const liga = () => { const log = document.getElementById('log'); if (!log || !log.addEventListener || log._af) return; log._af = 1;
    const toca = ev => { const b = ev.target && ev.target.closest && ev.target.closest('.af-l'); if (!b || (ev.type === 'keydown' && ev.key !== 'Enter' && ev.key !== ' ')) return; ev.preventDefault(); const G = B.G; const s = S(G); if (!G || G.dead || !s || G.prison) return; if (B.sfx) B.sfx('tap'); PG = 0; UI().open(s.ok ? tela : s.o ? heranca : tela); };
    log.addEventListener('click', toca); log.addEventListener('keydown', toca); const veste = () => log.querySelectorAll('.af-l:not([role])').forEach(b => { b.setAttribute('role', 'button'); b.tabIndex = 0; });
    if (typeof MutationObserver !== 'undefined') new MutationObserver(veste).observe(log, { childList: true, subtree: true }); veste(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', liga); else liga();
}
if (B.css) B.css(`
.li.af-l{margin:8px 0 6px;padding:10px 34px 10px 12px;min-height:48px;border:1.5px dashed var(--sun-d);border-radius:14px;background:color-mix(in srgb,var(--sun) 12%,transparent);cursor:pointer;-webkit-tap-highlight-color:transparent}.li.af-l::before{display:none}
.li.af-l::after{content:'';position:absolute;right:15px;top:50%;width:8px;height:8px;border:solid var(--tx2);border-width:2.5px 2.5px 0 0;transform:translateY(-50%) rotate(45deg)}.li.af-l:focus-visible{outline:3px solid var(--tom);outline-offset:2px}
.af-gel{margin:2px auto 8px;max-width:340px;padding:18px 14px 6px;background:#fffdf6;border-radius:3px;box-shadow:0 2px 10px #0003;transform:rotate(-1.4deg);position:relative}.af-gel::before{content:'';position:absolute;left:50%;top:-7px;width:20px;height:20px;margin-left:-10px;border-radius:50%;background:var(--tom);box-shadow:0 2px 3px #0004}
.af-vel{background:linear-gradient(160deg,#fbf0d2,#f1dfb2)}.af-gel svg{display:block;width:100%;height:auto}.af-gel text{font:700 11px 'Segoe Print','Bradley Hand','Chalkboard SE','Comic Sans MS',cursive;fill:#3a3340}
.af-q{margin:12px 4px 10px;text-align:center;font-size:15.5px;line-height:1.35;color:var(--tx2)}.af-q b{display:block;font:600 23px/1.15 var(--f-t);color:var(--tx)}
.af-cad{max-width:420px;margin:4px auto 0;min-height:400px;display:grid;touch-action:pan-y;cursor:pointer;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
.af-capa{display:grid;place-items:center;border-radius:6px 14px 14px 6px;background:linear-gradient(90deg,#1f5a3c 0 16px,#2c7a52 16px);box-shadow:0 3px 12px #0005;padding:20px 24px 20px 38px}.af-capa div{width:100%;max-width:270px;padding:18px 14px 12px;text-align:center;background:#fffdf4;border:2px solid #b8352a;border-radius:4px;color:#2f2a4a;transform:rotate(-2deg)}
.af-capa b,.af-capa span,.af-n{font-family:'Segoe Print','Bradley Hand','Chalkboard SE','Marker Felt','Comic Sans MS',cursive}.af-capa b{display:block;font-weight:700;font-size:26px;line-height:1.25;color:#2f6fd6}.af-capa span,.af-capa small{display:block;margin-top:10px;font-size:16px}.af-capa small{font:700 14px var(--f-b);color:#a33f34}
.af-pg{position:relative;padding:20px 16px 14px 42px;border-radius:4px 12px 12px 4px;color:#2f2a4a;background:linear-gradient(90deg,transparent 31px,#e79a94 31px 32.5px,transparent 32.5px),repeating-linear-gradient(#fffdf4 0 29px,#cfe0ee 29px 30px);box-shadow:0 3px 12px #0004}
.af-n{margin:0 0 16px;font-size:17.5px;line-height:30px;overflow-wrap:anywhere}.af-n i{display:block;font:700 13.5px/30px var(--f-b);color:#a33f34;min-height:30px}.af-n em{font-style:normal;color:#6c6879}.af-cr .af-n{font-size:20px;color:#41506b}.af-jo .af-n{color:#234fae}.af-n.af-eu{color:#8a2d1c;font-style:italic}
.af-ri{float:right;width:56px;height:56px;margin:4px 0 4px 8px;transform:rotate(6deg)}
.af-vira{display:flex;align-items:center;justify-content:center;gap:12px;margin:12px 0 14px}.af-vira .btn{min-width:64px}.af-vira .btn:last-child{min-width:128px}.af-vira .btn:disabled{opacity:.35}.af-vira span{min-width:74px;text-align:center;font:600 15px var(--f-t);color:var(--tx2)}
.af-vd{animation:afv .28s ease-out}@keyframes afv{from{transform:perspective(900px) rotateY(-38deg);transform-origin:0 50%;opacity:.35}to{transform:none;transform-origin:0 50%;opacity:1}}@media (prefers-reduced-motion:reduce){.af-vd{animation:none}}:root[data-mov=menos] .af-cad{animation:none}
`);
AF._ = { nota, folhas, heranca, ligar, verCaderno };
})();
