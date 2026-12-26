/* BoboLife — O mistério do bairro: motor, quadro de cortiça, acusação e casos-relâmpago (prefixo mq_, estado G.mq).
   Os textos dos casos ficam em js/sys/misterio_casos.js, que carrega ANTES deste.

   Como funciona
   · Um caso nasce sozinho (uma linha no diário), com cinco suspeitos e o culpado já sorteado. Nada muda depois: a ficha de cada
     um é uma fotografia do começo do caso (hábitos, altura do sapato, cara no retrato).
   · Pista = um hábito do culpado (DIMS), um medo que ele não tem, um álibi que inocenta alguém ou, por último, o motivo.
     gera() sorteia até as pistas apontarem juntas para uma pessoa só. Só acontece coisa nova em ano em que o culpado pode agir.
   · Quem não abre o quadro lê uma linha a cada dois a quatro anos, e às vezes fica sabendo da verdade no fim.
   · D.EU: o culpado é o jogador, por algo que ele fez mesmo na infância (G.mq.f guarda o feito e a frase do diário).

   Estado: G.mq = { v, n casos começados, a1 idade do primeiro, c caso atual, h arquivo, fx hábitos por pessoa, f feitos da infância,
                    eu { mao }, ap apelido, e acusações erradas, uf ano em que o último caso fechou }
   Caso: { i, y0, a0, fim, pr, cy, ct, s suspeitos, r culpado, d dimensões, p pistas [tipo, valor, ano ou 0, extra], q anos em que aconteceu,
           io ordem das cenas, nx próxima cena, tk o que cada um conta, tf quem já falou, lig barbantes, rx riscados, er acusados, pb,
           vi abriu o quadro, ua último ano mexendo, z 'a' ativo | 'f' frio, her de quem veio, eu feito, pai culpado herdado } */
