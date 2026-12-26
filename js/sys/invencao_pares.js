/* BoboLife — Bancada de gambiarras (2 de 4): as combinações escritas à mão (prefixo iv_). O resto sai da gramática de invencao_txt.js.
   coisa coisa|nome|artigo|o que está escrito na caixa|o teste em casa|u: útil de verdade · j: já existia|por que o mundo precisou, décadas depois (opcional)
   {F}/{f}: quem testa, no começo ou no meio da frase · [m|f]: gênero de quem testa. Quem testa pode ter de 5 a 100 anos e qualquer parentesco. */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
B.sys.invencaoPares = `
gch vent|Guarda-Vendaval|o|A chuva vem. A chuva volta.|{F} ligou na varanda e não tomou uma gota. O vizinho da frente tomou a dele e a de vocês.||A chuva passou a cair de lado, e o vento virou item de segurança.
gch pao|Guarda-Pão|o|Pão seco em qualquer temporal.|{F} saiu no toró com o pão bem protegido. Voltou ensopad[o|a]. O pão, crocante.
gch desp|Guarda-Hora|o|Abre sozinho às sete. Esteja onde estiver.|Às sete em ponto ele abriu. {F} estava dentro do elevador, com mais seis pessoas.
gch rede|Rede de Toró|a|Durma na chuva. Por que não?|{F} ficou sequinh[o|a] por cima. A rede encheu por baixo e agora tem peixe.
gch gps|Guarda-Chuva Que Volta|o|Você esquece no ônibus. Ele pega o próximo.|{F} esqueceu na padaria, de propósito. À noite ele estava no portão, molhado e magoado.|u|Com quarenta milhões de guarda-chuvas perdidos por ano, alguém resolveu perguntar se eles não podiam voltar sozinhos.
gch chin|Chuvinelo|o|Um guarda-chuva por pé. Dedo seco, finalmente.|{F} abriu os dois e deu três passos. Foram-se um vaso, a cortina e a confiança da casa.
gch lant|Abajur de Rua|o|Chove, mas com clima.|{F} leu quatro páginas debaixo do temporal. Gostou da história. O livro não resistiu.
gch dent|Guarda-Chuva Bravo|o|Ninguém mais leva o seu por engano.|{F} foi abrir e tomou uma mordida. Agora pede licença antes.|u
gch boia|Mãe d'Água|a|Protege por cima. Se não der, protege por baixo.|{F} testou debaixo do chuveiro, com a banheirinha cheia. Chama isso de férias.||A rua enche às quintas. A prefeitura já mandou o calendário.
gch bald|Goteira Resolvida|a|O balde embaixo, o guarda-chuva em cima.|Deu certo: o balde nunca mais encheu. {F} comemorou no meio da sala alagada.
gch carr|Feira Coberta|a|Tomate nenhum merece tomar chuva.|{F} voltou com a alface seca e o cabelo escorrendo. A alface não agradeceu.|u
gch mega|Trovão Particular|o|Avise à chuva quem é que manda.|{F} gritou com a nuvem durante dez minutos. Parou de chover. Agora ninguém aguenta {f}.
gch cabi|Varal de Temporal|o|A roupa seca, mesmo com chuva.|{F} estendeu a camisa. Ela secou no sábado. Era para o casamento de quinta.
gch meia|Galocha de Bolso|a|O pé é o último a saber da chuva.|{F} pisou na poça com gosto. Depois pisou em todas as outras, por justiça.
vent pao|Ventipão|o|Cheiro de padaria na casa inteira. E na dos outros.|Às seis já tinha fila no portão. {F} não teve coragem de explicar e foi passar café.|u|O pão de verdade ficou caro. O cheiro, não: hoje se janta cheiro com manteiga.
vent chin|Chinelo a Jato|o|Suba a ladeira sem querer.|{F} ligou só o esquerdo. Rodou no lugar até acabar a pilha.
vent trav|Lado Frio|o|Os dois lados são o lado frio do travesseiro.|{F} dormiu de um lado, virou e dormiu do outro. Não devolveu.|u|O calor não vai mais embora à noite. Sobrou no mundo um único lado frio de travesseiro, e ele é invenção sua.
vent coad|Sopra-Café|o|Já chega na temperatura de quem tem pressa.|{F} ligou no três. O café saiu da xícara, da mesa e da cozinha.
vent ocul|Óculos de Estrada|os|Vento no rosto sem sair do sofá.|{F} passou a tarde de janela aberta, na cara. Diz que chegou ao litoral.
vent bici|Bicicleta com Vento a Favor|a|Vire para trás e pare de pedalar.|{F} virou o ventilador para trás e não saiu do lugar. Mas não saiu do lugar muito refrescad[o|a].
vent meia|Meia Arejada|a|Chulé é só falta de vento.|O pé de {f} ficou ótimo. Quem estava do outro lado do ventilador se mudou para o quarto dos fundos.
vent rede|Rede Perpétua|a|Balança sozinha e não pede nada em troca.|{F} deitou às duas, só para testar. São oito. Ninguém consegue chegar perto para desligar.|u
vent panp|Feijão Coletivo|o|Convida a rua inteira pelo nariz.|Apareceram quatro vizinhos, de prato na mão. Um trouxe farofa.
vent seca|Briga de Vento|a|Quente de um lado, frio do outro. No meio, você.|{F} saiu com meia cabeça escovada e a outra resfriada.
vent espe|Clipe de Banheiro|o|Cabelo ao vento toda manhã.|{F} demorou uma hora lá dentro e saiu andando em câmera lenta.|u
vent viol|Violão ao Vento|o|Toca sozinho. Você só faz a cara.|Sabe uma música só. {F} diz que já ouviu coisa pior com cachê.
vent mega|Espalha-Recado|o|Fala alto e sopra longe.|{F} pediu sal para a vizinha. Chegaram três sais, de três bairros.
pao desp|Pão das Seis|o|Acorda você pelo nariz.|{F} acordou às seis, feliz e com fome. Comeu o despertador.|u|Alarme de som foi proibido. O mundo acorda pelo cheiro, e faltava quem soubesse fazer.
pao gps|Pão Guia|o|Marque o caminho de volta. Agora por satélite.|{F} se achou direitinho. Atrás vinham seis pombos.
pao chin|Chinelo Francês|o|Crocante a cada passo.|{F} foi até o portão. Voltou descalç[o|a] e com dois cachorros.
pao trav|Travesseiro de Miolo|o|Macio como miolo. É miolo.|{F} sonhou que comia. Acordou sem fome e sem travesseiro.
pao ima|Pão Antiqueda|o|Nunca mais cai com a manteiga para baixo.|Caiu doze vezes com a manteiga para cima. Na décima terceira grudou na geladeira. Mora lá.
pao cofr|Pão-Duro|o|Guarde a moeda onde ladrão nenhum procura.|{F} escondeu doze reais e esqueceu. O café da manhã custou doze reais e um dente.
pao dent|Pão Que Revida|o|Uma refeição em pé de igualdade.|{F} mordeu o pão. O pão mordeu {f}. Deu empate.
pao coad|Café Completo|o|A manhã inteira numa peça só.|{F} bebeu o pão e mastigou o café. Pediu outro.
pao camp|Tá Quentinho|o|Toca toda vez que sai pão. Em qualquer padaria.|Tocou nove vezes antes das sete. {F} foi nas nove.|u
pao aspi|Migalha Zero|o|O pão que limpa a própria sujeira.|Engoliu as migalhas, a manteiga e a toalha de renda. A mesa nunca esteve tão limpa.
pao mola|Misto Elástico|o|Estica até a hora do almoço.|{F} deu a primeira mordida na cozinha. O resto ainda estava na padaria.
desp rede|Rede Pontual|a|Balança até as sete. Às sete, vira.|{F} dormiu como nunca e acordou no chão, às sete em ponto.|u
desp papa|Louro das Seis|o|Ele não toca. Ele comenta.|Às seis, disse “de novo essa cara?”. {F} levantou só para discutir.|u|Despertador nenhum convence mais ninguém. O mundo descobriu que só se levanta por raiva.
desp chin|Chinelada|a|Acorda como mãe acordava.|{F} levantou na primeira e pediu desculpa. Ninguém sabe do quê.
desp dent|Bate-Queixo|o|Às seis em ponto, ela começa.|A dentadura saiu andando pela mesa de cabeceira. {F} nunca mais dormiu de costas para ela.
desp panp|Feijão Pontual|o|Apita quando o feijão está pronto. E quando você está atrasado.|Às seis apitou e {f} correu para desligar o fogo. Era o despertador. À noite apitou de novo e {f} virou para o lado. Era o feijão.
desp trav|Só Mais Cinco|o|O travesseiro que já vem com soneca.|{F} apertou a soneca com a cabeça, dormindo. Vinte e duas vezes.
desp bald|Último Aviso|o|Primeiro ele toca. Depois ele vira.|{F} achou que tinha mais tempo entre uma coisa e outra.|u
desp mega|Bairro Acordado|o|Um só para a rua inteira. Economize.|Acordou {f}, o prédio da frente e um galo, que levou para o lado pessoal.
desp viol|Serenata das Seis|a|Acorde com um acorde.|O acorde era dó. Foi o que todo mundo sentiu.
desp meia|Meia-Noite|a|Avisa no pé a hora de ir para casa.|{F} estava no melhor da festa quando o pé tocou. Saiu correndo e deixou um sapato para trás.
desp cofr|Tempo É Dinheiro|o|Cada soneca custa um real.|{F} juntou para uma viagem em três semanas. Perdeu o voo.|u|Dormir virou artigo de luxo, e a soneca passou a ser cobrada por minuto.
desp bici|Despedalador|o|Só para de tocar depois de dois quilômetros.|{F} foi, desligou e voltou para a cama. De ônibus.
desp aspi|Puxa-Coberta|o|Às sete, ele leva o lençol.|Levou o lençol, uma meia e o fim do sonho. {F} levantou para buscar a meia. Funciona.|u
desp gps|Tô Chegando|o|Calcula o atraso e já entrega a desculpa.|{F} chegou vinte minutos depois, com uma história ótima sobre um cavalo na pista.|u|O mundo ficou tão pontual que uma boa desculpa passou a valer ouro.
desp cont|Segunda Não|o|Pule a segunda-feira.|{F} apertou com toda a força. Continuou segunda, só que com o volume mais alto.
desp camp|Visita das Sete|a|Você não levanta para o alarme. Para a porta, levanta.|{F} abriu a porta de pijama três dias seguidos. No quarto dia tinha gente.
desp espe|Hora da Verdade|a|Toca, acende e mostra a sua cara.|{F} viu e voltou a dormir, por segurança.
rede gps|Rede Que Acha Sombra|a|Ela procura. Você só deita.|{F} dormiu no quintal e acordou na varanda da vizinha. Sombra ótima, por sinal.|u|Sobraram onze árvores grandes na cidade, e a rede é a única que sabe onde elas estão.
rede bici|Pedala Que Eu Durmo|o|Um pedala, o outro descansa. Combinem antes.|Não combinaram.
rede carr|Sesta de Feira|a|Faça a feira deitado.|{F} foi empurrad[o|a] por três ruas e voltou com um pastel no peito, sem ter acordado.
rede viol|Moda de Rede|a|Cada balanço, um acorde.|Saiu uma música triste, lenta, de seis minutos. {F} chorou, mas não levantou.
rede mola|Salta-Sesta|o|Dorme embaixo, acorda em cima.|{F} foi dormir na varanda e acordou no telhado, muito descansad[o|a].
rede boia|Domingo|o|É só isso mesmo.|{F} entrou às dez da manhã e ainda não saiu. De vez em quando chega um bilhete pedindo gelo.|u|A semana passou a ter seis segundas. Alguém lembrou que o domingo já tinha sido inventado, e dava para comprar.
rede trav|Cama|a|Você não vai acreditar.|{F} deitou, dormiu oito horas e disse que já conhecia.|j
rede ima|Rede Sem Parede|a|Pendura em qualquer geladeira.|{F} dormiu entre a geladeira e o fogão. Acordou com um ímã de pizza na testa.
rede dent|Rede Carnívora|a|Só para quem levanta na hora.|{F} cochilou dez minutos a mais. Foi um dedinho de nada.
gps chin|Chinelo Que Volta|o|O esquerdo sempre sabe onde está o direito.|O par estava embaixo do sofá. O chinelo mandou {f} fazer o retorno no tapete e virar à direita na mesinha.|u
gps papa|Louro Guia|o|“É ali. Não, ali. Ali!”|{F} levou a manhã inteira até a padaria da esquina. Chegou. Chorando, mas chegou.
gps carr|Carrinho Decidido|o|Vai direto ao que você veio comprar.|{F} ia disfarçando para o pastel. O carrinho deu meia-volta e parou no chuchu.
gps dent|Sorriso Rastreado|o|Nunca mais pergunte onde deixou os dentes.|Estava no copo. Sempre está no copo. {F} agradeceu mesmo assim.
gps vass|Vassoura Executiva|a|Varre com rota.|“Você chegou ao seu destino”, disse ela, depois de vinte minutos de corredor. Era a pá.
gps ocul|Óculos Que Se Acham|os|Perdeu? Eles se acham.|Estavam na testa de {f}. Eles já sabiam, e ficaram esperando.|u|Ninguém mais lembra onde deixa nada. Os óculos lembram, e fazem questão de comentar.
gps meia|Meia Fiel|a|O par nunca mais some na máquina.|Descobriu-se para onde vão as meias. {F} viu o mapa, dobrou e não quis falar no assunto.|u
gps cofr|Cadê Meu Dinheiro|o|Veja no mapa para onde foi o seu mês.|{F} abriu o mapa. Era uma linha reta até a padaria.|u
gps trav|Sonho com Endereço|o|Você dorme, ele anota por onde andou.|{F} sonhou com a escola antiga outra vez. “Recalculando”, disse o travesseiro, a noite toda.
gps viol|Violão Que Acha o Tom|o|Perdeu o tom? Faça o retorno.|{F} cantou. “Faça o retorno”, disse o violão, do começo ao fim.
gps aspi|Garimpeiro de Sofá|o|Acha o que o sofá engoliu.|Voltou com vinte e sete reais em moeda, um brinco e três controles remotos. {F} só tinha um.|u
gps mega|Copiloto de Domingo|o|Ensina o caminho gritando, do banco de trás.|{F} respondeu “EU TÔ VENDO” oito vezes e passou da entrada.
chin ima|Casal Unido|o|Um não vai sem o outro.|{F} foi até o portão pulando, de pés juntos. O par está muito bem.
chin lant|Dedinho Vivo|o|Ilumina a quina da cama antes do seu dedinho.|{F} viu a quina. Viu muito bem. Acertou do mesmo jeito.|u
chin mola|Pula-Poça|o|Poça nenhuma é páreo.|{F} pulou a poça, a calçada e o muro. Está bem. Está no quintal do vizinho.
chin mega|Mãe a Distância|a|Avisa que vai. E vai.|{F} ouviu “EU VOU AÍ, HEIN” e arrumou o quarto. Depois arrumou o quarto dos outros.|u|Ninguém mais obedece a máquina nenhuma. Com uma exceção, de tira de borracha.
chin vass|Faxina Andando|a|Varre enquanto você procura o celular.|A casa ficou limpa em cinco minutos. O celular estava na mão de {f}.|u
chin calc|Dez Mil Passos|os|Conta todos e não elogia nenhum.|{F} deu trezentos passos. O chinelo mostrou: “até a geladeira não vale”.|u
chin trav|Pantufa de Segunda|a|Para quem levanta, mas não acorda.|{F} andou pela casa até as dez. Só então acordou, na cozinha, com um sanduíche pronto.
chin boia|Chinelo Anfíbio|o|Da areia para o mar sem afundar o pé.|Os pés boiaram muito bem. {F}, de cabeça para baixo, confirmou com o polegar.
chin dent|Mordelo|o|Barata nenhuma vai rir de você.|A barata viu e fechou a porta por dentro. {F} dormiu tranquil[o|a].|u|As baratas aprenderam a ler. Agora é preciso alguma coisa que elas respeitem.
chin esco|Escova-Calçada|a|Ande. A rua agradece.|{F} foi comprar leite e deixou quatro quarteirões brilhando. O leite, esqueceu.
papa mega|Vizinha|a|Sabe de tudo e conta alto.|Em uma tarde, a rua inteira soube a senha do Wi-Fi e a idade verdadeira de {f}.
papa calc|Louro Contador|o|Dá o pé e o total.|{F} perguntou quanto é sete vezes oito. “Pergunta outra”, disse o papagaio.
papa espe|Espelho, Espelho Louro|o|Pergunte. Ele responde.|{F} perguntou. Os dois ficaram um tempo calados. “Bonita camisa”, disse o papagaio.
papa cont|Louro Muda Canal|o|Obedece à voz. À dele.|{F} pediu o jornal. Ele pôs a novela e mandou fazer silêncio.
papa camp|Porteiro de Pelúcia|o|Diz quem é antes de você abrir.|“É aquela sua tia”, avisou, bem alto. A tia de {f} ouviu do outro lado da porta.|u
papa radi|Rádio Palpite|a|Toca a música e dá opinião.|{F} pediu uma romântica. Ele disse que já tinha avisado sobre aquela pessoa.
papa trav|Conselheiro de Cabeceira|o|Ouve o dia inteiro. Repete a noite inteira.|{F} desabafou às onze. À uma, ouviu tudo de volta, com comentários.|u|Terapia ficou cara e com fila de dois anos. O papagaio atende na hora e só cobra bateria.
papa cofr|Precisava?|o|O cofrinho que pergunta antes.|“Precisava?”, disse ele, olhando a sacola. {F} foi devolver duas blusas e um liquidificador.|u|O mundo quebrou de tanto comprar. O remédio, dizem os economistas, era alguém perguntando “precisava?” na hora certa.
papa capa|Garupa Opinativa|a|Companhia na moto, palpite na curva.|{F} deu a volta no quarteirão a vinte por hora. “Doido”, disse o papagaio, o trajeto todo.
papa dent|Louro de Boca Cheia|o|Agora ele também mastiga as palavras.|Falou muito bem. {F} é que não conseguiu olhar por muito tempo.
papa coad|Louro no Terceiro Café|o|Dois dedos de prosa, sem parar para respirar.|Contou a vida, a sua vida e a vida do vizinho antes de {f} achar o açúcar.
panp radi|Chiado|o|Metade música, metade feijão.|{F} dançou vinte minutos ao som da válvula. O feijão queimou no refrão.
panp capa|Medo de Panela|o|Para quem cresceu ouvindo a história da panela da tia.|{F} cozinhou de capacete, atrás da porta, mexendo com um cabo de vassoura. Feijão ótimo.|u
panp mola|Feijão Surpresa|o|Sai da panela na hora certa.|O feijão subiu. {F} acredita que desce até quinta.
panp trav|Dormir Sob Pressão|o|Para quem só rende assim.|{F} sonhou com prazo e acordou com tudo entregue.|u|Inventaram a jornada noturna obrigatória. Dormindo.
panp bici|Bicicleta a Feijão|a|Quem cozinha não pedala.|{F} subiu a ladeira sem suar e chegou com o almoço pronto.|u|Acabou a gasolina, a pilha e a paciência. Sobrou feijão.
panp cont|Fogo do Sofá|o|Desligue o feijão sem levantar.|{F} desligou a panela da sala, de longe. Depois sentou em cima e ligou de novo.|u
panp ocul|Tudo Embaçado|o|Veja o mundo como quem acabou de abrir a panela.|{F} não enxergou nada e achou a família toda mais bonita.
panp cofr|Poupança Sob Pressão|a|Apita se você chegar perto.|{F} só queria conferir o saldo. O apito foi ouvido na outra rua.
viol vass|Rock de Corredor|o|Todo mundo já tocou vassoura. Agora sai som.|{F} varreu a casa inteira em quarenta minutos e pediu bis.|u
viol mega|Luau Não Autorizado|o|Ninguém vai conseguir pedir para tocar mais baixo.|{F} só sabia três acordes. Agora o bairro também sabe.
viol cont|Violão com Botão de Mudo|o|O presente ideal para quem mora junto.|{F} tocou a tarde toda. Ninguém reclamou. Ninguém contou para {f}.|u|Votaram a lei do silêncio definitivo, e só um violão no mundo já vinha pronto.
viol camp|Serenata de Portão|a|Quem chega já chega cantando.|O entregador apertou, cantou, gostou e apertou de novo. {F} aplaudiu da janela. A pizza esfriou.
viol cofr|Caixinha do Artista|a|Toque. Se for bom, pinga.|{F} tocou duas horas e pingou uma moeda. Era d[ele|ela] mesm[o|a].
cabi mola|Cabide Que Devolve|o|Joga a camisa no seu peito.|{F} se vestiu em quatro segundos e caiu em cinco.
cabi trav|Durma em Pé|o|O descanso de quem espera ônibus.|{F} cochilou três ônibus pendurad[o|a] atrás da porta. A camisa amanheceu passada.|u|As casas encolheram até não caber mais a cama. A parede, por enquanto, ainda cabe.
cabi seca|Passa-Pendurado|o|Sai do varal direto para a festa.|Secou em dez minutos. Encolheu também. {F} deu a camisa para o cachorro, que ficou elegante.|u
cabi meia|Armário de Um Pé Só|o|O luxo que a meia nunca teve.|{F} pendurou doze meias, uma a uma, e ficou olhando. Ninguém quis interromper.
cabi espe|Provador de Porta|o|Vista sem vestir.|{F} pôs a cabeça em cima da camisa e gostou. Usa assim. Não sai mais de trás da porta.
vass radi|Forró de Faxina|o|Só toca enquanto você varre.|{F} parou para beber água e o silêncio entregou.|u|Descobriram que faxina com música rende o dobro, e a música sem faxina foi taxada.
vass lant|Varre-Verdade|a|Mostra o que foi parar debaixo do tapete.|{F} acendeu, olhou embaixo do sofá, apagou e não contou para ninguém o que viu.
vass aspi|Empate Técnico|o|A vassoura e o concorrente, enfim em paz.|Um junta, o outro suga, e os dois se olham torto. {F} só levanta o pé.
vass bici|Pedalimpa|a|Passeie. O chão agradece.|{F} varreu seis quarteirões sem querer. No sétimo, já tinha gente esperando no portão.|u
vass esco|Escova Família|a|Uma escovada e pronto: todo mundo.|{F} escovou os dentes da casa inteira de uma vez. Foi rápido. Foi íntimo demais.
vass trav|Faxina Deitada|a|Varra sem levantar.|{F} varreu dormindo. De manhã o quarto estava um brinco, e {f}, embaixo da cama.
vass ima|Acha-Agulha|o|Agulha, tarraxa, clipe: tudo sobe.|Achou três brincos e um parafuso. Agora ninguém em casa senta tranquilo.|u
vass dent|Vassoura Que Mastiga|a|O pó não volta. Nunca mais.|Comeu o pó, um botão e meio tapete. {F} foi buscar a outra metade e desistiu.
ima cont|Fica Aí|o|O controle que não some mais.|Gruda na televisão e de lá não sai. Agora {f} levanta para mudar de canal, como em 1980.|u
ima cofr|Cofre Atraente|o|Puxa a moeda de quem passar.|Juntou quarenta reais numa tarde. As visitas de {f} saíram mais leves.
ima meia|Casamento de Meia|o|Os pares se acham sozinhos na gaveta.|{F} jogou vinte meias na gaveta e fechou. Casaram-se todas. Sobrou uma. Sempre sobra uma.|u|O último par completo do mundo foi leiloado. As outras meias precisavam de ajuda para se encontrar.
ima dent|Dentadura Firme|a|Não cai nem no espirro.|{F} foi beber água, abriu a geladeira e ficou.
ima carr|Carrinho Social|o|Nunca mais faça feira sozinho.|Grudou em outros três. {F} voltou com a feira de quatro famílias.
ima capa|Capacete Que Atrai|o|Sempre bem acompanhado.|{F} passou pela cozinha e saiu com duas panelas, um ralador e a tampa do bule.
lant ocul|Farol de Leitura|o|Leia na cama sem acender a luz.|{F} leu até as três. Cada vez que olhava para o lado, para ver se estava incomodando, incomodava.|u
lant capa|Capacete de Mina|o|Luz na testa, mãos livres.|{F} achou ótimo e disse que já tinha visto um igual. Todo mundo já tinha visto um igual.|j
lant trav|Cabana de Coberta|a|Leia escondido, como quem tem hora para dormir.|{F} leu até as duas. De manhã pediu desculpa a todos, por hábito.|u
lant mega|Quem Tá Aí?|o|Luz na cara e voz grossa.|{F} gritou “PARADO AÍ” para um vulto na geladeira. Era o reflexo. Os dois levaram susto.
lant dent|Sorriso Aceso|o|Ninguém mais sai escuro na foto.|{F} sorriu no corredor, no escuro. Duas pessoas não passam mais pelo corredor.||A rua ficou sem poste, e sorrir passou a ser questão de segurança.
trav mega|Prova do Ronco|a|Grava o ronco e devolve.|{F} jurou que não ronca. O travesseiro tocou a prova às sete, no café, para todos.|u
trav aspi|Cabeça Vazia|a|Suga a preocupação enquanto você dorme.|{F} acordou leve, sem uma preocupação e sem a senha do banco.|u|O mundo começou a pensar demais, às três da manhã, todo mundo junto.
trav capa|Capacete Dormitório|o|Cochile na janela do ônibus sem medo.|{F} bateu a cabeça no vidro nove vezes e não acordou. O vidro é que trincou.|u|As viagens de casa até o trabalho chegaram a cinco horas. O capacete virou parte do uniforme.
trav calc|Carneiro Contado|o|Ele conta. Você dorme.|O travesseiro chegou a 4.112. {F} ficou acordad[o|a], para saber o total.
trav cofr|Banco do Colchão|o|A poupança de antigamente, agora com fronha.|{F} dormiu em cima de oitocentos reais. Teve oitocentos reais de insônia.|u|Os bancos fecharam numa sexta. Na segunda, o mundo procurou o travesseiro.
trav cont|Desliga-Cabeça|o|Para parar de lembrar daquela conversa.|{F} apertou e veio o silêncio. Apertou de novo, para conferir, e voltou tudo, desde o começo.|u
trav radi|Fronha FM|a|Só você ouve. Quem dorme do lado também.|{F} dormiu com o jogo e acordou torcendo para o outro time.
bici seca|Secador a Pedal|o|Cabelo pronto, exercício feito.|{F} secou o cabelo, suou e precisou lavar o cabelo.
bici coad|Café de Duas Rodas|o|Coa enquanto você pedala.|Passou o café e passou da rua. {F} chegou atrasad[o|a] e acordadíssim[o|a].|u
bici mola|Quebra-Mola|o|A lombada é que sente.|{F} passou por nove lombadas. Depois voltou pelas nove, de propósito.|u
bici boia|Pedalinho|o|Esse nome já tinha dono. A ideia também.|{F} deu três voltas na represa e perguntou se não tinha em formato de cisne.|j
bici radi|Som de Carro, Sem Carro|o|Passe devagar na frente de casa.|{F} passou três vezes na mesma rua, bem devagar, de cotovelo para fora de uma janela que não existe.
bici mega|Sai da Frente|o|Buzina com vocabulário.|“COM LICENÇA, MEU AMOR”, gritou a bicicleta. {F} pediu desculpa a nove desconhecidos.
seca meia|Meia Recém-Nascida|a|Todo dia, meia saída do sol.|{F} calçou e ficou dez minutos sem falar nada. Depois pediu a outra.|u|O inverno passou a durar uma semana, e é essa semana que ninguém aguenta.
seca pao|Torrada de Salão|a|Torra e dá volume.|{F} comeu uma torrada com muito brilho e um caimento lindo.
seca papa|Louro Natural|o|Seca o cabelo e conta a vida dos outros.|{F} saiu com o cabelo pronto e sabendo de três separações.|u|Os salões ficaram silenciosos, com robôs. Sentiu-se falta de alguma coisa que ninguém sabia dizer o que era.
seca capa|Salão de Moto|o|Do banho para a festa, já com escova.|{F} chegou penteadíssim[o|a]. A viseira chegou derretida.
seca bald|Toró de Verão|o|Molha e já seca.|{F} tomou o balde, tomou o vento quente e disse que tinha pagado caro por isso numa viagem.
coad garr|Café de Quinta|o|Passa na segunda. Na quinta ainda está quente.|{F} tomou na quinta. O nome estava certo.|u
coad meia|Coador da Vó|o|Meia nova. Palavra de honra.|O melhor café que {f} já tomou. Até alguém contar.
coad mega|Só Depois do Café|o|Grita “agora não” por você até a segunda xícara.|Salvou duas amizades de {f} só na segunda-feira.|u|Falar com alguém antes das nove passou a dar multa.
coad bald|Uma Xícara Só|a|A medida honesta de quem diz “só uma”.|{F} tomou uma. Já lavou a casa, a calçada e o carro do vizinho.|u|O café acabou no mundo todo, menos em quem já tinha tomado aquela xícara.
coad ocul|Filtro Social|o|Coa a conversa e só deixa passar o que presta.|{F} passou o almoço de família em silêncio, sorrindo.|u|São quarenta mil notícias por dia. Precisava passar por um pano.
coad esco|Bom Dia Completo|o|Café e escova num gesto só.|{F} está acordadíssim[o|a] e com os dentes marrons. Sorri para todo mundo.
ocul calc|Óculos de Mercado|os|Mostram o preço por quilo de tudo. Tudo.|{F} olhou para a família em volta da mesa e fez uma conta em silêncio.|u
ocul espe|Nuca à Vista|a|Veja quem está falando de você.|{F} viu. Agora almoça de costas para a parede.
ocul cont|Pausa na Cara|a|Pausa a pessoa que está falando.|Não pausa. Mas {f} apertou com tanta força que a pessoa parou.|u|As pessoas passaram a falar em velocidade 2x. Faltava um botão.
ocul mola|Olho Maior Que a Barriga|o|Chega à sobremesa antes de você.|{F} viu o pudim lá da sala. Os óculos chegaram primeiro.
ocul dent|Cara Pronta|a|Deixe em casa e saia.|{F} esqueceu na mesa. A visita deu bom-dia, conversou meia hora e foi embora satisfeita.|u|Reunião passou a ser obrigatória até para quem não tem nada a dizer.
camp dent|Cuidado com a Porta|o|A campainha que morde vendedor.|Morde visita também. {F} não vê problema.|u
camp cont|Não Tem Ninguém|o|Desligue a visita à distância.|{F} apertou e a visita foi embora. Levou o bolo.|u
camp bald|Toque e Descubra|o|Só funciona uma vez por pessoa.|{F} tocou. Descobriu.
camp mega|Já Vai!|o|Responde por você, do banheiro.|Gritou “JÁ VAI” com tanta convicção que a pessoa esperou duas horas. {F} nem estava em casa.|u|Ninguém mais abre a porta para ninguém, mas todo mundo sente falta de um “já vai”.
camp cofr|Pedágio de Visita|o|Tocou, pagou.|{F} juntou o gás do mês. A família parou de aparecer. {F} ainda não decidiu se é defeito.|u
bald calc|Goteira Honesta|a|Mostra em reais quanto o conserto já custou.|{F} puxou uma cadeira e ficou olhando subir. Depois chamou gente.
bald radi|Acústica de Banheiro|a|Cante bem em qualquer lugar.|{F} cantou com a cabeça dentro do balde e se emocionou. Do lado de fora não deu para entender.
espe mega|Você Consegue!|o|O espelho que torce por você.|{F} saiu do banheiro pront[o|a] para tudo e lembrou que era domingo.|u|Faltou gente para elogiar gente. Um espelho aos gritos cobria a demanda.
espe calc|Idade Real|a|Olha para você e faz a conta.|{F} leu o número e virou o espelho para a parede. Agora a parede tem 94.
espe cofr|Vaidade a Prazo|a|Um real por olhada.|{F} faliu antes da festa.|u
espe dent|Bom Dia Sincero|o|Sorri de volta, queira você ou não.|{F} fechou a cara. O espelho continuou sorrindo. {F} tapou com uma toalha.
calc carr|Carrinho Assustado|o|Soma enquanto você põe.|{F} pôs um queijo. O carrinho deu ré.|u|Os preços passaram a mudar entre a prateleira e o caixa. Só um carrinho no mundo sabia ter medo na hora certa.
calc cofr|Falta Muito|o|O cofrinho que diz a verdade.|{F} pôs uma moeda. “Faltam 41 anos”, disse o porco.
calc mega|Racha-Conta|o|Anuncia bem alto quem comeu mais.|A mesa ficou muda. {F} comeu três bolinhos a mais, e agora é público.|u
calc cont|Horas de Sofá|as|Soma tudo o que você já assistiu.|{F} viu o total do ano e trocou a pilha, para ver se era erro. Não era.
capa mola|Cabeçada Amiga|a|Bateu, voltou.|{F} bateu no armário, no teto, no armário e no teto. Dor nenhuma. Foram vinte minutos.
capa camp|Lembrei!|o|Para quem bate na testa quando lembra.|Às cinco e dez, dlim: {f} lembrou do forno.
carr mega|Olha o Que Ele Comprou|o|Narra a sua compra para a rua.|“QUATRO CEBOLAS E UM DOCE ESCONDIDO!” {F} entrou em casa de cabeça baixa.
carr mola|Carrinho Saltitante|o|Sobe escada sozinho.|Subiu os três andares com folga. Os ovos ficaram no segundo.|u
carr aspi|Compra Por Impulso|a|Passou perto, já é seu.|{F} saiu para comprar alho. Voltou com dois melões, uma bacia e o boné de um senhor.
esco mega|E o Fundo?!|o|A escova que cobra.|“E O FUNDO?!”, gritou ela. {F} escovou o fundo. Era a primeira vez no fundo.|u
esco radi|Escova FM|a|Toca até completar dois minutos.|{F} escovou ao som de um samba e cuspiu no refrão.|u
esco dent|Lava-se Sozinha|a|Escova, enxágua e se guarda.|A dentadura fez tudo e foi dormir. {F} ficou na pia, sem função.|u|O mundo chegou aos cento e dez anos de idade, com dente para cuidar e sem paciência para cuidar.
boia mega|Boia da Mãe|a|“NÃO VAI PRO FUNDO!”|{F} estava com água no joelho. “VOLTA”, gritou a boia. {F} voltou.|u|O mar avançou três quarteirões, e alguém tinha que gritar com ele.
boia cofr|Reserva Flutuante|a|Para quando as contas chegarem ao pescoço.|{F} jogou na água. Boiou. É o primeiro investimento da casa que não afunda.|u
boia panp|Boia Quente|a|Almoço dentro d'água.|{F} comeu feijão na parte funda e boiou muito mais que o normal.
mega meia|Já Deu|a|A meia avisa quando é hora de lavar.|Avisou na sala, com visita, no volume máximo. {F} foi lavar.|u|A água ficou cara demais para lavar o que ainda não precisa. Só faltava a roupa avisar.
mega dent|Boca Grande|a|Fala o que você só pensou.|{F} só pensou. Ela falou. O almoço acabou às 12h20.
mega cofr|Porco Escandaloso|o|Grita quando alguém mexe.|{F} tirou dois reais para o pão. O prédio inteiro já está sabendo.|u
mega garr|Tem Café Novo|o|Avisa todo mundo na hora em que passa.|Vieram quinze pessoas, e nenhuma morava ali. {F} ficou sem café.|u
mola meia|Meia Que Não Desce|a|Nunca mais escorre para dentro do sapato.|Parou no joelho, como prometido. À noite parou no pescoço.|u
mola cont|Vai e Volta|o|Jogue longe de raiva. Ele volta.|O time perdeu, {f} jogou e ele voltou. {F} tem um galo na testa e respeito pelo aparelho.
aspi meia|Cadê a Outra?|a|Busca a meia embaixo da cama.|Achou a meia, a irmã da meia e uma terceira que não é de ninguém da casa. Fez-se um silêncio.|u
aspi cofr|Porco Guloso|o|Economiza sozinho, sem perguntar.|Comeu as moedas do sofá e as da bolsa de {f}. Está com 212 reais e não devolve.
aspi dent|Come-Tapete|o|Limpa e mastiga trinta vezes.|Comeu o tapete da sala com calma e boas maneiras. {F} esperou ele terminar.
cont meia|Troca com o Dedão|a|A mão fica no pote de pipoca.|{F} teve cãibra e viu quarenta canais.|u
cont dent|Morde e Muda|a|Um canal por mordida.|{F} comeu um torresmo e assistiu a seis programas.
meia cofr|Pé-de-Meia|o|O nome já existia. Faltava o produto.|{F} guardou trezentos reais lá dentro e anda mancando, com orgulho.|u|A aposentadoria passou para os noventa e cinco. O mundo procurou um pé-de-meia, e alguém tinha feito um.
meia garr|Pé-Quente|o|O seu time nunca mais perde.|{F} assistiu ao jogo de pé quente. Foi três a zero, para o outro.
dent radi|Dentadura FM|a|Abriu a boca, tocou.|{F} bocejou na fila do banco. Era um bolero. A fila dançou.|u|O fone de ouvido foi proibido por falta de educação. A música precisava sair por algum lugar.
garr radi|Café com Notícia|o|Os dois quentes, os dois fortes.|{F} ouviu a manchete, levou um susto e queimou a língua. Está muito bem informad[o|a].`;
})();
