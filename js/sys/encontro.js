// js/sys/encontro.js: o encontro jogado. Prefixo pq_, estado G.pq.
// Texto usa um molde curto: %N = nome da pessoa, {ele|ela} = gênero da pessoa,
// [o|a] = gênero de quem joga, <os dois|as duas> = o par.
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
const EN = B.sys.encontro = B.sys.encontro || {};
const UI = () => B.ui;
const P = () => B.sys.people;

// ===================================================================
// 1. A OUTRA PESSOA: gosto, humor, mania e limite
// ===================================================================
// gosto: a = pista quando se conhecem, b = pista na chegada ao encontro (texto, rótulo curto),
// op = assunto puxado por você, ok = reação, foto = Bobinder, pr = o que levar no segundo encontro,
// tema = como a história lembra a conversa, lug = lugares que combinam
const GO = {
  planta: {
    n: 'plantas', de: 'de planta', tema: ['uma samambaia doente', 'um cacto que não resistiu'],
    a: [['Tinha terra debaixo das unhas e nenhuma pressa de explicar.', 'a terra debaixo das unhas'], ['Levava um galho de manjericão embrulhado em jornal molhado.', 'o galho no jornal molhado']],
    b: [['Antes de cumprimentar você, %N enfiou o dedo na terra do vaso da entrada e fez cara de preocupação.', 'o dedo na terra do vaso'], ['Chegou com uma folha seca presa na manga e guardou no bolso quando percebeu.', 'a folha seca que foi para o bolso']],
    op: ['Pedir socorro para a sua samambaia, que está morrendo há dois anos', 'Confessar que você já matou um cacto'],
    ok: ['%N pediu foto da planta, ampliou a foto e disse "é água demais". Depois disse mais uns quarenta minutos de coisas.', '%N pôs a mão no peito. Em seguida desenhou num papel o plano de recuperação, com setas.'],
    foto: 'Foto 1: abraçando uma jiboia (a planta)', bio: 'Tenho 31 filhos. Todos em vaso.',
    pr: ['Uma muda de pimenta num copinho de requeijão', '%N segurou o copinho com as duas mãos e já saiu procurando um lugar com sol.'],
    lug: ['botanico', 'feira', 'parque', 'praca']
  },
  bicho: {
    n: 'bichos', de: 'de bicho', tema: ['um vira-lata que comeu um controle remoto', 'gente que não gosta de bicho'],
    a: [['A roupa era preta. Os pelos na roupa, brancos, curtos e de uns três animais diferentes.', 'os pelos na roupa preta'], ['Tinha um saquinho de ração aberto no bolso da frente, sem animal nenhum por perto.', 'a ração no bolso']],
    b: [['Atrasou quatro minutos porque um gato na calçada "estava a fim de conversar".', 'a parada para falar com um gato'], ['Um cachorro de rua veio direto cheirar a mão {dele|dela}, com jeito de reencontro.', 'o cachorro que já {o|a} conhecia']],
    op: ['Contar do vira-lata da sua rua que comeu um controle remoto', 'Perguntar se dá para confiar em gente que não gosta de bicho'],
    ok: ['%N quis saber o nome do cachorro, a marca do controle e se os dois passavam bem.', '%N largou tudo para responder. A resposta tinha introdução, três casos e uma foto de cada personagem.'],
    foto: 'Foto 1: um cachorro em foco e, ao fundo, um pedaço de gente', bio: 'O gato vem junto. Quem decide é ele.',
    pr: ['Um pacote de petisco para o bicho {dele|dela}', '%N leu o rótulo inteiro, aprovou e disse que você tinha acabado de subir muito no conceito do bicho.'],
    lug: ['parque', 'praca', 'feira']
  },
  bola: {
    n: 'futebol de várzea', de: 'de futebol de várzea', tema: ['um gol de barriga', 'juiz de várzea'],
    a: [['Tinha uma canela roxa e o maior orgulho dela.', 'a canela roxa'], ['Um par de chuteiras embarradas ia pendurado na mochila, batendo a cada passo.', 'as chuteiras na mochila']],
    b: [['Chegou mancando de leve e disse que "valeu cada pontada".', 'a mancada de domingo'], ['Uma latinha rolou no chão e {ele|ela} dominou no peito do pé, sem interromper a frase.', 'a latinha dominada no pé']],
    op: ['Contar do seu único gol na vida, que foi de barriga', 'Perguntar se juiz de várzea sai de casa sabendo que vai apanhar'],
    ok: ['%N se levantou para reconstituir a jogada. Um senhor ao lado aplaudiu o gol.', '%N já foi juiz de várzea. Mostrou a cicatriz e contou a história em dois tempos, com intervalo.'],
    foto: 'Foto 1: time de onze pessoas, sem nenhuma indicação de qual delas', bio: 'Domingo de manhã eu não existo. Tenho jogo.',
    pr: ['Um par de meiões novos', '%N vestiu um deles na mão, feito fantoche, e fez o meião agradecer.'],
    lug: ['estadio', 'boteco', 'churras']
  },
  musica: {
    n: 'música', de: 'de música', tema: ['um disco riscado que era melhor com o risco', 'uma letra cantada errada há vinte anos'],
    a: [['Batucava com dois dedos no que estivesse perto, sempre no tempo certo.', 'os dedos batucando no tempo'], ['Tinha calo na ponta dos dedos da mão esquerda. Só da esquerda.', 'os calos em uma mão só']],
    b: [['Chegou, ouviu a música que vinha de algum lugar e disse baixinho "o baixo está atrasado".', 'o comentário sobre o baixo atrasado'], ['Ficou parad{o|a} um segundo na entrada, esperando o refrão acabar para poder entrar.', 'a espera pelo fim do refrão']],
    op: ['Contar do disco riscado que você prefere com o risco', 'Admitir que você canta a letra errada há vinte anos e não vai mudar'],
    ok: ['%N entendeu na hora. Cantarolou o risco junto, inclusive a parte em que pula.', '%N pediu a letra errada inteira. Disse que era melhor que a original e que ia adotar.'],
    foto: 'Foto 1: um violão com alguém atrás', bio: 'Toco três acordes. O resto eu sinto.',
    pr: ['Um disco usado, comprado pela capa', '%N cheirou o disco, leu os nomes de todos os músicos e abraçou a capa por um tempo maior que o combinado.'],
    lug: ['karaoke', 'samba', 'baile', 'boteco']
  },
  panela: {
    n: 'cozinhar', de: 'de cozinha', tema: ['lavar ou não lavar o arroz', 'um feijão que nunca engrossou'],
    a: [['Tinha uma queimadura antiga no antebraço e cheirava de leve a alho.', 'a queimadura e o cheiro de alho'], ['Carregava um pote sem tampa enrolado num pano de prato, com um cuidado enorme.', 'o pote enrolado no pano de prato']],
    b: [['Fechou os olhos na chegada, cheirou o ar e disse "aqui refogam com louro".', 'o faro para o louro'], ['Trocou duas palavras com a moça da cozinha e voltou sabendo a receita.', 'a receita arrancada da cozinha']],
    op: ['Declarar que arroz se lava e esperar a reação', 'Confessar que o seu feijão nunca engrossou'],
    ok: ['Era a opinião certa ou a errada, mas era a conversa certa. %N defendeu o arroz por meia hora, com as mãos.', '%N pediu os detalhes do seu feijão com a seriedade de um pronto-socorro. O diagnóstico foi pressa.'],
    foto: 'Foto 1: uma panela. Só a panela.', bio: 'Se você põe ketchup na massa, a gente conversa. Longamente.',
    pr: ['Um vidrinho do tempero da feira que ninguém sabe o nome', '%N abriu, cheirou, fechou, abriu de novo. Falou "meu Deus" para um vidro.'],
    lug: ['feira', 'rodizio', 'boteco', 'padaria', 'mercado', 'restbr']
  },
  livro: {
    n: 'livros', de: 'de livro', tema: ['os livros que todo mundo finge que leu', 'o crime de ler a última página primeiro'],
    a: [['Tinha um livro na mão com um bilhete de ônibus marcando a página.', 'o bilhete de ônibus marcando a página'], ['Lia por cima do ombro de um desconhecido e ficou chatead{o|a} quando ele virou a folha.', 'a leitura por cima do ombro']],
    b: [['O casaco tinha um volume quadrado no bolso, gasto nas quinas.', 'o volume quadrado no bolso'], ['Chegou antes de você e estava tão longe dali, com a cara enfiada numa página, que demorou a voltar.', 'a cara enfiada numa página']],
    op: ['Perguntar qual livro {ele|ela} abandonou e finge que leu', 'Contar que você lê a última página primeiro'],
    ok: ['%N olhou para os lados antes de confessar. Eram onze livros. Um deles {ele|ela} já tinha dado de presente, com dedicatória.', '%N levou um susto, ficou brav{o|a}, quis entender e acabou achando bonito. Tudo em dois minutos.'],
    foto: 'Foto 1: uma estante muito cheia e uma pessoa muito pequena', bio: 'Pergunte do capítulo 7. Não vou superar o capítulo 7.',
    pr: ['Um livro de sebo com a dedicatória de um desconhecido', '%N leu a dedicatória três vezes e passou dez minutos inventando quem eram aquelas pessoas.'],
    lug: ['sebo', 'museu', 'cafe', 'parque']
  },
  ceu: {
    n: 'o céu', de: 'de estrela', tema: ['a injustiça que fizeram com Plutão', 'a lua que aparece de dia'],
    a: [['Olhava para cima toda vez que a conversa em volta ficava chata.', 'os olhos sempre para cima'], ['Tinha no chaveiro uma pedrinha feia que jurava ser "de fora".', 'a pedrinha "de fora" no chaveiro']],
    b: [['Chegou andando de costas, conferindo a lua, e quase derrubou um senhor.', 'a chegada de costas, olhando a lua'], ['Reclamou da luz do poste. Ninguém reclama da luz do poste.', 'a bronca com a luz do poste']],
    op: ['Dizer que você ainda não perdoou o que fizeram com Plutão', 'Perguntar por que a lua às vezes aparece de dia, sem vergonha nenhuma'],
    ok: ['%N apertou a sua mão, em luto. Vocês ficaram um bom tempo falando mal da comissão que decidiu aquilo.', '%N explicou com duas azeitonas e um guardanapo. Você entendeu. Depois comeu a lua.'],
    foto: 'Foto 1: um pontinho branco num fundo preto, com legenda "sou eu apontando"', bio: 'Acordo às 3h por causa de cometa. Por gente, ainda não aconteceu.',
    pr: ['Um mapa do céu do dia em que vocês se conheceram', '%N ficou quiet{o|a} procurando uma estrela no papel. Achou, apontou e não disse o nome, só apontou.'],
    lug: ['planetario', 'praca', 'parque', 'museu']
  },
  estrada: {
    n: 'viajar', de: 'de viagem', tema: ['uma rodoviária onde o ônibus nunca chegou', 'uma banheira que serviu de cama'],
    a: [['A mochila tinha remendo em cima de remendo, cada um de uma cidade.', 'os remendos na mochila'], ['Sabia de cor o horário de um ônibus para um lugar de que você nunca ouviu falar.', 'o horário de ônibus decorado']],
    b: [['Chegou por um caminho que não existe, cortando por dentro de uma galeria e de um estacionamento.', 'o caminho por dentro da galeria'], ['Guardou no bolso o papelzinho do metrô, junto com outros vinte.', 'a coleção de passagens no bolso']],
    op: ['Contar da rodoviária onde você esperou nove horas um ônibus extinto', 'Perguntar qual foi o pior lugar em que {ele|ela} já dormiu'],
    ok: ['%N conhecia a rodoviária. Conhecia o cachorro da rodoviária. Vocês se olharam com respeito.', 'Banheira. Seca, num albergue, com um travesseiro de casaco. %N contou sorrindo, de um jeito que dava vontade de ir junto.'],
    foto: 'Foto 1: de costas, numa montanha. Foto 2: de costas, em outra montanha', bio: 'Minha mala tem rodinha. Eu, uma e meia.',
    pr: ['Um mapa de papel de um lugar pequeno', '%N abriu o mapa no chão, achou uma cidade chamada Saudade do Meio e disse "essa".'],
    lug: ['mercado', 'museu', 'restbr', 'feira']
  },
  novela: {
    n: 'novela', de: 'de novela', tema: ['quem matou o Dr. Otávio', 'vilãs que só precisavam de férias'],
    a: [['Olhava o relógio com medo de perder alguma coisa que passa às nove.', 'o medo de perder algo às nove'], ['Falava de uma tal Soraya com uma raiva muito pessoal. Soraya, no fim, era uma vilã.', 'a raiva da Soraya']],
    b: [['Entrou, parou, olhou devagar para um lado e para o outro. Só faltou a trilha.', 'a entrada com pausa dramática'], ['Contou do vizinho usando as palavras "e ele não sabia que ela estava viva".', 'o vizinho contado em capítulos']],
    op: ['Perguntar quem {ele|ela} acha que matou o Dr. Otávio', 'Dizer que vilã de novela só precisava de férias'],
    ok: ['%N baixou a voz, puxou a cadeira e apresentou a teoria. Envolvia gêmeos. Quase todas envolvem gêmeos.', '%N discordou com lágrimas nos olhos. Citou três vilãs, datas e uma escada.'],
    foto: 'Foto 1: em frente à TV, apontando para a TV', bio: 'Capítulo novo às 21h. Encontro, só antes ou depois.',
    pr: ['Um folhetim antigo, desses de banca, faltando a última página', '%N ficou furios{o|a} com a página que faltava. Passou a noite escrevendo três finais.'],
    lug: ['cinema', 'padaria', 'sebo', 'cafe']
  },
  conserto: {
    n: 'consertar coisas', de: 'de conserto', tema: ['um liquidificador que só liga de cabeça para baixo', 'um pote de parafusos que sobraram'],
    a: [['Tinha uma chave de fenda no bolso da camisa, no lugar da caneta.', 'a chave de fenda no bolso'], ['Ouviu o barulho de um motor lá longe e fez careta de dor.', 'a careta para o motor']],
    b: [['A mesa balançava. {Ele|Ela} já estava embaixo dela com um papelão dobrado.', 'o papelão embaixo da mesa'], ['Mexeu na maçaneta da porta três vezes, fez um "hum" e seguiu, sofrendo.', 'o "hum" para a maçaneta']],
    op: ['Pedir uma segunda opinião sobre o seu liquidificador, que só liga de cabeça para baixo', 'Contar que você guarda parafuso que sobrou'],
    ok: ['%N fez quatro perguntas técnicas e imitou o barulho. Acertou o barulho. E a peça.', '%N também guarda. Vocês compararam potes. O {dele|dela} tem divisória.'],
    foto: 'Foto 1: segurando um ventilador com orgulho de {pai|mãe}', bio: 'Se fizer barulho estranho, me chama. Vale para gente também.',
    pr: ['Um rádio velho que não funciona', '%N sacudiu o rádio perto do ouvido e abriu o maior sorriso da noite: "é só um fiozinho".'],
    lug: ['feira', 'boliche', 'museu', 'mercado']
  },
  danca: {
    n: 'dançar', de: 'de dança', tema: ['um passo só, usado em tudo', 'contar "um, dois" em voz alta'],
    a: [['Esperava a vez trocando o peso de um pé para o outro, no ritmo de coisa nenhuma.', 'os pés que não paravam'], ['Tinha a sola do sapato gasta só na ponta.', 'a sola gasta na ponta']],
    b: [['Desviou de um carrinho de bebê com um giro que não era necessário.', 'o giro que não era necessário'], ['Cumprimentou você e, sem notar, já marcava o compasso com o ombro.', 'o ombro marcando o compasso']],
    op: ['Admitir que você só sabe um passo e usa em tudo', 'Perguntar se {ele|ela} também conta "um, dois" em voz alta'],
    ok: ['%N pediu para ver o passo. Ali mesmo. Estudou o passo e devolveu melhorado.', '%N conta. Em casa, na fila e no elevador. Vocês contaram um pouco, para testar.'],
    foto: 'Foto 1: borrada. Foto 2: borrada. Foto 3: o chão', bio: 'Pé esquerdo procura par. O direito já se resolveu.',
    pr: ['Um elástico de dinheiro cheio de fichas de baile antigas', '%N leu cada ficha: "vale uma dança". Escolheu uma e colocou na sua mão.'],
    lug: ['baile', 'samba', 'karaoke']
  },
  velharia: {
    n: 'coisa antiga', de: 'de coisa antiga', tema: ['uma carta de 1931 achada numa gaveta', 'a melhor época para morrer de tédio'],
    a: [['Consultou as horas num relógio de bolso e deu corda nele, sem achar que isso pedia explicação.', 'o relógio de bolso'], ['Passou a mão na parede e disse a década do azulejo.', 'a década do azulejo']],
    b: [['Parou para ler uma plaquinha de inauguração que ninguém lê. Até o nome do engenheiro.', 'a leitura da plaquinha'], ['Trazia no bolso uma moeda que já não compra nada desde 1967.', 'a moeda de 1967']],
    op: ['Contar da carta de 1931 que você achou na gaveta de um móvel usado', 'Perguntar em que época {ele|ela} teria morrido de tédio'],
    ok: ['%N quis saber a letra, o papel e quem assinava. Ficou triste de verdade pelo remetente.', '%N respondeu com ano e estação. Tinha um plano para a época inteira, menos para o dentista.'],
    foto: 'Foto 1: em sépia. Foi tirada em março', bio: 'Nasci na época errada, mas gosto do Wi-Fi.',
    pr: ['Um postal antigo, já escrito e nunca enviado', '%N leu, virou, leu de novo. "Ela nunca mandou", disse, e guardou no bolso de dentro.'],
    lug: ['museu', 'sebo', 'feira', 'cafe']
  },
  jogo: {
    n: 'jogos', de: 'de jogo', tema: ['uma partida de dominó que virou caso de polícia', 'uma melhor de três que virou melhor de onze'],
    a: [['Tinha um dado no bolso e jogou para decidir se atravessava a rua.', 'o dado no bolso'], ['Contou as moedas do troco empilhando por cor e por estratégia.', 'as moedas empilhadas com estratégia']],
    b: [['Escolheu o lugar olhando as saídas, a parede e o reflexo. "Costume", disse.', 'a escolha estratégica do lugar'], ['Propôs decidir quem falava primeiro no par ou ímpar. Ganhou e ficou insuportável por um minuto.', 'o par ou ímpar']],
    op: ['Contar da partida de dominó da sua família que virou caso de polícia', 'Desafiar {ele|ela} para uma melhor de três de qualquer coisa'],
    ok: ['%N quis a planta da mesa e a posição de cada tio. Concluiu que o culpado era o parceiro.', 'Foi uma melhor de três de adivinhar quem ia espirrar primeiro. Virou melhor de onze.'],
    foto: 'Foto 1: comemorando sozinh{o|a} em frente a um tabuleiro', bio: 'Perco com elegância. Pelo menos é o que me dizem que eu deveria.',
    pr: ['Um baralho velho faltando o sete de copas', '%N contou as cartas em dez segundos, achou a falta e desenhou um sete de copas num guardanapo.'],
    lug: ['boliche', 'boteco', 'parque', 'cafe']
  },
  mar: {
    n: 'o mar', de: 'de mar', tema: ['um peixe que cresce a cada vez que é contado', 'qual onda é a pior, a sétima ou a nona'],
    a: [['Tinha areia no fundo da bolsa, e o mar fica longe.', 'a areia no fundo da bolsa'], ['Dava nó em tudo: no saco do pão, no cadarço, no fio do fone. Nós bonitos.', 'os nós bonitos em tudo']],
    b: [['Molhou o dedo, levantou no ar e disse de onde vinha o vento. Ninguém tinha perguntado.', 'o dedo no vento'], ['Andava com as pernas um pouco abertas, esperando o chão balançar.', 'o andar de barco']],
    op: ['Contar do peixe enorme que você quase pescou, e que hoje está maior', 'Perguntar se é verdade que a sétima onda é sempre a pior'],
    ok: ['%N perguntou o tamanho e abriu os braços junto com você. No fim, o peixe não cabia na rua.', '%N disse que é a nona e provou com três histórias e o saleiro.'],
    foto: 'Foto 1: com um peixe. Foto 2: com outro peixe. Foto 3: o primeiro peixe, de perfil', bio: 'Maré baixa às 6h. É só isso que eu sei de amanhã.',
    pr: ['Uma concha embrulhada em papel de pão', '%N encostou a concha no ouvido, ficou um tempo e passou para você, para conferir.'],
    lug: ['parque', 'feira', 'praca', 'mercado']
  },
  linha: {
    n: 'trabalho manual', de: 'de linha e agulha', tema: ['um cachecol que virou cobertor', 'um botão torto que não cai'],
    a: [['Um fio de lã saía da bolsa e ninguém tinha coragem de avisar.', 'o fio de lã saindo da bolsa'], ['Olhou a barra da sua calça e murmurou "isso foi feito à máquina".', 'o comentário sobre a barra da calça']],
    b: [['Tinha um curativo na ponta do indicador e outro no polegar. "Agulha", explicou.', 'os curativos de agulha'], ['A roupa tinha um remendo tão bonito que parecia o motivo da roupa.', 'o remendo bonito demais']],
    op: ['Contar do cachecol que você começou e que hoje é um cobertor', 'Mostrar o botão que você pregou sozinh[o|a], torto'],
    ok: ['%N quis saber o ponto. Você não sabia que tinha ponto. Agora sabe três.', '%N examinou o botão, deu um puxão de teste e declarou: "feio, mas não cai". Era um elogio dos grandes.'],
    foto: 'Foto 1: dentro de um suéter do tamanho de uma barraca', bio: 'Fiz esta blusa. E a do meu gato. Ele não usa.',
    pr: ['Um pote de biscoito cheio de botões, desses de avó', '%N derramou os botões na mesa, separou por cor e perdeu a noção do tempo. Você também.'],
    lug: ['feira', 'mercado', 'sebo', 'cafe', 'museu']
  },
  gente: {
    n: 'a vida dos outros', de: 'da vida dos outros', tema: ['a separação de um casal do prédio', 'a vida secreta de três desconhecidos'],
    a: [['Prestava uma atenção enorme na conversa de duas senhoras e quase opinou.', 'a atenção na conversa das senhoras'], ['Sabia o nome do porteiro, da filha do porteiro e do namorado da filha.', 'a árvore genealógica do porteiro']],
    b: [['Chegou com notícia: "aquele casal ali está terminando, repara no guarda-chuva".', 'o casal do guarda-chuva'], ['Escolheu o lugar com a melhor vista para as outras pessoas.', 'o lugar com vista para os outros']],
    op: ['Contar da separação do casal do seu prédio, com os detalhes', 'Perguntar o que {ele|ela} já descobriu sobre as pessoas em volta'],
    ok: ['%N fez perguntas excelentes. No fim, <os dois|as duas> sabiam mais do casal do que o advogado.', '%N tinha três dossiês prontos. O do senhor de chapéu era triste e acabava bem.'],
    foto: 'Foto 1: uma festa. {Ele|Ela} está no canto, olhando para outra coisa', bio: 'Não sou fofoqueir{o|a}. Sou bem informad{o|a}.',
    pr: ['A história completa do 302, com o final que saiu essa semana', '%N ouviu sem piscar. Quando chegou a parte da geladeira, segurou o seu braço.'],
    lug: ['padaria', 'praca', 'boteco', 'cafe']
  }
};
const GOK = Object.keys(GO);

// humor: m = mensagem confirmando o encontro (a pista), bio = Bobinder, no = quando o tom não bate
const HU = {
  seco: {
    n: 'humor seco', dica: 'a mensagem de poucas palavras',
    m: ['Confirmado. Se eu não for, morri. Se morrer, aviso.', 'Vou. Já lavei a camisa que não está na cadeira.', 'Combinado. Não crio expectativa desde %y16.', 'Ok. Reservei o entusiasmo para a hora.'],
    bio: ['Procuro alguém que goste de rir. Eu fico olhando.', 'Dizem que sou fri{o|a} de manhã. À tarde também.', 'Gosto de silêncio, de fila que anda e de gente que sabe a hora de ir embora.'],
    no: ['%N ergueu uma sobrancelha. Só uma. Doeu mais do que duas.', '%N disse "certo" e olhou para o horizonte, que era uma parede.', '%N esperou a graça chegar. Ela não veio, e <os dois|as duas> ficaram ali, esperando.', '"Entendi", disse %N, do jeito que se diz para o gerente do banco.']
  },
  bobo: {
    n: 'humor bobo', dica: 'a mensagem cheia de animação',
    m: ['CONFIRMADÍSSIMO. Já escolhi a meia. São duas, inclusive.', 'Vou sim!!! Treinei o "oi" no espelho e o espelho gostou.', 'Fechado! Se eu chegar rolando ladeira abaixo, finge costume.', 'Bora! Levo a mim mesm{o|a} e um trocadilho péssimo.'],
    bio: ['Meu maior talento é imitar porta abrindo. Peça.', 'Procuro alguém que ria da piada antes do final. O final é fraco.', 'Já caí de um banco parado. Sem ninguém empurrar.'],
    no: ['%N tentou uma careta para salvar o clima. O clima não aceitou.', '%N riu por educação, que é um riso com menos dentes.', 'Você viu a piada nascer no rosto {dele|dela} e morrer ali mesmo.', '%N ficou séri{o|a}, e dava para notar que era uma roupa apertada.']
  },
  sereno: {
    n: 'jeito calmo', dica: 'a mensagem sem pressa',
    m: ['Combinado. Vou andando, tá? Gosto de chegar devagar.', 'Pode ser. Se chover, a gente espera passar.', 'Vou sim. Não precisa caprichar, só aparece.', 'Que bom. Levo um casaco a mais, vai que você esquece.'],
    bio: ['Gosto de domingo, de varanda e de conversa que não precisa chegar a lugar nenhum.', 'Sem pressa. A pizza é que tem hora.', 'Falo pouco. Reparo bastante.'],
    no: ['%N sorriu com paciência e recuou meio centímetro.', '%N respirou fundo, devagar, e ajeitou o guardanapo no colo.', 'Foi barulho demais para %N, que passou um tempo olhando para fora.', '%N concordou com a cabeça e voltou para dentro de si, onde é mais calmo.']
  },
  franco: {
    n: 'jeito direto', dica: 'a mensagem sem rodeio',
    m: ['Vou. Já aviso que falo o que penso e que odeio enrolação.', 'Quero ir. Prefiro dizer logo do que fazer charme.', 'Fechado. Se for chato, a gente fala e vai embora sem drama.', 'Vou, sim. Achei você interessante e um pouco estranh[o|a].'],
    bio: ['Pergunte o que quiser. Eu respondo, esse é o problema.', 'Não mando indireta. Mando áudio de dois minutos com o assunto no começo.', 'Se eu não gostei, eu digo. Se gostei, digo duas vezes.'],
    no: ['"Isso foi você ou foi um roteiro?", perguntou %N. Sem maldade. Quase.', '%N inclinou a cabeça: "tá, mas o que você acha mesmo?"', '"Não precisava disso", disse %N, com a gentileza de um carimbo.', '%N fez cara de quem achou um erro na conta.']
  }
};
const HUK = Object.keys(HU);

// mania: ce = a cena, j = entrar junto, q = perguntar, z = rir dela; inf = "a mania de ..."; eco = décadas depois
const MA = {
  degrau: {
    inf: 'contar os degraus em voz baixa',
    ce: 'Na escada da entrada, %N foi contando os degraus num fio de voz. Deu catorze. {Ele|Ela} voltou dois e conferiu.',
    j: ['Contar junto, um tempo atrasad[o|a]', 'Vocês chegaram ao catorze em coro. %N olhou para você de um jeito novo e disse "a do meu prédio tem trinta e três".'],
    q: ['Perguntar desde quando', '"Desde o apagão dos meus sete anos. Eu descia no escuro e o número segurava a minha mão." Depois {ele|ela} riu, para não ficar sério demais.'],
    z: ['Contar em voz alta com números errados', '%N perdeu a conta, sorriu amarelo e subiu tudo de novo. Sem você.'],
    eco: ['%N ainda conta os degraus. A casa nova tem dezessete, e vocês sabem disso no escuro.', 'Faltou luz e %N desceu a escada contando baixinho. Você contou junto, um tempo atrasad[o|a], do jeito de sempre.']
  },
  batismo: {
    inf: 'dar nome para os objetos',
    ce: '%N apresentou o próprio guarda-chuva: "esse é o Cláudio". O Cláudio é velho, torto e, pelo jeito, da família.',
    j: ['Cumprimentar o Cláudio com respeito', 'Você apertou o cabo do Cláudio. %N ficou comovid{o|a} e contou que a geladeira se chama Regina.'],
    q: ['Perguntar de onde vem o nome', '"De um tio que abria nas horas erradas." Fazia todo o sentido. A geladeira é Regina por outros motivos.'],
    z: ['Perguntar se o Cláudio paga aluguel', '%N encolheu o Cláudio para perto de si. O resto da explicação, sobre a geladeira, ficou para gente mais madura.'],
    eco: ['O Cláudio, aquele guarda-chuva, morreu numa ventania. %N fez um minuto de silêncio na calçada e você tirou o chapéu.', 'A geladeira nova chegou. %N entrevistou você sobre nomes a tarde inteira. Ficou Regina II.']
  },
  ultimo: {
    inf: 'nunca comer o último pedaço',
    ce: 'Vocês dividiram uma coisa de comer, e sobrou um pedaço. %N olhou, empurrou um centímetro na sua direção e declarou que nunca come o último.',
    j: ['Partir o último em dois', '"Aí são dois penúltimos", disse %N, maravilhad{o|a}. Você acaba de resolver um problema de trinta anos.'],
    q: ['Perguntar por quê', '"Lá em casa eram cinco irmãos. Quem comia o último lavava a louça." Vocês <dois|duas> olharam o pedaço de outro jeito.'],
    z: ['Comer o pedaço olhando nos olhos {dele|dela}', 'Você ganhou o pedaço e perdeu um pouco da noite. %N acompanhou a mastigação inteira.'],
    eco: ['O último pedaço do bolo passou três dias na geladeira. %N não come. Você também não, já por solidariedade.', '%N partiu o último pão de queijo em dois, sem olhar, e empurrou a metade para o seu lado. São penúltimos.']
  },
  cedo: {
    inf: 'chegar quarenta minutos antes e fingir que acabou de chegar',
    ce: 'O atendente entregou %N sem querer: "ainda bem que chegou, {ele|ela} estava aí dando volta no quarteirão desde cedo".',
    j: ['Confessar que você também chegou antes e ficou atrás de um poste', '"Eu vi alguém no poste", disse %N. Vocês passaram meia hora perto <um do outro|uma da outra>, fingindo que não.'],
    q: ['Perguntar quantas voltas foram', '"Onze. Na quarta, uma senhora perguntou se eu precisava de ajuda." {Ele|Ela} disse isso sem esconder nada, e foi bonito.'],
    z: ['Dizer que isso é coisa de vigia', '%N ficou vermelh{o|a} e conferiu a saída com os olhos. A décima segunda volta passou perto.'],
    eco: ['A consulta era às três. %N quis sair ao meio-dia. Vocês deram a volta no quarteirão de braço dado, por costume.', 'Vocês chegaram tão cedo ao aniversário que ajudaram a encher os balões. %N disse que o trânsito estava bom.']
  },
  caderno: {
    inf: 'anotar num caderninho o que os outros dizem',
    ce: 'Alguém passou dizendo "foi por isso que eu enterrei a torradeira". %N tirou um caderninho e anotou, com a data.',
    j: ['Ditar a frase que {ele|ela} perdeu ontem no ônibus', '%N escreveu a sua frase embaixo da torradeira e pôs seu nome entre parênteses. Você entrou para a obra.'],
    q: ['Pedir para ouvir uma antiga', '%N folheou e leu: "o noivo veio, mas veio como convidado". Ficaram <os dois|as duas> em silêncio, pensando na festa.'],
    z: ['Perguntar se isso dá cadeia', 'O caderninho sumiu no bolso. A melhor frase da noite passou logo depois, na boca de uma freira, e ninguém anotou.'],
    eco: ['%N encheu o décimo caderninho de frases. A maioria é sua, dita dormindo.', 'Você achou o caderninho do primeiro encontro. Está lá, com data: "foi por isso que eu enterrei a torradeira".']
  },
  barquinho: {
    inf: 'dobrar barquinho com todo papel que aparece',
    ce: 'Enquanto falava, %N dobrou um guardanapo, um recibo e um panfleto. Quando você viu, havia uma frota.',
    j: ['Fazer o mar com um guardanapo azul', 'A frota ganhou mar, porto e uma tempestade de sal. Quem passou perto pediu para ver.'],
    q: ['Perguntar quem ensinou', '"Meu avô, na sala de espera do hospital. A gente fez uns duzentos." {Ele|Ela} terminou a dobra antes de olhar para você.'],
    z: ['Afundar um deles no seu copo', 'O barquinho desceu devagar. %N acompanhou até o fundo, com uma dignidade de viúva de marinheiro.'],
    eco: ['A conta de luz veio alta. %N leu, suspirou e fez um barquinho. Está na estante, ao lado da de gás.', 'Você limpou os bolsos do casaco velho e achou um barquinho de %N, feito com o recibo daquele primeiro encontro.']
  },
  placa: {
    inf: 'ler toda placa em voz alta',
    ce: '%N lê placas em voz alta. Todas. "Cuidado, piso molhado." "Proibido apoiar." "Jesus voltará, estacione."',
    j: ['Ler a próxima com voz de locutor', '"Temos TOALHA", você anunciou para o quarteirão. %N emendou com "SOB NOVA DIREÇÃO". Foi um espetáculo curto e bom.'],
    q: ['Perguntar qual foi a melhor até hoje', '"Vende-se esta placa." {Ele|Ela} viu numa estrada, em %y14, e se arrepende de não ter parado.'],
    z: ['Pedir silêncio na próxima esquina', '%N passou por uma placa ótima de boca fechada. Você viu o esforço. A placa dizia "não perca".'],
    eco: ['Viagem de carro com %N lendo cada placa em voz alta. Você já sente falta quando a estrada é vazia.', '%N parou o carro numa estrada de terra e gritou de felicidade. "Vende-se esta placa." Está pendurada na cozinha.']
  },
  sache: {
    inf: 'levar os sachês de açúcar para casa',
    ce: 'Com uma habilidade antiga, %N fez três sachês de açúcar desaparecerem no bolso. {Ele|Ela} viu que você viu.',
    j: ['Passar discretamente o do sal por baixo', '%N recebeu a mercadoria sem olhar. "A gente não se conhece", disse, com o sorriso escapando.'],
    q: ['Perguntar quantos tem em casa', '"Quatro mil e poucos. Eu tomo sem açúcar." O mistério ficou maior, e {ele|ela} gostou de ver você pensando nele.'],
    z: ['Avisar o balcão', '%N devolveu os três, um por um, com as orelhas pegando fogo. Foi uma delação.'],
    eco: ['A gaveta de sachês de %N não abre mais. Vocês compraram outra gaveta.', 'Acabou o açúcar numa manhã de domingo. %N levantou devagar, abriu a gaveta e disse que tinha esperado a vida inteira por aquilo.']
  },
  meia: {
    inf: 'usar uma meia de cada par, de propósito',
    ce: 'Quando %N cruzou a perna, apareceu uma meia de listras. A outra tinha abacaxis.',
    j: ['Mostrar as suas, que também não combinam', 'As suas eram azul-marinho e preto, sem querer. "Amador[|a]", disse %N, com carinho. Trocaram um pé.'],
    q: ['Perguntar se é azar ou método', '"Método. Meia igual some uma e a outra fica viúva. Assim ninguém fica sozinho na gaveta." Era a coisa mais séria da noite.'],
    z: ['Perguntar se {ele|ela} se vestiu no escuro', '%N descruzou a perna e puxou a barra da calça. Os abacaxis não foram mais vistos.'],
    eco: ['Na gaveta de vocês nenhuma meia tem par, e %N garante que todas têm companhia.', 'No casamento de um sobrinho, você olhou para baixo: %N de terno e abacaxis. Você estava com as listras.']
  },
  cachorro: {
    inf: 'cumprimentar cachorro com nome de gente',
    ce: 'Na porta, %N cumprimentou um cachorro que passava: "boa tarde, doutor Renato". O cachorro parou. Ficou claro que se conheciam.',
    j: ['Perguntar ao doutor Renato como vai a família', 'O doutor Renato abanou o rabo e sentou. A consulta durou dez minutos e a dona do cachorro esperou com respeito.'],
    q: ['Perguntar como {ele|ela} sabe os nomes', '"Pela cara. Aquele ali é Sônia, sem dúvida." Você olhou. Era Sônia.'],
    z: ['Dizer que ele se chama Rex', 'O cachorro olhou para você com pena. %N também.'],
    eco: ['%N trouxe um cachorro da rua. O nome já veio pronto: doutor Renato Neto.', 'Na caminhada, %N cumprimentou a Sônia, o Osvaldo e a dona Lúcia. Só a dona Lúcia era gente.']
  },
  lado: {
    inf: 'andar sempre do lado de fora da calçada',
    ce: 'Na calçada, %N trocou de lado com você três vezes no mesmo quarteirão, sempre para o lado da rua, sem comentar.',
    j: ['Trocar de lado no próximo e ficar olhando', '%N parou, desconcertad{o|a}. Combinaram um rodízio: quarteirão par, você; ímpar, {ele|ela}.'],
    q: ['Perguntar o que tem daquele lado', '"Poça. Minha avó ia do lado da poça e dizia que era o lado de quem gosta." Aí {ele|ela} viu o que tinha dito.'],
    z: ['Correr para o lado da rua e gritar "ganhei"', 'Veio um ônibus. Veio a poça. %N estava sec{o|a} e quiet{o|a} do outro lado, com um lenço que ofereceu depois de um tempo.'],
    eco: ['Tantos anos e %N ainda troca de lado na calçada para ficar com a poça. Você deixa nos quarteirões ímpares.', 'O joelho de %N anda ruim. Ontem você foi do lado da rua, os seis quarteirões, e {ele|ela} fingiu que não notou.']
  },
  joelho: {
    inf: 'prever chuva pelo joelho',
    ce: '%N esticou a perna, apertou o joelho e avisou: "chove daqui a quarenta minutos". O céu estava limpo, sem uma nuvem.',
    j: ['Apostar a sobremesa e consultar o seu cotovelo', 'O seu cotovelo disse uma hora. Choveu em quarenta minutos. Você pagou a sobremesa e {ele|ela} dividiu.'],
    q: ['Perguntar onde foi a queda', '"Bicicleta, doze anos, uma ladeira e uma vaca." {Ele|Ela} contou com sons. A vaca passa bem.'],
    z: ['Mostrar o aplicativo: zero por cento de chuva', 'Choveu em quarenta minutos. %N abriu o guarda-chuva sem dizer nada. Você foi se molhando ao lado do aplicativo.'],
    eco: ['O joelho de %N avisou chuva na véspera do churrasco. Ninguém ouviu. Vinte pessoas embaixo de uma lona, e {ele|ela} calad{o|a}, feliz.', 'A moça do tempo disse sol. Você olhou para o joelho de %N, olhou para a janela e recolheu a roupa.']
  },
  palma: {
    inf: 'aplaudir quando uma coisa pequena dá certo',
    ce: 'A porta automática abriu na hora certa e %N aplaudiu. Três palmas curtas, sinceras, para a porta.',
    j: ['Puxar as palmas quando o semáforo abrir', 'O semáforo abriu e recebeu uma ovação. Um motorista agradeceu com a mão, achando que era para ele.'],
    q: ['Perguntar pelo que mais {ele|ela} aplaude', '"Fecho que fecha. Tomada que acerta de primeira. Mãe que atende." {Ele|Ela} pensou na última um pouco mais.'],
    z: ['Bater palmas devagar, com ironia', '%N baixou as mãos. A próxima porta abriu e ninguém disse nada para ela.'],
    eco: ['O feijão engrossou de primeira. %N aplaudiu. A família inteira aplaude agora, até no velório saiu uma.', 'Você acertou a tomada no escuro e %N, já dormindo, bateu três palminhas embaixo do lençol.']
  },
  tchau: {
    inf: 'se despedir três vezes',
    ce: 'Quando foi atender o telefone lá fora, %N se despediu de você. Voltou para se despedir melhor. Voltou de novo porque esqueceu do aceno.',
    j: ['Acenar três vezes também, com variações', 'Aceno, continência, lencinho. Quando %N finalmente saiu, já era hora de voltar.'],
    q: ['Perguntar o motivo da terceira', '"Uma vez eu dei uma só, e foi a última." {Ele|Ela} arrumou a cadeira. "Agora eu capricho."'],
    z: ['Dizer "vai logo, criatura"', '%N foi. Voltou e não disse tchau na segunda vez. Você sentiu a falta antes de entender do quê.'],
    eco: ['%N foi comprar pão e se despediu três vezes. O vizinho achou que era viagem.', 'Aeroporto. %N já tinha passado do portão e voltou para o terceiro tchau. O segurança já {o|a} conhece.']
  },
  moeda: {
    inf: 'guardar uma moeda dentro do sapato',
    ce: '%N mancava de um jeito engraçado. Tirou o sapato, ajeitou lá dentro uma moeda de cinco centavos e calçou de novo.',
    j: ['Pôr uma moeda no seu sapato também', 'Vocês <dois|duas> saíram mancando iguais. Uma senhora abriu passagem, com pena do casal.'],
    q: ['Perguntar se funciona', '"Nunca me aconteceu nada de muito bom com ela. Mas imagina sem." E olhou para você: "hoje talvez conte".'],
    z: ['Perguntar se {ele|ela} aceita cartão no outro pé', '%N riu por um segundo e mancou o resto do caminho com o sapato bem amarrado e a boca também.'],
    eco: ['O sapateiro devolveu o sapato de %N com a moeda colada na palmilha. Não cobrou.', 'No dia do exame, %N tirou a moeda do sapato e pôs no seu. Deu tudo certo. O mérito é disputado.']
  },
  enredo: {
    inf: 'inventar a vida dos desconhecidos',
    ce: '%N apontou com o queixo um senhor de chapéu: "esse aí perdeu um navio". E ficou esperando para ver o que você fazia com isso.',
    j: ['Dizer que o navio era da irmã dele', '%N quase bateu palma. Em dez minutos o senhor tinha irmã, navio, dívida e um amor em Santos. Ele foi embora sem saber de nada.'],
    q: ['Perguntar que vida {ele|ela} inventaria para você', '"Você já fugiu de alguma coisa com uma mala muito pequena." {Ele|Ela} acertou mais do que devia.'],
    z: ['Ir lá perguntar ao senhor', 'O senhor vende seguros. Ficou meia hora vendendo seguros. %N ouviu tudo, de luto pelo navio.'],
    eco: ['Na sala de espera, %N inventou a vida de todo mundo. Quando chamaram "seu Ademar", <os dois|as duas> ficaram chocad<os|as>: ele tinha cara de Gilberto.', 'Vocês viram um senhor de chapéu no porto, olhando o mar. %N apertou a sua mão: "será que ele achou o navio?"']
  }
};
const MAK = Object.keys(MA);

