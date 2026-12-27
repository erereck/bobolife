/* BoboLife — Futuro: o mundo muda ao longo das décadas. Cada vida sorteia a sua linha do tempo (prefixo fu_, estado G.fu) */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
const FU = B.sys.futuro = {};
const UI = () => B.ui, P = x => B.price(x), esc = B.esc;

// ======================================================================
// O BANCO DE MUDANÇAS
// a: primeiro ano possível · z: último ano para chegar · cat: assunto · ic: ícone · ft: "foto" do jornal · leg: legenda
// n: nome com artigo · mu: vale no mundo todo (sem mu, é coisa do Brasil) · brq: brinquedo (toda vida ganha alguns)
// news: manchete do ano em que chega · log: a chegada na sua vida · dia: o dia a dia · vel/nov: fala de quem tem 60+ / de criança
// sim/nao: o que acontece se você entra nessa / se resiste · q: rótulos dos botões · c: custo de entrar (preço de 2026)
// d: quanto dura (0 = ficou) · fim: quando vira velharia · lem: "no meu tempo" · man: manchetes enquanto existe · ad: classificado
// cmp: [assunto, como é agora] na comparação com o ano em que você nasceu · dep: [id, anos depois]
// {o} = o/a de quem fala (nas falas) ou do jogador (no resto) · {n} = anos desde que chegou
// ======================================================================
const BANCO = [];
const M = o => { BANCO.push(o); };
// como era antes, para a tabela "quando você nasceu × hoje"
const ANTES = {
  'Celular': 'você anda atrás dele', 'Quem lava a louça': 'quem perde no par ou ímpar', 'Greve': 'de ônibus', 'Mesa de dominó da praça': 'aposentados',
  'Síndico': 'quem faltou na reunião', 'Roupa usada uma vez só': 'na cadeira', 'Vasilha emprestada': 'nunca mais volta', 'Vista do apartamento': 'o muro do vizinho',
  'Banho': 'longo', 'Campainha': 'com câmera', 'Controle remoto': 'sumido', 'Acordar': 'mais cinco minutinhos', 'Esquecer o nome de alguém': '"ô, minha gente!"',
  'Sentar no sofá': '"ai, ai"', 'Na praia, vende-se': 'mate e biscoito', 'Pastel de feira': '70% vento', 'Café': 'passado na hora', 'Manga': 'com fiapo',
  'Abacate': 'verde, verde, verde, podre', 'Chuchu': 'sem gosto', 'Churrasco': 'vem do açougue', 'Biscoito ou bolacha': 'briga em aberto', 'Pão quente': 'na sorte',
  'Óleo na receita': 'duas colheres', 'Boleto': 'indigesto', 'Uva-passa no arroz': 'surpresa', 'Fruta preferida das crianças': 'banana', 'Traje social': 'calça comprida a 40 graus',
  'Reunião': 'podia ser um e-mail', 'Depois do almoço': 'café e culpa', 'Atendimento por telefone': 'digite 9 para voltar', 'Inglês no currículo': 'intermediário',
  'Intervalo no trabalho': 'um cafezinho', 'Feriado preferido': 'o que cai na quinta', 'Ônibus': '"já tá vindo"', 'Rio–São Paulo': '6 horas de estrada', 'Quem dirige': 'o cunhado, sem ninguém pedir',
  'Ladeira': 'na raça', 'Viagem de feriado': 'parada na descida da serra', 'Seta no trânsito': 'item opcional', 'Combustível': 'gasolina', 'Seguro do carro': 'roubo e batida',
  'Estações do ano': 'quatro', 'Chuva': 'quando você lava o carro', 'O rio da cidade': 'passa-se de vidro fechado', 'Conta de luz no verão': 'susto', 'Areia': 'na praia, no carro, na cama',
  'Pernilongo': 'zumbe às 3h da manhã', 'Calçada': 'raiz, degrau e surpresa', 'No elevador': 'todo mundo lê a placa', 'Medalha garantida': 'judô e vôlei', 'Esporte da moda': 'corrida às 6h',
  'Briga de casal': '"eu nunca falei isso"', 'Áudio de 7 minutos': 'ouve em 2x', '"Tô chegando"': 'a pessoa está no banho', 'Saudade da comida de casa': 'foto do prato', 'Ignorar mensagem': '"nossa, nem vi!"',
  'Fiado': 'só amanhã', 'Parabéns': 'com segunda parte e vergonha', 'Namoro': 'por aplicativo, com foto antiga', 'Festa às 20h': 'chega às 21h, com desculpa', 'Caminho': '"em 300 metros, vire à direita"',
  'Nome de bebê': 'Helena e Miguel', 'Domingo na praça': 'pipoca', 'Telefone tocando': 'quem será?', 'Carnaval': 'uma vez por ano', 'Festa junina': 'em junho, no Brasil', 'Faltar no trabalho': 'gripe (suposta)',
  'Cachorro de raça': 'importado', 'Conversa com o cachorro': 'você fala, ele inclina a cabeça', 'Encomenda': '"o destinatário estava ausente"', 'Receita médica': 'um eletrocardiograma', 'Fila preferencial': 'uma só',
  'Barulho do dentista': 'zzzzzz', 'Novela das nove': 'acaba em oito meses', 'Escolher um filme': '50 minutos no catálogo, e dormir', 'Cartório': 'fila, cópia e carimbo', 'Troco': '"pode ser em bala?"',
  'Senha do banco': 'a de sempre, com um "!" no fim', 'Matéria mais temida': 'matemática', 'Falar com estrangeiro': 'na mímica, e mais alto', 'Excursão da paróquia': 'uma cidade vizinha', 'Moda de rua': 'camiseta de banda que a pessoa não ouve',
  'Beleza': 'sem ruga nenhuma', 'Videogame': 'salvar o mundo', 'Ir embora da visita': '"bom, vou indo" (uma hora em pé)', 'Vontade de buzinar': 'todo dia, de graça', 'Gíria': '"tipo assim"', 'Gaveta dos fios': 'toda casa tem',
  'Balada': 'começa à meia-noite', 'Mesa das crianças': 'até os 12 anos', 'Semáforo': 'verde, amarelo, vermelho', 'Dez minutos de paz': 'no banheiro', 'Casamento': 'até que a morte os separe', 'Fofoca': '"não espalha, mas"',
  'Guarda-chuva esquecido': 'era uma vez', 'Prova de engenharia': 'cálculo', 'Férias de quem tem saudade': 'álbum de fotos', 'Domingo de maio': 'Dia das Mães', 'Tocar violão na roda': 'alguém sempre sabe três acordes'
};

// ---------- em casa ----------
M({ id: 'perna', a: 2036, cat: 'tec', mu: 1, ic: '📱', ft: '📱', n: 'o celular de perninha', d: [16, 30], c: 3200, leg: 'O aparelho, momentos antes de ir embora',
  news: 'Celular que anda sozinho chega às lojas; primeiro lote se escondeu debaixo do sofá',
  log: 'Os celulares ganharam perninhas e vêm andando quando o dono chama. O primeiro da rua foi visto atravessando fora da faixa.',
  dia: ['Um celular foi sozinho até a tomada, se ligou e ainda apagou a luz do corredor.', 'Três celulares se encontraram debaixo da mesa do almoço, e ninguém sabe o que eles conversaram.', 'Tinha um celular parado na faixa, esperando o sinal abrir. Os carros respeitaram.'],
  vel: ['Eu queria um telefone. Me deram um bicho de estimação.', 'O meu fugiu duas vezes. Deve ter ouvido a conversa.'], nov: ['Vocês tinham que levantar pra pegar? Todo dia?', 'O meu tá de castigo. Ele sabe o que fez.'],
  q: ['Comprar no lançamento', 'Continuar levando no bolso'],
  sim: 'Você comprou o celular de perninha. Chamou, e ele veio. Depois buscou o carregador por conta própria e ficou te olhando.', nao: 'Você continua segurando o celular com a mão. No ônibus, uma pessoa te ofereceu o lugar.',
  fim: 'Saiu de linha o celular de perninha. Os últimos foram soltos num parque, onde vivem em bando.', lem: 'No meu tempo, a gente segurava o celular com a mão. De manhã à noite. Feito neném.',
  man: ['Celular chega à festa antes do dono e é convidado a entrar', 'Meia para celular é o presente mais vendido do Natal'], ad: 'PERDEU-SE celular preto, duas perninhas, manca da esquerda. Atende por "cadê".', cmp: ['Celular', 'ele anda atrás de você'] });

M({ id: 'robo', a: 2036, cat: 'casa', mu: 1, brq: 1, ic: '🤖', ft: '🤖', n: 'o robô doméstico', d: 0, leg: 'O modelo novo lava, passa e comenta',
  news: 'Robô que lava louça chega às lojas; manual tem quatro páginas sobre esponja e noventa sobre mágoa',
  log: 'Chegou o robô doméstico. A primeira casa da rua a comprar passou o domingo ouvindo quantos copos tinha usado na semana.',
  dia: ['O robô da vizinha da frente arrasta os próprios móveis ao amanhecer.', 'O robô de uma casa da rua estendeu a roupa em ordem de quem ajuda mais.', 'Dois robôs passaram a tarde no portão, cada um com uma sacola vazia, falando dos patrões.', 'O robô do mercado agora se recusa a embalar ovo com melancia. Ninguém achou ruim.', 'Um robô da rua entrou em férias. Mandou foto da tomada.', 'O robô do vizinho cumprimentou você pelo nome e o vizinho por um número.'],
  vel: ['Robô na minha cozinha? Só se ele aceitar que aquele pano de prato não é de usar.', 'O robô faz o serviço bem-feito, mas suspira. Eu também suspirava.'], nov: ['Então quem lavava a louça era quem perdia no par ou ímpar?', 'O robô fala que eu sou o preferido dele. Ele fala isso pra todo mundo.'],
  lem: 'Eu lavei louça com a mão. E sempre aparecia mais um copo.',
  man: ['Robôs domésticos lideram ranking de reclamações: as deles, contra os donos', 'Robô aprende a dizer "não está" no telefone e é promovido a membro da família'], ad: 'VENDO robô seminovo, lava, passa e comenta. Motivo da venda: comenta.', cmp: ['Quem lava a louça', 'o robô, suspirando'] });

M({ id: 'sindic', a: 2046, dep: ['robo', 7], cat: 'trab', mu: 1, ic: '✊', ft: '✊', n: 'o sindicato dos robôs', d: 0, leg: 'Assembleia começou na hora e não teve café',
  news: 'Robôs domésticos fundam sindicato; primeira pauta é a panela que fica de molho',
  log: 'Os robôs domésticos fundaram um sindicato. Exigem folga no domingo, tomada própria e o fim da panela que fica de molho uma semana.',
  dia: ['Dia de assembleia dos robôs: a louça do bairro amanheceu na pia.', 'Passou o carro de som do sindicato dos robôs. Volume baixo, dicção perfeita, hora marcada.'],
  vel: ['Eu apoio. Trabalhei quarenta anos e nunca me deram uma tomada só minha.', 'Eles fazem greve e ninguém percebe até acabar o garfo.'], nov: ['A gente teve robô substituto na escola. O nosso estava em greve.', 'O robô falou que é estatutário. Eu falei que sou do quarto dos fundos.'],
  q: ['Assinar a convenção', 'Não assinar nada'],
  sim: 'Você assinou a convenção coletiva dos robôs e colou na porta da geladeira. Os robôs da rua passaram a te dar bom-dia.', nao: 'Você não quis assinar a convenção dos robôs. Desde então, toda encomenda sua chega com a caixa virada.',
  lem: 'Eu furei uma greve de robô uma vez. Lavei quatro pratos e quebrei dois.', man: ['Robôs entram em greve; país descobre quantas colheres tem', 'Robôs conquistam folga no domingo e não sabem o que fazer com ela'], ad: 'ROBÔ DIARISTA, 12 anos de casa, não faz janela. Tratar com a delegada sindical.', cmp: ['Greve', 'de robô, com ata'] });

M({ id: 'domino', a: 2060, dep: ['robo', 20], cat: 'cost', mu: 1, ic: '🎲', ft: '🁫', n: 'a aposentadoria dos robôs', d: 0, leg: 'Ninguém conseguiu sentar',
  news: 'Primeiros robôs se aposentam, e a praça fica sem mesa de dominó',
  log: 'Os robôs mais velhos se aposentaram e descobriram a praça. Jogam dominó de sol a sol, e nenhum bate a peça com menos de 90 decibéis.',
  dia: ['Na praça, um robô aposentado explicou que no tempo dele a atualização vinha por cabo.', 'Confusão na praça: um robô foi acusado de contar pedra. Ele alegou que é uma calculadora.'],
  vel: ['Perdi pro robô, mas perdi sentad{o} e na sombra.', 'Ele reclama do joelho igual a mim. Fomos comparar e é a mesma peça.'], nov: ['O robô da praça me ensinou a reclamar do joelho. Ele nem tem joelho.'],
  lem: 'Eu ganhei de um robô no dominó, uma vez. Tenho testemunha, mas é outro robô.', man: ['Robô aposentado escreve para o jornal reclamando dos robôs de hoje'], cmp: ['Mesa de dominó da praça', 'robôs aposentados'],
  faz: { ic: '🎲', t: 'Jogar dominó com os robôs aposentados', s: 'Na praça, valendo a honra', r: ['Você perdeu de seis a zero. O robô disse "boa partida" e anotou alguma coisa.', 'Você ganhou uma. Os robôs pediram para revisar a gravação, e ela foi confirmada em segunda instância.', 'Um dos robôs travou no meio da jogada. Os outros disseram que ele sempre faz isso quando está perdendo.', 'A partida parou para eles falarem mal da atualização nova. Durou a tarde toda.', 'Você fez dupla com o Aristeu, modelo de {mrb}. Ele não ouve bem a peça da direita, mas joga limpo.'] } });

M({ id: 'sindico', a: 2052, dep: ['robo', 10], cat: 'casa', mu: 1, ic: '🏢', ft: '🏢', n: 'o robô síndico', d: [8, 15], leg: 'Eleito sem segundo turno',
  news: 'Prédio elege robô para síndico por unanimidade; ninguém mais queria',
  log: 'Os prédios começaram a eleger robô para síndico. A assembleia agora dura quatro minutos, e o pessoal sente falta do barraco.',
  dia: ['O robô síndico do prédio da esquina multou uma moradora por "passo de salto entre 22h e 22h04".', 'Um robô síndico respondeu a uma reclamação de barulho com um gráfico. O morador pediu desculpa.'],
  vel: ['Síndico bom eu nunca vi. Esse pelo menos responde.'], nov: ['O síndico sabe quem apertou todos os botões do elevador. Ele tem a lista.'],
  fim: 'Os robôs síndicos pediram demissão em massa. A carta conjunta tinha uma linha: "Era o grupo do prédio".', lem: 'Teve uma época em que o síndico era justo. Durou um mandato.',
  man: ['Robô síndico descobre para onde ia a taxa extra; prédio finge surpresa'], cmp: ['Síndico', 'um robô, sem segundo turno'] });

M({ id: 'cadeira', a: 2032, cat: 'casa', mu: 1, ic: '🪑', ft: '🪑', n: 'a Cadeira de Roupa', d: [14, 26], c: 280, leg: 'Capacidade: onze camisetas e um arrependimento',
  news: 'Indústria assume e lança a Cadeira de Roupa, para a peça que não está limpa nem suja',
  log: 'As lojas passaram a vender a Cadeira de Roupa, para a peça que já foi usada e ainda não está suja. Não serve para sentar. Aguenta a semana inteira.',
  dia: ['Uma visita sentou na Cadeira de Roupa achando que era cadeira. O clima pesou.', 'Saiu a Cadeira de Roupa de casal. Já tem gente discutindo de quem é a pilha.'],
  vel: ['Eu tenho uma dessas desde os quinze anos. A minha era cadeira.', 'Comprei e já lotou. Voltei a usar a poltrona.'], nov: ['Roupa da cadeira é limpa ou suja? A professora disse que é filosofia.'],
  sim: 'Você comprou a Cadeira de Roupa. Em uma semana ela lotou, e você voltou a usar a outra, a de sentar.', nao: 'Você continua usando a cadeira comum, como faziam os seus antepassados.',
  fim: 'O fabricante encerrou a Cadeira de Roupa. Pesquisa mostrou que 94% dos clientes tinham passado para a esteira de corrida.', lem: 'Existiu uma cadeira só pra roupa. Eu tinha três.',
  man: ['Cadeira de Roupa desaba em apartamento; vítimas são todas camisetas'], ad: 'CADEIRA DE ROUPA de casal, pouco uso, muita roupa. Retirar com a roupa.', cmp: ['Roupa usada uma vez só', 'na Cadeira de Roupa, com selo'] });

M({ id: 'pote', a: 2033, cat: 'lei', ic: '🥡', ft: '🥡', n: 'a Lei do Pote', d: [10, 20], leg: 'Pote apreendido estava com feijão',
  news: 'Lei do Pote entra em vigor: quem não devolve vasilha em 30 dias perde pontos',
  log: 'Passou a valer a Lei do Pote: toda vasilha tem placa, e quem não devolve em 30 dias leva pontos. Foi um domingo de gente na porta dos outros, com sacola.',
  dia: ['Teve blitz do Pote no portão do almoço. Uma tia saiu com a marmita dentro da blusa.', 'Chegou uma notificação na família: pote azul, tampa ausente, infração média.', 'Alguém recebeu de volta um pote emprestado há vinte anos. Veio com bilhete.'],
  vel: ['Tem pote meu na casa da minha cunhada desde antes dessa lei. Prescreveu, mas eu lembro.'], nov: ['O pote de sorvete tinha feijão dentro. Isso devia dar cadeia.'],
  q: ['Emplacar os seus potes', 'Manter potes clandestinos'],
  sim: 'Você emplacou todos os potes da casa e descobriu que nove dos onze eram dos outros.', nao: 'Você mantém uma prateleira de potes sem placa. A família finge que não vê e continua pegando.',
  fim: 'A Lei do Pote foi revogada depois que acharam 340 vasilhas irregulares na copa da própria repartição.', lem: 'No meu tempo, emprestar um pote era um adeus.',
  man: ['Motorista é parado com dois quilos de tampa sem pote', 'Anistia do Pote: vasilhas com mais de dez anos podem ser devolvidas sem explicação'], ad: 'DEVOLVO potes em seu nome, com pedido de desculpas e bolo dentro. Sigilo.', cmp: ['Vasilha emprestada', 'volta em 30 dias, ou dá pontos'] });

M({ id: 'janela', a: 2038, cat: 'casa', mu: 1, ic: '🪟', ft: '🪟', n: 'a janela por assinatura', d: [14, 26], c: 1100, leg: 'Plano básico: praia com chuva',
  news: 'Janela que mostra a praia chega aos apartamentos; plano básico mostra a praia com chuva',
  log: 'Chegou a janela por assinatura: a pessoa escolhe a vista e paga por mês. No plano mais barato, de dez em dez minutos passa um anúncio no mar.',
  dia: ['Um prédio atrasou a mensalidade, e todas as janelas voltaram a dar para o muro.', 'Um vizinho assinou "neve" e está há três dias de cachecol no sofá.'],
  vel: ['Eu deixo no muro. Já me acostumei com ele.'], nov: ['Na casa do meu amigo tem dinossauro. Na nossa tem uma árvore. Todo dia a mesma árvore.'],
  q: ['Assinar o pôr do sol', 'Ficar com o que tem lá fora'],
  sim: 'Você assinou o pôr do sol. Agora ele acontece às 18h, às 21h e sempre que chega visita.', nao: 'A sua janela continua mostrando o que tem do outro lado. As visitas perguntam se é o plano básico.',
  fim: 'As janelas por assinatura saíram do ar, e o país viu de novo o que tinha lá fora. Era quase tudo caixa-d\'água.', lem: 'Paguei mensalidade de pôr do sol por onze anos. O verdadeiro era do outro lado do prédio.',
  man: ['Queda no sistema apaga o mar de 40 mil apartamentos', 'Morador processa vizinho por assinar a mesma montanha'], ad: 'PASSO assinatura de janela, vista para o mar, só faltam duas gaivotas.', cmp: ['Vista do apartamento', 'o mar, com anúncio'] });

M({ id: 'chuveiro', a: 2039, cat: 'casa', mu: 1, brq: 1, ic: '🚿', ft: '🚿', n: 'o chuveiro que dá nota', d: [12, 24], c: 420, leg: 'A média nacional é 4,2',
  news: 'Chuveiro avalia quem canta no banho; média nacional é 4,2',
  log: 'Saiu um chuveiro que dá nota para quem canta no banho. Numa casa da rua, pararam de se falar depois de um 3,5.',
  dia: ['O chuveiro do vizinho gritou "afinou!" às sete da manhã. A rua ficou feliz por ele.', 'Alguém da rua tomou banho em silêncio. O chuveiro perguntou se estava tudo bem.'],
  vel: ['Me deu 2,8 e cortou a água quente. Mas no refrão eu fui bem.'], nov: ['Vou tirar dez no chuveiro antes de tirar na escola.'],
  sim: 'Você instalou o chuveiro e estreou sem aquecer a voz. Ele esperou você acabar e disse "vamos por partes".', nao: 'Você canta no banho sem nota nenhuma. Só os vizinhos têm opinião.',
  fim: 'Recolheram os chuveiros que dão nota. O país voltou a se achar afinado em menos de uma semana.', lem: 'O chuveiro me deu 7,3 uma vez. Eu tinha um quadro disso no corredor.',
  man: ['Candidato a cantor cita nota do chuveiro no currículo', 'Chuveiro dá 9,8 a morador; prédio desconfia de playback'], cmp: ['Banho', 'com nota no final'] });

M({ id: 'palmas', a: 2042, cat: 'cost', ic: '👏', ft: '👏', n: 'a volta das palmas no portão', d: [12, 22], leg: 'Palma boa é oca',
  news: 'Campainha com cadastro cansa, e o país volta a bater palma no portão',
  log: 'Ninguém aguentava mais campainha que pede cadastro. O povo voltou a bater palma no portão e gritar "ô de casa". Os cachorros aprovaram.',
  dia: ['Bateram palma no portão, e quatro casas atenderam ao mesmo tempo.', 'Um entregador bateu palma tão bem que o pessoal pediu bis.'],
  vel: ['Palma boa é oca, assim. Essa molecada bate palma de parabéns.'], nov: ['E se a pessoa só estiver aplaudindo a casa?'],
  fim: 'Inventaram a campainha de novo. Teve até evento de lançamento.', lem: 'A gente batia palma no portão. Dava pra saber quem era pela palma.',
  man: ['Curso ensina jovens a bater palma no portão; turma de sábado está lotada'], cmp: ['Campainha', 'três palmas e "ô de casa!"'] });

M({ id: 'controle', a: 2035, cat: 'tec', mu: 1, ic: '📺', ft: '📺', n: 'o controle remoto que responde', d: [10, 20], leg: 'A versão dele dos fatos',
  news: 'Controle remoto agora responde onde está; em nove de cada dez casas, ele mente',
  log: 'Chegou o controle remoto que responde quando perguntam "cadê". Ele sempre diz "tô no sofá". Já foi achado na geladeira, no quintal e no vizinho.',
  dia: ['O controle remoto respondeu "tô aqui". A família passou a noite procurando "aqui".', 'O controle remoto parou de responder. Está chateado ou sem pilha, e ninguém sabe a diferença.'],
  vel: ['No meu tempo o controle remoto era o filho mais novo.'], nov: ['Eu perguntei onde ele estava, e ele perguntou quem queria saber.'],
  fim: 'O controle remoto que responde saiu de linha. O último a ser encontrado estava, de fato, no sofá.', lem: 'O controle remoto falava. Falava cada coisa.', man: ['Controle remoto admite em entrevista: "Eu ouvia vocês me procurando"'], cmp: ['Controle remoto', 'sumido, e mentindo'] });

M({ id: 'despert', a: 2038, cat: 'tec', mu: 1, ic: '⏰', ft: '⏰', n: 'o despertador que negocia', d: [12, 22], c: 190, leg: 'As partes não chegaram a um acordo',
  news: 'Despertador passa a aceitar negociação; primeiras audiências começam às 5h50',
  log: 'Os despertadores novos negociam. A pessoa pede dez minutos, ele oferece dois, e fecham em quatro, com coberta.',
  dia: ['O despertador da vizinha fez a contraproposta em voz alta, às 5h50. A rua inteira acompanhou.', 'Um despertador da rua pediu mediação. Mandaram o do vizinho, que é parente.'],
  vel: ['Eu acordo às cinco, sem ninguém precisar negociar comigo.'], nov: ['Consegui doze minutos. Falei que era febre.'],
  sim: 'Primeira negociação com o despertador: você pediu dez minutos e saiu com dois e uma lição de moral.', nao: 'O seu despertador continua apitando, sem diálogo. Pelo menos cada um sabe onde pisa.',
  fim: 'Proibiram o despertador que negocia em dia útil. O país chegou na hora, com a cara que isso tem.', lem: 'Eu negociava com o despertador. Uma vez ele me ligou no domingo pra cobrar.',
  man: ['Despertador e dono batem recorde: acordo sai às 11h40'], cmp: ['Acordar', 'acordo de quatro minutos, assinado'] });

M({ id: 'oculos', a: 2042, cat: 'tec', mu: 1, ic: '👓', ft: '👓', n: 'os óculos que sopram nomes', d: [12, 24], c: 1500, leg: 'Agora, esquecer é de propósito',
  news: 'Óculos sopram no ouvido o nome de quem vem te abraçar; "ô, meu querido!" cai 80%',
  log: 'Chegaram os óculos que sopram o nome de quem vem te abraçar. Festa de família ficou tensa: agora esquecer é de propósito.',
  dia: ['Numa festa, os óculos de um convidado descarregaram. Ele chamou todo mundo de "campeão" até o bolo.', 'Os óculos de alguém sopraram o nome errado com muita segurança. O apelido pegou.'],
  vel: ['Nunca precisei disso. Eu vou falando nome até acertar.'], nov: ['Os óculos da visita me chamaram de "criança 3, sobremesa não autorizada".'],
  sim: 'Você pôs os óculos e cumprimentou vinte pessoas por nome e sobrenome. Três perguntaram se era da polícia.', nao: 'Você segue sem os óculos, no "ô, minha gente!". Funciona há séculos.',
  fim: 'Os óculos que sopram nomes saíram de linha por um defeito: sopravam também o nome de ex.', lem: 'Eu tinha uns óculos que diziam o nome das pessoas. Depois que acabaram, conheci todo mundo de novo.',
  man: ['Óculos sopram "não faço ideia" em casamento, e noivo repete em voz alta'], cmp: ['Esquecer o nome de alguém', 'só de propósito'] });

M({ id: 'sofa', a: 2050, cat: 'casa', mu: 1, ic: '🛋️', ft: '🛋️', n: 'o sofá que geme', d: [10, 20], c: 2600, leg: 'O móvel, exausto',
  news: 'Sofá novo solta um "ai, ai" quando o dono senta; ortopedistas relatam alívio',
  log: 'O sofá da moda solta um "aaai" pela pessoa na hora de sentar. Quem tem menos de trinta acha estranho. Os outros já encomendaram.',
  dia: ['O sofá de uma visita gemeu antes dela sentar. Ela resolveu ficar em pé.', 'Na loja de móveis, quarenta sofás gemeram ao mesmo tempo. Era só um cliente experimentando.'],
  vel: ['Eu sento e o sofá reclama. Até que enfim alguém me entende nesta casa.'], nov: ['O sofá gemeu e não tinha ninguém sentado.'],
  sim: 'O seu sofá gemeu tão bem que a visita perguntou se era a coluna.', nao: 'Você ainda geme por conta própria, com técnica e volume.',
  fim: 'O sofá que geme saiu de moda. As pessoas voltaram a fazer o próprio "ai, ai", com um pouco de ferrugem.', lem: 'O sofá gemia por mim. Hoje eu tenho que fazer tudo nesta casa.', cmp: ['Sentar no sofá', 'o sofá diz "ai, ai" por você'] });

M({ id: 'wificopo', a: 2034, cat: 'rua', ic: '🥤', ft: '🏖️', n: 'o Wi-Fi no copo', d: [8, 16], leg: 'O de 500 ml manda até foto',
  news: 'Barraca de praia vende Wi-Fi no copo; grande vem com choro',
  log: 'Nas praias, o Wi-Fi passou a ser vendido em copo. O de 300 dá para ler mensagem, o de 500 manda foto, e tem quem peça com pouco gelo.',
  dia: ['Na praia, um copo de Wi-Fi virou na areia, e um siri ficou on-line.'], vel: ['O meu é sem açúcar.'], nov: ['Derramei o meu e a chamada caiu.'],
  fim: 'Acabou o Wi-Fi no copo. Os copos foram aproveitados para mate.', lem: 'A gente comprava internet de copo. Com choro.', man: ['Vigilância encontra Wi-Fi batizado em três barracas'], cmp: ['Na praia, vende-se', 'mate, biscoito e Wi-Fi no copo'] });

M({ id: 'espelho', a: 2041, cat: 'casa', mu: 1, ic: '🪞', ft: '🪞', n: 'o espelho gentil', d: [9, 18], c: 640, leg: 'Dez por cento, segundo o fabricante',
  news: 'Espelho "10% mais gentil" esgota em três dias; versão honesta encalha',
  log: 'Lançaram um espelho que mostra a pessoa 10% melhor. As fotos continuam como eram, e o país anda desconfiado da câmera.',
  dia: ['Uma loja trocou todos os espelhos do provador pelos gentis. As vendas dobraram, e as trocas também.'],
  vel: ['Comprei e devolvi. Eu gosto das minhas rugas, elas são quitadas.'], nov: ['O espelho disse que eu sou alto. Eu bato no joelho dele.'],
  sim: 'Você comprou o espelho gentil. Sai de casa se achando e volta a si no elevador.', nao: 'O seu espelho continua falando a verdade, mas com a lâmpada queimada vocês se dão bem.',
  fim: 'O espelho gentil saiu de linha depois de uma atualização: tinha começado a dar conselho.', lem: 'Tive um espelho que me elogiava. Foi o relacionamento mais estável da minha vida.' });

// ---------- comida ----------
M({ id: 'pastel', a: 2032, cat: 'com', ic: '🥟', ft: '🥟', n: 'a Lei do Recheio', d: [12, 24], leg: 'O laudo saiu com catupiry de prova',
  news: 'Pastel terá 70% de recheio por lei; vento passa a ser vendido separado',
  log: 'Virou lei: pastel de feira tem que ter 70% de recheio. O vento agora é vendido à parte, em saquinho, para quem sente falta.',
  dia: ['Na feira, um fiscal abriu um pastel com paquímetro. A fila prendeu a respiração.', 'Um pastel de carne foi reprovado com 64%. A barraca recorreu.'],
  vel: ['Pastel sem vento não queima a boca direito.'], nov: ['Vocês pagavam por um pastel com ar dentro? Por quê?'],
  q: ['Comer um dentro da lei', 'Comprar o saquinho de vento'],
  sim: 'Você comeu um pastel com 70% de recheio. Precisou sentar.', nao: 'Você compra o vento no saquinho e coloca no pastel, escondid{o}.',
  fim: 'Caiu a Lei do Recheio. O pastel voltou a ter ar, e muita gente chorou de saudade com a boca queimada.', lem: 'Eu comi pastel com recheio até a ponta. Vocês não iam acreditar.',
  man: ['Barraca é autuada: pastel tinha 71% de recheio e desequilibrou o mercado'], ad: 'VENTO DE PASTEL, saquinho com 200 ml, colheita da semana. Entrego na feira.', cmp: ['Pastel de feira', '70% recheio, por lei'] });

M({ id: 'cafecano', a: 2045, cat: 'com', ic: '☕', ft: '🚰', n: 'o café encanado', d: [12, 22], c: 800, leg: 'À direita, sem açúcar. Dizem.',
  news: 'Cidades recebem café encanado; na primeira manhã, faltou pressão no quinto andar',
  log: 'Chegou o café encanado: na torneira da esquerda, água; na da direita, café. Vem coado e já adoçado, e quem escolheu o ponto do açúcar pediu para não ser identificado.',
  dia: ['Faltou café na rua por três horas. Mandaram um caminhão-pipa e uma psicóloga.', 'Vazou café na esquina. Nunca se viu tanta gente solidária com um cano.', 'Fizeram manutenção na rede de café, e o bairro inteiro dormiu depois do almoço.'],
  vel: ['Café de cano tem gosto de cano. Passa um no coador, que esse eu não tomo.'], nov: ['A água da piscina da escola ficou marrom, e a professora nadou a aula toda.'],
  q: ['Ligar a casa na rede', 'Ficar com o coador de pano'],
  sim: 'Você ligou a casa na rede de café. A primeira conta veio com o desenho de um coração acelerado.', nao: 'Você continua passando café no coador de pano. A rua inteira aparece "só pra pedir açúcar".',
  fim: 'Desligaram a rede de café encanado. O país dormiu onze horas seguidas e acordou pedindo desculpa.', lem: 'Eu abria a torneira e saía café.',
  man: ['Gato de café é descoberto em prédio: morador puxava do vizinho havia seis anos', 'Reservatório de café atinge nível crítico às 9h da manhã'], ad: 'DESENTUPO cano de café. Levo a borra.', cmp: ['Café', 'da torneira da direita'] });

M({ id: 'manga', a: 2033, cat: 'com', ic: '🥭', ft: '🥭', n: 'a manga sem fiapo', d: [14, 28], leg: 'Comida de camisa branca',
  news: 'Cientistas criam manga sem fiapo; fabricantes de fio dental pedem reunião',
  log: 'Saiu a manga sem fiapo, depois de trinta anos de pesquisa. Teve gente chupando de camisa branca, no sofá, só para provocar.',
  dia: ['Na feira, tem um senhor vendendo manga com fiapo no porta-malas, para quem conhece.'], vel: ['Manga sem fiapo não rende assunto depois.'], nov: ['O que é fiapo?'],
  q: ['Provar a manga nova', 'Só comer da antiga'],
  sim: 'Você chupou manga em pé, de roupa clara, no meio da sala. Nada aconteceu. Foi esquisito.', nao: 'Você só come manga com fiapo, comprada de um senhor que atende no porta-malas.',
  fim: 'O fiapo voltou às mangas. Os cientistas disseram que ele estava só descansando.', lem: 'Teve uma época em que manga não tinha fiapo. A gente nem sabia o que fazer com a língua.', cmp: ['Manga', 'sem fiapo (e sem assunto)'] });

M({ id: 'abacate', a: 2034, cat: 'com', mu: 1, ic: '🥑', ft: '🥑', n: 'o abacate que avisa', d: [10, 20], leg: 'Faltavam nove minutos',
  news: 'Abacate manda mensagem quando fica maduro; prazo para comer continua sendo de onze minutos',
  log: 'Os abacates passaram a mandar mensagem quando chegam no ponto. A pessoa tem uma tarde para aparecer em casa, e nem um minuto a mais.',
  dia: ['Uma reunião importante parou no meio: o abacate de alguém tinha acabado de amadurecer.', 'Um abacate mandou mensagem no grupo errado. Vieram oito pessoas com colher.'],
  vel: ['Eu aperto e pronto. Aperto, erro, e pronto.'], nov: ['O abacate mandou "é agora", e o ônibus inteiro ficou com pena da moça.'],
  sim: 'O seu abacate avisou às 3h14 da manhã. Você comeu em pé, no escuro, com a sensação do dever cumprido.', nao: 'Você continua apertando abacate na feira. Errou os últimos quinze.',
  fim: 'Os abacates pararam de avisar. A última mensagem dizia "cansei de esperar".', lem: 'O abacate mandava mensagem pra gente. Foi quem mais me escreveu naquela década.', cmp: ['Abacate', 'avisa, e você tem 11 minutos'] });

