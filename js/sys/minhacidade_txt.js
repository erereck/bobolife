/* BoboLife — a cidade das suas vidas: as palavras (prefixo bp_). CARREGAR DEPOIS de vidas.js e ANTES de minhacidade.js.
   LOTE: tipo -> [raridade 0-10, nome do lugar, frases da placa, o que a cidade diz quando ainda não tem ('' = nunca pede), que vida constrói]
   Trocas: {n} nome · {N} nome em maiúsculas no aumentativo (Severinão) · {do} do/da · {o} o/a · {ele} ele/ela · {k} filhos · {i} idade
   As frases só podem afirmar o que o registro garante: se o tipo diz "teve gato", a vida teve gato. */
'use strict';
(function () {
const B = window.B; if (!B || !B.sys) return;
const X = B.sys.minhaCidadeTxt = {};

X.LOTE = {
  // o que não estava no plano
  foguete: [10, 'Base espacial', ['Foi e voltou. O varal ficou montado para secar o macacão.', 'Quem viu a Terra pela janela passou a achar qualquer reunião pequena.', 'Decola aos domingos, se ninguém tiver estendido roupa.'], 'um foguete', 'para quem for ao espaço'],
  disco: [10, 'Vaga reservada', ['Pagou o estacionamento até 2300. A prefeitura não sabe a quem devolver o troco.', 'Levaram {n} uma vez. Devolveram com o tanque cheio e nenhuma explicação.', 'Fica ligado à noite. A conta de luz vem em símbolos.'], 'um disco voador', 'para quem for levado por ele'],
  castelo: [8, 'Palacete {do} {n}', ['Tem torre, coroa e infiltração na ala leste.', 'O jantar é servido às oito em ponto. O calçamento em volta espera verba.', 'Súditos: dois gansos e um primo.'], 'um castelo', 'para quem nascer na realeza'],
  nuvem: [10, 'Obra sem alvará', ['O fiscal subiu para multar e ficou para o café.', 'Nesta casa, a gravidade foi combinada à parte.'], '', ''],
  planalto: [9, 'Memorial {n}', ['Governou o país. Na padaria, continuou esperando a vez.', 'O retrato oficial levou nove meses. A testa saiu maior, por decreto.', 'A rampa é linda. Quem sobe chega sem ar para discursar.'], 'um memorial', 'para quem chegar à Presidência'],
  pico: [9, 'Pico {n}', ['Tem doze metros, neve de isopor e fila para a foto.', '{n} subiu o de verdade. Este aqui dá para fazer de chinelo.', 'O oxigênio é vendido na barraca do coco.'], 'uma montanha', 'para quem subir o Everest'],
  coxinha: [9, 'A maior do mundo*', ['*Segundo a prefeitura. O livro dos recordes ficou de retornar.', '{n} bateu um recorde mundial, e a cidade quis bater outro ao lado.', 'Pesa duas toneladas. Já pediram com requeijão.'], 'uma coxinha gigante', 'para quem bater um recorde mundial'],
  jequitiba: [9, 'Árvore centenária', ['{n} viveu {i}. A árvore respeita como colega.', 'Chegou aos {i} e deixou sombra para quatro mesas de dominó.', 'Já deram três datas para cortar. A árvore foi ao enterro dos três fiscais.'], 'uma árvore centenária', 'para quem passar dos 100 anos'],
  loterica: [9, 'Lotérica {n}', ['Aqui saiu o prêmio grande. Todo dia alguém passa a mão no balcão.', 'Ganhou na loteria e nunca mais jogou. A fila discute isso até hoje.', 'Depois do sorteio, apareceram 41 primos. O trevo conta como 42.'], 'uma lotérica', 'para quem ganhar na loteria'],
  sombrinha: [8, 'Guarda-chuvas {n}', ['Em trinta anos, nunca vendeu um guarda-chuva. Ninguém perguntou.', 'A loja abre quando faz sol. O periscópio, sempre.', 'Pedem nota fiscal e recebem um olhar demorado.'], 'uma loja de guarda-chuvas', 'para quem guardar um segredo de Estado'],
  tunel: [8, 'Obra da prefeitura*', ['*A prefeitura nunca ouviu falar desta obra. Sai no quintal da delegacia.', 'O buraco vai dar longe. {n} saiu por ele e não deixou a colher.', 'Colocaram três cones para ninguém desconfiar. Funciona há anos.'], 'um buraco suspeito', 'para quem fugir da prisão'],
  estadio: [8, '{N}', ['Quem jogou aqui dentro foi {n}. Quem joga hoje chuta para fora e atrasa o trânsito.', 'Capacidade: 40 mil pessoas. Banheiros: dois.', 'O gramado é tão bonito que os times pedem desculpa antes do carrinho.'], 'um estádio', 'para quem virar craque'],
  cine: [8, 'Cine {n}', ['Passa todos os papéis {do} {n}, na ordem em que a tia gravou.', 'O final é triste, e a plateia já sabe. Leva lenço e lanche.', 'A novela acabou há anos. A vilã ainda leva bronca na feira.'], 'um cinema', 'para quem fizer sucesso em novela ou filme'],
  vidro: [7, 'A casa mais vigiada da rua', ['{n} se acostumou com as câmeras. Em casa, ainda procura a luz vermelha.', 'O banheiro é o único cômodo com parede, e vive ocupado.', 'Toda terça, um vizinho é eliminado. Ele volta para jantar.'], 'uma casa de vidro', 'para quem entrar num reality'],
  lavanderia: [8, 'Lavanderia {n}', ['Aceita dinheiro. Só não pergunte de que lado ele sai.', 'Nunca entrou uma camisa. O faturamento é ótimo.', 'O gerente é muito educado, e isso preocupa todo mundo.'], 'uma lavanderia sem roupa', 'para quem entrar para a máfia'],
  pararaio: [8, 'Para-raios municipal', ['Foi instalado na semana seguinte. A rua achou de bom-tom não comentar.', 'Tem 40 metros e um atraso de um dia.'], '', ''],
  empada: [8, 'Empadas {n}', ['A receita é a mesma. A azeitona saiu do cardápio em sinal de respeito.', 'Sem azeitona. Quem pergunta por quê come em silêncio.'], '', ''],
  paraquedas: [8, 'Praça {n}', ['O paraquedas continua na árvore. Virou sombra, e ninguém reclama.', 'Quem gostava de altura ganhou a praça mais plana da cidade.'], '', ''],
  casashow: [7, '{n} ao vivo', ['O refrão ainda sai pela janela. O vizinho de cima já decorou a segunda voz.', 'Toda noite tocam o sucesso {do} {n}. Toda noite alguém erra a mesma palavra.', 'A guitarra do telhado desafina quando chove.'], 'uma casa de show', 'para quem emplacar uma música'],
  ringlight: [7, 'Estúdio @{n}', ['O anel de luz acende às seis, e as mariposas já se inscreveram.', 'Cada janela é um cenário. Atrás da parede de tijolinho tem parede.', 'O prédio pede para você deixar o joinha na saída.'], 'um estúdio de vídeos', 'para quem fizer um canal estourar'],
  viaduto: [7, 'Viaduto {n}', ['Não liga nada a coisa nenhuma, e foi inaugurado três vezes.', 'Obra {do} {n}, no segundo mês do mandato. As pontas ficaram para a próxima gestão.', 'O carro lá em cima está esperando desde a inauguração.'], 'um viaduto', 'para quem ganhar uma eleição'],
  fonte: [3, 'Fonte {n}', ['Jogue uma moeda e faça um pedido. O dinheiro vai para a creche, o pedido também.', 'Os pombos bebem aqui e ficam mais educados.', '{n} fez tanto bem que o bairro ficou sem assunto e construiu isto.'], 'uma fonte dos pedidos', 'para quem for bom até o fim'],
  casarao: [7, 'O casarão da ladeira', ['Chove só aqui. O serviço de meteorologia prefere não comentar.', 'Três gerações de bolas moram neste quintal.', 'Batem na porta no Dia das Bruxas. Uma vez, ela abriu.'], 'um casarão sombrio', 'para quem não valer muita coisa'],
  farol: [3, 'Farol {n}', ['A cidade não tem mar. {n} foi longe, viu um e mandou a planta pelo correio.', 'Guia os barcos que um dia vierem. Por enquanto, guia o ônibus das onze.', 'Quem morou fora tem saudade nas duas direções.'], 'um farol sem mar', 'para quem for morar em outro país'],
  cartorio: [7, 'Cartório {n}', ['A cada nove casamentos, o décimo sai de graça. {n} pediu o cartão no terceiro.', 'O tapete vermelho não chega a ser enrolado.', 'O juiz de paz já usa o verbo no plural.'], 'um cartório com cartão fidelidade', 'para quem casar três vezes'],
  puxadinhos: [7, 'Casa {do} {n}', ['Foram {k} filhos. Cada um ganhou um andar, e o último ganhou a caixa-d’água.', 'O arquiteto veio ver, sentou na calçada e ficou um tempo.', 'São {k} filhos e um banheiro. A escada serve de fila.'], 'uma casa cheia de puxadinhos', 'para quem tiver cinco filhos'],
  geminadas: [6, 'Casas geminadas', ['Dois de cada coisa. A conta de luz vem uma só, e aí começa a briga.', 'O carteiro entrega na da esquerda. A da esquerda diz que é a outra.', 'Pintaram iguais por economia. As crianças trocam de lado e ninguém nota até a janta.'], 'um par de casas iguais', 'para quem tiver gêmeos'],
  torre: [5, 'Edifício {n}', ['Faz sombra em três bairros. Um deles entrou com processo.', 'No último andar mora o dinheiro. O elevador só obedece ao dinheiro.', 'Sessenta andares, e a garagem alaga.'], 'uma torre que faz sombra', 'para quem juntar uma fortuna'],
  estatua: [6, 'Estátua {do} {n}', ['O escultor trabalhou de memória, e a memória era de outra pessoa.', 'Está torta desde a inauguração. {n} viu e disse que gostou, com a voz de quem não gostou.', 'O pombo da cabeça já é a terceira geração.'], 'uma estátua torta', 'para quem ficar famoso'],
  duascadeiras: [6, 'Casa das duas cadeiras', ['Cinquenta anos de casamento na mesma varanda. A cadeira da direita range primeiro.', 'O rádio fica no volume que um escuta. O outro finge.', 'Toda tarde as cadeiras aparecem mais perto uma da outra. Ninguém mexe.'], 'uma varanda com duas cadeiras', 'para quem fizer bodas de ouro'],
  cadeia: [5, 'Cadeia velha', ['Hoje é museu. A cela {do} {n} tem vista para o museu.', 'A grade ganhou floreira. O cadeado, ninguém acha a chave.', 'O tour termina na lojinha, como todo castigo.'], 'uma cadeia desativada', 'para quem passar uns tempos preso'],
  passaponto: [3, 'Passa-se o ponto', ['Já foi temakeria, paleteria e barbearia. Todas com o mesmo balcão e o mesmo susto.', 'O aluguel está barato. É a única coisa que assusta quem vem ver.', '{n} quebrou aqui e abriu outra vez aqui. A porta já conhece.'], 'um ponto que vive trocando de dono', 'para quem quebrar e contar a história'],
  tapete: [6, 'Antiderrapantes {n}', ['Vende tapete para banheiro. O slogan é curto: “Compre”.', 'Cada tapete vem com um abraço e um olhar sério.'], '', ''],
  mansao: [4, 'Mansão {n}', ['São nove banheiros. Ninguém nunca precisou do sétimo.', 'Os flamingos são de plástico. O jardineiro rega assim mesmo.', 'O portão abre sozinho e demora, para dar tempo de ficar com inveja.'], 'uma mansão com flamingos', 'para quem juntar alguns milhões'],
  laguinho: [3, 'Laguinho {do} {n}', ['O bicho {do} {n} nunca foi muito comum. A placa diz “é manso”. A assinatura é do bicho.', 'O carteiro entrega jogando de longe. Tem boa pontaria.', 'O vizinho pediu um muro. Depois pediu outro, mais alto.'], 'um laguinho com a placa “é manso”', 'para quem criar um bicho estranho'],
  mural: [6, 'Mural {n}', ['Com tanta tatuagem, foi mais fácil pintar o prédio do que escolher uma foto.', 'Seis andares de rosto. O morador do nariz não tem janela.'], 'um mural do tamanho do prédio', 'para quem fizer cinco tatuagens'],
  pousada: [6, 'Pousada {n}', ['Dez viagens nas costas, e as toalhas ainda são de outros hotéis.', 'O café é até as dez. As histórias de viagem vão até as onze e meia.', 'A placa da esquina já foi conferida pessoalmente.'], 'uma pousada de quem viaja demais', 'para quem fizer dez viagens'],
  parquinho: [5, 'Parquinho {n}', ['Foi escolhido por um filho que também foi escolhido.', 'O escorregador queima ao meio-dia. Desce todo mundo assim mesmo.', 'Aqui, quem empurra o balanço é quem está perto. Funciona como família.'], 'um parquinho', 'para quem adotar'],
  controle: [2, 'Casa do controle remoto', ['O controle remoto teve um dono só, do começo ao fim. É caso único na região.', 'Uma poltrona, uma xícara e a melhor pizza inteira da rua.', 'No Dia dos Namorados, a casa fecha as cortinas e pede sobremesa.'], 'uma casa com um controle remoto só', 'para quem nunca dividir o sofá'],
  // o que as mãos aprenderam e o trabalho pediu
  circo: [6, 'Circo {n}', ['No cartaz, o nome maior é {n}. A plateia ria antes, por garantia.', 'Vai embora todo mês. Ainda não achou a saída da cidade.'], 'um circo', 'para quem trabalhar de palhaço'],
  carrinho: [6, 'Pipoca {do} {n}', ['Doce ou salgada. Quem pede metade e metade ouve um suspiro.', 'O cheiro chega à escola às onze e quarenta. A aula acaba ali.'], 'um carrinho de pipoca', 'para quem vender pipoca'],
  correio: [6, 'Correio {n}', ['Entregou carta debaixo de chuva, cachorro e portão sem número.', 'Ainda chegam cartas. A maioria é boleto, mas o envelope é bonito.'], 'um correio', 'para quem carregar carta'],
  portaria: [4, 'Condomínio {n}', ['O chão brilha tanto que a visita tira o sapato antes de perguntar.', 'Quem passou por esta portaria sabe a vida de 48 apartamentos e não conta nada. Quase nada.'], 'uma portaria de respeito', 'para quem trabalhar na portaria ou na limpeza'],
  observatorio: [6, 'Observatório {n}', ['Descobriu um cometa. Era um mosquito na lente, mas o mosquito também era novo.', 'A verba acabou em maio. As estrelas continuam, por conta própria.'], 'um observatório', 'para quem fizer ciência'],
  aviao: [6, 'Rodízio {n}', ['O avião não decola mais. A picanha passa pelo corredor empurrando o carrinho.', 'Senta na janela quem reserva. A vista é a rua, com turbulência.'], 'um avião que virou restaurante', 'para quem trabalhar com aviões'],
  biblioteca: [5, 'Biblioteca {n}', ['Prazo de devolução: sete dias. Recorde de atraso: 31 anos, com pedido de desculpa por escrito.', 'O silêncio é tanto que o livro de aventura fala baixo.'], 'uma biblioteca', 'para quem viver entre livros'],
  jardim: [5, 'Jardim {n}', ['Os girassóis estão com três metros e começaram a opinar.', '{n} conversava com as plantas. Elas ainda esperam a continuação.'], 'um jardim fora de controle', 'para quem aprender jardinagem'],
  xadrez: [5, 'Praça do Cavalo', ['A partida em andamento começou numa terça. Ninguém anotou de que ano.', 'O cavalo só anda em L. Por isso está sempre atravessado.'], 'uma praça de xadrez', 'para quem jogar xadrez de verdade'],
  gafieira: [5, 'Gafieira {n}', ['Funciona até as quatro. Os joelhos, até as duas.', 'Quem pisa no pé do outro paga a rodada. O dono ficou rico.'], 'uma gafieira', 'para quem aprender a dançar'],
  musica: [5, 'Escola de Música {n}', ['Às segundas, trinta crianças tocam a mesma música. Na terça, a rua descansa.', 'O piano do segundo andar entrou pela janela e não sabe sair.'], 'uma escola de música', 'para quem aprender um instrumento'],
  campinho: [5, 'Arena {n}', ['O campo é inclinado. No segundo tempo troca o lado, por justiça.', 'A bola cai no vizinho. Quem chuta, busca.'], 'um campinho', 'para quem jogar uma bola redonda'],
  academia: [5, 'Academia {n}', ['O plano anual dura três semanas em janeiro.', 'O espelho emagrece. A mensalidade ajuda.'], 'uma academia', 'para quem levar o corpo a sério'],
  teatro: [5, 'Teatro {n}', ['A máscara que chora é a da bilheteria.', 'Casa cheia toda sexta. Metade é parente, a outra metade é parente do elenco.', '“Mas e o trabalho de verdade?”, perguntou a tia, na primeira fila, aplaudindo de pé.'], 'um teatro', 'para quem viver de arte'],
  escola: [5, 'E. M. {n}', ['Quem faltou perguntou se caía na prova. Caiu.', 'O sinal toca cinco minutos antes na sexta. {n} deixou combinado.', 'Na sala dos professores tem um bolo e nenhum garfo desde março.'], 'uma escola', 'para quem trabalhar com educação'],
  posto: [5, 'Posto de Saúde {n}', ['A senha é 84. Estão chamando a 12. O café é quente.', 'A letra {do} {n} continua no mural. Dizem que é o horário.', 'Quem chega com dor sai com um copo d’água e metade da dor.'], 'um posto de saúde', 'para quem cuidar da saúde dos outros'],
  padaria: [5, 'Padaria {n}', ['O pão sai às cinco. O cheiro sai às quatro e acorda a rua de graça.', 'A receita do sonho morreu com {n}. A vizinha acha que lembra. A vizinha não lembra.', '“O de sempre?” A padaria acerta até com quem é novo.'], 'uma quitanda', 'para quem trabalhar com comida'],
  lanche: [5, 'Lanches {do} {n}', ['Tem dezoito ingredientes e um guardanapo.', 'Fecha quando acaba o pão. O pão nunca acaba, e o trailer está cansado.'], 'um trailer de lanches', 'para quem fizer um bico jovem'],
  boteco: [5, 'Bar {do} {n}', ['A mesa manca do lado certo para quem está contando história.', 'O cartaz diz que o fiado morreu. A caderneta diz que passa bem.', 'O torresmo é bom. O conselho é de graça e vale o preço.'], 'um boteco', 'para quem servir mesa'],
  loja: [4, '{n} Variedades', ['Tem de tudo, menos o que você veio buscar.', '“Só estou dando uma olhadinha”, dizem. Estão há duas horas.', 'O cartaz de liquidação total completou onze anos.'], 'uma loja que tem de tudo', 'para quem trabalhar no comércio'],
  salao: [5, 'Salão {n}', ['Corta cabelo e conserta casamento, nessa ordem.', 'Metade dos segredos da rua está varrida aqui no canto.', '“Só as pontinhas” já fez três vítimas este mês.'], 'um salão', 'para quem trabalhar com beleza'],
  oficina: [5, 'Oficina {do} {n}', ['O barulho sumiu quando o carro entrou na oficina. Voltou na esquina.', 'Fica pronto quinta. A quinta não foi especificada.', 'O calendário da parede é de um ano muito bom.'], 'uma oficina', 'para quem viver de volante ou de motor'],
  guarita: [4, 'Guarita {n}', ['A cancela funciona. O resto do muro não foi construído, e todos dão a volta.', 'Passou a vida olhando o que não acontece. Aconteceu bem pouco: foi um sucesso.'], 'uma guarita', 'para quem cuidar da segurança'],
  fabrica: [5, 'Fábrica {n}', ['Faz peças. Ninguém sabe do quê, mas nunca devolveram.', 'O apito das cinco solta um coração de fumaça. O engenheiro jura que é vazamento.'], 'uma fábrica', 'para quem trabalhar na indústria'],
  chacara: [5, 'Chácara {n}', ['A vaca conhece todo mundo pelo nome e chama todo mundo igual.', 'Quem manda aqui é a chuva. Ela assina o ponto quando quer.'], 'uma chácara no meio da rua', 'para quem trabalhar no campo'],
  edificio: [5, 'Edifício Comercial {n}', ['São oito andares de reunião. Uma delas decidiu alguma coisa, uma vez.', 'O ar-condicionado do quinto pinga no quarto. Já existe um comitê.', 'O elevador desce lotado às 17h58. É a única coisa pontual do prédio.'], 'um prédio de escritórios', 'para quem trabalhar em escritório'],
  forum: [5, 'Fórum {n}', ['Perguntaram o horário na recepção. A resposta foi “depende”.', 'O processo mais antigo está na estante de cima. Ninguém alcança, nem o advogado dele.'], 'um fórum', 'para quem trabalhar com leis'],
  banca: [5, 'Banca {do} {n}', ['Vende notícia de ontem com a convicção de hoje.', 'Informação na rua custa um chiclete.'], 'uma banca', 'para quem viver de comunicação'],
  assistencia: [5, 'Assistência {n}', ['Desligou, ligou de novo e cobrou. Funcionou.', 'O cliente jura que não mexeu em nada. O teclado tem farofa.'], 'uma assistência técnica', 'para quem trabalhar com tecnologia'],
  atelie: [5, 'Ateliê {n}', ['A roupa fica pronta para o casamento. Para o outro casamento, o da prima.', '“Aperta, mas cai bem” está bordado na parede.'], 'um ateliê de costura', 'para quem trabalhar com moda'],
  tijolo: [5, 'A casa {do} {n}', ['Construiu a rua inteira. A própria casa está quase, desde sempre.', 'Falta só o reboco. E o piso. E a escada. O churrasco de inauguração foi ótimo.'], 'uma casa sem reboco', 'para quem trabalhar em obra'],
  ponte: [5, 'Ponte {n}', ['Tem 180 metros e atravessa uma poça. A poça é funda.', 'Aguenta quarenta toneladas. Por enquanto, passou um carro e um cachorro indeciso.'], 'uma ponte sobre quase nada', 'para quem trabalhar com engenharia'],
  reparticao: [5, 'Repartição {n}', ['Fecha às quatro. Às dez para as quatro começa a fechar.', 'Falta um carimbo. O carimbo está de férias.', 'A placa “Volto já” foi tombada pelo patrimônio.'], 'uma repartição', 'para quem entrar no serviço público'],
  // bichos e gente comum
  gatos: [1, 'Casa dos gatos', ['A escritura está no nome {do} {n}. Os gatos têm outra opinião.', 'Eram um. Depois vieram os amigos do um.', 'O interfone toca, e quem olha pela janela são eles.'], 'uma casa com orelhas', 'para quem tiver gato'],
  casinhacao: [1, 'Casa do cachorro', ['A casa grande é dele. {n} morava na outra e pagava as duas.', 'O cachorro escolheu a planta. Não tem portão, tem opinião.', 'Quem toca a campainha é anunciado por dez minutos.'], 'uma casinha de cachorro grande demais', 'para quem tiver cachorro'],
  banco: [1, 'Banco {do} {n}', ['{n} viu {i} passarem deste lugar. Achou bem organizado.', 'Não correu atrás de nada. Quase tudo passou por aqui mesmo.', 'É o melhor banco da praça. Tem a marca.'], 'um banco de praça', 'para quem deixar a vida passar'],
  sobrado: [0, 'Sobrado {do} {n}', ['A luz da sala fica acesa até tarde. Ninguém sabe o quê, mas parece bom.', 'Casa arrumada na frente. Nos fundos, a verdade.', 'A vizinha rega as plantas da sacada e comenta com elas.'], '', ''],
  casa: [0, 'Casa {do} {n}', ['Portão baixo, café passado e uma cadeira a mais.', 'Tem uma goteira que {n} chamava pelo nome.', 'Não tem nada de especial. Todo mundo para um pouco na frente.', 'O cheiro é de almoço, a qualquer hora.'], '', ''],
  // quem foi cedo
  balanco: [0, 'Jardim {do} {n}', ['O balanço está sempre um pouquinho em movimento.', 'As flores nasceram sem ninguém plantar. O bairro cuida.'], '', ''],
  ipe: [0, 'Terreno {do} {n}', ['O ipê nasceu sozinho. Tiraram a placa de venda, e ninguém fala mais nisso.', 'Ficou para {n}. Quando floresce, a rua anda mais devagar.'], '', '']
};

// como a rua chama o lugar, com artigo ({n} nome, {do} do/da). Sem entrada aqui: artigo + nome do lote
X.FEM = 'jequitiba loterica lavanderia coxinha paraquedas fonte duascadeiras cadeia mansao pousada portaria biblioteca xadrez gafieira musica campinho academia escola padaria oficina guarita fabrica chacara banca assistencia tijolo ponte reparticao gatos casinhacao casa'.split(' ');
X.LUGAR = { foguete: 'o foguete {do} {n}', disco: 'o disco voador {do} {n}', nuvem: 'a casa na nuvem', coxinha: 'a coxinha gigante', sombrinha: 'a loja de guarda-chuvas', tunel: 'o buraco da obra', estadio: 'o {N}', vidro: 'a casa de vidro', empada: 'a barraca de empadas {do} {n}', casashow: 'a casa de show {do} {n}', ringlight: 'o estúdio {do} {n}', casarao: 'o casarão {do} {n}', puxadinhos: 'a casa {do} {n}', geminadas: 'as casas geminadas', passaponto: 'o ponto que vive fechando', tapete: 'a loja de tapetes {do} {n}', controle: 'a casa {do} {n}', carrinho: 'o carrinho de pipoca {do} {n}', lanche: 'o trailer {do} {n}', loja: 'a loja {do} {n}', escola: 'a escola {n}', edificio: 'o Edifício {n}', gatos: 'a casa dos gatos {do} {n}', casinhacao: 'a casa do cachorro {do} {n}', tijolo: 'a casa sem reboco {do} {n}' };

// profissão -> lote. As que não estão aqui seguem o ramo
const jj = (t, s) => s.split(' ').forEach(j => { X.OF[j] = t; });
X.OF = {};
jj('circo', 'palhaco_circo'); jj('carrinho', 'pipoqueiro vendedor_brigadeiro ambulante_praia'); jj('correio', 'carteiro'); jj('portaria', 'porteiro zelador sindico_profissional ascensorista animador_condominio diarista servente'); jj('biblioteca', 'bibliotecario tradutor redator curador_museu');
jj('boteco', 'garcom sommelier degustador_salgados'); jj('lanche', 'atendente_mcbobos caixa_sorveteria entregador_bike motoboy'); jj('mural', 'tatuador'); jj('musica', 'locutor_carro_som dj_festa'); jj('observatorio', 'meteorologista cientista'); jj('jardim', 'jardineiro'); jj('academia', 'personal_trainer'); 
jj('forum', 'delegado'); jj('posto', 'veterinario'); jj('gafieira', 'prof_dancinha'); jj('loja', 'camelo feirante'); jj('chacara', 'agronomo'); jj('biblioteca', 'arqueologo');
// ramos, na ordem de vidasTxt.COD.r
X.RAMO = ['lanche', 'portaria', 'tijolo', 'loja', 'chacara', 'oficina', 'padaria', 'guarita', 'atelie', 'posto', 'edificio', 'reparticao', 'guarita', 'aviao', 'salao', 'fabrica', 'edificio', 'teatro', 'banca', 'assistencia', 'forum', 'ponte', 'observatorio', 'escola'];
// mão boa -> lote, na ordem de vidasTxt.COD.s
X.MAO = { canto: 'musica', violao: 'musica', piano: 'musica', bateria: 'musica', danca: 'gafieira', escrita: 'biblioteca', culinaria: 'padaria', xadrez: 'xadrez', futebol: 'campinho', luta: 'academia', natacao: 'academia', jardinagem: 'jardim', programacao: 'assistencia' };

// O QUE A CIDADE GANHA: [com quantas vidas, tipo do desenho, nome, frases da placa, como se anuncia o próximo]
X.MARCO = [
  [1, 'entrada', 'Entrada da cidade', ['A população é a que está escrita. Quem conta é você.', 'O “bem-vindo” foi pintado com capricho. Do outro lado, está escrito “já vai?”.'], 'uma placa de entrada'],
  [2, 'poste', 'O primeiro poste', ['Tem luz, três gatos de energia e um cartaz de cão perdido. O cão está sentado embaixo.', 'Acende às seis. A rua inteira vem assistir.'], 'um poste'],
  [3, 'coreto', 'Coreto', ['A banda ensaia aos sábados. O tuba faltou, e melhorou.', 'Já teve discurso, pedido de casamento e um gato que não quis descer.'], 'um coreto'],
  [5, 'ponto', 'Ponto de ônibus', ['O ônibus passa de hora em hora. Ninguém disse qual hora.', 'Lurdes e Edson estão esperando desde a inauguração. Agora são amigos.'], 'um ponto de ônibus'],
  [6, 'letreiro', 'Letreiro', ['A foto sai boa se ninguém subir no “O”. Sempre tem alguém no “O”.', 'Custou mais que a praça. A praça não tem letreiro reclamando.'], 'um letreiro para tirar foto'],
  [7, 'rotatoria', 'Relógio da rotatória', ['Está certo duas vezes por dia, o que já é mais que a prefeitura.', 'Tem gente que entrou na rotatória em março.'], 'um relógio parado'],
  [8, 'semaforo', 'O primeiro semáforo', ['Foi ligado de manhã. O primeiro engarrafamento foi na mesma manhã.', 'Ninguém parava antes, e ninguém batia. Agora param e discutem.'], 'o primeiro semáforo, e o primeiro engarrafamento'],
  [12, 'prefeitura', 'Prefeitura', [], 'uma prefeitura'],
  [15, 'caixa', 'Caixa-d’água', ['Está escrito “quase sempre” para evitar processo.', 'Dá para ver a cidade inteira lá de cima. Dá para ver que falta pintar.'], 'uma caixa-d’água'],
  [18, 'feira', 'Feira livre', ['O pastel paga a feira. A feira é desculpa para o pastel.', '“Leva três” é um cumprimento.'], 'uma feira livre'],
  [25, 'aeroporto', 'Aeroporto internacional', ['A pista está pronta. Falta o avião caber nela.', 'A inauguração foi adiada por causa da inauguração do aeroporto antigo.', 'O portão de embarque funciona. O de desembarque é o mesmo, com pressa.'], 'um aeroporto'],
  [30, 'shopping', 'Shopping', ['A escada rolante sobe. Para descer, os lojistas dão apoio.', 'O Papai Noel chega em outubro e reclama do calor até janeiro.'], 'um shopping com escada rolante'],
  [35, 'pedagio', 'Pedágio', ['Fica entre a sua casa e a sua outra casa. Ninguém entendeu a concessão.', 'A cancela é automática. Quem levanta é o Nivaldo.'], 'um pedágio no meio da rua'],
  [40, 'metro', 'Metrô', ['A linha 1 tem uma estação. O trem sai daqui e chega aqui, no horário.', 'Já pensam na segunda estação. Pensam desde a primeira.'], 'um metrô de uma estação'],
  [50, 'roda', 'Roda-gigante', ['Do alto dá para ver todo mundo que você já foi.', 'Dá uma volta por vida. O moço da catraca conhece você.'], 'uma roda-gigante']
];
X.PISO = [[1, 'rua de terra'], [4, 'rua de paralelepípedo'], [10, 'asfalto'], [60, 'ciclovia']];
X.PREFEITO = {
  vida: ['{n} é quem despacha aqui. O gabinete tem duas cadeiras e uma fila.', 'A prefeitura é {do} {n}. A oposição é o elevador.', '{n} prometeu tapar os buracos. Tapou um, com festa.'],
  bicho: ['Ninguém se candidatou, então quem despacha é o cachorro caramelo. Aprovação: 91%.', 'O prefeito é o cachorro caramelo. Late nas reuniões e termina todas no horário.']
};
X.ANTIGA = ['O livro virou papel, e a casa ficou. Alguém ainda acende a luz da sala.', 'Mora gente aqui desde o começo da cidade. O nome na caixa de correio apagou.', 'Uma das suas primeiras vidas. Você passou na frente e quase tocou a campainha.', 'Casa do centro velho. O reboco lembra de mais coisa que o livro.'];

// notícia do dia: junta as pessoas da rua. a, b = vidas; t = tipo do lote; N = quantas vidas; c = nome da cidade
// [quem precisa existir: '' qualquer vida, 'x' outra vida qualquer, ou o tipo, texto]
const de = X.de = l => 'de ' .concat(l).replace(/^de (os?|as?) /, 'd$1 ');
const e = (a, m, f) => (a.g === 'f' ? f : m);
X.NOTICIA = [
  ['estadio', 'x', (a, b) => `Trânsito parado na Rua ${b.n}: o ônibus do time ${e(a, 'do', 'da')} ${a.n} não faz curva.`],
  ['padaria', 'x', (a, b) => `Padaria ${a.n} lança o pão “${b.n}”: casca dura, miolo mole.`],
  ['casarao', 'campinho', (a, b) => `Devolvidas 14 bolas da Arena ${b.n}. O casarão ${e(a, 'do', 'da')} ${a.n} ficou com a melhor.`],
  ['estatua', 'x', (a, b) => `Estátua ${e(a, 'do', 'da')} ${a.n} foi endireitada. A rua ${e(b, 'do', 'da')} ${b.n} reclamou, e entortaram de novo.`],
  ['gatos', 'casinhacao', (a, b) => `Reunião de condomínio entre a casa dos gatos e a casa do cachorro terminou em cima da árvore. ${a.n} e ${b.n} não puderam comentar.`],
  ['gatos', 'x', (a, b) => `Sumiu um peixe na casa ${e(b, 'do', 'da')} ${b.n}. A casa dos gatos ${e(a, 'do', 'da')} ${a.n} está muito quieta.`],
  ['casashow', 'x', (a, b) => `O show ${e(a, 'do', 'da')} ${a.n} passou das dez. ${b.n} foi reclamar e voltou no bis.`],
  ['viaduto', 'x', (a, b) => `Viaduto ${a.n} é reinaugurado. ${b.n} cortou a fita e perguntou onde ele chega.`],
  ['tunel', 'x', (a, b) => `Obra que ninguém autorizou chega ao quintal ${e(b, 'do', 'da')} ${b.n}. Encontraram uma colher.`],
  ['torre', 'x', (a, b) => `A sombra do Edifício ${a.n} mudou de lado. ${b.n} teve sol na cozinha por onze minutos.`],
  ['farol', 'x', (a, b) => `Farol ${a.n} orienta o primeiro barco: era a boia ${e(b, 'do', 'da')} ${b.n}, a caminho do sítio.`],
  ['disco', 'x', (a, b) => `O disco voador ${e(a, 'do', 'da')} ${a.n} foi multado por ocupar duas vagas. ${b.n} viu tudo e assinou como testemunha.`],
  ['coxinha', 'x', (a, b) => `Alguém mordeu a coxinha gigante. A arcada é ${e(b, 'do', 'da')} ${b.n}, segundo a perícia e o guardanapo.`],
  ['escola', 'x', (a, b) => `Na E. M. ${a.n}, a redação do mês é sobre ${b.n}. Tirou sete: fugiu do tema.`],
  ['salao', 'x', (a, b) => `Salão ${a.n} lança o corte “${b.n}”. É curto dos lados e triste em cima.`],
  ['oficina', 'x', (a, b) => `O carro ${e(b, 'do', 'da')} ${b.n} ficou pronto na oficina ${e(a, 'do', 'da')} ${a.n}. Era o carro de outra pessoa.`],
  ['cartorio', 'x', (a, b) => `Cartório ${a.n} confirma: ${b.n} é o nome mais escrito errado da cidade.`],
  ['castelo', 'x', (a, b) => `Palacete ${e(a, 'do', 'da')} ${a.n} convida a rua para o chá. ${b.n} levou refrigerante e fez sucesso.`],
  ['loterica', 'x', (a, b) => `Bolão da lotérica ${a.n} acertou quatro números. ${b.n} ficou de guardar o bilhete.`],
  ['posto', 'x', (a, b) => `Posto de Saúde ${a.n} vacinou a rua inteira. ${b.n} pediu pirulito e ganhou dois.`],
  ['laguinho', 'x', (a, b) => `O bicho ${e(a, 'do', 'da')} ${a.n} foi visto na fila da padaria. ${b.n} deu a vez.`],
  ['circo', 'x', (a, b) => `O Circo ${a.n} vai embora no domingo, como no domingo passado. ${b.n} já se despediu nove vezes.`],
  ['biblioteca', 'x', (a, b) => `${b.n} devolveu um livro à Biblioteca ${a.n}. O livro era de outra cidade.`],
  ['cine', 'x', (a, b) => `Cine ${a.n} reprisa o clássico. ${b.n} contou o final na fila do ingresso.`],
  ['mansao', 'x', (a, b) => `Sumiu um flamingo da mansão ${e(a, 'do', 'da')} ${a.n}. Apareceu na laje ${e(b, 'do', 'da')} ${b.n}, de óculos escuros.`],
  ['banco', 'x', (a, b) => `${b.n} sentou no banco ${e(a, 'do', 'da')} ${a.n} por cinco minutos. Já faz uma semana.`],
  ['puxadinhos', 'x', (a, b) => `A casa ${e(a, 'do', 'da')} ${a.n} ganhou mais um andar durante a noite. ${b.n} perdeu a vista e ganhou companhia.`],
  ['pousada', 'x', (a, b) => `Hóspede da Pousada ${a.n} deu nota dez e levou o roupão. O roupão era ${e(b, 'do', 'da')} ${b.n}.`],
  ['boteco', 'x', (a, b) => `Mesa quatro do Bar ${e(a, 'do', 'da')} ${a.n} resolveu o país às 23h. ${b.n} esqueceu de anotar.`],
  ['loja', 'x', (a, b) => `${a.n} Variedades vendeu a última capa de chuva. ${b.n} comprou, e parou de chover.`],
  ['jequitiba', 'x', (a, b) => `A árvore ${e(a, 'do', 'da')} ${a.n} deixou cair um galho no quintal ${e(b, 'do', 'da')} ${b.n}. O quintal agradeceu a sombra e devolveu o galho.`],
  ['vidro', 'x', (a, b) => `Na casa de vidro ${e(a, 'do', 'da')} ${a.n}, ${b.n} foi ver as horas e entrou para o elenco.`],
  // sem tipo: vale para qualquer rua
  ['', 'x', (a, b) => `A Rua ${a.n} e a Rua ${b.n} vão se cruzar. As duas querem a preferência.`],
  ['', 'x', (a, b) => `Chegou carta para ${a.n} na casa ${e(b, 'do', 'da')} ${b.n}. O carteiro diz que a letra é a mesma.`],
  ['', 'x', (a, b) => `${a.n} e ${b.n} descobriram que têm a mesma risada. O cachorro caramelo já sabia.`],
  ['', 'x', (a, b) => `Faltou luz na Rua ${a.n}. ${b.n} levou vela, bolo e assunto.`],
  ['', 'x', (a, b) => `Abaixo-assinado pede silêncio na Rua ${a.n}. ${b.n} assinou duas vezes, com letras diferentes.`],
  ['', 'x', (a, b) => `Exame de vista: ${a.n} cumprimentou ${b.n} achando que era o espelho.`],
  ['', 'x', (a, b) => `Bolo da Rua ${a.n} perde para o bolo da Rua ${b.n}. A receita era igual, o forno não.`],
  ['', 'x', (a, b) => `Portão ${e(a, 'do', 'da')} ${a.n} continua fazendo barulho. ${b.n} já dormiu com ele e hoje não dorme sem.`],
  ['', 'x', (a, b) => `${b.n} pediu açúcar emprestado a ${a.n}. É a mesma xícara desde o começo da cidade.`],
  ['', '', a => `Hoje, a Rua ${a.n} amanheceu varrida. A vassoura não deixou assinatura.`],
  ['', '', a => `${a.n} foi escolhid${e(a, 'o', 'a')} personalidade do mês. Concorria sozinh${e(a, 'o', 'a')} e ficou nervos${e(a, 'o', 'a')} mesmo assim.`],
  ['', '', a => `Achados e perdidos: um guarda-chuva, uma dentadura e a paciência ${e(a, 'do', 'da')} ${a.n}.`]
];
// o que a rua comenta por causa de um marco: [tipo do marco, texto com (vida qualquer, nome da cidade, vidas)]
X.NOTM = [
  ['aeroporto', (a, c, N, h) => `Aeroporto de ${c} chega a ${h.pct}% das obras. Ontem estava em ${h.antes}%.`],
  ['semaforo', a => `Semáforo passou o dia no amarelo. ${a.n} ficou o dia inteiro pensando.`],
  ['prefeitura', a => `Prefeitura abre concurso para uma vaga. ${a.n} fez a prova, a redação e o café.`],
  ['ponto', a => `O ônibus das sete passou às sete. ${a.n} não estava preparad${e(a, 'o', 'a')} e perdeu.`],
  ['metro', a => `Metrô bate recorde de pontualidade: não saiu do lugar. ${a.n} chegou na hora.`],
  ['coreto', a => `Retreta no coreto às seis. ${a.n} pediu a única música que a banda não sabe.`],
  ['caixa', a => `Vai faltar água na Rua ${a.n}. A caixa-d’água avisou que avisou.`],
  ['feira', a => `Na feira, ${a.n} pechinchou tanto que saiu com a barraca.`],
  ['roda', a => `Roda-gigante parou com ${a.n} lá em cima. Pediu mais uma volta.`],
  ['shopping', a => `Escada rolante do shopping parou. ${a.n} esperou o conserto no meio dela.`]
];
// datas de verdade (js/sys/datas.js): a rua comenta uma vez
X.DATA = {
  natal: 'O Papai Noel passou de rua em rua. Na nossa, foi reconhecido e ficou para a ceia.', reis: ['A rua ainda está no panetone. A última caixa virou calço de mesa.', '', 'Devolveram um pote de sorvete com a tampa. A rua inteira saiu para ver.', '', 'Voltaram da praia. A areia veio junto e já tem lugar na calçada.', '', 'Desceram as luzes da praça. Uma continua acesa, e ninguém acha a tomada.'],
  virada: ['A queima de fogos vai durar quatro minutos. O cachorro caramelo já escolheu a cama.', 'Acabou o gelo na rua inteira. Acharam um saco, e ele ganhou escolta.', 'Nove da manhã e a rua em silêncio. Só a vassoura trabalha.', 'A rua voltou ao normal, com sono.'],
  carnaval: 'O bloco saiu da entrada da cidade, deu a volta no poste e se perdeu numa rua só.', abril: 'O aeroporto ficou pronto.', pascoa: 'Esconderam os ovos na rua inteira. Falta achar um, e está calor.', maes: 'As mães da rua pediram só uma coisa: silêncio até as nove. A banda foi avisada.',
  namorados: 'Fila na rua inteira para jantar. As mesas de um estão vazias e muito confortáveis.', junina: 'A quadrilha ensaiou na rua. “Olha a cobra” parou o trânsito de verdade.', pais: 'As meias acabaram na cidade toda.', patria: 'O desfile teve doze pessoas. Onze estavam desfilando.', criancas: 'Hoje a rua está fechada para carros e aberta para bola.',
  saci: 'Sumiram as chinelas direitas da rua inteira.', sexta13: 'Um gato preto atravessou a rua. O azar foi dele: estava sem semáforo.'
};
X.CARDAPIO = ['Vai chover na feira. A feira já sabe.', 'O cachorro caramelo foi visto em dois lugares ao mesmo tempo.'];

// nome da cidade: três sugestões por visita. {n} = nome de uma vida, {N} = sobrenome dela
X.SUGERE = [n => `${n}lândia`, n => `Nova ${n}`, (n, g) => `${g === 'f' ? 'Santa' : 'São'} ${n} do Trevo`, n => `Porto ${n}`, n => `Vila ${n}`, n => `${n} do Sul`, (n, g) => `${g === 'f' ? 'Dona' : 'Seu'} ${n} de Baixo`, n => `Alto ${n}`];
X.SUGERE2 = ['Bobópolis', 'Volta e Meia', 'Aqui de Novo', 'Boa Vista do Sofá', 'Rio Sem Peixe', 'Pão de Ontem', 'Passa Tempo', 'Água Morna', 'Encruzilhada Mansa', 'Ladeira do Meio', 'Domingo Grande', 'Curva do Café'];

// NASCER NA SUA CIDADE. c = cidade, a = uma vida { n, g, do, l: nome do lugar }, N = vidas
X.NASCE = [
  (c, N) => `A placa da entrada dizia “População: ${N}”. Pintaram ${N + 1} com a tinta ainda molhada.`,
  (c, N) => `No cartório de ${c}, a moça escreveu seu nome e disse: “Esse eu já escrevi”. Não tinha escrito.`,
  c => `${c} inteira apareceu no berçário. Cada um achou você parecido com alguém diferente.`,
  c => `Você nasceu em ${c}. A parteira disse “de volta?”, e ninguém entendeu, nem ela.`,
  c => `Em ${c}, uma vizinha levou bolo para a maternidade. Já sabia o sabor que você ia preferir.`,
  () => 'A banda do coreto errou o hino no dia em que você nasceu. Você chorou na nota certa.'
];
// [idade mínima, idade máxima, frase]. Uma na escola, uma na juventude, uma mais tarde
X.ECO = {
  escola: [
    a => `O professor perguntou quem foi ${a.n}, o nome da escola. Ninguém soube. Você sentiu uma coisa estranha e levantou a mão. Depois abaixou.`,
    a => `No pátio tem uma foto antiga de ${a.n}. Seus colegas passam correndo. Você sempre anda devagar naquele pedaço.`,
    a => `Trabalho de escola: quem foi ${a.n}? Você escreveu quatro páginas sem abrir um livro. Tirou nove. Faltou a fonte.`,
    a => `A escola montou uma peça sobre ${a.n}. Você ficou com o papel da árvore e passou o ensaio corrigindo as falas dos outros.`,
    a => `Caiu na prova: “Em que ano ${a.n} se mudou para cá?”. Você pôs o ano, o mês e o que tinha no caminhão.`,
    a => `O diretor não sabia em que carteira ${a.n} sentava. Você apontou a da janela. Viraram a carteira, e o nome estava embaixo.`
  ],
  rua: [
    a => `Você passou na frente ${de(a.l)} e soube onde ficava a chave reserva. Estava lá. Você pôs de volta.`,
    a => `Um turista queria conhecer ${a.l}. Você explicou o caminho, a história e o defeito da porta. Nunca tinha entrado.`,
    a => `Alguém pichou o muro da Rua ${a.n}. Você foi limpar às seis da manhã, sem saber por que era assunto seu.`,
    a => `Você sonhou com a planta ${de(a.l)}, inclusive a parte que a prefeitura não aprovou.`,
    a => `Na Rua ${a.n}, um cachorro muito velho veio correndo fazer festa em você. O dono disse que ele só fazia isso com uma pessoa.`,
    a => `O correio entregou na sua casa uma carta para ${a.n}. Você abriu por engano e respondeu por educação.`
  ],
  tarde: [
    (a, b) => `Você sentou na praça e contou ${a.l} de um lado, ${b.l} do outro. A rua inteira parecia um álbum de família de outra pessoa.`,
    a => `Uma criança perguntou se você tinha conhecido ${a.n}. Você ia dizer que não. Disse “bastante”.`,
    (a, b) => `Vão construir alguma coisa no terreno vazio do fim da rua, entre ${a.l} e o mato. Você achou o lugar ótimo.`,
    () => 'Abriram votação para o nome de uma rua nova. Você sugeriu “Rua de Quem Vier”. Perdeu para o nome de um vereador.',
    () => 'Você achou uma foto antiga da rua e contou os moradores. Deu um a mais. Contou de novo, e era você.',
    a => `Perguntaram a sua idade na fila do banco. Você ia somar a de ${a.n} junto e parou a tempo.`
  ],
  // o eco da juventude, quando o lote tem história para contar
  lote: {
    padaria: () => 'Na padaria, você pediu “o de sempre” na primeira visita. Veio certo.',
    sombrinha: a => `Choveu, e você entrou na Guarda-chuvas ${a.n}. O balconista perguntou a senha. Você respondeu sem pensar, e a porta dos fundos abriu.`,
    coxinha: () => 'Você deu a volta na coxinha gigante e achou uma mordida na parte de trás. Era do tamanho da sua.',
    castelo: a => `Na visita ao Palacete ${a.g === 'f' ? 'da' : 'do'} ${a.n}, o guia errou o nome de um corredor. Você corrigiu. Ele anotou.`,
    disco: () => 'De madrugada, a luz do disco voador piscou duas vezes. Você piscou a lanterna do celular de volta, por educação.',
    empada: () => 'Você pediu uma empada e conferiu por dentro antes de morder. A fila inteira fez igual.',
    pararaio: () => 'Armou chuva, e você atravessou a rua para não passar perto do para-raios. É o lugar mais seguro da cidade. Você sabe disso.',
    cine: a => `Passou um filme antigo de ${a.n} no cinema. Você riu meio segundo antes de cada piada.`,
    estadio: a => `Você visitou o estádio vazio e foi direto ao vestiário certo. O armário não abriu com a sua data de nascimento. Com a de ${a.n}, abriu.`,
    farol: () => 'Você subiu no farol à noite, numa cidade sem mar, e ficou procurando o barco. Um ônibus piscou de volta.',
    tunel: () => 'Você pisou numa tampa de bueiro que não era de bueiro. Olhou para os lados e empurrou de volta com o pé.',
    mansao: a => `A mansão de ${a.n} abriu para visita. Você achou o sétimo banheiro sem ajuda. Nem o guia sabia dele.`,
    passaponto: a => `O ponto que foi de ${a.n} vagou de novo. Você sentiu uma vontade enorme de abrir uma temakeria. A vontade também passou.`,
    laguinho: () => 'O bicho do laguinho ignora todo mundo. Para você, ele veio até a beirada. Ninguém ficou tranquilo com isso.',
    gatos: () => 'Um dos gatos da Casa dos gatos entrou no seu quarto, subiu na cama e dormiu. Ele parecia mais em casa que você.',
    controle: () => 'Você comprou um controle remoto velho na feira. Não serve em televisão nenhuma, mas encaixa na mão.',
    fonte: () => 'Você jogou uma moeda na fonte e esqueceu de fazer o pedido. Na semana seguinte, a creche mandou um bilhete agradecendo.',
    cadeia: () => 'Na visita à cadeia velha, que hoje é museu, você sentou num canto da cela e avisou: “Aqui pega menos vento”. O grupo ficou quieto até a lojinha.',
    vidro: () => 'Você acenou para a câmera da casa mais vigiada da rua. Não tinha câmera. Quem mora lá acenou de volta mesmo assim.',
    foguete: () => 'Deixaram você sentar na cabine do foguete. Você apertou três botões na ordem certa, e o segurança pediu para parar.',
    cartorio: () => 'No cartório, a moça trouxe a pasta errada. A letra da assinatura era a sua.',
    loterica: () => 'Você jogou na lotérica da rua e errou os seis números por um. Cada um deles. A moça do caixa pediu para tirar uma foto.',
    pico: () => 'Você subiu o pico da praça, de doze metros, e chorou lá em cima. Um menino de seis anos passou correndo e deu parabéns.',
    boteco: a => `No bar, acharam uma conta antiga em nome de ${a.n}. Você pagou, e ninguém estranhou.`
  }
};
X.OBRA = ['Se a vida {do} {n} parasse hoje, aqui ficaria {l}. A obra aceita mudança de planta.', 'Pela planta de hoje, vai ser {l}. Cada ano de vida mexe no projeto.', 'O pedreiro olhou a vida {do} {n} até aqui e já encomendou material para {l}.'];
X.VAZIO = ['O terreno está limpo e a rua está curiosa.', 'Já tem gente apostando no que vai ser. Ninguém acertou até hoje.', 'Quem vier agora fica do lado de gente conhecida.'];
X.CONVITE = [G => `🏘️ ${G.me.first} ainda nem acabou, e a cidade das suas vidas já tem tapume com o nome.`, () => '🏘️ As suas vidas viraram uma rua. Dá para passear nela, e o padeiro conhece você.', () => '🏘️ Cada vida que termina vira um lote numa cidade só sua. Tem gente lá esperando visita.'];
})();