// limite: a = pistas (texto, rótulo), pr = o que o lugar errado revela,
// ce = a cena que testa, x = o passo além (e o que acontece), r = saídas que respeitam,
// er = "você ..." usado na história, nt = o que você passa a saber, fam = a cena com a família
const LI = {
  ex: {
    nt: 'prefere não falar do ex-relacionamento',
    a: [['O celular {dele|dela} acendeu com um nome. {Ele|Ela} leu e virou a tela para baixo.', 'a tela virada para baixo'], ['No dedo {dele|dela} havia a marca clara de um anel que não está mais lá.', 'a marca do anel'], ['Quando passou um casal discutindo, {ele|ela} mudou de calçada com o olhar.', 'o desconforto com o casal que brigava']],
    ce: 'Tocou uma música antiga em algum lugar. %N parou no meio da frase e demorou a achar o resto.',
    x: ['Perguntar do último namoro, para quebrar o gelo', '%N respondeu em três palavras e depois respondeu a tudo em três palavras.'],
    r: [['Esperar a música acabar e pedir o resto da frase', '%N respirou, achou a frase e terminou. "Obrigad{o|a}", disse, sem explicar pelo quê.'], ['Contar qual música você não aguenta mais ouvir', 'A sua era a música de espera do banco. %N riu com alívio, e a música antiga acabou sem ninguém notar.']],
    er: 'perguntou do ex no meio de uma música',
    fam: ['%F quis saber se %N "já foi casad{o|a}" e por que acabou.', 'Mudar de assunto pedindo a receita da farofa', 'Deixar a pergunta correr']
  },
  alcool: {
    lu: 'rodizio churras karaoke boteco samba boliche estadio baile restbr',
    nt: 'não bebe, e não quer virar assunto por isso',
    a: [['{Ele|Ela} já tinha uma água com gás e limão na mão e segurava o copo como resposta pronta.', 'a água com gás e limão'], ['Quando passaram uma bandeja de cerveja, {ele|ela} se afastou um passo, sem drama.', 'o passo para longe da cerveja'], ['No chaveiro {dele|dela} tinha uma ficha redonda com o número 6, gasta de tanto ser apertada.', 'a ficha com o número 6']],
    ce: 'Apareceu uma promoção: caipirinha em dobro até as nove. O rapaz já estava com o bloquinho na mão.',
    x: ['Pedir duas e dizer que uma só não faz mal', '%N deixou o copo cheio onde estava e ficou olhando para ele. O resto da conversa foi com o copo.'],
    r: [['Pedir uma água com gás também', 'Vieram duas águas. %N empurrou um limão para o seu lado, e alguma coisa se ajeitou no ombro {dele|dela}.'], ['Pedir o seu e deixar {ele|ela} pedir o que quiser', '%N pediu um suco de cor improvável. Ninguém comentou nada, e o silêncio foi o melhor da noite.']],
    er: 'insistiu na caipirinha',
    fam: ['%F encheu um copo de cerveja para %N e disse "só um, para brindar".', 'Pegar o copo para você e servir um suco', 'Dizer que é só um golinho']
  },
  foto: {
    lu: 'praca parque botanico feira boteco museu padaria sebo samba boliche estadio baile cafe mercado restbr karaoke rodizio churras t_sorvete t_quadra t_festa t_praca',
    nt: 'não gosta de aparecer em foto',
    a: [['Um grupo perto de vocês fez uma selfie e {ele|ela} saiu do enquadramento num passo treinado.', 'a fuga da selfie alheia'], ['A foto de perfil {dele|dela} é um pôr do sol. As outras seis também.', 'o perfil só com pôr do sol'], ['{Ele|Ela} escolheu ficar de costas para a câmera da parede.', 'as costas para a câmera']],
    ce: 'A luz ficou ótima. Daquelas que duram três minutos e melhoram qualquer rosto. Seu celular estava na mão.',
    x: ['Tirar uma selfie de surpresa e já postar', '%N pediu para apagar. Você apagou. Já tinha onze curtidas, uma da mãe {dele|dela}.'],
    r: [['Perguntar se {ele|ela} topa uma foto', '"Prefiro não", disse %N, e ficou esperando a insistência. Ela não veio. {Ele|Ela} chegou mais perto.'], ['Guardar o celular e olhar a luz', 'Vocês olharam até acabar. %N disse que ia lembrar, e pareceu um elogio à ideia de não fotografar.']],
    er: 'postou uma foto sem perguntar',
    fam: ['%F já vinha com o celular levantado: "todo mundo junto, vai para o grupo!"', 'Oferecer-se para tirar a foto, com %N ao seu lado', 'Puxar %N para o meio da foto']
  },
  toque: {
    nt: 'gosta de espaço até se sentir à vontade',
    a: [['{Ele|Ela} cumprimentou você com um aceno, a um braço e meio de distância.', 'o aceno de longe'], ['Quando alguém encostou no ombro {dele|dela} para passar, {ele|ela} contou até três antes de relaxar.', 'o susto com o esbarrão'], ['Entre vocês, {ele|ela} pôs a bolsa. Com delicadeza, mas pôs.', 'a bolsa entre vocês']],
    ce: 'Bateu um vento frio. %N cruzou os braços e encolheu os ombros.',
    x: ['Passar o braço pelo ombro {dele|dela}', 'O ombro {dele|dela} virou pedra. %N agradeceu, tirou o seu braço com dois dedos e foi ver o cardápio de longe.'],
    r: [['Perguntar se {ele|ela} quer o seu casaco', '%N quis. Vestiu, sumiu dentro da manga e deu um passo na sua direção por conta própria.'], ['Sugerir um lugar longe do vento', 'Foram para um canto protegido. A bolsa que estava entre vocês passou para o outro lado.']],
    er: 'passou o braço sem perguntar',
    fam: ['%F avançou de braços abertos para um daqueles abraços que duram um boletim do tempo.', 'Entrar na frente e receber o abraço', 'Empurrar %N para o abraço']
  },
  hora: {
    lu: 'rodizio churras karaoke boteco samba boliche baile restbr cinema',
    nt: 'acorda muito cedo e precisa ir embora na hora',
    a: [['{Ele|Ela} conferiu o relógio logo na chegada, fazendo conta com os lábios.', 'a conta no relógio'], ['Bocejou às oito e pediu desculpa ao bocejo.', 'o bocejo às oito'], ['Comentou que o primeiro ônibus passa às 4h50. Quem sabe disso, pega.', 'o ônibus das 4h50']],
    ce: 'Já eram dez e pouco. Avisaram que o melhor ia começar agora. %N olhou a saída e olhou para você.',
    x: ['Insistir: "amanhã você dorme no ônibus"', '%N ficou mais uma hora. Ficou mesmo: sentad{o|a}, de casaco, fazendo a conta com os lábios.'],
    r: [['Pedir a conta antes que {ele|ela} precise pedir', '%N soltou o ar. "Ninguém nunca faz isso", disse, e andou devagar até a porta, sem querer chegar nela.'], ['Perguntar a que horas {ele|ela} acorda', '"Quatro e dez." Você se levantou na mesma hora. %N riu: "calma, dá para terminar a frase".']],
    er: 'segurou até tarde quem acordava às quatro',
    fam: ['%F ligou o karaokê às onze da noite e trancou o portão "para ninguém fugir".', 'Pegar a chave e levar %N até a porta', 'Escolher uma música para %N']
  },
  carne: {
    lu: 'rodizio churras boteco samba boliche baile restbr feira karaoke',
    nt: 'não come carne',
    a: [['{Ele|Ela} virou o cardápio procurando uma coisa, não achou, e fez cara de quem já esperava.', 'a busca no cardápio'], ['Tirava os pedacinhos de bacon da comida com precisão de relojoeir{o|a}.', 'o bacon retirado um a um'], ['Passou por um caminhão de frigorífico e pediu licença ao boi pintado na porta.', 'o respeito pelo boi pintado']],
    ce: 'Chegou uma porção de linguiça, cortesia. Bem no meio de vocês, estalando.',
    x: ['Dizer "come só a cebola, nem pega gosto"', '%N comeu a cebola. Pegava gosto. Vocês <dois|duas> souberam na mesma hora.'],
    r: [['Perguntar o que tem ali sem carne', 'Tinha mandioca. Tinha uma mandioca extraordinária. %N ergueu a última lasca em sua homenagem.'], ['Mandar a porção para a mesa animada do lado', 'A mesa do lado cantou para vocês. %N ficou rindo e dividiu o pão em duas partes iguais, medindo.']],
    er: 'ofereceu linguiça para quem não comia carne',
    fam: ['%F pôs três costelas no prato de %N: "aqui ninguém passa fome".', 'Trocar de prato com %N e elogiar a salada', 'Rir e dizer que é só hoje']
  },
  luto: {
    lu: 'praca parque feira boteco samba mercado rodizio cafe churras botanico',
    nt: 'ainda não consegue falar da mãe',
    a: [['Disse "minha mãe fazia assim" e emendou rápido em outro assunto.', 'o "fazia" no passado'], ['Usava uma aliança fina numa corrente, dessas de outra pessoa, e segurava quando ficava quiet{o|a}.', 'a aliança na corrente'], ['Passou por uma vitrine de Dia das Mães sem virar o rosto. Reto demais.', 'a vitrine que {ele|ela} não olhou']],
    ce: 'Uma vendedora de flores parou: "leva uma para a sua mãe, {moço|moça}". %N ficou com a mão no ar.',
    x: ['Perguntar da família até a história sair inteira', 'A história saiu. Saiu grande demais para aquele lugar, e %N passou o resto do tempo tentando guardar de volta.'],
    r: [['Comprar a flor e dizer que não precisa contar nada hoje', '%N ficou com a flor. Dois quarteirões depois, disse um nome, só o nome. Você repetiu o nome, para guardar.'], ['Agradecer à moça e contar uma bobagem da sua avó', 'A bobagem era boa. %N riu com o olho cheio e disse que um dia conta uma também.']],
    er: 'puxou o assunto de família na pior hora',
    fam: ['%F perguntou, na maior boa vontade, se os pais de %N vinham para o almoço de domingo.', 'Responder por cima: "domingo a gente é que vem aqui"', 'Deixar %N explicar']
  },
  pressa: {
    lu: 'padaria feira boteco boliche sebo cafe mercado rodizio churras restbr cinema',
    nt: 'se assusta com plano grande cedo demais',
    a: [['Um casal perto de vocês falou em casamento. {Ele|Ela} mexeu o gelo do copo com muita atenção.', 'a atenção repentina no gelo'], ['Quando você disse "ano que vem", {ele|ela} olhou para a porta. De leve.', 'o olho na porta com o "ano que vem"'], ['Contou que tem um colchão no chão há três anos "até decidir a cama".', 'a cama que {ele|ela} ainda não decidiu']],
    ce: 'O rapaz do balcão chamou: "e para o casal, o que vai ser?" A palavra casal ficou pairando.',
    x: ['Brincar com os nomes dos filhos de vocês', 'Eram três, e o do meio se chamava Dagoberto. %N ficou muito interessad{o|a} na saída de emergência.'],
    r: [['Dizer "calma, moço, a gente se conheceu agora"', '%N soltou uma gargalhada maior do que a frase merecia. Era alívio, e ficou bonito.'], ['Pedir por você e deixar a palavra passar', 'A palavra passou. %N acompanhou a saída dela e puxou a cadeira um pouco para o seu lado.']],
    er: 'escolheu o nome dos filhos no primeiro encontro',
    fam: ['%F perguntou para quando é o casamento, com uma caneta na mão.', 'Dizer que por enquanto é para quando sai a sobremesa', 'Entrar na brincadeira e escolher um mês']
  },
  trabalho: {
    nt: 'quer esquecer o trabalho quando sai dele',
    a: [['O celular {dele|dela} tocou com "NÃO ATENDER (chefe)" na tela e foi parar no fundo da bolsa.', 'o "não atender (chefe)"'], ['Ainda estava com o crachá. Quando notou, arrancou e guardou virado para baixo.', 'o crachá arrancado'], ['Ouviu alguém dizer "reunião" lá longe e piscou duas vezes.', 'as duas piscadas para "reunião"']],
    ce: 'A conversa caiu num buraco. Daqueles em que qualquer pergunta serve, e quase todas são ruins.',
    x: ['Perguntar quanto {ele|ela} ganha e aonde quer chegar na empresa', '%N respondeu com a voz do escritório. Teve até "alinhado". A pessoa que tinha vindo jantar foi embora ali.'],
    r: [['Perguntar o que {ele|ela} faz quando não tem que fazer nada', '%N pensou, sorriu e contou de uma cadeira na varanda. Era a cadeira o assunto que faltava.'], ['Pular no buraco: "alguma pergunta ruim?"', '"Qual é a sua planilha preferida?", tentou %N. Vocês ficaram um tempo fazendo perguntas ruins, e foi ótimo.']],
    er: 'fez entrevista de emprego no lugar de conversar',
    fam: ['%F puxou a cadeira: "e então, {rapaz|moça}, quais são os seus planos profissionais?"', 'Chamar %N para ver a jabuticabeira do quintal', 'Deixar a entrevista correr']
  },
  plateia: {
    lu: 'karaoke rodizio churras samba boliche estadio baile praca restbr feira t_quadra t_festa t_sorvete',
    nt: 'detesta ser o centro das atenções',
    a: [['{Ele|Ela} escolheu o canto mais escondido, de costas para todo mundo.', 'o canto escondido'], ['Quando alguém gritou o nome {dele|dela} na rua, era para outra pessoa, e mesmo assim {ele|ela} se abaixou.', 'a abaixada quando gritaram o nome'], ['No aniversário, contou, {ele|ela} tira férias.', 'as férias no próprio aniversário']],
    ce: 'Um animador de colete veio vindo com o microfone, procurando um casal para a brincadeira.',
    x: ['Levantar a mão e apontar para %N', '%N foi. Sorriu, imitou uma galinha para quarenta pessoas e voltou com o olhar de quem não estava mais ali.'],
    r: [['Fazer que não com a cabeça para o animador', 'Ele entendeu e seguiu para outro casal. Por baixo da mesa, %N fez um sinal de positivo que durou bastante.'], ['Ir você no lugar', 'Você imitou a galinha. %N chorou de rir num canto escuro, protegid{o|a}, e aplaudiu sem ninguém ver.']],
    er: 'ofereceu outra pessoa como voluntária para imitar galinha',
    fam: ['%F bateu o garfo no copo: "discurso! discurso de quem está chegando!"', 'Levantar e fazer você o discurso', 'Puxar o coro do discurso']
  }
};
const LIK = Object.keys(LI);
const LI_TEEN = ['foto', 'plateia'];

// lugares: s = desenho, c = preço (sua parte), m = tem mesa, h = humores que combinam, l = limites que aperta,
// ch = chegada, des = o que dá errado para quem tem aquele limite, em = frase para a história, xs/xn = lugar na versão da sogra e do neto
const LU = {
  praca: { dia: 1, i: '🌳', n: 'A pé, na praça', sub: 'Pipoca, banco e o movimento', c: 15, s: 'praca', h: ['sereno', 'bobo'], em: 'na praça', xs: 'na praça, em frente à igreja, com todo mundo de testemunha', xn: 'num parque de diversões',
    ch: ['A praça tinha pipoqueiro, dois bancos livres e um coral ensaiando longe demais para atrapalhar.', 'Era fim de tarde na praça. Um senhor alimentava pombos e brigava com um deles em particular.', 'Vocês deram a primeira volta na praça sem combinar nada. Na segunda já tinham um banco preferido.'] },
  rodizio: { i: '🍕', n: 'Rodízio de pizza', sub: 'Vinte sabores e nenhum juízo', c: 75, br: 1, s: 'mesa', m: 1, h: ['bobo', 'franco'], l: ['carne'], em: 'num rodízio de pizza', xs: 'num restaurante italiano finíssimo', xn: 'numa competição de comer pizza',
    ch: ['O rodízio estava lotado, e a primeira pizza que passou foi de estrogonofe com batata palha. A segunda, de sorvete.', 'O garçom do rodízio trouxe a plaquinha de "sim" e "não". Vocês passaram um tempo usando para conversar.', 'No rodízio, a mesa de vocês ficava na rota de todas as pizzas. Era uma avenida.'],
    des: ['Passaram calabresa, frango, lombo e carne-seca. %N fez que não com a cabeça oito vezes seguidas.', 'as oito pizzas recusadas'] },
  churras: { i: '🥩', n: 'Churrascaria', sub: 'Espeto, pão de alho e barulho', c: 120, br: 1, s: 'mesa', m: 1, h: ['franco'], l: ['carne', 'plateia'], em: 'numa churrascaria', xs: 'num almoço de família, com respeito', xn: 'num castelo onde só tinha carne',
    ch: ['A churrascaria tinha cheiro de domingo, e o homem da picanha andava pelo salão com autoridade.', 'Na churrascaria, o ponteiro do "aceito" já veio virado para cima. Ninguém consultou vocês.'],
    des: ['%N montou um prato lindo de alface, tomate e palmito, com a calma de quem já fez isso muitas vezes.', 'o prato só de salada'] },
  karaoke: { i: '🎤', n: 'Karaokê', sub: 'Ninguém canta bem, e é esse o combinado', c: 60, s: 'palco', m: 1, h: ['bobo'], l: ['plateia', 'hora'], em: 'num karaokê', xs: 'numa apresentação de coral', xn: 'num programa de TV ao vivo',
    ch: ['No karaokê, um contador de meia-idade cantava uma balada de olhos fechados. Ninguém respirou até ele acabar.', 'O karaokê tinha uma lista de 6 mil músicas e uma fila de três primas que cantavam sempre a mesma.'],
    des: ['Quando ofereceram o microfone, %N ficou muito interessad{o|a} no cardápio de cabeça para baixo.', 'o cardápio de cabeça para baixo'] },
  museu: { dia: 1, i: '🖼️', n: 'Museu', sub: 'Silêncio, quadro e banco no meio da sala', c: 20, s: 'museu', h: ['seco', 'sereno'], em: 'num museu', xs: 'numa exposição de arte sacra', xn: 'num museu de dinossauro, com um dinossauro solto',
    ch: ['No museu, um guarda acompanhava vocês de sala em sala, com o sapato rangendo no mesmo ritmo.', 'A primeira sala do museu tinha um quadro todo azul. Vocês ficaram na frente dele, cada <um|uma> esperando a outra pessoa falar primeiro.'] },
  padaria: { dia: 1, i: '🥖', n: 'Fila do pão às 7h', sub: 'Média, pão na chapa e cara de sono', c: 18, s: 'padaria', m: 1, h: ['seco', 'franco'], bom: ['hora'], em: 'na fila do pão, às sete da manhã', xs: 'num café da manhã colonial', xn: 'na primeira padaria do mundo',
    ch: ['Às sete da manhã a padaria só tem gente sincera. O pão saiu às 7h12, sob aplausos discretos.', 'Na fila do pão, uma senhora furou na frente de vocês com uma naturalidade que merecia estudo.'],
    bm: ['%N estava desperto às sete da manhã. Desperto de verdade, com bom humor e tudo.', 'o bom humor às sete da manhã'] },
  feira: { dia: 1, br: 1, i: '🥟', n: 'Pastel na feira', sub: 'Caldo de cana e disputa de sombra', c: 28, s: 'feira', h: ['bobo', 'sereno'], em: 'na feira, comendo pastel', xs: 'na quermesse da paróquia', xn: 'numa floresta de pastel',
    ch: ['Na feira, o homem do abacaxi chamou <os dois|as duas> de "freguesia" e deu um pedaço na ponta da faca.', 'O pastel chegou maior que o prato, com ar quente suficiente para um balão pequeno.'] },
  boteco: { i: '🍺', n: 'Mesa na calçada do boteco', sub: 'Cadeira de plástico e torresmo', c: 65, br: 1, s: 'mesa', m: 1, h: ['franco', 'bobo'], l: ['alcool', 'carne'], em: 'numa mesa de boteco na calçada', xs: 'num bistrô muito reservado', xn: 'num faroeste, com porta de vaivém',
    ch: ['A mesa do boteco ficava metade na calçada, metade na rua. Os carros pediam licença.', 'O garçom do boteco chamou vocês pelo nome errado a noite inteira, com muito carinho.'],
    des: ['O garçom deixou dois chopes sem ninguém pedir. O de %N ficou onde estava, suando.', 'o chope que ficou suando'] },
  cinema: { i: '🎬', n: 'Cinema', sub: 'Duas horas sem precisar falar', c: 55, s: 'cinema', h: ['seco', 'sereno'], em: 'no cinema', xs: 'numa sessão de filme religioso', xn: 'dentro de um filme',
    ch: ['No cinema, os trailers duraram mais do que alguns namoros. Vocês comentaram cada um aos sussurros.', 'A sessão estava quase vazia. O único outro espectador ria nas horas erradas, e vocês passaram a rir dele junto.'] },
  sebo: { dia: 1, i: '📚', n: 'Sebo com café nos fundos', sub: 'Poeira boa e bolo de fubá', c: 32, s: 'livros', m: 1, h: ['sereno', 'seco'], em: 'num sebo com café nos fundos', xs: 'numa biblioteca de advogados', xn: 'numa biblioteca mal-assombrada',
    ch: ['O sebo tinha um gato dormindo em cima da filosofia e um cheiro bom de papel e fubá.', 'No sebo, vocês combinaram de escolher um livro <um para o outro|uma para a outra> pela capa mais feia.'] },
  parque: { dia: 1, i: '🧺', n: 'Toalha no parque', sub: 'Sanduíche, formiga e sombra', c: 25, s: 'verde', h: ['sereno', 'bobo'], em: 'num piquenique no parque', xs: 'num jardim muito distinto', xn: 'na selva',
    ch: ['No parque, a toalha era pequena, e a formiga chegou antes de vocês abrirem o sanduíche.', 'Vocês estenderam a toalha perto do lago. Um pato veio, olhou o lanche e foi chamar os outros.'] },
  samba: { i: '🥁', n: 'Roda de samba', sub: 'Cadeira emprestada e coro garantido', c: 40, br: 1, s: 'palco', m: 1, h: ['bobo', 'franco'], l: ['hora', 'alcool'], em: 'numa roda de samba', xs: 'num sarau de família', xn: 'no Carnaval, em cima de um carro alegórico',
    ch: ['A roda de samba já estava no refrão quando vocês chegaram, e alguém passou duas cadeiras por cima das cabeças.', 'Na roda de samba, o senhor do cavaquinho tocava de óculos escuros e parecia dormir. Não errou uma.'],
    des: ['A roda prometia ir até as duas. %N fez uma conta no ar e ficou um pouco mais pálid{o|a}.', 'a conta feita no ar'] },
  boliche: { i: '🎳', n: 'Boliche', sub: 'Sapato alugado e dignidade em risco', c: 70, s: 'pistas', m: 1, h: ['bobo', 'franco'], em: 'no boliche', xs: 'num clube social', xn: 'num boliche de bola de fogo',
    ch: ['No boliche, os sapatos eram verdes, alugados e de tamanhos que ninguém usa desde os anos 70.', 'A bola escolhida por vocês pesava como um filho de cinco anos. A pista ao lado tinha uma família muito competitiva.'] },
  botanico: { dia: 1, i: '🌿', n: 'Jardim botânico', sub: 'Alameda, orquídea e placa em latim', c: 18, s: 'verde', h: ['sereno', 'seco'], em: 'no jardim botânico', xs: 'nos jardins de um palácio', xn: 'na Amazônia, com onça',
    ch: ['No jardim botânico, cada árvore tinha uma placa em latim, e vocês leram as primeiras fingindo sotaque.', 'A estufa das orquídeas embaçou os óculos de todo mundo. <Os dois|As duas> andaram um trecho às cegas.'] },
  planetario: { dia: 1, i: '🔭', n: 'Planetário', sub: 'Poltrona deitada e um universo no teto', c: 24, s: 'estrelas', h: ['sereno', 'seco'], em: 'no planetário', xs: 'numa missa campal, sob as estrelas', xn: 'no espaço, sem capacete',
    ch: ['No planetário apagaram a luz, o teto virou céu, e uma criança perguntou em voz alta se aquilo caía.', 'As poltronas do planetário deitam. A voz gravada do narrador é tão calma que três pessoas dormiram antes de Marte.'] },
  estadio: { dia: 1, i: '🏟️', n: 'Arquibancada', sub: 'Amendoim e grito em conjunto', c: 60, s: 'estadio', h: ['bobo', 'franco'], l: ['plateia'], em: 'na arquibancada de um jogo', xs: 'numa tribuna de honra', xn: 'na final da Copa do Mundo, dentro do gol',
    ch: ['Na arquibancada, o jogo era da terceira divisão e a paixão era da primeira. O amendoim já veio murcho.', 'Vocês sentaram atrás de um homem que narrava a partida inteira para ninguém. No fim do primeiro tempo, já narravam com ele.'],
    des: ['A câmera do telão veio passeando pela arquibancada. %N foi procurar uma coisa no chão até ela ir embora.', 'o mergulho para fugir do telão'] },
  baile: { i: '🪩', n: 'Baile com orquestra', sub: 'Bolero, valsa e mesa com toalha', c: 35, min: 45, s: 'baile', m: 1, h: ['sereno', 'bobo'], l: ['hora'], em: 'num baile com orquestra', xs: 'no baile de gala do clube', xn: 'num baile de máscaras com rei e tudo',
    ch: ['O baile tinha orquestra de verdade, com um trombonista que dormia nos boleros e acordava na nota dele.', 'No baile, as mesas tinham toalha, flor de plástico e um cinzeiro de recordação, que ninguém usa há trinta anos.'],
    des: ['Anunciaram que a segunda entrada da orquestra era à meia-noite. %N arregalou o olho, fazendo conta.', 'o susto com a meia-noite'] },
  cafe: { dia: 1, i: '☕', n: 'Café de esquina', sub: 'Mesa pequena, xícara grande', c: 30, fora: 1, s: 'mesa', m: 1, h: ['seco', 'sereno'], em: 'num café de esquina', xs: 'num salão de chá', xn: 'num café onde só entrava espião',
    ch: ['O café tinha seis mesas, uma vitrine de tortas e um dono que corrigia o sotaque dos clientes com gosto.', 'No café, escreveram os nomes de vocês errado nos copos. Trocaram de nome pelo resto do dia.'] },
  mercado: { dia: 1, i: '🧀', n: 'Mercado de rua', sub: 'Provar de tudo e não comprar quase nada', c: 25, fora: 1, s: 'feira', h: ['bobo', 'sereno'], em: 'num mercado de rua', xs: 'numa feira de antiguidades', xn: 'num mercado de piratas',
    ch: ['No mercado de rua, um vendedor de queijo cortava pedaços cada vez maiores enquanto vocês não decidissem.', 'O mercado tinha música, fumaça e uma barraca que vendia só tampas. Vocês demoraram nela.'] },
  restbr: { i: '🇧🇷', n: 'Restaurante brasileiro', sub: 'Coxinha com saudade', c: 85, fora: 1, s: 'mesa', m: 1, h: ['bobo', 'franco'], l: ['carne'], em: 'num restaurante brasileiro longe do Brasil', xs: 'num jantar na embaixada', xn: 'num pedaço do Brasil que boiou até lá',
    ch: ['O restaurante brasileiro tinha uma arara de gesso, uma bandeira e um cozinheiro que nunca foi ao Brasil.', 'No restaurante brasileiro, a coxinha custava o preço de um sapato. Você chorou um pouco na primeira mordida.'],
    des: ['Tudo no cardápio tinha carne, até o arroz. %N pediu "só o feijão" e o feijão veio com paio.', 'o feijão com paio'] }
};
const LUK = Object.keys(LU);

