/* BoboLife — Adolescência: a lata (cápsula do tempo da turma; motor em adolescencia.js)
   Aos 15 cada um põe uma coisa e uma frase numa lata de biscoito. A sua frase pode ser escrita por você. As dos outros ninguém lê:
   só na abertura, uns 30 anos depois, e cada uma é respondida pelo que a vida fez de quem escreveu (emprego, casamento, distância,
   briga, morte). Se você morrer antes, a turma leva a lata para quem herdou.
   G.ig.cap = { y ano · o ano de abrir · ob o que você pôs · obk chave do objeto · f a sua frase · fk chave da frase pronta · fa id citado
                m [[id, chave do papel, id citado, sobra, objeto]] · ad 1 se adiou · z0/z1 o seu contexto de retrato em cada foto · ab ano em que abriu · rs [[id, objeto, frase, resposta]] }
   Uma vida tem uma cápsula só: a da escola (destiny.js, ds_capsula) sai em uma vida de cada quatro; nas outras, é esta. */
'use strict';
(function () {
const B = window.B;
const IG = B && B.sys && B.sys.adolescencia;
if (!IG) return;
const AM = B.sys.amizades;
const { tx, diz, st, tem, gente, perto, vivo, euLonge, ext, lista, prof, AMIG, PAR, SUMIU } = IG;
const L = IG.lata = {};
const id = G => G.me.age;

// ---------- o que você põe: [o que é, o que se diz dela na abertura] ----------
const OB = {
  chave: ['a chave de um cadeado que sumiu', 'A chave. O cadeado apareceu um ano depois. Você já tinha mandado cortar.'],
  moeda: ['uma moeda, para ver quanto vai valer', 'A moeda não compra mais nada. {a} ofereceu o dobro.'],
  chic: ['um chiclete fechado', '{a} provou o chiclete. Disse que está igual.'],
  prova: ['a prova em que você tirou dois', 'A prova com nota dois. Você refez a conta ali, de cabeça. Três e meio.'],
  fone: ['um fone que só funciona de um lado', 'O fone. Ninguém tinha onde ligar.'],
  foto: ['a única foto boa da turma', 'A foto. {a} perguntou quem era aquela gente.'],
  pilha: ['as pilhas do controle remoto', 'As pilhas. Na sua casa, a culpa foi do cachorro do vizinho por quatro anos.'],
  meia: ['um pé de meia', 'A meia. O outro pé você jogou fora na semana seguinte.'],
  lapis: ['um lápis mordido', 'O lápis. A marca do dente não bate mais com o dente.'],
  botao: ['um botão que não é de roupa nenhuma', 'O botão. Continua não sendo de roupa nenhuma.'],
  cart: ['a carteirinha da escola, com a foto de outra pessoa', 'A carteirinha com a foto errada. Pelo jeito, a outra pessoa também nunca reclamou.'],
  dado: ['o dado que só cai no três', 'Jogaram o dado. Três.']
};
// ---------- a sua frase: t texto · r como a turma responde ----------
const FR = {
  serio: { t: 'Se eu virei gente séria, me ponham de volta na lata.', r: (G, c) => !c.a ? 'Você se olhou no fundo da lata. Um pouco.' : 'Votaram. ' + (G.job || id(G) > 40 ? 'Ganhou “pôr de volta”, com folga.' : 'Você escapou por um voto.') },
  lanche: { t: 'Devo um lanche {pra a}.', c: 1, r: (G, c) => (!c.q ? '' : c.q.alive ? tx(IG.daTurma(c.q) ? '{q} fez a conta dos juros. Deu um jantar. Você pagou.' : 'Você mandou o lanche {pra q}, com {nn} anos de atraso. Chegou uma foto do prato vazio.', { q: c.q, nn: c.n }) : tx('Você pagou. Comprou dois lanches e deixou um no lugar {de q}.', { q: c.q })) },
  perto: { t: 'Tomara que a gente ainda more perto.', r: (G, c) => { if (!c.a) return 'Você foi quem ficou mais perto. Do lugar, pelo menos.'; const f = gente().filter(IG.longe); return f.length ? tx('{p} mora em outro lugar e veio mesmo assim. Contaram como perto.', { p: f[0] }) : euLonge(G) ? 'Você é quem mora longe. Ninguém comentou. Compraram a sua passagem de volta.' : 'Moram. Reclamaram do trânsito assim mesmo.'; } },
  casa: { t: 'Aposto que {a} casa antes de todo mundo.', c: 1, r: (G, c) => { const am = G.am, q = c.q; if (!q) return ''; if (!q.alive) return tx(c.a ? 'Ninguém conferiu. Decidiram que {q} ganhou, e pronto.' : 'Você decidiu que {q} ganhou, e pronto.', { q }); const y = am.cas[q.id]; return PAR.includes(q.rel) && q.rel === 'conjuge' ? tx('Casou. Com você. A aposta foi anulada por conflito de interesse.', { q }) : y != null ? (Object.values(am.cas).some(z => z < y) ? tx('Errou por pouco. {q} disse que o importante é a festa.', { q }) : tx('Acertou. {q} pediu parte do prêmio.', { q })) : tx('{q} leu, olhou em volta e disse que ainda dá tempo.', { q }); } },
  unha: { t: 'Já parei de roer unha?', r: () => 'Você pôs as mãos no bolso.' },
  melhor: { t: 'Não contei para ninguém, mas este foi o melhor ano.', r: (G, c) => tx(c.a ? '{a} pediu para ler de novo. Depois pediu a caneta e escreveu embaixo: “o meu também”.' : 'Você leu em voz alta, para ninguém. Continua valendo.', c) },
  quem: { t: 'Tomara que eu ainda tenha com quem abrir isto.', r: (G, c) => (c.a ? 'Tinha.' : 'Você leu {sozinho|sozinha} e ficou um tempo por ali.') },
  cod: { t: 'Se vocês esqueceram {cod}, acabou a amizade.', r: (G, c) => tx(c.a ? 'Antes de você terminar de ler, {a} já tinha usado.' : 'Você lembrava. Usou. Ninguém respondeu.', c) }
};
const PROPRIA = ['{a} leu em voz alta. Leu de novo, mais devagar.', 'Você não lembrava de ter escrito isso. A letra era sua.', 'Ninguém riu. Depois riram, porque alguém tinha que começar.', '{a} pediu para ficar com o papel. Você não deixou.'];

// ---------- o que os outros escreveram: f frase · r resposta de quem está vivo · m se quem escreveu já morreu · w peso na hora de enterrar ----------
const SER = [['astronauta', 'astronauta'], ['dono de sorveteria', 'dona de sorveteria'], ['piloto de trem', 'piloto de trem'], ['veterinário de bicho grande', 'veterinária de bicho grande'], ['cantor, se der', 'cantora, se der'], ['rico. Depois vejo como', 'rica. Depois vejo como'], ['campeão de alguma coisa', 'campeã de alguma coisa'], ['detetive', 'detetive']];
const casei = G => G.npcs.some(p => p.rel === 'conjuge' || p.rel === 'excon');
const PA = {
  ser: { w: () => 5, x: () => B.rand(0, SER.length - 1), f: c => `Vou ser ${SER[c.x | 0][c.p.g === 'f' ? 1 : 0]}.`,
    r: (G, c) => { const j = prof(c.p); return !j ? 'Leu, riu e disse que ninguém avisou que precisava de diploma.' : /^aposentad/.test(j) ? 'Está {pf}. “Agora vai”, disse.' : B.pick(['Hoje é {pf}. “Quase”, disse.', 'Hoje é {pf}. Leu duas vezes e disse que ainda dá tempo.']); },
    m: (G, c) => (prof(c.p) && !/^aposentad/.test(prof(c.p)) ? 'Foi {pf}. {a} disse que combinava mais.' : 'Ninguém disse nada por um tempo.') },
  vcasa: { w: () => 3, f: () => 'Aposto que {eu} casa antes de mim.', r: (G, c) => { const e = casei(G), o = G.am.cas[c.p.id] != null; return c.p.rel === 'conjuge' ? 'Deu empate. Foi na mesma festa, no mesmo altar.' : e && o ? 'Casaram {ep:os dois|as duas}. Passaram vinte minutos discutindo quem foi primeiro.' : e ? 'Acertou e cobrou a aposta ali mesmo. Ninguém lembrava quanto era.' : o ? 'Errou, e de aliança no dedo.' : 'A aposta continua de pé.'; }, m: () => 'Ninguém conferiu. {a} disse que {p} ganhou, e pronto.' },
  gosto: { w: () => 3, z: 1, f: () => 'Eu gosto {de z}. Quem contar paga um lanche.', r: (G, c) => (c.z && IG.daTurma(c.z) ? (PAR.includes(c.p.rel) ? '{z} ficou da cor da ferrugem. {p} olhou para você e disse que a letra não era {dele p}.' : '{z} ficou da cor da ferrugem. A turma deve um lanche.') : 'Leu, dobrou e pôs no bolso. {z} nunca soube.'), m: (G, c) => (c.z && IG.daTurma(c.z) ? '{z} pediu para ficar com o papel.' : c.a ? 'Ninguém contou. Todo mundo pagou o lanche.' : 'Você nunca contou. Comeu um lanche no caminho de volta.') },
  gvoce: { w: (G, p) => { const o = G.me.orient, ok = o === 'b' || (o === 'g' ? p.g === G.me.g : p.g !== G.me.g); return ok ? 2.5 : 0; }, f: () => 'Gostei {de u} este ano inteiro. Já passou. Eu acho.',
    r: (G, c) => (PAR.includes(c.p.rel) ? 'Não passou. {p} tirou o papel da sua mão e guardou na carteira.' : 'Ninguém respirou. “Passou, gente”, disse {p}, olhando para o canteiro.'), m: (G, c) => (c.a ? 'Você leu em pé. {a} levou a turma para longe por uns minutos.' : 'Você leu em pé e guardou na carteira.') },
  trai: { w: (G, p) => (st(G).tr === p.id && !st(G).trv ? 99 : 0), f: () => 'Fui eu que votei na outra chapa. Eles prometeram pingue-pongue.', r: (G, c) => { st(G).trv = 1; return c.a ? '{a} levantou, andou até a esquina e voltou. “Teve pingue-pongue?” Não teve.' : 'Você perguntou se teve pingue-pongue. Não teve.'; }, m: (G, c) => { st(G).trv = 1; return c.a ? 'A turma riu até alguém perceber que não dava mais para brigar com {p}.' : 'Você riu alto. Depois lembrou que não dava mais para brigar com {p}.'; } },
  gato: { w: (G, p) => { const s = st(G), d = s.done.find(x => x[0] === 'briga' && x[1] === 'frio'), i = d ? d[4][0] : s.arc && s.arc.k === 'briga' ? s.arc.p[0] : 0; return i === p.id ? 60 : 0; }, q: G => { const s = st(G), d = s.done.find(x => x[0] === 'briga'); return d ? d[4][1] : s.arc && s.arc.p ? s.arc.p[1] : 0; },
    f: () => 'O gato é cinza. Eu vi. Não conto nunca.', r: (G, c) => (IG.daTurma(c.z) ? '{z} fechou os olhos e agradeceu em voz baixa.' : 'Queria ter contado isso {pra z}.'), m: (G, c) => (IG.daTurma(c.z) ? '{z} leu três vezes. “Eu sabia”, disse, e chorou por outro motivo.' : 'Ninguém comentou a cor do gato.') },
  obrig: { w: (G, p) => { const s = st(G), d = s.done.find(x => x[0] === 'segredo'), i = d ? d[4][0] : s.arc && s.arc.k === 'segredo' ? s.arc.p[0] : 0; return i === p.id ? 40 : 0; }, f: c => (c.p.g === 'f' ? 'Obrigada' : 'Obrigado') + ' por aquilo. Você sabe quem é.', r: () => 'Cada um achou que era com outra pessoa. Você não disse nada.', m: (G, c) => (c.a ? 'Cada um achou que era com outra pessoa. Você guardou o papel.' : 'Você sabia quem era. Guardou o papel.') },
  fora: { w: () => 3, f: () => 'Vou morar em outro país.', r: (G, c) => { const l = G.am.lg[c.p.id]; return l && l[1] ? 'Mora. Veio de lá só para ler isso.' : l ? `Mora em ${l[0]}. “Tem outro sotaque, conta como país.”` : 'Mora a seis quadras de onde escreveu isso.'; }, m: (G, c) => (G.am.lg[c.p.id] ? 'Foi. Mandava foto de placa toda semana.' : 'Nunca saiu da cidade. Dizia que estava escolhendo.') },
  branco: { w: () => 3, f: () => '', r: () => '“Eu ia completar depois.” Pediu uma caneta, pensou, e devolveu em branco.', m: (G, c) => (c.a ? 'Cada um jurou que era uma mensagem, e cada um leu uma.' : 'Você olhou dos dois lados, contra a luz. Nada. Guardou assim mesmo.') },
  quant: { w: () => 4, x: () => gente().length + 1, f: c => `Que a gente continue sendo ${ext(c.x | 0)}.`, r: (G, c) => (c.pres >= c.x ? 'Continuam. {p} contou duas vezes, com o dedo.' : 'São ' + ext(c.pres) + '. {p} pôs a lata no lugar que faltava.'), m: (G, c) => (c.a ? '{a} contou em voz alta e parou antes do fim.' : 'Você contou. Deu um.') },
  chato: { w: () => 4, f: c => `Se eu ficar ${c.p.g === 'f' ? 'chata' : 'chato'}, me avisem.`, r: () => 'Avisaram.', m: () => 'Nunca ficou. Só um pouco, em viagem.' },
  altura: { w: () => 3, z: 1, f: c => `Quando abrirem isto, eu já vou ser mais ${c.p.g === 'f' ? 'alta' : 'alto'} que {z}.`, r: (G, c) => (IG.daTurma(c.z) && IG.daTurma(c.p) ? 'Mediram ali mesmo, de costas. Não.' : 'Não deu para medir. {p} disse que ganhou.'), m: (G, c) => (IG.daTurma(c.z) ? '{z} disse que era, sim, e que sempre tinha sido.' : 'Ninguém mediu.') },
  pao: { w: () => 3, f: () => 'Comprar pão.', r: () => 'Nem {p} entendeu. Passaram vinte minutos tentando lembrar do pão.', m: (G, c) => (c.a ? 'Ninguém entendeu, e não dava mais para perguntar. Na volta, compraram pão.' : 'Não dava mais para perguntar. Na volta, você comprou pão.') },
  esq: { w: () => 3, f: () => 'Aposto que alguém vai esquecer onde a gente enterrou.', r: () => 'Foi {p} quem esqueceu.', m: () => 'Ninguém esqueceu.' }
};
const AUS = ['Não veio. Mandaram uma foto do papel. A resposta chegou no domingo: “eu escrevi isso?”', 'Não veio. O papel seguiu pelo correio, com a letra {de a} no envelope.', 'Não veio. Leram assim mesmo e guardaram para entregar um dia.'];

// ======================================================================
// ENTERRAR (15 anos)
// ======================================================================
const hash = s => { let h = 7; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
const daEscola = G => hash(G.me.first + G.me.last + G.birthYear) % 4 === 0;
{ const e = B.EVENTS.find(x => x.id === 'ds_capsula'); if (e && !e._ig) { const c0 = e.cond; e.cond = G => daEscola(G) && !(G.ig && G.ig.cap) && (!c0 || c0(G)); e._ig = true; } }
{ const e = B.EVENTS.find(x => x.id === 's2_capsula_1'); if (e && !e._ig) { const c0 = e.cond; e.cond = G => !(G.ig && G.ig.cap) && !(G.dst && G.dst.c) && (!c0 || c0(G)); e._ig = true; } } // o mistério do envelope da professora também é uma cápsula
L.pode = G => tem(G) && vivo(G) && !st(G).cap && !(G.dst && G.dst.c) && !euLonge(G) && perto().length >= 2;
L.enterra = G => { const ok = IG.dispara(G, 'ig_lata', 0); if (ok && G.yr) G.yr.npop = (G.yr.npop || 0) + 1; return ok; };
const objArco = G => st(G).done.map(d => { const F = IG.fimDe(d); return F && F.ob ? tx(F.ob, IG.doDone(G, d)) : ''; }).filter(Boolean);
// ano da abertura: 26 a 34 anos depois, fora de ano redondo e longe dos reencontros de 20, 30 e 40 anos de turma
const quando = G => { const a = id(G), y0 = a - (G.year - G.am.y0), ok = []; for (let i = a + 26; i <= a + 34; i++) if (i % 10 && ![20, 30, 40].some(n => i - y0 === n || i - y0 === n + 1)) ok.push(G.year + i - a); return B.pick(ok); };
const escreve = (G, p, usados) => {
  const ks = Object.keys(PA).filter(k => !usados.includes(k)), k = B.pickW(ks, q => PA[q].w(G, p)), d = PA[k];
  const outros = gente().filter(q => q !== p), z = d.q ? d.q(G) : d.z && outros.length ? B.pick(outros).id : 0;
  usados.push(k);
  return [p.id, k, z, d.x ? d.x() : 0, (IG.PP[st(G).pp[p.id]] || IG.PP.guarda).ob];
};
B.ev({
  id: 'ig_lata', min: 15, max: 17, p: 0, icon: '🍪', dx: 'A lata enterrada', title: 'A lata',
  cond: G => L.pode(G),
  setup: G => {
    if (!L.pode(G)) return null;
    const a = B.pick(perto()), arc = objArco(G).slice(-2), ks = B.shuffle(Object.keys(OB)).slice(0, 4 - arc.length);
    return { a, op: arc.map(t => ['', t]).concat(ks.map(k => [k, OB[k][0]])), o: quando(G), fs: B.shuffle(Object.keys(FR)).slice(0, 3), q: B.pick(perto()) };
  },
  text: (G, c) => tx('{a} apareceu {nlu} com uma lata de biscoito. Dentro, linha e agulha, como em toda lata de biscoito. Cada um põe uma coisa e uma frase, a turma enterra {es}, e só pode abrir em {ab}. O que você põe?', { a: c.a, ab: String(c.o) }),
  choices: [0, 1, 2, 3].map(i => ({
    t: (G, c) => (c.op[i] ? B.cap(c.op[i][1]) : ''), cond: (G, c) => !!c.op[i],
    fx: (G, c) => {
      const s = st(G); if (s.cap) return null;
      const us = [];
      s.cap = { y: G.year, o: c.o, ob: c.op[i][1], obk: c.op[i][0], f: FR.melhor.t, fk: 'melhor', z0: congela(G), m: perto().slice(0, 5).map(p => escreve(G, p, us)) };
      G.am.ly = G.year; B.stat('hap', 5); gente().forEach(p => B.bond(p, 3));
      B.memory('Enterrou uma lata com a turma: a cápsula do tempo', '🍪');
      return { next: frase(G, c, s.cap) };
    }
  }))
});
const ENTERRA = [ // [a turma escrevendo, o que faz a terceira pessoa (se houver), o silêncio do fim]
  ['Você dobrou o papel em quatro. {a} demorou vinte minutos para escrever uma linha. {b} riu do próprio papel e não explicou. ', '{z} pediu outra folha. ', 'Os papéis entraram dobrados.'],
  ['{a} escreveu em letra de forma, para disfarçar, e assinou embaixo. {b} tampou o papel com a mão até o fim. ', '{z} perguntou se valia desenho. Valia. ', 'Você dobrou o seu até não dar mais.'],
  ['{b} terminou em dez segundos. {a} riscou tudo e recomeçou no verso. ', '{z} sacudiu a caneta, que não tinha culpa de nada. ', 'Você foi {o último|a última} a dobrar o papel. Esperaram você, sem pressa.'],
  ['{a} foi escrever de costas. {b} quis saber como se escreve “saudade” e jurou que era para outra coisa. ', '{z} soprou a tinta até secar. ', 'Os papéis entraram na lata um por um, com todo mundo olhando para o chão.']
];
const pronto = (G, cap, c) => {
  const ps = perto(), a = ps[0], b = ps[1], z = ps[2], v = B.freshPick('ig_enterra', ENTERRA);
  return { t: tx(v[0] + (z ? v[1] : '') + v[2] + ' Enterraram {es}. Agora é esperar até {ab}.', { a, b, z, ab: String(cap.o) }), c: 'good', icon: '🍪', title: 'Enterrada' };
};
const dito = (k, c) => tx(FR[k].t, { a: c.q }).replace(/“(.+?)”/g, '‘$1’'); // o código entre aspas dentro de uma frase entre aspas
const frase = (G, c, cap) => ({
  icon: '✍️', dx: 'A lata da turma', title: 'Agora a frase', text: `Você pôs ${cap.ob}. Falta a frase. A regra é não mostrar a sua nem espiar a dos outros.`,
  choices: c.fs.map(k => ({ t: '“' + dito(k, c) + '”', fx: () => { cap.f = dito(k, c); cap.fk = k; if (FR[k].c) cap.fa = c.q.id; return pronto(G, cap); } })).concat([{
    t: 'Escrever a minha', fx: async () => {
      const v = await B.ui.ask('A sua frase', `Só vai ser lida em ${cap.o}.`, '', { icon: '✍️', max: 90, placeholder: 'Escreva para a turma do futuro', ok: 'Dobrar o papel' });
      const t = String(v || '').replace(/[<>{}|]/g, '').replace(/[“”"]/g, '').replace(/\s+/g, ' ').trim().slice(0, 90);
      if (!t) return { next: frase(G, c, cap) }; // cancelou ou deixou em branco: volta para as frases
      cap.f = t; cap.fk = '';
      return pronto(G, cap);
    }
  }])
});

// ======================================================================
// ABRIR (uns 30 anos depois)
// ======================================================================
const veio = p => IG.daTurma(p);
const resposta = (G, cap, r, c0) => {
  const p = IG.acha(r[0]); if (!p) return null;
  const d = PA[r[1]]; if (!d) return null;
  const outros = c0.vs.filter(q => q !== p), c = { p, z: IG.acha(r[2]), x: r[3], u: G.me, a: outros[0] || null, pf: prof(p), pres: c0.vs.length + 1 };
  const f = tx(d.f(c), c); let t;
  if (!p.alive) t = d.m(G, c); else if (!veio(p)) t = r[1] === 'trai' ? (st(G).trv = 1, 'Não veio. Mandaram uma foto do papel, com um ponto de interrogação. Ainda não respondeu.') : c.a ? diz('aus', AUS, c) : 'Não veio. Você guardou o papel para entregar um dia.'; else t = d.r(G, c);
  // sem ninguém ao lado, as respostas que citam outra pessoa não servem
  if (/\{(?:de |pra |em )?a\}/.test(t) && !c.a) t = !p.alive ? 'Você leu duas vezes e dobrou de volta.' : 'Leram juntos, devagar.';
  return [p.id, r[4], f, tx(t, c)];
};
const abrir = (G, cap, fora) => {
  const vs = B.shuffle(gente()), a = vs[0] || null, n = G.year - cap.y;
  const rs = cap.m.map(r => { try { return resposta(G, cap, r, { vs }); } catch (e) { console.error('ig papel', r[1], e); return null; } }).filter(Boolean);
  const F = FR[cap.fk], cc = { a, q: cap.fa ? IG.acha(cap.fa) : null, n: ext(n) };
  let meu = ''; try { meu = fora ? 'Você não lembrava de ter escrito isso. A letra era sua.' : F ? tx(F.r(G, cc), cc) : a ? diz('prop', PROPRIA, cc) : 'Você não lembrava de ter escrito isso. A letra era sua.'; } catch (e) { console.error('ig frase', cap.fk, e); }
  const O = cap.obk && OB[cap.obk], coisa = O && (a || !/\{a\}/.test(O[1])) ? tx(O[1], { a }) : B.cap(cap.ob) + '. ' + (a ? 'Quem passava na rua não entendeu a risada.' : 'Só você sabe o que é.');
  cap.ab = G.year; cap.z1 = congela(G); cap.rs = rs; cap.me = [coisa, meu]; delete cap.m;
  G.am.ly = G.year; if (st(G).ey == null || st(G).ey < G.year) st(G).ey = G.year;
  B.stat('hap', a ? 8 : 2); vs.forEach(p => B.bond(p, 6));
  B.memory(`Abriu a cápsula do tempo da turma, ${n} anos depois`, '🍪');
  // o diário guarda a sua frase e o papel que mais pesou
  const peso = r => { const p = IG.acha(r[0]); return (!p.alive ? 6 : 0) + (PAR.includes(p.rel) ? 4 : 0) + (/outra chapa|O gato|Gostei/.test(r[2]) ? 5 : 0) + (r[2] ? 1 : 0); };
  const m = rs.slice().sort((x, y) => peso(y) - peso(x))[0], mp = m && IG.acha(m[0]);
  const t = `${a ? 'Vocês abriram' : 'Você abriu'} a lata de ${cap.y}. No seu papel: “${cap.f}”${/[.!?…]$/.test(cap.f) ? '' : '.'} ${meu}` + (mp ? ` No papel de ${mp.first}: ${m[2] ? '“' + m[2] + '”' : 'nada, em branco.'} ${m[3]}` : '');
  return { t, html: corpo(G, cap), title: `A lata de ${cap.y}`, icon: ' ', c: 'good' };
};
const rosto = (p, o) => { try { return B.avatar(p, o || {}); } catch (e) { return ''; } };
// a sua cara daquele ano: corte, cor e óculos da época (histórico do espelho.js), sem a calvície nem a roupa de hoje
const congela = G => { const V = B.sys.espelho; try { return V && V.congela ? V.congela(G) : {}; } catch (e) { return {}; } };
const euEm = (G, a, z) => {
  const V = B.sys.espelho, p = { id: 'me', first: G.me.first, g: G.me.g, age: a, alive: true, hap: 80, traits: [], av: Object.assign({}, G.me.av) };
  try { const x = V && V.naFoto && V.dono(G) ? V.naFoto([0, a], { vs: V.dono(G) }) : null; if (x) p.av.x = Object.assign({}, x, z && z.o && !x.o ? { o: 'no' } : {}); } catch (e) { console.error('ig retrato', e); }
  return rosto(p, { ctx: z || (a < 18 ? { f: 'school' } : {}) });
};
const foto = (G, cap, antes) => {
  const y = antes ? cap.y : cap.ab, idade = p => (p === G.me ? id(G) - (G.year - y) : p.alive ? p.age - (G.year - y) : (p.deathAge ?? p.age) - ((p.deathYear || G.year) - y));
  const gs = [G.me].concat((cap.rs || []).map(r => IG.acha(r[0])).filter(Boolean));
  return `<figure class="ig-ft${antes ? ' v' : ''}"><div>${gs.map(p => { const morto = !antes && p !== G.me && !p.alive && (p.deathYear || 0) <= y; return `<span class="${morto ? 'x' : ''}">${p === G.me ? euEm(G, Math.max(10, idade(p)), antes ? cap.z0 : cap.z1) : rosto(Object.assign({}, p, { age: Math.max(10, idade(p)), alive: true }), { plain: 1 })}<i>${B.esc(p === G.me ? 'Você' : p.first)}</i></span>`; }).join('')}</div><figcaption>${y}</figcaption></figure>`;
};
const corpo = (G, cap) => {
  const papel = r => { const p = IG.acha(r[0]); return `<details class="ig-pp"><summary><b>${B.esc(p ? p.first : 'Alguém')}</b> <span>pôs ${B.esc(r[1])}</span></summary><p class="ig-fr">${r[2] ? '“' + B.esc(r[2]) + '”' : '<em>em branco</em>'}</p><p>${B.esc(r[3])}</p></details>`; };
  return `<div class="ig-lata">${foto(G, cap, true)}${foto(G, cap, false)}<p class="ig-dica">Toque num papel para desdobrar.</p>${(cap.rs || []).map(papel).join('')}<details class="ig-pp eu"><summary><b>Você</b> <span>pôs ${B.esc(cap.ob)}</span></summary><p class="ig-fr">“${B.esc(cap.f)}”</p><p>${B.esc((cap.me || [])[1] || '')}</p><p>${B.esc((cap.me || [])[0] || '')}</p></details></div>`;
};
B.css(`
.ig-lata{text-align:left;font-size:14px;line-height:1.45}
.ig-ft{margin:0 0 8px;background:#fffdf5;border:2px solid var(--ink);border-radius:6px;padding:7px 7px 3px;color:#3a2c1e}
.ig-ft.v{filter:sepia(.55);transform:rotate(-1.2deg)}
.ig-ft>div{display:flex;justify-content:center;gap:2px}
.ig-ft span{flex:1 1 0;min-width:0;max-width:62px;text-align:center}
.ig-ft span .av{width:100%;height:auto;aspect-ratio:1;display:block;border-radius:8px;background:rgba(0,0,0,.05)}
.ig-ft span i{display:block;font:600 11px/1.3 var(--f-b,inherit);font-style:normal;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ig-ft span.x .av{opacity:.14}
.ig-ft figcaption{text-align:right;font:600 12px/1.4 var(--f-t,inherit);opacity:.75}
.ig-dica{margin:8px 2px 6px;font-size:13px;color:var(--tx2)}
.ig-pp{margin:0 0 7px;background:#fff7d9;color:#3a2c1e;border:2px solid var(--ink);border-radius:4px 14px 4px 4px;padding:0 12px}
.ig-pp.eu{background:#dff3ff}
.ig-pp>summary{min-height:44px;display:flex;align-items:center;align-content:center;gap:0 6px;flex-wrap:wrap;cursor:pointer;list-style:none;padding:6px 0}
.ig-pp>summary::-webkit-details-marker{display:none}
.ig-pp>summary span{font-size:13px;opacity:.8}
.ig-pp>p{margin:0 0 8px}
.ig-fr{font:600 17px/1.35 var(--f-t,inherit)}
`);
const presentes = (G, vs) => lista(vs.slice(0, 5).map(p => p.first).concat('você'));
B.ev({
  id: 'ig_abre', uma: 1, min: 38, max: 90, p: 0, icon: '🍪', title: (G, c) => `A lata de ${c.y}`,
  cond: G => tem(G) && vivo(G) && !!G.ig.cap && !G.ig.cap.ab,
  setup: G => { const cap = tem(G) && G.ig.cap; if (!cap || cap.ab) return null; const vs = B.shuffle(gente()); return { y: cap.y, a: vs[0] || null, b: vs[1] || null, n: ext(G.year - cap.y), ad: cap.ad ? 1 : 0 }; },
  text: (G, c) => {
    const vs = gente(), mt = AM.membros().filter(p => !p.alive);
    if (!c.a) return tx('Faz {nx} anos. Era hoje. Você foi {sozinho|sozinha}, contou os passos e cavou {es}. A lata saiu inteira, com mais ferrugem que tinta.', { nx: c.n });
    return tx('Faz {nx} anos. {a} mandou uma mensagem com {cod} e a data de hoje. ' + (euLonge(G) ? (G.country !== G.am.ct ? 'Você atravessou o mapa e chegou de mala. ' : 'Você pegou a estrada. ') : '') + 'Contaram os passos, erraram por dois e acharam. A lata saiu com mais ferrugem que tinta. Em volta dela: {pr}.' + (mt.length ? ` Ninguém disse o nome ${mt.length === 1 ? '{de m}' : 'de quem faltava'}. Trouxeram a cadeira.` : ''), { nx: c.n, a: c.a, pr: presentes(G, vs), m: mt[0] });
  },
  choices: [
    { t: 'Abrir', fx: G => { const cap = st(G).cap; return cap && !cap.ab ? abrir(G, cap) : null; } },
    { t: 'Enterrar de novo, por mais dez anos', cond: (G, c) => !c.ad && !!c.a && id(G) < 60, fx: (G, c) => { const cap = st(G).cap; if (!cap || cap.ab) return null; cap.o = G.year + 10; cap.ad = 1; B.stat('hap', 3); G.am.ly = G.year; return { t: tx('Vocês olharam a lata, olharam {t:uns pros outros|umas pras outras} e devolveram. {a} chamou todo mundo de covarde e ajudou a cavar.', { a: c.a }), icon: '🍪' }; } }
  ]
});
B.on('year', G => {
  if (!G || !G.me || G.dead || !tem(G)) return;
  const cap = G.ig.cap; if (!cap || cap.ab || G.year < cap.o) return;
  if (!vivo(G)) { // preso ou fora da Terra: espera cinco anos; depois a turma abre e manda contar
    if (G.year < cap.o + 5 || !gente().length) return;
    const r = abrir(G, cap, 1); B.log('A turma cansou de esperar e abriu a lata sem você. Mandaram o seu papel, dobrado como estava. ' + r.t.replace(/^.*?\. /, ''), 'good'); return;
  }
  if (id(G) % 10 === 0 || (B.anoCheio && B.anoCheio(G))) return;
  if (B.npcs(['mae', 'pai', 'filho', 'conjuge']).length !== G.npcs.filter(p => ['mae', 'pai', 'filho', 'conjuge'].includes(p.rel) && (p.alive || p.deathYear === G.year)).length) return; // luto na casa: fica pro ano que vem
  IG.dispara(G, 'ig_abre', 1);
}, 88);

// ======================================================================
// TELA · MORTE · HERANÇA
// ======================================================================
L.item = G => {
  const cap = st(G).cap; if (!cap) return null;
  if (cap.ab) return { icon: '🍪', t: `A lata de ${cap.y}`, s: `Aberta em ${cap.ab}`, go: true, fn: () => B.ui.push(() => ({ title: `A lata de ${cap.y}`, top: corpo(B.G, cap), items: [] })) };
  return { icon: '🍪', t: 'A lata', s: `Enterrada ${IG.LUG().es}. Abre em ${Math.max(G.year, cap.o)}. Você pôs ${cap.ob}.` };
};
L.morte = G => { const cap = st(G).cap; if (!cap) return ''; return cap.ab ? ` A lata de ${cap.y} foi aberta em ${cap.ab}.` : ` A lata de ${cap.y} ficou enterrada. No papel de ${G.me.first}: “${cap.f}”`; };
B.on('newLife', (G, legacy, old) => {
  if (!legacy || !G || !G.me || !old || !old.ig || !old.ig.cap || old.ig.cap.ab || !old.am) return;
  try {
    const cap = old.ig.cap, lu = IG.LU[old.ig.lu] || IG.LU.muro, f = old.me.g === 'f', dq = f ? 'da sua mãe' : 'do seu pai';
    const ms = (old.am.ids || []).map(i => (old.npcs || []).find(p => p.id === i)).filter(p => p && p.alive && AMIG.includes(p.rel)), ano = cap.o;
    const papel = `“${cap.f}”`, crianca = G.me.age < 7, ia = B.clamp(cap.y - old.birthYear || 15, 13, 18);
    if (ms.length) B.log(`Um mês depois do enterro, ${ms[0].first}, da turma “${old.am.nm}”, tocou a campainha com uma lata enferrujada no colo. Era para abrir em ${ano}. “A gente não quis esperar sem ${f ? 'ela' : 'ele'}.” ${crianca ? 'Leram para você o papel' : 'No papel'} ${dq}, com letra de ${ia} anos: ${papel}`, 'good');
    else B.log(`Numa gaveta ${dq} havia um mapa feito à mão. Você ${crianca ? 'cresceu olhando para ele e um dia ' : ''}cavou ${lu.es}. Era uma lata de biscoito. Dentro, um papel com letra de ${ia} anos: ${papel}`, 'good');
    B.memory(`Recebeu a lata da turma ${dq}`, '🍪');
  } catch (e) { console.error('ig herança', e); }
}, 66);
// o jogo chama você para a tela da turma, se nunca abriu
if (B.sys.descoberta) B.sys.descoberta.add({
  id: 'ig', de: ['people', 'am'], tela: /^Minha turma de amigos$/, ja: G => !!(B.meta && B.meta.de && B.meta.de.u_ig),
  ok: G => (!tem(G) || !vivo(G) || euLonge(G) || !perto().length ? 0 : id(G) <= 17 ? 3 : id(G) >= 30 ? 2 : 1),
  t: [
    () => tx('🫂 {a} mandou uma foto {dlu}, sem ninguém, às cinco da tarde. Não escreveu nada. Em dois minutos, três pessoas já estavam a caminho.', { a: perto()[0] }),
    G => (G.year - G.am.y0 >= 3 ? tx('🫂 {a} atravessou a cidade para devolver uma borracha que você emprestou em {y}.', { a: B.pick(perto()), y: String(G.am.y0) }) : ''),
    () => tx('🫂 Acharam um guarda-chuva {nlu}. No cabo, à caneta: {nm}. A letra é sua.', {}),
    G => (G.ig.cap && !G.ig.cap.ab ? tx('🫂 {a} perguntou se você lembra o que pôs na lata. Você disse que sim, rápido demais.', { a: B.pick(perto()) }) : '')
  ]
});
L._qa = { FR, PA, OB, abrir, corpo, daEscola };
})();
