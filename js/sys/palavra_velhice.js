/* BoboLife — palavra, parte 5: depois dos 65, com mais uma voz para cada cena que toda velhice via igual (avos_fios.js, avos_cenas.js e outras),
   e mais frases para as linhas de diário que mais voltavam em qualquer idade (no fim do arquivo).
   Id, ordem, número de escolhas e efeitos são os da cena original. O que os capítulos seguintes e os ecos lembram continua valendo:
   a professora Kátia, a linha 2 das 6h12, o banco verde das cinco da tarde. O dinheiro escrito sai da resposta original (din).
   Motor: B.frescor.voz (frescor.js), pelo K de palavra.js. CARREGAR DEPOIS de palavra_adulto.js, avos_cenas.js, fama.js, diario.js, futuro.js e exterior_vida.js. */
'use strict';
(function () {
const B = window.B, CF = B && B.frescor, Q = B && B.sys && B.sys.quintal, K = CF && CF.conta;
if (!K || !Q) return;
const { tx } = Q, F = B.first, g = (m, f) => B.g(m, f), P = x => B.price(x), R$ = x => B.fmt(x);
const din = r => ((r.t.match(/R\$ [\d.,]+(?: (?:tri|mi|bi))?/) || ['uns trocados'])[0]).replace(/[.,]$/, '');
const res = (t, r, c) => (typeof t === 'function' ? t(r, c) : tx(t, c));
const acha = (re, alt, f) => (c, r) => f((r.t.match(re) || [0, alt])[1]); // a pessoa que a cena original escolheu
const CR = () => ['Cecília', 'Marina', 'Teresa', 'Alice', 'Joana'].find(n => n !== B.G.me.first && !B.G.npcs.some(p => p.first === n)) || 'Cecília'; // a mesma de avos_fios.js


K('vh_raia1', 0, [{ i: '🥽' }, 'Nome do responsável', 'A ficha da natação pedia idade, alergia e nome do responsável. Na última linha você pôs o seu. A professora Kátia leu, conferiu o seu tamanho e indicou um lugar na borda, entre duas boias de pato.',
  () => `A escadinha tem cinco degraus. Você passou a aula no quarto, conversando com ${CR()}, que tem 7 anos e também não estava com pressa do quinto.`,
  'Você tapou o nariz e foi. A onda tirou duas crianças da boia e uma mãe do celular. Quando a espuma baixou, pediram bis. A professora disse que não, rindo.',
  () => `Você viu tudo lá do alto, de touca, óculos e roupão. No fim, ${CR()}, de 7 anos, subiu pra perguntar se você era ${g('o juiz', 'a juíza')}.`]);
K('vh_viz1', 0, [{ i: '🎤' }, 'Pergunta número um', '“É aqui que mora uma pessoa antiga?”, perguntou {p.}, 9 anos, do andar de baixo, de prancheta na mão. É trabalho da escola e vale nota. “Não pode ser a minha avó. Ela só conta da novela.”',
  'A primeira pergunta era “como era o mundo?”. Vocês estavam na televisão sem controle remoto quando deu seis horas. {p.} pediu outra folha e marcou a continuação pra quinta.',
  '{p.} respondeu olhando pros lados. Quer ser veterinári{p:o|a} de tubarão, detesta ervilha e já enterrou um tesouro no canteiro do prédio. O trabalho foi entregue com um mapa.',
  '“Quantos anos ela tem?”, quis saber {p.}, já escrevendo. A cadeira tem 60. Foi uma hora de entrevista com a cadeira, e você respondeu por ela, com uma voz fina.']);
const senta = 'Você sentou às oito e foi sendo rendid{o}: pro almoço, pro remédio, pra novela. O banco não ficou vazio um minuto. No terceiro dia, o rapaz da prancheta pediu um lugarzinho.';
K('vh_banco1', 0, [{ i: '❎' }, 'Dá pra tirar soneca?', 'O seu banco da praça, o verde, embaixo da árvore, amanheceu com um X de tinta. “Vai virar totem de autoatendimento”, explicou um rapaz de prancheta. “Dá pra tirar segunda via de tudo.” Você perguntou se dava pra tirar soneca.',
  senta, senta,
  'A lista rodou a praça, a farmácia e um casamento que estava saindo da igreja. Os noivos assinaram com o nome novo. Foram 412, e o rapaz da prancheta é o 413.',
  'No fórum, perguntaram o valor da causa. Você pensou na sombra das cinco da tarde, que chega bem no pé, e disse que não tinha troco. O defensor riu e pegou a caneta.']);
K('vh_banco2', 0, [{ i: '🏛️' }, 'O banco contra o totem', 'No fórum, a procuradora da prefeitura mostrou a planta, o laudo e uma miniatura do totem, que acende. A juíza apertou o botão, a luzinha piscou, e ela perguntou o que você tinha trazido em favor do banco.',
  'A turma foi de roupa de casamento. Cada testemunha jurou dizer a verdade e contou uma diferente, todas com o banco no meio. A juíza mandou escrever só: “gostam muito”.',
  'Você mostrou uma foto da terceira ripa, gasta em curva, e virou de costas pra comparar. A semelhança era constrangedora. A procuradora apagou o totem.',
  'A juíza foi só verificar. Sentou, soltou os ombros e viu passar o homem do balão, uma briga de maritacas e o fim da tarde. O processo voltou pro fórum com uma folha seca grampeada.']);
K('vh_banda1', 0, [{ i: '🥁' }, 'Falta gente', '“Banda da praça. Ensaio às terças. Falta gente.” No cartaz, o “falta gente” estava sublinhado. O maestro Nicanor abriu o armário dos instrumentos que sobraram e deu um passo pra trás, pra você escolher sem pressão.',
  'A tuba entrou no ônibus antes de você e ocupou o banco preferencial. Em casa, na primeira nota, as xícaras andaram um dedo pra esquerda.',
  'Você contou os compassos nos dedos, os dedos acabaram, e você entrou assim mesmo. “Quase!”, disse o maestro Nicanor, com uma alegria sincera. A nota ficou no ar um tempão, procurando a música.',
  'Você esperou a marchinha toda por aquele segundo, de braços abertos, e acertou em cheio. A clarinetista de 13 anos perdeu a palheta de susto e pediu pra você avisar da próxima vez.']);
K('vh_amor1', 0, [{ i: '📰' }, 'O rio da 14', 'Na padaria, o jornal do dia já chega às suas mãos com metade das palavras cruzadas feita: só as horizontais, a lápis, numa letra redonda de quem teve caderno de caligrafia. As verticais ficam esperando. E o rio da 14 está errado de novo.',
  'Você fez as verticais e dobrou o jornal na mesma dobra. No outro dia, as horizontais vieram mais apertadas, pra deixar espaço, e no canto tinha um ponto de exclamação.',
  'Você trocou o rio, bem de leve. Na manhã seguinte vieram dois rios errados e uma seta apontando pro segundo. Alguém estava se divertindo.',
  'Você escreveu: “A letra é bonita. A geografia, nem tanto.” A resposta demorou um dia: “É pra ver se tem alguém aí.” Tinha.']);
K('vh_par1', 0, [{ i: '💌' }, 'Vou de azul', 'Dentro do seu sapato tinha um papel dobrado, com a letra {de p.}: “Procuro companhia pra um café. Quinta, às dez, na esquina. Vou de azul. Não traga gente da família.” {p.} estava na sala, regando uma planta, muito ausente.',
  'De óculos escuros você não viu o azul, nem a mesa, nem o degrau. {p.} levantou pra acudir “essa pessoa desconhecida” e pediu ao garçom um café e um guia.',
  'Você se apresentou como {domador|domadora} de pulga, com trinta anos de estrada. {p.} disse que colecionava desertos. Na saída, trocaram telefone. O {de p.} você já sabia de cor.',
  'Praia ou serra, gato ou cachorro, meia ou pé no chão. Você errou duas que jurava saber. {p.} também quis perguntar e errou uma. Ficou marcada a revanche.']);
K('vh_par2', 0, [{ i: '🧳' }, 'O ônibus das seis', 'Na outra quinta, {p.} se apresentou com um nome novo e, de repente, falou sério: “Vou contar porque a gente não se conhece. Uma vez eu fui até a rodoviária. Com a mala feita.” Mexeu o café, que não tinha açúcar.',
  '“Vi o ônibus sair”, disse {p.}. “Aí lembrei que era dia de feira, e que você esquece o troco.” Você perguntou se foi só por isso. “Também tinha a feira.”',
  'Você contou a sua: foi até o portão, voltou pra pegar um casaco e achou a janta no fogão. {p.} quis saber qual era a janta. Era sopa. Concordaram que era uma sopa muito boa.',
  'Você segurou a mão {de p.} por cima dos pires. “Que atrevimento”, disse {ele p}, sem soltar. Nesse dia voltaram pra casa pela mesma calçada.']);
K('vh_radio1', 0, [{ i: '⏰' }, 'O locutor dormiu', 'Às seis da manhã, a rádio comunitária só tocava chiado: o locutor dormiu em cima do despertador. O diretor saiu atrás de uma pessoa que acorde cedo por gosto. Na feira indicaram você, com endereço e hora do café.',
  'Você cumprimentou pelo nome o motorista do primeiro ônibus, a moça da lavanderia e um senhor que passeia com o papagaio. Às seis e dez, o papagaio respondeu, da rua.',
  '“Céu limpo em cima da igreja. Em cima da farmácia, tenho as minhas dúvidas.” Às nove, choveu na farmácia. Telefonaram pra dar os parabéns e pra perguntar do sábado.',
  '“Troca-se uma bicicleta de dois lugares por uma de um”, você leu, e deu um tempo pro bairro pensar. Antes das sete, uma moça ligou. Tinha uma de um e queria uma de dois.']);
K('vh_radio2', 0, [{ i: '📞' }, 'O ouvinte das 6h12', 'Na mesa da rádio, a luzinha da linha 2 acende todo dia às 6h12. Você atende, diz alô, e só vem uma respiração calma. Quando entra a música, desligam. São quatro meses sem uma falta. O chefe não é tão pontual.',
  'Você passou a guardar um minuto pra linha 2. Falava do tempo e do pão, sem pedir nada. Num sábado veio uma voz rouca: “Hoje o meu queimou.” Até o meio-dia, o bairro tinha deixado nove pães na porta dela.',
  'Primeiro veio o barulho de uma cadeira arrastando. Depois um pé, depois outro. Alguém dançava valsa numa cozinha, às seis e quinze, e o bairro ouviu até o fim.',
  'Atendeu uma moça com sono: “É o meu pai. Ele já não fala, mas disca certinho.” Você perguntou de que música ele gosta. Ela pôs o telefone perto dele, e veio um assobio.']);
K('vh_joe1', 0, [{ i: '☔' }, 'Boletim da perna', 'O rádio prometeu sol. O seu joelho direito prometeu chuva. Às quatro da tarde, a rua estava toda embaixo do mesmo toldo, molhada, olhando pra sua perna. São cinco chuvas em cinco, e a moça do cachorro-quente já quer saber do feriado.',
  'Às oito você põe a cadeira na calçada, estica a perna e dá o boletim. Tem quem venha de agenda. A turma da pipa vem em comitiva.',
  'Garoa vale uma laranja; temporal, um mamão. No fim do mês você fez salada de fruta pro quarteirão e previu, de graça, que ia sobrar.',
  'Você guardou por um dia e meio. Depois passou na feira mancando um pouco, sem querer, e em dez minutos as barracas estavam todas de lona.']);
K('vh_voz1', 0, [{ i: '🎧' }, 'A fila errada', 'Você entrou numa fila achando que era a da farmácia. Era o teste pra voz que anuncia as paradas do ônibus. Quando chegou a sua vez, entregaram um papel e um fone. “Pode ler daqui”, disse o técnico.',
  (c, r) => `Você leu “próxima parada: cemitério” com tanta calma que o técnico perguntou se era bonito lá. Ganhou a vaga, ${din(r)} e, de brinde, alguém foi à farmácia no seu lugar.`,
  (c, r) => `Em “desembarque pelo lado direito” você fez uma pausa, e a moça do RH olhou pra direita, esperando alguém entrar. Contrataram na hora, por ${din(r)}.`,
  (c, r) => `Você leu tudo e acrescentou: “Olha o degrau, meu bem.” Quiseram cortar. O motorista mais antigo não deixou. Você ganhou ${din(r)}, e a cidade, um corrimão que fala.`]);
K('vh_voz2', 0, [{ dx: 'A voz da linha 12', i: '🔊' }, '“Próximo”', 'Na fila do banco você disse “próximo”, e quatro pessoas desceram um degrau que não existia. A sua voz anuncia as paradas da linha 12 o dia todo. Só o seu rosto continua anônimo.',
  '{Aquele moço|Aquela moça} do alto-falante deve ter uma vida tão calma, comentou a senhora do banco ao lado. Você concordou e perdeu o próprio ponto.',
  'O técnico foi buscar água bem devagar. Agora, na última parada, a sua voz espera a porta abrir e diz: “Chegou. Liga para alguém.” O motorista da noite liga todo dia.',
  'A notícia correu do cobrador até o fundo do ônibus. Você assinou nove bilhetes, um gesso e a mochila de um menino, que pediu a dedicatória falada.']);
K('vh_obt1', 0, [{ i: '🍰' }, 'Descansou em paz', 'A vizinha tocou a campainha com um bolo e os olhos vermelhos, viu você de pijama e quase derrubou o bolo. No jornal do bairro estava a sua foto, a do documento, com “descansou em paz”. Você não descansou nada. Dormiu até mal.',
  '“Mas já está impresso”, argumentou a moça do jornal. Você ofereceu falar mais alto. Prometeram uma nota na quinta: “Passa bem e reclamou.”',
  'Você riscou “pessoa simples” e pôs “de opinião”. Trocou “partiu” por “saiu”. A segunda edição ficou tão boa que você recortou e guardou.',
  'Vieram dezessete pessoas, duas travessas de empadão e um sujeito que queria devolver à família a sua furadeira, emprestada há nove anos. Você recebeu a furadeira pessoalmente.']);
K('vh_cam1', 0, [{ i: '🌅' }, 'Tamanho da camiseta', 'Seis e meia, dezoito pessoas de camiseta amarela na esquina. Alongam o pescoço, testam o apito, cantam duas estrofes do hino do grupo e andam até a padaria, que fica na outra esquina. Já perguntaram o seu tamanho.',
  'Você saiu na frente e, quando virou pra comentar a paisagem, falou com um poste. O grupo já pedia o segundo café. Você deu mais uma volta, por eles.',
  'Em duas semanas você sabe a hora exata da fornada e não sabe onde pôs o tênis. Foi eleit{o} pra cuidar da conta, que vem sempre com um pingado a mais.',
  'Teve debate, votação e pedido de vista. Venceu a sua proposta: agora são duas padarias, com uma ladeira no meio. Na primeira semana, quatro calças ficaram largas.']);
K('vh_con1', 0, [{ i: '🪫' }, 'Fio solto', 'Na calçada tinha um liquidificador, um abajur e um rádio, todos com a mesma doença: fio solto. Você levou tudo pra casa. No domingo já eram nove aparelhos. A associação de moradores soube e ofereceu a sala vazia dos sábados.',
  'Você pôs na porta: “Conserto: de graça. Café: pago. Conversa: a combinar.” A conversa é o que mais aparece com defeito, e o que mais volta.',
  'Um rapaz de terno desmontou a própria torradeira, achou uma uva-passa do outro Natal e montou de novo. Sobrou um parafuso. Virou o chaveiro dele.',
  'Vieram um relógio sem ponteiro, uma boneca sem cabeça e um casal sem assunto. O casal ficou separando parafuso por tamanho e saiu discutindo, muito animado.']);
K('vh_rep1', 0, [{ i: '🧣' }, 'A conta de luz', 'Quatro pessoas, quatro chuveiros, quatro televisões ligadas no mesmo programa. {p.} fez a soma na fila da farmácia e não gostou do resultado. “De junho a agosto, a gente junta tudo numa casa só. A companhia de luz vai achar que morremos.”',
  'Cada um levou o próprio cobertor e uma mania. A sua é acender a luz do corredor. Em uma semana, às nove da noite, os quartos estavam vazios, e a sala, lotada.',
  'Artigo 1: o controle remoto dorme no alto do armário. Artigo 2: quem ronca não opina sobre ronco. Artigo 3: quem chegar triste escolhe a sobremesa.',
  'Você foi com uma muda de roupa. No sétimo dia lavaram a sua muda de roupa e esconderam. No oitavo, você parou de procurar.']);
K('vh_xad1', 0, [{ i: '📮' }, '“É lance”', 'O carteiro já entrega dizendo “é lance”. Há trinta e um anos você e Evaristo jogam a mesma partida, uma carta por vez, e você nem sabe a cara dele. Hoje veio o bispo. Você olhou o tabuleiro, foi beber água e olhou de novo: em quatro jogadas, quem ganha é você.',
  'Você mandou o lance em letra de forma. Evaristo respondeu com o cavalo e duas palavras a mais: “Andou estudando.” Andou.',
  'Você moveu um peão lá no canto, onde não fazia falta nem efeito. Em duas semanas chegou o peão dele, no outro canto. O carteiro achou um lance muito bonito.',
  'Você escreveu miudinho, em volta do selo. A resposta trouxe o lance numa linha e duas páginas sobre uma horta, uma filha chamada Regina e um dente que dói no frio.']);
K('vh_xad2', 0, [{ i: '🖊️' }, 'Caneta azul', 'A carta atrasou oito meses e veio com caneta azul. Evaristo só usa preta. “Aqui é a Regina, filha dele. A mão do papai anda tremendo, então ele dita. Torre na primeira casa do rei. E ele manda perguntar se {o senhor|a senhora} ficou com medo.”',
  'Voltou uma palavra só, torta, em caneta preta: “JAMAIS.” A Regina acrescentou embaixo que ele pediu os óculos, o tabuleiro e um bife.',
  '“Ele ficou vinte minutos olhando e disse um nome feio”, contou a Regina. “Depois pediu pra eu ler a sua carta outra vez, do começo.”',
  '“Papai diz que esse lance é de pena, e que pena é pra travesseiro.” Você mandou outro, de verdade, com um pedido de desculpa ao bispo.']);
K('vh_img1', 0, [{ i: '🥗' }, 'Tamanho de porta', () => `Faz uns meses, um rapaz de colete pagou ${R$(P(350))} pra você rir com uma salada na mão. Era de plástico, e você riu disso. Hoje, no ponto de ônibus, deu de cara com você mesm${B.o()}, em tamanho de porta, recomendando uma pomada.`,
  'A agência mostrou a letra miúda: “pomadas e afins”. De consolo, mandaram um cartaz pra sua casa. Ficou atrás da porta do banheiro. As visitas levam um susto e saem melhores.',
  'As lojas entregam com jeitinho, quando a campanha acaba. Num você é {avô|avó}, noutro, correntista, noutro, {um passageiro satisfeito|uma passageira satisfeita}. A parede do corredor virou reunião de família.',
  'Você mandou uma de testa franzida, pra mostrar que também tem esse lado. Compraram pra campanha do imposto.']);
K('vh_bala', 0, [{ i: '💊' }, 'Gosto de hortelã', 'Você comentou na farmácia que o comprimido novo tem gosto de hortelã, e a moça ficou séria. Faz três semanas que você toma uma bala às oito da manhã, com um copo d’água. Os comprimidos estão no bolso do casaco, todos os vinte e um. E você anda ótim{o}.',
  'A médica ouviu até o fim, mediu a sua pressão e cortou um remédio que já estava sobrando. Os outros voltaram pro lugar. A bala ela não proibiu. Na saída, pediu uma.',
  'O comprimido voltou pras oito da manhã, e a bala, pro bolso. No almoço quiseram saber por que você ria sozinh{o}. “Remédio novo”, você disse.',
  'Primeiro o comprimido, depois a bala. É o único tratamento da cidade com sobremesa.']);
K('vh_escorredor', 0, [{ i: '🕳️' }, 'É de furinho', 'O macarrão está no ponto, os óculos embaçaram, e a palavra não vem. É aquilo. De metal, cheio de furinho, mora embaixo da pia. {n.} já abriu duas portas do armário e ofereceu, com boa vontade, um ralador.',
  '{n.} foi pelo sentido e achou na hora. No domingo já tinha gente pedindo o pingadeiro emprestado. A palavra certa voltou na terça e encontrou o lugar ocupado.',
  'Você fez chuva com os dedos. {n.} disse “piano”. Você fez a água caindo. “Pianista triste!” O macarrão passou do ponto, e vocês emendaram outra rodada.',
  'Vocês desligaram o fogo e puxaram duas cadeiras. Veio “peneira”, veio “bacia”, veio o nome de um colega da quarta série. “Escorredor” só apareceu na hora da louça, quando não fazia mais falta.']);
K('vh_palavra', 0, [{ i: '🎙️' }, 'Palavras doentes', 'Uma moça da universidade bateu na sua porta com um gravador e uma lista. “Cafundó” está nas últimas. “Tabefe” já não sai de casa. Cada pessoa antiga do bairro pode salvar uma palavra, com a própria explicação, pro dicionário novo. Faltava você.',
  'Você ditou: “É quem vai à festa e parece que foi à missa errada.” Ela pediu um exemplo, e você citou um primo. Saiu sem o nome, mas ele se reconheceu.',
  '“E o que quer dizer?” “Supimpa mesmo.” Ela esperou o resto. Não tinha resto. A comissão do dicionário aprovou e bateu o carimbo com força.',
  'Na sua casa sempre se disse “borocar”: sentar na beira da cama de manhã, sem fazer nada, antes de virar gente. A moça desligou o gravador e confessou que tinha borocado às seis.']);
K('vh_aluguel', 0, [{ i: '💐' }, () => g('Vaga de avô', 'Vaga de avó'), 'Um casal novo tocou a sua campainha com uma lista. Casam no sábado. Têm banda, têm bolo, têm convidados dos dois lados, e na linha “{avô|avó}” tem um ponto de interrogação. “A moça da farmácia disse que {o senhor|a senhora} leva jeito. É só sentar na frente.”',
  'Você levou lenço pra uma pessoa só. Faltou lenço na entrada, no sim e na música do bolo. Na foto “só da família”, você foi saindo de fininho. Puxaram você de volta pela manga.',
  'Você disse que ele não sabia dar nó de gravata, e deu o nó. Disse que ele ia esquecer a data, e escreveu a data na mão dele. A noiva pôs o buquê na frente do rosto. Era igualzinho.',
  acha(/indicou (.+?), que/, 'uma vizinha', n => `${B.cap(n)} disse que não tinha roupa. Tinha, com etiqueta e tudo. O casal agora aparece por lá aos domingos, com sobremesa. Você vai também, de penetra.`)]);
K('vh_cinema', 0, [{ i: '🎟️' }, 'ÚLT MA SE SÃO', 'Na marquise do cinema da rua já faltam letras. Segunda-feira ele vira estacionamento. Hoje a entrada é de graça, a pipoca está murcha, e quem rasga o ingresso é o mesmo lanterninha que um dia botou você pra fora, por rir.',
  'Subiram os nomes: elenco, luz, figurino, motorista. Você agradeceu a cada um com a cabeça. O lanterninha veio avisar que tinha acabado, sentou na ponta da fila e ficou também.',
  'Fila G, número 12. O braço da poltrona ainda não abaixa direito, o que na época ajudou muito. Você passou o filme olhando pra 13, vazia, e achou a história ótima.',
  'A G 12 saiu no ombro de dois rapazes, com o número de metal e um chiclete fóssil. Mora na sua sala. Quando alguém senta nela, você apaga a luz, por reflexo.']);
K('vh_fachada', 0, [{ i: '🚉' }, 'Quarenta e oito cores', 'O arquiteto abriu um leque de tintas na mesa da associação: quarenta e oito cores. Vão restaurar a estação antiga, as fotos são todas em preto e branco, e chamaram quem é do tempo dela. Já teve bate-boca por um verde que tinha dois nomes.',
  'Você bateu o dedo no amarelo, com firmeza. Aos poucos, foram todos lembrando: era amarelo, e tinha um trem. A estação ficou linda. Na reforma acharam um caco da parede antiga. Você guardou no bolso e não comentou a cor.',
  'O arquiteto raspou um cantinho com a espátula. Embaixo do bege, do branco e de um cartaz de circo, apareceu o azul. Você ficou do tamanho que tinha naquele dia, segurando a mão de alguém.',
  'Foi uma tarde discutindo quem ficava com o térreo. Hoje a estação parece sorvete de três sabores e está em todos os cartões-postais. O verde de dois nomes ganhou a porta.']);
K('vh_etiqueta', 0, [{ i: '🏺' }, 'Já houve negociação', 'Você foi tirar pó, e a casa estava etiquetada. No fundo do vaso azul: “{p.}”. Atrás do relógio: “{q.}”. Na cristaleira, os dois nomes e uma mancha de corretivo. Pelo jeito, já houve negociação.',
  'No vaso você colou “o gato”. No relógio, “quem lavar a louça”. A sua louça vive lavada. {p.} anda tratando o gato do vizinho muito bem.',
  'Você chamou {p.} e {q.}, entregou o vaso e o relógio e pediu recibo. Ficou com a cristaleira, que não passa na porta. A sala respirou, e você também.',
  'A sua etiqueta dizia: “Frágil. Este lado pra cima.” {p.} e {q.} leram, ficaram sem graça e tiraram as outras. A sua você deixou. Combinava com a roupa.']);
K('vh_historia', 0, [{ dx: 'A história do trem', i: '🚂' }, 'Trem na hora', '{p.} tem trocado os nomes, a quarta pela quinta e o sal pelo açúcar. Mas, quando chega no trem, não erra uma estação. Hoje puxou a cadeira, ajeitou um chapéu que não estava usando e perguntou: “Eu já contei essa?”',
  'Teve apito, fumaça e a moça do vagão-restaurante. Você perguntou a cor do vestido. Verde. Na semana passada também era. Disso {ele p} não esquece.',
  '“Mas você também, hein?”, riu {p.}, e contou com calma, parando nas estações pra ver se você estava acompanhando. Quando o trem chegou, vocês levantaram pra descer.',
  'Você faz o maquinista, e {p.} faz a chuva. Já tem gente que vem ao banco da praça só pra ver o trem passar. O final fica sempre com {p.}, por antiguidade.']);
K('vh_garrafa', 0, [{ dx: 'A garrafa da turma', i: '🍷' }, 'Pra quem sobrar', 'O rótulo foi escrito à mão: “Pra quem sobrar.” Você, {p.}, {q.} e a turma compraram a garrafa numa noite em que isso parecia engraçado. Quem ficasse por último abria. Hoje ela saiu do armário pra tirar o pó. O pó saiu, o assunto ficou.',
  'A rolha saiu em pedaços, e o vinho tinha gosto de guarda-roupa. Vocês brindaram a quem foi, a quem veio e a {q.}, que engasgou. Quem sobrou foi a garrafa.',
  '{p.} contou os copos da casa, calculou o prejuízo de quem ficasse por último e propôs beber todo mundo no mesmo.',
  'A boa voltou pro escuro, e a do mercado foi aberta no ato. Estava ótima, o que desmoralizou a outra. {p.} sugeriu comprar uma por mês, pra treinar.']);
K('vh_caixas', 0, [{ i: '👒' }, 'A caixa sem tampa', 'Você começou o armário às nove, com muita decisão e as caixas marcadas: FICA, VAI e NÃO SEI. Ao meio-dia estava sentad{o} no chão, de chapéu de palha, lendo a garantia de um ventilador que já se foi. Na VAI só tinha a tampa dela.',
  acha(/^(.+?) veio decidid/, 'A vizinha', n => `${n} chegou de luva e saco de lixo. Abriu uma gaveta, achou um bilhete de cinema e perguntou com quem foi. Às sete da noite o armário continuava igual, e ${n.charAt(0) === 'A' && / /.test(n) ? 'a vizinha' : n} sabia da sua vida toda.`),
  'Foram embora quatro caixas fechadas. Você dormiu mal, depois bem. Em maio viu um casaco seu no ônibus, com uma moça dentro, e teve vontade de contar a ela por onde ele já andou.',
  '“Do vô, que não sabia nadar.” “Da feira, no dia da chuva.” “Não sei, mas era de alguém.” No fim, você fechou a porta do armário devagar, pra não acordar o pessoal.']);
K('vh_ala', 0, [{ i: '🔠' }, 'Amostra da letra', 'Na mesma semana, comissões de paletó elogiaram o seu sofá: a do hospital, a da universidade e a da associação do parque. Todas queriam dinheiro e ofereciam uma parede com o seu nome. A do hospital trouxe até amostra da letra.',
  'Cortaram a fita, e você ficou na porta, vendo a ala funcionar. Uma enfermeira pediu licença, porque vinha maca. Você saiu do caminho, embaixo do próprio nome, com muita satisfação.',
  'Não tem placa nem cerimônia. Você entrou numa formatura como quem erra de porta e ouviu sete pessoas agradecerem “a quem pagou”. Você olhou em volta, procurando também.',
  'A torneira funciona, o espelho é gentil, e o seu nome está em azulejo, bem grande. Crianças apertadas atravessam o parque gritando por você.',
  'Você disse que ia pensar e guardou os folhetos. A comissão do hospital levou a amostra da letra de volta.']);
// ======================================================================
// MAIS FRASES para listas de B.freshPick que já existem noutros arquivos (contadas em 100 vidas, as que mais voltavam).
// Entram no fim da lista, na hora do sorteio. a = a lista original: dela saem nome, nota e valor, para a linha nova dizer o mesmo que a antiga.
// ======================================================================
const RE = (a, i, re) => re.exec(String(a[i] || '')) || null;
const sp = a => { const p = B.partner(); return p && a.some(t => String(t).includes(F(p))) ? F(p) : null; }; // só se a lista original fala dessa pessoa
const bod = L => a => { const n = sp(a); return n ? L(n) : null; };
const nota = L => a => { const t = String(a[0]), y = /\b(\d{4})\b/.exec(t), c = /CR ([\d,]+).*? e ([\d,]+) no 2º/.exec(t); return y && c ? L(y[1], c[1], c[2]) : null; };
const filho = (re, L) => a => { const m = RE(a, 0, re); return m ? L(m[1]) : null; };
const cap = B.cap;
const MAIS = {
  el_80: () => ['Chamaram você pra ver uma goteira na sala. Não tinha goteira. Tinha um projetor, as cadeiras em fila e um lençol passado a ferro. É um filme. É sobre você.',
    'Foi um mês de cochicho, de foto sumindo do álbum e de gente mudando de assunto quando você chegava. Era um filme sobre os seus 80 anos. Dura um minuto.',
    'Na porta da sala tem um cartaz com o seu nome e a palavra “estreia”. Cobraram ingresso dos parentes. O seu é cortesia.',
    'Apagaram a luz e fizeram “psiu” pra você, que nem tinha falado. Na parede apareceu uma criança muito parecida com você.'],
  fa_ano_b: nota((y, a, b) => [`CR ${a} e ${b} em ${y}. A copiadora imprimiu as suas anotações pra vender e cobrou de você também.`,
    `Em ${y}, CR ${a} no 1º semestre e ${b} no 2º. Uma professora parou você no corredor pra recomendar um livro. Era o dela.`,
    `Fim de ${y}: CR ${a}, depois ${b}. Você explicou a matéria pra cinco colegas no ponto de ônibus, e um passageiro fez uma ótima pergunta.`,
    `CR ${a} no 1º semestre, ${b} no 2º. Em ${y}, você entregou um trabalho na véspera. O sistema estranhou e pediu confirmação.`,
    `${y}: CR ${a} e ${b}. Você já sabe a senha do laboratório, o nome do vigia e a hora em que apagam a luz.`]),
  fa_ano_m: nota((y, a, b) => [`CR ${a} e ${b} em ${y}. Você estudou o capítulo 7. A prova era do 8, com meio ponto do 7, por educação.`,
    `Em ${y}, CR ${a} no 1º semestre e ${b} no 2º. O professor disse “isso é óbvio”, e a sala toda balançou a cabeça, com medo.`,
    `Fim de ${y}: CR ${a}, depois ${b}. A mesa da lanchonete virou grupo de estudos. O estudo mandou lembranças.`,
    `${y}: CR ${a} no 1º semestre, ${b} no 2º. Você grifou o texto todo de amarelo e, na véspera, tudo era importante.`,
    `CR ${a} e ${b}. Em ${y}, o seu seminário durou nove minutos, e a parte mais aplaudida foi o cabo funcionar.`]),
  fa_ano_r: nota((y, a, b) => [`Em ${y}, CR ${a} e depois ${b}. Você fechou a porta do quarto pra estudar e descobriu que o quarto precisava muito de arrumação.`,
    `Fim de ${y}: CR ${a} no 1º semestre e ${b} no 2º. A coordenação mandou um e-mail com o assunto “Vamos conversar?”.`,
    `${y}: CR ${a} e ${b}. Você sentou do lado de quem mais sabia da turma. A prova era oral.`]),
  leao: () => [v => `🦁 ${v} de imposto de renda sobre o que entrou por fora. Você guardou o comprovante numa pasta chamada “ai”.`,
    v => `🦁 O Leão passou, levou ${v} dos seus outros ganhos e já deixou marcada a próxima visita.`,
    v => `🦁 Imposto de renda sobre lucros e cachês: ${v}. Você perguntou se planta conta como dependente. Não conta.`,
    v => `🦁 O imposto dos seus outros ganhos deu ${v}. Você pagou no último dia, às 23h, por princípio.`,
    v => `🦁 Foram ${v} de imposto de renda este ano. Inauguraram um canteiro na praça, e você foi lá ver qual flor era a sua.`,
    v => `🦁 O programa da Receita somou tudo, deu ${v} e perguntou se você queria salvar. Você queria, mas não desse jeito.`],
  pp_escola: filho(/^(.+?) começou a ir para a escola\.$/, n => [`${n} foi pra escola. No portão, quem precisou de um abraço a mais foi você.`,
    `Primeira semana de aula de ${n}: um lápis perdido, um apelido novo e um melhor amigo sem sobrenome.`,
    `${n} estreou na escola e contou tudo no caminho de volta, fora de ordem, com reprise do recreio.`,
    `Você escreveu “${n}” em 24 lápis, dois cadernos e uma borracha. A borracha voltou da escola com o nome de outra criança.`,
    `${n} foi pra escola com o uniforme novo, sobrando quatro dedos na manga. É pra durar até dezembro.`,
    `${n} entrou na escola. Às nove da manhã, a casa parecia loja fechada, e você ligou o rádio.`]),
  pp_18s: filho(/^(.+?) completou 18 anos/, n => [`${n} completou 18 anos e saiu de casa. Levou o abridor de latas. Você só descobriu na hora da lata.`,
    `${n} completou 18 anos e saiu de casa. Você disse que era pertinho. Depois foi medir no mapa.`,
    `${n} completou 18 anos e saiu de casa com uma panela, um cobertor e o molho do domingo num pote de sorvete.`]),
  pp_18f: filho(/^(.+?) completou 18 anos/, n => [`${n} completou 18 anos, treinou a assinatura num envelope e achou que ficou séria.`,
    `${n} completou 18 anos e se ofereceu pra dirigir. Na mesma hora, deu em você uma vontade enorme de ir a pé.`,
    `${n} completou 18 anos. As marcas de altura no batente pararam faz tempo, e você passou o dedo em todas.`]),
  pp_irmcas: () => ['A criança das alianças entrou, viu a plateia e deu meia-volta. Na segunda tentativa, foi de bicicleta.', 'Um dos andares do bolo era de isopor. Foi o que você cortou.',
    'Você fez um brinde curto. A parte cortada era a melhor, e você contou na fila do bufê.', 'Choveu na hora da foto, e a foto de guarda-chuva ficou a mais bonita.',
    'A banda só sabia nove músicas. Na quarta volta, a pista já cantava os solos.', 'Você segurou a bolsa, o microfone e um bebê de outra família.'],
  ci_af: () => [(y, m) => `Nas eleições de ${y}, você saiu pra votar e encontrou um amigo da escola no caminho. Botaram o papo em dia. O voto, não. Multa de ${m} e título pendente.`,
    (y, m) => `Eleições de ${y}: você esperou a fila diminuir, olhando da janela. Diminuiu às cinco e cinco. Multa de ${m} e pendência no título.`,
    (y, m) => `Nas eleições de ${y}, o despertador tocou, você pediu mais cinco minutos, e o domingo acabou. Multa de ${m} e título pendente.`,
    (y, m) => `No domingo das eleições de ${y}, a dona da festa trancou o portão por causa do cachorro e perdeu a chave. Você ficou do lado de dentro, com o bolo. Multa de ${m}, pendente no título.`,
    (y, m) => `Eleições de ${y}: você estudou os candidatos, fez tabela e decorou os números. Faltou decorar o horário. Multa de ${m} e título pendente (tela Cidadania).`],
  ci_afx: () => [(y, m) => `Nas eleições de ${y} no Brasil, você deixou a justificativa pronta no aplicativo, sem apertar “enviar”. Multa de ${m}.`,
    (y, m) => `Você soube do resultado das eleições de ${y} no Brasil por uma figurinha. A justificativa, esqueceu. A multa, de ${m}, veio sem figurinha.`,
    (y, m) => `Eleições de ${y} no Brasil: você discutiu os candidatos com o Brasil todo, no fuso deles, e não justificou a ausência. Multa de ${m}.`],
  ci_t18: () => [() => 'Aos 18, você tirou o título de eleitor. A moça do cartório deu parabéns com a seriedade de quem entrega um cargo.',
    () => 'Aos 18, você tirou o título de eleitor e mostrou na mesa do almoço. Elogiaram e pediram o arroz.',
    () => 'Você tirou o título aos 18 e decorou a zona e a seção. O telefone da sua casa você ainda não sabe.'],
  ci_t18c: () => ['A foto do título de eleitor ficou com o cabelo do dia anterior.', 'Agora domingo de eleição também é com você: chegou o título.', 'O título de eleitor foi direto pra carteira, do lado do cartão da sorveteria.'],
  sn_praca: () => ['O dominó é sério. O resto, nem tanto.', 'Na primeira semana você já tinha apelido.', 'Quando chove, a reunião é embaixo da marquise, com a mesma pauta.', 'Já sabem como você toma o café e o que você acha do prefeito.', 'Quem perde no dominó conta a piada, e tem gente perdendo de propósito.'],
  hm_largada: () => ['🏚️ A sua casa anda tão largada que o carteiro perguntou se ainda morava gente.', '🏚️ A lâmpada do corredor queimou faz meses. Você já sabe quantos passos são.',
    '🏚️ O armário da cozinha fecha com elástico, e a janela, com jeito. A casa está pedindo um sábado seu.', '🏚️ Nasceu uma plantinha na rachadura da parede. Você regou.'],
  cu_ajuda: () => ['com os botões da camisa e a letra miúda da bula', 'para ir à feira, mas o tomate faz questão de escolher', 'com o fogão, a chave e o dia da semana', 'para o banho e para achar os óculos, que estão na testa'],
  mi_res_ruim: a => { const m = RE(a, 4, /Ano magro de (.+?): (R\$ .+?) de faturamento, (-?R\$ .+?) de lucro\. O caderno de fiado vai bem, obrigado\.(.*)$/); return m ? [
    `🧾 As contas de ${m[1]}: ${m[2]} de faturamento e ${m[3]} de lucro. Você somou de novo, mais devagar, e deu a mesma coisa.${m[4]}`,
    `🧾 O ano de ${m[1]} rendeu pouco: ${m[2]} faturados, ${m[3]} de lucro. O chefe, que é você, prometeu não comentar.${m[4]}`,
    `🧾 Fechando o ano de ${m[1]}: ${m[2]} de faturamento, ${m[3]} de lucro. Elogio não entra na conta. Se entrasse, seria outro ano.${m[4]}`] : null; },
  bl_ok: () => [c => `${c.BOL}: média ${c.m}. ${c.best} puxou pra cima, ${c.worst} puxou pra baixo, e você no meio, segurando a corda.`,
    c => `${c.BOL}: média ${c.m}, sem vermelho. A professora escreveu “pode mais”. Você entendeu como elogio.`,
    c => `${c.BOL}: média ${c.m}. Você mostrou primeiro a nota de ${c.best} (${c.bestN}), com o dedo em cima do resto.`,
    c => `${c.BOL}: média ${c.m}. Passou em tudo, e ${c.worst} (${c.worstN}) passou mancando.`,
    c => `${c.BOL}: média ${c.m}. Pelas suas contas, sobrou meio ponto no ano. Você não pretende devolver.`],
  bl_r_top: () => [(P, c) => `${P.Q} ${P.v('leu', 'leram')} o boletim em pé, ${P.v('sentou', 'sentaram')} e ${P.v('leu', 'leram')} de novo.`,
    (P, c) => `${P.Q} ${P.v('guardou', 'guardaram')} o boletim na pasta dos documentos importantes, entre a certidão e a garantia do fogão.`,
    (P, c) => `${P.Q} ${P.v('perguntou', 'perguntaram')} o que você queria de prêmio pelo boletim. Você pediu pra dormir tarde na sexta. Fechado.`,
    (P, c) => `${P.Q} ${P.v('levou', 'levaram')} o boletim na bolsa por uma semana. O pessoal da fila do banco já sabe a sua média.`],
  vd_lemN: a => { const n = sp(a), m = RE(a, 1, /^Aniversário de (.+?) de namoro: /); return n && m ? [
    `Aniversário de namoro com ${n}, ${m[1]}. Você reservou uma mesa. ${n} também. Jantaram numa e tomaram o café na outra.`,
    `${n} fez a linha do tempo do namoro de vocês, ${m[1]}, em papel pardo. A parte da primeira briga ficou atrás do sofá.`,
    `Vocês fizeram ${m[1]} de namoro e foram ver o pôr do sol. Nublou. Ficaram olhando pro lugar certo, com pipoca.`,
    `Aniversário de namoro, ${m[1]}: ${n} escreveu um cartão com um erro de português. Você não corrigiu, e isso é amor.`,
    `${cap(m[1])} de namoro com ${n}: teve piquenique. As formigas chegaram antes e já tinham escolhido o lugar.`] : null; },
  vd_lemC: a => { const n = sp(a), m = RE(a, 2, /^Vocês comemoraram (.+?) de casad/); return n && m ? [
    `Aniversário de casamento com ${n}, ${m[1]}: vocês vestiram a roupa da festa. A sua fechou até a metade. A metade dançou.`,
    `Pra comemorar ${m[1]} de casamento, você e ${n} viram o vídeo da festa sem som e dublaram os convidados. O padrinho ganhou uma voz ótima.`,
    `${cap(m[1])} de casamento num dia de faxina. No fim da tarde, ${n} tirou você pra dançar, de avental e com a vassoura junto.`,
    `Aniversário de casamento, ${m[1]}: ${n} mandou entregar flores. Entregaram na vizinha, que veio devolver muito corada.`] : null; },
  vd_esq: a => { const n = sp(a), m = RE(a, 4, /esqueceu o aniversário de (.+?) e tentou/); return n && m ? [
    `Você esqueceu o aniversário de ${m[1]}. ${n} tinha entradas pro teatro e foi com a sua poltrona vazia do lado. A peça era ótima. Você ouviu falar dela o mês todo.`,
    `No aniversário de ${m[1]}, ${n} perguntou que dia era. Você respondeu o dia da semana, a fase da lua e a previsão do tempo. Faltou o principal.`,
    `Você esqueceu o aniversário de ${m[1]} e comprou flores no dia seguinte. O cartão já vinha impresso: “Com atraso, mas com amor.” Pelo visto, vende bem.`,
    `O aniversário de ${m[1]} passou batido. Na pia, de manhã, a louça do jantar especial: dois pratos, um limpo. ${n} não disse nada, e deu pra ouvir da rua.`] : null; },
  vd_bod1: bod(n => [`Bodas de papel: um ano com ${n}. Vocês releram a lista de presentes do casamento e riscaram o que já quebrou. Sobrou a forma de bolo.`,
    `Bodas de papel: um ano de casamento com ${n}. O presente foi um mapa de verdade, e vocês levaram a tarde toda pra dobrar de volta.`,
    `Bodas de papel: um ano com ${n}. Fizeram um barquinho com o convite que sobrou e puseram na pia. Boiou até a louça do jantar.`]),
  vd_bod5: bod(n => [`Bodas de madeira: cinco anos com ${n}. Vocês plantaram uma muda na calçada. Já deram nome, e ela já deu sombra pra uma formiga.`,
    `Bodas de madeira: cinco anos de casamento com ${n}. A cadeira do jantar quebrou no brinde. Vocês terminaram no chão, com o vinho a salvo.`]),
  vd_bod10: bod(n => [`Bodas de estanho: dez anos com ${n}. Vocês tentaram lembrar a primeira briga. Saíram duas versões e uma briga nova.`,
    `Bodas de estanho: dez anos de casamento com ${n}. O jantar foi no balcão, com a louça boa, porque a mesa estava coberta de foto antiga.`]),
  vd_bod20: bod(n => [`Bodas de porcelana: vinte anos com ${n}. A xícara sem asa, da primeira casa, foi promovida a porta-lápis. Com discurso.`,
    `Bodas de porcelana: vinte anos de casamento com ${n}. Você passou o café do jeito de ${n}, e ${n}, do seu. Trocaram as xícaras.`]),
  vd_bod25: bod(n => [`Bodas de prata: vinte e cinco anos com ${n}. No livro de visitas da festa, a mensagem mais bonita é de alguém que vocês não sabem quem é.`,
    `Bodas de prata: vinte e cinco anos de casamento com ${n}. Alugaram um barco a remo. Você remou pra um lado, ${n} pro outro, e o barco rodou, muito romântico.`]),
  vd_bod30: bod(n => [`Bodas de pérola: trinta anos com ${n}. Teve ostra no jantar. Você procurou a pérola em todas e achou um pedaço de casca.`,
    `Bodas de pérola: trinta anos de casamento com ${n}. Vocês já brigam sem palavras. Hoje fizeram as pazes com uma torrada.`]),
  vd_bod45: bod(n => [`Bodas de rubi: quarenta e cinco anos com ${n}. Vocês pediram uma sobremesa e duas colheres. A colher de ${n} é mais rápida desde o namoro.`]),
  vd_bod50: bod(n => [`Bodas de ouro: cinquenta anos com ${n}. Na festa, perguntaram quem manda em casa. Vocês apontaram ao mesmo tempo, em direções contrárias.`]),
  // novidades do futuro: a primeira frase é a original (ver abaixo)
  vh_fu_robo: () => ['Chegou o robô doméstico. O primeiro da rua lavou a louça, secou, guardou e deixou um bilhete sobre o estado da esponja.',
    'O robô doméstico chegou às lojas. Lava, passa e pergunta, com muita calma, de quem é esta meia.',
    'Começaram a vender o robô doméstico. Na casa da esquina, já pedem desculpa a ele antes de sujar uma panela.',
    'Chegou o robô doméstico. Uma vizinha faxinou a casa toda na véspera, pra ele não reparar.'],
  vh_fu_sindic: () => ['Nasceu o sindicato dos robôs domésticos. A pauta tem um item só: raspar o prato antes de pôr na pia.',
    'Os robôs domésticos fundaram um sindicato. A primeira assembleia durou quatro segundos e aprovou tudo, inclusive a ata.',
    'Os robôs domésticos agora têm sindicato. Na passeata, andaram todos no mesmo passo e, na volta, varreram a avenida.'],
  vh_fu_domino: () => ['Os robôs mais velhos se aposentaram e ocuparam as mesas de dominó da praça. Nunca erram a conta. Discutem do mesmo jeito.',
    'Robô também se aposenta. Os primeiros já têm mesa de dominó na praça, boné e uma opinião formada sobre os modelos novos.',
    'Os robôs antigos pararam de trabalhar e vão à praça todo dia, jogar dominó. Cada um leva a sua tomada.'],
  vh_fu_sindico: () => ['Os prédios começaram a eleger robô pra síndico. Ele responde a todas as mensagens do grupo, até as figurinhas, com número de protocolo.',
    'Tem prédio com robô de síndico. No primeiro mês ele consertou o portão. No segundo, os moradores ficaram sem assunto.',
    'Elegeram um robô pra síndico no prédio da esquina. Ele achou a nota da pintura de dez anos atrás, e dois ex-síndicos mudaram de calçada.'],
  vl_70: a => { const m = RE(a, 0, /^Aos (\d+) anos/); return m ? [
    `Aos ${m[1]}, você descobriu que a carteira de motorista também faz aniversário: venceu, e agora a renovação pede exame médico a cada três anos (Bens → Minha carteira).`,
    `A sua carteira de motorista venceu aos ${m[1]}. Daqui pra frente é exame médico a cada três anos: ler a letrinha, ouvir o apito e contar como você estaciona (Bens → Minha carteira).`,
    `Venceu a carteira. Com ${m[1]} anos, você faz baliza em ladeira de olho fechado. O exame médico, agora a cada três anos, prefere de olho aberto (Bens → Minha carteira).`] : null; }
};
const f0 = B.freshPick;
if (f0) B.freshPick = function (k, a) {
  const m = k && a && a.length && MAIS[k]; let x = null;
  if (m) { try { x = m(a); } catch (e) { console.error('mais', k, e); } }
  return x && x.length ? f0.call(this, k, a.concat(x)) : f0.apply(this, arguments);
};
// o texto da novidade aparece no diário, na tela e no convite: a mesma frase durante a vida toda
const FU = B.sys.futuro, dito = new WeakMap();
if (FU && FU.POR) for (const id of ['robo', 'sindic', 'domino', 'sindico']) {
  const c = FU.POR[id]; if (!c || typeof c.log !== 'string') continue;
  const t0 = c.log;
  c.log = (e, G) => { if (!G || typeof G !== 'object') return t0; const d = dito.get(G) || {}; dito.set(G, d); return d[id] || (d[id] = B.freshPick('vh_fu_' + id, [t0])); };
}
// amigos que se afastam: a lista é de diario.js
const SU = B.sys.sumiu;
if (Array.isArray(SU)) SU.push(
  l => `Você viu uma foto de ${l} numa cidade que não sabia, com gente que não conhece. Curtiu e seguiu. O contato se perdeu.`,
  l => `O último assunto seu com ${l} foi uma promoção de colchão. Não rendeu, e o contato se perdeu.`,
  l => `Todo ano chegava no seu aniversário uma mensagem de ${l}. Neste, não chegou, e o contato se perdeu.`,
  l => `Você guardou uma história ótima pra contar pra ${l}. A história passou do prazo, e o contato se perdeu.`,
  l => `Você e ${l} ainda se desejam feliz ano-novo, só que em pensamento. O contato se perdeu.`,
  l => `Você passou na rua antiga de ${l} e tocou a campainha. Atendeu outra família, muito simpática. O contato se perdeu.`);
})();
