/* BoboLife — Vidas prontas: os começos no meio da vida. O passado é vivido de verdade pelo motor (modos.js); aqui ficam o roteiro
   de cada passado, a abertura, o brinquedo de cada vida (G.ql) e as três estrelas. */
'use strict';
(function () {
const B = window.B, QL = B && B.sys && B.sys.modos;
if (!QL) return;
const UI = () => B.ui;
const n = p => (p ? B.first(p) : '');
const o = () => B.o();
const de = p => B.gp(p, 'do ', 'da ') + n(p);
const oa = p => B.gp(p, 'o', 'a');
const ele = p => B.gp(p, 'ele', 'ela');
const R = v => B.fmt(B.price(v));
const fp = (k, L) => { const x = B.freshPick('ql_' + k, L); return typeof x === 'function' ? x() : x; };
const real = v => B.real(v);
const mor = p => !!(p && p.alive !== false);
const id = i => (i ? B.npc(i) : null);
const minusc = s => (s ? s[0].toLowerCase() + s.slice(1) : '');
const H = QL.H = { n, o, de, oa, ele, R, fp, real, mor, id, minusc };
// linha de ação da tela: gasta o limite do ano e mostra o resultado
const ac = QL.acao = d => { if (d.custo) { const c = B.price(d.custo), tem = B.G.money >= c, f0 = d.fx; d = Object.assign({}, d, { s: d.s ? `${d.s} · ${B.fmt(c)}` : B.fmt(c), fx: () => (B.pay(c) ? f0() : { t: 'Faltou dinheiro desta vez.', icon: d.icon, nolog: true, keep: true }) }); if (!tem) { d.s = `Custa ${B.fmt(c)}. Faltam ${B.fmt(c - Math.max(0, B.G.money))}`; d.dis = true; } } const gasto = d.k ? B.used('ql_' + d.k) : 0, cheio = d.k && gasto >= (d.max || 1); return { icon: d.icon, t: d.t, s: cheio ? (d.cheio || 'Já foi este ano') : d.s || '', dis: !!d.dis || cheio, hot: !!d.hot && !cheio && !d.dis, r: d.r, av: d.av, fn: () => UI().act(async () => { if (d.antes && !(await d.antes())) return null; if (d.k && !B.limit('ql_' + d.k, d.max || 1)) return { t: d.cheio || 'Isso agora só no ano que vem.', icon: d.icon }; return d.fx(); }) }; };
// escolha em cima de uma ação: devolve o índice ou null
const pergunta = QL.pergunta = async (def, ops) => { const i = await UI().modal(Object.assign({}, def, { choices: ops.map(t => ({ t })).concat(def.semSair ? [] : [{ t: 'Deixar pra lá' }]) })); return i == null || i >= ops.length ? null : i; };
const fala = (t, icon, c, extra) => Object.assign({ t, icon, c: c || '', keep: true }, extra || {});
QL.fala = fala;
const garante = (rel, d) => { const p = B.npcs(rel)[0]; return p || B.newNpc(Object.assign({ rel: [].concat(rel)[0] }, d)); };
const parente = (L, usados) => B.npcs(L).filter(p => p.age >= 18 && !(usados || []).includes(p.id));
const prog = (v, m, s) => [B.clamp(v / m, 0, 1), s];

// ======================================================================
// 1. TRINTA, BOLETO E PAPAGAIO
// ======================================================================
const PAPA = ['Fofoca', 'Cartório', 'Seu Ary', 'Boletim', 'Zé Cueca', 'Dona Nilda', 'Fubá', 'Pagode'];
const ensina = [
  ['"Hoje é por conta da casa!"', p => `No restaurante com varanda aberta, ${p} gritou "HOJE É POR CONTA DA CASA!". Três mesas agradeceram. O dono, não.`],
  ['"Você está lind@ hoje!"', p => `${p} disse "VOCÊ ESTÁ LIND${o().toUpperCase()} HOJE!" bem na manhã em que você mais precisava. Você sabe que foi você quem ensinou. Funcionou igual.`],
  ['"Já paguei! Já paguei!"', p => `O cobrador ligou, e ${p} atendeu antes de você: "JÁ PAGUEI! JÁ PAGUEI!". O homem pediu desculpas e desligou.`],
  ['"Socorro, me transformaram em ave!"', p => `A visita saiu mais cedo. ${p} passou a tarde toda repetindo "SOCORRO, ME TRANSFORMARAM EM AVE!".`]
];
const fofoca = (G, q) => {
  const p = id(q.pp), nm = n(p), L = [], ex = id(q.ex), par = B.partner(), am = B.friends()[0], mae = B.npcs('mae')[0], ch = B.npcs('chefe')[0];
  if (ex) L.push(`${nm} imitou direitinho o ronco ${de(ex)}. Você não sabia que sentia falta de um ronco.`, `"${n(ex).toUpperCase()}, CADÊ A MINHA MEIA?", perguntou ${nm}, com a sua voz de quatro anos atrás.`);
  if (G.loan) L.push(`O banco ligou, e ${nm} respondeu "ELE NÃO MORA MAIS AQUI", com sotaque de quem já fez isso antes.`, `${nm} aprendeu o valor da parcela de cor. Fala com os centavos.`);
  if (par && (!ex || par.id !== ex.id)) L.push(() => { B.bond(par, -2); return `${n(par)} jantou aí, e ${nm} escolheu a hora da sobremesa para chamar ${B.gp(par, 'ele', 'ela')} de "${ex ? n(ex) : 'Vanderlei'}".`; }, () => { B.bond(par, 3); return `${nm} contou ${B.gp(par, 'ao', 'à')} ${n(par)} que você ensaia as mensagens em voz alta antes de mandar. ${n(par)} achou lindo.`; });
  if (am) L.push(() => { B.bond(am, -2); return `${n(am)} veio tomar um café e ouviu ${nm} dizer "${n(am).toUpperCase()} FALA DEMAIS". Foi um café curto.`; });
  if (mae && !mae.away) L.push(`Sua mãe ligou no viva-voz. ${nm} avisou que você jantou miojo três vezes na semana. Chegou marmita na terça.`);
  if (ch && G.job) L.push(() => { G.job.perf = B.clamp((G.job.perf || 50) - 3); return `Na chamada de vídeo do trabalho, ${nm} soltou "QUE REUNIÃO COMPRIDA". Teve gente concordando.`; });
  L.push(`${nm} passou o domingo fazendo o barulho da porta da geladeira. Você levantou seis vezes para fechar.`, `${nm} aprendeu a tossir igual a você. A vizinha já deixou dois xaropes na porta.`, `Com a casa apagada, ${nm} perguntou "E AGORA?". Você também queria saber.`, `${nm} narra o que você faz: "ABRIU O POTE. NÃO TEM BISCOITO. FECHOU O POTE."`, `${nm} riu com a sua risada antes de a piada acabar.`, `${nm} decorou a música da espera do telefone. O banco já nem precisa ligar.`, `${nm} disse "ME DESCULPA" para o espelho. O espelho não respondeu, e os dois ficaram sem se falar a tarde toda.`, `${nm} aprendeu a campainha. Você já abriu a porta para ninguém onze vezes esta semana.`, `Você leu um livro em voz alta. ${nm} agora conta o final para as visitas.`, `${nm} chamou o síndico pelo apelido que você usa em casa. O síndico quis saber desde quando.`);
  return fp('papa', L);
};
// quem começa sem emprego e só aperta +1 não afunda: um trabalho simples aparece sozinho, numa linha do diário
const vaga = (G, ids, txt) => { const C = B.sys.career; if (!C || G.job || G.prison || G.flags.retired || ['facul', 'tecnico', 'pos'].includes(G.edu.stage)) return; const d = ids.map(B.jobDef).find(x => x && !C.check(x).length); if (!d) return; C.hire(d, ''); if (G.job) B.log(txt(B.jobTitle ? B.jobTitle() : d.name), 'good'); };
QL.vida({
  id: 'boleto', gr: 'meio', ic: '🦜', n: 'Trinta, boleto e papagaio', idade: 30, bt: 'Bom dia, papagaio',
  d: 'O casamento acabou, a dívida ficou e o papagaio sabe demais.',
  rg: 'Você acorda aos 30, com o divórcio assinado, um empréstimo de casal para pagar e a guarda da única testemunha: um papagaio que repete tudo.',
  passado: {
    jobs: ['auxiliar_administrativo', 'recepcionista', 'vendedor_loja', 'telemarketing', 'atendente_farmacia'],
    ano: async (a, G, h) => {
      if (a === 21) h.par();
      if (a === 23) h.aluga('Apartamento do casal', 14000);
      if (a === 25) { const p = await h.casa(h.par()); const bic = B.addPet({ species: 'Papagaio', name: B.pick(PAPA), age: 2, bond: 82, maxAge: 60 }); bic.g = 'm'; G.ql.pp = bic.id; h.log(`${n(p)} chegou em casa com ${B.gp(bic, 'um papagaio chamado', 'uma papagaia chamada')} ${n(bic)}. "É calminh${oa(bic)}, quase não fala."`, 'good'); B.memory('Adotou ' + n(bic) + ', que quase não fala', '🦜', bic.id); }
      if (a === 27) h.log('Vocês fizeram um empréstimo para reformar a cozinha. A cozinha ficou pela metade; o empréstimo veio inteiro.', 'bad');
      if (a === 29) { if (!B.spouse()) await h.casa(h.par()); const p = B.spouse(); G.ql.ex = p.id; G.money = Math.min(G.money, 9000); await h.divorcia(true); p.bond = 22; h.log(`Na partilha, ${n(p)} ficou com o sofá, e você, com o papagaio. ${n(id(G.ql.pp)) || 'O bicho'} não parou de falar durante a audiência.`); }
    },
    pronto: (G, h) => {
      const q = G.ql; if (!id(q.pp)) q.pp = B.addPet({ species: 'Papagaio', name: B.pick(PAPA), age: 6, bond: 82, maxAge: 60 }).id;
      const bic = id(q.pp); bic.alive = true; bic.age = Math.max(6, Math.min(bic.age, 9)); delete bic.deathAge;
      B.npcs(['namorado', 'noivo']).forEach(p => { p.rel = 'ex'; });
      if (!G.job) h.emprego(['auxiliar_administrativo', 'recepcionista', 'vendedor_loja']);
      G.money = B.rand(700, 1900); G.loan = { left: 42000, yearly: 8400 }; G.lifestyle = 'normal'; G.home = null; G.assets = G.assets.filter(a => a.kind !== 'casa');
      h.aluga('Quitinete no centro', 9600); G.rent.name = 'Quitinete no centro'; G.rent.cost = 9600;
      G.me.hap = 46; B.log(`Terça-feira, sete da manhã. Quitinete nova, colchão no chão, boleto debaixo da porta. ${n(bic)} deu bom-dia com a voz ${de(id(q.ex))}.`, 'big');
    }
  },
  abre: G => {
    const q = G.ql, bic = id(q.pp), ex = id(q.ex);
    QL.capitulo(QL.def('boleto'), `Você tem 30 anos, uma quitinete e ${B.fmt(G.loan.left)} de uma reforma que ninguém terminou. ${n(ex)} levou o sofá. ${n(bic)} ficou, e está contando para o prédio inteiro como foi.`, [
      { t: 'Cobrir a gaiola', fx: () => { q.h = 'c'; B.stat('hap', 1); return `Você cobriu a gaiola. De lá de dentro, veio a sua própria voz: "será que eu apago a luz ou ${ele(ex)} apaga?".`; } },
      { t: 'Pedir para falar mais baixo', fx: () => { q.h = 'b'; B.bond(bic, 5); return `${n(bic)} passou a sussurrar. Ficou muito pior: agora o prédio encosta o ouvido na porta.`; } },
      { t: 'Perguntar o que mais ' + ele(bic) + ' sabe', fx: () => { q.h = 'p'; B.bond(bic, 8); B.stat('hap', 4); return `Uma hora e meia depois, você fez café para os dois. ${n(bic)} sabe de tudo, inclusive da caixa de bombom escondida na máquina de lavar.`; } }
    ]);
  },
  ano: G => {
    const q = G.ql, p = id(q.pp); if (!mor(p) || G.prison) return;
    if (q.e && G.year >= q.e.y) { const x = ensina[q.e.f]; q.e = null; B.log(x[1](n(p))); B.stat('hap', 3); return; }
    if (B.chance(0.6)) B.log(fofoca(G, q));
  },
  itens: G => {
    const q = G.ql, p = id(q.pp);
    if (!mor(p)) return [{ note: `O silêncio ${p ? B.esc(de(p)) : 'do papagaio'} é o mais alto da casa.` }];
    return [{ h: `Conversas com ${n(p)}`, r: `${B.anos(p.age)}` },
      ac({ icon: '🦜', t: 'Puxar assunto', s: 'Ele sabe de coisas que você esqueceu', k: 'papo', max: 2, cheio: `${n(p)} está sem novidades. Viva alguma coisa e volte`, fx: () => { B.bond(p, 4); B.stat('hap', 2); return fala(fofoca(G, q), '🦜', '', { nolog: true }); } }),
      ac({ icon: '🗣️', t: 'Ensinar uma frase', s: q.e ? 'Uma frase já está sendo decorada. Ela sai quando quiser' : 'Ele aprende rápido. A hora de usar, ele escolhe', k: 'ensina', dis: !!q.e, fx: async () => { const i = await pergunta({ icon: '🦜', title: 'O que ensinar?', text: `${n(p)} inclinou a cabeça, com cara de quem vai cobrar por aula.` }, ensina.map(e => QL.gx(e[0]))); if (i == null) return null; q.e = { f: i, y: G.year + B.rand(1, 3) }; B.bond(p, 3); return fala(`Você repetiu ${QL.gx(ensina[i][0])} em todos os tons. ${n(p)} ficou calad${oa(p)}, olhando para você. Isso não é bom sinal.`, '🦜', '', { nolog: true }); } }),
      G.loan ? ac({ icon: '🧾', t: 'Adiantar uma parcela do empréstimo', s: `Falta ${B.fmt(G.loan.left)}`, k: 'parc', max: 3, dis: G.money < Math.min(G.loan.left, 4000), fx: () => { const v = Math.min(G.loan.left, Math.max(4000, Math.round(G.loan.yearly / 2))); if (!B.pay(v)) return fala('A conta não alcançou a parcela. Por pouco. Por muito pouco.', '🧾'); G.loan.left -= v; if (G.loan.left <= 0) { G.loan = null; B.stat('hap', 12); B.memory('Quitou a dívida da cozinha pela metade', '🧾'); return { t: `Acabou. A última parcela da cozinha que nunca ficou pronta. ${n(p)} gritou "JÁ PAGUEI!", e desta vez era verdade.`, icon: '🧾', c: 'good big', confetti: true }; } return fala(`Você adiantou ${B.fmt(v)}. O gerente agradeceu com a tristeza de quem perdeu juros.`, '🧾', 'good', { nolog: true }); } }) : null];
  },
  chama: G => { const p = id(G.ql.pp); return mor(p) ? `${n(p)} quer contar uma coisa` : 'A quitinete anda quieta'; },
  st: [
    { t: 'Quitar a dívida do casamento', ok: G => !G.loan && G.money >= 0 && G.me.age > 30, pr: G => (G.loan ? prog(42000 - G.loan.left, 42000, `Falta ${B.fmt(G.loan.left)}`) : null) },
    { t: 'Amar de novo: 5 anos com a mesma pessoa', ok: G => { const p = B.partner(); return !!(p && (p.together || 0) >= 5 && p.bond >= 55 && G.me.age >= 35); }, pr: () => { const p = B.partner(); return p ? prog(p.together || 0, 5, `${n(p)}: ${B.anos(p.together || 0)}`) : [0, 'Ninguém ainda. O papagaio também está solteiro']; } },
    { t: 'Chegar aos 70 com o papagaio falando', ok: G => G.me.age >= 70 && mor(id(G.ql.pp)), pr: G => (mor(id(G.ql.pp)) ? prog(G.me.age - 30, 40, `Faltam ${B.anos(Math.max(0, 70 - G.me.age))}`) : [0, 'O papagaio se foi antes']) }
  ]
});

// ======================================================================
// 2. O PRIMEIRO DIA DO LADO DE FORA
// ======================================================================
const PRIM = [
  ['pao', '🥖', 'Escolher o próprio pão', 'Você apontou para o pão mais torradinho, mudou de ideia e apontou para outro. A moça esperou sem pressa. Você saiu com doze.'],
  ['gela', '🧊', 'Abrir a geladeira às três da manhã', 'Só para olhar. A luzinha acendeu, você ficou ali um minuto inteiro e fechou devagar. Ninguém mandou.'],
  ['anda', '👟', 'Andar sem ter aonde ir', 'Quarenta quarteirões. Na esquina 31, você percebeu que estava andando em linha reta só porque podia.'],
  ['luz', '💡', 'Apagar a luz na hora que quiser', 'Você apagou às 21h14. Depois acendeu e apagou às 23h02, porque a primeira tinha sido por hábito.'],
  ['garfo', '🍴', 'Comer com garfo de metal', 'O garfo fez barulho no prato, e você riu sozinh@. A comida estava salgada. Você repetiu.'],
  ['chave', '🔑', 'Fazer uma cópia da chave de casa', 'O chaveiro perguntou se era uma ou duas. Você disse duas. Não sabe para quem é a segunda, mas gostou de ter.'],
  ['foto', '📷', 'Tirar a foto do documento novo', '"Pode sorrir?", você perguntou. "Pode, mas sai feio", disse a atendente. Saiu feio. Você pediu para ficar assim.'],
  ['ceu', '🌅', 'Ver o horizonte inteiro', 'Você subiu até onde a rua acaba. Dava para ver tudo, sem nada no meio. Voltou para casa só quando esfriou.']
];
QL.vida({
  id: 'saida', gr: 'meio', ic: '🚪', n: 'O lado de fora', idade: 45, bt: 'Sair',
  d: 'Sete anos depois, o portão abre. E agora é terça-feira.',
  rg: 'Você sai da prisão aos 45, com a pena cumprida, uma sacola e uma lista de primeiras vezes para fazer de novo.',
  passado: {
    jobs: ['motorista_app', 'mecanico', 'vendedor_carros', 'motorista_onibus', 'borracheiro'], sem: /^(kd_|cr_)/, parado: a => a >= 38,
    ano: async (a, G, h) => {
      if (a === 20) h.par();
      if (a === 22) { await h.casa(h.par()); h.aluga('Casa de dois quartos', 13000); }
      if (a === 23) G.ql.k = (await h.filho(B.spouse())).id;
      if (a === 36) h.log('Um conhecido ofereceu um dinheiro bom para guardar umas caixas na garagem. Você não perguntou o que tinha dentro. Devia.', 'bad');
      if (a === 38) { G.money = Math.min(G.money, 3000); G.prison = null; B.jail(7, 'contrabando de eletrônicos'); }
      if (a > 38 && a < 45) { if (!G.prison) G.prison = { left: 45 - a, total: 7, crime: 'contrabando de eletrônicos', respect: 40, name: 'Penitenciária Estadual', served: a - 38, gang: null }; G.prison.left = Math.max(1, 45 - a); }
      if (a === 40) h.log(`${n(id(G.ql.k))} mandou um desenho na carta. Você colou na parede, e a cela inteira deu palpite.`);
      if (a === 43) { h.log('Você terminou o curso de marcenaria da penitenciária. A professora ficou com o seu banquinho de exemplo.', 'good'); B.skill('marcenaria', 28); }
    },
    pronto: (G, h) => {
      G.prison = null; G.flags.prisonTimes = 1; G.flags.wanted = false; if (!G.record.length) G.record.push({ crime: 'contrabando de eletrônicos', age: 38, years: 7 });
      let k = id(G.ql.k); if (!mor(k)) { k = B.newNpc({ rel: 'filho', age: 22, last: G.me.last, bond: 42 }); G.ql.k = k.id; B.incFlag('kids'); }
      k.bond = 38; G.ql.pz = 0; G.ql.v = [];
      const p = B.partner(); if (p) { p.rel = p.rel === 'conjuge' ? 'excon' : 'ex'; p.bond = 34; if (p.rel === 'excon') B.incFlag('divorces'); B.log(`${n(p)} assinou o divórcio no quarto ano, por carta, com letra bonita. Continuou mandando foto ${de(k)} em todo Natal.`); }
      G.job = null; G.rent = { name: 'Quarto dos fundos na casa de uma tia', cost: 3600, city: G.city }; G.home = null; G.money = B.rand(900, 1600); G.assets = G.assets.filter(a => a.kind === 'item');
      G.me.hap = 55; G.me.hea = Math.max(G.me.hea, 62);
      B.log('O portão fechou, e desta vez você estava do lado certo dele. Uma sacola, um cinto, um relógio parado e uma manhã inteira.', 'big');
    }
  },
  abre: G => {
    const k = id(G.ql.k);
    QL.capitulo(QL.def('saida'), `Do outro lado da rua, encostad${oa(k)} num carro emprestado, está ${n(k)}. Da última vez que você ${B.gp(k, 'o', 'a')} viu do lado de fora, ${ele(k)} cabia no banco da frente com os pés balançando. Tem ${B.anos(k.age)} agora.`, [
      { t: 'Dar um abraço comprido', fx: () => { B.bond(k, 14); B.stat('hap', 10); return `${B.gpar(k, 'Nenhum dos dois', 'Nenhuma das duas')} soube quando era a hora de soltar. Um ônibus buzinou, e vocês fingiram que o problema era o ônibus.`; } },
      { t: '"Você sabe dirigir?"', fx: () => { B.bond(k, 10); B.stat('hap', 7); return `"Aprendi com o tio." Ficou um silêncio. Aí ${ele(k)} deixou o carro morrer três vezes na saída, e a primeira risada foi sua.`; } },
      { t: 'Pedir para ir a pé um pedaço', fx: () => { B.bond(k, 8); B.stat('hap', 8); G.ql.v.push('anda'); return `${n(k)} foi dirigindo bem devagar, do seu lado, com a janela aberta. Vocês fizeram onze quarteirões assim. Uma primeira vez da lista já foi.`; } }
    ]);
  },
  ano: G => { if (G.me.age === 47) vaga(G, ['marceneiro', 'pedreiro', 'auxiliar_cozinha'], j => `A oficina do bairro procurava gente que soubesse usar as mãos. Perguntaram onde você aprendeu. Você disse. O dono pensou um pouco e perguntou se dava para começar na segunda. ${j}.`); },
  itens: G => {
    const q = G.ql, k = id(q.k), L = PRIM.filter(x => !(q.v || []).includes(x[0]));
    return [{ h: 'Primeiras vezes, de novo', r: `${(q.v || []).length}/${PRIM.length}` }].concat(L.length ? L.map(x => ac({ icon: x[1], t: x[2], k: 'prim', max: 2, cheio: 'Duas por ano. Sem pressa: agora tem tempo', fx: () => {
      q.v = (q.v || []).concat(x[0]); B.stat('hap', 5);
      if (q.v.length === PRIM.length) { B.stat('hap', 12); B.memory('Terminou a lista de primeiras vezes', '🚪'); return { t: QL.gx(x[3]) + ' Era a última da lista. Você dobrou o papel e guardou na carteira, atrás do documento novo.', icon: x[1], c: 'good big', confetti: true }; }
      return fala(QL.gx(x[3]), x[1], 'good');
    } })) : [{ note: 'A lista acabou. O resto já é vida comum, que era o plano.' }]).concat(mor(k) ? [{ h: 'Sete anos de conversa atrasada' }, ac({ icon: '🍳', t: `Almoço de domingo com ${n(k)}`, s: `Afinidade ${Math.round(k.bond)}%`, k: 'dom', max: 2, fx: () => { B.bond(k, B.rand(5, 9)); B.stat('hap', 4); q.d = (q.d || 0) + 1; return fala(fp('saidom', [
      `${n(k)} perguntou como era lá. Você contou a história do bolo de caneca. A outra parte ficou para outro domingo.`, `Vocês ${B.gpar(k, 'dois', 'duas')} queimaram o arroz. ${n(k)} raspou a panela e disse que gosta assim. Mentira bem contada.`,
      `${n(k)} trouxe um álbum com os aniversários que você perdeu. Na foto dos 18, tinha um prato servido para ninguém. Era o seu.`, `Falaram de futebol, de trabalho e do preço do tomate. Foi o assunto mais normal do mundo, e durou quatro horas.`,
      `${n(k)} pediu ajuda com uma prateleira. Você passou a tarde mostrando o que aprendeu na oficina. Ninguém falou onde era a oficina.`, `Na despedida, ${n(k)} disse "até domingo". Você respondeu "até", como se fosse pouca coisa.`,
      `${n(k)} errou o sal, e você repetiu duas vezes. ${B.gpar(k, 'Os dois', 'As duas')} sabiam.`, `Faltou luz. Vocês comeram no escuro, e foi quando falaram mais.`, `${n(k)} mostrou a caixa das suas cartas, em ordem de data. Tinha uma pasta só para as que vieram com desenho.`,
      `Vocês jogaram dominó até escurecer. ${n(k)} rouba. Você deixou, por saudade.`, `O vizinho tocou a campainha para pedir açúcar e ficou para a sobremesa. ${n(k)} apresentou você pelo nome, só pelo nome.`, `Vocês lavaram a louça lado a lado. ${n(k)} secava devagar, para durar.`]), '🍳', 'good', { nolog: true }); } })] : []);
  },
  chama: G => `${(G.ql.v || []).length} de ${PRIM.length} primeiras vezes`,
  st: [
    { t: 'Ter um trabalho honesto por 5 anos', ok: G => !!(G.job && (G.job.yrs || 0) >= 5), pr: G => (G.job ? prog(G.job.yrs || 0, 5, `${B.anos(G.job.yrs || 0)} de casa`) : [0, 'Procurando']) },
    { t: G => `Recuperar os anos com ${G && id(G.ql.k) ? n(id(G.ql.k)) : 'quem esperou'} (afinidade 90)`, d: 'Recuperar o tempo perdido com quem esperou no portão', ok: G => { const k = id(G.ql.k); return mor(k) && k.bond >= 90; }, pr: G => { const k = id(G.ql.k); return mor(k) ? prog(k.bond, 90, `Afinidade ${Math.round(k.bond)}%`) : null; } },
    { t: 'Chegar aos 65 sem nunca mais ouvir aquele portão', ok: G => G.me.age >= 65 && (G.flags.prisonTimes || 0) <= 1 && !G.prison, pr: G => ((G.flags.prisonTimes || 0) > 1 ? [0, 'Voltou. Esta estrela ficou lá'] : prog(G.me.age - 45, 20, `Faltam ${B.anos(Math.max(0, 65 - G.me.age))}`)) }
  ]
});

// ======================================================================
// 3. VÉSPERA DA APOSENTADORIA
// ======================================================================
const PROM = [
  { k: 'viola', ic: '🎸', t: 'aprender violão', fx: G => { B.skill('violao', 14); return 'Três acordes, dois vizinhos e uma música inteira. Os dedos reclamaram, os vizinhos pediram outra.'; } },
  { k: 'dorme', ic: '😴', t: 'dormir até as dez', fx: () => { B.stat('hea', 3); return 'Você acordou às seis, como sempre. Olhou para o relógio, riu dele e virou para o outro lado. Dez e dezessete.'; } },
  { k: 'quebra', ic: '🧩', t: 'montar o quebra-cabeça de 5.000 peças', fx: () => { B.stat('int', 2); return 'Quatro meses na mesa da sala. Faltou uma peça, bem no meio do lago. Você deixou o buraco: era onde o barco ia parar.'; } },
  { k: 'horta', ic: '🌱', t: 'ter uma horta', fx: () => { B.stat('hea', 2); return 'A primeira colheita deu um tomate. Um. Foi fotografado, dividido em quatro e servido com cerimônia.'; } },
  { k: 'mar', ic: '🌊', t: 'passar um mês inteiro na praia', custo: 6000, fx: () => { B.incFlag('trips'); return 'No oitavo dia, você esqueceu que dia era. No vigésimo, o moço do coco já chamava você pelo nome.'; } },
  { k: 'fotos', ic: '📷', t: 'organizar as fotos da família', fx: () => { B.kids().concat(B.npcs('conjuge')).forEach(p => B.bond(p, 4)); return 'Trinta envelopes, cinco caixas e um mistério: quem é o homem de bigode que aparece em três Natais?'; } },
  { k: 'livro', ic: '📕', t: 'ler aquele livro que todo mundo leu', fx: () => { B.stat('int', 3); return 'Novecentas páginas. No fim, você descobriu que todo mundo também não tinha passado da cem.'; } },
  { k: 'nada', ic: '🏊', t: 'aprender a nadar', fx: () => { B.skill('natacao', 16); B.stat('hea', 3); return 'Turma das sete, touca verde. No fim do semestre, você atravessou a piscina e a turma inteira aplaudiu com a mão molhada.'; } },
  { k: 'danca', ic: '💃', t: 'entrar na aula de dança de salão', fx: () => { B.skill('danca', 14); B.stat('hap', 3); return 'Dois pra lá, dois pra cá, um no pé da professora. No fim do ano, vocês já erravam no ritmo.'; } }
];
QL.vida({
  id: 'vespera', gr: 'meio', ic: '🎂', n: 'Véspera do resto', idade: { f: 61, m: 64 }, bt: 'Último ano',
  d: 'Falta um ano para a aposentadoria e trinta anos de "depois eu faço".',
  rg: 'É o seu último ano de trabalho. A gaveta está cheia de promessas começadas em "quando eu me aposentar". Agora elas vencem.',
  passado: {
    jobs: ['carteiro', 'auxiliar_administrativo', 'recepcionista', 'motorista_onibus', 'agente_saude'], curso: ['letras', 'pedagogia', 'historia', 'contabilidade'], sem: /^(kd_|ol_|sn_)/, estavel: true,
    ano: async (a, G, h) => {
      const q = G.ql; if (!q.pr) { q.pr = B.shuffle(PROM).slice(0, 6).map((x, i) => ({ k: x.k, a: 27 + i * 6 + B.rand(0, 3), f: 0 })); }
      if (a === 25) h.par();
      if (a === 27) await h.casa(h.par());
      if (a === 29) await h.filho(B.spouse());
      if (a === 32) { await h.filho(B.spouse()); h.imovel({ name: 'Casa de dois quartos com quintal', value: 260000 }); }
      const p = q.pr.find(x => x.a === a); if (p) h.log(`Você prometeu: "quando eu me aposentar, vou ${PROM.find(x => x.k === p.k).t}".`, 'big');
      if (a > 40 && a % 6 === 0) { const L = B.friends(); if (L.length < 2) h.amigo(2); }
      if (a >= 50) G.flags.inssYears = Math.min(G.flags.inssYears || 0, 33);
    },
    pronto: (G, h) => {
      G.flags.retired = false; G.pension = 0;
      if (!G.job) h.emprego(['auxiliar_administrativo', 'recepcionista', 'zelador']);
      G.flags.inssYears = Math.max(G.flags.inssYears || 0, 34); G.money = B.clamp(G.money, B.rand(18000, 42000), 160000); G.me.hea = Math.max(G.me.hea, 66); G.me.hap = 62;
      B.log('O calendário da mesa tem um círculo vermelho em volta de um dia. Você desenhou em janeiro. Do ano passado.', 'big');
    }
  },
  abre: G => {
    const er = G.me.g === 'f' ? 'Parabéns, Sônia' : 'Parabéns, Sérgio';
    QL.capitulo(QL.def('vespera'), `Os colegas fizeram a festa com um ano de antecedência, por engano. No glacê do bolo está escrito "${er}". Você não se chama assim. Todo mundo está olhando.`, [
      { t: 'Comer o pedaço com o nome errado', fx: () => { B.stat('hap', 5); return 'Você comeu a prova do crime em duas garfadas. Ninguém nunca vai saber, exceto as quatorze pessoas que tiraram foto.'; } },
      { t: 'Corrigir com o dedo no glacê', fx: () => { B.stat('hap', 6); if (G.job) G.job.perf = B.clamp((G.job.perf || 50) + 4); return 'Ficou ilegível e bem mais bonito. A moça do RH chorou, não se sabe se pelo bolo.'; } },
      { t: 'Atender por esse nome o dia todo', fx: () => { B.stat('hap', 9); G.ql.so = 1; return `Você assinou três documentos como ${G.me.g === 'f' ? 'Sônia' : 'Sérgio'}. Foi o melhor expediente em anos.`; } }
    ]);
  },
  itens: G => {
    const q = G.ql, ap = !!G.flags.retired, pode = !ap && B.sys.career.retireRule(G).ok;
    return [{ h: 'Quando eu me aposentar...', r: `${(q.pr || []).filter(x => x.f).length}/6` }].concat((q.pr || []).map(x => { const d = PROM.find(y => y.k === x.k); if (x.f) return { icon: d.ic, t: B.cap(d.t), s: `Cumprida aos ${B.anos(x.f)}. Demorou ${x.f - x.a}`, r: '✓' };
      return ac({ icon: d.ic, t: B.cap(d.t), s: ap ? `Prometida aos ${x.a}${d.custo ? ' · ' + R(d.custo) : ''}` : `Prometida aos ${x.a}. Ainda não: primeiro o crachá`, dis: !ap, k: 'prom', max: 2, cheio: 'Duas promessas por ano. Aposentado também cansa', fx: () => { if (d.custo && !B.pay(B.price(d.custo))) return fala('A praia custa mais do que a carteira aguenta este ano. Ela espera. A praia é ótima nisso.', d.ic); x.f = G.me.age; B.stat('hap', 8); B.memory('Cumpriu a promessa de ' + d.t, d.ic); return { t: d.fx(G), icon: d.ic, c: 'good', keep: true }; } }); }))
      .concat(pode && !ap ? [ac({ icon: '🏖️', t: 'Entregar o crachá', s: 'Dá para se aposentar agora', hot: true, fx: () => B.sys.career.retire() })] : []);
  },
  chama: G => (G.flags.retired ? 'As promessas venceram' : 'Falta pouco para o último crachá'),
  st: [
    { t: 'Entregar o crachá e se aposentar', ok: G => !!G.flags.retired, pr: G => [G.flags.retired ? 1 : 0.8, 'Contando os dias'] },
    { t: 'Cumprir as 6 promessas da gaveta', ok: G => (G.ql.pr || []).length > 0 && G.ql.pr.every(x => x.f), pr: G => { const c = (G.ql.pr || []).filter(x => x.f).length; return prog(c, 6, `${c} de 6`); } },
    { t: 'Fazer 85 anos com a felicidade acima de 70', ok: G => G.me.age >= 85 && G.me.hap >= 70, pr: G => prog(G.me.age - 60, 25, `Felicidade ${Math.round(G.me.hap)}%, faltam ${B.anos(Math.max(0, 85 - G.me.age))}`) }
  ]
});

// ======================================================================
// 4. METADE DA SORTE
// ======================================================================
const TORN = [
  { ic: '🍣', v: 96000, t: p => `O food truck de sushi ${de(p)}`, s: 'Fica a 900 km do mar', bom: p => `O sushi ${de(p)} virou sushi de queijo com goiabada, e a cidade fez fila. ${B.cap(ele(p))} devolveu uma parte e um cupom.`, ruim: p => `${n(p)} vendeu o truck para um moço que faz pastel. Está dando certo, para o moço.` },
  { ic: '🤿', v: 120000, t: p => `A escola de mergulho ${de(p)}`, s: 'Na serra. A piscina tem 1,40 m', bom: p => `${n(p)} descobriu um açude, cobrou entrada e lotou o verão. Mandou um depósito com o comentário "glub".`, ruim: p => `A escola de mergulho ${de(p)} afundou. Foi ${ele(p)} quem fez a piada primeiro.` },
  { ic: '🐎', v: 66000, t: p => `O cavalo ${de(p)}`, s: 'Chama-se Investimento. Nunca correu', bom: p => `Investimento ganhou uma corrida, por desistência dos outros nove. ${n(p)} dividiu o prêmio com você.`, ruim: p => `${n(p)} aposentou Investimento num pasto bonito. Ele engordou e parece ótimo.` },
  { ic: '📊', v: 84000, t: p => `A consultoria ${de(p)}`, s: 'Ninguém sabe consultoria de quê', bom: p => `A consultoria ${de(p)} arrumou um cliente de verdade, que também não sabe do que é. Já pagou.`, ruim: p => `${n(p)} fechou a consultoria e foi trabalhar. Disse que recomenda.` },
  { ic: '🎓', v: 72000, t: p => `O sétimo recomeço ${de(p)}`, s: 'Agora é gastronomia molecular', bom: p => `${n(p)} se formou, abriu uma portinha e mandou a primeira espuma de feijoada com um cheque embaixo.`, ruim: p => `${n(p)} largou o curso no terceiro mês. Gostou só do maçarico.` }
];
QL.vida({
  id: 'loteria', gr: 'meio', ic: '🎰', n: 'Metade da sorte', idade: 35, bt: 'Abrir o extrato',
  d: 'Você ganhou na loteria há dois anos. Metade já foi embora, com nome e sobrenome.',
  rg: 'Ainda sobra um bom dinheiro e cinco torneiras abertas: cinco parentes com cinco ideias. Você pode fechar uma por ano.',
  passado: {
    jobs: ['vendedor_loja', 'auxiliar_administrativo', 'motorista_app', 'cozinheiro', 'recepcionista'],
    ano: async (a, G, h) => {
      if (a === 24) h.par(); if (a === 27) await h.casa(h.par()); if (a === 25) h.aluga();
      if (a === 33) { B.memory('Ganhou na Bobo-Sena', '🎰'); G.money += 8600000; h.log(`Você conferiu o bilhete da Bobo-Sena onze vezes. Os números não mudaram: ${B.fmt(8600000)}. O telefone começou a tocar antes de você contar para alguém.`, 'good big'); if (G.job) { B.sys.career.quit(true); h.log('Você pediu demissão com um bolo. O bolo tinha o seu rosto. Foi um exagero.'); } h.imovel({ name: 'Casa grande com piscina e eco', value: 1400000, mem: 'Comprou uma casa com eco', log: 'Você comprou uma casa com cinco banheiros. Nas primeiras semanas, usou todos, para garantir.' }); }
      if (a === 34) h.log('Apareceram primos de três estados. Dois eram primos mesmo.');
    },
    parado: a => a >= 33,
    pronto: (G, h) => {
      if (G.job) B.sys.career.quit(true);
      const us = [], q = G.ql; q.t = [];
      const L = B.shuffle(parente(['irmao', 'tio', 'primo'])).concat(B.shuffle(parente(['amigo', 'melhoramigo', 'cunhado', 'sogro'])));
      TORN.forEach((x, i) => { const p = L[i] || B.newNpc({ rel: B.pick(['primo', 'tio']), age: B.rand(26, 58), last: G.me.last, bond: B.rand(55, 80) }); if (!B.npcs(['irmao', 'tio', 'primo', 'amigo', 'melhoramigo', 'cunhado', 'sogro']).includes(p)) p.rel = 'primo'; us.push(p.id); q.t.push({ i, p: p.id }); });
      G.money = B.rand(3300, 3900) * 1000; G.lifestyle = 'normal'; G.me.hap = 60;
      B.log(`Você abriu o extrato em pé e terminou sentad${o()}. Entrou um caminhão de dinheiro e estão saindo cinco caminhonetes por ano.`, 'big');
    }
  },
  abre: G => {
    const q = G.ql, tot = q.t.reduce((s, x) => s + TORN[x.i].v, 0);
    QL.capitulo(QL.def('loteria'), `Dos ${B.fmt(8600000)}, sobraram ${B.fmt(G.money)}. A cada ano saem ${B.fmt(tot)} para cinco projetos da família: ${TORN[0].t(id(q.t[0].p)).toLowerCase().replace(n(id(q.t[0].p)).toLowerCase(), n(id(q.t[0].p)))}, por exemplo. O gerente do banco mandou um cartão de Natal em abril.`, [
      { t: 'Fazer uma planilha', fx: () => { B.stat('int', 3); return 'A planilha tem uma aba só para o cavalo. É a mais comprida.'; } },
      { t: 'Reunir os cinco num churrasco', fx: () => { q.t.forEach(x => B.bond(id(x.p), 6)); B.money(-B.price(4000)); return 'Vieram os cinco. Cada um elogiou a ideia do outro e pediu mais prazo para a própria. A carne estava ótima e foi você quem pagou.'; } },
      { t: 'Desligar o telefone por uma semana', fx: () => { B.stat('hap', 7); return 'No terceiro dia, eles começaram a mandar carta. Uma delas tinha gráfico.'; } }
    ]);
  },
  ano: G => {
    const q = G.ql, L = (q.t || []).filter(x => !x.f); if (!L.length) return;
    let tot = 0; for (const x of L) { if (!mor(id(x.p))) { x.f = G.me.age; continue; } tot += B.price(TORN[x.i].v); }
    if (!tot) return;
    if (G.money < tot) { L.forEach(x => { if (!x.f) { x.f = G.me.age; B.bond(id(x.p), -10); } }); B.log('As cinco torneiras secaram sozinhas: acabou a caixa-d\'água. O telefone, que não parava, parou.', 'bad big'); q.seca = 1; return; }
    B.money(-tot);
    const x = B.pick(L), p = id(x.p);
    if (B.chance(0.6)) B.log(fp('torn' + x.i, [
      [`${n(p)} mudou o cardápio do food truck para sushi de carne de sol. Pediu só mais um pouquinho.`, `O arroz do sushi ${de(p)} foi comprado em caminhão. Fechado. O caminhão também.`],
      [`${n(p)} formou a primeira turma de mergulho: dois alunos e um cachorro.`, `${n(p)} comprou um peixe para a piscina, "para dar realismo". Precisa de um aquecedor.`],
      [`O cavalo Investimento chegou em último outra vez. ${n(p)} diz que ele está "lendo a pista".`, `${n(p)} contratou um psicólogo para Investimento. O cavalo não quis falar.`],
      [`${n(p)} mandou o relatório anual da consultoria. São nove páginas de foto do escritório.`, `A consultoria ${de(p)} mudou de nome. O serviço, continua sem.`],
      [`${n(p)} trouxe um tupperware com fumaça. "É a feijoada." Não alimentou, mas impressionou.`, `${n(p)} precisa de um maçarico maior. É o terceiro.`]][x.i]));
  },
  itens: G => {
    const q = G.ql, L = q.t || [], ab = L.filter(x => !x.f);
    return [{ h: 'Torneiras abertas', r: ab.length ? B.fmt(B.price(ab.reduce((s, x) => s + TORN[x.i].v, 0))) + '/ano' : 'nenhuma' }].concat(L.map(x => { const d = TORN[x.i], p = id(x.p); if (!p) return null; if (x.f) return { icon: d.ic, t: d.t(p), s: `Fechada aos ${B.anos(x.f)}`, r: '✓' };
      return ac({ icon: d.ic, t: d.t(p), s: `${R(d.v)}/ano · ${d.s}`, k: 'torn', cheio: 'Uma conversa dessas por ano já é bastante', fx: async () => {
        const i = await pergunta({ av: p, title: `A conversa com ${n(p)}`, text: `${n(p)} viu você chegar com um caderno e já ofereceu café. Como fechar esta torneira?` }, ['Com jeito: paga mais um ano e acabou', 'Com a planilha aberta na mesa', 'Entregar o negócio e torcer']);
        if (i == null) { delete G.yr.acts.ql_torn; return null; }
        x.f = G.me.age;
        if (i === 0) { B.money(-B.price(d.v)); B.bond(p, 4); return fala(`${d.ruim(p)} Vocês continuam se falando. Isso também tinha um preço, e você pagou.`, d.ic, 'good'); }
        if (i === 1) { B.bond(p, -16); return fala(`${n(p)} olhou a planilha, olhou para você e disse que família não tem célula. Ficou sem aparecer uns meses. ${d.ruim(p)}`, d.ic); }
        if (B.chance(0.4)) { const v = B.price(B.rand(60, 240) * 1000); B.money(v); B.bond(p, 12); return { t: `${d.bom(p)} Entraram ${B.fmt(v)}.`, icon: d.ic, c: 'good big' }; }
        B.bond(p, -4); return fala(d.ruim(p), d.ic);
      } }); }));
  },
  chama: G => { const c = (G.ql.t || []).filter(x => !x.f).length; return c ? `${c} torneira${c > 1 ? 's' : ''} aberta${c > 1 ? 's' : ''}` : 'Todas as torneiras fechadas'; },
  st: [
    { t: 'Fechar as cinco torneiras', ok: G => (G.ql.t || []).length > 0 && G.ql.t.every(x => x.f) && !G.ql.seca, pr: G => { const c = (G.ql.t || []).filter(x => x.f).length; return G.ql.seca ? [0, 'Elas secaram sozinhas'] : prog(c, 5, `${c} de 5`); } },
    { t: 'Chegar aos 60 com 1 milhão em valores de hoje', ok: G => G.me.age >= 60 && real(B.netWorth(G)) >= 1e6, pr: G => prog(Math.min(real(B.netWorth(G)) / 1e6, G.me.age / 60), 1, `Patrimônio: ${B.fmtReal ? B.fmtReal(B.netWorth(G)) : B.fmt(B.netWorth(G))}`) },
    { t: 'Ter os cinco parentes no churrasco de novo: afinidade 60 com quem ainda está vivo', d: 'Fechar tudo e ainda ser convidado para o churrasco da família', ok: G => (G.ql.t || []).length > 0 && G.ql.t.every(x => x.f) && G.ql.t.filter(x => mor(id(x.p))).length > 0 && G.ql.t.every(x => !mor(id(x.p)) || id(x.p).bond >= 60), pr: G => { const L = (G.ql.t || []).map(x => id(x.p)).filter(mor), c = L.filter(p => p.bond >= 60).length; return prog(c, L.length || 1, `${c} de ${L.length} ainda atendem com alegria`); } }
  ]
});

// ======================================================================
// 5. EX-ASTRO MIRIM
// ======================================================================
const BORD = ['"Elementar, minha merenda!"', '"Achei! Estava na mochila!"', '"Quem comeu o meu lanche?"', '"Isso está me cheirando a recreio!"'];
QL.vida({
  id: 'mirim', gr: 'meio', ic: '🔎', n: 'Lupa, o detetive mirim', idade: 24, bt: 'Descer do salto',
  d: 'Aos 8, o país inteiro repetia a sua frase. Aos 24, repete para você.',
  rg: 'Você foi Lupa, o detetive do recreio, por seis temporadas. O dinheiro virou um sítio, dois carros e um processo. O bordão ficou.',
  passado: {
    jobs: ['recepcionista', 'atendente_farmacia', 'vendedor_loja', 'garcom', 'barista'],
    nasce: G => { const p = B.npcs('pai')[0]; if (p && p.away) { p.away = false; p.bond = Math.max(p.bond, 62); for (const b of G.log) b.items = b.items.filter(i => !/comprar cigarro/.test(i.t)); } },
    ano: async (a, G, h) => {
      const q = G.ql;
      if (a === 7) { q.bo = B.rand(0, BORD.length - 1); G.fame = 38; G.career.act = { lvl: 2, roles: 1, awards: 0, last: G.year, lastLvl: 2 }; B.skill('atuacao', 34); h.log(`Você passou no teste para a série "Os Detetives do Recreio" e virou Lupa. Na estreia, soltou a frase que ia perseguir você: ${BORD[q.bo]}`, 'good big'); B.memory('Virou Lupa, em "Os Detetives do Recreio"', '🔎');
        q.el = [0, 1].map(i => { const p = B.newNpc({ rel: 'amigo', age: 7 + i, bond: 76 }); return p.id; }); h.log(`No elenco, ${n(id(q.el[0]))} fazia Pasta, a parceira de investigação, e ${n(id(q.el[1]))} fazia o cachorro. Era um cachorro muito bom.`.replace('a parceira', B.gp(id(q.el[0]), 'o parceiro', 'a parceira')), 'good'); }
      if (a > 7 && a < 13) { G.fame = 40 + a; G.career.act.roles++; G.career.act.last = G.year; }
      if (a === 10) h.log('Fizeram um boneco de Lupa. Ele falava o bordão quando apertavam a barriga. O boneco vendeu mais que a série.', 'good');
      if (a === 13) { G.career.act.lvl = 1; G.fame = 34; h.log('Sua voz mudou no meio de uma cena. O roteiro culpou uma gripe por três episódios. No quarto, acabou a série.', 'bad big'); B.memory('A série acabou junto com a voz fina', '📺'); }
      if (a > 13) G.fame = Math.max(18, (G.fame || 0) - 2);
      if (a === 18) h.log('Você perguntou em casa pelo dinheiro da série. Mostraram o sítio, os dois carros e a carta do advogado.', 'bad');
      if (a === 21) h.log(`No meio de uma entrevista de emprego, alguém gritou ${BORD[q.bo]} Era o entrevistador.`);
    },
    pronto: (G, h) => {
      const q = G.ql; if (!G.job) h.emprego(['recepcionista', 'vendedor_loja', 'garcom']); q.el = (q.el || []).filter(i => mor(id(i))); while (q.el.length < 2) q.el.push(B.newNpc({ rel: 'amigo', age: 24, bond: 60 }).id);
      G.money = B.rand(2500, 6500); G.fame = 20; q.sem = 0; q.nb = 0; G.me.hap = 52;
      B.log(`No mercado, uma senhora segurou o seu braço e pediu: "fala, vai, só uma vez". Você estava com um pacote de arroz na mão.`, 'big');
    }
  },
  abre: G => {
    const b = BORD[G.ql.bo];
    QL.capitulo(QL.def('mirim'), `A fila do caixa inteira virou. A senhora já está filmando. Tem uma criança no carrinho que nunca viu a série e está esperando também. A frase era ${b}`, [
      { t: 'Falar, com a voz antiga', fx: () => { G.ql.nb++; G.ql.sem = 0; B.fame(3); B.stat('hap', 2); return `Você afinou a voz e mandou ${b} A fila aplaudiu. O arroz saiu de graça. Você não sabe dizer se ganhou ou perdeu.`; } },
      { t: 'Falar, mas com a voz de agora', fx: () => { G.ql.nb++; G.ql.sem = 0; B.stat('hap', 4); return 'Saiu grave, meio triste e estranhamente bom. A senhora parou de filmar e disse "nossa".'; } },
      { t: '"Hoje eu só vim comprar arroz"', fx: () => { B.stat('hap', 5); B.karma(1); return 'Fez-se um silêncio. Aí a moça do caixa disse "tipo 1 ou parboilizado?", e você quase deu um abraço nela.'; } }
    ]);
  },
  ano: G => {
    const q = G.ql, b = BORD[q.bo]; if (!q.usou) q.sem = (q.sem || 0) + 1; else q.sem = 0; q.usou = 0;
    if (B.chance(0.5)) B.log(fp('bord', [`Um taxista fez o caminho mais comprido só para terminar de contar o episódio do lanche. Você estava nele. No episódio e no táxi.`, `No dentista, de boca aberta, você ouviu ${b} Não dava para responder.`, `Um bebê foi batizado de Lupa. Os pais mandaram foto. Parece com você, o que é estranho.`, `Num velório, um primo do falecido cochichou ${b} Você fez que não ouviu. O falecido também.`,
      `Acharam o boneco de Lupa numa feira de antiguidades. A pilha ainda funciona, o que diz muito sobre pilhas.`, `Passaram a reprise às cinco da manhã. Você viu um episódio inteiro, torcendo para o Lupa.`, `Um menino disse que você é igual ao moço que imita o Lupa. Você agradeceu.`]));
  },
  itens: G => {
    const q = G.ql, b = BORD[q.bo], E = (q.el || []).map(id).filter(mor);
    return [{ h: 'O bordão', r: `${B.anos(q.sem || 0)} sem falar` },
      ac({ icon: '🎤', t: 'Falar o bordão em troca de cachê', s: 'Festa de firma, inauguração de ótica, chá revelação', k: 'bord', max: 2, fx: () => { q.nb++; q.sem = 0; q.usou = 1; const v = B.price(B.rand(12, 38) * 100); (B.sys.special && B.sys.special.starEarn ? B.sys.special.starEarn : B.earn)(v); B.fame(1); B.stat('hap', q.nb % 3 ? 0 : -2); return fala(fp('cache', [`Inauguração de ótica. ${b} O dono riu tanto que esqueceu de cortar a fita. ${B.fmt(v)}.`, `Festa de firma. Pediram ${b} onze vezes. O décimo primeiro foi do coração. ${B.fmt(v)}.`, `Você gravou um recado de aniversário para um senhor de 60 anos chamado Lupércio. ${B.fmt(v)}.`, `Chá revelação: você teve que gritar ${b} e abrir uma mochila. Era menina. ${B.fmt(v)}.`, `Bodas de ouro. O casal pediu ${b} no lugar do "sim". ${B.fmt(v)}.`, `Formatura de medicina. Quarenta doutores gritaram ${b} de volta, sem desafinar. ${B.fmt(v)}.`, `Abertura de rodeio. O touro parou para ouvir. ${B.fmt(v)}.`, `Convenção de vendas às oito da manhã. Você disse ${b}, e pediram com mais energia. ${B.fmt(v)}.`, `Festa de 9 anos. A criança nunca tinha ouvido falar de você. A mãe chorou por ela. ${B.fmt(v)}.`, `Comercial de rádio de uma loja de colchões. Gravaram com você deitado, "para dar verdade". ${B.fmt(v)}.`.replace('deitado', B.G.me.g === 'f' ? 'deitada' : 'deitado')]), '🎤', '', { nolog: true }); } }),
      ac({ icon: '🙂', t: 'Contar como era de verdade', s: 'Uma conversa sem bordão', k: 'verd', fx: () => { B.stat('hap', 4); B.karma(1); return fala(fp('verd', ['Você contou que o recreio era cenário e que o lanche era de isopor. A pessoa ficou pensando nisso o dia todo.', 'Você contou que tinha aula entre uma cena e outra, numa perua. A perua, sim, dava uma série.', 'Você contou da vez em que esqueceu a fala e o cachorro salvou a cena. Riram os dois. Era sobre você, e não sobre o Lupa.', 'Você contou que decorava a tabuada no camarim. Até hoje, sete vezes oito tem cheiro de laquê.', 'Você contou que o vilão da série dividia o lanche com você. Era o adulto mais legal de lá.', 'Você contou que chorou quando a série acabou e que ninguém percebeu, porque você já chorava bem.', 'Perguntaram do que você brincava. Você pensou um pouco. "De ir embora mais cedo." Riram, e depois não.', 'Você contou o que comprou com o primeiro cachê: uma mochila igual à da turma.']), '🙂', 'good', { nolog: true }); } }),
      q.re ? { icon: '📺', t: 'O reencontro', s: `Aconteceu aos ${B.anos(q.re)}`, r: '✓' } : ac({ icon: '📺', t: 'Reunir o elenco', s: G.me.age < 30 ? 'Ainda é cedo. A partir dos 30' : E.length < 2 ? 'O elenco já não está completo' : `${n(E[0])} e ${n(E[1])} · ${R(3000)} de churrasco`, dis: G.me.age < 30 || E.length < 2, fx: async () => {
        if (!B.pay(B.price(3000))) return fala('O churrasco do reencontro custa mais do que tem na conta. Lupa investigou: foi o aluguel.', '📺');
        q.re = G.me.age; E.forEach(p => B.bond(p, 22)); B.fame(8); B.stat('hap', 14); B.memory('Reuniu o elenco de "Os Detetives do Recreio"', '📺');
        return { t: `${n(E[0])} veio de terno. ${n(E[1])}, que fazia o cachorro, latiu ao chegar e ninguém estranhou. Vocês assistiram ao último episódio juntos e, no fim, ficou decidido: a culpa foi da gripe.`, icon: '📺', c: 'good big', confetti: true };
      } })];
  },
  chama: G => `${B.anos(G.ql.sem || 0)} sem falar o bordão`,
  st: [
    { t: 'Passar 5 anos seguidos sem falar o bordão', ok: G => (G.ql.sem || 0) >= 5, pr: G => prog(G.ql.sem || 0, 5, `${B.anos(G.ql.sem || 0)}`) },
    { t: 'Reunir o elenco da série', ok: G => !!G.ql.re, pr: G => [Math.min(0.9, G.me.age / 32), 'A partir dos 30'] },
    { t: 'Chegar aos 50 conhecid@ por outra coisa: topo da carreira, fama 60 ou 1 milhão', d: 'Chegar aos 50 com fama por outra coisa: topo da carreira, fama 60 ou 1 milhão', ok: G => G.me.age >= 50 && (!!G.flags.topCareer || G.fame >= 60 || real(B.netWorth(G)) >= 1e6), pr: G => prog(G.me.age - 24, 26, G.flags.topCareer || G.fame >= 60 || real(B.netWorth(G)) >= 1e6 ? 'O feito já existe, falta a idade' : 'O feito ainda não veio') }
  ]
});

// ======================================================================
// 6. UM SÍTIO QUE NINGUÉM PEDIU
// ======================================================================
const CAD = [
  ['A porteira só abre se der bom-dia.', 'dar bom-dia para a porteira', () => { B.stat('hap', 4); return 'Abriu. Você testou sem o bom-dia: emperrou. Testou de novo com educação: abriu. Você não vai contar isso para ninguém da cidade.'; }],
  ['A cerca de baixo é mentira.', 'ir ver a cerca de baixo', () => { B.stat('int', 2); return 'É um risco de tinta numa tábua. O vizinho pintou a outra metade em 1987. Os dois acharam que cercar dava muito trabalho.'; }],
  ['Não discuta com a galinha pedrês.', 'discutir mesmo assim', () => { B.stat('hea', -2); B.stat('hap', 5); return 'Você perdeu a discussão, o chapéu e o canteiro de alface. Ela dorme agora na cadeira da varanda.'; }],
  ['Tem água boa onde o cachorro deita.', 'cavar onde o cachorro deitou', () => { B.stat('hap', 6); return 'Um metro e meio. A água veio limpa, fria e com cara de quem estava esperando. O cachorro mudou de lugar, ofendido.'; }],
  ['Pague o Juvenal em rapadura.', 'levar rapadura para o Juvenal', () => { B.money(-B.price(80)); B.karma(2); return 'O Juvenal consertou o telhado, a bomba e um rádio que você nem sabia que tinha. Aceitou duas rapaduras e devolveu uma, "que é troco".'; }],
  ['Em agosto, dormir com a janela aberta.', 'abrir a janela em agosto', () => { B.stat('hea', 2); B.stat('hap', 6); return 'De madrugada, passou um vento com cheiro de jasmim que não tem em lugar nenhum do sítio. Você ficou acordad@ esperando voltar.'; }],
  ['O dinheiro está onde ninguém gosta de limpar.', 'limpar o fundo do galinheiro', () => { const v = B.price(B.rand(40, 90) * 100); B.money(v); return `Uma lata de biscoito, embrulhada em três sacolas: ${B.fmt(v)} e um bilhete, "agora toma banho".`; }],
  ['Se você chegou até aqui, a casa já é sua. Não era antes.', 'fechar o caderno', () => { B.stat('hap', 14); return 'Tinha uma página em branco depois dessa, com a data de hoje escrita a lápis. Letra do seu tio-avô. Você pegou uma caneta.'; }]
];
const sitioDe = G => G.assets.find(a => a.uid === G.ql.u) || null;
QL.vida({
  id: 'sitio', gr: 'meio', ic: '🐔', n: 'Um sítio que ninguém pediu', idade: 33, bt: 'Pegar a chave',
  d: 'Você herdou terra, galinha e um caderno de instruções.',
  rg: 'Aos 33, com emprego na cidade e nenhuma bota, você recebe o sítio do tio-avô. Junto veio um caderno com oito conselhos, escritos para quem vinha depois.',
  passado: {
    jobs: ['auxiliar_administrativo', 'analista_rh', 'telemarketing', 'recepcionista'], curso: ['administracao', 'publicidade', 'economia', 'design'],
    nasce: (G, h) => { const t = B.newNpc({ rel: 'tio', g: 'm', age: B.rand(50, 54), last: G.me.last, bond: 60 }); t.job = 'Sitiante'; t.maxAge = 99; G.ql.tio = t.id; },
    ano: async (a, G, h) => {
      const t = id(G.ql.tio); if (t && a < 33) { t.hea = 95; if (!t.alive) { t.alive = true; delete t.deathAge; delete t.deathYear; for (const b of G.log) b.items = b.items.filter(i => !(/faleceu|herdou|inventário|deixou/.test(i.t) && i.t.includes(n(t)))); G.moments = G.moments.filter(m => !(/faleceu/.test(m.t) && m.t.includes(n(t)))); } }
      if (a === 8) h.log(`Nas férias, você passou uma semana no sítio do tio-avô ${n(t)}. Voltou com carrapicho na meia e uma galinha desenhada no caderno.`, 'good big');
      if (a === 16) h.log(`O tio-avô ${n(t)} perguntou o que você queria da vida. Você disse "wi-fi". Ele anotou.`.replace('wi-fi', 'sossego'), 'big');
      if (a === 24) h.aluga('Apartamento de 1 quarto', 15000);
      if (a === 26) h.par();
      if (a === 33 && t && t.alive) B.killNpc(t, 'dormindo, depois do café');
    },
    pronto: (G, h) => {
      const q = G.ql; if (!G.job) h.emprego(['auxiliar_administrativo', 'recepcionista']); q.pg = 0;
      const t = id(q.tio), a = B.addItem({ kind: 'casa', cat: 'sitio', name: 'Sítio do ' + (t ? n(t) : 'Brejo'), icon: '🏡', value: 290000, price: 290000, cond: 52, addr: '' }); q.u = a.uid;
      const X = B.sys.sitio;
      if (X && X.cria && !G.si) { try { const s = X.cria(G, { tp: 'dono', pf: 'avo', uid: a.uid, nm: a.name, casa: 1 }); if (s) { a.si = 1; G.si = s; } } catch (e) { /* sem o pacote do sítio, fica o imóvel */ } }
      G.money = B.rand(9000, 17000); G.me.hap = 57;
      B.memory('Herdou o sítio do tio-avô', '🐔'); B.log(`O tabelião leu devagar: terra, casa, onze galinhas e "um caderno que é para ler na ordem". Você assinou com a caneta dele e foi embora com a chave no bolso.`, 'big');
    }
  },
  abre: G => {
    const s = sitioDe(G);
    QL.capitulo(QL.def('sitio'), `A chave é do tamanho da sua mão. O sítio fica a três horas da cidade, a última meia hora de terra. Na segunda-feira tem reunião às nove. O que fazer com o ${s ? s.name : 'sítio'}?`, [
      { t: 'Mudar para lá amanhã', fx: () => { if (s) { G.home = s.uid; G.rent = null; B.setFlag('movedOut'); if (B.sys.home && B.sys.home.sync) B.sys.home.sync(G); } B.stat('hap', 8); return 'Você entrou na reunião das nove pelo telefone, com um galo participando ativamente. Votaram com o galo.'; } },
      { t: 'Ir nos fins de semana', fx: () => { B.stat('hap', 5); return 'Na primeira sexta, você levou três malas. Na segunda, uma. Na terceira, só o caderno.'; } },
      { t: 'Fingir que não recebeu a carta', fx: () => { G.ql.fg = 1; return 'Dois dias depois, chegou uma caixa com um buraco. Dentro, uma galinha e um bilhete do vizinho: "essa aqui não para de perguntar por você".'; } }
    ]);
  },
  itens: G => {
    const q = G.ql, s = sitioDe(G), L = CAD.slice(0, q.pg || 0);
    if (!s) return [{ note: 'O sítio foi vendido. O caderno ficou com você, e a última página continua sem ler.' }];
    const p = CAD[q.pg || 0];
    return [{ h: 'O caderno do tio-avô', r: `página ${Math.min(CAD.length, (q.pg || 0) + 1)} de ${CAD.length}` },
      p ? ac({ icon: '📓', t: 'Virar a página', s: 'Uma por ano, na ordem. Ele pediu', k: 'cad', cheio: 'A próxima página é só no ano que vem', fx: async () => {
        const i = await pergunta({ icon: '📓', title: `Página ${(q.pg || 0) + 1}`, text: `"${p[0]}"`, semSair: true }, [B.cap(p[1]), 'Só ler e guardar']);
        q.pg = (q.pg || 0) + 1; if (q.pg === CAD.length) B.memory('Leu o caderno do tio-avô até o fim', '📓');
        if (i === 0) return { t: QL.gx(p[2]()), icon: '📓', c: q.pg === CAD.length ? 'good big' : 'good', confetti: q.pg === CAD.length, keep: true };
        return fala(fp('sitlei', ['Você leu duas vezes e fechou. A letra dele treme um pouco no fim da frase, como quem quer dizer mais.', 'Você leu em voz alta para o quintal. Uma galinha parou para ouvir e depois discordou.', 'No canto da página tem uma marca de café. Você fez o seu e pôs a xícara em cima da marca.', 'Você guardou o caderno na mesma gaveta e no mesmo ângulo, como se ele fosse conferir.', 'Você leu, olhou pela janela e leu de novo. A janela explicou melhor.', 'Entre as folhas tinha um grão de milho achatado. Você deixou lá, para marcar o lugar.']), '📓', '', { nolog: true });
      } }) : { icon: '📓', t: 'O caderno está completo', s: 'A página 9 é sua', r: '✓' }].concat(L.length ? [{ h: 'Já lidas' }].concat(L.map((x, i) => ({ icon: '✍️', t: x[0], s: 'Página ' + (i + 1) }))) : []);
  },
  chama: G => (sitioDe(G) ? `Caderno: página ${Math.min(CAD.length, (G.ql.pg || 0) + 1)} de ${CAD.length}` : 'O caderno ficou'),
  st: [
    { t: 'Morar no sítio', ok: G => !!(sitioDe(G) && G.home === G.ql.u), pr: G => [0, sitioDe(G) ? 'Bens → o sítio → mudar para cá' : 'Vendido'] },
    { t: 'Ler o caderno até a última página', ok: G => (G.ql.pg || 0) >= CAD.length, pr: G => prog(G.ql.pg || 0, CAD.length, `${G.ql.pg || 0} de ${CAD.length}`) },
    { t: 'Fazer 65 anos sem ter vendido o sítio', ok: G => G.me.age >= 65 && !!sitioDe(G), pr: G => (sitioDe(G) ? prog(G.me.age - 33, 32, `Faltam ${B.anos(Math.max(0, 65 - G.me.age))}`) : [0, 'Vendido']) }
  ]
});

// ======================================================================
// 7. ONTEM, EM OUTRA LÍNGUA
// ======================================================================
const SIL = {
  ja: ['ka', 'shi', 'mo', 'to', 'na', 'ri', 'ku', 'sa', 'ne', 'yo', 'tsu', 'mi', 'ho', 'de', 'su'], de: ['schl', 'ach', 'ung', 'ver', 'gen', 'stu', 'krau', 'ber', 'feld', 'witz', 'zen', 'tof', 'men'], fr: ['oui', 'eau', 'ble', 'que', 'ron', 'ille', 'mon', 'par', 'ger', 'eux', 'cha', 'ment', 'lou'],
  it: ['ta', 'gli', 'one', 'ci', 'pa', 'sto', 'ra', 'bel', 'ino', 'zza', 'co', 'mo', 'chi'], ko: ['han', 'seo', 'mi', 'gu', 'dae', 'ram', 'ni', 'jeo', 'bok', 'su', 'ga', 'yeo'], en: ['the', 'ough', 'ing', 'wh', 'er', 'sna', 'bur', 'ly', 'tch', 'oo', 'ble'], es: ['ado', 'rro', 'que', 'ñe', 'cho', 'lle', 'mos', 'ti', 'gua', 'pe']
};
const hsh = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const outra = (w, lg) => { const S = SIL[lg] || SIL.fr, h = hsh(w.toLowerCase()), k = Math.max(1, Math.round(w.length / 3)); let r = ''; for (let i = 0; i < k; i++) r += S[(h >>> (i * 5)) % S.length]; return /^[A-ZÀ-Ý]/.test(w) ? B.cap(r) : r; };
// traduz para a língua que você ainda não fala: cada palavra tem a sua hora de ser entendida
QL.embola = (t, lg, pct, nomes) => String(t).replace(/[A-Za-zÀ-ÿ]+/g, w => (w.length < 2 || nomes.has(w) || hsh(w.toLowerCase()) % 100 < pct ? w : outra(w, lg)));
const gafe = ['Você pediu um pão e ganhou um abraço. Aceitou os dois.', 'Você quis dizer "obrigad@" e disse "cotovelo". O padeiro respondeu "de nada, joelho".', 'Você entendeu "quinze" e pagou "cinquenta". No dia seguinte, o padeiro devolveu a diferença em pão doce.', 'Você contou uma história inteira com as mãos. No fim, a fila aplaudiu. Era para saber onde ficava o banheiro.', 'Uma senhora corrigiu a sua pronúncia três vezes, segurando o seu queixo. Na quarta, sorriu.', 'Você sonhou na língua nova. No sonho, também errava o plural.', 'Você brigou no telefone com a operadora e ganhou. Não sabe o quê, mas ganhou.'];
QL.vida({
  id: 'emigrou', gr: 'meio', ic: '🧳', n: 'Ontem, em outra língua', idade: 27, bt: 'Abrir a janela',
  d: 'Você chegou ontem. Entendeu "bom dia". Acha.',
  rg: 'Você se mudou de país e não fala a língua. No começo, os acontecimentos chegam embolados; a cada ano, mais palavras fazem sentido.',
  passado: {
    jobs: ['garcom', 'cozinheiro', 'recepcionista', 'cabeleireiro', 'mecanico', 'pedreiro'],
    ano: async (a, G, h) => { if (a === 25) h.log('Você colou um mapa na parede do quarto e espetou um alfinete. Sua mãe tirou o alfinete duas vezes.', 'big'); if (a === 26) G.money = Math.max(G.money, 24000); },
    pronto: async (G, h) => {
      const q = G.ql, k = B.pick(['JP', 'DE', 'FR', 'IT', 'KR']); B.npcs(['namorado', 'noivo']).forEach(p => { p.rel = 'ex'; p.bond = 40; });
      G.money = 60000; let t = 0; while (G.country !== k && t++ < 6) { h.S.resp = [true]; h.res(await B.sys.acts.emigrate(k)); }
      h.S.resp = []; if (G.country !== k) { G.country = k; G.city = B.pick(B.COUNTRIES[k].cities); G.home = null; B.incFlag('countries'); B.memory('Mudou-se ' + (B.sys.travel && B.sys.travel.praP ? B.sys.travel.praP(k) : 'para ' + B.COUNTRIES[k].name), B.COUNTRIES[k].flag); }
      G.job = null; q.c = k; q.lg = B.COUNTRIES[k].lang; q.l = 8; G.money = B.rand(7000, 11000); G.me.hap = 54; G.rent = { name: 'Quarto em cima de uma padaria', cost: 9000, city: G.city }; B.setFlag('movedOut');
      B.log(`Primeira manhã ${B.emCid(G.city)}. A janela dá para uma padaria. O padeiro acenou e disse uma frase de doze palavras. Você entendeu o aceno.`, 'big');
    }
  },
  abre: G => {
    const q = G.ql, f = 'Bom dia! Você é a pessoa nova do quarto de cima? O gato da casa gosta de dormir na sua janela, então deixe uma fresta.';
    QL.capitulo(QL.def('emigrou'), `O padeiro subiu com um pão quente e disse: "${QL.embola(f, q.lg, 18, new Set())}"`, [
      { t: 'Dizer que sim', fx: () => { q.l += 2; q.gato = 1; B.stat('hap', 6); return 'Você disse que sim. À noite, um gato entrou pela janela, deitou no seu travesseiro e ficou. Pelo visto, você concordou com isso.'; } },
      { t: 'Dizer que não', fx: () => { q.l += 2; B.stat('hap', 2); return 'Você disse que não. O padeiro fez cara de luto e fechou a sua janela. De madrugada, alguma coisa miou do lado de fora com muita razão.'; } },
      { t: 'Sorrir e levantar o polegar', fx: () => { q.l += 3; q.gato = 1; B.stat('hap', 5); return 'Polegar para cima. Ele respondeu com o polegar também. Você acaba de ter a sua primeira conversa inteira. (Tem um gato na sua cama.)'; } }
    ]);
  },
  ano: G => {
    const q = G.ql; if (G.country !== q.c) return;
    if (G.me.age === 28) vaga(G, ['auxiliar_cozinha', 'barista', 'garcom'], j => `O padeiro apontou para o avental, para o relógio e para você. ${j}, às quatro da manhã, com direito a pão.`);
    const l0 = q.l; q.l = Math.min(100, q.l + B.rand(6, 10) + (G.job ? 3 : 0) + (B.friends().length > 3 ? 1 : 0));
    if (l0 < 50 && q.l >= 50) { B.log('Você riu de uma conversa no ônibus antes de perceber que tinha entendido a conversa no ônibus.', 'good big'); B.stat('hap', 8); }
    else if (l0 < 100 && q.l >= 100) { B.log('Alguém pediu informação na rua, e você explicou o caminho, o atalho e a fofoca do atalho. Na língua daqui.', 'good big'); B.memory('Entendeu tudo, até a fofoca', '🗣️'); B.stat('hap', 12); }
    else if (q.l < 100 && B.chance(0.5)) B.log(QL.gx(fp('gafe', gafe)));
  },
  pop: (G, def) => {
    const q = G.ql; if (!q || q.l >= 100 || G.country !== q.c || typeof def.text !== 'string') return def;
    if (/Brasil|sua mãe|seu pai|suas? av|seus? av|seus pais|seu irm|sua irm/i.test(def.text) || /^(tr_)/.test(def.ev || '')) return def;
    const nm = new Set(); G.npcs.forEach(p => String(p.first || '').split(' ').concat(p.last || '').forEach(x => nm.add(x))); nm.add(G.me.first);
    return Object.assign({}, def, { text: QL.embola(def.text, q.lg, q.l, nm), title: QL.embola(def.title || '', q.lg, q.l + 15, nm) });
  },
  itens: G => {
    const q = G.ql, C = B.COUNTRIES[q.c]; if (G.country !== q.c) return [{ note: `Você já não mora ${C ? 'em ' + C.name : 'lá'}. De vez em quando, xinga na língua de lá.` }];
    return [{ h: 'Entendendo a língua daqui', r: Math.round(q.l) + '%' }, { icon: C.flag, t: q.l < 25 ? 'Acenar e sorrir' : q.l < 50 ? 'O bastante para comprar pão' : q.l < 80 ? 'O bastante para reclamar do pão' : q.l < 100 ? 'Quase tudo, menos as piadas' : 'Tudo, até as piadas', meter: { v: q.l, c: '#14a39a' } },
      q.l < 100 ? ac({ icon: '🥐', t: 'Treinar na padaria', s: 'Errando em voz alta, com fila', k: 'pad', max: 2, cheio: 'O padeiro pediu uma folga', fx: () => { q.l = Math.min(100, q.l + B.rand(4, 7)); B.stat('hap', 2); return fala(QL.gx(fp('gafe', gafe)), '🥐', 'good', { nolog: true }); } }) : { icon: '🥐', t: 'O padeiro agora pede conselho a você', r: '✓' },
      ac({ icon: '☕', t: 'Puxar conversa com alguém da rua', s: 'Quanto mais você entende, mais fácil fica', k: 'rua', fx: () => { if (!B.chance(0.25 + q.l / 140)) return fala(fp('rua', ['Vocês conversaram por vinte minutos sobre dois assuntos diferentes. Foi agradável.', 'A pessoa achou que você queria comprar a bicicleta dela. Vocês se despediram sem negócio e sem mágoa.', 'Você elogiou o cachorro. Era o filho, fantasiado. Saíram todos rindo.']), '☕', '', { nolog: true }); const p = B.newNpc({ rel: 'amigo', age: B.clamp(G.me.age + B.rand(-6, 8), 18, 95), bond: B.rand(56, 72), country: q.c }); q.a = (q.a || 0) + 1; B.incFlag('friendsMade'); q.l = Math.min(100, q.l + 4); B.stat('hap', 6); return fala(fp('ruab', [`${n(p)} riu da sua piada. A piada não era a que você queria contar, mas valeu. Vocês marcaram um café.`, `Você perguntou o caminho a ${n(p)} e recebeu uma explicação de quarenta minutos, com desenho. Era na mesma rua.`, `${n(p)} estava com a sacola furada, e você juntou as laranjas. Ganhou duas laranjas e um número de telefone.`, `Você e ${n(p)} ficaram presos no elevador por meia hora. Saíram com três receitas e um apelido cada um.`, `${n(p)} quis saber de onde era o seu sotaque. Você contou. Agora ${ele(p)} quer saber de tudo, inclusive de rapadura.`, `Você sentou no banco errado do parque, que era o de ${n(p)}. Dividiram. Na semana seguinte, o seu lado estava guardado.`, `${n(p)} levou uma semana para acertar o seu nome. Treinou escondido. Você também tinha treinado o ${B.gp(p, 'dele', 'dela')}.`, `Choveu, e a marquise era pequena. ${n(p)} reclamou do tempo, você reclamou melhor, e viraram amigos.`]), '☕', 'good'); } })];
  },
  chama: G => `Você entende ${Math.round(G.ql.l || 0)}% do que dizem`, chip: G => `Língua ${Math.round(G.ql.l || 0)}%`,
  st: [
    { t: 'Fazer 3 amigos na língua nova', ok: G => (G.ql.a || 0) >= 3, pr: G => prog(G.ql.a || 0, 3, `${G.ql.a || 0} de 3`) },
    { t: 'Entender tudo, até as piadas', ok: G => (G.ql.l || 0) >= 100, pr: G => prog(G.ql.l || 0, 100, `${Math.round(G.ql.l || 0)}%`) },
    { t: 'Ter casa própria no país novo', ok: G => { const h = G.home && G.assets.find(a => a.uid === G.home); return !!h && G.country === G.ql.c; }, pr: G => [G.country === G.ql.c ? 0.4 : 0, G.country === G.ql.c ? 'Por enquanto, em cima da padaria' : 'Você se mudou de lá'] }
  ]
});

// ======================================================================
// 8. QUEM É ESSA GENTE?
// ======================================================================
const nevoa = t => String(t).replace(/[A-Za-zÀ-ÿ0-9$]+/g, w => (/^(Você|você|a|o|e|de|da|do|em)$/.test(w) ? w : '░'.repeat(Math.min(9, w.length))));
const esconde = G => { let c = 0; for (const b of G.log) if (b.age < G.me.age) for (const it of b.items) if (it.t && !it.q) { it.q = it.t; it.t = nevoa(it.t); c++; } for (const m of G.moments) if (m.t && !m.q && m.age < G.me.age) { m.q = m.t; m.t = nevoa(m.t); } return c; };
const sumidas = G => { const L = []; for (const b of G.log) for (const it of b.items) if (it.q) L.push([b, it]); return L; };
const devolve = (G, k, nome) => { const L = B.shuffle(sumidas(G)), pr = nome ? L.filter(x => x[1].q.includes(nome)) : [], S = pr.concat(L.filter(x => !pr.includes(x))).slice(0, k); for (const [b, it] of S) { it.t = it.q; delete it.q; for (const m of G.moments) if (m.q && m.age === b.age) { m.t = m.q; delete m.q; } } if (!sumidas(G).length) for (const m of G.moments) if (m.q) { m.t = m.q; delete m.q; } if (B.ui && B.ui.resetLog && B.ui.cur === 'game') B.ui.resetLog(); return S; };
const FALSA = [p => `${n(p)} contou que você é alérgic${o()} a louça e que o médico proibiu, mas que nunca contou para não preocupar.`, p => `${n(p)} lembrou, com os olhos marejados, do dia em que você prometeu dar o carro para ${ele(p)}.`, p => `${n(p)} contou que vocês dois foram campeões estaduais de dança de salão. Não achou a foto agora.`, p => `${n(p)} jurou que você adora quando ${ele(p)} canta. Que pede bis.`];
QL.vida({
  id: 'amnesia', gr: 'meio', ic: '🩹', n: 'Quem é essa gente?', idade: 40, bt: 'Abrir os olhos',
  d: 'A prateleira da despensa caiu. Todo mundo sabe quem você é, menos você.',
  rg: 'O seu diário inteiro está apagado. Ele volta aos poucos, ou mais depressa se você pedir para as pessoas contarem. Uma delas vai inventar.',
  passado: {
    jobs: ['auxiliar_administrativo', 'cozinheiro', 'professor', 'mecanico', 'recepcionista'], curso: ['letras', 'historia', 'administracao', 'gastronomia'],
    ano: async (a, G, h) => { if (a === 24) h.par(); if (a === 27) await h.casa(h.par()); if (a === 26) h.aluga(); if (a === 30) await h.filho(B.spouse()); if (a === 35) h.imovel({ value: 230000 }); if (a % 9 === 0 && a > 20) h.amigo(2); },
    pronto: (G, h) => { if (!G.job) h.emprego(['auxiliar_administrativo', 'recepcionista']); G.money = Math.max(4000, Math.min(G.money, 60000)); G.me.hap = 55; G.me.hea = Math.max(G.me.hea, 66); G.ql.ct = []; }
  },
  abre: G => {
    const q = G.ql; if (!q.ab) { q.tot = esconde(G);
    B.log('Você acordou com um galo na testa e um quarto cheio de gente sorrindo. O médico disse que a memória volta. A prateleira, não.', 'big'); }
    const p = B.partner() || B.kids()[0] || B.npcs('mae')[0] || B.friends()[0]; q.p1 = p ? p.id : null;
    QL.capitulo(QL.def('amnesia'), `${p ? `${B.gp(p, 'Um homem', 'Uma mulher')} está segurando a sua mão com muita intimidade.`.replace('Um homem', p.age < 14 ? 'Um menino' : 'Um homem').replace('Uma mulher', p.age < 14 ? 'Uma menina' : 'Uma mulher') : 'Uma enfermeira está segurando a sua mão.'} Do lado, alguém trouxe um bolo com o seu nome. Pelo menos agora você sabe o seu nome.`, [
      { t: '"Desculpa... a gente se conhece?"', fx: () => { if (p) B.bond(p, 6); B.stat('hap', 3); return p ? `"${B.relName(p)}", respondeu ${n(p)}, apontando para si. Depois riu, depois chorou, depois cortou o bolo.` : 'A enfermeira riu. "Ainda não."'; } },
      { t: 'Fingir que lembra de tudo', fx: () => { q.fg = 1; B.stat('hap', 2); return 'Você disse "claro, claro" para onze perguntas. Agora você tem opinião sobre a obra do vizinho e um compromisso no sábado.'; } },
      { t: 'Perguntar se o bolo é bom', fx: () => { B.stat('hap', 6); if (p) B.bond(p, 3); return 'É o seu preferido, disseram. Você provou e concordou. É estranho ter um bolo preferido novinho em folha.'; } }
    ]);
  },
  ano: G => { const s = sumidas(G).length; if (!s) return; const S = devolve(G, B.rand(3, 5)); const x = S[0]; if (x) B.log(fp('lemb', ['Voltou de repente, na fila do banco: ', 'Uma música no rádio trouxe isto: ', 'Você sentiu um cheiro de café e lembrou: ', 'No meio do banho, sem aviso: ', 'Lavando a louça, você parou com o prato na mão: ']) + minusc(x[1].t).replace(/[.!]*$/, '') + `, aos ${B.anos(x[0].age)}.`); if (!sumidas(G).length) { B.log('O diário está inteiro de novo. Você leu do começo ao fim, numa tarde, e achou o personagem principal meio teimoso.', 'good big'); B.memory('Lembrou da vida inteira', '🩹'); } },
  itens: G => {
    const q = G.ql, s = sumidas(G).length, tot = q.tot || 1, ct = q.ct || [];
    const L = B.npcs(['conjuge', 'namorado', 'noivo', 'filho', 'mae', 'pai', 'irmao', 'melhoramigo', 'amigo', 'avo', 'tio']).filter(p => p.age >= 7 && !ct.some(c => c.p === p.id)).sort((a, b) => b.bond - a.bond).slice(0, 5);
    const R0 = [{ h: 'O diário', r: `${Math.round(100 * (tot - s) / tot)}% de volta` }, { icon: '📖', t: s ? `${s} lembranças ainda na névoa` : 'Está tudo aqui', meter: { v: 100 * (tot - s) / tot, c: '#8e5cf0' } }];
    if (s && L.length) R0.push({ h: 'Pedir para alguém contar', r: `${B.used('ql_conta')}/2 este ano` }, ...L.map(p => ac({ av: p, t: n(p), s: B.relName(p), k: 'conta', max: 2, cheio: 'Muita história para um ano só', fx: () => {
      B.bond(p, 5); const fal = q.f == null && (ct.length >= 2 ? B.chance(0.5) || ct.length >= 4 : false);
      if (fal) { const t = B.pick(FALSA)(p); q.f = p.id; q.ct = ct.concat({ p: p.id, t }); return fala(t, '🗨️', '', { nolog: true }); }
      const S = devolve(G, 4, n(p)), x = S[0], t = `${n(p)} contou: "${minusc(x[1].t).replace(/^você /, 'você ')}" Foi aos ${B.anos(x[0].age)}. Outras ${S.length - 1 || 'poucas'} coisas voltaram junto.`; q.ct = ct.concat({ p: p.id, t: x[1].t.slice(0, 120) }); return fala(t, '🗨️', 'good', { nolog: true });
    } })));
    if (q.f != null && !q.ac) R0.push({ h: 'Tem uma história aqui que não é sua' }, ...ct.filter(c => id(c.p)).map(c => ac({ icon: '🤔', t: `Foi ${n(id(c.p))} quem inventou?`, s: c.t.slice(0, 90), k: 'acusa', cheio: 'Uma acusação por ano. Família é delicado', fx: () => { const p = id(c.p); if (c.p === q.f) { q.ac = G.me.age; B.bond(p, 6); B.stat('hap', 8); B.memory('Pegou ' + n(p) + ' na mentira', '🤔'); return { t: `${n(p)} ficou vermelh${oa(p)} da orelha ao pescoço. "Achei que ia colar." Quase colou. Vocês riem disso até hoje.`, icon: '🤔', c: 'good big', confetti: true }; } B.bond(p, -7); return fala(`${n(p)} foi até a gaveta, pegou uma foto e colocou na mesa. Era verdade. Você pediu desculpas para ${B.gp(p, 'ele', 'ela')} e para a foto.`, '🤔', 'bad', { nolog: true }); } })));
    if (q.ac) R0.push({ icon: '🤔', t: 'A história inventada', s: `Descoberta aos ${B.anos(q.ac)}`, r: '✓' });
    return R0;
  },
  chama: G => { const s = sumidas(G).length; return s ? `${s} lembranças na névoa` : 'Diário completo'; },
  st: [
    { t: 'Recuperar metade do diário', ok: G => (G.ql.tot || 0) > 0 && sumidas(G).length <= G.ql.tot / 2, pr: G => { const p = 1 - sumidas(G).length / (G.ql.tot || 1); return prog(p, 0.5, `${Math.round(p * 100)}% de volta`); } },
    { t: 'Descobrir quem inventou uma história', ok: G => !!G.ql.ac, pr: G => [G.ql.f != null ? 0.6 : 0.1, G.ql.f != null ? 'Alguém já inventou' : 'Continue ouvindo as pessoas'] },
    { t: 'Lembrar de tudo', ok: G => (G.ql.tot || 0) > 0 && !sumidas(G).length, pr: G => prog(G.ql.tot - sumidas(G).length, G.ql.tot || 1, `${sumidas(G).length} na névoa`) }
  ]
});
B.on('death', G => { if (G && G.ql && G.ql.m === 'amnesia') QL.seguro(() => { for (const [, it] of sumidas(G)) { it.t = it.q; delete it.q; } for (const m of G.moments) if (m.q) { m.t = m.q; delete m.q; } }); }, 5);

// ======================================================================
// 9. NA PORTA DA IGREJA
// ======================================================================
QL.vida({
  id: 'altar', gr: 'meio', ic: '💒', n: 'Na porta da igreja', idade: 29, bt: 'Respirar',
  d: 'A marcha já começou. O sapato aperta. Dá tempo de tudo.',
  rg: 'A vida começa no segundo antes de você entrar no próprio casamento. Entre, peça cinco minutos ou fuja: o jogo segue de lá.',
  passado: {
    jobs: ['recepcionista', 'vendedor_loja', 'analista_rh', 'enfermeiro', 'cozinheiro'], curso: ['enfermagem', 'administracao', 'direito', 'publicidade'],
    ano: async (a, G, h) => { if (a === 23) h.par(); if (a === 25) { h.par(); h.aluga(); } if (a === 28) { const p = h.par(); if (p.rel === 'namorado') { p.rel = 'noivo'; B.memory('Ficou noiv' + o() + ' de ' + n(p), '💍', p.id); h.log(`${n(p)} pediu você em casamento no estacionamento do mercado, com as sacolas no chão. Você disse sim antes de o gelo derreter.`, 'good big'); } } if (a % 9 === 0 && a > 17) h.amigo(3); },
    pronto: (G, h) => { const p = h.par(); if (p.rel === 'conjuge') { p.rel = 'noivo'; delete p.married; G.flags.marriages = Math.max(0, (G.flags.marriages || 1) - 1); } p.rel = 'noivo'; p.bond = B.rand(66, 80); G.ql.np = p.id; h.amigo(2); if (!G.job) h.emprego(['recepcionista', 'vendedor_loja']); G.money = B.rand(6000, 14000); G.me.hap = 60; B.log(`Sábado, 19h04. Duzentos convidados, um bolo de quatro andares e você do lado de fora da porta, ouvindo a sua música começar.`, 'big'); }
  },
  abre: G => {
    const q = G.ql, p = id(q.np), am = B.friends()[0], mae = B.npcs('mae')[0] || B.npcs('pai')[0];
    const entra = () => { q.e = 'casou'; q.y = G.me.age; p.rel = 'conjuge'; p.married = G.me.age; B.incFlag('marriages'); B.setFlag('marriedAge', G.me.age); B.bond(p, 12); B.stat('hap', 16); B.memory('Casou-se com ' + n(p), '💒', p.id); return { t: `A porta abriu, todo mundo levantou, e ${n(p)} estava lá na frente com a cara de quem também não tinha dormido. Você se casou com ${B.name(p)}. O sapato, você tirou no terceiro minuto de festa.`, icon: '💒', c: 'good big' }; };
    const foge = () => { q.e = 'fugiu'; q.y = G.me.age; p.rel = 'ex'; p.bond = 12; B.stat('hap', -4); B.parents().forEach(x => B.bond(x, -8)); B.memory('Fugiu do próprio casamento', '🚌'); return { t: `Você saiu pela porta da sacristia, entrou no primeiro ônibus e sentou ao lado de uma moça com um vaso de planta. "Foi ou vai?", ela perguntou, olhando para a sua roupa. Você ainda estava decidindo. ${n(p)} ficou no altar, e o bolo, com a família.`, icon: '🚌', c: 'bad big' }; };
    QL.capitulo(QL.def('altar'), `Lá dentro está ${B.name(p)}, com quem você está há alguns anos. Aqui fora está você, com o coração batendo fora do ritmo da marcha. O moço da porta pergunta: "Pode abrir?"`, [
      { t: 'Pode abrir', fx: entra },
      { t: '"Me dá cinco minutos"', fx: () => { q.m5 = 1; return { t: '', nolog: true, next: { icon: '⏱️', title: 'Cinco minutos', text: `${am ? `${n(am)} chegou primeiro: "se quiser, eu estou de carro; se não quiser, eu também estou de carro".` : 'O sacristão disse que já viu de tudo nessa porta.'} ${mae ? `${B.relName(mae)} arrumou a sua roupa e disse só "eu também tremi".` : ''} Lá dentro, ${n(p)} pediu para o músico tocar de novo. E de novo. Para dar tempo a você.`, choices: [{ t: 'Entrar', fx: () => { B.bond(p, 8); return entra(); } }, { t: 'Ir até lá e conversar primeiro', fx: () => { const v = p.bond + B.rand(-20, 30) > 62; if (v) { B.bond(p, 12); const r = entra(); r.t = `Você entrou sem música, atravessou a igreja e cochichou "estou com medo". "${B.cap(B.g('eu', 'eu'))} também", disse ${n(p)}. Os duzentos convidados ouviram, porque o microfone estava ligado. Casaram ali mesmo.`; return r; } q.e = 'adiou'; q.y = G.me.age; p.rel = 'namorado'; B.bond(p, 6); return { t: `Vocês conversaram dez minutos atrás do órgão e resolveram adiar. A festa aconteceu do mesmo jeito: o bolo já estava pago. ${n(p)} dançou com você a noite toda, sem aliança.`, icon: '💒', c: 'big' }; } }, { t: 'Fugir pela sacristia', fx: foge }] } }; } },
      { t: 'Fugir', fx: foge }
    ]);
  },
  itens: G => {
    const q = G.ql, p = id(q.np); if (!p) return [];
    const L = [{ h: q.e === 'casou' ? 'Depois da porta' : q.e === 'fugiu' ? 'Do lado de fora' : 'Entre um sim e um depois' }];
    if (!q.bolo) L.push(ac({ icon: '🍰', t: 'Comer o bolo de quatro andares', s: q.e === 'fugiu' ? 'Sua mãe congelou o andar de cima' : 'Sobrou o andar de cima no congelador', fx: () => { q.bolo = G.me.age; B.stat('hap', 7); return fala(q.e === 'fugiu' ? 'Você comeu de pé, na cozinha da sua mãe, com ela olhando. "Pelo menos estava bom, né?" Estava. Vocês repetiram.' : `Com gosto de freezer e de sábado. ${mor(p) ? n(p) + ' ficou com a flor de açúcar.' : ''}`, '🍰', 'good'); } })); else L.push({ icon: '🍰', t: 'O bolo', s: `Comido aos ${B.anos(q.bolo)}`, r: '✓' });
    if (mor(p) && q.e === 'fugiu') L.push(ac({ icon: '✉️', t: `Escrever para ${n(p)}`, s: `Afinidade ${Math.round(p.bond)}%`, k: 'carta', fx: () => { B.bond(p, B.rand(9, 16)); return fala(fp('carta', [`Você escreveu quatro páginas e mandou uma linha: "me desculpe pela porta". A resposta demorou um mês e tinha uma linha também: "a música era ruim mesmo".`, `${n(p)} respondeu com uma foto da festa. Seus tios dançando, felizes, sem noivos. "Aproveitaram", escreveu.`, `Vocês tomaram um café de quarenta minutos. Falaram do ônibus, do vaso de planta e de como a aliança não servia em ${B.gpar(p, 'nenhum dos dois', 'nenhuma das duas')}.`, `${n(p)} mandou o convite do aniversário. No envelope, escreveu: "pode sair pela porta da frente".`]), '✉️', 'good', { nolog: true }); } }));
    if (mor(p) && p.rel === 'conjuge') L.push(ac({ icon: '🎶', t: 'Pedir a mesma música', s: 'Aquela que o músico tocou várias vezes', k: 'mus', fx: () => { B.bond(p, 6); B.stat('hap', 4); return fala(fp('mesma', [B.npcs('pet').length ? `Vocês dançaram na cozinha. ${n(B.npcs('pet')[0])} ficou olhando do jeito que se olha para quem perdeu o juízo.` : `Vocês dançaram na cozinha, desviando do cachorro que vocês ainda não têm.`, `Tocou no mercado, entre o arroz e o sabão. Vocês pararam o carrinho.`, `O disco pulou, e ${n(p)} cantou a parte que faltou, com a letra errada de sempre.`, `${B.gpar(p, 'Os dois', 'As duas')} cansaram no segundo refrão e fingiram que era charme.`, `O vizinho bateu na parede com a vassoura. No ritmo.`, `Vocês dançaram de meia. Ninguém caiu, por pouco e por muito tempo.`, `${n(p)} erra o mesmo passo há anos. Você já erra junto.`, 'A música é brega. Vocês descobriram isso só agora e gostaram mais dela.']), '🎶', 'good', { nolog: true }); } }));
    return L;
  },
  rg2: G => ({ casou: 'Você abriu a porta. Agora é a parte que ninguém filma.', fugiu: 'Você não entrou. A cidade ainda comenta, e o bolo ainda existe.', adiou: 'Vocês adiaram e dançaram assim mesmo. A porta continua lá.' })[G.ql.e] || 'A porta ainda está fechada.',
  chama: G => ({ casou: 'Depois da porta', fugiu: 'Do lado de fora', adiou: 'Entre um sim e um depois' })[G.ql.e] || 'A porta está fechada',
  st: [
    { t: 'Comer um pedaço do bolo, qualquer que tenha sido a decisão', ok: G => !!G.ql.bolo },
    { t: G => (G && G.ql.e === 'fugiu' ? `Fazer as pazes com ${n(id(G.ql.np))} (afinidade 65)` : 'Chegar às bodas de prata: 25 anos de casamento'), d: 'Fazer as bodas de prata, ou as pazes com quem ficou no altar', ok: G => { const p = id(G.ql.np), s = B.spouse(); return G.ql.e === 'fugiu' ? mor(p) && p.bond >= 65 : !!(s && s.married != null && G.me.age - s.married >= 25); }, pr: G => { const p = id(G.ql.np), s = B.spouse(); return G.ql.e === 'fugiu' ? prog(p ? p.bond : 0, 65, p ? `Afinidade ${Math.round(p.bond)}%` : '') : s && s.married != null ? prog(G.me.age - s.married, 25, B.anos(G.me.age - s.married)) : [0, 'Ninguém no altar por enquanto']; } },
    { t: 'Fazer 70 anos com alguém do lado (afinidade 80)', ok: G => { const s = B.partner(); return G.me.age >= 70 && !!s && s.bond >= 80; }, pr: G => prog(G.me.age - 29, 41, `Faltam ${B.anos(Math.max(0, 70 - G.me.age))}`) }
  ]
});

// ======================================================================
// 10. O MICROFONE ESTAVA ABERTO
// ======================================================================
const FRMIC = ['"Essa reunião podia ter sido um bom-dia."', '"Eu trabalho aqui há 27 anos e ainda não sei o que a gente vende."', '"O chefe acabou de repetir a minha ideia com a gravata dele."'];
QL.vida({
  id: 'microfone', gr: 'meio', ic: '🎙️', n: 'O microfone estava aberto', idade: 50, bt: 'Pegar a caixa',
  d: 'Vinte e sete anos de firma acabaram em uma frase. Mas que frase.',
  rg: 'Aos 50, você saiu do emprego por uma verdade dita com o microfone ligado. A frase ficou famosa. Você está com uma caixa na mão e o resto da vida pela frente.',
  passado: {
    jobs: ['contador', 'economista', 'administrador', 'analista_rh', 'auxiliar_administrativo'], curso: ['administracao', 'contabilidade', 'economia'], sem: /^(wk_|md_)/, estavel: true,
    ano: async (a, G, h) => { if (a === 25) h.par(); if (a === 28) await h.casa(h.par()); if (a === 31) await h.filho(B.spouse()); if (a === 34) h.imovel({ value: 280000 }); if (a % 10 === 0 && a > 20) h.amigo(2); },
    pronto: (G, h) => {
      const q = G.ql; if (!G.job) h.emprego(['auxiliar_administrativo']); q.sal = G.job && B.sys.career.salary ? Math.round(real(B.sys.career.salary(G))) : 48000; let c = B.npcs('chefe')[0]; if (!c) c = B.newNpc({ rel: 'chefe', age: 56, bond: 40 }); q.ch = c.id; if (G.job) B.sys.career.quit(true); c.rel = 'conhecido'; c.bond = 14; c.alive = true; c.age = Math.min(c.age, 62);
      G.money = Math.max(G.money, 38000); G.money = Math.min(G.money, 140000); G.me.hap = 56; G.me.hea = Math.max(G.me.hea, 66); q.ff = 0;
      B.log('Na chamada com as onze filiais, você achou que estava no mudo.', 'big'); B.memory('Falou a verdade com o microfone aberto', '🎙️');
    }
  },
  abre: G => {
    const q = G.ql, c = id(q.ch); const esc = i => () => { q.fr = i; q.ff = 1; B.fame(4); B.stat('hap', 6); return { t: `Trezentas e doze pessoas ouviram. Houve um silêncio, depois um riso em Manaus, depois todos. ${n(c)} agradeceu a sua contribuição e pediu o crachá. Quando você chegou à portaria, o porteiro já usava a frase.`, c: 'big' }; };
    QL.capitulo(QL.def('microfone'), `Onze filiais na chamada. ${n(c)} falava havia cinquenta minutos. Você cochichou para o colega do lado, com o microfone ligado. O que foi que você disse mesmo?`, FRMIC.map((t, i) => ({ t, fx: esc(i) })));
  },
  ano: G => {
    const q = G.ql, f = FRMIC[q.fr || 0]; if (q.pj) { q.pj--; if (!q.pj) { const v = B.price(B.rand(6, 26) * 1000); B.earn(v); B.log(`As canecas com a sua frase esgotaram de novo: ${B.fmt(v)}. A maior compradora foi a sua antiga empresa.`, 'good'); } }
    if (B.chance(0.45)) { q.ff = (q.ff || 0) + 1; B.log(fp('mic', [`Alguém bordou ${f} num pano de prato. Você viu na casa de um desconhecido.`, `Um candidato usou ${f} num debate. Perdeu, mas foi aplaudido.`, `Na sala de espera do dentista, o quadro dizia ${f} "Autor desconhecido." Você pediu uma caneta.`, `Uma professora pediu redação com o tema ${f} Sua vizinha tirou nove.`, `Numa firma do Sul, ${f} virou senha do wi-fi, sem os acentos.`, `Um senhor tatuou ${f} no antebraço e mandou a foto. Faltou uma vírgula. Agora é para sempre.`])); }
  },
  itens: G => {
    const q = G.ql, c = id(q.ch), f = FRMIC[q.fr || 0];
    return [{ h: 'A frase' }, { icon: '🎙️', t: f, s: `Repetida em ${B.price ? (q.ff || 1) * 7 + 5 : 5} firmas, pelo menos` },
      ac({ icon: '☕', t: 'Mandar fazer canecas', s: q.pj ? 'A última leva ainda está vendendo' : `${R(4000)} a leva`, dis: !!q.pj, k: 'cane', fx: () => { if (!B.pay(B.price(4000))) return fala('A gráfica pede adiantado. Eles também aprenderam a falar a verdade.', '☕'); q.pj = B.rand(1, 2); return fala('Mil canecas. O moço da gráfica ficou com três. Agora é esperar o país tomar café.', '☕', '', { nolog: true }); } }),
      ac({ icon: '🎤', t: 'Dar uma palestra sobre sinceridade', s: 'O microfone já vem ligado', k: 'pal', fx: () => { const v = B.price(B.rand(15, 60) * 100); B.earn(v); B.fame(1); B.stat('hap', 3); return fala(fp('palmic', [`Quarenta minutos de palestra. A pergunta da plateia foi se podia ir embora mais cedo. Você disse que sim, e foi ovacionad${o()}. ${B.fmt(v)}.`, `Contrataram você para falar com gerentes. Você disse a frase, eles anotaram a frase e marcaram uma reunião sobre a frase. ${B.fmt(v)}.`, `No fim, um rapaz pediu demissão no palco. O contratante pagou assim mesmo. ${B.fmt(v)}.`]), '🎤', 'good', { nolog: true }); } }),
      mor(c) ? ac({ icon: '🤝', t: `Tomar um café com ${n(c)}`, s: `Seu ex-chefe${B.gp(c, '', '')} · afinidade ${Math.round(c.bond)}%`.replace('Seu ex-chefe', B.gp(c, 'Seu ex-chefe', 'Sua ex-chefe')), k: 'chef', fx: () => { B.bond(c, B.rand(9, 17)); return fala(fp('exch', [`${n(c)} chegou com cara de quem ensaiou. "Eu também não sei o que a gente vende", confessou, no segundo café.`, `Vocês falaram dos 27 anos, do ar-condicionado e da copa. ${n(c)} guarda a sua antiga caneca. Usa.`, `${n(c)} contou que ouve a gravação quando a semana está ruim. Diz que melhora.`, `${n(c)} pagou a conta. Em 27 anos, foi a primeira vez. Você quase pediu recibo.`]), '🤝', 'good', { nolog: true }); } }) : null];
  },
  chama: () => 'A frase continua circulando',
  st: [
    { t: 'Arrumar outro trabalho ou abrir um negócio depois dos 50', ok: G => !!(G.job || (G.biz && G.biz.length)), pr: () => [0.2, 'O mercado também ouviu a frase'] },
    { t: G => `Ficar de bem com ${G && id(G.ql.ch) ? n(id(G.ql.ch)) : 'o ex-chefe'} (afinidade 70)`, d: 'Ficar de bem com o antigo chefe', ok: G => { const c = id(G.ql.ch); return mor(c) && c.bond >= 70; }, pr: G => { const c = id(G.ql.ch); return mor(c) ? prog(c.bond, 70, `Afinidade ${Math.round(c.bond)}%`) : [0, 'Não deu tempo']; } },
    { t: 'Ganhar mais que no emprego antigo, ou se aposentar com a felicidade acima de 75', ok: G => (!!G.job && real(B.sys.career.salary(G)) > (G.ql.sal || 1e9)) || (!!G.flags.retired && G.me.hap >= 75), pr: G => (G.job ? prog(real(B.sys.career.salary(G)), G.ql.sal || 1, `${B.fmt(B.sys.career.salary(G))} contra ${R(G.ql.sal || 0)}`) : [0, `Salário antigo: ${R(G.ql.sal || 0)}`]) }
  ]
});

// ======================================================================
// 11. SÓ ATÉ O FIM DE SEMANA
// ======================================================================
const GELA = [
  ['Só tem sobremesa quem contar o dia', 'O jantar passou a durar uma hora e meia. Alguém contou o dia duas vezes, para ganhar dois pudins.'],
  ['Quem acha o óculos ganha dez reais', 'O óculos passou a sumir mais. Você já sabe. Paga mesmo assim.'],
  ['Domingo ninguém tira o pijama', 'O carteiro pensou que era doença. Domingo seguinte, veio de pantufa.'],
  ['Cada um escolhe um jantar por semana', 'Segunda, panqueca. Terça, panqueca. Quarta foi a sua vez: sopa. Votaram contra.'],
  ['Gritaria só do portão para fora', 'Agora eles saem, gritam e voltam. O vizinho achou a regra mal escrita.'],
  ['Perguntas difíceis, só depois do café', '"Por que a gente morre?", às 7h12. Você apontou para a geladeira e coou o café bem devagar.']
];
QL.vida({
  id: 'casacheia', gr: 'meio', ic: '🧦', n: 'Só até o fim de semana', idade: 66, bt: 'Abrir a porta',
  d: 'Três netos vieram passar o sábado. Faz um ano que é sábado.',
  rg: 'Você se aposentou, comprou uma rede, e os netos vieram morar com você. A geladeira tem espaço para uma regra nova por ano.',
  passado: {
    jobs: ['auxiliar_administrativo', 'professor', 'motorista_onibus', 'cozinheiro', 'carteiro'], sem: /^(kd_|ol_|sn_)/,
    ano: async (a, G, h) => { if (a === 23) h.par(); if (a === 25) await h.casa(h.par()); if (a === 27) await h.filho(B.spouse()); if (a === 29) await h.filho(B.spouse()); if (a === 34) h.imovel({ name: 'Casa com quintal e varanda', value: 270000 }); if (a % 12 === 0 && a > 20) h.amigo(2); },
    pronto: async (G, h) => {
      const q = G.ql; if (!G.flags.retired) { G.flags.inssYears = Math.max(20, G.flags.inssYears || 0); if (!G.flags.salN) { G.flags.salSum = 45000; G.flags.salN = 1; } h.res(B.sys.career.retire()); } if (!(G.pension > 24000)) G.pension = 30000;
      const F = B.kids().filter(k => k.age >= 28); let pai = F[0]; if (!pai) { pai = B.newNpc({ rel: 'filho', age: 38, last: G.me.last, bond: 80 }); B.incFlag('kids'); } pai.job = pai.job || 'Comissári' + oa(pai) + ' de bordo';
      const L = B.npcs('neto').filter(x => x.age <= 11).slice(0, 3); [4, 7, 10].forEach((a, i) => { if (!L[i]) { const k = B.newNpc({ rel: 'neto', age: a, last: pai.last || G.me.last, av: B.mixAv(pai.av, null), bond: 70 }); k.parentId = pai.id; L.push(k); } }); L.forEach(x => { x.bond = 72; if (!x.parentId) x.parentId = pai.id; }); L.sort((x, y) => x.age - y.age);
      q.nt = L.map(x => x.id); q.pai = pai.id; q.rg = []; if (!G.home) h.imovel({ name: 'Casa com quintal e varanda', value: 270000, mudo: 1 });
      G.money = Math.max(9000, Math.min(G.money, 90000)); G.me.hap = 64; G.me.hea = Math.max(G.me.hea, 68);
      B.log(`${n(pai)} deixou os três na porta com uma mochila cada. "É só até o fim de semana, prometo." A mochila tinha roupa de inverno. Era outubro.`, 'big');
    }
  },
  abre: G => {
    const L = G.ql.nt.map(id), pai = id(G.ql.pai);
    QL.capitulo(QL.def('casacheia'), `${n(L[2])}, de ${L[2].age}, já escolheu o quarto. ${n(L[1])}, de ${L[1].age}, quer saber a senha de tudo. ${n(L[0])}, de ${L[0].age}, trouxe uma meia só. ${n(pai)} arrumou um trabalho que viaja e liga todo dia às oito. A rede que você comprou está com três crianças dentro.`, [
      { t: 'Comprar mais uma rede', fx: () => { B.money(-B.price(250)); L.forEach(x => B.bond(x, 6)); B.stat('hap', 5); return 'Agora são duas redes, com três crianças numa e um cachorro que ninguém conhece na outra.'; } },
      { t: 'Escrever as regras na geladeira', fx: () => { G.ql.rg.push(0); B.bond(L[2], 3); return `Regra número um: "${GELA[0][0]}". ${GELA[0][1]}`; } },
      { t: 'Deitar no chão da sala e esperar', fx: () => { L.forEach(x => B.bond(x, 4)); B.stat('hap', 7); return 'Em dois minutos, estavam os três deitados do seu lado, olhando para o teto. "O que a gente está vendo?" "Nada." "Legal."'; } }
    ]);
  },
  ano: G => {
    const q = G.ql, L = (q.nt || []).map(id).filter(mor), cr = L.filter(x => x.age < 18);
    for (const x of L) if (x.age === 18 && !(q.sai || []).includes(x.id)) { q.sai = (q.sai || []).concat(x.id); B.stat('hap', 4); B.log(`${n(x)} fez 18 e saiu de casa com a mochila com que chegou. A meia, deixou. ${cr.length ? '' : 'A casa ficou do tamanho que tinha antes, e você achou grande.'}`.trim(), 'good big'); B.memory(n(x) + ' cresceu e saiu de casa', '🧦', x.id); return; }
    if (cr.length) { B.money(-B.price(3200) * cr.length); if (B.chance(0.55)) { const x = B.pick(cr), y = B.pick(cr); B.log(fp('neto', [`${n(x)} perguntou se você já existia quando inventaram o fogo.`, `${n(x)} perdeu um dente e exigiu nota fiscal da fada.`, `Você foi à reunião da escola de ${n(x)} e sentou numa cadeira de trinta centímetros. Levantou em etapas.`, `${n(x)} ensinou você a mexer no celular. Agora o celular fala outra língua e toca samba.`, `${n(x)} e ${x === y ? 'o vizinho' : n(y)} brigaram por causa de um copo. São doze copos iguais.`, `${n(x)} chamou você de "mãe", depois de "pai", depois corrigiu para o seu nome inteiro.`.replace('de "mãe", depois de "pai"', G.me.g === 'f' ? 'de "mãe", depois de "professora"' : 'de "pai", depois de "professor"'), `Você achou, dentro do sapato, um bilhete ${de(x)}: "não pisa, tem um desenho aqui".`, `Na foto da família que ${n(x)} desenhou, você é ${B.g('o', 'a')} maior. Do tamanho da casa.`])); } }
  },
  itens: G => {
    const q = G.ql, L = (q.nt || []).map(id).filter(mor), cr = L.filter(x => x.age < 18), livres = GELA.map((g, i) => i).filter(i => !(q.rg || []).includes(i));
    return [{ h: 'Quem está em casa', r: `${cr.length} de ${L.length}` }].concat(L.map(x => ac({ av: x, t: `${n(x)}, ${B.anos(x.age)}`, s: x.age < 18 ? `Afinidade ${Math.round(x.bond)}% · uma tarde juntos` : `Afinidade ${Math.round(x.bond)}% · chamar para o almoço`, k: 'nt_' + x.id, cheio: `Afinidade ${Math.round(x.bond)}%`, fx: () => { B.bond(x, B.rand(5, 9)); B.stat('hap', 3); return fala(x.age < 18 ? fp('tarde', [`Vocês fizeram um bolo. A receita dizia "uma pitada". ${n(x)} tem uma mão grande.`, `Vocês foram pescar e não pegaram nada. ${n(x)} contou em casa que o peixe era enorme e que vocês soltaram por educação.`, `${n(x)} quis saber como era ser criança antigamente. Você disse que dava mais trabalho achar os amigos. Ficaram ${B.gpar(x, 'os dois', 'as duas')} em silêncio, com pena.`, `Vocês montaram uma cabana na sala. Você entrou com facilidade. Sair foi um projeto.`, `${n(x)} ensinou você a passar de fase. Você passou. Ninguém sabe que fase era.`, `Vocês contaram as formigas do quintal até duzentos e doze. Aí uma voltou, e foi preciso recomeçar.`, `${n(x)} cortou o seu cabelo. Você deixou. Ficou uma semana de chapéu e contou para todo mundo.`, `Vocês enterraram uma caixa com três moedas e um mapa. No dia seguinte, ninguém achava o mapa.`, `${n(x)} perguntou se dói ficar velho. Você disse que só quando chove. Ficaram olhando o céu, por via das dúvidas.`, `Vocês jogaram dominó. ${n(x)} rouba igualzinho a você. Você nunca teve tanto orgulho.`, `${n(x)} pediu para você contar uma mentira boa. Você contou uma verdade. ${B.cap(ele(x))} disse que essa era a melhor.`]) : fp('almnt', [`${n(x)} apareceu para o almoço com roupa para lavar. Tradição é tradição.`, `${n(x)} trouxe alguém para apresentar. Você contou a história da meia. ${n(x)} quis morrer.`, `${n(x)} consertou a torneira que você quebrou para ter o que ele consertar.`.replace('o que ele', 'o que ' + ele(x)), `${n(x)} abriu a geladeira, leu as regras em voz alta e não mudou nenhuma.`, `${n(x)} chegou com pressa e saiu às dez da noite, com pote.`, `${n(x)} perguntou se ainda cabia na rede. Coube. A rede é que não gostou.`, `${n(x)} trouxe um celular novo para você e ficou três horas explicando. Você já sabia. Deixou explicar.`]), '🧦', 'good', { nolog: true }); } })))
      .concat([{ h: 'Regras na geladeira', r: `${(q.rg || []).length}/${GELA.length}` }], (q.rg || []).map(i => ({ icon: '🧲', t: GELA[i][0] })), livres.length && cr.length ? [ac({ icon: '✏️', t: 'Escrever uma regra nova', s: 'Uma por ano. Elas pegam', k: 'gela', fx: async () => { const S = livres.slice(0, 3), i = await pergunta({ icon: '🧲', title: 'Regra nova da casa', text: 'A caneta falha, o ímã é de pizzaria e a autoridade é sua.' }, S.map(j => GELA[j][0])); if (i == null) { delete G.yr.acts.ql_gela; return null; } q.rg.push(S[i]); cr.forEach(x => B.bond(x, 4)); B.stat('hap', 4); return fala(GELA[S[i]][1], '🧲', 'good'); } })] : []);
  },
  chama: G => { const c = (G.ql.nt || []).map(id).filter(x => mor(x) && x.age < 18).length; return c ? `${c} em casa, e é só até domingo` : 'A casa ficou grande'; },
  st: [
    { t: 'Ver um dos três fazer 18 anos', ok: G => (G.ql.nt || []).map(id).some(x => mor(x) && x.age >= 18), pr: G => { const m = Math.max(0, ...(G.ql.nt || []).map(id).filter(mor).map(x => x.age)); return prog(m, 18, `O mais velho tem ${m}`); } },
    { t: 'Encher a geladeira: 6 regras da casa', ok: G => (G.ql.rg || []).length >= GELA.length, pr: G => prog((G.ql.rg || []).length, GELA.length, `${(G.ql.rg || []).length} de ${GELA.length}`) },
    { t: 'Fazer 85 anos com os três por perto (afinidade 80)', ok: G => { const L = (G.ql.nt || []).map(id).filter(mor); return G.me.age >= 85 && L.length === 3 && L.every(x => x.bond >= 80); }, pr: G => { const L = (G.ql.nt || []).map(id).filter(mor), c = L.filter(x => x.bond >= 80).length; return prog(G.me.age - 66 + c * 3, 28, `${c} de 3 com afinidade 80, faltam ${B.anos(Math.max(0, 85 - G.me.age))}`); } }
  ]
});
})();
