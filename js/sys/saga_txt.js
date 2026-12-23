/* BoboLife — Saga (prefixo sz_): os textos. Motor em saga.js, cenas em saga_cenas.js.

   Marcas nos textos (saga.js, SZ.tx):
   {N} nome do antepassado · {aN}/{AN} "a Simone"/"A Simone" · {dN} "da Simone" · {Q}/{CQ}/{dQ} "a sua avó"/"A sua avó"/"da sua avó"
   {ele} {Ele} {dele} {o} do antepassado · {O} do jogador · {S} sobrenome da família · {Y} ano do feito
   {pm}/{Pm}/{dpm}/{apm} "meu pai", "Meu pai", "do meu pai", "para o meu pai" (vira avô ou bisavô conforme os anos que passaram)
   {mm}/{Mm}/{dmm} o mesmo com mãe, avó, bisavó · {xm}/{Xm} segue o gênero guardado no feito */
'use strict';
(function () {
const B = window.B;
if (!B || !B.sys) return;
const SZ = B.sys.saga = { X: {} }, X = SZ.X;

// ======================================================================
// FEITOS: escolhas de eventos que já existem e que a rua não esquece
// w: [[evento, índice da escolha], ...] · t: fama (h honesta, g generosa, b brigona, e enrolada, z azarada)
// f: o que fez · x: como a história cresce nas gerações seguintes · c: quem aparece e onde · q: o que diz · r: o que acontece
// b: rótulo da primeira resposta, quando o padrão não serve · só f: vai para o livro, sem cena
// ======================================================================
X.F = {
  carteira: { t: 'h', w: [['a_carteira', 0], ['k_achou_carteira', 0], ['cr_carteira', 0], ['cr_carteira', 2]], f: 'devolveu uma carteira com o dinheiro todo dentro', x: ['a carteira já era uma mala', 'a mala já era um carro-forte, devolvido a pé'],
    c: 'Na fila da lotérica, um homem ouviu o seu sobrenome e tirou a carteira do bolso. Não era para pagar.', q: '“{AN} devolveu esta aqui {apm}, em {Y}. Com tudo dentro. Ele contou duas vezes e ficou com vergonha da segunda.”', r: 'Dentro da carteira tem um papelzinho com o nome {dele}, já quase transparente. A sua aposta, o homem fez questão de pagar.' },
  vidro: { t: 'h', w: [['k_vidro_vizinho', 0]], f: 'quebrou a janela de uma vizinha e bateu na porta para avisar', x: ['eram três janelas e uma porta de vidro', 'era o vitral da igreja, e {ele} avisou o padre no meio da missa'],
    c: 'A moça do cartório parou a caneta em cima do seu sobrenome.', q: '“{Mm} era a Dona Cotinha. Quebraram a janela dela onze vezes. Só uma criança bateu na porta para contar.” Ela virou o papel. “{S}.”', r: 'O seu processo estava no fundo da pilha. Saiu por cima, com todos os carimbos.' },
  testemunha: { t: 'h', w: [['rz_testemunha_ponto', 0]], f: 'disse a verdade numa briga de fila de ônibus', x: ['a briga era no tribunal', 'a briga era entre dois países, e o de bolsa vermelha ficou com o litoral'],
    c: 'No ponto, uma senhora de bolsa azul mediu você de cima a baixo.', q: '“{S}. {Mm} chegou primeiro neste ponto em {Y}, e {aN} disse para todo mundo que foi a de bolsa vermelha.”', r: 'Você disse que a verdade é a verdade. Ela respondeu que a verdade usava bolsa vermelha. Vocês pegam o mesmo ônibus.' },
  trapaca: { t: 'h', w: [['hb_trapaca', 0]], f: 'denunciou um trapaceiro numa final em que ninguém mais tinha reparado', x: ['o trapaceiro era o juiz', 'o trapaceiro era a cidade inteira, denunciada por ordem alfabética'],
    c: 'Você se inscreveu num torneio do bairro. Leram o seu nome em voz alta e a sala ficou quieta.', q: '“{S}, {dN}? Gente, hoje é para jogar direito.”', r: 'Dois competidores foram ao banheiro e voltaram com as mangas mais leves. Você perdeu na primeira rodada, honestamente.' },
  marlene: { t: 'h', w: [['s_celular_3', 0]], f: 'contou a verdade para uma senhora que esperava notícia de um amor antigo', x: ['a senhora tinha cem anos e esperava desde os doze', 'a senhora virou nome de praça, e a praça tem um banco virado para a estrada'],
    c: 'Você foi entregar uma encomenda no Lar Primavera, e a enfermeira chamou você de lado.', q: '“Tem uma foto no nosso mural, de {Y}: a Dona Marlene e {aN}, no bingo. Atrás está escrito: ‘a única pessoa que não me enganou’.”', r: 'Você pediu uma cópia. Deram a original, com a marca da fita.' },
  leao: { t: 'h', w: [['a_leao', 0]], f: 'declarou o imposto inteiro, sem esquecer nada', x: ['{ele} declarou até o troco da padaria', 'a Receita mandou um cartão de Natal, assinado por todos'],
    c: 'O fiscal puxou a sua ficha e se ajeitou na cadeira.', q: '“{S}. Aqui no setor tem uma pasta {dN}, de {Y}. É usada no treinamento. A gente chama de A Declaração.”', r: 'Liberaram a sua na hora. Dois estagiários vieram ver você de perto.' },
  juiz: { t: 'h', w: [['rz_juiz_pelada', 0]], f: 'apitou uma pelada sem favorecer o dono da bola', x: ['{ele} expulsou o dono da bola e a bola', 'era final de campeonato, com helicóptero'],
    c: 'Na praça, um homem parou você com a palma da mão aberta, como quem marca falta.', q: '“{S}? {Pm} era o dono da bola em {Y}. Levou um pênalti contra e contava isso todo Natal. Com respeito.”', r: 'Ele mandou um abraço atrasado para {Q}. E continua achando que não foi pênalti.' },
  guardanapo: { t: 'h', w: [['a_piramide', 1]], f: 'provou num guardanapo que uma pirâmide não fecha a conta', x: ['o guardanapo era um outdoor', '{ele} prendeu o faraó'],
    c: 'No banco, a gerente fechou a porta da sala antes de falar.', q: '“{Pm} entrou numa pirâmide em {Y}. {AN} tinha avisado, num guardanapo. De tudo que ele teve, sobrou o guardanapo.”', r: 'Ela tirou do seu contrato uma tarifa que não tinha nem nome. “É pelo guardanapo.”' },
  vaquinha: { t: 'g', w: [['rz_vaquinha', 0]], f: 'pôs dinheiro no sonho de uma hamburgueria de pão de queijo', x: ['{ele} vendeu o carro para ajudar', '{ele} inventou o pão de queijo'],
    c: 'Numa lanchonete, o rapaz do caixa não deixou você pagar.', q: '“Olha a parede: OS PRIMEIROS QUE ACREDITARAM. {AN} é o terceiro nome. São quatro, e um é {mm}.”', r: 'O hambúrguer vem no pão de queijo. É tão ruim quanto parece, e você repetiu.' },
  medula: { t: 'g', w: [['vo_medula', 0]], f: 'doou medula para uma pessoa que nunca conheceu', u: 1, x: ['ninguém aumentou nada: essa já era do tamanho certo'],
    c: 'Uma moça esperou você sair do mercado. Tinha um papel dobrado na mão e não sabia por onde começar.', q: '“{AN} doou medula para {mm}, em {Y}. Eu sou a parte que veio depois.”', r: 'O café durou a tarde inteira. Ela tem dois irmãos, uma filha e a mania de balançar o pé. Nada disso existiria.' },
  sangue: { t: 'g', w: [['ya_doar_sangue', 0]], f: 'doou sangue e guardou o adesivo', x: ['{ele} doava toda semana', '{ele} doava, ia a pé até o hospital e perguntava se queriam mais'],
    c: 'No hemocentro, a enfermeira mais antiga leu a sua ficha e foi buscar uma caixa de biscoito fechada.', q: '“{S} aqui ganha o pacote inteiro. É coisa de {Y}. Ninguém mais lembra por quê. Eu lembro.”', r: 'Você doou. Suco, biscoito e um adesivo. O adesivo é igual ao que {aN} deixou na gaveta.' },
  mudanca: { t: 'g', w: [['rz_mudanca_amigo', 0]], f: 'subiu cinco andares com o sofá de um amigo', x: ['eram doze andares e um piano', '{ele} subiu o prédio'],
    c: 'Você estava levando uma caixa escada acima quando um senhor largou a bengala para olhar.', q: '“{uS} {S} carregando coisa em escada. {AN} subiu o sofá {dpm} em {Y}. Cinco andares. O sofá está lá até hoje. Ninguém teve coragem de descer.”', r: 'Ele carregou a caixa por um andar, em homenagem. No outro, você levou a caixa e ele.' },
  cantinho: { t: 'g', w: [['s_restaurante_1', 0]], f: 'botou avental para tentar salvar um restaurante quebrado', x: ['{ele} cozinhava para oitocentos', 'foi numa noite só, com uma panela e uma colher'],
    c: 'No almoço, a cozinheira saiu lá de dentro só para ver o seu rosto.', q: '“{S}? Então entra pela cozinha. Foi por ali que {aN} entrou em {Y}, sem saber cortar uma cebola.”', r: 'Você saiu com uma marmita de tropeiro e cheiro de cebola na mão. Dinheiro, ninguém aceitou.' },
  bueiro: { t: 'g', w: [['a_gato_bueiro', 0], ['a_gato_bueiro', 1]], f: 'tirou um filhote de gato de dentro de um bueiro', x: ['eram sete gatos', 'era uma onça, e ela agradeceu'],
    c: 'Um gato atravessou a rua, sentou em cima do seu pé e não saiu. A dona veio correndo.', q: '“Desculpa, ele nunca faz isso. É de uma linhagem de bueiro. Quem tirou o primeiro foi {aN} {S}, em {Y}.”', r: 'Vocês compararam as árvores genealógicas. A do gato é mais completa.' },
  laranjas: { t: 'g', w: [['gr_ninguem_parava', 0]], f: 'parou num temporal para catar as compras de uma desconhecida', x: ['{ele} catou as compras do bairro inteiro', '{ele} segurou a enchente com o guarda-chuva'],
    c: 'Começou a chover forte. Uma mulher abriu um guarda-chuva enorme em cima de você, sem perguntar nada.', q: '“{AN} catou as laranjas {dmm} no meio de um temporal, em {Y}. Lá em casa, quem vê um {S} na chuva tem obrigação.”', r: 'Ela levou você até a porta e entregou uma bala de goma. Disse que a bala também fazia parte.' },
  gravida: { t: 'g', w: [['ol_fila_briga', 2]], f: 'cedeu o lugar na fila para uma grávida', x: ['{ele} cedeu o lugar, o carrinho e as compras', '{ele} fez o parto no caixa 4'],
    c: 'No mercado, a pessoa da frente viu o seu sobrenome no cartão e saiu da fila.', q: '“Passa. {AN} deu o lugar para uma grávida em {Y}. A barriga era a minha família inteira.”', r: 'Vocês ficaram cinco minutos discutindo quem ia primeiro. O caixa fechou.' },
  suspiro: { t: 'g', w: [['rz_k_saquinho_doce', 3]], f: 'dividiu o saquinho de doces com uma criança que chegou tarde', x: ['{ele} deu o saquinho e ficou só com o barbante', '{ele} fundou uma fábrica de suspiro'],
    c: 'Numa loja de doces, a dona pôs um suspiro no balcão e empurrou na sua direção.', q: '“{Mm} chegou tarde num dia de doce, em {Y}, e {aN} dividiu com ela. A loja começou aí. Pelo menos é o que ela contava.”', r: 'O suspiro estava amassado. É assim que servem para você, desde aquele dia.' },
  lanche: { t: 'g', e: 1, w: [['k_bullying', 2]], f: 'dividiu o lanche com quem roubava o lanche {dele}', x: ['{ele} montou uma cantina', 'a criatura virou bispo e agradece {aN} no sermão'],
    c: 'Um homem enorme parou na sua frente, no corredor do mercado, leu o seu sobrenome no crachá e abriu os braços.', q: '“{Xm} era o terror da escola até {Y}. Aí {aN} ofereceu metade do sanduíche. Ninguém tinha perguntado se era fome.”', r: 'O abraço tirou você do chão. Depois ele partiu o próprio pão e ficou com a metade menor.' },
  casaco: { t: 'g', w: [['ya_brecho', 1]], f: 'doou o guarda-roupa inteiro para um bazar', x: ['{ele} voltou para casa de toalha', '{ele} vestiu a cidade, tamanho por tamanho'],
    c: 'Um rapaz parou na sua frente com um casaco antigo, bem cortado, um número maior que ele.', q: '“Tem um nome costurado na gola: {N} {S}. Veio de um bazar, em {Y}. Já foi a quatro casamentos lá em casa.”', r: 'Ele quis devolver. Você disse que o casaco ainda tinha serviço. Saiu dali com um convite para o quinto casamento.' },
  bola: { t: 'g', w: [['rz_k_dono_bola', 0]], f: 'tinha a única bola de couro da rua e escolhia os times com justiça', x: ['{ele} escalou a seleção', '{ele} emprestava a bola para o outro lado e torcia contra si'],
    c: 'Um velho sentado na mureta do campinho chamou você com o queixo.', q: '“{AN} tinha bola de couro em {Y} e dividia os times direito. {Pm} jogou naquele time. Perderam de oito, mas direito.”', r: 'Faltava alguém para escolher os lados. O velho apontou para você, e nenhum menino discutiu.' },
  lasanha: { t: 'b', w: [['a_sogra_almoco', 2]], f: 'disse a verdade sobre a lasanha da sogra', x: ['{ele} disse no microfone', 'a lasanha pediu desculpa'],
    c: 'Num almoço, uma parente distante recusou a sua travessa com a palma da mão.', q: '“Nada contra você. Em {Y}, {aN} falou mal da lasanha da minha tia, na mesa. A gente faz a receita até hoje. Por princípio.”', r: 'Você comeu dois pratos pela paz entre as famílias. Continua com gosto de papelão com orégano.' },
  assalto: { t: 'b', w: [['a_assalto', 2]], f: 'reagiu a um assalto', x: ['eram três assaltantes', 'eram doze, e um pediu autógrafo'],
    c: 'Você foi ao posto de saúde medir a pressão. O enfermeiro leu o sobrenome e já pegou a gaze.', q: '“Dos {S} {dN}, que reagiu a assalto em {Y}? A gente tem uma gaveta separada para a sua família.”', b: 'Pedir desculpa pela gaveta', r: 'Você saiu com a pressão medida e um curativo preventivo.' },
  som: { t: 'b', w: [['a_vizinho_festa', 2], ['hm_nb_madrugada', 2]], f: 'respondeu à festa do vizinho com uma caixa de som maior', x: ['{ele} contratou uma escola de samba', 'a polícia chegou às três e ficou para dançar'],
    c: 'O vizinho novo veio se apresentar com um pote de geleia e um pacote de protetor de ouvido.', q: '“Minha família morou do lado {dN} em {Y}. A gente vem em paz.”', r: 'Vocês assinaram um acordo no verso da conta de luz: silêncio às dez, geleia uma vez por mês.' },
  marmelada: { t: 'b', w: [['ol_rivalbingo_1', 1]], f: 'gritou “marmelada” no meio do bingo da paróquia', x: ['{ele} interditou o bingo', 'o padre confessou'],
    c: 'No bingo da paróquia, a moça das cartelas leu o seu sobrenome e chamou o padre.', q: '“Padre, é da família {dN}. A de {Y}.” O padre contou as pedras uma por uma na sua frente e pediu que você assinasse embaixo.', b: 'Assinar sem reclamar', r: 'Você ganhou uma cesta de frutas na terceira rodada. Ninguém bateu palma.' },
  bege: { t: 'b', w: [['a_assembleia_condominio', 1]], f: 'fez um discurso de condomínio em defesa do bege-claro', x: ['{ele} falou por quatro horas', '{ele} pintou o portão de madrugada, com a luz do celular na boca'],
    c: 'Você acompanhou um amigo numa reunião de condomínio. O síndico viu o seu nome na lista e riscou um item da pauta.', q: '“Era a cor do portão. Em {Y}, {aN} falou quarenta minutos sobre bege-claro neste salão. A gente ainda está se recuperando.”', b: 'Prometer não opinar', r: 'Na saída, você olhou o portão. É bege. {AN} tinha razão.' },
  cancelada: { t: 'b', w: [['a_cancelado', 1]], f: 'foi cancelad{o} na internet e respondeu dobrando a aposta', x: ['{ele} respondeu a um milhão de pessoas, uma por uma', 'a internet é que saiu do ar'],
    c: 'Um adolescente virou a tela para você sem dizer bom dia.', q: '“É parente? {N} {S}, {Y}. Caiu na minha prova de História: ‘explique por que a pessoa não parou de responder’.”', b: 'Ajudar com a resposta', r: 'Você escreveu meia página. Tirou seis.' },
  farofa: { t: 'b', w: [['rz_churrasco_futebol', 3], ['rz_churrasco_futebol', 0]], f: 'quase acabou com um churrasco discutindo futebol', x: ['{ele} levou a churrasqueira embora', 'remarcaram o clássico para esperar {ele} terminar'],
    c: 'Num churrasco, um tio de outra pessoa mudou a farofa de lugar quando você sentou.', q: '“Precaução. Em {Y}, {aN} começou com ‘eu só acho que’, e {mm} voltou para casa a pé.”', r: 'Você elogiou a linguiça e ficou três horas sem falar de futebol. Foi a coisa mais difícil que fez no ano.' },
  valente: { t: 'b', e: 1, w: [['k_bullying', 0]], f: 'encarou o terror da escola na hora do recreio', x: ['eram cinco', 'era o diretor'],
    c: 'Na sala de espera, a pessoa do lado ouviu chamarem o seu nome e abraçou a própria bolsa.', q: '“{Xm} roubava lanche na escola. {AN} encarou, em {Y}. Lá em casa, quando some um iogurte, a gente ainda fala no assunto.”', r: 'Vocês apertaram as mãos. Depois, por via das dúvidas, cada um conferiu o próprio lanche.' },
  carimbo: { t: 'b', w: [['rz_cartorio', 1]], f: 'tentou vencer um cartório com lógica', x: ['{ele} autenticou o próprio carimbo', '{ele} provou que o cartório não existia'],
    c: 'No cartório, a atendente viu o seu sobrenome e pôs uma placa em cima do balcão.', q: 'A placa dizia: LÓGICA NÃO É DOCUMENTO. Embaixo, em letra menor: “{S}, {Y}”.', b: 'Entregar a cópia da cópia', r: 'Ela carimbou sem olhar e guardou a placa com carinho.' },
  heranca: { t: 'b', o: 1, w: [['rl_heranca_briga', 1]], f: 'brigou com a própria família por causa de uma herança' },
  ficou: { t: 'e', w: [['a_carteira', 2], ['a_carteira', 1], ['k_achou_carteira', 1], ['k_achou_carteira', 2], ['cr_carteira', 1]], f: 'achou uma carteira e ficou com o dinheiro', x: ['a carteira já era um envelope de banco', 'já falavam num cofre, com planta baixa'],
    c: 'Um homem conferiu o seu documento, conferiu o seu rosto e passou a própria carteira para o bolso da frente.', q: '“{Pm} perdeu a dele em {Y}. Contavam que quem achou tinha esse sobrenome e, na semana seguinte, sapato novo.”', r: 'Ele disse que não era com você. Mesmo assim, contou o troco três vezes.', pg: 'O homem dobrou uma nota em quatro, como o pai fazia, e guardou separada das outras.' },
  primo: { t: 'e', w: [['rz_fiado', 2]], f: 'pendurou a compra do mês no nome do primo', x: ['{ele} pendurou um carro', 'o primo fugiu do país por causa de uma lata de ervilha'],
    c: 'No mercadinho, a moça do caixa abriu uma gaveta e tirou um caderno mais velho que ela.', q: '“{S}. Página 14. Em {Y}, {aN} pendurou um mês de compra no nome do primo. A família do primo ainda pergunta.”', r: 'Ela riscou a linha com régua, soprou a tinta e fechou o caderno. “Agora, o pão.”', pg: 'Ela riscou a linha com régua, soprou a tinta e escreveu do lado: “pago, {hoje}”. Depois ligou para a família do primo.' },
  banheiro: { t: 'e', w: [['ya_conta_bar', 2]], f: 'foi ao banheiro na hora da conta', x: ['{ele} ficou lá até o bar fechar', '{ele} saiu pela janela e caiu em outro bar'],
    c: 'No restaurante, o garçom trouxe a conta antes do cardápio.', q: '“É regra da casa para {S}. Em {Y}, {aN} foi ao banheiro bem nessa hora. O bar virou restaurante, e a regra veio junto.”', b: 'Pagar antes de comer', r: 'Você pagou, deu gorjeta e só então foi ao banheiro. O garçom esperou na porta.' },
  marmita: { t: 'e', w: [['rz_marmita', 2]], f: 'comeu a marmita de outra pessoa na firma', x: ['era a marmita do dono, com o dono olhando', '{ele} comeu a geladeira'],
    c: 'Numa copa em que você nunca tinha entrado, a geladeira tinha um cadeado e uma etiqueta.', q: 'A etiqueta dizia “Protocolo {N}, {Y}”. A copeira olhou para o seu crachá, olhou para a etiqueta e ficou na frente da porta.', r: 'Você pediu desculpa por uma feijoada que nunca viu. Ela deixou você guardar um iogurte. Com recibo.' },
  docinho: { t: 'e', w: [['rz_casamento_docinhos', 0]], f: 'saiu de um casamento com a bolsa cheia de docinho', x: ['{ele} levou o bolo, com os noivos de cima', '{ele} levou o noivo, por engano'],
    c: 'Numa festa, uma senhora encostou na mesa de doces quando você entrou. Não comeu nada. Só ficou.', q: '“Minha tia vigiou uma mesa em {Y} e perdeu seis bem-casados para {aN}. Eu vim preparada.”', r: 'Você não chegou perto. No fim da noite, ela pôs um brigadeiro no seu bolso. “Pela trégua.”' },
  pizza: { t: 'e', w: [['rz_rodizio', 3]], f: 'saiu do rodízio com meia dúzia de fatias na bolsa', x: ['era a pizza inteira, com o suporte', '{ele} levou o forno'],
    c: 'Na porta da pizzaria, o gerente pediu para olhar a sua bolsa. Com educação.', q: '“É só com {S}. Em {Y}, {aN} saiu daqui com seis fatias. Meu avô era o garçom. Ele piscou, e pagou as seis.”', r: 'Você abriu a bolsa: lenço, chave, guarda-chuva. Ele ofereceu uma fatia para viagem, embrulhada como se deve.', pg: 'Você pagou seis fatias, com décadas de atraso. Ele registrou no caixa como “calabresa, histórica”.' },
  dentista: { t: 'e', w: [['rz_mudanca_amigo', 1]], f: 'inventou uma consulta no dentista para não ajudar numa mudança', x: ['{ele} arrancou um dente bom para sustentar a história', '{ele} virou dentista'],
    c: 'Um homem parou no meio da escada, com uma geladeira nas costas, e reconheceu você.', q: '“{S}! Em {Y}, {aN} disse {apm} que tinha dentista. Ele carregou uma geladeira sozinho. Esta.”', b: 'Segurar do outro lado', r: 'Foram três andares. Na hora da pizza, ele perguntou dos seus dentes.' },
  leaoe: { t: 'e', w: [['a_leao', 2]], f: 'esqueceu uma renda na hora de declarar', x: ['{ele} esqueceu que tinha renda', '{ele} declarou o Leão como dependente'],
    c: 'Chegou uma carta da Receita no seu nome. Dentro, só um cartão.', q: '“Prezad{O} {S}: em {Y}, {aN} esqueceu uma renda. Nós não esquecemos. Nada a pagar. Só queríamos que soubesse.”', b: 'Declarar tudo este ano', r: 'Você declarou tudo, inclusive o cartão.' },
  culpou: { t: 'e', w: [['k_vidro_vizinho', 2]], f: 'quebrou uma janela e pôs a culpa no filho do vizinho', x: ['{ele} apresentou testemunhas', 'o filho do vizinho confessou, de tão bem contada'],
    c: 'Um senhor de cabelo branco bateu na sua porta e não quis entrar.', q: '“{Pm} ficou uma semana de castigo em {Y} por uma janela que {aN} quebrou. Passou a vida dizendo que não foi ele. Eu queria ouvir isso de alguém desta casa.”', b: 'Dizer: não foi ele', r: 'Ele agradeceu, tirou um chapéu que não estava usando e foi embora mais alto.', pg: 'Ele não quis o dinheiro. Pediu a frase por escrito. Você escreveu “não foi ele”, assinou e datou.' },
  correu: { t: 'e', w: [['k_vidro_vizinho', 1]], f: 'quebrou uma janela e saiu correndo' },
  // daqui até o dino: sem cena, só livro e almoço de família. t: 'n' não entra na fama
  hortela: { t: 'e', w: [['rz_troco_bala', 1]], f: 'tentou pagar o pão com bala de hortelã', x: ['{ele} comprou um carro com bala de hortelã', 'o banco mandou recolher as balas'] },
  tamborim: { t: 'n', w: [['hol_carn_escola', 0]], f: 'tocou tamborim no desfile da Unidos da Bobolândia', x: ['{ele} era a bateria inteira', 'a escola ganhou com dez em tudo, até em tamborim'] },
  buraco: { t: 'n', w: [['rz_buraco_turistico', 0]], f: 'organizou a festa de aniversário de um buraco da rua', x: ['o buraco apagou as velinhas', 'o buraco saiu candidato'] },
  bananeira: { t: 'n', w: [['rz_buraco_turistico', 1]], f: 'plantou uma bananeira num buraco da rua', x: ['era um pomar, com porteira', 'mudaram a rua de lugar para não incomodar a bananeira'] },
  galo: { t: 'n', w: [['rz_galo', 2]], f: 'passou a acordar às três da manhã junto com o galo do vizinho', x: ['{ele} é que acordava o galo', '{ele} cantava, e o galo passava o café'] },
  ladrao: { t: 'g', w: [['cr_ladrao_trapalhao', 1]], f: 'soltou um ladrão entalado na janela e serviu café para ele', x: ['o ladrão ficou para o almoço', 'o ladrão virou padrinho de alguém da família'] },
  baguete: { t: 'b', w: [['cr_heroi', 0]], f: 'enfrentou um assaltante armado com uma baguete', x: ['eram duas baguetes', 'era um canhão, e {ele} pediu manteiga'] },
  balcao: { t: 'e', w: [['cr_heroi', 2]], f: 'se escondeu atrás do balcão num assalto e comeu dois pães de queijo', x: ['{ele} comeu a fornada', 'o assaltante pagou a conta {dele}'] },
  banho: { t: 'g', w: [['pt_doacao_abrigo', 1]], f: 'deu banho em doze cachorros num sábado', x: ['eram cem cachorros', 'tinha um cavalo na fila, e {ele} não teve coragem de dizer que não'] },
  milharal: { t: 'e', w: [['rz_et_milharal', 1]], f: 'cobrou ingresso para ver um círculo no milharal', x: ['{ele} é que tinha feito o círculo', 'uns visitantes pediram o dinheiro de volta em outra língua'] },
  lata: { t: 'z', w: [['rz_et_milharal', 3]], f: 'bebeu uma lata achada no meio de um milharal', x: ['{ele} brilhou no escuro por uma semana', '{ele} pegava rádio com o dente'] },
  boi: { t: 'n', w: [['rz_boi_estrada', 1]], f: 'negociou com um boi no meio da estrada', x: ['o boi assinou', 'o boi abriu firma e chamou {ele} para sócio'] },
  improviso: { t: 'z', w: [['rl_pedido_flashmob', 1]], f: 'dançou de improviso no pedido de casamento dos outros', x: ['{ele} saiu de lá com dois pedidos de casamento', 'o shopping fechou para limpar as lágrimas'] },
  pombo: { t: 'g', w: [['rz_pombo_escolheu', 0]], f: 'adotou um pombo', x: ['eram trinta pombos, todos com nome e sobrenome', 'o pombo pagava as contas {dele} no banco'] },
  cartaz: { t: 'b', w: [['a_protesto', 0]], f: 'foi a um protesto com um cartaz feito em casa', x: ['o cartaz foi parar num museu', 'caiu um ministro, por causa da letra'] },
  audio: { t: 'b', w: [['rz_zap_audio', 2]], f: 'respondeu um áudio de onze minutos com um de doze', x: ['o áudio tinha duas horas e intervalo', 'ninguém chegou ao fim do áudio até hoje, e a família se reveza'] },
  pave: { t: 'e', w: [['hol_natal_pave', 1]], f: 'levou para a ceia um pavê de padaria e deixou acharem que era caseiro', x: ['a padaria é que pediu a receita', '{ele} era don{o} da padaria e não contou para ninguém'] },
  peruca: { t: 'e', w: [['cr_seguranca', 2]], f: 'despistou o segurança do shopping numa loja de perucas', x: ['{ele} usou a peruca por um ano', 'o segurança se aposentou procurando'] },
  rapido: { t: 'e', w: [['rz_promo_mercado', 2]], f: 'passou quarenta itens no caixa rápido', x: ['eram oitenta itens e um sofá', 'a fila {dele} ainda está lá'] },
  biscoito: { t: 'h', w: [['pt_perdido_achado', 0]], f: 'devolveu para a família um cachorro perdido chamado Biscoito', x: ['o Biscoito pesava sessenta quilos e foi no colo', 'o Biscoito vinha visitar no Natal, sozinho, de ônibus'] },
  manual: { t: 'n', w: [['a_pais_celular', 2]], f: 'escreveu um manual de celular para a própria família e mandou plastificar', x: ['o manual tinha três volumes', 'o manual tem um capítulo só sobre cunhado'] },
  cadeia: { t: 'n', w: [['rz_quermesse', 1]], f: 'pagou para prender gente na cadeia da quermesse', x: ['prenderam o padre junto', 'uma pessoa continua lá, porque gostou'] },
  vaca: { t: 'z', w: [['rz_sitio_tio', 1]], f: 'tentou tirar leite de uma vaca', x: ['a vaca prestou queixa', 'era um touro, e ele foi muito compreensivo'] },
  corrida: { t: 'z', w: [['a_corrida_rua', 1]], f: 'entrou numa corrida de dez quilômetros sem treinar', x: ['foram vinte, porque {ele} errou a curva', 'segundo um primo, {ele} ainda está correndo'] },
  tampinha: { t: 'n', w: [['rz_tampinha', 0]], f: 'passou meses juntando tampinha premiada', x: ['o prêmio era outra tampinha', '{ele} fez um portão de tampinha'] },
  dino: { t: 'e', w: [['ya_encomenda', 1]], f: 'abriu a encomenda da vizinha e foi vist{o} dentro de uma fantasia de dinossauro', x: ['eram duas fantasias e um carro alegórico', 'o dinossauro era de verdade e ficou para o jantar'],
    c: 'Na portaria, o porteiro novo leu o seu nome e pôs a mão em cima de uma caixa.', q: '“O antigo deixou um bilhete, de {Y}: ‘{S}, não entregar caixa de ninguém’. Do lado tem um desenho de dinossauro. Eu achei que era código.”', b: 'Explicar o dinossauro', r: 'Ele ouviu até o fim. Agora o bilhete tem dois dinossauros.' },
  frango: { t: 'z', w: [['a_tatuagem', 0]], f: 'tatuou um poema que era “frango xadrez, porção média”', x: ['a porção já era grande', 'era o cardápio inteiro, com telefone e taxa de entrega'],
    c: 'Num restaurante, o cozinheiro saiu da cozinha com uma foto antiga na mão.', q: '“Este braço é da sua família? {N}, {Y}. Um turista fotografou e pendurou aqui. Virou prato da casa.”', b: 'Pedir o prato', r: 'Número 12. Veio frango xadrez, porção média. Estava ótimo.' },
  golpe: { t: 'z', w: [['w_golpe_ligacao', 0], ['a_golpe_pix', 0]], f: 'caiu num golpe por telefone', x: ['o golpista chorou e devolveu metade', 'o golpista virou compadre'],
    c: 'O telefone tocou, a pessoa disse o seu nome completo e você já ia desligar.', q: '“Não desliga. Achei um caderno {dpm} com o nome {dN}, {Y} e um valor. Ele vivia disso. Eu estou devolvendo, um por um.”', b: 'Ouvir até o fim', r: 'Caiu na conta no dia seguinte: o valor exato de {Y}, sem correção. Hoje paga um cafezinho. Você tomou o cafezinho.' },
  enchente: { t: 'z', w: [['rz_alagamento', 3]], f: 'tentou atravessar uma enchente de carro, com fé', x: ['{ele} chegou a outra cidade', 'o carro tem nome de peixe e está num aquário'],
    c: 'Na oficina, o mecânico ouviu o seu sobrenome e foi buscar um quadro.', q: '“{Pm} atendeu {aN} em {Y}. Tirou este peixe de dentro do filtro de ar.” O peixe estava emoldurado.', b: 'Pedir para ver o peixe', r: 'O peixe tem cara de parente. Ele fez desconto na revisão, “pela história”.' },
  balao: { t: 'z', w: [['rz_cha_revelacao', 1]], f: 'chutou o balão de um chá revelação para a churrasqueira do vizinho', x: ['o balão derrubou um drone da prefeitura', 'o balão nunca desceu'],
    c: 'Uma pessoa que você nunca viu apertou a sua mão com muita solenidade.', q: '“Eu sou o balão.” Você esperou. “O chá revelação de {Y}. {AN} chutou, e o vizinho soube antes da minha família se eu era menino ou menina.”', b: 'Pedir desculpa pelo chute', r: 'Vocês trocaram telefone. Ficou salvo como “Balão”.' }
};

// como a pessoa era, segundo quem lembra. k: capítulo do antepassado (saga.js)
X.LEMBRA = [
  { se: k => k.s && !k.s[1], t: '“Falava em {sv}. Toda semana, na mesma hora.” Você nunca tinha ouvido falar disso.' },
  { se: k => k.s && k.s[1], t: '“Queria {sv}. Todo mundo achava graça. Depois ninguém achou mais.”' },
  { se: k => k.j, t: '“Falava do serviço até na fila do pão. {j}, não era? Eu sei tudo sobre isso e nunca usei.”' },
  { se: k => k.p, t: '“Andava sempre com {P}. {um} reclamava do frio e {outro} levava os dois casacos.”' },
  { se: k => k.k >= 3, t: '“Passava aqui com {k} crianças e contava em voz alta, para não perder nenhuma. Um dia deu uma a mais. Era minha.”' },
  { se: k => k.a >= 85, t: '“Aos oitenta dizia que já estava de saída. Foi embora de todas as festas por último.”' },
  { se: k => k.a < 60, t: '“Ficou devendo uma visita. A gente deixou a cadeira puxada por um tempo.”' },
  { t: '“Ria antes de contar a piada. Ninguém nunca ouviu o final de nenhuma.”' },
  { t: '“Dizia ‘vou só ali’ e voltava com pão, uma história e alguém de carona.”' },
  { t: '“Sabia o nome de todos os cachorros da rua. O dos donos, mais ou menos.”' }
];
X.COMUM = ['Você disse que {S} tem em todo lugar. A pessoa olhou para o seu nariz e não discutiu.', '“Deve ser outra família”, você falou, com a cara {dN}.', 'Você negou. Da calçada, no mesmo instante, alguém gritou o seu sobrenome.', 'A pessoa concordou, por educação, e continuou olhando até você virar a esquina.'];

// a história cresce
X.CONTA = ['No almoço, contaram de novo do ano em que {aN} {f}. Na versão de hoje, {x}.', 'Uma criança da família explicou para outra que {aN} {f}. Só que agora {x}.', 'Você contou para uma visita que {aN} {f}. Quando percebeu, {x}. Não deu para voltar atrás.', 'O caso {dN} circulou outra vez no grupo da família. {CQ} {f}, em {Y}. No áudio, {x}.', 'Você jurava que {aN} {f}, e só. Uma prima corrigiu: {x}.', 'Perguntaram se é verdade que {aN} {f}. É. A parte em que {x}, ninguém garante.'];

// ======================================================================
// A FAMA DO SOBRENOME
// ======================================================================
X.TAG = { h: 'gente honesta', g: 'gente de mão aberta', b: 'gente que não leva desaforo', e: 'gente enrolada', z: 'gente sem sorte' };
X.RUA = {
  h: ['A moça da padaria mandou levar e pagar depois. “{S}, né? Depois você traz.” Nem anotou.', 'Sobrou dinheiro na vaquinha da rua e deixaram com você. Ninguém votou.', 'Acharam um guarda-chuva na calçada e perguntaram primeiro se era seu. Não era. Pediram para você guardar.'],
  g: ['Chegou uma caixa de manga sem bilhete. É época, e na rua se sabe quem já dividiu com quem.', 'Uma criança que você não conhece entrou, tomou água, agradeceu pelo sobrenome e saiu.', 'O moço do gás não aceitou gorjeta. Disse que a sua família já deu.'],
  b: ['A loja trocou o produto antes de você terminar a frase. O vendedor novo perguntou por quê. “É {S}”, disse o antigo.', 'No grupo da rua, escreveram: “alguém avisa, com jeito”. Todo mundo sabia para quem era o jeito.', 'Você pediu licença num corredor cheio. Abriram demais.'],
  e: ['O moço da feira pesou, cobrou, recebeu e só então entregou. Com os outros é na ordem contrária.', 'Você emprestou uma caneta no banco, e a moça anotou o seu nome. A caneta era sua.', 'O seu número saiu na rifa da rua. Fizeram outro sorteio, para garantir.'],
  z: ['Na excursão, ninguém quis a poltrona do seu lado. Deu para esticar as pernas a viagem inteira.', 'Caiu um vaso na calçada, a um metro de você. “Errou”, disse o porteiro, com respeito pela tradição.', 'Você ganhou uma panela num sorteio. Avisaram por telefone, por mensagem e pessoalmente, porque ninguém acreditava.']
};
// linhas de herança sem feito nenhum. d: distância mínima e máxima
X.SANGUE = [
  { id: 'foto', d: [1, 9], t: 'Apareceu uma foto {dN} com a sua idade. Três pessoas disseram que é a sua cara. A quarta perguntou quando você tinha cortado o cabelo.' },
  { id: 'louro', d: [1, 3], t: 'Você achou a letra {dQ} num potinho de tempero: “louro, acho”. Não era louro.' },
  { id: 'batida', d: [1, 2], t: 'Você bateu duas vezes no batente antes de sair de casa. {CQ} fazia isso. Ninguém ensinou.' },
  { id: 'cotovelo', d: [2, 9], t: 'Passou uma imagem antiga na TV, de {Y}. Você procurou {aN} no fundo, por hábito. Tinha um cotovelo parecido.' },
  { id: 'escola', d: [2, 9], esc: 1, t: 'Pediram na escola a história da família. Você começou por {N}, nascid{o} em {Y}. A professora perguntou se dava para começar mais perto.' },
  { id: 'casaco', d: [1, 2], t: 'Fez frio e você abriu o armário certo sem pensar. O casaco {dQ} ainda tinha um papel de bala no bolso. Você pôs de volta.' }
];

// ======================================================================
// A FRASE: encolhe uma vez por geração, a não ser que alguém explique
// ======================================================================
X.FR = [
  { id: 'onibus', c: ['Pressa é para quem perdeu o ônibus.', 'Pressa é para quem perdeu.', 'Pressa perdeu o ônibus.', 'O ônibus tem pressa.', 'Ônibus.'] },
  { id: 'sacola', c: ['Guarda a sacola, que um dia serve.', 'Guarda, que um dia serve.', 'Guarda um dia.', 'Um dia, sacola.', 'Sacola.'] },
  { id: 'chuva', c: ['Primeiro o guarda-chuva, depois a opinião.', 'Primeiro o guarda-chuva.', 'O guarda-chuva tem opinião.', 'Respeita o guarda-chuva.', 'Guarda-chuva.'] },
  { id: 'cafe', c: ['Desculpa se pede com o café ainda quente.', 'Desculpa se pede com café.', 'Pede desculpa ao café.', 'O café que peça desculpa.', 'Café.'] },
  { id: 'casaco', c: ['Leva o casaco, que o frio não avisa.', 'Leva o casaco e não avisa.', 'Avisa o casaco.', 'O casaco já sabe.', 'Casaco.'] },
  { id: 'porta', c: ['Porta batida não encerra conversa.', 'Porta não encerra conversa.', 'A conversa encerra a porta.', 'Encerra a porta.', 'Porta.'] },
  { id: 'doce', c: ['Conta se divide, sobremesa se disputa.', 'Conta se disputa, sobremesa se divide.', 'Sobremesa não se conta.', 'Não conta da sobremesa.', 'Sobremesa.'] },
  { id: 'hum', c: ['Hum.', 'Hum?', 'Hm.', 'H.', '…'], m: 1 }
];
X.FRS = [
  ['O copo caiu, {X} chorou e o feijão queimou, nessa ordem. Você abriu a boca para dizer alguma coisa de pai ou mãe e saiu isto:', 'um copo quebrado'],
  ['{X} perguntou por que as coisas são assim, com a boca cheia de pão. Você não fazia ideia. Mesmo assim, respondeu:', 'uma pergunta de boca cheia'],
  ['{X} não queria ir. Depois não queria voltar. No portão, com a mochila na mão, você disse:', 'uma mochila no portão']
];
X.FRR = ['{X} parou para pensar no assunto. “O que isso quer dizer?” Você também estava pensando.', 'Dois dias depois, {X} disse a mesma coisa para outra criança. Com a sua voz.', '{X} repetiu a frase na escola, na padaria e, na semana seguinte, para você, bem na hora errada.', '{X} achou bonito e escreveu na capa do caderno, com um erro.'];
// a frase nas gerações seguintes: a mesma situação, contada de outro jeito a cada vez
X.FRO = [
  ['Caiu um copo na cozinha.', 'Um prato foi para o chão, bem devagar.', 'O micro-ondas apitou, a visita chegou e alguém começou a chorar.'],
  ['Veio uma pergunta sem resposta, com a boca cheia.', '“Mas por quê?”, pela quinta vez seguida.', 'Perguntaram uma coisa que nem a escola sabe.'],
  ['Ninguém queria sair de casa.', 'A mochila pronta, o tênis no pé errado e nenhuma vontade.', 'Estavam atrasados, e faltava um pé de meia.']
];
X.FR0 = [['{X} repetiu três vezes, baixinho, e errou na terceira. Ficou a terceira.', '{X} decorou a frase da família: “{F}” Repetiu três vezes e errou na última. Ficou a última.'], ['{X} aceitou, com a cara de quem vai conferir depois. Conferiu com o vizinho.', '{X} quis saber da frase da família, “{F}”. Você disse que sempre foi assim, e a dúvida foi parar no vizinho.'], ['“Então está bom”, disse {X}, e saiu usando errado.', 'Você disse “{F}”, como sempre se disse na família, e {X} saiu usando errado.']];
X.FR2 = [['Você disse {i}. {X} acreditou e já explicou para a rua inteira.', '{X} quis saber o que quer dizer a frase da família, “{F}”. Você disse {i}, e agora a rua inteira acha isso também.'], ['Você disse {i}. {X} levou para a escola como dever de casa. Tirou dez.', 'Você inventou, para {X}, {i}: a frase da família, “{F}”. Virou dever de casa e tirou dez.'], ['Você disse {i}. Horas depois, você mesm{O} já estava acreditando.', 'Você disse para {X} {i}, a frase da família: “{F}”. À noite, você mesm{O} já estava acreditando.']];
X.FRI = ['que era sobre não correr na escada', 'que era um conselho de dinheiro', 'que era sobre cunhado', 'que era o que os antigos diziam quando ia chover', 'que era o nome de um peixe'];
X.FRC = ['Você disse “{F}” para uma fila inteira. Um senhor respondeu “amém”.', 'A máquina engoliu a sua moeda. “{F}”, você falou para ela. Com {aN} funcionava.', 'Escreveram “{F}” no bolo de aniversário da família. A confeiteira ligou duas vezes para confirmar.', { x: 18, t: '{X} ligou com um problema de adulto, e você só conseguiu dizer “{F}”. Fez-se um silêncio na linha. Depois veio um “obrigad{xo}”.' }];

// ======================================================================
// O SONHO QUE FICOU: sv o que queria · o objeto na gaveta · fz rótulo · r resultado · z para o livro · $ custo em reais de 2026
// ======================================================================
X.SO = {
  rico: { sv: 'ficar ric{o}', o: 'um pote com a etiqueta PRIMEIRO MILHÃO e moedas até a metade', fz: 'Pôr uma moeda no pote', r: 'Você pôs uma moeda e devolveu o pote ao lugar. No ritmo da família, o milhão sai no ano de {mil}.', z: 'Pôs uma moeda no pote do primeiro milhão' },
  famoso: { sv: 'ser famos{o}', o: 'trinta folhas com o mesmo autógrafo, treinado', fz: 'Dar um autógrafo {dN}', r: 'Você deixou uma das folhas dentro de um livro, no banco da praça. No dia seguinte tinham levado o autógrafo e deixado o livro.', z: 'Distribuiu o autógrafo {dN} na praça' },
  familia: { sv: 'ter uma família grande', o: 'uma toalha de mesa de doze lugares, ainda no plástico', fz: 'Encher a mesa', r: 'Você chamou parente, vizinho e o rapaz da entrega. Deu onze. O décimo segundo lugar ficou para {N}, que ia reclamar do arroz.', z: 'Encheu a mesa de doze lugares {dN}' },
  viajar: { sv: 'conhecer o mundo', o: 'um mapa-múndi com um alfinete só, em cima de casa', fz: 'Espetar o segundo alfinete', $: 2500, r: 'Você foi com a foto {dele} no bolso. Lá no alto, com vento, tirou a foto e virou para a vista. Um casal achou normal e quis tirar uma de vocês dois.', z: 'Levou a foto {dN} para ver o mundo' },
  doutor: { sv: 'fazer um doutorado', o: 'uma tese só com o título: “A Influência do Cafezinho nas Decisões Nacionais, vol. 1”', fz: 'Escrever a primeira página', r: 'Você escreveu a primeira página da tese. Levou um mês e ficou boa. Deu para entender por que {ele} parou no título.', z: 'Escreveu a primeira página da tese {dN}' },
  medico: { sv: 'fazer Medicina', o: 'um estetoscópio de brinquedo com a ponta gasta', fz: 'Dar ao posto de saúde', r: 'A médica pendurou o estetoscópio de brinquedo na sala das crianças. Toda semana, alguém de quatro anos examina a médica.', z: 'Deu ao posto de saúde o estetoscópio de brinquedo {dN}' },
  atleta: { sv: 'jogar bola num estádio', o: 'um par de chuteiras lustradas, sem marca de grama', fz: 'Jogar com as chuteiras', r: 'As chuteiras eram dois números menores. Você ficou quinze minutos em campo, acertou um passe e passou três dias sem descer escada. Mas agora elas têm grama.', z: 'Pôs grama nas chuteiras {dN}' },
  artista: { sv: 'fazer sucesso com música', o: 'uma gravação com metade de uma canção', fz: 'Inventar a outra metade', r: 'Você gravou a metade que faltava da canção. Não combina com a {dele}: dá para ouvir onde uma pessoa acaba e a outra começa. É a parte de que você mais gosta.', z: 'Gravou a metade que faltava da canção {dN}' },
  ator: { sv: 'brilhar numa novela', o: 'um papel com três falas sublinhadas', fz: 'Dizer as três falas', r: '“O jantar está servido.” “Ela não vem.” “Chove.” Você disse na cozinha, com as pausas. Alguém da casa bateu palma sem entender.', z: 'Disse, na cozinha, as três falas que {aN} tinha decorado' },
  politico: { sv: 'ganhar uma eleição', o: 'um santinho de uma campanha que nunca aconteceu', fz: 'Cumprir uma promessa', r: 'Das cinco promessas do santinho, dava para fazer uma: a lâmpada do ponto de ônibus. Você trocou numa terça, com escada emprestada. Mandato encerrado com 20% de aproveitamento.', z: 'Trocou a lâmpada que {aN} tinha prometido em campanha' },
  casa: { sv: 'ter a casa própria quitada', o: 'um capacho escrito BEM-VINDO, nunca usado', fz: 'Pôr na sua porta', r: 'Em três semanas, já parecia que o capacho sempre tinha sido dali. Você limpou os pés e entrou.', z: 'Pôs na porta o capacho que {aN} guardou a vida toda' },
  amor: { sv: 'encontrar um grande amor', o: 'um cartão de namorados assinado, sem destinatário', fz: 'Mandar para alguém', r: 'Você deixou o cartão na caixa de correio de uma vizinha que mora só. Ela passou a varrer a calçada de batom. Ninguém desmentiu.', z: 'Entregou, a uma vizinha, o cartão de namorados {dN}' },
  topo: { sv: 'chegar ao topo da firma', o: 'uma plaquinha de mesa com o nome {dele} e o cargo em branco', fz: 'Mandar gravar o cargo', $: 90, r: 'O rapaz da gravação perguntou qual cargo pôr na plaquinha. Ficou assim: “{N} {S}, Diretoria de Tudo”. Está na sua estante, virada para a porta.', z: 'Promoveu {N} à Diretoria de Tudo' },
  empresa: { sv: 'ter o próprio negócio', o: 'um cartão de visita de uma firma que não abriu', fz: 'Ligar para o número', r: 'Você ligou para o número do cartão. Atendeu uma pastelaria. Contaram que de vez em quando alguém liga perguntando pela firma. Você pediu dois de carne.', z: 'Ligou para a firma que {aN} não abriu' },
  cem: { sv: 'chegar aos cem anos', o: 'uma caixa com cem velinhas, contadas duas vezes', fz: 'Acender as que faltaram', r: 'Você acendeu {falta} num bolo de padaria, apagou em quatro sopros e guardou o resto. Já adianta o seu lado.', z: 'Acendeu as velinhas que faltaram {pN}' },
  bondade: { sv: 'ser uma pessoa muito boa', o: 'um caderninho de boas ações numeradas, parado na 212', fz: 'Fazer a 213', r: 'Você carregou as compras de um vizinho por dois andares e anotou. A letra mudou. A conta continua.', z: 'Continuou o caderninho de boas ações {dN}, a partir da 213' },
  aventura: { sv: 'viver uma grande aventura', o: 'uma mochila pronta, com corda, lanterna e um pão que já não era pão', fz: 'Sair com a mochila', r: 'Você subiu o morro mais perto, acendeu a lanterna lá em cima e desceu. A corda não serviu para nada.', z: 'Subiu um morro com a mochila que {aN} deixou pronta' },
  genio: { sv: 'ser a pessoa mais inteligente da sala', o: 'um cubo colorido com uma face pronta', fz: 'Terminar o cubo', r: 'O cubo levou quatro meses e a ajuda de um menino de nove anos. Quando ficou pronto, você mostrou para a foto {dele}. A foto não disse que já sabia.', z: 'Terminou o cubo que {aN} deixou com uma face pronta' }
};

// ======================================================================
// GRATIDÃO, COISA DOS OUTROS, DINHEIRO EMPRESTADO, LIVRO
// w: de onde vem · d: o que foi (para o livro) · o: objeto na gaveta · ab: o que o morto lê · t: a cena · c: [rótulo, resultado, z ('' = continua em aberto), $]
// ======================================================================
X.PE = {
  gas: { w: [['rz_gas_acabou', 1]], o: 'um bilhete: “devo um fogão à vizinha”', ab: 'O fogão que a vizinha emprestou, e ninguém devolveu a gentileza', ic: '🍚', tt: 'Meia panela de arroz',
    t: 'Bateram na sua porta com uma panela de arroz pela metade. “Acabou o gás. {Mm} dizia que, se um dia acabasse, era para procurar um {S}. Que vocês estavam devendo um fogão desde {Y}.”',
    c: [['Emprestar o fogão', 'O arroz terminou no seu fogão. Você ficou do lado dando palpite no sal, o tempo todo. A dívida está paga, com juros.', 'Pagou, em arroz, o fogão que uma vizinha tinha emprestado {pN}'], ['Pôr mais um prato na mesa', 'Sobrou arroz, assunto e uma tampa que não é sua. A família agora deve uma tampa.', 'Pagou o fogão de {Y} com um almoço'], ['Dizer que o seu também acabou', 'A panela foi embora pela metade. Cinco minutos depois, o cheiro do seu almoço saiu pela janela e contou tudo.', '']] },
  luz: { w: [['rz_falta_luz', 2]], o: 'um guardanapo com a planta de um sofá e vinte e três nomes', ab: 'O sofá do vizinho do gerador, onde coube todo mundo', ic: '🕯️', tt: 'Fila na sua porta',
    t: 'Faltou luz no bairro inteiro, menos na sua casa. Em dez minutos tinha fila. O primeiro disse: “{Pm} tinha um gerador. Em {Y}, {aN} viu o fim da novela no nosso sofá. Hoje também é o último capítulo.”',
    c: [['Abrir a porta', 'Entraram na sua sala vinte e três pessoas e duas cadeiras. Alguém contou o final antes. O sofá de {Y} está pago.', 'Abriu a sala para vinte e três pessoas, como tinham feito com {N}'], ['Virar a TV para a janela', 'A calçada assistiu em pé, sem som. Um menino fez as vozes. Dizem que ficou melhor.', 'Virou a TV para a rua, para pagar um sofá de {Y}'], ['Apagar a luz e ficar quiet{O}', 'Você apagou tudo e ficou no escuro, como os outros. Perdeu o final também.', '']] },
  troco: { w: [['rz_cobrador_troco', 0]], o: 'uma moeda colada num papel: “troco do Seu Benedito”', ab: 'O troco do Seu Benedito, do ônibus', ic: '🪙', tt: 'O troco do Seu Benedito',
    t: 'No ônibus, um rapaz passou o cartão, passou de novo e ficou vermelho. No crachá dele estava escrito Benedito Neto. Em {Y}, foi um Seu Benedito que completou a passagem {dN}.',
    c: [['Pagar a passagem', 'Ele disse que devolvia. Você disse que já estava devolvido, desde {Y}. Ele desceu dois pontos depois, ainda fazendo a conta.', 'Pagou a passagem do neto do Seu Benedito'], ['Contar a história primeiro', 'Ele ligou para casa e confirmou: o avô contava igual, com menos moedas. No fim quem pagou foi o motorista, para a fila andar.', 'Achou o neto do Seu Benedito no ônibus'], ['Olhar pela janela', 'Você olhou pela janela até o seu ponto. A janela estava embaçada, e todo mundo viu.', '']] },
  sofa: { w: [['ya_chave', 2]], o: 'uma chave que não é de vocês, com a etiqueta “sofá”', ab: 'Uma noite de chuva num sofá emprestado', ic: '🛋️', tt: 'Interfone, uma da manhã',
    t: 'Uma da manhã, chuva fina, interfone. “Fiquei do lado de fora. {Pm} disse uma vez que a gente tinha crédito de um sofá com os {S}. De {Y}.”',
    c: [['Arrumar o sofá', 'No café da manhã você disse “eu avisei”, sem ter avisado nada. Fazia parte da dívida.', 'Devolveu, em {hoje}, uma noite de sofá que {N} devia desde {Y}'], ['Pagar o chaveiro', 'O chaveiro abriu em onze segundos e a conta foi sua. Ainda saiu mais barato que o café da manhã.', 'Trocou uma noite de sofá por um chaveiro', 300], ['Fingir que está dormindo', 'Você ficou atrás da porta, de meia, sem respirar. Do outro lado, alguém também.', '']] },
  caderno: { w: [['rz_fiado', 0]], o: 'uma caneta com um pedaço de barbante amarrado', ab: 'O caderno do Seu Zé, que vendeu fiado sem perguntar', ic: '📒', tt: 'O caderno do Seu Zé',
    t: 'O mercadinho da esquina vai fechar. A neta do Seu Zé estava no balcão com o caderno aberto. “{AN} está aqui, em {Y}. Um mês inteiro de compra, sem juros e sem pressa.”',
    c: [['Pagar um mês adiantado', 'A neta anotou o seu pagamento com uma caneta presa no mesmo barbante. Só mudou o lado da página.', 'Pagou um mês adiantado no mercadinho que um dia vendeu fiado {pN}', 600], ['Pedir para ver a página', 'Estava tudo lá: arroz, feijão, sabão, um chocolate. O chocolate estava riscado e escrito de novo. A neta arrancou a folha e deu para você.', 'Ficou com a página {dN} no caderno do Seu Zé'], ['Desejar sorte', 'Você desejou sorte. Em agosto virou farmácia. Quando compra remédio, você procura o barbante.', '']] },
  boia: { w: [['rz_alagamento', 2]], o: 'um remendo de boia em forma de estrela', ab: 'A carona na boia do vizinho', ic: '🦄', tt: 'O unicórnio murcho',
    t: 'Choveu quinze minutos e a rua virou rio. No portão da frente, uma moça com água na cintura levantou uma boia vazia. “{Pm} levou {aN} neste unicórnio, em {Y}”, gritou. “Furou. Você tem bomba?”',
    c: [['Descer com a bomba', 'Vocês encheram o unicórnio em quatro minutos. Ela levou você até a esquina, por educação.', 'Encheu o unicórnio que deu carona {pN}'], ['Chamar para subir', 'Ela tomou café na sua cozinha, de toalha. O unicórnio secou no seu varal, e a rua inteira perguntou.', 'Secou no varal o unicórnio que deu carona {pN}'], ['Oferecer um guarda-chuva', 'Ela olhou o guarda-chuva, olhou a água e foi embora nadando, com dignidade.', '']] },
  foto: { w: [['a_carteira', 2]], o: 'uma foto 3x4 de um homem de bigode que não é da família', ab: 'A foto 3x4 do homem de bigode', ic: '👨', tt: 'O homem de bigode',
    t: 'Atrás da foto 3x4, a lápis, {aN} escreveu: “carteira, {Y}, devia ter devolvido”. Hoje, no mercado, você viu o mesmo bigode em outro rosto.',
    c: [['Devolver a foto e contar tudo', '“É da minha família”, disse o homem. Você contou tudo, inclusive o dinheiro. Ele ficou com a foto e mandou você gastar o dinheiro numa moldura.', 'Devolveu a foto do homem de bigode e contou da carteira', 120], ['Deixar na caixa de correio dele', 'Você não deixou bilhete. No domingo, um bigode passou devagar pela sua calçada, olhou a casa e acenou para ninguém.', 'Devolveu a foto do homem de bigode sem deixar bilhete'], ['Virar a foto para baixo', 'A foto voltou para a gaveta, virada. Quando você fechou, teve a impressão de que ela desvirou.', '']] },
  prato: { w: [['rz_bolo_vizinha', 3]], o: 'um prato com um esparadrapo embaixo e o nome de outra família', ab: 'O prato do bolo de fubá, que é da vizinha', ic: '🍽️', tt: 'O prato da vizinha',
    t: 'O prato do bolo de fubá está na família há {n} anos. O esparadrapo embaixo ainda diz “devolver”. E prato não se devolve vazio.',
    c: [['Devolver com bolo', 'A família da vizinha olhou o prato, olhou o bolo e foi buscar uma lista. Riscaram um item. Ainda faltam uma forma e um guarda-chuva.', 'Devolveu, com bolo, um prato que {N} esqueceu de devolver em {Y}'], ['Devolver vazio mesmo', 'Você devolveu vazio, e ele voltou no dia seguinte com bolo, para mostrar como se faz. Agora o prato está com vocês outra vez.', ''], ['Continuar usando', 'Você serviu pudim nele. O prato já mudou de casa e já enterrou três geladeiras. É praticamente parente.', '']] },
  amigo: { w: [['a_emprestimo_amigo', 0, 'bad'], ['rl_amigo_some_volta', 0, 'bad']], o: 'um papel dobrado: “{w} me deve {v}”', ab: 'O dinheiro que {w} pediu emprestado', ic: '✉️', tt: 'O valor exato',
    t: 'Tocaram a campainha com um envelope. “{w} era da minha família. Em {Y}, {aN} emprestou {v}. A gente achou anotado. Está aqui: o valor exato.”',
    c: [['Aceitar', 'Eram {v} de {Y}. Hoje, isso paga {oq}. Você comprou, comeu na calçada e achou que valeu cada ano.', 'Recebeu de volta os {v} que {N} tinha emprestado em {Y}'], ['Recusar e passar um café', 'Vocês conversaram a tarde toda. O envelope ficou embaixo do açucareiro. Você achou na quinta.', 'Tomou um café com a família de quem devia {pN}'], ['Cobrar os juros', 'Você fez a conta no verso do envelope. Deu o preço de um carro. A pessoa riu, viu que era sério e nunca mais passou nesta rua.', 'Cobrou juros de um empréstimo de {Y}, sem sucesso']] },
  consorcio: { w: [['md_consorcio', 0, 'nada']], o: 'um carnê de consórcio com a última folha intacta', ab: 'O consórcio, que ainda não foi contemplado', ic: '🚗', tt: 'Contemplad{o}!',
    t: 'Chegou uma carta registrada: “Prezad{o} {N} {S}, parabéns! A sua cota foi contemplada.” {CQ} entrou no consórcio em {Y}. O prazo é de dez dias úteis.',
    c: [['Ir à assembleia no lugar {dele}', 'Você foi com a certidão de óbito e uma foto. Aplaudiram de pé. O carro é modelo {Y}, zero quilômetro, e não existe mais posto para ele.', 'Buscou o carro do consórcio que {aN} começou em {Y}'], ['Vender a carta', 'Um vendedor comprou a carta na hora, com a energia de quem tomou cinco cafés. Deve ser de família.', 'Vendeu a carta do consórcio {dN}'], ['Deixar vencer', 'Venceu. No mês seguinte chegou outra carta: a cota voltou para o sorteio e continua concorrendo.', '']] },
  oculos: { w: [], o: 'um recibo de ótica: “óculos prontos na quinta”', ab: 'Os óculos que ficaram prontos numa quinta-feira de {Y}', ic: '👓', tt: 'Prontos na quinta',
    t: 'A ótica do recibo ainda existe. O moço leu o papel, abriu uma gaveta sem precisar procurar e disse: “{N} {S}. Estão prontos desde quinta.” A quinta era de {Y}.',
    c: [['Levar os óculos', 'Você saiu para a rua com os óculos {dele} no rosto. Tudo ficou grande, perto e um pouco torto. Explica muita coisa sobre as fotos da família.', 'Buscou na ótica os óculos que {aN} encomendou em {Y}'], ['Pagar a parcela que faltava', 'Faltava uma, de três. O moço carimbou PAGO e guardou os óculos na mesma gaveta, por costume.', 'Pagou a última parcela dos óculos {dN}', 120], ['Dizer que passa na quinta', '“Combinado”, disse ele, e fechou a gaveta. Já tinha ouvido isso antes, com a mesma voz.', '']] },
  aposta: { w: [], o: 'um envelope lacrado, com a palavra “aposta” e um ano que ainda não chegou', ab: 'Uma aposta lacrada: {fu} não dura', ic: '🍦', tt: 'Abrir em {hoje}',
    t: 'O envelope lacrado da gaveta dizia “abrir em {hoje}”. Você abriu. Era uma linha só: “Aposto que {fu} não dura. Se durar, eu pago um sorvete. {N}, {Y}.”',
    c: [['Conferir a aposta', '{res}', 'Conferiu uma aposta {dN} de {Y}: {quem}'], ['Responder com outra aposta', '{res2} Você apostou que {fu2} não dura, lacrou o envelope e escreveu nele um ano que ainda não chegou. Foi para a mesma gaveta.', 'Respondeu, em {hoje}, a uma aposta {dN} de {Y}'], ['Lacrar de novo', 'Você colou o envelope e riscou o ano. Pôs outro, mais para a frente. Aposta de família não tem pressa.', '']] },
  livro: { w: [], o: 'um livro da biblioteca, com devolução para março de {Y}', ab: 'Um livro da biblioteca, um pouco atrasado', ic: '📕', tt: 'Devolução em quinze dias',
    t: 'O livro da biblioteca está na família desde {Y}. No balcão, a moça abriu a capa, leu o carimbo e foi chamar as outras.',
    c: [['Perguntar da multa', 'A multa dava uma casa. Perdoaram em troca de uma foto com o carimbo. O livro, aliás, é ruim: ninguém tinha pedido em {n} anos.', 'Devolveu à biblioteca um livro que {aN} pegou em {Y}'], ['Jogar na caixa de devolução e sair', 'O livro caiu na caixa com barulho de tijolo. No dia seguinte, o jornal do bairro deu uma nota de uma palavra: “Devolvido”.', 'Devolveu, de noite, um livro de biblioteca de {Y}'], ['Renovar', 'A moça carimbou mais quinze dias. Você saiu com o livro e com a tranquilidade de quem está em dia.', '']] }
};
// quando alguém da família já deixou para depois uma vez, a cena lembra
X.DN = {
  gas: 'E olhou para dentro: “Da outra vez, disseram que o de vocês também tinha acabado.”', luz: 'E emendou: “Da outra vez, vocês apagaram tudo e ficaram quietos. Deu para ouvir a televisão.”', troco: 'Alguém da sua família já olhou pela janela neste mesmo ônibus.',
  sofa: '“E da última vez deu para ouvir a respiração atrás da porta.”', caderno: 'Tinha um recado embaixo: “desejaram sorte”.', boia: '“Da outra vez, ofereceram um guarda-chuva”, ela completou.', foto: 'A foto estava virada para baixo, e não foi você.',
  prato: 'Tem marca de pudim de duas gerações.', amigo: '“Da outra vez, falaram em juros”, disse, sem entregar ainda.', consorcio: 'É a segunda vez que contemplam.', oculos: '“Da outra vez também iam passar na quinta”, completou.', aposta: 'O ano na frente já tinha sido riscado uma vez.', livro: 'Uma delas disse: “São os que renovam.”',
  so: 'Do lado tinha uma pilha gasta, de quem procurou antes de você.', carta: 'Tinha uma segunda marca de dedo no envelope, de quem quase entregou.'
};
// a carta para o irmão ou a irmã com quem o antepassado não falava. n: o motivo · c: a carta · a/b: a versão de cá e a de lá · v: o que volta depois
X.RX = {
  escada: { n: 'uma escada de alumínio', c: '“A escada é sua. Sempre foi. Mas quem emprestou fui eu.”', a: 'emprestaram a escada e ela nunca voltou', b: 'cobraram a escada no meio de um enterro', v: '{W} devolveu a escada de alumínio. Ninguém tem onde guardar.' },
  travessa: { n: 'uma travessa de vidro', c: '“Fui eu que trinquei a travessa. Eu ia contar. Passou um Natal, depois passaram todos.”', a: 'a travessa foi inteira e voltou trincada', b: 'a travessa já era assim', v: '{W} apareceu com uma travessa nova e pediu para ficar com a trincada.' },
  foto: { n: 'uma foto de Natal', c: '“Não cortei você da foto de propósito. Quer dizer, cortei. Desculpa.”', a: 'era impossível enquadrar todo mundo', b: 'dava para ter dado dois passos para trás', v: '{W} mandou a foto do Natal, com o braço que faltava desenhado a caneta.' },
  tv: { n: 'o volume da televisão', c: '“Pode aumentar a televisão. Eu não ouço mais nem aqui.”', a: 'aumentaram a televisão durante o brinde', b: 'fizeram um brinde durante a novela', v: '{W} ligou no domingo. Vocês ficaram vendo a mesma coisa na TV, cada um na sua casa, sem falar muito.' },
  obj: { n: 'uma herança', c: '“Fica com {ob}. Eu só queria que você tivesse pedido.”', a: 'o combinado era outro', b: 'nunca teve combinado', v: '{W} mandou {ob} de presente, com um laço. Você não sabe onde pôr.' }
};

// ======================================================================
// O LIVRO
// ======================================================================
X.AB1 = ['{N} nasceu {ci}, em {b}. Antes {dele}, a família é só boato.', 'A família que se conhece começa {ci}, em {b}, com {N}.', 'Tudo isto começa com {N}, {ci}, no ano de {b}.'];
X.AB2 = ['{N} recebeu a família aos {ih} anos, em {y0}, junto com a gaveta.', 'Depois veio {N}, {fi} {dP}. Tinha {ih} anos em {y0} e já achava que sabia como a família funcionava.', 'Em {y0} foi a vez de {N}, {fi} {dP}, aos {ih} anos.', '{N} tinha {ih} anos em {y0}, quando a família mudou de mãos.'];
X.SIM = ['Queria {sv} e conseguiu.', 'Passou anos dizendo que ia {sv}. Aos {si}, parou de dizer, porque já tinha acontecido.', 'Quis {sv}, e deu certo aos {si}.', 'Aos {si}, conseguiu o que sempre quis: {sv}.'];
X.NAO = ['Queria {sv}. Deixou {ob}.', 'Quis {sv} a vida toda. Na gaveta ficou {ob}.', 'Não deu tempo de {sv}. Sobrou {ob}.'];
X.F3 = ['Também {f}, mas isso a família só conta para quem é de casa.', 'E {f}. Dessa parte existem duas versões.', 'Também {f}. Quem estava lá confirma, rindo.'];
X.NOM = ['Enquanto isso, {c}', 'No mundo, {c}', 'Nesse tempo, {c}'];
X.F1 = ['A rua lembra de uma coisa: em {y}, {f}.', 'Em {y}, {f}. É o que mais contam {dele}.', 'O que ficou {dele} foi isto: em {y}, {f}.'];
X.F2S = ['As duas coisas são verdade.', 'A rua conta as duas, dependendo do dia.', 'Quem conheceu diz que combinava.'];
X.MOR = ['Morreu em {d}, aos {a}.', 'Foi até {d}, com {a} anos.', 'Viveu {a} anos, até {d}.'];
X.DEV = { h: 'Vem de {Y}, quando {aN} {f}.', x: 'Também passam por {t}. É por causa {dN}, que {f} em {Y}.' };

// ======================================================================
// O 318
// s: a frase · d: o que a criança faz ou diz antes dela
// ======================================================================
X.ON = [
  { s: 'Guarda esse nariz, que a gente ainda vai usar.', d: 'Depois olhou para você, olhou para o próprio reflexo no vidro e disse: “Você tem o meu nariz.”' },
  { s: 'Amarra o tênis. Tem muita gente dependendo de você não cair.', d: 'Balançava os pés, que não alcançavam o chão. Um dos tênis estava desamarrado.' },
  { s: 'Capricha na letra, que um dia alguém vai ler.', d: 'Depois escreveu o próprio nome no vidro embaçado, bem grande, com uma letra ao contrário.' }
];
})();
