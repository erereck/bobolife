/* BoboLife — O rival da sua vida (prefixo rv_, estado G.rv).
   Uma pessoa que cresce em paralelo a você. A rivalidade nasce entre os 7 e os 25 anos, por um motivo pequeno e concreto
   (o último pastel, dois vulcões iguais, um pênalti, uma caneta, uma etiqueta, um moletom), rende um apelido que atravessa a vida
   e volta poucas vezes: no espelho dos seus marcos, na queda, na virada (o lado dela da história), no desfecho e no velório.
   No máximo um popup a cada 6 anos e uma linha no diário a cada 2. Tela "Placar da vida" no perfil, em Pessoas. */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
const RV = B.sys.rival = {};
const UI = () => B.ui;
const P$ = x => B.price(x);

const GAP = 6;       // anos entre um popup e outro
const LGAP = 2;      // anos entre uma linha e outra (e entre linha e popup)
const MAXP = 6;      // popups com a pessoa viva (na prática, 4 ou 5)
const MAXL = 11;     // linhas de diário por vida

// ======================================================================
// ESTADO — G.rv (compacto; saves antigos não têm)
//   q: 1 se esta vida tem rival · pl/pa: origem planejada e idade · id: NPC · o: origem · c: escolha da origem (0-2)
//   ok: a cena de origem foi respondida · ap: apelido que você ganhou · w: quem levou o duelo (m, r, x)
//   y0/a0: ano e idade · ct: país onde a pessoa está · x: detalhes da origem (quem ajudou, curso, ex, gol...)
//   fg: fogo da rivalidade (0-100) · h: cenas vividas [[ano, idade, cena, escolha]] · u: linhas já usadas { id: ano }
//   lp/np: ano do último popup e total · ll/nl: idem para linhas · vt: ano em que você soube o lado dela
//   v: a vida dela { lvl, m2, m3, pat, cas, cj, fi, q, qh, fac } · sn/dv: retrato do ano anterior e o que mudou na sua vida
//   ap2: aposta aberta · des/fim: desfecho escolhido e vivido · seg: ajuda anônima · sg: filho do casamento dos filhos
//   p: herança da geração anterior { o, c, n, pn, pg, rn, rg, vt, fim }
// ======================================================================
const S = (G = B.G) => (G && G.rv && typeof G.rv === 'object' ? G.rv : null);
const riv = (G = B.G) => { const s = S(G); return s && s.id && s.o ? (G.npcs.find(p => p.id === s.id) || null) : null; };
const LOVE = ['namorado', 'noivo', 'conjuge'];
const val = (v, ...a) => (typeof v === 'function' ? v(...a) : v);
const cap = B.cap;
const fromG = (g, m, f) => (g === 'f' ? f : m);

// contexto que todo texto recebe
const K = (G = B.G) => {
  const s = S(G), r = riv(G); if (!s || !r || !OR[s.o]) return null;
  arruma(s);
  return { G, s, r, o: OR[s.o], x: s.x || {}, v: s.v || {}, c: s.c || 0, n: Math.max(0, G.year - (s.y0 || G.year)), b: r.bond ?? 40 };
};
const frio = k => k.b < 38;
const quente = k => k.b >= 60;
// o motivo original (o herdeiro da rivalidade continua brigando pelo motivo dos pais)
const base = k => (k.s.o === 'heranca' && k.s.p && OR[k.s.p.o] ? OR[k.s.p.o] : k.o);

// texto: {m|f} gênero de quem é rival · <m|f> o seu · [m|f] a dupla · %R nome · %N apelido · %A "12 anos" · %D "do pastel" · %M "o pastel"
const T = (t, k = K()) => {
  if (t == null || !k) return t;
  return String(t)
    .replace(/%R/g, k.r.first).replace(/%N/g, k.s.ap || k.G.me.first).replace(/%A/g, B.anos(Math.max(1, k.n)))
    .replace(/%D/g, () => base(k).d).replace(/%M/g, () => base(k).nm)
    .replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (m, a, b) => (k.r.g === 'f' ? b : a))
    .replace(/<([^<>|]*)\|([^<>|]*)>/g, (m, a, b) => (k.G.me.g === 'f' ? b : a))
    .replace(/\[([^[\]|]*)\|([^[\]|]*)\]/g, (m, a, b) => B.gpar(k.r, a, b));
};
const junto = (G, s) => G.country === s.ct;
const solteiro = k => !k.v.cj;
const fogo = (s, d) => { s.fg = B.clamp((s.fg ?? 50) + d); };
const marca = (G, s, id, c) => { s.h.push([G.year, G.me.age, id, c]); if (s.h.length > 16) s.h.splice(1, s.h.length - 16); };
const viveu = (s, id, c) => s.h.some(x => x[2] === id && (c == null || x[3] === c));
const idadeFi = (G, f) => G.year - f.y;
const filhosAd = (k, a = 12) => (k.v.fi || []).filter(f => idadeFi(k.G, f) >= a);
// quem da família dela fala com você
const parente = k => {
  const f = filhosAd(k, 14)[0];
  if (f) return { t: `${fromG(f.g, 'o filho', 'a filha')}, ${f.n},`, n: f.n, g: f.g };
  if (k.v.cj) return { t: `${fromG(k.v.cj.g, 'o marido', 'a esposa')}, ${k.v.cj.n},`, n: k.v.cj.n, g: k.v.cj.g };
  return { t: 'uma prima', n: 'a prima', g: 'f' };
};
const parG = (p, m, f) => fromG(p.g, m, f);

// ======================================================================
// ORIGENS: motivo, apelido, as pistas do lado dela, a queda, a verdade e o adeus
// ======================================================================
const PASTEL_VT = '{Ele|Ela} não queria o pastel. Era {novo|nova} na escola, não conhecia ninguém, e ensaiou a semana toda: ia comprar o último e te oferecer metade, para fazer amizade.';
const qm = k => { // quem montou o vulcão com você
  const p = k.G.npcs.find(z => z.id === k.x.q), rel = p ? p.rel : 'mae';
  const n = { mae: 'sua mãe', pai: 'seu pai', padrasto: p && p.g === 'f' ? 'sua madrasta' : 'seu padrasto', avo: p && p.g === 'f' ? 'sua avó' : 'seu avô' }[rel] || 'sua mãe';
  return { n, N: cap(n), vivo: !!(p && p.alive), g: p ? p.g : 'f' };
};
const curso = k => (k.x.m && B.majorDef(k.x.m) ? B.majorDef(k.x.m).name : 'faculdade');
const formou = k => (k.G.edu.majors || []).includes(k.x.m);
const estuda = k => k.G.edu.stage === 'facul' && k.G.edu.major === k.x.m;

// empregos de camisa social, reunião e chefia (fora do escritório)
const SOCIAL = ['vendedor_loja', 'vendedor_carros', 'corretor_imoveis', 'atendente_farmacia', 'analista_logistica', 'curador_museu', 'caixa_supermercado', 'designer', 'estilista', 'corretor_seguros'];

