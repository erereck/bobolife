/* BoboLife — Quem me conhece? (prefixo qz_): os fatos, a prova, quem sabe o quê. Entre prova_txt.js e prova_tela.js.
   QZ.fatos(G) → [{ k (molde), g (grupo do erro, X.V[voz].R), t (pergunta), c: { t, d, k }, e: [erradas da mesma vida], f: [inventadas], no: [o que também estaria certo], a (idade do fato) }]
     k de uma alternativa: g gente · b bicho · l lugar · t trabalho · c coisa com nome · i idade · n número · o ordem · v fato verdadeiro · ig parecida · x inventada
   Sorteio próprio (a vida + o ano + a pessoa): não gasta o do jogo, e a mesma prova volta igual se a folha for fechada no meio.
   G.qz = { h: [[ano, id, acertos, apostas certas, molde errado, resposta errada, nome]], f: { s: assinatura, r: [marcadas] } } */
'use strict';
(function () {
const B = window.B; if (!B || !B.sys || !B.sys.prova || !B.addMenu) return;
const QZ = B.sys.prova, X = QZ.X;
const NOR = new Map(), nor = s => { s = String(s == null ? '' : s); let r = NOR.get(s); if (r === undefined) { if (NOR.size > 1500) NOR.clear(); NOR.set(s, r = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()); } return r; }; // os mesmos nomes e momentos voltam dezenas de vezes por ano
const sorte = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return () => { h = (h + 0x6D2B79F5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const um = (r, L) => L[Math.floor(r() * L.length)], mistura = (r, L) => { L = L.slice(); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
QZ.nor = nor; QZ.sorte = sorte;
const semente = G => [G.me.first, G.birthYear, (G.npcs[0] || {}).id, G.city].join('|');
const N9 = ['Zero', 'Um', 'Dois', 'Três', 'Quatro', 'Cinco', 'Seis', 'Sete', 'Oito', 'Nove', 'Dez', 'Onze', 'Doze'], F9 = ['Zero', 'Uma', 'Duas'];
// <m|f> o assunto · {m|f} quem escreve · [m|f] os dois juntos · %N %P os nomes
const veste = (G, t, p) => String(t).replace(/<([^<>|]*)\|([^<>|]*)>/g, (m, a, b) => (G.me.g === 'f' ? b : a)).replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (m, a, b) => (p && p.g === 'f' ? b : a)).replace(/\[([^[\]|]*)\|([^[\]|]*)\]/g, (m, a, b) => (G.me.g === 'f' && p && p.g === 'f' ? b : a)).replace(/%N/g, G.me.first).replace(/%P/g, p ? p.first : '');
QZ.veste = veste;

// ---------- quem é quem ----------
const VAGO = { conhecido: ['um conhecido', 'uma conhecida'], colega: ['um colega de trabalho', 'uma colega de trabalho'], amante: ['o caso', 'o caso'] }, VARIOS = /^(amigo|tio|primo|sobrinho|cunhado|irmao|filho|neto|ex)$/;
const papel = p => { const n = B.relName(p).toLowerCase(), v = VAGO[p.rel]; if (p.rel === 'pet') return (/a$/.test(n) && !/porquinho/.test(n) ? 'a ' : 'o ') + n; if (v) return p.g === 'f' ? v[1] : v[0]; const so = !VARIOS.test(p.rel) || B.G.npcs.filter(q => q.rel === p.rel && q.g === p.g).length < 2; return (p.g === 'f' ? (so ? 'a ' : 'uma ') : so ? 'o ' : 'um ') + n; };
const de = d => d.replace(/^o /, 'do ').replace(/^a /, 'da ').replace(/^um /, 'de um ').replace(/^uma /, 'de uma '), deQ = d => (/^(do|da|de) /.test(de(d)) ? de(d) : 'de ' + d);
QZ.deQ = deQ;
const VOZ = { mae: 'mae', pai: 'pai', padrasto: 'pai', avo: 'avo', irmao: 'irmao', namorado: 'par', noivo: 'par', conjuge: 'par', filho: 'filho', enteado: 'filho', neto: 'neto', amigo: 'amigo', melhoramigo: 'amigo', rival: 'rival' };
QZ.voz = p => (p.age < 10 && !['mae', 'pai', 'avo'].includes(p.rel) ? 'crianca' : VOZ[p.rel] || 'longe');
const PESO = { conjuge: 100, noivo: 95, mae: 90, pai: 88, filho: 84, namorado: 80, melhoramigo: 76, rival: 72, irmao: 70, neto: 66, avo: 62, padrasto: 54, enteado: 52, amigo: 50, tio: 34, primo: 32, sobrinho: 30, cunhado: 28, sogro: 27, genro: 26, chefe: 20, colega: 18, ex: 16, excon: 16 };
const perto = (G, min) => G.npcs.filter(p => p && p.alive && !p.away && p.rel !== 'pet' && PESO[p.rel] && p.first && p.age >= min && (p.rel === 'rival' || (p.bond == null ? 50 : p.bond) >= 18)).sort((a, b) => PESO[b.rel] + (b.bond || 0) / 4 - PESO[a.rel] - (a.bond || 0) / 4);
QZ.quem = G => { const v = perto(G, 5), n = {}, o = []; for (const p of v) { n[p.rel] = (n[p.rel] || 0) + 1; if (n[p.rel] <= (p.rel === 'filho' ? 4 : 2) && !o.some(q => q.first === p.first)) o.push(p); if (o.length === 9) break; } return o; };

// ---------- os fatos ----------
// o que aconteceu, com idade: [o que procurar nos momentos, "se casou com $1"]
const MARCO = [
  [/^Primeiro dia de aula/, 'foi à escola pela primeira vez'], [/^Deu os primeiros passos/, 'deu os primeiros passos'], [/^Nasceu a turma “(.+?)”/, 'entrou para a turma “$1”'], [/^Votou pela primeira vez/, 'votou pela primeira vez'], [/^Formou-se no Ensino Médio/, 'terminou o Ensino Médio'],
  [/^Formou-se em ([^(]+)/, 'se formou em $1'], [/^Primeiro emprego: /, 'arranjou o primeiro emprego'], [/^Contratad[oa] como ([^(]+)/, 'começou a trabalhar como $1'], [/^Promovid[oa] a ([^(]+)/, 'virou $1'], [/^Aposentou-se/, 'se aposentou'], [/^Casou-se com ([^ (,]+)/, 'se casou com $1'], [/^Ficou noiv[oa] de ([^ (,]+)/, 'ficou noiv<o|a> de $1'],
  [/^Começou a namorar ([^ ,(]+)$/, 'começou a namorar $1'], [/^Nasceu (o filho|a filha) ([^ (,]+)/, 'teve $1 $2'], [/^Adotou (o filho|a filha) ([^ (,]+)/, 'adotou $1 $2'], [/^(?:Nasceu|Chegou) (o neto|a neta) ([^ (,]+)/, 'ganhou $1 $2'], [/^Tirou a carteira de motorista/, 'tirou a carteira de motorista'], [/^Comprou a casa própria/, 'comprou a casa própria'],
  [/^Comprou o (S[íi]tio .+)/, 'comprou o $1'], [/^Mudou-se para ([^(]+)/, 'se mudou para $1'], [/^Viajou ((?:para|pr[ao]s?) [^(]+?)(?: \(.*| com .*| levando .*)?$/, 'viajou $1'], [/^Enterrou uma (lata|cápsula)/, 'enterrou uma lata com a turma'], [/^Abriu a cápsula do tempo/, 'abriu a cápsula do tempo'], [/^Pulou de bungee jump/, 'pulou de bungee jump'], [/^(?:Saltou|Pulou) de paraquedas/, 'saltou de paraquedas'],
  [/^Venceu o MasterBobo/, 'venceu o MasterBobo'], [/^Saiu da prisão/, 'saiu da prisão'], [/^Primeira doação de sangue/, 'doou sangue pela primeira vez'], [/^Saiu da casa dos pais/, 'saiu da casa dos pais'], [/^Viralizou/, 'viralizou na internet'], [/^Completou o álbum da Copa/, 'completou o álbum da Copa'], [/^Ganhou uma turma no banco da praça/, 'fez turma no banco da praça'], [/^Recebeu (d[ao] .+)/, 'recebeu $1'], [/^Desfilou no Carnaval pela primeira vez/, 'desfilou no Carnaval pela primeira vez']
];
const COMUM = /falec|partiu|^Sonho|^Realizou o sonho|^Tornou-se|anos da turma|^Última? d|^Últim|^Nasce|^Festa|^Fez \d|^Promov|^Contrat|^Formou|^Começou|^Mudou|^Viu |^Deu os|^Primeir|^Votou|^Aposent|^Passou a receber|^Comprou|^Quitou|^Casou|^Ficou noiv|^Adotou|^Separ|^Divorc|^Viajou|^Enterrou|^Abriu|^Pres[oa] |^Saiu|^Diss|^Tirou|^Medalha|desenhou você|^Conclu|^Ganhou um[a]? rival|\bseu |\bsua |\bvocê|prisão|[Ff]uneral|[Vv]elório|câncer|Presente de|^Chegou|homenageou|título|^Comemorou|^Alun|^Ficou (com|sabendo)|^Recebeu d|^Na desped|^Completou|^O Circo|^Campe|^Venceu|^Vice|^Foi campe|^Ganhou (uma turma|no)|^Estreou|^Desfilou|^Lançou/;
const ACAO = /^\S*(ou|eu|iu)\s|^(Foi|Fez|Pôs|Quis|Trouxe) /;
const idadeDe = m => { const x = /\baos (\d+)\b/.exec(m.t); return x && Math.abs(x[1] - m.age) < 3 ? +x[1] : m.age; };
let cache = null;
const doAno = G => { const s = [semente(G), G.year, G.moments.length, G.npcs.length, G.dead ? 1 : 0].join(); return cache && cache.s === s ? cache : (cache = { s, T: monta(G), L: null }); }, serve4 = f => f.c.t && opcoes(f, sorte(f.k)).length === 4;
QZ.fatos = G => { const c = doAno(G); return c.L || (c.L = c.T.filter(serve4)); };
// só para saber se já dá uma prova (o convite pergunta todo ano): para de conferir na sexta. Quem embrulha QZ.fatos só acrescenta
const bastam = G => { const c = doAno(G); if (c.L) return c.L.length >= 6; let n = 0; return c.T.some(f => serve4(f) && ++n >= 6); };
const monta = G => {
  const N = G.me.first, g = (m, f) => (G.me.g === 'f' ? f : m), L = [], M = G.moments || [], fl = G.flags || {}, inf = G.inf || {}, X9 = t => veste(G, t);
  const acha = re => { for (const m of M) { const x = re.exec(m.t); if (x) return { a: idadeDe(m), x, m }; } return null; }, todos = re => M.map(m => { const x = re.exec(m.t); return x && { a: idadeDe(m), x, m }; }).filter(Boolean);
  const NP = (G.npcs || []).filter(p => p && p.first), vivos = NP.filter(p => p.rel !== 'pet'), pets = NP.filter(p => p.rel === 'pet').sort((a, b) => a.met - b.met), conta = {};
  NP.forEach(p => { const k = nor(p.first); conta[k] = (conta[k] || 0) + 1; }); // dois com o mesmo nome confundem a correção: o nome repetido só entra se for a resposta
  const G1 = vivos.filter(p => conta[nor(p.first)] === 1 && nor(p.first) !== nor(N)).map(p => ({ t: p.first, d: papel(p), k: 'g', g: p.g, r: p.rel })), B1 = pets.filter(p => conta[nor(p.first)] === 1).map(p => ({ t: p.first, d: papel(p), k: 'b', g: p.g })), GB = G1.concat(B1);
  const achaP = n => NP.find(p => nor(p.first) === nor(n)), dP = (n, d) => { const p = achaP(n); return p ? papel(p) : d || 'essa pessoa'; }, kP = n => { const p = achaP(n); return p && p.rel === 'pet' ? 'b' : 'g'; };
  const falsos = gg => X.NOMES[gg === 'f' ? 'f' : 'm'];
  const põe = o => { o.e = o.e || []; o.f = (o.f || []).map(X9); o.no = o.no || []; o.q = o.q || []; if (o.c && o.c.t) L.push(o); };
  const gente = (k, gr, t, n, d, a, mais) => põe(Object.assign({ k, g: gr, t, c: { t: n, d, k: kP(n), g: (achaP(n) || {}).g }, e: GB, f: falsos((achaP(n) || {}).g || 'm').concat(falsos((achaP(n) || {}).g === 'f' ? 'm' : 'f')), a, q: [n] }, mais || {}));
  let r;
  // primeira infância
  if ((r = acha(/^Primeira palavra: “(.+?)”/))) põe({ k: 'palavra', g: 'palavra', t: `Qual foi a primeira palavra de ${N}?`, c: { t: `“${r.x[1]}”`, d: 'a primeira palavra', k: '' }, f: X.FILL.palavra.map(x => `“${x}”`), a: 1 });
  if ((r = acha(/^Festa de 1 ano: tema (.+)/))) põe({ k: 'festa1', g: 'festa', t: `Qual foi o tema da festa de 1 ano de ${N}?`, c: { t: B.cap(r.x[1]), d: 'o tema da festa de 1 ano', k: '' }, e: (inf.L || []).filter(x => /^Festa de [2-9]/.test(x[1]) && /^Tema: /.test(x[3])).map(x => ({ t: B.cap(x[3].slice(6)), d: `o tema da festa de ${x[2]} anos`, k: 'ig' })), f: X.FILL.festa.map(B.cap), a: 1 });
  if (inf.pel && inf.pel.n) põe({ k: 'naninha', g: 'naninha', t: `Que nome ${N} deu ${inf.pel.a === 'a' ? 'à' : 'ao'} ${inf.pel.t}${inf.pel.t === 'naninha' ? '' : ' de pelúcia'}?`, c: { t: inf.pel.n, d: `${inf.pel.a} ${inf.pel.t}${inf.pel.t === 'naninha' ? '' : ' de pelúcia'}`, k: 'c' }, e: B1, f: X.FILL.naninha, a: 2 });
  if ((r = acha(/^Nasceu em (.+)/))) { const pk = (G.cd && G.cd.nk) || G.country, ci = ((B.COUNTRIES[pk] || B.COUNTRIES.BR).cities || []); põe({ k: 'nasceu', g: 'nasceu', t: `Em que cidade ${N} nasceu?`, c: { t: r.x[1], d: 'a cidade em que nasceu', k: 'l' }, e: cidades(G).filter(c => nor(c.t) !== nor(r.x[1])), f: ci, a: 0 }); }
  const pg = n => (inf.L || []).find(x => x[1] === n);
  if ((r = pg('Adeus, fralda')) && (r = /^Com (?:o |a )?(?:seu|sua) [^A-ZÀ-Ú]*([A-ZÀ-Ú]\S+) de t[ée]cnic/.exec(r[3]))) gente('fralda', 'quem', `Quem treinou ${N} para largar a fralda?`, r[1], dP(r[1]), 2);
  if ((r = pg('Primeiros passos'))) põe({ k: 'passos', g: 'miudo', t: `Como foram os primeiros passos de ${N}?`, c: { t: r[3].replace(/\bseu\b/g, 'o').replace(/\bsua\b/g, 'a').replace(/^Pra /, 'Para '), d: 'o jeito certo', k: '' }, f: X.FILL.passos.filter(x => !(/geladeira/.test(r[3]) && /geladeira/.test(x)) && !(/controle/.test(r[3]) && /controle/.test(x))), a: 1 });
  // escola
  if (G.dst && G.dst.n && G.dst.n.n) põe({ k: 'apelido', g: 'apelido', t: `Que apelido pegou em ${N} na escola?`, c: { t: G.dst.n.n, d: 'o apelido da escola', k: 'c' }, e: coisas(G, 'x').concat(B1), f: X.FILL.apelido, no: [(G.rv || {}).ap], a: G.dst.n.a || 10 });
  const es = G.es || {}, prof = (es.old || []).concat((es.staff && es.staff.L || []).map(x => Object.assign({ k: es.staff.k }, x))).filter(x => x && x.n), AREA = { port: ['BR', 'PT', 'AO', 'BO'].includes(G.country) || /^(BR|PT|AO)$/.test(fl.tr_born) ? 'Português' : 'Redação', mat: 'Matemática', hum: 'História', ef: 'Educação Física' }, FASE = { fund1: 'primário', fund2: 'fundamental', medio: 'Ensino Médio' }, PA = (x, y) => `${x.g === 'f' ? 'a' : 'o'} ${x.r === 'coord' ? (x.g === 'f' ? 'coordenadora' : 'coordenador') : (x.g === 'f' ? 'professora' : 'professor') + (AREA[x.r] ? ' de ' + AREA[x.r] : '')}`;
  prof.filter(x => AREA[x.r] && FASE[x.k]).slice(0, 4).forEach(x => põe({ k: 'prof_' + x.r + x.k, g: 'prof', t: `Quem dava aula de ${AREA[x.r]} para ${N} no ${FASE[x.k]}?`, c: { t: x.n, d: PA(x), k: 'g', g: x.g }, e: prof.filter(y => y.r !== x.r).map(y => ({ t: y.n, d: PA(y), k: 'g', g: y.g })).concat(G1), f: falsos(x.g).concat(falsos(x.g === 'f' ? 'm' : 'f')), no: prof.filter(y => y.r === x.r).map(y => y.n).filter(n => nor(n) !== nor(x.n)), a: x.k === 'fund1' ? 7 : x.k === 'fund2' ? 12 : 16 }));
  if ((r = acha(/^Nasceu a turma “(.+?)”/))) põe({ k: 'turma', g: 'turma', t: `Como se ${G.dead ? 'chamava' : 'chama'} a turma de ${N}?`, c: { t: r.x[1], d: 'a turma', k: 'c' }, e: coisas(G, 'turma'), f: X.FILL.turma, a: r.a });
  const cap = G.ig && G.ig.cap; if (cap && cap.ob) põe({ k: 'lata', g: 'solto', t: `O que ${N} pôs na cápsula do tempo da turma?`, c: { t: B.cap(cap.ob), d: `o que ${N} pôs lá dentro`, k: '' }, e: (cap.rs || []).filter(x => x && x[1] && achaP2(NP, x[0])).map(x => ({ t: B.cap(x[1]), d: `o que ${achaP2(NP, x[0]).first} pôs na lata`, k: 'ig' })), f: X.FILL.lata.filter(x => !/moeda|meia|chave/.test(cap.ob) || nor(x).split(' ')[1] !== nor(cap.ob).split(' ')[1]), a: (cap.y || G.year) - G.birthYear });
  const grau = ((G.edu && G.edu.degrees) || []), cur = todos(/^Formou-se em ([^(]+)/).filter(x => !/aos \d/.test(x.x[1])); if (cur.length) { const c = cur[0], tem = grau.map(nor).join(' | '); põe({ k: 'curso', g: 'curso', t: `Em que ${N} se formou aos ${c.a} anos?`, c: { t: c.x[1].trim(), d: 'o diploma', k: '' }, e: ((G.cs && G.cs.certs) || []).map(x => ({ t: x.n, d: 'um curso livre', k: 'ig' })), f: X.FILL.curso.filter(x => !tem.includes(nor(x))), no: cur.slice(1).map(x => x.x[1]), a: c.a }); }
  // trabalho
  const meus = todos(/^(?:Contratad[oa] como|Promovid[oa] a) ([^(]+)/), eraDe = NP.filter(p => p.g === B.G.me.g && ['mae', 'pai', 'conjuge', 'irmao', 'filho', 'avo'].includes(p.rel) && p.job && p.job.length < 34 && !/^Aposentad|^Estudant|^Dona de casa/.test(p.job)).map(p => ({ t: p.job, d: `o trabalho ${deQ(papel(p))}`, k: 't' }));
  const con = todos(/^Contratad[oa] como ([^(]+)/); if (con.length) { const c = con[0]; põe({ k: 'emprego', g: 'emprego', t: `Que emprego ${N} arranjou aos ${c.a} anos?`, c: { t: c.x[1].trim(), d: `o emprego dos ${c.a} anos`, k: 't' }, e: meus.filter(x => Math.abs(x.a - c.a) > 1).map(x => ({ t: x.x[1].trim(), d: `o trabalho dos ${x.a} anos`, k: 't' })).concat(eraDe), f: X.FILL.emprego, no: con.filter(x => x !== c && Math.abs(x.a - c.a) <= 1).map(x => x.x[1]), a: c.a }); }
  const nb = (G.biz || []).filter(b => b.name); if (nb.length) põe({ k: 'negocio', g: 'negocio', t: `Que nome ${N} deu ao negócio (${nb[0].type.toLowerCase()})?`, c: { t: nb[0].name, d: 'o negócio', k: 'c' }, e: coisas(G, 'biz'), f: X.FILL.negocio, no: nb.slice(1).map(b => b.name), a: G.me.age - (nb[0].yrs || 0) });
  if (G.si && G.si.nm && G.si.tp === 'dono') põe({ k: 'sitio', g: 'negocio', t: `Como se ${G.dead ? 'chamava' : 'chama'} o sítio de ${N}?`, c: { t: G.si.nm, d: 'o sítio', k: 'c' }, e: coisas(G, 'sitio'), f: X.FILL.sitio, no: G.assets.filter(a => a.cat === 'sitio').map(a => a.name), a: 40 });
  if (G.tube && G.tube.name) põe({ k: 'canal', g: 'negocio', t: `Que nome ${N} deu ao canal no BoboTube?`, c: { t: G.tube.name, d: 'o canal', k: 'c' }, e: coisas(G, 'canal'), f: X.FILL.canal, a: 25 });
  const lv = ((G.lv && G.lv.b) || []).filter(b => b.t && b.t.length < 44 && b.t !== 'Teste'); if (lv.length) põe({ k: 'livro', g: 'negocio', t: lv.length > 1 ? `Qual destes livros ${N} escreveu?` : `Que livro ${N} escreveu?`, c: { t: lv[0].t, d: 'o livro', k: 'c' }, e: coisas(G, 'livro'), f: X.FILL.livro, no: lv.slice(1).map(b => b.t), a: (lv[0].y || G.year) - G.birthYear });
  // amor e família
  const noMesmo = (re, a) => todos(re).filter(x => x.a === a).map(x => x.x[1]);
  [['namoro', /^Começou a namorar ([^ ,(]+)$/, 'começou a namorar'], ['casou', /^Casou-se com ([^ (,]+)/, 'se casou'], ['noivou', /^Ficou noiv[oa] de ([^ (,]+)/, 'ficou noiv<o|a>']].forEach(([k, re, v]) => { const x = acha(re); if (x) gente(k, 'amor', `Com quem ${N} ${X9(v)} aos ${x.a} anos?`, x.x[1], dP(x.x[1], 'o amor daquele ano'), x.a, { no: noMesmo(re, x.a).filter(n => nor(n) !== nor(x.x[1])) }); });
  const fs = todos(/^(Nasceu|Adotou) (o filho|a filha) ([^ (,]+)/); if (fs.length) { const x = fs[0]; gente('filho', 'filho', `Qual é o nome d${x.x[2]} que chegou quando ${N} tinha ${x.a} anos?`, x.x[3], x.x[2], x.a, { no: fs.slice(1).filter(y => Math.abs(y.a - x.a) < 1).map(y => y.x[3]).concat(vivos.filter(p => p.rel === 'filho' && p.met === x.a && nor(p.first) !== nor(x.x[3])).map(p => p.first)) }); }
  const fam = (rel, k, txt, a, gr) => { const v = vivos.filter(p => p.rel === rel && conta[nor(p.first)] === 1); if (!v.length) return; const p = v[v.length > 1 ? (nor(N).length % v.length) : 0]; põe({ k, g: gr || 'quem', t: txt(p), c: { t: p.first, d: papel(p), k: 'g', g: p.g }, e: GB.filter(x => x.r !== rel && !(rel === 'rival' && x.r === 'inimigo')), f: falsos(p.g), no: v.filter(q => q !== p).map(q => q.first), a, q: [p.first] }); };
  fam('neto', 'neto', p => `Qual destas pessoas é ${p.g === 'f' ? 'neta' : 'neto'} de ${N}?`, 60, 'filho'); fam('rival', 'rivalnome', p => `Quem ${p.alive && !G.dead ? 'é' : 'era'} ${p.g === 'f' ? 'a' : 'o'} rival de ${N}?`, 15);
  if ((r = acha(/^Festa surpresa de (\d+) anos, armada por ([^ ,(]+)/))) gente('surpresa', 'quem', `Quem armou a festa surpresa de ${r.x[1]} anos de ${N}?`, r.x[2], dP(r.x[2]), +r.x[1]);
  // bichos
  if (pets.length && conta[nor(pets[0].first)] === 1 && (pets.length < 2 || pets[1].met > pets[0].met) && todos(/^Adotou ([^ ,]+), um[a]? /).every(x => pets.some(p => nor(p.first) === nor(x.x[1])) || x.a > pets[0].met)) põe({ k: 'bicho1', g: 'bicho', t: `Qual foi o primeiro bicho de ${N}?`, c: { t: pets[0].first, d: papel(pets[0]), k: 'b', g: pets[0].g }, e: B1.filter(x => x.t !== pets[0].first).map(x => Object.assign({}, x, { k: 'b' })).concat(G1), f: X.FILL.naninha, a: pets[0].met || 0 });
  { const p = pets.filter(q => conta[nor(q.first)] === 1 && q.species && q.first.length > 1).pop(); if (p) { const s = papel(p).replace(/^o /, 'Um ').replace(/^a /, 'Uma '), raiz = nor(p.species).slice(0, 3); põe({ k: 'especie', g: 'bicho', t: `Na vida de ${N}, ${p.first} era o quê?`, c: { t: s, d: 'a espécie', k: '' }, f: X.FILL.bicho.filter(x => nor(x).split(' ')[1].slice(0, 3) !== raiz), a: p.met || 0 }); } }
  // lugares
  { const mo = ((G.cd && G.cd.morou) || []).slice(1).filter(x => x.c && x.from - G.birthYear > 0), x = mo[0]; if (x) { const a = x.from - G.birthYear; põe({ k: 'mudou', g: 'lugar', t: `Para onde ${N} se mudou aos ${a} anos?`, c: { t: x.c, d: 'a mudança certa', k: 'l' }, e: cidades(G).filter(c => nor(c.t) !== nor(x.c)), f: (B.COUNTRIES[G.country] || B.COUNTRIES.BR).cities || [], no: mo.slice(1).filter(y => Math.abs(y.from - x.from) < 1).map(y => y.c), a }); } }
  { const RV = /^Viajou (?:para|pr[ao]s?) (?:o |a |os |as )?([^(]+?)(?: \(.*| com .*| levando .*)?$/, v = todos(RV); if (v.length) { const x = v[0]; põe({ k: 'viagem', g: 'lugar', t: `Para onde ${N} viajou aos ${x.a} anos?`, c: { t: x.x[1], d: `a viagem dos ${x.a} anos`, k: 'l' }, e: v.slice(1).filter(y => y.a !== x.a).map(y => ({ t: y.x[1], d: `a viagem dos ${y.a} anos`, k: 'l' })), f: X.FILL.viagem, no: v.slice(1).filter(y => y.a === x.a).map(y => y.x[1]), a: x.a }); } }
  // gostos
  const T9 = B.sys.time && B.sys.time.teams, tc = G.tc; if (T9 && tc && tc.t && T9[tc.t]) {
    põe({ k: 'time', g: 'time', t: `Para que time ${N} ${G.dead ? 'torcia' : 'torce'}?`, c: { t: T9[tc.t].s, d: 'o time', k: '' }, e: vivos.filter(p => p.tc && p.tc !== '-' && T9[p.tc] && p.tc !== tc.t && ['mae', 'pai', 'avo', 'irmao', 'conjuge', 'namorado', 'amigo', 'melhoramigo', 'rival'].includes(p.rel)).map(p => ({ t: T9[p.tc].s, d: `o time ${deQ(papel(p))}`, k: 'ig' })), f: Object.keys(T9).map(k => T9[k].s), no: [tc.ant && T9[tc.ant] && T9[tc.ant].s], a: 5, tc: tc.t });
    if (tc.by && tc.by.n && !tc.self && !tc.ant && achaP(tc.by.n)) gente('batismo', 'quem', `Quem escolheu o time de ${N} (${T9[tc.t].s})?`, tc.by.n, dP(tc.by.n), 0);
  }
  const SG = ['Áries', 'Touro', 'Gêmeos', 'Câncer', 'Leão', 'Virgem', 'Libra', 'Escorpião', 'Sagitário', 'Capricórnio', 'Aquário', 'Peixes']; if (Array.isArray(G.me.sign) && SG.includes(G.me.sign[0])) põe({ k: 'signo', g: 'signo', t: `De que signo ${G.dead ? 'era' : 'é'} ${N}?`, c: { t: G.me.sign[0], d: 'o signo', k: '' }, f: SG, a: 0 });
  const sn = todos(/^Sonho: (.+)/); if (sn.length) { const x = sn[0], D = (B.sys.dreams && B.sys.dreams.LIST) || [], ja = sn.map(y => nor(y.x[1]).slice(0, 9)); põe({ k: 'sonho', g: 'sonho', t: `Com o que ${N} sonhava aos ${x.a} anos?`, c: { t: x.x[1], d: 'o sonho', k: '' }, e: sn.slice(1).filter(y => y.a !== x.a).map(y => ({ t: y.x[1], d: `o sonho dos ${y.a} anos`, k: 'ig' })), f: D.map(d => d.n).filter(n => n && !ja.includes(nor(n).slice(0, 9))), no: sn.slice(1).filter(y => y.a === x.a).map(y => y.x[1]), a: x.a }); }
  { const S = Object.entries(G.skills || {}).filter(([k, v]) => v > 0 && B.SKILLS[k]).sort((a, b) => b[1] - a[1]); if (S.length > 1 && S[0][1] >= 25 && S[0][1] - S[1][1] >= 10) põe({ k: 'habil', g: 'habil', t: `Em que ${N} ${G.dead ? 'era' : 'é'} melhor?`, c: { t: B.SKILLS[S[0][0]].name, d: 'o talento', k: '' }, e: S.slice(1, 6).map(([k]) => ({ t: B.SKILLS[k].name, d: 'só um esforço', k: 'ig' })), f: Object.keys(B.SKILLS).filter(k => k !== S[0][0]).map(k => B.SKILLS[k].name), a: 30 }); }
  // causos
  if ((r = acha(/^Ganhou um[a]? rival, ([^,]+), por causa (d\S+ .+)/)) && B.sys.rival && B.sys.rival.OR) põe({ k: 'rival', g: 'rival', t: `Por que ${N} e ${r.x[1]} viraram rivais?`, c: { t: B.cap(`por causa ${r.x[2]}`), d: 'o motivo', k: '' }, f: Object.values(B.sys.rival.OR).filter(o => o && o.d && !nor(r.x[2]).includes(nor(o.d).split(' ').pop())).map(o => B.cap(`por causa ${o.d}`)).concat(['Por causa de um empréstimo de três reais', 'Por causa de uma vaga na sombra']), a: r.a, q: [r.x[1]] });
  if ((r = acha(/^Pres[oa] por (.+)/)) && r.x[1].length < 40) põe({ k: 'preso', g: 'preso', t: `Por que ${N} foi pres${g('o', 'a')} aos ${r.a} anos?`, c: { t: B.cap(r.x[1]), d: 'o crime', k: '' }, f: X.FILL.crime, no: (G.record || []).map(x => x.crime), a: r.a });
  if ((r = acha(/^Disse para ([^ :]+): “(.+)”$/)) && r.x[2].length < 70) põe({ k: 'frase', g: 'solto', t: `Complete. ${N} olhou para ${r.x[1]} e disse:`, c: { t: `“${r.x[2]}”`, d: 'a frase', k: '' }, f: X.FILL.frase.map(x => `“${x}”`), a: r.a, q: [r.x[1]] });
  // idades, ordem, verdade e mentira
  const mk = []; for (const [re, f] of MARCO) for (const x of todos(re)) mk.push({ a: x.a, ph: X9(f.replace(/\$(\d)/g, (m, i) => (x.x[i] || '').trim())) }); const uni = mk.filter(m => m.ph.length < 62 && mk.filter(y => y.ph === m.ph).length === 1), idd = uni.filter(m => m.a >= 5);
  // a idade de um acontecimento parecido (a habilitação de moto, a quitação do sítio) não serve de alternativa
  const nM = idd.length ? M.map(z => nor(z.t)) : [], vizinhas = m => { const w = nor(m.ph).split(' ').slice(1).filter(x => x.length > 4); return w.length ? M.filter((z, j) => { const t = nM[j]; return w.every(x => t.includes(x)); }).flatMap(z => [z.age, idadeDe(z)]).filter(n => n !== m.a).map(n => B.anos(n)) : []; };
  idd.forEach((m, i) => põe({ k: 'i_' + nor(m.ph).slice(0, 26), g: 'idade', t: `Com quantos anos ${N} ${m.ph}?`, no: vizinhas(m), c: { t: B.anos(m.a), d: 'a idade certa', k: 'i', n: m.a }, e: idd.filter(y => Math.abs(y.a - m.a) > 2).map(y => ({ t: B.anos(y.a), d: y.ph, k: 'i', n: y.a })), f: [3, 5, 8, 11, 14].map(d => m.a + (i % 2 ? d : -d)).filter(n => n >= 5 && n <= Math.max(18, G.me.age)).map(n => B.anos(n)), a: m.a, pe: 1 }));
  { const s = uni.filter(m => !/^deu os primeiros|^foi à escola/.test(m.ph)).sort((a, b) => a.a - b.a); for (let i = 0; i + 3 < s.length && i < 3; i++) { const e = s.slice(i + 1).filter(y => y.a - s[i].a >= 2); if (e.length >= 3) põe({ k: 'ordem' + i, g: 'ordem', t: `O que ${N} fez primeiro?`, c: { t: B.cap(s[i].ph), d: 'a primeira', k: 'o', n: s[i].a }, e: e.map(y => ({ t: B.cap(y.ph), d: '', k: 'o', n: y.a })), a: s[i].a, no: s.slice(0, i).map(y => B.cap(y.ph)), so: 1 }); } }
  const raro = M.filter(m => !COMUM.test(m.t) && ACAO.test(m.t) && m.t.length <= 78 && m.t.length > 14 && !/["“].{30}/.test(m.t)), vida = () => M.map(m => m.t).join(' ') + ' ' + (G.log || []).map(b => b.items.map(i => i.t).join(' ')).join(' '), tx = raro.length ? vida() : '', falso = raro.length ? X.FALSO.filter(x => !x[1].test(tx)).map(x => X9(x[0])) : [];
  if (falso.length >= 3) raro.slice(0, 14).forEach((m, i) => põe({ k: 'causo' + i, g: 'causo', t: `Só uma destas aconteceu com ${N}. Qual?`, c: { t: m.t, d: 'a verdadeira', k: 'v' }, f: falso, a: m.age, so: 1 }));
  if (falso.length && raro.length >= 3) põe({ k: 'mentira', g: 'causo', t: `Três destas aconteceram com ${N}. Qual é a mentira?`, c: { t: falso[nor(N).length % falso.length], d: 'a mentira', k: 'x' }, e: raro.map(m => ({ t: m.t, d: '', k: 'v', n: idadeDe(m) })), a: 30, so: 1 });
  // contas
  const nf = vivos.filter(p => p.rel === 'filho').length, ni = vivos.filter(p => p.rel === 'irmao').length, nn = vivos.filter(p => p.rel === 'neto').length, nc = new Set(((G.cd && G.cd.morou) || []).map(x => nor(x.c))).size, ncs = todos(/^Casou-se com/).length;
  const C9 = [[nf, 'o número de filhos', 0], [ni, 'o número de irmãos', 0], [nn, 'o número de netos', 0], [nc, 'o número de cidades', 1], [ncs, 'o número de casamentos', 0], [pets.length, 'o número de bichos', 0]], num = (n, f) => (f && F9[n]) || N9[n] || String(n);
  const ct = (k, i, t, a) => { const n = C9[i][0], f = C9[i][2] || k === 'ncasou'; põe({ k, g: 'conta', t, c: { t: num(n, f), d: 'a conta certa', k: 'n', n }, e: C9.filter((x, j) => j !== i && x[0] !== n && x[0] > 0).map(x => ({ t: num(x[0], f), d: x[1], k: 'n', n: x[0] })), f: [n + 1, n + 2, n - 1, n + 4].filter(y => y > 0).map(y => num(y, f)), a }); };
  if (nf && nf === fl.kids) ct('nfilhos', 0, `Quantos filhos ${N} teve?`, 45); if (nc > 1) ct('ncidades', 3, `Em quantas cidades ${N} morou?`, 50); if (ncs && ncs === fl.marriages) ct('ncasou', 4, `Quantas vezes ${N} se casou?`, 50);
  return L;
};
const achaP2 = (NP, id) => NP.find(p => p.id === id);
const cidades = G => { const mo = (G.cd && G.cd.morou) || [], o = []; mo.forEach((x, i) => { if (x.c && !o.some(y => nor(y.t) === nor(x.c))) o.push({ t: x.c, d: i === 0 ? 'a cidade em que nasceu' : `a casa dos ${x.from - G.birthYear} anos`, k: 'l' }); }); return o; };
// tudo o que ganhou nome nesta vida, para enganar quem não prestou atenção
const coisas = (G, menos) => { const o = [], p = (k, t, d) => { if (t && k !== menos && String(t).length < 40) o.push({ t: String(t), d, k: 'c' }); }, r = (G.moments || []).map(m => /^Nasceu a turma “(.+?)”/.exec(m.t)).find(Boolean); if (r) p('turma', r[1], 'a turma'); (G.biz || []).forEach(b => p('biz', b.name, 'o negócio')); if (G.si && G.si.nm) p('sitio', G.si.nm, 'o sítio'); if (G.tube) p('canal', G.tube.name, 'o canal'); ((G.lv && G.lv.b) || []).forEach(b => b.t !== 'Teste' && p('livro', b.t, 'o livro')); if (G.mu && G.mu.b) p('banda', G.mu.b.n, 'a banda'); if (G.dst && G.dst.n && menos !== 'x') p('apelido', G.dst.n.n, 'o apelido da escola'); return o; };

// quatro alternativas: a certa e três comprovadamente falsas, de preferência da mesma vida
const opcoes = (f, r) => {
  const ja = [nor(f.c.t)].concat(f.no.filter(Boolean).map(nor)), parecido = n => !n || ja.some(j => j && (j === n || (n.length > 4 && j.length > 4 && (j.includes(n) || n.includes(j))))), num = f.c.k === 'i' || f.c.k === 'n', o = [];
  const tenta = x => { const n = nor(x.t); if (o.length >= 3 || (num ? ja.includes(n) : parecido(n))) return; if (f.c.k === 'i' && o.concat(f.c).some(y => Math.abs(parseInt(y.t) - parseInt(x.t)) < 2)) return; ja.push(n); o.push(x); };
  const e = mistura(r, f.e), max = f.c.k === 'g' ? 3 : f.so ? 3 : 2; if (f.c.k === 'g') { const b = e.filter(x => x.k === 'b')[0]; if (b && r() < 0.75) tenta(b); } // um bicho no meio da gente
  for (const x of e) if (o.length < max) tenta(x); for (const t of mistura(r, f.f)) tenta({ t, d: '', k: 'x' }); for (const x of e) tenta(x);
  return o.length < 3 ? [] : mistura(r, [f.c].concat(o));
};
QZ.opcoes = opcoes;

// ---------- montar uma prova ----------
const CHATO = { nasceu: 1, signo: 1, neto: 1 };
QZ.sorteia = (G, r, n, o = {}) => {
  const fam = f => (f.pe ? 'idade' : /^causo|^mentira|^ordem/.test(f.k) ? 'vf' : /^prof_/.test(f.k) ? 'prof' : f.k === 'batismo' ? 'time' : f.g), diz = f => (f.c.k === 'g' || f.c.k === 'b' ? nor(f.c.t) : f.k), entrega = (x, y) => ` ${nor(x.t)} `.includes(` ${nor(y.c.t)} `), wf = {}, T = [], g = {};
  // cada assunto tem a mesma chance, por mais moldes que tenha; ganha um pouco o que engana com coisa da mesma vida
  const L = QZ.fatos(G).filter(f => !(o.fora && o.fora(f))), P = mistura(r, L).map(f => { const k = fam(f); if (wf[k] == null) wf[k] = r(); return { f, w: wf[k] + r() * 0.3 + (CHATO[f.k] ? -0.35 : 0) + (f.e.length > 1 || k === 'vf' ? 0.15 : 0) + (/^mentira|^ordem/.test(f.k) ? 0.12 : 0) }; }).sort((x, y) => y.w - x.w).map(x => x.f);
  const jaFoi = (G.qz && G.qz.pq) || [];
  if (o.volta) { const f = L.find(x => x.k === o.volta); if (f) { T.push(f); g[fam(f)] = 1; } }
  for (const teto of [1, 2, 9]) for (const f of P) { if (T.length >= n) break; const k = fam(f); if (teto < 9 && jaFoi.includes(f.k)) continue; if (T.includes(f) || (g[k] || 0) >= teto || T.some(x => diz(x) === diz(f) || x.t === f.t || entrega(x, f) || entrega(f, x))) continue; g[k] = (g[k] || 0) + 1; T.push(f); }
  return T.length < n ? T : o.volta ? [T[1], T[2], T[0]].concat(T.slice(3)).filter(Boolean) : T;
};

// ---------- quem sabe o quê ----------
const TEMA = { palavra: 0, festa: 0, naninha: 0, nasceu: 0, apelido: 1, prof: 1, turma: 1, curso: 1, emprego: 2, negocio: 2, amor: 3, filho: 4, quem: 4, bicho: 5, lugar: 6, time: 7, signo: 7, sonho: 7, habil: 7, rival: 3, causo: 7, solto: 7, miudo: 0, ordem: 8, idade: 8, conta: 8, preso: 6 };
const SABE = { mae: [0.88, 0.7, 0.35, 0.35, 0.85, 0.75, 0.6, 0.5, 0.55], pai: [0.45, 0.35, 0.5, 0.25, 0.75, 0.55, 0.55, 0.45, 0.3], avo: [0.65, 0.35, 0.15, 0.25, 0.75, 0.45, 0.35, 0.45, 0.3], irmao: [0.55, 0.65, 0.5, 0.6, 0.8, 0.75, 0.6, 0.6, 0.4], par: [0.35, 0.35, 0.8, 0.7, 0.8, 0.75, 0.8, 0.75, 0.55], filho: [0.2, 0.25, 0.5, 0.4, 0.75, 0.7, 0.55, 0.5, 0.25], neto: [0.15, 0.15, 0.3, 0.25, 0.65, 0.5, 0.35, 0.4, 0.15], amigo: [0.25, 0.7, 0.6, 0.75, 0.5, 0.6, 0.55, 0.65, 0.4], rival: [0.94, 0.96, 0.97, 0.97, 0.95, 0.94, 0.97, 0.93, 0.95], longe: [0.15, 0.2, 0.35, 0.3, 0.5, 0.35, 0.35, 0.3, 0.2], crianca: [0.15, 0.1, 0.12, 0.1, 0.5, 0.75, 0.25, 0.35, 0.08] };
const chegou = p => (['mae', 'pai', 'avo'].includes(p.rel) ? 0 : Math.max(0, p.met || 0));
QZ.chance = (G, p, f) => { const v = QZ.voz(p); if (nor(f.c.t) === nor(p.first)) return 1; if (f.tc && p.tc === f.tc) return 0.97; let c = (SABE[v] || SABE.longe)[TEMA[f.g] ?? 7]; if (v !== 'rival') { if (f.a < chegou(p) - 1 && v !== 'filho' && v !== 'neto' && v !== 'crianca') c *= 0.6; c *= 0.72 + (p.bond == null ? 50 : p.bond) / 250; } return Math.max(0.04, Math.min(0.97, c)); };

const limpa = (G, t, f, p, x, y) => B.cap(veste(G, t.replace(/^[+-]/, ''), p).replace(/\{c\}/g, () => f.c.t.replace(/\.$/, '')).replace(/\{x\}/g, () => String(x || '').replace(/\.$/, '')).replace(/\{y\}/g, y || ''));
const serve = (G, t, p, f) => (t[0] === '+' ? p.age > G.me.age && p.met === 0 : t[0] === '-' ? f.a < chegou(p) : true);
// uma resposta: { ok, t (o que a pessoa escreveu), x (o miolo, se errou) }. usadas: frases que já saíram nesta prova
const novaF = (r, L) => (L.length && B.fresco ? B.fresco('qz_l', L) : um(r, L));
QZ.responde = (G, p, f, r, usadas, antes) => {
  const v = QZ.voz(p), V = X.V[v], eu = nor(f.c.t) === nor(p.first), pega = L => { const n = L.filter(t => serve(G, t, p, f) && !usadas.includes(t)), t = novaF(r, n.length ? n : L.filter(t => serve(G, t, p, f))); if (t) usadas.push(t); return t; };
  if (eu) return { ok: true, t: limpa(G, v === 'crianca' ? 'EU.' : pega(X.EU), f, p) };
  const velha = antes && antes[4] === f.k ? antes : null, ok = r() < (velha ? 0.5 : QZ.chance(G, p, f));
  if (ok) return { ok, t: limpa(G, velha ? um(r, X.VOLTA) : pega(V.C), f, p, '', velha && velha[0]) };
  if (velha && velha[5]) return { ok, t: limpa(G, um(r, X.TEIMA), f, p, velha[5].replace(/([^.!?…])$/, '$1.') + '\u0001', velha[0]).replace('\u0001', ''), x: velha[5] };
  const errada = opcoes(f, r).filter(x => x.t !== f.c.t && nor(x.t) !== nor(p.first)), e = um(r, errada.filter(x => x.k !== 'x').length && r() < 0.7 ? errada.filter(x => x.k !== 'x') : errada) || { t: '' }, junto = t => { const a = ` ${nor(limpa(G, t, f, p, ''))} `, b = nor(f.c.t); return b.length > 2 && a.includes(` ${b} `); };
  const R = (V.R[f.g] || []).filter(t => serve(G, t, p, f) && !usadas.includes(t) && !junto(t));
  const t = R.length && (r() < 0.72 || e.t.length > 46) ? novaF(r, R) : null; if (t) { usadas.push(t); const s = limpa(G, t, f, p); return { ok, t: s, x: s }; }
  const s = limpa(G, pega(V.D), f, p, e.t); return { ok, t: s, x: s };
};

// ---------- em vida ----------
const st = G => { if (!G.qz || typeof G.qz !== 'object') G.qz = {}; if (!Array.isArray(G.qz.h)) G.qz.h = []; return G.qz; };
QZ.antes = (G, p) => { const h = ((G.qz || {}).h || []).filter(x => x[1] === p.id); return h[h.length - 1] || null; };
QZ.jaFez = (G, p) => { const a = QZ.antes(G, p); return !!a && a[0] === G.year; };
QZ.nota = n => (Math.round(n * 10) / 10).toFixed(1).replace('.', ',').replace(',0', '');
// a prova inteira já sai resolvida: a tela só vai mostrando. { ps, q: [{ f, a: [resposta por pessoa], cola }] }
QZ.aplica = (G, ps) => {
  const r = sorte(semente(G) + G.year + ps.map(p => p.id).join()), us = ps.map(() => []), an = ps.map(p => QZ.antes(G, p)), u = an.find(a => a && a[4]);
  const T = QZ.sorteia(G, r, 5, { volta: u && u[4], fora: f => ps.some(p => f.k === 'fralda' && p.age < 14) || f.k === 'signo' && ps.some(p => p.rel === 'mae') });
  return { ps, q: T.map(f => { const a = ps.map((p, i) => QZ.responde(G, p, f, r, us[i], an[i])); let cola = ''; if (a.length > 1 && !a[0].ok && !a[1].ok && r() < 0.4) { a[1] = { ok: false, t: a[0].t, x: a[0].x }; cola = um(r, X.COLA); } return { f, a, cola }; }) };
};
// fim da prova em vida: apostas = [quantas acertou]; guarda, mexe no afeto e escreve uma linha
QZ.fecha = (G, P, apostas) => {
  const s = st(G), n = P.q.length || 1, ns = P.ps.map((p, i) => P.q.filter(q => q.a[i].ok).length), out = [];
  P.ps.forEach((p, i) => {
    const b = ns[i] / n < 0.3 ? 0 : ns[i] / n < 0.75 ? 1 : 2, L = X.V[QZ.voz(p)].F[b], fr = veste(G, B.freshPick ? B.freshPick('qz_F' + QZ.voz(p) + b, L) : L[0], p), err = P.q.find(q => !q.a[i].ok && q.a[i].x && !q.cola);
    s.h.push([G.year, p.id, ns[i], apostas, err ? err.f.k : '', err ? err.a[i].x.slice(0, 90) : '', p.first]); out.push({ p, n: ns[i], nota: ns[i] / n * 10, fr });
    if (B.bond) B.bond(p, b === 2 ? 4 : 2);
  });
  // o que já caiu espera a vez
  s.pq = (s.pq || []).concat(P.q.map(q => q.f.k)).slice(-30);
  if (s.h.length > 14) s.h.splice(0, s.h.length - 14); if (B.stat) B.stat('hap', 2);
  const m = out.map(o => `${o.p.first} tirou ${QZ.nota(o.nota)}`).join(' e '), o0 = out[0], e = P.q.find(q => !q.a[0].ok), c = o0.nota >= 7 ? 'good' : '';
  const dq = t => t.replace(/“([^”]*)”/g, '‘$1’'), ab = ['Você aplicou uma prova sobre a sua vida.', 'Prova surpresa. Matéria: você.', 'Você passou uma prova com um assunto só, que é você.', 'Folha, caneta e perguntas sobre a sua vida. Sem consulta.', 'Você corrigiu mais uma prova sobre você, de caneta vermelha.'];
  B.log(`📝 ${s.h.length < 2 ? ab[0] : B.freshPick ? B.freshPick('qz_abre', ab) : ab[0]} ${m}.${e && e.a[0].t.length < 80 ? ` Pergunta: “${dq(e.f.t)}” Resposta: “${dq(e.a[0].t)}”` : ''}`, c);
  const dez = out.find(x => x.nota === 10); if (dez && !(G.moments || []).some(x => /na prova sobre/.test(x.t))) B.memory(`${dez.p.first} tirou 10 na prova sobre ${G.me.first}`, '📝', dez.p.id);
  if (B.save) B.save(); return out;
};

// ---------- a prova final ----------
QZ.final = G => {
  const r = sorte(semente(G) + 'fim' + G.year), mi = G.me.age < 13, n = mi ? 4 : G.me.age < 25 ? 5 : 7, T = QZ.sorteia(G, r, n, {}); if (T.length < 3) return null;
  const q = T.map(f => ({ f, o: opcoes(f, r) })), s = q.map(x => x.f.k.slice(0, 3)).join('');
  return { mi, q, s, r };
};
QZ.marcadas = (G, P) => { const f = (G.qz || {}).f; return f && f.s === P.s && Array.isArray(f.r) ? f.r : []; };
QZ.marca = (G, P, r) => { const s = st(G); s.f = { s: P.s, r: r.slice() }; if (B.save && r.length === P.q.length) B.save(); };
const TE = { i: 'idade', n: 'conta', l: 'lugar', t: 'trab', c: 'coisa', ig: 'igual', o: 'ordem', v: 'aconteceu' }, dife = (a, b) => { const d = Math.abs(a - b); return d === 1 ? 'um ano' : `${d} anos`; };
// a correção: { notas, acertos, linhas: [{ ok, certa, tx }], fala }
QZ.corrige = (G, P, marc) => {
  const r = sorte(semente(G) + 'cor' + marc.join('')), us = [], pega = L => { const v = L.filter(t => !us.includes(t)), t = um(r, v.length ? v : L); us.push(t); return t; }; let certos = 0;
  const L = P.q.map(({ f, o }, i) => {
    const e = o[marc[i]], c = f.c, ok = e === c || (e && e.t === c.t); if (ok) { certos++; return { ok, tx: pega(X.CERTA) }; }
    let T = X.ERR[e.k === 'x' ? (c.k === 'i' ? 'idade0' : 'nada') : TE[e.k] || (e.k === 'b' ? (c.k === 'b' ? 'bb' : 'gb') : e.k === 'g' ? (c.k === 'b' ? 'bg' : 'gg') : e.d ? 'igual' : 'nada')]; if (P.mi) T = X.MIUDOERR;
    if (c.k === 'x' && !P.mi) T = X.ERR.aconteceu;
    if (!e.d && T !== X.ERR.nada && !P.mi && !['v', 'o', 'x'].includes(e.k)) T = X.ERR.nada;
    if (T === X.ERR.gb && (e.d === c.d || !c.d)) T = X.ERR.gb.slice(1, 3); if ((T === X.ERR.gg || T === X.ERR.bb || T === X.ERR.bg) && e.d === c.d) T = [T[0] === X.ERR.bg[0] ? X.ERR.bg[0] : X.ERR.gg[1]];
    const D = e.d || '', tx = veste(G, pega(T)).replace(/por \{de\}/, () => ('por ' + D).replace(/^por ([oa]) /, 'pel$1 ')).replace(/\{E\}/g, () => e.t.replace(/\.$/, '')).replace(/d\{de\}/g, () => deQ(D)).replace(/\{de\}/g, () => D).replace(/\{De\}/g, () => B.cap(D)).replace(/\{C\}/g, () => c.t.replace(/\.$/, '')).replace(/\{dc\}/g, () => c.d).replace(/\{ph\}/g, () => D).replace(/\{e\}/g, () => String(e.n != null ? e.n : parseInt(e.t) || '')).replace(/\{N\}/g, G.me.first).replace(/\{dif\}/g, () => dife(parseInt(e.t), parseInt(c.t))).replace(/\{ea\}/g, () => B.anos(e.n || 0)).replace(/\{ca\}/g, () => B.anos(c.n || 0));
    return { ok, certa: c.t, tx: B.cap(tx) };
  });
  const nota = certos / P.q.length * 10, fx = nota === 0 ? 0 : nota < 4.5 ? 1 : nota < 7 ? 2 : nota < 10 ? 3 : 4;
  return { certos, nota, L, fala: um(r, P.mi ? X.MIUDO : X.NOTA[fx]) };
};
// a pilha: quem ficou fez a mesma prova. A última folha traz a questão que ninguém perguntou
QZ.pilha = (G, P) => {
  const r = sorte(semente(G) + 'pilha' + G.year), todos = perto(G, 4), o = [], ct = {};
  for (const p of todos) { const v = QZ.voz(p); if ((ct[v] || 0) >= (v === 'filho' ? 2 : 1) || (v === 'longe' && o.length >= 3) || o.some(x => x.first === p.first)) continue; ct[v] = (ct[v] || 0) + 1; o.push(p); if (o.length === 5) break; }
  const OI = P.mi ? X.OITO_MIUDO : X.OITO, pode = p => OI.filter(x => x[0] === QZ.voz(p) && (!x[2] || typeof x[2] !== 'function' || x[2](G, p)) && (!x[3] || p.age >= x[3])), cand = o.filter(p => pode(p).length);
  const dono = cand.length ? (r() < 0.62 ? cand[0] : um(r, cand)) : null, F = [];
  for (const p of o) {
    const us = [], an = QZ.antes(G, p), a = P.mi ? [] : P.q.map(({ f }) => QZ.responde(G, p, f, r, us, an)), n = a.filter(x => x.ok).length, err = a.map((x, i) => [x, i]).filter(x => !x[0].ok), ce = a.map((x, i) => [x, i]).filter(x => x[0].ok), rabo = x => x[0].t.split(/[.!] /).pop(), ordem = mistura(r, err).concat(mistura(r, ce)), outra = ordem.find(x => rabo(x) !== rabo(ordem[0])), mostra = ordem.slice(0, 1).concat(outra ? [outra] : []).sort((x, y) => x[1] - y[1]).map(([x, i]) => ({ i, q: P.q[i].f.t, t: x.t, ok: x.ok, c: P.q[i].f.c.t }));
    const y = { p, voz: QZ.voz(p), n, nota: a.length ? n / a.length * 10 : null, m: mostra };
    if (p === dono) { const velha = an && !P.mi && r() < 0.6 ? an : null, l = um(r, pode(p)); y.oito = velha ? veste(G, um(r, X.OITO_Y), p).replace(/\{y\}/g, velha[0]).replace(/\{n\}/g, QZ.nota(velha[2] * 2)) : veste(G, l[1], p); y.on = um(r, X.OITO_NOTA); }
    F.push(y);
  }
  const bi = G.npcs.find(p => p.alive && !p.away && p.rel === 'pet' && /^(Cachorro|Gato|Papagaio|Coelho)$/.test(p.species)); if (bi && !P.mi) F.push({ p: bi, voz: 'bicho', nota: 10, m: [], bicho: um(r, X.BICHO[bi.species] || X.BICHO.outro) });
  const d = F.findIndex(x => x.oito); if (d >= 0) F.push(F.splice(d, 1)[0]);
  return P.mi ? F.filter(x => x.oito) : F;
};
QZ.escola = G => { const s = G.es && G.es.staff && G.es.staff.sc; return s || (G.edu && G.edu.degrees && G.edu.degrees.length < 3 && G.edu.school) || 'Escola da Vida'; };
QZ.professora = G => { const L = ((G.es && G.es.old) || []).filter(x => x.g === 'f' && x.n && x.r !== 'coord'), p = L[0]; return !p ? 'Profª substituta' : G.me.age < 45 ? `Profª ${p.n}` : `Profª substituta, no lugar da Profª ${p.n}`; };

// ---------- portas ----------
const pronta = QZ.pronta = G => { try { return QZ.quem(G).length > 0 && (bastam(G) || QZ.fatos(G).length >= 6); } catch (e) { console.error('qz', e); return false; } };
B.addMenu('people', { id: 'qz_prova', order: 32, min: 8, top: true, busca: 'prova quem me conhece pergunta perguntas quiz teste aposta família sabe sobre mim', cond: G => !G.prison && !(B.away && B.away()) && pronta(G), item: G => ({ icon: '📝', t: 'Quem me conhece?', s: ((G.qz || {}).h || []).length ? `Última prova: ${G.qz.h[G.qz.h.length - 1][6]}, nota ${QZ.nota(G.qz.h[G.qz.h.length - 1][2] * 2)}` : 'Uma prova sobre a sua vida', go: true, fn: () => B.ui.push(QZ.view) }) });
if (B.sys.descoberta && B.sys.descoberta.add) B.sys.descoberta.add({ id: 'qz', de: ['people', 'qz_prova'], tela: /^Quem me conhece\?$/, ja: G => !!((G.qz || {}).h || []).length, ok: G => (G.me.age < 14 || G.prison || !pronta(G) ? 0 : G.me.age >= 30 ? 2 : 1),
  t: [G => { const p = QZ.quem(G).find(x => x.age >= 14 && x.rel !== 'rival'); return p ? `📝 ${B.sys.descoberta.nome(p)} disse numa mesa de seis pessoas que sabe tudo da sua vida. Você ficou com vontade de aplicar uma prova.` : ''; }, G => { const p = QZ.quem(G).find(x => ['filho', 'neto', 'irmao'].includes(x.rel) && x.age >= 9); return p ? `📝 ${B.sys.descoberta.nome(p)} contou a história da sua infância para uma visita. Errou a cidade, o ano e o cachorro. Alguém precisa corrigir isso.` : ''; }] });
})();
