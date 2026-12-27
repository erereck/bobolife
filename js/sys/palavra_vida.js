/* BoboLife — palavra, parte 3: a vida entre 25 e 64 anos. O que mais voltava de uma vida para outra, contado de outro jeito.
   Aqui ficam os popups de sistema (metas de ano novo, sonho que muda, ZapZap urgente, o dia do parto): caras novas nas listas de
   frescor_sis.js e zap.js. As cenas de evento estão em palavra_meio.js. CARREGAR DEPOIS de frescor_sis.js, zap.js, gravidez.js e palavra_adulto.js. */
'use strict';
(window.B && B.tarde || (f => f()))(() => {
const CF = window.B && B.frescor;
if (!CF || !CF.TROCAS) return;
const V = CF.v, F = B.first, N = V.nome, NN = V.Nome, P = x => B.price(x), R$ = x => B.fmt(x);
const id = G => G.me.age, pes = p => (p ? { p } : null);

// ======================================================================
// METAS PARA O ANO (mesma forma de frescor_sis.js: quando, ícone, título, texto, [botão de não escolher, resposta], frase depois da meta)
// ======================================================================
const poe = (k, L) => { const T = CF.TROCAS.find(t => t.id === k); if (T) T.L.push(...L); };
const M = (q, i, t, x, n, f) => ({ q: G => (V.livre() ? q(G) : null), f: (def, c, G) => {
  const v = z => (typeof z === 'function' ? z(G.year, c.p, G) : z), nao = v(n), fim = v(f);
  const ch = def.choices.slice(0, -1).map(o => Object.assign({}, o, { fx: () => { const r = o.fx(); return typeof r === 'string' && fim ? r.replace('Agora é com você!', () => fim) : r; } }));
  return { icon: i, title: v(t), text: v(x), choices: ch.concat([{ t: nao[0], fx: () => ({ t: nao[1], nolog: true }) }]) };
} });
const T = () => true, de = n => G => id(G) >= n;
poe('metas', [
  M(de(16), '🪴', 'A planta de plástico', a => `Você regou a planta da sala o ano inteiro. No dia 1º, tirando o pó, descobriu que ela é de plástico. Foram doze meses de dedicação. Em ${a} dá para usar isso em outra coisa.`,
    ['Continuar regando', 'Você continuou. Ela está ótima.'], 'A planta aprovou, sem mexer uma folha.'),
  M(de(14), '🔋', 'A gaveta das pilhas', a => `Na gaveta das pilhas moram as boas e as gastas, misturadas, desde sempre. No primeiro sábado de ${a} você resolveu separar. Testando uma por uma no controle remoto, acabou separando outras coisas também.`,
    ['Misturar tudo de novo', 'As pilhas voltaram para a gaveta, boas e gastas, sem ressentimento.'], 'Esta ficou no montinho das boas.'),
  M(T, '🐜', 'As formigas não pararam', 'No dia 1º, as formigas da cozinha já estavam trabalhando. Levavam em fila um farelo de panetone do tamanho de um sofá, para elas. Você ficou olhando, com o prato na mão e uma certa vergonha.',
    ['Deixar outro farelo', 'Elas voltaram com reforço. Foi a maior obra da cozinha no ano.'], 'As formigas nem pararam para ouvir.'),
  M(T, '🚿', 'A primeira discussão do ano', a => `O primeiro banho de ${a} foi comprido. Você cantou, discutiu com gente que não estava lá, ganhou todas as discussões e, já sem água quente, chegou a uma conclusão.`,
    ['Sair antes da conclusão', 'Você saiu com xampu numa orelha só. A conclusão desceu pelo ralo.'], 'Fechada junto com o registro.'),
  M(de(18), '🪜', 'A casa vista de cima', a => `Você subiu na escada para guardar a caixa do Natal e viu que, lá do alto, a casa é outra. Tem uma mancha em forma de jacaré e três bolas de poeira. Você ficou ali, com a cabeça no teto, pensando em ${a}.`,
    ['Descer com cuidado', 'Daqui de baixo o jacaré não aparece. Mas agora você sabe.'], 'Decidido a dois metros e dez do chão.'),
  M(T, '🦶', 'A mesma quina', a => `Todo ano você bate o mesmo dedo na mesma quina. Em ${a}, foi às oito da manhã do dia 1º. Pulando num pé só, veio uma visão muito clara do que precisa mudar.`,
    ['Mudar só a mesa', 'Você empurrou a mesa dez centímetros. O dedo achou a estante.'], 'A mesa também mudou de lugar.'),
  M(T, '🧩', 'Faltou uma peça', 'Entre o Natal e a virada, você montou um quebra-cabeça de mil peças. No fim faltou uma, bem no meio do céu. Você procurou embaixo do tapete, do sofá e de você. Ficou com a impressão de que não era só ali que faltava.',
    ['Pintar um papel de azul', 'Ficou quase da cor. Quem não sabe não repara, e você conta para todo mundo.'], 'A peça apareceu em fevereiro, dentro de um sapato.'),
  M(T, '🥁', 'O vizinho cumpre', a => `O vizinho prometeu que em ${a} ia aprender bateria. São nove da manhã do dia 2, e ele cumpre. A meta dele você já sabe de cor. Falta ele saber a sua.`,
    ['Acostumar o ouvido', 'Em março você já só dormia com a bateria. Nas férias dele foi difícil.'], 'Você anunciou da janela, entre um prato e outro.'),
  M(de(18), '🚦', 'Vermelho', a => `Na primeira manhã de ${a}, o sinal da avenida quebrou no vermelho. Não vinha carro de lado nenhum. Você esperou, esperou e começou a pensar em outras coisas que anda esperando à toa.`,
    ['Esperar abrir', 'Passou um ciclista, depois um cachorro. Você foi atrás do cachorro, que parecia saber.'], 'Você atravessou. Não aconteceu nada.'),
  M(de(14), '🧥', 'No bolso do casaco', 'Você vestiu um casaco que não usava desde o último frio e achou no bolso um ingresso, uma bala e um bilhete com a sua letra: “não esquecer”. Não esquecer o quê, ele não diz.',
    ['Comer a bala', 'Tinha gosto de casaco. Você quase lembrou.'], 'O bilhete voltou para o bolso, agora com o resto da frase.'),
  M(de(16), '☕', 'A xícara sem asa', a => `A sua xícara preferida perdeu a asa em ${a - 1}, e você continuou tomando café nela, queimando o dedo, todo dia. Hoje, com o dedo na boca, você quis saber o que mais anda fazendo assim.`,
    ['Trocar de dedo', 'Agora são dois dedos. A xícara é muito bonita.'], 'A xícara virou porta-lápis.'),
  M(G => id(G) >= 21 && pes(V.filho(5, 14)), '📏', 'O risco na parede', (a, p) => `Todo dia 1º, ${F(p)} encosta na parede e você risca a altura. Desta vez foram seis centímetros. Depois ${F(p)} pegou o lápis e mandou você encostar também.`,
    (a, p) => ['Encostar na parede', `Deu a mesma altura do ano passado. ${F(p)} mediu duas vezes e disse que acontece.`], 'Ficou escrito na parede, do lado do seu risco.'),
  M(G => id(G) >= 18 && !!V.prof() && B.npcs('chefe').length > 0, '💼', '“Este ano vai”', a => `Primeiro dia de trabalho de ${a}. A sua cadeira está regulada para outra pessoa, a caneca sumiu e tem um panetone aberto desde o dia 19. Três colegas já disseram “este ano vai”. Falta dizerem para onde.`,
    ['Comer o panetone', 'Estava duro, mas com café funcionou. Foi o que se resolveu em janeiro.'], 'A caneca apareceu. Você considerou um sinal.'),
  M(G => id(G) >= 20 && pes(V.par()), '🚰', 'Dois papéis trocados', (a, p) => `Você e ${F(p)} escreveram num papel, sem mostrar, o que queriam que o outro mudasse em ${a}. Trocaram. Os dois papéis diziam a mesma coisa: “nada, só o jeito de fechar a torneira”.`.replace('que o outro', B.gpar(p, 'que o outro', 'que a outra')),
    (a, p) => ['Fechar a torneira direito', `Você fechou. ${F(p)} abriu e mostrou como é.`], (a, p) => `${F(p)} assinou embaixo.`),
  M(G => id(G) >= 18 && pes(V.amigo(18)), '🎰', 'O bolão das promessas', (a, p) => `${F(p)} abriu um bolão: quem larga a própria meta primeiro em ${a}. O seu nome já está em segundo nas apostas, e você ainda nem escolheu a sua.`,
    (a, p) => ['Não escolher nenhuma', `Você largou a meta antes de ter uma. ${F(p)} passou a tarde lendo o regulamento.`], (a, p) => `${F(p)} apostou contra.`),
  M(G => V.br(), '🏰', 'Aqui a areia é boa', 'Na praia, um menino construía um castelo bem onde a onda chega. Caía, ele fazia outro. No quarto, você perguntou por que ele não subia um pouco. “Aqui a areia é boa”, disse ele, e começou o quinto.',
    ['Ajudar no quinto', 'O quinto durou onze ondas. Ele falou que era recorde.'], 'O menino ouviu, com a pá na mão, e achou possível.'),
  M(de(14), '🧴', 'De cabeça para baixo', 'Em novembro você virou o frasco de xampu de cabeça para baixo, para aproveitar o fim. Estamos em janeiro, e ainda sai. Você começou a se perguntar o que mais ainda rende por aqui.',
    ['Pôr água e sacudir', 'Rendeu mais um mês. Devia existir um prêmio para isso.'], 'Ainda tinha xampu. Ainda tinha você.'),
  M(de(13), '📶', 'Oitenta e duas de uma vez', 'À meia-noite ninguém conseguiu mandar mensagem. Meia hora depois chegaram todas juntas, oitenta e duas, com o mesmo foguete. Uma era diferente: “e você, vai fazer o quê?”. O número não estava salvo.',
    ['Responder com o foguete', 'O número mandou outro foguete. Vocês se entenderam.'], 'Você respondeu ao número. Veio um joinha.'),
  M(de(24), '🚲', 'O varal de pedal', 'A bicicleta ergométrica completou mais um ano segurando roupa. Tem dois lençóis, uma toalha e, embaixo de tudo, um guidão. Você tirou a toalha, e vocês se encararam.',
    ['Devolver a toalha', 'A toalha secou muito bem. Disso ninguém pode reclamar.'], 'A bicicleta não se iludiu.'),
  M(T, '🐦', 'Quatro e meia', a => `Os passarinhos começaram ${a} às quatro e meia, como em qualquer dia. Você ainda não tinha dormido. Ficou na janela, ouvindo quem já tinha planos.`,
    ['Ir dormir', 'Quando você acordou, eles já tinham encerrado o expediente.'], 'Um deles repetiu três vezes.'),
  M(de(24), '📚', 'Me devolve até dezembro', a => `Na sua estante tem um livro que não é seu. Na primeira página: “me devolve até dezembro”, com a data de ${a - 9}. A pessoa confiou em você. Dá para começar por aí.`,
    ['Ler o livro', 'Era ótimo. Agora é que você não devolve.'], 'O livro seguiu pelo correio, com um pedido de desculpa na página dois.'),
  M(de(16), '🏷️', 'Lavar à mão, não torcer', a => `Você passou a festa da virada com a etiqueta da roupa para fora. Nas fotos dá para ler: “lavar à mão, secar à sombra, não torcer”. Como conselho para ${a}, você já ouviu piores.`,
    ['Seguir a etiqueta', 'Secar à sombra foi a parte de que você mais gostou.'], 'E não torcer.'),
  M(de(20), '🔑', 'A chave que não abre nada', a => `No seu chaveiro tem uma chave que não abre nada. Você já tentou a casa, o portão, o cadeado e a casa de um parente. No dia 3, com ela na mão, pensou em ${a} e na quantidade de coisa que carrega sem saber para quê.`,
    ['Guardar a chave', 'Vai que aparece a porta.'], 'A chave saiu do chaveiro. O bolso agradeceu.'),
  M(T, '🎶', 'Só um pedaço da música', 'Você acordou no dia 1º com uma música na cabeça, e dela só sabe um pedaço: “...e dessa vez eu vou”. Passou a manhã inteira cantando isso, sem saber para onde.',
    ['Procurar a música', 'Era um anúncio de pneu.'], 'Agora o pedaço tem continuação.'),
  M(de(42), '👓', 'Estavam na testa', a => `Você passou vinte minutos do primeiro dia de ${a} procurando os óculos. Estavam na testa. Enquanto procurava, achou outras coisas que tinha perdido, inclusive uma vontade.`,
    ['Comprar um cordão', 'Agora você perde o cordão junto.'], 'Com os óculos no lugar, deu para ver melhor.')
]);

// ======================================================================
// O SONHO QUE MUDA
// ======================================================================
const S = (q, i, t, x, o, fim) => ({ q: G => (V.livre() ? q(G) : null), f: (def, c, G) => {
  const v = z => (typeof z === 'function' ? z(G, c.p) : z), k = def.choices.length - 1, ult = def.choices[k];
  return { icon: i, title: v(t), text: v(x), choices: def.choices.slice(0, k).map(h => Object.assign({}, h, { fx: () => { const r = h.fx(); if (r && r.t && fim) r.t = r.t.replace('Vá atrás!', () => v(fim)); return r; } })).concat([Object.assign({}, ult, { t: o[0], fx: () => { ult.fx(); return v(o[1]); } })]) };
} });
poe('sonho2', [
  S(de(20), '🧳', 'A mala meio feita', 'Você foi guardar um cobertor na mala e achou nela um protetor solar, um mapa dobrado e uma escova de dentes sua. A mala estava pronta para sair. Você não lembra para onde.', ['Guardar o cobertor', 'O cobertor coube. O mapa foi para a gaveta de cima, onde dá para ver.'], 'O mapa ajudou pouco, mas deu coragem.'),
  S(de(26), '🎧', 'Você passou do ponto', 'No banco do lado, alguém ouvia alto demais uma música que era sua aos dezesseis anos. A pessoa desceu no ponto dela. Você passou do seu.', ['Voltar a pé', 'Foram oito quadras. No fim delas, você ainda queria a mesma coisa.'], 'Oito quadras depois, estava decidido.'),
  S(de(22), '🔧', 'O encanador que canta', 'O encanador cantou o tempo todo embaixo da pia, e cantou bem. Quando você elogiou, ele contou que era para ter sido isso. Apertou o cano, limpou a mão e quis saber: “e você?”.', ['“Já estou no caminho”', '“Então me avisa quando chegar”, disse ele, e deixou o cartão.'], 'O encanador voltou meses depois, por causa da torneira, e já entrou perguntando.'),
  S(de(30), '🔐', 'Pergunta de segurança', 'Para recuperar a senha, o site perguntou: “qual era o seu sonho aos vinte anos?”. Você errou três vezes. Bloquearam a conta e, um pouco, você.', ['Pedir outra pergunta', 'Perguntaram o nome do seu primeiro bicho. Essa você sabia.'], 'Esta é a nova resposta secreta.'),
  S(de(20), '🐠', 'O peixe do restaurante', 'No aquário do restaurante, um peixe vai até o vidro, encosta e volta. Você contou trinta e sete vezes. Na seguinte ele parou e ficou olhando para você, de boca aberta, como quem espera resposta.', ['Encostar no vidro também', 'Vocês se encostaram, um de cada lado. Ele voltou a nadar, e você, para a sobremesa.'], 'O peixe virou para o outro lado. Você também.'),
  S(de(20), '📻', 'O recado do rádio', '“E esta vai para você, que está na cozinha pensando na vida”, disse o locutor. Você estava na cozinha. Estava pensando na vida. Olhou para o rádio com alguma desconfiança.', ['Desligar o rádio', 'No silêncio a ideia era a mesma de antes, só que mais alta.'], 'A música acabou, e o locutor disse “boa sorte”.'),
  S(de(22), '🖌️', 'Uma parede, uma tarde', 'Você pintou uma parede da cor que sempre quis e nunca teve coragem. Levou uma tarde. Sentou no chão, com tinta no joelho, e tentou lembrar quantas outras coisas levariam só isso.', ['Pintar as outras três', 'As outras três levaram duas semanas. O sonho antigo combinou com todas.'], 'Esta vai levar mais de uma tarde.'),
  S(G => id(G) >= 28 && pes(V.filho(9, 17)), '✏️', 'O que você tinha escrito', (G, p) => `${NN(p)} precisa escrever para a escola o que quer ser. Leu em voz alta, riscou e perguntou o que você tinha escrito na sua vez. Você inventou uma resposta. ${F(p)} não acreditou.`, ['Contar a verdade antiga', (G, p) => `Você contou. ${F(p)} achou melhor que a inventada e quis saber o que faltava.`], (G, p) => `${F(p)} anotou o seu ao lado do ${B.gp(p, 'dele', 'dela')}.`),
  S(de(24), '🪗', 'O senhor do banco', 'Um senhor sentou do seu lado na praça e disse, sem olhar: “eu queria ter aprendido acordeão”. Ficou um tempo calado. “Ainda dá”, completou, e levantou com pressa. Você ficou no banco.', ['Ficar mais um pouco', 'Você ficou até acenderem as luzes, com o sonho de sempre no colo.'], 'Meses depois, você passou pela praça. Dava para ouvir o acordeão da esquina.'),
  S(G => id(G) >= 25 && pes(V.irmao(20)), '🛞', 'Pneu furado', (G, p) => `O pneu furou no meio da viagem, e você e ${N(p)} ficaram duas horas sentad${B.gpar(p, 'os', 'as')} no acostamento. Acabou o assunto, acabou a água, e aí ${F(p)} perguntou o que você ainda queria fazer da vida.`, ['“Chegar”', (G, p) => `${F(p)} riu. O guincho veio logo depois, e a resposta continuou valendo.`], (G, p) => `${F(p)} ouviu inteiro. Não tinha para onde fugir.`)
]);

// ======================================================================
// ZAPZAP URGENTE (sempre no fim da lista: zap.js guarda no save a posição dos que já saíram)
// ======================================================================
const Z = B.sys.zap, U = Z && Z.URG;
if (U) {
  const fam = s => s.c.fam && !s.c.fam.left, trab = s => s.c.trab && !s.c.trab.off;
  const novo = (ok, mk) => U.push({ ok: s => V.livre() && !!ok(s, B.G), mk: s => mk(s, B.G) });
  novo((s, G) => id(G) >= 25, () => ({ title: 'Os dois Carlos', text: '“Sua aprovação saiu! 🎉”, mandou Carlos Encanador. “O vazamento é mais embaixo”, mandou Carlos do Banco. Você salvou os dois no mesmo dia, com pressa.', choices: [
    { t: 'Trocar os nomes na agenda', fx: () => { B.stat('hap', 1); return 'Você trocou. No mês seguinte os dois mudaram de emprego, e a agenda ficou errada de novo.'; } },
    { t: 'Agradecer aos dois', fx: () => { B.stat('hap', 2); return 'O do banco passou para dar uma olhada na pia. O encanador quis saber a sua renda.'; } }] }));
  novo((s, G) => id(G) >= 22, () => ({ title: 'A coroa do grupo', text: `“Agora você é ${B.g('administrador', 'administradora')} do grupo Vizinhos Unidos.” São 118 pessoas e três assuntos proibidos. Os três estão acontecendo.`, choices: [
    { t: 'Fechar o grupo por um dia', fx: () => { B.stat('hap', 2); return 'Só você podia escrever. Você escreveu “bom dia”. Foram 117 joinhas, e a paz durou até abrir.'; } },
    { t: 'Passar a coroa adiante', fx: () => { B.stat('karma', 1); return 'Você passou para a moça do terceiro assunto proibido. Ela resolveu os outros dois em uma hora.'; } }] }));
  novo((s, G) => id(G) >= 18 && V.amigo(16), () => { const p = V.amigo(16); return { title: 'Isso aqui estragou?', text: `${F(p)} mandou a foto de um prato: “isso tá com cara de estragado?”. Pela foto, metade já foi.`, choices: [
    { t: 'Mandar parar de comer', fx: () => { B.bond(p, 3); return `${F(p)} parou. Três horas depois veio outra foto, do prato vazio: “era só coentro”.`; } },
    { t: 'Pedir a receita', fx: () => { B.stat('hap', 2); return 'Veio a receita. No passo 4: “deixar no fogão até lembrar”.'; } }] }; });
  novo((s, G) => id(G) >= 18 && fam(s) && V.mae(), () => { const p = V.mae(); return { title: 'Mudei de número', text: `Um número desconhecido, com a foto da sua mãe: “oi ${B.g('filho', 'filha')}, mudei de número”. A sua mãe está do seu lado, descascando batata.`, choices: [
    { t: 'Perguntar o seu apelido de infância', fx: () => { B.stat('int', 1); return 'O número ficou “digitando” por onze minutos. A sua mãe, lendo por cima do seu ombro, soprava a resposta certa.'; } },
    { t: 'Passar o celular para ela', fx: () => { B.bond(p, 3); B.stat('hap', 2); return 'Ela mandou um áudio de quatro minutos para ela mesma, com conselhos. O número nunca mais apareceu.'; } }] }; });
  novo((s, G) => trab(s) && B.npcs('chefe').length && !!V.prof(), () => ({ title: 'Câmera aberta', text: '“Reunião rápida em 5 min, câmera aberta 😊”, avisou o trabalho. Você está de camisa boa, short de dormir e uma meia de cada par.', choices: [
    { t: 'Entrar e não levantar', fx: () => { B.stat('hap', -1); return 'Foram quarenta minutos sem se mexer. No fim, pediram que você pegasse uma pasta na estante. Você disse que a estante estava em reforma.'; } },
    { t: 'Dizer que a câmera quebrou', fx: () => { B.stat('hap', 2); return 'Acreditaram. Em dois minutos quebraram mais seis. A reunião virou rádio, e rendeu.'; } }] }));
  novo((s, G) => id(G) >= 22 && V.filho(4, 11), () => { const p = V.filho(4, 11); return { title: 'Dia da fruta exótica', text: `22h15, grupo da escola: “não esqueçam, amanhã é o Dia da Fruta Exótica!!”. Na sua fruteira tem uma banana. ${F(p)} já dormiu.`, choices: [
    { t: 'Enfeitar a banana', fx: () => { B.bond(p, 3); B.stat('hap', 2); return `A banana foi de óculos e gravata. ${F(p)} contou que ganhou de uma pitaia.`; } },
    { t: 'Perguntar quem tem sobrando', fx: () => { B.stat('karma', 1); return 'Três famílias ofereceram carambola. Às sete da manhã, o portão da escola parecia uma feira clandestina.'; } }] }; });
  novo((s, G) => id(G) >= 22, () => { const v = P(90); return { title: 'Salve a data', text: 'Alguém que você não vê há uns dez anos mandou um convite de casamento, com mapa, lista de presentes e contagem regressiva. A contagem está em 2.', choices: [
    { t: 'Ir assim mesmo', fx: () => { B.stat('hap', 3); return `Puseram você na mesa dos primos. No fim da noite, você era ${B.g('primo', 'prima')}.`; } },
    { t: `Mandar só o presente (${R$(v)})`, fx: () => { B.stat('karma', 1); return B.pay(v) ? 'Você mandou um jogo de copos. O agradecimento chegou com o nome de outra pessoa.' : 'A compra não passou. Você mandou um cartão escrito à mão. Foi o único presente que puseram na estante.'; } }] }; });
  novo((s, G) => id(G) >= 20 && V.par(), () => { const p = V.par(); return { title: '“Quer alguma coisa do mercado?”', text: `${F(p)}: “tô no mercado, quer alguma coisa?”. Você quer catorze. Falta decidir quantas vai confessar.`, choices: [
    { t: 'Mandar a lista inteira', fx: () => { B.bond(p, 1); return `${F(p)} voltou com treze. A que faltou era o motivo da ida: o leite.`; } },
    { t: '“Nada, vem logo”', fx: () => { B.bond(p, 4); return `${F(p)} chegou em dez minutos, com um chocolate e sem o leite. Ninguém reclamou.`; } }] }; });
  novo((s, G) => id(G) >= 30 && id(G) <= 80, () => ({ title: 'Caminhada das 6h', text: 'Criaram o grupo “Caminhada 6h” e puseram você, sem consulta. São 5h52. Tem gente alongando na sua porta.', choices: [
    { t: 'Descer', fx: () => { B.stat('hea', 2); B.stat('hap', 1); return 'Vocês andaram até a padaria e voltaram de carona. Combinaram repetir.'; } },
    { t: 'Apagar a luz', fx: () => { B.stat('hap', 1); return 'Você apagou, com todo mundo olhando para a janela. O grupo esperou até as 6h20, alongando em silêncio.'; } }] }));
  novo((s, G) => id(G) >= 20, () => ({ title: 'Nove minutos de áudio', text: 'Você sentou em cima do celular e mandou um áudio de nove minutos para um grupo de cinquenta pessoas. Dá para ouvir a televisão, uma porta e você conversando com a comida.', choices: [
    { t: 'Ouvir antes de todo mundo', fx: () => { B.stat('hap', 2); return 'No minuto sete você elogia o arroz com muito carinho. Resolveu deixar.'; } },
    { t: 'Apagar correndo', fx: () => { B.stat('hap', -1); return 'Deu tempo para quarenta e nove. A que faltava respondeu: “e o feijão?”.'; } }] }));
  novo((s, G) => id(G) >= 18 && V.amigo(18), () => { const p = V.amigo(18); return { title: 'O pontinho no mapa', text: `${F(p)} compartilhou a localização com você, sem explicar. O pontinho anda em círculos, num terreno vazio, há meia hora.`, choices: [
    { t: 'Ir até lá', fx: () => { B.bond(p, 5); return `${F(p)} tinha perdido a chave de casa no mato. Você achou em dois minutos: estava no bolso ${B.gp(p, 'dele', 'dela')}.`; } },
    { t: 'Acompanhar pelo mapa', fx: () => { B.stat('hap', 2); return `O pontinho parou, voltou, parou e foi embora às seis. No dia seguinte ${F(p)} mandou a foto de uma pipa presa num fio.`; } }] }; });
  novo((s, G) => trab(s) && B.npcs('chefe').length && !!V.prof(), () => { const v = P(15); return { title: 'A vaquinha do bolo', text: '“Faltam 3 pessoas pagarem o bolo. Não vou citar nomes: Cláudio, Sandra e você.”', choices: [
    { t: `Pagar na hora (${R$(v)})`, fx: () => { B.stat('hap', 1); return B.pay(v) ? 'O bolo era de abacaxi e veio com o nome errado. Comeram o nome primeiro.' : 'O pagamento não passou. O Cláudio pagou o dele e o seu, e avisou o grupo.'; } },
    { t: 'Perguntar de quem é a festa', fx: () => { B.stat('hap', 2); return 'Ninguém sabia. A vaquinha existia desde outubro e já tinha comprado quatro bolos.'; } }] }; });
  novo((s, G) => id(G) >= 34, () => ({ title: 'Há quinze anos, neste dia', text: 'O celular trouxe uma lembrança: “há 15 anos, neste dia”. É você, segurando um peixe, um troféu ou uma criança. De tão borrada, não dá para saber.', choices: [
    { t: 'Perguntar a quem estava lá', fx: () => { B.stat('hap', 3); return 'Fizeram uma votação. Ganhou “troféu”, por um voto. Quem votou no peixe pediu recontagem.'; } },
    { t: 'Salvar assim mesmo', fx: () => { B.stat('hap', 2); return 'Você salvou com o nome “dia bom”.'; } }] }));
  novo((s, G) => id(G) >= 22 && fam(s) && V.mae() && V.irmao(18) && !B.npcs('irmao').some(p => p.rlHalf), () => { const p = V.irmao(18); return { title: 'A assadeira grande', text: `${NN(p)}, às onze da noite, no grupo da família: “quem ficou com a assadeira grande da mãe? só quero saber”. Você está olhando para ela.`, choices: [
    { t: 'Confessar', fx: () => { B.bond(p, 2); B.stat('karma', 1); return 'Você mandou a foto. Em um minuto apareceram mais três confissões: uma batedeira, uma escada e um liquidificador.'; } },
    { t: '“Que assadeira?”', fx: () => { B.stat('karma', -1); B.stat('hap', 2); return `${F(p)} respondeu com uma foto da sua cozinha, tirada no domingo. A assadeira aparece ao fundo, muito bem iluminada.`; } }] }; });
  novo((s, G) => id(G) >= 20, () => ({ title: 'Entregue a: você', text: `“Seu pedido foi entregue a: ${B.g('O PRÓPRIO', 'A PRÓPRIA')}.” Você não recebeu nada, e a foto da entrega mostra um portão verde que nunca viu.`, choices: [
    { t: 'Procurar o portão verde', fx: () => { B.stat('hap', 3); return 'Ficava a quatro quadras. A dona já usava o seu tapete e serviu um café em cima dele. Devolveu no fim da visita.'; } },
    { t: 'Reclamar no aplicativo', fx: () => { B.stat('hap', -1); return 'O aplicativo mandou a mesma foto, agora com moldura.'; } }] }));
}

// ======================================================================
// O DIA DO PARTO (gravidez.js): outros começos. O destino e as escolhas são os de lá.
// ======================================================================
const GV = B.sys.gravidez;
if (GV && GV.preg) {
  const quemEh = (G, g) => { const p = GV.preg(G); if (!p || p.g !== g) return null; const x = G.npcs.find(n => n.id === (g === 'eu' ? p.oid : p.gid) && n.alive); return g === 'eu' ? (x && /^(conjuge|noivo|namorado)$/.test(x.rel) ? { n: F(x) } : null) : x || p.gn ? { n: x ? F(x) : p.gn } : null; };
  const D = (g, i, t, x) => ({ q: G => (g === 'so' ? (GV.preg(G) || {}).g === 'eu' : quemEh(G, g)), f: (def, c) => ({ icon: i, title: t, dx: 'O dia do parto', text: x(c.n) + ' ' + (def.text.match(/Destino: .*$/) || [''])[0] }) });
  CF.troca('parto', d => d.title === 'Chegou a hora!' && typeof d.text === 'string' && /Destino: /.test(d.text), [
    { f: def => ({ title: def.title }) }, { f: def => ({ title: def.title }) },
    D('eu', '🛒', 'No caixa rápido', n => `A bolsa estourou na fila do caixa rápido, com nove itens. A moça passou os nove, desejou boa sorte e chamou o próximo. ${n} chegou com o carro antes do troco.`),
    D('eu', '🚗', 'A volta no quarteirão', n => `Você disse “é agora”. ${n} levantou, pôs a mala no carro, pôs o travesseiro no carro, ligou o carro e saiu. Deu a volta no quarteirão e veio te buscar.`),
    D('so', '🔩', 'O último parafuso', () => 'Você estava montando o berço, e faltavam dois parafusos quando veio a primeira contração. Apertou um. Veio a segunda. O último ficou para depois.'),
    D('so', '📺', 'No fim do bloco', () => 'As contrações vinham de sete em sete minutos, e a novela, de intervalo em intervalo. Você esperou o bloco acabar. A mala estava do lado do sofá fazia três semanas.'),
    D('par', '🩴', '“Não corre”', n => `${n} te ligou: “não corre”. Você correu. Chegou de pantufa, com a mala errada: era a da praia.`),
    D('par', '🍽️', 'Só faltavam os copos', n => `${n} parou de lavar a louça, enxugou a mão e disse: “acho que a gente vai agora”. Depois terminou os copos. Você já estava no carro, de cinto.`),
    D('par', '🚥', 'Todos os sinais', n => `Eram cinco da manhã quando ${n} apertou a sua mão com uma força que você não conhecia. No caminho, você parou em todos os sinais, inclusive nos verdes.`),
    D('par', '🗺️', 'Onze ensaios', n => `A sua parte era decorar o caminho da maternidade. Você ensaiou onze vezes, com cronômetro. No dia, com ${n} do lado, errou na primeira esquina.`)
  ]);
}
});
