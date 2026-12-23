/* BoboLife — frescor, textos 1: os popups de sistema que toda vida repetia (metas de ano novo, retrospectiva da década, o sonho,
   o fim da escola e o ZapZap urgente). A regra do jogo é a mesma; muda a cena em que ela acontece.
   CARREGAR DEPOIS de frescor.js (motor: B.frescor.troca) e ANTES de js/music.js. */
'use strict';
(function () {
const B = window.B, CF = B && B.frescor;
if (!CF || !CF.troca) return;
const V = CF.v, F = V.F, N = V.nome, NN = V.Nome;
const id = G => G.me.age;
const entre = (G, a, b) => id(G) >= a && id(G) <= b;
const pes = p => (p ? { p } : null); // cena com uma pessoa
const escola = G => entre(G, 10, 17) && G.edu && !!G.edu.stage && !['nenhum', 'fora'].includes(G.edu.stage);
const firma = G => !!(V.prof() && B.npcs('chefe').length);
const PETZ = ['Gato', 'Cachorro'];
// partiu há alguns anos, vocês se davam bem e você já tinha idade para lembrar
const saudoso = (G, p) => p.deathYear != null && G.year - p.deathYear >= 3 && p.deathYear - G.birthYear >= 12 && (p.bond == null || p.bond >= 40);

// ======================================================================
// METAS PARA O ANO
// ======================================================================
// a: ano que começa · n: [botão de não escolher, resposta] · f: o que o diário diz depois da meta escolhida
const M = (q, i, t, x, n, f) => ({ q: G => (V.livre() ? q(G) : null), f: (def, c, G) => {
  const v = z => (typeof z === 'function' ? z(G.year, c.p, G) : z), nao = v(n), fim = v(f);
  const ch = def.choices.slice(0, -1).map(o => Object.assign({}, o, { fx: () => { const r = o.fx(); return typeof r === 'string' && fim ? r.replace('Agora é com você!', () => fim) : r; } }));
  return { icon: i, title: v(t), text: v(x), choices: ch.concat([{ t: nao[0], fx: () => ({ t: nao[1], nolog: true }) }]) };
} });
CF.troca('metas', d => d.title === 'Metas para o ano' && Array.isArray(d.choices) && d.choices.length > 2, [
  M(() => true, '🎆', 'Metas para o ano', a => `Ano novo, você nov${B.o()}! (Pelo menos até o Carnaval.) Qual vai ser a sua meta para ${a}?`,
    ['Sem metas este ano', 'Sem metas este ano. Zero expectativa, zero decepção.'], 'Agora é com você!'),
  M(G => id(G) >= 21 && pes(V.filho(6, 14)), '🖍️', 'O cartaz da geladeira', (a, p) => `${NN(p)} colou na geladeira um cartaz com as metas da família para ${a}. A sua linha está em branco, com uma caneta pendurada num barbante ao lado.`,
    (a, p) => ['Escrever “a combinar”', `${F(p)} leu “a combinar”, pensou e escreveu embaixo: “combinar quando?”.`], (a, p) => `Está na geladeira, e ${F(p)} confere.`),
  M(G => id(G) >= 15 && pes(V.rival()), '📣', (a, p) => `A meta de ${F(p)}`, (a, p) => `${F(p)} contou para quem quisesse ouvir a meta de ${a}: “este ano eu passo na frente”. Não disse de quem. Todo mundo olhou para você.`,
    (a, p) => ['Não anunciar nada', `Você não anunciou nada. ${F(p)} achou suspeito e dobrou a própria meta.`], (a, p) => `${F(p)} já ficou sabendo.`),
  M(() => pes(V.bicho(PETZ)), '🎇', 'Debaixo da cama', (a, p) => `Os fogos começaram às onze e meia e ${F(p)} se enfiou debaixo da sua cama. Você foi junto, fazer companhia. Viraram o ano ali, no escuro, e deu tempo de pensar em ${a}.`,
    (a, p) => ['Só ficar ali', `Você ficou ali até o último rojão. ${F(p)} dormiu primeiro, com a cabeça no seu braço.`], (a, p) => `${F(p)} é testemunha.`),
  M(() => pes(V.mae()), '🍇', 'Doze uvas', (a, p) => `Sua mãe distribuiu doze uvas para cada um: uma por badalada, um pedido por uva. Na quarta você já estava de boca cheia e sem pedido nenhum. Escolha um que preste.`,
    ['Comer só pela uva', 'Você comeu as doze pela uva. Estavam doces, o que já é um bom começo.'], 'As outras onze uvas foram só fruta.'),
  M(G => id(G) >= 18 && firma(G), '🗂️', 'Formulário do RH', a => `O RH mandou um formulário: “Qual é a sua meta PESSOAL para ${a}?”. É voluntário, o prazo é sexta e já veio um lembrete.`,
    ['Escrever “comunicação”', 'Você escreveu “melhorar a comunicação”. Metade da firma escreveu a mesma coisa, sem ninguém combinar.'], 'O RH arquivou. Você, não.'),
  M(escola, '✏️', 'Vinte linhas', a => `Primeira redação do ano: “O que vou fazer diferente em ${a}”. São vinte linhas. Você já gastou quatro dizendo que o tema é muito importante para a sociedade.`,
    ['Contar das férias', 'Você contou das férias em vinte linhas. Voltou com nota boa e um bilhete: “e o diferente?”.'], 'Virou redação, com título e tudo.'),
  M(G => id(G) >= 16 && !(B.sys.special && B.sys.special.busy && B.sys.special.busy(G, 'job').length) && !B.astro(G), '📒', a => `A agenda de ${a - 1}`, a => `Você achou a agenda do ano passado. Janeiro está todo preenchido, com letra caprichada. De 9 de fevereiro em diante, folha em branco. A de ${a} já está em cima da mesa.`,
    ['Aproveitar as folhas em branco', 'As folhas em branco viraram lista de mercado até outubro. Nunca uma agenda sua durou tanto.'], 'Escrito a caneta, em 1º de janeiro.'),
  M(G => id(G) >= 16 && pes(V.amigo(14)), '🧾', 'O guardanapo', (a, p) => `${F(p)} guardou o guardanapo da virada passada, com a sua promessa escrita e assinada. Nenhum dos dois cumpriu nada. “Melhor de três”, propôs ${F(p)}, e pediu outro guardanapo.`.replace('Nenhum dos dois', B.gpar(p, 'Nenhum dos dois', 'Nenhuma das duas')),
    ['Assinar em branco', 'Você assinou em branco. É o contrato mais honesto que você já fez.'], (a, p) => `${F(p)} dobrou o guardanapo e guardou na carteira.`),
  M(G => id(G) >= 18 && pes(V.par()), '✉️', 'O envelope de dezembro', (a, p) => `${F(p)} propôs escrever a sua meta de ${a} num papel e só abrir em dezembro. Você espiou: estava em branco, com um recado: “escolhe você, eu só guardo”.`,
    (a, p) => ['Devolver em branco', `Em dezembro ${F(p)} vai abrir um papel em branco, e a culpa vai ser meio a meio.`], (a, p) => `${F(p)} fechou o envelope com fita.`),
  M(G => id(G) >= 14 && pes(V.avo()), '💛', 'Pacote amarelo', (a, p) => `${NN(p)} deu roupa de baixo amarela para a família inteira, já lavada e com nome na etiqueta. “Dinheiro isso aí resolve. O resto é com você.” Qual é o resto?`,
    (a, p) => ['Confiar na peça amarela', `Você confiou na peça amarela. ${F(p)} aprovou e perguntou se serviu.`], 'O amarelo cuida do dinheiro.'),
  M(G => entre(G, 18, 75), '🏋️', 'O mural da academia', a => `A academia da esquina dá desconto a quem escrever a meta de ${a} no mural da recepção. O mural do ano passado continua lá, e uma das letras é a sua.`,
    ['Só pedir o desconto', 'A moça da recepção disse que sem meta não tem desconto. Você foi embora andando, o que já conta como exercício.'], 'Ficou no mural, entre “secar” e “voltar em fevereiro”.'),
  M(() => true, '🗓️', 'O calendário da padaria', a => `A padaria deu o calendário de ${a}. No fim de dezembro tem uma linha em branco: “O que eu consegui este ano”. É muita pergunta para um brinde de padaria.`,
    ['Pendurar e pronto', 'Você pendurou o calendário atrás da porta. A linha de dezembro ficou para dezembro.'], 'Falta a linha de dezembro.'),
  M(G => id(G) >= 60, '🩺', 'Plano A e plano B', a => `Na consulta de janeiro, a médica perguntou qual era o seu plano para ${a}. Você disse “chegar em ${a + 1}”. Ela anotou e pediu um segundo plano, só por garantia.`,
    ['O primeiro está ótimo', 'Ela concordou que o primeiro era bom e pediu os exames de sempre.'], 'Está no prontuário.'),
  M(G => id(G) >= 50 && pes(V.neto(7, 14)), '🎤', 'Trabalho de escola', (a, p) => `${NN(p)} precisa entrevistar “uma pessoa antiga” e escolheu você. Pergunta 4: “O que ${B.g('o senhor', 'a senhora')} ainda quer fazer em ${a}?”. O lápis está esperando.`,
    (a, p) => ['Pular para a pergunta 5', `A pergunta 5 era “qual era a cor do mundo antigamente?”. ${F(p)} levou dez.`], (a, p) => `${F(p)} anotou com letra de forma.`),
  M(() => true, '🩴', 'Primeiro de janeiro, três da tarde', a => `A cidade inteira dormindo, um chinelo perdido no meio da rua e você com tempo de sobra. Se ${a} for ter um plano, ele sai hoje.`,
    ['Procurar o outro chinelo', 'O outro chinelo estava em cima do ponto de ônibus. Ninguém nunca vai saber como.'], 'Decidido antes do jantar.'),
  M(() => true, '🪞', 'Espelho embaçado', a => `Depois do banho, você escreveu com o dedo no espelho embaçado três planos para ${a}. O vapor está indo embora. Dá para salvar um.`,
    ['Deixar sumir', 'Os três sumiram. No banho seguinte, o espelho embaçou e apareceram de novo, bem fraquinhos.'], 'Os outros dois escorreram pelo espelho.'),
  M(G => { const H = B.sys.home; return id(G) >= 20 && !!(H && H.predio && H.predio(G)); }, '🔑', 'O caderno da portaria', a => `O porteiro abriu um caderno para os moradores deixarem um desejo para ${a}. O 302 pediu silêncio. O 402 pediu que o 302 relaxasse. Falta o seu.`,
    ['Assinar embaixo do 302', 'Você assinou embaixo do 302. O 402 parou de segurar o elevador para você.'], 'O porteiro leu e disse que torce.'),
  M(G => id(G) >= 13, '📮', 'Uma carta sua', a => `Chegou uma carta com a sua própria letra. Alguém fez você escrever aquilo numa dinâmica, um ano atrás, e prometeu mandar em janeiro. Só tem uma linha: “E aí, fez?”.`,
    ['Responder “fiz”', 'Você respondeu “fiz” e não soube para que endereço mandar.'], 'A resposta segue em janeiro que vem.'),
  M(G => { if (!G.dream || G.dreamDone || id(G) < 16) return null; const d = B.sys.dreams && B.sys.dreams.def(G.dream); return d ? { p: V.low(d.n) } : null; }, '🗄️', 'O papel da gaveta', (a, s) => `Arrumando a gaveta, você achou o papel em que tinha escrito o seu sonho: ${s}. Isso não é coisa de um ano. Em ${a}, o que cabe?`,
    ['Guardar o papel de volta', 'Você guardou o papel no mesmo lugar, um pouco mais por cima.'], 'Pequeno perto do papel da gaveta, mas cabe em doze meses.'),
  M(G => id(G) >= 12 && pes(V.irmao(10)), '🤝', 'Um vigia o outro', (a, p) => `${NN(p)} propôs um acordo para ${a}: cada um escolhe uma meta e vigia a do outro. Da última vez, você vigiou tão bem que esqueceu a sua.`.replace('cada um escolhe', B.gpar(p, 'cada um escolhe', 'cada uma escolhe')).replace('a do outro', B.gpar(p, 'a do outro', 'a da outra')),
    (a, p) => ['Só vigiar', `Você só vigiou. ${F(p)} disse que assim não vale e escolheu uma por você: “relaxar”.`], (a, p) => `${F(p)} vai cobrar.`),
  M(G => id(G) >= 18 && G.money >= 0 && G.money < B.price(1500), '📲', 'Conselho do aplicativo', (a, p, G) => `No dia 1º você abriu o aplicativo do banco: ${B.fmt(G.money)}. Embaixo, em letra colorida: “Comece ${a} com uma meta!”. O aplicativo não disse qual. Devia ter vergonha.`,
    ['Fechar o aplicativo', 'Você fechou o aplicativo. O saldo continuou lá, sem você olhando, o que ajudou um pouco.'], 'O saldo não opinou.'),
  M(G => id(G) >= 16 && G.fame >= 45, '📸', 'Uma frase, de branco', a => `Uma revista pediu a sua meta para ${a} em uma frase, com foto de roupa branca na beira do mar. O fotógrafo já está na beira do mar. Está chovendo.`,
    ['Mandar “gratidão”', 'Saiu “gratidão”, em letra dourada, ao lado de outras onze pessoas que também mandaram “gratidão”.'], 'Vai sair na página 14, com a sua foto na chuva.'),
  M(() => V.br(), '🦜', 'O periquito do realejo', a => `Na praça, o periquito do realejo tirou um papelzinho para você: “${a} depende de uma decisão sua”. O dono do realejo jura que o periquito nunca tinha hesitado tanto antes de escolher.`,
    ['Pedir outro papelzinho', 'O segundo papelzinho dizia: “Você já pediu um”.'], 'O periquito fechou o assunto.'),
  M(G => escola(G) && pes(V.amigo()), '🥪', 'Quatro minutos de recreio', (a, p) => `${F(p)} inventou a regra: quem não disser a meta de ${a} até o sinal paga o lanche da turma. Faltam quatro minutos, e a turma tem fome.`,
    ['Pagar o lanche', 'Você pagou o lanche. Descobriu que a turma era maior do que parecia.'], 'O sinal tocou logo depois.'),
  M(G => entre(G, 10, 24) && pes(V.pai()), '📻', 'Rádio desligado', a => `No meio do caminho, seu pai desligou o rádio, coisa que ele só faz para ultrapassar ou para falar sério. A pista estava livre. “E ${a}, já pensou?”`,
    ['Ligar o rádio de volta', 'Você ligou o rádio de volta. Ele deixou, e aumentou quando chegou o refrão.'], 'Ele ligou o rádio de volta, satisfeito.'),
  M(() => true, '🕯️', 'A virada no escuro', a => `Faltou luz às onze e quarenta. A rua fez a contagem no grito, cada casa com o seu relógio, e o ano virou três vezes. Na segunda, você prometeu uma coisa.`,
    ['Fingir que foi na terceira', 'Na terceira virada ninguém prometeu nada, só gritou. Você ficou com essa.'], 'Vale a promessa da segunda virada.'),
  M(G => id(G) >= 20 && !V.par(), '🍞', 'Pijama e rabanada', a => `Você passou a virada de pijama, com um prato de rabanada e nenhuma culpa. Lá pela quinta rabanada, veio uma ideia para ${a}.`,
    ['Comer a sexta', 'A sexta rabanada levou a ideia embora. Foi uma troca justa.'], 'A sexta rabanada ficou para depois.'),
  M(G => id(G) >= 25 && !!V.prof(), '🚌', 'Primeira segunda do ano', (a, p, G) => `Primeira segunda-feira de ${a}. No ônibus, cinquenta pessoas com a mesma cara de quem prometeu alguma coisa. Um homem dorme com um livro novo aberto na página 3. Falta você: o que ${B.g('um', 'uma')} ${V.prof()} promete?`,
    ['Dormir também', 'Você dormiu e passou do ponto. O homem do livro também.'], 'Decidido entre dois pontos.'),
  M(() => V.br(), '🌊', 'A sétima onda', 'Na virada, você pulou seis ondas. A sétima não veio. O mar ficou liso, esperando você decidir para que era a última.',
    ['Voltar para a areia', 'Você voltou para a areia, e a sétima molhou o seu pé pelas costas.'], 'A sétima onda veio logo em seguida.'),
  M(() => true, '🛒', 'Leite, sabão e mudar de vida', a => `No verso de uma nota de mercado de ${a - 1}, com a sua letra: “1. leite, 2. mudar de vida, 3. sabão”. O leite e o sabão estão riscados.`,
    ['Comprar mais leite', 'Você comprou leite. O item 2 continua na lista, bem conservado.'], 'O item 2 agora tem data.'),
  M(() => true, '⏱️', 'Cinco minutos adiantado', a => `O relógio da cozinha anda cinco minutos adiantado. Durante cinco minutos, só a sua cozinha estava em ${a}. Deu para pensar com calma.`,
    ['Acertar o relógio', 'Você acertou o relógio, voltou para o ano velho e viu tudo de novo, agora com os outros.'], 'Decidida com cinco minutos de vantagem.'),
  M(() => true, '🥖', 'A única padaria aberta', a => `Só uma padaria abriu no dia 1º, e a cidade inteira está na fila. Para passar o tempo, cada um foi dizendo o que quer de ${a}. A moça da sua frente disse “coragem”. Agora é você.`,
    ['“Seis pãezinhos”', 'A fila riu. A moça da coragem riu mais alto.'], 'Dito em voz alta, com testemunhas e cheiro de pão.'),
  M(() => true, '🥠', 'Biscoito sem sorte', 'O biscoito da sorte veio sem papelzinho. O garçom olhou dentro, olhou para você e trouxe uma caneta.',
    ['Comer o biscoito', 'Estava bom. O papelzinho em branco, você guardou.'], 'A sorte, desta vez, tem a sua letra.'),
  M(G => id(G) >= 12, '📡', 'Você está no ar', a => `O locutor da rádio abriu o telefone: “o que você vai fazer em ${a}?”. Você ligou por brincadeira. Atenderam. Você está no ar.`,
    ['Pedir uma música', 'Você pediu uma música. Tocaram outra, e era melhor.'], 'A cidade inteira ouviu, no meio de um comercial de colchão.'),
  M(G => id(G) >= 15, '🧥', 'Um espaço no armário', 'Você passou o dia 2 arrumando o armário. Saíram três sacos, um casaco que não é seu e um espaço vazio bem no meio. Dá vontade de pôr alguma coisa nova ali.',
    ['Deixar o espaço', 'O espaço durou até a primeira promoção de fevereiro.'], 'O casaco, ninguém veio buscar.'),
  M(() => true, '⛅', 'Instável, com abertura de sol', a => `A moça do tempo disse que ${a} vai ser “instável, com abertura de sol à tarde”. Você achou a descrição bastante pessoal.`,
    ['Levar o guarda-chuva', 'Você levou o guarda-chuva o ano todo. Quase não choveu.'], 'Sujeito a pancadas isoladas.'),
  M(() => true, '🌱', 'Uma muda sem etiqueta', a => `O posto de gasolina deu de brinde uma muda sem etiqueta. “Pode ser limão, pode ser mato”, disse o frentista. Você plantou no primeiro dia de ${a} e prometeu uma coisa a ela.`,
    ['Prometer só água', 'Era mato. Muito bonito, por sinal.'], 'A muda ouviu. Era limão.'),
  M(() => true, '📷', 'A foto tremida', a => `A melhor foto da virada saiu tremida: você de olho fechado, apontando para alguma coisa fora do quadro. Ninguém lembra o que era. Podia ser ${a}.`,
    ['Apagar a foto', 'Você foi apagar e não teve coragem. Virou foto de perfil.'], 'Na foto, você continua apontando.'),
  M(G => id(G) >= 30 && G.npcs.some(p => p && !p.alive && ['mae', 'pai', 'avo', 'conjuge'].includes(p.rel) && saudoso(G, p)) && { p: B.pick(G.npcs.filter(p => p && !p.alive && ['mae', 'pai', 'avo', 'conjuge'].includes(p.rel) && saudoso(G, p))) }, '🍽️', 'O lugar na mesa', (a, p) => `Na ceia, alguém contou os pratos e pôs um a mais, por hábito. Era o lugar ${V.de(p)}. Ficou posto. ${p.g === 'f' ? 'Ela' : 'Ele'} sempre perguntava a mesma coisa à meia-noite: “e este ano, vai fazer o quê?”.`,
    (a, p) => ['Responder “o de sempre”', `Era o que você respondia, e era o que fazia ${p.g === 'f' ? 'ela' : 'ele'} rir.`], 'Dito em voz baixa, à meia-noite.')
], { outro: 0.6, cede: [2, 0.6] });

// ======================================================================
// RETROSPECTIVA DA DÉCADA
// ======================================================================
// o que motivou a conta dos últimos dez anos; os números e os momentos continuam os mesmos embaixo
const R = (a, b, i, t, x, bt, q) => ({ q: G => { if (!entre(G, a, b)) return null; if (!q) return V.livre() ? {} : null; const r = q(G); return r ? (r === true ? {} : r) : null; }, f: (def, c, G) => {
  const v = z => (typeof z === 'function' ? z(G, c.p) : z), dec = String(def.title || '').replace(/^Retrospectiva: /, '');
  return { icon: i, title: v(t), html: `<div class="cf-ab">${B.esc(v(x))}</div><div class="cf-dec">${B.esc(B.cap(dec))}, em resumo</div>${def.html}`, choices: [Object.assign({}, def.choices[0], { t: v(bt) })] };
} });
const L1 = q => G => (V.livre() ? q(G) : null);
CF.troca('retro', d => /^Retrospectiva: /.test(d.title || '') && !!d.html, [
  R(10, 10, '📏', 'O batente da porta', 'A marca da sua altura no batente da porta subiu dez vezes. A primeira mal passa do rodapé. A última foi feita hoje, com você na ponta do pé e todo mundo fingindo que não viu.', 'Descer da ponta do pé'),
  R(10, 10, '🎂', 'Dez velas', (G, p) => `${NN(p)} foi contando a sua vida enquanto acendia as velas. Dez anos couberam em dez fósforos, e ainda deu tempo de reclamar do vento.`, 'Soprar', L1(() => pes(V.resp()))),
  R(10, 10, '🦷', 'A caixinha', 'Você achou no armário uma caixinha com o seu nome: uma pulseira de maternidade, um chumaço de cabelo e três dentes de leite. É um pouco nojento e muito seu.', 'Fechar a caixinha'),
  R(10, 10, '👕', 'A pilha de doação', 'Foram separar as roupas que não servem mais e a pilha ficou maior do que você. Cada camiseta tem uma mancha, e cada mancha tem uma história que só você sabe contar direito.', 'Guardar só uma'),
  R(20, 20, '📦', 'Esvaziando o quarto', 'Você tirou os pôsteres da parede. Embaixo deles, a tinta ainda tem a cor antiga, em quadrados perfeitos. Dava para adivinhar a sua adolescência só pelas marcas.', 'Pintar a parede'),
  R(20, 20, '📓', 'O caderno do último ano', 'Você abriu um caderno velho da escola. Matéria até a página 12. Dali em diante, letras de música, um placar de jogo da velha e o nome de alguém escrito onze vezes.', 'Rasgar a página do nome'),
  R(20, 50, '🪪', 'Foto de documento', 'Você foi renovar a identidade. A foto velha e a nova ficaram lado a lado no balcão, e o atendente olhou para as duas, depois para você, depois para as duas de novo.', 'Assinar embaixo'),
  R(30, 30, '📋', 'O que eu teria aos 30', 'Você achou uma lista feita aos 15: “Coisas que vou ter aos 30”. Tem um helicóptero no item 2. O resto dava para discutir.', 'Riscar o helicóptero'),
  R(30, 60, '📻', 'Clássicos da madrugada', 'Tocou no rádio uma música da sua juventude. O locutor chamou de “clássico”. Você aumentou o volume para não ouvir o resto da frase.', 'Cantar o refrão'),
  R(30, 80, '🎂', 'O bolo errado', G => `A padaria errou o número no bolo: escreveu ${G.me.age - 10}. Ninguém corrigiu. Você olhou para aquele ${G.me.age - 10} de glacê e pensou no que faria com os dez anos de troco.`, 'Comer o zero'),
  R(30, 90, '📇', 'De A a Z', 'Celular novo, contatos velhos. Você foi passando um por um, de A a Z. Tem gente que você ligaria agora, gente que mudou de número e um “Paulo Geladeira” que consertou alguma coisa em outra vida.', 'Salvar o Paulo Geladeira'),
  R(30, 70, '🧾', 'A pasta dos recibos', 'Você abriu a pasta do imposto. Dez anos de recibo na mesma pasta sanfonada. Dá para contar a década inteira por ali: o ano do dentista, o ano da mudança, o ano em que você não guardou nada.', 'Fechar a sanfona'),
  R(40, 90, '🩺', 'Médico novo, ficha nova', '“Me conta dos últimos dez anos”, pediu o médico novo, com a caneta pronta e a sala de espera lotada. Você respirou fundo e começou pelo começo.', '“E o senhor, doutor?”'),
  R(20, 90, '💡', 'Sem luz', 'Faltou luz no bairro inteiro. Sem tela nenhuma por perto, você deitou no chão da sala, onde é mais fresco, e fez a conta da década de cabeça.', 'A luz voltou'),
  R(20, 80, '🛣️', 'Quatro horas de estrada', 'Quatro horas de estrada, e o rádio perdeu o sinal na primeira. Sobrou a janela. Lá pelo segundo posto, você já estava repassando os últimos dez anos por ordem de arrependimento.', 'Parar para um café'),
  R(20, 90, '💞', 'Slides', (G, p) => `${F(p)} passou a semana escondendo o computador e, no seu aniversário, ligou na TV: dez anos em fotos, com música. Metade delas é do seu nariz, de baixo para cima.`, 'Pedir para passar de novo', L1(() => pes(V.par()))),
  R(20, 90, '🐾', 'Em cima do álbum', (G, p) => `Você abriu o álbum no chão e ${F(p)} deitou bem em cima. Foi preciso ver a década pelas beiradas, virando a página devagar para não acordar.`, 'Esperar acordar', L1(() => pes(V.bicho(PETZ)))),
  R(30, 90, '🥊', 'Mensagem de dez em dez anos', (G, p) => `${F(p)} mandou uma mensagem só: “dez anos, hein? tá ganhando ou perdendo?”. Você abriu a calculadora antes de responder.`, 'Responder “empate”', L1(() => pes(V.rival()))),
  R(30, 80, '👀', '“Quem é essa pessoa?”', (G, p) => `${NN(p)} achou uma foto sua de dez anos atrás e perguntou, com sinceridade: “quem é?”. Você explicou. ${F(p)} olhou para a foto, olhou para você e disse “ah”.`, 'Guardar a foto', L1(() => pes(V.filho(5, 17)))),
  R(20, 70, '🏷️', 'O armário do trabalho', () => `Limpando o seu armário do trabalho, você achou um crachá antigo, duas canetas que não são suas e um bilhete que diz “não esquecer!!!”, sem dizer do quê. Dez anos cabem no armário de ${B.g('um', 'uma')} ${V.prof() || B.g('funcionário', 'funcionária')}.`, 'Devolver as canetas', L1(G => entre(G, 20, 70) && !!V.prof())),
  R(40, 90, '🎙️', 'Gravando', (G, p) => `${NN(p)} encostou o celular na mesa, apertou um botão e pediu: “conta tudo de ${G.year - 10} para cá, mas só a parte boa”. Você perguntou quanto de memória tinha o aparelho.`, 'Contar também a ruim', L1(() => pes(V.neto(8, 25)))),
  R(60, 60, '🚶', 'Fila preferencial', 'Na sua estreia na fila preferencial, a moça do caixa pediu um documento para conferir. Foi o melhor elogio da década, e você contou para todo mundo até o jantar.', 'Mostrar o documento'),
  R(60, 100, '🪑', 'O banco de sempre', 'Tem um banco na praça que já é seu, por uso. Você sentou, abriu o saco de pipoca e deixou os últimos dez anos passarem na calçada, um pouco fora de ordem.', 'Oferecer pipoca'),
  R(70, 100, '🗄️', 'Atrás do armário', 'Tiraram o armário do lugar pela primeira vez em muito tempo. Atrás dele: uma moeda que não vale mais, uma carta de baralho, um retrato três por quatro. Você sentou na cama com os três na mão.', 'Pôr de volta atrás do armário'),
  R(80, 100, '💊', 'A caixinha dos sete dias', 'A caixinha de remédios tem sete tampas, uma para cada dia. Você fez a conta: foram mais de quinhentas caixinhas nesta década. Em algumas delas a semana foi muito boa.', 'Abrir a de hoje'),
  R(50, 90, '👞', 'O sapateiro', 'O sapateiro devolveu o seu par preferido com a quarta sola. “O couro é o mesmo”, avisou ele. Você saiu andando e pensou que com você tinha sido mais ou menos assim.', 'Andar mais um pouco'),
  R(30, 90, '🛋️', 'O sofá vai embora', 'Vieram buscar o sofá velho. Debaixo das almofadas tinha dez anos: moedas, um grampo, uma tampa de caneta e o controle remoto dado como perdido. Você sentou no chão, no lugar do sofá.', 'Testar o controle'),
  R(20, 100, '🌳', 'A árvore da calçada', 'A árvore da calçada foi plantada há dez anos, do tamanho de um cabo de vassoura. Hoje já levanta o cimento. Você parou embaixo, na sombra, e fez a sua conta.', 'Aproveitar a sombra'),
  R(20, 70, '📝', 'Em até 300 caracteres', 'Um formulário pediu: “resuma os seus últimos dez anos em até 300 caracteres”. Você escreveu, apagou, escreveu de novo. Sobraram 140 e faltou quase tudo.', 'Enviar assim mesmo'),
  R(20, 100, '💈', 'Corte por corte', 'Quem corta o seu cabelo há dez anos parou com a tesoura no ar e contou a sua década inteira, corte por corte. Sabia de mais coisas do que você.', 'Só aparar as pontas'),
  R(20, 90, '🔋', 'O celular da gaveta', 'Você achou um celular antigo na gaveta e pôs para carregar. Ele ligou. As fotos param num almoço de dez anos atrás, e todo mundo na mesa está olhando para você.', 'Carregar mais um pouco'),
  R(20, 90, '🧱', 'Riscos na parede', 'Aqui dentro, ano se conta em risco na parede. Você passou o dedo pelos seus e foi além deles, até dez anos atrás, quando a parede era outra.', 'Fazer mais um risco', G => !!G.prison),
  R(20, 90, '🌍', 'Um ponto azul', 'Pela janela, a Terra é um ponto azul, do tamanho de um grão de arroz. Os últimos dez anos aconteceram quase todos ali.', 'Tampar a Terra com o dedo', () => B.away()),
  R(20, 90, '🧳', 'A mala em cima do armário', 'A mala com que você chegou neste país continua em cima do armário. Você desceu a mala para tirar o pó e ela ainda tinha, no bolso de fora, uma moeda de lá.', 'Guardar a moeda', L1(G => { const T = B.sys.travel; return !!(T && T.abroad && T.abroad(G)); }))
]);

if (B.css) B.css('.cf-ab{text-align:left;font-size:16px;line-height:1.45;margin-bottom:12px}.cf-dec{text-align:left;font-weight:800;margin-bottom:2px}');

// ======================================================================
// SEU GRANDE SONHO (14 anos) E O SONHO QUE MUDA
// ======================================================================
const S = (q, i, t, x, o, fim) => ({ q: G => (V.livre() ? q(G) : null), f: (def, c, G) => {
  const v = z => (typeof z === 'function' ? z(G, c.p) : z), k = def.choices.length - 1, ult = def.choices[k];
  return { icon: i, title: v(t), text: v(x), choices: def.choices.slice(0, k).map(h => Object.assign({}, h, { fx: () => { const r = h.fx(); if (r && r.t && fim) r.t = r.t.replace('Vá atrás!', () => v(fim)); return r; } })).concat([Object.assign({}, ult, { t: o[0], fx: () => { ult.fx(); return v(o[1]); } })]) };
} });
CF.troca('sonho', d => d.title === 'Seu grande sonho', [
  S(() => true, '🌠', 'Três segundos', 'Passou uma estrela cadente. Você tinha três segundos para pedir e gastou os três procurando a palavra certa. Dizem que atrasado também vale. Qual era o pedido?', ['Pedir outra estrela', 'Você ficou olhando para cima até o pescoço doer. Não passou outra. Tudo bem não saber ainda.'], 'Você pediu a uma estrela cadente, com atraso.'),
  S(G => escola(G), '📄', 'Os papéis da professora', 'A professora pediu que cada um escrevesse num papel o que quer da vida. Vai guardar todos. “Até quando?”, perguntou alguém. “Até eu me aposentar”, disse ela, e passou recolhendo.', ['Entregar em branco', 'Ela dobrou o seu papel em branco com o mesmo cuidado dos outros. “Esse também é uma resposta.”'], 'Ficou num papel guardado com a professora, até ela se aposentar.'),
  S(() => pes(V.amigo(12)), '🌃', 'Onze da noite, na calçada', (G, p) => `Você e ${F(p)}, sentados na calçada, com um pacote de biscoito e nada para fazer. ${F(p)} contou uma coisa que quer muito e nunca disse a ninguém. Depois ficou esperando a sua.`.replace('sentados', B.gpar(p, 'sentados', 'sentadas')), ['“Ainda não sei”', 'O silêncio durou meio pacote de biscoito. Ninguém achou ruim.'], (G, p) => `${F(p)} não riu. Disse “dá, sim”, de boca cheia.`),
  S(() => pes(V.avo()), '☕', 'Pergunta de café', (G, p) => `${NN(p)} encheu a sua xícara de café com leite e perguntou o que você quer da vida. Não foi por educação: puxou a cadeira e sentou.`, ['Perguntar de volta', 'Você perguntou de volta. A resposta levou a tarde toda e tinha um navio no meio.'], (G, p) => `${F(p)} disse que tinha certeza, desde que você era deste tamanho.`),
  S(() => pes(V.resp()), '🚪', 'A conversa do outro lado da porta', (G, p) => `Você ouviu ${N(p)} dizer ao telefone: “não sei o que vai ser, mas vai ser alguma coisa boa”. Falava de você. Deitad${B.o()}, com a luz apagada, você tentou descobrir que coisa era essa.`, ['Dormir sem descobrir', 'Você dormiu sem descobrir. De manhã o café já estava na mesa.'], 'Agora só falta contar em casa.'),
  S(() => true, '🧃', 'O teste da revista', 'Um teste de revista prometia revelar o seu maior sonho em doze perguntas. Deu “golfinho”. Você amassou a revista e resolveu responder por conta própria.', ['Aceitar o golfinho', 'Você aceitou o golfinho, por enquanto. É um bicho inteligente.'], 'O teste da revista tinha dado “golfinho”.')
]);
CF.troca('sonho2', d => d.title === 'Um novo sonho?', [
  S(() => true, '🌠', 'Um novo sonho?', 'Você anda pensando no que realmente quer da vida. Qual é o seu sonho agora?', ['Manter o sonho atual', 'Você decidiu seguir firme no seu sonho.'], 'Vá atrás!'),
  S(G => id(G) >= 16, '🌇', 'Domingo, seis da tarde', 'Domingo, seis da tarde, a hora em que a semana inteira pesa antes de começar. Você se pegou pensando se ainda quer a mesma coisa que queria.', ['Quero, sim', 'Você ainda queria. A segunda-feira chegou do mesmo jeito, mas encontrou você de melhor humor.'], 'Segunda-feira começa outra coisa.'),
  S(G => id(G) >= 18, '🚕', '“E o que você queria ser?”', 'O motorista perguntou o que você queria ser quando era criança. Depois perguntou o que você quer agora. O trajeto tinha quarenta minutos e o trânsito parou bem na segunda pergunta.', ['A mesma coisa', '“Então tá na direção certa”, disse o motorista, e errou a saída.'], 'O motorista da corrida foi o primeiro a saber e errou a saída.'),
  S(G => id(G) >= 22 && pes(V.filho(4, 10)), '🧸', '“Quando você crescer”', (G, p) => `“${B.g('Pai', 'Mãe')}, quando você crescer, vai ser o quê?”, perguntou ${N(p)}. Você riu. ${F(p)} não riu, e continuou esperando.`, ['O que já combinei comigo', 'Você explicou. A resposta foi um “tá” muito sério, seguido de um pedido de água.'], (G, p) => `${F(p)} achou razoável.`),
  S(G => id(G) >= 18 && pes(V.par()), '🌙', 'Duas da manhã', (G, p) => `${F(p)} acordou às duas da manhã e perguntou, no escuro: “você ainda quer aquilo?”. Demorou até você entender que falava do seu sonho. Demorou mais até você ter uma resposta.`, ['“Quero”', (G, p) => `“Quero”, você disse. ${F(p)} já tinha dormido de novo.`], (G, p) => `${F(p)} disse “eu ajudo” e puxou a coberta inteira.`),
  S(G => id(G) >= 18, '🪑', 'Sala de espera', G => `A sala de espera do dentista só tinha uma revista, de ${G.year - 11}. No meio, um questionário: “O que você quer da vida?”. Alguém já tinha respondido a lápis, com letra de criança e muita certeza.`, ['Assinar embaixo do que já queria', 'Você confirmou o que já queria e deixou a revista para o próximo.'], 'Está escrito a lápis na revista do dentista.'),
  S(G => id(G) >= 60, '⏳', 'Tempo de sobra', 'Você acordou às cinco, como sempre, e não tinha nada para fazer até as nove. Quatro horas por dia, todo dia. Dá para querer muita coisa em quatro horas.', ['Querer a mesma de antes', 'A mesma de antes ainda servia. Só precisava de alguém com quatro horas por dia.'], 'Amanhã, às cinco, você começa.'),
  S(G => entre(G, 25, 68) && !!V.prof(), '🛗', 'Parou no quarto andar', () => `O elevador de um prédio comercial parou entre o quarto e o quinto andar, com você dentro, por cinquenta minutos. Dá tempo de um${B.g('', 'a')} ${V.prof()} rever a vida inteira e ainda ler a plaquinha da capacidade máxima.`, ['Continuar com o mesmo plano', 'Quando a porta abriu, o plano era o mesmo. O elevador é que foi trocado.'], 'Você decidiu num elevador parado, em cinquenta minutos.')
]);

// ======================================================================
// O FIM DA ESCOLA ("E agora?")
// ======================================================================
const E = (q, i, t, x, sab) => ({ q: G => (V.livre() ? q(G) : null), f: (def, c, G) => {
  const v = z => (typeof z === 'function' ? z(G, c.p) : z), k = def.choices.length - 1, u = def.choices[k];
  return { icon: i, title: v(t), text: v(x), choices: def.choices.slice(0, k).concat([Object.assign({}, u, { fx: () => { u.fx(); return v(sab); } })]) };
} });
CF.troca('pos', d => d.title === 'E agora?' && !d.feito && Array.isArray(d.choices) && d.choices.length === 4, [
  E(() => pes(V.mae()), '🗞️', 'Em cima da mesa da cozinha', 'Sua mãe deixou na mesa da cozinha, sem comentar nada, um folheto de faculdade, um de curso técnico e a página de empregos do jornal. Depois foi regar as plantas, bem devagar.', 'Você deixou os três folhetos na mesa e foi dormir. Sua mãe parou de regar as plantas, que já boiavam.'),
  E(G => id(G) <= 21, '🥳', 'A mesma pergunta, onze vezes', 'Na festa de formatura, onze parentes fizeram a mesma pergunta em quarenta minutos. O décimo segundo está vindo na sua direção com um pratinho na mão. Melhor ter uma resposta.', '“Vou descansar um ano”, você disse. O tio do pratinho disse que também queria e ficou para o segundo bolo.'),
  E(G => id(G) <= 19 && !G.job && !(G.career && (G.career.special || G.career.music || G.career.act || G.career.fb)), '⏰', 'Segunda-feira, seis e meia', 'O despertador tocou às seis e meia, por costume. Você já estava com a mochila na mão quando lembrou: acabou a escola. Ficou em pé no meio do quarto, sem lugar nenhum para ir.', 'Você largou a mochila, desligou o despertador e voltou a dormir. Pretende repetir por um ano.'),
  E(() => pes(V.amigo(15)), '🛑', 'No portão, pela última vez', (G, p) => `${F(p)} já decidiu tudo: contou no portão da escola, em dois minutos, com data e endereço. “E você?” O porteiro parou de varrer para ouvir.`, G => `Você disse que ia tirar um ano para pensar. O porteiro concordou com a cabeça: ele tirou um em ${G.year - 31}.`),
  E(() => true, '🎫', 'Meia-entrada', 'A carteirinha de estudante venceu ontem. O cobrador olhou a data, devolveu e cobrou a passagem inteira, sem maldade. A vida adulta custa o dobro. O que você vai fazer?', 'Você decidiu dar um tempo. A pé, que é de graça.'),
  E(() => true, '🧽', 'O nome na carteira', 'Antes de ir embora, você passou na sua carteira. Tinha o seu nome riscado no canto e, embaixo, o de quem sentou ali antes. No ano que vem alguém vai riscar embaixo do seu. E você, vai estar onde?', 'Em lugar nenhum, por um ano. Você saiu da escola sem pressa e sem mochila.')
]);

// ======================================================================
// ZAPZAP URGENTE: título próprio para cada um e outras urgências
// ======================================================================
const Z = B.sys.zap, U = Z && Z.URG;
if (U) {
  const T = ['“ME LIGA AGORA”', 'Em letras maiúsculas', 'Vinte e sete mensagens', 'Um minutinho', 'Digitando...', '“Precisamos conversar”', 'REPASSEM!!!', '“Só avisando”', '“Quando puder”', 'Aviso do condomínio', '147 mensagens novas', 'Você viu isso???'];
  U.forEach((u, i) => { if (!T[i]) return; const m = u.mk; u.mk = function () { const d = m.apply(this, arguments); return d && Object.assign({ title: T[i], dx: { 0: 'O “me liga agora” da sua mãe', 1: 'O “urgente” do seu pai', 7: 'O aviso de que a mãe estava brava', 8: 'Um “me liga quando puder”', 11: 'O link que a sua mãe mandou' }[i] }, d); }; });
  const fam = s => s.c.fam && !s.c.fam.left, trab = s => s.c.trab && !s.c.trab.off;
  const novo = (ok, mk) => U.push({ ok: s => !!ok(s, B.G), mk: s => mk(s, B.G) });
  novo((s, G) => id(G) >= 14, () => ({ title: 'Número desconhecido', text: `Um número que você não tem: “oi, sumid${B.o()}!! lembra de mim?”. Na foto de perfil, um cachorro de óculos.`, choices: [
    { t: 'Perguntar quem é', fx: () => { B.stat('hap', -1); return CF.fp('cf_num' + (B.G.me.age < 22 ? 'j' : ''), ['“Nossa. Deixa pra lá.” Você passou a semana olhando para cachorros de óculos.', 'Era engano. A pessoa pediu desculpa e perguntou como você estava mesmo assim. Conversaram dez minutos.', B.G.me.age < 22 ? 'Era alguém da excursão da escola de três anos atrás. Lembrava do seu nome, do seu lanche e do seu enjoo.' : 'Era a corretora de um imóvel que você visitou uma vez. Ela lembra do seu nome, do seu sapato e da sua renda.']); } },
    { t: 'Fingir que lembra', fx: () => { B.stat('hap', 2); return CF.fp('cf_num2', ['Você combinou um café com alguém que não sabe quem é. O café foi ótimo. Continua sem saber.', '“Claro que lembro!” Você foi convidad' + B.o() + ' para um batizado. Já mandaram a lista de presentes.', 'Você falou em “aqueles tempos” por uma hora. A pessoa chorou. Você também, um pouco.']); } }] }));
  novo((s, G) => id(G) >= 18 && B.friends().length > 1, (s, G) => { const p = B.pick(B.friends()); return { title: 'CHURRASCO DIA 14 🔥', text: `${F(p)} adicionou você ao grupo “CHURRASCO DIA 14 🔥”. São 63 mensagens. Hoje é dia 15.`, choices: [
    { t: 'Perguntar se sobrou alguma coisa', fx: () => { B.bond(p, 3); B.stat('hap', 2); return `Sobrou meio saco de carvão e pão de alho. ${F(p)} levou os dois na sua casa, com vergonha, e vocês acenderam o carvão.`; } },
    { t: 'Sair do grupo sem falar nada', fx: () => { B.bond(p, -3); return `“${G.me.first} saiu.” ${F(p)} só percebeu no dia 14 do mês seguinte.`; } }] }; });
  novo((s, G) => id(G) >= 20 && V.livre(), () => ({ title: 'Foto da sua janela', text: 'A vizinha da frente mandou uma foto da sua janela, aberta, e da nuvem preta que vinha chegando. Sem texto. Só as duas coisas na mesma foto.', choices: [
    { t: 'Correr para casa 🏃', fx: () => { B.stat('hea', 1); return CF.fp('cf_jan', ['Você chegou junto com o primeiro pingo e fechou a janela. A vizinha bateu palma do outro lado da rua.', 'Você chegou encharcad' + B.o() + '. O sofá, também. Vocês secaram perto do mesmo ventilador.', 'Quando você chegou, a chuva tinha ido para outro bairro. A vizinha pediu desculpa em nome da nuvem.']); } },
    { t: 'Agradecer e deixar chover', fx: () => { B.stat('hap', -1); return 'Choveu em cima do tapete. A vizinha mandou uma segunda foto, agora do tapete.'; } }] }));
  novo((s, G) => id(G) >= 14 && (V.par() || V.amigo(12)), () => { const p = V.par() || V.amigo(12); return { title: 'Esta mensagem foi apagada', text: `${F(p)} mandou e apagou quatro mensagens seguidas. Depois escreveu: “oi”.`, choices: [
    { t: 'Fingir que não viu nada', fx: () => { B.bond(p, 1); return CF.fp('cf_apag', [`Você respondeu “oi”. ${F(p)} respondeu “tudo bem?”. As quatro mensagens nunca foram citadas, e estão lá até hoje.`, `“Oi!”, você respondeu. No aniversário descobriu: eram as quatro opções do seu presente.`]); } },
    { t: '“O que você apagou?”', fx: () => { B.bond(p, B.chance(0.5) ? 2 : -1); return CF.fp('cf_apag2', ['Era o mesmo erro de digitação, quatro vezes. A pessoa preferia que você imaginasse coisa pior.', 'Era uma foto do próprio pé, tirada sem querer. Quatro vezes, em ângulos diferentes.', '“Nada.” Você passou a noite montando teorias. A mais simples envolvia três pessoas e um barco.']); } }] }; });
  novo((s, G) => id(G) >= 14 && id(G) <= 70 && fam(s) && V.mae() && B.npcs(['irmao', 'tio', 'avo']).length, () => { const p = V.mae(); return { title: 'Mensagem trocada', text: `Sua mãe mandou no seu privado: “não conta pr${B.g('o', 'a')} ${B.G.me.first}, mas o bolo é de coco”.`, choices: [
    { t: 'Responder “pode deixar”', fx: () => { B.bond(p, 3); B.stat('hap', 3); return 'Você guardou segredo de você. No dia da festa fez uma cara de surpresa tão boa que ela chorou. O bolo era de coco.'; } },
    { t: '“Mãe, sou eu”', fx: () => { B.bond(p, 1); return 'Ela apagou a mensagem, mandou uma foto de flor e disse que não haveria bolo nenhum. Houve. Trocou para chocolate, só pela discussão.'; } }] }; });
  novo((s, G) => id(G) >= 19 && B.npcs(['ex', 'excon']).some(p => !p.away && p.age >= 18), () => { const p = B.pick(B.npcs(['ex', 'excon']).filter(x => !x.away && x.age >= 18)); return { title: 'Duas e treze da manhã', dx: 'Mensagem de madrugada', text: `${F(p)}, às 2h13: “tá acordad${B.o()}?”.`, choices: [
    { t: 'Responder “tô”', fx: () => { B.bond(p, 5); return CF.fp('cf_ex', [`${F(p)} queria a receita daquele macarrão. Você mandou. Às 3h40 chegou uma foto do prato: ficou melhor que o seu.`, `${F(p)} tinha achado um casaco seu e perguntou se devolvia. Vocês combinaram um lugar, um dia, e esqueceram ${B.gpar(p, 'os dois', 'as duas')}.`, `A conversa foi até as quatro. De manhã, relendo, nenhuma frase ficava em pé. Mas foi boa.`]); } },
    { t: 'Responder só de manhã', fx: () => { B.stat('hap', 1); return `Às nove você mandou “bom dia, dormi”. ${F(p)} respondeu “foi engano”. Todo mundo saiu ganhando.`; } }] }; });
  novo((s, G) => trab(s) && B.npcs('chefe').length && !!V.prof(), () => { const p = B.npcs('chefe')[0]; return { title: 'Áudio de seis minutos', text: `Domingo, hora do almoço. ${F(p)}, da firma, mandou um áudio de 6 minutos e 12 segundos. Embaixo, escreveu: “rapidinho”.`, choices: [
    { t: 'Ouvir em velocidade 2x', fx: () => { B.stat('hap', -1); return CF.fp('cf_aud', [`Em 2x, ${F(p)} parecia um esquilo pedindo um relatório. Você riu até a sobremesa e fez o relatório na segunda.`, 'Cinco minutos eram barulho de panela. O recado era “esquece, já achei”.', `Era um elogio, no meio, entre duas cobranças. Você ouviu de novo só essa parte, em velocidade normal.`]); } },
    { t: 'Ouvir na segunda', fx: () => { B.bond(p, -2); B.stat('hap', 2); return `Na segunda, ${F(p)} já tinha mandado outro áudio, de 7 minutos, resumindo o primeiro.`; } }] }; });
  novo((s, G) => id(G) >= 18 && V.livre(), () => ({ title: '“Estou no portão”', text: 'Um entregador: “oi, tô no portão, é o pedido de 6 esfihas e 1 guaraná”. Você não pediu nada.', choices: [
    { t: 'Ajudar a achar o dono', fx: () => { B.stat('karma', 3); return CF.fp('cf_ent', ['Era do 14, e você mora no 41. O dono das esfihas agradeceu com uma esfiha. Todo mundo comeu.', 'Vocês rodaram a rua a pé por vinte minutos, tocando campainha. O pedido era de outra cidade.', 'Era da sua vizinha, que estava no banho. Ela atendeu a porta de toalha na cabeça e pediu segredo para o marido, que está de dieta.']); } },
    { t: 'Descer com fome e cara de pau', fx: () => { B.stat('karma', -4); B.stat('hap', 2); return 'Você desceu, assinou qualquer coisa e comeu as seis. A culpa chegou junto com o guaraná.'; } }] }));
  novo((s, G) => id(G) >= 18 && V.livre(), () => ({ title: 'Digite 1 para confirmar', text: '“Olá! 😊 Sua consulta é AMANHÃ, às 7h. Digite 1 para confirmar ou 2 para remarcar.” Você não lembra de ter marcado consulta nenhuma, nem de quê.', choices: [
    { t: 'Digitar 1', fx: () => { B.stat('hea', 2); return CF.fp('cf_dig', ['Você foi. Era o dentista, e você tinha mesmo marcado, seis meses atrás, num dia de coragem.', 'Você foi. Era a consulta de outra pessoa com o seu nome. O médico aproveitou e mediu a sua pressão.', 'Você foi, às sete em ponto. A clínica abre às oito. O robô ainda não foi informado.']); } },
    { t: 'Digitar 3', fx: () => { B.stat('hap', 2); return '“Não entendi. Digite 1 ou 2.” Você digitou 3 de novo. O robô ficou quieto por uma hora e respondeu: “ok”.'; } }] }));
  novo((s, G) => V.filho(9, 17), () => { const p = V.filho(9, 17); return { title: '“Tem problema se...”', text: `${NN(p)}: “${B.g('pai', 'mãe')}, tem problema se a cozinha estiver com um pouco de fumaça?”. Você está a quarenta minutos de casa.`, choices: [
    { t: 'Ligar na mesma hora 🚨', fx: () => { B.bond(p, 2); B.stat('hap', -1); return CF.fp('cf_fum', [`Era pipoca. “Era” é a palavra. ${F(p)} abriu a janela e pediu para não contar para a panela.`, `${F(p)} estava fazendo um bolo surpresa para você. A surpresa funcionou em todos os sentidos.`, 'A fumaça era da torradeira. A torrada foi enterrada num vaso, com honras.']); } },
    { t: 'Responder “quanto é um pouco?”', fx: () => { B.stat('hap', 1); B.bond(p, 1); return `${F(p)} pensou e respondeu: “dá pra ver a geladeira”. Você achou que estava sob controle. Quase estava.`; } }] }; });
  novo((s, G) => V.neto(8, 20), () => { const p = V.neto(8, 20); return { title: 'Figurinha com a sua cara', text: `${NN(p)} fez uma figurinha com uma foto sua dormindo de boca aberta e mandou no grupo da família. Já foi usada onze vezes hoje.`, choices: [
    { t: 'Salvar e usar também', fx: () => { B.bond(p, 5); B.stat('hap', 4); return `Você respondeu ao médico, ao banco e ao padre com a figurinha. ${F(p)} disse que nunca sentiu tanto orgulho.`; } },
    { t: 'Exigir direitos de imagem', fx: () => { B.bond(p, 3); return `${F(p)} pagou em bala de goma, com recibo. A figurinha chegou ao grupo de outra família em dois dias.`; } }] }; });
  novo((s, G) => fam(s) && id(G) >= 18 && V.irmao(14), (s, G) => { const p = V.irmao(14), y = G.year - id(G) + B.rand(6, 13); return { title: `Foto de ${y}`, text: `${NN(p)} achou uma foto sua de ${y}, com um corte de cabelo que ninguém assume, e pôs de capa no grupo da família.`, choices: [
    { t: 'Achar uma pior', fx: () => { B.bond(p, 3); B.stat('hap', 3); return `Você achou uma de ${F(p)} fantasiad${B.gp(p, 'o', 'a')} de abacaxi. O grupo ficou dois dias sem falar de política.`; } },
    { t: 'Pedir com educação para tirar', fx: () => { B.bond(p, -1); return `${F(p)} tirou, com educação, e pôs uma ampliação.`; } }] }; });
  novo((s, G) => trab(s) && firma(G), (s, G) => { const p = B.npcs('chefe')[0]; return { title: 'Grupo errado', text: 'Você escreveu “essa reunião podia ter sido um cochilo” e mandou no grupo da reunião. Catorze pessoas já viram. A décima quinta está digitando.', choices: [
    { t: 'Apagar para todos', fx: () => { B.stat('hap', -3); B.bond(p, -2); return 'Ficou escrito “esta mensagem foi apagada”, o que é bem pior. Durante um mês todo mundo quis saber o que era. Quem viu contou diferente.'; } },
    { t: 'Completar: “...produtivo”', fx: () => { const ok = B.chance(0.6); B.bond(p, ok ? 5 : -4); B.stat('hap', ok ? 3 : -2); return ok ? `“Um cochilo produtivo.” ${F(p)} gostou tanto que marcou outra reunião para discutir o conceito.` : `“Um cochilo produtivo”, repetiu ${F(p)}, em voz alta, na reunião seguinte. Ninguém dormiu.`; } }] }; });
  novo((s, G) => id(G) >= 28 && id(G) <= 75, () => ({ title: 'Reencontro da turma?', text: '“Reencontro da turma da escola? 👍 ou 👎.” Em uma hora, 31 pessoas votaram 👍. Ninguém escreveu dia, hora nem lugar.', choices: [
    { t: 'Propor uma data', fx: () => { B.stat('hap', 3); return CF.fp('cf_tur', ['Você propôs um sábado. Das 31, foram quatro, e os quatro ficaram até fecharem o bar. Foi melhor assim.', 'Você propôs uma data. Surgiram 31 motivos contra. Um deles era um casamento, e a turma inteira foi parar no casamento.', 'Você propôs três datas. O grupo escolheu uma quarta, no ano que vem, por unanimidade.']); } },
    { t: 'Mandar um 👍 também', fx: () => { B.stat('hap', 1); return '32 votos. O grupo comemorou, silenciou e dormiu por mais seis anos.'; } }] }));
  novo((s, G) => id(G) >= 16 && V.rival(), (s, G) => { const p = V.rival(); return { title: 'Um joinha atrasado', text: `${F(p)} reagiu com 👍 a uma mensagem sua de ${G.year - B.rand(3, 6)}. É a única coisa que chegou. Um polegar, às três da tarde.`, choices: [
    { t: 'Reagir ao joinha', fx: () => { B.bond(p, 3); return `Você mandou outro joinha. ${F(p)} mandou outro. Está empatado desde então.`; } },
    { t: 'Perguntar o que quer dizer', fx: () => { B.stat('hap', -1); return `“Nada, escorregou o dedo.” ${F(p)} estava lendo uma conversa de anos atrás, então, no mínimo, escorregou bastante.`; } }] }; });
  novo((s, G) => V.livre() && V.bicho(PETZ), () => { const p = V.bicho(PETZ), g = p.species === 'Gato'; return { title: `“${F(p)} está aqui”`, text: `A vizinha mandou: “${F(p)} está aqui em casa, pode ficar tranquil${B.o()}”. ${F(p)} está dormindo no seu sofá, a um metro de você.`, choices: [
    { t: 'Ir ver quem está lá', fx: () => { B.stat('hap', 3); return g ? 'Era outro gato, igual até na mancha. A vizinha já tinha dado sardinha, banho e um nome do meio.' : 'Era outro cachorro, igual até na orelha. Vocês passearam com os dois lado a lado, e a rua inteira esfregou o olho.'; } },
    { t: 'Responder “obrigad' + B.o() + '!”', fx: () => { B.stat('karma', -1); return 'Ela cuidou do outro por três dias e devolveu na sua porta, de laço. Agora são dois problemas, e só um é seu. O dono apareceu no fim da tarde.'; } }] }; });
  novo((s, G) => id(G) >= 13 && id(G) <= 17 && escola(G), () => ({ title: '“Alguém fez o trabalho?”', text: '22h40, grupo da sala: “alguém fez o trabalho?”. Era para amanhã. O grupo tem 34 pessoas e 34 estão online.', choices: [
    { t: 'Oferecer para fazer junto', fx: () => { B.stat('int', 2); B.stat('hap', 1); return CF.fp('cf_trb', ['Vocês fizeram o trabalho em nove, por áudio, até uma da manhã. Cada parágrafo tem uma opinião diferente. Tiraram 8.', 'Cada um fez uma parte e ninguém leu a do outro. A conclusão desmentia a introdução. A professora achou corajoso.']); } },
    { t: 'Visualizar e dormir', fx: () => { B.stat('hea', 1); B.stat('int', -1); return 'De manhã, 34 pessoas tinham visualizado e dormido. A professora adiou o trabalho e disse que nunca viu uma turma tão unida.'; } }] }));
  novo((s, G) => id(G) >= 15 && (V.par() || V.mae()), () => { const p = V.par() || V.mae(); return { title: 'O corretor corrigiu', text: `Você quis escrever “estou chegando” e o corretor mandou “estou chorando”. ${NN(p)} respondeu em dois segundos: “ONDE VOCÊ ESTÁ”.`, choices: [
    { t: 'Explicar o erro', fx: () => { B.stat('hap', 1); return `Você explicou. ${F(p)} não acreditou e foi buscar você assim mesmo, com um casaco e um pão de queijo.`; } },
    { t: 'Aproveitar', fx: () => { B.bond(p, 4); B.stat('hap', 3); B.stat('karma', -1); return 'Você chegou, ganhou abraço, sopa e o controle da televisão. O corretor nunca foi mencionado.'; } }] }; });
  novo((s, G) => id(G) >= 14, () => ({ title: 'Bateria em 2%', text: 'Seu celular está com 2% de bateria, e alguém acabou de escrever: “preciso te contar uma coisa importante”. Embaixo: digitando.', choices: [
    { t: 'Correr atrás de uma tomada', fx: () => { B.stat('hea', 1); return CF.fp('cf_bat', ['Você achou uma tomada atrás de um freezer de sorvete, agachou e leu: “a sua etiqueta está para fora”. Estava desde cedo.', 'A tomada era do vizinho, o carregador era de outro modelo e a coisa importante era um cupom de desconto de pastel. Vencia naquele dia.']); } },
    { t: 'Deixar apagar', fx: () => { B.stat('hap', 2); return 'A tela apagou no “você não vai acre”. Você passou a tarde em paz, olhando para coisas de verdade. À noite, já nem era tão importante.'; } }] }));
  novo((s, G) => id(G) >= 18 && V.livre(), () => ({ title: 'Pesquisa rápida', text: '“Olá! De 0 a 10, quanto você recomendaria o nosso atendimento?” Você não sabe de que atendimento se trata, nem quem está perguntando.', choices: [
    { t: 'Dar 10', fx: () => { B.stat('karma', 1); return 'Você deu 10. Responderam com um cupom, um coração e outra pesquisa, sobre a pesquisa.'; } },
    { t: 'Dar 7 e explicar', fx: () => { B.stat('hap', 2); return 'Você escreveu três parágrafos sobre atendimento em geral. Uma semana depois ligou uma gerente chamada Ivone, emocionada. Vocês ainda trocam mensagem no Natal.'; } }] }));
  novo((s, G) => id(G) >= 16 && V.amigo(14), () => { const p = V.amigo(14); return { title: 'Ligação do bolso', text: `${F(p)} ligou para você por vídeo, sem querer, de dentro do bolso. A tela está preta. O som é perfeito: ${V.ele(p)} está cantando, sozinh${B.gp(p, 'o', 'a')}, e muito bem.`, choices: [
    { t: 'Ouvir até o fim', fx: () => { B.bond(p, 2); B.stat('hap', 4); return `Foram quatro músicas e uma conversa com um cachorro de rua. Você nunca contou a ${F(p)}. Só pediu, no aniversário, que cantasse.`; } },
    { t: 'Gritar o nome', fx: () => { B.bond(p, 3); B.stat('hap', 2); return `O bolso gritou “${F(p).toUpperCase()}!” no meio da calçada. ${F(p)} pediu desculpa a três pessoas antes de achar de onde vinha.`; } }] }; });
  novo((s, G) => id(G) >= 18 && V.livre(), () => ({ title: 'Achado e perdido da rua', text: 'No grupo da rua: “achei um sapato 38, pé esquerdo, em bom estado”. Tem uma foto. Você está olhando, neste momento, para um pé direito igualzinho, no seu portão.', choices: [
    { t: 'Juntar o par', fx: () => { B.stat('karma', 4); B.stat('hap', 2); return 'O par ficou dois dias em cima do muro, junto. No terceiro, sumiu. No lugar dele tinha um bilhete: “obrigada, agora falta o marido”.'; } },
    { t: 'Ficar com o direito, por mistério', fx: () => { B.stat('hap', 3); return 'O sapato direito mora na sua área de serviço. De vez em quando, no grupo, alguém pergunta. Você visualiza.'; } }] }));
  novo((s, G) => fam(s) && id(G) >= 15 && B.npcs(['tio', 'primo', 'avo', 'irmao']).some(p => p.age >= 14 && !p.away), () => { const p = B.pick(B.npcs(['tio', 'primo', 'avo', 'irmao']).filter(x => x.age >= 14 && !x.away)); return { title: 'Saiu do grupo', text: `“${B.name(p)} saiu.” Ninguém sabe por quê. O grupo da família está com 40 pessoas digitando ao mesmo tempo, e três já ligaram para você.`, choices: [
    { t: 'Ligar para quem saiu', fx: () => { B.bond(p, 6); B.stat('karma', 2); return CF.fp('cf_sai', [`${F(p)} nem sabia. Tinha sentado em cima do celular. Voltou para o grupo e encontrou 212 mensagens a seu respeito.`, `${F(p)} estava chatead${B.gp(p, 'o', 'a')} com um comentário sobre a farofa. Você elogiou a farofa por dez minutos. Voltou no mesmo dia.`]); } },
    { t: 'Sair também, por solidariedade', fx: () => { B.stat('hap', 4); return 'Você saiu. Em uma hora saíram mais nove. Os dez fizeram um grupo novo, muito melhor, até alguém adicionar o resto.'; } }] }; });
  novo((s, G) => id(G) >= 20 && V.livre(), () => ({ title: 'Bom dia, 5h12', text: 'Alguém que você conheceu numa fila manda “bom dia” com flor piscando, todo dia, às 5h12, há dois anos. Hoje são 9h40 e não chegou nada.', choices: [
    { t: 'Mandar um bom-dia primeiro', fx: () => { B.stat('karma', 4); B.stat('hap', 3); return '“Bom dia! Troquei de óculos, não achava a flor.” A flor chegou às 9h43. No dia seguinte, às 5h12, vieram duas.'; } },
    { t: 'Dormir mais um pouco', fx: () => { B.stat('hea', 1); return 'Você dormiu até as dez. No outro dia, às 5h12, a flor piscou de novo. Você nunca tinha ficado feliz de acordar a essa hora.'; } }] }));
  novo((s, G) => id(G) >= 30, () => ({ title: 'Figurinha errada', text: 'Alguém avisou num grupo antigo que morreu o dono da papelaria. Você foi mandar “meus sentimentos” e saiu a figurinha do bebê dançando.', choices: [
    { t: 'Pedir desculpa', fx: () => { B.stat('hap', -3); return 'Você escreveu um parágrafo inteiro. A viúva respondeu: “ele ia rir muito”. E mandou o bebê de volta.'; } },
    { t: 'Jogar o celular longe', fx: () => { B.stat('hap', -2); return 'Caiu no sofá, com a tela para cima. O bebê ainda dançava. Você pegou o celular dez minutos depois, com a ponta dos dedos.'; } }] }));
}
})();
