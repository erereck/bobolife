/* BoboLife — O velório: quem foi, o discurso, a briga pela herança e o epitáfio escolhido em vida */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
const FN = B.sys.funeral = {};
const esc = s => B.esc(s);

// ---------- utilidades ----------
const hash = s => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const joinE = a => a.length <= 1 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1];
// minúscula só em palavra comum ("BoboTuber" e "Bola de Ouro" ficam como estão)
const lcw = s => { s = String(s || ''); const w = s.split(' ')[0]; return /^[A-ZÀ-Ý][a-zà-ÿ]/.test(s) && !/[A-ZÀ-Ý]/.test(w.slice(1)) ? s[0].toLowerCase() + s.slice(1) : s; };
const ga = (G, s) => { s = String(s ?? ''); return G.me.g === 'f' ? s.replace(/o\(a\)/g, 'a').replace(/\(a\)/g, 'a') : s.replace(/\(a\)/g, ''); };
const pg = (p, m, f) => p && p.g === 'f' ? f : m;
const relTxt = p => `${pg(p, 'o', 'a')} ${B.relName(p).toLowerCase()} ${p.first}`; // "a filha Bia"
const safeTitles = G => { try { const t = B.sys.ach && B.sys.ach.titles ? B.sys.ach.titles(G) : []; return t && t.length ? t : [{ icon: '🌱', n: 'Vida simples' }]; } catch (e) { return [{ icon: '🌱', n: 'Vida simples' }]; } };
// "Foi aposentada por muitos anos" não dá: aposentado vira o último emprego; "Ex-jogador" vira "jogador"
const profOf = G => {
  const fix = p => { p = String(p || '').replace(/^Ex-/, '').replace(/ aposentad[oa]$/, ''); return p && p !== '—' && !/^Aposentad/.test(p) ? p : null; };
  try { if (B.screens && B.screens.lastProfession) { const p = fix(B.screens.lastProfession(G)); if (p) return p; } } catch (e) { }
  if (G.job) { const t = fix(B.jobTitle()); if (t) return t; }
  const last = (G.jobsHad || []).slice(-1)[0], d = last && B.jobDef(last);
  return d ? B.jt(d.name) : null;
};

