/* BoboLife — Quem me conhece? (prefixo qz_): os textos da prova. Só dados. CARREGAR ANTES de prova.js.
   Em toda frase: <m|f> é o gênero de quem é o assunto da prova · {m|f} o de quem responde · %N o nome do assunto · %P o de quem responde
   V[voz] = quem segura a caneta:
     C: acertou ({c} = a resposta certa) · D: errou com outra coisa da mesma vida ({x}) · R[grupo]: erro do jeito daquela pessoa, por tipo de pergunta
     F: [nota baixa, média, alta], o que a pessoa faz quando recebe a folha
     começo '+' só vale para quem é mais velho que o assunto · '-' só para fato de antes de a pessoa chegar */
'use strict';
(function () {
const B = window.B; if (!B || !B.sys) return;
const X = (B.sys.prova = B.sys.prova || {}).X = {};
X.V = {
  mae: {
    C: ['{c}. Eu tenho foto.', '{c}. Como se eu pudesse esquecer.', '{c}. Pergunta mais difícil.', '{c}. Escrevi forte para sair do outro lado.', '{c}. Coloquei o dia da semana também, no cantinho.', '{c}. Isso não é pergunta, é ofensa.', '{c}. Contei para a fila do mercado na época.'],
    D: ['{x}. E não adianta riscar, que eu estava lá.', '{x}. Se <ele|ela> disser outra coisa, é porque esqueceu.', '{x}. Está anotado num caderno que eu não acho.', '{x}. Mas escreve aí que <ele|ela> almoçava pouco.', '{x}. Ou foi com o primo? Não, foi <ele|ela>.'],
    R: {
      palavra: ['“Mamãe”. O resto foi barulho.', '“Mamãe”. Testemunha: eu.'], festa: ['O tema era brigadeiro. Eu enrolei quatrocentos.'], idade: ['Novinh<o|a>. Para mim foi ontem.', 'Foi no ano em que <ele|ela> estava magr<o|a>.'],
      emprego: ['É uma coisa importante, com crachá. <Ele|Ela> almoça tarde.', 'No computador. Fica sentad<o|a> o dia inteiro, coitad<o|a>.'], amor: ['Uma pessoa que comia pouco. Não ia dar certo.', 'Eu fui simpática. É só isso que eu vou declarar.'],
      signo: ['É teimos<o|a>. Se isso não for signo, devia.'], sonho: ['Uma casa com varanda. É o meu, mas eu emprestei.'], habil: ['Comer. Quando queria.', 'Dizer que já jantou.'],
      prof: ['Aquela que me chamou na escola três vezes.'], turma: ['As más companhias. Uns amores, comiam de tudo.'], conta: ['O suficiente para me tirar o sono.'], time: ['O da camisa mais fácil de lavar.'],
      lugar: ['Longe. É tudo o que eu preciso saber.', 'Para longe da minha comida.'], bicho: ['Aquele que comeu o meu chinelo.'], apelido: ['<Ele|Ela> não tem apelido. Tem nome, que eu escolhi.'], negocio: ['A firma. Na rua, eu digo que é multinacional.'],
      curso: ['Medicina. Já contei para a rua inteira, agora é.'], naninha: ['Meu amor. Não, esse era <ele|ela>.'], nasceu: ['No hospital, de madrugada, com chuva. Ninguém me ofereceu água.'], rival: ['Inveja. Do outro lado, lógico.'], causo: ['Todas. <Ele|Ela> não me conta, mas mãe vê.'], preso: ['Foi confusão de nome. Acontece muito.']
    },
    F: [['“Quero ver a prova das outras mães.”', '“Eu estava sem os óculos.” Os óculos estavam no rosto.'], ['“A pergunta é que estava errada.”', 'Pediu para fazer de novo, agora com o caderno na mão.'], ['“Pode pôr na geladeira. Do lado de fora.”', 'Contou a nota para a farmácia inteira.']]
  },
  pai: {
    C: ['{c}. Pode conferir.', '{c}. Não fala para <ele|ela> que eu lembro.', '{c}. Essa eu estudei.', '{c}. Viu só?', '{c}. Fui eu que dirigi.', '{c}. Respondi antes de ler tudo.', '{c}. Passa para a próxima, que eu estou quente.'],
    D: ['{x}, salvo engano.', '{x}. Risquei, voltei, fica essa.', '{x}. Chutei com convicção, que é como se chuta.', '{x}. Eu ia pôr outra coisa, mas essa tem mais cara.'],
    R: {
      palavra: ['“Papai”. Vão dizer outra coisa. Não acredite.'], festa: ['Tinha salgadinho. O tema era salgadinho.'], idade: ['Depois da Copa. Ou antes da outra.', 'Na época do carro bege.'], emprego: ['Tem salário. Foi o que eu perguntei.', 'O que tem estacionamento.'],
      amor: ['A pessoa que estacionava torto na frente de casa.', 'Aquela que me chamava de senhor. Boa pessoa.'], time: ['O meu. Se não for, me contem com calma.'], signo: ['Libra, que é a que sobe.'], sonho: ['Carro com ar-condicionado.'], habil: ['Abrir a geladeira e ficar olhando.'],
      prof: ['O da barba. Toda escola tem um.'], turma: ['Os que comiam a minha mortadela.'], curso: ['O mais caro da lista.'], lugar: ['Depois do pedágio, à esquerda.'],
      bicho: ['O que eu falei que não ia entrar em casa.'], apelido: ['Campe<ão|ã>. Fui eu que inventei. Não pegou.'], negocio: ['Aquele que eu avisei.'], conta: ['Conto numa mão e ainda seguro o copo.'], rival: ['Futebol. Sempre é futebol.'], naninha: ['Controle Remoto. Ou o controle era meu?'],
      nasceu: ['No dia do jogo. Perdi o segundo tempo.'], filho: ['A pessoinha que me ganhou no dominó.'], causo: ['A mais cara.'], quem: ['Eu. Se não fui eu, eu ajudei.'], preso: ['Más companhias. Eu paguei o ônibus de todo mundo.']
    },
    F: [['“Vou recorrer.”', '“Mas a letra está boa.”'], ['“Passei? Passei. Então está ótimo.”', 'Perguntou se a nota somava com a do ano passado.'], ['Tirou foto da folha e mandou para o grupo errado.', 'Não disse nada. Plastificou.']]
  },
  avo: {
    C: ['{c}. A vista é ruim. A memória, não.', '{c}. Esta eu conto para as visitas.', '{c}. Achou que eu não sabia, né?', '{c}. Essa é do tempo em que me contavam as coisas.', '{c}. Falei baixinho enquanto escrevia.', '{c}. Eu rezei nesse dia.'],
    D: ['{x}. No meu tempo também era.', '{x}. E agora come alguma coisa.', '{x}. A letra da pergunta é miúda, mas a minha é grande.', '{x}, igualzinh<o|a> ao meu irmão.', '{x}. <Ele|Ela> me contou de boca cheia.'],
    R: {
      emprego: ['No banco. É firme.', 'Funcionári<o|a>. Isso basta.'], idade: ['Era uma criança. Ainda é.'], amor: ['Gente de boa família. Perguntei o sobrenome na porta.'], curso: ['Datilografia.'],
      lugar: ['Estrangeiro. Fica depois da rodoviária.'], bicho: ['Um bicho bom. Comia arroz.'], turma: ['A criançada da vizinha, tudo magro.'], time: ['O do rádio.'], sonho: ['Vir mais aqui.'], habil: ['Raspar a panela.'], apelido: ['Eu chamo de meu bem e <ele|ela> atende.'],
      palavra: ['“{Vô|Vó}”. Não gravei porque não tinha onde.'], festa: ['O bolo fui eu. Se tinha tema, era bolo.'], negocio: ['A vendinha.'], prof: ['Dona alguma coisa. Professora boa é Dona alguma coisa.'], rival: ['Terra. Briga antiga é sempre por terra.'], conta: ['Perdi a conta no Natal, com todo mundo falando.'],
      signo: ['O do meu compadre, que também era assim.'], causo: ['A mais comprida. História boa é comprida.'], quem: ['Uma pessoa de sapato limpo.'], nasceu: ['Na cama, como todo mundo.'], preso: ['Isso é mentira do jornal.']
    },
    F: [['“O importante é que você comeu.”', '“Tirei isso tudo?” Achou alto.'], ['Dobrou a folha em quatro e guardou na lata de biscoito, com as linhas.'], ['“Eu era {o melhor|a melhor} da classe. Parei na terceira série.”', '“Agora faz a do seu primo, para ele aprender.”']]
  },
  irmao: {
    C: ['{c}. Infelizmente.', '{c}. Sei mais do que <ele|ela> gostaria.', '{c}. Isto vale quantos pontos? E em dinheiro?', '{c}. Estava no diário <dele|dela>. Quer dizer, imagino.', '{c}. Eu estava no quarto do lado. A parede é fina.', '{c}. Já usei isso contra <ele|ela> duas vezes.'],
    D: ['{x}. Lembro porque levei a culpa.', '{x}. Tenho prova e estou guardando.', '{x}. Ou o que <ele|ela> me pagar para dizer.', '{x}. A ideia foi minha.', '{x}. Se não for, <ele|ela> mentiu para mim também.'],
    R: {
      palavra: ['+“Foi {ele|ela}.” Apontando para mim.', '“Meu.”'], emprego: ['Reunião. É o que <ele|ela> diz quando eu peço ajuda com mudança.'], idade: ['+Depois de mim. Tudo <dele|dela> foi depois de mim.', 'Na época em que <ele|ela> achava bonito usar aquele chapéu.'], amor: ['A pessoa que eu apresentei e ninguém me agradece.', 'Aquela que eu chamei pelo nome da anterior.'],
      bicho: ['O que dormia na minha cama e levava o nome <dele|dela>.'], habil: ['Sumir na hora da louça.'], sonho: ['O meu quarto.'], turma: ['Os que não me deixavam entrar.'], apelido: ['Tinha um pior, meu. Foi proibido em casa.'], curso: ['O que dava para fazer de chinelo.'],
      lugar: ['Para longe da parte <dele|dela> da faxina.'], festa: ['O tema era <ele|ela>. Sempre era.'], time: ['O que estava ganhando naquele ano.'], prof: ['+A que dizia “{o seu irmão|a sua irmã} era tão {quietinho|quietinha}”.'], conta: ['Mais do que me avisaram.'], causo: ['Eu estava junto em duas. Não vou dizer quais.'], negocio: ['O que me deve desconto até hoje.'],
      naninha: ['A que eu escondi no forno. Já prescreveu.'], signo: ['O de quem esconde o controle.'], rival: ['Ciúme de mim.'], quem: ['Eu, que ninguém reconhece.'], preso: ['Eu disse para correr para o outro lado.']
    },
    F: [['“Agora faz uma sobre mim. Quero ver.”', '“Metade dessas coisas você nunca me contou.” Nenhuma.'], ['“Metade eu errei para te proteger.”', 'Conferiu a sua folha de apostas antes da folha {dele|dela}.'], ['“Sei disso tudo e nunca cobrei. Pensa bem.”', '“Isso não quer dizer nada.” E sorriu para o lado.']]
  },
  par: {
    C: ['{c}. Eu ouço até quando finjo que não.', '{c}. Podem corrigir na frente <dele|dela>.', '{c}. Tem história, mas a linha é curta.', '{c}. Caiu também na outra prova, a de sábado à noite.', '{c}. Escutei essa no terceiro encontro e em todos os churrascos desde então.', '{c}. Se eu errasse essa, dormia na sala.'],
    D: ['{x}. Se não for, prefiro saber por <ele|ela>.', '{x}. <Ele|Ela> contou no segundo encontro, de boca cheia.', '{x}. Eu presto atenção. Às vezes, em outra coisa.', '{x}. Escrevi fraquinho para poder negar em casa.'],
    R: {
      amor: ['Eu. Se teve outra pessoa, ninguém me avisou.'], emprego: ['O que reclama no domingo à noite.', 'O que chega no celular durante o jantar.'], sonho: ['Dormir do lado da parede.'], habil: ['Ocupar a cama na diagonal.'], idade: ['-Antes de mim. Não conta.', 'No ano em que <ele|ela> esqueceu o meu aniversário.'],
      bicho: ['O que ficava com o meu lado do sofá.'], time: ['O que me faz jantar em silêncio no domingo.'], lugar: ['Para onde tinha vaga na garagem.'], signo: ['Um que não combina com o meu. A moça da feira avisou.'], turma: ['O pessoal que liga às onze da noite.'], apelido: ['Aqui em casa é outro. Não vou escrever numa prova.'],
      festa: ['Vi a foto. O tema era um bolo caindo.'], curso: ['O diploma está atrás da geladeira. Não dá para ler.'], causo: ['A que <ele|ela> conta quando tem visita.'], negocio: ['O outro casamento.'], rival: ['Ouvi essa história em todo aniversário. Em nenhum <ele|ela> estava errad<o|a>.'], palavra: ['“Espera.” É a que eu mais ouço.'],
      conta: ['Depende de quem pergunta e de eu estar na sala.'], prof: ['A que ensinou <ele|ela> a deixar tudo para a última hora.'], naninha: ['Está na gaveta das meias. Vocês não ouviram de mim.'], filho: ['Quem puxou <o pai|a mãe> no que não devia.'], quem: ['Alguém que ainda não devolveu o pote.'], preso: ['Assunto encerrado em 3 de março. Eu encerrei.']
    },
    F: [['“Vamos conversar em casa.”', 'Pediu a correção por escrito.'], ['“Metade certo. Igual à lista do mercado.”', '“Eu sabia todas. Quis ver se você corrigia.”'], ['Leu a nota, leu de novo e foi lavar a louça cantando.', '“Agora você faz a minha.” Você lembrou que tinha um compromisso.']]
  },
  filho: {
    C: ['{c}. Já ouvi em cinco versões. Nesta parte, todas concordam.', '{c}. Todo Natal tem essa.', '{c}. Não conta que eu prestei atenção.', '{c}. Tem quadro disso no corredor.', '{c}. Aprendi essa no banco de trás do carro.', '{c}. Eu imito essa parte nas festas.'],
    D: ['-{x}. Foi antes de eu nascer, então não tem como provar.', '{x}. Perguntei no grupo da família e cada um disse uma coisa.', '{x}. É o que <ele|ela> fala quando quer dar exemplo.', '{x}. Ouvi essa história olhando o celular.', '{x}. Se eu errar, continuo na herança?'],
    R: {
      idade: ['Com uns quarenta. <Ele|Ela> já nasceu com uns quarenta.', '-Na época em que tudo era mais barato e <ele|ela> repete isso.'], emprego: ['Trabalha de dizer “já vou”.', 'Naquilo que não pode desligar no meio do almoço.'], amor: ['Não vou escrever sobre isso. Eu almoço lá.'], habil: ['Achar o que eu jurei que não estava ali.'],
      sonho: ['Silêncio. Pede todo domingo.'], palavra: ['“Desce daí.”'], festa: ['Naquela época não tinha tema. Tinha criança.'], turma: ['Uns velhos que se abraçam gritando.'], bicho: ['O que está em todas as fotos. Mais do que eu.'], lugar: ['Para um lugar sem sinal, de propósito.'], curso: ['Um que serve para saber tudo, segundo <ele|ela>.'],
      time: ['O que me obrigaram a ter camisa.'], signo: ['O que acorda às seis no sábado.'], apelido: ['Tem um. Os amigos param de falar quando eu chego.'], causo: ['Se qualquer uma for verdade, eu quero explicações.'], negocio: ['O “um dia isto tudo vai ser seu”.'], filho: ['Eu. Tem mais alguém?'], conta: ['Depende da versão. Na de ontem, eram mais.'],
      prof: ['Uma santa.'], rival: ['Achei que fosse amizade. É por quê?'], naninha: ['<Ele|Ela> nega. Eu achei.'], quem: ['Alguém de uma foto que ninguém me explica.'], preso: ['Como assim, qual o motivo? Como assim?']
    },
    F: [['“Ninguém avisou que isso caía.”', '“Você também não sabe o nome do meu chefe.”'], ['“Vale nota ou é só para você ficar triste?”', 'Quis saber quanto o irmão do vizinho tirou.'], ['Devolveu a folha sem olhar para você. “Eu escuto, tá?”', '“Não faz essa cara.” Você já estava fazendo.']]
  },
  neto: {
    C: ['{c}. <Ele|Ela> conta toda vez e eu deixo.', '{c}. Anotei no celular para não perder.', '{c}. Essa é a minha preferida.', '{c}. Eu peço essa quando falta luz.', '{c}. Contei na escola e ninguém acreditou.'],
    D: ['{x}. <O vô|A vó> me contou, mas o micro-ondas apitou no meio.', '{x}. Pesquisei. Não tem na internet.', '{x}. <O vô|A vó> vai dizer que está certo para eu não ficar triste.'],
    R: {
      idade: ['Em preto e branco.'], emprego: ['Contar história e dar dinheiro escondido.'], habil: ['Dormir sentad<o|a> e dizer que estava ouvindo.'], palavra: ['“No meu tempo.”'], bicho: ['Um dinossauro, pelas contas.'], sonho: ['Que eu coma mais.'], amor: ['Alguém por carta. Namoravam por carta.'],
      turma: ['O banco da praça inteiro.'], lugar: ['Para a casa que tem cheiro de café.'], curso: ['Um de antigamente, com régua.'], apelido: ['<Vô|Vó>.'], causo: ['Todas. <O vô|A vó> não mente, só aumenta.'], festa: ['Os convidados foram a cavalo, acho.'], negocio: ['O que está escrito na caneta.'], time: ['Um que <ele|ela> vê gritando com o jogador e o jogador não ouve.'],
      signo: ['O do horóscopo que <ele|ela> recorta.'], rival: ['Por causa de um negócio que nem fabrica mais.'], conta: ['Mais do que cabe na mesa.'], prof: ['A que batia o sino.'], quem: ['Um senhor da foto oval.'], preso: ['<O VÔ|A VÓ> FOI PRES<O|A>?']
    },
    F: [['“Na minha escola essa nota passa.”'], ['“Conta de novo as que eu errei.”'], ['Pediu para levar a prova. “É para eu não esquecer.”']]
  },
  amigo: {
    C: ['{c}. Eu estava do lado, segurando a mochila.', '{c}. Prometi não contar. Não estou contando, estou escrevendo.', '{c}. Essa é sigilosa, mas valia dois pontos.', '{c}. Ainda bem que ninguém filmou.', '{c}. Fui eu que dei a ideia. Desculpa.', '{c}. Se perguntarem, eu disse que não sabia.'],
    D: ['{x}. Ou foi comigo? A gente fazia tudo junto.', '{x}. <Ele|Ela> me pediu para responder isso, se um dia perguntassem.', '{x}. Eu guardo segredo, mas a prova valia nota.', '{x}. Se estiver errado, a culpa é <dele|dela>, que contou rindo.', '{x}. Escrevi com letra ruim de propósito.', '{x}. Lembro da cara, da roupa e do lanche. Do resto, mais ou menos.', '{x}. Quem me contou jurou. Eu também juraria.', '{x}. Se não foi, devia ter sido.'],
    R: {
      amor: ['A pessoa que a gente não cita mais no grupo.', 'Não era para casar. Eu avisei com a mão.'], emprego: ['O que atrapalha a quinta-feira.'], idade: ['Na idade de ter juízo. Não teve.'], habil: ['Dizer “estou chegando” ainda de toalha.'], sonho: ['Um bar nosso. Eu já tinha o nome.'], bicho: ['O que me mordeu e todo mundo riu.'],
      lugar: ['Para onde eu ia visitar todo ano. Fui uma vez.'], curso: ['O que tinha mais festa.'], signo: ['O de quem não devolve carregador.'], apelido: ['O que eu dei não pode ser escrito aqui.'], turma: ['Mudou de nome três vezes. Eu parei na segunda.'], time: ['O que perdeu no dia da aposta. Ainda me deve um lanche.'], prof: ['A que separou a gente de carteira.'],
      causo: ['Eu estava lá. Combinamos não comentar.'], rival: ['Tomei partido sem entender. Amizade é isso.'], negocio: ['Aquele em que eu ia ser {sócio|sócia}.'], festa: ['Ainda não tinham me convidado. Já cobrei.'], palavra: ['“Fiado.”'], conta: ['Menos do que <ele|ela> diz em festa.'], filho: ['{Meu afilhado|Minha afilhada}, na prática.'], quem: ['Eu tenho uma teoria e ela não cabe aqui.'], preso: ['Prefiro responder com {meu advogado|minha advogada} do lado.']
    },
    F: [['“Tantos anos de amizade e eu só prestei atenção no lanche.”', '“Você fala muito e explica pouco.”'], ['“Cinquenta por cento. É o que eu pago na conta.”', 'Quis trocar as erradas por três histórias que não caíram.'], ['“Agora eu sei demais. Toma cuidado.”', 'Comemorou abraçando a pessoa da mesa ao lado.']]
  },
  rival: {
    C: ['{c}. Eu estava na calçada em frente.', '{c}. Tenho pasta.', '{c}. Eram 15h40 e <ele|ela> estava de azul.', '{c}. Não que eu acompanhe.', '{c}. A data completa está no verso.', '{c}. Muito fácil. Perguntem a senha do portão.'],
    D: ['{x}. Errei de propósito, para não dar na vista.', '{x}. <Ele|Ela> sabe o que fez.'],
    R: { rival: ['A culpa foi <dele|dela>. Não preciso de quatro linhas para isso.'], habil: ['Ganhar por sorte.'], causo: ['Nenhuma. Eu saberia.'], signo: ['O que inventaram para <ele|ela>.'] },
    F: [['“Errei tudo de propósito. É mais difícil.”'], ['“Quem fez estas perguntas não te conhece como eu.”'], ['Entregou em quatro minutos e perguntou se tinha prova oral.', 'Corrigiu a data do enunciado. Estava certa a correção.']]
  },
  longe: {
    C: ['{c}. Acertei, não acertei?', '{c}. Viu como eu presto atenção?', '{c}. Vi na foto do perfil e fui pela lógica.', '{c}. Essa a família comentou.'],
    D: ['{x}. Ouvi na fila do banheiro, num casamento.', '{x}. Falaram isso num churrasco e eu guardei.', '{x}. Se perguntarem, eu nego que fiz esta prova.', '{x}. A gente se vê pouco, mas se gosta.'],
    R: { emprego: ['Continua naquele lugar, né? Manda um abraço.'], idade: ['Da última vez que eu vi, estava deste tamanho.'], amor: ['Só vi na foto. Bonito, o casal.'], lugar: ['Ficou de me mandar o endereço.'], bicho: ['O que late no áudio.'], negocio: ['O do cartãozinho que <ele|ela> me deu duas vezes.'], signo: ['O mesmo da minha dentista.'], habil: ['Ser simpátic<o|a>. Não, isso sou eu.'], conta: ['Eu mandei presente para todos. Uns dois.'], turma: ['O pessoal da mesa barulhenta.'] },
    F: [['“Mas diz que eu mandei um abraço.”'], ['“Nada mau para quem só te vê em velório.”'], ['“Eu presto atenção nas pessoas.” Ninguém tinha perguntado. Agora você pergunta.']]
  },
  crianca: {
    C: ['{c}. Eu perguntei para todo mundo.', '{c}! E eu sei contar até cem.', '{c}. Copiei da minha cabeça.', '{c}. Fiz a letra redonda, vale mais?', '{c}. Eu sei porque estava embaixo da mesa.'],
    D: ['{x}. Posso ir ao banheiro?', '{x}, eu acho, e sete.', '{x}. Acabou a linha porque a minha letra é gra', '{x}. O desenho do lado é um sol.'],
    R: {
      idade: ['Mil.'], emprego: ['Trabalha de sair de casa.', 'Computador.'], amor: ['Eca.'], bicho: ['Um que foi morar na fazenda.'], habil: ['Macarrão com salsicha.'], sonho: ['Um dinossauro. É o meu, mas cabe <ele|ela> em cima.'], signo: ['Cavalo.'], curso: ['Lavar louça.'], lugar: ['Dentro do meu desenho. Está ali, ó.'],
      conta: ['Infinito mais um.'], palavra: ['“Escova o dente.”'], causo: ['A do dinossauro. Não tinha, eu escrevi embaixo.'], turma: ['Os adultos da sala.'], time: ['Azul.'], negocio: ['A loja de falar no telefone.'], prof: ['A minha também é professora.'], rival: ['Porque não emprestou.'], festa: ['Eu não fui {convidado|convidada}.'], naninha: ['É minha agora.'], nasceu: ['Na barriga.'], filho: ['Eu!'], quem: ['Eu e o meu amigo que ninguém vê.'], apelido: ['Ei.'], preso: ['Ficou sem tablet.']
    },
    F: [['Ganhou um adesivo e achou que era a nota máxima.'], ['“Eu ganhei?” Ganhou.'], ['“Agora eu sou a professora.” Você reprovou em tudo.']]
  }
};
X.EU = ['Eu. Com muito orgulho e letra bonita.', 'Eu. Podiam ter posto uma foto minha do lado.', 'Eu. Pergunta de graça.', 'Eu, né?'];
X.VOLTA = ['{c}. Errei em {y}. Estudei.', '{c}. Desde {y} eu espero esta pergunta.']; // a questão que a pessoa errou da outra vez, agora certa
X.TEIMA = ['{x} Escrevi isso em {y} e continuo achando.', '{x} Igual a {y}. A pergunta é que não aprende.'];
X.COLA = ['A mesma resposta, com a mesma palavra riscada. Da próxima vez, cadeiras separadas.', 'Respostas iguais nas duas folhas. Uma delas foi copiada com o nome junto.', 'As duas folhas dizem a mesma coisa. Uma diz de ponta-cabeça.'];

// ---------- a prova final: a caneta vermelha de quem corrige ----------
// {E} o que foi marcado · {de} o que aquilo era · {C} a certa · {dc} o que ela era · {ph} o que aconteceu naquela idade
X.ERR = {
  gb: ['Confundiu {dc} com {de}. Compreensível.', '{E} era {de}. A família prefere não comentar.', '{E} era {de}, e nunca assinou nada.', 'Marcou {de}. {C} vai saber disso.'],
  bg: ['{E} era {de}. Nunca comeu ração, que se saiba.', 'Confundiu {dc} com {de}. Um dos dois vai se ofender.'],
  gg: ['Trocou {dc} por {de}. Já houve briga por menos.', '{E} era {de}. Esconda esta folha no almoço de domingo.', '{E}? {De}? Respire e olhe a foto de novo.', 'Era {C}. {E} era {de}, com outra cara e outra dívida.'],
  bb: ['{E} era {de}. O tapete lembra bem quem foi.', 'Trocou {dc} por {de}. Pelo menos ficou no reino animal.'],
  idade: ['Aos {e}, {N} {ph}. É outra festa.', 'Com {e}, {N} {ph}. Ano cheio, mas outro ano.', 'Aos {e}, {N} {ph}. Você achou que dava tempo de tudo.'],
  idade0: ['Errou por {dif}. Em prova de História, passa.', 'Aos {e}, {N} estava ocupad<o|a> com outra coisa. A diferença é de {dif}.', 'Aos {e}? Tire {dif} ou ponha {dif}, e confira.'],
  lugar: ['{E} era {de}. A mala era a mesma, eu entendo.', '{E} era {de}. Desceu no ponto errado.'],
  trab: ['{E} era {de}. Crachá de outra pessoa.', '{E} era {de}. O salário também era outro.'],
  coisa: ['“{E}” era {de}. Tudo batizado na mesma mesa de bar.', '“{E}” era {de}. Confesso que o nome engana.', '“{E}” era {de}. Foi batizado com a mesma pressa.'],
  conta: ['{E} era {de}. Conte de novo, agora com os dedos.', '{E} era {de}. Somou a gaveta errada.'],
  igual: ['Quase. A sua era {de}.', 'A sua era {de}. Uma coisa puxa a outra.'],
  ordem: ['A sua foi aos {ea}. Esta foi aos {ca}. A vida tem ordem, a memória tem gaveta.', 'A que você marcou foi aos {ea}. Contou de trás para a frente.', 'Quando a sua aconteceu, aos {ea}, esta já estava no álbum.'],
  aconteceu: ['A sua aconteceu, sim, aos {ea}. Tem testemunha.', 'A que você marcou aconteceu aos {ea}. Quem inventou foi a vida.', 'A sua é verdade, aos {ea}. Eu também estranhei.'],
  nada: ['A que você marcou fui eu que inventei, na hora do café.', 'A sua era isca. Caiu direitinho.', 'A sua era de enfeite. Vocês dois ficaram muito à vontade.', 'A sua saiu da minha cabeça. Como foi parar na sua?', 'Inventei a sua no ônibus. Fico lisonjeada.', 'Procurei a sua na vida inteira e não achei. Olhei até atrás do sofá.', 'A que você marcou foi com um primo meu.']
};
X.CERTA = ['Certo.', 'Isso.', 'Certo, e sem rasura.', 'Certo. Nem piscou.', 'Isso mesmo.', 'Certo. Essa eu errei.', 'Certo. Dá para ver que esteve lá.'];
X.NOTA = [ // 0 · até 4 · até 6,9 · até 9,9 · 10
  ['Zero. Tem certeza de que a vida era esta?', 'Zero, com louvor. Não é fácil errar todas.', 'Zero. Vou chamar os responsáveis, que por acaso são você.'],
  ['Viveu tudo isso e não prestou atenção. Acontece com muita gente.', 'Estudou pela vida de outra pessoa.', 'Fraco. Mas a parte de viver ficou boa.'],
  ['Metade certo. A outra metade, a família também não lembra.', 'Recuperação em dezembro. Traga as fotos.', 'Passou raspando, como em tudo.'],
  ['Bom. Só perdeu ponto no que já queria esquecer.', 'Boa prova. Conversou um pouco com o passado, mas relevei.', 'Muito bem. O que faltou estava no fundo da gaveta.'],
  ['Dez. Ninguém copia uma vida assim.', 'Dez. Devolvo a caneta vermelha com a tampa.', 'Dez. Não tenho nada a acrescentar, e olha que eu tentei.']
];
X.MIUDO = ['Está tudo aqui. Eu não ponho nota nesta.', 'Guardei a folha junto com os desenhos.', 'Não vou usar a caneta vermelha.'];
X.MIUDOERR = ['Era “{C}”. Tudo bem.', 'Era “{C}”. Fica anotado, com carinho.', 'Era “{C}”.'];

// ---------- a questão 8, que não estava na prova ----------
// [quem, frase, G, p => pode]
const ju = n => (G, p) => (p.together || 0) >= n, velho = n => G => G.me.age >= n, irm = G => G.npcs.filter(q => q.rel === 'filho' && q.alive).length > 1;
X.OITO = [
  ['par', 'Toda noite <ele|ela> conferia a porta duas vezes. Ontem fui eu.'],
  ['par', '<Ele|Ela> punha a minha toalha no sol antes do banho. Eu achava que toda toalha era quente.'],
  ['par', '<Ele|Ela> deixava o último pedaço e dizia que estava sem fome. Eu fingia que acreditava e comia.'],
  ['par', '<Ele|Ela> cantava errado, de propósito, a parte de que eu gosto. Hoje tocou a certa. Achei sem graça.'],
  ['par', 'Comprei pão para [dois|duas] de novo. O moço da padaria não disse nada. Embrulhou.', ju(5)],
  ['filho', '<Ele|Ela> ficava no portão até o carro virar a esquina. Eu olhava pelo retrovisor e nunca contei.', velho(45), 20],
  ['filho', 'Quando eu chegava tarde, a luz do corredor estava acesa e <ele|ela> estava “só bebendo água”. Com o copo vazio.', velho(40), 17],
  ['filho', 'Eu imito a tosse <dele|dela> para fazer os outros rirem. Hoje saiu igual e ninguém riu.', irm, 12],
  ['filho', 'A última lista de compras <dele|dela> tinha a minha bolacha. Faz anos que eu não moro lá.', velho(55), 20],
  ['neto', 'No jogo da memória, <ele|ela> olhava a carta certa e virava a errada. Eu via.'],
  ['neto', 'A bala do bolso era sempre da que eu gosto. <Ele|Ela> nem gostava dessa.'],
  ['neto', '<Ele|Ela> media a minha altura com a mão no ar, de memória. Errava sempre para menos.'],
  ['mae', 'Ligava no domingo e dizia que era rapidinho. Era mesmo. Eu queria que tivessem perguntado disso.', velho(20)],
  ['mae', 'O casaco que <ele|ela> não levou está aqui. Eu avisei que ia esfriar.'],
  ['pai', '<Ele|Ela> me ensinou três vezes a mexer no celular. Eu já sabia na segunda.', velho(16)],
  ['pai', 'A cadeira de praia <dele|dela> ainda está no meu porta-malas, com areia e tudo.', velho(20)],
  ['avo', 'Eu punha um prato a mais no almoço, para o caso de <ele|ela> aparecer. Às vezes aparecia.'],
  ['irmao', '<Ele|Ela> sabia uma coisa minha e, em toda briga, dizia: “olha que eu conto”. Nunca contou.'],
  ['irmao', '<Ele|Ela> me ligava no meu aniversário à meia-noite e um e dizia: “quase esqueci”. Todo ano, meia-noite e um.', velho(20)],
  ['irmao', 'A última briga foi por causa de uma cadeira. Está aqui. Ninguém senta.', velho(30)],
  ['amigo', 'Tenho um áudio <dele|dela> de sete minutos que não diz nada. Ouvi duas vezes hoje.', velho(15)],
  ['amigo', '<Ele|Ela> ficou com o meu chapéu numa festa e nunca devolveu. Ficava melhor <nele|nela>.'],
  ['amigo', 'A gente combinou de envelhecer na mesma rua. Faltou a rua.', velho(50)],
  ['rival', '<Ele|Ela> me viu chorar num estacionamento, uma vez, e fingiu que procurava a chave. Nunca usou isso contra mim. Esperei a vida inteira.'],
  ['rival', 'Fiz esta prova sem consultar a pasta. Queria que <ele|ela> soubesse.'],
  ['longe', '<Ele|Ela> guardou o meu nome na primeira vez. Quase ninguém guarda.'],
  ['crianca', '<Ele|Ela> fazia a voz do jacaré. Agora quem faz sou eu.']
];
X.OITO_Y = ['Em {y}, <ele|ela> me deu esta mesma prova. Guardei a folha na carteira e estudei. Não caiu nada do que eu estudei.', 'A prova de {y} ficou na minha geladeira. Tirei {n}. Foi uma tarde boa.']; // para quem fez a prova em vida
X.OITO_MIUDO = [
  ['mae', 'A mochila continua atrás da porta. Eu passo e arrumo a alça.'], ['mae', '<Ele|Ela> pedia sempre a mesma história e me corrigia quando eu pulava um pedaço.'],
  ['pai', '<Ele|Ela> subia no meu ombro e dizia que dali via o mar. Eu perguntava como estava a água.'], ['avo', 'Achei uma colher de doce no bolso do meu avental. Foi <ele|ela> que escondeu.'],
  ['irmao', 'Quando eu deixava <ele|ela> ganhar, era de verdade. Podem contar.'], ['crianca', 'Eu guardei a figurinha repetida para <ele|ela>.'], ['amigo', 'No ônibus da escola, <ele|ela> deixava a janela para mim.']
];
X.OITO_NOTA = ['Não foi perguntado. Vale a prova inteira.', 'Fora do enunciado. Aceito.', 'Não sei que nota se dá para isto.'];
X.BICHO = { Cachorro: ['Comeu a prova. A parte que sobrou está certa.', 'Entregou a folha molhada, sem uma palavra, e esperou na porta.'], Gato: ['Deitou em cima da folha e não levantou. Prova encerrada por falta de papel.', 'Empurrou o lápis da mesa sete vezes, uma por questão.'], outro: ['Ficou olhando para a folha. Sabia tudo e não tinha polegar.'] };

// ---------- alternativas inventadas ----------
X.NOMES = { m: ['Osvaldo', 'Nivaldo', 'Reginaldo', 'Clodoaldo', 'Everaldo', 'Gumercindo', 'Adalberto', 'Sigfredo'], f: ['Neide', 'Lurdes', 'Ivonete', 'Creusa', 'Marinalva', 'Clotilde', 'Zuleide', 'Dalila'] };
X.FALSO = [ // nunca aconteceu: [frase, o que não pode aparecer na vida para ela servir]
  ['Ganhou um porco na rifa da igreja', /rifa/i], ['Ficou <preso|presa> numa porta giratória até o almoço', /girat[óo]ria/i], ['Perdeu um sapato dentro de um piano', /sapato.{0,20}piano|piano.{0,20}sapato/i], ['Foi reserva do juiz num campeonato de dominó', /reserva do juiz/i], 
  ['Dormiu num colchão de mostruário e foi <acordado|acordada> pelo gerente', /mostru[áa]rio/i], ['Devolveu um livro à biblioteca com 22 anos de atraso', /biblioteca/i], ['Foi a um casamento errado e ficou até o bolo', /casamento errado/i], ['Consertou o relógio da igreja com um grampo', /rel[óo]gio da igreja/i],
  ['Perdeu para uma ema numa corrida', /\bema\b|corrida/i], ['Tomou posse como síndic<o|a> por engano', /s[íi]ndic/i], ['Passou um domingo inteiro num elevador com um violoncelo', /violoncelo/i], ['Escreveu para o jornal reclamando de uma nuvem', /nuvem/i], ['Trocou de lugar com um manequim e ninguém reparou', /manequim/i], ['Foi multad<o|a> por estacionar um pônei', /p[ôo]nei/i],
  ['Achou uma dentadura na praia e procurou o dono', /dentadura/i], ['Batizou um buraco da rua, com bolo', /buraco da rua/i], ['Representou o bairro num campeonato de cuspe de caroço', /caro[çc]o/i]
];
X.FILL = {
  palavra: ['mamãe', 'papá', 'não', 'bola', 'água', 'au-au', 'tchau', 'dá', 'mais', 'luz'], festa: ['fazendinha', 'fundo do mar', 'circo', 'piratas', 'safári', 'futebol', 'jardim encantado', 'super-heróis', 'espaço sideral', 'dinossauros'], naninha: ['Tutu', 'Nhonhô', 'Bolota', 'Pipoca', 'Zezinho', 'Chumbinho'],
  passos: ['Atrás do controle remoto', 'Sem plateia, até a geladeira', 'Três, uma pausa e mais dois', 'De costas, por engano', 'Atrás do carrinho de sorvete', 'De lado, pela parede'],
  apelido: ['Paçoca', 'Foguete', 'Parafuso', 'Pipoca', 'Meia-Noite', 'Biscoito', 'Professor<|a>', 'Soneca'], turma: ['Os Últimos da Fila', 'Fundão Futebol Clube', 'Os Sem Lanche', 'Turma do Portão', 'A Diretoria do Recreio'],
  lata: ['Um pé de meia', 'Uma moeda furada', 'A chave de um armário', 'Um chiclete, embrulhado', 'O apito do inspetor'], curso: ['Direito', 'Psicologia', 'Medicina Veterinária', 'Engenharia Civil', 'Letras', 'Gastronomia', 'Contabilidade', 'Astronomia'], emprego: ['Bilheteir<o|a> de rodoviária', 'Afinador<|a> de piano', 'Chaveir<o|a> 24 horas', 'Provador<|a> de colchão', 'Fiscal de escada rolante', 'Dublê de noiv<o|a>'],
  negocio: ['Cantinho do Lucro', 'Tudo Quase Novo', 'Império da Esquina', 'Volte Sempre, Por Favor', 'Recanto do Boleto'], sitio: ['Sítio Volta Logo', 'Chácara do Sossego Parcial', 'Sítio Boa Sombra', 'Rancho Meia Porteira'],
  canal: ['Dicas que Ninguém Pediu', 'Canal do Quintal', 'Cinco Minutinhos', 'Quase ao Vivo'], livro: ['Memórias de um Guarda-Chuva', 'O Último Pastel', 'A Terça Mais Comprida', 'Cartas para o Condomínio'],
  viagem: ['Chile', 'Egito', 'Austrália', 'Peru', 'Marrocos', 'Islândia', 'Vietnã'],
  crime: ['Fugir sem pagar a conta', 'Falsificar carteirinha de estudante', 'Vender lugar na fila', 'Roubar um anão de jardim'], frase: ['Quem tem pressa esquece a chave.', 'Conta dividida não separa ninguém.', 'Sapato apertado também anda.', 'Fila que anda não é fila.', 'Quem empresta guarda-chuva gosta.'],
  bicho: ['Um gato', 'Um cachorro', 'Um papagaio', 'Um peixe', 'Uma galinha', 'Um coelho', 'Um vizinho', 'Um carro', 'Uma tia']
};
})();