// ===================================================================
// 2. OS DESASTRES: viram causo contado aos amigos por décadas
// ===================================================================
// em: 'm' mesa, 'f' ar livre, 'd' lugar fechado, ou lista de lugares. t = o que acontece,
// op = [ação, efeito no clima, resultado], ti = nome do causo, f = o fato, x = o fato crescendo com os anos
const DE = {
  exgarcom: { em: 'm', ti: 'O garçom que era o ex',
    t: '[O garçom chegou, viu %N e deixou cair o bloquinho. Era o ex|A garçonete chegou, viu %N e deixou cair o bloquinho. Era a ex]. "Vocês vão querer o quê?", perguntou, olhando só para você.',
    op: [['Pedir com muita educação e deixar 20% de gorjeta', 12, 'A comida veio quente, rápida e com um coração de ketchup que ninguém soube interpretar. %N ficou olhando para você com gratidão.'], ['"O que você recomenda? Você conhece o gosto {dele|dela}"', 8, 'Silêncio. Depois <os três|as três> riram, na mesma hora, de nervoso. A recomendação estava certa.'], ['Pedir a lista de defeitos {dele|dela}', -12, 'A lista veio. Tinha verso. %N leu tudo e discordou só do item nove.', 'pedir a lista dos meus defeitos']],
    f: '[o garçom era o ex|a garçonete era a ex] {dele|dela}', x: ['[o garçom era o ex|a garçonete era a ex] {dele|dela} e a conta veio com uma carta', 'todos os garçons eram ex {dele|dela}', 'o restaurante inteiro era de ex, inclusive o maestro'] },
  sogracedo: { ti: 'A sogra por coincidência',
    t: 'Uma senhora de óculos escuros, lenço e jornal furado estava logo atrás de vocês. %N fechou os olhos: "mãe, eu estou te vendo".',
    op: [['Puxar uma cadeira para ela', 12, 'Ela ficou dez minutos, aprovou os seus sapatos e foi embora "sem ter vindo". %N quase chorou de alívio.'], ['Acenar para o jornal', 7, 'O jornal acenou de volta. A partir daí ela fez uma investigação honesta, de cadeira virada.'], ['Fingir uma ligação e ir para bem longe', -10, 'Você falou sozinh[o|a] no telefone por seis minutos. A senhora ouviu tudo e anotou.']],
    f: 'a mãe {dele|dela} apareceu disfarçada, com um jornal furado', x: ['a mãe {dele|dela} apareceu disfarçada de turista, com sotaque', 'a mãe {dele|dela} passou o encontro inteiro dentro de um arbusto', 'a mãe {dele|dela} desceu de um helicóptero para ver os sapatos'] },
  primaquest: { ti: 'A prima do questionário',
    t: '%N trouxe a prima, "só por segurança". A prima trouxe uma prancheta. A primeira pergunta era sobre dívidas; a segunda, sobre sonâmbulos na família.',
    op: [['Responder a tudo, com calma', 12, 'A prima carimbou a folha. Existia um carimbo. Ela se levantou, apertou a sua mão e deixou vocês em paz.'], ['Pedir para fazer perguntas também', 9, 'A prima não estava preparada. Tinha sonâmbulo na família deles. %N riu tanto que precisou de água.'], ['Dizer que só fala com advogado', -9, 'A prima sublinhou uma coisa duas vezes. %N passou o resto do tempo tentando ler o que era.']],
    f: 'a prima {dele|dela} veio junto e aplicou um questionário', x: ['a prima {dele|dela} aplicou uma prova com questão dissertativa', 'a prima {dele|dela} montou uma banca com três primas', 'a prima {dele|dela} exigiu exame de sangue e fiador'] },
  mesaerrada: { em: 'm', ti: 'A mesa errada',
    t: 'Você passou quinze minutos numa conversa ótima até a pessoa perguntar: "e a vaga é para quando?" Era uma entrevista de emprego. %N acenava da outra mesa.',
    op: [['Pedir desculpa aos dois lados e contar a verdade', 12, '%N quis saber se você passou na entrevista. Passou. Vocês brindaram à vaga que você recusou.'], ['Voltar para %N como se nada tivesse havido', -6, '%N deixou você se enrolar um pouco e perguntou: "e o salário, era bom?"', 'voltar para mim como se nada tivesse havido'], ['Chamar o entrevistador para a mesa', 8, 'Ele aceitou, coitado, estava sozinho. Aprovou %N na experiência e foi embora feliz.']],
    f: 'os primeiros quinze minutos foram na mesa errada, numa entrevista de emprego', x: ['a primeira meia hora foi na mesa errada, e saiu até com crachá', 'a primeira hora foi numa entrevista de emprego, e a vaga era de ministro', 'aquilo começou num emprego que durou três meses'] },
  alarme: { em: 'f', ti: 'O alarme do carro',
    t: 'O alarme de um carro disparou ao lado de vocês e não parou mais. Já fazia vinte minutos. O carro, descobriram, era de %N.',
    op: [['Conversar por mímica', 11, 'Vocês combinaram a sobremesa inteira por mímica. Quando o alarme parou, ninguém queria falar primeiro.'], ['Ajudar a achar a chave certa', 9, 'Eram dezenove chaves num chaveiro só. Era a décima nona. Uma rua inteira aplaudiu da janela.'], ['Fingir que não conhece {ele|ela}', -13, 'Você deu três passos para o lado e olhou uma vitrine. Era uma parede. %N viu.', 'fingir que não me conhecia']],
    f: 'o alarme do carro tocou por quarenta minutos', x: ['o alarme do carro tocou por duas horas e a polícia dançou', 'o alarme tocou tanto que virou toque de celular no bairro', 'o alarme está tocando até hoje, é só prestar atenção'] },
  calca: { ti: 'A calça que não aguentou',
    t: 'Você se abaixou para pegar uma moeda e a sua calça se abriu de ponta a ponta, com um som de zíper gigante. Todo mundo ouviu. %N também.',
    op: [['Amarrar o casaco na cintura e seguir a conversa', 10, '%N amarrou o {dele|dela} também, "para combinar". Vocês andaram o resto do tempo parecendo uma dupla.'], ['Anunciar "é ventilada, tem gente que paga"', 9, '%N precisou se sentar. Uma senhora ofereceu um alfinete e contou a vez dela.'], ['Andar de costas até a saída sem explicar', -7, 'Foram quarenta metros de costas. %N acompanhou de frente, muito educad{o|a}, sem entender o final.']],
    f: 'uma calça rasgou de ponta a ponta na hora de pegar uma moeda', x: ['uma calça rasgou com um estrondo que fez uma senhora se abaixar', 'uma calça rasgou e caiu, e vieram bombeiros com um lençol', 'uma calça explodiu e estilhaçou uma vidraça'] },
  temporal: { em: 'f', ti: 'O guarda-sol voador',
    t: 'O vento virou sem aviso. Um guarda-sol saiu do chão, passou por cima de vocês e foi embora com o lanche espetado.',
    op: [['Correr atrás do guarda-sol de mãos vazias, rindo', 11, 'Vocês não alcançaram o guarda-sol. Alcançaram uma marquise, com mais onze pessoas e um cachorro, e ficaram lá uma hora boa.'], ['Dividir o casaco como telhado', 10, 'Não protegeu ninguém. %N contou a chuva inteira que estava escorrendo no seu nariz.'], ['Reclamar da prefeitura', -8, 'Você falou da prefeitura até a chuva passar. A chuva demorou. A prefeitura não respondeu.']],
    f: 'um guarda-sol levantou voo com o lanche espetado', x: ['um guarda-sol levou o lanche, a mesa e uma cadeira', 'um guarda-sol levou um senhor até a outra esquina', 'aquilo era um furacão, e o lanche pousou em outro estado'] },
  caldo: { em: 'm', ti: 'A bandeja de caldo verde',
    t: 'O garçom tropeçou. A bandeja tinha seis cumbucas de caldo verde. As seis escolheram a mesa de vocês.',
    op: [['Tirar uma couve do cabelo {dele|dela} e ver se o garçom se machucou', 12, 'O garçom estava bem. %N achou bonito você perguntar por ele antes da camisa. Tinha linguiça no seu bolso.'], ['Pegar uma colher e provar da manga', 9, '"Falta sal", você disse. %N provou da própria manga e concordou.'], ['Exigir falar com o gerente, em pé, pingando', -10, 'O gerente veio. Você discursou pingando couve. %N pediu a conta e pediu desculpa ao garçom.']],
    f: 'o garçom derrubou uma bandeja inteira de caldo verde na mesa', x: ['foram duas bandejas de caldo e uma panela', 'o garçom, a bandeja e a panela industrial caíram na mesma hora', 'desceu uma enchente de caldo verde pela escada, com gente boiando'] },
  parabens: { em: 'm', ti: 'O aniversário que ninguém fez',
    t: 'As luzes piscaram e oito funcionários vieram cantando parabéns, com bolo, vela e chapéu. O aniversário era da mesa 9. Vocês eram a mesa 6.',
    op: [['Assoprar a vela e agradecer emocionad[o|a]', 9, 'Você fez um pequeno discurso. A mesa 9 cantou junto e só depois percebeu. O aniversariante se chamava Wesley e aceitou a sua fatia.'], ['Levar o bolo até a mesa 9, em cortejo', 11, '%N foi atrás batendo palma. Vocês foram convidad<os|as> para a festa de verdade e estão nas fotos.'], ['Dizer que é aniversário de %N', -11, '%N ganhou chapéu, bolo e a atenção de noventa pessoas. Assoprou a vela olhando fixo para você.', 'dizer que o aniversário era meu']],
    f: 'cantaram parabéns na mesa errada, com chapéu e tudo', x: ['cantaram parabéns três vezes na mesa errada e entregaram presente', 'a festa era para outra pessoa e acabou às seis da manhã', 'sobrou de herança um primo chamado Wesley'] },
  cartao: { em: 'm', ti: 'Os dois cartões',
    t: 'O seu cartão não passou. Você sorriu e tentou outro. Não passou. %N ofereceu o {dele|dela}. A maquininha apitou de um jeito triste.',
    op: [['Juntar as moedas em cima da mesa', 11, 'Faltavam umas moedas. Um senhor completou e pediu para ser convidado se desse certo.'], ['Oferecer-se para lavar a louça', 9, 'O dono achou graça e aceitou. Vocês lavaram onze panelas. %N seca melhor do que fala.'], ['Sair "para tirar dinheiro" e demorar uma hora', -13, 'O caixa ficava longe, era verdade. Mas uma hora é uma hora, e %N já conhecia a vida do garçom.']],
    f: 'nenhum cartão passou e a conta foi paga em moedas', x: ['nenhum cartão passou e foi preciso lavar trinta panelas', 'a dívida só foi quitada seis meses depois, com trabalho', 'o restaurante acabou entregue de papel passado para pagar a dívida ao contrário'] },
  pombo: { em: 'f', ti: 'O pombo ladrão',
    t: 'Um pombo pousou, avaliou os dois lanches e levou o seu inteiro, andando. Andando. Nem precisou voar.',
    op: [['Aceitar a derrota e dividir o lanche {dele|dela}', 10, '%N partiu o lanche na medida exata. O pombo voltou para ver se sobrava.'], ['Seguir o pombo a uma distância respeitosa', 9, 'Ele tinha família. Eram quatro. %N decidiu que o lanche foi bem empregado.'], ['Correr atrás dele gritando', -6, 'Você perdeu para um pombo em três ruas diferentes. %N filmou um pedaço e depois apagou, por pena.']],
    f: 'um pombo levou o lanche inteiro, andando', x: ['um bando de pombos levou o lanche e um tênis', 'o pombo voltou no dia seguinte com o troco', 'era uma águia, e o lanche era uma feijoada'] },
  noivado: { em: 'm', ti: 'O pedido de casamento da mesa ao lado',
    t: 'Na mesa ao lado, um homem se ajoelhou com um anel. Todo mundo calou. A moça disse: "Sérgio, a gente conversou sobre isso". Sérgio continuou ajoelhado, perto do seu pé.',
    op: [['Oferecer uma cadeira ao Sérgio', 11, 'Sérgio sentou, comeu a sua sobremesa e contou tudo. %N deu o conselho mais bonito da noite para um desconhecido.'], ['Começar uma conversa alta para disfarçar o silêncio', 8, 'Você escolheu falar de calha entupida. As mesas em volta entraram no assunto, agradecidas.'], ['Comentar "ainda bem que não é comigo"', -11, 'Sérgio ouviu. A moça ouviu. %N cobriu o rosto com o guardanapo e ficou lá.']],
    f: 'deu errado um pedido de casamento na mesa ao lado, e o Sérgio acabou na sobremesa', x: ['o Sérgio ficou até fechar e pediu carona', 'o Sérgio morou três semanas no sofá', 'o Sérgio é padrinho de todo mundo'] },
  alface: { ti: 'A alface',
    t: 'No espelho do banheiro, você descobriu uma folha de alface no dente da frente. Você nem lembrava de ter comido alface. Já eram duas horas de encontro.',
    op: [['Voltar e perguntar há quanto tempo {ele|ela} sabia', 10, '"Desde o oi", disse %N. "Eu estava torcendo por ela." Vocês fizeram uma despedida para a alface.'], ['Guardar o segredo e sorrir de boca fechada', -5, '%N perguntou se tinha dito algo errado. Você fez que não com a cabeça, de boca fechada, por mais uma hora.'], ['Contar a sua pior história de comida no dente', 9, '%N tinha uma pior, com feijão e uma foto de formatura. A foto existe. Está emoldurada.']],
    f: 'uma alface passou duas horas no dente da frente sem ninguém avisar', x: ['era um pé de alface inteiro', 'era uma salada completa, com tomate', 'a alface cresceu ali e hoje dá sombra'] },
  caricatura: { em: 'f', ti: 'A caricatura',
    t: 'Um caricaturista desenhou vocês sem pedir e entregou o papel com orgulho. Você tinha dois queixos. %N parecia um abajur. Custava uma mixaria.',
    op: [['Pagar e pedir para ele assinar', 10, '"Para o abajur e o amigo", ele escreveu. %N dobrou o desenho com um cuidado enorme.'], ['Desenhar o caricaturista de volta', 11, 'Ficou horrível. Ele adorou, pagou por ele e colou na barraca.'], ['Dizer que %N saiu igualzinh{o|a}', -10, '%N olhou o abajur. Olhou para você. "Igualzinh{o|a}", repetiu, guardando a informação.', 'dizer que o abajur era igualzinho a mim']],
    f: 'um caricaturista desenhou um abajur e dois queixos', x: ['a caricatura foi parar num museu de coisas feias', 'a caricatura virou outdoor na saída da cidade', 'a caricatura é procurada pela polícia de dois países'] },
  elevador: { em: 'd', ti: 'Quarenta minutos no elevador',
    t: 'O elevador do lugar parou entre dois andares. Dentro: vocês, um entregador e um bolo de casamento de três andares que tinha hora para chegar.',
    op: [['Organizar a defesa do bolo', 11, 'Vocês seguraram o andar de cima por quarenta minutos. O bolo chegou intacto. Os braços, não. Teve abraço coletivo.'], ['Jogar adivinhação com o entregador', 10, 'O entregador era muito bom. %N descobriu que você tem medo de cotonete e achou razoável.'], ['Apertar todos os botões, várias vezes', -9, 'O elevador desceu meio andar, por rancor. O bolo também. O entregador fechou os olhos.']],
    f: 'o elevador parou por quarenta minutos com um bolo de casamento dentro', x: ['o elevador parou por quatro horas e o casamento foi ali mesmo', 'foram dois dias no elevador, vivendo de bolo', 'nasceu uma criança no elevador, e ela se chama Térreo'] },
  camarao: { em: 'm', ti: 'O camarão',
    t: 'Tinha camarão no molho. Você descobriu pela boca, que foi crescendo. Quando falou "acho que é alergia", saiu "afo que é alerfia".',
    op: [['Pedir ajuda sem fingir que está tudo bem', 12, '%N tinha antialérgico na bolsa e uma calma de enfermaria. Ficou segurando gelo na sua boca e traduzindo você para o garçom.'], ['Continuar a história que estava contando', 8, 'Era uma história com muitos "p". %N levou você à farmácia às gargalhadas, de mão no seu ombro.'], ['Dizer "eftou ófimo" e pedir mais molho', -8, '%N chamou o garçom, o gerente e um médico da mesa 4, nessa ordem, sem consultar você de novo.']],
    f: 'o camarão do molho fez uma boca crescer até o tamanho de um travesseiro', x: ['a boca ficou tão grande que precisou de uma cadeira própria', 'a ambulância veio, e o motorista também comeu camarão', 'eram camarões do tamanho de um cachorro, e estavam vivos'] },
  cadeira: { em: ['boteco', 'feira', 'praca', 'samba', 'churras'], ti: 'A cadeira de plástico',
    t: 'A cadeira de plástico abriu as quatro pernas ao mesmo tempo, devagar, com você em cima. Deu para ver a sua cara mudando no caminho.',
    op: [['Continuar a frase, do chão', 11, 'Você terminou a frase deitad[o|a]. %N se deitou no chão também, para ouvir melhor. Vieram trocar a cadeira duas vezes.'], ['Agradecer à cadeira pelos serviços prestados', 9, '%N puxou uma salva de palmas. A cadeira foi recolhida com honras.'], ['Culpar o fabricante, a mesa e o país', -7, 'Você achou onze culpados. %N foi contando nos dedos e pediu uma cadeira de madeira.']],
    f: 'uma cadeira de plástico abriu as quatro pernas bem devagar', x: ['três cadeiras quebraram em sequência, feito dominó', 'a calçada inteira cedeu e apareceu um rio', 'aquilo derrubou o bar, a farmácia e um prédio do governo'] },
  audio: { ti: 'O áudio para a pessoa errada',
    t: 'Você foi ao banheiro e mandou um áudio para %A: "{ele|ela} tem um riso de foca, eu estou adorando". Mandou para %N. Lá de fora, veio o riso de foca.',
    op: [['Voltar e pedir uma cópia do riso', 12, '%N respondeu por áudio, a meio metro de você. Tinha onze segundos, só de foca. Você guardou.'], ['Mandar outro áudio, dizendo que falava de uma foca', 7, '"Que foca?", respondeu %N. Você inventou a foca inteira. Ela tinha nome e vivia em Santos.'], ['Apagar o áudio e jurar que era de outra pessoa', -9, '"Mensagem apagada", dizia a tela, entre vocês <dois|duas>, a noite inteira.']],
    f: 'o áudio sobre o riso de foca foi enviado para {o dono|a dona} do riso', x: ['o áudio do riso de foca foi parar no grupo da família', 'o áudio do riso de foca tocou no alto-falante do lugar', 'uma foca de verdade ouviu o áudio e veio'] },
  caramelo: { em: 'f', ti: 'O cachorro com recompensa',
    t: 'Um cachorro caramelo se juntou a vocês e não largou mais. Três quadras depois, viram o cartaz: "PROCURA-SE. Atende por Prefeito. Recompensa".',
    op: [['Levar o Prefeito em casa', 12, 'Uma senhora chorou, <os três|as três> choraram, e a recompensa era um bolo de cenoura. O Prefeito já tinha fugido de novo.'], ['Perguntar ao Prefeito se ele quer voltar', 9, 'Ele sentou na frente do cartaz e pensou. %N respeitou o tempo dele. Vocês foram <os três|as três>, devagar.'], ['Negociar o valor da recompensa por telefone', -10, 'Você estava em "e o que mais a senhora oferece?" quando %N pegou o telefone da sua mão.']],
    f: 'um cachorro perdido chamado Prefeito entrou no encontro e tinha recompensa', x: ['o Prefeito trouxe a câmara dos vereadores, eram doze cachorros', 'o Prefeito inaugurou uma praça naquele dia', 'o Prefeito foi reeleito e mandou carta'] },
  bloco: { em: 'f', br: 1, ti: 'O bloco fora de época',
    t: 'Uma bateria virou a esquina. Era um bloco de Carnaval, em agosto. Em dez segundos vocês estavam no meio dele, andando para um lado que ninguém escolheu.',
    op: [['Segurar a mão {dele|dela} para não se perder, depois de perguntar', 11, '%N gritou que sim por cima dos tambores. Vocês saíram cinco quadras depois, com colares que não eram seus.'], ['Assumir o estandarte que alguém entregou', 9, 'Você conduziu o bloco até uma rua sem saída. Ninguém ligou. Deram a volta cantando.'], ['Pedir silêncio à bateria', -9, 'A bateria interpretou como parte da música. %N foi levad{o|a} pela ala das baianas e voltou sozinh{o|a}.']],
    f: 'um bloco de Carnaval em agosto levou todo mundo por cinco quadras', x: ['o bloco foi parar em outra cidade', 'o bloco desfilou e ficou em segundo lugar', 'aquele agosto teve três Carnavais e um feriado'] },
  pegadinha: { ti: 'A pegadinha',
    t: 'Um homem vestido de cenoura saiu de uma lata de lixo gritando. Havia uma câmera atrás de uma planta. %N já tinha dado um golpe de guarda-chuva na cenoura.',
    op: [['Socorrer a cenoura', 11, 'Ele se chamava Edson, era o primeiro dia dele. %N pediu desculpa onze vezes. Edson autografou o guarda-chuva.'], ['Pedir para repetirem, você não pegou o ângulo', 8, 'Repetiram. %N atuou melhor na segunda. Edson, pior: já sabia do guarda-chuva.'], ['Processar todo mundo ali mesmo', -9, 'Você pediu nome completo e documento a uma cenoura. %N ficou assinando papéis de testemunha até tarde.']],
    f: 'uma cenoura de pegadinha levou um golpe de guarda-chuva', x: ['a cenoura chamou reforço: veio um brócolis', 'a pegadinha passou na TV por onze anos', 'a cenoura virou deputado e ainda manca'] },
  fantasia: { ti: 'A festa à fantasia que não era',
    t: '%N entendeu que era um encontro à fantasia. Não era. Apareceu de lagosta, com as duas garras, e parou na porta quando viu a sua camisa normal.',
    op: [['Pedir uma garra emprestada', 13, 'Você passou o encontro com uma garra. %N, com a outra. Dividiram o garfo, porque com garra é impossível.'], ['Dizer que a lagosta está no nível certo', 9, '%N fez uma reverência com barulho de espuma. Três crianças pediram foto e um garçom pediu desculpa pelo cardápio.'], ['Perguntar se dá para tirar', -11, 'Dava. Por baixo tinha um pijama. Ficou a dúvida de qual das duas roupas era pior.']],
    f: 'a lagosta apareceu, com garras e tudo, porque alguém entendeu que era à fantasia', x: ['a lagosta tinha dois metros e entalou na porta', 'a lagosta ganhou o prêmio de melhor fantasia num lugar sem concurso', 'a lagosta foi parar na panela e escapou por um triz'] },
  telao: { em: ['estadio'], ti: 'O telão',
    t: 'O telão mostrou vocês <dois|duas>, com um coração em volta. O estádio inteiro começou a pedir beijo. %N ficou olhando para cima, sem piscar.',
    op: [['Dar um aperto de mão solene para a câmera', 12, 'O estádio vaiou, depois aplaudiu de pé. %N apertou a sua mão com força e sussurrou "obrigad{o|a}".'], ['Apontar para o casal de velhinhos de trás', 11, 'Os velhinhos deram um beijo de cinema. Ele perdeu a dentadura, ela achou. Foi o lance do jogo.'], ['Fazer biquinho e esperar', -13, 'Você ficou de biquinho, em trinta metros de tela, por dez segundos. %N estudava o amendoim.']],
    f: 'o telão do estádio pediu um beijo e ganhou um aperto de mão', x: ['o jogo parou, e os jogadores também apertaram as mãos', 'o juiz deu cartão amarelo para o casal', 'o aperto de mão foi o gol do título'] },
  infantil: { em: ['cinema'], ti: 'A sessão infantil',
    t: 'Vocês entraram na sala errada. Era a sessão das quatro, de um esquilo que perdeu o pai. Noventa crianças. E ninguém de vocês conseguiu mais sair.',
    op: [['Chorar no fim, sem vergonha', 12, 'O esquilo achou o pai. %N soluçava. Uma menina de seis anos passou um lencinho e disse que da primeira vez ela também ficou assim.'], ['Dublar baixinho o vilão', 8, 'O vilão era um texugo. %N dublou a esposa do texugo. A fileira de trás achou melhor que o original.'], ['Sair no meio, por cima das crianças', -8, 'Foram catorze joelhinhos, três pipocas e um choro. Do lado de fora, %N queria saber do esquilo.']],
    f: 'a sala era a errada, e foi um esquilo órfão que fez todo mundo chorar', x: ['o esquilo fez a sala inteira se abraçar', 'o esquilo ganhou estátua na cidade', 'o esquilo foi ao casamento'] },
  ronco: { em: ['planetario', 'cinema', 'museu'], ti: 'O ronco',
    t: 'No escuro, no trecho mais bonito e silencioso, ouviu-se um ronco. Foi crescendo. Você acordou com ele. Era o seu.',
    op: [['Cochichar "perdi muita coisa?"', 10, '"Duas guerras e um cometa", cochichou %N. O casaco {dele|dela} estava em cima de você.'], ['Aplaudir, fingindo que era parte da apresentação', 8, 'Algumas pessoas aplaudiram junto. %N mordeu a manga até ficar sem ar.'], ['Acusar o senhor da frente', -9, 'O senhor da frente estava acordado. Virou-se inteiro, devagar. %N pediu desculpa pelos <dois|duas>.']],
    f: 'um ronco atravessou a parte mais silenciosa do programa', x: ['o ronco fez evacuarem a sala', 'o ronco foi registrado como tremor de terra', 'o ronco despertou um vulcão que estava quieto há séculos'] },
  desafio: { em: ['rodizio', 'churras'], ti: 'A noite em que a cozinha fechou',
    t: 'Você falou "duvido". %N levantou a manga. Quarenta minutos depois, os garçons faziam apostas e o dono veio ver de perto.',
    op: [['Propor empate no pedaço vinte e dois', 11, 'Vocês apertaram as mãos, com gordura. O dono pôs uma foto de vocês na parede, no lugar de um vereador.'], ['Perder com honra', 10, '%N ergueu o garfo e agradeceu aos pais. Você aplaudiu do chão, onde estava mais fresco.'], ['Esconder pizza no bolso para ganhar', -10, 'O bolso começou a transparecer. %N apontou com o garfo, sem raiva, só com decepção.']],
    f: 'uma aposta de quem comia mais fez a cozinha fechar mais cedo', x: ['o restaurante faliu naquela noite', 'mudaram a lei do rodízio por causa daquilo', 'o desafio está nos livros, entre duas batalhas'] },
  ultimopao: { em: ['padaria'], ti: 'A guerra do último pão',
    t: 'Sobrou um pão. Você, uma senhora de robe e um ciclista encostaram nele no mesmo segundo. %N assistia, com a média na mão.',
    op: [['Ceder para a senhora de robe', 11, 'Ela chamou você de "[menino|menina] de ouro", foi em casa e voltou com um bolo. %N comeu o bolo olhando para você.'], ['Propor par ou ímpar aos três', 9, 'O ciclista ganhou e, com a pressão, dividiu o pão em quatro. Foi a melhor fila do ano.'], ['Lamber o pão', -14, 'O pão ficou para você. O silêncio também. A senhora de robe fez o sinal da cruz.']],
    f: 'houve uma disputa pelo último pão, com uma senhora de robe e um ciclista', x: ['a disputa pelo pão durou a manhã toda, com reféns', 'a senhora de robe hoje é dona da padaria', 'foi a Batalha do Pão, tem até placa na esquina'] },
  fumaca: { em: ['churras', 'rodizio', 'boteco', 'karaoke', 'restbr'], ti: 'O alarme de incêndio',
    t: 'A cozinha soltou uma fumaça e o alarme disparou. Os chuveirinhos do teto ligaram todos. Ninguém gritou. Todo mundo pegou o próprio prato e saiu.',
    op: [['Salvar a sobremesa {dele|dela}', 11, 'Você saiu de lá ensopad[o|a], com um pudim no colo, sem um arranhão. No pudim. %N comeu na calçada, embrulhad{o|a} numa toalha de mesa.'], ['Abrir o guarda-chuva e continuar jantando', 10, 'Couberam <os dois|as duas> e meia travessa. Um bombeiro perguntou se podia provar.'], ['Sair correndo primeiro', -14, 'Você já estava do outro lado da rua quando lembrou. %N saiu dois minutos depois, ajudando uma avó.']],
    f: 'os chuveirinhos do teto ligaram e o jantar acabou na calçada', x: ['vieram quatro caminhões de bombeiro e um deles jantou', 'o fogo levou o telhado e salvaram só o pudim', 'aquilo queimou por três dias, e o pudim está no museu'] },
  sola: { ti: 'A sola do sapato',
    t: 'A sola do seu sapato começou a bater palma. Descolou da ponta ao calcanhar. A cada passo, uma mordida no chão.',
    op: [['Amarrar com o que tiver: cadarço, elástico, fé', 10, '%N ofereceu o elástico do cabelo de uma criança que passava. A criança supervisionou a obra.'], ['Fazer o sapato falar', 9, 'O sapato disse que estava com fome. %N conversou com ele por dois quarteirões e gostou mais dele do que de muita gente.'], ['Andar arrastando o pé e negar', -6, '"Machucou?" "Não." "É o sapato?" "Que sapato?" Foi uma longa caminhada.']],
    f: 'a sola de um sapato descolou e bateu palma até em casa', x: ['as duas solas descolaram e cada uma foi para um lado', 'o sapato falou, e tinha opinião política', 'o sapato chegou em casa antes de todo mundo'] },
  excursao: { em: ['museu', 'botanico', 'planetario', 'parque', 'estadio'], ti: 'As trinta crianças',
    t: 'Uma professora perguntou se vocês podiam "olhar um minutinho". Eram trinta crianças de colete. Ela foi buscar o ônibus e não voltou por uma hora.',
    op: [['Dividir em dois times e inventar regras', 12, 'Quando a professora voltou, havia hino, juiz e um tribunal. %N tinha uma criança em cada perna e a voz rouca.'], ['Contar as crianças, sem parar', 8, 'Deu trinta. Deu vinte e nove. Deu trinta e um. %N contou de trás para a frente e deu trinta de novo. Teve abraço.'], ['Dizer que vai ali e já volta', -14, '%N ficou com as trinta. Quando você voltou, com dois sorvetes, trinta e uma pessoas olharam.']],
    f: 'uma professora deixou trinta crianças de colete por uma hora', x: ['eram sessenta crianças, e uma delas mordia', 'a professora nunca mais voltou', 'uma das trinta mora lá em casa até hoje'] },
  abelha: { em: ['feira', 'botanico', 'parque', 'praca'], ti: 'A abelha no caldo',
    t: 'Uma abelha entrou no seu copo. Outra foi ver. Em um minuto, vocês eram um evento no calendário das abelhas.',
    op: [['Ficar imóvel e conversar sem mexer a boca', 10, 'Vocês passaram dez minutos ventríloqu<os|as>. %N contou a infância inteira sem mexer um lábio.'], ['Oferecer o copo e sair de fininho', 11, 'As abelhas aceitaram o acordo. De longe, vocês brindaram com copos vazios.'], ['Sacudir os braços e correr em círculos', -7, 'O círculo era pequeno e passava sempre por %N. Uma abelha desistiu, tonta.']],
    f: 'um enxame fez reunião dentro de um copo de caldo', x: ['o enxame tomou a barraca e pediu mais um', 'vieram os apicultores, a imprensa e uma rainha', 'o mel daquele dia foi vendido em pote por anos'] },
  iguais: { ti: 'As roupas iguais',
    t: 'Vocês chegaram com a mesma camisa. A mesma estampa, a mesma cor, o mesmo botão faltando. Um senhor perguntou a que horas a dupla começava a tocar.',
    op: [['Dizer que é às nove e perguntar o nome da dupla', 11, 'O senhor sugeriu "Serra & Sereno". Pediram uma palhinha. %N fez a segunda voz e não foi nada mal.'], ['Trocar um botão, para ficar exclusivo', 9, '%N deu o botão da ponta e ficou com o seu. Passou a noite conferindo se ainda estava lá.'], ['Fechar o casaco até o pescoço', -8, 'Fazia trinta e quatro graus. Você passou o encontro com a cor de uma lagosta cozida.']],
    f: 'as camisas eram iguais, e um senhor perguntou a que horas a dupla tocava', x: ['a dupla tocou, e tocou mal', 'a dupla fez turnê por seis cidades', 'a dupla ganhou disco de ouro e se separou por dinheiro'] },
  onibus: { ti: 'O ônibus errado',
    t: 'Vocês foram embora no mesmo ônibus, conversando. Conversaram tanto que o motorista avisou: "ponto final". Era outro município.',
    op: [['Procurar o que tem de bom ali', 12, 'Tinha uma quermesse. Tinha pescaria, e %N ganhou um pato de porcelana. O último ônibus de volta foi às onze.'], ['Pedir ao motorista para voltar conversando também', 9, 'Seu Valdir contou os trinta anos de linha dele. %N perguntou da filha. Vocês sabem o nome de todos os netos.'], ['Descobrir de quem foi a culpa', -10, 'Foi sua. Demorou o caminho inteiro de volta para ficar provado, com horários.']],
    f: 'o ônibus errado foi parar em outro município', x: ['o ônibus errado atravessou o estado', 'o ônibus chegou na fronteira e pediram passaporte', 'o motorista virou padrinho e o ônibus foi junto na lua de mel'] },
  bolatras: { em: ['boliche'], ti: 'A bola para trás',
    t: 'Você tomou distância, balançou o braço e soltou a bola. Para trás. Ela passou por baixo de quatro cadeiras e derrubou uma pilha de sapatos verdes.',
    op: [['Contar os sapatos: "strike"', 11, 'O rapaz do balcão marcou no placar. %N tentou repetir a jogada a noite toda, de propósito, sem conseguir.'], ['Ir devolver os sapatos por número', 10, '%N ajudou. Tinha um par 52. Ninguém ali conhecia ninguém 52, e vocês ficaram pensando nele.'], ['Dizer que a pista está torta', -8, 'Trouxeram um nível. A pista estava reta. %N olhou para o nível com pena de você.']],
    f: 'a bola de boliche foi para trás e fez strike nos sapatos', x: ['a bola foi para trás e saiu pela porta', 'a bola desceu a avenida e parou no fórum', 'a bola ainda está rodando, e tem prefeito com medo dela'] },
  microfone: { em: ['karaoke', 'samba', 'baile'], ti: 'O microfone aberto',
    t: 'Você cochichou para %N que o cantor parecia "um bode com saudade". O microfone ao seu lado estava aberto. O cantor parou. O salão inteiro olhou.',
    op: [['Subir lá e cantar pior', 12, 'Você cantou muito pior. O bode com saudade aplaudiu de pé e pagou uma rodada de guaraná. %N ficou rouc{o|a} de gritar o seu nome.'], ['Pedir desculpa no microfone', 10, 'Foi uma desculpa bonita. Ele aceitou e dedicou a próxima "ao bode que existe em cada um".'], ['Apontar para %N', -14, 'O salão olhou para %N. %N olhou para você. O bode, magoado, retomou do refrão.', 'apontar para mim']],
    f: 'o microfone estava aberto na hora de comparar o cantor com um bode', x: ['o cantor desafiou para um duelo e perdeu por um verso', 'o bode virou apelido, depois marca, depois disco', 'havia um bode de verdade, e ele também se ofendeu'] },
  tamborim: { em: ['samba'], ti: 'O tamborim',
    t: 'Alguém pôs um tamborim na sua mão e sumiu. Você deu uma batida. A roda inteira parou, virou e esperou a segunda.',
    op: [['Dar a segunda, com convicção', 11, 'Estava errada, mas era convicta. A roda mudou o samba para combinar com ela. %N dançou o erro inteiro.'], ['Passar para %N com um "vai você"', -4, '%N tocava. Tocava bem demais. Você ficou batendo palma fora do tempo durante quarenta minutos.'], ['Devolver para o senhor do cavaquinho, com as duas mãos', 9, 'Ele recebeu com um aceno e mandou servir um caldinho para vocês. Disse que respeito também é ritmo.']],
    f: 'um tamborim mudou de mãos e o samba inteiro parou para esperar', x: ['o tamborim errou tanto que nasceu um ritmo novo', 'o tamborim foi gravado e tocou no rádio', 'aquele tamborim abriu o Carnaval do ano seguinte'] },
  estatua: { em: ['museu', 'praca', 'botanico'], ti: 'A estátua viva',
    t: 'Vocês passaram vinte minutos criticando uma estátua muito feia. No fim, ela pediu licença, desceu do pedestal e foi almoçar.',
    op: [['Correr atrás e se desculpar com ela', 11, 'O nome dela era Neide, e o cobre era tinta de bolo. Ela almoçou com vocês, parada, por costume.'], ['Ficar no pedestal até ela voltar', 9, 'Você segurou onze minutos. %N pôs três moedas no seu pé e tirou uma para o ônibus.'], ['Manter a crítica', -9, '"Mas o nariz continua errado", você disse. A estátua ouviu. Estátua também tem mãe.']],
    f: 'a estátua feia era uma pessoa e saiu para almoçar', x: ['a estátua era o prefeito, trabalhando', 'eram seis estátuas, e elas fizeram greve', 'a estátua se apaixonou e até hoje manda cartão, de bronze'] },
  tinta: { em: ['praca', 'parque', 'botanico', 'estadio'], ti: 'O banco pintado',
    t: 'Vocês sentaram num banco e conversaram por uma hora. Na hora de levantar, a placa "tinta fresca" estava colada nas costas {dele|dela}.',
    op: [['Mostrar as suas costas: também listradas de verde', 11, 'Vocês combinavam. Foram embora de ônibus, em pé, e um menino perguntou se eram zebras de mato.'], ['Assinar o banco, embaixo da marca', 10, 'Duas marcas de gente e dois nomes. Passaram outra demão no mês seguinte, mas dá para sentir com o dedo.'], ['Perguntar se a camisa {dele|dela} era cara', -9, 'Era. Era da irmã. %N começou a escrever uma mensagem para ela, apagou e começou de novo.', 'perguntar se a minha camisa era cara']],
    f: 'o banco estava com tinta fresca, e a placa ficou nas costas', x: ['a tinta nunca saiu e virou marca de família', 'foi preciso serrar o banco para soltar todo mundo', 'o banco foi junto para casa e está na sala'] }
};
const DEK = Object.keys(DE);

// ===================================================================
// 3. JEITO: situações pequenas em que o tom conta (uma saída por humor)
// ===================================================================
// t = situação; s/b/c/f = saída seca, boba, calma e franca: [o que você faz, o que acontece quando combina]
const JE = [
  { t: 'A conversa acabou de repente. Ficou um silêncio de elevador, com cada pessoa olhando um ponto diferente do nada.',
    seco: ['"Esse silêncio custou caro. Vamos aproveitar."', '%N aproveitou. Trinta segundos depois, disse "valeu cada centavo", e a conversa voltou melhor.'],
    bobo: ['Fazer o barulho do elevador chegando', '"Terceiro andar: utilidades do lar", respondeu %N na hora. Vocês subiram até o décimo primeiro.'],
    sereno: ['Deixar o silêncio quieto e olhar o movimento', 'O silêncio foi virando descanso. %N suspirou: "que bom, eu não precisava inventar nada".'],
    franco: ['"Fiquei nervos[o|a] e sumiu tudo. E você?"', '"Eu também. Estou há dez minutos pensando no que fazer com a mão." A mão ganhou um copo e tudo andou.'] },
  { t: 'Um vendedor de rosas parou na frente de vocês e não foi embora. "Uma rosa para o casal?"',
    seco: ['Comprar uma, entregar e dizer "pronto, resolvido"', '%N guardou a rosa no bolso da camisa. "Recibo eu pego depois", disse, muito feliz por dentro.'],
    bobo: ['Comprar uma e pôr atrás da própria orelha', '%N exigiu uma também. Ficaram <os dois|as duas> de rosa na orelha, e o vendedor vendeu mais nove.'],
    sereno: ['Perguntar ao moço como foi o dia dele', 'O dia tinha sido comprido. Ele sentou um minuto, contou e deu uma rosa de graça para %N, que ficou olhando para você.'],
    franco: ['"Não sei se {ele|ela} gosta de rosa. Gosta?"', '"De girassol", respondeu %N. O vendedor prometeu para a próxima. "Que próxima?", você perguntou. "A nossa", disse %N.'] },
  { t: 'Uma criança virou para trás e está encarando vocês, com molho no rosto, há uns três minutos.',
    seco: ['Encarar de volta, com a mesma seriedade', 'Foi um duelo justo. A criança piscou primeiro. %N registrou a hora da vitória.'],
    bobo: ['Vesgar os olhos e encher as bochechas', 'A criança riu, %N riu, a mãe da criança pediu desculpa por algo que não entendeu.'],
    sereno: ['Dar um tchauzinho e oferecer um guardanapo', 'A criança limpou a testa, onde não havia molho, e devolveu o guardanapo. %N derreteu um pouco.'],
    franco: ['"Posso ajudar?"', '"Vocês são namorados?", perguntou a criança. "A gente está vendo isso agora", disse %N. A criança achou justo.'] },
  { t: 'Vocês falaram ao mesmo tempo. "Desculpa, fala." "Não, fala você." Ao mesmo tempo, de novo. Já foram quatro vezes.',
    seco: ['Levantar a mão e pedir a palavra', '"A palavra é sua por três minutos", disse %N, olhando um relógio que não usava. Você estourou o tempo.'],
    bobo: ['Continuar em coro, de propósito', 'Saiu uma frase inteira em coro, sobre pão. Ninguém entende até hoje como <os dois|as duas> sabiam o final.'],
    sereno: ['Fazer sinal de "pode ir" e esperar mesmo', '%N foi. Contou devagar, com as pausas que queria. Quando terminou, perguntou da sua e esperou também.'],
    franco: ['"A sua era melhor. A minha era sobre o tempo."', '"A minha também", confessou %N. Vocês pularam o tempo e foram direto para o que importava.'] },
  { t: 'Passou uma pessoa conhecida sua, parou, olhou para %N e perguntou alto: "e aí, é {o namorado|a namorada}?"',
    seco: ['"É {meu advogado|minha advogada}."', '%N apertou a mão da pessoa e disse "não responda mais nada". Você foi defendid[o|a] até o fim da noite.'],
    bobo: ['"A gente é uma dupla de detetives"', '%N já estava olhando o chão atrás de pegadas. A pessoa saiu devagar, sentindo-se suspeita.'],
    sereno: ['Sorrir e apresentar %N pelo nome', 'Só o nome, inteiro, bem dito. %N agradeceu depois: "você falou do jeito que a minha família fala".'],
    franco: ['"É a primeira vez que a gente sai. Estou gostando."', '%N ficou vermelh{o|a} até a orelha. A pessoa disse "opa" e foi embora na ponta do pé.'] },
  { t: '%N perguntou, do nada: "me conta uma coisa que quase ninguém sabe sobre você".',
    seco: ['"Eu não gosto de brigadeiro. Mantenha a calma."', '%N olhou para os lados. "Eu não ouvi isso. Você precisa de proteção?"'],
    bobo: ['Imitar a sua mãe atendendo o telefone', 'Você fez a voz de telefone e a voz de quando é engano. %N fez a {dele|dela}. As duas mães se dariam bem.'],
    sereno: ['Contar que você ainda dorme com a luz do corredor acesa', '%N não riu. "A minha é a da cozinha", disse. E ficou um silêncio bom, com duas luzes acesas.'],
    franco: ['Contar que quase desistiu de vir hoje', '"Eu também. Cheguei a tirar o sapato." Ficaram olhando para o sapato, que estava no pé.'] },
  { t: 'Você reparou, tarde demais, que a sua roupa está do avesso. A etiqueta balança na frente, com o preço.',
    seco: ['Informar o valor e dizer que aceita proposta', '%N ofereceu a metade, à vista. Vocês fecharam com um aperto de mão e um café incluso.'],
    bobo: ['Desfilar a coleção Avesso', 'Você foi até o poste e voltou. %N narrou o desfile em francês inventado e pediu bis.'],
    sereno: ['Deixar como está e ir até o fim assim', '%N, sem dizer nada, dobrou a gola da própria camisa para dentro. Agora eram <dois|duas>.'],
    franco: ['"Eu troquei de roupa cinco vezes para dar nisso"', '"Sete", disse %N, levantando a mão. Aí você viu que a meia {dele|dela} também estava do avesso.'] },
  { t: 'Começou uma garoa fininha, daquelas que não justificam nada, mas também não param.',
    seco: ['"Vou considerar isso um elogio da natureza"', '"Sóbrio, discreto, um pouco úmido", completou %N. Vocês avaliaram a garoa com três estrelas.'],
    bobo: ['Abrir um guarda-chuva imaginário para <os dois|as duas>', '%N reclamou que você estava segurando muito alto. Você baixou. Um homem de verdade desviou do guarda-chuva.'],
    sereno: ['Dar o lado mais coberto para {ele|ela}, sem comentar', '%N reparou. Trocou de lado na metade do caminho, também sem comentar.'],
    franco: ['"Meu cabelo vai ficar horrível. Estou avisando."', 'Ficou horrível. %N olhou com calma, deu a volta e disse que gostava mais da versão com garoa.'] },
  { t: '%N contou uma história comprida, com muitos personagens, e no fim parou: "eu esqueci por que estava contando isso".',
    seco: ['"Eu estava torcendo pelo primo"', '"Todo mundo torce. Ele não merece", disse %N. O primo voltou à conversa mais três vezes.'],
    bobo: ['Inventar um final com um avestruz', 'O avestruz resolvia tudo. %N adotou o final e vai contar assim para a família.'],
    sereno: ['Refazer o caminho com {ele|ela}, do começo', 'Voltaram até a parte do ônibus e estava ali o motivo. %N olhou espantad{o|a}: "você estava ouvindo mesmo".'],
    franco: ['"Eu me perdi no segundo Carlos"', '"São três Carlos", disse %N, e desenhou uma árvore. Ficou claro que o problema da família é o do meio.'] },
  { t: 'Uma senhora muito elegante tropeçou, se equilibrou, viu que vocês viram e continuou andando de cabeça erguida.',
    seco: ['Comentar baixinho: "nota nove, faltou o pouso"', '%N deu nove e meio pela recuperação. Os jurados divergiram até a sobremesa.'],
    bobo: ['Tropeçar igual, em solidariedade', '%N tropeçou também. A senhora olhou para trás, viu <os dois|as duas> e agradeceu com o queixo.'],
    sereno: ['Ir ver se ela está bem e voltar', 'Ela estava ótima e só queria reclamar da calçada. %N guardou o seu lugar e, quando você voltou, sorriu sem dizer por quê.'],
    franco: ['Admitir que você caiu assim ontem', '"Onde?" "Na escada do banco." "Machucou?" "O orgulho." %N quis ver o joelho. Tinha um roxo no joelho.'] },
  { m: 1, t: '%N olhou para você e perguntou, direto: "e aí, está gostando ou está só sendo educad[o|a]?"',
    seco: ['"Educad[o|a] eu sou com o dentista"', '%N levou dois segundos e deu uma risada pelo nariz, que é a risada de verdade {dele|dela}.'],
    bobo: ['Mostrar o placar com os dedos: nove', '"Nove de dez?" "De nove." %N recontou os seus dedos um por um, com desconfiança.'],
    sereno: ['"Estou. Eu demoro para dizer, mas estou."', '"Eu espero", disse %N, e serviu mais água para vocês, com calma, até a borda.'],
    franco: ['"Gostando. E morrendo de medo de falar besteira."', '"Você já falou duas", disse %N. "Fiquei por causa da segunda."'] },
  { t: 'O celular de vocês apitou ao mesmo tempo. Era a operadora, com a mesma promoção.',
    seco: ['"Também foi ela que nos apresentou"', '"Vou chamar para o casamento", disse %N, e parou, e olhou para o chão, e deixou a frase lá.'],
    bobo: ['Atender em voz alta: "alô, amor da minha vida?"', '%N disputou a ligação. A operadora, que era um robô, perguntou se podia ajudar em algo mais.'],
    sereno: ['Desligar o seu e guardar', '%N desligou o {dele|dela} também. O mundo continuou, um pouco mais longe.'],
    franco: ['"Ignora. Eu quero ouvir o resto da história."', '%N demorou para continuar. Estava ocupad{o|a} gostando da frase.'] },
  { m: 1, t: 'Veio a hora de escolher alguma coisa para beber, e a moça ficou esperando. %N disse "escolhe você por mim, quero ver".',
    seco: ['"Água. Eu não corro riscos"', '"Com ou sem gás?", testou %N. "Isso já é intimidade." Veio com.'],
    bobo: ['Pedir o que tiver o nome mais ridículo', 'Chegou uma "Explosão do Caju". Tinha guarda-chuva, espuma e som. %N ficou com o guarda-chuva.'],
    sereno: ['Pedir o que {ele|ela} ficou olhando no copo da mesa do lado', '%N abriu a boca e fechou. Era limonada com capim-santo. "Você reparou", disse.'],
    franco: ['"Não faço ideia. O que você quer de verdade?"', '"Leite com chocolate", disse %N, aliviad{o|a}, depois de anos pedindo café para parecer adult{o|a}.'] },
  { t: 'Um senhor pediu licença para contar uma piada. A piada durou onze minutos. No final, não havia final.',
    seco: ['Aplaudir devagar e perguntar se tem o volume dois', 'Tinha. %N chutou você por baixo do banco, de leve, com muita afeição.'],
    bobo: ['Rir tanto que ele fica sem entender', '%N entrou na risada por contágio. O senhor saiu dali um artista.'],
    sereno: ['Agradecer pela história', 'O senhor apertou a mão de vocês <dois|duas>, demorado. %N disse que ele devia morar sozinho e que você tinha feito bem.'],
    franco: ['"Eu não entendi, o senhor pode explicar?"', 'Ele também não tinha entendido. Contou isso rindo. Era a melhor parte, e %N a repetiu o caminho todo.'] }
];