const OR = {
  // ---------------------------------------------------------------- o último pastel
  pastel: {
    ic: '🥟', nm: 'o pastel', d: 'do pastel', tit: 'O último pastel', min: 8, max: 16, item: 'um pastel', gu: 'metade do pastel', cur: 'Gastronomia',
    ok: G => ['fund', 'medio'].includes(G.edu.stage) && ['BR', 'BO'].includes(G.country),
    txt: k => (k.G.royal
      ? 'Visita oficial a uma escola da cidade. Sobrou um pastel na cantina: queijo, meio torto, o último. A sua mão real e a mão de %R, {aluno novo|aluna nova}, chegaram ao balcão no mesmo segundo. O segurança deu um passo. A tia da cantina, que não se curva para ninguém, decretou: "Se resolvam, que eu tenho louça."'
      : 'Recreio, 10h07. Sobrou um pastel na cantina: queijo, meio torto, o último. A sua mão e a mão de %R, da outra turma, chegaram ao balcão no mesmo segundo. A tia da cantina olhou para uma, olhou para a outra e decretou: "Se resolvam, que eu tenho louça."'),
    ch: [
      { t: 'Pagar e morder ali mesmo', ap: 'Dentada', w: 'm', b: 20, r: 'Você mordeu antes do troco. %R abriu a boca para falar uma coisa, desistiu e falou outra, bem baixo: "Eu tenho boa memória, Dentada." O apelido pegou na escola inteira.', e: 'você mordeu o último pastel antes do troco', pt: 'Ponto seu. {Ele|Ela} alega roubo' },
      { t: 'Dividir no meio', ap: 'Meia Porção', w: 'x', b: 34, r: 'Você partiu com a mão. Saiu torto: o queijo foi todo para um lado, e não foi o {dele|dela}. %R encarou a metade murcha, ficou {vermelho|vermelha} e disse: "Nem dividir você sabe, Meia Porção." E comeu assim mesmo, sem tirar o olho de você.', e: 'você dividiu o último pastel e ficou com o queijo todo', pt: 'Empate contestado: o queijo foi todo para o seu lado' },
      { t: 'Par ou ímpar', ap: 'Ímpar', w: 'r', b: 27, r: 'Você pediu ímpar. Deu par. %R comeu o pastel inteiro na sua frente, devagar, sem piscar, como quem espera alguma coisa. No fim, limpou a mão na calça: "Até amanhã, Ímpar."', e: '{ele|ela} ganhou o último pastel no par ou ímpar e comeu na sua frente', pt: 'Ponto {dele|dela}, no par ou ímpar' }
    ],
    lad: [['Auxiliar de cozinha', 24000], ['Pasteleir{o|a} de feira', 36000], ['Don{o|a} da Pastelaria %N', 66000], ['Don{o|a} de três pastelarias', 110000]],
    sobe: '%R abriu uma pastelaria no centro. Você passou na frente duas vezes para ter certeza: a placa, em letra vermelha, com um pastel sorrindo do lado, diz "Pastelaria %N". É o seu apelido.',
    queda: {
      qmin: 2, tit: 'Passa-se o ponto', seg: 'do aluguel',
      txt: k => `${k.s.u.sobe ? 'A "Pastelaria %N", aquela com o seu apelido na placa, amanheceu com uma folha de caderno colada no vidro' : 'Numa rua em que você nunca passa, uma placa: "Pastelaria %N". O seu apelido da escola, em letra vermelha, com um pastel sorrindo. No vidro, uma folha de caderno'}: "Passa-se o ponto". %R empilhava as cadeiras. ${ult(k)}. {Ele|Ela} te viu e apontou para a placa com o queixo: "Não se ache. Era o nome que pegava."`,
      a: { t: 'Pedir o último pastel e puxar uma cadeira', r: k => `O pastel saiu torto. %R fez as contas num guardanapo, você achou o erro (o aluguel estava somado duas vezes) e vocês ligaram para o dono do ponto ali mesmo. Reabriu na segunda, com um prato novo no cardápio: o "%N Especial", que ${['já vem mordido', 'vem com o queijo todo de um lado só', 'só se vende por unidade'][k.c]}.`, e: 'você achou o erro nas contas da pastelaria {dele|dela}' },
      s: { t: 'Pagar seis meses do aluguel e pedir segredo', r: 'O dono do ponto prometeu não contar. A placa continuou lá. %R passou anos agradecendo à tia da igreja, que também nunca desmentiu.', e: 'você viu a pastelaria {dele|dela} quase fechar e não disse nada' },
      p: { t: 'Fotografar a placa e postar', r: 'Você postou a foto com a legenda "%N avisou". Foram 214 curtidas e um comentário, de %R: "Print guardado." A pastelaria fechou na sexta-feira.', e: 'você postou a foto da pastelaria {dele|dela} fechando' },
      i: { t: 'Atravessar a rua', r: 'Você atravessou antes que {ele|ela} pudesse falar. Pelo reflexo da vitrine da farmácia, viu %R descer a placa sozinh{o|a} e ir embora com ela debaixo do braço. {Ele|Ela} não jogou fora. Isso você também viu.', e: 'você atravessou a rua para não falar com {ele|ela}' }
    },
    volta: {
      a: '%R abriu a terceira pastelaria. No discurso, agradeceu "a uma pessoa que sabe somar". Não disse o nome. Olhou.',
      p: '%R voltou: abriu uma pastelaria nova, maior, na rua principal. Do lado do caixa, num quadro com moldura dourada, está o print da sua postagem.',
      i: '%R abriu outra pastelaria, num bairro que você também não frequenta. A placa é a mesma, a que saiu debaixo do braço {dele|dela} naquele dia.'
    },
    fala: k => `"Sobre o pastel. Eu nem queria o pastel. Eu era {novo|nova} na escola, só conhecia a merendeira, e ensaiei desde segunda: ia comprar o último e te oferecer metade. Era o meu plano para fazer amizade." Uma pausa. ${['"Aí você mordeu."', '"Aí você dividiu antes. Roubou a minha fala. Eu não sabia o que dizer e disse a primeira grosseria que veio."', '"Aí eu ganhei no par ou ímpar e perdi a coragem. Comi olhando para você, esperando você pedir um pedaço. Você não pediu."'][k.c]}`,
    vir: [
      { t: '"Ainda dá tempo da metade?"', r: 'Dali vocês foram direto para a primeira pastelaria aberta. Um pastel de queijo, dois guardanapos. %R partiu com a mão. Saiu torto: o queijo foi todo para o seu lado. "Levei %A para acertar isso", disse {ele|ela}.' },
      { t: 'Contar do dia em que você comprou dois', r: 'Você contou: na semana seguinte, comprou dois pastéis para chamar {ele|ela} e desistiu no meio do pátio. Comeu um de cada mão, de raiva. %R ficou uns dez segundos {quieto|quieta}. "A gente é muito [burro|burra]", disse. E era mesmo.' },
      { t: '"Faz tanto tempo. Deixa isso."', r: '%R fez que sim, como quem arquiva um processo. Tinha levado %A para contar aquilo, e você gastou cinco palavras.' }
    ],
    vt: () => PASTEL_VT,
    obj: 'um guardanapo da cantina, com uma mancha de óleo no formato de meio pastel',
    flor: { t: 'Deixar meio pastel do lado das flores', r: 'Você partiu um pastel de queijo e deixou a metade maior do lado das flores. A outra você comeu na calçada, em pé, sem pressa. O queijo tinha ido todo para o lado {dele|dela}. Finalmente.' },
    coroa: { q: 'Chegou com um pastel de queijo embrulhado em guardanapo, partiu no meio e deixou a metade maior do seu lado.', f: 'Ficou na porta, de braço cruzado, até o fim. Mandou a maior coroa do velório: "Para %N. O pastel continua em aberto."', j: 'Deixou um pastel inteiro do lado das flores e foi embora sem falar com ninguém.' },
    decl: 'O pastel era meu. Pode publicar.',
    prov: 'Você mandou entregar meio pastel na casa de %R, sem bilhete. Quarenta minutos depois chegou a resposta: a outra metade, mordida.',
    firma: { n: k => `Pastelaria ${k.s.ap}`, k: 'lanch', ty: 'Lanchonete', ic: '🥟' }
  },
  // ---------------------------------------------------------------- dois vulcões iguais
  vulcao: {
    ic: '🌋', nm: 'o vulcão', d: 'do vulcão', dx: 'A feira dos dois vulcões', tit: 'Dois vulcões', min: 7, max: 14, item: 'um vulcão', gu: 'a medalha de Ciências', cur: 'Química',
    ok: G => ['fund', 'medio'].includes(G.edu.stage) && !G.royal && !!achaQuem(G),
    txt: k => `Feira de ciências. Você e ${qm(k).n} passaram a semana montando um vulcão de bicarbonato na mesa da cozinha. Na bancada do lado, %R trouxe um vulcão igual: mesma cor, mesma altura, a mesma arvorezinha de palito na encosta. A professora parou no meio, com uma medalha só na mão: "Quem copiou de quem?"`,
    ch: [
      { t: 'Apontar para %R', ap: k => fromG(k.G.me.g, 'Delegado', 'Delegada'), w: 'm', b: 18, r: 'Você apontou. %R não se defendeu. Só perguntou, sem levantar a voz: "Como é que você tem tanta certeza, <Delegado|Delegada>?" A medalha veio para você. A pergunta também.', e: 'você apontou o dedo para o vulcão {dele|dela} e ficou com a medalha', pt: 'Ponto seu, com medalha. Ninguém te perguntou como você sabia' },
      { t: 'Juntar os dois numa erupção só', ap: 'Bicarbonato', w: 'x', b: 36, r: 'Dois vulcões, um balde de vinagre. A erupção pegou a professora, o painel da fotossíntese e o diretor. A medalha foi para a maquete do Sistema Solar. %R, de sobrancelha branca, gargalhou, e só depois lembrou que não ia com a sua cara: "Some da minha frente, Bicarbonato."', e: 'os dois vulcões explodiram na cara do diretor', pt: 'Empate técnico, com vítimas' },
      { t: 'Caprichar no vinagre e deixar o vulcão falar', ap: 'Vinagre', w: 'r', b: 27, r: 'O seu entrou em erupção antes da hora e apagou a experiência da frente. O de %R soltou uma espuminha educada. Medalha para {ele|ela}, que nem sorriu: procurou alguém na plateia, não achou e guardou a medalha no bolso. "Fica para o ano que vem, Vinagre."', e: 'o seu vulcão passou do ponto e a medalha foi para {ele|ela}', pt: 'Ponto {dele|dela}. O seu passou do ponto' }
    ],
    lad: [['Estudante de Química', 9000], ['Monitor{|a} do museu de ciências', 32000], ['Curador{|a} do museu de ciências', 62000], ['Diretor{|a} do museu de ciências', 98000]],
    sobe: '%R virou curador{|a} do museu de ciências da cidade. Na entrada, agora tem um vulcão de três metros que solta fumaça de meia em meia hora. Na encosta, uma arvorezinha de palito. A plaquinha não explica por quê.',
    queda: {
      qmin: 1, tit: 'Última erupção', seg: 'da doação',
      txt: k => `Deu no jornal: o museu de ciências vai fechar por falta de visitante. Na foto, {sozinho|sozinha} diante de um vulcão de três metros que não funciona mais, %R, que ainda abre a porta todo dia. A legenda errou o nome {dele|dela}. Da última vez, ${eco(k)}.`,
      a: { t: 'Aparecer no domingo com quarenta litros de vinagre', r: '%R olhou os galões, olhou para você: "Isso vai dar errado, %N." Deu. A espuma chegou na rua, alguém filmou, e no sábado seguinte tinha fila dobrando a esquina. O museu não fechou. O cheiro também não saiu.', e: 'você salvou o museu {dele|dela} com quarenta litros de vinagre' },
      s: { t: 'Fazer uma doação sem nome', r: 'No mês seguinte, uma plaquinha: "Este vulcão voltou a funcionar graças a <um amigo|uma amiga> da ciência". Disseram que %R passa um pano nela toda manhã, tentando adivinhar.', e: 'você leu no jornal que o museu {dele|dela} ia fechar e não disse nada' },
      p: { t: 'Comentar a notícia: "E esse prejuízo, copiou de quem?"', r: 'O comentário teve 90 risadas. %R respondeu com o próprio nome, escrito certo, e mais nada. O museu fechou numa terça-feira. O vulcão ficou lá dentro: não passava na porta.', e: 'você fez piada quando o museu {dele|dela} ia fechar' },
      i: { t: 'Virar a página', r: 'Você virou a página. Na seguinte tinha palavras cruzadas. "Montanha que cospe fogo, seis letras." Você fechou o jornal.', e: 'você leu sobre o fim do museu {dele|dela} e virou a página' }
    },
    volta: {
      a: 'O museu de ciências bateu recorde de público, e %R virou diretor{|a}. Todo ano, no mesmo domingo, tem a Erupção do Vinagre. Você recebe dois convites: um seu e um "para o galão".',
      p: '%R reabriu o museu com dinheiro de fora e o próprio nome na fachada, em letra de um metro. Dá para ler da sua rua.',
      i: '%R comprou o prédio do museu num leilão e reabriu as portas. Disseram que a primeira coisa que {ele|ela} fez foi consertar o vulcão. Disseram, porque você não foi.'
    },
    fala: k => `"Eu copiei. O vulcão. A gente morava na mesma rua, você nunca reparou. Da calçada dava para ver a mesa da sua cozinha: você e ${qm(k).n}, colando palito por palito, toda noite. Lá em casa eu fazia trabalho sem companhia. Eu montei um igual para saber como era." {Ele|Ela} respirou. ${['"Você tinha razão em tudo, <Delegado|Delegada>. Menos no motivo."', '"Quando os dois explodiram, foi a melhor parte do meu ano. Fui para casa e não tinha para quem contar."', '"Aí eu ganhei e a plateia estava vazia. Pendurei a medalha no seu portão. Você nunca achou?"'][k.c]}`,
    vir: [
      { t: 'Convidar {ele|ela} para jantar na sua cozinha', r: k => (qm(k).vivo ? `No domingo, %R entrou na sua cozinha pela primeira vez. ${qm(k).N} serviu o prato {dele|dela} antes de todos e disse: "Eu lembro de você. Ficava ali na calçada. Por que nunca entrou?" %R levou um tempo para conseguir engolir.` : `No domingo, %R entrou na sua cozinha pela primeira vez, e você contou histórias ${qm(k).n.replace(/^seu /, 'do seu ').replace(/^sua /, 'da sua ')} até tarde. {Ele|Ela} já sabia algumas. Tinha visto da calçada.`) },
      { t: k => ['Entregar a medalha', 'Perguntar por que nunca tocou a campainha', 'Contar que a medalha apareceu'][k.c], r: k => [`A medalha estava na gaveta das pilhas. Você entregou no dia seguinte, sem discurso. %R leu o verso, "1º lugar, Ciências", e perguntou se podia mandar gravar o seu nome do lado do {dele|dela}.`, `"Toquei uma vez", disse %R. "Saí correndo antes de alguém abrir." Você lembrava desse dia: ${qm(k).n} xingou os moleques da rua o jantar inteiro. Vocês riram bastante. Depois pararam.`, `Você lembrou: um dia apareceu uma medalha no portão, e ${qm(k).n} guardou na gaveta das pilhas achando que era sua. Continuava lá. Você levou para {ele|ela} no dia seguinte. %R disse que era alergia.`][k.c] },
      { t: '"Então você copiou mesmo."', r: '"Copiei", repetiu %R, com um sorriso que encerrava a conversa. Levou %A para contar, e você só escutou a primeira frase.' }
    ],
    vt: k => `{Ele|Ela} copiou mesmo o vulcão. Morava na sua rua e via da calçada você e ${qm(k).n} colando palito por palito. Na casa {dele|dela}, ninguém ajudava com trabalho de escola. Montou um igual para saber como era.`,
    obj: 'um palito de dente pintado de verde: uma árvore do vulcão',
    flor: { t: 'Deixar um vulcãozinho de bicarbonato', r: 'Você montou um vulcão do tamanho de uma xícara na mesa da cozinha, palito por palito, e pôs do lado das flores. Uma criança perguntou se funcionava. Você fez funcionar.' },
    coroa: { q: 'Colocou uma arvorezinha de palito entre as flores e ficou olhando se ela parava em pé. Parou.', f: 'Mandou uma coroa em formato de cone, com a faixa: "Para %N. O meu soltava fumaça."', j: 'Deixou uma medalha de Ciências do lado das flores. Ninguém soube dizer de quem era.' },
    decl: 'Eram iguais, mas o meu tinha acabamento.',
    prov: 'Você mandou para %R um litro de vinagre com laço de presente. Voltou no mesmo dia, acompanhado de um pote de bicarbonato e um bilhete: "Escolhe a hora e o lugar."',
    firma: { n: k => `Kits de Ciência ${k.s.ap}`, k: 'loja', ty: 'Loja de kits de ciência', ic: '🌋' }
  },
  // ---------------------------------------------------------------- o pênalti
  penalti: {
    ic: '🧤', nm: 'o pênalti', d: 'do pênalti', tit: 'O último pênalti', min: 10, max: 17, item: 'uma luva amarela', gu: 'o troféu do interclasses', cur: 'Educação Física',
    ok: G => ['fund', 'medio'].includes(G.edu.stage) && !G.royal,
    txt: 'Final do interclasses, tudo empatado, último pênalti. A arquibancada batendo o pé. Quem cobra é você. No gol da outra turma, %R, com uma luva amarela de lavar louça no lugar da luva de goleiro.',
    ch: [
      { t: 'Encher o pé', ap: 'Canhão', b: 24, r: k => (k.x.gol ? 'Você fechou o olho e encheu o pé. A bola explodiu no travessão, quicou na linha e o juiz apitou: gol! %R ficou olhando para a linha, depois para você. Não reclamou. Tirou a luva amarela, dedo por dedo. "Parabéns, Canhão."' : 'Saiu um foguete no meio do gol, e no meio do gol estava %R. {Ele|Ela} caiu {sentado|sentada} com a bola no colo e a luva amarela fumegando. "Eu sabia, Canhão."') },
      { t: 'Cavadinha', ap: 'Cavadinha', b: 24, r: k => (k.x.gol ? 'A cavadinha subiu, beijou o travessão, caiu em cima da linha e o juiz apitou: gol! %R ficou olhando para a linha, depois para você. Não reclamou. Tirou a luva amarela, dedo por dedo. "Parabéns, Cavadinha."' : 'A cavadinha subiu bonita, lenta, e desceu no colo de %R, que nem precisou se mexer. A sua turma foi embora em silêncio. "Eu sabia, Cavadinha."') },
      { t: 'Olhar para um lado e bater no outro', ap: 'Migué', b: 24, r: k => (k.x.gol ? 'Você olhou para a direita e bateu na esquerda: travessão, linha, apito. Gol! %R ficou olhando para a linha, depois para você. Não reclamou. Tirou a luva amarela, dedo por dedo. "Parabéns, Migué."' : 'Você olhou para a direita e bateu na esquerda. %R já estava na esquerda, esperando, com a luva amarela aberta. "Eu sabia, Migué."') }
    ],
    e0: k => (k.x.gol ? 'você fez o gol do título contra {ele|ela}' : '{ele|ela} defendeu o seu pênalti na final'),
    w0: k => (k.x.gol ? 'm' : 'r'),
    pt0: k => (k.x.gol ? 'Ponto seu, com travessão e tudo' : 'Ponto {dele|dela}: defendeu com luva de pia'),
    lad: [['Estudante de Educação Física', 9000], ['Professor{|a} de Educação Física', 40000], ['Técnic{o|a} do sub-15 do bairro', 56000], ['Preparador{|a} de goleiros', 95000]],
    sobe: k => (k.x.gol ? '%R é {o novo técnico|a nova técnica} do sub-15 do bairro. Antes do primeiro treino, mandou pintar de novo a linha do gol. Depois mandou pintar outra vez, mais grossa.' : '%R é {o novo técnico|a nova técnica} do sub-15 do bairro. A primeira ordem {dele|dela} foi tirar o cadeado do alambrado, para entrar quem quiser.'),
    queda: {
      qmin: 2, tit: 'O campinho', seg: 'do advogado',
      txt: k => `O campinho do bairro, onde %R treina o sub-15, foi vendido: vai virar estacionamento. O trator já estava ligado. No gol, {sozinho|sozinha}, de luva amarela, {ele|ela}. ${ult(k)}.`,
      a: { t: 'Sentar na marca do pênalti', r: 'Você entrou e sentou na marca do pênalti. Depois sentaram os meninos, as mães dos meninos e o moço do picolé. O tratorista desligou o motor para ver. Saiu no jornal, e a prefeitura descobriu que o terreno era dela. %R te ajudou a levantar: "Boa cobrança, %N."', e: 'você sentou na marca do pênalti e parou um trator' },
      s: { t: 'Pagar um advogado para a associação, sem dizer que foi você', r: 'O processo do campinho ganhou uma advogada caríssima e ninguém soube explicar como. %R perguntou para o bairro inteiro, menos para você.', e: 'você viu o trator no campinho {dele|dela} e não disse nada' },
      p: { t: 'Gritar da calçada: "Defende essa!"', r: '%R ouviu e não virou o rosto. Hoje é um estacionamento de quarenta vagas, e a vaga 1 fica exatamente onde era a marca do pênalti. Você já parou nela. Não contou para ninguém.', e: 'você gritou "defende essa" para {ele|ela} na frente do trator' },
      i: { t: 'Seguir andando', r: 'Você seguiu andando. Da esquina ainda dava para ouvir uma bola batendo no travessão, sem ninguém comemorar.', e: 'você passou reto pelo campinho {dele|dela}' }
    },
    volta: {
      a: 'O campinho ganhou arquibancada, e %R foi {contratado|contratada} por um clube para treinar goleiros. Na marca do pênalti, pintaram um banquinho. É onde você sentou.',
      p: '%R agora prepara os goleiros de um clube grande. Numa entrevista, perguntaram qual foi a defesa mais difícil da carreira. "Um estacionamento", disse {ele|ela}, olhando para a câmera.',
      i: '%R achou outro terreno e montou outro campinho, do outro lado da cidade. No portão, sem cadeado, uma luva amarela pregada na madeira.'
    },
    fala: k => (k.x.gol
      ? '"Aquela bola não entrou. Quicou em cima da linha e saiu. Só eu vi, eu estava em cima do lance. Eu ia falar." Uma pausa. "Aí olhei a sua turma te carregando, e você com uma cara que eu nunca mais vi em ninguém. Deixei. E passei a vida com raiva de você por um gol que eu mesm{o|a} te dei."'
      : '"Eu não adivinhei o seu pênalti. Eu assistia a todos os seus treinos, do outro lado do alambrado. Queria pedir para entrar no time e não tinha coragem. Quando vi, sabia todos os seus chutes de cor." {Ele|Ela} olhou para as mãos. "A luva era da pia da minha mãe. Eu só fui para o gol porque era o jeito de ficar na sua frente."'),
    vir: [
      { t: k => (k.G.me.age <= 68 ? 'Voltar à quadra e bater de novo' : 'Voltar à quadra, só para olhar'), r: k => (k.G.me.age > 68 ? 'Vocês foram até a quadra e ficaram na linha do gol, olhando para o chão. A tinta era outra, o travessão era outro. "Foi aqui", disse %R. "Foi mais para cá", disse você. Discutiram dois palmos de cimento até escurecer.' : k.x.gol ? 'Domingo, portão pulado, a mesma quadra. A bola bateu no travessão e quicou na linha. Vocês ficaram olhando para ela em silêncio. "Entrou", disse %R. "Não entrou", disse você. Foi a primeira vez que cada [um|uma] torceu pelo ponto [do outro|da outra].' : 'Domingo, portão pulado, a mesma quadra. Você bateu no canto de sempre, %R foi no canto de sempre, e a bola parou no meio do caminho, porque ninguém ali tem mais joelho. Vocês ficaram [sentados|sentadas] na grande área até escurecer.') },
      { t: k => (k.x.gol ? 'Devolver o troféu' : 'Contar do dia da bola por cima do alambrado'), r: k => (k.x.gol ? 'O troféu do interclasses segurava uma porta na casa da sua família. Você levou para %R. {Ele|Ela} leu a plaquinha, riu pelo nariz e devolveu: "Fica. Só manda corrigir: empate."' : 'Você contou que sempre soube que tinha alguém ali. Que um dia chutou a bola por cima do alambrado de propósito, para ver se a pessoa devolvia. %R demorou para responder. "Eu devolvi." "Eu sei."') },
      { t: k => (k.x.gol ? '"O juiz apitou, valeu."' : '"Defendeu, está defendido."'), r: k => (k.x.gol ? '"Valeu", disse %R, com a calma de quem tinha decidido isso ainda criança. Depois de %A, {ele|ela} te deu o gol pela segunda vez. Você nem percebeu.' : '"Está", disse %R. Calçou uma luva que não existia, dedo por dedo, e não falou mais nada.') }
    ],
    vt: k => (k.x.gol ? 'A bola não entrou. Quicou na linha e saiu, e só {ele|ela} viu. Ia reclamar, mas viu a sua turma te carregando e deixou.' : 'Não foi sorte: {ele|ela} assistia a todos os seus treinos, do outro lado do alambrado, sem coragem de pedir para jogar. Sabia os seus chutes de cor.'),
    obj: 'uma luva amarela de lavar louça, de uma mão só',
    flor: { t: 'Deixar uma luva amarela', r: 'Você comprou um par de luvas amarelas no mercado, deixou uma do lado das flores e ficou com a outra. A sua está pendurada na pia. Ninguém lava louça com ela.' },
    coroa: { q: 'Deixou uma luva amarela de lavar louça do lado das flores e ficou na beirada do caixão, feito goleiro, até fecharem.', f: 'Mandou uma coroa redonda, preta e branca, com a faixa: "Para %N. Dessa eu não rebati."', j: 'Veio com a turma inteira e ficou no canto, com uma luva amarela no bolso do uniforme.' },
    decl: 'Eu vi aquela bola de perto. Sem mais declarações.',
    prov: 'Você mandou para %R uma luva amarela de lavar louça, novinha, com laço. {Ele|Ela} respondeu com a foto de uma pia cheia: "Vem estrear, %N."',
    firma: { n: k => `Escolinha ${k.s.ap}`, k: 'acad', ty: 'Escolinha de futebol', ic: '🧤' }
  },
  // ---------------------------------------------------------------- a caneta da matrícula
  caneta: {
    ic: '🖊️', nm: 'a caneta', d: 'da caneta', dx: 'A caneta emprestada', tit: 'Me empresta?', min: 17, max: 25, item: 'uma caneta', gu: 'a caneta', cur: 'Administração',
    ok: G => G.edu.stage === 'facul' && (G.edu.year || 0) <= 1 && !G.royal && !!B.majorDef(G.edu.major),
    txt: k => `Fila da matrícula de ${curso(k)}. A pessoa na sua frente, %R, tinha um papel dobrado na mão e cara de quem não dormiu. Chegou a vez {dele|dela}, e {ele|ela} se virou para você: "Me empresta uma caneta?"`,
    ch: [
      { t: 'Emprestar a caneta boa', ap: 'Tinta Azul', w: 'r', b: 36, r: k => `%R assinou bem devagar, como quem confere cada letra. Leu o seu comprovante por cima do seu ombro ("${curso(k)}, é?") e disse: "Faz valer, Tinta Azul." E foi embora. Com a caneta.`, e: '{ele|ela} foi embora da matrícula com a sua caneta boa', pt: 'Ponto {dele|dela}, por posse. A caneta nunca voltou' },
      { t: 'Emprestar a que está falhando', ap: 'Tinta Fraca', w: 'r', b: 26, r: k => `A caneta falhou três vezes. %R apertou tanto que furou o papel. Leu o seu comprovante ("${curso(k)}, é?") e disse, com o olho cheio d'água: "Nem para isso, Tinta Fraca." E foi embora. Com a caneta.`, e: '{ele|ela} foi embora da matrícula com a sua caneta que falhava', pt: 'Ponto {dele|dela}, por posse. E a caneta nem prestava' },
      { t: 'Dizer que não tem (ela está na sua orelha)', ap: 'Orelha', w: 'm', b: 20, r: k => `"Não tenho", você disse, com a caneta na orelha. %R olhou para a orelha por um tempo. Assinou com a do balcão, presa num barbante, leu o seu comprovante ("${curso(k)}, é?") e disse: "Boa sorte, Orelha." Não parecia boa sorte.`, e: 'você negou uma caneta para {ele|ela} com a caneta na orelha', pt: 'Ponto seu: a caneta continuou na orelha' }
    ],
    lad: [['Balconista da loja do pai', 24000], ['Gerente da loja da família', 42000], ['Don{o|a} da loja da família', 76000], ['Don{o|a} de cinco lojas', 130000]],
    sobe: k => `A loja da família de %R, no caminho da sua ${estuda(k) ? 'faculdade' : 'antiga faculdade'}, ganhou letreiro novo e {ele|ela} como don{o|a}. No balcão, presa num barbante, uma caneta com um aviso: "${['Devolva', 'Funciona', 'Pode pedir'][k.c]}".`,
    queda: {
      qmin: 2, tit: 'Liquidação total', seg: 'da betoneira',
      txt: k => `"Liquidação total, últimos dias." A loja da família de %R estava com metade das prateleiras vazias. No caixa, {ele|ela} somava o dia à mão, com uma caneta que falhava. ${ult(k)}. O sininho da porta te entregou.`,
      a: { t: 'Puxar um banquinho e pedir o livro-caixa', r: 'Você passou a tarde no livro-caixa e achou três fornecedores cobrando em dobro e um primo que nunca pagou. %R ligou para os quatro, na sua frente, com uma educação assustadora. A loja não fechou. O primo sumiu do Natal.', e: 'você passou uma tarde salvando o livro-caixa {dele|dela}' },
      s: { t: 'Mandar um conhecido comprar metade da loja', r: '%R vendeu quarenta metros de mangueira, nove fechaduras e uma betoneira para um homem que não sabia o que era uma betoneira. A loja respirou. Desde então, a sua garagem tem uma betoneira.', e: 'você viu a loja {dele|dela} esvaziando e não disse nada' },
      p: { t: '"Tem caneta?"', r: '%R olhou para você por um tempo que não acabava. "Tem. Dois reais. Para você, vinte." Você pagou os vinte e saiu rindo. A loja fechou na sexta-feira. A caneta falhava.', e: 'você foi comprar caneta na loja {dele|dela}, no pior dia, por deboche' },
      i: { t: 'Dar meia-volta', r: '%R levantou os olhos, viu quem era, viu você saindo e voltou para a conta. Errou a soma. Da calçada, você ouviu {ele|ela} recomeçar.', e: 'você deu meia-volta na porta da loja {dele|dela}' }
    },
    volta: {
      a: '%R abriu a quinta loja. O livro-caixa da primeira, com a sua letra na margem, está numa redoma de vidro perto da entrada, "como exemplo do que não fazer".',
      p: '%R recomeçou do zero e hoje tem cinco lojas. Em cada caixa, um pote de canetas de graça. Você pegou uma, por curiosidade. Estava escrito: "Para você, vinte."',
      i: '%R reabriu a loja, sem ajuda de ninguém que você conheça. Trocou o sininho da porta por um que não faz barulho.'
    },
    fala: k => `"Sabe o papel que eu assinei na matrícula${['? Com a sua caneta', '? Com a sua caneta que falhava', '? Com a caneta do barbante, porque a sua estava na orelha'][k.c]}. Era a desistência. Eu tinha passado em ${curso(k)}, na sua frente. O meu pai tinha acabado de ter um AVC, e a loja não abria sozinha. Eu assinei e a lista andou." {Ele|Ela} te olhou. "Andou até você. ${formou(k) ? 'Quando você se formou, eu fechei a loja mais cedo e fui para casa a pé.' : estuda(k) ? 'Então, pelo amor de Deus, faz valer.' : 'Aí você largou. Largou! Fiquei um ano sem conseguir passar na frente daquele prédio.'}"`,
    vir: [
      { t: k => `Inscrever {ele|ela} em ${curso(k)}`, cond: k => k.r.age <= 66, r: k => `Você fez a inscrição ali mesmo, no celular, antes que {ele|ela} achasse uma desculpa. No dia da prova, esperou no portão com água, barra de cereal e uma caneta. %R passou, aos ${k.r.age} anos.`, fx: k => { k.v.fac = k.G.year; } },
      { t: k => ['Perguntar pela caneta', 'Perguntar pela caneta', 'Tirar a caneta da orelha e oferecer'][k.c], r: k => (k.c === 2 ? 'Você ainda anda com uma caneta na orelha. Tirou e estendeu. %R levou %A para rir daquilo, e riu tudo de uma vez.' : `%R abriu a carteira e tirou a caneta. Seca, mordida na ponta, a mesma. "Eu assinei o enterro do meu pai com ela. E a compra da primeira loja." {Ele|Ela} não devolveu. Você não pediu.`) },
      { t: '"Eu não pedi vaga nenhuma."', r: '"Eu sei", disse %R. "Por isso eu nunca te contei." E voltou a olhar para a frente, como numa fila.' }
    ],
    vt: k => `O papel que {ele|ela} assinou naquela fila era a desistência. {Ele|Ela} tinha passado em ${curso(k)}, na sua frente, e o pai tinha adoecido. Quando {ele|ela} assinou, a lista andou. Andou até você.`,
    obj: 'uma caneta seca, mordida na ponta',
    flor: { t: 'Deixar uma caneta', r: k => (k.c === 2 ? 'Você tirou a caneta da orelha, pela última vez, e colocou no bolso da roupa {dele|dela}. "Empresto", você disse. A moça da funerária fingiu que não viu.' : 'Você assinou o livro de presença e deixou a caneta em cima da página, aberta. Boa, azul, sem tampa. Alguém correu atrás para devolver. "Não, é {dele|dela}", você disse.') },
    coroa: { q: 'Assinou o livro de presença bem devagar, como quem confere cada letra. Usou a caneta seca e, por cima, uma que funcionava.', f: 'Assinou o livro de presença, leu o seu nome na coroa ao lado e disse: "Espero que tenha valido." Levou a caneta do velório.', j: 'Ninguém na família sabia quem era. Assinou o livro de presença e foi embora com a caneta.' },
    decl: 'Eu só peço que usem bem as canetas que emprestam.',
    prov: 'Você mandou para %R uma caixa com cinquenta canetas e um cartão: "Pode ficar." {Ele|Ela} devolveu quarenta e nove.',
    firma: { n: () => 'Papelaria Caneta Emprestada', k: 'loja', ty: 'Papelaria', ic: '🖊️' }
  },
  // ---------------------------------------------------------------- a etiqueta na gola
  etiqueta: {
    ic: '👔', nm: 'a etiqueta', d: 'da etiqueta', tit: 'A mesma camisa azul', min: 18, max: 25, item: 'uma camisa azul', gu: 'a camisa azul', cur: 'Administração',
    ok: G => { const d = G.job && B.jobDef(G.job.id); return !!d && !d.pt && !d.concurso && !/^ml_/.test(d.id) && (B.officeJob(G) || SOCIAL.includes(d.id)) && (G.job.yrs || 0) <= 1 && !G.royal; },
    txt: k => `Você e %R começaram na mesma semana, ${k.x.j ? `[os dois|as duas] para a vaga de ${k.G.me.g === 'f' && k.r.g === 'f' ? B.fem(k.x.j) : k.x.j}` : 'para a mesma vaga'}, com a mesma camisa azul, da mesma loja. O problema: é uma vaga só, e a chefia decide na sexta. Na quinta, você reparou que a camisa {dele|dela} ainda está com a etiqueta do preço, enfiada para dentro da gola.`,
    ch: [
      { t: 'Avisar baixinho', ap: 'Cochicho', w: 'm', b: 32, r: '%R ficou {branco|branca}, enfiou a etiqueta de volta com muito cuidado e não arrancou. Estranho. Na sexta, a vaga ficou com você. "Obrigad{o|a} pelo aviso, Cochicho", disse {ele|ela}, e não parecia agradecimento.', e: 'você cochichou para {ele|ela} sobre a etiqueta na gola', pt: 'Ponto seu: a vaga ficou com você' },
      { t: 'Avisar no meio da reunião', ap: 'Alto-Falante', w: 'm', b: 16, r: 'A sala riu. %R riu também, meio segundo {atrasado|atrasada}, e passou o resto do dia de braço cruzado. Na sexta, a vaga ficou com você. "Foi um prazer, Alto-Falante." Não foi.', e: 'você anunciou a etiqueta {dele|dela} no meio de uma reunião', pt: 'Ponto seu, com plateia' },
      { t: 'Virar a sua camisa do avesso, por solidariedade', ap: 'Avesso', w: 'm', b: 38, r: 'Você foi ao banheiro, virou a camisa e voltou com a etiqueta para fora. Ninguém entendeu, muito menos %R, que passou o dia tentando descobrir se era deboche. Na sexta, a vaga ficou com você. "Ainda não decidi se te odeio, Avesso."', e: 'você trabalhou um dia inteiro com a camisa do avesso por causa {dele|dela}', pt: 'Ponto seu. O motivo da camisa do avesso segue em apuração' }
    ],
    lad: [['Vendedor{|a} de loja', 26000], ['Supervisor{|a} de vendas', 46000], ['Gerente regional', 78000], ['Diretor{|a} comercial', 130000]],
    sobe: '%R foi {promovido|promovida} a gerente regional de uma rede de lojas. Na foto do anúncio, camisa azul. Você deu zoom na gola.',
    queda: {
      qmin: 2, tit: 'Senha 58', seg: 'do telefonema',
      txt: k => `Você foi resolver um papel no centro e viu %R na fila do seguro-desemprego: a rede onde {ele|ela} era gerente fechou trinta lojas num dia. Camisa social impecável. Da gola, saía uma pontinha de etiqueta. ${ult(k)}.`,
      a: { t: 'Guardar a etiqueta para dentro e oferecer um contato', r: '"Está aparecendo", você cochichou, e ajeitou a gola {dele|dela}. %R não se mexeu. Você passou um telefone e ligou antes, para avisar quem era. Na segunda, {ele|ela} foi à entrevista. Na terça, começou.', e: 'você ajeitou a gola {dele|dela} na fila do seguro-desemprego' },
      s: { t: 'Fazer um telefonema e não contar', r: 'Você ligou para quem devia um favor e pediu segredo. Na semana seguinte, %R foi {contratado|contratada} "pelo currículo". Era mesmo um bom currículo. Só faltava alguém ler.', e: 'você viu {ele|ela} na fila do seguro-desemprego e não disse nada' },
      p: { t: 'Gritar da porta: "Olha a etiqueta!"', r: 'A fila inteira conferiu a própria gola. %R foi {o único|a única} que não se mexeu. Ficou olhando para o painel de senhas até você ir embora, e ainda faltavam doze.', e: 'você gritou da etiqueta {dele|dela} na fila do seguro-desemprego' },
      i: { t: 'Voltar outro dia', r: 'O seu papel podia esperar. Você saiu de costas, devagar, e tropeçou no cavalete. %R olhou. Vocês fingiram, [os dois|as duas], que era outra pessoa.', e: 'você fingiu que não viu {ele|ela} na fila do seguro-desemprego' }
    },
    volta: {
      a: '%R virou diretor{|a} comercial. Na primeira reunião, avisou à equipe que gola com etiqueta se avisa baixinho. Disseram que virou regra da empresa.',
      p: '%R virou diretor{|a} comercial de uma rede de roupas. A campanha deste ano: "Ninguém precisa saber quanto custou". As etiquetas vêm do lado de dentro.',
      i: '%R virou diretor{|a} comercial. Você viu a foto no Bobogram e fingiu que não viu. O aplicativo avisou {ele|ela} que você viu.'
    },
    fala: k => `"A etiqueta não era esquecimento. A camisa tinha que voltar para a loja na segunda. Comprei no cartão da minha tia, só para aquela semana, e rezava para não suar." {Ele|Ela} passou a mão na gola. ${['"Você cochichou, e eu achei que tinha entendido tudo e estava com pena. Passei anos fugindo da sua pena."', '"Aí você falou alto, eu suei na hora, e a loja não aceitou de volta. Paguei aquela camisa em seis vezes, desempregad{o|a}."', '"Aí você apareceu com a sua do avesso. Eu não sabia se ria ou se chorava. Devolvi a camisa e guardei a etiqueta."'][k.c]}`,
    vir: [
      { t: 'Dar uma camisa azul de presente, sem etiqueta', r: 'Chegou na casa {dele|dela} uma caixa: camisa azul, lavada, passada e sem etiqueta. No bilhete: "Essa não precisa voltar." %R usou na semana seguinte e mandou foto. De costas, mostrando a gola.' },
      { t: 'Contar de quem era a sua camisa', r: 'Você contou que a sua também não era sua: era de um primo, dois números maior, presa com pregadores nas costas a semana inteira. %R parou. "Eu vi os pregadores." "E não falou nada?" "Achei que era moda."' },
      { t: '"Era só ter me falado."', r: '"Falado o quê?", perguntou %R. Você pensou um pouco e não achou a frase. {Ele|Ela} também não ajudou a procurar.' }
    ],
    vt: () => 'A etiqueta não era esquecimento. A camisa tinha que voltar para a loja na segunda-feira: foi comprada no cartão de uma tia, só para aquela semana.',
    obj: 'uma etiqueta de camisa azul, tamanho M, com o preço ainda legível',
    flor: { t: 'Ir de camisa azul', r: 'Você foi de camisa azul. No meio da cerimônia, alguém cochichou que a etiqueta estava para fora. "Eu sei", você disse, e deixou.' },
    coroa: { q: 'Foi de camisa azul, com a etiqueta para fora. Três pessoas avisaram. Não mexeu.', f: 'Ajeitou a gola da sua roupa, viu que não tinha etiqueta e foi embora sem dizer nada.', j: 'Veio de camisa azul, passada, e ficou perto da porta. Só trabalharam na mesma sala por uma semana.' },
    decl: 'A vaga era minha. A camisa, nem tanto.',
    prov: 'Você mandou bordar uma etiqueta e enviou para %R: "Lavar separadamente. Mancha os outros." {Ele|Ela} costurou na gola e postou.',
    firma: { n: () => 'Camisaria Etiqueta', k: 'loja', ty: 'Loja de roupas', ic: '👔' }
  },
  // ---------------------------------------------------------------- o moletom cinza
  moletom: {
    ic: '🧥', nm: 'o moletom', d: 'do moletom', dx: 'O moletom igual', tit: 'Bonito moletom', min: 16, max: 25, item: 'um moletom cinza', gu: 'o moletom', cur: 'Eventos',
    ok: G => !G.royal && !!exRecente(G),
    txt: k => `Fazia um mês do fim com ${k.x.xn} quando apareceu a foto: ${k.x.xn} de mão dada com %R. E %R com o seu moletom cinza, aquele da mancha de ${k.G.country === 'BR' ? 'açaí' : 'café'} na manga.`,
    ch: [
      { t: 'Comentar: "Bonito moletom"', ap: 'Mancha', w: 'x', b: 24, r: '%R respondeu em menos de um minuto: "Obrigad{o|a}! É novo." Depois, com certeza depois de olhar a manga, apagou. Desde esse dia, o seu contato no celular {dele|dela} é "Mancha".', e: 'você comentou "bonito moletom" na foto {dele|dela}', pt: 'Empate: o moletom é seu, mas quem usa é {ele|ela}' },
      { t: 'Mandar: "Esse moletom é meu"', ap: 'Devolve', w: 'r', b: 20, r: k => `%R levou três dias para responder: "Que moletom?" Uma hora depois, mandou outra: "Ah. Pergunta para ${k.x.xn}, então, Devolve." Ninguém devolveu.`, e: 'você cobrou o moletom e {ele|ela} respondeu "que moletom?"', pt: 'Ponto {dele|dela}: nunca devolveu' },
      { t: k => (B.gpar(k.r, 0, 1) && k.x.xg === 'f' ? 'Bloquear as duas' : 'Bloquear os dois'), ap: 'Bloqueio', w: 'r', b: 18, r: k => `Você bloqueou ${k.x.xn}, bloqueou %R e, no embalo, bloqueou uma prima que não tinha nada a ver. %R mandou recado por três pessoas diferentes: queria te explicar uma coisa. Você não quis ouvir. O terceiro recado já veio endereçado a "Bloqueio".`, e: 'você bloqueou {ele|ela} sem ouvir o recado', pt: 'Ponto {dele|dela}: ficou com o moletom e com a última palavra' }
    ],
    lad: [['Recepcionista de salão de festas', 24000], ['Produtor{|a} de eventos', 42000], ['Cerimonialista', 70000], ['Don{o|a} de uma agência de eventos', 112000]],
    sobe: '%R virou cerimonialista, {dos bons|das boas}. Nas fotos do último casamento, noivos de gala, convidados de gala, e {ele|ela} no canto, de fone no ouvido e moletom cinza. "Ar-condicionado forte", explicou na legenda, para ninguém.',
    queda: {
      qmin: 0, tit: 'Senha 214', seg: 'das custas', cond: k => !!k.v.cj,
      txt: k => `No cartório, você tirou a senha 213. %R tinha a 214, uma pasta de divórcio no colo e o seu moletom cinza nas costas. ${k.v.cj && k.v.cj.n} foi embora em março, com alguém da academia. ${ult(k)}. A mancha continua na manga.`,
      a: { t: 'Sentar do lado e esperar', r: k => `Vocês esperaram falando mal de ${k.x.xf || k.x.xn}, em voz baixa e ordem cronológica. Na hora de assinar, a mão {dele|dela} tremeu e você segurou o papel. Depois teve café. {Ele|Ela} não ofereceu o moletom de volta. Você não cobrou.`, e: 'você segurou o papel do divórcio {dele|dela}' },
      s: { t: 'Pagar as custas no guichê e sair antes', r: '"Já está pago", disse a moça do guichê. "Por quem?", perguntou %R. A moça descreveu você muito mal: "estatura normal".', e: 'você viu {ele|ela} com a pasta do divórcio e não disse nada' },
      p: { t: k => ['"É novo?"', '"Que moletom?"', '"Bonito moletom."'][k.c], r: '%R te olhou, tirou o moletom ali mesmo, no ar-condicionado do cartório, dobrou e deixou na cadeira vazia do seu lado. Quando você voltou do guichê, alguém já tinha levado.', e: 'você fez piada com o moletom no dia do divórcio {dele|dela}' },
      i: { t: 'Trocar de guichê', r: 'Você trocou de guichê. De lá dava para ver {ele|ela} puxando a manga até cobrir a mão, feito criança com frio. Chamaram a 214 três vezes.', e: 'você trocou de guichê para não falar com {ele|ela}' }
    },
    volta: {
      a: '%R abriu a própria agência de eventos. A especialidade: festa de divórcio, com bolo, valsa e moletom. Você foi a primeira pessoa convidada para a inauguração.',
      p: '%R abriu a própria agência de eventos. O uniforme da equipe é um moletom cinza com uma mancha bordada na manga. Você contou quarenta e seis deles num casamento só.',
      i: '%R abriu a própria agência de eventos. Você descobriu pelo convite de um casamento e devolveu sem abrir. Depois abriu.'
    },
    fala: k => `"Quando você e ${k.x.xn} começaram, ${k.x.xn} ainda namorava comigo. Eu descobri por uma foto sua. Para mim, a outra pessoa era você." {Ele|Ela} puxou a manga. ${['"O moletom eu ganhei de presente. Disse que tinha comprado para mim. Aí você elogiou, e eu fui olhar a manga."', '"O moletom eu ganhei de presente. Disse que tinha comprado para mim. Quando você cobrou, eu não sabia mesmo de que moletom você estava falando."', '"Era isso que eu queria te contar nos três recados. E que o moletom eu ganhei como se fosse novo. Vinha até com a mancha."'][k.c]}`,
    vir: [
      { t: 'Brindar ao livramento', r: k => `Vocês brindaram com água, em copo de plástico. %R contou que ouviu de ${k.x.xn} o mesmo discurso do pôr do sol que você tinha ouvido. Vocês recitaram [juntos|juntas], de cor, até a parte da gaivota.` },
      { t: 'Perguntar onde foi parar o moletom', r: '"Virou pano de chão", disse %R. Uma semana depois chegou um pacote na sua casa: o moletom, lavado, dobrado, com a mancha no lugar. No bilhete: "Menti sobre o pano de chão."' },
      { t: '"Eu não sabia."', r: '"Eu sei que você não sabia", disse %R. "Levei dez anos para saber." Você esperou o resto da frase. Era só isso.' }
    ],
    vt: k => `Quando você e ${k.x.xn} começaram, ${k.x.xn} ainda namorava %R. Para {ele|ela}, a outra pessoa da história era você. E o moletom, {ele|ela} ganhou de presente, como se fosse novo.`,
    obj: 'um pedaço de moletom cinza, recortado em volta da mancha',
    flor: { t: 'Levar o moletom cinza', r: 'Você cobriu os pés {dele|dela} com um moletom cinza. A família achou estranho, até alguém virar a manga e ver a mancha. "Ah", disse a pessoa. "Então é você."' },
    coroa: { q: 'Foi de moletom cinza, em pleno calor, e ficou a tarde inteira com a mão fechada dentro da manga.', f: 'Mandou uma caixa em vez de flores. Dentro, o moletom, lavado e dobrado. Sem bilhete.', j: 'Apareceu de moletom cinza, deixou dobrado numa cadeira e saiu sem ele.' },
    decl: 'O moletom fica comigo.',
    prov: 'Você postou uma foto com um moletom cinza novinho. %R curtiu em quatro segundos e comentou: "Falta a mancha."',
    firma: { n: () => 'Moletom Cinza Eventos', k: 'loja', ty: 'Agência de eventos', ic: '🧥' }
  },
  // ---------------------------------------------------------------- a rivalidade que veio de herança
  heranca: {
    ic: '🧬', nm: 'a herança', d: 'da herança', dx: 'A herança da briga', tit: 'De família', item: 'uma caixa', cur: 'Administração',
    ok: () => false, ch: [], e0: () => 'vocês se conheceram num velório, por cima do café', w0: () => 'x',
    pt0: k => `Herdado: ${k.s.p.rn} e ${k.s.p.pn} nunca concordaram`,
    lad: [['Auxiliar de escritório', 24000], ['Analista', 46000], ['Coordenador{|a}', 74000], ['Diretor{|a}', 120000]],
    sobe: '%R foi {promovido|promovida} a coordenador{|a} e mandou o anúncio só para você, com a legenda: "De filh{o|a} para filh<o|a>."',
    queda: {
      qmin: 1, tit: 'Caixas na calçada', seg: 'da parcela',
      txt: k => `A casa de ${k.s.p.rn} foi a leilão, por dívida antiga. Na calçada, %R carregava caixas. Numa delas, escrito à mão, em letra de forma: "${k.s.p.pn.toUpperCase()}". Era o nome ${pai(k).de}. {Ele|Ela} virou a caixa para a parede quando te viu.`,
      a: { t: 'Carregar caixas', r: k => `Você carregou onze caixas e não perguntou da que tinha o nome ${pai(k).de}. %R reparou que você não perguntou. No fim do dia, a dívida tinha virado doze parcelas, e {ele|ela} sabia o seu telefone de cor.`, e: 'você carregou onze caixas na mudança {dele|dela}' },
      s: { t: 'Pagar uma parte da dívida sem aparecer', r: k => `O leiloeiro anunciou que "surgiu um depósito". A casa ficou. %R passou a semana na janela, reparando em quem reparava na casa.`, e: 'você viu a mudança {dele|dela} na calçada e não disse nada' },
      p: { t: '"Vocês nunca souberam perder."', r: '"Nem ganhar", disse %R. "Mas a gente treinava com a sua família." E continuou carregando. A casa foi vendida às três da tarde.', e: 'você debochou da mudança {dele|dela}' },
      i: { t: 'Passar devagar, sem parar', r: k => `Você passou devagar. No retrovisor, %R tinha sentado na caixa com o nome ${pai(k).de} e olhava para o chão.`, e: 'você passou de carro pela mudança {dele|dela} e não parou' }
    },
    volta: {
      a: k => `%R quitou a casa de ${k.s.p.rn}. Te mandou uma foto da porta, com a chave na mão, sem legenda. Na parede do fundo dá para ver a caixa com o nome ${pai(k).de}.`,
      p: '%R comprou de volta a casa da família, à vista, e mandou para você uma foto do recibo. "Aprendemos a ganhar", dizia a legenda.',
      i: '%R comprou de volta a casa da família. Agora tem cortina em todas as janelas que dão para a rua.'
    },
    fala: k => `"Eu abri a caixa com o nome ${pai(k).de}. Está tudo lá: recorte de jornal, convite de formatura, foto de jornalzinho de bairro. ${k.s.p.rn} guardou ${B.anos(k.s.p.n || 30)} da vida ${pai(k).de}. Passou esse tempo todo falando mal e nunca perdeu um aniversário." %R respirou. "Eu achava que era ódio. Acho que [os dois|as duas] não tinham com quem mais conversar."`,
    vir: [
      { t: 'Ir ver a caixa', r: k => `Vocês abriram a caixa no chão da sala. No fundo, embrulhado em papel de pão, ${base(k).obj}. "O que é isso?", perguntou %R. Você sabia. ${pai(k).N} contava essa história todo Natal.` },
      { t: k => `Contar o que ${pai(k).n} dizia em casa`, r: k => `Você contou que, em casa, ${pai(k).n} nunca chamou ${k.s.p.rn} pelo nome. Dizia "aquela criatura". E dizia todo dia. %R riu até precisar sentar: "Lá em casa era '${k.s.p.ap}'. No almoço e no jantar."` },
      { t: '"Isso era coisa deles."', r: '"Era", disse %R. "Por isso eu achei que você ia querer saber." E não tocou mais no assunto.' }
    ],
    vt: k => `${k.s.p.rn} guardou, numa caixa, cada recorte e cada convite da vida ${pai(k).de}. Falou mal por ${B.anos(k.s.p.n || 30)} e nunca perdeu um aniversário.`,
    obj: 'uma caixa com o nome da sua família escrito em letra de forma',
    flor: { t: 'Levar a caixa', r: k => `Você pôs a foto de %R na caixa, junto com o nome ${pai(k).de}, e fechou. Alguém perguntou onde guardar. "Comigo", você disse.` },
    coroa: { q: 'Trouxe uma caixa de papelão com o seu nome em letra de forma, abriu e colocou dentro o santinho do velório.', f: 'Mandou a mesma coroa que a família dele sempre manda para a sua: a menor da floricultura, entregue pontualmente.', j: 'Sentou na última fileira, no mesmo lugar em que a família sentou no velório anterior.' },
    decl: 'Agora fica com os netos.',
    prov: k => `Você mandou para %R uma foto antiga ${pai(k).de} comemorando alguma coisa. {Ele|Ela} respondeu com uma foto de ${k.s.p.rn} no mesmo dia, ao fundo, revirando os olhos.`,
    firma: { n: k => `${k.G.me.last} & ${k.r.last || k.r.first}`, k: 'loja', ty: 'Loja de família', ic: '🧬' }
  }
};
OR.heranca.gu = 'a razão';
// pai ou mãe de quem veio a rivalidade
const pai = k => { const f = k.s.p && k.s.p.pg === 'f'; return { n: f ? 'sua mãe' : 'seu pai', N: f ? 'Sua mãe' : 'Seu pai', de: f ? 'da sua mãe' : 'do seu pai' }; };