'use strict';
(function () {
const B = window.B;
const D = B && B.sys && B.sys.misterioDados;
if (!B || !B.on || !D) return;
const MQ = B.sys.misterio = {};
const UI = () => B.ui, esc = s => B.esc(s), cap = s => B.cap(s);
const pick = a => a[Math.floor(Math.random() * a.length)], rnd = (a, b) => B.rand(a, b), shuf = a => B.shuffle(a);
const CASO = {}; for (const c of D.CASOS) CASO[c.id] = c;
const NORM = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const INIS = {}, inicial = n => INIS[n] || (INIS[n] = NORM(n)[0].toUpperCase()); // a primeira letra, sem acento
const lista = a => (a.length > 1 ? a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1] : a[0] || '');

// ======================================================================
// ESTADO
// ======================================================================
const st = (G = B.G) => {
  const m = G.mq && typeof G.mq === 'object' ? G.mq : (G.mq = {});
  if (!m.v) { m.v = 1; m.n = 0; m.a1 = B.chance(0.38) ? rnd(9, 16) : rnd(18, 40); m.c = null; m.h = []; m.fx = {}; m.f = []; m.eu = { mao: B.chance(0.35) ? 'e' : 'd' }; m.e = 0; }
  if (!Array.isArray(m.h)) m.h = []; if (!Array.isArray(m.f)) m.f = []; if (!m.fx) m.fx = {}; if (!m.eu) m.eu = { mao: 'd' };
  return m;
};
MQ.st = st;

// ======================================================================
// HÁBITOS (o fato na ficha e a pista que combina com ele)
// c: 'l' examinar o local · 't' tocaia. f ficha · q legenda curta na foto · l título do bilhete · p pista
// ======================================================================
const cheiro = n => ({ f: `Cheira a ${n}`, q: `cheira a ${n}`, l: `Cheiro de ${n}`, p: [x => `Ficou um cheiro de ${n} ${x.onde}.`, x => `Um cachorro farejou, espirrou e resolveu: tem cheiro de ${n} ${x.onde}.`] });
const lanche = (f, q, l, r) => ({ f, q, l, p: [x => `Tinha ${r} ${x.onde}.`, x => `Alguém fez um lanche antes de ir embora: ficou ${r} ${x.onde}.`] });
const preso = (f, n) => ({ f, q: n, l: cap(n), p: [x => `Tinha um conserto feito com ${n} ${x.onde}.`, x => `Ficou um pedaço de ${n} ${x.onde}. Alguém arrumou o que quebrou antes de sair.`] });
const barulho = (f, q, l, r) => ({ f, q, l, p: [x => `Uma vizinha que dorme mal ouviu ${r} bem na hora.`, () => `De longe não deu para ver o rosto. Deu para ouvir ${r}.`] });
const DIMS = {
  mao: { c: 'l', i: '✋', v: {
    e: { f: 'Escreve com a mão esquerda', q: 'mão esquerda', l: 'Mão esquerda', p: [x => `${x.quem} usa a mão esquerda: a marca de dedos ${x.onde} não deixa dúvida.`, x => `Pelo jeito do nó e da bagunça ${x.onde}, foi trabalho de mão esquerda.`] },
    d: { f: 'Escreve com a mão direita', q: 'mão direita', l: 'Mão direita', p: [x => `${x.quem} usa a mão direita: a marca de dedos ${x.onde} não deixa dúvida.`, x => `Pelo jeito do nó e da bagunça ${x.onde}, foi trabalho de mão direita.`] } } },
  pe: { c: 'l', i: '👣', v: Object.fromEntries([36, 39, 43].map(n => [n, { f: `Calça ${n}`, q: `calça ${n}`, l: `Pegada ${n}`, p: [x => `Ficou uma pegada ${x.onde}. Tamanho ${n}.`, x => `Alguém mediu com uma régua de escola a pegada ${x.onde}: ${n}.`] }])) },
  cheiro: { c: 'l', i: '👃', v: { lav: cheiro('lavanda'), alho: cheiro('alho'), naf: cheiro('naftalina'), hor: cheiro('hortelã') } },
  escrita: { c: 'l', i: '✍️', v: {
    caps: { f: 'ESCREVE TUDO EM MAIÚSCULA', q: 'SÓ MAIÚSCULA', l: 'LETRA GRANDE' }, ret: { f: 'Escreve tudo com reticências...', q: 'reticências...', l: 'Reticências...' },
    att: { f: 'Assina "Att." até em lista de compras', q: 'assina "Att."', l: 'Assina "Att."' }, exc: { f: 'Escreve com três exclamações!!!', q: 'exclama!!!', l: 'Exclamações!!!' } } },
  lanche: { c: 'l', i: '🥜', v: {
    pac: lanche('Vive com paçoca no bolso', 'paçoca', 'Farelo de paçoca', 'farelo de paçoca'), tan: lanche('Descasca tangerina o ano inteiro', 'tangerina', 'Casca de tangerina', 'casca de tangerina'),
    gen: lanche('Chupa bala de gengibre', 'gengibre', 'Bala de gengibre', 'um papel de bala de gengibre'), can: lanche('Masca chiclete de canela', 'canela', 'Chiclete de canela', 'um chiclete de canela mascado') } },
  prende: { c: 'l', i: '🪛', v: { iso: preso('Conserta tudo com fita isolante', 'fita isolante'), bar: preso('Resolve tudo com barbante', 'barbante'), ara: preso('Resolve tudo com arame', 'arame'), esp: preso('Cola tudo com esparadrapo', 'esparadrapo') } },
  som: { c: 't', i: '👂', v: {
    ass: barulho('Assobia sem perceber', 'assobia', 'Um assobio', 'alguém assobiando'), chi: barulho('Arrasta o chinelo', 'arrasta chinelo', 'Chinelo arrastado', 'um chinelo arrastando'),
    cha: barulho('Anda com um molho de chaves', 'molho de chaves', 'Molho de chaves', 'um molho de chaves balançando'), esp: barulho('Espirra sempre três vezes seguidas', '3 espirros', 'Três espirros', 'três espirros seguidos') } },
  hora: { c: 't', i: '🕓', v: {
    h5: { f: 'Está de pé às 5h da manhã', q: 'de pé às 5h', l: '5h da manhã', p: [() => 'A câmera de um portão marcou a hora: 5h da manhã em ponto.', () => 'O padeiro viu um vulto passar às 5h da manhã, com pressa de quem já tomou café.'] },
    h12: { f: 'Anda na rua ao meio-dia', q: 'rua ao meio-dia', l: 'Meio-dia', p: [() => 'A câmera de um portão marcou a hora: meio-dia em ponto, com sol na cabeça.', () => 'Foi ao meio-dia, na hora em que só anda na rua quem gosta.'] },
    h2: { f: 'Só dorme depois das 2h da manhã', q: 'de pé às 2h', l: '2h da manhã', p: [() => 'A câmera de um portão marcou a hora: 2h da manhã.', () => 'Um bebê acordou às 2h da manhã, e a mãe viu da janela um vulto passando.'] } } },
  oculos: { c: 't', i: '👓', av: 1, v: {
    s: { f: 'Usa óculos', q: 'usa óculos', l: 'Usa óculos', p: [x => `Uma testemunha viu de longe. Do rosto, só lembra que ${lc(x.quem)} usa óculos.`, x => `O farol de um carro bateu no rosto ${deQ(x.quem)}: brilhou um par de óculos.`] },
    n: { f: 'Não usa óculos', q: 'sem óculos', l: 'Sem óculos', p: [x => `Uma testemunha viu de longe. Do rosto, só lembra que ${lc(x.quem)} não usa óculos.`, x => `O farol de um carro bateu no rosto ${deQ(x.quem)}: nada de óculos.`] } } },
  cabelo: { c: 't', i: '💇', av: 1, v: Object.fromEntries([['esc', 'escuro'], ['cas', 'castanho'], ['loi', 'loiro'], ['rui', 'ruivo'], ['bra', 'branco']].map(([k, n]) => [k, { f: `Cabelo ${n}`, q: `cabelo ${n}`, l: `Cabelo ${n}`, p: [x => `Ficou um fio de cabelo ${n} ${x.onde}.`, () => `O vento levou o gorro na esquina, e uma testemunha viu: cabelo ${n}.`] }])) }
};
const lc = s => s ? s[0].toLowerCase() + s.slice(1) : s;
const deQ = s => (/^(o|a|os|as) /i.test(s) ? 'd' : 'de ') + lc(s);
const MEDO = {
  alt: { f: 'Tem medo de altura', q: 'medo de altura', l: 'Subiu bem alto', p: 'Para fazer aquilo, foi preciso subir uma escada de três metros. Quem tem medo de altura está fora.' },
  esc: { f: 'Tem medo de escuro', q: 'medo de escuro', l: 'Rua sem luz', p: 'A rua inteira estava sem luz, e aconteceu do mesmo jeito. Quem tem medo de escuro está fora.' },
  sap: { f: 'Tem medo de sapo', q: 'medo de sapo', l: 'Passou pelo sapo', p: 'No caminho mora um sapo do tamanho de um pão, e a pessoa passou por ele sem apressar o passo. Quem tem medo de sapo está fora.' },
  cao: { f: 'Tem medo de cachorro', q: 'medo de cachorro', l: 'Passou pelo cachorro', p: 'O cachorro mais bravo da rua estava solto, e a pessoa ainda fez carinho nele. Quem tem medo de cachorro está fora.' },
  tro: { f: 'Tem medo de trovão', q: 'medo de trovão', l: 'Noite de temporal', p: 'Foi no meio de um temporal daqueles. Quem tem medo de trovão estava embaixo da cama.' }
};
const RASC = ['Não esquecer a escada.', 'Comprar mais. Pagar em dinheiro.', 'Voltar antes do almoço.', 'Passou sem testemunha.'];
// o bilhete sai do jeito de quem escreveu
const letra = (t, k) => { t = String(t); return '"' + (k === 'caps' ? t.toUpperCase() : k === 'ret' ? t.replace(/[.!]+(?=\s|$)/g, '...') : k === 'att' ? t + ' Att.' : k === 'exc' ? t.replace(/[.]+(?=\s|$)/g, '!!!') : t) + '"'; };

// ======================================================================
// PESSOAS
// ======================================================================
// papéis de quem mora por perto e não está na sua lista de pessoas: [chave, homem, mulher, { só em prédio, só com criança }]
const PAPEL = {
  carteiro: ['carteiro', null], padeiro: ['padeiro', 'padeira'], sindico: ['síndico', 'síndica', 'pr'], porteiro: ['porteiro', null, 'pr'], bar: ['dono do bar', 'dona do bar'],
  prof: ['ex-professor', 'ex-professora'], feira: ['feirante', 'feirante'], costura: ['alfaiate', 'costureira'], farm: ['farmacêutico', 'farmacêutica'], coral: ['regente do coral', 'regente do coral'],
  cao: ['passeia cães', 'passeia cães'], sorvete: ['sorveteiro', 'sorveteira'], banca: ['jornaleiro', 'jornaleira'], violao: ['dá aula de violão', 'dá aula de violão'], merenda: ['merendeiro', 'merendeira', 'kid'], insp: ['inspetor da escola', 'inspetora da escola', 'kid']
};
const npcDe = (G, s) => (s.i && G.npcs.find(p => p.id === s.i)) || null;
const viz = (G, s) => (s.vz && G.hm && G.hm.nb && G.hm.nb.id === s.i ? G.hm.nb : null);
const pref = s => (!s.rl && s.a >= 55 && (!s.ct || s.ct === 'BR') ? (s.g === 'f' ? 'Dona ' : 'Seu ') : '');
const nome = (G, s) => { const p = npcDe(G, s); return p ? p.first : pref(s) + s.n; };
const rotulo = (G, s, c) => {
  if (s.eu) return 'você';
  const p = npcDe(G, s);
  if (p) return B.relName(p).toLowerCase();
  if (s.vz) return s.g === 'f' ? 'vizinha' : 'vizinho';
  if (s.r) return PAPEL[s.r] ? PAPEL[s.r][s.g === 'f' ? 1 : 0] || PAPEL[s.r][0] : 'da rua';
  const r = B.relName({ rel: s.rl, g: s.g }).toLowerCase();
  return c && c.her ? `${r} de ${c.her.n}` : r;
};
// "Neide (a síndica)" · "Ravi (seu tio)"
const apres = (G, s, c) => {
  if (s.eu) return 'você';
  const r = rotulo(G, s, c), f = s.g === 'f', p = npcDe(G, s);
  if (p) return `${p.first} (${f ? 'sua' : 'seu'} ${r})`;
  if (s.r && /^(passeia|dá aula)/.test(r)) return `${nome(G, s)} (que ${r})`;
  return `${nome(G, s)} (${s.vz ? (f ? 'sua ' : 'seu ') : f ? 'a ' : 'o '}${r})`;
};
const idade = (G, c, s) => { const p = npcDe(G, s) || viz(G, s); return p ? (p.alive === false ? p.deathAge || p.age : p.age) : s.a + (G.year - c.y0); };
// onde a pessoa anda: 'ok' | 'morto' | 'longe' | 'preso' (quem saiu da sua lista de pessoas continua no bairro)
const situ = (G, c, s) => {
  if (s.eu) return 'ok';
  const p = npcDe(G, s);
  if (p) {
    if (!p.alive) return 'morto';
    if (p.prison || p.preso || p.jail) return 'preso';
    let perto = true; try { perto = B.sys.home.perto(G, p); } catch (e) { perto = true; }
    if (p.away || !perto) return 'longe';
    if (G.am && G.am.lg && G.am.lg[p.id]) return 'longe';
    return 'ok';
  }
  if (s.x) return s.x[0];
  return s.a + (G.year - c.y0) > 92 ? 'morto' : 'ok';
};
const SITU = { morto: s => (s.g === 'f' ? 'Já tinha morrido' : 'Já tinha morrido'), longe: () => 'Já morava longe', preso: s => 'Já estava pres' + (s.g === 'f' ? 'a' : 'o') };
// atualiza o que mudou na vida de cada suspeito (s.x = [situação, ano em que ficou assim])
const atualiza = (G, c) => {
  for (const s of c.s) {
    const p = npcDe(G, s), z = situ(G, c, s);
    if (p) { if (z === 'ok') delete s.x; else if (!s.x || s.x[0] !== z) s.x = [z, z === 'morto' ? p.deathYear || G.year : G.year]; }
    else if (z === 'morto' && !s.x) s.x = ['morto', G.year];
  }
};
const fora = (s, y) => !!(s.x && s.x[1] < y);

const catCabelo = (av, a) => (a >= 64 ? 'bra' : [0, 1, 7].includes(av.hair) ? 'esc' : [2, 3].includes(av.hair) ? 'cas' : [4, 5].includes(av.hair) ? 'loi' : 'rui');
const copiaAv = av => { const o = {}; for (const k in av || {}) if (k !== 'x' && av[k] != null && typeof av[k] !== 'object' && av[k] !== false) o[k] = av[k] === true ? 1 : av[k]; return o; };
const fato = (s, k) => (k === 'oculos' ? (s.v.glasses ? 's' : 'n') : k === 'cabelo' ? catCabelo(s.v, s.a) : s.f[k]);
// retrato congelado: a cara do começo do caso, que é a das pistas
const retrato = (G, s) => { const p = npcDe(G, s); return { id: s.i || 'mq' + s.n, first: s.n, g: s.g, age: s.a, av: s.v, bond: 62, alive: true, job: p && typeof p.job === 'string' ? p.job : undefined }; };
MQ.retrato = retrato;

const GRUPOS = [['tio'], ['primo'], ['irmao'], ['avo'], ['mae', 'pai', 'padrasto'], ['amigo', 'melhoramigo'], ['conjuge'], ['sogro', 'cunhado'], ['filho', 'enteado'], ['colega'], ['sobrinho'], ['conhecido']];
const FAMILIA = ['tio', 'primo', 'irmao', 'avo', 'mae', 'pai', 'padrasto', 'conjuge', 'sogro', 'cunhado', 'filho', 'enteado', 'sobrinho', 'neto', 'genro'];
const deNpc = p => ({ i: p.id, rl: p.rel, n: p.first, g: p.g === 'f' ? 'f' : 'm', a: p.age, v: copiaAv(p.av || B.avGen()), f: {} });
const inventa = (G, r, o = {}) => {
  const P0 = PAPEL[r], g = P0 && !P0[1] ? 'm' : o.g || (B.chance(0.5) ? 'f' : 'm'), ct = G.country || 'BR';
  return { r, n: o.n || B.freshName(g, ct), g, a: o.a || rnd(26, 70), v: copiaAv(B.avGen()), f: {}, ct: ct === 'BR' ? undefined : ct };
};
// quem pode ser suspeito: de duas a três pessoas da sua vida, e o resto da rua
const elenco = (G, caso, pr) => {
  const smin = caso.smin || 14, vale = p => p && p.alive && !p.away && p.age >= smin && p.age <= 82 && !(caso.vet && caso.vet.test(NORM(p.first))) && situ(G, { y0: G.year }, { i: p.id }) === 'ok';
  let gente = [];
  for (const rs of GRUPOS) { const L = G.npcs.filter(p => rs.includes(p.rel) && vale(p)); if (L.length) gente.push(deNpc(pick(L))); }
  gente = shuf(gente).slice(0, rnd(2, 3));
  const nb = G.hm && G.hm.nb;
  if (nb && nb.first && nb.id && nb.age >= smin && B.chance(0.7) && !(caso.vet && caso.vet.test(NORM(nb.first)))) gente.unshift({ i: nb.id, vz: 1, n: nb.first, g: nb.g === 'f' ? 'f' : 'm', a: nb.age, v: copiaAv(nb.av || B.avGen()), f: {}, ct: nb.c && nb.c !== 'BR' ? nb.c : undefined });
  const out = []; for (const s of gente) if (out.length < 4 && !out.some(z => z.n === s.n)) out.push(s);
  const papeis = shuf(Object.keys(PAPEL).filter(k => { const t = PAPEL[k][2]; return !(caso.nao || []).includes(k) && (!t || (t === 'pr' ? pr : G.me.age < 15)); }));
  let q = 0; while (out.length < 5 && q++ < 40) { const s = inventa(G, papeis[out.length % papeis.length] || 'padeiro'); if (!out.some(z => z.n === s.n || z.r === s.r) && s.n !== G.me.first && !(caso.vet && caso.vet.test(NORM(s.n)))) out.push(s); else papeis.push(papeis.shift()); }
  return shuf(out);
};
const pessoaSe = (G, s) => ({ r: s.r, rel: s.rl, a: s.a, b: G.year - s.a, fam: !!s.rl && FAMILIA.includes(s.rl) });

// ======================================================================
// SORTEIO DO CASO (sorteia e confere até as pistas serem justas)
// ======================================================================
const bate = (c, p, s) => { // a pessoa combina com a pista?
  const [k, v] = p;
  if (k === 'medo') return s.f.medo !== v;
  if (k === 'ali') return c.s.indexOf(s) !== v;
  if (k === 'mot') return s.m === v;
  if (k === 'idade') return Math.abs(s.a - (c.y0 - v[1]) - v[0]) <= 1;
  if (k === 'ini') return inicial(s.n) === v;
  if (k === 'foto') return false;
  return fato(s, k) === v;
};
MQ.bate = bate;
const sobra = (c, ps) => c.s.filter(s => ps.every(p => bate(c, p, s)));
const pes = g => (g === 'f' ? ['36', '39'] : ['39', '43']);
const valores = (G, k, s) => (k === 'pe' ? pes(s.g) : Object.keys(DIMS[k].v).filter(v => !(k === 'lanche' && v === 'pac' && G.country !== 'BR')));

const IALI = D.ALIBI.map((z, i) => i);
const gera = (G, id, forca) => {
  const caso = CASO[id]; if (!caso) return null;
  const m = st(G), pr = B.sys.home && B.sys.home.predio && B.sys.home.predio(G) ? 1 : 0;
  for (let tent = 0; tent < 900; tent++) {
    const c = { i: id, y0: G.year, a0: G.me.age, pr, cy: G.city, ct: G.country, s: elenco(G, caso, pr) };
    const n = c.s.length; if (n < 5) continue;
    // culpado: quase sempre alguém da sua vida
    const cand = c.s.filter(s => !(caso.nao || []).includes(s.r)), reais = cand.filter(s => !s.r);
    const cul = reais.length && B.chance(0.66) ? pick(reais) : pick(cand); c.r = c.s.indexOf(cul);
    // motivos: cada suspeito tem uma história, e a do culpado fecha o caso
    const usados = new Set(); let ok = true;
    for (const s of [cul].concat(shuf(c.s.filter(s => s !== cul)))) {
      const L = caso.m.map((z, i) => i).filter(i => !usados.has(i) && (!caso.m[i].se || caso.m[i].se(pessoaSe(G, s), G)));
      if (!L.length) { ok = false; break; } s.m = pick(L); usados.add(s.m);
    }
    if (!ok) continue;
    // quatro hábitos em jogo: pelo menos dois do local e um de tocaia; o que se vê no retrato entra quando dá
    const careca = c.s.some(s => s.g !== 'f' && s.a >= 40) || c.s.some(s => s.a > 47 && s.a < 64), nd = caso.nd || [];
    const loc = shuf(Object.keys(DIMS).filter(k => DIMS[k].c === 'l' && !nd.includes(k) && k !== caso.usa)), toc = shuf(Object.keys(DIMS).filter(k => DIMS[k].c === 't' && !nd.includes(k) && !(k === 'cabelo' && careca)));
    const nt = B.chance(0.6) ? 2 : 1, d = (caso.usa ? [caso.usa] : []).concat(toc.slice(0, nt)); while (d.length < 4) d.push(loc.shift());
    // hábitos: quem já apareceu noutro caso mantém os seus
    for (const s of c.s) {
      const fx = s.i && m.fx[s.i];
      for (const k of d) {
        if (DIMS[k].av) { if (s.i) continue; if (k === 'oculos') s.v.glasses = B.chance(0.5) ? 1 : 0; else if (s.a < 64) s.v.hair = pick([0, 2, 4, 6]); continue; }
        const L = valores(G, k, s);
        s.f[k] = fx && fx[k] && L.includes(fx[k]) ? fx[k] : s !== cul && cul.f[k] && L.includes(cul.f[k]) && B.chance(0.42) ? cul.f[k] : pick(L);
      }
      s.f.medo = fx && fx.medo ? fx.medo : pick(Object.keys(MEDO));
    }
    c.d = d;
    const pos = d.map(k => [k, fato(cul, k), 0]);
    if (pos.some(p => { const q = c.s.filter(s => bate(c, p, s)).length; return q < 2 || q > 4; })) continue;
    if (sobra(c, pos).length !== 1) continue;
    // medo que o culpado não tem (e que não combina mal com a hora)
    const h = d.includes('hora') ? cul.f.hora : '', noite = h === 'h2' || h === 'h5';
    if ((noite && cul.f.medo === 'esc') || (caso.kno && caso.kno.includes('altura') && cul.f.medo === 'alt')) continue;
    const Md = (caso.kno ? ['alt'] : Object.keys(MEDO)).filter(k => k !== cul.f.medo && !(k === 'esc' && h === 'h12') && !(k === 'tro' && h === 'h12') && c.s.some(s => s.f.medo === k) && c.s.filter(s => s.f.medo === k).length <= 3);
    if (!Md.length) continue;
    const medo = ['medo', pick(Md), 0];
    // álibi para quem tinha menos coisa a seu favor
    const livra = s => pos.concat([medo]).filter(p => !bate(c, p, s)).length;
    const ino = c.s.filter(s => s !== cul).sort((a, b) => livra(a) - livra(b) || Math.random() - 0.5), na = livra(ino[1]) < 2 ? 2 : B.chance(0.4) ? 2 : 1;
    if (ino.some((s, i) => livra(s) + (i < na ? 1 : 0) < 2)) continue;
    const alis = ino.slice(0, na).map(s => ['ali', c.s.indexOf(s), 0, 0]);
    const ord = shuf(pos); if (sobra(c, ord.slice(0, 2)).length < 2) continue;
    c.p = ord.concat([medo], alis, [['mot', cul.m, 0]]);
    // o que cada um conta quando você puxa conversa: quem tem álibi mostra; um inocente viu alguma coisa; os outros enrolam (e o culpado também)
    const resto = shuf(ino.slice(na)); c.tk = c.s.map(s => (alis.some(a => a[1] === c.s.indexOf(s)) ? 'a' : s === resto[0] ? 'c' : 'p')).join('');
    for (const a of alis) a[3] = B.freshPick('mq_ali', IALI);
    c.tf = ''; c.q = [G.year]; c.io = shuf(caso.inc.map((z, i) => i)); c.nx = G.year + rnd(2, 3); c.fim = G.year + rnd(6, 15); c.lig = []; c.rx = []; c.er = []; c.pb = 0; c.vi = 0; c.ua = G.year; c.z = 'a';
    for (const s of c.s) if (s.i) { const fx = m.fx[s.i] || (m.fx[s.i] = {}); for (const k in s.f) if (!DIMS[k] || !DIMS[k].av) fx[k] = s.f[k]; }
    const ks = Object.keys(m.fx); if (ks.length > 14) for (const k of ks.slice(0, ks.length - 14)) delete m.fx[k];
    if (forca) Object.assign(c, forca);
    return c;
  }
  return null;
};
MQ.gera = gera;

// ======================================================================
// CASO SOBRE VOCÊ
// ======================================================================
const geraEu = (G, ft) => {
  const m = st(G), a0 = ft.a, y = ft.y, ini = inicial(G.me.first), mao = m.eu.mao, us = {}; // us: os nomes já usados, contados uma vez só (são centenas de sorteios de nome)
  const vale = p => p.alive && !p.away && p.age >= 14 && p.age <= 88 && situ(G, { y0: G.year }, { i: p.id }) === 'ok', turmas = GRUPOS.map(rs => G.npcs.filter(p => rs.includes(p.rel) && vale(p))).filter(L => L.length);
  for (let tent = 0; tent < 700; tent++) {
    const c = { i: 'eu', eu: ft.k, ey: y, ea: a0, y0: G.year, a0: G.me.age, pr: 0, cy: G.city, ct: G.country, r: -1 };
    const reais = turmas.map(L => deNpc(pick(L)));
    c.s = shuf(reais).slice(0, rnd(1, 2));
    const papeis = shuf(Object.keys(PAPEL).filter(k => !PAPEL[k][2]));
    while (c.s.length < 5) {
      const g = B.chance(0.5) ? 'f' : 'm'; let n = B.freshName(g, G.country, us);
      if (c.s.length === 4 || B.chance(0.3)) for (let i = 0; i < 80 && inicial(n) !== ini; i++) n = B.freshName(g, G.country, us);
      c.s.push(inventa(G, papeis[c.s.length], { g, n, a: B.chance(0.45) ? B.clamp(G.me.age + rnd(-1, 1), 15, 88) : rnd(20, 80) }));
    }
    if (new Set(c.s.map(s => s.n)).size < 5 || c.s.some(s => s.n === G.me.first)) continue;
    c.s = shuf(c.s);
    for (const s of c.s) { const fx = s.i && m.fx[s.i]; s.f.mao = (fx && fx.mao) || (B.chance(0.5) ? 'e' : 'd'); }
    c.p = [['mao', mao, 0], ['idade', [a0, y], 0], ['ini', ini, 0], ['foto', 0, 0]];
    const q = c.p.slice(0, 3).map(p => c.s.filter(s => bate(c, p, s)).length);
    if (q[0] < 2 || q[0] > 4 || q[1] < 1 || q[1] > 3 || q[2] < (tent < 300 ? 1 : 0) || q[2] > 3) continue; // inicial rara no país: ninguém bate, e tudo bem
    if (sobra(c, c.p.slice(0, 3)).length || !sobra(c, c.p.slice(0, 2)).length) continue;
    c.d = ['mao']; c.tk = 'ppppp'; c.tf = ''; c.q = [G.year]; c.io = shuf(D.EU[ft.k].upd.map((z, i) => i)); c.nx = G.year + rnd(1, 2); c.fim = G.year + rnd(4, 7);
    c.lig = []; c.rx = []; c.er = []; c.pb = 0; c.vi = 0; c.ua = G.year; c.z = 'a'; c.t = ft.t;
    if (ft.cy && ft.cy !== G.city) c.cn = ft.cy;
    for (const s of c.s) if (s.i) (m.fx[s.i] || (m.fx[s.i] = {})).mao = s.f.mao;
    return c;
  }
  return null;
};
MQ.geraEu = geraEu;

// ======================================================================
// TEXTO: contexto e pistas
// ======================================================================
const cs = c => (c.eu ? D.EU[c.eu] : CASO[c.i]);
const T = (f, x, g) => String(typeof f === 'function' ? f(x) : f || '').replace(/__o/g, (g || B.G.me.g) === 'f' ? 'a' : 'o').replace(/@/g, x && x.fg === 'f' ? 'a' : 'o');
const ctx = (G, c, s, mais) => {
  const caso = cs(c), cul = c.r >= 0 ? c.s[c.r] : null, q = s || cul, f = q ? q.g === 'f' : G.me.g === 'f';
  const x = { o: f ? 'a' : 'o', g: (a, b) => (f ? b : a), ele: f ? 'ela' : 'ele', Ele: f ? 'Ela' : 'Ele', N: q ? nome(G, q) : '', NP: q ? apres(G, q, c) : '', pr: !!c.pr, br: G.country === 'BR', me: G.me.first, mo: B.o(), quem: caso.quem || 'Quem fez isso', fg: G.me.g };
  x.Nc = x.N; x.onde = caso.ondeF ? caso.ondeF(x) : caso.onde;
  x.E = t => letra(t, cul && c.d.includes('escrita') ? cul.f.escrita : '');
  if (c.eu) { x.y = c.ey; x.a = c.ea; x.n = c.y0 - c.ey; x.o = B.o(); if (c.pai) { x.fg = c.pai.g; } }
  return Object.assign(x, mais || {});
};
const vr = (c, k, n) => (k.length * 7 + c.y0) % n; // variante fixa por caso, sem gastar save
const pTxt = (G, c, p) => {
  const [k, v] = p, x = ctx(G, c);
  if (k === 'medo') return MEDO[v].p;
  if (k === 'ali') return T(D.ALIBI[p[3]], ctx(G, c, c.s[v]));
  if (k === 'mot') return cs(c).m[v].p;
  if (k === 'idade') return T(cs(c).idc, x);
  if (k === 'ini') return `Acharam uma letra ${x.onde}, meio apagada: ${v}.`;
  if (k === 'foto') return `Apareceu uma foto da época. É uma criança ${T(cs(c).foto, x)}.`;
  if (c.eu) return cs(c).mc(v === 'e' ? 'esquerda' : 'direita');
  if (k === 'escrita') return `Acharam um rascunho ${x.onde}: ${letra(RASC[vr(c, 'esc', RASC.length)], v)}`;
  return T(DIMS[k].v[v].p[vr(c, k, 2)], x);
};
const pLab = (c, p) => { const [k, v] = p; return k === 'medo' ? MEDO[v].l : k === 'ali' ? `Álibi: ${pref(c.s[v])}${c.s[v].n}` : k === 'mot' ? cs(c).m[v].l : k === 'idade' ? `Uns ${v[0]} anos em ${v[1]}` : k === 'ini' ? `Letra ${v}` : k === 'foto' ? 'Foto antiga' : DIMS[k].v[v].l; };
const pIco = p => ({ medo: '🫣', ali: '🙅', mot: '💡', idade: '🎂', ini: '🔠', foto: '📷' }[p[0]] || DIMS[p[0]].i);
// a legenda da foto quando um bilhete está escolhido: o que essa pessoa tem a dizer sobre aquilo
const legenda = (c, p, s) => { const k = p[0]; return k === 'medo' ? MEDO[s.f.medo].q : k === 'ali' ? (c.s[p[1]] === s ? 'tem álibi' : '') : k === 'mot' || k === 'foto' ? '' : k === 'idade' ? naEpoca(c, s, 1) : k === 'ini' ? 'letra ' + NORM(s.n)[0].toUpperCase() : DIMS[k].v[fato(s, k)].q; };
const naEpoca = (c, s, curto) => { const a = s.a - (c.y0 - c.ey); return a < 0 ? (curto ? 'nem nascid' + (s.g === 'f' ? 'a' : 'o') : `Nem tinha nascido em ${c.ey}`) : curto ? `tinha ${a}` : `Tinha ${B.anos(a)} em ${c.ey}`; };
const hist = (c, s) => { const m = cs(c).m[s.m]; return T(s.g === 'f' && m.fa ? m.fa : m.f, { o: s.g === 'f' ? 'a' : 'o', g: (a, b) => (s.g === 'f' ? b : a) }); };
// o que está escrito na ficha (o jogador lê isto; o teste das pistas também)
const ficha = (G, c, s) => {
  const L = [];
  if (c.eu) L.push(['✋', DIMS.mao.v[s.f.mao].f], ['🎂', naEpoca(c, s)]);
  else { for (const k of c.d) L.push([DIMS[k].i, DIMS[k].v[fato(s, k)].f]); L.push(['🫣', MEDO[s.f.medo].f], ['📖', hist(c, s)]); }
  return L;
};
const achadas = c => c.p.filter(p => p[2]);
const vistas = c => c.p.map((p, i) => i).filter(i => c.p[i][2]);
const foraQ = (c, s) => { const y = c.q.find(q => fora(s, q)); return y ? [s.x[0], y] : null; };
Object.assign(MQ, { ficha, pTxt, pLab, nome, rotulo, foraQ, CASO, DIMS, MEDO, situ, atualiza });

// o que ainda dá para achar em cada método
// cada vez que acontece, sobra rastro para mais duas pistas; quem tem pressa espera a próxima (caso frio ou parado libera tudo)
const cabe = (G, c) => (c.z === 'f' || c.pa || c.pai || longeDoCaso(G, c) ? 99 : c.eu ? 1 + c.q.length : 2 * c.q.length);
const cheio = (G, c) => c.p.filter(p => p[2] && p[0] !== 'ali').length >= cabe(G, c);
const falta = (G, c, met) => {
  const livre = c.p.map((p, i) => i).filter(i => !c.p[i][2]);
  if (c.eu) { if (cheio(G, c)) return []; const L = livre.filter(i => (met === 'l' ? c.p[i][0] === 'mao' || c.p[i][0] === 'ini' : c.p[i][0] === 'idade')); if (L.length) return L; return met === 'l' && c.q.length > 1 ? livre.filter(i => c.p[i][0] === 'foto' && livre.length === 1) : []; }
  const farto = cheio(G, c);
  const L = livre.filter(i => { const k = c.p[i][0]; return k === 'medo' ? met === 't' : k === 'ali' ? met === 'l' && (situ(G, c, c.s[c.p[i][1]]) !== 'ok' || c.tf.includes(c.p[i][1])) : DIMS[k] ? DIMS[k].c === met : false; }).filter(i => !farto || c.p[i][0] === 'ali');
  if (L.length || farto) return L;
  const mot = livre.filter(i => c.p[i][0] === 'mot');
  return met === 'l' && mot.length && c.p.filter(p => p[2] && p[0] !== 'ali').length >= 4 ? mot : [];
};
const pode = G => (G.job && G.job.id === 'detetive_particular' ? 3 : 2);
const usou = () => B.used('mq_busca');
const revela = (G, c, i) => { c.p[i][2] = G.year; c.ua = G.year; };

// ======================================================================
// ANDAMENTO (um passo por ano, quase sempre em silêncio)
// ======================================================================
const longeDoCaso = (G, c) => { const k = cs(c); return !k.vai && !c.eu && (G.city !== c.cy || G.country !== c.ct || (k.pr && !(B.sys.home.predio && B.sys.home.predio(G)))); };
// no diário, a frase vai com o assunto na frente
const dizH = (h, t, k) => { B.log(t, k || ''); const b = B.G.log[B.G.log.length - 1], it = b && b.items.find(z => z.t === t); if (it) it.h = h; };
const diz = (c, t, k) => dizH(cs(c).n, t, k);
const anotado = (h, r) => { dizH(h, r.t, r.c); return Object.assign(r, { nolog: true }); };
const arquiva = (G, c, e, mais) => {
  const m = st(G), s = c.r >= 0 ? c.s[c.r] : null;
  m.h.push(Object.assign({ i: c.eu ? 'eu:' + c.eu : c.i, y0: c.y0, y1: G.year, e, n: s ? nome(G, s) : c.pai ? c.pai.n : 'você', rl: s ? rotulo(G, s, c) : c.pai ? c.pai.r : '', g: s ? s.g : G.me.g, id: s ? s.i : undefined, m: s ? s.m : undefined, er: c.er.length || undefined }, mais || {}));
  if (m.h.length > 5) m.h.shift();
  m.c = null; m.uf = G.year;
};
const falaDe = (c, s) => T(cs(c).m[s.m].c, { o: s.g === 'f' ? 'a' : 'o', g: (a, b) => (s.g === 'f' ? b : a) }, s.g);
const TARDE = [
  (x, c) => `${x.NP}, aos ${x.id} anos, soltou no meio do café: "Sabe ${x.ref}? Fui eu. ${c}"`,
  (x, c) => `Fazia anos que o assunto dormia. "Sabe ${x.ref}?", perguntou ${x.NP}, na fila da farmácia. "Fui eu. ${c}"`,
  (x, c) => `${x.NP} te segurou pelo braço na saída do mercado. "Sabe ${x.ref}? Sou eu. ${c}"`,
  (x, c) => `Numa conversa sobre o preço do tomate, ${x.NP} mudou de assunto: "${cap(x.ref)}. Fui eu. ${c}"`,
  (x, c) => `Você achou uma foto velha da rua e mostrou a ${x.NP}. "Sabe ${x.ref}? Foi nessa época", ${x.ele} disse. "Fui eu, viu? ${c}"`,
  (x, c) => `${x.NP} apareceu na sua porta com um bolo e um assunto antigo: ${x.ref}. "Fui eu. ${c}"` // sempre a última: quem mora com você não toca a campainha
];
const TARDE_M = [
  (x, c, n) => `Arrumando as coisas de ${x.NP}, a família achou um envelope escrito "agora pode". O mistério ${n} acabou ali: "${c}"`,
  (x, c, n) => `No velório de ${x.NP}, alguém leu um papel que estava na carteira ${x.g('dele', 'dela')}. "${c}" Metade da sala riu, a outra metade fez as contas. Era o mistério ${n}.`,
  (x, c, n) => `${x.NP} deixou uma carta para a rua. Tinha uma página de saudade e uma de confissão: "${c}" Assim acabou o mistério ${n}.`
];
// quem mora longe conta de longe; quem morreu faz tempo já não tem velório
const TARDE_L = [
  (x, c) => `${x.NP} te ligou num domingo e, antes de desligar, baixou a voz: "Sabe ${x.ref}? Fui eu. ${c}"`,
  (x, c) => `Chegou um áudio de ${x.NP}, de quatro minutos. Nos últimos dez segundos: "${cap(x.ref)}. Fui eu. ${c}"`,
  (x, c) => `No fim de uma chamada de vídeo, ${x.NP} esperou todo mundo sair da tela. "Sabe ${x.ref}? Fui eu. ${c}"`,
  (x, c) => `Chegou um cartão-postal de ${x.NP}, sem saudação nenhuma: "Sabe ${x.ref}? Fui eu. ${c}"`
];
const TARDE_V = [
  (x, c, n) => `Apareceu no fundo de uma gaveta, anos depois da morte de ${x.NP}, um envelope escrito "agora pode". O mistério ${n} acabou ali: "${c}"`,
  (x, c, n) => `Uma caixa que tinha sido de ${x.NP} guardava recibos, um rádio sem pilha e um bilhete: "${c}" Acabou assim, com anos de atraso, o mistério ${n}.`,
  (x, c, n) => `Dentro de um livro que foi de ${x.NP}, alguém achou uma folha dobrada na página 40. "${c}" Era o mistério ${n}.`
];
const nomeCaso = c => lc(cs(c).n).replace(/^os /, 'dos ').replace(/^as /, 'das ').replace(/^o /, 'do ').replace(/^a /, 'da ').replace(/^todo /, 'de todo ');
const cama = (G, q) => { const z = q && G.cu && G.cu.p && G.cu.p[q.id]; return !!z && (z.m === 2 || z.d >= 2); }; // quem já não sai de casa não conta na fila da farmácia
const descobre = (G, c, morto) => {
  const s = c.s[c.r], x = ctx(G, c, s, { id: idade(G, c, s), ref: cs(c).ref || lc(cs(c).n) }), f = falaDe(c, s);
  const q = npcDe(G, s), lg = longeDoCaso(G, c) || (q && !B.perto(q));
  const t = morto ? (s.x && G.year - s.x[1] >= 2 ? B.freshPick('mq_tardev', TARDE_V) : B.freshPick('mq_tardem', TARDE_M))(x, f, nomeCaso(c)) : lg ? B.freshPick('mq_tardel', TARDE_L)(x, f) : cama(G, q) ? B.freshPick('mq_tardec', [TARDE[0], TARDE[4]])(x, f) : B.freshPick('mq_tarde', q && ['conjuge', 'noivo', 'mae', 'pai', 'filho', 'irmao'].includes(q.rel) ? TARDE.slice(0, -1) : TARDE)(x, f);
  B.log(t, 'good'); B.memory(`Ficou sabendo da verdade sobre o mistério ${nomeCaso(c)}`, '🔎', s.i);
  arquiva(G, c, 'soube');
};
const abreCaso = (G, c, pre) => {
  const m = st(G), x = ctx(G, c), k = cs(c);
  m.c = c; m.n++;
  const dica = m.dk ? '' : G.me.age < 13 ? ' Você pegou a cortiça da cozinha e uma caixa de alfinetes: o quadro está em Ações.' : B.freshPick('mq_dk', [' Você pendurou um quadro de cortiça atrás da porta: está em Ações.', ' Em casa você disse que a cortiça era para recados. O quadro está em Ações.', ' Você gastou meio rolo de barbante num quadro de cortiça, e ele está em Ações.']);
  m.dk = 1;
  B.log((pre || '') + (c.cn ? `Deu no jornal de ${c.cn}, onde você já morou. ` : '') + T(k.abre, x) + dica);
};
const comecar = (G, id) => {
  const m = st(G), feitos = m.h.map(h => h.i), pr = B.sys.home.predio && B.sys.home.predio(G);
  const L = D.CASOS.filter(k => (k.min || 9) <= G.me.age && (!k.br || G.country === 'BR') && (!k.pr || pr) && !feitos.includes(k.id) && (!k.cond || k.cond(G))).map(k => k.id);
  const e = id || (L.length ? (B.fresco ? B.fresco('mq_caso', L) : pick(L)) : null), c = e && gera(G, e);
  if (c) abreCaso(G, c); return c;
};
MQ.comecar = comecar;
const comecarEu = (G, ft) => { const m = st(G), c = geraEu(G, ft); if (!c) return null; if (m.c) arquiva(G, m.c, 'aberto'); m.f = m.f.filter(z => z !== ft); m.ue = 1; abreCaso(G, c); return c; };
MQ.comecarEu = comecarEu;

// linha que espera vaga no diário; quem já esperou dois anos sai de qualquer jeito
const solta = (d, ja) => { if (!ja) return B.cor(d); const t = d.fn(B.G); if (t) B.log(t); };
const cenaAno = (G, c) => {
  const caso = cs(c), cul = c.s[c.r]; if (!c.io.length) return;
  solta({ k: 'mq_' + c.i + c.io[0], p: 4, fn: G => {
    if (st(G).c !== c || c.z !== 'a' || G.prison || longeDoCaso(G, c)) return null;
    atualiza(G, c); if (situ(G, c, cul) !== 'ok' || cul.x) return null; // quem faz não pôde: não aconteceu
    const i = c.io.shift(); c.q.push(G.year); c.nx = G.year + rnd(2, 4);
    let t = T(caso.inc[i], ctx(G, c));
    // a cena às vezes deixa uma pista (nunca o motivo, que é de quem investiga)
    const L = c.p.map((p, j) => j).filter(j => !c.p[j][2] && !['mot', 'ali'].includes(c.p[j][0]));
    if (L.length > 1 && B.chance(0.6)) { const u = c.ua; revela(G, c, L[0]); c.ua = u; t += ' ' + pTxt(G, c, c.p[L[0]]); }
    return t;
  } }, G.year - c.nx > 1);
};
const passo = G => {
  if (!G || !G.me || G.dead || G.me.age < 5) return;
  const m = st(G), c = m.c, a = G.me.age;
  if (B.away()) return;
  if (c) {
    atualiza(G, c);
    // a rua também anda: gente que não é da sua vida às vezes se muda
    if (!c.eu && c.z === 'a') for (const s of c.s) if (!s.i && !s.x && c.s.indexOf(s) !== c.r && B.chance(0.012)) s.x = ['longe', G.year];
    if (c.eu) return passoEu(G, m, c);
    const cul = c.s[c.r], z = situ(G, c, cul);
    if (c.z === 'a') {
      if (longeDoCaso(G, c)) { c.z = 'f'; c.fy = G.year; if (c.vi) B.cor({ k: 'mq_muda', p: 3, fn: () => 'Na mudança, o quadro de cortiça veio enrolado num cobertor, com os barbantes no lugar.' }); return; }
      if (G.year >= c.fim) { c.z = 'f'; c.fy = G.year; if (!G.prison) B.cor({ k: 'mq_fim' + c.i, p: 4, fn: G => T(cs(c).fim, ctx(G, c)) }); return; }
      if (z !== 'ok') { if (!c.pa) c.pa = G.year; }
      else { if (c.pa) { delete c.pa; c.nx = Math.max(c.nx, G.year); } if (G.year >= c.nx && !G.prison) cenaAno(G, c); }
      return;
    }
    if (G.prison || G.year - c.ua < 5 || G.year - (c.fy || G.year) < 2) return;
    if (z === 'morto') { if (B.chance(!c.mo ? 0.45 : 0.02)) { c.mo = 1; descobre(G, c, true); } else c.mo = 1; }
    else if (B.chance(0.035)) descobre(G, c, false);
    else if (G.year - c.fy > 25 && m.n < 2 && !c.vi) arquiva(G, c, 'aberto');
    return;
  }
  // casa, bichos e bairro em paz: hora de começar outro?
  if (G.prison || G.royal || a > 80 || a < 9) { ecoAno(G, m); return; }
  const ft = !m.ue && a >= 34 && m.f.filter(z => G.year - z.y >= 24 && (!z.ct || z.ct === G.country));
  if (ft && ft.length && B.chance(a >= 45 ? 0.16 : 0.09)) { if (comecarEu(G, pick(ft))) return; }
  if (!m.n && a >= m.a1) { comecar(G); return; }
  if (m.n === 1 && !m.ue && m.uf && G.year - m.uf >= 12 && !m.f.length && a <= 66 && B.chance(0.05)) { comecar(G); return; }
  ecoAno(G, m);
};
// o caso de quem fez algo na infância espera o caso frio, mas não para sempre
const passoFrio = G => { const m = st(G), c = m.c; if (!c || c.eu || c.z !== 'f' || m.ue || G.prison || G.royal || B.away() || G.dead || G.year - c.ua < 6 || G.year - (c.fy || G.year) < 4) return; const a = G.me.age, ft = a >= 38 ? m.f.filter(z => G.year - z.y >= 24 && (!z.ct || z.ct === G.country)) : []; if (ft.length && B.chance(0.12)) comecarEu(G, pick(ft)); };
const ecoAno = (G, m) => {
  const h = m.h.find(z => z.e === 'segredo' && (z.ec || 0) < 2 && G.year - z.y1 >= 3 + (z.ec || 0) * 7); if (!h || G.prison || !B.chance(0.2)) return;
  const p = h.id && G.npcs.find(q => q.id === h.id); if ((p && !p.alive) || (!p && G.year - h.y1 > 25)) { h.ec = 9; return; }
  const f = h.g === 'f', k = CASO[h.i]; if (!k || !k.eco) return;
  B.cor({ k: 'mq_eco' + h.i, p: 3, fn: G => { h.ec = (h.ec || 0) + 1; return T(k.eco, { o: f ? 'a' : 'o', g: (a, b) => (f ? b : a), N: h.n, ele: f ? 'ela' : 'ele', E: t => letra(t, ''), me: G.me.first }); } });
};
const passoEu = (G, m, c) => {
  if (G.prison) return;
  if (G.year >= c.fim && !c.pai && !c.fp) { c.fp = 1; B.popup(revelaEu(G, c, true)); return; }
  if (G.year >= c.fim && c.pai) { c.z = 'f'; return; }
  if (G.year < c.nx || !c.io.length) return;
  solta({ k: 'mq_eu' + c.eu + c.io[0], p: 4, fn: G => {
    if (st(G).c !== c) return null;
    const t = T(cs(c).upd[c.io.shift()], ctx(G, c)); c.q.push(G.year); c.nx = G.year + rnd(1, 3);
    const L = c.p.map((p, j) => j).filter(j => !c.p[j][2] && c.p[j][0] !== 'foto');
    if (L.length && B.chance(0.5)) { c.p[L[0]][2] = G.year; return t + ' ' + pTxt(G, c, c.p[L[0]]); }
    return t;
  } }, G.year - c.nx > 1);
};
B.on('year', G => { try { passoFrio(G); passo(G); } catch (e) { console.error('mq passo', e); } }, 62);

// ======================================================================
// VOCÊ: o feito de criança e a revelação
// ======================================================================
const anota = (k, t) => { const G = B.G; if (!G || !G.me) return; const m = st(G); if (m.f.some(z => z.k === k) || m.ue) return; m.f.push({ k, a: G.me.age, y: G.year, cy: G.city, ct: G.country, t: String(t).slice(0, 170) }); if (m.f.length > 3) m.f.shift(); };
MQ.anota = anota;
const FEITO = { k_dia_das_maes: [[/está investigando o sumiço/, 'rosas']], k_vidro_vizinho: [[/Ninguém foi identificado/, 'vidraca']], k_festa_junina_teen: [[/Seu Agenor/, 'agenor'], [/15 declarações anônimas/, 'correio']], k_dente_mole: [[/guardou o dente numa caixinha/, 'dente']], k_parede: [[/A parede foi repintada/, 'parede']] };
for (const e of B.EVENTS) if (FEITO[e.id] && Array.isArray(e.choices)) for (const ch of e.choices) if (typeof ch.fx === 'function') {
  const fx0 = ch.fx, rs = FEITO[e.id];
  ch.fx = function () { const r = fx0.apply(this, arguments); try { const t = typeof r === 'string' ? r : r && r.t; if (t) for (const [re, k] of rs) if (re.test(t)) anota(k, t); } catch (er) { console.error('mq feito', er); } return r; };
}
const semente = G => !G.royal && !st(G).f.some(z => z.k === 'cimento' || z.k === 'arvore');
B.ev({
  id: 'mq_cimento', min: 5, max: 10, p: 0.1, icon: '🧱', title: 'Cimento fresco', cond: semente,
  text: 'A prefeitura cimentou a praça agora há pouco. Está liso, molhado e a rua está vazia.',
  choices: [
    { t: 'Pôr a mão', fx: () => { const t = 'Você afundou a mão no cimento da praça, com os cinco dedos bem abertos. Alguém gritou "ei!", e você já estava na esquina.'; anota('cimento', t); B.stat('hap', 3); return t; } },
    { t: 'Escrever o nome do cachorro', fx: () => { B.stat('hap', 2); return 'Você escreveu metade do nome. O moço da obra apagou com a colher de pedreiro e pediu para ver o cachorro.'; } },
    { t: 'Ficar olhando secar', fx: () => { B.stat('int', 1); return 'Você passou a tarde vendo o cimento secar. Foi melhor do que parece, e você não soube explicar em casa.'; } }
  ]
});
B.ev({
  id: 'mq_arvore', min: 6, max: 11, p: 0.09, icon: '🌱', title: 'Um caroço no bolso', cond: semente,
  text: G => `Desde segunda você anda com um caroço de ${G.country === 'BR' ? 'manga' : 'pêssego'} no bolso. No meio da avenida tem um canteiro vazio.`,
  choices: [
    { t: 'Plantar no canteiro', fx: () => { const t = 'Você plantou o caroço no canteiro da avenida com uma colher de sopa e regou com o resto do suco. Os carros desviaram com muita educação.'; anota('arvore', t); B.stat('hap', 3); return t; } },
    { t: 'Ver até onde ele voa', fx: () => { B.stat('hap', 2); return 'O caroço voou mais longe do que você esperava e bateu num sino. Você descobriu que a rua tinha um sino.'; } },
    { t: 'Guardar para depois', fx: () => { B.stat('hap', 1); return 'Você guardou o caroço na gaveta das meias. Em duas semanas, a gaveta tinha clima próprio.'; } }
  ]
});
const fotoCrianca = (G, c) => { const q = c.pai || { n: G.me.first, g: G.me.g, v: G.me.av }; return B.avatar({ id: 'mqfoto', first: q.n, g: q.g, age: c.ea, av: q.v, bond: 92, alive: true }); };
const EU_LEG = [
  ['Contar para a cidade toda', x => `Você contou. No dia seguinte tinha gente na porta pedindo para apertar a sua mão, ${x.pai.r === 'mãe' ? 'por ela' : 'por ele'}. Você apertou todas.`],
  ['Guardar a foto na carteira', x => `Você guardou a foto e não disse nada. ${cap(x.pai.r)} também não tinha dito. Parece que é de família.`]
];
const revelaEu = (G, c, passivo) => {
  const k = cs(c), x = ctx(G, c, null, { pai: c.pai }), P = c.pai;
  const quem = P ? `Era ${P.r === 'mãe' ? 'a sua mãe' : 'o seu pai'}, ${P.n}, aos ${B.anos(c.ea)}` : 'Era você';
  const html = `<div class="mq-foto" aria-hidden="true">${fotoCrianca(G, c)}</div><p class="mq-p">${esc(passivo ? `Acharam a foto de quem ${k.oque}. É uma criança ${T(k.foto, x)}. O jornal publicou grande, e você ficou olhando para ela com a xícara parada no ar.` : `Você virou a foto antiga para a luz: uma criança ${T(k.foto, x)}. ${P ? 'Você conhece aquela cara. Tem uma igual na estante da sala.' : 'Você conhece aquela cara. Você escova os dentes dela todo dia.'}`)}</p><p class="mq-p"><b>${esc(quem)}.</b></p><p class="mq-cita">${esc(P ? `Do diário ${P.r === 'mãe' ? 'dela' : 'dele'}, em ${c.ey}` : `Do seu diário, aos ${B.anos(c.ea)}`)}:<br>“${esc(c.t)}”</p>`;
  const fecha = (e, t) => { const G = B.G; if (st(G).c !== c) return null; B.stat('hap', 7); arquiva(G, c, 'eu', { e2: e }); B.memory(P ? `Descobriu que foi ${P.r === 'mãe' ? 'a sua mãe' : 'o seu pai'}: ${lc(k.n)}` : `Procurou o culpado e era você: ${lc(k.n)}`, '🪞'); return anotado(k.n, { t, c: 'good', icon: k.i, title: P ? 'Coisa de família' : 'Fui eu' }); };
  return { icon: '', title: k.n, html, choices: P ? EU_LEG.map(([t, f], i) => ({ t, fx: () => fecha(i ? 'leva' : 'conf', T(f, x)) })) : [
    { t: 'Assumir na frente de todo mundo', fx: () => fecha('conf', T(k.conf, x)) },
    { t: 'Ficar na sua', fx: () => fecha('leva', T(k.leva, x)) }
  ] };
};
MQ.revelaEu = revelaEu;

// ======================================================================
// INVESTIGAR
// ======================================================================
const semTempo = () => ({ t: `Você já gastou as folgas deste ano com ${pick(['lupa', 'binóculo', 'tocaia', 'barbante'])}. O caso continua no ano que vem.`, icon: '🗓️', keep: true, nolog: true });
const buscar = met => {
  const G = B.G, m = st(G), c = m.c; if (!c) return null;
  const L = falta(G, c, met); if (!L.length) return { t: 'Por aqui não tem mais nada. Você conferiu até embaixo do tapete.', icon: '🧹', keep: true, nolog: true };
  if (!B.limit('mq_busca', pode(G))) return semTempo();
  const i = pick(L), frio = c.z === 'f' || longeDoCaso(G, c); revela(G, c, i); sel = i; abre = -1;
  const pre = B.freshPick(frio ? 'mq_frio' : met === 't' ? 'mq_toc' : 'mq_loc', frio ? D.FRIO : met === 't' ? D.TOCAIA : D.LOCAL)();
  return { t: pre + pTxt(G, c, c.p[i]), title: pLab(c, c.p[i]), icon: pIco(c.p[i]), keep: true, nolog: true };
};
const conversar = si => {
  const G = B.G, c = st(G).c; if (!c || c.tf.includes(si)) return null;
  const s = c.s[si]; if (!B.limit('mq_busca', pode(G))) return semTempo();
  c.tf += si; c.ua = G.year;
  const outros = c.s.filter(z => z !== s), x = ctx(G, c, s, { z: nome(G, pick(outros)) });
  const av = retrato(G, s), cod = c.tk[si];
  if (cod === 'a') { const i = c.p.findIndex(p => p[0] === 'ali' && p[1] === si); if (i >= 0 && !c.p[i][2]) { revela(G, c, i); sel = i; abre = -1; return { t: `${x.N} nem esperou a pergunta. ${pTxt(G, c, c.p[i]).replace(`No dia, ${x.N} `, `No dia, ${x.ele} `)}`, title: `${x.N} tem álibi`, av, keep: true, nolog: true }; } }
  if (cod === 'c') { const L = falta(G, c, 't').concat(falta(G, c, 'l')).filter(i => c.p[i][0] !== 'mot' && c.p[i][0] !== 'ali'); if (L.length) { revela(G, c, L[0]); sel = L[0]; abre = -1; return { t: B.freshPick('mq_cont', D.CONTOU)(x) + pTxt(G, c, c.p[L[0]]), title: pLab(c, c.p[L[0]]), av, keep: true, nolog: true }; } }
  return { t: T(B.freshPick('mq_prosa', D.PROSA), x), title: 'Conversa', av, keep: true, nolog: true };
};
Object.assign(MQ, { buscar, conversar, falta });

// ======================================================================
// ACUSAR
// ======================================================================
const LUG = {
  junina: { t: 'Na festa junina', s: 'Com microfone e testemunhas', pub: 1, i: '🎪' }, festa: { t: 'Na festa da rua', s: 'Com microfone e testemunhas', pub: 1, i: '🎉' },
  grupo: { t: 'No grupo da rua', s: '87 pessoas, 86 on-line', pub: 1, i: '📱' }, almoco: { t: 'No almoço de domingo', s: 'Entre o arroz e a sobremesa', pub: 1, i: '🍽️' },
  cafe: { t: 'A sós, com um café', s: 'Só vocês dois ficam sabendo', i: '☕' }, leite: { t: 'Num canto, com dois copos de leite', s: 'Só vocês dois ficam sabendo', i: '🥛' },
  video: { t: 'Por chamada de vídeo', s: 'A distância não protege ninguém', i: '🤳' }, carta: { t: 'Por carta', s: 'Com as pistas numeradas', i: '✉️' }, tumulo: { t: 'Levar flores e contar à família', s: 'Tem conversa que ficou para depois', i: '💐' }
};
const lugares = (G, c, s) => {
  const z = situ(G, c, s), a = G.me.age, banido = c.pb >= 2;
  if (z === 'morto') return ['tumulo'];
  if (G.prison || z === 'preso') return ['carta'];
  if (z === 'longe' || longeDoCaso(G, c)) return ['video'];
  const p = npcDe(G, s), L = [];
  if (!banido) { if (p && FAMILIA.includes(p.rel)) L.push('almoco'); else L.push(G.country === 'BR' ? 'junina' : 'festa'); if (a >= 13) L.push('grupo'); else if (L[0] === 'almoco') L.push(G.country === 'BR' ? 'junina' : 'festa'); }
  L.push(a < 13 ? 'leite' : 'cafe'); return L;
};
// o que o acusado responde quando o barbante estava na pessoa errada
const REBATE = {
  mao: (x, v) => `"Mão ${v === 'e' ? 'esquerda' : 'direita'}?" ${x.N} assinou um guardanapo com a outra.`,
  pe: (x, v, w) => `${x.N} tirou o sapato no meio de todo mundo: ${w}.`,
  cheiro: x => `Três pessoas cheiraram ${x.N} e sacudiram a cabeça.`,
  escrita: x => `${x.N} mostrou uma lista de compras. A letra era outra.`,
  lanche: x => `${x.N} virou os bolsos na frente de todos. Não era o lanche.`,
  prende: x => `${x.N} levou todo mundo para ver como conserta as coisas em casa. Demorou, e não ajudou você.`,
  som: x => `Pediram silêncio e mandaram ${x.N} andar de um lado para o outro. Não era aquele barulho.`,
  hora: x => `A família de ${x.N} riu do horário.`,
  oculos: x => `Você disse "olha os óculos". Todo mundo olhou, e aí ficou claro.`,
  cabelo: x => `${x.N} passou a mão no cabelo, devagar, para a luz pegar.`,
  medo: x => `Só de você descrever a cena, ${x.N} precisou sentar.`,
  ali: x => `Alguém lembrou que a sua prova era justamente o álibi ${x.g('dele', 'dela')}.`,
  mot: x => `"Essa história nem é minha", disse ${x.N}. Era a de outra pessoa.`
};
const NAORIU = [n => `Todo mundo riu. ${n} riu com um segundo de atraso.`, n => `Só uma pessoa não achou graça: ${n}.`, n => `No meio da confusão, ${n} foi buscar gelo. Ninguém tinha pedido gelo.`, n => `${n} ficou olhando para o próprio sapato até o assunto mudar.`, n => `${n} pediu, com muita pressa, para mudarem de assunto.`];
const DISTANTE = [x => `Vocês ainda se escrevem. O assunto já é outro, mas começou ali.`, x => `Você prendeu a resposta no quadro com o alfinete mais bonito.`, x => `Você leu a resposta duas vezes e pôs o quadro atrás da porta, virado para a parede.`];
const VIDEO = [x => 'Vocês ainda ficaram uma hora conversando, com o quadro atrás de você, de testemunha.', x => `${x.N} pediu para ver o quadro de perto. Você passou a câmera pista por pista, com orgulho.`, x => `Antes de desligar, ${x.N} fez uma captura da tela. Você estava de pijama.`];
const GRUPO = [x => 'Em seis minutos chegaram 212 mensagens. Uma era do dentista de alguém, que mandou no grupo errado e acabou ficando.', x => `Vieram sessenta figurinhas de palmas. A sua mensagem ficou fixada no topo do grupo, em cima do aviso da caixa d'água.`, x => `O grupo mudou de nome para "Foi ${x.N}". Teve votação para voltar ao nome antigo, e perdeu.`, x => 'Por um dia inteiro, ninguém mandou figurinha de bom dia. Era respeito.'];
const NAO_C = [x => `${x.N} devolveu a carta com os erros de português corrigidos. Não era.`, x => `${x.N} respondeu num cartão de Natal, em março. Não era.`, x => `${x.N} escreveu de volta: "Quem me dera". Não era.`];
const NAO_V = [x => `${x.N} saiu da tela para rir e voltou sem fôlego. Não era.`, x => `${x.N} pediu para você repetir, porque tinha mais gente na sala querendo ouvir. Não era.`, x => `A imagem de ${x.N} congelou com a boca aberta. Quando descongelou, não era.`];
const TUMULO = [x => `Você deixou a última pista em cima da pedra, presa com um alfinete.`, x => `A família riu, chorou e pediu uma foto do quadro.`, x => `Você contou para a rua, e a rua achou que era a melhor coisa que ${x.N} podia ter deixado.`];
const NAO_M = [x => `A família de ${x.N} ouviu até o fim, com muita educação. Não tinha sido ${x.ele}. Serviram bolo mesmo assim.`, x => `A viagem foi longa, e a teoria, curta: não tinha sido ${x.ele}. Uma neta pediu para ficar com o desenho do quadro.`, x => `"Imagina", disse a irmã de ${x.N}. "${cap(x.ele)} não sabia nem guardar surpresa de aniversário." Não era.`];
const NAO_P = [x => `${x.N} abriu a boca, fechou e abriu de novo. Não era.`, x => `${x.N} riu até engasgar. Não era.`, x => `${x.N} pediu para você repetir, porque queria contar em casa. Não era.`, x => `${x.N} ficou em silêncio e depois perguntou se você andava dormindo bem. Não era.`];
// a pergunta seguinte espera o jogador ler o resultado: entra na fila sem abrir por cima
const depois = d => { const G = B.G; G._queue.push(d); if (G.yr) G.yr.npop = (G.yr.npop || 0) + 1; };
const acusa = (si, lug) => {
  const G = B.G, m = st(G), c = m.c; if (!c) return null;
  const s = c.s[si], x = ctx(G, c, s), L = LUG[lug], p = npcDe(G, s), certo = si === c.r, av = retrato(G, s);
  c.ua = G.year;
  const nomeProva = q => q[0] === 'escrita' ? { caps: 'a letra maiúscula', ret: 'as reticências', att: 'o "Att."', exc: 'as exclamações' }[q[1]] : q[0] === 'hora' ? 'a hora' : q[0] === 'medo' ? 'a coragem' : q[0] === 'mot' ? 'o motivo' : lc(pLab(c, q));
  const cena = T(B.freshPick('mq_c_' + lug, D.CENA[lug]), Object.assign({}, x, { N: x.NP }));
  const lig = c.lig.filter(l => l[1] === si).map(l => c.p[l[0]]);
  const boas = lig.filter(q => bate(c, q, s) && !['ali'].includes(q[0])), ruins = lig.filter(q => !bate(c, q, s) || q[0] === 'ali');
  if (certo) {
    c.lig = c.lig.filter(l => l[1] === si);
    const prova = boas.length ? `Você apresentou as provas, uma por uma: ${lista(boas.slice(0, 4).map(nomeProva))}.${boas.length >= 3 ? ' Ninguém tinha resposta para tanto barbante.' : ''}` : achadas(c).filter(q => q[0] !== 'ali' && bate(c, q, s)).length >= 3 ? 'As pistas estavam todas no quadro, sem um barbante. Você fez a conta de cabeça' + (L.pub ? ', na frente dos outros.' : '.') : 'Você não tinha uma prova, só o dedo apontado e muita convicção.';
    const fala = falaDe(c, s), conf = lug === 'tumulo' ? T(B.freshPick('mq_cfm', D.CONFESSA_M), Object.assign({ c: fala }, x)) : lug === 'carta' ? T(B.freshPick('mq_cfc', D.CONFESSA_C), Object.assign({ c: fala }, x)) : T(lug === 'grupo' ? B.freshPick('mq_cfg', D.CONFESSA_G) : B.freshPick('mq_cf', D.CONFESSA), Object.assign({ c: fala }, x));
    B.stat('hap', 8); B.stat('int', 1); B.memory(`Resolveu o mistério: ${lc(cs(c).n)}`, '🔎', s.i);
    diz(c, `${cena} ${conf}`, 'good');
    const perto = lug === 'cafe' || lug === 'leite', fim = lug === 'grupo' ? T(B.freshPick('mq_d_g', GRUPO), x) : L.pub ? T(cs(c).pub, x) : perto ? '' : T(B.freshPick('mq_d_' + lug, lug === 'tumulo' ? TUMULO : lug === 'video' ? VIDEO : DISTANTE), x);
    if (L.pub) { B.fame(0); if (p) B.bond(p, 3); arquiva(G, c, 'ok'); }
    else if (!perto) arquiva(G, c, 'ok');
    else {
      const c0 = c, y = (e, t, b) => { if (st().c === c0) arquiva(B.G, c0, e); if (p && p.alive) B.bond(p, b); return anotado(cs(c0).n, { t, c: 'good', icon: cs(c0).i, title: cs(c0).n }); };
      depois({ av, title: 'E agora, só você sabe', text: `${x.N} esperou para ver o que você ia fazer com aquilo.`, valid: () => st().c === c0, choices: [
        { t: 'Guardar segredo', fx: () => y('segredo', T(cs(c0).seg, x), 14) }, { t: 'Contar para a rua', fx: () => y('ok', T(cs(c0).conta, x), -7) }] });
    }
    return { html: `<p class="mq-p">${esc(cena)}</p><p class="mq-p">${esc(prova)}</p><p class="mq-p">${esc(conf)}</p>${fim ? `<p class="mq-p">${esc(fim)}</p>` : ''}`, title: 'Mistério resolvido', av, keep: true, nolog: true, c: 'good', confetti: true };
  }
  // errou
  m.e = (m.e || 0) + 1; if (!c.er.includes(si)) c.er.push(si); c.lig = c.lig.filter(l => l[1] !== si); B.stat('hap', L.pub ? -4 : -2);
  if (L.pub) c.pb++;
  if (lug === 'tumulo') { const t = T(B.freshPick('mq_nm', NAO_M), x); diz(c, `${cena} ${t}`, ''); return { t: `${cena} ${t}`, title: 'Não era', av, keep: true, nolog: true }; }
  const reb = ruins.length ? REBATE[ruins[0][0]] : null, w = ruins.length && DIMS[ruins[0][0]] ? fato(s, ruins[0][0]) : '';
  const ai = c.p.findIndex(q => q[0] === 'ali' && q[1] === si), jaSabe = ai >= 0;
  let seg; if (jaSabe) { if (!c.p[ai][2]) c.p[ai][2] = G.year; seg = `E ainda tinha álibi. ${pTxt(G, c, c.p[ai]).replace(`No dia, ${x.N} `, `No dia, ${x.ele} `)}`; } else seg = `No dia, ${x.ele} ${T(B.freshPick('mq_seg', D.SEGREDO), x)}. Era isso que estava escondendo.`;
  const nao = L.pub ? 'Não era.' : T(lug === 'carta' ? B.freshPick('mq_npc', NAO_C) : lug === 'video' ? B.freshPick('mq_npv', NAO_V) : B.freshPick('mq_np', NAO_P), x);
  let extra = '';
  if (L.pub) {
    const cul = c.r >= 0 ? c.s[c.r] : null;
    extra = T(B.freshPick('mq_des_' + lug, D.DESABA[lug]), x);
    if (!cul) extra += ' A única pessoa que não riu foi você, e você não soube explicar por quê.';
    else if (situ(G, c, cul) === 'ok') extra += ' ' + B.freshPick('mq_nr', NAORIU)(nome(G, cul));
    if (!m.ap) { m.ap = pick(D.APELIDO); extra += ` Seu apelido no bairro agora é "${m.ap}".`; }
    else if (c.pb >= 2) extra += ` A associação aprovou por unanimidade: "${m.ap}" não pode mais acusar ninguém em evento com microfone.`;
  }
  if (p) B.bond(p, L.pub ? -10 : -4);
  diz(c, `${cena} Não era. ${seg}`, 'bad');
  if (L.pub) desculpa(G, c, s, x, p, av);
  return { html: `<p class="mq-p">${esc(cena)}</p><p class="mq-p">${esc(`${reb && DIMS[ruins[0][0]] !== undefined || reb ? reb(x, ruins[0][1], w) + ' ' : ''}${nao} ${seg}`)}</p>${extra ? `<p class="mq-p">${esc(extra)}</p>` : ''}`, title: 'Não era', av, keep: true, nolog: true, c: 'bad' };
};
const desculpa = (G, c, s, x, p, av) => {
  const kid = G.me.age < 13, r = (k, b, custo) => () => { if (custo && !B.pay(B.price(custo))) return anotado('Pedido de desculpas', { t: 'O dinheiro não deu. Você pediu desculpas de graça mesmo, no portão, e funcionou.', c: 'good', icon: '🕊️', title: 'Desculpas' }); if (p && p.alive) B.bond(p, b); return anotado('Pedido de desculpas', { t: T(B.freshPick('mq_ds_' + k, D.DESCULPA[k](x)), x), c: 'good', icon: '🕊️', title: 'Desculpas' }); };
  const ch = kid ? [{ t: 'Fazer um desenho', fx: r('desenho', 14) }, { t: 'Dizer que era teatro', fx: r('teatro', 2) }] : [{ t: 'Bolo com "foi mal" na cobertura', sub: B.fmt(B.price(70)), fx: r('bolo', 14, 70) }, { t: 'Carro de som na porta', sub: B.fmt(B.price(180)), fx: r('carro', 12, 180) }, { t: 'Carta escrita à mão', fx: r('carta', 11) }, { t: 'Dizer que era teatro', fx: r('teatro', 1) }];
  depois({ av, title: 'Um pedido de desculpas', text: `Você deve uma a ${x.NP}. Como vai ser?`, choices: ch });
};
MQ.acusa = acusa; MQ.lugares = lugares;
// "e se fui eu?": quase sempre é bobagem
const testemunha = G => { const p = B.partner() || B.npcs(['mae', 'melhoramigo', 'amigo', 'irmao'])[0]; return p ? p.first : 'A vizinha'; };
const fuiEu = () => {
  const G = B.G, c = st(G).c; if (!c) return null;
  if (c.eu) return null;
  return { t: T(B.freshPick('mq_fe', D.FUI_EU), { o: B.o(), W: testemunha(G) }), title: 'E se fui eu?', av: G.me, keep: true, nolog: true };
};

// ======================================================================
// O QUADRO
// ======================================================================
let sel = -1, abre = -1, chave = '', rola = 0;
const ROT = [-3, 2.2, -1.6, 2.6, -2.4], COR = ['a', 'b', 'c', 'd'];
const ORD5 = [0, 1, 2, 3, 4];
const quadro = (G, c, morto) => {
  const n = c.p.length, vz = sel >= 0 ? c.p[sel] : null;
  const foto = i => {
    const s = c.s[i], er = c.er.includes(i), rx = c.rx.includes(i), fq = foraQ(c, s), ligado = sel >= 0 && c.lig.some(l => l[0] === sel && l[1] === i);
    const lg = vz ? legenda(c, vz, s) : rotulo(G, s, c), nl = c.lig.filter(l => l[1] === i).length;
    return `<button class="mq-ft${abre === i ? ' on' : ''}${ligado ? ' lig' : ''}${er || rx || fq ? ' fora' : ''}" style="--r:${ROT[i]}deg" data-s="${i}" aria-label="${esc(`${nome(G, s)}, ${rotulo(G, s, c)}${lg && vz ? ', ' + lg : ''}${nl ? `, ${nl} ${nl > 1 ? 'pistas ligadas' : 'pista ligada'}` : ''}${er ? ', não era' : fq ? ', fora' : rx ? ', riscado' : ''}`)}">
      <i class="mq-pin" data-pf="${i}"></i><span class="mq-av">${B.avatar(retrato(G, s))}${er ? '<em class="mq-car">NÃO ERA</em>' : fq ? '<em class="mq-car">FORA</em>' : rx ? '<svg class="mq-x" viewBox="0 0 40 40" aria-hidden="true"><path d="M5 7 L35 34 M34 5 L6 35"/></svg>' : ''}</span>
      <b>${esc(nome(G, s))}</b><small${vz && lg ? ' class="mq-lg"' : ''}>${esc(lg || ' ')}</small></button>`;
  };
  const nota = i => {
    const p = c.p[i];
    if (!p[2]) return `<span class="mq-nt vz" aria-hidden="true"></span>`;
    return `<button class="mq-nt ${p[0] === 'mot' ? 'm' : COR[i % 4]}${sel === i ? ' on' : ''}" style="--r:${((i * 37) % 5) - 2}deg" data-p="${i}" aria-pressed="${sel === i}" aria-label="${esc('Pista: ' + pLab(c, p))}"><i class="mq-pin" data-pp="${i}"></i><span aria-hidden="true">${pIco(p)}</span><b>${esc(pLab(c, p))}</b></button>`;
  };
  const cima = c.s.slice(0, 3).map((s, i) => foto(i)).join(''), baixo = c.s.slice(3).map((s, i) => foto(i + 3)).join('');
  const L = c.p.map((p, i) => i).sort((a, b) => (c.p[b][2] ? 1 : 0) - (c.p[a][2] ? 1 : 0) || a - b);
  return `<div class="mq-q${n <= 4 ? ' p4' : ''}"><div class="mq-tt"><span>${esc(cs(c).q)}</span></div><div class="mq-l">${cima}</div><div class="mq-n">${L.map(nota).join('')}</div><div class="mq-l b">${baixo}</div><svg class="mq-fio" aria-hidden="true"></svg></div>`;
};
const fios = (raiz, c) => {
  const q = raiz.querySelector('.mq-q'), sv = raiz.querySelector('.mq-fio'); if (!q || !sv || !q.getBoundingClientRect) return;
  const b = q.getBoundingClientRect(), k = b.width ? q.offsetWidth / b.width : 1, pt = e => { const r = e.getBoundingClientRect(); return [(r.left + r.width / 2 - b.left) * k, (r.top + r.height / 2 - b.top) * k]; };
  sv.setAttribute('viewBox', `0 0 ${q.offsetWidth} ${q.offsetHeight}`);
  sv.innerHTML = c.lig.map(([p, s]) => {
    const A = q.querySelector(`[data-pp="${p}"]`), Z = q.querySelector(`[data-pf="${s}"]`); if (!A || !Z) return '';
    const [x1, y1] = pt(A), [x2, y2] = pt(Z), d = Math.hypot(x2 - x1, y2 - y1), mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + Math.min(16, d * 0.09), f = n => n.toFixed(1), on = sel === p || abre === s, P = `M${f(x1)} ${f(y1)}Q${f(mx)} ${f(my)} ${f(x2)} ${f(y2)}`;
    return `<path d="${P}" class="sb"/><path d="${P}" class="fi${on ? ' on' : ''}"/>`;
  }).join('');
};
const painel = (G, c) => {
  if (abre >= 0) {
    const s = c.s[abre], i = abre, er = c.er.includes(i), fq = foraQ(c, s), falou = c.tf.includes(i), z = situ(G, c, s), presoEu = !!G.prison, resta = pode(G) - usou();
    const conv = !falou && z !== 'morto' && !c.eu ? `<button class="mq-b" data-a="fala"${resta > 0 && !presoEu ? '' : ' disabled'}>🗣️ Conversar</button>` : '';
    const nt = [er ? 'Você já acusou. Não era.' : '', fq ? `${SITU[fq[0]](s)} em ${fq[1]}, e aconteceu mesmo assim.` : s.x ? `${{ morto: 'Morreu', longe: 'Mora longe desde', preso: 'Está pres' + (s.g === 'f' ? 'a' : 'o') + ' desde' }[s.x[0]]}${s.x[0] === 'morto' ? ' em' : ''} ${s.x[1]}.` : '', falou && c.tk[i] === 'p' ? 'Já conversou com você. Enrolou.' : ''].filter(Boolean);
    return `<div class="mq-pp" id="mqPP"><div class="mq-ph"><b>${esc(nome(G, s))}</b><small>${esc(`${rotulo(G, s, c)}, ${B.anos(idade(G, c, s))}`)}</small></div><ul class="mq-fi">${ficha(G, c, s).map(([ic, t]) => `<li><i aria-hidden="true">${ic}</i>${esc(t)}</li>`).join('')}${nt.map(t => `<li class="n"><i aria-hidden="true">📌</i>${esc(t)}</li>`).join('')}</ul>
      <div class="mq-bs">${conv}<button class="mq-b" data-a="risca">${c.rx.includes(i) ? '↩️ Desriscar' : '❌ Riscar'}</button>${er ? '' : `<button class="mq-b p" data-a="acusa">👉 Acusar</button>`}</div></div>`;
  }
  if (sel >= 0) {
    const p = c.p[sel], t = pTxt(G, c, p), k = p[0];
    const pe = k === 'foto' ? `<div class="mq-foto">${fotoCrianca(G, c)}</div>` : k === 'mot' ? `<ul class="mq-fi">${c.s.map(s => `<li><i aria-hidden="true">📖</i><span><b>${esc(nome(G, s))}:</b> ${esc(lc(hist(c, s)).replace(/^é /, 'é '))}</span></li>`).join('')}</ul>` : '';
    return `<div class="mq-pp" id="mqPP"><div class="mq-ph"><b>${pIco(p)} ${esc(pLab(c, p))}</b></div><p class="mq-p">${esc(t)}</p>${pe}<p class="mq-d">${k === 'foto' ? 'Essa cara não te é estranha.' : k === 'ali' ? 'Essa pessoa está fora. Pode riscar.' : 'Toque nas fotos de quem combina. Toque de novo no bilhete para soltar.'}</p></div>`;
  }
  const na = achadas(c).length;
  const ninguem = c.eu && vistas(c).length >= 3 && !sobra(c, achadas(c).filter(p => p[0] !== 'foto')).length;
  return `<div class="mq-pp" id="mqPP"><p class="mq-p">${esc(!na ? 'O quadro ainda está vazio. Procure a primeira pista aqui embaixo.' : ninguem ? 'Nenhum dos cinco combina com tudo. Falta alguém neste quadro.' : 'Toque num bilhete para ligar o barbante, ou numa foto para abrir a ficha.')}</p><p class="mq-d">${esc((c.eu ? `Em ${c.ey}. A notícia é de ${c.y0}.` : `Aconteceu em ${lista(c.q.map(String))}.`) + (c.her ? ` As anotações são de ${c.her.n}.` : ''))}</p></div>`;
};
const view = () => {
  const G = B.G, m = st(G), c = m.c;
  if (!c) return m.h.length ? viewArq() : null;
  if (!c.vi) c.vi = 1;
  const kk = c.i + c.y0; if (chave !== kk) { chave = kk; sel = abre = -1; }
  if (sel >= 0 && (!c.p[sel] || !c.p[sel][2])) sel = -1;
  atualiza(G, c);
  const r = Math.max(0, pode(G) - usou()), nl = falta(G, c, 'l').length, nt = falta(G, c, 't').length, tudo = !c.p.some(p => !p[2]), frio = c.z === 'f' || longeDoCaso(G, c);
  const bt = (k, ic, t, n) => `<button class="mq-m" data-m="${k}"${n && r && !G.prison ? '' : ' disabled'}><i aria-hidden="true">${ic}</i><b>${t}</b><small>${n ? (r ? `${r} ${r > 1 ? 'folgas' : 'folga'} este ano` : 'só ano que vem') : tudo ? 'já achou tudo' : cheio(G, c) || c.eu ? 'até acontecer de novo' : 'nada por enquanto'}</small></button>`;
  const espelho = c.pai ? `📦 E se foi ${c.pai.r === 'mãe' ? 'a minha mãe' : 'o meu pai'}?` : '🪞 E se fui eu?';
  return { title: cs(c).n, top: `${quadro(G, c)}${painel(G, c)}<div class="mq-ms">${bt('l', '🔍', frio ? 'Rever as fotos' : 'Examinar o local', nl)}${bt('t', '🔦', frio ? 'Ligar para testemunhas' : 'Fazer tocaia', nt)}</div>${G.prison ? '<p class="mq-d c">Daqui de dentro só dá para pensar e escrever cartas.</p>' : ''}<button class="mq-eu${c.eu && vistas(c).length >= 3 ? ' hot' : ''}" data-a="eu">${espelho}</button>${m.h.length ? '<button class="mq-eu" data-a="arq">🗄️ Casos antigos</button>' : ''}`, items: [], mount: el => monta(el, c) };
};
const monta = (el, c) => {
  const raiz = el; if (!raiz.querySelector || !raiz.querySelector('.mq-q')) return;
  fios(raiz, c); if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => fios(raiz, c));
  if (rola) { rola = 0; const pp = raiz.querySelector('#mqPP'); if (pp && pp.scrollIntoView) pp.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  const q = raiz.querySelector('.mq-q'), toca = e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    const G = B.G, d = b.dataset; if (st(G).c !== c) return;
    if (d.p != null) { B.sfx('tap'); const i = +d.p; sel = sel === i ? -1 : i; abre = -1; UI().refresh(); }
    else if (d.s != null) {
      const i = +d.s; B.sfx('tap');
      if (sel >= 0 && c.p[sel][0] !== 'foto') { const j = c.lig.findIndex(l => l[0] === sel && l[1] === i); if (j >= 0) c.lig.splice(j, 1); else c.lig.push([sel, i]); c.ua = G.year; }
      else { abre = abre === i ? -1 : i; sel = -1; rola = 1; }
      UI().refresh();
    } else if (d.m) UI().act(() => buscar(d.m));
    else if (d.a === 'fala') UI().act(() => conversar(abre));
    else if (d.a === 'risca') { B.sfx('tap'); const j = c.rx.indexOf(abre); if (j >= 0) c.rx.splice(j, 1); else c.rx.push(abre); UI().refresh(); }
    else if (d.a === 'acusa') pedeLugar(abre);
    else if (d.a === 'arq') { B.sfx('tap'); UI().push(viewArq); }
    else if (d.a === 'eu') { if (c.eu) talvezEu(c); else UI().act(fuiEu); }
  };
  // a folha é reaproveitada entre telas: o toque fica preso ao conteúdo desta tela
  for (const x of [q, ...raiz.querySelectorAll('.mq-pp,.mq-ms,.mq-eu')]) x.addEventListener('click', toca);
};
const fechaTudo = () => { sel = abre = -1; };
const pedeLugar = async si => {
  const G = B.G, c = st(G).c, s = c.s[si], L = lugares(G, c, s), nl = c.lig.filter(l => l[1] === si).length;
  const i = await UI().modal({ av: retrato(G, s), title: `Acusar ${nome(G, s)}`, text: `${nl ? `${nl === 1 ? 'Uma pista ligada' : nl + ' pistas ligadas'}. ` : 'Nenhuma pista ligada, só o seu dedo. '}Onde vai ser?`, choices: L.map(k => ({ t: `${LUG[k].i} ${k === 'grupo' && c.pr ? 'No grupo do condomínio' : LUG[k].t}`, sub: LUG[k].s, cls: ' ' })).concat([{ t: 'Pensar mais um pouco', cls: 'dark' }]) });
  if (i == null || i >= L.length || st(G).c !== c) return;
  await UI().act(() => { const r = acusa(si, L[i]); fechaTudo(); if (!st(G).c && UI().sheetOpen && UI().sheetOpen()) setTimeout(() => UI().close(), 0); return r; });
};
const talvezEu = async c => {
  const G = B.G, n = achadas(c).length;
  if (n < 3) { await UI().act(() => ({ t: c.pai ? `Você pensou em ${c.pai.n}, riu e balançou a cabeça. Ainda falta pista para uma ideia dessas.` : 'Você riu da própria ideia. Depois parou de rir. Ainda falta pista para pensar numa coisa dessas.', title: 'E se…', av: c.pai ? undefined : G.me, icon: '🤔', keep: true, nolog: true })); return; }
  c.p[3][2] = c.p[3][2] || G.year; await UI().modal(revelaEu(G, c)); fechaTudo(); UI().refresh(); B.save();
};
const comoFoi = (G, h) => {
  const eu = /^eu:/.test(h.i), k = eu ? D.EU[h.i.slice(3)] : CASO[h.i];
  const anos = h.y1 - h.y0, t = h.e === 'eu' ? (h.rl ? `Foi ${h.n}, ${h.rl === 'mãe' ? 'a sua mãe' : 'o seu pai'}.` : h.e2 === 'conf' ? 'Foi você. Você assumiu.' : 'Foi você. Só este quadro sabe.') : h.e === 'aberto' ? 'Ficou sem resposta.' : `${h.e === 'soube' ? 'Você só soube depois:' : 'Foi'} ${h.n} (${h.rl}).${h.e === 'segredo' ? ' Você guardou segredo.' : ''}`;
  return { i: k.i, t: k.n, s: `${h.y0} a ${h.y1}. ${t}${h.er ? ` ${h.er === 1 ? 'Uma acusação errada' : h.er + ' acusações erradas'} no caminho.` : ''}`, anos };
};
const viewArq = () => { const G = B.G, m = st(G); return { title: 'Casos antigos', items: m.h.slice().reverse().map(h => { const r = comoFoi(G, h); return { icon: r.i, t: r.t, s: r.s, peek: true }; }).concat(m.h.length ? [] : [{ empty: 'Nenhum caso encerrado.' }]) }; };
MQ.view = view;
B.addMenu('acts', { id: 'mq_quadro', order: 16, min: 9, prison: true, grupo: 'gente', cond: G => !!(G.mq && G.mq.c), item: G => {
  const c = G.mq.c, n = achadas(c).length, r = pode(G) - usou();
  return { icon: '📌', t: `O mistério: ${lc(cs(c).n)}`, s: G.prison ? `${n} ${n === 1 ? 'pista' : 'pistas'} no quadro de cortiça` : `${n ? `${n} ${n === 1 ? 'pista' : 'pistas'}` : 'Nenhuma pista'} no quadro${r > 0 && c.p.some(p => !p[2]) ? ', e você tem folga para procurar' : ''}`, go: true, busca: 'misterio detetive investigar suspeito pista acusar quadro culpado segredo', fn: () => { sel = abre = -1; UI().push(view); } };
} });
B.addMenu('me', { id: 'mq_arq', order: 62, prison: true, cond: G => !!(G.mq && !G.mq.c && G.mq.h && G.mq.h.length), item: G => { const n = G.mq.h.length; return { icon: '🗄️', t: 'Casos do quadro de cortiça', s: n === 1 ? comoFoi(G, G.mq.h[0]).t : `${n} mistérios`, go: true, fn: () => UI().push(viewArq) }; } });

