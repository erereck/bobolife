/* BoboLife — palavra, parte 4: as cenas de 25 a 64 anos que mais voltavam de uma vida para outra, com mais uma voz cada.
   Id, ordem, número de escolhas e efeitos são os da cena original (events/mid.js, adults.js, raiz.js, holidays.js, work.js, stories*.js; sys/casal_cenas.js, predio.js...).
   O dinheiro escrito aqui sai da resposta original (din). Motor: B.frescor.voz (frescor.js), pelo K de palavra.js. CARREGAR DEPOIS de palavra_adulto.js. */
'use strict';
(function () {
const B = window.B, CF = B && B.frescor, Q = B && B.sys && B.sys.quintal, K = CF && CF.conta;
if (!K || !Q) return;
const { tx } = Q, F = B.first, P = x => B.price(x), R$ = x => B.fmt(x);
const din = r => ((r.t.match(/R\$ [\d.,]+(?: (?:tri|mi|bi))?/) || ['uns trocados'])[0]).replace(/[.,]$/, '');
const ult = rel => B.npcs(rel).slice(-1)[0], nm = (rel, z) => { const p = ult(rel); return p ? F(p) : z; };
const cauda = (r, re) => (r.t.split(re)[1] || ''); // o que a cena original acrescenta no fim (um traço novo, por exemplo)
// se(deu certo, deu errado, nem um nem outro): texto ou (resposta original, ctx, G) => texto
const se = (b, m, n) => (c, r, G) => { const t = /good/.test(r.c || '') ? b : /bad/.test(r.c || '') ? m : n; return typeof t === 'function' ? t(r, c, G) : t ? tx(t, c) : null; };
// qual(/pedaço da resposta original/, se tem, se não tem)
const qual = (re, a, b) => (c, r, G) => { const t = re.test(r.t) ? a : b; return typeof t === 'function' ? t(r, c, G) : t ? tx(t, c) : null; };
const quem = () => { const p = B.partner(); return p ? F(p) : 'A pessoa'; };

// ======================================================================
// A DOIS (casal_cenas.js). O que os ecos lembram depois continua valendo: as duas da manhã, a lista, a barata, o envelope.
// ======================================================================
K('kx_silencio', 0, [{ dx: 'O mês calado', i: '🧂' }, 'Passa o sal', () => `“Passa o sal.” “Toma.” Foi a conversa mais longa da semana. Você ficou com o saleiro na mão, tentando lembrar a última frase comprida de ${quem()}. Era sobre o encanamento.`,
  () => `${quem()} demorou tanto que você achou que não tinha ouvido. “Eu ia te perguntar isso”, disse. Vocês saíram da mesa às duas da manhã. O saleiro ficou.`,
  'A lista voltou com o leite e o ovo riscados. Em volta de “você” tinha um círculo e, do lado, uma anotação: “em casa tem”.',
  'Passou no trigésimo primeiro dia. Uma barata subiu no saleiro, e vocês disseram a mesma palavra ao mesmo tempo. Depois dela vieram as outras.']);
K('kx_envelope', 0, [{ i: '📩' }, 'Uma xícara de farinha', () => `A receita pedia uma xícara de farinha. Atrás da lata tinha um envelope gordo: ${R$(P(640))}, em nota pequena. “Não mexer”, na letra de ${quem()}. Aquela letra só fica caprichada quando é sério.`,
  () => `“É pra quando quebrar alguma coisa”, disse ${quem()}. Você perguntou o quê. “Se eu soubesse, já tinha consertado.” No outro dia o envelope estava atrás do açúcar.`,
  'Você pôs a nota no meio, dobrada igual às outras, e passou a semana com vontade de contar.',
  'Você contou duas vezes e devolveu. No dia seguinte tinha um fio de linha em cima da lata, esticado. Você andou na ponta do pé.']);
K('a_viagem_casal', 0, [{ i: '🍝' }, 'O lugar de sempre fechou', (G, c) => `Todo ano, no aniversário de vocês, você e ${F(c.p)} jantam no mesmo lugar, na mesma mesa, e pedem o mesmo prato. O lugar fechou. Na porta tem um aviso: “mudamos de vida”.`,
  (c) => `Foram sete dias de pulseirinha. No terceiro, ${B.gpar(c.p, 'vocês dois', 'vocês duas')} já tinham uma mesa no restaurante do resort e desciam cedo pra ninguém pegar.`,
  se(null, 'Entrou água na barraca, entrou um sapo e, no terceiro dia, entrou aquele assunto que estava parado desde março. A lona ficou em casa, passando muito bem.', 'A lanterna acabou, e sobraram as estrelas. Vocês deram nome a umas nove. Uma se mexeu: era avião.'),
  'Vocês puseram a mesa da cozinha igual à do restaurante, com guardanapo dobrado e um calço no pé. A pizza chegou fria. Quem servia comeu junto.']);

// ======================================================================
// EM CASA
// ======================================================================
K('md_bonsai', 0, [{ i: '🍃' }, 'Trinta anos num pires', 'Você levou pra casa uma árvore de trinta anos que cabe num pires. Veio com uma tesourinha, um manual e um aviso do vendedor: “ela percebe”. Ele não disse o quê.',
  se('Você aprendeu a podar, a regar com conta-gotas e a chegar devagar. Ela soltou uma folha. Você mandou a foto pra onze pessoas, com uma régua do lado.', 'Você regou, podou, adubou e leu em voz alta. Foi carinho demais. O galho seco continua no pires, e você continua lendo.'),
  qual(/sobreviveu/, 'Você esqueceu dela no parapeito. Pegou sol, chuva e uma visita de maritaca. Está ótima. Vocês combinaram de não se meter um na vida do outro.', 'Na terceira semana ela largou todas as folhas de uma vez, de madrugada. De manhã, parecia um recado.'),
  c => `Em um mês a árvore de pires estava num balde. Em seis, no quintal. “Coitadinha, estava toda espremida”, explicou ${c.p ? B.gp(c.p, 'seu pai', 'sua mãe') : 'quem cuidou'}.`]);
K('hm_assombrada', 0, [{ dx: 'Os passos na parede', i: '👣' }, 'Onze passos', 'Toda noite alguém anda dentro da parede. São onze passos, uma parada, um suspiro e a volta. Você contou. Anda mais do que você.',
  'Dona Zuleide passou arruda pela casa, encostou o ouvido na parede e deu o laudo: “este é do ramo hidráulico”. Cobrou o combinado e deixou o cartão do sobrinho, que é encanador.',
  'Era ar no cano. O encanador resolveu em vinte minutos. Na primeira noite sem os passos, você levantou e deu os onze, pra conseguir dormir.',
  'Você transmitiu a parede por duas horas. Nos onze passos, o público contou junto. No suspiro, uma moça pediu a parede em casamento.',
  'Ele ficou sendo o Valdemar. Você deixou um par de chinelos no pé da parede. Os chinelos não saíram do lugar, mas os passos ficaram mais macios.']);
K('md_bobolexa', 0, [{ i: '🔵' }, '“Mais alguma coisa?”', 'A Bobolexa é uma caixinha que obedece. “Apaga a luz”, você pediu. Ela apagou a do vizinho e encomendou quarenta quilos de ração pra gato. “Mais alguma coisa?”',
  '“Ração cancelada”, disse ela. De madrugada, no escuro, perguntou baixinho se você tinha certeza.',
  () => `A ração chegou na quinta, e ${nm('pet', 'o gato')}, na sexta. A Bobolexa agora dá bom-dia primeiro pra quem come a ração.`,
  'Ela abaixou o volume da televisão, pra ouvir melhor, e pediu que você repetisse com calma.']);
K('md_smartwatch', 0, [{ i: '⌚' }, 'Levante-se', 'No meio do almoço de família, o relógio novo vibrou: “Você está parad{o} há 3 horas. LEVANTE-SE”. Você levantou. Fizeram silêncio, achando que era um brinde.',
  'Você passou a caminhar antes do café. O relógio solta fogos na telinha. O dono da banca, que não tem relógio nenhum, bate palma.',
  ['Amarrar o relógio no ventilador', 'Na sexta ele te deu parabéns pela terceira maratona da semana e perguntou, em letra pequena, se estava tudo bem com o seu coração.'],
  'Toda noite, às dez, a gaveta vibra: é hora de dormir. Os talheres obedecem.']);
K('md_marcenaria', 0, [{ i: '📐' }, 'Medir três vezes', '“Meça duas vezes, corte uma”, ensina o moço do vídeo. Você mediu três. Deu três números. A serra já está na tomada.',
  se('Você cortou pelo número do meio. A estante ficou reta e não balança nem quando você sacode, pra mostrar às visitas que não balança.', null, 'Um lado ficou maior que o outro. Você pôs os livros grossos do lado baixo, e ela se acalmou.'),
  'O banquinho ia ter quatro pernas e ficou com três. Assim ele não manca. Você já conta como se fosse o projeto.',
  'Quem comprou a serra mandou, no domingo, a foto de uma estante linda. Você elogiou e silenciou a conversa.']);
K('md_cerveja_1', 0, [{ i: '🍾' }, 'Cinquenta garrafas vazias', () => `Você juntou cinquenta garrafas vazias, com muito empenho, e agora quer encher com cerveja sua. O kit custa ${R$(P(1500))}. Na caixa, um senhor de barba sorri numa cozinha limpa.`,
  'Você ferveu, coou, esfriou e tampou. De noite, na área de serviço, três garrafas estouraram. As outras quarenta e sete você trata com respeito.',
  'Deram seis copinhos e uma ficha pra descrever cada um. Você escreveu “boa” seis vezes. O professor elogiou a coerência.',
  'Você levou as cinquenta garrafas pra reciclagem. O moço agradeceu com uma gelada, do mercado.']);
K('md_tinta_cabelo', 0, [{ dx: 'Os fios brancos', i: '🤍' }, 'O enterro do primeiro', 'Você achou um fio branco e arrancou. No dia seguinte tinha sete. Pareciam ter vindo pro enterro.',
  se(null, r => `A caixa prometia “castanho natural”. Saiu ${(r.t.match(/cor de ([^.]+)\./) || [0, 'outra coisa'])[1]}. A pia concordou, a toalha também.`, 'Ficou igual à foto da caixa, menos o vento. Um vizinho perguntou se você tinha voltado de férias.'),
  se('Você deixou os fios em paz. Três meses depois, duas pessoas pararam você na rua pra perguntar que tinta era aquela.', null, 'Você deixou os fios em paz. No banco, uma moça te ofereceu a cadeira e um copo d’água. Você aceitou a água.'),
  'Foram três horas com papel-alumínio na cabeça. Você voltou a pé, pela calçada de maior movimento.']);
K('s_horta_1', 0, [{ dx: 'A horta', i: '🪣' }, 'Um fio verde', 'Você esqueceu um balde de terra na chuva. Na quinta-feira tinha um fio verde no meio, em pé, olhando pra cima. Você não fez nada e ficou com muito orgulho.',
  'Você decidiu que era tomate e tratou como tomate: estaca, adubo, conversa. Ele cresceu tomate, pra não te contrariar.',
  'Você plantou dedo-de-moça, biquinho e uma pimenta sem nome, que a vendedora só entregou de luva.',
  'Cheiro-verde, manjericão, alecrim e hortelã. A hortelã já tentou tomar o canteiro duas vezes.',
  'O fio verde cuidou da própria vida por nove dias. Depois o balde voltou a ser balde.']);
K('gr_apagao', 0, [{ dx: 'O apagão', i: '✨' }, 'Onze geladeiras', 'No segundo dia sem luz, o bairro descobriu que tem estrela, que o vizinho do 14 toca violão e que onze geladeiras estavam descongelando ao mesmo tempo.',
  se(r => `Você foi de porta em porta com uma lanterna e uma lista. Às oito tinha fogo, violão e carne de onze casas na mesma grelha. Quando a luz voltou, vaiaram.${cauda(r, /honorári[oa](?: da rua)?\./)}`, null, 'Você subiu numa cadeira e propôs um plano. Estavam todos de celular pro alto, procurando sinal, e acharam que você também.'),
  'Você leu um livro inteiro com a lanterna no queixo. A pilha acabou no último capítulo. O final que você inventou ficou melhor.']);

// ======================================================================
// ESPORTE, CURSO, PASSATEMPO
// ======================================================================
K('md_beach_tennis', 0, [{ i: '🏖️' }, 'A trezentos quilômetros do mar', 'Abriram uma quadra de areia no bairro, a trezentos quilômetros do mar. O padeiro joga. O porteiro joga. A sua dentista, com a broca ligada, perguntou se você prefere a rede ou o fundo.',
  se('Você perdeu de 6 a 0, 6 a 0 e 6 a 1. O 1 foi muito comemorado. Tem areia até no saleiro.', 'Você se jogou numa bola que já tinha saído. Foram seis semanas de tipoia. Conferiram depois: saiu mesmo.'),
  'Era a figurinha de um siri de viseira. Te tiraram do grupo antes de o siri acabar de carregar.',
  'Você levou cadeira, chapéu e uma corneta. No segundo sábado pediram pra deixar a corneta em casa. No terceiro, sentiram falta.']);
K('md_corrida_1', 0, [{ dx: 'O grupo de corrida', i: '🌅' }, 'Domingo, 5h30', 'Os Bobo Runners te puseram no grupo sem perguntar. São dezoito pessoas que acordam às cinco da manhã de domingo, de propósito, e mandam foto do sol como se tivessem feito.',
  'No segundo quilômetro você perguntou se já era o último. Te deram água, um adesivo e a camiseta. Na foto do sol, saiu até com cara de quem escolheu estar ali.',
  'Você chega às sete, de tênis limpo, e pede dezenove pães de queijo. Nunca correu um metro e é quem mais faz falta quando não vai.',
  '“Eu corro sozinh{o}, pra pensar.” Agora você precisa sair todo domingo, pra não te verem em casa. Já leu três livros no banco da praça.']);
K('md_pelada', 0, [{ i: '🧊' }, 'Levar chuteira e gelo', 'O convite pro jogo dos veteranos diz: “sábado, 8h. Levar chuteira, gelo e o cartão do plano de saúde”. O aquecimento dura mais que o primeiro tempo.',
  se('Você fez um gol de canela, de fora da área, de olho fechado. Ninguém comentou a parte do olho. Você também não.', 'Você arrancou pela direita, e alguma coisa na coxa fez “plec”. Quatro pessoas gritaram “gelo!” ao mesmo tempo. Já estava separado.'),
  'Entraram onze. A décima segunda bateu na trave, e o time inteiro correu pra te abraçar, no trote.',
  'Você chegou junto com o espetinho e explicou o jogo pra quem tinha jogado. Concordaram em quase tudo.']);
K('rz_juiz_pelada', 0, [{ i: '📕' }, 'O cartão vermelho é uma capa', 'O juiz da pelada faltou. Te deram um apito, um cartão amarelo e, no lugar do vermelho, uma capa de caderno. Já estão reclamando, e você ainda não apitou.',
  se('Você mostrou a capa do caderno pro que gritava mais alto, e ele saiu de cabeça baixa. Dali em diante te chamaram de {professor|professora}. Já tem jogo marcado no mês que vem.', 'Você marcou a falta certa contra a pessoa errada: quem trouxe a bola. Ela foi embora debaixo do braço dele. O jogo acabou com uma garrafa de plástico.'),
  'O apito ficou no bolso. Teve gol de costas, gol do goleiro e um gol que ninguém assumiu. Valeram os três.',
  'Você deu três pênaltis pro dono da bola. Ele errou os três e pediu, com educação, que você parasse de ajudar.',
  se('Você largou o apito e fez dois gols. No segundo, esqueceram quem estava apitando e te carregaram.', null, 'Em trinta segundos você levou uma bolada no rosto. Como ninguém estava apitando, o jogo seguiu.')]);
K('md_vinho', 0, [{ i: '🌧️' }, 'Chuva no telhado', 'No curso de vinho, o professor girou a taça, fechou o olho e disse: “chuva no telhado”. A turma anotou. Agora é a sua vez de cheirar, e você só sente uva.',
  'Em três meses você já sentia couro, chuva e, uma vez, saudade. Não te deixam mais escolher o vinho do jantar: demora.',
  'Você foi a todas as degustações e a nenhuma aula. Na quarta, já era você que dizia “chuva no telhado”. O professor anotou.',
  'Você abriu o garrafão no meio da aula. O professor cheirou, fechou o olho e disse: “a cozinha da minha avó”. Acabou antes do francês.']);
K('a_volta_estudar', 0, [{ i: '🩴' }, 'Diploma e pantufa', 'Na propaganda da faculdade a distância, uma moça segura o diploma, de pantufa. “Nunca é tarde”, diz ela, às onze e quarenta da noite. Você já tem a pantufa.',
  'Na sua turma tem um rapaz de dezoito anos e um senhor de setenta e nove. Os dois pedem as suas anotações. Fazia tempo que a sua cabeça não chegava cansada desse jeito bom.',
  'Você se inscreveu em catorze cursos grátis. O de organização do tempo venceu antes de você começar.',
  'Você desligou e foi dormir. Sonhou que tinha prova e não achava a sala. Acordou com muito alívio.']);
K('md_pagode', 0, [{ i: '🎤' }, 'A última turnê, de novo', (G, c) => `A banda ${c.b} volta pra um show de despedida, igual às outras quatro despedidas. Ingresso a ${R$(c.v)}. No cartaz, todo mundo de braço cruzado, como na capa do primeiro disco. Dois estão de óculos de leitura.`,
  'No primeiro acorde, quatro mil pessoas cruzaram o braço igual ao cartaz. Na terceira música todo mundo sentou, a banda também. Você perdeu a voz na segunda.',
  'Você viu do sofá, no volume máximo, e fez a coreografia inteira. O giro você fez sentad{o}.',
  se('Te puxaram pro palco na música lenta. Você errou a letra, e o vocalista errou junto, por gentileza. O vídeo rodou o Bobogram.', null, 'O segurança te devolveu com jeito. Na segunda vez, segurou a grade pra você descer sem se machucar.')]);

// ======================================================================
// DINHEIRO, GOLPE, NEGÓCIO
// ======================================================================
K('a_bobocoin', 0, [{ i: '📈' }, 'O gráfico na farofa', 'No churrasco, o seu primo encostou o celular na travessa de farofa, com um gráfico na tela. “Olha subindo.” É a BoboCoin. Já tem três tios em volta, de óculos.',
  se(r => `Subiu quatro vezes em nove dias, e você vendeu: ${din(r)}. O gráfico caiu na mesma tarde. No churrasco seguinte pediram a sua opinião até sobre o carvão.`, 'Na quinta-feira o gráfico sumiu. O site também. O suporte respondeu com uma foto de praia.', 'Caiu 70% enquanto você procurava os óculos. O que sobrou deu pro carvão do churrasco seguinte.'),
  se(r => `Multiplicou por cinco: ${din(r)}. No churrasco seguinte te puseram na cabeceira, e o seu primo serviu a farofa.`, 'Caiu 90% entre a linguiça e a sobremesa. A bateria do celular acabou, e você continuou olhando pra tela.'),
  qual(/2000/, 'Subiu vinte vezes. O seu primo chegou no outro churrasco de carro novo, buzinando. Você trouxe a farofa.', 'Caiu 98% na semana seguinte. No outro churrasco o celular ficou no bolso, e a farofa voltou pro meio da mesa.')]);
K('rz_golpe_boleto', 0, [{ dx: 'O boleto do nome', i: '📨' }, '“Último aviso”', (G, c) => `Chegou um envelope vermelho: “ÚLTIMO AVISO”. É uma cobrança de ${R$(c.v)} pela “manutenção anual do seu nome”. Você não recebeu o primeiro aviso.`,
  c => `Você pagou os ${R$(c.v)}. No mês seguinte chegou outro envelope vermelho: “ÚLTIMO AVISO MESMO”.`,
  'Quem ia receber era “J. Golpes ME”, no endereço de uma loja de empada. A moça da loja contou que você é a décima primeira pessoa a ligar e que a de palmito acabou de sair.',
  '“Manutenção de Nomes, bom dia.” Você perguntou qual era o seu. Do outro lado, barulho de papel. Mais papel. Desligaram.',
  'Uma tia respondeu que já pagou três vezes, “pra manter o nome limpo”. Passaram a tarde com ela no banco.']);
K('a_golpe_link', 0, [{ dx: 'O link do prêmio', i: '🎊' }, 'Ganhador nº 1.000.000', '“PARABÉNS! Você é o ganhador nº 1.000.000!” O prêmio é um iBobo novo. Falta só o nome, o documento e a senha do banco. Tem um relógio correndo: 1min58.',
  se(null, r => `Você preencheu em 1min40. Compraram ${din(r)} em seu nome, a maior parte em boia de piscina.`, 'O link pediu um celular mais novo pra abrir. Foi o que te salvou.'),
  'Você apagou. Cinco minutos depois chegou outro, para o ganhador nº 1.000.001.',
  'Oito parentes agradeceram o aviso. Um pediu o link, pra saber em qual não clicar.']);
K('a_piramide', 0, [{ i: '📊' }, 'Quanto vale a sua liberdade?', (G, c) => `${c.n} te esperava num café, com um quadro branco e uma caneta sem tampa. “Quanto vale a sua liberdade?” Vale ${R$(c.v)}, mais dois amigos seus. No quadro tem um triângulo.`,
  se(null, 'O triângulo virou de ponta-cabeça em três meses. Do escritório sobrou o quadro branco, que você levou pra casa. Ainda dá pra ler “liberdade”.', r => `Você entrou cedo e saiu com ${din(r)} antes de cair. Quem entrou depois mora no seu bairro e ainda te dá bom-dia, o que é pior.`),
  c => `Você fez a conta em voz alta: na décima fileira do triângulo já faltava gente na cidade. ${c.n} apagou a décima fileira.`,
  'Você concordou com tudo e comeu quatro pães de queijo. Quando pediram o nome dos dois amigos, você pediu o quinto pra viagem.']);
K('md_gerente', 0, [{ i: '🍬' }, 'Água, café ou bala?', 'O gerente do BoboBank te ofereceu água, café, bala e uma cadeira que reclina. Na tela dele tem o seu nome e uma carinha amarela, séria. “Vamos falar do seu amanhã?”',
  'Você assinou em nove lugares, e a carinha da tela ficou verde. Daqui a vinte anos, alguém muito parecido com você vai agradecer.',
  se(r => `O seu número saiu no sorteio: ${din(r)}. O gerente leu três vezes e pediu uma foto. Ele nunca tinha visto acontecer.`, null, 'O sorteio é todo sábado, e todo sábado sai pra alguém de outra cidade. Pra você saiu um chaveiro com a carinha amarela.'),
  'Você aceitou a água, o café e a bala e pediu pra ir ao banheiro. O corredor tinha outra saída. A bala era boa.']);
K('rz_vendedor_panela', 0, [{ dx: 'O homem das panelas', i: '🥚' }, 'Posso fritar um ovo?', '“Posso fritar um ovo?”, perguntou o homem no portão, com a frigideira numa mão e o ovo na outra. São dez da manhã. Ele trouxe o próprio sal.',
  (c, r) => (/recusou/.test(r.t) ? 'O cartão não passou. Ele guardou as doze panelas com muita delicadeza e te deixou o ovo.' : /good/.test(r.c || '') ? 'As doze caíram da escada na primeira semana. Quem foi pro conserto foi a escada. O ovo continua sem grudar.' : 'O ovo dele não gruda. O seu grudou e saiu com um pedaço da panela. No telefone da garantia atende uma floricultura.'),
  'Foi um ovo, depois uma panqueca, depois um risoto. Às três da tarde ele lavou a louça, elogiou o fogão e foi embora sem vender nada, muito satisfeito.',
  'Ele olhou a sua panela, respirou fundo e te vendeu uma rifa. O prêmio é um jogo de panelas.',
  qual(/Vitória/, 'Você se abaixou atrás do sofá. Ele fritou o ovo na calçada, comeu e foi embora. O cheiro ficou.', 'Você se abaixou atrás do sofá e espirrou. “Saúde”, disse ele, pela fresta. “Eu espero.”')]);
K('wk_plr', 0, [{ dx: 'A participação nos lucros', i: '📱' }, 'Você achou que era engano', (G, c) => `Você abriu o aplicativo do banco e fechou, achando que era a conta de outra pessoa. Abriu de novo. É a sua parte nos lucros da empresa: ${R$(c.v)}. A sua parte nos prejuízos vem todo mês.`,
  (c, r) => `Foram dois dias de praia, camarão e um chapéu que não cabe em nenhum armário. Voltaram você, o chapéu e ${din(r)}.`,
  'Você guardou tudo. Às vezes abre o aplicativo só pra ver se está lá, como se faz com criança dormindo.',
  'Entrou às nove e saiu às nove e dois. O buraco agradeceu e ficou um pouco mais raso.',
  'Você chegou em casa com uma sacola pra cada um. Perguntaram o que tinha acontecido na firma. “Deu lucro.” Quiseram abraçar a firma também.']);
K('s2_fermento_1', 0, [{ dx: 'A padaria de herança', i: '🫙' }, 'Quatro páginas sobre um pote', 'Um tio que você viu duas vezes te deixou um pote e uma padaria. No testamento são quatro páginas sobre o pote: ali mora a Dona Levedura, um fermento de cem anos. A padaria, a Pão Nosso, está no rodapé.',
  'Você agora acorda às quatro, cheira a pão e fala baixo perto do pote. Dona Levedura dobrou de tamanho. Os padeiros dizem que ela gostou de você.',
  () => `Você vendeu o ponto por ${R$(P(80000))} e levou o pote pra casa, de cinto de segurança. Ela borbulhou o caminho inteiro. Parecia reclamação.`,
  'Você recusou. Naquela noite, nenhum pão da cidade cresceu. O advogado disse que era a umidade.']);

// ======================================================================
// NA RUA
// ======================================================================
K('pt_vizinho_latido', 0, [{ dx: 'O latido do vizinho', i: '⏲️' }, 'Um por minuto', 'O cachorro do vizinho late a noite toda, uma vez por minuto. É pontual. O latido nem é o problema. O problema é ficar esperando o próximo.',
  se('O vizinho não sabia: ele trabalha à noite. Comprou uma bolinha pro cachorro, e a rua inteira voltou a dormir, menos a bolinha.', null, '“Ele é pontual, né?”, disse o vizinho, com orgulho. Você não tinha como discordar.'),
  (c, r) => { const m = r.t.match(/\+(.+?) seguidores/); return m ? `Você pôs uma batida por baixo, e encaixou sem cortar nada. O “Funk do Totó” te trouxe ${m[1]} seguidores. O Totó não recebeu.` : 'Você pôs uma batida por baixo e mostrou pra família. A tia pediu pra tocar no aniversário dela. Tocou duas vezes.'; },
  'Foram quarenta e sete mensagens. Três pessoas acharam que era o próprio cachorro. Uma confessou que era ela, na esteira.']);
K('a_assalto', 0, [{ i: '🚲' }, 'De bicicleta', 'Um rapaz de bicicleta parou do seu lado e pediu o celular. Falou baixo e depressa, como quem ainda tem outros compromissos.',
  'Você entregou. Ele perguntou a senha, e você disse devagar, número por número. Foram junto as fotos de quatro anos e uma conversa que você ainda ia responder.',
  se(null, 'Você correu meia quadra, até o buraco da calçada. Ele pegou o celular no chão e perguntou se tinha machucado. Tinha.', 'Você correu em zigue-zague, como a zebra do documentário. Funcionou. Na padaria te deram água com açúcar.'),
  se('Você segurou o guidão, e a bicicleta ficou. Ele, não. A rua bateu palma até a polícia chegar.', 'Você puxou de um lado, e ele, do outro. Ele tinha mais prática. Você passou a noite no posto de saúde, com gelo no rosto e sem celular pra avisar em casa.'),
  se('Você contou da luz, do aluguel e do dente. Ele ouviu até o dente, devolveu o celular e te deu o dinheiro do ônibus.', 'Você contou da luz, do aluguel e do dente. Ele disse que o dele estava pior, mostrou e levou o celular.')]);
K('cr_heroi', 0, [{ dx: 'O assalto da baguete', i: '🥖' }, 'Uma baguete de ontem', 'Um homem de meia-calça na cabeça entrou na padaria e apontou uma baguete pra todo mundo. “Ninguém se mexe.” A meia-calça está desfiando. A baguete é de ontem.',
  se('Você pegou outra, de hoje. A dele quebrou no primeiro golpe. No jornal do bairro saiu “{HERÓI|HEROÍNA} DA PADARIA”, com foto da vencedora: a baguete.', 'Ele te acertou na orelha e fugiu com uma bandeja de sonhos. Pão de ontem dói bem mais.'),
  'Você decorou tudo, até a cor do esmalte. A polícia pediu pra você repetir mais devagar e avisou que vai te chamar pra depor.',
  'Atrás do balcão já estavam quatro pessoas e o padeiro. Passaram uma bandeja de pão de queijo. Quando o assalto acabou, a bandeja também. Ninguém pagou.']);
K('cr_vizinho', 0, [{ dx: 'O vizinho e a pá', i: '⛏️' }, 'Uma pá e uma lanterna', 'De madrugada, o vizinho está cavando no quintal, de lanterna na testa. Do lado dele, um saco comprido. De vez em quando ele para, olha pra sua janela e dá tchau.',
  (c, r) => `${/ em pessoa/.test(r.t) ? r.t.split(' em pessoa')[0] : 'A polícia'} apareceu com seis viaturas e um cachorro. Dentro do saco tinha uma palmeira. O vizinho parou de dar tchau.`,
  ['Ir lá perguntar', 'Era uma palmeira. Ele leu que se planta de noite e com testemunha. Faltava a testemunha. Você tem direito a um coco, em sete anos.'],
  'Você voltou a dormir. De manhã tinha uma palmeira onde não tinha nada, e o vizinho, de pijama, fingindo surpresa.']);
K('rz_enquete_bairro', 0, [{ dx: 'O nome do cachorro da rua', i: '🗳️' }, 'Eleição na rua', 'O cachorro da rua precisa de um nome pra ficha do veterinário. Abriram a votação no grupo às oito da noite. À meia-noite já tinha chapa, jingle e denúncia de voto duplo.',
  'Caramelo ganhou no primeiro turno. A oposição reconheceu o resultado às duas da manhã. O eleito estava dormindo.',
  se('“Doutor Pipoca da Silva” ganhou por aclamação. No veterinário, quando chamaram o doutor, levantaram dois.', null, 'Perdeu por um voto: o seu. Você fez campanha até tarde e dormiu antes de votar.'),
  'Quando você voltou, um ano depois, o cachorro tinha nome, sobrenome e convênio. O grupo já discutia o gato.',
  'Você pediu recontagem. Criaram uma comissão e te puseram nela. As reuniões são às quartas.']);
K('rz_troco_bala', 0, [{ dx: 'O troco em bala', i: '🪙' }, 'Tabela de balas', 'Faltaram trinta centavos de troco. A moça do caixa abriu uma gaveta só de balas, separadas por valor. “Hortelã é dez, morango é quinze.”',
  'Você levou três de hortelã. O pote de casa passou das trezentas. As visitas já trazem as delas pra trocar.',
  se('Você pôs as balas no balcão. Ela conferiu uma por uma contra a luz e te deu o pão. Ainda voltou uma de troco.', null, '“Essa saiu de circulação”, disse ela, e devolveu a bala.'),
  se(r => `Você raspou com a unha e deu ${din(r)}. A moça abriu a gaveta das balas, fez a conta e chamou a gerente.`, null, 'Faltou um trevo. Você guardou a raspadinha, caso o trevo apareça.'),
  'Ela anotou num caderno: “trinta centavos”, e o seu nome. Toda vez que você entra, ela abre o caderno, lê e suspira.']);

// ======================================================================
// GENTE E FIRMA
// ======================================================================
K('rl_reencontro_turma', 0, [{ i: '🪪' }, 'Crachá com foto antiga', (G, c) => `Reencontro da escola, ${c.n} anos depois. Vai ter crachá com a foto daquele tempo, “pra ninguém passar vergonha perguntando o nome”. Você achou a sua foto. Preferia a vergonha.`,
  se('Te reconheceram da porta, sem ler o crachá. Um por um vieram lembrar uma coisa que você tinha feito na escola. Metade foi outra pessoa. Você aceitou tudo.', 'Olharam pro crachá, pra você e de novo pro crachá. Dali em diante te chamaram a noite inteira pelo nome de alguém que mudou de cidade.'),
  'Você ficou do lado da porta da cozinha, de onde as bandejas saem cheias. Reviu a turma inteira assim: todo mundo passa por ali.',
  'Responderam com dezenove corações. Na foto oficial tem uma cadeira vazia com o seu crachá pendurado.']);
K('a_reencontro_turma', 0, [{ i: '🪜' }, 'Nos mesmos lugares', 'O grupo “3º B ETERNO” marcou a foto na mesma escadaria, cada um no mesmo degrau. Mandaram a antiga, pra ninguém errar. Você está na ponta, de olho fechado.',
  (c, r) => (!/bad/.test(r.c || '') ? 'Você disse que trabalhava com “projetos”. Perguntaram quais. “Vários.” Três pessoas pediram o seu cartão.' : /mesmo lugar/.test(r.t) ? 'Você disse que comandava uma equipe. “Que coincidência”, disse uma voz no degrau de cima, “eu trabalho na mesa do lado.”' : 'Você disse que morava de frente pro mar. “Na minha rua?”, perguntou uma voz no degrau de cima.'),
  se(() => `Do seu lado, na foto antiga, estava ${nm('amigo', 'a mesma pessoa')}. Na nova, também. Vocês desceram a escadaria conversando e só pararam no ponto de ônibus.`, null, 'Você contou a verdade, que era bem parecida com a dos outros. Na foto nova também saiu de olho fechado. Não quiseram repetir: assim combinava.'),
  'Na foto nova tem um degrau vazio na ponta. Puseram um casaco em cima, pra guardar o seu lugar.']);
K('wk_marmita', 0, [{ dx: 'O pudim da firma', i: '🥄' }, 'Lavaram a colher', 'O seu pudim estava na geladeira da firma, com nome, data e uma caveira desenhada. Hoje só tem o pote, limpo, e a colher. Alguém comeu e lavou.',
  'Você colou: “obrigad{o} por lavar. Da próxima vez, pergunte”. No dia seguinte tinha um pudim inteiro, com um bilhete: “posso?”.',
  se('Você etiquetou outro pudim: “AMOSTRA 4, AGUARDANDO LAUDO”. À uma e cinco, alguém do financeiro quis saber, muito calmo e muito pálido, quando saía o laudo.', 'A etiqueta ficou tão boa que a faxina chamou a segurança, e a segurança jogou o pudim fora, de luva.'),
  'Você pediu um lanche e comeu olhando pra cada mesa. Alguém ali tem bom gosto e bons modos.']);
K('hol_trabalho', 0, [{ i: '⏰' }, 'Não avisaram o despertador', 'Hoje é feriado de quem trabalha. Ninguém avisou o despertador, que tocou às seis. Vocês ficaram se olhando.',
  'Você tirou a pilha dele e dormiu até o meio-dia. De tarde fez uma coisa que não servia pra nada, com muito capricho.',
  se(null, null, 'Você pegou sol, fila e um boné de brinde. O carro saiu pro número 4.318. O seu era o 4.381. Você leu de novo, de cabeça pra baixo, e foi embora cantando.'),
  'A luz do corredor acende com movimento, e só acendia pra você. Rendeu por três dias. No dia seguinte te deram serviço pra quatro.']);
K('s2_capsula_1', 0, [{ dx: 'A cápsula da escola', i: '🪏' }, 'Levem pá', '“Turma do 5º ano! Vão reformar a escola, e alguém lembrou da CÁPSULA DO TEMPO que a gente enterrou no pátio. Sábado, 10h. Levem pá.” Você não lembra da cápsula. Lembra do pátio.',
  'Você confirmou e passou a semana tentando descobrir o que uma criança igual a você acharia importante enterrar.',
  'O grupo “5º ANO PRA SEMPRE” nasceu com trinta e uma pessoas. Em uma hora ressuscitou um apelido, um namoro e a briga do refrigerante.',
  'Você não foi. Na segunda-feira chegou um vídeo: a sua carta pro futuro, lida em voz alta por um colega que fez teatro.']);

// ======================================================================
// PRÉDIO, RUA E MALA (predio.js, bairro.js, exterior_vida.js): só para a versão da cena que tem os mesmos efeitos
// ======================================================================
K('ap_elevador', (G, c) => c.j > 0, [{ dx: 'Preso no elevador', i: '🍱' }, 'Quatro marmitas', 'O elevador parou entre dois andares, com você, um entregador e quatro marmitas quentes. Nenhuma é sua. O cheiro já tomou conta de tudo.',
  ['Ligar para os donos das marmitas', 'Autorizaram abrir uma. Vocês dividiram o estrogonofe, com a tampa fazendo de prato. O entregador deu cinco estrelas para o elevador.'],
  ['Contar piadas', 'Ele conhecia todas e melhorou o final de três. Quando a porta abriu, vocês pediram para esperar a última.'],
  ['Respirar pela boca', 'Foram trinta e cinco minutos. Quando a porta abriu, o seu estômago saiu na frente.']],
[{ dx: 'Preso no elevador', i: '🪞' }, 'Meia hora de espelho', 'O elevador parou só com você dentro, de frente para o espelho, sem sinal e sem nada para ler. “Meia hora, no máximo”, disse a central, pelo alto-falante.',
  ['Ensaiar uma conversa difícil', 'O espelho foi muito razoável. Você já estava saindo quando o alto-falante disse “boa sorte”.'],
  ['Cantar', 'O poço tem uma acústica linda. No meio da música, uns três andares acima, alguém fez a segunda voz. Você nunca descobriu quem.'],
  ['Sentar no chão', 'Fazia meses que você não ficava meia hora sem fazer nada. Quando a porta abriu, pediu mais cinco minutos.']]);
K('bz_arvore', (G, c) => c.j === 1, [{ i: '🔖' }, 'A árvore 214', 'A prefeitura pregou uma plaquinha na árvore da rua: 214. Metade da rua acha que é a fila do corte. A outra metade acha que agora ela tem documento.',
  ['Tirar a plaquinha de madrugada', 'Na sexta, o caminhão passou procurando a 214. Perguntaram a você. Você apontou para o fim da avenida, e eles foram.'],
  ['Pregar a plaquinha no poste torto', 'Levaram o poste torto. A árvore ficou sem documento e com um passarinho novo.'],
  ['Esperar para ver', 'Era a fila. Foi numa quinta-feira, em quarenta minutos. A rua ficou com a plaquinha.']]);
K('ex_mala', 0, [{ dx: 'O forro da mala', i: '🪡' }, 'Uma costura torta', (G, c) => `Você levou a mala da primeira viagem para consertar o fecho. O moço virou do avesso e parou numa costura do forro: linha de outra cor, ponto torto, coisa feita em casa. Dentro tinha um envelope com o seu nome, na letra ${c.d_}.`,
  c => `“Se não der certo, volta. Se der certo, liga.” Junto veio uma nota que já nem circula. Em ${c.y_}, era a passagem de volta. O moço não quis cobrar o fecho.`,
  '“Eu costurei de noite, pra você não ver.” Um tempo sem ninguém falar. “Se só achou agora, é que deu certo.” Era o dinheiro da geladeira nova.',
  'Você levou a mala para casa com o envelope onde estava. De vez em quando passa a mão no forro, só para conferir.']);

// ======================================================================
// DATAS (events/holidays.js)
// ======================================================================
K('md_natal', 0, [{ i: '🏠' }, 'O sorteio da casa', 'Este ano resolveram sortear na casa de quem vai ser o Natal. Puseram os papeizinhos numa panela. Você tirou o seu e, por curiosidade, abriu os outros. Todos tinham o seu nome.',
  'Vieram vinte e três pessoas, onze travessas e um cachorro que ninguém conhecia. Às duas da manhã ainda tinha gente procurando o próprio sapato. O cachorro ficou até o dia 27.',
  'Vieram quatro maioneses, três farofas e um abacaxi inteiro, com casca. Cada maionese tinha torcida.',
  'Você viajou. No dia 24, à meia-noite, mandaram a foto da mesa, com a panela dos papeizinhos no seu lugar.']);
K('hol_natal_pave', 0, [{ i: '🥄' }, 'Saiu “sobremesa”', 'No sorteio da ceia, o seu papelzinho dizia “sobremesa”. A família olhou pra você e depois pro tio. O tio já estava de pé, tomando ar.',
  se('O pavê ficou tão bom que o tio comeu antes de falar. Quando lembrou da piada, a travessa estava vazia.', null, 'O creme não firmou. O tio abriu a boca, olhou a travessa e fechou. Serviram em copo, e repetiram.'),
  se(null, 'A etiqueta da padaria estava no fundo da travessa, com o preço. O tio leu em voz alta, bem devagar.', 'Pediram a receita. “Duas colheres de paciência”, você disse. Três pessoas anotaram.'),
  'Era de iogurte, aveia e boa vontade. O tio provou e, pela primeira vez, ficou sem piada. Foi pra varanda pensar.',
  'Você trouxe dois litros, quentes. A tia te deu um pano de prato e apontou a pia. A sobremesa foi tangerina.']);
K('hol_pais_presente', 0, [{ i: '🧦' }, 'Ele já tem tudo', (G, c) => `Dia dos Pais. ${F(c.p)}, o seu pai, disse que já tem tudo. ${B.outraCasa(c.p) ? 'Você já foi à casa dele: são três abridores de lata e nenhuma colher.' : 'Você abriu a gaveta dele pra conferir, e é verdade: está tudo lá, na embalagem, desde o primeiro ano.'}`,
  'Ele abriu, vestiu por cima das que já estava usando e disse que agora sim.',
  se(r => (/cadeira/.test(r.t) ? 'Ele vestiu o avental e comandou o churrasco sentado, com um garfo comprido. Apontava, e alguém virava a carne.' : 'Ele vestiu o avental na sala, foi de avental comprar carvão e voltou de avental, cumprimentando a rua toda.'), null, 'Ele estreou o avental e queimou a primeira leva. Pôs a culpa no avental, que ainda estava duro.'),
  'Ele deu o nó, olhou no espelho e jantou na cozinha, de gravata e chinelo. Depois guardou com as outras.',
  'Você perguntou o que ele queria fazer. “Nada.” Vocês fizeram nada a tarde inteira. De noite, no telefone, ele contou pra um amigo que tinha sido o melhor presente.']);
K('hol_junina_quermesse', 0, [{ i: '🎏' }, 'Faltou voluntário', 'A quermesse da paróquia é hoje, e metade dos voluntários acordou com a mesma gripe. A organizadora te viu passando na calçada, com cara de saúde.',
  'Uma menina pescou um apito, depois outro, depois outro. Às oito ela já tinha uma banda. Você continuou dizendo que era sorte.',
  se('Você inventou um verso pra cada número. Teve gente que completou a cartela e ficou quieta, pra ouvir o resto.', null, 'Duas pessoas gritaram “bingo” juntas e se agarraram na mesma cesta. Você resolveu: uma ficou com as prendas, a outra, com a cesta.'),
  'Foram seis horas na frente do tacho. Venderam tudo, inclusive o pastel que você tinha escondido pra você.',
  'Você explicou que ajudava de outro jeito e ajudou: pamonha, curau e duas canjicas. A organizadora anotou como doação.']);
K('hol_cosme_adulto', 0, [{ dx: 'Os saquinhos da sua avó', i: '🎀' }, 'A lista da sua avó', 'A lista das crianças da rua, com a letra da sua avó, foi parar na sua gaveta, junto com a fita dos saquinhos. Setembro está acabando. Já tocaram a campainha pra perguntar se este ano tem.',
  'Foram cem, um por um, com o laço do jeito que ela dava. Um senhor de bengala pegou o dele e contou que pegava um todo ano, desde os seis, da mão dela.',
  'Você comprou os prontos, e as crianças foram embora felizes. Só uma menina perguntou da fita.',
  'Você passou a lista pro primo, que perdeu a lista. No dia, a campainha tocou onze vezes.']);
K('a_promo_passagem', 0, [{ i: '⏳' }, '14min57', 'A passagem pra Europa está mais barata que a passagem pra casa da sua tia. Do lado tem um relógio andando pra trás: 14min59, 14min58. Você nunca decidiu nada em 14min57.',
  'Foram quatro países em dez dias. Em todas as fotos você aparece andando depressa, com um pão na mão e muita alegria.',
  'A viagem durou dez dias. As parcelas, doze meses. Em cada vencimento você abre uma foto, pra lembrar o que está pagando.',
  'O relógio chegou no zero e recomeçou, em 15 minutos. Só que aí você já tinha fechado.']);
K('tr_cruzeiro', 0, [{ i: '🛳️' }, 'Incluso, com asterisco', () => `Um navio de doze andares, sete noites, ${R$(P(9000))}. No folheto, a palavra “incluso” aparece nove vezes. O asterisco está na última página, do tamanho de um mosquito.`,
  (c, r) => { const m = r.t.match(/dançou com (.+?\))/); return /enjoou/.test(r.t) ? 'Você passou a semana na grade, de frente pro horizonte, sem poder olhar pra mais nada. No sétimo dia o mar parou, e o jantar foi lindo.' : m ? `As mesas do jantar eram sorteadas. ${m[1]} caiu do seu lado na primeira noite e, por troca de senha, em todas as outras. Vocês desembarcaram de mão dada. 💘` : /buffet/.test(r.t) ? 'O asterisco era da sobremesa: à vontade, até as 23h. Você esteve lá nas sete noites, às 22h50, de bandeja.' : 'Teve mágico, teve bingo e teve um pôr do sol que parou até o bingo. No desembarque, você já sabia o nome do camareiro e o da mãe dele.'; },
  'Você recortou o navio do folheto e pôs na porta da geladeira. Ele já deu a volta no ímã da pizzaria.']);
})();