// quem ajudou no vulcão: pai ou mãe presentes, depois padrasto e avós
const achaQuem = G => ['mae', 'pai', 'padrasto', 'avo'].map(rel => G.npcs.filter(p => p.alive && !p.away && p.rel === rel && (p.bond ?? 50) >= 35).sort((a, b) => b.bond - a.bond)[0]).find(Boolean) || null;
// ex do último ano (o par registrado no retrato anterior que virou ex)
const exRecente = G => { const s = S(G); if (!s || !s.pt || s.ptY == null || G.year - s.ptY > 1) return null; const p = G.npcs.find(z => z.id === s.pt); return p && p.alive && p.rel === 'ex' && p.age >= 15 ? p : null; };

// ======================================================================
// ECOS: como cada cena é lembrada depois ("Da última vez, ...")
// ======================================================================
const ECO = {
  facul: ['vocês apostaram quem se formava primeiro', 'vocês fizeram uma trégua que durou até a primeira nota', 'você fingiu que não conhecia {ele|ela} por quatro anos'],
  carro: ['vocês levaram a mesma multa, no mesmo radar', 'vocês compararam seguro de carro num posto de gasolina', 'você subiu o vidro na cara {dele|dela}'],
  casa: ['vocês trocaram de sofá por engano', 'vocês receberam um prêmio de jardinagem sem se olhar', 'vocês deixaram o bairro sem luz com pisca-pisca'],
  casamento: ['vocês anularam um casamento que nunca existiu', 'você cobrou a janta de quem não era seu cônjuge', 'um advogado cuidou do casamento errado de vocês'],
  filho: ['vocês fotografaram dois berços, tremendo', 'vocês mandaram pesar dois bebês até dar empate', 'vocês se viram pelo vidro do berçário'],
  promo: ['você deu parabéns primeiro, só para ganhar', 'vocês foram [promovidos|promovidas] no mesmo dia e só [um|uma] saiu bem na foto', 'você deixou a promoção sem anunciar por causa {dele|dela}'],
  mao: ['{ele|ela} pagou a sua compra do mercado', 'você devolveu o queijo para não dever nada a {ele|ela}', 'você devolveu o dinheiro do mercado com juros'],
  visita: ['{ele|ela} te visitou na cadeia', '{ele|ela} te visitou na cadeia e respondeu a verdade', 'você voltou para a cela para não falar com {ele|ela}'],
  virada: ['vocês finalmente falaram %D', 'vocês finalmente falaram %D', '{ele|ela} contou o lado {dele|dela} e você não quis ouvir']
};
const ecoDe = (k, h) => {
  const [, , id, c] = h;
  if (id === 'origem') return T(k.o.e0 ? k.o.e0(k) : (k.o.ch[c] || k.o.ch[0]).e, k);
  if (id === 'queda') return T((k.o.queda[c] || k.o.queda.a).e, k);
  if (ECO[id]) return T(ECO[id][c] || ECO[id][0], k);
  return DESF[id] ? T(DESF[id].e[c] || DESF[id].e[0], k) : null;
};
// a lembrança da última cena, dita de um jeito diferente a cada encontro
const ult = k => { const e = eco(k), h = k.s.h[k.s.h.length - 1], n = h ? k.G.year - h[0] : 0; return [`Da última vez, ${e}`, `A última boa história de vocês era de ${B.anos(Math.max(1, n))} antes: ${e}`, `A última ainda estava fresca na memória: ${e}`][(k.s.h.length - 1) % 3]; };
const eco = k => { for (let i = k.s.h.length - 1; i >= 0; i--) { const t = ecoDe(k, k.s.h[i]); if (t) return t; } return 'vocês nem se despediram'; };

// ======================================================================
// A VIDA DELA: anda de verdade, ano a ano
// ======================================================================
const nivel = k => k.o.lad[B.clamp(k.v.lvl || 0, 0, 3)];
const caiu = k => !!k.v.q && !k.v.qf;
const titulo = k => {
  const { r, v } = k;
  if (r.age < 18) return null;
  if (r.age >= 66) return T('Aposentad{o|a}', k);
  if (k.s.fim === 'socio' && k.s.firma) return T(`Sóci{o|a} da ${k.s.firma}`, k);
  if (caiu(k)) return T('Recomeçando do zero', k);
  if (v.fac && k.G.year - v.fac < 5 && k.s.o === 'caneta') return T(`${nivel(k)[0]} e calour{o|a} de ${curso(k)}`, k);
  return T(nivel(k)[0], k);
};
const renda = k => (k.r.age < 18 ? 0 : k.r.age >= 66 ? Math.round(nivel(k)[1] * 0.6) : caiu(k) ? 16000 : nivel(k)[1]);
const minhaRenda = G => { let v = B.sys.career.salary(G) / (G.cpi || 1); if (!v && G.flags.retired) v = G.pension || 0; for (const b of G.biz || []) v += Math.max(0, b.profit || 0) / (G.cpi || 1); return Math.round(v); };
const meuPat = G => Math.round(B.netWorth(G) / (G.cpi || 1));

const novaVida = (G, r) => ({ lvl: 0, m2: B.rand(28, 35), m3: B.rand(41, 50), pat: 0, fi: [] });
const vive = (G, s, r) => {
  const k = K(G), v = s.v || (s.v = novaVida(G, r)), a = r.age, ev = s.ev = [];
  if (!Array.isArray(v.fi)) v.fi = [];
  if (a < 18) return;
  // trabalho: os degraus vêm com a idade, e quem está atrás de você corre mais
  const atras = minhaRenda(G) > renda(k);
  if (v.lvl < 1 && a >= 22) v.lvl = 1;
  else if (v.lvl === 1 && !v.q && a >= 26 && (a >= v.m2 || B.chance(atras ? 0.12 : 0.05))) { v.lvl = 2; v.y2 = G.year; }
  else if (v.lvl === 2 && !v.q && a >= 38 && a >= v.m3 && a < 60) { v.lvl = 3; v.y3 = G.year; }
  // depois da queda: ajuda faz voltar logo; a raiva também serve de combustível, mas demora
  if (v.q && !v.qf && G.year - v.q >= (v.qh === 'p' ? 6 : 5)) { v.qf = G.year; v.lvl = 3; }
  if (v.q && v.qf === v.q && v.lvl === 2 && G.year - v.q >= 3 && a < 62) { v.lvl = 3; v.y3 = G.year; }
  v.pat = Math.round((v.pat || 0) * 1.02 + Math.max(0, renda(k) - 14000) * 0.17);
  // casa e família
  if (!v.cas && a >= 27 && !caiu(k) && v.pat >= 32000 && B.chance(0.12)) { v.cas = G.year; ev.push('casa'); }
  if (LOVE.includes(r.rel)) return;
  const meQuer = romanceOk(G, r) ? 0.05 : 0.1;
  if (!v.cj && !v.sep && a >= 23 && a <= 45 && s.fim !== 'amor' && B.chance(meQuer)) casaRival(G, s, r);
  else if (v.cj && v.cj.x) { // com o seu ex: a história segue enquanto ele estiver por aí
    const x = G.npcs.find(p => p.id === v.cj.x);
    if (!x || !x.alive) { if (x && !x.alive) ev.push('xmorreu'); v.cj = null; v.sep = G.year; } else if (x.rel !== 'ex') { v.cj = null; v.sep = G.year; }
  } else if (v.cj && G.year - v.cj.y >= 4 && B.chance(0.012)) { s.x.xf = v.cj.n; v.sep = G.year; v.cj = null; ev.push('sep'); }
  if (v.cj && G.year - v.cj.y >= 1 && v.fi.length < 3 && (r.g === 'f' ? a <= 42 : a <= 50) && B.chance(v.fi.length ? 0.09 : 0.17)) nasceRival(G, s, r);
};
const casaRival = (G, s, r, y) => { const g = B.chance(0.93) ? (r.g === 'f' ? 'm' : 'f') : r.g; s.v.cj = { n: B.freshName(g, G.country), g, y: y || G.year }; s.ev.push('casou'); return s.v.cj; };
const nasceRival = (G, s, r, nm) => { const g = nm ? nm.g : B.chance(0.5) ? 'm' : 'f'; let n = nm ? nm.n : B.freshName(g, G.country); if (!nm && s.v.fi.some(f => f.n === n)) n = B.freshName(g, G.country); const f = { n, g, y: G.year }; if (nm && nm.gm) f.gm = nm.gm; s.v.fi.push(f); s.ev.push('filho'); return f; };
const orient = (G, r) => { const o = G.me.orient; return o === 'b' || (o === 'g' ? r.g === G.me.g : r.g !== G.me.g); };
const romanceOk = (G, r) => G.me.age >= 18 && r.age >= 18 && orient(G, r) && Math.abs(G.me.age - r.age) <= 12;

// nomes: ninguém novo na família ganha o nome de quem é rival
if (B.takenNames && !B.takenNames._rv) { const t0 = B.takenNames; B.takenNames = todos => { const x = t0(todos); try { const r = riv(), s = r && S(B.G), cj = s && s.v && s.v.cj; if (r) x.add(r.first); if (cj && cj.n) x.add(cj.n); } catch (e) { } return x; }; B.takenNames._rv = true; }

// papel próprio em Pessoas (não é "inimigo": outros pacotes não mexem na história)
if (B.REL && !B.REL.rival) B.REL.rival = 'Rival';
const REL = { paz: 'Rival de estimação', clausula: 'Rival com contrato', socio: ['Rival e sócio', 'Rival e sócia'], sogros: ['Rival e consogro', 'Rival e consogra'], emprega: ['Rival e seu funcionário', 'Rival e sua funcionária'], eterna: ['Rival eterno', 'Rival eterna'], esquec: ['Antigo rival', 'Antiga rival'] };
if (!B.relName._rv) {
  const rn0 = B.relName;
  B.relName = p => { if (!p || p.rel !== 'rival') return rn0(p); const s = S(), x = s && s.id === p.id && REL[s.fim]; return !x ? 'Rival' : Array.isArray(x) ? x[p.g === 'f' ? 1 : 0] : x; };
  B.relName._rv = true;
}