// ======================================================================
// quem vai ao velório
// ======================================================================
const PRIO = { conjuge: 100, mae: 96, pai: 94, filho: 90, noivo: 88, namorado: 86, avo: 84, melhoramigo: 82, irmao: 78, pet: 74, neto: 70, enteado: 62, padrasto: 55, amigo: 52, ex: 40, excon: 40, sogro: 34, tio: 34, primo: 32, sobrinho: 30, amante: 30, cunhado: 26, inimigo: 22, chefe: 14, colega: 14, conhecido: 4 };
const ALWAYS = new Set(['conjuge', 'mae', 'pai', 'filho', 'ex', 'excon', 'inimigo', 'amante', 'primo', 'tio']);
// quantos de cada tipo aparecem na lista (o resto entra no "e mais X pessoas")
const CAP = { filho: 4, neto: 2, irmao: 3, amigo: 2, pet: 2, avo: 2 };
const LINES = {
  conjuge: (p, x) => (p.bond ?? 50) < 40
    ? x.pick(['Apareceu, recebeu os pêsames com cara de paisagem e foi embora antes do café.', 'Passou o velório perguntando onde estavam os documentos do carro.', 'Agradeceu a presença de todos, olhou o relógio e agradeceu de novo, mais rápido.', 'Escolheu a cadeira mais perto da porta. Perguntaram se precisava de alguma coisa. Pediu o recibo das flores.'])
    : x.pick(['Não soltou a sua mão nem por um minuto e ainda brigou com o florista pelo tom das rosas.', 'Chorou o velório inteiro e, entre um soluço e outro, contou para todo mundo que você roncava.', 'Usou o perfume que você mais gostava (e que ninguém mais aguentava).', `Ficou ${pg(p, 'sentado', 'sentada')} do seu lado, contando baixinho os capítulos da novela, como sempre.`, `Trocou a sua meia na última hora. A outra tinha um furo que só vocês ${x.dois(p)} conheciam.`, 'Disse a todo mundo que estava bem. Depois foi à copa e lavou a mesma xícara três vezes.', 'Pôs o casaco na cadeira do lado, para guardar lugar, por costume. Ninguém pediu para sentar.', 'Ajeitou o seu cabelo do jeito errado, de propósito, para ver se você reclamava.']),
  mae: (p, x) => x.pick(['Levou o seu lanche favorito da época da escola e deixou do lado das flores.', `Mostrou para todo mundo a sua foto de bebê ${x.g('pelado', 'pelada')} na banheira. Todo mundo mesmo.`, 'Disse que mãe nenhuma devia passar por isso, e passou o velório arrumando a sua gola.', 'Corrigiu a data na placa, a flor do arranjo e a postura de dois parentes. Só depois sentou.', 'Trouxe um casaco seu. Disse que ali dentro fazia frio, e ninguém discutiu.', 'Recebeu cada pessoa pelo nome. No fim, chamou pelo seu, do jeito de chamar para jantar.']),
  pai: (p, x) => x.pick(['Ficou firme o velório inteiro e desabou na hora de assinar o livro de presença.', 'Contou pela décima vez a história do seu primeiro tombo de bicicleta. Todo mundo riu na hora certa.', 'Ficou na porta cumprimentando cada um, do jeito que fazia nas suas festas de aniversário.', 'Foi ver se o carro estava bem estacionado. Foi quatro vezes.', 'Apertou a mão de cada pessoa com força demais. Ninguém comentou.', 'Calçou com um papel dobrado a cadeira que balançava. Era o que dava para consertar.']),
  filho: (p, x) => p.age < 12
    ? x.pick(['Perguntou se você ia virar estrela. Todo mundo disse que sim.', `Deixou um desenho seu, de capa de ${x.g('super-herói', 'super-heroína')}, em cima do caixão.`, 'Quis saber a que horas você ia acordar. Um adulto precisou ir lá fora.', 'Contou os bancos, as velas e os sapatos pretos. Deu quarenta e um, e foi te contar.'])
    : p.age < 18 ? x.pick([`Fingiu que estava tudo bem e foi chorar ${pg(p, 'escondido', 'escondida')} no banheiro.`, 'Ficou de capuz a cerimônia inteira. No fim, leu três linhas no celular e não conseguiu ler a quarta.'])
    : (p.bond ?? 50) < 35 ? x.pick(['Veio, mas passou boa parte do tempo no estacionamento, atendendo ligação.', 'Chegou no finalzinho, com cara de quem queria ter vindo antes. Muito antes.', 'Ficou no fundo, de braços cruzados. Levou uma flor para casa e não contou para ninguém.', 'Deu a mão para todo mundo. Na sua vez, não soube o que fazer com a mão.'])
    : x.pick(['Chegou direto do aeroporto, de mala e tudo, e foi abraçar o caixão.', 'Fez a playlist do velório: abriu com sofrência e fechou com axé, como você pediu.', 'Passou a noite mostrando as suas fotos antigas no celular para quem quisesse (e para quem não quisesse).', `Herdou a sua mania de chegar cedo: foi ${pg(p, 'o primeiro', 'a primeira')} a chegar e ${pg(p, 'o último', 'a última')} a sair.`, 'Achou no bolso do seu casaco uma lista de mercado. Leu até o fim. Faltava comprar alho.', 'Contou a mesma história três vezes, cada vez mais comprida. Era assim que você contava.', 'Trouxe a garrafa térmica e serviu café para a família inteira. Ficou fraco, igual ao seu.', 'Desligou o celular na entrada e só lembrou de ligar no dia seguinte.', 'Foi pagar o estacionamento com o dinheiro que você deixava no porta-luvas. Faltou uma moeda. Você sabia que faltava.', 'Vestiu um casaco seu. A manga estava dobrada do jeito que você dobrava, e assim ficou.', `Decorou o discurso, subiu e só disse “obrigad${pg(p, 'o', 'a')} por terem vindo”. Era a primeira linha.`, 'Atendeu o telefone da casa a manhã toda. Disse “não, foi engano” para uma pessoa só.', 'Consertou a torneira do banheiro do velório. Disse que você não ia deixar aquilo pingando.']),
  neto: (p, x) => p.age < 13
    ? x.pick([`Desenhou você de ${x.g('super-herói', 'super-heroína')} e colocou o desenho em cima do caixão.`, 'Perguntou se no céu tem Wi-Fi. Ninguém soube responder.', 'Pôs uma bala no seu bolso, "para o caminho".', 'Quis saber quem ia contar as histórias agora. Os adultos olharam para o chão.'])
    : p.age < 18 ? x.pick(['Lembrou das balas que você escondia no bolso para dar escondido dos pais, e chorou rindo.', `Tirou o fone de ouvido pela primeira vez no ano e ficou ${pg(p, 'quietinho', 'quietinha')} do começo ao fim.`, 'Escreveu o seu nome na sola do tênis. Disse que assim você ia junto.', 'Mostrou para os outros o último áudio que você mandou: quarenta segundos de silêncio e um "como desliga isso?".'])
    : x.pick(['Contou que aprendeu a dirigir com você, e que até hoje não superou o trauma.', 'Lembrou das balas que você escondia no bolso para dar escondido dos pais, e chorou rindo.', 'Veio com o relógio que ganhou de você. Não funciona há anos. Veio com ele mesmo assim.', 'Repetiu um conselho seu para quem perguntou. Era péssimo, e todo mundo anotou.']),
  avo: (p, x) => x.pick([`Disse para todo mundo que você era ${x.g('o neto preferido', 'a neta preferida')}. Na frente dos outros netos.`, 'Disse que não era para ser nessa ordem, e ficou segurando a sua foto o tempo todo.', 'Levou um pote de doce, porque nunca soube te visitar de mão vazia.', 'Contou o dia em que você nasceu, com a hora, a chuva e o nome da enfermeira.']),
  irmao: (p, x) => {
    if (p.rlHalf || p.achado) return x.pick([`Chegou cedo e ficou perto das fotos antigas, conhecendo você de novo.`, 'Contou do dia em que vocês se encontraram, com hora, mesa e o que cada um pediu.', `Uma tia olhou para ${pg(p, 'ele', 'ela')} e depois para a sua foto. Ninguém precisou apresentar.`]);
    const a = ['Lembrou das brigas pelo controle remoto e riu com o lenço na mão.', 'Chegou com um pote de feijão, porque alguém precisava comer. O pote saiu de lá vazio, em outros potes.', `Corrigiu as datas no discurso dos outros. Estava ${pg(p, 'certo', 'certa')} em todas.`, 'Ficou olhando a sua foto e disse baixinho a frase que diziam em casa na hora de dormir.', `Ficou na porta recebendo as pessoas como se fosse uma festa de aniversário de vocês ${x.dois(p)}.`, 'Chamou você pelo apelido de casa, aquele que era segredo. Agora o velório todo sabe.', 'Sentou do lado esquerdo, como no banco de trás do carro. O direito sempre foi o seu.', 'Devolveu um brinquedo que sempre jurou não ter pegado.', `Riu na hora errada, de uma coisa que só vocês ${x.dois(p)} tinham visto. Explicou, e a graça não resistiu à explicação.`, 'Achou uma vírgula errada na coroa de flores e não sossegou até trocarem.'];
    // o vaso: só quem cresceu junto (meio-irmão descoberto depois não conta), num ano em que os dois já tinham nascido
    const vy = x.vaso(p);
    if (!p.rlHalf && vy) a.splice(1, 0, `Confessou, enfim, que foi ${pg(p, 'ele', 'ela')} quem quebrou o vaso da sala em ${vy}.`);
    return x.pick(a);
  },
  melhoramigo: (p, x) => x.pick(['Contou a história mais constrangedora da sua vida, e o velório inteiro gargalhou.', 'Trouxe um pastel de feira e deixou do lado das flores, "para a viagem".', 'Leu em voz alta as mensagens mais antigas de vocês no ZapZap. Algumas foram censuradas.', `Chegou ${pg(p, 'atrasado', 'atrasada')}. Você sempre marcava meia hora antes por causa disso.`, 'Pagou uma aposta antiga: deixou duas notas dobradas ao lado das flores.', 'Ficou até fecharem a porta. Depois ficou mais um pouco, do lado de fora.']),
  amigo: (p, x) => x.pick(['Veio de bermuda, porque "você ia achar graça".', `Assinou o livro de presença com uma piada interna que só vocês ${x.dois(p)} entendiam.`, 'Trouxe o violão e tocou aquela música desafinada de sempre. Tocou inteira, com o bis que não foi pedido.', 'Trouxe uma coisa que você emprestou há anos e pediu desculpa pela demora.', 'Sentou na sua cadeira de sempre, percebeu, levantou, e depois sentou de novo.', 'Mandou uma mensagem para o seu número, só para ver aparecer um risquinho.', 'Veio com a camisa do avesso. Disse que você teria sido a primeira pessoa a avisar.', 'Contou uma piada sua na fila do café. Errou o final, como você.', 'Discutiu com outra pessoa quem te conhecia há mais tempo. Perdeu por uma festa junina.', 'Perguntou baixinho se podia levar uma foto. Levou a pior, que era a melhor.', `Disse "a gente se fala", por costume, e ficou ${pg(p, 'parado', 'parada')} um tempo.`, 'Foi embora e voltou, porque tinha esquecido a sacola do mercado. Aproveitou e ficou mais um pouco.']),
  namorado: (p, x) => x.pick(['Chorou muito, mas antes postou uma foto de vocês com uma legenda enorme.', 'Usou o seu moletom no velório e não pretende devolver.', 'Trouxe na carteira o ingresso do primeiro cinema de vocês. Já não dava para ler nada, e leu em voz alta.', 'Conheceu metade da sua família ali, de uma vez. Decorou o nome de todo mundo.']),
  noivo: (p, x) => x.pick(['Ainda usava a aliança de noivado e disse que o "sim" continua valendo.', 'Trouxe a lista de convidados do casamento. Estavam quase todos ali.']),
  ex: (p, x) => x.pick(['Apareceu de óculos escuros, ficou cinco minutos e foi embora sem falar com ninguém.', 'Mandou uma coroa de flores escrito "Sem ressentimentos (quase)".', 'Sentou no fundo e chorou mais do que gostaria de admitir.', 'Disse que só estava passando. O lugar não fica no caminho de nada.', 'Elogiou você por dois minutos e corrigiu por quinze.', 'Devolveu um livro seu, com o marcador na página de quando vocês terminaram.']),
  amante: (p, x) => x.pick(['Ficou no fundo, de óculos escuros e chapéu. A família ainda está tentando descobrir quem era.', 'Assinou o livro de presença com letra ilegível, de propósito. Três pessoas já tentaram ler.']),
  tio: (p, x) => x.pick(['Perguntou para todo mundo se você "deixou alguma coisa".', 'Cochilou na cadeira e roncou bem na hora da oração.', `Contou para cada um que chegava que já te carregou no colo. A cada vez, você ficava mais ${x.g('pesado', 'pesada')}.`, 'Chegou com um maço de cartões de visita e voltou sem nenhum.']),
  primo: (p, x) => x.pick(['Perguntou do testamento antes mesmo de dar os pêsames.', 'Trouxe a família inteira e ainda levou docinho para casa num guardanapo.', 'Tirou uma foto da família reunida. Fazia onze anos que ninguém conseguia.', 'Mostrou a cicatriz do tombo de bicicleta. Quem estava pedalando era você.']),
  sobrinho: (p, x) => x.pick(['Lembrou que você dava as melhores mesadas, escondido dos pais.', `Contou que você foi ${x.g('o tio', 'a tia')} que ensinou todos os palavrões que ${pg(p, 'ele', 'ela')} sabe.`, 'Imitou a sua risada para quem não conhecia. Ficou tão igual que a sala parou.', `Disse que você nunca acertou a idade ${pg(p, 'dele', 'dela')}, mas nunca errou o presente.`]),
  cunhado: (p, x) => x.pick(['Perguntou o preço do caixão e se dividia.', 'Ficou responsável pelo café e errou a mão no açúcar, como em todo almoço de família.', 'Estacionou fechando a garagem da funerária. Foi o nome mais chamado da cerimônia.', 'Contou que te ensinou a fazer churrasco. Não foi bem assim, mas não era dia de corrigir.']),
  sogro: (p, x) => x.pick(['Chorou mais que todo mundo. Ninguém esperava, muito menos você.', 'Admitiu, finalmente, que você era uma boa escolha. Tarde, mas admitiu.', 'Chamou você pelo nome certo. Em todos esses anos, foi a primeira vez.', 'Levou um prato coberto com um pano, do jeito que mandava para você aos domingos.']),
  inimigo: (p, x) => x.pick(['Veio conferir pessoalmente. Saiu com uma cara estranha, quase de saudade.', 'Mandou flores. As mais baratas da floricultura, mas mandou.', 'Ficou três minutos. Tirou o chapéu nos três.', 'Leu as faixas das coroas, uma por uma, procurando uma indireta. Não achou e foi embora sem jeito.']),
  chefe: (p, x) => x.pick(['Perguntou se você tinha deixado a senha do computador anotada em algum lugar.', `Fez um discurso curto, chamou você de "colaborador${x.g('', 'a')} exemplar" e errou o seu sobrenome.`, 'Disse que você fazia falta na equipe e quis saber, baixinho, onde ficava a pasta azul.', 'Abonou o dia de quem veio. Descontou a hora do almoço.']),
  colega: (p, x) => x.pick(['Veio pelo café, ficou pelo pão de queijo e saiu falando bem de você.', (p.met || 0) >= 18 && (B.G.jobsHad || []).length ? `Contou que você salvou o emprego ${pg(p, 'dele', 'dela')} numa sexta-feira às 17h59.` : 'Contou que você emprestou uma caneta e nunca pediu de volta. Trouxe a caneta.', 'Disse que o seu lugar continua vazio, e que ninguém combinou isso.', 'Veio com mais três que a família não conhecia. Os três sabiam histórias suas.']),
  enteado: (p, x) => x.pick([`Disse que você foi mais ${x.g('pai', 'mãe')} do que muita gente.`, 'Avisou na porta que era da família. E disse de novo, por garantia.']),
  padrasto: (p, x) => x.pick([`Ficou num cantinho, ${pg(p, 'emocionado', 'emocionada')}, segurando um lenço que já não dava conta.`, 'Sentou na última fila. Foram buscar e puseram na primeira.']),
  conhecido: (p, x) => x.turma(p) ? LINES.amigo(p, x) : (p.bond ?? 50) >= 50 ? x.pick(['Fazia tempo que vocês não se viam. Ficou até o fim e ajudou a guardar as cadeiras.', 'Contou uma história sua que nem a família conhecia. Duas pessoas anotaram.', 'Disse que vinha só por cinco minutos. Foi quem apagou a luz.', 'Trouxe uma foto em que você aparece no fundo. É a melhor foto que existe de você.', 'Falou pouco. Lavou a louça do café inteira.', 'Disse que te devia um favor. Não contou qual, e não parecia pequeno.']) : x.pick(['Ninguém sabe direito de onde conhecia você, mas comeu muito bem e se emocionou de verdade.', 'Entrou no velório errado. Quando percebeu, já tinha chorado, e ficou.']),
  pet: (p, x) => {
    const sp = String(p.species || '');
    if (sp === 'Cachorro') return x.pick([`Ficou ${pg(p, 'deitado', 'deitada')} ao lado do caixão, com o focinho em cima do seu sapato.`, 'Não saiu do lado do caixão nem para comer. Nem para comer picanha.', 'Ouviu alguém chegar e correu até a porta. Voltou devagar.', 'Dormiu em cima do seu casaco e não deixou ninguém guardar.']);
    if (sp === 'Gato') return x.pick(['Fingiu indiferença no velório. Depois, foi dormir em cima do seu travesseiro.', 'Subiu na única cadeira vazia e ficou olhando para a porta até o fim.']);
    if (sp === 'Papagaio') return x.pick(['Repetiu o seu bordão favorito bem na hora mais silenciosa da cerimônia.', 'Chamou o seu nome duas vezes. Depois esperou.']);
    return x.pick(['Não saiu de perto do caixão nem para comer.', 'Não quis comer. Às seis, que era a hora de vocês, olhou para a porta.']);
  }
};
LINES.excon = LINES.ex;
['conjuge', 'noivo', 'namorado'].forEach(k => { const f0 = LINES[k]; LINES[k] = (p, x) => (B.sys.casal && B.sys.casal.velorio && B.sys.casal.velorio(p)) || f0(p, x); }); // a mania do casal (casal.js)
const lineFor = (p, x) => {
  if (p.rel !== 'pet' && p.age < 4) return x.pick([`Ainda ${pg(p, 'pequenininho', 'pequenininha')}, passou a cerimônia no colo de alguém, sem entender nada. Às vezes, isso é uma bênção.`, 'Dormiu a cerimônia inteira e acordou rindo para todo mundo. Fez mais bem do que qualquer discurso.']);
  { const a = B.sys.aventura && B.sys.aventura.presente && B.sys.aventura.presente(p); if (a) return a; } // quem viveu uma grande aventura com você (aventura.js)
  const f = LINES[p.rel];
  return f ? f(p, x) : 'Veio, abraçou todo mundo e ficou até o fim.';
};