// ======================================================================
// CASOS-RELÂMPAGO (agência de detetive e filho curioso)
// ======================================================================
const relampago = (G, tipo, kid) => {
  const m = st(G), mod = B.freshPick('mq_mini_' + tipo, D[tipo]);
  for (let t = 0; t < 300; t++) {
    let S;
    if (tipo === 'FILHO') {
      const L = shuf(B.npcs(['conjuge', 'mae', 'pai', 'avo', 'irmao', 'filho', 'sogro', 'tio', 'amigo', 'melhoramigo']).filter(p => p !== kid && p.age >= 14 && !p.away && situ(G, { y0: G.year }, { i: p.id }) === 'ok')).slice(0, 3).map(deNpc);
      while (L.length < 3) { const s = inventa(G, null); s.r = 'viz'; L.push(s); } S = L;
    } else { const ps = shuf(['bar', 'padeiro', 'prof', 'feira', 'costura', 'farm', 'coral', 'sorvete', 'banca']); S = [0, 1, 2].map(i => inventa(G, ps[i])); }
    if (new Set(S.map(s => s.n)).size < 3 || (kid && S.some(s => s.n === kid.first))) continue;
    const ds = shuf(['mao', 'pe', 'cheiro', 'lanche', 'prende', 'som']).slice(0, 2), r = rnd(0, 2);
    for (const s of S) { const fx = s.i && m.fx[s.i]; for (const k of ds) { const L = valores(G, k, s); s.f[k] = fx && fx[k] ? fx[k] : pick(L.slice(0, 2)); } }
    const c = { y0: G.year, s: S, r, d: ds, p: ds.map(k => [k, S[r].f[k], 1]), m: 1 };
    if (sobra(c, c.p).length !== 1 || c.p.some(p => c.s.filter(s => bate(c, p, s)).length !== 2)) continue;
    for (const s of S) if (s.i) { const fx = m.fx[s.i] || (m.fx[s.i] = {}); for (const k of ds) fx[k] = s.f[k]; }
    return { c, mod };
  }
  return null;
};
const MINI_P = { mao: v => `A marca de dedos é de mão ${v === 'e' ? 'esquerda' : 'direita'}.`, pe: v => `No chão tem uma pegada ${v}.`, cheiro: (v, l) => `Ficou um ${lc(l)} no ar.`, lanche: (v, l) => `Alguém deixou cair: ${lc(l)}.`, prende: (v, l) => `Remendaram o estrago com ${lc(l)}.`, som: (v, l) => `Na hora, alguém ouviu ${{ ass: 'um assobio', chi: 'um chinelo arrastando', cha: 'um molho de chaves', esp: 'três espirros seguidos' }[v]}.` };
const miniDef = (G, tipo, kid) => {
  const R = relampago(G, tipo, kid); if (!R) return null;
  const { c, mod } = R, K = kid && kid.first, Cl = tipo === 'AGENCIA' ? B.freshName(B.chance(0.5) ? 'f' : 'm', G.country) : '', quem = (s, e) => ctxMini(G, s, K, Cl, e);
  const html = `<p class="mq-p">${esc(T(mod.t, quem(c.s[c.r])))}</p><div class="mq-tr">${c.s.map(s => `<div><span class="mq-av">${B.avatar(retrato(G, s))}</span><b>${esc(nome(G, s))}</b>${c.d.map(k => `<small>${esc(DIMS[k].v[s.f[k]].q)}</small>`).join('')}</div>`).join('')}</div><ul class="mq-fi">${c.p.map(p => `<li><i aria-hidden="true">${DIMS[p[0]].i}</i>${esc(MINI_P[p[0]](p[1], DIMS[p[0]].v[p[1]].l))}</li>`).join('')}</ul>`;
  const fx = i => () => {
    const G = B.G, s = c.s[i], cu = c.s[c.r], x = quem(cu), ok = i === c.r;
    if (tipo === 'AGENCIA') {
      m2(G).ag = (m2(G).ag || 0) + 1; if (G.job) G.job.perf = B.clamp((G.job.perf || 50) + (ok ? 4 : -2));
      const v = B.price(ok ? rnd(250, 700) : 60); B.earn(v);
      return anotado(mod.n, { t: ok ? `${T(mod.ok, x)} ${Cl} pagou ${B.fmt(v)}.` : `${B.freshPick('mq_agx', AG_X)(quem(s), nome(G, cu))} ${Cl} pagou só a passagem: ${B.fmt(v)}.`, c: ok ? 'good' : 'bad', icon: mod.i, title: mod.n });
    }
    if (kid && kid.alive) B.bond(kid, ok ? 5 : 4); B.stat('hap', ok ? 4 : 3);
    return anotado(mod.n, { t: ok ? T(mod.ok, x) : B.freshPick('mq_fix', FI_X)(quem(s), nome(G, cu)), c: ok ? 'good' : '', icon: mod.i, title: mod.n });
  };
  return { icon: mod.i, title: mod.n, html, plain: true, choices: c.s.map((s, i) => ({ t: `Foi ${nome(G, s)}`, cls: ' ', fx: fx(i) })) };
};
const m2 = st;
const ctxMini = (G, s, K, C) => { const f = s.g === 'f'; return { o: f ? 'a' : 'o', g: (a, b) => (f ? b : a), ele: f ? 'ela' : 'ele', N: nome(G, s), K, C }; };
const AG_X = [(x, n) => `Você apontou para ${x.N}, que tinha recibo, testemunha e um olhar magoado. Era ${n}.`, (x, n) => `${x.N} ouviu a sua teoria inteira e pediu uma cópia por escrito, para emoldurar. Era ${n}.`, (x, n) => `Não era ${x.N}. Era ${n}, que estava servindo o seu café durante a acusação.`, (x, n) => `Você acusou ${x.N}, com trilha sonora e tudo. Era ${n}, que bateu palmas.`];
const FI_X = [(x, n) => `${x.K} deu voz de prisão a ${x.N}, que cumpriu vinte minutos no sofá. Aí ${n} confessou de boca cheia.`, (x, n) => `Não era ${x.N}, que aceitou o pedido de desculpas em forma de desenho. Era ${n}.`, (x, n) => `${x.K} interrogou ${x.N} com uma lanterna na cara. Não era. ${n} assistiu a tudo e não disse nada.`, (x, n) => `Vocês prenderam ${x.N} por engano. ${x.K} corrigiu no caderno: "era ${n}, eu já sabia".`];
MQ.miniDef = miniDef;
B.addMenu('career', { id: 'mq_agencia', order: 7, min: 18, cond: G => !!(G.job && G.job.id === 'detetive_particular'), item: G => { const u = B.used('mq_ag'), n = st(G).ag || 0; return { icon: '🕵️', t: 'Atender um cliente da agência', s: u >= 2 ? 'Os clientes voltam no ano que vem' : `Três suspeitos, duas pistas${n ? `. Já foram ${n}` : ''}`, dis: u >= 2, busca: 'caso detetive misterio cliente investigar', fn: async () => { if (!B.limit('mq_ag', 2)) return; const d = miniDef(B.G, 'AGENCIA'); if (d) { await UI().modal(d); UI().render(); UI().refresh(); B.save(); } } }; } });
const curioso = (G, p) => p && p.alive && ['filho', 'neto', 'enteado', 'sobrinho'].includes(p.rel) && p.age >= 6 && p.age <= 12 && situ(G, { y0: G.year }, { i: p.id }) === 'ok';
B.addMenu('person', { id: 'mq_kid', order: 31, min: 18, cond: (G, p) => curioso(G, p), item: (G, p) => { const u = B.used('mq_kid'); return { icon: '🔍', t: 'Brincar de detetive', s: u ? 'O detetive está de folga este ano' : 'Tem um crime na cozinha', dis: !!u, fn: async () => { if (!B.limit('mq_kid', 1)) return; const d = miniDef(B.G, 'FILHO', p); if (d) { await UI().modal(d); UI().render(); UI().refresh(); B.save(); } } }; } });
B.on('year', G => {
  if (!G || G.dead || G.prison || G.royal || B.away() || G.me.age < 20) return;
  const m = st(G); if ((m.kn || 0) >= 2 || (m.ky && G.year - m.ky < 6)) return;
  const K = G.npcs.filter(p => p.rel === 'filho' && curioso(G, p)); if (!K.length || !B.chance(0.045)) return;
  const d = miniDef(G, 'FILHO', pick(K)); if (d && B.softPop(d)) { m.kn = (m.kn || 0) + 1; m.ky = G.year; }
}, 66);