// confidência do segundo encontro (e o que a pessoa quer da vida)
const CONF = [
  { t: '%N ficou quiet{o|a} e depois disse: "faz um tempo que eu não saio com ninguém. Eu tinha desaprendido".', o: 'Perguntar como é voltar a sair', r: '"Dá medo e dá fome", disse %N. "Hoje deu mais fome." E contou o resto, devagar, sem você precisar puxar.' },
  { t: '%N contou que passou anos num curso que odiava só para não decepcionar a família. Falou olhando para a mão.', o: 'Perguntar em que dia {ele|ela} desistiu', r: 'Era uma terça. Tinha chovido. %N lembrava a cor do guarda-chuva. "Ninguém nunca perguntou do dia", disse.' },
  { t: '"Eu falo sozinh{o|a} em casa", disse %N. "Muito. Às vezes eu discordo."', o: 'Perguntar quem costuma ganhar', r: '"Depende do assunto. Em dinheiro, ela. Em comida, eu." {Ele|Ela} parecia mais leve depois de contar, tipo mala que passou no peso.' },
  { t: '%N contou do irmão com quem não fala há seis anos, por causa de um terreno que ninguém nem quis.', o: 'Ficar ouvindo até {ele|ela} terminar', r: 'Terminou no nome do irmão. %N olhou o celular, não ligou, mas deixou o contato aberto na tela por um tempo.' },
  { t: '"Eu finjo que gosto de viajar sozinh{o|a}", disse %N. "Eu odeio. Fico contando as coisas para o garçom."', o: 'Pedir para ouvir o que o garçom ouviu', r: 'Foram três cidades e uma tempestade, contadas inteiras. O garçom teve sorte, e agora você.' },
  { t: '%N disse que tem uma coisa guardada na gaveta há dois anos: uma carta de emprego em outra cidade. "Eu nunca respondi."', o: 'Perguntar o que {ele|ela} sente quando abre a gaveta', r: '"Alívio de não ter ido", disse %N, e ficou surpres{o|a} de ouvir a própria voz dizendo isso.' }
];
const QU = {
  serio: { nt: 'quer uma coisa firme',
    dica: [['No fim, soltou que gostaria de "parar de contar a mesma história para gente nova".', 'a vontade de parar de recomeçar'], ['No fim, comentou que anda olhando panelas. "Panela boa, dessas que duram mais que a gente."', 'a panela que dura mais que a gente'], ['No fim, contou que na casa dos avós as escovas de dente ficam no mesmo copo há cinquenta anos. "Eu acho isso o máximo."', 'as escovas no mesmo copo'], ['No fim, perguntou se você era de ficar ou de passar. Disse que era só curiosidade, e esperou a resposta.', 'a pergunta sobre ficar ou passar']],
    r: ['"Eu quero alguém para brigar pelo controle remoto por trinta anos", disse %N. "Queria ver se é você."', '"Eu quero namorar", disse %N. "Pronto. Ensaiei uma versão mais bonita, mas era isso."', '"Eu já falo de você para a moça da padaria", disse %N. "Seria bom ter uma palavra."'] },
  calma: { nt: 'quer ir devagar',
    dica: [['No fim, disse que gosta de coisa que "vai ficando". Citou o sofá e um cachorro que veio passar o fim de semana em %y11.', 'as coisas que vão ficando'], ['No fim, contou que levou dois anos para escolher a cor da sala. "E acertei."', 'os dois anos escolhendo a cor da sala'], ['No fim, falou que não confia em planta que cresce rápido.', 'a desconfiança de planta apressada'], ['No fim, disse que lê o cardápio inteiro até quando já sabe o que quer.', 'o cardápio lido inteiro']],
    r: ['"Eu quero. Mas eu sou do tipo que experimenta o sapato três vezes", disse %N. "Me dá mais um tempo?"', '"Eu estou indo para esse lado", disse %N. "De escada. O elevador me dá nervoso."', '"Pergunta de novo quando esfriar", disse %N. "Eu gosto da resposta. Só não quero dizer correndo."'] },
  leve: { nt: 'não procura compromisso',
    dica: [['No fim, disse que a parte favorita de qualquer viagem é não saber o hotel do dia seguinte.', 'o gosto por não saber o dia seguinte'], ['No fim, contou que o contrato do aluguel é de seis meses, sempre. "Mais que isso me dá coceira."', 'o aluguel de seis em seis meses'], ['No fim, disse que nunca terminou um calendário. Compra em janeiro e perde em março.', 'o calendário perdido em março'], ['No fim, falou que gosta de chegar tarde nas festas e sair cedo, enquanto está bom.', 'o gosto por sair enquanto está bom']],
    r: ['"Eu gosto muito de você e não quero namorar", disse %N, com cuidado. "Preferi dizer do que deixar você descobrir."', '"Do jeito que está, está ótimo para mim", disse %N. "Se para você não estiver, eu entendo. De verdade."', '"Eu não sou de namorar agora", disse %N. "Não tem nada errado com você. Eu conferi."'] }
};

// despedida: a pista está no corpo. a = clima alto, m = morno, b = baixo
const FIMC = {
  a: ['Na hora de ir embora, %N já tinha dito tchau duas vezes e continuava ali, mexendo no zíper.', 'O carro {dele|dela} chegou. %N fez sinal para o motorista esperar e não disse para quê.', 'Vocês pararam na esquina. %N chegou um passo mais perto do que a conversa pedia.', 'Na despedida, %N disse "bom, então é isso" três vezes, e nenhuma delas pareceu ser isso.', '%N disse que precisava ir e sentou de novo.', '%N perguntou se você tinha chegado bem. Vocês ainda estavam ali, <os dois|as duas>, na mesma calçada.', 'O ônibus {dele|dela} passou. Passou outro. %N acenou para o segundo, por educação.'],
  m: ['Na hora de ir embora, %N sorriu com a bolsa atravessada no peito, segurando a alça com as duas mãos.', '%N disse que foi bom, olhou o ponto de ônibus, olhou para você e ficou no meio do caminho entre as duas coisas.', 'Na esquina, %N balançou nos calcanhares. Podia ser frio. Podia ser dúvida.', '%N falou do horário, depois falou de um filme, depois do horário de novo.', '%N ficou procurando a chave por mais tempo do que uma chave precisa. Depois achou, e pareceu não saber se era bom.', '"Então tá", disse %N. E ficou esperando para ver o que cabia depois do "então tá".'],
  b: ['Na hora de ir embora, %N já estava com a chave na mão e o corpo virado para a rua.', '%N olhou o celular três vezes seguidas. Ninguém tinha mandado nada.', '%N disse "nossa, olha a hora" sem olhar a hora.', 'Na despedida, %N ofereceu a mão. Inteira, esticada, a um metro de distância.', '%N vestiu o casaco, fechou até em cima e deu dois passos antes de lembrar do tchau.', '%N já tinha chamado o carro. Viu você olhar a tela e virou o celular, sem graça.']
};
const FIMOK = {
  beijo: ['"Posso te beijar?", você perguntou. %N disse que estava esperando essa pergunta desde a metade do encontro. Foi um beijo curto, e depois outro para conferir.', '"Eu queria te beijar. Pode?" %N respondeu chegando perto. Alguém buzinou na rua, e vocês acharam que era de incentivo.', 'Você perguntou. %N disse "pode, mas eu estou com gosto de comida". Você também estava. Combinou.', '"Eu posso?", você começou. "Pode", disse %N, antes do verbo. O verbo ficou para depois.', '%N disse que sim e fechou os olhos cedo demais. Vocês riram, <os dois|as duas>, e aí é que foi bom.'],
  mais: ['"Esse eu ia pedir", disse %N, e já estava perto.', 'Foi um beijo de quem já conhece o caminho. Uma janela acendeu no prédio da frente e apagou, por respeito.', '%N contou até três antes, em voz alta. No dois já não aguentou.'],
  maism: ['%N deu um beijo rápido e disse que estava com a cabeça longe. Apertou a sua mão, para você saber que não era com você.', 'Foi um beijo curto, no canto da boca. "Hoje eu estou cansad{o|a}", disse %N, e era verdade.'],
  naoainda: ['Você perguntou se podia dar um beijo. %N pensou de verdade antes de responder: "hoje ainda não. Mas pergunta de novo outro dia".', '"Pode ser na próxima?", respondeu %N, com cuidado, vendo o que o seu rosto ia fazer com isso.'],
  nao: ['Você perguntou se podia dar um beijo. "Não", disse %N, com gentileza e sem dúvida nenhuma.', '%N respondeu que não, que tinha sido um encontro simpático, e que preferia ficar por ali.'],
  abraco: ['Foi um abraço de três segundos que durou oito. "Me avisa quando chegar", você pediu. %N avisou, com uma foto da porta.', 'Vocês se abraçaram do lado errado, erraram a cabeça e acertaram na segunda. %N mandou mensagem do ônibus: "cheguei. No ônibus. Mas já avisei".'],
  espera: ['Vocês esperaram a condução juntos. Passaram duas, e ninguém fez sinal para nenhuma.', 'Ficaram na calçada até o último ônibus. %N sentou na janela e deu tchau até a curva.'],
  proximo: ['"Sexta que vem?", você perguntou. "Quinta", disse %N. "Sexta é longe."', 'Você já chegou com dia, hora e lugar. %N riu, conferiu a agenda de mentira na palma da mão e disse que tinha uma vaga.'],
  aceno: ['Você agradeceu pela companhia e disse boa noite. %N pareceu respirar melhor. "Obrigad{o|a} você. Mesmo."', 'Vocês se despediram com educação e com verdade. %N disse que foi bom ter conversado com gente de carne e osso.']
};
const INSISTE = ['Você insistiu. %N repetiu o "não" mais baixo e mais firme, entrou no primeiro ônibus que passou, e nem era o {dele|dela}.', 'Você insistiu, em tom de brincadeira. %N não achou brincadeira. A noite acabou naquele segundo, e a história também.'];
const ACEITA = ['"Tudo bem. Eu gostei de perguntar", você disse. O ombro {dele|dela} desceu um palmo. {Ele|Ela} foi embora olhando para trás.', '"Claro", você disse, e era claro mesmo. %N sorriu com o rosto inteiro e deu um beijo na sua bochecha antes de correr para o ônibus.'];
const ACEITAB = ['"Sem problema nenhum. Chega bem em casa", você disse. %N agradeceu duas vezes. A segunda foi pela primeira frase.', '"Está certo", você disse, e estava. %N acenou da esquina, mais tranquil{o|a} do que tinha passado a noite inteira.'];

// o dia seguinte, conforme o clima
const DIAS = {
  a: ['No dia seguinte, às 9h01: "acordei. Era só isso. Tchau".', 'No dia seguinte %N mandou a foto de uma placa e nenhuma explicação. Você entendeu tudo.', 'Passaram dois dias. %N escreveu: "ia esperar três para parecer misterios{o|a}. Não consegui".', '%N mandou um áudio de quarenta segundos. Trinta eram de {ele|ela} procurando a chave. Você ouviu os quarenta.', 'No outro dia tinha uma mensagem de %N: "esqueci uma coisa com você". "O quê?" "Vou pensar."', 'À noite, %N escreveu que contou tudo para a irmã e que a irmã aprovou, "com duas perguntas".', '%N mandou bom-dia e, um minuto depois, pediu desculpa por mandar bom-dia. Depois mandou outro.'],
  m: ['Dois dias depois, %N respondeu com três frases inteiras e um ponto final simpático.', '%N escreveu no fim de semana: "foi bom. Ainda estou pensando em algumas coisas que você disse. A maioria, boas".', 'A mensagem demorou, mas veio: "eu topo de novo, se você topar".', '%N mandou uma música sem dizer nada. Era boa. Você ainda não sabe se era um recado.', 'Você escreveu primeiro. %N respondeu no mesmo dia, com um "haha" escrito por inteiro.', '"Foi estranho e foi bom", escreveu %N. "Mais bom."'],
  b: ['No dia seguinte, %N foi honest{o|a}: "gostei de te conhecer, mas não senti que é por aí. Fica bem".', '%N mandou: "obrigad{o|a} pela noite. Prefiro parar por aqui, tá? Boa sorte com a samambaia". Você não tem samambaia. Ou tem, já nem sabe.', '"Acho que a gente não combina, e tudo bem", escreveu %N. Era verdade, e foi bem escrito.', '%N escreveu: "você é legal, e eu não senti aquilo que se sente. Preferi dizer logo". Doeu do tamanho certo.', 'Veio uma mensagem curta de %N, sem carinha nenhuma: "obrigad{o|a}, mas vou parar por aqui". Pelo menos veio.']
};

// ===================================================================
// 4. CONHECER: gente que aparece na vida de quem está jogando
// ===================================================================
const amigoDe = G => B.friends().find(p => !p.away && (p.age >= 18 || G.me.age < 18)) || null;
const temFacul = G => !!(G.edu && (G.edu.uni || G.edu.facul)) || !!(G.sc && G.sc.curso);
const trabalha = G => !!(G.job && !G.retired);
const NOBR = G => G.country !== 'BR';
const nobre = G => !!G.royal;
const povo = G => !nobre(G);
// o = "se conheceram ...", g = gancho na lista, t = a cena, op = como puxar assunto; c = condição, n/x = idade mínima e máxima, w = peso
const CX = [
  { id: 'onibus', o: 'no ônibus das 6h40', g: 'Quem senta no mesmo banco do ônibus', c: povo, t: 'Todo dia, no ônibus das 6h40, a mesma pessoa senta no mesmo banco. Hoje o banco ao lado era o único vago.', op: 'Dizer que vocês já são colegas de linha' },
  { id: 'pao', o: 'na fila do pão', g: 'A fila do pão, senha 41', t: 'Você era a senha 42. A pessoa da senha 41 levou o último sonho da padaria e olhou para trás, com culpa.', op: 'Propor sociedade no sonho' },
  { id: 'elevador', o: 'num elevador parado no quinto andar', g: 'O elevador que parou no quinto', c: G => povo(G), t: 'O elevador parou no quinto andar com <dois|duas> passageir<os|as>. Você apertou o alarme. A outra pessoa já estava sentada no chão, abrindo um biscoito.', op: 'Aceitar um biscoito' },
  { id: 'chuva', o: 'embaixo de uma marquise, num temporal', g: 'A marquise no temporal', t: 'Caiu um temporal e a marquise só tinha espaço para mais uma pessoa. Alguém encolheu a barriga para você caber.', op: 'Comentar a chuva até ela ficar interessante' },
  { id: 'cartorio', o: 'na fila do cartório', g: 'A senha 318 do cartório', n: 20, t: 'O cartório estava na senha 96. Você era a 317. A pessoa da 318 tinha levado almofada, garrafa térmica e um jogo de cartas.', op: 'Pedir para entrar no jogo de cartas' },
  { id: 'lavanderia', o: 'numa lavanderia, por causa de uma meia', g: 'A meia trocada na lavanderia', c: povo, x: 60, t: 'Você chegou em casa com uma meia que não era sua. Voltou à lavanderia. Havia uma pessoa segurando a sua, à luz da máquina.', op: 'Fazer a troca de reféns' },
  { id: 'consulta', o: 'na sala de espera do oculista', g: 'A sala de espera do oculista', t: 'Na sala de espera do oculista, a única revista era de %y20. Alguém lia por cima do seu ombro e pediu para você não virar a página ainda.', op: 'Ler o horóscopo de %y20 em voz alta' },
  { id: 'velorioerr', o: 'num velório em que as duas pessoas entraram por engano', g: 'O velório errado', n: 25, t: 'Você entrou na sala errada do velório. Quando notou, já tinha abraçado a família. Ao seu lado, alguém sussurrou: "eu também não conheço ninguém aqui".', op: 'Sair <juntos|juntas>, com respeito' },
  { id: 'mudanca', o: 'carregando um sofá na escada do prédio', g: 'O sofá entalado na escada', c: povo, t: 'Tinha um sofá entalado na escada do prédio e uma pessoa entalada atrás do sofá. "Boa tarde", disse a voz. "Você tem dez minutos?"', op: 'Pegar do outro lado' },
  { id: 'reciclagem', o: 'na fila da reciclagem, com um piano de brinquedo', g: 'O piano de brinquedo no lixo', t: 'Alguém ia jogar fora um piano de brinquedo e, antes, tocou a despedida dele. Eram três notas. Você aplaudiu sem querer.', op: 'Pedir o bis' },
  { id: 'multa', o: 'na fila do Detran', g: 'O recurso de multa', n: 20, c: G => G.country === 'BR', t: 'Na fila do Detran, a pessoa da frente treinava o próprio recurso em voz baixa. Era muito bem escrito. Falava de um cachorro.', op: 'Oferecer-se como testemunha do cachorro' },
  { id: 'hosp', o: 'no pronto-socorro, cada <um|uma> com um dedo enfaixado', g: 'O outro dedo enfaixado', t: 'Pronto-socorro, duas da tarde. Você com o dedo enfaixado por causa de um abacate. A pessoa da frente, com o mesmo dedo enfaixado, disse só: "abacate?"', op: 'Confirmar o abacate' },
  { id: 'academia', o: 'na academia, embaixo do mesmo aparelho', g: 'O único dia de academia', x: 65, t: 'Era o seu primeiro dia de academia, e você ficou pres[o|a] embaixo de um aparelho. Alguém veio ajudar e também ficou.', op: 'Aproveitar que ninguém vai a lugar nenhum' },
  { id: 'corrida', o: 'numa corrida de rua, em último e penúltimo lugar', g: 'O penúltimo lugar da corrida', n: 20, x: 68, t: 'Corrida de rua, 5 km. Você estava em último. A pessoa em penúltimo olhou para trás, viu que era séria a disputa e diminuiu o passo.', op: 'Terminar <juntos|juntas>, em último' },
  { id: 'feirinha', o: 'disputando o mesmo tomate na feira', g: 'O mesmo tomate', t: 'As duas mãos chegaram ao mesmo tomate na mesma hora. Era um tomate comum. Já ninguém queria soltar.', op: 'Propor guarda compartilhada' },
  { id: 'curso', o: 'num curso de fim de semana que ninguém terminou', g: 'O curso de fim de semana', t: 'No curso de primeiros socorros, sobrou uma pessoa sem dupla, e era a que tinha derrubado o boneco. Você ficou com ela e com o boneco.', op: 'Salvar o boneco em dupla' },
  { id: 'colega', o: 'na faculdade, num trabalho em grupo que só <dois|duas> fizeram', g: 'O trabalho em grupo', c: temFacul, w: 4, t: 'O grupo tinha seis pessoas no papel. Na biblioteca, às onze da noite, tinha você e mais uma, com um saco de pipoca e raiva.', op: 'Dividir a pipoca e a raiva' },
  { id: 'xerox', o: 'na fila da xerox da faculdade', g: 'A fila da xerox', c: temFacul, w: 3, t: 'Na fila da xerox, a pessoa da frente percebeu que copiou a apostila inteira de um curso que não era o dela. Eram 140 páginas.', op: 'Comprar metade da apostila' },
  { id: 'bandejao', o: 'no bandejão, por causa de uma sobremesa', g: 'A sobremesa do bandejão', c: temFacul, w: 3, t: 'No bandejão, trocaram a sua gelatina pela de outra pessoa. Ela veio reclamar com a gelatina na mão. Era a mesma cor.', op: 'Fazer a perícia das gelatinas' },
  { id: 'firma', o: 'no refeitório do trabalho, por causa de uma marmita', g: 'A marmita trocada', c: trabalha, w: 3, t: 'Você comeu a marmita errada. Estava ótima. A pessoa dona da marmita ficou olhando você raspar o fundo e perguntou: "faltou sal?"', op: 'Dizer a verdade sobre o sal' },
  { id: 'crachá', o: 'na portaria do trabalho, com os crachás trocados', g: 'O crachá trocado', c: trabalha, w: 2, t: 'O seu crachá não abria a catraca. O da pessoa ao lado também não. Vocês passaram a manhã trabalhando <um com o nome do outro|uma com o nome da outra>.', op: 'Devolver a identidade' },
  { id: 'cafezinho', o: 'na garrafa de café de outro andar', g: 'O café do outro andar', c: trabalha, w: 2, t: 'O café do quarto andar é melhor. Você sobe escondid[o|a]. Hoje tinha mais alguém escondido atrás da mesma planta.', op: 'Formar uma quadrilha' },
  { id: 'amigo', o: 'num churrasco de %A', g: 'O churrasco de %A', c: G => !!amigoDe(G), w: 5, t: 'No churrasco de %A, sobraram <dois|duas> perto da churrasqueira fingindo entender de fogo. O fogo apagou.', op: 'Admitir que ninguém ali sabe acender aquilo' },
  { id: 'aniver', o: 'no aniversário de %A', g: 'O aniversário de %A', c: G => !!amigoDe(G), w: 4, t: 'No aniversário de %A, você se escondeu na cozinha. A cozinha já estava ocupada por alguém que se escondia melhor.', op: 'Pedir abrigo' },
  { id: 'casaamigo', o: 'num casamento, na mesa 14', g: 'A mesa 14 do casamento', n: 22, w: 2, t: 'No casamento, a mesa 14 era a das pessoas que ninguém sabia onde pôr. Tinha um tio, uma ex-professora e uma pessoa que já tinha pegado o seu bem-casado.', op: 'Negociar o bem-casado' },
  { id: 'padrinho', o: 'num batizado em que o padre trocou os nomes', g: 'O batizado confuso', n: 22, t: 'No batizado, o padre trocou os nomes e quase batizou você. Alguém no banco de trás riu alto demais para uma igreja.', op: 'Virar para trás' },
  { id: 'cachorro', o: 'na calçada, com as coleiras enroscadas', g: 'As coleiras enroscadas', c: G => (B.npcs('pet') || []).some(p => /cachorr|cão/i.test(p.species || '')), w: 4, t: '%P resolveu dar três voltas em torno de outro cachorro. Quando as coleiras terminaram, vocês <dois|duas> estavam no meio.', op: 'Desenroscar sem pressa' },
  { id: 'vet', o: 'na sala de espera do veterinário', g: 'A sala de espera do veterinário', c: G => (B.npcs('pet') || []).length > 0, w: 3, t: 'No veterinário, %P ficou amig[o|a] de um animal que não parava de tremer. A pessoa com ele tremia também.', op: 'Dizer que %P também fez drama' },
  { id: 'escolafilho', o: 'na reunião de pais da escola', g: 'A reunião de pais', c: G => B.npcs('filho').some(k => k.age >= 4 && k.age <= 16), w: 4, t: 'Reunião de pais, cadeirinha de criança, joelho no queixo. A pessoa ao seu lado desenhava a professora no canto da circular. Estava igual.', op: 'Pedir para posar' },
  { id: 'parquinho', o: 'num banco de parquinho', g: 'O banco do parquinho', c: G => B.npcs('filho').some(k => k.age >= 1 && k.age <= 9), w: 3, t: 'No parquinho, a sua criança e outra declararam guerra pela mesma pá. Do outro lado da guerra havia uma pessoa cansada, com lenço umedecido.', op: 'Propor um cessar-fogo entre adultos' },
  { id: 'neto', o: 'na porta da escola, buscando os netos', g: 'A porta da escola, meio-dia', c: G => B.npcs('neto').some(k => k.age >= 3 && k.age <= 12), w: 5, t: 'Na porta da escola, ao meio-dia, os avós ficam na sombra. Hoje a sombra só dava para mais uma pessoa e já tinha alguém nela.', op: 'Perguntar qual das crianças é a que morde' },
  { id: 'hidro', o: 'na hidroginástica das oito', g: 'A raia 3 da hidroginástica', n: 58, w: 5, t: 'Na hidroginástica das oito, alguém fazia todos os movimentos para o lado contrário da turma, com muita convicção. Vocês se encontraram no meio.', op: 'Adotar o lado contrário' },
  { id: 'farmacia', o: 'na fila preferencial da farmácia', g: 'A fila preferencial', n: 60, w: 4, t: 'Na fila preferencial da farmácia, uma pessoa cedeu a vez para você. Você cedeu de volta. A fila inteira passou na frente.', op: 'Aceitar que ninguém vai ser atendido' },
  { id: 'bingo', o: 'num bingo da paróquia', g: 'O bingo da paróquia', n: 55, w: 4, t: 'No bingo, você e outra pessoa gritaram juntas. As duas cartelas estavam erradas. O padre pediu calma.', op: 'Oferecer um lugar na mesa dos derrotados' },
  { id: 'excursaovelha', o: 'numa excursão de um dia para ver uma cachoeira seca', g: 'A cachoeira seca', n: 50, w: 4, t: 'A excursão era para ver uma cachoeira. A cachoeira estava seca. Quarenta pessoas olhavam uma pedra, e uma delas começou a aplaudir.', op: 'Aplaudir também' },
  { id: 'caminhada', o: 'na caminhada das seis, na mesma volta da praça', g: 'A caminhada das seis', n: 45, w: 3, t: 'Vocês andam na praça em sentidos opostos. Todo dia se cruzam duas vezes por volta. Hoje foi a centésima, segundo a outra pessoa, que contou.', op: 'Mudar de sentido' },
  { id: 'biblioteca', o: 'na biblioteca, com o mesmo livro reservado', g: 'O livro com duas reservas', t: 'O livro que você reservou tinha outra reserva. A bibliotecária apontou a pessoa com o dedo, em silêncio, feito um crime.', op: 'Combinar turnos de leitura' },
  { id: 'achados', o: 'no balcão de achados e perdidos', g: 'Os achados e perdidos', c: povo, t: 'No balcão de achados e perdidos, vocês <dois|duas> descreveram o mesmo guarda-chuva. O funcionário trouxe onze.', op: 'Escolher um guarda-chuva para cada' },
  { id: 'taxi', o: 'dividindo um táxi por engano', g: 'O táxi dividido por engano', t: 'Cada <um|uma> entrou por uma porta, na mesma hora. O motorista perguntou: "para onde, casal?" e arrancou antes da resposta.', op: 'Deixar o motorista decidir' },
  { id: 'trem', o: 'num trem parado por duas horas', g: 'O trem parado', c: povo, t: 'O trem parou no meio do nada por duas horas. A pessoa à sua frente abriu uma maleta. Dentro, um jantar inteiro para uma pessoa e meia.', op: 'Candidatar-se à metade' },
  { id: 'rodoviaria', o: 'numa rodoviária, às três da manhã', g: 'A rodoviária às três', n: 18, x: 70, t: 'Rodoviária, três da manhã. Vocês eram as únicas pessoas acordadas. A outra vigiava a mala de uma terceira, que ninguém sabia de quem era.', op: 'Assumir o segundo turno da mala' },
  { id: 'praia', o: 'na praia, por causa de uma canga que voou', g: 'A canga que voou', x: 75, t: 'Uma canga passou voando por toda a praia. Você pegou. A pessoa que vinha correndo atrás estava tão cansada que se deitou nela ali mesmo.', op: 'Oferecer água de coco à vítima' },
  { id: 'show', o: 'num show em que ninguém enxergava o palco', g: 'Atrás do homem de dois metros', x: 55, t: 'No show, um homem de dois metros parou na sua frente. Na frente da pessoa ao lado também: era o mesmo homem. Ela já tinha dado um nome para ele.', op: 'Narrar o show que <nenhum dos dois|nenhuma das duas> vê' },
  { id: 'teatro', o: 'na plateia de uma peça com três espectadores', g: 'A peça de três espectadores', n: 20, t: 'A peça tinha quatro atores e três espectadores. No intervalo, um foi embora. Sobraram vocês e a responsabilidade.', op: 'Combinar o tamanho dos aplausos' },
  { id: 'quizz', o: 'num quiz de bar, no time que perdeu', g: 'O time que perdeu o quiz', x: 60, t: 'No quiz do bar, puseram você no time que faltava gente. Faltava gente por um motivo. Vocês acertaram duas, e uma foi o nome do bar.', op: 'Recorrer do resultado' },
  { id: 'voo', o: 'no assento do meio de um avião', g: 'O assento do meio', n: 20, t: 'Você ficou no assento do meio. A pessoa da janela pediu desculpa por antecipação: ela levanta quatro vezes, em média.', op: 'Propor a troca antes da segunda' },
  { id: 'tradutor', o: 'numa padaria, tentando pedir pão em outra língua', g: 'O pedido impossível', c: NOBR, w: 6, t: 'Você tentou pedir um pão e, pelo gesto do padeiro, pediu um parente dele. Alguém na fila traduziu, chorando de rir.', op: 'Pedir o parente e um café' },
  { id: 'saudade', o: 'num mercado longe de casa, diante da última lata de feijoada', g: 'A última lata de feijoada', c: NOBR, w: 6, t: 'No mercado, longe de casa, havia uma lata de feijoada. Uma. A outra pessoa que olhava para ela tinha exatamente a sua cara de saudade.', op: 'Propor um jantar para a lata' },
  { id: 'neve', o: 'numa parada de ônibus, no frio', g: 'A parada de ônibus gelada', c: NOBR, w: 3, t: 'A parada de ônibus estava gelada, e o ônibus, atrasado. Alguém tinha levado duas garrafas térmicas "para o caso de aparecer uma pessoa mal vestida". Era você.', op: 'Aceitar o diagnóstico' },
  { id: 'gala', o: 'atrás de uma cortina, num jantar de gala', g: 'Atrás da cortina do salão', c: nobre, w: 9, t: 'No jantar de gala, você se escondeu do embaixador atrás de uma cortina. A cortina já tinha gente. E um prato de canapés.', op: 'Pedir asilo e um canapé' },
  { id: 'cavalarica', o: 'nas cavalariças do palácio', g: 'As cavalariças do palácio', c: nobre, w: 9, t: 'Nas cavalariças, alguém contava um segredo a um cavalo e não ouviu você chegar. O cavalo ouviu.', op: 'Jurar segredo, assim como o cavalo' },
  { id: 'autografo', o: 'por causa de um autógrafo pedido por engano', g: 'O autógrafo trocado', c: G => G.fame >= 35, w: 4, t: 'Pediram um autógrafo. Você assinou. A pessoa leu, franziu a testa e disse: "ué, você não é aquela pessoa do comercial de colchão?"', op: 'Assumir o colchão' },
  { id: 'vizinho', o: 'por causa de uma goteira no teto', g: 'A goteira do andar de cima', c: povo, t: 'Uma goteira apareceu no seu teto. Você subiu para reclamar. A pessoa do andar de cima abriu a porta com água na canela e um balde na cabeça.', op: 'Perguntar se ela tem outro balde' },
  { id: 'violao', o: 'numa loja de instrumentos, testando o que ninguém ia comprar', g: 'A loja de instrumentos', x: 70, t: 'Na loja de instrumentos, alguém testava um triângulo com enorme seriedade. O vendedor já tinha desistido de perguntar.', op: 'Pegar o reco-reco' },
  { id: 'greve', o: 'numa greve de ônibus, andando a cidade inteira a pé', g: 'A cidade inteira a pé', c: povo, x: 65, t: 'Greve de ônibus. Você foi a pé. Uma hora depois, reparou que a mesma pessoa andava ao seu lado desde a ponte, e que ela também tinha reparado.', op: 'Oficializar a caminhada' },
  { id: 'voto', o: 'como mesários da mesma seção eleitoral', g: 'A seção 112', c: G => G.country === 'BR' && povo(G), t: 'Convocaram você para mesári[o|a]. Oito da manhã, seção 112. A outra pessoa da mesa tinha trazido baralho, travesseiro e um mapa de quem ia dar problema.', op: 'Estudar o mapa' },
  { id: 'sangue', o: 'na doação de sangue, no biscoito de depois', g: 'O biscoito da doação', x: 65, t: 'Depois da doação de sangue, vocês ganharam suco e biscoito. A pessoa da poltrona ao lado perguntou se dava para doar de novo, pelo biscoito.', op: 'Ceder um biscoito' },
  { id: 'errado', o: 'por um número de telefone errado', g: 'O número errado', t: 'Ligaram para você por engano, procurando um encanador. Você disse que não era. A pessoa explicou o vazamento assim mesmo, e você teve uma ideia.', op: 'Dar a ideia e perguntar se funcionou' },
  { id: 'escada', o: 'numa escada rolante quebrada', g: 'A escada rolante quebrada', t: 'A escada rolante quebrou com gente em cima. Todo mundo ficou parado, esperando. Só você e mais uma pessoa perceberam que era uma escada.', op: 'Subir e guardar o segredo' },
  { id: 'fogueira', o: 'numa festa junina, no correio elegante', g: 'O correio elegante', c: G => G.country === 'BR', w: 2, t: 'Festa junina. Chegou um correio elegante para você: "seu chapéu está pegando fogo". Estava. Do outro lado da fogueira, alguém acenava com um balde.', op: 'Responder por correio elegante' },
  { id: 'vitrine', o: 'na frente de uma vitrine, segurando a risada', g: 'O manequim da vitrine', t: 'Um funcionário vestia um manequim e perdeu o braço dele. Você e outra pessoa assistiam da calçada, sem respirar, há dez minutos.', op: 'Comemorar quando o braço encaixar' }
];


// como a pessoa responde quando você puxa assunto e ela não quer: um não simples, sem punição
const NAOZ = ['"Obrigad{o|a}, mas eu estou saindo com alguém", disse {ele|ela}, com um sorriso honesto. Você desejou sorte, e era de verdade.', '{Ele|Ela} foi gentil: "hoje não é um dia bom para eu conhecer ninguém". Você entendeu. Tem dia que não é.', '{Ele|Ela} respondeu, sorriu e voltou para o que estava fazendo. A conversa cabia inteira ali.', '"Adorei a conversa e não vou te dar meu número", disse {ele|ela}. Foi o fora mais educado da cidade.'];
const SIMZ = ['Conversaram vinte minutos. Trocaram número num papel de bala.', 'A conversa durou o tempo da situação e mais uns quarenta minutos que ninguém justificou.', 'Na hora de ir embora, {ele|ela} escreveu o número na sua mão e soprou para secar.', 'Trocaram telefone. {Ele|Ela} salvou você com um apelido que não quis mostrar.', 'Você pediu o número. {Ele|Ela} deu, conferiu e pediu para você ligar ali mesmo, para ter certeza.', 'Você anotou o número no verso de um recibo e guardou o recibo melhor do que qualquer documento.', '{Ele|Ela} disse o número rápido demais, de propósito, para você ter que perguntar outra vez.', 'Ninguém tinha caneta. Vocês decoraram o número em voz alta, metade para cada lado.', 'Vocês trocaram número, se despediram três vezes e foram para o mesmo lado da rua.', '{Ele|Ela} pediu o seu número. Antes de você chegar em casa, já tinha mandado a foto de um cachorro.'];

// Bobinder: fotos e frases que qualquer perfil pode ter (sem pista)
const FOTOS = ['Foto 2: com um peixe que claramente não é {dele|dela}', 'Foto 2: cortada, com a mão de alguém ainda no ombro', 'Foto 2: em grupo. São nove pessoas e nenhuma pista', 'Foto 2: de óculos escuros, dentro de casa', 'Foto 2: no carro, com cinto, por segurança', 'Foto 2: de formatura. A década é incerta', 'Foto 2: um pôr do sol sem ninguém', 'Foto 2: ao lado de um cavalo que não queria estar ali', 'Foto 2: a mesma da foto 1, mais de perto', 'Foto 2: no espelho do elevador, com flash no rosto', 'Foto 2: de terno, em um casamento em que estava trabalhando', 'Foto 2: de quando tinha 6 anos, "para mostrar a essência"', 'Foto 2: segurando um diploma de um curso de quatro horas', 'Foto 2: com um tio famoso só no bairro', 'Foto 2: um prato de comida pela metade', 'Foto 2: pulando na praia. Um pé saiu do quadro', 'Foto 2: com a mãe, que marcou "estou solteira também"', 'Foto 2: 3x4, sem sorrir, com carimbo'];