// ======================================================================
// o discurso
// ======================================================================
const BORING = /^(Nasceu|Fez 18|Deu os primeiros|Primeira palavra|Aprendeu a andar|Sonho:|Assumiu o legado|Recebeu a poupança)/;
const YOU = /(?:^|[^\wÀ-ÿ])(te|[Vv]ocê|seu|sua|teu|tua|contigo)(?![\wÀ-ÿ])/;
const VERB = /^(Fez|Foi|Teve|Viu|Deu|Disse|Trouxe|Pôs|Quis|Veio|Esteve|[A-ZÀ-Ý][a-zà-ÿ]+(ou|eu|iu)|[A-ZÀ-Ý][a-zà-ÿ]+-se)(\s|$)/;
const ICW = { '🏆': 10, '🇧🇷': 10, '🦄': 9, '💰': 8, '🍀': 8, '🚀': 8, '🎬': 8, '🏛️': 8, '🥇': 8, '🎯': 8, '🌠': 8, '💯': 8, '🎸': 7, '🎶': 7, '📺': 7, '🌟': 7, '⚽': 6, '💒': 6, '💡': 6, '📹': 6, '📈': 5, '🎓': 5, '⭐': 5, '👶': 4, '✈️': 4, '💍': 4, '🔑': 4 };
const bestMoment = (G, R, sp) => {
  const desde = sp && sp.age != null ? G.year - sp.age + 4 : -Infinity; // quem discursa só lembra do que viveu
  const ms = (G.moments || []).filter(m => m && m.t && !(m.year < desde) && m.icon !== '🕯️' && !BORING.test(m.t) && !YOU.test(m.t) && !m.t.includes(':') && VERB.test(m.t));
  if (!ms.length) return null;
  return ms.map(m => ({ m, s: (/Ensino (Médio|Fundamental)/.test(m.t) ? 1 : (ICW[m.icon] ?? 3)) + R() * 2 })).sort((a, b) => b.s - a.s)[0].m;
};
const tribute = (G, x, sp) => {
  const F = G.me.first, age = G.me.age, mn = safeTitles(G)[0].n || '', o = x.g('o', 'a');
  const kidsN = Math.max((G.flags && G.flags.kids) || 0, (G.npcs || []).filter(p => p.rel === 'filho').length);
  const T = [], add = (w, t) => T.push({ w, t });
  if (/Bilionári|Magnata|Milionári/.test(mn)) add(3, `${F} podia comprar quase tudo. Mas o que mais gostava era de pastel de feira com caldo de cana.`);
  if (/^Presidente/.test(mn)) add(4, 'Governou o país inteiro, mas nunca conseguiu governar o grupo da família no zap.');
  else if (/^Polític/.test(mn)) add(3, 'Prometeu asfaltar a rua e, no fim, asfaltou quase metade. Para quem é da política, isso é muito.');
  if (/^Sant/.test(mn) || G.karma >= 85) add(3, `Nunca deixou ninguém sem ajuda, sem carona ou sem marmita. O céu ganhou ${x.g('um voluntário', 'uma voluntária')} de primeira.`), add(2, `Descobri hoje que ${F} pagava a farmácia de duas pessoas desta sala. Não vou dizer quais. As duas estão chorando.`);
  if (/^Vil/.test(mn) || G.karma <= 15) add(3, `Não vou mentir: ${F} não era fácil. Mas era ${x.g('nosso', 'nossa')}.`);
  if (/Celebridade|Estrela|Hollywood|Boboywood|BBB/.test(mn)) add(3, `Para o mundo, ${F} era uma estrela. Para a gente, era quem sempre esquecia o guarda-chuva na casa dos outros.`);
  if (/Criminos|Ex-detent|Fugitiv|Chef/.test(mn)) add(3, `${F} errou, pagou e às vezes errou de novo. Mas nunca faltou a um aniversário da família.`);
  if (/do mundo|^Jogador|^Craque/.test(mn)) add(3, 'Fez o país inteiro gritar gol. Em casa, gritava mesmo era com o juiz da TV.');
  if (/^Gênio/.test(mn)) add(3, 'Era a pessoa mais inteligente que eu conheci, e mesmo assim não conseguia abrir um pote de palmito.');
  if (/numerosa/.test(mn)) add(3, `Criou ${kidsN} filhos e ainda achava tempo para dar bronca nos filhos dos vizinhos.`);
  if (/^Romântic/.test(mn)) add(3, 'Amou muito, e casou quase tanto quanto amou.');
  if (/^Viajante/.test(mn)) add(3, 'Conheceu meio mundo e voltava sempre dizendo que comida boa mesmo era a de casa.');
  if (/^Workaholic/.test(mn)) add(3, 'Trabalhou a vida inteira. Hoje, pela primeira vez, tirou folga sem pedir para ninguém.'), add(2, `${F} atendia o telefone do trabalho no meio do almoço, do cinema e do meu aniversário. Hoje tocou duas vezes. Deixei tocar.`);
  if (/^Centenári/.test(mn)) add(4, `Viveu ${age} anos e reclamou de todos eles, sempre com razão e sempre com graça.`);
  if (/Partiu cedo/.test(mn)) add(4, 'Foi pouco tempo, mas foi o suficiente para encher a nossa vida de bagunça boa.');
  if (/^Comediante/.test(mn)) add(5, 'Passou anos contando a família no microfone. Hoje o microfone é nosso, e ninguém aqui sabe fazer a pausa.');
  if (/de circo$/.test(mn)) add(5, 'Dizia que o segredo era desmontar a lona sem olhar para trás. A gente está olhando.');
  if (/^Astronauta/.test(mn)) add(3, 'Foi ao espaço e voltou. Desta vez, foi mais longe ainda.');
  if (/^Sortud/.test(mn)) add(3, 'Ganhou na loteria e, mesmo assim, continuou pedindo desconto na feira.');
  if (/^Vagabund/.test(mn)) add(3, `${F} nunca correu atrás de nada. Mas, quando alguém precisava, ${x.g('ele', 'ela')} estava lá. Geralmente no sofá.`);
  if (/Empresári|startups/.test(mn)) add(3, 'Construiu um negócio do zero e nunca esqueceu o nome de ninguém da equipe. Nem o da moça do cafezinho.');
  try {
    const dd = G.dream && B.sys.dreams && B.sys.dreams.def ? B.sys.dreams.def(G.dream) : null;
    if (dd && G.dreamDone) add(3, `Sonhou em ${lcw(ga(G, dd.n))} e conseguiu. Quantos de nós podem dizer isso?`);
  } catch (e) { }
  { const a = B.sys.aventura && B.sys.aventura.velorio && B.sys.aventura.velorio(G); if (a) add(5, a); } // a história que ninguém aguentava mais ouvir (aventura.js)
  const m = bestMoment(G, x.R, sp);
  // "Formou-se no Ensino Médio" → "o dia em que Ana se formou no Ensino Médio"
  if (m) add(3, `Nunca vou esquecer o dia em que ${F} ${lcw(String(m.t).replace(/[.!]+$/, '')).replace(/^(\S+)-se\b/, 'se $1')}. Nem se eu quisesse: ouvi essa história umas quarenta vezes.`);
  const po = G.career && G.career.pol, prof = age >= 35 && !(po && po.terms && po.terms < 3 && (po.office || (po.endY || 0) >= G.year - 1)) && !(G.job && (G.job.yrs || 0) < 5) ? profOf(G) : null; // "por muitos anos" só para quem ficou muitos anos
  if (prof) add(2, `Foi ${lcw(prof)} por muitos anos e nunca reclamou. Mentira: reclamava todo santo dia, mas ia.`);
  if (sp && sp.rel === 'filho') add(2, 'Me ensinou a andar de bicicleta, a pedir desculpa e a nunca, jamais, sair de casa sem casaco.');
  if (prof) add(1, `Foi ${lcw(prof)} por muitos anos. Até hoje não entendi direito o que fazia, e agora ficou tarde para perguntar.`);
  if (sp && sp.rel === 'filho' && sp.age >= 25 && age >= 65) {
    add(1, `Me ensinou a atravessar a rua segurando a minha mão. Outro dia eu atravessei segurando a ${x.g('dele', 'dela')}.`);
    add(1, 'Ligava todo domingo para perguntar se eu tinha comido. Eu tinha. Eu dizia que não, para a conversa durar.');
  }
  if (age >= 25) {
    add(1, `Toda vez que eu saía, ${F} dizia “avisa quando chegar”. Hoje quem tem que avisar é ${x.g('ele', 'ela')}.`);
    add(1, `${F} contava a mesma história todo ano, e todo ano ela melhorava um pouco. Este ano quem conta sou eu. Vai sair pior.`);
    add(1, `${F} me devia dinheiro. Estou aqui para dizer que está perdoad${o}. Era pouco.`);
    add(1, `${F} tinha um jeito de dizer “depois a gente vê”. A gente nunca viu, e ficou tudo certo.`);
  }
  add(1, 'Escrevi frente e verso e vou ler só a última linha: “e sempre repetia o prato”.');
  add(1, `${F} viveu do jeito que quis: meio bob${o}, muito intens${o} e sempre atrasad${o} para o almoço.`);
  add(1, 'A gente vai sentir falta até das suas manias. Principalmente das suas manias.');
  add(1, `Valeu por tudo, ${F}. Inclusive pelas piadas ruins.`);
  add(1, `${F} pediu que ninguém falasse muito. Então é isso: já está fazendo falta.`);
  add(1, `${F} chegava avisando que não ia demorar e era ${x.g('o último', 'a última')} a sair. Desta vez, saiu antes de todo mundo.`);
  add(1, `Perguntei por aí o que dizer de ${F}. Cada pessoa contou uma história diferente, e todas acabavam em risada.`);
  let r = x.R() * T.reduce((s, t) => s + t.w, 0);
  for (const t of T) { r -= t.w; if (r <= 0) return t.t; }
  return T[T.length - 1].t;
};