// ======================================================================
// RETRATO DA SUA VIDA: o que mudou desde o ano passado
// ======================================================================
const retrato = G => ({
  car: G.assets.filter(a => a.kind === 'carro' && !/bici|patinete/i.test(a.name || '')).length, cas: G.assets.filter(a => a.kind === 'casa' && a.cat !== 'sitio').length,
  mar: G.flags.marriages || 0, div: G.flags.divorces || 0, kid: G.npcs.filter(p => p.rel === 'filho').length,
  j: G.job ? G.job.id : '', l: G.job ? G.job.lvl : -1, mi: B.netWorth(G) >= 1e6 ? 1 : 0, fa: (G.fame || 0) >= 35 ? 1 : 0, ct: G.country,
  aw: B.away() ? 1 : 0, pr: G.prison ? 1 : 0, ap: G.flags.retired ? 1 : 0, ry: G.royal ? 1 : 0, ma: (G.edu.majors || []).length, st: G.edu.stage, dem: G.flags.fired || 0
});
const mudou = (G, s) => {
  const a = s.sn, b = retrato(G), d = [];
  if (a && a.mi) b.mi = 1; // o primeiro milhão é um só
  if (a) {
    if (b.car > a.car) d.push('carro'); if (b.cas > a.cas) d.push('casa'); if (b.mar > a.mar) d.push('casou'); if (b.div > a.div) d.push('div');
    if (b.kid > a.kid) d.push('filho'); if (b.j && b.j === a.j && b.l > a.l) d.push('promo'); if (b.mi > a.mi) d.push('milhao'); if (b.fa > a.fa) d.push('fama');
    if (b.ct !== a.ct) d.push('pais'); if (b.aw > a.aw) d.push('marte'); if (b.pr > a.pr) d.push('preso'); if (b.pr < a.pr) d.push('solto'); if (b.ap > a.ap && a.j) d.push('apos');
    if (b.ry > a.ry) d.push('realeza'); if (b.ma > a.ma) d.push('formou'); if (b.st === 'facul' && a.st !== 'facul') d.push('facul'); if (b.dem > a.dem) d.push('demit');
  }
  s.sn = b; s.dv = d;
  if (!s.pd || typeof s.pd !== 'object') s.pd = {};
  for (const x of d) s.pd[x] = G.year;
  for (const x in s.pd) if (G.year - s.pd[x] > 2) delete s.pd[x];
};
const teve = (s, x) => Array.isArray(s.dv) && s.dv.includes(x);
const houve = (s, x) => !!(s.pd && s.pd[x]);

// ======================================================================
// CICLO DO ANO
// ======================================================================
const PLANOS = [['pastel', 4], ['vulcao', 4], ['penalti', 4], ['caneta', 1], ['etiqueta', 1], ['moletom', 1]];
const ADULTA = ['caneta', 'etiqueta', 'moletom']; // quem não ganhou rival na escola ainda pode ganhar pela primeira que aparecer
const sorteia = (G, old) => {
  const s = G.rv = { v1: 1, q: B.chance(old ? 0.5 : 0.95) ? 1 : 0, h: [], u: {}, fg: 50 };
  if (s.q) { const pl = B.pickW(PLANOS, x => x[1])[0], d = OR[pl]; s.pl = pl; s.pa = pl === 'pastel' || pl === 'vulcao' || pl === 'penalti' ? B.rand(d.min, d.max - 3) : d.min; }
  return s;
};
const arruma = s => { if (!Array.isArray(s.h)) s.h = []; if (!s.u || typeof s.u !== 'object') s.u = {}; if (!s.x || typeof s.x !== 'object') s.x = {}; };

B.on('year', G => {
  if (!G || !G.me || G.dead) return;
  let s = S(G);
  if (!s) { s = sorteia(G); if (G.me.age > 20) s.q = 0; } // save antigo: só quem ainda é jovem pode ganhar rival
  arruma(s);
  mudou(G, s);
  if (s.q && !s.o && s.pl === 'pastel' && !['BR', 'BO'].includes(G.country)) s.pl = 'vulcao'; // pastel de cantina, só por aqui
  // par do ano passado (para o moletom)
  const pt = B.partner();
  if (pt) { s.pt = pt.id; s.ptY = G.year; }
  const r = riv(G); if (!r) return;
  // a origem apareceu e não foi respondida (popup descartado): a história fica no diário
  if (!s.ok) { const c = s.o === 'pastel' ? 1 : 2; nasce(G, s, r, c); const k = K(G); B.log(T(val(k.o.ch[c].r, k), k)); }
  if (!r.alive) return;
  // o papel dela na sua vida
  if (LOVE.includes(r.rel)) { if (s.fim !== 'amor') { s.fim = 'amor'; s.fy = G.year; } }
  else if (s.fim === 'amor') s.fim = 'ex';
  else if (r.rel !== 'rival' && !(r.rel === 'chefe' && G.job) && !['ex', 'excon'].includes(r.rel)) { if (r.rel === 'inimigo') fogo(s, 15); r.rel = 'rival'; }
  vive(G, s, r);
  const k = K(G), t = titulo(k); if (t) r.job = t;
  escolheDesfecho(k);
}, 62);

// nasce a rivalidade (a escolha da cena de origem)
const nasce = (G, s, r, c) => {
  const o = OR[s.o], ch = o.ch[c]; s.ok = 1; s.c = c;
  const k = K(G);
  s.ap = val(ch.ap, k); s.w = o.w0 ? o.w0(k) : ch.w; r.bond = ch.b;
  s.fg = 55; marca(G, s, 'origem', c);
  B.memory(T('Ganhou {um rival|uma rival}, %R, por causa %D', k), o.ic, r.id);
};

// ======================================================================
// POPUPS
// ======================================================================
const livre = (G, s) => !!s && !G.dead && !B.away() && (s.lp == null || G.year - s.lp >= GAP);
const marcaPop = (G, s) => { s.lp = G.year; s.np = (s.np || 0) + 1; };
const def = d => {
  const p = d.p; delete d.p;
  Object.defineProperty(d, 'p', { enumerable: true, get() { const G = B.G; if (!G || !G.me) return 0; try { return p(G) || 0; } catch (e) { return 0; } } });
  return B.ev(d);
};

// ---------- origens ----------
const achaPessoa = (G, o, kind) => {
  const a = G.me.age;
  // colega do trabalho que já disputava a vaga com você (trampo.js)
  if (kind === 'etiqueta') { const c = B.npcs('colega').find(p => p.tpK === 'rival' && p.age >= 18 && Math.abs(p.age - a) <= 9); if (c) { c.rel = 'rival'; return c; } }
  const x = kind === 'moletom' ? exRecente(G) : null;
  // o ex saiu com alguém do mesmo gênero que o seu (é com quem ele namora)
  const g = x ? G.me.g : B.chance(0.5) ? 'm' : 'f';
  const age = a < 18 ? B.clamp(a + B.rand(-1, 1), 7, 17) : a + B.rand(-1, 2);
  return B.newNpc({ rel: 'rival', g, age: Math.max(a < 18 ? 7 : 18, age), bond: 30, look: B.rand(35, 85), int: B.clamp((G.me.int || 50) + B.rand(-12, 15), 25, 98) });
};
for (const kind of ['pastel', 'vulcao', 'penalti', 'caneta', 'etiqueta', 'moletom']) {
  const o = OR[kind];
  def({
    id: 'rv_' + kind, min: o.min, max: o.max, chain: true, icon: o.ic,
    p: G => { const s = S(G), a = G.me.age; return s.pl === kind ? (a >= s.pa ? 0.6 : 0) : ADULTA.includes(kind) && (ADULTA.includes(s.pl) || a >= 17) ? 0.5 : a >= Math.max(10, s.pa + 3) ? 0.35 : 0; },
    cond: G => { const s = S(G); return !!s && !!s.q && !s.o && !!(B.frescor && B.frescor.fio ? B.frescor.fio('rival') : 1) && !G.prison && !B.away() && o.ok(G); },
    setup: G => {
      const s = S(G), x = {};
      if (s.o) return null; // duas origens no mesmo ano: fica a primeira
      if (kind === 'vulcao') { const q = achaQuem(G); if (!q) return null; x.q = q.id; }
      if (kind === 'penalti') x.gol = B.chance(0.42 + (B.skill('futebol') || 0) / 220) ? 1 : 0;
      if (kind === 'caneta') x.m = G.edu.major;
      if (kind === 'etiqueta') { const d = B.jobDef(G.job.id); x.j = String(d.ladder[0][0]).toLowerCase(); }
      const ex = kind === 'moletom' ? exRecente(G) : null;
      if (kind === 'moletom') { if (!ex) return null; x.x = ex.id; x.xn = ex.first; x.xg = ex.g; }
      const r = achaPessoa(G, o, kind); if (!r) return null;
      Object.assign(s, { id: r.id, o: kind, x, y0: G.year, a0: G.me.age, ct: G.country, ok: 0, c: 0 });
      s.v = novaVida(G, r);
      if (ex) s.v.cj = { n: ex.first, g: ex.g, y: G.year + 3, x: ex.id };
      marcaPop(G, s);
      return { r };
    },
    dx: () => o.dx && T(o.dx, K()), title: () => o.tit,
    text: () => T(val(o.txt, K())),
    choices: o.ch.map((ch, i) => ({
      t: () => T(val(ch.t, K())),
      fx: G => { const s = S(G), r = riv(G); if (!s || !r || s.ok) return null; nasce(G, s, r, i); if (s.w === 'm') B.stat('hap', 3); else if (s.w === 'r') B.stat('hap', -2); return { t: T(val(ch.r, K())), c: '' }; }
    }))
  });
}

// ---------- cenas com a pessoa já na sua vida ----------
// d: { ic, tit, min, max, p(k), cond(k), setup(k) => contexto, txt(k, c), ch: [{ t, b, f, r, fx, cond, c }], depois(k, c, i) }
const CENAS = {};
const cena = (id, d) => {
  CENAS[id] = d;
  return def({
    id: 'rv_' + id, min: d.min || 14, max: d.max || 96, chain: true, icon: d.ic, prison: !!d.prison,
    p: G => { const k = K(G); return k ? val(d.p, k) : 0; },
    cond: G => {
      const s = S(G); if (!livre(G, s) || !s.ok) return false;
      const k = K(G); if (!k || k.n < 1) return false;
      if (!d.morto) { if (!k.r.alive || (s.np || 0) >= MAXP || k.n < GAP) return false; if (!d.longe && !junto(G, s)) return false; if (!d.amor && (LOVE.includes(k.r.rel) || ['ex', 'excon'].includes(k.r.rel))) return false; if (!!G.prison !== !!d.prison) return false; }
      return d.cond(k);
    },
    setup: G => { if (!livre(G, S(G))) return null; const k = K(G), c = d.setup ? d.setup(k) : {}; if (!c) return null; c.r = k.r; marcaPop(G, S(G)); return c; },
    dx: (G, c) => d.dx && T(val(d.dx, K(), c)), title: (G, c) => T(val(d.tit, K(), c)),
    text: (G, c) => T(val(d.txt, K(), c)),
    choices: d.ch.map((ch, i) => ({
      t: (G, c) => T(val(ch.t, K(), c)),
      cond: ch.cond ? (G, c) => ch.cond(K(G), c) : undefined,
      fx: (G, c) => {
        const k = K(G); if (!k) return null;
        const code = ch.code != null ? ch.code : i;
        if (d.antes) d.antes(k, c, i);
        const over = ch.fx ? ch.fx(k, c) : null;
        if (ch.b) B.bond(k.r, ch.b); if (ch.f) fogo(k.s, ch.f);
        const t = T(over && over.t ? over.t : val(ch.r, K(G), c), K(G));
        if (d.depois) d.depois(k, c, i);
        marca(G, k.s, d.hid || id, code);
        return { t, c: (over && over.c) || ch.c || '' };
      }
    }))
  });
};
const nEsp = s => s.h.filter(x => ['facul', 'carro', 'casa', 'casamento', 'filho', 'promo'].includes(x[2])).length;
const nExt = s => s.h.filter(x => ['mao', 'visita'].includes(x[2])).length;
const cabeEsp = s => (s.np || 0) <= 2 && nEsp(s) + nExt(s) < 2;

// ======================================================================
// O ESPELHO: ela aparece nos seus marcos
// ======================================================================
cena('facul', {
  ic: '🎓', min: 16, max: 26, dx: '%R na mesma faculdade', tit: 'De tanta faculdade no mundo', p: 0.9,
  cond: k => teve(k.s, 'facul') && k.s.o !== 'caneta' && k.r.age >= 16 && k.r.age <= 26 && nEsp(k.s) === 0 && !!B.majorDef(k.G.edu.major),
  txt: k => `Dia da matrícula na faculdade. Você estava na fila de ${B.majorDef(k.G.edu.major).name}. Na fila do lado, a de ${k.o.cur}, com a mesma pasta e a mesma cara de sono, %R. ${ult(k)}. {Ele|Ela} olhou para a sua pasta, olhou para a {dele|dela} e suspirou: "De tanta faculdade no mundo, %N."`,
  antes: k => { k.v.facY = k.G.year + B.rand(3, 5); },
  ch: [
    { t: 'Apostar quem se forma primeiro', b: 5, f: 8, fx: k => { k.s.ap2 = { k: 'formar', y: k.G.year, m: k.G.edu.major }; }, r: 'Apostado: quem se formar por último paga um jantar. %R apertou a sua mão com força demais e saiu perguntando onde ficava a biblioteca.' },
    { t: 'Propor trégua até a formatura', b: 13, f: -8, r: '"Trégua acadêmica", disse %R. Vocês dividiram xerox, mesa de bandejão e um professor que odiava [os dois|as duas] por igual. Durou até a primeira nota.' },
    { t: '"Desculpa, a gente se conhece?"', b: -2, f: 4, r: 'A partir daquele dia, toda vez que cruzou com você no corredor, %R estendeu a mão e se apresentou: "Prazer, %R." Todo santo dia, até a formatura.' }
  ]
});
cena('carro', {
  ic: '🚗', min: 18, max: 60, dx: (k, c) => `%R com ${c.moto ? "uma moto igual" : "um carro igual"}`, tit: 'Um tom acima', p: 0.7,
  cond: k => teve(k.s, 'carro') && cabeEsp(k.s) && k.r.age >= 19 && !viveu(k.s, 'carro'),
  setup: k => { const c = k.G.assets.filter(a => a.kind === 'carro' && !/bici|patinete/i.test(a.name || '')).pop(); return c ? { car: c.name.replace(/\s*\(.*\)/, ''), moto: /moto/i.test(c.name) ? 1 : 0, usado: (c.cond || 100) < 85 ? 1 : 0 } : null; },
  txt: (k, c) => `Primeira semana com ${c.moto ? 'a moto' : 'o carro'}: ${c.car}${c.usado ? ', ainda com o cheiro de quem veio antes' : ', ainda com plástico no banco'}. No sinal, encostou ${c.moto ? 'outra igual' : 'outro igual'}, um tom mais bonito. ${c.moto ? 'A viseira' : 'O vidro'} ${c.moto ? 'subiu' : 'desceu'}: %R. "Mesma loja, %N?" ${ult(k)}.`,
  ch: [
    { t: 'Acelerar quando abrir', b: 3, f: 8, fx: k => { B.money(-P$(200)); }, r: () => `O sinal abriu e [os dois|as duas] arrancaram como se valesse taça. Valeu multa: ${B.fmt(P$(200))}, no mesmo radar, com sete décimos de diferença. %R mandou emoldurar a {dele|dela}. {Ele|Ela} passou antes.` },
    { t: 'Encostar no posto e comparar', b: 11, f: -3, r: 'Vocês compararam consumo, barulho e seguro. O seu seguro era menor. %R anotou o nome do seu corretor e foi brigar com o {dele|dela}.' },
    { t: (k, c) => (c.moto ? 'Abaixar a viseira' : 'Subir o vidro'), b: -4, f: -8, r: (k, c) => (c.moto ? 'Você abaixou a viseira devagar. %R fez igual, no mesmo ritmo, e ficou assim, te imitando, até o sinal abrir.' : 'Você subiu o vidro sem pressa. Vidro elétrico faz um barulhinho comprido, e %R acompanhou o barulhinho na buzina até o sinal abrir.') }
  ]
});
cena('casa', {
  ic: '🏡', min: 20, max: 62, dx: '%R na casa da frente', tit: 'Dois caminhões de mudança', p: 0.8,
  cond: k => teve(k.s, 'casa') && !!k.G.home && cabeEsp(k.s) && k.r.age >= 21 && !viveu(k.s, 'casa'),
  txt: k => `Caminhão de mudança na sua porta nova. Do outro lado da rua, outro caminhão de mudança. %R segurava um abajur. Vocês se olharam por cima de duas vidas encaixotadas. "Não", disse {ele|ela}. "Não", disse você. ${ult(k)}. Agora são trinta passos de distância.`,
  antes: k => { k.s.viz = k.G.home; if (!k.v.cas) k.v.cas = k.G.year; },
  ch: [
    { t: 'Ajudar com o sofá', b: 14, f: -6, r: 'O sofá {dele|dela} não passava na porta. O seu também não. Vocês tiraram as duas portas do batente e só em julho descobriram que tinham trocado de sofá. Ninguém destrocou.' },
    { t: 'Plantar uma cerca viva bem alta', b: -2, f: 5, r: 'Você plantou uma cerca viva. %R plantou outra, mais alta. Em cinco anos a rua ganhou sombra, passarinho e um prêmio de jardinagem da prefeitura, que vocês foram receber sem se olhar.' },
    { t: 'Ganhar na decoração de fim de ano', b: 5, f: 8, r: 'Em dezembro, você pôs dez metros de pisca-pisca. %R pôs vinte e um Papai Noel que canta. Às 21h40, o bairro inteiro apagou. A carta de desculpas tem duas assinaturas, e a {dele|dela} é maior.' }
  ]
});
cena('casamento', {
  ic: '💒', min: 20, max: 60, dx: '%R na sua certidão de casamento', tit: 'Certidão errada', p: 0.85,
  cond: k => teve(k.s, 'casou') && !!B.spouse() && B.spouse().id !== k.r.id && cabeEsp(k.s) && k.r.age >= 20 && (solteiro(k) || !!k.v.cj.x) && !viveu(k.s, 'casamento'),
  setup: k => { const g = k.r.g === 'f' ? 'm' : 'f', x = k.v.cj && k.v.cj.x ? k.v.cj : null; return { sp: B.spouse().first, cn: x ? x.n : B.freshName(g, k.G.country), cg: x ? x.g : g }; },
  txt: (k, c) => `A certidão do seu casamento chegou errada. No mesmo sábado, no mesmo cartório, %R se casou com ${c.cn}, e alguém trocou as linhas. Pelo documento, com firma reconhecida, você não está <casado|casada> com ${c.sp}. Está <casado|casada> com %R. ${ult(k)}.`,
  antes: (k, c) => { if (!k.v.cj || !k.v.cj.x) k.v.cj = { n: c.cn, g: c.cg, y: k.G.year }; k.s.cart = k.G.year; },
  ch: [
    { t: 'Ir ao cartório com {ele|ela} desfazer', b: 13, f: -4, r: k => `"Motivo da separação?", perguntou a moça do cartório. "Incompatibilidade de gênios", disse %R. "Desde ${k.s.y0}", você completou. Foi a coisa em que vocês mais concordaram na vida.` },
    { t: 'Mandar: "Amor, cadê a janta?"', b: 7, f: 6, r: k => `%R respondeu em um minuto: "Quero o divórcio, a casa e ${base(k).gu}." O advogado dos dois casais cobrou por hora e pediu para ninguém resolver rápido.` },
    { t: 'Deixar o advogado cuidar', b: -2, f: -6, r: 'Levou quatro meses. Durante quatro meses, toda carta do banco chegou em nome do casal. %R encaminhava as suas com um clipe, sem bilhete.' }
  ]
});
cena('filho', {
  ic: '🍼', min: 19, max: 48, dx: '%R na mesma maternidade', tit: 'O vidro do berçário', p: 0.8,
  cond: k => teve(k.s, 'filho') && cabeEsp(k.s) && !!bebe(k.G) && k.r.age >= 20 && (k.r.g === 'f' ? k.r.age <= 43 : k.r.age <= 50) && !viveu(k.s, 'filho'),
  setup: k => { const b = bebe(k.G); if (!b) return null; const g = B.chance(0.72) ? (b.g === 'f' ? 'm' : 'f') : b.g; return { k: b, n: { n: B.freshName(g, k.G.country), g, gm: b.id } }; },
  txt: (k, c) => `Terceiro andar da maternidade. No vidro do berçário, procurando ${c.k.first}, você deu um encontrão em %R, que procurava ${c.n.n}. Dois berços, um do lado do outro, vinte minutos de diferença. ${ult(k)}. "${B.gp(c.k, 'O meu', 'A minha')} nasceu primeiro", você disse. "${c.n.g === 'f' ? 'A minha' : 'O meu'} nasceu maior", disse {ele|ela}.`,
  antes: (k, c) => { if (!k.v.cj && k.r.g === 'm') { k.s.ev = k.s.ev || []; casaRival(k.G, k.s, k.r, k.G.year - 1); } k.s.ev = k.s.ev || []; nasceRival(k.G, k.s, k.r, c.n); k.s.bc = c.k.id; },
  ch: [
    { t: 'Tirar uma foto dos dois berços', b: 14, f: -6, r: 'A foto saiu tremida, com o reflexo de vocês no vidro. "Manda para mim", pediu %R. Foi assim, depois de %A, que vocês trocaram telefone.' },
    { t: 'Pedir para pesar de novo', b: 4, f: 8, r: 'A enfermeira pesou os dois de novo, por pena. Empate. %R pediu recontagem, alegando fralda.' },
    { t: 'Voltar para o quarto', b: -2, f: -5, r: 'Você voltou para o quarto. Do corredor, ouviu %R falando com o vidro, bem baixinho: "Não liga, não. <Seu pai|Sua mãe> é assim desde sempre." Estava falando com o seu berço.' }
  ]
});
const bebe = G => G.npcs.filter(p => p.rel === 'filho' && p.alive && p.age <= 1).pop() || null;
cena('promo', {
  ic: '📈', min: 24, max: 60, dx: '%R com uma promoção também', tit: '"Feliz em compartilhar"', p: 0.4,
  cond: k => teve(k.s, 'promo') && !!k.G.job && cabeEsp(k.s) && nEsp(k.s) === 0 && k.r.age >= 24 && (k.v.lvl || 0) >= 1 && !k.v.q && !viveu(k.s, 'promo'),
  setup: k => ({ cg: B.jobTitle(), sobe: k.v.lvl === 1 ? 1 : 0 }),
  txt: (k, c) => `Saiu a sua promoção: ${c.cg}. Antes que você postasse, apareceu a de %R: ${T(k.o.lad[c.sobe ? 2 : k.v.lvl][0], k)}. O mesmo mês, a mesma foto de braço cruzado, a mesma legenda que você já tinha digitado: "Feliz em compartilhar". ${ult(k)}.`,
  antes: (k, c) => { if (c.sobe && k.v.lvl === 1) { k.v.lvl = 2; k.v.y2 = k.G.year; k.s.u.sobe = k.G.year; } },
  ch: [
    { t: 'Comentar "parabéns" primeiro', b: 9, f: -2, r: 'Você comentou "Parabéns, merecido!" e ganhou por onze segundos: %R estava digitando a mesma coisa na sua. {Ele|Ela} apagou e mandou só um joinha. Foi a vitória mais educada da sua vida.' },
    { t: 'Postar com uma foto melhor', b: 0, f: 9, r: 'Você contratou um fotógrafo. %R contratou o mesmo. Na sexta, os dois posts saíram com o mesmo fundo de tijolinho, e os amigos em comum pararam de curtir qualquer coisa por precaução.' },
    { t: 'Não postar nada', b: -1, f: -8, r: 'Você não postou. No fim do dia, chegou uma mensagem de %R: "Vi no site da empresa. Achou que ia esconder?"' }
  ]
});