// ===================================================================
// 5. PAQUERA (13 a 17): gente da mesma idade, tudo inocente
// ===================================================================
const CXT = [
  { id: 't_bilhete', o: 'por causa de um bilhete dobrado em oito', g: 'O bilhete dobrado em oito', t: 'Um bilhete atravessou a sala inteira e chegou na sua mesa: "você entendeu alguma coisa dessa aula?" Não tinha nome. Duas fileiras à frente, uma orelha ficou vermelha.', op: 'Responder "nada" e dobrar em dezesseis' },
  { id: 't_borracha', o: 'por causa de uma borracha emprestada em março', g: 'A borracha emprestada', t: 'Alguém da outra turma veio devolver uma borracha que você emprestou em março. Tinha usado só um canto e pediu desculpa pelo canto.', op: 'Dizer que pode ficar com ela' },
  { id: 't_fila', o: 'na fila da cantina', g: 'A fila da cantina', t: 'Faltaram cinquenta centavos para o seu salgado. Uma mão apareceu com a moeda, sem falar nada, de uma pessoa muito concentrada no teto.', op: 'Oferecer a metade do salgado' },
  { id: 't_ensaio', o: 'no ensaio da quadrilha da escola', g: 'O ensaio da quadrilha', c: G => G.country === 'BR', t: 'Sortearam os pares da quadrilha. O seu par já veio se desculpando: "eu piso". Você também.', op: 'Combinar um código para os pisões' },
  { id: 't_biblio', o: 'na biblioteca da escola, no único dia de silêncio', g: 'A mesa do fundo da biblioteca', t: 'Na biblioteca, a pessoa em frente segurava uma risada há cinco minutos. O livro estava de cabeça para baixo.', op: 'Virar o seu também' },
  { id: 't_chuva', o: 'na saída da escola, num dia de chuva', g: 'A saída, com chuva', t: 'Chovia na saída. Um guarda-chuva parou do seu lado, sem perguntar. A pessoa embaixo dele olhava para o outro lado da rua, muito séria.', op: 'Andar até a esquina' },
  { id: 't_gincana', o: 'na gincana, amarrad<os|as> pelo pé', g: 'A corrida de três pernas', t: 'Na gincana, amarraram o seu pé no de uma pessoa da outra turma. Vocês caíram na largada, no meio e na chegada.', op: 'Pedir revanche no ano que vem' },
  { id: 't_musica', o: 'dividindo um fone no ônibus da excursão', g: 'O fone da excursão', t: 'No ônibus da excursão, o seu fone pifou de um lado. O da pessoa do banco vizinho, do outro. Dava um fone inteiro.', op: 'Fazer a soma' },
  { id: 't_lab', o: 'no laboratório, depois da fumaça verde', g: 'A fumaça verde', t: 'A dupla de laboratório foi sorteada. Vocês fizeram a experiência exatamente como no livro, e saiu uma fumaça verde que não estava no livro.', op: 'Dizer à professora que foi trabalho em equipe' },
  { id: 't_quadra', o: 'na arquibancada da quadra', g: 'A arquibancada da quadra', t: 'Na quadra, uma bola veio direto na sua cara, e alguém pegou no ar, a um palmo. "Eu nunca peguei uma bola na vida", disse, assustad{o|a}.', op: 'Pedir para ver de novo, devagar' }
];
const LUT = {
  t_cinema: { i: '🎬', n: 'Cinema com a turma', sub: 'Onze pessoas e uma fileira', c: 25, s: 'cinema', h: ['bobo', 'seco'], g: ['novela', 'musica', 'jogo'], em: 'no cinema, com a turma inteira', xs: 'numa sessão da tarde, com a professora', xn: 'dentro de um filme',
    ch: ['A turma ocupou uma fileira inteira. Depois de muita troca de lugar que ninguém admitiu, vocês ficaram lado a lado.', 'O filme era de terror, e a turma gritava antes da hora, para garantir. Vocês dividiram a pipoca com muita cerimônia.'] },
  t_sorvete: { i: '🍦', n: 'Sorvete depois da aula', sub: 'Duas bolas e um banco', c: 14, s: 'praca', h: ['bobo', 'sereno'], g: ['panela', 'bicho', 'gente'], em: 'na sorveteria, depois da aula', xs: 'na sorveteria, com hora para voltar', xn: 'numa fábrica de sorvete',
    ch: ['O sorvete derreteu mais rápido do que a conversa começou. Os guardanapos acabaram, e isso ajudou.', 'A moça da sorveteria perguntou "vai junto ou separado?", e vocês responderam as duas coisas ao mesmo tempo.'] },
  t_quadra: { i: '⚽', n: 'Jogo da escola, na arquibancada', sub: 'Torcida, amendoim e grito', c: 5, s: 'estadio', h: ['franco', 'bobo'], g: ['bola', 'danca', 'jogo'], l: ['plateia'], em: 'na arquibancada do jogo da escola', xs: 'numa solenidade esportiva', xn: 'na final do mundo',
    ch: ['O jogo era do sexto ano, e a bola ia para todo lado menos para o gol. Vocês torceram para o goleiro, que comia um sanduíche.', 'Na arquibancada, a sua sala perdia de seis e cantava como se ganhasse. Vocês ficaram na ponta, onde dava para conversar.'],
    des: ['A torcida pediu para %N puxar o grito. %N foi amarrar um tênis que já estava amarrado.', 'o tênis que já estava amarrado'] },
  t_festa: { i: '🎪', n: 'Festa junina da escola', sub: 'Pescaria, correio elegante e milho', c: 18, br: 1, s: 'feira', h: ['bobo', 'sereno'], g: ['danca', 'musica', 'panela', 'linha'], em: 'na festa junina da escola', xs: 'na quermesse da paróquia', xn: 'numa fogueira do tamanho de um prédio',
    ch: ['Na pescaria, vocês ganharam o mesmo prêmio: um pente. Tinha acabado o resto. Pentearam o milho.', 'O padre da quadrilha faltou, e a professora de química casou todo mundo em bloco. Vocês assistiram de longe, com canjica.'] },
  t_biblio: { i: '📖', n: 'Biblioteca, para "estudar"', sub: 'Ninguém vai estudar', c: 0, s: 'livros', h: ['seco', 'sereno'], g: ['livro', 'velharia', 'ceu', 'planta'], em: 'na biblioteca, fingindo estudar', xs: 'estudando, como tem que ser', xn: 'numa biblioteca mal-assombrada',
    ch: ['Vocês abriram os cadernos na mesma página. Quarenta minutos depois ainda era a mesma página.', 'A bibliotecária olhou para vocês, olhou para o relógio e fez um risquinho num papel. Ninguém descobriu do quê.'] },
  t_praca: { i: '🛹', n: 'Pracinha do bairro', sub: 'Balanço, pipoca e gente conhecida', c: 8, s: 'praca', h: ['franco', 'sereno'], g: ['conserto', 'estrada', 'mar', 'bicho', 'ceu'], em: 'na pracinha do bairro', xs: 'na praça, em frente à igreja', xn: 'num parque de diversões',
    ch: ['Vocês ficaram nos balanços, que são baixos demais, com os joelhos na altura da orelha. Ninguém quis trocar de lugar.', 'Metade do bairro passou pela pracinha e cumprimentou vocês pelo nome, bem devagar.'] }
};
// despedidas da paquera, e o que fica
const FIMT = {
  mao: ['Na volta, a mão {dele|dela} encostou na sua. Você perguntou "pode?". Podia. Vocês andaram um quarteirão inteiro sem falar, olhando para a frente, de mãos dadas e muito séri<os|as>.', 'Você estendeu a mão. %N secou a {dele|dela} na calça primeiro. Foram três quarteirões, e as duas mãos ficaram suadas, e ninguém soltou.'],
  recreio: ['"Segunda, no recreio, perto do bebedouro?" %N disse "pode ser", com uma calma que não enganou nem o bebedouro.', 'Combinaram o recreio de segunda. %N chegou antes. Você também. Ficaram <os dois|as duas> esperando em bebedouros diferentes.'],
  tchau: ['%N disse tchau, andou dez passos e virou para ver se você estava olhando. Estava.', 'O tchau saiu mais alto do que você queria. O bairro inteiro respondeu.']
};

// ===================================================================
// 6. MOLDE DE TEXTO
// ===================================================================
const clean = s => String(s).replace(/ {2,}/g, ' ');
const tx = (s, p, v) => {
  if (s == null) return '';
  const me = B.G && B.G.me, mf = me && me.g === 'f', pf = p && p.g === 'f', par = mf && pf;
  let r = String(s);
  if (v) r = r.replace(/%([A-Z])/g, (m0, k) => (v[k] != null ? v[k] : m0));
  r = r.replace(/%y(\d+)/g, (m0, n) => (B.G ? B.G.year : 2025) - n).replace(/%N/g, p ? p.first : 'alguém');
  r = r.replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (m0, a, b) => (pf ? b : a))
    .replace(/\[([^\[\]|]*)\|([^\[\]|]*)\]/g, (m0, a, b) => (mf ? b : a))
    .replace(/<([^<>|]*)\|([^<>|]*)>/g, (m0, a, b) => (par ? b : a));
  return clean(r);
};
const cap = s => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
const low = s => (s ? s.charAt(0).toLowerCase() + s.slice(1) : s);
const lugar = k => LU[k] || LUT[k] || LU.praca;
const esc = s => B.esc(s);
const fp = (k, arr) => B.freshPick('pq_' + k, arr);

// ===================================================================
// 7. ESTADO: só nasce quando alguém usa a tela
// ===================================================================
const rd = (G = B.G) => (G && G.pq && typeof G.pq === 'object' ? G.pq : null);
const st = (G = B.G) => {
  const s = rd(G) || (G.pq = { v: 1 });
  if (!Array.isArray(s.c)) s.c = [];
  if (!Array.isArray(s.x)) s.x = [];
  if (!Array.isArray(s.k)) s.k = [];
  if (!s.s || typeof s.s !== 'object') s.s = {};
  return s;
};
const adulto = G => G.me.age >= 18;
const livre = G => !G.dead && !G.prison && !(B.away && B.away()) && !(B.sys.reality && G.rs && G.rs.in);
const naoQuer = G => { const s = rd(G); return !!(s && s.nao); };
// luto recente do par: a tela fica quieta por um ano
const deLuto = G => { const m = G.flags && G.flags.pq_viuvo; return m != null && G.year - m < 1; };
const historia = (G, pid) => { const s = rd(G); return (s && s.s && s.s[pid]) || null; };

// ===================================================================
// 8. "COMO A GENTE SE CONHECEU": fatos guardados e quem conta
// ===================================================================
// registro: y ano, i idade, o origem, L lugar, g gosto, m mania (se apareceu), l limite, d desastre,
// e erro ('limite'|'papo'|'mania'|'desastre'), b o que salvou, f despedida, h humor, v versões [quem, nome, ano, ocasião, texto, gênero]
const FIMH = {
  beijo: 'um beijo na esquina, depois de um pedido em voz alta', abraco: 'um abraço que errou o lado na primeira tentativa',
  espera: 'uma espera de ônibus em que ninguém fez sinal', proximo: 'o próximo encontro já marcado', aceno: 'um boa-noite educado, que não convenceu ninguém',
  naoainda: 'um "hoje ainda não" e um "tudo bem"', mao: 'uma mão dada por três quarteirões', recreio: 'um recreio marcado', tchau: 'um tchau alto demais'
};
const fato = (s, p, n) => { const d = s.d && DE[s.d]; if (!d) return ''; return tx(n ? d.x[Math.min(2, n - 1)] : d.f, p); };
const erro = (s, p, mim) => {
  if (s.e === 'limite') return tx((LI[s.l] || {}).er, p);
  if (s.e === 'mania') return 'riu da mania de ' + tx(MA[s.m] ? MA[s.m].inf : 'sempre', p);
  if (s.e === 'papo') return 'puxou o assunto errado e foi até o fim nele';
  if (s.e === 'desastre') { const o = DE[s.d] && DE[s.d].op[s.ei]; return o ? 'preferiu ' + (mim && o[3] ? o[3] : low(tx(o[0], p, { A: 'um amigo' }))) + ' na hora do aperto' : 'só atrapalhou na hora do aperto'; }
  return 'errou o tom de uma piada e ouviu o próprio eco';
};
// voz = a pessoa contando, com variações; sem voz, o texto fiel, sempre igual
const salvou = (s, p, voz) => {
  if (s.b === 'limite') return 'respeitou uma coisa que nem tinha sido dita';
  if (s.b === 'mania' && MA[s.m]) return `entrou na mania de ${tx(MA[s.m].inf, p)} e não riu`;
  if (s.b === 'papo') { const de = (GO[s.g] || {}).de || 'de tudo'; const c0 = `puxou conversa ${de} e ouviu a resposta inteira`; return !voz ? c0 : fp('v_salvp', [c0, `falou ${de} na hora certa, sem saber que era a hora certa`, `começou a falar ${de} e eu esqueci de olhar o relógio`, `quis saber ${de} e quis mesmo, não era educação`]); }
  if (s.b === 'desastre') return !voz ? 'riu junto quando deu tudo errado' : fp('v_salvd', ['riu junto quando deu tudo errado', 'não procurou um culpado quando deu tudo errado', 'ficou do meu lado no meio da confusão']);
  return 'soube a hora de falar e a hora de ficar quiet' + B.g('o', 'a');
};
const tema = s => (GO[s.g] ? GO[s.g].tema[s.ti || 0] : 'nada em especial');
// a versão fiel: é a que a tela mostra como "o que aconteceu mesmo"
const verdade = (s, p) => {
  const L = lugar(s.L), t = [];
  t.push(`Vocês se conheceram ${s.o}, em ${s.y}. O primeiro encontro foi ${tx(L.em, p)}.`);
  if (s.d) t.push(cap(fato(s, p)) + '.');
  if (s.pp) t.push(`Vocês passaram um bom tempo falando ${GO[s.g].de}: ${tema(s)}.`);
  if (s.pre) t.push(`Muito antes disso, aos ${s.pre[0]} anos, já tinha havido ${FIMH[s.pre[1]] || FIMH.tchau}.`);
  if (s.m) t.push(`Ali apareceu a mania ${tx('{dele|dela}', p)} de ${tx(MA[s.m].inf, p)}.`);
  if (s.e) t.push(`Você ${erro(s, p)}.`);
  if (s.b && !(s.b === 'papo' && s.pp)) t.push(`${s.e ? 'Depois' : 'Você'} ${salvou(s, p)}.`);
  t.push(`Acabou com ${FIMH[s.f] || FIMH.abraco}.`);
  return t.join(' ');
};
const esq = (s, G) => Math.min(3, Math.floor((G.year - s.y) / 12)); // quanto a história cresceu com os anos
const VOZ = {
  // quem joga: bonito, na hora certa e sem erro nenhum
  eu: (s, p, G) => {
    const L = lugar(s.L), n = esq(s, G);
    const a = fp('v_eu', ['Eu soube desde o primeiro minuto.', 'Olha, eu não gosto de me gabar.', 'Eu conto direito, porque %N esquece as partes boas.', 'Foi simples. Eu cheguei, %N me viu e pronto.', 'Essa história eu contaria até para o dentista.', 'Senta, que essa é boa e eu estou ótim[o|a] nela.']);
    const t = [a, `A gente se conheceu ${s.o}.`, `O encontro foi ${tx(L.em, p)}, ideia minha.`];
    if (s.d) t.push(fp('v_eud', ['Teve um detalhe:', 'Aí aconteceu o famoso caso:', 'E no meio disso tudo:']) + ' ' + fato(s, p, n) + '. ' + fp('v_eur', ['Eu resolvi.', 'Eu mantive a calma.', 'Se não fosse eu, estavam lá até hoje.']));
    else if (s.m) t.push(`{Ele|Ela} tem aquela mania de ${MA[s.m].inf}, e eu achei lindo na hora.`);
    t.push(s.e ? fp('v_eue', ['Eu não errei nada do começo ao fim, podem perguntar.', 'Foi um encontro sem um deslize meu.', 'Da minha parte, impecável.']) : fp('v_euf', ['O resto vocês estão vendo.', 'E eu nunca mais procurei a chave de casa sozinh[o|a].', 'Foi a melhor ideia que eu tive, e eu tive umas três.']));
    return tx(t.join(' '), p);
  },
  // a pessoa: corrige, com data
  par: (s, p, G) => {
    const me = G.me, L = lugar(s.L);
    const t = [fp('v_par', ['Não foi nada disso.', 'Posso contar do jeito que aconteceu?', 'Agora a versão com testemunha.', 'Deixa que eu conto, porque eu estava lá.', 'Tudo mentira, menos o ano.', 'Vou corrigir só três coisas.'])];
    t.push(`Foi ${s.o}, em ${s.y}, e o primeiro encontro foi ${tx(L.em, p)}.`);
    if (s.d) t.push(cap(fato(s, p)) + ', exatamente isso, sem aumentar.');
    if (s.e) t.push(`${me.first} ${erro(s, p, 1)}. ` + fp('v_pare', ['Eu lembro da minha cara.', 'Eu quase fui embora ali.', 'Isso nunca entra na versão oficial.']));
    t.push(s.b ? fp('v_parb', ['Eu fiquei porque [ele|ela] #.', 'O que me ganhou foi outra coisa: [ele|ela] #.', 'E tem a parte que [ele|ela] sempre esquece, que é a minha preferida: [ele|ela] #.', 'E eu fiquei por uma razão só: [ele|ela] #.']).replace('#', () => salvou(s, p, 1)) : fp('v_parn', ['Eu fiquei porque estava chovendo, e quando parou eu já tinha ficado.', 'Eu fiquei por teimosia, e deu certo.', 'Eu fiquei porque o meu ônibus demorou, e olha no que deu.']));
    return tx(t.join(' '), p);
  },
  // sogra ou sogro: foi tudo ideia sua
  sogro: (s, p, G, quem) => {
    const L = lugar(s.L), m = !quem || quem.g === 'f';
    const t = [fp('v_sog', ['Fui eu.', 'Essa história é minha.', 'Ninguém me dá o crédito, mas fui eu.', `Se não sou eu, ${p.first} estava até hoje no sofá.`])];
    t.push(m ? fp('v_sogm', ['Eu falei: "hoje você sai de casa e volta com alguém".', 'Eu acendi uma vela na segunda, e na quinta estava resolvido.', 'Eu passei aquela roupa. A roupa fez metade do serviço.']) : fp('v_sogp', ['Fui eu que emprestei o dinheiro do ônibus.', 'Eu disse uma palavra só, "vai", e {ele|ela} foi.', 'Eu fui de carro atrás, a uma distância respeitosa.']));
    t.push(`Aí se conheceram ${s.o}, e o encontro foi ${L.xs}.`);
    if (s.d === 'sogracedo') t.push(m ? 'Dizem que eu estava disfarçada. Eu estava lendo jornal.' : 'Dizem que a minha mulher estava lá. Ela estava lendo jornal.');
    else if (s.d) t.push(fp('v_sogd', ['Falam de um incidente. Não teve incidente nenhum.', `Dizem que ${fato(s, p)}. Eu não comento, porque eu avisei.`, 'Teve um probleminha que a família prefere não detalhar.']));
    t.push(fp('v_sogf', ['De nada.', 'Eu não espero agradecimento, mas seria bonito.', 'Podem continuar casados que eu continuo olhando.', 'E o vestido era azul, anota aí.']));
    return tx(t.join(' '), p);
  },
  // neto: não havia cor nem internet
  neto: (s, p, G, quem) => {
    const L = lugar(s.L), a1 = B.g('meu avô', 'minha avó'), a2 = tx('{meu avô|minha avó}', p), vj = a1 === a2 ? a1 + ' ' + G.me.first : a1, vp = a1 === a2 ? a2 + ' ' + p.first : a2;
    const t = [fp('v_net', ['Foi há mil anos, antes de inventarem a cor.', `Foi em ${s.y}, quando ainda tinha dinossauro e dinheiro de papel.`, 'Naquela época não existia nem tomada.', 'Eu sei essa história de cor, presta atenção.'])];
    t.push(cap(`${vj} e ${vp} se conheceram ${s.o}, e aí foram namorar ${L.xn}.`));
    if (s.d) t.push(cap(fato(s, p, 3)) + '. Isso é verdade, pode perguntar.');
    else if (s.m) t.push(cap(`${vp} já tinha aquela mania de ${tx(MA[s.m].inf, p)}, e foi assim que <eles|elas> venceram.`));
    t.push(fp('v_netf', ['No mesmo dia se casaram e eu nasci.', 'Depois ficaram velh<os|as> de repente, por causa do frio.', 'E foi por isso que inventaram a pizza.', 'Fim. Agora me dá um biscoito.']));
    return tx(t.join(' '), p);
  },
  // filho: ouviu as duas versões a vida inteira
  filho: (s, p, G, quem) => {
    const L = lugar(s.L), pj = B.g('meu pai', 'minha mãe'), pp = tx('{meu pai|minha mãe}', p), dupla = pj === pp;
    const nj = dupla ? `${pj} ${G.me.first}` : pj, np = dupla ? `${pp} ${p.first}` : pp;
    const t = [fp('v_fil', ['Eu ouvi essa história umas duzentas vezes, em duas versões que não combinam.', 'Lá em casa essa história tem dono, e são <dois|duas>.', 'Eu vou contar a média das duas versões.'])];
    t.push(`Foi ${s.o}, em ${s.y}. O encontro foi ${tx(L.em, p)}.`);
    if (s.d) t.push(`Nas duas versões, ${fato(s, p)}.`);
    if (s.e) t.push(cap(`${np} diz que ${nj} ${erro(s, p)}. ${cap(nj)} sai da sala nessa parte.`));
    t.push(fp('v_filf', ['Quando eu pergunto qual das duas é a verdadeira, respondem <juntos|juntas>: "a minha".', 'Ninguém nunca explicou quem pagou a conta.', 'Sempre termina com alguém rindo antes do final, então eu não sei o final.']));
    return tx(t.join(' '), p);
  },
  // amigo: recebeu a mensagem naquela noite
  amigo: (s, p, G, quem) => {
    const n = Math.max(1, esq(s, G));
    const t = [fp('v_ami', ['Eu tenho o áudio daquele dia. Não vou mostrar. Vou contar.', 'Eu soube antes de todo mundo, às onze e quarenta da noite.', 'Eu recebi quarenta e uma mensagens sobre esse encontro. Vou resumir.'])];
    t.push(`Primeiro veio que tinham se conhecido ${s.o}.`);
    if (s.d) t.push(`Depois veio que ${fato(s, p, n)}. Achei que era pedido de socorro.`);
    else if (s.pp) t.push(`Depois veio um texto enorme sobre ${tema(s)}. Eu não entendi nada e entendi tudo.`);
    if (s.e) t.push(`E veio esta, que eu guardei: "acho que estraguei tudo, eu ${B.g('sou burro', 'sou burra')}". Porque ${G.me.first} ${erro(s, p)}.`);
    t.push(fp('v_amif', ['A última mensagem dizia só: "vou de novo quinta".', 'Eu respondi "vai dormir", e ninguém dormiu.', 'Olha onde a gente está agora.']));
    return tx(t.join(' '), p);
  }
};
const guarda = (s, quem, nome, occ, t, g, id) => {
  s.v = Array.isArray(s.v) ? s.v : [];
  const y = B.G.year; s.v.push([quem, nome, y, occ, t, g || 'm', id || 0]);
  while (s.v.length > 6) s.v.splice(1, 1); // a primeira versão contada fica para sempre
};
// quem pode contar agora
const contadores = (G, p) => {
  const L = [{ k: 'eu', n: G.me.first, p: G.me, r: 'Você' }];
  if (p.alive && ['namorado', 'noivo', 'conjuge'].includes(p.rel)) L.push({ k: 'par', n: p.first, p, r: B.relName ? B.relName(p) : 'Seu par' });
  B.npcs('sogro').filter(x => x.rlInlawOf === p.id).slice(0, 2).forEach(x => L.push({ k: 'sogro', n: x.first, p: x, r: B.gp(x, 'Sogro', 'Sogra') }));
  B.npcs('filho').filter(x => x.age >= 14 && !x.away).slice(0, 2).forEach(x => L.push({ k: 'filho', n: x.first, p: x, r: B.gp(x, 'Filho', 'Filha') }));
  B.npcs('neto').filter(x => x.age >= 5 && x.age <= 13).slice(0, 2).forEach(x => L.push({ k: 'neto', n: x.first, p: x, r: B.gp(x, 'Neto', 'Neta') + ', ' + B.anos(x.age) }));
  B.friends().filter(x => !x.away).slice(0, 1).forEach(x => L.push({ k: 'amigo', n: x.first, p: x, r: B.gp(x, 'Amigo', 'Amiga') }));
  return L;
};
const conta = (G, p, k, quem, occ) => {
  const s = historia(G, p.id); if (!s || !VOZ[k]) return '';
  const t = VOZ[k](s, p, G, quem);
  guarda(s, k, k === 'eu' ? G.me.first : quem ? quem.first : p.first, occ, t, (k === 'eu' ? G.me : quem || p).g, k === 'eu' ? 0 : (quem || p).id);
  return t;
};

// ===================================================================
// 9. GENTE: quem aparece e o que carrega
// ===================================================================
// ninguém repete a mania de quem você acabou de conhecer
const novoTr = (G, L, k, n) => {
  const s = rd(G), y = G.yr && G.yr.pq, v = [].concat((s && s.c || []).map(z => z[k]), (s && s.x || []).map(z => z.q && z.q[{ g: 0, h: 1, m: 2, l: 3 }[k]]), (y && y.e || []).map(z => z.tr && z.tr[k])).filter(Boolean).slice(-n);
  const p = L.filter(z => !v.includes(z)); return B.pick(p.length ? p : L);
};
const TRACO = (G, teen) => ({
  g: novoTr(G, GOK, 'g', 8), h: B.pick(HUK), m: novoTr(G, MAK, 'm', 10), l: teen ? B.pick(LI_TEEN) : novoTr(G, LIK, 'l', 5),
  q: B.pickW(['serio', 'calma', 'leve'], k => ({ serio: 5, calma: 3.4, leve: G.me.age < 26 ? 2.4 : 1.4 })[k])
});
// adulto só com adulto, adolescente só com adolescente: vale ao conhecer, ao sair e na virada do ano
const mesmaFase = (G, p) => (G.me.age >= 18) === (p.age >= 18);
const novoCand = G => { const p = P().candidate(); if (B.takenNames().has(p.first)) p.first = B.freshName(p.g, G.country); p.age = G.me.age >= 18 ? Math.max(18, p.age) : B.clamp(p.age, 13, 17); delete p.bio; return p; };
const contato = (G, id) => { const s = rd(G); return (s && s.c || []).find(c => c.id === id) || null; };
const conhece = (G, p, tr, o) => {
  const s = st(G);
  const c = Object.assign({ id: 'q' + p.id, p, o: o.o, via: o.via || 'vida', y: G.year, lu: G.year, nd: 0, cl: 0, kn: {}, cu: [] }, tr);
  if (o.t) c.t = 1;
  p.rel = 'conhecido';
  s.c.push(c);
  while (s.c.length > 4) { const i = s.c.findIndex(z => !z.nd); solta(G, s.c[i < 0 ? 0 : i], 'esfriou'); }
  return c;
};
// fim: 'fora' (a pessoa disse não), 'gentil' (você disse), 'sumiu' (você sumiu), 'esfriou', 'livre' (queriam coisas diferentes), 'cresceu' (paquera da escola)
const solta = (G, c, fim) => {
  const s = st(G), i = s.c.indexOf(c); if (i >= 0) s.c.splice(i, 1);
  if (s.cur && s.cur.c === c.id) delete s.cur;
  if (c.nd > 0) {
    const e = { n: c.p.first, u: c.p.last, g: c.p.g, a: G.year - c.p.age, av: c.p.av, look: c.p.look, q: [c.g, c.h, c.m, c.l, c.q], o: c.o, f: fim, y: G.year, nd: c.nd };
    if (c.t) { e.t = 1; if (c.s) e.pre = [c.s.i, c.s.f]; }
    s.x.push(e); while (s.x.length > 4) s.x.shift();
  }
};
const CH_ANO = 2, DATE_ANO = 4;
const acasos = G => {
  const y = G.yr, teen = G.me.age < 18;
  if (y.pq && y.pq.t === teen) return y.pq.e;
  const s = st(G), u = Array.isArray(s.u) ? s.u : (s.u = []), a = G.me.age, e = [];
  for (let n = 0; n < CH_ANO; n++) {
    const pool = (teen ? CXT : CX).filter(c => {
      if (u.includes(c.id) || a < (c.n || 0) || a > (c.x || 200)) return false;
      try { return !c.c || c.c(G); } catch (er) { return false; }
    });
    if (!pool.length) break;
    const c = B.pickW(pool, z => z.w || 1);
    u.push(c.id); while (u.length > (teen ? 5 : 24)) u.shift();
    e.push({ id: c.id });
  }
  y.pq = { t: teen, e };
  return e;
};
const cxDef = id => CX.find(c => c.id === id) || CXT.find(c => c.id === id);
const varsCx = G => { const am = amigoDe(G), pt = (B.npcs('pet') || [])[0]; return { A: am ? am.first : 'um amigo', P: pt ? pt.first : 'o bicho' }; };
const acaso = (G, e) => {
  const d = cxDef(e.id), teen = G.me.age < 18; if (!d || e.f) return null;
  if (!e.p || !mesmaFase(G, e.p)) { e.p = novoCand(G); e.tr = TRACO(G, teen); e.k = B.rand(0, 1); e.nz = !teen && B.chance(0.16); }
  const p = e.p, v = varsCx(G), pista = GO[e.tr.g].a[e.k];
  const cena = tx(d.t, p, v);
  return {
    av: p, title: teen ? `${p.first}, ${p.age} anos` : tx(cap(d.g), p, v), nolog: true, t: `${cena} ${teen ? `Era ${p.first}. ` : `Era ${p.first}, ${p.age}. `}${tx(pista[0], p)}`,
    choices: [
      { t: tx(d.op, p, v), cls: 'primary', fx: () => {
        e.f = 1;
        if (e.nz) { const t = tx(fp('naoz', NAOZ), p); delete e.p; delete e.tr; B.stat('hap', 1); return { t, icon: '🙂', nolog: true }; }
        const c = conhece(G, p, e.tr, { o: tx(d.o, p, v), t: teen });
        c.cu.push(pista.map(z => tx(z, p))); c.kg = pista[1];
        delete e.p; delete e.tr; B.stat('hap', 2);
        return { av: p, title: p.first, t: teen ? tx(fp('simt', ['Vocês conversaram o resto do recreio, e o sinal tocou cedo demais.', '%N riu, e depois ficou sem saber o que fazer com o riso. Já era alguma coisa.', 'Na segunda-feira, %N disse oi primeiro.']), p) : tx(fp('simz', SIMZ), p) + ` Dá para marcar alguma coisa com ${p.first} em "Encontros".`, nolog: true };
      } },
      { t: 'Deixar passar', fx: () => { e.f = 1; delete e.p; delete e.tr; return null; } }
    ]
  };
};

