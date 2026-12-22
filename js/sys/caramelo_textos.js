/* BoboLife — Vida de caramelo: linhas, dicionário e nomes (o motor está em caramelo.js; as cenas de escolha, em caramelo_cenas.js)

   A VOZ. Quem escreve é o cachorro, em primeira pessoa, no passado, frase curta. Ele acha que trabalha ali.
   · Tira a conclusão errada com calma e nunca pisca para o leitor.
   · Conhece o mundo pelo cheiro e pelo que cai no chão. Não entende dinheiro, relógio nem palavra comprida.
   · Nada de "abanei o rabo de alegria", "melhor amigo", latido escrito ou lição de vida.

   MARCAS NO TEXTO (resolvidas por VB.tx):
   {o} o/a do cachorro · {cansado|cansada} pelo sexo do cachorro
   {K} nome · {oK} "o Caio" · {OK} "O Caio" · {doK} {noK} {proK} {aoK} {peloK} {comK} · {eleK} {EleK} {deleK} {neleK} {leleK} (lo/la) · {K:um|uma}
   letras: K criança · D quem cuida · V vizinho (vida humana sua) · G gato · A amor · L poodle
   {N} meu nome · {I} o invasor de todo dia · {II} idem com maiúscula · {n} placar · {E} o que enterrei · {EE} onde · {ck} {cd} {ca} cheiros
   «fala de gente»: só aparecem as PALAVRAS que o cachorro já aprendeu; o resto vira blá. */