// ======================================================================
// A SUA QUEDA: quem aparece é ela
// ======================================================================
const apertado = G => G.me.age >= 21 && G.me.age <= 70 && !G.job && G.money < 0 && !B.rico(G) && !G.royal && !B.inSchool();
cena('mao', {
  ic: '🧀', min: 21, max: 70, dx: '%R na fila do caixa', tit: 'O queijo, o café, o queijo de novo', p: 0.45,
  cond: k => apertado(k.G) && (k.s.np || 0) <= 3 && nExt(k.s) === 0 && k.r.age >= 21 && !caiu(k),
  txt: k => `No caixa do mercado, a conta não fechava. Você tirou o queijo, tirou o café, pôs o café de volta, tirou o queijo de novo. Um cartão passou por cima do seu ombro. "Põe tudo", disse uma voz que você conhecia bem. %R. ${ult(k)}.`,
  ch: [
    { t: 'Aceitar', b: 14, f: -10, fx: k => { B.money(P$(600)); k.s.dv2 = k.G.year; }, c: 'good', r: () => `{Ele|Ela} pagou a compra e botou mais ${B.fmt(P$(600))} no seu bolso sem olhar para você. "Depois a gente acerta, %N." Na saída, ainda discutiu com você a marca do queijo.` },
    { t: 'Devolver o queijo e sair', b: -3, f: 6, r: '"De você, nem queijo", você disse. %R não respondeu. Quando você chegou em casa, tinha um queijo pendurado no portão. Sem bilhete, porque {ele|ela} sabia que você não ia ler.' },
    { t: 'Aceitar e pegar o Pix para devolver', b: 9, f: 0, fx: k => { B.money(P$(600)); k.s.dv2 = k.G.year; }, r: 'Você anotou o Pix {dele|dela} na nota fiscal. "Vou devolver com juros", você avisou. "Eu sei", disse %R. "Foi por isso que eu paguei."' }
  ]
});
cena('visita', {
  ic: '⛓️', min: 18, max: 90, prison: true, dx: '%R no dia de visita', tit: 'Dia de visita', p: 0.5,
  cond: k => !!k.G.prison && nExt(k.s) === 0 && k.r.age >= 18,
  txt: k => `Domingo, dia de visita. O agente chamou o seu nome, e você foi procurando a família. Quem estava sentad{o|a} na mesa 4 era %R. ${frio(k) ? '"Vim conferir", disse {ele|ela}. Mas não riu nenhuma vez, e isso foi o pior.' : 'Trouxe um pote de bolo que a revista já tinha aberto três vezes.'} ${ult(k)}.`,
  ch: [
    { t: 'Aceitar a visita e falar de qualquer coisa', b: 14, f: -10, c: 'good', fx: () => { B.stat('hap', 6); }, r: 'Vocês falaram do trânsito, do preço do tomate e de um vizinho que [nenhum dos dois|nenhuma das duas] conhecia. Quarenta minutos. Na saída, %R avisou o agente: "Volto no mês que vem." E voltou.' },
    { t: '"Por que você veio?"', b: 12, f: 0, fx: () => { B.stat('hap', 4); }, r: '%R pensou na resposta mais tempo do que devia. "Porque, com você aqui, eu vou competir com quem?"' },
    { t: 'Levantar e voltar para a cela', b: -8, f: 6, r: 'Você levantou sem dizer nada. No fim do dia, o agente entregou um bilhete dobrado: "Fiquei os quarenta minutos mesmo assim. Paguei o ônibus."' }
  ]
});

// ======================================================================
// A QUEDA DELA
// ======================================================================
const custoSeg = 9000;
const euBem = G => !apertado(G) && !G.prison && G.me.age >= 24;
cena('queda', {
  ic: '📉', min: 25, max: 66, dx: 'O tombo de %R', tit: k => k.o.queda.tit,
  p: k => ((k.s.np || 0) >= 2 || k.n >= 16 ? 0.24 : 0.08),
  cond: k => !k.v.q && k.r.age >= 28 && k.r.age <= 60 && (k.v.lvl || 0) >= k.o.queda.qmin && (!k.o.queda.cond || k.o.queda.cond(k)) && k.n >= 9 && euBem(k.G) && !k.s.fim,
  txt: k => k.o.queda.txt(k),
  antes: (k, c, i) => {
    const { v, G } = k, cod = ['a', 's', 'p', 'i'][i]; v.q = G.year; v.qh = cod;
    if (cod === 'a' || cod === 's') v.qf = G.year; else { v.pat = Math.round((v.pat || 0) * 0.35); }
    if (k.s.o === 'moletom') { k.x.xf = v.cj && v.cj.n; v.cj = null; v.sep = G.year; }
  },
  ch: [
    { code: 'a', t: k => k.o.queda.a.t, b: 21, f: -10, c: 'good', fx: () => { B.stat('karma', 4); B.stat('hap', 4); }, r: k => val(k.o.queda.a.r, k) },
    { code: 's', t: k => `${k.o.queda.s.t} (${B.fmt(P$(custoSeg))})`, cond: k => B.cash() >= P$(custoSeg) || viveu(k.s, 'queda', 's'), b: 2, f: -8, fx: k => { if (!B.pay(P$(custoSeg))) return { t: 'Você foi conferir o saldo antes e a ideia bonita ficou para outro dia. %R resolveu do jeito {dele|dela}, e você nunca soube como.' }; k.s.seg = k.G.year; B.stat('karma', 7); return null; }, r: k => val(k.o.queda.s.r, k) },
    { code: 'p', t: k => val(k.o.queda.p.t, k), b: -15, f: 14, fx: () => { B.stat('karma', -5); }, r: k => val(k.o.queda.p.r, k) },
    { code: 'i', t: k => k.o.queda.i.t, b: -6, f: -16, fx: () => { B.stat('hap', -2); }, r: k => val(k.o.queda.i.r, k) }
  ]
});

// ======================================================================
// A VIRADA: o lado dela da história
// ======================================================================
const vizinho = k => !!k.s.viz && k.s.viz === k.G.home;
cena('virada', {
  ic: '🔦', min: 32, max: 90,
  dx: 'Conversa franca com %R', tit: (k, c) => ({ luz: 'Falta luz na rua', senha: 'Senha 71', elev: 'Entre o sexto e o sétimo' }[c.w]),
  p: k => (k.G.me.age >= 56 ? 0.5 : (k.s.np || 0) >= 3 ? 0.3 : 0.14),
  cond: k => !k.s.vt && k.n >= 13 && ((k.s.np || 0) >= 3 || k.n >= 26) && !k.s.semconversa && !['esquec', 'eterna'].includes(k.s.fim),
  setup: k => ({ w: vizinho(k) ? 'luz' : k.G.me.age >= 58 ? 'senha' : 'elev' }),
  txt: (k, c) => `${{
    luz: 'Faltou luz na rua inteira. %R atravessou com duas velas e um "vim ver se você sabe trocar fusível". Você não sabia. {Ele|Ela} também não. No escuro, sem ter que olhar um para a cara do outro, {ele|ela} falou:',
    senha: 'Sala de espera, exame de rotina. Você com a senha 71, %R com a 72. Lá pela 40, olhando para a televisão sem som, {ele|ela} falou:',
    elev: 'O elevador parou entre o sexto e o sétimo andar. Dentro, você, %R e uma senhora com um bolo no colo. Aos doze minutos, sem olhar para você, {ele|ela} falou:'
  }[c.w].replace('um para a cara do outro', k.G.me.g === 'f' && k.r.g === 'f' ? 'uma para a cara da outra' : 'um para a cara do outro')} ${T(k.o.fala(k), k)}${k.s.seg ? ` E, depois de um tempo: "E eu sei ${k.o.queda.seg}. Descobri faz anos. Estava esperando você contar."` : ''}`,
  antes: k => { k.s.vt = k.G.year; if (k.s.seg) { B.bond(k.r, 14); k.s.segV = 1; } B.memory(T('Ouviu o lado de %R na história %D', k), '🔦', k.r.id); },
  ch: [0, 1, 2].map(i => ({
    t: k => val(k.o.vir[i].t, k), cond: k => !k.o.vir[i].cond || k.o.vir[i].cond(k),
    b: [22, 20, -10][i], f: [-14, -10, -12][i], c: i < 2 ? 'good' : '',
    fx: k => { B.stat('hap', i < 2 ? 7 : -2); if (k.o.vir[i].fx) k.o.vir[i].fx(k); return null; },
    r: (k, c) => val(k.o.vir[i].r, k) + (c.w === 'elev' ? (i < 2 ? ' A senhora do bolo já veio com o prato de vocês.' : ' A senhora do bolo balançou a cabeça.') : '')
  }))
});

// ======================================================================
// DESFECHOS
// ======================================================================
const DESF = {};
const desf = (id, d) => { DESF[id] = d; d.hid = id; d.min = d.min || 38; const c0 = d.cond; d.cond = k => !k.s.fim && k.G.me.age >= d.min && c0(k); d.p = k => (k.s.des === id ? 0.5 : 0); const dp = d.depois; d.depois = (k, c, i) => { if (!k.s.fim) k.s.fim = id; k.s.fy = k.G.year; if (dp) dp(k, c, i); }; return cena(id, d); };
const escolheDesfecho = k => {
  const s = k.s;
  if (s.fim || (s.np || 0) < 2) { s.des = null; return; }
  if (s.des && DESF[s.des] && val(DESF[s.des].cond, k)) return;
  const L = Object.keys(DESF).filter(id => { try { return DESF[id].cond(k) && (s.vt || DESF[id].cedo || k.G.me.age >= 60); } catch (e) { return false; } });
  s.des = L.length ? B.pickW(L, id => val(DESF[id].w, k)) : null;
};
// casar os filhos: o par do berçário primeiro
const parDeFilhos = k => {
  const G = k.G, K2 = B.sys.kids2, ks = G.npcs.filter(p => p.rel === 'filho' && p.alive && p.age >= 21 && p.age <= 40 && !p.married && !p.royal && !p.away && !(K2 && K2.spouseOf && K2.spouseOf(p)));
  let best = null;
  for (const f of k.v.fi || []) { const a = idadeFi(G, f); if (a < 21 || a > 42) continue; for (const p of ks) { if (Math.abs(p.age - a) > 8) continue; const gem = f.gm === p.id; if (p.g === f.g && !gem) continue; const sc = (gem ? 50 : 0) - Math.abs(p.age - a); if (!best || sc > best.sc) best = { p, f, sc, gem }; } }
  return best;
};
desf('sogros', {
  ic: '👰', min: 42, max: 85, w: 5, cedo: 1, dx: 'Casamento com a família de %R', tit: 'Sobrenome conhecido',
  cond: k => !!parDeFilhos(k),
  setup: k => { const b = parDeFilhos(k); return b ? { k: b.p, f: { n: b.f.n, g: b.f.g, y: b.f.y }, gem: b.gem ? 1 : 0 } : null; },
  txt: (k, c) => `${c.k.first} trouxe ${fromG(c.f.g, 'o namorado', 'a namorada')} para almoçar. ${c.f.n} segurava o garfo de um jeito que você conhecia de algum lugar. "E o seu sobrenome, qual é?", você perguntou, já sabendo. Era o de %R. ${c.gem ? 'Os dois berços. O vidro. Vinte minutos de diferença.' : `${ult(k)}.`} ${c.k.first} olhou para você: "O que foi?"`,
  antes: (k, c) => {
    const G = k.G, p = c.k, s = B.newNpc({ rel: 'genro', g: c.f.g, first: c.f.n, last: k.r.last, age: Math.max(18, G.year - c.f.y), bond: B.rand(50, 72), av: B.mixAv(k.r.av, null) });
    s.kdOf = p.id; p.kdSpouse = s.id; p.married = true; p.rlMoved = true; p.kdWedY = G.year; k.s.sg = p.id; k.s.gn = s.id;
    try { if (B.sys.kids2 && B.sys.kids2.mark) B.sys.kids2.mark(p, 'casamento'); } catch (e) { console.error('rv kids2', e); }
    B.memory(`${p.first} se casou com ${c.f.n}, ${fromG(c.f.g, 'filho', 'filha')} de ${k.r.first}`, '👰', p.id);
  },
  ch: [
    { t: 'Ligar para %R ali mesmo', b: 16, f: -4, c: 'good', fx: () => { B.stat('hap', 8); }, r: (k, c) => `%R atendeu no primeiro toque: "Já sei. Estou sentad{o|a}." "Eles não podem casar", você disse. "Não podem", concordou {ele|ela}. Casaram em outubro. Vocês choraram na mesma fileira, cada [um|uma] acusando [o outro|a outra] de ter começado.` },
    { t: 'Contar a história %D na mesa', b: 12, f: 2, c: 'good', fx: () => { B.stat('hap', 6); }, r: (k, c) => `Você contou tudo, com gestos. ${c.f.n} ouviu até o fim e disse: "Lá em casa a história é outra." O casamento foi em outubro, e o brinde teve as duas versões, uma depois da outra, com direito a réplica.` },
    { t: (k, c) => `Implicar com ${c.f.n}`, b: -4, f: 8, fx: (k, c) => { B.bond(c.k, -6); }, r: (k, c) => `Quanto mais você implicava, mais ${c.k.first} sorria. %R, do outro lado da cidade, fazia a mesma coisa com ${c.k.first}. Deu no que sempre dá: casamento em outubro. Puseram vocês na mesma mesa, com um arranjo de flores bem alto no meio.` }
  ],
  e: ['vocês choraram na mesma fileira, no casamento dos filhos', 'vocês contaram duas versões da mesma história no casamento dos filhos', 'vocês dividiram a mesa no casamento dos filhos, com um arranjo no meio']
});
desf('amor', {
  ic: '🌹', min: 24, max: 80, w: 6, cedo: 1, dx: 'O jantar com %R', tit: 'Só para encerrar o assunto',
  cond: k => (!!k.s.vt || k.b >= 72) && k.b >= 58 && !B.partner() && solteiro(k) && romanceOk(k.G, k.r) && !k.G.royal,
  txt: k => `Fazia três semanas que você não discutia com %R, e você estava sentindo falta. Na quinta, chegou a mensagem: "Jantar amanhã. Só para encerrar o assunto %D." Na sexta, {ele|ela} apareceu de perfume. ${k.s.cart ? `"A gente já se casou uma vez", disse {ele|ela}. "Por engano, em ${k.s.cart}. Achei curto."` : '"Eu trouxe uma lista de reclamações", disse {ele|ela}. E não abriu a lista.'}`,
  ch: [
    { t: 'Encerrar o assunto com um beijo', c: 'good', fx: k => namora(k), r: 'O assunto não se encerrou, só mudou de tom. Agora vocês discutem %M de mãos dadas, e o garçom já sabe as duas versões.' },
    { t: '"E com quem eu vou brigar?"', c: 'good', fx: k => namora(k), r: '"Comigo", disse %R. "Só que com café da manhã." Você ficou sem resposta. Foi a primeira vez em %A.' },
    { t: 'Encerrar só o assunto', b: 6, f: -20, fx: k => { k.s.fim = 'paz'; }, r: 'Vocês encerraram o assunto, dividiram a conta e discutiram os dez por cento. Na porta, um abraço que durou um pouco mais que o normal. Ninguém mais falou disso. Nem do abraço.' }
  ],
  e: ['vocês se beijaram para encerrar um assunto', 'vocês começaram a namorar discutindo', 'vocês encerraram o assunto e quase mais alguma coisa']
});
const namora = k => { const r = k.r; r.rel = 'namorado'; r.together = 0; r.bond = Math.max(82, r.bond || 0); k.s.fim = 'amor'; k.s.fg = 25; B.incFlag('partners'); B.stat('hap', 12); B.memory(`Começou a namorar ${r.first}, ${fromG(r.g, 'o próprio rival', 'a própria rival')}`, '🌹', r.id); return null; };
const custoSoc = 60000;
desf('socio', {
  ic: '🤝', min: 38, max: 66, w: 3, dx: 'Sociedade com %R', tit: 'Uma pasta com o seu apelido',
  cond: k => { const SP = B.sys.special; return !!k.s.vt && k.b >= 55 && !!SP && (k.G.biz || []).length < (SP.MAX_BIZ || 3) && !(SP.mlAtivo && SP.mlAtivo(k.G)) && B.cash() >= P$(custoSoc) && k.r.age <= 66 && !k.G.royal; },
  setup: k => ({ f: val(base(k).firma.n, k) }),
  txt: (k, c) => `%R marcou uma reunião de verdade, com pasta e tudo. Dentro da pasta, uma folha: "${c.f}. Sócios: %R e %N." "Pus o seu apelido porque o seu nome não vende", explicou {ele|ela}. Depois de %A, faltavam só uma assinatura e ${B.fmt(P$(custoSoc))}.`,
  ch: [
    { t: 'Assinar', cond: () => B.cash() >= P$(custoSoc), b: 14, f: -6, c: 'good', fx: (k, c) => abre(k, c.f, 0), r: (k, c) => `Você assinou. Na inauguração da ${c.f}, perguntaram há quanto tempo vocês eram [amigos|amigas]. "Não somos", vocês responderam, ao mesmo tempo.` },
    { t: 'Assinar, com o seu nome na frente', cond: () => B.cash() >= P$(custoSoc), b: 7, f: 8, c: 'good', fx: (k, c) => abre(k, c.f, 1), r: (k, c) => `A discussão sobre a ordem dos nomes durou onze semanas e dois advogados. A ${c.f} abriu com a placa em círculo, para ninguém ficar em primeiro.` },
    { t: '"Dinheiro estraga até inimizade"', b: 4, f: -4, fx: k => { k.s.fim = 'clausula'; }, r: '%R fechou a pasta, abriu de novo e riscou o seu apelido. Escreveu por cima: "Sócios em espírito." Mandou plastificar. Está na sua geladeira.' }
  ],
  e: ['vocês abriram uma empresa [juntos|juntas]', 'vocês brigaram onze semanas pela ordem dos nomes na placa', 'você recusou a sociedade e ganhou uma folha plastificada']
});
const abre = (k, nome) => {
  const G = k.G, f = base(k).firma, v = P$(custoSoc);
  if (!B.pay(v)) { k.s.fim = 'clausula'; return { t: 'Na hora de assinar, o dinheiro não estava mais lá. %R guardou a pasta: "Fica para quando você parar de comprar bobagem." Está guardada até hoje.' }; }
  G.biz.push({ uid: B.uid(), k: f.k, type: f.ty, name: nome.slice(0, 28), icon: f.ic, value: v, cost: v, inv: v, profit: 0, yrs: 0, mkt: 0, mgr: false, rv: 1 });
  G.flags.bizNames = (G.flags.bizNames || []).concat([nome.slice(0, 28)]).slice(-30);
  B.incFlag('bizOpened'); k.s.firma = nome.slice(0, 28); B.stat('hap', 6);
  B.memory(`Abriu ${k.s.firma} em sociedade com ${k.r.first}`, f.ic, k.r.id);
  return null;
};
const vagaComum = G => { const d = G.job && B.jobDef(G.job.id); return d && !d.pt && !d.concurso && !/^ml_/.test(d.id) && B.officeJob(G) ? d : null; };
desf('chefia', {
  ic: '🪑', min: 30, max: 58, w: 2.5, cedo: 1, dx: '%R na chefia', tit: 'A nova liderança da área',
  cond: k => !!vagaComum(k.G) && (k.G.job.yrs || 0) >= 1 && k.G.job.lvl <= 2 && (k.v.lvl || 0) >= 2 && !caiu(k) && k.r.age >= 30 && k.r.age <= 60 && ['etiqueta', 'heranca'].includes(k.s.o), // os outros têm loja, museu, campinho...
  txt: k => `Reunião geral. "Quero apresentar a nova liderança da área", disse a moça do RH, e abriu a porta para %R. {Ele|Ela} cumprimentou todo mundo. Na sua vez, segurou a mão um segundo a mais. "A gente já se conhece. Não é, %N?" ${ult(k)}.`,
  ch: [
    { t: '"Seja {bem-vindo|bem-vinda}, chefe"', cond: k => !!k.G.job, b: 9, f: -3, fx: k => { vira(k); k.G.job.perf = B.clamp((k.G.job.perf || 50) + 8); }, r: '%R devolveu o seu primeiro relatório com 23 correções em vermelho e, no rodapé: "Está muito bom. Não conta para ninguém." Você contou para todo mundo.' },
    { t: 'Propor trégua das nove às seis', cond: k => !!k.G.job, b: 13, f: 2, fx: k => { vira(k); }, r: '"Das nove às seis", concordou %R. Às 18h01 daquela mesma sexta, no elevador, {ele|ela} disse: "O seu relatório estava péssimo, %N." "O seu crachá está torto." Nunca trabalharam tão bem.' },
    { t: 'Pedir demissão ali mesmo', cond: k => !!k.G.job, b: -6, f: 12, fx: () => { B.sys.career.quit(true); B.stat('hap', 4); }, r: 'Você tirou o crachá, colocou na mão {dele|dela} e saiu pela porta da frente. Voltou quatro minutos depois, para buscar o guarda-chuva. %R já estava com ele na mão, segurando a porta.' }
  ],
  depois: (k, c, i) => { if (i === 2) k.s.fim = 'eterna'; },
  e: ['{ele|ela} corrigiu o seu relatório em vermelho', 'vocês assinaram uma trégua em horário comercial', 'você entregou o crachá na mão {dele|dela} e esqueceu o guarda-chuva']
});
const vira = k => { B.npcs('chefe').forEach(p => { if (p !== k.r) p.rel = 'conhecido'; }); k.r.rel = 'chefe'; k.r.job = 'Chefe'; return null; };
desf('emprega', {
  ic: '📋', min: 32, max: 60, w: 2.5, cedo: 1, dx: 'O currículo de %R', tit: 'O sétimo currículo da pilha',
  cond: k => !!vagaComum(k.G) && k.G.job.lvl >= 2 && caiu(k) && k.r.age <= 60,
  txt: k => `Você só precisava contratar uma pessoa e tirar férias. No sétimo currículo da pilha, a foto: %R. Em "referências", {ele|ela} pôs o seu nome, com a observação: "Vai falar mal. É tudo verdade." ${ult(k)}.`,
  ch: [
    { t: 'Contratar', b: 18, f: -8, c: 'good', fx: k => { k.v.qf = k.G.year; k.v.qh = 'a'; k.s.u.volta = 1; B.stat('karma', 4); if (k.G.job) k.G.job.perf = B.clamp((k.G.job.perf || 50) + 6); }, r: '%R foi a melhor contratação da sua carreira, e você nunca vai dizer isso em voz alta. {Ele|Ela} te chama de "chefe" com uma entonação que o RH ainda não conseguiu enquadrar em nenhuma norma.' },
    { t: 'Contratar e dar a mesa do lado do banheiro', b: 6, f: 8, fx: k => { k.v.qf = k.G.year; k.v.qh = 'a'; k.s.u.volta = 1; }, r: 'Em um mês, %R sabia quem entrava, quem demorava e quem chorava. Em três, mandava no andar inteiro. A mesa do lado do banheiro virou a mais disputada da empresa.' },
    { t: 'Passar para o oitavo currículo', b: -9, f: -4, fx: k => { k.s.fim = 'eterna'; }, r: 'Você contratou o oitavo, que durou onze dias. Na gaveta, o currículo de %R continua com a observação virada para cima. Era tudo verdade.' }
  ],
  e: ['você contratou {ele|ela}', 'você deu para {ele|ela} a mesa do lado do banheiro', 'você pulou o currículo {dele|dela}']
});
desf('paz', {
  ic: '🕊️', min: 44, max: 92, w: k => (k.b >= 50 ? 3 : 1), tit: 'Tratado de paz',
  cond: k => k.b >= 36 && k.n >= 18 && !!k.s.vt,
  txt: k => `%R ligou, e isso já era estranho. "Hoje faz ${B.anos(k.n)} %D. Tem casamento que não dura isso, %N." Vocês se encontraram num café. {Ele|Ela} puxou um guardanapo do suporte e escreveu, em letra de forma: TRATADO DE PAZ.`,
  ch: [
    { t: 'Assinar', b: 14, f: -30, c: 'good', fx: () => { B.stat('hap', 7); }, r: 'Você assinou, %R assinou embaixo, e chamaram o garçom de testemunha. Ele escreveu "Wesley". O guardanapo mora na carteira {dele|dela}, e Wesley foi convidado para tudo desde então.' },
    { t: 'Assinar com uma cláusula: o placar continua', b: 10, f: 4, c: 'good', fx: k => { k.s.fim = 'clausula'; B.stat('hap', 6); }, r: '"Cláusula única: as partes seguem discordando %D até segunda ordem." %R leu, riu pelo nariz e assinou. "Que susto", disse {ele|ela}. "Achei que você ia querer paz de verdade."' },
    { t: 'Rasgar o guardanapo', b: -14, f: 20, fx: k => { k.s.fim = 'eterna'; }, r: 'Você rasgou em quatro. %R pegou outro guardanapo, sem pressa, e escreveu: DECLARAÇÃO DE GUERRA. "Assina esse, então." Esse você assinou. Foram embora [satisfeitos|satisfeitas], cada [um|uma] com uma via.' }
  ],
  e: ['vocês assinaram um tratado de paz num guardanapo', 'vocês assinaram uma paz com cláusula', 'você rasgou o tratado de paz {dele|dela}']
});
desf('eterna', {
  ic: '🎲', min: 58, max: 94, w: 3, dx: 'Dominó com %R', tit: 'Vale o placar?',
  cond: k => k.b < 42 && (k.s.fg ?? 50) > 22,
  setup: () => ({ ganha: B.chance(0.5) ? 1 : 0 }),
  txt: k => `Praça, sábado de manhã, mesa de dominó. A sua dupla faltou, e o único lugar vago era na frente de %R. Você tem ${k.G.me.age} anos; {ele|ela}, ${k.r.age}. ${ult(k)}. {Ele|Ela} já embaralhava as pedras: "Vale o placar, %N?"`,
  ch: [
    { t: 'Jogar para ganhar', b: 8, f: 10, fx: (k, c) => { B.stat('hap', c.ganha ? 7 : 3); k.s.dom = c.ganha ? 'm' : 'r'; }, r: (k, c) => (c.ganha ? 'Você bateu com o duplo seis. %R contou os pontos três vezes e exigiu revanche no sábado seguinte. Virou todo sábado. [Nenhum dos dois|Nenhuma das duas] admite que acorda mais cedo por causa disso.' : '%R bateu com o duplo seis e pediu para você contar os pontos em voz alta. Você exigiu revanche no sábado seguinte. Virou todo sábado. [Nenhum dos dois|Nenhuma das duas] admite que acorda mais cedo por causa disso.') },
    { t: 'Deixar {ele|ela} ganhar', b: -10, f: -10, fx: k => { B.stat('hap', -4); k.s.dom = 'r'; }, r: '%R percebeu na terceira pedra. Levantou devagar, {branco|branca} de raiva: "Em %A, você nunca me desrespeitou desse jeito." E nunca mais sentou naquela mesa.' },
    { t: '"Com você eu não sento"', b: -4, f: 4, r: '"Ainda bem", disse %R, "porque essa cadeira está quebrada." Estava. Você foi embora sem saber se aquilo tinha sido um ataque ou um aviso.' }
  ],
  e: ['vocês jogaram dominó valendo o placar', 'você deixou {ele|ela} ganhar no dominó, e {ele|ela} não perdoou', 'você não quis sentar numa cadeira quebrada']
});
desf('esquec', {
  ic: '💭', min: 58, max: 95, w: 4, dx: 'Um rosto conhecido na farmácia', tit: 'De algum lugar',
  cond: k => (k.s.fg ?? 50) <= 30 && k.b < 48 && (!k.s.vt || k.G.year - k.s.vt >= 18),
  txt: k => `Fila da farmácia. A pessoa da frente virou, olhou para você, e ficaram naquele "eu te conheço de algum lugar". O nome na ponta da língua. Tinha alguma coisa a ver com ${base(k).item}.`,
  ch: [
    { t: '"A gente se conhece?"', b: 6, f: -5, r: k => `"Acho que não", disse a pessoa, depois de pensar bastante. Só em casa, guardando o remédio, veio inteiro: %R. ${cap(base(k).nm)}. O apelido. Do outro lado da cidade, alguém parou de lavar a louça e gritou para a cozinha vazia: "%N!"` },
    { t: 'Arriscar: "%R?"', b: 26, f: 10, c: 'good', fx: k => { k.s.fim = 'paz'; B.stat('hap', 6); }, r: '%R abriu um sorriso de quem foi {achado|achada}. "%N! Eu te odiava!" A farmácia inteira olhou. "Eu também!", você disse. Marcaram um café e, contra todas as estatísticas, foram.' },
    { t: 'Sorrir e deixar passar', b: 0, f: -10, r: 'Você sorriu, a pessoa sorriu. Foi o que sobrou de tudo aquilo: dois sorrisos educados e uma caixa de antiácido.' }
  ],
  e: ['vocês não se reconheceram na farmácia', 'vocês se reconheceram na fila da farmácia', 'vocês sorriram sem saber para quem']
});