// ======================================================================
// HERANÇA: o quadro na caixa de sapato
// ======================================================================
B.on('newLife', (G, legacy, old) => {
  fechaTudo(); if (!G || !G.me) return;
  delete G.mq; const m = st(G);
  if (!legacy || !old || !old.mq) return;
  try {
    const o = old.mq, c0 = o.c, kid = old.npcs.find(p => p.rel === 'filho' && p.av && p.av === G.me.av) || old.npcs.find(p => p.rel === 'filho' && p.first === G.me.first && p.age === G.me.age);
    for (const p of G.npcs) if (o.fx && o.fx[p.id]) m.fx[p.id] = o.fx[p.id];
    if (kid && o.fx && o.fx[kid.id] && o.fx[kid.id].mao) m.eu.mao = o.fx[kid.id].mao;
    m.a1 = Math.max(m.a1, G.me.age + 3);
    const mae = old.me.g === 'f', rl = mae ? 'mãe' : 'pai', seu = mae ? 'a sua mãe' : 'o seu pai';
    if (!c0 || !c0.vi || G.me.age < 9 || !achadas(c0).length) return;
    const c = JSON.parse(JSON.stringify(c0)); c.her = { n: old.me.first, r: rl }; c.ua = G.year; m.dk = 1; delete c.fp;
    const eu = kid ? c.s.findIndex(s => s.i === kid.id) : -1;
    if (c.eu) {
      if (c.pai) return;
      c.pai = { n: old.me.first, g: old.me.g, r: rl, v: copiaAv(old.me.av) }; c.fim = G.year + 99; c.z = 'a';
      if (eu >= 0) c.s[eu].eu = 1;
      m.c = c; m.n = 0; m.ue = 1; m.a1 = G.me.age + 14;
      B.log(`Numa caixa de sapato, entre recibos e fotos, estava o quadro de cortiça ${mae ? 'da sua mãe' : 'do seu pai'}, com uma pergunta no meio: "${D.EU[c.eu].q}" Tinha um lugar vazio, com o alfinete já no lugar.`);
      return;
    }
    if (eu >= 0 && eu === c.r) { // o herdeiro era o culpado
      m.c = c; const x = ctx(G, c, c.s[eu]);
      B.log(`Numa caixa de sapato estava o quadro de cortiça ${mae ? 'da sua mãe' : 'do seu pai'}. No meio, cercada de barbante, uma foto sua e um ponto de interrogação. ${mae ? 'Ela' : 'Ele'} chegou perto: o mistério ${nomeCaso(c)} era você o tempo todo.`, 'big');
      B.memory(`Achou o quadro ${mae ? 'da sua mãe' : 'do seu pai'}: o culpado era você`, '🪞'); m.n = 1; arquiva(G, c, 'eu', { n: 'você', rl: '', e2: 'leva' }); return;
    }
    if (eu >= 0) { c.s[eu].eu = 1; c.s[eu].n = G.me.first; }
    m.c = c; m.n = 0; m.a1 = G.me.age + 16; c.z = 'f'; c.fy = G.year; c.pb = 0; c.lig = c.lig || [];
    const na = achadas(c).length;
    B.log(`Numa caixa de sapato estava o quadro de cortiça ${mae ? 'da sua mãe' : 'do seu pai'}: ${na === 1 ? 'uma pista' : na + ' pistas'}, cinco fotos${eu >= 0 ? ' (uma delas sua)' : ''} e a pergunta de sempre, "${cs(c).q}" ${mae ? 'Ela' : 'Ele'} deixou a caixa de alfinetes cheia. O quadro está em Ações.`);
  } catch (e) { console.error('mq legado', e); m.c = null; }
}, 82);

