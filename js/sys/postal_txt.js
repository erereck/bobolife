// postal_txt.js: os lugares, o que dá errado em cada viagem e o que se escreve no verso (pacote pc_)
// Marcas nos textos: {n} lugar · {em} "em Roma" · {de} "de Roma" · {q} quem foi junto · {k} a criança · {v0} variante sorteada
// [c:com alguém|sem ninguém] · [g:o|a] você · [q:o|a] quem foi · [k:o|a] a criança · {$300} preço de hoje
'use strict';
(function () {
const PT = B.sys.postalTxt = {};

// id: [ícone, nome, "em", "de", carimbo, preço base, grupo, etiquetas, frase da secretaria de turismo, [versos do lugar], país no selo]
// etiquetas: V avião · R estrada · P praia/água · F frio · C cidade · B bicho · M mato · H hotel · L outra língua · G guia · A altura/vista · T compras · K museu e monumento
const D0 = {
  frango: ['🍗', 'Praia com frango', 'na praia', 'da praia', 'Beira-mar', 120, 'p', 'RPB', 'praia, frango e nove horas de ônibus', ['Saímos às quatro da manhã para pegar lugar. Pegamos o mesmo lugar que todo mundo.', 'O frango viajou no colo, com cinto. Chegou melhor que a gente.', 'Vim na areia, voltei com a areia. Está tudo aqui, pode conferir.']],
  tia: ['🥧', 'Casa da tia', 'na casa da tia', 'da casa da tia', 'Interior', 60, 'p', 'R', 'pensão completa, com interrogatório', ['Dormi na sala, em cima de um colchão que lembra de todo mundo que já dormiu nele.', 'Aqui o café da tarde começa às duas e termina na janta.', 'Já me mostraram as fotos do batizado. Do batizado de quem, não ficou claro.']],
  excursao: ['🚌', 'Excursão do Valdir', 'na excursão', 'da excursão', 'Rodovia', 450, 'p', 'RGTC', '26 horas que passam em 26 horas', ['Já sei o nome, a cirurgia e a senha do banco da senhora da poltrona 12.', 'Paramos em nove lojas de queijo. O destino final também era uma loja de queijo.', 'O Valdir garante que falta pouco desde ontem.']],
  cachoeira: ['💦', 'Cachoeira', 'na cachoeira', 'da cachoeira', 'Cachoeira', 80, 'p', 'RPMB', 'R$ 20 a entrada, mais um cachorro', ['A água é tão gelada que lembrei de uma conta que não paguei.', 'A placa dizia 400 metros. A placa nunca fez a trilha.', 'Um cachorro nos seguiu até a queda. Na volta, a gente é que estava seguindo.']],
  pescaria: ['🎣', 'Pescaria', 'na pescaria', 'da pescaria', 'Represa', 180, 'p', 'RPMB', 'o peixe é este, sim, senhor', ['Seis horas de silêncio, dois lambaris e nenhum arrependimento.', 'O peixe que fugiu era deste tamanho. Me falta papel para mostrar.', 'O dono do barco disse que hoje não era dia. Disse isso na hora de receber.']],
  camping: ['⛺', 'Camping', 'no camping', 'do camping', 'Mato Alto', 200, 'p', 'RMB', 'mil estrelas e uma pedra nas costas', ['A barraca para quatro pessoas cabe quatro pessoas de foto.', 'De noite dá para ouvir tudo. Eu preferia não ter ouvido tudo.', 'O manual da barraca tem doze passos. No nono a gente já chamava aquilo de casa.']],
  laje: ['🏠', 'Feriado na laje', 'na laje', 'da laje', 'Em Casa', 40, 'p', 'P', 'frente para o varal, wi-fi do vizinho', ['Piscina de mil litros, cadeira de praia e nenhum pedágio.', 'Daqui dá para ver a caixa-d’água de sete famílias. Uma delas acenou.', 'Mandei este cartão da minha casa para a minha casa. Chegou em nove dias.']],
  romaria: ['⛪', 'Romaria', 'na romaria', 'da romaria', 'Santuário', 150, 'p', 'RGA', 'fé na subida, joelho na descida', ['Pedi três coisas. A primeira era um banheiro, e fui atendid[g:o|a] na hora.', 'São 380 degraus. No 200 eu já tinha perdoado todo mundo.', 'Amarrei a fitinha com três nós. O terceiro pedido eu deixei para a próxima.']],
  termas: ['♨️', 'Águas Quentes', 'nas Águas Quentes', 'das Águas Quentes', 'Termas', 1200, 'p', 'RPH', 'sopa de gente a 38 graus', ['Passei quatro dias de molho. Meus dedos envelheceram trinta anos.', 'A touca é obrigatória e não favorece ninguém. Todo mundo fica igual a um palito de fósforo.', 'Na piscina quente ninguém se mexe. É a reunião mais tranquila que já fui.']],
  colonia: ['🛟', 'Colônia de férias', 'na colônia', 'da colônia', 'Litoral', 800, 'p', 'RPH', 'café até as nove, nove em ponto', ['A recreação começa às oito com um apito. Ninguém sabe onde ele guarda o apito.', 'O quarto é igual ao de todo mundo. Entrei em três até acertar.', 'Ganhei um bingo e o prêmio era outra cartela.']],
  fronteira: ['🛍️', 'Compras na fronteira', 'na fronteira', 'da fronteira', 'Fronteira', 600, 'p', 'RTC', '19 cobertores para uso pessoal', ['Comprei um relógio à prova d’água. Descobri que é à prova de hora também.', 'São dezenove cobertores para uso pessoal. Sinto muito frio, seu guarda.', 'O perfume é importado. De onde, o moço não quis se comprometer.']],
  shopping: ['🏬', 'Shopping da capital', 'no shopping', 'do shopping', 'Capital', 120, 'p', 'RTC', 'escada rolante: três voltas inclusas', ['Viemos de longe para subir a escada rolante. Subimos onze vezes.', 'Fiquei duas horas procurando a saída e comprei uma panela.', 'Aqui dentro não tem relógio, nem janela, nem pressa. Só tem prestação.']],
  zoo: ['🦁', 'Zoológico', 'no zoológico', 'do zoológico', 'Zoo', 90, 'p', 'RBC', 'o leão estava de costas', ['O leão ficou de costas o dia inteiro. As costas são muito boas.', 'O macaco me jogou uma casca. Pela pontaria, já me conhecia.', 'A girafa olhou para mim como quem olha para um rodapé.']],
  nordeste: ['🏖️', 'Praia no Nordeste', 'no Nordeste', 'do Nordeste', 'Litoral NE', 4000, 'b', 'VPH', 'o mar morno, o coco gelado, a conta depois', ['O mar é morno, o coco é gelado e o moço do coco já me chama pelo nome.', 'Vim por uma semana. Já olhei três casas e um ponto comercial.', 'O vento daqui leva tudo. Levou o chapéu, a canga e uma preocupação.']],
  serra: ['🏔️', 'Serra Gaúcha', 'na Serra Gaúcha', 'da Serra Gaúcha', 'Serra', 5000, 'b', 'VFHC', 'previsão de neve: quase', ['Fez dois graus e nevou, segundo um senhor que viu um floco.', 'Comi fondue de queijo, de carne e de chocolate. A roupa voltou com outro número.', 'Todo mundo aqui está de cachecol. Fazia 24 graus, mas é uma questão de respeito.']],
  noronha: ['🌴', 'Fernando de Noronha', 'em Noronha', 'de Noronha', 'Noronha', 14000, 'b', 'VPBH', 'pague a taxa e respire fundo', ['Paguei uma taxa para entrar, outra para ficar e uma para olhar o golfinho.', 'A tartaruga passou por mim com a calma de quem já quitou tudo.', 'O golfinho saltou bem na hora em que eu espirrei. Acredite em mim.']],
  bonito: ['🐠', 'Bonito', 'em Bonito', 'de Bonito', 'Bonito', 5500, 'b', 'RPBG', 'eles também tiraram foto sua', ['Flutuei duas horas com a cara na água. Um peixe me acompanhou o tempo todo, meio preocupado.', 'O nome da cidade é um elogio e uma ameaça. Agora tudo tem que ser.', 'A água é tão transparente que dá para ver a cobrança lá no fundo.']],
  chapada: ['🥾', 'Chapada', 'na Chapada', 'da Chapada', 'Chapada', 3500, 'b', 'RMAG', 'trilha leve, segundo o guia', ['O guia chamou de trilha leve. O guia tem panturrilhas de estátua.', 'Vi o pôr do sol do alto da pedra e bati palma. Aqui todo mundo bate palma para o sol.', 'Subi conversando, desci rezando e cheguei cantando. Ninguém pediu bis.']],
  lencois: ['🏜️', 'Lençóis', 'nos Lençóis', 'dos Lençóis', 'Lençóis', 5000, 'b', 'VPAG', 'areia no tênis até o ano que vem', ['É um deserto com piscina. Não entendi quem projetou, mas dou parabéns.', 'Tem areia no meu tênis, no meu bolso e numa ideia que eu tive.', 'Desci a duna rolando. A dignidade desceu depois, de jipe.']],
  pantanal: ['🐊', 'Pantanal', 'no Pantanal', 'do Pantanal', 'Pantanal', 6500, 'b', 'VMBG', 'o jacaré viu você primeiro', ['São dez milhões de jacarés e um banheiro. Fui rápid[g:o|a].', 'A capivara sentou do meu lado e a gente ficou ali. Foi minha melhor conversa do ano.', 'O tuiuiú me olhou de cima. Nunca me senti tão mal vestid[g:o|a].']],
  amazonia: ['🦜', 'Amazônia', 'na Amazônia', 'da Amazônia', 'Rio Negro', 7000, 'b', 'VMBG', 'tudo aqui é maior que você', ['Boto rosa existe. Vi um. Estava de costas, mas era um sorriso.', 'A folha é do tamanho da porta e o mosquito é do tamanho da folha.', 'O preguiça levou a manhã inteira para acenar. Esperei. Era educação.']],
  salvador: ['🥁', 'Salvador', 'em Salvador', 'de Salvador', 'Salvador', 3800, 'b', 'VPCHK', 'a ladeira sobe nos dois sentidos', ['Perguntei onde era a festa e me responderam “qual delas”.', 'Pedi pouca pimenta. A moça riu com carinho e pôs a pimenta dela.', 'Fui só dar uma olhada no tambor. Me devolveram na quarta-feira.']],
  ouro: ['🏛️', 'Cidade histórica', 'na cidade histórica', 'da cidade histórica', 'Vila Rica', 1800, 'b', 'RCAGK', '300 anos de história, 45 graus de ladeira', ['Toda rua sobe. Até a que desce, quando você volta.', 'São treze igrejas e um joelho. Vi quatro igrejas.', 'O pão de queijo daqui tem 300 anos de receita e durou onze segundos.']],
  rio: ['🚠', 'Rio de Janeiro', 'no Rio', 'do Rio', 'Rio', 3200, 'b', 'VPCAHK', 'o bondinho segura mais um', ['O bondinho balançou e um senhor começou a cantar. Funcionou para ele.', 'Perguntei se era longe e me disseram “é logo ali”. Andei quarenta minutos de logo ali.', 'Aplaudi o pôr do sol na pedra. Ele não voltou para agradecer.']],
  sampa: ['🏙️', 'São Paulo', 'em São Paulo', 'de São Paulo', 'São Paulo', 1500, 'b', 'RCTHK', 'quatro estações, uma tarde só', ['Saí de casaco, tirei o casaco, abri o guarda-chuva e queimei o nariz. Eram três da tarde.', 'Comi um pastel maior que a minha rua. Voltei para buscar a outra metade.', 'Esperei uma hora na fila sem saber do quê. Valeu muito a pena.']],
  foz: ['🌈', 'Cataratas', 'nas Cataratas', 'das Cataratas', 'Cataratas', 3600, 'b', 'VPBAG', 'o quati já sabe o seu nome', ['A capa de chuva protege tudo, menos você.', 'O barulho é tão alto que a gente se disse um monte de verdades e ninguém ouviu.', 'Tem duzentas e setenta e cinco quedas. Comigo foram duzentas e setenta e seis.']],
  sjoao: ['🌽', 'São João', 'no São João', 'do São João', 'Arraial', 2200, 'b', 'RCG', 'olha a chuva! era mentira', ['Me casaram na quadrilha com uma pessoa que não vi mais. Espero que esteja bem.', 'Comi milho cozido, assado, em bolo, em pamonha e em segredo.', 'O sanfoneiro toca desde quinta. Hoje é terça.']],
  fazenda: ['🐄', 'Hotel fazenda', 'na fazenda', 'da fazenda', 'Fazenda', 2600, 'b', 'RMBH', 'o galo não sabe que é sábado', ['O galo canta às quatro e às quatro e cinco, para quem não ouviu.', 'Tirei leite de uma vaca chamada Regina. Ela me avaliou bem.', 'Andei a cavalo. O cavalo tinha outros planos e fomos nos dele.']],
  cruzeiro: ['🛳️', 'Cruzeiro', 'no cruzeiro', 'do cruzeiro', 'Alto-mar', 6000, 'b', 'PHGC', 'onze refeições por dia e um colete', ['São onze refeições por dia. Na sétima eu já cumprimentava o camarão.', 'O navio parou em quatro cidades. Eu parei no bufê.', 'Me perdi no andar 9 e jantei com uma família que agora me manda bom-dia.']],
  baires: ['🧉', 'Buenos Aires', 'em Buenos Aires', 'de Buenos Aires', 'Buenos Aires', 9000, 'm', 'VCLHTK', 'fale espanhol: ponha “ito” no fim', ['Falo espanhol fluente. Hoje pedi um cafecito e me trouxeram um guarda-chuva.', 'O garçom suspirou antes, durante e depois do bife. O bife merecia.', 'Dancei um tango. O professor disse que nunca tinha visto aquilo.'], 'ARGENTINA'],
  atacama: ['🌵', 'Atacama', 'no Atacama', 'do Atacama', 'Atacama', 11000, 'm', 'VAFGL', 'chove desde nunca', ['É o lugar mais seco do mundo. Minha garganta assinou embaixo.', 'De noite tem tanta estrela que a gente fala baixo.', 'A lhama me encarou, pensou e decidiu que não.'], 'CHILE'],
  neve: ['⛷️', 'Neve nos Andes', 'nos Andes', 'dos Andes', 'Bariloche', 12000, 'm', 'VFALH', 'primeira neve, primeiro tombo', ['A neve é linda, silenciosa e entra pela calça.', 'Fiz um boneco de neve. Ficou parecido com o meu cunhado e ninguém quis desmanchar.', 'Usei nove camadas de roupa. Para ir ao banheiro, saio com vinte minutos de antecedência.'], 'ARGENTINA'],
  peru: ['🦙', 'Peru', 'no Peru', 'do Peru', 'Cusco', 10000, 'm', 'VAGBLK', 'a lhama tem preferência', ['São quinhentos anos de história e três mil metros de falta de ar.', 'Uma lhama comeu o meu mapa. Seguimos a lhama e deu certo.', 'As pedras se encaixam sem cimento. Lá em casa a gaveta não fecha.'], 'PERU'],
  caribe: ['🍹', 'Caribe', 'no Caribe', 'do Caribe', 'Caribe', 16000, 'm', 'VPHL', 'a pulseirinha não sai nem no banho', ['Está tudo incluído. Já comi o que paguei, o que não paguei e um enfeite.', 'A pulseirinha não sai. Acho que agora moro aqui.', 'O animador da piscina sabe o meu nome. Eu nunca disse o meu nome.'], 'CARIBE'],
  mexico: ['🌮', 'México', 'no México', 'do México', 'Cancún', 15000, 'm', 'VCPLTK', '“não arde”, disse o moço', ['O moço disse que não ardia. O moço estava chorando também.', 'Comprei um sombreiro. No avião ele foi na poltrona do meio.', 'Um trio de violões me seguiu por quatro quadras. Paguei para começar e paguei para parar.'], 'MÉXICO'],
  ny: ['🗽', 'Nova York', 'em Nova York', 'de Nova York', 'New York', 28000, 'm', 'VCLTHK', 'olhe para cima e perca a carteira', ['Aqui ninguém dorme. Inclusive no meu hotel, por causa do cano.', 'Pedi um café pequeno e veio um balde. Estou acordad[g:o|a] desde então.', 'Um táxi buzinou para mim com carinho. Escolhi acreditar.'], 'EUA'],
  orlando: ['🎢', 'Parques em Orlando', 'nos parques', 'dos parques', 'Orlando', 30000, 'm', 'VLTHA', 'foto oficial da queda', ['Três horas de fila, quarenta segundos de grito. Voltei para a fila.', 'Abracei uma pessoa vestida de bicho. Ela também estava precisando.', 'Comprei o balde de pipoca que é também uma mochila que é também uma dívida.'], 'EUA'],
  vegas: ['🎰', 'Las Vegas', 'em Las Vegas', 'de Las Vegas', 'Las Vegas', 24000, 'm', 'VCLHT', 'perca aqui e volte amanhã', ['Cheguei com um plano infalível e saí com um pente do hotel.', 'Aqui dentro são sempre nove da noite. Já tomei quatro cafés da manhã.', 'Casaram três casais na minha frente na fila do lanche.'], 'EUA'],
  canada: ['🍁', 'Canadá', 'no Canadá', 'do Canadá', 'Canadá', 26000, 'm', 'VFLBMH', 'desculpe o incômodo', ['Pisaram no meu pé e pediram desculpa. Eu pedi também. Durou uns vinte minutos.', 'Puseram xarope no café, no peixe e, por engano, na minha manga.', 'Um alce atravessou a rua na faixa. Todo mundo esperou, inclusive ele.'], 'CANADÁ'],
  lisboa: ['🚋', 'Lisboa', 'em Lisboa', 'de Lisboa', 'Lisboa', 20000, 'm', 'VCAHTK', 'sete colinas e nenhuma descida', ['Perguntei se tinha pastel de nata. O senhor disse: “tenho”. E continuou limpando o copo.', 'O bonde subiu a ladeira gemendo. Me identifiquei.', 'Falam a nossa língua, só que com pressa e sem vogal.'], 'PORTUGAL'],
  paris: ['🗼', 'Paris', 'em Paris', 'de Paris', 'Paris', 32000, 'm', 'VCLHATK', 'mais para a esquerda. não, a outra', ['Pedi um croissant em francês. O moço respondeu em português, para me poupar.', 'A torre é igual às fotos, só que com fila.', 'Ando com o pão debaixo do braço. Ninguém reparou que sou turista, tirando o mapa.'], 'FRANÇA'],
  roma: ['🏛️', 'Roma', 'em Roma', 'de Roma', 'Roma', 30000, 'm', 'VCLGHAK', 'todos os caminhos levam ao banheiro pago', ['Joguei uma moeda na fonte para voltar e outra para o garçom trazer a conta.', 'Tudo aqui tem dois mil anos, inclusive o elevador do hotel.', 'O gladiador da porta cobra dez pela foto e vinte para ficar sério.'], 'ITÁLIA'],
  veneza: ['🛶', 'Veneza', 'em Veneza', 'de Veneza', 'Venezia', 31000, 'm', 'VCPLHTK', 'a rua é essa, pode pisar', ['O gondoleiro não canta. Ele suspira afinado.', 'Me perdi onze vezes e todas davam no mesmo sorvete.', 'Um pombo entrou no café e foi atendido antes de mim.'], 'ITÁLIA'],
  grecia: ['🏺', 'Grécia', 'na Grécia', 'da Grécia', 'Santorini', 34000, 'm', 'VPALHK', '416 degraus até o café', ['São 416 degraus do porto até o café. O burrinho me passou duas vezes.', 'Quebrei um prato e aplaudiram. Quebrei outro e trouxeram a conta.', 'É tudo branco e azul. Entrei na casa errada e me serviram almoço.'], 'GRÉCIA'],
  londres: ['☎️', 'Londres', 'em Londres', 'de Londres', 'London', 30000, 'm', 'VCLHTK', 'sol das 14h10 às 14h25', ['Fez sol das 14h10 às 14h25. As pessoas saíram na rua e se abraçaram.', 'Fiquei numa fila tão organizada que me deu vontade de votar nela.', 'O chá das cinco é às quatro e meia. Ninguém comenta.'], 'REINO UNIDO'],
  suica: ['🧀', 'Suíça', 'na Suíça', 'da Suíça', 'Zürich', 42000, 'm', 'VFLBAHK', 'o trem pede desculpa se atrasar', ['O trem atrasou quarenta segundos e o maquinista desceu para se explicar.', 'A vaca usa sino, brinco e tem plano de saúde.', 'Perguntei o preço de um chocolate e sentei um pouco.'], 'SUÍÇA'],
  egito: ['🐫', 'Egito', 'no Egito', 'do Egito', 'Cairo', 26000, 'm', 'VGLBTAK', 'o camelo cobra a descida', ['Subir no camelo é de graça. Moro aqui em cima agora.', 'As pirâmides são enormes e ninguém deixou o manual.', 'O camelo se chama Mickey, Ramsés ou Ronaldo, dependendo do turista.'], 'EGITO'],
  safari: ['🦒', 'Safári na África', 'no safári', 'do safári', 'Savana', 45000, 'm', 'VBMGL', 'mantenha os braços dentro da vida', ['O leão bocejou para o nosso lado. Entendi como crítica.', 'A girafa pôs a cabeça dentro do jipe e saiu com o meu boné.', 'Vi os cinco grandes e uns quarenta pequenos, que me picaram.'], 'QUÊNIA'],
  marrocos: ['🫖', 'Marrocos', 'no Marrocos', 'do Marrocos', 'Marrakech', 22000, 'm', 'VTLGH', 'só ia olhar o tapete', ['Entrei para olhar um tapete. Já conheço os filhos do vendedor.', 'O chá de menta é servido lá do alto. Erraram minha xícara e acertaram meu coração.', 'O mercado tem nove mil ruas. Encontrei a saída por eliminação.'], 'MARROCOS'],
  japao: ['🏯', 'Japão', 'no Japão', 'do Japão', 'Tóquio', 38000, 'm', 'VCLHTK', 'até a privada cumprimenta', ['A privada do hotel me deu bom-dia. É a primeira que me trata assim.', 'O trem é tão pontual que cheguei antes de ficar pronto.', 'Me curvei para um senhor, que se curvou para mim, e a gente não sabia como parar.'], 'JAPÃO'],
  maldivas: ['🏝️', 'Maldivas', 'nas Maldivas', 'das Maldivas', 'Maldivas', 70000, 'm', 'VPHLB', 'o paraíso em doze vezes', ['O quarto tem chão de vidro. Um peixe me viu de toalha.', 'O paraíso existe e parcela em doze.', 'O silêncio aqui custa por hora. Falei baixo para render.'], 'MALDIVAS'],
  australia: ['🦘', 'Austrália', 'na Austrália', 'da Austrália', 'Sydney', 40000, 'm', 'VBLPMH', 'tudo aqui pula ou pica', ['Tudo aqui pula, pica ou te chama de amigo.', 'Um canguru me deu um empurrão. O guia disse que era afeto.', 'Olhei debaixo da privada três vezes por dia. Uma delas valeu a pena.'], 'AUSTRÁLIA'],
  islandia: ['🌌', 'Islândia', 'na Islândia', 'da Islândia', 'Reykjavik', 44000, 'm', 'VFPLAH', 'verão na quinta-feira, se der', ['A água é fervendo e o ar é congelando. Do pescoço para cima eu sofri.', 'O céu ficou verde e ninguém falou nada por uma hora.', 'O sol se põe às 15h e pede para não ser incomodado.'], 'ISLÂNDIA'],
  antartida: ['🐧', 'Antártida', 'na Antártida', 'da Antártida', 'Polo Sul', 90000, 'm', 'VFBGA', 'traje: social', ['Os pinguins estão de gala e eu de moletom. Fui mal recebid[g:o|a].', 'Faz trinta graus negativos. Escrevi isto com a caneta dentro da boca.', 'Um pinguim me deu uma pedra. O guia disse que estamos noivos.'], 'ANTÁRTIDA'],
  luanda: ['🌅', 'Luanda', 'em Luanda', 'de Luanda', 'Luanda', 18000, 'm', 'VPCH', 'só vai dançar um bocadinho', ['Falam português melhor que eu e dançam melhor que todo mundo que eu conheço.', 'Me chamaram para dançar um bocadinho. O bocadinho acabou às seis.', 'Comi funge, comi muamba e comi a sobremesa do primo de alguém.'], 'ANGOLA'],
  bobonia: ['🗿', 'Bobônia', 'na Bobônia', 'da Bobônia', 'Bobograd', 7000, 'm', 'VCLGTHK', 'bem-vindo ou até logo', ['A moeda daqui é uma promessa. Paguei o almoço dizendo que volto.', 'O carimbo do meu passaporte diz “pode ser”.', 'O hino nacional tem onze minutos e uma parte em que todos assobiam.', 'A estátua do fundador segura uma coxinha. Ninguém sabe se ele fundou alguma coisa.'], 'BOBÔNIA'],
  espaco: ['🚀', 'Turismo espacial', 'no espaço', 'do espaço', 'Órbita', 2500000, 'm', 'G', 'vista para tudo. tudo mesmo', ['Daqui de cima não dá para ver as contas.', 'Procurei a minha casa pela janela. Achei o bairro e deu vontade de chorar.', 'O café foge da xícara. Estou perseguindo um gole desde ontem.'], 'ÓRBITA']
};
const D = PT.D = {}; for (const id in D0) { const v = D0[id]; D[id] = { id, ic: v[0], n: v[1], em: v[2], de: v[3], cid: v[4], p: v[5], gr: v[6], tg: v[7], g: v[8], v: v[9], pais: v[10] || 'BOBRASIL', fora: v[6] === 'm' }; }
// cartões que saem no lugar do destino, quando a viagem não chega lá
PT.ALT = { posto: { n: 'KM 214', em: 'no KM 214', de: 'do KM 214', g: 'paramos aqui. ainda estamos aqui', cid: 'KM 214' }, sala: { n: 'Sala 4', em: 'na Sala 4', de: 'da Sala 4', g: '3º andar, sem janela, com biscoito' } };
// nomes que o jogo já usa em outras viagens → lugar
PT.ACHA = [['noronha', /Noronha/], ['nordeste', /Nordeste|Porto Seguro|Jericoacoara|Porto de Galinhas|Macei[óo]|Natal\b(?! em)|Trancoso|Caraíva|Fortaleza/], ['serra', /Gramado|Canela|Serra Gaúcha|Campos do Jordão|Chalé|fondue|Papai Noel/i], ['bonito', /para Bonito|em Bonito/], ['caribe', /Canc[úu]n|Caribe|Cartagena|Cuba/], ['maldivas', /Maldivas/], ['baires', /Buenos Aires|Argentina/], ['paris', /Paris|França/], ['roma', /Roma\b|Itália/], ['veneza', /Veneza/], ['grecia', /Grécia|Santorini/], ['lisboa', /Lisboa|Portugal/], ['londres', /Londres|Inglaterra/], ['suica', /Suíça/], ['ny', /Nova York|Estados Unidos/], ['orlando', /Orlando|Disney|parques/], ['canada', /Canadá/], ['mexico', /México/], ['peru', /Peru|Machu/], ['atacama', /Atacama|Chile/], ['neve', /Bariloche|Andes|neve/], ['japao', /Japão|Tóquio/], ['egito', /Egito|pirâmides/i], ['marrocos', /Marrocos/], ['australia', /Austrália/], ['safari', /[Ss]afári|savana/], ['luanda', /Angola|Luanda/], ['rio', /Rio de Janeiro|Copacabana/], ['salvador', /Salvador|Bahia/], ['amazonia', /Amazônia|Manaus/], ['foz', /Foz|Cataratas/], ['pantanal', /Pantanal/], ['chapada', /Chapada/], ['lencois', /Lençóis/], ['cruzeiro', /cruzeiro|navio/i], ['romaria', /promessa|passarela da fé|romaria|santu[áa]rio/i], ['excursao', /excursão|ônibus de turismo/i], ['camping', /acamp|camping|barraca/i], ['termas', /águas quentes|termas/i], ['peru', /mochilão pela América/], ['nordeste', /praia/i]];

// ======================================================================
// O QUE DEU ERRADO: situação → escolha → situação → escolha → o que ficou escrito no verso
// [título, onde cabe, situação, [[escolha, segunda situação, [[escolha, verso, efeitos, marca na foto, cartão]…]]…], variantes, quando]
// efeitos: h felicidade · s saúde · b laço com quem foi · m dinheiro (preço de tabela) · k karma · i inteligência
// ======================================================================
const H = PT.H = {
mala: ['Mala trocada', 'H', 'Você abre a mala no quarto. Dentro tem {v0}, um secador e nenhuma roupa sua.', [
  ['Vestir, é o que tem', 'Na rua, umas crianças fazem roda em volta de você e esperam o show.', [
    ['Fazer o show', 'A mala veio trocada e passei a semana de {v1}. Animei três aniversários. O último pagou em bolo.', 'h7 m300 k2', 'roupa:{v2}'],
    ['Dizer que está de folga', 'A mala veio trocada e passei a semana de {v1}. Disse a uma criança que estava de folga e ela quis saber do meu sindicato.', 'h5', 'roupa:{v2}']]],
  ['Caçar o dono da mala', 'O dono está no hotel da frente, com as suas roupas. Ficaram melhores nele.', [
    ['Destrocar tudo', 'Achei o moço que levou a minha mala. A minha camisa ficou melhor nele. Destrocamos, mas eu sei o que eu vi.', 'h3', 'penetra'],
    ['Deixar com ele', 'O moço ficou tão bem com as minhas roupas que deixei com ele. Voltei para casa de {v1}. Na alfândega ninguém perguntou.', 'h6 k3', 'roupa:{v2}']]]],
  [['uma fantasia de palhaço', 'uma roupa de super-herói', 'um traje de gladiador', 'um uniforme de cozinheiro', 'uma fantasia de robô', 'uma roupa de pirata'], ['palhaço', 'super-herói', 'gladiador', 'cozinheiro', 'robô', 'pirata'], ['palhaco', 'heroi', 'gladiador', 'chef', 'robo', 'pirata']]],
circo: ['O hotel era outra coisa', 'H', 'O endereço da reserva é uma escola de circo. A moça jura que o quarto está incluído, junto com a aula das seis.', [
  ['Ficar e fazer a aula', 'O professor pergunta quem tem medo de altura. [c:{q} aponta para você.|Só tem você na sala.]', [
    ['Subir no trapézio', 'O hotel era uma escola de circo. Fiquei quatro dias. Já sei cair, e isso ninguém me tira.', 'h7 s-3', 'gesso'],
    ['Pedir para ser o palhaço', 'O hotel era uma escola de circo. Me puseram de palhaço e elogiaram a naturalidade.', 'h7', 'roupa:palhaco']]],
  ['Procurar outro quarto', 'Só sobrou vaga com uma senhora que tem onze gatos ou com um rapaz que ensaia corneta.', [
    ['A senhora dos gatos', 'Dormi na casa de uma senhora com onze gatos. Um deles escolheu a minha cabeça e não tive coragem de discutir.', 'h5', 'bicho:gato'],
    ['O rapaz da corneta', 'Dormi na casa de um rapaz que ensaia corneta. Ele melhorou muito de terça para sexta. Acompanhei tudo.', 'h3 s-1', 'sono']]]]],
funeraria: ['A pousada', 'RH', 'A placa diz POUSADA E FUNERÁRIA. O dono explica que são negócios separados, mas a entrada é a mesma.', [
  ['Perguntar se tem café', 'Tem café, bolo e uma família chorando na sala ao lado.', [
    ['Dar os pêsames', 'A pousada era também funerária. Fui buscar café e entrei num velório. Contei uma história bonita sobre o falecido. Não o conhecia.', 'h4 k5', 'emburra'],
    ['Levar o bolo para o quarto', 'A pousada era também funerária. Peguei um bolo que não era do café da manhã. Agora rezo por um seu Hélio toda noite.', 'h4 k-1', 'medo']]],
  ['Pedir um quarto bem longe', 'O quarto mais longe fica em cima da oficina de caixões. Eles trabalham à noite.', [
    ['Bater no chão com o sapato', 'O quarto ficava em cima da oficina de caixões. Bati com o sapato no chão e lá de baixo bateram de volta. Durmo de luz acesa.', 'h3', 'medo'],
    ['Descer e ajudar a lixar', 'Fiquei em cima da oficina de caixões e não dormia. Desci e aprendi a lixar. Relaxa muito. Ganhei desconto para o futuro.', 'h6 i1', 'sono']]]]],
guia: ['O guia sumiu', 'G', 'O guia pediu cinco minutos há duas horas. O grupo tem dezenove pessoas e todas olham para você.', [
  ['Assumir o grupo', 'Alguém aponta para um prédio e pergunta o que é. Você não faz ideia.', [
    ['Inventar com convicção', 'O guia sumiu e eu assumi. Inventei a história de seis prédios e de uma princesa. Um senhor anotou tudo.', 'h7 m200', 'multidao'],
    ['Levar todos para almoçar', 'O guia sumiu e eu assumi. Levei dezenove pessoas para almoçar. É o ponto turístico que eu domino.', 'h6 b2', 'multidao']]],
  ['Procurar o guia', 'Ele está numa lanchonete, pedindo informação. Também está perdido.', [
    ['Sentar com ele', 'Achei o guia. Ele mora aqui há trinta anos e nunca soube voltar do centro. Pedimos mais uma porção.', 'h6 k1', 'guia'],
    ['Voltar de mãos dadas', 'Achei o guia perdido e voltei com ele pela mão. A turma aplaudiu. Ele também.', 'h5 k3', 'guia']]]]],
reforma: ['Em reforma', 'K', 'A atração mais famosa está coberta de tela verde até março. A placa pede desculpas em quatro línguas.', [
  ['Tirar a foto assim mesmo', 'Um pedreiro acena lá de cima e oferece um capacete.', [
    ['Subir', 'Estava tudo em reforma. O pedreiro deixou eu subir e rebocar um pedaço. Se cair, fui eu.', 'h8', 'reforma'],
    ['Pedir para ele sair da foto', 'Estava tudo em reforma. Pedi para o pedreiro sair da minha foto e ele pediu para eu sair da obra dele.', 'h4', 'reforma']]],
  ['Procurar um cartão antigo', 'O vendedor tem um de 1987, sem a tela, e cobra {$90}.', [
    ['Pagar', 'Estava tudo em reforma. Comprei uma foto de 1987 e segurei na frente do olho. Ficou igual.', 'h5 m-90', 'reforma'],
    ['Desenhar por conta própria', 'Estava tudo em reforma, então desenhei como deve ser. [c:{q} disse que ficou parecido com uma geladeira.|Ficou parecido com uma geladeira.]', 'h5', 'reforma']]]]],
nuvem: ['A vista', 'A', 'Você subiu quatrocentos degraus e chegou à vista mais bonita da viagem. Ela está dentro de uma nuvem.', [
  ['Esperar abrir', 'Três horas depois, a nuvem continua. Passa um vendedor de binóculo.', [
    ['Comprar o binóculo', 'Subi quatrocentos degraus e a vista era uma nuvem. Comprei um binóculo. Vi a nuvem de perto.', 'h5 m-80', 'neblina'],
    ['Descrever para quem chega', 'Não dava para ver nada, então fiquei descrevendo a vista para quem chegava. Uma moça chorou.', 'h7 k1', 'neblina']]],
  ['Fotografar a nuvem', 'Um casal pede que você tire a foto deles também. Não dá para ver o casal.', [
    ['Caprichar na foto', 'Tirei foto de um casal dentro de uma nuvem. Eles amaram. Ninguém aparece.', 'h6 k1', 'neblina'],
    ['Descer e comer pastel', 'A vista estava dentro de uma nuvem. O pastel lá de baixo agora está dentro de mim. Achei justo.', 'h6', 'neblina']]]]],
protetor: ['Fator três', 'P', 'O protetor solar que você comprou na barraca diz “fator 3, sabor coco”.', [
  ['Passar assim mesmo', 'No fim do dia você está da cor do guarda-sol.', [
    ['Passar iogurte', 'O protetor era sabor coco. Fiquei da cor do guarda-sol e passei iogurte. Um cachorro me fez companhia até as dez.', 'h4 s-2', 'queimado:todos'],
    ['Dizer que é bronzeado', 'Estou da cor do guarda-sol e digo que é bronzeado. Um carro parou para mim achando que eu era o sinal.', 'h6 s-2', 'queimado']]],
  ['Ficar só na sombra', 'A sombra do guarda-sol anda. Você foi atrás e agora está sentad[g:o|a] com outra família.', [
    ['Ficar para o almoço', 'A sombra andou, eu fui junto e acabei no almoço de outra família. Esse da frente é o tio Osvaldo. Gostei dele.', 'h7', 'penetra'],
    ['Voltar para o sol', 'Fiquei na sombra até a sombra ir embora. Depois fiquei no sol até a pele ir embora.', 'h3 s-2', 'queimado']]]]],
ladrao: ['O assalto', 'B', '{v0} rouba a sua coxinha e para a dois metros, olhando nos seus olhos.', [
  ['Negociar', 'Você oferece metade. O bicho chama os amigos.', [
    ['Entregar tudo', '{v0} roubou a minha coxinha. Tentei negociar e perdi também o suco, o boné e a razão.', 'h5', 'bicho:{v1}'],
    ['Correr', '{v0} me roubou e eu é que corri. Fui perseguid[g:o|a] por três quadras. Tem vídeo, não procurem.', 'h5 s1', 'medo']]],
  ['Fingir que era presente', 'No dia seguinte ele está na sua janela, na hora do café.', [
    ['Servir o café', '{v0} roubou a minha coxinha e agora toma café comigo. Estamos indo com calma.', 'h7 k2', 'bicho:{v1}'],
    ['Fechar a cortina', '{v0} me roubou no primeiro dia e voltou em todos os outros. Fechei a cortina. Ele sabe abrir cortina.', 'h4', 'bicho:{v1}']]]],
  c => { const a = { foz: ['Um quati', 'quati'], fazenda: ['Uma galinha', 'galinha'], zoo: ['Um quati', 'quati'], cachoeira: ['Um quati', 'quati'], bonito: ['Um quati', 'quati'] }[c.i] || (/P/.test(c.d.tg) ? ['Uma gaivota', 'gaivota'] : ['Um pombo', 'pombo']); return [[a[0]], [a[1]]]; }],
chuva: ['Cinco dias de chuva', 'PM', 'Chove desde que vocês chegaram. A previsão é um desenho de nuvem repetido cinco vezes.', [
  ['Ir de capa assim mesmo', 'O salva-vidas avisa que o passeio está fechado por excesso de água.', [
    ['Ir com o salva-vidas tomar chá', 'Choveu os cinco dias. Fiquei amig[g:o|a] do salva-vidas. Ele não sabe nadar e me pediu segredo.', 'h6', 'chuva'],
    ['Entrar na água', 'Choveu os cinco dias e entrei na água de capa. Lá dentro estava mais seco.', 'h6 s-1', 'chuva']]],
  ['Jogar baralho com a dona da pousada', 'Ela rouba no jogo. Todo mundo sabe e ninguém fala.', [
    ['Denunciar', 'Choveu os cinco dias. Acusei a dona da pousada de roubar no baralho. O café da manhã subiu doze reais.', 'h3 m-60', 'chuva'],
    ['Pedir para aprender', 'Choveu os cinco dias e a dona da pousada me ensinou a roubar no baralho. Não joguem comigo.', 'h7 i1', 'chuva']]]]],
placa: ['O nome na placa', 'V', 'No desembarque, um motorista segura uma placa: {v0}. Ninguém aparece.', [
  ['Dizer que é você', 'O carro para num auditório lotado. Sua palestra começa em dez minutos.', [
    ['Subir no palco', 'Entrei no carro de um tal de {v1} e tive que dar a palestra dele. Falei quarenta minutos sobre solda. Aplaudiram de pé.', 'h8 m400 k-1', 'nome:{v0}'],
    ['Fugir pela cozinha', 'Entrei no carro de um tal de {v1}, fugi da palestra dele pela cozinha e jantei muito bem no caminho.', 'h6', 'roupa:garcom']]],
  ['Esperar o seu motorista', 'Três horas depois, no saguão, só sobraram você e a moça da limpeza.', [
    ['Ajudar a varrer', 'Esqueceram de me buscar no aeroporto. Varri o saguão com a Neide e trocamos uma receita de pudim.', 'h5 k3', 'sono'],
    ['Escrever a própria placa', 'Ninguém veio me buscar. Escrevi o meu nome numa placa e fiquei segurando. Me reconheci na hora.', 'h6', 'nome:{EU}']]]],
  [['SR. JOSIAS', 'DR. VANDERLEI', 'PROF. ADEMIR'], ['Josias', 'Vanderlei', 'Ademir']]],
sofa: ['A lembrancinha', 'T', 'Você entrou na loja para usar o banheiro. O vendedor serviu chá, elogiou o seu gosto, e agora {v0} está no seu nome.', [
  ['Levar no colo', 'No embarque, perguntam se aquilo é bagagem de mão.', [
    ['Dizer que é um travesseiro', 'Comprei {v0} sem querer. Declarei como travesseiro. Passou.', 'h7', 'carga:{v1}'],
    ['Pagar o excesso', 'Comprei {v0} sem querer. O excesso de bagagem custou mais que a loja. [c:{q} não fala comigo desde o portão 6.|Não falo comigo desde o portão 6.]', 'h3 m-500', 'carga:{v1}']]],
  ['Voltar para devolver', 'O vendedor se emociona, serve mais chá e mostra a geladeira.', [
    ['Levar a geladeira também', 'Voltei para devolver {v0} e saí com uma geladeira. O chá dele é muito bom.', 'h5 m-700', 'carga:geladeira'],
    ['Sair correndo', 'Paguei por {v0} e saí correndo sem levar. No dinheiro eu perdi. No resto, ganhei.', 'h5 m-200', 'medo']]]],
  [['um sofá', 'uma televisão de tubo', 'um ventilador', 'um violão sem corda', 'uma vassoura gigante'], ['sofa', 'tv', 'ventilador', 'violao', 'vassoura']]],
prato: ['O cardápio', 'L', 'O cardápio está em outra língua. O garçom espera e não ajuda.', [
  ['Apontar qualquer coisa', 'O prato chega. O prato tem olhos.', [
    ['Comer sem desviar o olhar', 'Apontei um prato qualquer e ele tinha olhos. Comi olhando nos dele. Foi o jantar mais sério da minha vida.', 'h6', 'medo'],
    ['Esconder no guardanapo', 'Apontei um prato qualquer e ele tinha olhos. Escondi no guardanapo. Está aqui no quarto e a gente evita se olhar.', 'h5', 'medo']]],
  ['Imitar uma galinha', 'O restaurante inteiro parou. Alguém começa a bater palma no ritmo.', [
    ['Ir até o fim', 'Imitei uma galinha para pedir frango. Veio frango, veio gorjeta e me chamaram para voltar na quinta.', 'h8 m150', 'bicho:galinha'],
    ['Sentar e pedir água', 'Imitei uma galinha para pedir frango e veio uma omelete. O garçom entendeu, só que pelo outro lado.', 'h5', 'emburra']]]]],
km214: ['Quilômetro 214', 'R', 'O motor faz um barulho, depois uma fumaça, depois nada. Vocês estão no quilômetro 214.', [
  ['Empurrar', 'Todo mundo empurra. O motorista ficou sentado, para dar apoio moral.', [
    ['Mandar o motorista descer', 'Quebramos no KM 214. Empurramos por três quilômetros com o motorista sentado. Quando ele desceu, o carro andou.', 'h5 s1', '', 'posto'],
    ['Empurrar até onde der', 'Nunca chegamos {em}. O fim de semana foi no posto do KM 214. A coxinha é boa e já sabem o meu nome.', 'h6 b3', '', 'posto']]],
  ['Esperar no posto', 'Tem rede, coxinha e um papagaio que xinga. O socorro chega em nove horas.', [
    ['Conversar com o papagaio', 'Passei nove horas num posto com um papagaio que xinga. Aprendi muito. Não posso repetir aqui.', 'h7', '', 'posto'],
    ['Pegar carona com as galinhas', 'O ônibus quebrou e cheguei {em} num caminhão de galinhas. Uma delas desembarcou comigo.', 'h7', 'bicho:galinha']]]]],
osvaldo: ['O homem das fotos', '*', 'Você olha as fotos da viagem. Em todas elas, no fundo, está o mesmo senhor de óculos escuros.', [
  ['Ir falar com ele', 'Ele abre o celular. Você aparece em todas as fotos dele.', [
    ['Trocar as fotos', 'Um senhor aparece em todas as minhas fotos e eu apareço em todas as dele. Chama Osvaldo. Trocamos as melhores.', 'h7', 'penetra'],
    ['Combinar uma escala', 'Tem um senhor em todas as minhas fotos. Conversamos. Ficou acertado que hoje ele sai do lado esquerdo.', 'h6', 'penetra']]],
  ['Ir para bem longe dele', 'Do outro lado da cidade, ele já está lá, sentado, comendo um milho.', [
    ['Sentar e dividir o milho', 'Fugi de um senhor que saía em todas as minhas fotos. Ele chegou antes. Agora a gente viaja junto, me parece.', 'h7', 'penetra'],
    ['Fotografar só o chão', 'Para fugir de um senhor, fotografei só o chão da viagem. Em três fotos aparece o sapato dele.', 'h5', 'torto']]]]],
esqui: ['O instrutor', 'F', 'O instrutor garante que é fácil. O instrutor tem nove anos.', [
  ['Descer a pista', 'Você desce de costas, sem querer. A plateia acha que é de propósito.', [
    ['Agradecer no final', 'Desci a montanha inteira de costas. Pediram bis. Quebrei o braço no bis.', 'h7 s-4', 'gesso'],
    ['Gritar por socorro', 'Desci a montanha de costas gritando socorro. Um menino de nove anos me salvou e pediu o meu lanche.', 'h5', 'medo']]],
  ['Ficar no chocolate quente', 'O banco do café é de gelo. Você escorrega sentad[g:o|a], com a xícara na mão.', [
    ['Dizer que foi na pista preta', 'Quebrei o braço na pista mais difícil. [c:{q} estava junto e vai confirmar.|Não tem testemunha, mas confiem.] Foi no banco do café.', 'h6 s-4', 'gesso'],
    ['Salvar a xícara', 'Caí do banco do café e não derramei uma gota. Foi a única manobra da viagem e ninguém filmou.', 'h7', '']]]]],
repelente: ['Repelente natural', 'M', 'O repelente é cem por cento natural. O moço da loja está coberto de picadas.', [
  ['Confiar no produto', 'Os mosquitos chegam em família, com os avós.', [
    ['Passar o vidro inteiro', 'O repelente era natural e os mosquitos adoraram. Um deles repetiu. Contei 114 e parei por tristeza.', 'h4 s-1', 'picada'],
    ['Dormir de roupa de mergulho', 'Os mosquitos daqui não respeitam repelente. Dormi de roupa de mergulho. Pela manhã, um deles usava o snorkel.', 'h6', 'roupa:mergulho:todos']]],
  ['Perguntar o que a vizinha usa', 'A vizinha usa um ventilador e um olhar.', [
    ['Comprar um ventilador', 'O que funciona contra mosquito é ventilador. Comprei um. Ele me acompanha na trilha com uma extensão.', 'h6 m-150', 'carga:ventilador'],
    ['Treinar o olhar', 'A vizinha espanta mosquito só com o olhar. Treinei três dias. Funcionou com um garçom.', 'h6', 'emburra']]]]],
voo: ['Voo cancelado', 'V', 'O voo foi cancelado. A companhia lamenta e oferece um biscoito.', [
  ['Aceitar o biscoito', 'É um biscoito para cada dois passageiros.', [
    ['Dividir com um estranho', 'Cancelaram o voo e me deram meio biscoito. Dividi o resto da noite com um estranho e o casaco dele.', 'h4 k2', 'sono'],
    ['Guardar para provar', 'Cancelaram o voo e me deram meio biscoito. Guardei como prova. Mandei emoldurar.', 'h5', 'sono']]],
  ['Fazer um discurso no balcão', 'As pessoas sobem nas malas. Agora vocês são um movimento.', [
    ['Liderar', 'Cancelaram o voo, fiz um discurso e virei líder de um movimento. Conseguimos o segundo biscoito.', 'h8 k1', 'multidao'],
    ['Passar a liderança', 'Cancelaram o voo e comecei uma revolta sem querer. Passei a liderança para um dentista e fui dormir no chão.', 'h5', 'sono']]]]],
casorio: ['A festa errada', 'H', 'Você entra no salão errado do hotel. É um casamento, e já te deram um prato.', [
  ['Ficar para dançar', 'A música para. Pedem um discurso da família do noivo e olham para você.', [
    ['Discursar', 'Entrei num casamento por engano e me pediram um discurso. Chorei. Os noivos choraram. Ninguém sabe quem eu sou.', 'h9', 'roupa:gala'],
    ['Puxar o parabéns', 'Entrei num casamento por engano, me pediram um discurso e puxei o parabéns. Cantaram até o fim.', 'h7', 'multidao']]],
  ['Levar o prato para o quarto', 'No corredor você cruza com a noiva, fugindo com outro prato.', [
    ['Dividir o elevador', 'Peguei comida num casamento que não era o meu e dei carona de elevador para a noiva. Ela parecia aliviada.', 'h7', 'medo'],
    ['Levar ela de volta', 'Encontrei uma noiva fugindo com um prato de camarão. Conversamos. Ela voltou. O camarão ficou.', 'h6 k3', '']]]]],
museu: ['Não toque', 'K', 'Você encostou de leve numa parede do museu. Um alarme toca em três idiomas.', [
  ['Levantar as mãos', 'O segurança pergunta o que você achou da obra.', [
    ['Falar em “tensão”', 'Encostei numa parede e tocou um alarme. Falei em “tensão entre o vazio e o reboco”. Me ofereceram uma vaga.', 'h7 i2', 'multidao'],
    ['Confessar que não entendeu', 'Encostei numa parede do museu. Era só a parede. O segurança também não entende nada ali e me agradeceu.', 'h6 k1', '']]],
  ['Ficar parad[g:o|a] como estátua', 'Um grupo de turistas para na sua frente e lê a plaquinha ao lado.', [
    ['Continuar parad[g:o|a]', 'Tocou o alarme do museu e fingi que era estátua. Fui muito fotografad[g:o|a]. Uma criança disse que eu parecia triste.', 'h8', 'multidao'],
    ['Piscar', 'Fingi que era estátua no museu e pisquei para um senhor. Ele pediu para sentar.', 'h6 k-1', 'medo']]]]],
dedo: ['A foto', '*', 'Você pede a um estranho que tire a foto. Ele segura a câmera como quem segura um peixe.', [
  ['Explicar o botão', 'Ele diz que é fotógrafo profissional e se ofende.', [
    ['Pedir desculpas e posar', 'Pedi para um moço tirar a foto. Saiu o dedo dele. É um bom dedo, não vou mentir.', 'h6', 'dedo'],
    ['Pedir a carteirinha', 'Duvidei de um fotógrafo profissional e ele fez isto de propósito. Guardei. A luz está ótima.', 'h5', 'torto']]],
  ['Só sorrir e torcer', 'Ele diz “mais uma” dezoito vezes e vai andando para trás.', [
    ['Acompanhar', 'O moço que ia tirar a foto foi recuando e a gente foi atrás. Andamos dois bairros. Conhecemos a mãe dele.', 'h7', 'torto'],
    ['Pedir a câmera de volta', 'Um moço tirou dezoito fotos nossas. Em dezessete, o dedo dele. Esta aqui também.', 'h5', 'dedo']]]]],
aquario: ['No fundo', 'P', 'O seu celular cai na água e desce devagar, tocando.', [
  ['Mergulhar', 'Lá embaixo, um peixe grande já está olhando a tela.', [
    ['Disputar com o peixe', 'O celular caiu na água e um peixe pegou primeiro. Briguei. Ele tem as minhas fotos e eu tenho uma cicatriz.', 'h6 s-1 m-300', ''],
    ['Deixar para ele', 'O celular caiu na água. Deixei com um peixe. Se alguém receber uma mensagem só com bolhas, é ele.', 'h7 m-300', '']]],
  ['Atender de longe', 'Do fundo vem a voz abafada de alguém perguntando se você está bem.', [
    ['Gritar que está', 'O celular caiu na água tocando. Gritei da margem que estava tudo bem. Do fundo responderam “que bom”.', 'h7 m-300', ''],
    ['Agradecer o silêncio', 'O celular está no fundo da água desde segunda. Dormi oito horas, li um livro e vi uma nuvem. Ninguém morreu.', 'h9 m-300', '']]]]],
cama: ['O quarto', 'H', 'O quarto “com vista” tem uma janela que dá para outro quarto. Do lado de lá, um senhor de pijama acena.', [
  ['Acenar de volta', 'Ele levanta uma plaquinha: “CAFÉ ÀS 7?”.', [
    ['Aceitar', 'A vista do quarto era o quarto da frente. Tomo café todo dia às sete com um senhor de pijama, cada um na sua janela.', 'h8', 'penetra'],
    ['Responder “às 8”', 'A vista do quarto era um senhor de pijama. Negociamos o café por plaquinha. Ele é duro. Ficou 7h40.', 'h7', 'penetra']]],
  ['Reclamar na recepção', 'A recepção oferece um quarto com vista para o mar, para a rua ou para o ar-condicionado central.', [
    ['O ar-condicionado', 'Troquei de quarto e escolhi a vista para o ar-condicionado. Ele range uma música. Já sei a letra.', 'h4', 'sono'],
    ['Voltar para o senhor', 'Reclamei da vista, vi as outras opções e voltei para o senhor de pijama. Ele tinha guardado um pão para mim.', 'h8 k2', 'penetra']]]]],
troco: ['Banheiro pago', 'CL', 'O banheiro só aceita moeda. Você tem uma nota de cem e pouco tempo.', [
  ['Pedir moeda na rua', 'Em quatro minutos você juntou o bastante para o banheiro e para um sorvete.', [
    ['Banheiro primeiro', 'Pedi moeda na rua para o banheiro. Sobrou para um sorvete. Foi o meu melhor horário de trabalho em anos.', 'h7 m40', ''],
    ['Sorvete primeiro', 'Pedi moeda para o banheiro e gastei num sorvete. Não recomendo a ordem.', 'h4', 'emburra']]],
  ['Pular a catraca', 'Do outro lado está a zeladora, de braços cruzados, com um rodo.', [
    ['Oferecer a nota de cem', 'Paguei cem para usar um banheiro. Fiquei quarenta minutos para fazer valer.', 'h5 m-100', ''],
    ['Pegar o rodo e ajudar', 'Pulei a catraca do banheiro e a zeladora me deu um rodo. Terminei o turno dela. Tenho crachá.', 'h7 k3', 'roupa:zelador']]]]],
conhecido: ['Mundo pequeno', 'VC', 'Longe de casa, no meio da multidão, alguém grita o seu apelido de infância.', [
  ['Virar para ver', 'É a sua professora da segunda série. Ela lembra de tudo.', [
    ['Pedir desculpas, com atraso', 'Encontrei a minha professora da segunda série {em}. Pedi desculpas. Ela disse que ainda tem a cadeira.', 'h7 k2', 'penetra'],
    ['Mostrar a letra', 'Encontrei a minha professora da segunda série {em}. Ela corrigiu este cartão antes de eu mandar. Tirei sete.', 'h8', '']]],
  ['Andar mais rápido', 'A pessoa também anda mais rápido. E sabe o seu nome completo.', [
    ['Entrar numa igreja', 'Fugi de alguém que me conhecia e entrei numa igreja. Era a missa. Li a segunda leitura.', 'h6 k3', ''],
    ['Parar e encarar', 'Alguém me perseguiu {em} gritando o meu nome. Era o moço do hotel com a minha carteira. Eu corro bem.', 'h7', 'medo']]]]],
aposta: ['O cassino', '', 'Você põe uma ficha na máquina só para dizer que pôs. A máquina começa a tocar.', [
  ['Comemorar alto', 'Você ganhou {$900}. Um senhor de terno sugere que você continue.', [
    ['Parar agora', 'Ganhei na primeira ficha e fui embora. O cassino inteiro ficou olhando. Ninguém tinha visto alguém fazer isso.', 'h9 m900', 'multidao'],
    ['Continuar', 'Ganhei na primeira ficha. Perdi nas outras duzentas. O senhor de terno me deu um pente.', 'h3 m-600', 'emburra']]],
  ['Sair de fininho', 'A máquina continua tocando. As fichas caem no chão, atrás de você.', [
    ['Voltar e catar', 'Ganhei no cassino e me assustei com o barulho. Voltei de quatro catando as fichas. Foi uma noite elegante.', 'h7 m700', 'roupa:gala'],
    ['Deixar para quem achar', 'Ganhei no cassino, me assustei e fui embora. Uma senhora de andador ficou com tudo. Ela me manda um cartão por ano.', 'h6 k6', '']]]], null, c => c.i === 'vegas' && c.id >= 18],
frangosumiu: ['O frango', '', 'Vocês chegaram à praia às nove. O frango sumiu às nove e cinco.', [
  ['Interrogar todo mundo', 'Todos estão com a boca brilhando. Inclusive você.', [
    ['Confessar', 'O frango sumiu às nove e cinco. Interroguei a família inteira. Fui eu, no caminho, sem perceber.', 'h7 b2', ''],
    ['Culpar o Osvaldo da barraca ao lado', 'O frango sumiu e acusei o moço da barraca ao lado. Ele trouxe outro, maior, e não disse nada. Que classe.', 'h7 k-1', 'penetra']]],
  ['Seguir o cachorro', 'O cachorro leva você a outro frango, de outra família, ainda quente.', [
    ['Pedir uma coxa', 'Perdi um frango e ganhei uma família. Eles fazem farofa com banana. Volto no próximo feriado.', 'h9', 'penetra'],
    ['Avisar a família do outro frango', 'Avisei uma família que o frango deles corria perigo. O cachorro agora me olha como traidor[g:|a].', 'h5 k3', '']]]], null, c => c.i === 'frango'],
tiapergunta: ['A pergunta', '', 'A tia serve o terceiro prato, senta na sua frente e pergunta: “E aí, {v0}?”', [
  ['Repetir para não responder', 'Você está no quinto prato. Ela continua esperando.', [
    ['Pedir o sexto', 'Comi seis pratos para não responder à tia. Ela concluiu sozinha que é verme.', 'h6 s-1', ''],
    ['Engasgar de propósito', 'Fingi um engasgo para fugir da tia. Ela me virou de cabeça para baixo na frente da rua toda.', 'h6', 'emburra']]],
  ['Devolver a pergunta', 'Ela pousa a colher. Ninguém nunca tinha perguntado isso para ela.', [
    ['Ouvir até o fim', 'Fiz à tia a pergunta que ela me faz. Ela falou até as duas da manhã. Teve um trapezista, e ninguém sabia.', 'h9 k3', ''],
    ['Oferecer pudim', 'Fiz à tia a pergunta que ela me faz. Ela mudou de assunto e pôs mais pudim. Agora a gente se entende.', 'h8', '']]]], c => [[c.casado ? (c.filhos ? 'e o próximo, é para quando' : 'e o neném, é para quando') : c.id < 17 ? 'já sabe o que vai ser na vida' : 'e o casamento, sai quando']], c => c.i === 'tia'],
onda: ['Reclamação', '', 'O vizinho de baixo sobe a escada. A sua piscina de plástico está fazendo onda no teto dele.', [
  ['Convidar ele para entrar', 'Ele aceita. Entra de sapato.', [
    ['Não comentar o sapato', 'O vizinho veio reclamar da piscina e acabou dentro dela, de sapato. Foi o feriado inteiro assim. Ninguém falou nada.', 'h9 k2', 'penetra'],
    ['Oferecer um chinelo', 'O vizinho veio reclamar da piscina. Emprestei um chinelo. Nunca mais vi o chinelo, mas ganhei um vizinho.', 'h7 k2', 'penetra']]],
  ['Esvaziar a piscina', 'São mil litros e um ralo do tamanho de uma moeda.', [
    ['Abrir assim mesmo', 'Esvaziei a piscina da laje. Molhei quatro andares, um varal e um batizado. Mando este cartão da portaria.', 'h4 m-200', 'medo'],
    ['Esvaziar de canudinho', 'O vizinho mandou esvaziar a piscina. Começamos de canudinho na sexta. É domingo e estamos felizes.', 'h7 b3', '']]]], null, c => c.i === 'laje'],
queijo: ['Parada técnica', '', 'O ônibus para “quinze minutinhos” numa loja de queijo. Já faz uma hora e quarenta.', [
  ['Comprar um queijo', 'O Valdir ganha uma porcentagem e pisca para você.', [
    ['Piscar de volta', 'Pisquei para o Valdir na loja de queijo e agora sou sóci[g:o|a]. Levo um grupo em março. Vagas abertas.', 'h7 m150', 'multidao'],
    ['Pedir a sua parte', 'Descobri que o Valdir ganha por queijo. Pedi a minha parte. Recebi em queijo.', 'h6', '']]],
  ['Assumir a direção', 'A chave está na ignição e quarenta aposentados batem palma.', [
    ['Dar uma volta no pátio', 'Dirigi o ônibus da excursão por onze metros. Quarenta aposentados gritaram o meu nome. Podem me enterrar.', 'h10', ''],
    ['Só buzinar', 'Buzinei o ônibus da excursão e o Valdir saiu correndo da loja com um provolone na mão. Fomos embora na hora.', 'h8', '']]]], null, c => c.i === 'excursao' && c.id >= 16],
barulho: ['Barulho lá fora', '', 'São três da manhã. Alguma coisa respira do lado de fora da barraca.', [
  ['Sair para ver', 'É uma vaca. Ela está com o seu pão.', [
    ['Dividir o pão', 'Às três da manhã uma vaca entrou na nossa barraca. Dividimos o pão. Ela ficou com o saco de dormir.', 'h7', 'sono'],
    ['Pedir o pão de volta', 'Discuti com uma vaca às três da manhã por causa de um pão de forma. Ela argumenta melhor.', 'h6', 'sono']]],
  ['Fingir que não tem ninguém', 'A respiração responde com um espirro.', [
    ['Dizer “saúde”', 'Alguém respirava do lado de fora da barraca. Espirrou, eu disse “saúde”, e disseram “obrigado”. Não dormi mais.', 'h7', 'medo'],
    ['Oferecer a barraca', 'De madrugada ofereci a barraca para quem estava lá fora, de medo. Era o dono do camping, cobrando a diária.', 'h5 m-50', 'medo']]]], null, c => c.i === 'camping'],
peixinho: ['O peixe', '', 'Depois de seis horas, você pega um peixe de nove centímetros. A máquina está pronta.', [
  ['Segurar bem perto da câmera', 'O pescador do barco ao lado está rindo. O dele tem sete.', [
    ['Convidar para uma foto conjunta', 'Peguei um peixe enorme. Na foto parece menor porque eu estou longe. O do outro moço também.', 'h7', 'penetra'],
    ['Aumentar com as mãos', 'O peixe tinha este tamanho. Se a foto não mostra, a culpa é da foto.', 'h7', 'torto']]],
  ['Devolver para a água', 'O peixe para, olha para trás e parece que agradece.', [
    ['Acenar', 'Devolvi o meu único peixe. Ele acenou. Eu acenei. [c:{q} pediu para eu tomar água.|Bebi um pouco de água.]', 'h8 k3', ''],
    ['Pedir três desejos', 'Soltei o peixe e fiz três pedidos, por garantia. Já ganhei uma dor nas costas. Faltam dois.', 'h7', '']]]], null, c => c.i === 'pescaria'],
leao: ['De costas', '', 'Faz duas horas que o leão está de costas. Ninguém vai embora.', [
  ['Assobiar', 'O leão mexe uma orelha. A multidão aplaude.', [
    ['Assobiar mais alto', 'Assobiei para o leão e ele virou. Me olhou, pensou, e virou de costas de novo. Senti que perdi um emprego.', 'h7', 'multidao'],
    ['Agradecer a orelha', 'Esperei três horas para ver o leão e vi uma orelha. Era uma orelha muito boa.', 'h6', 'multidao']]],
  ['Virar de costas também', 'Aos poucos, todo mundo se vira. O leão fica curioso.', [
    ['Não olhar', 'Viramos todos de costas para o leão. Dizem que ele virou. Ninguém viu, por uma questão de princípio.', 'h9', ''],
    ['Olhar só um pouquinho', 'Dei as costas ao leão e espiei. Ele estava espiando também. Ficou entre nós.', 'h9', '']]]], null, c => c.i === 'zoo' || c.i === 'safari'],
talvez: ['O carimbo', '', 'Na fronteira da Bobônia, o guarda abre o seu passaporte e pergunta: “Vem ou vai?”', [
  ['“Venho”', 'Ele carimba “TALVEZ” e pede que você assine embaixo.', [
    ['Assinar', 'Assinei um papel na fronteira da Bobônia. Descobri que virei vereador[g:|a]. Tomo posse na sexta.', 'h8', 'roupa:gala'],
    ['Perguntar o que é', 'Perguntei ao guarda da Bobônia o que eu estava assinando. Ele também nunca tinha lido. Lemos juntos. É uma receita.', 'h8 k1', '']]],
  ['“Vou”', 'Ele agradece a visita e abre a porta de saída.', [
    ['Sair e entrar de novo', 'Fui e voltei quatro vezes na fronteira da Bobônia. Tenho o recorde de turista do ano. Teve banda.', 'h9', 'multidao'],
    ['Ficar na porta', 'Passei as férias na porta da Bobônia, porque eu não vinha nem ia. A sombra é boa e tem pastel.', 'h7', '']]]], null, c => c.i === 'bobonia'],
gravidade: ['Sem peso', '', 'Seu café saiu da xícara e está indo na direção do painel de controle.', [
  ['Beber no ar', 'Você persegue a gota de boca aberta. O comandante filma.', [
    ['Ir até o fim', 'Persegui um café pela nave de boca aberta. Bebi. Aplaudiram em três fusos horários.', 'h12', ''],
    ['Fingir que é exercício', 'Persegui um café pela nave de boca aberta e disse que era exercício. Agora é obrigatório, às seis.', 'h10', '']]],
  ['Avisar o comandante', 'Ele diz, com calma, que aquele botão ninguém nunca apertou.', [
    ['Segurar o café com a mão', 'Queimei a mão para salvar a nave de um café. O comandante me deu um pin. O pin saiu flutuando.', 'h10 s-1 k3', 'medo'],
    ['Olhar pela janela, por via das dúvidas', 'O café apertou o botão que ninguém apertava. Acendeu uma luz e tocou um forró. Dançamos em volta da Terra.', 'h14', '']]]], null, c => c.i === 'espaco'],
xixi: ['Precisa ir', '', '{k} avisa que precisa de banheiro. Avisa no ponto mais longe de qualquer banheiro.', [
  ['Correr com {k} no colo', 'Você acha um banheiro. {k} diz que passou a vontade.', [
    ['Insistir', 'Corri um quilômetro com {k} no colo. Passou a vontade na porta. Voltou a vontade na volta. Conheço a cidade inteira.', 'h6 s1', 'sono'],
    ['Aproveitar a viagem', 'Corri um quilômetro para levar {k} ao banheiro. {k} não quis. Eu quis. Valeu pela família.', 'h7', '']]],
  ['Pedir para segurar', '{k} concorda. {k} tem uma cara de quem concorda e não garante.', [
    ['Confiar', 'Pedi para {k} segurar e confiei. Compramos uma calça {em}. É muito bonita e tem o nome da cidade.', 'h5 m-80', 'emburra'],
    ['Cantar para distrair', 'Cantei quarenta minutos para {k} esquecer do banheiro. Funcionou com {k}. Eu precisei ir.', 'h7 b2', '']]]], null, c => !!c.k && !(c.ik > 6)],
piscina: ['Só a piscina', '', 'Você atravessou o mapa para {k} conhecer {o}. {k} só quer a piscina do hotel.', [
  ['Explicar o valor da cultura', '{k} ouve tudo com atenção, de boia.', [
    ['Entrar na piscina', 'Viemos até aqui e {k} só quis a piscina do hotel. Entrei para convencer. Faz quatro dias que estou convencid[g:o|a].', 'h9 b4', ''],
    ['Levar a boia para o passeio', 'Fizemos o passeio com {k} de boia. Três pessoas perguntaram se ia ter enchente.', 'h7 b2', '']]],
  ['Ir para a piscina de uma vez', 'Da piscina dá para ver tudo, se você ficar na ponta do pé.', [
    ['Ficar na ponta do pé', 'Vi tudo da piscina do hotel, na ponta do pé. {k} me avisava quando vinha onda.', 'h8 b4', ''],
    ['Narrar para {k}', 'Fiquei na piscina contando para {k} a história do lugar. Inventei um dragão. Ele agora é o que {k} mais gostou daqui.', 'h9 b5 i1', '']]]], null, c => !!c.k && /H/.test(c.d.tg)],
bebe: ['Colo coletivo', '', '{k} chora no ônibus, no trem ou no avião. Você já perdeu a conta de qual é este.', [
  ['Cantar baixinho', 'A fileira de trás canta junto. Alguém faz a segunda voz.', [
    ['Reger', '{k} chorou e eu cantei. Cantaram junto. Quando {k} dormiu, ninguém quis parar. Fizemos três músicas.', 'h9 b3', 'sono'],
    ['Pedir silêncio aos cantores', '{k} finalmente dormiu e passei a viagem mandando adultos calarem a boca. Foi terapêutico.', 'h7', 'sono']]],
  ['Passar para uma senhora de confiança', '{k} para na hora e dorme no colo dela. A senhora também dorme.', [
    ['Esperar os dois acordarem', 'Uma senhora pegou {k} no colo e os dois dormiram. Perdemos o ponto. Ninguém teve coragem.', 'h8', 'sono'],
    ['Dormir também', 'Uma senhora fez {k} dormir em dez segundos. Dormi junto. Acordei no ombro do marido dela.', 'h8 s2', 'penetra']]]], null, c => !!c.bb],
vidro: ['Cuidado, frágil', '', 'O grupo descobriu a sua idade. Agora três pessoas seguram o seu braço em cada degrau.', [
  ['Deixar segurar', 'Você tem seis braços à disposição, uma cadeira e um leque.', [
    ['Pedir um sorvete também', 'Descobriram que tenho {idade} anos e agora me carregam. Tenho leque, cadeira e um rapaz só para o sorvete. Devia ter falado antes.', 'h10', ''],
    ['Trocar de lugar com quem segura', 'Me seguravam em cada degrau. A moça que segurava estava pior que eu. Trocamos no terceiro andar.', 'h8 k3', '']]],
  ['Chamar todo mundo para dançar', 'São quatro da manhã. O grupo pede para sentar.', [
    ['Só mais uma', 'Me deram a poltrona da frente por causa da idade. Às quatro da manhã eu dançava e eles imploravam para ir embora.', 'h12 s-1', 'sono'],
    ['Deixar as crianças irem dormir', 'Aos {idade}, fechei o baile. Mandei os de quarenta para a cama às duas. Eles têm coluna.', 'h11', '']]]], null, c => c.id >= 66],
mesa1: ['Mesa para um', '', 'O garçom pergunta se tem mais alguém para chegar. Não tem. O restaurante inteiro faz cara de pena.', [
  ['Pedir a melhor mesa', 'Ele leva você para a mesa da janela e retira a segunda cadeira com muito cuidado.', [
    ['Pedir a cadeira de volta', 'Jantei sozinh[g:o|a] na melhor mesa. Pedi a cadeira de volta e pus a sobremesa nela. Foi ótima companhia.', 'h9', ''],
    ['Brindar com a janela', 'Mesa para um, na janela. Brindei com o meu reflexo. Ele também gostou do vinho.', 'h8', '']]],
  ['Dizer que a pessoa está atrasada', 'Às dez, o garçom senta e segura a sua mão.', [
    ['Contar a verdade', 'Inventei alguém atrasado para jantar. O garçom sentou para me consolar. Chama Ivo. Já não estou sozinh[g:o|a].', 'h8', 'penetra'],
    ['Chorar um pouco, pela sobremesa', 'Fingi que levei um bolo no restaurante. Ganhei sobremesa, café e um abraço da cozinha. Amanhã vou em outro.', 'h9 k-2', '']]]], null, c => c.so && c.id >= 18 && /[CHL]/.test(c.d.tg)],
camas: ['Suíte de casal', '', 'A suíte de lua de mel tem duas camas de solteiro e um quadro de um santo muito sério.', [
  ['Juntar as camas', 'De madrugada elas se afastam, cada uma para um lado.', [
    ['Cair no vão com dignidade', 'Lua de mel em duas camas de solteiro. Juntamos. De madrugada elas se separaram. A gente caiu no vão, mas caiu junto.', 'h11 b5', 'sono'],
    ['Amarrar com o lençol', 'Amarramos as duas camas com lençol. A arrumadeira desfez. Amarramos de novo. Ela deixou um bilhete com um nó melhor.', 'h10 b4', '']]],
  ['Virar o santo para a parede', 'No dia seguinte o santo está de frente de novo.', [
    ['Pedir desculpas ao santo', 'Tem um santo na parede da nossa suíte. Viramos de costas, ele virou de volta. Agora a gente dá boa-noite e ele não se mete.', 'h11 b4', 'medo'],
    ['Trocar de quarto', 'Trocamos a suíte por um quarto simples por causa de um santo. No quarto novo tinha outro. Este sorri.', 'h9 b4', '']]]], null, c => c.lua],
palmas: ['Todo mundo sabe', '', 'O garçom contou para o hotel que é lua de mel. Agora batem palma cada vez que vocês passam.', [
  ['Acenar', 'No terceiro dia tem um arco de flores na porta do elevador.', [
    ['Passar pelo arco', 'O hotel inteiro sabe da lua de mel. Já passamos por três arcos, duas chuvas de arroz e uma senhora que chora todo dia às nove.', 'h11 b4', 'multidao'],
    ['Subir pela escada', 'Fugimos dos aplausos pela escada de serviço. Lá estavam a lavanderia inteira e um bolo.', 'h11 b5', 'multidao']]],
  ['Dizer que são primos', 'O silêncio no restaurante é muito grande.', [
    ['Explicar melhor', 'Para fugir das palmas, dissemos que éramos primos. Foi pior. Mostramos a certidão no bufê.', 'h9 b3', 'medo'],
    ['Beijar assim mesmo', 'Dissemos no hotel que éramos primos e depois a gente se beijou. Fomos transferidos para o bloco B, que é ótimo.', 'h10 b5', '']]]], null, c => c.lua],
sala: ['Sala 4', '', 'A reunião é numa sala sem janela. {O} fica do outro lado da parede.', [
  ['Fugir no intervalo', 'Você tem onze minutos e um crachá no pescoço.', [
    ['Ver tudo correndo', 'Vi {o} em onze minutos, de crachá. Recomendo. Não deu tempo de cansar.', 'h8', ''],
    ['Comprar um ímã e voltar', 'Viagem a trabalho. {De} eu vi uma rua, um pombo e este ímã. O pombo foi muito atencioso.', 'h6', '']]],
  ['Ficar até o fim', 'O slide 47 é uma foto da cidade lá fora. Alguém comenta que parece bonita.', [
    ['Pedir para voltar o slide', 'Conheci {o} pelo slide 47. Pedi para voltarem duas vezes. Foi o ponto alto.', 'h6 i1', '', 'sala'],
    ['Propor pauta única: almoço', 'Viagem a trabalho, sala sem janela. Propus discutir só o almoço. Aprovado por unanimidade. Vou ser promovid[g:o|a].', 'h8', '', 'sala']]]], null, c => c.tom === 'trabalho'],
chefe: ['Contenção de gastos', '', 'Para economizar, a empresa reservou um quarto só, para você e o chefe do departamento.', [
  ['Fingir que dormiu', 'Ele fala dormindo. Está falando do seu salário.', [
    ['Fazer perguntas', 'Dividi o quarto com o chefe. Ele fala dormindo e responde pergunta. Sei de tudo. Volto com aumento.', 'h9 m400', 'sono'],
    ['Pôr o travesseiro na cabeça', 'Dividi o quarto com o chefe. Ele fala dormindo e fecha contrato. Vendeu a filial às três da manhã.', 'h5', 'sono']]],
  ['Ir dormir no saguão', 'O chefe também está no saguão. Diz que você ronca.', [
    ['Pedir desculpas', 'Fui dormir no saguão para fugir do ronco do chefe. Ele já estava lá, fugindo do meu.', 'h7', 'sono'],
    ['Jogar dominó até amanhecer', 'O chefe e eu jogamos dominó no saguão até as cinco. Na reunião ninguém soube de nada. Estou 3 a 2.', 'h9', 'sono']]]], null, c => c.tom === 'trabalho'],
mapa: ['À direita', '', '{q} segura o mapa. Você segura a direção. O mapa é de outra cidade.', [
  ['Seguir o mapa', 'Vocês passam pela terceira vez na frente da mesma padaria.', [
    ['Entrar na padaria', '{q} leu o mapa errado e demos três voltas na mesma padaria. Na quarta, entramos. É a melhor padaria da minha vida.', 'h9 b4', ''],
    ['Pedir o mapa', 'Pedi o mapa para {q}. Ficamos quarenta minutos em silêncio, muito bem localizados.', 'h4 b-1', 'emburra']]],
  ['Perguntar para alguém', '{q} diz que vocês não estão perdidos. O senhor da calçada diz que estão.', [
    ['Ficar do lado de {q}', 'Um senhor disse que estávamos perdidos. Eu disse que não, por {q}. Dormimos numa cidade que não sei qual é.', 'h9 b6', 'sono'],
    ['Ficar do lado do senhor', 'Dei razão a um senhor na calçada, contra {q}. Ele se chama Osvaldo. Agora vamos nos falando, porque {q} não fala.', 'h5 b-2', 'penetra']]]], null, c => !!c.q && c.id >= 18 && /[RV]/.test(c.d.tg) && !['veneza', 'antartida', 'shopping', 'excursao', 'maldivas', 'noronha', 'amazonia', 'romaria', 'zoo'].includes(c.i)],
conta: ['Dividir por igual', '', 'A conta chega e tem três páginas. {q} garante que só tomou uma água.', [
  ['Dividir por igual', 'Alguém abre a calculadora. Alguém pergunta quem pediu lagosta.', [
    ['Confessar a lagosta', 'Dividimos a conta por igual e perguntaram da lagosta. Fui eu. Pedi escondid[g:o|a] e comi no banheiro. Me perdoaram.', 'h8 b2 m-150', ''],
    ['Olhar para o teto', 'Na conta tinha uma lagosta e ninguém assumiu. Faz três dias que a gente se observa.', 'h6', 'emburra']]],
  ['Cada um paga o seu', 'A água de {q} custou {$80}.', [
    ['Rir', '{q} jurou que só tomou uma água. A água custou {$80}. Vou contar isso no enterro.', 'h10 b2', ''],
    ['Pagar a água', 'Paguei a água de {q}, que custou {$80}. Passei a mandar mensagem às seis da manhã, como parte do pagamento.', 'h8 b5 m-80', '']]]], null, c => c.tom === 'amigos' && c.id >= 16 && !['camping', 'pescaria', 'cachoeira', 'antartida', 'laje', 'tia'].includes(c.i)],
casaco: ['O casaco', '', '{q} trouxe um casaco para você. Faz trinta e quatro graus.', [
  ['Vestir', '{q} diz que de noite esfria. De noite faz trinta e três.', [
    ['Dormir de casaco', '{q} trouxe casaco para mim num calor de 34 graus. Usei a viagem inteira. {q} estava feliz.', 'h8 b7', 'roupa:capuz'],
    ['Emprestar para {q}', '{q} trouxe casaco e fez 34 graus. Fiz [q:ele|ela] vestir. Durou quatro minutos. “É, não esfriou.” Foi histórico.', 'h9 b4', '']]],
  ['Dizer que já tem idade', '{q} dobra o casaco devagar e guarda, sem dizer nada.', [
    ['Pedir o casaco', 'Recusei um casaco num calor de 34 graus e me senti um monstro. Pedi de volta. Estou suando de amor.', 'h7 b7', 'roupa:capuz'],
    ['Abraçar', 'Fez 34 graus e {q} me trouxe um casaco. Aprendi que o casaco é o jeito que [q:ele|ela] tem de perguntar se estou bem.', 'h9 b9', '']]]], null, c => c.tom === 'pais' && c.id >= 14 && !/F/.test(c.d.tg)]
};

// ======================================================================
// O JEITO DE QUEM ESCREVE: cada companhia fecha o cartão de um modo
// ======================================================================
PT.FECHO = {
  familia: ['H|{k} gostou mais do elevador do hotel.', 'Contamos {k} de hora em hora. Sempre deu certo.', '{k} perguntou se faltava muito. Já estávamos voltando.', '{k} trouxe nove pedras. Todas têm nome.', '{k} dormiu na única parte paga do passeio.', 'H|P.S.: {k} assinou este cartão na mesa do hotel. Na mesa.', '{k} disse que foi a melhor viagem da vida del[k:e|a]. São {ik} anos de vida.', '{k} aprendeu uma palavra nova com o motorista.'],
  bebe: ['{k} não vai lembrar de nada. Eu não vou esquecer de nada.', '{k} dormiu em todos os passeios e acordou em todos os restaurantes.', 'Levamos onze fraldas, três mantas e nenhuma escova de dente.', '{k} sorriu para um desconhecido e ganhamos sobremesa.', 'A mala de {k} é maior que a nossa. {k} mede setenta centímetros.', '{k} comeu a passagem de volta. Só a pontinha.', 'Conhecemos três trocadores e uma igreja.', '{k} acenou para todo mundo, inclusive para as estátuas.'],
  so: ['Falei com três pessoas em quatro dias. Duas eram eu.', 'Tirei a minha foto com a máquina em cima de um muro. O muro caprichou.', 'Mudei o roteiro quatro vezes e ninguém reclamou.', 'H|Dormi atravessad[g:o|a] na cama. Recomendo.', 'Ri sozinh[g:o|a] no ônibus. Um senhor riu também, por educação.', 'Senti falta de alguém para dizer “olha lá”. Disse assim mesmo.', 'Pedi mesa para um. O garçom trouxe pão para dois. Comi por educação.', 'Entrei num museu para fugir da chuva e saí quando fechou.', 'Ninguém para dividir a sobremesa. Aguentei firme.', 'Conversei com um gato por vinte minutos. Ele discordou no fim.'],
  so60: ['Aos {idade}, ninguém me apressa. Sentei em todos os bancos da cidade.', 'Ninguém perguntou a que horas eu voltava. Voltei quando quis.', 'Aos {idade}, descobri que gosto de viajar no corredor.', 'Tomei sorvete antes do almoço. Quem é que vai me segurar?', 'Fiz tudo devagar e deu tempo de sobra.', '?{fil}Meus filhos acham que eu estou no médico.'],
  viuvo: ['CHL|Pedi duas sobremesas. Uma era a de {m}. Comi as duas.', 'Deixei o lado da janela para {m}. Fiquei com o corredor, como sempre.', '{m} ia reclamar do preço e depois ia adorar.', 'CHL|Guardei um guardanapo deste restaurante para {m}. É mania, eu sei.', 'Contei tudo para {m} antes de dormir. Demorou.'],
  trabalho: ['O relatório segue na segunda.', 'O crachá saiu em todas as fotos.', 'Pus o ímã de geladeira na nota da empresa, como material de escritório.', 'Aqui faz sol. É o que diz a janela do elevador.', 'O chefe pediu para dizer que foi produtivo. Foi produtivo.', 'Volto na quinta com três canetas e um torcicolo.'],
  lua: ['{q} ronca. Ninguém tinha me avisado. Casava de novo.', 'Já temos três piadas que ninguém mais vai entender.', 'H|Assinei a ficha do hotel com o sobrenome novo e errei.', 'Não vimos quase nada da cidade. Foi ótimo.', '{q} chama a toalha de “nossa toalha”. Acho que é isso.'],
  amigos: ['O que aconteceu no sábado fica no sábado. O domingo também, por garantia.', 'A gente se jurou que volta todo ano. Já estamos no terceiro ano que vem.', 'H|{q} perdeu a chave do quarto. No dia seguinte, perdeu o quarto.', 'Dividimos tudo por igual, menos a culpa.', 'Temos um grupo de mensagens novo e um segredo.', '{q} fala outra língua quando dorme.', 'Voltamos falando mal um do outro e marcando a próxima.', '{q} é quem guarda o dinheiro do grupo. Estamos preocupados.', 'V|Foram cinco malas. Voltaram quatro e um tapete.'],
  casal: ['{q} segurou a minha mão na descida. Na subida cada um que se vire.', 'A gente se perdeu, discutiu e achou um restaurante. Nessa ordem, como sempre.', '{q} leu todas as plaquinhas em voz alta. Todas.', '{q} disse que não queria sobremesa e comeu a minha.', 'Dividimos o fone. Ficou um ouvido para cada.', '{q} pediu informação para a única pessoa que também estava perdida.', '{q} disse “só mais uma foto” onze vezes. A décima segunda ficou boa.', 'Combinamos de não falar de trabalho. Durou até o café.', '{q} comprou um chapéu. Não vou comentar o chapéu.', 'Escolhemos o restaurante pela fila. A fila era do banheiro.'],
  antigo: ['{q} e eu ficamos uma hora em silêncio vendo o movimento. São {jt} anos treinando isso.', '{q} contou a mesma história para o casal da mesa ao lado. Eu fiz os gestos.', 'São {jt} anos juntos e {q} ainda me pergunta se eu peguei a chave.', '{q} tirou quarenta fotos do meu ouvido. Eu tirei quarenta do chão.', '!P|Dormimos às nove. Às nove e dez, {q} perguntou se eu estava dormindo.', '{q} ainda escolhe o lado da cama primeiro. Eu ainda finjo que queria o outro.', '{q} guardou os sachês de açúcar de todos os cafés. Temos açúcar até a próxima viagem.', 'Pedimos dois pratos e trocamos no meio. Ninguém combinou. São {jt} anos.', '{q} já reclamou da viagem de volta. Ainda não voltamos.', 'Discutimos o mapa por meia hora. O mapa era de outra cidade.', '{q} me esperou na esquina errada. Eu fui direto para a esquina errada.', 'Um casal novo pediu a nossa receita. {q} disse “paciência”. Eu disse “dois cobertores”.', 'H|{q} arrumou a cama do hotel antes da camareira chegar.', 'Perguntaram se a gente estava em lua de mel. {q} riu até sentar.', '{q} fez a mala de nós dois. Vieram sete meias minhas, todas do mesmo pé.', 'Andei meia quadra falando com {q}. {q} tinha parado numa vitrine.'],
  pais: ['!F|{q} levou casaco para todo mundo. Fez 34 graus.', 'F|{q} me fez usar três casacos. Pareço um sofá.', '{q} contou para um desconhecido como eu nasci. Com detalhes.', '{q} trouxe lanche de casa. Comemos o lanche de casa na frente do restaurante.', 'V|{q} aplaudiu o pouso. Eu também. Já desisti de ter vergonha.', '{q} perguntou o preço de tudo e não comprou nada. Estava radiante.', '{q} fez amizade com a van inteira e já trocou receita.', 'H|{q} dormiu na poltrona do hotel e disse que estava só descansando os olhos.', 'Desta vez quem segurou a passagem de {q} fui eu.'],
  teen: ['{q} andou dez passos na minha frente a viagem inteira. Ninguém pode saber que somos parentes.', '{q} sorriu uma vez, na quarta-feira. Tenho a foto.', '{q} dormiu até as duas todos os dias e disse que amou a cidade.', '{q} me pediu para não dançar. Dancei pouco.'],
  crescido: ['{q} carregou a minha mala sem eu pedir. Fingi que estava pesada.', '{q} agora é quem pergunta se eu fui ao banheiro antes de sair.', '{q} pagou o jantar. Fui lá fora ver a rua um pouco.', '{q} me chamou para ver o pôr do sol. Faz trinta anos, era eu que chamava.', 'Eu ainda conto {q} de hora em hora. Sempre dá um.'],
  sogro: ['{q} disse que no tempo del[q:e|a] isto aqui era maior.', '{q} foi na frente do carro. A viagem toda. Eu fui no meio.', '{q} elogiou o meu jeito de estacionar. Pedi por escrito.'],
  neto: ['{k} me ensinou a tirar foto. Tenho 214 fotos do meu polegar.', '{k} segurou a minha mão para atravessar. Ou eu segurei a del[k:e|a].', 'Demos sorvete a {k} três vezes. Os pais não precisam ler este cartão.', '{k} perguntou se eu vim aqui quando era de barro.'],
  bicho: ['{pet} latiu para a paisagem inteira.', '{pet} aproveitou mais que todo mundo.', '{pet} fez amizades. Eu carreguei o saquinho.'],
  luto: ['Fiquei quiet[g:o|a] a maior parte do tempo. Era para isso mesmo.', 'Ri uma vez, no terceiro dia. Achei bom contar.', 'Não resolveu nada, mas o ar é outro.']
};
// criança escrevendo (letra grande) e adolescente (letra pequena)
PT.MAR = ['frango', 'nordeste', 'noronha', 'salvador', 'rio', 'caribe', 'mexico', 'grecia', 'maldivas', 'australia', 'luanda'];
PT.KID = [
  ['*', 'FOMOS VIAJAR. VOMITEI SÓ UMA VEZ. DISSERAM QUE FOI RECORDE.', 'EU VI UM CACHORRO. DEPOIS VI OUTRO. FOI A MELHOR VIAGEM.', 'PERGUNTEI SE FALTAVA MUITO 48 VEZES. FALTAVA.', 'MEU DENTE CAIU NA VIAGEM. A FADA ACHOU O ENDEREÇO.', 'COMPRARAM UM CHAPÉU PRA MIM. PERDI. COMPRARAM OUTRO. PERDI.', 'GANHEI UM SORVETE PRA PARAR DE CANTAR. CANTEI DE NOVO E GANHEI OUTRO.', 'TIRARAM MUITA FOTO. EU FIZ CARETA EM TODAS. DE NADA.', 'EU QUERIA MORAR AQUI. TEM BATATA.'],
  ['H', 'O HOTEL TEM ELEVADOR. APERTEI TODOS. O MOÇO NÃO GOSTOU.', 'NO HOTEL TEM SHAMPOO DE BONECA. PEGUEI NOVE. NÃO TENHO BONECA.'],
  ['P', 'O MAR É SALGADO. EU CONFERI VÁRIAS VEZES.', 'FIZ UM CASTELO. VEIO UMA ONDA. FIZ OUTRO. VEIO OUTRA. O MAR É CHATO.', 'ENTERREI MEU PAI NA AREIA. ELE DORMIU. A GENTE FOI ALMOÇAR.', 'ACHEI UMA CONCHA QUE TINHA MORADOR. PEDI DESCULPA.'],
  ['F', 'TAVA MUITO FRIO. MINHA MÃE ME VESTIU DE BOLA.', 'SAI FUMAÇA DA MINHA BOCA. SOU UM DRAGÃO AGORA.'],
  ['B', 'O BICHO OLHOU PRA MIM. EU OLHEI PRA ELE. ELE GANHOU.', 'EU PERGUNTEI SE PODIA LEVAR O BICHO PRA CASA. PERGUNTEI PRO BICHO.', 'O BICHO FEZ COCÔ. FOI A PARTE QUE EU MAIS GOSTEI.'],
  ['L', 'AQUI NINGUÉM FALA DIREITO. EU FALEI MAIS ALTO E NÃO ADIANTOU.', 'APRENDI A FALAR OBRIGADO NA LÍNGUA DELES. JÁ ESQUECI.'],
  ['V', 'O AVIÃO É IGUAL ÔNIBUS SÓ QUE DÃO SUCO.', 'EU VI AS NUVENS POR CIMA. É SÓ ISSO MESMO.'],
  ['R', 'MEU PAI DISSE QUE CONHECIA O CAMINHO. MINHA MÃE FICOU OLHANDO PRA ELE.', 'CONTEI 211 CAMINHÕES. DEPOIS DORMI E PERDI A CONTA.'],
  ['C', 'ANDAMOS MUITO PRA VER UMA CASA VELHA. LÁ EM CASA TEM UMA.', 'O PRÉDIO É TÃO ALTO QUE MEU CHAPÉU CAIU.']
];
PT.TEEN = ['Foi legal.', 'Tinha wi-fi no terceiro andar, perto da escada. Fiquei bastante na escada.', 'Me fizeram tirar esta foto. Não mostrem para ninguém. Estou falando sério.', 'A minha família dançou em público. Preciso mudar de escola.', 'Vim obrigad[g:o|a]. Gostei. Não contem.', 'A gente viu umas coisas. Tem foto.', 'Conheci uma pessoa no último dia. Trocamos figurinha a noite toda. Ela mora a 1.400 km.', 'Dormi na ida, no passeio e no jantar. Descansei bastante.'];

// ======================================================================
// MANDAR PELO CORREIO: o que a pessoa responde no ano seguinte
// ======================================================================
PT.RESP = {
  mae: ['Recebi seu cartão, li três vezes e mostrei para a rua inteira. Você está magr[g:o|a] na foto. Está comendo?', 'Seu cartão chegou! Pus na geladeira, na frente do da sua tia. Leve um casaco da próxima vez.', 'Que lindo, meu amor. Li para o moço do gás também. Ele mandou um abraço.', 'Chorei com o cartão. Depois vi que tinha o preço atrás e chorei de novo.'],
  pai: ['Recebi. Bonito lugar. Quanto foi a passagem?', 'Chegou o cartão. Está em cima da televisão. Calibrou os pneus?', 'Bom. Muito bom. Gostei. Seu pai.', 'Li o cartão. Fui lá em 1900 e antigamente e era melhor. Mas fiquei feliz.'],
  avo: ['Recebi o seu cartãozinho e guardei dentro da Bíblia, no Salmo mais bonito. Venha comer.', 'Meu bem, não enxerguei a letra, mas a vizinha leu com muita emoção. Ela lê novela muito bem.', 'Guardei o seu cartão na lata de biscoito. Agora tem uma coisa boa lá dentro, além da linha.'],
  filho: ['Recebi o cartão! Por correio! De papel! Mostrei no trabalho e ninguém sabia o que era.', 'Chegou seu cartão. Você sabe que dá para mandar mensagem, né? Guardei na carteira.', 'Li o cartão. Volta logo. Quer dizer, aproveita. Mas volta logo.'],
  kid: ['RECEBI O CARTÃO. TEM UM SELO. EU LAMBI O SELO. TRAZ PRESENTE.', 'ADOREI. LEVEI NA ESCOLA E A PROFESSORA LEU. ELA QUER IR TAMBÉM.', 'EU TAMBÉM FIZ UM CARTÃO PRA VOCÊ MAS ERA SEGREDO E EU ESQUECI ONDE PUS.'],
  irmao: ['Recebi o cartão. Bacana. Então é para isso que você não tinha dinheiro no meu aniversário.', 'Chegou aqui. A mãe já ligou para dizer que o dela era maior.', 'Bonito. Da próxima vez me leva. Pago a metade da metade.'],
  amigo: ['Recebi o cartão e mandei emoldurar no banheiro. É o lugar onde eu mais leio.', 'Cartão-postal! Achei que era cobrança e quase não abri. Você é uma figura.', 'Chegou o cartão. Saudade. Marca alguma coisa. A gente nunca marca, mas marca.', 'Recebi! Pendurei do lado do outro que você nunca mandou.'],
  amor: ['Recebi o cartão. Eu estava junto na viagem. Amei mesmo assim.', 'Você me mandou um cartão morando comigo. O carteiro me entregou com um olhar. Te amo.', 'Achei o cartão na caixa de correio, junto com a conta de luz. Paguei a conta e fiquei com o cartão.', 'Chegou! Dormi com ele embaixo do travesseiro e acordei com o selo na testa.', 'O carteiro leu antes de mim e disse que você escreve bem. Concordo e fiquei com ciúme.'],
  ex: ['Recebi. Não entendi, mas a foto é boa.', 'Oi. Chegou um cartão seu. Meu cachorro ficou feliz. Só o cachorro.', 'Recebi o cartão. Guardei numa gaveta que eu não abro. Já abri duas vezes.'],
  rival: ['Recebi o seu cartão. Já fui. Fiquei num hotel melhor.', 'Chegou aqui um cartão com a sua cara. Pus no alvo de dardos. Ninguém acertou ainda, então está inteiro.', 'Li. Reli. Procurei a ofensa e não achei. Isso está me tirando o sono.'],
  chefe: ['Recebi o cartão. Muito simpático. Segunda, às oito.', 'Agradeço o cartão. Foi arquivado em “Diversos”, que é a minha pasta preferida.'],
  outro: ['Recebi o cartão! Fazia onze anos que o carteiro só trazia conta. Ele veio até a porta.', 'Que surpresa boa. Pus na geladeira, bem na altura dos olhos.', 'Recebi! Li em pé, no portão, de chinelo.', 'Chegou meio molhado e dá para ler quase tudo. O que não deu, eu inventei.', 'O porteiro leu antes de mim e gostou muito.', 'Vou responder com um cartão daqui. É uma foto do ponto de ônibus, mas é de coração.', 'Mostrei para todo mundo aqui. Já me pediram para mostrar menos.', 'Guardei no livro que estou lendo. Agora o livro está melhor.', 'Seu cartão chegou meio amassado e muito bem-vindo. Obrigad[p:o|a] por lembrar de mim.']
};
// às vezes o carteiro tem culpa
PT.CORREIO = ['O cartão chegou, mas na casa do vizinho. {p} ficou sabendo da sua viagem pelo muro.', '{p} recebeu o seu cartão com um carimbo de sapato. O sapato é 42.', 'O cartão deu uma volta por Belém antes de chegar em {p}. Viajou mais que você.'];

// ======================================================================
// TRINTA ANOS DEPOIS
// ======================================================================
PT.TARDE = {
  // o seu cartão perdido enfim chega: [quem recebeu está viv(o/a)], [já morreu], [ninguém]
  vivo: ['{p} ligou às sete da manhã. Chegou um cartão seu, de {ano}. O carteiro novo achou atrás de um armário e pedalou até lá para entregar em mãos.', 'O cartão que você mandou para {p} em {ano} chegou hoje. Foram {anos} anos. {p} leu no portão, em pé, e depois sentou no portão.', '{p} apareceu na sua porta segurando um cartão de {ano}. “Você escreveu que chegava antes dele. Chegou.”'],
  morto: ['O carteiro trouxe um cartão devolvido. É o que você mandou para {p} em {ano}. O endereço não existe mais, e {p} também não. A sua letra era tão nova.', 'Chegou de volta o cartão que você escreveu para {p} em {ano}. Ficou {anos} anos atrás de um armário do correio. {p} nunca soube. Você leu em voz alta, por via das dúvidas.'],
  // para quem nunca mandou: um cartão que alguém escreveu para você e se perdeu
  para: ['Chegou um cartão para você. O carimbo é de {ano}. O correio pede desculpas numa folha à parte, com três assinaturas. Quem escreveu foi {p}.', 'O carteiro pediu para conferir o seu nome duas vezes. O cartão que ele trazia foi posto no correio em {ano}. A letra é de {p}.', 'Veio no meio das contas um cartão de {ano}, com selo de um dinheiro que nem existe mais. {p} pôs a língua naquele selo por você.', 'Desmontaram um armário do correio e acharam atrás dele uma meia, um sanduíche e um cartão de {p} para você. É de {ano}. O sanduíche também.', 'Você reconheceu a letra antes do nome. {p} pôs este cartão no correio em {ano}. Ele chegou hoje, e o carteiro esperou você ler.', 'Um cartão de {ano} apareceu debaixo da porta. {p} escreveu, lambeu o selo e deve ter perguntado durante anos se tinha chegado.'],
  // o cartão que o personagem anterior mandou e que só chega na vida do herdeiro (x = para quem era)
  heranca: ['O correio achou atrás de um armário um cartão que {p} escreveu em {ano}. Era para {x}. Na falta de {x}, entregaram na casa da família, e a casa da família agora é você.', 'Chegou um cartão de {p}. Você olhou o carimbo, sentou e olhou de novo: {ano}. Era para {x}. Você leu com a voz de {p}.'],
  // o que está escrito nesse cartão antigo, por parentesco
  escrito: {
    mae: ['Filh[g:o|a], aqui é lindo. Comprei uma coisinha para você e já escondi, porque você acha tudo. Volto domingo. Tem comida no congelador, etiquetada. Te amo mais que ontem.\nP.S.: a etiqueta azul é a sua.', 'Estou vendo o mar e pensando que você ia gostar deste barulho. Quando você crescer eu te trago. Se eu esquecer, me cobra. Mamãe.'],
    pai: ['Tudo certo por aqui. O carro foi bem. Vi um passarinho que você ia gostar. Não sei escrever essas coisas. Estou com saudade. Seu pai.', 'Filh[g:o|a], o hotel tem piscina e eu não entrei porque não teve graça sem você. Não conta para ninguém que eu escrevi isso. Pai.'],
    avo: ['Meu anjo, [p:o vô|a vó] veio na excursão e dançou. Quando você ler isto eu já voltei e já te contei tudo. Guarda este cartão, que um dia você vai rir da minha letra.', 'Neném d[p:o vô|a vó], comprei uma bala daqui para você. Se este cartão chegar antes, finja surpresa.'],
    irmao: ['Quebrei o seu brinquedo antes de viajar. Estou contando por cartão porque você não consegue me bater por cartão. Desculpa. Trouxe outro.'],
    // para quem já era adulto quando o cartão foi escrito
    mae2: ['Filh[g:o|a], eu ia ligar, mas você deve estar trabalhando. Está tudo bem. É que passei numa vitrine e vi um casaco com a sua cara. Comprei. Mãe.', 'Fui ver o mar e contei para uma moça que você sabe nadar. Ela não tinha perguntado. Se cuida. Mãe.'],
    pai2: ['Primeira viagem sem você. Passei o dia virando para o lado para mostrar as coisas. Não precisa responder este. Me liga. Pai.', 'Filh[g:o|a], achei uma ferragem ótima aqui. Fiquei duas horas. Trouxe um parafuso que você nem sabe que precisa. Pai.'],
    avo2: ['Meu anjo, sei que você já é gente grande. Comprei bala assim mesmo. [p:O vô|A vó] não sabe parar.'],
    irmao2: ['Estou naquele lugar que a gente prometeu quando era pequeno. É menor do que a gente achava. Da próxima vem junto, que eu pago metade.', 'Lembra que você dizia que eu nunca mandava notícia? Está aqui a notícia. Agora é a sua vez.'],
    amigo: ['Tô aqui e só penso que você ia passar vergonha comigo neste lugar. Quando a gente ficar velho, a gente vem. Combinado? Responde.'],
    outro: ['Você não me conhece direito ainda, mas um dia a gente vai rir disto. Guardei um lugar na mesa. Um abraço de quem já gosta de você.']
  }
};
// diário e mural
PT.DIARIO = ['{N}, {com}. No verso: “{v}”', 'Teve viagem: {N}, {com}. O cartão diz: “{v}”', 'Cartão novo na geladeira: {N}, {com}. “{v}”', '{De} sobrou um cartão: “{v}”'];
PT.VAZIO = ['A geladeira está lisa. Dá até para ver que é branca.', 'Nenhum cartão ainda. O ímã de abacaxi está segurando uma conta de luz.', 'O mural está esperando. Uma viagem de ônibus já serve.'];
PT.IDADE = ['Década de fralda e poltrona infantil', 'Dez a dezenove: quem paga são eles', 'Dos vinte aos vinte e nove', 'Os trinta', 'Os quarenta', 'Os cinquenta', 'Os sessenta', 'Os setenta', 'Os oitenta', 'Os noventa', 'Cem ou mais: poltrona da frente'];

// ======================================================================
// O TEXTO DE UM CARTÃO, SEMPRE O MESMO PARA O MESMO CARTÃO
// ======================================================================
const semente = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h ^= h >>> 13; return (h >>> 0) / 4294967296; }; };
PT.semente = semente;
const artigo = em => { const m = /^(em|no|na|nos|nas) (.+)$/.exec(em); return !m ? em : m[1] === 'em' ? m[2] : { no: 'o', na: 'a', nos: 'os', nas: 'as' }[m[1]] + ' ' + m[2]; };
const M1 = s => s.charAt(0).toUpperCase() + s.slice(1);
// contexto do texto: { d lugar, i, id idade, g gênero, eu nome, q, qg, k, kg, ik, bb, pet, m, jt, tom, so, lua, casado, filhos, sd, vs variantes }
PT.troca = (t, c, cru) => {
  const d = c.d || {}, o = d.em ? artigo(d.em) : '', X = { n: d.n, N: d.n, em: d.em, Em: d.em && M1(d.em), de: d.de, De: d.de && M1(d.de), o, O: M1(o), q: c.q || 'alguém', k: c.k || 'a criança', ik: c.ik, idade: c.id, m: c.m, jt: c.jt, pet: c.pet, eu: c.eu, EU: String(c.eu || '').toUpperCase(), p: c.p, ano: c.ano, anos: c.anos, com: c.com, v: c.v, x: c.x };
  const g = (l, q) => new RegExp('\\[' + l + ':([^|\\]]*)\\|([^\\]]*)\\]', 'g'), par = (s, l, x) => s.replace(g(l), (_, a, b) => (x ? b : a));
  let s = par(par(par(par(String(t), 'g', c.g === 'f'), 'q', c.qg === 'f'), 'k', c.kg === 'f'), 'p', c.pg === 'f');
  s = par(s, 'c', !c.q).replace(/\{v(\d)\}/g, (_, n) => (c.vs && c.vs[+n]) || '').replace(/\{\$(\d+)\}/g, (_, n) => B.fmt(c.pr ? c.pr(+n) : +n)).replace(/\{(\w+)\}/g, (_, k) => (X[k] == null ? '' : X[k]));
  return cru ? s : s.replace(/(^|[.!?] |\n)([a-zà-ú])/g, (_, a, b) => a + b.toUpperCase());
};
PT.variantes = (h, c) => { const v = h[4]; if (!v) return null; if (typeof v === 'function') { const z = v(c); return z.map(a => a[Math.floor(semente('v' + c.sd)() * a.length)]); } const k = Math.floor(semente('v' + c.sd)() * v[0].length); return v.map(a => a[k]); };
// serve esta história nesta viagem?
PT.cabe = (k, c) => { const h = H[k]; if (c.i === 'espaco') return k === 'gravidade'; if (h[5]) return !!h[5](c); if (h[1] === '*') return true; for (const t of h[1]) if (c.d.tg.includes(t)) return true; return false; };
PT.fim = (k, e) => { const h = H[k]; return h && h[3][e >> 1] && h[3][e >> 1][2][e & 1]; };
// verso completo: história (ou frase do lugar) + fecho do jeito de quem viaja
PT.fecho = (c, t = '') => {
  const F = (PT.FECHO[c.tom === 'so' && c.id >= 60 ? 'so60' : c.tom] || []).filter(z => { if (z.startsWith('?{fil}')) return c.filhos; const m = /^(!?)([A-Z]+)\|/.exec(z); return !m || [...m[2]].some(l => c.d.tg.includes(l)) !== !!m[1]; }).map(z => z.replace(/^!?[A-Z]+\|/, '').replace('?{fil}', ''));
  if (!F.length) return ''; let k = Math.floor(semente('f' + c.sd + c.i + c.y)() * F.length);
  for (const w of ['casaco', 'sorvete', 'sobremesa', 'em silêncio', 'perdeu', 'foto', 'crachá']) if (t.includes(w) && F[k].includes(w)) k = (k + 1) % F.length; // a mesma graça não entra duas vezes no cartão
  return PT.troca(F[k], c);
};
PT.verso = c => {
  const r = semente('t' + c.sd + c.i + c.y), pk = a => a[Math.floor(r() * a.length)];
  if (c.id < 12) { const gs = PT.KID.filter(g => g[0] === '*' || c.d.tg.includes(g[0])).map(g => g.filter(l => (!/MEU PAI/.test(l) || c.pai) && (!/MINHA MÃE/.test(l) || c.mae) && (!/MEU DENTE/.test(l) || c.id > 8) && (!/MAR |AREIA|ONDA|CONCHA/.test(l) || PT.MAR.includes(c.i)))).filter(g => g.length > 1), g = r() < 0.45 ? gs[0] : pk(gs); return PT.troca(g[1 + Math.floor(r() * (g.length - 1))], c); }
  if (c.id < 17 && !c.h) return PT.troca(pk(PT.TEEN), c);
  const f = c.h ? PT.fim(c.h, c.e) : null, h = f ? H[c.h] : null, cc = Object.assign({}, c, { vs: h ? PT.variantes(h, c) : null });
  let t = PT.troca(f ? f[1] : pk(c.d.v), cc); const z = t.length < 178 ? PT.fecho(cc, t) : '';
  if (z && (t + z).length < 262) t += '\n' + z;
  return t;
};
})();
