/* BoboLife — Conversa de verdade: o que as pessoas guardam (prefixo zc_). Promessa, mentira, segredo, elogio torto, conselho, pergunta de criança,
   memória que falha, prosa fiada e o telefone de quem morreu. Carregar DEPOIS de conversa_txt.js e ANTES de conversa.js. Molde explicado lá.
   '?cond ' no começo da fala restringe quem pode dizer (cas, ncas, ad, men, f, m, jad, jmen, maeviva, longe, junto). */
'use strict';
(function () {
const B = window.B;
const Z = B.sys.conversa = B.sys.conversa || {};
const uma = (c, ...k) => k.includes(c.gr);
const temPet = G => G.npcs.some(p => p.alive && p.rel === 'pet');

// ======================================================================
// PROMESSAS — q: ela pede · sim/tal/nao: o que você responde · due: anos até cobrar
// cobra: na hora certa · tarde: quando passou do ponto · faz: cumprir (c = custo) · morto: o que sobra se ela se for antes
// ======================================================================
Z.PR = {
  mar: { ok: c => uma(c, 'mae', 'pai', 'avo', 'tio') && c.pa >= 48 && c.a >= 16 && !c.mar, due: 2, nome: 'levar ao mar',
    q: [['Sabe que eu nunca vi o mar?', 'Vi na televisão. Na televisão ele acaba na moldura.']],
    sim: ['Eu te levo. Prometo.', ['Olha que eu vou comprar o chapéu.', ['Não precisa.', '#Dois dias depois, o chapéu estava comprado.']]],
    tal: ['Um dia a gente vai.', ['Um dia. Tá. Um dia é um dia.', 'Esse “um dia” eu conheço. É primo do “depois”.']],
    nao: ['É só água com areia.', ['Deve ser.', ['É. Deve ser.', '#Olhou para a televisão, que nem estava ligada.']]],
    cobra: [['O chapéu de praia continua no plástico.', 'Não estou cobrando. Estou só falando do chapéu.'], 'Vi que a passagem para o litoral baixou. Eu vejo essas coisas por ver.'],
    tarde: ['Dei o chapéu de praia para a vizinha. Ela foi. Trouxe uma concha para mim.'],
    faz: { t: 'Arruma a mala. A gente vai amanhã.', c: 1600, i: '🌊', m: 'Levou %N para ver o mar', b: 22, h: 10, cena: [['#Vocês chegaram às seis da manhã. {Ele|Ela} tirou o sapato, pôs um pé na água e esperou.', 'É salgada mesmo.', '#Encheu uma garrafinha de guaraná com mar e trouxe para casa, no colo, a viagem inteira.']] },
    adia: ['Ano que vem. Sem falta.', ['Sem falta. Tá bom. Faltar, não falta.', 'Eu guardo o chapéu mais um pouco. Ele não come nada.']],
    nega: ['Não vai dar.', ['Tudo bem. Eu já vi na televisão.']], morto: 'Na gaveta {dele|dela} havia um chapéu de praia, ainda no plástico.' },
  natal: { ok: c => uma(c, 'mae', 'pai', 'avo') && !c.mora && c.a >= 18, due: 1, nome: 'passar o Natal',
    q: ['Você vem no Natal? Eu preciso saber por causa do peru. O peru depende de você.', 'Este ano você passa o Natal aqui ou é aquele negócio de “ver direitinho”?'],
    sim: ['Eu vou. Prometo.', ['Então vou fazer dois. Dois perus.', ['Tá.', '#Anotou no calendário. Com caneta.']]],
    tal: ['Vou ver direitinho.', ['Direitinho. Sei. Vou pôr um prato a lápis.', '“Vou ver” é o não com perfume.']],
    nao: ['Este ano eu não consigo.', ['Tudo bem. Peru é um bicho que congela.', ['Tá. A gente entende.', '#“A gente” era só {ele|ela}, na cozinha.']]],
    cobra: ['No Natal eu pus o seu prato. O peru olhou para o prato. Eu olhei para o peru. Você vem neste?', ['Ano passado você prometeu e deu trânsito.', 'O trânsito durou até o Ano-Novo?']],
    tarde: ['Eu parei de fazer peru. Faço uma coxinha. Dá certinho para um.'],
    faz: { t: 'Já estou na porta. Com panetone.', c: 60, i: '🎄', m: 'Passou o Natal com %N, como prometeu', b: 16, h: 8, cena: [['#{Ele|Ela} abriu a porta com o pano de prato no ombro.', 'Você veio.', '#Falou como quem confere. Tinha farofa para trinta. Eram cinco.']] },
    adia: ['No próximo. Juro por este panetone.', ['O panetone é de testemunha. E ele vence em março.']], nega: ['Vocês ficam bem sem mim.', ['A gente fica. Bem é outra coisa.']], morto: 'No calendário da cozinha {dele|dela}, o Natal estava marcado com o seu nome. A caneta.' },
  pesca: { ok: c => uma(c, 'pai', 'avo', 'tio') && c.a >= 7, due: 2, nome: 'ir pescar',
    q: ['Um dia você vai pescar comigo? Não precisa pegar nada. Eu nunca pego.', 'Eu tenho duas varas de pescar. Uma nunca saiu do plástico. Adivinha de quem é.'],
    sim: ['Vou. Prometo.', ['Eu levo o sanduíche. Você leva a paciência.', ['Opa.', '#Foi conferir a vara nova. Voltou assobiando.']]],
    tal: ['Quando der, eu vou.', ['O peixe também fala isso.']], nao: ['Pescar me dá sono.', ['É essa a ideia.', 'A mim também. Eu vou por isso.']],
    cobra: ['A vara nova continua nova. Só comentando.', 'Fui pescar no sábado. Levei a sua vara para passear.'],
    tarde: ['A represa secou. Agora tem um condomínio lá. Chama Residencial dos Peixes.'],
    faz: { t: 'Vamos neste sábado. Eu levo o lanche.', c: 90, i: '🎣', m: 'Foi pescar com %N', b: 18, h: 9, cena: [['#Seis horas de represa. Quatro frases. Uma bota, tamanho 41.', 'Foi a melhor pescaria da minha vida.', '#{Ele|Ela} levou a bota para casa.']] },
    adia: ['Este mês está impossível.', ['Os meses são assim. Tem doze.']], nega: ['Eu não gosto de pescar.', ['Eu sei. Eu também não. Era pela conversa.']], morto: 'A segunda vara de pescar ainda estava no plástico, com o seu nome escrito num esparadrapo.' },
  apre: { ok: c => uma(c, 'filho', 'neto', 'sobr') && c.pa >= 5 && c.pa <= 10 && c.a >= 18, due: 1, nome: 'ir à apresentação', cri: 14,
    q: [['Você vai na minha apresentação? Eu sou uma árvore.', 'Eu não falo nada. Mas eu balanço.']],
    sim: ['Vou sentar na primeira fila.', ['Na primeira? Então eu vou balançar mais.', 'Promete com o dedinho. Esse não. Esse.']], tal: ['Vou tentar sair do trabalho.', ['“Tentar” é sim ou é não?']], nao: ['Nesse dia eu não posso.', ['Tá. Eu conto como foi. Vai ser assim: eu balanço.']],
    cobra: [['Ano passado eu olhei a plateia toda e você não estava.', 'Este ano eu sou o sol. Dá pra ver de longe. Você vai?']],
    tarde: [['Sabe aquela apresentação em que eu era uma árvore?', 'Eu balancei para o lado da porta o tempo todo. Caso você chegasse.']],
    faz: { t: 'Primeira fila. Já estou com o celular carregado.', i: '🌳', m: 'Viu %N ser uma árvore na escola', b: 20, h: 9, cena: [['#Você filmou onze minutos da cabeça da pessoa da frente.', '#{Ele|Ela} te achou na plateia e esqueceu de fazer o papel. Acenou.', 'Eu fui bem?']] },
    adia: ['No próximo eu vou.', ['No próximo eu vou ser grande.']], nega: ['Apresentação de escola é tudo igual.', ['Mas esta tinha eu.']], morto: '' },
  bici: { ok: c => uma(c, 'filho', 'neto', 'sobr', 'irmao') && c.pa >= 5 && c.pa <= 9 && c.a >= 16, due: 1, nome: 'ensinar a andar de bicicleta', cri: 13,
    q: ['Todo mundo da minha rua anda sem rodinha. Menos eu e o seu Osvaldo, que tem oitenta e dois. Você me ensina?'],
    sim: ['Ensino. Prometo.', ['Mas você não solta, tá? Fala que não solta.']], tal: ['Quando eu tiver um tempinho.', ['Quanto é um tempinho em dias?']], nao: ['Rodinha é mais seguro.', ['Eu vou ser adult{o|a} de rodinha.']],
    cobra: ['Eu ainda estou de rodinha. O Davi perguntou se é por causa de doença.'], tarde: ['Eu aprendi a andar de bicicleta com o porteiro. Ele não soltou.'],
    faz: { t: 'Pega a bicicleta. Agora.', i: '🚲', m: 'Ensinou %N a andar de bicicleta', b: 20, h: 9, cena: [['Você está segurando?', '>Estou!', '#Você estava parad[o|a] vinte metros atrás.', 'VOCÊ ESTÁ SEGURANDO?', '#{Ele|Ela} foi até a esquina. Freou no portão do vizinho, com o joelho, sorrindo.']] },
    adia: ['No feriado, sem falta.', ['Qual feriado? Tem que falar qual.']], nega: ['Pede pra outra pessoa.', ['Tá.', 'Eu queria que fosse você. Mas tá.']], morto: '' },
  cao: { ok: c => uma(c, 'filho') && c.pa >= 5 && c.pa <= 12 && c.a >= 20 && !temPet(c.G), due: 1, nome: 'arranjar um cachorro', cri: 16,
    q: ['Se eu tirar dez em tudo, a gente pode ter um cachorro? E se eu tirar nove? E sete?', 'Eu pensei num nome pra um cachorro. Agora só falta o cachorro.'],
    sim: ['Pode. Prometo.', [['#Gritou tão alto que o vizinho bateu na parede.', 'EU VOU TER UM CACHORRO.']]], tal: ['Vamos ver.', ['“Vamos ver” quer dizer não. Eu já percebi.']], nao: ['Cachorro dá trabalho.', ['Eu também dou. E eu fiquei.']],
    cobra: ['O nome do cachorro que a gente não tem é Bolota. Ele está com saudade de mim.'], tarde: ['Quando eu tiver a minha casa, eu vou ter três cachorros. O primeiro vai se chamar “Vamos Ver”.'],
    faz: { t: 'Olha dentro da caixa. Cuidado, que ela lambe.', c: 180, i: '🐶', m: 'Cumpriu a promessa e trouxe um cachorro para %N', b: 24, h: 9, pet: 1, cena: [['#A caixa espirrou.', 'É MEU? É de verdade? Ele é de verdade?', '#Vocês passaram a noite no chão da cozinha. <Os dois|As duas> e a caixa.']] },
    adia: ['Quando a gente mudar pra uma casa maior.', ['Eu durmo no chão e ele dorme na minha cama. Resolvido.']], nega: ['Eu mudei de ideia.', ['Adulto pode mudar de ideia e criança não pode mudar de roupa.']], morto: '' },
  cedo: { ok: c => uma(c, 'filho', 'par') && !!c.G.job && c.pa >= 5 && (c.gr === 'par' || c.pa < 16) && c.mora && c.a >= 18, due: 1, nome: 'chegar mais cedo',
    q: ['Dá pra você chegar cedo um dia? Um dia da semana. Eu deixo você escolher.'],
    sim: ['Sexta-feira. Prometo.', ['Sexta. Vou contar.', 'Sexta. Eu não vou nem falar nada, pra não estragar.']], tal: ['Depende do trabalho.', ['Tudo depende dele. Ele já devia sentar à mesa com a gente.']], nao: ['Eu trabalho por vocês.', ['Eu sei. Então trabalha um pouco menos por mim e janta um pouco mais comigo.']],
    cobra: ['Já teve cinquenta e duas sextas. Eu olhei no calendário. Nenhuma foi a nossa.'], tarde: ['A gente se acostumou a jantar sem esperar. Eu não sei se é bom.'],
    faz: { t: 'Hoje eu saí às cinco. Olha a hora.', i: '🍝', m: 'Chegou cedo numa sexta e jantou com %N', b: 16, h: 9, cena: [['#A mesa estava posta sem o seu lugar. {Ele|Ela} buscou um prato correndo, como se você fosse mudar de ideia.', 'Aconteceu alguma coisa?', '#Aconteceu: macarrão.']] },
    adia: ['Quando fechar o trimestre.', ['Trimestre é aquele que nunca fecha?']], nega: ['Você não entende.', ['Entendo. É isso que é chato.']], morto: '' },
  danca: { ok: c => uma(c, 'par') && c.a >= 18, due: 2, nome: 'sair para dançar',
    q: ['Faz tempo que a gente não dança. Dança de sair de casa. Aquela da cozinha não conta.'],
    sim: ['Eu te levo pra dançar. Prometo.', ['Vou desencaixotar o sapato.', 'Você pisa no meu pé e eu finjo que é passo. Combinado.']], tal: ['Quando o joelho deixar.', ['O joelho nunca foi consultado antes.']], nao: ['Eu não sei dançar.', ['Eu sei que você não sabe. Eu pedi mesmo assim.']],
    cobra: ['O sapato de dança continua na porta. Eu tropeço nele de propósito, pra você ouvir.'], tarde: ['Fui dançar com uma turma da aula de terça. Eu te chamei. Você disse “na próxima”.'],
    faz: { t: 'Põe o sapato. O táxi está lá embaixo.', c: 220, i: '💃', m: 'Saiu para dançar com %N, como tinha prometido', b: 17, h: 10, cena: [['#Vocês erraram a primeira, a segunda e a terceira. Na quarta, ninguém contou os passos.', 'Viu? Demora três músicas.', '#Voltaram para casa a pé, com o sapato na mão.']] },
    adia: ['No nosso aniversário.', ['De qual ano?']], nega: ['A gente já passou dessa fase.', ['Eu não passei. Eu estou na porta, de sapato.']], morto: 'O sapato de dança {dele|dela} continuava na porta. A sola estava nova.' },
  viag: { ok: c => uma(c, 'amigo') && c.a >= 18 && c.pa >= 18 && c.bd >= 50, due: 3, nome: 'fazer aquela viagem',
    q: ['Vamos fazer aquela viagem? Carro velho, sem reserva, quatro cidades com nome de santo.'],
    sim: ['Vamos. Fechado. Prometo.', ['Vou criar um grupo. Vai chamar “AGORA VAI”.']], tal: ['Vamos marcar.', ['“Vamos marcar” é a data em que a gente mais viaja.']], nao: ['Com que dinheiro?', ['O dinheiro é o detalhe. O problema é o carro.']],
    cobra: ['O grupo “AGORA VAI” fez aniversário. Tem quatro mensagens. Três são minhas.'], tarde: ['Eu apaguei o grupo “AGORA VAI”. Perguntei antes. Ninguém respondeu.'],
    faz: { t: 'Estou aqui embaixo, buzinando.', c: 1900, i: '🚗', m: 'Fez a viagem prometida com %N', b: 18, h: 12, cena: [['#O carro ferveu na segunda cidade. Vocês dormiram no banco, comeram pamonha por dois dias e conheceram um padre que consertava motor.', 'Nunca mais.', '#Pausa.', 'Ano que vem?']] },
    adia: ['Depois das festas.', ['Que festas? Estamos em agosto.']], nega: ['A gente não tem mais idade.', ['Fala por você. Minhas costas é que não têm.']], morto: 'No celular {dele|dela}, o grupo “AGORA VAI” ainda estava fixado no topo.' },
  liga: { ok: c => uma(c, 'mae', 'pai', 'avo') && !c.mora && c.a >= 18, due: 1, nome: 'ligar aos domingos',
    q: ['Você podia ligar no domingo. Não precisa ter assunto. Eu invento o assunto.'],
    sim: ['Todo domingo. Prometo.', ['Às onze? Às onze eu já tomei banho.']], tal: ['Eu ando na correria.', ['Eu também corria. Corria pra atender.']], nao: ['Me liga você.', ['Eu ligo. Toca até cair.']],
    cobra: ['No domingo eu levo o telefone pro banheiro. Vai que. Faz um ano que eu levo.'], tarde: ['Agora no domingo eu desligo o telefone. É mais fácil quando a culpa é da tomada.'],
    faz: { t: 'Domingo, às onze. Alarme posto, olha aqui.', i: '☎️', m: 'Passou a ligar para %N aos domingos', b: 15, h: 5, cena: [['#No primeiro domingo, {ele|ela} atendeu antes de tocar.', 'Alô! Eu nem estava esperando.', '#Falaram quarenta minutos. Trinta e oito foram sobre uma infiltração.']] },
    adia: ['Esta semana eu começo.', ['Começa por agora. Alô.']], nega: ['Não sou bo[m|a] de telefone.', ['Nem eu. Era só pra ouvir a sua respiração mesmo.']], morto: 'O telefone {dele|dela} ficou no banheiro, carregando. Era domingo que você ia ligar.' },
  exame: { ok: c => uma(c, 'par', 'filho', 'mae', 'irmao', 'amigo') && c.a >= 25 && c.pa >= 14 && (c.G.me.hea || 100) < 55, due: 1, nome: 'ir ao médico',
    q: ['Você está subindo escada com som. Vai ao médico. Promete.'],
    sim: ['Prometo. Vou marcar.', ['Marcar é ligar. Ligar é agora. Tudo bem, amanhã.']], tal: ['É só cansaço.', ['Cansaço não faz esse barulho.']], nao: ['Médico só acha coisa.', ['É literalmente o trabalho dele.']],
    cobra: ['?viva E o médico? Você marcou? Não me olha assim. Marcou?', 'E o médico? Marcou? Pode mandar a foto do papel. Do papel inteiro.'], tarde: ['?junto Eu desisti de pedir. Eu só fico ouvindo você subir a escada.', '?sep Eu desisti de pedir pra você ir ao médico. Agora eu só pergunto se está tudo bem e finjo que acredito.'],
    faz: { t: 'Fui. Está aqui o papel, com carimbo.', c: 250, i: '🩺', m: '', b: 10, h: 3, hea: 7, cena: [['#{Ele|Ela} leu o papel inteiro, inclusive o endereço da clínica.', 'Está vendo? Era isto. Agora toma o remédio na minha frente.']] },
    adia: ['Semana que vem.', ['Semana que vem é quando todo mundo vai ficar saudável.']], nega: ['Eu sei do meu corpo.', ['Então ele podia te contar antes de contar pra mim.']], morto: '' },
  plant: { ok: c => uma(c, 'avo', 'mae', 'tio') && c.pa >= 68 && c.a >= 14, due: 99, nome: 'cuidar das plantas',
    q: [['Quando eu não puder mais, você rega as minhas plantas?', 'A samambaia é ciumenta. Tem que conversar.']],
    sim: ['Rego. E converso. Prometo.', ['Fala do tempo. Ela gosta do tempo. De política, não.', ['Então está bom.', '#Pareceu tirar um peso do colo.']]], tal: ['Você vai enterrar a samambaia.', ['Deus me livre. Ela tem trinta e dois anos.']], nao: ['Eu mato até cacto.', ['Cacto morre de excesso de carinho. Você não teria esse problema.']],
    cobra: ['x'], tarde: ['x'], faz: { t: 'x', b: 0, h: 0, cena: ['x'] }, adia: ['x', ['x']], nega: ['x', ['x']], morto: 'As plantas {dele|dela} agora são suas. A samambaia veio no banco da frente, de cinto.' }
};
Z.ADIA2 = ['De novo “depois”. Eu já sei o endereço desse depois.', 'Tá. Eu nem vou pôr no calendário.', '#Fez que sim com a cabeça, do jeito que se faz para vendedor.'];
Z.PLANTAS = ['Você regou a samambaia e contou do tempo. Ela ouviu. Uma folha nova abriu na direção da janela.', 'A samambaia andava murcha. Você falou da infiltração do vizinho, e ela melhorou na mesma tarde.', 'Você regou as plantas de %N com o regador {dele|dela}, que pinga pelo lado errado. Você não trocou o regador.', 'Nasceu um broto num vaso em que ninguém plantou nada. Você contou isso para a samambaia, que já sabia.'];

// ======================================================================
// MENTIRAS — a conta chega. c: ela descobriu · ops: [você diz, efeito]
// ======================================================================
Z.MT = {
  dn: { min: 2, nome: 'dinheiro', c: [['Lembra quando estava “tudo sob controle”?', 'O banco ligou aqui. Eu disse que você era uma pessoa séria. O moço riu.'], 'Naquele ano em que você perdeu o emprego, eu vi você contando moeda no carro. Eu buzinei pra você não saber que era eu.'],
    o: [['Eu não queria te preocupar.', { r: ['Eu já nasci preocupad{o|a}. Uma a mais nem ia aparecer.', 'Da próxima vez me preocupa. É pra isso que eu estou aqui.'], b: 6, h: 2 }], ['Estava tudo bem mesmo.', { r: ['Tá bom.', ['Hum.', '#Pôs uma nota dobrada no seu bolso, como quem não põe.']], b: -3 }, 'manter'], ['Eu tive vergonha.', { r: [['Vergonha é roubar e não conseguir carregar.', '#A frase é antiga. O abraço, não.'], 'Eu também tive as minhas. Um dia a gente troca.'], b: 9, h: 4 }]] },
  sd: { min: 1, nome: 'saúde', c: [['Achei a caixa do remédio. Li a bula inteira, frente e verso.', 'Isso não é “pouca coisa”.'], 'A moça do laboratório me cumprimentou pelo nome. Pelo seu nome.'],
    o: [['Eu tive medo de falar.', { r: ['Eu também tive. Com medo <dois|duas>, pelo menos dá pra dividir o táxi.', ['Eu sei.', '#p Ajeitou a gola da sua blusa. Ela já estava certa.']], b: 9, h: 4 }], ['Você mexeu nas minhas coisas?', { r: ['Mexi. E mexeria de novo.', 'A caixa estava no lixo, em cima. Parecia que queria ser achada.'], b: -4 }], ['Não é nada mesmo.', { r: ['Então por que você decorou o telefone da clínica?', 'Tá. Então eu vou junto na próxima, já que não é nada.'], b: -2 }, 'manter']] },
  am: { min: 1, nome: 'término', c: ['Quando você disse que estava ótim[o|a] com a separação, eu te vi no mercado. Uma cenoura. Um pão. Um pudim de quatro porções.', 'Você falou “foi melhor assim” com a voz de quem atende telemarketing. Eu guardei pra hoje.'],
    o: [['Eu chorei no estacionamento.', { r: ['Eu sei. Eu estava três vagas pra lá, sem saber se descia.', 'Estacionamento é bom. Ninguém pergunta.'], b: 8, h: 4 }], ['O pudim era pra visita.', { r: ['Claro. E a visita gostou?', 'Uma colher só. Que visita educada.'], b: 2, h: 2 }, 'manter'], ['Agora eu estou melhor. De verdade.', { r: ['Agora eu acredito. A sua orelha não ficou vermelha.', 'Eu sei. Você voltou a reclamar da comida.'], b: 5, h: 3 }]] },
  fe: { min: 1, nome: 'tristeza', c: [['Você disse “já estou melhor, esquece”.', 'Eu fingi que esqueci. A gente ficou <os dois|as duas> fingindo.'], '?sep Naquele ano você estava mal e me disse que não estava. Eu passei na sua rua três noites, só pra ver a luz acesa.'],
    o: [['Por que você não falou nada?', { r: ['Porque você pediu. Eu me arrependi no dia seguinte.', 'Eu não sabia como. Aí eu levei uma lasanha. Lembra da lasanha? Era isso.'], b: 8, h: 4 }], ['Obrigad[o|a] por olhar a luz.', { r: ['Luz a gente olha. É barato.', ['De nada.', '#Os olhos {dele|dela} ficaram ocupados com a janela.']], b: 10, h: 5 }], ['Eu estava ótim[o|a].', { r: ['Ninguém ótimo come cereal no jantar por três semanas.', 'Tá. Então a lasanha foi por nada. Mas estava boa.'], b: -1 }, 'manter']] },
  es: { min: 1, nome: 'prova', c: [['Encontrei a sua professora na feira.', 'Ela disse que deu a matéria. Três vezes. Com música.'], 'Sabe aquela prova com “coisa que ele não deu”? Eu achei o seu caderno. A matéria estava lá, com um desenho em cima.'],
    o: [['Eu menti.', { r: ['Eu sei. Eu esperei você saber também.', 'Pronto. Doeu? Então da próxima vez economiza o caminho.'], b: 7, h: 2 }], ['Ela me confundiu com outra pessoa.', { r: ['Ela falou o seu nome, o seu sobrenome e a cor da sua mochila.', 'Uma pessoa com a sua letra, então.'], b: -4 }, 'manter'], ['Que música?', { r: ['Eu não vou cantar. É boa, inclusive. Agora eu sei bhaskara e você não.'], b: 3, h: 2 }]] },
  pz: { min: 1, nome: 'prisão', c: [['Quando você disse que lá era tranquilo e a comida era boa…', 'Eu dirigi quarenta minutos sem ligar o rádio.'], 'Você dizia que lá era tranquilo olhando pra mesa. Você só olha pra mesa quando mente. Desde pequen[o|a].'],
    o: [['Não era tranquilo.', { r: [['Eu sei.', '#p Não perguntou mais nada. Fez um café com muito açúcar, igual ao da visita.']], b: 10, h: 4 }], ['Eu queria que você dormisse.', { r: ['Eu não dormia de qualquer jeito. Mas foi bonito você tentar.'], b: 9, h: 3 }], ['A comida era boa, juro.', { r: ['O bolo que eu levava voltava raspado. A forma, inclusive.'], b: 2, h: 2 }, 'manter']] },
  co: { min: 1, nome: 'salpicão', longa: 1, c: ['Fiz o salpicão que você ama. Fiz um balde.', ['Adivinha o que tem na geladeira?', 'Isso mesmo. O seu preferido. Com passas a mais, que eu sei.'], 'Hoje é dia de quê? De salpicão! Pus no seu pote. O grande.'],
    o: [['Hum! Que saudade eu estava.', { r: ['Eu sabia. Leva pra casa. Leva o balde.', ['Come, come. Tem mais.', '#Tinha mais. Sempre tinha mais.']], b: 3, fica: 1 }, 'manter'], ['Preciso confessar: eu odeio salpicão.', { r: [['#Silêncio. A colher parou no ar.', 'Eu também.', 'Eu faço porque você gosta.', '#Vocês jogaram o balde fora <juntos|juntas>, rindo, e pediram uma pizza.']], b: 14, h: 9, m: 'Descobriu que ninguém gostava do salpicão' }], ['Hoje eu estou de dieta.', { r: ['Dieta de quê? É frango! Frango é dieta.', 'Tá. Eu congelo. Congelado ele dura até o seu aniversário.'], b: 0, fica: 1 }]] },
  pr: { min: 1, nome: 'presente', c: [['Sabe a blusa que eu te dei, a que você “usa sempre”?', 'Achei num brechó da igreja. Comprei de volta. Toma.'], 'Vi uma foto sua de janeiro a dezembro. Todas as fotos. A blusa que eu te dei não está em nenhuma.'],
    o: [['Eu doei. Desculpa.', { r: ['Eu também doei a panela que você me deu. Estamos quites.', 'Tudo bem. Ficou ótima no padre.'], b: 5, h: 2 }], ['Vou usar agora mesmo.', { r: [['#Você vestiu. Era dois números menor e tinha um tucano.', 'Está vendo? Linda.']], b: 7, h: 3 }], ['Essa é outra. A minha está em casa.', { r: ['Ah, é? Então agora você tem duas.', 'Com a mesma mancha de vinho? Que marca caprichosa.'], b: -2 }, 'manter']] },
  jr: { min: 7, nome: 'jarra', c: [['Sabe aquela jarra que “o vento” quebrou?', 'Eu estava na porta. Eu vi o vento. O vento estava de meia e tinha uma bola.'], 'Outro dia ventou e eu lembrei da jarra. Aquele vento tinha um metro e dez e o seu nome.'],
    o: [['Fui eu.', { r: [['Eu sei.', '#Demorou para parar de rir.', 'Eu odiava aquela jarra. Era presente da sua tia.']], b: 9, h: 5, m: 'Confessou quem quebrou a jarra' }], ['Eu sustento a versão do vento.', { r: ['Então avisa o vento que são trinta reais. Corrigidos.', 'Boa. Advogado nenhum te derruba.'], b: 5, h: 4, fica: 1 }, 'manter'], ['Você sabia e não falou?', { r: ['Eu queria ver quanto tempo durava. Durou bem. Você tem fibra.'], b: 7, h: 3 }]] }
};
// de onde nascem três delas: a pergunta que pede uma mentirinha
Z.ARMA = {
  co: { ok: c => c.ch === 'vivo' && uma(c, 'mae', 'avo', 'sogro', 'tio') && c.a >= 8 && c.pa >= 35, q: ['Fiz um salpicão. Prova. Está bom? Pus passas.', 'Prova isto. É salpicão. Receita minha. Gostou?'],
    o: [['Adorei!', { mt: 'co', r: [['Sabia! Então vou fazer sempre.', '#Era o começo de uma longa história.'], 'Repete. Eu fiz pensando em você.'], b: 6 }, 'mentira'], ['Tem… personalidade.', { r: ['Personalidade é a passa. Muita gente não entende a passa.', 'Isso é bom ou é ruim? Deixa. Come.'], b: 2 }], ['Não gostei, não.', { r: [['Ah.', '#Pegou o prato de volta. Provou.', 'É a passa, né? Eu também achei.'], 'Pelo menos alguém nesta família fala a verdade. Quer um ovo?'], b: 1, h: 1 }]] },
  pr: { ok: c => uma(c, 'mae', 'avo', 'par', 'tio', 'sogro', 'irmao', 'amigo') && c.a >= 12 && c.pa >= 16, q: ['E a blusa que eu te dei? Você está usando?', 'Nunca mais vi você com aquela blusa de tucano. A que eu te dei.'],
    o: [['Uso sempre!', { mt: 'pr', r: ['Que bom! Vou comprar outra. Tem de arara.', 'Eu sabia que era a sua cara.'], b: 5 }, 'mentira'], ['O tucano olha pra mim.', { r: ['É pra olhar mesmo. É um tucano seguro.', ['Olha, né?', 'Eu também achei, na loja. Achei que passava.']], b: 3, h: 2 }], ['Não faz o meu estilo. Mas eu gostei de você ter lembrado.', { r: ['Eu escolhi por quarenta minutos. Mas tá. Da próxima, um chocolate.', 'Olha, isso foi a coisa mais educada que já me disseram sobre um tucano.'], b: 5 }]] },
  jr: { ok: c => uma(c, 'mae', 'pai', 'avo') && c.a >= 4 && c.a <= 11, q: ['Quem quebrou a jarra da sala?', ['Eu vou perguntar uma vez só.', 'Quem quebrou a jarra?']],
    o: [['Foi o vento.', { mt: 'jr', r: ['O vento.', ['O vento. Tá.', '#A janela estava fechada. Ninguém comentou a janela.']], b: 0 }, 'mentira'], ['Fui eu. Com a bola.', { r: [['Obrigad{o|a} por falar.', '#Ficou sem desenho por dois dias, e {ele|ela} assistiu com você escondid{o|a} no terceiro.'], 'Tá. Pega a vassoura. E um chinelo. Nessa ordem não. Ao contrário.'], b: 5, h: 1 }], ['Que jarra?', { r: ['A que está em doze pedaços atrás de você.', 'A que você está escondendo com a cortina.'], b: 1, h: 1 }]] }
};

// ======================================================================
// SEGREDOS
// ======================================================================
Z.SG = [ // os seus: [conta, como volta, idade mínima, máxima]
  ['Eu nunca li o livro que eu digo que é o meu preferido.', 'que você nunca leu o seu livro preferido', 18, 99],
  ['Eu invento reunião pra almoçar sozinh[o|a].', 'que você inventa reunião pra almoçar sozinh[o|a]', 24, 66],
  ['Eu choro com propaganda de banco.', 'que você chora com propaganda de banco', 16, 99],
  ['Eu tenho uma lata com dinheiro pra fugir. Tem trinta e sete reais.', 'que você guarda trinta e sete reais pra fugir', 14, 99],
  ['Eu não sei nadar. Faz anos que eu digo que esqueci [a sunga|o maiô].', 'que você não sabe nadar', 14, 99],
  ['Eu dei bom-dia pra um manequim. Duas vezes. Em dias diferentes.', 'do seu caso com o manequim', 20, 99],
  ['Fui eu que levei o peixe pra passear.', 'do peixe', 4, 11],
  ['Eu finjo que durmo pra ouvir a conversa dos grandes.', 'que você finge que dorme', 4, 12],
  ['Eu ainda durmo com o meu cobertorzinho.', 'do cobertorzinho', 8, 17],
  ['Eu colei na prova de geografia. E tirei quatro.', 'que você colou e tirou quatro', 11, 19],
  ['Eu gosto de alguém. Não posso falar quem. É alguém que respira.', 'que você gosta de alguém que respira', 11, 17],
  ['Às vezes eu falo sozinh[o|a] e a conversa é boa.', 'que você fala sozinh[o|a]', 30, 99]
];
Z.SGR = { _: ['Isso morre comigo.', 'Ninguém vai saber. Nem eu. Já esqueci.', ['Sério?', '#Fechou a boca com um zíper imaginário e jogou a chave fora.']], S: ['Tá.', 'Quem sou eu.'], M: ['Meu Deus. Meu Deus! Não conto. Mas meu Deus.'], P: ['Vou contar só pra quem perguntar. Brincadeira. Alguém vai perguntar?'], A: ['Eu não devia saber disso. E se me perguntarem? Eu fico vermelh{o|a}!'], kid: ['Eu não conto. Só pro meu ursinho. Ele não fala.'], jov: ['Sério? kkkk. Tá, não conto.'], mae: ['Eu já sabia. Mas obrigada por contar.'], pai: ['Hm. Eu não ouvi nada.'] };
Z.SGOK = [['Sabe aquilo que você me contou?', 'Continua aqui. Só abro com mandado.'], ['Eu nunca contei aquilo pra ninguém, viu?', 'Teve um churrasco em que eu quase explodi.'], ['Faz $n anos que eu guardo uma coisa sua.', 'Já mudei de casa com ela. Foi na mala de mão.'], ['Ontem me perguntaram de você, e eu lembrei daquele segredo.', 'Eu disse “não sei de nada” tão rápido que agora desconfiam de mim.']]; // guardou
Z.SGVZ = [['Eu fiquei sabendo $seg.', 'Quem contou foi $quem. Mas falou com carinho.'], ['Na mesa do almoço só se fala nisso: $seg.', '$Quem jura que não foi quem espalhou. Ninguém tinha perguntado.']]; // vazou (outra pessoa comenta)
Z.SH = [ // os dela: [ela conta, depois (se você guardou), depois (se você espalhou), quem, idade min, max]
  ['Eu nunca gostei do meu próprio nome. Já me apresentei como “{Rogério|Rosana}” numa excursão inteira.', 'Você nunca contou do “{Rogério|Rosana}”. Eu esperei. Você é um túmulo com sapato.', 'Me chamaram de “{Rogério|Rosana}” no supermercado. Só uma pessoa sabia.', null, 25, 99],
  ['Eu perdi o anel da família. O que está na caixa é de feira.', 'Ninguém descobriu o anel de feira. Você tem uma gaveta boa aí dentro.', 'Vieram me perguntar do anel. Com aquela voz. Você contou.', ['mae', 'avo', 'tio', 'par', 'sogro'], 35, 99],
  ['Eu votei na chapa errada do condomínio. De propósito.', 'O condomínio nunca soube. Obrigad{o|a}.', 'O síndico não me cumprimenta mais. Só você sabia do voto.', ['pai', 'mae', 'sogro', 'amigo', 'tio', 'irmao', 'par'], 28, 99],
  ['Eu tenho medo de escada rolante. Eu digo que é por exercício.', 'Quinze shoppings, e você nunca abriu a boca. Eu reparei.', 'Me mandaram um vídeo de escada rolante com carinha chorando. Obrigad{o|a}, hein.', null, 16, 99],
  ['Eu estou escrevendo um livro. Tenho a primeira frase há seis anos.', 'Escrevi a segunda frase. Você foi a única pessoa que não perguntou. Por isso eu consegui.', 'Agora todo mundo me pergunta “e o livro?”. Você tinha prometido.', null, 24, 80],
  ['Eu comi o bolo do aniversário antes do parabéns e pus a culpa no cachorro.', 'O cachorro levou a culpa e você deixou. Isso é amizade.', 'Você contou do bolo! Agora ninguém mais me deixa sozinh{o|a} com sobremesa.', ['irmao', 'amigo', 'filho', 'neto', 'primo'], 6, 40],
  ['Eu faltei na aula hoje e fiquei no fliperama. Não conta.', 'Você nunca contou do fliperama. Eu te devo uma ficha.', 'Fiquei um mês sem celular por causa do fliperama. Eu sei que foi você.', ['filho', 'neto', 'irmao', 'amigo', 'sobr', 'primo'], 12, 17]
];
Z.SHR = [['Se eu te contar uma coisa, você não conta?'], ['Chega mais perto. Mais.', 'É segredo.'], ['Eu preciso contar isto pra alguém, e o cachorro dormiu.']];

// ======================================================================
// ELOGIO TORTO e FRASE DURA — [você diz, ela repete anos depois, idade mínima dela]
// ======================================================================
Z.ET = [
  ['Você está ótim{o|a} pra sua idade.', ['“Pra sua idade.” Faz $n anos. Agora eu tenho mais idade ainda. E aí? Continuo ótim{o|a}?', 'Comprei um creme por causa do seu “pra sua idade”. Caro. Você me deve um creme.'], 35],
  ['Essa roupa te emagrece. Um pouco.', ['“Um pouco.” Eu só uso aquela roupa sentad{o|a}, por sua causa.', 'Você lembra do “um pouco”? Porque o “um pouco” lembra de mim. Toda vez que eu abro o armário.'], 18],
  ['Eu queria ter a sua coragem de sair assim.', ['Hoje eu me vesti e pensei: é preciso coragem? Obrigad{o|a} por isso. Faz $n anos.'], 15],
  ['Você até que cozinha bem.', ['“Até que.” Faz $n anos que eu ponho sal pensando nesse “até que”.', 'Fiz um curso de culinária. Tenho diploma. Agora me diz: até que o quê?'], 18],
  ['Nessa foto você saiu tão bem que eu nem reconheci.', ['Troquei a foto do perfil. Vê se você me reconhece agora.', 'Fui renovar o documento e a moça disse que estava igualzinh{o|a}. Contei pra ela o que você me disse. Ela ficou do meu lado.'], 14],
  ['Você fala tão bem quando está calm{o|a}.', ['Eu estou calm{o|a}. Estou calm{o|a} há $n anos. Está ouvindo como eu falo bem?'], 14],
  ['Seu cabelo está ótimo. O que aconteceu?', ['“O que aconteceu?” Aconteceu um cabelo. Faz $n anos e eu ainda não respondi direito.'], 12]
];
Z.ETO = [['Era elogio. Eu juro.', { r: ['Era um elogio com pedra dentro.', 'Eu sei que era. É por isso que dói engraçado.'], b: 4, h: 2 }], ['Você está lind{o|a}. Ponto.', { r: ['Ponto?', ['“Ponto.” Viu? Não custava.', '#Foi embora três centímetros mais alt{o|a}.']], b: 9, h: 3 }], ['Até hoje isso?', { r: ['Até hoje e até o meu enterro. Vai estar na coroa de flores.', 'Você esquece. Quem ouve anota.'], b: -1 }]];
Z.FD = [
  ['Você nunca estava aqui quando eu precisava.', ['Você disse que eu nunca estava. Eu fiz as contas. Você errou por pouco.', ['Aquela frase. “Nunca estava aqui.”', 'Eu tenho vindo. Não sei se você reparou.']], ['mae', 'pai', 'par', 'irmao', 'amigo', 'filho', 'avo', 'tio']],
  ['Eu tenho medo de ficar igual a você.', ['Ontem eu vi você dobrar uma sacola em triângulo e guardar na gaveta. Você tem medo de quê, mesmo?', 'Você disse que tinha medo de ficar igual a mim. Eu também tinha, da minha mãe. Olha as minhas mãos.'], ['mae', 'pai']],
  ['Você só fala de você.', [['Eu vou te perguntar uma coisa e depois vou ficar quiet{o|a}. Estou treinando desde aquele dia.', 'Como você está?']], ['irmao', 'amigo', 'par', 'tio', 'sogro', 'colega', 'primo', 'cunh']],
  ['Eu me arrependo de ter te contado as coisas.', ['Faz $n anos que você não me conta nada. Eu percebi. Você cumpre o que diz.'], ['amigo', 'irmao', 'mae', 'par', 'primo']],
  ['Você me cansa.', ['Eu ouvi o que você disse. “Você me cansa.” Passei uns anos falando baixo.', ['Eu ainda te canso?', '#Perguntou olhando para outra coisa.']], ['par', 'filho', 'irmao', 'mae', 'pai', 'amigo', 'avo']]
];
Z.FDR = { _: [['…', '#{Ele|Ela} pegou as chaves. Pôs de volta. Pegou de novo.'], 'Tá. Agora eu sei.', 'Você ensaiou isso ou veio pronto?'], S: ['#Não respondeu. Ficou.'], M: ['Repete. Repete olhando pra mim!'], D: [['#Os olhos encheram. Não caiu nada.', 'Obrigad{o|a} por me dizer. Eu acho.']], mae: ['Eu fiz o que eu sabia fazer. Eu sabia pouco.'], pai: [['Hm.', '#Saiu para o quintal e varreu um chão que estava limpo.']], jov: [['Tá.', '#A porta do quarto. O volume da música.']], filho: ['Eu aprendi com alguém.'] };
Z.FDO = [['Eu não devia ter dito aquilo.', { r: ['Devia, não. Mas disse. Obrigad{o|a} por voltar pra buscar.', ['Pronto.', '#Alguma coisa saiu da sala. Vocês <dois|duas> ouviram sair.']], b: 14, h: 5, paz: 1 }], ['Eu estava com raiva de outra coisa.', { r: ['Eu imaginei. Eu era quem estava mais perto.', 'Acontece. Da próxima, grita com a outra coisa.'], b: 8, h: 2 }], ['Eu falei a verdade.', { r: ['Falou. A verdade também precisa de hora.', ['Eu sei.', '#É tudo o que vocês têm para hoje.']], b: -4 }]];

// ======================================================================
// CONSELHO — ela pergunta, você responde, a vida cobra. q · s sim · n não · depois[sim bom, sim ruim, não bom, não ruim]
// ======================================================================
Z.CN = [
  { ok: c => c.pa >= 22 && c.pa <= 58 && !!c.p.job && !/aposentad/i.test(c.p.job || ''), q: ['Estou pensando em largar o emprego e vender bolo. O que você acha?'], s: 'Larga. A vida é uma só.', n: 'Fica. Bolo não tem décimo terceiro.', d: [['Lembra que você falou “larga”? O bolo de cenoura pagou a geladeira. A geladeira é pra guardar mais bolo.'], ['Vendi onze bolos. Dez para mim. Mas eu voltei a dormir, então obrigad{o|a} pelo empurrão.'], ['Ainda bem que você me segurou no emprego. Abriram três lojas de bolo na minha rua. Fecharam duas.'], ['Todo dia às três eu penso num bolo que eu não vendi. Você disse “fica”. Eu fiquei.']] },
  { ok: c => c.pa >= 18, q: ['Eu briguei com uma pessoa faz nove anos. Não lembro o motivo. Ligo?'], s: 'Liga agora. Eu fico do lado.', n: 'Deixa quieto.', d: [['Liguei, viu? A pessoa também não lembrava o motivo. A gente inventou um e brigou por ele. Agora almoçamos às quintas.'], ['Liguei. Ela lembrava o motivo. Falou por duas horas. Mas eu liguei.'], ['Segui o seu conselho e deixei quieto. No casamento da prima, a pessoa me passou o arroz. Foi suficiente.'], ['Não liguei. Soube que a pessoa se mudou, e o telefone não é mais aquele.']] },
  { ok: c => c.pa >= 14 && c.pa <= 60, q: ['Eu corto o cabelo bem curto? Bem curto mesmo?'], s: 'Corta tudo.', n: 'Dorme e pensa amanhã.', d: [['Cortei, lembra? Fiquei com cara de quem resolve problemas. Me promoveram em casa.'], ['Você disse “corta tudo”. Fiquei parecid{o|a} com um joelho. Mas um joelho livre.'], ['Dormi, como você mandou. Acordei gostando do cabelo. Economizei oitenta reais e um chapéu.'], ['Não cortei. Prendeu na porta do ônibus. Penso em você sempre que passo naquela linha.']] },
  { ok: c => c.pa >= 25, q: ['Tem um terreno barato. O dono disse que só alaga em março. Compro?'], s: 'Compra. Terra é terra.', n: 'E em abril, o que acontece?', d: [['Comprei o terreno. Alaga em março. Em abril tem peixe. Eu vendo o peixe.'], ['Comprei o terreno. Ele se enganou. É março até novembro.'], ['Você perguntou de abril e eu perguntei pra ele. Ele desligou. Obrigad{o|a}.'], ['Não comprei. Passou uma avenida lá. Quem comprou tem uma lancha. Que ironia, né? Uma lancha.']] },
  { ok: c => c.pa >= 12 && c.pa <= 17, q: ['Eu gosto de uma pessoa da minha sala. Eu falo ou eu morro?'], s: 'Fala. Morrer dá mais trabalho.', n: 'Vira amig{o|a} primeiro.', d: [['Eu falei com aquela pessoa, lembra? A resposta foi “tá”. Durou três semanas. Foram ótimas.'], ['Eu falei. A pessoa disse que eu era “tipo um primo”. Mas eu falei. Agora eu falo com qualquer um.'], ['Virei amig{o|a} primeiro. Até hoje a gente se fala. Ainda bem que eu não disse nada.'], ['Virei amig{o|a} primeiro. E segundo. E terceiro. Fui no casamento, inclusive. Lindo.']] },
  { ok: c => c.pa >= 60, q: ['Me chamaram pra um grupo de teatro da terceira idade. Eu ia ser uma porta. Vou?'], s: 'Vai. E abre com vontade.', n: 'Isso cansa.', d: [['A porta foi um sucesso. Agora eu sou um conde. A culpa é sua.'], ['Eu fui a porta. Emperrei na estreia. Aplaudiram de pé, achando que era do texto.'], ['Não fui ao teatro. Fui dormir. Foi ótimo também.'], ['A que foi a porta no meu lugar deu entrevista. Falou da porta por meia hora.']] }
];
Z.CNR = { s: ['Tá. Se der errado, eu falo que foi você.', 'Eu queria que alguém dissesse isso. Obrigad{o|a}.', 'Tá bom. Vou. Meu Deus. Vou.'], n: ['É. Você tem razão. Que chato, você ter razão.', 'Eu já sabia. Só queria ver se você também sabia.', 'Tá. Vou guardar a ideia na gaveta das ideias.'], v: ['Eu acho que eu perguntei pra você.', ['O que eu acho?', '#Pensou alto por vinte minutos e chegou lá sozinh{o|a}.', 'Obrigad{o|a}. Você ajudou muito.']] };
Z.CNO = [['Eu falei, não falei?', { r: ['Falou. Vai falar isso até quando?', 'Falou. E eu contei pra todo mundo que a ideia foi minha.'], b: 4, h: 2 }], ['A decisão foi sua.', { r: ['Foi. Mas a voz na minha cabeça era a sua.', 'Eu sei. Eu só queria dividir a culpa.'], b: 5, h: 2 }], ['E você está bem com isso?', { r: ['Estou. Hoje eu estou.', 'Estou. Se desse errado, eu ia dizer que a ideia foi sua.'], b: 7, h: 3 }]];

// ======================================================================
// PERGUNTA DE CRIANÇA — q · v verdade · i invenção · dep: anos depois, se você inventou
// ======================================================================
Z.KQ = [
  { q: 'De onde vem o trovão?', v: 'É o ar esquentando de repente.', i: 'É o céu arrastando móvel.', rv: ['Que chato.', 'E quem esquenta?'], ri: ['De madrugada? Que falta de educação.'], dep: ['Falei na aula de física que trovão é o céu arrastando móvel. Na frente da turma. Com segurança.'] },
  { q: 'Para onde vai o sol de noite?', v: 'Ele fica. A gente é que gira.', i: 'Pra casa dele, em Goiás.', rv: ['Eu não estou girando. Olha. Parad{o|a}.'], ri: ['Ele tem geladeira?'], dep: ['Eu fui a Goiás. Não vou dizer o que eu procurei.', 'Até os doze anos eu achei que o sol dormia em Goiás. Eu defendi isso numa briga.'] },
  { q: 'A gente vai morrer?', v: 'Vai. Mas daqui a muito, muito tempo.', i: 'Só quem não come legume.', rv: [['Muito quanto? Até sexta?', '#Você disse que mais.', 'Ah, tá.'], 'Todo mundo? Até o homem da pamonha?'], ri: [['#Comeu quatro cenouras em silêncio.', 'E agora?']], dep: ['Eu ainda como cenoura com medo. Eu tenho $pa anos. Obrigad{o|a}, hein.'] },
  { q: 'Por que você tem que trabalhar?', v: 'Pra pagar a casa e o macarrão.', i: 'Eu sou agente secret[o|a].', rv: ['E se a gente comer só pão?'], ri: [['Eu sabia.', '#Contou para a escola inteira. A professora te olhou diferente na reunião.']], dep: ['Eu disse pra uma pessoa, num encontro, que cresci numa casa de agente secret[o|a]. Saiu sem querer. Eu acreditei até os onze.'] },
  { q: 'Como que os bebês nascem?', v: 'Crescem na barriga de alguém, e saem.', i: 'Vem no aplicativo, com frete.', rv: ['Saem por ONDE?'], ri: ['E dá pra trocar o irmão?', 'E eu custei quanto?'], dep: ['Perguntei no hospital onde a gente retirava o pedido. Eu estava nervos{o|a}. Saiu.', 'Na aula de ciências eu levantei a mão e falei do frete. Eu fui embora mais cedo nesse dia.'] },
  { q: 'O que acontece se eu engolir semente de melancia?', v: 'Nada. Sai no outro dia.', i: 'Nasce uma melancieira na sua barriga.', rv: ['Sai inteira?'], ri: [['#Passou a tarde deitad{o|a}, com a mão na barriga, falando baixinho com alguém.', 'Ela já é grande?']], dep: ['Eu fiz um ultrassom por outra coisa e perguntei da melancia. O médico anotou no meu prontuário. Está lá até hoje.'] },
  { q: 'Os bichos sabem que são bichos?', v: 'Ninguém sabe direito.', i: 'Só o gato. E ele não conta.', rv: ['Nem você? Você é adult[o|a].'], ri: [['Eu sabia que aquele gato sabia.', '#Interrogou o gato do vizinho por uma hora. O gato não contou.']], dep: ['Defendi num trabalho que o gato sabe que é gato e não conta. Tirei sete. A professora tem gato.'] }
];
Z.KQN = ['Não sei. Vamos procurar <juntos|juntas>?', ['Você não sabe?', '#Vocês procuraram num livro. A resposta estava na página que faltava. Inventaram <juntos|juntas>.'], ['Então ninguém sabe. Legal.']];
Z.KQO = [['Desculpa. Você era tão pequen{o|a}.', { r: ['Não pede desculpa. Eu contei a mesma coisa pra uma criança ontem.', 'Era a melhor explicação. As outras têm número.'], b: 8, h: 4 }], ['Tecnicamente, ninguém provou o contrário.', { r: ['Você não mudou nada.', ['#{Ele|Ela} riu do jeito que ria aos seis anos.']], b: 8, h: 5 }], ['Eu falei isso?', { r: ['Falou. Com a mão no meu ombro. Muito séri[o|a].', 'Eu tenho uma lista. Essa é a número quatro.'], b: 5, h: 3 }]];

// ======================================================================
// SONHO DE CRIANÇA — o que você queria ser, o que ela queria ser
// ======================================================================
Z.DREAM = ['astronauta', 'dinossauro', 'don[o|a] de uma fábrica de sorvete', 'o vento', 'bombeir[o|a] de gatos', 'motorista de trem-fantasma', 'cientista que explode coisa', 'jogador[|a] de futebol e padeir[o|a]'];
Z.DREAMK = ['astronauta', 'um cachorro grande', 'dentista de tubarão', 'influencer de pedra', 'professor de recreio', 'caixa de supermercado, por causa do bip', 'cantor{|a} e juiz{|a}', 'invisível'];
Z.QCQ = ['O que você quer ser quando crescer?', 'Quando você for grande, vai ser o quê?'];
Z.QCR = { _: ['Então vai ser. Alguém tem que ser.', 'Boa escolha. Tem férias?', 'Pode ser. Mas come o feijão primeiro.'], S: ['Tá bom.', 'Hm. Dá pra viver?'], M: ['Eu vou estar na plateia! Que plateia? Alguma.'], P: ['Paga bem? Então leva a gente junto.'], R: ['Então precisa estudar o quê? Vamos fazer uma lista.'], A: ['É perigoso? Tem capacete?'], avo: ['Quando você for, me leva pra ver.'] };
Z.QCD = [['Lembra que você ia ser $son?', 'Virou $jobv. Ainda dá tempo. Eu não falei nada.'], ['Eu achei um desenho seu, de criança. Você de $son.', 'Pus na geladeira. Do lado da conta.']]; // adulto, anos depois
Z.QCD0 = [['Eu achei um desenho seu, de criança. Você de $son.', 'Pus na geladeira. Do lado da conta.']];
Z.QCO = [['Eu ainda quero.', { r: ['Eu sei. Dá pra ver na segunda-feira.', 'Então começa por uma quarta. Quarta ninguém está olhando.'], b: 7, h: 4 }], ['Eu era criança.', { r: ['Era. E tinha ideias melhores.', 'E já sabia o que queria. Depois a gente é que ensina a ter dúvida.'], b: 5, h: 2 }], ['Guarda esse desenho pra mim.', { r: ['Guardo. Tenho uma caixa. A caixa tem o seu nome e um dente.'], b: 8, h: 4 }]];
Z.QKD = [['Você me perguntou uma vez o que eu queria ser. Eu disse “$son”.', 'Virei $pjob. Está perto, se você olhar de longe.'], ['Contei no trabalho que eu queria ser $son.', 'Três pessoas disseram “ainda dá”. Eu tenho $pa anos.']];
Z.QKO = [['Eu ainda aposto em você.', { r: [['Para.', '#Virou o rosto. Voltou com o nariz vermelho.'], 'Você sempre apostou errado. Mas sempre em mim.'], b: 9, h: 4 }], ['E você está feliz?', { r: ['Estou. Só às vezes eu olho pro lado e penso no outro.', 'Mais do que eu achava que ia estar. Menos do que eu disse no jantar.'], b: 8, h: 3 }], ['Eu lembro. Você estava sem um dente.', { r: ['Você lembra do dente?', 'Dois dentes. Eu tinha muito orgulho dos dois buracos.'], b: 9, h: 4 }]];

// ======================================================================
// AMOR ATRASADO, FAVOR DEVOLVIDO, EMPRÉSTIMO, A PROMESSA DELA
// ======================================================================
Z.AMD = [['Aquele dia você me falou uma coisa.', '#Mexeu no relógio. Tirou o relógio. Pôs o relógio.', 'Eu também.'], ['Eu fiquei devendo uma resposta. Faz $n anos.', 'É “também”. A resposta é “também”.']];
Z.AMO = [['(Não dizer nada. Ficar.)', { r: [['#Ninguém falou mais. A televisão falou por vocês <dois|duas>.', '#Foi a melhor conversa do ano.']], b: 16, h: 10, m: '%N disse “eu também”' }], ['Demorou, hein?', { r: ['Eu queria falar direito.', ['Eu precisava de uma frase boa. Não achei. Foi essa.']], b: 14, h: 8, m: '%N disse “eu também”' }], ['Fala de novo?', { r: [['Não abusa.', '#Já na porta, de costas:', 'Também.']], b: 15, h: 9, m: '%N disse “eu também”' }]];
Z.FV = {
  cv: [['Você olhou o meu currículo naquele ano. Eu fui chamad{o|a}.', 'Tirar “proatividade” foi a melhor coisa que alguém já fez por mim.']],
  md: [['Você foi comigo naquele médico.', 'O caroço não era nada. Mas podia ser, e você estava na cadeira do lado.'], 'Aquele dia no médico você errou o caminho duas vezes e fingiu que era passeio. Eu nunca agradeci.'],
  dm: [['Teve uma noite em que você dormiu aqui, quando a casa ficou grande.', 'Eu dormi pela primeira vez em um mês. Você ronca. Foi ótimo.']],
  qt: [['Quando eu tinha uns $ida anos, você sentou do meu lado e não falou nada.', 'Todo mundo falava. Você não. Foi por isso que eu contei.']],
  vd: [['Você me contou a verdade quando estava sem dinheiro.', 'Naquele ano eu também comecei a contar as minhas. Só pra você saber que serviu.']],
  tr: [['Você me ajudou quando eu estava sem trabalho.', 'Agora sou eu que olho currículo de sobrinho dos outros. Uso as suas frases.']]
};
Z.FVO = [['Você faria o mesmo.', { r: ['Eu faria. Eu fico contente que você saiba.', 'Faria. Com menos jeito, mas faria.'], b: 8, h: 5 }], ['Eu nem lembrava.', { r: ['Eu sei. É por isso que eu estou lembrando por <nós dois|nós duas>.', 'Quem faz esquece. Quem recebe emoldura.'], b: 7, h: 5 }], ['Então me paga um café.', { r: [['#Pagou. Com bolo. E um guardanapo escrito “recibo”.'], 'Um só? Eu tinha juntado pra dois.'], b: 8, h: 6 }]];
Z.EPQ = [['Você me empresta $val? Eu pago em março.', '#Não disse de que ano.'], 'Eu detesto pedir. Mas você teria $val? É até março.'];
Z.EPR = { s: ['Obrigad{o|a}. Março. Pode me cobrar.', ['Você me salvou.', '#Contou as notas virad{o|a} para a parede, por educação.']], n: ['Tudo bem. Eu tinha que perguntar.', 'Sem problema. Esquece que eu falei. Esqueceu?'], j: ['Isso é um sermão ou um empréstimo?', 'Eu pedi dinheiro. Conselho eu tenho até vencido.'] };
Z.EPB = [['Toma. $Val.', 'Eu sei que faz tempo. Os juros são este pão de queijo.'], ['Março chegou.', '#Pôs $val na sua mão e fechou os seus dedos, um por um.']]; // devolve
Z.EPM = [['Sobre aquele dinheiro…', 'Eu não falei de que março.'], 'Eu vi você olhando o meu tênis novo. É antigo. É novo pra mim. A gente conversa em março.']; // enrola
Z.EPO = [['Esquece. Era presente.', { r: ['Eu não vou esquecer. Mas obrigad{o|a}.', ['Sério?', '#Uma semana depois apareceu com um queijo inteiro, daqueles de rodar.']], b: 12, h: 4, k: 2 }], ['Eu preciso do dinheiro.', { v: 0.6, r: [['Tá. Justo.', '#Pagou mais da metade. Em notas de dois.']], b: -3 }], ['Março. Do ano que vem.', { r: ['Você é uma pessoa boa. E de memória ruim, espero.'], b: 4, fica: 1 }]];
Z.PXD = { ok: [['Fui, viu? No médico. Você me fez prometer.', 'Era pressão. Agora eu tomo um comprimido com a cara de uma ovelha.'], ['Fui no médico. Está aqui o papel.', '#Desdobrou como quem mostra boletim.']], nao: [['Sobre o médico…', 'Eu marquei. Eu fui até a porta. Estava fechada. Era domingo. Eu escolhi domingo.'], 'Antes que você pergunte: ainda não fui. Agora pode perguntar da novela.'] };

// ======================================================================
// VOCÊ SUMIU DO ASSUNTO: ela soube por outra pessoa
// ======================================================================
Z.SOUBE = {
  ej: 'de emprego novo', po: 'da promoção', dm: 'do emprego', cs: 'do casamento', nv: 'do noivado', nm: 'de $par', fm: 'de você e $ex', fl: 'd$abebe', gv: 'do bebê', dc: 'da doença', cr: '$dacoisa', md: 'da mudança', ap: 'da aposentadoria', dv: 'das dívidas'
};
Z.SOUBEQ = [['Eu fiquei sabendo $disso.', 'Fiquei sabendo pela Neide. A Neide!'], ['Me contaram $disso.', 'Não foi você. Eu reparei que não foi você.'], ['Você não tem nada pra me contar?', '#Pausa.', 'Eu já sei $disso. Mas queria ouvir.'], ['Uma pessoa me parou no mercado para falar $disso.', 'Eu fiz cara de quem já sabia. Eu não sabia.'], ['Eu ia esperar você me contar $disso.', 'Esperei. Agora eu estou perguntando.']];
Z.SOUBEO = [['Eu ia te contar hoje.', { r: ['Ia. No capítulo final.', 'Hoje. Que coincidência boa, o hoje.', 'Tá. Vou fingir que você contou primeiro. Conta.'], b: 4 }], ['Quem falou?', { r: ['Eu tenho as minhas fontes. A fonte é a Neide.', 'Todo mundo. Até o moço do gás.', 'Ninguém. Você está com cara.'], b: 2, h: 1 }], ['E o que você achou?', { pool: 1, b: 5 }]];

// ======================================================================
// QUANDO A MEMÓRIA FALHA
// ======================================================================
Z.ALZ = [
  { q: ['Você é da farmácia?'], o: [['Sou. Vim ver se %S está bem.', { r: [['Que atencios[o|a].', 'Eu tenho [um filho|uma filha] da sua idade. É igualzinh[o|a]. Liga todo domingo.', '#Você combinou consigo que ia ligar no domingo.']], b: 6, h: 1 }], ['Sou eu, $eu.', { r: [['$Eu…', '#Procurou. Dava para ver {ele|ela} procurando, cômodo por cômodo.', 'Que nome bonito.'], ['Claro que é.', '#Não tinha certeza. Fez carinho na sua mão mesmo assim.']], b: 5, h: -1 }], ['(Segurar a mão {dele|dela}.)', { eu: 'Você segurou a mão {dele|dela}.', r: [['#Apertou de volta. Três apertos curtos, como fazia para atravessar a rua.', 'Está gelada. Você não trouxe casaco?']], b: 9, h: 4 }]] },
  { q: ['Eu preciso ir embora. A minha mãe está me esperando.'], o: [['Ela sabe que %S está aqui.', { r: [['Sabe? Então eu fico mais um pouco.', '#E ficou, de bolsa no colo, com tranquilidade.']], b: 8, h: 2 }], ['Como ela é?', { r: [['Brava. Cheira a sabão.', '#Contou da casa, do poço, de um cachorro chamado Major. Estava tudo lá, inteiro, com a luz acesa.']], b: 9, h: 3 }], ['A sua mãe já morreu, %V.', { r: [['Quando?', '#{Ele|Ela} chorou como quem acaba de saber. Dez minutos depois, perguntou de novo. Você disse que ela estava a caminho.']], b: 2, h: -4 }]] },
  { q: ['Você já almoçou? Você já almoçou? Você já almoçou?'], o: [['Já. Estava ótimo.', { r: ['Que bom. E você já almoçou?', ['Então está bom.', '#Pela quarta vez, sorriu aliviad{o|a}.']], b: 5, h: 1 }], ['Ainda não. Vamos?', { r: [['#{Ele|Ela} descascou uma laranja inteira numa tira só, sem olhar. A mão lembrava.', 'Toma. Você gosta.', '#Você gosta mesmo.']], b: 9, h: 4 }], ['(Pôr uma música antiga.)', { eu: 'Você pôs uma música antiga, baixinho.', r: [['#{Ele|Ela} não sabia o seu nome e sabia a letra inteira. As duas vozes. E a hora do violão.']], b: 10, h: 5 }]] },
  { q: [['Eu tenho uma coisa muito importante pra te falar.', '#Olhou para a janela.', 'O ipê floriu.']], o: [['Floriu mesmo. Olha lá.', { r: [['#Não havia ipê. Vocês ficaram olhando para ele até escurecer.']], b: 9, h: 3 }], ['Que ipê, %V?', { r: [['O da frente. Eu plantei quando você nasceu.', '#Isso era verdade. Foi em outra casa.']], b: 7, h: 3 }], ['Você lembra de mim?', { r: [['Do nome, não.', 'Mas eu fico contente quando você entra. Então deve ser coisa boa.']], b: 10, h: 4 }]] },
  { q: [['[O meu menino|A minha menina] falou cedo, sabia?', 'A primeira palavra foi “$pal”.']], pal: 1, o: [['Foi mesmo?', { r: [['Foi. Eu estava lá.', '#Contou o dia inteiro: a cor da cortina, o cheiro do feijão. Só não sabia que era você.']], b: 10, h: 4 }], ['Sou eu, %V. Fui eu que falei.', { r: [['#Olhou muito para você. Um tempo comprido.', 'Então fala de novo.', '#Você falou. {Ele|Ela} bateu palma.']], b: 12, h: 6 }], ['E como [ele|ela] é hoje?', { r: ['Deve estar grande. Vem me ver. Traz bolacha. Você conhece?'], b: 8, h: 2 }]] }
];

// ======================================================================
// BEBÊ (menos de 3 anos)
// ======================================================================
Z.BEBE = { a: ['#%N te olha como um fiscal.', '#%N está mastigando a própria mão, com método.', 'Abu.', 'Gá.', '#%N ri para um ponto atrás de você. Você vira. Não tem nada.', 'Dá.', '#%N acabou de descobrir que tem pés.'],
  o: [['Vamos conversar sério sobre as três da manhã.', { r: [['#Ouviu com atenção. Espirrou.'], 'Bu.', ['#Concordou com tudo e, às três, mudou de ideia.']], b: 5, h: 2 }], ['Cadê? Achou!', { r: [['#Você sumiu atrás da fralda. Você voltou. Foi o maior susto do século, onze vezes seguidas.'], 'Gaaaá!'], b: 7, h: 4 }], ['Quer saber como foi o meu dia?', { r: [['#Foi {o melhor|a melhor} ouvinte da casa. Não deu conselho.'], ['Nã.', '#Respeitável.'], ['#Pegou o seu nariz e tentou guardar.']], b: 5, h: 4 }], ['Fala “$Vb”. Vai. “$Vb”.', { r: [['Papo.', '#Quase. Vamos contar como quase.'], ['Bola.', '#Não tinha bola.'], ['#Pensou muito. Fez cocô.']], b: 6, h: 3 }]] };

// ======================================================================
// PROSA FIADA — [você, ela] sem efeito, para ficar mais um pouco
// ======================================================================
Z.PROSA = [
  ['Esfriou, né?', 'Esfriou. Minha tia dizia que esfria quando alguém casa mal.'], ['Você viu o preço do tomate?', 'Vi. Estou namorando um, mas sem compromisso.'], ['Que dia é hoje?', 'Quinta com cara de terça.'],
  ['Aquela lâmpada está piscando.', 'Está. Eu já me acostumei. Parece que ela concorda com a gente.'], ['Você sabe assobiar?', ['#Assobiou. Um cachorro respondeu de outra rua.']], ['Eu acho que vi um rato.', 'Se tinha bigode, era o síndico.'],
  ['Você prefere o pão bem queimado?', 'Prefiro com testemunha.'], ['Quantos anos tem essa almofada?', 'Mais do que você. E reclama menos.'], ['Você acredita em horóscopo?', 'Não. Mas o meu disse que eu ia dizer isso.'],
  ['E o vizinho?', 'Comprou uma corneta. Não toca. Só avisa que tem.'], ['Que barulho é esse?', 'É a geladeira. Ela canta quando acha que não tem ninguém.'], ['Você trocou o sabonete?', ['Troquei.', 'Obrigad{o|a} por reparar. Ninguém repara no sabonete.']],
  ['Eu vi uma nuvem com formato de pato.', 'E era pato?'], ['Esse café está forte.', 'Está. Ele me perguntou as horas.'], ['Você está rindo de quê?', 'De uma coisa antiga. Deixa eu terminar.'],
  ['A gente devia aprender a fazer pão.', 'Devia. A gente também devia dormir cedo e ler contrato.'], ['Você ouviu isso?', 'Ouvi. Vamos fingir que não.'], ['Que horas você acordou?', 'Na segunda vez ou na que valeu?'],
  ['Meu sapato está fazendo barulho.', 'É a sua personalidade chegando antes.'], ['Você já comeu jaca?', 'Já. Fiquei uma semana com a mão colada numa opinião.'], ['Essa planta é de verdade?', 'É. Mas não fala alto, que ela está tentando.'],
  ['Vou indo.', ['Vai. Leva um guarda-chuva.', '#Vocês ficaram mais meia hora em pé, na porta.']], ['Você lembra o que eu ia falar?', 'Lembro. Mas não vale a pena.'], ['Tem alguma coisa no seu dente.', ['Onde?', '#Você apontou. Era do outro lado. Não era nada.']],
  ['Eu esqueci uma palavra.', 'Qual?'], ['O elevador falou comigo.', 'O que ele disse? Se foi “subindo”, ele fala isso pra todo mundo.']
];
Z.PROSAK = [
  ['Quanto é dois mais dois?', 'De maçã ou de elefante?'], ['O que é isso no seu bolso?', 'É uma pedra. Ela se chama Roberto.'], ['Você tomou banho?', ['Tomei.', '#O cabelo estava seco. A convicção, não.']], ['Cadê o outro sapato?', 'Ele quis ficar.'],
  ['Que cara é essa?', 'É a minha. Eu só tenho essa.'], ['Vamos ver quem fica mais tempo quieto?', ['Vamos.', 'Ganhei!']], ['Você está triste?', 'Não. Eu só estou olhando pra baixo porque tem uma formiga.'], ['O que você está desenhando?', 'Você. Você está com seis dedos porque é legal.'],
  ['Quem é o seu melhor amigo?', 'Hoje?'], ['Qual é o seu bicho preferido?', 'O que morreu no asteroide.']
];
Z.PROSAJ = [
  ['O que você está vendo aí?', 'Um cara limpando um tapete. Não, sério. É muito bom.'], ['Isso é gíria nova?', 'Era. Você acabou de matar.'], ['Quer uma carona?', 'Quero. Mas me deixa uma quadra antes.'], ['Você comeu?', ['Comi.', '#Um saco inteiro de queijo ralado. Puro.']],
  ['Dormiu bem?', 'Que horas são? Então não.'], ['Tudo bem aí dentro?', ['#A porta do quarto respondeu com um grunhido educado.']], ['Que estilo é esse?', 'É de propósito.']
];
Z.PROSAZ = [['oi, tá acordad{o|a}?', 'Agora estou.'], ['Olha essa foto.', ['Que foto? Abriu um boleto.']], ['Você viu a minha mensagem?', 'Vi. Respondi na cabeça. Achei que tinha ido.'], ['Me manda a receita.', 'É no olho. Põe até ficar bom.'], ['Está chovendo aí?', 'Está. E aí?']];
Z.PROSAP = [['Quem é aquele ali?', 'É o que sabe de tudo. Não sabe de nada, mas conta bem.'], ['Você mudou o cabelo.', 'Faz três meses. Mas obrigad{o|a}.'], ['O que tem no pote?', ['Bolo. Furaram em quatro lugares pra ver se tinha lima.', 'Tinha ameixa.']], ['Que horas são?', 'Aqui não vale. Mas são onze e vinte.']];
Z.PROSAF = ['Vocês já falaram de tudo, inclusive do tomate. O resto fica para outro dia.', 'O assunto acabou, e ninguém quis levantar primeiro.', 'Acabou o café. Acabou a prosa. Foi nessa ordem.'];
Z.CHEGA = ['A conversa que importava deste ano já aconteceu. Agora é só para ficar perto.', 'Vocês já se disseram o que tinham para dizer este ano. Sobra o tempo, o tomate e o vizinho.'];

// ======================================================================
// QUEM JÁ FOI
// ======================================================================
Z.MORTO = [ // o que você escreve
  'Oi. Eu sei. Mas oi.', 'Hoje fez um dia bom. Achei que você ia gostar de saber.', 'Fiz a sua receita. Ficou quase.', 'Passei na sua rua. Trocaram o portão.', 'Ri de uma coisa e virei para te contar.', 'Sonhei com você. Você estava com pressa, como sempre.', 'Aqui está tudo bem. A maior parte.', 'Ninguém mais me chama daquele jeito.', 'Achei um bilhete seu dentro de um livro. Era uma lista de compras. Guardei.', 'Desculpa a demora. Foi um ano comprido.'
];
Z.MORTOP = ['Eu devia ter te levado. Você sabe do que eu estou falando.', 'Fiquei devendo. Vou ficar devendo.']; // havia promessa
Z.TRACO = ['Um traço só. A mensagem saiu e não chegou.', 'Um traço cinza. Você ficou olhando até a tela apagar.', 'Enviada. Um traço só, como as outras.'];
Z.OUTRO = [ // o número ganhou outro dono: três cartas, uma por ano
  ['Oi. Desculpa. Este número é meu agora, faz uns meses.', 'Eu recebi as suas mensagens. Eu devia ter avisado na primeira.', 'Aí eu li a segunda e não consegui.'],
  ['Oi, sou eu, a do número. Me chamo $dono.', 'Eu não quero atrapalhar. É que você falou tanto de %N que hoje eu passei por uma pessoa na rua e pensei: será que era assim?', 'Como era a risada {dele|dela}?'],
  ['Vou me mudar e a operadora ofereceu um número novo. Eu disse que não.', 'Pode continuar escrevendo. Eu não respondo mais, se você preferir. Eu só guardo.', 'Alguém tem que guardar, né?']
];
Z.OUTROO = [
  [['Tudo bem. Desculpa o incômodo.', 'Não incomoda. Foi a coisa mais bonita que chegou neste telefone. O resto é cobrança.'], ['Você leu tudo?', 'Li. Chorei no ônibus. Uma senhora me deu um lenço. Contei a história, ela chorou também.']],
  [['Era alta demais. Dava vergonha no cinema.', 'Que bom. Eu imaginei alta.'], ['Eu já estou esquecendo.', 'Então escreve. Enquanto você lembrar, escreve. Eu guardo a cópia.']],
  [['Obrigad[o|a], $dono.', 'Obrigada eu. Eu nunca tinha perdido ninguém, até perder %N.'], ['Então até o ano que vem.', 'Até. Escreve do tempo. Eu gosto quando você escreve do tempo.']]
];
Z.VACUO = ['#Visualizou às 23h04.', '#Dois traços azuis. Só isso. Dois traços azuis.', '#Digitando… Digitando… Saiu.', '#Visualizou, trocou a foto do perfil e não respondeu.'];
Z.FIG = [['🦆', 'pato de óculos escuros'], ['🐸', 'sapo tomando chá, sem julgar'], ['🥔', 'batata com pernas, dançando'], ['🐐', 'cabra olhando fixo'], ['🧓', 'senhor de sunga dando joia'], ['🦝', 'guaxinim aplaudindo'], ['🐟', 'peixe de gravata'], ['🧀', 'queijo dizendo “força”']];
Z.EMO = { mae: ['❤️', '🥰', '🙏', '😘'], avo: ['🌹', '🙏', '🌻', '🌹🌹'], jov: ['😭', '💀', '🫠', '🔥'], _: ['😅', '👍', '🙂', '😂'] };
})();