'use strict';
(function () {
const B = window.B, VB = B && B.sys && B.sys.caramelo;
if (!VB) return;
const L = VB.L; // linhas por assunto
const add = (k, a) => { L[k] = (L[k] || []).concat(a); };

// ======================================================================
// DICIONÁRIO: palavra → o que ela quer dizer, segundo ele
// ======================================================================
VB.PAL = {
  NAO: ['NÃO', 'Continue, mas olhando para mim.'],
  VEM: ['VEM', 'Depende do que está na outra mão.'],
  SENTA: ['SENTA', 'O preço do biscoito.'],
  PATA: ['PATA', 'Dou uma pata, recebo um biscoito. Chama comércio.'],
  DEITA: ['DEITA', 'Eu já estava.'],
  BANHO: ['BANHO', 'A casa fica com menos saídas.'],
  RUA: ['RUA', 'O lado certo da porta.'],
  JAVOLTO: ['JÁ VOLTO', 'Mentira de tamanho variado.'],
  FEIO: ['FEI{O}', 'Meu nome quando falta um chinelo.'],
  BONITO: ['BONIT{O}', 'Meu nome quando tem visita.'],
  SOFA: ['SOFÁ', 'Lugar de onde eu acabei de descer.', 'familia'],
  DESCE: ['DESCE', 'Ver SOFÁ.', 'familia'],
  QUEME: ['QUEM É', 'Ordem para latir. Às vezes não é ninguém. Ninguém também se assusta.'],
  QUEMFEZ: ['QUEM FEZ ISSO', 'Pergunta sobre outro cachorro.'],
  FRANGO: ['FRANGO', 'Não precisa explicar.'],
  PEDACINHO: ['SÓ UM PEDACINHO', 'Contrato.'],
  ACABOU: ['ACABOU', 'Nunca acabou. Olhar a outra mão.'],
  LARGA: ['LARGA', 'Elogio. Quer dizer que eu peguei uma coisa boa.'],
  CHEGA: ['CHEGA', 'Último carinho. Empurrando a mão com o focinho, penúltimo.'],
  ESPERA: ['ESPERA', 'A pior.'],
  CUIDADO: ['CUIDADO', 'Palavra que chega depois do copo.'],
  QUIETO: ['QUIET{O}', 'Latir para dentro.'],
  OBRIGADO: ['OBRIGAD{O}', 'Dizem quando eu não fiz nada. Quando eu fiz, dizem FEI{O}.'],
  COITADO: ['COITAD{O}', 'Palavra que vem com comida.'],
  BOMDIA: ['BOM DIA', 'Barulho que a pessoa faz para passar por cima de mim.'],
  BISCOITO: ['BISCOITO', 'Dinheiro.'],
  OSSO: ['OSSO', 'Comida que a gente guarda para ter assunto.'],
  GATO: ['GATO', 'Vizinho de cima.'],
  MALA: ['MALA', 'Caixa que leva a pessoa embora e devolve outra, parecida.'],
  FICA: ['FICA', 'O contrário de MALA.'],
  VACINA: ['VACINA', 'Abelha que mora no jaleco.'],
  VET: ['VETERINÁRIA', 'Casa onde todo mundo me elogia e alguém me trai.'],
  CARRO: ['CARRO', 'Casa que balança e às vezes termina em VACINA.'],
  ASPIRADOR: ['ASPIRADOR', 'Bicho sem rabo. Engole meia e chama chuva.'],
  CHUVA: ['CHUVA', 'O que acontece depois do ASPIRADOR.'],
  VISITA: ['VISITA', 'Pessoa que ainda não me deu nada.'],
  VO: ['VÓ', 'Pessoa que diz NÃO com a boca e SIM com a mão.', 'familia'],
  DIETA: ['DIETA', 'Defeito no pote.'],
  FOGOS: ['FOGOS', 'O céu brigando com o céu.'],
  CARNAVAL: ['CARNAVAL', 'Semana em que o chão tem gosto.'],
  DOMINGO: ['DOMINGO', 'Dia em que o osso vem com gente em volta.'],
  SEGUNDA: ['SEGUNDA-FEIRA', 'Dia em que todo mundo sai para procurar o DOMINGO.'],
  FERIAS: ['FÉRIAS', 'Doença boa. A pessoa fica em casa e cheira a coco.'],
  CELULAR: ['CELULAR', 'Pedra que recebe carinho o dia inteiro e não abana nada.'],
  SAUDADE: ['SAUDADE', 'O cheiro da roupa quando a pessoa não está dentro.'],
  TEAMO: ['TE AMO', 'Duas palavras que vêm sem biscoito. Aceito assim mesmo.'],
  PASSEAR: ['PASSEAR', 'Melhor que RUA, porque alguém vem junto.'],
  CASA: ['CASA', 'Onde conhecem o barulho das minhas unhas no piso.'],
  NINGUEM: ['NINGUÉM', 'Quem derrubou o lixo.'],
  SOZINHO: ['SOZINH{O}', 'Quando só tem eu e a geladeira conversando.', 'familia'],
  DEVAGAR: ['DEVAGAR', 'Do jeito que eu ando agora.', '', 9],
  GASOLINA: ['GASOLINA', 'Água que os carros bebem. Cheira a viagem.', 'posto'],
  CALIBRAR: ['CALIBRAR', 'Dar ar para quem já está no chão.', 'posto'],
  PROVA: ['PROVA', 'Papel que deixa gente magra e com olho fundo.', 'facul'],
  CALOURO: ['CALOURO', 'Filhote de gente, safra de fevereiro.', 'facul'],
  GOL: ['GOL', 'Motivo para derrubarem pipoca.', 'estadio'],
  JUIZ: ['JUIZ', 'Homem de quem todo mundo conhece a mãe.', 'estadio'],
  SIRENE: ['SIRENE', 'Cachorro muito grande que mora dentro do caminhão.', 'bombeiro'],
  PRONTIDAO: ['PRONTIDÃO', 'Dormir de bota.', 'bombeiro'],
  MARE: ['MARÉ', 'O mar tentando de novo.', 'praia'],
  MILHO: ['MILHO', 'Osso amarelo de quem não tem osso.', 'praia'],
  PEDAGIO: ['PEDÁGIO', 'Casinha que eu abro latindo.', 'caminhao'],
  CHEGAMOS: ['CHEGAMOS', 'Outro lugar para fazer xixi.', 'caminhao'],
  SAIDEIRA: ['SAIDEIRA', 'A primeira de várias.', 'rua'],
  TROCO: ['TROCO', 'Pedrinhas que as pessoas devolvem uma para a outra. Provei. Não.', 'rua']
};
// aviso no diário quando ele aprende uma palavra
VB.APRENDEU = [
  'Palavra nova: {p}. {d}', 'Aprendi {p}. {d}', 'Repetiram tanto que ficou: {p}. {d}', 'Hoje entendi {p}. {d}', 'Mais uma para a coleção: {p}. {d}', 'Peguei mais uma no ar: {p}. {d}', 'Juntei o barulho com a coisa: {p}. {d}', 'Falaram devagar, para eu pegar: {p}. {d}'
];

// ======================================================================
// NOMES: cada canto do bairro chama de um jeito
// [masculino, feminino, linha, caminhos em que não cabe]
// ======================================================================
VB.NOMES = [
  ['Genérico', 'Genérica', 'Na farmácia eu sou {N1}. Dizem que faz o mesmo efeito.'],
  ['Costeleta', 'Franja', 'Na barbearia eu sou {N1}. Sento na cadeira do canto e espero a minha vez, que nunca chega.'],
  ['Pão de Queijo', 'Pão de Queijo', 'As crianças da escola me chamam de {N1}. Não corrijo. Pode render.'],
  ['Irmão', 'Irmã', 'Na igreja eu sou {N1}. Fico no fundo e saio antes da sacola.'],
  ['Fiado', 'Conta', 'No bar eu sou {N1}. Todo mundo me conhece e ninguém resolve.'],
  ['Sai', 'Sai', 'No açougue o meu nome é {N1}. Atendo do mesmo jeito.'],
  ['Acumulado', 'Sorte', 'Na lotérica eu sou {N1}. Passam a mão em mim antes de marcar os números e depois me olham diferente.'],
  ['Segunda Via', 'Segunda Via', 'No cartório eu sou {N1}. Disseram que já viram um cachorro igual.'],
  ['Canino', 'Canina', 'No dentista eu sou {N1}. Eles estudaram anos para chegar nisso.'],
  ['Gerente', 'Gerente', 'Na porta do banco eu sou {N1}. Sou quem mais atende.'],
  ['Atrasado', 'Atrasada', 'No ponto de ônibus eu sou {N1}. Nunca cheguei depois de ninguém. Eu já estava lá.'],
  ['Parafuso', 'Arruela', 'Na oficina eu sou {N1}. Diz o mecânico que no fim sempre sobra {um|uma}.'],
  ['Descanso', 'Pausa', 'Na academia eu sou {N1}. Deito no colchão azul e mostro como se faz.'],
  ['Amostra', 'Amostra', 'Na feira eu sou {N1}. Provo tudo e não levo nada.'],
  ['Alfredo', 'Alzira', 'A senhora do 8 me chama de {N1}. Era {o marido|a irmã} dela. Nesse eu capricho.'],
  ['Testemunha', 'Testemunha', 'Na delegacia eu sou {N1}. Vi tudo. Não perguntaram.'],
  ['Tampinha', 'Tampinha', 'O pessoal da reciclagem me chama de {N1}. Eles acham valor em qualquer coisa.'],
  ['Presidente', 'Presidenta', 'No dominó da praça eu sou {N1}. Durmo durante a reunião.'],
  ['Visita', 'Visita', 'No hospital eu sou {N1}. Fico na porta. Quem sai chorando sai pelo meu lado.'],
  ['Horário de Verão', 'Hora Extra', 'Na firma da esquina eu sou {N1}. Apareço, atrapalho todo mundo e sentem a minha falta.']
];
VB.NOME1 = { m: ['Caramelo', 'Farofa', 'Tobias', 'Biscoito', 'Pipoca', 'Paçoca', 'Bolinha', 'Sócio', 'Tostado', 'Torresmo', 'Jorge', 'Amendoim', 'Fubá', 'Beiju', 'Cuscuz', 'Chinelo', 'Gilson', 'Pingado'], f: ['Caramela', 'Farofa', 'Paçoca', 'Pipoca', 'Canjica', 'Amora', 'Belinha', 'Rapadura', 'Tapioca', 'Cocada', 'Neide', 'Broa', 'Manteiga', 'Pamonha', 'Sandália', 'Marlene', 'Pitanga', 'Moela'] };
VB.GENTE = { m: ['Tonho', 'Valdir', 'Osmar', 'Nilton', 'Ademir', 'Josué', 'Edson', 'Cícero', 'Genival', 'Walter', 'Dirceu', 'Arlindo', 'Moacir', 'Célio'], f: ['Tereza', 'Neusa', 'Cida', 'Lourdes', 'Sônia', 'Rosana', 'Ivone', 'Jussara', 'Zilda', 'Dalva', 'Marilene', 'Conceição', 'Fátima', 'Elza'] };
VB.GATOS = { m: ['Osvaldo', 'Ministro', 'Cleiton', 'Doutor Paulo', 'Nelson', 'Fiscal', 'Agenor'], f: ['Margarete', 'Tábata', 'Dona Vera', 'Suelen', 'Excelência', 'Odete', 'Inspetora'] };
VB.AMORES = { m: ['Bento', 'Tango', 'Jambo', 'Chico', 'Vadinho', 'Trovão'], f: ['Pretinha', 'Jabuticaba', 'Malhada', 'Estrela', 'Nina', 'Violeta'] };
VB.POODLES = { m: ['Lorde', 'Barão', 'Pompom', 'Frederico'], f: ['Duquesa', 'Lady', 'Chantilly', 'Condessa'] };
VB.CH_K = ['banana', 'giz de cera', 'tangerina', 'chiclete de uva', 'terra molhada', 'leite com chocolate', 'massinha', 'pão com manteiga'];
VB.CH_D = { rua: ['farinha e pressa', 'café coado', 'manteiga quente'], familia: ['alho e roupa limpa', 'cebola e sabonete', 'café e amaciante'], posto: ['graxa e sabonete', 'café velho e pneu'], facul: ['chave e café', 'giz e bala de hortelã'], estadio: ['amaciante e chuteira', 'grama e cânfora'], bombeiro: ['fumaça e sabão de coco', 'borracha e café'], praia: ['limão e protetor solar', 'fritura e maresia'], caminhao: ['café na garrafa e estrada', 'óleo e bala de menta'] };

// ======================================================================
// LINHAS — cada uma sai no máximo uma vez por vida
// ======================================================================
// filhote (até 1 ano)
add('filhote', [
  'Abri os olhos. Tinha luz. Fechei. Abri de novo e continuava lá. Vou ter que lidar com isso.',
  'Tem alguém me seguindo. É comprido, amarelo e mora atrás de mim. Quase peguei hoje.',
  'Espirrei e levei um susto comigo. Passei a tarde sem me falar.',
  'Comi uma pedra. Não era. Comi outra, para ter certeza.',
  'Meu latido saiu fino. Treinei a noite inteira. Várias janelas acenderam para prestigiar.',
  'Aprendi escada, só na parte de subir. A outra parte fica para quando eu crescer.',
  'Dormi dentro de um sapato e sobrou sapato.',
  'Tomei leite até a barriga encostar no chão. Andei assim mesmo, levando ela comigo.',
  'Mordi o dedo de uma pessoa e ela fez um barulho. Mordi de novo: o mesmo barulho. Funciona sempre.',
  'Descobri que a noite é igual ao dia, só que ninguém me carrega.',
  'Uma formiga e eu fomos na mesma direção por um tempo. Ela chegou antes. Tinha compromisso.',
  'Caí de lado e continuei andando com as pernas. Demorou para eu perceber que não estava indo.'
]);

// qualquer lugar
add('geral', [
  'Uma coisa caiu no chão e eu cheguei antes da pessoa. Só quero deixar registrado.',
  'Perguntaram quem era {o bonitão|a bonitona}. Procurei em volta. Ninguém apareceu, então assumi o cargo.',
  'Cocei a orelha e a perna foi junto até o fim. Não mando nessa perna.',
  'Um balão estourou. Revistei a área até de noite.',
  'Espirrei e uma pessoa disse SAÚDE. Fiquei esperando, mas não era de comer.',
  'Duas pessoas brigaram perto de mim. Deitei no meio. Ninguém briga direito desviando de cachorro.',
  'Latiram longe. Lati também. Não sei o assunto, mas sou a favor.',
  'A lua estava inteira. Na outra semana, alguém tinha comido metade. Não fui eu.',
  'O sol foi embora de novo. Ele sempre volta, mas eu não comento, para não dar azar.',
  'Encontrei uma poça. Entrei. Saí. Entrei de novo, para conferir. Estava molhada das duas vezes.',
  'Passei a tarde tentando pegar uma mosca. Empatou.',
  'Me deram um biscoito em formato de osso. Agradeço a homenagem, mas prefiro o osso.',
  'Uma pessoa tirou foto de mim dormindo. Acordei e ela pediu desculpa. Dormi de novo, para ela terminar o serviço.',
  'Passou um carro com a cabeça de um cachorro para fora. Ele estava lendo muito depressa.',
  'Rolei numa coisa ótima. Todo mundo abriu caminho.',
  'Comi grama. Devolvi a grama. Era só para conferir.',
  'Uma criança me contou um segredo dentro da orelha. Fez cócega. Pode ficar tranquila: não entendi.',
  'Perdi um dente. Procurei, achei e enterrei. Vamos ver o que nasce.',
  'Sonhei que corria atrás de uma bicicleta. Acordei e as pernas ainda estavam indo.',
  'Passei a manhã olhando para uma porta. Ela abriu. Quase tudo funciona se a gente olhar o bastante.',
  'Uma moça me chamou de coitad{o} e me deu metade de um frango. Espero que amanhã ela esteja com a mesma opinião.',
  'Um carro buzinou para mim. Lati de volta. Ele que começou.',
  'Um velho sentou e não falou nada. Sentei do lado e não falei nada também. Foi uma conversa comprida.',
  'Choveu pedra, pequena e gelada. Comi o que deu.',
  'Uma pessoa mostrou a mão vazia para mim. As duas. Cheirei: numa delas teve salame, ainda hoje.',
  'Fizeram uma roda e bateram palma para uma pessoa soprar fogo num bolo. Ela apagou, deram parabéns e acenderam a luz. Podiam ter deixado acesa desde o começo.',
  'Um senhor me explicou a vida inteira dele. Na parte triste eu mudei de lado, para ele ter onde pôr a outra mão.',
  'Encontrei um buraco que já estava pronto. Entrei. Cabia. Gosto quando pensam em mim.',
  'Achei uma sacola que respira. Quando o vento para, ela morre. Quando volta, ela vai embora. Não me envolvi.',
  'Uma pessoa tropeçou em mim e pediu desculpa. Na segunda vez pediu menos. Na quarta trouxe uma almofada.',
  'Vi um cachorro andar num carrinho de bebê. Ele tem quatro pernas. Contei.',
  'Fiquei olhando para um canto da parede até todo mundo olhar também. Não tinha nada. Fui dormir.',
  'Me ofereceram ração com gosto de churrasco e, do lado, tinha churrasco. Escolhi sem pressa.',
  'Bocejei. A pessoa do lado bocejou. Bocejei outra vez e ela também. Consigo mandar nelas, é só ir com calma.'
]);
// mundo de bairro (cidade)
add('bairro', [
  'Passou um cachorro dentro de uma bolsa. Ele me olhou como quem cumpre pena.',
  'Tinha um saco plástico me encarando do outro lado da rua. Ficamos nisso um bom tempo. Ventou e ele correu.',
  'Achei metade de um salgado. A outra metade está por aí. Abri investigação.',
  'Devolvi a bolinha para um menino e ele jogou fora de novo. Na quarta vez fiquei com ela, por responsabilidade.',
  'O caminhão do lixo passou e levou tudo o que a rua tinha de bom. Corri atrás para pedir explicação.',
  'Enfiei a cabeça numa grade e a cabeça ficou. Vieram quatro pessoas, um sabão e muita opinião.',
  'Um homem fez "psiu". Fui. Não era comigo. Cobrei a viagem: meia linguiça.',
  'Segui um cheiro por onze quarteirões. Era de um churrasco de ontem. Cheguei atrasad{o}, mas fui.',
  'Uma velhinha subiu a rua com a sacola da feira. Fui atrás até o portão dela. Ninguém tentou nada. É assim quando o serviço é bem-feito.',
  'Encontrei um cachorro igual a mim na porta de vidro do banco. Não cheira a nada. Não confio.',
  'Alguém deixou um portão aberto. Entrei, vi tudo e saí. Está em ordem.',
  'Um pombo andou dois quarteirões na minha frente sem voar. Falta de respeito ou amizade, ainda estou apurando.',
  'Um entregador esqueceu a marmita aberta no banco da moto. Agora eu sei o que ele ia almoçar.',
  'A porta do mercado abre sozinha para mim. Passei a manhã entrando e saindo, para ela não se sentir esquecida.',
  'Uma moça mostrou para a outra uma tela. Era eu, pequen{o}, dentro da mão dela. Não senti nada.',
  'Passaram correndo umas duzentas pessoas de tênis. Fui junto até a frente. No fim me deram uma medalha e uma banana. A medalha eu devolvi.',
  'Tomei água de uma tigela na porta de uma loja. Do lado tinha uma placa. Bebi na frente da placa, por educação.',
  'O rapaz da obra me deu a casca do ovo cozido e ficou com o resto. Cada um com o que gosta.'
]);
// jornal do poste
add('poste', [
  'Notícias do poste: cachorro novo na rua de cima. Come ração cara e não faz alarde.',
  ['Notícias do poste: {oL} passou por aqui de sapato. Quatro sapatos.', { se: c => c.po.st >= 1 }],
  'Notícias do poste: tem gente com dor de dente na rua 7.',
  'Notícias do poste: choveu em cima das notícias. Escrevi tudo de novo.',
  'Notícias do poste: ninguém respondeu o que eu perguntei ontem.',
  'Notícias do poste: trocaram o poste. Eram trinta anos de arquivo.',
  'Notícias do poste: o cachorro do 40 fugiu outra vez. Foi visto feliz.',
  'Notícias do poste: pintaram de branco até a metade. Censura.',
  'Notícias do poste: passou alguém grande e com medo. Deve ter sido o barulho de ontem no céu.',
  ['Notícias do poste: {oG} esteve aqui. Gato não assina, só encosta. Reconheci pelo tom.', { se: c => c.ga.st >= 1 }],
  ['Notícias do poste: {oA} passou hoje cedo. Voltei lá onze vezes, para confirmar a hora.', { se: c => c.am && c.am.st > 0 }],
  'Notícias do poste: o do 33 está comendo escondido. Informação dele mesmo.'
]);
// estações
add('verao', [
  'O chão está mordendo. Ando só pela sombra, uma de cada vez.',
  'O céu explodiu à meia-noite e todo mundo se abraçou. Fiquei embaixo da mesa, segurando o chão.',
  'Um homem vende gelo doce num carrinho. Vou atrás dele por causa dos pingos. Hoje foi uva.',
  'Todo dia o céu escurece na mesma hora e cai água. Depois para, como se nada tivesse acontecido. Falta descobrir quem manda.',
  'Passei o dia com a língua para fora. Ninguém comentou.',
  ['Choveu tanto que a rua virou rio. Passou um chinelo. Depois passou outro. Não eram par.', { at: 'B' }],
  ['Dormi de barriga no piso frio do mercado até um rapaz me empurrar para fora com o rodo. Fui escorregando. Voltei para ele fazer de novo.', { at: 'B' }],
  'Tinha um ventilador ligado numa porta aberta. Fiquei na frente dele com as orelhas para trás. Parecia que eu estava indo.',
  'As pessoas estão com menos roupa e mais pressa de ficar paradas. Nesse ponto a gente se entende.'
]);
add('outono', [
  'As folhas estão caindo. Ninguém está fazendo nada a respeito.',
  'Esconderam de mim uns ovos embrulhados, com uma pressa que eu nunca vi. Sei onde estão. Não mexi: {oD} fez cara séria.',
  'Anoiteceu mais cedo. Reclamei. No dia seguinte anoiteceu mais cedo ainda.',
  'Varreram as folhas para um monte. Desfiz o monte, para elas poderem ir embora.',
  'Os dias ficaram da cor do meu pelo. Estou mais difícil de achar.',
  ['As crianças passam às sete da manhã, com sono e pão na mão. A parte do pão me interessa.', { at: 'B' }],
  'O vento trouxe o cheiro de uma padaria que eu não conheço. Anotei a direção com o focinho.',
  ['Encheram a rua de barracas e em cada uma tinha um peixe me olhando. Dia bom.', { at: 'B' }]
]);
add('inverno', [
  'Frio. Dormi enrolad{o}, com o focinho embaixo do rabo. É para isso que ele serve.',
  'Uma senhora me vestiu um suéter. Não pedi. Não tirei.',
  'Acenderam uma fogueira, penduraram bandeirinha e distribuíram milho. Concordo com tudo, menos com as bombinhas.',
  'Comi uma paçoca com papel e tudo. O papel não acrescentou nada.',
  'De manhã as pessoas soltam fumaça pela boca. Mantive distância. Depois vi que eu também solto. Mantive distância de mim.',
  ['Tem uma tampa na rua de trás que solta ar quente. Fiz reserva.', { at: 'B' }],
  'Dormimos três cachorros encostados. De manhã ninguém comentou.',
  'Uma criança perguntou se eu estava com frio. A mãe disse que não. Continuei tremendo, só do lado da criança.',
  'Tinha sopa. Não me deram. O cheiro eu tomei inteiro.'
]);
add('primavera', [
  'Tive um desentendimento com uma abelha. Meu focinho ficou do tamanho de uma manga. Riram, mas com gelo.',
  ['A árvore da esquina ficou amarela de um dia para o outro e vieram tirar foto. Fiz xixi nela igual. Não mudo com ninguém por causa de sucesso.', { at: 'B' }],
  ['Apareceram cartazes de gente sorrindo em todos os postes. Nenhum cheira a nada. Deixei meu comentário em cada um.', { at: 'B' }],
  'O ar está cheio de pozinho. Espirrei dezesseis vezes e uma senhora me benzeu.',
  'Penduraram luzinhas que piscam. Lati para a primeira. Depois vi que eram muitas e mudei de estratégia.',
  ['Tem um homem de vermelho dando bala na porta da loja. A barba dele sai. Só eu sei.', { at: 'B' }],
  'Um passarinho caiu do telhado. Fiquei de guarda até a mãe descer. Ela me agradeceu com três bicadas.',
  'As formigas levaram um pão inteiro embora, aos pouquinhos. Admiro. Mas o pão era meu.',
  'Tudo quanto é bicho está apaixonado e avisando. Ninguém dorme.'
]);

// ---------- por caminho ----------
add('rua', [
  'Abri a padaria. Quer dizer: fiquei na porta até abrirem.',
  'Jantei às seis no 12, às sete no 20 e às oito no 33. Dormi cedo, por respeito ao estômago.',
  'Alguém pôs um pote de água na calçada e escreveu uma palavra do lado. Bebi. A palavra não tinha gosto.',
  'Dormi na porta do mercado. Quem entra desvia para um lado, quem sai desvia para o outro. Organizei o trânsito.',
  'O moço da farmácia abriu a porta e disse que lá fora estava quente demais. Passei a tarde no ar gelado, entre os xaropes.',
  { id: 'sofa1', t: 'Puseram um sofá velho na calçada. Hoje eu tive sala.' },
  { id: 'sofa2', t: 'Levaram o sofá. Fiquei em pé onde era a sala.', dep: 'sofa1' },
  '{OD} deixou cair um pão com a manteiga para baixo. Para cima também servia.',
  'O pessoal do bar discutiu até tarde quem é o meu dono. Fui embora com nenhum deles.',
  'Atravessei na faixa. Os carros pararam. Um homem aprendeu comigo e veio atrás.',
  'Fizeram um portão onde era passagem. Sentei e esperei. Três dias depois tinha um buraco embaixo, do meu tamanho.',
  'Quarta é o dia do lixo da churrascaria. Não sei contar os dias, mas sei contar a quarta.',
  'A escola inteira passou por mim de uma vez, na hora da saída. Saí de lá com onze carinhos e meio pão de queijo.',
  ['Me deram uma cama nova, de caixa de geladeira. É grande. Aluguei a parte de trás para {oG}.', { se: c => c.ga.st >= 1 }]
]);
add('familia', [
  'Tem uma porta fria que guarda toda a comida. Quando ela abre, eu me apresento.',
  'Saíram e eu fiquei tomando conta. Tentaram entrar uma mosca, um barulho e o vento. Nenhum conseguiu.',
  { id: 'trav1', t: 'Eles voltaram. Achei que nunca mais. Foi o tempo de uma soneca e um travesseiro.' },
  { id: 'trav2', t: 'O travesseiro tinha as penas dentro. Agora tem fora. Todo mundo pode ver do que ele é feito.', dep: 'trav1' },
  'Dormi no meio da cama. Eles ficam nas beiradas. Cabemos todos, eu principalmente.',
  'Tem um cachorro no espelho do corredor. Não late, não cheira e me copia em tudo. Estou cuidando do caso.',
  { id: 'vo', t: 'A vó disse que cachorro não come na mesa. Aí derrubou uma carne. Depois outra. Nunca vi uma pessoa derrubar tanta comida com tanta pontaria.' },
  'Ligaram o aspirador. Briguei com ele pela sala inteira. No fim ficou mudo e foi preso no armário.',
  'Penduraram a roupa no varal. Escolhi uma meia. A meia não reclamou.',
  'Todo dia {oD} entra num cômodo pequeno e fecha a porta. Eu fico do lado de fora, responsável.',
  'Trocaram o sofá de lugar. Dormi onde ele estava, em protesto.',
  'Chegou visita. Examinei sapato, sacola e caráter. Pode entrar.',
  '{OD} passa a manhã falando com uma tela cheia de rostos. Lati e todos os rostos riram. Agora também trabalho lá.',
  'Aprendi a abrir a porta da cozinha. Fecharam com um banquinho. Aprendi o banquinho.',
  'Compraram uma cama para mim. Bonita. A caixa em que ela veio é melhor.'
]);
add('posto', [
  'Os carros chegam com fome e {oD} põe a comida deles por um buraco do lado. Nenhum mastiga.',
  'Um carro chegou e não saiu mais. Abriram a boca dele e ficaram olhando. Fiquei junto, com cara de quem entende.',
  'De madrugada somos eu, {oD}, a luz e as mariposas. A gente se reveza.',
  'Um ônibus inteiro desceu para ir ao banheiro. Quarenta pessoas, trinta e uma mãos com salgado.',
  'Me puseram um boné. Tirei. Puseram. Tirei. Na quinta vez vi que ele faz sombra e assumi o cargo.',
  'Durmo do lado da bomba 3. As outras funcionam por conta própria.',
  'Um motorista me perguntou o caminho, brincando. Olhei para a esquerda. Ele foi. Deve ter chegado.',
  'Tem uma casinha com escovas que engole os carros. Um entrou marrom e saiu branco. Não quero saber o que fizeram com ele.',
  'Faltou luz e as bombas dormiram. Fui de janela em janela explicando a situação.',
  'Um motorista chorou no volante com o tanque já cheio. Pus as patas na porta. Ele abriu o vidro e a gente ficou ouvindo o rádio.',
  'O chão daqui cheira a motor e a café. Agora eu também. Os cachorros da rua de cima me tratam por senhor{|a}.',
  '{OD} dormiu em pé, encostad{D:o|a} na bomba. Chegou um carro. Lati baixinho, só para {eleD}.',
  'Venderam o último pão de queijo para um homem de gravata. Fui com ele até o carro. Ele abriu a mão antes de abrir a porta.'
]);
add('facul', [
  'Assisti a uma aula inteira de cálculo. Dormi na parte difícil, igual aos outros.',
  'Semana de prova: ninguém come sentado e todo mundo me abraça. Engordei.',
  'Um professor falou cinquenta minutos olhando para mim. Os outros estavam nas telas. No fim ele agradeceu a minha participação.',
  'Os que chegam em fevereiro cheiram a casa de mãe. Em junho já cheiram a macarrão de copo.',
  'Dormi na biblioteca. A moça pediu silêncio. Olharam todos para um rapaz, mas era eu que roncava.',
  'Saí na foto da formatura. Fiquei na frente, de lado, que é o meu melhor.',
  'No laboratório não me deixam entrar. Latiram lá dentro, em inglês. Respondi daqui.',
  'Um grupo passou a noite discutindo como salvar o mundo. Cuidei da pizza, que estava mais perto.',
  'Fizeram eleição do centro acadêmico e eu tive quarenta e dois votos. Fui a única chapa que não brigou.',
  'Greve. O campus ficou vazio e o bandejão fechou. Nessa pauta eu tenho posição.',
  'Me chamam de Professor{|a}. Um professor de verdade disse que o salário é parecido.',
  'Um rapaz dormiu em cima dos livros, no banco. Dormi em cima do rapaz. Ele passou. Eu não soube da minha nota.',
  'Descobri que cada prédio tem uma sala com café. Descobri na ordem.'
]);
add('estadio', [
  'Entrei em campo no segundo tempo. Toquei na bola. Foi o lance mais aplaudido.',
  'De noite a grama é minha. De dia eu empresto.',
  'Nosso time perdeu. Sei pelo jeito de andar. Fiquei na porta do vestiário e encostei em cada perna que saía.',
  'Nosso time ganhou. Voou água, gente e uma chuteira. A chuteira está comigo.',
  'Roí a bandeirinha do escanteio. Continua sendo escanteio, pelo que eu vi.',
  'Tem um homem que corre só de um lado do campo, com uma bandeira. Fui mostrar para ele que existe o outro.',
  'Doze mil pessoas gritaram a mesma palavra. Não era comida.',
  'Depois do jogo, a arquibancada vira um restaurante de um prato só: amendoim.',
  '{OD} lava trinta camisas iguais e sabe de quem é cada uma. Eu também sei. A gente se olha e não conta.',
  'Um zagueiro entrou em campo comigo no colo. Achei justo, porque eu moro aqui.',
  'Treinaram na chuva. Rolaram todos na lama e ninguém brigou com eles.',
  'O goleiro reserva conversa comigo no banco. A gente tem tempo.',
  'O homem do cachorro-quente passou por mim e disse que não era o que eu estava pensando. Era melhor.'
]);
add('bombeiro', [
  'A sirene começou. Respondi. Ela parou antes. Ela sempre para antes.',
  'Eles descem escorregando por um cano. Eu vou pela escada. Alguém aqui precisa ter modos.',
  'Voltaram com cheiro de fumaça e sem conversa. Passei de um em um. Com o último, demorei mais.',
  'Lavaram o caminhão. Fiquei dentro, para não ser confundid{o}.',
  'Tem um par de botas do lado de cada cama. Contei. Faltava uma. Devolvi.',
  'Fizeram um treinamento de busca e acharam que eu achei a vítima. Eu achei o sanduíche da vítima.',
  'Uma escola veio visitar. Mostraram a mangueira, a escada e eu. A fila mais comprida foi a minha.',
  'Dormi no meio da formação. {OD} olhou para a frente. O canto da boca {deleD} olhou para mim.',
  'De madrugada o rádio chia e todo mundo levanta junto. Eu levanto antes. O rádio respira antes de falar.',
  'Me deram um capacete. Com ele eu ouço menos e mando mais.',
  'Passaram o dia tirando água de dentro das casas. Carreguei um chinelo para fora. Depois voltei e trouxe o par.',
  'Tocou o telefone e era engano. Fomos do mesmo jeito até a esquina, eu e o caminhão. Já estávamos de pé.'
]);
add('praia', [
  'Cavei um buraco e encontrei areia. Cavei mais. Areia. Estou achando que é só isso até o fim.',
  'Apareceu um peixe morto na beira. Passei ele em mim. Todo mundo se afastou, com respeito.',
  'Os turistas ficam vermelhos, depois descascam, depois vão embora. Já vi isso em camarão.',
  'Um homem enterrou o filho até o pescoço e foi comprar milho. Fiquei de guarda, desenterrando aos poucos.',
  'Bebi do mar. Está estragado.',
  'Tem um siri que anda de lado para eu não saber aonde ele vai. Eu sei. Para o buraco.',
  'Vi uma prancha sozinha no meio da água. Nadei até lá e trouxe. O dono estava embaixo dela, reclamando.',
  'Começou a chover. Todo mundo saiu correndo de dentro da água, para não se molhar.',
  'Uma família esqueceu um isopor aberto. Fiquei com ele até esvaziar.',
  'De tardinha os pescadores puxam a rede e gritam juntos. Grito também. Me pagam em sardinha.',
  'Fim de temporada. Ficamos a areia, {oD}, eu e um guarda-sol sem dono. Agora tem dono.',
  'Uma onda me derrubou por trás. Não achei correto. Eu estava falando com outra.',
  'Uma moça passou creme nas costas e cheirava a coco. Lambi o ombro. Não era coco. Continuo sem saber o que era.'
]);
add('caminhao', [
  'Pus a cabeça para fora. Estou lendo o estado inteiro de uma vez.',
  '{OD} canta sempre a mesma música. Eu uivo na parte que {eleD} esquece.',
  'Paramos com mais trinta caminhões. Cheirei todos os pneus de um lado. O outro lado fica para a volta.',
  { id: 'carga1', t: 'Carga de melancia. Não mexi.' },
  { id: 'carga2', t: 'Carga de ração. Também não mexi, mas foi outro tipo de força.', dep: 'carga1' },
  'O caminhão subiu a serra gemendo. Fiquei em pé no banco, para ajudar.',
  'Pesaram o caminhão comigo dentro. Ninguém quis comentar o resultado.',
  'Perdemos uma cidade hoje. Ela estava lá na frente e, quando olhei, estava atrás.',
  '{OD} conversou com a foto do painel antes de dormir. Depois conversou comigo. Eu respondo mais.',
  'Chuva na estrada. Dois braços limpam o vidro, um para cada lado, e nunca terminam.',
  'Tinha vaca dos dois lados. Lati para as da esquerda. As da direita ficaram para a volta, por justiça.',
  'Em cada parada tem um cachorro que mora lá. A gente se cheira e troca de estado por um minuto.',
  'Uma cancela desceu para prender a gente. Lati e ela subiu. {OD} ainda deu um dinheiro para a moça, por educação.',
  'Quebrou uma peça e ficamos dois dias no mesmo lugar. Conheci tudo: uma árvore, uma placa e outra árvore.'
]);

// velhice
add('velho', [
  { id: 'v_escada', t: 'A escada ganhou degraus novos. Ninguém me avisou.' },
  { id: 'v_latido', t: 'Latiram longe. Levantei a cabeça, concordei e deitei.' },
  'Estou ouvindo menos. De BANHO, nada. De FRANGO, tudo.',
  'Meu focinho ficou branco. No começo achei que fosse farinha e lambi por uns dias.',
  { id: 'v_inv', t: '{II} apareceu. Lati sentad{o}. Funcionou igual. Podia ter feito assim desde o começo.', se: c => VB.placar(c) > 20 },
  'Um cachorro novo quis brigar. Olhei para ele até ele lembrar que tinha coisa para fazer.',
  'As pessoas agora se abaixam mais para falar comigo. O chão deve ter melhorado.',
  'Esqueci por que tinha vindo até aqui. Fiquei. Sempre acontece alguma coisa.',
  'Os cheiros antigos estão mais fortes que os novos. Passei a tarde cheirando um ano que já foi.',
  'A comida agora vem com um comprimido escondido no meio. Como os dois, para não magoar quem escondeu.',
  'Choveu, e a minha pata já sabia desde ontem. Nem precisei do aspirador.',
  'Puseram um tapetinho onde eu escorrego. Escorrego do lado.',
  { id: 'v_caixa', t: 'Sonhei com uma caixa de sapato. Eu cabia.', se: c => c.fl.caixa },
  'Um filhote veio me perguntar como se faz. Dormi na frente dele, para ele ver.',
  'Hoje me carregaram para subir. Fui olhando a paisagem, como se fosse ideia minha.',
  'Corri. Foi pouco e foi torto, mas teve gente que viu.'
]);

// gato
add('gato', [
  ['{OG} sentou no meu quadrado de sol. Sentei na sombra {deleG} e fiquei olhando.', { se: c => c.ga.st >= 1 }],
  ['{OG} derrubou um vaso, olhou para mim e saiu. Quando vieram ver, só tinha eu ali. É assim que se faz fama.', { se: c => c.ga.st >= 1 }],
  ['{OG} me trouxe uma barata morta e pôs do meu lado. Acho que é salário.', { se: c => c.ga.st >= 2 }],
  ['Vi {oG} cair do muro. {EleG} me viu ver. Ficamos em silêncio, e assim vai continuar.', { se: c => c.ga.st >= 2 }],
  ['{OG} lavou a minha orelha com a língua, muito rápido, e foi embora com raiva.', { se: c => c.ga.st >= 2 }],
  ['{OG} dorme encostad{G:o|a} em mim, de dia, na frente dos outros. Ninguém fala nada. Nem a gente.', { se: c => c.ga.st >= 3 }]
]);
// pombinha
add('pomba', [
  { id: 'pomba1', t: 'Tem uma pomba que anda atrás de mim catando o que eu derrubo. Chamo isso de equipe.' },
  { id: 'pomba2', t: 'A pomba não veio hoje. Derrubei farelo do mesmo jeito.', dep: 'pomba1' },
  { t: 'A pomba voltou com outra pomba. Apresentou a gente. Eu acho.', dep: 'pomba2' },
  { t: 'A pomba pousou na minha cabeça e ficou. Andei com cuidado o resto do dia.', dep: 'pomba1' }
]);
// poodle
add('poodle', [
  { id: 'poodle1', t: 'Mudou para o 15 {L:um cachorro|uma cachorra} com quatro bolas nos pés e uma no rabo. Chama {L}. Parou, me olhou e fez xixi com a pata erguida mais alto do que precisava.', se: c => c.po.st < 1 },
  { t: 'Levaram {oL} para cortar o cabelo. Voltou com mais bolas do que foi. Ninguém teve coragem de falar.', dep: 'poodle1' },
  ['{OL} veio até mim sem a pessoa {deleL} ver e pediu para cheirar a rua. Mostrei os três melhores pontos.', { se: c => c.po.st >= 1 }],
  ['{OL} agora rola na mesma poça que eu. Depois diz em casa que escorregou.', { se: c => c.po.st >= 2 }]
]);
// amor
add('amor', [
  ['Domingo {oA} veio me ver. Ficamos olhando a rua, um para cada lado, para não perder nada.', { se: c => c.am.st >= 3 }],
  ['Guardei metade de uma linguiça para {oA}. Metade mesmo. Medi três vezes.', { se: c => c.am.st >= 2 }],
  ['Uivei para o lado do portão verde. Demorou. Aí veio a resposta.', { se: c => c.am.st >= 2 }],
  ['Vento do outro lado da cidade. Fiquei com o nariz levantado até ele acabar.', { se: c => c.am.st >= 1 }]
]);

// criança que cresce (faixa de idade dela)
add('kid', [
  ['{OK} divide o lanche comigo. Ficou combinado assim: {eleK} come o meio, eu como a casca.', { ka: [4, 8] }],
  ['{OK} fez em mim um penteado com fita. Andei assim a tarde toda. Ninguém riu na minha frente.', { ka: [4, 8] }],
  ['{OK} lê para mim. Aponta as letras com o dedo e demora. É a história de um coelho. Não aparece comida em nenhuma página.', { ka: [6, 9] }],
  ['{OK} perdeu um dente e pôs embaixo do travesseiro. No meu tempo a gente enterrava.', { ka: [6, 9] }],
  ['{OK} me ensinou a jogar futebol. Eu sou o gol.', { ka: [7, 11] }],
  ['{OK} passou com os amigos e não me chamou. Fez só um sinal pequeno com a mão, embaixo da mochila. Eu vi. Fiz um sinal pequeno com o rabo.', { ka: [11, 13] }],
  ['{OK} agora anda com um caroço em cada ouvido e não me escuta chegar. Chego igual.', { ka: [12, 16] }],
  ['{OK} cresceu mais um palmo. Quando era do meu tamanho, a gente se olhava sem ninguém abaixar.', { ka: [10, 14] }],
  ['A voz {doK} mudou. Cheirei para conferir. Por baixo ainda é {ck}.', { ka: [13, 15] }],
  ['{OK} estuda até tarde com a luz acesa. Deito em cima do pé {deleK}, para {eleK} não ir embora sem querer.', { ka: [14, 18] }],
  ['{OK} me contou uma coisa que não contou para ninguém. Está guardada junto com {E}.', { ka: [11, 18], se: c => c.en && !c.en.fora }],
  ['{OK} chegou tarde, sem sapato e com cheiro de festa. Fui na frente até o quarto, mostrando onde a madeira não range.', { ka: [16, 22] }]
]);

// invasor de todo dia: linha com o placar ({n} = quantas vezes ele já foi embora)
VB.INV = {
  rua: { n: 'o homem de amarelo', q: [58, 66], l: [
    'O homem de amarelo tentou entrar outra vez, com a bolsa de papel. Lati e ele foi embora. Placar: eu {n}, ele 0.',
    'Placar da semana: o homem de amarelo veio cinco vezes e foi embora cinco vezes. Total: {n} a 0.',
    'O homem de amarelo agora faz carinho antes de fugir. Não muda o resultado: {n} a 0.',
    'O homem de amarelo enfiou uns papéis na caixinha e correu. Devia ser um pedido de desculpas. {n} a 0.'
  ] },
  posto: { n: 'a moto do entregador', q: [70, 85], l: [
    'A moto do entregador chegou roncando. Corri atrás e ela fugiu. {n} a 0.',
    'A moto parou de repente e ficou me olhando. Não estava no combinado. Voltei andando, como quem ia para o outro lado. Conta como vitória: {n} a 0.',
    'Já espantei a moto {n} vezes. O entregador disse que devia me pagar por me usar de alarme. Aguardo.'
  ] },
  facul: { n: 'o rapaz das quatro rodinhas', q: [40, 55], l: [
    'O rapaz das quatro rodinhas passou de novo em cima da tábua barulhenta. Lati até a esquina. {n} a 0.',
    'O rapaz das quatro rodinhas caiu sozinho. Não corri. Cheirei o joelho e ajudei a procurar a tábua. Amanhã continua: {n} a 0.',
    'Hoje eram três tábuas de uma vez. Dividi a atenção. Fugiram as três. {n} a 0.'
  ] },
  estadio: { n: 'o homem do apito', q: [6, 10], l: [
    'O homem do apito veio mandar no campo outra vez. Lati com mais doze mil pessoas. Quando acabou, ele saiu escoltado. {n} a 0.',
    'O homem do apito mostrou um cartão vermelho para um dos nossos. Comi o cartão. {n} a 0.',
    'Hoje o homem do apito era uma mulher. Corre mais. O resultado foi o mesmo: {n} a 0.'
  ] },
  bombeiro: { n: 'a sirene', q: [80, 110], l: [
    'Ela gritou, eu gritei mais comprido. Ela parou primeiro. Eu {n}, sirene 0.',
    'Trocaram a sirene por uma nova, mais fina. Está invicta há um dia. Contando a antiga: {n} a 0.',
    'Agora os rapazes uivam junto comigo quando ela começa. Foi ideia minha. {n} a 0.'
  ] },
  praia: { n: 'o mar', q: [600, 900], l: [
    'O mar veio até a minha pata. Lati e ele voltou. Estamos nisso há tempos, e um dos dois vai ter que ceder. {n} a 0.',
    'O mar recuou bastante hoje de manhã. Achei que tinha vencido de vez. De tarde ele pensou melhor. {n} a 0.',
    'Virei de costas um minuto e o mar levou a minha bola. Fui buscar. Contou como dois: {n} a 0.'
  ] },
  caminhao: { n: 'a cancela', q: [45, 70], l: [
    'Mais uma cancela tentou segurar a gente. Durou um latido e meio. {n} a 0.',
    'Teve cancela que subiu antes de eu latir. A fama corre pela estrada. {n} a 0.',
    'Dormi e perdi três cancelas. Elas aproveitaram e pararam a gente do mesmo jeito. Descontei: {n} a 0.'
  ] }
};
VB.INV.familia = VB.INV.rua;

// chegada em cada caminho ([primeira vez, volta])
VB.CHEGA = {
  rua: ['A rua é comprida, tem duas calçadas e nenhuma porta. {OD}, da padaria, cheira a {cd} e joga pão com a mão esquerda. Fiquei.', 'Voltei para a rua. Ela não perguntou onde eu estava.', 'De novo na rua. {OD} jogou um pão sem levantar os olhos, como se eu tivesse ido ali na esquina.', 'Voltei. Fiz a ronda inteira no primeiro dia. Tinham mudado uma lixeira de lugar sem me consultar.'],
  familia: ['Agora eu moro do lado de dentro. Tem parede, tem pote com o meu nome e tem {oD}, que cheira a {cd}.', 'Voltei para casa. O pote estava no mesmo lugar, lavado.', 'Arranhei a porta uma vez só. {OD} abriu e disse a palavra comprida que diz quando chora.', 'Voltei. O sofá tinha um pano novo por cima. Pus o meu pelo de volta no lugar.'],
  posto: ['Agora eu moro num posto de gasolina. Tem luz a noite toda e tem {oD}, que cheira a {cd} e divide a marmita sem eu pedir. Eu peço mesmo assim.', 'Voltei para o posto. A bomba 3 estava triste, dava para ver.', 'Voltei para o posto. {OD} já tinha separado a marmita em duas partes.'],
  facul: ['Agora eu moro numa faculdade. São doze prédios, um gramado e muita gente com sono. {OD}, da portaria, abriu o portão e disse que eu estava atrasad{o} para a aula.', 'Voltei para a faculdade. Perguntaram se eu tinha trancado a matrícula.', 'Voltei para a faculdade. As pessoas são outras. O sono é o mesmo.'],
  estadio: ['Agora eu moro num estádio. São vinte mil cadeiras e uma grama só. {OD}, que cuida das camisas, me pôs para dormir em cima das toalhas.', 'Voltei para o estádio. A grama tinha crescido um dedo sem mim.', 'Voltei para o estádio. {OD} me jogou uma toalha limpa e continuou dobrando.'],
  bombeiro: ['Agora eu moro com os bombeiros. São doze, dormem de meia e correm quando o sino toca. {OD} me mostrou qual é a minha toalha.', 'Voltei para o quartel. Eles estavam em fila. Entrei no meu lugar.', 'Voltei para o quartel. A minha toalha estava pendurada, com o meu nome escrito de caneta.'],
  praia: ['Agora eu moro na praia. Aqui a rua é de areia e não acaba. {OD}, do quiosque, pôs arroz com peixe num pote e disse que era por minha conta.', 'Voltei para a praia. O mar tinha avançado na minha ausência. Resolvi em uma manhã.', 'Voltei para a praia. {OD} contou os guarda-sóis, contou eu, e disse que agora fechava.'],
  caminhao: ['Agora eu moro numa cabine. A casa anda e a rua vem até a gente. {OD} dirige e eu olho.', 'Voltei para o caminhão. O banco ainda tinha o meu formato.', 'Voltei para a cabine. {OD} abaixou o vidro do meu lado antes de ligar o motor.']
};
VB.COMECO = [
  { id: 'caixa', p: 'rua', w: 4, fl: 'caixa', m: ['📦', 'Nasci numa caixa de sapato, número 42'], t: ['Nasci numa caixa de sapato, número 42. Éramos quatro. Alguém deixou a caixa na porta do mercado e foi embora. Deve ter errado o endereço.', 'Antes do almoço, três foram embora em três colos diferentes. Sobrei eu, que estava dormindo.'] },
  { id: 'feira', p: 'rua', w: 3, m: ['🥟', 'Nasci embaixo da barraca do pastel'], t: ['Nasci embaixo da barraca do pastel, na hora de maior movimento. A primeira notícia que eu tive do mundo foi óleo quente.', 'Minha mãe mudou a gente de lugar quatro vezes, um por um, pela nuca. Eu fui por último. Gostei da viagem.'] },
  { id: 'quintal', p: 'familia', w: 3, m: ['🪣', 'Nasci atrás de um tanque de lavar roupa'], t: ['Nasci num quintal, atrás do tanque. Éramos seis e a minha mãe tinha oito lugares. Sobrava.', 'Do meu pai se sabe que pulou um muro. Os outros cinco foram para outras casas. Eu fiquei nesta, porque já estava deitad{o} nela.'] },
  { id: 'pneu', p: 'posto', w: 1.4, m: ['🛞', 'Nasci entre os pneus de um posto'], t: ['Nasci no depósito de um posto de gasolina, no meio dos pneus. Por duas semanas achei que um deles era a minha mãe.', 'A minha mãe era outra, magra e quente. Mas o pneu também me tratou bem.'] },
  { id: 'abrigo', p: 'familia', w: 1.8, m: ['🏷️', 'Fui escolhid{o} numa feira de adoção'], t: ['Nasci num lugar com quarenta cachorros falando ao mesmo tempo. Aprendi a dormir com assunto.', 'Um dia puseram um laço em cada um e levaram a gente para uma praça. Um casal parou na minha frente. Eu estava roendo o laço. Disseram: «esse aqui».'] },
  { id: 'neto', p: 'rua', w: 0, m: ['🐾', 'Nasci com a orelha de alguém da família'], t: ['Nasci numa casa de portão verde. A dona olhou para a minha orelha e ficou um tempo sem falar. Disse que já tinha visto aquela orelha em {AV}.', 'Eu nunca soube quem era {AV}. Mas quando me soltaram na calçada eu já conhecia o caminho da padaria.'] }
];

// invasor depois que o homem de amarelo se aposenta
VB.INV.moca = { n: 'a moça de amarelo', q: [58, 66], l: [
  'A moça de amarelo passou. Lati. Ela latiu de volta. Estou estudando a situação. {n} a 0.',
  'A moça de amarelo deixou os papéis e foi embora no tempo dela. Conto como vitória: {n} a 0.',
  'A moça de amarelo se abaixou para amarrar um tênis. Vigiei o outro. {n} a 0.',
  'A moça de amarelo me mostrou a bolsa aberta, sem eu pedir. Conferi. Tudo papel. {n} a 0, mas com respeito.'
] };

// linhas que saem em toda vida, na estação marcada (voltam na última página)
VB.SEM = [
  [3, 'Rodei três vezes antes de deitar. Na terceira o chão fica pronto.'],
  [6, 'Apareceu um quadrado de sol no chão, do meu tamanho. Deitei nele. Quando ele andou, eu andei.'],
  [9, 'Deitei bem no caminho de todo mundo. Assim ninguém passa sem me consultar.'],
  [12, 'A chuva veio. Ontem ligaram o aspirador. Já avisei duas vezes que uma coisa puxa a outra.'],
  [23, 'Ligaram o aspirador. Olhei para o céu e nem esperei: fui para baixo de uma mesa. Choveu de noite.'],
  [36, 'Hoje choveu sem aspirador. Passei a tarde revendo o que eu sabia.']
];
VB.TESOURO = 'Passei para conferir {E}. Continua lá. Boa terra.';
VB.QUASE = 'As pessoas têm falado baixo perto de mim. Escuto melhor assim.';
VB.CRESCEU = 'Fui ver {oK}. Cresceu um palmo e meio enquanto eu estava na estrada. Conferi com o focinho: agora eu bato na cintura.';

// coisas para enterrar: [o que é, onde ficou, resultado]
VB.ENT = [
  ['o chinelo esquerdo de um homem sério', 'embaixo do pé de manga', 'Enterrei o chinelo esquerdo. O direito eu deixei, para ele ter por onde começar a procurar.'],
  ['uma chave que abre não sei o quê', 'atrás do muro da igreja', 'Enterrei uma chave. Em algum lugar tem uma porta esperando. Ela que espere.'],
  ['o controle da televisão', 'no canteiro da praça', 'Enterrei o controle. Naquela noite a família conversou.'],
  ['uma dentadura', 'do lado do orelhão', 'Enterrei uma dentadura. Agora o chão também morde, se precisar.'],
  ['um osso de respeito', 'embaixo do banco da praça', 'Enterrei um osso que era quase uma perna. Tapei, pisei em cima, dei a volta e fingi que estava passando.'],
  ['uma bola furada', 'no fundo do terreno baldio', 'Enterrei uma bola que já tinha morrido. Foi uma cerimônia simples.'],
  ['um pé de meia com bolinhas', 'embaixo da jabuticabeira', 'Enterrei a meia de bolinhas. Tinha o cheiro inteiro de uma pessoa. Achei melhor guardar.'],
  ['um sino de bicicleta', 'na raiz do ipê', 'Enterrei um sino. Quando piso em cima com força, a terra atende.'],
  ['a tampa de uma panela de pressão', 'atrás do ponto de ônibus', 'Enterrei a tampa da panela. O feijão daquela semana foi difícil para todos.']
];

// ======================================================================
// FARO: o que dá para fazer entre uma estação e outra
// ======================================================================
VB.ALVOS = {
  rua: [['açougueiro', 'm'], ['moça da farmácia', 'f'], ['homem da lotérica', 'm']],
  familia: [['vó', 'f'], ['visita de domingo', 'f'], ['vizinho do churrasco', 'm']],
  posto: [['caminhoneiro do pernoite', 'm'], ['moça da loja', 'f'], ['motoqueiro da coxinha', 'm']],
  facul: [['calouro da coxinha', 'm'], ['professora de cálculo', 'f'], ['moço do bandejão', 'm']],
  estadio: [['homem do espetinho', 'm'], ['moça do amendoim', 'f'], ['zagueiro reserva', 'm']],
  bombeiro: [['cabo da cozinha', 'm'], ['sargenta', 'f'], ['recruta', 'm']],
  praia: [['homem do milho', 'm'], ['turista do queijo', 'f'], ['pescador', 'm']],
  caminhao: [['dona do restaurante', 'f'], ['borracheiro', 'm'], ['motorista do lado', 'm']]
};
// jeito de pedir: [id, rótulo, "cai com", acertos, erros] (Q = a pessoa)
VB.JEITOS = [
  ['olho', 'Olhar sem piscar', 'olhar parado', [
    'Olhei. {OQ} olhou. Quem pisca paga. {EleQ} piscou.',
    'Olhei só para a mão, nunca para a cara. {OQ} foi perdendo o apetite e me passou o resto.',
    'Olhei de baixo para cima, com a cabeça um pouco de lado. Durou meio minuto e rendeu meia coxinha.',
    'Sentei na frente {doQ} e olhei. {EleQ} mudou de lugar. Mudei também. No terceiro lugar {eleQ} dividiu.'
  ], [
    'Olhei sem piscar. {OQ} também não piscou. É alguém do ramo.',
    'Olhei tanto que {oQ} perguntou se tinha alguma coisa na cara. Limpou a boca. Era a única prova.',
    'Olhei. {OQ} disse que não tinha mais nada e mostrou as duas mãos. Eu não tinha perguntado das mãos.',
    'Olhei muito. {OQ} ficou com pena, tirou uma foto e foi embora com ela.'
  ]],
  ['pata', 'Pôr a pata no joelho', 'pata no joelho', [
    'Pus uma pata no joelho {doQ}. Uma só, de leve, como quem bate numa porta. Abriu.',
    'Pus a pata e tirei. Pus de novo. Na terceira vez já tinha alguma coisa caindo.',
    'Dei a pata sem ninguém pedir. {OQ} se sentiu escolhid{Q:o|a} e pagou por isso.',
    'Pus a pata e deixei lá. {OQ} comeu com uma mão só, até desistir e me dar a parte da outra.'
  ], [
    '{OQ} pegou a minha pata, apertou, disse «MUITO PRAZER» e foi embora sem deixar nada.',
    'Pus a pata na calça {doQ}. Era calça clara. A conversa mudou de assunto.',
    'Pus a pata. {OQ} pôs a mão em cima. Pus a outra. Ficou parecendo um acordo, mas não vi o meu lado.'
  ]],
  ['susp', 'Suspirar', 'suspiro', [
    'Suspirei fundo, virad{o} para o outro lado. {OQ} perguntou o que eu tinha. Justamente: nada.',
    'Suspirei e pus a cabeça no chão, em duas etapas. {OQ} largou o garfo.',
    'Suspirei na hora em que {eleQ} abriu a marmita. A coincidência rendeu um bife.',
    'Suspirei três vezes, cada uma mais baixa. Na terceira {oQ} já estava cortando em pedaços pequenos.'
  ], [
    'Suspirei. {OQ} suspirou também e contou os problemas {deleQ}. Saí com fome e com assunto.',
    'Suspirei. {OQ} abriu a janela, achando que era calor.',
    'Suspirei comprido. {OQ} bocejou. Eu também. Dormimos os três: {eleQ}, eu e a fome.'
  ]],
  ['manca', 'Mancar um pouco', 'pata mancando', [
    'Fui até {oQ} mancando da direita. Comi. Voltei mancando da esquerda. Ninguém confere.',
    'Manquei. {OQ} chamou mais duas pessoas para verem. Foram três jantares.',
    'Manquei só até a metade do caminho. O resto {eleQ} veio andando, com um prato.',
    'Manquei com a pata levantada, olhando para longe. {OQ} pôs a mão no peito e depois na carteira.'
  ], [
    'Manquei. {OQ} quis chamar a moça do jaleco. Sarei na hora.',
    'Manquei. {OQ} disse que ontem era a outra pata. Prestam atenção nas coisas erradas.',
    'Manquei até {oQ}. {EleQ} mancou também, de brincadeira, e mancava melhor.'
  ]]
];
add('ronda', [
  ['Fiz a ronda: farmácia, padaria, açougue, farmácia. A farmácia tinha mudado de cheiro enquanto eu estava fora.', { at: 'B' }],
  ['Fiz a ronda. Um portão novo, dois lixos virados e um velho que não estava no banco dele. Voltei até ele aparecer.', { at: 'B' }],
  ['Fiz a ronda atrás de um casal que brigava, depois na frente, depois no meio. Entreguei os dois em casa.', { at: 'B' }],
  ['Fiz a ronda na chuva. Assinei tudo, e a água foi apagando atrás de mim.', { at: 'B' }],
  ['Fiz a ronda. Onze bom-dias, quatro coçadas, uma vassoura.', { at: 'B' }],
  ['Fiz a ronda, e uma moça que procurava casa me perguntou se o bairro era bom. Deitei. Ela assinou os papéis.', { at: 'B' }],
  ['Fiz a ronda. Tudo no lugar, menos uma cueca no fio.', { at: 'B' }],
  'Fiz a ronda de noite. De noite é a mesma gente, só que deitada.',
  'Fiz a ronda ao contrário. Todo mundo tem um lado que eu não conhecia.',
  'Fiz a ronda com fome, que é quando se enxerga melhor.',
  'Fiz a ronda só pelo cheiro, de olho fechado. Bati num poste. Era meu.',
  'Na ronda de hoje um cachorro grande quis conversar no meio da rua. Resolvi na conversa. Ele latia mais, eu latia primeiro.',
  'Fiz a ronda devagar, atrás de uma tartaruga que alguém levava para passear. Quem levava estava com pressa. Nós não.',
  ['Fiz a ronda da casa: sala, cozinha, quarto, cozinha, quintal, cozinha.', { at: 'familia' }],
  ['Fiz a ronda do muro para dentro. Alguém deixou uma meia no corredor. Agora está em lugar seguro.', { at: 'familia' }],
  ['Fiz a ronda das bombas. A 1 pinga, a 2 reclama e a 3 é minha.', { at: 'posto' }],
  ['Fiz a ronda do pátio às quatro da manhã. Tinha um homem dormindo no volante, com a seta ligada. Fiquei do lado até ele chegar.', { at: 'posto' }],
  ['Fiz a ronda das salas. Entrei numa prova. Saí sem entregar, como mais dois.', { at: 'facul' }],
  ['Fiz a ronda da biblioteca. É o único lugar onde me pedem silêncio e eu já estava em silêncio.', { at: 'facul' }],
  ['Fiz a ronda das cadeiras. São vinte mil. Parei na cento e doze, que tinha pipoca.', { at: 'estadio' }],
  ['Fiz a ronda da linha branca. Quem pisa nela fica com a pata branca e precisa andar o dobro para gastar.', { at: 'estadio' }],
  ['Fiz a ronda das camas. Doze camas, onze cobertores. Dei o meu peso para quem faltava.', { at: 'bombeiro' }],
  ['Fiz a ronda da mangueira, de uma ponta até a outra. Ela continua não sendo cobra.', { at: 'bombeiro' }],
  ['Fiz a ronda sem pressa. No caminho me chamaram de quatro nomes. Atendi os quatro.', { se: c => c.nm.length >= 4 }],
  ['Fiz a ronda em volta do caminhão: dezoito pneus, uma lona e um gambá. O gambá pediu para eu não comentar.', { at: 'caminhao' }],
  ['Fiz a ronda no pátio. Todos os motoristas dormindo, cada um no seu ronco. Afinei com o do canto.', { at: 'caminhao' }],
  ['Fiz a ronda na beira. O mar tinha deixado uma garrafa, um sapato e uma alga. Devolvi a alga.', { at: 'praia' }],
  ['Fiz a ronda de barraca em barraca. Em cada uma eu sou da casa. Nenhuma sabe da outra.', { at: 'praia' }]
]);
// ficar com alguém
add('com_K', [
  ['Fiquei com {oK} no chão, olhando formiga. {EleK} deu nome para nove. Todas atenderam.', { ka: [3, 9] }],
  ['{OK} me contou como foi o dia {deleK} desde o começo. Quando chegou na hora de agora, ficou sem assunto e me deu a mão para segurar.', { ka: [3, 11] }],
  ['Brincamos de esconder. {OK} se esconde atrás da cortina, com os pés para fora. Procuro na cozinha primeiro, por educação.', { ka: [3, 10] }],
  ['Fiquei deitad{o} do lado {doK} enquanto {eleK} fazia conta. Quando errava, eu bocejava. Acertou mais da metade.', { ka: [8, 15] }],
  ['{OK} pôs um dos caroços de ouvido na minha orelha. Lá dentro tem uma gente gritando em cima de um barulho. Aguentei por {eleK}.', { ka: [12, 19] }],
  ['Andamos sem ir para lugar nenhum, {oK} e eu. É o melhor lugar, e só dá para ir a pé.', { ka: [11, 40] }],
  ['{OK} fez uma cabana com lençol e disse que só entrava quem soubesse a senha. Entrei. A senha era eu.', { ka: [4, 10] }],
  ['{OK} me vestiu de cavalo, de médico e de sofá. Fui melhor de sofá.', { ka: [4, 9] }],
  ['{OK} estava aprendendo a assobiar. Fui em todos os que falharam, para dar força.', { ka: [6, 12] }],
  ['{OK} chutou uma parede. Fiquei do lado da parede. Depois fiquei do lado {deleK}.', { ka: [11, 18] }],
  ['{OK} escreveu uma mensagem, apagou, escreveu, apagou. Pus a pata na pedra lisa e foi. Hoje {eleK} me agradeceu.', { ka: [13, 20] }],
  ['{OK} deitou no chão comigo e ficou olhando para o teto. Olhei também. Tinha uma mancha em forma de linguiça.', {}],
  ['{OK} me coçou naquele ponto em que a perna vai sozinha. {EleK} sabe onde é desde pequen{K:o|a}. Não contou para ninguém.', {}]
]);
add('com_D', [
  'Fiquei em cima do pé {doD} a tarde inteira. {EleD} deixou de fazer três coisas por minha causa.',
  '{OD} comeu metade do pão e ficou segurando a outra metade, falando de outra coisa. Tenho paciência para esse tipo de conversa.',
  '{OD} me penteou com um pente que era de gente. Saiu um segundo cachorro. Ficamos os três olhando.',
  '{OD} dormiu sentad{D:o|a}. Fiquei de guarda. Afastei uma mosca, um vendedor e um telefone.',
  '{OD} me contou uma preocupação com dinheiro. Trouxe uma moeda que eu tinha visto na calçada. {EleD} riu e ficou com a moeda.',
  'Encostei {noD} e fechei os olhos. Cheira a {cd}. Se um dia eu me perder, começo por aí.',
  '{OD} chegou calad{D:o|a}. Fiquei calad{o} também, do outro lado, para equilibrar.',
  '{OD} estava procurando os óculos. Estavam na cabeça {deleD}. Olhei para a cabeça até {eleD} pôr a mão.',
  '{OD} canta quando acha que está sozinh{D:o|a}. Eu não conto como gente. É a vantagem.',
  '{OD} me mostrou as mãos no fim do dia. Li tudo. Foi um dia comprido.',
  'Dividi a sombra com {oD}. Ela foi encolhendo e a gente foi se juntando.',
  '{OD} perguntou se eu achava que ia chover. Fui ver se tinham ligado o aspirador.',
  ['{OD} abriu a massa às quatro da manhã. Fiquei no pé do forno, conferindo a temperatura com a barriga.', { at: 'rua' }],
  ['{OD} me deu a ponta do pão, que é a parte que sabe mais coisa.', { at: 'rua' }],
  ['{OD} dobrou roupa e eu deitei em cima. {OD} dobrou de novo. A gente fica nisso até a novela.', { at: 'familia' }],
  ['{OD} cozinhou conversando comigo. Provei tudo o que caiu. Faltava sal numa cenoura.', { at: 'familia' }],
  ['{OD} contou o dinheiro do caixa em voz alta. Quando errava, eu coçava a orelha. {EleD} recontava.', { at: 'posto' }],
  ['{OD} me levou para calibrar os pneus. Eu olho e {eleD} aperta. Somos quatro mãos, contando as minhas quatro.', { at: 'posto' }],
  ['{OD} me deixou apertar o botão que abre a portaria. Abri para todo mundo. Não ficou ninguém do lado de fora.', { at: 'facul' }],
  ['{OD} estuda escondid{D:o|a}, com o livro embaixo do balcão. Quando vem alguém, eu faço barulho.', { at: 'facul' }],
  ['{OD} pendurou trinta camisas no sol. Passei por baixo de todas, uma vez para ir e uma para voltar.', { at: 'estadio' }],
  ['{OD} remendou um calção e me contou de um gol de quarenta anos atrás. Eu estava quase vendo.', { at: 'estadio' }],
  ['{OD} lustrou as botas de todos e depois lustrou as minhas patas. Entrei em forma.', { at: 'bombeiro' }],
  ['{OD} me ensinou a ficar parad{o} num pé só. {EleD} caiu primeiro.', { at: 'bombeiro' }],
  ['{OD} limpou peixe e eu cuidei do que sobrava. Não sobrou.', { at: 'praia' }],
  ['Fechamos o quiosque, {oD} e eu. {EleD} põe as cadeiras para cima e eu verifico embaixo.', { at: 'praia' }],
  ['{OD} me deixou escolher o rádio. Escolhi a que chia. Fomos até a divisa ouvindo chuva.', { at: 'caminhao' }],
  ['Jantamos na tampa do motor, {oD} e eu, olhando os faróis dos outros. {EleD} sabe o nome de cada caminhão pelo ronco.', { at: 'caminhao' }]
]);
add('com_G', [
  'Deitei embaixo do muro. {OG} em cima. Passamos a tarde sem dizer nada um para o outro, bem alto.',
  'Levei uma cabeça de sardinha até o muro e deixei lá, sem olhar. Quando voltei, tinha sumido. Também não olharam para mim.',
  '{OG} fingiu que caçava o meu rabo. Eu fingi que não sabia. Durou até escurecer.',
  'Contei para {oG} o que aconteceu na rua. {EleG} já sabia. Viu de cima.',
  '{OG} me mostrou uma lagartixa e deixou ela ir embora. Nunca vi {eleG} fazer isso por ninguém.',
  'Fiquei com {oG} vendo a chuva. {EleG} odeia água e gosta de ver ela caindo nos outros.'
]);
add('com_A', [
  'Fui até o portão verde. {OA} estava dormindo. Dormi também, do lado de fora, no mesmo ritmo.',
  'Levei {oA} para conhecer o meu poste. {EleA} leu tudo e assinou embaixo.',
  '{OA} e eu dividimos um osso. Cada um segurou uma ponta e ninguém puxou.',
  'Andei com {oA} até onde o vento começa. Não começa em lugar nenhum. Voltamos.'
]);
add('com_L', [
  'Ensinei {oL} a beber de uma poça. {EleL} perguntou se tinha com gás.',
  '{OL} me mostrou a casa {deleL} pelo vidro. Tem uma escada só para subir no sofá. Pulei o assunto.',
  'Rolei na terra com {oL}. Na volta, a dona gritou. {OL} me olhou por cima do ombro dela, muito feliz.'
]);
add('com_V', [
  'Fiquei na porta {doV}. {EleV} saiu com pressa, voltou, me coçou e saiu de novo. Eu também esqueceria.',
  '{OV} sentou no degrau com um café. Fiquei do lado. Pensamos a mesma coisa ao mesmo tempo e ninguém falou.',
  'Acompanhei {oV} até a esquina. Quando {eleV} hesita entre dois caminhos, eu já estou no certo.',
  '{OV} me disse «PARECE QUE EU TE CONHEÇO». Continuei olhando para a rua.'
]);

// quando ele resolve seguir um cheiro (na estação seguinte aparece uma porta para outra vida)
VB.CHEIRO = [
  'Levantei o focinho e veio um cheiro que não é daqui. Marquei a direção. Vou depois de dormir.',
  'O vento trouxe metade de um cheiro. A outra metade está onde ele começa.',
  'Peguei um cheiro novo pela ponta e fui puxando. Está vindo.',
  'Tem um lugar que eu não conheço chamando por baixo da porta. Já vou.'
];

// balão de pensamento quando tocam nele
VB.PENSA = {
  fome: ['O estômago está fazendo perguntas.', 'Alguém fritou alho a três ruas daqui.'],
  cheio: ['Engoli uma coisa que era quatro.', 'Hoje eu rolo.'],
  triste: ['Hoje eu prefiro a parede.', 'Passo.'],
  filhote: ['Tenho quatro patas e nenhuma me obedece.', 'Quem é aquele atrás de mim?', 'Isso é de comer?'],
  velho: ['Já levanto. É modo de dizer.', 'Estou vendo com o nariz.', 'Se for importante, fale FRANGO.'],
  geral: ['Estou trabalhando.', 'Ouvi um pacote abrindo a três ruas.', 'Não estou dormindo. Estou escutando deitad{o}.', 'Tem uma coisa ali. Não vou dizer onde.', 'Se perguntarem, eu estava aqui o tempo todo.', 'Agora do outro lado.', 'Essa mão teve queijo.'],
  g1: ['Não olhe. Se olhar, {eleG} ganha.', 'Está ali desde cedo. Eu também.'],
  g2: ['A gente não se conhece.', 'Olha para lá.'],
  g3: ['Está bem. Todo mundo já viu.']
};

// ======================================================================
// VOCÊ VISTO DA CALÇADA: os momentos de uma vida humana, contados por quem não entendeu
// ======================================================================
VB.VIZ = [
  [/cas(ou|amento)|noiv/i, ['{OV} saiu de um lugar com flor e jogaram arroz em cima {deleV}. Limpei o chão depois. Alguém tinha que fazer.', '{OV} passou o dia numa roupa em que não dava para sentar. Voltou de noite com outra pessoa e um pedaço de bolo. O bolo veio até mim.']],
  [/div[oó]rc|separ|termin|tra[ií]|fim do/i, ['Saíram umas caixas da casa {doV}, e com as caixas foi um cheiro inteiro. {OV} sentou na calçada. Cheguei para o lado, para {eleV} caber.']],
  [/morr|falec|perdeu|luto|vi[uú]v|adeus|enterr/i, ['{OV} voltou de roupa escura e sentou no degrau. O cheiro de alguém da casa parou de ficar novo. Encostei até a luz do poste acender.', 'A casa {doV} ficou com um cheiro faltando. Deitei na porta, no lugar por onde ele saía.']],
  [/nasc|filh[oa]|beb[eê]|g[eê]me|grávid|adot|net[oa]/i, ['{OV} voltou para casa com uma pessoa embrulhada. Cheirei o pano: novo. Passei a noite embaixo da janela, para o caso de ela querer sair.', 'Agora chora alguém bem pequeno na casa {doV}. Choro junto, da calçada. Acendem as luzes para ouvir.']],
  [/pres[oa]\b|cadeia|pol[ií]cia|conden|pris[aã]o|algem/i, ['Veio um carro com uma luz em cima e levou {oV}. Corri atrás até a ponte. Fiquei de olho na casa enquanto isso.']],
  [/doen[cç]|hospit|cirurg|acident|c[aâ]ncer|infart|curou|intern/i, ['{OV} cheirava a hospital. Foi devagar até o portão e eu fui na mesma velocidade, do lado de fora.']],
  [/aposent/i, ['{OV} agora fica em casa nas horas em que não ficava. Está aprendendo a deitar depois do almoço. Dei umas dicas.']],
  [/eleit|elei[cç]|prefeit|veread|president|deputad|senad|govern/i, ['A cara {doV} apareceu em todos os postes. É a única que eu não assinei.']],
  [/form(ou|atura)|diplom|facul|aprov|vestib|enem|concurso|doutor/i, ['{OV} chegou de roupa preta comprida e chapéu quadrado. Lati. Depois reconheci o joelho.', '{OV} saiu gritando com um papel na mão. Gritei também. O papel passou de pessoa em pessoa e todas choraram nele.']],
  [/namor|paix|beij|amor/i, ['{OV} agora anda com dois cheiros. Um é {deleV}. O outro também está gostando.']],
  [/casa pr[oó]pria|mudou|apart|im[oó]vel|mans[aã]o|comprou|casa nova/i, ['{OV} pôs uma chave na porta, abriu, fechou e abriu de novo. Fez isso quatro vezes. Eu faço igual com portão.', 'Parou um caminhão na porta {doV} e tiraram de dentro uma cama, uma geladeira e um sofá. Conferi o sofá.']],
  [/viaj|viagem|exterior|interc[aâ]mb/i, ['{OV} fechou a casa e saiu com uma caixa de rodinhas. Contei as noites até onde eu sei. Voltou cheirando a uma chuva que não é daqui.']],
  [/promo|pr[eê]mi|empreg|contrat|campe|venc|ganh|record|milh|ric[oa]\b|loter|sucess|fam|gol|estre/i, ['{OV} veio pela rua gritando e abraçou o poste, o portão e eu. Fiquei na frente, para ser abraçad{o} de novo.', '{OV} apareceu de sapato novo, que ainda não tinha cheiro de lugar nenhum. Resolvi isso.']],
  [/./, ['{OV} passou por mim com cara de quem vai lembrar deste dia. Fui junto até a esquina, para lembrar também.', 'Alguma coisa aconteceu com {oV} hoje. O passo mudou. Andei do lado até {eleV} se acostumar com o passo novo.', '{OV} parou na minha frente, respirou fundo e não disse nada. Eu sei o que foi. Não vou contar, porque não é meu.']]
];

// ======================================================================
// O FIM: a última soneca, a nota de quem ficou
// ======================================================================
VB.FIM = {
  sol: ['No quadrado de sol', 'O quadrado de sol já estava no chão quando eu cheguei. Costuma ser eu que vou atrás dele. Hoje ele ficou.'],
  rua: ['Na porta da padaria', 'Deitei na porta da padaria, antes de abrir. {OD} abriu assim mesmo e passou por cima de mim com cuidado. Vieram todos os que compram pão. Ninguém pediu pão.'],
  familia: ['No meio da cama', 'Me puseram no meio da cama. Eles foram para as beiradas, como sempre. Dessa vez ninguém dormiu para eu poder.'],
  posto: ['Do lado da bomba 3', 'Deitei do lado da bomba 3. {OD} pôs um cone na frente. Quem chegava via o cone, via quem estava atrás dele e desligava o motor antes de encostar.'],
  facul: ['No gramado', 'Deitei no gramado. Foram chegando de mochila e sentando em volta, no chão. Era hora de aula. Os professores também vieram.'],
  estadio: ['No meio do campo', 'Deitei no meio do campo, onde pintaram uma roda em volta de mim. As vinte mil cadeiras estavam viradas para cá.'],
  bombeiro: ['Na minha toalha, no quartel', 'Deitei na minha toalha, do lado do caminhão. Eles vieram de meia. O telefone não tocou a tarde inteira. Acho que avisaram a cidade.'],
  praia: ['Na areia, de frente para o mar', 'Deitei na areia, de frente para o mar. Ele veio, olhou e parou um palmo antes. Ficou ali, indo e vindo baixinho.'],
  caminhao: ['No banco, com a janela aberta', '{OD} parou no alto da serra, desligou o motor e abriu a minha janela. Dali dava para cheirar umas seis cidades. Eu conhecia todas.'],
  muro: ['Embaixo do muro {doG}', 'Deitei embaixo do muro. O sol estava lá em cima, com {oG}. Daqui a pouco desceram os dois.'],
  portao: ['No portão verde', 'Me levaram de carro até o portão verde. Estava aberto. {OA} chegou para o lado, e o lugar já estava quente.'],
  viz1: ['Na porta {doV}', 'Deitei na porta {doV}. {EleV} abriu, sentou no degrau e não perguntou o que eu queria.'],
  viz2: ['Na porta que era {doV}', 'Deitei na porta que era {doV}. O cheiro {deleV} foi embora daqui faz tempo. Deve ter ido na frente, para ver o caminho.']
};
VB.FIM_INV = {
  rua: 'O homem de amarelo parou na calçada. Não tentou entrar. Tirou o boné e ficou. Pensei em latir. Empate.',
  velho: 'O homem que era de amarelo veio, com um pacote de biscoito. Pôs um do meu lado e comeu o outro. Empate.',
  moca: 'A moça de amarelo parou, tirou o boné e deixou a bolsa no chão, aberta, para eu ver que não tinha nada. Empate.',
  posto: 'A moto do entregador veio com o motor desligado, empurrada. Parou longe. Empate.',
  facul: 'O rapaz das quatro rodinhas veio a pé, com a tábua embaixo do braço. Empate.',
  estadio: 'O homem do apito veio sem o apito. Empate.',
  bombeiro: 'A sirene tocou uma vez, bem baixinho. Deixei que ela ficasse com a última palavra. Empate.',
  praia: 'Entre uma onda e outra o mar fez silêncio. Empate.',
  caminhao: 'Lá embaixo tinha uma cancela. Estava aberta. Empate.'
};
VB.FIM_T = {
  D: '{OD} sentou no chão do meu lado. Cheirava a {cd}, como no primeiro dia.',
  K5: '{OK} chegou correndo, com a mochila num ombro só. Cheira a ônibus e a outra cidade. Por baixo de tudo, {ck}.',
  K: '{OK} deitou no chão, com a cara na altura da minha. Fazia anos que a gente não se olhava sem ninguém abaixar.',
  G: '{OG} desceu na frente de todo mundo e deitou encostad{G:o|a} nas minhas costas. Não olhou para ninguém. Se perguntarem, é por causa do sol.',
  fala: '{X} falou comigo. Eu sempre peguei uma palavra ou outra. Hoje veio inteiro: “Pode dormir. Eu fico aqui.”',
  ult: 'Rodei três vezes. Na terceira o chão ficou pronto.'
};
// correções de quem ficou: [condição, texto], da mais importante para a menos (N = o cachorro)
VB.NOTA0 = ['Esta página quem escreve sou eu.', 'Tudo o que veio antes eu imaginei olhando para a cara {deleN}. Só preciso corrigir algumas coisas.'];
VB.NOTA = [
  [c => c.fl.cart, c => 'O carteiro se chamava ' + (Object.values(c.ds).some(d => d.n === 'Nilton') ? 'Ivo' : 'Nilton') + '. Entregou todas as cartas, todos os dias, por muitos anos. Nenhuma voltou.'],
  [c => c.ps.includes('estadio'), c => 'No primeiro jogo sem {eleN}, o juiz apitou um minuto de silêncio. Foi a única vez que os dois concordaram.'],
  [c => c.ps.includes('bombeiro'), c => 'Na primeira chamada depois, a sirene tocou e ninguém uivou. Os bombeiros demoraram um segundo a mais para subir no caminhão. Está anotado no livro do quartel, sem explicação.'],
  [c => c.ps.includes('facul'), c => 'O crachá {deleN} continua ativo no sistema. Todo ano alguém pede para cancelar, e todo ano o pedido se perde.'],
  [c => c.ps.includes('praia'), c => 'O mar continua vindo até a mesma marca na areia. Agora fica um tempo parado, como quem espera resposta.'],
  [c => c.ps.includes('caminhao'), c => 'Os pedágios foram todos pagos. Os recibos estão numa caixa de sapato, com pelo no meio.'],
  [c => c.ps.includes('posto'), c => 'Do lado da bomba 3 tem um retângulo pintado de amarelo onde ninguém estaciona. Não tem placa. Nunca precisou.'],
  [c => c.am && c.am.st >= 3, c => 'Fui até o portão verde avisar. {OA} estava deitad{A:o|a} do lado de fora, virad{A:o|a} para cá. Já sabia.'],
  [c => c.ga.st >= 2, c => '{OG} dormiu três noites no lugar {deleN}. Depois voltou para o muro e nunca deixou outro gato subir.'],
  [c => c.vz && c.vz.st >= 1, c => 'Nunca entendi por que {eleN} dormia na porta {doV}. {OV} também não sabia explicar. Dizia que era a única visita que não precisava avisar.'],
  [c => c.en && c.en.fora === 'k', c => 'Ainda tenho {E}. Não serve para nada. Fica na estante mais alta.'],
  [c => c.en && !c.en.fora, c => '{EleN} enterrou alguma coisa. Nunca achei o lugar. Se alguém achar, é {deleN}.'],
  [c => c.nm.length >= 4, c => 'No fim da tarde o bairro inteiro veio e cada um chamou por um nome. Contamos ' + (['quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'catorze', 'quinze'][c.nm.length - 4] || c.nm.length) + '. Foi assim que se descobriu também quantas vezes {eleN} jantava.'],
  [c => c.ps.includes('familia'), c => 'A carne que caía da mesa não caía.']
];
VB.NOTA_ASP = 'O aspirador não tem nada a ver com a chuva. Mesmo assim, até hoje, quando eu ligo, olho para o céu.';
VB.NOTA_FIM = 'Continuo desviando do lugar onde {eleN} deitava. A visita acha que é mania.';

// placa da estátua
VB.PLACA = ['Guarda, porteir{o} e fiscal desta praça.', 'Nunca faltou ao serviço. Nunca foi contratad{o}.', 'De todos. Conforme decisão {deleN}.', 'Favor não acordar.'];
})();