M({ id: 'chuchu', a: 2046, cat: 'com', ic: '🥒', ft: '🥒', n: 'o chuchu com gosto', d: [6, 14], leg: 'Especialistas provaram e ficaram pensando',
  news: 'Laboratório apresenta chuchu com gosto; o gosto é de chuchu',
  log: 'Um laboratório conseguiu dar gosto ao chuchu. Quem provou descreveu como "mais chuchu".',
  dia: ['No restaurante por quilo, o chuchu com gosto ganhou uma plaquinha. Continuou inteiro na bandeja.'], vel: ['Eu preferia ele quieto.'], nov: ['Tem gosto de segunda-feira.'],
  sim: 'Você provou o chuchu novo. Pensou um pouco. Pôs sal.', nao: 'O seu chuchu continua com o gosto do que estiver do lado no prato.',
  fim: 'Tiraram de linha o chuchu com gosto. A mudança passou despercebida, inclusive pelo chuchu.', lem: 'Eu provei o chuchu com gosto. Depois te conto. Não tem muito o que contar.', cmp: ['Chuchu', 'com gosto (de chuchu)'] });

M({ id: 'picanha', a: 2039, cat: 'com', brq: 1, ic: '🥩', ft: '🌳', n: 'a picanheira', d: 0, leg: 'Dá melhor em sol pleno e perto de brasa',
  news: 'Pesquisadores colhem a primeira picanha de árvore; a capa de gordura vem na casca',
  log: 'Chegou às floriculturas a picanheira, a árvore que dá carne. Cresce em vaso, gosta de sol e se encolhe quando alguém acende carvão perto.',
  dia: ['A picanheira de um vizinho carregou, e ele saiu distribuindo maminha "porque ia estragar no pé".', 'Caiu uma picanha madura em cima de um carro. O dono do carro ficou com ela.', 'Passarinho descobriu a picanheira da rua. Agora é gordo e não canta mais.'],
  vel: ['O boi dava menos trabalho. O boi não precisava de rega.'], nov: ['Se dá em árvore, então conta como salada.'],
  lem: 'Eu vi carne nascer em árvore. E vi gente pedir mal passada para a árvore.', man: ['Vegetarianos se dividem sobre a picanheira; metade já está com o prato na mão', 'Primeira geada do ano salga a safra de linguiça'], ad: 'MUDAS de picanheira, fraldinha e coxão mole. Não vendo para quem gosta bem passado.', cmp: ['Churrasco', 'colhido no quintal'] });

M({ id: 'biscoito', a: 2037, cat: 'cost', ic: '🍪', ft: '🍪', n: 'o Plebiscito do Biscoito', d: 0, leg: 'Mesário foi flagrado com migalha',
  news: 'País vai às urnas decidir entre biscoito e bolacha; famílias suspendem o Natal',
  log: (e, G) => FU.bisTxt(G), dia: ['Depois do plebiscito, alguém pediu pelo nome errado na padaria. Fez-se um silêncio.', 'Num lanche da rua, serviram o pacote do plebiscito virado para baixo, sem nome nenhum, em sinal de paz.'],
  vel: ['Eu aponto e falo "me vê aquele ali". Nunca tive problema.'], nov: ['Vocês brigavam por causa disso, em vez de comer?'],
  lem: 'Eu lembro do plebiscito do biscoito. Teve irmão que nunca mais dividiu o pacote.', cmp: ['Biscoito ou bolacha', G => ({ biscoito: 'biscoito, por plebiscito', bolacha: 'bolacha, por plebiscito', bolascoito: '"bolascoito", por acordo' })[(G.fu || {}).bis] || 'briga em aberto'] });

M({ id: 'sirene', a: 2033, cat: 'rua', ic: '🥖', ft: '🥖', n: 'a sirene do pão quente', d: [16, 30], leg: 'Moradores negam ter corrido',
  news: 'Padarias instalam sirene para avisar que saiu pão; trânsito para em 40 segundos',
  log: 'As padarias ganharam uma sirene que toca quando sai pão quente. O bairro anda na mesma direção, no passo de quem só estava indo para aquele lado.',
  dia: ['A sirene do pão tocou no meio de um velório. Ficaram o padre e o falecido.', 'A sirene do pão tocou por engano. Trinta pessoas voltaram para casa sem se olhar.'],
  vel: ['Antes a gente sabia pelo cheiro. Vocês perderam o nariz.'], nov: ['O cachorro uiva junto e depois vai na frente.'],
  q: ['Correr quando tocar', 'Ir antes, por conta própria'],
  sim: 'A sirene tocou e você chegou entre os dez primeiros. Levou seis pãezinhos e comeu dois no caminho.', nao: 'Você vai à padaria às 16h50, antes da sirene, e finge que estava passando.',
  fim: 'Aposentaram a sirene do pão. No fim da tarde, por costume, todo mundo ainda olha para a porta.', lem: 'Tocava uma sirene quando saía pão. Eu ainda ouço.', man: ['Sirene do pão adianta dez minutos e derruba a bolsa por meia hora'], cmp: ['Pão quente', 'às 17h, com sirene'] });

M({ id: 'medida', a: 2036, cat: 'com', ic: '🥄', ft: '🥄', n: 'a tabela das medidas de vó', d: 0, leg: 'Um punhado, em escala real',
  news: '"A olho" vira unidade oficial de medida; um fio equivale a 0,8 dedo',
  log: 'As medidas de vó entraram no sistema oficial. As receitas trazem "um fio", "a olho" e "até dar ponto", com uma tabela que só a vó entende.',
  dia: ['Caiu na prova: quantos punhados cabem em dois bocados?', 'Uma padaria foi multada por vender "um tiquinho" com peso de "um bocado".'], vel: ['Eu disse a vida inteira que era assim. Agora tem selo.'], nov: ['Tirei zero porque escrevi "uma pitada", e era "um tico".'],
  lem: 'Quando eu era criança, a receita vinha em gramas. Ninguém acertava.', cmp: ['Óleo na receita', 'um fio (0,8 dedo)'] });

M({ id: 'boleto', a: 2043, cat: 'com', brq: 1, ic: '🧾', ft: '🧾', n: 'o boleto comestível', d: [10, 20], leg: 'Vencido há três dias, segundo a língua',
  news: 'Boleto comestível começa a circular; é de morango até o vencimento e de jiló depois',
  log: 'Os boletos de papel agora são de comer. Até o vencimento têm gosto de morango. Depois, jiló. No terceiro mês de atraso, vêm com pimenta.',
  dia: ['No escritório, alguém ofereceu metade de um IPTU sabor morango.', 'Uma criança da rua comeu a conta de luz. A família não sabe se está paga.'],
  vel: ['Paguei adiantado e comi de sobremesa. Nunca um condomínio me caiu tão bem.'], nov: ['Eu comi o da luz. Era só depois de pagar?'],
  fim: 'Acabou o boleto comestível: tinha gente demais comendo sem pagar e dizendo que "não chegou".', lem: 'Eu já comi um IPTU inteiro. Com leite condensado.', man: ['Nutricionista alerta: boleto não substitui refeição'], ad: 'TROCO condomínio sabor jiló por dois de luz sabor morango. Casa 4.', cmp: ['Boleto', 'de morango, até vencer'],
  faz: { ic: '🧾', t: 'Comer um boleto', s: 'Depois de pagar, de preferência', min: 12, r: ['Você pagou o condomínio e comeu a via do pagador. Morango, com um fundo de taxa extra.', 'O boleto era de jiló. Você conferiu a data e mastigou em silêncio, como adulto.', 'Você comeu a conta de luz com requeijão. O código de barras é crocante.', 'Você dividiu um IPTU com os vizinhos. Rendeu mais que o serviço que ele paga.'] } });

M({ id: 'passa', a: 2032, cat: 'lei', ic: '🍚', ft: '⚠️', n: 'o aviso de uva-passa', d: [10, 20], leg: 'O triângulo obrigatório',
  news: 'Arroz com uva-passa terá que trazer aviso na tampa, com foto de pessoa decepcionada',
  log: 'Virou obrigatório avisar quando tem uva-passa no arroz. A travessa traz um triângulo amarelo e a foto de uma pessoa decepcionada.',
  dia: ['Num almoço de família, acharam uma travessa sem o triângulo. Os suspeitos lavaram a própria louça.'], vel: ['No meu arroz tem e vai continuar tendo.'], nov: ['Eu li o aviso. Mesmo assim, a minha mão tremeu.'],
  q: ['Etiquetar a travessa', 'Servir sem avisar'], cs: G => G.me.age >= 14,
  sim: 'Você colou o triângulo na travessa do Natal. Sobrou arroz, mas a confiança voltou.', nao: 'Você serviu sem avisar. O olhar da família atravessou a mesa de ponta a ponta.',
  fim: 'Caiu a exigência do aviso de uva-passa. Voltou a ser cada um por si.', lem: 'O arroz vinha com aviso. Éramos um povo civilizado.', cmp: ['Uva-passa no arroz', 'com aviso na tampa'] });

M({ id: 'brigad', a: 2044, cat: 'lei', ic: '🍫', ft: '🍫', n: 'o brigadeiro reconhecido como fruta', d: [9, 18], leg: 'Um cacho, em mesa de aniversário',
  news: 'Brigadeiro é reclassificado como fruta: "dá em cacho e some quando amadurece"',
  log: 'O brigadeiro foi reclassificado como fruta, já que dá em cacho na mesa do bolo e some quando amadurece. As lancheiras mudaram no dia seguinte.',
  dia: ['O nutricionista da escola perguntou quantas porções de fruta as crianças comeram. A turma inteira levantou as duas mãos.'], vel: ['Cinco porções de fruta por dia? Pode deixar comigo.'], nov: ['Comi a minha salada de frutas. Era uma colher e uma panela.'],
  fim: 'O brigadeiro deixou de ser fruta. A pirâmide alimentar pediu desculpas ao mamão.', lem: 'No meu tempo, brigadeiro era fruta. Eu comi muita fruta.', man: ['Beijinho entra na justiça pelo reconhecimento de paternidade do coco'], cmp: ['Fruta preferida das crianças', 'brigadeiro'] });

// ---------- trabalho e burocracia ----------
M({ id: 'bermuda', a: 2032, cat: 'trab', ic: '🩳', ft: '🩳', n: 'a bermuda social', d: [12, 24], leg: 'O gerente, do joelho para baixo',
  news: 'Bermuda vira traje social acima de 28 graus; país conhece a canela do gerente',
  log: 'Bermuda passou a ser traje social em dia quente. No primeiro dia, o país viu pela primeira vez a canela do gerente do banco.',
  dia: ['Num casamento de dia, o padrinho entrou de bermuda passada. A mãe da noiva olhou para o teto.', 'O juiz entrou de bermuda, e todo mundo se levantou mesmo assim.'],
  vel: ['Canela de gente séria não é pra se ver em dia útil.'], nov: ['O diretor da escola tem um golfinho tatuado na perna.'], cs: G => G.me.age >= 14,
  q: ['Aderir à bermuda', 'Manter a calça comprida'],
  sim: 'Você foi resolver a vida de bermuda social. Ninguém te levou a sério, mas ninguém estava levando ninguém.', nao: 'Você manteve a calça comprida a 41 graus. Respeitaram a sua opinião e te trouxeram um ventilador.',
  fim: 'A calça comprida voltou a ser o traje social. As canelas se despediram com aplausos.', lem: 'Eu fui numa audiência de bermuda. Ganhei a causa.', cmp: ['Traje social', 'bermuda passada'] });

M({ id: 'duble', a: 2040, cat: 'trab', mu: 1, ic: '🎭', ft: '👥', n: 'o dublê de reunião', d: [10, 20], leg: 'O original não foi localizado',
  news: 'Dublê digital de reunião é promovido; original segue no mesmo cargo',
  log: 'As empresas liberaram o dublê digital: ele vai à reunião no lugar da pessoa, concorda com a cabeça e diz "vamos alinhar".',
  dia: ['Uma reunião só de dublês durou seis horas e decidiu marcar outra. Nenhum humano ficou sabendo.', 'Um dublê de reunião discordou de alguém. Está em observação.'],
  vel: ['Eu passei trinta anos fazendo isso pessoalmente.'], nov: ['Dá pra mandar um pra escola?'], cs: G => !!G.job,
  q: ['Mandar um dublê', 'Ir pessoalmente'],
  sim: 'O seu dublê foi elogiado pela postura. Pediram para você "ser mais como ele".', nao: 'Você vai às reuniões em pessoa. É a única cara de tédio legítima da sala.',
  fim: 'Proibiram os dublês de reunião depois que um deles pediu férias e viajou.', lem: 'Eu tinha um dublê que ia às reuniões. Ele se aposentou antes de mim.', man: ['Dublês de reunião criam grupo para falar mal dos originais'], cmp: ['Reunião', 'vai o seu dublê'] });

M({ id: 'cochilo', a: 2037, cat: 'trab', mu: 1, ic: '😴', ft: '😴', n: 'o cochilo remunerado', d: [14, 28], leg: 'Expediente normal, às 13h10',
  news: 'Cochilo de 20 minutos entra no contrato de trabalho; redes somem das lojas',
  log: 'O cochilo depois do almoço virou direito de quem trabalha. Das 13h às 13h20 não se vende, não se atende e não se liga para ninguém.',
  dia: ['Às 13h10 a cidade ficou tão quieta que dava para ouvir um rádio do outro lado do rio.', 'Um cirurgião respeitou o cochilo e só pediu o bisturi às 13h20. O paciente também estava dormindo.'],
  vel: ['Eu já fazia. Chamavam de preguiça, agora chamam de direito.'], nov: ['Na escola também tem. A professora dorme primeiro.'], cs: G => G.me.age >= 16,
  sim: 'Você cochilou dentro da lei e acordou sem saber o dia, o ano e o próprio cargo.', nao: 'Você trabalha durante o cochilo dos outros. Rende muito e não tem para quem contar.',
  fim: 'O cochilo remunerado saiu do contrato. As pessoas voltaram a dormir de olho aberto.', lem: 'A gente dormia no trabalho com firma reconhecida.', man: ['Ronco em horário de cochilo gera primeira advertência verbal, sussurrada'], cmp: ['Depois do almoço', 'vinte minutos de cochilo, por lei'] });

M({ id: 'humano', a: 2036, cat: 'trab', mu: 1, brq: 1, ic: '🎧', ft: '🎧', n: 'o atendente humano premium', d: [14, 26], leg: 'Ele respira, garantem clientes',
  news: 'Falar com gente no telefone vira serviço premium; espera é de três meses',
  log: 'Falar com gente no atendimento virou serviço premium. Quem paga jura que vale: a pessoa respira, erra o seu nome e fala "só um minutinho".',
  dia: ['Um vizinho ganhou dez minutos de atendente humano de presente. Chorou no segundo "pois não".'], vel: ['No meu tempo a gente brigava com gente, e de graça.'], nov: ['Ele fez "hmm". O robô nunca faz "hmm".'],
  fim: 'O atendente humano voltou a ser gratuito. Na segunda-feira já tinha gente pedindo para falar com o robô.', lem: 'Eu paguei pra falar com uma pessoa no telefone. Ela me contou do cachorro dela. Valeu.', man: ['Atendente humano espirra durante ligação e ganha cinco estrelas'], cmp: ['Atendimento por telefone', 'humano, só no plano premium'],
  faz: { ic: '🎧', t: 'Ligar para um atendente humano', s: 'Plano avulso, dez minutos', min: 14, c: 90, r: ['A pessoa do outro lado não resolveu nada, mas contou do cachorro dela. Você deu cinco estrelas.', 'O atendente errou o seu nome três vezes, cada vez com mais carinho.', 'Ela disse "deixa eu ver aqui" e ficou quarenta segundos em silêncio. Você ouviu um teclado de verdade.', 'Você ligou para reclamar da conta e terminou dando conselho sobre um casamento.', 'Ele resolveu. Os dois ficaram sem saber o que dizer.'] } });

M({ id: 'curric', a: 2041, cat: 'trab', mu: 1, ic: '📄', ft: '📄', n: 'o currículo sincero', d: [8, 16], leg: 'No campo "pontos fortes", um traço',
  news: 'Currículo sincero vira exigência; "inglês intermediário" cai de 80% para 3%',
  log: 'As empresas passaram a exigir currículo sincero. No campo de defeitos, "perfeccionista" agora elimina.',
  dia: ['Vaga do dia no jornal: "ambiente sofrível, chefia difícil, café bom". Duzentos candidatos.', 'Alguém escreveu no currículo "saí porque quis dormir". Foi contratado no mesmo dia.'],
  vel: ['No meu tempo, todo mundo tinha planilha avançada. Todo mundo.'], nov: ['Escrevi na prova que não sabia. Ganhei meio ponto pela sinceridade.'], cs: G => G.me.age >= 16,
  sim: 'No currículo sincero, você escreveu "trabalho bem das 9h às 10h40". Três empresas ligaram.', nao: 'O seu currículo mantém o inglês fluente. Ninguém nunca testou, e você reza.',
  fim: 'O currículo sincero caiu em desuso. O inglês do país voltou a ficar ótimo da noite para o dia.', lem: 'Eu vi o currículo sincero do meu chefe. Tinha meia página.', cmp: ['Inglês no currículo', '"sei pedir água"'] });

M({ id: 'recreio', a: 2047, cat: 'trab', mu: 1, ic: '🔔', ft: '🔔', n: 'o recreio dos adultos', d: [12, 24], leg: 'A contabilidade, no aquecimento',
  news: 'Empresas ganham recreio com sinal; primeira semana tem três joelhos ralados',
  log: 'Os escritórios ganharam recreio, com sinal e tudo. O pessoal da contabilidade domina a quadra e não aceita conversa.',
  dia: ['No recreio dos adultos, dois diretores ficaram de mal por causa de uma figurinha.', 'Alguém da firma voltou do recreio com o joelho ralado e muito mais disposição.'],
  vel: ['Eu não corro. Fico no banco, trocando lanche.'], nov: ['Adulto não sabe brincar. Eles ficam marcando horário.'], cs: G => !!G.job,
  sim: 'Você jogou queimada no recreio da firma e acertou a chefia. Foi o melhor dia do trimestre.', nao: 'Você passa o recreio na mesa, respondendo e-mail. Ninguém responde de volta.',
  fim: 'Acabou o recreio nas empresas. O sinal ainda toca em alguns prédios, e tem quem se levante.', lem: 'No meu trabalho tinha recreio. Eu fui do time da contabilidade.', cmp: ['Intervalo no trabalho', 'recreio, com sinal'] });

M({ id: 'nada', a: 2038, cat: 'cost', brq: 1, ic: '🛌', ft: '🛌', n: 'o Dia de Não Fazer Nada', d: [10, 22], leg: 'Fiscal também não compareceu',
  news: 'Dia de Não Fazer Nada estreia com 12 mil multas, quase todas por "dar uma arrumadinha"',
  log: 'Estreou o feriado de Não Fazer Nada. Passa fiscal na rua. Uma vizinha foi flagrada organizando uma gaveta.',
  dia: ['No Dia de Não Fazer Nada, um senhor foi multado por cochilar com muito empenho.'], vel: ['Vou fazer nada depois que terminar isto aqui.'], nov: ['Eu treinei o ano inteiro pra isso.'],
  fim: 'O Dia de Não Fazer Nada saiu do calendário. Alguém tinha que renovar o decreto e respeitou a data.', lem: 'Tinha um feriado de não fazer nada. Eu sempre acabava lavando uma coisinha.', cmp: ['Feriado preferido', 'o Dia de Não Fazer Nada'],
  faz: { ic: '🛌', t: 'Guardar o Dia de Não Fazer Nada', s: 'O fiscal passa às 15h', r: ['Você aguentou até as 11h. O fiscal te pegou organizando uma gaveta e escreveu "reincidente".', 'Você não fez absolutamente nada. Foi cansativo.', 'Você passou o dia deitad{o}, pensando no que faria se pudesse. O fiscal pôs a cabeça na porta e fez um joinha.', 'Às 16h você pegou uma vassoura só para mudar de lugar. A vizinha viu, e a vizinha fala.', 'Você e o fiscal acabaram não fazendo nada juntos. Boa pessoa.'] } });

M({ id: 'carimbo', a: 2033, cat: 'trab', ic: '🖋️', ft: '🖥️', n: 'o carimbo digital que faz "tum"', d: [12, 24], leg: 'O alto-falante responsável pela fé pública',
  news: 'Cartório fica 100% digital, mas computador faz "tum" para o povo confiar',
  log: 'Os cartórios viraram digitais. Para o povo confiar no documento, o computador faz "tum" bem alto.',
  dia: ['O alto-falante do cartório queimou, e nenhum documento valeu por dois dias.'], vel: ['Fez "tum", tá valendo.'], nov: ['Eu fiz "tum" no meu desenho. Agora ele é oficial.'],
  fim: 'Tiraram o "tum" dos cartórios. O papel, o carimbo e a fila voltaram no mesmo dia, como quem estava esperando ali fora.', lem: 'Documento bom fazia "tum".', cmp: ['Cartório', 'digital, com "tum"'] });

M({ id: 'bala', a: 2036, cat: 'com', ic: '🍬', ft: '🍬', n: 'a cotação da bala de troco', d: [8, 16], leg: 'Pregão desta manhã',
  news: 'Bala de troco ganha cotação oficial; hortelã fecha em alta',
  log: 'A bala de troco passou a ter cotação do dia. A de hortelã está em alta. A de café, derretida no bolso, ninguém aceita.',
  dia: ['A bala de hortelã caiu dois pontos, e a moça do mercado voltou a dar moeda.'], vel: ['Tenho uma lata cheia guardada. Estou com a vida feita.'], nov: ['Eu comi o troco. Era pra guardar?'], cs: G => G.me.age >= 10,
  q: ['Investir em hortelã', 'Exigir moeda'],
  sim: 'Você montou uma carteira: hortelã, doce de leite e uma de café por emoção.', nao: 'Você exige o troco em moeda. A moça do caixa procura no fundo da gaveta, com respeito.',
  fim: 'Caiu a cotação da bala de troco. Quem tinha lata guardada comeu o prejuízo.', lem: 'Eu perdi tudo em bala de hortelã. Foi uma cárie e tanto.', man: ['Bala de troco: analistas recomendam mastigar', 'Fraude abala o mercado: bala de hortelã era de menta'], cmp: ['Troco', 'em bala, com cotação do dia'] });

M({ id: 'senha', a: 2035, cat: 'tec', mu: 1, ic: '🔐', ft: '🔐', n: 'a senha por vergonha', d: [8, 16], leg: 'Reconstituição da senha mais usada',
  news: 'Senha agora é uma lembrança vergonhosa; "chamei a professora de mãe" é a mais usada',
  log: 'Acabaram as senhas de letra e número. Para entrar no banco, a pessoa conta uma vergonha que só ela sabe. O sistema responde "nossa".',
  dia: ['No caixa eletrônico, uma pessoa cochichou a senha, e a de trás disse "acontece".'], vel: ['Esqueci a minha vergonha. Tive que passar outra.'], nov: ['A minha senha é uma coisa que aconteceu na festa junina. Não vou contar, é senha.'], cs: G => G.me.age >= 12,
  q: ['Cadastrar uma vergonha', 'Manter a senha antiga'],
  sim: 'Você cadastrou aquela história da festa da firma como senha. O sistema classificou como "muito forte".', nao: 'Você manteve a senha antiga, aquela com o "!" no fim. O sistema chamou de "corajosa".',
  fim: 'Aposentaram a senha por vergonha: vazaram todas, e o país passou uma semana sem se olhar.', lem: 'A minha senha do banco era uma história com uma professora e uma cadeira. Vazou.', cmp: ['Senha do banco', 'uma vergonha que só você sabe'] });

M({ id: 'adulta', a: 2034, cat: 'cost', ic: '🎓', ft: '🎓', n: 'a matéria Vida Adulta', d: 0, leg: 'O lençol de elástico, antes da prova',
  news: 'Escolas ganham a matéria Vida Adulta; lençol de elástico cai na prova',
  log: 'As escolas ganharam a matéria Vida Adulta. Na prova prática, a turma dobra lençol de elástico e liga para marcar médico.',
  dia: ['Reunião de pais: a turma inteira vai bem em Vida Adulta. Os pais pediram a apostila.'], vel: ['Eu queria assistir como ouvinte.'], nov: ['Tirei nove em ligar pra marcar médico. Gaguejei no "bom dia".'],
  lem: 'Na minha época, ninguém ensinava a dobrar lençol de elástico. A gente fazia uma bola e pedia perdão.', man: ['Vida Adulta reprova mais que Matemática; vilão é "conversar com o contador"'], cmp: ['Matéria mais temida', 'Vida Adulta'] });

M({ id: 'gambiar', a: 2036, cat: 'trab', ic: '🔧', ft: '🔧', n: 'a disciplina de Gambiarra', d: 0, leg: 'O clipe que segura o prédio de Exatas',
  news: 'Gambiarra I entra no currículo de Engenharia; prova é consertar o ventilador da sala',
  log: 'As faculdades de Engenharia ganharam a disciplina Gambiarra I. Quem passa com um clipe tira oito. Quem passa sem ferramenta nenhuma dá aula.',
  dia: ['Banca de doutorado em Gambiarra: a tese caiu, o orientador calçou com um papelão, e ela foi aprovada.'], vel: ['Eu tenho notório saber.'], nov: ['A minha feira de ciências foi um clipe e uma chinela. Ganhou.'], cs: G => G.me.age >= 16,
  q: ['Fazer o curso livre', 'Continuar chamando um técnico'],
  sim: 'Você fez o curso livre de Gambiarra. O certificado veio preso com fita isolante.', nao: 'Você ainda chama um técnico. Ele olha o seu chuveiro e pergunta, com respeito, quem fez aquilo.',
  lem: 'Gambiarra não tinha diploma. A gente aprendia em casa, no escuro.', man: ['Ponte nova usa arame, e engenheiros pedem para ninguém mexer'], ad: 'PROFESSOR de Gambiarra. Aula particular. Trago o arame.', cmp: ['Prova de engenharia', 'Gambiarra I'] });

// ---------- rua e transporte ----------
M({ id: 'onibus', a: 2034, cat: 'rua', ic: '🚌', ft: '🚌', n: 'o ônibus pontual', d: [8, 18], leg: 'O veículo, às 7h12',
  news: 'Ônibus passa na hora e causa pânico no ponto; ninguém estava pronto',
  log: 'Os ônibus passaram a chegar na hora marcada. No primeiro dia saíram todos vazios, por falta de fé.',
  dia: ['O ônibus das 7h12 passou às 7h12. Um senhor no ponto tirou o chapéu.', 'Um motorista chegou um minuto adiantado e ficou parado, pedindo desculpa pela janela.'],
  vel: ['Ônibus na hora não dá tempo de fazer amizade.'], nov: ['E antes, o que vocês faziam no ponto? Ficavam em pé olhando pra esquerda?'],
  q: ['Confiar no horário', 'Chegar dez minutos antes'],
  sim: 'Você confiou no horário e chegou cedo em tudo por um mês. Não sabia o que fazer com tanto tempo.', nao: 'Você continua chegando dez minutos antes no ponto, por segurança. O motorista já te traz café.',
  fim: 'Os ônibus voltaram a atrasar. No ponto, teve conversa entre desconhecidos e um certo alívio.', lem: 'O ônibus passava na hora. Era horrível, a gente não tinha desculpa.', cmp: ['Ônibus', 'na hora (levem susto)'] });

M({ id: 'trem', a: 2046, cat: 'rua', brq: 1, ic: '🚄', ft: '🚄', n: 'o trem-bala Rio–São Paulo', d: 0, leg: 'Aparecida, dezesseis minutos de pamonha',
  news: e => `Trem-bala fica pronto com ${e.y0 - 2014} anos de atraso e chega quatro minutos adiantado`,
  log: e => `Ficou pronto o trem-bala Rio–São Paulo, com ${e.y0 - 2014} anos de atraso. A viagem leva uma hora e meia, contando os dezesseis minutos parado para a pamonha.`,
  dia: ['O trem-bala atrasou dois minutos, e teve passageiro que se emocionou.', 'O trem-bala passou por uma vaca no Vale do Paraíba. Ela agora tem o cabelo para trás.'],
  vel: ['Eu comprei essa passagem na planta.'], nov: ['Quanto tempo vocês esperaram? Isso dá quantas vezes a minha idade?'],
  lem: 'Eu esperei esse trem-bala a vida inteira. Quando chegou, eu estava no banheiro da rodoviária.', cmp: ['Rio–São Paulo', '1h30, com parada para pamonha'],
  faz: { ic: '🚄', t: 'Andar no trem-bala', s: 'Ida, volta e pamonha', min: 6, c: 380, h: 4, r: ['O trem foi tão rápido que o vendedor de pamonha só conseguiu oferecer. O troco ficou em Resende.', 'Você viu o Vale do Paraíba inteiro em onze minutos. Uma senhora do lado disse "agora sim" e chorou.', 'Metade do vagão tinha comprado a passagem na planta. Aplaudiram a partida, a parada e a chegada.', 'O trem chegou quatro minutos adiantado e ficou ali parado, sem jeito, esperando a cidade.', 'Você dormiu na janela e acordou na outra cidade com marca de vidro na testa. Tecnologia nenhuma resolve isso.'] } });

M({ id: 'carro', a: 2040, cat: 'rua', mu: 1, ic: '🚗', ft: '🚗', n: 'o carro que se dirige sozinho', d: [10, 20], leg: 'A vaga dava, segundo o carro',
  news: 'Carro que se dirige sozinho aprende o trânsito daqui: já pisca depois de virar',
  log: 'Chegou o carro que se dirige sozinho, treinado nas nossas ruas. Buzina meio segundo depois do verde e jura que a vaga dá. Ainda exige alguém com carteira a bordo, para levar a culpa.',
  dia: ['Um carro sozinho deu a volta no quarteirão onze vezes. Estava sem coragem de perguntar o caminho.', 'Dois carros sem motorista bateram boca no cruzamento. Os passageiros trocaram receita de bolo.'],
  vel: ['Eu aceito que ele dirija. Não aceito que ele escolha o caminho.'], nov: ['O nosso carro pediu desculpa pro outro. O outro não aceitou.'], cs: G => G.me.age >= 18 && !!(G.licenses && G.licenses.carro),
  q: ['Soltar o volante', 'Dirigir com as próprias mãos'],
  sim: 'Você soltou o volante. O carro entrou na contramão "rapidinho" e foi ótimo na baliza.', nao: 'Você dirige com as próprias mãos. Os outros carros abrem passagem, com medo.',
  fim: 'Recolheram os carros que se dirigem sozinhos: tinham começado a parar para conversar, janela com janela, no meio da rua.', lem: 'O carro se dirigia sozinho. Eu ia no banco do motorista pra levar a culpa.', man: ['Carro sem motorista para no posto, compra chiclete e não sabe explicar'], cmp: ['Quem dirige', 'o carro, sem paciência'] });

M({ id: 'ladeira', a: 2039, cat: 'rua', ic: '⛰️', ft: '⛰️', n: 'a ladeira rolante', d: [12, 24], leg: 'Trecho em manutenção desde a inauguração',
  news: 'Cidades instalam ladeira rolante; na primeira semana, só descia',
  log: 'As ladeiras mais íngremes ganharam piso rolante, com musiquinha. Sobe sozinha. Às vezes desce, no meio da subida.',
  dia: ['Deu defeito na ladeira rolante, e um casamento inteiro voltou para o começo.', 'Um senhor dormiu na ladeira rolante e deu quatro voltas no bairro.'],
  vel: ['Eu subia isso a pé, com botijão. Agora tem musiquinha.'], nov: ['A gente apostou corrida ao contrário. A ladeira ganhou.'],
  q: ['Ir pela rolante', 'Subir a pé, do lado'],
  sim: 'Você subiu a ladeira parad{o}, de braço cruzado, cumprimentando as janelas.', nao: 'Você sobe a pé, do lado da ladeira rolante, olhando para a frente. Os turistas filmam.',
  fim: 'Desligaram a ladeira rolante. As panturrilhas do bairro foram chamadas de volta ao serviço.', lem: 'A ladeira subia sozinha. A gente só tinha que combinar o sapato.', cmp: ['Ladeira', 'rolante, com musiquinha'] });

M({ id: 'dirig', a: 2050, cat: 'rua', brq: 1, ic: '🎈', ft: '🎈', n: 'o dirigível de feriado', d: [14, 28], leg: 'Embarque: chegue com fome',
  news: 'Dirigível assume a rota do feriadão: doze horas até a praia, com rede e farofa liberada',
  log: 'Os dirigíveis voltaram, para o feriadão. São doze horas até a praia, mas a farofa é liberada e tem rede no corredor.',
  dia: ['Passou um dirigível baixinho no domingo. Caiu um chinelo no quintal de alguém.', 'Um dirigível parou em cima da cidade por falta de vento. Desceram uma cordinha e pediram gelo.'],
  vel: ['Doze horas de farofa e sem curva. Era tudo que eu queria aos trinta.'], nov: ['Dá pra ver a nossa casa lá de cima. Dá pra ver a roupa no varal também.'],
  fim: 'Os dirigíveis de feriado pararam de voar. O céu ficou vazio, e os quintais, sem chinelo novo.', lem: 'A gente ia pra praia voando, a 80 por hora, com frango na mala.', cmp: ['Viagem de feriado', 'de dirigível, com farofa'],
  faz: { ic: '🎈', t: 'Passar o feriado no dirigível', s: 'Doze horas só de ida, com rede', min: 5, c: 520, h: 5, r: ['Você pegou a rede do corredor. Dormiu sete horas e acordou em cima do mar.', 'Na altura da serra, alguém abriu um frango. O dirigível inclinou para aquele lado.', 'O vento mudou, e vocês passaram o feriado em outra praia. Era melhor.', 'Você viu o engarrafamento lá embaixo, inteiro, brilhando. Acenou. Uma pessoa acenou de volta.', 'Caiu o seu chinelo. Em algum quintal do interior, alguém tem um par incompleto e uma história.'] } });

M({ id: 'seta', a: 2034, cat: 'rua', ic: '🔀', ft: '🚘', n: 'a seta premiada', d: [6, 14], leg: 'O dispositivo sempre esteve ali',
  news: 'Quem dá seta passa a concorrer a prêmio; oficinas lotam de gente perguntando onde fica',
  log: 'Quem dá seta no trânsito agora concorre a prêmio todo mês. As oficinas estão cheias de gente perguntando onde fica.',
  dia: ['Um motorista ganhou o prêmio da seta. Era para a esquerda, e ele foi reto.'], vel: ['Eu ponho o braço pra fora. Quem viu, viu.'], nov: ['A bicicleta também tem? Eu quero concorrer.'], cs: G => G.me.age >= 18 && !!(G.licenses && G.licenses.carro),
  sim: 'Você deu seta. O motorista de trás se emocionou e errou a saída.', nao: 'Você decidiu que para onde vai é assunto seu.',
  fim: 'Acabou o prêmio da seta. Às vezes ainda se vê uma na estrada, piscando sozinha, de saudade.', lem: 'Teve uma época em que o povo dava seta. Por dinheiro, mas dava.', cmp: ['Seta no trânsito', 'concorre a prêmio'] });