// ======================================================================
// FIM DA VIDA: o que ficou sem resposta
// ======================================================================
B.DEATH.push({ id: 'misterio', order: 29, html: G => {
  const m = G.mq; if (!m || (!m.c && !(m.h && m.h.length))) return '';
  const c = m.c, temHerdeiro = G.npcs.some(p => p.alive && p.rel === 'filho' && p.age >= 9);
  const linha = (h, i) => { const r = comoFoi(G, h); return `<p><b>${r.i} ${esc(r.t)}.</b> ${esc(r.s)}</p>`; };
  const abertoH = !c && m.h.find(h => h.e === 'aberto' && h.m != null);
  let env = '';
  const envelope = (q, quem, fala, aviso) => `<p class="mq-pg">${esc(q)}</p><details class="mq-env"><summary>✉️ Abrir o envelope</summary><p>${quem}${fala ? ` <i>“${esc(fala)}”</i>` : ''}</p></details>${aviso ? `<p class="mq-av2">${esc(aviso)}</p>` : ''}`;
  if (c && c.eu) env = envelope(D.EU[c.eu].q, c.pai ? `Foi <b>${esc(c.pai.n)}</b>, aos ${B.anos(c.ea)}.` : `Foi <b>você</b>, aos ${B.anos(c.ea)}.`, c.t, temHerdeiro && c.vi ? 'Quem herdar a caixa de sapato continua a investigação. Se for jogar com um filho, deixe o envelope fechado.' : '');
  else if (c) { const s = c.s[c.r]; env = envelope(cs(c).q, `Foi <b>${esc(nome(G, s))}</b> (${esc(rotulo(G, s, c))}).`, falaDe(c, s), temHerdeiro && c.vi && achadas(c).length ? 'Quem herdar a caixa de sapato continua a investigação. Se for jogar com um filho, deixe o envelope fechado.' : ''); }
  else if (abertoH) { const k = CASO[abertoH.i]; if (k) env = envelope(k.q, `Foi <b>${esc(abertoH.n)}</b> (${esc(abertoH.rl)}).`, T(k.m[abertoH.m].c, { o: abertoH.g === 'f' ? 'a' : 'o', g: (a, b) => (abertoH.g === 'f' ? b : a) }, abertoH.g), ''); }
  const L = m.h.filter(h => h !== abertoH);
  if (!env && !L.length) return '';
  return `<div class="mq-dx"><h3>🔎 ${env ? 'O que ficou no quadro' : L.length > 1 ? 'Os mistérios da sua vida' : 'O mistério da sua vida'}</h3>${env}${L.map(linha).join('')}</div>`;
} });

