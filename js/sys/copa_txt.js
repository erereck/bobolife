/* BoboLife — ano de Copa (1 de 3): os textos. Prefixo kp_ · estado em G.kp (veja copa.js).
   Ordem de carga: copa_txt.js → copa_arte.js → copa.js, depois de futebol.js, vidas.js, holidays.js, kids.js e raiz.js e antes de ese.js.

   {m|f} escolhe pelo gênero de quem está na figurinha · {pais} o país de quem está nela
   Nas cenas do diário: {o} e [m|f] pelo gênero de quem joga · {H} o craque da edição · {PAR} {FILHO} {AMIGO} gente da vida (a cena só sai se existir) */
'use strict';
(function () {
const B = window.B;
if (!B || !B.sys) return;
const KP = B.sys.copa = B.sys.copa || {};
const T = KP.T = {};
const L = s => s.trim().split('\n').map(x => x.trim()).filter(Boolean);

// ======================================================================
// QUEM ESTÁ NO ÁLBUM
// ======================================================================
T.NM = 'Tico Varal|Zé Bonança|Nando Carretel|Juca Pimenta|Beto Marola|Gil Tamborim|Vado Serrote|Dudu Cachoeira|Léo Goiabada|Téo Martelo|Toninho Mola|Rui Chaleira|Miro Lanterna|Nico Bigorna|Dinho Telhado|Vital Parafuso|Xande Geladeira|Biro Cadarço|Guga Varanda|Tadeu Trovoada|Caco Ladrilho|Lico Moringa|Neno Catraca|Ivo Quebra-Mola'.split('|');
T.NF = 'Dani Varanda|Bia Relâmpago|Lu Maré|Tina Carrossel|Nanda Pipa|Jô Escada|Rê Garoa|Cida Bicicleta|Mila Catavento|Duda Sereno|Tetê Farol|Ju Chuveiro|Gabi Ladeira|Vivi Compasso|Malu Estilingue|Nena Bússola|Sol Maçaneta|Carol Tijolo|Lia Quintal|Zezé Cortina|Lica Moringa|Tati Relógio|Quel Samambaia|Bel Dobradiça'.split('|');
T.FM = 'Vanderlei Pontes|Osmar Batista Filho|Claudiomiro Paz|Edivaldo Rolim|Gilvan Torres Neto|Adenilson Prata|Jurandir Salles|Reinaldo Quintão'.split('|');
T.FF = 'Rosângela Pontes|Marilene Prata|Ivonete Rolim|Jussara Quintão|Neide Salles|Elizângela Paz|Dalva Torres|Sueli Batista'.split('|');
T.LM = 'Nhô Canhoto|Baltazar Trivela|Zequinha Bigode|Dorival Meia-Lua|Almirante Sete|Waldemar do Trilho|Chico Barbante|Olegário Gaveta|Juvenal Poeira|Nestor Guarda-Chuva|Agenor Sanfona|Tonho Lampião|Quincas Folhinha|Belarmino Rosca'.split('|');
T.LF = 'Zica Canela|Irene Foguete|Nair Pólvora|Odete Três Toques|Lourdes Varredora|Aurora Pé de Ferro|Carmela Tamanco|Filó Ventania|Hilda Meio-Fio|Jandira Rebote|Tereza Bomba|Alzira Pontual|Iolanda Trincheira|Guiomar Assobio'.split('|');

T.JOG = L(`
Corre dez quilômetros por jogo. Três são atrás do juiz.
Cobra escanteio olhando para o lado errado. Dá certo.
Ganhou a camisa 10 no palitinho e não devolveu.
Chora no hino dos outros também.
Joga de meia furada desde a estreia. A estreia foi boa.
Só sabe um drible. Ninguém descobriu qual.
Fez gol contra no casamento do técnico.
Promete uma casa para a mãe em toda entrevista. A mãe já tem quatro.
Amarra a chuteira quando não sabe a resposta.
Nunca perdeu um pênalti. Nunca bateu um.
Comemora antes. Às vezes, bem antes.
Dorme no ônibus, no avião e, uma vez, no banco.
Treina falta com o cesto de roupa suja.
Tem {um irmão gêmeo|uma irmã gêmea} na arquibancada. Tomara que na arquibancada.
Aprendeu a chutar num portão. O vizinho ainda cobra.
Pede desculpa depois de cada falta, por escrito.
Corta o próprio cabelo. Pela foto, dá para notar.
Diz que o segredo é feijão. Não diz qual.
Joga melhor com chuva. Torce por nuvem.
Cumprimenta a trave antes do jogo. A trave já retribuiu duas vezes.
Trocou de camisa com um adversário e, por engano, de ônibus.
Levou cartão vermelho por elogiar o juiz com ironia.
O chute passa a 120 por hora. O gol costuma ficar em outro lugar.
Fala três línguas e cala nas três.
Começou no gol, foi para a zaga, está subindo.
Jura que a bola falou com {ele|ela} uma vez.
Comprou um videogame para jogar com {ele mesmo|ela mesma}. Perde.
Passa a mão na grama e faz que sim com a cabeça.
Nasceu durante uma prorrogação. Demorou, claro.
Tem medo de mascote. O desta Copa é alto.
Só usa a chuteira da sorte. É número 38. {Ele|Ela} calça 41.
Cabeceia de olho fechado e mira de memória.
Na concentração, apaga a luz de todo mundo às nove.
Discute com o bandeirinha em nome dos dois times.
Autografou um gesso e depois o resto do hospital.
Bateu um lateral que virou gol. Não valeu. {Ele|Ela} conta como se valesse.
Tem a perna esquerda no seguro. A direita foi recusada.
Mora com a avó, que escala o time.
Ganhou o apelido num tombo. Não conta qual tombo.
O passe é bonito. Quem recebe é que precisa querer.
Sabe a escalação de todas as Copas, menos a desta.
É {primo|prima} de alguém que você conhece. Todo mundo é.
Chegou {atrasado|atrasada} para a foto. Esta é a segunda tentativa.
Piscou. A gráfica disse que não dava mais tempo.
Levou cartão amarelo em jogo beneficente.
Corre de um jeito que o departamento médico estuda.
Bebe água da mesma garrafa desde os 12 anos. Já pediram para trocar.
Acha que impedimento é opinião.
Defende bem, ataca bem e estaciona muito mal.
Faz gol e aponta para a mãe na arquibancada. A mãe está em casa.
Treinou o ano inteiro um drible que a regra proíbe.
{O mais novo|A mais nova} do grupo. Carrega os coletes e as culpas.
{O mais velho|A mais velha} do grupo. Chama o técnico de menino.
Ficou {famoso|famosa} por um gol de costas. Estava indo embora.
Toca cavaquinho. A pedido do elenco, longe.
Foi {reprovado|reprovada} em 11 peneiras. Guarda os 11 nomes.
O joelho avisa quando vai chover. Acerta mais que o jornal.
Tem um pacto com a segunda trave. É lá que {ele|ela} aparece.
Faz a melhor cera do continente. Já dormiu numa cobrança de falta.
Nunca reclama. Anota.
Come cinco bananas por jogo. Uma é no intervalo.
Nunca pisou na linha para entrar em campo. Uma vez, deu a volta no estádio.
Batizou a filha de Vitória e o cachorro de Empate.
Está na quarta Copa e na primeira chuteira.
O cabelo tem contrato próprio.
Cai tão bem que uma companhia de dança mandou proposta.
Sabe de cor o número do ônibus que pegava para treinar. Às vezes ainda pega.
Fez o gol da classificação e, no mesmo dia, lavou a louça.
Joga sem óculos por opção. O passe também é por opção.
Joga com a 5, gosta da 8 e responde quando chamam a 11.
Respira fundo antes da falta. A barreira respira junto.
O chute de longe é bom. De perto, {ele|ela} pensa demais.
Fez um ano de fisioterapia e voltou mais {alto|alta}. Ninguém explica.
Levou a própria panela para a concentração.
Acena para o helicóptero da transmissão. Já tropeçou por isso.
Tem 41 tatuagens. Uma é uma lista de compras.
Marca tão em cima que sabe o que o rival almoçou.
Ninguém lembra de um jogo ruim {dele|dela}. Nem de um jogo.
Estudou engenharia até o quinto período. A barreira {dele|dela} tem alicerce.
Perdeu um gol sem goleiro. O vento estava contra, e a família também.
Ri {sozinho|sozinha} durante o hino. Ninguém teve coragem de perguntar.
Chegou à Copa de carona com o roupeiro.
Bateu uma falta que o radar da avenida multou.
Quando sai do campo, agradece ao campo.
Pediu a camisa do adversário antes do jogo, para ir adiantando.
Tropeçou na apresentação, na estreia e nesta foto.
Só dá entrevista andando. Tem repórter que emagreceu.
Tem mais gol de barriga que de cabeça. Diz que é estudo.
O pai queria que fosse dentista. No vestiário, atende.
Fez um gol tão bonito que o goleiro pediu a gravação.
Reza a escalação do rival de trás para a frente. Está decorando.
Já jogou com o número colado com fita. Era este.`);

T.GOL = L(`
Defende pênalti olhando nos olhos. No resto do jogo, pede ajuda.
Fala com a trave. Diz que ela é boa ouvinte.
Levou um frango na estreia e deu nome a ele: Geraldo.
{Goleiro|Goleira} reserva há três Copas. Conhece o banco pelo rangido.
Grita “minha!” até no supermercado.
Nunca soltou uma bola. Nem a do menino que pediu.
Sempre adivinha o canto. Do jogo seguinte.
Está na ponta do pé nesta foto. Repare.
Fez um gol de tiro de meta. O vento nunca recebeu o crédito.
Abraça a bola como quem segura um sobrinho.
Levou só dois gols na eliminatória. Fala deles toda noite.
Organiza a barreira, o ônibus e o jantar.
A luva é da sorte. O cheiro também tem anos de casa.
Dorme de braços abertos. Divide quarto com quem cai menos.`);

T.FORA = L(`
Tem uma praça com o nome {dele|dela} em {pais}. Pequena, com um banco.
A narração leva o primeiro tempo inteiro para dizer o sobrenome.
Veio do frio e pediu para jogar no sol. Mudou de ideia aos 12 minutos.
Aprendeu português vendo novela. Xinga o juiz com elegância.
Eliminou a gente uma vez e mandou cartão de Natal.
Ninguém aqui sabe pronunciar. Todo mundo aqui já sofreu.
Diz que não é pessoal. A gente acha que é.
Toma chá no intervalo e volta com raiva.
Joga de luva em pleno verão.
Tem uma estátua em {pais}. Estão pensando em consertar o nariz.
Nunca sorri. Para esta foto, contrataram um palhaço.
Comemora gol ajeitando a meia.
Joga por {pais} e vende imóveis às terças.
Fez três gols na gente. Muita casa cola esta de cabeça para baixo.
Cobra falta com régua.
Errou o pênalti que classificou a gente. Aqui, almoça de graça.
Corre como quem esqueceu o fogo ligado.
Marcou o nosso camisa 10 por 90 minutos. Ficaram amigos por falta de opção.
Tem mais de dois metros. A figurinha foi negociada.
Chuta com as duas pernas, às vezes ao mesmo tempo.
Pediu para sair sem número. Saiu sem o pedido.
Levantou a taça uma vez e não queria devolver.
Ajuda o adversário a levantar. Foi {ele|ela} quem derrubou.
Faz embaixadinha com qualquer coisa redonda. Um museu pediu o globo de volta.
A torcida canta uma música de 11 minutos sobre {ele|ela}. Os últimos quatro são só palma.
Assobia enquanto marca. É pior que falta.
Veio conhecer o Brasil e ficou preso no trânsito. Considera que conheceu.
Em {pais}, é {tímido|tímida}. Em campo, também, e é aí que mora o perigo.`);

T.LEN = L(`
Fez o gol mais bonito da história. Ninguém filmou, e dezessete pessoas juram.
Jogava de boina. A bola respeitava.
Bateu uma falta em 1938 que ainda está subindo.
Jogou uma final com o pé quebrado. Era o do juiz.
Ganhava, por jogo, dois frangos e uma carona.
Inventou a bicicleta. A patente saiu no nome do cunhado.
Driblou o mesmo zagueiro 14 vezes e pediu desculpa em cada uma.
Só existe uma foto. Nela, {ele|ela} está saindo.
Parou aos 44 porque a mãe pediu. Ela tinha 90.
Marcou 1.003 gols, contando os do quintal.
A chuteira está num museu. O museu fica na casa {dele|dela}.
Defendeu três pênaltis com o mesmo joelho. O joelho se aposentou primeiro.
Foi {proibido|proibida} de jogar na praia por vantagem injusta.
Nunca deu entrevista. Deixou um bilhete: “Foi bom”.
Alguém da sua rua jura que namorou {ele|ela}. Toda rua tem alguém.
Chegava de bonde, fazia três e voltava de bonde.
A estátua ficou parecida com o prefeito. O prefeito diz que é coincidência.
Perdeu uma final e ganhou a simpatia do mundo. Trocaria.
O rádio narrava o gol {dele|dela} antes. Nunca errou.
Jogou uma vez contra um time de 12. Percebeu no ônibus.
Fez gol olímpico num campo sem escanteio.
Treinava chutando laranja. A família nunca mais tomou suco em paz.
Vendeu a medalha para comprar uma geladeira. A geladeira ainda funciona.
Comemorava tirando o chapéu. Jogava de chapéu para isso.
Tinha o drible tão curto que cabia num elevador.
Aprendeu a ler na súmula.`);

// craques das suas vidas passadas ({b} nasceu, {d} morreu, {a} idade)
T.PAS = L(`
Viveu {a} anos. Você tem certeza de que conhece esse rosto de algum lugar.
Quem viu jogar diz que você coça a cabeça do mesmo jeito.
Antes do jogo, ficava {parado|parada} no corredor, como quem já tinha vivido aquilo.
Nasceu em {b}, virou lenda e figurinha. A figurinha demorou mais.
A foto é antiga. O olhar é de quem deixou alguma coisa para você terminar.
A sua mão tremeu na hora de colar esta. Nas outras vinte e três, não.
Sempre que esta sai, alguém na sala diz o seu nome sem querer.
O goleiro que levou o último gol {dele|dela} ainda fala bem.
De {b} a {d}. Dizem que pediu para voltar.`);

// a figurinha que falta: a mesma pessoa a vida inteira, envelhecendo de quatro em quatro anos
T.FAL = [
  ['Promessa', 'Dizem que vai longe. Do pacotinho, já foi.'],
  ['Titular', 'Joga em todas. Só não sai em pacotinho.'],
  ['{Capitão|Capitã}', 'Levanta a taça, a moral e o preço desta figurinha.'],
  ['{Veterano|Veterana}', 'Última Copa, {ele|ela} jura. Já jurou.'],
  ['{Auxiliar técnico|Auxiliar técnica}', 'Largou a chuteira, ganhou um apito e continua difícil.'],
  ['{Técnico|Técnica}', 'Convocou todo mundo deste álbum. Ninguém encontrou {ele|ela}.'],
  ['Comentarista', 'Fala de todas as figurinhas. Da própria, só de ouvir falar.'],
  ['{Embaixador|Embaixadora} da Copa', 'Viaja o mundo dando autógrafo em foto dos outros.'],
  ['Nome de estádio', 'O estádio existe. A figurinha, há controvérsias.'],
  ['Homenagem', 'Tiragem pequena. Claro.'],
  ['Estátua', 'Nem a estátua parou quieta para a foto.']
];

// ======================================================================
// COISAS DA COPA
// ======================================================================
const M3 = s => L(s).map(x => x.split(' ~ '));
T.MAS = M3(`
🐹 ~ Capivaldo ~ Só aceitou o cargo porque tinha lago.
🥔 ~ Batatinha Raiz ~ Quem veste a fantasia sai três quilos mais leve.
🌵 ~ Espinho ~ Abraçou todo mundo na abertura. Foram 40 curativos.
🧦 ~ Meião ~ Perdeu o par na abertura.
🐓 ~ Galo Reserva ~ Canta às quatro da manhã, no horário do jogo.
🦥 ~ Já Vai ~ Chegou à abertura durante a semifinal.
🌽 ~ Milharal Júnior ~ Estourou com o calor do estádio.
🐢 ~ Ligeirinha ~ Nome escolhido por votação popular. O povo estava bravo.
🧀 ~ Meia Cura ~ Derreteu na cerimônia. Fingiram que era de propósito.
🐙 ~ Oito Assistências ~ Bate palma quatro vezes por gol.
🦔 ~ Furabola ~ Proibido de chegar perto da bola.
🥥 ~ Coquinho ~ Caiu de uma altura segura, segundo a organização.
🐊 ~ Sorriso ~ Ninguém quis tirar a primeira foto.
🐧 ~ Fraque ~ O mais bem vestido e o primeiro a escorregar.
🗿 ~ Seu Pedra ~ O mascote mais barato da história das Copas.
🐝 ~ Zum ~ Picou o presidente da organização, ao vivo.
🦜 ~ Repete ~ Xingou o juiz na abertura. Aprendeu no treino.
🐌 ~ Contra-Ataque ~ Ainda está dando a volta olímpica da Copa passada.
🐐 ~ Dona Cabra ~ Comeu o sorteio dos grupos.
🧊 ~ Gelinho ~ Fez sol. Durou até as onze.
🦆 ~ Pato Rouco ~ Cantou o hino. Pediram para não repetir.
🍞 ~ Pão Dormido ~ Escolhido em cima da hora, dá para ver.`);
T.EST = M3(`
🏟️ ~ Estádio Sem Cobertura ~ A cobertura chega depois da Copa.
🏟️ ~ Arena do Último Prego ~ Inaugurada quarenta minutos antes da abertura.
🏟️ ~ Estádio Bem Ali ~ Fica a 40 quilômetros do estacionamento.
🏟️ ~ Arena Meia-Entrada ~ Tem uma arquibancada só. A outra era inteira.
🏗️ ~ Estádio da Obra ~ O guindaste ficou. Hoje é camarote.
🌫️ ~ Gigante da Neblina ~ Ninguém viu o primeiro gol. O telão também não.
🏟️ ~ Estádio Eco ~ Você grita “gol” e ele devolve, com atraso.
🏟️ ~ Arena Geladeira ~ O ar-condicionado ganhou dois jogos.
🏟️ ~ Estádio Redondo ~ É quadrado. Erraram a placa, e ficou.
🏟️ ~ Vento Encanado ~ Todo chute do primeiro tempo volta no segundo.
🏟️ ~ Estádio da Ponte ~ Falta a ponte.
🏟️ ~ Arena Silêncio ~ Vizinhança exigente. Gol, só até as dez.`);
T.BOL = M3(`
⚽ ~ Redondinha ~ Foram oito meses e duas consultorias para chegar ao nome.
⚽ ~ Saboneta ~ Os goleiros fizeram um abaixo-assinado. Escorregou da mão.
⚽ ~ Maria Torta ~ Faz curva até parada.
⚽ ~ Professora ~ Cheia de razão.
⚽ ~ Perereca ~ Quica no gramado, na trave e na opinião pública.
⚽ ~ A Nova ~ Igual à anterior. Custa o dobro.
⚽ ~ Lua Cheia ~ Tem goleiro que uiva.
⚽ ~ Teimosa ~ Testada em túnel de vento. O vento pediu revanche.
⚽ ~ Batatinha Quente ~ Ninguém quer ficar com ela aos 45.
⚽ ~ Sincera ~ Vai exatamente para onde foi chutada. Um escândalo.`);
T.COI = M3(`
🐕 ~ O cachorro que entrou em campo ~ Driblou seis. Foi eleito o melhor do jogo.
📺 ~ A cabine do replay ~ Quatro minutos olhando. Era lateral.
🚩 ~ A bandeirinha ~ Levantou. Depois pensou por quê.
🌭 ~ O lanche do estádio ~ Custa o mesmo que o ingresso. Vem com menos pão.
🎺 ~ A corneta do 14B ~ Proibida em 31 países. Entrou no casaco.
🪑 ~ O banco de reservas ~ Viu mais futebol que todo mundo neste álbum.
🚌 ~ O ônibus da delegação ~ Errou o hotel. Desfilaram sem querer.
📋 ~ A prancheta ~ De um lado, o esquema tático. Do outro, a lista do mercado.
🎤 ~ A entrevista coletiva ~ Durou 40 minutos. A resposta foi “um jogo de cada vez”.
👋 ~ A faixa “Mãe, tô aqui” ~ A mãe trocou de canal.
⏱️ ~ Os acréscimos ~ Sete minutos. Ninguém sabe de onde vieram.
👔 ~ O homem de terno no gramado ~ Ninguém da organização sabe quem é.
🥅 ~ A trave esquerda ~ Salvou o time duas vezes e não foi convidada para a festa.
💧 ~ A garrafinha do goleiro ~ A cola dos pênaltis estava nela. Molhou.
🎟️ ~ O cambista ~ Vende esta figurinha por três.
🦵 ~ A canela ~ Fez mais gol que muita gente famosa.
🔢 ~ A placa de substituição ~ É a única que sobe todo jogo.
🥁 ~ A charanga ~ Sabe uma música. Toca bem.
👵 ~ A torcedora de 97 anos ~ Viu todas as Copas. Não está gostando desta.
🌱 ~ O gramado ~ Importado. Estranhou a comida.
🚽 ~ O intervalo ~ Quinze minutos em que o país inteiro vai ao banheiro.
📻 ~ O radinho ~ Está oito segundos na frente da sua televisão.
📅 ~ A tabela ~ Preenchida a caneta até as oitavas. Depois, a lápis.
🙈 ~ O torcedor que não olha ~ Assistiu à Copa inteira de costas.
🪙 ~ A moeda do sorteio ~ Caiu em pé uma vez. Ninguém comenta.
🕊️ ~ A pomba da abertura ~ Soltaram 200. Uma ficou até a final.
🍊 ~ A laranja do intervalo ~ Titular absoluta desde 1930.
🧤 ~ A luva perdida ~ Está na trave até hoje, dando tchau.
📸 ~ O fotógrafo atrás do gol ~ Levou onze boladas. Saiu uma foto boa.
🧹 ~ Quem varre o confete ~ Ficou até quarta-feira. Merecia medalha.`);
T.TAC = L(`
Brilha no escuro. Já iluminou um quarto num apagão.
É a única que ninguém cola sem lavar a mão.
Todo mundo passa o dedo. Já está meio apagada em 40 países.
A taça pesa seis quilos. A figurinha pesa mais.
No recreio, vale duas. Com choro, três.
Olhando de lado, aparece o seu rosto segurando a taça.
Impressa com sobra de papel de bombom.
Se riscar com a unha, dá azar por quatro anos. Está riscada.`);

// você, convocado de verdade ({cid} cidade)
T.VOCE = L(`
Pediram para você sorrir na foto. Você já estava sorrindo havia um ano.
O fotógrafo disse “natural”. Você nunca mais ficou natural.
Nome certo, número certo, cabelo discutível.
Peso e altura conferem. O resto é responsabilidade da gráfica.
Numa banca longe daqui, alguém disse “essa eu já tenho”. Era você.
Um menino trocou você por um chiclete. Depois pediu de volta.
Num quarto em {cid}, você está na parede, preso com fita, do lado do dever de casa.`);
T.VOCER = L(`
Você tirou você. De novo. Ninguém na mesa quis trocar.
Repetida: você. Dá para fazer um time inteiro só de você, e já ofereceram menos.
Você outra vez. O moço da banca perguntou se era brincadeira.`);
// você no lugar de quem falta (gráfica da esquina ou canetinha)
T.INT = [
  ['Camisa 10', '10', '🔟', 'Camisa 10 e [capitão|capitã]. Na sua gráfica, quem convoca é você.'],
  ['[Goleiro|Goleira] reserva', '22', '🧤', 'Nunca entrou. Também nunca levou gol.'],
  ['Gandula', '0', '⚽', 'Quem mais toca na bola em todos os jogos.'],
  ['[Técnico|Técnica]', '!', '📋', 'Grita desde os cinco anos. Faltava só o cargo.'],
  ['[Torcedor|Torcedora]', '♥', '📣', 'Posição: sofá. Altura: depende do lance.']
];

// ======================================================================
// PACOTINHO, TROCA E BAFO
// ======================================================================
T.PEDE = L(`
Você fez um desenho de um pacotinho e deixou na porta da geladeira. Entenderam.
{R} perguntou se você preferia figurinha ou sobremesa. Você respondeu antes do “ou”.
Você prometeu comer tudo o que tivesse no prato. Tinha jiló.
{R} disse não, foi à rua e voltou com um pacotinho. Disse que tinha achado.
Você apresentou um gráfico. O gráfico era um rosto triste.
Você achou uma moeda no sofá. {R} completou o que faltava, que era quase tudo.
{R} deu, desde que você contasse quantos já foram. Você errou a conta de propósito.
Você se ofereceu para ir comprar o alho. Voltou com o troco em pacotinho e sem o alho.
{R} disse que este era o último. O anterior também era o último.
Você varreu a sala, a varanda e um pedaço da rua. Valeu um pacotinho.
{R} comprou para você e abriu no caminho. Jura que só olhou.
Saiu do dinheiro do pão. O pão veio menor.
Você ficou quinze minutos em silêncio na frente da banca. Funcionou.
{R} trocou um pacotinho por três dias de cama arrumada. Ainda faltam os três dias.
Você tirou 8 e pediu em pacotinhos.`);
T.NEGA = ['Agora acabou de verdade. {R} escondeu a carteira e apontou para as repetidas.', '{R} disse que figurinha também se troca, que foi assim que o mundo começou.', '{R} mostrou a conta do mercado e a da banca, uma do lado da outra. Você entendeu.', '{R} disse que a banca fechou. Da janela dava para ver a banca aberta.', '{R} ofereceu uma banana. Foi a resposta inteira.'];
T.COMPRA = L(`
O homem da banca perguntou se a criança estava gostando. Você disse que ele estava falando com a criança.
Você prometeu abrir só em casa. A casa fica a duas quadras. Os pacotinhos não chegaram.
Um senhor atrás de você na fila pediu o mesmo. Ninguém se olhou.
Você pagou em moedas, para parecer menos.
Você escondeu os pacotinhos dentro do jornal. O jornal de hoje você não leu.
A banca pôs uma cadeira do lado de fora. Tem três adultos em pé em volta dela, rasgando.
Você jurou que era o último dinheiro do mês. Era dia sete.
O homem da banca soprou os pacotinhos, para dar sorte. Cobrou o mesmo.
Você escolheu pelo peso, de olhos fechados. A fila respeitou.
Você abriu um por um na fila do banco. Chamaram a sua senha duas vezes.
Você disse que era presente. Perguntaram para quem, e você disse o seu nome.
Você desceu para levar o lixo. Voltou com quatro pacotinhos e o lixo.
A moça da banca já separa o seu troco.
Você foi comprar pão. Voltou sem o pão.
Você disse que era para uma criança. A moça da banca concordou devagar.
Abriu na calçada mesmo, encostad{o} no poste.
O homem da banca perguntou quantos. Você disse um e mostrou três dedos.
Você rasgou o pacote com o dente, como um profissional.`);
// a partir do terceiro álbum, a banca já conhece você
T.COMPRAV = L(`
“De novo você?”, disse o homem da banca. Ele falou igual na Copa passada.
A banca já tinha separado quatro. Só faltava você chegar.
A banca mudou de dono. No balcão ficou um bilhete: “essa pessoa compra de quatro em quatro”.
Quem atende agora é a filha do dono. “O meu pai falava de você”, ela disse, já pegando os pacotinhos.
Você disse que nesta Copa ia só olhar. A banca inteira riu, até quem estava lendo.
Reformaram a banca. O seu lugar no balcão continua gasto.`);
T.ABRE = L(`
Cheiro de tinta nova. Esse você já conhece.
A capa mudou. O barulho é o mesmo.
Você lavou as mãos antes. Desta vez, as duas.
Vinte e quatro quadrados vazios. De novo.
Dizem que nesta Copa o papel é melhor. Dizem isso em toda Copa.
Você prometeu que o da Copa passada era o último. O da Copa passada está ouvindo.`);
T.CAIXA = 'Você mandou comprar a caixa fechada. Foram 80 pacotinhos numa noite, a sala coberta de papel, e o álbum inteiro colado antes da meia-noite. Quase inteiro. Falta uma.';

// quem troca com você. c: quantas repetidas pede · v: quantas dá · jeito: 'torto' = já vem colada no álbum, torta
T.TROCA = {
  primo: { c: 5, v: 1, a: ['{N} não troca por menos de cinco. Já ofereceram uma bicicleta.', '{N} espalhou as {dele|dela} no chão, em ordem, e pediu para ninguém respirar em cima.', '{N} diz que a oferta é boa e pede mais duas.'],
    d: ['Foram cinco por uma. {N} contou duas vezes, molhando o dedo.', 'Fechado com aperto de mão. {N} limpou a mão na calça, antes e depois.', '{N} aceitou e perguntou se você queria recibo.', 'Cinco por uma, com testemunha. A testemunha ficou com uma, de comissão.'] },
  avo: { c: 0, v: 3, torto: 1, a: ['{N} achou as suas figurinhas em cima da mesa e quer ajudar.', '{N} pôs os óculos e pediu a cola.', '{N} tem três pacotinhos no bolso do casaco e uma ideia.'],
    d: ['{N} não entendeu a parte de trocar. Colou três direto no seu álbum, todas tortas. Uma ficou de cabeça para baixo, e é a que você mais gosta.', '{N} usou cola de sapateiro. Estão tortas, uma está de ponta-cabeça, e vão durar mais que o álbum.', '{N} colou três do jeito {dele|dela} e beijou cada uma. Uma está de cabeça para baixo. Ninguém vai mexer.', '{N} colou três e escreveu o número de novo por cima, à caneta, porque achou o impresso pequeno. Estão tortas e muito bem numeradas.', '{N} deu cinquenta centavos e três figurinhas, tudo embrulhado no mesmo lenço. Colou sem abrir os óculos.'] },
  pais: { c: 2, v: 1, a: ['{N} pode levar as suas repetidas para o trabalho.', '{N} diz que tem um colega com pasta, planilha e tudo.', '{N} conhece alguém que conhece alguém.'],
    d: ['{N} voltou do trabalho com uma nova e uma inimizade na contabilidade.', '{N} trocou na fila do banco. A fila andou e ninguém viu.', '{N} trocou com um homem de crachá, que ficou emocionado.', '{N} trocou com o porteiro da firma. Agora os dois almoçam no mesmo horário.', '{N} trouxe a figurinha dentro do crachá, para não amassar.'] },
  amigo: { c: 1, v: 1, a: ['{N} troca uma por uma, sem conversa.', '{N} só tem uma que você não tem, e sabe disso.', '{N} quer a sua mais amassada. Não explicou.'],
    d: ['Uma por uma, sem conferir. Amizade é isso.', '{N} trocou e, meia hora depois, quis destrocar. Já estava colada.', '{N} levou a repetida e deu um abraço de troco.', '{N} disse que essa valia por duas. Você disse que a amizade também. Ficou uma por uma.', 'Trocaram no portão, de longe, como dois espiões. A rua inteira viu.'] },
  firma: { c: 3, v: 1, a: ['{N} abriu a gaveta do escritório. Não tem um documento ali.', '{N} marcou uma reunião de trinta minutos com você. Assunto: “repetidas”.', '{N} troca no café, de pé, olhando para os lados.'],
    d: ['Três por uma. {N} pôs na planilha e congelou a primeira linha.', 'Negócio fechado na copa, do lado do café. A ata não registra.', '{N} disse que é para o filho. {N} não tem filho.', 'Três por uma. {N} deu baixa no estoque e pediu para não comentar perto do chefe.'] },
  par: { c: 0, v: 1, a: ['{N} acha que isso é coisa de criança. Tem oito no bolso.', '{N} achou uma no chão do ônibus e guardou para você três dias.', '{N} aceita trocar por uma semana de louça.'],
    d: ['{N} entregou a figurinha e a condição: a louça é sua até a final.', '{N} colou no espelho do banheiro para você achar de manhã.', '{N} fingiu que não ligava e ficou até você colar.', '{N} pôs a figurinha embaixo do seu prato. Nunca se jantou tão depressa.'] },
  filho: { c: 4, v: 1, a: ['{N} cobra taxa. É da família, mas negócio é negócio.', '{N} pôs as repetidas em fila e chamou você pelo nome completo.', '{N} avisou que o preço sobe depois do lanche.'],
    d: ['{N} te explicou o valor de mercado de cada uma. Você perdeu quatro e saiu com orgulho.', 'Quatro por uma. {N} guardou as suas num pote com cadeado.', '{N} fez cara de pena e aceitou. Você reconhece a técnica: é sua.', '{N} pediu para você assinar um papel com as regras da troca. Você não leu, e agora a sexta-feira é de {N}.'] },
  banca: { c: 4, v: 1, a: ['Na banca, um homem de pochete guarda as {dele|dela} numa pasta, em ordem de sofrimento.', 'Na praça, sábado de manhã, quarenta adultos trocam figurinha muito sérios.', 'Uma menina de oito anos está atendendo na escada da igreja. Tem senha.'],
    d: ['Quatro por uma, sem sorriso. Profissional.', 'Fecharam em pé, no meio dos outros. Teve gente que veio olhar.', 'Você saiu com a que queria e com a sensação de ter perdido alguma coisa.', 'Você esperou a vez atrás de um rapaz com uma mala. Quatro por uma. Ele ainda está lá.', 'Veio dentro de um envelope, com a data. Quatro por uma e um aceno de cabeça.'] }
};
// só para quem tem 23
T.RARA = { a: ['{Um homem|Uma mulher} de pochete tem {F}. Abriu a pasta, mostrou e fechou.', '{Um homem|Uma mulher} de pochete disse o nome de {F} sem mexer a boca.', '{Um homem|Uma mulher} de pochete encostou no poste. O preço está nos dedos: nove.', 'A pochete daquela esquina tem três zíperes. {F} mora no do meio.'], ok: ['Nove repetidas em cima do capô de um carro, uma por uma. {F} veio num plástico, dentro de outro plástico. Você não respirou até em casa.', 'A pochete abriu com barulho de cofre. Foram nove repetidas, e {F} veio. Ninguém se despediu.', 'Contaram as nove duas vezes, embaixo de uma árvore. {F} mudou de mão, e você voltou pelo caminho mais longo, para ninguém seguir.', '{F} estava num envelope com data, hora e temperatura. Você assinou um recibo de nove repetidas.'], no: ['Quando você voltou com as nove repetidas, a banca tinha fechado. A pochete também.', 'Alguém ofereceu dez. Você chegou com as nove a tempo de ouvir o zíper.', 'Choveu dez minutos. A pochete sumiu, e você ficou na calçada com nove repetidas molhadas.', 'A pochete olhou as suas nove, uma por uma, e devolveu. Tinha uma com a ponta dobrada.'] };

T.BAFO = [
  ['Ninguém virou nada, e a sua mão ficou vermelha até a saída. {N} disse que foi vento e guardou {q} das suas.', '{N} bateu uma vez e virou {q} das suas. Você bateu quatorze. O monte nem olhou.', 'Você bateu com força. A mesa sentiu. As figurinhas, não. Foram {q} embora.', '{N} molhou a palma da mão na garrafinha. Não é contra a regra, porque ninguém escreveu a regra. Foram {q} embora.', 'Você virou a mesa, o copo e um guardanapo. {N} virou {q} das suas.', '{N} pediu para você olhar um passarinho. Foram {q} embora. Tinha mesmo um passarinho.'],
  ['Deu briga boa. Você saiu com três e uma história.', 'Você virou umas, {N} virou outras, e tocou o sinal. Os dois juram que estavam na frente.', 'Mão em concha, joelho no chão. Você ganhou três e perdeu a pressa.', 'Ninguém ganhou, ninguém perdeu, e juntou fila para jogar. Você saiu com três.', '{N} pediu tempo para alongar os dedos. Voltou pior. Três para você.', 'Discutiram a regra por dez minutos e jogaram por dois. Você levou três.'],
  ['Você virou o monte. {N} pediu para ver a sua mão, dos dois lados.', 'Juntou gente em volta. Você bateu como quem fecha uma mala, e virou quase tudo.', '{N} soprou, rezou e trocou de lado. Não adiantou. Hoje a mão era sua.', 'Virou tudo de uma vez, com um vento que não estava ali. {N} procurou a janela.', '{N} disse que a próxima valia o dobro, depois o triplo. Você levou tudo e uma carona.', 'Você bateu sem olhar, conversando com outra pessoa. {N} ainda não perdoou a parte da conversa.']
];
T.BAFOA = ['Você e {N} resolveram no par ou ímpar. Saíram duas repetidas e uma nova.', 'Você e {N} tiraram na moeda. Na primeira, ela caiu em pé. Saíram duas repetidas e uma nova.', '{N} propôs pedra, papel e tesoura. Foram onze empates. Saíram duas repetidas e uma nova.'];
T.FULL = L(`
Você pôs o álbum na estante, de frente, e passou a semana passando na frente da estante.
Você ficou com a cola na mão e sem ter o que colar. Colou o polegar.
Você ligou para contar. Do outro lado perguntaram: “parabéns de quê?”
No dia seguinte você foi até a banca por costume e voltou com um jornal.
Alguém perguntou quanto tinha custado. Você mudou de assunto e mostrou {F}.
Você fechou, abriu de novo e conferiu. Continuava completo.
Você saiu para contar para alguém, e qualquer pessoa servia.
A última entrou sem bolha. Fez um segundo de silêncio. Depois você gritou.
Não serve para nada. É a melhor coisa que você fez neste ano.
Você passou a mão na página inteira, devagar, e lembrou de respirar.
{F}, depois de tanto tempo, coube certinho no quadrado.
Você mostrou para a visita, para o carteiro e para um gato.`);
T.FULLI = L(`
O vizinho perguntou em que posição você joga. Você mostrou a página.
As outras vão descolar um dia. A sua levou meio tubo.
Daqui a muitos anos, alguém vai procurar esse nome na escalação.
Não é o que a editora queria, e ficou melhor.
Ninguém reclamou da convocação.
De longe, parece oficial. De perto, parece você.
Quem abre o álbum ri na página 1 e fecha com cuidado.`);

// ======================================================================
// ANOS DEPOIS
// ======================================================================
T.ACHA = L(`
📒 Você foi trocar uma lâmpada e achou o álbum da Copa de {y} em cima do guarda-roupa. A lâmpada ficou para amanhã. Você leu perto da janela.
📒 O álbum da Copa de {y} estava servindo de calço para uma mesa. Você tirou. A mesa balança, e ninguém reclamou.
📒 De dentro do álbum da Copa de {y} caiu um papel dobrado, com uma lista: “faltam 7, 12 e 19”. A letra era sua. Ainda faltam.
📒 Numa arrumação, caiu do armário o seu álbum da Copa de {y}. Você ia guardar em dois minutos. Escureceu.
📒 O álbum da Copa de {y} apareceu dentro de uma mala. Você sabia de cor três nomes e nenhum preço de lá para cá.
📒 Atrás das panelas, embrulhado em jornal: o álbum da Copa de {y}. Alguém achou que era valioso. Era você.
📒 Você procurava um documento e achou a Copa de {y} inteira, com cheiro de gaveta. O documento continua perdido.`);
T.ACHAF = '📒 O álbum da Copa de {y} apareceu no fundo de uma caixa, com um quadrado vazio na página 1. Você ainda olha para o chão das bancas.';
T.DAR = L(`
{N} abriu o álbum, tentou aumentar a goleira com dois dedos e olhou para você. Não aumenta.
{N} perguntou qual era a senha.
{N} virou a página. “Ela vira!” Virou de novo. Ficou nisso a tarde inteira.
{N} quis saber se todo mundo ali já morreu. Você disse que quase. {Ele|Ela} passou a segurar com as duas mãos.
{N} encostou o ouvido no papel. “Não faz barulho”, disse, com respeito.
{N} procurou onde carrega. Depois procurou a sua figurinha preferida, e achou.`);
T.VENDE = {
  f: 'O colecionador pôs luva para abrir. Pagou {v} e pediu para você não olhar enquanto ele guardava.',
  n: 'O colecionador foi direto na página 1. “Sempre essa”, ele disse. Pagou {v}.',
  i: '“E esta aqui, quem é?” Você explicou. O colecionador pagou {v} e pediu um autógrafo.',
  g: 'O colecionador viu a assinatura no quadrado vazio e precisou sentar. Pagou {v} e não fechou o álbum até a porta.'
};
T.FEIRA = 'Você procurou o nome {dele|dela} na lista, só para conferir.';

// ======================================================================
// O DIÁRIO DA COPA: uma linha por edição
// ======================================================================
T.RES = {
  c: ['🏆 O BRASIL É CAMPEÃO DA COPA!', '🏆 O BRASIL É CAMPEÃO DA COPA, com gol de {H}!', '🏆 O BRASIL É CAMPEÃO DA COPA! A final foi {SEDE}, contra {oOP}.', '🏆 O BRASIL É CAMPEÃO DA COPA! {H} bateu o último pênalti.', '🏆 O BRASIL É CAMPEÃO DA COPA, de virada, contra {oOP}!', '🏆 O BRASIL É CAMPEÃO DA COPA! {H} levantou a taça e quase derrubou.'],
  v: ['A Seleção caiu na final da Copa, para {oOP}.', 'O Brasil perdeu nos pênaltis na Copa, na final, para {oOP}.', 'Vice. A Seleção caiu na final da Copa, com gol de canela {dOP}.', 'A Seleção caiu na final da Copa. {H} ficou no gramado até apagarem a luz.', 'A Seleção caiu na final da Copa, para {oOP}, na prorrogação, com o país inteiro em pé na sala.'],
  s: ['A Seleção caiu na semifinal da Copa, para {oOP}.', 'O Brasil perdeu nos pênaltis na Copa, na semifinal. {H} bateu para fora.', 'A Seleção caiu na semifinal da Copa {SEDE}, aos 48 do segundo tempo.', 'A Seleção caiu na semifinal da Copa, para {oOP}, com {H} mancando.', 'A Seleção caiu na semifinal da Copa. A bola bateu nas duas traves e saiu para pensar.', 'O Brasil perdeu nos pênaltis na Copa, na semifinal, para {oOP}. O goleiro acertou todos os cantos, com um segundo de atraso.'],
  q: ['A Seleção caiu nas quartas da Copa, para {oOP}.', 'O Brasil perdeu nos pênaltis na Copa, nas quartas, para {oOP}.', 'A Seleção caiu nas quartas da Copa, com gol no último minuto.', 'Quartas de final da Copa: a Seleção caiu, e só {H} parou para falar com o microfone.', 'A Seleção caiu nas quartas da Copa {SEDE}, num jogo que já estava ganho.', 'O Brasil perdeu nos pênaltis na Copa, nas quartas. {H} acertou a placa de publicidade.', 'A Seleção caiu nas quartas da Copa, para {oOP}, com gol contra. O autor pediu para não ser citado.', 'A Seleção caiu nas quartas da Copa. O juiz viu o lance onze vezes, uma por jogador.', 'A Seleção caiu nas quartas da Copa {SEDE}. O avião da volta já estava com o motor ligado.'],
  o: ['A Seleção caiu nas oitavas da Copa, para {oOP}.', 'A Seleção caiu nas oitavas da Copa {SEDE}. Fizeram a mala em dez minutos.', 'O Brasil perdeu nos pênaltis na Copa, nas oitavas, para {oOP}.', 'A Seleção caiu nas oitavas da Copa, com dois a menos e um gol impedido.', 'A Seleção caiu nas oitavas da Copa. O técnico disse que o importante foi o segundo jogo.', 'A Seleção caiu nas oitavas da Copa, para {oOP}, que ninguém tinha treinado para enfrentar.'],
  g: ['A Seleção caiu na primeira fase da Copa.', 'A Seleção caiu na primeira fase da Copa {SEDE}. A mala ainda estava fechada.', 'A Seleção caiu na primeira fase da Copa, empatando tudo o que era possível empatar.', 'A Seleção caiu na primeira fase da Copa, e {H} pediu desculpa em três idiomas.', 'A Seleção caiu na primeira fase da Copa. Fizeram a conta do saldo de gols até na padaria.']
};
T.RESX = {
  c: ['🏆 A {SEL} É CAMPEÃ DA COPA!', '🏆 A TAÇA É DA {SEL}! A final da Copa foi {SEDE}.', '🏆 A {SEL} GANHOU A COPA, com gol de {H}!', '🏆 A {SEL} É CAMPEÃ DA COPA, de virada, contra {oOP}!', '🏆 A {SEL} GANHOU A COPA! {H} levantou a taça e quase derrubou.'],
  v: ['A {sel} caiu na final da Copa, para {oOP}.', 'A {sel} foi vice da Copa. Nos pênaltis.', 'A {sel} perdeu a final da Copa com um gol de canela.'],
  s: ['A {sel} caiu na semifinal da Copa, para {oOP}.', 'A {sel} caiu na semifinal da Copa {SEDE}, aos 48 do segundo tempo.', 'A {sel} perdeu nos pênaltis, na semifinal da Copa. {H} bateu para fora.', 'A {sel} parou na semifinal da Copa, com {H} mancando.'],
  q: ['A {sel} caiu nas quartas da Copa, para {oOP}.', 'A {sel} perdeu nos pênaltis, nas quartas da Copa.', 'A {sel} caiu nas quartas da Copa {SEDE}, num jogo que já estava ganho.', 'Quartas de final da Copa: um a zero para {oOP}, com a mão, segundo todo mundo daqui.', 'A {sel} caiu nas quartas da Copa. Só {H} parou para falar com o microfone.', 'A {sel} caiu nas quartas da Copa, com gol no último minuto.'],
  o: ['A {sel} caiu nas oitavas da Copa, para {oOP}.', 'A {sel} caiu nas oitavas da Copa. Por aqui, a culpa foi do juiz.', 'A {sel} caiu nas oitavas da Copa {SEDE}. Fizeram a mala em dez minutos.', 'A {sel} caiu nas oitavas da Copa, com dois a menos e um gol impedido.'],
  g: ['A {sel} caiu na primeira fase da Copa.', 'A {sel} caiu na primeira fase da Copa, sem perder nenhum jogo e sem ganhar também.', 'A {sel} caiu na primeira fase da Copa {SEDE}. A mala ainda estava fechada.']
};
// [quem, quando, cena]. quem: k 5 a 11 · t 12 a 17 · a 18 a 64 · v 65+ · w com firma · p par · f filho de 4 a 12 · b bebê em casa · n neto · x longe do Brasil · z preso · j na unidade · l luto · h doente · u faculdade
// r rico ou famoso · s a Copa é no Brasil · m fora da Terra · q quem coleciona. Quando: * sempre · c campeão · d derrota. Um B antes da cena: só torcendo no Brasil
T.CENA = L(`
k*B Você perguntou por que todo mundo usa a mesma roupa em dia de jogo. Responderam “porque sim”, de camisa amarela.
k* No corredor, durante o intervalo, teve outra Copa. Quebraram um vaso, e culparam a barreira.
kd Você escreveu uma carta para o time dizendo que tudo bem. Faltou o selo.
kc Te acordaram no meio da festa, e você ganhou brigadeiro de pijama. Passou a gostar de futebol.
k* Você cantou o hino inteiro de olhos fechados. A parte do meio era sobre uma padaria.
t* Você gravou um vídeo chutando igual a {H}. O gol era o portão. O portão ainda não fecha direito.
td A turma combinou de não falar do jogo. Durou até a chamada, e a professora pediu para prorrogar.
t* Você apostou com a turma que raspava a sobrancelha se a estreia empatasse. Empatou.
tc Você subiu num muro para comemorar. Desceu com a ajuda de dois bombeiros, que também estavam comemorando.
t* Pela primeira vez, deixaram você ver o jogo na casa dos outros. Você ligou no intervalo para contar o placar, que todo mundo sabia.
a* Você comprou a camisa oficial. Na estreia, metade da sala veio com a da feira. De longe, a da feira era melhor.
a*B Penduraram as bandeirinhas da rua na sua janela. Você passou um mês sem abrir a janela e sem coragem de reclamar.
ad Você tinha comprado fogos. Estão em cima do armário, esperando quatro anos ou um aniversário.
ac Você tinha prometido parar de tomar café se desse título. Faz dois dias. Já pediram para você voltar.
a* Na fila do banco, alguém gritou gol. O vigia, a gerente e dois clientes se abraçaram. Depois, cada um voltou para a sua senha.
a* A entrega do almoço chegou aos 43 do segundo tempo. O entregador entrou, sentou, e vocês dividiram a marmita.
ad Você apagou a luz da sala, como se o time fosse ver e ficar com vergonha.
ac Já era tarde e ainda buzinavam. Uma hora, você reconheceu a buzina. Era a sua família, num carro que ninguém lembra de quem era.
v* Você acertou placar atrás de placar. Perguntaram o segredo. Você respondeu “idade”, e mudaram de assunto.
vd Vieram te consolar em fila. Você já tinha treinado em outras Copas e deu bala para todos.
v* Na hora dos pênaltis, todo mundo segurou na sua mão. Você não sabe se foi carinho ou superstição. Serviu.
p* {PAR} dormiu no seu ombro no segundo tempo. Saiu um gol, e você comemorou só com as sobrancelhas.
f* {FILHO} torceu para os dois goleiros, porque estavam sozinhos.
x* Perguntaram por que você estava com olheiras. Você apontou para o calendário. Aqui, o calendário serve só para feriado.
w* Marcaram uma reunião com o cliente na hora do jogo. O cliente não apareceu. Vocês também não.
k*B Você ajudou a pintar a rua. Mandaram não pisar na tinta, e a prova de que você pisou vai até a sua cama.
k* Em dia de jogo não teve aula. Você aprendeu a escalação e nenhum rio.
k* Você viu os jogos debaixo da mesa, que é onde o time joga melhor.
k* Os adultos gritavam, e você aprendeu quatro palavras novas. Não pode usar nenhuma.
kd Foi a primeira vez que você viu um adulto chorar por causa de bola. Você ofereceu a sua.
k* Você narrou todos os jogos com o controle remoto na mão. Errou os nomes e acertou a emoção.
kd Você perguntou se dava para jogar de novo amanhã. Mandaram você escovar os dentes.
k*B Pintaram o seu cabelo de verde para a Copa. Saiu em setembro.
k* No bolão da família, criança palpita de graça. Você ganhou, e mudaram a regra.
kc Puseram você nos ombros de alguém, e as cabeças da rua ficaram lá embaixo, gritando.
kc Você dormiu no segundo tempo e acordou [campeão|campeã].
kc Você perguntou se era sempre assim. Disseram que sim. Vai demorar para você descobrir.
kd Você guardou a corneta na gaveta das meias. De vez em quando, ela apita sozinha.
k* No intervalo você entrou em campo, no tapete da sala, e foi substituíd{o} pelo lanche.
t* Você viu o jogo no telão da praça. Não viu o jogo: tinha alguém de camisa 8 duas fileiras à frente.
t* Você fez de conta que não ligava para futebol. Durou até o hino.
td Você disse “é só um jogo” e foi olhad{o} pela família, incluindo a comissão técnica.
t* A turma se juntou para ver a estreia num sofá pequeno. Coube a turma e um primo de alguém.
t* Você organizou o bolão no caderno de Matemática. Foi a primeira vez que alguém pediu para ver as suas contas.
td A prova que ia ser adiada por causa da final não foi adiada, porque não teve final.
tc Você abraçou a pessoa certa na hora do gol. O gol foi aos 44. O abraço acabou aos 48.
t* Você explicou o impedimento para a família com o saleiro, o açucareiro e um palito. Continuou sendo um mistério, e faltou sal.
tc Você ficou sem voz por quatro dias e tirou 9 na apresentação oral, por mímica.
t* Você cortou o cabelo igual ao de {H}. Em {H} fica melhor.
a* A TV do vizinho estava oito segundos na frente da sua. Você soube de todos os gols pela parede.
ad O vizinho recolheu a bandeira no mesmo minuto. A sua ficou até outubro, por preguiça e por fé.
a* Você viu a estreia com um pé na sandália e outro no chão. Deu certo. Passou o resto da Copa com uma sandália só.
a* O grupo da família escalou o time. Foram 31 técnicos e nenhum goleiro.
a*B A rua foi pintada, e choveu. A garagem de todo mundo também foi pintada.
a* Você comprou uma TV maior para ver a Copa. Termina de pagar na próxima.
ad No bar, o garçom desligou a TV com o cabo da vassoura e perguntou se podia fechar a conta. Podia.
a* Faltou luz aos 40 do segundo tempo. O bairro foi para a janela perguntar, e a resposta veio de um rádio de pilha.
a* Casamento de um conhecido na hora do jogo. No “sim”, alguém gritou gol. Está no vídeo.
a* Você jurou que não ia assistir. Assistiu pela janela dos outros, passeando devagar com um saco de pão.
adB A padaria vendeu o bolo verde e amarelo pela metade do preço. Estava bom. Estava triste, mas estava bom.
a*B O elevador lotado, todo de camisa amarela. O bom-dia ficou para outro mês. Disseram: “E aí?”
a* Você viu a estreia na sala de espera do banco. Chamaram a sua senha, e o próprio gerente fez “psiu”.
ad {H} deu entrevista de cabeça baixa. A sua cozinha perdoou, com ressalvas sobre o segundo tempo.
a* Chamaram você para ver o jogo “só com a família”. Eram 46 pessoas, e uma era o encanador.
a* Você prometeu uma volta no quarteirão a cada gol. Prometeu sem consultar o joelho.
ad Você dormiu com a camisa. De manhã ela ainda estava lá, e o resultado também.
a* O jogo caiu na hora da sua consulta. A médica mediu a sua pressão, olhou para a TV e disse que media de novo depois.
a* No mercado, na hora do jogo, estavam você, a moça do caixa e um radinho. O gol foi comemorado com um abraço por cima da esteira.
ad Sobraram trinta cachorros-quentes. Foram café da manhã até quinta.
a* O cachorro do vizinho aprendeu a palavra “gol” e se esconde. Agora a rua evita a palavra “golpe”.
a* O jogo foi de madrugada. Você acordou antes do despertador e esperou por ele.
ac Você abraçou um desconhecido, um poste e o moço do estacionamento, nessa ordem.
ac O vizinho que nunca te deu bom-dia te levantou no colo. Na segunda-feira, voltou a não dar bom-dia.
ac A carreata passou várias vezes na sua rua, com você em cima do carro.
ac Você viu os pênaltis de costas, com uma almofada na cara, e só virou com o grito da rua.
ac Decretaram ponto facultativo. O país já estava facultando desde a semifinal.
ac Você ligou para alguém só para gritar. A pessoa gritou de volta. Desligaram sem dizer quem era.
w* A firma montou um telão e chamou de “reunião de integração”. A ata diz: 2 a 1.
w* O chefe não liberou para o jogo. Nunca se viu tanta gente no banheiro ao mesmo tempo, e tão quieta, até o gol.
w* O estagiário ganhou o bolão da firma pela terceira vez. Marcaram uma reunião sobre isso.
wd No dia seguinte, a firma falou baixo, e o café foi tomado sem colherzinha.
wc No gol do título, você abraçou o chefe e tirou os pés dele do chão. Na segunda, voltaram ao “bom dia, tudo bem”.
p* {PAR} não liga para futebol e perguntou quem é o de camisa igual. São onze. Você amou mais um pouco.
p* Você e {PAR} só podiam ver o jogo no mesmo lugar do sofá. A campainha tocou, e a pizza esfriou lá fora.
pd {PAR} disse “sinto muito” como quem fala de um parente. Era o que você precisava.
f* {FILHO} perguntou por que as pessoas gritam com a televisão. Você abriu a boca e não tinha nada preparado.
fd {FILHO} foi dormir de camisa e tudo na eliminação. Você disse que passa. Não disse quando.
fc {FILHO} viu o primeiro título e acha que é sempre assim. Você não teve coragem.
f* Você foi ensinar o hino para {FILHO} e descobriu que também não sabe a segunda parte.
b* Com o bebê dormindo, vocês comemoraram os gols sem som, de braços abertos, feito peixe em aquário.
v* É a sua {ORD} Copa. Você lembra de todas, menos desta, que ainda está passando.
v* Você viu os jogos no volume 62. A vizinhança economizou a TV.
vd Disseram que daqui a quatro anos tem mais. Você fez a conta nos dedos e respondeu que está marcado.
n* {NETO} ligou o jogo numa coisa sem fio, sem botão e sem explicação. Você pediu o radinho.
v* Você cochilou no primeiro tempo e garantiu que estava vendo com o ouvido.
v* A camisa de trinta anos atrás dá sorte. Só não dá em você.
vc Você disse “agora eu posso ir”. Depois pediu mais um pedaço de bolo e a tabela da próxima.
vd Você disse que as Copas de antigamente eram melhores. Desta vez, os mais novos concordaram.
v* Você contou como era ouvir a Copa no rádio de pilha, sem replay. Ouviram até o fim. Você contou de novo, com o hino.
vc Ligaram para você gritar junto. Você gritou com cada um que ligou.
vd Você já viu perder de todo jeito. Este era novo. Você anotou.
v* A médica proibiu emoção forte. Você viu o jogo com o som desligado e a mão no pulso, e trapaceou nos dois.
x* O jogo passou de madrugada, no fuso daqui. Você gritou gol numa almofada.
x* Só um bar passava o jogo. Eram 60 pessoas e uma camisa amarela. Te deram a cadeira do canto e, depois, amendoim.
x* A chamada de vídeo com a família chega quatro segundos atrasada. Você soube do gol antes e segurou a boca com a mão.
xd No dia seguinte, foram gentis. Disseram “sinto muito” com a cara de quando morre alguém. Serviu.
xc No meio da noite, só uma janela da rua gritou. Era a sua.
xc Você saiu de camisa amarela, e te deram os parabéns como se você tivesse batido o pênalti.
x* Um vizinho daqui pendurou uma bandeira do Brasil para te fazer companhia. Estava de cabeça para baixo. Ficou linda.
x* Você explicou “bolão” para um grupo daqui. Agora existe um documento com 14 regras.
x* O jogo passou na TV de uma lavanderia. Sua camisa nunca ficou tão limpa.
xd Na rua, era uma terça qualquer. Você fez o luto sem ajuda e sem pão de queijo.
xc O Brasil todo acordado, e você sozinh{o} na cozinha, pulando de meia para não acordar o prédio.
r* Você viu o jogo de um camarote. Tinha comida, ar-condicionado e gente famosa. Só não dava para ver o gol.
r* Pediram a sua opinião sobre o time em 14 entrevistas. Você disse a mesma coisa em todas, e virou crise.
rd Publicaram uma foto sua sorrindo durante a eliminação. Era um bocejo. A legenda não quis saber.
r* Você fretou um ônibus para a família ver o jogo. Chegaram no intervalo, cantando.
z* A ala em volta de uma TV sem som. Eram duzentos técnicos, e todos tinham razão.
z* Um radinho narrou o jogo para dezessete celas. Chegava com eco, e teve gol que valeu dois.
zc O pavilhão pulou abraçado, e até o carcereiro deu um gritinho.
zd Naquela noite não teve discussão. Estavam todos do mesmo lado.
j* A unidade em volta da TV do refeitório, cada um com uma escalação. No gol, até o monitor pulou.
jc No refeitório da unidade, o monitor mais sério gritou primeiro.
l* Você viu o jogo com uma cadeira vazia do lado. Ela ficou guardada. No gol, alguém deu um tapinha no encosto.
l* Você deixou o lugar de sempre livre no sofá e narrou o jogo para lá, lance por lance.
h* Você viu o jogo no hospital, na cama do meio. A da esquerda torcia, a da direita roncava, e o soro pingou nos acréscimos.
u* O trabalho final foi entregue atrasado por quinze grupos, com a mesma desculpa. A professora também tinha visto o jogo.
s* A Copa foi aqui. A obra que ia ficar pronta para ela ficou pronta para a próxima.
s* A Copa foi aqui. Um turista perguntou o caminho, e você foi junto, porque não soube explicar com a mão.
sd A Copa foi aqui, e a festa continuou sem a gente, como quando o dono da casa dorme no sofá.
sc A Copa foi aqui e ficou aqui.
m* O sinal do jogo chega vinte minutos atrasado. Combinaram de não olhar nada antes. Alguém olhou.
q* O álbum novo já está na banca. {F} está na página 1. Por enquanto, só o nome.
q* Saiu o álbum. Você ia passar reto pela banca, e a banca não deixou.
q* O álbum desta Copa já saiu. Você jurou que este ano não. Está escrito aqui para você lembrar que jurou.
q* A banca voltou a ter fila, e metade da fila é de adulto dizendo que é para o sobrinho.`).map(s => { const m = /^(\w)([*cd])(B?) (.+)$/.exec(s); return [m[1], m[2], !!m[3], m[4]]; });
})();
