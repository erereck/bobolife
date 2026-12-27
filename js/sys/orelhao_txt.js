/* BoboLife — O orelhão da esquina (or_), 1 de 3: os textos. ANTES de orelhao.js.
   Marcas: {o|a} quem joga · <o|a> a pessoa ou o bicho da pergunta · [o|a] quem chama para o jantar · %X variável (veja OR.T em orelhao.js).
   Pergunta: p o que a criança pergunta · a respostas: { r, z: { desfecho: o que aconteceu } } · v { desfecho: [a verdade, a reação da criança] }
   · o outra coisa: [o que você diz, a reação, a linha nova do diário, o objeto, o desenho, o que o objeto conta]. Em "nao" e "compra", v e a cena do meio da vida (c) moram na resposta. */
'use strict';
(function () {
const B = window.B; if (!B || !B.sys) return;
const X = B.sys.orelhaoTxt = {};

// ===== O TELEFONE TOCA
X.NOME = { orelha: 'O orelhão da esquina', cabine: 'A cabine da esquina', ouro: 'O telefone dourado', parede: 'O telefone do corredor' };
X.OBJ = { orelha: 'o orelhão da esquina', cabine: 'o telefone da cabine', ouro: 'o telefone dourado' };
X.TOCA = {
  orelha: ['O orelhão da esquina não funciona desde antes de você nascer. Tem um ninho no lugar da campainha. Ele tocou quando você passou.', 'Todo mundo da rua sabe que aquele orelhão está sem fio. Você se abaixou e olhou: está mesmo. Ele continuou tocando.', 'Você vinha da padaria com o pão embaixo do braço. O orelhão que ninguém usa tocou. Você olhou em volta para ver com quem era. Não tinha mais ninguém na rua.'],
  cabine: ['A cabine da esquina guarda duas bicicletas e uma escada. O telefone lá de dentro tocou quando você passou.', 'Todo mundo da rua usa a cabine da esquina para esperar a chuva passar. Ninguém nunca ouviu aquele telefone. Hoje ele tocou, e não estava chovendo.'],
  ouro: ['No corredor do palácio tem um telefone dourado que ninguém tira do gancho, por protocolo. Ele tocou. O mordomo olhou para o teto com muita atenção.']
};
X.TOCA2 = 'Tocou de novo. No mesmo lugar, na mesma hora, e desta vez parecia ofendido.';
X.DEIXA = ['Você apertou o passo. O telefone tocou onze vezes, contadas. Parou quando você virou a esquina.', 'Tocou até de noite. Um vizinho foi lá, tirou do gancho, ouviu e disse: “não é para mim”.'];
X.NUNCA = 'Arrancaram o orelhão da esquina. O homem do caminhão contou que ele tocou durante a viagem inteira.';

// alô: [o que a criança diz, o que a voz responde, como isso volta]
X.ALO = [
  ['“Alô?”', 'Chiado. Alguém respirou fundo. “Nossa. Que fina que era a minha voz.”', '“Alô?”, disse uma criança, de boca cheia. A voz era fina. Era a sua.'],
  ['“Quem é?”', '“Sou eu.” “Eu quem?” “Você. Só que com hora marcada no médico.”', '“Quem é?”, perguntou uma criança, mastigando. “Sou eu”, você disse. “Eu quem?” Dessa parte você lembrava.'],
  ['“É engano.”', '“É nada. Foi a primeira vez na vida que eu disquei certo.”', '“É engano”, disse uma criança, e continuou na linha. Você também não teria desligado. Você não desligou.']
];
// a prova: [em criança, na volta]
X.PROVA = [
  ['“Tem uma bala no seu bolso, grudada no forro. Pode comer. Eu já comi.”', '“Tem uma bala no seu bolso, grudada no forro”, você disse. “Pode comer. Eu já comi.” Faz %n anos, e você ainda sente o gosto do fiapo.'],
  ['“Tira o dedo do buraco da ficha. Não tem nada aí. Eu já procurei.”', '“Tira o dedo do buraco da ficha”, você disse. “Não tem nada aí.” O barulhinho parou na hora.'],
  ['“Eu sei o que tem embaixo do seu colchão. Fica {tranquilo|tranquila}. Não contei para ninguém até hoje.”', '“Eu sei o que tem embaixo do seu colchão”, você disse. A criança parou de mastigar.'],
  ['“Você vai dizer ‘mentira’ agora.” “Mentira”, você disse. “Viu?”', '“Você vai dizer ‘mentira’ agora”, você disse. “Mentira”, disse a criança. {Os dois|As duas} riram na mesma hora, com a mesma risada.'],
  ['“O seu tênis está desamarrado.” Você olhou. Estava. “Não precisa amarrar agora. Você só cai dele na quinta.”', '“O seu tênis está desamarrado”, você disse. Silêncio de quem olha para baixo. “Como é que você sabe?” Você olhou para o seu. Também estava.']
];
X.FICHAS = ['“Eu tenho três fichas. Três perguntas. Já sei quais são, mas você tem que perguntar.”', 'Caiu uma ficha. Ainda tem duas.', 'Caiu outra. É a última pergunta.'];

// ===== AS PERGUNTAS
X.Q = {
fama: { i: '⭐', p: 'Eu fico {famoso|famosa}?', a: [
  { r: '“Vão gritar o seu nome na rua. Muito.”', z: { sim: 'Gritaram. Teve um ano em que você saía pela garagem do vizinho para comprar pão.', nao: 'Gritou %M, da porta, toda tarde, até você ter uns catorze anos. Ninguém nunca gritou melhor.', '*': 'Gritaram. Era quase sempre para avisar que o portão ficou aberto.' } },
  { r: '“Tem um lugar com a sua foto na parede.”', z: { sim: 'São vários. O que você prefere é uma pastelaria: a sua foto fica entre o alvará e o preço do caldo de cana.', '*': 'Tem. É a portaria de um prédio. Embaixo da foto está escrito “pode subir”.' } },
  { r: '“Semana passada me pediram para assinar o nome.”', z: { sim: 'Pediram. Disseram que era para a mãe. Você assinou, e aí disseram que era para a avó.', '*': 'Foi o entregador. A caixa nem era sua, era do vizinho.' } },
  { r: '“Tem gente que sabe a que horas eu acordo e o que eu como.”', z: { sim: 'Umas quatro mil pessoas. Uma delas fez uma tabela.', '*': 'É a moça da padaria. Ela separa o seu antes de você entrar.' } }],
  v: { sim: ['“Fica. Enjoa numa terça-feira.”', '“Eu sabia!” Um pulo, um barulho de orelhão balançando. “Numa terça?”'], '*': ['“Não. Mas na padaria sabem o meu nome.”', '“Sabem até o pão?” “Até o pão.” “Ah”, disse a criança. “Então tá bom.”'] },
  o: ['“Treina a assinatura.”', '“Com ou sem o nome do meio?”, perguntou a criança, com muita seriedade.', 'A voz mandou treinar a assinatura. Você assinou o próprio nome 212 vezes em papel de pão.', 'O papel de pão assinado', 'orp', '212 assinaturas suas, de criança. A última é igual à de hoje.'] },

par: { i: '💍', p: 'Quem é que casa comigo?', a: [
  { r: '“Neste minuto, essa pessoa está com o joelho ralado.”', z: { sim: 'No joelho de %N tem uma cicatriz pequena. Um dia você perguntou de quando era. <Ele|Ela> fez a conta: era daquela semana.', viu: '%N tinha uma cicatriz no joelho. Era daquela semana. Você fez a conta e guardou para você. Depois não tinha mais para quem contar.', sep: 'O joelho era de %N. Da queda <ele|ela> não lembrava. Da separação, cada um lembra uma coisa.', cedo: 'Você fez a conta. Naquele dia %N nem tinha nascido. Ou a voz errou, ou estava falando de outra pessoa. Você nunca tocou no assunto em casa.', nao: 'Ninguém casou com você. Aí você lembrou: naquele dia, no telefone, quem estava de joelho ralado era você.' } },
  { r: '“É alguém que ronca.”', z: { sim: 'O primeiro ronco faz %n anos. Você aprendeu a dormir no intervalo.', viu: '%N roncava. Faz %n anos que a casa é silenciosa, e você nunca mais dormiu direito.', sep: '%N roncava. Foi citado na separação, pelas duas partes.', nao: 'Quem ronca é você. O vizinho confirmou por escrito.' } },
  { r: '“Quem, ou quantas vezes?”', z: { sem: 'Uma. Durou o que durou. A voz só queria ouvir você ficar sem ar.', nao: 'Nenhuma. A voz riu antes de você responder, e você achou que era defeito da linha.', um: 'Uma. Com %N. A voz só queria ouvir você ficar sem ar.', '*': 'Foram %v. A voz não estava brincando. Você passou a vida achando que estava.' } },
  { r: '“Você já ouviu esse nome hoje, na chamada.”', z: { nao: 'Você passou o ano prestando atenção na chamada. Decorou trinta e um nomes. Ninguém casou com você, e a professora elogiou.', sep: '%N. Na sua turma tinha outra pessoa com esse nome. Olhando daqui, talvez fosse a certa.', '*': '%N. Na sua turma tinha alguém com esse nome. Você ficou de olho na pessoa errada até a oitava série.' } }],
  v: { sim: ['“%N. Esquece a luz do banheiro acesa.”', '“Não conheço.” “Ainda não.”'], viu: ['“%N. Quando conhecer, convida logo para dançar.”', '“Por que logo?” Você disse que era por causa da ficha.'], sep: ['“%N. Não dá certo, mas vai.”', '“Se não dá certo, eu vou por quê?” “Pelos primeiros anos.”'], nao: ['“Ninguém. E sobra armário.”', '“Então você conversa com quem?” “Hoje, com você.”'] },
  o: ['“Alguém vai pedir a sua borracha. Empresta.”', '“Mas eu só tenho uma.” “Empresta essa.”', 'A voz mandou emprestar a borracha. Você emprestou para a turma inteira. Voltou só a metade, com uma mordida que não era sua.', 'Meia borracha', 'orb', 'Metade de uma borracha, com uma mordida de criança. Você nunca descobriu de quem é o dente.'] },

pet: { i: '🐾', p: '<O|A> %B ainda está aí?', a: [
  { r: '“…Passa a mão <nele|nela> por mim. Eu espero.”', z: { foi: '%B morreu em %d. Você esperou na linha, como tinham esperado por você. Dava para ouvir %s.', '*': '%B está aqui, com %k anos, e não gostou de ser acordad<o|a>. Ouviu a sua voz de criança pelo fone e foi embora.' } },
  { r: '“Está dormindo no lugar preferido <dele|dela>.”', z: { foi: 'Embaixo de uma árvore, desde %d. Você escolheu o lugar por causa da sombra.', '*': 'Está mesmo. É em cima do seu casaco, há %k anos.' } },
  { r: '“Está aí com você?” “Está.” “Então está tudo certo.”', z: { foi: 'Ficou com você até %d. Você guardou a coleira numa caixa e escreveu “fios” na tampa, para ninguém abrir.', '*': 'Estava lá e está aqui. %B vai a todas as ligações.' } }],
  v: { foi: ['“Não. Mas achou todos os dias ótimos.”', 'A criança ficou quieta. “<Ele|Ela> está olhando para mim.” “Então vai lá.”'], '*': ['“Está. E mais <novo|nova> do que eu.”', '“Eu sabia que <ele|ela> não ia embora”, disse a criança. Você também sempre soube.'] },
  o: ['“Hoje <ele|ela> pode dormir na sua cama.”', '“%K deixa?” “Diz que eu deixei.”', 'A voz disse que %B podia dormir na sua cama. Você avisou em casa que tinha autorização por telefone. Colou.', 'A manta de %B', 'orn', 'Já foi lavada quarenta vezes. Ainda tem pelo.'] },

bem: { i: '🙂', p: 'Você está bem?', a: [
  { r: '“…Ninguém me perguntou isso hoje.”', z: { '*': 'Era verdade. Hoje falaram com você da senha, da validade do cartão e do tempo. A criança foi a primeira que perguntou.' } },
  { r: '“Agora estou.”', z: { '*': 'Você passou %n anos achando que a voz tinha sarado de alguma coisa. Ela só tinha ouvido a sua.' } },
  { r: '“Estou em pé. O telefone é alto.”', z: { mal: 'Os seus joelhos participaram da ligação inteira. Dava para ouvir.', '*': 'Estava em pé, e bem. A voz não disse a segunda parte porque a criança não ia achar grande coisa.' } }],
  v: { preso: ['“Estou {preso|presa}.”', '“No trânsito?” Você olhou para o corredor. “É. No trânsito.”'], mal: ['“Mais ou menos. Tenho uma caixinha de remédio com os dias da semana.”', '“Que legal! Eu queria uma.” “Vai ganhar.”'], '*': ['“Estou. Só canso na escada.”', '“Eu também”, disse a criança, que nunca cansou numa escada, por educação.'] },
  o: ['“Estou. E você, já comeu?”', '“Ainda não.” “Então come por mim.”', 'A voz perguntou se você já tinha comido. Naquela noite você repetiu duas vezes e raspou o prato. Em casa ninguém entendeu.', 'O seu prato de criança', 'ord', 'O desenho do fundo sumiu de tanto você raspar. Era um barco, ou um pato.'] },

mae: { i: '🍲', p: '%K está aí do lado?', a: [
  { r: '“Está aí. Do seu lado.”', z: { foi: 'Do lado da criança, estava. Do seu, já fazia %n anos que não. A voz não tinha mentido em nenhuma palavra.', '*': '%Q está viva e tem %k anos. A voz podia ter dito. Achou que você não ia acreditar na idade.' } },
  { r: '“O que é que tem para o jantar?” “%F e ovo”, você disse. A voz repetiu, bem devagar: “E ovo.”', z: { foi: 'Você já comeu em lugar com toalha de pano. Nunca mais comeu aquele ovo, com a beirada queimada. A receita foi embora em %d.', '*': 'Você pediu esse ovo mês passado. [Ele|Ela] fez, com %k anos, e reclamou da sua frigideira.' } },
  { r: '“Não. Saiu um pouco.”', z: { foi: 'Foi em %d. “Saiu um pouco” foi o que você conseguiu dizer. A criança aceitou, porque naquela casa quem saía voltava.', '*': 'Tinha saído mesmo. Hidroginástica. Aos %k.' } }],
  v: { foi: ['“Não. Faz %n anos.”', '“Mas [ele|ela] está aqui. Quer falar com [ele|ela]?” Você gastou o resto da ficha procurando a resposta.'], '*': ['“Está em casa. Ainda corrige o jeito que eu seguro o garfo.”', '“Aqui também”, sussurrou a criança.'] },
  o: ['“Pede para [ele|ela] ensinar você a fazer o ovo.”', '“Eu não posso mexer no fogão.” “Por isso é que [ele|ela] tem que estar junto.”', 'A voz mandou aprender a fazer o ovo d%M. Você aprendeu, em cima de um banquinho, com a beirada queimada e tudo.', 'A receita do ovo', 'orp', 'Três linhas, com a letra d%M: “óleo, ovo, paciência”. A última palavra está sublinhada.'] },

amigo: { i: '🤝', p: 'Eu e <o|a> %A ainda somos %G?', a: [
  { r: '“<Ele|Ela> ainda deve uma figurinha para a gente.”', z: { sim: 'Deve até hoje. É o que segura a amizade: ninguém larga uma dívida dessas no meio.', par: 'Você casou com %A. A figurinha entrou no enxoval, e continua em aberto.', ex: 'Você casou com %A e descasou. A figurinha ficou fora do acordo. O advogado achou melhor nem tocar no assunto.', longe: 'Nunca pagou. Vocês não se falam faz tempo, e essa figurinha é a última coisa em aberto entre vocês.', foi: '%A morreu em %d, devendo. No velório você riu sozinh{o|a} num canto, e não deu para explicar.' } },
  { r: '“Liga para <ele|ela> um dia. Um dia em que não tiver motivo.”', z: { sim: 'Você ligou, sem motivo. Do outro lado também não tinha. Durou duas horas.', par: 'Você ligou, sem motivo. Do outro lado arrumaram um. Hoje %A é da sua casa.', ex: 'Você ligou sem motivo e acabou em casamento. Depois acabou o casamento. Do telefonema você não se arrepende.', longe: 'Você nunca ligou. Toda vez aparecia um motivo para deixar para o dia sem motivo.', foi: 'Você ligou. Foi em cima da hora, e foi sem motivo nenhum. Ainda bem.' } },
  { r: '“%U.”', z: { sim: 'Foi você. O caso era uma bicicleta. Você jurou dizer a verdade e disse quase toda.', par: 'Era para ser num casamento. Foi. %A só não ficou na fila das testemunhas: ficou do seu lado.', ex: 'Teve um casamento e teve uma separação. Das duas vezes vocês estavam lá, e as versões não batem.', longe: 'Foi <ele|ela>. Viu quem você era aos %y anos e nunca contou para ninguém. É a única testemunha, e vocês perderam o contato.', foi: 'Foi você. Hoje é a única pessoa que lembra da cara de %A aos %y anos.' } }],
  v: { par: ['“Mais ou menos. A gente casou.”', '“Com <ele|ela>?!” Um silêncio. “<Ele|Ela> sabe?”'], ex: ['“A gente casou. Depois descasou.”', '“Que trabalheira”, disse a criança.'], sim: ['“Somos. <Ele|Ela> reclama do joelho e eu reclamo <dele|dela>.”', '“<Ele|Ela> está ali me esperando com a bola.” “Deixa ganhar uma.” “Nunca.”'], longe: ['“Não. Ninguém brigou. A gente foi deixando para depois.”', '“Depois do quê?” Você não soube dizer.'], foi: ['“%A está aí?”', '“Está. Está rindo do meu cabelo.” “Fica mais um pouco com <ele|ela>.”'] },
  o: ['“Faz um telefone de lata com <ele|ela>.”', '“Funciona?” “Melhor que este.”', 'A voz mandou fazer um telefone de lata. Você e %A esticaram o barbante de uma casa à outra e passaram a noite dizendo “câmbio”.', 'O telefone de lata', 'orl', 'Duas latas e um barbante. Se você encosta a orelha, dá para jurar que alguém diz “câmbio”.'] },

trampo: { i: '🧰', p: 'Eu trabalho com quê?', a: [
  { r: '“Com uma coisa que você jurou que nunca ia fazer.”', z: { sim: '%J. Na redação daquele ano você tinha escrito que isso era profissão de quem não teve ideia. A professora guardou.', '*': 'Você jurou que nunca ia ficar sem fazer nada. Ficou. Fez isso muito bem.' } },
  { r: '“Se eu disser, você gasta as outras fichas com isso.”', z: { sim: '%J. Em festa era igual: bastava dizer, e a noite inteira virava pergunta de serviço. Você passou a responder “seguros”.', '*': 'Carteira assinada, nenhuma. Quando perguntavam, você dizia “um pouco de tudo”, e mudavam de assunto.' } },
  { r: '“Com gente. No fim é sempre com gente.”', z: { sim: '%J. Do serviço você já esqueceu quase tudo. Das pessoas, não. Você ainda sabe quem pegava o último café e não fazia outro.', '*': 'Você nunca teve patrão. Mesmo assim passou a vida ouvindo gente reclamar do deles.' } }],
  v: { sim: ['“%J.”', '“Tem certeza?” “Segunda-feira, nenhuma.”'], '*': ['“Com nada. E não sobra tempo.”', '“Pode?”, perguntou a criança, com uma esperança enorme.'] },
  o: ['“Escreve num papel o que você quer ser. Dobra e guarda.”', '“E se eu mudar de ideia?” “Não abre.”', 'A voz mandou escrever num papel o que você queria ser. Você escreveu, dobrou em oito e não mostrou para ninguém.', 'O papel dobrado em oito', 'orp', '%W'] },

casa: { i: '🏠', p: 'Onde é que você mora?', a: [
  { r: '“Num lugar em que eu ainda procuro o interruptor do lado errado.”', z: { preso: 'Aqui quem apaga a luz são eles. Mesmo assim, no escuro, a sua mão vai para o lado da porta.', '*': 'Toda noite a mão vai na parede e não acha. Ela procura a casa em que você tinha %y anos: ao lado da porta, na altura do ombro de uma criança.' } },
  { r: '“Perto.” “Perto de onde?” “A ficha é curta.”', z: { mesma: 'A poucas quadras daquela esquina. Você levou %n anos para andar isso.', '*': 'Em %C. Perto da farmácia, do mercado e do ponto de ônibus. Daquela esquina, não.' } },
  { r: '“Num lugar com menos degraus.”', z: { preso: 'Tem um beliche, e o seu é o de baixo. Você negociou.', '*': 'Nenhum degrau, com tapete antiderrapante. A criança imaginou uma casa na praia.' } }],
  v: { preso: ['“Num lugar com muita portaria.”', '“Tem piscina?” “Tem fila.”'], mesma: ['“Aqui mesmo. Eu não fui longe.”', '“Então vem na janela e me dá tchau!” Você foi. A rua estava vazia. Você deu tchau.'], '*': ['“Em %C.”', '“Onde fica isso?” “Fica depois.”'] },
  o: ['“Risca o seu nome embaixo da mesa da cozinha.”', '“Vão brigar comigo.” “Só quando virarem a mesa.”', 'A voz mandou riscar o seu nome embaixo da mesa da cozinha. Você riscou, com um prego, e jantou em cima do segredo.', 'Um pedaço da mesa', 'ort', 'Quando a mesa quebrou, você serrou só esta parte. Embaixo está o seu nome, com uma letra ao contrário.'] },

rico: { i: '💰', p: 'A gente é rico?', a: [
  { r: '“Hoje eu comprei o biscoito da marca cara.”', z: { sim: 'Você compra sem olhar o preço faz tempo. Naquele dia olhou, só para poder contar.', '*': 'Estava na promoção. A voz achou melhor não entrar nesse detalhe.' } },
  { r: '“Na rua, a gente não deve nada para ninguém.”', z: { sim: 'Nem na rua, nem no banco. Só devia um telefonema.', '*': 'Na rua, não. O banco fica numa avenida.' } },
  { r: '“Quanto você tem aí?” “Dois reais.” “Então daqui para a frente é só subida.”', z: { sim: 'Foi. Os dois reais estão num quadro, no escritório. A visita acha que é piada.', '*': 'Foi subida mesmo. Você chegou lá em cima sem fôlego e com uns cinco reais.' } }],
  v: { sim: ['“É. Tem uma geladeira só para bebida.”', '“Então por que você está ligando de orelhão?”'], '*': ['“Não. Mas a gente sempre pede sobremesa.”', '“Sempre?” “Sempre.” A criança pensou. “Então é rico.”'] },
  o: ['“Guarda uma moeda. Uma só. Não gasta nunca.”', '“Nem com figurinha?” “Nem com figurinha.”', 'A voz mandou guardar uma moeda e não gastar nunca. Você enrolou em fita isolante, para resistir.', 'A moeda enrolada em fita', 'moeda', 'Atravessou a vida sem comprar nada. É a única.'] },

// ===== O QUE EU NÃO DEVO FAZER: cada conselho tem a hora dele, no meio da vida
nao: { i: '🚫', p: 'O que eu não devo fazer de jeito nenhum?', a: [
  { r: '“Não entra no carro azul.” “Que carro azul?” “Você vai saber.”',
    c: { t: 'O carro é azul', q: 'Chove de lado. O carro que veio buscar você é azul. Azul mesmo, de brinquedo.', i: '🚙',
      o: [['Entrar', 'O motorista ouvia ópera baixinho e não disse uma palavra. Deixou você na porta e esperou você achar a chave. Você passou o mês inteiro esperando acontecer alguma coisa.', 4], ['Mandar embora', 'O seguinte era azul. O outro também. Era a frota nova. Você foi a pé, na chuva, obedecendo a um telefone.', -2]] },
    z: { de: 'Em %e você entrou. O carro era azul, o motorista era ótimo e não aconteceu nada. Foi a viagem mais assustadora da sua vida.', ob: 'Em %e você não entrou. Chegou em casa a pé, com a meia pesando um quilo. Até hoje não sabe do que escapou.', '*': 'O carro azul nunca veio. Por garantia, você recusou carona de toda cor.' },
    v: { de: ['“O carro azul era só uma carona. Tinha ópera.”', '“Eu não entro em carro de ninguém.” “Isso. Espera uns vinte anos.”'], ob: ['“Pode ser azul. Eu fui a pé e me arrependi da meia.”', '“Que meia?” “A de agora. Não, a de depois.”'], '*': ['“Pode ficar tranquil{o|a}. O carro azul não vem.”', '“Que pena”, disse a criança. Você também achou.'] } },
  { r: '“Não corta o cabelo de madrugada.” “Por quê?” “Você vai achar que está ficando bom.”',
    c: { t: 'Três da manhã', q: 'Três da manhã. Banheiro, tesoura da cozinha. No espelho, um cabelo que não está ajudando. A mão já subiu.', i: '✂️',
      o: [['Só um pouquinho', 'Ficou torto para a esquerda. Você corrigiu. Ficou torto para a direita. Às quatro e dez, você achou que estava ficando bom.', -2], ['Guardar a tesoura', 'Você guardou a tesoura e foi dormir. De manhã o cabelo estava ótimo. Nunca mais ficou daquele jeito.', 4]] },
    z: { de: 'Em %e você cortou. A foto do documento é daquela semana, e valeu por dez anos.', ob: 'Em %e você guardou a tesoura. De tudo o que já decidiu às três da manhã, só isso continua de pé.', '*': 'Você nunca cortou. Mas já levantou às três para conferir onde estava a tesoura.' },
    v: { de: ['“Corta. Fica horrível e rende história.”', '“Quanta história?” “Dez anos de documento.”'], '*': ['“Se pegar na tesoura, volta para a cama.”', '“Que tesoura?” “Isso. Continua assim.”'] } },
  { r: '“Não ri na hora do discurso.” “E se for engraçado?” “Vai ser.”',
    c: { t: 'A hora do discurso', q: 'Cerimônia séria, todo mundo de pé. O orador fala sobre a importância do silêncio. O microfone solta um barulho, e todo mundo sabe com o que parece.', i: '🎤',
      o: [['Rir', 'Começou no nariz. Desceu para o ombro. Pegou a fileira. O orador esperou, recomeçou por “portanto” e foi o primeiro a chorar de rir.', 7], ['Segurar', 'Você mordeu a bochecha, pensou em imposto e contou os ladrilhos. Segurou. A risada saiu quatro dias depois, na fila do pão, e foi difícil explicar.', 3]] },
    z: { de: 'Em %e você riu e levou o salão junto. O homenageado mandou um cartão. Dizia “até que enfim”.', ob: 'Em %e você segurou. A risada saiu quatro dias depois, na fila do pão, sem o discurso.', '*': 'Discurso você ouviu muitos. Engraçado, nenhum. Você ficou até o fim de todos, esperando.' },
    v: { de: ['“Pode rir. O homenageado gosta.”', '“Posso rir na escola?” “Baixo.”'], ob: ['“Ri. Segurar dói mais.”', '“Dói onde?” “Na fila do pão.”'], '*': ['“Se aparecer um discurso engraçado, me liga.”', '“Para que número?” Vocês pensaram nisso por meia ficha.'] } },
  { r: '“Não empresta a furadeira.” “Eu não tenho furadeira.” “Vai ter.”',
    c: { t: 'Tem uma furadeira aí?', q: 'Bateram na porta. Alguém da vizinhança, de chinelo, com cara de quem já comprou o quadro. “Me empresta a furadeira? Devolvo hoje.”', i: '🪛',
      o: [['Emprestar', '“Hoje” virou domingo, e domingo virou “quando precisar, é só pedir”. Às vezes, pela parede, você ouve a sua furadeira sendo feliz com outra pessoa.', 2], ['Dizer que proibiram você', '“Quem proibiu?” Você disse que era uma longa história. A pessoa entrou, tomou café, ouviu a história e foi embora sem furadeira. O quadro ficou no chão, encostado. Dizem que está na moda.', 4]] },
    z: { de: 'Em %e você emprestou. A furadeira nunca voltou. Todo Natal chega um panetone sem cartão.', ob: 'Em %e você não emprestou. Ela está com você até hoje. Foi usada quatro vezes.', '*': 'Ninguém nunca pediu a furadeira. Você comprou uma só por causa da ligação. Está na caixa.' },
    v: { de: ['“Empresta. Rende um panetone por ano.”', '“De chocolate?” “De fruta.” “Então não empresto.”'], ob: ['“Não empresta, mas oferece café.”', '“Eu não posso tomar café.” “Paciência. É para daqui a pouco.”'], '*': ['“Nem compra a furadeira.”', '“Eu ia comprar?”, perguntou a criança, já interessada.'] } },
  { r: '“Não joga fora a chave pequena.” “Que chave?” “A que não abre nada.”',
    c: { t: 'A chave pequena', q: 'Dia de arrumar a gaveta. No fundo, entre uma pilha vazia e o manual de um aparelho que já morreu, tem uma chave pequena. Você testou em tudo o que tem fechadura. Não abre nada.', i: '🗝️',
      o: [['Jogar fora', 'Ela fez um barulhinho no fundo do lixo. De noite você levantou duas vezes para olhar o saco. Na terceira, o caminhão já tinha passado.', -1], ['Guardar', 'Você guardou. A gaveta está um exemplo de organização, com uma exceção.', 3]] },
    z: { de: 'Em %e você jogou fora. Hoje, embaixo do telefone, tinha um cofrinho trancado. Você abriu com um grampo, em quarenta minutos, com plateia. Eram as três fichas.', ob: 'Você guardou a chave desde %e. Hoje, embaixo do telefone, tinha um cofrinho com uma fechadura bem pequena. Abriu. Eram as três fichas.', '*': 'A chave pequena nunca apareceu. Hoje, embaixo do telefone, o cofrinho já estava aberto. Alguém chegou antes e deixou três fichas.' },
    v: { ob: ['“Guarda a chave. Ela abre este telefone.”', '“E da outra vez, quem abriu?” Vocês ficaram um tempo em silêncio, cada {um|uma} na sua ponta.'], de: ['“Se jogar a chave fora, anda com um grampo.”', '“No cabelo?” “No bolso.”'], '*': ['“Se achar uma chave pequena, não é sua.”', '“É de quem?” “Também queria saber.”'] } },
  { r: '“Não come o último pedaço.” “De quê?” “Você vai saber. Vai ter gente olhando.”',
    c: { t: 'O último pedaço', q: 'Fim de festa. Na travessa sobrou um pedaço de empadão. Onze pessoas em volta, e todas dizem “pode pegar”. Ele está ali há quarenta minutos.', i: '🥧',
      o: [['Comer', 'Estava frio e era o melhor pedaço de todos. Ninguém disse nada. Passaram a chamar você de “{corajoso|corajosa}”, num tom que não é bem de elogio.', 5], ['Deixar lá', 'O pedaço atravessou a despedida, o cafezinho e a madrugada. De manhã tinha sumido. Existe uma investigação.', 2]] },
    z: { de: 'Em %e você comeu. Já faz %h anos, e alguém sempre conta na ceia.', ob: 'Em %e você não comeu. Às vezes, antes de dormir, ainda pensa nele.', '*': 'Você passou a vida deixando o último pedaço para os outros. Sobrou educação e faltou empadão.' },
    v: { de: ['“Come. Vão falar disso a vida inteira, mas come.”', '“Já tô comendo”, disse a criança, de boca cheia.'], '*': ['“Come. Eu não comi e penso nisso até hoje.”', '“Era de quê?” “Empadão.” “Nossa”, disse a criança, com pena de verdade.'] } },
  { r: '“Não manda áudio depois das onze da noite.” “De quantos minutos?” “De nenhum.”',
    c: { t: 'Onze e quarenta da noite', q: 'Você gravou um áudio de seis minutos. Começa com “olha, não é nada” e termina com você imitando um pato. São onze e quarenta da noite. Falta só apertar.', i: '🦆',
      o: [['Mandar', 'Foi ouvido na hora, em velocidade dobrada. A resposta chegou às sete: “kkkkk quem é? adorei o pato”.', 5], ['Apagar', 'Você apagou. No outro dia contou tudo pessoalmente, em vinte segundos. Faltou o pato.', 2]] },
    z: { de: 'Em %e você mandou. Foi para a pessoa errada, que ficou sua amiga e até hoje pede o pato.', ob: 'Em %e você apagou um áudio de seis minutos. O pato era bom. Ninguém nunca vai saber.', '*': 'Você nunca mandou. Tem três gravados, de madrugadas diferentes. Os três têm um pato.' },
    v: { '*': ['“Pode mandar o áudio. Mas treina o pato.”', '“Quá”, disse a criança. “Está quase.”'] } },
  { r: '“Depois do posto, não vira à direita.” “Que posto?” “Vai ter um posto.”',
    c: { t: 'Depois do posto', q: 'Estrada, fim de tarde. O mapa do celular avisa: em duzentos metros, vire à direita. Em duzentos metros tem um posto.', i: '⛽',
      o: [['Virar à direita', 'A rua acabou num pesqueiro com quatro mesas. O dono disse que já estava esperando. Você comeu o melhor peixe da sua vida e nunca mais achou a entrada.', 6], ['Seguir reto', 'O mapa recalculou onze vezes, cada vez mais magoado. Você chegou quarenta minutos atrasad{o|a}, sem nada para contar.', 1]] },
    z: { de: 'Em %e você virou e achou um pesqueiro que não está em mapa nenhum. Voltou nove vezes para procurar. Só achou o posto.', ob: 'Em %e você seguiu reto. Já perguntou a três pessoas o que tem à direita daquele posto. Todas desconversaram.', '*': 'Você virou à esquerda depois de todo posto, a vida inteira. Conheceu muito bairro.' },
    v: { de: ['“Vira à direita. Pede o peixe.”', '“Eu não gosto de peixe.” “Desse, gosta.”'], '*': ['“Vira. Eu não virei e fiquei {curioso|curiosa}.”', '“Eu também fiquei”, disse a criança. Agora são {dois|duas}.'] } }],
  o: ['“Faz tudo. Depois me conta.”', '“Tudo, tudo?” “Tudo que dê para contar.”', 'A voz disse para fazer tudo e contar depois. Você começou pelo telhado da escola. Desceu com uma pipa que não era sua.', 'A pipa do telhado', 'pipa', 'Ninguém reclamou. Está rasgada desde o primeiro dia e é a melhor que você já teve.'] },

// ===== O QUE COMPRAR
compra: { i: '🛒', p: 'Eu compro o quê?', a: [
  { r: '“Compra ficha telefônica.” “O que é ficha?” “É isso que acabou de cair.”',
    c: { t: 'Três fichas', q: 'Numa banca de coisa velha, entre um ferro de brasa e um boneco sem braço, uma caixinha com três fichas telefônicas. “%$ e leva a caixinha”, disse o homem. “Não serve para nada.”', i: '🪙', $: 15,
      o: [['Comprar', 'Elas foram morar no bolso de um casaco. Quando você troca de casaco, troca as fichas de bolso.', 4, 1], ['Deixar', 'Você andou meia quadra, pensou melhor e voltou. O homem já estava dobrando a mesa. “Vendi agora”, disse. “Para uma criança.”', 0]] },
    z: { de: 'Compradas em %e, por quase nada. Foram de casaco em casaco por %h anos. Hoje caíram as três.', ob: 'Em %e você não comprou. Hoje, em cima do telefone, alguém tinha deixado três, embrulhadas num papel de bala.', '*': 'Você procurou ficha em toda banca de coisa velha e nunca achou. Hoje tinha três em cima do telefone, esperando.' },
    v: { '*': ['“Compra três fichas quando aparecer. Não gasta.”', '“Eu só tenho o dinheiro do pão.” “Não é hoje.”'] } },
  { r: '“O guarda-chuva amarelo. O feio.”',
    c: { t: 'O amarelo', q: 'Começou a chover, e na loja só sobraram dois guarda-chuvas: um preto, igual a todos, e um amarelo que parece placa de obra. Os dois custam %$.', i: '☔', $: 60,
      o: [['Levar o amarelo', 'Naquele ano sumiram quatro guarda-chuvas pretos da entrada de um restaurante. O seu ficou. Ninguém quis.', 4, 1], ['Levar o preto', 'Durou dois dias. Alguém levou por engano e deixou outro no lugar, também preto, um pouco pior. Você acha que é um só, passando de mão em mão.', 1, 1]] },
    z: { de: 'Comprado em %e. É o mesmo de hoje. Nunca foi roubado, nunca foi elogiado.', ob: 'Em %e você levou o preto. Depois dele vieram outros trinta, todos pretos, nenhum seu.', '*': 'O amarelo nunca apareceu. Você comprou uns trinta pretos. Estão todos com outras pessoas.' },
    v: { '*': ['“Compra o amarelo. Dá para ver você de longe.”', '“Quem é que vai me ver?” “Eu vi.”'] } },
  { r: '“Quando gostar muito de uma coisa, compra duas. Vão parar de fazer.”',
    c: { t: 'O chinelo certo', q: 'O chinelo perfeito existe e está no seu pé. A vendedora avisou que a fábrica fechou. Sobraram dois pares do seu número, a %$ cada um.', i: '🩴', $: 45,
      o: [['Levar os dois', 'O segundo par foi para o alto do armário, embrulhado. Você olha para ele de vez em quando, só para saber que está lá.', 4, 2], ['Levar um só', 'Um pé arrebentou num domingo, longe de casa. Você voltou descalç{o|a} de um lado só, pensando num telefone.', 0, 1]] },
    z: { de: 'O segundo par, de %e, está no seu pé agora. É a última coisa no mundo que ainda tem o seu formato.', ob: 'Em %e você levou um só. Já gastou uns trinta pares procurando aquele.', '*': 'Pararam de fazer o biscoito, depois o sabonete, depois o ônibus da sua rua. O ônibus não dava para comprar dois.' },
    v: { '*': ['“Quando achar o chinelo certo, leva dois.”', '“Que conselho chato.” “É. Leva dois.”'] } },
  { r: '“Eu ia dizer o nome de uma empresa. Fecharam todas as que eu lembro.”',
    z: { '*': 'Você tinha decorado o nome de uma, só para responder direito desta vez. Com o fone na mão, só veio a musiquinha.' },
    v: { '*': ['“Eu decorei o nome, mas só lembro da musiquinha.”', '“Canta!” Você cantou. A criança disse que essa ela já conhecia.'] } }],
  o: ['“Compra um pastel e divide.”', '“Divide com quem?” “Com quem estiver do lado.”', 'A voz mandou comprar um pastel e dividir. Você dividiu com quem estava do lado na fila. Foram comendo e trocando de nome até a esquina.', 'O guardanapo da pastelaria', 'orp', 'Dois nomes, escritos com ketchup. Um é o seu. O outro escorreu.'] }
};
X.ORDEM = ['fama', 'par', 'pet', 'bem', 'compra', 'amigo', 'trampo', 'casa', 'rico'];

// ===== ALGUÉM CHAMA PARA O JANTAR
X.CHAMA = {
  i: { orelha: 'Lá do portão, %M gritou o seu nome para o jantar.', cabine: 'Lá da janela, %M gritou o seu nome para o jantar.', ouro: 'No fim do corredor, %M chamou o seu nome para o jantar, sem título nenhum.' }, i2: 'A voz parou no meio de uma palavra. “Não responde”, pediu. “Deixa [ele|ela] chamar mais uma vez.”',
  o: [['Esperar', '%Q chamou de novo, mais alto, com o nome inteiro. Do outro lado não vinha nada. “Pronto”, disse a voz, depois de um tempo. “Agora vai.”'], ['Gritar “já vou!”', '“Já vou!”, você gritou. A voz riu, mas demorou para rir. “É”, disse. “Foi assim mesmo.”']],
  v: { foi: ['Do outro lado, longe do fone, alguém gritou o seu nome para o jantar. Você conhece essa voz. Fazia %n anos que ela não chamava ninguém.', 'Longe do fone, alguém gritou o seu nome para o jantar. Faz %n anos que essa voz não chama ninguém. Mesmo assim, você olhou para a mão, para ver se estava limpa.'], '*': ['Do outro lado, longe do fone, alguém gritou o seu nome para o jantar. É a voz d%M, de quando [ele|ela] corria atrás de você. Hoje [ele|ela] tem %k anos, e grita bem mais baixo.'] },
  vo: ['“Não responde. Deixa [ele|ela] chamar mais uma vez.”', '“Vai lá, que esfria.”'],
  // [esperou em criança, pediu para esperar]
  vr: { 11: 'A criança esperou. [Ele|Ela] chamou de novo, mais alto, com o nome inteiro, do jeito que só [ele|ela] chamava. Você apertou o fone na orelha até doer.', '01': '“Já vou!”, gritou a criança, antes de você terminar a frase. Foi o que você fez naquele dia. Você estava com fome.', 10: '“Você não pediu para eu esperar”, disse a criança. “Pediu?” Vocês ficaram na dúvida. Enquanto isso, [ele|ela] chamou de novo.', '00': '“Já vou!”, gritou a criança. Deu para ouvir o chinelo correndo, o portão, e [ele|ela] dizendo “lava essa mão”.' },
  viva: ' Quando desligou, você ligou para [ele|ela]. “Já jantou?”, foi a primeira coisa que ouviu.',
  // ninguém para chamar: a luz do poste
  p: ['A luz do poste acendeu em cima de você. “Está na hora de entrar”, disse a voz. “Você tem medo dessa rua no escuro.” Você nunca tinha contado isso para ninguém.', [['“Não tenho, não.”', '“Tem, sim”, disse a voz. “Eu fico na linha até você chegar ao portão.”'], ['“Só um pouco.”', '“Eu também”, disse a voz. “Vai pela calçada do cachorro bonzinho.”']], 'Do outro lado, a luz do poste acendeu. Dava para ouvir o zumbido. Você sabia que rua era, e que ninguém ia chamar para o jantar.', ['“Está na hora de entrar. Eu fico na linha.”', '“Vai pela calçada do cachorro bonzinho.”'], ['A criança deixou o fone pendurado e correu. Você ouviu os passos até o portão bater. Naquele dia você tinha achado que ia sozinh{o|a}.', '“Como é que você sabe do cachorro?”, perguntou a criança. Depois disse baixinho: “obrigad{o|a}”. Você tinha esquecido que dizia.']]
};
// ===== A FICHA VAI CAIR: [o que a criança diz, o fim em criança, o fim na volta]
X.TCHAU = [
  ['“Tchau, {velho|velha}.”', '“Tchau, {menino|menina}”, disse a voz, sem pressa nenhuma. Caiu a última ficha.', '“Tchau, {velho|velha}”, disse a criança. Você riu. Em %Y você achou que a voz tinha ficado triste.'],
  ['“Liga de novo?”', '“Da próxima vez quem liga é você.” Caiu a última ficha.', '“Liga de novo?”, perguntou a criança. “Da próxima vez quem liga é você”, você disse. E era verdade: tinha acabado de ser.'],
  ['“Você é feliz?”', 'A ficha caiu no meio da resposta. Só deu para ouvir o começo: “S…”', '“Você é feliz?”, perguntou a criança. “%S”, você disse. Do outro lado, só chegou o S.']
];
X.TCHAUE = ['A ficha caiu antes da resposta. Tu, tu, tu.', '“%D”, disse a criança, e a ficha caiu. Você não lembrava de ter dito isso. Lembrou com voz e tudo.'];
X.FELIZ = ['Sou', 'Só às vezes', 'Sei lá'];

X.PEGOU = 'Você pôs o fone na orelha. Não tinha linha. Tinha gente.';
X.CAI = 'O telefone deu um estalo. A ficha vai cair.';
X.SOS = 'Do outro lado, só chegou o S.';
X.OP = ['Dizer o mesmo que você ouviu', 'A verdade', 'Outra coisa'];
X.REPETE = ['Você disse o que tinha ouvido, palavra por palavra.', 'Você repetiu a resposta, com a pausa no mesmo lugar.', 'Você disse de novo o que ouviu. As palavras já sabiam o caminho.'];
X.DISSE = ['o mesmo que ouviu', 'a verdade', 'outra coisa'];
X.TOTAL = ['uma bala, já comida', 'um dedo, devolvido', 'um segredo, guardado', 'uma mentira, confirmada', 'um tênis, desamarrado'];

// ===== O DIÁRIO DA IDA (o miolo pode mudar cinquenta anos depois)
X.DIA = ['%O tocou, e era para você. Do outro lado, uma voz que sabia demais. Você fez três perguntas e não entendeu nenhuma resposta.', '%O tocou, e era você, bem mais velh{o|a}. Três perguntas. Em casa, você contou que foi engano.', 'Você atendeu %o. A voz era a sua, com muito uso. Respondeu a três perguntas como quem esconde presente.'];
X.TOCOU = '%O tocou, e era para você. '; // antes da linha nova, quando a linha cruza
X.RESTO = 'No caminho de casa, você foi lembrando do resto da conversa.';
X.MUDO = ['Você tirou o fone do gancho. Mudo. Mesmo assim, você ficou um tempo ouvindo.', 'Deu sinal de ocupado. Você esperou, por educação.', 'Alguém respondeu “padaria, bom dia”. Você pediu quatro pães e desligou. Quando passou lá, estavam separados.', 'Chiado. Bem no fundo, alguém ria com a sua risada. Podia ser a linha.', 'Você disse “alô?”. O eco respondeu “alô”, um pouco antes.', 'Tinha um recado preso no gancho: “volto já”. O papel era de antes de você nascer.', 'Você procurou uma ficha no bolso. Só achou a certeza de que ainda não era a hora.'];

// ===== UM ECO DE UMA LINHA, no meio da vida: 'pergunta+resposta'
X.LINHA = {
  fama0: 'Gritaram o seu nome na rua. Você olhou em volta, procurando um telefone.', fama2: 'Pediram o seu autógrafo. Você assinou pensando numa voz de telefone, muito antiga.',
  par0: 'No meio do “sim”, você olhou para o joelho de %N. Estava embaixo da roupa, mas você sabia.', par1: '%N ronca. Você passou a noite olhando para o teto e lembrando de um telefone.', par3: 'Alguém disse o nome de %N em voz alta, inteiro. Você já tinha ouvido aquilo numa chamada, aos %y anos.',
  pet0: 'No último dia de %B, você passou a mão <nele|nela> duas vezes. Uma era a pedido.', amigo1: 'Você ligou para %A sem motivo. “Aconteceu alguma coisa?” Não tinha acontecido nada. Fazia tempo que você não ligava assim.', rico0: 'Você parou na frente do biscoito da marca cara. Devolveu o outro à prateleira.'
};

// ===== A VOLTA
X.VOLTA = {
  mesmo: ['O orelhão da esquina ainda está lá. Nasceu uma planta no gancho. Você passou por ele a vida inteira. Hoje parou.', 'orelha'],
  livro: ['O orelhão da esquina virou biblioteca: pegue um livro, deixe um livro. O fone continua lá, marcando a página de um romance.', 'orelha'],
  museu: ['No museu da cidade tem um orelhão atrás de uma cordinha. A placa diz “favor não tocar”. Você leu duas vezes. Ela não fala nada de discar.', 'orelha'],
  farmacia: ['Na parede da farmácia tem um telefone de fio que ninguém lembrou de tirar. “Esse aí não funciona”, disse a moça do caixa. Você pediu para tentar.', 'parede'],
  repouso: ['No corredor da casa de repouso, ao lado do bebedouro, tem um telefone de parede. Dizem que é decoração.', 'parede'],
  corredor: ['O telefone do corredor sempre tem fila. Hoje não tinha ninguém. O agente olhou para o relógio e depois para o outro lado. “Três minutos.”', 'parede'],
  cabine: ['A cabine da esquina virou floreira. O fone continua lá, no meio das samambaias.', 'cabine'],
  ouro: ['O telefone dourado continua no corredor. O protocolo diz que ninguém pode usar. Você perguntou ao protocolo quem era ninguém.', 'ouro']
};
X.VH = ' É o mesmo que tocou uma vez, quando você passou. Hoje é você que liga.';
X.LENDA = ' Não é a primeira vez que você fala com o passado por telefone. Da outra vez, era para a Sônia.';
X.BOLSO = ['No bolso tinha três fichas. Você não lembra de ter posto ali.', 'As três fichas estavam no bolso, onde sempre estiveram.', 'Em cima dele, três fichas embrulhadas num papel de bala.', 'Embaixo dele tem um cofrinho.'];
X.DISCA = 'Número você não tinha. Discou o ano: %Y. Chamou.';
X.MESMA = ['“Isso não é resposta”, disse a criança. Não era mesmo.', '“Tá.” A criança disse “tá” do jeito que você ainda diz “tá”.', '“Dá para falar normal?”, pediu a criança.', 'A criança repetiu baixinho, para decorar. Funcionou.', '“Você fala que nem adulto.” Doeu nas duas pontas.', '“Anotei”, disse a criança. Você achou esse papel numa mudança. Estava em branco.', 'Silêncio. “Depois eu entendo, né?” “Depois”, você disse.'];
X.CRUZOU = 'De noite, você abriu o diário dos %y anos para conferir. A página da ligação está diferente. A letra é a mesma.';
X.FIM = ['Você ligou para %Y. Atendeu uma criança de %y anos, muito desconfiada. No fim, você estava meio rouc{o|a}. A voz daquele dia também estava.', 'Você ligou para %Y e conversou com uma criança que ainda não sabe de nada. Contou menos do que queria e mais do que ouviu.', 'Três fichas, três perguntas, uma criança do outro lado. Você levou %n anos para entender essa ligação, e ela durou o de sempre.'];
X.DENOVO = 'Da outra vez você ficou com a mão no fone e foi embora. O fone continua lá. As três fichas também: mudaram de casaco junto com você.';
X.AINDA2 = 'Você tirou a mão do fone. A criança tem tempo. Quem está fazendo a conta é você.';
X.AINDA = 'Você ficou com a mão no fone. A criança pode esperar mais um pouco: ela só passa por ali aos %y anos.';

// ===== QUEM MORREU ANTES DE LIGAR DE VOLTA
X.HERDA = {
  t: 'Ninguém falou nada', s: 'O telefone de %H tocou',
  q: 'Uma semana depois do enterro, o telefone de %H tocou. Ninguém falou. Só uma respiração e, bem no fundo, uma rua com criança brincando e alguém chamando para o jantar. %H não desligou. Depois de um tempo, do outro lado, riram baixinho, com toda a satisfação do mundo, e puseram o fone no gancho.', f: 'No visor não apareceu nome. O número tinha quatro algarismos: %Y.',
  l: 'O telefone tocou e ninguém falou. Só uma respiração e, bem no fundo, uma rua com criança brincando. Você não desligou. Riram baixinho, com uma risada que era d%O, e puseram o fone no gancho. No visor, o número tinha quatro algarismos: %Y.'
};
})();