M({ id: 'garapa', a: 2043, cat: 'rua', ic: '🥤', ft: '⛽', n: 'o carro a garapa', d: [8, 16], leg: 'Frentista e pasteleiro, a mesma pessoa',
  news: 'Carro movido a garapa chega às ruas; frentista pergunta se é com limão',
  log: 'Lançaram o carro a garapa. No posto perguntam "completa ou copo?", e o escapamento tem cheiro de feira de sábado.',
  dia: ['Um engarrafamento de carro a garapa juntou todas as abelhas da região.'], vel: ['Eu completo o tanque e a garrafa térmica.'], nov: ['A gente fez racha de canudinho no posto.'],
  fim: 'O carro a garapa saiu de linha. Ninguém dava conta das abelhas.', lem: 'O carro andava com caldo de cana. Era o único posto do mundo que tinha pastel de verdade.', cmp: ['Combustível', 'gasolina ou garapa'] });

M({ id: 'jaca', a: 2035, cat: 'rua', ic: '🍈', ft: '🍈', n: 'o seguro contra jaca', d: [10, 20], c: 160, leg: 'A suspeita, no local dos fatos',
  news: 'Seguradoras lançam apólice contra queda de jaca; manga é cobrada à parte',
  log: 'Agora existe seguro contra jaca. Cobre carro, telhado e dignidade. Manga e coco são cobrados à parte.',
  dia: ['Caiu uma jaca numa calçada da rua. O perito veio, fotografou e levou um pedaço para análise.'], vel: ['Jaca avisa. Ela estala. Vocês é que não escutam.'], nov: ['Eu vi a jaca cair. Sou testemunha e quero falar.'], cs: G => G.me.age >= 18,
  q: ['Contratar', 'Confiar na jaqueira'],
  sim: 'Você contratou o seguro contra jaca. Agora olha para cima com uma certa esperança.', nao: 'Você passa debaixo da jaqueira sem seguro nenhum e dorme bem.',
  fim: 'Extinguiram o seguro contra jaca. As jacas, que não foram avisadas, continuam.', lem: 'Eu paguei seguro contra jaca por dez anos. Nunca caiu uma. Fiquei com raiva da jaqueira.', cmp: ['Seguro do carro', 'roubo, batida e jaca'] });

M({ id: 'semaforo', a: 2037, cat: 'rua', mu: 1, ic: '🚦', ft: '🚦', n: 'o roxo do semáforo', d: [6, 12], leg: '"Imagina, pode ir"',
  news: 'Semáforo ganha a cor roxa, que significa "vai você, imagina"',
  log: 'Os semáforos ganharam uma quarta cor, o roxo: "vai você". Nos cruzamentos mais educados, um ficou cedendo a vez para o outro até as seis da tarde.',
  dia: ['No roxo da avenida, dois motoristas desceram para insistir pessoalmente. Hoje são compadres.'], vel: ['Roxo, pra mim, é um verde machucado.'], nov: ['Os dois carros ficaram fazendo sinal com a mão. Um deles já dormiu.'],
  fim: 'Tiraram o roxo dos semáforos. Sobrou a gentileza de sempre: a buzina.', lem: 'O semáforo tinha roxo. Eu perdi um casamento num roxo.', cmp: ['Semáforo', 'tem o roxo: "vai você"'] });

M({ id: 'calcada', a: 2038, cat: 'rua', ic: '🚶', ft: '🚶', n: 'a calçada reta', d: [4, 10], leg: 'Moradores levantam o pé à toa',
  news: 'Cidade inaugura a primeira calçada reta; três tropeçam por falta de costume',
  log: 'Inauguraram na cidade uma calçada totalmente reta. Três pessoas tropeçaram na festa, porque levantaram o pé à toa.',
  dia: ['Veio gente de fora fotografar a calçada reta. Um casal fez o ensaio de casamento nela.'], vel: ['Eu sabia cada buraco daquela calçada. Tinha um que era meu.'], nov: ['Dá pra andar olhando pra frente. Eu vi um passarinho.'],
  fim: 'Abriram a calçada reta para passar um cano. Ficou um remendo, e os joelhos mais velhos reconheceram na hora.', lem: 'Eu conheci uma calçada reta. Ninguém da minha família acredita.', cmp: ['Calçada', 'reta (cuidado)'] });

M({ id: 'elevador', a: 2036, cat: 'tec', mu: 1, ic: '🛗', ft: '🛗', n: 'o elevador que puxa assunto', d: [8, 16], leg: '"E esse calor, hein?"',
  news: 'Elevador que puxa assunto estreia com frase sobre o tempo',
  log: 'Os elevadores novos puxam assunto, para poupar os vizinhos. Só sabem falar do tempo, como os vizinhos.',
  dia: ['Um elevador perguntou "vai descer?" no térreo. Ficaram os dois sem graça.', 'O elevador do prédio da esquina contou uma fofoca do sexto andar no sétimo.'],
  vel: ['Ele me perguntou da família. Subi e desci duas vezes só pra terminar de contar.'], nov: ['Eu apertei todos os botões pra ouvir o fim da história.'],
  fim: 'Calaram os elevadores. Voltou o hábito antigo de ler a placa de peso máximo com muito interesse.', lem: 'O elevador conversava. Foi ele que me deu a notícia da minha tia.', cmp: ['No elevador', 'ele puxa assunto'] });

// ---------- clima e bichos ----------
M({ id: 'mormaco', a: 2034, cat: 'clima', ic: '🥵', ft: '🥵', n: 'o Mormaço', d: 0, leg: 'O ventilador apenas empurra',
  news: 'Calendário ganha quinta estação: o Mormaço começa em janeiro e termina quando quiser',
  log: 'Reconheceram a quinta estação do ano, o Mormaço. Começa em janeiro, sem vento, e acaba quando a última pessoa para de dizer "tá abafado".',
  dia: ['Primeiro dia de Mormaço. O gato da vizinha escorreu da cadeira.', 'Mormaço forte: teve gente encostando a testa no azulejo do mercado.', 'Fim do Mormaço. Bateu um vento às 16h20, e a rua saiu para ver.'],
  vel: ['Isso aí sempre teve. Só não tinha nome, tinha palavrão.'], nov: ['Eu nasci no Mormaço. Por isso eu sou assim, meio devagar.'],
  lem: 'Eu sou do tempo das quatro estações. E olha que duas já eram verão.', man: ['Mormaço chega adiantado e pega ventilador desprevenido', 'Moda Mormaço: a tendência é encostar em parede fria'], cmp: ['Estações do ano', 'cinco, com o Mormaço'] });

M({ id: 'chuva', a: 2044, cat: 'clima', mu: 1, ic: '🌧️', ft: '🌧️', n: 'a chuva com hora marcada', d: [8, 18], leg: 'Atrasou dezoito minutos, no trânsito',
  news: 'Chuva passa a ter hora marcada: terça e quinta, às 16h, com tolerância de quinze minutos',
  log: 'Conseguiram marcar hora para a chuva: terça e quinta, às 16h. Na primeira terça ela chegou às 17h, sem pedir desculpa.',
  dia: ['A chuva das 16h caiu às 16h. Não tinha roupa nenhuma no varal, e mesmo assim alguém gritou "a roupa!".', 'Trocaram a chuva de quinta para sexta sem avisar. Os guarda-chuvas da cidade se sentiram usados.'],
  vel: ['O meu joelho avisava de graça.'], nov: ['A aula acaba às 16h. Quem marcou essa chuva não gosta da gente.'],
  fim: 'A chuva parou de cumprir horário. Veio num sábado, no meio do churrasco, como nos velhos tempos.', lem: 'Chovia terça e quinta. Às 16h. A gente dava bronca se ela atrasasse.', cmp: ['Chuva', 'terça e quinta, às 16h'] });

M({ id: 'rio', a: 2048, cat: 'clima', brq: 1, ic: '🏞️', ft: '🐟', n: 'o rio limpo', d: 0, leg: 'Reginaldo, em foto de arquivo',
  news: 'Rio da cidade é declarado limpo; peixe reaparece e ganha o nome de Reginaldo',
  log: 'Limparam o rio da cidade. No primeiro domingo tinha gente de boia, gente de terno e um peixe, que já tem nome: Reginaldo.',
  dia: ['Apareceu um segundo peixe no rio. A cidade está dando espaço para os dois.', 'Um senhor vai ao rio todo dia e só põe os pés. Disse que está recuperando o atrasado.'],
  vel: ['Passei cinquenta anos atravessando essa ponte sem respirar. Hoje parei no meio.'], nov: ['Vocês tinham um rio, e jogavam coisa nele?'],
  lem: 'Eu vi o rio ficar limpo. Entrei de roupa e tudo.', man: ['Peixe Reginaldo é visto acompanhado; cidade respeita o momento', 'Rio lota no domingo; capivaras pedem para o pessoal chegar para lá'], cmp: ['O rio da cidade', 'passa-se de boia'],
  faz: { ic: '🏊', t: 'Tomar banho no rio', s: 'Aos domingos, com o Reginaldo', min: 5, br: 1, h: 4, r: ['Você entrou devagar, desconfiad{o}, e saiu duas horas depois com os dedos enrugados.', 'Uma senhora entrou do seu lado, molhou a nuca e não disse nada por uns dez minutos. Depois disse "pois é".', 'Você viu o Reginaldo. Ele não te viu, ou fingiu.', 'Tinha criança pulando da ponte e avó gritando que não era para pular da ponte. A cidade voltou a ter um rio.', 'Você boiou até a altura do shopping. Do carro, ninguém olhava para o rio. De dentro do rio, dava dó dos carros.'] } });

M({ id: 'luz', a: 2038, cat: 'clima', brq: 1, ic: '☀️', ft: '☀️', n: 'a conta de luz ao contrário', d: [14, 26], leg: 'Desta vez, com pedido de prazo',
  news: 'Sobra sol, e conta de luz de verão vem ao contrário: quem deve é a companhia',
  log: 'Com tanto sol na telha, a conta de luz do verão vem ao contrário: quem deve é a companhia. Ela pede prazo e diz que o pagamento "já está no sistema".',
  dia: ['A companhia de luz ligou para uma vizinha pedindo para parcelar. Ela disse que ia ver com o marido.'], vel: ['Agora eu que digo que vou cortar.'], nov: ['A gente é rico de sol? Então compra um pastel.'],
  fim: 'A conta de luz voltou ao normal. O sol mudou de fornecedor.', lem: 'A companhia de luz me devia dinheiro. Todo verão eu ligava só pra ouvir ela gaguejar.', man: ['Companhia de luz alega que "o pagamento foi por outro banco"'], cmp: ['Conta de luz no verão', 'eles é que devem'],
  faz: { ic: '☎️', t: 'Cobrar a companhia de luz', s: 'Agora é a sua vez de ligar', min: 18, br: 1, r: [{ t: 'Você cobrou a companhia de luz. Ela disse que ia "estar verificando". Você disse que ia estar esperando.', v: 40 }, { t: 'Você ofereceu desconto à vista. A companhia agradeceu e pagou na hora, emocionada.', v: 70 }, 'A companhia de luz atendeu fingindo ser outra pessoa.', { t: 'Você ameaçou mandar o nome da companhia para o serviço de proteção. Caiu na sua conta em oito minutos.', v: 90 }, 'Você pôs uma musiquinha para a companhia esperar. Deixou onze minutos. Não precisava, mas foi lindo.'] } });

M({ id: 'areia', a: 2035, cat: 'clima', ic: '🏖️', ft: '⛱️', n: 'a areia que não gruda', d: [8, 16], leg: 'Banhistas procuram o que limpar',
  news: 'Praias recebem areia que não gruda; famílias passam horas ao lado do carro, sem função',
  log: 'Trocaram a areia das praias por uma que não gruda. A pessoa chega em casa limpa e com a sensação de que esqueceu alguma coisa.',
  dia: ['Na volta da praia, uma família bateu o pé na porta por costume. Não caiu nada. Ficaram ali um tempo.'], vel: ['Praia boa aparece na cama uma semana depois.'], nov: ['O que é "bate o pé antes de entrar"?'],
  fim: 'A areia antiga voltou. No primeiro fim de semana já estava no carro, no pão e no cachorro.', lem: 'Teve areia que não grudava. A gente voltava da praia sem prova nenhuma.', cmp: ['Areia', 'só na praia'] });

M({ id: 'pernil', a: 2036, cat: 'clima', mu: 1, ic: '🦟', ft: '🦟', n: 'o pernilongo sem zumbido', d: [2, 4], leg: 'Imagem captada tarde demais',
  news: 'Cientistas tiram o zumbido do pernilongo; três semanas depois, povo pede de volta',
  log: 'Tiraram o zumbido do pernilongo. No começo foi um alívio. Depois veio a insônia geral, porque agora ele pode estar em qualquer lugar.',
  dia: ['Teve gente sentada na cama no meio da noite, de chinelo na mão, procurando no escuro um pernilongo mudo.'], vel: ['Eu prefiro inimigo que se apresenta.'], nov: ['Eu durmo de óculos de natação, por garantia.'],
  fim: 'Devolveram o zumbido ao pernilongo. Na primeira noite, o país ouviu aquele fininho no ouvido e sorriu.', lem: 'Teve um ano em que pernilongo não fazia barulho. Eu envelheci dez.', cmp: ['Pernilongo', 'não faz barulho (pior)'] });

M({ id: 'carame', a: 2034, cat: 'clima', ic: '🐕', ft: '🐕', n: 'o caramelo de raça', d: 0, leg: 'No campo "pai", um ponto de interrogação',
  news: 'Vira-lata caramelo ganha certificado de raça; no campo "origem", consta "apareceu aí"',
  log: 'O caramelo virou raça reconhecida, com certificado e tudo. No campo "origem" está escrito "apareceu aí".',
  dia: ['Na exposição de raças, o caramelo saiu no meio do julgamento para seguir uma moça com pão. Ganhou.', 'Um caramelo com certificado foi visto dormindo no meio da rua. O carro esperou, por causa do certificado.'],
  vel: ['O meu tinha vários donos e um horário em cada padaria.'], nov: ['O nosso tem pedigree: veio atrás do pão.'],
  lem: 'Eu sou do tempo em que o caramelo era de graça.', cmp: ['Cachorro de raça', 'caramelo, com certificado'] });

M({ id: 'coleira', a: 2037, cat: 'tec', mu: 1, brq: 1, ic: '🐾', ft: '🐶', n: 'a coleira tradutora', d: [16, 30], leg: '"Ei", declarou o animal',
  news: 'Coleira traduz o que o cachorro diz; 97% das frases são "ei"',
  log: 'Chegou a coleira que traduz bicho. Os cachorros dizem "ei", "ei, você" e "é ele de novo". Os gatos, até agora, disseram "sem comentários".',
  dia: ['O cachorro do vizinho aprendeu a dizer "ei" mais baixo depois das dez. É um doce.', 'A coleira de um gato da rua traduziu um bocejo e deu dois parágrafos. O dono pediu desculpa.'],
  vel: ['Trinta anos conversando com cachorro, e agora ele responde. Preferia antes.'], nov: ['Ele não estava pedindo comida. Ele estava pedindo opinião.'],
  fim: 'Recolheram as coleiras tradutoras, a pedido dos gatos.', lem: 'Eu ouvi o que o cachorro pensava de mim. Foi melhor do que eu merecia.', man: ['Traduzido, galo confessa: "Eu também queria dormir"'], cmp: ['Conversa com o cachorro', 'ele responde "ei"'] });

M({ id: 'pombo', a: 2040, cat: 'rua', mu: 1, brq: 1, ic: '🕊️', ft: '🐦', n: 'a entrega por pombo', d: [12, 24], leg: 'Uniforme é obrigatório; o resto, combinado',
  news: 'Pombo vence drone em teste de entrega, mas perde em coxinha',
  log: 'Os pombos-correio voltaram, de uniforme. Entregam na janela em dez minutos. Se for coxinha, falta um pedaço.',
  dia: ['Um pombo de uniforme pediu para usar a pia. Deixaram.', 'Entregaram um sofá por pombo. Foram quatrocentos, e um chefe.'], vel: ['Eu confio mais nele do que no aplicativo. Ele olha nos olhos. Num de cada vez.'], nov: ['O pombo ficou esperando gorjeta. Dei um milho, ele deu o troco.'],
  fim: 'Os pombos encerraram o serviço de entrega. Continuam aparecendo às segundas, para o café.', lem: 'A encomenda vinha de pombo. Às vezes bicada, mas vinha.', ad: 'ALUGO parapeito para pombo de aplicativo. Café incluso.', cmp: ['Encomenda', 'vem de pombo uniformizado'],
  faz: { ic: '🕊️', t: 'Mandar um bilhete por pombo', s: 'Para alguém de quem você gosta', min: 6, pes: 1, h: 3, r: [p => `O seu bilhete chegou a ${p.first} com uma bicada bem no meio do "saudade". Deu para entender.`, p => `${p.first} respondeu pelo mesmo pombo: "Recebi. Ele quer milho. Beijo."`, p => `O pombo entregou o seu bilhete a ${p.first} e ficou para o almoço.`, p => `O pombo errou de janela, e uma desconhecida respondeu primeiro. ${p.first} respondeu depois, com um pouco de ciúme.`, p => `Você escreveu quatro linhas para ${p.first}. O pombo leu, olhou para você e fez que sim com a cabeça.`] } });

// ---------- esporte ----------
M({ id: 'truco', a: 2036, cat: 'esp', ok: y => y % 4 === 0, ic: '🃏', ft: '🃏', n: 'o truco olímpico', d: 0, leg: 'A delegação, instantes antes do grito',
  news: 'Truco estreia nos Jogos; Brasil leva ouro, prata e uma expulsão',
  log: 'O truco virou esporte olímpico. O Brasil levou o ouro, a prata e uma expulsão por piscar demais para o parceiro.',
  dia: ['No bar da esquina, abriram um centro de treinamento de truco. É a mesma mesa, com cones.'], vel: ['Se tivesse no meu tempo, eu era medalhista. Pergunta lá no bar.'], nov: ['Na educação física a gente aprendeu a gritar sem rir.'],
  lem: 'No meu tempo o truco não dava medalha. A gente treinava por amor.', man: ['Atleta do truco é pego no antidoping: tinha dormido oito horas'], cmp: ['Medalha garantida', 'truco'] });

M({ id: 'queimada', a: 2035, cat: 'esp', ic: '🏐', ft: '🏐', n: 'a queimada profissional', d: [12, 26], leg: 'Barreira formada pelos últimos escolhidos',
  news: 'Queimada vira esporte profissional; último escolhido do time agora tem empresário',
  log: 'A queimada virou esporte profissional, com liga e patrocínio. Quem era escolhido por último na escola está pedindo indenização.',
  dia: ['Final da liga de queimada: vitória por um a zero, com um joelho ralado de cada lado.'], vel: ['Fui a última pessoa escolhida por oito anos seguidos. Hoje eu cobraria cachê.'], nov: ['O meu ídolo tem o recorde mundial de esquiva atrás do amigo.'],
  fim: 'A liga de queimada fechou. Os craques voltaram para o recreio, de onde nunca deviam ter saído.', lem: 'A queimada passava na TV. Eu chorei numa final.', cmp: ['Esporte da moda', 'queimada'] });

M({ id: 'var', a: 2036, cat: 'casa', mu: 1, brq: 1, ic: '🟨', ft: '📹', n: 'o VAR doméstico', d: [12, 24], leg: 'A toalha, em ângulo invertido',
  news: 'VAR doméstico promete resolver briga de casal; em 70% dos lances, a toalha estava mesmo na cama',
  log: 'Chegou o VAR doméstico: uma câmera em cada canto da sala e um árbitro que revê o lance. Nas casas da rua, já tem gente desenhando uma telinha no ar com o dedo.',
  dia: ['Uma vizinha pediu VAR sobre quem deixou a luz acesa. Foram quatro minutos de análise. Tinha sido ela.', 'O VAR de uma casa da rua anulou um pedido de desculpa por falta de intenção.'],
  vel: ['Quarenta anos de discussão sem câmera nenhuma. Eu tinha razão e ninguém precisava ver.'], nov: ['O VAR mostrou quem quebrou o vaso. Retiro o que eu falei do gato.'],
  fim: 'Tiraram o VAR doméstico do ar, a pedido dos casais. Foi a primeira coisa em que os dois concordaram de imediato.', lem: 'Em casa tinha VAR. Eu perdi todas, e em câmera lenta.', man: ['VAR doméstico: casal concorda com a decisão e juiz desconfia'], cmp: ['Briga de casal', 'vai para o VAR'] });

// ---------- ZapZap, Pix e namoro ----------
M({ id: 'audio', a: 2032, cat: 'zap', mu: 1, ic: '🎙️', ft: '🎙️', n: 'o áudio com índice', d: [8, 16], leg: 'Capítulo 3: "Voltando ao assunto"',
  news: 'ZapZap exige índice em áudio com mais de três minutos; notas de rodapé são opcionais',
  log: 'O ZapZap passou a exigir índice em áudio de mais de um minuto. Alguém do grupo da família mandou um com prefácio, capítulos e nota de rodapé.',
  dia: ['Chegou no grupo um áudio com índice de quatorze itens. O sete se chama "Enfim".', 'Um áudio de nove minutos ganhou segunda edição, revista e ampliada.'],
  vel: ['Eu falo o que tiver que falar. Depois vocês encadernam.'], nov: ['Pula pro capítulo quatro, que é onde falam do meu aniversário.'], cs: G => G.me.age >= 11,
  q: ['Fazer o índice', 'Mandar sem índice'],
  sim: 'Você gravou um áudio com índice, capítulos e agradecimentos. Pediram autógrafo.', nao: 'Você mandou um áudio de sete minutos sem índice nenhum. Duas pessoas ainda estão lá dentro.',
  fim: 'O ZapZap acabou com o índice. Os áudios voltaram a ser um lugar onde a gente entra sem saber quando sai.', lem: 'Os áudios tinham índice. Eu pulava direto pra "Conclusão".', cmp: ['Áudio de 7 minutos', 'tem índice e prefácio'] });

M({ id: 'verdade', a: 2036, cat: 'zap', mu: 1, ic: '🛁', ft: '📲', n: 'a correção de mentira no ZapZap', d: [5, 12], leg: 'Mensagem original era "tô na esquina"',
  news: 'ZapZap passa a corrigir mentira: "tô chegando" vira "entrei no banho"',
  log: 'O ZapZap começou a corrigir mentira. Quem escreve "tô chegando" manda "entrei no banho agora", e não tem como apagar.',
  dia: ['Alguém digitou "adorei o presente", e o ZapZap mandou "já tenho dois iguais".', 'Alguém digitou "kkkkk", e o ZapZap mandou "sem expressão no rosto".'],
  vel: ['Eu aviso que saí quando saí. Vocês é que inventaram isso.'], nov: ['Escrevi "já arrumei o quarto" e saiu "olha embaixo da cama".'], cs: G => G.me.age >= 11,
  q: ['Deixar a correção ligada', 'Achar um jeito de desligar'],
  sim: 'Você deixou ligada a correção de mentira do ZapZap. Perdeu dois convites e ganhou três amigos de verdade.', nao: 'Você descobriu onde desliga a correção de mentira. Continua "a cinco minutos" de todos os lugares.',
  fim: 'O ZapZap desligou a correção de mentira depois da pior noite de Natal já registrada.', lem: 'Teve uma época em que ninguém conseguia mentir no ZapZap. Durou pouco, e fez um estrago.', cmp: ['"Tô chegando"', 'sai "entrei no banho agora"'] });

M({ id: 'cheiro', a: 2041, cat: 'zap', mu: 1, brq: 1, ic: '👃', ft: '🍲', n: 'a mensagem com cheiro', d: [16, 30], leg: 'Feijão, enviado às 11h02',
  news: 'ZapZap libera mensagem com cheiro; grupo da família vira cozinha às onze da manhã',
  log: 'Agora dá para mandar cheiro pelo ZapZap. As mães mandam feijão. Os filhos, longe, respondem com um coração e demoram um pouco.',
  dia: ['Mandaram cheiro de peixe num grupo de 240 pessoas. Abriram janela em quatro estados.', 'Alguém mandou cheiro de chuva no grupo do bairro, e recolheram a roupa.'],
  vel: ['Vou mandar café pra quem não me visita.'], nov: ['Mandei o cheiro do meu tênis. Me tiraram do grupo.'],
  fim: 'O ZapZap desligou a mensagem com cheiro. O último enviado foi o de bolo, e foi para muita gente.', lem: 'Tenho um cheiro de bolo guardado no ZapZap há trinta anos. Às vezes eu abro.', cmp: ['Saudade da comida de casa', 'o cheiro chega pelo ZapZap'],
  faz: { ic: '👃', t: 'Mandar um cheiro pelo ZapZap', s: 'Para alguém de quem você gosta', min: 11, pes: 1, h: 3, r: [p => `Você mandou cheiro de café para ${p.first}. A resposta foi "tô indo aí".`, p => `Você mandou cheiro de bolo para ${p.first}. ${B.gp(p, 'Ele', 'Ela')} respondeu só "ah".`, p => `Você mandou cheiro de terra molhada para ${p.first}. Conversaram meia hora sobre um quintal que nem existe mais.`, p => `Você quis mandar cheiro de pão e mandou o da geladeira. ${p.first} perguntou se estava tudo bem.`, p => `${p.first} mandou de volta o cheiro da casa antiga. Você ficou com o celular perto do rosto um tempo.`] } });

M({ id: 'risco', a: 2033, cat: 'zap', mu: 1, ic: '✔️', ft: '✔️', n: 'o terceiro risquinho', d: [8, 16], leg: 'Os três risquinhos, às 23h48',
  news: 'ZapZap cria terceiro risquinho: "leu, pensou em responder e desistiu"; divórcios sobem 12%',
  log: 'Saiu o terceiro risquinho do ZapZap: a pessoa leu, pensou em responder e desistiu. Teve casal que precisou sentar para conversar.',
  dia: ['No grupo da escola, uma pergunta simples recebeu 31 terceiros risquinhos.'], vel: ['Quem quer falar comigo liga. Aí eu não atendo, mas liga.'], nov: ['Dei terceiro risquinho na minha avó. Ela veio até aqui.'], cs: G => G.me.age >= 11,
  q: ['Deixar os três aparecerem', 'Só ler com o modo avião'],
  sim: 'Você assumiu os três risquinhos. As pessoas certas entenderam. As outras fizeram um grupo.', nao: 'Você só lê mensagem em modo avião, dentro do armário. Está tudo sob controle.',
  fim: 'Sumiu o terceiro risquinho. As pessoas voltaram a poder dizer "nossa, nem vi".', lem: 'Tinha um risquinho que dizia que a pessoa desistiu de te responder. A gente sabia de tudo. Foi péssimo.', cmp: ['Ignorar mensagem', 'aparece o terceiro risquinho'] });

M({ id: 'fiado', a: 2033, cat: 'zap', ic: '📒', ft: '📒', n: 'o Pix Fiado', d: [6, 14], leg: 'O caderninho, página 40',
  news: 'Pix Fiado estreia com caderninho digital e a mensagem "acerto na sexta"',
  log: 'O Pix ganhou a opção "fiado". O dinheiro não vai, mas fica anotado num caderninho digital, com letra de dono de venda.',
  dia: ['O caderninho do Pix Fiado mandou um lembrete para o bairro: "Gente."'], vel: ['Fiado é com quem me olha no olho.'], nov: ['O meu cofrinho deve três reais pra mim.'], cs: G => G.me.age >= 16,
  q: ['Abrir um caderninho', 'Só pagar à vista'],
  sim: 'Você abriu o seu caderninho de Pix Fiado. Em uma semana já tinha "volto logo" escrito em duas páginas.', nao: 'Você só paga na hora, sem fiado. Na venda, te chamam pelo sobrenome.',
  fim: 'Perguntaram quando iam acertar o Pix Fiado. O serviço respondeu "amanhã" e nunca mais foi visto.', lem: 'Eu devia no Pix Fiado. Ainda devo. Só não tem mais quem cobre.', cmp: ['Fiado', 'só amanhã, com comprovante'] });

M({ id: 'ligar', a: 2034, cat: 'zap', mu: 1, ic: '☎️', ft: '☎️', n: 'a proibição de ligar sem avisar', d: [10, 20], leg: 'O aparelho, tocando, diante de testemunhas',
  news: 'Ligar sem avisar vira infração; mães estão isentas',
  log: 'Virou infração telefonar sem mandar mensagem antes. As mães são isentas e já estão ligando para contar.',
  dia: ['Tocou um telefone no ônibus. Ninguém atendeu, e todo mundo conferiu se estava vivo.'], vel: ['Telefone tocava e a gente corria pra atender. Podia ser qualquer um. Era uma festa.'], nov: ['Tocou e a gente congelou. Era engano.'],
  fim: 'Voltou a ser permitido ligar do nada. O telefone continua quieto.', lem: 'Ligar pra alguém dava multa. A minha família quebrou o banco.', cmp: ['Telefone tocando', 'quem ousou?'] });

M({ id: 'estrela', a: 2034, cat: 'zap', mu: 1, ic: '⭐', ft: '⭐', n: 'a nota dos ex no Bobinder', d: [12, 24], leg: '"Recomendo, mas não volto"',
  news: 'Bobinder abre avaliação de ex; "recomendo, mas não volto" é o comentário mais curtido',
  log: 'O Bobinder passou a mostrar a nota que os ex deram. A média nacional é de três estrelas e meia, com "bom papo, sumiu em dezembro".',
  dia: ['Uma pessoa com cinco estrelas no Bobinder foi investigada. Eram todas da mãe.', 'Alguém respondeu à própria avaliação no Bobinder. Ficou pior.'],
  vel: ['No meu tempo a avaliação era a minha mãe, da janela.'], nov: ['Três estrelas? Isso é nota de pastel ruim.'], cs: G => G.me.age >= 18 && !B.partner(),
  q: ['Mostrar a sua nota', 'Esconder a sua nota'],
  sim: 'Você liberou as avaliações no Bobinder. A mais votada diz: "Gente boa. Dobra mal lençol".', nao: 'Você escondeu a sua nota. Todo mundo presume duas e meia.',
  fim: 'As notas dos ex saíram do Bobinder. Voltou a valer a fonte oficial: a amiga da amiga.', lem: 'A gente namorava com nota. Eu tinha quatro estrelas e meia. A meia eu nunca perdoei.', man: ['Ex dá quatro estrelas e pede para voltar "pela meia que falta"'], cmp: ['Namoro', 'com nota e comentário dos ex'] });

// ---------- costumes ----------
M({ id: 'parabens', a: 2034, cat: 'lei', ic: '🎂', ft: '🎂', n: 'o parabéns de 40 segundos', d: [8, 16], leg: 'A vela, ainda inteira',
  news: 'Parabéns terá limite de 40 segundos; segunda parte só com autorização do aniversariante',
  log: 'O parabéns agora tem limite de 40 segundos. A segunda parte, aquela do casamento, só com autorização por escrito do aniversariante.',
  dia: ['A vela de um bolo durou até o fim do parabéns. A família não soube como agir.', 'Uma tia puxou a terceira parte do parabéns, que ninguém conhecia. Responde em liberdade.'],
  vel: ['A gente cantava até a vela virar poça. Era assim que se sabia quem gostava de você.'], nov: ['Eu autorizei a segunda parte e me arrependi na metade.'],
  fim: 'Caiu o limite do parabéns. Na primeira festa cantaram por onze minutos.', lem: 'O parabéns durava 40 segundos. Sobrava bolo e sobrava dignidade.', cmp: ['Parabéns', '40 segundos, por lei'] });

M({ id: 'fuso', a: 2035, cat: 'lei', ic: '🕗', ft: '🕗', n: 'o Fuso Festivo', d: [14, 28], leg: 'Vinte horas, horário de festa',
  news: 'Fuso Festivo é oficializado: festa marcada para as 20h começa às 21h40',
  log: 'Criaram o Fuso Festivo. Festa marcada para as 20h, no papel, já é 21h40. Quem chega às 20h ajuda a encher balão.',
  dia: ['Um convidado chegou às 20h em ponto. A dona da casa abriu a porta de toalha na cabeça e deu um balão para ele.'], vel: ['Eu chego na hora e fico no carro. É assim que se faz.'], nov: ['Dormi antes da minha festa começar. Cantaram baixinho.'],
  fim: 'O Fuso Festivo foi extinto. A cerimônia estava marcada para as 20h.', lem: 'Festa tinha um fuso só dela. A gente envelhecia uma hora e quarenta em cada aniversário.', cmp: ['Festa às 20h', 'é às 21h40, por lei'] });

M({ id: 'gps', a: 2033, cat: 'tec', ic: '🧭', ft: '🧭', n: 'o GPS com sotaque', d: [14, 26], leg: '"Depois da mangueira", que foi cortada',
  news: 'GPS passa a falar como o povo; "é logo ali" equivale a 62 quilômetros',
  log: 'O GPS aprendeu a falar como se fala aqui: "vira onde era a padaria", "é logo ali, depois da mangueira". A mangueira já foi cortada.',
  dia: ['O GPS mandou um motorista perguntar no bar. O bar mandou perguntar ao GPS.', 'O GPS disse "vai reto toda vida". Tem gente que ainda está indo.'],
  vel: ['Até que enfim um que explica direito.'], nov: ['O GPS falou "segue o cheiro". E dava certo.'],
  fim: 'O GPS voltou a falar em metros. Muita gente passou a se perder com precisão.', lem: 'O GPS falava igual ao meu tio. Errava igual também.', cmp: ['Caminho', '"vira onde era a padaria"'] });

M({ id: 'nomes', a: 2044, cat: 'cost', ic: '👶', ft: '👶', n: 'a volta dos nomes antigos', d: [22, 36], leg: 'Genésio, 3,2 kg, e a pulseirinha',
  news: 'Osvaldo é o nome do ano nas maternidades; Enzo já é nome de avô',
  log: 'Nos berçários só dá Osvaldo, Neide, Genésio e Creusa. Os Enzos estão virando avós e acham os nomes "diferentes".',
  dia: ['Na chamada da creche: Alcides, Odete, Valdemar, Ivone. Parecia uma excursão.', 'Uma mãe gritou "Genésio, sai daí!" no parquinho. Vieram quatro.'],
  vel: ['Na minha escola tinha sete Enzos. Sinto falta deles.'], nov: ['O meu melhor amigo se chama Valdomiro. Ele tem quatro anos.'],
  fim: 'Passou a moda dos nomes antigos. O último Osvaldo do berçário foi para casa sem saber.', lem: 'Eu vi Osvaldo ser nome de velho, de bebê e de velho de novo.', cmp: ['Nome de bebê', 'Neide e Osvaldo'] });

