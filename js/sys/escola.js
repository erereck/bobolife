/* BoboLife — vida escolar com gente de verdade, 6 a 17 anos (prefixo es_, estado G.es):
   professores com nome, apelido e mania em cada etapa (e ecos anos depois), trio de colegas, grêmio ligado ao k_gremio,
   padrinho de formatura, a turma comentando as festas e excursões que já existem e a tela "Minha turma" em Carreira */
'use strict';
(function () {
const B = window.B;

// ---------- estado (criado sob demanda; save antigo não tem a chave) ----------
const st = () => {
  const G = B.G;
  if (!G.es || typeof G.es !== 'object') G.es = {};
  const s = G.es;
  if (!Array.isArray(s.old)) s.old = [];
  if (!Array.isArray(s.trio)) s.trio = [];
  return s;
};
const E = () => B.G.edu || {};
const ok = (t, icon) => ({ t, c: 'good', icon });
const R = (a, b) => B.rand(a, b);
const emEscola = () => ['fund', 'medio'].includes(E().stage);
const br = () => B.G.country === 'BR';
const priv = () => !!E().private;
const anoN = () => (E().year || 0) + 1;
const idade = () => B.G.me.age;
const fund1 = () => E().stage === 'fund' && (E().year || 0) <= 4;
const etapa = () => (E().stage === 'medio' ? 'medio' : fund1() ? 'fund1' : 'fund2');
// realeza estuda com preceptor no palácio, a menos que tenha escolhido a escola pública da cidade (ry_colegio)
const palacio = () => !!B.G.royal && !st().pub;
const ativo = () => emEscola() && !B.G.prison && !B.away();
const naEscola = () => ativo() && !palacio();
const lanche = () => (br() ? B.pick(['um salgado', 'uma coxinha', 'um pão de queijo']) : 'um lanche');
const gx = (v, g) => (Array.isArray(v) ? v[g === 'f' && v.length > 1 ? 1 : 0] : v);

// frase ainda não usada nesta vida, entre as que valem agora (mesmo registro do B.freshPick: G.wtx)
const T = (t, c) => ({ t, c });
const fresh = (k, L, ...a) => {
  const G = B.G, okI = [];
  L.forEach((l, i) => { if (l && (!l.c || l.c(...a))) okI.push(i); });
  if (!okI.length) return null;
  const w = G.wtx && typeof G.wtx === 'object' ? G.wtx : (G.wtx = {});
  if (!Array.isArray(w[k])) w[k] = [];
  let pool = okI.filter(i => !w[k].includes(i));
  if (!pool.length) { w[k] = w[k].filter(i => !okI.includes(i)); pool = okI; }
  const i = B.fresco ? B.fresco('es_' + k, pool) : B.pick(pool); w[k].push(i);
  return L[i].t(...a);
};

// ---------- professores (só nomes em G.es, sem NPC) ----------
// papéis: tia (1º ao 5º ano), port, mat, hum, ef, coord e pre (preceptor da realeza)
const TIT = { tia: ['Tio', 'Tia'], port: ['Professor', 'Professora'], mat: ['Professor', 'Professora'], hum: ['Professor', 'Professora'], ef: ['Professor', 'Professora'], coord: ['Coordenador', 'Coordenadora'], pre: ['Preceptor', 'Preceptora'] };
const AREA = { tia: ['Professor da turma', 'Professora da turma'], port: 'Português e redação', mat: 'Matemática', hum: 'História', ef: 'Educação Física', coord: 'Coordenação', pre: 'Etiqueta, latim e esgrima' };
const FEM = { tia: 0.85, port: 0.7, mat: 0.5, hum: 0.5, ef: 0.35, coord: 0.75, pre: 0.5 };
const ICON = { tia: '🍎', port: '📝', mat: '📐', hum: '🗺️', ef: '🏐', coord: '🗂️', pre: '🎩' };
const NOMES_BR = {
  f: ['Neide', 'Cida', 'Marlene', 'Rosângela', 'Sueli', 'Lúcia', 'Vera', 'Edna', 'Fátima', 'Socorro', 'Ivone', 'Selma', 'Telma', 'Zuleide', 'Solange', 'Gorete', 'Rosimeire', 'Marisete', 'Vanusa', 'Celeste', 'Cleonice', 'Dalva'],
  m: ['Jailson', 'Valdir', 'Gerson', 'Ademar', 'Wagner', 'Dagoberto', 'Edivaldo', 'Reginaldo', 'Josué', 'Clodoaldo', 'Nivaldo', 'Arlindo', 'Celso', 'Toninho', 'Juvenal']
};
const NOMES_RY = { f: ['Filomena', 'Hortênsia', 'Leopoldina', 'Genoveva', 'Clotilde'], m: ['Ambrósio', 'Leopoldo', 'Bonifácio', 'Fulgêncio', 'Teodoro'] };
const tt = x => x.t || gx(TIT[x.r] || TIT.port, x.g);
const nomeT = x => `${tt(x)} ${x.n}`;
const xo = x => (x.g === 'f' ? 'a' : 'o');
// "a professora Neide", "o tio Jailson"; Dona e Seu ficam com maiúscula ("a Dona Cida")
const oN = x => `${xo(x)} ${/^(Dona|Seu)$/.test(tt(x)) ? tt(x) : tt(x).toLowerCase()} ${x.n}`;
const ON = x => B.cap(oN(x));
const ele = x => (x.g === 'f' ? 'ela' : 'ele');
const Ele = x => B.cap(ele(x));
const sor = () => B.pick(['de canto de olho', 'sem sorrir', 'com um suspiro de quem já viu de tudo']);
const aviso = () => B.pick(['a quadra vai ser pintada de novo', 'o bebedouro do pátio foi trocado', 'a fila da cantina agora tem faixa no chão', priv() ? 'a mensalidade vai ter reajuste, "com carinho"' : br() ? 'a merenda de quinta vai ser macarronada' : 'o almoço de quinta mudou de cardápio']);

// mania de cada professor: apelido da turma, texto do menu e a frase da primeira aparição
const MANIA = {
  tia: [
    { ap: 'Carimbo', m: 'carimba um sapinho em todo caderno caprichado', t: x => `${ON(x)} carimbou um sapinho no seu caderno. Você mostrou o sapinho pra família inteira, e ele virou assunto do jantar.` },
    { ap: 'Estrelinha', m: 'dá estrelinha dourada até pra quem errou', t: x => `${ON(x)} deu estrelinha dourada pra turma inteira, inclusive pro menino que comeu a cola. Você se sentiu especial mesmo assim.` },
    { ap: 'Rádio', m: 'tem uma musiquinha pra tudo, até pra fila do banheiro', t: x => `${ON(x)} inventou uma música pra lavar as mãos, outra pra guardar o estojo e outra pra fazer silêncio. A do silêncio nunca funcionou.` },
    { ap: 'Meu Anjo', m: 'chama todo mundo de "meu anjo", até o diretor', t: x => `${ON(x)} te chamou de "meu anjo" logo depois de te mandar pro cantinho do pensamento. Você ficou sem saber se estava encrencad${B.o()}.` },
    { ap: 'Pote de Sorvete', m: 'guarda as borrachas confiscadas num pote de sorvete', t: x => `Sua borracha cheirosa de morango foi parar no pote de sorvete d${oN(x)}. Dizem que lá dentro tem borracha de 1998.` }
  ],
  port: [
    { ap: 'Caneta Vermelha', m: 'devolve redação com mais tinta vermelha que azul', t: x => `${ON(x)} devolveu sua redação com mais tinta vermelha que azul. No fim, um "Bom!" pequenininho que você vai guardar pra sempre.` },
    { ap: 'Vírgula', m: 'põe vírgula em tudo, até no recado da porta', t: x => `${ON(x)} acrescentou sete vírgulas na sua redação de dez linhas. Você leu de novo e, sinceramente, ficou melhor.` },
    { ap: ['Corretor Automático', 'Corretora Automática'], m: 'corrige a gramática até no grupo da turma', t: x => `${ON(x)} corrigiu sua mensagem no grupo da turma: "vc vai na aula amanhã?" virou "Você vai à aula amanhã?", com uma carinha triste no final.` },
    { ap: 'Biblioteca', m: 'indica um livro de 400 páginas por semana', t: x => `${ON(x)} passou um livro de 400 páginas pra ler em duas semanas. A turma inteira achou o resumo em vídeo na mesma noite. ${Ele(x)} também achou.` }
  ],
  mat: [
    { ap: 'É Simples', m: 'diz "é simples" antes de cada conta impossível', t: x => `${ON(x)} encheu o quadro com uma conta só e disse "é simples". A turma concordou em silêncio, por medo.` },
    { ap: 'Melancia', m: 'só passa problema com melancia', t: x => `Você perguntou pra que serve aquilo na vida real. ${ON(x)} respondeu com um problema sobre quantas melancias cabem num ônibus. Você não perguntou de novo.` },
    { ap: 'Prova Surpresa', m: 'adora uma prova surpresa', t: x => `${ON(x)} deu prova surpresa de novo. A surpresa, como sempre, foi a sua nota.` },
    { ap: 'Apagador', m: 'acorda quem cochila batendo o apagador na mesa', t: x => `Você cochilou na aula e acordou com ${oN(x)} batendo o apagador na sua mesa. Subiu uma nuvem de giz e você passou o resto do dia grisalh${B.o()}.` }
  ],
  hum: [
    { ap: 'Novela', m: 'conta História como se fosse capítulo de novela', t: x => `${ON(x)} contou a Revolução Francesa como se fosse fofoca de novela. Foi a única aula do ano em que ninguém pediu pra ir ao banheiro.` },
    { ap: 'Mapa-Múndi', m: 'passa mapa pra pintar até no Ensino Médio', t: x => `${ON(x)} passou um mapa pra pintar. No Ensino Médio. Você pintou com o capricho de quem nunca vai admitir que gostou.` },
    { ap: ['Advogado do Diabo', 'Advogada do Diabo'], m: 'transforma qualquer aula em debate', t: x => `${ON(x)} propôs um debate e a sala virou tribunal. Você começou de um lado, terminou do outro e ganhou ponto pela "evolução".` }
  ],
  ef: [
    { ap: 'Queimada', m: 'promete vôlei e dá queimada', t: x => `${ON(x)} prometeu vôlei e deu queimada, pela ${R(3, 9)}ª vez no mês. Você foi eliminad${B.o()} logo de cara e ${ele(x)} chamou isso de "conteúdo".` },
    { ap: 'Apito', m: 'não tira o apito do pescoço nem na fila do lanche', t: x => `${ON(x)} apitou pra turma fazer fila, apitou pra turma sentar e apitou quando o sinal tocou. O sinal perdeu.` },
    { ap: 'Polichinelo', m: 'resolve qualquer bagunça com 20 polichinelos', t: x => `A turma fez bagunça e ${oN(x)} mandou todo mundo pagar 20 polichinelos. Você pagou 14 e jurou que foram 20.` },
    { ap: 'Cone', m: 'monta circuito com cone, bambolê e corda pra tudo', t: x => `${ON(x)} montou um circuito com cone, bambolê e corda. Você tropeçou no primeiro cone e terminou o resto por puro orgulho.` }
  ],
  coord: [
    { ap: 'Olho de Águia', m: 'aparece do nada atrás de quem está aprontando', t: x => `Você ia correr no corredor e ${oN(x)} apareceu do nada: "Aqui a gente anda." Ninguém sabe de onde ${ele(x)} sai.` },
    { ap: 'Rádio Corredor', m: 'sabe da fofoca antes de a fofoca existir', t: x => `${ON(x)} chamou sua turma pra conversar sobre uma briga que ainda nem tinha acontecido. Aconteceu no dia seguinte, do jeitinho que ${ele(x)} disse.` },
    { ap: 'Formulário', m: 'tem um formulário pra cada situação', t: x => `Você foi chamad${B.o()} na coordenação e ${oN(x)} já estava com o formulário pronto. Tinha até um campo para "motivo do motivo".` },
    { ap: 'Alto-Falante', m: 'faz anúncio no alto-falante até pra avisar que vai ter anúncio', t: x => `${ON(x)} usou o alto-falante pra avisar que ${aviso()}. Ninguém pediu. Ninguém discutiu.` }
  ],
  pre: [
    { ap: 'Sete Garfos', a: 'Etiqueta', m: 'ensina etiqueta com os sete garfos da mesa real', t: x => `${ON(x)} passou a tarde explicando pra que serve cada um dos sete garfos da mesa real. Você continua achando que pastel se come com a mão.` },
    { ap: 'Florete', a: 'Esgrima', m: 'dá aula de esgrima pelos corredores do palácio', t: x => `A aula de esgrima com ${oN(x)} terminou com um vaso antigo a menos e um pedido formal de desculpas ao vaso.` },
    { ap: 'Árvore Genealógica', a: 'Latim e história da família', m: 'recita a árvore genealógica até o 14º bisavô', t: x => `${ON(x)} recitou a árvore genealógica da família até o 14º bisavô. Você dormiu no sexto e sonhou com o sétimo.` },
    { ap: 'Um-Dois-Três', a: 'Dança de salão', m: 'conta o passo da valsa até dormindo', t: x => `Aula de valsa no salão nobre: ${oN(x)} contou "um, dois, três" por duas horas. Você ainda pisa no pé de alguém no "dois".` }
  ]
};
const maniaOf = x => { const L = MANIA[x.r]; return L ? L[Math.min(L.length - 1, Math.max(0, x.mi || 0))] : null; };
const apOf = x => { if (x.ap) return x.ap; const m = maniaOf(x); return m ? gx(m.ap, x.g) : '—'; };

// frases de cada papel (além da mania); c = só valem nessa situação
const GERAL = {
  tia: [
    T(x => `${ON(x)} mandou um bilhete na agenda: "Conversa muito durante a aula." Você entregou a agenda em casa com a cara mais inocente do mundo.`),
    T(x => `Na chamada, ${oN(x)} errou seu nome pela quarta vez no ano. Você já atende pelos dois.`),
    T(x => `Dia do Brinquedo: ${oN(x)} deixou cada um levar um brinquedo. O seu foi o mais disputado da sala e voltou pra casa sem uma roda.`),
    T(x => `Dia de caligrafia: ${oN(x)} pediu letra caprichada. A sua saiu tão inclinada que parecia estar fugindo do caderno.`)
  ],
  port: [
    T(x => `Você mandou "kkkkkkk" no grupo da turma. ${ON(x)} respondeu com um áudio de quatro minutos explicando que "kkk" não é palavra, é ${B.pick(['um sintoma', 'um desabafo', 'um pedido de socorro'])}.`),
    T(x => `Na redação, você escreveu "mais melhor". ${ON(x)} riscou em vermelho e escreveu do lado: "Mais, não. Só melhor."`),
    T(x => `${ON(x)} deu um tema de redação de treino pro ENEM. Você escreveu 30 linhas e só percebeu na última que tinha fugido do tema.`, () => br() && E().stage === 'medio'),
    T(x => `${ON(x)} pediu um poema sobre o outono. Você escreveu oito versos rimando "folha" com "bolha". Tirou 7 pela coragem.`)
  ],
  mat: [
    T(x => `${ON(x)} te chamou ao quadro. Você acertou a conta pelo caminho errado e ganhou meio ponto por criatividade.`),
    T(x => `${ON(x)} escreveu "x" no quadro e metade da turma desistiu ali mesmo. Você resistiu até o "y".`),
    T(x => `${ON(x)} devolveu a prova com um "quase!" escrito do lado da sua resposta, que era 3 quando devia ser 300.`)
  ],
  hum: [
    T(x => `${ON(x)} levou a turma pro pátio pra "sentir a Geografia". Choveu. Vocês sentiram.`),
    T(x => `${ON(x)} pediu uma linha do tempo da sua família. A sua ficou com três bisavós e um tio que ninguém sabe de onde veio.`)
  ],
  ef: [
    T(x => `No pique-bandeira, você foi ${B.g('o primeiro a ser pego', 'a primeira a ser pega')}. ${ON(x)} disse que você "chamou a marcação". Você aceitou como elogio.`),
    T(x => `Teste de abdominais: ${oN(x)} contou até 30, você parou no 12 e jurou que foram 31.`),
    T(x => `${ON(x)} liberou a quadra no último tempo e foi corrigir prova na sombra. Melhor aula do ano, segundo a turma.`, () => E().stage === 'medio'),
    T(x => `Dia de corrida no pátio: ${oN(x)} cronometrou todo mundo com o celular e perdeu o seu tempo. Você declarou recorde pessoal.`)
  ],
  coord: [
    T(x => `${ON(x)} passou na sala pra avisar que ia ter Dia do Brinquedo. A turma comemorou como gol de final.`, () => fund1()),
    T(x => `${ON(x)} confiscou sua figurinha brilhante e prometeu devolver no fim do ano. Você está contando os dias.`, () => fund1()),
    T(x => { st().bone = 1; return `Do nada, ${oN(x)} apareceu atrás de você no corredor: "Você é ${B.g('o', 'a')} do boné?" Você era. ${Ele(x)} não explicou como sabia, só anotou alguma coisa e sumiu.`; }, () => !fund1()),
    T(x => `${ON(x)} entrou na sala sem bater e perguntou quem tinha pichado o banheiro. Ninguém falou, mas ${ele(x)} olhou pra você três segundos a mais.`, () => !fund1()),
    T(x => `Você estava pensando em matar aula quando ${oN(x)} surgiu atrás do bebedouro. Você voltou pra sala sem nem tentar.`, () => !fund1())
  ],
  pre: [
    T(x => `${ON(x)} descobriu que você colou na prova de latim usando a tapeçaria do corredor. Ninguém sabia que a tapeçaria tinha as respostas.`),
    T(x => `Aula de postura: ${oN(x)} te fez andar com três livros na cabeça. Você chegou ao fim do salão com dois livros e muita dignidade.`),
    T(x => `${ON(x)} cancelou a aula de francês porque o mordomo precisava da sala. Você comemorou em francês, do jeito que deu.`)
  ]
};
// linha de um professor: a primeira aparição usa a mania dele; depois, frases do papel, sem repetir
const linhaProf = x => {
  const m = maniaOf(x);
  if (m && !x.sig) { x.sig = 1; return m.t(x); }
  return fresh('es_l_' + x.r + '_' + ((st().staff && st().staff.k) || ''), GERAL[x.r] || [], x) || (m ? m.t(x) : null);
};

const novoProf = (r, usados, semMi) => {
  const G = B.G, g = B.chance(FEM[r] || 0.5) ? 'f' : 'm';
  const pool = r === 'pre' ? NOMES_RY : br() ? NOMES_BR : null;
  const tomados = B.takenNames ? B.takenNames() : new Set();
  let n = null;
  for (let i = 0; i < 12 && !n; i++) { const c = pool ? B.pick(pool[g]) : B.firstName(g, G.country); if (!usados.has(c) && !tomados.has(c)) n = c; }
  if (!n) n = pool ? B.pick(pool[g]) : B.firstName(g, G.country);
  const L = MANIA[r] || [], livres = L.map((_, i) => i).filter(i => !(semMi || []).includes(i));
  return { r, n, g, mi: livres.length ? B.pick(livres) : 0 };
};
// a professora do 1º ano é quem o school.js anunciou no primeiro dia de aula ("Quem vai te dar aula é Dona Cida.")
const primeiroDia = G => {
  const blk = G.log && G.log[G.log.length - 1];
  if (!blk || blk.age !== G.me.age) return null;
  for (const it of blk.items) {
    const m = /Quem vai te dar aula é (Dona|Seu|Tia|Tio|Professora|Professor) ([^.!]+)[.!]/.exec(String(it.t || ''));
    if (m) return { r: 'tia', n: m[2].trim(), g: /^(Dona|Tia|Professora)$/.test(m[1]) ? 'f' : 'm', t: m[1], mi: R(0, MANIA.tia.length - 1) };
  }
  return null;
};
const ROSTER = { fund1: () => ['tia', 'ef', 'coord'], fund2: () => [B.pick(['port', 'mat']), 'ef', 'coord'], medio: () => [B.pick(['port', 'mat', 'hum']), 'ef', 'coord'], pal: () => ['pre', 'pre'] };
const staffL = () => { const s = st().staff; return s && Array.isArray(s.L) ? s.L : []; };
const staffOf = r => staffL().find(x => x.r === r) || null;
const materia = () => staffL().find(x => !['ef', 'coord'].includes(x.r)) || null;
const ensureStaff = G => {
  const s = st(), k = palacio() ? 'pal' : etapa(), cur = s.staff, sc = E().school || '';
  if (cur && cur.k === k && Array.isArray(cur.L) && (k === 'pal' || cur.sc === sc)) return cur;
  // nome novo não repete professor de etapa anterior (só a coordenação pode continuar)
  const usados = new Set(s.old.map(o => o.n).concat(trio().map(p => p.first))), L = [];
  for (const r of ROSTER[k]()) {
    // a coordenação continua a mesma enquanto a escola for a mesma
    const velho = r === 'coord' && cur && Array.isArray(cur.L) && cur.sc === sc ? cur.L.find(x => x.r === 'coord') : null;
    if (velho) { L.push(velho); continue; }
    const x = (r === 'tia' && primeiroDia(G)) || novoProf(r, usados, L.filter(y => y.r === r).map(y => y.mi));
    usados.add(x.n); L.push(x);
    s.old.push({ r: x.r, n: x.n, g: x.g, mi: x.mi, t: x.t, k });
  }
  s.old = s.old.slice(-12);
  s.staff = { k, sc, L };
  return s.staff;
};

// ---------- trio de colegas (amigos da mesma idade; se faltar, colegas novos entram como amigos) ----------
const FORA = ['inimigo', 'ex', 'excon', 'conjuge', 'noivo', 'sogro', 'filho', 'neto', 'mae', 'pai', 'chefe'];
const mudou = p => !!((B.G.am && B.G.am.lg && B.G.am.lg[p.id]) || (p.mudou && B.G.year - p.mudou < 9)); // foi morar em outra cidade (turma de amizades.js): não divide mais a sala
const trio = () => st().trio.map(id => B.G.npcs.find(p => p.id === id)).filter(p => p && p.alive && !FORA.includes(p.rel) && !mudou(p));
// s.ex: quem ficou na escola antiga (continua amigo, mas não volta pra turma)
const fillTrio = G => {
  const s = st(), live = trio(), ex = Array.isArray(s.ex) ? s.ex : [];
  const cand = B.friends().filter(p => !live.includes(p) && !mudou(p) && Math.abs(p.age - G.me.age) <= 1 && !ex.includes(p.id));
  while (live.length < 2 && cand.length) live.push(cand.splice(R(0, cand.length - 1), 1)[0]);
  // colega novo: nome que não seja de professor da etapa nem da família
  const prof = new Set(staffL().map(x => x.n));
  while (live.length < 2) {
    const g = B.chance(0.5) ? 'm' : 'f';
    let n = B.freshName(g, G.country);
    for (let i = 0; i < 8 && (prof.has(n) || live.some(p => p.first === n)); i++) n = B.freshName(g, G.country);
    live.push(B.newNpc({ rel: 'amigo', g, first: n, age: Math.max(6, G.me.age + R(-1, 0)), bond: R(52, 66) }));
  }
  s.trio = live.map(p => p.id);
};
const par = () => { const t = trio(); if (t.length < 2) return null; const a = B.pick(t); return { a, b: t.find(p => p !== a) }; };
const F = p => B.first(p);
const pE = p => B.gp(p, 'ele', 'ela');
const PE = p => B.cap(pE(p));
const pO = p => B.gp(p, 'o', 'a');
const bondTxt = p => { const b = p.bond ?? 50; return b >= 75 ? 'vocês são inseparáveis' : b >= 55 ? 'amizade de pátio' : b >= 35 ? 'bom dia e mais nada' : 'sem clima nenhum'; };

// ciclo do ano: professores e trio são preparados depois da progressão da escola (school.js, 30) e antes dos eventos (90)
B.on('year', G => {
  if (!emEscola()) return;
  const s = st();
  if (G.prison) { s.preso = 1; return; }
  if (B.away()) return;
  const k0 = s.staff && s.staff.k, sc0 = s.staff && s.staff.sc;
  ensureStaff(G);
  if (palacio()) return;
  const antes = trio();
  // transferência de escola (particular ↔ pública): professores e turma novos; o trio antigo continua amigo
  if (sc0 && k0 !== 'pal' && sc0 !== s.staff.sc && antes.length >= 2) {
    s.ex = (Array.isArray(s.ex) ? s.ex : []).concat(antes.map(p => p.id)).slice(-6);
    s.trio = []; s.preso = 0; fillTrio(G);
    const n = trio();
    if (n.length) B.log(B.freshPick('es_troca', [`Escola nova, turma nova: ${F(antes[0])} e ${F(antes[1])} ficaram na escola antiga e prometeram não sumir. Na sala nova, quem sentou do seu lado foi ${F(n[0])}.`, `Escola nova: outro portão, outro sinal, outra cantina. ${F(antes[0])} e ${F(antes[1])} ficaram na antiga. No recreio, ${F(n[0])} chegou para o lado e abriu espaço no banco.`, `Na escola nova, você guardou dois lugares por costume, o de ${F(antes[0])} e o de ${F(antes[1])}, que ficaram na antiga. Quem sentou num deles foi ${F(n[0])}.`, `Você mudou de escola. ${F(antes[0])} e ${F(antes[1])} ficaram, e a despedida durou o recreio inteiro. Na sala nova, ${F(n[0])} perguntou se você tinha borracha. Você tinha.`]));
    return;
  }
  fillTrio(G);
  const t = trio();
  if (s.preso) {
    s.preso = 0;
    if (t.length >= 2) B.log(`De volta à escola depois da internação: ${F(t[0])} guardou sua carteira e ${F(t[1])} fingiu que nada tinha acontecido. Melhor recepção possível.`, 'good');
    return;
  }
  // troca de etapa: às vezes alguém do trio vai pra outra sala e entra gente nova
  if (k0 && k0 !== 'pal' && k0 !== s.staff.k && antes.length >= 2 && B.chance(0.35)) {
    const sai = B.pick(antes);
    s.trio = s.trio.filter(id => id !== sai.id);
    fillTrio(G);
    const novo = trio().find(p => p !== sai && !antes.includes(p));
    if (novo) B.log(`Troca de turma no ${anoN()}º ano${E().stage === 'medio' ? ' do Ensino Médio' : ''}: ${F(sai)} foi para a outra sala. Vocês prometeram ${B.gpar(sai, 'almoçar juntos', 'almoçar juntas')} todo dia, e ${F(novo)} ocupou a carteira vaga do seu lado.`);
  }
}, 40);

// ---------- eventos com professores (no máximo um por ano, só no diário) ----------
const capS = { cd: 1, tema: 'es_staff', tcd: 1, max: 10 };
B.ev(B.evCap({
  id: 'es_prof', min: 6, max: 17, p: 0.16, icon: '📚', cond: () => naEscola(),
  setup: () => { const x = materia(); return x ? { x } : null; },
  fx: (G, c) => linhaProf(c.x)
}, capS));
B.ev(B.evCap({
  id: 'es_prof_ef', min: 6, max: 17, p: 0.11, icon: '🏐', cond: () => naEscola(),
  setup: () => { const x = staffOf('ef'); return x ? { x } : null; },
  fx: (G, c) => { B.stat('hea', R(0, 1)); return linhaProf(c.x); }
}, capS));
B.ev(B.evCap({
  id: 'es_coord', min: 6, max: 17, p: 0.08, icon: '🗂️', cond: () => naEscola(),
  setup: () => { const x = staffOf('coord'); return x ? { x } : null; },
  fx: (G, c) => { B.stat('karma', R(-1, 1)); return linhaProf(c.x); }
}, capS));
B.ev(B.evCap({
  id: 'es_preceptor', min: 6, max: 17, p: 0.22, icon: '🎩', cond: () => ativo() && palacio(),
  setup: () => { const L = staffL().filter(x => x.r === 'pre'); return L.length ? { x: B.pick(L) } : null; },
  fx: (G, c) => { B.stat('int', R(0, 1)); return linhaProf(c.x); }
}, capS));

// ---------- trio de colegas (no máximo um por ano, só no diário) ----------
const capT = max => ({ cd: 1, tema: 'es_trio', tcd: 1, max });
B.ev(B.evCap({
  id: 'es_trio_recreio', min: 6, max: 10, p: 0.1, icon: '🧃', cond: () => naEscola() && fund1(),
  setup: () => par(),
  fx: (G, c) => { const { a, b } = c; B.bond(a, 2); B.bond(b, 2); B.stat('hap', 1); return fresh('es_recreio', [
    T(() => `No recreio, você, ${F(a)} e ${F(b)} fundaram um clube secreto com senha. A senha era "senha". Ninguém nunca descobriu.`),
    T(() => `${F(a)} propôs uma troca: o seu biscoito recheado pela maçã ${B.gp(a, 'dele', 'dela')}. Você topou. ${F(b)} chamou de "o pior negócio do século".`),
    T(() => `Você, ${F(a)} e ${F(b)} passaram o recreio cavando um buraco no parquinho "até ${br() ? 'o Japão' : 'o outro lado do mundo'}". Chegaram a uns quinze centímetros.`),
    T(() => `${F(a)} jurou que viu um fantasma no banheiro do segundo andar. ${F(b)} jurou que era o zelador. Você não usou aquele banheiro pelo resto do ano.`)
  ]); }
}, capT(4)));
B.ev(B.evCap({
  id: 'es_trio_trabalho', min: 6, max: 17, p: 0.12, icon: '🖍️', cond: () => naEscola(),
  setup: () => par(),
  fx: (G, c) => {
    const { a, b } = c, med = E().stage === 'medio';
    if (med) { B.stat('int', 1); E().grade = B.clamp((E().grade ?? 50) + R(0, 3)); } else { B.bond(a, 2); B.bond(b, -1); }
    return fresh('es_trabalho', [
      T(() => `Cartaz sobre a Amazônia: ${F(a)} pintou a floresta, você recortou os bichos e ${F(b)} escreveu o nome do grupo em letra bonita, lá em cima. A nota veio igual pra todo mundo.`, () => !med),
      T(() => `Maquete do vulcão em grupo: ${F(a)} fez a montanha, você fez a lava com corante e ${F(b)} ficou de levar o bicarbonato e levou só a ideia. O vulcão entrou em erupção mesmo assim, e ${pE(b)} tirou o mesmo 10.`, () => !med),
      T(() => `No cartaz sobre o Pantanal, ${F(b)} fez a parte mais difícil: escreveu "FIM". Você e ${F(a)} fizeram todo o resto. A nota foi igual. Injusto e perfeito.`, () => !med),
      T(() => `Trabalho sobre o sistema solar: ${F(a)} fez os planetas de isopor, você pintou e ${F(b)} esqueceu Saturno no ônibus. Vocês apresentaram com um planeta a menos e chamaram de "atualização científica".`, () => !med && idade() >= 10),
      T(() => `Seminário de Filosofia: ${F(a)} leu o texto na véspera, você leu o resumo e ${F(b)} trocou a fonte da capa. Tiraram 8, e ${F(b)} já pediu pra tirar foto da nota.`, () => med),
      T(() => `Apresentação de Sociologia: ${F(a)} fez os slides, você falou oito minutos sem olhar a cola e ${F(b)} ficou só passando os slides. Errou dois.`, () => med),
      T(() => `Trabalho de Biologia: ${F(a)} foi ao laboratório, ${F(b)} digitou e você ficou com a parte que todo mundo esquece, as referências. Ninguém lembrou de você nos agradecimentos.`, () => med)
    ]);
  }
}, capT(6)));
const APELIDOS = [['Trio Pastel de Vento'], ['Turma da Mochila Quebrada'], ['Os Três Entortados', 'As Três Entortadas'], ['Os Inseparáveis do Bebedouro', 'As Inseparáveis do Bebedouro'], ['Cabeçudos do Fundão', 'Cabeçudas do Fundão'], ['Trio Biscoito Quebrado']];
B.ev(B.evCap({
  id: 'es_trio_apelido', min: 8, max: 17, p: 0.06, icon: '🏷️', cond: () => naEscola() && !st().ap,
  setup: () => par(),
  fx: (G, c) => {
    const { a, b } = c, fem = G.me.g === 'f' && a.g === 'f' && b.g === 'f';
    const ap = gx(B.pick(APELIDOS.filter(x => br() || x[0] !== 'Trio Pastel de Vento')), fem ? 'f' : 'm');
    st().ap = ap; B.stat('hap', 2);
    return `A turma inteira começou a chamar vocês de "${ap}". Ninguém lembra quem começou. ${F(a)} acha que foi você. Você acha que foi ${F(b)}.`;
  }
}, capT(1)));
B.ev(B.evCap({
  id: 'es_trio_falta', min: 6, max: 17, p: 0.06, icon: '🤒', cond: () => naEscola(),
  setup: () => par(),
  fx: (G, c) => { const { a, b } = c; B.bond(a, 4); return fresh('es_falta', [
    T(() => `${F(a)} faltou dois dias com atestado de "dor de barriga" e voltou com cara de quem estava ótim${pO(a)}. Você passou a matéria toda pro caderno ${B.gp(a, 'dele', 'dela')}, e agora ${pE(a)} te deve ${lanche()}.`),
    T(() => `Você faltou com febre e ${F(a)} levou o dever de casa até a sua porta, com um bilhete: "melhora logo, a aula está chata sem você". ${F(b)} mandou só um "?".`, () => idade() >= 8),
    T(() => `${F(a)} faltou na semana da prova e você virou ${B.g('professor particular', 'professora particular')} no intervalo, com desenho e tudo. ${PE(a)} passou e te chamou de gênio na frente da turma.`)
  ]); }
}, capT(4)));
B.ev(B.evCap({
  id: 'es_trio_briga', min: 7, max: 17, p: 0.05, icon: '🍫', cond: () => naEscola(),
  setup: () => par(),
  fx: (G, c) => { const { a, b } = c; B.bond(a, 5); B.stat('hap', 1); return fresh('es_briga', [
    T(() => `Você e ${F(a)} brigaram por causa do último biscoito do pacote. Três dias sem se falar. No quarto, ${pE(a)} mandou um bilhete dobrado: "amigos de novo? ( ) sim ( ) não". Você marcou as duas.`, () => idade() <= 12),
    T(() => `Você e ${F(a)} brigaram por causa da última bolacha de chocolate. Três dias sem se falar. No quarto, ${pE(a)} mandou um meme com a legenda "pede desculpa ou não?". Você pediu. ${PE(a)} respondeu com outro meme.`, () => idade() >= 12),
    T(() => `${F(a)} e ${F(b)} brigaram feio por causa de um jogo e você passou uma semana levando recado entre as duas carteiras. A paz foi assinada com um lanche dividido em três.`)
  ]); }
}, capT(4)));

// ---------- a turma nas festas, excursões e competições que já existem (sem repetir o evento: só o eco no diário) ----------
// roda depois dos eventos do ano (90): se um destes eventos aconteceu agora, o trio e os professores entram na lembrança
const quem = () => { const x = materia() || staffOf('coord'); return x ? ON(x) : (fund1() ? 'A professora' : 'O professor'); };
const ECO_TURMA = [
  { ev: ['k_excursao', 'sc_zoologico'], L: [
    T((a, b) => `No ônibus da excursão, ${F(a)} levou lanche pra três e ${F(b)} enjoou na primeira curva. Você passou a viagem segurando o saquinho e a amizade.`),
    T((a, b) => `Na excursão, ${F(a)} tirou 47 fotos da mesma placa e ${F(b)} perdeu o crachá antes de descer do ônibus. Você voltou com as duas histórias pra contar em casa.`),
    T((a, b) => `Na volta da excursão, ${F(b)} dormiu no seu ombro e babou na sua camiseta. ${F(a)} tirou foto. A foto existe até hoje.`)
  ] },
  { ev: ['k_gincana', 'sc_gincana_medio'], L: [
    T((a, b) => `Na gincana, ${F(a)} correu com o ovo na colher como se fosse final olímpica, e ${F(b)} derrubou o ovo jurando que foi o vento.`),
    T((a, b) => `${F(a)} virou ${B.gp(a, 'capitão', 'capitã')} da equipe na gincana e gritou tanto que perdeu a voz. ${F(b)} assumiu o grito e a equipe ganhou a prova do grito.`)
  ] },
  { ev: ['k_interclasse', 'sc_torcida'], L: [
    T((a, b, ef) => `No interclasse, ${ef ? oN(ef) : 'o juiz'} apitou o jogo da sua sala e foi acusad${ef ? xo(ef) : 'o'} de roubar pra outra turma. ${F(a)} fez uma faixa de protesto e ${F(b)} escreveu a faixa ao contrário.`),
    T((a, b) => `${F(a)} jogou o interclasse com o tênis desamarrado e fez o gol mais bonito da história da escola. ${F(b)} filmou de cabeça pra baixo.`)
  ] },
  { ev: ['k_feira_ciencias', 'sc_feira_cultural'], L: [
    T((a, b) => `Na feira, ${F(a)} passou o dia explicando o projeto pros pais dos outros, e ${F(b)} ficou de guarda do lanche. Divisão justa de tarefas, segundo ${F(b)}.`),
    T((a, b) => `${F(a)} decorou o estande da feira com tanto glitter que a escola saiu brilhando. ${F(b)} ainda acha glitter na mochila.`)
  ] },
  { ev: ['sc_formatura_9'], L: [
    T((a, b) => `Na foto oficial da formatura do 9º ano, você, ${F(a)} e ${F(b)} saíram de olho fechado. ${quem()} disse que estava ótima e não deixou tirar outra.`),
    T((a, b) => `Na formaturinha do 9º ano, ${F(a)} chorou mais que você no telão das fotos de infância. ${F(b)} disse que era alergia. Era saudade.`)
  ] },
  { ev: ['k_festa_junina'], br: true, sem: 'sc_quadrilha_par', L: [
    T((a, b) => `Na quadrilha da festa junina, ${F(a)} era seu par e girou pro lado errado. Levou a fila inteira junto, e a plateia aplaudiu como se fosse coreografia.`),
    T((a, b, ef) => `Na festa junina, você dançou a quadrilha com ${F(a)}, e ${F(b)} errou todo "anarriê". ${ef ? ON(ef) : 'O professor'} chamou de "improviso". Nota dez no improviso.`),
    T(a => `${F(a)} foi seu par na quadrilha e pisou no seu pé em todo "olha a cobra". No "é mentira", pediu desculpa.`)
  ] }
];
B.on('year', G => {
  if (!naEscola() || !B.chance(0.7)) return;
  const age = G.me.age, d = G.evDone || {}, p = par();
  if (!p) return;
  const vale = ECO_TURMA.filter(x => x.ev.some(id => d[id] === age) && (!x.br || br()) && (!x.sem || d[x.sem] !== age));
  if (!vale.length) return;
  const x = B.pick(vale);
  const t = fresh('es_eco_' + x.ev[0], x.L, p.a, p.b, staffOf('ef'));
  if (t) { B.bond(p.a, 2); B.log(t); }
}, 91);

// ---------- grêmio: candidatura num ano (menu ou convite raro), eleição no ano seguinte; integrado ao k_gremio ----------
// k_gremio (kids.js) é a eleição avulsa: não roda se você já está no grêmio por aqui ou em campanha (wrapper abaixo)
const gremioAtivo = () => !!(st().gremio || B.flag('k_gremio'));
const podeCandidatar = () => naEscola() && br() && E().stage === 'medio' && (E().year || 0) <= 1 && !gremioAtivo() && st().cand == null;
const gremioTxt = () => {
  const s = st(), G = B.G;
  if (s.gremio) return `Eleit${B.o()} ${s.gremio.c}`;
  if (B.flag('k_gremio')) return `Eleit${B.o()} presidente`;
  if (s.cand === G.year) return 'Candidatura em andamento: a eleição é no ano que vem';
  if (B.flag('gremio')) return 'Participa das reuniões (atividade extracurricular)';
  if ((E().year || 0) >= 2) return 'No terceirão, a chapa fica com as turmas mais novas';
  return 'Sem cargo';
};
B.on('year', G => {
  const s = st();
  if (s.cand == null || s.cand >= G.year) return;
  const camp = s.camp || 0;
  s.cand = null; s.camp = 0;
  if (G.prison) { B.log('A eleição do grêmio aconteceu sem você: a chapa riscou seu nome da cédula e escreveu do lado "volta logo".'); return; }
  if (E().stage !== 'medio' || palacio()) return;
  const sc = 0.22 + ((E().pop ?? 50) - 50) / 200 + camp / 60 + (B.trait('carismatico') ? 0.12 : 0) - (B.trait('timido') ? 0.1 : 0);
  const p = par();
  if (B.chance(B.clamp(sc * 100, 5, 80) / 100)) {
    const cargo = B.chance(0.6) ? 'presidente' : 'vice-presidente';
    s.gremio = { y: G.year, c: cargo };
    B.setFlag('gremio');
    if (cargo === 'presidente') B.setFlag('k_gremio', true);
    B.log(`Apuração do grêmio: você foi eleit${B.o()} ${cargo}! ${p ? `${F(p.a)} chorou na contagem dos votos e ${F(p.b)} já pediu um cargo. ` : ''}O discurso da vitória teve três promessas e uma piada sobre o bebedouro.`, 'good big');
    B.memory(`Eleit${B.o()} ${cargo} do grêmio`, '🗳️');
    B.stat('hap', 5);
    E().pop = B.clamp((E().pop ?? 50) + 4);
  } else {
    B.stat('hap', -2);
    B.log(fresh('es_derrota', [
      T(() => 'Você perdeu a eleição do grêmio por nove votos. A chapa vencedora prometeu micro-ondas na cantina, e contra isso não tem argumento.'),
      T(() => 'Perdeu a eleição do grêmio. Seu cartaz de campanha continua colado na parede do banheiro, agora como patrimônio histórico.'),
      T(() => `A eleição do grêmio foi decidida por um voto, e não foi o seu.${p ? ` Você desconfia de ${F(p.b)} até hoje.` : ''}`)
    ]), 'bad');
  }
}, 41);

B.ev({
  id: 'es_eleicao_convite', min: 14, max: 17, p: 0.09, icon: '🗳️', title: 'Convite para o grêmio',
  cond: () => podeCandidatar(),
  setup: () => { const co = staffOf('coord'); return co ? { co, p: par() } : null; },
  text: (G, c) => `${ON(c.co)} te chamou na coordenação: a chapa do grêmio precisa de alguém pra concorrer a presidente. "Você tem cara de quem fala bem no microfone", disse ${ele(c.co)}, ${sor()}.`,
  choices: [
    { t: 'Aceitar a candidatura', fx: () => { const s = st(); s.cand = B.G.year; s.camp = 5; B.stat('hap', 3); return ok('Candidatura registrada! A eleição é no ano que vem. Até lá, é fazer campanha (Carreira → Minha turma) e torcer pra ninguém lembrar da sua prova de Química.'); } },
    { t: 'Recusar com educação', fx: (G, c) => { B.stat('hap', 1); return `Você disse "não, obrigad${B.o()}" e voltou pro intervalo. ${ON(c.co)} anotou alguma coisa.`; } },
    { t: (G, c) => `Indicar ${F(c.p.a)}`, cond: (G, c) => !!c.p, fx: (G, c) => { B.bond(c.p.a, 6); return ok(`Você indicou ${F(c.p.a)}. ${ON(c.co)} gostou da ideia de alguém que não fosse você, e ${F(c.p.a)} te deve essa.`); } }
  ]
});

// ---------- padrinho e madrinha de formatura ----------
const padNome = p => B.gp(p, 'padrinho', 'madrinha');
const seu = p => `${B.gp(p, 'seu', 'sua')} ${B.relName(p).toLowerCase()}`;
const familia = () => B.npcs(['tio', 'avo', 'primo', 'irmao', 'padrasto']).filter(p => !p.away && p.age >= (['primo', 'irmao'].includes(p.rel) ? 18 : 25));
B.ev({
  id: 'es_padrinho_9', min: 13, max: 16, p: 0.6, icon: '🎓', title: 'Padrinho da formatura',
  cond: () => naEscola() && br() && E().stage === 'fund' && (E().year || 0) >= 8,
  setup: () => ({ p: B.pick(familia()) || null, co: staffOf('coord') }),
  text: () => `Formatura do 9º ano chegando, e a comissão pediu que cada formando convide um padrinho ou uma madrinha. ${priv() ? 'O colégio' : 'A escola'} só pede uma coisa: que a pessoa chegue no horário.`,
  choices: [
    { t: (G, c) => (c.p ? `Convidar ${seu(c.p)} ${F(c.p)}` : 'Convidar o tio que você nem sabia que tinha'), fx: (G, c) => {
      B.stat('hap', 4);
      if (c.p) { B.bond(c.p, 8); st().pad9 = c.p.id; B.memory(`${B.cap(padNome(c.p))} da formatura do 9º ano: ${F(c.p)}`, '🎓', c.p.id); return ok(`${F(c.p)} aceitou e fez um discurso de dez minutos sobre "o tempo que voa". Você chorou de rir, e ${pE(c.p)} também.`); }
      return ok(`O tio apareceu de terno emprestado e te chamou de ${B.g('garotão', 'mocinha')} na frente da turma inteira. Na foto, ele está piscando.`); } },
    { t: (G, c) => `Convidar ${oN(c.co)}, da coordenação`, cond: (G, c) => !!c.co, fx: (G, c) => {
      if (B.chance(0.5)) { B.stat('hap', 3); return ok(`${ON(c.co)} aceitou ser ${c.co.g === 'f' ? 'sua madrinha' : 'seu padrinho'}, com uma condição: nada de boné na foto oficial.`); }
      return `${ON(c.co)} disse que ${c.co.g === 'f' ? 'madrinha' : 'padrinho'} de formatura é coisa de família, mas prometeu aplaudir da primeira fila. Aplaudiu.`; } },
    { t: 'Ir sem padrinho', fx: () => { B.stat('hap', -1); return 'Você foi sem padrinho e passou batido, porque metade da turma também foi. A outra metade levou a família inteira.'; } }
  ]
});
// o 9º ano dura um ano só e os 14 anos têm muitos popups: se o convite não saiu no sorteio dos eventos,
// ele ocupa uma vaga que sobrou no ano (sem passar de 2 popups de evento no ano)
const evPad9 = B.EVENTS.find(e => e.id === 'es_padrinho_9');
B.on('year', G => {
  if (G.dead || !evPad9 || G.evDone.es_padrinho_9 != null || !B.chance(0.6)) return;
  const n = B.sys.world && B.sys.world.popsYear ? B.sys.world.popsYear(G) : 9;
  if (n >= 2 || G.me.age < evPad9.min || G.me.age > evPad9.max || !evPad9.cond(G)) return;
  B.fireEvent(evPad9);
}, 92);
B.ev({
  id: 'es_padrinho_3', min: 16, max: 19, p: 0.5, icon: '🎓',
  cond: G => naEscola() && br() && E().stage === 'medio' && (E().year || 0) >= 2 && !G.flags.sc_formatura_skip,
  setup: () => ({ p: B.pick(familia().filter(p => p.id !== st().pad9)) || B.pick(familia()) || null, co: staffOf('coord') }),
  fx: (G, c) => {
    const p = c.p;
    if (!p) {
      if (!c.co) return 'Em vez de um parente, você convidou a tia da cantina pra ser sua madrinha de formatura. Ela chorou mais que você no ensaio.';
      return `Em vez de um parente, você convidou ${oN(c.co)} pra ser ${c.co.g === 'f' ? 'sua madrinha' : 'seu padrinho'} de formatura. ${Ele(c.co)} treinou o passo na garagem, com a vassoura.`;
    }
    B.bond(p, 5); st().pad = p.id;
    return fresh('es_padrinho3', [
      T(() => `Convite de ${padNome(p)} da formatura do Ensino Médio: ${seu(p)} ${F(p)} aceitou na hora e já avisou que vai discursar. Ensaiou no almoço de domingo, até esfriar o arroz.`),
      T(() => `${B.cap(seu(p))} ${F(p)} aceitou ser ${padNome(p)} da sua formatura e anotou o horário na mão. Mesmo assim, vai chegar na hora do bolo.`),
      T(() => `${B.cap(seu(p))} ${F(p)} topou ser ${padNome(p)} da formatura com uma condição: escolher a música da valsa. Escolheu uma de trinta anos atrás.`)
    ]);
  }
});
// baile do 3º ano (sc_formatura_2, logo depois de formar): a turma e o padrinho aparecem na lembrança
B.on('year', G => {
  const d = G.evDone || {};
  if (d.sc_formatura_2 !== G.me.age || palacio() || !B.chance(0.8)) return;
  const t = trio(); if (!t.length) return;
  const s = st(), pad = s.pad ? B.npc(s.pad) : null, padV = pad && pad.alive ? pad : null, a = B.pick(t);
  B.log(fresh('es_baile', [
    T(() => `No baile de formatura, ${F(a)} perdeu a voz no discurso${padV ? ` e ${seu(padV)} ${F(padV)}, ${padNome(padV)} da noite, dançou a valsa com a turma inteira` : ' e dançou a valsa com a turma inteira'}. Vocês prometeram se ver toda semana.`),
    T(() => `Antes do baile, você e ${F(a)} tiraram a última foto de uniforme no portão da escola.${padV ? ` ${B.cap(seu(padV))} ${F(padV)} segurou o celular e cortou as cabeças. É a foto favorita de vocês.` : ' Saiu tremida, e é a sua favorita.'}`)
  ]));
  B.bond(a, 3);
}, 91);

// ---------- ecos da escola (anos depois, uma vez cada) ----------
const velhos = roles => st().old.map(o => Object.assign({ r: o.r || o.role }, o)).filter(o => roles.includes(o.r) && o.n && TIT[o.r]);
const HOBBY = ['fazendo crochê e dando aula de reforço pros netos', 'correndo meia maratona de viseira', 'vendendo bolo de pote na feira', 'viajando de excursão com a turma da hidroginástica'];
B.ev({
  id: 'es_eco_prof', min: 26, max: 60, p: 0.05, icon: '🛒',
  cond: () => velhos(['tia', 'port', 'mat', 'hum', 'ef', 'pre']).length > 0,
  setup: () => ({ o: B.pick(velhos(['tia', 'port', 'mat', 'hum', 'ef', 'pre'])) }),
  fx: (G, c) => { const o = c.o; B.stat('hap', 2); return fresh('es_eco_prof', [
    T(() => `Você encontrou ${oN(o)}, do seu tempo de escola, no mercado. ${Ele(o)} te reconheceu na hora, olhou seu carrinho e perguntou se você anda comendo verdura. Você mentiu.`, () => o.r !== 'pre'),
    T(() => `${ON(o)}, que ${o.r === 'pre' ? 'você apelidou' : 'a turma chamava'} de "${apOf(o)}", apareceu no seu feed: aposentad${xo(o)}, ${B.pick(HOBBY)}. Você curtiu todas as fotos de uma vez.`),
    T(() => `${ON(o)} apareceu no churrasco do bairro com o apito ainda no pescoço. "Vamos fazer uma queimada?" Ninguém topou. ${Ele(o)} ficou ofendid${xo(o)} por uns vinte minutos.`, () => o.r === 'ef'),
    T(() => `Você mandou um "vc" no grupo do bairro e, segundos depois, ${oN(o)} curtiu a mensagem. Era um aviso. Você editou pra "você".`, () => o.r === 'port'),
    T(() => `Você fez uma conta de cabeça no caixa e acertou. Por um segundo, jurou ouvir ${oN(o)} dizendo "é simples".`, () => o.r === 'mat'),
    T(() => `Uma senhora te chamou de "meu anjo" no ônibus e, por reflexo, você sentou direito. Era ${oN(o)}, do 1º ano. ${Ele(o)} lembrava seu nome. Você quase chorou.`, () => o.r === 'tia' && o.g === 'f'),
    T(() => `${ON(o)}, das aulas de infância no palácio, mandou uma carta perfumada lembrando que você ainda segura o garfo errado. Você conferiu. Segura.`, () => o.r === 'pre')
  ], o); }
});
B.ev({
  id: 'es_eco_coord', min: 30, max: 60, p: 0.04, icon: '📱',
  cond: () => velhos(['coord']).length > 0,
  setup: () => ({ o: B.pick(velhos(['coord'])) }),
  fx: (G, c) => { const o = c.o; return fresh('es_eco_coord', [
    T(() => `${ON(o)} mandou mensagem no grupo antigo da turma: "Quem era ${B.g('o', 'a')} do boné?". Ninguém respondeu por dez minutos. Você sabia a resposta. Não falou.`, () => !!st().bone),
    T(() => `Alguém gritou "aqui a gente anda!" no shopping e você parou na hora, de mãos para trás. Era só uma mãe com o filho. ${ON(o)} deixou marcas.`),
    T(() => `Você viu ${oN(o)} na fila do cartório. ${Ele(o)} te olhou como se você ainda estivesse correndo no corredor, e você foi andando devagarinho até o guichê.`)
  ], o); }
});
const ECO_REL = ['amigo', 'melhoramigo', 'conhecido', 'colega'];
B.ev({
  id: 'es_eco_colega', min: 25, max: 55, p: 0.05, icon: '🤳',
  cond: () => trio().some(p => ECO_REL.includes(p.rel)),
  setup: () => { const t = trio().filter(p => ECO_REL.includes(p.rel)); return t.length ? { p: B.pick(t) } : null; },
  fx: (G, c) => { const p = c.p, n = R(0, 3); B.bond(p, 3); return fresh('es_eco_col', [
    T(() => `Você achou ${B.name(p)} no Bobogram. ${PE(p)} tinha ${n ? `${n} ${n === 1 ? 'filho' : 'filhos'}` : 'zero filhos'}, um cachorro chamado Queimada e uma foto de vocês ${B.gpar(p, 'dois', 'duas')} de uniforme, com o dente da frente faltando.`, () => p.rel === 'conhecido' || (p.bond ?? 50) < 45),
    T(() => `Você encontrou ${F(p)} numa fila de banco. ${PE(p)} te reconheceu pelo jeito de pedir desculpa antes de chegar.`, () => p.rel !== 'melhoramigo'),
    T(() => `${F(p)} mandou no grupo antigo da turma uma foto do cartaz que vocês fizeram na escola. Você ficou ${B.g('nostálgico', 'nostálgica')} por três minutos inteiros.`),
    T(() => `${F(p)} te marcou numa foto da escola com a legenda "olha a gente". Você negou ser a criança de franja torta. Era.`)
  ]); }
});
B.ev({
  id: 'es_eco_apelido', min: 30, max: 60, p: 0.03, icon: '🏷️',
  cond: () => !!st().ap && trio().length > 0,
  setup: () => { const p = B.pick(trio()); return p ? { p } : null; },
  fx: (G, c) => `${F(c.p)} ressuscitou no grupo antigo o apelido "${st().ap}". Em dez minutos, a turma inteira estava assinando assim. Vocês têm ${G.me.age} anos.`
});

// ---------- menu: Minha turma (Carreira, enquanto estuda no fundamental ou no médio) ----------
const repTxt = () => (B.flag('sc_representante') ? B.g('Você é o representante da turma', 'Você é a representante da turma') : 'Ninguém te escolheu ainda');
const AJUDA = [
  T(p => `Você emprestou a borracha cheirosa pra ${F(p)}. A borracha voltou com uma mordida, mas a amizade saiu fortalecida.`, () => fund1()),
  T(p => `Você explicou a tabuada do sete pra ${F(p)} três vezes. Na quarta, vocês ${B.gpar(p, 'dois', 'duas')} entenderam ao mesmo tempo.`, () => fund1()),
  T(p => `${F(p)} esqueceu o lanche e você dividiu o seu. Foi o meio sanduíche mais importante do ano.`, () => fund1()),
  T(p => `Você passou a tarde explicando equação pra ${F(p)}. ${PE(p)} tirou 7 e te pagou com ${lanche()}.`, () => !fund1()),
  T(p => `${F(p)} estava chorando no banheiro por causa de uma prova. Você ficou do lado, em silêncio, e depois dividiu o chiclete.`, () => !fund1()),
  T(p => `Você emprestou o caderno pra ${F(p)} copiar a matéria. Voltou com um coração desenhado na margem e uma página a menos.`, () => !fund1())
];
const ajudar = () => {
  if (!B.limit('es_ajuda', 1)) return { t: 'Você já ajudou alguém este ano. A turma agradece em silêncio.', icon: '🤝' };
  const t = trio();
  if (!t.length) return { t: 'Ninguém da turma pediu ajuda. Estranho, mas tranquilo.', icon: '🤝' };
  const p = B.pick(t);
  B.bond(p, R(5, 9)); B.stat('karma', 2);
  return ok(fresh('es_ajuda', AJUDA, p), '🤝');
};
const PAPO_BOM = {
  tia: ['te deixou ser ajudante do dia: apagar o quadro e distribuir o lanche', 'te deu a estrelinha da semana'],
  port: ['te emprestou um livro dos bons', 'leu sua redação em voz alta, como exemplo bom'],
  mat: ['te passou um desafio extra, e você resolveu', 'te chamou de "promessa da Matemática" na frente da sala'],
  hum: ['te contou uma história que não estava no livro', 'te emprestou um mapa antigo pra trabalho'],
  ef: ['te deixou escolher o time', 'te nomeou capitão do dia, com apito e tudo'],
  coord: ['te elogiou na frente da sala', 'te liberou cinco minutos antes pro recreio'],
  pre: ['te liberou da aula dez minutos mais cedo', 'contou pra família real que você tem "postura de quem nasceu pra coroa"']
};
const PAPO_MEIO = {
  tia: ['te deu mais uma folha de caligrafia'], port: ['respondeu com uma lista de cinco livros pra ler'], mat: ['respondeu com uma lista de exercícios'],
  hum: ['respondeu com um trabalho sobre o assunto'], ef: ['mandou você dar duas voltas na quadra'], coord: ['te entregou um formulário de três páginas'], coord1: ['te mandou levar um bilhete pra casa, pra família assinar'],
  pre: ['corrigiu sua postura no meio da frase', 'respondeu em latim e esperou você traduzir']
};
const papo = () => {
  const xs = staffL();
  if (!xs.length) return { t: 'Os professores ainda estão decorando os nomes da turma. Tenta de novo mais pra frente.', icon: '🙋' };
  if (!B.limit('es_papo', 1)) return { t: 'Você já puxou papo com professor este ano. Eles também precisam de férias.', icon: '🙋' };
  const x = B.pick(xs), r = Math.random(), assunto = fund1() ? 'desenho animado' : B.pick(['o jogo de ontem', 'a novela', 'a Copa']);
  const k = x.r === 'coord' && fund1() ? 'coord1' : x.r;
  if (r < 0.5) { E().grade = B.clamp((E().grade ?? 50) + 2); return ok(`${ON(x)} gostou tanto da conversa no intervalo que ${B.pick(PAPO_BOM[x.r] || PAPO_BOM.port).replace('capitão', B.g('capitão', 'capitã'))}.`, ICON[x.r] || '🙋'); }
  if (r < 0.8) { B.stat('int', 1); return { t: `Você puxou papo sobre ${assunto} e ${oN(x)} ${B.pick(PAPO_MEIO[k] || PAPO_MEIO.port)}. Sinal de respeito, segundo ${ele(x)}.`, icon: '📚' }; }
  B.stat('hap', -1);
  return { t: `Você quis puxar papo com ${oN(x)}, mas o assunto acabou no "tudo bem?" e vocês ficaram olhando pro relógio.`, icon: '🕰️', c: 'bad' };
};
const candidatar = () => {
  if (!podeCandidatar()) return { t: 'A inscrição de chapas está fechada pra você este ano.', icon: '🗳️' };
  st().cand = B.G.year; st().camp = 0;
  return ok('Você inscreveu sua chapa no grêmio. A eleição é no ano que vem; até lá, é campanha.', '🗳️');
};
const campanha = () => {
  if (st().cand !== B.G.year) return null;
  if (!B.limit('es_camp', 2)) return { t: 'A turma já cansou da sua campanha. Descanse.', icon: '😴' };
  const s = st(), p = par(); s.camp = (s.camp || 0) + R(3, 7);
  E().pop = B.clamp((E().pop ?? 50) + R(1, 4));
  return ok(fresh('es_camp', [
    T(() => 'Você fez um cartaz à mão, com glitter. A turma leu tudo, e o glitter ficou na escola até o fim do ano.'),
    T(() => 'Você gravou um vídeo curto no pátio. Teve quem riu, teve quem compartilhou e teve quem fez as duas coisas.'),
    T(() => 'Você prometeu máquina de salgadinho na cantina. A cantina ainda não sabe.'),
    T(() => `${F(p.a)} compôs o jingle da sua chapa. É horrível e ninguém consegue parar de cantar.`, () => !!p)
  ]), '📣');
};
const viewTurma = () => {
  const G = B.G, s = st(), e = E(), pal = palacio();
  const items = [];
  const etp = `${anoN()}º ano · ${e.stage === 'fund' ? 'Fundamental' : 'Ensino Médio'}`;
  items.push({ note: B.esc(pal ? `Aulas no palácio · ${etp}` : `${e.school || 'Sua escola'} · ${etp} · ${priv() ? 'particular' : 'pública'}`) });
  if (!pal) {
    items.push({ h: 'Cargos' });
    items.push({ icon: '📣', t: 'Representante de turma', s: repTxt() });
    if (e.stage === 'medio' && br()) items.push({ icon: '🗳️', t: 'Grêmio estudantil', s: gremioTxt() });
  }
  items.push({ h: pal ? 'Preceptores' : 'Professores' });
  const L = staffL();
  if (!L.length) items.push({ empty: 'Os professores ainda estão decorando os nomes da turma.' });
  for (const x of L) { const m = maniaOf(x); items.push({ icon: ICON[x.r] || "📚", t: nomeT(x), s: `${(m && m.a) || gx(AREA[x.r] || "", x.g)} · "${apOf(x)}"${m ? ' · ' + m.m : ''}` }); }
  const t = pal ? [] : trio();
  if (!pal) {
    items.push({ h: 'Colegas de sala', r: s.ap ? `"${s.ap}"` : '' });
    if (!t.length) items.push({ empty: 'Ninguém te chamou pro grupo ainda.' });
    t.forEach(p => items.push({ av: p, t: B.name(p), s: `${B.relName(p)} · ${bondTxt(p)}`, meter: { v: p.bond ?? 50, c: '#8e5cf0' } }));
  }
  items.push({ h: 'Este ano' });
  if (t.length) { const u = !!B.used('es_ajuda'); items.push({ icon: '🤝', t: 'Ajudar um colega', s: u ? 'Você já ajudou alguém este ano' : fund1() ? 'Borracha, tabuada e paciência' : 'Caderno emprestado e paciência', dis: u, fn: u ? null : () => B.ui.act(ajudar) }); }
  if (L.length) { const u = !!B.used('es_papo'); items.push({ icon: '🙋', t: pal ? 'Puxar papo com o preceptor' : 'Puxar papo com um professor', s: u ? 'Você já puxou papo este ano' : 'Simpatia com moderação', dis: u, fn: u ? null : () => B.ui.act(papo) }); }
  if (!pal && e.stage === 'medio' && br()) {
    if (s.cand === G.year) { const n = B.used('es_camp'); items.push({ icon: '📣', t: 'Fazer campanha', s: `Grêmio · ${n}/2 este ano`, dis: n >= 2, fn: n >= 2 ? null : () => B.ui.act(campanha) }); }
    else if (podeCandidatar()) items.push({ icon: '🗳️', t: 'Candidatar-se ao grêmio', s: 'Campanha este ano, eleição no ano que vem', fn: () => B.ui.act(candidatar) });
  }
  return { title: pal ? 'Aulas no palácio' : 'Minha turma', items };
};
// quem repetiu ainda está na escola aos 18 ou 19: o menu segue enquanto houver escola (cond), como o boletim
B.addMenu('career', {
  id: 'es_turma', order: 5, top: true, min: 6, max: 21,
  cond: () => emEscola(),
  item: () => (palacio()
    ? { icon: '🏰', t: 'Aulas no palácio', s: 'Preceptores, etiqueta e esgrima', go: true, fn: () => B.ui.push(viewTurma) }
    : { icon: '🏫', t: 'Minha turma', s: `${trio().length ? trio().length + ' colegas · ' : ''}${E().stage === 'medio' && br() ? 'professores, cargos e grêmio' : 'professores e cargos'}`, go: true, fn: () => B.ui.push(viewTurma) })
});

// ---------- ganchos em eventos de outros pacotes (wrappers em tempo de execução, sem editar os arquivos) ----------
// k_gremio (kids.js): sem segunda eleição paralela quando você já está no grêmio ou em campanha por aqui
// ry_colegio (royal.js): quem escolhe a escola pública da cidade sai das aulas no palácio e ganha turma
const ganchos = () => {
  const kg = B.EVENTS.find(e => e.id === 'k_gremio');
  if (kg && !kg._es) { const c0 = kg.cond; kg.cond = G => (!c0 || c0(G)) && !(G.es && (G.es.gremio || G.es.cand != null)); kg._es = true; }
  const ry = B.EVENTS.find(e => e.id === 'ry_colegio');
  const ch = ry && Array.isArray(ry.choices) ? ry.choices.find(c => typeof c.t === 'string' && /pública/i.test(c.t)) : null;
  if (ch && !ch._es) { const f0 = ch.fx; ch.fx = (G, c) => { st().pub = 1; if (ativo()) { ensureStaff(B.G); fillTrio(B.G); } return f0 ? f0(G, c) : null; }; ch._es = true; }
};
ganchos(); if (B.tarde) B.tarde(ganchos); // royal.js pode chegar depois (as ondas do index.html): repete na vez certa
B.on('newLife', () => ganchos(), 5);

})();
