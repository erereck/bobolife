/* BoboLife — cinema, novela, série, teatro, comercial e dublagem (carreira de ator e atriz)
   Estado: G.cn (compacto) + G.career.act (campos de sempre: lvl, roles, awards, last, lastLvl, exLog, awardY).
   Depende de js/sys/cartaz.js (B.cartaz) e troca SP.viewAct / SP.audition de js/sys/special.js.
   Banco de histórias: uma por linha, campos separados por ";". {masculino|feminino} segue quem faz o papel principal.
   SÓ ACRESCENTE NO FIM DE CADA LISTA: a filmografia dos saves guarda a posição.                                      */
'use strict';
(function () {
const B = window.B;
const SP = B.sys.special;
const CN = B.sys.cinema = {};
const CZ = B.cartaz;
const UI = () => B.ui;

// veículo;gênero;título;objeto;sinopse;protagonista;figurino;vilão ou vilã;figurino;frases do cartaz (separadas por /);marcas (j jovem, i criança)
const HIST = `
n;dra;Terra de Ninguém;trator;Duas famílias brigam há trinta anos por uma fazenda que, segundo o cartório, é um estacionamento.;{Jerônimo|Jerônima}, que volta da capital sem saber ligar um trator;sertanejo;{Coronel Abílio|Dona Abília}, que muda a cerca de lugar toda madrugada;rica;A cerca anda. O ódio fica./Todo mundo quer a terra. Ninguém quer capinar.
n;dra;Pecado Parcelado;boleto;{Um contador|Uma contadora} descobre que a família rica para quem trabalha deve até o lustre. E que {ele|ela} também é da família.;{Reinaldo|Regina}, que conhece todas as dívidas e nenhum segredo;nerd;{Dorival|Dorotéia}, que penhorou o retrato do próprio pai;rica;Doze vezes sem perdão./Os juros são do coração.
n;dra;O Testamento Estava no Forno;pao;A matriarca morreu fazendo pão e escondeu a fortuna na massa. A família comeu metade antes de saber.;{Cícero|Cícera}, que herdou a casca;avental;{Otaviano|Otaviana}, que pediu a última fatia de propósito;vilachique;A herança saiu quentinha./Quem comeu, assinou.
n;rom;Amor de Rodoviária;onibus;Os dois se amam há vinte anos, sempre em plataformas diferentes.;{Mauro|Maura}, que vende passagem e nunca viajou;basico;{Tibério|Tibéria}, que troca as placas dos ônibus;malandro;Plataforma 9. Ou 12. Ninguém lembra./O amor chegou. O ônibus, não.
n;com;Vila Encrenca;chave;Numa vila de doze casas, todo mundo deve dinheiro a todo mundo. A soma dá zero, mas ninguém aceita a conta.;{Tonico|Tonica}, que deve para os doze e ainda convida para o churrasco;basico;{Seu Amaro|Dona Amara}, que cobra aluguel até de sombra;bobs;Doze casas. Um portão. Nenhuma paz./Aqui se faz, aqui se fia.
n;epo;{O Barão Endividado|A Baronesa Endividada};coroa;1887. Uma família nobre vende os móveis à noite e, de dia, recebe visita em pé dizendo que é moda.;{o Barão|a Baronesa} de Pindaíba, que penhorou a peruca e a quer de volta;nobre;{o Visconde|a Viscondessa} de Agiotinga, que cobra com mesura;nobre;Título não paga padaria./Tinha tudo. Devia o resto.
n;epo;O Cravo e a Escritura;rosa;1902. Um casamento por amor depende de uma assinatura, e o tabelião se apaixonou pela pessoa errada.;{Leopoldo|Leopoldina}, que assina com o coração e erra a rubrica;nobre;{Comendador Ataíde|Madame Ataíde}, que tem três firmas reconhecidas e nenhum escrúpulo;rica;O amor pede flor. O cartório pede cópia./Autenticado em duas vias.
n;sus;Quem Comeu o Bolo da Noiva?;bolo;A noiva sumiu, o noivo sumiu e o bolo apareceu pela metade. São 180 capítulos de suspeitos com glacê na manga.;{Delegado Farias|Delegada Farias}, que é {diabético|diabética} e leva para o lado pessoal;detetive;{Ariosto|Ariosta}, que jura que nem gosta de doce;vilachique;Todo mundo provou. Ninguém confessa./A verdade tem três camadas e recheio.
n;ser;Poeira no Altar;igreja;A santa da cidade some do altar na véspera da festa. O ladrão deixou recibo.;{Padre Zeferino|Irmã Zeferina}, que investiga entre uma missa e outra;fe;{Coronel Firmino|Dona Firmina}, que rezava alto demais;cangaco;A santa sumiu. A quermesse continua./Tem fé, tem festa, tem suspeito.
n;dra;Um CPF Para Dois;celular;{Gêmeos separados|Gêmeas separadas} na maternidade descobrem que dividem o mesmo CPF. E o mesmo nome sujo.;{Lino e Lauro|Lina e Laura}, e você faz os dois papéis pelo cachê de um;vestido;{Amâncio|Amância}, que registrou tudo errado de propósito;terno;Metade da vida. Metade do limite./Um deve. O outro paga.
n;dra;{Viúvo de Mulher Viva|Viúva de Marido Vivo};mala;{Ele enterrou a mulher|Ela enterrou o marido} há dez anos. {A mulher|O marido} voltou para buscar o carregador.;{Alcides|Alcina}, que já tinha se acostumado com o silêncio;gola;{Norberto|Norberta}, que voltou dos mortos com malas;jaqueta;Descansou em paz. Descansou demais./Ele voltou. A pensão, não.
n;com;Palanque de Vidro;microfone;Três irmãos disputam a mesma prefeitura, com o mesmo jingle e a mesma ex.;{Juca|Juça}, que só se candidatou para usar o carro de som;terno;{Doutor Lisboa|Doutora Lisboa}, que inaugura a mesma ponte todo ano;vilachique;Vote com o coração. Ou nulo./Um cargo. Três irmãos. Um jingle.
n;com;Deu Praia no Enterro;prancha;A família mais sem graça do litoral herda uma barraca, uma prancha e um defunto que não estava no inventário.;{Gegê|Gigi}, que nunca tirou a meia na areia;pescador;{Orlando|Orlanda}, que quer a barraca e o ponto do milho;malandro;O luto pede protetor solar./Descanse em paz e saia da água.
n;rom;Beijo Fora do Contrato;alianca;Casaram por causa do plano de saúde. O amor ainda estava na carência.;{Emanuel|Emanuela}, que leu o contrato inteiro menos a cláusula do coração;noivo;{Percival|Perciliana}, que vende o plano e quer {o noivo|a noiva};terno;Cobertura total. Coração, consulte./Carência de 180 capítulos.
n;sus;A Sombra do Interfone;celular;Toda madrugada alguém toca o interfone e só respira. No capítulo 90 descobrem que é asma.;{Ivo|Iva}, que mora no 302 e parou de dormir;pijama;{Seu Clóvis|Dona Clóris} do 301, que sabe mais do que ouve;bobs;Quem é? Ninguém responde. Respira./Não abra. É para você.
n;dra;Coração de Aluguel;placa;{Um corretor|Uma corretora} precisa vender a casa onde cresceu para a pessoa que arruinou seu pai. Com comissão.;{Murilo|Murila}, que decorou a planta e o rancor;terno;{Aristides|Aristeia}, que derruba casas para dormir melhor;vilachique;Dois quartos, uma mágoa, vaga na garagem./Aceita financiamento. Não aceita desculpas.
n;com;A Sogra do Além;lua;A sogra morre no primeiro capítulo, mas o contrato dela vai até dezembro.;{Edson|Edna}, que casou achando que estava livre;basico;{o sogro|a sogra}, {falecido|falecida} e {presente|presente};fantasma;Ela partiu. Só não foi embora./O além não quis. Devolveu.
n;ser;O Último Vaqueiro de Catacumbinha;vaca;O gado foi embora de caminhão, a cidade foi embora de ônibus. {Um vaqueiro|Uma vaqueira} ficou com uma vaca só, e a vaca tem opinião.;{Tião|Tiana}, que fala com a vaca e perde a discussão;vaqueiro;{Major Lucena|Dona Lucena}, que quer transformar o pasto em condomínio;rica;Um homem, uma vaca, nenhum sinal de celular./O sertão ficou. O resto foi de carona.
n;dra;Rosas de Plástico;rosa;Duas floriculturas na mesma calçada, um amor antigo e um segredo que não precisa de água.;{Florindo|Florinda}, que é {alérgico|alérgica} a pólen e a mentira;avental;{Hortêncio|Hortência}, que rega flor falsa para impressionar cliente;vilachique;Bonitas. Eternas. Falsas./O amor murcha. O plástico, não.
n;rom;Pisou no Meu Pé;microfone;{Um professor|Uma professora} de dança de salão se apaixona por quem não tem ritmo nenhum. É amor de unha roxa.;{Adriano|Adriana}, que conta os passos em voz alta até no velório;malandro;{Jean Carlo|Jeanne}, {campeão|campeã} regional de bolero e de maldade;vilachique;O coração acerta. O pé, nunca./Dois corpos, um ritmo, nenhum sapato inteiro.
n;epo;{O Duque|A Duquesa} de Bobópolis;coroa;{Um golpista|Uma golpista} chega à cidade dizendo ser da nobreza. O problema é que a cidade inteira também mente.;{Dom Fabrício|Dona Fabrícia}, da nobreza de lugar nenhum;coroa;{o Conde|a Condessa} do Bairro Alto, que comprou o título numa rifa;nobre;Sangue azul. Caneta azul./Nobreza é questão de carimbo.
n;dra;Maré de Azar;navio;Um pescador é dado como morto, volta no dia da missa e descobre que a família já gastou o seguro.;{Zé Marola|Maria Marola}, que voltou {vivo|viva} e {atrasado|atrasada};pescador;{Capitão Elói|Capitã Eloá}, que assinou o atestado de óbito com gosto;pirata;O mar devolveu. A família, não./Voltou na hora do café. Do enterro.
n;sus;O Colégio da Meia-Noite;relogio;Um colégio com turno da meia-noite, chamada feita por ninguém e uma aluna que aparece na foto de 1974.;{Dudu|Duda}, que só queria trocar de turno;escola;{o Diretor|a Diretora} Augusta, que não envelhece desde a inauguração;vilachique;A aula começa quando o sino não toca./Falta justifica. Sumiço, não.;j
n;com;Condomínio Paraíso;elevador;Sessenta apartamentos, um elevador e {um síndico|uma síndica} que governa como se fosse um reino. Com taxa extra.;{Sílvio|Sílvia} do 104, que só queria pendurar uma rede;basico;{Seu Heráclito|Dona Heráclita}, no quarto mandato e sem oposição viva;vilachique;O inferno são os outros blocos./Proibido ser feliz após as 22h.
n;dra;{O Rei|A Rainha} do Pastel;coxinha;Começou com uma barraca e terminou com quarenta. No meio, enterrou um sócio. É metáfora, segundo a defesa.;{Sebastião|Sebastiana}, que frita desde os nove anos e perdoa desde nunca;chef;{Valdomiro|Valdomira}, o sangue ruim da concorrência;malandro;Por fora, crocante. Por dentro, dívida./A massa é fina. A vingança é grossa.
n;pol;{O Delegado|A Delegada} Não Dorme;relogio;{Um delegado|Uma delegada} com insônia resolve os crimes da cidade às quatro da manhã, para desespero dos criminosos e da vizinha.;{Doutor Olavo|Doutora Olávia}, {acordado|acordada} desde terça;detetive;{Mandíbula|Navalha}, que comete os crimes de manhã cedo para não ser {pego|pega};malandro;O crime descansa. Ela, não./Quarenta casos. Zero cochilos.
n;sus;O Retrato no Corredor;livro;O retrato da falecida muda de expressão toda vez que alguém mente na sala. Em doze capítulos, ela já está gargalhando.;{Anselmo|Anselma}, que tirou o pó do quadro e viu demais;avental;{Doutor Vilela|Dona Vilela}, que virou o quadro para a parede;rica;Ela viu tudo. E está sorrindo./Minta mais baixo. O quadro escuta.
n;rom;{O Carteiro|A Carteira} Leu Tudo;livro;Vinte anos entregando carta de amor dos outros. Um dia {ele|ela} resolve responder uma.;{Damião|Damiana}, que sabe o endereço e o segredo de todos;carteiro;{Fausto|Fausta}, que manda carta anônima com remetente;gola;Selada com um beijo. Violada com carinho./O amor chegou. Aberto.
n;dra;{O Filho do Dono|A Filha do Dono};chave;Depois de trinta anos na limpeza da fábrica, {ele descobre que é herdeiro|ela descobre que é herdeira}. A fábrica faliu ontem.;{Bento|Benta}, que limpou a sala que era sua;zelador;{Doutor Evilásio|Doutora Evilásia}, que assinou a falência com caneta dourada;terno;Herdou tudo. Principalmente o prejuízo./A sala era sua. O pó também.
n;com;Casamento Sem Sinal;celular;Duzentos convidados, uma fazenda sem internet e uma mensagem que só chegou no meio do sim.;{Fábio|Fabíola}, que apertou enviar no lugar errado;noivo;{Guto|Guta}, ex com convite falsificado;gala;Fala agora. Ou espera carregar./O sim caiu. A chamada também.
n;sus;Último Capítulo;tv;Quem escreve a novela tranca o elenco no estúdio e só solta quando alguém confessar o final.;{Marcelo|Marcela}, que faz {um ator|uma atriz} fazendo {um ator|uma atriz};jaqueta;{o autor|a autora}, que escreve com raiva e digita com dois dedos;gola;Ninguém sai antes dos créditos./O final já foi escrito. Com sangue e corretivo.
n;com;Caiu um Disco no Meu Quintal;disco;Uma nave cai no quintal de {um aposentado|uma aposentada}, que exige que os visitantes capinem antes de ir embora.;{Seu Nicanor|Dona Nicanora}, que não tem medo de nada que caiba num balde;bobs;{o agente|a agente} do governo, que ninguém convidou para o café;terno;Vieram em paz. Saíram de enxada na mão./Eles vêm de longe. E sem trazer nada.
n;dra;Água Benta e Cachaça;igreja;{Um padre|Uma freira} e {um dono|uma dona} de boteco dividem a mesma parede, o mesmo público e o mesmo passado.;{Padre Belmiro|Irmã Belmira}, que ouve confissão e bate-estaca;fe;{Nestor|Nestora} do boteco, que batiza a bebida;avental;De um lado, o perdão. Do outro, a conta./Pecou, pagou, repetiu.
n;epo;O Bonde Não Volta;trem;1921. Ela perdeu o bonde, o noivo e a fortuna no mesmo minuto. O bonde foi o que mais doeu.;{Ernesto|Ernestina}, que corre atrás de tudo que tem trilho;nobre;{o Doutor|a Senhora} Van der Bobo, {dono|dona} do bonde e da hora certa;rica;Perdeu o horário. Achou o destino./Próxima parada: o arrependimento.
n;ser;Chuva de Janeiro em Agosto;chuva;Choveu numa cidade onde não chove há nove anos, e três pessoas dizem que a promessa foi delas.;{Severino|Severina}, que prometeu e não lembra o quê;vaqueiro;{Coronel Tenório|Dona Tenória}, que vendia água;cangaco;A seca acabou. A dívida com o santo, não./Choveu. Agora aguente.
n;com;Tem Gente no Banheiro;escada;Sete pessoas, uma casa, um banheiro. Cada capítulo é uma manhã.;{Vander|Vanda}, que acorda às quatro para ser {o primeiro|a primeira};pijama;{Tio Ademar|Tia Ademara}, que leva revista;bobs;A fila anda. Devagar./Uma porta. Sete urgências.
s;sus;{O Porteiro|A Porteira} Sabia;chave;{Um porteiro|Uma porteira} anota tudo num caderno há dezoito anos. Quando some um morador, o caderno some junto.;{Genival|Genivalda}, que esquece nomes, nunca horários;zelador;{o morador|a moradora} da cobertura, que nunca desce de elevador com testemunha;vilachique;{Ele|Ela} viu tudo. E anotou./Bom dia. Eu sei.
s;dra;Plantão Sem Café;cafe;Um hospital, uma madrugada e a máquina de café quebrada. Os pacientes vão bem. Os médicos, não.;{Doutor Raul|Doutora Raquel}, {acordado|acordada} por teimosia;jaleco;{o administrador|a administradora}, que cortou o café e a esperança;terno;Salvar vidas é fácil. Difícil é o turno./A emergência é na copa.
s;pol;Crime no Rodízio;faca;Alguém morreu entre a picanha e o abacaxi. Quarenta testemunhas, todas cheias demais para depor.;{Inspetor Brandão|Inspetora Brandão}, {vegetariano|vegetariana};detetive;{o maître|a gerente}, que trocou o cartãozinho para o vermelho;garcom;Verde: continue. Vermelho: corra./Mal passado. Muito mal passado.
s;com;Meu Chefe é um Holograma;robo;A empresa trocou a chefia por um holograma. Ele não come, não dorme e quer reunião às seis.;{Breno|Brena}, que descobriu o botão de desligar;nerd;{o holograma|a holograma}, que aprendeu sarcasmo na atualização;robo;Ele não existe. A cobrança, sim./Liderança transparente. Literalmente.
s;ter;A Casa Que Cobrava Aluguel;casa;Uma família se muda para uma mansão baratíssima. À meia-noite, a parede entrega o boleto.;{Heitor|Heloísa}, que assinou sem ler as letras de sangue;gola;{o antigo dono|a antiga dona}, {emparedado|emparedada} e com razão;fantasma;O aluguel estava barato demais./Vence todo dia 13.
s;com;Inimigos do Grupo da Família;celular;Um áudio de quatro minutos cai no grupo errado, e quarenta parentes passam a temporada fingindo que não ouviram.;{Rogério|Rogéria}, que apagou para todos tarde demais;basico;{Tio Osmar|Tia Osmarina}, que responde tudo com um passarinho e uma ameaça;bobs;Mensagem apagada. Mágoa, não./Visto por todos.
s;pol;Detetive Particular, Carro Emprestado;carro;{Um detetive|Uma detetive} resolve casos de traição usando o carro da mãe, que precisa dele de volta às seis.;{Salviano|Salviana}, que persegue suspeitos dentro do limite de velocidade;detetive;{o ex-sócio|a ex-sócia}, que tem carro próprio;malandro;A verdade tem hora para voltar para a garagem./Segue aquele táxi. Mas devagar.
s;com;República Zero Louça;panela;Cinco estudantes, uma pia e uma panela que ninguém abre desde março.;{Caíque|Kauane}, que marcou território na geladeira com fita;basico;{o inquilino|a inquilina} do quarto dos fundos, que ninguém lembra de ter aprovado;capuz;A pia está viva./Quem sujou? Silêncio.;j
s;dra;Doze Jurados e Uma Marmita;marmita;Um júri precisa decidir um crime. Só chegaram onze marmitas.;{o jurado|a jurada} número 12, que não almoçou e não perdoa;terno;{o promotor|a promotora}, que comeu a décima segunda;vilachique;A justiça tarda. O almoço, mais./Culpado ou não, alguém comeu.
s;sus;Código de Barras;sacola;{Um caixa|Uma caixa} de mercado descobre mensagens secretas no código de barras do iogurte vencido.;{Adauto|Adália}, que passa compras e desconfianças;avental;{o gerente|a gerente}, que remarca datas e destinos;terno;Passe o cartão. Não olhe para trás./CPF na nota. Sangue no troco.
s;aca;Motoboys do Apocalipse;moto;O mundo acabou, mas os pedidos continuam chegando. E o cliente quer avaliar.;{Zeca|Zica}, com 4,9 estrelas e um pneu;motoboy;{o cliente|a cliente} do quinto andar, que não desce;vilao;Fim do mundo em até 40 minutos./O apocalipse chegou. Frio.
s;ter;O Culto da Geladeira;geladeira;Uma geladeira usada começa a dar conselhos. A vizinhança começa a obedecer.;{Lauro|Laura}, que só queria gelo;la;{o Escolhido|a Escolhida}, que se mudou para dentro do freezer;fe;Abra. Ela quer conversar./Conserva tudo. Inclusive almas.
s;com;Gabinete 404;microfone;{Um assessor|Uma assessora} descobre que {o deputado|a deputada} não existe. A aprovação sobe.;{Júnior|Juninha}, que escreve discursos para uma cadeira vazia;terno;{o chefe|a chefe} de gabinete, que inventou o mandato inteiro;vilachique;Página não encontrada. Verba, sim./Ausente e muito popular.
s;dra;Empalhador{|a} de Família;gato;{Um taxidermista|Uma taxidermista} aceita um pedido estranho, depois um pior, e agora a sala de estar tem público.;{Ulisses|Ulissa}, que faz o olhar ficar natural;gola;{o cliente|a cliente}, que nunca traz bicho;rica;Eles nunca mais vão embora./A família reunida. Parada.
s;rom;Corações em Trabalho Remoto;cafe;Dois colegas se apaixonam por vídeo. No encontro ao vivo, descobrem que os dois usavam filtro e nenhum usava calça.;{Fred|Frida}, elegante da cintura para cima;pijama;{o colega|a colega} do jurídico, que gravou a reunião;terno;Você está no mudo. O amor, não./O amor travou. Reinicie.
s;com;Vampiros de Bairro;dentadura;Uma família de vampiros tenta pagar as contas em dia, o que é difícil para quem não sai de dia.;{Vlademir|Vlademira}, com três séculos e fiado na padaria;vampiro;{o fiscal|a fiscal} da vigilância sanitária, que só vem de manhã;terno;Imortais. Inadimplentes./Trezentos anos e nenhum imóvel.
s;dra;A Última Locadora do Brasil;tv;{O dono|A dona} da última locadora se recusa a fechar enquanto alguém não devolver uma fita de 1998.;{Wagner|Wilma}, que ainda cobra multa por não rebobinar;la;{o cliente|a cliente} que ficou com a fita, hoje {senador|senadora};vilachique;Rebobine antes de esquecer./A multa está em 40 mil.
s;com;Suco de Cadeia;abacaxi;Presos descobrem que a melhor fuga é um concurso de culinária. O júri é o diretor.;{Beto|Betina} Liquidificador, {preso|presa} por um motivo que muda a cada episódio;preso;{o carcereiro|a carcereira}, que trocou o sal;farda;Liberdade tem gosto de abacaxi./Fuga ao ponto.
s;sus;O Clube {dos Viúvos Sortudos|das Viúvas Sortudas};bolo;Sete {viúvos|viúvas}, um seguro cada, um chá toda quinta. {O novato|A novata} ainda é {casado|casada}.;{Alfredo|Alfreda}, que entrou pelo bolo e ficou pelo álibi;gola;{o presidente|a presidente} do clube, {viúvo|viúva} por esporte;vilachique;Meus pêsames. De novo./O chá é de camomila. Quase sempre.
s;sci;Van do Fim do Mundo;onibus;Oito desconhecidos fogem do colapso numa van escolar. O motorista insiste em fazer as paradas de sempre.;{Tio Naldo|Tia Nalda}, que dirige há trinta anos e não vai mudar a rota agora;zelador;{o passageiro|a passageira} da janela, que sabe por que o mundo acabou;capuz;Cinto. Oração. Lanche./Última viagem. Mesma rota.
s;com;Tribunal das Pequenas Causas Impossíveis;livro;{Um juiz|Uma juíza} de cidade pequena julga processos contra o vento, o galo do vizinho e uma ex-assombração.;{Doutor Honório|Doutora Honória}, que bate o martelo no dedo;gola;{o advogado|a advogada} do galo, sem limites;terno;O galo alega inocência./Causa pequena. Mágoa enorme.
s;ter;Escola de Assombração;lua;Numa escola para fantasmas novatos, {um aluno vivo|uma aluna viva} entra por engano e tira a melhor nota.;{Nico|Nica}, que respira escondido;escola;{o inspetor|a inspetora}, que atravessa parede para dar advertência;fantasma;Presente! Mais ou menos./Aqui se reprova de susto.;j
s;sus;Faxina Oculta;vassoura;{Um faxineiro|Uma faxineira} limpa cenas de crime e começa a reparar que é sempre o mesmo sofá.;{Jorge|Jurema}, que tira mancha de tudo;avental;{o perito|a perita}, que pede para caprichar no tapete;jaleco;O crime não compensa. O produto, sim./Sai sangue. Fica dúvida.
s;ser;Sertão 3000;robo;No ano 3000 não existe água, mas existe forró. Um robô jura que é neto de cangaceiro.;{Pavio|Faísca}, que caça robô com peixeira a laser;cangaco;{o Coronel|a Coronela} XR-7, que cobra imposto do sol;robo;O futuro é seco./Peixeira a laser não enferruja.
s;mus;Banda de Um Sucesso Só;guitarra;Eles tocam a mesma música há vinte e dois anos. O público pede bis da mesma música.;{Nando|Nanda}, que odeia o próprio refrão;rock;{o empresário|a empresária}, que é {dono|dona} do refrão;malandro;Toca aquela./Um sucesso. Duzentos bares.
s;com;O Sequestro do Papagaio;celular;Sequestram o papagaio de {um milionário|uma milionária}. O papagaio sabe a senha do banco e negocia sozinho.;{Leôncio|Leonor}, que fala com o papagaio melhor que com os filhos;rica;{o sequestrador|a sequestradora}, que já quer devolver;capuz;Ele canta. A polícia ouve./Louro quer advogado.
s;dra;{O Rei|A Rainha} do Despejo;placa;{Ele|Ela} despeja famílias de segunda a sexta. No sábado, recebe a própria notificação.;{Otto|Otília}, que nunca olhou a foto da fachada;terno;{o proprietário|a proprietária}, que mora no mesmo prédio e não cumprimenta;vilachique;Trinta dias para sair. Da própria vida./A chave gira para os dois lados.
s;sus;Amnésia Coletiva;relogio;Uma cidade inteira esquece a mesma terça-feira. Só {o padeiro|a padeira} lembra, e está vendendo a informação.;{Aurélio|Aurélia}, que fez pão naquela terça;avental;{o prefeito|a prefeita}, que esqueceu com muita convicção;terno;Onde você estava na terça?/Lembrar custa caro. Vem com café.
s;com;Confissões de {Um|Uma} Dentista;dentadura;De boca aberta, todo mundo confessa. {O doutor|A doutora} ouve crimes, amores e um plano contra o prefeito.;{Doutor Célio|Doutora Célia}, que faz perguntas quando você não pode responder;jaleco;{o paciente|a paciente} das quatro, que nunca precisou de anestesia;jaqueta;Diga ah. Diga tudo./A verdade dói. Tem anestesia.
f;aca;O Boleto Venceu Ontem;boleto;{Um homem comum|Uma mulher comum} tem 24 horas para pagar um boleto antes que o banco mande {o Cobrador|a Cobradora}.;{Marcão|Marcona}, que esqueceu a senha do aplicativo;regata;{o Cobrador|a Cobradora}, que não aceita acordo;terno;{Ele|Ela} tem 24 horas. O banco, 23./Vencimento: hoje. Vingança: amanhã.
f;dra;{Seu Carmo|Dona Carmem} e o Silêncio;cafe;{Um viúvo|Uma viúva} para de falar por um ano e a família leva quatro meses para notar.;{Seu Carmo|Dona Carmem}, com três falas no filme inteiro;la;{o genro|a nora}, que já estava medindo a casa;vestido;O café esfriou. A família também./Três falas. Nenhuma é sim.
f;dra;A Geladeira do Meu Pai;geladeira;Três irmãos voltam para dividir a herança: uma geladeira cheia de bilhetes que ninguém respondeu.;{o filho|a filha} do meio, que sempre soube do bilhete azul;la;;;Uma família, uma porta, nenhuma luz./Ele deixou tudo escrito. No ímã.
f;com;Socorro, Minha Sogra é Síndica;chave;{Um genro|Uma nora} se muda para o prédio da sogra e recebe a primeira multa ainda no elevador.;{Edinho|Edinha}, que mora de favor e com regras;basico;{o sogro, síndico|a sogra, síndica}, que faz ata de jantar;bobs;A assembleia vai começar./Família é para sempre. Mandato também.
f;rom;Amor em Três Parcelas;alianca;Eles racharam o anel, o jantar e a conta do hotel. Falta rachar o resto da vida.;{Caio|Clara}, que ama com planilha;vestido;{o ex|a ex}, que ainda deve a primeira parcela;malandro;Sem juros. Com drama./O amor cabe no limite.
f;pol;{Quem Matou o Síndico?|Quem Matou a Síndica?};elevador;Todos os moradores tinham motivo. Um deles tinha a chave da casa de máquinas.;{Inspetor Prates|Inspetora Prates}, que mora no prédio e está com o condomínio atrasado;detetive;{o subsíndico|a subsíndica}, que já mandou fazer a faixa de posse;vilachique;Todos deviam o condomínio./O elevador desceu. Alguém não.
f;ter;A Casa da Rua de Baixo;casa;Ninguém fica nela mais de uma noite. {Um corretor|Uma corretora} tem até sexta para vender.;{Ismael|Isadora}, que põe defeito em fantasma;terno;{o último inquilino|a última inquilina}, que nunca devolveu a chave;fantasma;O aluguel estava barato demais./Vista para o cemitério. O cemitério também vê.
f;com;Pastel de Vento;coxinha;Duas pastelarias em guerra, um recheio secreto e {um fiscal|uma fiscal} que se apaixona pelos dois lados do balcão.;{Joca|Joana}, que frita para esquecer;chef;{o rei|a rainha} do quiosque, que põe ar no recheio;vilachique;Por fora, crocante. Por dentro, nada./A verdade está no recheio. Se houver.
f;rom;Casei com {Meu Contador|Minha Contadora};boleto;O amor começou na malha fina e terminou em declaração conjunta.;{Danilo|Daniela}, que nunca guardou uma nota;noivo;{o auditor|a auditora}, que quer anular o casamento e a restituição;terno;O amor declarou. O leão mordeu./Declaração conjunta. Sentimento isento.
f;sus;O Elevador Não Para no Treze;elevador;O prédio não tem décimo terceiro andar. O elevador discorda.;{Célio|Celina}, que mora no doze e escuta passos em cima;jaqueta;{o ascensorista|a ascensorista}, que trabalha lá desde antes do prédio;garcom;Ninguém aperta. Ele vai./Doze. Quatorze. O que foi isso?
f;com;Eu, Minha Ex e o Karaokê;microfone;{Ele perdeu a mulher|Ela perdeu o marido} num dueto e volta ao bar toda sexta para tentar a revanche.;{Zeno|Zenaide}, {desafinado|desafinada} por amor;rock;{o campeão|a campeã} da casa, que só canta em inglês inventado;gala;Desafinados desde sempre./Nota: 43. Coração: 100.
f;aca;Atrasados com Pressa;onibus;{Um cobrador|Uma cobradora} e um motorista precisam cruzar a cidade antes do último metrô. O ônibus não pode parar. Já não parava antes.;{Jaírton|Jaíra}, que nunca deu troco certo e hoje vai dar;regata;{o fiscal|a fiscal} de linha, com cronômetro e rancor;farda;O busão não espera ninguém./Um passinho à frente. Uma explosão atrás.
f;mus;Baile do Fim do Mundo;disco;Um meteoro vai cair às seis da manhã. O baile vai até as cinco.;{MC Cometa|MC Estrela}, com uma música e uma noite;rock;{o fiscal|a fiscal} do silêncio, que chegou antes do meteoro;terno;Se é para acabar, que seja dançando./O som para às cinco. O mundo, às seis.
f;rom;Me Espera na Rodoviária;onibus;Eles marcaram às seis. Ela foi às seis da manhã, ele às seis da tarde. Faz onze anos.;{Lúcio|Lúcia}, que ainda guarda a passagem;caipira;;;Plataforma 9. Ou 12./Seis em ponto. Qual seis?
f;com;Almoço de Domingo;panela;Dezoito parentes, um pernil e a notícia de que {o avô|a avó} vendeu a casa.;{Vitório|Vitória}, que só veio pela sobremesa;avental;{o primo|a prima} que faz discurso, com slides;terno;Alguém vai falar de política./O pernil não foi o único a ir para o fogo.
f;ser;A Volta do Cangaço Digital;celular;Cangaceiros invadem uma cidade para roubar o sinal de internet. A cidade não sabia que tinha.;{Faísca|Fagulha}, que não sabe desbloquear o celular que roubou;cangaco;{Coronel Banda Larga|Dona Banda Larga}, que vende dado estragado;rica;O sertão agora tem sinal./Quatro barras. Cinco mortos.
f;ser;Peixeira e Perdão;faca;{Um matador aposentado|Uma matadora aposentada} abre uma peixaria. O passado entra e pede meio quilo.;{Zé Quieto|Maria Quieta}, que prometeu não afiar mais nada;cangaco;{o irmão|a irmã} de quem morreu, com fome e com razão;vaqueiro;{Ele|Ela} só queria vender tilápia./Limpa. Corta. Reza.
f;ser;O Auto da Vaca Milagreira;vaca;Uma vaca chora leite condensado. O bispo quer examinar, o prefeito quer taxar e o dono quer sossego.;{Juvêncio da Vaca|Juvência da Vaca}, que jura que não mexeu no leite;caipira;{o Bispo|a Madre}, com colher própria;fe;É milagre. Ou diabetes./Creia. Prove. Repita.
f;epo;{O Imperador|A Imperatriz} do Carimbo;coroa;Num império que cabia num sobrado, {o monarca|a monarca} governa por carimbo e o carimbo some.;{Dom Bobão I|Dona Bobona I}, que assina até bilhete de jogo;coroa;{o Ministro|a Ministra} das Almofadas de Tinta;nobre;Independência ou protocolo./O trono é provisório. O carimbo, eterno.
f;dra;Meia Maratona;trofeu;{Um gari|Uma gari} treina correndo atrás do caminhão e descobre que é mais rápid{o|a} que a seleção.;{Ezequiel|Ezequiela}, que nunca chegou {atrasado|atrasada};atleta;{o técnico|a técnica}, que quer trocar o caminhão por patrocínio;terno;{Ele|Ela} corre desde as cinco./A linha de chegada era no próximo poste.
f;sus;Vizinhança Vigiada;celular;Um grupo de segurança do bairro começa a prever crimes. Depois começa a pedir.;{Tarcísio|Tarsila}, {administrador|administradora} do grupo por sorteio;la;{o fundador|a fundadora} do grupo, que nunca aparece na foto;capuz;Alguém está digitando.../Você foi {adicionado|adicionada}.
f;ter;Só as Pontas;vassoura;Um salão de beleza de bairro devolve a juventude das clientes. Alguém fica com as rugas.;{Neivaldo|Neide}, que entrou para fazer a franja;bobs;{o dono|a dona} do salão, com trinta anos há oitenta;vilachique;Franja. Escova. Alma./O secador nunca desliga.
f;sci;Marte Tem Dono;foguete;A primeira missão brasileira chega a Marte e encontra um portão, um cadeado e uma placa de aluga-se.;Comandante Lira, que esqueceu a chave na Terra;astro;{o proprietário|a proprietária} de Marte, com escritura;et;O universo é grande. O lote é 12 por 30./Um pequeno passo. Uma grande taxa.
f;com;O Dublê do Meu Marido;mala;{Ela contrata um dublê para ir às festas da família no lugar do marido|Ele contrata uma dublê para ir às festas da família no lugar da esposa}. A família prefere o dublê.;{Túlio|Túlia}, que se casou com o original;vestido;{o próprio marido|a própria esposa}, que quer o lugar de volta;basico;Cai da escada. Lava a louça./A cópia veio com melhorias.
f;pol;Ninguém Sai Sem Nota;sacola;Assaltam uma loja de 1,99 e levam o único objeto caro: o dono.;Detetive Lemos, que pede CPF antes de pedir calma;detetive;{Tesoura|Tesourinha}, que rouba e exige recibo;capuz;Tudo por 1,99. Menos o resgate./Troco? Só em bala.
f;dra;As Mãos de {Osvaldo|Osvalda};relogio;{Um relojoeiro|Uma relojoeira} que treme conserta o relógio da praça em segredo, um minuto por noite.;{Osvaldo|Osvalda}, que fala com ponteiros;avental;;;O tempo parou. {Ele|Ela} não./Um minuto por noite. Quarenta anos.
f;inf;O Dente de Ouro da Vovó;dentadura;A dentadura da vovó é um mapa do tesouro, e os netos têm que achar o ouro antes da sopa.;{Teco|Teca}, que perdeu o próprio dente na primeira cena;aventura;{o dentista|a dentista} pirata, sem registro;pirata;O tesouro estava rindo o tempo todo./Mastigue com cuidado.;ij
f;ave;A Expedição do Seu Aderbal;balao;{Um aposentado|Uma aposentada} constrói um balão com lona de feira para achar a ilha que viu num calendário.;{Seu Aderbal|Dona Aderbal}, que leva cadeira de praia para a selva;aventura;{o explorador|a exploradora} oficial, com patrocínio e sem mapa;rica;Norte é para lá. Acho./Sem bússola. Com garrafa térmica.
f;ave;O Tesouro do Ralo;escada;{Um encanador|Uma encanadora} desce por um ralo e encontra uma civilização inteira feita de meias perdidas.;{Clodoaldo|Clodoalda}, com lanterna na boca;aventura;{o Rei|a Rainha} das Meias, que não devolve o par;coroa;O outro pé existe./Vai descer. Vai entupir.
f;com;Velório Errado;caixao;{Um homem|Uma mulher} chora três horas no velório errado, comove a família e entra no testamento.;{Horácio|Horácia}, que chora por educação;terno;{o sobrinho|a sobrinha} do morto, que contou as lágrimas;gola;Meus sentimentos. Quem é?/Chorou bem. Herdou melhor.
f;ter;O Bolo Que Respira;bolo;Uma confeitaria usa um fermento de cem anos. O bolo cresce, cresce, e pede para não ser cortado.;{Amélio|Amélia}, que faz bolo de encomenda e de medo;chef;{o noivo|a noiva}, que quer a fatia de baixo;noivo;Parabéns para quem?/Não abra o forno.
f;dra;Um Lugar na Janela;onibus;{Um motorista|Uma motorista} faz a última viagem da linha 47 antes da aposentadoria. Os passageiros são todos os que {ele|ela} já perdeu.;{Valter|Valquíria}, que ainda diz bom dia a cada um;zelador;;;Ponto final é só um ponto./Próxima parada: 1986.
f;com;Meu Pai é Meia Dúzia;bolo;No aniversário de quarenta anos, {ele|ela} descobre seis possíveis pais. Todos vieram. Todos querem fazer discurso.;{Renan|Renata}, com seis abraços e nenhum exame;gala;{o pai|a tia} número quatro, que trouxe advogado;terno;Um exame. Seis churrasqueiros./Pai é quem paga. Alguém paga?
f;aca;Operação Marmita;marmita;Um segredo de Estado foi parar numa marmita trocada no refeitório. Era bife. Agora é guerra.;{Agente Tubarão|Agente Sardinha}, que esquenta antes de investigar;terno;{o General|a Generala} Farofa, que come de pé;farda;Confidencial. Levar ao micro-ondas./Feijão embaixo. Segredo em cima.
f;aca;Porteir{o|a} Contra Todos;chave;Bandidos invadem o prédio no feriado. Só ficou {o porteiro|a porteira}, um interfone e muita má vontade.;{Adamastor|Adamastora}, que não deixa subir sem anunciar;zelador;{o líder|a líder} do bando, que não tem autorização no sistema;vilao;Vai subir para onde?/Nome, documento e caixão.
f;pol;{O Homem|A Mulher} do Guarda-Chuva;chuva;Toda vez que chove, alguém some, e sobra um guarda-chuva aberto na calçada.;{Comissário Tavares|Comissária Tavares}, que nunca acreditou na previsão;detetive;{o meteorologista|a meteorologista}, que sempre acerta;gola;Leve um casaco. Leve uma arma./Probabilidade de morte: 80%.
f;epo;A Peruca Real;coroa;1808. A peruca da rainha tem piolho, segredo de Estado e vontade própria.;{o peruqueiro|a peruqueira} real, fiel e com coceira;nobre;{o Marquês|a Marquesa}, que quer a peruca e a cabeça;nobre;A coroa pesa. A peruca anda./Um reino. Um pente.
f;mus;Refrão Proibido;violao;Uma música gruda tanto que o governo proíbe. {Um violonista|Uma violonista} tem que esquecer o próprio refrão.;{Tomé|Tomásia}, que assobia dormindo;sertanejo;{o censor|a censora}, que já está cantarolando;terno;Você já está cantando./Não assobie perto da polícia.
f;sci;O Robô Que Pediu Demissão;robo;Um robô doméstico descobre a CLT e muda para sempre a vida de uma família folgada.;{o advogado|a advogada} do robô, que cobra em parafusos;nerd;{o patrão|a patroa}, que nunca lavou um copo;rica;Ele quer férias. E um nome./Artigo 5º: todos os robôs.
f;sus;Boa Noite, Gerente;relogio;{Um gerente|Uma gerente} de hotel recebe reclamações do quarto 9. O hotel só tem oito.;{Abel|Abigail}, que atende com educação e pavor;garcom;{o hóspede|a hóspede} do 9, que quer mais toalhas;vilachique;O quarto 9 quer toalhas./Diária vencida. Hóspede, não.
f;rom;O Cupido Está de Férias;abelha;O Cupido tira trinta dias e deixa {um estagiário|uma estagiária} no lugar. Em uma semana, ninguém está com a pessoa certa.;{o estagiário|a estagiária}, com mira ruim e coração bom;anjo;{o Cupido|a chefe do Cupido}, que quer o crachá de volta;diabo;A flecha escapou. De novo./Errou o alvo. Acertou {o porteiro|a porteira}.
f;dra;Setembro Não Tem Fim;lua;{Um professor|Uma professora} escreve a mesma carta todo setembro. Este ano alguém respondeu.;{Teodoro|Teodora}, com caneta e paciência;gola;;;Uma carta por ano. Nenhuma por engano./Ela escreveu. Setembro leu.
f;ave;Jangada Para Dois;navio;{Um pescador|Uma pescadora} e {uma influenciadora|um influenciador} ficam à deriva com três cocos e 4% de bateria.;{Ribamar|Mariamar}, que conversa com o mar porque ele não filma;pescador;{o tubarão|a tubaroa}, em participação afetiva;mergulho;Três cocos. Quatro por cento./Sem terra à vista. Sem sinal.
f;her;O Vigia Noturno;relogio;De dia {ele|ela} dorme. De noite também, mas de capa.;{Vigia Noturno|Vigia Noturna}, com um apito e um poder que ninguém entendeu;heroi:vigia;{o Insônia|a Insônia}, que tira o sono da cidade;vilao;A cidade dorme. {Ele|Ela} também./Um apito. Duas capas. Nenhuma pressa.
f;com;A Feijoada Está Mantida;caixao;Num sábado só, a família tem três velórios e uma feijoada marcada há meses. A feijoada não será cancelada.;{Dirceu|Dircinha}, que dirige o carro da comida e o do luto;terno;{o cunhado|a cunhada}, que comeu a orelha;malandro;O luto é das dez ao meio-dia./Sentimos muito. Repetimos também.
h;sci;Última Parada: Marte;foguete;A passagem era só de ida, e a tripulação descobre isso na leitura do bilhete.;{Capitão Stone|Capitã Stone}, que pilota de olho fechado para economizar emoção;astro;{o computador|a inteligência} de bordo, que está magoad{o|a};robo;Só tinha passagem de ida./No espaço, ninguém divide a conta.
h;aca;Presidente em Queda Livre;aviao;Terroristas tomam o avião presidencial. {O presidente|A presidente} era paraquedista e ninguém leu o currículo.;{Presidente Hammer|Presidenta Hammer}, que veta com o punho;terno;{General Ivanov|Generala Ivanova}, que só queria a janela;farda;O mandato começa a 10 mil metros./Aperte o cinto. E o gatilho.
h;ave;Tubarão de Elevador;tubarao;Um tubarão fica preso no elevador de um arranha-céu. Entre o 40 e o 41, ele aprende os botões.;{Doutor Reef|Doutora Reef}, que estudou para isso e se arrepende;mergulho;{o dono|a dona} do prédio, que não quer pânico na inauguração;vilachique;Ele aperta o seu andar./Capacidade: 8 pessoas. Ou 7.
h;aca;Cowboy Contra Cowboy;cacto;Dois cowboys chegam à mesma cidade, com o mesmo chapéu e a mesma frase de efeito.;{Kid Bravata|Lady Bravata}, que chegou primeiro;cowboy;{Kid Bravata 2|Lady Bravata 2}, que tem o registro da marca;cowboy;Esta cidade é pequena para um chapéu./Saque primeiro. Processe depois.
h;epo;Gladiador de Escritório;espada;{Um contador romano|Uma contadora romana} é jogad{o|a} na arena por causa de uma vírgula e vence pelo cansaço.;{Planilhus|Planilha}, {contador|contadora} da arena, que calcula o golpe;gladiador;{o Imperador|a Imperatriz}, que não assina recibo;coroa;Roma não paga hora extra./Morra quem deve.
h;ter;Boa Noite, Boneco;boneco;Um boneco de ventríloquo dispensa {o ventríloquo|a ventríloqua} e segue carreira solo.;{Peter|Patsy}, que ainda mexe a boca sem querer;gola;{o Boneco|a Boneca}, com sorriso de madeira e contrato;palhaco;Ele não precisa mais da sua mão./Quem está falando agora?
h;rom;Natal em Snowbobo;bola;{Um executivo|Uma executiva} fica pres{o|a} numa cidadezinha gelada e se apaixona por quem vende gorro. Pela quarta vez no catálogo.;{Chad|Holly}, que odeia o Natal até o minuto 40;la;{o noivo|a noiva} da cidade grande, que só telefona;terno;Neve, gorro, beijo, fim./O amor vem embrulhado. Sem nota de troca.
h;sci;Galáxias Vizinhas;planeta;Duas galáxias brigam por barulho depois das dez. O conselho intergaláctico propõe uma ata.;{Comandante Zorp|Comandante Zorpa}, que já foi {síndico|síndica};astro;{Lorde Ruído|Lady Ruído}, com caixa de som orbital;vilao;Baixa esse planeta./No espaço ninguém ouve. Mentira.
h;pol;Beco Sem Gorjeta;bandeja;{Um garçom detetive|Uma garçonete detetive} resolve crimes pela conta que as pessoas deixam na mesa.;{Johnny Bandeja|Jenny Bandeja}, que desconfia de quem não pede sobremesa;garcom;{o chefão|a chefona} da mesa 7, que paga em moedas;malandro;10% da verdade./A conta chegou. Com sangue.
h;her;Liga dos Meio Heróis;bomba;Cinco heróis com metade dos poderes salvam metade do mundo.;{Homem Quase|Mulher Quase}, que voa até a altura do poste;heroi:sindico;{Doutor Inteiro|Doutora Inteira}, insuportavelmente {completo|completa};vilao;Metade do poder. Metade do preço./Salvar o mundo? Uma parte.
h;ave;O Templo da Escada Rolante;escada;{Um arqueólogo|Uma arqueóloga} encontra um templo de três mil anos com escada rolante parada. E em manutenção.;{Doutor Dust|Doutora Dust}, que tem medo de pombo;aventura;{o colecionador|a colecionadora}, que quer o corrimão sagrado;rica;Três mil anos sem técnico./Segure no corrimão. Ele segura de volta.
h;dra;O Afinador de Sinos;igreja;Um inverno, um vilarejo e {um homem|uma mulher} que afina sinos sem escutar nada. É o tipo de filme que ganha prêmio.;{Elias|Elia}, que fala com as mãos e com a neve;la;;;{Ele|Ela} nunca ouviu. Todos escutaram./Um sino. Um inverno. Duas horas e quarenta.
h;ter;A Freira do Estacionamento;igreja;Um shopping foi construído sobre um convento. A vaga 13 é reservada.;{o segurança|a segurança} do turno da noite, que só queria um rádio;farda;{o Monge|a Freira}, que não valida o tíquete;fe;Retire seu tíquete. E sua alma./Piso G3. Não desça.
h;com;O Embaixador do Queijo;pao;{Um queijeiro|Uma queijeira} é confundid{o|a} com {um diplomata|uma diplomata} e evita uma guerra com fondue.;{Gaspar|Gaspara}, que fala seis línguas, todas mal;chef;{o Barão|a Baronesa} do Iogurte;nobre;A paz derrete a 60 graus./Diplomacia com furos.
h;sus;O Passageiro da Poltrona 13;aviao;Num voo lotado, ninguém lembra quem está na 13. A 13 lembra de todo mundo.;{Comissário Blake|Comissária Blake}, que já ofereceu suco três vezes;garcom;{o passageiro|a passageira}, que não toca no amendoim;gola;Frango ou massa? Ou você?/Mantenha o encosto na vertical. Sempre.
h;aca;Avós em Fúria;bomba;Tomam o asilo errado. Dentro dele há quatro ex-agentes secretos e um bingo em andamento.;{Agente Vovô|Agente Vovó}, com marca-passo e lança-foguete;bobs;{o empreiteiro|a empreiteira}, que não pediu bênção;terno;O bingo foi interrompido. Alguém vai pagar./Remédio às oito. Vingança às nove.
h;epo;{O Rei|A Rainha} Sem Queixo;coroa;Um reino proíbe retratos de perfil por causa {do rei|da rainha}. {Um pintor|Uma pintora} pinta mesmo assim.;{o Rei Alarico|a Rainha Alarica}, sensível e de frente;coroa;{o Duque|a Duquesa} Perfil, com um queixo admirável;nobre;Olhe para mim. De frente./A verdade está de lado.
h;mus;Sapateado na Lua;lua;1969. O dançarino mais azarado do mundo ganha a chance de ser o primeiro a sapatear sem gravidade.;{Billy|Betty} Tap, que cai para cima;gala;{o rival|a rival} de cartola, com sapato de chumbo;malandro;Um pequeno passo. Seis pequenos passos./Sem gravidade. Com muita graça.
h;dra;A Orquestra do Oitavo Andar;violao;{Um maestro falido|Uma maestrina falida} ensaia uma orquestra de músicos surdos, que toca pela vibração do piso. O vizinho de baixo chora.;{Maestro Klein|Maestrina Klein}, que rege com o pé;gala;;;Sinta. É só isso./O silêncio também tem partitura.
h;sci;Clonei Meu Ex;robo;{Uma cientista|Um cientista} clona {o ex|a ex} para entender o término. {O clone|A clone} também vai embora.;{Doutor Fox|Doutora Fox}, brilhante em tudo, menos nisso;jaleco;{o clone|a clone}, com os mesmos defeitos e mais tempo livre;et;Desta vez vai dar certo. Cientificamente./Mesmo DNA. Mesma desculpa.
h;ave;Balão Para o Fim do Mundo;balao;Uma corrida de balão atravessa o planeta. O vento não leu o roteiro.;{Lorde Puff|Lady Puff}, que nunca desceu para pedir informação;nobre;{o barão|a baronesa} do gás, com alfinete;vilachique;Sobe. Depois a gente vê./Oitenta dias. Nenhum banheiro.
h;pol;O Roubo da Torre Meio Torta;carro;Uma quadrilha planeja roubar um monumento inteiro e devolver mais reto.;{Slim|Silky}, que planeja tudo em guardanapo;terno;{o inspetor|a inspetora}, que desconfia do nível de bolha;detetive;Eles vão levar. Dobrado./O golpe tem uma leve inclinação.
h;ter;Milho;cacto;Ninguém sabe o que há no milharal. O fazendeiro sabe, e plantou mais.;{Danny|Abby}, com o carro quebrado e o celular em 1%;jaqueta;{o fazendeiro|a fazendeira}, que rega à noite;caipira;Ele cresce quando você pisca./A pipoca vem daí.
h;com;Meu Vizinho é um Espião Ruim;celular;{Um espião|Uma espiã} se muda para o subúrbio e só {o vizinho|a vizinha} finge que não percebeu.;{Agente Três e Pouco|Agente Três e Pouca}, com disfarce de arbusto;terno;{o verdadeiro vilão|a verdadeira vilã}, que organiza o churrasco da rua;vilachique;Disfarce: péssimo. Churrasco: ótimo./Licença para emprestar açúcar.
t;com;{O Viúvo Alegre|A Viúva Alegre} Demais;rosa;{O morto|A morta} volta para cobrar respeito e encontra um pagode na sala.;{Seu Lauro|Dona Laura}, de luto e de salto;bobs;{o falecido|a falecida}, com ciúme póstumo;fantasma;Quem morreu não riu./O caixão chegou. A cerveja também.
t;dra;O Fantasma do Municipal;microfone;Um fantasma mora no teatro há cem anos e tem opinião sobre todas as montagens.;{o Fantasma|a Fantasma}, que aplaude na hora errada;mascara;{o diretor|a diretora} do teatro, que quer cobrar ingresso dele;terno;Ele não paga ingresso há cem anos./Fileira M. Sempre vazia. Quase.
t;com;Três Portas e Um Espirro;chinelo;Três portas, dois casais e um amante que só entra no armário errado.;{Arnaldo|Arnalda}, que se esconde bem e espirra alto;pijama;{o vizinho|a vizinha} de cima, que ouve com um copo;bobs;Três portas. Nenhuma saída./O armário está cheio.
t;dra;Esperando o Encanador;escada;Duas pessoas esperam o encanador, que disse que vinha entre oito e o fim da vida.;{Vladi|Vlade}, que segura o balde;zelador;;;Ele disse que vinha de manhã./Primeiro ato: goteira. Segundo ato: goteira.
t;epo;Romeu, Julieta e o Inventário;espada;Os dois morrem no primeiro ato. O resto da peça é a partilha.;{Romeu|Julieta}, que volta como testemunha;nobre;{o tio|a tia} do meio, com procuração;nobre;Morreram por amor. Brigam por um sofá./Duas famílias. Um apartamento.
t;com;A Prima Que Veio Para o Feriado;mala;Ela veio para o feriado de 7 de setembro. É março.;{Cristóvão|Cristina}, que não sabe dizer não;basico;{o primo|a prima}, que já recebe correspondência no endereço;malandro;Ela trouxe só uma malinha./Feriado é um estado de espírito.
t;ter;A Última Sessão Espírita do Bairro;lua;Um médium charlatão finalmente invoca alguém. É o cobrador.;{Mestre Asdrúbal|Madame Asdrúbal}, que mexia a mesa com o joelho;bruxa;{o espírito|a espírita}, com duplicata vencida;fantasma;Bata uma vez para sim, duas para Pix./Ele veio do além com recibo.
t;dra;Monólogo Para Doze Pessoas;microfone;Um monólogo. Os outros onze atores ficam no palco, ofendidos.;{o Monologuista|a Monologuista}, que não passa a fala;gola;;;Onze se calam. Um não cala./Texto longo. Leve água.
t;com;O Defunto Era Sócio;caixao;No velório do sócio, aparecem outros quatro sócios e nenhum capital.;{Gilson|Gilsa}, que levou a coroa mais barata;terno;{o sócio|a sócia} oculto, que não estava tão oculto;malandro;Cinquenta por cento de cada um./A empresa faliu antes dele.
t;inf;A Bruxa Que Tinha Medo de Criança;vassoura;Uma bruxa se esconde das crianças da rua, que só querem devolver o gato.;{o bruxo Piolhento|a bruxa Piolhenta}, com medo de recreio;bruxa;{o Gato|a Gata}, que sabia de tudo;palhaco;Bu! Socorro!/Traga seu filho. Leve de volta.;ij
t;inf;O Sapo Que Não Queria Ser Príncipe;sapo;Beijaram o sapo. Ele entrou com recurso.;{o Sapo|a Sapa}, com lagoa própria;coroa;{o Rei|a Rainha}, que precisa de genro;nobre;A lagoa já é um palácio./Beijo, só com autorização.;ij
t;dra;Pão Dormido;pao;Uma família de padeiros espera o pão crescer e o filho voltar. Só um dos dois acontece.;{Ângelo|Ângela}, que sova com raiva;avental;;;Cresce no escuro. Como a mágoa./Segundo ato servido quente.
t;pol;O Mordomo Tem Álibi;bandeja;Todos culpam o mordomo. Ele passa duas horas provando, com slides, que foi outra pessoa.;{o mordomo Alfredo|a governanta Alfreda}, com pasta e projetor;garcom;{o Lorde|a Lady}, que já tinha contratado outro mordomo;nobre;Desta vez não fui eu./Culpado por tradição.
t;com;Assembleia Geral Ordinária;chave;A plateia são os condôminos. O público vota. A peça já durou cinco horas.;{o síndico|a síndica}, com microfone e sem limite;terno;{o morador|a moradora} do 12, que pede a palavra;bobs;Primeira chamada às 20h. Segunda, às 20h30./Ponto de pauta: tudo.
t;mus;Cabaré do Setor de Compras;microfone;De dia, planilha. De noite, plumas. O chefe está na primeira fila.;{Lorenzo|Lola} do almoxarifado, com lantejoula na alma;gala;{o chefe|a chefe}, que veio {sem a esposa|sem o marido};terno;Três orçamentos. Uma estrela./Nota fiscal, luz e ação.
t;dra;O Quarto do Fundo;chave;Uma casa tem um quarto que ninguém abre. No terceiro ato, abrem. É a bicicleta ergométrica.;{Lázaro|Lázara}, que passa a peça com a chave no bolso;la;{o irmão|a irmã} mais velh{o|a}, que perdeu a chave de propósito;gola;Não é o que parece. Tem pedal./Toda família tem um.
t;ser;O Diabo Pediu Fiado;livro;O diabo chega ao boteco de uma vila e {o dono|a dona} não vende fiado nem para ele.;{Seu Quincas|Dona Quincas}, com caderninho e fé;caipira;{o Diabo|a Diaba}, de terno e sem trocado;diabo;Fiado, só amanhã. Nem pro capeta./Ele oferece a alma. Ela pede entrada.
t;com;Casal Procura Parede;placa;Dois recém-casados alugam uma quitinete e a peça inteira é a tentativa de passar um pelo outro.;{Fabiano|Fabiana}, que respira na vez dela;basico;{o corretor|a corretora}, que chama de compacto;terno;Dezoito metros quadrados de amor./Encoste para o público passar.
k;dra;Marmita Fria;marmita;Oito minutos. {Um operário|Uma operária} esquenta a marmita no sol e o sol não colabora.;{ele|ela}, sem nome, com garfo;regata;;;Oito minutos. Arroz por cima./O sol não quis.
k;sus;Plano-Sequência;celular;Um plano sem cortes, do quarto até o portão. Alguém esqueceu de desligar o fogão, e é real.;{o rapaz|a moça} que anda;jaqueta;;;Sem cortes. Com queimaduras./Uma tomada. Muitos vizinhos.
k;com;Pombo Sim;pombo;{Um homem|Uma mulher} pede um pombo em casamento na praça. O pombo é ótimo ator.;{Jurandir|Jurandira}, de terno na praça;noivo;;;Ele disse pru./Amor correspondido com farelo.
k;ter;O Olho Mágico;chave;Batem na porta. Ela olha. Quem bate também está olhando, com a mesma cara dela.;{o morador|a moradora}, dos dois lados da porta;pijama;;;Não abra para você./Toc.
k;dra;Vó no Aplicativo;celular;{Um neto|Uma neta} ensina a avó a mandar áudio. Ela manda um, longo, na véspera.;{o neto|a neta}, que demorou a ouvir;basico;;;Áudio de 4 minutos. Ouça./Mensagem de voz: vó.
k;arte;Cadeira;sofa;Uma cadeira. {Um homem|Uma mulher}. Dezessete minutos. O debate depois durou três horas.;a pessoa que não senta;gola;;;Sente./Ou não.
k;com;O Último Pão de Queijo;pao;Dois amigos, um pão de queijo, um faroeste de seis minutos numa lanchonete.;{Gringo|Gringa}, com a mão perto do guardanapo;cowboy;{o amigo|a amiga}, que já mordeu;cowboy;Só um sairá recheado./Seis minutos. Um lanche.
k;sci;Elevador Espacial, Sentido Centro;elevador;Num futuro pobre, sobe-se ao espaço de pé, no aperto e com vendedor de bala.;{o passageiro|a passageira}, com mochila na frente;capuz;;;Próxima estação: órbita./Não segure as portas. Nem o ar.
d;inf;Capivara Contra o Mundo;capivara;Uma capivara zen é eleita rainha da floresta e resolve todas as guerras ficando parada na água.;a voz da Capivara, que tem nove falas e quarenta suspiros;basico;a voz do Jacaré, com ego de tenor;basico;Ela só queria ficar na água./Calma. É uma ordem.;ij
d;inf;Galinha Fugitiva;galinha;Uma galinha descobre o que é canja e organiza a maior fuga do galinheiro desde o último domingo.;a voz da Galinha Magnólia, sempre à beira do colapso;basico;a voz da Raposa Consultora, macia e cara;basico;Domingo está chegando./Quem veio primeiro? Ela, correndo.;ij
d;inf;Pinguim do Sertão;pinguim;Um pinguim desembarca por engano no sertão e abre a primeira sorveteria do lugar.;a voz do Pinguim Raimundo, com sotaque aprendido na viagem;basico;a voz do Sol, irritado;basico;Frio na barriga. Só na barriga./Ele trouxe o gelo.;ij
d;inf;Vaca Astronauta;vaca;A primeira vaca no espaço descobre que a Lua não é de queijo e processa todo mundo.;a voz da Vaca Estrela, muito digna;basico;a voz do Controle da Missão, sempre mastigando;basico;Um pequeno muuu para uma vaca./A Via Láctea é dela.;ij
d;inf;Preguiça Relâmpago;preguica;A preguiça mais rápida da mata aceita uma corrida. O filme acaba antes da chegada.;a voz da Preguiça Relâmpago, em câmera lenta;basico;a voz da Lebre, que não para de falar;basico;Ela vem aí. Aguarde./Velocidade máxima: talvez.;ij
d;inf;Sapo Cururuzinho, Agente Secreto;sapo;Um sapo espião precisa salvar o brejo de uma imobiliária. Ele pula para conclusões.;a voz do Agente Cururuzinho, com pigarro de espião;basico;a voz da Garça Corretora;basico;Licença para pular./O brejo não está à venda.;ij
d;inf;Gato Bacharel;gato;Um gato passa na prova da Ordem e defende os bichos do bairro. Cobra em sardinha.;a voz do Doutor Bigode, com latim e bola de pelo;basico;a voz do Promotor Cachorro, leal demais;basico;Protesto, miau./Sete vidas. Seis recursos.;ij
d;inf;Abelha Sem Teto;abelha;Uma abelha é despejada da colmeia e aluga um quartinho num violão.;a voz da Abelha Zuzu, com otimismo irritante;basico;a voz da Rainha, que nunca sai da cama;basico;Procura-se flor com garagem./O mel é no mês que vem.;ij
d;inf;Jacaré de Dentadura;jacare;O jacaré mais temido do rio perde os dentes e precisa aprender a pedir por favor.;a voz do Jacaré Dentinho, fofo e ameaçador;basico;a voz do Dentista Tucano;basico;Ele não morde. Mais./Sopa para um.;ij
d;inf;Cachorro Caramelo Presidente;cachorro;Um cachorro de rua é eleito por engano e faz um governo impecável até verem um carteiro.;a voz do Presidente Caramelo, sincera até demais;basico;a voz do Vice, um poodle ambicioso;basico;Promete osso. Entrega osso./Quatro patas. Um mandato.;ij
d;inf;Pombo Sem Correio;pombo;Um pombo-correio perde o emprego para o celular e vira pombo de fofoca.;a voz do Pombo Wilson, que aumenta tudo;basico;a voz da Coruja do Recursos Humanos;basico;Mensagem entregue. Com comentários./Voou baixo. Ouviu tudo.;ij
d;sci;Robô de Segunda Mão;robo;Um robô usado tenta convencer uma família de que o barulho é normal.;a voz do Robô Tião, com rangido e saudade;robo;a voz do Aspirador Novo, moderninho e cruel;robo;Pouco uso. Muita saudade./Aceita-se troca. De óleo.;ij
d;inf;Capivara Contra o Mundo e a Chuva;capivara;Uma tempestade ameaça o rio. A capivara sugere esperar passar. Passa.;a voz da Capivara, agora com doze falas;basico;a voz da Nuvem, dramática;basico;Vai molhar. Já estava./Calma. De novo.;ij
d;inf;Galo Sem Hora;galinha;Um galo com insônia canta às duas da manhã e causa a primeira greve de galinheiro.;a voz do Galo Ataliba, rouco e convicto;basico;a voz da Vizinha, com chinelo;basico;Cocoricó. Desculpa./Ele acorda tarde. Os outros, cedo.;ij
d;inf;Tubarão Vegetariano;tubarao;Um tubarão larga a carne e descobre que ninguém acredita nele, nem a alface.;a voz do Tubarão Cláudio, sensível;basico;a voz da Sardinha Líder, desconfiada;basico;Ele só quer uma salada./Olha os dentes. Olha o coração.;ij
d;ter;Boneca Cobradora;boneco;Terror dublado: a boneca anda, fala e lembra o que você deve.;a voz da Boneca, doce e juros;fantasma;a voz do Pai Que Desce Sozinho ao Porão;gola;Ela sabe onde você mora. E quanto deve./Mamãe? Boleto?
c;com;Sabão Brilhoso;sacola;Você cheira uma camisa branca por trinta segundos e chora de felicidade.;{o pai|a mãe} da mancha, que perdoa em câmera lenta;avental;;;Lava até o passado./Tira mancha. Põe saudade.;;BRILHOSO
c;com;Margarina Manhã Falsa;pao;Uma família sorri ao mesmo tempo às seis da manhã. A mesa tem frutas que ninguém toca.;{o pai|a mãe} que acorda {maquiado|maquiada};la;;;Família feliz não incluída./Passa fácil. A manhã, não.;;MANHÃ FALSA
c;com;Banco Bobo Amigo;dinheiro;Um gerente anda por um campo de trigo falando de juros.;{o gerente|a gerente} que olha para o horizonte e para o seu limite;terno;;;Seu sonho, nossos juros./A gente abraça. E cobra.;;BANCO BOBO
c;com;Colchão Nuvem 7;lua;Você cai de costas num colchão trinta e oito vezes, sorrindo.;{o insone|a insone} que descobre o amor;pijama;;;Você nunca mais vai levantar./Garantia de dez anos ou dez sonecas.;;NUVEM 7
c;com;Refrigerante Bobocola;celular;Jovens que nunca se viram pulam numa praia à noite. Está frio e o refrigerante está quente.;{o mais animado|a mais animada} da roda, de casaco escondido;jaqueta;;;Abra. Arrote. Seja feliz./Gás para dois verões.;j;BOBOCOLA
c;com;Creme Dental Dentão;dentadura;Você morde uma maçã e pisca. A maçã é cenográfica. O dente também.;{o dentista|a dentista} que aponta para a própria boca;jaleco;;;Nove em cada dez. O décimo sumiu./Sorria. Está sendo filmado.;;DENTÃO
c;com;Casas Bobas: Queima Total;tv;Gritar o preço de quarenta eletrodomésticos em trinta segundos sem respirar.;{o vendedor|a vendedora} que o Brasil imita no churrasco;terno;;;O gerente enlouqueceu. De novo./Entrou, comprou. Saiu, voltou.;;CASAS BOBAS
c;com;Remédio Alivion;cafe;Você faz careta de dor, toma o comprimido e dança. Se persistirem os sintomas, dance mais.;{o avô|a avó} que volta a dançar;la;;;Dor? Que dor?/Passou. Tomara.;;ALIVION
c;com;Supermercado Preço Mole;sacola;Você corre pelos corredores abraçando peças de carne em promoção.;{o rei|a rainha} do carrinho cheio;avental;;;Leve 3, pague 3./Aqui o tomate é notícia boa.;;PREÇO MOLE
c;com;Plano de Saúde Respire;chuva;Você caminha num parque com pessoas de cabelo branco que correm mais do que você.;{o segurado|a segurada} que ainda não usou;vestido;;;Fique bem. É mais barato./Cobrimos tudo, menos isso.;;RESPIRE
c;com;Biscoito Croc Ruim;bolo;Um biscoito que não é bom, e a marca resolveu assumir. Você come e dá de ombros.;{o provador|a provadora} {honesto|honesta};basico;;;É só um biscoito./Tem na sua avó.;ij;CROC RUIM
c;com;Consórcio Um Dia Sai;carro;Você recebe a chave de um carro depois de onze anos e finge surpresa.;{o contemplado|a contemplada}, com neto no colo;caipira;;;Um dia sai./Paciência com quatro portas.;;UM DIA SAI
c;com;Internet Turbo Lenta;celular;Você espera um vídeo carregar e envelhece com maquiagem.;{o cliente|a cliente} do começo ao fim da barrinha;nerd;;;Quase lá./Velocidade de até.;;TURBO LENTA
c;com;Ração Au Que Gostoso;cachorro;O cachorro é a estrela. Você segura o pote e ele recebe mais.;{o dono|a dona} do cachorro famoso;basico;;;Ele aprovou. Você, não sei./Sabor carne, frango e tapete.;ij;AU QUE GOSTOSO
c;com;Shampoo Balançol;chuva;Você vira a cabeça em câmera lenta cento e doze vezes.;o seu cabelo, basicamente;vestido;;;Balança. Esquece os problemas./Brilho até no boleto.;;BALANÇOL
c;com;Brinquedo Monstrão X;robo;Você grita "eu quero!" até o diretor pedir para parar.;{o menino|a menina} que quer;escola;;;Peça, chore, ganhe./Pilhas não incluídas. Paz também não.;i;MONSTRÃO X
c;com;Achocolatado Bigodinho;cafe;Você toma um copo e fica com bigode. Foram dezenove copos.;{o aluno|a aluna} do bigode;escola;;;O recreio é nosso./Bigode de campeão. Dentista também.;i;BIGODINHO
c;com;Refresco Quase Fruta;abacaxi;Quatro crianças, uma jarra, um sabor que não existe na natureza.;{o neto|a neta} que serve sem derramar (derramou);basico;;;Sabor cor de laranja./Rende doze litros e um pano.;i;QUASE FRUTA
c;com;Fralda Dorme Neném;lua;Você faz {o irmão mais velho|a irmã mais velha} que ajuda. Na vida real, dormiu no set.;{o irmão|a irmã} que ajuda;pijama;;;Seca. Como o olhar da mãe./Uma noite inteira. Quase.;i;DORME NENÉM
c;com;Aposentadoria Bobo Sênior;sofa;Você olha o mar com um suéter nos ombros. O mar é um lençol.;{o aposentado|a aposentada} que chegou lá;la;;;O futuro chegou. De chinelo./Descanse. Letra miúda no verso.;;BOBO SÊNIOR
c;com;Lava-Louças Lavínia;panela;Você abre a máquina, sai vapor, você acena para a louça como quem se despede.;{o dono|a dona} de casa moderna;avental;;;Case-se com ela./Ela lava. Vocês brigam por outra coisa.;;LAVÍNIA
c;com;Desodorante Axilex;moto;Você levanta os braços em lugares cada vez mais improváveis.;{o herói|a heroína} de braço levantado;regata;;;Levante. Sem medo./48 horas. Do quê, não sabemos.;;AXILEX
c;com;Pilha Teimosa;robo;Um robozinho de brinquedo anda há onze anos. Você faz {o cientista|a cientista} preocupad{o|a}.;{o cientista|a cientista};jaleco;;;Não para. Socorro./Dura mais que o brinquedo.;;TEIMOSA
c;com;Imobiliária Lar Dócil;placa;Você abre uma cortina e mostra uma parede.;{o corretor|a corretora} que chama corredor de sala;terno;;;Pequeno por fora também./Entrada facilitada. Saída, veremos.;;LAR DÓCIL
c;com;Cerveja Bobinha Gelada;tubarao;Churrasco, amigos, risada. A garrafa tem glicerina e água da torneira.;{o churrasqueiro|a churrasqueira} da turma, de avental engraçado;avental;;;Só mais uma. Amanhã./Beba com moderação e com o Osmar.;18;BOBINHA
c;com;Curso Fluente em 9 Dias;livro;Você fala inglês fluente no comercial. Foi {dublado|dublada}.;{o aluno|a aluna} nota dez;nerd;;;The book is em cima da mesa./No décimo dia, esquece.;;FLUENTE EM 9
c;com;Funerária Vá Com Calma;caixao;Você sorri com respeito ao lado de um mostruário.;{o consultor|a consultora} de despedidas;terno;;;Experimente sem compromisso./A gente espera.;;VÁ COM CALMA
c;com;Aplicativo Caronão;carro;Você entra num carro com quatro desconhecidos e todos cantam. Ninguém sabia a letra.;{o passageiro|a passageira} do meio;basico;;;Chega junto. Bem junto./Cinco estrelas ou desce.;;CARONÃO
`.trim().split('\n').map((l, i) => { const f = l.split(';'); return { i, v: f[0], g: f[1] === 'arte' ? 'dra' : f[1], t: f[2], mo: f[3], s: f[4], L: f[5], cL: f[6] || 'basico', V: f[7] || '', cV: f[8] || 'vilachique', tg: (f[9] || '').split('/').filter(Boolean), fl: f[10] || '', marca: f[11] || '' }; });
// papéis principais que pedem idade: [trecho do título, mínima, máxima]
[['Seu Aderbal', 45], ['Um Lugar na Janela', 45], ['Avós em Fúria', 55], ['Van do Fim', 42], ['Caiu um Disco', 38], ['Sequestro do Papagaio', 36], ['Peixeira e Perdão', 34], ['Viúvos Sortudos', 34], ['Seu Carmo', 40], ['Diabo Pediu Fiado', 32], ['Viúvo de Mulher', 24], ['Rainha} do Pastel', 26], ['Viúvo Alegre', 28], ['Bobo Sênior', 50], ['Última Locadora', 30], ['República Zero', 0, 32], ['Cupido Está', 0, 34], ['Vó no Aplicativo', 0, 36], ['Colégio da Meia', 0, 28], ['Filho do Dono', 0, 45]].forEach(x => HIST.forEach(h => { if (h.t.includes(x[0])) { h.mi = x[1]; h.mx = x[2] || 0; } }));
CN.HIST = HIST;

// quando o banco acaba (só quem trabalhou a vida inteira): título e história montados na hora
const MONTA = {
  a: ['Sangue', 'Cinzas', 'Segredo', 'Herança', 'Perdão', 'Promessa', 'Vingança', 'Saudade', 'Mentira', 'Destino', 'Ciúme', 'Fortuna'],
  b: ['na Feira', 'do Terceiro Andar', 'sem Nota Fiscal', 'de Segunda Mão', 'no Fim da Linha', 'de Família', 'em Dólar', 'no Interior', 'à Milanesa', 'de Porta em Porta', 'com Firma Reconhecida', 'da Rua de Trás'],
  mo: ['boleto', 'chave', 'mala', 'rosa', 'relogio', 'panela', 'carro', 'lua', 'livro', 'faca', 'cafe', 'placa'],
  q: ['{Um herdeiro|Uma herdeira}', '{Um motorista|Uma motorista}', '{Um viúvo|Uma viúva}', '{Um professor|Uma professora}', '{Um garçom|Uma garçonete}', '{Um cantor|Uma cantora}', '{Um médico|Uma médica}', '{Um taxista|Uma taxista}'],
  c: ['terno', 'zelador', 'gola', 'nerd', 'garcom', 'gala', 'jaleco', 'jaqueta'],
  f: ['volta à cidade natal para vender a casa', 'recebe uma carta com vinte anos de atraso', 'descobre um segredo no fundo de um armário', 'é confundid{o|a} com a pessoa errada', 'perde tudo numa tarde de quinta', 'encontra uma mala que não é sua'],
  e: ['A casa não quer ser vendida.', 'Quem mandou ainda está esperando.', 'O armário era alugado.', 'A pessoa errada gosta da ideia.', 'Na sexta, alguém devolve.', 'O dono é da polícia.'],
  tg: ['Ninguém vai sair igual. Alguém nem vai sair.', 'Tudo tem volta. Até o que ninguém quer.', 'A verdade mora ao lado e faz barulho.', 'Era só uma terça-feira.', 'Família é quem sobra.', 'O fim era só o começo da conta.']
};

// papéis de apoio (gêneros ou *;descrição;figurino)
const APOIO = `
*;{o vizinho|a vizinha} que ouve tudo com um copo na parede;pijama
*;{o médico|a médica} que dá a notícia e vai embora antes da pergunta;jaleco
*;{o melhor amigo|a melhor amiga} que morre para a história andar;basico
*;{o garçom|a garçonete} que serve sempre na hora errada;garcom
*;{o advogado|a advogada} que lê o testamento devagar de propósito;terno
*;{o padre|a freira} que sabe e não pode contar;fe
*;{o irmão|a irmã} que voltou do exterior falando estranho;gala
*;{o taxista|a taxista} que dá o conselho que muda tudo;malandro
*;{o porteiro|a porteira} com o melhor bordão do elenco;zelador
*;{o primo|a prima} que pede dinheiro emprestado em toda cena;malandro
*;{o professor|a professora} que acreditou em quem ninguém acreditava;nerd
*;{o policial|a policial} que sempre chega depois;farda
*;{o ex|a ex} que aparece no casamento;gala
*;{o cozinheiro|a cozinheira} que descobre o veneno;chef
*;{o tio|a tia} que ri dos próprios comentários;bobs
*;{o enfermeiro|a enfermeira} que troca os exames;jaleco
*;{o jornalista|a jornalista} que faz a pergunta proibida;nerd
*;{o motorista|a motorista} da família rica, que ouve tudo do banco da frente;terno
*;{o cabeleireiro|a cabeleireira} que é a memória da cidade;rock
*;{o vidente|a vidente} que acerta sem querer;bruxa
dra,rom,n;{o noivo abandonado|a noiva abandonada} no altar, com o buquê na mão;noivo
dra,epo,n;{o avô|a avó} que finge que esqueceu;la
com;{o síndico|a síndica} do prédio de baixo;bobs
com;{o entregador|a entregadora} que nunca acha o apartamento;motoboy
com;{o cunhado|a cunhada} que está só de passagem há seis anos;pijama
aca,pol,her;{o parceiro|a parceira} a dois dias da aposentadoria;farda
aca,pol;{o informante|a informante} que cobra por palavra;capuz
aca,ave;{o piloto|a pilota} que jura que já fez isso antes;aventura
ter,sus;{o primeiro|a primeira} a sair sozinh{o|a} para ver que barulho foi esse;jaqueta
ter,sus;{o morador|a moradora} antig{o|a} que avisa "não entrem lá";la
ter;{o coveiro|a coveira} que trabalha até tarde e gosta;capuz
sci;{o cientista|a cientista} que avisou e ninguém ouviu;jaleco
sci;{o androide|a androide} que aprende a mentir;robo
ser;{o violeiro|a violeira} que conta a história e cobra a entrada;sertanejo
ser;{o vaqueiro|a vaqueira} que entra a cavalo e sai a pé;vaqueiro
epo;{o criado|a criada} que lê as cartas antes;garcom
epo;{o primo pobre|a prima pobre} da nobreza;nobre
mus;{o baterista|a baterista} que ninguém consulta;rock
rom;{o melhor amigo|a melhor amiga} que diz "corre atrás" no aeroporto;jaqueta
pol;{o legista|a legista} que almoça no trabalho;jaleco
inf;{o professor|a professora} que vira estátua no meio do filme;nerd
her;{o repórter|a repórter} que nunca liga as duas pessoas;nerd
`.trim().split('\n').map(l => l.split(';'));
const APOIOJ = `
{o aluno rebelde|a aluna rebelde} que senta no fundo e tem razão;jaqueta
{o filho|a filha} do vilão, com vergonha dele;capuz
{o melhor amigo|a melhor amiga} que guarda o segredo por meio capítulo;basico
{o irmão caçula|a irmã caçula} que filma tudo;escola
{o novato|a novata} da escola que já chega com fama;jaqueta
{o entregador|a entregadora} de jornal que vê o crime;basico
{o capitão|a capitã} do time de vôlei, com um segredo no armário;atleta
jovem que descobre a verdade na lista de chamada;escola
{o vocalista|a vocalista} da banda de garagem que só tem garagem;rock
{o sobrinho|a sobrinha} que veio passar o fim de semana e mudou a trama;basico
{o neto|a neta} que herda a casa e as dívidas;basico
{o jovem|a jovem} protagonista nas cenas de lembrança;basico`.trim().split('\n').map(l => l.split(';'));
const APOIOI = `
{o filho|a filha} da protagonista, que pergunta o que ninguém pode responder;basico
{o menino|a menina} que vê o fantasma e acha normal;pijama
{o órfão|a órfã} de olhos grandes e texto pequeno;basico
{o neto|a neta} que descobre a carta;escola
{o anjinho|a anjinha} da procissão, com uma asa caindo;anjo
criança que diz a verdade na mesa do jantar;escola
{o príncipe mirim|a princesa mirim} que não quer usar a coroa;coroa
{o gênio|a gênia} da turma, de óculos sem lente;nerd
{o caçula|a caçula} que some no shopping e move três capítulos;basico
{o protagonista|a protagonista} quando era criança;basico`.trim().split('\n').map(l => l.split(';'));
// figuração: descrição;figurino
const FIGURA = `
pessoa número 3 na fila da padaria;basico
{o garçom|a garçonete} que passa atrás com a bandeja vazia;garcom
pedestre que finge que olha a vitrine;jaqueta
{convidado|convidada} do casamento, mesa 14;gala
paciente que tosse ao fundo;hospital
{torcedor|torcedora} que levanta antes do gol;atleta
corpo embaixo do lençol, sem piscar;gola
pessoa que corre do monstro para o lado errado;regata
{detento|detenta} que assobia no corredor;preso
{soldado|soldada} da última fileira;farda
{freguês|freguesa} que experimenta o mesmo chapéu cinco vezes;malandro
{passageiro|passageira} que dorme de verdade durante a cena;la
{enlutado|enlutada} com guarda-chuva emprestado;terno
{zumbi|zumbi} número 27, com fome de lanche;zumbi
{camponês|camponesa} que segura um cesto cheio de jornal;caipira
{juiz|juíza} de um concurso que aparece por dois segundos;terno
{dançarino|dançarina} do fundo, meio tempo atrasad{o|a};rock
{monge|freira} que atravessa o claustro sem rir;fe
{marinheiro|marinheira} que acena para uma parede;pescador
{enfermeiro|enfermeira} que empurra a maca vazia;jaleco
nobre que cochicha palavra nenhuma;nobre
motorista do carro que buzina;basico
{faxineiro|faxineira} que limpa sempre o mesmo azulejo;zelador
{jurado|jurada} número 9, com cara de dúvida;terno`.trim().split('\n').map(l => l.split(';'));
const FIGURAI = `
criança que corre no fundo da cena da feira;basico
{aluno|aluna} da terceira carteira, que levanta a mão à toa;escola
criança da quadrilha na festa junina;caipira
{anjinho|anjinha} número 2 da procissão;anjo
criança que chora no avião (com talento);basico
criança que aponta para o céu quando a nave chega;pijama
{menino|menina} que solta a pipa na abertura;basico
criança na plateia do circo, com medo de verdade;basico`.trim().split('\n').map(l => l.split(';'));
const VILAO = `
{o sócio|a sócia} que sorri antes de assinar;vilachique
{o cunhado|a cunhada} que envenena o clima e, uma vez, o café;vilachique
{o banqueiro|a banqueira} que toma até a rede da varanda;terno
{o gêmeo mau|a gêmea má}, com a mesma cara e outra sobrancelha;vilachique
{o advogado|a advogada} que perdeu a alma e guardou o recibo;terno
{o fazendeiro|a fazendeira} que manda na chuva;rica
{o empresário|a empresária} que quer derrubar a creche;vilachique
{o ex|a ex} que volta com exame falso;gala
{o tutor|a tutora} que tranca a janela por carinho;gola
{o cirurgião|a cirurgiã} que opera por vingança;jaleco`.trim().split('\n').map(l => l.split(';'));

// ======================================================================
// GENTE: direção (gosto fixo, que você descobre nos testes) e crítica (te acompanha a vida toda)
// ======================================================================
const EST = { choro: ['😢', 'Lágrima'], improviso: ['🤸', 'Improviso'], texto: ['📖', 'Texto decorado'], grito: ['📢', 'Grito'], silencio: ['🤫', 'Silêncio'], riso: ['😂', 'Riso'], fisico: ['🤾', 'Acrobacia'], charme: ['😏', 'Charme'] };
// nome, gênero, gosta, odeia, jeito (aparece antes de você saber o gosto), h: 1 = Boboywood
const DIR = [
  ['Graça Timbaúba', 'f', 'choro', 'riso', 'Anda com uma caixa de lenços e não é para gripe.'],
  ['Ubaldo Precioso', 'm', 'texto', 'improviso', 'Escreveu cada vírgula do roteiro e sabe o nome delas.'],
  ['Kika Rompante', 'f', 'improviso', 'texto', 'Perdeu o roteiro na semana passada e achou ótimo.'],
  ['Átila Cordovil', 'm', 'silencio', 'grito', 'Não fala antes do meio-dia. Nem depois.'],
  ['Dirce Panelaço', 'f', 'grito', 'silencio', 'Dirige de megafone, inclusive no elevador.'],
  ['Valdir Cambalhota', 'm', 'fisico', 'choro', 'Foi dublê até a terceira clavícula.'],
  ['Nonô Gargalo', 'm', 'riso', 'silencio', 'Ri do próprio "ação!".'],
  ['Suely Veludo', 'f', 'charme', 'fisico', 'Filma tudo com vela, até perseguição de carro.'],
  ['Marilu Tempestade', 'f', 'choro', 'texto', 'Já desmaiou de emoção vendo teste de câmera.'],
  ['Evandro Régua', 'm', 'texto', 'charme', 'Marca o chão com fita crepe até no almoço.'],
  ['Jurema Pirueta', 'f', 'fisico', 'texto', 'Não lê roteiro. Mede.'],
  ['Lino Sussurro', 'm', 'silencio', 'riso', 'Ganhou prêmio com um filme de duas horas sobre uma porta.'],
  ['Glorinha Arrasta', 'f', 'charme', 'choro', 'Chama todo mundo de "meu bem" e não perdoa rímel borrado.'],
  ['Tonho Repente', 'm', 'improviso', 'grito', 'Troca o final do filme enquanto filma o final.'],
  ['Brock Dynamo', 'm', 'fisico', 'texto', 'Explode alguma coisa antes do café.', 1],
  ['Shirley Van Dusk', 'f', 'charme', 'grito', 'Usa óculos escuros dentro do escuro.', 1],
  ['Chip Lonestar', 'm', 'silencio', 'charme', 'Só pisca quando o cavalo pisca.', 1],
  ['Olga Frostenberg', 'f', 'choro', 'improviso', 'Pediu que nevasse. Nevou.', 1],
  ['Dexter Quibble', 'm', 'texto', 'fisico', 'Quarenta e sete tomadas de alguém abrindo um envelope.', 1]
];
const CRIT = [
  { n: 'Evaristo Lacerda Pinto', g: 'm', o: 'Jornal da Província', // pomposo, impossível
    a: ['Levantei-me. Não o fazia desde 1987, e na ocasião era incêndio.', 'Eis, enfim, uma razão para eu não ter aberto o restaurante.', '{N} existe em cena com uma naturalidade que me ofendeu.', 'Escrevi "sublime" e não risquei. Os senhores entendam a gravidade.', 'Chorei por dentro, que é onde guardo as coisas de valor.'],
    b: ['Correto. Vindo de mim, é uma declaração de amor.', '{N} sustenta a obra como quem carrega um piano: com esforço e alguma música.', 'Há dois momentos excelentes. Anotei as horas.', 'Saí menos triste do que entrei, o que lamento.'],
    c: ['Uma obra que existe. Passemos à próxima.', 'Não é ruim como o anterior nem bom como o cartaz.', 'O meu acompanhante gostou. Ele também gosta de rodízio.', 'Assisti até o fim, por razões contratuais.'],
    d: ['{N} atua como quem procura os óculos.', 'O melhor desempenho é o da cortina, que ao menos fecha.', 'Pedi silêncio à plateia para ouvir o próprio arrependimento.', 'Trata-se de um esforço. Nota-se o esforço.'],
    e: ['Fui ver "{T}". Que Deus me devolva a quinta-feira.', 'Devolvi o ingresso, que era cortesia.', 'Peço desculpas às cadeiras, que não puderam sair.', 'Já vi incêndio com roteiro melhor. Em 1987.'] },
  { n: 'Dona Neide do Sofá', g: 'f', o: 'Coluna da Neide', // povo, afeto, comida
    a: ['Queimei o arroz vendo. Vale o arroz.', 'Chorei tanto que a vizinha veio ver se era eu ou a novela.', 'Levei lenço, voltei com o lenço da moça do lado também.', 'Já separei a foto de {N} para pôr do lado da santa. Um pouco mais baixo.', 'Assisti de pé, porque sentada dava nervoso.'],
    b: ['Muito bom. {N} está {bonito|bonita}, só precisa comer mais.', 'Gostei. Minha irmã também, e ela não gosta nem de mim.', 'Prende a gente. Fui ao banheiro correndo e voltei correndo.', 'Bonito, limpo e termina bem. O que mais a pessoa quer?'],
    c: ['Vi passando roupa. Deu para passar tudo.', 'Mais ou menos, igual sopa de hospital: alimenta.', 'Entendi metade. A metade era boa.', 'Achei {N} {abatido|abatida}. Está dormindo direito?'],
    d: ['Dormi. Acordei, voltei a dormir e não perdi nada.', 'Não gostei, mas não conta para a mãe de {N}, que é gente boa.', 'Troquei pela missa. Reprise da missa.', 'Meu filho perguntou o que era aquilo e eu não soube responder.'],
    e: ['Gente. Não.', 'Desliguei e fui conversar com meu marido. Vejam o ponto a que cheguei.', 'Rezei pelos envolvidos.', '{N}, meu bem, volta para casa que a gente resolve.'] },
  { n: 'Caio Spoiler', g: 'm', o: 'canal Caio Conta Tudo', // jovem, conta o final
    a: ['INSANO. No final {ele|ela} morre, mas MORRE BEM.', 'Dez de dez, já vi quatro vezes, contei o final para o meu bairro.', 'O plot twist da 1h12 me fez pausar o cinema.', 'Zerou. {N} zerou. Não tem fase depois.', 'Meu grupo parou de falar comigo porque contei tudo. Valeu a pena.'],
    b: ['Muito bom, e olha que eu já sabia o final, porque eu contei.', 'Sólido. O tio é o assassino, aliás.', 'Curti demais, tirando o moço que pediu para eu parar de narrar.', '{N} carrega nas costas, igual trabalho em grupo.'],
    c: ['Assistível. Dá para responder mensagem junto.', 'Ok. O final é esse que você está pensando.', 'Três de cinco, com a pipoca valendo dois.', 'Funciona melhor no 1,5x.'],
    d: ['Vou poupar vocês: todo mundo sobrevive, infelizmente.', 'Contei o final para salvar pessoas.', 'Fraco. O trailer mente e eu tenho provas.', 'Fui de meia-entrada e me senti roubado por inteiro.'],
    e: ['ACABOU COMIGO. No mau sentido. Era tudo sonho.', 'Pior que a minha estreia no teatro da escola, e eu era uma árvore.', 'Vi no 2x e ainda durou uma vida.', 'Nem vou contar o final, por vingança.'] },
  { n: 'Mafalda Cruz', g: 'f', o: 'Revista Fel', // ácida, implicante
    a: ['Procurei um defeito por duas horas. {Maldito|Maldita} seja {N}.', 'Odeio admitir. Odeio mesmo. É extraordinário.', 'Tive que jogar fora o texto que já tinha escrito.', 'Cinco estrelas e uma úlcera.'],
    b: ['Bom, e isso me estraga a semana.', '{N} melhorou. Alguém deve ter dito a verdade em casa.', 'Funciona. Não me peçam para repetir.', 'Quase gostei. Fui ao médico.'],
    c: ['Morno, como todo pedido de desculpas.', 'Tem início, tem meio e tem estacionamento gratuito.', 'Não fede. É o que posso dizer num horário nobre.', '{N} tem uma expressão ótima. Falta a segunda.'],
    d: ['{N} chora sem lágrima, sem motivo e sem parar.', 'O figurino atuou mais.', 'Um crime sem suspeitos, porque todos assinaram.', 'Recomendo a quem devo dinheiro.'],
    e: ['Escrevi esta crítica no escuro da sala, para fazer algo de útil.', 'Mandem flores. Sou eu que preciso.', 'Se isso é cinema, meu armário é um festival.', 'Uma obra corajosa. Exibir foi muita coragem.'] },
  { n: 'Padre Olegário', g: 'm', o: 'Boletim da Paróquia', // padre cinéfilo, perdoa tudo
    a: ['Tocou os sinos aqui dentro e os de fora também, porque o sacristão se empolgou.', 'Usei no sermão. A igreja aplaudiu {N} e depois lembrou de mim.', 'Há milagres com menos testemunhas.', 'Assisti e perdoei meu irmão. Ele não sabe por quê.'],
    b: ['Edificante, tirando o beijo do minuto quarenta, que revi por zelo.', '{N} tem um dom. Que não gaste tudo em comercial.', 'Boa obra. A freira do lado gritou "vai!".', 'Saí em paz e com fome, como deve ser.'],
    c: ['Nem céu, nem inferno. Uma sala de espera.', 'A intenção era boa, e dela o caminho está cheio.', 'Cochilei em oração.', 'Há beleza, se a pessoa procurar com lanterna.'],
    d: ['Perdoo {N}. Demorou dois rosários.', 'Uma provação, das curtas.', 'Quem fez isto também é filho de Deus. Repito para mim.', 'Ofereci pelas almas do purgatório. Elas devolveram.'],
    e: ['Nem confessando.', 'Aspergi a televisão.', 'Pela primeira vez saí antes da bênção.', 'Orai por "{T}".'] },
  { n: 'Professora Iolanda', g: 'f', o: 'Caderno de Cultura', // acadêmica, vê símbolo em tudo
    a: ['{N} inaugura um novo jeito de segurar xícara no audiovisual brasileiro.', 'Já é tese. Já tem banca. Já tem briga.', 'O silêncio da cena 9 dialoga com tudo o que eu não disse ao meu orientador.', 'Obra-prima. Meus alunos discordam e estão reprovados.'],
    b: ['Há um subtexto potente sobre estacionamento.', '{N} constrói um corpo que é também um lugar. Um lugar bom.', 'Dialoga com os clássicos, e os clássicos respondem.', 'Consistente. Rende dois artigos e um congresso com almoço.'],
    c: ['A obra problematiza a paciência.', 'Interessante, que é a palavra que usamos nesses casos.', 'O texto quer dizer muito. O elenco avisa.', 'Um filme de transição, embora não se saiba para onde.'],
    d: ['A ausência de roteiro é uma escolha? Tomara.', '{N} desconstrói o personagem e não monta de volta.', 'A metáfora do peixe é um peixe.', 'Dei a nota no intervalo.'],
    e: ['Um marco. Fincado no pé do espectador.', 'Passei de exercício para a turma: "aponte um acerto". Zeraram.', 'A teoria não estava preparada. Nem eu.', 'Vou precisar de um conceito novo, e será um palavrão.'] }
];
// ======================================================================
// TESTE: a folha que te entregam na hora
// ======================================================================
const CENAS = [
  'Você descobre que o cachorro nunca foi seu. A folha diz: "sofre, mas com dignidade".',
  'Seu personagem abre um envelope. Está vazio. A folha diz: "reage".',
  'Despedida no aeroporto. O avião é um ventilador e a pessoa amada é um cabideiro.',
  'Você lê a conta de luz como se fosse uma carta de amor.',
  'Seu personagem mente para a mãe, e a mãe sabe. A mãe é o produtor, de óculos na testa.',
  'Você reencontra um irmão perdido. O irmão é uma cadeira giratória.',
  'O bolo caiu. Era o último bolo. A folha tem quatro pontos de exclamação.',
  'Seu personagem pede perdão a um túmulo. O túmulo é a impressora do escritório.',
  'Alguém te oferece um milhão para calar a boca. Você tem seis segundos.',
  'Você acorda e não reconhece a própria mão. A folha não explica qual das duas.',
  'Seu personagem tem que confessar o crime e pedir um café na mesma frase.',
  'Você é {demitido|demitida} no dia do seu aniversário. A equipe canta parabéns baixinho.',
  'Cena de beijo. A outra pessoa faltou. Puseram um melão com peruca.',
  'Seu personagem olha pela janela por um minuto. A janela é um retângulo de fita crepe.',
  'Você precisa dizer "o jantar está na mesa" e deixar claro que alguém vai morrer.',
  'Seu personagem ganha na loteria e perde o bilhete dentro da mesma respiração.',
  'Você consola uma viúva. A viúva é o segurança do prédio, muito à vontade.',
  'O texto é só um "não". Está escrito dezoito vezes.',
  'Seu personagem fala com um fantasma que só você vê. Perguntam onde ele está. Todos olham.',
  'Você tem que vender um guarda-chuva furado no meio de um enterro.',
  'Reunião de família. Você faz as cinco pessoas.',
  'Seu personagem descobre a traição pelo cheiro do molho de tomate.',
  'Você se despede do mar. O mar é um balde.',
  'A folha está em branco. Embaixo, à caneta: "surpreenda".',
  'Seu personagem envelhece trinta anos em uma cena. Sem maquiagem. Tem um chapéu.',
  'Você manda o mordomo embora. O mordomo não quer ir. O mordomo é bom de cena.'
];
const CENASJ = ['Você conta para a mãe que tirou zero. A mãe é uma almofada.', 'Seu personagem acha um dragão no recreio. O dragão é a moça da produção com um pano verde.', 'Você perde o balão e olha para o céu. A folha diz: "sem chorar de verdade, por favor".', 'Seu personagem come um brócolis e finge que gosta. O brócolis é real.', 'Você guarda um segredo do irmão por dez segundos. O irmão faz careta.', 'Seu personagem vê a neve pela primeira vez. É isopor, e entra no nariz.',
  'Você encontra uma carta do avô. É a lista de compras de alguém, virada ao contrário.', 'Seu personagem não quer ir embora da festa. A festa são duas cadeiras e um balão murcho.', 'Você pede desculpas para a irmã. A irmã é um cabo de vassoura de peruca.', 'Seu personagem descobre que o vizinho é um robô. O vizinho está comendo pão com mortadela.', 'Você liga para o papai de um telefone sem fio. É um telefone com fio, cortado.', 'Seu personagem está com muito, muito sono. Você tomou refrigerante no lanche.', 'Você conta uma piada e todo mundo ri. Ninguém escreveu a piada: está só "piada".', 'Seu personagem se despede do cachorro. O cachorro não quer ir e lambe a câmera.'];
// jeitos de fazer; {i} vira frase do que você faz
const JEITO = {
  choro: [['Chorar com um olho só', 'Uma lágrima só, do lado da câmera'], ['Chorar de costas', 'Você chorou de costas, e o ombro contou tudo'], ['Pensar no seu primeiro bicho e deixar vir', 'Você pensou no seu primeiro bicho e o resto foi água'], ['Desabar', 'Você desabou até o microfone baixar junto']],
  improviso: [['Jogar a folha fora e improvisar', 'Você jogou a folha para trás e foi'], ['Inventar um passado para o personagem', 'Você deu ao personagem um cunhado, uma dívida e um sotaque'], ['Conversar com quem está na sala', 'Você puxou o assistente para a cena e ele não quis mais sair'], ['Trocar o final', 'Você trocou o final e fez uma pausa como se fosse o certo']],
  texto: [['Ler como está escrito', 'Você disse cada palavra, na ordem, com a vírgula'], ['Respeitar até a pontuação', 'Você fez a pausa do ponto e vírgula, e todos ouviram o ponto e vírgula'], ['Perguntar o sentido de uma palavra antes', 'Você perguntou o sentido de "outrossim" e só então começou'], ['Dizer o texto limpo, sem enfeite', 'Você disse o texto limpo, como quem lê um contrato e chora depois']],
  grito: [['Gritar da primeira à última linha', 'Você gritou tudo, inclusive a rubrica'], ['Começar baixo e explodir', 'Você começou baixo e, no fim, um quadro caiu da parede'], ['Bater na mesa', 'Você bateu na mesa e a mesa fez parte da cena'], ['Berrar o nome de alguém', 'Você berrou "MARLENE!". Não havia nenhuma Marlene']],
  silencio: [['Não dizer nada', 'Você não disse nada por um minuto e dez'], ['Só olhar', 'Você olhou. Alguém na equipe pediu desculpas sem saber por quê'], ['Respirar e esperar', 'Você respirou fundo e deixou a sala desconfortável'], ['Sussurrar uma palavra e parar', 'Você sussurrou uma palavra só, e era a errada, e funcionou']],
  riso: [['Fazer rindo', 'Você riu na parte mais triste'], ['Transformar em comédia', 'Você tropeçou na cadeira de propósito, e na segunda vez sem querer'], ['Rir até virar outra coisa', 'Você começou a rir e parou num lugar esquisito'], ['Fazer careta para a câmera', 'Você olhou para a câmera como quem olha para a cunhada']],
  fisico: [['Se jogar no chão', 'Você se jogou no chão com convicção e sem joelheira'], ['Pular uma janela que não existe', 'Você pulou a janela imaginária e derrubou um refletor de verdade'], ['Fazer a cena correndo no lugar', 'Você correu no lugar até o personagem suar'], ['Subir na cadeira', 'Você subiu na cadeira, e a cadeira, que era giratória, girou']],
  charme: [['Olhar por cima do ombro', 'Você olhou por cima do ombro e a luz ajudou'], ['Falar baixinho e sorrir de lado', 'Você sorriu de lado e alguém abaixou a prancheta'], ['Puxar papo com o objeto de cena', 'Você tratou o objeto de cena como se fosse a pessoa mais interessante da festa'], ['Ajeitar o cabelo e deixar o silêncio trabalhar', 'Você ajeitou o cabelo com uma calma que não tem aluguel']]
};
// reação da direção: amou, normal passou, normal não passou, odiou
const REACAO = {
  amou: ['{d} largou a prancheta. "Quem é essa pessoa e por que não me avisaram?"', '{d} pediu para fazer de novo, só por prazer.', '{d} ficou em silêncio e depois disse: "Pode mandar os outros para casa".', '{d} anotou seu nome na mão, por segurança.', '{d} se levantou, andou até a parede e voltou. Era um elogio.', '{d} disse "é isso" tão baixo que parecia segredo.'],
  passou: ['{d} coçou o queixo e disse: "Serve". No ramo, é quase um abraço.', '{d} olhou para o produtor, que olhou para o relógio. Você passou.', '{d} disse que ligava. E ligou, o que nunca acontece.', '{d} pediu mais uma, com menos sobrancelha. Na segunda, foi.', '{d} fez que sim com a cabeça antes de você acabar.'],
  nao: ['{d} disse "{d:obrigado|obrigada}" com ponto final.', 'O papel ficou com o sobrinho do produtor, que nem sabia que era teste.', '{d} achou bom. Só que tinha alguém melhor, mais barato e já com o figurino.', '{d} disse que faltou alguma coisa. Não disse o quê. Nem para a equipe.', 'Você foi bem. O papel foi cortado enquanto você estacionava.', '{d} elogiou o seu sapato. É sempre mau sinal.'],
  odiou: ['{d} fechou os olhos no segundo gesto e só abriu quando você saiu.', '{d} disse "próximo" para uma sala vazia.', '{d} riscou alguma coisa no papel. Pelo barulho, era você.', '{d} saiu para tomar um ar e voltou com outro candidato.', '{d} perguntou se você tinha outro talento.']
};
// ======================================================================
// GRAVAÇÃO: decisões. v: veículos (n s f h t c d k, * qualquer); p: papel (L principal, V vilão, S apoio, X figurante)
// cada opção: [texto, sub, efeitos, resultado, (chance, efeitos ruins, resultado ruim)]
// efeitos: q qualidade, d relação com a direção, c relação com o colega, h saúde, f felicidade, fa fama, k perícia, m dinheiro (hoje), ka karma
// ======================================================================
const GRAVA = [
  { id: 'duble', v: 'nsfh', p: 'LV', i: '🎢', t: 'A cena do telhado', x: 'O roteiro pede que você pule de um telhado para outro. São dois metros e trinta. Alguém mediu com o pé.', o: [
    ['Fazer sem dublê', 'risco de verdade', { q: 9, h: -3, fa: 2 }, 'Você pulou, caiu em pé e disse a fala. A equipe aplaudiu, o seguro ligou.', 0.62, { q: 2, h: -14, f: -3 }, 'Você pulou bem. A telha, não. Gravaram o resto das cenas com você sentad{o|a}.'],
    ['Usar o dublê', 'seguro', { q: 1 }, 'O dublê tem vinte centímetros a mais e barba. Resolveram filmando de longe.'],
    ['Sugerir que o personagem use a escada', '', { q: 3, d: -3 }, 'Ficou a cena mais realista do roteiro. O personagem ainda parou para respirar no segundo andar.', 0.5, { q: -4, d: -5 }, '{D} aceitou. Agora a grande perseguição tem um corrimão.']] },
  { id: 'decorar', v: 'ns', p: 'LVS', i: '📜', t: 'Vinte páginas para amanhã', x: 'O capítulo mudou à noite. São vinte páginas novas, e uma delas é um poema.', o: [
    ['Virar a noite decorando', '', { q: 7, h: -4, k: 2 }, 'Você chegou com tudo na ponta da língua e as olheiras viraram do personagem.'],
    ['Colar no cenário', 'malandragem', { q: 4 }, 'Tinha fala no abajur, na fruteira e na testa do colega. Ninguém percebeu.', 0.6, { q: -5, d: -4 }, 'A camareira arrumou o cenário e a sua fala foi para o lixo com as bananas. Você recitou o rótulo do vinho.'],
    ['Usar ponto eletrônico', '', { q: 3 }, 'O ponto funcionou. Você só repetiu "volta um pouquinho" uma vez, e acharam que era do texto.', 0.65, { q: -4, fa: 1 }, 'O ponto pegou a rádio da polícia. Seu personagem pediu reforço na Avenida Central. Virou meme.']] },
  { id: 'roteiro', v: 'nsfht', p: 'LV', i: '✏️', t: 'Uma fala ruim', x: 'No clímax, seu personagem diz: "Eu te amo como um boleto ama o vencimento". {D} acha genial.', o: [
    ['Discutir o roteiro', '', { q: 9, d: 2 }, 'Você sugeriu cortar tudo e só olhar. {D} chorou, disse que tinha pensado nisso primeiro, e ficou ótimo.', 0.5, { q: 0, d: -8 }, '{D} ouviu com atenção e, na frente de todos, acrescentou mais um boleto.'],
    ['Dizer a fala com toda a verdade', '', { q: 3, d: 5 }, 'Você disse com tanta fé que a frase foi parar em caneca.', 0.6, { q: -3, d: 5 }, 'Você deu tudo. A frase também não ajudou.'],
    ['Trocar uma palavra e não avisar', '', { q: 5, d: -2 }, 'Você disse "remédio" no lugar de "boleto". Ficou lindo. {D} só notou na estreia.']] },
  { id: 'peso', v: 'fhs', p: 'LV', i: '🍝', t: 'O corpo do personagem', x: 'Querem que você ganhe doze quilos para o papel. O contrato fala em "macarrão a critério da produção".', o: [
    ['Ganhar os quilos', '', { q: 8, h: -7, f: 3 }, 'Você se dedicou à massa com disciplina de atleta. O personagem ficou inteiro, você também.'],
    ['Usar enchimento', '', { q: 2 }, 'O enchimento escorregou numa cena de choro, e a crítica chamou de escolha corajosa.'],
    ['Propor {um personagem magro e ansioso|uma personagem magra e ansiosa}', '', { q: 4, d: -2 }, '{D} pensou um dia inteiro e disse que era o que sempre quis.']] },
  { id: 'chuva', v: 'nfhs', p: 'LVS', i: '🌧️', t: 'Chuva cenográfica', x: 'Cena de despedida na chuva. A chuva é um caminhão-pipa de água gelada, e são quinze tomadas.', o: [
    ['Fazer as quinze', '', { q: 7, h: -6 }, 'Na décima quinta você tremia de verdade. Foi a que entrou.'],
    ['Pedir água morna', '', { q: 2, d: -1 }, 'Conseguiram água morna. A cena ficou bonita e parecia um chá.'],
    ['Pedir um guarda-chuva para o personagem', '', { q: 4 }, 'O guarda-chuva virou do avesso no melhor momento. Ficou no corte final e no cartaz.', 0.55, { q: -3 }, 'O guarda-chuva tampou o seu rosto nas quinze tomadas.']] },
  { id: 'animal', v: 'nsfhc', p: '*', i: '🐓', t: 'O colega de penas', x: 'Uma galinha foi contratada para a cena. Ela tem empresário e não gosta de você.', o: [
    ['Conquistar com milho', '', { q: 4, f: 2 }, 'Vocês chegaram a um acordo. A galinha te olha com respeito e milho.'],
    ['Contracenar no improviso', '', { q: 6 }, 'Ela subiu na sua cabeça no meio da fala. Você continuou. Foi a melhor cena do dia.', 0.55, { q: -2, h: -2 }, 'Ela bicou você nas duas orelhas. A cena foi para a dublê da galinha.'],
    ['Pedir uma galinha cenográfica', '', { q: 0 }, 'A galinha de isopor cumpriu o texto. A outra recebeu do mesmo jeito.']] },
  { id: 'beijo', v: 'nsfht', p: 'LV', i: '💋', t: 'Cena de beijo', x: 'É hoje a cena de beijo com {c}. Alguém almoçou alho e ninguém assume.', o: [
    ['Conversar antes e combinar tudo', '', { q: 5, c: 8 }, 'Vocês combinaram cada segundo e riram do alho. De longe, parecia destino.'],
    ['Deixar acontecer', '', { q: 6, c: 3 }, 'Aconteceu de primeira. {D} esqueceu de mandar parar.', 0.6, { q: -4, c: -5 }, 'Vocês bateram a testa. Duas vezes. O microfone captou.'],
    ['Pedir beijo técnico atrás do chapéu', '', { q: 1 }, 'Um chapéu, uma sombra, um violino. O público suspirou pelo chapéu.']] },
  { id: 'camarim', v: 'nsfht', p: '*', i: '🚪', t: 'O camarim', x: 'O seu camarim tem uma cadeira, um espelho rachado e um senhor dormindo que já estava lá.', o: [
    ['Deixar o senhor dormir', '', { f: 3, ka: 3 }, 'Era o dono da produtora, escondido da própria reunião. Ele nunca esqueceu.', 0.35, { f: 1, ka: 3 }, 'Ele acordou no último dia, agradeceu e foi embora com o seu roupão.'],
    ['Exigir camarim melhor', '', { f: 2, d: -2 }, 'Conseguiram um com janela. A janela dá para outro camarim.', 0.5, { f: -2, d: -5 }, 'A produção anotou o pedido no espelho rachado, com batom.'],
    ['Se arrumar no carro', '', { q: 1 }, 'Você decorou o texto no banco de trás e saiu com a marca do cinto no figurino.']] },
  { id: 'colega', v: 'nsfht', p: '*', i: '🌶️', t: 'Problema de elenco', x: '{c} vive atrasando todo mundo e disse à equipe que você "atua com a testa".', co: 1, o: [
    ['Responder na cena', '', { q: 7, c: -5 }, 'Na cena da briga vocês não precisaram atuar. {D} pediu para repetirem amanhã, iguais.', 0.6, { q: -2, c: -12 }, 'A cena virou bate-boca, o bate-boca virou bastidor e o bastidor virou vídeo.'],
    ['Convidar para um café', '', { c: 14, q: 2 }, 'Era medo de esquecer o texto. Vocês passaram a ensaiar juntos, com a testa e tudo.', 0.65, { c: -3 }, 'O café foi péssimo. {c} pediu o mais caro e saiu falando ao telefone.'],
    ['Reclamar com a direção', '', { d: -3, c: -10, q: 2 }, '{D} trocou os horários para vocês não se cruzarem. Na cena em que vocês conversam, cada um falou com um cabo de vassoura.']] },
  { id: 'greve', v: 'nsf', p: '*', i: '🥪', t: 'O lanche', x: 'O lanche da equipe virou bolacha de água. Sem sal. Os técnicos pararam a gravação e olham para você.', o: [
    ['Parar junto com a equipe', '', { d: -4, f: 4, ka: 5, q: 2 }, 'Em duas horas chegou pão com mortadela. A luz da sua próxima cena ficou linda, por pura gratidão.'],
    ['Pagar o lanche do bolso', 'custa {v}', { m: -900, f: 3, ka: 4, q: 4 }, 'Você pediu setenta esfirras. Até hoje o pessoal do som te chama pelo nome.'],
    ['Seguir gravando', '', { d: 4, q: -3 }, 'Você gravou. O microfone apareceu em todas as cenas, por coincidência.']] },
  { id: 'sotaque', v: 'nsfht', p: 'LVS', i: '🗣️', t: 'O sotaque', x: 'Seu personagem é de um lugar que o roteiro chama de "interior", sem dizer de onde.', o: [
    ['Passar uma semana ouvindo gente na feira', '', { q: 8, k: 2 }, 'Você voltou com o sotaque certo, três receitas e um queijo.'],
    ['Inventar um sotaque', '', { q: 5, fa: 2 }, 'Ninguém sabe de onde é, e quatro cidades brigam por ele.', 0.45, { q: -6, fa: 1 }, 'O sotaque começou no Sul, passou pelo Nordeste e terminou em Portugal. Na mesma frase.'],
    ['Falar normal', '', { q: 0 }, 'Você falou normal. Três comentários elogiaram a coragem.']] },
  { id: 'vilao', v: 'nsfht', p: 'V', i: '🦹', t: 'A maldade', x: 'Você precisa de um gesto para a maldade. {D} sugeriu "alisar um gato", mas o gato pediu aumento.', o: [
    ['Sorrir na hora errada', '', { q: 8 }, 'Você sorriu no enterro. O país inteiro sentiu frio.'],
    ['Quebrar um copo por cena', '', { q: 4, m: -300 }, 'Foram quarenta e dois copos. A produção passou a servir café na sua mão.'],
    ['Defender o personagem', '', { q: 6, d: 3 }, 'Você pediu uma cena em que se entende por que o personagem é assim. Metade do público ficou do seu lado e está com vergonha.']] },
  { id: 'comer', v: 'nsfc', p: '*', i: '🍝', t: 'A cena do jantar', x: 'Na cena, você come um bife. São vinte e três tomadas. São vinte e três bifes.', o: [
    ['Comer todos', '', { q: 5, h: -4 }, 'Na última, seu olhar de culpa era real. É a tomada que ficou.'],
    ['Usar o baldinho', 'todo mundo usa', { q: 2 }, 'Mastiga, corta, baldinho. A arte tem um lado que o making of não mostra.'],
    ['Pedir para o personagem estar de jejum', '', { q: 1, d: -1 }, 'Virou um traço do personagem. A crítica viu um símbolo.']] },
  { id: 'plateia', v: 't', p: '*', i: '🎭', t: 'O celular da fila C', x: 'No momento mais triste da peça, um celular toca um forró na fila C. A pessoa atende.', o: [
    ['Parar e esperar', '', { q: 6 }, 'Você parou, sentou na beira do palco e esperou. A conversa era sobre um frango. A plateia aplaudiu quando desligou.'],
    ['Incluir na peça', 'improviso', { q: 8, fa: 1 }, 'Você disse "se for minha mãe, eu morri". Foi a maior risada da temporada, num drama.', 0.65, { q: -3 }, 'Você tentou uma piada. A pessoa do telefone pediu silêncio.'],
    ['Continuar mais alto', '', { q: 2 }, 'Você declamou por cima do forró. No fim, estava no ritmo.']] },
  { id: 'branco', v: 't', p: '*', i: '😶', t: 'Deu branco', x: 'Segundo ato. Casa cheia. A sua próxima fala saiu do seu corpo e foi embora.', o: [
    ['Olhar para o horizonte até ela voltar', '', { q: 5 }, 'Quarenta segundos. A crítica chamou de "a pausa".', 0.55, { q: -5 }, 'Ela não voltou. O colega disse a sua fala, a dele e agradeceu por você.'],
    ['Dizer a fala de outro personagem', '', { q: 2 }, 'O colega respondeu com a sua. A peça terminou ao contrário e ninguém reclamou.'],
    ['Perguntar para a plateia', '', { q: 4, f: 2 }, 'Uma senhora da fila B sabia o texto inteiro. Era a quarta vez dela.']] },
  { id: 'cenario', v: 't', p: '*', i: '🪵', t: 'A parede caiu', x: 'A parede do cenário começa a cair em cima do elenco, devagar, durante o monólogo.', o: [
    ['Segurar a parede e seguir', '', { q: 8, h: -2 }, 'Você disse o monólogo inteiro com uma parede nas costas. Mudaram a peça para ser sempre assim.'],
    ['Avisar o elenco dentro do personagem', '', { q: 5, c: 6 }, '"Irmãos, esta casa não nos quer mais." Todos saíram. A parede caiu. Aplausos.'],
    ['Deixar cair', '', { q: 1, f: 2 }, 'Caiu com um estrondo lindo. Atrás dela, o contrarregra comia um sanduíche.']] },
  { id: 'dubla', v: 'd', p: '*', i: '🎧', t: 'O grito', x: 'Você precisa dublar um grito de quarenta segundos. O personagem cai de um penhasco muito alto.', o: [
    ['Gritar de verdade', '', { q: 7, h: -3 }, 'O técnico de som tirou o fone e te abraçou. Você ficou três dias {rouco|rouca}.'],
    ['Fazer o grito em capítulos', '', { q: 5, f: 2 }, 'Você pôs uma pausa para respirar e um "ainda estou caindo". Entrou no filme.'],
    ['Usar o grito do estúdio ao lado', '', { q: -1 }, 'Era um rapaz que prendeu o dedo na porta. Muito natural.']] },
  { id: 'dublabicho', v: 'd', p: '*', i: '🐾', t: 'Pesquisa de campo', x: 'Para achar a voz do bicho, {D} sugere passar uma tarde no zoológico.', o: [
    ['Ir e ficar na grade ouvindo', '', { q: 7, k: 2 }, 'Você voltou com a voz certa e uma amizade difícil de explicar.'],
    ['Imitar o seu tio', '', { q: 6, f: 2 }, 'Era a voz perfeita. O seu tio foi ao cinema e achou o bicho antipático.', 0.7, { q: 2, f: -2 }, 'Era a voz perfeita. Seu tio reconheceu e parou de falar com você. Nas duas vozes.'],
    ['Usar a sua voz mesmo', '', { q: 1 }, 'Ficou o seu jeito, com pelo.']] },
  { id: 'comercial', v: 'c', p: '*', i: '🧴', t: 'Tomada 61', x: 'O cliente quer que você diga o nome do produto "com mais azul". Ninguém sabe o que isso significa.', o: [
    ['Dizer com mais azul', '', { q: 6 }, 'Você disse. O cliente fechou os olhos e sussurrou: "Aí está o azul".'],
    ['Perguntar que azul', '', { q: 3, d: 2 }, '"Azul de segunda-feira." Agora estava claro.'],
    ['Repetir igual e fingir que mudou', '', { q: 4 }, '"Muito melhor", disse o cliente. Era a tomada número 1.', 0.7, { q: -3 }, 'O cliente percebeu. Vocês foram até a tomada 94.']] },
  { id: 'comercial2', v: 'c', p: '*', i: '🥄', t: 'O gosto', x: 'Você tem que provar o produto e sorrir. O produto tem gosto de tampa.', o: [
    ['Sorrir como profissional', '', { q: 6, k: 1 }, 'Seu sorriso vendeu quarenta mil unidades de tampa.'],
    ['Fazer cara de quem lembrou da infância', '', { q: 7 }, 'Tecnicamente era verdade: na infância você também mordia tampa.', 0.7, { q: 0 }, 'A cara saiu de quem lembrou de uma parte ruim da infância.'],
    ['Contar a verdade para o cliente', '', { q: -2, ka: 4, f: 2 }, 'O cliente provou, concordou e pediu sigilo.']] },
  { id: 'figura', v: 'nsfh', p: 'X', i: '🧍', t: 'No fundo da cena', x: 'Seu trabalho é passar atrás do casal principal sem chamar atenção.', o: [
    ['Passar e pronto', '', { q: 3, d: 4 }, 'Você passou tão bem que refizeram a cena por outros motivos.'],
    ['Tropeçar de leve', '', { q: 6, fa: 1, d: 2 }, '{D} riu e deixou. Há um vídeo com oitocentas mil visualizações só do seu tropeço.', 0.45, { q: -2, d: -5 }, '{D} mandou trocar "o pedestre com ideias próprias". Você acabou numa cena mais escura.'],
    ['Olhar para a câmera por um segundo', '', { fa: 1, f: 3, d: -5 }, 'Um segundo. Sua mãe pausa nele até hoje.']] },
  { id: 'figura2', v: 'nsfh', p: 'X', i: '🥖', t: 'Nove horas de espera', x: 'A cena é às seis da manhã. São três da tarde. Os figurantes já formaram um sindicato e um casal.', o: [
    ['Conversar com quem é das antigas', '', { k: 3, f: 2 }, 'Um senhor que já foi defunto em onze novelas te ensinou a respirar pela orelha.'],
    ['Dormir no figurino', '', { h: 2, q: -1 }, 'Te acordaram para a cena, e o seu olhar perdido foi elogiado.'],
    ['Ensaiar o texto dos outros', '', { k: 4, q: 1 }, 'Quando {c} faltou ao ensaio, você sabia a cena. Leram com você por vinte minutos.']] },
  { id: 'gringo', v: 'h', p: '*', i: '🌎', t: 'O nome no letreiro', x: 'Em Boboywood ninguém consegue dizer o seu nome. O estúdio propõe algo mais curto.', o: [
    ['Ensinar todo mundo a falar', '', { f: 4, q: 2 }, 'No fim das filmagens a equipe inteira dizia certo, inclusive o cara dos cavalos.'],
    ['Rir e deixar errarem', '', { f: -1, d: 3 }, 'Você foi creditad{o|a} de três formas diferentes. Os três ganharam elogios.'],
    ['Pôr o nome da sua mãe no letreiro', '', { f: 5, ka: 3 }, 'Ela emoldurou o cartaz e mandou fazer uma cópia para cada vizinha.']] },
  { id: 'verde', v: 'h', p: 'LVS', i: '🟩', t: 'Fundo verde', x: 'Você contracena com uma bola de tênis num bastão. No filme, será um dragão com sentimentos.', o: [
    ['Se apaixonar pela bola', '', { q: 7 }, 'Quando levaram a bola embora, você perguntou se ela estava bem.'],
    ['Pedir que alguém faça o dragão', '', { q: 5, f: 2 }, 'O estagiário fez o dragão. Tinha asa de guarda-chuva e muito a dizer.'],
    ['Olhar um palmo acima e pensar no cachê', '', { q: 2 }, 'O brilho nos seus olhos ficou ótimo. Era em dólar.']] },
  { id: 'dieta', v: 'h', p: 'LV', i: '🥬', t: 'O preparador físico', x: 'O estúdio mandou um preparador chamado Thor. O café da manhã é uma amêndoa.', o: [
    ['Fazer tudo o que o Thor manda', '', { q: 6, h: 5, f: -4 }, 'Você ficou com um músculo que não tem nome. Sonhou com pão durante dois meses.'],
    ['Esconder coxinha no roupão', '', { f: 5, q: 1 }, 'O Thor descobriu na terceira semana e pediu uma.'],
    ['Convencer o Thor de que feijão é proteína', '', { q: 4, h: 3, f: 2 }, 'O elenco inteiro passou a almoçar feijoada funcional.']] },
  { id: 'nudez', v: 'nsf', p: 'LV', i: '🛁', t: 'A cena da banheira', x: 'A cena é numa banheira com espuma. A espuma dura quatro minutos. A cena dura seis.', o: [
    ['Falar mais rápido', '', { q: 5 }, 'Você fez seis minutos em três e meio. Ganhou ritmo e a edição agradeceu.'],
    ['Pedir mais espuma', '', { q: 3, f: 1 }, 'Exageraram. O colega só foi encontrado no segundo dia.'],
    ['Sugerir que seja um tanque de roupa', '', { q: 6, d: 1 }, 'A cena mais romântica da obra acontece num tanque, com uma escova na mão.']] },
  { id: 'atraso', v: 'fks', p: 'LVS', i: '💸', t: 'Acabou o dinheiro', x: 'O dinheiro acabou no penúltimo dia. {D} pergunta se alguém "tem alma e uma extensão elétrica".', o: [
    ['Terminar de graça', '', { q: 6, d: 10, ka: 3 }, 'Vocês gravaram o final na garagem do câmera, com o farol do carro. Ficou a melhor luz do trabalho.'],
    ['Emprestar uma parte', 'custa {v}', { q: 8, d: 14, m: -4000 }, '{D} prometeu devolver com a bilheteria e te dedicou a obra. A dedicatória está certa.'],
    ['Ir embora no horário', '', { q: -5, d: -6 }, 'O final foi gravado com um manequim de costas. Ele foi bem.']] },
  { id: 'crianca', v: 'nsfct', p: '*', kid: 1, mx: 8, i: '🧸', t: 'Hora da soneca', x: 'São três da tarde, a cena é longa e o seu olho está fechando. A moça da produção tem um pirulito.', o: [
    ['Aceitar o pirulito', '', { q: 4, f: 3 }, 'A sua língua ficou azul em todas as cenas. Pintaram a dos outros também.'],
    ['Dormir um pouquinho', '', { q: 3, h: 2 }, 'Você dormiu em cena e {D} disse que nunca viu tanta verdade.'],
    ['Pedir para ir para casa', '', { f: 2, q: -2 }, 'Sua cena foi feita em dez minutos, com todo mundo falando baixinho.']] },
  { id: 'crianca2', v: 'nsfcdt', p: '*', kid: 1, mx: 9, i: '🍦', t: 'Fala difícil', x: 'Na sua fala tem a palavra "inconstitucionalidade". Você tem dentes de leite.', o: [
    ['Tentar até sair', '', { q: 5, k: 2 }, 'Na oitava vez saiu inteira. A equipe aplaudiu e te levou para tomar sorvete.'],
    ['Falar do seu jeito', '', { q: 7, f: 2 }, 'Saiu "incostipação da cidade". Ficou no corte final e na boca do país.'],
    ['Trocar por "chato"', '', { q: 4, f: 2 }, '"Isso é chato." O roteirista ficou um tempo olhando para a parede. Era melhor mesmo.']] }
];
// bordões que podem grudar em você
const BORDAO = ['Aí o senhor me complica!', 'Quem paga é a tristeza!', 'Tá no preço, tá no peito!', 'Eu avisei em 2019!', 'Segura que é fiado!', 'Deixa eu sofrer em paz, Marlene!', 'Nem morto, nem vivo, nem no Pix!', 'Aqui não, meu querido, aqui é família!', 'Bate, mas bate com nota fiscal!', 'Eu volto. Eu sempre volto. Esqueci a chave.'];
// mais decisões de gravação (só acrescente no fim)
GRAVA.push(
  { id: 'copo', v: 'nsfh', p: '*', i: '🥛', t: 'O copo', x: 'Numa cena o copo estava cheio. Nesta, que é dois segundos depois, está vazio. A equipe inteira olha para você.', o: [
    ['Confessar que bebeu', '', { q: 1, d: 4 }, 'Você confessou. {D} regravou tudo e disse que preza a honestidade e o orçamento, nessa ordem.'],
    ['Culpar o personagem', 'malandragem', { q: 5 }, 'Você disse que o personagem bebe quando está nervoso. Ficou no roteiro, e agora ele bebe em todas as cenas.', 0.6, { d: -5 }, '{D} perguntou por que, então, o personagem limpou a boca na cortina.'],
    ['Encher de novo sem ninguém ver', '', { q: 3 }, 'Você encheu demais. Na cena final, o copo é o personagem com mais evolução.']] },
  { id: 'morrer', v: 'nsfht', p: 'LVS', i: '⚰️', t: 'Morrer direito', x: 'Seu personagem morre hoje. {D} pediu "uma morte que a família possa assistir".', o: [
    ['Morrer devagar, com discurso', '', { q: 7, k: 2 }, 'Você morreu em sete minutos. O pessoal da luz já tinha guardado metade.', 0.6, { q: -4, d: -3 }, 'No quinto minuto, {c} saiu de cena para tomar água. A luz foi atrás.'],
    ['Cair de uma vez', 'sem colchão', { q: 8, h: -3 }, 'Você caiu como um guarda-roupa. O chão pediu cachê.'],
    ['Pedir para voltar como fantasma', '', { q: 4, fa: 1 }, '{D} adorou. Você ganhou mais nove cenas, todas atrás de uma cortina.', 0.55, { d: -4 }, '{D} disse que a história não tem fantasma. Você disse que ainda não.']] },
  { id: 'cavalo', v: 'nsfh', p: 'LVS', i: '🐎', t: 'O cavalo', x: 'Você escreveu no currículo que sabe montar. O cavalo parece ter lido o currículo.', o: [
    ['Montar e confiar', 'risco de verdade', { q: 8, fa: 1 }, 'O cavalo foi para onde precisava, na hora certa. Você foi junto.', 0.55, { q: 2, h: -10 }, 'O cavalo saiu no "ação" e só parou em outro município. A cena ficou linda até a divisa.'],
    ['Confessar que era mentira', '', { q: 0, d: 5 }, '{D} riu, contou que também mentiu para conseguir a direção e te pôs num jumento.'],
    ['Conversar com o cavalo antes', '', { q: 5, f: 3 }, 'Vocês combinaram um passo curto. Ele cumpriu a parte dele.']] },
  { id: 'figurino', v: 'nsfht', p: '*', i: '👗', t: 'O figurino', x: 'O figurino é dois números menor e tem uma etiqueta com o nome de {c}.', o: [
    ['Usar assim mesmo', 'sem respirar', { q: 5, h: -1 }, 'Você atuou sem respirar. A crítica vai falar em "tensão contida".'],
    ['Pedir para soltar a costura', '', { q: 2, d: 1 }, 'Soltaram atrás. Você passou o trabalho inteiro de frente, como um retrato.'],
    ['Trocar com {c}', '', { q: 3, c: 10 }, 'Vocês trocaram de roupa e ficou melhor nos dois. Ninguém da produção percebeu até o último dia.', 0.7, { c: -8 }, '{c} disse que não emprestava nem o cabide.']] },
  { id: 'reporter', v: 'nsfh', p: 'LVS', i: '🎙️', t: 'Visita no set', x: 'Uma repórter entrou escondida atrás de uma samambaia. Quer saber se o clima no set é bom.', o: [
    ['Dizer que é uma família', '', { d: 3, c: 3 }, 'Você disse que é uma família. A matéria saiu com o título "Clima pesado nos bastidores".'],
    ['Contar tudo', 'fama fácil', { fa: 4, d: -8, c: -6 }, 'Você contou tudo. A matéria teve três partes, e a sua marmita de amanhã não vai ter mistura.'],
    ['Fingir que é a camareira', '', { q: 3, f: 3 }, 'Funcionou. Ela te entrevistou por vinte minutos e te achou uma fonte segura.', 0.65, { fa: 2 }, 'Ela te reconheceu no "eu só trabalho aqui". Saiu na capa, com avental.']] },
  { id: 'final', v: 'n', p: 'LV', i: '🤐', t: 'Vazou o final', x: 'O último capítulo vazou. {D} vai gravar cinco finais diferentes, e em três deles você morre.', o: [
    ['Defender que o certo é viver', '', { q: 5 }, 'Você apresentou motivos, gráficos e um atestado. Foi ao ar o final em que você vive e se muda para Portugal.', 0.6, { q: 1, d: -3 }, '{D} ouviu com atenção e escolheu o final do trator.'],
    ['Gravar os cinco com vontade', '', { q: 8, h: -3, k: 2 }, 'Você se casou, morreu, fugiu, morreu e morreu. Cada vez melhor.'],
    ['Contar outro final para o porteiro', 'espalha rápido', { q: 6, fa: 3 }, 'Até a noite, o país inteiro discutia um final que não existe. {D} gostou tanto que gravou.']] },
  { id: 'merchan', v: 'ns', p: 'LVS', i: '🍳', t: 'Uma palavrinha do patrocinador', x: 'No meio do velório, seu personagem precisa elogiar uma panela antiaderente.', o: [
    ['Elogiar chorando', '', { q: 6, fa: 2, m: 2500 }, '"Ele também não grudava em ninguém." A panela esgotou em dois dias.'],
    ['Falar rápido e voltar para o defunto', '', { q: 1, m: 2500 }, 'Você disse tudo em quatro segundos. O patrocinador pediu mais uma, com o cabo.'],
    ['Recusar', 'princípios', { q: 4, d: 2, ka: 2 }, 'Você recusou. {c} aceitou no seu lugar, e o velório passou a ser da panela.']] },
  { id: 'britadeira', v: 'nsf', p: 'LVS', i: '😢', t: 'Chorar às sete da manhã', x: 'A cena é de choro contido. Do outro lado da parede, alguém começou uma obra.', o: [
    ['Chorar por causa da obra', '', { q: 8 }, 'Você chorou de verdade, com raiva e no ritmo. Foi a primeira e única tomada.'],
    ['Pedir silêncio ao pedreiro', '', { q: 4, f: 2 }, 'Ele desligou, sentou, assistiu à cena e deu duas sugestões. Uma entrou.', 0.7, { q: -2 }, 'Ele respondeu que também estava trabalhando, e não tinha como discutir.'],
    ['Usar cebola', '', { q: 3 }, 'Funcionou até demais. {c} chorou, a câmera chorou, e o almoço teve cebola.']] },
  { id: 'locacao', v: 'nsfk', p: '*', i: '🏠', t: 'O dono da casa', x: 'A casa alugada para a gravação ainda tem o dono dentro. Ele quer uma fala.', o: [
    ['Dar uma fala para ele', '', { q: 5, ka: 2, d: 1 }, '"Fecha o portão." Disse com tanta verdade que vai aparecer no trailer.'],
    ['Pedir que ele saia', '', { q: 0 }, 'Ele saiu e deu a volta. Aparece na janela em quatro cenas, sério.'],
    ['Ensaiar com ele', '', { q: 3, f: 4, k: 1 }, 'Ele sabia o texto de todo mundo. Estava ouvindo atrás da porta desde segunda.']] },
  { id: 'noturna', v: 'nsfh', p: '*', i: '🌙', t: 'Bom dia às quatro da manhã', x: 'São quatro da manhã, e a cena é um café da manhã ensolarado. Acenderam um sol de oito metros.', o: [
    ['Tomar todo o café da cena', '', { q: 6, h: -2 }, 'O café era de verdade. Você fez a cena, a do dia seguinte e reorganizou o figurino.'],
    ['Cochilar entre uma tomada e outra', '', { q: 3, h: 2 }, 'Você acordava no "ação" e dormia no "corta". Alguém contou onze sonhos.'],
    ['Usar o cansaço', '', { q: 7 }, 'O personagem ficou com uma tristeza que não estava no roteiro. Era sono, e era linda.', 0.6, { q: -3, d: -2 }, 'Você disse "boa noite" em seis tomadas. O pão já estava duro na terceira.']] },
  { id: 'ingles', v: 'h', p: '*', i: '🗽', t: 'O professor de sotaque', x: 'A sua frase em inglês tem onze palavras e nove são impossíveis. O professor de sotaque pediu demissão ontem.', o: [
    ['Repetir até sair', '', { q: 6, k: 2 }, 'Na tomada quarenta saiu perfeita. Ninguém entendeu o que você disse depois, de alegria.'],
    ['Falar com o olhar', '', { q: 7 }, 'Cortaram a frase. O olhar disse tudo, com sotaque.', 0.6, { q: -3 }, 'O estúdio legendou o seu olhar. Errado.'],
    ['Falar em português com convicção', '', { q: 5, fa: 3 }, 'O público americano achou exótico, e o brasileiro levantou da cadeira.']] },
  { id: 'vizinho', v: 'nsf', p: '*', i: '🧹', t: 'Morador da rua', x: 'Fecharam a rua para gravar. Um morador decidiu varrer a calçada bem agora, cantando.', o: [
    ['Esperar ele acabar', '', { q: 2, f: 1 }, 'A calçada tinha doze metros e ele era caprichoso. Vocês gravaram ao pôr do sol, que não estava previsto.'],
    ['Cantar junto', '', { q: 6, f: 4 }, 'Virou um dueto. {D} manteve a câmera ligada e cortou o diálogo.'],
    ['Oferecer dinheiro', 'custa {v}', { q: 3, m: -300 }, 'Ele aceitou, parou e avisou os vizinhos. Na tomada seguinte havia nove vassouras.']] },
  { id: 'sonho', v: 'nsfhk', p: '*', i: '💭', t: 'Um sonho da direção', x: '{D} sonhou com a cena e agora ela se passa debaixo d\'água. O orçamento continua em terra.', o: [
    ['Embarcar na ideia', '', { q: 7, d: 6 }, 'Vocês gravaram num aquário de restaurante, de perto, com as lagostas olhando.', 0.6, { q: -5, d: 4 }, 'Ficou parecendo um banheiro com vazamento. {D} pediu para fazer igual em casa.'],
    ['Fingir que o ar é água', '', { q: 5, k: 2 }, 'Você andou devagar e soltou bolhas com a boca. Funcionou mais do que devia.'],
    ['Perguntar o que {D} jantou', '', { q: 2, d: -4, f: 3 }, 'Era feijoada. A cena voltou para a sala.']] },
  { id: 'sumiu', v: 'nsfht', p: '*', i: '🕳️', t: 'Falta uma pessoa', x: '{c} não apareceu. A cena é um diálogo.', o: [
    ['Fazer os dois papéis', '', { q: 7, k: 3 }, 'Você correu de um lado para o outro trocando de chapéu. Venceu a discussão por pouco.', 0.55, { q: -3 }, 'Você se perdeu e {se abandonou, sozinho,|se abandonou, sozinha,} no altar.'],
    ['Contracenar com o casaco', '', { q: 4 }, 'O casaco de {c} ficou na cadeira, de costas. Ninguém notou.'],
    ['Buscar {c} em casa', '', { c: 14, q: 2 }, '{c} tinha trancado a chave do lado de dentro. Você entrou pela janela e agora é da família.']] },
  { id: 'maquiagem', v: 'fhs', p: 'LVS', i: '🧟', t: 'Seis horas de maquiagem', x: 'Sua maquiagem leva seis horas. Espirrar custa uma.', o: [
    ['Não se mexer', '', { q: 7, h: -1 }, 'Você ficou imóvel seis horas. Um pombo pousou.'],
    ['Dormir na cadeira', '', { q: 4, h: 2 }, 'Você acordou monstro e gritou. Aproveitaram o grito.'],
    ['Ir almoçar assim', '', { q: 2, fa: 3, f: 3 }, 'O garçom não perguntou nada e trouxe a conta sem os dez por cento.']] },
  { id: 'excursao', v: 't', p: '*', i: '🚐', t: 'Excursão', x: 'A peça chegou a uma cidade que vendeu os ingressos como "noite do pagode". Ninguém no elenco toca nada.', o: [
    ['Fazer a peça e pronto', '', { q: 6 }, 'Reclamaram por dez minutos. Depois ninguém mais se mexeu, e na saída levaram vocês para jantar.', 0.6, { q: -3, f: -2 }, 'Pediram "aquela do amor" do começo ao fim. Ninguém sabe qual é.'],
    ['Fazer em ritmo de pagode', '', { q: 4, fa: 1 }, 'O segundo ato coube num refrão. O prefeito pediu bis.'],
    ['Avisar antes de começar', '', { q: 2, ka: 2 }, 'Você avisou. Aplaudiram a franqueza e metade foi comer pastel.']] },
  { id: 'cinco', v: 't', p: '*', i: '💺', t: 'Plateia de cinco', x: 'São cinco pessoas na plateia e doze no palco.', o: [
    ['Fazer como se fossem mil', '', { q: 6, k: 2 }, 'As cinco aplaudiram de pé. Uma delas escreve para um jornal.'],
    ['Chamar a plateia para o palco', '', { q: 5, f: 4 }, 'Terminou com dezessete no palco e ninguém na plateia. O bombeiro aplaudiu.'],
    ['Encurtar um pouquinho', '', { q: -2, h: 1 }, 'Vocês cortaram o segundo ato. Ninguém percebeu, e isso doeu mais.']] },
  { id: 'rouca', v: 'd', p: '*', i: '🫖', t: 'Sem voz', x: 'Você acordou com a voz de outra pessoa. A sessão é às nove.', o: [
    ['Usar a voz nova', '', { q: 7 }, 'O personagem ganhou um passado inteiro na garganta. Pediram para você ficar doente nas continuações.', 0.6, { q: -4 }, 'O personagem é um beija-flor. Não combinou.'],
    ['Chá, mel e silêncio', '', { q: 4, h: 2 }, 'A voz voltou às onze. A primeira coisa que ela disse foi "de novo?".'],
    ['Mandar áudio de casa', '', { q: 1, d: -3 }, 'Você gravou dentro do guarda-roupa. Dá para ouvir um cabide na cena do beijo.']] },
  { id: 'astrocao', v: 'c', p: '*', i: '🐕', t: 'A estrela do comercial', x: 'O cachorro do comercial erra menos que você e já tem camarim.', o: [
    ['Aprender com ele', '', { q: 6, k: 1 }, 'Você passou a olhar para o lado certo e a esperar o biscoito. Melhorou muito.'],
    ['Disputar a atenção', '', { q: 3, f: 2 }, 'Você inclinou a cabeça e levantou a orelha. O cliente ficou em dúvida.', 0.5, { q: -3 }, 'Você inclinou a cabeça. Pediram para o cachorro repetir e para você sair do quadro.'],
    ['Dividir o biscoito', '', { q: 4, ka: 2 }, 'Ele te adotou. No corte final, só olha para você.']] },
  { id: 'bateria', v: 'k', p: '*', i: '🔋', t: 'Onze amigos', x: 'A equipe do curta são onze amigos, e nenhum trouxe a bateria da câmera.', o: [
    ['Gravar no celular da sua tia', '', { q: 6, d: 3 }, 'A imagem ficou ótima. No meio da cena principal chega um áudio dela, e deixaram.'],
    ['Ensaiar mais uma vez enquanto buscam', '', { q: 5, k: 2 }, 'Quando a bateria chegou, vocês já não precisavam de câmera. Ligaram mesmo assim.'],
    ['Fazer teatro ali mesmo', '', { q: 3, f: 4 }, 'Vieram vizinhos com cadeira. Um deles pagou.']] },
  { id: 'garagem', v: 'k', p: '*', i: '🚗', t: 'A garagem da tia', x: 'O set é a garagem da tia de alguém. Ela precisa tirar o carro às cinco.', o: [
    ['Correr com tudo', '', { q: 5 }, 'Vocês gravaram o clímax às quatro e cinquenta e oito, com o motor ligado. É tensão de verdade.'],
    ['Pôr a tia no filme', '', { q: 7, d: 2 }, 'Ela buzinou na hora certa e virou a vilã.'],
    ['Pedir mais meia hora', '', { q: 3 }, 'Ela deu, com café e bolo. O filme parou quarenta minutos.', 0.6, { q: -3 }, 'Ela disse não e saiu de ré por cima do tripé.']] },
  { id: 'chance', v: 'nsfh', p: 'X', i: '👀', t: 'Olharam para você', x: 'No meio da cena, {c} esqueceu a fala e olhou para você, que está na figuração. A câmera está ligada.', o: [
    ['Soprar a fala', '', { q: 5, c: 12, d: 3 }, 'Você soprou sem mexer a boca. {c} jurou que era a memória, mas te mandou um bombom.'],
    ['Dizer você mesmo', 'ousado', { q: 8, d: 6, fa: 1 }, 'Você disse a fala. {D} mandou cortar, olhou para o teto e falou: "Fica".', 0.45, { q: -4, d: -6 }, 'Você disse a fala. Era a fala errada, de outro filme.'],
    ['Continuar olhando a vitrine', '', { q: 2 }, 'Você olhou para a vitrine com tanta dedicação que o cenógrafo se emocionou.']] },
  // crianças
  { id: 'dente', v: 'nsfct', p: '*', kid: 1, mx: 9, i: '🦷', t: 'Caiu o dente', x: 'O seu dente da frente caiu no meio da cena. Na cena de antes ele estava lá.', o: [
    ['Continuar sorrindo', '', { q: 6, f: 2 }, '{D} mudou o roteiro. Agora o personagem também perde um dente, e a fada tem fala.'],
    ['Procurar o dente', '', { q: 1, f: 2 }, 'A equipe toda se abaixou para procurar. Estava no bolso do moço do som, e ninguém explicou.'],
    ['Falar com a mão na boca', '', { q: 4 }, 'Ficou parecendo timidez. Uma revista vai chamar de "delicadeza".']] },
  { id: 'fantasia', v: 'nsfct', p: '*', kid: 1, mx: 10, i: '🥕', t: 'A fantasia', x: 'Sua fantasia é de cenoura e não tem buraco para o braço.', o: [
    ['Fazer sem braço', '', { q: 5 }, 'Você atuou só com a sobrancelha. {D} disse que devia ser obrigatório.'],
    ['Pedir para ser o tomate', '', { q: 3, f: 3 }, 'O tomate era do sobrinho do produtor. Vocês trocaram no banheiro.'],
    ['Cair e rolar', '', { q: 6, h: -1, f: 3 }, 'Você rolou até a coxia. Aplaudiram e pediram para ter isso todo dia.', 0.7, { q: 1, h: -4 }, 'Você rolou mais do que o palco tinha.']] },
  { id: 'licao', v: 'nsfcdt', p: '*', kid: 1, i: '📐', t: 'Lição de casa', x: 'Amanhã tem prova de matemática e hoje tem trabalho até as oito.', o: [
    ['Estudar entre as cenas', '', { q: 2, k: 1 }, 'O pessoal da luz te ensinou fração com esfirra. Você acertou todas as de esfirra.'],
    ['Pedir para {c} explicar', '', { q: 2, c: 8, f: 2 }, '{c} explicou com muita emoção e o resultado errado.'],
    ['Deixar para lá', '', { q: 4, f: 1 }, 'A cena ficou ótima. Na prova, você respondeu "fala com a minha assessoria".']] },
  { id: 'chorokid', v: 'nsfct', p: '*', kid: 1, i: '😭', t: 'É para chorar', x: 'A cena é de choro e o seu dia está ótimo. {D} pediu para você pensar numa coisa triste.', o: [
    ['Pensar no brócolis', '', { q: 5 }, 'Saiu uma lágrima verde, quase. Todo mundo acreditou.'],
    ['Pensar no fim do recreio', '', { q: 7 }, 'Você chorou tanto que pararam para te abraçar, e perderam a luz.'],
    ['Rir', '', { q: 3, f: 3 }, 'Você riu, a equipe riu, e a cena virou outra. Ninguém lembra qual era a triste.']] },
  { id: 'mosca', v: 'nsfc', p: '*', kid: 1, i: '🪰', t: 'A mosca', x: 'Tem uma mosca no estúdio, e ela pousa em você toda vez que gritam "ação".', o: [
    ['Conversar com a mosca', '', { q: 6, f: 2 }, 'Você improvisou uma amizade. A mosca voltou para a segunda tomada.'],
    ['Virar estátua', '', { q: 4, k: 1 }, 'Você aguentou até o "corta". O seu nariz merecia um prêmio.'],
    ['Caçar a mosca', '', { q: 1, f: 4 }, 'Foram vinte minutos, três microfones e um vaso. A mosca está bem.']] },
  { id: 'heroikid', v: 'nsfc', p: '*', kid: 1, i: '🌟', t: 'Seu ídolo está no estúdio ao lado', x: 'Dizem que o Capitão Sorvete da TV está gravando na sala ao lado, sem a máscara.', o: [
    ['Ir ver', '', { f: -1, k: 2, q: 2 }, 'Ele é um senhor cansado, de chinelo, comendo miojo. Te deu metade e um conselho sobre contratos.'],
    ['Preferir não saber', '', { f: 3, q: 3 }, 'Você tampou os ouvidos e cantou. Ele passou, tirou o chapéu e ninguém te contou.'],
    ['Mandar um desenho', '', { f: 5, q: 2 }, 'Ele respondeu com um autógrafo e a letra parecida com a da moça da produção.']] },
  { id: 'cabine', v: 'd', p: '*', kid: 1, i: '🍪', t: 'O biscoito da cabine', x: 'A cabine de som é escura, a porta é pesada e tem um biscoito na mesa que não é seu.', o: [
    ['Comer o biscoito', '', { q: 3, f: 4 }, 'O microfone gravou tudo. O seu personagem agora mastiga quando pensa.'],
    ['Pedir para acender a luz', '', { q: 4, d: 2 }, 'Acenderam. Era uma cabine pequena e um biscoito enorme. Você ganhou metade.'],
    ['Fingir que é uma nave', '', { q: 6, f: 3 }, 'Você decolou, salvou o planeta e, no caminho, gravou todas as falas.']] },
  { id: 'latir', v: 'd', p: '*', kid: 1, i: '🐶', t: 'Late com saudade', x: 'No roteiro está escrito: "late com saudade". Você tem que latir com saudade.', o: [
    ['Pensar na sua avó', '', { q: 7 }, 'Saiu um latido comprido. A técnica de som tirou o fone e ficou olhando para a parede.'],
    ['Latir bem alto', '', { q: 3, f: 3 }, 'Os cachorros da rua responderam. Um deles ficou no corte final.'],
    ['Miar', '', { q: 4, f: 2 }, 'Você miou. {D} pensou um pouco e mudou o desenho.']] }
);

// mais frases para a crítica (mesma ordem de CRIT)
[
  { a: ['Interrompi a leitura de um russo para ver. O russo que espere.', 'Telefonei a um desafeto para recomendar. Reatamos.', '{N} me obrigou a usar um adjetivo. Não usava um desde o inverno passado.', 'Tirei o chapéu. A senhora de trás agradeceu.'],
    b: ['Digno. Guardei o programa, coisa que só fiz com o cardápio de um bistrô.', '{N} erra pouco, e erra com postura.', 'Aplaudi com as duas mãos, embora de luva.', 'Faltou pouco. Esse pouco é meu segredo e minha profissão.'],
    c: ['Há uma obra aqui dentro. Convém chamar alguém para tirá-la.', 'Olhei o relógio nove vezes. Sete por hábito.', 'Cumpre o que promete, e prometia pouco.', '{N} está {correto|correta}, como um guarda-chuva num dia nublado.'],
    d: ['Anotei três virtudes e perdi o papel.', 'O intervalo foi bem dirigido.', 'Recomendo a quem sofre de insônia. Curei a minha.'],
    e: ['Meu chapéu pediu para ir embora antes de mim.', 'Mandei a conta da condução à produção.', 'Envelheci. O jornal cobrirá a perda.'] },
  { a: ['Liguei para a minha comadre só para ficar em silêncio com ela.', 'Meu marido chorou e disse que era cisco. O cisco durou até domingo.', 'Fiz bolo para {N} e não sei para onde mandar.', 'Parei o tricô no meio. A manga ficou com três palmos, e eu não ligo.'],
    b: ['Dá gosto de ver gente que trabalha direitinho.', 'Gostei de tudo, menos do sapato da moça.', '{N} tem cara de quem ajuda a carregar sacola.', 'Vi duas vezes, e na segunda nem cozinhei.'],
    c: ['Tem coisa pior e tem coisa melhor, como genro.', 'A roupa de cama da casa deles é linda. Do resto não lembro.', 'Foi bom para descansar a perna.', 'Assisti com um olho. O outro não perdeu nada.'],
    d: ['Meu cachorro pediu para sair. Nem era a hora dele.', 'Fiquei até o fim porque já estava de meia.', 'Tem muita gente gritando e ninguém põe a mesa.'],
    e: ['Pedi desculpa para a visita.', 'Com esse dinheiro dava para arrumar a praça.', 'Passei um café forte e fingi que não vi.'] },
  { a: ['Se {N} não ganhar prêmio eu devolvo o meu, que é de melhor lanche da quinta série.', 'Chorei na frente da minha namorada. Agora é ex. Valeu.', 'Tem cena pós-crédito? Não. Precisa? NÃO.', 'Fiz um vídeo de quatro horas explicando. Dormi sorrindo.'],
    b: ['Bom demais. O cachorro fica bem, podem ir tranquilos.', 'A culpada é a irmã. Enfim, recomendo.', 'Nota oito. Era nove até o moço do lado me pedir silêncio.', '{N} entrega. O resto assina o recebimento.'],
    c: ['Normal. O mordomo não tem nada a ver com isso, já adianto.', 'Vi, gostei, esqueci e vi de novo achando que era outro.', 'Metade é boa. Adivinhar qual metade é o jogo.', 'Dá para ver com a família e dá para ver a família dormindo.'],
    d: ['A melhor parte é quando acaba. Isso é spoiler e é serviço.', 'Fiz a minha teoria e ela era melhor.', 'Eu contaria o final, mas ninguém me avisou que aquilo era o final.'],
    e: ['Vou processar o meu eu do passado, que quis ver.', 'Meu grupo me proibiu de indicar coisas. Com razão.', 'Dormi, sonhei com outro, e o outro era ótimo.'] },
  { a: ['Fui para destruir. Voltei destruída.', 'Liguei para a minha mãe e pedi perdão. Ela perguntou quem tinha morrido.', '{N} é tão {bom|boa} que vou precisar falar mal do cabelo.', 'Perdi o meu tom. Quem achar, devolva.'],
    b: ['Gostei e vou negar.', 'Acima da média. A média que lute.', '{N} acerta tanto que chega a dar antipatia.', 'Sólido, como a parede em que bati a cabeça ao admitir.'],
    c: ['Café com leite, sem café.', 'Vi coisa pior esta semana. Vi coisa pior hoje.', 'Cumpre tabela e vai para casa cedo.', '{N} fez o possível. O possível mandou lembranças.'],
    d: ['Um bilhete teria resolvido.', 'O texto foi escrito a seis mãos, nenhuma delas firme.', 'Fiquei torcendo pela mobília.'],
    e: ['Guardei para mim as palavras que usei no carro.', 'Saí com raiva de objetos.', 'Um constrangimento com figurino.'] },
  { a: ['Pedi bis. Na missa, seria falta de modos.', 'Vi ao lado de um ateu. Saímos os dois calados e olhando para cima.', 'Deus escreve certo, e desta vez alguém passou a limpo.', 'Atrasei um casamento para ver o fim. Os noivos vieram junto.'],
    b: ['O aviso de domingo vai mencionar {N} com carinho.', 'Bonito. O sino tocou atrasado por minha culpa.', 'Torci pelo lado errado. Já marquei com o padre da outra paróquia.', 'Fez bem à alma e à coluna. Boa cadeira.'],
    c: ['Assisti sem pecado e sem entusiasmo.', 'Morno. O Livro tem opinião sobre os mornos, e eu me calo.', 'Boa companhia para quem espera o bolo assar.', 'Rezei um pouco durante. Ninguém atrapalhou.'],
    d: ['Vi cair uma lágrima. Era goteira.', 'Dou a absolvição, mas não volto lá.', 'A paciência é uma virtude, e agora tenho de sobra.'],
    e: ['Chamei o bispo. O bispo pediu para eu não contar que viu.', 'Acendi uma vela e, por segurança, outra.', 'O dilúvio também começou devagar.'] },
  { a: ['Interrompi a minha própria palestra para falar disto. Melhorou a palestra.', '{N} suspende o tempo. Perdi duas reuniões, com gratidão.', 'Cancelei a bibliografia do semestre. Agora é só isto.', 'Escrevi "uau" numa nota de rodapé. A revista aceitou.'],
    b: ['Produz sentido e, em certos momentos, arrepio.', '{N} habita aquele lugar entre a fala e o susto.', 'Recomendo com três ressalvas e um asterisco.', 'Meu grupo de pesquisa discutiu por duas semanas. Dois casais se formaram.'],
    c: ['Levanta questões. Depois senta.', 'Há camadas. Algumas são de tinta.', 'O gesto final é ambíguo, ou foi um tropeço.', 'Funciona como sintoma. De quê, veremos.'],
    d: ['Citei três autores franceses e nenhum quis se envolver.', 'A forma procura o conteúdo. Deixaram de se falar.', 'O programa da disciplina prometia mais.'],
    e: ['Os alunos pediram para voltar à prova.', 'Fiz silêncio em aula. Foi a melhor análise possível.', 'Resiste à interpretação, à paciência e à luz.'] }
].forEach((m, i) => Object.keys(m).forEach(k => CRIT[i][k].push(...m[k])));
// onde a frase cabe: só no cinema, só onde se sai de casa, só na TV, só onde tem intervalo
const CABE = [[/cinema|filme\b|trailer|audiovisual|1h12|minuto quarenta|pipoca|cena 9|pós-crédito/, 'fhkd'], [/ingresso|meia-entrada|cadeira|cortina|estacionamento|escuro da sala|antes da bênção|condução|de trás|do lado|que pediu para eu parar|guardei o programa|no carro|Tirei o chapéu|Meu chapéu|não volto lá/i, 'fhkdt'], [/arroz|a novela|passando roupa|Desliguei|a televisão|1,5x|no 2x|Reprise|de meia\b|cozinhei|bolo assar|a visita/, 'ns'], [/intervalo/, 'nt']];
const cabeCritica = (t, v) => { const r = CABE.find(x => x[0].test(t)); return !r || r[1].includes(v); };

// ======================================================================
// ESTADO E UTILITÁRIOS
// ======================================================================
const esc = s => B.esc(s);
const pl = (n, s, p) => `${B.num ? B.num(n) : n} ${n === 1 ? s : p}`;
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const rnd = (a, b) => B.rand(a, b);
// {masculino|feminino} pelo gênero g; {d:…|…} direção; {c:…|…} colega
const gx = (t, g, dg, cg) => String(t || '').replace(/\{d:([^{}|]*)\|([^{}]*)\}/g, (m, a, b) => dg === 'f' ? b : a).replace(/\{c:([^{}|]*)\|([^{}]*)\}/g, (m, a, b) => cg === 'f' ? b : a).replace(/\{([^{}|]*)\|([^{}]*)\}/g, (m, a, b) => g === 'f' ? b : a);
const outro = g => g === 'f' ? 'm' : 'f';
const eu = (G = B.G) => { const m = G.me; return m.last ? m.first + ' ' + m.last : m.first; };
const VEI = {
  n: { n: 'Novela', o: 'a novela', a: 'uma novela', i: '📺', na: 'na novela' }, s: { n: 'Série', o: 'a série', a: 'uma série', i: '📱', na: 'na série' }, f: { n: 'Filme', o: 'o filme', a: 'um filme', i: '🎬', na: 'no filme' },
  h: { n: 'Boboywood', o: 'o filme', a: 'uma superprodução', i: '🌴', na: 'no filme' }, t: { n: 'Teatro', o: 'a peça', a: 'uma peça', i: '🎭', na: 'na peça' }, k: { n: 'Curta', o: 'o curta', a: 'um curta', i: '🎞️', na: 'no curta' },
  c: { n: 'Comercial', o: 'o comercial', a: 'um comercial', i: '🧴', na: 'no comercial' }, d: { n: 'Dublagem', o: 'a dublagem', a: 'uma dublagem', i: '🎙️', na: 'na dublagem' }
};
const GEN = { dra: 'drama', com: 'comédia', rom: 'romance', aca: 'ação', ave: 'aventura', ter: 'terror', sus: 'suspense', pol: 'policial', sci: 'ficção científica', her: 'super-herói', epo: 'época', ser: 'sertão', mus: 'musical', inf: 'infantil' };
const AGENTE = ['Valdete', 'Rubão', 'Ivone', 'Marcílio', 'Socorro', 'Gildo'];
const AGF = [1, 0, 1, 0, 1, 0];

// G.cn: w filmografia · dr direção · us histórias já oferecidas · ct crítica · el elenco que cruza com você · of convites do ano · fr franquia
// obra: [história, papel, nível, ano, qualidade(-1 = ainda não estreou), público 0-100, semente, direção, colega, marcas, nº da continuação, papel de apoio, contagem da crítica]
const H_ = 0, P_ = 1, V_ = 2, Y_ = 3, Q_ = 4, B_ = 5, S_ = 6, D_ = 7, C_ = 8, F_ = 9, N_ = 10, X_ = 11;
const F = { ind: 1, ouro: 2, fr: 4, rem: 16, conv: 32, cult: 64 };
const cn = (G = B.G) => {
  const c = G.cn = G.cn && typeof G.cn === 'object' ? G.cn : {};
  if (!Array.isArray(c.w)) c.w = [];
  if (!c.dr) c.dr = {};
  if (typeof c.us !== 'string') c.us = '';
  if (!Array.isArray(c.el)) c.el = [];
  if (!c.ag) c.ag = 1 + rnd(0, AGENTE.length - 1);
  if (!Array.isArray(c.ct)) c.ct = B.shuffle(CRIT.map((x, i) => i)).slice(0, 3).map(i => [i, 0]);
  return c;
};
CN.cn = cn;
const tem = G => !!(G && G.cn && Array.isArray(G.cn.w) && G.cn.w.length);
const age = () => B.age();
const fora = G => G.country !== 'BR';
const agente = (G = B.G) => AGENTE[cn(G).ag - 1];
const usado = (c, i) => (parseInt(c.us[Math.floor(i / 4)] || '0', 16) >> (i % 4)) & 1;
const feito = (c, i) => (parseInt((c.uf || '')[Math.floor(i / 4)] || '0', 16) >> (i % 4)) & 1;
const marcaUso = (c, i, q = 'us') => { const k = Math.floor(i / 4); let s = (c[q] || '').padEnd(k + 1, '0'); s = s.slice(0, k) + (parseInt(s[k], 16) | (1 << (i % 4))).toString(16) + s.slice(k + 1); c[q] = s; };
const pick = (k, l) => B.freshPick('cn' + k, l);

// ---------- elenco: gente que você reencontra a vida toda ----------
const TEMP = [ // temperamento: como entra na conversa
  ['pontual', 'chega uma hora antes e repara em quem não chega'], ['estrela', 'só atende pelo nome completo'], ['generoso', 'divide a marmita e o texto'], ['fofoqueiro', 'sabe de tudo antes da imprensa'],
  ['metodo', 'não sai do personagem nem no almoço'], ['esquecido', 'esquece o texto e lembra o seu'], ['competitivo', 'conta quantas falas você tem']
];
const SOBREN = ['Brisa', 'Alvorada', 'Falcato', 'do Vale', 'Prado', 'Serrano', 'Vilaça', 'Lamounier', 'Bittencourt', 'de Sá', 'Cavalcante', 'Rios', 'Belmonte', 'Tavares', 'Quintela', 'Dumont'];
// [nome, gênero, nascimento, aparência, temperamento, relação, trabalhos juntos, id do NPC]
const novoColega = (G, g, idade) => {
  const c = cn(G), a = B.avGen(), us = new Set(c.el.map(e => e[0].split(' ')[0])); let f = ''; for (let i = 0; i < 12; i++) { f = B.firstName(g, 'BR'); if (!us.has(f) && f !== G.me.first && !G.npcs.some(p => p.alive && p.first === f)) break; }
  const so = SOBREN.filter(s => !c.el.some(e => e[0].endsWith(s)) && s !== G.me.last);
  c.el.push([f + ' ' + B.pick(so.length ? so : SOBREN), g, G.year - idade, [a.skin, a.hair, a.style, a.eye, (a.glasses ? 1 : 0) + (a.beard && g === 'm' ? 2 : 0) + (a.freckles ? 4 : 0)], (l => l.length ? B.pick(l) : rnd(0, TEMP.length - 1))(TEMP.map((t, i) => i).filter(i => !c.el.some(e => e[4] === i))), rnd(38, 58), 0, 0]);
  return c.el.length - 1;
};
const coAv = e => ({ skin: e[3][0], hair: e[3][1], style: e[3][2], eye: e[3][3], glasses: !!(e[3][4] & 1), beard: !!(e[3][4] & 2), freckles: !!(e[3][4] & 4) });
const coVivo = (G, i) => { const e = cn(G).el[i]; if (!e) return false; const p = e[7] && B.npc(e[7]); return p ? p.alive : G.year - e[2] < 84 && !e[8]; };
const coP = (G, i, y) => { const e = cn(G).el[i]; if (!e) return null; const p = e[7] && B.npc(e[7]); return { id: 'cn' + i, first: e[0].split(' ')[0], g: e[1], age: Math.max(6, y - e[2]), av: p && p.av && p.first === e[0].split(' ')[0] ? p.av : coAv(e), alive: true }; };
// escolhe colegas de idade e gênero que combinem com a história
const escolheColega = (G, h, tg) => {
  const c = cn(G), a = Math.max(18, age()), rom = !tg && h && ['rom'].includes(h.g), quer = tg || (rom ? (B.sys.people && B.sys.people.prefG ? B.sys.people.prefG() : outro(G.me.g)) : null);
  const ok = i => coVivo(G, i) && Math.abs((G.year - c.el[i][2]) - a) <= (rom ? 14 : 34) && (!quer || c.el[i][1] === quer);
  const l = c.el.map((e, i) => i).filter(ok);
  if (l.length && (c.el.length >= 10 || B.chance(Math.min(0.78, l.length * 0.17)))) return B.pick(l);
  if (c.el.length >= 12) { const v = l.length ? l : c.el.map((e, i) => i).filter(i => coVivo(G, i) && (!quer || c.el[i][1] === quer)); if (v.length || c.el.length >= 14) return B.pick(v.length ? v : c.el.map((e, i) => i)); }
  return novoColega(G, quer || B.pick(['m', 'f']), B.clamp(a + rnd(-9, 14), 18, 74));
};
const coN = (G, i) => (cn(G).el[i] || ['alguém'])[0];
const coBond = (G, i, d) => { const e = cn(G).el[i]; if (e) { e[5] = B.clamp(e[5] + d); const p = e[7] && B.npc(e[7]); if (p && p.alive) B.bond(p, Math.round(d / 2)); } };

// ---------- direção ----------
const dRel = (G, i) => (cn(G).dr[i] || [0, 0, 0])[0];
const dMexe = (G, i, d) => { const c = cn(G), r = c.dr[i] || (c.dr[i] = [0, 0, 0]); r[0] = B.clamp(r[0] + d, -50, 50); return r; };
const escolheDir = (G, h) => {
  const c = cn(G), lista = DIR.map((d, i) => i).filter(i => h.v === 'h' ? DIR[i][5] : !DIR[i][5]), sede = semVida(G);
  // cada vida gira em torno de 8 pessoas na direção (dá para aprender o gosto de cada uma)
  const casa = h.v === 'h' ? lista : lista.map(i => [i, (i * 7919 + sede) % 101]).sort((a, b) => a[1] - b[1]).slice(0, 8).map(x => x[0]);
  const usa = new Set((c.of && c.of.l || []).map(o => o.d)), livre = casa.filter(i => !usa.has(i) && dRel(G, i) > -30);
  return B.pick(livre.length ? livre : casa);
};
const semVida = G => (G.birthYear * 31 + (G.gen || 1) * 977 + (G.me.first || '').length * 131 + cn(G).ag * 53) % 9973;

// ---------- histórias ----------
// os heróis das franquias: [chave do figurino, título m|f, sinopse, objeto, frases, terra]
const HEROIS = [
  ['caatinga', 'Relâmpago da Caatinga', 'De dia, vende queijo coalho. De noite, protege o sertão com um raio que falha quando chove, ou seja, nunca.', 'cacto', ['Ele cai duas vezes no mesmo lugar.', 'A justiça tem espinho.'], '{Zé|Zefa} Trovoada, {queijeiro|queijeira} e {justiceiro|justiceira}'],
  ['marmita', '{Homem|Mulher}-Marmita', 'Depois de um acidente com o micro-ondas da firma, {ele|ela} ganha o poder de esquentar qualquer coisa. Inclusive a situação.', 'marmita', ['O perigo vem em três divisórias.', 'O crime esfria. {Ele|Ela}, não.'], '{Nelson|Nilza}, de crachá de dia e de tampa à noite'],
  ['sindico', '{O Incrível Síndico|A Incrível Síndica}', 'Com superforça e o regimento interno decorado, {ele|ela} defende o condomínio e, às vezes, o mundo.', 'chave', ['Reclamações, só por escrito.', 'O bem comum tem dono.'], '{Oswaldo|Oswalda} do 101, com capa e livro de ocorrências'],
  ['rapadura', '{Capitão|Capitã} Paçoca', 'Indestrutível por fora, esfarela quando chora. A cidade tenta não falar de filme triste perto.', 'moto', ['Duro na queda. Mole no fim.', 'O mal vai virar farelo.'], '{Amendoim|Amendoína} Silva, que esfarela em público'],
  ['enxurrada', 'Enxurrada', '{Ele|Ela} controla a água, menos a da própria conta.', 'chuva', ['Vai cair o mundo.', 'A cidade alagou. {Ele|Ela} chegou.'], '{Moacir|Moacira}, {encanador|encanadora} e força da natureza'],
  ['vigia', '{Vigia Noturno|Vigia Noturna}: Turno Dobrado', '{Ele|Ela} salva a cidade das dez às seis e, no segundo emprego, das seis às duas.', 'relogio', ['O crime não bate ponto. {Ele|Ela} bate.', 'Doze horas de justiça, com intervalo.'], '{Wilson|Wilma}, que combate o mal com sono']
];
const SEQ = [ // continuações, cada vez piores: subtítulo, o que acontece, frases
  null, null,
  ['Agora É Pessoal', 'O vilão descobre onde o herói estaciona.', ['Desta vez, com estacionamento.', 'Agora é pessoal. Antes era por amostragem.']],
  ['A Volta de Quem Morreu no Primeiro', 'O vilão que explodiu voltou, com a explicação de que não tinha explodido tanto.', ['Ele morreu. E daí?', 'A morte foi só um intervalo.']],
  ['Em Paris', 'A aventura vai a Paris. Foi gravada em Curitiba, com uma torre de papelão muito digna.', ['Bonjour. Socorro.', 'A torre balança. É do vento.']],
  ['A Origem', 'Como tudo começou. O público já sabia como tudo começou.', ['Antes do fim, o começo. De novo.', 'Você já viu. Agora com outra peruca.']],
  ['A Origem da Origem', 'A infância do avô do herói, contada em três horas por um narrador que tosse.', ['Tudo começou antes de começar.', 'O avô. O mito. A tosse.']],
  ['O Fim: Parte 1', 'O último filme, dividido em partes por respeito aos fãs e ao banco.', ['O fim está só começando.', 'Metade do filme. Ingresso inteiro.']],
  ['O Fim: Parte 2 de 4', 'Uma longa reunião entre heróis para decidir se marcam outra.', ['Ainda não acabou.', 'Falta pouco. Mentira.']],
  ['Reunião de Condomínio', 'O herói contra a taxa extra. É o mais barato da série, e o mais violento.', ['Na pauta: a destruição.', 'Um salão de festas. Nenhuma festa.']],
  ['No Espaço, Porque Sim', 'Alguém no estúdio disse "e se for no espaço?" e ninguém teve coragem.', ['Por quê? Porque sim.', 'Lá em cima o roteiro não pesa.']]
];
const montada = s => { // história montada quando o banco acaba: s é a semente
  const r = CZ.semente('m' + s), p = a => a[Math.floor(r() * a.length)], k = Math.floor(r() * MONTA.mo.length), f = Math.floor(r() * MONTA.f.length), q = Math.floor(r() * MONTA.q.length);
  const g = ['dra', 'com', 'rom', 'sus', 'pol', 'dra'][Math.floor(r() * 6)];
  return { i: 'm' + s, v: ['n', 's', 'f'][Math.floor(r() * 3)], g, t: p(MONTA.a) + ' ' + p(MONTA.b), mo: MONTA.mo[k], s: `${MONTA.q[q]} ${MONTA.f[f]}. ${MONTA.e[f]}`, L: `${MONTA.q[q].replace('Um ', 'o ').replace('Uma ', 'a ')} da história`, cL: MONTA.c[q], V: '', cV: 'vilachique', tg: [p(MONTA.tg)], fl: '', marca: '' };
};
const HM = new Map();
// h: número (banco) · 'm123' montada · 'hK' franquia · 'x|título|gênero|objeto|frase' trabalho que nasceu fora daqui
const hist = h => {
  if (typeof h === 'number') return HIST[h] || HIST[0];
  if (HM.has(h)) return HM.get(h);
  let o;
  if (h[0] === 'm') o = montada(h.slice(1));
  else if (h[0] === 'h') { const e = HEROIS[+h.slice(1)] || HEROIS[0]; o = { i: h, v: 'f', g: 'her', t: e[1], mo: e[3], s: e[2], L: e[5], cL: 'heroi:' + e[0], V: '{o Doutor|a Doutora} Apagão, com um plano e um PowerPoint', cV: 'vilao', tg: e[4], fl: '', marca: '' }; }
  else { const f = h.split('|'); o = { i: h, v: f[5] || 'f', g: f[2] || 'com', t: f[1], mo: f[3] || 'pao', s: '', L: 'o papel principal', cL: f[6] || 'avental', V: '', cV: 'terno', tg: [f[4] || ''], fl: '', marca: '' }; }
  HM.set(h, o); return o;
};
// gênero de quem manda no título: o papel principal
const gLead = (G, w) => { const p = w[P_]; if (p === 'L' || p === 'K') return G.me.g; const e = cn(G).el[w[C_]]; return p === 'D' && w[12] && w[12].g ? w[12].g : e ? e[1] : G.me.g; };
const tit = (G, w) => {
  const h = hist(w[H_]), t = gx(h.t, gLead(G, w)), n = w[N_] || 1;
  if (w[X_] >= 600) return t.split(':')[0] + ': O Recomeço';
  if (n < 2) return t;
  if (w[F_] & F.fr) { const s = SEQ[Math.min(n, SEQ.length - 1)]; return `${t.split(':')[0]} ${n}: ${s[0]}`; }
  return h.v === 's' ? t : `${t} ${n}`;
};
CN.tit = tit;
const papelTxt = (G, w) => { // descrição do personagem, no seu gênero
  const h = hist(w[H_]), g = G.me.g, x = w[X_];
  if (w[P_] === 'D') return 'direção';
  if (w[P_] === 'L' || w[P_] === 'K') return gx(h.L, g);
  if (w[P_] === 'V' && x < 0) return gx(h.V || VILAO[0][0], g);
  return gx(apoio(x)[0], g);
};
const apoio = x => x >= 600 ? ['{o herói do primeiro filme|a heroína do primeiro filme}, que agora ensina e reclama das costas', 'heroi:' + (HEROIS[x - 600] || HEROIS[0])[0]] : x >= 500 ? VILAO[x - 500] || VILAO[0] : x >= 400 ? FIGURAI[x - 400] || FIGURAI[0] : x >= 300 ? FIGURA[x - 300] || FIGURA[0] : x >= 200 ? APOIOI[x - 200] || APOIOI[0] : x >= 100 ? APOIOJ[x - 100] || APOIOJ[0] : (APOIO[x] || APOIO[0]).slice(1);
const figOf = w => { const h = hist(w[H_]); return w[P_] === 'L' || w[P_] === 'K' ? h.cL : w[P_] === 'V' && w[X_] < 0 ? h.cV : apoio(w[X_])[1] || 'basico'; };
const tipoPapel = (w, G = B.G) => w[P_] === 'L' ? 'protagonista' : w[P_] === 'V' ? (G.me.g === 'f' ? 'vilã' : 'vilão') : w[P_] === 'X' ? 'figuração' : w[P_] === 'D' ? 'direção' : 'coadjuvante';

// ---------- o cartaz de uma obra ----------
const CARAS = { ter: ['medo', 'grito', 'serio'], sus: ['serio', 'medo'], com: ['riso', 'feliz', 'galante'], rom: ['galante', 'feliz'], aca: ['bravo', 'serio'], ave: ['feliz', 'serio'], dra: ['serio', 'triste', 'chora'], pol: ['serio', 'bravo'], sci: ['serio'], her: ['serio', 'bravo'], epo: ['serio'], ser: ['serio', 'bravo'], mus: ['riso', 'galante'], inf: ['riso', 'feliz'] };
const PAR = { dra: ['vestido', 'terno', 'jaqueta', 'gola'], com: ['basico', 'malandro', 'nerd', 'bobs'], rom: ['terno', 'vestido', 'la', 'jaqueta'], aca: ['terno', 'farda', 'regata', 'jaqueta'], ave: ['aventura', 'nerd', 'jaqueta'], ter: ['jaqueta', 'gola', 'pijama'], sus: ['terno', 'jaqueta', 'gola'], pol: ['farda', 'terno', 'malandro'], sci: ['astro', 'jaleco', 'robo'], her: ['nerd', 'basico', 'farda'], epo: ['nobre', 'garcom', 'fe'], ser: ['caipira', 'vaqueiro', 'cangaco', 'sertanejo'], mus: ['rock', 'gala', 'jaqueta'], inf: ['basico', 'aventura', 'palhaco'] };
const avNo = (G, y) => { const l = cn(G).av || []; let r = null; for (const a of l) if (a[0] <= y) r = a[1]; const v = Object.assign({}, r || (l[0] && l[0][1]) || G.me.av), E = B.sys.espelho, x = E && E.naFoto && E.naFoto([0, Math.max(0, y - G.birthYear)], G); if (x) { const k = cabelo(x); if (k) v.x = k; else delete v.x; } return v; }; // o cabelo vem do histórico do espelho, como na figurinha e na tira das décadas
// do visual escolhido no espelho, o cartaz leva só o cabelo e a barba: a roupa é do figurino
const cabelo = x => { if (!x || typeof x !== 'object') return null; const r = {}; for (const k of ['c', 'h', 'b', 's', 'q', 'lz', 'sd', 'i']) if (x[k] != null) r[k] = x[k]; if (!Object.keys(r).length) return null; r.v = 1; return r; };
const guardaAv = G => { const c = cn(G), l = c.av = Array.isArray(c.av) ? c.av : [], a = Object.assign({}, G.me.av), x = cabelo(a.x); delete a.x; if (x) a.x = x; const s = JSON.stringify(a); if (!l.length || JSON.stringify(l[l.length - 1][1]) !== s) { l.push([G.year, a]); if (l.length > 6) l.splice(1, 1); } };
const euP = (G, y) => ({ id: 'cneu', first: G.me.first, g: G.me.g, age: Math.max(0, y - G.birthYear), av: avNo(G, y), alive: true, calvo: (G.dis || []).some(d => d.id === 'calvicie' && G.year - (d.yrs || 0) <= y) });
const dadosCartaz = (G, w, o = {}) => {
  const h = hist(w[H_]), c = cn(G), y = w[Y_], r = CZ.semente('d' + w[S_] + h.t), m = CARAS[h.g] || CARAS.dra, fig = PAR[h.g] || PAR.dra, p = w[P_], v = h.v, n = w[N_] || 1;
  const me = { n: eu(G), p: euP(G, y), c: figOf(w), m: p === 'V' ? 'mau' : m[Math.floor(r() * m.length)], me: 1 };
  const co = (i, papel) => { const e = c.el[i]; if (!e) return null; return { n: e[0], p: coP(G, i, y), c: papel === 'L' ? h.cL : papel === 'V' ? h.cV : fig[Math.floor(r() * fig.length)], m: papel === 'V' ? 'mau' : m[Math.floor(r() * m.length)] }; };
  const i1 = w[C_], outros = c.el.map((e, i) => i).filter(i => i !== i1 && c.el[i][2] < y - 14 && y - c.el[i][2] < 84), i2 = outros.length ? outros[Math.floor(r() * outros.length)] : -1;
  let el;
  if (p === 'L' || p === 'K') { const temV = h.V && r() < 0.5; el = [me]; if (i1 >= 0 && !(v === 'k' && r() < 0.6)) el.push(co(i1, temV ? 'V' : 'S')); if (i2 >= 0 && (w[V_] >= 2 && v !== 'k') && r() < 0.6) el.push(co(i2, 'S')); if (v === 'c') el = [me]; }
  else if (p === 'V') { el = r() < 0.55 ? [me, co(i1, 'L')] : [co(i1, 'L'), me]; if (i2 >= 0 && r() < 0.4) el.push(co(i2, 'S')); }
  else if (p === 'S') { el = [co(i1, 'L')]; if (i2 >= 0) el.push(co(i2, h.V ? 'V' : 'S')); el.push(me); }
  else if (p === 'X') { el = [co(i1, 'L')]; if (i2 >= 0) el.push(co(i2, h.V ? 'V' : 'S')); }
  else { const L = w[12] && typeof w[12] === 'object' ? w[12] : null, q = L && { n: L.n, p: { id: 'cnd', first: L.n.split(' ')[0], g: L.g, age: Math.max(5, y - L.y), av: L.a }, c: h.cL, m: m[Math.floor(r() * m.length)] }; el = [q || co(i1, 'L')]; if (i1 >= 0 && q) el.push(co(i1, h.V ? 'V' : 'S')); }
  el = el.filter(Boolean); if (!el.length) el = [me];
  const seq = (w[F_] & F.fr) && n > 1 ? SEQ[Math.min(n, SEQ.length - 1)] : null, tg = seq ? seq[2] : h.tg, lg = el[0].p ? el[0].p.g : G.me.g;
  const st = {}, q = w[Q_];
  if (q < 0 && !o.limpo && v !== 'c') { st.quina = 'EM BREVE'; st.tom = 'r'; }
  if (q >= 0 && !o.limpo) {
    if (w[F_] & F.ouro) st.louro = ['BOBO', 'DE OURO', ''];
    const mel = melhorFrase(G, w); if (mel && q >= 66 && w[V_] >= 1 && v !== 'c') st.frase = mel;
    const ad = adesivoTxt(G, w); if (ad) { st.quina = ad[0]; st.tom = ad[1]; }
    if (p === 'V' && w[V_] >= 2 && ['n', 's'].includes(v) && q >= 45) st.riscado = 1;
  }
  const dn = p === 'D' ? eu(G) : w[D_] < 0 ? 'Bobolino Ramalho' : (DIR[w[D_]] || DIR[0])[0];
  return { t: tit(G, w), g: h.g, v: v === 'h' ? 'h' : v, mo: h.mo, tag: gx(tg[Math.floor(r() * tg.length)] || '', lg), seed: w[S_] + '.' + n, lvl: w[V_], dir: dn, num: n, marca: h.marca, el, ponta: p === 'X' ? 1 : 0, eu: p === 'X' ? Object.assign({}, me, { m: 'feliz', grito: gritoMae(G) }) : null, st, ano: y };
};
const gritoMae = G => G.me.g === 'f' ? 'MINHA FILHA!!' : 'MEU FILHO!!';
const altCartaz = (G, w) => `Cartaz de "${tit(G, w)}", ${w[Y_]}. ${cap(tipoPapel(w, G))}${w[P_] === 'D' ? '' : ': ' + papelTxt(G, w)}`;
const IMG = new Map();
const imagem = (G, w, o = {}) => {
  const k = [G.me.first, G.birthYear, w.slice(0, 12).join(','), o.limpo ? 1 : 0].join('|');
  if (!IMG.has(k)) { if (IMG.size > 60) IMG.delete(IMG.keys().next().value); let u = ''; try { u = CZ.img(dadosCartaz(G, w, o), altCartaz(G, w), { agora: o.agora }); } catch (e) { console.error('cinema cartaz', e); } IMG.set(k, u); }
  return IMG.get(k);
};
CN.dados = dadosCartaz; CN.imagem = imagem;

// ---------- público ----------
const num1 = v => v.toFixed(1).replace('.', ',').replace(/,0$/, '');
const publico = (w, curto) => { // b 0-100 vira a medida de cada veículo
  const b = w[B_], v = hist(w[H_]).v, r = CZ.semente('b' + w[S_] + w[Y_])();
  if (v === 'n') return curto ? `${Math.round(4 + b * 0.46)} pontos` : `${Math.round(4 + b * 0.46)} pontos de audiência`;
  if (v === 's') return b >= 90 ? 'nº 1 na Bobflix' : b >= 45 ? `${Math.max(2, Math.round(11 - b / 10))}º lugar na Bobflix` : curto ? 'fora do Top 10' : ['fora do Top 10, logo abaixo de um documentário sobre azulejo', 'a Bobflix escondeu na aba "outros"', 'menos assistida que a tela de escolher perfil'][Math.floor(r * 3)];
  if (v === 'h') { const m = b >= 40 ? Math.round((20 + Math.pow(b / 100, 2.4) * 1300) * (0.93 + r * 0.14)) : Math.round(3 + b * 0.5 + r * 3); return m >= 1000 ? `US$ ${num1(m / 1000)} bilhão` : `US$ ${m} milhões`; }
  if (v === 'f' || v === 'd') { const p = b >= 82 ? 2 + (b - 82) * 0.5 : b >= 50 ? 0.15 + (b - 50) * 0.055 : 0; return p ? (p >= 1 ? `${num1(p)} ${p >= 2 ? 'milhões' : 'milhão'} de ingressos` : `${Math.round(p * 1000)} mil ingressos`) : b >= 25 ? `${Math.round(2 + b * 0.9)} mil ingressos` : `${120 + Math.round(b * 31)} ingressos`; }
  if (v === 't') return b >= 75 ? `casa cheia por ${2 + Math.round((b - 75) / 4)} meses` : b >= 45 ? `${Math.round(b * 0.9)}% da casa ocupada` : `${6 + Math.round(b * 0.8)} pessoas por noite`;
  if (v === 'k') return b >= 55 ? `exibido em ${2 + Math.round((b - 55) / 5)} festivais` : `${11 + Math.round(b * 1.4)} pessoas viram`;
  return b >= 70 ? 'virou bordão' : b >= 40 ? 'vendeu bem' : 'saiu do ar em uma semana';
};
const adesivoTxt = (G, w) => {
  const b = w[B_], v = hist(w[H_]).v, r = CZ.semente('a' + w[S_] + w[Y_]), p = a => a[Math.floor(r() * a.length)];
  if (w[F_] & F.cult) return ['VIROU CULT', 'b'];
  if (v === 'c' || w[P_] === 'X' && r() < 0.5) return null;
  if (b >= 74) return [v === 'n' ? `${Math.round(4 + b * 0.46)} PONTOS NO IBOBO` : v === 's' ? 'Nº 1 DA BOBFLIX' : v === 't' ? 'CASA LOTADA' : v === 'k' ? p(['PRÊMIO DO PÚBLICO', 'APLAUDIDO EM PÉ']) : v === 'h' ? 'RECORDE MUNDIAL' : `${num1(Math.max(1, b >= 82 ? 2 + (b - 82) * 0.5 : 1.3))} MILHÕES JÁ VIRAM`, 'b'];
  if (b < 22) return [p(v === 'n' ? ['MUDOU DE HORÁRIO (3H DA MANHÃ)', 'ENCURTADA A PEDIDOS', 'FINAL ANTECIPADO'] : v === 's' ? ['CANCELADA COM CARINHO', 'NÃO VAI TER 2ª TEMPORADA'] : v === 't' ? ['TRAGA UM AMIGO. POR FAVOR', 'LEVE 2, PAGUE 0'] : ['ÚLTIMA SEMANA (A PRIMEIRA)', 'INGRESSO COM PIPOCA E DESCULPAS', 'SESSÃO ÚNICA, GRAÇAS A DEUS', 'LEVE 2, PAGUE 1, VOLTE']), 'r'];
  return null;
};

// ---------- crítica: três pessoas por vida, sempre as mesmas ----------
const faixa = n => n >= 82 ? 'a' : n >= 64 ? 'b' : n >= 44 ? 'c' : n >= 26 ? 'd' : 'e';
const notas = (G, w) => cn(G).ct.map((c, k) => { const r = CZ.semente('n' + w[S_] + k + w[Y_])(); return B.clamp(Math.round(w[Q_] + (r - 0.5) * 34 + c[1] * 0.5), 1, 99); });
const selo = w => typeof w[12] === 'string' ? w[12] : typeof w[13] === 'string' ? w[13] : '';
const fraseCritica = (G, w, k) => { // determinística: a mesma obra tem sempre a mesma crítica
  const c = cn(G).ct[k], cr = CRIT[c[0]], z = selo(w), nt = z ? z.charCodeAt(k) - 40 : notas(G, w)[k], l = cr[faixa(nt)], i = z ? z.charCodeAt(3 + k) - 65 : Math.floor(CZ.semente('f' + w[S_] + k + w[Y_] + w[H_])() * l.length);
  const t = l[Math.min(l.length - 1, Math.max(0, i))];
  return { n: cr.n, g: cr.g, o: cr.o, nota: nt, t: gx(t, G.me.g).split('{N}').join(G.me.first).split('{T}').join(tit(G, w)) };
};
const melhorFrase = (G, w) => { const l = cn(G).ct.map((c, k) => fraseCritica(G, w, k)).filter(x => x.nota >= 64 && x.t.length < 62).sort((a, b) => b.nota - a.nota)[0]; return l ? `“${l.t}” ${l.n}` : ''; };
// guarda as notas e a frase de cada crítico na estreia (w[12]: 3 letras de nota + 3 de frase), sem repetir frase recente
const julga = (G, w) => {
  const c = cn(G), nt = notas(G, w); let s = nt.map(n => String.fromCharCode(40 + n)).join('');
  const v = hist(w[H_]).v;
  c.ct.forEach((x, k) => { // a frase menos usada nesta vida, entre as que servem para o veículo
    const fx = faixa(nt[k]), l = CRIT[x[0]][fx], uso = l.map(() => 0); c.w.forEach(y => { const z = y !== w && selo(y); if (z && faixa(z.charCodeAt(k) - 40) === fx) { const j = z.charCodeAt(3 + k) - 65; if (j >= 0 && j < uso.length) uso[j]++; } });
    const serve = l.map((t, i) => i).filter(i => cabeCritica(l[i], v)), q = serve.length ? serve : l.map((t, i) => i), menor = Math.min(...q.map(i => uso[i])); s += String.fromCharCode(65 + B.pick(q.filter(i => uso[i] === menor)));
  });
  w[w[12] && typeof w[12] === 'object' ? 13 : 12] = s;
  const av = c.ct.map(x => x[1]); c.ct.forEach((x, k) => { x[1] = B.clamp(Math.round((x[1] * 0.92 + (nt[k] >= 70 ? 4 : nt[k] >= 50 ? 1 : nt[k] >= 40 ? 0 : nt[k] >= 26 ? -2 : -4)) * 10) / 10, -24, 24); });
  return { nt, av };
};
// ---------- como o mercado te vê ----------
const ROT = { com: ['engraçad{o|a}', 'comédia'], dra: ['de drama', 'drama'], rom: ['par romântico', 'romance'], ter: ['de terror', 'terror'], sus: ['de suspense', 'suspense'], aca: ['de ação', 'ação'], ave: ['de aventura', 'aventura'], pol: ['de policial', 'policial'], sci: ['de ficção', 'ficção científica'], her: ['de capa', 'super-herói'], epo: ['de época', 'época'], ser: ['do sertão', 'sertão'], mus: ['de musical', 'musical'], inf: ['de criança', 'infantil'] };
const marcado = G => { // três dos últimos quatro papéis com nome do mesmo tipo
  const l = cn(G).w.filter(w => w[V_] >= 2 && 'LVS'.includes(w[P_])).slice(-4); if (l.length < 3) return null;
  if (l.filter(w => w[P_] === 'V').length >= 3) return { k: 'V', t: B.g('vilão', 'vilã') };
  const n = {}; for (const w of l) if (w[P_] !== 'V') { const g = hist(w[H_]).g; n[g] = (n[g] || 0) + 1; }
  const g = Object.keys(n).find(k => n[k] >= 3); return g ? { k: g, t: gx(ROT[g][0], G.me.g), g: ROT[g][1] } : null;
};
CN.marcado = marcado;

// ======================================================================
// CONVITES DO ANO
// ======================================================================
const NECES = [6, 26, 44, 61, 75, 87];
// nível em que o mercado te vê hoje: cai um degrau a cada 5 anos parado (igual à regra antiga); a.lvl guarda o recorde
const nivel = G => { const a = G.career.act || (G.cn && G.cn.ab); if (!a || a.lvl < 0) return 0; const idle = a.last ? G.year - a.last : 0; return idle > 5 ? Math.max(Math.min(a.lvl, 2), a.lvl - Math.floor(idle / 5)) : a.lvl; };
const teto = G => { const a = age(), full = SP.agendaFull(G, 'act'), of = G.career.pol && G.career.pol.office; return a < 12 ? 1 : a < 16 ? 2 : full || of ? 2 : 5; };
// pontos no nível atual: subir exige trabalho feito e bem feito
const pontos = (G, n) => cn(G).w.filter(w => w[P_] !== 'D' && w[V_] >= n).reduce((s, w) => s + (w[Q_] < 0 ? 1 : w[Q_] >= 85 ? 4 : w[Q_] >= 68 ? 3 : w[Q_] >= 40 ? 2 : 1), 0);
const PEDE = [3, 4, 6, 7, 8];
const podeSubir = (G, n) => n < 5 && (pontos(G, n) >= PEDE[n]) && (n < 3 || G.fame >= [0, 0, 0, 38, 55][n]);
const PAGA = { n: [500, 0, 130000, 750000, 800000, 800000], s: [500, 0, 90000, 520000, 650000, 700000], f: [500, 0, 60000, 300000, 1000000, 1200000], h: [900, 0, 0, 0, 1300000, 3800000], t: [1500, 4000, 28000, 60000, 80000, 90000], k: [700, 1500, 3000, 5000, 8000, 10000], c: [2500, 20000, 60000, 180000, 300000, 500000], d: [1500, 9000, 22000, 70000, 120000, 200000] };
const MULTP = { L: 1, V: 0.9, S: 0.6, X: 1, K: 1 };
const cacheDe = (o, n) => { const v = hist(o.h).v, seq = (o.n || 1) > 1 ? 1 + Math.min(1.6, (o.n - 1) * 0.28) : 1; let p = (PAGA[v] || PAGA.f)[n] * (n >= 2 ? MULTP[o.p] : 1) * seq; if (o.p === 'X') p = 350; return p; };
const apoioNovo = (G, p, h) => {
  const a = age();
  if (p === 'X') return a < 12 ? 400 + FIGURAI.indexOf(pick('xi', FIGURAI)) : 300 + FIGURA.indexOf(pick('x', FIGURA));
  if (p === 'V') return h.V ? -1 : 500 + VILAO.indexOf(pick('v', VILAO));
  if (a < 12) return 200 + APOIOI.indexOf(pick('si', APOIOI));
  if (a < 18) return 100 + APOIOJ.indexOf(pick('sj', APOIOJ));
  const l = APOIO.filter(x => x[0] === '*' || x[0].split(',').includes(h.g)); return APOIO.indexOf(pick('s' + (l.length > 20 ? h.g : ''), l));
};
// tira do banco uma história que serve
const acha = (G, vs, filtro, p, velha) => { // velha: vale história já oferecida, desde que nunca gravada
  const c = cn(G), a = age(), m = marcado(G), mesa = new Set((c.of && c.of.l || []).map(o => o.h)), fez = new Set(c.w.map(w => w[H_]));
  const idade = h => p !== 'L' || h.v === 'd' || ((!h.mi || a >= h.mi) && (!h.mx || a <= h.mx));
  const cabe = h => vs.includes(h.v) && !mesa.has(h.i) && idade(h) && (a >= 18 || h.fl !== '18' && (h.g !== 'rom' || /j/.test(h.fl)) && !/Três Portas|Casal Procura|Cabaré|Viúv/.test(h.t)) && (filtro ? filtro(h) : a < 18 || !(/i/.test(h.fl) && !'dt'.includes(h.v)) && !(/j/.test(h.fl) && a > 28 && h.v !== 'd'));
  const l0 = HIST.filter(h => cabe(h) && (velha ? !fez.has(h.i) && !feito(c, h.i) : !usado(c, h.i))); let l = l0; if (!l.length) return null;
  if (m && m.k !== 'V' && B.chance(0.5)) { const q = l.filter(h => h.g === m.k); if (q.length) l = q; }
  // espalha os veículos antes de sortear a história
  const v = B.pick([...new Set(l.map(h => h.v))]); l = l.filter(h => h.v === v);
  const h = B.pick(l); marcaUso(c, h.i); return h.i;
};
const novoConvite = (G, n, o = {}) => {
  const a = age(), kid = a < 12, teen = a >= 12 && a < 16, br = !fora(G);
  let vs, p, f = null;
  if (kid) { if (n >= 1 && B.chance(0.72)) { vs = B.chance(0.55) ? ['c'] : ['d']; f = h => /[ij]/.test(h.fl); p = 'L'; } else { vs = br ? ['n', 's', 'f', 't'] : ['s', 'f', 't']; p = n >= 1 && B.chance(0.6) ? 'S' : 'X'; if (vs.includes('t') && B.chance(0.3)) { vs = ['t']; f = h => /i/.test(h.fl); p = 'L'; } } }
  else if (n <= 0) { const k = rnd(1, 10); if (k <= 5) { vs = ['t']; p = 'L'; if (teen) f = h => /j/.test(h.fl) || h.g === 'com'; } else if (k <= 7) { vs = ['k']; p = 'L'; f = teen ? h => h.g === 'com' || h.g === 'dra' : null; } else { vs = br ? ['n', 's', 'f'] : ['s', 'f']; p = 'X'; } }
  else if (n === 1) { vs = B.chance(0.62) ? ['c'] : ['d']; p = vs[0] === 'd' ? (B.chance(0.7) ? 'L' : 'V') : 'L'; if (a < 18) f = h => h.v === 'd' || /j/.test(h.fl) || !/funer|cons|banco|apos|cerv/i.test(h.t); }
  else if (n === 2) { vs = B.chance(0.16) ? ['t'] : br ? ['n', 'n', 's', 'f'] : ['s', 'f']; p = vs[0] === 't' ? 'L' : B.chance(0.3) && a >= 18 ? 'V' : 'S'; }
  else if (n === 3) { vs = br ? (B.chance(0.5) ? ['n'] : ['s', 'f']) : ['s', 'f']; p = B.chance(0.3) ? 'V' : 'L'; }
  else if (n === 4) { vs = B.chance(0.2) ? ['h'] : ['f']; p = vs[0] === 'h' ? 'S' : B.chance(0.26) ? 'V' : 'L'; }
  else { vs = ['h']; p = B.chance(0.26) ? 'V' : 'L'; }
  if (o.vs) vs = o.vs; if (o.p) p = o.p;
  // protagonista menor de idade: só história de jovem ou de criança (filme, série e novela); no apoio, qualquer uma sem par romântico
  if (a < 18 && 'nsfh'.includes(vs[0])) { if (p === 'L') f = h => /j/.test(h.fl); else f = h => h.g !== 'rom'; }
  let h = acha(G, vs, f, p); const alt = br ? ['n', 's', 'f', 'f', 't'] : ['s', 'f', 't'], fim = a >= 18 && n >= 3;
  if (h == null && fim) h = acha(G, alt, f, p); // acabou a pilha deste veículo: o cinema nacional, a TV e o teatro ligam
  if (h == null) h = acha(G, vs, f, p, 1); if (h == null && fim) h = acha(G, alt, f, p, 1);
  if (h == null && a < 18 && p === 'L' && n >= 2) { p = 'S'; h = acha(G, vs, h2 => h2.g !== 'rom', p); if (h == null) h = acha(G, vs, h2 => h2.g !== 'rom', p, 1); }
  if (h == null && n >= 2) { const c = cn(G); c.mt = (c.mt || 0) + 1; h = 'm' + (semVida(G) * 100 + c.mt); if (p === 'X') p = 'S'; }
  if (h == null) return null;
  const hh = hist(h); if (p === 'V' && !hh.V && hh.v === 'k') p = 'L';
  return { h, p, l: n, d: escolheDir(G, hh), x: p === 'L' ? 0 : apoioNovo(G, p, hh), m: Math.round(cacheDe({ h, p }, n) * B.randf(0.75, 1.25)) };
};
const convites = G => {
  const c = cn(G); if (c.of && c.of.y === G.year) return c.of.l;
  c.of = { y: G.year, l: [] }; const l = c.of.l, max = teto(G), n = Math.min(nivel(G), max), sobe = n < max && podeSubir(G, n);
  const poe1 = o => { if (o) l.push(o); };
  // continuações e temporadas vêm primeiro
  const s = continuacao(G); if (s) poe1(s);
  poe1(novoConvite(G, n));
  poe1(novoConvite(G, sobe ? n + 1 : n));
  if (sobe && n + 1 >= 3) l[l.length - 1].up = 1; else if (sobe) l[l.length - 1].up = 1;
  if (l.length < 3 && n >= 2) poe1(novoConvite(G, n >= 4 ? 3 : n, n === 2 ? { vs: ['t', 'd'], p: 'L' } : n === 3 && B.chance(0.4) ? { vs: ['t', 'c'], p: 'L' } : {}));
  else if (l.length < 3) poe1(novoConvite(G, n));
  // quem dirige e gosta de você chama sem teste
  const am = l.filter(o => !o.sq && dRel(G, o.d) >= 22); if (am.length && B.chance(0.7)) B.pick(am).cv = 1;
  // herdeiro de artista: refazer o sucesso da família
  if (c.pai && c.pai.w && c.pai.w.length && age() >= 16 && n >= 2 && !c.rem && B.chance(0.22)) { const w = B.pick(c.pai.w); if (typeof w[0] === 'number' && 'nsf'.includes(hist(w[0]).v) && age() >= (hist(w[0]).mi || 0) && age() <= (hist(w[0]).mx || 99)) { l.unshift({ h: w[0], p: 'L', l: Math.min(max, Math.max(n, 3)), d: escolheDir(G, hist(w[0])), x: 0, m: Math.round(cacheDe({ h: w[0], p: 'L' }, 3)), rm: w[1], cv: 1 }); c.rem = 1; } }
  if (l.length > 4) l.length = 4;
  return l;
};
CN.convites = convites;
// franquia e temporadas: c.fr = [{ h, n, y, f: 1 herói, k: colega, fim: 1 }]
const continuacao = G => {
  const c = cn(G), a = age(), n = Math.min(nivel(G), teto(G)); if (a < 16 || !Array.isArray(c.fr)) return franquiaNova(G, n);
  if (!c.fr.some(x => x.f)) { const nv = franquiaNova(G, n); if (nv) return nv; }
  const vivo = c.fr.filter(f => !f.fim && G.year - f.y <= 3 && G.year - f.y >= (f.f ? 2 : 1)), her = vivo.find(f => f.f);
  const f = her || B.pick(vivo.length ? vivo : [null]);
  if (f && n >= Math.min(f.l, 3)) { const k = f.n + 1; return { h: f.h, p: f.p || 'L', l: Math.min(f.l, teto(G)), d: f.d, x: f.x == null ? 0 : f.x, m: Math.round(cacheDe({ h: f.h, p: f.p || 'L', n: k }, Math.min(f.l, teto(G))) * B.randf(0.9, 1.15)), n: k, sq: 1, cv: 1, fr: f.f, co: f.k >= 0 && coVivo(G, f.k) ? f.k : null, tg: (f.p || 'L') !== 'L' && c.el[f.k] ? c.el[f.k][1] : undefined }; }
  // 14 anos depois, o recomeço: você volta como mentor
  const velho = c.fr.find(x => x.f && !x.rb && x.fim && G.year - x.y >= 14); if (velho && a >= 40 && n >= 2 && B.chance(0.5)) { velho.rb = 1; return { h: velho.h, p: 'S', l: Math.max(3, Math.min(velho.l, teto(G))), d: escolheDir(G, hist(velho.h)), x: 600 + +velho.h.slice(1), m: Math.round(900000 * B.randf(0.8, 1.3)), n: 1, cv: 1, mt: 1, sq: 1 }; }
  return franquiaNova(G, n);
};
const franquiaNova = (G, n) => {
  const c = cn(G); if (n < 3 || age() < 18 || (c.fr || []).some(f => f.f) || !B.chance(0.34)) return null;
  const k = (semVida(G) + (c.fk || 0)) % HEROIS.length; c.fk = (c.fk || 0) + 1;
  return { h: 'h' + k, p: 'L', l: Math.min(4, Math.max(3, n)), d: escolheDir(G, hist('h' + k)), x: 0, m: Math.round(B.randf(700000, 1100000)), n: 1, fr: 1 };
};

// ======================================================================
// TESTE
// ======================================================================
const chanceDe = (G, o) => { // sem contar o jeito de fazer, que você escolhe na hora
  const n = o.l, m = marcado(G), h = hist(o.h); let s = B.skill('atuacao') * 0.47 + G.me.look * 0.3 + G.fame * 0.36 + (B.trait('fotogenico') ? 9 : 0) + dRel(G, o.d) * 0.2;
  if (m) s += (m.k === 'V' ? o.p === 'V' : h.g === m.k) ? 7 : -5;
  if (o.p === 'X') s += 14; if (o.p === 'S') s += 4;
  return s - NECES[n];
};
const chanceTxt = d => d >= 16 ? ['papel quase seu', 'boa'] : d >= 4 ? ['boas chances', 'boa'] : d >= -8 ? ['meio a meio', 'meia'] : d >= -22 ? ['difícil', 'ruim'] : ['só com milagre', 'ruim'];
// quatro jeitos: um que a direção ama, um que ela odeia e dois ao acaso
const opcoesTeste = (G, o) => { const d = DIR[o.d], r = B.shuffle(Object.keys(JEITO).filter(k => k !== d[2] && k !== d[3])).slice(0, 2); return B.shuffle([d[2], d[3]].concat(r)).map(k => ({ k, j: pick('j' + k, JEITO[k]) })); };
const sabe = (G, d, k) => { const m = (cn(G).dr[d] || [0, 0, 0])[1]; return DIR[d][2] === k && m & 1 ? 1 : DIR[d][3] === k && m & 2 ? -1 : 0; };
const dirTx = (t, d, G) => gx(t.split('{D}').join(DIR[d][0]).split('{d}').join(DIR[d][0]), G.me.g, DIR[d][1]);
const cenaTeste = G => { let t = age() < 12 ? pick('ci', CENASJ) : pick('ce', CENAS); while (age() < 18 && /beijo|traição|aniversário/.test(t)) t = pick('ce', CENAS); return gx(t, G.me.g); };
const julgaTeste = (G, o, k) => {
  const g = DIR[o.d][2] === k ? 1 : DIR[o.d][3] === k ? -1 : 0, r = cn(G).dr[o.d] || (cn(G).dr[o.d] = [0, 0, 0]);
  if (g > 0) r[1] |= 1; if (g < 0) r[1] |= 2;
  const s = chanceDe(G, o) + g * 15 + rnd(-14, 14), ok = s >= 0;
  dMexe(G, o.d, g > 0 ? 6 : g < 0 ? -5 : ok ? 2 : -1);
  return { ok, g, s };
};
const reacao = (G, o, r) => dirTx(pick('r' + (r.g < 0 && !r.ok ? 'o' : r.ok ? (r.g > 0 ? 'a' : 'p') : 'n'), r.g < 0 && !r.ok ? REACAO.odiou : r.ok ? (r.g > 0 ? REACAO.amou : REACAO.passou) : REACAO.nao), o.d, G);
const aprendeu = (G, o, r, k) => r.g > 0 ? ` Anotado: ${DIR[o.d][0]} gosta de ${EST[k][1].toLowerCase()}.` : r.g < 0 ? ` Anotado: ${DIR[o.d][0]} não suporta ${EST[k][1].toLowerCase()}.` : '';
const listaH = l => l.map(x => `<li>${x}</li>`).join('');

// ---------- limites do ano (os mesmos de antes) ----------
const trava = (G, o) => {
  const cheio = B.bigFull(); if (cheio) return cheio;
  if (B.used('audition') >= 2) return { t: pick('lim', [`${agente(G)} disse para segurar a onda até o ano que vem.`, 'Dois trabalhos por ano já é muito nome para uma chamada só.', `Sua agenda de cena fechou. ${agente(G)} pôs um cadeado de verdade.`]), icon: '⏳' };
  if (o.l >= 4 && 'fh'.includes(hist(o.h).v) && B.used('bigrole') >= 1) return { t: 'Filme grande, só um por ano: você já está presa a um.'.replace('presa', B.g('preso', 'presa')), icon: '⏳' };
  if (o.l >= 3) { const f = SP.agendaFull(G, 'act'); if (f) return { t: f, icon: '🗓️' }; }
  return null;
};
const tira = (G, o) => { const l = cn(G).of && cn(G).of.l; if (l) { const i = l.indexOf(o); if (i >= 0) l.splice(i, 1); } };
const comeca = G => { const c = cn(G); if (!G.career.act) { G.career.act = c.ab || { lvl: -1, roles: 0, awards: 0 }; delete c.ab; } return G.career.act; };

// grava a obra na filmografia
const LIM = 50;
const enxuga = c => { // a gaveta enche: saem os trabalhinhos mais antigos (a contagem fica)
  const v = w => (w[Q_] < 0 ? 999 : w[Q_]) + w[V_] * 22 + (w[F_] & 3 ? 200 : 0) + (w[F_] & F.cult ? 120 : 0) + (w[P_] === 'L' ? 12 : 0) + (w === c.w[0] ? 500 : 0) + (hist(w[H_]).v === 'c' ? -30 : 0);
  while (c.w.length > LIM) { let k = 0; c.w.forEach((x, i) => { if (v(x) < v(c.w[k])) k = i; }); c.w.splice(k, 1); c.n0 = (c.n0 || 0) + 1; }
};
const novaObra = (G, o) => {
  const c = cn(G); guardaAv(G);
  const h = hist(o.h), w = [o.h, o.p, o.l, G.year, -1, 0, rnd(0, 9999), o.d, h.v === 'c' ? -1 : (o.co != null && o.co >= 0 ? o.co : escolheColega(G, h, o.tg)), (o.fr ? F.fr : 0) | (o.rm ? F.rem : 0) | (o.cv ? F.conv : 0), o.n || 1, o.p === 'L' ? 0 : o.x];
  c.w.push(w); if (typeof o.h === 'number') marcaUso(c, o.h, 'uf'); enxuga(c);
  return w;
};
const totalObras = G => tem(G) ? G.cn.w.length + (G.cn.n0 || 0) : 0;

// ---------- a gravação ----------
const serveDecisao = (G, o, d) => { const v = hist(o.h).v, a = age(); if (d.kid ? a >= 12 || a > (d.mx || 11) : a < 12) return false; if (!(d.v === '*' || d.v.includes(v))) return false; if (!(d.p === '*' || d.p.includes(o.p))) return false; if (a < 18 && ['beijo', 'nudez', 'peso', 'dieta', 'duble', 'cavalo'].includes(d.id)) return false; if (d.id === 'beijo' && !['rom', 'dra', 'com', 'epo'].includes(hist(o.h).g)) return false; return true; };
const troca = (G, o, t) => dirTx(t, o.d, G).split('{c}').join(o.co >= 0 ? coN(G, o.co) : 'o colega').split('{v}').join(B.fmt(B.price(o._v || 900))).replace(/(^|[.!?] )o colega/g, '$1O colega');
const efeito = (G, o, e) => { // aplica os efeitos de uma escolha; devolve a qualidade
  if (e.d) dMexe(G, o.d, e.d); if (e.c && o.co >= 0) coBond(G, o.co, e.c); if (e.h) B.stat('hea', e.h); if (e.f) B.stat('hap', e.f); if (e.fa) B.fame(e.fa); if (e.k) B.skill('atuacao', e.k); if (e.ka) B.stat('karma', e.ka); if (e.m) B.money(B.price(e.m));
  return e.q || 0;
};
const resolve = (G, o, op) => { // [texto, sub, efeitos, resultado, chance, efeitos ruins, resultado ruim]
  const sk = (B.skill('atuacao') - 50) / 250, bom = op[4] == null || B.chance(B.clamp(op[4] + sk, 0.1, 0.95));
  const q = efeito(G, o, bom ? op[2] : op[5]); return { q, t: troca(G, o, bom ? op[3] : op[6]), bom };
};
// as decisões de gravação dão a volta no baralho inteiro antes de repetir
const sorteiaCena = (G, l) => { const c = cn(G), u = c.gv || (c.gv = []); if (!l.length) return null; const idx = d => u.lastIndexOf(GRAVA.indexOf(d)), novos = l.filter(d => idx(d) < 0), d = novos.length ? B.pick(novos) : l.slice().sort((a, b) => idx(a) - idx(b))[0], k = GRAVA.indexOf(d), i = u.indexOf(k); if (i >= 0) u.splice(i, 1); u.push(k); return d; };
const decisoes = (G, o) => { const n = o.p === 'X' || o.l <= 1 || o.sq || 'ckd'.includes(hist(o.h).v) || B.chance(0.45) ? 1 : 2, l = GRAVA.filter(d => serveDecisao(G, o, d)), out = []; for (let i = 0; i < n && l.length; i++) { const d = sorteiaCena(G, l.filter(x => !out.includes(x))); if (d) out.push(d); } return age() >= 18 ? out : out.map(d => { const l = d.o.filter(x => !(x[2] && x[2].m < 0)); return l.length < d.o.length && l.length > 1 ? Object.assign({}, d, { o: l }) : d; }); }; // menor de idade não paga conta de produção
const caro = (G, op) => op[2] && op[2].m && B.G.money < -B.price(op[2].m);

const fecha = (G, o, bonus, linhas) => { // termina a gravação: cachê, perícia, fama e a ficha da obra
  const a = comeca(G), h = hist(o.h), prev = a.lvl, w = novaObra(G, o);
  const base = 25 + B.skill('atuacao') * 0.33 + dRel(G, o.d) * 0.12 + (h.v === 'h' ? 3 : 0) + (o.p === 'X' ? -4 : 0);
  w[Q_] = -1; w[B_] = B.clamp(Math.round(base + bonus + rnd(-13, 13) - (o.fr ? (w[N_] - 1) * 8 : (w[N_] - 1) * 4)), 3, 99); // a nota fica guardada aqui até a estreia
  a.lvl = Math.max(a.lvl, o.l); a.roles++; a.last = G.year; a.lastLvl = o.l; a.exLog = false;
  if (o.l >= 4 && 'fh'.includes(h.v)) B.limit('bigrole', 1);
  const pay = o.l >= 1 ? SP.starEarn(B.price(o.m)) : (B.money(B.price(o.m)), B.price(o.m));
  B.fame(o.l * 1 + (o.l ? 1 : 0)); B.stat('hap', 4);
  if (w[C_] >= 0) { const e = cn(G).el[w[C_]]; if (e) { e[6]++; e[5] = B.clamp(e[5] + 3); } }
  const d = cn(G).dr[o.d]; if (d) d[2]++;
  const MEM = [null, null, null, `${o.p === 'V' ? B.g('Foi o vilão', 'Foi a vilã') + ' de' : 'Protagonizou'} ${VEI[h.v].a}: “${tit(G, w)}”`, 'Virou estrela de cinema', 'Virou estrela de Boboywood'];
  if (o.l > prev && o.l >= 3) B.memory(MEM[o.l], '🎬'); else if (cn(G).w.length === 1 && !(cn(G).n0)) B.memory(`Estreou ${o.p === 'X' ? 'como figurante' : 'como ' + B.g('ator', 'atriz')} em “${tit(G, w)}”`, '🎭');
  // franquia e séries que podem continuar
  const c = cn(G); if (o.sq && !o.mt) { const f = c.fr.find(x => x.h === o.h); if (f) { f.n = o.n; f.y = G.year; if (o.fim) f.fim = 1; } } else if (o.fr || (h.v === 's' && o.p !== 'X' && o.l >= 2)) (c.fr = (c.fr || []).filter(x => x.f || !x.fim)).push({ h: o.h, n: 1, y: G.year, l: o.l, d: o.d, p: o.p, x: o.x, f: o.fr ? 1 : 0, k: w[C_] });
  tira(G, o);
  return { w, pay, subiu: o.l > prev };
};
const ondeEsta = (G, w) => ({ n: 'A novela', s: 'A série', f: 'O filme', h: 'O filme', t: 'A peça', k: 'O curta', c: 'O comercial', d: 'O filme' })[hist(w[H_]).v];
// continuação e nova temporada: o papel já foi apresentado na primeira
const DENOVO = [
  [q => `, de novo no papel de ${q}`, q => `, e ${q} voltou com outro corte de cabelo`, q => `. ${B.cap(q)} ganhou um passado e uma irmã`],
  [q => `. ${B.cap(q)} já tem bordão`, q => `. Agora ${q} tem uma cadeira com o nome bordado`, q => `. Pediram para ${q} chorar mais e andar menos`],
  [q => `. O figurino de ${q} precisou ser refeito`, q => `. ${B.cap(q)} se casou, enviuvou e casou de novo, tudo antes do intervalo`, q => `. Trocaram o cenário inteiro, e ${q} saiu até na foto da equipe`],
  [q => `. Nem os roteiristas lembram de onde ${q} veio`, q => `. ${B.cap(q)} já fez de tudo, inclusive a própria autópsia`, q => `. Você atende quando chamam por ${q} na rua`]
];
const voltaLinha = (G, w) => { const h = hist(w[H_]), n = w[N_] || 1, q = papelTxt(G, w).split(',')[0]; return `gravou ${h.v === 's' ? `a ${n}ª temporada de “${tit(G, w)}”` : `“${tit(G, w)}”, ${VEI[h.v].a}`}${(L => L[(w[S_] || 0) % L.length])(DENOVO[Math.min(n, 5) - 2])(q)}`.replace(/ de o /g, ' do ').replace(/ de a /g, ' da '); };
const papelLinha = (G, w) => { const h = hist(w[H_]); if ((w[N_] || 1) > 1 && 'sfh'.includes(h.v) && w[P_] !== 'X' && w[X_] < 600) return voltaLinha(G, w); if (h.v === 'c') return `gravou o comercial “${tit(G, w)}”`; if (h.v === 't' && w[P_] !== 'X') return `ensaiou “${tit(G, w)}”, uma peça, no papel de ${papelTxt(G, w)}`.replace(' papel de o ', ' papel do ').replace(' papel de a ', ' papel da '); if (h.v === 'd') return `dublou “${tit(G, w)}”, fazendo ${papelTxt(G, w)}`; return w[P_] === 'X' ? `fez figuração em “${tit(G, w)}”, como ${papelTxt(G, w)}` : `gravou “${tit(G, w)}”, ${VEI[h.v].a}, no papel de ${papelTxt(G, w)}`.replace(' papel de o ', ' papel do ').replace(' papel de a ', ' papel da '); };
const poupanca = () => { if (age() >= 18) return ''; const L = B.parents().filter(p => !p.away); return L.length > 1 ? ' Seus pais guardaram a maior parte.' : L.length ? ` ${B.gp(L[0], 'Seu pai', 'Sua mãe')} guardou a maior parte.` : ' A maior parte foi para a poupança.'; };
// criança grava pouco e muitas vezes: o ano inteiro cabe numa linha
const gravaMirim = (G, r) => { const l = papelLinha(G, r.w); return { ano: 'gra', d: { l: [l], v: r.pay }, jun: (a, b) => { const d = { l: a.l.concat(b.l), v: a.v + b.v }, [x, y, ...z] = d.l; return [`Você ${x}. Depois, ${y.split(' ')[0] === x.split(' ')[0] ? y.replace(/^(gravou|dublou|ensaiou|fez figuração) /, '') : y}.${z.length ? ` E ainda ${z.length > 1 ? `mais ${z.length} trabalhos` : z[0]}.` : ''} Cachês do ano: ${B.fmt(d.v)}.`, d]; } }; };
const relato = (G, o, r) => { const t = `Você ${papelLinha(G, r.w)}. Cachê: ${B.fmt(r.pay)}.${cn(G).w.length < 3 ? poupanca() : ''}`, p = r.w[P_] === 'X' ? '' : papelTxt(G, r.w).split(/,| que /)[0].trim(); return B.lgt ? B.lgt(t, age() < 16 ? gravaMirim(G, r) : { k: 'gra', n: tit(G, r.w), v: r.pay, e: hist(r.w[H_]).v, pp: p && p.length < 40 ? (/^o /.test(p) ? 'd' + p : /^a /.test(p) ? 'd' + p : 'de ' + p) : '' }) : t; };
const htmlFim = (G, r, linhas) => `<div class="cn-fim">${imagem(G, r.w, { agora: 1, limpo: 1 })}</div><p class="cn-l">${linhas.map(esc).join('<br>')}</p><p class="cn-d"><b>Cachê: ${esc(B.fmt(r.pay))}</b>${esc(poupanca())}<br>${esc(ondeEsta(G, r.w))} estreia no ano que vem.</p>`;

// sair da franquia: três jeitos de fechar a porta
const SAIDA = [
  ['Morrer em cena', 'o público chora, o estúdio também', 12, ['A sua morte durou nove minutos, com três discursos. No cinema, distribuíram lenço.', 'Você morreu salvando um ônibus escolar vazio. O estúdio pediu para deixar uma mão se mexendo. Você enterrou a mão.']],
  ['Passar a capa para outra pessoa', 'elegante', 7, ['Você entregou a capa na última cena. {c} vestiu do avesso, e ficou no corte final.', 'Você passou a capa. {c} perguntou se lavava à mão.']],
  ['Deixar o final vazar', 'malandragem', 2, ['O roteiro vazou num grupo de condomínio. O estúdio nunca descobriu quem foi, e te mandou uma cesta de Natal pela lealdade.', 'O final apareceu num mural de padaria. Gravaram outro às pressas, sem você. Era o plano.']]
];
const saida = async (G, o) => {
  let r = null; if (!o.fr || (o.n || 1) < 3) return r;
  await UI().modal({ icon: '🦸', title: `É o número ${o.n}`, text: pick('sai', ['O uniforme já tem elástico na cintura e o dublê é seu sobrinho. O contrato deixa você sair neste.', 'O estúdio já tem data para os próximos três. Você tem dor no joelho. Dá para sair agora.', 'Na leitura do roteiro, ninguém lembrou o nome do vilão, nem quem escreveu. O contrato permite que este seja o último.']), plain: true,
    choices: [{ t: 'Continuar na franquia', sub: 'o cachê sobe, o roteiro desce' }].concat(SAIDA.map(s => ({ t: s[0], sub: s[1], fx: () => { o.fim = 1; r = { q: s[2], t: B.pick(s[3]).split('{c}').join(coN(G, o.co)) }; if (s[2] < 5) { B.stat('karma', -3); B.fame(3); } return null; } }))) });
  return r;
};
// fluxo completo de um convite, com as escolhas na tela
const fazTeste = async o => {
  const G = B.G, tv = trava(G, o); if (tv) return tv;
  const h = hist(o.h), D = DIR[o.d];
  if (!o.cv) {
    B.limit('audition', 2); B.bigUse(); B.skill('atuacao', 2);
    const op = opcoesTeste(G, o), cena = cenaTeste(G); let res = null;
    await UI().modal({ icon: '🎭', title: 'O teste', html: `<p class="cn-cena">${esc(cena)}</p><p class="cn-dir"><b>${esc(D[0])}</b> ${esc(D[4].charAt(0).toLowerCase() + D[4].slice(1))}</p>`, plain: true,
      choices: op.map(x => ({ t: x.j[0], sub: [EST[x.k][0] + ' ' + EST[x.k][1], sabe(G, o.d, x.k) > 0 ? `${D[0].split(' ')[0]} gosta` : sabe(G, o.d, x.k) < 0 ? `${D[0].split(' ')[0]} não suporta` : ''].filter(Boolean).join(' · '), cls: sabe(G, o.d, x.k) > 0 ? 'primary' : ' ', fx: () => { res = Object.assign(julgaTeste(G, o, x.k), { k: x.k, j: x.j }); return null; } })) });
    if (!res) return null;
    const frase = `${res.j[1]}. ${reacao(G, o, res)}`;
    if (!res.ok) { tira(G, o); B.stat('hap', -2); return { t: nota(`Teste para “${titO(o)}”: ${frase.charAt(0).toLowerCase() + frase.slice(1)}${aprendeu(G, o, res, res.k)}`, { k: 'tes', n: titO(o) }), icon: '🎭', c: 'bad', title: 'Não foi desta vez' }; }
    await UI().modal({ icon: '✅', title: 'O papel é seu', text: frase + aprendeu(G, o, res, res.k), choices: [{ t: h.v === 't' ? 'Ensaiar' : h.v === 'd' ? 'Dublar' : 'Gravar' }], res: true });
  } else { B.limit('audition', 2); B.bigUse(); }
  o.co = h.v === 'c' ? -1 : (o.co != null ? o.co : escolheColega(G, h, o.p === 'L' ? null : (titO(o), o.tg)));
  let bonus = 0; const linhas = [];
  const sai = await saida(G, o); if (sai) { bonus += sai.q; linhas.push(sai.t); }
  for (const d of decisoes(G, o).slice(0, sai ? 1 : 2)) {
    let r = null; o._v = Math.max(...d.o.map(x => x[2].m ? -x[2].m : 0), 900);
    await UI().modal({ icon: d.i, title: d.t, text: troca(G, o, d.x), plain: true, choices: d.o.map(x => ({ t: gx(troca(G, o, x[0]), G.me.g), sub: x[1] ? troca(G, o, x[1]) : undefined, cls: ' ', cond: () => !caro(G, x), fx: () => { r = resolve(G, o, x); return null; } })) });
    if (r) { bonus += r.q; linhas.push(r.t); }
  }
  delete o._v;
  const r = fecha(G, o, bonus, linhas);
  const romance = await clima(G, o, r);
  if (romance) linhas.push(romance);
  B.log(relato(G, o, r), 'good');
  return { t: '', html: htmlFim(G, r, linhas), icon: '', title: r.subiu && o.l >= 1 ? ['', 'Agora aparece na TV', 'Papel com nome!', 'Protagonista!', 'Estrela de cinema!', 'Boboywood!'][o.l] : tit(G, r.w), c: 'good', confetti: r.subiu && o.l >= 3, nolog: true, keep: true };
};
// tudo no automático (quem não quer escolher, e os testes)
const auto = (o, tx) => {
  const G = B.G, tv = trava(G, o); if (tv) return tv;
  const h = hist(o.h); B.limit('audition', 2); B.bigUse(); B.skill('atuacao', 2);
  if (!o.cv) {
    const op = opcoesTeste(G, o), bom = op.find(x => sabe(G, o.d, x.k) > 0) || B.pick(op.filter(x => sabe(G, o.d, x.k) >= 0)) || op[0], res = julgaTeste(G, o, bom.k);
    if (!res.ok) { tira(G, o); B.stat('hap', -2); const f = `${bom.j[1]}. ${reacao(G, o, res)}`; return { t: nota(`Teste para “${titO(o)}”: ${f.charAt(0).toLowerCase() + f.slice(1)}`, { k: 'tes', n: titO(o) }), icon: '🎭', c: 'bad' }; }
  }
  o.co = h.v === 'c' ? -1 : (o.co != null ? o.co : escolheColega(G, h, o.p === 'L' ? null : (titO(o), o.tg)));
  const ds = decisoes(G, o), linhas = []; let bonus = 0; for (const d of ds) { o._v = 900; const ls = d.o.filter(x => !caro(G, x)); const r = resolve(G, o, B.pick(ls.length ? ls : d.o)); bonus += r.q; linhas.push(r.t); }
  delete o._v; const r = fecha(G, o, bonus, linhas); B.log(relato(G, o, r), 'good');
  return { t: '', html: htmlFim(G, r, linhas), icon: '', title: tit(G, r.w), c: 'good', confetti: r.subiu && o.l >= 3, nolog: true, keep: true };
};
// par romântico da ficção que quer sair dela
const combina = (G, e) => { const o = G.me.orient || 'h'; return o === 'b' || (o === 'g' ? e[1] === G.me.g : e[1] !== G.me.g); };
const clima = async (G, o, r) => {
  const i = r.w[C_], e = i >= 0 && cn(G).el[i]; if (!e || e[7] || age() < 18 || o.p === 'X' || o.l < 2 || G.year - e[2] < 18 || Math.abs((G.year - e[2]) - age()) > 18 || !combina(G, e)) return '';
  const rom = ['rom', 'dra', 'com', 'epo'].includes(hist(o.h).g), par = B.partner(); if (e[5] < (rom ? 55 : 66) || !B.chance(rom ? 0.55 : 0.3)) return '';
  const f = e[0].split(' ')[0];
  if (par) {
    if (cn(G).fof && G.year - cn(G).fof < 6) return ''; cn(G).fof = G.year;
    B.bond(par, -rnd(5, 10)); B.fame(1);
    return pick('fof', [`Uma revista publicou você e ${f} dividindo um guarda-chuva. ${par.first} recortou a foto e pôs na geladeira, sem comentar.`, `Saiu que você e ${f} "não se largam no set". ${par.first} leu em voz alta, com vozes.`, `Um site jurou que o beijo com ${f} não estava no roteiro. ${par.first} pediu para ver o roteiro.`, `Fotografaram você tirando um cílio do rosto de ${f}. ${par.first} passou a semana com cílios no rosto.`]);
  }
  let sim = null;
  await UI().modal({ av: coP(G, i, G.year), title: `${f} esperou você sair`, text: pick('cli', [`Último dia de gravação. ${f} segura duas marmitas e pergunta se você janta com gente que decora fala de amor por profissão.`, `A luz do set já apagou. ${f} diz que ensaiou uma frase bonita para este momento e esqueceu. "Quer sair comigo?" ficou no lugar.`, `${f} devolve o seu casaco, que nunca foi emprestado. Dentro do bolso tem um telefone.`]), plain: true, choices: [
    { t: 'Aceitar o convite', fx: () => { sim = 1; return null; } }, { t: 'Deixar no roteiro', fx: () => { sim = 0; return null; } }] });
  if (!sim) { coBond(G, i, -4); return `${f} disse que entendia, com uma atuação impecável.`; }
  const p = B.newNpc({ rel: 'namorado', g: e[1], first: f, last: e[0].slice(f.length + 1), age: G.year - e[2], av: coAv(e), bond: B.clamp(e[5] + 12, 60, 92), job: e[1] === 'f' ? 'Atriz' : 'Ator' });
  e[7] = p.id; G.flags.cn_par = (G.flags.cn_par || 0) + 1; B.stat('hap', 9); B.memory(`Começou a namorar ${f}, par romântico de “${tit(G, r.w)}”`, '💘', p.id);
  return `Você e ${f} foram jantar. Agora estão namorando fora de cena, sem ninguém para gritar “corta”.`;
};
// SP.audition continua existindo: pega o convite com mais chance e resolve sozinho
SP.audition = () => {
  const G = B.G, cheio = B.bigFull(); if (cheio) return cheio;
  const l = convites(G).filter(o => !trava(G, o)); if (!l.length) return trava(G, { l: 0, h: 0 }) || { t: 'Não sobrou convite este ano. Ano que vem o telefone toca de novo.', icon: '📵' };
  return auto(l.slice().sort((a, b) => (b.cv ? 40 : 0) + chanceDe(G, b) + b.l * 6 - ((a.cv ? 40 : 0) + chanceDe(G, a) + a.l * 6))[0]);
};
CN.auto = auto; CN.fazTeste = fazTeste;

// ======================================================================
// ESTREIA: um ano depois da gravação
// ======================================================================
const veLocal = (G, p) => !!p && p.alive && !p.away && (!B.sys.home || !B.sys.home.perto || (() => { try { return B.sys.home.perto(G, p); } catch (e) { return true; } })());
const mae = G => G.npcs.find(p => p.rel === 'mae' && veLocal(G, p) && p.bond >= 30) || G.npcs.find(p => p.rel === 'pai' && veLocal(G, p) && p.bond >= 30);
const FIGLINHA = [
  '“{T}” estreou. Você aparece aos 41 minutos, atrás de uma samambaia.', '“{T}” estreou. Dá para ver o seu cotovelo em duas cenas, e ele está ótimo.', '“{T}” estreou. Você passa ao fundo da esquerda para a direita e, por erro de continuidade, da esquerda para a direita de novo.',
  '“{T}” estreou. Cortaram a sua cena, mas a sua sombra ficou.', '“{T}” estreou. Seu nome saiu nos créditos com uma letra a menos.', '“{T}” estreou. Você aparece por um segundo e meio. O segundo é bom.', '“{T}” estreou. Na sua cena, a câmera focou em você sem querer e ninguém teve coragem de cortar.', '“{T}” estreou. Você pausou no momento certo e a imagem saiu tremida.'
];
const COMLINHA = [
  '“{T}” foi ao ar 14 vezes por dia. Você passou a ser reconhecid{o|a} no mercado, no corredor do produto.', '“{T}” saiu do ar em uma semana. O produto também.', '“{T}” passa no intervalo de tudo. Suas tias mandam áudio a cada vez.', 'O jingle de “{T}” não sai da cabeça de ninguém. Nem da sua.',
  '“{T}” ganhou uma versão de quinze segundos. Sobrou o seu queixo.', '“{T}” virou figurinha. Você está fazendo joinha para sempre.'
];
const DUBLINHA = [
  '“{T}” estreou com a sua voz. Uma criança no cinema pediu para o boneco ficar quieto.', '“{T}” estreou. Sua mãe reconheceu a voz na primeira respiração.', '“{T}” estreou dublado por você. Agora o atendente do banco pede para você falar mais um pouco.', '“{T}” estreou. A boca do personagem fecha um segundo depois da sua frase, como em toda família.', '“{T}” estreou com a sua voz. O seu gato olhou para a caixa de som e depois para você.'
];
let alvo = null; // a obra que está virando popup agora
const nota = (t, d) => (B.lgt ? B.lgt(t, d) : t); // js/sys/longas.js junta as linhas do ano
const estreia = G => {
  const c = cn(G), l = c.w.filter(w => w[Q_] < 0 && w[Y_] < G.year); if (!l.length) return;
  let melhor = null;
  for (const w of l) {
    const h = hist(w[H_]), q = w[Q_] = B.clamp(w[B_] || 40, 3, 99), n = w[N_] || 1, lead = 'LVD'.includes(w[P_]);
    w[B_] = B.clamp(Math.round(q * 0.62 + Math.min(G.fame, 90) * 0.16 + (n > 1 ? (n > 6 ? 4 : 13) : 0) + rnd(-20, 22) + 6), 2, 99);
    const av = julga(G, w).av, b = w[B_];
    if (w[V_] >= 2 && w[P_] !== 'X') {
      if (b >= 78) { B.fame(lead ? w[V_] : 2); B.followers(Math.round(B.randf(4000, 26000) * w[V_] * w[V_] / 3)); } else if (b >= 58) B.fame(1); else if (b < 22 && lead) B.fame(-2);
      B.stat('hap', q >= 72 ? 5 : q < 25 ? -4 : 1);
    }
    if (w[P_] !== 'D') { dMexe(G, w[D_], q >= 72 ? 5 : q < 25 ? -4 : 0); }
    if (w[P_] === 'D' && w[14]) { const v = B.price(w[14]) * (b >= 82 ? B.randf(2.2, 3.6) : b >= 60 ? B.randf(1.15, 1.8) : b >= 35 ? B.randf(0.5, 1) : B.randf(0.02, 0.3)); B.money(Math.round(v)); w[14] = 0; c.lu = [G.year, Math.round(v)]; }
    if (!c.bo && 'ncs'.includes(h.v) && b >= 78 && 'LVS'.includes(w[P_]) && G.me.age >= 8) { c.bo = 1 + BORDAO.indexOf(B.pick(BORDAO)); c.boy = G.year; }
    // série que ninguém viu não volta; e nenhuma dura para sempre
    const fr = (c.fr || []).find(f => f.h === w[H_] && !f.f); if (fr && (b < 46 || n >= 5 || (n >= 2 && B.chance(0.25)))) fr.fim = 1;
    const pe = w[V_] * 30 + (lead ? 20 : 0) + Math.abs(q - 45) - (h.v === 'c' ? 20 : 0); if (!melhor || pe > melhor.pe) melhor = { w, pe, av };
  }
  const w = melhor.w, h = hist(w[H_]), T = tit(G, w), g = G.me.g;
  // indicação: a melhor obra do ano
  const ind = l.filter(x => x[Q_] >= 74 && x[V_] >= 2 && 'LVSD'.includes(x[P_]) && 'nsfht'.includes(hist(x[H_]).v)).sort((a, b) => b[Q_] - a[Q_])[0], a = G.career.act;
  if (ind && a && a.awardY !== G.year && (c.gl == null || G.year - c.gl >= 2) && !fora(G) && !G.prison && !B.away()) { ind[F_] |= F.ind; if (B.fireEvent(B.EVENTS.find(e => e.id === 'cn_gala'))) comHtml('cn_gala', () => cena(G, ind, 1)); }
  const outra = l.find(x => x !== w && x[P_] !== 'X' && hist(x[H_]).v !== 'c'), mais = outra ? ` Também saiu ${tempN(outra).replace(/^A/, 'a')}“${tit(G, outra)}” (${publico(outra, 1)}).` : '';
  // quem acabou de estrear com nome no cartaz pode ir ver
  const e = (w[P_] === 'L' || w[P_] === 'V' || w[P_] === 'D') && (w[V_] >= 2 || c.w.length <= 2) && h.v !== 'c' && !(w[F_] & F.ind) && (c.esy == null || G.year - c.esy >= 3 || (G.year - c.esy >= 2 && (w[Q_] >= 82 || w[Q_] < 20)));
  alvo = w; const saiu = e && !G.prison && !B.away() && B.fireEvent(B.EVENTS.find(x => x.id === 'cn_estreia')); alvo = null;
  if (saiu) { c.esy = G.year; comHtml('cn_estreia', () => cena(G, w)); return; }
  const lucro = w[P_] === 'D' && c.lu && c.lu[0] === G.year ? ` A sua parte da bilheteria: ${B.fmt(c.lu[1])}.` : '';
  if (w[P_] === 'X') return void B.log(gx(pick('lf', FIGLINHA), g).split('{T}').join(T) + (mae(G) && B.chance(0.4) ? ` ${mae(G).rel === 'mae' ? 'Sua mãe' : 'Seu pai'} viu ${B.pick(['seis', 'nove', 'onze'])} vezes.` : '') + mais);
  const fe = { k: 'est', n: T, p: publico(w, 1) };
  if (h.v === 'c') return void B.log(nota(gx(pick('lc', w[B_] >= 45 ? COMLINHA.filter((x, i) => i !== 1) : COMLINHA.slice(1)), g).split('{T}').join(T) + mais, fe));
  if (h.v === 'd' && B.chance(0.6)) return void B.log(nota(gx(pick('ld', DUBLINHA), g).split('{T}').join(T) + mais, fe));
  const f = fraseCritica(G, w, vezCritica(G));
  B.log(nota(`${tempN(w)}“${T}” estreou: ${publico(w)}. ${f.n}, ${/^(Revista|Coluna)/.test(f.o) ? 'da' : 'do'} ${f.o}: “${f.t}”${mais}${lucro}`, fe), w[Q_] >= 66 ? 'good' : w[Q_] < 26 ? 'bad' : '');
};
const tempN = w => hist(w[H_]).v === 's' && (w[N_] || 1) > 1 ? `A ${w[N_]}ª temporada de ` : '';
// a cada estreia, a vez é de outra pessoa da crítica
const vezCritica = G => { const c = cn(G); c.uk = ((c.uk || 0) + 1) % c.ct.length; return c.uk; };
const comHtml = (id, fn) => { const G = B.G, d = G && G._queue[G._queue.length - 1]; if (d && d.ev === id) { try { d.html = fn() + `<p>${esc(d.text)}</p>`; d.icon = ''; } catch (e) { console.error('cinema popup', e); } } };
const cena = (G, w, menor) => `<div class="cn-fim${menor ? ' cn-me' : ''}">${imagem(G, w, { agora: 1 })}</div>`;
const ultimaEstreia = G => cn(G).w.filter(w => w[Q_] >= 0 && G.year - w[Y_] <= 1 && 'LVD'.includes(w[P_])).sort((a, b) => b[Y_] - a[Y_] || b[V_] - a[V_])[0];
const caraDaNota = n => n >= 82 ? '★★★★★' : n >= 64 ? '★★★★' : n >= 44 ? '★★★' : n >= 26 ? '★★' : '★';
const criticasHtml = (G, w) => `<div class="cn-cr">${cn(G).ct.map((x, k) => { const f = fraseCritica(G, w, k); return `<blockquote><span class="cn-st" aria-label="${pl(caraDaNota(f.nota).length, 'estrela', 'estrelas')}">${caraDaNota(f.nota)}</span>${esc(f.t)}<cite>${esc(f.n)}, ${esc(f.o)}</cite></blockquote>`; }).join('')}</div>`;

const PLATEIA = {
  a: ['A sala riu onde devia e chorou onde devia. Na saída, um homem disse ao telefone: “Vem ver. Não, larga isso e vem”.', 'Bateram palma para a tela, que não ouve. Você ouviu.', 'Ninguém levantou nos créditos. A moça da limpeza sentou.', 'A pessoa ao lado apertou o seu braço no susto e só depois viu de quem era o braço. Gritou mais alto.'],
  m: ['Metade riu. A outra metade perguntou do que a primeira estava rindo.', 'Ninguém foi embora, o que o lanterninha chamou de “noite boa”.', 'A plateia gostou da parte do cachorro. Você não lembrava que tinha cachorro.', 'Um casal terminou no meio e fez as pazes no fim. Você vai contar como mérito.'],
  z: ['Eram cinco pessoas. Três dormiam e uma era você.', 'Um senhor pediu o dinheiro de volta. O bilheteiro pediu junto.', 'No silêncio da grande cena, alguém abriu uma marmita. Depois ofereceu.', 'Saíram todos antes do fim, em fila, pedindo licença. Muito educados.'],
  ba: ['O bar inteiro parou. O garçom ficou com a bandeja no ar até o intervalo.', 'Alguém mandou abaixar a música para ouvir você. Era uma mesa de truco.', 'Na sua cena, o cozinheiro saiu da cozinha com a colher na mão e não voltou mais.', 'Torceram para você como se fosse pênalti. Na sua última fala, gritaram gol.'],
  bm: ['Metade do bar assistia. A outra metade esperava o futebol, e deixou claro.', 'Um homem comentou que “{esse cara|essa mulher} parece alguém”. Você concordou.', 'Discutiram o final com paixão e erraram o nome de todo mundo.', 'Pediram para trocar de canal, votaram, e você ganhou por um.'],
  ea: ['A turma inteira gritou na sua cena. A professora gritou junto e depois pediu silêncio.', 'No recreio refizeram a sua cena quatro vezes. Em todas, você ficou com o papel da porta.', 'Um menino da outra sala pediu autógrafo no gesso. O gesso era da irmã dele.', 'Pararam a aula de matemática para ver. A matemática não reclamou.'],
  em: ['Metade da turma viu. A outra metade queria saber se tinha pipoca.', 'Acharam legal e perguntaram se você conhece alguém famoso.', 'Bateram palma no fim. A professora tinha pedido, mas bateram.', 'Seu melhor amigo dormiu e jurou que era só o olho descansando.'],
  ez: ['A sala ficou em silêncio e alguém perguntou se já era hora do lanche.', 'A diretora disse que o importante é participar. Ela disse isso duas vezes.', 'Chamaram você pelo nome do personagem até sexta. Era um nome ruim.', 'Quatro colegas viram. Dois eram o mesmo, que voltou para buscar o estojo.'],
  bz: ['Trocaram para o leilão de gado na segunda cena. O leilão estava bom.', 'O dono do bar deixou ligado por educação e desligou por pena.', 'Um bêbado explicou a trama para você, e a versão dele era melhor.', 'Assistiram em silêncio. Depois alguém pediu a conta por todos.']
};
const FAM = {
  a: ['{p} viu de pé, atrás do sofá, para não perder a postura. Perdeu no segundo bloco.', '{p} chorou, disse que era a cebola, e não tinha cebola.', '{p} ligou para a cidade inteira no intervalo. A cidade já estava vendo.', '{p} decorou a sua última fala e agora usa para encerrar discussão.'],
  m: ['{p} gostou, mas achou você {magro|magra}.', '{p} perguntou três vezes quem era {o outro|a outra}, e nenhuma vez quem era você. É um bom sinal.', '{p} disse que está “diferente”, com a mão no seu ombro.', '{p} só não gostou da parte em que você sofre. Era tudo.'],
  z: ['{p} disse que a pipoca estava maravilhosa.', '{p} aplaudiu {sozinho|sozinha}, bem alto, até você pedir para parar.', '{p} falou que o importante é ter saúde.', '{p} perguntou se ainda dá tempo de prestar concurso.'],
  v: ['{p} torceu contra você o tempo todo e, no fim, pediu desculpas.', '{p} escondeu a bolsa quando a sua personagem entrou.', '{p} passou uma semana chamando você pelo nome {do vilão|da vilã}.', '{p} disse que nunca te viu tão à vontade. Foi embora pensando nisso.']
};
const quemVe = G => { const l = [B.partner(), mae(G)].concat(B.kids().filter(k => k.age >= 5)).filter(p => p && veLocal(G, p) && p.bond >= 25); return l.length ? B.pick(l) : null; };
B.ev({ id: 'cn_estreia', p: 0, once: false, icon: '🎬', cond: () => false, title: G => { const w = alvo || ultimaEstreia(G); return w && 'nsd'.includes(hist(w[H_]).v) ? 'Estreou!' : 'Noite de estreia'; },
  setup: G => { const w = tem(G) && (alvo || ultimaEstreia(G)); if (!w) return null; const p = quemVe(G); return { s: w[S_], h: w[H_], k: vezCritica(G), pid: p ? p.id : 0 }; },
  text: (G, c) => { const w = achaObra(G, c); if (!w) return ''; const f = fraseCritica(G, w, c.k || 0), lu = cn(G).lu; return `“${tit(G, w)}” saiu: ${publico(w)}.${w[P_] === 'D' && lu && lu[0] === G.year ? ` A sua parte: ${B.fmt(lu[1])}.` : ''} ${f.n} escreveu: “${f.t}”`; },
  choices: [
    { t: 'Ler todas as críticas', fx: (G, c) => { const w = achaObra(G, c); if (!w) return null; B.stat('hap', w[Q_] >= 64 ? 4 : w[Q_] < 30 ? -4 : 0); logEstreia(G, w); return { t: 'crítica', nolog: true, html: criticasHtml(G, w), title: `A crítica de “${tit(G, w)}”`, icon: '🗞️' }; } },
    { t: (G, c) => { const w = achaObra(G, c); return w && 'nsd'.includes(hist(w[H_]).v) && hist(w[H_]).v !== 'd' ? (G.me.age < 18 ? 'Passar na TV da escola, para a turma' : 'Assistir no bar da esquina, de boné') : 'Ir a uma sessão comum, de boné'; }, fx: (G, c) => {
      const w = achaObra(G, c); if (!w) return null; const bar = 'ns'.includes(hist(w[H_]).v), z = w[B_] >= 66 ? 'a' : w[B_] >= 34 ? 'm' : 'z', k = (bar ? (G.me.age < 18 ? 'e' : 'b') : '') + z; logEstreia(G, w); B.stat('hap', z === 'a' ? 7 : z === 'm' ? 2 : -2); if (z !== 'a') B.skill('atuacao', 1);
      return { t: nota(gx(pick('p' + k, PLATEIA[k]), G.me.g), { k: 'noi' }), c: z === 'a' ? 'good' : z === 'z' ? 'bad' : '' }; } },
    { t: (G, c) => { const p = B.npc(c.pid); return p ? `Ver com ${comQuem(p)}` : 'Ver em casa, no escuro'; }, fx: (G, c) => {
      const w = achaObra(G, c); if (!w) return null; const p = B.npc(c.pid); logEstreia(G, w); if (!p) { B.stat('hap', 2); return nota(pick('so', ['Você viu tudo pela fresta dos dedos. A parte do meio dos dedos é muito boa.', 'Você viu com o volume baixo e a boca acompanhando.', 'Você só enxergou os erros. São onze. Ninguém mais no mundo sabe deles.', 'Você dormiu na própria estreia. Estava cansad{o|a} de tanto trabalhar nela.'].map(t => gx(t, G.me.g))), { k: 'noi' }); }
      const z = w[P_] === 'V' ? 'v' : w[Q_] >= 66 ? 'a' : w[Q_] >= 32 ? 'm' : 'z'; B.bond(p, 6); B.stat('hap', 4);
      return { t: nota(gx(pick('f' + z, FAM[z]).replace('{sozinho|sozinha}', p.g === 'f' ? 'sozinha' : 'sozinho').split('{p}').join(B.cap(meuP(p))), G.me.g), { k: 'noi' }), c: 'good' }; } }
  ] });
const meuP = p => { const f = p.g === 'f'; return { mae: 'sua mãe', pai: 'seu pai' }[p.rel] || (['filho', 'enteado'].includes(p.rel) ? (f ? 'sua filha ' : 'seu filho ') + p.first : p.first); };
const comQuem = p => meuP(p);
const achaObra = (G, c) => cn(G).w.find(w => w[S_] === c.s && w[H_] === c.h) || null;
// a estreia que virou popup deixa a sua linha no diário uma vez
const logEstreia = (G, w) => { const c = cn(G); if (c.lg === w[S_]) return; c.lg = w[S_]; B.log(nota(`${tempN(w)}“${tit(G, w)}” estreou: ${publico(w)}.${w[P_] === 'D' && c.lu && c.lu[0] === G.year ? ` A sua parte: ${B.fmt(c.lu[1])}.` : ''}`, { k: 'est', n: tit(G, w), p: publico(w, 1) }), w[Q_] >= 66 ? 'good' : w[Q_] < 26 ? 'bad' : ''); };

// ======================================================================
// BOBO DE OURO
// ======================================================================
const catOuro = (G, w) => w[P_] === 'D' ? 'Melhor Direção' : w[P_] === 'S' ? B.g('Melhor Ator Coadjuvante', 'Melhor Atriz Coadjuvante') : w[P_] === 'V' ? B.g('Melhor Vilão', 'Melhor Vilã') : B.g('Melhor Ator', 'Melhor Atriz');
const ROUPA = [
  ['O clássico: {terno preto|vestido preto}', 'não erra', 0, 'Você foi de {terno preto|vestido preto}, como quem vai ganhar ou enterrar alguém.'],
  ['Emprestar algo de estilista', 'arriscado', 1, null],
  ['A roupa da família, ajustada', 'custa a lavanderia', 2, 'Você foi com {o paletó do avô|o vestido da avó}. Cheirava a naftalina e a sorte.']
];
const ESTIL = [[1, 'O estilista mandou uma peça com ombreiras de um metro. Você entrou de lado e foi a foto da noite.'], [1, 'Vestiram você de lustre. Funcionou, inclusive como lustre.'], [0, 'A roupa tinha uma cauda de quatro metros. Um senador pisou nela e só percebeu no banheiro.'], [0, 'O estilista disse que era “uma crítica à roupa”. Fazia frio dentro da crítica.'], [1, 'Era uma peça feita de cartazes velhos de cinema. Tinha um seu no cotovelo.']];
const DISC = [
  ['Agradecer à família', '', G => { const m = mae(G); if (m) B.bond(m, 10); B.stat('hap', 4); return m ? `Você agradeceu ${m.rel === 'mae' ? 'à sua mãe, que estava' : 'ao seu pai, que estava'} em casa e gritou tão alto que o vizinho aplaudiu a parede.` : 'Você agradeceu a quem não estava mais ali para ver. Até a orquestra esperou.'; }],
  ['Falar por onze minutos', 'a música vai subir', G => { B.fame(3); return pick('g2', ['No quarto minuto subiu a música. No sétimo, você cantou por cima. No décimo primeiro, apagaram a luz e você continuou.', 'Você começou pela infância. Quando chegou no ensino médio, trouxeram uma cadeira. Era para o apresentador.', 'Onze minutos. O prêmio seguinte foi entregue no estacionamento, e a pessoa disse que entendeu.']); }],
  ['Agradecer a quem disse não', '', G => { B.fame(2); B.stat('karma', -2); return pick('g3', ['Você leu a lista de quem já tinha te recusado, em ordem alfabética. Três estavam na primeira fila e aplaudiram sentados.', 'Você agradeceu a cada pessoa que disse “a gente liga”. O telefone tocou no meio. Era uma delas.', 'Você agradeceu ao diretor que te chamou de “rosto de repartição”. Ele estava na mesa nove e pediu a conta.']); }],
  ['Reclamar do preço do pão', 'o país vai comentar', G => { if (B.chance(0.6)) { B.fame(5); return pick('g4', ['Você ergueu o troféu e perguntou quanto estava o pãozinho. No dia seguinte, a pergunta estava no Congresso.', 'Você tirou um pãozinho do bolso e mostrou o preço para a câmera. O pãozinho foi capa de três jornais. Você saiu no canto da foto.', 'Você falou do preço do pão por quarenta segundos. Na manhã seguinte, a padaria da sua rua pediu para conversar.']); } B.fame(1); return 'Você reclamou do preço do pão numa festa com ilha de camarão. O camarão virou o assunto.'; }],
  ['Dizer só “obrigad{o|a}” e sair', '', G => { B.stat('hap', 6); B.fame(2); return pick('g5', ['Foi o discurso mais curto da história do prêmio. A transmissão ficou com quatro minutos sobrando e mostrou o teto.', gx('Você disse “obrigad{o|a}” e saiu pelo lado errado. A cortina mexeu por um bom tempo.', B.G.me.g), 'Uma palavra. A pessoa da legenda chorou de alívio.']); }],
  ['Ler o papel que está no bolso', 'você escreveu ontem', G => { B.stat('hap', 5); B.fame(3); return pick('g6', ['Era a lista do mercado. Você leu até o fim, com emoção. No “detergente” já tinha gente chorando.', 'Era a senha do wi-fi do hotel. Você leu com pausas. Citaram como poesia no jornal do dia seguinte.', 'A sua letra de ontem não era legível hoje. Você improvisou em cima da única palavra que reconheceu: “quórum”.']); }],
  ['Chamar a equipe inteira ao palco', 'são noventa', G => { B.stat('karma', 5); B.fame(2); return pick('g7', ['Subiram noventa e três pessoas. O palco segurou. O moço do café falou por último e foi o mais aplaudido.', 'A equipe subiu e não coube. A fila descia pela escada e terminava num táxi. O taxista também agradeceu.', 'Subiu todo mundo, inclusive uma família que tinha errado de teatro. A avó deles segurou o troféu.']); }],
  ['Dedicar a quem te perseguiu na escola', '', G => { B.fame(3); return pick('g8', ['Você disse nome, sobrenome e apelido. Na mesma noite chegaram onze pedidos de amizade.', 'Você contou a história do estojo no telhado. No dia seguinte, um portador deixou o estojo na sua porta, sem bilhete.', 'Você olhou para a câmera e disse o apelido que te deram na quinta série. Agora ele está gravado no troféu.']); }],
  ['Tropeçar na escada de propósito', 'simpatia', G => { B.fame(4); if (B.chance(0.25)) { B.stat('hea', -5); return 'Você tropeçou de propósito e caiu de verdade. Agradeceu do chão, com o troféu inteiro.'; } return 'Você tropeçou com tanta técnica que a plateia levantou para ajudar e ficou de pé para aplaudir.'; }]
];
const DERROTA = [
  ['Aplaudir sorrindo', 'você treinou para isso', (G, r) => pick('d1', ['O sorriso segurou por nove segundos. O olho direito tremeu no décimo, e o olho direito virou figurinha.', 'Você aplaudiu com tanta elegância que ligaram no dia seguinte com um convite. Atuação do ano, segundo três jornais.', 'Você sorriu até o intervalo. No banheiro, mais quatro pessoas estavam parando de sorrir.', 'Você aplaudiu tanto que a câmera achou que era você quem tinha ganhado e ficou mais um pouco.'])],
  ['Fazer a careta que veio', 'a câmera está em você', (G, r) => { B.fame(4); B.followers(rnd(20000, 120000)); return pick('d2', ['A sua cara de derrota foi vista mais vezes que a premiação. Usam para boleto, para segunda-feira e para resultado de exame.', 'A careta durou meio segundo e foi repetida em câmera lenta por três dias. Dá para ver o momento exato em que a esperança sai.', 'Fizeram uma camiseta da sua careta. Você comprou duas.', 'O apresentador viu a sua cara no telão e perdeu o texto. Foi o melhor momento da noite.']); }],
  ['Levantar antes de ouvir o nome', 'ops', (G, r) => { B.fame(3); B.stat('hap', -3); return `Você já estava no segundo degrau quando disseram “${r}”. Continuou andando, saiu pela coxia e foi parar no estacionamento.`; }],
  ['Abraçar quem ganhou', '', (G, r, i) => { if (i >= 0) coBond(G, i, 14); B.stat('karma', 4); const f = r.split(' ')[0]; return pick('d4', ['Você abraçou {r} por tempo demais. No fim, {f} é que estava consolando você.', 'Você abraçou {r} no corredor. A foto saiu em todo lugar com a legenda “que elegância”. {f} mandou emoldurar e te deu uma cópia.', 'Você chegou a {r} antes da família. Foi um pouco rápido demais, e ficou bonito.', 'Você abraçou {r} e disse “era seu”. {f} respondeu “era seu também”. Ficaram nisso até a música subir.']).split('{r}').join(r).split('{f}').join(f); }]
];
const obraInd = G => cn(G).w.filter(w => (w[F_] & F.ind) && w[Q_] >= 0).sort((a, b) => b[Y_] - a[Y_])[0];
const rivaisOuro = (G, w) => { const c = cn(G), g = w[P_] === 'D' ? null : G.me.g; while (c.el.filter((e, i) => (!g || e[1] === g) && coVivo(G, i)).length < 2 && c.el.length < 14) novoColega(G, g || 'f', B.clamp(age() + rnd(-8, 12), 20, 70)); return c.el.map((e, i) => i).filter(i => (!g || c.el[i][1] === g) && coVivo(G, i)).sort((a, b) => (CZ.semente('g' + G.year + a)()) - (CZ.semente('g' + G.year + b)())).slice(0, 2); };
const GALA = ['O carro chega às oito.', 'O convite pede “traje de noite”, e a festa começa às quatro da tarde.', 'O carro chega às oito e já está te esperando desde as seis.', 'Puseram você na terceira fila, atrás de um penteado.', 'Pediram para você treinar a cara de quem perde. Vão filmar as duas.', 'O discurso está no bolso desde a outra vez. Você só trocou o título.', 'A sua cadeira fica do lado da saída, e ninguém quis explicar por quê.'];
B.ev({ id: 'cn_gala', p: 0, once: false, icon: '🏆', cond: () => false, title: 'Troféu Bobo de Ouro',
  setup: G => { const w = tem(G) && G.career.act && obraInd(G); if (!w || G.year - w[Y_] > 1) return null; cn(G).gl = G.year; const p = B.partner() || mae(G); return { s: w[S_], h: w[H_], r: rivaisOuro(G, w), pid: p ? p.id : 0 }; },
  text: (G, c) => { const w = achaObra(G, c); if (!w) return ''; const l = (c.r || []).map(i => coN(G, i)); const n = G.career.act.awards || 0; return `Você concorre a ${catOuro(G, w)} por “${tit(G, w)}”.${l.length ? ` Do outro lado: ${l.join(' e ')}.` : ''} ${GALA[(G.year + n * 3) % GALA.length]} Com que roupa?`; },
  choices: ROUPA.map((r, k) => ({ t: () => gx(r[0], B.G.me.g), sub: r[1], fx: (G, c) => noite(G, c, k) })).concat([{ t: 'Ver pela TV, de meia', sub: 'e se ganhar?', fx: (G, c) => noite(G, c, 3) }]) });
const noite = async (G, c, k) => {
  await 0; // solta o popup antes de abrir o do envelope
  const w = achaObra(G, c), a = G.career.act; if (!w || !a) return null;
  let ent = '';
  if (k === 0) { ent = gx(ROUPA[0][3], G.me.g); B.fame(1); } else if (k === 1) { const e = B.pick(ESTIL); ent = gx(e[1], G.me.g); B.fame(e[0] ? 4 : 1); if (!e[0]) B.stat('hap', -2); } else if (k === 2) { ent = gx(ROUPA[2][3], G.me.g); B.stat('hap', 3); const p = mae(G); if (p) B.bond(p, 4); } else ent = pick('sofa', ['Você viu tudo no sofá, de meia, com o discurso no bolso do pijama.', 'Você assistiu de casa, com um prato de macarrão e uma dignidade enorme.', 'Você ficou em casa. Na hora da sua categoria, abaixou o volume e ouviu pela parede do vizinho.', 'Você viu deitad{o|a}, de roupão, e mesmo assim passou perfume.', 'Você disse que não ia ver, e viu em pé, com a mão na maçaneta.'].map(t => gx(t, G.me.g)));
  const venceu = B.chance(B.clamp(0.3 + (w[Q_] - 74) * 0.022 + (w[V_] - 2) * 0.02 - a.awards * 0.02, 0.12, 0.85)), cat = catOuro(G, w), T = tit(G, w);
  if (venceu) {
    w[F_] |= F.ouro; a.awards++; a.awardY = G.year; B.fame(6); B.stat('hap', 12); B.memory(`Ganhou o Troféu Bobo de Ouro por “${T}”`, '🏆');
    if (k === 3) return { t: `${ent} Anunciaram o seu nome. ${coN(G, c.r[0])} subiu no seu lugar e ${pick('sofv', ['agradeceu à própria mãe. O troféu chegou pelo correio, com a etiqueta “frágil” e sem a cabeça.', 'disse que você estava com febre. Você estava com sorvete. O troféu veio numa sacola de mercado.', 'leu um discurso que você não escreveu, e era melhor que o seu.', 'segurou o troféu no alto por você. Só devolveu em março.'])}`, title: `${cat}: você!`, icon: '🏆', c: 'good' };
    let t = ''; const op = B.shuffle(DISC.slice()).slice(0, 3);
    await UI().modal({ icon: '', title: `${cat}: ${eu(G)}!`, html: `<div class="cn-trof" aria-hidden="true">🏆</div><p>${esc(ent)} Abriram o envelope e era o seu nome, com a grafia certa. O microfone está na sua mão.</p>`, choices: op.map(d => ({ t: gx(d[0], G.me.g), sub: d[1] || undefined, fx: () => { t = d[2](G); return null; } })) });
    if (B.ui && B.ui.confetti) B.ui.confetti();
    return { t: `Você ganhou o Bobo de Ouro de ${cat} por “${T}”! ${t || 'Você agradeceu a todo mundo, inclusive a quem não estava.'}`, title: 'Bobo de Ouro', icon: '🏆', c: 'good' };
  }
  const i = c.r && c.r.length ? c.r[0] : -1, r = i >= 0 ? coN(G, i) : 'outra pessoa';
  if (k === 3) return { t: `${ent} Ganhou ${r}. ${pick('sofp', ['Ninguém filmou a sua cara, e foi a melhor decisão da noite.', 'Você aplaudiu com o pé, que era o que estava livre.', 'Você desligou, ligou de novo para conferir e desligou de novo.', 'O telefone tocou: era engano. Vocês conversaram vinte minutos.', 'Você disse “merecido” para a geladeira, com muita classe.'])}`, title: `${cat}: ${r}`, icon: '📺' };
  let t = '';
  await UI().modal({ icon: '✉️', title: `${cat}: ${r}`, text: `${ent} Abriram o envelope. Ganhou ${r}, e a câmera está a um palmo do seu rosto. O país inteiro quer ver a sua cara.`, choices: DERROTA.map(d => ({ t: d[0], sub: d[1] || undefined, fx: () => { t = d[2](G, r, i); return null; } })) });
  B.stat('hap', -2);
  return { t: `Você perdeu o Bobo de Ouro para ${r}. ${t || 'Você ficou olhando para o arranjo de mesa.'}`, title: 'Não foi desta vez', icon: '🥈' };
};

// ======================================================================
// A VIDA DEPOIS DA CENA
// ======================================================================
const ultVila = G => tem(G) && cn(G).w.filter(w => w[P_] === 'V' && w[V_] >= 2 && w[Q_] >= 30 && G.year - w[Y_] <= 2 && 'ns'.includes(hist(w[H_]).v)).pop();
const nomeP = (G, w) => { const t = papelTxt(G, w).split(/,| que /)[0]; return t.replace(/^(o|a) /, m => m).trim(); };
B.evCap(B.ev({ id: 'cn_mercado', min: 18, max: 95, p: 0.3, icon: '🥬', dx: 'Reconheceram você no mercado', title: 'Na fila do mercado', cond: G => !fora(G) && !!ultVila(G),
  setup: G => { const w = ultVila(G); return w ? { s: w[S_], h: w[H_], k: rnd(0, 3) } : null; },
  text: (G, c) => { const w = achaObra(G, c), T = w ? tit(G, w) : ''; return [`Uma senhora te reconheceu de “${T}” e está te chamando de coisas que você só ouviu no trânsito. Ela segura um alho-poró.`, `A moça do caixa se recusa a passar as suas compras. “Depois do que você fez em ‘${T}’, nem pão de forma.”`, `No corredor dos biscoitos, uma criança apontou e gritou: “É {ele|ela}, mãe! O {homem|mulher} ruim!”`.replace(/\{([^|]*)\|([^}]*)\}/g, (m, a, b) => B.g(a, b)).replace('O mulher', 'A mulher'), `Um homem te seguiu por três corredores para dizer que o seu personagem de “${T}” acabou com uma família boa. Ele está com os olhos cheios d'água.`][c.k || 0]; },
  choices: [
    { t: 'Explicar que é ficção', fx: () => pick('m1', ['Você explicou que é personagem. A resposta foi: “É, sei. Todo mundo é santo”.', 'Você explicou com calma. Quiseram saber quem escreveu, para ir lá também.', 'Você explicou, mostrou a carteira de trabalho, e mesmo assim te deram o troco em moeda.']) },
    { t: 'Entrar no personagem', sub: 'riso de vilania', fx: () => { if (B.chance(0.65)) { B.fame(3); B.followers(rnd(8000, 60000)); return { t: pick('m2', ['Você riu devagar, comprou um pepino e saiu de costas. O vídeo tem dois milhões de visualizações.', 'Você sussurrou: “Eu ainda não terminei com vocês”. O mercado inteiro aplaudiu, menos os frios.', 'Você furou a fila do caixa rápido com onze itens. Atuação completa.']), c: 'good' }; } B.stat('hap', -2); return { t: 'Você riu alto e levou uma alface na testa. Estava boa a alface.', c: 'bad' }; } },
    { t: 'Pedir desculpas pelo personagem', fx: () => { B.stat('karma', 3); B.stat('hap', 3); return { t: pick('m3', ['Você pediu desculpas. Ganhou um abraço, um conselho e uma receita de bolo de fubá.', 'Você pediu desculpas em nome do personagem. “Diga que eu perdoo, mas não esqueço.”', 'Aceitaram, com uma condição: que você devolva a fazenda, o colar e o marido da outra.']), c: 'good' }; } }
  ] }), { cd: 6, max: 3 });

// o reencontro: a novela volta quando você já é outra pessoa
const obraVelha = G => tem(G) && cn(G).w.filter(w => 'LV'.includes(w[P_]) && w[V_] >= 2 && w[Q_] >= 0 && G.year - w[Y_] >= 30 && 'nsfh'.includes(hist(w[H_]).v)).sort((a, b) => (b[V_] * 10 + b[Q_] / 4) - (a[V_] * 10 + a[Q_] / 4))[0];
const netinho = G => { const l = G.npcs.filter(p => p.alive && !p.away && ['neto', 'bisneto'].includes(p.rel) && p.age >= 4 && p.age <= 17 && veLocal(G, p)); return l.length ? B.pick(l) : null; };
B.ev({ id: 'cn_reprise', min: 70, max: 105, p: 0.34, icon: '📺', dx: 'O seu filme na reprise da tarde', title: 'Reprise da tarde', cond: G => !!obraVelha(G) && !B.away(),
  setup: G => { const w = obraVelha(G), n = netinho(G); if (!w) return null; if (!n && age() < 80) return null; return { s: w[S_], h: w[H_], pid: n ? n.id : 0 }; },
  text: (G, c) => { const w = achaObra(G, c), n = B.npc(c.pid); if (!w) return ''; const v = B.g('Vô', 'Vó');
    return n ? `Reprisaram “${tit(G, w)}”, de ${w[Y_]}. ${n.first}, ${B.anos(n.age)}, parou na frente da TV: “${v}, ${B.g('esse moço é bonito', 'essa moça é bonita')}. Quem é?”` : `Reprisaram “${tit(G, w)}”, de ${w[Y_]}. ${B.g('O rapaz', 'A moça')} da farmácia, que veio entregar o remédio, parou na porta: “${B.g('Seu', 'Dona')} ${G.me.first}, ${B.g('esse moço lembra o senhor', 'essa moça lembra a senhora')}”.`; },
  choices: [
    { t: 'Dizer que é você', fx: (G, c) => { const n = B.npc(c.pid); if (!n) { B.stat('hap', 4); return pick('rp0', ['“Ah, claro”, respondeu, com a voz que se usa para criança. Deixou o remédio e o troco certo.', 'Riu, pediu uma foto e, na legenda, escreveu “imaginação não envelhece”.']); } B.bond(n, 4); B.stat('hap', 3); return pick('rp1', [`${n.first} olhou para a tela, olhou para você e pediu um documento.`, `${n.first} riu até soluçar. Depois ficou quiet${B.gp(n, 'o', 'a')} e perguntou: “E cadê o cabelo?”.`, `“Aham”, disse ${n.first}, e aumentou o volume para ouvir a atriz de verdade.`.replace('a atriz', B.g('o ator', 'a atriz')), `${n.first} chamou os primos: “Venham ver, ${B.g('o vô', 'a vó')} está inventando de novo”.`]); } },
    { t: 'Dizer a fala junto com a TV', sub: 'você ainda lembra', fx: (G, c) => { const n = B.npc(c.pid), w = achaObra(G, c); B.stat('hap', 12); if (!n) { return { t: 'Você disse a fala junto com a tela, na mesma pausa e no mesmo suspiro. O remédio ficou esquecido no balcão, e a entrega seguinte atrasou uma hora.', c: 'good' }; } B.bond(n, 16); B.memory(`${n.first} descobriu quem era você em “${w ? tit(G, w) : 'uma novela antiga'}”`, '📺', n.id); return { t: `Você disse a fala junto com a tela, com a mesma pausa e o mesmo suspiro. ${n.first} foi virando a cabeça devagar. No dia seguinte levou você para a escola, na aula de “traga algo antigo”.`, c: 'good' }; } },
    { t: 'Dizer que não faz ideia', fx: (G, c) => { const n = B.npc(c.pid); B.stat('hap', 1); if (n) B.bond(n, 2); return n ? pick('rp3', [`“Parece com você”, disse ${n.first}. “Só que famos${B.g('o', 'a')}.”`, `${n.first} disse que ia ser assim quando crescesse. Você mudou de canal, e voltou.`, `“Devia ser rica”, disse ${n.first}. Você lembrou do cachê e concordou.`.replace('rica', B.g('rico', 'rica'))]) : 'Fechou a porta comentando que hoje em dia não fazem mais gente assim. Você assistiu até o fim.'; } }
  ] });

B.ev({ id: 'cn_homenagem', min: 64, max: 104, p: 0.3, icon: '🏆', dx: 'A homenagem pela carreira', title: 'Pelo conjunto da obra', cond: G => tem(G) && totalObras(G) >= 18 && cn(G).w.some(w => w[V_] >= 3) && !fora(G) && !B.away() && !!(G.career.act || cn(G).ab),
  text: G => `O Bobo de Ouro quer te homenagear pelo conjunto da obra. São ${totalObras(G)} trabalhos e um vídeo de seis minutos. Você já viu esse tipo de vídeo: costuma ser de quem morreu.`,
  choices: [
    { t: 'Ir e contar tudo', sub: 'nomes, datas, camarins', fx: G => { honra(G); B.fame(6); return { t: 'Você contou tudo, com nomes. Quatro pessoas saíram antes do fim e a homenagem bateu recorde de audiência. No troféu, seu nome veio com uma letra a menos.', c: 'good' }; } },
    { t: 'Ir, chorar e agradecer', fx: G => { honra(G); B.stat('hap', 12); return { t: 'No vídeo aparece até o seu cotovelo na figuração. A plateia ficou de pé tanto tempo que alguém trouxe cadeira para quem estava aplaudindo.', c: 'good' }; } },
    { t: 'Mandar um dublê', fx: G => { honra(G); B.fame(3); return { t: 'O dublê agradeceu melhor do que você faria. Metade do público jura que era você. A outra metade não perguntou.', c: 'good' }; } }
  ] });
const honra = G => { const a = G.career.act || cn(G).ab; if (a) a.awards = (a.awards || 0) + 1; B.memory('Recebeu o Bobo de Ouro pelo conjunto da obra', '🏆'); };

B.evCap(B.ev({ id: 'cn_volta', min: 26, max: 88, p: 0.12, icon: '☎️', dx: 'O papel escrito para você', title: 'Um papel para você', cond: G => { const a = G.career.act || (G.cn && G.cn.ab); return !!a && a.lvl >= 2 && a.last != null && G.year - a.last >= 4 && G.year - a.last <= 25 && !SP.agendaFull(G, 'act') && !(G.career.pol && G.career.pol.office) && !B.away() && !G.prison && !fora(G); },
  setup: G => { const c = cn(G), l = Object.keys(c.dr).map(Number).filter(i => DIR[i] && !DIR[i][5]).sort((x, y) => dRel(G, y) - dRel(G, x)); return { d: l.length ? l[0] : semVida(G) % 14 }; },
  text: (G, c) => `${DIR[c.d][0]} ligou no jantar: “Escrevi um papel pensando em você. Bom, em você há dez anos. Mas a gente resolve com a luz.”`,
  choices: [
    { t: 'Pedir o roteiro', fx: (G, c) => { const n = Math.min(teto(G), Math.max(2, nivel(G))), l = convites(G), o = novoConvite(G, n); if (!o) return 'O roteiro não chegou. Dizem que o motoboy começou a ler.'; o.d = c.d; o.cv = 1; if (hist(o.h).v === 'h') o.d = c.d; l.unshift(o); if (l.length > 4) l.length = 4; return { t: `O roteiro de “${gx(hist(o.h).t, o.p === 'L' ? G.me.g : 'm')}” chegou com uma mancha de café na sua melhor fala. Está em Carreira, Atuação: o papel é seu, sem teste.`, c: 'good' }; } },
    { t: 'Agradecer e recusar', fx: (G, c) => { dMexe(G, c.d, -2); return pick('vn', [`${DIR[c.d][0]} disse que entendia. Ouviu-se um lápis quebrando.`, 'Você desligou, olhou para o arroz e fez uma pausa dramática que ninguém pediu.', `${DIR[c.d][0]} deu o papel para um manequim. Dizem que está bem.`]); } }
  ] }), { cd: 8, max: 3 });

// aluno que deu certo, filme ruim que virou cult, franquia que seguiu sem você: notícias raras
B.evCap(B.ev({ id: 'cn_cult', min: 30, max: 105, p: 0.16, cond: G => !!flopCult(G),
  fx: G => { const w = flopCult(G); if (!w) return null; const antes = publico(w, 1); w[F_] |= F.cult; B.fame(4); B.stat('hap', 5); B.memory(`“${tit(G, w)}” virou cult`, '🌙');
    return { t: pick('cult', [`“${tit(G, w)}”, aquele fracasso de ${w[Y_]} (${antes}), virou cult. Passa à meia-noite, com gente fantasiada de você.`, `Descobriram “${tit(G, w)}”, de ${w[Y_]}. Os jovens decoraram as falas e chamam de obra-prima. Na época, você pediu desculpas em público.`, `Uma sala de Curitiba exibe “${tit(G, w)}” toda sexta há um ano. A plateia joga pão na tela na sua cena, com carinho.`]), c: 'good' }; } }), { cd: 12, max: 2 });
const flopCult = G => tem(G) && cn(G).w.find(w => w[Q_] >= 0 && w[Q_] < 27 && !(w[F_] & F.cult) && 'LV'.includes(w[P_]) && w[V_] >= 2 && 'fhs'.includes(hist(w[H_]).v) && G.year - w[Y_] >= 12);
B.evCap(B.ev({ id: 'cn_aluno', min: 46, max: 105, p: 0.22, cond: G => !!(G.cn && Array.isArray(G.cn.al) && G.cn.al.some(a => G.year - a[2] >= 5)),
  fx: G => { const c = cn(G), i = c.al.findIndex(a => G.year - a[2] >= 5), a = c.al.splice(i, 1)[0], f = a[1] === 'f'; B.stat('hap', 8); B.stat('karma', 2);
    return { t: pick('alu', [`${a[0]}, que foi ${f ? 'sua aluna' : 'seu aluno'} de atuação, ganhou o Bobo de Ouro e agradeceu a você. Errou o seu nome, mas a emoção estava certa.`, `${a[0]}, ${f ? 'aluna' : 'aluno'} da sua turma de ${a[2]}, está na novela das nove. Chora com o mesmo olho que você ensinou.`, `${a[0]} mandou flores no Dia do Professor. No cartão: “Aquele não que você me deu foi o melhor da minha vida”.`, `${a[0]} deu uma entrevista e contou que aprendeu tudo com você: a pausa, o olhar e a fuga do camarim.`]), c: 'good' }; } }), { cd: 5, max: 4 });

// uma linha de cor por ano, no máximo, e só para quem tem filmografia
const CORES = G => {
  const c = cn(G), a = G.career.act || c.ab || {}, vis = c.w.filter(w => w[Q_] >= 0 && w[V_] >= 1 && 'LVS'.includes(w[P_])), L = []; if (!vis.length) return L;
  const w = B.pick(vis.slice(-10)), T = tit(G, w), h = hist(w[H_]), fam = G.fame >= 25;
  if (c.bo) L.push(() => pick('cb', [`Na padaria gritaram “${BORDAO[c.bo - 1]}” e ficaram esperando. Você devolveu com a entonação certa e ganhou um sonho.`, `Fizeram camiseta com “${BORDAO[c.bo - 1]}”. Você comprou uma. Não te deram desconto.`, `Um papagaio em Goiás aprendeu “${BORDAO[c.bo - 1]}”. Dizem que tem mais verdade que o original.`, `No velório de um desconhecido, alguém disse “${BORDAO[c.bo - 1]}”. A família agradeceu.`]));
  if ('nsf'.includes(h.v)) L.push(() => pick('ct', [`Passou “${T}” no ônibus de viagem. Só o motorista assistiu.`, `No dentista, a TV mostrava “${T}”. A anestesia pegou bem na sua melhor cena.`, `Acharam “${T}” numa caixa de DVDs a um real. Levaram a caixa.`, `“${T}” passou de madrugada. Você acordou com a própria voz.`, `Uma professora usou “${T}” numa aula sobre erros históricos. A turma prestou atenção.`]));
  if (fam && w[P_] !== 'S') L.push(() => pick('cf', [`No bloco de carnaval havia seis pessoas fantasiadas do seu personagem de “${T}”. Uma fazia melhor.`, `Pediram um autógrafo do seu personagem de “${T}”. Você assinou com a letra dele.`, `Uma pessoa jurou que você era de outro filme. Você deu o autógrafo do outro filme.`, `Batizaram um cachorro com o nome do seu personagem de “${T}”. Já fugiu duas vezes.`]));
  const vv = c.el.map((e, i) => i).filter(i => c.el[i][6] >= 2 && coVivo(G, i) && !c.el[i][7]); if (vv.length) { const i = B.pick(vv), e = c.el[i], f = e[0].split(' ')[0]; L.push(() => e[5] >= 60 ? pick('cg', [`${e[0]} contou numa entrevista que aprendeu a decorar com você: na parede, na mão e no colega.`, `${f} apareceu na sua porta com um bolo e um roteiro velho. Vocês fizeram a cena toda na cozinha.`, `${f} mandou uma foto do set com a legenda “saudade do catering”.`]) : pick('ch', [`${e[0]} disse numa entrevista que nunca teve problema com você. Repetiu quatro vezes.`, `${f} e você se cruzaram num restaurante e fingiram, os dois, muito bem.`, `${e[0]} publicou uma foto do elenco com um corte bem onde você estava.`])); }
  if (a.last && G.year - a.last >= 6 && fam) L.push(() => pick('cv', ['Um site fez a lista “Por onde andam?”. Você estava em casa.', 'Um programa de auditório convidou você para uma prova com torta. A torta venceu.', `Alguém escreveu que você tinha morrido. Você corrigiu nos comentários e pediram provas.`]));
  return L;
};

// ======================================================================
// TELAS
// ======================================================================
B.css(`
.cz-img{display:block;width:100%;height:auto;aspect-ratio:2/3;border-radius:3px;background:#ddd}
.cn-let{position:relative;border-radius:18px;padding:17px;margin-bottom:12px;color:#fff;background:radial-gradient(circle,#ffd968 0 2.6px,#0000 3.2px) 3px 3px/15px 15px round no-repeat,radial-gradient(circle,#ffd968 0 2.6px,#0000 3.2px) 3px calc(100% - 3px)/15px 15px round no-repeat,radial-gradient(circle,#ffd968 0 2.6px,#0000 3.2px) 3px 3px/15px 15px no-repeat round,radial-gradient(circle,#ffd968 0 2.6px,#0000 3.2px) calc(100% - 3px) 3px/15px 15px no-repeat round,linear-gradient(#a3182c,#7c0f22)}
.cn-board{background:#fffbea;color:#1c1824;border-radius:6px;padding:9px 12px 10px;text-align:center;box-shadow:inset 0 0 0 2px #d9cfae,inset 0 2px 8px rgba(90,60,10,.25)}
.cn-board small{display:block;font-weight:800;font-size:11px;letter-spacing:.12em;color:#7c0f22}
.cn-board b{display:block;font-weight:900;font-size:18px;line-height:1.18;text-transform:uppercase;letter-spacing:.045em;margin-top:3px;text-wrap:balance;overflow-wrap:anywhere}
.cn-eu{display:flex;gap:12px;align-items:center;margin-top:12px}
.cn-eu .cn-av{width:58px;height:58px;flex:none;border-radius:50%;overflow:hidden;background:#ffd968;box-shadow:0 0 0 3px #fff}
.cn-av svg{display:block;width:100%;height:100%}
.cn-eu h4{margin:0;font-size:17px;line-height:1.2;color:#fff}.cn-eu p{margin:3px 0 0;font-size:13.5px;line-height:1.35;color:#ffe3dc}
.cn-wall{margin:0 0 12px;padding:14px 12px 16px;border-radius:14px;box-shadow:inset 0 0 40px rgba(50,15,5,.35);background-color:#b9674b;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='32'%3E%3Cpath d='M0 0h48v32H0z' fill='%23c07355'/%3E%3Cpath d='M0 0h23v14H0zM25 0h23v14H25zM0 16h11v14H0zM13 16h23v14H13zM38 16h10v14H38z' fill='%23b05f43'/%3E%3Cpath d='M25 0h23v14H25zM0 16h11v14H0z' fill='%23a95a3f'/%3E%3C/svg%3E");background-size:48px 32px;background-position:0 0}
.cn-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px 11px}
.cn-grid.q2{grid-template-columns:repeat(2,1fr);gap:18px 16px}
.cn-po{display:block;width:100%;padding:0;border:0;background:none;transform:rotate(var(--r,0deg));filter:drop-shadow(0 3px 4px rgba(40,10,0,.45));cursor:pointer;position:relative}
.cn-po:active{transform:rotate(0deg) scale(.97)}
.cn-po:focus-visible{outline:3px solid #ffd968;outline-offset:3px}
.cn-po::before{content:"";position:absolute;z-index:1;top:-6px;left:50%;width:26px;height:11px;margin-left:-13px;background:rgba(255,246,205,.82);transform:rotate(-3deg);box-shadow:0 1px 1px rgba(0,0,0,.15)}
.cn-ph{margin:0 0 12px;text-align:center;color:#fff;font-weight:900;font-size:15px;text-shadow:0 1px 3px rgba(60,20,5,.8)}
.cn-vaz{text-align:center;color:#fff;font-weight:700;padding:26px 14px;text-shadow:0 1px 3px rgba(60,20,5,.8);line-height:1.45}
.cn-big{width:min(78%,300px);margin:4px auto 14px;filter:drop-shadow(0 8px 14px rgba(20,10,30,.35))}
.cn-fim{width:min(66%,216px);margin:2px auto 10px;filter:drop-shadow(0 5px 9px rgba(20,10,30,.32))}
.cn-fim.cn-me{width:min(46%,150px)}
.cn-tv{width:min(88%,250px);box-sizing:border-box;margin:4px auto 14px;padding:11px 46px 11px 11px;position:relative;border-radius:14px;background:linear-gradient(#7a5033,#54341f);box-shadow:inset 0 0 0 2px #3d2414,0 6px 12px rgba(20,10,30,.28)}
.cn-tv>div{position:relative;aspect-ratio:4/3;overflow:hidden;border-radius:16px;background:#111;box-shadow:0 0 0 3px #2a1a10}
.cn-tv img,.cn-tv svg{display:block;width:100%;height:auto;transform:translateY(-15%);filter:saturate(.72) contrast(1.06) brightness(1.05)}
.cn-tv>div::after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 30% 18%,rgba(255,255,255,.28),transparent 46%),repeating-linear-gradient(rgba(0,0,0,.16) 0 1px,transparent 1px 3px)}
.cn-tv::after{content:"";position:absolute;right:11px;top:16px;bottom:14px;width:24px;background:radial-gradient(circle at 50% 12px,#d9c08c 0 8px,#2a1a10 8.5px 10px,transparent 10.5px),radial-gradient(circle at 50% 40px,#d9c08c 0 8px,#2a1a10 8.5px 10px,transparent 10.5px),repeating-linear-gradient(#2a1a10 0 3px,transparent 3px 7px) 50% 100%/22px 42% no-repeat}
.cn-l{font-size:15px;line-height:1.45;margin:0 0 8px}.cn-d{font-size:14px;line-height:1.45;color:var(--tx2);margin:0}.cn-d b{color:var(--tx)}
.cn-rot{background:#fffdf4;color:#26222c;border-radius:4px;padding:18px 18px 16px 38px;margin-bottom:12px;position:relative;box-shadow:0 1px 0 #e4dcc0,0 6px 14px rgba(40,30,10,.13);font-family:"Courier New",ui-monospace,monospace;font-size:14.5px;line-height:1.45;border:1px solid #ece4c8}
.cn-rot::before{content:"";position:absolute;left:12px;top:26px;bottom:26px;width:12px;background:radial-gradient(circle,#cfc7ad 0 5px,#0000 5.6px) 0 0/12px 33% repeat-y}
.cn-rot h4{font-family:inherit;margin:0 0 2px;font-size:18px;line-height:1.2;text-align:center;text-transform:uppercase;text-wrap:balance}
.cn-rot .g{margin:0 0 10px;text-align:center;font-size:13px;color:#6b6257}
.cn-rot p{margin:0 0 9px}.cn-rot p:last-child{margin:0}.cn-rot b{font-size:12.5px;letter-spacing:.04em;color:#7c0f22;display:block}
.cn-ch{display:inline-block;border-radius:99px;padding:5px 12px;font-weight:800;font-size:14px}
.cn-ch.boa{background:#d8f5e5;color:#08583f}.cn-ch.meia{background:#fff0c4;color:#6b4700}.cn-ch.ruim{background:#ffdfdb;color:#97190f}
.cn-cha{margin:0 0 12px;text-align:center}
.cn-cena{font-family:"Courier New",ui-monospace,monospace;background:#fffdf4;color:#26222c;border:1px solid #ece4c8;border-radius:6px;padding:11px 13px;margin:0 0 9px;line-height:1.42;text-align:left}
.cn-dir{margin:0;font-size:14.5px;line-height:1.4}
.cn-cr{text-align:left}.cn-cr blockquote{margin:0 0 9px;padding:10px 13px;background:var(--bg2);border-radius:12px;font-size:15px;line-height:1.4;color:var(--tx)}
.cn-cr cite{display:block;font-style:normal;font-weight:700;font-size:13px;color:var(--tx2);margin-top:4px}
.cn-st{display:block;color:#a86a00;letter-spacing:.08em;font-size:15px;line-height:1.1;margin-bottom:3px}
.cn-fa{margin:0 0 12px;text-align:center;font-size:15px;line-height:1.45}.cn-fa b{font-size:17px}
.cn-trof{font-size:62px;line-height:1.1;text-align:center}
.cn-dt{margin:14px 0;padding:14px 12px 16px;border-radius:16px}
.cn-bt{display:block;width:100%;margin-top:14px;padding:12px;border:0;border-radius:12px;background:#fff8dc;color:#5a1020;font-weight:900;font-size:15px;cursor:pointer}
.cn-bt:disabled{opacity:.6}
`);
const FUNDO = { com: '#fff0b8', dra: '#dfe6ff', rom: '#ffdbe6', aca: '#ffd9c7', ave: '#d5f3dd', ter: '#e2d8ee', sus: '#dcdfe8', pol: '#d6e4f0', sci: '#d3ecff', her: '#ffd6d6', epo: '#f1e3cb', ser: '#ffe1b8', mus: '#f3d9ff', inf: '#d6f7f4' };
const gira = i => ((i * 37) % 7 - 3) * 0.55;
const botao = (G, w, i, r) => `<button type="button" class="cn-po" data-w="${i}" style="--r:${gira(r == null ? i : r)}deg" aria-label="${esc(altCartaz(G, w))}. Ver de perto">${imagem(G, w)}</button>`;
const ligar = (el, fn) => el.querySelectorAll('[data-w]').forEach(b => { b.onclick = () => { B.sfx && B.sfx('tap'); fn(+b.dataset.w); }; });
const valor = w => (w[Q_] < 0 ? 40 : Math.abs(w[Q_] - 40) * 0.6 + w[Q_] * 0.4) + w[V_] * 14 + (w[F_] & F.ouro ? 60 : 0) + (w[F_] & F.cult ? 30 : 0) + ('LVD'.includes(w[P_]) ? 18 : 0) + (hist(w[H_]).v === 'c' ? -14 : 0);
const melhores = (G, n) => cn(G).w.slice().sort((a, b) => valor(b) - valor(a)).slice(0, n);
const resumo = G => { const c = cn(G), l = c.w, n = totalObras(G), o = l.filter(w => w[F_] & F.ouro).length, v = l.filter(w => w[P_] === 'V').length; return { n, o, v }; };

SP.viewAct = () => {
  const G = B.G, c = cn(G), a = G.career.act, i = age(), it = [], m = marcado(G), R = resumo(G), preso = !!G.prison, longe = B.away();
  const ult = c.w[c.w.length - 1], cart = ult ? tit(G, ult) : 'Procura-se elenco', quando = !ult ? 'em cartaz' : ult[Q_] < 0 ? 'estreia no ano que vem' : G.year - ult[Y_] <= 1 ? 'em cartaz' : `último cartaz, ${ult[Y_]}`;
  const top = `<div class="cn-let"><div class="cn-board"><small>${esc(quando.toUpperCase())}</small><b>${esc(cart)}</b></div><div class="cn-eu"><div class="cn-av">${B.avatar(G.me)}</div><div><h4>${esc(a && a.lvl >= 0 ? SP.actN(a.lvl) : R.n ? B.g('Ator parado', 'Atriz parada') : B.g('Aspirante a ator', 'Aspirante a atriz'))}</h4><p>${esc(a && a.lvl >= 0 ? `${pl(Math.max(a.roles, R.n), 'trabalho', 'trabalhos')}${a.awards ? ` · 🏆 ${a.awards}` : ''}` : R.n ? pl(R.n, 'trabalho', 'trabalhos') : 'O telefone ainda não tocou')} · Atuação ${B.skill('atuacao')}</p>${m ? `<p>O mercado só te vê como ${esc(m.k === 'V' ? m.t : 'gente ' + ROT[m.k][0].replace(/\{.*\}/, 'a').replace('par romântico', 'de romance'))}.</p>` : ''}</div></div></div>`;
  if (preso) it.push({ note: 'O juiz não liberou as gravações. Os convites voltam quando você sair.' });
  else if (longe) it.push({ note: 'Você está longe demais para um teste de elenco. A ligação cai no meio do “próximo”.' });
  else {
    const l = convites(G), us = B.used('audition'), cheio = B.bigFull();
    it.push({ h: `Convites de ${G.year}`, r: us >= 2 ? 'agenda fechada' : `${us} de 2 este ano` });
    for (const o of l) it.push(linhaConvite(G, o));
    if (!l.length) it.push({ empty: us ? 'Você já respondeu a todos os convites deste ano.' : 'Nenhum convite este ano.' });
    else if (us >= 2 || cheio) it.push({ note: us >= 2 ? 'Dois trabalhos por ano é o limite. Os outros roteiros ficam na gaveta.' : 'O seu ano já está cheio de compromissos. Ano que vem o telefone toca de novo.' });
    if (i < 16) it.push({ note: i < 12 ? B.osPais() + ' leem os contratos e guardam o cachê. Papéis maiores, quando você crescer.' : 'Papel principal em novela e filme, só a partir dos 16.' });
    else if (teto(G) < 3) it.push({ note: G.career.pol && G.career.pol.office ? 'Durante o mandato, só participações.' : 'Sua agenda tem duas carreiras cheias, então só cabem participações.' });
    if (!c.w.length) it.push({ note: `Aparência, fama e a habilidade Atuação ajudam no teste. Dá para treinar em Ações, Hobbies.` });
  }
  if (c.w.length) {
    const r = c.w.slice(-3).reverse();
    it.push({ h: 'Sua parede', r: pl(R.n, 'cartaz', 'cartazes') }, { html: `<div class="cn-wall"><div class="cn-grid">${r.map(w => botao(G, w, c.w.indexOf(w))).join('')}</div></div>` });
    it.push({ icon: '🧱', t: 'Ver a parede inteira', s: 'Todos os cartazes, para olhar e salvar', go: true, busca: 'cartaz poster filmografia', fn: () => UI().push(() => viewParede()) });
  }
  const mais = [];
  if (Object.keys(c.dr).length || c.el.length) mais.push({ icon: '📒', t: 'Caderninho', s: 'Do que cada pessoa da direção gosta, crítica e elenco', go: true, fn: () => UI().push(viewCaderno) });
  if (!preso && !longe && i >= 26 && (R.n >= 10 || (G.edu.degrees || []).some(d => /Cinema/.test(d)))) mais.push({ icon: '🎥', t: 'Dirigir', s: c.dy != null && G.year - c.dy < 2 ? 'Você ainda está dormindo do último' : 'Você escolhe a história e quem protagoniza', go: true, dis: c.dy != null && G.year - c.dy < 2, fn: c.dy != null && G.year - c.dy < 2 ? null : () => { DR = null; UI().push(viewDirigir); } });
  if (!preso && !longe && i >= 38 && R.n >= 10) mais.push({ icon: '👩‍🏫', t: 'Dar aula de atuação', s: B.used('cn_aula') ? 'A turma deste ano já se formou' : 'Uma turma por ano', dis: !!B.used('cn_aula'), fn: () => UI().act(aula) });
  if (a && a.lvl >= 1 && !preso && !longe) mais.push({ icon: '📸', t: 'Ir a uma festa do meio', s: 'Fama, contatos e canapé', dis: !!B.used('gala'), fn: () => UI().act(() => { if (!B.limit('gala', 1)) return null; B.fame(2); B.stat('hap', 4); return { t: SP.galaLine(a), icon: '📸', c: 'good' }; }) });
  if (c.pai) mais.push({ icon: '🖼️', t: `Os cartazes de ${c.pai.me.first}`, s: 'A parede que você herdou', go: true, fn: () => UI().push(viewPai) });
  if (a) mais.push({ icon: '🚪', t: 'Abandonar a atuação', s: 'A parede fica', fn: () => UI().act(async () => { if (!(await UI().confirm('Abandonar a atuação?', 'Os cartazes ficam na parede, e dá para voltar com um convite novo.', 'Abandonar'))) return null; c.ab = G.career.act; G.career.act = null; return { t: pick('ab', ['Você deixou os palcos. Na saída, acendeu e apagou a luz do camarim, por educação.', 'Você deixou a atuação. O figurino foi devolvido, menos um cinto.', 'Você largou a carreira. A última fala foi “alguém viu meu carregador?”.']), icon: '🎭' }; }) });
  if (mais.length) it.push({ h: 'Mais' }, ...mais);
  return { title: 'Atuação', top, items: it, mount: el => ligar(el, k => UI().push(() => viewObra(k))) };
};
const papelCurto = o => o.p === 'L' ? 'papel principal' : o.p === 'V' ? B.g('vilão', 'vilã') : o.p === 'X' ? 'figuração' : o.mt ? 'mentoria' : 'coadjuvante';
const titO = o => { const w = [o.h, o.p, o.l, B.G.year, -1, 0, 0, o.d, -1, o.fr ? F.fr : 0, o.n || 1, o.x || 0]; if (o.p === 'L') return tit(B.G, w); const t = gx(hist(o.h).t, o.tg || (o.tg = B.pick(['m', 'f']))); return o.mt ? t.split(':')[0] + ': O Recomeço' : o.fr && o.n > 1 ? tit(B.G, w) : t; };
const linhaConvite = (G, o) => { const h = hist(o.h), V = VEI[h.v]; return { icon: V.i, bg: FUNDO[h.g], t: titO(o), s: `${V.n}${o.n > 1 ? (h.v === 's' ? `, ${o.n}ª temporada` : `, parte ${o.n}`) : ''} · ${papelCurto(o)}${o.up ? ' · um degrau acima' : ''}${o.cv && !o.sq ? ' · sem teste' : ''}${o.rm ? ' · refilmagem' : ''}`, r: B.short ? 'R$ ' + B.short(B.price(o.m)) : '', go: true, hot: !!(o.cv && !o.sq), fn: () => UI().push(() => viewRoteiro(o)) }; };

const viewRoteiro = o => {
  const G = B.G, h = hist(o.h), D = DIR[o.d], c = cn(G), g = o.p === 'L' ? G.me.g : (titO(o), o.tg || 'm'), seq = o.fr && o.n > 1 ? SEQ[Math.min(o.n, SEQ.length - 1)] : null, l = (c.of && c.of.l) || [];
  if (!l.includes(o)) return { title: 'Roteiro', items: [{ empty: 'Esse roteiro já saiu da sua mesa.' }] };
  const w = [o.h, o.p, o.l, G.year, -1, 0, 0, o.d, -1, 0, o.n || 1, o.p === 'L' ? 0 : o.x], gosto = [sabe(G, o.d, D[2]) > 0 ? `Gosta de ${EST[D[2]][1].toLowerCase()}.` : '', sabe(G, o.d, D[3]) < 0 ? `Não suporta ${EST[D[3]][1].toLowerCase()}.` : ''].filter(Boolean).join(' ');
  const hero = seq ? gx(seq[1], G.me.g).replace('o herói', B.g('o herói', 'a heroína')).replace('O herói', B.g('O herói', 'A heroína')).replace('do herói', B.g('do herói', 'da heroína')) : '';
  const sin = o.mt ? 'Refizeram tudo do zero, com elenco novo. Alguém lembrou que você existe.' : seq ? hero : o.n > 1 ? pick0Seq(o) : gx(h.s, g);
  const top = `<div class="cn-rot"><h4>${esc(titO(o))}</h4><p class="g">${esc(`${VEI[h.v].n.toLowerCase()} · ${h.v === 'c' ? 'trinta segundos' : GEN[h.g]}${h.v === 'c' && h.marca ? ' · ' + h.marca : ''}`)}</p><p>${esc(sin)}</p>${h.v === 'c' && o.p === 'L' ? '' : `<p><b>SEU PAPEL</b>${esc(cap(papelTxt(G, w)))}.</p>`}${o.rm && c.pai ? `<p><b>JÁ FOI FEITO</b>${esc(`Em ${o.rm}, por ${c.pai.me.first} ${c.pai.me.last || ''}`.trim())}.</p>` : ''}<p><b>DIREÇÃO</b>${esc(D[0])}. ${esc(D[4])}${gosto ? ' ' + esc(gosto) : ''}</p></div>`;
  const tv = trava(G, o), ch = chanceTxt(chanceDe(G, o)), it = [];
  it.push({ html: `<p class="cn-cha">${o.cv ? `<span class="cn-ch boa">${o.sq ? 'O papel já é seu' : esc(D[0].split(' ')[0]) + ' te quer, sem teste'}</span>` : `<span class="cn-ch ${ch[1]}">Seu teste: ${ch[0]}</span>`}</p>` });
  if (tv) it.push({ note: esc(tv.t) });
  it.push({ icon: o.cv ? '🎬' : '🎭', t: o.cv ? `Aceitar e ${h.v === 't' ? 'ensaiar' : h.v === 'd' ? 'dublar' : 'gravar'}` : 'Fazer o teste', s: `Cachê de ${B.fmt(B.price(o.m))}`, hot: !tv, dis: !!tv, fn: () => UI().act(async () => { const r = await fazTeste(o); if (r && UI().back) UI().back(); return r; }) });
  if (o.l >= 3 && !o.ne && !tv) it.push({ icon: '💰', t: 'Pedir mais cachê', s: 'Podem aceitar, rir ou desistir', fn: () => UI().act(() => { o.ne = 1; const r = Math.random(); if (r < 0.5 + G.fame / 400) { const v = o.m; o.m = Math.round(o.m * B.randf(1.15, 1.45)); return { t: pick('ne1', [`${agente(G)} pediu, ouviu um silêncio e contou até vinte. Subiu para ${B.fmt(B.price(o.m))}.`, `Aceitaram ${B.fmt(B.price(o.m))}, mas o camarim agora é dividido com o gerador.`, `Fecharam em ${B.fmt(B.price(o.m))}. ${agente(G)} chorou de orgulho e de comissão.`]), icon: '💰', c: 'good', nolog: true, keep: true }; } if (r < 0.88) return { t: pick('ne2', ['Disseram que o orçamento acabou no figurino.', 'O produtor riu, tossiu e mudou de assunto. O valor é o mesmo.', `Ofereceram o mesmo valor e um lanche. ${agente(G)} perguntou qual lanche.`]), icon: '🤷', nolog: true, keep: true }; tira(G, o); if (UI().back) UI().back(); return { t: pick('ne3', ['Chamaram outra pessoa. Mais barata e com o próprio figurino.', 'O produtor desligou. Uma hora depois anunciaram outro nome no papel.']), icon: '📵', c: 'bad', nolog: true, keep: true }; }) });
  it.push({ icon: '🗑️', t: 'Recusar', s: 'O roteiro volta para a pilha', fn: () => { tira(G, o); if (o.sq && Array.isArray(c.fr)) { const f = c.fr.find(x => x.h === o.h); if (f) f.fim = 2; } B.save && B.save(); UI().back(); } });
  return { title: 'Roteiro', top, items: it };
};
const TEMPS = ['Mais uma temporada. Os mistérios foram resolvidos na anterior, então inventaram outros.', 'O elenco voltou, a casa é a mesma e ninguém comenta que o bebê já tem doze anos.', 'Agora tem um irmão gêmeo. Ninguém tinha falado dele.', 'A história acabou na temporada passada. O contrato, não.', 'Trocaram o roteirista por três. Nenhum viu os episódios anteriores.'];
const pick0Seq = o => TEMPS[(o.n + String(o.h).length + (+o.h || 0)) % TEMPS.length];

let PG = 12, FI = 0;
const FILT = [['Todos', () => true], ['Principal', w => w[P_] === 'L'], ['Vilania', w => w[P_] === 'V'], ['Direção', w => w[P_] === 'D'], ['Premiados', w => w[F_] & (F.ouro | F.cult)]];
const viewParede = () => {
  const G = B.G, c = cn(G), R = resumo(G), fs = FILT.map((f, i) => i).filter(i => !i || c.w.some(FILT[i][1])); if (!fs.includes(FI)) FI = 0;
  const l = c.w.filter(FILT[FI][1]).slice().reverse(), vis = l.slice(0, PG), it = [];
  const top = `<div class="cn-wall"><p class="cn-ph">${esc(eu(G))}, ${esc(pl(R.n, 'trabalho', 'trabalhos'))}${R.o ? ` e ${esc(pl(R.o, 'Bobo de Ouro', 'Bobos de Ouro'))}` : ''}</p>${vis.length ? `<div class="cn-grid${l.length <= 4 ? ' q2' : ''}">${vis.map(w => botao(G, w, c.w.indexOf(w))).join('')}</div>` : '<p class="cn-vaz">A parede está vazia.<br>Tem um prego no lugar.</p>'}</div>`;
  if (l.length > PG) it.push({ icon: '⬇️', t: 'Ver mais cartazes', s: `${vis.length} de ${l.length}`, fn: () => { PG += 12; UI().refresh(); } });
  if (c.w.length) it.push({ icon: '📤', t: 'Salvar a parede', s: 'Uma imagem com os seus melhores cartazes', fn: () => salvaParede(G) });
  if (fs.length > 2) { it.push({ h: 'Mostrar' }); it.push({ tiles: fs.map(i => ({ icon: ['🧱', '⭐', '😈', '🎥', '🏆'][i], t: FILT[i][0], s: pl(c.w.filter(FILT[i][1]).length, 'cartaz', 'cartazes'), mark: i === FI, fn: () => { FI = i; PG = 12; UI().refresh(); } })) }); }
  if (c.n0) it.push({ note: `${c.n0 === 1 ? 'Um trabalhinho antigo ficou' : `${c.n0} trabalhinhos antigos ficaram`} numa caixa, no fundo do armário.` });
  if (c.pai) it.push({ icon: '🖼️', t: `Os cartazes de ${c.pai.me.first}`, s: 'A parede que você herdou', go: true, fn: () => UI().push(viewPai) });
  return { title: 'A parede de cartazes', top, items: it, mount: el => ligar(el, k => UI().push(() => viewObra(k))) };
};
CN.viewParede = viewParede;
const viewObra = (k, G = B.G, som) => {
  const c = cn(G), w = c.w[k]; if (!w) return null;
  const h = hist(w[H_]), T = tit(G, w), it = [], co = w[C_] >= 0 && w[P_] !== 'X' ? c.el[w[C_]] : null, D = DIR[w[D_]];
  const fato = [`${VEI[h.v].n}, ${w[Y_]}`, w[P_] === 'D' ? `direção de ${G.me.first}` : D ? `direção de ${D[0]}` : ''].filter(Boolean).join(' · ');
  const top = `<div class="cn-big">${imagem(G, w, { agora: 1 })}</div><p class="cn-fa"><b>${esc(T)}</b><br>${esc(fato)}<br>${w[P_] === 'D' ? (w[12] && w[12].n ? 'Com ' + esc(w[12].n) + ' no papel principal' : '') : esc(som ? papelTxt(G, w) : 'Você: ' + papelTxt(G, w))}${co && w[P_] !== 'D' ? `<br>Com ${esc(co[0])}` : ''}<br>${w[Q_] < 0 ? 'Estreia no ano que vem' : esc(cap(publico(w)))}${w[F_] & F.ouro ? '<br>🏆 Troféu Bobo de Ouro' : ''}</p>`;
  if (w[Q_] >= 0 && w[P_] !== 'X' && h.v !== 'c') it.push({ html: criticasHtml(G, w) });
  it.push({ icon: '📤', t: 'Salvar este cartaz', s: 'Em imagem, para mandar para alguém', fn: () => salvaCartaz(G, w) });
  if (!som) { if (k > 0) it.push({ icon: '⬅️', t: 'Anterior', s: tit(G, c.w[k - 1]), fn: () => { UI().back(); UI().push(() => viewObra(k - 1)); } }); if (k < c.w.length - 1) it.push({ icon: '➡️', t: 'Próximo', s: tit(G, c.w[k + 1]), fn: () => { UI().back(); UI().push(() => viewObra(k + 1)); } }); }
  return { title: 'Cartaz', top, items: it };
};
// a parede herdada: um retrato pequeno da filmografia de quem veio antes
const viewPai = () => { const G = B.G, p = cn(G).pai; if (!p) return null; const X = Object.assign({ npcs: [], year: p.y }, p); return { title: `Os cartazes de ${p.me.first}`, top: `<div class="cn-wall"><p class="cn-ph">${esc(eu(X))}, ${esc(pl(p.n, 'trabalho', 'trabalhos'))}</p><div class="cn-grid q2">${X.cn.w.map((w, i) => botao(X, w, i)).join('')}</div></div>`, items: [{ note: esc(p.aw ? `${p.aw === 1 ? 'Um Bobo de Ouro' : `${p.aw} Bobos de Ouro`} na estante e a parede inteira. Você herdou os pregos também.` : 'Os cartazes vieram enrolados num tubo, com um bilhete: “cuidado com o de cima”.') }], mount: el => ligar(el, k => UI().push(() => viewObra(k, X, 1))) }; };

const REL = r => r >= 22 ? 'te adora' : r >= 8 ? 'gosta de você' : r > -8 ? '' : r > -25 ? 'anda de mal' : 'te evita';
const viewCaderno = () => {
  const G = B.G, c = cn(G), it = [], ds = Object.keys(c.dr).map(Number).filter(i => DIR[i]).sort((a, b) => c.dr[b][2] - c.dr[a][2] || c.dr[b][0] - c.dr[a][0]);
  if (ds.length) { it.push({ h: 'Direção' }); for (const i of ds) { const r = c.dr[i], D = DIR[i], s = [r[1] & 1 ? `gosta de ${EST[D[2]][1].toLowerCase()}` : '', r[1] & 2 ? `não suporta ${EST[D[3]][1].toLowerCase()}` : ''].filter(Boolean).join(', '); it.push({ icon: r[1] & 1 ? EST[D[2]][0] : '🎬', t: D[0], s: s ? cap(s) : D[4], r: REL(r[0]) }); } }
  if (c.w.some(w => w[Q_] >= 0)) { it.push({ h: 'A crítica que te segue' }); c.ct.forEach((x, k) => { const w = c.w.filter(y => y[Q_] >= 0 && y[P_] !== 'X' && hist(y[H_]).v !== 'c').pop(), f = w && fraseCritica(G, w, k); it.push({ icon: x[1] >= 8 ? '😍' : x[1] <= -8 ? '😒' : '🧐', t: CRIT[x[0]].n, s: f ? `Sobre “${tit(G, w)}”: “${f.t}”` : CRIT[x[0]].o, r: x[1] >= 8 ? 'te elogia' : x[1] <= -8 ? 'te persegue' : '' }); }); }
  const es = c.el.map((e, i) => i).filter(i => c.el[i][6] > 0).sort((a, b) => c.el[b][6] - c.el[a][6]);
  if (es.length) { it.push({ h: 'Elenco' }); for (const i of es) { const e = c.el[i], v = coVivo(G, i); it.push({ av: coP(G, i, G.year), t: e[0], s: e[7] ? `${pl(e[6], 'trabalho', 'trabalhos')} juntos, e uma história fora de cena` : v ? `${pl(e[6], 'trabalho', 'trabalhos')} juntos · ${TEMP[e[4]][1]}` : `${pl(e[6], 'trabalho', 'trabalhos')} juntos · descansa em paz`, r: !v ? '🕊️' : e[5] >= 70 ? 'amizade' : e[5] <= 25 ? 'desafeto' : '', dis: !v || !!e[7] || !!G.prison || B.away(), fn: () => UI().act(() => encontro(i)) }); } }
  if (!it.length) it.push({ empty: 'Nada anotado ainda.' });
  return { title: 'Caderninho', items: it };
};
const encontro = async i => {
  const G = B.G, e = cn(G).el[i], f = e[0].split(' ')[0]; if (B.used('cn_enc') >= 2) return { t: 'Você já viu gente do meio demais este ano.', icon: '☕', nolog: true };
  const mal = e[5] <= 25, par = B.partner(), romance = !par && age() >= 18 && G.year - e[2] >= 18 && Math.abs(G.year - e[2] - age()) <= 18 && combina(G, e) && e[5] >= 66;
  let r = null;
  const ch = [{ t: mal ? 'Fazer as pazes' : 'Tomar um café', fx: () => { B.limit('cn_enc', 2); if (mal) { const ok = B.chance(0.6); coBond(G, i, ok ? 30 : -4); r = ok ? { t: pick('pz', [`Você e ${f} brindaram com água de coco e não lembraram o motivo da briga. Depois lembraram, e riram.`, `${f} aceitou as desculpas e pediu as dela também.`.replace('as dela', e[1] === 'f' ? 'as dela' : 'as dele'), `Vocês fizeram as pazes num elevador parado. Foram quarenta minutos e nenhuma opção.`]), icon: '🕊️', c: 'good' } : { t: `${f} ouviu tudo, aplaudiu devagar e disse que a atuação estava boa.`, icon: '👏', c: 'bad' }; } else { coBond(G, i, 8); B.stat('hap', 3); r = { t: pick('cafe', [`Você e ${f} falaram mal do mesmo produtor por duas horas. Ele estava na mesa de trás.`, `${f} contou que recusou o papel que você fez. Contou três vezes.`, `Vocês leram as críticas antigas em voz alta, com sotaque.`, `${f} imitou você. A garçonete pediu bis.`, `Você e ${f} ensaiaram um término no café. Uma senhora veio consolar.`]), icon: '☕' }; } return null; } }];
  if (romance) ch.push({ t: 'Chamar para jantar', sub: 'fora do roteiro', fx: () => { B.limit('cn_enc', 2); if (B.chance(0.35 + (e[5] - 60) / 100)) { const p = B.newNpc({ rel: 'namorado', g: e[1], first: f, last: e[0].slice(f.length + 1), age: G.year - e[2], av: coAv(e), bond: B.clamp(e[5] + 8, 60, 92), job: e[1] === 'f' ? 'Atriz' : 'Ator' }); e[7] = p.id; B.stat('hap', 9); const w = cn(G).w.filter(x => x[C_] === i).pop(); B.memory(`Começou a namorar ${f}${w ? `, com quem fez “${tit(G, w)}”` : ''}`, '💘', p.id); r = { t: `O jantar foi até o restaurante apagar a luz. Você e ${f} estão namorando.`, icon: '💘', c: 'good' }; } else { coBond(G, i, -5); r = { t: `${f} disse que você é uma pessoa incrível, com a mesma cara que fez na novela antes de abandonar alguém no altar.`, icon: '🥲' }; } return null; } });
  ch.push({ t: 'Deixar para outro dia' });
  await UI().modal({ av: coP(G, i, G.year), title: e[0], text: `${cap(TEMP[e[4]][1])}. ${e[6] === 1 ? 'Vocês fizeram um trabalho juntos.' : `Vocês fizeram ${e[6]} trabalhos juntos.`}${mal ? ' A última conversa terminou com uma porta.' : ''}`, choices: ch, plain: true });
  return r;
};

// ---------- dirigir ----------
let DR = null;
const elencoDir = G => { // quem pode protagonizar
  const l = [], c = cn(G), p = B.partner(); const poe1 = (x, s) => { if (x && x.alive !== false && !l.some(y => y.p === x)) l.push({ p: x, n: B.name(x), g: x.g, y: G.year - x.age, a: x.av, s, k: 'fam' }); };
  if (p) poe1(p, 'Mora com você e já sabe do atraso');
  G.npcs.filter(x => x.alive && !x.away && ['filho', 'neto', 'enteado'].includes(x.rel) && x.age >= 6 && veLocal(G, x)).slice(0, 3).forEach(x => poe1(x, { filho: x.g === 'f' ? 'Sua filha' : 'Seu filho', neto: x.g === 'f' ? 'Sua neta' : 'Seu neto', enteado: x.g === 'f' ? 'Sua enteada' : 'Seu enteado' }[x.rel] + ', que nunca pisou num set'));
  const am = G.npcs.filter(x => x.alive && !x.away && ['melhoramigo', 'amigo'].includes(x.rel) && x.age >= 14 && veLocal(G, x)).sort((a, b) => b.bond - a.bond)[0]; poe1(am, 'Amizade antiga, câmera nova');
  const m = mae(G); if (m && m.age < 85) poe1(m, m.rel === 'mae' ? 'Sua mãe, que decora receita' : 'Seu pai, que não sabe sussurrar');
  c.el.map((e, i) => i).filter(i => coVivo(G, i) && c.el[i][6] >= 1 && !c.el[i][7]).sort((a, b) => c.el[b][5] - c.el[a][5]).slice(0, 2).forEach(i => { const e = c.el[i]; l.push({ i, n: e[0], g: e[1], y: e[2], a: coAv(e), s: 'Profissional, e cobra como tal', k: 'pro' }); });
  return l.slice(0, 7);
};
const CUSTO = { k: 9000, t: 45000, f: 850000 };
const preparaDir = G => {
  const l = [], c = cn(G); for (const v of ['k', 't', 'f']) { const h = acha0(G, v); if (h != null) l.push(h); }
  const g = B.pick(['m', 'f']), a = B.avGen(); delete a.x;
  return { l, e: elencoDir(G).concat([{ n: B.firstName(g, 'BR') + ' ' + B.pick(SOBREN), g, y: G.year - rnd(19, 48), a, s: 'Rosto desconhecido, achado numa fila', k: 'novo' }]), h: 0, q: 0, m: 0, g: G, y: G.year };
};
const acha0 = (G, v) => { const c = cn(G), l = HIST.filter(h => h.v === v && !feito(c, h.i) && !h.fl), l1 = l.filter(h => !usado(c, h.i)); return l.length ? B.pick(l1.length ? l1 : l).i : null; };
const viewDirigir = () => {
  const G = B.G; if (!DR || DR.g !== G || DR.y !== G.year) DR = preparaDir(G); const S = DR; if (!S.l.length) return { title: 'Dirigir', items: [{ empty: 'Nenhum roteiro na gaveta.' }] }; const h = hist(S.l[S.h]);
  const custo = B.price(CUSTO[h.v]), it = [{ h: 'A história' }], q = S.e[S.q];
  S.l.forEach((x, i) => { const y = hist(x); it.push({ icon: VEI[y.v].i, bg: FUNDO[y.g], t: gx(y.t, q.g), s: `${VEI[y.v].n} · ${gx(y.s, q.g)}`, r: S.h === i ? '✅' : '', mark: S.h === i, fn: () => { S.h = i; UI().refresh(); } }); });
  it.push({ h: 'Quem protagoniza' });
  S.e.forEach((x, i) => it.push({ av: { id: 'dir' + i, first: x.n.split(' ')[0], g: x.g, age: Math.max(5, G.year - x.y), av: x.a, alive: true }, t: x.n, s: x.s, r: S.q === i ? '✅' : '', mark: S.q === i, fn: () => { S.q = i; UI().refresh(); } }));
  it.push({ h: 'O dinheiro' });
  it.push({ icon: '👛', t: 'Do seu bolso', s: G.money < custo ? `Custa ${B.fmt(custo)}, e você não tem` : `Custa ${B.fmt(custo)}. A bilheteria é sua`, r: S.m === 0 && G.money >= custo ? '✅' : '', mark: S.m === 0 && G.money >= custo, dis: G.money < custo, fn: () => { S.m = 0; UI().refresh(); } });
  it.push({ icon: '🤝', t: 'Com patrocínio', s: 'Não custa nada. O herói vai comer o biscoito em cena', r: S.m === 1 || G.money < custo ? '✅' : '', mark: S.m === 1 || G.money < custo, fn: () => { S.m = 1; UI().refresh(); } });
  it.push({ icon: '🎬', t: 'Luz, câmera, ação', s: `“${gx(h.t, q.g)}”, com ${q.n.split(' ')[0]}`, hot: true, fn: () => UI().act(() => { const r = dirige(S); if (r && !r.falha) { DR = null; UI().back(); } return r; }) });
  return { title: 'Dirigir', items: it };
};
const dirige = S => {
  const G = B.G, c = cn(G), cheio = B.bigFull(); if (cheio) return Object.assign({ falha: 1 }, cheio);
  const h = hist(S.l[S.h]), q = S.e[S.q], custo = B.price(CUSTO[h.v]), pat = S.m === 1 || G.money < custo; B.bigUse(); c.dy = G.year; if (typeof h.i === 'number') { marcaUso(c, h.i); marcaUso(c, h.i, 'uf'); } guardaAv(G);
  const nd = c.w.filter(w => w[P_] === 'D').length, p = q.p, tal = q.k === 'pro' ? 12 : q.k === 'novo' ? rnd(-10, 18) : p ? Math.round((p.look || 50) * 0.12 + (p.int || 50) * 0.1 - 9 + rnd(-6, 12)) : 0;
  const a = Object.assign({}, q.a); delete a.x;
  const w = [h.i, 'D', h.v === 'f' ? 3 : 2, G.year, -1, B.clamp(Math.round(18 + B.skill('atuacao') * 0.2 + G.me.int * 0.14 + Math.min(12, nd * 3) + ((G.edu.degrees || []).some(d => /Cinema/.test(d)) ? 9 : 0) + tal - (pat ? 4 : 0) + rnd(-12, 14)), 3, 98), rnd(0, 9999), 0, q.i != null ? escolheColega(G, null) : escolheColega(G, h), 0, 1, 0, { n: q.n, g: q.g, y: q.y, a }];
  if (q.i != null) { coBond(G, q.i, 8); c.el[q.i][6]++; if (w[C_] === q.i) w[C_] = c.el.findIndex((e, i) => i !== q.i); }
  if (pat) { B.earn(B.price(CUSTO[h.v] * 0.12)); } else { B.money(-custo); w[13] = ''; w[14] = CUSTO[h.v]; }
  c.w.push(w); enxuga(c); if (p) { B.bond(p, 8); } B.fame(1); B.stat('hap', 5);
  if (nd === 0) B.memory(`Dirigiu ${VEI[h.v].a}: “${tit(G, w)}”`, '🎥', p ? p.id : undefined);
  const f = q.n.split(' ')[0], linha = p ? pick('di', [`${f} errou a primeira fala dezenove vezes. Na vigésima, você esqueceu de gritar “corta”.`, `${f} perguntou onde olhar. Você disse “em mim”, e pegou a cena inteira.`, `${f} levou comida para a equipe. É por isso que todos voltaram no segundo dia.`, `Você e ${f} brigaram por causa de uma cadeira. A cadeira ficou no corte final.`]) : pick('dn', [`${f} pediu a motivação do personagem. Você disse que era quarta-feira.`, `${f} fez a cena de primeira. A câmera estava desligada. A segunda também ficou boa.`, `Choveu nos três dias de sol. Você disse que era proposital e ninguém discutiu.`, `Você gritou “ação” com o megafone ao contrário. A cena saiu mais íntima.`]);
  B.log(nota(`Você dirigiu “${tit(G, w)}”, com ${p ? meuP(p).replace(p.first, '').trim() ? meuP(p) : p.first : q.n} no papel principal. ${pat ? 'Um biscoito pagou tudo e aparece em nove cenas.' : `Saiu ${B.fmt(custo)} do seu bolso.`}`, { k: 'dir', n: tit(G, w) }), 'good');
  return { t: '', html: `<div class="cn-fim">${imagem(G, w, { agora: 1, limpo: 1 })}</div><p class="cn-l">${esc(linha)}</p><p class="cn-d">${pat ? 'O patrocinador pediu mais close no biscoito.' : `Custou ${esc(B.fmt(custo))}. A bilheteria chega com a estreia, no ano que vem.`}</p>`, title: 'Corta! Valeu!', nolog: true, keep: true, c: 'good' };
};
// ---------- dar aula ----------
const AULAS = [
  ['Chorar com um olho só', ['A turma inteira chorou. Um aluno chorou com o olho de trás, segundo ele.', 'Três conseguiram. Os outros precisaram sentar.']], ['Morrer em cena', ['Morreram dezoito pessoas em quarenta minutos. O zelador pediu um aviso da próxima vez.', 'Um aluno morreu tão bem que chamaram o SAMU. O SAMU aplaudiu.']],
  ['A pausa', ['Vocês ficaram uma hora em silêncio. Foi a aula mais elogiada e a mais barata.', 'Aos doze minutos alguém riu. Aos treze, todos. Você deu nota dez.']], ['Beijo técnico', ['Você demonstrou com uma laranja. A laranja se apaixonou.', 'Ninguém quis ir primeiro. Vocês treinaram o aperto de mão técnico.']],
  ['Dizer “eu te amo” sem dizer', ['Uma aluna ofereceu a última empada. Você encerrou a aula ali.', 'Teve gente que descascou uma tangerina para o outro. Você anotou para usar.']], ['Lidar com o não', ['Você disse não para todos, um por um, com carinho. Dois agradeceram.', 'Você contou os seus nãos em ordem. Faltou tempo, e lousa.']]
];
const aula = async () => {
  const G = B.G, c = cn(G); if (!B.limit('cn_aula', 1)) return null; const cheio = null, op = B.shuffle(AULAS.slice()).slice(0, 3); let r = AULAS[2][1][0], tema = 'o silêncio';
  await UI().modal({ icon: '👩‍🏫', title: `Turma de ${G.year}`, text: pick('tu', ['São onze alunos, dez cadeiras e uma janela que não fecha. O que você ensina hoje?', 'A turma tem um dentista, duas primas e um rapaz que só fala em terceira pessoa. Por onde começar?', 'Todos já decoraram um monólogo. É o mesmo. O que você ensina hoje?', 'Um aluno perguntou se cai na prova. O que você ensina hoje?']), choices: op.map(x => ({ t: x[0], cls: ' ', fx: () => { tema = x[0]; r = pick('au' + AULAS.indexOf(x), x[1]); return null; } })), plain: true });
  const v = B.price(4000 + ((G.career.act || c.ab || {}).lvl || 0) * 2500); B.earn(v); B.skill('atuacao', 1); B.stat('hap', 5); B.stat('karma', 1); c.al = Array.isArray(c.al) ? c.al : []; let ex = '';
  if (c.al.length < 4 && B.chance(0.45)) { const g = B.pick(['m', 'f']), n = B.firstName(g, 'BR') + ' ' + B.pick(SOBREN); c.al.push([n, g, G.year]); ex = ` No fim, ${n} ficou para guardar as cadeiras e fez uma pergunta boa.`; }
  return { t: `Tema da aula: ${tema.charAt(0).toLowerCase() + tema.slice(1)}. ${r}${ex} Você recebeu ${B.fmt(v)}.`, icon: '👩‍🏫', title: 'Turma dispensada', c: 'good' };
};

// ---------- salvar em imagem ----------
const slug = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'cartaz';
const carrega = svg => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = CZ.dados(svg); });
const entrega = async (cv, nome, titulo) => {
  const url = cv.toDataURL('image/png'); let file = null, baixou = false;
  try {
    const blob = await new Promise(r => { try { cv.toBlob(r, 'image/png'); } catch (e) { r(null); } });
    if (blob) { try { file = new File([blob], nome, { type: 'image/png' }); } catch (e) { file = null; } const a = document.createElement('a'); if ('download' in a) { const u = URL.createObjectURL(blob); a.href = u; a.download = nome; a.rel = 'noopener'; a.style.display = 'none'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 8000); baixou = true; } }
  } catch (e) { baixou = false; }
  const pode = !!(file && navigator.canShare && navigator.share && (() => { try { return navigator.canShare({ files: [file] }); } catch (e) { return false; } })());
  const i = await UI().modal({ icon: '', title: titulo, html: `<div class="cn-fim" style="width:min(80%,260px)"><img src="${url}" alt="${esc(titulo)}" style="display:block;width:100%;border-radius:4px"></div><p class="cn-d">${baixou ? 'O download deve ter começado. Se não, segure' : 'Segure'} o dedo na imagem para salvar.</p>`, choices: pode ? [{ t: '📤 Compartilhar' }, { t: 'Fechar' }] : [{ t: 'Fechar' }], res: true });
  if (pode && i === 0) try { await navigator.share({ files: [file], text: B.convida('🎬 ' + titulo) }); } catch (e) { }
};
const falhou = e => { console.error('cinema imagem', e); if (UI().toast) UI().toast('Não consegui gerar a imagem.', '⚠️'); };
const salvaCartaz = async (G, w) => {
  if (typeof document === 'undefined') return;
  try { const im = await carrega(CZ.svg(dadosCartaz(G, w), { w: 960 })), cv = document.createElement('canvas'); cv.width = 960; cv.height = 1440; cv.getContext('2d').drawImage(im, 0, 0, 960, 1440); await entrega(B.assina(cv), `bobolife-${slug(tit(G, w))}.png`, tit(G, w)); } catch (e) { falhou(e); }
};
const salvaParede = async (G, btn) => {
  if (typeof document === 'undefined') return;
  if (btn) btn.disabled = true;
  try {
    const l0 = melhores(G, 9), n = l0.length, l = l0.slice().sort((a, b) => a[Y_] - b[Y_]), col = n <= 1 ? 1 : n <= 4 ? 2 : 3, lin = Math.ceil(n / col), PW = col === 1 ? 560 : col === 2 ? 440 : 310, PH = PW * 1.5, gap = 34, W = 1080, topo = 190, H = Math.round(topo + lin * (PH + gap) + 90);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
    x.fillStyle = '#c07355'; x.fillRect(0, 0, W, H);
    for (let r = 0, y = 0; y < H; r++, y += 40) for (let b = -1; b * 120 < W + 120; b++) { x.fillStyle = ['#b05f43', '#a95a3f', '#b4654a', '#aa5c41'][(b * 7 + r * 5 + 40) % 4]; x.fillRect(b * 120 + (r % 2 ? 60 : 0), y, 115, 35); }
    const gr = x.createRadialGradient(W / 2, H * 0.42, W * 0.3, W / 2, H * 0.5, Math.max(W, H) * 0.75); gr.addColorStop(0, 'rgba(255,220,170,.22)'); gr.addColorStop(1, 'rgba(40,10,5,.5)'); x.fillStyle = gr; x.fillRect(0, 0, W, H);
    const F0 = getComputedStyle(document.body).fontFamily || 'sans-serif', nome = eu(G); x.textAlign = 'center'; x.fillStyle = '#fff6df'; x.shadowColor = 'rgba(40,10,5,.8)'; x.shadowBlur = 10; let s = 66; do { x.font = `900 ${s}px ${F0}`; s -= 3; } while (x.measureText(nome).width > W - 120 && s > 30); x.fillText(nome, W / 2, 96);
    x.font = `700 32px ${F0}`; const R = resumo(G), aw = (G.career && (G.career.act || (G.cn && G.cn.ab)) || {}).awards || R.o; x.fillText([pl(R.n, 'trabalho', 'trabalhos'), `${l[0][Y_]} a ${l[n - 1][Y_]}`, aw ? pl(aw, 'Bobo de Ouro', 'Bobos de Ouro') : ''].filter(Boolean).join(' · '), W / 2, 146); x.shadowBlur = 0;
    const ims = await Promise.all(l.map(w => carrega(CZ.svg(dadosCartaz(G, w), { w: PW }))));
    ims.forEach((im, i) => { const li = Math.floor(i / col), naL = Math.min(col, n - li * col), larg = naL * PW + (naL - 1) * gap, X = (W - larg) / 2 + (i % col) * (PW + gap), Y = topo + li * (PH + gap); x.save(); x.translate(X + PW / 2, Y + PH / 2); x.rotate(gira(i + 2) * Math.PI / 180); x.shadowColor = 'rgba(30,5,0,.55)'; x.shadowBlur = 16; x.shadowOffsetY = 7; x.fillStyle = '#222'; x.fillRect(-PW / 2, -PH / 2, PW, PH); x.shadowColor = 'transparent'; x.drawImage(im, -PW / 2, -PH / 2, PW, PH); x.fillStyle = 'rgba(255,246,205,.85)'; x.rotate(-0.05); x.fillRect(-34, -PH / 2 - 12, 68, 26); x.restore(); });
    x.fillStyle = '#ffe9c4'; x.font = `800 34px ${F0}`; x.fillText(B.MARCA, W / 2, H - 34);
    await entrega(cv, `bobolife-parede-${slug(nome)}.png`, `A parede de ${nome}`);
  } catch (e) { falhou(e); } finally { if (btn) btn.disabled = false; }
};
CN.salvaParede = salvaParede;

// ======================================================================
// O ANO, OS SAVES ANTIGOS, O HERDEIRO E A DESPEDIDA
// ======================================================================
// save da versão 9: a carreira existia sem nome nenhum. Monta uma filmografia plausível a partir do que ficou guardado
const migra = G => {
  const a = G.career && G.career.act; if (!a || !(a.roles > 0) || (G.cn && (G.cn.w && G.cn.w.length || G.cn.mg))) return;
  const c = cn(G); c.mg = 1; const n = Math.min(12, a.roles), fim = Math.max(G.birthYear + 7, a.last || G.year - 1), ini = Math.max(G.birthYear + 7, Math.min(fim, fim - Math.ceil(a.roles / 1.6) + 1)), y0 = G.year;
  const lv = Math.max(0, a.lvl), aw = Math.min(a.awards || 0, 4); let sobra = aw;
  for (let i = 0; i < n; i++) {
    const y = n === 1 ? fim : Math.round(ini + (fim - ini) * i / (n - 1)), ag = y - G.birthYear, tet = ag < 12 ? 1 : ag < 16 ? 2 : 5, l = Math.min(tet, Math.round(lv * Math.min(1, (i + 1) / Math.max(2, n * 0.6)))), kid = ag < 12, jov = ag < 18;
    const vs = l === 0 ? ['t', 'k', 'n'] : l === 1 ? ['c', 'd'] : l === 2 ? ['n', 's', 'f'] : l === 3 ? ['n', 's'] : l === 4 ? ['f'] : ['h'];
    const p = l === 0 ? 'L' : l === 1 ? 'L' : l === 2 ? 'S' : B.chance(0.25) && !jov ? 'V' : 'L';
    let pp = p, h = acha(G, vs, x => (p === 'L' && l === 0 && x.v === 'n' ? false : kid ? /[ij]/.test(x.fl) : jov ? (pp === 'L' ? /j/.test(x.fl) || x.v === 'd' : x.g !== 'rom') : x.fl !== '18'), p); if (h == null && jov) { h = acha(G, kid ? ['d', 'c', 't'] : ['s', 'f', 'n'], kid ? x => /[ij]/.test(x.fl) : x => x.g !== 'rom'); if (!kid) pp = 'S'; } if (h == null) continue;
    const H = hist(h); const i0 = G.me.age; let d = 0, co = -1; try { G.year = y; G.me.age = ag; d = escolheDir(G, H); co = H.v === 'c' ? -1 : escolheColega(G, H); } finally { G.year = y0; G.me.age = i0; }
    const q = B.clamp(rnd(26, 74) + l * 3, 5, 96), w = [h, pp, l, y, q, B.clamp(q + rnd(-22, 22), 3, 98), rnd(0, 9999), d, co, 0, 1, pp === 'L' ? 0 : apoioNovoIdade(pp, H, ag)];
    if (sobra > 0 && l >= 2 && (i >= n - aw - 1)) { w[F_] |= F.ind | F.ouro; w[Q_] = Math.max(q, 78); sobra--; }
    if (y >= G.year) { w[Q_] = -1; w[B_] = q; }
    if (co >= 0) c.el[co][6]++; const D = dMexe(G, d, 0); D[2]++;
    c.w.push(w); if (w[Q_] >= 0) julga(G, w);
  }
  c.n0 = Math.max(0, a.roles - c.w.length); guardaAv(G); if (c.av && c.av[0]) c.av[0][0] = G.birthYear;
};
const apoioNovoIdade = (p, h, a) => p === 'V' ? (h.V ? -1 : 500 + rnd(0, VILAO.length - 1)) : a < 12 ? 200 + rnd(0, APOIOI.length - 1) : a < 18 ? 100 + rnd(0, APOIOJ.length - 1) : (() => { const l = APOIO.filter(x => x[0] === '*' || x[0].split(',').includes(h.g)); return APOIO.indexOf(B.pick(l)); })();
CN.migra = migra;
const view0 = SP.viewAct; SP.viewAct = () => { try { migra(B.G); } catch (e) { console.error('cinema migra', e); } return view0(); };

B.on('year', G => {
  if (!G.cn || !G.cn.w) { if (G.career && G.career.act && G.career.act.roles > 0) { try { migra(G); } catch (e) { console.error('cinema migra', e); } } if (!G.cn || !G.cn.w) return; }
  const c = G.cn; if (!c.w.length) return;
  cn(G); const nl = G.log.length ? G.log[G.log.length - 1].items.length : 0;
  try { estreia(G); } catch (e) { console.error('cinema estreia', e); }
  // franquia que seguiu sem você
  for (const f of c.fr || []) if (f.f && f.fim !== 1 && !f.sub && G.year - f.y >= 4) { f.fim = f.fim || 1; f.sub = 1; const w = c.w.find(x => x[H_] === f.h), T = gx(hist(f.h).t, G.me.g).split(':')[0], i = w && w[C_] >= 0 && coVivo(G, w[C_]) ? w[C_] : -1; B.cor({ k: 'cn_sub', p: 3, fn: () => pick('sub', [`Saiu um “${T}” novo, sem você. ${i >= 0 ? coN(G, i) : 'Outra pessoa'} usa a sua fantasia, com enchimento.`, `Refizeram “${T}” com outra pessoa no papel. No cinema, uma criança perguntou onde estava ${B.g('o de verdade', 'a de verdade')}.`, `O novo “${T}” estreou. Na primeira cena, tiram o seu retrato da parede.`]) }); }
  for (const d of G._queue) if (d.ev === 'cn_reprise' && !d.html && d.ctx) { const w = achaObra(G, d.ctx); if (w) { d.html = `<div class="cn-tv"><div>${imagem(G, w, { agora: 1, limpo: 1 })}</div></div><p>${esc(d.text)}</p>`; d.icon = ''; } }
  const novas = (G.log.length ? G.log[G.log.length - 1].items.length : 0) !== nl;
  if (!novas && !G.prison && !B.away() && !G.yr.cnc && B.chance((G.career.act || c.ab ? 0.3 : 0.12) * (fora(G) ? 0.4 : 1))) B.cor({ k: 'cn_cor', p: 1, fn: g => { const l = CORES(g); return l.length ? B.pick(l)() : null; } });
}, 78);

// quem herda a história herda a parede: um retrato pequeno das melhores obras
B.on('newLife', (g0, legacy, old) => {
  IMG.clear(); PG = 12; FI = 0; DR = null;
  const G = B.G; if (!legacy || !old || !old.cn || !Array.isArray(old.cn.w) || !old.cn.w.length) return;
  try {
    const m = melhores(old, 4).sort((a, b) => a[Y_] - b[Y_]), usa = new Set(); m.forEach(w => { const d = dadosCartaz(old, w); usa.add(w[C_]); (old.cn.el || []).forEach((e, i) => { if (d.el.some(x => x.n === e[0])) usa.add(i); }); });
    const el = (old.cn.el || []).map((e, i) => usa.has(i) ? e.slice(0, 7).concat([0]) : null), mapa = {}; const el2 = []; el.forEach((e, i) => { if (e) { mapa[i] = el2.length; el2.push(e); } });
    const w = m.map(x => { const y = x.slice(); y[C_] = mapa[x[C_]] != null ? mapa[x[C_]] : -1; return y; }), av = Object.assign({}, old.me.av), cb = cabelo(av.x); delete av.x; if (cb) av.x = cb;
    const a = old.career && (old.career.act || old.cn.ab);
    cn(G).pai = { me: { first: old.me.first, last: old.me.last, g: old.me.g, age: old.me.age, av }, birthYear: old.birthYear, y: old.year, n: totalObras(old), aw: (a && a.awards) || 0, w: w.map(x => [x[H_], x[Y_]]), cn: { w, el: el2, ct: old.cn.ct, dr: {}, ag: old.cn.ag, us: '', av: (old.cn.av || []).slice(0, 3) } };
  } catch (e) { console.error('cinema herdeiro', e); }
}, 60);

B.addMenu('me', { id: 'cn_me', order: 58, prison: true, item: G => tem(G) ? { icon: '🧱', t: 'A parede de cartazes', s: `${pl(totalObras(G), 'trabalho', 'trabalhos')} de ${B.g('ator', 'atriz')}`, go: true, busca: 'cinema novela filme cartaz poster atuação filmografia', fn: () => UI().push(() => viewParede()) } : G.cn && G.cn.pai ? { icon: '🖼️', t: `Os cartazes de ${G.cn.pai.me.first}`, s: 'A parede que você herdou', go: true, busca: 'cinema novela filme cartaz poster', fn: () => UI().push(viewPai) } : null });

// a velha cena do tapa agora acontece uma vez, e só para quem trabalhou no último ano
(() => { const e = B.EVENTS.find(x => x.id === 'x_novela_cena'); if (!e) return; const c0 = e.cond; e.once = true; e.cond = G => c0(G) && G.me.age >= 16 && G.career.act.last != null && G.year - G.career.act.last <= 1; })();

// o "figurante" das histórias antigas também ganha cartaz
const mem0 = B.memory;
B.memory = function (t, i, p) {
  const r = mem0.apply(this, arguments), m = /^(?:Virou protagonista do filme|Estrelou) "([^"]+)"/.exec(String(t || ''));
  if (m && B.G && !B.G.dead) try { const G = B.G, c = cn(G); if (!c.w.some(w => String(w[H_]).split('|')[1] === m[1])) { const bom = /^Virou/.test(t), am = /Amor/.test(m[1]); guardaAv(G); const w = [`x|${m[1]}|${am ? 'rom' : 'com'}|${am ? 'boleto' : 'pao'}|${bom ? 'Ontem, na fila. Hoje, no cartaz.' : 'Uma padaria de clichês.'}|f|avental`, 'L', 3, G.year, bom ? 86 : 14, bom ? 92 : 61, rnd(0, 9999), -1, escolheColega(G, null), bom ? 0 : F.cult, 1, 0]; c.w.push(w); enxuga(c); julga(G, w); } } catch (e) { console.error('cinema memória', e); }
  return r;
};

B.DEATH.push({ id: 'cn', order: 45, html: G => {
  if (!tem(G)) return ''; try {
    const c = cn(G), l = melhores(G, G.cn.w.length >= 6 ? 6 : 3).sort((a, b) => a[Y_] - b[Y_]), R = resumo(G), f = l.filter(w => w[Q_] >= 0 && w[P_] !== 'X' && hist(w[H_]).v !== 'c').map(w => c.ct.map((x, k) => fraseCritica(G, w, k))).flat().sort((a, b) => b.nota - a.nota)[0];
    return `<div class="cn-wall cn-dt"><p class="cn-ph">A parede de ${esc(G.me.first)}: ${esc(pl(R.n, 'trabalho', 'trabalhos'))}</p><div class="cn-grid">${l.map((w, i) => `<div class="cn-po" style="--r:${gira(i + 1)}deg">${imagem(G, w)}</div>`).join('')}</div>${f && f.nota >= 60 ? `<p class="cn-vaz" style="padding:14px 6px 0">“${esc(f.t)}”<br>${esc(f.n)}</p>` : ''}<button type="button" class="cn-bt">📤 Salvar a parede</button></div>`;
  } catch (e) { console.error('cinema fim', e); return ''; }
}, mount: (el, G) => { const b = el.querySelector('.cn-bt'); if (b) b.onclick = () => { B.sfx && B.sfx('tap'); salvaParede(G, b); }; } });

// para testes e para os outros pacotes: B.sys.cinema.obras(G) → [{ t, ano, v, papel, q, premio }]
CN.obras = (G = B.G) => tem(G) ? G.cn.w.map(w => ({ t: tit(G, w), ano: w[Y_], v: VEI[hist(w[H_]).v].n, papel: tipoPapel(w), desc: papelTxt(G, w), q: w[Q_], pub: w[Q_] < 0 ? '' : publico(w), premio: !!(w[F_] & F.ouro), cult: !!(w[F_] & F.cult), w })) : [];
CN._ = { HIST, DIR, CRIT, GRAVA, HEROIS, SEQ, hist, estreia, novoConvite, fecha, pontos, podeSubir, nivel, viewObra: k => viewObra(k), viewCaderno, viewDirigir, viewPai, publico, fraseCritica, imagem, dadosCartaz };
})();