// ======================================================================
// monta o velório (determinístico por vida: redesenhar não muda nada)
// ======================================================================
const semSalao = (G, l) => { let p = true; try { p = B.sys.home.predio(G); } catch (e) { } return p ? l : l.filter(s => !/salão de festas do prédio/.test(s)); };
const PLACES = ['na capela do bairro, com café ralo e bolacha de maisena', 'no salão de festas do prédio, com pão de queijo liberado', 'no clube do bairro, logo depois do bingo', 'na casa da família (favor tirar o sapato)', 'na igrejinha da esquina, com o coral desafinado da paróquia', 'na biblioteca do bairro, onde todo mundo falou baixo sem ninguém pedir', 'no quintal da família, debaixo de um toldo de festa', 'na quadra do bairro, com a rede de vôlei recolhida às pressas', 'na funerária da avenida, sala 2, com o ar-condicionado forte demais', 'no salão da associação do bairro, com cadeiras emprestadas do bar da frente'];
FN.semSalao = semSalao;
FN.build = (G = B.G) => {
  const me = G.me, F = me.first, fem = me.g === 'f', age = me.age, fame = G.fame || 0, cpi = G.cpi || 1;
  const R = rng(hash(['velorio', B.name(me), G.birthYear, G.year, (G.dead && G.dead.cause) || '', age].join('|')));
  // pick sem repetir frase no mesmo velório
  const used = new Set();
  const key = s => String(s).slice(0, 24);
  const pick = a => { const ok = a.filter(s => !used.has(key(s))); const arr = ok.length ? ok : a; const v = arr[Math.floor(R() * arr.length)]; used.add(key(v)); return v; };
  const x = { R, pick, turma: p => !!(G.am && Array.isArray(G.am.ids) && G.am.ids.includes(p.id)), g: (m, f) => (fem ? f : m), dois: p => (fem && p && p.g === 'f' ? 'duas' : 'dois'),
    vaso: p => { const y0 = Math.max(G.birthYear || G.year, G.year - (p.age || 0)) + 6; return y0 < G.year ? Math.min(G.year - 1, y0 + Math.floor(R() * 9)) : null; } };
  const npcs = G.npcs || [];

  // onde
  let place = null;
  if (G.prison) place = 'no pátio do presídio, com autorização especial e dois agentes de olho no relógio';
  else if (G.space && G.space.away) place = 'na Terra, com um capacete vazio em cima do caixão (a nave ainda estava voltando)';
  else if (G.royal && ['monarch', 'heir'].includes(G.royal.st)) place = 'na Catedral Real da Bobônia, com a Guarda Real de luvas brancas';
  else {
    // mesmo lugar anunciado no jornal (se o jornal anunciou), inclusive para gente famosa
    try { const ob = B.sys.press && B.sys.press.obit ? B.sys.press.obit(G) : null; const mm = ob && /O velório será (.+?)\.(?:\s|$)/.exec((ob.paras || []).join(' ')); if (mm) place = mm[1]; } catch (e) { }
    if (!place) place = fame >= 70 ? 'no ginásio da cidade, com telão, cordão de isolamento e fila dobrando o quarteirão' : age < 14 ? 'na quadra da escola, decorada com balões e cartazes feitos pela turma' : x.pick(semSalao(G, PLACES));
  }

  // quem foi
  const cand = npcs.filter(p => p && p.alive && !p.away && PRIO[p.rel] != null && ((p.bond ?? 50) >= 15 || ALWAYS.has(p.rel)));
  const came = cand.map(p => {
    const skip = (p.rel === 'ex' || p.rel === 'excon') ? R() < 0.5 : p.rel === 'inimigo' ? R() < 0.6 : p.rel === 'amante' ? R() < 0.4 : false;
    return { p, s: skip ? -1 : PRIO[p.rel] + (p.bond ?? 50) * 0.25 + R() * 14 };
  }).filter(c => c.s > 0).sort((a, b) => b.s - a.s).map(c => c.p);
  const shown = [], perRel = {};
  for (const p of came) {
    if (shown.length >= 8) break;
    const cap = CAP[p.rel] || 1;
    if ((perRel[p.rel] || 0) >= cap) continue;
    perRel[p.rel] = (perRel[p.rel] || 0) + 1;
    shown.push(p);
  }
  const people = shown.map(p => ({ p, label: p.rel === 'conhecido' && x.turma(p) ? 'Da turma' : B.relName(p), line: lineFor(p, x) }));
  const humans = came.filter(p => p.rel !== 'pet');
  const restH = humans.filter(p => !shown.includes(p)).length;

  // o resto da multidão
  const lonely = humans.length <= 2 && fame < 25 && (G.karma ?? 50) < 75;
  let more = restH, moreTxt;
  if (lonely) {
    moreTxt = humans.length === 0 ? 'Não foi quase ninguém: só o coveiro, que tirou o boné, e o pombo de sempre, que ficou até o fim.'
      : `Além ${humans.length === 1 ? 'dessa pessoa' : 'dessas duas pessoas'}, só apareceram o coveiro e o pombo de sempre, que ficou até o fim.`;
  } else {
    const kinds = [];
    let tail = '';
    if (restH) kinds.push('parentes de todos os graus');
    if (age < 18) { more += 20 + Math.floor(R() * 25); kinds.push('a turma inteira da escola, com um cartaz escrito "SAUDADE"'); }
    else if (age < 90) { more += 2 + Math.floor(R() * 8); kinds.push('vizinhos'); }
    else kinds.push('os netos dos amigos que já tinham partido antes');
    if (G.job || (G.jobsHad || []).length) { more += 2 + Math.floor(R() * 10); kinds.push('colegas de trabalho'); }
    if (G.cx && (G.cx.df || G.cx.dn || G.cx.yt >= 3)) { more += 9; kinds.push('a gente do circo, que veio de trailer e ocupou a rua inteira'); }
    if ((G.karma ?? 50) >= 75) { more += 10 + Math.floor(R() * 40); kinds.push(x.pick(['gente que você ajudou um dia e nunca esqueceu', 'gente que veio devolver um favor', 'pessoas que você ajudou e que a família não conhecia', 'gente que contou, na fila do café, o que você tinha feito por ela'])); }
    if (fame >= 25) {
      more += Math.round(B.fameAudience(fame) * 0.002);
      kinds.push(fame >= 80 ? 'milhares de fãs' : fame >= 50 ? 'fãs com cartazes' : 'curiosos que te conheciam da internet');
      tail = fame >= 80 ? ' Do lado de fora, três drones da imprensa e um vendedor de pipoca.' : fame >= 50 ? ' Na porta, um repórter da TV entrevistava quem saía.' : '';
    }
    if ((G.record || []).length >= 2) kinds.push('um delegado que veio "só para garantir"');
    moreTxt = (more > 0 ? more < 5 ? `E mais ${more === 1 ? '1 pessoa' : B.num(more) + ' pessoas'}, entre ${joinE(kinds)}.` : x.pick([`E mais ${B.num(more)} pessoas, entre ${joinE(kinds)}.`, `No livro de presença ficaram mais ${B.num(more)} nomes: ${joinE(kinds)}.`, `Faltou cadeira para outras ${B.num(more)} pessoas: ${joinE(kinds)}.`, `O café foi feito para vinte. Vieram mais ${B.num(more)} pessoas: ${joinE(kinds)}.`]) : `Entre os presentes, ${joinE(kinds)}.`) + tail;
  }

  // discurso
  const kidsAd = came.filter(p => p.rel === 'filho' && p.age >= 14).sort((a, b) => (b.bond ?? 0) - (a.bond ?? 0));
  const sp = kidsAd[0] || came.find(p => p.rel === 'conjuge') || came.find(p => p.rel === 'melhoramigo' && p.age >= 10) || came.find(p => p.rel === 'irmao' && p.age >= 12) || came.find(p => p.rel === 'mae' || p.rel === 'pai') || came.find(p => ['amigo', 'neto', 'noivo', 'namorado'].includes(p.rel) && p.age >= 12) || null;
  const how = x.pick([', que leu o discurso no verso de uma conta de luz', ', que falou sem papel e não conseguiu terminar', ', que pegou o microfone e ninguém mais conseguiu tirar', ', com a voz embargada e o papel tremendo na mão', ', que começou três vezes e só na terceira passou da primeira linha', ', que pulou um pedaço e depois não quis contar qual', ', que falou olhando para o chão e terminou olhando para todo mundo', ', que levou duas folhas e usou meia']);
  const speech = { t: tribute(G, x, sp), by: sp ? `${B.relName(sp)} ${sp.first}${how}` : 'O celebrante, que não conhecia você e leu tudo de um papelzinho' };

  // herança, testamento, relíquias
  const notes = [];
  const kidsAll = npcs.filter(p => p.alive && p.rel === 'filho');
  const kidsBig = kidsAll.filter(p => p.age >= 14);
  const spouse = npcs.find(p => p.alive && p.rel === 'conjuge');
  let nw = 0; try { nw = B.netWorth(G); } catch (e) { nw = G.money || 0; }
  const heir = G.flags && G.flags.heir;
  if (heir === 'gato') {
    const cat = npcs.find(p => p.alive && p.rel === 'pet' && p.species === 'Gato');
    notes.push(`📜 O testamento foi lido: ${kidsBig[0] ? 'metade de tudo' : 'tudo'} fica para ${cat ? `${cat.first}, ${pg(cat, 'o gato', 'a gata')} da casa` : 'um gato'}. ${kidsBig[0] ? `${kidsBig[0].first} pediu para lerem de novo.` : 'Uma leitura só já foi suficiente.'} ${cat ? pg(cat, 'O gato', 'A gata') : 'O gato'} bocejou.`);
  } else if (heir) {
    const h = npcs.find(p => p.id === heir);
    if (h && h.alive) {
      const others = kidsBig.filter(p => p.id !== h.id);
      notes.push(`📜 O testamento foi lido: ${relTxt(h)} fica com ${others.length ? 'a metade que a lei deixa escolher, além da própria parte' : 'tudo'}. ${others.length ? `${others[0].first} saiu sem se despedir do caixão.` : 'O resto foi sem surpresa.'}`);
    } else notes.push('📜 O testamento deixava tudo para alguém que já tinha partido. O advogado coçou a cabeça, pediu mais um café e dividiu tudo como manda a lei.');
  } else if (kidsBig.length >= 2 && nw / cpi >= 400000) {
    const [a, b, c] = B.shuffle(kidsBig);
    let inh = null; try { inh = B.inheritance(G); } catch (e) { }
    const W0 = (G.heirTo && typeof G.heirTo === 'object') ? G.heirTo : {};
    const relic = Array.isArray(G.heir) && G.heir.find(r => !W0[r.id]);
    const item = relic ? relic.a + ' ' + relic.nl : (G.assets || []).some(z => z.kind === 'casa') ? 'a casa' : x.pick(['a air fryer', 'a cadeira de balanço', 'o sofá retrátil', 'a coleção de panelas', 'o controle remoto da TV da sala']);
    const duas = a.g === 'f' && b.g === 'f', um = duas && (!c || c.g === 'f') ? 'uma' : 'um', nItem = ('em ' + item).replace(/^em (os?|as?) /, 'n$1 ');
    const cena = x.pick([
      `O caixão nem tinha baixado e ${a.first} e ${b.first} já discutiam quem fica com ${item}. ${c ? `${c.first} sugeriu decidir no par ou ímpar.` : 'O advogado da família pediu um café e uma cadeira.'}`,
      `Na fila do café, ${a.first} e ${b.first} descobriram que você tinha prometido ${item} ${duas ? 'às duas' : 'aos dois'}. Em separado. ${c ? `${c.first} levantou a mão: também.` : 'Compararam as datas. Era o mesmo Natal.'}`,
      `Antes do velório, ${a.first} já tinha colado uma etiqueta com o próprio nome ${nItem}. ${b.first} colou outra por cima. ${c ? `${c.first} fotografou as duas, para o advogado.` : 'A cola era boa.'}`,
      `${a.first} disse que não queria nada, só ${item}. ${b.first} também não queria nada. Só a mesma coisa. ${c ? `${c.first} disse que queria tudo, e foi ${pg(c, 'o mais sincero', 'a mais sincera')}.` : 'O advogado anotou: “nada, duas vezes”.'}`
    ]);
    notes.push('⚖️ ' + cena + (inh && inh.perKid > 0 ? ' ' + x.pick([`Cada ${um} deve receber uns ${B.fmt(inh.perKid)}, mas a briga, pelo visto, é por princípio.`, `A parte de cada ${um} dá uns ${B.fmt(inh.perKid)}. Nesse número ninguém tocou.`, `São uns ${B.fmt(inh.perKid)} para cada ${um}. A conversa voltou para ${item}.`]) : ''));
  } else if (!kidsAll.length && !spouse && nw / cpi >= 50000 && age >= 18) {
    notes.push('🏦 Sem herdeiros diretos, o banco mandou uma coroa de flores enorme, com o logotipo bem visível.');
  }
  if (nw / cpi <= -10000 && age >= 18) notes.push('💳 Entre as coroas de flores, uma do Serabobo, com a faixa: "Até breve".');
  if (Array.isArray(G.heir) && G.heir.length) {
    const W = (G.heirTo && typeof G.heirTo === 'object') ? G.heirTo : {};
    // agrupa por destino: "a moeda e o troféu vão para quem continuar a família"
    // sem filhos, a relíquia volta para a família mais próxima (pais, irmãos, cônjuge)
    const back = npcs.find(p => p.alive && !p.away && (p.rel === 'mae' || p.rel === 'pai')) || npcs.find(p => p.alive && !p.away && p.rel === 'irmao' && p.age >= 12) || spouse || null;
    const groups = new Map();
    for (const r of G.heir.slice(0, 4)) {
      const k = W[r.id] && kidsAll.find(p => p.id === W[r.id]);
      const key = k ? 'k' + k.id : kidsAll.length ? 'fam' : heir === 'gato' ? 'gato' : back ? 'back' : 'brecho';
      if (!groups.has(key)) groups.set(key, { k: k || (key === 'back' ? back : null), list: [] });
      groups.get(key).list.push(r.a + ' ' + r.nl);
    }
    const parts = [...groups.entries()].map(([key, gr]) => {
      const vez = {}; gr.list.forEach(x => { vez[x] = (vez[x] || 0) + 1; });
      gr.list = Object.keys(vez).map(x => vez[x] > 1 ? `${x} (${vez[x] === 2 ? 'em dobro' : 'vezes ' + vez[x]})` : x);
      const pl = gr.list.length > 1, t = joinE(gr.list);
      if (key === 'back') return `${t} ${pl ? 'voltam' : 'volta'} para as mãos d${relTxt(gr.k)}`;
      if (gr.k) return `${t} ${pl ? 'ficam' : 'fica'} com ${gr.k.first}, como prometido`;
      if (key === 'fam') return `${t} ${pl ? 'vão' : 'vai'} para quem continuar a família`;
      if (key === 'gato') return `${t} ${pl ? 'ficaram' : 'ficou'} com o gato, junto com o resto`;
      return `${t} ${pl ? 'foram parar' : 'foi parar'} num brechó do centro, com etiqueta de ${B.fmt(B.price(15))}`;
    });
    const extra = G.heir.length > 4 ? ` (e mais ${G.heir.length - 4 === 1 ? 'uma relíquia' : (G.heir.length - 4) + ' relíquias'})` : '';
    notes.push(`🏺 ${B.cap(parts.join('; '))}${extra}.`);
  }
  const epi = typeof G.epitaph === 'string' && G.epitaph.trim() ? G.epitaph.trim().slice(0, 120) : '';
  return { place, epitaph: epi, people, more, moreTxt, lonely, speech, notes };
};