// ======================================================================
// CONQUISTAS
// ======================================================================
{
  const AC = B.sys.ach, h = (G, f) => !!(G && G.mq && Array.isArray(G.mq.h) && G.mq.h.some(f));
  const A = [
    { id: 'mq_ok', icon: '🔎', n: 'Barbante vermelho', d: 'Resolva o mistério do bairro', chk: G => h(G, z => z.e === 'ok' || z.e === 'segredo') },
    { id: 'mq_limpo', icon: '🎯', n: 'Um dedo só', d: 'Resolva um mistério sem acusar ninguém por engano', chk: G => h(G, z => (z.e === 'ok' || z.e === 'segredo') && !z.er) },
    { id: 'mq_eu', icon: '🪞', n: 'O culpado mora aqui', d: 'Investigue um caso até descobrir que foi você', chk: G => h(G, z => z.e === 'eu' && !z.rl) },
    { id: 'mq_mal', icon: '🎂', n: 'Foi mal', d: 'Acuse a pessoa errada na frente de todo mundo', chk: G => !!(G && G.mq && G.mq.ap) }
  ];
  if (AC && Array.isArray(AC.ALL)) for (const a of A) if (!AC.ALL.some(z => z.id === a.id)) AC.ALL.push(Object.assign({ death: false }, a));
}