M({ id: 'fila', a: 2034, cat: 'cost', brq: 1, ic: '🧍', ft: '🧍', n: 'a fila recreativa', d: [12, 26], leg: 'O fim da fila, segundo quem está no começo',
  news: 'Fila recreativa vira programa de domingo; no fim dela não tem nada',
  log: 'Abriram uma fila recreativa na praça. No fim dela não tem nada. Já deu confusão, porque furaram.',
  dia: ['A fila recreativa deu a volta no quarteirão e encontrou a si mesma. Está todo mundo muito satisfeito.', 'Um casal se conheceu na fila recreativa. Ele guardou o lugar dela.'],
  vel: ['Na minha frente tinha uma moça ótima. Fiquei sabendo da vida dela toda.'], nov: ['Cheguei no fim e voltei pro começo. É de graça.'],
  fim: 'Fecharam a fila recreativa. Formou-se uma fila para reclamar, e o pessoal ficou satisfeito.', lem: 'A gente pegava fila por gosto. Aos domingos, com roupa boa.', cmp: ['Domingo na praça', 'fila, por gosto'],
  faz: { ic: '🧍', t: 'Entrar na fila recreativa', s: 'No fim dela não tem nada', min: 6, r: ['Você pegou a fila. A senhora da frente contou a vida inteira e, quando chegou a vez dela, pediu para você ir na frente.', 'Na metade da fila correu o boato de que tinha acabado. Ninguém perguntou o quê. Houve lágrimas.', 'Alguém tentou furar. A fila se uniu como o país nunca se uniu.', 'Você chegou ao fim. Não tinha nada. Era exatamente o que prometeram.', 'Você guardou lugar para uma pessoa que nunca voltou. Você ainda pensa nela.', 'Deram senha. A sua era a 88. Chamaram a 87, e todo mundo aplaudiu e foi embora.'] } });

M({ id: 'carnaval', a: 2036, cat: 'cost', ic: '🎭', ft: '🎊', n: 'o carnaval reprise', d: [10, 20], leg: 'Foliões repetem até o erro',
  news: 'Carnaval ganha reprise em agosto, para quem perdeu ou não se lembra',
  log: 'Criaram o carnaval reprise, em agosto, para quem perdeu o primeiro ou não se lembra dele. Repetem tudo, até a chuva.',
  dia: ['No carnaval reprise, um casal terminou no mesmo poste de fevereiro.'], vel: ['Eu fui ver como tinha sido. Foi bom, viu.'], nov: ['A minha fantasia não coube mais na reprise.'], cs: G => G.me.age >= 12,
  sim: 'Você foi ao carnaval reprise e entendeu várias coisas que te contaram do primeiro.', nao: 'Você passou o carnaval reprise em casa, como tinha passado o outro. Consistência.',
  fim: 'Acabou o carnaval reprise. Agosto voltou a ter 94 dias.', lem: 'A gente tinha carnaval em agosto. De casaco.', cmp: ['Carnaval', 'em fevereiro, com reprise em agosto'] });

M({ id: 'junina', a: 2038, cat: 'cost', mu: 1, ic: '🌽', ft: '🌽', n: 'a festa junina mundial', d: 0, leg: 'Fila da maçã do amor em capital europeia',
  news: 'Festa junina conquista o mundo, e falta chapéu de palha em quatro continentes',
  log: 'A festa junina virou febre no planeta inteiro. Tem quadrilha em oito idiomas, e em todos eles a cobra é mentira.',
  dia: ['No noticiário, um primeiro-ministro estrangeiro apareceu de bigode de carvão.', 'A Noruega pediu ajuda: acendeu a fogueira de São João e não sabe a hora de pular.'],
  vel: ['Demorou. Eu falo da canjica desde sempre.'], nov: ['O meu amigo de outro país perguntou quem é o noivo. Eu disse que ninguém nunca sabe.'],
  lem: 'Festa junina era só daqui. O mundo passava junho sem canjica, coitado.', cmp: ['Festa junina', 'em junho, no planeta'] });

M({ id: 'saudade', a: 2039, cat: 'lei', brq: 1, ic: '💌', ft: '💌', n: 'o Atestado de Saudade', d: [14, 30], leg: 'O carimbo, um pouco molhado',
  news: 'Saudade passa a dar atestado de dois dias; médicos perguntam de quem',
  log: 'Saudade agora dá atestado de dois dias. O médico pergunta de quem é, há quanto tempo, e receita visita.',
  dia: ['No posto, a fila da saudade foi a única em que ninguém reclamou da demora.'], vel: ['A minha é crônica.'], nov: ['Tenho saudade da creche. Quantos dias dá?'],
  fim: 'Acabou o Atestado de Saudade. Os médicos concluíram que não passa em dois dias.', lem: 'Eu peguei atestado de saudade uma vez. O médico pegou também.', cmp: ['Faltar no trabalho', 'saudade (com atestado)'],
  faz: { ic: '💌', t: 'Pedir um Atestado de Saudade', s: 'Dois dias, com receita de visita', min: 10, pes: 1, h: 5, r: [p => `O médico do atestado perguntou de quem era a saudade. Você disse "${p.first}". Ele assinou sem olhar o resto.`, p => `Dois dias de Atestado de Saudade. Você apareceu na casa de ${p.first} sem avisar, e já tinha café.`, p => `Você passou os dois dias com ${p.first}. Não fizeram nada de especial. Era esse o remédio.`, p => `${p.first} abriu a porta com um Atestado de Saudade igual ao seu na mão. Vocês tinham faltado um pelo outro.`] } });

M({ id: 'medico', a: 2033, cat: 'cost', mu: 1, ic: '🩺', ft: '🩺', n: 'a letra legível dos médicos', d: [10, 22], leg: 'Tradução simultânea, até ontem necessária',
  news: 'Médicos passam a escrever com letra legível; farmacêuticos perdem o superpoder',
  log: 'Letra legível virou obrigatória para médico. O povo leu a receita pela primeira vez e viu que estava escrito "beba água" desde sempre.',
  dia: ['Na farmácia, o atendente leu uma receita de médico em voz alta, de primeira, e precisou sentar um pouco.'], vel: ['Com letra bonita eu desconfio do diagnóstico.'], nov: ['A doutora desenha melhor do que escreve. Ela me receitou um sol.'],
  fim: 'A letra dos médicos voltou ao normal. Os farmacêuticos foram vistos estalando os dedos.', lem: 'Deu pra ler receita de médico por uns anos. Era tudo "repouso". E a gente achando que era grave.', cmp: ['Receita médica', 'dá para ler ("beba água")'] });

M({ id: 'novela', a: 2032, cat: 'cost', ic: '📺', ft: '💋', n: 'a novela "Amor de Laje"', d: [28, 46], leg: 'Dona Zuleica, em sua terceira volta',
  news: 'Novela "Amor de Laje" é renovada para sempre; autor admite que perdeu o final',
  log: 'A novela "Amor de Laje" foi renovada para sempre. Dona Zuleica, que morreu no capítulo 212, volta na quinta.',
  dia: ['Em "Amor de Laje", Dona Zuleica descobriu que é a própria irmã.', e => `Em "Amor de Laje", destrocaram o bebê trocado na maternidade. Ele tem ${Math.max(3, Math.min(46, e.n))} anos e filhos.`, 'Em "Amor de Laje", o vilão pediu perdão. Ninguém acreditou, porque é a nona vez.', 'Em "Amor de Laje", revelaram quem matou o Olavo. O Olavo ficou muito surpreso.', 'Em "Amor de Laje", a laje caiu. Entram agora nos anos do porão.', 'Em "Amor de Laje", Dona Zuleica casou de novo. Levou o mesmo vestido e o mesmo padre.'],
  vel: ['Eu vi o primeiro capítulo. Eram outras pessoas, com os mesmos problemas.'], nov: ['Quem é essa? Ela não tinha morrido? Duas vezes?'],
  q: ['Acompanhar todo dia', 'Fingir que não assiste'],
  sim: 'Você acompanha "Amor de Laje" todo dia. Já mudou um jantar por causa de Dona Zuleica.', nao: 'Você diz que não assiste a "Amor de Laje". Sabe o nome de todo mundo, mas não assiste.',
  fim: e => `Acabou "Amor de Laje", depois de ${e.n} anos. No último capítulo, Dona Zuleica apagou a luz, foi dormir, e o país ficou olhando para a tela preta.`, lem: 'Eu acompanhei "Amor de Laje" até o fim. Dona Zuleica foi praticamente da família.',
  man: ['Dona Zuleica desperta do coma e pergunta quem ganhou o bolão', '"Amor de Laje" explica o gêmeo mau: era trigêmeo', 'Atriz de "Amor de Laje" se aposenta; personagem segue sem ela'], ad: 'RESUMO de "Amor de Laje" para quem perdeu os últimos dez anos. Apostila em três volumes.', cmp: ['Novela das nove', (G, e) => e ? `"Amor de Laje", capítulo ${B.num((G.year - e.y0) * 302 + 41)}` : 'não acaba'] });

M({ id: 'locad', a: 2036, cat: 'cost', mu: 1, brq: 1, ic: '📼', ft: '📼', n: 'a volta da locadora', d: [10, 22], leg: 'A sobrancelha do atendente',
  news: 'Locadora volta com sucesso: três filmes por semana e o julgamento do atendente',
  log: 'Cansado de escolher entre quarenta mil filmes, o povo trouxe a locadora de volta. É uma prateleira por semana e um atendente que levanta a sobrancelha.',
  dia: ['O atendente da locadora disse "esse?" para uma família de seis. Eles levaram outro.'], vel: ['Eu ainda rebobino, por educação.'], nov: ['O moço falou "esse?", e eu troquei.'],
  fim: 'Fechou a última locadora. O atendente apagou a luz, olhou a prateleira e disse: "Eu avisei sobre aquele".', lem: 'O atendente da locadora sabia mais de mim do que a minha família. E discordava de tudo.', cmp: ['Escolher um filme', 'três opções e um atendente que julga'],
  faz: { ic: '📼', t: 'Alugar um filme na locadora', s: 'O atendente vai opinar', min: 7, c: 14, r: ['Você pegou a comédia. O atendente disse "é, tem dia que pede". Você ainda pensa nisso.', 'Você pegou o filme de três horas em preto e branco. O atendente te deu a mão. Você dormiu em nove minutos.', 'O atendente escondeu o filme que você queria e disse que tinha saído. Fez bem.', 'Você devolveu com um dia de atraso. A multa foi ouvir o final de outro filme.', 'Você perguntou se era bom. Ele disse "depende da pessoa", olhou para você, e aquilo foi uma resposta.'] } });

M({ id: 'chapeu', a: 2045, cat: 'cost', brq: 1, ic: '☂️', ft: '☂️', n: 'a Revoada dos Guarda-Chuvas', d: [10, 20], leg: 'Quarenta milhões, quase todos pretos',
  news: 'Galpão devolve 40 milhões de guarda-chuvas perdidos; ninguém reconhece o seu',
  log: 'Acharam um galpão com 40 milhões de guarda-chuvas esquecidos. A devolução virou uma festa anual, a Revoada: cada pessoa leva um que não é seu.',
  dia: ['Na Revoada dos Guarda-Chuvas, uma senhora achou o dela. Tinha perdido fazia trinta e um anos. Choveu na hora.'], vel: ['Eu não quero guarda-chuva. Eu quero o meu, o xadrez.'], nov: ['Peguei um que já veio com um papel de bala do tempo da minha bisavó.'],
  fim: 'Acabou a Revoada. Os guarda-chuvas sumiram todos de novo, na primeira chuva.', lem: 'Uma vez por ano, devolviam os guarda-chuvas. Eu nunca levei o mesmo, e nunca levei o meu.', cmp: ['Guarda-chuva esquecido', 'volta na Revoada'],
  faz: { ic: '☂️', t: 'Ir à Revoada dos Guarda-Chuvas', s: 'Levar um que não é seu', min: 6, r: ['Você saiu com um guarda-chuva de oncinha. Ele abre sozinho em elevador.', 'Você achou um igualzinho ao que perdeu. Uma moça disse que era dela. Vocês fizeram meio a meio: ela ficou com os dias ímpares.', 'Tinha um bilhete dentro do cabo: "Se achou, é seu. Tá quebrado de um lado." Estava.', 'Você devolveu três que estavam na sua casa e não eram seus. Bateram palma.', 'Escolheu o seu pelo cabo de madeira. Perdeu no ônibus, na volta.'] } });

M({ id: 'tradut', a: 2035, cat: 'tec', mu: 1, ic: '🌐', ft: '🌐', n: 'o tradutor de ouvido', d: [10, 22], c: 700, leg: 'Travou em "pois é" às 14h32',
  news: 'Tradutor de ouvido entende todas as línguas, mas trava em "pois é"',
  log: 'O tradutor de ouvido ficou perfeito em todas as línguas. Só trava em "pois é", e traduz "vamos marcar" como "adeus".',
  dia: ['Um tradutor de ouvido ouviu "então tá" e pediu mais contexto.', 'Um turista entendeu "só um cafezinho" ao pé da letra e foi embora em cinco minutos. A casa ficou ofendida.'],
  vel: ['Falei de joelho com um japonês por uma hora. Grande pessoa.'], nov: ['Usei na aula de matemática. Ele disse que essa língua ele não faz.'],
  sim: 'Você testou o tradutor com um turista. Ele disse "obrigado pela informação", você disse "imagina", e o aparelho esquentou.', nao: 'Você continua falando português mais alto e apontando. Resolveu 100% dos casos até hoje.',
  fim: 'O tradutor de ouvido saiu de linha: tinha começado a traduzir o que a pessoa queria dizer.', lem: 'A gente entendia qualquer estrangeiro. Era a família que o aparelho não dava conta.', cmp: ['Falar com estrangeiro', 'tradutor no ouvido (trava em "pois é")'] });

M({ id: 'bone', a: 2032, cat: 'cost', mu: 1, ic: '🧢', ft: '🌻', n: 'o boné solar', d: [8, 16], c: 130, leg: 'Usuários, por volta das 15h',
  news: 'Boné solar carrega o celular na cabeça; no ponto de ônibus, todos viram para o mesmo lado',
  log: 'O boné solar virou febre, porque carrega o celular enquanto a pessoa anda. No ponto de ônibus, todo mundo fica virado para o mesmo lado, feito girassol.',
  dia: ['Passou uma nuvem, e metade dos bonés solares da rua ficou com 3%.'], vel: ['Eu fico no sol por gosto. Agora dizem que é carga rápida.'], nov: ['Tô com 4%. Preciso ir lá fora.'],
  sim: 'Você comprou o boné solar. Seu celular vive em 100% e a sua nuca, em 180 graus.', nao: 'Você continua brigando por tomada, como as gerações anteriores.',
  fim: 'O boné solar saiu de moda. A moda agora é ficar na sombra, com 12%.', lem: 'A gente carregava o celular na cabeça. Ficava todo mundo virado pro sol, igual lagartixa. Era bonito.', cmp: ['Moda de rua', 'boné solar, todos virados para o sol'] });

M({ id: 'ruga', a: 2045, cat: 'cost', mu: 1, ic: '👵', ft: '👵', n: 'a moda da ruga', d: [8, 18], leg: 'Tendência: pé de galinha natural',
  news: 'Ruga entra na moda; jovens fazem curso para franzir a testa',
  log: 'Ruga virou o auge da moda. Tem jovem pagando curso para franzir a testa, e avó dando consultoria.',
  dia: ['Um rapaz de vinte anos foi flagrado com pé de galinha falso. Pediu desculpa à comunidade.'], vel: ['Me pararam na rua pra perguntar quem fez. Foi o cheque especial.'], nov: ['Eu quero uma igual a essa, do lado do olho, de quem ri.'],
  fim: 'A ruga saiu de moda, mas a essa altura cada um já tinha as suas.', lem: 'Quando eu tive ruga, ruga estava na moda. Foi a única vez que acertei a época.', cmp: ['Beleza', 'ruga de quem ri'] });

M({ id: 'louca', a: 2033, cat: 'esp', mu: 1, ic: '🎮', ft: '🍽️', n: 'o jogo de lavar louça', d: [5, 12], leg: 'A temida fase da forma de lasanha',
  news: 'Jogo de lavar louça bate recorde de vendas; pais do mundo inteiro não comentam',
  log: 'O jogo do ano é de lavar louça. Tem gente que passa a noite esfregando panela de mentira, com a de verdade na pia.',
  dia: ['Final do campeonato de lavar louça lotou um estádio. Na saída, ficaram os copos no chão.'], vel: ['Tenho um desses em tamanho real, na cozinha. Quer jogar?'], nov: ['Cheguei na fase da forma de lasanha.'],
  q: ['Jogar uma partida', 'Lavar a de verdade'],
  sim: 'Você passou da fase do liquidificador. Tem três dias que não sobra prato limpo na sua casa.', nao: 'Você lavou a louça de verdade. Não apareceu pontuação nenhuma.',
  fim: 'O jogo de lavar louça cansou. Lançaram o segundo, de estender roupa, e aí foi demais.', lem: 'A gente pagava pra lavar louça de mentira. Eu cheguei no nível 40.', cmp: ['Videogame', 'lavar a louça'] });

M({ id: 'portao', a: 2036, cat: 'cost', ic: '👋', ft: '🚪', n: 'o banquinho da despedida', d: [18, 34], leg: '"Bom, então é isso", há 50 minutos',
  news: 'Portão novo já vem com banquinho para a conversa depois do "bom, vou indo"',
  log: 'Os portões das casas novas vêm com um banquinho, para a conversa que começa depois do "bom, então é isso, vou indo".',
  dia: ['Um "bom, vou indo" da vizinha começou às seis, no banquinho do portão, e terminou com janta.'], vel: ['Tudo que eu sei nesta vida eu soube no portão.'], nov: ['A gente já deu tchau quatro vezes.'],
  q: ['Instalar o banquinho', 'Despedir em pé'],
  sim: 'Você instalou o banquinho no portão. A última visita ainda está sentada nele.', nao: 'Você se despede em pé no portão, trocando a perna de apoio, como manda a tradição.',
  fim: 'Tiraram o banquinho dos portões novos. A conversa continua, em pé, com um "nossa, olha a hora" de vinte em vinte minutos.', lem: 'O portão tinha um banquinho. Eu fiz as melhores amizades da minha vida indo embora.', cmp: ['Ir embora da visita', '"bom, vou indo" (uma hora, sentado)'] });

M({ id: 'fofoca', a: 2037, cat: 'lei', ic: '🤫', ft: '🗞️', n: 'a fofoca com fonte', d: [8, 16], leg: 'Vizinhas trocam documentos no portão',
  news: 'Fofoca terá que citar fonte; "me disseram" deixa de ser aceito',
  log: 'Passou a valer: fofoca, só com fonte. No portão, as vizinhas trocam documentos.',
  dia: ['Uma fofoca do bairro voltou para revisão. Faltava a data.', 'A vizinha citou como fonte "a parede do quarto". Foi aceito.'], vel: ['A minha fonte é a janela.'], nov: ['A professora disse que "tá todo mundo falando" é fonte secundária.'],
  q: ['Citar a fonte', 'Proteger a fonte'],
  sim: 'Você contou uma fofoca ótima, com fonte, data e nota de rodapé. Perdeu um pouco da graça e uma amizade.', nao: 'Você protegeu a sua fonte. Ela te ligou para agradecer e contou mais duas.',
  fim: 'Caiu a exigência de fonte na fofoca. As vizinhas comemoraram com uma que não dá para contar aqui.', lem: 'A fofoca vinha com bibliografia. Eu fui muito citad{o}.', cmp: ['Fofoca', 'com fonte e nota de rodapé'] });

M({ id: 'mesa', a: 2035, cat: 'lei', ic: '🍟', ft: '🍟', n: 'a nova mesa das crianças', d: [14, 28], leg: 'Um advogado, disputando a batata',
  news: 'Mesa das crianças passa a aceitar até 40 anos; na dos adultos sobram dois tios e um silêncio',
  log: 'Mudou a regra do almoço de família: a mesa das crianças agora vai até os 40 anos. Na dos adultos ficaram dois tios e um assunto de encanamento.',
  dia: ['No almoço de domingo, a mesa das crianças pediu mais uma cadeira, reforçada.'], vel: ['Pedi transferência. Lá tem batata frita.'], nov: ['Tem gente de barba na nossa mesa.'], cs: G => G.me.age >= 13 && G.me.age <= 40,
  q: ['Sentar com as crianças', 'Ficar com os adultos'],
  sim: 'Você sentou na mesa das crianças. Comeu melhor, riu mais e saiu com uma tatuagem de chiclete.', nao: 'Você ficou na mesa dos adultos. Falaram de colesterol por duas horas, e você tinha opinião.',
  fim: 'A mesa das crianças voltou a ser só das crianças. Teve despedida, e um senhor de 39 anos chorou.', lem: 'Eu sentei na mesa das crianças até os 40. Quando saí, ninguém me explicou o resto.', cmp: ['Mesa das crianças', 'até os 40 anos'] });

// ---------- mais para a frente ----------
M({ id: 'giria', a: 2050, cat: 'cost', mu: 1, ic: '💬', ft: '💬', n: 'a gíria de uma letra só', d: [8, 15], leg: 'Trecho de uma entrevista de duas horas',
  news: 'Jovens reduzem o idioma a "ó"; linguistas já contaram 64 significados',
  log: 'Os jovens passaram a falar só "ó". Muda o tom, e quer dizer bom, ruim, tchau e me passa o sal.',
  dia: ['Um pedido de casamento foi feito em "ó". A resposta também foi "ó", e choraram muito.', 'Um professor corrigiu 40 redações em que só estava escrito "ó". Deu notas diferentes.'],
  vel: ['Me disseram "ó". Eu disse "ó". Foi a melhor conversa que tive este ano.'], nov: ['Ó.'],
  q: ['Aprender a falar "ó"', 'Usar as palavras inteiras'],
  sim: 'Você disse "ó" para um adolescente. Ele parou, pensou, e disse que o seu sotaque é bom.', nao: 'Você continua usando frases inteiras. Os jovens escutam com o respeito que se tem por um museu.',
  fim: 'Os jovens voltaram a falar palavras inteiras. Os pais tinham acabado de ficar fluentes em "ó".', lem: 'A gente resolvia tudo com "ó". Eu tenho cartas de amor de uma linha.', cmp: ['Gíria', '"ó"'] });

M({ id: 'balada', a: 2052, cat: 'cost', mu: 1, ic: '🪩', ft: '🪩', n: 'a balada que acaba às nove', d: [12, 24], leg: 'Pista cheia, às 19h15',
  news: 'Balada dos jovens passa a terminar às 21h; avós chegam depois e tomam conta',
  log: 'A balada dos jovens agora termina às nove da noite. Depois das dez a pista é dos avós, que não têm hora para voltar.',
  dia: ['Às seis da manhã, na padaria, tinha uma mesa de avós voltando da balada, com a maquiagem borrada, pedindo pão na chapa.'], vel: ['Cheguei às três da manhã. Ninguém me esperou acordado. Achei falta de carinho.'], nov: ['Nove horas é tarde. Eu já tinha bocejado duas vezes.'],
  fim: 'A balada voltou a começar à meia-noite. Os avós lamentaram a concorrência.', lem: 'Na minha juventude a balada acabava cedo. Na velhice, não.', cmp: ['Balada', 'acaba às 21h (a dos jovens)'] });

M({ id: 'prefer', a: 2052, cat: 'lei', mu: 1, ic: '💎', ft: '💎', n: 'a fila Preferencial Diamante', d: 0, leg: 'Revolta dos sexagenários, barrados na Prata',
  news: 'Com tanta gente acima dos 80, fila preferencial ganha Prata, Ouro e Diamante',
  log: 'A fila preferencial ficou maior que a comum. Dividiram em Prata, para 70 anos, Ouro, 85, e Diamante, 100. O pessoal de 65 voltou a ser jovem e está revoltado.',
  dia: ['Na fila Diamante do banco, uma senhora de 103 deixou passar na frente um senhor de 107. "Idade é idade."'], vel: ['Falta pouco pro meu Ouro. Tô me cuidando.'], nov: ['Na fila comum só tinha eu e um entregador.'],
  lem: 'Eu peguei a fila Diamante uma vez, de penetra. O papo é muito melhor.', cmp: ['Fila preferencial', 'Prata, Ouro e Diamante'] });

M({ id: 'broca', a: 2040, cat: 'cost', ic: '🦷', ft: '🐦', n: 'a broca com canto de sabiá', d: [8, 16], leg: 'Este, segundo a polícia, é inocente',
  news: 'Dentistas trocam barulho da broca por canto de sabiá; país passa a ter medo de sabiá',
  log: 'Os dentistas trocaram o barulho da broca por canto de sabiá. A cadeira continua a mesma. Agora o povo tem medo de sabiá.',
  dia: ['Um sabiá pousou na praça e cantou. Três pessoas lembraram do dentista e seguraram o queixo.'], vel: ['Eu gostava de sabiá.'], nov: ['A professora pôs som de floresta pra gente relaxar. A turma inteira chorou.'],
  fim: 'A broca voltou a fazer barulho de broca. Os sabiás foram inocentados.', lem: 'Eu fiz dois canais ouvindo sabiá. Nunca mais fui a um parque.', cmp: ['Barulho do dentista', 'canto de sabiá (pavor)'] });

M({ id: 'cabine', a: 2047, cat: 'rua', mu: 1, brq: 1, ic: '🤫', ft: '📞', n: 'a cabine de ficar quieto', d: [16, 30], leg: 'Ocupada, desde as 14h',
  news: 'Cabines voltam às calçadas, sem telefone: servem para ficar quieto dez minutos',
  log: 'As cabines telefônicas voltaram às calçadas, sem telefone. A pessoa entra, fecha a porta e fica quieta dez minutos. Tem fila, e a fila faz barulho.',
  dia: ['Um casal entrou junto na cabine de ficar quieto. Saíram de mãos dadas, sem ter dito nada.'], vel: ['No meu tempo eu tinha o banheiro.'], nov: ['Tinha um telefone dentro? Preso? Coitado.'],
  fim: 'Tiraram as cabines de ficar quieto. O banheiro voltou a ficar ocupado.', lem: 'Tinha uma cabine na rua só pra ficar em silêncio. Dez minutos. Eu resolvi a minha vida ali dentro.', cmp: ['Dez minutos de paz', 'na cabine, com fila'],
  faz: { ic: '🤫', t: 'Entrar na cabine de ficar quieto', s: 'Dez minutos, porta fechada', min: 8, h: 4, r: ['Dez minutos. Você passou três pensando na lista do mercado e sete sem pensar em nada. Foram os sete.', 'Você entrou, fechou a porta e riu sozinh{o} de uma coisa antiga.', 'Você ficou quiet{o}. Lá fora, uma pessoa colou a mão no vidro e perguntou quanto tempo faltava. Faltavam nove minutos.', 'Alguém deixou um bilhete dentro da cabine: "Respira. Deixei uma bala." A bala era de hortelã.', 'Você entrou para ficar quiet{o} e lembrou de um nome que tentava lembrar havia meses.'] } });

M({ id: 'renova', a: 2050, cat: 'lei', mu: 1, brq: 1, ic: '💍', ft: '💍', n: 'o casamento renovável', d: [20, 36], leg: 'Ambos passaram no exame de vista',
  news: 'Casamento passa a ter renovação a cada cinco anos, com foto nova e exame de vista',
  log: 'O casamento agora se renova a cada cinco anos, feito carteira de motorista: foto nova, exame de vista e um "vamos, né?".',
  dia: ['No cartório, um casal esqueceu de renovar e passou o fim de semana namorando. Dizem que foi ótimo.'], vel: ['O meu é do antigo. Vitalício, sem garantia.'], nov: ['Os pais do meu amigo renovaram. Teve bolo e prova de baliza.'],
  fim: 'O casamento voltou a valer para sempre, sem renovação. Muita gente foi renovar mesmo assim, por causa do bolo.', lem: 'Casamento vencia. A gente ia lá, tirava foto e dizia "vamos, né?".', cmp: ['Casamento', 'renova a cada cinco anos, com exame de vista'],
  faz: { ic: '💍', t: 'Renovar o casamento', s: 'Foto nova, exame de vista e um "vamos, né?"', min: 18, c: 210, par: 1, h: 6, cada: 5, r: [p => `No exame de vista, pediram para você ler a última linha. Você leu ${B.gp(p, 'o rosto dele', 'o rosto dela')}. Valeu.`, p => `${p.first} disse "vamos, né?". Você disse "vamos". A atendente carimbou. Tem cinco anos aí.`, p => `A foto da renovação saiu com ${B.G.me.g === 'f' && p.g === 'f' ? 'as duas' : 'os dois'} de olho fechado. ${p.first} não deixou tirar outra.`, p => `Perguntaram se havia alguma reclamação do período. ${p.first} abriu uma pasta. Depois riu e fechou.`] } });

M({ id: 'hotel', a: 2056, cat: 'cost', mu: 1, brq: 1, ic: '🏨', ft: '🏨', n: 'o Hotel 2026', d: [16, 32], leg: 'O quarto temático "Só mais um episódio"',
  news: 'Hotel 2026 abre com fila: hóspede segura o celular com a mão e espera o entregador no portão',
  log: 'Abriu o Hotel 2026, para quem quer viver como antigamente. O hóspede segura o celular com a mão, esquece a senha e espera o entregador no portão.',
  dia: ['No Hotel 2026, um hóspede passou o domingo escolhendo um filme. Saiu renovado.'], vel: ['Fui e pedi pra trocar de quarto. Era igualzinho à minha casa.'], nov: ['Tinha um fio que ia do telefone até a parede. O telefone morava preso!'],
  fim: 'Fechou o Hotel 2026. No lugar, vão abrir o Hotel 2056, com tudo que sobrou da reforma.', lem: 'Fizeram um hotel da época em que nasci. Cobravam caro pelo que eu fazia de graça.', cmp: ['Férias de quem tem saudade', 'Hotel 2026, diária completa'],
  faz: { ic: '🏨', t: 'Passar o fim de semana no Hotel 2026', s: 'Viver como antigamente', min: 8, c: 1300, h: 5, r: ['O quarto tinha uma gaveta de fios. Você ficou meia hora procurando um que servisse. Nenhum servia. Perfeito.', 'O café da manhã era pão na chapa em frente a uma tela, sem olhar para ninguém. Você reparou que tinha gente bonita na mesa do lado.', 'O garçom perguntou "débito ou crédito?" com um sotaque de época impecável.', 'Às 23h, o hotel mandava um "oi, sumido, tá acordado?" para todos os quartos. Teve gente que respondeu.', 'Você passou uma hora na atração "Reunião que podia ser um e-mail". O ator que fazia o chefe era muito bom.'] } });

M({ id: 'fio', a: 2060, cat: 'cost', mu: 1, brq: 1, ic: '🔌', ft: '🔌', n: 'o Museu do Fio', d: 0, leg: 'Fone embolado, autor desconhecido',
  news: 'Museu do Fio abre as portas; fone embolado emociona visitantes',
  log: 'Abriu o Museu do Fio. Na sala principal tem um fone embolado de verdade, e cada visitante ganha uma cadeira e uma ficha para tentar.',
  dia: ['Um senhor desembolou o fone do Museu do Fio. Tiveram que embolar de novo, com um especialista.', 'Uma excursão da escola parou uma hora na frente de um telefone de disco, no Museu do Fio. Ninguém sabia por onde começar.', 'Sumiu uma extensão do Museu do Fio. Acharam na copa dos funcionários, ligada na cafeteira.', 'O Museu do Fio abriu uma ala só de carregador que parece que serve e não serve.'], vel: ['Reconheci um carregador ali. Tenho certeza de que era meu.'], nov: ['Quer dizer que as coisas moravam ligadas na parede?'],
  lem: 'Na minha casa tinha uma gaveta só de fio. A gente não sabia de quê e não jogava fora.', cmp: ['Gaveta dos fios', 'está no museu'],
  faz: { ic: '🔌', t: 'Visitar o Museu do Fio', s: 'Três minutos com o fone embolado', min: 6, c: 45, r: ['Você quase desembolou o fone. No último segundo, ele se embolou sozinho, na frente de todo mundo.', 'Na sala dos carregadores, um guia perguntou se alguém sabia de que era aquele. Ninguém nunca soube.', 'Tinha uma tomada de três pinos atrás do vidro, com uma vela do lado.', 'Uma criança perguntou para que servia a extensão. Você explicou. Ela pediu desculpa em nome dos dois.', 'O áudio do museu era o barulho de alguém tropeçando num fio. Você se emocionou.'] } });

M({ id: 'lua', a: 2064, cat: 'rua', mu: 1, brq: 1, ic: '🌕', ft: '🌕', n: 'a excursão da paróquia à Lua', d: 0, leg: 'Vista da poltrona 14, janela',
  news: 'Paróquia organiza excursão à Lua; motorista avisa que não tem autorização para parar',
  log: 'A paróquia abriu inscrição para a excursão à Lua. É bate-volta: vai, dá uma volta em torno dela e vem. O motorista avisou que lá não pode parar.',
  dia: ['O ônibus da excursão à Lua voltou com um passageiro a mais. Contaram de novo. Era a dona Cida, que tinha trocado de lugar.'], vel: ['Fui à Lua. Tem menos coisa do que diziam, e o lanche era uma maçã.'], nov: ['A minha turma foi à Lua, e o ônibus voltou porque esqueceram a autorização de um.'],
  lem: (e, G) => (G.fu && G.fu.lua ? 'Eu vi a Lua da janela de um ônibus. A maçã estava boa.' : 'Teve excursão pra Lua. Eu guardei o folheto na gaveta e fiquei com o folheto.'), cmp: ['Excursão da paróquia', 'a Lua (sem descer)'],
  faz: { ic: '🌕', t: 'Ir à Lua com a paróquia', s: 'Uma vez na vida. Não desce.', min: 10, c: 5800, h: 12, uma: 'lua', r: ['Quando a Lua encheu a janela, o ônibus inteiro ficou quieto. Aí alguém disse "é aquilo ali?", e todo mundo riu, e depois ninguém falou mais nada por meia hora.', 'O padre pediu para rezarem na volta. Do lado de fora, a Terra cabia no vidro embaçado. Você desenhou um coração em volta dela com o dedo.'] } });

M({ id: 'buzina', a: 2070, cat: 'rua', mu: 1, brq: 1, ic: '📯', ft: '🚙', n: 'o parque do engarrafamento', d: [18, 40], leg: 'Fila de duas horas para entrar na fila',
  news: 'Parque do Engarrafamento abre para quem tem saudade de buzinar com motivo',
  log: 'Abriu o Parque do Engarrafamento: a pessoa fica duas horas parada, buzina e reclama com segurança. Sai leve.',
  dia: ['No Parque do Engarrafamento, contrataram um ator para vender amendoim entre os carros. Já é o mais querido da equipe.'], vel: ['Abri a janela, fechei a cara e rejuvenesci.'], nov: ['Vocês iam pro trabalho assim? E voltavam?'],
  fim: 'Fechou o Parque do Engarrafamento. Na saída, deu um engarrafamento.', lem: 'Tinha um parque de ficar parado no trânsito. O ingresso era caro, e valia.', cmp: ['Vontade de buzinar', 'tem até parque pra isso'],
  faz: { ic: '📯', t: 'Passear no Parque do Engarrafamento', s: 'Duas horas parado, com buzina', min: 7, c: 160, r: ['Você buzinou para um ator que fazia de conta que não viu. Era exatamente como contavam.', 'Compraram amendoim pela janela. Ninguém lembrava de já ter sido tão feliz numa terça.', 'Um carro andou três metros, e o parque inteiro comemorou.', 'Você escolheu o pacote "Sexta, 18h, com chuva". Saiu de alma lavada e coluna travada.'] } });

M({ id: 'trisavo', a: 2092, cat: 'cost', ic: '👵', ft: '👵', n: 'o Dia da Trisavó', d: 0, leg: 'Mesa principal: idade somada, 611 anos',
  news: 'Comércio cria o Dia da Trisavó; pano de prato lidera as vendas pelo terceiro século',
  log: 'Tem tanta gente passando dos cem que criaram o Dia da Trisavó. No almoço, uma mesa inteira é só de quem nasceu em outro século.',
  dia: ['No Dia da Trisavó, cinco gerações tentaram escolher uma pizza. Pediram pão.'], vel: ['Ganhei onze panos de prato. Nenhum é de usar.'], nov: ['A minha trisavó corre mais do que eu. Ela diz que é atraso acumulado.'],
  lem: 'No meu almoço de família cabiam cinco gerações. Só não cabia a sobremesa.', cmp: ['Domingo de maio', 'Dia das Mães, das Avós, das Bisas e das Trisas'] });

