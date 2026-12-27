/* BoboLife — Quem conta a sua vida (prefixo nr_): o motor. CARREGAR DEPOIS de narrador_txt*.js e de diario.js.
   O narrador não acrescenta linha: troca a voz de uma que já ia sair. item.t não muda nunca (muita gente lê o diário por ele); a linha ganha item.nr = [quem, fala, n],
   n = quanto do original aparece miúdo embaixo (-1: nada, era enchimento). Quem desenha é js/ui.js, por NR.li. No máximo uma fala por ano.
   B.meta.settings.nr = quem (sem ela, tudo aqui só repassa). G.nr = { q quem, i idade em que começou, y último ano falado, w peso, u falas usadas, s em que segredo está,
   sy idade do último segredo, lu [idade, nome] do luto, f marcas, av a avó de verdade, de quem contava antes }. B.meta.nr = o que já saiu em outras vidas.
   Nada sorteia com Math.random: a vida é a mesma com qualquer narrador. No "E se?" fica tudo calado. */
'use strict';
(function () {
const B = window.B; if (!B || !B.on || !B.sys.narrador) return;
const NR = B.sys.narrador, T = NR.T, S = B.screens = B.screens || {}, esc = B.esc;
const DOM = typeof document !== 'undefined' && !!document.getElementById;
NR.ORDEM = ['avo', 'loc', 'bic', 'viz', 'nov', 'rob', 'eu8'];
const cfg = () => (B.meta && B.meta.settings) || {};
// a fala é a mesma em qualquer país: sem isto, js/sys/exterior.js trocava a Neide por um nome local só na despedida
const livre = t => { const X = B.sys.exterior; return X && X.livre ? X.livre(t) : t; };
NR.q = () => (T[cfg().nr] ? cfg().nr : null);
const mudo = () => !!(B.sys.ese && B.sys.ese.mudo);
const marca = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h; };
const semente = G => marca(G.me.first + G.birthYear + G.me.birth.d + '/' + G.me.birth.m);
const real = G => { try { return B.netWorth(G) / (G.cpi || 1); } catch (e) { return 0; } };

// ---------- estado ----------
const est = () => {
  const G = B.G, q = G && G.me && !mudo() ? NR.q() : null; if (!q) return null;
  let n = G.nr;
  if (!n || typeof n !== 'object') {
    n = G.nr = { q, i: G.me.age, y: -9, w: 0, u: {}, s: {}, f: '' };
    if (G.me.age > 0) { n.f += 'c'; if (real(G) >= 1e6) n.f += 'r'; if ((G.fame || 0) >= 50) n.f += 'f'; }
    const a = G.npcs.filter(p => p.rel === 'avo' && p.g === 'f' && !p.species).sort((x, y) => (y.alive - x.alive) || (y.bond || 0) - (x.bond || 0))[0]; if (a) n.av = a.id;
  }
  if (n.q !== q) { n.de = n.q; n.q = q; n.i = G.me.age; if (!n.f.includes('t')) n.f += 't'; }
  if (!n.u[q]) n.u[q] = [];
  return n;
};
const tem = (n, x) => n.f.includes(x), tira = (n, x) => { n.f = n.f.split(x).join(''); };
// a avó que conta: viva (é a do jogo), morta (era a do jogo) ou sem (foi embora antes de você nascer)
const avoDe = (G, n) => { const a = n.av && G.npcs.find(p => p.id === n.av); return a ? (a.alive ? 'viva' : 'morta') : 'sem'; };
const rouco = n => n.q === 'loc' && (n.s.loc || 0) >= 4;

// ---------- quando cada fala vale ("marca~") ----------
const par = () => { try { return B.partner(); } catch (e) { return null; } };
const juntos = (G, p) => (p && p.together > 0 ? p.together : 0);
const VALE = {
  bebe: (G, c) => c.no && c.no.age <= 1, mais: () => B.kids().length >= 2,
  inf: G => G.me.age >= 5 && G.me.age <= 11, teen: G => G.me.age >= 12 && G.me.age <= 17, velho: G => G.me.age >= 72, velho0: G => G.me.age >= 65 && G.me.age < 80,
  job: G => { const j = G.job, y = j && (j.lvl > 0 && j.yrsLvl >= 0 ? Math.min(j.yrs, j.yrsLvl) : j.yrs); return y >= 4 && !G.prison && { job: baixa(B.jobTitle() || ''), aj: y }; },
  par: G => { const p = par(); return p && p.alive && !G.prison && juntos(G, p) >= 4 && { no: p, ac: juntos(G, p) }; },
  so: G => G.me.age >= 24 && G.me.age < 72 && !par() && !B.kids().some(k => k.age < 20) && !G.prison,
  filho: G => { const k = B.kids().filter(p => p.alive && p.age >= 3 && p.age <= 9)[0]; return k && !G.prison && { no: k }; },
  filho2: G => { const k = B.kids().filter(p => p.alive && p.age >= 16 && p.age <= 20)[0]; return k && !G.prison && { no: k }; },
  pet: G => { const p = B.npcs('pet').filter(x => x.alive)[0]; return p && !G.prison && { no: p }; },
  preso: G => !!G.prison && { pr: B.anos(Math.max(1, G.prison.left || 1)) },
  y: (G, c) => c.y >= 3 && G.me.age >= 14, any: G => !G.prison && G.me.age >= 12, any0: G => !G.prison && G.me.age >= 12 && G.me.age < 78, pos: G => G.me.age > 80, antes: G => G.me.age < 80,
  mem: (G, c) => { const r = lembra(G).filter(x => G.me.age - x.a >= 8 && !x.o && x.p >= 2); if (!r.length) return false; const x = r[marca('m' + G.me.age + semente(G)) % Math.min(3, r.length)]; return { m: x.m, am: G.me.age - x.a, am4: (G.me.age - x.a) * 4 }; },
  viva: (G, c, n) => avoDe(G, n) === 'viva', morta: (G, c, n) => avoDe(G, n) === 'morta', sem: (G, c, n) => avoDe(G, n) === 'sem', fui: (G, c, n) => avoDe(G, n) !== 'viva'
};

// ---------- momento em verbo: "Ganhou a carteira de motorista" → "ganhou a carteira de motorista" ----------
const VERBO = /^(\p{L}{2,}(?:ou|eu|iu)|Fez|Foi|Teve|Pôs|Deu|Saiu|Caiu|Veio|Trouxe|Disse|Quis|Esteve)(-se)?\s+(.+)$/u;
const FORA = /falec|morr|enterr|velór|luto|aborto|perdeu o beb|hospital|câncer|suic|vocês?\b|\bte\b|^Sonho|^Concluiu o desafio|^Nasceu |^Fez \d+ anos|^Começou a trabalhar|^Assumiu o legado|^Herdou de um|^Se despediu|homenagem|em memória|^Tornou-se (otimi|bondo|esfor|carism|avent|tím|preg|econ|pão|gast|malan|rom[âa]n|encren|azar|sort|artis|fotog|g[êe]n)|“[^”]*$|[?:]/i;
const baixa = s => (s && !/^\p{Lu}\p{Lu}/u.test(s) ? s[0].toLowerCase() + s.slice(1) : s);
const verbo = (G, t) => {
  t = String(t).replace(/\s*\([^)]*\)\s*$/, '').replace(/[.!]+$/, '').replace(/,? aos \d+ anos$/, '').trim(); if (t.length > 92 || FORA.test(t)) return null;
  const m = VERBO.exec(t); if (!m || G.npcs.some(p => p.first === m[1])) return null;
  return (m[2] ? 'se ' : '') + m[1].toLowerCase() + ' ' + m[3];
};
// o que vale lembrar: { a idade, m verbo, p peso, o: comum (só na despedida) }
const lembra = G => {
  const out = [], foi = new Set(G.moments.map(m => (/^Divorciou-se de (.+)/.exec(m.t) || [])[1]).filter(Boolean)); let nf = 0;
  for (const x of G.moments) {
    let r, t = x.t, m = null, p = 3, o = 0;
    if ((r = /^Primeiro beijo, com (.+?)( \(.*)?$/.exec(t))) { m = 'beijou ' + r[1] + ' pela primeira vez'; p = 4.2; o = 1; }
    else if ((r = /^Casou-se com ([^ ]+)/.exec(t))) { if (foi.has(r[1])) continue; m = 'se casou com ' + r[1]; p = 5; o = 1; }
    else if ((r = /^(?:Nasceu|Adotou|Chegou) (?:o filho|a filha) (.+)/.exec(t))) { m = `pegou ${r[1]} no colo pela primeira vez`; p = nf++ ? 4 : 5.4; o = 1; }
    else if ((r = /^(?:Nasceu|Chegou) (?:o neto|a neta) ([^,]+)/.exec(t))) { m = `pegou ${r[1]} no colo, e já eram dois a chorar`; p = nf > 8 ? 0 : 4.8; nf = 9; o = 1; }
    else if ((r = /^Realizou o sonho: (.+)/.exec(t))) { m = 'realizou o sonho de ' + baixa(r[1]); p = 7.5; }
    else if (/^(Contratad|Promovid|Pres[oa] |Internad|Demitid|Divorciou|Mudou-se|Voltou para|Começou (a namorar|a faculdade|o curso|a trabalhar)|Entrou (para|n[oa]) (a )?turma|Aposentou|Formou-se no|Ganhou condicional|Saiu da|Ficou noiv|Encerrou)/.test(t)) continue;
    else if ((m = verbo(G, t))) { if (/^(se formou|concluiu)/.test(m)) { p = 4.5; o = 1; } else { p = (/primeir[oa]s? (passo|palavra)|^votou |previsões d|R\$/.test(m) ? -1 : 3) + (m.length > 26 ? 1 : 0) + (/“|\d/.test(m) ? 0.3 : 0) + (marca(m) % 100) / 80; } }
    if (m && !out.some(z => z.m === m)) out.push({ a: x.age, m, p: p + (o ? marca(m + semente(G)) % 100 / 90 : 0), o });
  }
  return out.sort((a, b) => b.p - a.p);
};
// uma lembrança de moço e uma de depois; das duas, só uma pode ser das que toda vida tem (beijo, casamento, filho)
const despede = G => {
  const L = lembra(G); let j = L.find(x => x.a < 25), d = L.find(x => x !== j && x.a >= 25);
  if (j && d && j.o && d.o) { const a = L.find(x => !x.o && x.p >= 2.5 && x.a < 25), b = L.find(x => !x.o && x.p >= 2.5 && x.a >= 25); if (a && (!b || a.p >= b.p || d.p > j.p)) j = a; else if (b) d = b; }
  return j && d ? [j.m, d.m] : L.slice(0, 2).sort((a, b) => a.a - b.a).map(x => x.m); };

// ---------- a fala com os dados desta vida ----------
const nos = s => s.replace(/\b(seu|sua|seus|suas)\b/g, m => ({ seu: 'o nosso', sua: 'a nossa', seus: 'os nossos', suas: 'as nossas' }[m])).replace(/\b(com|para) o noss/g, '$1 o noss').replace(/\bde ([oa]s?) noss/g, 'd$1 noss').replace(/\bem ([oa]s?) noss/g, 'n$1 noss').replace(/\ba a noss/g, 'à noss').replace(/\b([oa]s?) \1 noss/g, '$1 noss');
const enche = (s, G, n, c) => {
  const me = G.me, p = c.no, q = n.q, eu = q === 'eu8' ? nos : z => z, e = n.s.bic || 0, esp = e < 1 ? 'o espécime' : e < 2 ? 'o nosso espécime' : me.first;
  const d = {
    n: me.first, N: B.name(me), NN: B.name(me).toUpperCase(), i: me.age, ec: B.emCid(G.city), esp, Esp: B.cap(esp),
    p: p ? p.first : c.p, pi: p ? (p.deathAge != null && !p.alive ? p.deathAge : p.age) : null, r: p ? baixa(B.relName(p)) : null, x: c.x, m: c.m && eu(c.m), am: c.am, am4: c.am4, y: c.y, ac: c.ac, aj: c.aj, job: c.job, pr: c.pr, v: c.v,
    av: null, causa: G.dead && G.dead.cause, quem: T[n.de] && T[n.de].q, Quem: T[n.de] && B.cap(T[n.de].q), obj: T[n.de] && T[n.de].obj,
    m1: c.m1 && eu(c.m1), m2: c.m2 && eu(c.m2), Mm1: c.m1 && me.first + ' ' + c.m1, Mm2: c.m2 && B.cap(c.m2), M: c.m && B.cap(c.m), MM: (c.m || c.m1 || '').toUpperCase() || null
  };
  const a = n.av && G.npcs.find(x => x.id === n.av); if (a) d.av = a.first;
  let falta = false;
  const poe = z => z.replace(/\{(\w+)\}/g, (m, k) => { const v = d[k]; if (v == null || v === '') { falta = true; return ''; } return v; });
  s = s.replace(/\[\[(.*?)\]\]/g, (m, z) => { falta = false; const r = poe(z); const f = falta; falta = false; return f ? '' : r; });
  s = poe(s); if (falta || (q === 'avo' && a && s.includes('avó ' + a.first))) return null; // a avó que conta não fala de si como de outra pessoa
  return s.replace(/(^|[.!?] )(\p{Ll})/gu, (m, x, y) => x + y.toUpperCase()).replace(/\(([^()|]*)\|([^()|]*)\)/g, (m, x, y) => (me.g === 'f' ? y : x)).replace(/<([^<>|]*)\|([^<>|]*)>/g, (m, x, y) => (p && p.g === 'f' ? y : x));
};
const metaDe = q => { const m = B.meta && B.meta.nr && B.meta.nr[q]; return m && m.l ? m : { v: 0, l: {} }; };
// escolhe a fala do momento k: nunca repete na mesma vida, prefere a que faz mais vidas que não sai
// o que ele disse na vida passada, nesta ele não diz: prefere ficar quieto. Só o que não pode passar em branco sai de novo
const SEMPRE = /^(mae|pai|par|fil|avo|avoeu|pet|nasceu|seg|herda|troca|chega|fim|jovem|r_)/;
const escolhe = (G, n, k, c) => {
  let L = T[n.q].L[k]; if (!L) return null;
  if (k === 'seg') L = [L[n.s[n.q] || 0]].filter(Boolean).map(x => x[1]);
  const mm = metaDe(n.q), M = mm.l, mv = mm.v, usa = n.u[n.q], base = semente(G); let melhor = null, nota = Infinity;
  L.forEach((s, i) => {
    const cod = k + (k === 'seg' ? n.s[n.q] || 0 : i); if (usa.includes(cod) || (mv && M[cod] === mv && !SEMPRE.test(k))) return;
    const m = /^([a-z0-9]+)~/.exec(s); let cc = c, v = 0;
    if (m) { const r = VALE[m[1]] && VALE[m[1]](G, c, n); if (!r) return; if (typeof r === 'object') cc = Object.assign({}, c, r); s = s.slice(m[0].length); v = /^any/.test(m[1]) ? 400 : m[1] === 'mem' ? -200 : /^(bebe|mais|viva|morta|sem|fui)$/.test(m[1]) ? -300 : 0; }
    v += (M[cod] || 0) * 1000 + marca(cod + base) % 997; if (v >= nota) return;
    const t = enche(s, G, n, cc); if (t) { nota = v; melhor = { t, cod }; }
  });
  return melhor;
};

// ---------- do momento para a linha ----------
const PESO = { nasceu: 10, herda: 10, mae: 12, pai: 12, par: 12, fil: 12, avoeu: 12, casou: 9, casou2: 9, filho: 9, avo: 9, troca: 9, chega: 9, sonho: 8.5, separou: 8, formou: 8, preso: 8, fama: 8, aposentou: 8, gente: 8, beijo: 8, escola: 8, pet: 8,
  emprego1: 7.5, rico: 7.5, neto: 7.5, solto: 7, passou: 6.5, bombou: 6.5, demitido: 6.5, doenca: 6.5, medio: 6, volta: 5.6, mudou: 5.5, i18: 6.2, i30: 5.2, i40: 5.2, i50: 5.3, i70: 5.3, i80: 5.8, i90: 6, seg: 4.6, emprego: 4, promo: 3, feito: 3.2, quieto: 3.5 };
const LI = { escola: /^Primeiro dia de aula/, beijo: /beij/i, medio: /Ensino Médio|formatura|formou/i, passou: /vestibular|aprovad|matr[ií]cul|faculdade|curso/i, formou: /formou|diploma|concluiu|canudo/i, emprego1: /contratad|efetivad|emprego novo|novo emprego/i,
  promo: /promo/i, demitido: /demiti|perdeu o emprego/i, casou: /casou com|se casaram|casamento real|💒/i, separou: /div[óo]rci|separ/i, preso: /condenad|internad|apreendid/i, solto: /liberdade|livre|solt|recurso|pena|pris/i, aposentou: /aposent/i, mudou: /se mudou|mudança|agora mora|novo endereço|malas/i, sonho: /sonho/i, doenca: /diagnosticad/i, neto: /net[oa]\b|avô|avó/i, filho: /nasc|chegou|adot|bebê/i };
LI.casou2 = LI.casou; LI.emprego = LI.emprego1;
const raiz = s => (String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').match(/[a-z0-9]{4,}/g) || []).map(p => p.slice(0, 5));
const bloco = G => { const b = G.log[G.log.length - 1]; return b && b.age === G.me.age ? b : null; };
const nota = (it, d) => {
  if (!it || it.nr || typeof it.t !== 'string' || /^(📰|Você morreu aos )/.test(it.t)) return 0;
  let v = d.logo && d.logo.includes(it) ? 1.5 : d.perto && d.perto.includes(it) ? (d.espera ? 1.5 : 0) : 0;
  const x = d.c.x && it.t.toLowerCase().includes(String(d.c.x).toLowerCase()), l = LI[d.k];
  if (l) { if (l.test(it.t)) v += 2; else if (!x) return 0; } // marco da vida: a linha tem que falar disso, não basta ter o nome
  const p = d.c.no ? d.c.no.first : d.c.p; if (p && it.t.includes(p)) v += 1.5;
  if (x) v += 2;
  if (d.t) { const l = raiz(it.t); v += Math.min(3, raiz(d.t).filter(x => l.includes(x)).length * 0.8); }
  return v;
};
// quanto da linha original fica embaixo: inteira se é curta; se é comprida, até a última frase que traz número (dinheiro, nota, data)
const corta = (t, k0) => {
  if (t.length <= 118 || k0 === 'feito') return t.length; // de um feito, a graça costuma estar no fim
  const fim = []; const re = /[.!?…]["”')]*\s+/g; let m; while ((m = re.exec(t))) if (!/(^|[\s(])(Profa?|Dra?|Sra?|St[ao]?|D|n)\.\s+$/.test(t.slice(0, m.index + m[0].length))) fim.push(m.index + m[0].length); if (!fim.length) return t.length;
  let k = fim.find(x => x >= 40) || t.length; const u = [...t.matchAll(/\d/g)].pop();
  if (u && u.index >= k) k = fim.find(x => x > u.index) || t.length;
  return k;
};
const COR = new WeakSet();
let corTxt = null, emCor = 0;
const redesenha = () => { if (!DOM) return; const L = document.getElementById('log'); if (L) L._len = -1; };
const fala = (G, n, d, it, k) => {
  if (rouco(n)) { const r = { mae: 'r_perda', pai: 'r_perda', par: 'r_perda', fil: 'r_perda', avo: 'r_perda', gente: 'r_perda', pet: 'r_perda', casou: 'r_familia', casou2: 'r_familia', filho: 'r_familia', neto: 'r_familia', feito: 'r_feito', sonho: 'r_feito', formou: 'r_feito', fama: 'r_feito', rico: 'r_feito', aposentou: 'r_aposentou', i70: 'r_i70', i80: 'r_i80', i90: 'r_i90', doenca: 'r_doenca', quieto: 'r_any', volta: 'r_any' }[d.k]; if (!r) return false; d = Object.assign({}, d, { k: r }); }
  const f = escolhe(G, n, d.k, d.c); if (!f) return false;
  it.nr = [n.q, B.sys.mundos ? B.sys.mundos.fala(f.t) : f.t, k]; n.y = G.me.age; n.w = d.w; n.u[n.q].push(f.cod);
  if (d.k === 'seg') { n.s[n.q] = (n.s[n.q] || 0) + 1; n.sy = G.me.age; }
  if (NR.espia) NR.espia(G, d, it, f);
  redesenha(); return true;
};
// uma fala por ano: a de peso toma o lugar do comentário miúdo que já tinha saído neste ano
const pode = (G, n, w) => {
  if (G.dead) return false;
  if (n.lu && G.me.age - n.lu[0] <= 1 && w < 8) return false;
  if (n.y !== G.me.age) return true;
  return w >= 7.5 && n.w < 5.5;
};
const larga = (G, n) => { if (n.y !== G.me.age) return; const b = bloco(G); if (b) for (const it of b.items) if (it.nr) delete it.nr; };

// ---------- o ano em andamento e o que acontece fora dele ----------
let C = [], P = [], dono = null;
const noAno = () => !!(B.diario && B.diario.noAno());
const limpa = G => { if (dono !== G) { dono = G; C = []; P = []; } };
const ultimo = G => { const b = bloco(G); return b ? b.items[b.items.length - 1] : null; };
const momento = (k, c, o) => {
  const G = B.G, n = est(); if (!n || !G || G.dead) return; limpa(G);
  const d = Object.assign({ k, c: c || {}, w: PESO[k] || 3, perto: [], idade: G.me.age }, o || {});
  if (['mae', 'pai', 'par', 'fil'].includes(k)) n.lu = [G.me.age, d.c.no ? d.c.no.first : ''];
  if (d.w >= 5) n.ev = G.me.age;
  const u = ultimo(G); if (u && !d.it) d.perto.push(u);
  if (noAno()) { d.espera = 1; C.push(d); return; }
  if (d.it) { solta(G, n, d, d.it); return; }
  // a linha pode ter saído antes ou sair logo depois, no mesmo toque: decide quando o toque acaba, com todas à vista
  d.mesmo = true; P.push(d); if (P.length > 4) P.shift();
  Promise.resolve().then(() => { d.mesmo = false; const b = B.G === G && !G.dead && bloco(G); if (!b || !P.includes(d)) return; let m = null, v = 1.9; for (const it of new Set(b.items.slice(-5))) { const x = nota(it, d); if (x > v) { v = x; m = it; } } if (m) { P.splice(P.indexOf(d), 1); const n = est(); if (n) solta(G, n, d, m); } });
};
const solta = (G, n, d, it) => {
  if (!pode(G, n, d.w) || (d.w < 4 && G.me.age - n.y < 3) || (d.w < 5 && G.me.age - n.y < 2)) return true; // não é a hora: a linha sai como sempre
  const ant = n.y === G.me.age ? bloco(G).items.filter(x => x.nr).map(x => [x, x.nr]) : []; larga(G, n);
  if (!fala(G, n, d, it, corta(it.t, d.k))) for (const [x, r] of ant) x.nr = r;
  return true;
};

const log0 = B.log;
B.log = function (t, c, dica) {
  if (!NR.q() || mudo() || !B.G) return log0.apply(this, arguments);
  const G = B.G, b0 = bloco(G), n0 = b0 ? b0.items.length : 0, r = log0.apply(this, arguments);
  try {
    const b = bloco(G); if (!b || b.items.length <= n0) return r;
    let it = b.items[b.items.length - 1]; if (G.dead && it.t !== t && b.items.length > 1) it = b.items[b.items.length - 2];
    limpa(G); if (emCor || (corTxt != null && t === corTxt)) COR.add(it); corTxt = null;
    for (const d of C) if (d.espera && d.espera++ < 3 && !d.perto.includes(it)) d.perto.push(it);
    const n = est(); if (!n) return r;
    daLinha(G, n, it);
    for (const d of P.slice()) {
      if (d.idade !== G.me.age || (d.vez = (d.vez || 0) + 1) > 5) { P.splice(P.indexOf(d), 1); continue; }
      if (d.mesmo) (d.logo = d.logo || []).push(it); else if (nota(it, d) >= (d.k === 'feito' ? 1.5 : 1.9)) { P.splice(P.indexOf(d), 1); solta(G, n, d, it); }
    }
  } catch (e) { console.error('narrador log', e); }
  return r;
};
// momentos que só a linha conta
const daLinha = (G, n, it) => {
  const t = it.t; let r;
  if ((r = /^Primeiro dia de aula (n[oa] [^!]+)!/.exec(t))) momento('escola', { x: r[1] }, { it });
  else if (/[Vv]ocê (foi|está) demitid|Você perdeu o emprego/.test(t) && !/^📰/.test(t)) momento('demitido', {}, { it });
  else if (/Nem a recuperação nem o conselho de classe deram jeito|a conta não fechou|Ano que vem tem revanche/.test(t) && G.me.age < 20) momento('bombou', {}, { it });
};
const curso = x => x.replace(/^Técnico em /, '').replace(/ \(.*/, '');
const daMemoria = (G, m) => {
  const t = m.t, pid = m.pid && G.npcs.find(p => p.id === m.pid); let r;
  const no = f => pid || G.npcs.filter(p => p.first === f && !p.species).sort((a, b) => (b.alive - a.alive) || (b.bond || 0) - (a.bond || 0))[0] || null;
  const quem = f => { const p = no(f); return p && p.first === f ? { no: p } : { p: f }; };
  const antes = re => G.moments.slice(0, -1).filter(x => re.test(x.t)).length;
  if (/ faleceu$|^Nasceu em |^Primeiro dia de aula/.test(t)) return;
  if ((r = /^Primeiro beijo, com ([^ ,(]+)/.exec(t))) return momento('beijo', quem(r[1]), { t });
  if (/^(Formou-se no|Concluiu o|Terminou o) Ensino Médio/.test(t)) return momento('medio', {}, { t });
  if ((r = /^Começou (?:a faculdade|o curso) de (.+)/.exec(t))) return momento('passou', { x: curso(r[1]) }, { t });
  if ((r = /^(?:Formou-se em|Se formou em) (.+)/.exec(t)) || (r = /^Concluiu ((?:Técnico|Mestrado|Doutorado|Pós|MBA).*)/.exec(t))) return momento('formou', { x: curso(r[1]) }, { t });
  if ((r = /^Contratad[oa] como (.+)/.exec(t))) return momento(antes(/^Contratad[oa] como /) ? 'emprego' : 'emprego1', { x: baixa(r[1]) }, { t });
  if ((r = /^Promovid[oa] a (.+)/.exec(t))) return momento('promo', { x: baixa(r[1].replace(/ \(.*/, '')) }, { t });
  if ((r = /^(?:Casou-se|Casamento real) com ([^ ]+)/.exec(t))) return momento(antes(/^(Casou-se|Casamento real) com /) ? 'casou2' : 'casou', quem(r[1]), { t });
  if ((r = /^(?:Nasceu|Adotou|Chegou) (?:o filho|a filha) (.+)/.exec(t))) return momento('filho', quem(r[1]), { t });
  if ((r = /^(?:Nasceu|Chegou) (?:o neto|a neta) ([^ ,]+)/.exec(t))) { if (!antes(/^(Nasceu|Chegou) (o neto|a neta) /)) momento('neto', quem(r[1]), { t }); return; }
  if ((r = /^Divorciou-se de (.+)/.exec(t))) return momento('separou', quem(r[1]), { t });
  if ((r = /^(?:Pres[oa]|Internad[oa]) por (.+)/.exec(t))) return momento('preso', { x: r[1] }, { t });
  if (/^(Saiu da prisão|Ganhou condicional)/.test(t)) return momento('solto', {}, { t });
  if (/^Aposentou-se( |$)/.test(t) && !/Programa/.test(t)) return momento('aposentou', {}, { t });
  if (/^Mudou-se para/.test(t)) return momento('mudou', {}, { t });
  if ((r = /^Realizou o sonho: (.+)/.exec(t))) return momento('sonho', { x: baixa(r[1]) }, { t });
  if (/^(Demitid|Foi demitid)/.test(t)) return momento('demitido', {}, { t });
  if (/^(Virou (pai|mãe|avô|avó)|Ficou sabendo da verdade|Fez \d+ anos|Ficou noiv|Primeir)/.test(t) || /^(🕯️|🪦|⚰️|🏥|🎗️|💔)/.test(m.icon || '')) return;
  const v = verbo(G, t); if (v) momento('feito', { m: v }, { t, w: PESO.feito + Math.min(1.2, v.length / 60) });
};
const mem0 = B.memory;
B.memory = function () {
  const G = B.G; if (!NR.q() || mudo() || !G || !G.moments) return mem0.apply(this, arguments);
  const l0 = G.moments.length, r = mem0.apply(this, arguments);
  try { if (G.moments.length > l0) daMemoria(G, G.moments[G.moments.length - 1]); } catch (e) { console.error('narrador momento', e); }
  return r;
};
const PERDA = { mae: 'mae', pai: 'pai', conjuge: 'par', noivo: 'par', namorado: 'par', filho: 'fil', avo: 'avo', pet: 'pet', irmao: 'gente', melhoramigo: 'gente' };
const kill0 = B.killNpc;
B.killNpc = function (p) {
  if (!p || !p.alive || !NR.q() || mudo() || !B.G || B.G.dead) return kill0.apply(this, arguments);
  const G = B.G, b0 = bloco(G), n0 = b0 ? b0.items.length : 0, r = kill0.apply(this, arguments);
  try {
    const n = est(), b = bloco(G); if (!n || p.alive || !b) return r;
    const it = b.items.slice(n0).find(x => x.t.includes(p.first)) || b.items.slice(-3).find(x => x.t.includes(p.first)); if (!it) return r;
    let k = PERDA[p.rel] || (p.rel === 'amigo' && (p.bond || 0) >= 70 ? 'gente' : null);
    if ((k === 'mae' || k === 'pai') && (p.away || (p.bond || 0) < 25)) k = null; // quem nunca esteve: a linha do diário já diz o bastante
    if (k === 'avo' && n.q === 'avo' && p.id === n.av) k = 'avoeu';
    if (k) momento(k, { no: p }, { it });
  } catch (e) { console.error('narrador luto', e); }
  return r;
};
const dis0 = B.disease;
B.disease = function (id) {
  const r = dis0.apply(this, arguments);
  try { const d = B.DISEASES[id]; if (r && d && d.lethal >= 0.05 && NR.q() && !mudo() && B.G) { const b = bloco(B.G), it = b && b.items.slice(-3).reverse().find(x => x.t.includes(d.name)); if (it) momento('doenca', { x: d.name }, { it }); } } catch (e) { console.error('narrador doença', e); }
  return r;
};
// o bebê ganha o nome um instante depois de nascer: a fala acompanha
const ren0 = B.renameNpc;
B.renameNpc = function (p, nome) {
  const r = ren0.apply(this, arguments);
  try { if (r && r !== nome && B.G && B.G.nr) for (const b of B.G.log.slice(-2)) for (const it of b.items) if (it.nr && it.nr[1].includes(r)) { it.nr = [it.nr[0], it.nr[1].split(r).join(nome), it.nr[2]]; redesenha(); } } catch (e) { console.error('narrador nome', e); }
  return r;
};
// o enchimento do ano, que pode ceder o lugar
const fire0 = B.fireEvent;
B.fireEvent = function (e) {
  if (!e || !NR.q() || mudo() || !B.diario || e.choices || !B.diario.ehCor(e)) return fire0.apply(this, arguments);
  emCor++; try { return fire0.apply(this, arguments); } finally { emCor--; }
};
const cor0 = B.cor;
B.cor = function (d) {
  if (!d || !NR.q() || mudo()) return cor0.apply(this, arguments);
  return cor0.call(this, Object.assign({}, d, { fn: G => { emCor++; let r; try { r = d.fn(G); } finally { emCor--; } if (r) corTxt = typeof r === 'string' ? r : r.t; return r; } }));
};

// ---------- fim do ano: o que mais pesou fala ----------
const fecha = G => {
  limpa(G); const L = C; C = []; P = [];
  const n = est(); if (!n || G.dead) return;
  const b = bloco(G); if (!b) return;
  const a = G.me.age, dt = a - n.y, pessoal = it => (/\b(você|sua?s?|te)\b/i.test(it.t) ? 1 : 0), livre = b.items.filter(it => COR.has(it) && !it.nr && !it.k && !/morr|falec|nasceu|enterr|carta|R\$/i.test(it.t)).sort((x, y) => pessoal(x) - pessoal(y));
  const c = L.filter(d => (d.it ? b.items.includes(d.it) || (d.it = b.items.find(x => d.c.no && x.t.includes(d.c.no.first) && x.k)) : true));
  if (real(G) >= 1e6 && a >= 16 && !tem(n, 'r')) { n.f += 'r'; if (!tem(n, 'R')) n.f += 'R'; }
  if ((G.fame || 0) >= 50 && !tem(n, 'f')) n.f += 'fF';
  const id = 'i' + a; if (T[n.q].L[id]) c.push({ k: id, c: {}, w: n.q === 'eu8' && a === 80 ? 10 : PESO[id], solo: 1 });
  if (tem(n, 'c')) c.push({ k: 'chega', c: {}, w: PESO.chega, solo: 1, fim: 'c' });
  if (tem(n, 't')) c.push({ k: 'troca', c: {}, w: PESO.troca, solo: 1, fim: 't' });
  if (tem(n, 'R')) c.push({ k: 'rico', c: {}, w: PESO.rico, solo: 1, fim: 'R' });
  if (tem(n, 'F')) c.push({ k: 'fama', c: {}, w: PESO.fama, solo: 1, fim: 'F' });
  if (n.lu && a - n.lu[0] >= 2) { if (a - n.lu[0] > 5) delete n.lu; else c.push({ k: 'volta', c: { p: n.lu[1] || null }, w: PESO.volta, solo: 1, fim: 'l' }); }
  const SG = T[n.q].L.seg; let s = n.s[n.q] || 0;
  if (n.q === 'avo') { const w = avoDe(G, n), nunca = w === 'sem' ? /^(viva|morta)~/ : w === 'viva' ? /^sem~/ : /^(sem|viva)~/; const mm = metaDe('avo'); while (SG[s] && (nunca.test(SG[s][1]) || (mm.v && mm.l['seg' + s] === mm.v))) s++; if (s) n.s.avo = s; } // segredo que não é desta avó, ou que ela contou na vida passada, não segura a fila
  const sg = SG[s];
  if (sg && a >= sg[0] && a - (n.sy || -9) >= 5 && !tem(n, 'c') && a - n.i >= 5) { if (n.q === 'bic' && s === 2 && n.i > 7) n.s.bic = 3; else c.push({ k: 'seg', c: {}, w: PESO.seg + Math.min(2, (a - sg[0]) / 4), solo: 1 }); }
  const z = marca('q' + a + semente(G)); const um = G.moments[G.moments.length - 1]; // “faz tantos anos que nada acontece” conta de tudo o que ficou no álbum
  if (dt >= 3 + z % 2 && (dt >= 6 || !(G._queue.length > 2))) c.push({ k: 'quieto', c: { y: a - Math.max(n.ev != null ? n.ev : n.y, um ? um.age : 0) }, w: PESO.quieto + (z >> 3) % 10 / 10, solo: 1 });
  if (L.some(d => d.w >= 5)) n.ev = a;
  c.sort((x, y) => y.w - x.w);
  for (const d of c) {
    if (!pode(G, n, d.w) || (d.w < 4 && dt < 3) || (d.w < 5 && dt < 2)) continue;
    let it = d.it || null, k = -1;
    if (!it && !d.solo) { let v = 1.9; for (const x of b.items) { const z = nota(x, d); if (z > v) { v = z; it = x; } } }
    if (it) k = corta(it.t, d.k);
    else if (d.solo || d.k === 'sonho') { it = livre[0]; if (!it && (dt >= 6 || !/^(quieto|volta)$/.test(d.k))) { it = b.items.filter(x => !x.k && !x.nr && !/^📰|morr|falec|enterr|diagnosticad/i.test(x.t)).sort((x, y) => (d.k === 'rico' ? /R\$/.test(y.t) - /R\$/.test(x.t) : 0) || x.t.length - y.t.length)[0]; if (it) k = it.t.length; } } // sem enchimento no ano, a fala abre uma linha qualquer, que continua embaixo
    if (it && fala(G, n, d, it, k)) { if (d.fim === 'l') delete n.lu; else if (d.fim) tira(n, d.fim); return; }
  }
};
B.on('afterYear', G => { if (G && NR.q() && !mudo()) try { fecha(G); } catch (e) { console.error('narrador ano', e); } }, 1010);
B.on('newLife', G => {
  if (!G || !G.me || !NR.q() || mudo()) return; dono = null; limpa(G);
  if (G.me.age > 0) return;
  delete G.nr; const n = est(), b = G.log[0], it = b && b.items.find(x => /^Você nasceu (um|uma) /.test(x.t)); if (n && it && !it.nr) fala(G, n, { k: 'nasceu', c: {}, w: PESO.nasceu }, it, it.t.length);
}, 99);
// a vida continua no herdeiro: quem conta é o mesmo, a conta começa de novo
const cont0 = B.continueAs;
if (cont0) B.continueAs = function () {
  const v = B.G && B.G.me ? B.G.me.first : null, r = cont0.apply(this, arguments);
  try {
    const G = B.G, n = r && NR.q() && !mudo() ? est() : null, b = n && G.log[G.log.length - 1];
    if (n) { tira(n, 'c'); limpa(G); const it = b && b.items.find(x => / Geração \d+ da família /.test(x.t)); if (it) { larga(G, n); n.y = -9; fala(G, n, { k: 'herda', c: { v }, w: PESO.herda }, it, it.t.length); } if (B.save) B.save(); }
  } catch (e) { console.error('narrador herdeiro', e); }
  return r;
};

// ---------- a despedida ----------
const adeus = G => {
  const n = est(); if (!n) return null; if (n.fim && n.fim[0] === n.q) return n;
  const [m1, m2] = despede(G), c = { m1, m2 }, a = G.me.age, q = n.q, L = T[q].L;
  const f = escolhe(G, n, rouco(n) ? 'fimr' : a < 30 ? 'jovem' : q === 'eu8' && a >= 80 ? 'fimp' : 'fim', c) || escolhe(G, n, 'fim', c);
  if (f) { n.fim = [q, f.t]; n.u[q].push(f.cod); }
  return n;
};
B.on('death', G => {
  if (!G || !NR.q() || mudo()) return;
  try {
    const n = adeus(G); if (!n || !B.meta) return;
    const M = B.meta.nr = B.meta.nr || {};
    for (const q in n.u) if (T[q] && n.u[q].length) { const m = M[q] = M[q] && M[q].l ? M[q] : { v: 0, l: {} }; m.v++; for (const x of n.u[q]) m.l[x] = m.v; }
    if (B.saveMeta) B.saveMeta();
  } catch (e) { console.error('narrador morte', e); }
}, 96);
if (B.DEATH) B.DEATH.push({ id: 'nr', order: 1, html: G => {
  const n = G && G.nr, f = n && n.fim, t = f && T[f[0]]; if (!t) return '';
  return `<section class="nr_f" style="--nrc:${t.cor}"><div class="nr_ic" aria-hidden="true">${t.ic}</div><p class="nr_t">${livre(esc(f[1]))}</p><p class="nr_q">Quem contou esta vida: ${esc(baixa(t.nm))}</p></section>`;
} });

// ---------- a linha no diário (js/ui.js chama) ----------
NR.li = (it, corpo) => {
  const [q, f, k] = it.nr, t = T[q]; if (!t) return corpo;
  const baixo = k < 0 ? '' : k >= it.t.length ? corpo : esc(it.t.slice(0, k).trim());
  return `<span class="nr_i" style="--nrc:${t.cor}" aria-hidden="true">${t.ic}</span><span class="nr_v"><i class="nr_a">${esc(t.nm)}: </i>${esc(f)}</span>${baixo ? `<span class="nr_o">${baixo}</span>` : ''}`;
};
NR.tam = it => it.nr[1].length + 6 + Math.max(0, Math.min(it.nr[2], it.t.length)) * 0.8;

// ---------- escolher ----------
NR.escolhe = (q, quieto) => {
  const s = cfg(), a = NR.q(); q = T[q] ? q : null; if (q === a) return;
  if (q) s.nr = q; else delete s.nr;
  if (B.saveMeta) B.saveMeta();
  if (B.G && !B.G.dead && !quieto && q) { est(); if (B.save) B.save(); }
  if (!quieto && B.ui) { B.ui.toast(q ? T[q].oi : T[a].sai, (T[q || a]).ic); if (B.ui.refresh) B.ui.refresh(); }
};
const nomeDaVez = () => (B.G && B.G.me ? B.G.me.first : 'Bia');
NR.view = () => {
  const a = NR.q(), n = nomeDaVez();
  return { title: 'Quem conta a sua vida', sub: 'Troca a voz do diário. O que acontece é o mesmo.', items: [{ icon: '🤐', t: 'Ninguém', s: 'O diário como sempre foi', hot: !a, r: a ? null : '✓', fn: () => NR.escolhe(null) }]
    .concat(NR.ORDEM.map(q => ({ icon: T[q].ic, t: T[q].nm, s: livre(T[q].ex.replace(/\{n\}/g, n)), hot: a === q, r: a === q ? '✓' : null, fn: () => NR.escolhe(q) }))) };
};
if (B.addMenu) B.addMenu('cfg', { id: 'nr_cfg', order: 6.2, prison: true, space: true, item: () => { const a = NR.q(); return { aj: 'jogo', icon: a ? T[a].ic : '🗣️', t: 'Quem conta a sua vida · ' + (a ? T[a].nm : 'Ninguém'), s: a ? T[a].s : 'A sua avó, um locutor, a vizinha da frente…', busca: 'narrador voz avo locutor futebol documentario vizinha novela robo contar historia', go: true, fn: () => B.ui.push(NR.view) }; } });
// na criação da vida (js/screens.js)
NR.campo = () => { const a = NR.q(); return `<div class="fld"><label for="crNr">Quem conta a sua vida</label><select id="crNr"><option value="">🤐 Ninguém: o diário de sempre</option>${NR.ORDEM.map(q => `<option value="${q}"${a === q ? ' selected' : ''}>${T[q].ic} ${esc(T[q].nm)}</option>`).join('')}</select>${a ? `<p class="tiny" style="margin:4px 2px 0;opacity:.75">${esc(T[a].s)}</p>` : ''}</div>`; };

if (B.css) B.css(`
.li.nr{position:relative;padding:9px 12px 9px 46px;margin:7px 0;min-height:44px;background:var(--bg2);border-radius:4px 14px 14px 14px;border-left:0;font-weight:400;line-height:1.4}
.li.nr::before{display:none}
.nr_i{position:absolute;left:8px;top:8px;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:17px;line-height:1;background:var(--card);border:2px solid var(--nrc)}
.nr_v{display:block;font-weight:600}
.nr_a{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.nr_o{display:block;margin-top:4px;font-size:13px;line-height:1.35;color:var(--tx2);font-weight:400}
.nr_f{margin:14px 0;padding:18px 18px 14px;background:var(--card);border-radius:18px;border-top:4px solid var(--nrc);text-align:left}
.nr_f .nr_ic{font-size:30px;line-height:1;margin-bottom:8px}
.nr_t{margin:0;color:var(--tx);font-size:16.5px;line-height:1.55;font-weight:500}
.nr_q{margin:12px 0 0;font-size:13px;color:var(--tx2)}
`);
Object.assign(NR, { lembra, est, despede, corta, verbo, VALE });
})();
