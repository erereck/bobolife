/* BoboLife — Histórias em capítulos: novelas que atravessam vários anos da sua vida (admirador secreto, tesouro do avô, vizinho espião, banda de garagem, fantasma noveleiro, pato vingativo e muito mais) */
'use strict';
(function () {
const B = window.B;

// ---------- utilidades do pacote ----------
const P = x => B.price(x);
const R$ = x => B.fmt(x);
const ok = t => ({ t, c: 'good' });
const ruim = t => ({ t, c: 'bad' });
const S = (k, d) => B.stat(k, d);
const one = a => (a && a.length ? B.pick(a) : null);
const sorte = () => (B.trait('sortudo') ? 0.15 : 0) - (B.trait('azarado') ? 0.15 : 0);
const L = p => B.chance(B.clamp(p + sorte(), 0.03, 0.97));
const esperto = (b = 0) => L(0.45 + b + ((B.me().int || 50) - 50) / 120 + (B.trait('genio') ? 0.2 : 0) + (B.trait('esforcado') ? 0.1 : 0) - (B.trait('preguicoso') ? 0.1 : 0));
const charme = (b = 0.5) => L(b + (B.trait('carismatico') ? 0.2 : 0) + (B.trait('malandro') ? 0.05 : 0) - (B.trait('timido') ? 0.15 : 0) + ((B.me().look || 50) - 50) / 250);
const hab = (k, b = 0.4) => L(b + (B.skill(k) || 0) / 150);
const gg = (g, m, f) => (g === 'f' ? f : m); // gênero de alguém guardado só como 'm'/'f'
// vizinho fixo do sistema Minha casa (home.js): onde mora e quem é o vizinho do lado
const HMx = () => (B.sys && B.sys.home) || null;
const temCanto = G => !!(G.home || G.rent);
const PRED_RE = /apart|apto|quitinete|kitnet|flat|cobertura|studio|estúdio|loft/i;
const predioFB = G => { const a = G.home ? (G.assets || []).find(x => x.uid === G.home && x.kind === 'casa') : null; if (a) return ['quitinete', 'apto', 'cobertura'].includes(a.cat) || PRED_RE.test(a.name || ''); return !!(G.rent && PRED_RE.test(G.rent.name || '')); };
// prédio ou casa: o home.js sabe (inclusive a casa dos pais, sorteada uma vez por vida)
const emPredio = G => { const h = HMx(); if (h && h.predio) return !!h.predio(G); return temCanto(G) && predioFB(G); };
const vizHM = G => { const n = G.hm && G.hm.nb; return n && n.first ? n : null; };
const ele = p => B.gp(p, 'ele', 'ela');
const gAmor = () => { const me = B.me(); if (me.orient === 'g') return me.g; if (me.orient === 'b') return B.pick(['m', 'f']); return me.g === 'f' ? 'm' : 'f'; };
const compat = g => { const me = B.me(); return me.orient === 'b' || (me.orient === 'g' ? g === me.g : g !== me.g); };
const idadePar = () => (B.age() < 18 ? B.clamp(B.age() + B.rand(-1, 1), 12, 17) : Math.max(18, B.age() + B.rand(-4, 4)));
const tirarNpc = p => { const i = p ? B.G.npcs.indexOf(p) : -1; if (i >= 0) B.G.npcs.splice(i, 1); };
const perf = d => { const j = B.G.job; if (j) j.perf = B.clamp((j.perf == null ? 50 : j.perf) + d); };
const promover = () => { const j = B.G.job, d = j && !j.custom ? B.jobDef(j.id) : null; if (!d || j.lvl >= d.ladder.length - 1) return false; j.lvl++; j.yrsLvl = 0; j.raise = 0; return true; };
const vovo = () => B.g('vovô', 'vovó');
// menores de idade: decisões de adulto passam pelos pais, e dinheiro grande vai pra poupança
const menor = () => B.age() < 18;
// mora fora da casa dos pais (casa própria, aluguel, república, ou casado)
const moraFora = () => { const G = B.G, f = G.flags; return !!(G.home || G.rent || ((f.a_morou_sozinho || f.republica) && !f.ya_voltou_pais) || B.spouse()); };
const poupanca = (o = 'cuidaram de tudo') => (menor() ? ` Como você ainda é menor de idade, ${B.parents().filter(p => !p.away).length > 1 ? B.seusPais() : 'seus responsáveis'} ${o} e guardaram boa parte na poupança até você fazer 18.` : '');
const VELHOS = { m: ['Ademir', 'Juvenal', 'Osmar', 'Valdir', 'Geraldo', 'Nestor', 'Benedito', 'Sebastião'], f: ['Cidinha', 'Dirce', 'Neusa', 'Iolanda', 'Zilda', 'Odete', 'Filomena', 'Benedita'] };

// ---------- motor das histórias ----------
// G.flags.s_<k>      = número do capítulo concluído (99 = fim)
// G.flags.s_<k>_y    = ano (G.year) em que o último capítulo aconteceu
// G.flags.s_<k>_y0   = ano em que a história começou
// G.flags.s_<k>_xxx  = memória da história (nomes, rotas, pontos...)
const F = (k, s = '') => 's_' + k + s;
const avanca = (k, n) => { B.setFlag(F(k), n); B.setFlag(F(k, '_y'), B.G.year); if (n === 1) B.setFlag(F(k, '_y0'), B.G.year); };
const fim = k => { B.setFlag(F(k), 99); B.setFlag(F(k, '_y'), B.G.year); };
const get = (k, s) => B.G.flags[F(k, '_' + s)];
const put = (k, s, v = true) => B.setFlag(F(k, '_' + s), v);
const soma = (k, s, d) => { const v = (get(k, s) || 0) + d; put(k, s, v); return v; };
const npcDe = (k, s = 'npc') => { const id = get(k, s); const p = id ? B.npc(id) : null; return p && p.alive ? p : null; };
const desde = k => Math.max(1, B.G.year - (get(k, 'y0') || B.G.year - 1));
// registra um capítulo: id s_<k>_<n>, once, e a condição de encadeamento
// capítulos seguintes respeitam a faixa etária da história (máximo do capítulo 1 + 4 anos) e têm prioridade no sorteio (chain);
// história parada há mais de PARADA anos é encerrada (nada de clube infantil aos 34 anos) com uma linha no diário: o fim dela, contado de longe (SOLTA)
// o que foi feito das histórias que pararam no meio: SOLTA[k](n = último capítulo vivido) devolve a linha, ou nada. RUA: só faz sentido para quem ainda mora no país
const RUA = new Set(['vizinho', 'horta', 'churrasco', 'vereador', 'fantasma', 'vidente', 'viralata', 'pato', 'bolao', 'exchefe', 'baile']);
const SOLTA = {
  admirador: n => (n < 3 ? 'Numa faxina, caiu de um caderno o bilhete do admirador secreto. Você comparou a letra com a de todos os cartões de aniversário que guardou. Não bateu com nenhum, e o bilhete voltou para o caderno.' : 'Choveu no dia daquele encontro com o admirador secreto, e você esperou debaixo da marquise errada. Anos depois, o pipoqueiro contou que do outro lado tinha alguém com uma flor, até fechar. Da flor ele lembra. Do nome, não.'),
  tesouro: n => (n === 1 ? 'O mapa do galo torto estava dentro de um livro de matemática que você doou. Alguém, num sebo, tem agora um tesouro e uma lista de frações.' : n === 2 ? 'Saiu no jornal de Santa Rita do Bobó, página quatro: um borracheiro achou uma caixinha de lata debaixo da mangueira do quintal. Você recortou a notícia e guardou junto com o mapa.' : 'Reformaram a igreja de Santa Rita do Bobó e acharam um baú embaixo do altar. O padre pagou o telhado inteiro e mandou endireitar o galo de lata. Você ficou com a moeda e com o bilhete que dizia onde era.'),
  vizinho: n => { const v = `${get('vizinho', 'g') === 'f' ? 'Dona' : 'Seu'} ${get('vizinho', 'nome') || 'Valdemar'}`; return n < 3 ? `${v} se mudou numa madrugada de terça, sem barulho. No seu capacho ficou um relógio que marca a hora de outro lugar. Você já conferiu todos os fusos. Não é nenhum.` : `A maleta prateada de ${v} continua embaixo da sua cama. Era por uma semana. Você varre em volta, com respeito.`; },
  banda: n => { const b = get('banda', 'nome') || 'Pastel de Vento'; return n === 1 ? `A banda ${b} nunca fez o primeiro show. O grupo de mensagens continua aberto, e todo ano alguém escreve “bora ensaiar?”. Todo mundo responde “bora”.` : n === 2 ? `A banda ${b} acabou sem avisar, numa semana em que ninguém pôde. O vídeo do primeiro show tem 61 visualizações. Umas quarenta são suas.` : n === 3 ? (get('banda', 'marcao') ? 'Marcão Hits, o empresário da banda, largou a música e hoje vende consórcio. Ligou para te oferecer um. Fica com 60%.' : `Invadiram o perfil da banda ${b}, e agora ele vende cadeira de escritório. Nenhum seguidor reclamou. Dois compraram.`) : `Acharam a van da banda ${b} num ferro-velho em Minas. Dentro tinha meia palheta e uma multa no seu nome.`; },
  horta: n => { const x = { tomate: ['tomate', 'tomates'], pimenta: ['pimenta', 'pimentas'] }[get('horta', 'pl')] || ['alecrim', 'temperos']; return n === 1 ? `A horta do balde secou num feriado comprido. No lugar do ${x[0]} nasceu um mamoeiro, que ninguém plantou e que já está mais alto que você.`.replace('do pimenta', 'da pimenta') : n === 2 ? `A horta foi encolhendo até caber de novo no balde de margarina. Os vizinhos voltaram a abrir a porta sem medo de ganhar ${x[1]}.` : get('horta', 'comunidade') ? 'A horta comunitária segue de pé e já trocou duas vezes de dono do regador. Você passou lá, e uma pessoa muito gentil te explicou como se planta tomate.' : 'O chef que comprava da sua horta trocou de fornecedor. No cardápio, o prato continua com o seu nome, e o preço subiu.'; },
  viralata: n => { const d = npcDe('viralata'); return n === 3 ? 'Os cartazes do Duque Frederico III desbotaram nos postes. A família Vasconcelos de Albuquerque arrumou outro cachorro e mandou repintar o retrato da sala. Só a cara.' : d ? `Perguntaram a raça de ${B.first(d)}. Você respondeu “caramelo”. Ele olhou para o outro lado, como quem prefere não corrigir.` : get('viralata', 'adotou') ? 'Chegou uma carta em papel timbrado, atrás de um tal Duque Frederico III, cachorro caramelo. Você olhou a foto, olhou a coleira pendurada e respondeu que ali só tinha morado um vira-lata.' : 'O caramelo que dormia no seu capacho arrumou outra porta, três ruas adiante. Quando você passa, ele levanta, te acompanha até a esquina e volta para o serviço.'; },
  gemeo: n => { const g = get('gemeo', 'nome') || B.g('Juliano', 'Juliana'); return n === 1 ? 'O seu sósia parou de aparecer. Ficou um fiado na padaria, com a sua cara, e você pagou. Meses depois, alguém pagou um seu.' : n === 2 ? `Você e ${g} marcaram de se encontrar no meio do caminho. Faz anos. ${B.g('Os dois adiaram', 'As duas adiaram')} na mesma semana, com a mesma desculpa.` : npcDe('gemeo') ? `${g} cortou o cabelo igual ao seu, no mesmo mês, sem combinar. Vocês já não estranham. A atendente daquela padaria de estrada ainda se benze.` : null; },
  fantasma: n => { const f = get('fantasma', 'nome') || 'Dona Zuleica'; return n === 1 ? 'A TV parou de ligar sozinha às nove da noite. Faz falta: era o único jeito de você lembrar da novela.' : n === 2 ? `${f} escreveu no espelho do banheiro que a novela nova é muito ruim e que vai dormir até estrear a próxima. A louça voltou a ser sua.` : get('fantasma', 'birra') ? `${f} fez as pazes sem avisar. Apareceu um doce inteiro na geladeira e, no vapor do vidro, escrito com o dedo: “esse eu não mordi”.` : `A caixinha com o anel ficou na sua gaveta. ${f} não tocou mais no assunto, mas a gaveta amanhece sempre um dedo aberta.`; },
  bolao: n => { const o = get('bolao', 'nome') || 'Wellington'; return n === 1 ? `O bolão da firma nunca passou de três acertos. ${o} guarda os comprovantes de todos os anos numa pasta chamada “quase”.` : get('bolao', 'rota') === 'fora' ? 'Dois colegas que ganharam o bolão sem você já gastaram tudo e te pediram carta de recomendação. Você escreveu uma linha: “Têm sorte”.' : `${o}, que fugiu com o bolão, mandou um cartão-postal de Porto Seguro para a firma: “depois a gente acerta”. Pregaram no mural, ao lado da escala de férias.`; },
  inventor: n => { const i = get('inventor', 'inv') || 'o pote que encontra a própria tampa', d = i.replace(/^o /, 'do ').replace(/^a /, 'da '); return n === 1 ? `${B.cap(i)} passou anos debaixo de um lençol. Uma visita perguntou o que era. Você disse que era segredo industrial, e a visita pendurou o casaco em cima.` : n === 2 ? `${B.cap(i)} foi parar numa feira de ciências, emprestado para um primo de alguém. Tirou o segundo lugar. O primeiro foi um vulcão.` : get('inventor', 'deal') ? `O lançamento ${d} foi adiado quatro vezes. Na quinta, a fábrica dos tubarões passou a fazer tampa de garrafa. Dizem que a tampa é ótima.` : `Você vendeu onze unidades ${d}, dez delas para parentes. A outra foi para um desconhecido, que mandou foto. A foto está na geladeira.`; },
  futuro: n => (n === 1 ? 'A segunda carta do futuro nunca chegou. Você foi ao correio perguntar. O rapaz do balcão procurou no sistema e disse que ainda não tinha sido postada.' : n === 2 ? 'As cartas do futuro pararam de vir. Por educação, você comprou um selo e deixou na gaveta. Um dia alguém vai ter que escrever.' : 'A última carta do futuro nunca chegou, e você não soube o que vinha depois do guarda-chuva amarelo. Quando chove, ainda dá uma olhada na fila da lotérica.'),
  et: n => { const e = get('et', 'nome') || 'Blorp'; return n === 1 ? `${e} parou de aparecer no quintal. Toda lua cheia some um pão de queijo da mesa, e em casa culpam você.` : n === 2 ? `${e} se mudou do seu guarda-roupa sem se despedir. Deixou as meias emparelhadas e um bilhete em tom de novela: “Um dia... você vai... entender.”` : 'A antena da TV sumiu do telhado numa madrugada, e em casa culparam o vento. Na grama ficou um círculo queimado. No seu guarda-roupa, uma meia a mais.'; },
  masterbobo: n => (n === 1 ? 'O MasterBobo nunca respondeu à sua inscrição e saiu do ar no ano seguinte. O seu vídeo ficou na internet, com 212 visualizações. O gato do vizinho tem fã-clube.' : n === 2 ? 'A temporada do MasterBobo foi cancelada antes da semifinal, por causa de um flambado que subiu na cortina. Hoje o Chef Jean-Pierre Bobô vende pastel na praia. Quando te viu na fila, caprichou no recheio.' : `A final do MasterBobo nunca foi ao ar: a emissora pôs futebol no lugar. ${get('masterbobo', 'rival') || 'O outro finalista'} ligou para perguntar se você também tinha ficado com o avental. Tinha.`),
  cartas: n => { const p = get('cartas', 'nome') || 'Yui'; return n < 3 ? `As cartas de ${p} foram ficando curtas, até virar um cartão de Natal por ano. O último veio com uma foto. Você levou um tempo para achar quem era.` : get('cartas', 'rota') === 'adiou' ? `Chegou um pacote de ${p}. Eram as suas cartas, todas, em ordem, com um bilhete: “para você ver como escrevia bem”.` : `O encontro com ${p} foi adiado tantas vezes que virou assunto de carta. Na última, vocês marcaram de novo. Ninguém pôs o ano.`; },
  vidente: n => (n === 3 && get('vidente', 'pagou') ? 'Você apostou o número do guardanapo de Madame Clotilde na loteria, na rifa da igreja e no bingo. Anos depois, por acaso, descobriu o que era: o telefone dela.' : 'No lugar da barraca de Madame Clotilde vendem agora capinha de celular. O rapaz te entregou um envelope, deixado “para a pessoa do chiclete, que passa numa quinta”. Era quinta. Dentro, um chiclete de menta.'),
  castelo: n => (n === 1 ? 'O cartório da Toscana devolveu os seus papéis: faltava um carimbo. Quando você mandou o carimbo, faltavam os papéis. O castelo continua lá, sem dono e sem pressa.' : n === 2 ? (get('castelo', 'rota') === 'justica' ? `Saiu a decisão sobre o Castello di Bobolino: o tribunal deu o castelo aos 47 gatos, por tempo de moradia. ${B.cap(get('castelo', 'tia') || 'tia Neusa')} recorreu.` : 'Interditaram o Castello di Bobolino por causa do telhado. Saiu todo mundo, menos os gatos. Você guardou a chave, que pesa meio quilo.') : get('castelo', 'pousada') ? 'A Pousada do Castelo fechou depois de umas temporadas, com nota 4,1. A reclamação era sempre a mesma: quem escolhia o quarto eram os gatos.' : 'O Castello di Bobolino foi tombado pelo governo de lá. Você não pode vender nem consertar. Recebe um calendário por ano, com foto dos gatos.'),
  churrasco: n => { const v = `${get('churrasco', 'g') === 'f' ? 'Dona' : 'Seu'} ${get('churrasco', 'nome') || 'Valdomiro'}`; return n === 1 ? `O duelo de churrasco com ${v} foi marcado, e choveu. Marcaram de novo, e choveu de novo. A rua parou de olhar a previsão do tempo e passou a perguntar se vai ter duelo.` : n === 2 ? `${v} vendeu a casa sem marcar a revanche. Deixou no seu portão o pegador de carne, limpo, com um laço. Você ainda não decidiu se é presente ou provocação.` : `Cancelaram a Copa do Espeto por excesso de fumaça. A picanha já estava comprada. Você e ${v} dividiram, cada um do seu lado do muro.`; },
  pato: n => (n === 1 ? 'Você voltou ao parque, e o pato da cicatriz não estava mais lá. O guarda explicou que ele foi transferido. Por comportamento.' : n === 2 ? 'O pato da cicatriz parou de aparecer na janela. No primeiro mês você dormiu melhor. No segundo, deixou um pouco de milho no parapeito.' : `${B.cap(get('pato', 'nome') || 'o pato da cicatriz')} apareceu do outro lado da rua com cinco patinhos em fila. Passaram olhando para a frente. O último virou a cabeça e guardou o seu rosto.`),
  golpe: n => { const p = get('golpe', 'nome') || 'Capitão Richard', r = get('golpe', 'rota'); return n < 3 ? `O perfil de ${p} saiu do ar. Semanas depois chegou outra solicitação de amizade, de outro nome, com a mesma foto e o mesmo “eu ver seu perfil”. Você respondeu: “de novo, amor?”.` : r === 'vitima' ? `O banco escreveu, anos depois: o caso de ${p} foi arquivado, porque ${p} não existe. Você guardou a carta na pasta do imposto.` : r === 'policia' ? `Ligaram da delegacia: pegaram quem escrevia por ${p}. Era um rapaz de 22 anos, com quarenta celulares e uma apostila de português. A sua conversa virou material de treinamento.` : `${p} pagou metade da taxa que você inventou e mandou um poema pelo resto. Você releu o poema. Era o mesmo.`; },
  bike: n => (n === 1 ? 'A bicicleta da volta ao Brasil virou cabide. Quinze mil quilômetros de camisa passada.' : n === 2 ? 'A volta ao Brasil parou no Sul, “só até passar o frio”. O mapa continua na parede, com um alfinete na serra e o resto do país esperando.' : 'Você voltou da volta ao Brasil de ônibus, com a bicicleta no bagageiro. Faltava um pedaço do mapa. Quando perguntam, você explica que o país é que era grande.'),
  figurante: n => { const f = get('figurante', 'tit') || 'O Último Pastel'; return n === 1 ? `Passou “${f}” na TV, de madrugada. Você aparece por um segundo e meio, de costas. Fotografou a tela e mandou para a família inteira.` : n === 2 ? `Cortaram a sua fala de “${f}” na montagem. O diretor mandou uma carta pedindo desculpas ao pão.` : `“${f}” nunca estreou. Os rolos ficaram presos na produtora, por uma dívida de marmita. Você ainda sabe chorar em três velocidades e já usou duas na fila do banco.`; },
  celular: n => { const X = B.sys.exterior, nm = (s, g) => { const c = B.G.country; try { return c && c !== 'BR' && B.COUNTRIES[c].lang !== 'pt' && X && X.localiza ? X.localiza(s, g, c) : s; } catch (e) { return s; } }, m = nm('Marlene', 'f'), o = nm('Osvaldo', 'm'), r = get('celular', 'rota'); return n === 1 ? 'A operadora desligou o último sinal do celular de flip. A mensagem final dizia: “boa noite, de qualquer jeito. M.”' : n === 2 ? `Você passou pela Rua das Acácias, 42. A janela estava com outra cortina. A recepcionista contou que Dona ${m} casou com um senhor do bingo e mudou de número.` : r === 'verdade' ? `Dona ${m} ganhou o prêmio maior do bingo de quinta: um celular novo. A primeira mensagem foi para você, só com letra maiúscula.` : r === 'fingir' ? `Na última mensagem, Dona ${m} pediu: “agora assina com o seu nome”. Você assinou. Ela mandou o mesmo coração.` : `A pista de ${o} acabou numa loja fechada. O dono da loja ao lado disse que ele também vivia perguntando por alguém, uma tal de ${m}. Você levou o recado até a janela dela.`; },
  restaurante: n => { const v = get('restaurante', 'vo') || 'Vó Dita', r = `Cantinho ${v.startsWith('Vô') ? 'do' : 'da'} ${v}`, viva = !get('restaurante', 'npc') || !!npcDe('restaurante'); return !viva ? `O ${r} fechou numa segunda-feira, dia em que já não abria. Você ficou com o caderno de contas e com a receita do tropeiro, sem as quantidades.` : n === 1 ? `O ${r} se salvou${get('restaurante', 'pts') ? ' com a sua metade e uma ideia' : ' sozinho'}: ${v} passou a cobrar mais caro de quem reclama. A dívida acabou em dois anos.` : n === 2 ? `O ${r} se salvou sem festa. A fila voltou, e ${v} voltou a reclamar da fila.` : `O McBobo's fechou, e o ${r} continua do mesmo tamanho. ${v} mandou uma marmita para o gerente, com um bilhete: “come tudo”.`; },
  exchefe: n => { const p = npcDe('exchefe'); if (!p) return null; const e = B.first(p), r = get('exchefe', 'rota'); return n < 3 ? `${e} mudou de filial. O RH mandou um e-mail de despedida com uma foto bonita. Era uma foto das férias de vocês, cortada no meio.` : r === 'salvou' ? `${e} descobriu quem consertou aquela planilha: só você põe ponto no CEP. Chegou um café na sua mesa, sem bilhete, e nunca se falou nisso.` : r === 'deixou' ? `A diretoria achou o erro da planilha e culpou o programa. ${e} segue na carreira e até hoje não sabe que você sabia.` : `${e} pediu as contas antes da tal conversa sobre a planilha. O seu e-mail continua marcado como não lido.`; },
  vovoinf: () => 'A internet te esqueceu numa terça-feira. Na quarta, a moça da farmácia pediu uma foto. Você fez a pose antiga.',
  baile: () => { const t = `${get('baile', 'g') === 'f' ? 'Dona' : 'Seu'} ${get('baile', 'nome') || 'Ademir'}`; return B.partner() ? `${t} soube que você arranjou companhia e mandou pelo clube um pedaço de bolo de fubá. Vieram dois garfos.` : `${t} arranjou outro par no baile: uma cadeira, na beira da pista. Nas músicas lentas, olha para a porta.`; },
  vereador: n => (n === 1 ? `A eleição passou, e a sua candidatura não. Sobraram novecentos santinhos com o número ${get('vereador', 'num') || 'errado'}. O verso é ótimo para lista de mercado.` : `O partido trocou o seu nome, na última hora, pelo de um radialista. O número ${get('vereador', 'num') || 'da campanha'} continua pintado no muro, em frente ao buraco. O buraco também continua.`)
};
const MAX1 = {}, KEYS = new Set(), PARADA = 4;
const cap = (k, n, d) => {
  const extra = d.cond;
  KEYS.add(k);
  if (n === 1) MAX1[k] = d.max ?? 120;
  const base = n === 1
    ? G => G.flags[F(k)] == null
    : G => G.flags[F(k)] === n - 1 && G.year > G.flags[F(k, '_y')];
  return B.ev(Object.assign({ min: 0, max: n === 1 ? 120 : Math.min(120, (MAX1[k] ?? 116) + 4), p: 0.6 }, d, {
    id: `s_${k}_${n}`, once: true, chain: n > 1,
    cond: G => base(G) && (!extra || extra(G))
  }));
};
B.on('year', G => {
  if (G.dead) return;
  if (G.prison) return; // a vida lá fora espera
  for (const k of KEYS) {
    const n = G.flags[F(k)];
    if (!(typeof n === 'number' && n >= 1 && n < 99 && G.year - (G.flags[F(k, '_y')] ?? G.year) > PARADA)) continue;
    fim(k); B.setFlag(F(k), 100); // 100 = parou no meio (não conta como história concluída)
    let t = null; try { if (SOLTA[k] && !(RUA.has(k) && B.away())) t = SOLTA[k](n, G); } catch (e) { console.error('solta', k, e); }
    if (t) { B.log(t, '', { e: 1 }); break; } // uma por ano
  }
}, 88);

// ======================================================================
// 1. ADMIRADOR SECRETO (13+)
// ======================================================================
{
const K = 'admirador';
const guarda = c => { put(K, 'g', c.g); put(K, 'nome', c.n); };
cap(K, 1, {
  min: 13, max: 16, p: 0.06, cond: () => B.inSchool(), // a história inteira é de cantina, recreio e quadra
  setup: G => { const g = gAmor(); return { g, n: B.freshName(g, G.country) }; },
  icon: '💌', dx: 'O bilhete do admirador secreto', title: 'Um bilhete misterioso',
  text: () => `Você abriu ${B.inSchool() ? 'o caderno' : 'a bolsa'} e de dentro caiu um bilhete dobrado em formato de coração: "Seu sorriso ilumina mais que a lâmpada da cantina. — A.S." Mais nada. Nem um emoji.`,
  choices: [
    { t: 'Guardar o bilhete (e reler 40 vezes)', fx: (G, c) => { avanca(K, 1); guarda(c); S('hap', 5); return 'Você fingiu que não ligou. Depois leu o bilhete contra a luz, procurando digital, perfume e DNA.'; } },
    { t: 'Responder com outro bilhete no mesmo lugar', fx: (G, c) => { avanca(K, 1); guarda(c); put(K, 'resp'); S('hap', 4); return 'Você escreveu "Quem é você?" com a sua melhor letra e passou corretivo três vezes. No dia seguinte, o bilhete tinha sumido.'; } },
    { t: 'Ler em voz alta pra todo mundo', sub: 'zoeira', fx: () => { fim(K); S('karma', -4); return ruim('Todo mundo riu. Você riu. E alguém, em algum canto, não riu nada. Os bilhetes pararam ali.'); } }
  ]
});
cap(K, 2, {
  p: 0.65, setup: () => ({ a: one(B.friends()) }),
  icon: '💌', dx: 'Mais bilhetes do admirador', title: 'Mais bilhetes',
  text: () => `Os bilhetes não pararam. ${get(K, 'resp') ? 'A resposta veio: "Alguém que te vê todo dia, mas que você nunca vê." Ótimo, isso ajuda MUITO.' : 'Agora chega um por semana, sempre no mesmo lugar.'} O último dizia: "Eu sei que você odeia uva-passa no arroz. Eu também." Essa pessoa conhece seus segredos mais profundos.`,
  choices: [
    { t: 'Montar um mural de suspeitos com barbante vermelho', fx: () => { avanca(K, 2); S('int', 2); return 'Sua parede virou episódio de série policial: fotos, setas, barbante e um ponto de interrogação gigante. Suspeitos: metade da cidade.'; } },
    { t: 'Deixar um bombom junto com a resposta', fx: () => { avanca(K, 2); B.money(-P(10)); S('hap', 3); return ok('O bombom sumiu. No lugar, apareceu um desenho seu, a lápis. Meio torto, mas feito com muito sentimento.'); } },
    { t: (G, c) => `Pedir ajuda pra ${B.first(c.a)}`, cond: (G, c) => !!c.a, fx: (G, c) => { avanca(K, 2); B.bond(c.a, 5); return `Vocês passaram ${B.inSchool() ? 'o recreio' : 'a tarde'} analisando caligrafia. Conclusão de ${B.first(c.a)}: "A pessoa escreve o 'a' igualzinho ao seu." Isso não ajudou em nada.`; } }
  ]
});
cap(K, 3, {
  p: 0.65, icon: '🌹', dx: 'O encontro com o admirador', title: 'O encontro marcado',
  text: () => `Um novo bilhete, com a letra mais tremida que nunca: "${B.inSchool() ? 'Sexta, depois da aula, na quadra' : 'Sábado, às seis da tarde, na praça do coreto'}. Vou estar com uma flor. Se a floricultura estiver fechada, vai ser um pirulito." Seu coração disparou feito alarme de carro às 3 da manhã.`,
  choices: [
    { t: 'Ir, com a melhor roupa', fx: () => { avanca(K, 3); S('look', 2); return 'Você passou duas horas escolhendo uma roupa que parecesse que você não escolheu nada.'; } },
    { t: 'Ir, mas levar a turma escondida', fx: () => { avanca(K, 3); put(K, 'plateia'); return 'A turma topou na hora e levou até pipoca. Discrição: zero.'; } },
    { t: 'Amarelar e ficar em casa', fx: () => { fim(K); S('hap', -6); B.memory('Nunca descobriu quem era o admirador secreto', '💌'); return ruim(`Você ficou em casa vendo novela. Os bilhetes pararam. Até hoje você olha desconfiad${B.o()} pra todo mundo que usa caneta azul.`); } }
  ]
});
cap(K, 4, {
  p: 0.7,
  setup: G => {
    const g = get(K, 'g') || gAmor();
    // só um amigo de idade compatível pode ser o admirador (nada de adulto com menor)
    const amigos = B.friends().filter(p => p.g === g && B.romanceAge(p.age) === p.age && Math.abs(p.age - B.age()) <= 5);
    const tw = amigos.length && B.chance(0.35) ? B.pick(amigos) : null;
    return { g, tw, nome: tw ? B.first(tw) : (get(K, 'nome') || B.freshName(g, G.country)) };
  },
  icon: '💘', dx: 'Quem era o admirador secreto', title: 'A revelação',
  text: (G, c) => {
    const jovem = B.age() < 18;
    const quem = c.tw ? `${c.nome}, ${gg(c.g, 'seu amigo', 'sua amiga')} de tantos anos` : `${c.nome}, ${gg(c.g, jovem ? 'aquele menino' : 'aquele moço', jovem ? 'aquela menina' : 'aquela moça')} que sempre ficava ${gg(c.g, 'vermelho', 'vermelha')} quando você passava`;
    return `Na hora marcada, lá estava: ${quem}, segurando ${B.pick(['uma rosa', 'um girassol meio murcho', 'um pirulito em formato de coração'])} e tremendo mais que vara verde. ${get(K, 'plateia') ? 'Escondida ali perto, a turma soltou um "UHUUUL" nada discreto. ' : ''}"Fui eu. Todos os bilhetes."`;
  },
  choices: [
    { t: 'Dar uma chance pro amor', cond: () => !B.partner(), fx: (G, c) => {
      let p = c.tw;
      if (p) { p.rel = 'namorado'; B.bond(p, 20); } else p = B.newNpc({ rel: 'namorado', g: c.g, first: c.nome, age: idadePar(), bond: 75 });
      fim(K); S('hap', 15); B.memory(`Descobriu que ${gg(c.g, 'o admirador secreto', 'a admiradora secreta')} era ${B.first(p)}`, '💌');
      return ok(`Você sorriu e disse: "Demorou, hein?" Vocês começaram a namorar ali mesmo. Os bilhetes continuam. Agora vêm assinados.`);
    } },
    { t: 'Contar que o coração já tem dono', cond: () => !!B.partner(), fx: (G, c) => {
      if (!c.tw) B.newNpc({ rel: 'amigo', g: c.g, first: c.nome, age: idadePar(), bond: 65 });
      fim(K); S('karma', 3); B.memory(`Descobriu quem mandava os bilhetes secretos: ${c.nome}`, '💌');
      return `Você agradeceu, explicou com carinho que já tinha alguém e guardou os bilhetes numa caixinha. ${c.nome} entendeu — e ${c.tw ? 'continuou sendo' : 'virou'} ${gg(c.g, 'um amigo querido', 'uma amiga querida')}.`;
    } },
    { t: (G, c) => (c.tw ? 'Continuar só na amizade' : 'Propor uma amizade'), fx: (G, c) => {
      if (c.tw) B.bond(c.tw, 10); else B.newNpc({ rel: 'amigo', g: c.g, first: c.nome, age: idadePar(), bond: 70 });
      fim(K); S('hap', 4); B.memory(`Ganhou ${gg(c.g, 'um amigo', 'uma amiga')} dos bilhetes secretos`, '💌');
      return `${c.nome} riu de nervoso e topou. Vocês viraram a dupla mais bem escrita da cidade: até hoje trocam bilhetes, só que agora sobre fofoca.`;
    } }
  ]
});
}

// ======================================================================
// 2. O MAPA DO TESOURO DO AVÔ (10+)
// ======================================================================
{
const K = 'tesouro';
const quem = () => get(K, 'quem') || 'do seu bisavô Juvenal';
const vo = () => get(K, 'vo') || 'seu bisavô Juvenal';
cap(K, 1, {
  min: 10, max: 40, p: 0.025,
  setup: () => {
    const avs = B.allNpcs('avo');
    const a = one(avs.filter(p => p.g === 'm')) || one(avs);
    if (!a) return { quem: 'do seu bisavô Juvenal', vo: 'seu bisavô Juvenal' };
    return { quem: a.g === 'f' ? `da sua avó ${B.first(a)}` : `do seu avô ${B.first(a)}`, vo: (a.g === 'f' ? 'vó ' : 'vô ') + B.first(a) };
  },
  icon: '🗺️', dx: 'O mapa do tesouro', title: 'Um mapa no baú',
  text: (G, c) => `Fuçando o baú velho ${c.quem}, você achou um mapa desenhado à mão num papel de pão: um X vermelho, uma mangueira, uma igreja e o aviso "NÃO CONTE PRA SUA TIA". Embaixo, uma rima: "Onde o galo canta torto, dorme o tesouro guardado no horto."`,
  choices: [
    { t: 'Guardar segredo e estudar o mapa', fx: (G, c) => { avanca(K, 1); put(K, 'quem', c.quem); put(K, 'vo', c.vo); S('int', 2); return 'Você escondeu o mapa dentro do livro de matemática, o único lugar da casa onde ninguém jamais olharia.'; } },
    { t: 'Mostrar pra família no almoço de domingo', fx: (G, c) => { avanca(K, 1); put(K, 'quem', c.quem); put(K, 'vo', c.vo); put(K, 'fam'); return 'Metade da família riu. A outra metade ficou estranhamente quieta. Sua tia perguntou, bem casual, onde você ia guardar o papel.'; } },
    { t: 'Usar o papel pra embrulhar pão', fx: () => { fim(K); return 'Era só um rabisco velho. Ou era? Você nunca saberá. O pão estava ótimo.'; } }
  ]
});
cap(K, 2, {
  p: 0.6, icon: '🐓', dx: 'A pista do tesouro', title: 'Onde o galo canta torto',
  text: () => `O mapa não sai da sua cabeça. "Onde o galo canta torto" só pode ser Santa Rita do Bobó, a cidadezinha onde ${vo()} nasceu. A igreja de lá tem um galo de lata entortado por um raio em 1971.`,
  choices: [
    { t: () => `Decifrar o resto sozinh${B.o()}`, fx: () => { avanca(K, 2); if (esperto()) { S('int', 3); return ok('Contando os passinhos desenhados no mapa a partir da igreja, você matou a charada: a mangueira fica no quintal da antiga casa da família.'); } return 'Você passou um mês decifrando e concluiu que o X era... um X. Mas pelo menos acertou a cidade.'; } },
    { t: () => `Comprar um detector de metais (${R$(P(900))})`, cond: () => B.cash() >= P(900), fx: () => { B.money(-P(900)); avanca(K, 2); put(K, 'detector'); return 'O detector apita pra tudo: tampinha, prego, a obturação do seu tio. Mas você se sente arqueólog' + B.o() + ' de filme.'; } },
    { t: 'Esquecer essa história', fx: () => { fim(K); return 'O mapa voltou pro baú. Às vezes, de madrugada, você sonha com um galo torto.'; } }
  ]
});
cap(K, 3, {
  p: 0.6, icon: '⛏️', dx: 'A escavação do tesouro', title: 'A escavação',
  text: () => `${menor() ? 'Você convenceu ' + (B.parents().filter(p => !p.away).length > 1 ? B.seusPais() : 'seus responsáveis') + ' a passar o fim de semana em Santa Rita do Bobó e levou uma pá emprestada na mala' : 'Você foi até Santa Rita do Bobó com uma pá emprestada'}. A antiga casa virou a Borracharia do Tonhão, e a mangueira continua lá. ${get(K, 'fam') ? 'Metade da família veio junto. A tia veio de óculos escuros, com pá própria. ' : ''}Tonhão cruzou os braços: "Cavar no meu quintal? Só com autorização."`,
  choices: [
    { t: () => `Pagar o Tonhão pra deixar cavar (${R$(P(500))})`, cond: () => B.cash() >= P(500), fx: () => { B.money(-P(500)); avanca(K, 3); return 'Tonhão aceitou e ainda emprestou uma lanterna. A dois metros de profundidade, a pá bateu numa caixinha de lata: dentro, uma moeda antiga e um bilhete — "embaixo do altar da padroeira".'; } },
    { t: () => `Cavar de madrugada, escondid${B.o()}`, sub: 'arriscado', cond: () => B.age() >= 16, fx: () => { avanca(K, 3); if (L(0.6)) return 'Às 3h da manhã, sob a lua, você achou uma caixinha de lata com uma moeda antiga e um bilhete: "embaixo do altar da padroeira".'; S('hea', -4); return ruim('Tonhão te pegou com a lanterna e você caiu no buraco de susto. Depois de ouvir a história, ele mesmo ajudou a cavar: acharam uma moeda antiga e um bilhete apontando pro altar da igreja.'); } },
    { t: 'Contar tudo pro Tonhão e oferecer sociedade', fx: () => { avanca(K, 3); put(K, 'socio'); return '"Meu avô falava desse tesouro!", gritou Tonhão. Vocês cavaram juntos e acharam uma caixinha com uma moeda antiga e uma pista: "embaixo do altar da padroeira".'; } }
  ]
});
cap(K, 4, {
  p: 0.65, icon: '💰', dx: 'O baú do tesouro', title: 'O baú do altar',
  text: () => `Com autorização do padre (e uma doação generosa pra quermesse), você levantou a pedra solta do altar de Santa Rita. Lá embaixo, um baú enferrujado com as iniciais de ${vo()} gravadas na tampa.`,
  choices: [
    { t: 'Abrir o baú ali mesmo', fx: () => {
      fim(K); const r = Math.random() - sorte();
      if (r < 0.4) {
        let v = P(B.rand(120000, 400000)); const ext = [];
        if (get(K, 'fam')) { v = Math.round(v * 0.6); ext.push('a tia levou 40% "por direito"'); }
        if (get(K, 'socio')) { v = Math.round(v * 0.75); ext.push('o Tonhão ficou com a parte dele'); }
        B.money(v); S('hap', 15); B.memory(`Achou o tesouro de ${vo()}`, '🗺️');
        return ok(`MOEDAS DE OURO! Do século retrasado! Depois de ${menor() ? B.quemCria('vender', 'venderem') : 'vender'} pra um colecionador${ext.length ? ' (e ' + ext.join(' e ') + ')' : ''}, sobraram ${R$(v)} pra você.${poupanca('receberam o dinheiro')}`);
      }
      if (r < 0.75) { const v = P(8000); B.money(v); S('hap', 10); B.memory(`Achou as cartas de amor de ${vo()}`, '💌'); return `Dentro: cartas de amor de ${vo()}, escritas à mão, e uma caderneta de poupança de ${B.G.year - 48} que, corrigida, rendeu ${R$(v)}. O verdadeiro tesouro era o romance. E os ${R$(v)}.${poupanca('resgataram a caderneta')}`; }
      B.skill('culinaria', 15); B.addItem({ kind: 'item', name: 'Receita secreta do pastel da família', icon: '📜', value: P(5000) }); B.memory('Herdou a receita secreta do pastel da família', '📜');
      return `O tesouro era a receita secreta do pastel de ${vo()}, a mesma que a tia tentou descobrir por 30 anos. Daí o aviso no mapa.`;
    } },
    { t: 'Levar o baú lacrado pra família abrir junta', fx: () => {
      fim(K); const v = P(B.rand(30000, 90000)); B.money(v); S('karma', 5); B.parents().forEach(p => B.bond(p, 8)); B.memory(`Abriu o baú de ${vo()} com a família`, '🗺️');
      return ok(`No almoço de domingo, o baú foi aberto na mesa, entre a farofa e o pudim: joias antigas, fotos e cartas. Vendidas as joias, cada um ficou com uma parte. A sua deu ${R$(v)}. Até a tia chorou.${poupanca('receberam a sua parte')}`);
    } },
    { t: 'Doar o baú pro museu da cidade', fx: () => { fim(K); S('karma', 8); B.fame(3); S('hap', 6); B.memory(`Doou o tesouro de ${vo()} ao museu de Santa Rita`, '🏛️'); return ok(`O baú virou a atração principal do Museu de Santa Rita do Bobó, com uma placa: "Doação de ${B.name(B.me())}". O galo torto da igreja nunca pareceu tão orgulhoso.`); } }
  ]
});
}

// ======================================================================
// 3. O VIZINHO MISTERIOSO (18+)
// ======================================================================
{
const K = 'vizinho';
const viz = () => `${get(K, 'g') === 'f' ? 'Dona' : 'Seu'} ${get(K, 'nome') || 'Valdemar'}`;
const vg = (m, f) => gg(get(K, 'g'), m, f);
cap(K, 1, {
  min: 18, max: 70, p: 0.03,
  cond: G => emPredio(G), // história de prédio: elevador, corredor, condomínio (inclusive o prédio dos pais)
  setup: G => { const g = B.pick(['m', 'f']), v = vizHM(G); let n = B.freshName(g, G.country); if (v && n === v.first) n = B.freshName(g, G.country); return { g, n }; },
  icon: '🕶️', title: (G, c) => gg(c.g, 'O vizinho novo', 'A vizinha nova'),
  text: (G, c) => `Alguém se mudou pro apartamento ao lado do seu: ${c.g === 'f' ? 'Dona' : 'Seu'} ${c.n}. Usa óculos escuros até no elevador, recebe caixas à meia-noite e, quando perguntam o que faz da vida, responde: "Importação." De quê? "Coisas."`,
  choices: [
    { t: 'Investigar discretamente', fx: (G, c) => { avanca(K, 1); put(K, 'g', c.g); put(K, 'nome', c.n); return `Você comprou um binóculo "pra observar passarinho". Curiosamente, todos os passarinhos moram na janela ${gg(c.g, 'do vizinho', 'da vizinha')}.`; } },
    { t: 'Levar um bolo de boas-vindas', fx: (G, c) => { avanca(K, 1); put(K, 'g', c.g); put(K, 'nome', c.n); S('karma', 2); return `${viz()} pegou o bolo com luvas de couro e fechou a porta. Dez minutos depois, devolveu a forma lavada, seca e... etiquetada.`; } },
    { t: 'Cada um com sua vida', fx: (G, c) => { fim(K); return `Você não se meteu. Um ano depois, ${gg(c.g, 'o vizinho', 'a vizinha')} sumiu de madrugada deixando só uma samambaia. Mistério eterno.`; } }
  ]
});
cap(K, 2, {
  p: 0.6, icon: '📞', dx: 'O código do vizinho estranho', title: 'O pato voa à meia-noite',
  text: () => `Do corredor, você ouviu ${viz()} ao telefone, em voz baixa: "O pato voa à meia-noite. Repito: o pato voa à meia-noite." Depois, silêncio. E um barulho de liquidificador.`,
  choices: [
    { t: 'Fotografar a janela com zoom', fx: () => { avanca(K, 2); if (L(0.5)) return 'Na foto dá pra ver uma estante com 14 relógios, cada um num fuso horário diferente. Suspeitíssimo.'; return 'A foto saiu tremida, mas você jura que tem um mapa-múndi cheio de alfinetes vermelhos lá dentro.'; } },
    { t: 'Perguntar direto, no elevador', fx: () => { avanca(K, 2); return `"Pato? Ah, é a receita de pato no tucupi da minha avó", respondeu ${viz()}, sorrindo. Você não acreditou. E percebeu que ${vg('ele', 'ela')} percebeu que você não acreditou.`; } },
    { t: 'Montar um dossiê no grupo do condomínio', fx: () => { avanca(K, 2); put(K, 'fofoca'); S('karma', -2); return 'Em duas horas o grupo tinha 87 mensagens, 3 teorias da conspiração e a síndica pedindo "respeito, gente". Você virou celebridade do prédio.'; } }
  ]
});
cap(K, 3, {
  p: 0.6, icon: '💼', dx: 'A maleta do vizinho', title: 'A maleta',
  text: () => `3h da manhã. Batem na sua porta: é ${viz()}, de sobretudo, com uma maleta prateada. "Preciso que guarde isto por uma semana. Não abra. Não conte a ninguém. Confio em você${get(K, 'fofoca') ? ', apesar daquele grupo do condomínio' : ''}."`,
  choices: [
    { t: 'Guardar sem abrir', fx: () => { avanca(K, 3); S('karma', 3); return 'Você guardou a maleta embaixo da cama e dormiu de olho aberto por sete noites seguidas.'; } },
    { t: 'Guardar... e abrir escondido', sub: 'curiosidade', fx: () => { avanca(K, 3); put(K, 'abriu'); return 'Dentro: cinco passaportes com nomes diferentes, uma peruca ruiva e um pacote de biscoito de polvilho. Você fechou rapidinho e fingiu que nada aconteceu.'; } },
    { t: 'Recusar e fechar a porta', fx: () => { fim(K); B.memory(`${vg('O vizinho misterioso', 'A vizinha misteriosa')} sumiu sem explicação`, '🕵️'); return `Na mesma noite, ${vg('o vizinho', 'a vizinha')} sumiu. O apartamento ficou vazio, só com uma samambaia e um bilhete: "Entendo. Adeus."`; } }
  ]
});
cap(K, 4, {
  p: 0.65, setup: () => ({ r: B.pick(['espiao', 'espiao', 'novela', 'selos']) }),
  icon: '🕵️', title: () => vg('A verdade sobre o vizinho', 'A verdade sobre a vizinha'),
  text: () => `Passada a semana combinada (que durou bem mais que uma semana), ${viz()} veio buscar a maleta. Tirou os óculos escuros pela primeira vez, olhou nos seus olhos e disse: "Você merece saber a verdade."`,
  choices: [
    { t: 'Querer saber a verdade', fx: (G, c) => {
      fim(K); const bronca = get(K, 'abriu') ? ' Ah, e da próxima vez, feche os trincos do jeito que estavam.' : '';
      if (c.r === 'espiao') {
        const v = P(40000); B.money(v); B.addItem({ kind: 'item', name: 'Relógio de espião aposentado', icon: '⌚', value: P(15000) }); B.memory(`Guardou a maleta de ${vg('um espião aposentado', 'uma espiã aposentada')}`, '🕵️');
        return ok(`"Fui ${vg('agente secreto', 'agente secreta')} por 30 anos. Estou ${vg('aposentado', 'aposentada')}, mas uns velhos inimigos..." ${vg('Ele', 'Ela')} deixou ${R$(v)} "pelo silêncio" e um relógio com um botão que você foi orientad${B.o()} a NUNCA apertar.${bronca}`);
      }
      if (c.r === 'novela') {
        B.fame(8); B.followers(B.rand(2000, 20000)); B.memory(`Inspirou ${B.g('o protagonista', 'a protagonista')} de uma novela`, '📺');
        return ok(`"Sou ${vg('autor', 'autora')} de novela. Estava pesquisando um personagem misterioso... e você virou inspiração ${B.g('pro protagonista curioso', 'pra protagonista curiosa')}!" A novela "Vizinhos Perigosos" estreou no horário nobre e todo mundo sabe que o personagem é você.${bronca}`);
      }
      B.addItem({ kind: 'item', name: 'Selo raríssimo de 1843', icon: '📮', value: P(25000) }); B.memory(`Ganhou um selo raro ${vg('do vizinho colecionador', 'da vizinha colecionadora')}`, '📮');
      return `"Sou ${vg('colecionador', 'colecionadora')} de selos. A maleta tinha o selo mais raro do país e um colecionador rival estava me seguindo." De gratidão, ${vg('ele', 'ela')} te deu um selo raríssimo, que vale mais que um carro popular.${bronca}`;
    } },
    { t: 'Pedir que continue sendo um mistério', fx: () => { fim(K); S('hap', 5); B.memory(`Escolheu não saber o segredo ${vg('do vizinho', 'da vizinha')}`, '🕵️'); return `${viz()} sorriu, apertou sua mão e foi embora. Desde então, todo Natal aparece um panetone na sua porta, sem remetente.`; } }
  ]
});
}

// ======================================================================
// 4. BANDA DE GARAGEM RUMO AO ESTRELATO (14+)
// ======================================================================
{
const K = 'banda';
const NOMES = ['Os Boletos Atrasados', 'Pastel de Vento', 'Gato Molhado', 'Os Inadimplentes', 'Farofa Elétrica', 'Sinal Fechado', 'Feijão Requentado', 'Os Encaminhados do Zap'];
const nome = () => get(K, 'nome') || 'Pastel de Vento';
const inst = () => get(K, 'inst') || 'canto';
const outro = () => (inst() === 'bateria' ? 'guitarrista' : 'baterista');
const entra = (c, k, txt) => { avanca(K, 1); put(K, 'nome', c.n); put(K, 'inst', k); put(K, 'hype', 0); B.skill(k, 5); S('hap', 5); return txt; };
cap(K, 1, {
  min: 14, max: 28, p: 0.035,
  setup: () => ({ n: B.pick(NOMES), a: one(B.friends()) }),
  icon: '🎸', title: 'Bora montar uma banda?',
  text: (G, c) => `${c.a ? B.first(c.a) : 'Um conhecido'} te chamou pra montar uma banda na garagem do tio. O nome já está decidido: "${c.n}". Só falta o resto: instrumentos, talento e vizinhos tolerantes.`,
  choices: [
    { t: 'Assumir o vocal', fx: (G, c) => entra(c, 'canto', 'Você ensaiou no chuveiro até a água acabar. Voz de estrela, segundo sua mãe.') },
    { t: 'Pegar a guitarra', fx: (G, c) => entra(c, 'violao', 'Você comprou uma guitarra usada que já veio com adesivo de caveira. Três acordes e muita atitude.') },
    { t: 'Ir pra bateria', fx: (G, c) => entra(c, 'bateria', 'Você virou baterista. Os vizinhos do tio decoraram o repertório antes do vocalista.') },
    { t: 'Recusar: "música não dá futuro"', fx: (G, c) => { fim(K); return `Você recusou. Anos depois, a banda ${c.n} tocou na festa da cidade sem você. Você ouviu de longe, de braços cruzados e coração apertado.`; } }
  ]
});
cap(K, 2, {
  p: 0.6, setup: () => ({ lugar: B.pick(['a festa junina da escola', 'o aniversário de 15 anos da prima de alguém', 'a inauguração de um lava-jato', 'um churrasco que virou show sem ninguém pedir']) }),
  icon: '🎤', dx: 'O primeiro show da banda', title: 'Primeiro show',
  text: (G, c) => `Primeiro show da banda ${nome()}: ${c.lugar}. Plateia: 40 pessoas, um cachorro e uma tia filmando na vertical.`,
  choices: [
    { t: 'Ensaiar todo dia por um mês antes', fx: () => { avanca(K, 2); B.skill(inst(), 8); if (hab(inst(), 0.5)) { soma(K, 'hype', 2); S('hap', 8); return ok('Show redondinho! A plateia pediu bis e o cachorro abanou o rabo no ritmo. A tia já mandou o vídeo em 30 grupos.'); } soma(K, 'hype', 1); return 'Show honesto, sem grandes erros. Aplausos educados e uma coxinha de cortesia.'; } },
    { t: 'Ir na raça e no improviso', fx: () => { avanca(K, 2); if (L(0.35 + B.skill(inst()) / 200)) { soma(K, 'hype', 2); S('hap', 8); return ok('Você esqueceu a letra, improvisou um verso sobre pastel de feira e a plateia foi À LOUCURA.'); } S('hap', -4); return ruim('O som caiu, a guitarra desafinou e o cachorro uivou junto. A tia postou mesmo assim.'); } }
  ]
});
cap(K, 3, {
  p: 0.6, icon: '📈', dx: 'A banda viralizou', title: 'Viralizou!',
  text: () => `Um vídeo da banda ${nome()} viralizou: 1,2 milhão de visualizações! No dia seguinte, apareceu na garagem um empresário de óculos escuros, o Marcão Hits: "Assina aqui. Eu fico com 60%, vocês com 40% e a fama." O contrato tem 38 páginas e uma mancha de gordura.`,
  choices: [
    { t: () => (menor() ? `Assinar com o Marcão Hits (${B.quemCria('assina', 'assinam')} junto)` : 'Assinar com o Marcão Hits'), fx: () => { avanca(K, 3); put(K, 'marcao'); soma(K, 'hype', 1); B.followers(B.rand(3000, 15000)); return (menor() ? 'Contrato assinado! Como você é menor de idade, ' + (B.parents().filter(p => !p.away).length > 1 ? B.seusPais() : 'seus responsáveis') + ' leram as 38 páginas, riscaram três cláusulas e assinaram junto, com cara de quem não confia nem um pouco. ' : 'Contrato assinado! ') + 'Marcão arrumou shows em três cidades e uma entrevista na rádio comunitária. Até agora, tudo ótimo. Até agora.'; } },
    { t: 'Seguir independente', fx: () => { avanca(K, 3); B.followers(B.rand(1000, 5000)); return 'Vocês recusaram e abriram um perfil no Bobogram. Crescimento lento, mas o dinheiro (pouco) é todo de vocês.'; } },
    { t: 'Largar a banda pra focar na vida séria', fx: () => { fim(K); B.memory(`Quase virou rockstar com a banda ${nome()}`, '🎸'); return 'Você saiu da banda. A galera fez uma música de despedida chamada "Traíra". Ficou boa, inclusive.'; } }
  ]
});
cap(K, 4, {
  p: 0.6, icon: '🚐', dx: 'A turnê da banda', title: 'Pé na estrada',
  text: () => `A banda ${nome()} caiu na estrada numa van de ${B.G.year - 28}${menor() ? ' (nas férias, com autorização dos pais e o tio de alguém da banda no volante)' : ''}. No meio de Minas, o motor fundiu e vocês tocaram num rodeio em troca do conserto. No camarim (um curral), estourou a briga: o ${outro()} quer largar tudo pra fazer sertanejo universitário.`,
  choices: [
    { t: 'Segurar a banda unida', fx: () => { avanca(K, 4); if (charme(0.5)) { soma(K, 'hype', 1); return ok(`Você fez um discurso tão bonito que o ${outro()} chorou abraçado na sanfona de um peão. A banda está mais unida que nunca.`); } return 'A banda ficou junta, mas o clima ficou mais tenso que corda de violão nova.'; } },
    { t: 'Deixar ele ir e seguir com o resto', fx: () => { avanca(K, 4); return `Vocês acharam um ${outro()} novo num anúncio da padaria. Ele toca bem e sempre traz pão.`; } },
    { t: 'Partir pra carreira solo também', fx: () => { avanca(K, 4); put(K, 'solo'); B.fame(2); return `Você anunciou a saída chorando num story. A banda virou "${nome()} (sem você)". A internet ficou dividida.`; } }
  ]
});
cap(K, 5, {
  p: 0.65, icon: '🏟️', title: 'O grande festival',
  text: () => `${get(K, 'solo') ? `Você, agora em carreira solo, foi chamad${B.o()}` : 'A banda ' + nome() + ' foi chamada'} pro Bobo in Rio, o maior festival do país! Palco secundário, 17h, 80 mil pessoas e um sol de rachar coco.`,
  choices: [
    { t: 'Abrir com o hit da garagem', fx: () => final(0) },
    { t: 'Arriscar uma música inédita sobre boletos', sub: 'tudo ou nada', fx: () => final(-0.12) },
    { t: 'Puxar um cover de "Saudade de Rodoviária" com a plateia', sub: 'jogar seguro', fx: () => {
      fim(K); const v = P(40000); B.money(v); B.fame(10); B.followers(B.rand(30000, 120000)); S('hap', 12); B.memory('Fez 80 mil pessoas cantarem "Saudade de Rodoviária" no Bobo in Rio', '🎸');
      return ok(`80 mil pessoas cantaram junto, inclusive os seguranças. Não foi o show mais autoral do mundo, mas rendeu ${R$(v)} e um coral que vai ecoar na sua memória pra sempre.`);
    } }
  ]
});
function final(risco) {
  fim(K);
  const chance = 0.3 + (get(K, 'hype') || 0) * 0.1 + B.skill(inst()) / 250 + risco;
  if (L(chance)) {
    let v = P(risco < 0 ? 260000 : 150000); const marcao = get(K, 'marcao');
    if (marcao) v = Math.round(v * 0.4);
    B.money(v); B.fame(risco < 0 ? 25 : 20); B.followers(B.rand(300000, 900000)); S('hap', 20);
    B.memory(`Tocou no Bobo in Rio${get(K, 'solo') ? ' em carreira solo' : ' com a banda ' + nome()}`, '🎸');
    return ok(`CONSAGRAÇÃO! A plateia cantou do começo ao fim e o show virou o mais comentado do festival.${marcao ? ' O Marcão Hits levou 60% e sumiu de lancha.' : ''} Sobraram ${R$(v)} e uma fama que ninguém tira.`);
  }
  B.fame(6); B.followers(B.rand(20000, 80000)); S('hap', -6);
  B.memory('Passou vergonha no Bobo in Rio (mas virou meme)', '🎸');
  return ruim('O cabo desplugou no primeiro acorde e ninguém percebeu por 40 segundos. O meme "o show do silêncio" teve 2 milhões de visualizações. É uma forma de sucesso.');
}
}

// ======================================================================
// 5. A HORTA DO QUINTAL QUE VIRA NEGÓCIO (25+)
// ======================================================================
{
const K = 'horta';
const PL = { tomate: { n: 'tomates', s: 'seus tomates', ic: '🍅', marca: 'Tomatão' }, pimenta: { n: 'pimentas', f: 1, s: 'suas pimentas', ic: '🌶️', marca: 'Arde Bobo' }, tempero: { n: 'temperinhos', s: 'seus temperinhos', ic: '🌿', marca: 'Cheirinho' } };
const pl = () => PL[get(K, 'pl')] || PL.tomate;
const marca = () => `${pl().marca} d${B.o()} ${B.me().first}`;
const planta = (k, txt) => { avanca(K, 1); put(K, 'pl', k); B.skill('jardinagem', 6); S('hap', 4); return txt; };
cap(K, 1, {
  min: 25, max: 75, p: 0.025, icon: '🌱', dx: 'A horta', title: 'Um balde e umas sementes',
  text: 'Num domingo de tédio, você enterrou umas sementes num balde velho de margarina. Uma semana depois, brotou um fiapo verde. Você se sentiu uma divindade agrícola.',
  choices: [
    { t: 'Investir em tomates', fx: () => planta('tomate', 'Você comprou estacas, adubo e um livro chamado "Converse com seu tomateiro". Você conversa. Ele cresce.') },
    { t: 'Plantar pimentas', fx: () => planta('pimenta', 'Você plantou dedo-de-moça, biquinho e uma tal de "Fogo do Inferno" que veio sem nota fiscal.') },
    { t: 'Fazer um canteiro de temperinhos', fx: () => planta('tempero', 'Cheiro-verde, manjericão, alecrim e hortelã. Sua cozinha agora cheira a programa de culinária.') },
    { t: 'Deixar o broto se virar sozinho', fx: () => { fim(K); return 'O broto morreu em nove dias. Você culpou o clima, a lua e o vizinho.'; } }
  ]
});
cap(K, 2, {
  p: 0.6, icon: '🧺', dx: 'A safra da horta', title: 'Safra demais',
  text: () => `A horta saiu do controle. Você colheu uns 40 quilos de ${pl().n} ${pl().ic} e já não tem pote, geladeira nem vizinho que aguente receber mais.`,
  choices: [
    { t: 'Distribuir pro bairro todo', fx: () => { avanca(K, 2); put(K, 'comunidade'); S('karma', 4); S('hap', 4); return ok(`Você virou "${B.age() >= 60 ? B.g('o senhor', 'a senhora') : B.g('o moço', 'a moça')} ${pl().f ? 'das' : 'dos'} ${pl().n}". Ganhou em troca bolo, pão caseiro e uma fofoca de primeira sobre ${emPredio(B.G) ? 'o síndico' : 'o vizinho da esquina'}.`); } },
    { t: 'Montar uma banquinha na feira de domingo', fx: () => { avanca(K, 2); put(K, 'negocio'); const v = P(1500); B.money(v); return `Banquinha montada, plaquinha escrita à mão: "ORGÂNICO DE VERDADE". Vendeu tudo e faturou ${R$(v)}. O feirante do lado te olhou torto.`; } },
    { t: 'Transformar tudo em conserva e molho caseiro', fx: () => { avanca(K, 2); put(K, 'negocio'); B.skill('culinaria', 6); const v = P(800); B.money(v); return `Você encheu 200 potes, imprimiu etiqueta no computador e vendeu pros conhecidos: ${R$(v)}. A casa ficou cheirando a molho por um mês.`; } }
  ]
});
cap(K, 3, {
  p: 0.6, icon: '🐛', dx: 'O chef e a sua horta', title: 'O chef e os pulgões',
  text: () => `Um chef de restaurante chique provou ${pl().s} e quase se ajoelhou: quer entrega toda semana. Só que, no mesmo dia, uma praga de pulgões declarou guerra total à sua horta.`,
  choices: [
    { t: () => `Investir numa estufa (${R$(P(15000))})`, cond: () => B.cash() >= P(15000), fx: () => { B.money(-P(15000)); avanca(K, 3); put(K, 'estufa'); put(K, 'negocio'); return ok('Estufa montada, pulgões expulsos, chef satisfeito. Você agora usa a palavra "safra" em conversas normais.'); } },
    { t: 'Combater os pulgões com a receita da vó', sub: 'água, sabão e fé', fx: () => { avanca(K, 3); put(K, 'negocio'); if (hab('jardinagem', 0.45)) { B.skill('jardinagem', 5); return ok('A mistura da vó funcionou! Os pulgões fugiram e o chef assinou contrato. ' + (B.npcs('avo').length ? 'A vó exige royalties.' : 'No contrato, a pedido seu, o fornecedor da receita é ela.')); } return 'Metade da horta se foi, mas o chef aceitou o que sobrou. "Rústico", ele disse. Você decidiu levar como elogio.'; } },
    { t: 'Transformar em horta comunitária', fx: () => { avanca(K, 3); put(K, 'comunidade'); S('karma', 5); return 'Você chamou o bairro pra cuidar junto. Em uma semana, vinte vizinhos catavam pulgão na mão, cantando pagode.'; } },
    { t: 'Desistir: virou trabalho demais', fx: () => { fim(K); return 'Você deixou a horta pros pulgões. Eles mandaram um cartão de agradecimento.'; } }
  ]
});
cap(K, 4, {
  p: 0.65, icon: '🏆', title: 'A colheita da vida',
  text: () => `${get(K, 'comunidade') ? 'A horta virou o coração do bairro.' : 'O nome "' + marca() + '" já circula entre os chefs da cidade.'} E agora chegou a grande oportunidade: a Feira Agropecuária do Estado e uma rede de mercados de olho n${pl().f ? 'as' : 'os'} ${pl().s}.`,
  choices: [
    { t: () => `Lançar a marca "${marca()}" nos mercados`, cond: () => !!get(K, 'negocio'), fx: () => {
      fim(K);
      if (L(0.4 + (get(K, 'estufa') ? 0.25 : 0) + B.skill('jardinagem') / 300)) { const v = P(B.rand(90000, 300000)); B.money(v); B.fame(4); B.memory(`Transformou a horta do quintal na marca "${marca()}"`, pl().ic); return ok(`Sucesso! "${marca()}" está em 300 mercados, com a sua cara sorridente no rótulo. Lucro do ano: ${R$(v)}.`); }
      const v = P(20000); B.money(v); B.memory(`Lançou a marca "${marca()}" (vendeu mais ou menos)`, pl().ic);
      return `As vendas foram mornas, porque a embalagem parecia de remédio. Mesmo assim, você embolsou ${R$(v)} e uma lição sobre design.`;
    } },
    { t: () => `Inscrever ${pl().s} na Feira Agropecuária`, fx: () => {
      fim(K);
      if (hab('jardinagem', 0.35)) { B.addItem({ kind: 'item', name: `Troféu de melhores ${pl().n} do Estado`, icon: '🏆', value: P(3000) }); B.fame(3); S('hap', 12); B.memory(`Ganhou o troféu de melhores ${pl().n} do Estado`, '🏆'); return ok(`PRIMEIRO LUGAR! ${B.cap(pl().s)} bateram até ${pl().f ? 'as' : 'os'} do fazendeiro que ganhava havia 22 anos. Ele chorou. Você também.`); }
      S('hap', 3); B.memory('Levou menção honrosa na Feira Agropecuária', pl().ic);
      return 'Você ficou em segundo, atrás de uma abóbora de 300 quilos que nem era da mesma categoria. Menção honrosa e um chapéu de palha.';
    } },
    { t: () => `Entregar a horta pro bairro e virar ${B.g('padrinho', 'madrinha')} dela`, cond: () => !!get(K, 'comunidade'), fx: () => { fim(K); S('karma', 10); S('hap', 10); B.memory('Criou a horta comunitária do bairro', '🌻'); return ok(`A prefeitura pôs uma placa: "Horta Comunitária ${B.name(B.me())}". Toda criança do bairro sabe plantar tomate graças a você.`); } }
  ]
});
}

// ======================================================================
// 6. O VIRA-LATA QUE ERA DE UMA FAMÍLIA MILIONÁRIA (16+)
// ======================================================================
{
const K = 'viralata';
const dog = () => npcDe(K);
const dn = () => { const d = dog(); return d ? B.first(d) : 'Caramelo'; };
cap(K, 1, {
  min: 16, max: 75, p: 0.03, icon: '🐕', title: 'Um caramelo te escolheu', cond: () => !B.npcs('pet').some(p => p.first === 'Caramelo'),
  text: 'Um vira-lata caramelo começou a te seguir. Até o mercado. Até a padaria. Até a porta do banheiro da rodoviária. Ele senta, te olha e espera, como quem sabe de algo que você não sabe.',
  choices: [
    { t: 'Adotar e chamar de Caramelo', fx: () => { const p = B.addPet({ species: 'Cachorro', name: 'Caramelo', g: 'm', age: 3, bond: 75 }); avanca(K, 1); put(K, 'npc', p.id); put(K, 'adotou'); S('hap', 8); return ok('O Caramelo entrou em casa como se já conhecesse cada cômodo. Escolheu o melhor lugar do sofá e nunca mais saiu de lá.'); } },
    { t: 'Dar comida, mas não adotar', fx: () => { avanca(K, 1); S('karma', 2); return 'Você passou a andar com ração no bolso. Ele passou a dormir no seu capacho, feito porteiro de quatro patas.'; } },
    { t: 'Espantar o cachorro', fx: () => { fim(K); S('karma', -5); return ruim('Ele foi embora devagar, olhando pra trás três vezes. Você vai lembrar disso por muito tempo.'); } }
  ]
});
cap(K, 2, {
  p: 0.6, setup: () => ({ mania: B.pick(['obedece comandos em francês', 'dorme com a cabeça num travesseiro de pena de ganso', 'rosna pra quem come de boca aberta', 'late no ritmo de música clássica']) }),
  icon: '🧐', dx: 'O vira-lata chique', title: 'Um vira-lata muito chique',
  text: (G, c) => `O ${dn()} tem hábitos estranhos pra um vira-lata: só come se a ração vier em prato de porcelana, ${c.mania} e tem os dentes mais brancos que você já viu na vida.`,
  choices: [
    { t: () => `Levar ao veterinário (${R$(P(300))})`, cond: () => B.age() < 18 || B.cash() >= P(300), fx: () => { B.money(-P(300)); avanca(K, 2); return '"Esse cachorro tem microchip... importado", disse o veterinário, de óculos na ponta do nariz. "Registrado no nome de uma tal família Vasconcelos de Albuquerque."'; } },
    { t: 'Postar no Bobogram', fx: () => { avanca(K, 2); B.followers(B.rand(300, 4000)); return 'O post "o vira-lata mais chique da quebrada" viralizou. Alguém comentou "Gente, esse não é o Duque?!" e apagou logo em seguida.'; } },
    { t: 'Achar normal e seguir a vida', fx: () => { avanca(K, 2); return 'Você achou normal. Vai ver todo vira-lata é meio aristocrata por dentro.'; } }
  ]
});
cap(K, 3, {
  p: 0.6, icon: '📜', dx: 'O cartaz de cachorro perdido', title: 'PROCURA-SE',
  text: () => `A cidade amanheceu cheia de cartazes coloridos: "PROCURA-SE: DUQUE FREDERICO III. Recompensa generosa. Família Vasconcelos de Albuquerque." Na foto: o ${dn()}. De gravata-borboleta.`,
  choices: [
    { t: 'Ligar pra família', fx: () => { avanca(K, 3); put(K, 'rota', 'devolver'); S('karma', 3); return 'Uma voz rouca atendeu: "O Duque está VIVO?!" Do outro lado, alguém desmaiou com muita elegância.'; } },
    { t: 'Fingir que não viu nada', fx: () => { avanca(K, 3); put(K, 'rota', 'esconder'); S('karma', -3); return `Você arrancou os cartazes do bairro "por questão de limpeza urbana". O ${dn()} te olhou com cara de cúmplice.`; } },
    { t: 'Ligar e negociar a recompensa', sub: 'malandragem', fx: () => { avanca(K, 3); put(K, 'rota', 'negociar'); return 'Você disse que "talvez" soubesse onde o Duque estava. Do outro lado da linha, um advogado pigarreou longamente.'; } }
  ]
});
cap(K, 4, {
  p: 0.65, setup: () => ({ d: get(K, 'adotou') ? dog() : null }),
  icon: '🐶', dx: 'A dona do cachorro', title: 'A dona do Duque',
  text: (G, c) => `Uma limusine parou na sua rua. ${get(K, 'rota') === 'esconder' ? 'O detetive particular da família tinha te achado. ' : ''}Dela desceu Dona Cordélia Vasconcelos de Albuquerque, 82 anos, colar de pérolas e lágrimas nos olhos. ${c.d ? `O ${B.first(c.d)} olhou pra ela... e depois olhou pra você.` : 'O cachorro, que cochilava no seu capacho, levantou as orelhas na hora.'}`,
  choices: [
    { t: 'Devolver o Duque', fx: (G, c) => {
      fim(K); const d = c.d;
      if (d && B.chance(B.clamp(d.bond, 20, 95) / 110)) { const v = P(50000); B.money(v); S('hap', 12); B.memory(`O ${B.first(d)} era um duque e escolheu ficar com você`, '🐶'); return ok(`Você entregou a guia... e o ${B.first(d)} correu de volta pro seu colo. Dona Cordélia sorriu: "Ele escolheu você." Deixou o cachorro, ${R$(v)} de recompensa e ração importada vitalícia.`); }
      tirarNpc(d);
      const esc = get(K, 'rota') === 'esconder';
      const v = P(esc ? 40000 : 120000); B.money(v); S('hap', d ? -6 : 4); B.memory('Devolveu o Duque Frederico III à família milionária', '🐶');
      return `O Duque subiu na limusine com toda a dignidade. Dona Cordélia te deu ${R$(v)}${esc ? ' ("descontado o que gastei com detetive")' : ''} e prometeu: toda semana, a limusine traz o Duque pra te visitar.`;
    } },
    { t: () => `Pedir pra ficar com o ${dn()}`, cond: (G, c) => !!c.d, fx: (G, c) => {
      fim(K);
      if (charme(0.35) || c.d.bond > 75) { const v = P(20000); B.money(v); B.bond(c.d, 10); B.memory(`Ganhou a guarda do Duque (o ${B.first(c.d)})`, '🐶'); return ok(`Dona Cordélia viu o jeito que o cachorro te olhava e cedeu: "Ele é mais feliz aqui." E ainda paga ${R$(v)} de "pensão alimentícia canina".`); }
      tirarNpc(c.d); const v = P(30000); B.money(v); S('hap', -10); B.memory(`Teve que devolver o ${B.first(c.d)} para a família milionária`, '🐶');
      return ruim(`O advogado leu um contrato de 40 páginas. O ${B.first(c.d)} foi embora na limusine com o focinho colado no vidro. Você ficou com ${R$(v)} e um buraco no peito.`);
    } },
    { t: 'Exigir a recompensa em dobro', cond: () => get(K, 'rota') === 'negociar', fx: (G, c) => {
      fim(K); tirarNpc(c.d);
      if (L(0.4)) { const v = P(240000); B.money(v); B.memory('Negociou o resgate de um cachorro milionário', '💰'); return ok(`Dona Cordélia riu: "Gosto de gente que negocia." Pagou ${R$(v)} sem piscar e levou o Duque no colo.`); }
      const v = P(10000); B.money(-v); S('karma', -4); B.memory(`Foi processad${B.o()} por uma família milionária por causa de um cachorro`, '⚖️');
      return ruim(`O advogado chamou de extorsão. Você devolveu o Duque, pagou ${R$(v)} de acordo judicial e ainda levou bronca da Dona Cordélia.`);
    } },
    { t: 'Deixar o cachorro escolher', cond: (G, c) => !c.d, fx: () => {
      fim(K); const v = P(30000); B.money(v); S('hap', 6); B.memory('O Duque Frederico III dormia no capacho', '🐶');
      return ok(`Ele cheirou os sapatos da Dona Cordélia, deu uma volta no quarteirão e subiu na limusine sozinho. Levou o seu capacho na boca. Ela pagou ${R$(v)} pelo capacho.`);
    } }
  ]
});
}

// ======================================================================
// 7. O(A) GÊMEO(A) PERDIDO(A) (18+)
// ======================================================================
{
const K = 'gemeo';
const gn = () => get(K, 'nome') || B.g('Juliano', 'Juliana');
cap(K, 1, {
  min: 18, max: 55, p: 0.025,
  setup: G => { for (let i = 0; i < 5; i++) { const n = B.freshName ? B.freshName(B.me().g, G.country) : B.firstName(B.me().g, G.country); if (n !== B.me().first) return { n }; } return null; }, // sem repetir nome de irmão/parente
  icon: '👯', title: 'Você tem um sósia?',
  text: (G, c) => `Coisas estranhas estão acontecendo. A moça da padaria perguntou: "Ué, ontem você não tava de cabelo azul?". Um desconhecido te abraçou na rua e te chamou de "${c.n}". E ${emPredio(G) ? 'o porteiro' : 'o rapaz da farmácia'} jura que te viu num show de forró enquanto você dormia.`,
  choices: [
    { t: 'Investigar esse mistério', fx: (G, c) => { avanca(K, 1); put(K, 'nome', c.n); S('int', 1); return 'Você começou a anotar cada aparição do seu "sósia" num caderninho. Já são onze.'; } },
    { t: 'Pegar pão fiado no nome do sósia', sub: 'malandragem', fx: (G, c) => { avanca(K, 1); put(K, 'nome', c.n); S('karma', -3); return 'A padaria anotou "pra pagar junto com o de ontem". Você não sabe o que fez ontem, mas comeu muito bem.'; } },
    { t: 'Ignorar: todo mundo tem um sósia', fx: () => { fim(K); return 'Você deu de ombros. Em algum lugar, alguém com a sua cara também deu de ombros.'; } }
  ]
});
cap(K, 2, {
  p: 0.6, setup: G => ({ cid: B.pick((B.COUNTRIES[G.country] || B.COUNTRIES.BR).cities.filter(x => x !== G.city)), mae: one(B.npcs('mae').filter(m => !m.away)) }),
  icon: '📱', dx: 'O perfil com a sua cara', title: 'O perfil com a sua cara',
  text: (G, c) => `Fuçando o Bobogram, você achou: ${gn()}, que mora ${B.emCid(c.cid)} e tem a SUA cara. O mesmo nariz, a mesma pinta, a mesma pose torta em foto de aniversário.`,
  choices: [
    { t: 'Mandar mensagem', fx: () => { avanca(K, 2); return `"ISSO É SÉRIO?", ${gn()} respondeu, com 14 emojis de choque. Vocês marcaram de se encontrar no meio do caminho.`; } },
    { t: 'Perguntar pra sua mãe', cond: (G, c) => !!c.mae, fx: (G, c) => { avanca(K, 2); B.bond(c.mae, -3); return 'Sua mãe ficou pálida, derrubou o café e disse: "Senta. Precisamos falar sobre a noite em que você nasceu."'; } },
    { t: () => `Fazer um exame de DNA pelo correio (${R$(P(400))})`, cond: () => B.age() < 18 || B.cash() >= P(400), fx: () => { B.money(-P(400)); avanca(K, 2); return 'O resultado chegou: 99,98% de compatibilidade. Os 0,02% de diferença são, provavelmente, o gosto musical.'; } },
    { t: 'Comparar foto por foto', fx: () => { avanca(K, 2); return 'Você comparou quarenta e duas fotos. Batem o nariz, a pinta, a pose e um dente. Na quadragésima terceira, chegou uma mensagem: “oi, você também está comparando?”'; } }
  ]
});
cap(K, 3, {
  p: 0.6, icon: '🥐', title: 'O encontro na padaria',
  text: () => `O encontro foi numa padaria de beira de estrada. Ao se verem, vocês pediram ao mesmo tempo um pingado e um pão na chapa sem manteiga. A atendente se benzeu. E a história veio à tona: numa noite de queda de luz na maternidade, uma enfermeira distraída entregou um dos bebês pra família do leito ao lado. Ninguém teve certeza por ${B.age()} anos.`,
  choices: [
    { t: 'Abraçar e chorar igual final de novela', fx: () => { const p = B.newNpc({ rel: 'irmao', g: B.me().g, age: B.age(), first: gn(), bond: 78, look: B.me().look, int: B.me().int }); p.achado = 1; avanca(K, 3); put(K, 'npc', p.id); S('hap', 12); B.memory(`Descobriu ${B.g('um irmão gêmeo', 'uma irmã gêmea')}: ${gn()}`, '👯'); return ok('Vocês choraram tanto que a padaria deu o pão de graça. Você ganhou uma metade que nem sabia que faltava.'); } },
    { t: 'Manter um pé atrás', fx: () => { const p = B.newNpc({ rel: 'irmao', g: B.me().g, age: B.age(), first: gn(), bond: 42, look: B.me().look, int: B.me().int }); p.achado = 1; avanca(K, 3); put(K, 'npc', p.id); B.memory(`Descobriu ${B.g('um irmão gêmeo', 'uma irmã gêmea')}: ${gn()}`, '👯'); return `Você estendeu a mão pra um aperto formal. ${gn()} fez exatamente o mesmo gesto, no mesmo segundo. Constrangedor e fascinante.`; } }
  ]
});
cap(K, 4, {
  p: 0.65, setup: () => ({ tw: npcDe(K) }),
  icon: '🔄', dx: 'Duas pessoas com a mesma cara', title: 'A troca',
  text: (G, c) => c.tw
    ? `${gn()} apareceu com um brilho travesso no olhar: "E se a gente trocasse de lugar por uma semana? Ninguém ia perceber." Vocês se olharam no espelho. Ninguém ia perceber mesmo.`
    : `A família que criou ${gn()} te convidou pra um almoço de domingo. Entre fotos, histórias e um pavê, você descobriu que tinha ganhado uma segunda família inteira.`,
  choices: [
    { t: 'Topar a troca de vidas', cond: (G, c) => !!c.tw, fx: (G, c) => {
      fim(K); B.bond(c.tw, 10); B.memory(`Trocou de vida com ${gn()} por uma semana`, '👯');
      if (L(0.55)) { if (B.hasJob()) perf(10); else B.money(P(3000)); S('hap', 12); B.skill('danca', 5); return ok(`Você passou a semana na vida de ${gn()}: aprendeu forró, comeu a comida da outra família e foi tratad${B.o()} como celebridade. Enquanto isso, ${gn()} ${B.hasJob() ? 'arrasou no seu trabalho e te deixou bem na fita com o chefe' : 'arrumou sua casa e achou dinheiro esquecido nos bolsos'}.`); }
      S('hap', -3); return ruim(`Caos total: ${gn()} esqueceu que você é alérgic${B.o()} a camarão (${B.g('ele', 'ela')} não é), jantou camarão na casa da sua família e todo mundo achou que você tinha sido curad${B.o()} por milagre. Vocês destrocaram em três dias.`);
    } },
    { t: 'Fazer uma festa de aniversário dupla', cond: (G, c) => !!c.tw, fx: (G, c) => { fim(K); B.bond(c.tw, 15); S('hap', 10); B.memory(`Primeiro aniversário junto com ${gn()}`, '🎂'); return ok('Bolo duplo, parabéns em dueto e as duas famílias brigando pra ver quem fazia o melhor brigadeiro. Melhor aniversário da vida.'); } },
    { t: () => `Criar um canal de ${B.g('gêmeos', 'gêmeas')} no Bobogram`, cond: (G, c) => !!c.tw, fx: (G, c) => { fim(K); B.bond(c.tw, 8); B.followers(B.rand(5000, 60000)); B.fame(4); B.memory(`Viralizou com ${gn()} no canal "${B.g('Gêmeos', 'Gêmeas')} da Maternidade"`, '📱'); return ok(`"${B.g('Gêmeos', 'Gêmeas')} da Maternidade" virou febre: vídeos de vocês fazendo tudo sincronizado, até espirro. Os haters juram que é montagem.`); } },
    { t: 'Aceitar a segunda família', cond: (G, c) => !c.tw, fx: () => { fim(K); S('hap', 8); S('karma', 3); B.memory(`Ganhou uma segunda família graças a ${gn()}`, '👨‍👩‍👧'); return ok('Agora você tem dois almoços de domingo, duas tias do zap e o dobro de pavê. Sorte ou castigo? Os dois.'); } }
  ]
});
}

// ======================================================================
// 8. A CASA ASSOMBRADA (FANTASMA NOVELEIRO) (20+)
// ======================================================================
{
const K = 'fantasma';
const FN = { f: ['Dona Zuleica', 'Dona Odete', 'Dona Cotinha', 'Dona Filomena'], m: ['Seu Bené', 'Seu Juvenal', 'Seu Ernesto', 'Seu Sebastião'] };
const fn = () => get(K, 'nome') || 'Dona Zuleica';
const fg = (m, f) => gg(get(K, 'g'), m, f);
const amor = () => fg('Dalva', 'Arlindo');
const guarda = c => { put(K, 'g', c.g); put(K, 'nome', c.n); };
cap(K, 1, {
  min: 20, max: 85, p: 0.025, icon: '👻', dx: 'Barulhos de fantasma', title: 'A casa está estranha', cond: () => moraFora(), // a história pressupõe que você paga as contas da casa
  setup: () => { const g = B.pick(['m', 'f']), tk = B.takenNames(true), L = FN[g].filter(n => !tk.has(n.split(' ')[1])); return { g, n: B.pick(L.length ? L : FN[g]) }; },
  text: 'Sua casa anda estranha. A louça aparece lavada de madrugada, a TV liga sozinha às 21h no canal da novela e o controle remoto some e reaparece dentro da geladeira.',
  choices: [
    { t: 'Perguntar em voz alta: "Tem alguém aí?"', fx: (G, c) => { avanca(K, 1); guarda(c); return 'A luz piscou duas vezes. A TV aumentou o volume. No vapor do espelho, surgiu escrito: "SHHH. TÁ NA HORA DA NOVELA."'; } },
    { t: () => `Chamar uma benzedeira (${R$(P(150))})`, cond: () => B.age() < 18 || B.cash() >= P(150), fx: (G, c) => { B.money(-P(150)); avanca(K, 1); guarda(c); return 'Dona Lurdinha benzeu cada canto com arruda, parou no meio da sala e decretou: "Tem espírito aqui, sim. Mas é gente boa. Só é noveleiro."'; } },
    { t: 'Fazer as malas e sair correndo', fx: () => { fim(K); S('hap', -5); return 'Você passou um mês num colchão inflável, na sala de um parente. Quando voltou, a louça estava lavada, a casa em silêncio e tinha um bilhete na geladeira: "Acabou a novela. Pode ficar com o controle."'; } }
  ]
});
cap(K, 2, {
  p: 0.6, icon: '🪞', dx: 'O fantasma da casa', title: 'Muito prazer, eu morei aqui',
  text: () => `O fantasma se apresentou, escrevendo no espelho embaçado: "Muito prazer, sou ${fn()}. Morei aqui em ${B.G.year - 60}. Morri de susto quando vi o preço do quilo do feijão. Posso ficar? Prometo não arrastar corrente."`,
  choices: [
    { t: () => `Aceitar ${fg('o colega', 'a colega')} de casa do além`, fx: () => { avanca(K, 2); S('hap', 5); return `Combinado: você paga as contas, ${fn()} lava a louça e escolhe o canal às 21h. Melhor colega de casa que você já teve.`; } },
    { t: 'Negociar regras: nada de aparecer no banho', fx: () => { avanca(K, 2); return 'O contrato foi assinado em papel de pão, com uma caneta que flutuava sozinha. Cláusula 4: proibido fazer "BU" depois das 22h.'; } },
    { t: () => `Chamar um caça-fantasmas (${R$(P(500))})`, cond: () => B.age() < 18 || B.cash() >= P(500), fx: () => { B.money(-P(500)); avanca(K, 2); put(K, 'birra'); return ruim(`O caça-fantasmas passou um aspirador de pó comum pela casa e cobrou ${R$(P(500))}. ${fn()} achou tudo hilário e ficou ainda mais à vontade.`); } }
  ]
});
cap(K, 3, {
  p: 0.6, icon: '💍', dx: 'O favor do fantasma', title: 'Um favor do além',
  text: () => `Certa noite, ${fn()} apareceu de verdade: uma silhueta transparente, de ${fg('chinelo e pijama listrado', 'bobes no cabelo e robe florido')}. "Preciso de um favor. Escondi uma coisa embaixo do assoalho e nunca consegui entregar pr${fg('a minha grande amada, a Dalva', 'o meu grande amor, o Arlindo')}. Ainda dá tempo?"`,
  choices: [
    { t: 'Arrancar o taco e procurar', fx: () => { avanca(K, 3); put(K, 'achou'); return `Embaixo do taco solto: uma caixinha de veludo com uma carta de amor e um anel antigo. ${fn()} chorou lágrimas que evaporaram antes de cair.`; } },
    { t: () => `Procurar ${amor()} nos registros da cidade`, fx: () => { avanca(K, 3); put(K, 'achou'); put(K, 'busca'); S('int', 2); return `Depois de muito cartório, você descobriu: ${amor()} ainda vive! Tem 89 anos e mora num asilo do outro lado da cidade. E, de quebra, achou a caixinha com o anel.`; } },
    { t: 'Dizer que isso não é problema seu', fx: () => { avanca(K, 3); put(K, 'birra'); S('hap', -4); return ruim(`${fn()} ficou de mal. Desde então, todos os seus doces aparecem com uma mordida e o Wi-Fi cai bem na hora do jogo.`); } }
  ]
});
cap(K, 4, {
  p: 0.65, icon: '✨', dx: 'A despedida do fantasma', title: 'A despedida',
  text: () => `Chegou a hora. ${fn()} parou no meio da sala, mais brilhante que nunca. ${get(K, 'birra') ? `"Desculpa pelas mordidas nos doces", disse, envergonhad${fg('o', 'a')}. "Mas acho que é hora de ir."` : '"Você foi a melhor companhia que eu tive em sessenta anos", disse. "Acho que já posso ir."'}`,
  choices: [
    { t: () => `Ajudar ${fn()} a seguir pra luz`, fx: () => {
      fim(K); S('karma', 8); S('hap', 6);
      if (get(K, 'achou')) B.addItem({ kind: 'joia', name: `Anel antigo de ${fn()}`, icon: '💍', value: P(35000) }); else B.money(P(5000));
      B.memory(`Ajudou o fantasma ${fn()} a seguir pra luz`, '👻');
      return ok(`Uma luz dourada encheu a casa, tocou a vinheta da novela das nove (você jura) e ${fn()} se foi, sorrindo. ${get(K, 'achou') ? 'Ficou o anel antigo, de presente.' : 'Debaixo do sofá apareceu um envelope com notas antigas, que valeram uns trocados no antiquário.'}`);
    } },
    { t: () => `Convidar ${fn()} pra ficar pra sempre`, fx: () => { fim(K); put(K, 'eterno'); S('hap', 10); B.memory(`Divide a casa com o fantasma ${fn()}`, '👻'); return ok(`${fn()} pensou, pensou e ficou. A louça vai estar sempre lavada, a novela sempre ligada e você nunca mais vai ter medo de tempestade.`); } },
    { t: () => `Levar ${fn()} pra visitar ${amor()} no asilo`, cond: () => !!get(K, 'busca'), fx: () => { fim(K); S('karma', 12); S('hap', 15); B.memory(`Reuniu o fantasma ${fn()} com seu grande amor`, '💞'); return ok(`No asilo, ${amor()} olhou pro canto vazio da sala e sorriu: "Você não mudou nada, hein?" Conversaram a tarde inteira. No fim, ${fn()} subiu pra luz em paz. Quando a novela começa, ${amor()} sente um perfume antigo e pede silêncio.`); } }
  ]
});
}

// ======================================================================
// 9. O BOLÃO DA FIRMA (20+, com emprego)
// ======================================================================
{
const K = 'bolao';
const org = () => get(K, 'nome') || 'Wellington';
const og = (m, f) => gg(get(K, 'g'), m, f);
const fora = () => get(K, 'rota') === 'fora';
const entra = (c, rota, cotas) => { avanca(K, 1); put(K, 'nome', c.n); put(K, 'g', c.g); put(K, 'rota', rota); put(K, 'cotas', cotas); };
cap(K, 1, {
  min: 20, max: 65, p: 0.03, cond: () => B.temFirma(),
  setup: G => { const col = one(B.npcs('colega')); if (col) return { n: B.first(col), g: col.g }; const g = B.pick(['m', 'f']); return { n: B.freshName(g, G.country), g }; },
  icon: '🎰', title: 'O bolão da firma',
  text: (G, c) => `${c.n}, do financeiro, passou de mesa em mesa: "Bolão da Mega-Bobo acumulada! ${R$(P(20))} a cota, 15 cotas, dessa vez vai!" A firma inteira entrou. Só falta você.`,
  choices: [
    { t: () => `Entrar com uma cota (${R$(P(20))})`, cond: () => B.age() < 18 || B.cash() >= P(20), fx: (G, c) => { B.money(-P(20)); entra(c, 'dentro', 1); return 'Você ganhou um papelzinho escrito "cota 15" à caneta. Guardou na carteira, do lado da foto 3x4.'; } },
    { t: () => `Entrar com três cotas (${R$(P(60))})`, cond: () => B.age() < 18 || B.cash() >= P(60), fx: (G, c) => { B.money(-P(60)); entra(c, 'dentro', 3); return 'Três cotas! Você já está escolhendo a cor da lancha.'; } },
    { t: 'Não entrar: "isso é dinheiro jogado fora"', fx: (G, c) => { entra(c, 'fora', 0); return 'Você explicou probabilidade pra firma inteira desenhando num guardanapo. Ninguém agradeceu.'; } }
  ]
});
cap(K, 2, {
  p: 0.65, icon: '💸', dx: 'O bolão da firma ganhou', title: 'SAIU!', cond: () => !fora() || B.hasJob(), // a rota de quem ficou na firma exige ainda ter o emprego
  text: () => fora()
    ? 'SAIU! O bolão da firma acertou a Mega-Bobo! No dia seguinte, o escritório amanheceu vazio: todo mundo pediu demissão por áudio. Todo mundo menos você.'
    : `SAIU! O bolão da firma acertou a Mega-Bobo! Só tem um detalhe: ${org()}, que estava com o bilhete, não aparece há três dias e o celular só dá "fora de área".`,
  choices: [
    { t: () => `Ir atrás de ${org()}`, cond: () => !fora(), fx: () => { avanca(K, 2); put(K, 'caca'); return 'Você seguiu as pistas no Bobogram: um pôr do sol, uma caipirinha e a legenda "nova fase 🙏". Localização: Porto Seguro.'; } },
    { t: 'Chamar a polícia', cond: () => !fora(), fx: () => { avanca(K, 2); put(K, 'pol'); return 'O delegado anotou tudo, suspirou e disse: "É o terceiro bolão sumido este mês."'; } },
    { t: () => `Confiar: "${og('ele', 'ela')} deve estar resolvendo"`, cond: () => !fora(), fx: () => { avanca(K, 2); S('karma', 2); return `Você manteve a fé e mandou um "bom dia" com florzinha pra ${org()} todo dia. Os colegas te chamaram de ingênu${B.o()}.`; } },
    { t: 'Assumir o trabalho da firma inteira', cond: () => fora(), fx: () => { avanca(K, 2); perf(10); S('hea', -4); return 'Você virou vendas, RH, TI e a moça do café ao mesmo tempo. O chefe te olha com lágrimas nos olhos.'; } },
    { t: 'Chorar no banheiro da firma', cond: () => fora(), fx: () => { avanca(K, 2); S('hap', -8); return ruim('Você chorou por 40 minutos. Pelo menos o banheiro estava vazio. A firma inteira estava.'); } }
  ]
});
cap(K, 3, {
  p: 0.65, icon: '🏝️', dx: 'O fim do bolão da firma', title: 'O fim do bolão', cond: () => !fora() || B.hasJob(),
  text: () => fora()
    ? `Um ano depois, a turma do bolão voltou ${B.hasJob() ? 'batendo na porta da firma' : 'batendo na sua porta'}: torraram tudo em lancha, show de pagode e "investimento" na moeda digital do papagaio. Agora querem emprego de volta. E quem decide é você, que virou peça-chave de tudo.`
    : `${org()} finalmente reapareceu, bronzead${og('o', 'a')} e de chapéu-panamá: "Gente, eu ia avisar! Fui resgatar o prêmio e... me empolguei um pouquinho."${get(K, 'pol') ? ' A polícia veio junto.' : ''}`,
  choices: [
    { t: 'Exigir sua parte', cond: () => !fora(), fx: () => {
      fim(K); const n = get(K, 'cotas') || 1;
      if (L(0.55 + (get(K, 'pol') ? 0.15 : 0) + (get(K, 'caca') ? 0.05 : 0))) { const v = P(400000) * n; B.money(v); S('hap', 20); B.memory('Ganhou no bolão da firma', '🎰'); return ok(`Depois de muita gritaria, ${org()} pagou tudo, com juros e pedido de desculpas: ${R$(v)} na sua conta! Você até gravou o áudio de demissão, como manda a tradição... mas deixou nos rascunhos.`); }
      const v = P(15000) * n; B.money(v); S('hap', -8); B.memory('Recebeu migalhas do bolão da firma', '🎰');
      return ruim(`${org()} gastou quase tudo num resort com tobogã. Sua parte: ${R$(v)}, em 12 parcelas no Pix.`);
    } },
    { t: 'Perdoar e pedir só um churrasco de reconciliação', cond: () => !fora(), fx: () => {
      fim(K); S('karma', 6); const n = get(K, 'cotas') || 1;
      if (L(0.5)) { const v = P(380000) * n; B.money(v); S('hap', 18); B.memory('O perdão rendeu o prêmio do bolão', '🎰'); return ok(`${org()} ficou tão comovid${og('o', 'a')} com o seu perdão que devolveu a sua parte inteirinha: ${R$(v)}. E o churrasco foi de picanha.`); }
      S('hap', 4); B.memory('Perdoou quem sumiu com o bolão da firma', '🎰');
      return 'O churrasco foi ótimo. O dinheiro, você nunca viu. Mas a farofa estava divina.';
    } },
    { t: 'Recontratar todo mundo, com saudade', cond: () => fora(), fx: () => { fim(K); S('karma', 5); perf(10); const v = P(15000); B.money(v); B.memory('Foi a única pessoa que não ficou rica no bolão e virou indispensável', '🎰'); return ok(`O pessoal voltou, humilde. Você ganhou um bônus de ${R$(v)} por ter segurado as pontas sozinh${B.o()}.`); } },
    { t: 'Recontratar só quem trouxe pão de queijo', cond: () => fora(), fx: () => { fim(K); S('hap', 8); perf(5); B.memory('Decidiu o destino dos ex-milionários do bolão', '🧀'); return 'Critério justo e transparente. Metade voltou com pão de queijo. A outra metade aprendeu e voltou com pão de queijo na semana seguinte.'; } }
  ]
});
}

// ======================================================================
// 10. O INVENTOR DE GARAGEM (15+)
// ======================================================================
{
const K = 'inventor';
const INV = ['o chinelo com GPS que nunca perde o par', 'o guarda-chuva que avisa quando vai chover', 'o pote que encontra a própria tampa', 'o controle remoto que grita quando some no sofá', 'o travesseiro que desliga o despertador sozinho', 'a caneca que avisa quando o café esfriou'];
const inv = () => get(K, 'inv') || INV[0];
const doInv = () => inv().replace(/^o /, 'do ').replace(/^a /, 'da ');
cap(K, 1, {
  min: 16, max: 70, p: 0.03, setup: () => ({ inv: B.pick(INV) }), // cap. 3 (contrato na TV) cai sempre com 18+
  icon: '💡', dx: 'A sua invenção', title: 'A ideia do século',
  text: (G, c) => `No banho, onde nascem todas as grandes ideias, você teve a ideia do século: ${c.inv}. "Como ninguém pensou nisso antes?!", você gritou, com xampu no olho.`,
  choices: [
    { t: () => `Montar um protótipo ${B.emPredio(B.G) ? 'na área de serviço' : 'na garagem'} (${R$(P(300))})`, cond: () => B.age() < 18 || B.cash() >= P(300), fx: (G, c) => { B.money(-P(300)); avanca(K, 1); put(K, 'inv', c.inv); S('int', 2); return (B.emPredio(B.G) ? 'A área de serviço' : 'Sua garagem') + ' virou laboratório: fios, fita isolante, ferro de solda e um extintor, por via das dúvidas.'; } },
    { t: () => `Registrar a patente antes de tudo (${R$(P(2500))})`, cond: () => B.cash() >= P(2500), fx: (G, c) => { B.money(-P(2500)); avanca(K, 1); put(K, 'inv', c.inv); put(K, 'patente'); return 'Você preencheu 47 formulários e agora tem um papel carimbado dizendo que a ideia é sua. Ninguém rouba. Ninguém.'; } },
    { t: 'Contar a ideia no churrasco e esquecer', fx: () => { fim(K); return 'Seis anos depois, você viu a sua invenção num comercial de TV, com outro nome. O dono da churrasqueira jura que não foi ele.'; } },
    { t: 'Montar com o que tem em casa', cond: () => B.age() >= 18 && B.cash() < P(300), fx: (G, c) => { avanca(K, 1); put(K, 'inv', c.inv); S('int', 2); return 'Fita crepe, um rádio velho e a tampa da panela de pressão. Funcionou por onze segundos. A panela nunca mais foi a mesma.'; } }
  ]
});
cap(K, 2, {
  p: 0.6, setup: () => ({ a: one(B.friends()) }),
  icon: '🔧', dx: 'O teste da invenção', title: 'O primeiro teste',
  text: () => `Chegou a hora do primeiro teste ${doInv()}. Você respirou fundo, colocou os óculos de proteção e apertou o botão...`,
  choices: [
    { t: 'Apertar com fé', fx: () => { avanca(K, 2); if (esperto(0.05)) { put(K, 'funciona'); S('hap', 8); return ok('...FUNCIONOU! Mais ou menos! Funciona 70% das vezes e só soltou faísca duas vezes. Sucesso absoluto.'); } S('hea', -3); return ruim('...BUM. O protótipo explodiu e levou sua sobrancelha esquerda junto. Mas você aprendeu muito. Versão 2.0 a caminho.'); } },
    { t: (G, c) => `Chamar ${c.a ? B.first(c.a) : 'um amigo engenheiro'} pra dar uma olhada`, fx: (G, c) => { avanca(K, 2); put(K, 'socio'); put(K, 'funciona'); if (c.a) B.bond(c.a, 6); return 'Bastou uma olhada, três fios trocados e um "ué, não era pra ligar no 220?". Funcionou! O preço: 10% da empresa, selado com aperto de mão sujo de graxa.'; } },
    { t: 'Desistir: a vida não é filme', fx: () => { fim(K); return 'O protótipo virou peso de porta. Um peso de porta muito inovador.'; } }
  ]
});
cap(K, 3, {
  p: 0.6, icon: '🦈', dx: 'A invenção na TV', title: 'Tubarões do Bobo',
  text: () => `Você foi selecionad${B.o()} pro programa "Tubarões do Bobo"! Cinco investidores milionários, um estúdio gelado e três minutos pra apresentar ${inv()}.`,
  choices: [
    { t: 'Apresentar com toda a lábia', fx: () => { avanca(K, 3); if (charme(0.4 + (get(K, 'funciona') ? 0.15 : 0))) { put(K, 'deal'); S('hap', 10); return ok(`Dois tubarões brigaram por você ao vivo! Você fechou com o mais simpático: ${R$(P(300000))} de investimento por 30% da empresa.`); } B.followers(B.rand(2000, 10000)); return ruim('O protótipo travou ao vivo e um tubarão disse "estou fora" antes de você terminar a frase. Pelo menos o vídeo viralizou.'); } },
    { t: 'Vender a ideia pra uma multinacional', fx: () => { fim(K); const v = P(B.rand(80000, 200000)); B.money(v); B.memory(`Vendeu a invenção ${doInv()}`, '💡'); return ok(`Antes mesmo do programa, uma multinacional ligou e ofereceu ${R$(v)} pela ideia. Você aceitou, comprou um sofá novo e nunca mais tomou banho sem um caderninho por perto.`); } },
    { t: 'Recusar a TV e seguir independente', fx: () => { avanca(K, 3); return 'Você recusou: "Minha invenção não precisa de tubarão." Seguiu na raça, com vaquinha online e muita fita isolante.'; } }
  ]
});
cap(K, 4, {
  p: 0.65, icon: '🚀', dx: 'O lançamento da invenção', title: 'O lançamento',
  text: () => `Dia do lançamento oficial ${doInv()}! ${get(K, 'deal') ? 'Com o dinheiro dos tubarões, uma fábrica produziu 50 mil unidades.' : `Na raça, você montou 2 mil unidades ${B.emPredio(B.G) ? 'na sala' : 'na garagem'}.`}${get(K, 'patente') ? ' Ah, e uma empresa gigante lançou um produto "parecidíssimo" na mesma semana.' : ''}`,
  choices: [
    { t: 'Lançar com campanha no Bobogram', fx: () => {
      fim(K);
      if (L(0.35 + (get(K, 'deal') ? 0.2 : 0) + (get(K, 'funciona') ? 0.1 : 0) + (get(K, 'socio') ? 0.05 : 0))) {
        const v = Math.round(P(B.rand(300000, 1200000)) * (get(K, 'deal') ? 1 : 0.4)); B.money(v); B.fame(10);
        B.addItem({ kind: 'item', name: `Patente ${doInv()}`, icon: '📃', value: P(50000) });
        B.memory(`Inventou ${inv()}`, '💡'); return ok(`Esgotou em 48 horas! O país inteiro quer ${inv()}. Seu lucro: ${R$(v)} e uma entrevista no jornal da noite.`);
      }
      const v = P(20000); B.money(-v); B.fame(4); B.memory(`Viu a invenção ${doInv()} virar meme nacional`, '💡');
      return ruim(`Recall! As unidades começaram a dar defeito e a mandar mensagem sozinhas pra tia do zap. Prejuízo de ${R$(v)}, mas o meme "invenção possuída" te deixou famos${B.o()}.`);
    } },
    { t: 'Processar a empresa copiona', cond: () => !!get(K, 'patente'), fx: () => {
      fim(K);
      if (L(0.65)) { const v = P(B.rand(400000, 900000)); B.money(v); B.memory('Ganhou um processo milionário com a patente da sua invenção', '⚖️'); return ok(`O carimbo valeu cada centavo: o juiz deu ganho de causa e a empresa gigante te pagou ${R$(v)} de indenização.`); }
      const v = P(30000); B.money(-v); B.memory('Perdeu um processo contra uma empresa gigante', '⚖️');
      return ruim(`Os advogados deles tinham advogados. Você perdeu e pagou ${R$(v)} de custas. Mas pendurou a patente num quadro, com orgulho.`);
    } },
    { t: 'Vender de porta em porta', fx: () => { fim(K); const v = P(B.rand(3000, 9000)); B.money(v); S('hap', 7); B.memory(`Vendeu ${inv()} de porta em porta`, '💡'); return ok(`Você vendeu quarenta e uma unidades na vizinhança. Trinta e nove voltaram para conserto, e todo mundo ficou para o café. Sobraram ${R$(v)}.`); } }
  ]
});
}

// ======================================================================
// 11. A CARTA DO "VOCÊ DO FUTURO" (12+)
// ======================================================================
{
const K = 'futuro';
const DICAS = { invest: 'invista um dinheirinho na Bobo Bananas S.A.', idioma: 'aprenda espanhol, vai ser útil', saude: 'comece a caminhar todo dia, seu joelho de 50 anos agradece' };
const bonus = () => {
  const inv = get(K, 'investiu');
  if (!inv) return '';
  const v = P(inv === 'pouco' ? B.rand(3000, 9000) : B.rand(60000, 180000)); B.money(v);
  return ` E tem mais: as ações da Bobo Bananas S.A. dispararam na bolsa, e o seu investimento virou ${R$(v)}!${menor() ? ' (' + B.osPais() + ' deixaram boa parte guardada na poupança até você fazer 18.)' : ''}`;
};
cap(K, 1, {
  min: 12, max: 50, p: 0.025, icon: '✉️', title: 'Uma carta do futuro',
  text: 'Chegou uma carta sem remetente, com selo amarelado e a SUA letra no envelope. Dentro: "Oi, sou você, do futuro. Não coma o pastel da rodoviária na quinta. Abra a próxima carta daqui a um ano. P.S.: corta essa franja."',
  choices: [
    { t: 'Obedecer: nada de pastel', fx: () => { avanca(K, 1); return `Na quinta, a rodoviária teve um surto de pastel suspeito. Metade da cidade passou mal. Você, não. E ficou arrepiad${B.o()} até a alma.`; } },
    { t: 'Comer o pastel por pura rebeldia', fx: () => { avanca(K, 1); put(K, 'rebelde'); if (B.chance(0.6)) { S('hea', -6); return ruim(`Três dias abraçad${B.o()} ao vaso sanitário. O você do futuro bem que avisou.`); } return 'O pastel estava ótimo. Talvez o você do futuro não seja tão esperto assim.'; } },
    { t: 'Achar que é pegadinha e jogar no lixo', fx: () => { fim(K); return 'A carta foi pro lixo. Na quinta, metade da cidade passou mal com o pastel da rodoviária. Você pensa nisso até hoje.'; } }
  ]
});
cap(K, 2, {
  p: 0.65, setup: () => ({ d: B.pick(Object.keys(DICAS)) }),
  icon: '✉️', title: 'A segunda carta',
  text: (G, c) => `Como prometido, chegou outra carta: "${get(K, 'rebelde') ? 'Eu AVISEI do pastel. Enfim. ' : 'Muito bem. '}Agora preste atenção: ${DICAS[c.d].replace(/\.$/, '')}. Confie em mim. Confie em você. Enfim, você entendeu."`,
  choices: [
    { t: 'Seguir o conselho', fx: (G, c) => {
      avanca(K, 2);
      if (c.d === 'invest') {
        if (B.cash() >= P(2000)) { B.money(-P(2000)); put(K, 'investiu', 'muito'); return menor() ? `Você convenceu ${B.parents().filter(p => !p.away).length > 1 ? B.seusPais() : 'seus responsáveis'} a abrir uma conta de investimento no seu nome e aplicar ${R$(P(2000))} das suas economias numa empresa de bananas que ninguém conhece. O gerente do banco olhou pra vocês três com pena.` : `Você investiu ${R$(P(2000))} numa empresa de bananas que ninguém conhece. O gerente do banco te olhou com pena.`; }
        put(K, 'investiu', 'pouco'); return menor() ? B.osPais() + ' aceitaram investir, no seu nome, tudo o que havia no seu cofrinho: umas moedas e uma figurinha repetida. O gerente do banco nem sabia que dava pra fazer isso.' : 'Você investiu tudo o que tinha: umas moedas e um vale-transporte. O gerente do banco nem sabia que dava pra fazer isso.';
      }
      if (c.d === 'idioma') { B.skill('espanhol', 15); return '¡Muy bien! Você se matriculou num curso de espanhol e já pede "una coxinha, por favor" com sotaque.'; }
      S('hea', 6); return 'Você começou a caminhar todo dia. Dá pra sentir seu joelho do futuro mandando um joinha.';
    } },
    { t: 'Ignorar: ninguém manda em você, nem você', fx: () => { avanca(K, 2); put(K, 'rebelde'); return 'Você guardou a carta na gaveta e fez exatamente o contrário. Por princípio.'; } }
  ]
});
cap(K, 3, {
  p: 0.65, setup: G => { const g = gAmor(); return { g, n: B.freshName(g, G.country) }; },
  icon: '☂️', title: 'A terceira carta',
  text: 'A terceira carta veio escrita às pressas: "URGENTE: amanhã, na fila da lotérica, alguém vai deixar cair um guarda-chuva amarelo. Pegue. NÃO fale do tempo. Repito: NÃO FALE DO TEMPO."',
  choices: [
    { t: 'Ir à lotérica e pegar o guarda-chuva', fx: (G, c) => {
      avanca(K, 3);
      const livre = !B.partner() && B.age() >= 14;
      const p = B.newNpc({ rel: livre ? 'namorado' : 'amigo', g: c.g, first: c.n, age: idadePar(), bond: livre ? 70 : 60 });
      put(K, 'npc', p.id); S('hap', 8);
      if (livre) return ok(`Você pegou o guarda-chuva, devolveu sorrindo e soltou: "Que calor, né?" Falou do tempo. Mesmo assim, ${c.n} riu. Um café virou um cinema, que virou um namoro.`);
      return `Você devolveu o guarda-chuva e, claro, falou do tempo. ${c.n} riu e vocês viraram ${B.g('amigos', gg(c.g, 'amigos', 'amigas'))} de fila de lotérica. Vocês se conhecem de costas.`;
    } },
    { t: 'Ficar em casa: chega de obedecer carta', fx: () => { avanca(K, 3); S('hap', 2); return 'Você ficou em casa, de braços cruzados. Choveu o dia inteiro. Você não tinha guarda-chuva.'; } }
  ]
});
cap(K, 4, {
  p: 0.65, icon: '📮', dx: 'A última carta do futuro', title: 'A última carta',
  text: 'A última carta veio com um pacote: papel de carta amarelado, selos antigos e instruções. "Agora é a sua vez. Escreva as cartas pro seu eu do passado e entregue no Correio da Rua Torta, guichê zero. Não faça perguntas."',
  choices: [
    { t: 'Escrever as cartas e fechar o ciclo', fx: () => { fim(K); S('int', 5); B.memory('Escreveu cartas para o próprio passado', '✉️'); return ok('Você escreveu tudo, inclusive "corta essa franja". No guichê zero, a atendente sorriu: "Até daqui a pouco." Quando você olhou pra trás, o guichê não existia mais.' + bonus()); } },
    { t: 'Investigar o tal Correio da Rua Torta', fx: () => { fim(K); S('int', 3); B.memory('Quase desvendou o mistério das cartas do futuro', '🔍'); return 'Não existe Rua Torta em mapa nenhum. Mas no fundo da sua gaveta você achou um rascunho, com a sua letra, de uma carta que você não se lembra de ter escrito.' + bonus(); } },
    { t: 'Queimar tudo e viver sem spoilers', fx: () => { fim(K); S('hap', 6); B.memory('Escolheu viver sem spoilers do futuro', '🔥'); return (B.sys.home && B.sys.home.predio && B.sys.home.predio(B.G) ? 'Você queimou as cartas numa panela velha, na área de serviço, e o vizinho de cima fechou a janela. ' : 'Você acendeu uma fogueira no quintal e assou marshmallow nas cartas. ') + 'A vida, a partir de agora, é surpresa.' + bonus(); } }
  ]
});
}

// ======================================================================
// 12. O ET QUE QUERIA FAZER AMIZADE (8–14 para começar)
// ======================================================================
{
const K = 'et';
const nm = () => get(K, 'nome') || 'Blorp';
cap(K, 1, {
  min: 8, max: 14, p: 0.03, setup: () => ({ n: B.pick(['Blorp', 'Zirk', 'Glub-Glub', 'Quórk', 'Bzzt']) }),
  icon: '👽', dx: 'O ET no quintal', title: 'Visita no quintal',
  text: (G, c) => `De madrugada, um barulho no quintal. Você foi ver: um serzinho verde do tamanho de um botijão estava comendo ${B.npcs('pet').length ? 'a ração do seu pet' : 'as goiabas do pé'} e olhando pra lua com saudade. Ele te viu, arrotou uma faísca e disse: "${c.n}".`,
  choices: [
    { t: 'Oferecer um pão de queijo', fx: (G, c) => { avanca(K, 1); put(K, 'nome', c.n); S('hap', 8); return ok(`${c.n} comeu, brilhou inteirinho de felicidade e te deu um abraço gelado. Vocês agora são amigos intergalácticos.`); } },
    { t: 'Chamar os adultos', fx: (G, c) => { avanca(K, 1); put(K, 'nome', c.n); return `Os adultos vieram, olharam e só viram um botijão de gás. ${c.n} piscou pra você. Pelo jeito, ele só aparece pra quem acredita.`; } },
    { t: 'Gritar e se esconder debaixo da cama', fx: () => { fim(K); B.memory('Viu um ET no quintal (ninguém acredita)', '👽'); return 'Você passou a noite debaixo da cama. De manhã, só havia pegadas de três dedos e um pão de queijo mordido. Ninguém acredita em você até hoje.'; } }
  ]
});
cap(K, 2, {
  p: 0.65, setup: () => ({ a: one(B.friends()) }),
  icon: '📺', title: 'Um ET noveleiro',
  text: () => `${nm()} agora mora escondido no seu guarda-roupa. Aprendeu a falar vendo novela e só fala em tom dramático: "Você... é... a minha... FAMÍLIA!". Também perguntou o que é boleto e ficou três dias em choque com a resposta.`,
  choices: [
    { t: 'Ensinar coisas da Terra: futebol, brigadeiro e Carnaval', fx: () => { avanca(K, 2); S('hap', 6); return `${nm()} se apaixonou por brigadeiro e por marchinha de Carnaval. Agora dança em cima da sua cama às 3h da manhã com as antenas piscando.`; } },
    { t: 'Pedir ajuda com a lição de casa', fx: () => { avanca(K, 2); S('int', 5); if (B.G.edu) B.G.edu.grade = B.clamp((B.G.edu.grade ?? 50) + 8); return 'Ele resolveu suas contas em 0,2 segundo e explicou física quântica usando uma meia. Você tirou 10. A professora desconfiou.'; } },
    { t: (G, c) => `Contar o segredo pra ${B.first(c.a)}`, cond: (G, c) => !!c.a, fx: (G, c) => { avanca(K, 2); B.bond(c.a, 12); return `${B.first(c.a)} desmaiou, acordou, viu ${nm()} de novo e desmaiou de novo. Quando levantou, já era do clube.`; } }
  ]
});
cap(K, 3, {
  p: 0.65, icon: '🕴️', dx: 'Os homens de preto atrás do ET', title: 'Homens de preto',
  text: () => `Um carro preto parou na frente de casa. Dois homens de terno e óculos escuros, da "Agência Nacional de Assuntos Esquisitos", perguntaram sobre "luzes estranhas no seu quintal". No guarda-roupa, ${nm()} tremia feito gelatina.`,
  choices: [
    { t: () => `Mentir na cara dura pra proteger ${nm()}`, fx: () => { avanca(K, 3); S('karma', 5); if (charme(0.55)) return ok(`"Luzes? Deve ser o vizinho soltando pipa com LED." Os agentes anotaram e foram embora. ${nm()} te deu um beijo de ventosa.`); put(K, 'vigiado'); return 'Eles não acreditaram muito, mas foram embora. Agora tem um carro preto estacionado na esquina todo santo dia.'; } },
    { t: 'Ajudar a fugir pela janela até a nave', fx: () => { avanca(K, 3); put(K, 'fuga'); S('hea', -1); return `Vocês correram de madrugada até o terreno baldio. A nave estava disfarçada de carro abandonado. "Falta uma peça", disse ${nm()}, olhando pra antena da sua casa.`; } },
    { t: 'Entregar o ET pros agentes', fx: () => { fim(K); S('karma', -15); S('hap', -10); B.memory('Entregou um amigo ET para o governo', '👽'); return ruim(`Você ganhou um certificado e um boné. ${nm()} te olhou pela janela do carro preto. Você nunca vai esquecer aquele olhar.`); } }
  ]
});
cap(K, 4, {
  p: 0.7, icon: '🛸', dx: 'A volta do ET para casa', title: 'Hora de voltar pra casa',
  text: () => `A nave de ${nm()} finalmente ficou pronta. A peça que faltava era ${get(K, 'fuga') ? 'mesmo ' : ''}a antena da TV da sua casa (a família ainda não percebeu).${get(K, 'vigiado') ? ' Por sorte, o carro preto da esquina estava no lava-jato.' : ''} Antes de partir, ele te olhou com os seis olhos marejados: "${B.g('Terráqueo', 'Terráquea')}... obrigado."`,
  choices: [
    { t: 'Dar tchau e prometer nunca esquecer', fx: () => { fim(K); S('int', 5); S('hap', 8); B.addItem({ kind: 'item', name: `Cristal de ${nm()}`, icon: '💎', value: menor() ? P(500) : P(50000), adultValue: menor() ? P(50000) : undefined }); B.memory('Ajudou um ET a voltar pra casa', '👽'); return ok(`${nm()} te deu um cristal que brilha quando alguém mente. A nave subiu sem barulho, piscou três vezes e virou estrela. Toda noite, uma estrela pisca pra você.`); } },
    { t: 'Pedir pra dar uma voltinha na nave', fx: () => { fim(K); B.memory('Deu uma volta de disco voador', '🛸'); if (L(0.7)) { S('hap', 15); return ok(`Você viu a Terra lá de cima, deu tchau pra Lua e foi deixad${B.o()} em casa antes do café. Ninguém percebeu nada, exceto a areia lunar no tênis.`); } S('hea', -3); S('hap', 5); return 'Você vomitou em gravidade zero, e o vômito ficou flutuando em volta da sua cabeça. Mesmo assim: VOCÊ ANDOU DE DISCO VOADOR.'; } },
    { t: 'Pedir pra ele ficar', fx: () => { fim(K); S('hap', 4); B.addItem({ kind: 'item', name: 'Rádio intergaláctico', icon: '📻', value: P(1500) }); B.memory(`Ganhou um rádio pra falar com o ET ${nm()}`, '📻'); return '"Não posso. Minha mãe tá me chamando pra jantar há 300 anos." Mas ele deixou um rádio intergaláctico. Toda sexta, às 21h, chega um "bip-bip" do espaço.'; } }
  ]
});
}

// ======================================================================
// 13. CONCURSO DE CULINÁRIA NA TV — MASTERBOBO (18+)
// ======================================================================
{
const K = 'masterbobo';
const PRATOS = ['escondidinho de carne-seca', 'lasanha de domingo', 'moqueca', 'feijoada', 'bolo de rolo', 'baião de dois', 'torta de frango da família'];
const prato = () => get(K, 'prato') || 'lasanha de domingo';
const rv = c => { put(K, 'rival', c.n); put(K, 'rg', c.g); };
cap(K, 1, {
  min: 18, max: 75, p: 0.025, setup: () => ({ prato: B.pick(PRATOS) }),
  icon: '👨‍🍳', dx: 'A inscrição no MasterBobo', title: 'Você TEM que se inscrever!',
  text: (G, c) => `Depois de mais um almoço em que você fez ${c.prato}, a família inteira insistiu: "Você TEM que se inscrever no MasterBobo!" As inscrições fecham amanhã e pedem um vídeo cozinhando.`,
  choices: [
    { t: 'Gravar o vídeo e se inscrever', fx: (G, c) => { avanca(K, 1); put(K, 'prato', c.prato); put(K, 'pts', 0); return 'Você gravou 31 vezes. Na versão final, o gato do vizinho aparece roubando um pedaço no fundo. A produção amou.'; } },
    { t: () => `Fazer um curso intensivo antes (${R$(P(1500))})`, cond: () => B.age() < 18 || B.cash() >= P(1500), fx: (G, c) => { B.money(-P(1500)); B.skill('culinaria', 12); avanca(K, 1); put(K, 'prato', c.prato); put(K, 'pts', 1); return 'Uma semana de curso: você aprendeu a cortar cebola sem chorar e a falar "emulsionar" com naturalidade.'; } },
    { t: 'Desistir: a cozinha da TV é pequena pro seu talento', fx: () => { fim(K); return 'Você não se inscreveu. Todo domingo, vendo o programa, solta um "eu faria melhor". A família concorda, só pra garantir o almoço.'; } }
  ]
});
cap(K, 2, {
  p: 0.65, icon: '📦', dx: 'A caixa misteriosa do MasterBobo', title: 'A caixa misteriosa',
  text: () => `Você foi selecionad${B.o()}! Primeira prova do MasterBobo, diante do temido Chef Jean-Pierre Bobô: a caixa misteriosa. Dentro: jiló, leite condensado, sardinha em lata e biscoito de polvilho. 45 minutos no relógio.`,
  choices: [
    { t: 'Ousar: "jiló brûlée com farofa de polvilho"', sub: 'arriscado', fx: () => { avanca(K, 2); if (hab('culinaria', 0.35)) { soma(K, 'pts', 2); B.fame(2); return ok('O chef provou, ficou dez segundos em silêncio e disse: "Isso é... inaceitavelmente delicioso." Você passou em primeiro!'); } return ruim('O chef cuspiu discretamente num guardanapo. Você passou na repescagem por pura simpatia do público.'); } },
    { t: 'Fazer o simples bem feito: sardinha empanada', fx: () => { avanca(K, 2); soma(K, 'pts', 1); return 'Clássico e honesto. O chef disse "correto". Vindo dele, é praticamente um abraço.'; } }
  ]
});
cap(K, 3, {
  p: 0.65, setup: G => { const g = B.pick(['m', 'f']); return { g, n: B.freshName(g, G.country) }; },
  icon: '🧂', dx: 'A semifinal do MasterBobo', title: 'Sabotagem na semifinal',
  text: (G, c) => `Semifinal. ${c.n}, ${gg(c.g, 'seu rival', 'sua rival')} de bancada, trocou o açúcar pelo sal no seu pote enquanto você buscava ingredientes. Você só percebeu ao provar o creme. Faltam 12 minutos.`,
  choices: [
    { t: 'Transformar o desastre num prato salgado', fx: (G, c) => { avanca(K, 3); rv(c); if (hab('culinaria', 0.4)) { soma(K, 'pts', 2); return ok(`Seu "creme salgado de improviso" virou molho de um peixe que nem estava no plano. O chef aplaudiu de pé. ${c.n} ficou verde.`); } return 'Deu pra salvar mais ou menos. O chef disse "interessante", que no idioma dele significa "não".'; } },
    { t: 'Denunciar ao vivo', fx: (G, c) => { avanca(K, 3); rv(c); soma(K, 'pts', 1); B.fame(3); return `A câmera fechou no seu rosto indignado e virou meme: "a cara de quem achou sal no açúcar". ${c.n} levou advertência.`; } },
    { t: (G, c) => `Vingança: pimenta no prato ${gg(c.g, 'do rival', 'da rival')}`, sub: 'feio, mas eficaz', fx: (G, c) => { avanca(K, 3); rv(c); S('karma', -5); soma(K, 'pts', 1); return `Você pingou pimenta "Bafo de Dragão" no prato de ${c.n}. O chef chorou, tossiu e eliminou ${gg(c.g, 'o rival', 'a rival')}. Ninguém viu. Só a sua consciência.`; } }
  ]
});
cap(K, 4, {
  p: 0.7, icon: '🏆', dx: 'A final do MasterBobo', title: 'A grande final',
  text: () => `A GRANDE FINAL do MasterBobo! Tema livre. Você decidiu apostar tudo em ${prato()}, com um toque de ${B.pick(['saudade', 'raspas de limão', 'doce de leite', 'pimenta biquinho'])}. A família inteira está na plateia, com cartaz e tudo.`,
  choices: [
    { t: 'Cozinhar com o coração', fx: () => finalMB(0) },
    { t: 'Contar a história da família enquanto cozinha', sub: 'emocionar os jurados', fx: () => finalMB(charme(0.5) ? 0.12 : -0.05) }
  ]
});
function finalMB(b) {
  fim(K);
  if (L(0.3 + (get(K, 'pts') || 0) * 0.1 + B.skill('culinaria') / 250 + b)) {
    const v = P(250000); B.money(v); B.fame(15); B.followers(B.rand(100000, 400000)); S('hap', 20);
    B.addItem({ kind: 'item', name: 'Troféu MasterBobo', icon: '🏆', value: P(5000) });
    B.memory('Venceu o MasterBobo', '🏆');
    return ok(`CAMPEÃ${B.g('O', '')}! O Chef Jean-Pierre Bobô provou, fechou os olhos e chorou na frente do país inteiro. Você levou ${R$(v)}, o troféu e um convite pra escrever um livro de receitas.`);
  }
  const v = P(20000); B.money(v); B.fame(6); S('hap', 2);
  B.memory(`${B.g('Vice-campeão', 'Vice-campeã')} do MasterBobo`, '🥈');
  return `Segundo lugar, por meio ponto. O chef disse que faltou "alma" (e sal). Mas uma marca de tempero te contratou como garot${B.o()}-propaganda por ${R$(v)}.`;
}
}

// ======================================================================
// 14. AMIZADE POR CARTAS COM ALGUÉM DE OUTRO PAÍS (10–16 para começar)
// ======================================================================
{
const K = 'cartas';
const PAISES = ['JP', 'IT', 'DE', 'FR', 'KR', 'US', 'AR', 'MX', 'GB', 'CA', 'ES', 'AU'];
const PRES = { JP: 'um mochi duro feito pedra', IT: 'macarrão em formato de letrinha', DE: 'um chocolate que chegou derretido', FR: 'um cartão-postal perfumado', KR: 'um pacote de lámen superapimentado', US: 'um boné de time de beisebol', AR: 'doce de leite (o que gerou uma longa discussão)', MX: 'uma pimenta que deveria ser ilegal', GB: 'um saquinho de chá e um pedido de desculpas pela comida', CA: 'xarope de bordo', ES: 'um leque de flamenco', AU: 'um coala de pelúcia' };
const pn = () => get(K, 'nome') || 'Yui';
const pg = (m, f) => gg(get(K, 'g'), m, f);
const pais = () => B.COUNTRIES[get(K, 'c')] || B.COUNTRIES.JP;
const lingua = () => ({ ja: 'japones', es: 'espanhol' })[pais().lang] || 'ingles';
const guarda = c => { put(K, 'c', c.c); put(K, 'g', c.g); put(K, 'nome', c.n); put(K, 'last', c.l); put(K, 'cid', c.cid); };
cap(K, 1, {
  min: 10, max: 16, p: 0.04,
  setup: G => { const c = B.pick(PAISES.filter(x => x !== G.country)); const g = B.pick(['m', 'f']); return { c, g, n: B.freshName(g, c), l: B.lastName(c), cid: B.pick(B.COUNTRIES[c].cities) }; },
  icon: '✉️', title: 'Amizade por cartas',
  text: (G, c) => `Trabalho da escola: trocar cartas com alguém de outro país. Você tirou ${c.n}, de ${c.cid}, ${B.COUNTRIES[c.c].name} ${B.COUNTRIES[c.c].flag}. A primeira carta chegou com o desenho de um ${B.pick(['gato samurai', 'castelo', 'dinossauro de chapéu', 'foguete'])} e a pergunta: "É verdade que aí todo mundo dança na rua o dia inteiro?"`,
  choices: [
    { t: 'Responder caprichado, com adesivos e tudo', fx: (G, c) => { avanca(K, 1); guarda(c); B.skill('ingles', 3); S('hap', 4); return 'Você escreveu três páginas, desenhou um mapa da sua rua e colou adesivo de dinossauro. O correio internacional nunca viu tanto capricho.'; } },
    { t: 'Mandar três linhas só pra cumprir tabela', fx: (G, c) => { avanca(K, 1); guarda(c); return `Você escreveu "Hi. I am fine. Bye." Mesmo assim, ${c.n} respondeu com quatro páginas. Que pessoa intensa.`; } },
    { t: 'Não fazer o trabalho', fx: (G, c) => { fim(K); if (B.G.edu) B.G.edu.grade = B.clamp((B.G.edu.grade ?? 50) - 3); return `Você tirou zero, e ${c.n} ficou esperando uma carta que nunca chegou. Em dezembro veio um cartão de Natal assim mesmo: "Acho que o correio perdeu a sua."`; } }
  ]
});
cap(K, 2, {
  p: 0.65, setup: () => ({ seg: B.pick(['quero aprender a sambar', 'tenho medo de pombo', 'nunca vi o mar', 'choro em comercial de margarina']) }),
  icon: '📦', title: 'Presentes pelo correio',
  text: (G, c) => `As cartas viraram tradição. Você mandou uma paçoca (que chegou em pó); ${pn()} mandou ${PRES[get(K, 'c')] || 'um chaveiro'}. Na última carta, ${pg('ele', 'ela')} contou um segredo: "${B.cap(c.seg)}."`,
  choices: [
    { t: () => `Aprender a língua de ${pn()}`, fx: () => { avanca(K, 2); B.skill(lingua(), 10); return `Você começou a estudar sozinh${B.o()}, com vídeos e um dicionário de bolso. A próxima carta vai ter pelo menos uma frase certa.`; } },
    { t: 'Mandar uma playlist de música brasileira', fx: () => { avanca(K, 2); S('hap', 3); return `${pn()} respondeu que agora acorda ouvindo pagode e que a família inteira aprendeu a dançar axé na sala.`; } },
    { t: 'Contar um segredo seu também', fx: () => { avanca(K, 2); put(K, 'segredo'); const ff = B.me().g === 'f' && get(K, 'g') === 'f'; return `Você contou que ainda dorme com a luz do corredor acesa. Agora vocês guardam os segredos ${ff ? 'uma da outra, cada uma' : 'um do outro, cada um'} num continente.`; } }
  ]
});
cap(K, 3, {
  p: 0.6, icon: '✈️', dx: 'O encontro com a amizade das cartas', title: 'Finalmente!',
  text: () => `Depois de anos de cartas, chegou a grande notícia: "${menor() ? 'Meus pais deixaram!' : 'Juntei dinheiro!'} Ou eu vou te visitar no Carnaval, ou você vem pra cá. O que acha?" — ${pn()}`,
  choices: [
    { t: () => (menor() ? `Pedir em casa para receberem ${pn()} no Carnaval` : `Receber ${pn()} em casa no Carnaval (${R$(P(1500))})`), cond: () => menor() || B.cash() >= P(1500), fx: () => { if (!menor()) B.money(-P(1500)); avanca(K, 3); put(K, 'rota', 'visita'); return menor() ? B.osPais() + ' toparam (depois de muita insistência). Você arrumou o quarto, separou confete e ensaiou um "welcome" com sotaque. A contagem regressiva começou.' : 'Você arrumou o quarto, comprou confete e ensaiou um "welcome" com sotaque. A contagem regressiva começou.'; } },
    { t: () => `Viajar até ${pais().name} (${R$(P(9000))})`, cond: () => !menor() && B.cash() >= P(9000), fx: () => { B.money(-P(9000)); avanca(K, 3); put(K, 'rota', 'viagem'); return 'Passaporte tirado, mala feita com seis quilos de paçoca e uma lista de 40 perguntas pra fazer pessoalmente.'; } },
    { t: () => `Convencer ${B.parents().filter(p => !p.away).length > 1 ? B.seusPais() : 'seus responsáveis'} a viajar até ${pais().name} nas férias`, cond: () => menor() && B.parents().some(p => !p.away), fx: () => { avanca(K, 3); put(K, 'rota', 'viagem'); put(K, 'fam'); return 'Depois de um PowerPoint com 23 slides sobre "intercâmbio cultural", ' + B.osPais(1) + ' toparam juntar dinheiro pras férias da família. Você já fez a mala, com seis quilos de paçoca.'; } },
    { t: 'Deixar pra depois', fx: () => { avanca(K, 3); put(K, 'rota', 'adiou'); S('hap', -2); return `Você inventou uma desculpa. ${pn()} respondeu: "Tudo bem. Um dia a gente se vê." A carta seguinte veio com metade do tamanho.`; } },
    { t: 'Avisar que só tem um colchão na sala', cond: () => !menor() && B.cash() < P(1500), fx: () => { avanca(K, 3); put(K, 'rota', 'visita'); return `Você mandou a verdade e uma foto do colchão. ${pn()} respondeu que já dormiu em lugar pior e perguntou se podia ficar com o lado da janela.`; } }
  ]
});
cap(K, 4, {
  p: 0.65, icon: '🤗', dx: 'Frente a frente, depois das cartas', title: 'Cara a cara',
  text: () => {
    const r = get(K, 'rota'), anos = desde(K);
    if (r === 'viagem') return `Você desembarcou${get(K, 'fam') ? ' com sua família' : ''} em ${get(K, 'cid') || 'terra estrangeira'} e lá estava ${pn()}, segurando uma placa com o seu nome escrito errado. Foram ${B.anos(anos)} de cartas pra chegar nesse abraço.`;
    if (r === 'visita') return `${pn()} desembarcou no aeroporto${menor() ? ' com os pais' : ''}, segurando um cartaz: "BEM-VINDO EU". Vocês se reconheceram na hora, pela letra. Foram ${B.anos(anos)} de cartas.`;
    return `De tanto você adiar, ${pn()} cansou de esperar: apareceu de surpresa na sua porta${menor() ? ', com os pais a tiracolo' : ''}, de mochila e chapéu de turista. "Eu disse que um dia a gente se via!"`;
  },
  choices: [
    { t: 'Melhores amigos pra vida toda', fx: () => { fim(K); const p = B.newNpc({ rel: 'melhoramigo', g: get(K, 'g'), first: pn(), last: get(K, 'last') || '', age: Math.max(B.age(), 10) + B.rand(-1, 1), bond: 88 }); put(K, 'npc', p.id); S('hap', 12); B.memory(`Conheceu pessoalmente ${pn()}, ${pg('amigo', 'amiga')} de cartas de ${pais().name}`, '✉️'); return ok('Vocês passaram dias rindo de piadas que só fazem sentido por carta. A amizade atravessou um oceano e não perdeu nem uma vírgula.'); } },
    { t: 'Sentir um frio na barriga...', cond: () => !B.partner() && B.age() >= 14 && compat(get(K, 'g')), fx: () => { fim(K); const p = B.newNpc({ rel: 'namorado', g: get(K, 'g'), first: pn(), last: get(K, 'last') || '', age: idadePar(), bond: 80 }); p.natalP = get(K, 'c'); put(K, 'npc', p.id); S('hap', 15); B.memory(`Se apaixonou por ${pn()}, ${pg('o amigo', 'a amiga')} de cartas`, '💌'); return ok('No último dia, no portão de embarque, rolou aquele silêncio de novela. Vocês ficaram de mãos dadas até a última chamada. As cartas agora terminam com coraçãozinho.'); } },
    { t: 'Ficar sem saber o que dizer', fx: () => { fim(K); const p = B.newNpc({ rel: 'amigo', g: get(K, 'g'), first: pn(), last: get(K, 'last') || '', age: Math.max(B.age(), 10) + B.rand(-1, 1), bond: 66 }); put(K, 'npc', p.id); S('hap', 7); return `Por carta, vocês falavam de tudo. Ao vivo, falaram do tempo e do tamanho da mala. No dia seguinte, a três metros de você, ${pn()} escreveu uma carta. Tinha nove páginas.`; } }
  ]
});
}

// ======================================================================
// 15. A VIDENTE QUE ACERTA TUDO (18+)
// ======================================================================
{
const K = 'vidente';
const PREV = {
  elevador: { t: 'Não entre em elevador nesta sexta-feira.', sim: () => `Você subiu 14 andares de escada, bufando. O elevador quebrou com o síndico dentro por quatro horas. Você está suad${B.o()}, mas livre.`, nao: () => { S('hap', -4); return ruim(`Você entrou no elevador. Ficou ${B.g('preso', 'presa')} quatro horas com o síndico, que contou a vida inteira dele. Duas vezes.`); } },
  negocio: { t: 'Alguém vai te oferecer um negócio imperdível. Perca.', sim: () => 'Seu primo ofereceu sociedade num quiosque de capinha de celular. Você recusou. No mês seguinte, o quiosque foi engolido por uma loja de 1,99.', nao: () => { const v = P(3000); B.money(-v); return ruim(`Você entrou na sociedade do quiosque de capinhas do seu primo. Perdeu ${R$(v)} e ganhou 400 capinhas de um celular que ninguém usa.`); } },
  pato: { t: 'Cuidado com o pato.', sim: () => 'Você passou longe de todos os lagos e praças. Do outro lado da rua, um pato te encarou. Ele sabe.', nao: () => { S('hea', -2); return ruim('Você riu da previsão. No mesmo dia, um pato te bicou na canela sem motivo nenhum. Madame Clotilde, de longe, só balançou a cabeça.'); } }
};
cap(K, 1, {
  min: 18, max: 75, p: 0.025, cond: G => !(G.dst && G.dst.v && G.year - G.dst.v.y < 12), icon: '🔮', title: 'A vidente da feira',
  text: 'Na feira, uma senhora de turbante roxo te segurou pelo braço: "Sou Madame Clotilde. Na terça-feira, você vai pisar num chiclete de menta." Você riu. Na terça, pisou. Era de menta.',
  choices: [
    { t: () => `Voltar pra uma consulta completa (${R$(P(100))})`, cond: () => B.age() < 18 || B.cash() >= P(100), fx: () => { B.money(-P(100)); avanca(K, 1); const v = P(300); B.money(v); return `Ela embaralhou as cartas: "Vejo um homem de bigode... e um envelope." No dia seguinte, o carteiro (de bigode) trouxe uma restituição de ${R$(v)}.`; } },
    { t: 'Ficar com medo e mudar o caminho da feira', fx: () => { avanca(K, 1); return 'Você mudou de rua. Madame Clotilde estava lá, na outra esquina, acenando: "Eu sabia que você viria por aqui."'; } },
    { t: 'Coincidência. Chiclete tem em todo lugar', fx: () => { fim(K); return 'Você ignorou. Na semana seguinte, pisou em outro chiclete. De tutti-frutti. Esse, pelo menos, ela não tinha previsto.'; } }
  ]
});
cap(K, 2, {
  p: 0.6, setup: G => ({ k: B.pick(Object.keys(PREV).filter(k => k !== 'elevador' || emPredio(G))) }), // elevador com síndico: só para quem mora em prédio
  icon: '🃏', title: 'Uma nova previsão',
  text: (G, c) => `Madame Clotilde surgiu do nada, olhou fundo nos seus olhos e sussurrou: "${PREV[c.k].t}"`,
  choices: [
    { t: 'Obedecer à previsão', fx: (G, c) => { avanca(K, 2); S('hap', 3); return PREV[c.k].sim(); } },
    { t: 'Desafiar o destino', fx: (G, c) => { avanca(K, 2); return PREV[c.k].nao(); } }
  ]
});
cap(K, 3, {
  p: 0.6, icon: '☕', dx: 'O Trabalho Completo da vidente', title: 'O Trabalho Completo',
  text: () => `"Agora vejo algo grande", disse Madame Clotilde, encarando a bola de cristal embaçada (era o vapor do café). "Muito dinheiro... ou nenhum. As cartas estão borradas. Por ${R$(P(5000))}, faço o Trabalho Completo e te digo exatamente o quê."`,
  choices: [
    { t: () => `Pagar o Trabalho Completo (${R$(P(5000))})`, cond: () => B.cash() >= P(5000), fx: () => { B.money(-P(5000)); avanca(K, 3); put(K, 'pagou'); return 'Ela acendeu sete velas, queimou um raminho de alecrim e escreveu um número num guardanapo: "Na hora certa, você vai saber o que fazer com isso."'; } },
    { t: 'Investigar como ela acerta tudo', fx: () => { avanca(K, 3); if (esperto()) { S('int', 3); return 'Você descobriu: ela lê jornal de seis cidades, conhece todo mundo da feira e tem memória de elefante. Mas o chiclete de menta? Isso ninguém explica.'; } return 'Você seguiu Madame Clotilde por uma semana. Ela foi ao mercado, ao bingo e à missa. No último dia, virou pra trás e te deu tchau.'; } },
    { t: 'Agradecer e ir embora', fx: () => { avanca(K, 3); return '"Você volta", disse ela, sem tirar os olhos do café. Você jurou que não. Você sabe que vai.'; } }
  ]
});
cap(K, 4, {
  p: 0.65, icon: '🔮', title: 'O legado de Madame Clotilde',
  text: 'Chegou um envelope com cheiro de incenso: Madame Clotilde vai se aposentar e se mudar pra Caldas Novas. "Escolhi você pra receber meu legado. As cartas disseram que seria você, desde o chiclete."',
  choices: [
    { t: 'Assumir a barraca de vidente', fx: () => { fim(K); put(K, 'herdeiro'); const v = P(30000); B.money(v); B.addItem({ kind: 'item', name: 'Bola de cristal de Madame Clotilde', icon: '🔮', value: P(8000) }); B.memory('Herdou a barraca de Madame Clotilde', '🔮'); return ok(`Na primeira semana, você previu que ia chover... e choveu. Fila na barraca, ${R$(v)} no primeiro ano e um turbante roxo novinho.`); } },
    { t: 'Abrir o guardanapo com o número', cond: () => !!get(K, 'pagou'), fx: () => {
      fim(K);
      if (L(0.5)) { const v = P(B.rand(150000, 500000)); B.money(v); B.memory('Ganhou na loteria com o número da vidente', '🍀'); return ok(`Você jogou o número na Mega-Bobo e... ACERTOU! ${R$(v)}! Madame Clotilde mandou só um áudio: "Eu disse."`); }
      B.memory('O guardanapo de Madame Clotilde era só um telefone', '🔮');
      return 'O número era o telefone dela em Caldas Novas. Ela atendeu no primeiro toque: "Eu sabia que você ia ligar, meu bem. O Trabalho era esse: você nunca mais se esquecer de mim."';
    } },
    { t: 'Pedir uma última previsão', fx: () => { fim(K); S('hap', 8); B.memory('Ouviu a última previsão de Madame Clotilde', '🔮'); return `Ela segurou sua mão: "${B.pick(['Você vai viver muito e reclamar do joelho a partir dos 40.', 'Um dia você vai ser quem conta as histórias no almoço de domingo.', 'Você ainda vai rir muito. E vai ter um cachorro chamado Biscoito.', 'Nunca, jamais, confie num pato.'])}" Depois piscou e foi embora puxando a mala de rodinhas.`; } }
  ]
});
}

// ======================================================================
// 16. A HERANÇA DE UM CASTELO NA ITÁLIA (25+)
// ======================================================================
{
const K = 'castelo';
const tia = () => get(K, 'tia') || 'tia Neusa';
const share = () => (get(K, 'rota') === 'dividir' ? 0.4 : 1);
const viagem = () => { B.money(-P(8000)); const TR = B.sys.travel; if (TR && TR.foi) TR.foi('IT'); };
cap(K, 1, {
  min: 25, max: 80, p: 0.02,
  cond: G => G.country !== 'IT', setup: () => { const t = one(B.npcs('tio')); return { tia: t ? `${t.g === 'f' ? 'tia' : 'tio'} ${B.first(t)}` : 'tia Neusa' }; },
  icon: '🏰', title: 'Uma carta da Itália',
  text: (G, c) => `Chegou uma carta com brasão e carimbo da Itália: "Prezad${B.o()} herdeir${B.o()}: o senhor Bartolomeo Bobolini, seu tio-bisavô, deixou-lhe o Castello di Bobolino, na Toscana." No mesmo dia, ${c.tia}, que nunca te liga, ligou três vezes.`,
  choices: [
    { t: 'Aceitar a herança', fx: (G, c) => { avanca(K, 1); put(K, 'tia', c.tia); S('hap', 8); return `Você respondeu com um "Sì!" aprendido na novela. Agora você é, oficialmente, ${B.g('dono', 'dona')} de um castelo. Ou do que sobrou dele.`; } },
    { t: 'Pesquisar antes se não é golpe', fx: (G, c) => { avanca(K, 1); put(K, 'tia', c.tia); S('int', 2); return 'Você pesquisou: o castelo existe, o tio existiu e o tabelião tem foto no Bobogram segurando um gato. Parece legítimo.'; } },
    { t: 'Ignorar: com certeza é golpe', fx: () => { fim(K); B.memory('Ignorou a herança de um castelo... e era verdade', '🏰'); return ruim('Era verdade. O castelo foi a leilão e virou hotel de luxo. Você descobriu pela TV, num domingo à noite, comendo macarrão instantâneo.'); } }
  ]
});
cap(K, 2, {
  p: 0.6, icon: '🐈', title: 'O Castello di Bobolino',
  text: () => `Você chegou à Toscana (só a passagem custou ${R$(P(8000))}) e viu o Castello di Bobolino: torre torta, 47 gatos, uma adega com vinho de 1890 e um telhado que é mais buraco que telha. Na porta, ${tia()} e dois primos de terceiro grau, com advogado: "Esse castelo é da família TODA!"`,
  choices: [
    { t: () => `Contratar advogado italiano e brigar (${R$(P(25000))})`, cond: () => B.age() < 18 || B.cash() >= P(25000), fx: () => { viagem(); B.money(-P(25000)); avanca(K, 2); put(K, 'rota', 'justica'); return 'Seu advogado se chama Dottore Fabrizio, fala com as mãos e cobra por gesto. O processo começou.'; } },
    { t: 'Propor dividir o castelo com os parentes', fx: () => { viagem(); avanca(K, 2); put(K, 'rota', 'dividir'); S('karma', 4); return 'Os parentes ficaram sem reação. Teve até choro. Agora vocês são sócios de um castelo e de um grupo de zap chamado "Castelo da Família 🏰".'; } },
    { t: 'Desafio: quem aguentar uma semana no castelo fica com ele', fx: () => { viagem(); avanca(K, 2); if (L(0.55)) { put(K, 'rota', 'desafio'); return ok('Na terceira noite, um gato derrubou uma armadura e os parentes fugiram de pijama pro aeroporto. O castelo é todo seu!'); } put(K, 'rota', 'dividir'); return 'Todo mundo aguentou a semana, inclusive a armadura que cai sozinha. Resultado: vocês dividem o castelo e um rancor eterno.'; } },
    { t: 'Falsificar um testamento novo', sub: 'crime', fx: () => {
      viagem(); S('karma', -10);
      if (L(0.4)) { avanca(K, 2); put(K, 'rota', 'falso'); return 'Você "achou" um testamento com caligrafia suspeitamente parecida com a sua, deixando tudo pra você. Os parentes desconfiaram, mas foram embora resmungando.'; }
      fim(K); B.memory('Tentou falsificar o testamento do castelo e se deu mal', '⛓️'); B.jail(2, 'falsificação de testamento');
      return ruim('O testamento falso estava escrito com caneta de glitter e tinha um erro de português por linha. A polícia italiana te mandou de volta com dois policiais e um bilhete: "Que vergonha."');
    } }
  ]
});
cap(K, 3, {
  p: 0.6, icon: '🧾', title: 'A conta do castelo',
  text: () => `Chegou a conta: ${R$(P(90000))} de impostos atrasados, mais o conserto do telhado. Os 47 gatos também exigem ração premium.`,
  choices: [
    { t: 'Transformar o castelo em pousada', fx: () => { avanca(K, 3); put(K, 'pousada'); return 'Você abriu a "Pousada do Castelo", com café da manhã de pão de queijo e cannoli. As primeiras reservas chegaram!'; } },
    { t: 'Abrir uma vaquinha online "Salvem o Castelo"', fx: () => { avanca(K, 3); B.followers(B.rand(5000, 30000)); return 'A internet se apaixonou pelos 47 gatos. A vaquinha pagou os impostos e ainda sobrou pra uma caminha nova pra cada gato.'; } },
    { t: () => `Pagar do próprio bolso (${R$(P(90000))})`, cond: () => B.cash() >= P(90000), fx: () => { B.money(-P(90000)); avanca(K, 3); return 'Doeu no bolso, mas o telhado está novo e os gatos estão secos. Você agora sabe falar "boleto" em italiano.'; } },
    { t: 'Vender pra um bilionário excêntrico', fx: () => { fim(K); const v = Math.round(P(B.rand(1200000, 3000000)) * share()); B.money(v); B.memory('Vendeu o castelo herdado na Itália', '🏰'); return ok(`Um bilionário que coleciona castelos (e gatos) pagou à vista. Sua parte: ${R$(v)}. Os gatos ficaram com ele, por contrato.`); } }
  ]
});
cap(K, 4, {
  p: 0.65, icon: '👑', title: 'Vida de castelo',
  text: () => `Algum tempo depois, o Castello di Bobolino ${get(K, 'pousada') ? 'virou a pousada mais comentada da Toscana' : 'está de pé, com telhado novo e 52 gatos (eles se multiplicam)'}.${get(K, 'rota') === 'justica' ? ' E saiu a decisão do tribunal italiano sobre a briga com os parentes.' : ''}${get(K, 'rota') === 'falso' ? ' Mas um perito italiano anda fazendo perguntas sobre aquele testamento...' : ''}`,
  choices: [
    { t: () => `Morar no castelo e virar ${B.g('o conde', 'a condessa')} do pedaço`, fx: () => finalC('morar') },
    { t: 'Administrar de longe e embolsar os lucros', fx: () => finalC('lucro') },
    { t: 'Transformar o castelo num santuário de gatos', fx: () => { fim(K); S('karma', 15); B.fame(5); S('hap', 8); B.memory('Transformou um castelo na Itália num santuário de gatos', '🐈'); return ok('O Santuário Felino Bobolino virou ponto turístico: 52 gatos, nenhum boleto e uma placa com o seu nome em latim.'); } }
  ]
});
function finalC(modo) {
  fim(K); const r = get(K, 'rota');
  if (r === 'falso' && B.chance(0.5)) { B.memory('Perdeu o castelo quando descobriram o testamento falso', '⛓️'); B.jail(3, 'falsificação de testamento'); return ruim('O perito descobriu tudo: a tinta da caneta do "testamento" só foi inventada em 2010. Você perdeu o castelo, os gatos e a liberdade.'); }
  let parte = share(), ext = '';
  if (r === 'justica') { if (L(0.55)) ext = ' O tribunal te deu ganho de causa: o castelo é 100% seu!'; else { parte = 0.5; ext = ' O tribunal mandou dividir meio a meio com os parentes. Pelo menos o Dottore Fabrizio ficou feliz.'; } }
  B.addItem({ kind: 'item', name: parte < 1 ? 'Parte do Castello di Bobolino (Toscana)' : 'Castello di Bobolino (Toscana)', icon: '🏰', value: Math.round(P(2500000) * parte) });
  if (modo === 'morar') { S('hap', 15); B.memory(`Virou ${B.g('castelão', 'castelã')} na Toscana`, '🏰'); return ok(`Você passa os dias tomando café na torre torta, cercad${B.o()} de gatos, e os vizinhos italianos te chamam de "${B.g('il Conte Brasiliano', 'la Contessa Brasiliana')}".${ext}`); }
  const v = Math.round(P(B.rand(150000, 400000)) * parte); B.money(v); B.memory('Ganhou dinheiro com um castelo na Toscana', '🏰');
  return ok(`Os lucros do ano somaram ${R$(v)}. Você administra tudo pelo celular, de chinelo, e manda áudio em "italiano" pro gerente.${ext}`);
}
}

// ======================================================================
// 17. A RIVALIDADE DE CHURRASCO COM O VIZINHO (25+)
// ======================================================================
{
const K = 'churrasco';
const vz = () => `${get(K, 'g') === 'f' ? 'Dona' : 'Seu'} ${get(K, 'nome') || 'Valdomiro'}`;
const vg = (m, f) => gg(get(K, 'g'), m, f);
const guarda = c => { put(K, 'g', c.g); put(K, 'nome', c.n); put(K, 'pts', 0); };
cap(K, 1, {
  min: 25, max: 80, p: 0.03,
  cond: G => !emPredio(G), // vizinho de muro: só fora de prédio
  setup: G => { const v = temCanto(G) ? vizHM(G) : null; if (v) return { g: v.g, n: v.first, hm: true }; const g = B.pick(['m', 'f']); return { g, n: B.pick(VELHOS[g]) }; },
  icon: '🥩', title: 'Picanha ofendida',
  text: (G, c) => `No churrasco de domingo, ${c.g === 'f' ? 'Dona' : 'Seu'} ${c.n}, ${gg(c.g, 'seu vizinho', 'sua vizinha')} de muro, provou sua picanha e soltou, alto o bastante pra rua ouvir: "Tá mais pra sola de chinelo que pra picanha." Silêncio. Até o cachorro parou de mastigar.`,
  choices: [
    { t: 'Desafiar pra um duelo de churrasco', fx: (G, c) => { avanca(K, 1); guarda(c); return 'Vocês apertaram as mãos por cima do muro. A rua já está fazendo apostas.'; } },
    { t: 'Responder com um áudio de 6 minutos no grupo da rua', fx: (G, c) => { avanca(K, 1); guarda(c); return 'O áudio teve três partes, uma pausa dramática e a frase "eu não vou nem comentar", seguida de quatro minutos comentando. Guerra declarada.'; } },
    { t: 'Rir e pedir a receita', fx: (G, c) => {
      fim(K); S('karma', 3);
      const v = c.hm ? vizHM(G) : null, old = v && v.first === c.n && v.friend ? B.npc(v.friend) : null;
      if (old && old.alive) B.bond(old, 8);
      else { const p = B.newNpc({ rel: 'amigo', g: c.g, first: c.n, last: v && v.first === c.n ? v.last : undefined, age: v && v.first === c.n ? v.age : Math.max(30, B.age() + B.rand(0, 15)), bond: 65 }); if (v && v.first === c.n) { p.hmNb = true; v.friend = p.id; } }
      return ok(`${c.g === 'f' ? 'Dona' : 'Seu'} ${c.n} ficou ${gg(c.g, 'desarmado', 'desarmada')}, ensinou o segredo (sal grosso e paciência) e agora vocês fazem churrasco ${B.g('juntos', gg(c.g, 'juntos', 'juntas'))} todo domingo.`); } }
  ]
});
cap(K, 2, {
  p: 0.6, icon: '🔥', title: 'Primeiro duelo',
  text: () => `Primeiro duelo oficial, no meio da rua, com jurados do bairro: a dona da padaria, o pastor e um gaúcho que estava de passagem. ${vz()} chegou de avental personalizado: "${(get(K, 'nome') || 'Valdomiro').toUpperCase()}, ${vg('O REI', 'A RAINHA')} DA BRASA".`,
  choices: [
    { t: 'Caprichar na técnica', fx: () => { avanca(K, 2); B.skill('culinaria', 4); if (hab('culinaria', 0.45)) { soma(K, 'pts', 1); return ok('Ponto do sal perfeito, fatia no sentido certo, gordurinha dourada. O gaúcho tirou o chapéu. Rodada sua!'); } return ruim(`Você errou o ponto e serviu uma picanha cinza. ${vz()} levou a rodada com um sorriso insuportável.`); } },
    { t: () => `Comprar uma churrasqueira de respeito (${R$(P(4000))})`, cond: () => B.cash() >= P(4000), fx: () => { B.money(-P(4000)); avanca(K, 2); soma(K, 'pts', 1); return ok('Churrasqueira de aço inox com grelha argentina. A rua parou pra ver. Você levou a rodada só pela presença.'); } },
    { t: () => `Molhar escondido o carvão ${vg('do rival', 'da rival')}`, sub: 'jogo sujo', fx: () => { avanca(K, 2); S('karma', -4); if (L(0.6)) { soma(K, 'pts', 1); return ok(`O fogo de ${vz()} não pegou. Culpou São Pedro. Você culpou o destino. Rodada sua.`); } soma(K, 'pts', -1); return ruim(`Você foi peg${B.o()} no flagra com o regador na mão. Os jurados te desclassificaram e o pastor fez um sermão ali mesmo.`); } }
  ]
});
cap(K, 3, {
  p: 0.6, icon: '🏟️', title: 'A Copa do Espeto',
  text: () => `A rivalidade cresceu: ${vz()} construiu uma churrasqueira de alvenaria de três metros, com espeto giratório. A prefeitura soube da história e criou a "Copa do Espeto do Bairro". A final vai ser entre vocês ${B.me().g === 'f' && get(K, 'g') === 'f' ? 'duas' : 'dois'}, ao vivo na rádio comunitária.`,
  choices: [
    { t: 'Treinar com um mestre churrasqueiro do Sul', fx: () => { avanca(K, 3); B.skill('culinaria', 10); soma(K, 'pts', 1); return 'Seu Tchê, 78 anos, te treinou por um mês: "A carne fala, tchê. Tu tem que escutar." Você escutou. A carne disse "vira".'; } },
    { t: 'Propor uma trégua e uma parceria', fx: () => { avanca(K, 3); put(K, 'paz'); S('karma', 3); return `Vocês tomaram um café e descobriram que torcem pro mesmo time e que o problema era a cerca. ${vz()} propôs: "Depois da Copa, a gente conversa sobre negócios."`; } },
    { t: () => `Contratar um "consultor uruguaio" misterioso (${R$(P(2000))})`, cond: () => B.age() < 18 || B.cash() >= P(2000), fx: () => { B.money(-P(2000)); avanca(K, 3); if (L(0.5)) { soma(K, 'pts', 2); return ok(`O consultor ensinou o segredo da parrilla e foi embora sem dizer o nome. Você nunca mais foi ${B.g('o mesmo', 'a mesma')}.`); } return ruim('O "consultor" comeu meio boi, elogiou sua farofa e sumiu. Nunca mais foi visto.'); } }
  ]
});
cap(K, 4, {
  p: 0.65, icon: '🏆', title: 'A final da Copa do Espeto',
  text: () => `Chegou o dia! Fumaça, pagode, 300 pessoas na rua e a rádio comunitária narrando como se fosse final de Copa do Mundo. Você e ${vz()}, frente a frente, pegador na mão.`,
  choices: [
    { t: 'Jogar tudo na picanha', fx: () => finalCh(0, 'a picanha') },
    { t: 'Apostar no pão de alho secreto', sub: 'surpresa', fx: () => finalCh(B.chance(0.5) ? 0.1 : -0.1, 'o pão de alho') },
    { t: () => `Propor ${vg('ao', 'à')} ${vz()} abrir uma churrascaria em sociedade`, cond: () => !!get(K, 'paz'), fx: () => {
      fim(K); const v = P(B.rand(30000, 120000)); B.money(v);
      B.newNpc({ rel: 'melhoramigo', g: get(K, 'g'), first: get(K, 'nome') || 'Valdomiro', age: Math.max(30, B.age() + B.rand(0, 12)), bond: 85 });
      B.memory(`Abriu uma churrascaria com ${vz()}, ${vg('o ex-rival', 'a ex-rival')}`, '🍖');
      return ok(`Em vez de duelo, vocês serviram juntos as 300 pessoas. Nasceu ali a churrascaria "Brasa Dupla", que rendeu ${R$(v)} no primeiro ano. Maior reconciliação da história do bairro.`);
    } }
  ]
});
function finalCh(b, arma) {
  fim(K);
  if (L(0.35 + (get(K, 'pts') || 0) * 0.12 + B.skill('culinaria') / 300 + b)) {
    B.addItem({ kind: 'item', name: 'Troféu Espeto de Ouro', icon: '🏆', value: P(1500) }); B.fame(3); S('hap', 12);
    B.memory(`Venceu a Copa do Espeto contra ${vz()}`, '🥩');
    return ok(`${B.cap(arma)} foi unanimidade! Você levantou o Espeto de Ouro enquanto a rua inteira cantava seu nome. ${vz()} veio, apertou sua mão e admitiu: "Hoje não foi sola de chinelo."`);
  }
  S('hap', -6); B.memory(`Perdeu a Copa do Espeto para ${vz()} (ainda dói)`, '🥩');
  return ruim(`${B.cap(arma)} não convenceu os jurados. ${vz()} levantou o Espeto de Ouro e, do alto do palanque, gritou: "SOLA DE CHINELO!" A rua inteira riu. Revanche no ano que vem.`);
}
}

// ======================================================================
// 18. O PATO DO PARQUE QUE TE PERSEGUE HÁ ANOS (8+)
// ======================================================================
{
const K = 'pato';
const nm = () => get(K, 'nome') || 'o pato da cicatriz';
cap(K, 1, {
  min: 8, max: 60, p: 0.03, icon: '🦆', title: 'O pato da cicatriz',
  text: () => `No parque, um pato com uma cicatriz no bico arrancou ${B.age() < 14 ? 'o pão de queijo' : 'a coxinha'} da sua mão. Depois ficou parado, te encarando. Não foi um olhar de pato. Foi o olhar de quem guardou o seu rosto.`,
  choices: [
    { t: 'Dar o resto do lanche pra fazer as pazes', fx: () => { avanca(K, 1); put(K, 'paz', 1); return 'O pato aceitou, mas não agradeceu. Pato não agradece. Pato cobra.'; } },
    { t: 'Sair correndo', fx: () => { avanca(K, 1); put(K, 'paz', 0); return 'Você correu. Ele correu atrás. Patos correm muito mais rápido do que deveriam.'; } },
    { t: 'Encarar o pato de volta', fx: () => { avanca(K, 1); put(K, 'paz', -1); if (B.chance(0.5)) { S('hea', -2); return ruim('Vocês se encararam por 40 segundos. Ele piscou primeiro... e depois bicou sua canela com vontade.'); } return 'Vocês se encararam por um minuto inteiro. Ninguém piscou. Começou ali algo que nenhum dos dois vai esquecer.'; } }
  ]
});
cap(K, 2, {
  p: 0.6, icon: '🪟', dx: 'O pato voltou', title: 'Ele voltou',
  text: () => `${B.cap(B.anos(B.G.year - (get(K, 'y') || B.G.year - 1)))} depois, num dia importante (${B.age() < 18 ? 'a apresentação de fim de ano da escola' : B.G.cx && B.G.cx.on ? 'a estreia da temporada' : B.hasJob() ? 'a reunião mais importante do ano' : B.comum() && (B.G.fame || 0) >= 20 ? 'uma entrevista ao vivo' : B.comum() ? 'uma entrevista de emprego' : 'uma reunião com três advogados'}), lá estava ele na janela: o pato da cicatriz. ${B.G.cx && B.G.cx.on ? 'Ninguém sabe como ele achou o trailer.' : 'Ninguém sabe como chegou ao terceiro andar.'} Ele grasnou uma vez. Só uma. Pra você.`,
  choices: [
    { t: 'Fingir que não viu', fx: () => { avanca(K, 2); return 'Você ignorou o pato. O pato não te ignorou: ficou na janela a tarde toda, julgando cada palavra sua.'; } },
    { t: 'Jogar milho (pão faz mal pra pato!)', fx: () => { avanca(K, 2); soma(K, 'paz', 1); return 'O pato comeu o milho, olhou pra você e, pela primeira vez, não bicou ninguém. Progresso.'; } },
    { t: 'Contar pra todo mundo que um pato te persegue', fx: () => { avanca(K, 2); S('hap', -2); return 'Ninguém acreditou. Agora as pessoas falam baixinho quando você entra na sala.'; } }
  ]
});
cap(K, 3, {
  p: 0.6, setup: () => ({ n: B.pick(['Comandante', 'Almirante', 'Bicudo', 'Dom Quacksote', 'Coronel Grasnado']) }),
  icon: '📰', title: 'O pato no jornal',
  text: 'O pato da cicatriz apareceu no jornal local: "Pato invade agência bancária e passa 3 horas encarando a fila". Na foto, ao fundo, você. Na fila. Agora não há dúvida: ele te segue.',
  choices: [
    { t: () => `Consultar um especialista em aves (${R$(P(200))})`, cond: () => B.cash() >= P(200), fx: () => { B.money(-P(200)); avanca(K, 3); S('int', 2); return 'O especialista explicou: "Patos podem criar vínculo com uma pessoa pra vida toda." Fez uma pausa. "Ou rancor. Com pato é difícil saber."'; } },
    { t: 'Dar um nome pra ele', fx: (G, c) => { avanca(K, 3); put(K, 'nome', c.n); soma(K, 'paz', 1); return `Você o batizou de ${c.n}. Ele pareceu aprovar. Ou pareceu estar com fome. Nunca dá pra ter certeza.`; } },
    { t: () => `Passar um mês em outro bairro (${R$(P(1000))})`, cond: () => !menor(), fx: () => { B.money(-P(1000)); avanca(K, 3); soma(K, 'paz', -1); return `Você alugou um quarto por um mês, do outro lado da cidade. Na primeira manhã, ele estava no telhado, comendo uma minhoca, como quem diz "bem-vind${B.o()}".`; } },
    { t: 'Convencer em casa a mudar o caminho da escola', cond: () => menor(), fx: () => { avanca(K, 3); soma(K, 'paz', -1); return B.osPais() + ' toparam dar uma volta de três quarteirões todo dia pra evitar o parque. Na primeira manhã do caminho novo, ele estava num poste, comendo uma minhoca, como quem diz "boa tentativa".'; } }
  ]
});
cap(K, 4, {
  p: 0.6, icon: '🦸', title: 'O pato herói',
  text: () => `Uma noite, voltando pra casa, um ladrão tentou levar seu celular. Do nada, ${nm()} desceu do céu feito um caça da Força Aérea e bicou o bandido até ele fugir chorando, sem um pé do tênis.`,
  choices: [
    { t: 'Agradecer de coração', fx: () => { avanca(K, 4); soma(K, 'paz', 2); S('hap', 6); return 'Você agradeceu. O pato fez uma reverência (você jura que fez) e voou pra cima do poste.'; } },
    { t: 'Perguntar: "Por que você me segue?"', fx: () => { avanca(K, 4); S('int', 1); return '"Quack", respondeu o pato. Foi a resposta mais completa que você já recebeu na vida.'; } }
  ]
});
cap(K, 5, {
  p: 0.65, icon: '🦆', title: 'O fim da perseguição',
  text: () => `Depois de ${B.anos(desde(K))} de perseguição, ${nm()} pousou ${B.emPredio(B.G) ? 'na sua janela' : 'no seu portão'} e ficou. Não foi embora no dia seguinte, nem no outro. Parece que ele decidiu: é agora ou nunca.`,
  choices: [
    { t: 'Adotar o pato', fx: () => { fim(K); const n = get(K, 'nome') || 'Cicatriz'; B.addPet({ species: 'Pato', name: n, icon: '🦆', age: 8, maxAge: 22, bond: B.clamp(60 + (get(K, 'paz') || 0) * 5) }); S('hap', 10); B.memory(`Adotou o pato que te perseguiu por anos (${n})`, '🦆'); return ok(`${n} agora mora no seu quintal, tem uma piscininha de plástico e bica qualquer visita de quem você não gosta. Melhor segurança que existe.`); } },
    { t: 'Declarar rivalidade eterna', fx: () => { fim(K); S('hap', 3); B.memory('Rival eterno: um pato', '🦆'); return 'Vocês se encaram todo dia de manhã, pela janela. É a relação mais estável da sua vida.'; } },
    { t: 'Levar de volta pro parque e se despedir', fx: () => { fim(K); S('karma', 3); B.memory('Fez as pazes com o pato do parque', '🦆'); return 'Ele voltou pro lago e virou o pato mais famoso da cidade, com placa e tudo: "Não alimente o pato. Ele escolhe você."'; } }
  ]
});
}

// ======================================================================
// 19. O GOLPISTA AMOROSO DA INTERNET (30+)
// ======================================================================
{
const K = 'golpe';
const PERF = { m: [['Capitão Richard', 'militar americano em missão de paz'], ['Doutor Michael', 'cirurgião numa plataforma de petróleo'], ['Engenheiro Brad', 'viúvo e milionário do petróleo']], f: [['Sargento Jennifer', 'militar americana em missão de paz'], ['Doutora Ashley', 'médica num navio humanitário'], ['Princesa Anastácia', 'herdeira do trono da Bobolândia']] };
const nm = () => get(K, 'nome') || 'Capitão Richard';
const rota = () => get(K, 'rota');
const perdeu = () => get(K, 'perdeu') || 0;
cap(K, 1, {
  min: 30, max: 85, p: 0.03, cond: () => !B.partner(),
  setup: () => { const g = gAmor(); const [n, d] = B.pick(PERF[g]); return { g, n, d }; },
  icon: '💘', dx: 'O amor virtual', title: 'Uma solicitação de amizade',
  text: (G, c) => `Uma solicitação de amizade no Bobogram: ${c.n}, ${c.d}. A foto parece capa de revista. A primeira mensagem: "Olá querid${B.o()}, eu ver seu perfil e meu coração bater forte. Deus abençoe."`,
  choices: [
    { t: 'Responder com carinho', fx: (G, c) => { avanca(K, 1); put(K, 'nome', c.n); put(K, 'g', c.g); S('hap', 5); return `Vocês conversaram até as 2h da manhã. O português de ${c.n} é estranho, mas o coração parece sincero.`; } },
    { t: () => `Conversar desconfiad${B.o()}, só pra ver aonde vai`, fx: (G, c) => { avanca(K, 1); put(K, 'nome', c.n); put(K, 'g', c.g); put(K, 'esperto'); return `Você respondeu com um "oi" seco. ${c.n} respondeu com um poema de 40 linhas. Interessante.`; } },
    { t: 'Bloquear na hora', fx: () => { fim(K); S('int', 1); return 'Bloqueio rápido e preciso. Seu instinto anti-golpe está afiadíssimo.'; } }
  ]
});
cap(K, 2, {
  p: 0.65, icon: '📦', dx: 'A caixa de ouro do amor virtual', title: 'A caixa de ouro',
  text: () => `${nm()} manda poemas todo dia (você achou um deles num site de mensagens de bom dia). Agora veio um pedido: "Amor, eu enviar pra você caixa com ouro e diamante, mas alfândega cobra taxa de ${R$(P(3000))}. Você paga e eu devolver dobrado quando chegar Brasil."`,
  choices: [
    { t: () => `Pagar a taxa (${R$(P(3000))})`, cond: () => B.cash() >= P(3000), fx: () => { B.money(-P(3000)); put(K, 'perdeu', perdeu() + P(3000)); avanca(K, 2); return `"${gg(get(K, 'g'), 'Obrigado', 'Obrigada')} meu amor! Você é minha vida!", e mais nada por três dias.`; } },
    { t: 'Pedir uma chamada de vídeo antes', fx: () => { avanca(K, 2); return '"Câmera quebrou na guerra", veio a resposta. Depois: "internet do navio fraca". Depois: "Wi-Fi da plataforma caiu". Que azar tecnológico.'; } },
    { t: 'Pesquisar a foto na internet', fx: () => { avanca(K, 2); put(K, 'esperto'); S('int', 2); return `A foto é de ${gg(get(K, 'g'), 'um modelo', 'uma modelo')} de catálogo de moda praia. Seu "amor" usa a mesma foto com 14 nomes diferentes em 6 países.`; } }
  ]
});
cap(K, 3, {
  p: 0.65, icon: '🚨', dx: 'O amor virtual pediu dinheiro', title: 'Pedido urgente',
  text: () => `Novo pedido, cheio de pontos de exclamação: "Meu amor, estou ${gg(get(K, 'g'), 'preso', 'presa')} no aeroporto da Bobolândia!!! Preciso ${R$(P(25000))} pra liberar, senão eles me prendem!!! Faz Pix agora por favor!!!"`,
  choices: [
    { t: () => `Fazer o Pix (${R$(P(25000))})`, cond: () => B.cash() >= P(25000) && !get(K, 'esperto'), fx: () => { B.money(-P(25000)); put(K, 'perdeu', perdeu() + P(25000)); avanca(K, 3); put(K, 'rota', 'vitima'); return '"Recebido, meu amor!" E então... silêncio. O perfil sumiu do Bobogram em dez minutos.'; } },
    { t: 'Denunciar na delegacia de crimes digitais', fx: () => { avanca(K, 3); put(K, 'rota', 'policia'); return 'O delegado leu as conversas e sorriu: "Esse aí a gente conhece. Vamos usar você de isca."'; } },
    { t: 'Aplicar o golpe reverso', sub: 'vingança criativa', fx: () => { avanca(K, 3); put(K, 'rota', 'reverso'); return `Você respondeu: "Claro, amor! Mas meu banco exige uma taxa de liberação de ${R$(P(800))} do destinatário..." Os três pontinhos ficaram piscando por dez minutos.`; } }
  ]
});
cap(K, 4, {
  p: 0.65, icon: '💔', dx: 'O fim do amor virtual', title: 'A verdade sobre o amor virtual',
  text: () => {
    if (rota() === 'vitima') return `O "aeroporto da Bobolândia" não existe. ${nm()} também não. Sua família descobriu tudo e marcou uma "reunião de família" com slides. Título do primeiro slide: "Golpe do amor: como identificar".`;
    if (rota() === 'policia') return `A polícia fez a "Operação Coração Partido", usando suas mensagens como isca. Na batida, encontraram um galpão com 40 celulares e um tal de Claudinei, que fingia ser 14 pessoas diferentes. ${nm()} era a sétima.`;
    return `${nm()} caiu no seu golpe reverso! Depois de muita choradeira em português quebrado, chegou um Pix "pra pagar a taxa do seu banco".`;
  },
  choices: [
    { t: 'Virar palestrante anti-golpe', cond: () => rota() === 'vitima', fx: () => { fim(K); S('int', 5); B.fame(2); B.memory('Caiu no golpe do amor (e aprendeu)', '💔'); if (L(0.3)) { const v = Math.round(perdeu() * 0.5); B.money(v); return ok(`Você virou palestrante em centros comunitários. Numa das palestras, um policial na plateia te ajudou a recuperar ${R$(v)}.`); } return 'Você virou palestrante na associação do bairro: "Se pediu Pix, é golpe." Aplausos de pé. O dinheiro, nunca mais.'; } },
    { t: 'Chorar no colo da família', cond: () => rota() === 'vitima', fx: () => { fim(K); S('hap', -6); B.parents().concat(B.kids()).forEach(p => B.bond(p, 5)); B.memory('Caiu no golpe do amor', '💔'); return ruim('Você chorou, comeu um pote de sorvete e prometeu nunca mais aceitar solicitação de amizade de gente com foto de capa de revista. Todo mundo te abraçou.'); } },
    { t: 'Dar entrevista no jornal da noite', cond: () => rota() === 'policia', fx: () => { fim(K); B.fame(6); S('hap', 8); const v = perdeu(); if (v) B.money(v); B.memory('Ajudou a prender uma quadrilha de golpistas', '🚔'); return ok(`Você apareceu no jornal como "${B.g('o herói', 'a heroína')} da Operação Coração Partido".${v ? ` E ainda recuperou os ${R$(v)} que tinha perdido.` : ''}`); } },
    { t: 'Ficar no anonimato', cond: () => rota() === 'policia', fx: () => { fim(K); S('karma', 4); const v = perdeu(); if (v) B.money(v); B.memory('Ajudou a polícia a desmontar um golpe do amor', '🚔'); return `Você pediu pra não aparecer. O delegado mandou uma caixa de bombons e um cartão: "Obrigado pela isca."${v ? ` Junto, a devolução dos ${R$(v)} recuperados.` : ''}`; } },
    { t: 'Doar o Pix do golpista pra caridade', cond: () => rota() === 'reverso', fx: () => { fim(K); S('karma', 8); S('hap', 8); B.memory('Golpeou o golpista e doou o lucro', '😎'); return ok('Você doou cada centavo pro abrigo de animais e mandou o comprovante pro golpista, com um adesivo de coração.'); } },
    { t: 'Ficar com o Pix e mandar um meme de despedida', cond: () => rota() === 'reverso', fx: () => { fim(K); const v = P(B.rand(800, 4000)); B.money(v); S('hap', 10); B.memory('Golpeou o golpista', '😎'); return ok(`Você embolsou ${R$(v)} e mandou uma figurinha de "foi golpe" antes de bloquear. Justiça poética com juros.`); } }
  ]
});
}

// ======================================================================
// 20. A VOLTA AO BRASIL DE BICICLETA (20+)
// ======================================================================
{
const K = 'bike';
const par = () => npcDe(K);
cap(K, 1, {
  min: 20, max: 60, p: 0.02, icon: '🚲', dx: 'A volta ao Brasil de bicicleta', title: 'A volta ao Brasil',
  text: 'Depois de assistir a um documentário às 2h da manhã, você teve uma epifania: vai dar a volta no Brasil de bicicleta. São 15 mil quilômetros. Você não pedala desde os 12 anos.',
  choices: [
    { t: () => `Comprar bike, equipamento e planejar tudo (${R$(P(5000))})`, cond: () => B.age() < 18 || B.cash() >= P(5000), fx: () => { B.money(-P(5000)); avanca(K, 1); put(K, 'plan'); return 'Mapas, planilhas, kit de remendo e uma sunga, por via das dúvidas. Partida marcada!'; } },
    { t: 'Ir na bike velha do primo, sem plano nenhum', fx: () => { avanca(K, 1); return 'A bike tem marcha que não muda, freio que freia quando quer e uma buzininha de pato. Perfeita.'; } },
    { t: 'Dormir e esquecer essa ideia', fx: () => { fim(K); return 'De manhã, a epifania tinha passado. Ficou só a olheira.'; } }
  ]
});
cap(K, 2, {
  p: 0.6, icon: '🧉', dx: 'De bicicleta pelo Sul', title: 'Etapa Sul',
  text: () => `Etapa 1: Sul. Você pedalou no frio da serra gaúcha, furou o pneu sete vezes em Santa Catarina e foi adotad${B.o()} por uma família em Curitiba que te encheu de chimarrão, pinhão e um casaco de lã de ovelha.`,
  choices: [
    { t: 'Seguir firme na estrada', fx: () => { avanca(K, 2); S('hea', 5); return 'Pernas de aço, nariz congelado, alma quentinha. Rumo ao norte!'; } },
    { t: 'Ficar mais uma semana com a família adotiva', fx: () => { avanca(K, 2); S('hap', 6); return `Você ganhou três quilos de pinhão e uma avó honorária que te liga todo domingo pra saber se você está agasalhad${B.o()}.`; } },
    { t: 'Desistir e voltar de ônibus', fx: () => { fim(K); B.memory('Tentou dar a volta no Brasil de bicicleta (chegou até Curitiba)', '🚲'); return 'Seu joelho pediu arrego. A bike voltou no bagageiro do ônibus, e você voltou com histórias pra uma vida inteira.'; } }
  ]
});
cap(K, 3, {
  p: 0.6, setup: G => { const g = gAmor(); return { g, n: B.freshName(g, G.country) }; },
  icon: '🌵', dx: 'De bicicleta pelo Nordeste', title: 'Etapa Nordeste',
  text: (G, c) => `Etapa 2: Nordeste. Sol de 40 graus, cuscuz no café da manhã e forró toda noite. Em Pernambuco, você conheceu ${c.n}, que também estava dando a volta no Brasil de bike, no sentido contrário.`,
  choices: [
    { t: (G, c) => `Convidar ${c.n} pra pedalar junto`, fx: (G, c) => { avanca(K, 3); const p = B.newNpc({ rel: 'amigo', g: c.g, first: c.n, age: Math.max(18, B.age() + B.rand(-5, 5)), bond: 70 }); put(K, 'npc', p.id); S('hap', 6); return ok(`${c.n} mudou o sentido da viagem na hora: "Contrário por contrário, vou no seu." Agora são duas bikes, duas garrafinhas e muita conversa na estrada.`); } },
    { t: () => `Seguir sozinh${B.o()}, foco total`, fx: () => { avanca(K, 3); S('hea', 3); return 'Vocês trocaram contato e cada um seguiu seu rumo. Você pedalou ouvindo forró no fone e pensando na vida.'; } }
  ]
});
cap(K, 4, {
  p: 0.6, icon: '🌳', dx: 'De bicicleta pelo Norte', title: 'Etapa Norte',
  text: () => `Etapa 3: Norte. A estrada virou rio. ${par() ? `Você e ${B.first(par())} colocaram as bikes` : 'Você colocou a bike'} numa balsa por três dias, dormiu de rede, comeu açaí de verdade (com peixe frito) e levou umas 412 picadas de mosquito.`,
  choices: [
    { t: 'Encarar a estrada de terra pedalando', sub: 'aventura', fx: () => { avanca(K, 4); if (L(0.55 + (B.trait('aventureiro') ? 0.15 : 0))) { S('hea', 4); return ok(`Lama até o joelho, paisagem de cinema e uma onça (você jura) olhando de longe. Você chegou inteir${B.o()} e mais forte do que nunca.`); } B.disease('dengue'); S('hea', -6); return ruim(`Um mosquito te pegou de jeito. Você passou duas semanas numa rede, sendo cuidad${B.o()} por uma ribeirinha que fazia o melhor caldo do mundo.`); } },
    { t: 'Seguir de balsa e curtir a paisagem', fx: () => { avanca(K, 4); S('hap', 6); return 'Botos cor-de-rosa, pôr do sol no rio e um senhor que contou 300 lendas da floresta. Você não pedalou nada e foi a melhor parte da viagem.'; } }
  ]
});
cap(K, 5, {
  p: 0.65, icon: '🏁', dx: 'O fim da volta de bicicleta', title: 'A chegada',
  text: () => `Depois de meses na estrada, você entrou de volta na sua cidade pedalando${par() ? `, com ${B.first(par())} ao lado` : ''}. Tinha vizinho, fogos e um cartaz: "BEM-VIND${B.o().toUpperCase()} DE VOLTA, DOID${B.o().toUpperCase()}!"`,
  choices: [
    { t: 'Escrever um livro sobre a viagem', fx: () => { fim(K); const v = P(B.rand(20000, 80000)); B.money(v); B.fame(8); B.skill('escrita', 10); B.memory('Deu a volta no Brasil de bicicleta', '🚲'); return ok(`"15 Mil Quilômetros e Um Pneu Furado" virou best-seller nas livrarias de rodoviária. Rendeu ${R$(v)} e convites pra palestras.`); } },
    { t: 'Pendurar a bike na parede como troféu', fx: () => { fim(K); S('hea', 5); S('hap', 10); B.addItem({ kind: 'item', name: 'Bicicleta da volta ao Brasil', icon: '🚲', value: P(3000) }); B.memory('Deu a volta no Brasil de bicicleta', '🚲'); return ok('A bike ganhou lugar de honra na sala, com um mapa e alfinetes em todos os lugares por onde você passou. Visita nenhuma escapa da história completa.'); } },
    { t: () => `Pedir ${par() ? B.first(par()) : 'a companhia de estrada'} em namoro na linha de chegada`, cond: () => !!par() && !B.partner() && compat(par().g), fx: () => { fim(K); const p = par(); p.rel = 'namorado'; B.bond(p, 15); S('hap', 15); B.memory(`Deu a volta no Brasil de bike e voltou com ${B.first(p)}`, '💞'); return ok(`Na frente da cidade inteira, você se ajoelhou do lado da bike. ${B.first(p)} disse sim, chorando e rindo. A plateia foi à loucura.`); } }
  ]
});
}

// ======================================================================
// 21. O FIGURANTE QUE VIROU PROTAGONISTA (16+)
// ======================================================================
{
const K = 'figurante';
const TIT = ['O Último Pastel', 'Amor em Tempos de Boleto', 'A Volta do Troco', 'A Coxinha Era Testemunha', 'Endividados em Fuga'];
const tit = () => get(K, 'tit') || 'O Último Pastel';
cap(K, 1, {
  min: 16, max: 65, p: 0.025, setup: () => ({ tit: B.pick(TIT) }),
  icon: '🎬', dx: 'Figurante de novela', title: 'Precisa-se de figurantes',
  text: (G, c) => `Um anúncio no poste: "PRECISA-SE DE FIGURANTES pro filme '${c.tit}', do diretor Bobolino Ramalho. Paga ${R$(P(150))} e marmita." Papel disponível: "Pessoa na fila da padaria nº 3".`,
  choices: [
    { t: () => `Ir e ficar quietinh${B.o()} no fundo`, fx: (G, c) => { B.money(P(150)); avanca(K, 1); put(K, 'tit', c.tit); return 'Você ficou na fila da padaria cenográfica por nove horas, segurando um pão de isopor. A marmita era ótima.'; } },
    { t: 'Ir e improvisar uma fala', sub: 'ousado', fx: (G, c) => { B.money(P(150)); avanca(K, 1); put(K, 'tit', c.tit); if (charme(0.45)) return ok('No meio da cena, você gritou: "Ô, moço, cadê meu troco?!" O diretor parou tudo, olhou pra você e disse: "Mantém isso."'); return 'O assistente de direção te tirou do set por "excesso de personalidade". Mas o diretor anotou seu nome num guardanapo.'; } },
    { t: 'Ignorar o anúncio', fx: () => { fim(K); return 'Você não foi. Meses depois, o figurante da padaria virou meme nacional. Podia ser você.'; } }
  ]
});
cap(K, 2, {
  p: 0.6, icon: '🎭', dx: 'A sua fala na novela', title: 'Uma fala!',
  text: 'O diretor Bobolino Ramalho te chamou de volta: "Você tem o olhar de quem paga aluguel. Quero você numa cena com fala." A fala: "Isso não é pão francês, é pão de ontem!"',
  choices: [
    { t: 'Decorar e ensaiar a noite toda', fx: () => { avanca(K, 2); B.skill('atuacao', 8); return 'Você ensaiou na frente do espelho, do cachorro e do porteiro. Na hora H, a fala saiu com tanta verdade que o padeiro de verdade se ofendeu.'; } },
    { t: 'Criar um bordão por conta própria', fx: () => { avanca(K, 2); const b = B.pick(['Aqui ninguém passa fome, só raiva!', 'Eu vim pelo pão e fiquei pela fofoca!', 'Pago no Pix, mas pago chorando!']); put(K, 'bordao', b); if (L(0.55)) return ok(`Você soltou: "${b}" O set inteiro riu. O diretor mandou colocar no trailer.`); return `Você soltou: "${b}" Silêncio no set. O diretor suspirou: "Deixa. Não temos tempo de regravar."`; } }
  ]
});
cap(K, 3, {
  p: 0.6, icon: '⭐', title: 'O protagonista sumiu',
  text: 'Crise no set: o galã do filme brigou com a produção por causa da cor do camarim e abandonou tudo. Bobolino Ramalho olhou em volta, apontou o dedo pra você e gritou: "VOCÊ. Você é a nova estrela."',
  choices: [
    { t: 'Aceitar o papel da sua vida', fx: () => { avanca(K, 3); S('hap', 10); B.skill('atuacao', 5); return 'Você aceitou tremendo. Em uma semana, decorou 80 páginas de roteiro e aprendeu a chorar em três velocidades diferentes.'; } },
    { t: 'Aceitar, mas exigir cachê de estrela', sub: 'malandragem', fx: () => { avanca(K, 3); if (L(0.45 + (B.trait('malandro') ? 0.15 : 0))) { const v = P(80000); B.money(v); return ok(`O produtor engoliu em seco e pagou ${R$(v)}. Você pediu camarim com frigobar e ganhou.`); } const v = P(5000); B.money(v); return `O produtor riu e te ofereceu ${R$(v)} e marmita dupla. Você aceitou a marmita dupla com dignidade.`; } },
    { t: 'Recusar: "Sou da padaria nº 3, com orgulho"', fx: () => { fim(K); B.memory('Recusou ser protagonista de cinema', '🎬'); return `O papel foi pro sobrinho do produtor. O filme não fez sucesso. Você estava cert${B.o()}? Nunca saberemos.`; } }
  ]
});
cap(K, 4, {
  p: 0.65, icon: '🍿', title: 'Noite de estreia',
  text: () => `Noite de estreia de "${tit()}"! Tapete vermelho (meio rosado, de tanto uso), pipoca e você na tela gigante.${get(K, 'bordao') ? ` Na fila, já tem gente gritando "${get(K, 'bordao')}".` : ''}`,
  choices: [
    { t: 'Assistir de mãos dadas com quem você ama', fx: () => finalF(0) },
    { t: 'Fazer um discurso emocionado antes da sessão', fx: () => finalF(charme(0.5) ? 0.1 : -0.05) }
  ]
});
function finalF(b) {
  fim(K);
  if (L(0.4 + B.skill('atuacao') / 200 + b)) {
    const v = P(100000); B.money(v); B.fame(20); B.followers(B.rand(200000, 700000)); S('hap', 18);
    B.addItem({ kind: 'item', name: `Troféu Bobolito de ${B.g('Melhor Ator', 'Melhor Atriz')}`, icon: '🏆', value: P(4000) });
    B.memory(`Virou protagonista do filme "${tit()}"`, '🎬');
    return ok(`Aplausos de pé por dez minutos! "${tit()}" virou sucesso de bilheteria, e você ganhou o Troféu Bobolito e ${R$(v)} de bônus. Ontem, figurante. Hoje, estrela.`);
  }
  B.fame(8); B.followers(B.rand(20000, 90000)); S('hap', 3);
  B.memory(`Estrelou "${tit()}", que virou cult de tão ruim`, '🎬');
  return `A crítica destruiu o filme ("uma padaria de clichês"), mas o público adorou odiar. "${tit()}" virou cult: sessões lotadas à meia-noite, com gente fantasiada de você.`;
}
}

// ======================================================================
// 22. O CELULAR ANTIGO COM MENSAGENS MISTERIOSAS (14+)
// ======================================================================
{
const K = 'celular';
const rota = () => get(K, 'rota');
// quem mora fora do Brasil comprou o celular lá: os dois nomes são de lá
const nm = (n, s) => { const G = B.G, X = B.sys.exterior, k = G && G.country; try { return k && k !== 'BR' && B.COUNTRIES[k].lang !== 'pt' && X && X.localiza ? X.localiza(n, s, k) : n; } catch (e) { return n; } };
const osv = () => nm('Osvaldo', 'm'), mar = () => nm('Marlene', 'f');
cap(K, 1, {
  min: 14, max: 60, p: 0.025, icon: '📟', title: 'O celular da feira do rolo',
  text: () => `Na feira do rolo, você comprou um celular de flip antigo por ${R$(P(20))}, só pela nostalgia. Ao ligar, chegou um SMS de um número desconhecido: "Você ainda guarda a caixa azul? — M."`,
  choices: [
    { t: 'Responder: "Quem é?"', fx: () => { B.money(-P(20)); avanca(K, 1); return 'A resposta veio em segundos: "Você sabe quem é. Nunca te esqueci." Arrepio na nuca.'; } },
    { t: 'Procurar uma caixa azul em casa', fx: () => { B.money(-P(20)); avanca(K, 1); return 'Você revirou o armário e achou uma caixa azul de sapato... com seus boletins antigos. M. não pode estar falando disso. Pode?'; } },
    { t: 'Tirar a bateria e jogar o aparelho fora', fx: () => { fim(K); return 'Você jogou o celular no lixo. Em algum lugar, alguém ficou esperando uma resposta que nunca veio.'; } }
  ]
});
cap(K, 2, {
  p: 0.6, icon: '💬', dx: 'As mensagens no celular usado', title: 'Mensagens da madrugada',
  text: 'As mensagens continuam, sempre de noite: "Lembra do baile da primavera? Da música que tocava?" "Ainda tenho a gravação." "Rua das Acácias, 42. Se quiser me ver."',
  choices: [
    { t: 'Ir até a Rua das Acácias, 42', fx: () => { avanca(K, 2); return 'O endereço é o Lar Primavera, uma casa de repouso. A recepcionista suspirou: "Ah, a Dona Marlene? Ela não para de mandar mensagem pro número do primeiro amor dela."'; } },
    { t: 'Pesquisar quem era o dono do número', fx: () => { avanca(K, 2); S('int', 2); return 'Você descobriu: o número foi, décadas atrás, de um tal de ' + osv() + '. Quem escreve é Dona Marlene, 84 anos, moradora do Lar Primavera.'; } }
  ]
});
cap(K, 3, {
  p: 0.6, icon: '👵', dx: 'A dona do celular usado', title: 'Dona Marlene',
  text: () => 'Dona Marlene, 84 anos, passa as tardes na janela do Lar Primavera mandando mensagens pro número que um dia foi do ' + osv() + ', o primeiro amor dela, que se mudou de cidade sem se despedir, muitos e muitos anos atrás. Esse número agora é seu.',
  choices: [
    { t: 'Contar a verdade pra ela', fx: () => { avanca(K, 3); put(K, 'rota', 'verdade'); return 'Ela riu até chorar: "Eu sabia! O ' + osv() + ' nunca escreveu tão bem!" E te convidou pro bingo de quinta.'; } },
    { t: () => `Fingir ser o ${osv()} pra fazê-la feliz`, fx: () => { avanca(K, 3); put(K, 'rota', 'fingir'); S('karma', -1); return 'Você respondeu como se fosse o ' + osv() + '. Ela mandou um coração que ficou piscando por dez minutos. Seu peito apertou.'; } },
    { t: () => `Procurar o verdadeiro ${osv()}`, fx: () => { avanca(K, 3); put(K, 'rota', 'busca'); S('int', 2); return 'Você virou detetive: cartórios, listas telefônicas antigas, grupos de "Você é dessa cidade se...". E achou uma pista quente.'; } }
  ]
});
cap(K, 4, {
  p: 0.65, icon: '💌', dx: 'O fim das mensagens do celular', title: 'O fim das mensagens',
  text: () => rota() === 'busca'
    ? 'Você encontrou ' + osv() + ': 87 anos, viúvo, morando num sítio a 200 km. Quando ouviu o nome "' + mar() + '", deixou o chapéu cair: "Eu fui embora sem coragem de me despedir. Ela ainda lembra de mim?"'
    : rota() === 'verdade'
      ? 'Dona Marlene virou sua amiga inseparável: bingo, crochê e as melhores fofocas do Lar Primavera. Hoje ela te chamou pra uma conversa séria, com chá e biscoito de nata.'
      : 'As mensagens do "' + osv() + '" viraram a alegria do Lar Primavera. Mas hoje Dona Marlene te pediu, pelo celular, pra ir visitá-la pessoalmente.',
  choices: [
    { t: () => `Levar ${osv()} até o Lar Primavera`, cond: () => rota() === 'busca', fx: () => { fim(K); S('karma', 12); S('hap', 15); B.memory('Reuniu um amor de 60 anos', '💌'); return ok(`Eles se reconheceram na hora. Três meses depois, casaram no jardim do Lar Primavera, ao som da gravação do baile da primavera. Você foi ${B.g('o padrinho', 'a madrinha')}.`); } },
    { t: 'Adotar Dona Marlene como avó postiça', cond: () => rota() === 'verdade', fx: () => { fim(K); B.newNpc({ rel: 'amigo', g: 'f', first: mar(), age: 84 + B.G.me.age - (B.G.evDone.s_celular_3 ?? B.G.me.age), bond: 88 }); B.addItem({ kind: 'item', name: 'Pen drive do baile da primavera', icon: '💾', value: P(500) }); S('hap', 10); B.memory('Ganhou uma avó postiça, Dona Marlene', '👵'); return ok(`"Você é ${B.g('o neto', 'a neta')} que a vida esqueceu de me dar", ela disse, e te deu o pen drive com a música do baile da primavera. Agora tem bingo toda quinta e bolo todo domingo.`); } },
    { t: 'Ir visitar e ouvir o que ela tem a dizer', cond: () => rota() !== 'busca' && rota() !== 'verdade', fx: () => { fim(K); S('karma', 5); B.addItem({ kind: 'joia', name: 'Broche de Dona Marlene', icon: '📿', value: P(12000) }); B.memory('Fez uma senhora feliz por SMS', '📱'); return 'Ela segurou sua mão: "Eu sempre soube que não era o ' + osv() + '. Mas obrigada pela companhia." E te deu um broche antigo, "pra você lembrar de mim".'; } },
    { t: () => (rota() === 'busca' ? `Dar a passagem a ${osv()} e não ir junto` : 'Responder que hoje não dá'), fx: () => { const r = rota(); fim(K); S('karma', 3); return r === 'busca' ? `Você deu o endereço e a passagem. Três semanas depois chegou uma foto dos dois, tremida, sem legenda. ${mar()} está rindo de alguma coisa fora do quadro.` : r === 'verdade' ? `Você foi na semana seguinte. ${mar()} já tinha esquecido a conversa séria. O biscoito de nata, ela guardou.` : `Ela respondeu: “Não tem problema. ${osv()} também sempre deixava para depois.” E mandou uma figurinha de flor.`; } }
  ]
});
}

// ======================================================================
// 23. O RESTAURANTE DA VÓ QUE PRECISA SER SALVO (18+)
// ======================================================================
{
const K = 'restaurante';
const vo = () => get(K, 'vo') || 'Vó Dita';
const rest = (v = vo()) => `Cantinho ${v.startsWith('Vô') ? 'do' : 'da'} ${v}`;
const voNpc = () => npcDe(K);
const viva = () => !get(K, 'npc') || !!voNpc(); // vó inventada (sem NPC) está sempre por perto
const guarda = c => { put(K, 'vo', c.vo); if (c.id) put(K, 'npc', c.id); put(K, 'pts', 0); };
cap(K, 1, {
  min: 18, max: 60, p: 0.025,
  setup: () => { const avs = B.G.country !== 'BR' ? [] : B.npcs('avo').filter(p => p.age <= 85); const a = one(avs.filter(p => p.g === 'f')) || one(avs); return a ? { vo: (a.g === 'f' ? 'Vó ' : 'Vô ') + B.first(a), id: a.id } : { vo: 'Vó Dita', id: null }; },
  icon: '🍲', title: 'O Cantinho está quebrando',
  text: (G, c) => `O "${rest(c.vo)}" — restaurante de comida ${G.country === 'BR' ? 'caseira' : 'brasileira'} com toalha xadrez, cardápio escrito a giz e o melhor feijão tropeiro da cidade — está quebrando. São ${R$(P(40000))} de dívida, e ${c.vo}${c.id ? '' : G.country === 'BR' && B.age() < 35 ? ' (sua tia-avó, que todo mundo chama de vó)' : ' (a senhorinha do bairro que todo mundo, inclusive você, chama de vó)'} chorou dentro da panela de pressão.`,
  choices: [
    { t: 'Arregaçar as mangas e ajudar', fx: (G, c) => { avanca(K, 1); guarda(c); return `Você colocou avental e touca. ${c.vo} te olhou de cima a baixo: "Lava a mão. E corta essa cebola direito."`; } },
    { t: () => `Emprestar dinheiro (${R$(P(20000))})`, cond: () => B.cash() >= P(20000), fx: (G, c) => { B.money(-P(20000)); avanca(K, 1); guarda(c); soma(K, 'pts', 1); return `Você pagou metade da dívida. ${c.vo} quis te devolver em marmitas pelo resto da vida. Você aceitou.`; } },
    { t: 'Não se meter', fx: (G, c) => { fim(K); S('hap', -5); B.memory(`O ${rest(c.vo)} fechou as portas`, '🍲'); return ruim(`Três meses depois, o ${rest(c.vo)} fechou. No lugar abriu uma farmácia, a quinta da rua. Quando chove, a calçada ainda cheira a tropeiro.`); } }
  ]
});
cap(K, 2, {
  p: 0.6, icon: '📱', title: 'Plano de salvação',
  text: () => `Hora de salvar o ${rest()}! Mas ${vo()} tem opiniões fortes: "Na minha cozinha, nada de 'gourmet'. E nada de foto de comida, que comida esfria."`,
  choices: [
    { t: () => `Postar vídeos de ${vo()} cozinhando`, fx: () => { avanca(K, 2); B.followers(B.rand(2000, 30000)); if (L(0.6)) { soma(K, 'pts', 2); return ok(`${vo()} xingando a panela de pressão viralizou! Fila na porta no dia seguinte, com gente de três cidades.`); } soma(K, 'pts', 1); return 'Os vídeos tiveram umas visualizações simpáticas, principalmente de tias. Já é alguma coisa.'; } },
    { t: 'Modernizar o cardápio: "tropeiro desconstruído"', sub: 'arriscado', fx: () => { avanca(K, 2); if (L(0.4)) { soma(K, 'pts', 2); return ok('O tropeiro desconstruído virou moda entre os modernos da cidade. Cobram o triplo e servem a metade. Sucesso.'); } soma(K, 'pts', -1); return ruim(`${vo()} provou, cuspiu e ficou três dias sem falar com você. Os clientes antigos também.`); } },
    { t: 'Colocar no aplicativo de delivery iBobo Food', fx: () => { avanca(K, 2); soma(K, 'pts', 1); return `Os pedidos começaram a chegar. ${vo()} manda bilhetinho escrito à mão em cada marmita: "Come tudo."`; } }
  ]
});
cap(K, 3, {
  p: 0.6, icon: '🍔', dx: 'Problemas no Cantinho', title: 'Problemas em dobro',
  text: () => `Problemas em dobro: um McBobo's abriu bem em frente, e a Vigilância Sanitária marcou visita surpresa pra sexta. ${vo()} jura que a colher de pau de 40 anos "está higienizada pela fé".`,
  choices: [
    { t: 'Faxina de guerra e aposentar a colher de pau', fx: () => { avanca(K, 3); soma(K, 'pts', 1); return 'A cozinha brilhou como nunca. A colher de pau ganhou um quadro na parede, com plaquinha: "Aposentada com honra".'; } },
    { t: 'Fazer o "Festival do Tropeiro" no dia da inauguração do concorrente', fx: () => { avanca(K, 3); if (L(0.5)) { soma(K, 'pts', 2); return ok(`Tropeiro a preço de custo, pagode ao vivo e ${vo()} dançando na calçada. O McBobo's inaugurou às moscas.`); } return 'Choveu forte e o festival flopou. Mas os fiéis vieram de guarda-chuva, e isso emocionou todo mundo.'; } },
    { t: 'Convidar um crítico gastronômico', fx: () => { avanca(K, 3); if (L(0.5)) { soma(K, 'pts', 2); return ok('O crítico provou o tropeiro e escreveu: "Comi a infância de alguém. E era deliciosa."'); } soma(K, 'pts', -1); return ruim('O crítico chegou no dia em que o feijão queimou. A resenha teve uma palavra só: "Defumado."'); } }
  ]
});
cap(K, 4, {
  p: 0.65, icon: '📒', title: 'O caderno de contas',
  text: () => `Fim de ano. Hora de abrir o caderno de contas do ${rest()}. ${viva() ? `${vo()} colocou os óculos de leitura e ficou em silêncio.` : `Sem ${vo()} por perto, foi você quem abriu o caderno, com as mãos tremendo.`}`,
  choices: [
    { t: 'Ler o resultado em voz alta', fx: () => finalR(false) },
    { t: () => `Propor virar ${B.g('sócio', 'sócia')} do Cantinho`, fx: () => finalR(true) }
  ]
});
function finalR(socio) {
  fim(K); const pts = get(K, 'pts') || 0; const a = voNpc();
  if (pts >= 3 || (pts >= 1 && L(0.4))) {
    const v = P(socio ? B.rand(40000, 120000) : B.rand(15000, 50000)); B.money(v); B.fame(4); S('hap', 15); if (a) B.bond(a, 15);
    B.memory(`Salvou o ${rest()}`, '🍲');
    const pago = socio ? ` Como ${B.g('sócio', 'sócia')}, sua parte do ano deu ${R$(v)}.` : viva() ? ` ${vo()} insistiu em te dar ${R$(v)} "pelo trabalho, e não discute".` : ` Sua parte do lucro: ${R$(v)}.`;
    return ok(`No azul! O ${rest()} ganhou uma estrela no Guia Bobolin e fila na porta todo dia.${pago}`);
  }
  B.skill('culinaria', 15); B.addItem({ kind: 'item', name: `Caderno de receitas de ${vo()}`, icon: '📒', value: P(1000) }); S('hap', -4); if (a) B.bond(a, 10);
  B.memory(`O ${rest()} fechou, mas as receitas vivem`, '📒');
  return `Não deu. O ${rest()} fechou as portas com uma festa de despedida lotada. ${viva() ? `${vo()} te entregou o caderno de receitas: "Agora é com você."` : `O caderno de receitas de ${vo()} ficou com você.`} Você aprendeu tudo. O tropeiro agora sai da sua cozinha.`;
}
}

// ======================================================================
// 24. O EX QUE VIRA SEU CHEFE (22+, com emprego)
// ======================================================================
{
const K = 'exchefe';
const ex = () => npcDe(K);
const en = () => { const p = ex(); return p ? B.first(p) : 'seu ex'; };
const xo = () => B.gp(ex(), 'o', 'a');
// o ex só continua chefe se você ainda estiver no mesmo emprego do capítulo 1
const temEx = () => B.hasJob() && !!ex() && (!get(K, 'job') || B.G.job.id === get(K, 'job'));
cap(K, 1, {
  min: 22, max: 60, p: 0.035, cond: () => B.temFirma() && B.mesa() && B.npcs('ex').length > 0,
  setup: () => { const p = one(B.npcs('ex')); return p ? { ex: p } : null; },
  icon: '😳', dx: 'Ex na chefia', title: (G, c) => B.gp(c.ex, 'O novo chefe', 'A nova chefe'),
  text: (G, c) => `Reunião geral: "Pessoal, conheçam ${B.gp(c.ex, 'o novo diretor', 'a nova diretora')}!" E entrou na sala... ${B.name(c.ex)}. ${B.gp(c.ex, 'Seu ex', 'Sua ex')}. ${B.gp(c.ex, 'Ele', 'Ela')} te viu, travou e derrubou café no próprio crachá.`,
  choices: [
    { t: 'Ser profissional como se nada tivesse acontecido', fx: (G, c) => { avanca(K, 1); put(K, 'npc', c.ex.id); put(K, 'job', G.job && G.job.id); perf(2); return `Você disse "seja bem-vind${B.gp(c.ex, 'o', 'a')}" com a voz mais neutra da história da humanidade. Por dentro, um alarme de incêndio.`; } },
    { t: 'Fingir que não conhece', fx: (G, c) => { avanca(K, 1); put(K, 'npc', c.ex.id); put(K, 'job', G.job && G.job.id); return `"Prazer, ${B.me().first}." "Prazer..." O RH ficou confuso: vocês ${B.me().g === 'f' && c.ex.g === 'f' ? 'duas' : 'dois'} ainda têm 38 fotos juntos no Bobogram.`; } },
    { t: 'Pedir transferência de setor na hora', fx: () => { fim(K); perf(-2); return 'O RH aprovou: setor de arquivo morto, no subsolo. Muito mofo, pouca gente e nenhum ex. Paz.'; } }
  ]
});
cap(K, 2, {
  p: 0.6, cond: temEx, icon: '📊', dx: 'Trabalhar com ex', title: 'Clima de escritório',
  text: () => `Trabalhar com ${en()} está estranho. Nas reuniões, ${ele(ex())} te chama de "você" pra não escapar o apelido antigo. Hoje te passou o projeto mais difícil do trimestre.`,
  choices: [
    { t: 'Dar o seu melhor no projeto', fx: () => { avanca(K, 2); perf(6); return `Você entregou um trabalho impecável. ${en()} elogiou na frente de todo mundo e depois ficou vermelh${xo()}.`; } },
    { t: 'Fazer corpo mole só pra provocar', fx: () => { avanca(K, 2); perf(-5); return `${en()} reclamou. Em público. Com slide. Vocês estão oficialmente em guerra fria corporativa.`; } },
    { t: 'Chamar pra um café e conversar como adultos', fx: () => { avanca(K, 2); B.bond(ex(), 10); put(K, 'conversa'); return 'Vocês riram do passado, se emocionaram um pouquinho e combinaram: no trabalho, só trabalho. O café estava frio, mas o clima esquentou.'; } }
  ]
});
cap(K, 3, {
  p: 0.6, cond: temEx, icon: '📉', title: 'O erro na planilha',
  text: () => `Bomba: ${en()} cometeu um erro gravíssimo numa planilha (somou CPF com CEP) e a diretoria vai descobrir amanhã. Só você percebeu.${get(K, 'conversa') ? ' Depois daquele café, vocês andavam se dando bem.' : ''}`,
  choices: [
    { t: () => `Consertar escondido e salvar ${en()}`, fx: () => { avanca(K, 3); put(K, 'rota', 'salvou'); B.bond(ex(), 15); S('karma', 3); return 'Você virou a madrugada consertando fórmula por fórmula. Ninguém soube. Ninguém, exceto o seu travesseiro.'; } },
    { t: 'Deixar a diretoria descobrir sozinha', fx: () => { avanca(K, 3); put(K, 'rota', 'deixou'); return 'Você foi pra casa, fez pipoca e dormiu como um bebê. O universo cuida do resto.'; } },
    { t: 'Usar a informação pra conseguir uma promoção', sub: 'jogo sujo', fx: () => { avanca(K, 3); put(K, 'rota', 'chantagem'); S('karma', -6); return `Você mandou um e-mail discreto: "Precisamos conversar sobre a planilha." ${en()} entendeu na hora. E ficou pálid${xo()}.`; } }
  ]
});
cap(K, 4, {
  p: 0.65, cond: temEx, icon: '💼', title: 'Ex, chefe e destino',
  text: () => {
    const r = get(K, 'rota');
    if (r === 'salvou') return `${en()} descobriu que foi você quem salvou ${B.gp(ex(), 'a pele dele', 'a pele dela')}. No fim do expediente, te esperou no estacionamento, nervos${xo()}: "Por que você fez isso?"`;
    if (r === 'deixou') return `A diretoria descobriu o erro. ${en()} foi rebaixad${xo()} e... adivinha quem foi chamad${B.o()} pra assumir o lugar?`;
    return 'Você conseguiu o que queria. Mas, na festa de fim de ano, alguém leu seus e-mails em voz alta no karaokê. A firma inteira ficou sabendo da tal "conversa sobre a planilha".';
  },
  choices: [
    { t: 'Dar uma segunda chance pro amor', cond: () => get(K, 'rota') === 'salvou' && !B.partner(), fx: () => { fim(K); const p = ex(); p.rel = 'namorado'; B.bond(p, 20); S('hap', 15); B.memory(`Voltou com ${B.first(p)}, ex e chefe`, '💘'); return ok(`"Porque eu nunca deixei de gostar de você", você respondeu. ${B.first(p)} sorriu. O RH vai precisar de um formulário novo.`); } },
    { t: 'Dizer que foi só profissionalismo', cond: () => get(K, 'rota') === 'salvou', fx: () => { fim(K); const p = ex(); p.rel = 'amigo'; B.bond(p, 10); perf(8); B.memory(`Fez as pazes com o passado (e com ${B.first(p)})`, '🤝'); return `"Somos um time", você disse. ${B.first(p)} riu, aliviad${xo()}. Vocês viraram a dupla mais eficiente da empresa. Almoçam na mesma mesa e nunca tocam no assunto.`; } },
    { t: 'Assumir o cargo', cond: () => get(K, 'rota') === 'deixou', fx: () => { fim(K); const sub = promover(); perf(15); const v = P(20000); B.money(v); B.memory(`Herdou o cargo d${xo()} ex`, '💼'); return ok(`${sub ? `Agora você é ${B.jobTitle()}` : 'Você assumiu a chefia do setor'}, com bônus de ${R$(v)}. ${en()} virou ${B.gp(ex(), 'seu subordinado', 'sua subordinada')}. O universo tem senso de humor.`); } },
    { t: () => `Recusar e indicar ${en()} pra outro setor`, cond: () => get(K, 'rota') === 'deixou', fx: () => { fim(K); S('karma', 6); B.bond(ex(), 15); B.memory(`Ajudou ${en()} a recomeçar`, '🤝'); return `Você recusou o cargo e convenceu a diretoria a dar outra chance pra ${en()}, em outro setor. Chegou uma cesta de café da manhã com um bilhete: "Te devo uma."`; } },
    { t: 'Assumir tudo e pedir desculpas', cond: () => get(K, 'rota') !== 'salvou' && get(K, 'rota') !== 'deixou', fx: () => { fim(K); S('karma', 5); perf(-10); B.memory('Aprendeu que chantagem não compensa', '🙈'); return `Você pegou o microfone do karaokê e pediu desculpas pra ${en()} na frente de todo mundo. Constrangedor, mas digno. Ainda tem emprego. Por enquanto.`; } },
    { t: 'Negar até o fim', cond: () => get(K, 'rota') !== 'salvou' && get(K, 'rota') !== 'deixou', fx: () => { fim(K); if (L(0.4)) { B.memory('Sobreviveu ao escândalo do escritório', '🙈'); return 'Você jurou que os e-mails eram "uma brincadeira de amigo-secreto". Inacreditavelmente, colou.'; } B.G.job = null; B.setFlag('a_demitido', B.G.year); B.memory(`Foi ${B.g('demitido', 'demitida')} pelo escândalo com ${xo()} ex`, '🙈'); return ruim(`A diretoria não engoliu. Você foi demitid${B.o()} na segunda-feira, junto com a sua caneca personalizada.`); } }
  ]
});
}

// ======================================================================
// 25. VOVÔ/VOVÓ INFLUENCER (60+)
// ======================================================================
{
const K = 'vovoinf';
cap(K, 1, {
  min: 60, max: 90, p: 0.03,
  setup: () => { const n = one(B.npcs('neto').filter(x => x.age >= 10)) || one(B.kids().filter(x => x.age >= 10)); return { quem: n ? `${B.gp(n, 'Seu', 'Sua')} ${B.relName(n).toLowerCase()} ${B.first(n)}` : 'O vizinho adolescente', mus: B.pick(['um funk das antigas', 'um forró pé de serra', 'um axé do seu tempo de colégio', 'um pagode romântico']) }; },
  icon: '📱', dx: 'Você viralizou', title: 'Viralizou!',
  text: (G, c) => `${c.quem} filmou você dançando ${c.mus} na cozinha enquanto mexia o feijão e postou no Bobogram. Em 24 horas: 2,3 milhões de visualizações. Os comentários: "${B.g('VOVÔ LENDA', 'VOVÓ DIVA')}", "${B.cap(vovo())} é patrimônio nacional".`,
  choices: [
    { t: 'Abraçar a fama e gravar mais vídeos', fx: () => { avanca(K, 1); B.followers(B.rand(20000, 80000)); B.fame(4); S('hap', 10); return ok('Você comprou um tripé, aprendeu o que é "trend" e já tem bordão: "Bença, internet!"'); } },
    { t: () => `Ficar ${B.g('bravo', 'brava')} e exigir que apague`, fx: () => { avanca(K, 1); B.followers(B.rand(5000, 15000)); return 'O vídeo foi apagado... mas a internet já tinha baixado. Agora você é meme. Tem gente que usa a sua cara, naquele segundo da colher, para dizer que o almoço está pronto.'; } },
    { t: 'Desligar o celular e ir jogar dominó na praça', fx: () => { fim(K); S('hap', 4); return 'A fama durou três dias. Você nem ficou sabendo: estava ganhando no dominó.'; } }
  ]
});
cap(K, 2, {
  p: 0.65, icon: '🤳', title: 'Vida de influencer',
  text: () => `${B.cap(vovo())} influencer! Choveram propostas: anúncio de dentadura "que não voa no pagode", uma linha de chinelos e um convite pra dançar no programa de domingo. Junto, vieram os haters: "Isso não é coisa da sua idade."`,
  choices: [
    { t: () => `Fazer a publi da dentadura (${R$(P(15000))})`, fx: () => { avanca(K, 2); B.money(P(15000)); B.followers(B.rand(10000, 40000)); return 'O comercial: você dançando, a dentadura firme e o slogan "Morde a vida!". Virou bordão nacional.'; } },
    { t: 'Responder os haters dançando ainda mais', fx: () => { avanca(K, 2); if (L(0.6)) { B.followers(B.rand(50000, 150000)); B.fame(3); return ok('Você postou uma coreografia com a legenda "idade é só um número, querido". Os haters viraram fãs. Alguns pediram desculpas por áudio.'); } S('hea', -3); B.followers(B.rand(30000, 90000)); return ruim('Você travou a lombar no meio do passinho. O vídeo do travamento teve ainda mais visualizações. A fisioterapeuta virou sua fã.'); } },
    { t: 'Ir ao programa de domingo', fx: () => { avanca(K, 2); B.fame(5); S('hap', 6); return 'Você dançou ao vivo, ensinou o apresentador a fazer bolo de fubá e chamou a plateia de "meus amores". Audiência recorde.'; } }
  ]
});
cap(K, 3, {
  p: 0.65, icon: '🎤', dx: 'O feat da internet', title: 'O feat',
  text: 'O funkeiro MC Bobinho, 19 anos e 30 milhões de seguidores, te chamou pra um feat: "Bengala Turbo". Ele quer você no refrão e ensinando o passinho no clipe.',
  choices: [
    { t: 'Topar o feat', fx: () => { avanca(K, 3); put(K, 'feat'); return 'Vocês gravaram numa tarde. Você ensinou o MC a pedir bênção; ele te ensinou o que é "tankar". Troca justa.'; } },
    { t: 'Topar, mas só se puder escrever a letra', fx: () => { avanca(K, 3); put(K, 'feat'); B.skill('escrita', 5); return 'Você reescreveu a letra inteira: saiu o palavrão, entrou "vai, vai, vai, que o joelho aguenta". O MC chorou de emoção.'; } },
    { t: 'Recusar: seu negócio é forró raiz', fx: () => { avanca(K, 3); return `Você recusou com educação e abriu um canal de forró raiz. Os jovens começaram a comentar: "que som é esse, ${vovo()}?"`; } }
  ]
});
cap(K, 4, {
  p: 0.7, icon: '🎆', dx: 'O palco dos influencers', title: 'O grande palco',
  text: () => get(K, 'feat')
    ? '"Bengala Turbo" estourou: primeiro lugar nas paradas! Vocês foram chamados pro show de Réveillon na praia, pra 2 milhões de pessoas.'
    : 'Seu canal de forró raiz virou fenômeno entre jovens e velhinhos. Te chamaram pro palco principal do São João, pra uma multidão de chapéu de palha.',
  choices: [
    { t: 'Subir no palco e arrasar', fx: () => {
      fim(K); const v = P(B.rand(80000, 250000)); B.money(v); B.fame(15); B.followers(B.rand(200000, 800000)); S('hap', 18);
      B.memory(`${B.cap(vovo())} influencer: show pra uma multidão`, '🎆');
      if (B.age() > 80 && B.chance(0.3)) { S('hea', -4); return ok(`Você arrasou, sentad${B.o()} numa cadeira de rodinhas que um assistente de palco empurrava no ritmo. A multidão foi à loucura. Cachê: ${R$(v)}.`); }
      return ok(`A multidão cantou junto, do primeiro ao último verso. Fogos, lágrimas e um cachê de ${R$(v)}. Aos ${B.age()} anos, você é a maior estrela do país.`);
    } },
    { t: 'Usar a fama pra uma causa', sub: 'praças, asilos e bailes', fx: () => { fim(K); S('karma', 10); B.fame(8); S('hap', 10); B.memory('Usou a fama da internet pra reformar a praça do bairro', '🌳'); return ok('Em vez do cachê, você pediu uma praça nova pro bairro, com pista de dança pra terceira idade. Inauguração com baile e tudo.'); } },
    { t: 'Se aposentar da internet no auge', fx: () => { fim(K); S('hap', 10); B.memory('Se aposentou da internet no auge', '📵'); return 'Você postou um último vídeo — "Tchau, meus amores, vou cuidar das minhas plantas" — e desligou o celular. Quatro milhões de corações partidos. Você nem viu: estava regando as samambaias.'; } }
  ]
});
}

// ======================================================================
// 26. O BAILE DA TERCEIRA IDADE (62+)
// ======================================================================
{
const K = 'baile';
const semOutro = () => { const a = B.sys.avos, f = B.G.vh && a && a.fio && a.fio('amor'); return !B.partner() && !(f && !f.d && B.G.year - f.y <= 7); }; // o amor das palavras cruzadas (avos_fios.js) não corre junto
const nm = () => get(K, 'nome') || 'Ademir';
const ng = (m, f) => gg(get(K, 'g'), m, f);
const tit = () => `${ng('Seu', 'Dona')} ${nm()}`;
const rv = () => `${B.g('Seu', 'Dona')} ${get(K, 'rival') || B.g('Osmar', 'Iolanda')}`;
const guarda = c => { put(K, 'g', c.g); put(K, 'nome', c.n); put(K, 'rival', c.r); put(K, 'pts', 0); };
const idade = () => Math.max(60, B.age() + B.rand(-4, 4));
cap(K, 1, {
  min: 62, max: 90, p: 0.035, cond: semOutro,
  setup: () => { const g = gAmor(); const n = B.pick(VELHOS[g]); const r = B.pick(VELHOS[B.me().g].filter(x => x !== n)); return { g, n, r }; },
  icon: '💃', title: 'O Baile da Terceira Idade',
  text: (G, c) => `No Baile da Terceira Idade do Clube dos Comerciários, ${gg(c.g, 'Seu', 'Dona')} ${c.n} te tirou pra dançar um forró. Dois pra lá, dois pra cá, e ${gg(c.g, 'ele', 'ela')} disse no seu ouvido: "Faz 30 anos que eu não piso no pé de ninguém com tanto gosto."`,
  choices: [
    { t: 'Dançar a noite inteira', fx: (G, c) => { avanca(K, 1); guarda(c); S('hap', 10); S('hea', 2); return ok('Vocês dançaram até a banda guardar os instrumentos. Seus joelhos reclamaram. Seu coração, não.'); } },
    { t: 'Dançar só uma e pedir o telefone', fx: (G, c) => { avanca(K, 1); guarda(c); S('hap', 5); return `${gg(c.g, 'Ele', 'Ela')} anotou o número num guardanapo, com letra caprichada e um coraçãozinho torto.`; } },
    { t: 'Agradecer e voltar pra mesa do bingo', fx: (G, c) => { fim(K); return `Você voltou pro bingo e completou a cartela! Ganhou um liquidificador. Mas pensou em ${gg(c.g, 'Seu', 'Dona')} ${c.n} a noite inteira.`; } }
  ]
});
cap(K, 2, {
  p: 0.65, cond: semOutro, icon: '🎂', dx: 'Concorrência no baile', title: 'Concorrência no clube',
  text: () => `Problema: ${rv()}, ${B.g('o galã', 'a diva')} do clube, também está de olho em ${tit()}. Leva bolo de fubá todo sábado e dança bolero como ninguém.`,
  choices: [
    { t: () => `Fazer aula de dança escondid${B.o()}`, fx: () => { avanca(K, 2); B.skill('danca', 10); soma(K, 'pts', 1); return `Três aulas por semana com um professor de 25 anos que te chama de "${B.g('campeão', 'campeã')}". Seus quadris voltaram aos 25 anos.`; } },
    { t: 'Levar um bolo ainda melhor (cenoura com cobertura)', fx: () => { avanca(K, 2); if (hab('culinaria', 0.5)) { soma(K, 'pts', 1); return ok(`${tit()} comeu três fatias e pediu a receita. O bolo de fubá de ${rv()} ficou intocado.`); } return 'A cobertura desandou e o bolo afundou no meio. Mas a intenção foi notada.'; } },
    { t: () => `Desafiar ${rv()} pra um duelo de bolero`, sub: 'arriscado', fx: () => { avanca(K, 2); if (L(0.45 + B.skill('danca') / 200)) { soma(K, 'pts', 2); return ok(`Você girou, rodopiou e terminou com uma pose dramática. O salão aplaudiu de pé. ${rv()} saiu de fininho.`); } S('hea', -3); return ruim(`No terceiro giro, sua coluna fez "crec". Você terminou o bolero sentad${B.o()}, com bolsa de gelo nas costas.`); } }
  ]
});
cap(K, 3, {
  p: 0.65, cond: semOutro, icon: '🚌', title: 'Excursão pra Caldas Novas',
  text: () => `O clube organizou uma excursão de ônibus pra Caldas Novas. ${tit()} guardou um lugar do seu lado e trouxe uma garrafinha de licor de jabuticaba "pra viagem".`,
  choices: [
    { t: 'Sentar do lado e segurar a mão no túnel', fx: () => { avanca(K, 3); soma(K, 'pts', 1); S('hap', 8); return 'O túnel durou 12 segundos. A mão ficou dada pelas seis horas seguintes.'; } },
    { t: 'Puxar a cantoria no fundo do ônibus', fx: () => { avanca(K, 3); soma(K, 'pts', 1); return `Você puxou "Saudade de Rodoviária" e o ônibus inteiro cantou. ${tit()} te olhou como quem olha a lua.`; } },
    { t: () => `Passar a viagem toda enjoad${B.o()}`, fx: () => { avanca(K, 3); S('hea', -2); return `Você passou mal a viagem inteira. ${tit()} segurou o saquinho e te deu balinha de gengibre. Se isso não é amor, nada é.`; } }
  ]
});
cap(K, 4, {
  p: 0.7, setup: () => ({ perdeu: (get(K, 'pts') || 0) < 2 && B.chance(0.5) }),
  icon: '💍', dx: 'O pedido no baile', title: 'O pedido',
  text: (G, c) => c.perdeu
    ? `De volta da excursão, no mesmo salão onde tudo começou, ${tit()} parou a banda, pegou o microfone... e pediu ${rv()} em casamento. O salão inteiro olhou pra você.`
    : `De volta da excursão, no mesmo salão onde tudo começou, ${tit()} parou a banda, pegou o microfone e se ajoelhou na sua frente (com duas pessoas de prontidão pra ajudar a levantar): "Quer casar comigo?"`,
  choices: [
    { t: 'Dizer SIM!', cond: (G, c) => !c.perdeu && !B.partner(), fx: () => { fim(K); const p = B.newNpc({ rel: 'noivo', g: get(K, 'g'), first: nm(), age: idade(), bond: 90 }); put(K, 'npc', p.id); S('hap', 20); B.memory(`Ficou ${B.g('noivo', 'noiva')} de ${nm()} no Baile da Terceira Idade`, '💍'); return ok('O salão explodiu em aplausos, a banda tocou "Saudade de Rodoviária" e o bingo foi cancelado em sua homenagem. Casamento marcado pro próximo baile.'); } },
    { t: 'Propor namorar sem pressa', cond: (G, c) => !c.perdeu && !B.partner(), fx: () => { fim(K); const p = B.newNpc({ rel: 'namorado', g: get(K, 'g'), first: nm(), age: idade(), bond: 85 }); put(K, 'npc', p.id); S('hap', 14); B.memory(`Encontrou um amor no baile da terceira idade: ${nm()}`, '💃'); return ok('"Casar dá muito trabalho. Vamos namorar, que é mais gostoso." O salão riu e aplaudiu. Vocês dançaram até a última música.'); } },
    { t: 'Agradecer, mas dizer que prefere a liberdade', cond: (G, c) => !c.perdeu, fx: () => { fim(K); S('hap', 5); B.newNpc({ rel: 'amigo', g: get(K, 'g'), first: nm(), age: idade(), bond: 70 }); B.memory(`Recusou um pedido de casamento no baile (e foi aplaudid${B.o()})`, '💃'); return `"Eu te adoro, mas sou livre que nem passarinho." ${tit()} riu, beijou sua mão e continuou sendo seu par oficial de forró.`; } },
    { t: () => `Ser ${B.g('padrinho', 'madrinha')} do casamento`, cond: (G, c) => c.perdeu, fx: () => { fim(K); S('karma', 6); S('hap', -3); B.memory(`Foi ${B.g('padrinho', 'madrinha')} do casamento de ${nm()} (doeu, mas foi bonito)`, '💐'); return `Você engoliu o orgulho e foi ${B.g('padrinho', 'madrinha')}. No discurso, fez o salão inteiro chorar. Dizem que tem gente na mesa 7 de olho em você.`; } },
    { t: 'Fazer um escândalo no baile', cond: (G, c) => c.perdeu, fx: () => { fim(K); S('hap', -6); B.fame(1); B.memory('Protagonizou o maior barraco da história do Baile da Terceira Idade', '🍰'); return ruim(`Você subiu no palco e cantou "Saudade de Rodoviária" olhando nos olhos de ${tit()}. Depois, derrubou o bolo de fubá de ${rv()} no chão. Foi expuls${B.o()} do clube por um mês. Valeu cada segundo.`); } }
  ]
});
}

// ======================================================================
// 27. CANDIDATURA A VEREADOR(A) (30+)
// ======================================================================
{
const K = 'vereador';
const ver = () => B.g('vereador', 'vereadora');
cap(K, 1, {
  min: 30, max: 70, p: 0.02, icon: '🗳️', title: 'Candidatura!',
  text: () => `Depois que você reclamou do buraco da sua rua no grupo do bairro (e o buraco ganhou até nome: "Cratera ${B.me().first}"), os vizinhos começaram a insistir: "Você devia se candidatar a ${ver()}!"`,
  choices: [
    { t: 'Se candidatar!', fx: () => { avanca(K, 1); const n = B.rand(10000, 99999); put(K, 'num', n); put(K, 'pts', 0); return `Ficha feita! Seu número de urna: ${n}. Seu slogan: "${B.pick(['Tapando buracos, abrindo sorrisos', 'Menos cratera, mais primavera', 'Gente como a gente (só que com santinho)'])}".`; } },
    { t: 'Rir e dizer que política não é pra você', fx: () => { fim(K); return 'Você recusou. O buraco foi tapado três anos depois, por outro candidato, que tirou foto, fez vídeo e cortou fita.'; } }
  ]
});
cap(K, 2, {
  p: 0.6, icon: '🎵', title: 'O jingle da campanha',
  text: G => `${G.year % 4 === 0 ? "Campanha na rua!" : `Pré-campanha: a eleição municipal é só em ${G.year + 4 - (G.year % 4)}, mas quem quer ser lembrado começa cedo.`} Toda candidatura precisa de um jingle. O primo que "mexe com música" ofereceu um pagode de graça, e uma agência ofereceu um jingle profissional por ${R$(P(15000))}.`,
  choices: [
    { t: 'Jingle do primo (grátis)', fx: () => { avanca(K, 2); if (L(0.5)) { soma(K, 'pts', 2); return ok(`O jingle "Vota ${get(K, 'num')}, que o buraco some" grudou na cabeça da cidade. Até criança canta.`); } return ruim(`O primo rimou "${B.me().first}" com "pudim" e "jardim". Ficou ruim de um jeito que dá até carinho.`); } },
    { t: () => `Jingle profissional (${R$(P(15000))})`, cond: () => B.cash() >= P(15000), fx: () => { B.money(-P(15000)); avanca(K, 2); soma(K, 'pts', 1); return 'Jingle de qualidade, com coral e sanfona. Ninguém lembra a letra, mas parece campanha de gente séria.'; } },
    { t: 'Campanha de porta em porta, com cafezinho', fx: () => { avanca(K, 2); S('hea', -2); if (charme(0.5)) { soma(K, 'pts', 2); return ok('Você visitou duas mil casas, tomou dois mil cafezinhos e ouviu duas mil reclamações. Coração cheio, bexiga também.'); } soma(K, 'pts', 1); return 'Você bateu em mil portas. Metade não abriu; a outra metade achou que você estava vendendo alguma coisa.'; } }
  ]
});
cap(K, 3, {
  p: 0.6, setup: () => ({ r1: B.pick(['Doutor Juvêncio', 'Professora Rosângela', 'Pastor Edmilson']), r2: B.pick(['Zé do Gol', 'Nenzinho da Van', 'Cida do Salão']) }),
  icon: '📻', title: 'O debate na rádio',
  text: (G, c) => `Debate na rádio comunitária com os outros ${G.year % 4 === 0 ? "candidatos" : `pré-candidatos da eleição de ${G.year + 4 - (G.year % 4)}`}: ${c.r1}, que promete "um viaduto em cada esquina", e ${c.r2}, que só fala do tempo em que jogava na várzea.`,
  choices: [
    { t: 'Falar só a verdade: tapar buraco e consertar a pracinha', fx: () => { avanca(K, 3); if (esperto()) { soma(K, 'pts', 2); return ok('Propostas simples, números certos e uma piada boa sobre a Cratera. Os ouvintes ligaram pra rádio elogiando.'); } soma(K, 'pts', 1); return `Você foi honest${B.o()}, mas gaguejou nos números. Ainda assim, passou confiança.`; } },
    { t: 'Prometer pão de queijo grátis no posto de saúde', sub: 'populismo', fx: () => { avanca(K, 3); S('karma', -2); if (charme(0.5)) { soma(K, 'pts', 2); return ok('A proposta do pão de queijo dominou as conversas da cidade. Ninguém sabe como pagar. Todo mundo quer.'); } return ruim('O apresentador perguntou como você ia pagar o pão de queijo. Você respondeu "com amor". Pegou mal.'); } },
    { t: (G, c) => `Desmascarar ${c.r1} ao vivo`, fx: (G, c) => { avanca(K, 3); if (esperto(-0.05)) { soma(K, 'pts', 2); return ok(`Você mostrou que o "viaduto em cada esquina" de ${c.r1} passaria por cima da igreja matriz. Silêncio no estúdio. Vitória no debate.`); } soma(K, 'pts', -1); return ruim(`${c.r1} rebateu com dados que você não tinha. Você ficou sem resposta, ao vivo, por onze segundos. Eternos onze segundos.`); } }
  ]
});
cap(K, 4, {
  p: 0.65, icon: '🗳️', title: 'Dia de eleição',
  text: 'Dia de eleição! Você votou, tomou um café nervoso e ficou na frente da TV acompanhando a apuração, com a família e meio bairro espremidos na sua sala.',
  choices: [
    { t: 'Acompanhar a apuração até o fim', fx: () => finalV(0, false) },
    { t: 'Desligar a TV e ir tapar a cratera com as próprias mãos', fx: () => finalV(0.05, true) }
  ]
});
function finalV(b, cratera) {
  fim(K);
  const ganhou = L(0.25 + (get(K, 'pts') || 0) * 0.1 + (B.G.fame || 0) / 200 + b);
  if (cratera) { S('karma', 6); B.fame(3); }
  if (ganhou) {
    B.fame(12); S('hap', 18); put(K, 'eleito', B.G.year);
    B.memory(`${B.g('Eleito vereador', 'Eleita vereadora')} com o número ${get(K, 'num')}`, '🗳️');
    if (cratera) return ok(`Enquanto você tapava a cratera com cimento e uma pá, a garagem explodiu em gritos: ELEIT${B.o().toUpperCase()}! A foto de você, ${B.g('sujo', 'suja')} de cimento, comemorando, virou capa do jornal.`);
    return ok(`Na última urna apurada, a virada: ELEIT${B.o().toUpperCase()}! O bairro invadiu a garagem, teve rojão até de madrugada e sua primeira medida já está decidida: tapar a Cratera ${B.me().first}.`);
  }
  const votos = B.rand(3, 40);
  if (cratera) { B.memory('Perdeu a eleição, mas tapou a cratera com as próprias mãos', '🕳️'); return 'Você não se elegeu. Mas, quando voltou, a rua inteira estava aplaudindo a cratera tapada. Às vezes, a política de verdade é uma pá.'; }
  B.memory(`Perdeu a eleição pra ${ver()} por ${votos} votos`, '🗳️');
  return ruim(`Faltaram ${votos} votos. Você culpou a chuva. A família culpou o primo, que esqueceu de votar.`);
}
}

})();

/* ajuste fino: no máximo 2 histórias em andamento e início mais raro */
(function () {
const B = window.B;
const active = G => Object.keys(G.flags).filter(k => /^s_[a-z]+$/.test(k) && G.flags[k] >= 1 && G.flags[k] < 99).length;
B.storiesActive = active;
B.EVENTS.filter(e => /^s_[a-z]+_1$/.test(e.id)).forEach(e => {
  e.p = (e.p || 0.03) * 0.5;
  const c = e.cond;
  e.cond = G => active(G) < 2 && (!c || c(G));
});
})();