// ======================================================================
// QUEM MORRE PRIMEIRO: ela
// ======================================================================
const flor = k => (k.s.o === 'heranca' ? OR.heranca.flor : k.o.flor);
const calorDoFim = k => ['paz', 'clausula', 'socio', 'sogros', 'emprega'].includes(k.s.fim) || k.b >= 55;
cena('velorio', {
  ic: '🕯️', min: 18, max: 120, morto: true, dx: 'A despedida de %R', tit: k => (k.s.vt ? (calorDoFim(k) ? 'Um envelope com o seu apelido' : 'Na quarta volta') : 'Lá em casa, todo mundo sabe quem é você'), p: 1,
  cond: k => !k.r.alive && !k.s.vel && (k.r.deathYear || 0) >= k.G.year - 1 && !k.G.prison && junto(k.G, k.s) && k.r.rel !== 'conjuge' && k.r.rel !== 'noivo' && k.r.rel !== 'namorado' && k.G.me.age >= 18,
  txt: k => {
    const p = parente(k);
    if (!k.s.vt) return `No velório de %R, ${p.t} te reconheceu antes de você dizer o nome. "Você é %N. Lá em casa, todo mundo sabe quem é você." E contou o que %R nunca contou. ${T(k.o.vt(k), k)}`;
    if (calorDoFim(k)) { const x = placar(k.G); return `%R deixou um envelope com o seu apelido. Dentro, ${base(k).obj}. No bilhete: "Placar final: eu ${x.b}, você ${x.a}. Confere aí, porque eu não confio em você."${k.s.sgY ? ' Embaixo, em letra menor: "O seu segredo vai comigo."' : ''} ${cap(p.t)} disse que {ele|ela} atualizou na semana passada.`; }
    return `Você não ia ao velório de %R. Só passou na frente, por acaso, três vezes. Na quarta, ${p.t} veio até a calçada: "{Ele|Ela} avisou que você ia ficar dando volta. Pediu para deixar a porta aberta."`;
  },
  antes: k => { k.s.vel = 1; const sem = !k.s.vt; k.s.vt = k.s.vt || k.G.year; B.stat('hap', calorDoFim(k) ? -12 : -7); B.memory(T(`Despediu-se de %R, {o rival|a rival} de ${B.anos(Math.max(1, k.n))}`, k), '🕯️', k.r.id); },
  ch: [
    { t: k => flor(k).t, r: k => val(flor(k).r, k) },
    { t: 'Contar para todo mundo como começou', fx: () => { B.stat('hap', 3); }, r: k => `Você pediu a palavra e ${k.s.o === 'heranca' ? `começou de antes: de ${k.s.p.rn}, de ${k.s.p.pn} e ${base(k).d}` : `contou a história %D: ${ecoDe(k, k.s.h[0])}`}. A sua versão, claro. No fundo da sala, ${parente(k).t} levantou a mão para corrigir. ${cedo(k.r) ? 'Riram um pouco, sem jeito. Foi a primeira vez naquele dia.' : 'Riram dois minutos inteiros, de pé, em volta das flores.'}` },
    { t: 'Conferir o placar', r: k => { if (cedo(k.r)) return `Você foi conferir o placar e só tinha uma linha escrita: a primeira. Dobrou o papel e guardou assim mesmo, sem somar.`; const x = placar(k.G); return x.a === x.b ? `Deu ${x.a} a ${x.b}. Empate. Vocês passaram ${B.anos(k.n)} esperando o desempate, e agora vai ficar assim.` : x.a > x.b ? `Deu ${x.a} a ${x.b}. Você ganhou por W.O., que é o jeito mais sem graça de ganhar. Passou a semana pensando em provocações ótimas e não teve para quem mandar.` : `Deu ${x.b} a ${x.a} para {ele|ela}. Você pediu revisão em voz alta, no carro, <sozinho|sozinha>. Ninguém discordou, e foi isso que doeu.`; } }
  ],
  depois: k => { k.s.fv = k.G.year; }
});

// ======================================================================
// LINHAS DO DIÁRIO: poucas, cada uma presa a um fato
// ======================================================================
const DIN = k => { const a = minhaRenda(k.G), b = renda(k); return { a, b, eu: a > b * 1.05, ela: b > a * 1.05, A: B.fmt(P$(a)), B: B.fmt(P$(b)) }; };
const evR = (k, x) => Array.isArray(k.s.ev) && k.s.ev.includes(x);
const amigavel = k => ['paz', 'clausula', 'socio', 'sogros', 'emprega'].includes(k.s.fim);
const rel = k => k.r.rel;
// { id, c(k), p, t(k), cl, hap, m: vale com a pessoa morta, l: vale mesmo longe, pr: vale na prisão, amor: vale com o par }
const LIN = [
  // o que aconteceu com você, visto por ela
  { id: 'marte', l: 1, sp: 1, p: 1, c: k => houve(k.s, 'marte') || (B.away() && k.G.me.age >= 25), t: k => 'A primeira mensagem da Terra chegou com vinte minutos de atraso: "Daqui de baixo você continua do mesmo tamanho, %N." Era %R.', hap: 3 },
  { id: 'realeza', p: 1, c: k => houve(k.s, 'realeza') && !!k.G.royal, t: 'Você virou realeza, e %R apareceu na cerimônia. Na hora da reverência, desceu dois centímetros e disse só para você ouvir: "Vossa Alteza %N."' },
  { id: 'fama', l: 1, p: 0.95, c: k => houve(k.s, 'fama') && k.G.me.age >= 16, t: k => (quente(k) ? 'Um programa de fofoca procurou quem te conheceu antes da fama e achou %R. {Ele|Ela} falou bem de você por vinte minutos e só no fim piscou para a câmera: "Agora, sobre a história %D..." Cortaram para o comercial.' : 'Um programa de fofoca procurou quem te conheceu antes da fama e achou %R. A entrevista durou vinte minutos. Dezoito foram sobre a história %D.') },
  { id: 'pais', l: 1, p: 0.9, c: k => houve(k.s, 'pais') && !junto(k.G, k.s), t: k => (quente(k) ? `Você mudou de país. %R mandou: "Vai com Deus e volta com chocolate." Um minuto depois: "Muito chocolate."` : 'Você mudou de país. %R mandou uma mensagem de uma palavra só: "Fugiu." Sem ponto de interrogação.') },
  { id: 'rpais', l: 1, p: 0.3, c: k => !junto(k.G, k.s) && !!k.s.u.pais && k.G.year - k.s.u.pais >= 3 && k.r.age <= 60 && !k.G.prison, fx: k => { k.s.ct = k.G.country; k.s.viz = null; }, t: k => `Fila do mercado em ${k.G.city}. Atrás de você, em português claro: "De tanto país no mundo, %N." %R veio a trabalho. Por dois anos, {ele|ela} disse. Já comprou panela.` },
  { id: 'preso', l: 1, pr: 1, p: 0.8, c: k => houve(k.s, 'preso') && !!k.G.prison && !viveu(k.s, 'visita'), t: k => (frio(k) ? 'Você saiu no jornal, de algemas. %R recortou a notícia, mas ninguém viu {ele|ela} mostrar para alguém. Guardou.' : 'Você saiu no jornal, de algemas. Foram perguntar a %R o que {ele|ela} achava. "Quem fala mal de %N sou eu", respondeu ao repórter, e fechou a porta.') },
  { id: 'solto', p: 0.8, c: k => houve(k.s, 'solto') && !k.G.prison && !viveu(k.s, 'visita'), t: 'No dia em que você saiu da cadeia, tinha um carro parado do outro lado da rua. %R, com o vidro abaixado. "Entra. Mas não me agradece, que eu desligo o ar."' },
  { id: 'div', p: 0.85, c: k => houve(k.s, 'div') && !B.spouse(), t: 'Quando saiu o seu divórcio, %R mandou entregar um bolo. Sem bilhete. Você passou a tarde tentando decidir se era carinho ou comemoração. Era de cenoura. Carinho, então.' },
  { id: 'milhao', p: 0.6, c: k => houve(k.s, 'milhao') && k.G.me.age >= 20, t: k => B.chance(0.4) ? `No dia em que você juntou o primeiro milhão, %R ligou antes do gerente do banco. "Parabéns, %N. Agora dá para você comprar ${({ pastel: ['a cantina inteira e continuar mordendo antes do troco', 'a cantina inteira e ficar com o queijo todo de novo', 'a cantina inteira, menos o último pastel, que eu já comi'][k.s.c], vulcao: 'um vulcão só seu, que ninguém copia', penalti: k.s.w === 'm' ? 'o juiz de novo' : 'um gol maior', caneta: k.s.c === 2 ? 'outra caneta para pôr na orelha' : 'outra caneta, porque aquela eu não devolvo', etiqueta: 'camisa sem ter que virar a gola', moletom: 'outro moletom', heranca: 'uma briga sua, porque essa veio de herança' })[k.s.o]}."` : `%R ficou sabendo do seu primeiro milhão. "Dinheiro resolve tudo", comentou. "Menos ${({ pastel: ['quem mordeu primeiro', 'para onde foi aquele queijo', 'um par ou ímpar'][k.s.c], vulcao: 'quem copiou de quem', penalti: 'se aquela bola entrou', caneta: 'onde foi parar uma caneta', etiqueta: 'uma etiqueta na gola', moletom: 'uma mancha de moletom', heranca: 'o que é de família' })[k.s.o]}."` },
  { id: 'demit', p: 0.75, c: k => houve(k.s, 'demit') && !k.G.job && k.r.age >= 22, t: k => (frio(k) ? 'Quando soube que você estava sem trabalho, %R curtiu uma foto sua de seis anos atrás. A do crachá. Descurtiu. Curtiu de novo.' : 'Você estava sem trabalho quando chegou um e-mail de %R sem assunto. Em anexo, o seu currículo, revisado, com três elogios a mais. Um deles era mentira.') },
  { id: 'apos', p: 0.65, c: k => houve(k.s, 'apos') && k.G.year - k.s.pd.apos <= 1 && k.r.age >= 57, t: k => (B.chance(0.45) ? 'Você se aposentou, e %R apareceu no portão com duas cadeiras dobráveis. "Agora que você não tem hora", disse {ele|ela}, "a gente pode discutir com calma."' : k.r.age >= 66 ? 'Você se aposentou. %R, que já estava {aposentado|aposentada}, mandou uma cadeira de praia de presente, com o seu apelido bordado no encosto, e um manual de instruções.' : 'Você se aposentou numa sexta. Na segunda, %R pediu a papelada da aposentadoria {dele|dela}. "Não vou trabalhar enquanto você descansa", explicou ao RH.') },
  { id: 'formou', p: 0.6, c: k => houve(k.s, 'formou') && !k.s.ap2, t: k => (k.s.o === 'caneta' ? (k.c === 2 ? (k.s.pd.formou === k.G.year ? 'Na' : 'Depois da') + ' sua formatura, alguém deixou na portaria uma caneta azul com um cartão sem assinatura: "Para a orelha."' : (k.s.pd.formou === k.G.year ? 'Na' : 'Depois da') + ' sua formatura, alguém deixou na portaria um cartão sem assinatura: "Valeu." Dava para ver que a caneta falhava.') : k.s.pd.formou !== k.G.year || B.chance(0.5) ? (k.s.pd.formou === k.G.year ? 'No dia da sua formatura, chegou' : 'Você já tinha até emoldurado o diploma quando chegou') + ' um buquê na portaria com um cartão: "Até que enfim, %N." Foi a primeira vez que %R elogiou alguém por escrito.' : 'Na sua formatura, gritaram "%N!" lá do fundo do auditório, bem na hora da foto. Você saiu de boca aberta. %R nem conhecia ninguém daquela turma.') },
  { id: 'tcasa', p: 0.6, c: k => houve(k.s, 'casa') && !viveu(k.s, 'casa') && k.G.me.age >= 20, t: k => ((k.G.flags || {}).hm_casaFam >= k.G.year - 2 ? `%R soube que a casa da sua família ficou com você e mandou uma planta, com um bilhete sem nenhuma piada. Você leu duas vezes, procurando.` : k.v.cas && k.v.cas < k.G.year ? `%R soube que você comprou uma casa e mandou uma planta de presente. No vaso, um adesivo: "Comprei a minha em ${k.v.cas}."` : 'Você teve casa própria antes de %R. {Ele|Ela} passou na frente no domingo, devagar, contou as janelas e foi embora.') },
  { id: 'tcarro', p: 0.35, c: k => houve(k.s, 'carro') && !viveu(k.s, 'carro') && k.r.age >= 20, t: 'Você chegou de carro novo. Não demorou, e %R apareceu com um igual, um tom mais escuro. "Coincidência", disse. A sua placa estava anotada na mão {dele|dela}.' },
  // a vida dela
  { id: 'xmorreu', p: 1, c: k => evR(k, 'xmorreu'), t: k => `No velório de ${k.x.xn}, só sobrou uma cadeira: do lado de %R. Vocês sentaram [juntos|juntas]. Ninguém ali entendia melhor.` },
  { id: 'volta', p: 0.8, c: k => k.v.q && ((k.v.qf && k.v.qf > k.v.q) || (k.v.qh === 'a' && k.G.year - k.v.q >= 3) || (k.v.qh === 'aj' && k.G.year - k.v.q >= 3)) && k.v.qh !== 's' && k.r.age < 66, t: k => (k.v.qh === 'aj' ? '%R deu a volta por cima e saiu no jornal do bairro. Perguntaram quem tinha ajudado. "Três sacolas de mercado", respondeu {ele|ela}, e não explicou.' : val(k.o.volta[k.v.qh] || k.o.volta.a, k)), fx: k => { if (!k.v.qf) k.v.qf = k.G.year; if (k.v.lvl < 3) k.v.lvl = 3; } },
  { id: 'sobe', p: 0.75, c: k => k.v.lvl === 2 && !k.v.q && k.G.year - (k.v.y2 || 0) <= 4, t: k => val(k.o.sobe, k) },
  { id: 'fac', p: 1, c: k => k.s.o === 'caneta' && k.v.fac && k.G.year - k.v.fac >= 5, t: k => `%R se formou em ${curso(k)}, aos ${k.r.age} anos, e te pôs na primeira fila. Na hora de assinar o livro, {${k.c === 2 ? 'ele tirou da orelha|ela tirou da orelha' : 'ele tirou do bolso|ela tirou da bolsa'}} uma caneta. ${k.c === 2 ? 'Olhou para você. Azul.' : 'Você reconheceu a mordida na ponta.'}`, hap: 6, cl: 'good' },
  { id: 'casou', p: 0.6, c: k => evR(k, 'casou') && k.v.cj && !viveu(k.s, 'casamento'), t: k => (B.spouse() ? `%R se casou com ${k.v.cj.n}. Você foi <convidado|convidada> e ficou na mesa 19, atrás da coluna. O doce estava ótimo. Você não contou para ninguém.` : `%R se casou com ${k.v.cj.n} e te mandou o convite com a opção "acompanhante" já riscada.`) },
  { id: 'sep', p: 0.6, c: k => evR(k, 'sep') && k.s.o !== 'moletom', t: k => `%R e ${k.x.xf || 'a outra pessoa'} se separaram. Você tinha uma piada pronta havia anos. Chegou a digitar. Apagou e mandou: "Já almoçou?"`, fx: k => { B.bond(k.r, 6); } },
  { id: 'rfilho', p: 0.45, c: k => evR(k, 'filho') && !viveu(k.s, 'filho') && k.v.fi.length === 1, t: k => { const f = k.v.fi[0], ks = B.kids().length; return `Nasceu ${fromG(f.g, 'o primeiro filho', 'a primeira filha')} de %R: ${f.n}. ${ks ? `Você mandou um pacote de fralda e um bilhete: "Boa sorte. Aqui ${ks === 1 ? (B.kids()[0].g === 'f' ? 'é uma, e parecem' : 'é um, e parecem') + ' três' : 'são ' + ks}."` : '{Ele|Ela} postou a foto com uma legenda curta: "Um a zero, %N."'}`; } },
  { id: 'rcasa', p: 0.5, c: k => evR(k, 'casa') && !viveu(k.s, 'casa') && k.G.me.age >= 25, t: k => (k.G.assets.some(a => a.kind === 'casa' && a.cat !== 'sitio') ? '%R comprou a casa própria e perguntou, "por curiosidade", quantos metros tem a sua. A {dele|dela} tem dois a mais. Você mediu de novo.' : '%R comprou a casa própria antes de você e te mandou a localização. Só a localização.') },
  { id: 'conta', p: 0.2, c: k => k.G.me.age >= 28 && k.G.me.age <= 60 && !!k.G.job && !(B.rico && B.rico(k.G)) && k.r.age >= 28 && k.r.age < 64 && !caiu(k), t: k => { const d = DIN(k); if ((d.eu || d.ela) && B.chance(0.5)) return d.eu ? `Um amigo em comum deixou escapar quanto %R ganha: uns ${d.B} por ano. Você ganha ${d.A} e, pela primeira vez, não teve vontade de contar.` : `Um amigo em comum deixou escapar quanto %R ganha: uns ${d.B} por ano. Você, que ganha ${d.A}, disse "que bom" com uma voz que nem você reconheceu.`; return d.eu ? `Você fez as contas num papel de pão: ganha ${d.A} por ano, e %R, uns ${d.B}. Você está na frente. Ficou olhando para o papel um tempo e não soube para quem mostrar.` : d.ela ? `Você fez as contas num papel de pão: ganha ${d.A} por ano, e %R, uns ${d.B}. Você amassou o papel. Depois desamassou, para conferir a soma.` : `Você fez as contas num papel de pão: você e %R ganham praticamente a mesma coisa. É pior do que perder.`; } },
  { id: 'idade', p: 0.35, c: k => [50, 60, 70, 80].includes(k.r.age) && k.G.me.age >= 45, t: k => k.r.age >= 60 && B.chance(0.4) ? `%R fez ${k.r.age} anos, e o bolo tinha uma vela só. "Para você não contar em voz alta", explicou {ele|ela}, quando te viu na porta.` : `%R fez ${k.r.age} anos. Você mandou: "Parabéns, {velho|velha}." ${k.r.age < k.G.me.age ? '{Ele|Ela} lembrou que você fez antes.' : k.r.age > k.G.me.age ? '"Experiência conta no placar", respondeu {ele|ela}.' : '"Olha quem fala", respondeu {ele|ela}, que sabe o seu aniversário de cor.'}` },
  // o que ficou das escolhas
  { id: 'divida', p: 0.8, c: k => !!k.s.dv2 && k.G.year - k.s.dv2 >= 2 && B.cash() >= P$(3000), fx: k => { B.pay(P$(750)); B.bond(k.r, 8); k.s.dv2 = 0; }, t: k => `Você devolveu a %R o dinheiro do mercado, com juros: ${B.fmt(P$(750))}. {Ele|Ela} contou, tirou ${B.fmt(P$(50))} e te devolveu: "O queijo era por minha conta."`, cl: 'good' },
  { id: 'segredo', p: 0.7, c: k => !!k.s.sgY && k.G.year - k.s.sgY >= 5, t: k => `O segredo que você contou para %R em ${k.s.sgY} continua sem aparecer em lugar nenhum. ${B.anos(k.G.year - k.s.sgY)}. Você começou a desconfiar que {ele|ela} é de confiança, o que é muito pior.` },
  { id: 'cart', p: 0.35, c: k => !!k.s.cart && k.G.year - k.s.cart >= 5 && !!B.spouse() && rel(k) !== 'conjuge', t: k => `Chegou mais uma carta do banco para "<Sr.|Sra.> ${k.G.me.first} e {Sr.|Sra.} %R". O cartório corrigiu o casamento em ${k.s.cart}. O banco ainda torce por vocês.` },
  { id: 'gemeos', p: 0.5, c: k => { const f = (k.v.fi || []).find(z => z.gm), p = f && B.npc(f.gm); return !!(p && p.alive && p.age >= 7 && p.age <= 13); }, t: k => { const f = k.v.fi.find(z => z.gm), p = B.npc(f.gm); return `${p.first} chegou da escola falando sem parar de ${fromG(f.g, 'um amigo novo', 'uma amiga nova')}: ${f.n}. Você perguntou o sobrenome só para confirmar. Na reunião de pais, você e %R sentaram em pontas opostas da sala. ${p.first} e ${f.n}, na mesma carteira.`; } },
  { id: 'testem', p: 0.4, c: k => k.G.me.age >= 72 && k.r.age >= 70, t: k => `Vocês fizeram as contas: a cidade já não lembra ${({ pastel: 'da tia da cantina, do balcão nem daquele recreio', vulcao: 'da professora, da bancada nem da cor do vulcão', penalti: 'do juiz, da arquibancada nem daquele travessão', caneta: 'da fila, do guichê nem daquela manhã de matrícula', etiqueta: 'da chefia, da sala nem daquela quinta-feira', moletom: 'da foto, do namoro nem da mancha na manga' })[k.s.o] || `de como ${k.s.p.rn} e ${k.s.p.pn} começaram`}. Só você e %R. A história ${base(k).d} agora tem duas testemunhas, e elas não concordam.`, hap: 2 },
  // depois do desfecho
  { id: 'neto', p: 1, c: k => k.s.fim === 'sogros' && (n => !!n && (n.age <= 2 || (n.met != null && B.G.me.age - n.met <= 1)))(B.npcs('neto').find(z => z.parentId === k.s.sg)), t: k => { const n = B.npcs('neto').find(z => z.parentId === k.s.sg); return `${n.first} é ${B.gp(n, 'o primeiro neto', 'a primeira neta')} em comum com %R. ${n.age <= 2 && !n.adopt && B.gp(B.npc(n.parentId) || {}, 1, 0) + B.gp((B.sys.kids2.spouseOf && B.sys.kids2.spouseOf(B.npc(n.parentId))) || {}, 1, 0) === 1 ? 'No berçário, vocês discutiram de quem é o nariz. A enfermeira, que não conhecia ninguém, apontou para {ele|ela}.' : `Na primeira visita, vocês discutiram quem ia dar colo antes. ${n.first} resolveu ${B.gp(n, 'sozinho', 'sozinha')}: esticou os braços para {ele|ela}.`}`; }, hap: 5, cl: 'good' },
  { id: 'firma', p: 0.6, c: k => k.s.fim === 'socio' && (k.G.biz || []).some(b => b.rv && b.yrs >= 2 && b.profit > 0), t: k => { const b = k.G.biz.find(z => z.rv); return `A ${b.name} fechou o ano com ${B.fmt(b.profit)} de lucro na sua parte. %R quis emoldurar a primeira nota. Você quis gastar. Emolduraram o troco.`; }, cl: 'good' },
  { id: 'faliu', p: 1, c: k => k.s.fim === 'socio' && !!k.s.firma && !(k.G.biz || []).some(b => b.rv), t: k => `A sociedade com %R acabou. Dividiram tudo em duas pilhas, sem advogado. No fim sobrou a placa, e [nenhum dos dois|nenhuma das duas] deixou [o outro|a outra] jogar fora.`, fx: k => { k.s.fim = 'clausula'; } },
  { id: 'domingo', p: 0.4, c: k => k.s.fim === 'paz' && k.G.year - k.s.fy >= 3, t: '%R liga todo domingo às dez, para reclamar da semana. Se passa das dez e cinco, quem liga é você.', hap: 3 },
  { id: 'claus', p: 0.45, c: k => ['clausula', 'sogros'].includes(k.s.fim) && k.G.year - k.s.fy >= 3, t: k => { const x = placar(k.G); return `%R mandou o placar atualizado do ano, por mensagem: {ele|ela} ${x.b}, você ${x.a}. Você contestou dois itens. ${k.s.fim === 'sogros' ? 'O recurso fica para o almoço de domingo' : 'Está previsto na cláusula'}.`; } },
  { id: 'chefe', p: 0.6, c: k => rel(k) === 'chefe' && k.G.year - k.s.fy >= 2, t: 'Na avaliação anual, %R te deu 9,5. No campo "pontos a melhorar", escreveu: "Sabe o que fez." Você sabe.' },
  { id: 'func', p: 0.5, c: k => k.s.fim === 'emprega' && k.G.year - k.s.fy >= 3 && !!k.G.job, t: '%R pediu aumento com uma apresentação de quarenta slides. O último era uma foto de vocês com a legenda "Eu poderia ter ficado em casa". Você assinou.' },
  { id: 'eterno', p: 0.45, c: k => k.s.fim === 'eterna' && k.G.year - k.s.fy >= 3, t: 'O moço da banca contou que %R perguntou por você. "Só para saber se ainda está <vivo|viva>." Você mandou dizer que sim. No dia seguinte, foi comprar o jornal dez minutos mais cedo, para encontrar {ele|ela} por acaso.' },
  { id: 'altar', amor: 1, l: 1, p: 1, c: k => rel(k) === 'conjuge', t: k => `No altar, %R tirou um papel do bolso e leu: "%N, eu te odiei com muita dedicação. Prometo o mesmo empenho." ${k.s.cart ? 'Dessa vez, o cartório acertou.' : 'O juiz de paz pediu para repetir a parte do empenho.'}`, hap: 5, cl: 'good' },
  { id: 'casal', amor: 1, l: 1, p: 0.3, c: k => rel(k) === 'conjuge' && !!k.s.u.altar && k.G.year - k.s.u.altar >= 4, t: k => `Você e %R ainda têm um placar na porta da geladeira. Este ano, o ponto da louça foi para a arbitragem. ${cap(base(k).nm)} continua em aberto.` },
  { id: 'traves', amor: 1, l: 1, p: 0.5, c: k => ['conjuge', 'noivo'].includes(rel(k)) && !k.s.vt && k.G.year - (k.s.fy || k.G.year) >= 3, t: k => `Numa noite sem sono, no escuro, %R te contou o que nunca tinha contado sobre ${base(k).nm}. ${T(k.o.vt(k), k)} "Por que você não me falou antes?" "Você ia ganhar a discussão."`, fx: k => { k.s.vt = k.G.year; k.s.vtc = 1; B.bond(k.r, 5); }, hap: 5, cl: 'good' },
  { id: 'exx', amor: 1, l: 1, p: 0.8, c: k => k.s.fim === 'ex' && ['ex', 'excon'].includes(rel(k)), t: 'Você e %R não deram certo. O placar, que estava suspenso por motivo de amor, voltou a valer. Com juros.' },
  { id: 'viuvo', amor: 1, l: 1, m: 1, p: 0.8, c: k => !k.r.alive && rel(k) === 'conjuge' && k.G.year - (k.r.deathYear || k.G.year) >= 1, t: 'Arrumando as gavetas de %R, você achou o placar de vocês, atualizado até a última semana, com a letra {dele|dela}. {Ele|Ela} estava roubando. A seu favor.' }
];