// ===================================================================
// 10. O ENCONTRO: lugar, três momentos e despedida
// ===================================================================
const ALTO = 75, BAIXO = 48;
const faixa = cl => (cl >= ALTO ? 'a' : cl < BAIXO ? 'b' : 'm');
const NOITE = [[/a noite (inteira|toda)/g, (m, x) => 'o encontro ' + (x === 'inteira' ? 'inteiro' : 'todo')], [/(o resto|até o fim|o fim|No fim|no fim) da noite/g, '$1 do encontro'], [/([Aa]) noite acabou/g, (m, a) => (a === 'A' ? 'O' : 'o') + ' encontro acabou'], [/[Bb]oa noite/g, m => (m[0] === 'B' ? 'Até logo' : 'até logo')], [/(às [a-zç]+(?: e [a-z]+)?) da noite/g, '$1 da n0ite'], [/da noite/g, 'do dia'], [/naquela noite/g, 'naquele dia'], [/à noite/g, 'à n0ite'], [/numa noite/g, 'num dia'], [/uma noite/g, 'um dia'], [/\ba noite/g, 'o dia'], [/\bA noite/g, 'O dia'], [/n0ite/g, 'noite']];
const turno = (t, L) => (lugar(L).dia || String(L).startsWith('t_') ? NOITE.reduce((s, [a, b]) => s.replace(a, b), t) : t);
// pista que começa pelo verbo ganha sujeito quando vem depois da descrição do lugar
const VERBO = /^(Chegou|Parou|Ficou|Fechou|Trocou|Reclamou|Entrou|Contou|Mexeu|Desviou|Leu|Trazia|Escolheu|Propôs|Molhou|Andava|Tinha|Guardou|Atrasou|Cumprimentou|Bocejou|Comentou|Tirava|Passou|Disse|Usava|Ainda estava|Ouviu)\b/;
const comNome = t => (VERBO.test(t) ? '%N ' + low(t) : t), comEle = t => (VERBO.test(t) ? '{Ele|Ela} ' + low(t) : t);
const say = (cur, c, t, v) => turno(tx(t, c.p, v), cur.L);
const opcoesLugar = (G, c) => {
  const a = G.me.age, br = G.country === 'BR';
  if (c.t) {
    const ks = Object.keys(LUT).filter(k => !LUT[k].br || br);
    const bom = B.pick(ks.filter(k => LUT[k].g.includes(c.g)).concat(ks.filter(k => LUT[k].h.includes(c.h))));
    return B.shuffle([bom].concat(B.shuffle(ks.filter(k => k !== bom)).slice(0, 3)));
  }
  const ks = LUK.filter(k => { const L = LU[k]; return (!L.br || br) && (!L.fora || !br) && a >= (L.min || 0) && !(a > 74 && ['boliche'].includes(k)); });
  const gost = ks.filter(k => GO[c.g].lug.includes(k) && !(LU[k].l || []).includes(c.l));
  const bom = gost.length ? B.pick(gost) : B.pick(ks.filter(k => LU[k].h.includes(c.h)));
  const ruins = ks.filter(k => k !== bom && (LU[k].l || []).includes(c.l));
  const out = [bom]; if (ruins.length) out.push(B.pick(ruins));
  if (a >= 60 && ks.includes('baile') && !out.includes('baile') && B.chance(0.6)) out.push('baile');
  const barato = ks.filter(k => LU[k].c <= 28 && !out.includes(k)); if (barato.length) out.push(B.pick(barato));
  B.shuffle(ks.filter(k => !out.includes(k))).some(k => (out.push(k), out.length >= 5));
  return B.shuffle(out.slice(0, 5));
};
const podeSair = G => adulto(G) ? !B.partner() && !deLuto(G) : true;
const comeca = (G, c) => {
  const s = st(G); if (s.cur) return s.cur;
  if (B.used('pq_date') >= DATE_ANO || !podeSair(G) || !mesmaFase(G, c.p)) return null;
  c.msg = c.msg || fp('msg_' + c.h, HU[c.h].m);
  s.cur = { c: c.id, n: c.nd, ph: 'lugar', cl: 48 + (c.nd ? 5 : 0) + (B.trait('carismatico') ? 2 : 0) + (B.trait('romantico') ? 2 : 0), i: 0, T: [], R: '', O: opcoesLugar(G, c).map(k => ({ a: 'lugar', v: k })), nt: [] };
  if (!c.nd) {
    s.cur.T = [c.via === 'app' ? 'Vocês trocaram algumas mensagens no Bobinder. Você sugeriu um encontro.' : c.t ? fp('introt', ['Você escreveu, apagou, escreveu de novo e perguntou se {ele|ela} queria ir a algum lugar.', 'Você perguntou no corredor, muito rápido, olhando para o bebedouro.', 'Você mandou um bilhete com duas opções e um quadradinho para marcar.']) : fp('intro', ['Você mandou mensagem propondo um encontro.', 'Você escreveu, apagou, escreveu de novo e chamou %N para sair.', 'Você ligou para %N, sem roteiro, e chamou para sair.']), `%N respondeu: "${c.msg}"`].map(t => tx(t, c.p));
    if (!c.cu.some(z => z[2] === 'h')) c.cu.push([tx(`Mensagem: "${c.msg}"`, c.p), HU[c.h].dica, 'h']);
  } else s.cur.T = [tx(fp('intro2', c.t ? ['%N topou sair de novo, e dessa vez confirmou em dois segundos.', 'Vocês combinaram de se ver outra vez.'] : ['%N escreveu antes de você: "e aí, aonde a gente vai?"', 'Vocês combinaram de se ver de novo. Dessa vez ninguém escreveu e apagou.', '%N mandou só uma palavra: "bora?"', 'Era a sua vez de escolher o lugar. %N disse que confiava, com cuidado.']), c.p)];
  return s.cur;
};
const TEEN_DE = ['sogracedo', 'temporal', 'pombo', 'alface', 'caramelo', 'pegadinha', 'fantasia', 'sola', 'abelha', 'iguais', 'infantil', 'ronco', 'audio', 'tinta'];
const TEEN_JE = [0, 3, 6, 7, 8, 9, 13];
const FECHADO = ['museu', 'cinema', 'planetario', 'boliche', 't_cinema', 't_biblio'];
const ehFora = L => ['praca', 'feira', 'parque', 'botanico', 'estadio', 'mercado', 't_sorvete', 't_quadra', 't_festa', 't_praca'].includes(L);
const SO1 = ['primaquest', 'fantasia', 'mesaerrada', 'sogracedo']; // só fazem sentido na primeira vez
const cabeDe = (k, L, G, teen, n, idP) => {
  if (n && SO1.includes(k)) return false;
  const d = DE[k], base = L.replace(/^t_/, '');
  if (teen && !TEEN_DE.includes(k)) return false;
  if (d.br && G.country !== 'BR') return false;
  if (k === 'audio' && !amigoDe(G) && !teen) return false;
  if (k === 'sogracedo' && (idP || 0) > 42) return false;
  if (!d.em) return true;
  if (d.em === 'm') return !!lugar(L).m && L !== 'padaria';
  if (d.em === 'f') return ehFora(L);
  if (d.em === 'd') return FECHADO.includes(L);
  return d.em.includes(L) || d.em.includes(base);
};
const cabeLi = (c, L) => { const u = LI[c.l].lu; return !u || u.split(' ').includes(L); };
const achaDe = (G, c, L, n) => {
  const s = st(G), ja = s.k.map(k => k[0]).concat(s.du || []);
  let pool = DEK.filter(k => cabeDe(k, L, G, c.t, n, c.p.age) && !ja.includes(k)); if (!pool.length) pool = DEK.filter(k => cabeDe(k, L, G, c.t, n, c.p.age));
  if (!pool.length) return null;
  const k = B.pickW(pool, z => (Array.isArray(DE[z].em) ? 2.6 : DE[z].em ? 1.5 : 1)); // os feitos para o lugar aparecem mais
  s.du = (s.du || []).concat(k).slice(-26);
  return k;
};
const plano = (G, c, cur) => {
  const L = cur.L, li = cabeLi(c, L) && !c.kn.l;
  let p;
  if (c.t) p = cur.n ? ['jeito', B.chance(0.45) ? 'desastre' : c.kn.m ? 'jeito' : 'mania'] : ['papo', B.pick(['desastre', 'mania', li ? 'limite' : 'mania'])];
  else if (!cur.n) {
    p = ['papo'].concat(B.pickW([[['desastre', 'jeito'], 2.4], [['desastre', li ? 'limite' : 'jeito'], 2.4], [['mania', li ? 'limite' : 'jeito'], 3], [['mania', 'jeito'], 1.4], [['jeito', li ? 'limite' : 'mania'], 1.8], [['mania', 'desastre'], 1.4]], x => x[1])[0]);
  } else if (cur.n === 1) p = ['presente', !c.kn.m ? 'mania' : li ? 'limite' : B.chance(0.4) ? 'desastre' : 'jeito', 'conf'];
  else p = [B.chance(0.5) ? 'desastre' : 'jeito', li ? 'limite' : !c.kn.m ? 'mania' : 'jeito', c.kn.q ? 'jeito' : 'conf'];
  return p;
};
const RUIMCONF = [
  ['Explicar como resolver, em três passos', '%N agradeceu os três passos. Já tinha tentado os três, e um quarto que você não conhecia.'],
  ['Contar uma história sua, parecida e maior', 'A sua era maior mesmo. %N ouviu até o fim e guardou a {dele|dela} de volta no lugar.'],
  ['Fazer uma piada para aliviar', 'A piada aliviou você. %N riu do jeito que se ri para o dentista.'],
  ['Mudar para um assunto mais leve', '%N foi atrás do assunto leve. Você viu o outro ficar para trás, na mesa.']
];
const NAOGO = ['%N ouviu com educação e fez uma pergunta sobre o assunto. Uma.', '%N disse "que interessante" e olhou para o teto, onde não tinha nada de interessante.', 'Você falou por oito minutos. %N contribuiu com "ah" e com "é?".', 'O assunto era seu, e só seu. %N esperou por ele do lado de fora.', '%N tentou acompanhar. Dava para ver a pessoa correndo atrás do ônibus.', '%N concordou com tudo, que é o jeito mais rápido de encerrar uma conversa.'];
const NAOPR = ['%N agradeceu, virou de um lado, virou do outro e perguntou para que servia. Era um presente de outra pessoa.', '%N disse "nossa, não precisava", e a frase ficou um pouco literal demais.', '%N agradeceu com carinho e deixou o presente na cadeira. Voltou para buscar porque você lembrou.'];
// monta a cena do momento atual: texto + opções em dados simples (para sobreviver ao salvar)
const cena = (G, c, cur) => {
  const k = cur.pl[cur.i];
  const mix = (a, r) => { cur.T = a; cur.O = B.shuffle(r); };
  if (k === 'papo' || k === 'presente') {
    const pr = k === 'presente', o = B.shuffle(GOK.filter(z => z !== c.g)).slice(0, 2);
    const tit = pr ? fp('prt', ['Você trouxe uma coisa no bolso. Tinha pensado bem antes de escolher.', 'Você tinha um embrulho pequeno e estava esperando a hora certa.', 'O pacotinho estava fazendo volume no seu casaco desde a chegada.', '%N apontou para a sua mão: "o que você está escondendo aí?"', '"Trouxe uma bobagem", você disse, que é como se chama um presente pensado.'])
      : fp('papt', ['Alguém precisava começar um assunto de verdade.', 'Passada a parte do tempo e do trânsito, sobrou espaço para uma conversa.', 'Veio a primeira pausa. Era a sua vez.', 'Os assuntos de elevador acabaram rápido.', '%N ajeitou a manga e olhou para você: "e aí, me conta".', 'Vocês já tinham falado mal do trânsito. Faltava falar de alguma coisa boa.', 'Os primeiros cinco minutos foram de "pois é". Alguém tinha que ter coragem.']);
    return mix([say(cur, c, tit)], [c.g].concat(o).map(z => { const i = B.rand(0, GO[z].op.length - 1); return { a: k, v: z, i, t: say(cur, c, pr ? GO[z].pr[0] : GO[z].op[i]) }; }));
  }
  if (k === 'jeito') {
    const s = st(G), us = s.ju || (s.ju = []);
    let ix = JE.map((_, i) => i).filter(i => (!JE[i].m || lugar(cur.L).m) && (!c.t || TEEN_JE.includes(i)) && !(cur.n && i === 4));
    const nv = ix.filter(i => !us.includes(i)); if (nv.length) ix = nv; else s.ju = [];
    const i = B.pick(ix), j = JE[i]; s.ju.push(i);
    return mix([say(cur, c, j.t)], [c.h].concat(B.shuffle(HUK.filter(h => h !== c.h)).slice(0, 2)).map(h => ({ a: 'jeito', v: h, i, t: say(cur, c, j[h][0]) })));
  }
  if (k === 'mania') { const m = MA[c.m]; return mix([say(cur, c, m.ce)], ['j', 'q', 'z'].map(z => ({ a: 'mania', v: z, t: say(cur, c, m[z][0]) }))); }
  if (k === 'limite') { const l = LI[c.l]; return mix([say(cur, c, l.ce)], [{ a: 'limite', v: 'x', t: say(cur, c, l.x[0]) }, { a: 'limite', v: 0, t: say(cur, c, l.r[0][0]) }, { a: 'limite', v: 1, t: say(cur, c, l.r[1][0]) }]); }
  if (k === 'desastre') {
    const d = achaDe(G, c, cur.L, cur.n); if (!d) { cur.pl[cur.i] = 'jeito'; return cena(G, c, cur); }
    cur.d = d; const v = varsCx(G);
    return mix([say(cur, c, DE[d].t, v)], DE[d].op.map((o, i) => ({ a: 'desastre', v: i, t: say(cur, c, o[0], v) })));
  }
  if (k === 'conf') {
    const s = st(G), us = s.fu || (s.fu = []); let ix = CONF.map((_, i) => i).filter(i => !us.includes(i)); if (!ix.length) { s.fu = []; ix = CONF.map((_, i) => i); }
    const i = B.pick(ix), r = B.shuffle(RUIMCONF.map((_, z) => z)).slice(0, 2); s.fu.push(i);
    return mix([say(cur, c, CONF[i].t)], [{ a: 'conf', v: 'o', i, t: say(cur, c, CONF[i].o) }].concat(r.map(z => ({ a: 'conf', v: z, i, t: say(cur, c, RUIMCONF[z][0]) }))));
  }
};
const despedida = (G, c, cur) => {
  cur.ph = 'fim'; const f = faixa(cur.cl);
  cur.T = [say(cur, c, c.t ? fp('fimt', ['Chegou a hora de ir para casa. A mãe de alguém já tinha ligado.', 'O ônibus da escola passa às cinco e meia. Eram cinco e vinte e oito.', 'Escureceu, e o combinado era voltar antes de escurecer.']) : fp('fimc_' + f, FIMC[f]))];
  cur.O = (c.t ? [['mao', 'Perguntar se pode segurar a mão {dele|dela}'], ['recreio', 'Combinar o recreio de segunda'], ['tchau', 'Dizer tchau e andar sem olhar para trás']]
    : [['beijo', c.bj ? 'Pedir mais um beijo' : 'Perguntar se pode dar um beijo'], ['abraco', 'Abrir os braços e deixar {ele|ela} decidir'], c.nd % 2 || B.chance(0.5) ? ['proximo', 'Já marcar o próximo'] : ['espera', 'Esperar a condução {dele|dela} chegar'], ['aceno', 'Agradecer pela companhia e se despedir']]).map(([v, t]) => ({ a: 'fim', v, t: tx(t, c.p) }));
};
const nota = (cur, ok, t) => { cur.nt.push([ok ? 1 : 0, t]); };
const muda = (cur, d) => { cur.cl = B.clamp(Math.round(cur.cl + d), 5, 100); cur.rc = d > 5 ? 'g' : d < -2 ? 'b' : 'n'; if (d > (cur.mx || 0)) { cur.mx = d; cur.b = cur.pl ? cur.pl[cur.i] : null; } if (d < Math.min(-3, cur.mn || 0)) { cur.mn = d; cur.e = cur.pl ? cur.pl[cur.i] : null; } };
// uma escolha: devolve true se a cena andou
const escolhe = (G, i) => {
  const s = rd(G), cur = s && s.cur; if (!cur) return false;
  const c = contato(G, cur.c), o = cur.O[i]; if (!c || !o) { delete s.cur; return false; }
  const p = c.p;
  if (o.a === 'lugar') {
    const L = lugar(o.v), preco = B.price(L.c);
    if (preco && !B.pay(preco)) { cur.R = `A sua parte dá ${B.fmt(preco)}, e a sua carteira não concorda.`; cur.rc = 'b'; return true; }
    if (!B.limit('pq_date', DATE_ANO)) { delete s.cur; return false; }
    cur.L = o.v; c.lu = G.year; cur.pl = plano(G, c, cur); cur.ph = 'cena'; cur.i = 0;
    const aperta = (L.l || []).includes(c.l), bate = c.t ? L.g.includes(c.g) || L.h.includes(c.h) : GO[c.g].lug.includes(o.v) || (L.bom || []).includes(c.l), hum = L.h.includes(c.h);
    const lin = [say(cur, c, fp('ch_' + o.v, L.ch))];
    // na chegada: uma pista do gosto e uma do limite, ditas como quem não quer nada
    if (!cur.n) {
      const kg = GO[c.g].b[B.rand(0, 1)].map(z => say(cur, c, comNome(z))); lin.push(kg[0]); c.cu.push(kg); c.kg = kg[1];
      const kl = (aperta && L.des ? L.des : (L.bom || []).includes(c.l) && L.bm ? L.bm : B.pick(LI[c.l].a)).map(z => say(cur, c, comEle(z))); lin.push(kl[0]); c.cu.push(kl); c.kl = kl[1];
    } else if (aperta && L.des) { const kl = L.des.map(z => say(cur, c, z)); lin.push(kl[0]); if (c.cu.length < 7) c.cu.push(kl); c.kl = c.kl || kl[1]; }
    else if (!c.kn.l && c.cu.length < 7) { const nv = LI[c.l].a.filter(z => !c.cu.some(q => q[0] === say(cur, c, comEle(z[0])))); if (nv.length) { const kl = B.pick(nv).map(z => say(cur, c, comEle(z))); lin.push(kl[0]); c.cu.push(kl); } }
    const nob = G.royal ? 'Dois seguranças fingiam ler o mesmo jornal, logo atrás.' : G.fame >= 60 && !c.t ? fp('fama', ['Três pessoas pediram foto com você no caminho. %N segurou as bolsas de todas.', 'Alguém gravou a chegada de vocês atrás de um cardápio. Você já nem reparava. %N reparou.']) : '';
    if (nob) lin.push(say(cur, c, nob));
    cur.cl += (bate ? 8 : 0) + (hum ? 3 : 0) - (aperta ? 9 : 0);
    if (aperta) nota(cur, 0, `O lugar não ajudou: ${c.kl}`);
    const ini = cur.cl; cena(G, c, cur); cur.cl = ini; cur.R = ''; cur.A = lin;
    return true;
  }
  if (cur.ph === 'cena') {
    let r = '', v = varsCx(G);
    if (o.a === 'papo') {
      const ok = o.v === c.g; muda(cur, ok ? 13 : -8); r = ok ? GO[c.g].ok[o.i] : fp('naogo', NAOGO); cur.pp = ok; cur.ti = o.i;
      c.kn.g = 1; nota(cur, ok, ok ? `Você notou ${c.kg}. Era a deixa: ${GO[c.g].n}` : `Tinha ${c.kg}. Dava para falar de ${GO[c.g].n}`);
    } else if (o.a === 'presente') {
      const ok = o.v === c.g; muda(cur, ok ? 13 : -8); r = ok ? GO[c.g].pr[1] : fp('naopr', NAOPR);
      c.kn.g = 1; nota(cur, ok, ok ? `Você lembrou do que {ele|ela} gosta: ${GO[c.g].n}` : `Você esqueceu a conversa da primeira vez: ${GO[c.g].n}`);
    } else if (o.a === 'jeito') {
      const ok = o.v === c.h; muda(cur, ok ? 11 : -10); r = ok ? JE[o.i][c.h][1] : fp('nohu_' + c.h, HU[c.h].no);
      if (!c.kn.h) nota(cur, ok, ok ? `Você acertou o tom. ${cap(HU[c.h].dica)} já dizia: ${HU[c.h].n}` : `${cap(HU[c.h].dica)} já avisava: ${HU[c.h].n}`); c.kn.h = 1;
    } else if (o.a === 'mania') {
      const m = MA[c.m]; muda(cur, o.v === 'z' ? -12 : o.v === 'j' ? 9 : 8); r = m[o.v][1]; c.kn.m = 1; cur.m = 1;
      nota(cur, o.v !== 'z', `A mania {dele|dela} é ${m.inf}`);
    } else if (o.a === 'limite') {
      const x = o.v === 'x', l = LI[c.l]; muda(cur, x ? -24 : 11); r = x ? l.x[1] : l.r[o.v][1]; c.kn.l = 1;
      nota(cur, !x, `${x ? 'Tinha uma pista antes' : 'Você notou'}: ${c.kl || LI[c.l].a[0][1]}. {Ele|Ela} ${l.nt}`);
    } else if (o.a === 'desastre') { const d = DE[cur.d].op[o.v]; muda(cur, d[1]); r = d[2]; if (d[1] < 0) cur.ei = o.v; }
    else if (o.a === 'conf') {
      const ok = o.v === 'o'; muda(cur, ok ? 12 : -8); r = ok ? CONF[o.i].r : RUIMCONF[o.v][1]; c.kn.q = 1;
      const qd = fp('qd_' + c.q, QU[c.q].dica); r += ' ' + qd[0]; c.cu.push(qd.map(z => say(cur, c, z)));
    }
    cur.R = say(cur, c, r, v); cur.A = null; cur.nt = cur.nt.map(n => [n[0], tx(n[1], p)]);
    cur.i++;
    if (cur.i >= cur.pl.length) despedida(G, c, cur); else { const rc = cur.rc; cena(G, c, cur); cur.rc = rc; }
    return true;
  }
  if (cur.ph === 'fim') {
    const f = faixa(cur.cl); cur.A = null;
    if (c.t) {
      let v = o.v; const sim = cur.cl >= 58;
      if (v === 'mao' && !sim) { cur.f = 'tchau'; cur.R = tx('%N ficou vermelh{o|a} e escondeu a mão no bolso. "Outro dia", disse. Você disse "claro", e o outro dia ficou combinado.', p); cur.cl += 2; cur.rc = 'n'; }
      else { cur.f = v; cur.R = tx(fp('fimt_' + v, FIMT[v]), p); cur.cl += v === 'tchau' ? 0 : 4; cur.rc = 'g'; }
      return termina(G, c, cur);
    }
    if (o.v === 'beijo') {
      if (f === 'a') { cur.f = 'beijo'; cur.cl = Math.min(100, cur.cl + 5); cur.rc = 'g'; cur.R = say(cur, c, c.bj ? fp('ok_mais', FIMOK.mais) : fp('ok_beijo', FIMOK.beijo)); c.bj = 1; return termina(G, c, cur); }
      if (c.bj && f === 'm') { cur.f = 'beijo'; cur.rc = 'n'; cur.R = say(cur, c, fp('ok_maism', FIMOK.maism)); return termina(G, c, cur); }
      cur.ph = 'nao'; cur.fx = f; cur.rc = 'n'; cur.R = say(cur, c, fp('ok_nao' + f, f === 'm' ? FIMOK.naoainda : FIMOK.nao)); cur.T = [];
      cur.O = [{ a: 'nao', v: 'ok', t: f === 'm' ? 'Dizer que tudo bem' : 'Dizer que tudo bem e desejar um bom caminho' }, { a: 'nao', v: 'ins', t: 'Insistir' }];
      return true;
    }
    const D = { abraco: { a: 3, m: 4, b: -2 }, espera: { a: 4, m: 3, b: -5 }, proximo: { a: 5, m: 2, b: -5 }, aceno: { a: -3, m: 2, b: 5 } }[o.v][f];
    const X = {
      abraco: { b: ['Foi um abraço de lado, com dois tapinhas nas costas. O segundo tapinha era o ponto final.', '%N aceitou o abraço do jeito que se aceita panfleto.'] },
      espera: { b: ['"Não precisa esperar", disse %N. Você esperou. Precisava não esperar.', '%N disse que preferia ir andando. Para o lado contrário do ponto.'] },
      proximo: { m: ['"Deixa eu ver a semana e te falo", disse %N. E olhou mesmo a semana, dava para ver a boca contando.', '"Pode ser", disse %N. Foi um "pode ser" com chance de ser.'], b: ['"Eu te aviso", disse %N, com a voz que se usa para vendedor de consórcio.', '%N disse que o mês estava corrido. Era dia 2.'] },
      aceno: { a: ['Você agradeceu, disse boa noite e foi. %N ficou na calçada com cara de quem tinha mais uma frase.', '%N respondeu o seu boa noite, esperou, e viu você ir embora de verdade. "Ué", disse para o poste.'] }
    };
    cur.f = o.v; cur.cl = B.clamp(cur.cl + D, 5, 100); cur.rc = D > 0 ? 'g' : 'n';
    cur.R = say(cur, c, X[o.v] && X[o.v][f] ? fp('fx_' + o.v + f, X[o.v][f]) : fp('ok_' + o.v, FIMOK[o.v]));
    return termina(G, c, cur);
  }
  if (cur.ph === 'nao') {
    if (o.v === 'ins') { cur.f = 'aceno'; cur.cl = 5; cur.ins = 1; cur.rc = 'b'; cur.R = say(cur, c, fp('insiste', INSISTE)); B.stat('karma', -3); return termina(G, c, cur); }
    cur.f = cur.fx === 'm' ? 'naoainda' : 'aceno'; cur.cl += cur.fx === 'm' ? 6 : 4; cur.rc = 'g'; cur.R = say(cur, c, cur.fx === 'm' ? fp('aceita', ACEITA) : fp('aceitab', ACEITAB));
    return termina(G, c, cur);
  }
  if (o.a === 'dtr') return dtr(G, c, cur, o.v);
  return false;
};
// deixar rolar: resolve o que falta com atenção média
const autoResolve = G => {
  let g = 0;
  while (g++ < 12) {
    const s = rd(G), cur = s && s.cur; if (!cur || cur.ph === 'sum') break;
    const c = contato(G, cur.c); if (!c) { delete s.cur; break; }
    if (cur.ph === 'lugar') { const ok = cur.O.map((o, i) => i).filter(i => B.price(lugar(cur.O[i].v).c) <= Math.max(0, G.money)); if (!ok.length) { delete s.cur; break; } escolhe(G, B.pick(ok)); continue; }
    let i = B.rand(0, cur.O.length - 1);
    if (B.chance(0.45)) { const z = cur.O.findIndex(o => (o.a === 'papo' || o.a === 'presente' ? o.v === c.g : o.a === 'jeito' ? o.v === c.h : o.a === 'mania' ? o.v !== 'z' : o.a === 'limite' ? o.v !== 'x' : o.a === 'conf' ? o.v === 'o' : false)); if (z >= 0) i = z; }
    if (cur.ph === 'fim') { const q = cur.O.findIndex(o => o.v === (cur.cl < BAIXO ? 'aceno' : 'abraco')); i = q >= 0 ? q : 0; }
    if (cur.ph === 'nao') i = 0;
    if (cur.ph === 'dtr') break;
    if (!escolhe(G, i)) break;
  }
};
const DIAB2 = ['Uns dias depois, %N ligou, em vez de escrever: "eu gostei de te conhecer e não vou para a frente com isso. Queria dizer com a voz". Foi difícil e foi decente.', '%N marcou um café de quinze minutos só para dizer que não ia continuar. Pagou o café.'];
const resumoLog = (G, c, cur) => {
  const L = lugar(cur.L), n = c.p.first, em = tx(L.em, c.p), d = cur.d ? fato({ d: cur.d }, c.p) : '';
  const o = ['Primeiro encontro', 'Segundo encontro', 'Outro encontro'][Math.min(2, cur.n)];
  if (c.t) return `${B.pick(['Passeio com', 'Tarde com', 'Você saiu com'])} ${n}, ${em}`;
  const f = cur.ins ? 'Você insistiu num beijo depois de um não, e acabou ali.' : cur.cl >= ALTO ? B.pick(['Você voltou para casa a pé e nem percebeu.', 'Vocês já marcaram outro.', cur.f === 'beijo' ? 'Terminou em beijo.' : 'Terminou com vontade de mais.']) : cur.cl >= BAIXO ? B.pick(['Ficou um talvez simpático.', 'Foi bom, com ressalvas dos dois lados.', 'Valeu a noite.']) : B.pick(['Não vai ter outro.', 'A mensagem do dia seguinte foi educada e curta.', 'Pelo menos rendeu conversa.']);
  return `${o} com ${n}, ${em}${d ? ': ' + d : ''}. ${f}`;
};
const termina = (G, c, cur) => {
  const s = st(G), p = c.p, f = cur.ins ? 'b' : faixa(cur.cl);
  cur.ph = 'sum'; cur.O = []; cur.T = [];
  // primeira vez: nasce a história
  if (!cur.n && !c.s) c.s = { y: G.year, i: G.me.age, o: c.o, L: cur.L, g: c.g, h: c.h, l: c.l, m: cur.m ? c.m : 0, d: cur.d || 0, e: cur.e || 0, b: cur.b || 0, f: cur.f, pp: cur.pp ? 1 : 0, ti: cur.pp ? cur.ti : 0, ei: cur.ei || 0 };
  if (c.s && c.pre && !c.s.pre) c.s.pre = c.pre;
  else if (c.s && cur.n && !c.s.m && c.kn.m) c.s.m2 = c.m;
  if (cur.d) { s.k.push([cur.d, G.year, p.first, 0, p.g]); while (s.k.length > 12) s.k.shift(); }
  c.nd++; c.cl = c.nd > 1 ? Math.round(c.cl * 0.45 + cur.cl * 0.55) : cur.cl; c.lu = G.year;
  B.stat('hap', f === 'a' ? 6 : f === 'm' ? 3 : cur.d ? 0 : -2);
  let quer = f !== 'b' && !(c.nd >= 2 && c.cl < 60);
  if (c.t) quer = f !== 'b';
  cur.q = quer ? 1 : 0;
  if (!c.t && quer && f === 'a' && cur.nt.length >= 2 && cur.nt.every(z => z[0] === 1)) B.setFlag('pq_perfeito');
  if (c.t) cur.D = tx(quer ? fp('diat', ['Na segunda, %N guardou lugar para você na fila da cantina e jurou que era coincidência.', 'À noite chegou uma mensagem: "foi legal". Trinta segundos depois: "bem legal".', 'No caderno {dele|dela} apareceu o seu nome, no canto, já meio apagado.']) : 'Na segunda, %N disse oi e seguiu andando com a turma. Acontece com todo mundo, e passou até quarta.', p);
  else cur.D = cur.ins ? '' : tx(!quer && f !== 'b' ? fp('diab2', DIAB2) : fp('dia_' + f, DIAS[f]), p);
  if (!c.t && !c.kn.l && c.kl && !cur.nt.some(z => /^O lugar não ajudou/.test(z[1]))) cur.nt.push([2, tx(`Ficou sem explicação: ${c.kl}`, p)]);
  cur.nt = cur.nt.map(n => [n[0], tx(n[1], p)]);
  const novo = !c.t && quer && c.nd === 2 && !c.fic; if (novo) c.fic = G.year;
  if (novo) cur.D += ' ' + tx('Vocês estão ficando, seja lá o que isso queira dizer.', p);
  let lg = turno(tx(resumoLog(G, c, cur), p), cur.L); if (c.t) lg += cur.d ? '. No meio de tudo, ' + tx(DE[cur.d].f, p) + '.' : '.';
  B.log(lg, cur.ins ? 'bad' : f === 'a' ? 'good' : '');
  if (c.t && quer && !B.flag('pq_paquera')) { B.setFlag('pq_paquera'); B.memory('Primeira paquera: ' + p.first, '💌'); }
  if (!quer) {
    const amigo = !cur.ins && !c.t && ['aceno', 'naoainda', 'abraco'].includes(cur.f) && cur.cl >= 38 && !cur.e2 && B.chance(0.35);
    if (amigo) { p.rel = 'amigo'; p.bond = B.rand(48, 62); G.npcs.push(p); cur.D += ' ' + tx('Depois veio outra: "mas amizade eu topo". Você também.', p); cur.am = 1; s.c.splice(s.c.indexOf(c), 1); }
    cur.fimC = { p: { first: p.first, last: p.last, g: p.g, av: p.av, age: p.age, bond: 40, look: p.look, id: p.id }, t: c.t || 0 };
    if (!amigo) { const cu = s.cur; solta(G, c, cur.ins ? 'insistiu' : 'fora'); s.cur = cu; }
  }
  return true;
};

// ===================================================================
// 11. "O QUE NÓS SOMOS?"
// ===================================================================
const DTRQ = ['Vocês estavam lavando dois copos, de madrugada, e a pergunta apareceu sozinha, do lado da esponja.', 'No ponto de ônibus, uma conhecida perguntou "e vocês, são o quê?" e foi embora sem esperar. À noite, com a louça na pia, a pergunta ainda estava ali.', '%N veio ajudar com os copos trazendo uma escova de dentes no bolso e nenhum lugar certo para guardar.', 'Alguém marcou vocês <dois|duas> numa foto com um ponto de interrogação. O celular apitou em cima da pia, e vocês leram com as mãos molhadas.', 'Só tinha dois copos sujos, e vocês estavam na pia havia vinte minutos. Alguém ia ter que falar primeiro.'];
const abreDtr = (G, c) => {
  const s = st(G); if (s.cur) return s.cur;
  const jaSei = c.dq;
  s.cur = { c: c.id, ph: 'dtr', cl: Math.max(55, c.cl), i: 0, nt: [], L: c.s ? c.s.L : 'praca', R: '', T: [tx(fp('dtrq', DTRQ), c.p)].concat(jaSei ? [tx('Da outra vez, %N disse que ' + QU[c.q].nt + '.', c.p)] : []), O: [] };
  s.cur.O = [!jaSei && { a: 'dtr', v: 'ask', t: tx('Perguntar primeiro o que {ele|ela} quer', c.p) }, { a: 'dtr', v: 'quero', t: 'Dizer que quer namorar' }, { a: 'dtr', v: 'calma', t: 'Dizer que está bom do jeito que está' }, { a: 'dtr', v: jaSei ? 'fim' : 'piada', t: jaSei ? 'Dizer que é melhor cada pessoa seguir o seu caminho' : 'Fazer uma piada e lavar mais um copo' }].filter(Boolean);
  if (!jaSei) B.limit('pq_dtr', 1);
  return s.cur;
};
const vira = (G, c) => {
  const p = c.p, s = st(G);
  s.c = s.c.filter(z => z !== c);
  p.rel = 'namorado'; p.together = 0; p.met = G.me.age - (G.year - c.y); p.bond = B.clamp(Math.round(52 + (c.cl - 50) * 0.62), 55, 82);
  if (p.met < 0) p.met = 0;
  if (!p.job || p.job === 'Estudante') p.job = p.age >= 18 && B.npcJob ? B.npcJob(p) || p.job : p.job;
  G.npcs.push(p);
  s.s[p.id] = Object.assign({ v: [] }, c.s); s.s[p.id].q = [c.g, c.h, c.m, c.l];
  if (c.s && !c.s.m && c.kn.m) s.s[p.id].m2 = c.m;
  B.stat('hap', 10); B.incFlag('partners');
  if (c.via === 'app') { B.incFlag('appDates'); B.memory('Conheceu ' + p.first + ' no Bobinder', '🔥'); }
  B.memory('Começou a namorar ' + p.first, '💘');
  // quem mais estava na conversa fica sabendo por você
  s.c.slice().forEach(z => solta(G, z, z.nd ? 'gentil' : 'esfriou'));
};
const dtr = (G, c, cur, v) => {
  const p = c.p, fimd = (R, D, rc) => { cur.R = tx(R, p); cur.D = tx(D || '', p); cur.rc = rc || 'g'; cur.O = []; cur.T = []; cur.ph = 'sum'; cur.dtr = 1; cur.q = 1; return true; };
  const fecha = f => { cur.fimC = { p: { first: p.first, last: p.last, g: p.g, av: p.av, age: p.age, bond: 45, look: p.look, id: p.id } }; const cu = cur; solta(G, c, f); st(G).cur = cu; };
  if (v === 'ask') {
    c.dq = 1; c.kn.q = 1; cur.cl = Math.min(100, cur.cl + 8); c.cl = Math.min(100, c.cl + 4); cur.rc = 'g'; cur.R = tx(fp('qr_' + c.q, QU[c.q].r), p); cur.T = [];
    cur.O = [{ a: 'dtr', v: 'quero', t: c.q === 'leve' ? 'Dizer que você queria namorar, sim' : 'Dizer que você quer isso' }, { a: 'dtr', v: 'calma', t: c.q === 'serio' ? 'Dizer que você precisa de mais um tempo' : 'Dizer que está bom assim' }, { a: 'dtr', v: 'fim', t: 'Dizer que é melhor cada pessoa seguir o seu caminho' }];
    return true;
  }
  if (v === 'quero') {
    if (c.q === 'serio' || (c.q === 'calma' && (c.nd >= 3 || c.esp))) {
      vira(G, c); cur.nam = p.id;
      B.log(tx(fp('namlog', ['Você e %N estão namorando. A palavra levou uns segundos para caber na boca.', 'Você e %N resolveram dar nome para a coisa: namoro.', '"O que nós somos?", perguntaram. Você e %N responderam na mesma hora. Estão namorando!']), p), 'good');
      return fimd(fp('namr', ['"Então é isso", disse %N. Vocês ficaram se olhando com a cara de quem assina um documento feliz.', '%N disse sim com a boca cheia de pão e teve que repetir. Valeu pelas duas vezes.', '%N pôs a escova de dentes no copo, ao lado da sua. Ficou resolvido ali.']), 'Vocês estão namorando! 💘 A história de como tudo começou fica guardada em "Como a gente se conheceu".');
    }
    if (c.q === 'calma') { c.esp = G.year; c.dq = 1; c.kn.q = 1; c.lu = G.year; return fimd(fp('nam_c', ['"Eu também estou indo para lá", disse %N. "Só que eu ando devagar e olho as vitrines. Me dá mais um encontro ou mais um ano?"', '%N enxugou o mesmo copo duas vezes. "Quase", disse. "Eu quero dizer sim com calma. Me chama para sair mais uma vez?"']), '%N quer ir devagar. Dá para sair mais uma vez ou voltar ao assunto depois.', 'n'); }
    c.dq = 1; c.kn.q = 1;
    fecha('livre'); B.stat('hap', -4);
    B.log(tx('Você queria namorar. %N, não. Vocês se despediram na cozinha, com carinho e sem culpado.', p), '');
    return fimd('"Eu gosto muito de você e não vou querer isso", disse %N. "Prefiro doer agora do que mentir um ano." Ficaram um tempo na cozinha, <os dois|as duas>, sem pressa de apagar a luz.', 'Queriam coisas diferentes. Foi um fim honesto, dos que não deixam raiva.', 'n');
  }
  if (v === 'calma') {
    c.kn.q = 1; c.dq = 1; c.lu = G.year;
    if (c.q === 'serio') {
      if (c.esp) { fecha('livre'); B.stat('hap', -3); B.log(tx('%N cansou de esperar uma resposta e foi embora sem brigar.', p), ''); return fimd('"Eu esperei um ano pela resposta, e a resposta é essa", disse %N. Beijou a sua testa e levou a escova de dentes.', 'Acabou com educação e com uma escova a menos.', 'n'); }
      c.esp = G.year; return fimd('%N ouviu, pensou e guardou o copo. "Tá. Eu espero um pouco. Um pouco."', '%N quer uma coisa firme e não vai esperar para sempre.', 'n');
    }
    c.cl = Math.min(100, c.cl + 4);
    return fimd(c.q === 'leve' ? '"Graças a Deus", disse %N, e <os dois|as duas> riram de alívio por dois quarteirões.' : '"Então fica assim", disse %N, "sem nome e com horário". Domingo, às seis.', 'Continuam ficando, por acordo das duas partes.');
  }
  if (v === 'piada') { c.cl = Math.max(20, c.cl - 8); c.lu = G.year; return fimd('A piada era boa. %N riu, secou o copo e não perguntou de novo. O copo ficou muito seco.', 'A pergunta continua em cima da pia.', 'b'); }
  fecha('gentil'); B.stat('karma', 1);
  B.log(tx('Você e %N pararam de ficar. Foi conversado, o que já é raro.', p), '');
  return fimd('Você falou com cuidado. %N ouviu até o fim e disse "obrigad{o|a} por não sumir".', 'Acabou bem. Isso também conta.', 'n');
};

