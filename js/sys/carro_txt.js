/* BoboLife — O carro da sua vida (textos). Motor: js/sys/carro.js.
   Marcas: [m|f] quem joga (na aula, quem aprende) · {m|f} quem vai na frente (A) · <m|f> você + A · %A “seu pai” ou o nome · %dA “do seu pai” · %aA “ao seu pai” · %B quem vai atrás · %C “o Valdir” · $n $y $a $x dados da cena. */
'use strict';
(function () {
const B = window.B; if (!B || !B.sys) return;
const X = {}; B.sys.carro = { X };

X.NOME = [['Valdir', 'm'], ['Soraia', 'f'], ['Jurandir', 'm'], ['Dirce', 'f'], ['Osmar', 'm'], ['Neide', 'f'], ['Seu Batista', 'm'], ['Marlene', 'f'], ['Adalberto', 'm'], ['Zuleica', 'f'], ['Gilson', 'm']];

// o defeito de estimação: [ícone, nome, [ao mexer], na viagem, décadas depois, de quem é: u usado, n novo, m moto]
X.DEF = {
  janela: ['🪟', 'A janela só sobe com a palma da mão', ['Você encostou a palma, empurrou e contou até três. Subiu. No quatro, desceu.'], '%A subiu o vidro com a palma da mão, sem nem olhar. É assim que se sabe quem é da casa.', 'No semáforo, alguém que você nunca viu subiu a janela do carro com a palma da mão.', 'u'],
  pipoca: ['🍿', 'O cheiro de pipoca que ninguém explica', ['Já lavaram os bancos, o teto e os tapetes. No dia seguinte, sessão das oito.', 'Ninguém nunca comeu pipoca aqui dentro. É regra da casa, justamente por causa disso.'], '%A entrou, respirou fundo e perguntou quem tinha trazido pipoca. Ninguém nunca trouxe.', 'Um carro parou do seu lado, de vidro aberto. O cheiro chegou antes do motorista: pipoca, com manteiga.', 'un'],
  buzina: ['📯', 'A buzina toca quando vira à esquerda', ['Você girou o volante. Fom.', 'Em casamento, faz sucesso. Em velório, você dá a volta pela direita.'], 'Curva à esquerda: fom. %A acenou para um desconhecido, já que a buzina tinha tocado mesmo.', 'Um carro virou à esquerda na esquina e fez fom. Você acenou sem pensar. Aí pensou.', 'un'],
  bule: ['🫖', 'A luz do painel que parece um bule', ['Três mecânicos olharam. Um disse “bonita”.', 'O manual pula da página 60 para a 62.'], '%A apontou o bule aceso no painel. “Ele está bem”, você disse.', 'O carro da frente deu ré, e no painel dele brilhou uma luzinha amarela. Um bule.', 'u'],
  voz: ['🗣️', 'O navegador fala num tom magoado', ['“Vire à direita, se quiser.”', 'Dá para trocar a voz. Ela fica sabendo.'], '“Vire à direita”, disse o navegador. “Ou não. Ninguém me ouve.” %A pediu desculpa a ele.', 'Pela janela de um carro na esquina, você ouviu: “Vire à direita. Ou não. Ninguém me ouve.”', 'n'],
  teto: ['🌤️', 'O teto abre quando alguém espirra', ['Atchim. Céu.'], '%A espirrou e o teto abriu. O segundo espirro já foi de propósito.', 'No engarrafamento, alguém espirrou, e o teto de um carro abriu sozinho.', 'n'],
  pato: ['🦆', 'O banco faz barulho de pato', ['Quá.', 'No silêncio do estacionamento, você sentou bem devagar. Quáááá.'], '%A subiu na garupa. Quá. Ninguém comentou.', 'Uma moto parou na faixa. A pessoa se ajeitou no banco, e o banco disse “quá”.', 'm']
};

// o que mora no porta-luvas: [id, ícone, nome, peso, frases]. Quem acha o fato é js/sys/carro.js
X.OBJ = [
  ['nasc', '🎟️', 'Tíquete do estacionamento da maternidade', 9, ['Onze horas e quarenta minutos. Foi o que $n levou para nascer. Na saída, a cancela abriu sem cobrar.', 'Entrada, 3h12. Saída, dois dias depois, com mais uma pessoa no carro. $n veio para casa a vinte por hora.']],
  ['meia', '🧦', 'Um pé de meia minúsculo', 7, ['É {do|da} $n, que hoje usa o seu sapato emprestado. O outro pé saiu pela janela, na serra.']],
  ['fita', '📼', 'Um pendrive escrito “$n”', 8, ['Dezoito músicas. Nenhuma presta. Você sabe todas.', 'Você pôs para tocar uma vez, depois do fim. Na segunda faixa, desligou e foi comprar pão em outra cidade.']],
  ['batom', '💄', 'Um batom que ninguém da casa usa', 10, ['A cor se chama “Só Desta Vez”. Você ia jogar fora na próxima lixeira. Faz $a que não aparece uma lixeira.']],
  ['botao', '🔘', 'Um botão de camisa que não é sua', 10, ['Azul, quatro furos. $n deu falta dele em $y. Você jurou que no carro não estava.']],
  ['multa', '🧾', 'Uma multa dobrada em oito', 7, ['$x, $y. No verso, com a sua letra: “recorrer”. Embaixo, um desenho de uma casinha.']],
  ['oculos', '👓', 'Os óculos de perto $q', 10, ['Ficaram aqui na última carona. Você já levou para dentro de casa duas vezes. Nas duas, trouxe de volta.']],
  ['lista', '🛒', 'Uma lista de mercado', 10, ['A letra é $q. “Leite, pilha, banana verde (a VERDE)”. Você compra banana verde até hoje.', '“Pão, sabão em pó, aquilo.” A letra é $q. Você nunca descobriu o que era aquilo.']],
  ['bala', '🍬', 'Uma bala de café', 9, ['Era $q, que sempre dava uma antes da curva. Grudou no papel em $y. Ninguém come, ninguém joga fora.']],
  ['pelom', '🐾', 'Um tufo de pelo', 9, ['Era {do|da} $n, que ia com a cabeça para fora e chegava com um inseto na testa, feliz.']],
  ['chave', '🗝️', 'A chave de uma casa que não é mais sua', 8, ['$n trocou a fechadura. A chave continua achando que dá.']],
  ['cadarco', '👟', 'Um par de cadarços num saquinho', 9, ['Devolveram na saída, em $y, com o cinto e as moedas. Você amarrou o tênis no estacionamento, bem devagar, só porque podia.']],
  ['foto', '🤳', 'Uma foto 3x4 que sobrou', 5, ['Da carteira de motorista, em $y. Vieram oito. Você distribuiu sete. Esta é a que voltou.']],
  ['demissao', '✉️', 'Uma carta de demissão', 7, ['Escrita em $y, num sinal fechado. O sinal abriu.']],
  ['aula', '📝', 'Um papel com três palavras', 9, ['A letra é $q: “Espelho, embreagem, calma”. A última está sublinhada duas vezes.']],
  ['guardanapo', '🧻', 'Um guardanapo de posto', 7, ['Da viagem com $n, em $y. Tem uma lista de músicas proibidas. São todas suas.']],
  ['anao', '🧙', 'O documento do anão de jardim', 9, ['O anão não coube aqui. Vai no banco de trás, de cinto, desde $y. Isto é a nota fiscal, no nome dele.']],
  ['loto', '🎫', 'Um bilhete de loteria', 3, ['É de $y. Você nunca conferiu. Enquanto não confere, ainda pode ser.']],
  ['manual', '📘', 'O manual, ainda no plástico', 3, ['Página 1: “Leia antes de dirigir”. Faz $a.']],
  ['fenda', '🪛', 'Uma chave de fenda que já veio junto', 3, ['É do dono anterior. Você só descobriu para que servia no dia em que ela não estava aqui.']],
  ['escuros', '🕶️', 'Óculos escuros sem uma perna', 2, ['Você já usou em um casamento inteiro, sempre virando o lado bom para as fotos.']],
];
// o do carro da família, com a mão de uma criança: [ícone, nome, frase, quem precisa existir]
X.OBJK = [
  ['🖼️', 'Uma foto sua, bebê', 'Estava no meio dos documentos, presa com elástico. Ninguém nunca tinha comentado.'],
  ['🍬', 'Uma bala de café', 'Você comeu. Pelo gosto, era mais velha que você.'],
  ['📼', 'Um pendrive escrito “nós”', 'Sua mãe tirou da sua mão, rindo. Seu pai ficou olhando muito sério para a rua.', 'casal'],
  ['📝', 'Uma lista escrita “férias”', 'Tinha onze lugares. Um estava riscado. Vocês foram lá em outra lista.'],
  ['🧤', 'Uma luva só', 'Então é por isso que chama porta-luvas. Você passou a semana contando isso para todo mundo.']
];
X.BATIDA = 'A batida de $y. O poste passa bem.';
X.PALHACO = 'O palhaço balança a cabeça até com o carro parado. Concorda com tudo.';

// ==== A ESTRADA. Destino: [id, ícone, no botão, “até …” no diário, preço de hoje, chegadas]
X.DEST = [
  ['praia', '🏖️', 'A praia', 'até a praia', 260, ['O mar estava lá, no mesmo lugar. %A desceu de sapato e tudo e foi conferir.', 'Vocês chegaram no fim da tarde, quando todo mundo ia embora. A praia inteira, um isopor emprestado e nenhuma pressa.']],
  ['serra', '⛰️', 'A serra', 'até a serra', 290, ['Fazia onze graus. Só uma pessoa tinha trazido casaco, e o casaco passou a noite trocando de dono.', '%A comprou três queijos, um gorro e um sino de vaca. Ninguém perguntou do sino.']],
  ['abacaxi', '🍍', 'O maior abacaxi do mundo', 'até o maior abacaxi do mundo', 240, ['Doze metros de concreto, com uma porta no pé. Lá dentro vendiam banana. Valeu cada quilômetro.', 'O maior abacaxi do mundo estava em reforma. Vocês viram o segundo maior, que é o andaime.']],
  ['nada', '🧭', 'Sem destino', 'sem destino nenhum', 180, ['Vocês chegaram a uma cidade chamada Volta Grande. Tomaram um café e fizeram o que a placa mandava.', 'Ninguém escolheu onde parar. O tanque escolheu: na frente de uma sorveteria.']],
  ['padaria', '🥖', 'A padaria mais longe da cidade', 'até a padaria mais longe da cidade', 45, ['O pão era igual ao da padaria de perto. Vocês combinaram de não contar para ninguém.']],
  ['parente', '🏡', 'A casa $x', 'até a casa $x', 200, ['Antes de o carro parar, a porta já estava aberta. “Vocês comeram?” Vocês tinham comido. Comeram.', 'Vocês iam ficar uma hora. Anoiteceu, e apareceram colchões.']]
];
X.CHEGASO = ['Você chegou, esticou as costas e olhou em volta. Ninguém perguntou se era bonito. Era.', 'Você almoçou numa mesa para quatro. Usou as quatro cadeiras: casaco, mochila, pés e você.'];
X.SOM = ['Antes de sair da rua, a pergunta que divide as famílias: quem escolhe a música?', 'Primeira esquina. %A já está com a mão no rádio.'];
X.SOMQ = {
  pai: ['Seu pai pôs uma moda de viola que pula na terceira estrofe. Ele canta o pulo também.'],
  mae: ['Sua mãe pôs uma novela narrada. No capítulo nove, ninguém queria chegar.'],
  avo: ['%A disse que rádio gasta gasolina. Foi assobiando. Assobia muito bem.'],
  teen: ['%A pôs uma coisa que parecia uma obra na rua de cima. No refrão, você já batia o dedo no volante. {Ele|Ela} viu.'],
  cri: ['A mesma música infantil, onze vezes. Na semana seguinte, no trabalho, você cantou o refrão numa reunião.'],
  '': ['%A pôs um podcast sobre um crime que ninguém resolveu. No quilômetro sessenta, vocês resolveram.', '%A pôs uma seleção chamada “só as boas”. Eram três músicas. Boas mesmo.']
};
X.SOMEU = ['Você pôs a sua. %A ouviu inteira, em silêncio, e disse “interessante”, com a cara de quem prova jiló.', 'Você pôs a sua. %A reconheceu e errou a letra com tanta certeza que a sua é que parece errada agora.'];

// cena: { i, ic, t, o: [[opção, resultado, vínculo, alegria, { $ preço … }]], m: “você lembra …”, c: condição }
X.PARA = [
  { i: 'calota', ic: '🚻', t: 'A chave do banheiro do posto vem presa a uma calota, para ninguém levar embora.', m: 'da calota no banheiro do posto', o: [['Levar a calota com naturalidade', 'Você atravessou o posto com a calota debaixo do braço. Três caminhoneiros cumprimentaram com respeito.'], ['Deixar %A ir na frente', '{Ele|Ela} foi, voltou e disse apenas: “Vai de óculos escuros”.']] },
  { i: 'anao', ic: '🧙', c: 'carro', t: 'Uma loja na beira da pista vende anão de jardim, rede e queijo. Tudo com o mesmo preço.', m: 'da loja de anão de jardim', o: [['Um anão', 'O anão foi no banco de trás, de cinto. Antes do pedágio, %A já tinha escolhido o nome: Doutor Paulo.', 0, 0, { ob: 1, $: 60 }], ['Só olhar', 'Vocês só olharam, por quarenta minutos. Saíram com o telefone da dona e um convite de batizado.', 1]] },
  { i: 'pedagio', ic: '🪙', t: 'No pedágio, faltaram dez centavos.', m: 'dos dez centavos do pedágio', o: [['Oferecer uma bala', 'A moça aceitou, conferiu o sabor e levantou a cancela. Existe um câmbio.', 0, 1], ['Pedir ao carro de trás', 'O carro de trás deu dez centavos e um conselho. O conselho era sobre o escapamento.']] },
  { i: 'caseira', ic: '🍲', t: '“Comida caseira.” Lá dentro, seis pessoas da mesma família pararam de comer para olhar vocês.', m: 'da casa que parecia restaurante', o: [['Pedir o prato do dia', 'Era o almoço deles. Puxaram duas cadeiras. Você lavou a louça.', 2, 1], ['Pedir desculpa e sair', 'Saíram de costas. Uma senhora alcançou o carro com uma marmita e uma bronca.', 0, 1]] },
  { i: 'vaca', ic: '🐄', t: 'Uma vaca parou no meio da pista, de lado, pensando.', m: 'da vaca no meio da pista', o: [['Esperar', 'Dezoito minutos. A fila de trás já tinha organizado um lanche.'], ['Buzinar', 'Você buzinou. Ela respondeu.', 0, 1]] }
];
X.TORTO = [
  { i: 'atalho', ic: '↪️', t: '%A conhece um atalho.', m: 'do atalho', o: [['Pegar o atalho', 'Acabou o asfalto. Depois acabou a cerca. Depois acabou o assunto. Vocês chegaram uma hora mais tarde, por um vale que não está em mapa nenhum. “Não falei?”, disse %A.', 2, 1], ['Seguir pela pista', 'Ninguém falou mais no atalho. %A olhou para cada saída, uma por uma, durante cem quilômetros.', -1]] },
  { i: 'pneu', ic: '🛞', c: 'carro', t: 'O pneu murchou numa reta sem nada. Nada mesmo: até a árvore ficava longe.', m: 'da troca de pneu na reta', o: [['Trocar', 'Foram quarenta minutos. Um ciclista passou e avisou, sem descer, que a chave gira para o outro lado.'], ['Deixar %A trocar', 'Nove minutos. Limpou a mão na calça e não contou onde aprendeu.', 2], ['Ler o manual', 'Página 84: “Procure um profissional”. A risada foi tão alta que um caminhão parou para ver se alguém passava mal. Era um profissional.', 0, 2]] },
  { i: 'ferro', ic: '🔌', t: 'Quilômetro oitenta. %A perguntou se alguém tinha desligado o ferro.', m: 'do ferro de passar', o: [['Voltar', 'Estava desligado. %A segurou a tomada na mão e disse que tinha quase certeza.', 0, -1], ['Seguir em frente', 'Vocês seguiram. A cada placa, %A dizia o nome de uma coisa que pega fogo fácil.', 0, 1]] }
];
// a conversa que só acontece olhando para a frente: q com quem, d o resto da linha do diário
X.PAPO = [
  { i: 'dorme', q: ['par'], c: 'atras', t: 'No banco de trás, %B dormiu. %A abaixou o rádio e a voz: “Você acha que a gente está fazendo direito?”', d: 'Na volta, alguém atrás fingiu que dormia.', o: [['“Ninguém sabe fazer.”', '%A soltou o ar pelo nariz. “Que alívio”, disse. Ninguém falou mais nada até o pedágio, e foi bom.', 3, 0, { ac: 'que ninguém sabe fazer' }], ['“Olha para trás.”', 'Vocês olharam. %B, de boca aberta e cinto torto. “É”, disse %A. “Está indo.”', 3, 0, { ac: 'para olhar para trás' }]] },
  { i: 'acord', q: ['cri', 'teen', 'fad'], c: 'acord', t: '%A falou sem tirar os olhos da pista: “Naquela viagem de $y, eu não estava dormindo.”', d: '%A contou uma coisa que guardava desde $y.', o: [['“O que você ouviu?”', '“Você disse $x.” Passou uma placa. “Eu fiquei pensando nisso a vida inteira. Me ajudou.”', 6, 3], ['“Eu sabia.”', '“Sabia nada.” “Você nunca dormiu de boca aberta.” %A riu e ficou olhando pela janela, para você não ver o resto.', 5, 2]] },
  { i: 'filho2', q: ['teen'], t: '“Como é que a pessoa sabe?”, perguntou %A. “Sabe o quê?” “Nada. É a próxima entrada.”', d: 'A conversa não coube no caminho.', m: 'das voltas antes de chegar', o: [['Passar da entrada', 'Você passou direto. “Tem outra daqui a dez quilômetros”, disse. Em dez quilômetros, %A contou tudo. O nome começa com J.', 5], ['Entrar', 'Você entrou. Na outra esquina, %A pediu para dar mais uma volta. Você deu três.', 4]] },
  { i: 'cri1', q: ['cri'], t: '“Quando eu crescer e você ficar pequen[o|a]”, disse %A, “eu dirijo.”', d: '%A avisou que vai dirigir quando você ficar pequen[o|a].', m: 'da conversa sobre quem ia dirigir', o: [['“Combinado.”', '%A fez você apertar a mão para fechar negócio. Uma mão, que a outra estava trabalhando.', 4], ['“Eu não vou ficar pequen[o|a].”', '“Vai sim”, disse %A, com pena. “Todo mundo de óculos fica.”', 3, 1]] },
  { i: 'cri2', q: ['cri'], t: '“Quem que inventou de morrer?”, perguntou %A, no meio de um biscoito.', d: '%A fez uma pergunta no meio de um biscoito.', m: 'da pergunta do biscoito', o: [['“Ninguém gosta dessa invenção.”', '“Então por que usam?” Você pediu um biscoito, para ganhar tempo.', 3], ['“Olha lá um boi!”', 'Não tinha boi. %A olhou, esperou e disse: “Pode falar que não sabe”.', 2]] },
  { i: 'neto1', q: ['neto'], t: '%A examinou você de perfil. “Antigamente você também era velh[o|a]?”', d: '%A quis saber se você sempre foi velh[o|a].', m: 'da pergunta sobre gente velha', o: [['“Fui ficando aos poucos, para ninguém reparar.”', '“Eu reparei”, disse %A. “Mas ficou bom.”', 5, 2], ['“Antigamente eu tinha a sua idade.”', '“E quem tinha a sua?” Você dirigiu um bom pedaço pensando nisso.', 4]] },
  { i: 'pai1', q: ['pai'], t: 'Seu pai olhou a sua mão no volante. Sem ninguém perguntar, disse: “Meu pai também dirigia com uma mão só”.', d: 'Seu pai falou do pai dele, pela primeira vez.', m: 'do volante com uma mão só', o: [['“Como ele era?”', 'Ele contou por quarenta quilômetros. Quando apareceu a primeira casa da cidade, ele parou no meio da frase e disse que precisava abastecer. O tanque estava cheio.', 5], ['Olhar para a sua mão', 'Uma só, no alto do volante. Você nunca tinha reparado. Ele já.', 4]] },
  { i: 'pai2', q: ['pai'], t: '“Você está indo bem”, disse seu pai. Você achou que era sobre a curva.', d: 'Seu pai fez um elogio e culpou a curva.', m: 'do elogio da curva', o: [['“A curva?”', '“A curva também.” E pôs a mão no rádio, que já estava ligado.', 5, 2], ['Não perguntar nada', 'Você fez as doze curvas seguintes com muito capricho.', 4, 1]] },
  { i: 'mae1', q: ['mae'], t: 'Sua mãe abaixou o som e perguntou para o para-brisa: “Você está feliz, ou está só ocupad[o|a]?”', d: 'Sua mãe fez uma pergunta ao para-brisa.', m: 'da pergunta para o para-brisa', o: [['“As duas coisas.”', 'Ela fez que sim com a cabeça e aumentou o som de novo. Era só isso que ela queria saber.', 4], ['“E você?”', 'Ninguém costuma perguntar. Deu para ver pelo tempo que ela levou. “Agora, aqui, estou”, disse.', 6, 1]] },
  { i: 'mae2', q: ['mae'], t: '“Quando você era bebê e não dormia, eu dava voltas de carro com você de madrugada”, disse sua mãe. “Quarenta minutos, todo dia.”', c: 'carrofam', d: 'Sua mãe contou das voltas de madrugada.', m: 'das voltas de carro de madrugada', o: [['“E eu dormia?”', '“Na terceira esquina. Eu é que continuava.”', 5, 2], ['Dar mais uma volta', 'Vocês já tinham chegado. Você passou da casa e deu a volta no quarteirão. Na terceira esquina, ela dormiu.', 6, 2]] },
  { i: 'par1', q: ['par'], t: '“Se a gente se conhecesse hoje”, disse %A, “você vinha falar comigo?”', d: '%A perguntou se você viria falar com {ele|ela} hoje.', m: 'da pergunta sobre se conhecer hoje', o: [['“Ia fingir que precisava de uma informação.”', '“Foi o que você fez.” “E funcionou.” “Eu fiquei com pena. A farmácia estava atrás de você.”', 5, 1], ['“E você, respondia?”', '%A pensou por dois quilômetros. “Respondia”, disse. “Mas ia deixar você suar.”', 5]] },
  { i: 'par4', q: ['par'], t: '%A leu uma placa em voz alta: “Vende-se”. Era uma casinha amarela, no meio do nada.', d: 'Vocês moraram dez quilômetros numa casinha amarela.', m: 'da casinha amarela à venda', o: [['“A gente punha uma rede ali.”', '“E um pé de limão.” Vocês moraram lá por uns dez quilômetros. Foi bom. A vizinha era um pouco intrometida.', 5, 2], ['“Quem ia lavar aquela varanda?”', '%A pensou de verdade. “Terça e quinta, eu.” Ninguém comprou nada, mas a varanda ficou dividida.', 4, 1]] },
  { i: 'irmao1', q: ['irmao'], t: '“Fui eu que quebrei o vaso”, disse %A, do nada. “Em $y. Você ficou de castigo no meu lugar.”', c: 'infancia', d: '%A confessou o vaso de $y.', m: 'da confissão do vaso', o: [['“Eu sei. Eu vi.”', 'Oito segundos de silêncio. “E guardou isso esse tempo todo?” “Estava esperando precisar.” Precisou: {ele|ela} pagou o almoço.', 5, 2], ['Cobrar os juros', 'Duas semanas sem televisão, corrigidas, dão uns quatro meses. %A pediu para parcelar.', 4, 1]] },
  { i: 'avo1', q: ['avo'], t: '“A primeira vez que eu vi o mar foi da janela de um ônibus, com vinte e três anos”, disse %A. “Pedi para o motorista parar.”', d: '%A contou do ônibus que parou para ver o mar.', m: 'do ônibus que parou para ver o mar', o: [['“E ele parou?”', '“Parou. Desceu todo mundo.”', 6, 2], ['Parar também', 'Na frente não tinha mar, tinha um pasto. Vocês desceram do mesmo jeito. “Serve”, disse %A.', 6, 2]] },
  { i: 'geral', q: ['*'], t: '%A ficou olhando a faixa passar. “Eu durmo melhor quando é você que dirige”, disse.', d: '%A dormiu o caminho todo, porque era você dirigindo.', m: 'da volta sem pressa', o: [['Ir mais devagar', 'Vocês chegaram meia hora depois do previsto. %A acordou no portão e garantiu que só tinha descansado os olhos.', 5], ['Desligar o rádio', 'Vocês foram no silêncio. Lá pela ponte, %A sorriu de olho fechado. Você nunca soube com o quê.', 5]] },
  { i: 'geral2', q: ['*'], t: '“Se desse para voltar para um ano, só um, qual você escolhia?”, perguntou %A.', d: 'Vocês falaram do ano para onde voltariam.', m: 'da conversa sobre voltar no tempo', o: [['“Este.”', '“Não vale.” Passou um poste, passou outro. “Então eu também.”', 5, 1], ['“E você?”', '%A já tinha a resposta pronta. Era um ano sem nada de especial. “Por isso mesmo”, disse.', 4]] },
  { i: 'pet1', q: ['pet'], t: '%A pôs a cabeça para fora da janela. As orelhas viraram bandeira.', d: '%A viu tudo pela janela.', o: [['No sinal, pôr a sua também', 'É muito bom. {Ele|Ela} estava cert{o|a} esse tempo todo.', 5, 3], ['Fechar um pouco o vidro', '%A olhou para você como quem olha um chefe.', -1]] },
  { i: 'so1', q: ['so'], c: 'luto', t: 'No lugar do lado não vai ninguém. Mesmo assim, você pôs a mochila no chão, como quando %A vinha junto.', d: 'No banco do lado, foi a falta %dA.', o: [['Contar as novidades', 'Você contou o ano inteiro, com os detalhes. No portão, pediu desculpa por ter falado tanto.', 0, 4], ['Pôr a música de que {ele|ela} gostava', 'Você sempre odiou essa música. Pôs duas vezes.', 0, 4]] },
  { i: 'so2', q: ['so'], t: 'Com o banco do lado vazio, você começou a falar sozinh[o|a]. Hoje, respondeu.', d: 'Foi sozinh[o|a] e voltou de bem com a companhia.', o: [['Discutir', 'A discussão durou de uma ponte até a outra. Você ganhou, mas no fundo reconheceu que o outro lado tinha um ponto.', 0, 2], ['Cantar', 'No sinal, percebeu que o vidro estava aberto. No carro ao lado, alguém fazia a segunda voz.', 0, 3]] },
  { i: 'so3', q: ['so'], c: 'bus', t: 'No meio da viagem, a pessoa da poltrona ao lado dormiu no seu ombro.', d: 'Uma pessoa desconhecida dormiu no seu ombro.', o: [['Não se mexer', 'Quarenta quilômetros respirando pela metade. Na descida, a pessoa elogiou o travesseiro.', 0, 2], ['Dormir também', 'Você acordou com a cabeça em cima da cabeça dela. Desceram sem se olhar, feito espiões.', 0, 3]] }
];
X.BOI = {
  t: '“Quem vê boi primeiro ganha”, disse %B. “Boi de verdade. Cupinzeiro não vale. Já deu briga.”', m: 'do jogo do boi',
  cupim: 'Era um cupinzeiro.', placa: 'Era uma placa de boi.', vaca: 'Era vaca. Vaca vale?', pedra: 'Era uma pedra.',
  g: 'Você ganhou de $x. %B pediu revanche, depois revisão das regras, depois um advogado.', p: '$x para %B, que narrou cada boi em voz de estádio.', e: 'Empate, $x. O último boi está sendo discutido até agora.'
};
// a viagem de criança: quem joga vai no banco de trás
X.KID = [
  { i: 'kjan', ic: '🌬️', t: 'A janela abriu uns quatro dedos. Cabe uma mão.', o: [['Pôr a mão para fora', 'Se inclinar os dedos, ela voa. Subiu, desceu, subiu. Você pilotou a mão até a cidade seguinte.', 0, 3], ['Pôr o boné para fora', 'O boné escolheu ficar naquela cidade.', 0, -1]] },
  { i: 'kdorme', p: 1, d: 'Na volta, você fingiu que dormia.', t: 'Você fechou os olhos e deixou a cabeça cair. Na frente, abaixaram o rádio. “Dormiu?” “Dormiu.”', o: [['Continuar fingindo', '“Será que a gente dá conta?” “A gente dá um jeito. Sempre deu.” Você apertou os olhos. Só abriu na cama, depois de ir no colo, ainda fingindo.', 0, 3, { k: 'Você disse que sempre dava um jeito' }], ['Abrir um olho só', 'Sua mãe estava com a mão na nuca do seu pai. Você fechou o olho depressa. Aquilo não era para você, mas você guardou.', 0, 3, { k: 'Nada. Eu abri um olho' }]] },
  { i: 'kdorme1', p: 1, d: 'Na volta, você fingiu que dormia.', t: 'Você fechou os olhos e deixou a cabeça cair. O rádio abaixou. O carro ficou só com o barulho dos pneus.', o: [['Continuar fingindo', '%A começou a cantar bem baixinho, uma música que você nunca tinha ouvido. Você só abriu os olhos na cama, depois de ir no colo, ainda fingindo.', 4, 3, { k: 'Você cantando' }], ['Abrir um olho só', 'No retrovisor, %A olhava para você e sorria sozinh{o|a}. Você fechou depressa.', 4, 3, { k: 'Nada. Eu vi você sorrindo' }]] },
  { i: 'kretro', p: 2, d: 'Na volta, %A foi olhando você pelo retrovisor.', t: '%A procurou você no retrovisor. “Está quiet[o|a] aí atrás.”', o: [['“Estou pensando.”', '“Em quê?” “Em nada.” “Isso dá um trabalho”, disse %A, e abaixou o rádio para você pensar melhor.', 3, 2], ['“Estou com fome.”', 'Veio um biscoito por cima do ombro, sem ninguém tirar o olho da pista. Anos de prática.', 2, 2]] }
];
// décadas depois, com aquele adulto no carro
X.VOLTAK = { i: 'kvolta', d: 'Você contou que não estava dormindo.', m: 'da viagem em que você fingia dormir', t: 'Passaram pela mesma curva. “Aqui você sempre dormia”, disse %A. Era $y, e você ia no banco de trás.', o: [['“Eu nunca dormi.”', '%A ficou olhando para você. “O que você ouviu?” “$x.” Aí foi %A quem fechou os olhos.', 7, 4], ['Deixar assim', '“Sempre dormia”, você concordou. Alguns segredos já fizeram o serviço deles.', 4, 2, { d: 'Passaram pela curva onde você “sempre dormia”.' }]] };
X.BUS = [
  { i: 'bus', ic: '🚏', t: 'Vocês chegaram à rodoviária quarenta minutos antes. Alguém disse que era melhor. Agora são quarenta minutos de rodoviária.', o: [['Pegar a janela', 'Você ficou com a janela. %A ficou com o corredor e com o direito de lembrar disso para sempre.'], ['Dar a janela', '%A encostou a testa no vidro e só voltou a falar depois da serra. “Tem uma casa azul”, disse.', 2]] },
  { i: 'so', ic: '🚏', t: 'Rodoviária, quarenta minutos antes. Poltrona 21, janela. No 22, uma mochila com cinto.', o: [['Olhar pela janela', 'Uma casa azul no alto de um morro, com a luz acesa. Você pensou nela até a cidade seguinte.', 0, 2], ['Puxar conversa com o motorista', 'Ele faz esta linha há dezenove anos e nunca desceu na última parada. “Dizem que é bonito.”', 0, 2]] },
  { i: 'vinte', ic: '🚌', t: 'Parada de vinte minutos. O motorista disse “vinte” como quem diz “quinze”.', m: 'da parada de vinte minutos', o: [['Coxinha e suco', 'No minuto dezesseis, o ônibus ligou o motor. Foi uma corrida pelo pátio, com a coxinha para o alto, feito a tocha olímpica.', 1, 2, { $: 18 }], ['Ficar perto do ônibus', 'Ninguém desceu do degrau. Quem se atrasou foi o motorista.', 0, 1]] }
];
X.CELEB = 'Boné, óculos escuros e nome falso no posto. Ninguém reconheceu você. Doeu um pouco.';
// uma linha, anos depois. $m é o que a cena deixou
X.LEMBRA = ['%A mandou uma mensagem às onze da noite: “Lembrei $m”. A viagem foi em $y.', '“Lembra $m?”, perguntou %A. Você lembrava. Foi em $y, e parece que foi no mês passado.'];
X.CONTOU = '%A contou que, naquela viagem de $y, não estava dormindo no banco de trás. Ouviu você dizer $x.';

// ==== A AULA NO ESTACIONAMENTO. Três jeitos de ensinar, quatro frases cada: o carro morreu, sair do lugar, a baliza, a rua
X.JEITO = {
  aflito: ['“Eu não estou gritando. Estou avisando alto.”', '“Devagar. Mais devagar. Isso é parad[o|a]. Está ótimo.”', '“Essa lata é um pedestre. Respeita a lata.”', '“Olha o cachorro. Olha a moça. Olha aquela árvore, que ela é traiçoeira.”'],
  filosofo: ['“Carro morre de pressa. Gente também, mas hoje a aula é de carro.”', '“Embreagem é conversa. Você solta um pouco e escuta a resposta.”', '“Baliza é pedir licença de costas.”', '“Se errar o caminho, continua. Toda rua dá em outra.”'],
  tecnico: ['“Morreu porque faltou giro. Faltou giro porque faltou pé. E faltou pé por quê?”', '“O ponto da embreagem fica a onze milímetros. Eu medi.”', '“Estacionar é geometria. Como você ia em geometria? Então vamos devagar.”', '“Retrovisor a cada oito segundos. Cinco. Seis.”']
};
X.AULA = [
  ['Domingo, sete da manhã, estacionamento do mercado. Só vocês e um carrinho solto. Você girou a chave, tirou o pé, e %C morreu. %A disse: $f', [['Ligar de novo', 'Morreu mais duas vezes. Na quarta, vocês andaram seis metros. Os melhores seis metros do ano.'], ['Pôr a culpa no carro', '%A passou a mão no painel, para consolar o carro.']]],
  ['Agora, sair do lugar sem solavanco. $f', [['Contar até três', 'No três, o carro deu um pulo de cabrito. O carrinho do mercado saiu da frente sozinho.'], ['Fechar os olhos', '“ABRE!” Você abriu. Já estava dirigindo.']]],
  ['Duas latas de tinta viraram uma vaga. $f', [['De uma vez só', 'Entrou de primeira. %A desceu, mediu com o pé e não achou defeito. Ficou até um pouco triste.'], ['Com calma', 'Na décima primeira manobra, o carro coube. Um senhor que assistia da calçada aplaudiu.']]],
  ['Faltava a rua. A de verdade, com gente. $f', [['Ir', 'Quatro esquinas. Na última, você percebeu que %A tinha parado de segurar na porta.'], ['Pedir mais uma volta aqui', 'Vocês deram mais uma, e outra. Já era meio-dia, e ninguém queria ser {o primeiro|a primeira} a dizer que você estava pront[o|a].']]]
];
X.ENSINA = ['Domingo, sete da manhã, estacionamento do mercado. %A sentou no seu lugar, ajustou o banco três vezes e deixou o carro morrer. Você abriu a boca.', 'Agora, sair do lugar. O carro deu um pulo de cabrito.', 'Duas latas de tinta viraram uma vaga. %A olhou para as latas. As latas olharam para %A.', 'Faltava a rua. A de verdade, com gente.'];
X.ECO = ['Saiu sozinha, pronta. Quem dizia isso era $q, num estacionamento igual, em $y.', 'De novo a mesma frase, no mesmo tom. Só faltou o chaveiro.', '“Quem é que fala assim?”, perguntou %A. Você contou quem.', 'Quatro frases, quatro vezes $q. Você ouviu a sua boca se mexer.'];
X.MUDO = ['Você segurou a frase até ela passar.', 'Você apertou o próprio joelho. %A viu e foi mais devagar.', 'Você não disse nada. Pisou num freio que só existia do seu lado.', 'Você foi em silêncio, com todos os músculos.'];
X.PORTA = 'Quatro esquinas. Na última, você percebeu que tinha parado de segurar na porta.';
X.LIGOU = 'De noite, você ligou para %Q. “Quantas vezes morreu?” “Catorze.” “Com você, foram dezesseis.”';
X.LIGARIA = 'De noite, você pegou o telefone para contar %aQ. Demorou um segundo para lembrar.';

// ==== A VENDA E A VOLTA
X.ESVAZIA = 'Antes de entregar a chave, o porta-luvas. Cabem três coisas no bolso. O resto vai com o carro.';
X.FOI = 'Você ficou na calçada até não dar mais para ouvir o motor.';
X.DONO = [
  ['da neta do mecânico', 'Ela consertou tudo, menos o que você está pensando. “Esse eu deixei. É dele.”', 'f'],
  ['de um rapaz que acabou de tirar a carteira', 'Ele comprou com o primeiro salário. “É meio temperamental”, avisou, de mão no capô. Você fingiu que não sabia.', 'm']
];
X.TEM = '“Achei isto no fundo do porta-luvas.” $l. Ficou guardado esse tempo todo.';
X.TCHAU = 'Você deu dois tapinhas no capô e foi embora a pé, sem olhar. Olhou.';
// convites no diário (descoberta.js): c = o carro da pessoa; sem c, o da família
X.CONVITE = [
  c => (c ? `${c[0]} Você procurava uma caneta e abriu o porta-luvas. Ele não fechou mais.` : '🚗 Você achou uma moeda, um botão e metade de um biscoito embaixo do banco do carro da família. Ainda falta olhar o porta-luvas.'),
  (c, p) => (c && p ? `🚗 ${p} entrou no carro, bateu a porta e perguntou: “Vamos?”. Você ainda não tinha dito que ia a algum lugar.` : '')
];
})();