// ======================================================================
// ESTILO
// ======================================================================
B.css(`
.mq-q{position:relative;border-radius:14px;padding:12px 8px 12px;margin:2px 0 10px;border:7px solid #8a5a33;box-shadow:inset 0 0 0 1.5px #5f3b1f,inset 0 3px 12px rgba(60,30,5,.45),0 4px 0 #5f3b1f,0 8px 18px rgba(0,0,0,.18);background-color:#cf9f66;background-image:radial-gradient(rgba(110,66,25,.42) 1px,transparent 1.6px),radial-gradient(rgba(255,232,190,.5) 1px,transparent 1.5px),radial-gradient(rgba(140,88,40,.35) 1.4px,transparent 2px);background-size:13px 11px,17px 19px,29px 23px;background-position:0 0,6px 4px,11px 9px}
.mq-tt{position:relative;text-align:center;margin:0 0 9px}
.mq-tt span{display:inline-block;background:#fff8e6;color:#3b2a1a;font:600 14.5px/1.25 var(--f-t);padding:6px 14px;border-radius:2px;transform:rotate(-.8deg);box-shadow:0 2px 4px rgba(50,25,0,.35);max-width:96%}
.mq-l{display:flex;justify-content:center;gap:9px}
.mq-l.b{gap:26px}
.mq-ft{position:relative;width:98px;background:#fffdf8;border-radius:3px;padding:5px 5px 7px;display:flex;flex-direction:column;align-items:center;transform:rotate(var(--r));box-shadow:0 3px 7px rgba(50,25,0,.38);color:#33241a;min-width:0;z-index:1}
.mq-av{position:relative;display:block;width:100%;height:68px;background:#d9e6ea;border-radius:2px;overflow:hidden}
.mq-av svg{width:74px;height:74px;display:block;margin:0 auto}
.mq-ft b{font:600 13px/1.1 var(--f-t);margin-top:4px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mq-ft small{font:700 11px/1.15 var(--f-b);color:#7b6654;max-width:100%;min-height:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mq-ft small.mq-lg{color:#a8231a;font-weight:800}
.mq-ft.on{box-shadow:0 0 0 3px #d92b1f,0 5px 12px rgba(50,25,0,.45)}
.mq-ft.lig{box-shadow:0 0 0 2.5px #d92b1f,0 3px 7px rgba(50,25,0,.38)}
.mq-ft.fora .mq-av svg:not(.mq-x){filter:grayscale(1);opacity:.6}
.mq-car{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-14deg);font:700 12px/1 var(--f-t);font-style:normal;letter-spacing:.5px;color:#b3261b;border:2px solid #b3261b;border-radius:4px;padding:3px 6px;background:rgba(255,253,248,.85);white-space:nowrap}
.mq-av .mq-x{position:absolute;inset:6px 0 0;width:100%;height:56px;stroke:#d92b1f;stroke-width:3.4;stroke-linecap:round;fill:none}
.mq-pin{position:absolute;width:11px;height:11px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ff9d90,#d92b1f 55%,#8d150c);box-shadow:1px 2px 2px rgba(40,15,0,.5);left:50%;margin-left:-5.5px;z-index:4}
.mq-ft .mq-pin{bottom:-5px}
.mq-l.b .mq-ft .mq-pin{bottom:auto;top:-5px}
.mq-n{display:grid;grid-template-columns:repeat(4,1fr);gap:12px 7px;margin:17px 0 18px;position:relative}
.mq-nt{position:relative;min-height:62px;border-radius:2px;padding:9px 3px 5px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;transform:rotate(var(--r));box-shadow:0 2px 5px rgba(50,25,0,.34);color:#33241a;min-width:0;text-align:center}
.mq-nt span{font-size:16px;line-height:1}
.mq-nt b{font:700 11.5px/1.12 var(--f-b);overflow-wrap:anywhere;hyphens:auto}
.mq-nt .mq-pin{top:-4px;background:radial-gradient(circle at 35% 30%,#bfe0ff,#2f6fd6 55%,#173e80)}
.mq-nt.a{background:#fff1a6}.mq-nt.b{background:#ffd3cc}.mq-nt.c{background:#cdeed8}.mq-nt.d{background:#d5e4ff}.mq-nt.m{background:#fff;box-shadow:0 0 0 2px #e0a400,0 2px 5px rgba(50,25,0,.34)}
.mq-nt.on{box-shadow:0 0 0 3px #d92b1f,0 5px 10px rgba(50,25,0,.45);z-index:2}
.mq-nt.vz{background:rgba(90,50,15,.1);border:1.5px dashed rgba(90,50,15,.4);box-shadow:none;transform:none}
.mq-fio{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3;overflow:visible}
.mq-fio path{fill:none;stroke-linecap:round}
.mq-fio .sb{stroke:rgba(40,15,0,.28);stroke-width:2.4;transform:translate(1px,2.5px)}
.mq-fio .fi{stroke:#d92b1f;stroke-width:1.9;opacity:.8}
.mq-fio .fi.on{stroke-width:2.8;opacity:1}
.mq-pp{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:11px 13px;margin:0 0 9px}
.mq-ph{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;margin-bottom:5px}
.mq-ph b{font:600 18px/1.15 var(--f-t)}
.mq-ph small{color:var(--tx2);font-weight:700;font-size:13px}
.mq-p{margin:0 0 9px;font-size:15px;line-height:1.42;white-space:normal}
.mq-pp .mq-p:last-child{margin-bottom:0}
.mq-pp .mq-p{margin-bottom:5px}
.mq-d{margin:0;color:var(--tx2);font-size:13px;font-weight:700;line-height:1.35}
.mq-d.c{text-align:center;margin:0 0 8px}
.mq-fi{list-style:none;margin:0 0 9px;padding:0;display:grid;gap:5px;text-align:left}
.mq-fi li{display:flex;gap:8px;align-items:flex-start;font-size:14.5px;line-height:1.32;font-weight:600}
.mq-fi li.n{color:var(--bad)}
.mq-fi i{font-style:normal;flex:none;width:20px;text-align:center}
.mq-bs{display:flex;gap:7px}
.mq-b{flex:1;min-height:46px;border-radius:13px;background:var(--bg2);border:1.5px solid var(--line);font:600 14px/1.1 var(--f-t);color:var(--tx);padding:6px 4px}
.mq-b.p{background:var(--tom-d);border-color:var(--tom-d);color:#fff}
.mq-b:disabled,.mq-m:disabled{opacity:.48}
.mq-ms{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px}
.mq-m{display:grid;grid-template-columns:auto 1fr;column-gap:9px;align-items:center;text-align:left;min-height:58px;border-radius:16px;background:var(--card);border:1.5px solid var(--line);padding:8px 10px;color:var(--tx)}
.mq-m i{grid-row:1/3;font-style:normal;font-size:23px}
.mq-m b{font:600 14.5px/1.1 var(--f-t)}
.mq-m small{font-size:12px;font-weight:700;color:var(--tx2)}
.mq-eu{display:block;width:100%;min-height:44px;border-radius:13px;background:none;color:var(--tx2);font:600 14px var(--f-t);text-align:center}
.mq-eu.hot{background:var(--sun);color:#26203a;margin-bottom:6px}
.mq-foto{width:128px;margin:2px auto 12px;background:#fffdf6;padding:8px 8px 22px;border-radius:3px;transform:rotate(-2.5deg);box-shadow:0 5px 14px rgba(0,0,0,.28)}
.mq-foto svg{display:block;width:112px;height:104px;background:#e6d3ae;filter:sepia(.55) saturate(.85)}
.mq-cita{margin:0;border-left:3px solid var(--sun-d);padding:2px 0 2px 11px;font-size:14px;line-height:1.42;color:var(--tx2);text-align:left}
.mq-tr{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin:0 0 11px}
.mq-tr>div{background:var(--bg2);border-radius:12px;padding:6px 4px 8px;text-align:center;min-width:0}
.mq-tr .mq-av{border-radius:9px;margin-bottom:5px}
.mq-tr b{display:block;font:600 14px/1.1 var(--f-t);overflow-wrap:anywhere;margin-bottom:3px}
.mq-tr small{display:block;font-size:12px;font-weight:700;color:var(--tx2);line-height:1.25}
.dx-misterio{width:100%;max-width:420px;margin:4px 0 14px}
.mq-dx{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);border-radius:18px;padding:14px;color:#fff;text-align:left}
.mq-dx h3{margin:0 0 8px;font:600 18px/1.2 var(--f-t);text-align:center}
.mq-dx p{margin:0 0 8px;font-size:14.5px;line-height:1.42}
.mq-dx p:last-child{margin:0}
.mq-pg{text-align:center;font-weight:800}
.mq-env{background:#fff3d6;color:#3b2a1a;border-radius:10px;margin:0 0 9px;overflow:hidden}
.mq-env summary{cursor:pointer;list-style:none;text-align:center;font:600 15px var(--f-t);padding:13px 10px;min-height:46px}
.mq-env summary::-webkit-details-marker{display:none}
.mq-env[open] summary{border-bottom:1.5px dashed #c9a35f}
.mq-env p{padding:10px 13px;margin:0}
.mq-av2{opacity:.75;font-size:13px!important}
@media (max-width:350px){.mq-ft{width:90px}.mq-l{gap:6px}}
`);
MQ._ = { st, gera, geraEu, passo, sobra, bate, fato, revela, falta, achadas, ctx, pTxt, situ, painel, quadro, letra, D, setSel: (a, b) => { sel = a; abre = b; } };
})();