// velório sem popup (a última cena foi há pouco tempo, você estava longe ou na prisão)
const linhaVelorio = k => {
  const { s, G } = k; if (s.vel) return null;
  s.vel = 1; const sem = !s.vt; s.vt = s.vt || G.year; B.stat('hap', -6);
  B.memory(T(`Perdeu %R, {o rival|a rival} de ${B.anos(Math.max(1, k.n))}`, k), '🕯️', k.r.id);
  const p = parente(k), fim = sem ? ` Quem te contou o resto foi ${p.t.replace(/,$/, '')}: ${T(k.o.vt(k), k)}` : '';
  if (G.prison) return `A notícia da morte de %R chegou na cela dentro de um envelope com o seu apelido. Junto, ${base(k).obj}.${fim}`;
  if (B.away()) return `A notícia da morte de %R chegou com vinte minutos de atraso, como tudo aí em cima. Você respondeu assim mesmo: "Volta aqui, que eu não terminei."${fim}`;
  if (!junto(G, s)) return `Você soube da morte de %R por uma mensagem, em outro país, com o fuso trocado. Escreveu uma provocação de volta, por hábito, e só percebeu depois de enviar.${fim}`;
  if (G.me.age < 18) return `Você foi ao velório de %R com a escola. Ficou perto da porta, sem saber se podia ficar triste.${fim}`;
  return `No velório de %R, você ficou até apagarem a luz. Na lista de presença, no lugar do nome, escreveu "%N".${fim}`;
};

B.on('afterYear', G => {
  if (!G || !G.me || G.dead) return;
  const s = S(G), r = riv(G); if (!s || !r || !s.ok) return;
  let k = K(G);
  const amor = [...LOVE, 'ex', 'excon'].includes(r.rel);
  // a morte dela tem prioridade sobre qualquer intervalo
  if (!r.alive && !amor && !s.vel) {
    if (G._queue.some(q => q && q.ev === 'rv_velorio')) return;
    if (s.lp === G.year && G.evDone.rv_velorio != null) return;
    const t = linhaVelorio(k); if (t) { B.log(T(t, k), 'bad'); s.ll = G.year; }
    return;
  }
  if (s.u.rpais && r.alive && !junto(G, s) && G.year - s.u.rpais >= 3 && B.sys.travel && B.sys.travel.born && B.sys.travel.born(G) === G.country) { // foi atrás de você para fora e ficava lá, mudo, depois da sua volta
    s.ct = G.country; s.viz = null;
    if (!amor && !G.prison) B.log(T(`%R também voltou. “Dois anos”, {ele|ela} tinha dito, e foram ${G.year - s.u.rpais}. Trouxe a panela.`, k), '', { e: 2 });
  }
  aposta(k);
  const ult = Math.max(s.ll || 0, s.lp || 0);
  if (G.year - ult < LGAP || (s.nl || 0) >= MAXL) return;
  for (const l of LIN) {
    if (s.u[l.id] || s.fim === 'esquec') continue; // quem se esqueceu não manda recado
    if (!r.alive && !l.m) continue;
    if (amor !== !!l.amor) continue;
    if (G.prison && !l.pr) continue;
    if (B.away() && !l.sp) continue;
    if (!l.l && !junto(G, s)) continue;
    let ok = false; try { ok = !!l.c(k); } catch (e) { ok = false; }
    if (!ok || !B.chance(l.p)) continue;
    let t = null; try { t = T(val(l.t, k), k); } catch (e) { console.error('rv linha', l.id, e); }
    if (!t) continue;
    s.u[l.id] = G.year; s.ll = G.year; s.nl = (s.nl || 0) + 1;
    B.log(t, l.cl || '', !l.hap && !l.fx && { e: 2 }); if (l.hap) B.stat('hap', l.hap);
    if (l.fx) l.fx(k);
    break;
  }
}, 60);

// ======================================================================
// APOSTAS: a disputa é com a vida real dos dois
// ======================================================================
const AP = {
  formar: { t: 'quem se forma primeiro', lim: 9 },
  promo: { t: 'quem é promovido primeiro', lim: 6, ok: k => { const d = k.G.job && B.jobDef(k.G.job.id); return !!d && !d.pt && k.G.job.lvl < d.ladder.length - 1 && k.v.lvl >= 1 && k.v.lvl < 3 && !k.v.q && k.r.age < 58; }, ini: k => ({ j: k.G.job.id, l: k.G.job.lvl, r: k.v.lvl }) },
  casa: { t: 'quem compra a casa própria primeiro', lim: 9, ok: k => k.G.me.age >= 20 && !k.G.assets.some(a => a.kind === 'casa' && a.cat !== 'sitio') && !k.v.cas && k.r.age >= 20 },
  pat: { t: 'quem junta mais dinheiro em cinco anos', lim: 9, ok: k => k.G.me.age >= 22 && k.r.age >= 22 && k.G.me.age <= 72 && (k.s.apN || 0) < 2, ini: k => ({ a: meuPat(k.G), b: k.v.pat || 0 }) }
};
const paga = () => { const v = P$(350); if (B.cash() >= v) B.pay(v); };
const aposta = k => {
  const { s, G, v } = k, a = s.ap2; if (!a || !AP[a.k]) return;
  if (!k.r.alive) { s.ap2 = null; return; }
  if (s.lp === G.year) return; // cena no ano: o resultado espera
  const n = G.year - a.y; let w = null, t = null;
  if (a.k === 'formar') {
    const eu = (G.edu.majors || []).includes(a.m), ela = G.year >= (v.facY || a.y + 5), largou = !eu && G.edu.stage !== 'facul';
    if (largou) { w = 'r'; t = 'Você largou a faculdade, e %R ganhou a aposta por desistência. No jantar, {ele|ela} não fez nenhuma piada. Pagou a parte {dele|dela} e a sua.'; }
    else if (eu && !ela) { w = 'm'; t = 'Você se formou antes de %R e ganhou a aposta. {Ele|Ela} pagou o jantar, pediu a nota fiscal e deixou a nota em cima do seu prato.'; }
    else if (ela && !eu) { w = 'r'; t = '%R se formou primeiro e ganhou a aposta. Pediu camarão. Pediu também para embrulhar o que sobrou do seu.'; paga(); }
    else if (eu && ela) { w = 'x'; t = 'Você e %R se formaram no mesmo ano, e a aposta deu empate. Cada [um|uma] pagou o jantar [do outro|da outra], com o mesmo valor, até os centavos.'; }
  } else if (a.k === 'promo') {
    const eu = G.job && G.job.id === a.j && G.job.lvl > a.l, ela = v.lvl > a.r;
    if (eu && ela) { w = 'x'; t = 'Você e %R foram [promovidos|promovidas] no mesmo ano. A aposta deu empate, e o jantar foi num quilo, cada [um|uma] com o seu prato.'; }
    else if (eu) { w = 'm'; t = `Saiu a sua promoção a ${B.jobTitle()} antes da de %R: aposta ganha. {Ele|Ela} pagou o jantar e passou a noite explicando que "cargo não é tudo".`; }
    else if (ela) { w = 'r'; t = `%R foi {promovido|promovida} primeiro e ganhou a aposta. Você pagou o jantar. {Ele|Ela} pediu sobremesa "para comemorar com calma".`; paga(); }
  } else if (a.k === 'casa') {
    const eu = G.assets.some(z => z.kind === 'casa' && z.cat !== 'sitio'), ela = !!v.cas;
    if (eu && ela) { w = 'x'; t = 'Você e %R compraram casa no mesmo ano. A aposta deu empate, e [os dois|as duas] juram que assinaram de manhã.'; }
    else if (eu) { w = 'm'; t = 'Você comprou a casa própria antes de %R e ganhou a aposta. {Ele|Ela} pagou com um capacho. Está escrito: "Provisório".'; }
    else if (ela) { w = 'r'; t = '%R comprou a casa própria primeiro e ganhou a aposta. O prêmio era você lavar a calçada {dele|dela}. Você lavou. Com capricho, por orgulho.'; }
  } else if (a.k === 'pat' && n >= 5) {
    const da = meuPat(G) - a.a, db = (v.pat || 0) - a.b;
    const seg = (s.apN || 0) >= 2, A = B.fmt(P$(Math.max(0, da))), D = B.fmt(P$(Math.max(0, db)));
    if (da > db) { w = 'm'; t = seg ? `Segunda aposta de poupança: você, ${A}; %R, ${D}. {Ele|Ela} pagou o jantar e pediu o telefone do seu gerente.` : `Fim da aposta: você juntou ${A} e %R, ${D}. {Ele|Ela} pagou o jantar com cupom de desconto e explicou que é assim que se junta dinheiro.`; }
    else { w = 'r'; t = seg ? `Segunda aposta de poupança: %R, ${D}; você, ${da > 0 ? A : 'uma coleção de recibos'}. {Ele|Ela} escolheu o restaurante. Não tinha preço no cardápio.` : `Fim da aposta: %R juntou ${D} e você, ${da > 0 ? A : 'só experiência'}. {Ele|Ela} deixou você pagar o jantar em duas vezes.`; paga(); }
  }
  if (!w && n >= AP[a.k].lim) { w = 'x'; t = `A aposta com %R sobre ${AP[a.k].t} prescreveu. Ninguém ganhou, e [os dois|as duas] se declararam [vencedores|vencedoras].`; }
  if (!w) return;
  if (a.k === 'casa') s.u.tcasa = s.u.rcasa = G.year; // já foi contado aqui
  s.ap2 = null; s.du = s.du || { m: 0, r: 0 }; if (w !== 'x') s.du[w]++;
  B.log(T(t, k), w === 'm' ? 'good' : ''); s.ll = G.year;
};

// ======================================================================
// O PLACAR DA VIDA
// ======================================================================
const ORD = ['primeiro', 'segundo', 'terceiro', 'quarto', 'quinto', 'sexto', 'sétimo', 'oitavo', 'nono', 'décimo'];
const casado = G => { const sp = G.npcs.find(p => p.rel === 'conjuge' && (p.alive || G.dead)); return sp || null; };
const cedo = r => !r.alive && r.age < 30;
const placar = (G = B.G) => {
  const k = K(G); if (!k) return { L: [], a: 0, b: 0, frase: '' };
  const { s, r, v } = k, L = [], me = G.me;
  const add = (ic, t, w, x, pol) => L.push({ ic, t, w, x: T(x, k), pol });
  if (cedo(r)) { /* quem morreu jovem não teve tempo de disputar nada */ }
  else if (me.age >= 18 && r.age >= 18) {
    const mp = meuPat(G), rp = v.pat || 0;
    add('💰', 'Bolso', Math.abs(mp - rp) < 5000 ? 'x' : mp > rp ? 'm' : 'r', `Você guardou ${B.fmt(P$(mp))}; {ele|ela} ${r.alive ? 'guardou' : 'deixou'} ${B.fmt(P$(rp))}${r.alive ? '' : ', em dinheiro de hoje'}`);
    const a = minhaRenda(G), b = renda(k);
    if (!r.alive) { /* quem se foi não disputa salário */ }
    else if (B.astro(G)) add('💼', 'Carreira', 'm', 'Você saiu da escala, e {ele|ela} diz que não acompanha televisão');
    else if (a || b) add('💼', 'Carreira', !a && r.age < 66 ? 'r' : Math.abs(a - b) < 3000 ? 'x' : a > b ? 'm' : 'r', `${a ? `Você tira ${B.fmt(P$(a))} por ano` : 'Você está sem renda fixa'}; {ele|ela}, ${B.fmt(P$(b))}`);
    const mc = G.assets.some(z => z.kind === 'casa' && z.cat !== 'sitio');
    add('🏠', 'Teto', mc && v.cas ? 'x' : mc ? 'm' : v.cas ? 'r' : 'x', mc && v.cas ? (vizinho(k) ? 'Uma de frente para a outra' : 'Casa própria dos dois lados') : mc ? 'Casa própria, e a {dele|dela} é alugada' : v.cas ? `{Ele|Ela} tem casa própria desde ${v.cas}` : 'Ninguém tem casa própria. Os dois lados culpam os juros');
    if (![...LOVE, 'ex', 'excon'].includes(r.rel)) {
      const sp = casado(G), nm = sp ? null : B.npcs(['noivo', 'namorado'])[0];
      if (nm) add('💍', 'Amor', v.cj ? 'x' : 'm', v.cj ? `{Ele|Ela} ${r.alive ? 'tem' : 'tinha'} ${v.cj.n}. Você tem ${nm.first}, sem papel passado. Empate com ressalva` : `Você tem ${nm.first}. {Ele|Ela} ${r.alive ? 'diz que está' : 'dizia que estava'} muito bem assim`);
      else add('💍', 'Amor', sp && v.cj ? 'x' : sp ? 'm' : v.cj ? 'r' : 'x', sp && v.cj ? `Você com ${sp.first}, {ele|ela} com ${v.cj.n}. Empate até alguém reclamar` : sp ? `Você tem ${sp.first}. {Ele|Ela} ${r.alive ? 'tem' : 'tinha'} opinião` : v.cj ? `{Ele|Ela} ${r.alive ? 'tem' : 'tinha'} ${v.cj.n}. Você tem a chave de casa só para você` : 'Zero a zero, com muita posse de bola');
    } else add('💍', 'Amor', 'x', LOVE.includes(r.rel) ? 'Suspenso: conflito de interesse' : 'Anulado pelas duas partes');
    const kn = G.npcs.filter(p => p.rel === 'filho').length, fn = (v.fi || []).length;
    if (kn || fn) add('👶', 'Herdeiros', kn === fn ? 'x' : kn > fn ? 'm' : 'r', kn === fn ? `${kn} a ${fn}. Ninguém dorme em nenhuma das casas` : `${kn} a ${fn}${kn > fn ? ' para você' : ' para {ele|ela}'}. Quantidade não é juízo`);
    if ((G.fame || 0) >= 20) add('🌟', 'Fama', 'm', 'Você é <reconhecido|reconhecida> na rua. {Ele|Ela} também, como "aquela pessoa que falou de você na TV"');
    if ((G.record || []).length) add('🚓', 'Ficha limpa', 'r', 'A {dele|dela} está em branco. A sua tem anexo');
  } else if (me.age < 18 && r.alive) {
    const g = Math.round(G.edu.grade || 50), h = B.clamp(Math.round((r.int || 50) * 0.8 + 14));
    add('📚', 'Boletim', Math.abs(g - h) < 5 ? 'x' : g > h ? 'm' : 'r', Math.abs(g - h) < 5 ? 'Empate técnico. A diferença é a letra' : g > h ? 'A sua média está maior. {Ele|Ela} culpa a professora' : 'A média {dele|dela} está maior. Você culpa a professora');
  }
  // o motivo: sempre o ponto polêmico, até a verdade aparecer
  const o0 = k.o, w = s.w || 'x', tx = o0.pt0 ? o0.pt0(k) : (o0.ch[k.c] || o0.ch[0]).pt;
  add(o0.ic, cap(base(k).nm.replace(/^(o|a) /, '')), s.vt && s.o !== 'heranca' ? 'x' : w, s.vt && s.o !== 'heranca' ? 'Anulado: não era disputa' : tx, !(s.vt && s.o !== 'heranca'));
  if (s.du && (s.du.m || s.du.r)) add('🎲', 'Apostas', s.du.m === s.du.r ? 'x' : s.du.m > s.du.r ? 'm' : 'r', `${s.du.m} a ${s.du.r}${s.du.m > s.du.r ? ' para você' : s.du.r > s.du.m ? ' para {ele|ela}' : ''}, com jantar pago`);
  if (s.dom) add('🪑', 'Dominó', s.dom, s.dom === 'm' ? 'Duplo seis na mesa da praça' : 'Contado três vezes, em voz alta');
  if (!r.alive) { if (r.age >= 40) add('🕯️', 'Resistência', 'm', 'Ganho por W.O.'); } // com gente jovem não se faz placar disso
  else if (G.dead && me.age >= 40) add('🕯️', 'Resistência', 'r', '{Ele|Ela} ficou por aqui, sem ter para quem contar');
  const a = L.filter(z => z.w === 'm').length, b = L.filter(z => z.w === 'r').length, ip = L.findIndex(z => z.pol);
  return { L, a, b, frase: T(`%R: ${b} × Você: ${a}`, k), pol: ip >= 0 ? `com polêmica no ${ORD[Math.min(9, ip)]} ponto` : '' };
};
RV.placar = placar;

const LEMA = k => {
  const { s, r } = k;
  if (LOVE.includes(r.rel)) return 'O placar está suspenso por motivo de amor.';
  return { paz: 'Tratado de paz assinado em guardanapo.', clausula: 'Em paz, com cláusula: o placar continua.', socio: `Sócios na ${s.firma || 'mesma empresa'}, rivais no resto.`, sogros: 'A mesma família, em lados opostos da mesa.', emprega: 'Trabalha para você. Discorda de você.', eterna: 'Sem acordo à vista.', esquec: 'Vocês quase esqueceram.', chefia: 'Trégua em horário comercial.', ex: 'Já foi amor. Voltou a ser disputa.' }[s.fim] || (s.vt ? 'Agora você sabe o lado {dele|dela}.' : `Tudo começou com ${base(k).item || base(k).nm}.`);
};
const viewPlacar = () => {
  const k = K(); if (!k) return null;
  const { G, s, r } = k, x = placar(G), jov = cedo(r), E = B.esc, av = p => { try { return B.avatar(p) || ''; } catch (e) { return ''; } };
  const top = `<div class="rv-top"><div class="rv-l"><span class="rv-av">${av(r)}</span><b>${E(r.first)}</b></div><div class="rv-n">${jov ? '<i>×</i>' : `<strong>${x.b}</strong><i>×</i><strong>${x.a}</strong>`}</div><div class="rv-l"><span class="rv-av">${av(G.me)}</span><b>Você</b></div></div><p class="rv-lema">${E(jov ? 'Ficou no começo.' : T(LEMA(k), k))}${x.pol && !jov ? ` <span>${E(cap(x.pol))}.</span>` : ''}</p>`;
  const items = jov ? [] : [{ h: 'Ponto a ponto' }, ...x.L.map(l => ({ icon: l.ic, t: l.t, s: l.x, r: l.w === 'm' ? 'Você' : l.w === 'r' ? r.first : 'Empate' }))];
  if (r.alive && !G.dead) items.push(...acoes(k));
  if (s.vt) items.push({ h: `O lado ${T('{dele|dela}', k)}` }, { note: E(T(k.o.vt(k), k)) });
  const hist = s.h.map(h => [h, ecoDe(k, h)]).filter(z => z[1]);
  if (hist.length) items.push({ h: 'A história até aqui', r: s.ap ? `"${s.ap}"` : '' }, ...hist.map(([h, t]) => ({ icon: ({ origem: k.o.ic, queda: '📉', virada: '🔦', facul: '🎓', carro: '🚗', casa: '🏡', casamento: '💒', filho: '🍼', promo: '📈', mao: '🧀', visita: '⛓️' })[h[2]] || (DESF[h[2]] && DESF[h[2]].ic) || '•', t: `Aos ${h[1]}`, s: cap(t) + '.' })));
  return { title: 'Placar da vida', top, items };
};
RV.view = viewPlacar;