// texto puro (para testes)
FN.text = (G = B.G) => {
  const d = FN.build(G);
  return [`O VELÓRIO — foi ${d.place}.`, d.epitaph ? `Na lápide: “${d.epitaph}”` : '', 'QUEM FOI', ...d.people.map(x => `  ${x.p.first} (${x.label}): ${x.line}`), '  ' + d.moreTxt, 'O DISCURSO', `  “${d.speech.t}” — ${d.speech.by}`, ...d.notes.map(n => '  ' + n)].filter(Boolean).join('\n');
};

const avatar = p => { try { return B.avatar ? B.avatar(p) || '' : ''; } catch (e) { return ''; } };
FN.html = (G = B.G) => {
  const d = FN.build(G);
  const ppl = d.people.map(x => `<li><span class="fn-av">${avatar(x.p)}</span><div><b>${esc(x.p.first)}</b> <small>${esc(x.label)}</small><p>${esc(x.line)}</p></div></li>`).join('');
  return `<div class="fn-box">
  <h3 class="fn-h">⚱️ O velório</h3>
  <p class="fn-place">Foi ${esc(d.place)}.</p>
  ${d.epitaph ? `<p class="fn-epi">🪦 Na lápide, como você pediu:<span>“${esc(d.epitaph)}”</span></p>` : ''}
  <h4 class="fn-sub">Quem foi</h4>
  ${ppl ? `<ul class="fn-ppl">${ppl}</ul>` : ''}
  <p class="fn-more">${esc(d.moreTxt)}</p>
  <h4 class="fn-sub">O discurso</h4>
  <blockquote class="fn-sp"><span>“${esc(d.speech.t)}”</span><cite>— ${esc(d.speech.by)}</cite></blockquote>
  ${d.notes.map(n => `<p class="fn-note">${esc(n)}</p>`).join('')}
</div>`;
};

