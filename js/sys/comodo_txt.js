/* BoboLife — a casa por dentro, os textos (4 de 5): catálogo de peças, o que cada objeto conta, bilhetes da geladeira, visitas e mudança.
   Catálogo: [id do desenho, nome, gosto, preço em reais de hoje, frase]. Gostos: v casa de vó · m moderninho · p praia · b brechó · x exagerado · k quarto de criança. */
'use strict';
(function () {
const B = window.B, T = B.sys.comodoTxt = {};
const g = (m, f) => B.g(m, f), gp = (p, m, f) => B.gp(p, m, f);

T.GOSTO = { v: ['Casa de vó', '🫖'], m: ['Moderninho', '◻️'], p: ['Praia', '🐚'], b: ['Brechó', '🕰️'], x: ['Exagerado', '👑'], k: ['Quarto de criança', '🧸'], n: ['Básico', '📦'] };
T.SLOT = { parede: ['Parede', '🎨'], sofa: ['Sofá', '🛋️'], cama: ['Cama', '🛏️'], tapete: ['Tapete', '🧶'], cortina: ['Cortina', '🪟'], luz: ['Luz', '💡'], planta: ['Planta', '🪴'], quadro: ['Quadros', '🖼️'], enfeite: ['Enfeites', '🐘'] };
const CAT = T.CAT = {
  parede: [
    ['d1', 'Creme de imobiliária', 'n', 260, 'A cor de quem ainda não decidiu.'],
    ['d3', 'Verde-água desmaiado', 'n', 260, 'Parece hospital até você pendurar alguma coisa.'],
    ['v1', 'Papel de parede de florzinha', 'v', 690, 'Cada flor vigia um canto da sala.'],
    ['v2', 'Verde-hortelã da cozinha da vó', 'v', 320, 'Dá vontade de comer bolo em pé.'],
    ['v3', 'Meia-parede de azulejo', 'v', 1450, 'Limpa com pano úmido e aguenta três gerações.'],
    ['m1', 'Cinza que o pintor jurou que era branco', 'm', 340, 'Ele também jurou que terminava na sexta.'],
    ['m2', 'Cimento queimado', 'm', 1200, 'Ninguém queimou nada. Pagaram mais caro pela cara de obra.'],
    ['m3', 'Azul-petróleo de quem fez terapia', 'm', 420, 'Escurece a sala e clareia as ideias.'],
    ['p1', 'Azul de pousada', 'p', 320, 'Dá para ouvir o ventilador de teto só de olhar.'],
    ['p2', 'Ripinha branca de casa de praia', 'p', 1350, 'Junta areia mesmo a seiscentos quilômetros do mar.'],
    ['p3', 'Pôr do sol em duas demãos', 'p', 380, 'A linha torta no meio é charme. Foi o que o pintor falou.'],
    ['b1', 'Tijolinho descascado', 'b', 980, 'Descascado de propósito, por um profissional.'],
    ['b2', 'Listrado de 1971', 'b', 540, 'Emagrece a sala e engorda quem olha.'],
    ['b3', 'Jornal velho, página por página', 'b', 180, 'Visita demorada acaba lendo o horóscopo de outro século.'],
    ['x1', 'Vinho com arabesco dourado', 'x', 1900, 'O boleto do condomínio se sente em casa.'],
    ['x2', 'Oncinha, do rodapé ao teto', 'x', 1500, 'A onça de verdade achou demais.'],
    ['x3', 'Selva completa, com tucano', 'x', 1700, 'O tucano não paga aluguel e opina.'],
    ['x4', 'Rosa com estrela amarela', 'x', 880, 'Dá para ver da rua, e da rua de trás.'],
    ['k1', 'Céu com nuvem', 'k', 420, 'Nunca chove. É o melhor céu da cidade.'],
    ['k2', 'Dinossauros míopes', 'k', 460, 'Nenhum deles viu o meteoro chegando.'],
    ['k3', 'Estrelas que brilham no escuro', 'k', 480, 'De noite, elas fazem o serviço todo.'],
    ['k4', 'Bolinha branca, à mão', 'k', 390, 'As de baixo estão ótimas. As de cima cansaram.']
  ],
  sofa: [
    ['d1', 'Sofá azul de promoção', 'n', 900, 'Última peça do mostruário. Já veio sentado.'],
    ['v1', 'Sofá com capa de crochê', 'v', 1900, 'A capa protege o sofá. Ninguém nunca viu o sofá.'],
    ['v2', 'Sofá florido que range', 'v', 1500, 'Avisa quando alguém levanta para ir embora.'],
    ['v3', 'Conjunto de palhinha', 'v', 3400, 'Deixa o desenho do assento em quem usa short.'],
    ['m1', 'Sofá retrátil cinza', 'm', 4800, 'Abre inteiro e fecha a sala.'],
    ['m2', 'Sofá italiano', 'm', 9800, 'De Italiano, no interior. O dono fez questão de carregar.'],
    ['m3', 'Três pufes e uma ideia', 'm', 890, 'Sentar é fácil. Levantar depende da idade.'],
    ['p1', 'Sofá de vime', 'p', 2600, 'Estala como fogueira a cada mudança de assunto.'],
    ['p2', 'Sofá de palete', 'p', 1100, 'Custou o preço de dois paletes e quarenta parafusos com nome.'],
    ['p3', 'Rede xadrez no lugar do sofá', 'p', 420, 'A visita escolhe: de pé ou para sempre.'],
    ['b1', 'Couro de escritório falido', 'b', 1700, 'Ainda dá um certo medo de ser demitido nele.'],
    ['b2', 'Sofá verde-abacate de 1974', 'b', 950, 'Já foi moda, já foi piada e já é moda de novo.'],
    ['b3', 'Banco de ônibus reformado', 'b', 780, 'Dá sinal, mas não para.'],
    ['x1', 'Sofá em formato de boca', 'x', 6400, 'Engole controle remoto, moeda e um primo por ano.'],
    ['x2', 'Divã de oncinha', 'x', 5200, 'Para receber visita deitando em cima do assunto.'],
    ['x3', 'Trono de resina', 'x', 7900, 'Veio com o dourado e com a postura.']
  ],
  cama: [
    ['d0', 'Azulzinho de magazine', 'n', 120, 'Jogo de quatro peças. A quarta já sumiu.'],
    ['v1', 'Colcha de retalhos', 'v', 420, 'Tem pedaço de um vestido que ninguém confessa de quem era.'],
    ['v2', 'Chenile rosa', 'v', 260, 'Deixa bolinhas na bochecha até o meio-dia.'],
    ['m1', 'Cinza sobre cinza', 'm', 480, 'Para dormir dentro de uma nuvem de chuva.'],
    ['m2', 'Linho amassado', 'm', 890, 'Já vem amassado. Esse serviço agora é cobrado.'],
    ['p1', 'Lençol de barquinho', 'p', 240, 'De madrugada, alguém sempre vira o barco.'],
    ['b1', 'Manta de avião', 'b', 60, 'Tem etiqueta da companhia. Não pergunte.'],
    ['b2', 'Cobertor de mudança', 'b', 45, 'Já dormiu em cima de geladeira, então sabe esquentar.'],
    ['x1', 'Cetim roxo', 'x', 620, 'Bonito. Você escorrega para fora por volta das três.'],
    ['x2', 'Oncinha de casal', 'x', 520, 'Combina com o divã e com nada mais.'],
    ['k1', 'Foguete', 'k', 180, 'Contagem regressiva para dormir: dez, nove, e lá se foi.'],
    ['k2', 'Dinossauro', 'k', 180, 'O do travesseiro é bonzinho. Os outros, depende do dia.'],
    ['k3', 'Unicórnio de óculos', 'k', 180, 'Lê antes de dormir e apaga a luz sozinho.'],
    ['time', 'Lençol do time do coração', 'b', 210, 'Em semana de derrota, dorme-se do avesso.']
  ],
  tapete: [
    ['v1', 'Tapete redondo de crochê', 'v', 260, 'Levou um inverno e duas novelas inteiras.'],
    ['v2', 'Persa de Itaquaquecetuba', 'v', 1800, 'O vendedor falava com sotaque só até o cartão passar.'],
    ['m1', 'Tapete de quatro cores e um manifesto', 'm', 1300, 'Veio com um texto explicando. O texto não ajudou.'],
    ['m2', 'Felpudo cor de areia', 'm', 980, 'Já engoliu um brinco, dois grampos e a paciência do aspirador.'],
    ['p1', 'Esteira de palha', 'p', 90, 'Solta fiapo na meia e verão no ar.'],
    ['p2', 'Listrado de barraca de praia', 'p', 210, 'Falta só o moço do queijo coalho.'],
    ['b1', 'Emenda de dezoito tapetes', 'b', 160, 'Cada quadrado veio de uma casa que acabou.'],
    ['b2', 'Tapete de boi (sintético, calma)', 'b', 740, 'O boi mandou dizer que nem conhece.'],
    ['x1', 'Zebra sintética', 'x', 860, 'Todo mundo desvia dela sem perceber.'],
    ['x2', 'Redondo de palácio', 'x', 2600, 'Pede para tirar o sapato só com o olhar.'],
    ['x3', 'Tapete voador, sem garantia de voo', 'x', 1900, 'Fica uns centímetros acima do chão. A loja chama de efeito.'],
    ['k1', 'Pista de carrinho', 'k', 140, 'Tem duas rotatórias, um lago e trânsito às seis.'],
    ['k2', 'Nuvem que cochila', 'k', 170, 'Está sempre de olho fechado. Pise baixo.'],
    ['time', 'Tapete do time do coração', 'b', 190, 'Dia de clássico, ninguém pisa no escudo.']
  ],
  cortina: [
    ['d0', 'Cortina bege de fábrica', 'n', 120, 'Existe. É o melhor que se pode dizer.'],
    ['v1', 'Renda branca com babado', 'v', 310, 'Quem passa na rua vê tudo, mas vê bonito.'],
    ['v2', 'Florida com bandô', 'v', 380, 'O bandô não serve para nada desde 1958 e segue firme.'],
    ['m1', 'Persiana', 'm', 420, 'Uma das cordinhas sobe. A outra é um mistério.'],
    ['m2', 'Linho até o chão', 'm', 1100, 'Três dedos a mais, para varrer enquanto venta.'],
    ['p1', 'Véu que voa', 'p', 240, 'Qualquer ventinho vira final de novela.'],
    ['p2', 'Conchinhas penduradas', 'p', 130, 'Faz barulho de mar e de porta de quitanda.'],
    ['b1', 'Miçanga', 'b', 95, 'Impossível passar por ela com dignidade.'],
    ['b2', 'Lençol com tachinha', 'b', 20, 'Provisória desde sempre.'],
    ['x1', 'Veludo de teatro', 'x', 2700, 'Abra devagar. A rua merece um espetáculo.'],
    ['x2', 'Oncinha até a janela', 'x', 720, 'O sol entra desconfiado.'],
    ['x3', 'Arco-íris em tiras', 'x', 260, 'Cada tira tem opinião própria sobre o vento.'],
    ['k1', 'Foguetes', 'k', 150, 'Decolam toda manhã quando alguém abre.'],
    ['k2', 'Listrinha de circo', 'k', 150, 'Respeitável público: a hora de acordar.']
  ],
  luz: [
    ['d0', 'Abajur de pé de sempre', 'n', 190, 'Todo mundo já teve um. Muitos são este.'],
    ['v1', 'Abajur de franja', 'v', 240, 'A franja balança quando passa caminhão.'],
    ['v2', 'Lustre de pingente', 'v', 890, 'Limpar demora uma tarde e uma escada.'],
    ['m1', 'Luminária em arco', 'm', 760, 'Já deu um galo em toda visita com mais de um metro e oitenta.'],
    ['m2', 'Três lâmpadas de filamento', 'm', 540, 'Iluminam pouco e custam por isso.'],
    ['p1', 'Abajur de corda', 'p', 260, 'O nó é de marinheiro. O marinheiro é de escritório.'],
    ['p2', 'Lanterna de vela gigante', 'p', 310, 'Clima de pousada, cheiro de queda de energia.'],
    ['b1', 'Luminária de lava', 'b', 210, 'Tem gente que entrou nos anos setenta por ela e não voltou.'],
    ['b2', 'Abajur de garrafão', 'b', 120, 'O garrafão era de cinco litros. Ninguém lembra de esvaziar.'],
    ['b3', 'Semáforo', 'b', 450, 'Tem nota fiscal. Está emoldurada, por precaução.'],
    ['x1', 'Candelabro de novela', 'x', 3900, 'Acende e alguém revela que é herdeiro.'],
    ['x2', 'Flamingo de neon', 'x', 680, 'Os vizinhos acham que é farmácia.'],
    ['x3', 'Globo de discoteca', 'x', 340, 'A faxina de sábado nunca mais foi a mesma.'],
    ['k1', 'Lua de tomada', 'k', 85, 'Tem as fases todas: ligada e desligada.'],
    ['k2', 'Cogumelo que acende', 'k', 90, 'Espanta monstro. Funciona até uns quarenta anos.']
  ],
  planta: [
    ['d0', 'Planta que veio sem nome', 'n', 40, 'O moço da feira também não sabia.'],
    ['v1', 'Samambaia', 'v', 70, 'Começa na parede e termina na família.'],
    ['v2', 'Violeta e espada-de-são-jorge', 'v', 65, 'Uma enfeita, a outra resolve o olho gordo.'],
    ['v3', 'Comigo-ninguém-pode', 'v', 55, 'E ninguém nunca pôde mesmo.'],
    ['m1', 'Costela-de-adão', 'm', 180, 'Aparece em toda foto de quem mudou de vida.'],
    ['m2', 'Suculentas para quem esquece', 'm', 60, 'Morrem do mesmo jeito, mas com calma.'],
    ['p1', 'Coqueirinho', 'p', 150, 'Dá coco nunca. Dá saudade sempre.'],
    ['p2', 'Bromélia', 'p', 75, 'Guarda água, mosquito e mágoa.'],
    ['b1', 'Jiboia no garrafão', 'b', 30, 'Uma muda de uma muda de uma muda da vizinha.'],
    ['b2', 'Cacto na lata de ervilha', 'b', 15, 'A lata é mais velha que o cacto.'],
    ['x1', 'Orquídea que exige cuidados', 'x', 220, 'Floriu uma vez. Ela lembra você disso.'],
    ['x2', 'Palmeira de plástico com pisca', 'x', 190, 'Única planta da casa que nunca morreu.'],
    ['x3', 'Carnívora chamada Cleide', 'x', 380, 'Come mosca, meia e propaganda de pizzaria.'],
    ['k1', 'Feijão no algodão', 'k', 3, 'Trabalho de ciências. Nota oito, com louvor da mãe.']
  ],
  quadro: [
    ['v1', 'Paisagem com ovelha', 'v', 120, 'A ovelha parece saber de alguma coisa.'],
    ['v2', 'Prato de parede', 'v', 60, 'Prato que nunca viu comida e se acha.'],
    ['v3', 'Lar Doce Lar em ponto-cruz', 'v', 45, 'Do outro lado tem um nó do tamanho de um grão-de-bico.'],
    ['v4', 'Retrato de um tio-avô de alguém', 'v', 35, 'Não é da família. Todo mundo diz que tem o nariz.'],
    ['m1', 'Três círculos', 'm', 900, 'O preço foi por círculo. Você quase levou só dois.'],
    ['m2', 'Respira, ou não', 'm', 70, 'Conselho com espaço para o livre-arbítrio.'],
    ['m3', 'Mapa-múndi com um país a mais', 'm', 160, 'Erro da gráfica. Tem gente que já pesquisou passagem.'],
    ['p1', 'Placa Praia a 600 km', 'p', 50, 'A seta aponta para a geladeira.'],
    ['p2', 'Peixe que canta', 'p', 130, 'Canta quando passa alguém. De madrugada, canta por conta própria.'],
    ['b1', 'Cartaz de circo', 'b', 80, 'O circo foi embora em 1983 e esqueceu o cartaz.'],
    ['b2', 'Cachorro no pôr do sol', 'b', 30, 'O pintor fazia retrato de cachorro ou pôr do sol. Aqui teve promoção.'],
    ['x1', 'Seu retrato a óleo, com coroa', 'x', 2800, 'O artista pediu para você parecer importante. Vocês fizeram o possível.'],
    ['x2', 'Leão de óculos', 'x', 260, 'Rei da selva, grau e meio em cada olho.'],
    ['k1', 'Quadrinho de dinossauro', 'k', 40, 'Ele está dando tchau. Ninguém contou a ele.']
  ],
  enfeite: [
    ['v1', 'Elefantinhos de bunda para a porta', 'v', 45, 'Dá sorte. A bunda é obrigatória.'],
    ['v2', 'Galinha-d\u2019angola de louça', 'v', 55, 'Botou zero ovos e muito respeito.'],
    ['v3', 'Bule que ninguém pode usar', 'v', 90, 'É das visitas. Das outras visitas.'],
    ['v4', 'Santinha de gruta que acende', 'v', 60, 'Muda de cor quando vai chover, e quando não vai.'],
    ['m1', 'Três livros que ninguém leu', 'm', 210, 'Comprados por centímetro de lombada.'],
    ['m2', 'Vela de figo com alguma coisa', 'm', 140, 'Ninguém acende porque foi cara.'],
    ['m3', 'Escultura que pode ser um pato', 'm', 390, 'Também pode ser saudade, segundo a vendedora.'],
    ['p1', 'Concha que faz barulho de mar', 'p', 25, 'Também faz barulho de rodoviária, dependendo da orelha.'],
    ['p2', 'Navio na garrafa', 'p', 120, 'Todo mundo pergunta como entrou. Ninguém pergunta se quer sair.'],
    ['b1', 'Gramofone', 'b', 640, 'Toca um disco só, e o disco é de valsa.'],
    ['b2', 'Palhaço de feira', 'b', 35, 'Os olhos seguem você. De costas também.'],
    ['b3', 'Rádio que só pega uma estação', 'b', 70, 'E nela é sempre domingo.'],
    ['x1', 'Onça de cerâmica em tamanho quase real', 'x', 1100, 'O entregador pediu para assinar de longe.'],
    ['x2', 'Anão de jardim, dentro de casa', 'x', 80, 'Ganhou a promoção em segredo. O jardim não sabe.'],
    ['x3', 'Busto grego de óculos escuros', 'x', 260, 'Sem braço, sem pressa.'],
    ['x4', 'Coroa de neon', 'x', 420, 'Autoestima ligada na tomada.'],
    ['k1', 'Urso de um olho só', 'k', 50, 'O outro olho está em missão.'],
    ['k2', 'Dinossauro de guarda', 'k', 40, 'Protege o quarto de qualquer coisa que tenha mais de 65 milhões de anos.'],
    ['k3', 'Cubo mágico quase pronto', 'k', 30, 'Falta uma cor. Falta desde sempre.']
  ]
};
// índice rápido: T.peca('sofa', 'v1') → { id, n, g, p, d }
const IDX = {}; for (const s in CAT) for (const [id, n, gs, p, d] of CAT[s]) IDX[s + ':' + id] = { slot: s, id, n, g: gs, p, d };
const BASE = { sofa: 'Sofá que já estava aqui', cama: 'Roupa de cama de sempre', tapete: 'Tapete de todo dia', cortina: 'Cortina que veio com a casa', luz: 'Abajur de sempre', planta: 'Planta sem nome', parede: 'Parede' };
const PAR0 = { d2: ['Rosa-antigo do morador anterior', 'Ele não deixou o telefone.'], d4: ['Branco que já foi branco', 'Em algum lugar entre pérola e gordura.'], pedra: ['Pedra de castelo', 'Fria em julho, fria em janeiro.'], madeira: ['Tábua de sítio', 'Tem um nó que parece um tio seu.'], palacio: ['Seda de palácio', 'O funcionário que limpa isso tem um funcionário.'], cela: ['Tinta de repartição', 'Duas cores e nenhuma escolha.'] };
T.peca = (s, id) => IDX[s + ':' + id] || (s === 'parede' && PAR0[id] ? { slot: s, id, n: PAR0[id][0], g: 'n', p: 0, d: PAR0[id][1], veio: 1 } : { slot: s, id, n: BASE[s] || 'Peça', g: 'n', p: 0, d: 'Veio com a casa. Ninguém reclamou.', veio: 1 });
T.total = Object.values(CAT).reduce((a, l) => a + l.length, 0);

// ======================================================================
// O TEMPO NAS PEÇAS
// ======================================================================
T.velho = { // [idade mínima, frases]
  sofa: [[25, ['Tem {a} e já faz parte da estrutura da casa.', '{A}. A mola do meio decorou o seu peso.']], [14, ['{A} de uso. Afundou no lugar de sempre.', 'Tem {a} e um buraco com o formato da família.']], [6, ['Está com {a} e com o seu cheiro.', '{A}. Ainda aguenta visita sentada na ponta.']]],
  cama: [[12, ['{A} de lavagem. Dá para ver o outro lado.', 'Tem {a} e nunca esteve tão macia.']], [5, ['{A}. Já perdeu um elástico e uma fronha.']]],
  tapete: [[15, ['{A} de pisada. O desenho mora mais na memória.', 'Em {a}, ninguém levantou para ver embaixo.']], [6, ['{A}. Uma das pontas aprendeu a dar rasteira.']]],
  cortina: [[12, ['O sol comeu a cor em {a}.', '{A}, lavada uma vez, com solenidade.']], [5, ['{A}. Já serviu de guardanapo para uma criança.']]],
  luz: [[15, ['{A} e ainda acende, depois de um tapinha.']], [6, ['{A}. A lâmpada foi trocada três vezes, uma por adulto.']]],
  planta: [[20, ['Tem {a}. Já é mais velha que alguns casamentos da família.']], [8, ['Está com {a} e não cabe mais no canto dela.', '{A}. Conversa com ela é monólogo, mas funciona.']], [3, ['{A} de água quando dá. Ela entende.']]],
  parede: [[14, ['{A} desde a última demão. Atrás do quadro, a cor ainda é outra.']], [6, ['{A}. Tem marca de dedo perto do interruptor.']]],
  quadro: [[15, ['Há {a} na mesma parede. Se tirar, fica o fantasma dele.']], [6, ['Há {a} aí, sempre um dedo torto.']]],
  enfeite: [[15, ['Há {a} juntando pó com dignidade.']], [6, ['Tem {a} e uma lascada que ninguém assumiu.']]]
};
T.estrago = {
  g1: ['Já tem um risquinho de unha no braço.', 'O gato começou a trabalhar no lado direito.'],
  g2: ['O gato abriu o braço e encontrou a espuma.', 'Metade do braço virou fiapo. O autor dorme em cima.'],
  g3: ['O gato terminou o sofá. Restou um banco com lembranças.', 'Tem mais espuma no chão que no sofá. O gato aprova o resultado.'],
  c: ['O cachorro roeu a ponta na fase dos dentes.', 'Falta um pedaço. O cachorro sabe onde está, e não vai devolver.'],
  s: ['A mancha é de suco de uva. Tem data, hora e suspeito.', 'Mancha de uva. Lavar só espalhou o assunto.'],
  m: ['Morreu. Continua na sala por respeito.', 'Secou inteira. Ainda assim, alguém regou ontem.'],
  r: ['O remendo segura bem e aparece melhor ainda.', 'Remendo laranja. Ficou com cara de decisão.']
};

// ======================================================================
// O QUE OS OBJETOS CONTAM — funções recebem um objeto com os dados da vida
// ======================================================================
T.OB = {
  bcf: [o => o.t], // da feira (feira.js)
  casal: [o => `${o.d}: você e ${o.n}. O bolo da foto era de isopor, o choro não.`, o => `Casamento com ${o.n}, em ${o.y}. Alguém piscou, e a família escolheu esta mesmo assim.`, o => `Você e ${o.n} em ${o.y}. O fotógrafo pediu naturalidade, e foi isso que saiu.`, o => `O dia do casamento com ${o.n}. Atrás de vocês, um tio já procurava o buffet.`],
  casalv: [o => `Você e ${o.n}, em ${o.y}. A foto continua na parede, e você continua dando bom-dia.`, o => `${o.n} no dia do casamento. Todo ano você limpa este vidro com mais cuidado que os outros.`],
  bodas: [o => `As bodas com ${o.n}. A moldura é nova, os dois não.`, o => `${o.y}, as bodas. ${o.n} segura a sua mão como quem confere se está tudo aí.`],
  marca: [o => `Aqui ficava a foto do casamento com ${o.n}. A parede desbotou em volta e guardou o lugar.`, o => `Um retângulo mais claro, um prego e nenhum comentário. Era a foto com ${o.n}.`],
  filho: [o => `Aos ${o.a}. O sorriso é de quem tinha acabado de quebrar alguma coisa.`, o => `Pequen${o.o}, no dia em que não quis cortar o cabelo.`, o => `Aos ${o.a}. O dente da frente estava em viagem.`, o => `Aos ${o.a}. Foram quarenta fotos até esta.`, o => `Aos ${o.a}, na única vez em que ficou parad${o.o}.`],
  pais: [o => `${o.R}. A foto que mais escuta a sua vida.`, o => `${o.R}. Ficou melhor aqui do que em qualquer documento.`, o => `${o.R}. Você ainda ajeita o porta-retrato quando mente para alguém.`],
  sapatinho: [o => `O primeiro sapatinho de ${o.n}. Cabe um dedo. Já não cabe a lembrança.`, o => `Sapatinho de ${o.n}, usado duas vezes. Bebê não anda, mas ganha sapato.`],
  diploma: [o => `Turma de ${o.y}. O papel é grosso para compensar.`, o => `Turma de ${o.y}. A moldura custou mais que a formatura.`, o => 'A família pede para mostrar às visitas. A visita finge que lê.', o => `É de ${o.y}. O selo vermelho impressiona até quem sabe ler.`],
  escola: [o => `É de ${o.y}, o primeiro papel que alguém emoldurou para você.`, o => `Turma de ${o.y}. A assinatura da diretora parece um eletrocardiograma.`, o => 'No verso tem um chiclete histórico.'],
  taca: [o => `É de ${o.y}. Já serviu de vaso, de porta-chave e de prova.`, o => `Por dentro tem um clipe e uma bala de ${o.y}.`, o => 'Você limpa quando vem visita e aponta sem querer.', o => `Desde ${o.y}, ninguém passa por ela sem ouvir a história.`],
  medalha: [o => `De ${o.y}. Pesa menos do que pesou.`, o => 'É de chocolate? Não. Alguém já conferiu, e tem a marca do dente.', o => `De ${o.y}. A fita desbotou, a pose não.`],
  bola: [o => `De ${o.y}. É pesada, e o pescoço da casa inteira virou para ela.`, o => `De ${o.y}. O gato foi avisado.`],
  mundo: [o => `${o.y}. É réplica: a de verdade eles pediram de volta com educação.`, o => `Você ergueu a original em ${o.y}. Esta aqui a sua família ergue aos domingos.`],
  camisa: [o => `Do ${o.n}. Emoldurada sem lavar, por superstição.`, o => `Do ${o.n}. Tem uma mancha de grama que vale mais que a moldura.`],
  disco: [o => `De ${o.y}. O disco na moldura não toca. Já tentaram.`, o => `Saiu em ${o.y} e ainda sai pela janela do vizinho.`, o => `De ${o.y}. A família sabe a letra toda, menos a segunda parte.`],
  mic: [o => 'O do primeiro show. Ainda tem o seu susto dentro.', o => 'Aposentado. A família usa em karaokê e em discussão.'],
  cartaz: [o => `De ${o.y}. ${o.p ? 'Você era ' + o.p + '.' : 'O seu nome está ali embaixo, com letra honesta.'}`, o => 'Você passa por ele de roupão e se cumprimenta.', o => `De ${o.y}. No canto, a marca do dedo de quem pediu autógrafo.`],
  banda: [o => 'A banda acabou. O pôster não soube.', o => 'Você não perdeu um show deles. Foram dois shows.', o => 'A fita das pontas já levou um pedaço da parede.', o => 'O baterista olha para um lado, os outros para outro. Era o conceito.'],
  bobo: [o => `De ${o.y}. No discurso, você agradeceu a todo mundo, menos a quem está no sofá agora.`, o => 'Tem sininho, e o sininho funciona.'],
  placa: [o => `De ${o.y}. Chegou pelo correio, amassada numa ponta.`, o => 'Para gravar, ela vai para trás de você. Para viver, fica aqui.'],
  faixa: [o => `De ${o.y}. A faixa pinicava, por isso esse queixo.`, o => 'A luz do estúdio era melhor que a da economia.'],
  santinho: [o => 'Imprimiram duzentos mil. Este é o que sobrou limpo.', o => 'O sorriso foi aprovado por uma comissão.'],
  busto: [o => o.nz ? 'Até o nariz é igual, já lustrado de tanto passarem a mão.' : 'A cópia tem melhor acabamento que a original, e menos opinião em volta.', o => 'A grande tem pombo. Esta tem pano.'],
  olimp: [o => `Olimpíadas ${o.l}, ${o.y}. Já foi mordida por todas as crianças da família, para conferir.`, o => `Olimpíadas ${o.l}. Pesa meio quilo e todas as manhãs de quatro anos.`, o => `De ${o.y}. Você passa pano nela antes de passar na mesa.`],
  faixap: [o => 'Anos para chegar nela, dez segundos para amarrar.', o => 'Está dobrada do jeito certo. Não pergunte em qual tentativa.'],
  lenda: [o => `${o.C}. Você parou de explicar.`, o => `${o.C}. Fica na redoma, por via das dúvidas.`, o => `${o.C}. A visita pergunta, e você olha para a janela.`],
  caramelo: [o => 'Dormia na sua porta e não devia nada a ninguém.', o => 'O único vizinho que nunca reclamou do barulho.'],
  samba: [o => `Título de ${o.y}. A parede foi limpa duas vezes. A purpurina ficou.`, o => `${o.y}. Você ainda sabe o samba inteiro e canta para quem não pediu.`],
  nota1: [o => `O primeiro dinheiro que ${o.n} viu. Já pediram emprestado para dar troco.`, o => `Entrou no caixa de ${o.n} em ${o.y} e nunca saiu da moldura.`],
  medmil: [o => `Do tempo de farda, ${o.y}. Você sabe contar a história em dois minutos ou em duas horas.`, o => 'Polida aos domingos, por hábito e por ordem de ninguém.'],
  bilhete: [o => 'O premiado, que passou pela máquina de lavar. Ainda dá para ler o número quatro.', o => 'Lavado, centrifugado e emoldurado. É a obra mais cara da casa.'],
  fossil: [o => 'O museu ficou com o resto e mandou um cartão.', o => 'Tem uns cem milhões de anos e já caiu da estante duas vezes.'],
  cartola: [o => 'De vez em quando sai um lenço sozinho.', o => 'Não coloque a mão. Já avisaram.'],
  capsula: [o => `De ${o.y}. Está fechada, e todo mundo já sabe o que tem dentro.`, o => `Lacrada em ${o.y}. Faz um barulhinho se sacudir.`],
  garrafa: [o => 'Ninguém abre, por amor e por medo.', o => 'O rótulo está torto porque foi você que colou.'],
  chef: [o => 'Aumenta a pressão de quem vai fritar um ovo.', o => 'É o da final. Ainda cheira a cebola e a glória.'],
  olho: [o => 'Ele pisca quando alguém fala mal na sala.', o => 'Ganhou por ficar noventa dias numa casa. Hoje, você mal fica no sofá.'],
  coroa: [o => 'A de cerimônia fica no cofre e tem agenda própria.', o => 'Entre os livros, como quem não quer nada. Dá trabalho de explicar para o encanador.'],
  patch: [o => `De ${o.y}. Foi e voltou, como você.`, o => 'As crianças da rua pedem para tocar com um dedo só.'],
  capacete: [o => 'Já serviu de aquário num churrasco, por quinze minutos.', o => 'Por dentro, ainda tem embaçado do seu nervoso.'],
  marte: [o => 'Oficialmente, ela não está aqui.', o => 'Pesa pouco e vale todas as conversas da família.'],
  cortica: [o => `Caso “${o.n}”, com o barbante no lugar. Você resolveu. O barbante não acredita.`, o => `“${o.n}”: resolvido. O quadro ficou, para a hipótese de o caso voltar.`],
  lupa: [o => 'Hoje procura mais lente de contato que suspeito.', o => 'Mostrou muita digital e uma quantidade constrangedora de farelo.'],
  colher: [o => 'Cavou um túnel e nunca mais mexeu café.', o => 'Tem ficha na polícia.'],
  maleta: [o => `De ${o.y}. Você sabe o que tem dentro. As visitas também acham que sabem.`],
  figu: [o => 'Falta sempre a mesma.', o => 'Com você dentro. Você tem quatro repetidas de si.'],
  oculosx: [o => 'Do serviço. Que serviço? Pois é.'],
  livrop: [o => `O exemplar da casa está autografado para você mesm${B.o ? B.o() : 'o'}.`, o => 'Seis pessoas da família dizem que leram. Duas acertam o final.'],
  viagem: [o => `${o.y}. Você jura que a foto não faz justiça, e então mostra outras noventa.`, o => `${o.y}. No fundo, um desconhecido que hoje é quase da família.`, o => `${o.y}. O chinelo arrebentou uma hora depois.`, o => `${o.y}. Alguém pediu para você chegar um pouco para trás. Faltou pouco.`],
  mini: [o => `${o.n}, ${o.y}. Fabricada bem longe dali.`, o => `${o.n}, ${o.y}. Ganhou do ímã por pontos.`],
  para: [o => `${o.y}. A boca aberta é de vento e de arrependimento.`, o => `${o.y}. O instrutor também está de olho fechado.`],
  pipa: [o => 'A mais alta do bairro. Aposentada invicta.', o => `De ${o.y}. Lá de cima dava para ver a sua mãe chamando.`],
  turma: [o => `${o.y}. Levou onze tentativas, e em todas alguém estava mastigando.`, o => `${o.y}. Faltou um primo. Era ele quem tirava a foto.`],
  retrato: [o => 'Os olhos acompanham quem deve dinheiro.', o => 'Encomendado num ano bom. Você ficou com um ar de quem lê contratos.'],
  urna: [o => `Mora aqui desde ${o.y}. Ainda é quem primeiro ouve que você chegou.`, o => 'As cinzas e, atrás, a coleira dobrada.', o => `${o.a} de companhia e nenhum segredo contado.`, o => `Ninguém senta no canto que era ${o.g === 'f' ? 'dela' : 'dele'}. Nem precisou combinar.`],
  violao0: [o => 'Sabe três acordes, e um deles está errado.', o => 'Tem teia, tem uma palheta dentro e tem um plano para janeiro.', o => 'Você afinou uma vez, por vídeo. O vídeo tinha onze minutos.'],
  violao: [o => 'A madeira escureceu no lugar da mão.', o => 'Afinado. Toda visita pede para tocar e desafina.'],
  teclado: [o => 'À noite, com fone, você enche um estádio.'],
  bateria: [o => 'O síndico sabe o seu nome completo.'],
  robo: [o => o.h < 0 ? 'Está de mal com alguém nesta sala.' : 'Já passou o pano. Agora passa vergonha.', o => `Está na casa há ${o.a}. Tem mais bateria que assunto.`],
  cadeira: [o => 'Não senta ninguém desde que chegou. Guarda metade do seu armário.', o => 'Já separa por cheiro.'],
  obra: [o => 'O pedreiro foi buscar uma peça.', o => 'Escada, balde e a promessa de sexta-feira.'],
  pote: [o => `Feito com fruta do ${o.n ? (/^s[ií]tio/i.test(o.n) ? o.n : 'sítio ' + o.n) : 'sítio'}. Tem data na tampa e briga na hora de abrir.`],
  quitado: [o => `De ${o.y}. Você emoldurou e jantou olhando para ele.`],
  casinha: [o => `A família morou ali até ${o.y}. Quem comprou pintou de outra cor.`, o => 'Num quadrinho. Você ainda sabe qual degrau rangia.'],
  flamula: [o => 'Pendurada na vitória, mantida por teimosia.', o => 'A parede é sua, a tristeza é de todos.', o => 'Vira de costas em dia de pênalti.'],
  arte: [o => 'O sorriso torto é original. O preço também.', o => 'Todo mundo inclina a cabeça para olhar. É assim que se vê arte, e torcicolo.'],
  nft: [o => 'Impresso em casa. Agora existe, e vale um pouco mais por isso.'],
  brinq: [o => 'A peça que falta está na sola do seu pé.', o => `${o.n} deixou montada uma cidade. Ninguém pode mexer até domingo.`],
  berco: [o => `O berço de ${o.n}. De dia, serve de cesto. De noite, também.`],
  bolaf: [o => 'Está proibida dentro de casa desde o abajur anterior.', o => 'Sabe onde fica cada vaso.'],
  mural: [o => 'Uma exposição permanente. A assinatura tem o S ao contrário.', o => 'Num deles, você tem sete dedos e está feliz.'],
  muralp: [o => 'Os desenhos que chegaram pelo correio. A fita já foi trocada muitas vezes.'],
  des: [o => `Desenho de ${o.n}, aos ${o.a}. A pessoa de cabelo verde é você.`, o => `${o.n} desenhou a família. O cachorro saiu maior que a casa, o que é justo.`, o => `Obra de ${o.n}, ${o.a}. A geladeira é o museu mais visitado da cidade.`, o => `${o.n} explicou o desenho por vinte minutos. É um cavalo.`],
  meudes: [o => 'Um desenho seu. A casa tem sol, chaminé e um gato do tamanho da casa.', o => 'O seu desenho, com o nome assinado ao contrário. Está na altura dos olhos dos adultos.', o => 'Você desenhou a família. Quem ganhou mais dedos foi quem estava de castigo.'],
  ima: [o => `De ${o.n}. Segura a lembrança e a conta de luz.`],
  bol: [o => 'O ímã é forte para ele não fugir.', o => 'Vence quando você estiver rindo.'],
  relicario: [o => o.s],
  herdado: [o => `Era de ${o.de}. ${o.s}`],
  andador: [o => 'Tem cestinha e faz curva melhor que muito carro.'],
  mala: [o => 'A mala nunca é desfeita até o fim. No fundo, há sempre um xampu de hotel.'],
  aquario: [o => `${o.n} deu três voltas e já esqueceu que você está aí. Oi de novo.`],
  gaiola: [o => `${o.n} aprendeu uma frase. Não é uma frase que se diga para visita.`],
  bici: [o => 'Tem mais quilômetros de corredor que de rua.', o => 'Está ali só até alguém achar lugar melhor. Faz tempo.'],
  caderno: [o => 'Com cartas que você não mandou. As que mandou voltaram com resposta.'],
  livroc: [o => 'Faltam as três últimas páginas. Existem cinco versões do final.'],
  noticia: [o => 'O recorte do jornal. Saiu você, saiu o crime, e saiu a sua pior foto.'],
  carta: [o => 'Colada com pasta de dente. Não cai nem com reza.', o => 'A ponta gastou de tanto você tirar para olhar de perto.'],
  bis: [o => `${o.n}. Quando perguntam o parentesco, você respira fundo e desenha.`]
};
// ---------- partes fixas do cômodo ----------
T.FIXO = {
  janela: { cid: ['A cidade inteira devendo alguma coisa a alguém.', 'Vista para trinta e duas janelas. Uma delas também está olhando.', 'Dá para ver um pedaço do rio, se o rio colaborar.'], mar: ['O mar. Chegou antes e não paga condomínio.', 'Vista para o mar. A maresia já comeu duas televisões por ela.'], roca: ['O morro, a casinha e o cachorro que late às quatro.', 'Tudo verde. Dá até para ouvir o verde.'], neve: ['Neve. Bonita até a hora de sair para comprar pão.', 'Lá fora faz menos seis. Aqui dentro faz café.'], jard: ['O jardim. A roseira tem dono, e o dono é o cachorro do vizinho.', 'O banco do jardim já ouviu muita coisa.'], quin: ['O quintal, a mangueira e a roupa que alguém devia ter recolhido.', 'O varal do vizinho. Vocês já sabem demais um do outro.'], muro: ['O muro. Do outro lado, dizem, é terça-feira.'], orbita: ['O planeta. Lá embaixo, alguém está procurando a chave do carro.', 'Cento e tantas voltas depois, continua redondo.'], marte: ['Marte. Tudo laranja, tudo quieto e nenhuma padaria.', 'O pôr do sol aqui é azul. Ninguém acredita no telefone.'], lua: ['A Terra, pequena o bastante para caber na mágoa.'] },
  tv: ['Está passando a mesma reprise. Você chora na mesma parte.', 'Tem cento e vinte canais e um controle sem pilha.', 'A TV fica ligada para fazer companhia aos móveis.', 'Ninguém está vendo, mas ai de quem desligar.'],
  pc: ['O computador do quarto. O histórico foi apagado às pressas.', 'Trabalho da escola aberto. Atrás dele, um jogo pausado.', 'A tela pede para atualizar desde o ano passado.'],
  lareira: ['A lareira foi usada uma vez, para uma foto.', 'Lareira de verdade, num país de trinta e oito graus.', 'Alguém sempre quer assar um queijo aí.'],
  chinelos: ['Dá para saber quem está em casa pelos chinelos.', 'O par da ponta é de quem disse que já volta.', 'Os chinelos conversam na porta enquanto vocês dormem.'],
  chinelom: o => `Os chinelos de ${o.n} continuam na porta. Ninguém teve coragem, e ninguém pretende ter.`,
  marcas: o => `As alturas de ${o.n} no batente. O último risco foi na ponta do pé.`,
  marcas2: o => `Cada cor é uma criança: ${o.n}. Já houve denúncia de meia grossa.`,
  regua: ['A girafa mede. Você jura que cresceu desde ontem.', 'Um risco por aniversário. O deste ano foi na ponta do pé.'],
  cama: ['Arrumada, de um certo ponto de vista.', 'Tem uma meia aí embaixo que já pertence à história.'],
  camap: ['A cama de baixo. É a melhor, dizem os que já caíram da de cima.'],
  camas: ['Colchão no chão. As coisas ainda estão nas caixas, por superstição.'],
  riscos: o => `${o.n} ${o.n === 1 ? 'risco' : 'riscos'}, um por ano. Você parou de contar e a parede continuou.`,
  painel: ['O botão diz para não apertar. Todo dia vocês dois se encaram.', 'Uma dessas luzes devia estar apagada. Ninguém lembra qual.'],
  camae: ['O saco de dormir fica preso na parede. Aqui, deitar é opinião.'],
  fantasma: o => `${o.n} só aparece à noite. De dia, manda no termostato.`,
  rabisco: o => `Giz de cera na parede, por ${o.n}. É a família, ou um acidente de ônibus.`,
  rabiscom: o => `O rabisco de ${o.n}, agora com moldura. Mudou de travessura para acervo.`
};
T.PET = [p => `${p.first}. Dono do sofá, com firma reconhecida.`, p => `${p.first} está nesse lugar porque é o único onde não pode.`, p => `${p.first} ouviu o próprio nome e decidiu que não era com ele.`, p => `${p.first}, ${B.anos(p.age)}. Metade da bagunça e nenhuma culpa.`];
T.PETF = [p => `${p.first}. Dona do sofá, com firma reconhecida.`, p => `${p.first} está nesse lugar porque é o único onde não pode.`, p => `${p.first} ouviu o próprio nome e decidiu que não era com ela.`, p => `${p.first}, ${B.anos(p.age)}. Metade da bagunça e nenhuma culpa.`];

// ======================================================================
// BILHETE NA GELADEIRA: de quem mora com você, um por ano
// ======================================================================
T.BILHETE = {
  mae: ['Tem feijão na panela. Não é para comer da panela.', 'Se esquentar, tampa. Se tampar, destampa depois.', 'Fui no mercado. Se tocar o interfone, é ninguém.', 'O sofá não é armário. Com amor.', 'Comprei aquele biscoito. Já contei quantos tem.'],
  par: [o => `Te amo. O lixo é hoje. ${o.eu}`, o => `Sonhei que você lavava a louça. Foi lindo. ${o.eu}`, o => `Não mexe no bolo. É para foto. ${o.eu}`, o => `Acabou o café e um pouco da minha paciência. Volto às seis. ${o.eu}`, o => `Combinamos de não comprar mais nada para a sala. Você vai ver uma coisa na sala. ${o.eu}`],
  filho: ['EU NÃO FUI. ASSINADO: EU', 'Preciso de cartolina para HOJE. Desculpa avisar hoje.', 'Comi o pudim mais deixei a calda', 'O vaso já estava quebrado quando eu quebrei', 'Posso ter um lagarto? ( ) sim ( ) claro'],
  robo: ['Leite vence em 2 dias. Eu, em 11 anos.', 'Reorganizei os temperos por ordem de culpa.'],
  so: ['Comprar: pão, lâmpada, gente.', 'Lembrar de ligar para alguém. Qualquer um.', 'Bilhete seu para você: não abra esta porta de novo hoje.', 'Lista: arroz, sabão, coragem.'],
  republica: ['QUEM COMEU MEU IOGURTE VAI PAGAR. JÁ ABRI A PLANILHA', 'Escala do banheiro: ver escala antiga.', 'O arroz é de todos. O frango tem nome.']
};

// ======================================================================
// VISITAS
// ======================================================================
T.VIS = {
  chega: [o => `${o.n} entrou, olhou em volta e ficou um segundo a mais sem dizer nada.`, o => `${o.n} chegou com um bolo e com os olhos bem abertos.`, o => `${o.n} pediu licença e foi direto ao que interessa: reparar.`, o => `${o.n} tirou o sapato na porta e a opinião logo depois.`, o => `${o.n} elogiou a rua, o prédio e o interfone. Então entrou.`, o => `${o.n} chegou dez minutos antes e pegou a casa sem maquiagem.`],
  chegaq: [o => `${o.n} entrou no seu quarto e sentou na cadeira da roupa, em cima da roupa.`, o => `${o.n} bateu na porta depois de já ter entrado.`, o => `${o.n} pediu para ver o quarto e foi mexendo em tudo com os olhos.`, o => `${o.n} parou na porta do quarto e assobiou.`, o => `${o.n} entrou no quarto contando os sapatos no chão.`, o => `${o.n} olhou primeiro embaixo da cama. Costume antigo.`, o => `${o.n} entrou e abriu a janela, sem comentar o motivo.`, o => `${o.n} parou na porta do quarto e pediu licença à bagunça.`],
  chegaf: [o => `${o.n} entrou pela cozinha, como sempre.`, o => `${o.n} chegou sem avisar e com fome.`, o => `${o.n} deu a volta na sala antes de dar oi.`, o => `${o.n} já chegou abrindo a geladeira.`, o => `${o.n} usou a chave reserva e tocou a campainha já do lado de dentro.`],
  ama: [o => `Parou em “${o.p}” e perguntou onde você comprou. Anotou.`, o => `Disse que “${o.p}” é a melhor coisa da casa, incluindo você.`, o => `Tirou três fotos de “${o.p}” e uma sua, de raspão.`, o => `“${o.p}”! Ficou falando nisso até o café esfriar.`, o => `Perguntou se “${o.p}” tinha irmão.`, o => `Fingiu que ia levar “${o.p}” na bolsa. Você fingiu que não conferiu.`],
  odeia: [o => `Sobre “${o.p}”, disse que era “corajoso”.`, o => `Olhou “${o.p}” e perguntou se era presente.`, o => `Sentou de costas para “${o.p}” e respirou melhor.`, o => `Quis saber se “${o.p}” era temporário. Você disse que sim. Não é.`, o => `Elogiou tudo o que fica em volta de “${o.p}”.`, o => `Quis saber se “${o.p}” já estava aí quando você chegou.`],
  velho: [o => `Reconheceu “${o.p}”. “Ainda?” Ainda: são ${o.a}.`, o => `Passou a mão em “${o.p}” e fez conta nos dedos. Deu ${o.a}.`, o => `Cumprimentou “${o.p}” como quem reencontra um colega de escola. Faz ${o.a}.`, o => `Contou que estava lá no dia em que “${o.p}” chegou. Faz ${o.a}, e ninguém contradisse.`, o => `Achou que “${o.p}” já tinha ido embora. Já teve quem tentasse. São ${o.a} de resistência.`],
  gato: [o => `Olhou o estrago no ${o.p}, olhou ${o.g}, e entendeu a hierarquia.`, o => `Perguntou o que houve com o ${o.p}. ${o.G} bocejou.`],
  mistura: ['Contou cinco estilos no mesmo cômodo e pediu um copo d\u2019água.', 'Disse que parecem quatro pessoas conversando ao mesmo tempo. Elogio, talvez.', 'Perguntou quem decorou. Você disse que foi acontecendo.', 'Olhou de uma parede para a outra, como em jogo de tênis.'],
  tudo: { v: ['Disse que a casa tem cheiro de bolo. Não tinha bolo.', 'Pediu café na xícara com pires, sem saber por quê.', 'Baixou a voz sozinh@, como quem entra na casa de uma avó.'], m: ['Perguntou onde ficam as coisas. Você abriu um armário com o cotovelo, e lá estavam todas.', 'Procurou um lugar para apoiar o copo e achou que era pegadinha.', 'Perguntou se já podia sentar ou se ainda era exposição.'], p: ['Procurou o mar pela janela durante um tempo constrangedor.', 'Tirou o sapato e perguntou da areia.', 'Falou mais devagar a tarde inteira. É o vime.'], b: ['Disse que cada coisa ali tem história. Algumas têm processo.', 'Sentou com cuidado e perguntou se a cadeira era de verdade.', 'Quis saber de que década era a casa. De todas.'], x: ['Pôs os óculos escuros dentro de casa e só tirou na calçada.', 'Ficou em silêncio e depois disse “uau” em três tons.', 'Perguntou se a sala cobrava ingresso.'] },
  vazio: ['Olhou em volta e perguntou se você estava chegando ou saindo.', 'Disse que é um lugar “cheio de possibilidades”. Ou seja, vazio.', 'Falou alguma coisa só para testar o eco. Tinha.', 'Achou tudo muito limpo de personalidade, com carinho.'],
  // p = 'o diploma', d = 'do diploma', e = 'no diploma'. g: qualquer coisa · o: orgulho · l: luto · f: foto de gente · viu: a visita estava lá · eu: a visita é a pessoa do retrato
  hist: {
    g: [o => `Pegou ${o.p} na mão e pediu a história. Você contou a versão longa.`, o => `Reparou ${o.e} antes de reparar em você.`, o => `Perguntou se podia pegar ${o.p}. Já tinha pegado.`, o => `Quis saber ${o.d}. Você contou de novo, com um detalhe a mais.`, o => `Passou duas vezes diante ${o.d}. Na terceira, perguntou.`],
    o: [o => `Quis saber ${o.d}. Você fingiu modéstia por quase quatro segundos.`, o => `Parou diante ${o.d} e bateu palma baixinho.`, o => `Perguntou se ${o.p} é de verdade. É.`, o => `Reparou ${o.e} antes de reparar em você. Você tinha posto ali para isso.`, o => `Tirou uma foto com ${o.p}. Você saiu cortando o próprio braço.`],
    l: [o => `Reparou ${o.e} e baixou a voz.`, o => `Ficou um tempo diante ${o.d}. A visita esperou no corredor.`, o => `Quis saber ${o.d}. Vocês acabaram rindo de uma história antiga.`, o => `Olhou ${o.p} e apertou o seu ombro.`],
    f: [o => `Reparou ${o.e} e fez a conta de quantos anos passaram. Errou por três.`, o => `Disse que ${o.p} merecia uma moldura maior.`, o => `Pegou ${o.p}, limpou com a manga e devolveu no lugar errado.`, o => `Demorou ${o.e}. Você também.`],
    viu: [o => `Ficou olhando ${o.p} e disse, baixinho, que se lembrava daquele dia.`],
    eu: ['Procurou o próprio retrato assim que entrou. Achou pequeno.', 'Viu o próprio retrato e perguntou se não tinha um melhor.', 'Endireitou o próprio retrato. Estava reto.', 'Passou pelo próprio retrato fingindo que não procurava por ele.'],
    sap: ['Pôs o próprio sapato ao lado do sapatinho e mediu em silêncio.', 'Achou o próprio sapatinho e perguntou do outro pé.']
  },
  deu: [o => `Viu “${o.p}” no lugar de honra e não disse nada. O sorriso disse.`, o => `Conferiu se “${o.p}” ainda estava ali. Estava. Ganhou o dia.`],
  ex: [o => `Viu a foto de ${o.p} na parede e elogiou o tempo.`],
  marca: ['Viu o retângulo claro na parede, entendeu, e perguntou do trabalho.'],
  crianca: [o => `Mediu ${o.p} no batente e disse “cresceu, hein”, como todo adulto é obrigado a dizer.`, o => `Quis se medir no batente também, ao lado de ${o.p}. Encolheu.`],
  cad: [o => `Antes de sair, perguntou por “${o.p}”, que tinha sido presente. Você disse que está lavando.`, o => `Procurou “${o.p}” com os olhos pela casa toda. Era presente, e você só lembrou nessa hora.`],
  pres: [o => `De despedida, deixou um presente: ${o.p}. Você agradeceu com a boca.`, o => `Trouxe um presente embrulhado em jornal: ${o.p}. Disse que é “a sua cara”.`],
  fimk: ['Foi embora com um gibi seu. Ele não volta.', 'Na saída, combinou uma senha para entrar da próxima vez.', 'Quis morar aqui até a hora do jantar.', ''],
  fimq: ['Apagou a luz ao sair, com você dentro.', 'Foi embora com o seu carregador. Ele não volta.', 'Na saída, esticou a colcha por conta própria.', 'Saiu de lado, para não pisar em nada.', 'Na saída, esqueceu um casaco. É assim que se garante a próxima visita.', 'Disse que o quarto é maior do que parecia pela fama.', ''],
  fim: ['Foi embora com um pote seu. Ele não volta.', 'Na saída, ajeitou o quadro torto. Assim que a porta fechou, ele entortou.', 'Prometeu voltar com mais calma. Demorou a tarde para sair.', 'Despediu-se quatro vezes: na sala, na porta, na calçada e por mensagem.', 'Foi embora levando o lixo, por iniciativa própria.', '']
};

// ======================================================================
// MUDANÇA
// ======================================================================
T.MUD = {
  quebra: [o => `Na segunda curva, um barulho. Era ${o}. Você colou com cola branca e fé.`, o => `O caminhão chegou inteiro. ${o}, em quatro pedaços. A cola aparece, mas segura.`, o => `Quem embrulhou ${o} usou uma folha só de jornal. Era o caderno de esportes. Agora tem remendo.`, o => `O rapaz da mudança disse que ${o} “já estava assim”. Você colou olhando para ele.`],
  inteiro: ['Não quebrou nada. O motorista pediu para tirar uma foto, porque nunca tinha visto.', 'Chegou tudo inteiro. Você passou a noite procurando o que quebrou.', 'Nada quebrou. Uma caixa escrita “DIVERSOS” nunca mais será aberta.'],
  foto: [o => `Você separou ${o}, e a família não deixou: já tem parede esperando em outra casa.`, o => `${o} foi para a casa de um parente. Está na sala dele, um pouco maior que o normal.`],
  doa: [o => `Quem levou ${o} foi a moça da portaria. Ela já tinha um lugar para isso.`, o => `${o} foi para um bazar e saiu de lá em sete minutos, no colo de alguém.`, o => `${o} ficou na calçada com um bilhete. De manhã, só o bilhete.`],
  serra: ['O marceneiro serrou o batente e riu. Depois viu os riscos e parou de rir. Foi enrolado num cobertor.', 'O batente foi no banco da frente, com cinto.'],
  papel: ['Você encostou papel pardo no batente e passou risco por risco. Demorou a tarde inteira, e valeu.', 'As marcas foram para uma tira de papel. Os nomes ficaram com a sua letra tremida.'],
  deixa: ['As marcas ficaram. Um dia, outra criança vai se medir ali e perder por dois dedos.', 'Você passou o dedo em cada risco e fechou a porta.']
};
// ---------- quem mora junto mexe na casa (linhas de diário, raras) ----------
T.MEXE = {
  mae: [o => `Sua mãe trocou “${o.v}” por “${o.p}” no seu quarto. Você soube ao entrar.`, o => `“${o.p}” apareceu no seu quarto. Sua mãe jurou que você tinha pedido.`, o => `Você voltou da escola e o quarto tinha “${o.p}”. Sua mãe chama de surpresa.`, o => `Sua mãe achou “${o.p}” numa liquidação e decidiu que era a cara do seu quarto.`],
  par: [o => `${o.n} apareceu com “${o.p}” e um “não gostou?” que já era a resposta.`, o => `“${o.p}” apareceu na sala sem ninguém chamar. ${o.n} disse que sempre esteve lá.`, o => `${o.n} trocou “${o.v}” por “${o.p}” enquanto você tomava banho.`],
  gato: [o => `${o.g} terminou o trabalho no sofá. Sobrou espuma e nenhum arrependimento.`, o => `O sofá tem um braço a menos, e ${o.g} tem as unhas em dia.`],
  gatoc: [o => `${o.g} subiu pela cortina. A cortina desceu em tiras.`],
  cao: [o => `${o.g} comeu um canto do tapete e passou bem. O tapete, nem tanto.`, o => `${o.g} está trocando os dentes. O sofá está trocando de pé.`],
  suco: [o => `${o.n} derrubou suco de uva no sofá e apresentou o cachorro como suspeito.`, o => `${o.n} derrubou suco de uva no sofá. A mancha tem o formato de um país pequeno.`],
  sucos: [o => `${o.n} derrubou suco de uva no sofá e apresentou uma almofada como suspeita.`, o => `${o.n} derrubou suco de uva no sofá. A mancha tem o formato de um país pequeno.`],
  giz: [o => `${o.n} desenhou a família na parede da sala, com giz de cera e em tamanho natural.`, o => `${o.n} achou o giz de cera. A parede achou ${o.n}.`],
  morta: ['A planta da sala morreu. Foi velada durante meses, porque ninguém percebeu.', 'A planta secou. Consta que recebeu água de todos, no mesmo dia.'],
  odio: [o => `${o.n} virou “${o.p}” para a parede de novo.`, o => `${o.n} pediu, com jeito, que “${o.p}” fosse passear na garagem.`]
};
T.ODIO = [o => `${o.n} detesta isto e já fez a proposta da garagem.`, o => `${o.n} vira isto para a parede quando você sai.`, o => `${o.n} diz que não se importa. Diz toda semana.`];
T.DECP = { // década na casa dos pais, depois de adulto
  2: ['O mesmo quarto, agora com boleto na escrivaninha.', 'Vinte e poucos, cama de solteiro e a roupa ainda aparece passada.'], 3: ['O pôster ficou. O emprego mudou três vezes embaixo dele.', 'Mais de trinta anos, e ainda batem na porta antes de entrar. Às vezes.'], 4: ['Ninguém mais fala em sair. O quarto venceu por cansaço.', 'A escrivaninha da escola virou escritório.'], 5: ['A cama de solteiro completou bodas.', 'O quarto não mudou, só a idade de quem abre a porta.'], 6: ['O resto da casa foi virando seu, um cômodo por vez.', 'Na mesma gaveta, a prova de matemática e a receita do oculista.'], 7: ['O mesmo teto, visto da mesma cama, há mais de setenta anos.', 'Quem visita acha que o quarto é de um neto.'], 8: ['Uma vida inteira sem trocar o CEP.', 'As paredes sabem tudo e nunca contaram.']
};
T.DECT = { quartinho: ['Um quarto só, com a vida toda ao alcance do braço.', 'Quarto pequeno, assunto grande.'], asilo: ['Outro endereço, as mesmas lembranças, bingo às quintas.', 'Coube tudo o que importava. Sobrou lugar para o pudim.'], cela: ['Nesta década, a vista tinha grade.', 'Quatro paredes e nenhuma era sua.'], cabine: ['Nesta década, a sala flutuava.', 'O endereço era uma órbita.'], sem: ['Um canto emprestado. As caixas nem foram abertas.', 'O colchão era dos outros, a gratidão era sua.'], salao: ['Uma sala com eco.', 'O sofá ficou longe da televisão. É o preço do espaço.'] };
T.DECF = ['Foi assim que a sala ficou.', 'A última sala. Alguém ainda entra e fala “cheguei”.', 'Ninguém teve coragem de mexer em nada por um bom tempo.'];
T.DEC = { // legenda da década
  0: ['O quarto que escolheram para você.', 'Você ainda não alcançava o interruptor.'], 1: ['Porta fechada, música alta.', 'Um quarto com um aviso de “não entre” imaginário.'], 2: ['Pouca coisa, e metade emprestada.', 'O primeiro sofá que era seu, ou quase.'], 3: ['A sala começou a encher.', 'Já dava para receber gente sem pedir cadeira.'], 4: ['Ninguém mais sabe quando comprou o quê.', 'A casa com as medidas da família.'], 5: ['As coisas envelheceram junto, e bem.', 'Mais quadros que parede.'], 6: ['Cada objeto já responde pelo nome.', 'As visitas agora trazem crianças.'], 7: ['Menos barulho, mais fotografia.', 'O sofá e você se entendem.'], 8: ['Tudo ao alcance da mão.', 'A sala inteira é uma conversa.'], 9: ['Nada mais precisa combinar.', 'Quase um século, e o relógio ainda atrasa.'], 10: ['Uma sala com mais de cem anos de assunto.']
};
})();