// ===================================================================
// 12. DESENHO: o lugar atrás, os dois retratos na frente
// ===================================================================
const FUNDO = {
  cozinha: '<rect width="340" height="170" fill="#dcebea"/><g stroke="#c5dbd9" stroke-width="2"><path d="M0 30h340M0 62h340M0 94h340M42 0v124M85 0v124M255 0v124M298 0v124"/></g><rect x="126" y="10" width="88" height="64" rx="4" fill="#fff"/><path d="M132 16h35v52h-35zM173 16h35v52h-35z" fill="#33406e"/><circle cx="194" cy="32" r="7" fill="#ffe9a8"/><circle cx="146" cy="30" r="1.500" fill="#fff"/><circle cx="156" cy="46" r="1.500" fill="#fff"/><rect y="120" width="340" height="50" fill="#b9835a"/><rect y="114" width="340" height="10" fill="#f4efe6"/><rect x="136" y="108" width="68" height="12" rx="4" fill="#a9b6bd"/><path d="M170 108V92q0-8 9-8t9 8" stroke="#8a99a1" stroke-width="5" fill="none" stroke-linecap="round"/><g fill="#9fd0e6" opacity=".9"><path d="M146 92h12l-2 16h-8zM160 92h12l-2 16h-8z"/></g>',
  recado: '<rect width="170" height="170" fill="#cfe6f1"/><rect x="170" width="170" height="170" fill="#f7dcc4"/><rect x="168.500" width="3" height="170" fill="#fff"/><g fill="#fff"><rect x="14" y="18" width="46" height="54" rx="4"/><rect x="280" y="18" width="46" height="54" rx="4"/></g><path d="M18 22h17v46H18zM39 22h17v46H39z" fill="#8fc3dd"/><path d="M284 22h17v46h-17zM305 22h17v46h-17z" fill="#33406e"/><circle cx="314" cy="33" r="4" fill="#ffe9a8"/><path d="M76 24h68a9 9 0 0 1 9 9v20a9 9 0 0 1-9 9h-46l-13 11 2-11h-11a9 9 0 0 1-9-9V33a9 9 0 0 1 9-9z" fill="#fff"/><path d="M80 38h60M80 48h36" stroke="#9db8c8" stroke-width="4" stroke-linecap="round"/><path d="M198 24h60a9 9 0 0 1 9 9v20a9 9 0 0 1-9 9h-9l2 11-13-11h-40a9 9 0 0 1-9-9V33a9 9 0 0 1 9-9z" fill="#ff6f61"/><g fill="#fff"><circle cx="213" cy="43" r="4"/><circle cx="228" cy="43" r="4"/><circle cx="243" cy="43" r="4"/></g>',
  praca: '<rect width="340" height="170" fill="#bfe3ef"/><circle cx="286" cy="34" r="17" fill="#ffd97a"/><path d="M0 104q60-18 120-6t120-8 100 4v76H0z" fill="#a9d39a"/><rect y="132" width="340" height="38" fill="#e8d5b0"/><g fill="#6f9f63"><circle cx="38" cy="72" r="27"/><circle cx="62" cy="84" r="20"/><circle cx="310" cy="80" r="24"/></g><g fill="#8a6a4a"><rect x="42" y="92" width="8" height="42"/><rect x="306" y="98" width="7" height="36"/></g><g><rect x="142" y="96" width="50" height="36" rx="3" fill="#e2574c"/><path d="M136 96h62l-8-15h-46z" fill="#fff4e2"/><path d="M148 96l3-15h9l-1 15zM171 96l-1-15h9l3 15z" fill="#e2574c"/><circle cx="152" cy="134" r="8" fill="#4a4a55"/><circle cx="183" cy="134" r="8" fill="#4a4a55"/><g fill="#fffaf0"><circle cx="157" cy="101" r="4"/><circle cx="164" cy="99" r="4.500"/><circle cx="172" cy="101" r="4"/><circle cx="179" cy="100" r="4"/></g></g>',
  mesa: '<rect width="340" height="170" fill="#f3dcb8"/><rect y="0" width="340" height="16" fill="#c9794a"/><g fill="#8b4a31"><rect x="66" y="16" width="2" height="22"/><rect x="169" y="16" width="2" height="16"/><rect x="272" y="16" width="2" height="22"/></g><g fill="#ffcf5c"><path d="M52 52q15-20 30 0z"/><path d="M155 46q15-20 30 0z"/><path d="M258 52q15-20 30 0z"/></g><g opacity=".45" fill="#fff3cf"><path d="M52 52h30l22 60H30z"/><path d="M155 46h30l22 66h-74z"/><path d="M258 52h30l22 60h-74z"/></g><g fill="#d9a066"><rect x="14" y="66" width="40" height="28" rx="3"/><rect x="286" y="66" width="40" height="28" rx="3"/></g><rect y="126" width="340" height="44" fill="#b8693f"/><rect x="112" y="118" width="116" height="10" rx="4" fill="#fff"/><path d="M112 126h116l-8 26h-100z" fill="#e2574c"/><path d="M130 126l-3 26M150 126l-1 26M170 126v26M190 126l1 26M210 126l3 26" stroke="#fff" stroke-width="5" opacity=".5"/><ellipse cx="152" cy="116" rx="15" ry="4" fill="#e9eef2"/><path d="M182 100h11l-2 17h-7z" fill="#9fd4e8"/><path d="M145 113q7-9 14 0z" fill="#f2a93b"/>',
  palco: '<rect width="340" height="170" fill="#3b2a55"/><path d="M0 0h44q-6 60-22 112H0zM340 0h-44q6 60 22 112h22z" fill="#b83b5e"/><path d="M12 0q0 60-8 112M30 0q-2 60-14 112M328 0q0 60 8 112M310 0q2 60 14 112" stroke="#8f2a47" stroke-width="4" fill="none"/><g opacity=".28"><path d="M96 0l44 126H40z" fill="#ffd25e"/><path d="M244 0l56 126H200z" fill="#6fd3ea"/><path d="M170 0l42 126h-84z" fill="#ff8fb0"/></g><rect y="124" width="340" height="46" fill="#6b4a35"/><path d="M0 138h340M0 154h340" stroke="#573a29" stroke-width="2"/><g><rect x="168" y="72" width="4" height="56" fill="#cfd4dd"/><rect x="156" y="126" width="28" height="5" rx="2" fill="#cfd4dd"/><circle cx="170" cy="68" r="9" fill="#e9edf3"/><path d="M162 68h16M170 60v16" stroke="#9aa3b2" stroke-width="1.500"/></g><g fill="#ffe08a"><circle cx="70" cy="30" r="2.500"/><circle cx="118" cy="20" r="2"/><circle cx="222" cy="22" r="2.500"/><circle cx="272" cy="34" r="2"/><circle cx="196" cy="46" r="1.800"/></g>',
  museu: '<rect width="340" height="170" fill="#ece6da"/><rect y="128" width="340" height="42" fill="#c9a77c"/><rect y="124" width="340" height="5" fill="#fff"/><g fill="#fff" stroke="#b58a3c" stroke-width="5"><rect x="22" y="26" width="58" height="46"/><rect x="138" y="18" width="64" height="64"/><rect x="262" y="26" width="56" height="46"/></g><rect x="25" y="29" width="52" height="40" fill="#7fb7d6"/><path d="M25 58q14-16 26-4t26-6v21H25z" fill="#5f9a6a"/><rect x="141" y="21" width="58" height="58" fill="#3c6fb5"/><g transform="translate(265 29)"><rect width="50" height="40" fill="#f3c9a5"/><circle cx="18" cy="17" r="9" fill="#e2574c"/><path d="M26 34l12-24 10 24z" fill="#3f4c6b"/></g><g><rect x="140" y="112" width="60" height="7" rx="3" fill="#8a6a4a"/><rect x="146" y="119" width="5" height="12" fill="#6f5338"/><rect x="189" y="119" width="5" height="12" fill="#6f5338"/></g><path d="M96 108q10 10 20 0M224 108q10 10 20 0" stroke="#a8324a" stroke-width="3" fill="none"/>',
  padaria: '<rect width="340" height="170" fill="#ffe9c9"/><rect y="0" width="340" height="24" fill="#d98a4e"/><path d="M0 24h340v10q-17 12-34 0t-34 0-34 0-34 0-34 0-34 0-34 0-34 0-34 0-34 0z" fill="#fff"/><rect x="24" y="50" width="292" height="5" fill="#b07a4a"/><g fill="#d99a4a"><ellipse cx="48" cy="44" rx="15" ry="7"/><ellipse cx="80" cy="44" rx="15" ry="7"/><ellipse cx="112" cy="44" rx="15" ry="7"/><ellipse cx="232" cy="44" rx="15" ry="7"/><ellipse cx="264" cy="44" rx="15" ry="7"/></g><g stroke="#b8742c" stroke-width="2"><path d="M42 41l5 5M50 41l5 5M74 41l5 5M106 41l5 5M226 41l5 5M258 41l5 5"/></g><rect x="112" y="96" width="116" height="40" rx="4" fill="#f7f3ea" stroke="#c58a55" stroke-width="3"/><g fill="#e8a94c"><circle cx="132" cy="122" r="8"/><circle cx="152" cy="122" r="8"/><circle cx="172" cy="122" r="8"/><circle cx="192" cy="122" r="8"/><circle cx="211" cy="122" r="8"/></g><rect x="106" y="90" width="128" height="8" rx="3" fill="#b8693f"/><rect y="136" width="340" height="34" fill="#e3b98a"/><path d="M148 88q-5-6 0-11t0-11M192 88q-5-6 0-11t0-11" stroke="#fff" stroke-width="3" fill="none"/>',
  feira: '<rect width="340" height="170" fill="#cfeaf2"/><rect y="124" width="340" height="46" fill="#d6cbb8"/><g><path d="M8 56h100v12H8z" fill="#fff"/><path d="M8 56l12-22h76l12 22z" fill="#f2a93b"/><path d="M30 56l5-22h14l-2 22zM68 56l-1-22h14l5 22z" fill="#fff7e6"/><rect x="14" y="68" width="4" height="58" fill="#8a6a4a"/><rect x="98" y="68" width="4" height="58" fill="#8a6a4a"/><rect x="10" y="96" width="96" height="30" fill="#c58a55"/><g fill="#e2574c"><circle cx="24" cy="94" r="7"/><circle cx="38" cy="94" r="7"/><circle cx="31" cy="86" r="7"/></g><g fill="#f4c542"><circle cx="58" cy="94" r="7"/><circle cx="72" cy="94" r="7"/><circle cx="65" cy="86" r="7"/></g><circle cx="92" cy="92" r="9" fill="#5fa35a"/></g><g transform="translate(224 0)"><path d="M8 56h100v12H8z" fill="#fff"/><path d="M8 56l12-22h76l12 22z" fill="#4d9f8c"/><path d="M30 56l5-22h14l-2 22zM68 56l-1-22h14l5 22z" fill="#eefaf5"/><rect x="14" y="68" width="4" height="58" fill="#8a6a4a"/><rect x="98" y="68" width="4" height="58" fill="#8a6a4a"/><rect x="10" y="96" width="96" height="30" fill="#c58a55"/><g fill="#e6b45c"><path d="M18 94l22-12v12zM44 94l22-12v12zM70 94l22-12v12z"/></g></g><path d="M112 30q58 24 116 0" stroke="#8a6a4a" stroke-width="1.500" fill="none"/><g><path d="M130 36l7 2-5 9z" fill="#e2574c"/><path d="M152 41l8 1-5 9z" fill="#f4c542"/><path d="M176 42l8-1-3 10z" fill="#3f7fc4"/><path d="M200 38l8-2-2 10z" fill="#4d9f8c"/></g>',
  cinema: '<rect width="340" height="170" fill="#2c2a41"/><path d="M56 14h228l14 74H42z" fill="#f4f1ea"/><path d="M56 14h228l14 74H42z" fill="#a8cbe0" opacity=".7"/><circle cx="226" cy="40" r="12" fill="#fff5cf"/><path d="M44 80q50-26 96-8t86-10 70 18l1 8H42z" fill="#5d7f8f"/><path d="M128 72l12-14 12 14zM140 58v22" stroke="#33465a" stroke-width="3" fill="#e2574c"/><path d="M170 170L56 88h228z" fill="#fff" opacity=".06"/><g fill="#a8324a"><rect x="6" y="122" width="44" height="50" rx="9"/><rect x="100" y="126" width="44" height="46" rx="9"/><rect x="148" y="126" width="44" height="46" rx="9"/><rect x="196" y="126" width="44" height="46" rx="9"/><rect x="290" y="122" width="44" height="50" rx="9"/></g><g fill="#c94862"><rect x="106" y="131" width="32" height="22" rx="6"/><rect x="154" y="131" width="32" height="22" rx="6"/><rect x="202" y="131" width="32" height="22" rx="6"/></g>',
  estrelas: '<rect width="340" height="170" fill="#141c3d"/><path d="M0 170V96Q170-60 340 96v74z" fill="#1f2b5c"/><g fill="#fff"><circle cx="60" cy="70" r="1.600"/><circle cx="96" cy="44" r="2.200"/><circle cx="132" cy="28" r="1.500"/><circle cx="170" cy="48" r="2.600"/><circle cx="208" cy="26" r="1.700"/><circle cx="246" cy="52" r="2"/><circle cx="282" cy="78" r="1.600"/><circle cx="150" cy="78" r="1.500"/><circle cx="196" cy="88" r="1.800"/><circle cx="120" cy="92" r="1.500"/><circle cx="226" cy="96" r="1.400"/></g><path d="M96 44l36-16 38 20 26 40 30 8" stroke="#8fa6ff" stroke-width="1" fill="none" opacity=".7"/><g><circle cx="272" cy="42" r="12" fill="#f0b06a"/><ellipse cx="272" cy="42" rx="22" ry="5" fill="none" stroke="#ffe2b0" stroke-width="3" transform="rotate(-18 272 42)"/></g><circle cx="58" cy="42" r="9" fill="#cfd6ee"/><circle cx="62" cy="39" r="2.500" fill="#aeb7d6"/><path d="M0 134h340v36H0z" fill="#0e1430"/><g fill="#2b3772"><rect x="104" y="124" width="38" height="28" rx="8"/><rect x="151" y="124" width="38" height="28" rx="8"/><rect x="198" y="124" width="38" height="28" rx="8"/></g>',
  livros: '<rect width="340" height="170" fill="#ead2ae"/><g fill="#9a6a43"><rect x="6" y="10" width="328" height="6"/><rect x="6" y="52" width="328" height="6"/><rect x="6" y="94" width="328" height="6"/><rect x="6" y="10" width="6" height="118"/><rect x="328" y="10" width="6" height="118"/></g><g fill="#c1483f"><rect x="18" y="22" width="9" height="30"/><rect x="66" y="26" width="11" height="26"/><rect x="146" y="20" width="8" height="32"/><rect x="230" y="24" width="10" height="28"/><rect x="34" y="66" width="10" height="28"/><rect x="190" y="64" width="9" height="30"/><rect x="288" y="66" width="11" height="28"/></g><g fill="#3f6fa0"><rect x="30" y="26" width="8" height="26"/><rect x="80" y="20" width="10" height="32"/><rect x="160" y="26" width="12" height="26"/><rect x="246" y="20" width="9" height="32"/><rect x="50" y="62" width="9" height="32"/><rect x="206" y="68" width="10" height="26"/><rect x="302" y="62" width="9" height="32"/></g><g fill="#4d8f68"><rect x="42" y="21" width="10" height="31"/><rect x="94" y="25" width="8" height="27"/><rect x="178" y="22" width="9" height="30"/><rect x="264" y="26" width="12" height="26"/><rect x="64" y="67" width="12" height="27"/><rect x="222" y="63" width="8" height="31"/></g><g fill="#e0a43c"><rect x="54" y="25" width="8" height="27"/><rect x="108" y="22" width="12" height="30"/><rect x="194" y="25" width="10" height="27"/><rect x="284" y="21" width="9" height="31"/><rect x="82" y="64" width="9" height="30"/><rect x="236" y="67" width="12" height="27"/></g><g><path d="M118 94q2-16 20-16t26 10q8-2 8 6z" fill="#6b5a52"/><circle cx="126" cy="82" r="8" fill="#6b5a52"/><path d="M120 78l1-8 6 4zM128 74l5-4 1 8z" fill="#6b5a52"/></g><rect y="128" width="340" height="42" fill="#b98255"/><rect x="134" y="118" width="72" height="7" rx="3" fill="#7a5233"/><rect x="167" y="125" width="6" height="28" fill="#7a5233"/><path d="M156 106h13v9q-6 5-13 0z" fill="#fff"/><path d="M180 110l16-6 5 9-17 5z" fill="#f3c65a"/>',
  verde: '<rect width="340" height="170" fill="#d3eef0"/><path d="M0 86q40-30 84-14t86-16 92 12 78-4v106H0z" fill="#9ccb8b"/><path d="M0 116q80-20 160-6t180-8v68H0z" fill="#7fb871"/><g fill="#4f8f56"><path d="M34 118q-26-34 0-76 26 42 0 76z"/><path d="M306 118q-24-32 0-72 24 40 0 72z"/><circle cx="84" cy="88" r="17"/></g><g fill="#7a5a3e"><rect x="31" y="104" width="6" height="26"/><rect x="303" y="104" width="6" height="26"/><rect x="81" y="100" width="6" height="22"/></g><ellipse cx="226" cy="112" rx="40" ry="8" fill="#a9d8ea"/><path d="M214 108q6-10 14-4l8 2-6 5h-14z" fill="#fff"/><path d="M128 128l84-2 16 22H112z" fill="#fff"/><path d="M134 128l-12 20M156 127l-6 21M178 127l2 21M200 126l12 22M121 138h100" stroke="#e2574c" stroke-width="4" opacity=".65"/><circle cx="156" cy="132" r="6" fill="#e6b45c"/><path d="M180 125h14l-2 12h-10z" fill="#c58a55"/><g fill="#f29ab2"><circle cx="60" cy="140" r="3"/><circle cx="70" cy="148" r="3"/><circle cx="270" cy="142" r="3"/><circle cx="284" cy="150" r="3"/></g>',
  pistas: '<rect width="340" height="170" fill="#30406b"/><rect y="14" width="340" height="30" fill="#222d50"/><g fill="#ffd25e"><circle cx="24" cy="29" r="4"/><circle cx="64" cy="29" r="4"/><circle cx="104" cy="29" r="4"/><circle cx="236" cy="29" r="4"/><circle cx="276" cy="29" r="4"/><circle cx="316" cy="29" r="4"/></g><path d="M60 58h64l-28 112H0zM138 58h64l38 112H100zM216 58h64l60 112h-96z" fill="#e6bd84"/><path d="M60 58h64M138 58h64M216 58h64" stroke="#fff" stroke-width="3"/><g fill="#fff"><path d="M78 58q-5-9 0-15 5 6 0 15zM92 58q-5-9 0-15 5 6 0 15zM106 58q-5-9 0-15 5 6 0 15zM156 58q-5-9 0-15 5 6 0 15zM170 58q-5-9 0-15 5 6 0 15zM184 58q-5-9 0-15 5 6 0 15zM234 58q-5-9 0-15 5 6 0 15zM248 58q-5-9 0-15 5 6 0 15zM262 58q-5-9 0-15 5 6 0 15z"/></g><circle cx="172" cy="126" r="16" fill="#c1483f"/><g fill="#5f1f1a"><circle cx="167" cy="120" r="2.200"/><circle cx="174" cy="118" r="2.200"/><circle cx="172" cy="126" r="2.200"/></g>',
  estadio: '<rect width="340" height="170" fill="#bfe0ee"/><path d="M0 28q170-34 340 0v66H0z" fill="#8c93a8"/><g id="t"><path d="M0 44q170-30 340 0" stroke="#e2574c" stroke-width="9" stroke-dasharray="8 6" fill="none"/><path d="M0 60q170-28 340 0" stroke="#f4c542" stroke-width="9" stroke-dasharray="7 7" fill="none"/><path d="M0 76q170-26 340 0" stroke="#3f7fc4" stroke-width="9" stroke-dasharray="8 5" fill="none"/></g><path d="M0 92h340v44H0z" fill="#69b05f"/><path d="M40 92L10 136M100 92l-16 44M170 92v44M240 92l16 44M300 92l30 44" stroke="#83c578" stroke-width="12"/><ellipse cx="170" cy="112" rx="34" ry="11" fill="none" stroke="#fff" stroke-width="2"/><path d="M170 92v44" stroke="#fff" stroke-width="2"/><circle cx="186" cy="118" r="4" fill="#fff"/><rect y="136" width="340" height="34" fill="#c9ccd6"/><path d="M0 150h340" stroke="#aeb2c0" stroke-width="3"/><path d="M150 12l40-6v14l-40 6z" fill="#e2574c"/><path d="M150 8v34" stroke="#6b6f80" stroke-width="3"/>',
  baile: '<rect width="340" height="170" fill="#5a2f4f"/><g fill="#7b4469"><path d="M0 0h58q0 56-58 74zM340 0h-58q0 56 58 74z"/></g><path d="M170 0v18" stroke="#d9d3e6" stroke-width="2"/><circle cx="170" cy="34" r="17" fill="#cfd8ea"/><path d="M154 30h32M153 38h34M163 18q-6 16 0 32M177 18q6 16 0 32" stroke="#8d97b3" stroke-width="1.500" fill="none"/><g fill="#ffe08a" opacity=".85"><circle cx="70" cy="62" r="5"/><circle cx="112" cy="92" r="4"/><circle cx="230" cy="84" r="5"/><circle cx="276" cy="60" r="4"/><circle cx="142" cy="72" r="3"/><circle cx="206" cy="58" r="3"/></g><rect y="124" width="340" height="46" fill="#b9854f"/><path d="M0 124h340M42 124L0 158M112 124l-24 46M170 124v46M228 124l24 46M298 124l42 34" stroke="#9c6d3d" stroke-width="2"/><g transform="translate(136 90)"><rect x="4" y="6" width="60" height="30" rx="3" fill="#2f2436"/><circle cx="20" cy="4" r="6" fill="#e7b48f"/><circle cx="48" cy="4" r="6" fill="#a8744f"/><path d="M26 14l22-8 6 5-22 8z" fill="#f4c542"/></g>'
};
const retrato = (p, clima) => B.avatar(Object.assign({}, p, { bond: clima }), {});
const palcoHtml = (G, tipo, o, clima, alt) => `<div class="pq-sc" role="img" aria-label="${esc(alt)}"><svg class="pq-bg" viewBox="0 0 340 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${(FUNDO[tipo] || FUNDO.praca).replace(/(\d)\.(\d)00/g, '$1.$2')}</svg><div class="pq-a e" aria-hidden="true">${retrato(G.me, 70)}</div><div class="pq-a d${clima >= ALTO ? ' p' : clima < BAIXO ? ' l' : ''}" aria-hidden="true">${retrato(o, clima)}</div></div>`;
B.css(`.pq-sc{position:relative;height:168px;border-radius:18px;overflow:hidden;margin:2px 0 10px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.06)}
.pq-bg{position:absolute;inset:0;width:100%;height:100%}
.pq-a{position:absolute;bottom:-4px;width:104px;height:104px;transition:transform .35s}.pq-a svg{width:100%;height:100%;display:block;overflow:visible}
.pq-a.e{left:calc(50% - 128px)}.pq-a.d{right:calc(50% - 128px)}.pq-a.d.p{transform:translateX(-14px) rotate(-3deg)}.pq-a.d.l{transform:translateX(18px) rotate(3deg)}
.pq-pg{display:flex;gap:6px;justify-content:center;margin:0 0 8px}.pq-pg i{width:22px;height:5px;border-radius:9px;background:var(--line)}.pq-pg i.on{background:var(--tom)}.pq-pg i.ok{background:var(--teal)}
.pq-t{font-size:15.5px;line-height:1.5;margin:0 2px 10px;color:var(--tx)}
.pq-r{border-left:4px solid var(--line);background:var(--card);border-radius:4px 14px 14px 4px;padding:10px 12px;margin:0 0 12px;font-size:15px;line-height:1.48;color:var(--tx)}
.pq-r.g{border-color:var(--good)}.pq-r.b{border-color:var(--bad)}
.pq-d{margin:0 0 10px;font-size:13.5px;color:var(--tx2)}.pq-d summary{cursor:pointer;padding:6px 2px;font-weight:700}.pq-d ul{margin:2px 0 6px;padding-left:18px}.pq-d li{margin:3px 0}
.row.pqo{align-items:center}.row.pqo .ri{display:none}.row.pqo .rt b{white-space:normal;font-weight:600;font-size:15px;line-height:1.34}
.row.pql .rt b{white-space:normal}
.pq-n{list-style:none;margin:0 0 12px;padding:0}.pq-n li{display:flex;gap:9px;padding:7px 2px;border-bottom:1px solid var(--line);font-size:14.5px;line-height:1.38}.pq-n li:last-child{border:0}.pq-n span{flex:0 0 20px;text-align:center}
.pq-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.pq-c{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:12px 14px;margin:0 0 10px;font-size:15px;line-height:1.5}
.pq-m{background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.16);color:#fff;text-align:left}
.pq-m .pq-v,.pq-m .pq-v b,.pq-m .pq-v p,.pq-m h4{color:#fff}.pq-m .pq-v small,.pq-m .pq-real{color:rgba(255,255,255,.76)}
.pq-c h4{margin:0 0 6px;font-family:var(--f-t);font-size:15px}.pq-c p{margin:0}
.pq-v{display:flex;gap:10px;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:11px 12px;margin:0 0 10px}.pq-v .av{flex:0 0 46px;width:46px;height:46px}.pq-v .av svg{width:46px;height:46px}
.pq-v b{display:block;font-size:14px}.pq-v small{color:var(--tx2);font-size:12.5px}.pq-v p{margin:5px 0 0;font-size:14.5px;line-height:1.48}
.pq-f{display:block;font-size:12.8px;line-height:1.4;margin-top:4px;color:var(--tx2)}
.si .pq-f{color:inherit;opacity:.92}
.pq-sw{height:auto}
.pq-sw .sc{position:relative;inset:auto;height:auto;width:100%}
.pq-sw .sp{height:196px;flex:none;overflow:hidden}
.pq-sw .sp .av{width:58%;align-self:end}
.pq-sw .si{padding-bottom:16px}
.pq-duo{display:flex;justify-content:center;gap:0;margin:0 0 4px}.pq-duo div{width:84px;height:84px}.pq-duo svg{width:84px;height:84px}`);

// ===================================================================
// 13. TELAS
// ===================================================================
const topo = () => { if (typeof document !== 'undefined') { const b = document.getElementById('sheetBody'); if (b) b.scrollTop = 0; } };
const anda = f => { let r; try { r = f(); } catch (e) { console.error(e); } if (B.ui.render) B.ui.render(); UI().refresh(); topo(); if (B.save) B.save(); return r; };
const pistasHtml = (c, ab) => (c && c.cu && c.cu.length ? `<details class="pq-d"${ab ? ' open' : ''}><summary>O que você reparou em ${esc(c.p.first)}</summary><ul>${c.cu.map(z => `<li>${esc(z[0])}</li>`).join('')}</ul></details>` : '');
const pontos = cur => { const n = cur.pl ? cur.pl.length : 3, a = cur.ph === 'lugar' ? -1 : cur.ph === 'cena' ? cur.i : n; return `<div class="pq-pg" role="img" aria-label="${cur.ph === 'lugar' ? 'Escolha do lugar' : cur.ph === 'cena' ? 'Momento ' + (cur.i + 1) + ' de ' + n : 'Despedida'}">${Array.from({ length: n + 1 }, (_, i) => `<i class="${i < a ? 'ok' : i === a ? 'on' : ''}"></i>`).join('')}</div>`; };
const nomeCurto = c => c.p.first;
const viewDate = () => {
  const G = B.G, s = rd(G), cur = s && s.cur;
  if (!cur) return null;
  const c = contato(G, cur.c), p = c ? c.p : (cur.nam && B.npc(cur.nam)) || (cur.am && B.npc(cur.c.slice(1))) || (cur.fimC && cur.fimC.p);
  if (!p) { delete s.cur; return null; }
  const L = cur.L ? lugar(cur.L) : null, par = t => `<p class="pq-t">${esc(t)}</p>`;
  const alt = `${G.me.first} e ${p.first}${L ? ', ' + tx(L.em, p) : ''}`;
  const cena0 = palcoHtml(G, cur.ph === 'dtr' || cur.dtr ? 'cozinha' : L ? L.s : 'recado', p, cur.cl, alt);
  if (cur.ph === 'sum') {
    const ic = { 1: '✓', 0: '○', 2: '👀' };
    const nt = cur.nt || [];
    return {
      title: cur.dtr ? 'O que nós somos?' : 'No caminho de casa',
      top: cena0 + (cur.R ? `<div class="pq-r ${cur.rc || ''}">${esc(cur.R)}</div>` : '') + (cur.D ? par(cur.D) : '') +
        (nt.length ? `<div class="pq-c"><h4>O que estava ali o tempo todo</h4><ul class="pq-n" style="margin:0">${nt.map(n => `<li><span aria-hidden="true">${ic[n[0]]}</span><div>${n[0] === 1 ? '' : n[0] === 0 ? '<span class="pq-sr">Passou batido: </span>' : ''}${esc(n[1])}.</div></li>`).join('')}</ul></div>` : ''),
      items: [{ icon: '🏠', t: cur.dtr ? 'Guardar os copos' : 'Chegar em casa', cls: 'pqf', hot: true, fn: () => { const x = rd(B.G); if (x) delete x.cur; if (B.save) B.save(); UI().back(); } }]
    };
  }
  const itens = cur.ph === 'lugar'
    ? cur.O.map((o, i) => { const l = lugar(o.v), v = B.price(l.c); return { icon: l.i, t: l.n, s: l.sub, r: v ? B.fmt(v) : 'de graça', cls: 'pql', dis: v > Math.max(0, G.money), fn: () => anda(() => escolhe(B.G, i)) }; })
    : cur.O.map((o, i) => ({ icon: '', t: o.t, cls: 'pqo', fn: () => anda(() => escolhe(B.G, i)) }));
  return {
    title: cur.ph === 'dtr' ? 'O que nós somos?' : cur.ph === 'lugar' ? `${c && c.t ? 'Passeio' : 'Encontro'} com ${p.first}` : L.n.length < 24 ? `${p.first}: ${low(L.n)}` : p.first,
    top: cena0 + (cur.ph === 'dtr' ? '' : pontos(cur)) + (cur.R ? `<div class="pq-r ${cur.rc || ''}">${esc(cur.R)}</div>` : '') + (cur.A ? par(cur.A.join(' ')) : '') + cur.T.map(par).join('') + (cur.ph === 'lugar' ? '<p class="note">Escolha o lugar pensando na pessoa. O que você reparou até aqui já diz alguma coisa.</p>' : ''),
    items: itens.concat(cur.ph === 'lugar' ? [{ icon: '↩️', t: 'Deixar para outro dia', cls: 'slim', fn: () => { const x = rd(B.G); if (x) delete x.cur; UI().back(); } }] : []),
    bottom: (c ? pistasHtml(c) : '') + (cur.ph === 'cena' || cur.ph === 'fim' ? '<button class="btn pq-au" type="button" style="width:100%;margin-top:4px">Resolver no automático</button>' : ''),
    mount: el => { const b = el.querySelector('.pq-au'); if (b) b.onclick = () => { B.sfx && B.sfx('tap'); anda(() => autoResolve(B.G)); }; }
  };
};
const abre = c => { const r = anda(() => comeca(B.G, c)); if (r) UI().push(viewDate); else UI().toast(B.used('pq_date') >= DATE_ANO ? 'Você já teve encontros demais este ano. O guarda-roupa pediu trégua.' : 'Agora não é um bom momento.', '💤'); };

const SITU = c => c.t ? (c.nd ? 'Vocês saíram ' + (c.nd > 1 ? c.nd + ' vezes' : 'uma vez') : 'Vocês se conheceram ' + c.o) : c.fic ? (c.dq ? 'Ficando, com conversa pela metade' : 'Ficando') : c.nd ? (c.cl >= ALTO ? 'O primeiro encontro foi ótimo' : 'O primeiro encontro foi um talvez') : 'Vocês se conheceram ' + c.o;
const viewContato = id => () => {
  const G = B.G, c = contato(G, id); if (!c) return null;
  const p = c.p, n = p.first, falta = DATE_ANO - B.used('pq_date'), sab = [];
  if (c.kn.g) sab.push(`Gosta ${GO[c.g].de}.`);
  if (c.kn.h) sab.push(`Tem ${HU[c.h].n}.`);
  if (c.kn.m) sab.push(cap(`tem a mania de ${tx(MA[c.m].inf, p)}.`));
  if (c.kn.l) sab.push(cap(tx(LI[c.l].nt, p)) + '.');
  if (c.kn.q && c.dq) sab.push(cap(QU[c.q].nt) + '.');
  const anti = !podeSair(G) ? (B.partner() ? 'Você já tem alguém' : 'Agora não') : falta <= 0 ? 'Só no ano que vem' : '';
  const some = f => () => UI().act(() => {
    solta(B.G, c, f);
    if (f === 'gentil') { B.stat('karma', 1); return { t: tx(c.nd ? fp('gentil', ['Você escreveu que gostou de conhecer %N e que não ia seguir. %N respondeu "obrigad{o|a} por falar". Levou trinta segundos.', 'Você disse a verdade, com cuidado. %N mandou um "boa sorte" que parecia de verdade.']) : 'Você avisou %N que não ia rolar. %N respondeu com um joinha digno.', p), icon: '🤝', nolog: true }; }
    B.stat('karma', -2); return { t: tx(fp('sumir', ['Você parou de responder. As mensagens de %N foram ficando mais curtas: "oi", depois "tudo bem?", depois um ponto.', 'Você silenciou a conversa. Três semanas depois, %N mandou "acho que entendi". Tinha entendido.']), p), icon: '👻', nolog: true };
  });
  return {
    title: n,
    top: `<div class="pq-duo"><div>${retrato(p, c.nd ? c.cl : 58)}</div></div><p class="pq-t" style="text-align:center">${esc(`${n}, ${B.anos(p.age)}${p.job && !c.t ? ' · ' + p.job : ''}`)}<br><small style="color:var(--tx2)">${esc(SITU(c))}</small></p>${sab.length ? `<div class="pq-c"><h4>O que você já sabe</h4><p>${esc(sab.join(' '))}</p></div>` : ''}${pistasHtml(c, 1)}`,
    items: [
      { icon: c.nd ? '🌙' : '💬', t: c.t ? (c.nd ? 'Combinar outro passeio' : 'Combinar um passeio') : c.nd === 0 ? 'Marcar o primeiro encontro' : c.nd === 1 ? 'Marcar o segundo encontro' : 'Sair de novo', s: anti || (falta === 1 ? 'Último encontro do ano' : `Dá para sair ${falta} vezes este ano`), hot: !anti, dis: !!anti, fn: () => abre(c) },
      c.fic && !c.t && { icon: '❔', t: 'Conversar: o que nós somos?', s: c.esp ? 'A conversa ficou aberta' : 'Alguém precisa perguntar', dis: B.used('pq_dtr2') > 0 || !podeSair(G), fn: () => { if (!B.limit('pq_dtr2', 1)) return; anda(() => abreDtr(B.G, c)); UI().push(viewDate); } },
      !c.t && { h: 'Encerrar' },
      !c.t && { icon: '🤝', t: 'Dizer que não vai seguir', s: 'Uma mensagem honesta', fn: some('gentil') },
      !c.t && c.nd > 0 && { icon: '👻', t: 'Sumir sem responder', s: 'O mundo é menor do que parece', fn: some('sumiu') }
    ].filter(Boolean)
  };
};
const causoTxt = (k, n) => { const p = { first: k[2], g: k[4] || 'f' }; return n ? tx(DE[k[0]].x[Math.min(2, n - 1)], p) : tx(DE[k[0]].f, p); };
const viewCausos = () => {
  const G = B.G, s = rd(G), ks = (s && s.k) || [];
  return {
    title: 'Causos de encontro',
    top: '<p class="note">Encontro ruim passa. O causo fica, e cresce um pouco cada vez que você conta.</p>',
    items: ks.length ? ks.slice().reverse().map(k => ({
      icon: '🗣️', t: DE[k[0]].ti, s: `Com ${k[2]}, em ${k[1]}. ` + (k[3] ? `Contado ${k[3] === 1 ? 'uma vez' : k[3] + ' vezes'}: ${causoTxt(k, k[3])}` : 'Ainda na versão original'), cls: 'pql', dis: B.used('pq_causo') >= 2,
      fn: () => UI().act(() => {
        if (!B.limit('pq_causo', 2)) return { t: 'Já ouviram demais este ano.', toast: true };
        const a = amigoDe(G); k[3]++; const par0 = B.partner(), pa = par0 && !a ? par0 : a; B.stat('hap', 2); if (pa) B.bond(pa, 3);
        const x = causoTxt(k, k[3]), quem = pa ? pa.first : 'o rapaz da portaria';
        return { icon: '🗣️', title: DE[k[0]].ti, nolog: true, t: (k[3] >= 4 ? `${cap(quem)} já sabia de cor e pediu mesmo assim. ` : '') + fp('caus', [`Você contou para ${quem}. Na versão de hoje, ${x}. Ninguém pediu provas.`, `Você contou de novo, com gestos. Hoje ${x}. ${cap(quem)} precisou encostar na parede.`, `"E aí", você disse, "${x}". ${cap(quem)} pousou o copo para ouvir melhor.`, `${cap(quem)} disse que da outra vez tinha sido diferente. Você jurou: ${x}.`]) };
      })
    })) : [{ empty: 'Nenhum desastre até agora. Paciência.' }]
  };
};
const cabHist = (G, p) => `<div class="pq-duo"><div>${retrato(G.me, 80)}</div><div>${retrato(p, 85)}</div></div>`;
const OCC = { casamento: 'na festa de casamento', prata: 'nas bodas de prata', ouro: 'nas bodas de ouro', bodas: 'no aniversário de casamento', neto: 'na hora do lanche', escola: 'num trabalho da escola', velorio: 'no velório', sala: 'na sala de casa', causo: 'no almoço de domingo' };
const versHtml = (G, v) => { const pp = v[6] ? G.npcs.find(x => x.id === v[6]) : v[0] === 'eu' ? G.me : null; return `<div class="pq-v"><div class="av" aria-hidden="true">${pp ? B.avatar(pp) : ''}</div><div><b>${esc(v[1])}</b><small>${esc((OCC[v[3]] || 'em casa') + ', ' + v[2])}</small><p>${esc(v[4])}</p></div></div>`; };
const viewHist = pid => () => {
  const G = B.G, p = B.npc(pid), s = historia(G, pid); if (!p || !s) return null;
  const vs = (s.v || []).slice().reverse();
  return {
    title: 'Como a gente se conheceu',
    top: cabHist(G, p) + `<div class="pq-c"><h4>O que aconteceu mesmo</h4><p>${esc(verdade(s, p))}</p></div>` + (vs.length ? '<div class="sec"><span>As versões</span></div>' + vs.map(v => versHtml(G, v)).join('') : ''),
    items: [{ h: 'Pedir para alguém contar', r: B.used('pq_conta') ? 'só no ano que vem' : '' }].concat(contadores(G, p).map(z => ({ av: z.p, t: z.n, s: z.r, dis: B.used('pq_conta') > 0, fn: () => UI().act(() => {
      if (!B.limit('pq_conta', 1)) return null;
      const t = conta(G, p, z.k, z.k === 'eu' ? null : z.p, 'sala'); B.stat('hap', 2); if (z.k !== 'eu') B.bond(z.p, 2);
      return { av: z.p, title: z.k === 'eu' ? 'A sua versão' : `A versão de ${z.n}`, t, nolog: true };
    }) })))
  };
};
const viewPais = () => {
  const G = B.G, x = (rd(G) || {}).pais; if (!x) return null;
  return { title: 'Como seus pais se conheceram', top: `<div class="pq-c"><h4>${esc(x.a + ' e ' + x.b)}</h4><p>${esc(x.t)}</p></div>` + (x.v || []).map(v => `<div class="pq-c"><h4>A versão de ${esc(v[1])}, ${esc(OCC[v[3]] || 'em casa')}, ${v[2]}</h4><p>${esc(v[4])}</p></div>`).join(''), items: [{ note: 'Cada pessoa contava de um jeito. Você guardou todos.' }] };
};
// a história do par atual (ou do último), se foi jogada
const parHist = G => { const p = B.partner(); if (p && historia(G, p.id)) return p; const s = rd(G); if (!s) return null; const ks = Object.keys(s.s).filter(k => B.npc(k)); return p ? null : ks.length ? B.npc(ks[ks.length - 1]) : null; };
const viewHub = () => {
  const G = B.G, teen = G.me.age < 18, s = rd(G), cs = (s && s.c) || [], par = B.partner(), ph = parHist(G), it = [];
  let top = '';
  if (!livre(G)) return { title: teen ? 'Paquera' : 'Encontros', items: [{ empty: 'Isso fica para quando a vida permitir uma praça e um banco.' }] };
  if (naoQuer(G)) {
    top = '<p class="note">Você pediu sossego nesse assunto, e o assunto obedeceu. Ninguém do outro lado da mesa, nenhuma indireta.</p>';
  } else if (par && !teen) {
    top = `<p class="note">Você e ${esc(par.first)} estão ${esc(par.rel === 'conjuge' ? tx('<casados|casadas>', par) : par.rel === 'noivo' ? tx('<noivos|noivas>', par) : 'namorando')}. Os encontros novos ficam guardados; as histórias, não.</p>`;
  } else if (!teen && deLuto(G)) {
    top = '<p class="note">Este ano ainda é de saudade. A praça continua lá, sem pressa.</p>';
  } else {
    const cur = s && s.cur;
    if (cur) it.push({ icon: '⏯️', t: cur.ph === 'sum' ? 'Rever o fim do encontro' : 'Voltar para o encontro', s: 'Ficou pela metade', hot: true, fn: () => UI().push(viewDate) });
    if (!cs.length && !(s && s.x.length)) top = `<p class="note">${teen ? 'Um passeio com alguém da sua idade: o lugar, a conversa e um tchau sem jeito. Repare na pessoa.' : 'Um encontro dura um minuto: o lugar, três momentos e a despedida. Repare na pessoa, que ela dá as pistas.'}</p>`;
    if (cs.length) { it.push({ h: teen ? 'Gente que você conheceu' : 'Conversas abertas' }); cs.forEach(c => it.push({ av: Object.assign({}, c.p, { bond: c.nd ? c.cl : 58 }), t: `${c.p.first}, ${c.p.age}`, s: SITU(c), go: true, cls: 'pql', fn: () => UI().push(viewContato(c.id)) })); }
    const ac = acasos(G), ab = ac.filter(e => !e.f);
    it.push({ h: teen ? 'Por aí, este ano' : 'O acaso, este ano' });
    if (ab.length) ab.forEach(e => { const d = cxDef(e.id); it.push({ icon: teen ? '💌' : '✨', t: cap(tx(d.g, { first: '', g: 'm' }, varsCx(G))), s: 'Ver quem é', cls: 'pql', fn: () => UI().act(() => acaso(B.G, e)) }); });
    else it.push({ note: 'O acaso já fez a parte dele este ano.' });
    if (!teen) it.push({ icon: '🔥', t: 'Bobinder', s: 'Perfis, fotos com peixe e, com match, o encontro', go: true, fn: () => UI().push(P().viewApp) });
  }
  const ks = (s && s.k) || [];
  if (ph || ks.length || (s && s.pais)) it.push({ h: 'Histórias' });
  if (ph) it.push({ icon: '💞', t: 'Como a gente se conheceu', s: `Você e ${ph.first}, em ${historia(G, ph.id).y}` + ((historia(G, ph.id).v || []).length ? ` · ${historia(G, ph.id).v.length === 1 ? '1 versão' : historia(G, ph.id).v.length + ' versões'}` : ''), go: true, cls: 'pql', fn: () => UI().push(viewHist(ph.id)) });
  if (ks.length) it.push({ icon: '🗣️', t: 'Causos de encontro', s: ks.length === 1 ? 'Um desastre, pronto para contar' : `${ks.length} desastres, prontos para contar`, go: true, fn: () => UI().push(viewCausos) });
  if (s && s.pais) it.push({ icon: '📼', t: 'Como seus pais se conheceram', s: s.pais.a + ' e ' + s.pais.b, go: true, cls: 'pql', fn: () => UI().push(viewPais) });
  if (!teen && !par) it.push({ icon: naoQuer(G) ? '💭' : '🔕', t: naoQuer(G) ? 'Voltar a pensar no assunto' : 'Não quero saber disso', s: naoQuer(G) ? 'Reabre os encontros' : 'Ninguém mais pergunta, e está tudo certo', cls: 'pql', fn: () => UI().act(() => { const z = st(B.G); if (z.nao) { delete z.nao; return { t: 'O assunto voltou, sem alarde.', toast: true, nolog: true }; } z.nao = B.G.year; delete z.cur; z.c.slice().forEach(c => solta(B.G, c, 'gentil')); return { t: 'Combinado. O jogo não toca mais nisso, a não ser que você toque.', toast: true, icon: '🔕', nolog: true }; }) });
  return { title: teen ? 'Paquera' : 'Encontros', top, items: it };
};

