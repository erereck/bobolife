/* BoboLife — o prédio: textos (prefixo ap_). CARREGAR ANTES de js/sys/predio.js.
   Fichas de texto iguais às da rua (BZ.T, em bairro.js): {A} nome · {dA} {nA} {aA} de/em/a · {A1} só o primeiro nome · {A:ele|ela} ·
   {AB:os dois|as duas} (feminino só quando as duas pessoas são mulheres) · {U:o|a} você.
   {N} o prédio · {P} quem está na portaria · {S} quem é síndico · {G} a guerra ("a guerra do cano") · {pA} "do 501" · {mA} "das plantas" ·
   {apA} número · {n} anos passados · {lig} "te ligou do Solar dos Príncipes" ou "te parou na portaria". */
'use strict';
(function () {
const B = window.B;
if (!B || !B.sys) return;
const X = B.sys.predioTxt = {};

// O NOME DO PRÉDIO: [como todo mundo chama, o que aparece quando você toca na placa, onde: nada = só no Brasil · 1 = em qualquer país · 2 = só fora]
X.NOME = [
  ['Solar dos Príncipes', 'O folheto tinha três torres e um lago. Construíram uma torre. O lago aparece quando chove.', 1],
  ['Riviera Francesa', 'O corretor disse que dava para ver o mar. Dá, no calendário da portaria.'],
  ['Golden Tower', 'O nome é em inglês e o interfone é de 1986.'],
  ['Palazzo Reale', 'Tem um leão de gesso de cada lado da porta. Um deles perdeu o focinho numa mudança.'],
  ['Maison Lumière', 'Acabou a luz na inauguração. Ninguém quis mudar o nome por causa disso.'],
  ['Arquiduque da Boêmia', 'O arquiduque nunca existiu. O retrato dele está no hall.'],
  ['Villaggio Toscana', 'Cada andar tem o nome de um vinho. O seu tem o nome de um vinagre.'],
  ['Jardins de Viena', 'Tem um vaso na entrada. O plural é do marketing.'],
  ['Portal do Éden', 'A maçã de bronze do hall some todo ano e volta na semana seguinte.', 1],
  ['Grand Splendor', 'A letra S da fachada caiu. Quem chega de táxi pede o Grand Plendor.', 1],
  ['Rainha do Adriático', 'O elevador social tem uma âncora. O de serviço tem um balde.'],
  ['Mirante das Colinas', 'O mirante virou depósito. As colinas viraram outro prédio.', 1],
  ['Conde de Salamanca', 'O vizinho da frente se chama Visconde de Salamanca, e é mais alto.'],
  ['Acrópole Residence', 'As colunas da entrada são ocas. Moram pombos nelas.'],
  ['Bloco B', 'Nunca existiu bloco A. Já procuraram.', 2],
  ['Edifício Central', 'Fica na ponta do bairro. No projeto, era o centro.', 2],
  ['Número Sete', 'É o número nove da rua. Sete é o nome.', 2],
  ['Edifício Panorama', 'A vista dá para outro prédio, que se chama Boa Vista.', 2],
  ['Pátio do Relógio', 'O relógio acerta duas vezes por dia. O prédio combina tudo para essas horas.', 2]
];
X.PLACA2 = 'Antes se chamava {N0}. As cartas ainda chegam com o nome antigo, e chegam mais rápido.';

// QUEM MORA NO PRÉDIO: a mania
// w papel ("das plantas") · d o que se vê da janela · f o que amolece essa pessoa na assembleia · v quando você bate na porta · id idade na chegada
X.M = {
  fof: { w: 'do olho mágico', f: 'ego', id: [42, 66], d: ['O olho mágico da porta está gasto. Foi trocado duas vezes.', 'Sabe quem chegou, com quem e se estava de guarda-chuva.'], v: ['{A} abriu antes de você bater.', '{A} te contou a sua semana. Errou só a quarta-feira.'] },
  mus: { w: 'do teclado', f: 'ego', id: [22, 60], d: ['Ensaia a mesma música desde que se mudou. Erra sempre no mesmo lugar, e o prédio já erra junto.', 'Toca com fone, por educação. Canta sem fone.'], v: ['{A} tocou para você a parte que já sabe. Durou nove segundos.', '{A} pediu a sua opinião sincera. Você falou da acústica.'] },
  fur: { w: 'da furadeira', f: 'obra', id: [34, 62], d: ['Fura a parede todo domingo. Ninguém nunca viu um quadro.', 'Tem onze tipos de bucha, em potinhos, por ordem de tamanho.'], v: ['{A} te mostrou o furo de domingo. É um bom furo.', '{A} ofereceu ajuda para qualquer furo que você precise. Olhou para a sua parede com esperança.'] },
  pla: { w: 'das plantas', f: 'bic', id: [38, 68], d: ['Rega às seis em ponto. Quem mora embaixo já não estende roupa antes das sete.', 'A sala tem trinta e dois vasos e uma cadeira, que também está começando a brotar.'], v: ['{A} te apresentou as plantas pelo nome. Uma delas tem o seu.', 'Você saiu {dA} com uma muda. Todo mundo sai com uma muda.'] },
  reg: { w: 'do regulamento', f: 'seg', id: [40, 66], d: ['Sabe o regulamento de cor. No bom-dia, cita o artigo.', 'Mede o corredor uma vez por mês. Continua do mesmo tamanho.'], v: ['{A} te recebeu fora do horário de visitas e fez questão de dizer que era exceção.', '{A} leu para você o artigo nono. Tem uma vírgula que muda tudo.'] },
  gat: { w: 'dos gatos', f: 'bic', id: [30, 66], d: ['Declarou um gato. São cinco, parecidos, e nunca aparecem dois na mesma janela.', 'Compra ração de vinte quilos para um gato de quatro.'], v: ['{A} jurou que era o mesmo gato. Ele passou pela sala três vezes, na mesma direção.', 'Um gato sentou no seu colo na sala {dA}. Outro igual olhou da cozinha, com ciúme.'] },
  coz: { w: 'do alho', f: 'bol', id: [36, 66], d: ['O cheiro do almoço desce até a garagem. Meio prédio almoça às onze, por sugestão.', 'Faz comida para oito. Mora {A:sozinho|sozinha}.'], v: ['{A} só te deixou sair depois do segundo prato.', '{A} abriu a panela para você sentir. Você sentou.'] },
  luz: { w: 'do interruptor', f: 'bol2', id: [44, 70], d: ['Apaga a luz do corredor com gente dentro.', 'Lava a louça com a água do arroz e conta isso como quem conta um título.'], v: ['{A} conversou com você no escuro. Rendeu bastante.', '{A} te ofereceu um café. Usou o pó de ontem, que ainda estava bom.'] },
  ins: { w: 'da insônia', f: 'sos', id: [28, 60], d: ['A janela fica acesa às três da manhã, todo dia. Os aviões já se guiam por ela.', 'Conhece o padeiro, o lixeiro e o entregador de jornal. Nunca viu o síndico.'], v: ['{A} atendeu de roupão, ao meio-dia, e te desejou boa noite.', '{A} te contou o que passa na televisão às quatro. Você se interessou mais do que gostaria.'] },
  est: { w: 'da esteira', f: 'sos', id: [24, 50], d: ['Corre na esteira às cinco. Quem mora embaixo já sabe o ritmo e, no fundo, torce.', 'Já correu o equivalente a dar a volta no país, sem sair da sala.'], v: ['{A} conversou com você sem descer da esteira. Você ficou {U:cansado|cansada}.', '{A} te ofereceu um suco verde. Você disse que era alérgic{U:o|a} a verde.'] },
  cai: { w: 'das encomendas', f: 'bol2', id: [26, 58], d: ['Recebe onze caixas por semana. Ninguém nunca viu sair uma.', 'Tem um caminho entre as caixas, da porta até a cama. É de mão única.'], v: ['{A} abriu uma caixa na sua frente. Era outra caixa.', 'Você ajudou {A} a procurar o sofá. Acharam dois.'] },
  bin: { w: 'do binóculo', f: 'seg', id: [44, 68], d: ['Observa passarinhos. No prédio da frente não tem passarinho.', 'Anota tudo num caderno de capa dura. Está no volume doze.'], v: ['{A} te emprestou o binóculo. Dava para ler a receita do vizinho da frente. Faltava sal.', '{A} fechou o caderno quando você entrou. Na capa estava escrito "aves".'] },
  cof: { w: 'das trancas', f: 'seg', id: [36, 66], d: ['Quatro trancas, uma corrente e uma cadeira. Leva seis minutos para receber alguém.', 'Trocou o segredo do cadeado e esqueceu o segredo. O cadeado é do lado de dentro.'], v: ['{A} abriu as quatro trancas, te deu bom-dia e fechou as quatro trancas.', '{A} pediu a senha. Você disse "sou eu". Era.'] },
  mov: { w: 'dos móveis', f: 'obra', id: [30, 60], d: ['Muda os móveis de lugar à meia-noite. A sala já deu a volta completa duas vezes.', 'O sofá está de frente para a porta. Semana que vem, quem sabe.'], v: ['{A} te convidou para sentar e arrastou a cadeira com você em cima. Ficou melhor ali.', 'Você ajudou {A} a empurrar o armário. Depois ajudou a empurrar de volta.'] }
};
// quando a mania já deu o que tinha
X.VIS = ['{A} te segurou no corredor por quarenta minutos. Você só tinha ido buscar o jornal.', '{A} perguntou se era o seu chuveiro que cantava. Você disse que ia ver.', '{A} te devolveu uma travessa. Não era sua, mas é bonita.', '{A} falou mal do elevador. Vocês dois falaram mal do elevador. Foi muito bom.', '{A} te avisou para não abrir a janela na quinta. Não disse por quê.', '{A} pediu um ovo emprestado e devolveu na hora, cozido.'];
X.VISG = ['{A} tocou no assunto {dG}. Tinha um mapa.', '{A} perguntou de que lado você está {nG}. Você elogiou a cortina.', '{A} te mostrou a pasta {dG}. É a segunda pasta.'];

// APARTAMENTOS SEM NINGUÉM, E UM COM ALGUÉM QUE NINGUÉM VIU
X.VAZIO = ['Vazio. A placa de aluga-se está de cabeça para baixo, e quem liga pergunta por ela.', 'Aluga por temporada. Toda sexta chega uma mala de rodinhas, às duas da manhã.', 'Está em inventário. São quatro primos e uma cristaleira.'];
X.NUNCA = ['Ninguém nunca viu quem mora aqui. A luz acende às sete e apaga às dez.', 'O condomínio está em dia. O capacho está limpo. O nome no interfone é "morador".', '{P} diz que conhece quem mora aqui. Não quis descrever.'];
X.EU = ['A luz da cozinha ficou acesa de novo.', 'Visto de fora, até parece que está arrumado.', 'Da rua dá para ver a sua janela. Do sofá, só o prédio da frente.'];

// A PORTARIA
X.PO = {
  d: ['{P} sabe quem entrou, quem saiu e quem disse que ia sair. Trabalha aqui desde {pd}.', 'Na gaveta {dP} tem chave de todo mundo, um terço, um baralho e a história do prédio.'],
  g: ['{P} te entregou uma encomenda e disse o que era. Acertou.', '{P} avisou que ia chover às quatro. Choveu às quatro. Ele não disse de onde tira.', '{P} contou quem vai se mudar. A pessoa ainda não sabe.', '{P} perguntou do boleto de terça. Você não tinha falado do boleto de terça com ninguém.', '{P} disse que o seu interfone está ótimo. Você é que não atende.', '{P} te deu a correspondência e um resumo da correspondência.', '{P} guardou para você a vaga, o jornal e um pedaço de bolo do {apA}.'],
  job: '{P} já sabia como foi a sua reunião. Achou que a camisa ajudou.', des: '{P} ouviu falar de uma vaga e já deu o seu nome. Disse que você é pontual. Agora você precisa ser pontual.',
  par: '{P} disse que {Q} chegou às seis, sem guarda-chuva e sem paciência. A paciência já voltou.', kid: '{P} sabe a que horas {Q} chegou ontem. {Q} sabe que {P} sabe. Existe um acordo.',
  fam: '{P} já dispensou três fotógrafos hoje. Para o quarto, vendeu um café.', bic: '{P} disse que {Q} passou a tarde na janela, reparando. {P} respeita.', viu: '{P} está neutro {nG}. Neutro quer dizer que ouve os dois lados e conta para os dois.',
  cri: ['{P} te deixou falar no interfone. Você chamou o prédio inteiro para nada. Vieram três.', '{P} te ensinou a abrir o portão. Hoje você abriu para um gato, um pastel e uma visita, nessa ordem.', '{P} marcou a sua altura no batente da portaria. Você já passou do extintor.'],
  volta: '{P} mostrou no batente da portaria a marca da sua altura aos {i} anos. Continua na altura do extintor.',
  tot: ['O totem disse "seja bem-vindo" e não abriu.', 'Você deu bom-dia ao totem. Ele pediu para repetir, mais perto.', 'O totem reconheceu o seu rosto. Disse que você é {A}.', 'O totem perguntou se você quer avaliar o atendimento. O atendimento era abrir a porta.'],
  totd: 'Portaria virtual, com câmera e uma voz calma. A cadeira {dV} continua ali. Ninguém teve coragem de tirar.'
};

// O ELEVADOR
X.EL = {
  ok: ['Funciona. Todo mundo fala baixo perto dele.', 'Sobe devagar e pensa um pouco no 4º andar.', 'Cabem oito pessoas ou quinhentos e sessenta quilos. O prédio nunca tentou descobrir qual dos dois vem primeiro.'],
  nao: ['Parado há {n}. O técnico pediu uma peça, a peça pediu um tempo.', 'Em manutenção. Alguém escreveu "saudade" embaixo do aviso.'],
  novo: 'Novo, com espelho e uma voz que anuncia o andar. O 4º ainda sente falta do antigo, que morava lá.',
  q: ['O elevador {dN} quebrou. {escada}', 'O elevador {dN} parou entre o 3º e o 4º, com um bolo de aniversário dentro. O bolo saiu primeiro.', 'O elevador {dN} quebrou de novo. O técnico já tem escova de dente no prédio.'],
  v: ['O elevador {dN} voltou, depois de {m} meses. Mandaram primeiro um saco de batata.', 'Consertaram o elevador {dN}. A mola que sobrou está na portaria, num pires.']
};

// A GUERRA DO PRÉDIO: g nome · s capítulos · f como começou, sem você · mu como começou, no dia da sua mudança · c criança { b o que você fez,
// r o que aconteceu, t a descoberta, e [escolha, resultado, lembrança] }
X.G = {
  cano: { n: 'guerra do cano', ic: '💧',
    s: ['Começou a pingar na cozinha {dB}. {B} disse que a água é {dA}. {A} disse que água não tem dono.', '{B} manda para {A} uma foto do balde. Todo dia, às sete.', 'O perito olhou o cano entre {A} e {B} por uma hora e escreveu no laudo: "depende".', '{A} e {B} contrataram o mesmo encanador, sem saber. Ele ouviu os dois lados e cobrou dos dois.', 'A mancha no teto {dB} ficou com a forma de um coelho. {B} já se apegou.'],
    f: ['A água vinha do aquário {dB}, no próprio banheiro. Tinha um furo. Os peixes sabiam.', 'O cano era do chafariz do hall, desligado há trinta anos. Ninguém avisou o chafariz.'],
    mu: 'O encanador achou o furo: um prego atravessado no cano, com um quadro na outra ponta. O quadro é seu. Você pendurou na semana em que se mudou.',
    c: { b: 'Mandar o dinossauro explorar o ralo', r: 'O dinossauro de plástico desceu pelo ralo do banheiro com uma missão e não voltou. Na quinta-feira, começou a pingar na cozinha {dB}, no andar de baixo. {B} disse que a culpa era {dA}.',
      t: '{P} {lig}. Depois de {n} anos de goteira, encanador atrás de encanador e um processo, quebraram a parede entre {A} e {B}. Dentro do cano tinha um dinossauro verde, com o seu nome escrito a canetinha.',
      e: [['Contar na assembleia que foi você', 'Você contou, com {n} anos de atraso. {A} e {B} se olharam pela primeira vez desde a goteira. Agora almoçam {AB:juntos|juntas} aos domingos e falam mal de você.'],
        ['Pedir o dinossauro de volta', 'Ele chegou limpo, com um bilhete do encanador: "Foi bravo até o fim". Está na sua estante, de costas para o banheiro.', 'O dinossauro voltou, {n} anos depois', '🦕'],
        ['"Tem muita criança com esse nome"', '{P} disse que claro, claro. O dinossauro está na portaria, num vidro, com uma plaquinha: "Morador mais antigo".']] } },
  vaga: { n: 'guerra da vaga', ic: '🅿️',
    s: ['Existem duas vagas 13 na garagem {dN}. {A} para em uma. {B} também para em uma. A discussão é qual.', '{B} estacionou às cinco da manhã, para garantir. {A} tinha estacionado às quatro.', '{A} pôs um cone na vaga 13. {B} pôs um cone maior. Os dois carros dormem na rua.', 'Um topógrafo mediu a garagem por três horas, coçou a cabeça e pediu para usar o banheiro {dA}.', '{B} levou à assembleia uma foto aérea da garagem. É uma foto do teto.'],
    f: ['O pintor da garagem foi localizado. Ele gosta do 13. Disse que faria de novo.', 'As duas escrituras são cópias da mesma. O cartório entregou a errada para os dois, no mesmo envelope.'],
    mu: 'A primeira queixa da ata é de um sábado, às duas da tarde: "um sofá florido parado na 13, por vinte minutos". Cada lado culpou o outro. O sofá ainda é seu.',
    c: { b: 'Consertar o 12 da garagem com esmalte', r: 'Você achou que a vaga 12 ficaria melhor como 13. Ficou mesmo. À noite, {A} e {B} buzinaram na garagem até o jantar esfriar.',
      t: '{P} {lig}. Lavaram o chão da garagem, e uma das vagas 13 virou 12. Debaixo da tinta tinha esmalte cor-de-rosa e uma digital bem pequena. {A} e {B} brigam por essa vaga há {n} anos. {P} perguntou se o seu dedo cresceu.',
      e: [['Assumir o esmalte', '{A} chorou. {B} chorou também, de raiva, e depois perguntou se você faz a 14, que está apagada.'],
        ['Perguntar quem ficou com a vaga', 'Ninguém. Em {n} anos, {A} vendeu o carro e {B} parou de dirigir. Na vaga moram dois cones e uma samambaia.'],
        ['Mandar um vidro de esmalte de presente', 'Eles pintaram a 12 de 12, {AB:juntos|juntas}, de joelhos, discutindo a cor. {A} saiu com a unha feita.']] } },
  cao: { n: 'guerra do uivo', ic: '🐕',
    s: ['O cachorro {dA} uiva todo dia depois do almoço. {B}, que trabalha em casa, começou a anotar.', '{B} colou no elevador um gráfico dos uivos. {A} colou do lado uma foto do cachorro de gravata.', 'Um adestrador passou a tarde na casa {dA}. Às três, uivou junto. Cobrou a aula.', '{B} comprou um apito que só cachorro escuta. O cachorro não ligou. O 702 ficou com dor de cabeça.', '{A} levou para casa outro cachorro, de outra raça, com diploma. Às três, os dois uivaram.'],
    f: ['Quem uivava era o cano do aquecedor {dB}. O cachorro latia para pedir silêncio.', 'Às três, o micro-ondas {dB} apitava na nota exata da sirene de uma fábrica. O cachorro só estava avisando o fim do turno.'],
    mu: 'Às três toca, bem baixinho, um despertador que você esqueceu de desligar na mudança. Está numa caixa, no fundo do seu armário. O cachorro {dA} só estava avisando.',
    c: { b: 'Ensaiar flauta doce para o cachorro {dA}', r: 'Você tocou a mesma música às três da tarde, a semana inteira. O cachorro {dA} foi a única plateia que ficou até o fim. Na sexta, ele já fazia a segunda voz. {B} fechou a janela.',
      t: '{P} {lig}. Acharam no armário do salão a fita da apresentação de flauta da sua escola e puseram para tocar. O cachorro {dA}, neto do primeiro, entrou na segunda voz, na hora certa. {B} está com {n} anos de anotações na mão.',
      e: [['Tocar de novo, no pátio, às três', 'O cachorro ouviu até o fim, abanou o rabo e nunca mais uivou. A família dele esperava o bis há {n} anos.', 'Deu um bis de flauta doce para um cachorro', '🎶'],
        ['Contar para {B}', '{B} abriu o caderno na primeira página e escreveu o seu nome. Fechou. Disse que dormiu bem pela primeira vez.'],
        ['Perguntar se ele desafina', 'Só no refrão. Você também desafinava no refrão.']] } },
  gude: { n: 'guerra das bolinhas', ic: '🔮',
    s: ['{B} ouve bolinhas de gude rolando no teto, toda noite, na hora de dormir. Em cima mora {A}, que não tem criança nem bolinha.', '{B} bateu no teto com a vassoura. {A} bateu de volta, achando que era para acompanhar.', '{A} pôs um tapete na sala. Depois, outro por cima. O barulho continua, e {A} está cada vez mais perto do lustre.', '{B} passou uma noite no sofá {dA}, para ouvir de perto. Às onze, as bolinhas rolaram embaixo {AB:dos dois|das duas}.', 'Vieram um engenheiro, um padre e um rapaz com um aplicativo. O engenheiro foi quem saiu mais depressa.'],
    f: ['Era a laje esfriando. Todo prédio faz isso, às onze, explicou o engenheiro. Pediram para ele não contar a ninguém. Os tapetes já estavam pagos.', 'Era a geladeira {dB}, que sacode as garrafas quando desliga. {B} ouviu a explicação até o fim e mudou de assunto.'],
    mu: 'A primeira anotação {dB} é das onze da noite: "arrastaram uma cômoda". Era a sua cômoda, na sua primeira noite no prédio. O resto {B} completou de ouvido.',
    c: { b: 'Guardar as bolinhas de gude no buraco da parede', r: 'Atrás do armário tinha um buraco do tamanho exato de uma bolinha de gude. Você guardou as dezessete. Não teve como pegar de volta. Às onze da noite, alguma coisa rolou, e {B} bateu com a vassoura no teto, que era o chão {dA}.',
      t: '{P} {lig}. Trocaram o piso {dA}. Debaixo do taco tinha dezessete bolinhas de gude, passeando pela laje há {n} anos. {B} reconheceu o som na hora. Alguém reconheceu a maior, que tinha a sua inicial riscada.',
      e: [['Pedir as dezessete de volta', 'Vieram dezesseis. {B} ficou com uma. Diz que, sem o barulho, não pega no sono.', 'Recuperou dezesseis bolinhas de gude', '🔮'],
        ['Contar para {B}', '{B} riu até precisar sentar. Depois subiu e pediu desculpas {aA} pela vassoura, pelo padre e por {n} anos de bom-dia pela metade.'],
        ['Dizer que eram dezoito', 'Abriram o piso de novo.']] } },
  tapete: { n: 'guerra dos capachos', ic: '🚪',
    s: ['O capacho {dA} foi parar na porta {dB}. {A} deu queixa. {B} deu queixa da queixa.', '{A} comprou um capacho com corrente e cadeado. {B} leu a corrente como indireta.', '{B} bordou o próprio nome no capacho. {A} bordou "o verdadeiro".', '{A} e {B} estão sem capacho, por princípio. Limpam os pés no ar antes de entrar.', 'A portaria já guarda onze capachos, etiquetados como prova. As visitas perguntam o preço.'],
    f: ['Quem trocava os capachos era a faxina, que lavava os dois às quartas e devolvia pela cor. São da mesma cor.', 'Os capachos são iguais porque vieram da mesma promoção. {A} e {B} tinham ido {AB:juntos|juntas}. Eram amig{AB:os|as}.'],
    mu: 'No dia da sua mudança, alguém juntou os dois capachos num canto, para passar uma geladeira, e devolveu trocado. A geladeira era a sua.',
    c: { b: 'Trocar todos os capachos do andar', r: 'Você trocou seis capachos em quatro minutos, sem um ruído. Foi o seu melhor trabalho. No dia seguinte, {A} e {B} passaram um pelo outro sem dar bom-dia.',
      t: '{P} {lig}. Acharam um caderno seu na gaveta da portaria. Na última folha tem um mapa do andar, com setas de um capacho para o outro, e a data. {A} e {B} não se falam desde a data. Faz {n} anos.',
      e: [['Mandar o mapa para {A} e {B}', '{A} emoldurou. {B} conferiu as setas e disse que a quarta está errada. Discutiram a quarta seta a tarde inteira. Estão se falando.'],
        ['Destrocar os capachos', 'Você foi até lá de noite e desfez tudo, seta por seta, em onze minutos. Os seus joelhos já foram melhores. De manhã, {A} e {B} se cumprimentaram e não souberam por quê.', 'Destrocou os capachos {dN}, {n} anos depois', '🚪'],
        ['Pedir para queimarem o caderno', '{P} queimou, por respeito. Depois contou que tinha tirado cópia.']] } },
  bilhete: { n: 'guerra do bilhete', ic: '✉️',
    s: ['Apareceu um bilhete debaixo da porta {dA}: "Eu sei o que você faz às quintas". {A} tem certeza de que a letra é {dB}.', '{A} parou de fazer às quintas. Passou para as sextas. {B} não sabe do que se trata.', '{B} também recebeu um: "E eu sei o que você fez". Passou a noite tentando lembrar.', 'Um especialista comparou as letras {dA} e {dB} e concluiu que {AB:os dois|as duas} precisam dormir.', 'Quinta-feira virou assunto proibido {nN}. A assembleia passou para as terças, sem explicação em ata.'],
    f: ['O bilhete veio dentro de um biscoito da sorte. Vinte apartamentos receberam um igual, no mesmo jantar. Só {A} guardou.', 'O bilhete era para o andar de baixo, que faz sapateado às quintas. O andar de baixo já sabia.'],
    mu: 'O bilhete caiu da sua mudança. É a carta 14 de um jogo de detetive que você nunca conseguiu terminar. Faltava a carta 14.',
    c: { b: 'Passar um bilhete misterioso por baixo de uma porta', r: 'Você escreveu "eu sei o que você faz às quintas" com a mão esquerda. Você não sabia. Do outro lado, {A} leu, deu duas voltas na chave e olhou para a parede {dB}.',
      t: '{A}, {dN}, te chamou para uma conversa. Arrumou as gavetas e achou o bilhete, de {n} anos atrás. No verso tem uma conta de dividir e o nome da sua professora.',
      e: [['Perguntar o que era às quintas', 'Era dança de salão. {A} largou por causa do bilhete. Você pagou seis meses de aula. {B}, que também dança, se ofereceu de par.'],
        ['Pedir desculpas', '{A} disse que foi a época mais emocionante da vida {A:dele|dela}. Passou {n} anos sendo alguém com um segredo.'],
        ['Conferir a conta de dividir', 'Estava errada. {A} já tinha corrigido, a lápis, há muito tempo.']] } }
};
X.INFANCIA = ['Férias, três da tarde. {P} cochila na portaria, o elevador está livre e, em casa, acham que você está no 302.', 'Choveu a semana toda, e você já conhece {N} melhor do que o arquiteto. A chuva não para e o corredor é seu.', 'Um domingo comprido {nN}. Os adultos dormiram na frente da televisão. Você está de meia, que não faz barulho.'];
X.BOTOES = { b: 'Apertar todos os botões do elevador e sair', r: 'O elevador parou em todos os andares, com {S} dentro. {S} cumprimentou cada porta. Você ouviu tudo da escada, com a mão na boca.' };
X.FIM = {
  t: ['Acabou {G}, depois de {n} anos. ', 'Depois de {n} anos, apareceu a explicação {dG}. '],
  e: [['Contar para {A} e {B} de uma vez', '{A} e {B} ouviram, ficaram um tempo {AB:quietos|quietas} e pediram para você repetir. Depois combinaram de levar para o túmulo que durou {n} anos por causa disso.'],
    ['Não contar nada', 'Eles continuam brigando, agora com mais calma. Você acompanha da janela, com pipoca.'],
    ['Contar só para {P}', ['{P} já sabia. Sabia desde o começo. Só estava esperando alguém perguntar.', '{P} ouviu até o fim, abriu a gaveta e mostrou um papel com a mesma explicação. A data era do primeiro ano.', '{P} riu até precisar sentar na escada. Depois jurou segredo. O prédio soube antes do jantar.']]],
  m: [['Confessar para {A} e {B}', '{A} e {B} te olharam em silêncio. Era a primeira vez em {n} anos que faziam alguma coisa {AB:juntos|juntas}. Depois riram. Você foi {U:convidado|convidada} a pagar o almoço.'],
    ['Levar para o túmulo', 'Você não contou. Toda vez que o assunto aparece no elevador, você olha para o número do andar com muito interesse.'],
    ['Contar só para {P}', '{P} já sabia. Viu você chegar, viu a mudança e viu tudo. Disse que ninguém perguntou.']]
};

// A ASSEMBLEIA
// t a pauta · s passou · n caiu · a o que fica valendo (tela) · e o que acontece nos anos seguintes · tx taxa por ano e por quantos anos
X.INI = ['Assembleia no salão de festas. A primeira chamada foi às sete, para as cadeiras. A segunda, às sete e meia, para as mesmas pessoas.', 'Assembleia. {S} trouxe microfone. O salão tem quatro metros.', 'Assembleia no salão de festas, entre um escorregador desmontado e um bolo que não é da assembleia.', 'Assembleia. Alguém perguntou se era rápido, e teve quem engasgasse de rir.', 'Assembleia. As cadeiras são de plástico, e a sua tem uma perna com opinião própria.'];
X.PAUTA = {
  fachada: { nm: 'A fachada', ic: '🧱', t: 'A fachada está soltando pastilhas. A última caiu no capô de quem é contra a obra.', s: 'Seis meses de andaime, garantiu o engenheiro, olhando para o chão.', n: 'Compraram uma rede, para as pastilhas caírem com mais calma.', a: 'Obra da fachada', tx: 900, yr: 3, e: ['O andaime {dN} fez {n} anos. O pedreiro já opina na sua decoração, da janela.', 'A obra da fachada {dN} parou por causa de uma chuva que caiu no ano passado.'] },
  elev: { nm: 'O elevador novo', ic: '🛗', t: 'O elevador quebrou de novo, e o técnico foi convidado para a ceia. {O} pede um elevador novo.', s: 'O elevador velho será lembrado no 4º andar, onde morou.', n: 'O elevador fica como está. Está entre o 3º e o 4º.', a: 'Elevador novo', tx: 700, yr: 2 },
  totem: { nm: 'A portaria virtual', ic: '📟', t: 'A proposta é trocar a portaria por um totem com câmera. Quem está servindo o café da reunião é {P}.', s: 'No primeiro dia, o totem barrou {S}, que fez a campanha.', n: '{P} fica. Já sabia do resultado desde a véspera.', a: 'Portaria virtual' },
  volta: { nm: 'A volta {dV}', ic: '🛎️', t: 'O totem não reconhece ninguém de chapéu, de óculos ou com pressa. Querem {V} de volta à portaria.', s: '{V} voltou. Deu bom-dia a cada pessoa pelo nome e entregou quatorze encomendas que o totem tinha recusado.', n: 'Pediram para o totem dizer bom-dia. Ele disse: "não entendi".', a: '' },
  nome: { nm: 'O nome do prédio', ic: '🪧', t: 'Querem trocar o nome do prédio. "{N0}" espanta comprador, segundo {S}. A proposta é "{N2}".', s: 'Agora você mora {nM}. A placa nova custou mais que o conserto do elevador. O carteiro não foi avisado.', n: 'O nome fica. A comissão do nome também fica, e já está olhando para o portão.', a: '' },
  vagas: { nm: 'O sorteio das vagas', ic: '🅿️', t: 'Pauta única: sortear as vagas da garagem todo ano. Quem tem a vaga boa pediu para falar por último.', s: 'A sua deste ano é a 9, atrás da coluna, com vista para a coluna.', n: 'Cada um fica com a vaga que tem e com a que acha que merecia.', a: 'Sorteio anual de vagas', e: ['Sorteio das vagas {dN}. A sua este ano é a 9, atrás da coluna. {A} ficou com duas, por engano, e não falou nada.', 'Sorteio das vagas {dN}. Você tirou a vaga boa. Passou o ano dizendo que nem reparou.'] },
  piscina: { nm: 'A piscina no terraço', ic: '🏊', t: '{O} propõe uma piscina no terraço. Quem mora logo embaixo pediu para constar em ata que mora logo embaixo.', s: 'É inflável, de mil litros, com escala de uso. O seu horário é terça, das 14h10 às 14h25.', n: '{O} comprou um balde grande e não quer conversar.', a: 'Piscina no terraço', tx: 300, yr: 2, e: ['A piscina {dN} foi interditada por causa de um pato de borracha que ninguém assume.', 'Terça, 14h10: o seu horário na piscina {dN}. Choveu às 14h12.'] },
  horta: { nm: 'A horta no terraço', ic: '🍅', t: '{O} quer uma horta no terraço. Trouxe um tomate, para mostrar do que se trata.', s: 'Cada apartamento tem direito a quatro tomates por ano, mediante assinatura.', n: 'O tomate da apresentação foi repartido entre os presentes.', a: 'Horta no terraço', tx: 200, yr: 2, e: ['A horta {dN} deu quatro tomates por apartamento. Os seus chegaram na portaria com o seu nome, um por um.', 'Sumiu uma abobrinha da horta {dN}. A foto dela está no elevador.'] },
  acad: { nm: 'A academia', ic: '🚲', t: 'Querem fazer uma academia no quartinho das bicicletas quebradas.', s: 'Uma bicicleta, um espelho e um cartaz com os músculos. A fila é para o espelho.', n: 'As bicicletas quebradas continuam onde estão. Uma delas é de 1974 e tem dono.', a: 'Academia', tx: 400, yr: 2, e: ['A bicicleta da academia {dN} quebrou. Agora ela é igual às outras.'] },
  camera: { nm: 'A câmera no elevador', ic: '📹', t: '{S} propõe uma câmera no elevador, "por segurança". {A} quer saber quem vai assistir.', s: 'Na primeira semana, o prédio descobriu que todo mundo dança sozinho.', n: 'O elevador continua sem câmera e com um espelho muito beijado.', a: 'Câmera no elevador', e: ['Saiu a retrospectiva da câmera do elevador {dN}. Você aparece em quatro danças.'] }
};
// a regra absurda: t proposta · a como fica na tela · s passou · m a multa
X.REGRA = [
  { t: 'proibir chinelo no elevador social', a: 'Proibido chinelo no elevador social', s: 'Na mesma noite, {S} desceu descalç{S:o|a}, para dar o exemplo.', m: 'Você levou uma multa por chinelo no elevador {dN}. A foto da câmera pegou só o pé. O pé é seu.' },
  { t: 'proibir descarga depois das dez da noite', a: 'Proibida descarga depois das dez', s: 'Às dez e um, ouviram-se onze.', m: 'Multa de {v} {nN}: descarga às 22h04. {S} mora embaixo e tem um relógio muito bom.' },
  { t: 'tornar o bom-dia obrigatório', a: 'Bom-dia obrigatório', s: 'Desde então, metade do prédio sai de casa ao meio-dia.', m: 'Você foi {U:advertido|advertida} {nN} por um bom-dia dado às 12h07.' },
  { t: 'liberar peixe frito só às quartas', a: 'Peixe frito só às quartas', s: 'Quarta-feira, o prédio inteiro cheira a peixe, e a fila do elevador anda de lenço no nariz.', m: 'Bateram na sua porta {nN} por causa de peixe frito numa quinta. Era o seu perfume.' },
  { t: 'aceitar no varal só toalha bege', a: 'Varal: só toalha bege', s: 'Todas as toalhas são iguais agora. Já trocaram onze, sem querer.', m: 'A sua toalha azul foi fotografada, notificada e devolvida {nN}, dobrada.' },
  { t: 'exigir foto três por quatro das visitas', a: 'Visita só com foto 3x4', s: 'A primeira a voltar da porta foi a mãe {dS}.', m: 'A sua visita foi barrada {nN}. Na foto três por quatro, ela estava sorrindo.' },
  { t: 'proibir mudança com barulho', a: 'Mudança só em silêncio', s: 'No sábado, desceram um piano na ponta dos pés.', m: 'Você arrastou uma cadeira {nN}, e chegou uma notificação perguntando para onde você vai se mudar.' },
  { t: 'proibir guarda-chuva molhado na área comum', a: 'Proibido guarda-chuva molhado', s: 'Quando chove, forma-se uma fila na marquise, sacudindo.', m: 'Multa por gotejamento {nN}: três gotas, do portão ao elevador. Estão circuladas a giz.' }
];
X.REG_N = ['{S} vai trazer a ideia de novo no ano que vem, com slides.', '{S} anotou o nome de quem riu.'];
// como convencer: b botão · s deu certo · n não deu
X.ARG = {
  bol2: { b: 'Falar do bolso', s: 'Você dividiu o valor por mês, por dia e por cafezinho. No cafezinho, {A} levantou a mão.', n: 'Você falou de dinheiro. {A} disse que dinheiro não traz felicidade e votou do outro lado.' },
  ego: { b: 'Elogiar {A} em público', s: 'Você lembrou que a ideia, no fundo, sempre foi {dA}. Não era, mas {A} também passou a lembrar.', n: 'Você elogiou {A}. {A} agradeceu, contou a história da família inteira e votou do outro lado.' },
  bol: { b: 'Avisar que tem bolo depois', s: 'Você disse que o bolo só sai depois da votação. {A} pediu para votar logo.', n: 'Você prometeu bolo. {A} está de dieta desde ontem e levou para o lado pessoal.' },
  seg: { b: 'Falar de segurança', s: 'Você disse "segurança" três vezes e não explicou nenhuma. {A} votou com você, por segurança.', n: 'Você falou de segurança. {A} dorme de porta aberta e achou você {U:nervoso|nervosa}.' },
  sos: { b: 'Prometer silêncio', s: 'Você prometeu silêncio. {A} fechou os olhos, imaginou e levantou a mão.', n: 'Você prometeu silêncio, no microfone, com microfonia. {A} votou do outro lado.' },
  bic: { b: 'Perguntar pelos bichos e pelas plantas', s: 'Você perguntou o que ia ser das plantas e dos gatos. {A} não tinha pensado nisso e não pensou em mais nada.', n: 'Você falou dos bichos e das plantas. {A} espirrou só de ouvir e votou do outro lado.' },
  obra: { b: 'Falar de obra', s: 'Você usou a palavra "alvenaria". {A} se ajeitou na cadeira e votou com você.', n: 'Você explicou a obra com as mãos. {A} entendeu que era uma dança e votou do outro lado.' }
};
X.VOTO = { s: ['Passou por {f} a {c}. ', 'Por {f} a {c}, passou. '], n: ['Caiu por {c} a {f}. ', 'Por {c} a {f}, não passou. '], e: ['Deu empate, e o empate é {dS}. '] };
X.ESC = { ok: ['O esconderijo funcionou. {A} regou a samambaia, com você embaixo.', 'Você passou a assembleia atrás da samambaia, ao lado de {A}, que teve a mesma ideia.'], el: 'Quem falta é eleito. {S} viu o seu sapato atrás da samambaia e propôs o seu nome. Foi por unanimidade.' };

// VOCÊ NA PRANCHETA (síndico ou síndica por dois anos)
X.POSSE = ['A pasta do condomínio tem 340 páginas e um guardanapo com telefones. No caixa, {cx}. {P} já te chama de {U:doutor|doutora}. Qual é o seu primeiro ato?', 'Você recebeu um molho com 61 chaves. Quatro abrem alguma coisa. No caixa, {cx}. O prédio espera o seu primeiro ato.'];
X.POSSE2 = 'Mais dois anos. {P} já nem trocou a plaquinha. No caixa, {cx}. O prédio pede uma lei nova.';
// a lei que leva o seu nome: b botão · a tela · r na hora · e anos depois, valendo · m a multa que você leva da própria lei · x recorrendo
X.LEI = [
  { b: 'Quem entrar no elevador comenta o tempo', a: 'No elevador, é obrigatório comentar o tempo', r: 'No primeiro dia, onze pessoas concordaram que estava abafado. {A} levou um gráfico.', e: 'dois vizinhos discutiram no elevador se ia chover e desceram falando do {apA}', m: 'Você subiu calad{U:o|a} do térreo ao seu andar. {S} anotou.', x: 'Você disse que estava pensando no tempo. {S} pediu para constar: "nublado". Multa retirada.' },
  { b: 'Reclamação só por escrito, e em versos', a: 'Reclamação só em versos', r: 'As reclamações caíram pela metade. A outra metade rima "infiltração" com "coração".', e: 'chegou à portaria um soneto sobre o cano do {apA}, muito bem resolvido no final', m: 'Você reclamou da lâmpada do corredor em prosa. {S} devolveu, com um círculo em volta.', x: 'Você recorreu em quatro versos. {S} achou o terceiro fraco, mas perdoou.' },
  { b: 'Toda encomenda acima de dois quilos exige explicação', a: 'Encomenda pesada exige explicação', r: '{A} explicou uma caixa de nove quilos por quarenta minutos. Era um haltere. A explicação foi melhor.', e: '{A} recebeu uma caixa enorme e declarou, em três vias, que era saudade', m: 'Chegou um colchão para você, e você disse só "é um colchão". {S} achou pouco.', x: 'Você contou a noite em que o colchão antigo afundou. {S} se emocionou. Multa retirada.' },
  { b: 'O hall toca bolero às sextas', a: 'Bolero no hall, às sextas', r: 'Na primeira sexta, ninguém. Na terceira, {A} e {P}, sem se olhar, no ritmo.', e: '{A} esperou o elevador dançando e deixou passar três', m: 'Você atravessou o hall numa sexta sem dar um passo de bolero. {S} viu.', x: 'Você ofereceu um bolero como pagamento. {S} aceitou e pisou no seu pé. Ficou por isso mesmo.' },
  { b: 'Cachorro também assina a lista de presença', a: 'Cachorro assina a lista de presença', r: 'A ata da última assembleia tem sete assinaturas e quatro patas. As patas votaram com você.', e: 'um cachorro pediu a palavra na assembleia e foi mais claro que os outros', m: 'O seu nome não estava na lista de presença. O do cachorro do {apA} estava.', x: 'Você mostrou a sua assinatura. Era igual à do cachorro. {S} aceitou as duas.' },
  { b: 'Ninguém aperta o botão do elevador duas vezes', a: 'Botão do elevador: uma vez só', r: 'O prédio aprendeu a esperar. {A} segura uma mão com a outra.', e: 'uma visita apertou o botão duas vezes, e o hall inteiro prendeu a respiração', m: 'A câmera pegou: você apertou, esperou, olhou para os lados e apertou de novo.', x: 'Você alegou tremor. Pediram para você assinar o recurso. A letra saiu firme demais. Multa mantida.' },
  { b: 'Criar o 13º andar, que o prédio não tem', a: 'O 13º andar passa a existir', r: 'O 14º virou 13º, o 15º virou 14º, e o carteiro pediu férias.', e: 'chegou um sofá para o 13º andar, e o 13º e o 14º disseram que não era lá', m: 'Você apertou 12 para chegar ao 13. {S} quer que você decida.', x: 'Você apresentou a planta do prédio. {S} apresentou a sua lei. Você assinou as duas.' },
  { b: 'Bilhete anônimo tem que ser assinado', a: 'Bilhete anônimo, só assinado', r: 'No dia seguinte, o espelho do elevador tinha seis bilhetes, todos assinados por {A}.', e: 'apareceu no elevador um bilhete anônimo, com assinatura e firma reconhecida', m: 'Você deixou um bilhete sem assinar no elevador. {S} reconheceu a letra pela sua gestão.', x: 'Você assinou o bilhete, com atraso. {S} respondeu embaixo, anônimo, com assinatura.' }
];
X.LEI_ECO = 'A Lei {F} continua valendo {nN}: {x}.';
X.LEI_ECO1 = '{lig2}: a Lei {F} ainda vale {nN}. {P} contou que {x}.';
X.MULTA = { t: 'Chegou uma multa {dN}, com base na Lei {F}, que é sua: "{a}". {m} São {v}.', e: [['Pagar {v}, de cabeça erguida', 'Você pagou. {P} emoldurou o recibo: é a única multa da história com o mesmo nome em cima e embaixo.'], ['Recorrer da própria lei', ''], ['Propor o fim da Lei {F}', 'Votaram na hora. Perdeu por 6 a 1. O prédio disse que é tradição.']] };
// problemas do mandato: t · e [botão, resultado, caixa (em mil), aprovação, carma]
X.CASO = [
  { k: 'atraso', ic: '💸', nm: 'O {apA} não paga', t: '{A}, {pA}, não paga o condomínio há quatorze meses e acabou de trocar de carro. O carro está na sua vaga.', e: [['Cobrar no grupo, com nome e valor', '{A} pagou em nove minutos e saiu do grupo. O prédio inteiro entrou no seu privado para agradecer.', 3, 4], ['Conversar na porta', '{A} chorou, te serviu um café e pagou metade. A outra metade era o café.', 1.5, 8], ['Fingir que não viu', 'Você não viu. {A} também não te viu, na garagem, no hall e no elevador, por um ano.', -1, -8]] },
  { k: 'orc', ic: '🔧', nm: 'Três orçamentos', t: 'O portão da garagem fecha quando quer. Chegaram três orçamentos: um barato, um caro e um escrito num guardanapo.', e: [['O barato', 'O portão funciona. Só abre com o hino do time de quem instalou.', -1, -2], ['O caro', 'Ficou perfeito. Ninguém reparou, e isso foi o que mais custou.', -4, 3], ['O guardanapo', 'Veio um senhor de 80 anos com uma chave de fenda e um pedaço de sabão. Nunca mais deu problema. Ele não quis dizer o nome.', -0.3, 14]] },
  { k: 'sobra', ic: '🪴', nm: 'Sobrou no caixa', t: 'Sobraram três mil no caixa. Ninguém reparou. O hall precisa de uma planta. A sua varanda também.', e: [['Comprar uma planta para o hall', 'Uma costela-de-adão enorme. {A} deu nome a ela. O nome é o seu.', -1.5, 12, 1], ['Comprar duas, na mesma nota', 'A nota dizia "plantas". {A}, {mA}, contou as folhas do hall, subiu o olhar até a sua varanda e não disse nada. Isso foi o pior.', -3, -14, -4], ['Devolver para todo mundo', 'Deu quatorze reais por apartamento. Teve reunião para decidir se era pouco.', -3, 6, 2]] },
  { k: 'festa', ic: '🔊', nm: 'Três da manhã', t: 'São três da manhã, e a festa {dA} está na parte do karaokê. Você tem 41 mensagens. Trinta e nove são de quem mora no andar de baixo.', e: [['Subir de pijama e acabar com a festa', 'Você subiu de pijama. Desceu às cinco, rouc{U:o|a}. Foi a melhor apresentação da noite.', 0, -5], ['Mandar um áudio firme no grupo', 'O áudio saiu firme. No fundo, dava para ouvir você cantando junto com a festa.', 0, 4], ['Desligar o disjuntor do andar', 'Silêncio total. O disjuntor era do seu andar.', 0, -3]] },
  { k: 'caixa', ic: '💧', nm: 'A caixa d\'água', t: 'Foram limpar a caixa d\'água e acharam lá dentro uma cadeira de praia. Seca. Alguém usa.', e: [['Investigar', 'Era {A}. Sobe às terças, leva um livro e diz que é o único lugar do prédio sem síndico.', 0, 6], ['Tirar a cadeira', 'No mês seguinte, tinha duas.', -0.3, -2], ['Subir numa terça para ver', 'A água faz um barulho bom. Você ficou até escurecer e não contou para ninguém.', 0, 2]] },
  { k: 'natal', ic: '🎄', nm: 'A decoração de Natal', t: 'Decoração de Natal do hall. {A} quer luz branca. {B} quer luz que pisca. O orçamento quer que você não compre luz.', e: [['Luz branca', 'Ficou elegante. {B} pôs um pisca-pisca dentro do próprio apartamento, virado para o hall.', -1, 2], ['Luz que pisca', '{A} atravessou dezembro de óculos escuros.', -1, 2], ['Pedir para cada um trazer um enfeite', 'Vieram onze anjos, um dinossauro e um ímã de pizzaria. Todo mundo achou a árvore horrível e tirou foto com ela.', 0, 14]] }
];
X.CONTAS = { t: 'Prestação de contas. Em dois anos: {cx} no caixa, {ap}% de aprovação e a Lei {F} em vigor. {hum}', hum: ['O salão está de pé, mas é porque roubaram as cadeiras.', 'Alguém trouxe tomates. São da feira, ele disse.', 'O salão está dividido entre quem quer a palavra e quem quer o bolo.', 'Teve gente que veio só para bater palma. Uma pessoa.'],
  re: 'Tentar mais dois anos', reOk: 'Reeleit{U:o|a}. {A} disse que votou em você porque a outra chapa era {A:ele|ela}.', reNo: 'Você perdeu por um voto. {P} não vota, mas te olhou como quem votaria.', sai: 'Entregar a prancheta', saiR: 'Você entregou a prancheta, as 61 chaves e o guardanapo {aB}. Dormiu nove horas. O grupo te adicionou de volta na manhã seguinte, como "ex".',
  foge: 'Sair pela garagem', fogeR: 'Você saiu pela garagem, de boné. {P} abriu o portão sem perguntar e desejou boa sorte. A prancheta foi encontrada no 4º andar.',
  vit: 'Terceiro mandato. O prédio já não vota: confirma. Puseram o seu retrato no hall, ao lado do extintor.' };
X.MESA = { cobra: ['Cobrar os atrasados', 'Você passou de porta em porta com uma lista. Três pagaram, um se escondeu, e {A} ofereceu um quadro.', 2.5, -5], elev: ['Mandar consertar o elevador', 'O técnico veio, consertou e pediu para tirar uma foto com você, por gratidão.', -2, 9], festa: ['Fazer uma festa no salão', 'Teve torta salgada, bingo e {A} dançando com o extintor. O prédio falou bem de você por uma semana e meia.', -1.5, 11], vist: ['Vistoriar o prédio com lanterna', 'Você andou pelos porões de lanterna na mão. Achou uma bicicleta de 1974, um vazamento e uma sensação de poder.', -0.5, 3] };
X.MUDOU = 'Você se mudou no meio do mandato. A prancheta {dN} ficou com {P}, que já fazia tudo mesmo.';

// CENAS DE CORREDOR
X.ELEV = [
  { t: 'O elevador parou entre dois andares. Dentro, você, {A} e {B}, que não se falam por causa {dG}. O alarme toca uma música.', e: [['Apertar o alarme de novo', 'A música recomeçou do início. Na quarta vez, {A} e {B} reclamaram dela {AB:juntos|juntas}. Foi a primeira concordância em anos.', 3], ['Propor um tratado de paz', 'Em quarenta minutos, vocês redigiram um tratado no verso de uma conta de luz. Valeu até o térreo.', 4], ['Ler a placa do elevador', 'Oito pessoas ou quinhentos e sessenta quilos. {A} e {B} discutiram quantos quilos cabiam a cada um.', 1]] },
  { t: 'O elevador parou, com você, {S} e um bolo de aniversário. O bolo é do {apA}. A festa é agora.', e: [['Cantar parabéns ali mesmo', 'Do poço, o prédio respondeu. O aniversariante apagou a vela pelo telefone.', 5], ['Provar só a beirada', 'Quando a porta abriu, o bolo estava redondo de novo, só que menor. {S} jurou silêncio e tinha glacê no queixo.', 4], ['Proteger o bolo com o próprio corpo', 'Foram cinquenta minutos com o braço esticado. O bolo chegou inteiro. O braço ainda está esticado.', 2]] },
  { t: 'O elevador parou no escuro. Do seu lado, alguém tinha apertado o {apX}, o apartamento que só existe na caixa de correio.', e: [['Puxar assunto', 'Conversaram por quarenta minutos. Foi a melhor conversa do ano. Quando a luz voltou, a pessoa já estava de costas, saindo.', 5], ['Perguntar o nome', 'A pessoa disse o nome no instante em que o motor voltou. Você ouviu "erto". Pode ser qualquer coisa.', 3], ['Acender a lanterna do celular', 'Um guarda-chuva se abriu, com muita educação, entre você e o rosto. "Prefiro assim", disse a voz. Você apagou a lanterna.', 3]] }
];
X.BIL = [
  { t: 'Colaram no espelho do elevador: "Peço a quem faz AQUILO no corredor que pare". Não diz o que é.', e: [['Escrever embaixo: "desculpa"', 'De noite, já tinha mais nove desculpas, cada uma com uma letra. O corredor passou uma semana muito educado.', 4], ['Perguntar o que é AQUILO', 'Responderam: "você sabe". Agora você anda no corredor prestando atenção em tudo o que faz.', 1], ['Parar de fazer tudo no corredor', 'Você passou a atravessar o corredor de lado, em silêncio. No dia seguinte, um bilhete novo: "obrigado".', 3]] },
  { t: 'Bilhete no elevador: "Ao gato que entra na minha cozinha e olha os meus armários: o atum fica na segunda porta". Assinado, {apA}.', e: [['Responder como se fosse o gato', '"Prefiro sardinha", você escreveu. No dia seguinte, tinha sardinha. Você agora tem um compromisso com um gato que nem é seu.', 5], ['Oferecer o seu armário também', 'O gato passou lá, abriu, olhou e não voltou. Você ficou mais {U:ofendido|ofendida} do que esperava.', 2], ['Corrigir uma vírgula', 'Alguém corrigiu a sua correção. O bilhete original já não se lê, mas a gramática está impecável.', 2]] },
  { t: 'Bilhete no elevador: "Vendo piano. Motivo: vizinhos". Embaixo, com outra letra: "Compro. Motivo: silêncio".', e: [['Organizar a vaquinha do piano', 'O prédio comprou o piano por unanimidade e pôs no hall, trancado. {A} pediu a chave, para tirar o pó. Tirou o pó, com refrão.', 5], ['Escrever: "e se ele aprender?"', 'Fizeram uma vaquinha para as aulas. Seis meses depois, {A} erra em lugares novos.', 4], ['Oferecer troca por um violino', 'Todos os bilhetes sumiram no mesmo minuto.', 3]] }
];
// segredo de um morador: t como você descobriu · k o que a ficha passa a dizer · g se você guardar
X.SEG = [
  { t: 'Você subiu ao terraço atrás de uma toalha e achou {A} jantando lá em cima, com vela, guardanapo de pano e dois pratos. O outro era para a vista.', k: 'Janta no terraço às quintas, com a vista.', g: 'Na quinta seguinte, tinha um terceiro prato.' },
  { t: 'Os bilhetes anônimos do elevador são {dA}. Todos. Inclusive os que falam mal {dA}.', k: 'Escreve os bilhetes do elevador, inclusive os contra si.', g: 'Apareceu um bilhete novo no elevador, sem assinatura: "ainda bem que existe gente discreta".' },
  { t: '{A} mora no {apA}, mas a escritura é do apartamento de baixo. Trocaram as chaves na entrega do prédio e foram ficando. Você viu na conta de luz.', k: 'Mora no apartamento errado desde a entrega das chaves.', g: '{A} passou a te cumprimentar com a cabeça, como nos filmes de espião.' },
  { t: 'A sua porta emperrou, você errou de andar e entrou na casa {dA} sem querer. A sala tem uma piscina inflável cheia, uma boia e um guarda-sol.', k: 'Tem uma piscina montada na sala.', g: 'Chegou na sua porta um pacote sem remetente: um pé de pato. O outro pé estava na semana seguinte.' },
  { t: 'Chegou por engano na sua caixa uma carta de amor para o antigo morador do {apA}. Quem responde, há anos, é {A}.', k: 'Responde as cartas de amor de quem morou ali antes.', g: 'Você passou a entregar as cartas por baixo da porta. Na última, a letra já era outra, e o nome no envelope era {dA}.' },
  { t: '{A} ganhou na loteria há anos. Continua reclamando da taxa extra, para não levantar suspeita. O bilhete está numa moldura, atrás da porta do banheiro.', k: 'Está milionári{A:o|a} e reclama do condomínio por disfarce.', g: 'No Natal, a sua conta de luz apareceu paga. {A} reclamou do preço da luz a semana toda.' },
  { t: 'O gato que some todo dia do prédio passa as tardes na casa {dA}, que assinou o abaixo-assinado contra o gato.', k: 'É contra gatos. Tem um, das duas às seis.', g: '{A} te ofereceu um café. O gato sentou entre vocês e ninguém comentou o gato.' },
  { t: 'De madrugada, você viu {A} no hall, de luva, polindo os leões da entrada. Faz isso todo mês. A ata agradece à equipe de limpeza.', k: 'É quem cuida do hall, de madrugada, sem contar.', g: 'No mês seguinte, tinha uma segunda luva em cima do leão da direita. Era do seu tamanho.' }
];
X.SEG_C = { g: 'Guardar para você', p: 'Contar para {P}', r: 'Contar no grupo do prédio', pr: ['{P} ouviu até o fim, fez cara de surpresa e completou com dois detalhes que você não sabia.', '{P} disse que já ia te contar.'], rr: ['O prédio falou disso por uma semana. {A} parou de usar o elevador social e passou a te cumprimentar pela metade.', 'Todo mundo leu, e a conversa mudou para o portão. No dia seguinte, o prédio inteiro foi muito gentil com {A}, e isso foi pior.'] };
// quem cuidava da portaria se aposenta
X.APO = { t: '{P} se aposenta hoje, depois de {n} anos na portaria {dN}. O prédio deu um relógio. {P} te chamou no canto: vai contar uma coisa só, e quem escolhe é você.',
  e: [['Uma coisa sobre {A}', '{A} mantém o seu nome na lista de contato de emergência há anos. Nunca contou porque você podia achar estranho.'], ['Uma coisa sobre o prédio', '"O interfone do {apX} está ligado na portaria", disse {P}. "Nunca morou ninguém lá. A luz, sou eu." Você perguntou por quê. "Prédio sem mistério, ninguém conversa."'], ['Uma coisa sobre você', '']],
  eu: { cri: 'Você tinha seis anos e mandava boa-noite para a portaria pelo interfone, todo dia. {P} nunca trocou de turno por causa disso.', noi: 'Você voltou a pé, às cinco da manhã, uma vez, e ficou meia hora sentad{U:o|a} na escada antes de subir. {P} apagou a luz do hall, para você ter privacidade.', jo: 'No dia em que você se mudou, {P} apostou com o caminhão que você ficava seis meses. "Perdi vinte", disse, contente.' } };

// LINHAS DO ANO
X.E = {
  he: ['{A}, {mA}, se mudou para o {apA} e herdou a guerra. Vinha no contrato, depois da cláusula do gás.', '{A}, {mA}, chegou ao {apA} de mala e caixa. A guerra já estava lá dentro, esperando na sala.', '{A}, {mA}, comprou o {apA}. No anúncio estava escrito "mobiliado". Era a guerra.'],
  mo: ['Morreu {A}, {pA} {dN}. {P} deixou a luz do andar acesa até a missa.', 'Morreu {A}, {pA} {dN}, aos {i} anos. O elevador desceu vazio às sete, como toda manhã, e ficou um tempo de porta aberta.'],
  sa: ['{A}, {pA} {dN}, se mudou. Deixou na portaria uma planta, uma dívida e um abraço.', '{A}, {pA}, foi embora {dN} numa terça, sem avisar. {P} avisou por {A:ele|ela}.'],
  mu: ['{A}, {mA}, se mudou para o {apA} {dN}. {P} já sabia o sobrenome da mãe.', 'Gente nova {nN}: {A}, {mA}, no {apA}. O piano subiu pela janela. Não era para lá.'],
  si: ['{S} assumiu a prancheta {dN}. O primeiro aviso saiu às 6h02, em maiúsculas.', '{S} é {S:o novo síndico|a nova síndica} {dN}. Já mediu as vagas.'],
  po: ['{P} é quem está agora na portaria {dN}. Levou uma semana para saber de tudo.'],
  fi: ['A obra da fachada {dN} terminou. Sem o andaime, a sala ficou clara, e apareceu poeira de três anos.']
};
X.H = { mo: 'Morreu {O}, que morava aqui.', sa: '{O} se mudou daqui.', mu: '{A} chegou.', si: '{A} virou {A:síndico|síndica}.', gi: 'Começou {G}, com {O}.', gf: 'Acabou {G}, com {O}.', rp: '{A}, que dividiu apê com você, veio morar aqui.' };

// O GRUPO DO PRÉDIO (mensagens prontas; quem manda: sind, port, A, B, bd = o bom-dia de sempre)
X.ZAP = {
  bd: ['Bom dia, {N0}! 🌻 Que a sua terça seja como o nosso elevador: devagar, mas chega.', 'Bom dia, {N0}! ☀️ Quem acorda cedo pega a vaga boa.', 'Bom dia, {N0}! 🌷 Hoje é quinta. Ontem mandei que era quinta também, desconsiderem.', 'Bom dia, {N0}! 🙏 Segue flor.'],
  qb: ['ATENÇÃO. O elevador está PARADO. Favor não apertar o botão com RAIVA, ele sente.', 'INFORMO que o técnico do elevador chegou. INFORMO que ele está preso no elevador.'],
  as: ['A ata tem 14 páginas. Peço que LEIAM antes de perguntar o que está na página 2.', 'Quem saiu da assembleia pela JANELA do salão: esqueceu o sapato.'],
  gA: ['Não vou citar nomes, {B1}.', 'Só queria deixar registrado que eu não falei nada. Está tudo na foto.'], gB: ['Se a carapuça serviu, ela é do {apA}.', 'Meu advogado mora no quarto andar e está vendo isso.'],
  au: ['então, pessoal, é rapidinho, sobre o portão... mas antes eu preciso voltar em 1998', 'gente, eu ia escrever, mas eu tô com a mão na massa, literalmente, é pão'],
  ob: ['A obra da fachada entra na FASE DOIS. A fase dois é igual à fase um.'], tt: ['Olá. Sou o totem. Não entendi a mensagem de vocês. Digite 1 para portão.'],
  lei: ['Lembrando a TODOS que a lei continua valendo: {x}.'], po: ['Chegou encomenda para o {apE}. É aquilo que a pessoa estava esperando.', 'Deixaram um pé de tênis na portaria. É o esquerdo. O direito está com o {apA}, que ainda não sabe.']
};

// DIVIDIR APÊ
// w a mania · d na tela, enquanto moram juntos · l quando a pia vence essa pessoa · p a pista na geladeira · c a confissão · h o destino, anos depois
// (onde) o reencontro: t
X.RM = {
  lim: { w: 'da limpeza', d: 'Lava o sabonete.', l: 'lavou tudo às três da manhã, de luva, com raiva e com capricho', p: 'A colher foi lavada, seca e guardada por ordem de tamanho.', c: '{A} confessou, com o pano na mão. Já tinha lavado a prova, a prateleira e a sua metade da geladeira.', h: 'Tem uma rede de lavanderias. Passa o dedo nos móveis dos outros.', t: '{A}, que lavava o sabonete, abriu uma lavanderia na esquina. Reconheceu você pela mancha.' },
  eti: { w: 'das etiquetas', d: 'Escreve o próprio nome no ovo. Em cada ovo.', l: 'lavou só o que tinha o próprio nome. O nome estava em tudo', p: 'No lugar ficou uma etiqueta: "aqui havia um doce".', c: '{A} confessou por escrito, com data, e colou na sua porta.', h: 'Dirige um arquivo público. Acha qualquer papel em nove segundos.', t: '{A}, das etiquetas, atendeu você no arquivo da prefeitura. Achou o seu documento em nove segundos e um garfo seu, etiquetado.' },
  son: { w: 'que dorme de dia', d: 'Só se sabe que mora ali pela conta de luz.', l: 'acordou, achou que a louça era do dia seguinte e lavou', p: 'Sumiu entre as quatro e as cinco da manhã.', c: '{A} nem lembrava. Leu a própria confissão com interesse, bocejou e pediu desculpas pelo que tivesse feito.', h: 'Trabalha no plantão da madrugada. Continua sem saber que dia é.', t: 'Quatro da manhã, pronto-socorro, você com um dedo na porta. Quem atendeu foi {A}, que dormia de dia. Nunca esteve tão acordad{A:o|a}.' },
  vio: { w: 'do violão', d: 'Sabe três acordes. São sempre os mesmos dois.', l: 'compôs uma música sobre a louça, cantou e lavou no refrão', p: 'Tem uma palheta dentro da geladeira.', c: '{A} confessou em lá menor. A música tem quatro estrofes, e o doce só aparece na última.', h: 'Toca em casamentos. Já sabe o quarto acorde.', t: 'No casamento de uma prima sua, o violão da cerimônia era {A}. Tocou a marcha nupcial inteira com três acordes e te piscou no terceiro.' },
  mae: { w: 'das marmitas da mãe', d: 'Recebe trinta potes por mês e devolve vinte e nove. A mãe conta.', l: 'chamou a mãe. A mãe lavou tudo, olhou para vocês e não disse nada', p: 'O pote voltou limpo, com outra tampa e um feijão congelado dentro.', c: '{A} confessou, e a mãe {A:dele|dela} mandou três doces iguais para reparar. Foi o melhor crime da casa.', h: 'Abriu um restaurante com as receitas da mãe. A mãe devolve prato.', t: 'Você entrou num restaurante cheio, e era {dA}. Na cozinha, a mãe contava os potes. Olhou para você e disse: "falta um".' },
  ven: { w: 'que vende de tudo', d: 'Vende brownie, rifa, aquário e a rifa do aquário.', l: 'lavou e pôs a cota de cada um no aplicativo do banco', p: 'No mural da rua tem um anúncio: "vendo doce caseiro, última fatia".', c: '{A} confessou e te ofereceu a última fatia com desconto.', h: 'Tem onze empresas. Ninguém sabe do que são.', t: 'Na capa da revista do avião estava {A}, que vendia rifa no corredor. Você olhou para o lado. {A} estava na poltrona do lado, vendendo a revista.' },
  nam: { w: 'do namoro por telefone', d: 'Termina toda terça. Quarta tem jantar.', l: 'terminou o namoro, lavou a louça chorando e reatou no último prato', p: 'Tem um bilhete na geladeira: "desculpa, foi uma noite difícil". Com um coração, riscado.', c: '{A} confessou. Tinha terminado às nove e precisava de açúcar. Reatou às dez, com a colher na mão.', h: 'Virou terapeuta de casal. É muito procurad{A:o|a} às terças.', t: 'A terapeuta de casais que todo mundo indica é {A}, que terminava às terças. Atende às quartas. Está com a mesma pessoa há anos.' },
  pla: { w: 'da planilha', d: 'Cronometra o banho de todo mundo. O gás está dividido por minuto.', l: 'calculou o custo da hora parada da pia e lavou, por economia', p: 'A planilha da casa tem uma linha nova: "doce (depreciação)".', c: '{A} confessou e lançou o valor na planilha, em seis parcelas.', h: 'É fiscal do imposto. Dizem que sorri quando a conta fecha.', t: 'Você caiu na malha fina. Do outro lado da mesa estava {A}, da planilha. Abriu a sua pasta e perguntou se o banho ainda leva onze minutos.' },
  bic: { w: 'que esconde um bicho', d: 'Jura que o barulho no quarto é o rádio. O rádio come alface.', l: 'pôs o bicho na pia, para lamber. Lavou depois, com muito detergente e muita vergonha', p: 'As marcas na tampa são de quatro dentes, bem pequenos.', c: '{A} confessou pelo bicho. O bicho estava no colo, com calda no bigode, sem nenhum remorso.', h: 'É veterinári{A:o|a}. Chama o cliente pelo nome do cachorro.', t: 'O plantão veterinário era de {A}, que escondia um bicho no quarto. O bicho ainda está lá, em cima do balcão, com crachá.' },
  pro: { w: 'que está sempre em prova', d: 'Colou fórmulas até no chuveiro. Vocês todos sabem o seno de trinta.', l: 'lavou recitando os ossos da mão. São vinte e sete, e três copos', p: 'Na tampa tem uma conta: "1 doce ÷ 4 = 1".', c: '{A} confessou. Disse que a prova era de madrugada e que glicose é revisão.', h: 'Dá aula. A prova {A:dele|dela} é difícil, e a janela fica aberta.', t: 'Na porta de uma escola, {A}, que vivia em prova, corrigia uma pilha delas. Deu zero para um, olhou para você e mudou para meio.' }
};
X.PIA = {
  t: 'A louça da casa está na pia desde domingo. É uma louça sem dono. {A}, {mA}, passou por ela e assobiou. {B}, {mB}, também.',
  d: ['Quinto dia. A pia fechou. Agora vocês bebem água no saleiro.', 'Nono dia. Uma panela se mexeu. Pode ter sido a luz. {A} e {B} almoçam na rua e não comentam.'],
  lava: ['Lavar tudo', 'Lavar tudo, sem falar nada'], esp: ['Esperar', 'Aguentar mais uns dias', 'Aguentar até o fim'],
  r: ['Você lavou no primeiro dia. {A} e {B} apareceram na cozinha no último prato, com o pano na mão, muito {AB:dispostos|dispostas}.', 'Você lavou no quinto dia. Achou no fundo da pia um garfo que ninguém comprou. Ele agora é da casa.', 'Você lavou no nono dia, com um cabo de vassoura e respeito. Ninguém agradeceu, mas {A} baixou os olhos.'],
  v: 'Você venceu. {A}, {mA}, {l}.', fim: 'Ninguém lavou. Vocês compraram outra louça e puseram a pia no contrato, como mais um morador.'
};
X.DOCE = ['o seu pudim', 'a sua torta de limão', 'o seu bolo de cenoura', 'a sua mousse de maracujá'];
X.GEL = { t: 'Sumiu da geladeira {W}. Na casa, naquela noite, estavam {L}. {pista} Quem foi?', ok: 'Acertou.', no: '{A} se ofendeu com educação e com razão. Uma semana depois, quem confessou foi {C}, {mC}.', cad: ['Comprar um cadeado', 'Você pôs um cadeado na geladeira e perdeu a chave na segunda-feira. Foram quatro dias de pizza, em paz.'] };
X.GAS = { t: '{A}, {mA}, apresentou a planilha do gás. Cada banho foi cronometrado. A média da casa é seis minutos. O seu é onze.',
  e: [['Pagar a diferença · {v}', 'Você pagou. {A} deu baixa e te mandou o recibo de um banho.'], ['Dizer que depois acerta', '{A} anotou com caneta: {v}. "Eu não esqueço", disse, sorrindo. Você também achou graça.'], ['Tomar banho frio, por princípio', 'Você tomou banho frio por três dias. No quarto, o princípio perdeu. {A} estava no corredor, com o cronômetro.']] };
X.VOLTA = { viz: 'O caminhão de mudança parou na frente {dN}, e desceu {A}, {mA}, que dividiu apê com você há {n} anos. Vai morar no {apA}. Trouxe a mesma panela.',
  gas: ['Pagar o gás · {v}', 'Com juros, a dívida do gás deu {v}. {A} conferiu, deu baixa e te abraçou. O recibo já estava pronto. Faz {n} anos que estava pronto.'], gas0: ['Perguntar da louça', '{A} tem um prato daquela pia. Guardou. Não disse se lavou.'],
  jan: ['Marcar um jantar', 'Jantaram até tarde. Cada um lembra de outra pessoa que nunca lavava nada. A louça ficou na pia, por tradição.'], fing: ['Fingir que não reconheceu', 'Você olhou para o teto. {A} cantarolou o toque do seu despertador daquela época. Ninguém resiste a isso.'] };
X.TOP = { rua: 'Descer para a rua', cand: ['Se candidatar a síndico', 'Se candidatar a síndica'] };
X.CAND = { ok: 'Você se candidatou. Era a única chapa. Mesmo assim, contaram duas vezes.', no: 'Você perdeu para {A}, {mA}, que prometeu elevador, sol e vaga para todos. Está em ata.' };
})();
