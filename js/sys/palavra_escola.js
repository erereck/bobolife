/* BoboLife — palavra, 5 a 13 anos: o quintal, a rua, a escola e as datas, contados de outro jeito.
   Como em palavra.js: id, ordem, número de escolhas e efeitos são os da cena original. Arquivo à parte para não pesar no berço (ondas). */
'use strict';
(function () {
const B = window.B, CF = B && B.frescor, Q = B && B.sys && B.sys.quintal, K = CF && CF.conta;
if (!K || !Q) return;
const { tx, um, resp, ry } = Q;
const T = () => true, SR = G => !ry(G);
const R = G => { const r = !ry(G) && um(resp(G)); return r ? { r } : null; }; // {r}: quem cuida de você
K('in_guarda', T,
  ['Uma caixinha vazia', '{im} apareceu com uma caixinha vazia embaixo do braço. “É pro que você não quiser carregar”, disse. “Eu não levo nada mesmo.”',
    'O medo fez barulho quando caiu no fundo. {im} tampou depressa. Você apagou o abajur, e quem pediu pra deixar a porta aberta foi {ele im}.',
    '{im} ouviu, arregalou os olhos e engoliu o segredo inteiro. Desde então, fala mais baixo quando tem adulto por perto.',
    'Era a azul, a do risco branco. {im} fechou a caixinha e disse que ela ia ficar bem. De noite, dentro da parede, alguma coisa rolou.']);
// ======================================================================
// 5 E 6 ANOS
// ======================================================================
K('in_ser', T,
  ['O varal de profissões', 'A professora fez um varal com os desenhos do que cada um vai ser. Tem bombeira, goleiro, dona de sorveteria e um cachorro, sem explicação. Falta o seu. Ela já destampou a canetinha, pra escrever embaixo.',
    '“E vai fazer o quê o dia inteiro?”, ela quis saber. “Nada, de chinelo.” Ela escreveu embaixo do desenho e demorou pra tampar a caneta.',
    'Você desenhou o caminhão com três pendurados e muito vento no cabelo. A professora perguntou qual era você. “O que está rindo.” Estavam rindo os três.',
    'Na folha só tinha dois sapatos, bem no pé da página. “O resto não coube”, você explicou.'],
  ['A ficha amarela', 'Veio uma ficha amarela da escola: nome, idade, comida preferida, o que quer ser quando crescer. {R} está com a caneta na mão e uma opinião na ponta da língua.',
    '“Aposentad{o} de quê?”, perguntou {r}. “De escola.” {Ele r} escreveu. A letra saiu torta, de rir.',
    '{R} escreveu “transportes”. Você mandou riscar e pôr “pendurado no caminhão”, que é a parte importante.',
    '{R} foi até o batente da porta, riscou a sua altura e escreveu a data. “Então vamos acompanhar”, disse.']);
K('in_moda', T,
  ['Todo mundo menos você', 'Semana passada, ninguém sabia o que era {f}. Hoje tem campeonato, tem juiz e tem um menino de dez anos que se diz aposentado.',
    null,
    'Você levou um banquinho e um lanche. No terceiro dia, pararam uma jogada no meio e perguntaram pra você se tinha valido.',
    'Você apareceu puxando uma lata amarrada num barbante e não explicou nada. Às cinco da tarde tinha oito latas na rua e nenhuma na cozinha de ninguém.']);
K('k_dia_das_maes', SR,
  ['O quinto porta-lápis', 'Na escola estão fazendo a lembrancinha: um porta-lápis de rolo de papel. A sua mãe já tem quatro. Este ano você quer dar outra coisa.',
    { b: 'Você escreveu “te amo” com macarrão parafuso. Faltou material pro último O, e você pôs um biscoito redondo. Ela guardou o cartão na gaveta dos documentos. Comeu o O.' },
    { n: 'Eram três rosas e um pedaço da cerca. Ela pôs tudo na água, inclusive a cerca, e perguntou de onde vinham. “De perto”, você disse.', m: 'Dona Cotinha te pegou com a terceira rosa na mão e foi junto entregar, segurando você pela gola. A sua mãe agradeceu às duas visitas.' },
    { b: 'Eram oito versos. Você disse os oito olhando pra sua mãe, que mexia a boca junto. Tinha decorado antes de você.', n: 'Você travou na primeira palavra, que era “mãe”. Ela soprou o resto lá da quinta fileira, e a plateia foi completando.' }],
  ['Orçamento', 'O Dia das Mães é domingo. Você tem um botão dourado, uma nota de dinheiro de mentira e meio pacote de macarrão.',
    { b: 'O cartão pesa meio quilo e para em pé sozinho. A sua mãe pôs na sala, no lugar em que as outras famílias põem a TV.' },
    { n: 'Você entregou com raiz, terra e uma minhoca. A sua mãe te deu um beijo, pôs a planta na água e, de noite, devolveu a minhoca no jardim da vizinha.', m: 'Dona Cotinha não gritou. Ficou na janela, contando as rosas em voz alta. Você voltou pra casa com duas e um remorso que não cabia no vaso.' },
    { b: 'A professora tinha pedido pra falar alto. Ouviram na rua. Um entregador tirou o capacete.', n: 'Depois do segundo verso veio um branco. Você olhou pra sua mãe, ela olhou pra você. “É isso”, você disse. Foi o mais aplaudido.' }]);
K('k_natal_noel', R,
  ['Você se comportou?', 'O Papai Noel do shopping quer saber se você se comportou este ano. Tem um fotógrafo, uma rena de pelúcia e {r} bem atrás de você, esperando a resposta.',
    { b: '“Depende”, você disse, e pediu o videogame. Na noite de Natal ele estava lá, com um bilhete: “Valeu pela sinceridade.” A letra era conhecida.', n: 'Ele disse “vamos ver, vamos ver”. É o que todo adulto diz. Veio um pijama. O pijama tem bolso.' },
    'Ele perguntou se você não queria também uma bola. Você respondeu que uma coisa de cada vez.',
    { n: 'Veio um elástico e, atrás do elástico, o tio Valdir. Ele recebe por dia e pediu pra você não contar pros outros quarenta da fila.', m: 'Você puxou, e ele veio junto. Eram anos de barba. Ele perguntou, sem “ho” nenhum, se você ainda ia querer a foto.' }],
  ['Turno da tarde', 'O Papai Noel do shopping está no turno da tarde. Tirou o gorro, coçou a cabeça, pôs o gorro de volta e disse: “Próximo.” É você.',
    { b: 'Ele anotou na palma da mão. Você achou pouco profissional, mas no dia 25 o videogame estava lá, com pilha e tudo.', n: 'No dia 25 tinha um pacote mole. Você apertou, virou, apertou de novo. Era meia por todos os lados.' },
    'Ele pediu um copo d’água pra moça da foto. “Vinte anos esperando alguém pedir isso”, disse. Você ganhou dois pirulitos.',
    { n: 'A barba saiu inteira, com bigode e tudo. Ficou ali o tio Valdir, de cara limpa, vestido de Papai Noel. Vocês se cumprimentaram como dois adultos.', m: 'Não saiu. Ele tirou os seus dedos um por um, com calma, e disse que também já tinha sido criança. Não apresentou provas.' }]);
K('k_festa_junina', R,
  ['Anarriê', 'Te pintaram um bigode, mesmo você tendo pedido sardas. O sanfoneiro é o professor de educação física. A quadrilha entra em cinco minutos.',
    { b: 'O seu par travou no portão, e você dançou com a professora. No túnel, ela teve que passar de joelhos. A foto é essa.' },
    'Na hora do “sim”, o seu par respondeu “posso pensar?”. O delegado, de oito anos, resolveu o caso em segundos.',
    { b: 'Você pescou o peixe da estrela vermelha. O prêmio era um urso maior que você. Ele voltou pra casa no banco da frente.', n: 'Vieram um apito, uma peteca sem pena e outro apito. Você comeu sete pés de moleque e apitou até em casa.' }],
  ['Fogueira de celofane', 'Choveu, e a festa junina da escola foi pra dentro do ginásio. A fogueira é de papel celofane, com um ventilador embaixo. Dá pra sentir o calor.',
    { b: 'No “olha a chuva”, choveu mesmo, em cima do telhado. Ninguém ouviu mais a sanfona. Você puxou a fila de memória e não errou a volta.' },
    'Você casou embaixo da cesta de basquete. Jogaram arroz. A merendeira ficou olhando pro arroz.',
    { b: 'Na pescaria do ginásio, os peixes ficavam na piscina de bolinhas. Você entrou junto. Saiu com o urso e sem um sapato.', n: 'Você pescou um apito, um anel de plástico e o crachá da coordenadora. Trocou o crachá por pé de moleque.' }]);
K('k_carnaval_fantasia', SR,
  ['Três sacolas', 'Tem três sacolas em cima da cama. Uma tem uma capa. Outra, folhas verdes de feltro. A terceira só tem um tapa-olho. A matinê começa às três.',
    'Tinha onze super-heróis no salão. Fizeram uma reunião embaixo da mesa dos salgados e dividiram a cidade. Você ficou com a padaria.',
    { b: 'Você ganhou o concurso sem dançar. Só ficou ali, sendo um abacaxi, com as folhas bem em pé. O segundo lugar foi uma melancia.', n: 'Abacaxi não dobra na cintura. Você passou a matinê em pé, sem alcançar o confete do chão, e voltou pra casa em pé também.' },
    'Você saqueou três serpentinas, um chinelo e um bebê de colo. O bebê, você devolveu.'],
  ['“Você veio de quê?”', 'O baile infantil do clube toca marchinha no volume de gente grande. Na porta, uma moça carimba a sua mão e pergunta: “E você, veio de quê?”',
    '“Não posso falar”, você disse, de capa. Ela carimbou a outra mão também, por respeito.',
    { b: '“De abacaxi.” Ela chamou a colega, que chamou o diretor, que chamou o fotógrafo. O concurso acabou ali na porta.', n: '“De abacaxi.” Ela perguntou se não era uma alface. Foi a primeira de nove pessoas.' },
    '“De pirata.” Ela perguntou do papagaio. Você tinha esquecido o papagaio. Procurou um pelo salão e acabou levando um tio de verde.']);
K('k_bicicleta', R,
  ['“Eu seguro”', '“Eu seguro”, disse {r}, com a mão no banco. Foi com essa frase que te tiraram as rodinhas. A rua tem uma descida que ninguém nunca tinha notado.',
    ['Confiar', { b: '“Não solta!”, você gritou. “Não estou soltando!”, gritou {r}, de muito longe.', n: '{R} soltou, você caiu, e quem chorou foi {ele r}. Na segunda, vocês combinaram de não contar da primeira.' }],
    { b: 'A descida fez o trabalho todo. Você só precisou ficar em cima e não pensar. Lá embaixo, pediu pra ir de novo, com a voz trocada.', m: 'O muro estava lá antes de você nascer. Ralou o joelho, o cotovelo e a campainha, que tocou na hora.' },
    'Você guardou a bicicleta e deu boa-noite pra ela. De patinete, foram três voltas no quarteirão, e ninguém precisou segurar nada.'],
  ['Fazia um mês', 'As rodinhas já não encostavam no chão fazia um mês. Só você não sabia. Hoje te contaram e tiraram as duas.',
    { b: 'Você deu duas voltas no quarteirão com cara de quem foi enganado a vida toda. Na terceira, soltou uma das mãos.', n: 'Agora que sabia, você caiu. Levantou, esqueceu de novo e foi.' },
    { b: 'Se já ia sem rodinha, podia ir sem freio. A rua inteira veio até o portão te ver passar. Você passou.', m: 'Você chegou ao fim da ladeira antes da bicicleta. Ela veio depois, sem pressa, e deitou do seu lado.' },
    'Você ficou uma semana sem falar com a bicicleta, por causa do segredo. O patinete nunca te escondeu nada.']);
// ======================================================================
// 5 A 11 ANOS: O QUINTAL E A RUA
// ======================================================================
K('in_regra', T,
  ['Ninguém sabe o placar', 'São cinco da tarde, e ninguém lembra mais quem está ganhando. {a} diz uma coisa, o resto diz outra, e o menor da turma está chorando por garantia. Alguém tem que inventar uma regra.',
    'O primeiro a virar poste foi {a}. Ficou tão bom que um cachorro veio cheirar.',
    'Nesta rua nunca passa guarda-chuva. Naquela tarde passou um casal, bem devagar, com dois. Congelaram todos, menos o menor da turma, que ganhou.',
    '{a} ganhou, perdeu e ganhou. Foi todo mundo pra casa achando que era o melhor, cada um na sua vez.']);
K('in_chiclete', T,
  ['Engoliu rindo', 'O chiclete foi junto com a risada. Você ficou parad{o}, com a mão na barriga. “Sete anos”, disse {a}, com pena. Você fez a conta: só sai quando você tiver {f}.',
    'Você marcou o dia num papel e guardou no fundo da gaveta. Embaixo, escreveu: “Não combinar nada nesse dia.”',
    'O primeiro era de hortelã. O segundo, de morango. Vão ter sete anos pra se entender.',
    'A bola fica pra {a}. As tampinhas, pra família, que vai ter que dividir. {R} corrigiu uma vírgula e guardou o papel na carteira.']);
K('in_muda', T,
  ['Onze caixas', 'O quarto {de a} cabe em onze caixas. Você ajudou a fechar três. O caminhão vai pra {cid}, e {cid} nem aparece no mapa da sua sala.',
    'Vocês trocaram o pé esquerdo, na calçada, sem explicar pra ninguém. O caminhão virou a esquina com um tênis seu dentro. Você voltou pra casa mancando um pouco, de propósito.',
    'Você passou quarenta minutos dentro da máquina de lavar, com meio pão. Quem te achou foi {a}, que sabia onde procurar. Fechou a tampa de novo e avisou: “Aqui não tem ninguém.”',
    'Às oito em ponto, três piscadas. Na primeira noite, perguntaram na sua casa se a lâmpada estava com defeito. Você disse que era {a}.']);
K('in_senha', T,
  ['Plano de fuga', '{a} sabe assobiar, você não. Piscar também não serve, porque {ele a} pisca os dois olhos juntos. Pra fugir de festa chata, vocês {D2 a} vão precisar de uma frase.',
    'No casamento de uma prima, {a} disse a frase no microfone. Em três minutos, vocês {D2 a} estavam na calçada, com um prato de doces.',
    'Você disse na fila do dentista, só pra testar. {a} apareceu do nada e te puxou pelo braço. A recepcionista está procurando vocês até hoje.',
    'Funcionou em duas festas. Na terceira, a tia tinha mesmo trocado de sapato, e {a} ficou sem saber se era pra fugir.']);
K('in_fiado', T,
  ['Três da tarde, nenhum cliente', 'A sua banca de suco de uva tem uma caixa de sapato, uma toalha e nenhum cliente. Às três chegou Seu Osmar, da casa verde. Bebeu com calma, pôs a mão no bolso e ficou vermelho: esqueceu a carteira.',
    'Você anotou: “Seu Osmar, 1 uva.” Toda manhã ele atravessa a rua só pra dizer que não esqueceu.',
    'Ele agradeceu e foi de porta em porta, dizendo que era o melhor suco do bairro. Às quatro tinha fila. O suco era de pacotinho.',
    'O chapéu cobria as suas orelhas e um pouco dos olhos. Você vendeu o dobro. Quando ele veio pagar, perguntou se você não queria ficar com o chapéu até domingo.']);
K('in_casa_rua', T,
  ['Última casa', 'A bola passou por cima do muro da última casa da rua. Silêncio. Segundo a turma, dali nunca voltou bola nenhuma. Quem mora lá tem cento e vinte anos e sabe o nome de todo mundo.',
    'Ela abriu com farinha até o cotovelo. “Você é quem chuta mais torto”, disse. Via todos os jogos pela cortina. Tinha nove bolas numa cesta e nenhuma visita.',
    'No dia seguinte, a bola estava no muro, limpa e cheia. O biscoito também voltou, com geleia.',
    'Você acrescentou um poço. Na sexta, já tinha uma cobra no poço e um primo que entrou e não voltou. A história não precisa mais de você.']);
K('in_muro', T,
  ['Ele cresceu', 'Do chão, o muro era baixo. Daqui de cima, ele cresceu. A turma está em volta, e alguém teve a ideia de contar: três, dois...',
    'O voo durou quase um segundo. Deu pra ver a rua inteira, um telhado com uma bola em cima e o chão chegando. O joelho ralou em forma de mapa.',
    'Você desceu de costas, depois de lado, depois de costas de novo. Quando o pé encostou no chão, a turma já brincava de outra coisa.',
    'Você cruzou as pernas e disse que a vista era boa. Era. Uma menina subiu pra conferir, depois subiram mais dois. Às cinco, embaixo não tinha mais ninguém.']);
K('in_buraco', T,
  ['O mundo é redondo', 'Passou na TV que o mundo é redondo. Então o Japão fica embaixo do seu quintal. Você pegou uma colher de sopa e avisou que talvez não voltasse pro jantar.',
    'Com meio metro, a terra foi ficando mais escura. “Lá já é noite”, você concluiu. Gritou “bom dia!” pro buraco, por educação, e foi jantar.',
    'Você enterrou o bilhete dobrado em oito: “Posso ir aí? Marque um X: sim ou sim.” Choveu no dia seguinte. A tinta já deve ter chegado.',
    'Virou piscina, depois sopa, depois assunto de família. {arte}']);
K('in_cama_tia', T,
  ['Três noites', 'Chegou uma tia com duas malas e o próprio travesseiro. Vai ficar três noites. A cama dela é a sua. A sua é um colchonete que faz barulho de salgadinho.',
    'Você montou a barraca com um lençol, uma vassoura e duas cadeiras. Às duas da manhã, a tia apareceu com o travesseiro embaixo do braço: “Tem vaga?”',
    'A tia leu a tabela de preços, pediu desconto de família e pagou com uma moeda. Deixou o quarto varrido e um bilhete: “Voltarei.”',
    'Você contou do guarda-roupa, do palmo de porta aberta e do cabide que balança. A tia ouviu muito séria, levantou e encostou a mala na porta. De manhã, vocês não tocaram no assunto.']);
K('in_colega', T,
  ['Guardanapo de pano', 'Primeira vez jantando na casa {de a}. Aqui se come às seis, com guardanapo de pano, e tem uma jarra só pra água. Perguntaram se você quer mais. Você não sabe qual é a resposta certa nesta casa.',
    'Você copiou {a} em tudo, com um segundo de atraso. Quando {ele a} espirrou, você espirrou.',
    null,
    'Te emprestaram um pijama com o nome {de a} na etiqueta. Às onze, você disse que estava com dor no pé. Te levaram pra casa de carro, de pijama, e ninguém perguntou qual pé.']);
K('in_corredor', T,
  ['Onze passos', 'Todo mundo já deitou, e quem ficou por último na cozinha foi você. O interruptor fica de um lado. O seu quarto, do outro. No meio tem um corredor de onze passos, sem testemunhas.',
    'Você fez os onze em quatro. O último foi voando. A cama andou um palmo com a sua chegada e nunca mais voltou pro lugar.',
    'Você foi devagar, contando em voz alta. No sete, uma porta fez “nhec”. O oito, o nove, o dez e o onze saíram juntos.',
    'De manhã, a luz estava apagada. Alguém levantou de noite, viu e também não falou nada.']);
K('in_febre', T,
  ['Três segundos na lâmpada', 'Hoje tem prova de ditado. O termômetro encostou na lâmpada por três segundos e voltou com uma opinião forte: quarenta e nove graus. {R} já está na porta, com a mão pronta pra sua testa.',
    'A mão chegou na testa e achou fresquinha. “Quarenta e nove?”, disse {r}. “Então vai de casaco.” Você fez o ditado de casaco.',
    'Você sacudiu demais: trinta e três. {R} leu, te cobriu com dois cobertores e fez sopa. Com trinta e três ninguém vai à escola.',
    '“Eu também não gostava”, disse {r}, e ditou dez palavras sentad{r:o|a} na sua cama. “Exceção” vocês {D2 r} erraram do mesmo jeito.']);
K('in_meia', T,
  ['Do tamanho de dois pés', 'No seu aniversário, {v} te entregou um pacote macio, leve, do tamanho de dois pés. Você já sabe. {Ele v} sabe que você sabe. A sala inteira quer ver a cara.',
    'Saiu tão convincente que {v} virou pros outros e disse: “Eu falei.” Já escolheu a do ano que vem.',
    'As meias conversaram a festa inteira. Uma delas era advogada. {V} respondia às duas com o maior respeito.',
    '“É”, disse {v}, de braços cruzados. “Agora põe a mão dentro.” No bico da segunda meia estava o presente de verdade.']);
K('in_banco', T,
  ['O cotovelo de lá', 'Oitenta quilômetros de estrada, e a fronteira do banco de trás já foi discutida três vezes. {i.} está olhando pra frente, com cara de paz, e o cotovelo do lado de cá.',
    'Você devolveu o cotovelo. Veio o ombro. {R} encostou o carro, olhou pra trás e não disse nada por dez segundos. Foi o trecho mais silencioso da viagem.',
    '{i.} perguntou se tinha preço de mensalista. Fecharam em cinco biscoitos, com direito a um cotovelo e um pé.',
    'Você dormiu bem em cima da linha e acordou com o casaco {de i.} de cobertor. {Ele i} disse que tinha caído.']);
K('in_assobio', T,
  ['Não está em livro', '{V} te levou até o fundo do quintal e conferiu se ninguém estava ouvindo. “Isto não está escrito em lugar nenhum”, disse. “Só passa de uma pessoa pra outra. Quer?”',
    'No primeiro dia, saiu vento. No segundo, cuspe. No terceiro saiu um assobio que fez {v} bater palma e o cachorro da outra rua sentar.',
    '“Cheira a quê?”, perguntou {v}. “A nada.” “Então espera.” Foi chegando um cheiro de terra, lá de longe. Vocês recolheram o varal com calma, antes da rua inteira.',
    'Você quebrou a casca de oito laranjas. {V} comeu as oito sem reclamar. A nona saiu inteira, e você teve que mostrar pra rua.']);
K('in_cofre', T,
  ['Luz acesa na cozinha', 'Luz acesa na cozinha, fora de hora. {R} está com três contas, uma caneta e um copo de café frio, falando baixo com os números. “Dá, mas aperta.” No seu quarto tem um cofrinho com quarenta e três moedas.',
    'De manhã, o cofrinho tinha voltado pro seu quarto, com quarenta e quatro moedas. No café, {r} passou manteiga no seu pão até a beirada e não disse por quê.',
    '{R} pegou um punhado de feijão: “Este é a luz. Este é o mercado. Este é você.” Foi separando até acabar. Sobrou um. “E este é o sorvete.” Foram no sábado.',
    'No mercado, você passou reto pelas bolachas e disse que nem estava com fome. {R} leu o preço, leu a sua cara e pôs duas no carrinho.']);
K('in_ladeira', T,
  ['VELOZ', 'Levou três sábados. O carrinho de rolimã tem quatro rodas, um volante de corda e a palavra VELOZ, com o Z ao contrário. {a} achou a ladeira ideal. É íngreme até pra subir.',
    'Foram nove segundos. Nos três primeiros, você dirigiu. Nos outros seis, você só foi junto.',
    'O freio era {a}, correndo atrás com uma corda. Na terceira descida, {a} pediu aumento.',
    'A melancia fez a curva melhor do que vocês fariam. No muro, abriu em quatro. Vocês {D2 a} comeram o piloto e anotaram o tempo.']);
K('in_cafe', T,
  ['“Eu também jogo”', 'Vai começar o pique, e tem um menino de uns 4 anos no meio da calçada, com um tênis no pé do outro. “Eu também jogo”, ele avisou. Ele não joga. Estão todos olhando pra você.',
    'Ele passou a tarde fugindo de ninguém, gritando de emoção. No fim contou em casa que não tinha sido pego nenhuma vez. Era verdade.',
    'Você explicou as regras duas vezes e destrocou o tênis uma. Ele foi pego onze vezes, sempre rindo. Na décima segunda, pegou você.',
    'Ele subiu num degrau e apitou com a boca. Deu falta do cachorro, da vizinha e sua. Ninguém recorreu.']);
K('in_sozinho', T,
  ['“É rapidinho”', '{R} saiu e te deixou com três regras, um telefone anotado e a frase “é rapidinho”. Quarenta minutos. A geladeira começou a fazer um barulho que ela nunca fez na frente dos outros.',
    'Você comeu até ver o fundo da lata, com a sua cara nele. Lavou a colher, lavou a lata e pôs a lata de volta no armário. Vazia.',
    'Dava pra ver a sua casa da lua. Quando {r} virou a esquina, pegou o refrão.',
    'Você dobrou os panos, alinhou os sapatos e pôs uma flor num copo. {R} abriu a porta, olhou e voltou pra conferir o número da casa.']);
K('in_presente', T,
  ['Doze dias', 'Você foi buscar uma tesoura no quarto {de r}. Embaixo da cama tem uma caixa embrulhada, com o seu nome. Faltam doze dias pro seu aniversário.',
    'Pelo cantinho deu pra ler “idade”. Podia ser “velocidade”, podia ser “de 3 a 5 anos de idade”. Foram doze dias muito compridos.',
    ['Empurrar de volta', 'Você empurrou a caixa com o pé, sem olhar. Por doze dias, sempre que alguém dizia “surpresa”, você estudava o chão.'],
    'Você escreveu: “Se for meia, ainda dá tempo.” No dia, a caixa tinha ficado maior. {R} disse que não sabia de bilhete nenhum.']);
K('in_choro', T,
  ['Subiram as letras', 'Acabou o filme do cachorro que espera na estação. Subiram as letras, e ninguém levantou do sofá. {R} está olhando muito fixo pro nome do eletricista.',
    '{R} pegou a almofada sem olhar e disse que era cisco. “Nos dois olhos?”, você perguntou. “Ventou”, disse {ele r}.',
    '“Eu tive um assim”, disse {r}. Você perguntou se ele também esperava. {R} levou um tempo pra responder que sim.',
    'O filme já tinha acabado, mas você fez pipoca. Vocês {D2 r} assistiram às letras até o fim, inclusive à parte em outra língua.']);
K('in_noel', T,
  ['A perninha do “a”', 'Você comparou o cartão do Papai Noel com o bilhete da geladeira. O “a” tem a mesma perninha torta. O “g”, também. Ou {r} trabalha pro Papai Noel, ou é bem mais simples que isso.',
    'Você deixou o biscoito na mesa, como todo ano, com um bilhete: “Come sentad{r:o|a}. Você deve estar cansad{r:o|a}.” De manhã, o prato estava lavado, e {r} te abraçou sem motivo.',
    '{R} olhou o “a”, olhou pra você e disse: “Eu devia ter escrito com a esquerda.” Você entrou pra equipe ali mesmo. O salário é em biscoito.',
    'Você fez as pegadas de farinha e, por capricho, uma marca de trenó na sala. {i.} chamou a rua inteira pra ver. {R} te cumprimentou de longe, com a cabeça.']);
K('in_juiz', T,
  ['Lado da janela, lado da porta', '{a} quer que você sente do lado da janela. {b} quer que você sente do lado da porta. No meio da sala, sozinha numa carteira, está a borracha que começou tudo.',
    'Agora são duas borrachas pequenas e uma raiva só, de você. {a} e {b} nunca concordaram tanto.',
    '{b} contou a história {de a} com tantos detalhes que pediu desculpas no meio. {a} só corrigiu a data.',
    'A sua borracha tinha cheiro de uva. {a} e {b} esqueceram a antiga e agora disputam a de uva, com muito mais educação.']);
K('in_ultima', T,
  ['Pelo barulho', 'O céu está laranja, e a bola quase não aparece mais. Faz dez minutos que ninguém sabe o placar. {R} gritou o seu nome pela segunda vez. {a} pisou na bola: “Só mais uma?”',
    'Jogaram no escuro, pelo barulho. Você fez um gol e só soube pelo grito {de a}. Em casa, a janta esperava com um prato virado em cima.',
    'Vocês riscaram o placar no muro: dois a dois. No dia seguinte teve dentista. Depois teve chuva. Depois teve outra coisa. Ninguém apagou o giz.',
    '{a} telefonou pra casa: “Posso?” Podia. O segundo tempo foi embaixo da mesa, com uma bola de guardanapo, e ninguém perguntou por que o arroz tremia.']);
K('mq_cimento', SR,
  ['A placa não fala de mão', 'O moço da obra foi almoçar e deixou o chão novo da praça liso, cinza, ainda mole. Tem uma tábua, um balde e uma placa: “Não pise”. A placa não fala nada de mão.',
    'Você apertou a mão e contou até dez. Ficou tudo: os dedos, as linhas, o curativo do polegar. Alguém gritou “ei!”, e você já estava na esquina.',
    'Você escreveu com um graveto, em letra de forma. O moço voltou, leu, disse “nome bonito” e passou a colher por cima.',
    'De perto, ele vai mudando de cor. Às quatro da tarde, você já entendia de cimento. Em casa, ninguém perguntou.']);
K('pt_lagarta', SR,
  ['Comeu o dever', 'Tem uma lagarta verde no seu caderno. Ela comeu o canto do dever de matemática, justo a conta que você não sabia fazer.',
    'Ela comeu alface por doze dias e depois se trancou. Num domingo de manhã saiu de lá uma borboleta laranja, toda amassada, e foi embora sem levar o pote.',
    ['Levar pro jardim e visitar todo dia', 'Você passava lá antes da escola. Numa quarta, ela não estava. Tinha uma casquinha vazia na folha. Você disse “boa viagem” pra casquinha.']]);
K('fa_mi_festa', SR,
  ['O apito de lembrancinha', (G, c) => `Na segunda-feira, a turma inteira chegou à escola com o mesmo apito de plástico. Era a lembrancinha da festa de ${c.f.n}. “A gente achou que você ia estar ${c.q}”, disseram, e apitaram.`,
    'Em casa, perguntaram por que você estava olhando preço de apito. Você disse que era pra um trabalho.',
    { b: 'Você convidou a turma, o porteiro e a professora. Vieram todos. Na hora do parabéns, deram o microfone pra outra pessoa, e você só assoprou as velas.' },
    { b: 'A folga teve cinco aulas, dez recreios e um bilhete da professora por conversa. Você pregou o bilhete na parede do quarto.' }]);

// ======================================================================
// 6 A 13 ANOS: ESCOLA, DATAS E FAMÍLIA
// ======================================================================
const acha = (r0, re) => { const m = re.exec(r0.t); return m ? m[1] : ''; }; // o valor que a cena sorteou, lido da resposta original
K('sc_salsicha', SR,
  ['A notícia vazou', 'Hoje a merenda é cachorro-quente. A notícia vazou na segunda aula, por um aluno que foi ao banheiro e voltou correndo.',
    { b: 'Na terceira vez, a tia olhou pra você, olhou pro prato e disse: “Última, criatura.” Pôs duas.', m: 'A quarta foi demais. Você soube na hora. A turma toda soube meia hora depois, na Educação Física.' },
    { b: 'Na fila, uma salsicha já valia cinco figurinhas e uma brilhante. Você vendeu na alta.', n: 'Você trocou o almoço por uma figurinha repetida. O outro mastigou na sua frente, sem pressa.' },
    { b: 'Você disse que o molho estava mais caprichado hoje. A tia escondeu uma salsicha embaixo do seu pão e piscou.', n: 'Ela agradeceu e contou que o molho é de lata. Mas que era bom ouvir.' }]);
K('sc_representante_1', SR,
  ['Quem quer?', 'A professora escreveu REPRESENTANTE no quadro e perguntou quem queria. A sala ficou tão quieta que dava pra ouvir a lâmpada. O cargo inclui a chave do armário do apagador.',
    { b: 'Você prometeu uma hora de recreio e ganhou com folga. A diretora já mandou chamar.', n: 'Você prometeu uma hora de recreio. Alguém perguntou como. Você teve dois votos, e um foi anulado.' },
    { b: 'Você apresentou três propostas: lixeira com tampa, ventilador que gire e o fim do dever de sexta. Passaram as duas primeiras. O cargo é seu.', n: 'O outro candidato prometeu festa. A professora elogiou muito a sua proposta do ventilador, e isso acabou de enterrar a campanha.' },
    { b: '{a} ganhou por um voto. Quiseram saber de quem tinha sido. Você olhou pro teto.', n: '{a} perdeu. Os cartazes ficaram tão bons que a turma que ganhou pediu emprestado.' }]);
K('k_celular_primeiro', SR,
  ['Já foi de um tio', 'Chegou o seu primeiro celular. Já foi de uma prima, de um tio e, pelo papel de parede, de alguém que gosta muito de trator. A tela tem uma rachadura bem em cima da hora.',
    (c, r0) => { const n = acha(r0, /ganhou (\d+) seguidores/); return n ? `${n} seguidores no primeiro dia. Metade é parente. Uma tia comentou “lindo demais” numa foto do seu tênis.` : null; },
    'Você chegou à fase 212. No boletim também teve novidade.',
    { m: 'Ele agora esquenta, toca sozinho e oferece colchão às três da manhã.', n: 'De trinta, dois eram jogos mesmo. Um é de estacionar carro. Você está ficando {bom|boa} nisso.' }]);
K('sc_zoologico', SR,
  ['Ele escolheu você', 'Quarenta e duas crianças, três professoras e um apito. No zoológico, a turma passou reto pelo leão, que dormia, e parou no macaco. Ele olhou todo mundo e escolheu você pra encarar.',
    { b: 'Você coçou a cabeça, ele coçou. Você cruzou os braços, ele cruzou. Aí ele bateu palma primeiro, e você bateu. Demorou pra entender quem estava imitando quem.', m: 'Ele assistiu até o fim, pensou e jogou uma casca de banana. Acertou a testa. Te chamaram de Bananinha até sexta.' },
    'Você agora sabe que a girafa dorme duas horas por dia, que a anta nada bem e que ninguém no ônibus aguenta mais ouvir.',
    { b: 'A lhama ajeitou o queixo, olhou pra câmera e esperou o clique. Na foto, quem saiu de olho fechado foi você.', n: 'Ela cuspiu no clique. Dá pra ver o cuspe no ar, com muita nitidez. A turma toda pediu cópia.' }]);
K('s2_gatofoto_1', SR,
  ['Atrás do bolo', () => `Chegaram as fotos do seu aniversário de ${B.age()} anos. Na do bolo, todo mundo olha pra vela. Em cima do muro, lá atrás, um gato frajola com uma mancha em forma de bigode olha pra câmera. Ninguém lembra dele.`,
    () => `“É da vizinhança”, decidiram. Só ${B.vovo('uma tia')} pediu pra ver de novo, de óculos, e devolveu a foto virada pra baixo.`,
    'A pasta “CASO BIGODE” já tem uma foto, um retrato falado e a lista de convidados. O palhaço foi riscado. O palhaço tinha álibi.',
    'Era só um gato. Você guardou a foto na gaveta, com a frente pra baixo, por nada.']);
K('sc_figurinhas_confisco', SR,
  ['Gaveta de baixo', 'Três mãos vermelhas e uma ida à enfermaria acabaram com o bafo. A diretora passou de sala em sala com uma caixa de sapato, e as suas figurinhas foram junto. Dizem que a caixa está na gaveta de baixo.',
    { b: 'Você saiu de lá com as suas e as de mais seis colegas. Na gaveta, reparou numa coisa: a diretora tinha separado as repetidas.', m: 'A porta abriu no meio da contagem. A diretora não gritou. Perguntou se você sabia organizar arquivo. Agora sabe.' },
    { b: 'Você propôs um campeonato, com regra e hora marcada. A diretora devolveu tudo, com uma condição: ela também joga.', n: '“No fim do ano”, disse ela. O ano mal tinha começado.' },
    (c, r0) => { const v = acha(r0, /semestre: (.+?)\. Primeiro/); return v ? `O seu banco guarda a figurinha dos outros e cobra uma bala por semana. Fechou o semestre com ${v} e uma cárie.` : 'O maior cliente sacou tudo na terça. Na quarta vieram os outros. Você pagou a última dívida com o próprio lanche.'; }]);
K('k_aniversario', SR,
  ['Lista de convidados', () => `Faltam dez dias pro seu aniversário de ${B.age()} anos. A lista já tem quarenta nomes, contando o moço da padaria e um cachorro. Falta decidir a festa.`,
    { b: 'Teve piscina de bolinhas, cama elástica e um tio que avisou: “No meu tempo eu dava mortal.” Ele deu. Ele está bem.', n: 'A cama elástica furou com três crianças e um tio em cima. O parabéns foi cantado em volta do buraco.' },
    { b: 'O bolo saiu torto, e o parabéns, em três tons. Você assoprou as velas duas vezes, porque na primeira ninguém tirou foto.' },
    (c, r0) => { const v = acha(r0, /ganhou (.+?) e passou/); return v ? `Toparam. Você ganhou ${v} e comemorou contando. De noite, apareceu um bolo que ninguém tinha pedido.` : 'Riram por dez minutos e foram comprar as velas. Teve festa do mesmo jeito.'; }]);
K('sc_queimada', SR,
  ['Só você e a linha', 'Queimada, na Educação Física. Foram saindo um por um, e agora do seu lado da quadra só tem você e uma linha no chão. Do outro lado são quatro. Um deles está escolhendo a bola com calma.',
    { b: 'Você desviou de cinco. A sexta parou no seu peito, e você abraçou por reflexo. Demorou pra entender que tinha ganhado.', n: 'Você desviou de três. A quarta fez “poc” na sua orelha. Aplaudiram o som.' },
    (c, r0) => (/sinal/.test(r0.t) ? 'Você amarrou, desamarrou e fez laço duplo. O sinal tocou no meio do laço. A turma considera vitória.' : 'O professor esperou. Os quatro esperaram. Quando você levantou, com dois laços perfeitos, vieram as quatro bolas.'),
    'A bola nem ia te acertar. Você deu um passo pro lado, pra ajudar. A água do bebedouro estava gelada. A turma, também.']);
K('k_dever_casa', SR,
  ['Cinco minutos', 'A professora disse “podem deixar em cima da mesa”, e a sala inteira pôs uma folha em cima da mesa. Você olhou pra sua mesa. É uma mesa muito limpa.',
    { b: 'Você fez em quatro minutos, no joelho, com uma letra que nem você lê. Ela leu.', n: 'Você entregou metade em branco. A outra metade era de outra matéria.' },
    (c, r0) => (/acreditou! /.test(r0.t) ? 'Ela perguntou se ele tinha passado bem depois. Você disse que sim. Ganhou mais um dia e um voto de melhoras.' : null),
    { m: 'Duas folhas iguais, com o mesmo erro em “excessão” e o mesmo pingo de suco. Zero pras duas.', n: 'Você copiou tudo, até a data de ontem. Só parou quando chegou no nome.' }]);
})();