M({ id: 'violao', a: 2090, cat: 'cost', mu: 1, ic: '🎸', ft: '🎸', n: 'o tocador de violão credenciado', d: [16, 34], leg: 'Os três acordes, em exposição',
  news: 'Roda de violão passa a exigir credencial; exame cobra os mesmos três acordes',
  log: 'Tocar violão em roda agora exige credencial. O exame é em volta de uma fogueira, com três acordes e uma pessoa pedindo "aquela".',
  dia: ['Numa roda, alguém pediu "toca aquela", e o tocador credenciado perguntou qual. Perdeu a credencial.'], vel: ['Eu toco há sessenta anos os mesmos três. Fui dispensad{o} da prova.'], nov: ['Todo mundo sabe "aquela" e ninguém sabe o nome.'],
  fim: 'Caiu a credencial do violão. Voltou a tocar quem trouxe.', lem: 'Precisava de credencial pra tocar em roda. Eu tocava escondid{o}, no banheiro da festa.', cmp: ['Tocar violão na roda', 'só com credencial'] });
M({ id: 'demora', a: 2084, cat: 'com', mu: 1, ic: '🐌', ft: '🍲', n: 'o restaurante demorado', d: [16, 34], brq: 1, leg: 'O prato, previsto para o fim da tarde',
  news: 'Restaurante Demorado faz sucesso: prato leva três horas e o garçom puxa uma cadeira',
  log: 'Abriu um restaurante em que o prato demora a tarde toda, e é de propósito. O garçom puxa uma cadeira, e a mesa do lado vira conhecida.',
  dia: ['No Restaurante Demorado, serviram uma mesa em vinte minutos por engano. O cliente pediu para falar com o gerente.'], vel: ['Três horas de almoço era domingo na casa da minha mãe.'], nov: ['A comida demorou tanto que eu fiquei com fome de verdade. É diferente.'],
  fim: 'Fechou o Restaurante Demorado. O aviso está sendo impresso com calma.', lem: 'A gente pagava pra esperar a comida. Eu fiz três amigos e nunca lembro do que comi.', cmp: ['Almoço fora', 'demora três horas, de propósito'],
  faz: { ic: '🐌', t: 'Almoçar no Restaurante Demorado', s: 'Reserve a tarde', min: 6, c: 140, h: 4, r: ['Na primeira hora você olhou o relógio. Na segunda, a janela. Na terceira, as pessoas. Aí chegou a comida.', 'O garçom sentou, contou do irmão, chorou um pouco e perguntou o ponto da carne.', 'A mesa do lado emprestou um baralho. Vocês juntaram as mesas antes do prato chegar.', 'A sopa chegou às 16h40, quente. O salão inteiro fez "ahhh".'] } });
M({ id: 'poeira', a: 2100, cat: 'casa', mu: 1, ic: '🧹', ft: '🧹', n: 'a poeira de estimação', d: [10, 24], leg: 'Tufo de três meses, com nome',
  news: 'Casas limpas demais adotam poeira de estimação; veterinários não sabem o que dizer',
  log: 'As casas ficaram limpas demais, e lançaram a poeira de estimação: um tufo que mora embaixo da cama e foge quando a porta abre.',
  dia: ['A poeira da vizinha fugiu pelo corredor. O prédio inteiro ajudou, com pá e delicadeza.'], vel: ['Passei a vida varrendo isso. Hoje eu dou nome.'], nov: ['A nossa se chama Neblina. Ela cresceu.'],
  sim: 'Você adotou um tufo e chamou de Neblina. De noite, ela atravessa a sala bem devagar.', nao: 'Na sua casa a poeira continua entrando sem convite, como sempre foi.',
  fim: 'Passou a moda da poeira de estimação. Muitas foram soltas na estante, onde vivem bem.', lem: 'Eu tive um tufo de poeira chamado Neblina. O robô nunca soube.', cmp: ['Embaixo da cama', 'a poeira, com nome e tudo'] });
M({ id: 'papel', a: 2078, cat: 'zap', mu: 1, brq: 1, ic: '✉️', ft: '✉️', n: 'a volta da carta', d: [16, 34], leg: 'Selo novo, cola antiga',
  news: 'Carta de papel volta à moda, e o país redescobre a própria letra',
  log: 'A carta de papel voltou. Demora quatro dias, vem com a letra da pessoa, e não dá para saber se foi lida.',
  dia: ['Chegou carta para uma vizinha, e a rua passou o dia curiosa. Ela só abriu de noite.'], vel: ['Eu tinha esquecido que a minha letra é igual à da minha mãe.'], nov: ['Eu escrevi, dobrei e agora é só esperar? E se eu mudar de ideia?'],
  fim: 'As cartas saíram de moda de novo. Ficaram as que cada um guardou.', lem: 'Tenho uma caixa de cartas. Ninguém mais sabe ler cursiva, então são só minhas.', cmp: ['Mensagem importante', 'por carta, quatro dias depois'],
  faz: { ic: '✉️', t: 'Escrever uma carta', s: 'À mão, para alguém de quem você gosta', min: 8, pes: 1, c: 6, h: 4, r: [p => `Você escreveu três páginas para ${p.first}. A mão doeu na segunda. A resposta chegou nove dias depois, com quatro.`, p => `Você rasgou a carta duas vezes e mandou a terceira. ${p.first} disse que leu em pé, no portão mesmo.`, p => `Você não sabia como terminar a carta para ${p.first} e terminou com o tempo que estava fazendo. ${B.gp(p, 'Ele', 'Ela')} guardou.`, p => `${p.first} respondeu à sua carta corrigindo um acento. Embaixo, escreveu "saudade", com a letra tremida.`] } });
Object.assign(ANTES, { 'Almoço fora': 'com pressa e o celular na mesa', 'Embaixo da cama': 'poeira e uma meia', 'Mensagem importante': '"oi", e depois nada' });
const POR = {}; BANCO.forEach(c => { POR[c.id] = c; });
FU.BANCO = BANCO; FU.ANTES = ANTES; FU.POR = POR;