// ===================================================================
// 14. BOBINDER: perfis com pista e o encontro jogado no match
// ===================================================================
const traApp = (G, p) => {
  const y = G.yr.pqd || (G.yr.pqd = {});
  return y[p.id] || (y[p.id] = Object.assign(TRACO(G, false), { f: B.rand(0, FOTOS.length - 1), b: B.rand(0, 2) }));
};
const PE = P();
if (PE && PE.viewApp && !PE.viewApp._pq) {
  const v0 = PE.viewApp;
  const w = function () {
    const v = v0.apply(this, arguments);
    try {
      const G = B.G, a = G && G.yr && G.yr.app, p = a && a.left > 0 && a.deck && a.deck[a.i];
      if (p && v && typeof v.top === 'string' && G.me.age >= 18) {
        const t = traApp(G, p), HB = HU[t.h].bio;
        v.top = v.top.replace('<div class="swipe">', '<div class="swipe pq-sw">').replace(/(<small>Aparência \d+%)[^<]*(<\/small>)/, (m, x, z) => `${x}${z}<span class="pq-f">📷 ${esc(tx(GO[t.g].foto, p))}<br>📷 ${esc(tx(FOTOS[t.f], p))}<br>“${esc(tx(t.b < 2 ? HB[t.b % HB.length] : GO[t.g].bio, p))}”</span>`);
      }
    } catch (e) { console.error('pq app', e); }
    return v;
  };
  w._pq = true; PE.viewApp = w;
  const s0 = PE.swipe;
  PE.swipe = function (like) {
    const G = B.G, a = G && G.yr && G.yr.app, p = a && a.deck && a.deck[a.i];
    const r = s0.apply(this, arguments);
    try {
      if (like && p && r && Array.isArray(r.choices) && r.title === 'Deu match!' && G.me.age >= 18 && p.age >= 18 && livre(G) && podeSair(G) && !naoQuer(G) && B.used('pq_date') < DATE_ANO) {
        r.choices.splice(1, 0, { t: 'Jogar o encontro', sub: 'Lugar, três momentos e a despedida', fx: () => {
          const t = traApp(G, p), HB = HU[t.h].bio, tr = { g: t.g, h: t.h, m: t.m, l: t.l, q: t.q };
          delete p.bio;
          const c = conhece(G, p, tr, { o: 'num match do Bobinder', via: 'app' });
          c.cu.push([tx(GO[t.g].foto, p), 'a primeira foto do perfil']); c.kg = 'a primeira foto do perfil';
          c.cu.push([tx('No perfil: "' + (t.b < 2 ? HB[t.b % HB.length] : GO[t.g].bio) + '"', p), 'a frase do perfil']);
          if (comeca(G, c)) UI().push(viewDate);
          return null;
        } });
      }
    } catch (e) { console.error('pq swipe', e); }
    return r;
  };
}

// ===================================================================
// 15. MENUS
// ===================================================================
B.addMenu('people', {
  id: 'pq', order: 12, min: 13, cond: G => livre(G),
  item: G => {
    const s = rd(G), teen = G.me.age < 18, par = B.partner(), ph = parHist(G), n = (s && s.c || []).length;
    if (par && !teen && !ph && !(s && (s.k.length || s.pais))) return null; // quem tem par e nunca jogou um encontro não vê linha nova
    return { icon: teen ? '💌' : '🌙', t: teen ? 'Paquera' : par ? 'Histórias de encontro' : 'Encontros', s: s && s.cur ? 'Um encontro ficou pela metade' : naoQuer(G) ? 'Em silêncio, como você pediu' : par && !teen ? (ph ? 'Como você e ' + ph.first + ' se conheceram' : 'Os causos de antes') : n ? (n === 1 ? `${s.c[0].p.first} está na conversa` : `${n} conversas abertas`) : teen ? 'Um bilhete, um sorvete, um tchau' : 'Conhecer alguém e jogar o encontro', go: true, busca: 'encontro namoro paquera amor solteiro date romance conhecer alguem', fn: () => UI().push(viewHub) };
  }
});
const ehPar = p => p && p.alive && ['namorado', 'noivo', 'conjuge'].includes(p.rel);
B.addMenu('person', {
  id: 'pq_hist', order: 30, cond: (G, p) => { const q = p && (p.id ? p : B.npc(p)); return !!q && !!historia(G, q.id) && (ehPar(q) || !q.alive); },
  item: (G, p) => { const q = p.id ? p : B.npc(p); return { icon: '💞', t: 'Como a gente se conheceu', s: 'O que aconteceu e o que cada pessoa conta', go: true, fn: () => UI().push(viewHist(q.id)) }; }
});
const parente = G => { const L = [['mae', 'Sua mãe'], ['pai', 'Seu pai'], ['avo', null], ['tio', null], ['irmao', null]]; for (const [r, n] of L) { const p = B.npcs(r).find(x => !x.away && x.age >= 18); if (p) return { p, n: n || (r === 'avo' ? B.gp(p, 'Seu avô', 'Sua avó') : r === 'tio' ? B.gp(p, 'Seu tio', 'Sua tia') : B.gp(p, 'Seu irmão', 'Sua irmã')) + ' ' + p.first }; } return null; };
B.addMenu('person', {
  id: 'pq_fam', order: 31, cond: (G, p) => { const q = p && (p.id ? p : B.npc(p)), s = q && historia(G, q.id); return !!s && !s.fam && ['namorado', 'noivo'].includes(q.rel) && q.alive && livre(G) && !!parente(G); },
  item: (G, p) => { const q = p.id ? p : B.npc(p); return { icon: '🍲', t: 'Levar para conhecer a sua família', s: 'Almoço de domingo, com todo mundo olhando', fn: () => UI().act(() => {
    const s = historia(G, q.id), f = parente(G), l = LI[s.l]; if (!s || !f || !l) return null;
    const v = { F: f.n };
    return { av: q, title: 'Almoço de domingo', nolog: true, t: tx(fp('fami', ['%N chegou com um bolo e o cabelo molhado de tanto pentear.', '%N trouxe flores para a mesa e errou o nome de um primo.', '%N perguntou três vezes se a camisa estava boa. Estava.']), q) + ' ' + tx(l.fam[0], q, v), choices: B.shuffle([
      { t: tx(l.fam[1], q, v), fx: () => { s.fam = B.G.year; B.bond(q, 9); B.bond(f.p, 3); B.stat('hap', 5); B.log(tx(`%N conheceu a sua família. No aperto, você ficou do lado {dele|dela}.`, q), 'good'); return { nolog: true, icon: '🍲', c: 'good', t: tx(fp('famok', ['%N apertou a sua mão por baixo da mesa e só soltou na sobremesa. No carro, disse: "você viu". Você tinha visto.', 'Ninguém mais percebeu nada. %N percebeu tudo e repetiu o prato.', `Na saída, ${low(f.n)} disse que {ele|ela} "é das nossas". %N levou três potes de comida.`]), q) }; } },
      { t: tx(l.fam[2], q, v), fx: () => { s.fam = B.G.year; B.bond(q, -9); B.bond(f.p, 2); B.stat('hap', -2); B.log(tx('%N conheceu a sua família e voltou para casa olhando pela janela.', q), ''); return { nolog: true, icon: '🍲', c: 'bad', t: tx(fp('famno', ['%N sorriu até o fim, que era longe. No carro, ligou o rádio antes de você falar.', 'A família adorou. %N agradeceu a todos, um por um, e não disse nada até a sua rua.', '%N ajudou a lavar a louça para ter uma parede para olhar.']), q) }; } }
    ]) };
  }) }; }
});

// ===================================================================
// 16. O ANO PASSA: conversas esfriam, gente volta, a história é contada
// ===================================================================
B.on('year', G => {
  const s = rd(G); if (!s) return; st(G);
  if (s.cur) { if (['cena', 'fim', 'nao'].includes(s.cur.ph)) autoResolve(G); delete s.cur; }
  let falou = 0;
  s.c.slice().forEach(c => {
    c.p.age++;
    if (c.p.job && c.p.age === 18 && B.npcJob) c.p.job = B.npcJob(c.p);
    if (c.t ? G.me.age >= 18 || c.p.age >= 18 : !mesmaFase(G, c.p)) { solta(G, c, 'cresceu'); return; }
    if (!c.t && (B.partner() || !livre(G))) { const n = c.nd; solta(G, c, n ? 'gentil' : 'esfriou'); if (n && !falou++ && B.partner()) B.log(tx('Você contou para %N que estava namorando outra pessoa. {Ele|Ela} agradeceu por saber por você.', c.p)); return; }
    const par = G.year - c.lu;
    if (c.t ? par >= 2 : !c.nd ? par >= 2 : par >= (c.fic ? 3 : 2)) {
      solta(G, c, 'esfriou');
      if (c.nd && !c.t && !falou++) B.cor({ k: 'pq_esfria', p: 2, fn: () => ({ t: tx(fp('esfria', ['A conversa com %N foi virando "feliz aniversário", depois um joinha, depois nada.', 'Você e %N ficaram de se ver, e ficaram nisso.', '%N começou a namorar alguém que respondia mensagem. Mandou avisar, com educação.', 'O contato de %N continua no celular, entre o encanador e a pizzaria.']), c.p) }) });
    }
  });
}, 61);
B.on('afterYear', G => {
  const s = rd(G); if (!s || !s.s) return;
  const p = B.partner(), h = p && s.s[p.id], longe = G.prison || (B.away && B.away());
  if (h && p.rel === 'conjuge') {
    const vd = G.vd && G.vd.c && G.vd.c[p.id], k = vd && typeof vd.k === 'number' ? vd.k : G.year - (G.me.age - (p.married ?? G.me.age)), n = G.year - k;
    if ([10, 25, 40, 50, 60].includes(n) && h.bd !== n && !longe) {
      h.bd = n;
      const L = contadores(G, p), q = { 10: 'par', 25: 'sogro', 40: 'amigo', 50: 'filho', 60: 'neto' }[n], z = L.find(x => x.k === q) || L.find(x => !['eu', h.bq].includes(x.k)) || L.find(x => x.k === 'par');
      if (z) { h.bq = z.k; const t = conta(G, p, z.k, z.p, n === 25 ? 'prata' : n === 50 ? 'ouro' : 'bodas'), f = (t.match(/[^.!?]+[.!?]+"?/g) || [t]).map(x => x.trim().replace(/"/g, "'")); B.log(`${n} anos de casamento, e quem contou como vocês se conheceram foi ${z.n}: "${f.length > 1 ? f[0] + ' ' + f[f.length - 1] : f[0]}"`, 'good'); }
    }
  }
  if (longe) return;
  if (h && G.year - h.y >= 6 && (h.m || h.m2) && (h.ec || 0) < 2 && B.chance(0.11)) {
    const m = MA[h.m || h.m2]; if (m) B.cor({ k: 'pq_eco', p: 2, fn: () => { h.ec = (h.ec || 0) + 1; return { t: tx(m.eco[h.ec - 1], p) }; } });
  } else if (s.k && s.k.length && G.me.age >= 28 && B.chance(0.05)) {
    const k = B.pick(s.k); if (G.year - k[1] >= 5) B.cor({ k: 'pq_causo', p: 2, fn: () => { k[3]++; const x = causoTxt(k, k[3]); return { t: fp('causl', [`No almoço, pediram a história do encontro com ${k[2]}. Na versão deste ano, ${x}.`, `Alguém novo na roda, e você contou o caso de ${k[2]}. Agora ${x}.`, `Você contou outra vez a noite com ${k[2]}. Desde a última, a história cresceu: ${x}.`]) }; } });
  }
}, 40);

// quem volta: anos depois, num lugar onde não dá para fingir
const EVQ = d => { B.ev(d); return d; };
const PAPEIS = [
  { k: 'dentista', o: 'na cadeira do dentista', t: 'A broca parou a um palmo da sua boca. Por trás da máscara, uma voz disse: "eu conheço esse molar". Era %N.', x: 'O tratamento saiu sem anestesia extra e sem ressentimento. A conta, normal.' },
  { k: 'banco', o: 'na mesa do gerente do banco', t: 'O gerente demorou no seu cadastro. Tirou os óculos, limpou, pôs de novo. No crachá estava escrito %N.', g: 'A gerente demorou no seu cadastro. Tirou os óculos, limpou, pôs de novo. No crachá estava escrito %N.', x: 'O seu cadastro foi aprovado em quatro minutos. Existe um carimbo só para isso.' },
  { k: 'vizinho', o: 'no corredor do prédio', c: povo, t: 'Mudou gente para o andar de cima. À noite, bateram na sua porta pedindo um abridor de lata. Era %N, de chinelo.', x: 'O abridor voltou no dia seguinte, com um bolo em cima.' },
  { k: 'casamento', o: 'na mesa 14 de um casamento', t: 'No casamento de um primo, puseram você na mesa 14. O cartãozinho ao lado do seu dizia: %N.', x: 'Dividiram o bem-casado e a opinião sobre a banda.' },
  { k: 'medico', o: 'no plantão do pronto-socorro', t: 'Você torceu o pé numa calçada. No plantão, a cortina abriu e a pessoa do estetoscópio leu o seu nome em voz alta, devagar. Era %N.', x: 'A faixa ficou firme, e o conselho também: "olha para a calçada".' },
  { k: 'mesario', o: 'na seção eleitoral', c: G => G.country === 'BR' && povo(G), t: 'Na eleição, a pessoa que conferia os documentos levantou os olhos na sua foto. "Você não mudou nada. A foto, sim." Era %N.', x: 'Você votou, ganhou o comprovante e um aceno por cima da urna.' },
  { k: 'professor', o: 'na reunião de pais da escola', c: G => B.npcs('filho').some(k => k.age >= 6 && k.age <= 15), t: 'Reunião de pais. A sala de aula tinha mapa, cadeirinhas e {um professor novo|uma professora nova}. No quadro, com letra bonita: %N.', x: 'O boletim veio com um recado gentil no verso, e nada sobre o passado.' },
  { k: 'aviao', o: 'no assento ao lado, num voo de nove horas', n: 25, t: 'Voo de nove horas. Você já estava de cinto quando a pessoa do assento ao lado chegou, olhou o número, olhou você e olhou o número outra vez. Era %N.', x: 'Nove horas é bastante tempo. Sobrou até para o filme.' },
  { k: 'padaria', o: 'na fila do pão, de novo', t: 'Na padaria, alguém disse "pode passar, eu estou escolhendo". Você conhecia aquela voz escolhendo pão. Era %N.', x: 'Saíram <os dois|as duas> da padaria com o pão errado e ninguém voltou para trocar.' },
  { k: 'vistoria', o: 'numa vistoria do carro', c: G => (G.assets || []).some(a => a.kind === 'carro'), t: 'Vistoria do carro. A pessoa da prancheta deu a volta inteira, bateu no pneu e disse: "o farol está bom. E você?" Era %N.', x: 'O carro passou. Você, com ressalvas.' }
];
const VOLTA = {
  sumiu: { t: 'Da última vez, você parou de responder. %N lembrava do dia.',
    a: ['Pedir desculpa, sem enfeite', '"Demorou %D, mas chegou", disse %N. Não fez discurso. Só pareceu ficar um pouco mais leve, e você também.', 3, 4],
    b: ['Fingir que é outra pessoa', '"Claro, claro", disse %N. "Então manda um abraço para aquele meu conhecido que foi comprar pão em %y%E e não voltou."', -2, -3] },
  fora: { t: 'Da última vez, %N tinha dito que não ia continuar. Você tinha aceitado.',
    a: ['Cumprimentar como quem encontra gente boa', '"Você foi a pessoa mais educada para quem eu já disse não", contou %N. "Eu uso você de exemplo."', 1, 5],
    b: ['Lembrar em voz alta que foi rejeitad[o|a]', 'O ambiente esfriou uns seis graus. %N disse "faz tempo", que é um jeito de abrir a porta para você sair.', -1, -3] },
  gentil: { t: 'Da última vez, foi você quem disse, com todas as letras, que não ia seguir.',
    a: ['Perguntar como vai a vida', '"Vai bem. E obrigad{o|a} por aquela mensagem", disse %N. "As outras pessoas sumiam. Eu guardei a sua."', 1, 6],
    b: ['Acenar de longe e resolver logo', '%N acenou de volta. Foi o tamanho certo para o assunto.', 0, 1] },
  esfriou: { t: 'Vocês nunca terminaram nada. Só foram parando de responder, <os dois|as duas>.',
    a: ['"Eu ainda te devo uma resposta de %y%E"', '%N pegou o celular, achou a conversa e mostrou. A última mensagem era "boa!". Ninguém sabe do que ela falava.', 1, 5],
    b: ['Falar do tempo', 'O tempo estava instável. Vocês concordaram nisso por seis minutos.', 0, 1] },
  livre: { t: 'Da última vez, vocês queriam coisas diferentes e tiveram a coragem de dizer.',
    a: ['Perguntar se %N achou o que queria', '%N pensou. "Achei metade", disse. "A outra metade eu parei de querer." Você entendeu muito bem.', 1, 5],
    b: ['Dizer que passou rápido', '"Passou nada", disse %N, rindo. Tinha razão.', 0, 2] },
  insistiu: { t: 'Da última vez, %N disse não e você insistiu. {Ele|Ela} não tinha esquecido. Deu um passo para trás.',
    a: ['Pedir desculpa e deixar espaço', 'Você disse que tinha errado, sem "mas". %N ouviu, agradeceu com a cabeça e não puxou conversa. Era o que cabia.', 4, 0],
    b: ['Fingir que não aconteceu', '%N pediu para outra pessoa atender você. Tinha todo o direito.', -3, -4] },
  cresceu: { t: 'A última vez que vocês se viram, <os dois|as duas> usavam uniforme.',
    a: ['Lembrar de como se conheceram', 'Tinha sido %O. %N lembrava de um detalhe que você tinha esquecido, e você, de outro. Montaram o dia inteiro.', 1, 7],
    b: ['Dizer "nossa, como você cresceu"', '%N riu. É o que se diz para sobrinho, e você já tinha dito.', 0, 2] }
};
const anosTxt = n => (n === 1 ? 'um ano' : n + ' anos');
EVQ({
  id: 'pq_volta', min: 20, max: 95, p: 0.34, once: false, icon: '🚪', dx: 'O reencontro com quem deu “match”', title: 'O mundo é pequeno',
  cond: G => { const s = rd(G); return !!(s && Array.isArray(s.x) && s.x.some(e => G.year - e.y >= 4 && !e.w) && (s.vn || 0) < 2 && livre(G) && adulto(G) && (!s.vy || G.year - s.vy >= 8)); },
  setup: G => {
    const s = rd(G), L = s.x.filter(e => G.year - e.y >= 4 && !e.w && G.year - e.a >= 18 && G.year - e.a <= 92); if (!L.length) return null;
    const e = B.pickW(L, z => (z.f === 'sumiu' || z.t ? 3 : 1.5)), a = G.year - e.a, ja = s.vp || [];
    const R = PAPEIS.filter(r => (!r.c || r.c(G)) && G.me.age >= (r.n || 0) && !ja.includes(r.k) && !(a > 68 && ['medico', 'professor', 'dentista', 'banco', 'vistoria'].includes(r.k)) && !(a < 24 && ['medico', 'professor', 'dentista', 'banco'].includes(r.k))); if (!R.length) return null;
    const r = B.pick(R); s.vn = (s.vn || 0) + 1; s.vy = G.year; s.vp = ja.concat(r.k); e.w = 1;
    return { pqe: { n: e.n, g: e.g, y: e.y, f: e.f, a, o: e.o, i: s.x.indexOf(e) }, r: r.k };
  },
  text: (G, c) => { const e = c.pqe, r = PAPEIS.find(z => z.k === c.r), p = { first: e.n, g: e.g }; return tx((e.g === 'f' && r.g) || r.t, p) + ' ' + tx(VOLTA[e.f] ? VOLTA[e.f].t : VOLTA.esfriou.t, p); },
  choices: ['a', 'b'].map(k => ({ t: (G, c) => { const V = VOLTA[c.pqe.f] || VOLTA.esfriou; return tx(V[k][0].replace('%y%E', c.pqe.y), { first: c.pqe.n, g: c.pqe.g }); }, fx: (G, c) => {
    const e = c.pqe, V = VOLTA[e.f] || VOLTA.esfriou, r = PAPEIS.find(z => z.k === c.r), p = { first: e.n, g: e.g };
    if (V[k][2]) B.stat('karma', V[k][2]); B.stat('hap', V[k][3]);
    return { t: tx(V[k][1].replace('%y%E', e.y), p, { D: anosTxt(G.year - e.y), O: e.o }) + (k === 'a' && e.f !== 'insistiu' ? ' ' + tx(r.x, p) : ''), c: V[k][3] >= 4 ? 'good' : V[k][3] < 0 ? 'bad' : '' };
  } })).concat([{ t: 'Pedir desculpa e propor um café', cond: (G, c) => !!c && c.pqe.f === 'sumiu' && podeSair(G) && !naoQuer(G), fx: (G, c) => reabre(G, c, 0.45) },
    { t: 'Propor um café, com calma', cond: (G, c) => !!c && !['sumiu', 'insistiu'].includes(c.pqe.f) && podeSair(G) && !naoQuer(G), fx: (G, c) => reabre(G, c, c.pqe.f === 'fora' ? 0.25 : 0.75) }])
});
const reabre = (G, c, ch) => {
  const s = st(G), e0 = s.x[c.pqe.i], e = e0 && e0.n === c.pqe.n ? e0 : s.x.find(z => z.n === c.pqe.n && z.y === c.pqe.y), r = PAPEIS.find(z => z.k === c.r), p0 = { first: c.pqe.n, g: c.pqe.g };
  if (!e || !B.chance(ch)) return { t: tx(c.pqe.f === 'fora' ? '"Continua sendo não", disse %N, sorrindo, "mas o pedido melhorou muito." Você riu também. Era verdade.' : '%N agradeceu e mostrou uma aliança. "Chegou um pouco tarde", disse, sem tristeza. Você deu parabéns, e era de coração.', p0), c: '' };
  s.x.splice(s.x.indexOf(e), 1);
  const p = B.person({ rel: 'conhecido', g: e.g, first: e.n, last: e.u, age: c.pqe.a, av: e.av, look: e.look, bond: 55 });
  p.id = B.npc(p.id) ? B.uid() : p.id;
  const q = e.q || [], n = conhece(G, p, { g: q[0], h: q[1], m: q[2], l: q[3], q: q[4] === 'leve' ? 'calma' : q[4] }, { o: `${e.o} e, ${anosTxt(G.year - e.y)} depois, ${tx(r.o, p)}`, via: 'vida' });
  if (e.pre) n.pre = e.pre;
  n.cu.push([tx(`Você já conhecia %N desde ${e.y}. Alguma coisa mudou, outras não.`, p), 'o que não mudou']); n.kg = 'uma coisa que {ele|ela} já gostava desde aquela época';
  B.stat('hap', 5);
  return { t: tx('"Café eu aceito", disse %N. "Dessa vez a gente se responde." O contato voltou para "Encontros".', p), c: 'good' };
};

// "não quero saber disso": a família pergunta uma vez e pronto
EVQ({
  id: 'pq_tia', min: 22, max: 60, p: 0.5, icon: '🍮', dx: '“E o coração, como vai?”', title: 'A pergunta',
  cond: G => { const s = rd(G); return !!(s && s.nao && !s.tia && livre(G) && !B.partner() && parente(G)); },
  setup: G => { const f = parente(G); if (!f) return null; rd(G).tia = 1; return { fn: f.n, fid: f.p.id }; },
  text: (G, c) => `${c.fn} esperou a sobremesa para perguntar, com o pudim já no ar: "e o coração, como vai?" A mesa parou de mastigar.`,
  choices: [
    { t: '"Vai ótimo, sozinho, obrigad[o|a]"', fx: (G, c) => { B.stat('hap', 4); return { t: `"Que bom", disse ${low(c.fn)}, e serviu o pudim. A pergunta não voltou nunca mais, nem no Natal.`, c: 'good' }; } },
    { t: 'Dizer que o coração vai bem e o pudim está acabando', fx: (G, c) => { const p = B.npc(c.fid); if (p) B.bond(p, 3); B.stat('hap', 3); return { t: 'Todo mundo olhou para o pudim. Você comeu dois pedaços. O assunto foi encerrado por falta de quórum.', c: 'good' }; } },
    { t: 'Explicar que isso não faz falta', fx: (G, c) => { const p = B.npc(c.fid); if (p) B.bond(p, 5); B.stat('hap', 4); return { t: `${c.fn} ouviu, pensou e disse: "eu acho que eu também era assim, só não sabia que podia". Depois mudou de assunto, com muita dignidade.`, c: 'good' }; } }
  ].map(c => Object.assign(c, { t: (t => () => tx(t, null))(c.t) }))
});

// o brinde do casamento: a primeira vez que a história é contada em público
const parBrinde = G => { const p = B.spouse(), h = p && historia(G, p.id); return h && !h.cas ? p : null; };
const brindeDef = (G, p) => {
  const L = contadores(G, p), am = L.find(x => x.k === 'amigo'), so = L.find(x => x.k === 'sogro'), pa = L.find(x => x.k === 'par'), eu = L[0];
  return [am || so || eu, so && am ? so : null, pa].filter(Boolean).concat(am || so ? [eu] : []).slice(0, 4);
};
const contaBrinde = (G, p, z) => { const h = historia(G, p.id); h.cas = 1; const t = conta(G, p, z.k, z.k === 'eu' ? null : z.p, 'casamento'); if (z.k !== 'eu') B.bond(z.p, 3); B.stat('hap', 4); return t; };
const brindeCh = (G, p) => brindeDef(G, p).map(z => ({ t: z.k === 'eu' ? 'Pegar o microfone você' : `Passar para ${z.n}`, sub: z.k === 'eu' ? '' : z.r, fx: () => { const t = contaBrinde(B.G, p, z); B.log(`Na festa, ${z.k === 'eu' ? 'você' : z.n} pegou o microfone e contou como vocês se conheceram. Cada pessoa saiu com uma versão.`, 'good'); return { t, av: z.p, title: z.k === 'eu' ? 'A sua versão' : `A versão de ${z.n}`, nolog: true }; } }));
const brinde = (G, p) => { const h = historia(G, p.id); if (!h || h.cas) return; B.popup({ icon: '🎤', title: 'O microfone da festa', text: tx('Depois do bolo, alguém bateu no copo: "e como foi que <esses dois|essas duas> se conheceram?" O microfone começou a rodar pelo salão.', p), choices: brindeCh(G, p), valid: () => { const q = B.npc(p.id); return !!q && q.rel === 'conjuge'; } }); };
if (PE && PE.wedding && !PE.wedding._pq) { const w0 = PE.wedding; const w = async function (p) { const r = await w0.apply(this, arguments); try { if (r && p && p.rel === 'conjuge' && B.G && !B.G.dead) brinde(B.G, p); } catch (e) { console.error('pq brinde', e); } return r; }; w._pq = true; w._vd = PE.wedding._vd; PE.wedding = w; }
EVQ({
  id: 'pq_brinde', min: 18, max: 110, p: 0.95, once: false, icon: '🎤', dx: 'O brinde no seu casamento', title: 'O microfone da festa',
  cond: G => { const p = rd(G) && parBrinde(G); return !!p && livre(G) && G.me.age - (p.married ?? 0) <= 2; },
  setup: G => { const p = parBrinde(G); return p ? { p } : null; },
  text: (G, c) => tx('Na festa de casamento, depois do bolo, alguém bateu no copo: "e como foi que <esses dois|essas duas> se conheceram?" O microfone começou a rodar.', c.p),
  choices: [0, 1, 2, 3].map(i => ({ t: (G, c) => { const z = brindeDef(G, c.p)[i]; return !z ? '' : z.k === 'eu' ? 'Pegar o microfone você' : `Passar para ${z.n}`; }, cond: (G, c) => !!(c && c.p && brindeDef(G, c.p)[i]), fx: (G, c) => { const z = brindeDef(G, c.p)[i]; return { t: contaBrinde(G, c.p, z), nolog: true, av: z.p, title: z.k === 'eu' ? 'A sua versão' : `A versão de ${z.n}` }; } }))
});

// o neto pergunta uma vez; na segunda-feira a escola inteira sabe
const netoDe = G => B.npcs('neto').find(k => k.age >= 5 && k.age <= 12 && !k.away);
const conjHist = G => { const s = rd(G); if (!s) return null; const p = B.spouse(); if (p) return historia(G, p.id) ? p : null; return (G.npcs || []).find(q => !q.alive && q.rel === 'conjuge' && s.s[q.id]) || null; };
EVQ({
  id: 'pq_neto', min: 40, max: 110, p: 0.6, icon: '🍪', dx: 'A história de como se conheceram', title: 'A pergunta do lanche',
  cond: G => { const s = rd(G); return !!(s && !s.nt && livre(G) && conjHist(G) && netoDe(G)); },
  setup: G => { const p = conjHist(G), k = netoDe(G); if (!p || !k) return null; rd(G).nt = 1; return { p, k }; },
  text: (G, c) => tx(`${c.k.first}, ${B.anos(c.k.age)}, largou o biscoito e perguntou: "[vô|vó], como você conheceu {o vô|a vó} %N?" A cozinha ficou esperando.`, c.p),
  choices: [
    { t: 'Contar como foi mesmo', k: 'v' }, { t: 'Contar a sua versão', k: 'eu' }, { t: 'Mandar perguntar para quem estava lá', k: 'par' }
  ].map(x => ({ t: x.k === 'par' ? (G, c) => (c && c.p && c.p.alive ? tx('Mandar perguntar para %N', c.p) : '') : x.t, cond: x.k === 'par' ? (G, c) => !!(c && c.p && c.p.alive) : undefined, fx: (G, c) => {
    const s = historia(G, c.p.id), t = x.k === 'v' ? verdade(s, c.p) : conta(G, c.p, x.k, x.k === 'eu' ? null : c.p, 'neto'), n = conta(G, c.p, 'neto', c.k, 'escola');
    B.bond(c.k, 6); B.stat('hap', 6);
    return { t: `${t} Na segunda-feira, ${c.k.first} contou na escola: "${n}"`, c: 'good' };
  } }))
});

// bodas de ouro: a versão sem cortes passa a ter o que contar
{
  const e = B.EVENTS.find(z => z && z.id === 'rl_bodas_ouro'), ch = e && (e.choices || []).find(z => /versão sem cortes/.test(String(z.t)));
  if (ch) { const f0 = ch.fx; ch.fx = function (G, c) { const r = f0.apply(this, arguments); try { const p = c && c.p, s = p && historia(G, p.id); if (s && r) { const pr = VOZ.par(s, p, G); guarda(s, 'par', p.first, 'ouro', pr, p.g, p.id); s.bd = 50; r.t = `Você começou. ${p.first} pediu a palavra no meio e terminou: "${pr}" A família aplaudiu a correção.`; } } catch (er) { console.error('pq ouro', er); } return r; }; }
}

// no velório de quem dividiu a história, você conta do jeito que a pessoa contava
const kl0 = B.killNpc;
B.killNpc = function (p) {
  const era = p && p.rel, r = kl0.apply(this, arguments);
  try {
    const G = B.G;
    if (G && p && !p.alive && ['namorado', 'noivo', 'conjuge'].includes(era)) {
      G.flags.pq_viuvo = G.year;
      const s = historia(G, p.id);
      if (s && !G.dead) {
        const d = s.d ? fato(s, p) : '', t = tx(`%N sempre disse que eu contava errado, então hoje eu conto direito. A gente se conheceu ${s.o}. ${d ? cap(d) + '. ' : ''}${s.e ? `Quem ${erro(s, p)} fui eu. ` : ''}{Ele|Ela} ficou mesmo assim. Foi isso que aconteceu.`, p);
        guarda(s, 'eu', G.me.first, 'velorio', t, G.me.g, 0);
        const lon = G.prison || (B.away && B.away());
        B.log(tx(`${lon ? 'Longe do velório, você contou sozinh[o|a], em voz alta, como vocês se conheceram' : 'No velório, pediram a história de vocês. Você contou'} do jeito que %N contava${s.e ? `: quem ${erro(s, p)} foi você, e {ele|ela} ficou mesmo assim` : d ? `: ${d}, e {ele|ela} ficou até o fim` : ', sem aumentar nada'}.`, p));
      }
    }
  } catch (e) { console.error('pq velório', e); }
  return r;
};
// e no seu, quem corrigia a vida inteira deixa passar
const morteHtml = G => {
  const s = rd(G); if (!s || !s.s) return '';
  const p = (G.npcs || []).find(q => s.s[q.id] && ehPar(q)) || (G.npcs || []).find(q => s.s[q.id] && !q.alive && q.rel === 'conjuge'); if (!p) return '';
  const h = s.s[p.id], me = G.me; let quem = p, t = '';
  if (p.alive) {
    const euV = (h.v || []).some(v => v[0] === 'eu');
    t = h.e || euV ? `Todo mundo aqui conhece a versão em que ${me.first} chega na hora, não erra nada e eu me apaixono no primeiro minuto. Eu passei ${G.year - h.y > 1 ? anosTxt(G.year - h.y) : 'esse tempo'} corrigindo. Hoje eu deixo assim. Foi exatamente assim.`
      : `A gente se conheceu ${h.o}. ${h.d ? cap(fato(h, p)) + '. ' : ''}[Ele|Ela] contava isso muito melhor do que eu. Eu só sei a parte em que fiquei.`;
  } else {
    const f = (G.npcs || []).find(q => q.alive && q.rel === 'filho' && q.age >= 12) || (G.npcs || []).find(q => q.alive && q.rel === 'neto' && q.age >= 6); if (!f) return '';
    quem = f; t = `<Os dois|As duas> nunca concordaram sobre como se conheceram. Agora que não tem ninguém para corrigir, eu conto as duas versões, uma depois da outra. ${h.d ? `Nas duas, ${fato(h, p)}.` : `As duas começam ${h.o}.`} E nas duas ninguém vai embora antes do fim.`;
  }
  return `<div class="pq-c pq-m"><h4>💞 Como a gente se conheceu</h4><div class="pq-v" style="border:0;padding:0;margin:0;background:none"><div class="av" aria-hidden="true">${B.avatar(quem)}</div><div><b>${esc(quem.first)}</b><small>${quem === p ? 'no seu velório' : esc(B.relName(quem)) + ', no seu velório'}</small><p>“${esc(tx(t, p))}”</p></div></div><p class="pq-real" style="margin-top:10px;font-size:13.5px">O que aconteceu mesmo: ${esc(verdade(h, p))}</p></div>`;
};
B.DEATH.push({ id: 'pq', order: 26, html: G => { try { return morteHtml(G); } catch (e) { console.error('pq morte', e); return ''; } } });

// herdeiro: leva a história dos pais, nas versões que ouviu
B.on('newLife', (G, legado, old) => {
  try {
    if (!legado || !old || !old.pq || !old.pq.s) return;
    const kid = (old.npcs || []).find(n => n.rel === 'filho' && n.first === G.me.first && n.g === G.me.g && n.age === G.me.age) || {};
    const p = (old.npcs || []).find(q => old.pq.s[q.id] && (q.id === kid.otherParent || (!kid.otherParent && q.rel === 'conjuge'))); if (!p) return;
    const s = old.pq.s[p.id], me = G.me, L = lugar(s.L); let t;
    try {
      G.me = old.me;
      const a = old.me.first;
      t = tx(`${a} e %N se conheceram ${s.o}, em ${s.y}. O primeiro encontro foi ${tx(L.em, p)}. ${s.d ? cap(fato(s, p)) + '. ' : ''}${s.e ? `${a} ${erro(s, p)}. ` : ''}${s.b ? `${s.e ? 'Depois' : a} ${salvou(s, p)}. ` : ''}Acabou com ${FIMH[s.f] || FIMH.abraco}.`, p);
    } finally { G.me = me; }
    G.pq = { v: 1, pais: { a: old.me.first, b: p.first, y: s.y, t, v: (s.v || []).slice(-3).map(v => v.slice(0, 5)) } };
  } catch (e) { console.error('pq herança', e); }
}, 70);

// linhas antigas que falavam de um primeiro encontro inventado passam a falar do que foi jogado
const TROCA = [
  [/Vocês voltaram ao restaurante do primeiro encontro e o garçom ainda era o mesmo\. Ele disse que lembrava de vocês\. Ou fingiu muito bem\./, (s, p) => `Vocês refizeram o primeiro encontro, ${tx(lugar(s.L).em, p)}, com as mesmas pessoas e outros joelhos.${s.d ? ' Só faltou o desastre. Chegaram a pensar em provocar.' : ''}`],
  [/vocês voltaram ao lugar do primeiro encontro\. Virou uma farmácia\. Tiraram foto na porta mesmo assim\./, (s, p) => `vocês foram de novo ${tx(lugar(s.L).em, p)}, como no primeiro encontro.${s.d ? ' Contaram para quem trabalhava lá o que tinha acontecido. Ninguém acreditou.' : ' Pediram as mesmas coisas, para conferir.'}`]
];
const lg0 = B.log;
B.log = function (t, c, dica) {
  if (typeof t === 'string' && B.G && B.G.pq && t.includes('primeiro encontro')) {
    try { const p = B.partner(), s = p && historia(B.G, p.id); if (s) for (const [re, f] of TROCA) if (re.test(t)) { t = t.replace(re, () => f(s, p)); break; } } catch (e) { console.error('pq log', e); }
    return lg0.call(this, t, c, dica);
  }
  return lg0.apply(this, arguments);
};

// silêncio de quem pediu silêncio
const CALA = ['a_paquera_onibus', 'a_app_encontro', 'a_crush_trabalho', 'a_familia_cobra', 'a_bobinder_senior', 'a_signo', 'a_ex_oi_sumida', 'tn_curtida_1', 'tn_ficar_festa', 'tn_declaracao', 'tn_mesmo_crush', 'k_namoro_teen', 'k_natal_tios', 'ya_mesa_solteiros', 'ya_ex_mercado', 'ol_paquera_posto', 'hol_namor_solteiro', 'ph_amor', 'rl_recomecar', 'rl_encontro_cegas', 'tr_namoro_local', 'sn_namoro'];
CALA.forEach(id => {
  const e = B.EVENTS.find(z => z && z.id === id); if (!e) return;
  const c0 = e.cond, w = function (G) { if (B.G && B.G.pq && B.G.pq.nao && !B.partner()) return false; return !c0 || c0.apply(this, arguments); };
  w.toString = () => String(c0 || ''); e.cond = w;
});

// conquistas
const contaV = G => { const s = rd(G); return s && s.s ? Object.values(s.s).reduce((m, h) => Math.max(m, new Set((h.v || []).map(v => v[0])).size), 0) : 0; };
const AC = B.sys.ach, conq = d => { if (AC && Array.isArray(AC.ALL) && !AC.ALL.some(a => a.id === d.id)) AC.ALL.push(Object.assign({ death: false }, d)); };
conq({ id: 'pq_causo', icon: '🗣️', n: 'Isso dá um causo', d: 'Sobreviva a 5 desastres de encontro na mesma vida', chk: G => ((rd(G) || {}).k || []).length >= 5 });
conq({ id: 'pq_versoes', icon: '💞', n: 'Não foi nada disso', d: 'Ouça 4 pessoas contarem como vocês se conheceram', chk: G => contaV(G) >= 4 });
conq({ id: 'pq_escuta', icon: '👂', n: 'Você reparou', d: 'Termine um encontro sem deixar passar nenhuma pista', chk: G => !!B.flag('pq_perfeito') });

// para as outras telas e para os testes
EN.historia = historia;
EN.view = viewHub;
EN.capitulo = (G, p) => { const s = historia(G, p.id); return s ? { icon: '💞', t: 'Como a gente se conheceu', s: `${cap(s.o)}, em ${s.y}. O primeiro encontro foi ${tx(lugar(s.L).em, p)}`, go: true, cls: 'pql', fn: () => UI().push(viewHist(p.id)) } : null; };
EN._ = { GO, HU, MA, LI, LU, LUT, DE, JE, CX, CXT, VOZ, PAPEIS, VOLTA, FUNDO, tx, turno, st, rd, contato, comeca, escolhe, autoResolve, abreDtr, conhece, novoCand, TRACO, solta, verdade, conta, contadores, viewDate, viewHub, viewContato, viewHist, viewCausos, viewPais, morteHtml, acaso, cxDef, lugar, faixa };
})();
