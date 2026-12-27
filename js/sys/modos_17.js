/* BoboLife — Vidas prontas da versão 17: o telefone da esquina que só toca para você, os gêmeos que trocaram de nome aos doze e as sete molduras vazias.
   CARREGAR DEPOIS de modos*.js, orelhao*.js e foto*.js; ANTES de ese.js. Nenhuma cria popup no meio do ano: as do meio usam a abertura de sempre
   (QL.capitulo), e as perguntas só aparecem quando a pessoa toca numa ação.
   G.ql: orelhao17 { tl:[[ano em que atendeu, sua idade, nº da ligação, 0 ou como pagou: 1 igual · 2 outra palavra · 3 aviso, ano em que pagou]] }
         trocados  { g id do gêmeo · ap apertos sem ninguém perceber · ds desconfiança 0 a 100 · dt vezes que destrocou · dy ano da última · ct:[ids de quem já sabe] · mc ano em que a mãe soube }
         molduras  { d nome de quem deixou · mo:{ moldura: [ano, legenda] } · tb e to tentativas · ps [ano, id, nome] a primeira pose · o [para quem, etiqueta, ano] } */
'use strict';
(function () {
const B = window.B, S = B && B.sys, QL = S && S.modos;
if (!QL || !QL.H || !QL.tinta || !QL.pergunta) return;
const { n, fp, mor, id, de, oa, ele } = QL.H, UI = () => B.ui, ac = QL.acao, fala = QL.fala, gx = QL.gx, cap = B.cap;
const prog = (v, m, s) => [B.clamp(v / m, 0, 1), s], qt = (k, a, b) => `${k} ${k === 1 ? a : b}`, lst = v => (Array.isArray(v) ? v : []);
const livre = G => !G.dead && !G.prison && !(B.away && B.away()), abreTela = f => () => { const v = f(); if (v) UI().push(f); };
const { r, c, p, t, g, K, bal, nuv } = QL.tinta;
const W = (bg, x) => `<svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="160" height="100" fill="${bg}"/>${x}</svg>`;

// ======================================================================
// O TELEFONE DA ESQUINA
// ======================================================================
{
  const TEL = G => (G.country === 'BR' ? 'orelhão' : 'telefone'), ATENDE = 12, DEVOLVE = 10;
  // [idade de quem liga, ícone, o que a voz diz, o que você fez, ligar e dizer igual, trocar uma palavra]. {C} e {c}: quem atende do lado de lá
  const LIG = [
    [17, '🥖', 'Compra pão. É só isso. Compra pão.', 'Você comprou pão. Em casa já tinha pão. No dia seguinte teve rabanada.', 'Você estava com fome, longe de casa, e foi a única coisa que lembrou de dizer. {C} disse “tá”.', 'Você disse “bolo”. De uma hora para a outra, na sua lembrança daquele ano, as quintas-feiras têm cobertura.'],
    [19, '🔑', 'A chave está no outro casaco.', 'Você só tinha um casaco. Olhou nele mesmo assim. Achou uma chave, de porta nenhuma.', 'Você estava do lado de fora de casa, sem chave. Ligou, disse, desligou e foi olhar no outro casaco.', 'Você disse “no tênis”. Agora faz anos que você sente uma coisa dura no pé esquerdo. Era a chave.'],
    [23, '☂️', 'Não empresta o guarda-chuva para o Renato.', 'Você não conhecia nenhum Renato e não tinha guarda-chuva. Ficou com raiva dos dois.', 'Chovia muito. O Renato já ia na outra esquina, seco.', 'Você disse “empresta”. De noite o Renato tocou a campainha com três guarda-chuvas. Um era seu. Dos outros ele não soube dizer.'],
    [26, '🦷', 'Quando o dentista perguntar, fala a verdade.', 'O dentista perguntou do fio dental. Você disse que não usava. Ele precisou sentar.', 'Você ligou da sala de espera, com uma revista no colo. Era a mesma revista.', 'Você disse “fala que sim”. A sua ficha no consultório agora descreve a boca de outra pessoa, com elogios.'],
    [29, '🐈', 'O gato não fugiu. Está dentro do sofá.', 'Vocês não tinham gato. Você abriu o sofá. Agora têm.', 'Do outro lado, alguém largou o fone e saiu correndo. Você ficou na linha até ouvir o miado.', 'Você disse “cachorro”. Do outro lado, dentro do sofá, alguma coisa latiu.'],
    [32, '🎬', 'Não me conta o fim. Eu ainda não cheguei.', 'Você prometeu que não contava. Passou a semana tentando descobrir o que é que sabia.', 'Faltavam dez minutos de filme, e você ligou para a única pessoa que podia estragar. {C} não contou.', 'Você disse “conta”. {C} pensou um pouco e disse que morria todo mundo. Era uma comédia. Morreu todo mundo.'],
    [35, '🧂', 'Não é açúcar.', 'A voz desligou. Você foi provar o açúcar da cozinha. Era sal.', 'Você ligou com um gole de café salgado na boca. Não deu para dizer mais nada.', 'Você disse “não é fermento”. No domingo, puseram mais. A marca do bolo no teto está lá até hoje.'],
    [38, '🚌', 'Senta do outro lado do ônibus.', 'Você sentou. Bateu sol na sua cara a viagem inteira. No lugar de sempre, o ar-condicionado abriu uma goteira.', 'Você ligou com a manga molhada. É sempre o mesmo ônibus.', 'Você disse “vai a pé”. As suas pernas, hoje de manhã, acordaram ótimas.'],
    [41, '📅', 'Que dia é hoje?', 'Você disse que era terça. “Terça”, repetiu a voz, como quem ganha um presente.', '{C} disse que era terça. No seu calendário era domingo, seis da tarde. Você agradeceu muito.', 'Você perguntou que horas eram. “Hora do lanche”, disse {c}. Você foi lanchar.'],
    [44, '🔢', 'Decora este número: sete, dois, um.', 'Você escreveu na parede, atrás do armário. É a senha de tudo o que você teve desde então.', 'Você tinha esquecido a senha e ligou para perguntar. {C} disse que quem ia dizer era você. Ninguém falou por um tempo. “Sete, dois, um”, disse alguém.', 'Você disse “sete, dois, dois”. O cofrinho não abre mais. Pelo barulho, ainda tem coisa dentro.'],
    [47, '👟', 'O cadarço.', 'Você olhou para baixo e amarrou. Uma bicicleta de entrega passou inteira pelo lugar onde você ia estar.', 'Você lembrava da bicicleta. Não lembrava que era tão em cima da hora.', 'Você disse “a outra calçada”. Do lado de lá, uma bicicleta e um vendedor de ovos se conheceram sem você.'],
    [50, '🪑', 'Não precisa guardar lugar. Eu já sentei.', 'Você olhou para a cadeira vazia do seu lado. Na dúvida, pediu licença antes de pôr a mochila.', 'Você ligou de um banco de praça, com um pedaço de bolo no guardanapo. O lugar era bom.', 'Você disse “guarda um lugar”. Na volta tinha uma cadeira na calçada, com um papel: “ocupada”. A letra era sua. Você sentou.'],
    [53, '🍲', 'Pede a receita do feijão e escreve. Se disserem que é a gosto, insiste.', 'Disseram que era a gosto. Você insistiu. Disseram “dois dedos” e mostraram os dedos. Você desenhou os dedos.', 'Você desligou e foi fazer o feijão. No papel, a lápis, tem dois dedos. Os seus são mais grossos. Você descontou no alho.', 'Você disse “do pudim”. Hoje tem pudim. A receita manda pôr dois dedos e não diz de quê.'],
    [56, '📷', 'Sorri. Estão tirando uma foto.', 'Você sorriu para a rua vazia. Na outra calçada, uma turista baixou a câmera.', 'Você achou a foto num livro de sebo, na página 41, sem nome embaixo. Ligou dali mesmo e levou os dois exemplares.', 'Você disse “faz careta”. No sebo do bairro tem um livro de fotografia em que a página 41 agora é uma língua para fora. Ele já abre nela.'],
    [60, '🥭', 'Planta o caroço.', 'Você tinha acabado de comer uma manga. Plantou o caroço do lado do telefone, para a voz parar com aquilo.', 'Você ligou da sombra.', 'Você disse “planta dois”. A rua agora é fresca nas duas calçadas.'],
    [64, '☕', 'Nada, não. Só queria ver se você ainda estava aí.', '“Estou”, você disse. “Eu sei”, disse a voz.', '{C} disse “estou”. Você já sabia a sua parte.', 'Você perguntou se estava chovendo. Estava, dos dois lados. Ninguém desligou até parar.']
  ];
  const AVISO = [
    G => `“Escuta: em ${G.year}…” Caiu a linha. Sempre caiu nessa hora, e agora você sabe por quê.`,
    () => 'Você falou depressa demais. {C} só entendeu “tomate”. Isso explica a sua história com o tomate.',
    () => 'Você contou tudo, com datas. {C} disse que não podia falar com estranhos.',
    () => '{C} anotou o aviso inteiro num papel e guardou na calça. Você ainda lembra de quando lavaram aquela calça.',
    () => 'Você disse “compra um terreno”. {C} perguntou com que dinheiro.',
    () => '“E não se preocupa tanto”, você disse. {C} ficou com aquilo na cabeça o mês inteiro.',
    () => '{C} esperou você terminar o aviso e perguntou se ainda existia sorvete de uva. Vocês mudaram de assunto.'
  ];
  const VOZ = a => (a < 25 ? 'sem fôlego' : a < 37 ? 'de boca cheia' : a < 49 ? 'com sono' : 'sem pressa nenhuma');
  const TOCOU = ['O {T} tocou das sete às sete e quinze. A rua inteira olhou para você.', 'O {T} tocou tanto que um vizinho atendeu. “É para você”, ele gritou do portão. Quando você chegou, já tinha caído.', 'Você passou pelo {T} de manhã e ele tocou. Você passou de tarde e ele tocou de novo, mais baixo.', 'Um cachorro aprendeu a imitar o {T}. A diferença é que o cachorro cansa.', 'Puseram uma placa no {T}: “com defeito”. Ele tocou por cima da placa.'];
  const tl = G => lst(G.ql.tl), pagas = G => tl(G).filter(x => x[3]).length, devidas = G => tl(G).filter(x => !x[3] && LIG[x[2]] && LIG[x[2]][0] <= G.me.age);
  const proxima = G => LIG.findIndex((l, i) => l[0] >= G.me.age + 3 && !tl(G).some(x => x[2] === i));
  const la = (s, x) => s.replace(/\{C\}/g, x[1] < 13 ? 'A criança' : 'A sua voz mais nova').replace(/\{c\}/g, x[1] < 13 ? 'a criança' : 'a sua voz mais nova');
  const vCaderneta = () => { const G = B.G, L = tl(G); return { title: 'Quem ligou', items: L.slice().reverse().map(x => { const l = LIG[x[2]]; return { icon: x[3] ? '✔️' : l[1], t: `“${l[2]}”`, s: `Você aos ${l[0]}. Atendida em ${x[0]}, aos ${x[1]}${x[3] ? `, devolvida em ${x[4]}` : l[0] <= G.me.age ? '. Já dá para devolver' : `. Falta${l[0] - G.me.age === 1 ? '' : 'm'} ${B.anos(l[0] - G.me.age)}`}` }; }) }; };
  const OR = S.orelhao;
  QL.vida({
    id: 'orelhao17', gr: 'berco', ic: '📞', n: 'Alguém atende?',
    d: 'O telefone da esquina toca todo ano. É sempre para você, e quem liga é sempre você.',
    rg: 'Quem está do outro lado tem alguns anos a mais e um pedido pequeno. Atenda desde cedo, uma vez por ano, e guarde a idade de quem ligou: quando ela chegar, é a sua vez de discar.',
    nova: G => { G.ql.tl = []; B.log(`Você nasceu, e o ${TEL(G)} da frente da maternidade tocou. Uma enfermeira atendeu, ouviu e disse: “Ainda não fala. Liga daqui a uns sete anos”.`, 'big'); },
    ano: G => {
      const q = G.ql, a = G.me.age, T = s => s.replace(/\{T\}/g, TEL(G)); if (a === 7) { B.log(`O ${TEL(G)} da esquina tocou. Você era a única pessoa na calçada.`, 'big'); return; }
      if (a < 9 || !livre(G) || proxima(G) < 0 || tl(G).some(x => x[0] >= G.year - 1) || (q.nt && G.year - q.nt < 4)) return; q.nt = G.year; B.log(T(fp('tocou', TOCOU)));
    },
    itens: G => {
      const a = G.me.age, L = [{ h: `O ${TEL(G)} da esquina`, r: tl(G).length ? `${pagas(G)} de ${tl(G).length} devolvidas` : '' }]; if (a < 7) return L.concat([{ note: `O ${TEL(G)} já tocou duas vezes hoje. Você ainda não alcança o gancho.` }]);
      const i = proxima(G), s = OR && OR.st && OR.st(G);
      if (i >= 0) L.push(ac({ icon: '📞', t: `Atender o ${TEL(G)}`, s: 'Está tocando. A rua inteira já olhou para você', hot: true, k: 'tel', cheio: 'Uma ligação por ano. Quem liga também tem o que fazer', dis: !livre(G), fx: () => {
        const l = LIG[i]; G.ql.tl = tl(G).concat([[G.year, a, i, 0]]); B.stat('hap', 4); const k = tl(G).length; if (k === 1) B.memory('Atendeu uma ligação de si mesm' + B.o(), '📞'); else if (k === ATENDE) B.memory('Atendeu a décima segunda ligação de si mesm' + B.o(), '📞');
        return fala(`“${l[2]}” Era a sua voz, aos ${l[0]}, ${VOZ(l[0])}. ${l[3]}`, l[1], 'good');
      } }));
      if (OR && OR.atende && !(s && s.ok) && a >= 9 && a <= 14) L.push({ icon: '🪙', t: 'Atender a que não desliga', s: 'Essa é comprida. A voz trouxe perguntas e três fichas', dis: !livre(G), fn: () => UI().act(() => OR.atende(G)) });
      if (OR && OR.podeVolta && OR.podeVolta(G)) L.push({ icon: '☎️', t: `Devolver a ligação de ${s.y}`, s: 'As três fichas estão no seu bolso', hot: true, dis: !livre(G), fn: () => UI().act(() => OR.disca(G)) });
      for (const x of devidas(G).slice(0, 3)) { const l = LIG[x[2]]; let op = null; L.push(ac({ icon: '☎️', t: `Ligar para ${x[0]}`, s: `“${l[2]}”`, k: 'dev', max: 3, cheio: 'Por este ano acabaram as fichas', dis: !livre(G), antes: async () => { op = await QL.pergunta({ icon: '☎️', title: `Ligar para ${x[0]}`, text: `Você tem ${B.anos(a)}. Do outro lado, ${x[1] < 13 ? 'uma criança' : 'alguém'} de ${B.anos(x[1])} acaba de tirar o fone do gancho. O combinado é: “${l[2]}”` }, ['Dizer igualzinho', 'Trocar uma palavra', 'Dizer e aproveitar para avisar']); return op != null; }, fx: () => {
        x[3] = op + 1; x[4] = G.year; const k = pagas(G); B.stat('hap', 5); if (op === 1) B.stat('int', 1); if (k === DEVOLVE) B.memory('Devolveu dez ligações para si mesm' + B.o(), '☎️'); const fim = proxima(G) < 0 && k === tl(G).length ? ` Quando você pôs o fone no gancho, o ${TEL(G)} deu um toque curto, de quem agradece.` : '';
        return fala(`Para ${x[0]}: “${l[2]}” ${la(op === 2 ? 'Você aproveitou para avisar umas coisas. ' + fp('aviso', AVISO.map(f => () => f(G))) : l[op ? 5 : 4], x)}${fim}`, l[1], 'good');
      } })); }
      const falta = tl(G).filter(x => !x[3] && LIG[x[2]][0] > a).map(x => LIG[x[2]][0]).sort((m, k) => m - k)[0];
      if (tl(G).length) L.push({ icon: '📒', t: 'Quem ligou', s: falta ? `A próxima para devolver é a dos seus ${falta}` : 'Tudo em dia com o passado', go: true, fn: abreTela(vCaderneta) });
      if (i < 0) L.push({ note: `O ${TEL(G)} parou de tocar. Quem tinha idade para ligar já ligou.` });
      return L;
    },
    chama: G => `${qt(tl(G).length, 'ligação atendida', 'ligações atendidas')}, ${qt(pagas(G), 'devolvida', 'devolvidas')}`,
    fim: G => { const k = tl(G).length, d = pagas(G); return !k ? `O ${TEL(G)} tocou a vida inteira. Ainda está tocando.` : d === k ? `Atendeu ${qt(k, 'ligação', 'ligações')} e devolveu ${k === 1 ? 'a ligação' : 'todas'}. O ${TEL(G)} da esquina emudeceu, e a rua estranhou.` : d ? `Atendeu ${k} e devolveu ${d}. Tem gente de mochila na esquina ainda esperando o telefone tocar.` : `Atendeu ${qt(k, 'ligação', 'ligações')} e não devolveu nenhuma. Alguém comprou pão mesmo assim.`; },
    st: [
      { t: `Atender ${ATENDE} ligações de quem você vai ser`, ok: G => tl(G).length >= ATENDE, pr: G => prog(tl(G).length, ATENDE, `${tl(G).length} de ${ATENDE}`) },
      { t: `Devolver ${DEVOLVE} ligações, cada uma quando chegar a idade`, ok: G => pagas(G) >= DEVOLVE, pr: G => prog(pagas(G), DEVOLVE, `${pagas(G)} de ${DEVOLVE}`) },
      { t: 'Atender a ligação das três fichas, entre os 9 e os 14, e devolvê-la depois dos 62', ok: G => !!(G.or && G.or.v), pr: G => (G.or && G.or.ok ? prog(G.me.age, 62, 'As três fichas estão guardadas') : G.me.age <= 14 ? [0, 'Ela toca entre os 9 e os 14'] : [0, 'Tocou até cansar. Ninguém atendeu']) }
    ]
  });
  QL.arte.orelhao17 = () => W('#ffd9a8', c(24, 30, 10, '#fff3d6') + p('M0 84h160v16H0z', '#b9b2c4') + p('M0 84h160', '', 1) + r(72, 58, 8, 30, '#7d8aa8', 1) + p('M42 64V38Q42 14 76 14T110 38V64Q100 52 76 52T42 64z', '#ff8c42', 1) + p('M52 56V40Q52 24 76 24T100 40V56Q90 48 76 48T52 56z', '#b5482f', 1) +
    r(66, 32, 20, 24, '#4a90d9', 1, 3) + [0, 1, 2].map(i => [0, 1, 2].map(j => r(73 + i * 4, 40 + j * 4, 2.400, 2.400, '#fff')).join('')).join('') + p('M62 33q-5 9 0 20', '', 5, '#1e1b2e') + p('M62 53q-2 14 12 8', '', 1.600) + p('M118 26l8-6M121 36h10M118 46l8 6M34 26l-8-6M31 36H21M34 46l-8 6', '', 2.600, '#df3e33') +
    g(112, 74, 0.720, p('M-12 32V12Q-12 4 0 4T12 12V32z', '#35c15d', 1) + p('M-10 12L-26-4', '', 5, '#a9683f') + c(0, -7, 11, '#a9683f', 1) + p('M-11-8Q-12-19 0-19T11-8Q5-12 0-12T-11-8z', '#1e1b2e', 1) + c(-4, -5, 1.500, K) + c(2, -5, 1.500, K) + c(-1, 0, 1.800, K)) + bal(118, 56, 38, 15, 'sou eu', 8.500));
}

// ======================================================================
// OS GÊMEOS TROCADOS
// ======================================================================
{
  const LIMPO = 8, DESTROCA = 4;
  // {N}: o seu nome de verdade, que hoje é do gêmeo ou da gêmea · {H}: o nome que você usa · {m|f}: vale para os dois, que têm o mesmo gênero. Resposta: [o que você faz, o que acontece, desconfiança, 1 passou]
  const APERTO = [
    ['🦷', 'A dentista de quando vocês eram pequenos abriu a sua boca e parou. “{H}, cadê aquele canal do dente de baixo?”', [['“Sarou”', 'Ela consultou os livros e ligou para um colega. O seu dente vai ser apresentado num congresso.', 10, 1], ['“A senhora confundiu a gente”', '“Todo mundo confundia”, ela disse, e rasgou a ficha errada. Rasgou a certa também, por segurança.', -5, 1], ['Mostrar outro dente', 'Você mostrou outro dente. Ela contou todos, em voz alta, duas vezes, e chamou a auxiliar para contar de novo.', 25, 0]]],
    ['🎹', 'Uma parente pediu que você tocasse “aquela do recital”. Quem fez seis anos de piano foi {N}, usando o nome de antes.', [['Tocar com dois dedos', 'Você tocou com dois dedos, de olho fechado. Duas pessoas choraram. Uma delas era professora de piano.', 8, 1], ['Segurar o pulso e fazer cara de dor', 'Enfaixaram o seu pulso. Você almoçou com a outra mão e convenceu até quem não tinha perguntado nada.', -10, 1], ['Pedir o tom', 'Você pediu o tom. Ninguém na sala sabia o que era. Você também não. A parente sabia.', 25, 0]]],
    ['🥜', 'Serviram paçoca. Quem nasceu com o seu nome tem alergia a amendoim, e a mesa inteira sabe disso.', [['Recusar com pena', 'Você recusou com os olhos cheios de água. Foi a atuação da sua vida. Você ama paçoca.', -8, 1], ['“Passou com a idade”', 'Explicaram que alergia não passa com a idade. Você disse que a sua era muito educada.', 8, 1], ['Comer às escondidas', 'Você comeu às escondidas. Acharam farelo no seu bolso e chamaram o médico. Ele não entendeu por que você estava tão bem.', 25, 0]]],
    ['📐', 'A professora de matemática veio andando pelo mercado. “{H}! Até hoje eu não sei como você tirou dez naquela prova.”', [['“Estudei”', 'Ela riu por um tempo que foi ficando comprido.', 10, 1], ['“Colei”', '“Eu sabia”, ela disse, em paz. Esperava por isso desde a sexta série.', -10, 1], ['Resolver uma conta no guardanapo', 'Você acertou a conta. “{H} nunca acertou uma”, ela disse, e guardou o guardanapo.', 25, 0]]],
    ['🪪', 'No cartório, o escrivão comparou a sua digital com a da ficha de criança. “Engraçado”, ele disse.', [['“Queimei o dedo no ferro de passar”', 'Ele escreveu “ferro”. Existe um campo para isso.', 5, 1], ['Rir também', 'Você riu também. Ele estava rindo de outra coisa. Carimbou.', 0, 1], ['Perguntar o que tem de engraçado', 'Você perguntou o que tinha de engraçado. Ele levou quarenta minutos para explicar e chamou o chefe para ver.', 25, 0]]],
    ['🦜', 'O papagaio de uma vizinha antiga tem cinquenta anos e gritou o seu nome de verdade quando você entrou.', [['Dizer que papagaio fala qualquer coisa', 'Você disse que papagaio fala qualquer coisa. Ele falou mais três. Eram todas verdade.', 25, 0], ['Imitar um papagaio', 'Você imitou um papagaio. Ele se ofendeu e não disse mais nada até o fim da visita.', -8, 1], ['Olhar para trás, procurando {N}', 'Você olhou para trás, procurando {N}. A vizinha olhou também. Vocês procuraram pela casa por um bom tempo.', -5, 1]]],
    ['🫂', 'Na rua, alguém abraçou você e disse que nunca esqueceu aquele verão. Você nunca viu essa pessoa.', [['“Eu também não”', 'Foi um abraço comprido. Você mandou para {N} um ponto de interrogação. Voltou um ponto final.', -5, 1], ['Pedir desculpas', 'Você pediu desculpas. Foi aceito. {N} disse que você resolveu em seis segundos uma coisa de onze anos.', -12, 1], ['“Que verão?”', 'A pessoa foi embora andando de costas. {N} só voltou a tocar no assunto anos depois, para dizer que era uma história comprida.', 25, 0]]],
    ['🦴', 'Um tio pediu que você contasse, com as suas palavras, como foi que quebrou o braço aos nove. Quem quebrou foi {N}.', [['Contar com gestos', 'Você usou o braço errado. Ninguém comentou, porque a história estava boa.', 6, 1], ['“Você conta melhor”', 'Ele conta mesmo. Agora o braço quebrou em três lugares, e tinha um cavalo.', -8, 1], ['“Que braço?”', 'A sala ficou com um silêncio de pronto-socorro.', 25, 0]]],
    ['✍️', 'No banco, a assinatura tinha que ser igual à da ficha. Quem assinou a ficha foi {N}, aos onze anos, com uma estrelinha no fim.', [['Fazer a estrelinha', 'Você fez a estrelinha. Saiu com cinco pontas, de primeira. A gerente disse que hoje em dia ninguém mais assina assim.', -8, 1], ['“Eu cresci”', 'O rapaz do caixa achou triste e deixou passar.', 4, 1], ['Assinar normal', 'Você assinou do seu jeito. Chamaram a gerente, a ficha e uma segunda gerente.', 25, 0]]],
    ['🎂', 'Fizeram o seu bolo preferido, de ameixa. O seu preferido é o de cenoura. O de ameixa é o de {N}.', [['Repetir', 'Você repetiu. Vão fazer bolo de ameixa para você até o fim dos seus dias.', -10, 1], ['Pôr no vaso', 'Você pôs a fatia no vaso. A planta morreu na quinta-feira. Ninguém ligou uma coisa à outra.', 5, 1], ['“Nunca gostei”', 'Foram buscar o vídeo de um aniversário antigo. Olharam para a tela, depois para você, depois para a tela.', 25, 0]]],
    ['🕳️', 'A escola abriu a cápsula do tempo e achou uma carta sua para você. Querem que você leia em voz alta.', [['Ler com emoção', 'Estava escrito “se você não é você, devolve o meu nome”. Você leu “devolve o meu boné”. Aplaudiram.', 0, 1], ['Dizer que é íntimo', 'Você disse que era íntimo. Respeitaram, tiraram uma cópia e puseram no mural.', 8, 1], ['Passar para outra pessoa ler', 'Você passou para outra pessoa ler. Ela leu devagar, e a última linha duas vezes.', 25, 0]]],
    ['🏊', 'Acharam a sua medalha de natação e pediram para ver você atravessar a piscina do clube. Quem nadava era {N}.', [['Nadar cachorrinho, com pose', 'Você atravessou nadando cachorrinho. Disseram que a técnica evoluiu muito desde aquela época.', 6, 1], ['Dizer que esqueceu a touca', 'Você disse que esqueceu a touca. Regra é regra. O salva-vidas concordou com você e quase chorou.', -6, 1], ['Pular de cabeça', 'Você pulou de cabeça. Tiraram você com a vara da rede, e veio folha junto.', 25, 0]]],
    ['📝', 'Apareceu um bilhete embaixo da sua porta: “Eu sei o que vocês fizeram na sexta série”.', [['Responder “quanto?”', 'Você respondeu “quanto?”. Veio outro bilhete: “Vocês colaram chiclete no meu caderno. Quero um caderno”. Você comprou o caderno.', -5, 1], ['Não responder', 'Você não respondeu. Veio outro bilhete, pedindo desculpas. Era na porta do lado.', 0, 1], ['Perguntar aos vizinhos quem foi', 'Você perguntou a nove vizinhos o que eles sabiam. Eles não sabiam de nada. Agora sabem.', 25, 0]]]
  ];
  const DOIS = [5, 6]; // as cenas em que o gêmeo ou a gêmea precisa estar por aí
  const DIA = [
    '{N} abriu a porta de casa e entregou a chave, a agenda e um beijo na testa. Todo mundo lá perguntou do seu joelho. Você disse que ia bem. É um joelho excelente.',
    'De tarde, na rua, alguém gritou o seu nome, o de verdade. Pela primeira vez em anos, era com você.',
    'Vocês combinaram de destrocar às seis, na esquina. Às seis, cada um já vinha andando para a casa errada, e houve uma dúvida sobre qual era a errada.',
    'Você passou o dia sendo {N}. {N} passou o dia sendo você, pagou uma conta sua e brigou com um primo. Você disse que faria a mesma coisa. Ficou provado.',
    'Você almoçou na casa de {N}. Um cachorro olhou para você com muita educação e foi chamar alguém.',
    'Assinou o nome antigo num papel, para ver. Saiu com a letra dos doze anos.',
    'Você foi à reunião de condomínio de {N} e foi eleit@. {N} ainda não agradeceu.'
  ], DIASO = ['Você passou o dia com o nome de antes. Na padaria perguntaram, e você disse. Escreveram certo no copo.', 'Você marcou uma mesa no nome de {N}. Quando chamaram, demorou um pouco a levantar.', 'Você assinou o nome antigo no livro de visitas de um museu pequeno. É o único lugar em que estão os dois, um embaixo do outro.'];
  const OUTRO = ['{N} ganhou um prêmio no trabalho com o nome que era seu. Você bateu palmas da terceira fila, com orgulho dos dois.', 'A escola mandou uma carta para {N}, sobre uma advertência da sexta série. A advertência era sua. {N} assinou.', 'Um parente disse que você e {N} estão cada vez mais diferentes. Vocês não souberam se era elogio.', '{N} esqueceu o próprio aniversário. Ligou para saber que dia era. É o mesmo do seu.', 'Alguém gritou “{N}!” no meio da feira. Duas pessoas olharam: você e um feirante.', 'O plano de saúde pediu um exame antigo de {H}. Você teve que perguntar a {N} como foi que saiu.', '{N} renovou a carteira de identidade e mandou a foto para você, sem legenda.'];
  const COMBINA = ['Vocês repassaram a infância {um do outro|uma da outra} na mesa da cozinha. Empataram em catapora.', '{N} trouxe uma lista: alergias, apelidos, quem deve desculpas a quem. Tinha uma página só de tias.', 'Vocês treinaram o jeito de andar {um do outro|uma da outra}. {N} faz o seu muito bem. Chega a dar vergonha do seu.', '{N} fez uma prova oral com você. Você errou o nome do hamster e refez o módulo inteiro.', 'Vocês combinaram um sinal para emergência. É coçar a orelha. {N} coça a orelha desde pequen@.', 'Vocês trocaram as fotos de antes dos doze. Em metade delas nem {N} sabe quem é quem.'];
  const REACAO = {
    par: [x => `“Qual dos dois foi ao nosso primeiro encontro?”, perguntou ${x}. “Eu.” “E ao segundo?” Você não sabia que tinha havido dois.`, x => `${x} pensou bastante e perguntou como devia chamar você agora. Vocês testaram o nome antigo por uma tarde. Ninguém atendeu.`],
    filho: [x => `“Então o meu sobrenome é qual?” É o mesmo. “Ah”, disse ${x}, e voltou ao que estava fazendo.`, x => `${x} quis saber se isso cancelava algum castigo. Não cancelava.`],
    amigo: [x => B.G.me.age > 44 ? `${x} contou um segredo em troca. Era pior que o seu. Vocês combinaram nunca mais tocar em nenhum dos dois.` : `${x} já sabia desde a sexta série. “Você parou de roer unha numa segunda-feira.” Nunca falou nada porque achou que você tinha percebido.`, x => `${x} jurou segredo e pediu para contar só para uma pessoa. Era você.`, x => `${x} ouviu tudo, fez que sim com a cabeça e perguntou se aquilo era um pedido de dinheiro.`],
    irmao: [(x, P) => `${x} ficou sem falar com você por uma semana. O motivo era não ter sido chamad${oa(P)} para a troca.`, x => `“Eu sei”, disse ${x}. “Fui eu que emprestei o lápis para a prova.”`, x => `${x} perguntou se ainda dava para entrar na troca. Você explicou que precisava ter a mesma cara.`],
    avo: [x => `“Por que você acha que eu chamo todo mundo de meu bem?”, disse ${x}.`],
    pai: [() => 'Seu pai largou a chave de fenda. “Eu passei anos dando bronca {no errado|na errada}?” Passou. Ele fez uma conta de cabeça. “Bom. {O outro|A outra} também merecia.”'],
    resto: [x => `${x} escutou até o fim e disse que na família tinha coisa pior. Não quis dizer qual.`, x => `${x} agradeceu a confiança e anotou os dois nomes na mão.`]
  };
  const BANHO = (q, v, b) => `Vocês tinham três semanas, a fitinha caiu${b || ''}, e ${q} ${v} de volta em quem chorava mais`;
  const irma = G => id(G.ql.g), nv = G => { const x = irma(G); return x ? n(x) : 'a outra pessoa'; }, tx = (G, s) => gx(s).replace(/\{N\}/g, nv(G)).replace(/\{H\}/g, G.me.first);
  const sabem = G => lst(G.ql.ct), PAR = ['conjuge', 'noivo', 'namorado'];
  const ouvintes = G => B.npcs(PAR.concat('filho', 'melhoramigo', 'irmao', 'amigo', 'avo', 'pai', 'neto', 'tio', 'primo')).filter(x => x.age >= 8 && !x.away && x.id !== G.ql.g && x !== paiMae(G) && !sabem(G).includes(x.id)).slice(0, 6);
  const paiMae = G => { const m = B.npcs('mae').find(x => !x.away), k = B.npcs('pai').find(x => !x.away); return m || (k && !sabem(G).includes(k.id) ? k : null); };
  const suspeita = (G, v) => { G.ql.ds = B.clamp((G.ql.ds || 0) + v, 0, 100); }, rel = x => (/^(mae|pai)$/.test(x.rel) ? cap(B.relName(x).toLowerCase()) : n(x));
  QL.vida({
    id: 'trocados', gr: 'meio', ic: '🪞', n: 'Era só até o recreio', idade: 30, bt: 'Atender pelo nome',
    d: 'Aos doze, vocês trocaram de nome para fazer uma prova. Já faz dezoito anos.',
    rg: 'Ninguém percebeu, ninguém quis falar primeiro, e a vida foi acontecendo em volta. Você acorda aos 30 com os documentos de quem nasceu sete minutos depois. Uma vez por ano, alguém pergunta uma coisa que só essa pessoa saberia responder.',
    passado: {
      jobs: ['auxiliar_administrativo', 'recepcionista', 'vendedor_loja', 'atendente_farmacia', 'telemarketing'], sem: /^(im_|cx_|wk_|md_|rl_)/,
      nasce: G => {
        const q = G.ql, x = B.newNpc({ rel: 'irmao', g: G.me.g, age: 0, last: G.me.last, bond: 88, look: G.me.look, int: B.clamp(G.me.int + B.rand(-8, 8)) }); x.av = Object.assign({}, G.me.av); x.gem = 1; G.evDone.s_gemeo_1 = 0; B.setFlag('ql_gemeo', 1);
        Object.assign(q, { g: x.id, ap: 0, ds: 20, dt: 0, ct: [] }); B.memory(`Nasceu com ${B.gp(x, 'um irmão gêmeo', 'uma irmã gêmea')}`, '👯', x.id);
      },
      ano: async (a, G, h) => {
        if (a === 6) h.log(tx(G, 'Você e {N} já dividiam a mesma roupa, o mesmo corte de cabelo e a mesma foto três por quatro. A segunda cópia era de graça.'));
        if (a === 12) { G.ql.y = G.year; h.log(tx(G, 'Prova de matemática. Você e {N} trocaram de carteira e de nome. Era só até o recreio. No recreio choveu, e ninguém saiu da sala.'), 'big'); B.memory('Trocou de nome por uma manhã', '🪞', G.ql.g); }
        if (a === 13) h.log(tx(G, 'Você esperou {N} falar primeiro. {N} esperou você. No Natal, já tinha presente com o nome trocado.')); if (a === 18) h.log('Na carteira de identidade, você assinou o nome que não era seu. A letra saiu ótima. Já eram seis anos de treino.');
        if (a === 22) h.par(); if (a === 26) await h.casa(h.par()); if (a === 28) await h.filho(B.spouse()); if (a === 29) h.amigo(2);
      },
      pronto: (G, h) => {
        const q = G.ql, x = irma(G); if (x) { x.alive = true; delete x.deathYear; delete x.away; x.age = G.me.age; x.bond = Math.max(x.bond, 78); x.hea = Math.max(x.hea || 0, 75); } q.y = q.y || G.year - 18; q.ap = 0; q.ds = 20; q.dt = 0; q.ct = []; delete q.mc;
        if (!G.job) h.emprego(['auxiliar_administrativo', 'recepcionista', 'vendedor_loja']); if (!G.home && !G.rent) h.aluga('Apartamento de 2 quartos', 12000); G.money = B.clamp(G.money, 1500, 40000); G.me.hap = B.clamp(G.me.hap, 48, 72);
        B.log(tx(G, 'Dezoito anos depois da prova, o emprego é seu, a casa é sua, e o nome é de {N}. {N} diz a mesma coisa, com o seu.'), 'big');
      }
    },
    abre: G => { const x = irma(G); if (x) x.av = Object.assign({}, G.me.av); QL.capitulo(QL.def('trocados'), tx(G, 'São três da tarde. O telefone toca, e uma voz pergunta por {N}. Você quase responde. Faz dezoito anos que quase responde.'), [
      { t: '“É engano”', fx: () => { B.stat('hap', 3); return { t: tx(G, 'Era. A voz pediu desculpas e desligou. Dois minutos depois, {N} ligou para avisar que uma voz tinha perguntado por você.'), icon: '📵' }; } },
      { t: '“Sou eu”', fx: () => { B.stat('hap', 6); return { t: 'Saiu sem querer. Do outro lado, ofereceram um plano de internet. Você ouviu até o fim. Fazia tempo que ninguém chamava você assim, ainda mais oito vezes.', icon: '📞', c: 'good' }; } }
    ]); },
    itens: G => {
      const q = G.ql, x = irma(G), viv = mor(x), L = [{ h: 'O nome trocado', r: `${q.ap || 0} de ${LIMPO}` }, { icon: '👀', t: 'Desconfiança da família', s: q.ds >= 70 ? 'Pararam de falar quando você entrou' : q.ds >= 40 ? 'Uma tia anda comparando fotos' : 'Ninguém está olhando', meter: { v: q.ds || 0, c: '#df3e33' } }];
      if (viv) L.push({ av: x, t: n(x), s: `Usa o nome que era seu, afinidade ${Math.round(x.bond)}%`, meter: { v: x.bond } });
      let op = null, A = null;
      L.push(ac({ icon: '😅', t: 'Passar por um aperto', s: 'Alguém perguntou uma coisa que só a outra pessoa saberia', hot: true, k: 'ap', cheio: 'Um susto por ano já está bom', dis: !livre(G), antes: async () => { if (!A) A = APERTO[fp('aperto', APERTO.map((z, i) => i).filter(i => viv || !DOIS.includes(i)))]; op = await QL.pergunta({ icon: A[0], title: 'Um aperto', text: tx(G, A[1]) }, A[2].map(o => tx(G, o[0]))); return op != null; }, fx: () => {
        const o = A[2][op]; suspeita(G, o[2]); let extra = ''; if (o[3]) { q.ap = (q.ap || 0) + 1; B.stat('hap', 5); if (q.ap === LIMPO) B.memory('Passou por oito apertos com o nome trocado', '🪞'); } else B.stat('hap', -3);
        if (q.ds >= 100) { q.ds = 45; q.ap = Math.max(0, q.ap - 1); extra = ' Naquela noite a família fez uma reunião sem você. A pauta era você. Não chegaram a uma conclusão, e um aperto antigo deixou de valer.'; }
        return fala(tx(G, `${(/^.*?[.”?](?= )/.exec(A[1]) || [A[1]])[0]} ${/^“/.test(o[0]) ? `Você ${/\?”$/.test(o[0]) ? 'perguntou' : 'disse'} “${o[0][1].toLowerCase()}${o[0].slice(2)}. ` : ''}${o[1]}`) + extra, A[0], o[3] ? 'good' : 'bad');
      } }));
      if (viv) L.push(ac({ icon: '🗂️', t: `Combinar a história com ${n(x)}`, s: 'Baixa a desconfiança', k: 'cb', cheio: 'Por este ano, a história está combinada', dis: !livre(G), fx: () => { suspeita(G, -25); B.bond(x, 4); return fala(tx(G, fp('combina', COMBINA)), '🗂️', 'good', { nolog: true }); } }));
      const cedo = q.dy != null && G.year - q.dy < 3;
      L.push(ac({ icon: '🔁', t: viv ? 'Destrocar por um dia' : 'Passar um dia com o nome de antes', s: cedo ? 'Ainda estão comentando a última vez' : `${qt(q.dt || 0, 'vez', 'vezes')} até agora`, k: 'dt', dis: cedo || !livre(G), fx: () => { q.dt = (q.dt || 0) + 1; q.dy = G.year; B.stat('hap', 7); if (viv) B.bond(x, 5); if (q.dt === DESTROCA) B.memory('Destrocou de nome pela quarta vez', '🔁', q.g); return fala(tx(G, fp(viv ? 'dia' : 'diaso', viv ? DIA : DIASO)), '🔁', 'good'); } }));
      const O = ouvintes(G), P = paiMae(G); let quem = null;
      if (O.length) L.push(ac({ icon: '🤫', t: 'Contar para alguém', s: sabem(G).length ? `${qt(sabem(G).length, 'pessoa sabe', 'pessoas sabem')}` : 'Ninguém sabe. Nem quem devia', k: 'ct', cheio: 'Uma pessoa por ano. Notícia dessas precisa assentar', dis: !livre(G), antes: async () => { const i = await QL.pergunta({ icon: '🤫', title: 'Contar para quem?', text: 'Depois de dita, a história não volta para dentro.' }, O.map(z => `${rel(z)}${/^(mae|pai)$/.test(z.rel) ? '' : `, ${B.relName(z).toLowerCase()}`}`)); quem = i == null ? null : O[i]; return !!quem; }, fx: () => {
        q.ct = sabem(G).concat(quem.id); suspeita(G, 4); B.bond(quem, 6); B.stat('karma', 2); const k = PAR.includes(quem.rel) ? 'par' : /amigo/.test(quem.rel) ? 'amigo' : REACAO[quem.rel] ? quem.rel : 'resto'; return fala(gx(fp('rea' + k, REACAO[k].map(f => f(n(quem), quem)))), '🤫', 'good');
      } }));
      if (!q.mc) { const pode = sabem(G).length >= 2 || !O.length, w = P ? (P.rel === 'mae' ? 'a sua mãe' : 'o seu pai') : ''; L.push(ac({ icon: '🛁', t: P ? `Contar para ${w}` : 'Abrir a caixa de papéis da sua mãe', s: pode ? (P ? 'É agora' : 'Tem um envelope com os dois nomes') : `Primeiro, treinar com ${qt(2 - sabem(G).length, 'outra pessoa', 'outras pessoas')}`, hot: pode, k: 'mc', dis: !pode || !livre(G), fx: () => {
        q.mc = G.year; suspeita(G, -40); B.stat('hap', 14); if (P) B.bond(P, 10); B.memory(P ? `Contou a troca para ${w}` : 'Achou o envelope com os dois nomes', '🛁', P ? P.id : undefined);
        return fala(P && P.rel === 'mae' ? `Sua mãe escutou até o fim, desligou o fogo e sentou. “No banho”, ela disse. “${BANHO('eu', 'pus')}.” Olhou para você um tempo. “Então acho que agora está certo.”` : P ? `Seu pai olhou para os lados. “Sua mãe me fez jurar”, ele disse. “${BANHO('ela', 'pôs', ' no banho')}.” Olhou para você um tempo. “Então acho que agora está certo.”` : `No envelope tinha duas fitinhas de maternidade e um bilhete da sua mãe: “${BANHO('eu', 'pus', ' no banho')}. Se um dia vocês trocarem de volta, não precisam me contar”. Você leu duas vezes. Então agora está certo.`, '🛁', 'good big');
      } })); } else L.push({ icon: '🛁', t: 'A fitinha do banho', s: `Desde ${q.mc}, ninguém mais sabe quem é quem. Ficou mais fácil` });
      return L;
    },
    ano: G => { const x = irma(G); if (!x || !mor(x)) return; if (JSON.stringify(x.av) !== JSON.stringify(G.me.av)) x.av = Object.assign({}, G.me.av); G.ql.ds = Math.max(0, (G.ql.ds || 0) - 3); if (livre(G) && G.year - (G.ql.oy || 0) >= 4 && B.chance(0.5)) { G.ql.oy = G.year; B.log(tx(G, fp('outro', OUTRO))); } },
    chama: G => `Aqui, o seu nome é ${G.me.first}. ${qt(G.ql.ap || 0, 'aperto', 'apertos')} sem ninguém perceber`,
    fim: G => { const q = G.ql; return q.mc ? `Morreu ${G.me.first}. Ou ${nv(G)}. A família decidiu que tanto faz e pôs os dois nomes na coroa.` : sabem(G).length ? `Foi ${G.me.first} por ${B.anos(G.year - (q.y || G.year))}. ${qt(sabem(G).length, 'pessoa sabia', 'pessoas sabiam')}, e a mãe ficou de fora.` : `Foi ${G.me.first} por ${B.anos(G.year - (q.y || G.year))} e não contou para ninguém. Na lápide, a letra ficou ótima.`; },
    st: [
      { t: `Passar por ${LIMPO} apertos sem ninguém perceber`, ok: G => (G.ql.ap || 0) >= LIMPO, pr: G => prog(G.ql.ap || 0, LIMPO, `${G.ql.ap || 0} de ${LIMPO}, desconfiança em ${Math.round(G.ql.ds || 0)}%`) },
      { t: `Voltar ao nome de antes por um dia, ${DESTROCA} vezes na vida`, ok: G => (G.ql.dt || 0) >= DESTROCA, pr: G => prog(G.ql.dt || 0, DESTROCA, `${G.ql.dt || 0} de ${DESTROCA}`) },
      { t: 'Contar para a mãe de vocês', ok: G => !!G.ql.mc, pr: G => prog(sabem(G).length, 3, sabem(G).length >= 2 ? 'Já dá para contar' : 'Treine com duas pessoas antes') }
    ]
  });
  const CARA = (x, y, cor, ex) => g(x, y, 1.050, p('M-15 34Q-15 14 0 14T15 34z', cor, 1) + c(0, 0, 12, '#e0a573', 1) + [[-10, -8], [-5, -13], [2, -14], [9, -10], [12, -3], [-13, -2]].map(a => c(a[0], a[1], 4.600, '#3a2618', 1)).join('') + p('M-10-3Q0-13 10-3L8-9Q0-15-8-9z', '#3a2618') + ex);
  QL.arte.trocados = () => W('#cfe9e5', p('M80 0h80v100H80z', '#ffe3a3') + CARA(30, 42, '#4a90d9', c(-1, 1, 1.500, K) + c(7, 1, 1.500, K) + p('M0 7q3 2 6 0', '', 1.700)) + CARA(130, 42, '#ff6b8b', c(-7, 1, 1.500, K) + c(1, 1, 1.500, K) + p('M-6 7q3 2 6 0', '', 1.700)) +
    r(48, 28, 64, 42, '#fff', 1, 5) + p('M48 42V33Q48 28 53 28H107Q112 28 112 33V42z', '#df3e33', 1) + t(80, 38.500, 'MEU NOME É', 7.500, '#fff') + p('M57 57q4-9 7 0t7 0 7 0 7 0 7 0', '', 2.200, '#8d93a6') + p('M55 58L98 51M56 52L99 59', '', 2.400, '#df3e33') + t(104, 60, '?', 14) +
    p('M56 80h48l-6-5M104 80l-6 5', '', 2.600) + p('M104 88H56l6-5M56 88l6 5', '', 2.600));
}

// ======================================================================
// SETE MOLDURAS
// ======================================================================
if (S.foto && S.foto.batidas) {
  const OH = S.foto, INTERVALO = 8, SOFA = 3, VERSO = ['Não', 'deu', 'tempo', 'de', 'tirar.', 'Tira', 'você.'], ANTIGOS = ['avo', 'mae', 'pai', 'sogro', 'tio'], NOVOS = ['filho', 'neto', 'sobrinho'];
  const m = G => (G.ql.mo && typeof G.ql.mo === 'object' ? G.ql.mo : (G.ql.mo = {})), cheias = G => MOLD.filter(x => m(G)[x.k]).length, perto = k => B.npcs(k).filter(x => !x.away);
  const enche = (G, k, leg, txt, ic) => { m(G)[k] = [G.year, leg]; const i = MOLD.findIndex(x => x.k === k); B.stat('hap', 7); if (cheias(G) === 1) B.memory('Pendurou a primeira foto na parede das molduras', '🖼️'); return fala(`${txt} No verso da moldura, a lápis, estava escrito “${VERSO[i]}”${/\.$/.test(VERSO[i]) ? '' : '.'}`, ic, 'good'); };
  const pessoa = (L, G, f) => { const x = B.pick(L); return x || f || null; }, dela = x => (/^(mae|pai)$/.test(x.rel) ? cap(B.relName(x).toLowerCase()).replace(/^(Mãe|Pai)$/, s => (s === 'Mãe' ? 'Sua mãe' : 'Seu pai')) : n(x));
  const MOLD = [
    { k: 'bicho', ic: '🐾', t: 'Um bicho olhando para a câmera', s: G => (G.ql.tb ? qt(G.ql.tb, 'foto do instante seguinte', 'fotos do instante seguinte') : 'Já é difícil com gente'), f: G => {
      const b = perto('pet')[0], x = b ? b.first : 'O gato do vizinho'; G.ql.tb = (G.ql.tb || 0) + 1; if (G.ql.tb < 3 && B.chance(0.5)) return fala(fp('rabo', ['Saiu um rabo. É um bom rabo, mas a etiqueta é clara.', 'Saiu o tapete, com muita nitidez.', `${x} olhou para a câmera, olhou para você, olhou para a câmera e, na hora do clique, olhou para uma mosca. A mosca saiu bem.`]), '🐾', '', { nolog: true });
      return enche(G, 'bicho', b ? `${x}, por um segundo` : 'O gato do vizinho, contrariado', b ? `${x} olhou para a câmera por um segundo inteiro. Você tem quarenta fotos do segundo seguinte.` : 'O gato do vizinho olhou para a câmera como quem confere um documento. Saiu melhor do que você em qualquer foto.', '🐾'); } },
    { k: 'odeia', ic: '🖐️', t: 'Quem não gosta de foto', s: () => 'Toda família tem. Às vezes é a família toda', f: G => {
      const x = pessoa(perto(['irmao', 'pai', 'mae', 'tio', 'conjuge', 'melhoramigo', 'amigo', 'filho', 'sogro']).filter(z => z.age >= 12), G), nm = x ? dela(x) : 'O porteiro'; G.ql.to = (G.ql.to || 0) + 1; if (G.ql.to < 3 && B.chance(0.45)) return fala(fp('foge', [`${nm} viu a câmera e lembrou de uma panela no fogo. Não tinha panela.`, `${nm} se ofereceu para bater a foto. É assim que escapa há anos.`, `${nm} ficou atrás de uma planta até você desistir. A planta saiu ótima.`]), '🖐️', '', { nolog: true });
      return enche(G, 'odeia', `A mão ${x ? de(x) : 'do porteiro'}`, `Saiu uma mão aberta na frente da lente e, entre dois dedos, um olho. ${nm} mandou apagar. Uma semana depois, pediu uma cópia.`, '🖐️'); } },
    { k: 'tres', ic: '🪆', t: 'Três gerações', s: G => (tresG(G) ? 'Estão as três por aí, em salas diferentes' : 'A etiqueta não diz de quê'), f: G => {
      const T = tresG(G); if (T) { const L = T.map(x => (x ? dela(x) : 'você')); return enche(G, 'tres', T.map(x => (x ? n(x) : 'você')).join(', '), `${cap(L[0])}, ${L[1]} e ${L[2]} no mesmo sofá, que afundou em três alturas. Na hora do clique, piscou todo mundo junto.`, '🪆'); }
      return enche(G, 'tres', 'Três chaleiras', 'A etiqueta não dizia de quê. Você fotografou a chaleira da sua avó, a da sua mãe e a sua, que já está pior que as outras duas.', '🫖'); } },
    { k: 'pose', ic: '🧍', t: 'A mesma pose, anos depois', s: G => { const s = G.ql.ps; if (!s) return 'Precisa de duas fotos, e de paciência entre elas'; const k = s[0] + INTERVALO - G.year; return k > 0 ? `A primeira é de ${s[0]}, com ${s[2]}. Volte em ${s[0] + INTERVALO}` : `A primeira é de ${s[0]}, com ${s[2]}. Já dá para fazer a segunda`; }, dis: G => !!G.ql.ps && G.year - G.ql.ps[0] < INTERVALO, f: G => {
      const s = G.ql.ps; if (!s) { const x = pessoa(perto(['conjuge', 'melhoramigo', 'irmao', 'filho', 'amigo', 'noivo', 'namorado']).filter(z => z.age >= 5 && z.age < 60), G); G.ql.ps = [G.year, x ? x.id : 0, x ? n(x) : 'um poste']; B.stat('hap', 3); return fala(x ? `Você e ${n(x)} encostaram no muro, braços cruzados, cara de capa de disco. A primeira foto está feita. A segunda é daqui a ${INTERVALO} anos.` : `Você encostou num poste, de braços cruzados, com cara de capa de disco. A primeira foto está feita. A segunda é daqui a ${INTERVALO} anos.`, '🧍', 'good'); }
      const x = s[1] ? B.npc(s[1]) : null, k = B.anos(G.year - s[0]); if (s[1] && !mor(x)) return enche(G, 'pose', `Você, no lugar de sempre, e o de ${s[2]}`, `Você voltou ao mesmo muro, ${k} depois, cruzou os braços e deixou o espaço de ${s[2]} do tamanho certo.`, '🧍');
      return enche(G, 'pose', `Você e ${s[2]}, ${k} depois`, s[1] ? `Mesmo muro, mesmos braços cruzados, ${k} depois. ${s[2]} disse que não mudou nada. O muro foi quem mais mudou.` : `Mesmo poste, mesmos braços cruzados, ${k} depois. O poste está mais torto. Pode ser você.`, '🧍'); } },
    { k: 'vazia', ic: '🛋️', t: 'Ninguém, para variar', s: () => 'A casa vazia. Vai ter que esperar todo mundo sair', f: G => enche(G, 'vazia', 'A sala, sem ninguém', 'Você esperou todo mundo sair, ligou o temporizador e saiu também, para ficar direito.', '🛋️') },
    { k: 'novo', ic: '🚶', t: 'Alguém que você ainda não conhece', s: () => 'Tem que ser depressa', f: G => { const f = B.chance(0.5), nm = B.freshName(f ? 'f' : 'm', G.country); return enche(G, 'novo', `${nm}, por enquanto`, `Você parou ${f ? 'uma moça' : 'um rapaz'} na calçada e explicou a etiqueta. ${f ? 'Ela' : 'Ele'} achou justo e posou. Chama-se ${nm}. Agora você conhece, e a foto já não serve. Ficou assim mesmo.`, '🚶'); } },
    { k: 'camera', ic: '🤳', t: 'Quem está segurando a câmera', s: G => (cheias(G) < 6 ? 'Esta fica por último. Está escrito na etiqueta' : 'Só falta esta'), dis: G => cheias(G) < 6, f: G => { B.memory('Encheu as sete molduras da parede', '🖼️'); const R = enche(G, 'camera', 'Você, sem um pedaço da testa', 'Você virou a câmera para o próprio rosto. Sobrou teto e faltou testa.', '🤳'); R.t += ` Você virou as sete e leu na ordem: “${VERSO.join(' ')}”`; return R; } }
  ];
  // três gerações vivas e por perto: null é você
  const tresG = G => { const v = perto(ANTIGOS).filter(x => x.age >= G.me.age + 14)[0], f = perto('filho')[0], nt = perto('neto')[0]; return v && (f || nt) ? [v, null, f || nt] : f && nt ? [null, f, nt] : null; };
  const fotos = G => OH.batidas(G).filter(f => f.y >= (G.ql.y0 || 0) - 2).length, frase = G => VERSO.map((v, i) => (m(G)[MOLD[i].k] ? v : '____')).join(' ');
  const ETIQ = ['“Hoje, qualquer hora”', '“Quem riu primeiro”', '“O que você estava fazendo em vez disto”'];
  const VISITA = ['Uma visita parou na frente de uma moldura vazia e disse que ficou a sua cara.', 'Perguntaram quem era na moldura vazia. Você disse que ainda não sabia. Mudaram de assunto com muito tato.', 'Uma criança desenhou um homem de chapéu dentro de uma das molduras vazias. Você deixou por uma semana. Ele fez falta depois.', 'Uma moldura vazia caiu da parede. Você procurou a foto no chão por um tempo.', 'O técnico da internet elogiou a coleção. Disse que a terceira era a mais forte. A terceira estava vazia.'];
  QL.vida({
    id: 'molduras', gr: 'meio', ic: '🖼️', n: 'Sete pregos na parede', idade: 34, bt: 'Procurar o martelo',
    d: 'A sua tia-avó deixou sete molduras para você. Vazias, com etiqueta.',
    rg: 'Cada etiqueta diz o que devia estar ali. Dá para encher uma por ano, quando a pessoa certa para quieta. No verso de cada uma tem uma palavra a lápis, e as palavras estão em ordem.',
    passado: {
      jobs: ['auxiliar_administrativo', 'vendedor_loja', 'recepcionista', 'auxiliar_biblioteca', 'caixa_supermercado'], sem: /^(cx_|wk_|md_|bc_|oh_)/,
      ano: async (a, G, h) => {
        if (a === 7) h.log('Na casa da sua tia-avó tinha uma parede cheia de molduras vazias. Você perguntou de quem eram. “De quem chegar”, ela disse, e serviu bolo.'); if (a === 16) h.log('Sua tia-avó levou uma câmera para a festa de fim de ano. Na hora da foto, faltou filme. Ela disse que ficava para o ano que vem.');
        if (a === 24) h.par(); if (a === 28) await h.casa(h.par()); if (a === 30) await h.filho(B.spouse()); if (a === 32) h.amigo(1);
      },
      pronto: (G, h) => {
        const q = G.ql; q.d = B.freshName('f', 'BR'); q.mo = {}; q.y0 = G.year; delete q.ps; delete q.o; if (!G.job) h.emprego(['auxiliar_administrativo', 'vendedor_loja', 'recepcionista']); if (!G.home && !G.rent) h.aluga('Casa com uma parede comprida', 11400);
        G.money = B.clamp(G.money, 1500, 40000); G.me.hap = B.clamp(G.me.hap, 48, 72); B.memory(`Herdou sete molduras vazias da tia-avó ${q.d}`, '🖼️'); B.log(`Sua tia-avó ${q.d} deixou a casa para uns, os móveis para outros e, para você, sete molduras. Cada uma veio com uma etiqueta e nenhuma foto.`, 'big');
      }
    },
    abre: G => QL.capitulo(QL.def('molduras'), `A caixa veio amarrada com barbante. Dentro, sete molduras embrulhadas em jornal, sete pregos e nenhuma foto. Em cada uma, a letra da sua tia-avó ${G.ql.d}: “Um bicho olhando para a câmera”. “Quem não gosta de foto”. “Alguém que você ainda não conhece”.`, [
      { t: 'Pendurar as sete, vazias', fx: () => { B.stat('hap', 6); return { t: 'Ficaram tortas de um jeito que parece decisão. Você deu três passos para trás. A parede deu a impressão de estar esperando.', c: 'good', icon: '🔨' }; } },
      { t: 'Ligar para a família e perguntar', fx: () => { B.stat('int', 2); return { t: 'Cada parente contou uma história diferente. Só combinavam numa coisa: ela vivia com a câmera na bolsa e nunca lembrava de pôr filme.', icon: '📞' }; } }
    ]),
    itens: G => {
      const q = G.ql, k = cheias(G), L = [{ h: 'A parede', r: `${k} de 7` }];
      for (const x of MOLD) { const v = m(G)[x.k]; L.push(v ? { icon: '🖼️', t: v[1], s: `“${x.t}”, ${v[0]}`, r: '✓' } : ac({ icon: x.ic, t: `“${x.t}”`, s: x.s(G), k: 'mold', cheio: 'Uma moldura por ano. O prego precisa descansar', dis: !livre(G) || (x.dis && x.dis(G)), fx: () => x.f(G) })); }
      if (k) L.push({ note: `No verso, na ordem: “${frase(G)}”` });
      const D = OH.devida && OH.devida(G); L.push({ icon: '🛋️', t: 'A foto do sofá', s: D ? 'Dá para chamar todo mundo agora' : 'A próxima é na outra fase da vida', r: String(fotos(G)), go: !!D, dis: !D || !livre(G), fn: () => { if (OH.vista && !OH.semDedo()) UI().push(OH.vista()); else UI().act(() => { const f = OH.auto(G); return fala(`${f && f.s && f.s.length > 4 ? 'A família sentou, reclamou e ficou para sempre.' : 'Você sentou no meio do sofá, sem ninguém para reclamar do seu cotovelo.'} ${(f && f.l) || ''}`.trim(), '📷', 'good'); }); } });
      if (k === 7 && !q.o) { const F = perto(NOVOS.concat('conjuge', 'irmao', 'melhoramigo')).filter(x => x.age >= 3).slice(0, 5); let w = 0, e = 0; L.push(ac({ icon: '🔨', t: 'Pendurar mais uma, vazia', s: 'Com uma etiqueta sua', hot: true, k: 'oit', dis: !livre(G), antes: async () => { if (F.length) { w = await QL.pergunta({ icon: '🔨', title: 'De quem vai ser?', text: 'A oitava moldura já tem dono. Falta escolher quem.' }, F.map(x => n(x))); if (w == null) return false; } e = await QL.pergunta({ icon: '🏷️', title: 'O que vai na etiqueta?', text: 'Sua letra saiu parecida com a dela.' }, ETIQ); return e != null; }, fx: () => {
        const x = F[w]; q.o = [x ? n(x) : 'quem chegar', ETIQ[e], G.year]; B.stat('hap', 12); B.memory(`Pendurou uma moldura vazia para ${q.o[0]}`, '🔨', x ? x.id : undefined); if (x) B.bond(x, 8);
        return fala(x ? `${n(x)} leu a etiqueta, ${ETIQ[e]}, olhou para a moldura vazia e perguntou o que devia estar ali. Você disse que ainda não sabia. No verso, você já tinha escrito uma palavra a lápis.` : `Você pendurou a oitava e escreveu na etiqueta: ${ETIQ[e]}. No verso, a lápis, pôs uma palavra só. Fica para quem chegar.`, '🔨', 'good big');
      } })); } else if (q.o) L.push({ icon: '🏷️', t: `A oitava, para ${q.o[0]}`, s: `${q.o[1]}, ${q.o[2]}. Continua vazia, como deve ser` });
      return L;
    },
    ano: G => { if (livre(G) && cheias(G) < 7 && G.year - (G.ql.vy || G.ql.y0 || 0) >= 4 && B.chance(0.5)) { G.ql.vy = G.year; B.log(fp('visita', VISITA)); } },
    chama: G => `${cheias(G)} de 7 molduras com foto`,
    fim: G => { const k = cheias(G), o = G.ql.o; return o ? `A parede tem sete fotos e uma moldura vazia. ${o[0] === 'quem chegar' ? 'Alguém' : o[0]} já procurou a câmera.` : k === 7 ? 'As sete molduras estão cheias. A tia-avó teria achado as fotos tremidas e servido bolo.' : k ? `Deixou ${qt(k, 'moldura cheia', 'molduras cheias')} e ${qt(7 - k, 'vazia', 'vazias')}. A caixa e o barbante estão guardados.` : 'As sete molduras seguem vazias, agora com mais um dono.'; },
    st: [
      { t: 'Encher as sete molduras', ok: G => cheias(G) >= 7, pr: G => prog(cheias(G), 7, `${cheias(G)} de 7`) },
      { t: `Juntar a família para ${SOFA} fotos do sofá, em fases diferentes da vida`, ok: G => fotos(G) >= SOFA, pr: G => prog(fotos(G), SOFA, `${fotos(G)} de ${SOFA}`) },
      { t: 'Pendurar a oitava, vazia, para outra pessoa', ok: G => !!G.ql.o, pr: G => (G.ql.o ? [1, `Para ${G.ql.o[0]}`] : [cheias(G) / 8, cheias(G) < 7 ? 'Primeiro, as sete' : 'O prego já está na parede']) }
    ]
  });
  const M = (x, y, w, h, a, cor, i) => `<g transform="translate(${x} ${y}) rotate(${a})">${r(-w / 2, -h / 2, w, h, cor, 1, 2) + r(-w / 2 + 4, -h / 2 + 4, w - 8, h - 8, '#fff6df', 1.500, 1) + (i || '') + p(`M0 ${-h / 2}v-4`, '', 1.600) + c(0, -h / 2 - 5, 1.300, K) + r(-6, h / 2 + 2, 12, 5, '#fff', 1.200, 1)}</g>`;
  QL.arte.molduras = () => W('#bfd8d2', [12, 36, 60, 84, 108, 132, 156].map(x => p(`M${x} 0V86`, '', 5, '#b3cfc8')).join('') + r(0, 86, 160, 14, '#a86f3c', 1) + M(26, 38, 28, 24, -4, '#c98a52') + M(60, 34, 24, 28, 3, '#df3e33') + M(94, 38, 30, 22, -2, '#ffc83d') + M(130, 36, 26, 28, 5, '#4a90d9') + M(40, 70, 26, 18, 3, '#8f6bd8') + M(76, 71, 24, 20, -5, '#35a15d') +
    M(112, 71, 30, 20, 2, '#c98a52', p('M-7 6V0Q-7-5 0-5T7 0V6z', '#3a2618') + p('M-6-3l0-5 4 3M6-3l0-5-4 3', '#3a2618') + c(-2.600, -1, 1.200, '#ffe45c') + c(2.600, -1, 1.200, '#ffe45c')));
}
})();