B.DEATH.push({
  id: 'funeral', order: 25,
  html: G => { try { return FN.html(G); } catch (e) { console.error('funeral', e); return ''; } }
});

// ======================================================================
// epitáfio escolhido em vida (a partir dos 60)
// ======================================================================
const clean = s => String(s ?? '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 90);
const short = s => { s = String(s || ''); return s.length > 34 ? s.slice(0, 32).trimEnd() + '…' : s; };
FN.epiOptions = (G = B.G) => {
  const F = G.me.first, g = (m, f) => (G.me.g === 'f' ? f : m);
  const out = [
    `Aqui jaz ${F}. Agora sim, sem despertador.`,
    'Eu avisei que não estava me sentindo bem.',
    'Volto já. (Não volto.)',
    'Desculpe o transtorno: estamos em obras para melhor atendê-los no além.',
    'Viveu, amou e nunca descobriu a senha do Wi-Fi.',
    'Não pisem na grama. Nem em mim.',
    'Fiz o que deu. Às vezes, até mais.',
    'Saí sem dar tchau, como sempre.',
    'Favor regar as flores e fofocar baixinho.'
  ];
  if ((G.npcs || []).some(p => p.rel === 'filho')) out.push('Filhos: a herança está no coração de vocês. O resto está no banco, mas não muito.');
  if ((G.karma ?? 50) >= 70) out.push('Fiz o bem sem olhar a quem. Mas olhei, viu? Por curiosidade.');
  if ((G.fame || 0) >= 40) out.push('Sem fotos, por favor. Tá bom, só uma.');
  if (G.flags && G.flags.retired) out.push(`${g('Aposentado', 'Aposentada')} do trabalho, da vida e do grupo da família.`);
  if (G.me.age >= 90) out.push('Durou mais que a garantia de todos os eletrodomésticos da casa.');
  return out;
};
FN.viewEpi = () => {
  const G = B.G, cur = typeof G.epitaph === 'string' ? G.epitaph : '';
  const set = (v, msg) => { if (v) G.epitaph = v; else delete G.epitaph; B.ui.refresh(); B.ui.toast(msg, '🪦'); };
  return {
    title: 'Seu epitáfio',
    items: [
      { note: esc('A última palavra é sua. Escolha a frase do seu túmulo, ou escreva a sua. Ela vai aparecer no seu velório.') },
      cur ? { icon: '🪦', t: `“${cur}”`, s: 'Epitáfio escolhido', hot: true } : null,
      { icon: '✍️', t: 'Escrever o meu', s: 'Até 90 letras', fn: async () => { const v = await B.ui.ask('Seu epitáfio', 'Escreva a frase do seu túmulo:', cur, { icon: '🪦', max: 90, placeholder: 'Aqui jaz alguém que…' }); const c = clean(v); if (!c) return; set(c, 'Epitáfio escolhido'); } },
      { h: 'Sugestões' },
      ...FN.epiOptions(G).map(t => ({ icon: '⚰️', t, hot: t === cur, fn: () => set(t, 'Epitáfio escolhido') })),
      cur ? { icon: '🧽', t: 'Apagar o epitáfio', s: 'Deixar a família decidir', fn: () => set('', 'Epitáfio apagado') } : null
    ]
  };
};
B.addMenu('me', { id: 'fn_epi', order: 58, min: 60, prison: true, item: G => ({ icon: '🪦', t: 'Escolher epitáfio', s: G.epitaph ? `“${short(G.epitaph)}”` : 'A frase do seu túmulo', go: true, fn: () => B.ui.push(FN.viewEpi) }) });

// ======================================================================
// estilo (tela de morte: fundo escuro, texto claro)
// ======================================================================
B.css(`
.dx-funeral{width:100%;max-width:420px;margin:4px 0 14px}
.fn-box{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);border-radius:18px;padding:14px 14px 10px;text-align:left;color:#fff}
.fn-h{font:600 20px/1.15 var(--f-t);color:var(--sun);margin:0 0 4px;text-align:center}
.fn-place{margin:0 0 10px;text-align:center;font-weight:700;opacity:.85;font-size:14px;line-height:1.35}
.fn-epi{margin:0 0 12px;padding:9px 10px;border-radius:12px;background:rgba(216,212,227,.12);font-size:13px;font-weight:700;text-align:center;opacity:.95}
.fn-epi span{display:block;font:500 17px/1.3 var(--f-t);color:#d8d4e3;margin-top:3px}
.fn-sub{font:800 11px/1.2 var(--f-b);letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.6);margin:12px 0 4px;border-bottom:1px solid rgba(255,255,255,.12);padding-bottom:4px}
.fn-ppl{list-style:none;margin:0;padding:0}
.fn-ppl li{display:flex;gap:10px;align-items:flex-start;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.07)}
.fn-ppl li:last-child{border-bottom:0}
.fn-av{width:38px;height:38px;flex:none;display:grid;place-items:center;border-radius:12px;background:rgba(255,255,255,.08);overflow:hidden;font-size:22px}
.fn-av svg,.fn-av .av,.fn-av .av-emoji{width:100%;height:100%;display:grid;place-items:center}
.fn-ppl b{font:600 15px var(--f-t);color:var(--sun)}
.fn-ppl small{font-size:12px;font-weight:700;opacity:.65}
.fn-ppl p{margin:1px 0 0;font-size:13.5px;line-height:1.35;opacity:.92}
.fn-more{margin:8px 0 2px;font-size:13.5px;line-height:1.4;font-style:italic;opacity:.8}
.fn-sp{margin:6px 0 8px;padding:9px 11px;border-left:4px solid var(--sun);background:rgba(255,255,255,.05);border-radius:0 12px 12px 0}
.fn-sp span{display:block;font:500 16px/1.35 var(--f-t)}
.fn-sp cite{display:block;font-style:normal;font-size:12.5px;font-weight:700;opacity:.7;margin-top:5px}
.fn-note{margin:8px 0 0;font-size:13.5px;line-height:1.4;padding:8px 10px;border-radius:12px;background:rgba(255,200,61,.08)}
`);
})();