// ---------- o que você pode fazer: uma coisa por ano ----------
const JA = 'Uma por ano: rivalidade também cansa.';
const age1 = (k, fn) => () => UI().act(() => { if (!B.limit('rv_acao', 1)) return { t: T('Você já mexeu com %R este ano. Deixa {ele|ela} pensar que ganhou.'), icon: '⏳' }; const kk = K(); if (!kk || !kk.r.alive) return null; const r = fn(kk); if (!r) return null; r.t = T(r.t, K()); r.keep = true; return r; });
const provoca = k => {
  const { G, v, s } = k, d = DIN(k), mc = G.assets.some(z => z.kind === 'casa' && z.cat !== 'sitio'), L = [];
  if (!s.u.pv) { s.u.pv = G.year; L.push(val(k.o.prov, k)); }
  else {
    if (mc && !v.cas && k.r.age >= 22) L.push('Você mandou para %R uma foto da sua sala, com a legenda "espaçosa". {Ele|Ela} respondeu com uma foto da pia cheia: "Vem lavar, então, %N."');
    if (!mc && v.cas) L.push('Você provocou %R, e {ele|ela} respondeu com uma foto da escritura da casa. Golpe baixo. E financiado em trinta anos.');
    if (d.eu && G.me.age >= 22) L.push('Você perguntou a %R se {ele|ela} queria dinheiro emprestado. "Quero", respondeu. Você não estava preparad<o|a> para essa resposta.');
    if (d.ela && G.me.age >= 22) L.push('Você disse a %R que dinheiro não traz felicidade. {Ele|Ela} concordou, de óculos escuros, na beira de uma piscina.');
    L.push('Você mandou parabéns para %R num dia qualquer. {Ele|Ela} passou a semana perguntando para todo mundo o que tinha feito.', 'Você contou a história %D numa festa, na sua versão. %R estava atrás de você. "Continua", disse {ele|ela}. "Quero ver como acaba."', 'Você deu uma estrela para um lugar que %R recomendou com cinco. {Ele|Ela} respondeu a sua avaliação com um texto de quatro parágrafos e rodapé.');
  }
  B.bond(k.r, -3); fogo(s, 8); B.stat('hap', 3);
  // provocação não se repete: cada uma vale uma vez por rodada
  let t = L[0];
  if (s.u.pv !== G.year) {
    const us = Array.isArray(s.u.pvl) ? s.u.pvl : (s.u.pvl = []), nv = L.filter(z => !us.includes(z.slice(0, 26)));
    if (nv.length) { t = B.pick(nv); us.push(t.slice(0, 26)); }
    else { us.length = 0; t = `Você foi provocar %R e percebeu, no meio da frase, que já tinha usado aquela. "Essa é repetida", avisou {ele|ela}. "Eu anoto."`; }
  }
  return { t, icon: '😏' };
};
const segredoDe = k => {
  const G = k.G, sp = B.spouse();
  if (G.money < 0) return 'que a sua conta está no vermelho e você abre o aplicativo do banco com um olho fechado';
  if ((G.record || []).length) return 'o que aconteceu de verdade naquela história da polícia';
  if (sp && sp.bond < 40) return `que o casamento com ${sp.first} anda por um fio`;
  if (G.job && G.job.perf < 35) return 'que você acha que vai ser mandad<o|a> embora e já escolheu qual planta levar';
  if (G.me.hap < 35) return 'que faz tempo que você não anda bem, e que não tinha contado para ninguém';
  return 'que foi você quem derrubou o bolo no casamento de uma prima e deixou a culpa no cachorro';
};
const AC = {
  prov: { ic: '😏', t: 'Provocar', s: 'Esquenta a disputa', fn: provoca },
  aposta: { ic: '🎲', t: 'Apostar', cond: k => !k.s.ap2 && !!qualAposta(k), s: k => cap(AP[qualAposta(k)].t), fn: k => { const q = qualAposta(k); if (!q) return null; k.s.ap2 = Object.assign({ k: q, y: k.G.year }, AP[q].ini ? AP[q].ini(k) : {}); fogo(k.s, 6); B.bond(k.r, 2); if (q === 'pat') k.s.apN = (k.s.apN || 0) + 1; return { t: k.s.du ? `Nova aposta com %R: ${AP[q].t}. "Dessa vez sem choro", avisou {ele|ela}. Você pediu para registrar isso também.` : `Aposta feita com %R: ${AP[q].t}. Quem perder paga o jantar. {Ele|Ela} pediu para registrar em áudio, "porque eu te conheço, %N".`, icon: '🎲' }; } },
  ajuda: { ic: '🛍️', t: 'Aparecer com ajuda', cond: k => caiu(k), s: () => `Três sacolas de mercado · ${B.fmt(P$(800))}`, fn: k => { if (!B.pay(P$(800))) return { t: 'O dinheiro não deu nem para a primeira sacola.', icon: '💸' }; k.v.qf = k.G.year; k.v.qh = 'aj'; if (k.v.lvl < 2) k.v.lvl = 2; B.bond(k.r, 16); fogo(k.s, -8); B.stat('karma', 3); return { t: `Você apareceu na casa de %R com três sacolas de mercado e a cara fechada, para não parecer carinho. {Ele|Ela} guardou tudo sem agradecer e, na saída, te devolveu um pote que era seu desde ${Math.max(k.s.y0, k.G.year - 9)}.`, icon: '🛍️', c: 'good' }; } },
  tregua: { ic: '🕊️', t: 'Propor uma trégua', cond: k => !k.s.fim && k.G.me.age >= 14, s: 'Pode dar certo ou virar piada', fn: k => { if (B.chance(0.25 + k.b / 120)) { B.bond(k.r, 9); fogo(k.s, -14); return { t: B.freshPick('rv_tr', ['%R topou uma trégua de um ano, com data de validade. Vocês cumpriram até as 23h58 do último dia.', '"Trégua", disse %R, e estendeu a mão. Ninguém soltou primeiro. Ficaram assim quase um minuto.', '%R aceitou a trégua com uma condição: que a ideia tivesse sido {dele|dela}. Você assinou embaixo.']), icon: '🕊️', c: 'good' }; } fogo(k.s, 4); return { t: B.freshPick('rv_trn', ['Você propôs uma trégua. %R perguntou o que você estava tramando. Agora você também quer saber.', '%R pediu a proposta por escrito, em três vias. Você mandou. {Ele|Ela} corrigiu a vírgula e devolveu.']), icon: '🕊️' }; } },
  segredo: { ic: '🤫', t: 'Contar um segredo', cond: k => k.G.me.age >= 16 && k.b >= 45 && !k.s.sgY, s: 'Arriscado. Ou não', fn: k => { k.s.sgY = k.G.year; B.bond(k.r, 11); B.stat('hap', 4); return { t: `Você contou para %R ${segredoDe(k)}. {Ele|Ela} ouviu até o fim, sem piada, e contou um {dele|dela}, do mesmo tamanho. Agora cada [um|uma] tem como acabar com [o outro|a outra]. Dizem que isso se chama confiança.`, icon: '🤫', c: 'good' }; } },
  silencio: { ic: '🔕', t: k => (k.G.me.age < 14 ? 'Ficar de mal por um ano' : 'Silenciar por um ano'), s: 'Esfria a disputa', cond: k => !k.s.fim, fn: k => { fogo(k.s, -18); B.bond(k.r, -4); if (k.G.me.age < 14) return { t: 'Você ficou de mal de %R o ano inteiro. Teve que avisar {ele|ela}, porque {ele|ela} não tinha reparado.', icon: '🔕' }; const n = k.s.u.siln = (k.s.u.siln || 0) + 1, L = ['Você silenciou %R por um ano. Soube da vida {dele|dela} do mesmo jeito: três pessoas diferentes fizeram questão de contar.', 'Você silenciou %R. Em outubro, abriu o perfil "só para conferir se continuava silenciad{o|a}". Continuava.', 'Um ano sem %R. Sobrou tempo para cuidar da própria vida, que era exatamente o que você estava evitando.']; return { t: L[n - 1] || (n === 4 ? 'Quarta vez que você silencia %R. O aplicativo já criou um atalho na tela inicial só para isso.' : `${n}ª vez que você silencia %R. {Ele|Ela} descobriu e mandou um cartão: "Volto em um ano. Não mexa nas minhas coisas."`), icon: '🔕' }; } }
};
const qualAposta = k => ['promo', 'casa', 'pat'].find(q => { try { return AP[q].ok(k); } catch (e) { return false; } }) || null;
const acoes = k => {
  const G = k.G; if (G.me.age < 8 || G.prison || B.away() || LOVE.includes(k.r.rel)) return [];
  const out = [{ h: 'Este ano' }];
  if (k.s.ap2 && AP[k.s.ap2.k]) out.push({ icon: '🎲', t: 'Aposta valendo', s: cap(AP[k.s.ap2.k].t) + `, desde ${k.s.ap2.y}` });
  if (B.used('rv_acao')) { out.push({ note: JA }); return out; }
  for (const id of ['ajuda', 'prov', 'aposta', 'segredo', 'tregua', 'silencio']) { const a = AC[id]; if (a.cond && !a.cond(k)) continue; if (id === 'aposta' && G.me.age < 18) continue; out.push({ icon: a.ic, t: val(a.t, k), s: val(a.s, k), fn: age1(k, a.fn) }); }
  return out.slice(0, 7);
};

// ---------- menus ----------
B.addMenu('people', { id: 'rv', order: 14, min: 7, space: true, cond: G => { const s = S(G), r = riv(G); return !!(s && s.ok && r && ['rival', 'chefe', 'ex', 'excon'].concat(LOVE).includes(r.rel) && (r.rel === 'rival' || !r.alive)); },
  item: G => { const k = K(G), x = placar(G), r = k.r; return [{ h: T('{Seu rival|Sua rival}', k) }, { av: r, t: B.name(r), s: `${B.relName(r)} · ${r.alive ? B.anos(r.age) : '✝ ' + B.anos(r.deathAge ?? r.age)}${r.alive && r.job ? ' · ' + r.job : ''}${cedo(r) ? '' : ` · ${x.b}\u00a0×\u00a0${x.a}`}`, meter: r.alive ? { v: r.bond } : null, go: true, fn: () => (r.alive && B.sys.people && B.sys.people.viewPerson ? UI().push(() => B.sys.people.viewPerson(r.id)) : UI().push(viewPlacar)) }]; }
});
B.addMenu('person', { id: 'rv_placar', order: 4, min: 7, top: true, prison: true, space: true, cond: (G, p) => { const s = S(G); return !!(p && s && s.ok && s.id === p.id); },
  item: G => { const k = K(G), x = placar(G); return [{ h: 'Rivalidade' }, { icon: '🥊', t: 'Placar da vida', s: cedo(k.r) ? 'Ficou no começo' : x.frase + (x.pol ? ', ' + x.pol : ''), go: true, hot: true, fn: () => UI().push(viewPlacar) }]; }
});

// ======================================================================
// QUEM MORRE PRIMEIRO: você (velório, obituário e tela de morte)
// ======================================================================
const coroa = k => {
  const o = k.o, novo = k.G.me.age < 18 || (k.s.np || 0) <= 1;
  const x = novo ? o.coroa.j : (amigavel(k) || quente(k)) ? o.coroa.q : o.coroa.f;
  if (k.G.prison) return T('Não deixaram entrar. Ficou do lado de fora do muro até apagarem as luzes.', k);
  if (!junto(k.G, k.s)) return T('Mandou uma mensagem de longe, com o fuso errado: "%N, não terminei de falar."', k);
  return T(x, k);
};
const valeMorte = G => { const s = S(G), r = riv(G); return s && s.ok && r ? K(G) : null; };
const embrulhaVelorio = () => {
  const FN = B.sys.funeral;
  if (!FN || typeof FN.build !== 'function' || FN.build._rv) return;
  const b0 = FN.build;
  FN.build = (G = B.G) => {
    const d = b0(G);
    try {
      const k = valeMorte(G);
      if (k && k.r.alive && !LOVE.includes(k.r.rel) && d && Array.isArray(d.people)) {
        const at = d.people.findIndex(z => z.p && z.p.id === k.r.id); if (at >= 0) d.people.splice(at, 1);
        d.people.splice(Math.min(3, d.people.length), 0, { p: k.r, label: B.relName(k.r), line: coroa(k) });
        if (d.lonely) { d.lonely = false; d.moreTxt = d.people.length === 1 ? T('Não foi mais ninguém. {Ele|Ela} ficou até o fim.', k) : d.moreTxt.replace(/dessas duas pessoas|dessa pessoa/, 'dessa gente'); }
      }
    } catch (e) { console.error('rv velorio', e); }
    return d;
  };
  FN.build._rv = true;
};
const embrulhaObito = () => {
  const P = B.sys.press;
  if (!P || typeof P.obit !== 'function' || P.obit._rv) return;
  const o0 = P.obit;
  P.obit = (G = B.G) => {
    const ob = o0(G);
    try {
      const k = valeMorte(G);
      if (k && ob && Array.isArray(ob.paras) && k.n >= 1) {
        const F = G.me.first, N = k.s.ap, r = k.r, tempo = B.anos(k.n);
        let t;
        if (LOVE.includes(r.rel)) t = `${F} e ${r.first} foram rivais antes de serem um casal. Tudo começou por causa ${base(k).d}, assunto que ainda divide a família.`;
        else if (!r.alive) t = `Foi rival de ${r.first} por ${B.anos(Math.max(1, (r.deathYear || G.year) - k.s.y0))}, por causa ${base(k).d}. Quem conhecia [os dois|as duas] aposta que a discussão já recomeçou.`;
        else t = `Procurad{o|a} pela reportagem, ${r.first}, rival de ${F} há ${tempo}, declarou: "${T(k.o.decl, k)}" ${amigavel(k) || quente(k) || G.me.age < 18 ? 'Depois pediu para não publicar que chorou.' : `Perguntou, em seguida, a que horas era o velório de "${N}".`}`;
        ob.paras.splice(Math.max(1, ob.paras.length - 1), 0, T(t, k));
      }
    } catch (e) { console.error('rv obito', e); }
    return ob;
  };
  P.obit._rv = true;
};
(B.tarde || (f => f()))(() => { embrulhaVelorio(); embrulhaObito(); }); // funeral.js e press.js podem chegar depois (as ondas do index.html)
B.on('newLife', () => { embrulhaVelorio(); embrulhaObito(); }, 5);

const fecho = k => {
  const { s, r, G } = k;
  if (LOVE.includes(r.rel)) return r.alive ? 'O placar fica com %R, na porta da geladeira. {Ele|Ela} prometeu não mexer.' : 'Vocês devem estar discutindo %M neste exato momento.'.replace('%M', base(k).nm);
  if (!r.alive) return `%R chegou antes e guardou lugar. Com ${base(k).item || base(k).nm}.`;
  if (G.me.age < 18) return `%R nunca mais ${{ pastel: 'comprou o último pastel', vulcao: 'montou um vulcão', penalti: 'foi para o gol' }[s.o] || 'usou aquele apelido'}.`;
  const f = (k.v.fi || [])[0];
  if (s.fim === 'sogros') return 'No próximo Natal, alguém vai ter que defender o seu lado da mesa.';
  if (amigavel(k) || quente(k)) return '%R passou a semana escrevendo provocações e apagando antes de enviar.';
  return f ? `%R contou a história para ${f.n}, na versão {dele|dela}. Sem você para corrigir, ela vai ficando.` : '%R ganhou por W.O. e, pela primeira vez, não comemorou.';
};
RV.bloco = (G = B.G) => {
  const k = valeMorte(G); if (!k) return null;
  const x = placar(G);
  return { nome: k.r.first, ap: k.s.ap, tempo: k.r.alive ? k.n : Math.max(0, (k.r.deathYear || G.year) - k.s.y0), a: x.a, b: x.b, pol: x.pol, origem: ecoDe(k, k.s.h[0]), nunca: k.s.vt ? null : T(k.o.vt(k), k), fecho: T(fecho(k), k), k };
};
B.DEATH.push({ id: 'rival', order: 27, html: G => {
  const d = RV.bloco(G); if (!d) return '';
  const E = B.esc, k = d.k, amor = LOVE.includes(k.r.rel), av = p => { try { return B.avatar(p) || ''; } catch (e) { return ''; } };
  return `<div class="rv-box"><h3>🥊 ${fromG(k.r.g, 'O rival', 'A rival')} ${amor ? 'que virou amor' : 'da sua vida'}</h3>
  <div class="rv-top"><div class="rv-l"><span class="rv-av">${av(k.r)}</span><b>${E(d.nome)}</b></div><div class="rv-n">${G.me.age < 18 || cedo(k.r) ? '<i>×</i>' : `<strong>${d.b}</strong><i>×</i><strong>${d.a}</strong>`}</div><div class="rv-l"><span class="rv-av">${av(G.me)}</span><b>${E(d.ap || G.me.first)}</b></div></div>
  <p class="rv-lema">${E(`${d.tempo > 0 ? B.anos(d.tempo) + ' de disputa. ' : ''}${G.me.age < 18 || cedo(k.r) ? '' : `Placar final${d.pol ? ', ' + d.pol : ''}.`}`)}</p>
  <p>${E(`Começou no dia em que ${d.origem}.`)}</p>
  ${d.nunca ? `<div class="rv-nunca"><b>${E(`O que ${d.nome} nunca te contou`)}</b><span>${E(d.nunca)}</span></div>` : ''}
  <p>${E(d.fecho)}</p></div>`;
} });

// ======================================================================
// LEGADO: a rivalidade passa (ou não) para os filhos
// ======================================================================
B.on('newLife', (G, legacy, old) => {
  if (!G || !G.me) return;
  if (!legacy) { sorteia(G); return; }
  const s0 = S(old), r0 = s0 && s0.ok && s0.id ? old.npcs.find(p => p.id === s0.id) : null;
  const s = sorteia(G, true); arruma(s); if (G.me.age > 20) s.q = 0;
  if (!r0) return;
  try {
    const pg = old.me.g, pn = old.me.first, seu = pg === 'f' ? 'sua mãe' : 'seu pai', Seu = cap(seu), dseu = pg === 'f' ? 'da sua mãe' : 'do seu pai';
    const o0 = OR[s0.o === 'heranca' && s0.p ? s0.p.o : s0.o] || OR.pastel, n = Math.max(1, old.year - s0.y0), rf = r0.first, g = (m, f) => fromG(r0.g, m, f), par = pg === 'f' && r0.g === 'f' ? 'as duas' : 'os dois';
    // os rivais se casaram: a história é a dos seus pais
    if (LOVE.includes(r0.rel) || (s0.fim === 'amor' && !r0.alive)) {
      const eMeu = G.npcs.find(p => p.id === r0.id && ['mae', 'pai'].includes(p.rel));
      if (eMeu && eMeu.alive) B.log(`No velório, ${g('seu pai', 'sua mãe')} contou de novo como tudo começou: por causa ${o0.d}. "Eu odiava ${pg === 'f' ? 'essa mulher' : 'esse homem'}", disse, e não conseguiu terminar a frase.`);
      s.q = 0; return;
    }
    // os filhos se casaram: a rival é da família
    const kidOld = old.npcs.find(p => p.id === s0.sg), eu = kidOld && kidOld.av === G.me.av && kidOld.first === G.me.first;
    if (s0.fim === 'sogros' && r0.alive) {
      const sp = G.npcs.find(p => p.alive && p.rel === 'conjuge');
      if (eu && sp && !G.npcs.some(p => p.id === r0.id)) { const q = Object.assign({}, r0, { rel: 'sogro', rlInlawOf: sp.id, bond: B.rand(55, 80) }); G.npcs.push(q); }
      B.log(`No almoço depois do velório, ${rf} sentou no lugar ${dseu} por engano, levantou depressa e ficou de pé. "Quem é que vai discordar de mim agora?", perguntou. ${eu ? 'Você puxou a cadeira e disse que não era bem assim.' : 'Alguém disse que não era bem assim. Sentou de novo, aliviad' + g('o', 'a') + '.'}`);
      s.q = 0; return;
    }
    // quem herda a briga do outro lado
    const fi = ((s0.v && s0.v.fi) || []).map(f => ({ f, a: old.year - f.y })).filter(z => z.a >= 6 && Math.abs(z.a - G.me.age) <= 12).sort((a, b) => Math.abs(a.a - G.me.age) - Math.abs(b.a - G.me.age))[0];
    const amig = ['paz', 'clausula', 'socio'].includes(s0.fim);
    if (!fi || G.me.age < 6 || G.me.age > 58 || G.royal || (amig && B.chance(0.35))) {
      if (r0.alive) { B.log(`No velório, ${rf}, que disputou tudo com ${seu} por ${B.anos(n)}, apertou a sua mão e não soube o que fazer com ela depois. "E agora eu ganho de quem?"`); if (!fi) s.q = 0; }
      return;
    }
    const r = B.newNpc({ rel: 'rival', g: fi.f.g, first: fi.f.n, last: r0.last, age: fi.a, bond: amig ? 45 : 30, av: B.mixAv(r0.av, null), int: B.clamp((G.me.int || 50) + B.rand(-10, 12), 25, 98) });
    const ap0 = s0.ap || pn, apJ = /Júnior$/.test(ap0) ? ap0.replace(/ Júnior$/, ' Neto').replace(/Neto$/, G.me.g === 'f' ? 'Neta' : 'Neto') : ap0 + ' Júnior';
    Object.assign(s, { q: 1, id: r.id, o: 'heranca', ok: 1, c: 0, ap: apJ, w: 'x', y0: G.year, a0: G.me.age, ct: G.country, x: {}, fg: 50, np: 0, lp: G.year,
      p: { o: s0.o === 'heranca' && s0.p ? s0.p.o : s0.o, n, pn, pg, rn: rf, rg: r0.g, ap: ap0, vt: s0.vt ? 1 : 0, fim: s0.fim || null } });
    s.v = novaVida(G, r); const v = s.v;
    if (fi.a >= 22) { v.lvl = fi.a >= v.m2 ? 2 : 1; v.pat = Math.max(0, fi.a - 22) * 7000; if (v.lvl === 2) { v.y2 = G.year - 6; s.u.sobe = 1; } if (fi.a >= 30 && B.chance(0.5)) v.cas = G.year - B.rand(1, 4); }
    s.ev = []; marca(G, s, 'origem', 0);
    const k = K(G); if (fi.a >= 18) r.job = titulo(k);
    B.log(T(`No velório ${dseu}, uma pessoa ficou te olhando do outro lado do café. "%R", disse {ele|ela}, estendendo a mão. "{Filho|Filha} de ${rf}. Você deve ser ${apJ}." ${amig ? `"${par === 'as duas' ? 'Elas' : 'Eles'} fizeram as pazes", você lembrou. "${par === 'as duas' ? 'Elas' : 'Eles'} fizeram", disse %R. "A gente não assinou nada."` : `Tem família que deixa terreno. A sua deixou ${o0.nm}.`}`, k));
    B.memory(T(`Herdou {um rival|uma rival}: %R, {filho|filha} de ${rf}`, k), '🧬', r.id); s.ll = G.year;
  } catch (e) { console.error('rv legado', e); }
}, 80);

// ======================================================================
// ESTILO
// ======================================================================
B.css(`
.rv-top{display:flex;align-items:center;justify-content:center;gap:12px;margin:4px 0 6px}
.rv-l{display:flex;flex-direction:column;align-items:center;gap:4px;width:92px;min-width:0}
.rv-l b{font:600 14px/1.15 var(--f-t);max-width:100%;overflow-wrap:anywhere;text-align:center}
.rv-av{display:block;width:62px;height:62px}
.rv-av svg,.rv-av img{width:100%;height:100%;display:block}
.rv-n{display:flex;align-items:center;gap:8px;font-family:var(--f-t)}
.rv-n strong{font-size:44px;line-height:1;font-weight:600}
.rv-n i{font-style:normal;font-size:20px;opacity:.55}
.rv-lema{text-align:center;margin:0 0 8px;font-weight:700;font-size:14px;line-height:1.35}
.rv-lema span{color:var(--tom)}
.dx-rival{width:100%;max-width:420px;margin:4px 0 14px}
.rv-box{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);border-radius:18px;padding:14px;color:#fff;text-align:left}
.rv-box h3{font:600 20px/1.15 var(--f-t);color:var(--sun);margin:0 0 8px;text-align:center}
.rv-box p{font-size:14px;line-height:1.4;margin:0 0 8px}
.rv-box p.rv-lema{opacity:.85}
.rv-nunca{background:rgba(255,200,61,.12);border-radius:12px;padding:10px 12px;margin:0 0 10px;font-size:14px;line-height:1.4}
.rv-nunca b{display:block;color:var(--sun);font:600 15px/1.2 var(--f-t);margin-bottom:3px}
.rv-nunca span{display:block}
`);

RV.S = S; RV.rival = riv; RV.K = K; RV.T = T; RV.OR = OR; RV.CENAS = CENAS; RV.DESF = DESF; RV.LIN = LIN; RV.eco = eco;
})();