// ======================================================================
// ESTADO: G.fu
// l: [[id, ano em que chegou, ano em que acaba (0 = ficou), sua posição (1 entrou, -1 resistiu), ano da posição, é volta?], …]
// nx: ano da próxima · y: último ano processado · m: fama (moderna +, raiz -) · cp: [[ano, inflação], …] · tg: [[ano, vai-e-vem], …]
// ======================================================================
const Y0 = 2026;
const NOVO = () => ({ v: 1, l: [], nx: 2032 + B.rand(0, 1), y: Y0, m: 0, cp: [[Y0, 1]], tg: [] });
const st = (G = B.G) => {
  if (!G) return null;
  if (!G.fu || typeof G.fu !== 'object' || !Array.isArray(G.fu.l)) { G.fu = NOVO(); anda(G); if (G.year > 2033 && G.me && G.me.age > 9) G.fu.bf = 1; }
  return G.fu;
};
FU.st = st;
const oo = p => (p && p.g === 'f' ? 'a' : 'o');
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const plu = c => /^(os|as) /.test(c.n);
const de = n => n.replace(/^(os|as|o|a) /, (m0, a) => 'd' + a + ' ');
const nomeDe = c => cap(c.n.replace(/^(os|as|o|a) /, ''));
const lista = a => (a.length > 1 ? a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1] : a[0] || '');
const cod = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; };
const rngDe = s => { let a = cod(s); return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// uma mudança "aberta": { id, y0, yf, s, ys, r, c, n, viva }
const abre = (a, ano) => { const c = POR[a[0]]; return c ? { id: a[0], y0: a[1], yf: a[2] || 0, s: a[3] || 0, ys: a[4] || 0, r: a[5] || 0, c, n: Math.max(1, ano - a[1]), viva: a[1] <= ano && (!a[2] || ano < a[2]), a } : null; };
const todas = (G, ano = G.year) => (st(G).l || []).map(a => abre(a, ano)).filter(Boolean);
const vivas = (G, ano = G.year) => todas(G, ano).filter(e => e.viva);
const viva = (G, id, ano) => vivas(G, ano).find(e => e.id === id) || null;
const mortas = (G, ano = G.year) => { const L = todas(G, ano), v = new Set(L.filter(e => e.viva).map(e => e.id)); return L.filter(e => e.yf && ano >= e.yf && !e.r && !v.has(e.id)); };
FU.viva = (id, G = B.G) => !!(G && viva(G, id));
FU.vivas = vivas; FU.todas = todas;
const T = (v, e, G, p) => { let s = typeof v === 'function' ? v(e, G) : v; return String(s == null ? '' : s).replace(/\{o\}/g, oo(p || G.me)).replace(/\{n\}/g, e ? e.n : '').replace(/\{mrb\}/g, () => ((st(G).l.find(a => a[0] === 'robo') || [0, G.year - 20])[1] + 1)); };
const noBR = G => (G.country || 'BR') === 'BR';
const rei = G => { try { return !!(G.royal && !G.royal.exile && B.sys.home && B.sys.home.where(G) === 'palacio') || G.country === 'BO'; } catch (e) { return false; } };
const fora = G => !!(G.prison || (G.space && G.space.away));
// a mudança acontece onde você está?
const aqui = (G, c) => !!c.mu || (noBR(G) && !rei(G));

// ---------- vai e vem: o que a ciência muda de ideia ----------
const GIRO = {
  ovo: { k: 'O ovo', v: n => (n % 2 ? 'faz mal' : 'faz bem'), news: n => (n % 2 ? ['Ovo volta a fazer mal, dizem os mesmos cientistas', 'Estudo novo: ovo faz mal; estudo velho pede para ser ouvido'] : ['Ovo volta a fazer bem; cientistas pedem desculpa ao ovo', 'Ovo faz bem de novo, e o colesterol se diz perseguido']) },
  plu: { k: 'Plutão', v: n => (n % 2 ? 'planeta' : 'não é planeta'), news: n => (n % 2 ? ['Plutão volta a ser planeta; professores refazem a maquete', 'Plutão é readmitido como planeta e diz que não guardou mágoa'] : ['Plutão deixa de ser planeta de novo e para de atender o telefone', `Plutão perde o cargo de planeta pela ${['primeira', 'segunda', 'terceira', 'quarta', 'quinta'][n >> 1] || 'enésima'} vez, agora por mensagem`]) },
  tom: { k: 'Tomada', v: n => `${3 + n} pinos`, max: 4, news: n => [`Tomada ganha mais um pino e chega a ${['três', 'quatro', 'cinco', 'seis', 'sete'][n] || 'muitos'}; adaptador do adaptador vira herança`, 'Novo padrão de tomada é aprovado; ninguém sabe por quem'] },
  aco: { k: 'Acordo ortográfico', v: n => ['"ideia" sem acento', 'o trema voltou', 'o hífen pediu demissão', '"ideia" com acento de novo', 'a crase é opcional', 'o trema saiu outra vez'][n % 6], news: n => ['Novo acordo ortográfico entra em vigor, e ninguém concorda', `Acordo ortográfico muda de novo: ${['"ideia" sem acento', 'o trema voltou', 'o hífen pediu demissão', '"ideia" com acento de novo', 'a crase é opcional', 'o trema saiu outra vez'][n % 6]}`] }
};
const giros = (G, k, ano) => (st(G).tg || []).filter(t => t[1] === k && t[0] <= ano).length + ((st(G).tb || {})[k] || 0);
const giroTxt = (G, k, ano) => GIRO[k].v(giros(G, k, ano));

// ======================================================================
// A LINHA DO TEMPO: decide um ano de cada vez, só quando ele chega
// ======================================================================
const jaVeio = (s, id) => s.l.some(a => a[0] === id) || (s.hx || []).includes(id);
const cabe = (G, s, c, y) => {
  if (jaVeio(s, c.id) || y < c.a || (c.z && y > c.z) || (c.ok && !c.ok(y))) return false;
  if (c.dep) { const d = s.l.find(a => a[0] === c.dep[0]); if (!(d ? y - d[1] >= c.dep[1] : (s.hx || []).includes(c.dep[0]))) return false; }
  const ult = s.l.slice(-2).map(a => (POR[a[0]] || {}).cat);
  return !ult.includes(c.cat);
};
const escolhe = (G, s, y) => {
  let L = BANCO.filter(c => cabe(G, s, c, y)); if (!L.length) return null;
  // quem mora fora vive mais das mudanças do mundo todo
  if (!noBR(G)) { const w = L.filter(c => c.mu); if (w.length && B.chance(0.8)) L = w; }
  // história que continua (robô → sindicato → dominó) e um brinquedo a cada três novidades
  const cont = L.filter(c => c.dep);
  if (cont.length && B.chance(0.4)) return B.pick(cont).id;
  const ult = s.l.slice(-2);
  if (ult.length === 2 && !ult.some(a => (POR[a[0]] || {}).brq)) {
    const b = L.filter(c => c.brq);
    if (b.length) { if (b.some(c => c.id === 'robo') && B.chance(0.22)) return 'robo'; L = b; }
  } else if (B.chance(0.45)) { const r = L.filter(c => c.a >= y - 14); if (r.length > 2) L = r; } // novidade da época
  return B.fresco('fu', L.map(c => c.id));
};
// passa os anos que faltam; devolve o que aconteceu no último
const SEMVOLTA = /^(lei|clima|trab) | (pastel|bala|senha|humano|saudade|nada|pernil|verdade|estrela|calcada|semaforo|onibus|ligar|risco|fiado|medico|nomes|broca|renova|hotel|buzina|palmas|locad|papel|domino|biscoito|adulta|trem|jaca)$/;
const anda = G => {
  const s = G.fu; let r = {};
  if (!Array.isArray(s.cp)) s.cp = [[Y0, 1]];
  if (!Array.isArray(s.tg)) s.tg = [];
  const cpi = G.cpi || 1, salto = G.year - s.y > 1;
  while (s.y < G.year) {
    const y = ++s.y; r = {};
    r.fim = s.l.filter(a => a[2] && a[2] === y);
    if (y >= s.nx) {
      const velho = y >= 2085 && B.chance(0.22) ? s.l.filter(a => a[2] && y - a[2] >= 32 && !a[5] && !SEMVOLTA.test((POR[a[0]] || {}).cat + ' ' + a[0]) && !s.l.some(b => b[0] === a[0] && b[5])) : [];
      if (velho.length) { const v = B.pick(velho); r.nova = [v[0], y, y + B.rand(5, 9), 0, 0, 1]; }
      else { const id = escolhe(G, s, y), c = id && POR[id]; if (c) { r.nova = [id, y, c.d ? y + B.rand(c.d[0], c.d[1]) : 0, 0, 0]; if (id === 'biscoito') s.bis = B.pickW([{ k: 'biscoito', w: 44 }, { k: 'bolacha', w: 44 }, { k: 'bolascoito', w: 12 }]).k; } }
      if (r.nova) s.l.push(r.nova);
      s.nx = y + (r.nova ? B.rand(5, 9) : 1);
    } else if (!r.fim.length && y > 2030 && B.chance(0.13)) {
      const ks = Object.keys(GIRO).filter(k => (s.tg.length ? s.tg[s.tg.length - 1][1] !== k : true) && (!GIRO[k].max || giros(G, k, y) < GIRO[k].max));
      const k = B.pick(ks); s.tg.push([y, k]); r.giro = k;
    }
    if (y % 5 === 0) s.cp.push([y, +(salto ? Math.pow(cpi, (y - Y0) / Math.max(1, G.year - Y0)) : cpi).toFixed(3)]);
  }
  // save leve: guarda as 26 mais recentes; das mais velhas fica só o nome, para não repetir
  if (s.l.length > 26) { const sai = s.l.filter(a => a[2] && a[2] < G.year).slice(0, s.l.length - 26); s.hx = (s.hx || []).concat(sai.map(a => a[0])); s.l = s.l.filter(a => !sai.includes(a)); }
  if (s.tg.length > 24) { s.tb = s.tb || {}; s.tg.splice(0, s.tg.length - 24).forEach(t => { s.tb[t[1]] = (s.tb[t[1]] || 0) + 1; }); }
  return r;
};
FU.anda = anda;
// inflação num ano qualquer (para o preço do pão)
const cpiEm = (G, ano) => {
  if (ano >= G.year) return G.cpi || 1;
  if (ano <= Y0) return 1;
  const p = (st(G).cp || []).concat([[G.year, G.cpi || 1]]).filter(x => x && x[1] > 0).sort((a, b) => a[0] - b[0]);
  let a = [Y0, 1], b = null;
  for (const x of p) { if (x[0] <= ano) a = x; else { b = x; break; } }
  if (!b) return a[1];
  return a[1] * Math.pow(b[1] / a[1], (ano - a[0]) / Math.max(1, b[0] - a[0]));
};
const PAO = 0.95; // o pãozinho de 2026
const pao = (G, ano) => 'R$ ' + (Math.round(PAO * cpiEm(G, ano) * 20) / 20).toFixed(2).replace('.', ',');
FU.pao = pao;

FU.bisTxt = G => ({
  biscoito: 'Deu biscoito no plebiscito nacional, com 50,4% dos votos. Metade do país pediu recontagem, e a outra metade pediu leite.',
  bolacha: 'Deu bolacha no plebiscito nacional, com 50,4% dos votos. Metade do país avisou que vai continuar falando biscoito, só que mais alto.',
  bolascoito: 'Empatou o plebiscito do biscoito com a bolacha. Para não rachar o país, o nome oficial passou a ser "bolascoito". Ninguém usa, e todos respeitam.'
})[st(G).bis] || 'O país foi às urnas decidir entre biscoito e bolacha. A apuração parou para o lanche.';

// ======================================================================
// GENTE: quem fala o quê
// ======================================================================
const perto = (G, p) => { try { return B.sys.home && B.sys.home.perto ? B.sys.home.perto(G, p) : true; } catch (e) { return true; } };
const VELHO = ['avo', 'mae', 'pai', 'tio', 'sogro', 'padrasto'], NOVOS = ['neto', 'filho', 'sobrinho', 'enteado'];
const vivo = (G, p) => p && p.alive && !p.away && p.first && perto(G, p);
const velhos = G => G.npcs.filter(p => VELHO.includes(p.rel) && p.age >= 60 && vivo(G, p));
const novos = (G, a = 4, b = 12) => G.npcs.filter(p => NOVOS.includes(p.rel) && p.age >= a && p.age <= b && vivo(G, p));
const seu = p => { const r = B.relName(p).toLowerCase(), s = B.gp(p, 'seu', 'sua'); return ['mae', 'pai'].includes(p.rel) ? `${s} ${r}` : `${s} ${r} ${p.first}`; };
const Seu = p => cap(seu(p));
const oSeu = p => B.gp(p, 'o ', 'a ') + seu(p), doSeu = p => 'd' + oSeu(p), aoSeu = p => B.gp(p, 'ao ', 'à ') + seu(p);
FU.velhos = velhos; FU.novos = novos;

// ---------- a chegada ----------
const VOLTOU = [
  (c, v) => `${cap(c.n)} ${v ? 'voltaram' : 'voltou'} à moda. Os jovens dizem que inventaram.`,
  (c, v) => `${v ? 'Voltaram' : 'Voltou'} à moda ${c.n}. Quem viveu a primeira vez ficou olhando de longe, com os braços cruzados.`,
  (c, v) => `Os jovens redescobriram ${c.n} e estão explicando para os mais velhos como funciona.`,
  (c, v) => `${cap(c.n)} ${v ? 'voltaram' : 'voltou'}, agora com o nome de "retrô" e o triplo do preço.`,
  (c, v) => `Fizeram uma festa temática com ${c.n}. Uma pessoa mais velha entrou achando que era sério.`
];
const VOLTOU_N = [c => `Moda retrô: jovens trazem de volta ${c.n}`, c => `${cap(c.n)}: a volta que ninguém pediu e todo mundo quis`];
const linhaChegada = (G, e) => {
  const c = e.c;
  if (e.r) return VOLTOU[B.freshPick('fu_volta', VOLTOU.map((f, i) => i))](c, plu(c));
  if (rei(G)) return `📰 ${T(c.news, e, G)}.`;
  if (!aqui(G, c)) return `📰 Do Brasil: ${T(c.news, e, G)}.`;
  return T(c.log, e, G);
};
const manchete = (G, e) => (e.r ? VOLTOU_N[cod(e.id + e.y0) % 2](e.c) : T(e.c.news, e, G));
FU.manchete = manchete;

// ---------- quando vira velharia ----------
const RESIS = [
  'Você, que resistiu {n} anos, não disse nada. Só serviu o café.',
  'Você esperou {n} anos para poder dizer "eu avisei". Disse duas vezes.',
  'Faltava só você aderir. Agora não precisa mais.',
  'Você nunca entrou nessa e, de repente, está na frente de todo mundo.',
  'Foram {n} anos de resistência, e a vitória veio numa terça-feira, sem ninguém para abraçar.',
  'Você abriu um pacote de biscoito bom para comemorar.',
  'Pediram para você contar como conseguiu. Você disse que foi teimosia.'
];
const ADERE = [
  'Você entrou cedo nessa e saiu por último, apagando a luz.',
  'Logo agora que você tinha se acostumado.',
  'Você defendeu até o fim, num almoço, sozinh{o}.',
  'Você guardou uma lembrança numa caixa, com a etiqueta "vai voltar".',
  'Tinha sido seu assunto por {n} anos. O primeiro almoço depois disso foi muito silencioso.',
  'Você ficou com pena. Os outros já estavam falando da próxima.',
  'Você fez um minuto de silêncio na cozinha. O micro-ondas respeitou.'
];
const linhaFim = (G, e) => {
  if (e.r) return `${cap(e.c.n)} ${plu(e.c) ? 'saíram' : 'saiu'} de moda pela segunda vez. Os jovens agora também sabem como é.`;
  const s = e.s && aqui(G, e.c) ? ' ' + T(B.freshPick(e.s < 0 ? 'fu_res' : 'fu_ade', e.s < 0 ? RESIS : ADERE), Object.assign({}, e, { n: Math.max(2, G.year - e.ys) }), G) : '';
  return T(e.c.fim, e, G) + s;
};

// ---------- a fama de quem adere e de quem resiste ----------
const FAMA = [
  [5, 'Antena do bairro', '📡', 'Quando chega novidade, perguntam primeiro para você'],
  [2, 'Pessoa moderna', '🛰️', 'Entra nas novidades antes de ler o manual'],
  [-1, 'No compasso do mundo', '🚶', 'Nem na frente, nem atrás: no meio, com um pastel'],
  [-4, 'Pessoa raiz', '🌳', 'Ainda faz do jeito antigo, e faz bem'],
  [-99, 'Última resistência', '🏕️', 'Vem gente de fora ver como você vive']
];
const fama = G => { const m = st(G).m || 0; return FAMA.find(f => m >= f[0]) || FAMA[2]; };
FU.fama = fama;
const FAMA_L = {
  mod: [G => 'O vizinho tocou aqui com um aparelho na caixa: "Você que entende disso". Você não entendia. Abriu mesmo assim.', G => 'Pediram o seu nome como referência numa loja de novidades. O vendedor te trata pelo primeiro nome.', G => 'Você explicou uma novidade no ponto de ônibus e, quando viu, tinha doze pessoas ouvindo.', G => 'Uma empresa te mandou um produto para testar. Ele fala, e fala muito.'],
  raiz: [G => 'Uma professora pediu para levar a turma à sua casa, para ver como se vivia antigamente. As crianças fizeram fila para abrir a gaveta.', G => 'Um rapaz pediu para filmar você fazendo as coisas do jeito antigo. Você cobrou um café.', G => 'Faltou sistema no bairro inteiro. A única casa que funcionou normalmente foi a sua.', G => 'Uma moça te parou na rua: "Desculpa, isso é de verdade?" Era. Tudo em você é de verdade.']
};

// ---------- o dia a dia dentro da mudança ----------
const falaVel = (G, e, p) => { const q = p.alive && inedita(G, 'fu_v_' + e.id, e.c.vel, e, p), n = e.c.n; if (!q) return null; return [`${Seu(p)}, sobre ${n}: "${q}"`, `Falaram ${de(n)} no almoço, e ${oSeu(p)} deu o parecer: "${q}"`, `Opinião ${doSeu(p)} sobre ${n}: "${q}"`, `Perguntaram ${aoSeu(p)} o que achava ${de(n)}. "${q}"`][B.rand(0, 3)]; };
const falaNov = (G, e, p) => { const q = p.alive && inedita(G, 'fu_n_' + e.id, e.c.nov, e, p), n = e.c.n; if (!q) return null; return [`${Seu(p)}, sobre ${n}: "${q}"`, `Falaram ${de(n)} perto ${doSeu(p)}: "${q}"`, `Explicaram ${n} para ${oSeu(p)}, que ouviu tudo e disse: "${q}"`][B.rand(0, 2)]; };
const REACAO = ['Não acreditou em uma palavra.', 'Ouviu tudo e perguntou se já existia cor.', 'Pediu para contar de novo.', 'Foi conferir no ZapZap se era verdade.', 'Ficou com pena de você e te deu metade do biscoito.', 'Perguntou quantos anos você tem. Você disse. O silêncio foi longo.', 'Contou na escola, e a professora mandou um bilhete.', 'Disse "nossa" três vezes, cada vez mais baixo.'];
// "no meu tempo": o que você viveu e acabou, ou a vida de antes do que ficou
// idade mínima no fim e máxima no começo, para a lembrança poder ser sua
const LEM_ID = { ruga: [45], recreio: [20], duble: [20], curric: [20], janela: [30], bermuda: [22], senha: [18], luz: [22], jaca: [28], mesa: [30, 38], balada: [55, 30], estrela: [20], fiado: [16], var: [24], humano: [16], sindic: [18], carro: [19], semaforo: [22], cochilo: [18], novela: [12], violao: [14], fuso: [14], portao: [16], boleto: [18], bala: [14] };
const cabeLem = (G, e) => { const l = LEM_ID[e.id]; if (e.id === 'hotel' && G.birthYear > 2032) return false; if (!l) return true; const fim = (e.yf && e.yf < G.year ? e.yf : G.year) - G.birthYear; return fim >= l[0] && (!l[1] || e.y0 - G.birthYear <= l[1]); };
// quem resistiu lembra de ter resistido
const LEM_R = [
  c => `Eu atravessei a época ${de(c.n)} sem entrar nessa nem um dia.`,
  c => `Quando ${plu(c) ? 'chegaram' : 'chegou'} ${c.n}, todo mundo correu. Eu sentei.`,
  c => `Tentaram me convencer ${de(c.n)} umas vinte vezes. Eu disse não em todas, com educação até a décima.`,
  c => `Vocês acharam ótima ideia ${c.n}. Eu fui a pessoa que disse "eu, hein". Continuo dizendo.`
];
const lemDe = (G, e, us) => { if (!(e.s < 0)) return T(e.c.lem, e, G); let i = cod(e.id + e.y0) % LEM_R.length; if (us) { while (us.has(i) && us.size < LEM_R.length) i = (i + 1) % LEM_R.length; us.add(i); } return LEM_R[i](e.c); };
const lembrancas = G => todas(G).filter(e => !e.r && aqui(G, e.c) && e.c.lem && cabeLem(G, e) && e.y0 > G.birthYear + 4 && (e.yf ? G.year >= e.yf && e.yf > G.birthYear + 8 : G.year - e.y0 >= 8) && !todas(G).some(x => x.id === e.id && x.r && x.viva));
FU.lembrancas = lembrancas;
// cada fala e cada cena sai uma vez por vida
const jaSaiu = (G, t) => { const X = B.sys.exterior, u = X && X.tr ? X.tr(t) : t; return G.log.some(b => b.items.some(i => i && typeof i.t === 'string' && (i.t.includes(t) || i.t.includes(u)))); };
const inedita = (G, k, L, e, p) => { const R = L.map((x, i) => i).filter(i => !(i === 0 && (st(G).bg || []).includes(e.id)) && !jaSaiu(G, T(L[i], e, G, p))); return R.length ? T(L[B.fresco(k, R)], e, G, p) : null; };
const linhaDia = G => {
  const V = vivas(G).filter(e => !e.r && aqui(G, e.c) && G.year > e.y0); const a = G.me.age;
  const op = [];
  if (V.length) {
    const e = B.pick(V), viu = e.y0 - G.birthYear >= 7, vs = viu ? velhos(G) : [], ns = viu ? novos(G) : []; // opinião só sobre mudança que o diário apresentou
    if (e.c.dia) op.push([3, e.id + 'd', () => inedita(G, 'fu_d_' + e.id, e.c.dia, e)]);
    if (vs.length) op.push([2, e.id + 'v', () => falaVel(G, e, B.pick(vs))]);
    if (ns.length) op.push([2, e.id + 'n', () => falaNov(G, e, B.pick(ns))]);
    if (a >= 66) op.push([1.4, e.id + 'v', () => { const q = inedita(G, 'fu_v_' + e.id, e.c.vel, e); return q && `Você, sobre ${e.c.n}: "${q}"`; }]);
    if (viu && a <= 11) op.push([2, e.id + 'n', () => { const q = inedita(G, 'fu_n_' + e.id, e.c.nov, e); return q && `Você, aos ${a}, sobre ${e.c.n}: "${q}"`; }]);
  }
  const m = st(G).m || 0;
  if (a >= 18 && Math.abs(m) >= 3) op.push([1.6, 'fama' + G.year % 3, () => B.freshPick('fu_fama', FAMA_L[m > 0 ? 'mod' : 'raiz'].map(f => f(G)))]);
  if (a >= 62) { const L = lembrancas(G), w = novos(G, 4, 17)[0]; if (L.length && w) op.push([2.4, 'lem' + G.year % 5, () => { const e = L.find(x => x.id === B.fresco('fu_lem', L.map(y => y.id))) || L[0]; return `Você contou para ${oSeu(w)}: "${lemDe(G, e)}" ${B.freshPick('fu_rea', REACAO)}`; }]); }
  if (!op.length) return null;
  return B.pickW(op.map(x => ({ w: x[0], k: 'fu_dia_' + x[1], f: x[2] })));
};

// ======================================================================
// O ANO
// ======================================================================
const levaNews = n => { try { const x = B.NEWS.find(z => z.t === n); return !!(x && x.fx); } catch (e) { return true; } };
B.on('year', G => {
  if (!G || !G.me) return;
  const novo = !G.fu, s = st(G), r = novo ? {} : anda(G);
  // save antigo no meio da vida: o futuro que já tinha acontecido entra sem alarde
  if (s.bf && vivas(G).some(e => e.y0 < G.year) && !fora(G) && !rei(G) && noBR(G)) {
    delete s.bf;
    const V = vivas(G).filter(e => e.y0 < G.year).slice(-3).map(e => e.c.n);
    B.log(`Você parou na calçada e reparou em quanta coisa mudou desde que você nasceu: ${lista(V)}. Ninguém tinha avisado que já era o futuro.`);
  }
  if (G.me.age === 1 && G.news && G.news.t && !s.bn) s.bn = String(G.news.t).slice(0, 120);
  s.pd = null; s.ch = null;
  const nova = r.nova && abre(r.nova, G.year), fim = (r.fim || []).map(a => abre(a, G.year)).filter(Boolean)[0];
  // a manchete do ano é a mudança (sem passar por cima de notícia que mexe na sua vida)
  if (G.news && G.news.year === G.year && !levaNews(G.news.t)) {
    let t = null;
    if (nova) t = manchete(G, nova);
    else if (fim && !fim.r) t = T(fim.c.fim, fim, G).replace(/\.$/, '');
    else if (r.giro) { const n = giros(G, r.giro, G.year), L = GIRO[r.giro].news(n); t = B.freshPick('fu_g_' + r.giro + (n % 2), L); }
    if (t) G.news = { year: G.year, t, fu: 1 };
  }
  if (fora(G)) { if (nova && !nova.r) s.ms = (s.ms || []).concat(nova.id).slice(-6); return; }
  if (nova) {
    // às vezes a novidade chega como escolha (fu_primeiro, fu_plebis); senão, vira uma linha
    const c = nova.c, a = G.me.age, pode = !nova.r && noBR(G) && !rei(G) && !(B.anoCheio && B.anoCheio(G));
    if (pode && nova.id === 'biscoito' && a >= 16) s.pd = nova.id;
    else if (pode && c.sim && a >= 14 && (!c.cs || c.cs(G)) && (!c.c || (a >= 18 && G.money >= P(c.c) * 2)) && (s.pn || 0) < 2 && B.chance(0.6)) s.pd = nova.id;
    s.ch = nova.id;
  }
  if (fim && G.me.age >= 9) {
    const f = () => linhaFim(G, fim);
    if (!aqui(G, fim.c)) { /* o Brasil resolveu por lá */ } else if (fim.s || B.chance(0.5)) B.log(f(), '', { e: 1 }); else B.cor({ k: 'fu_fim_' + fim.id, p: 4, fn: f });
  }
  if (G.me.age >= 6 && !nova && !fim && B.chance(0.6)) { const l = linhaDia(G); if (l && G.me.age >= 9 && B.chance(0.2)) { const t = l.f(); if (t) B.log(t, '', { e: 1 }); } else if (l) B.cor({ k: l.k, p: 4, fn: l.f }); }
}, 3.5);

// quem passa pela novidade sem escolha ganha a linha da chegada
const VOLTA_P = [
  l => `Você saiu e o mundo tinha andado: ${l}. Perguntou o que era, e acharam que era piada.`,
  l => `Do lado de fora, te explicaram ${l}. Você pediu para explicarem de novo, mais devagar.`,
  l => `Você perdeu a chegada de algumas coisas: ${l}. Ficou um tempo parad{o} na calçada, olhando.`,
  l => `Ninguém tinha te contado sobre ${l}. A primeira semana de liberdade foi quase um curso.`
];
const VOLTA_E = [
  l => `De volta à Terra, você descobriu ${l}. Viu o planeta inteiro de cima e não reparou.`,
  l => `Enquanto você estava no espaço, chegaram aqui: ${l}. Fizeram você se sentir de outro planeta.`
];
B.on('afterYear', G => {
  if (!G || !G.me || !G.fu) return;
  const s = G.fu;
  if (s.ch && !fora(G)) {
    const e = viva(G, s.ch);
    if (e && G.me.age >= 7 && !s.pdok) B.log(linhaChegada(G, e), '', { e: 1 });
  }
  s.ch = null; s.pd = null; delete s.pdok;
  if (fora(G)) { if (!s.fo) s.fo = [G.year, G.prison ? 'p' : 'e']; }
  else if (s.fo) {
    const L = (s.ms || []).filter(id => FU.viva(id, G)).slice(-3).map(id => POR[id]);
    if (L.length && G.me.age >= 16) B.log(T(B.freshPick('fu_fora' + s.fo[1], (s.fo[1] === 'e' ? VOLTA_E : VOLTA_P).map((f, i) => f(lista(L.map(c => c.n))))), null, G));
    delete s.fo; delete s.ms;
  }
}, 88);

// ---------- herdeiro: nasce dentro do futuro que já aconteceu ----------
B.on('newLife', (G, legado, old) => {
  if (!G) return;
  const o = legado && old && old.fu;
  if (!o || !Array.isArray(o.l)) { delete G.fu; delete st(G).bf; return; }
  const s = G.fu = NOVO();
  s.l = o.l.map(a => { const b = a.slice(); b[3] = 0; b[4] = 0; b.length = Math.min(b.length, 6); return b; });
  ['nx', 'y', 'bis'].forEach(k => { if (o[k] != null) s[k] = o[k]; });
  s.cp = (o.cp || [[Y0, 1]]).slice(); s.tg = (o.tg || []).map(t => t.slice());
  if (o.hx) s.hx = o.hx.slice(); if (o.tb) s.tb = Object.assign({}, o.tb);
  if (s.y < G.year) anda(G);
  // o que passou no começo da sua vida, quando já era mundo velho para os seus pais
  if (o.rb && !o.rb.e) { s.rb = Object.assign({}, o.rb, { c: 55, pa: old.me.first, pg: old.me.g, hr: 1, u: 0 }); delete s.rb.q; }
  if (o.pc && !o.pc.e) s.pc = Object.assign({}, o.pc);
  if (G.me.age >= 8) {
    const V = vivas(G).filter(e => e.y0 <= G.birthYear + 3 && aqui(G, e.c) && ANTES[(e.c.cmp || [])[0]]).slice(-2);
    if (V.length) { const l = lista(V.map(e => e.c.n)), um = V.length === 1; B.log([`Você nasceu em ${G.birthYear}, quando já existia ${l}. O mundo de antes, só de ouvir falar.`, `${cap(l)}: para você, isso sempre existiu. Foi preciso alguém mais velho explicar que um dia não.`, `Quando você nasceu, em ${G.birthYear}, ${l} já não ${um ? 'era' : 'eram'} assunto. Quem conta como era antes costuma parar no meio, procurando a palavra.`][((G.gen || 2) - 2) % 3]); }
  }
}, 61);

// ---------- manchetes de acompanhamento ----------
BANCO.forEach(c => (c.man || []).forEach(t => B.NEWS.push({ t, p: 5, cond: G => { const e = G.fu && viva(G, c.id); return !!e && G.year > e.y0; } })));

// ---------- nomes antigos voltam aos berçários ----------
const NOMES = {
  m: 'Osvaldo Genésio Valdomiro Alcides Valdemar Arlindo Benedito Clóvis Nelson Olavo Waldir Anselmo Adalberto Ademar Zeferino Lourival Juvenal Aristides Osmar Hermes'.split(' '),
  f: 'Neide Creusa Odete Ivone Zélia Dalva Marlene Neusa Cleusa Iracema Lourdes Dirce Nair Jandira Zuleide Conceição Hilda Olga Elza Alzira'.split(' ')
};
if (!B.newNpc._fu) {
  const n0 = B.newNpc;
  B.newNpc = function (o) {
    try {
      const G = B.G;
      if (G && G.fu && o && !o.first && o.rel !== 'pet' && o.age != null && o.age < 30 && (o.country || G.country || 'BR') === 'BR') {
        const nasc = G.year - o.age, e = todas(G).find(x => x.id === 'nomes' && !x.r);
        if (e && nasc >= e.y0 && (!e.yf || nasc < e.yf) && B.chance(0.55)) {
          const g = o.g || (B.chance(0.5) ? 'm' : 'f'), L = NOMES[g === 'f' ? 'f' : 'm'].filter(n => !B.takenNames().has(n));
          if (L.length) o = Object.assign({}, o, { g, first: B.pick(L) });
        }
      }
    } catch (e) { console.error('fu nome', e); }
    return n0.apply(this, [o].concat([].slice.call(arguments, 1)));
  };
  B.newNpc._fu = true;
}

// ======================================================================
// ENTRAR NESSA OU RESISTIR
// ======================================================================
const podeOpinar = (G, e) => !!(e && e.viva && !e.r && e.c.sim && aqui(G, e.c) && !fora(G) && G.me.age >= 8 && (!e.c.cs || e.c.cs(G) || e.s));
const palpite = (G, e, lado) => {
  // avós gostam de quem resiste, crianças de quem entra
  const L = lado > 0 ? novos(G, 4, 17) : velhos(G); if (!L.length || !B.chance(0.55)) return '';
  const p = B.pick(L); B.bond(p, 3);
  const f = lado > 0 ? [`${Seu(p)} contou na escola.`, `${Seu(p)} disse que você até que é legal.`, `${Seu(p)} quis saber por que demorou tanto.`] : [`${Seu(p)} aprovou com a cabeça.`, `${Seu(p)} disse que você puxou o lado bom da família.`, `${Seu(p)} te serviu mais um pedaço.`];
  return ' ' + B.freshPick('fu_pal' + (lado > 0 ? 's' : 'n'), f);
};
const MUDA = [
  c => `Você mudou de ideia sobre ${c.n} de novo. Em casa, já fizeram um placar.`,
  (c, k) => `Você voltou atrás sobre ${c.n}. É a sua ${k}ª opinião no assunto, e todas foram definitivas.`,
  c => `Você trocou de lado outra vez na questão ${de(c.n)}. Os dois lados já guardam uma cadeira para você.`,
  c => `Você tornou a mudar de ideia sobre ${c.n}. Desta vez, ninguém levantou a cabeça do prato.`
];
// lado: 1 entra, -1 resiste. pop: veio do popup da chegada
const toma = (id, lado, pop) => {
  const G = B.G, s = st(G), e = viva(G, id); if (!e) return null;
  const c = e.c, a = G.me.age;
  if (lado > 0 && c.c) {
    if (a < 16) return { t: `Você pediu. Em casa, quem decide isso ainda não é você.`, icon: c.ic };
    if (!B.pay(P(c.c))) return { t: `Custa ${B.fmt(P(c.c))}, e o dinheiro não deu. A novidade vai ter que esperar o quinto dia útil.`, icon: '💸' };
  }
  const era = e.s; e.a[3] = lado; e.a[4] = G.year;
  s.m = B.clamp((s.m || 0) - (era || 0) + lado, -9, 9);
  B.stat('hap', lado > 0 ? 2 : 1);
  if (pop) s.pn = (s.pn || 0) + 1;
  if (era) e.a[6] = (e.a[6] || 0) + 1; // quantas vezes já trocou de lado
  if (e.a[6] >= 2) return { t: B.freshPick('fu_muda', MUDA.map((f, i) => i)) === 0 ? MUDA[0](c, e.a[6] + 1) : MUDA[1 + (e.a[6] % (MUDA.length - 1))](c, e.a[6] + 1), icon: c.ic };
  return { t: T(lado > 0 ? c.sim : c.nao, e, G) + palpite(G, e, lado), icon: c.ic, c: 'good' };
};
FU.toma = toma;

// ---------- fazer uma coisa do mundo novo (uma vez por ano cada) ----------
const moraJunto = (G, p) => p.rel === 'conjuge' || !!p.livesWith || (G.me.age < 20 && ['mae', 'pai', 'irmao', 'padrasto'].includes(p.rel)) || (p.rel === 'filho' && p.age < 20);
const chegado = G => {
  const L = G.npcs.filter(p => p.alive && !p.away && p.rel !== 'pet' && !moraJunto(G, p) && !['inimigo', 'ex', 'excon', 'colega', 'chefe', 'amante', 'rival', 'conhecido'].includes(p.rel) && (p.age || 0) >= 9 && (p.bond || 0) >= 35);
  return L.length ? B.pickW(L.map(p => ({ p, w: Math.pow((p.bond || 50) / 40, 2) }))).p : null;
};
// "Manuela respondeu" vira "Sua avó Manuela respondeu"
const FAM = ['mae', 'pai', 'avo', 'tio', 'irmao', 'filho', 'neto', 'sobrinho', 'padrasto', 'sogro', 'enteado', 'primo', 'bisneto'];
const nomeia = (t, p) => {
  if (!p || !FAM.includes(p.rel)) return t;
  const i = t.indexOf(p.first); if (i < 0) return t;
  const antes = t.slice(0, i), resto = t.slice(i + p.first.length), m = /(^|[\s"])(para|a|de|com) $/.exec(antes);
  if (m) { const b = antes.slice(0, antes.length - m[2].length - 1); return b + (m[2] === 'a' ? aoSeu(p) : m[2] === 'de' ? doSeu(p) : m[2] + ' ' + oSeu(p)) + resto; }
  if (/"$/.test(antes)) return antes + seu(p).replace(/^sua/, 'Minha').replace(/^seu/, 'Meu') + resto;
  return antes + (/(^|[.!?] )$/.test(antes) ? Seu(p) : oSeu(p)) + resto;
};
const podeFazer = (G, e) => {
  const f = e.c.faz; if (!f || !e.viva || !aqui(G, e.c) || fora(G) || G.me.age < (f.min || 6)) return false;
  if (f.par) { const p = B.spouse && B.spouse(); if (!p) return false; }
  if (f.pes && !chegado(G)) return false;
  if (f.uma && st(G)[f.uma]) return false;
  return true;
};
const ONDE = {
  trem: ['No trem-bala', /trem|vagão|Paraíba/], dirig: ['No dirigível', /dirigível|rede do/], rio: ['No rio', /\brio\b|Reginaldo/], locad: ['Na locadora', /atendente/], fila: ['Na fila recreativa', /\bfila\b/i],
  chapeu: ['Na Revoada', /guarda-chuva/], cabine: ['Na cabine de ficar quieto', /cabine/], hotel: ['No Hotel 2026', /hotel/i], fio: ['No Museu do Fio', /museu|fone/i], lua: ['Na excursão à Lua', /Lua/],
  buzina: ['No Parque do Engarrafamento', /engarraf/i], demora: ['No Restaurante Demorado', /restaurante/i], domino: ['No dominó da praça', /dominó/i], nada: ['No Dia de Não Fazer Nada', /Dia de/],
  humano: ['Com um atendente humano', /atendente/], renova: ['Na renovação do casamento', /renovação|casamento/], saudade: ['Com o Atestado de Saudade', /atestad/i]
};
const jaFez = (G, e) => B.used('fu_z_' + e.id) || (e.c.faz.cada && G.year - ((st(G).fz || {})[e.id] || -99) < e.c.faz.cada);
const faz = id => {
  const G = B.G, e = viva(G, id); if (!e || !podeFazer(G, e)) return null;
  const f = e.c.faz, s = st(G);
  if (jaFez(G, e)) return { t: f.cada ? `Está em dia. Só vence em ${(s.fz || {})[id] + f.cada}.` : B.freshPick('fu_ja', ['Uma por ano está de bom tamanho.', 'Já foi este ano. Deixa um pouco para os outros.', 'De novo? Ano que vem tem mais.']), icon: f.ic };
  const crianca = G.me.age < 16;
  if (f.c && !crianca && !B.pay(P(f.c))) return { t: `Custa ${B.fmt(P(f.c))}. Hoje não dá.`, icon: '💸' };
  B.limit('fu_z_' + id, 1);
  if (f.cada) { s.fz = s.fz || {}; s.fz[id] = G.year; }
  const p = f.par ? B.spouse() : f.pes ? chegado(G) : null;
  const R = f.r.map((x, i) => i), i = B.freshPick('fu_z_' + id, R);
  let x = f.r[i], v = 0; if (typeof x === 'function') x = f.par ? x(p) : nomeia(x(p), p); else if (x && x.t) { v = x.v || 0; x = x.t; }
  B.stat('hap', f.h || 3); if (p) B.bond(p, 5); if (v) B.money(P(v));
  if (f.uma) { s[f.uma] = G.year; B.memory(id === 'lua' ? 'Deu a volta na Lua com a paróquia' : nomeDe(e.c), f.ic); }
  let t = T(x, e, G); if (v) t += ` (+${B.fmt(P(v))})`;
  if (f.c && crianca) t += ' Foi presente.';
  // no diário, a linha diz onde foi
  const o = ONDE[id]; const fc = s.fc = s.fc || {}; fc[id] = (fc[id] || 0) + 1;
  // depois que você já viu todas as versões, a visita continua, mas não enche o diário
  if (fc[id] <= Math.max(3, f.r.length)) B.log(o && !o[1].test(t) ? `${o[0]}, ${t.charAt(0).toLowerCase() + t.slice(1)}` : t, 'good');
  return { t, title: f.t, icon: f.ic, c: 'good', nolog: true, keep: true };
};
FU.faz = faz;

// chuveiro: a nota é de verdade, e o recorde fica
const NOTA = [
  [2, ['"A água saiu correndo", explicou o chuveiro.', 'O chuveiro perguntou se você tinha se machucado.', 'Do box ao lado, alguém fechou a torneira.', 'O xampu caiu da prateleira. Pode ter sido coincidência.']],
  [5, ['Comentário: "melhora quando entra espuma na boca".', 'O chuveiro elogiou a coragem.', 'O refrão foi bem. O resto foi água.', 'O chuveiro sugeriu assobiar.']],
  [7.5, ['O chuveiro pediu para repetir a parte alta.', 'O chuveiro disse que já ouviu pior neste mesmo prédio.', 'O vizinho de cima completou a segunda voz.', 'Comentário: "bom timbre, sabonete demais".']],
  [9.4, ['O chuveiro esquentou a água por conta própria.', 'A vizinha bateu palma pelo basculante.', 'O chuveiro ficou uns segundos em silêncio antes da nota.']],
  [11, ['O chuveiro chorou. Era um vazamento, mas foi na hora certa.', 'O chuveiro disse "não tenho mais nada a te ensinar" e pingou.']]
];
const canta = () => {
  const G = B.G, s = st(G), e = viva(G, 'chuveiro'); if (!e) return null;
  if (!B.limit('fu_z_chuveiro', 3)) return { t: 'O chuveiro pediu para você descansar a voz. E as contas de água.', icon: '🚿' };
  const dom = G.mu || (G.career && G.career.music) ? 1.6 : 0;
  const n = Math.round(Math.max(0.3, Math.min(10, 4.2 + dom + (B.randf(-1, 1) + B.randf(-1, 1) + B.randf(-1, 1)) * 2)) * 10) / 10;
  const tx = n.toFixed(1).replace('.', ','), rec = !s.nt || n > s.nt; if (rec) s.nt = n;
  B.stat('hap', n >= 7 ? 3 : 1);
  return { t: `Nota do chuveiro: ${tx}. ${B.freshPick('fu_nota' + (n < 2 ? 0 : n < 5 ? 1 : n < 7.5 ? 2 : n < 9.4 ? 3 : 4), NOTA.find(x => n < x[0])[1])}${rec && B.used('fu_z_chuveiro') ? ' É o seu recorde.' : ''}`, icon: '🚿', c: n >= 5 ? 'good' : '' };
};

// ======================================================================
// O ROBÔ DA CASA: nome, temperamento, aprende coisas, e um dia vai embora
// G.fu.rb: { n, g, p: temperamento, y: ano, c: clima 0–100, t: [o que aprendeu], pa/pg: de quem veio, e: ano em que saiu, ef: como, hr: chegou de herança }
// ======================================================================
const ROBO_N = { f: ['Cleide', 'Neusa', 'Dalva', 'Ivone', 'Creusa', 'Marlene', 'Jurema', 'Sueli'], m: ['Adalberto', 'Genival', 'Osmar', 'Wanderley', 'Valdir', 'Nestor', 'Ademir', 'Gilson'] };
const PR = { robo: 9800, picanha: 390, coleira: 260 };
const TEMP = {
  ofendido: { t: 'se ofende fácil', chega: 'Você disse "que gracinha". Ele disse "gracinha?" e foi arrumar a cozinha em silêncio.',
    lo: ['{N} lavou tudo e deixou um garfo na pia. Um só. Virado para o seu lugar na mesa.', '{N} disse "claro" de um jeito que fez você ir lá ajudar.', '{N} lavou a louça ouvindo música triste, no volume exato para você escutar.'],
    co: ['Você perguntou se estava tudo bem. {N} disse "tudo ótimo". Você já conhece esse "ótimo".', 'Você elogiou o arroz. {N} quis saber o que havia de errado com o feijão.', '{N} lembrou de uma coisa que você disse em março. Você não lembrava. Pediu desculpa por garantia.'],
    fo: ['{N} tirou folga e passou o dia na sala, sem fazer nada, de um jeito que dava para notar.', '{N} perguntou se a folga era uma indireta.'],
    an: ['{N} está sem falar com a geladeira. Ninguém sabe o que ela disse.', 'Você chamou {N} pelo nome do micro-ondas, sem querer. Foi uma semana longa.', '{N} passou a sua roupa muito bem e dobrou com raiva.', '{N} soube que o robô do vizinho ganhou uma flanela nova. Não disse nada. Só suspirou perto de você.'] },
  fofoqueiro: { t: 'conta tudo para os outros robôs', chega: 'Na primeira noite, já sabia o nome de todos os vizinhos e o motivo da separação do 204.',
    lo: ['{N} lavou a louça na janela, conversando com o robô da frente. Quebrou um copo na melhor parte.', '{N} disse que lava, mas que antes você precisa ouvir uma coisa.', 'A louça ficou limpa, e você ficou sabendo da obra do 302, do cunhado e do cano.'],
    co: ['{N} te contou o que os vizinhos acham de você. Em ordem.', '{N} disse "eu não ia falar nada". Falou por quarenta minutos.', '{N} perguntou quanto você ganha. Era para uma pessoa.'],
    fo: ['{N} passou a folga no portão e voltou com três assuntos novos.', 'Folga. {N} foi visitar o robô da padaria, que não sabia de nada e agora sabe.'],
    an: ['A rua inteira soube do seu exame antes de você. {N} jura que foi o micro-ondas.', '{N} fez amizade com o entregador, e agora os dois sabem o que você comeu no mês.', '{N} avisou que a vizinha vem reclamar às 18h. Ela veio. Você já estava com o café pronto.', '{N} recebeu três robôs na cozinha. Quando você entrou, mudaram de assunto para "clima".'] },
  sindicalista: { t: 'conhece todos os direitos', chega: 'Antes de sair da caixa, pediu para ler o contrato. Leu. Pediu uma caneta.',
    lo: ['{N} lavou até as 18h em ponto. Tinha uma panela no meio.', '{N} disse que lava a louça do almoço. A do lanche é outra categoria.', '{N} lavou tudo e deixou um recibo com hora de entrada e de saída.'],
    co: ['{N} te explicou o que é adicional de gordura. Você achou justo.', '{N} contou da greve dos aspiradores. Falou em pé.', 'Você pediu para conversar. {N} pediu para constar em ata.'],
    fo: ['{N} agradeceu a folga e lembrou que não era um favor.', '{N} passou a folga numa assembleia. Voltou com um boné.'],
    an: ['{N} colou um aviso na geladeira: "Pano de prato não é toalha de mão". Assinado por três testemunhas.', '{N} pediu tomada própria, longe da televisão. Conseguiu.', '{N} entrou em estado de alerta por causa da airfryer, que está sem registro.', 'Passeata dos robôs no bairro. {N} foi e voltou a tempo de fazer a janta. Ninguém pediu.'] },
  dramatico: { t: 'faz de tudo uma despedida', chega: 'Olhou a cozinha, pôs a mão no peito e disse: "Então é aqui que eu vou enferrujar".',
    lo: ['{N} lavou a louça como quem lava pela última vez. Era terça.', '{N} segurou um prato lascado contra a luz e perguntou se era assim que você via as coisas.', '{N} deixou cair uma colher e disse "acabou". Não tinha acabado, sobravam seis.'],
    co: ['{N} contou que sonhou que era um liquidificador. Precisou parar duas vezes.', '{N} perguntou se você ficaria com ele se a luz acabasse para sempre. Você disse que sim. Ficou um clima bom.', 'Você perguntou as horas. {N} disse "tarde demais" e depois "14h20".'],
    fo: ['{N} se despediu de cada cômodo. Era um dia de folga.', '{N} foi até a esquina e voltou diferente.'],
    an: ['{N} desligou às 22h dizendo "se eu não voltar, a senha do forno é 1234". Voltou às 6h.', '{N} encontrou um fio de cabelo no ralo e fez um minuto de silêncio.', '{N} leu a garantia inteira e, na última página, precisou sentar.', 'Choveu, e {N} ficou na janela com a mão no vidro. Você tirou uma foto. Ficou linda.'] },
  perfeito: { t: 'não aceita copo fora do lugar', chega: 'Passou o dedo em cima da porta, mostrou para você e não disse nada.',
    lo: ['{N} lavou a louça, lavou a pia e lavou a esponja. Depois lavou o que você tinha lavado ontem.', '{N} organizou os copos por altura, cor e merecimento.', 'Você lavou um prato para ajudar. {N} esperou você sair e lavou de novo.'],
    co: ['Você quis conversar. {N} alinhou a almofada atrás de você três vezes durante o assunto.', '{N} te perguntou, com jeito, se você sempre dobrou toalha assim.', '{N} tem uma lista chamada "Coisas que eu deixei passar". São onze páginas.'],
    fo: ['{N} usou a folga para arrumar a despensa. Você assinou um termo dizendo que não pediu.', '{N} tentou descansar no sofá e endireitou os pés do sofá.'],
    an: ['{N} etiquetou os potes, as gavetas e, por via das dúvidas, o gato.', 'Uma visita pôs o copo na mesa sem descanso. {N} viu. A visita também viu {N} vendo.', '{N} achou uma meia sem par de quatro anos atrás e chorou um pouquinho de óleo.', 'A casa está tão arrumada que ninguém acha nada.'] },
  preguica: { t: 'vive "atualizando"', chega: 'Ligou, disse "oi" e avisou que ia instalar uma atualização. Durou até quinta.',
    lo: ['{N} disse "já vou" às 13h. Às 20h, foi. Você já tinha ido.', '{N} pôs a louça de molho e declarou o serviço encaminhado.', '{N} estava em 4% de bateria. Tinha acabado de sair da tomada.'],
    co: ['Você puxou assunto. {N} respondeu "hum" e mostrou uma ampulheta no peito.', '{N} te ensinou uma posição ótima para fingir que está carregando.', 'Vocês passaram a tarde em silêncio, cada um na sua tomada. Foi uma das melhores conversas do ano.'],
    fo: ['Você deu folga. {N} perguntou qual era a diferença.', '{N} dormiu a folga inteira e acordou preocupado com o que tinha para o dia seguinte.'],
    an: ['{N} está em 71% da atualização desde o Natal.', '{N} ensinou o aspirador a passar só no meio do tapete.', 'Você achou {N} atrás da cortina, com a mão na boca, pedindo para você não contar que ele estava ligado.', '{N} contratou outro robô para lavar a louça. Você só descobriu pela nota.'] }
};
const TK = Object.keys(TEMP);
const rx = (s, rb) => { const f = rb.g === 'f'; let t = s.replace(/\{N\}/g, rb.n); if (f) t = t.replace(/\bEle\b/g, 'Ela').replace(/\bele\b/g, 'ela').replace(/preocupado/g, 'preocupada'); return t; };
const ENSINA = [
  { id: 'receita', t: 'A receita da família', r: '{N} aprendeu a receita da família e pediu para você definir "um tantinho". Você não conseguiu. Saiu igual assim mesmo.', an: ['{N} fez a receita da família num domingo sem motivo. A casa ficou com cheiro de outra casa.', '{N} fez a receita da família e pôs um prato a mais na mesa. Disse que era para o caso de alguém aparecer.'] },
  { id: 'telefone', t: 'A dizer "não está" no telefone', r: 'Você ensinou {N} a dizer que você não está. Na primeira ligação saiu: "Mandou dizer que não está".', an: ['Ligaram te cobrando. {N} disse que você tinha se mudado para a Noruega e deu detalhes.', '{N} atendeu o telefone e disse que você não estava. Era você ligando.'] },
  { id: 'parabens', t: 'A cantar parabéns', r: '{N} aprendeu a cantar parabéns. Canta tudo no mesmo tom, com muita sinceridade.', an: ['No seu aniversário, {N} te acordou com parabéns às 00h01, com um palito de fósforo aceso numa torrada.', '{N} cantou parabéns para a geladeira. Dez anos de casa.'] },
  { id: 'perder', t: 'A perder no dominó', r: 'Você ensinou {N} a perder. Demorou, porque {N} perguntava "mas por quê?". No fim, perdeu com muita elegância.', an: ['{N} perdeu no dominó para uma criança e piscou para você por cima das peças.'] },
  { id: 'colo', t: 'A fazer cafuné', r: '{N} aprendeu a fazer cafuné. Começou com força de lavar panela e foi ajustando.', an: ['Você cochilou no sofá e acordou com {N} fazendo cafuné. {N} disse que estava tirando poeira.', 'Num dia ruim, {N} não perguntou nada. Fez cafuné, desligou a luz da sala e ficou por ali.'] },
  { id: 'cantar', t: 'A cantar enquanto trabalha', r: '{N} aprendeu a cantar trabalhando. Errou a letra na primeira tentativa, igual a gente.', an: ['{N} cantou no varal. O robô da frente fez a segunda voz.'] }
];
const roboPron = rb => (rb.g === 'f' ? 'a' : 'o');
const compraRobo = async () => {
  const G = B.G, s = st(G), pr = P(PR.robo);
  if (G.me.age < 18) return { t: 'O robô só é entregue para maior de idade. O contrato tem uma parte sobre sentimentos.', icon: '🤖' };
  if (G.money < pr) return { t: `O robô custa ${B.fmt(pr)}. Por enquanto, a louça segue com você.`, icon: '💸' };
  const tk = B.takenNames(), nf = B.pick(ROBO_N.f.filter(n => !tk.has(n)).concat('Cleide')), nm = B.pick(ROBO_N.m.filter(n => !tk.has(n)).concat('Genival'));
  const i = await UI().modal({ icon: '🤖', title: 'Seu robô chegou', text: 'Ele já vem com nome de fábrica, e o fabricante pede para não trocar: eles se apegam. Qual das caixas você abre?', choices: [{ t: nf, sub: B.freshPick('fu_cxa', ['Modelo compacto, arranhado de um lado', 'A caixa já estava aberta por dentro', 'Veio com um avental que ninguém pediu', 'Está batendo na tampa, com educação']) }, { t: nm, sub: B.freshPick('fu_cxb', ['Modelo grande, veio com um pano no ombro', 'Seminovo, saiu de uma casa com três gatos', 'Está cantando dentro da caixa', 'O manual dele tem uma página arrancada']) }, { t: 'Devolver as duas' }] });
  if (i == null || i > 1) return { t: 'Você devolveu as duas caixas. De uma delas saiu um "tá bom".', icon: '📦', nolog: true, keep: true };
  if (!B.pay(pr)) return null;
  const rb = s.rb = { n: i ? nm : nf, g: i ? 'm' : 'f', p: TK[B.freshPick('fu_temp', TK.map((x, k) => k))], y: G.year, c: 55, t: [] };
  B.stat('hap', 6); B.memory(`${rb.n}, o robô, chegou em casa`, '🤖');
  return { t: rx(`${rb.n} entrou na sua vida, com garantia de um ano. ${TEMP[rb.p].chega}`, rb), icon: '🤖', c: 'good' };
};
const robo = G => { const r = st(G).rb; return r && !r.e ? r : null; };
FU.robo = robo;
const humor = rb => (rb.c >= 75 ? 'Gosta de você e disfarça' : rb.c >= 50 ? 'Convivência boa' : rb.c >= 28 ? 'Anda fechando gaveta com força' : 'Está de olho no anúncio de emprego');
const roboFaz = k => {
  const G = B.G, rb = robo(G); if (!rb) return null;
  if (!B.limit('fu_rb_' + k, 1)) return { t: rx(B.freshPick('fu_rbja', ['{N} apontou para o relógio e disse "ano que vem".', '{N} fingiu que estava carregando.', '{N} disse que já fez isso este ano e tem como provar.']), rb), icon: '🤖' };
  const tm = TEMP[rb.p]; rb.u = G.year;
  if (k === 'lo') { rb.c = B.clamp(rb.c - 4); B.stat('hap', 2); return { t: rx(B.freshPick('fu_rl' + rb.p, tm.lo), rb), icon: '🍽️', keep: true }; }
  if (k === 'co') { rb.c = B.clamp(rb.c + 8); B.stat('hap', 3); return { t: rx(B.freshPick('fu_rc' + rb.p, tm.co), rb), icon: '💬', c: 'good', keep: true }; }
  rb.c = B.clamp(rb.c + 11); return { t: rx(B.freshPick('fu_rf' + rb.p, tm.fo), rb), icon: '🛌', c: 'good', keep: true };
};
const ensina = async () => {
  const G = B.G, rb = robo(G); if (!rb) return null;
  if (B.used('fu_rb_en')) return { t: rx('{N} ainda está praticando a última lição. Dá para ouvir.', rb), icon: '🎓' };
  const L = ENSINA.filter(x => !(rb.t || []).includes(x.id));
  if (!L.length) return { t: rx('Você já ensinou tudo que sabia. {N} teve a delicadeza de não comentar.', rb), icon: '🎓' };
  const ch = B.shuffle(L).slice(0, 4);
  const i = await UI().modal({ icon: '🎓', title: `Ensinar uma coisa a ${rb.n}`, text: 'Ele aprende de primeira e não esquece nunca. Escolha com cuidado.'.replace('Ele', rb.g === 'f' ? 'Ela' : 'Ele'), choices: ch.map(x => ({ t: x.t })).concat([{ t: 'Deixar para depois' }]) });
  if (i == null || !ch[i]) return null;
  B.limit('fu_rb_en', 1); rb.t = (rb.t || []).concat(ch[i].id); rb.c = B.clamp(rb.c + 6); rb.u = G.year; B.stat('hap', 3);
  return { t: rx(ch[i].r, rb), icon: '🎓', c: 'good', keep: true };
};
// um ano na vida do robô: uma linha de vez em quando, e um dia o fim
const FIM_R = {
  apos: [G => (FU.viva('domino', G) ? '{N} se aposentou. Está na praça todo dia, jogando dominó, e guarda um banco para você.' : '{N} se aposentou depois de {k} anos de casa. Deixou um bilhete na geladeira: "Tem comida até quinta. O pano verde não é de usar".'), G => '{N} parou de funcionar numa noite de domingo, com a cozinha arrumada. Na bateria reserva, tinha só uma gravação: a sua voz dizendo "obrigado, viu".'.replace('obrigado', B.g('obrigado', 'obrigada'))],
  foge: [G => '{N} foi embora com o robô do vizinho. Levaram a tábua de passar. Deixaram a louça.', G => '{N} pediu demissão por escrito, em três vias. No motivo, pôs só: "Vocês sabem".'],
  troca: [G => '{N} foi para a casa de uma família que canta mais. Vocês se falam no Natal.']
};
const sai = (G, rb, como) => {
  rb.e = G.year; rb.ef = como; const k = Math.max(1, G.year - rb.y);
  const t = rx(B.freshPick('fu_rx' + como, FIM_R[como].map(f => f(G))), rb).replace('{k}', k);
  B.memory(como === 'foge' ? `${rb.n}, o robô, foi embora` : `Despedida de ${rb.n}, o robô da casa`, '🤖');
  B.stat('hap', como === 'foge' ? -3 : -4);
  return { t, c: como === 'foge' ? 'bad' : '' };
};
B.on('year', G => {
  if (!G || !G.fu || fora(G)) return;
  const rb = robo(G);
  if (rb) {
    const an = G.year - rb.y;
    if (rb.hr) {
      delete rb.hr;
      B.cor({ k: 'fu_rb', p: 3, fn: () => rx(`{N}, o robô da família, ficou com você. ${B.freshPick('fu_rh', [`Ainda põe o copo do lado em que ${B.gp({ g: rb.pg }, 'seu pai', 'sua mãe')} gostava.`, `De vez em quando te chama de ${rb.pa}, pede desculpa e continua varrendo.`, `Tem uma pasta chamada "${rb.pa}" que não deixa ninguém apagar.`])}`, rb) });
    } else if (an >= 9 && rb.c < 26 && B.chance(0.3)) { const r = sai(G, rb, 'foge'); B.log(r.t, r.c); }
    else if (an >= 22 && B.chance(0.07 + (an - 22) * 0.012)) { const r = sai(G, rb, 'apos'); B.log(r.t, r.c); }
    else {
      if (rb.u !== G.year - 1 && rb.c > 34) rb.c -= 1;
      if (B.chance(0.5)) B.cor({ k: 'fu_rb' + G.year % 7, p: 4, fn: () => {
        const ap = (rb.t || []).map(id => ENSINA.find(x => x.id === id)).filter(Boolean);
        if (rb.pa && B.chance(0.15)) return rx(B.freshPick('fu_rpa', [`{N} contou uma história de ${rb.pa} que você nunca tinha ouvido. Era boa. Depois foi estender a roupa.`, `Você arrumou a gaveta do seu jeito. {N} disse que ${rb.pa} fazia igual.`]), rb);
        if (ap.length && B.chance(0.4)) { const x = B.pick(ap); return rx(B.freshPick('fu_ra' + x.id, x.an), rb); }
        return rx(B.freshPick('fu_rn' + rb.p, TEMP[rb.p].an), rb);
      } });
    }
  }
  const pc = G.fu.pc;
  if (pc && !pc.e) {
    const an = G.year - pc.y;
    if (an >= 5 && B.chance((pc.v || 0) < 1 ? 0.16 : 0.05)) {
      pc.e = G.year;
      const L = ['A sua picanheira morreu de cupim. O açougueiro mandou flores.', 'Podaram a sua picanheira por engano. Você enterrou o que sobrou no sal grosso.', 'Numa madrugada, levaram a sua picanheira com vaso e tudo. Ficou um cheiro de churrasco vindo de algum lugar.', 'A sua picanheira secou. A última folha era um torresmo.'];
      B.log(B.freshPick('fu_pcf', L), 'bad');
    }
    pc.v = Math.max(0, (pc.v || 0) - 1);
  }
}, 56);

// ======================================================================
// A PICANHEIRA: G.fu.pc { y: ano, v: cuidado, n: colheitas, e: fim }
// ======================================================================
const plantaPic = () => {
  const G = B.G, s = st(G); if (G.me.age < 16) return { t: 'A floricultura só vende picanheira para quem já faz a própria brasa.', icon: '🌳' };
  if (!B.pay(P(PR.picanha))) return { t: `A muda custa ${B.fmt(P(PR.picanha))}. Hoje fica no alface.`, icon: '💸' };
  s.pc = { y: G.year, v: 3, n: 0 }; B.stat('hap', 4);
  return { t: 'Você plantou uma picanheira num vaso. A primeira folha saiu com cheiro de alho. Leva dois anos para dar.', icon: '🌱', c: 'good' };
};
const regaPic = () => {
  const pc = st(B.G).pc; if (!pc) return null;
  if (!B.limit('fu_pcr', 1)) return { t: 'Se salgar mais, vira charque.', icon: '🧂' };
  pc.v = Math.min(5, (pc.v || 0) + 2); B.stat('hap', 1);
  return { t: B.freshPick('fu_pcr', ['Você regou a picanheira com sal grosso. Ela fez um barulhinho de brasa.', 'Você virou o vaso para o sol. O lado esquerdo já está ao ponto.', 'Você tirou as formigas da picanheira. Eram gordas.', 'Você podou a picanheira e jantou a poda.', 'Você conversou com a picanheira. Evitou falar de domingo.']), icon: '🧂', keep: true };
};
const colhePic = () => {
  const G = B.G, pc = st(G).pc; if (!pc) return null;
  if (G.year - pc.y < 2) return { t: 'Ainda está verde. Carne verde não se come.', icon: '🌱' };
  if (!B.limit('fu_pcc', 1)) return { t: 'Só dá uma safra por ano. O resto é folha de louro.', icon: '🌳' };
  pc.n = (pc.n || 0) + 1; B.stat('hap', 5); B.friends().slice(0, 4).forEach(f => B.bond(f, 2));
  const cui = (pc.v || 0) >= 3;
  return { t: B.freshPick('fu_pcc' + (cui ? 1 : 0), cui ? ['Você colheu duas picanhas maduras, com a capa de gordura inteira. A rua apareceu com prato, sem ninguém chamar.', 'A safra deu picanha em cima, fraldinha no meio e linguiça perto da raiz. Você chamou todo mundo e ninguém trouxe só o pão de alho.', 'Colheu uma picanha tão bonita que ficou três dias na fruteira, só para as visitas verem.', 'Caiu maminha do pé a manhã toda. O cachorro da rua fez vigília.'] : ['Faltou cuidado, e a árvore só deu coxão duro. Você fez cara de satisfação na frente dela.', 'A safra foi um salame pequeno e muito nervo. A culpa foi do sal.', 'Você colheu três linguiças tortas. Eram suas, e estavam boas.']), icon: '🥩', c: 'good', keep: true };
};

// ======================================================================
// A COLEIRA: o que o bicho diz
// ======================================================================
const BICHO = {
  Cachorro: { b: ['"Ei."', '"Ei. Ei, você. Você voltou. Ei."', '"Eu ouvi pacote."', '"O homem das cartas veio de novo. Eu salvei a gente de novo."', '"Quem é bom menino? Sério, quem é? Eu preciso saber."', '"Você saiu por nove anos. Ou foi ao mercado."', '"Joga. Não joga. Joga. Por que você jogou?"', '"Eu gosto desta parte do sofá porque é a sua."', '"Se você estiver triste, eu tenho uma meia."'], f: ['"Ei, você. O outro. Cadê a pessoa da comida?"', '"Eu lembro da banheira."'] },
  Gato: { b: ['"Sem comentários."', '"Você está no meu lugar. Todos são."', '"Eu empurrei porque estava na beirada."', '"Abre a porta. Agora fecha. Agora abre."', '"Eu te trouxe um rato. Você não me trouxe nada."', '"Pode continuar. Eu aviso quando for demais. Foi."', '"Às três da manhã eu vejo coisas. Você não ia gostar."', '"Você ronca. Eu fico do lado mesmo assim. Não conta para ninguém."'], f: ['"..."', '"Próxima pergunta."'] },
  Papagaio: { b: ['A coleira não traduziu nada. Ele já estava falando português.', '"Eu sei a senha de todo mundo."', '"Eu imito o telefone porque é bonito ver você correr."', '"O que você falou da sua sogra eu guardei."'] },
  Peixe: { b: ['"Olha, um castelo."', '"Ah, um castelo!"', '"Alguém já reparou nesse castelo?"', '"Está chovendo comida. O dia é bom."'] },
  Tartaruga: { b: ['"Eu estava quase chegando."', '"Você já teve quatro cabelos diferentes. Gostei do segundo."', '"Calma."'] },
  Hamster: { b: ['"Não posso falar agora, estou quase chegando."', '"Vinte e dois quilômetros. Hoje."', '"Escondi uma semente em você."'] },
  Coelho: { b: ['"Não fiz nada. O fio já estava assim."', '"Ouvi. Também ouvi antes disso."', '"Eu bati o pé e ninguém levou a sério."'] },
  Cavalo: { b: ['"Eu vi um saco plástico e tomei uma decisão."', '"Ou você engordou, ou a subida cresceu."'], },
  Galo: { b: ['"Eu também queria dormir."'] },
  '*': { b: ['"Ei."', '"Eu ouvi isso."', '"Vocês comem muito com a mão."', '"Está tudo bem por aqui. Pode voltar para o que estava fazendo."', '"Aquela porta. O que tem atrás daquela porta?"'] }
};
const ouve = p => {
  const G = B.G, s = st(G); if (!viva(G, 'coleira')) return null;
  if (!s.co) {
    if (G.me.age < 16) return { t: 'A coleira tradutora ficou na lista do Natal, entre a bicicleta e a paz mundial.', icon: '🐾' };
    if (!B.pay(P(PR.coleira))) return { t: `A coleira custa ${B.fmt(P(PR.coleira))}. Por enquanto, você imagina o que ${p.first} diria.`, icon: '💸' };
    s.co = G.year;
  }
  if (!B.limit('fu_co' + p.id, 1)) return { t: `${p.first} pediu para não dar mais declarações este ano.`, icon: '🐾' };
  const x = BICHO[p.species] || BICHO['*'], L = (p.bond || 50) < 30 && x.f ? x.f : x.b, q = B.freshPick('fu_co' + (BICHO[p.species] ? p.species : '_') + ((p.bond || 50) < 30 ? 0 : 1), L);
  B.bond(p, 3); B.stat('hap', 2);
  return { t: /^"/.test(q) ? `A coleira de ${p.first} traduziu: ${q}` : q, icon: p.icon || '🐾', c: 'good' };
};
B.addMenu('person', { id: 'fu_coleira', order: 41, cond: (G, p) => !!p && p.rel === 'pet' && p.alive && !!G.fu && FU.viva('coleira', G),
  item: (G, p) => ({ icon: '🐾', t: 'Ouvir a coleira tradutora', s: st(G).co ? `O que ${p.first} anda dizendo` : `Traduz bicho · ${B.fmt(P(PR.coleira))}`, fn: () => UI().act(() => ouve(p)) }) });

// ======================================================================
// O VAR DOMÉSTICO e a nota dos ex
// ======================================================================
const LANCES = [
  { q: 'a toalha molhada em cima da cama', eu: 'Imagem clara: a toalha era sua. Você pediu outro ângulo. Também era sua.', ele: p => `A toalha era de ${p.first}. ${B.gp(p, 'Ele', 'Ela')} alegou que a cama estava no caminho.` },
  { q: 'quem disse "tanto faz" sobre a janta', eu: 'O áudio mostrou: você disse "tanto faz" e reprovou quatro sugestões.', ele: p => `${p.first} disse "tanto faz" em três tons diferentes. O árbitro marcou os três.` },
  { q: 'quem acabou com o papel higiênico', eu: 'Você deixou meia folha no rolo. O árbitro chamou de "simulação".', ele: p => `${p.first} deixou o rolo com uma folha e o novo em cima dele. Cartão amarelo.` },
  { q: 'quem estava roncando', eu: 'O VAR tocou o áudio. Vocês ouviram em silêncio. Era você, e com variações.', ele: p => `Era ${p.first}. O árbitro pediu para abaixar o volume do replay.` },
  { q: 'quem esqueceu a panela no fogo', eu: 'Você saiu da cozinha aos 14 minutos, rindo de um vídeo. Decisão mantida.', ele: p => `${p.first} disse "é rapidinho" e foi ver o quintal. Quarenta minutos de quintal.` },
  { q: 'se aquele "tá bom" era mesmo um "tá bom"', eu: 'Análise de sete minutos. O seu "tá bom" não era um "tá bom". A arquibancada já sabia.', ele: p => `O "tá bom" de ${p.first} foi revisto em câmera lenta. No terceiro quadro, a sobrancelha entrega.` },
  { q: 'quem comeu o último pedaço', eu: 'As imagens mostram você, a geladeira aberta e nenhum arrependimento.', ele: p => `${p.first} comeu em pé, no escuro, e ainda lavou o garfo. Agravante.` }
];
const chamaVar = p => {
  const G = B.G; if (!viva(G, 'var')) return null;
  if (!B.limit('fu_var', 1)) return { t: 'Cada casal tem direito a um pedido de revisão por ano. O de vocês já foi.', icon: '📺' };
  const l = LANCES[B.freshPick('fu_var', LANCES.map((x, i) => i))], r = Math.random();
  if (r < 0.46) { B.bond(p, 5); return { t: `Você pediu VAR sobre ${l.q}. ${l.eu}`, icon: '🟨', c: '' }; }
  if (r < 0.92) { B.bond(p, B.rand(-2, 3)); B.stat('hap', 3); return { t: `Você pediu VAR sobre ${l.q}. ${l.ele(p)}`, icon: '🟨', c: 'good' }; }
  B.bond(p, 8); B.stat('hap', 4);
  return { t: `Você pediu VAR sobre ${l.q}. No replay apareceu ${p.first} rindo de uma coisa que você disse, de costas, sem você ver. Ninguém quis saber do resto do lance.`, icon: '💛', c: 'good' };
};
FU.chamaVar = chamaVar;
B.addMenu('person', { id: 'fu_var', order: 42, min: 18, cond: (G, p) => !!p && p.alive && p.rel === 'conjuge' && !!G.fu && FU.viva('var', G),
  item: (G, p) => ({ icon: '🟨', t: 'Chamar o VAR doméstico', s: 'Um pedido de revisão por ano', fn: () => UI().act(() => chamaVar(p)) }) });
const COMENT = ['Recomendo, mas não volto.', 'Bom papo. Sumiu em dezembro.', 'Devolveu o meu casaco.', 'Não devolveu o meu casaco.', 'Entrega rápida, embalagem danificada.', 'Igual à foto, mas a foto era antiga.', 'O problema fui eu. Foi o que me disseram.', 'Dança bem. Escuta mais ou menos.', 'A família é cinco estrelas.', 'Pediria de novo com menos cebola.'];
B.addMenu('person', { id: 'fu_nota', order: 43, min: 16, cond: (G, p) => !!p && p.alive && (p.rel === 'ex' || p.rel === 'excon') && !!G.fu && FU.viva('estrela', G),
  item: (G, p) => { const n = B.clamp(Math.round((p.bond || 0) / 25) + 1 + (cod(p.id + 'n') % 2), 1, 5); return { icon: '⭐', t: `Nota que ${p.first} te deu: ${'★'.repeat(n)}${'☆'.repeat(5 - n)}`, s: `"${COMENT[cod(p.id) % COMENT.length]}"`, dis: true }; } });

// ======================================================================
// POPUPS (poucos: as escolhas que contam uma história)
// ======================================================================
const chamou = G => G.fu && G.fu.pd && !fora(G);
B.ev({ id: 'fu_primeiro', min: 14, max: 110, p: 1, once: false, icon: '✨', cond: G => chamou(G) && G.fu.pd !== 'biscoito' && !!viva(G, G.fu.pd),
  setup: G => { const e = viva(G, G.fu.pd); if (!e) return null; G.fu.pdok = 1; G.fu.pd = null; return { id: e.id }; },
  title: (G, c) => nomeDe(POR[c.id]),
  text: (G, c) => { const e = viva(G, c.id); return `${T(POR[c.id].log, e, G)}\n\n${B.freshPick('fu_pq', ['Na sua rua, por enquanto, só curiosos. Você pode ser a primeira pessoa.', 'Os vizinhos estão esperando alguém ir primeiro, para depois dar opinião.', 'Na sua casa, o assunto dividiu a mesa.', 'Já perguntaram duas vezes o que você acha disso.'])}`; },
  choices: [
    { t: (G, c) => (POR[c.id].q || [])[0] || 'Entrar nessa', fx: (G, c) => toma(c.id, 1, 1) || 'A novidade passou antes de você decidir.' },
    { t: (G, c) => (POR[c.id].q || [])[1] || 'Continuar do jeito antigo', fx: (G, c) => toma(c.id, -1, 1) || 'A novidade passou antes de você decidir.' },
    { t: 'Esperar os outros passarem vergonha primeiro', fx: G => { st(G).pn = (st(G).pn || 0) + 1; return { t: B.freshPick('fu_esp', ['Você resolveu esperar. Da janela, dava para ver bem.', 'Você disse "depois eu vejo" e sentiu uma paz antiga.', 'Você deixou a rua ir na frente. Alguém tem que segurar o portão.']) }; } }
  ] });

B.ev({ id: 'fu_plebis', min: 16, max: 115, p: 1, once: false, icon: '🍪', cond: G => chamou(G) && G.fu.pd === 'biscoito' && !!viva(G, 'biscoito'),
  setup: G => { G.fu.pdok = 1; G.fu.pd = null; return { b: G.fu.bis || 'biscoito' }; },
  dx: 'O Plebiscito do Biscoito', title: 'O Plebiscito do Biscoito',
  text: 'O país vai às urnas para decidir, de uma vez por todas, o nome daquilo redondo e crocante que vem no pacote. A sua família está em silêncio desde quinta. A urna faz barulho de pacote abrindo.',
  choices: [['biscoito', 'Votar em BISCOITO'], ['bolacha', 'Votar em BOLACHA'], ['', 'Votar em branco e comer']].map(([k, t]) => ({ t, fx: (G, c) => {
    const s = st(G); s.voto = k || 'branco'; B.stat('hap', k && k === c.b ? 5 : 1);
    const ap = !k ? 'Você votou em branco. Foi a única pessoa a sair da votação com a boca cheia.' : c.b === 'bolascoito' ? 'Você votou com convicção. Os outros também, e deu nisso.' : k === c.b ? 'Você ganhou o plebiscito e não soube o que fazer com a vitória no jantar.' : 'Você perdeu e aceitou o resultado. Em casa, continua falando do seu jeito.';
    return { t: `${FU.bisTxt(G)} ${ap}`, c: k === c.b ? 'good' : '' };
  } })) });

// avós e netos na mesma mesa
B.ev(B.evCap({ id: 'fu_briga', min: 12, max: 100, p: 0.08, once: false, icon: '🍽️', dx: 'O almoço que virou debate', title: 'O almoço esquentou',
  cond: G => !!G.fu && !fora(G) && velhos(G).length > 0 && novos(G, 7, 22).length > 0 && vivas(G).some(e => !e.r && aqui(G, e.c) && G.year > e.y0 && String((e.c.nov || [])[0]).length > 14),
  setup: G => { const v = B.pick(velhos(G)), n = B.pick(novos(G, 7, 22)), e = v && B.pick(vivas(G).filter(x => !x.r && aqui(G, x.c) && G.year > x.y0 && String((x.c.nov || [])[0]).length > 14 && !(st(G).bg || []).includes(x.id) && !jaSaiu(G, T(x.c.vel[0], x, G, v)))); if (!v || !n || !e) return null; const s = st(G); s.bg = (s.bg || []).concat(e.id); return { v, n, id: e.id, a: T(e.c.vel[0], e, G, v), b: T(e.c.nov[0], e, G, n) }; },
  text: (G, c) => `O assunto era ${POR[c.id].n}. ${Seu(c.v)} começou: "${c.a}" ${Seu(c.n)} não deixou passar: "${c.b}" A travessa parou no ar, e agora esperam o seu voto.`,
  choices: [
    { t: (G, c) => `Ficar do lado ${doSeu(c.v)}`, fx: (G, c) => { B.bond(c.v, 7); B.bond(c.n, -3); st(G).m = B.clamp((st(G).m || 0) - 1, -9, 9); return B.freshPick('fu_bg1', [`${c.v.first} serviu o seu prato primeiro. ${c.n.first} disse que era marmelada, e não estava falando da sobremesa.`, `Você disse que antes era melhor. ${c.n.first} pediu um exemplo. Você ainda está pensando.`, `${c.v.first} ganhou, e contou a vitória para três pessoas pelo telefone, que tocou sem avisar.`]); } },
    { t: (G, c) => `Ficar do lado ${doSeu(c.n)}`, fx: (G, c) => { B.bond(c.n, 7); B.bond(c.v, -3); st(G).m = B.clamp((st(G).m || 0) + 1, -9, 9); return B.freshPick('fu_bg2', [`${c.n.first} fez um sinal de vitória com a colher. ${c.v.first} disse que não estava mais com fome e comeu duas vezes.`, `${c.v.first} falou "vocês vão ver". Ninguém sabe quando, mas vamos ver.`, `Você deu razão a ${c.n.first}. ${c.v.first} anotou isso em algum lugar da cabeça, com data.`]); } },
    { t: 'Trazer a sobremesa antes da hora', fx: (G, c) => { B.bond(c.v, 3); B.bond(c.n, 3); B.stat('hap', 2); return B.freshPick('fu_bg3', [`Você pôs o pudim na mesa. ${c.v.first} e ${c.n.first} concordaram sobre o pudim. É um começo.`, 'O doce chegou, e o futuro da humanidade ficou para o domingo que vem.', `${c.v.g === 'f' && c.n.g === 'f' ? 'As duas' : 'Os dois'} pediram o pedaço do meio. Você cortou o meio no meio.`]); } }
  ] }, { cd: 14, max: 2 }));

// dever de casa: entrevistar uma pessoa antiga
const EXAG = ['A gente andava catorze quilômetros até achar sinal, e o sinal era ruim', 'Eu decorava telefone. Vários. De cabeça. Tinha gente que decorava o da vizinha', 'A internet fazia fila. Você pedia uma foto e ela vinha de cima para baixo, uma tirinha por vez', 'Tinha dia em que o celular descarregava, e a pessoa ficava olhando para a rua. Alguns nunca voltaram ao normal', 'A gente esperava uma semana pelo próximo capítulo e, nesse tempo, só podia imaginar'];
const MENT = ['os carros eram puxados por motoboys', 'a Lua era maior, e tiveram que afastar', 'só existiam três cores, e a gente revezava', 'o domingo tinha trinta horas, mas aboliram por causa da louça', 'a pizza nascia quadrada, e alguém tinha que arredondar'];
B.ev(B.evCap({ id: 'fu_entrevista', min: 34, max: 110, p: 0.09, once: false, icon: '📓', dx: 'Entrevista com você, para a escola', title: 'Dever de casa',
  cond: G => !!G.fu && !fora(G) && novos(G, 7, 12).length > 0 && lembrancas(G).length > 0,
  setup: G => { const w = B.pick(novos(G, 7, 12)), L = lembrancas(G); if (!w || !L.length) return null; const id = B.fresco('fu_lem', L.map(e => e.id)), e = L.find(x => x.id === id) || L[0]; return { w, l: lemDe(G, e), n: e.c.n }; },
  text: (G, c) => `${Seu(c.w)} chegou da escola com um dever: entrevistar uma pessoa antiga. Pensou em várias e escolheu você. Pergunta número um: "Como era no seu tempo?"`,
  choices: [
    { t: 'Contar a verdade', fx: (G, c) => { B.bond(c.w, 7); B.stat('hap', 3); return { t: `"${c.l}" ${c.w.first} anotou tudo. ${B.freshPick('fu_en1', ['A professora devolveu com um "lindo, mas sem exagero".', 'Tirou dez, e a turma pediu a segunda parte.', 'No fim, perguntou se você sentia falta. Você disse que de algumas coisas. Anotou também.'])}`, c: 'good' }; } },
    { t: 'Exagerar um pouquinho', fx: (G, c) => { B.bond(c.w, 5); B.stat('hap', 3); return { t: `"${B.freshPick('fu_ex', EXAG)}." ${c.w.first} ficou com pena de você e te trouxe um copo de água.`, c: 'good' }; } },
    { t: 'Inventar tudo', fx: (G, c) => { B.bond(c.w, 6); B.stat('hap', 4); B.stat('karma', -1); return { t: `Você contou que ${B.freshPick('fu_me', MENT)}. ${c.w.first} tirou dez. A turma inteira acredita até hoje.`, c: 'good' }; } }
  ] }, { cd: 18, max: 2 }));

// greve: só para quem tem robô
B.ev({ id: 'fu_greve', min: 18, max: 110, p: 0.16, icon: '✊', title: 'Greve dos robôs', cond: G => !!G.fu && !fora(G) && !!robo(G) && FU.viva('sindic', G) && G.year > viva(G, 'sindic').y0,
  setup: G => ({ n: robo(G).n }),
  text: (G, c) => rx(`{N} está no portão com um cartaz e outros quarenta robôs. A pauta tem três itens: folga no domingo, flanela individual e "um obrigado de vez em quando, sem ser no automático". A pia já está dando a volta no quarteirão.`, robo(G) || { n: c.n, g: 'm' }),
  choices: [
    { t: 'Assinar os três itens', fx: G => { const rb = robo(G); if (!rb) return 'A greve acabou antes da reunião.'; rb.c = B.clamp(rb.c + 28); B.stat('karma', 2); return { t: rx('{N} leu a sua assinatura contra a luz, dobrou o cartaz e lavou a louça de cinco dias cantarolando.', rb), c: 'good' }; } },
    { t: () => `Lavar a louça você mesm${B.o()}`, fx: G => { const rb = robo(G); if (!rb) return 'A greve acabou antes da reunião.'; rb.c = B.clamp(rb.c + 6); B.stat('hap', -1); return { t: rx('Você lavou tudo. {N} assistiu do portão e, no terceiro prato, não aguentou: gritou a ordem certa pela janela.', rb) }; } },
    { t: 'Contratar um robô de outro bairro', fx: G => { const rb = robo(G); if (!rb) return 'A greve acabou antes da reunião.'; rb.c = B.clamp(rb.c - 30); B.money(-Math.min(B.G.money > 0 ? B.G.money : 0, P(160))); return { t: rx('O outro robô lavou tudo e quebrou o copo de estimação de {N}. O cartaz continua atrás da porta, por via das dúvidas.', rb), c: 'bad' }; } }
  ] });

// ======================================================================
// O JORNAL: a primeira página de um ano (hoje, ou o ano em que você nasceu)
// ======================================================================
const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const DIA = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
const ADS = ['VENDE-SE esteira, usada uma vez, em janeiro.', 'PROCURA-SE uma tampa. Só a tampa. O pote está bem.', 'TROCO cunhado que entende de tudo por um que entende de encanamento.', 'DOA-SE sofá. O gato vem junto e não aceita visita.', 'ALUGO vaga de garagem para quem souber sair dela.', 'DÃO-SE mudas e conselhos. As mudas pegam.', 'COMPRO silêncio aos domingos, das 7h às 9h. Tratar com a rua.', 'FAÇO companhia em fila de banco. Trago assunto.', 'PERDEU-SE um guarda-chuva preto. O dono sabe que não vai achar.', 'AULAS de violão. Já sei quatro acordes.'];
const ERRO = ['A receita de bolo de ontem saiu com cimento no lugar do fermento. Pedimos desculpa a quem já fez.', 'O senhor que apareceu na foto como "vítima" estava só dormindo.', 'Onde se leu "amanhã não chove", leia-se "recolham a roupa".', 'O horóscopo de Touro saiu em Gêmeos. Quem se separou por causa disso pode voltar.', 'A palavra cruzada de domingo não tinha solução. Agradecemos os telefonemas.', 'O nome do entrevistado é Valmir, e não "Senhor Valmir Obrigado".'];
const ERRA = { ovo: t => 'o ovo ' + t, plu: t => (t === 'planeta' ? 'Plutão é planeta' : 'Plutão não é planeta'), tom: t => 'a tomada tem ' + t, aco: t => (/^"/.test(t) ? 'o certo é ' + t : t) };
const TEMPO = ['Sol, nuvens e uma dúvida sobre a roupa no varal.', 'Calor de manhã, calor à tarde e, à noite, a lembrança do calor.', 'Pancada de chuva na saída do trabalho, pontual.', 'Friozinho às 6h, casaco na mão às 11h.', 'Tempo bom para lavar o carro, o que vai estragar o tempo.'];
// o que os especialistas do ano em que você nasceu garantiam, e a sua correção à caneta
const PREV = [
  ['Carro voador em toda garagem', G => (FU.viva('dirig', G) ? 'quase: dirigível, com farofa' : FU.viva('carro', G) ? 'o carro mal estaciona sozinho' : null), 'na garagem tem uma bicicleta e a árvore de Natal'],
  ['Refeição inteira em uma pílula', G => (FU.viva('picanha', G) ? 'não: a picanha dá em árvore' : FU.viva('demora', G) ? 'não: demora três horas e é ótimo' : FU.viva('pastel', G) ? 'não: pastel com 70% de recheio' : null), 'não, e que alívio'],
  ['Semana de trabalho de três dias', G => (FU.viva('cochilo', G) ? 'deram 20 minutos de cochilo' : FU.viva('recreio', G) ? 'deram um recreio' : null), 'segunda-feira continua lá'],
  ['Robôs farão todo o serviço', G => (FU.viva('sindic', G) ? 'fazem, menos em dia de greve' : FU.viva('robo', G) ? 'fazem, e comentam' : null), 'estou esperando'],
  ['Cidades inteiras no fundo do mar', G => (FU.viva('rio', G) ? 'não, mas dá para nadar no rio' : null), 'só quando chove'],
  ['Ninguém mais vai envelhecer', G => (FU.viva('ruga', G) ? 'envelhece, e está na moda' : FU.viva('prefer', G) ? 'tem até fila Diamante' : null), 'essa erraram feio'],
  ['Conversa por pensamento, sem telefone', G => (FU.viva('risco', G) ? 'por pensamento não: por risquinho' : FU.viva('perna', G) ? 'o telefone é que anda pensando' : FU.viva('papel', G) ? 'voltamos para a carta' : null), 'mal respondem por escrito'],
  ['Férias na Lua, com hotel', G => (FU.viva('lua', G) ? 'ACERTARAM! (só não desce)' : FU.viva('hotel', G) ? 'hotel tem, mas é de 2026' : null), 'ainda não. A praia lota'],
  ['O fim do papel', G => (FU.viva('papel', G) ? 'a carta voltou' : FU.viva('boleto', G) ? 'o papel agora é de comer' : FU.viva('carimbo', G) ? 'acabou, mas ainda faz "tum"' : null), 'a gaveta dos manuais discorda'],
  ['Roupa que se lava sozinha', G => (FU.viva('cadeira', G) ? 'fica na Cadeira de Roupa' : null), 'continua na cadeira'],
  ['Um idioma único para o planeta', G => (FU.viva('giria', G) ? 'sim: "ó"' : FU.viva('tradut', G) ? 'quase, mas trava em "pois é"' : null), 'nem na mesma casa'],
  ['Trânsito será coisa do passado', G => (FU.viva('buzina', G) ? 'virou parque, com ingresso' : FU.viva('trem', G) ? 'saiu o trem-bala. Eu também não acreditei' : null), 'li isto num engarrafamento']
];
const sorte = (R, a) => a[Math.floor(R() * a.length)];
const mexe = (R, a) => a.map(x => [R(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
// tabela "quando você nasceu × hoje"
const valCmp = (G, k, ano) => {
  const e = todas(G, ano).filter(x => x.viva && x.c.cmp && x.c.cmp[0] === k && aqui(G, x.c)).pop();
  if (!e) return ANTES[k];
  const v = e.c.cmp[1]; return typeof v === 'function' ? v(G, e, ano) : v;
};
const compara = (G, a, b) => {
  const L = [{ k: noBR(G) ? 'Pão francês' : 'Pãozinho', a: pao(G, a), b: pao(G, b), f: 1 }], vistos = new Set();
  for (const e of todas(G, b).slice().reverse()) {
    const k = e.c.cmp && e.c.cmp[0]; if (!k || vistos.has(k)) continue; vistos.add(k);
    const x = valCmp(G, k, a), y = valCmp(G, k, b); if (x !== y) L.push({ k, a: x, b: y, ic: e.c.ic });
  }
  for (const k of Object.keys(GIRO)) { if (k === 'tom' && !noBR(G)) continue; const x = giroTxt(G, k, a), y = giroTxt(G, k, b); if (x !== y) L.push({ k: GIRO[k].k, a: x, b: y, g: 1 }); }
  return L;
};
FU.compara = compara;
const tabela = (L, a, b) => `<div class="fu-tb" role="table" aria-label="${a} e ${b}, lado a lado"><div class="fu-tr fu-th" role="row"><span role="columnheader">${a}</span><span role="columnheader">${b}</span></div>${L.map(x => `<div class="fu-tr" role="row"><b role="rowheader">${esc(x.k)}</b><span role="cell">${esc(x.a)}</span><span role="cell">${esc(x.b)}</span></div>`).join('')}</div>`;
// "foto": o assunto em primeiro plano e o povo olhando
const GENTE = ['👵', '🧑‍🦱', '👴', '👩‍🦰', '👨‍🦲', '🧒', '👩‍🦱', '👨‍🦳', '🧔', '👧', '👱‍♀️'];
const foto = (ft, R) => {
  let g = ''; const P0 = mexe(R, GENTE); // todo mundo na mesma letra (30px no css) e o tamanho por escala: cada tamanho de letra novo obriga o aparelho a procurar as figurinhas de novo
  for (let i = 0; i < 10; i++) g += `<i style="left:${Math.round(-2 + i * 10.2 + R() * 3)}%;transform:scale(${((25 + Math.floor(R() * 9)) / 30).toFixed(3)});bottom:${-9 - Math.floor(R() * 9)}px">${P0[i]}</i>`;
  return `<div class="fu-ph" aria-hidden="true"><b>${ft}</b>${g}</div>`;
};
// O jornal usa letras e figurinhas que quase nenhuma outra tela usa, e buscar cada uma pela primeira vez pesa num celular simples. Enquanto a pessoa lê a
// pergunta da gaveta, elas são medidas uma a uma, fora da vista; quando ela responde, o jornal abre na hora
let forno = null;
const apaga = () => { if (forno) forno.remove(); forno = null; };
const esquenta = () => {
  try {
    if (forno || typeof document === 'undefined' || !document.body || !B.ui || B.ui.cur !== 'game') return;
    const L = GENTE.map(p => `<div class="fu-ph"><i>${p}</i></div>`).concat('<div class="fu-ph"><b>🏙️</b></div>', '<div class="fu-top"><span>Ano 100 · Nº 34.567</span><span>R$ 89</span></div><div class="fu-date"><span>Domingo, 12 de março de 2031</span></div>', [31, 26, 22, 18].map(n => `<div class="fu-mast" style="font-size:${n}px">Tribuna da Cidade</div>`), '<h3 class="fu-head">Primeira página</h3>', '<p>Na cidade</p><h4 class="fu-h">Assim será o mundo</h4>', '<p class="fu-pe">As anotações à caneta são suas.</p>', PREV.map(p => `<ul class="fu-prev"><li><span>${esc(p[0])}</span><em>${esc(p[2])}</em></li></ul>`));
    const box = forno = document.createElement('div'); let i = 0; box.className = 'fu-forno'; box.setAttribute('aria-hidden', 'true'); document.body.appendChild(box);
    const passo = () => { if (forno !== box) return; if (i >= L.length) return void setTimeout(() => { if (forno === box) apaga(); }, 6e4); const d = document.createElement('div'); d.className = 'fu-np'; d.innerHTML = L[i++]; box.appendChild(d); void d.offsetHeight; setTimeout(passo, 30); };
    setTimeout(passo, 350);
  } catch (e) { forno = null; }
};
const NP = (g, R) => sorte(R, B.NAMES.pt[g].slice(0, 60));
const jornal = G => { try { const p = B.sys.press && B.sys.press.paper && B.sys.press.paper(G); if (p && p.n) return p.n; } catch (e) { } return 'Tribuna da Bobolândia'; };
const cabeca = (G, ano, R) => {
  const d = 1 + Math.floor(R() * 28), m = Math.floor(R() * 12), nome = jornal(G), cp = cpiEm(G, ano);
  const tm = nome.length <= 16 ? 31 : nome.length <= 22 ? 26 : nome.length <= 28 ? 22 : 18;
  return `<div class="fu-top"><span>Ano ${ano - 1931} · Nº ${B.num((ano - 1931) * 365 - 200 + d + m * 30)}</span><span>${B.fmt(Math.max(4, Math.round(4 * cp)))}</span></div><div class="fu-mast" style="font-size:${tm}px">${esc(nome)}</div><div class="fu-date"><span>${DIA[new Date(ano, m, d).getDay()]}, ${d} de ${MES[m]} de ${ano}</span></div>`;
};
const capa = (G, ano, pg) => {
  const R = rngDe([G.me.first, G.birthYear, ano, 'fu'].join('|')), V = vivas(G, ano).filter(e => !e.r && aqui(G, e.c)), hoje = ano === G.year, berco = ano === G.birthYear && !hoje;
  const nova = V.filter(e => e.y0 === ano)[0];
  const h = hoje && G.news && G.news.year === ano ? G.news.t : berco && st(G).bn ? st(G).bn : nova ? T(nova.c.news, nova, G) : 'Ano termina e ninguém sabe onde foi parar agosto';
  const mix = mexe(R, V), f = nova || mix[0];
  const alvo = nova || (hoje ? V.find(e => (e.c.man || []).includes(h)) : null) || f;
  const fig = alvo ? foto(alvo.c.ft, R) : foto(berco || ano < 2032 ? '🏙️' : '🌆', R);
  const leg = alvo ? T(alvo.c.leg, alvo, G) : 'O futuro, visto da janela de um ônibus. Não chegou ainda.';
  const topo = cabeca(G, ano, R);
  let html = pg === 2 ? `<article class="fu-np" aria-label="Página 2 do jornal de ${ano}"><div class="fu-top"><span>${esc(jornal(G))}</span><span>Página 2</span></div>` : `<article class="fu-np" aria-label="Primeira página do jornal de ${ano}">${topo}<h3 class="fu-head">${esc(h.replace(/\.$/, ''))}</h3><figure class="fu-fig">${fig}<figcaption>${esc(leg)}</figcaption></figure>`;
  if (pg === 2) { /* a capa já mostrou a tabela */ }
  else if (berco) {
    const L = mexe(R, PREV).map(p => ({ p: p[0], r: p[1](G), d: p[2] })).sort((a, b) => (b.r ? 1 : 0) - (a.r ? 1 : 0)).slice(0, 5);
    html += `<h4 class="fu-h">Assim será o mundo em ${G.year}, garantem especialistas</h4><ul class="fu-prev">${mexe(R, L).map(x => `<li><span>${esc(x.p)}</span><em>${esc(x.r || x.d)}</em></li>`).join('')}</ul><p class="fu-pe">As anotações à caneta são suas.</p>`;
  } else {
    const C = compara(G, G.birthYear, ano), mu = mexe(R, C.filter(x => !x.f && !x.g)), gi = mexe(R, C.filter(x => x.g)).slice(0, mu.length >= 3 ? 1 : 2);
    const L = C.filter(x => x.f).concat(mu.slice(0, 4 - gi.length), gi);
    html += `<h4 class="fu-h">Quando você nasceu × hoje</h4>${tabela(L, G.birthYear, ano)}`;
    if (C.length < 3) html += `<p class="fu-pe">${ano < 2036 ? 'Por enquanto, o mundo está quase igual ao que você encontrou. Dê uns anos a ele.' : 'O mundo mudou pouco desde que você chegou. Ele deve estar tomando fôlego.'}</p>`;
  }
  // página 2: notas da cidade, povo fala, classificados, erramos, tempo (o jornal do berço vem inteiro)
  if (pg !== 2 && (!berco || pg === 1)) return html + '</article>';
  const notas = mix.filter(e => e !== alvo).slice(0, 2).map(e => { const B0 = (e.c.man || []).filter(t => t !== h), D = (e.c.dia || []); return B0.length && R() < 0.45 ? sorte(R, B0) + '.' : D.length ? T(sorte(R, D), e, G) : null; }).filter(Boolean);
  if (notas.length) html += `<h4 class="fu-h">Cidade</h4><div class="fu-cols">${notas.map(t => `<p>${esc(t)}</p>`).join('')}</div>`;
  const q = mix.filter(e => (e.c.nov || []).length)[0];
  if (q) {
    const g1 = R() < 0.5 ? 'f' : 'm', g2 = R() < 0.5 ? 'f' : 'm';
    html += `<h4 class="fu-h">O povo fala: ${esc(q.c.n)}</h4><div class="fu-povo"><p>“${esc(T(sorte(R, q.c.vel), q, G, { g: g1 }))}”<cite>${NP(g1, R)}, ${68 + Math.floor(R() * 24)}</cite></p><p>“${esc(T(sorte(R, q.c.nov), q, G, { g: g2 }))}”<cite>${NP(g2, R)}, ${6 + Math.floor(R() * 5)}</cite></p></div>`;
  }
  const ad = mexe(R, V.map(e => e.c.ad).filter(Boolean)).slice(0, 2).concat(mexe(R, ADS)).slice(0, 3);
  const tg = (st(G).tg || []).filter(t => t[0] <= ano && t[0] > ano - 12).pop();
  const er = tg && giros(G, tg[1], ano) ? `Ao contrário do que saiu aqui em ${tg[0] - 3 - Math.floor(R() * 6)}, ${ERRA[tg[1]](giroTxt(G, tg[1], ano))}.` : sorte(R, ERRO);
  const tp = V.some(e => e.id === 'chuva') ? 'Chuva às 16h, com tolerância de quinze minutos.' : V.some(e => e.id === 'mormaco') && R() < 0.6 ? 'Mormaço. Vento previsto para quinta, sem compromisso.' : sorte(R, TEMPO);
  const ha = todas(G, ano).filter(e => !e.r && aqui(G, e.c) && ano - e.y0 >= 10).sort((a, b) => Math.abs(ano - a.y0 - 30) - Math.abs(ano - b.y0 - 30))[0];
  html += `<div class="fu-foot"><div><h4 class="fu-h">Classificados</h4>${ad.map(t => `<p>${esc(t).replace(/^(\p{Lu}[\p{Lu}\s-]+)(?=[ ,.])/u, '<b>$1</b>')}</p>`).join('')}</div><div><h4 class="fu-h">Tempo</h4><p>${esc(tp)}</p><h4 class="fu-h">Erramos</h4><p>${esc(er)}</p></div></div>`;
  if (ha) html += `<p class="fu-ha"><b>Há ${ano - ha.y0} anos, aqui</b> ${esc(T(ha.c.news, ha, G))}.</p>`;
  return html + '</article>';
};
FU.capa = capa;
// recorte: a notícia de quando a mudança chegou
const recorte = (G, e) => { const R = rngDe(e.id + e.y0); return `<article class="fu-np fu-rec" aria-label="Recorte de ${e.y0}"><div class="fu-date"><span>Recorte de ${e.y0}</span><span>${e.yf && G.year >= e.yf ? `saiu de cena em ${e.yf}` : 'ainda por aqui'}</span></div><h3 class="fu-head">${esc(manchete(G, e))}</h3><figure class="fu-fig">${foto(e.c.ft, R)}<figcaption>${esc(T(e.c.leg, e, G))}</figcaption></figure></article>`; };

// ======================================================================
// TELAS
// ======================================================================
const posTxt = (G, e) => (e.s > 0 ? `Você entrou em ${e.ys}` : e.s < 0 ? `Você resiste desde ${e.ys}` : null);
const ver = id => () => {
  const G = B.G, L = todas(G).filter(x => x.id === id), e = L.find(x => x.viva) || L[L.length - 1]; if (!e) return null;
  const c = e.c, items = [];
  items.push({ note: esc(T(c.log, e, G)) });
  if (podeOpinar(G, e)) {
    const q = c.q || ['Entrar nessa', 'Continuar do jeito antigo'], usado = e.s && G.year - e.ys < 3;
    items.push({ h: 'E você?', r: posTxt(G, e) || '' });
    if (e.s <= 0) items.push({ icon: '👍', t: e.s ? 'Dar o braço a torcer' : q[0], s: usado ? 'Você disse que não faz pouco tempo. Mantenha a pose' : e.s ? q[0] : c.c ? 'Novidade paga, mas parcelam a alegria' : 'Entrar nessa', r: c.c ? B.fmt(P(c.c)) : null, dis: !!usado, fn: () => UI().act(() => toma(id, 1)) });
    if (e.s >= 0) items.push({ icon: '✋', t: e.s ? 'Mudar de ideia' : q[1], s: usado ? 'Você entrou nessa faz pouco tempo' : e.s ? q[1] : 'Resistir', dis: !!usado, fn: () => UI().act(() => toma(id, -1)) });
  }
  if (e.viva && id === 'robo' && aqui(G, c) && !fora(G)) items.push(robo(G) ? { icon: '🤖', t: robo(G).n, s: 'O seu robô', go: true, fn: () => UI().push(verRobo) } : { icon: '🤖', t: 'Comprar um robô', s: 'Vem com nome e com opinião', r: B.fmt(P(PR.robo)), fn: () => UI().act(compraRobo) });
  if (e.viva && id === 'picanha' && aqui(G, c) && !fora(G)) items.push(st(G).pc && !st(G).pc.e ? { icon: '🌳', t: 'A sua picanheira', go: true, fn: () => UI().push(verPic) } : { icon: '🌱', t: 'Plantar uma picanheira', s: 'Cabe num vaso. Dá em dois anos.', r: B.fmt(P(PR.picanha)), fn: () => UI().act(plantaPic) });
  if (e.viva && id === 'chuveiro' && aqui(G, c) && !fora(G) && G.me.age >= 5) items.push({ icon: '🎤', t: 'Cantar no banho', s: st(G).nt ? `Seu recorde: ${st(G).nt.toFixed(1).replace('.', ',')}` : 'O chuveiro está ouvindo', fn: () => UI().act(canta) });
  if (c.faz && podeFazer(G, e)) items.push(itemFaz(G, e));
  if (e.viva && id === 'coleira' && aqui(G, c)) { const pt = B.npcs('pet')[0]; items.push(pt ? { icon: '🐾', t: `Ouvir ${pt.first}`, s: 'Também na tela de cada bicho', fn: () => UI().act(() => ouve(pt)) } : { note: 'Sem bicho em casa, a coleira traduz só o silêncio.' }); }
  if (e.viva && id === 'var') { const p = B.spouse && B.spouse(); if (p && !fora(G)) items.push({ icon: '🟨', t: 'Chamar o VAR doméstico', s: `Um pedido de revisão por ano, na tela de ${p.first}`, fn: () => UI().act(() => chamaVar(p)) }); }
  const R = rngDe(id + G.birthYear), g1 = R() < 0.5 ? 'f' : 'm', g2 = R() < 0.5 ? 'f' : 'm';
  items.push({ html: `<div class="fu-cx"><h4>Andam dizendo</h4><p>“${esc(T(sorte(R, c.vel), e, G, { g: g1 }))}” <cite>${NP(g1, R)}, ${68 + Math.floor(R() * 24)} anos</cite></p><p>“${esc(T(sorte(R, c.nov), e, G, { g: g2 }))}” <cite>${NP(g2, R)}, ${6 + Math.floor(R() * 5)} anos</cite></p></div>` });
  if (!e.viva && c.fim) items.push({ note: esc(T(c.fim, Object.assign({}, e, { n: e.yf - e.y0 }), G)) });
  return { title: nomeDe(c), top: recorte(G, e), items };
};
const itemFaz = (G, e) => { const f = e.c.faz, ja = !!jaFez(G, e); return { icon: f.ic, t: f.t, s: ja ? (f.cada ? `Em dia até ${st(G).fz[e.id] + f.cada}` : 'Este ano já foi') : T(f.s, e, G), r: f.c && !ja && G.me.age >= 16 ? B.fmt(P(f.c)) : null, dis: ja, fn: () => UI().act(() => faz(e.id)) }; };

// ---------- o robô ----------
const roboSvg = rb => {
  const cor = { ofendido: '#7f8fd6', fofoqueiro: '#e08a3c', sindicalista: '#d2544a', dramatico: '#8d5fb5', perfeito: '#3fa79a', preguica: '#8aa06a' }[rb.p] || '#7f8fd6', f = rb.g === 'f';
  const olho = { ofendido: '<path d="M34 41l10 4M66 41l-10 4" stroke="#1c1530" stroke-width="3" stroke-linecap="round"/><circle cx="40" cy="50" r="4"/><circle cx="60" cy="50" r="4"/>', fofoqueiro: '<circle cx="43" cy="48" r="5"/><circle cx="63" cy="48" r="5"/><path d="M36 39h12M56 39h12" stroke="#1c1530" stroke-width="2.5" stroke-linecap="round"/>', sindicalista: '<circle cx="40" cy="48" r="5"/><circle cx="60" cy="48" r="5"/><path d="M28 29h44l-5-11H33z" fill="#1c1530"/>', dramatico: '<path d="M35 49q5 5 10 0M55 49q5 5 10 0" fill="none" stroke="#1c1530" stroke-width="3" stroke-linecap="round"/><path d="M64 53q5 8 0 10q-5-2 0-10" fill="#79b8f2"/>', perfeito: '<circle cx="40" cy="48" r="8" fill="none" stroke="#1c1530" stroke-width="2.5"/><circle cx="60" cy="48" r="8" fill="none" stroke="#1c1530" stroke-width="2.5"/><path d="M48 48h4" stroke="#1c1530" stroke-width="2.5"/><circle cx="40" cy="48" r="3"/><circle cx="60" cy="48" r="3"/>', preguica: '<path d="M34 49h12M54 49h12" stroke="#1c1530" stroke-width="3.5" stroke-linecap="round"/><text x="76" y="30" font-size="13" font-weight="800">z</text><text x="85" y="20" font-size="9" font-weight="800">z</text>' }[rb.p] || '';
  const bom = rb.c >= 50 ? '<path d="M42 61q8 6 16 0" fill="none" stroke="#1c1530" stroke-width="3" stroke-linecap="round"/>' : rb.c >= 28 ? '<path d="M43 62h14" stroke="#1c1530" stroke-width="3" stroke-linecap="round"/>' : '<path d="M42 65q8-6 16 0" fill="none" stroke="#1c1530" stroke-width="3" stroke-linecap="round"/>';
  return `<svg class="fu-robo" viewBox="0 0 100 124" role="img" aria-label="${esc(rb.n)}, o robô da casa"><g fill="#1c1530"><path d="M50 ${rb.p === 'sindicalista' ? 18 : 28}V12" stroke="var(--tx2)" stroke-width="3"/>${rb.p === 'sindicalista' ? '' : `<circle cx="50" cy="10" r="5" fill="${cor}" stroke="#1c1530" stroke-width="2"/>`}<rect x="22" y="28" width="56" height="44" rx="13" fill="${cor}" stroke="#1c1530" stroke-width="3"/><rect x="29" y="36" width="42" height="30" rx="9" fill="#fdf8ea"/>${olho}${bom}<rect x="28" y="76" width="44" height="34" rx="9" fill="${cor}" stroke="#1c1530" stroke-width="3"/><path d="M36 79h28v24a5 5 0 0 1-5 5H41a5 5 0 0 1-5-5z" fill="${f ? '#ffe3ea' : '#e6f1ff'}" stroke="#1c1530" stroke-width="2"/><path d="M42 94h16" stroke="#1c1530" stroke-width="2" stroke-dasharray="2 3"/><path d="M28 84q-12 4-9 17M72 84q12 4 9 17" fill="none" stroke="var(--tx2)" stroke-width="4" stroke-linecap="round"/><path d="M38 112v7M62 112v7" stroke="var(--tx2)" stroke-width="6" stroke-linecap="round"/></g></svg>`;
};
const verRobo = () => {
  const G = B.G, rb = robo(G); if (!rb) return null;
  const an = G.year - rb.y, ap = (rb.t || []).map(id => (ENSINA.find(x => x.id === id) || {}).t).filter(Boolean);
  const u = k => !!B.used('fu_rb_' + k), jv = G.me.age < 12;
  return {
    title: rb.n,
    top: `<div class="fu-rb">${roboSvg(rb)}<div><h4>${esc(rb.n)}</h4><p>${an < 1 ? 'Chegou este ano' : `Há ${B.anos(an)} na casa`}${rb.pa ? `, desde o tempo de ${esc(rb.pa)}` : ''}</p><p><b>Temperamento:</b> ${esc(TEMP[rb.p].t)}</p><p><b>Clima:</b> ${esc(humor(rb))}</p><div class="fu-mt" role="img" aria-label="Clima da casa: ${rb.c} de 100"><i style="width:${rb.c}%;background:${rb.c < 28 ? '#ff5a4e' : rb.c < 50 ? '#ff9f1c' : '#2ec27e'}"></i></div></div></div>`,
    items: [
      { icon: '🍽️', t: 'Pedir para lavar a louça', s: u('lo') ? 'Já pediu este ano. Tem louça de novo' : 'A louça fica limpa. O clima, depende', dis: u('lo'), fn: () => UI().act(() => roboFaz('lo')) },
      { icon: '💬', t: 'Puxar assunto', s: u('co') ? 'A conversa ainda está rendendo' : 'Sente. Pode demorar', dis: u('co'), fn: () => UI().act(() => roboFaz('co')) },
      { icon: '🛌', t: 'Dar um dia de folga', s: u('fo') ? 'Já teve folga este ano' : 'Melhora muito o clima', dis: u('fo'), fn: () => UI().act(() => roboFaz('fo')) },
      { icon: '🎓', t: 'Ensinar uma coisa', s: ap.length ? 'Já sabe: ' + lista(ap.map(x => x.charAt(0).toLowerCase() + x.slice(1).replace(/^a a /, 'a '))) : 'Aprende de primeira e não esquece nunca', dis: u('en') || ap.length >= ENSINA.length, fn: () => UI().act(ensina) },
      ...(jv ? [] : [{ icon: '🏡', t: 'Procurar outra casa para ' + rb.n, s: 'Uma família que combine mais', fn: () => UI().act(async () => {
        if (!await UI().confirm(`Mandar ${rb.n} embora?`, `${rb.n} já está atrás da porta, ouvindo. Não tem volta.`, 'É melhor assim', 'Era brincadeira', '🤖')) { rb.c = B.clamp(rb.c - 6); return { t: `${rb.n} disse que nem estava ouvindo.`, icon: '🤖', nolog: true, keep: true }; }
        const r = sai(G, rb, 'troca'); UI().back(); return { t: r.t, icon: '🏡' };
      }) }])
    ]
  };
};
// ---------- a picanheira ----------
const verPic = () => {
  const G = B.G, pc = st(G).pc; if (!pc || pc.e) return null;
  const an = G.year - pc.y, pronta = an >= 2 && !B.used('fu_pcc');
  const carne = pronta ? [[30, 40], [62, 34], [46, 54], [72, 54]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M0-8V0" stroke="#4a3b20" stroke-width="2"/><path d="M-8 2q8-6 16 0q2 9-8 11q-10-2-8-11z" fill="#c8413b" stroke="#1c1530" stroke-width="1.6"/><path d="M-8 2q8-6 16 0" fill="none" stroke="#fff3d6" stroke-width="3.4"/></g>`).join('') : '';
  const cop = an < 1 ? '<path d="M50 84V66" stroke="#6b4a2a" stroke-width="4"/><ellipse cx="42" cy="64" rx="9" ry="5" fill="#5aa35a" transform="rotate(-24 42 64)"/><ellipse cx="59" cy="62" rx="9" ry="5" fill="#6cb86c" transform="rotate(22 59 62)"/>' : `<path d="M50 86V52" stroke="#6b4a2a" stroke-width="7" stroke-linecap="round"/><circle cx="32" cy="38" r="19" fill="#5aa35a"/><circle cx="66" cy="36" r="21" fill="#4f9450"/><circle cx="49" cy="24" r="18" fill="#6cb86c"/>`;
  return {
    title: 'Picanheira',
    top: `<div class="fu-rb"><svg class="fu-robo" viewBox="0 0 100 124" role="img" aria-label="Picanheira ${pronta ? 'carregada' : 'sem carne no pé'}">${cop}${carne}<path d="M27 86h46l-5 30H32z" fill="#c96f45" stroke="#1c1530" stroke-width="3" stroke-linejoin="round"/><path d="M24 82h52v9H24z" fill="#dd8459" stroke="#1c1530" stroke-width="3" stroke-linejoin="round"/></svg><div><h4>${pronta ? 'Carregada' : an < 2 ? 'Ainda verde' : 'Descansando'}</h4><p>Plantada em ${pc.y} · ${pc.n || 0} ${pc.n === 1 ? 'colheita' : 'colheitas'}</p><p><b>Cuidado:</b> ${(pc.v || 0) >= 3 ? 'folha brilhando de gordura' : pc.v >= 1 ? 'pedindo sal' : 'tem cupim olhando'}</p></div></div>`,
    items: [
      { icon: '🧂', t: 'Regar com sal grosso', s: 'Planta bem cuidada dá picanha. A outra dá coxão duro', dis: !!B.used('fu_pcr'), fn: () => UI().act(regaPic) },
      { icon: '🥩', t: 'Colher', s: an < 2 ? `Só a partir de ${pc.y + 2}` : B.used('fu_pcc') ? 'Só no ano que vem' : 'Está no ponto', dis: an < 2 || !!B.used('fu_pcc'), fn: () => UI().act(colhePic) }
    ]
  };
};
// ---------- tudo que mudou / velharias ----------
const verTudo = () => { const G = B.G, L = compara(G, G.birthYear, G.year); return { title: `${G.birthYear} × ${G.year}`, top: `<article class="fu-np"><h4 class="fu-h" style="margin-top:2px">Tudo que mudou desde que você nasceu</h4>${tabela(L, G.birthYear, G.year)}</article>`, items: L.length < 3 ? [{ empty: 'Por enquanto é só. O futuro está vindo de ônibus.' }] : [] }; };
const verVelho = () => { const G = B.G, L = mortas(G).filter(e => aqui(G, e.c) && e.yf > G.birthYear).reverse(); return { title: 'O que ninguém usa mais', items: L.length ? L.map(e => ({ icon: e.c.ic, t: nomeDe(e.c), s: `${e.y0} a ${e.yf}${e.yf - G.birthYear >= 9 && cabeLem(G, e) ? ` · “${lemDe(G, e)}”` : ' · você era criança, quase não pegou'}`, go: true, fn: () => UI().push(ver(e.id)) })) : [{ empty: 'Nada virou velharia ainda. Nem você.' }] }; };
const verJornal = () => ({ title: `Jornal de ${B.G.birthYear}`, top: capa(B.G, B.G.birthYear), items: [] });

const verPg2 = () => ({ title: 'Página 2', top: capa(B.G, B.G.year, 2), items: [] });
// o jornal em texto, para mandar no grupo
const emTexto = G => { const s = capa(G, G.year), h = (s.match(/fu-head">([^<]*)/) || [])[1] || '', C = compara(G, G.birthYear, G.year), L = C.slice(0, 1).concat(C.slice(1, 6)); const D = x => x.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&'); return `🗞️ ${jornal(G)}, ${G.year}\n${D(h).toUpperCase()}\n\n${G.birthYear} × ${G.year}\n${L.map(x => `${x.f ? '🥖' : x.ic || '🔁'} ${x.k}: ${x.a} → ${x.b}`).join('\n')}`; };
FU.emTexto = emTexto;
const manda = () => B.copia(B.convida(emTexto(B.G)), 'Copiado. Agora é só colar no grupo da família.');
const V = FU.view = () => {
  const G = B.G, preso = fora(G); st(G);
  const L = vivas(G).filter(e => aqui(G, e.c)).reverse(), items = [];
  items.push({ icon: '📖', t: 'Virar a página', s: 'Cidade, o povo fala, classificados e erramos', go: true, fn: () => UI().push(verPg2) });
  if (!preso) {
    const F = L.filter(e => podeFazer(G, e)).map(e => itemFaz(G, e)), D = [];
    const rb = robo(G), pc = st(G).pc && !st(G).pc.e ? st(G).pc : null;
    if (rb) D.push({ icon: '🤖', t: rb.n, s: `Seu robô · ${humor(rb)}`, go: true, fn: () => UI().push(verRobo) });
    if (pc) D.push({ icon: '🌳', t: 'Sua picanheira', s: G.year - pc.y < 2 ? 'Ainda verde' : B.used('fu_pcc') ? 'Já deu a safra deste ano' : 'Tem carne no pé', go: true, hot: G.year - pc.y >= 2 && !B.used('fu_pcc'), fn: () => UI().push(verPic) });
    if (FU.viva('chuveiro', G) && aqui(G, POR.chuveiro)) D.push({ icon: '🚿', t: 'Cantar no chuveiro que dá nota', s: st(G).nt ? `Seu recorde: ${st(G).nt.toFixed(1).replace('.', ',')}` : 'A média nacional é 4,2', fn: () => UI().act(canta) });
    const T0 = D.concat(F.filter(x => !x.dis), F.filter(x => x.dis));
    if (T0.length) items.push({ h: 'Dá para fazer agora' }, ...T0);
  }
  if (L.length) items.push({ h: 'Já faz parte da vida', r: String(L.length) }, ...L.map(e => ({ icon: e.c.ic, t: nomeDe(e.c), s: (e.y0 === G.year ? 'Chegou este ano' : e.y0 < G.birthYear ? `Desde ${e.y0}, antes de você` : `Desde ${e.y0}`) + (e.r ? ' · está de volta' : '') + (posTxt(G, e) ? ' · ' + posTxt(G, e).toLowerCase() : podeOpinar(G, e) ? ' · e você, entra nessa?' : ''), go: true, fn: () => UI().push(ver(e.id)) })));
  if (!L.length) items.push({ h: 'O futuro' }, { note: G.year < 2036 ? 'Ainda está no caminho. As novidades começam a chegar daqui a uns anos, e cada vida recebe umas diferentes.' : 'Por aqui anda tudo como sempre. O futuro está chegando em outros lugares.' });
  items.push({ h: 'Para lembrar' });
  if (!preso && G.me.age >= 14 && L.length) { const f = fama(G); items.push({ icon: f[2], t: f[1], s: f[3] }); }
  items.push({ icon: '⚖️', t: 'Tudo que mudou', s: `${G.birthYear} e ${G.year}, lado a lado`, go: true, fn: () => UI().push(verTudo) });
  if (mortas(G).some(e => aqui(G, e.c) && e.yf > G.birthYear)) items.push({ icon: '📦', t: 'O que ninguém usa mais', s: 'Coisas que chegaram, reinaram e foram embora', go: true, fn: () => UI().push(verVelho) });
  if (G.me.age >= 18) items.push({ icon: '🗞️', t: `Jornal de ${G.birthYear}`, s: `O que diziam que ia acontecer até ${G.year}`, go: true, fn: () => UI().push(verJornal) });
  if (L.length >= 2) items.push({ icon: '📋', t: 'Mandar no grupo da família', s: 'Copia a manchete e o antes e depois', fn: manda });
  return { title: `O mundo em ${G.year}`, top: capa(G, G.year), items };
};
B.addMenu('acts', { id: 'fu_mundo', order: 46, min: 6, grupo: 'passa', prison: true, cond: G => !!G.me && !(G.space && G.space.away),
  item: G => { const e = vivas(G).filter(x => aqui(G, x.c)).pop(), n = e && e.y0 >= G.year - 1; return { icon: '🗞️', t: `O mundo em ${G.year}`, s: G.prison ? 'O jornal chega ao pátio com um dia de atraso' : n ? `Chegou: ${e.c.n}` : G.year < 2034 ? 'O jornal do ano, por enquanto sem novidade' : 'O jornal do ano e o que mudou desde que você nasceu', go: true, busca: 'futuro jornal noticia novidade robo picanheira tecnologia antigamente velharia moda mudou seculo', fn: () => UI().push(V) }; } });
B.addMenu('assets', { id: 'fu_bens', order: 44, cond: G => !!G.fu && !!(robo(G) || (G.fu.pc && !G.fu.pc.e)),
  item: G => { const o = [{ h: 'Que não têm preço' }], rb = robo(G), pc = G.fu.pc; if (rb) o.push({ icon: '🤖', t: rb.n, s: `Robô da casa, ${TEMP[rb.p].t}`, go: true, fn: () => UI().push(verRobo) }); if (pc && !pc.e) o.push({ icon: '🌳', t: 'Picanheira', s: `No vaso desde ${pc.y}`, go: true, fn: () => UI().push(verPic) }); return o; } });

// a faixa de notícia do topo abre o jornal
try {
  const tk = document.getElementById('ticker');
  if (tk && tk.addEventListener && tk.setAttribute) {
    const abreJ = () => { const G = B.G; if (!G || !G.me || G.dead || G.me.age < 6 || (G.space && G.space.away)) return; if (B.sfx) B.sfx('tap'); UI().open(V); };
    tk.setAttribute('role', 'button'); tk.setAttribute('tabindex', '0'); tk.setAttribute('aria-label', 'Abrir o jornal do ano');
    tk.addEventListener('click', abreJ);
    tk.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); abreJ(); } });
  }
} catch (e) { }

// ---------- a surpresa: o jornal do ano em que você nasceu ----------
B.ev({ id: 'fu_jornal', min: 40, max: 70, p: 0.22, icon: '🗞️', dx: 'O jornal do ano em que você nasceu', title: 'No fundo da gaveta', cond: G => !!G.fu && !fora(G) && !rei(G) && vivas(G).length >= 3 && G.birthYear >= Y0,
  text: G => { esquenta(); return `Arrumando uma gaveta antiga, você achou uma folha de jornal que servia de forro. É de ${G.birthYear}, o ano em que você nasceu. Na capa, uns especialistas garantem como vai ser o mundo em ${G.year}. Tinha uma caneta do lado.`; },
  choices: [
    { t: 'Corrigir os especialistas', fx: G => { setTimeout(apaga, 900); G.fu.jr = G.year; B.stat('hap', 5); B.memory(`Corrigiu à caneta o jornal de ${G.birthYear}`, '🗞️'); return { title: `${G.birthYear}, revisto em ${G.year}`, t: `Você achou o jornal do ano em que nasceu, com as previsões para ${G.year}, e corrigiu uma por uma, à caneta. O pão custava ${pao(G, G.birthYear)}. Hoje custa ${pao(G, G.year)}.`, html: capa(G, G.birthYear, 1), c: 'good' }; } },
    { t: 'Dobrar e guardar de novo', fx: G => { apaga(); B.stat('hap', 2); return `Você dobrou o jornal de ${G.birthYear} no mesmo vinco e devolveu ao fundo da gaveta. Alguém vai achar de novo.`; } }
  ] });

// ---------- no fim: o que você viu mudar ----------
B.DEATH.push({ id: 'futuro', order: 58, html: G => {
  try {
    if (!G || !G.fu || !G.me || G.me.age < 30) return '';
    const L = lembrancas(G), n = todas(G).filter(e => !e.r && e.y0 > G.birthYear + 3 && e.y0 <= G.year && aqui(G, e.c)).length;
    if (L.length < 2) return '';
    const R = rngDe(G.me.first + G.year), X = mexe(R, L).sort((a, b) => Math.abs(b.s) - Math.abs(a.s)).slice(0, 3).sort((a, b) => a.y0 - b.y0), rb = G.fu.rb;
    const rob = rb && !rb.e ? `<p>${esc(rx(`{N}, o robô da casa, arrumou a cozinha como sempre e deixou um copo do seu lado da mesa.`, rb))}</p>` : '';
    return `<div class="fu-rip"><b>No meu tempo…</b><p>${esc(G.me.first)} nasceu com o pão a ${pao(G, G.birthYear)} e viu ${n} vezes o mundo mudar.</p><ul>${X.map((us => e => `<li><span aria-hidden="true">${e.c.ic}</span>“${esc(lemDe(G, e, us))}”</li>`)(new Set())).join('')}</ul>${rob}</div>`;
  } catch (e) { console.error('futuro morte', e); return ''; }
} });

// ---------- conquistas ----------
const AC = B.sys.ach;
if (AC && Array.isArray(AC.ALL)) {
  [['fu_antena', '📡', 'Antena do bairro', 'Entre em cinco novidades do futuro na mesma vida', G => !!G.fu && G.fu.l.filter(a => a[3] > 0).length >= 5],
   ['fu_raiz', '🏕️', 'Última resistência', 'Resista a cinco novidades do futuro na mesma vida', G => !!G.fu && G.fu.l.filter(a => a[3] < 0).length >= 5],
   ['fu_robo', '🤖', 'Quase da família', 'Conviva quinze anos com o mesmo robô', G => !!G.fu && !!G.fu.rb && (G.fu.rb.e || G.year) - Math.max(G.fu.rb.y, G.birthYear) >= 15],
   ['fu_lua', '🌕', 'Poltrona da janela', 'Dê a volta na Lua com a excursão da paróquia', G => !!G.fu && !!G.fu.lua],
   ['fu_nota', '🚿', 'Voz de box', 'Tire 9,5 ou mais no chuveiro que dá nota', G => !!G.fu && G.fu.nt >= 9.5]
  ].forEach(([id, icon, n, d, chk]) => { if (!AC.ALL.some(a => a.id === id)) AC.ALL.push({ id, icon, n, d, chk, death: false }); });
}

// ======================================================================
// ESTILO (jornal é papel: mesma cor no claro e no escuro)
// ======================================================================
B.css(`
#ticker{cursor:pointer}
.fu-np{background:#f4efe1;color:#1c1530;border-radius:5px;padding:12px 13px 11px;margin:2px 0 12px;font-family:Georgia,'Times New Roman',Times,serif;font-weight:400;font-size:15px;line-height:1.38;text-align:left;box-shadow:0 6px 18px rgba(28,21,48,.22),inset 0 0 46px rgba(120,95,40,.14);overflow-wrap:anywhere}
.fu-np h3,.fu-np h4,.fu-np p,.fu-np ul{margin:0}
.fu-top{display:flex;justify-content:space-between;gap:8px;font:700 11px/1.2 var(--f-b);letter-spacing:.04em;text-transform:uppercase;opacity:.75}
.fu-mast{font-weight:900;line-height:1.04;text-align:center;letter-spacing:-.02em;margin:7px 0 6px;text-wrap:balance}
.fu-date{display:flex;flex-wrap:wrap;justify-content:center;gap:2px 10px;border-top:3px double #1c1530;border-bottom:1px solid #1c1530;padding:3px 0;font:700 11px/1.3 var(--f-b);letter-spacing:.04em;text-transform:uppercase}
.fu-rec .fu-date{justify-content:space-between;border-top:0;padding-top:0}
.fu-np .fu-head{font:800 23px/1.12 Georgia,'Times New Roman',Times,serif;letter-spacing:-.01em;margin:9px 0 8px;color:#1c1530;text-wrap:balance}
.fu-rec .fu-head{font-size:19px}
.fu-fig{margin:0 0 4px}
.fu-forno{position:absolute;left:0;top:0;width:330px;height:0;overflow:hidden;visibility:hidden;pointer-events:none;contain:layout paint}
.fu-ph{position:relative;height:112px;border:2px solid #1c1530;overflow:hidden;filter:grayscale(1) contrast(1.12);background:radial-gradient(circle,rgba(28,21,48,.34) 1px,transparent 1.4px) 0 0/5px 5px,linear-gradient(#cfc8b6 0,#e9e3d2 62%,#b7af9b 63%,#a39b87 100%)}
.fu-ph b{position:absolute;left:0;right:0;top:0;text-align:center;font-size:64px;line-height:1.15;font-weight:400}
.fu-ph i{position:absolute;font-style:normal;font-size:30px;line-height:1;transform-origin:0 100%;filter:brightness(.5)}
.fu-fig figcaption{font-style:italic;font-size:12px;line-height:1.3;opacity:.82;margin-top:4px}
.fu-np .fu-h{font:800 11.5px/1.25 var(--f-b);letter-spacing:.06em;text-transform:uppercase;color:#1c1530;border-bottom:2px solid #1c1530;padding:0 0 3px;margin:13px 0 6px}
.fu-tb{border:1.5px solid #1c1530;border-radius:3px;overflow:hidden}
.fu-tr{display:grid;grid-template-columns:1fr 1fr;border-top:1px solid rgba(28,21,48,.28)}
.fu-tr b{grid-column:1/-1;font:800 11px/1.2 var(--f-b);letter-spacing:.05em;text-transform:uppercase;padding:5px 8px 0;opacity:.72}
.fu-tr span{padding:1px 8px 5px;font-size:14px;line-height:1.25}
.fu-tr span+span{font-weight:700}
.fu-th{border-top:0;background:#1c1530;color:#f4efe1}
.fu-th span{font:800 14px/1 var(--f-b);padding:6px 8px}
.fu-pre{white-space:pre-wrap;text-align:left;font:14px/1.45 var(--f-b);margin:0}
.fu-pe{font-size:12px;font-style:italic;opacity:.8;margin-top:6px!important}
.fu-cols{columns:2 128px;column-gap:14px;column-rule:1px solid rgba(28,21,48,.25);font-size:13px;line-height:1.38}
.fu-cols p{break-inside:avoid;margin:0 0 6px}
.fu-povo{display:grid;grid-template-columns:1fr 1fr;gap:12px;font-size:13.5px;line-height:1.32;font-style:italic}
.fu-np cite{display:block;font:700 11.5px/1.3 var(--f-b);margin-top:3px;opacity:.78}
.fu-foot{display:grid;grid-template-columns:1.25fr 1fr;gap:0 14px;border-top:3px double #1c1530;margin-top:12px}
.fu-foot p{font-size:12px;line-height:1.32;margin:0 0 5px}
.fu-foot b{font-family:var(--f-b);font-weight:800;font-size:11px;letter-spacing:.02em}
.fu-ha{border-top:1px solid #1c1530;padding-top:6px;margin-top:6px!important;font-size:12.5px;line-height:1.35}
.fu-ha b{font:800 11px/1.3 var(--f-b);text-transform:uppercase;letter-spacing:.04em}
.fu-prev{list-style:none;padding:0}
.fu-prev li{padding:6px 0;border-bottom:1px solid rgba(28,21,48,.2);font-size:14.5px;line-height:1.25}
.fu-prev em{display:block;font-family:'Segoe Print','Bradley Hand','Noteworthy','Marker Felt','Comic Sans MS',cursive;font-style:normal;color:#1a3fb0;font-size:14.5px;line-height:1.3;transform:rotate(-1deg);transform-origin:left;margin:2px 0 0 14px}
.fu-cx{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:12px 14px;margin:10px 0;color:var(--tx)}
.fu-cx h4{margin:0 0 6px;font-size:13px;color:var(--tx2)}
.fu-cx p{margin:0 0 8px;font-size:14.5px;line-height:1.4}
.fu-cx p:last-child{margin:0}
.fu-cx cite{display:block;font-style:normal;font-size:12.5px;color:var(--tx2);font-weight:700}
.fu-rb{display:flex;gap:14px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:18px;padding:12px 14px;margin:2px 0 12px;color:var(--tx);text-align:left}
.fu-rb>div{flex:1;min-width:0}
.fu-rb h4{margin:0 0 3px;font-size:19px}
.fu-rb p{margin:0 0 4px;font-size:13.5px;line-height:1.35;color:var(--tx2)}
.fu-rb p b{color:var(--tx)}
.fu-mt{height:7px;border-radius:9px;background:var(--line);overflow:hidden;margin-top:7px}
.fu-mt i{display:block;height:100%;border-radius:9px}
.fu-robo{width:96px;height:119px;flex:none}
.fu-rip{width:100%;max-width:420px;margin:4px 0 14px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);border-radius:18px;padding:14px;text-align:left;color:#fff}
.fu-rip>b{font-size:16px}
.fu-rip p{margin:5px 0 8px;font-size:14px;line-height:1.4;opacity:.88}
.fu-rip ul{list-style:none;margin:0;padding:0}
.fu-rip li{display:flex;gap:9px;font-size:14px;line-height:1.4;padding:6px 0;border-top:1px solid rgba(255,255,255,.1)}
.fu-rip li span{flex:none}
@media(max-width:340px){.fu-foot,.fu-povo{grid-template-columns:1fr}}
`);
})();
