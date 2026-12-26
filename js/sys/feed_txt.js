/* BoboLife — o Bobogram por dentro: textos (rd_). CARREGAR ANTES de feed.js. Só acrescente no fim das listas: o save guarda a posição.
 {ele|ela} quem publica · [o|a] você · <o|a> a outra pessoa · $n quem publica · $e/$E você · $q a outra pessoa · $t cargo · $i $k $y $z números · $s assinatura · $m o que você é da pessoa · $v como ela te chama · $V como você a chama
 Publicação: ['fundo:emojis', texto, resposta sua?, o que a pessoa devolve?, marca?]. Sem cena, a frase vira cartaz. */
'use strict';
(function () {
const B = window.B, T = B.sys.feedTxt = {};
// as vozes (ti tia, pe pé, mo motivação, su some e volta, co corporativo, ri rifa, in indireta, jo jovem, bu busca, bi tartaruga, ra resenha, ca câmera, cz cozinha).
// f: o fio, na ordem, a vida inteira · c: o que escreve na foto dos outros · r: respostas prontas · o resto: quando a vida dela muda, ou a sua (u…)
T.V = {
 ti: {
 f: [['festa:🎂', 'bom dia a todos. como faz para apagar. $s'],
 ['sala:💡', 'foto do batizado. $s', 'Saiu só o teto, $V.', 'mas foi nesse teto. $s'],
 ['', 'quem está vendo isto. é todo mundo ou só a família. $s', 'Todo mundo, $V.', 'então boa tarde a todo mundo. $s'],
 ['festa:👍', 'natal. todos lindos. $s', 'É o seu dedo.', 'atrás do dedo estão todos lindos. $s'],
 ['', 'parem de me dar parabéns. o meu é em agosto. $s', 'Parabéns, $V!', 'obrigada meu bem. é em agosto. $s'],
 ['', 'aprendi a tirar o maiúsculo. $s', 'Aprendeu nada.', 'aprendi sim, mas ele volta. $s'],
 ['mesa:🍰', 'meu pavê do ano passado. o deste ano ficou igual então não tirei foto. $s'],
 ['', 'a vizinha disse que ninguém mais usa isto aqui. então posso falar. o pavê é de pacote. $s', 'EU SABIA.', 'todo mundo sabia. eu é que não sabia que sabiam. $s']],
 c: ['parabéns $e. beijo. $s', 'liguei e ninguém atendeu. $s', 'quem é esse no fundo. $s', 'lindo. puxou o nosso lado. $s'],
 r: [['Está tudo em maiúsculo, $V.', 'onde. $s'], ['Me liga que eu explico.', 'já liguei. atendeu um moço. muito educado. $s'], ['Quem é aquele de azul?', 'é o botijão. $s']],
 cas: 'casei. com $q. <ele é bom|ela é boa>. $s', net: 'sou avó. $q. é a minha cara. $s', apo: 'me aposentei. agora vou comentar mais. $s', niv: '$i anos. não precisa ligar. mas liguem. $s',
 ufl: 'nasceu $q. é a cara do avô. mentira, é <lindo|linda>. $s', uej: '$m agora é $t. não sei o que faz mas faz bem. $s', upz: '$e voltou para casa. ninguém pergunte nada. tem bolo. $s', uap: '$e se aposentou. já me ligou quatro vezes hoje. $s' },
 pe: {
 f: [['praia:🦶🦶', 'Escritório.', 'E a unha?', 'De férias também.'],
 ['sala:🦶🦶📺', 'Reunião importante.', 'Quem está ganhando?', 'O sofá.'],
 ['sala:🦶🩼', 'Caí do escritório.', 'Que horror! Como foi?', 'A rede virou. O outro pé viu tudo.'],
 ['praia:🦶🦶👣', 'Contratei um estagiário.', 'De quem é o pezinho?', 'Dele mesmo. É muito esforçado.'],
 ['rua:🩴', 'Onze anos juntos. Arrebentou na faixa de pedestre.', 'Ele viveu bem.', 'Viu três praias e um batizado.'],
 ['festa:👞👞', 'Casamento. Os dois estão sofrendo.', 'Tira o sapato.', 'Tirei. Pediram para eu pôr.'],
 ['sala:🧦', 'Inverno. Um dedo já está vendo o mundo.', 'Compra meia nova.', 'Ele ia sentir falta da vista.'],
 ['praia:🦶🦶', 'Mesma rede, mesmo pé. O joelho mandou lembranças.', 'Bonito arco.', 'Obrigado. Ninguém nunca tinha falado do arco.']],
 c: ['👍 (foi sem querer)', 'Bonito. Faltou o pé.', 'Boa. E o chão, é frio?', 'Curti com o dedão.'],
 r: [['Que vista.', 'Do outro lado é melhor, mas o pé não deixa ver.'], ['Você tem outras fotos?', 'Tenho. Do outro pé.'], ['Bonito arco.', 'Obrigado. Reparo é coisa rara.']],
 cas: ['festa:👞👠', 'Assinado.'], fil: ['sala:🦶👣', 'Filial.'], pro: ['sala:👞👞', 'Sapato novo. $T.'], apo: ['praia:🦶🦶', 'Escritório, agora em tempo integral.'],
 ufl: ['sala:👣', 'Visitei $q. O pé é do nosso lado.'], umd: ['rua:🦶📦', 'Mudança de $e. Não sinto mais o esquerdo.'] },
 mo: {
 f: [['ceu:🌅☕', '4h58. Enquanto você dorme, eu já estou acordad{o|a} olhando para a parede.', 'Que parede?', 'A da sala. É muito boa.'],
 ['ceu:💪📅', 'Dia 1 do desafio dos 30 dias.', 'Desafio de quê?', 'Isso a gente vê no caminho.'],
 ['ceu:💪📅', 'Dia 3 do desafio dos 30 dias.', 'E o dia 2?', 'O dia 2 foi interno.'],
 ['', 'O seu único concorrente é você. Perdi de novo.', 'Pede revanche.', 'Amanhã, 4h58.'],
 ['rua:🛗🤕', 'Cair faz parte. Levantar faz parte. A escada rolante do mercado não devia fazer parte.', 'Você está bem?', 'Mais forte. E com um tênis só.'],
 ['ceu:🌅🚽', '4h58. Hoje não foi disciplina.', 'Foi o quê?', 'Dois copos de água às onze.'],
 ['ceu:💪📅', 'Dia 4. Eu disse que não desistia.', 'Eu estava aqui no dia 1.', 'Eu sei. Foi por você que eu não apaguei.']],
 c: ['Respeita o processo.', 'Isso é mentalidade.', 'Saiu da zona de conforto. Eu vi.', 'Ninguém vê os bastidores. 👏'],
 r: [['Vai dormir.', 'Dormir é para quem tem sono. Estou com muito sono.'], ['Amanhã eu começo também.', 'Amanhã eu também.'], ['Precisava ler isso hoje.', 'Eu precisava escrever.', 'bem']],
 cas: 'Dia 1 do desafio do resto da vida.', fil: 'Agora às 4h58 somos dois. $q está ganhando.', job: 'Disseram que eu não ia conseguir. Depois disseram que a vaga era minha. Eram pessoas diferentes. $T.', dem: 'Quando uma porta se fecha, veja se você não esqueceu o casaco lá dentro. Esqueci.', apo: '4h58. Não tenho nada para fazer. Já fiz.', niv: '$i anos. O corpo pediu para eu parar de gritar “vamos”.',
 udm: '$e, eu acredito em você. Eu e a parede.', upo: '$e agora é $t. Eu dizia “respeita o processo”. O processo respeitou.' },
 su: {
 f: [['ceu:🚪', 'Decidi me afastar daqui para cuidar de mim. Quem quiser, tem o meu número.', 'Volta!', 'Ok.'],
 ['', 'Voltei. (Foram quatro dias.)', 'Nem percebi que você tinha saído.', 'Eu demorei a perceber também.'],
 ['ceu:🚪', 'Agora é sério. Vou sair da rede. Não me procurem.', 'Tudo bem.', 'Podem procurar um pouco.'],
 ['', 'Ninguém procurou. Voltei.', 'Eu ia procurar na quinta.', 'Foi por um dia, então.'],
 ['ceu:🚪🧳', 'Despedida definitiva. Obrigad{o|a} por tudo. Domingo eu explico.', 'Boa viagem!', 'Não vou viajar. Vou ficar no sofá sem o celular.'],
 ['', 'Alguém salvou a minha despedida de $k? Ficou boa. Queria usar de novo.', 'Tenho o print.', 'Eu sabia que podia contar com você.'],
 ['ceu:🎂', 'Hoje faz um ano que saí da rede.', 'E como está sendo?', 'Muito bom. Recomendo. Entro aqui só para recomendar.']],
 c: ['Não estou mais aqui, mas parabéns.', 'Vi sem querer.', 'Voltei só para comentar isto.', 'Último comentário. Lindo.'],
 r: [['Fica bem. Estou aqui se precisar.', 'Obrigad{o|a}. De verdade. Quinta eu te ligo.', 'soc'], ['Fica!', 'Ok.'], ['A rede fica mais triste sem você.', 'Eu li isso e pus a mala no chão.']],
 cas: 'Casei. Não contei aqui porque eu não estava aqui.', pro: 'Virei $t. Pediram por escrito para eu não sumir.', dem: 'Agora vou ter mais tempo para a rede. Sinto muito por todos nós.', niv: '$i anos. Saí para soprar a vela e voltei.',
 ucs: 'Voltei só para dizer que $e casou. Já estou saindo.', ufm: '$e, também sou de sumir. Some aqui em casa no domingo.' },
 co: {
 f: [['mesa:🍞', 'Ontem o meu pão caiu com a manteiga para baixo. O que isso me ensinou sobre liderança: (1/14)', 'E o pão?', 'Comi. Isso se chama cultura organizacional.'],
 ['', 'Recusei um aumento hoje. Ninguém tinha oferecido, mas é bom treinar.', 'Quanto você recusou?', 'Vinte por cento. Fui firme.'],
 ['rua:🕰️', 'Um senhor na fila me perguntou as horas. Era o dono da empresa. (Não era. Mas e se fosse?)', 'Que horas eram?', 'Não soube dizer. Perdi a vaga imaginária.'],
 ['', 'Aberto a oportunidades, a parcerias e a um ventilador usado.', 'Tenho um ventilador.', 'Vamos marcar um café?'],
 ['', 'Feliz em anunciar que continuo no mesmo lugar.', 'Parabéns pela permanência!', 'É um processo. Todo dia eu volto.'],
 ['sala:📦', 'Me chamaram num canto. Era para carregar uma caixa. Carreguei a caixa. Gratidão pela confiança.', 'O que tinha na caixa?', 'Outras caixas. É isso que chamam de estrutura.'],
 ['sala:🧥', 'Conselho para quem está começando: leve casaco. O ar daquela sala não muda. Eu mudei, ele não.', 'Queria ter lido isso antes.', 'Eu queria ter levado o casaco.']],
 c: ['Excelente colocação.', 'Concordo e acrescento: concordo.', 'Vamos marcar um café?', 'Que entrega.'],
 r: [['Parabéns pela jornada!', 'Juntos somos mais juntos.'], ['Quanto pagam?', 'Vamos marcar um café?'], ['Você está bem?', 'Ótima pergunta. Vou levar para o grupo.']],
 cas: 'Feliz em anunciar uma parceria com $q. Sem prazo.', fil: '$q entrou para o time. Ainda sem função definida.', job: 'Feliz em anunciar que agora sou $t. Não sei o que faz. Mas feliz em anunciar.', dem: 'Fui demitid{o|a} hoje. Cinco aprendizados: 1. fui demitid{o|a}.', apo: 'Feliz em anunciar que não tenho mais nada a anunciar.',
 ucs: 'Parabéns a $e pela fusão.', uej: 'Dica para $e, que agora é $t: descubra onde fica a impressora e quem manda nela.', upo: '$e agora é $t. Fui eu que ensinei a usar o grampeador.' },
 ri: {
 f: [['mesa:🎟️🥤', 'RIFA de um liquidificador. Tem velocidade média e tufão. Corre dia 15.', 'Quero o número 7.', 'Anotado! Dia 15, sem falta.', 'rif'],
 ['', 'O sorteio da rifa mudou de data por motivo de força maior. (Vendi cinco números.)', 'Quando é, então?', 'Estamos numa fase de transição.'],
 ['', 'Trabalhe de casa comigo! Só preciso de três pessoas. Cada uma só precisa de três pessoas.', 'Isso é uma pirâmide.', 'É um triângulo. A pirâmide é outra firma.'],
 ['mesa:🥡🥡🥡', 'Obrigad{o|a} a quem comprou pote. A quem não comprou: são trezentos potes. Eu durmo entre eles.', 'Quero um.', 'Só vendo o conjunto.'],
 ['', 'Quem tem número da rifa do liquidificador: guarde. Pode valer.', 'Ainda existe?', 'A rifa ou o liquidificador?'],
 ['', 'Vendo curso “Como vender”. Motivo da venda: não vendi.', 'Quanto é?', 'Você acabou de me ensinar o módulo 2.'],
 ['mesa:🎟️🥤', '', 'Quantos anos levou?', 'O importante é que correu. Correu devagar.']],
 c: ['Lindo! Falta um pote aí.', 'Me chama no privado.', 'Essa mesa merece um conjunto.', 'Parabéns! Aceita rifa?'],
 r: [['Já tenho pote.', 'Tem tampa?'], ['Quero um pote.', 'Só vendo o conjunto.'], ['Vendeu quantos?', 'Muitos. A maioria para mim.']],
 cas: 'Casei! Sobraram 40 lembrancinhas. Vendo.', fil: 'Nasceu $q! Aceito fralda. Faço troca por pote.', niv: '$i anos! Quem quiser dar presente, eu mesm{o|a} vendo.',
 ucs: '$e casou com os meus potes na lista. Ganhou onze. As tampas chegam em março.', ufa: 'Conheço $e desde antes da fama. Tenho uma foto [dele|dela] com catapora. Faço um preço.' },
 in: {
 f: [['', 'Tem gente que pega pote emprestado e não devolve. Não vou citar nomes.', 'O pote está comigo.', 'Eu sei.', 'pot'],
 ['', 'Quem me bloqueou: eu vi pelo celular da minha prima.', 'Não fui eu.', 'Eu não falei que foi. Agora eu acho que foi.'],
 ['', 'Aprendi a perdoar. A lista está na geladeira.', 'Eu estou na lista?', 'Está. Mas com um risco em cima. De lápis.'],
 ['', 'Respondi com o silêncio. Foram onze áudios de silêncio.', 'E adiantou?', 'Ouviram em velocidade dois.'],
 ['', 'Fui pedir desculpa a quem eu mandava indireta. A pessoa nunca tinha lido nenhuma.', 'E você?', 'Mandei todas de novo. Com o nome.'],
 ['mesa:🥡', 'O pote voltou. Lavado. Depois de todos esses anos. Fiquei sem assunto.', 'E a tampa?', 'Não tinha pensado na tampa. Obrigad{o|a}.']],
 c: ['Tem gente que merece. Tem gente.', 'Curti. É só isso que eu vou dizer.', 'Lindo. Pena o fundo.', 'Vi. Vou comentar pessoalmente.'],
 r: [['Foi para mim?', 'Para você eu falo na cara.', 'ind'], ['Quem foi??? Conta.', 'Eu não sou de falar. Te ligo em dois minutos.'], ['É sobre o pote?', 'É sempre sobre o pote.']],
 cas: 'Casei. Para quem disse que o noivado não passava de junho: hoje é julho.', fil: 'Nasceu $q. Quem usou esse nome no cachorro depois que eu contei: eu vi.', job: 'Virei $t. Para quem riu do meu currículo: ele mandou lembranças.', dem: 'Saí do emprego. Um dia eu conto quem comia o iogurte dos outros. Era o Sérgio.', niv: '$i anos. Quem esqueceu tem até meia-noite.',
 ucs: '$e casou e me pôs na mesa 14, perto do banheiro. Está tudo bem.', ufm: 'Nunca gostei. Falei na época. Falei baixo.' },
 jo: {
 f: [['preto:', '.', 'Está tudo bem?', 'ta. é estetica'],
 ['', 'meus pais tao aqui, entao: bom dia', 'Bom dia! ☀️', 'viu'],
 ['preto:🚪', 'arrumei o quarto', 'Cadê a foto do quarto?', 'essa é a foto. a porta. fechada'],
 ['', 'apaguem as fotos antigas que voces tem de mim. todas. voces sabem quem sao', 'Qual, a do pinico?', 'EU NAO ACREDITO'],
 ['preto:🫥', 'mudei de conta. quem é de verdade sabe', 'Qual é a nova?', 'viu? nao sabe']],
 c: ['apaga', 'mico', 'quem deixou vc postar isso', 'kkk ta'],
 r: [['Que lindo! ❤️', 'apaga'], ['kkk', 'vc usou certo. estranho'], ['Que música é essa?', 'nao tem musica'], ['Orgulho.', '🫥 (mas curtiu)', 'bem']],
 job: 'virei $t. nao contem pra ninguem quanto é', niv: '$i. sem textao pfv',
 ucs: 'o casamento de $e teve 3 tios dancando. gravei. guardem isso', ufa: 'sim é meu parente. nao, nao consigo foto' },
 bu: {
 f: [['', 'padaria aberta agora', 'Abre até as oito.', 'obrigado voce trabalha ai'],
 ['', 'como tirar mancha de cafe da toalha sem ela saber', 'Água fria e sabão, $V.', 'ela sabe'],
 ['', 'nome daquele ator de bigode', 'O alto?', 'nao o de bigode'],
 ['', 'como sair daqui', 'Aperta a setinha, $V.', 'apertei agora tem duas'],
 ['', 'telefone de $e', 'Sou eu. Já te ligo.', 'esta tocando', 'lig'],
 ['', 'bolo de fuba igual ao da minha mae', 'Achou a receita?', 'mandaram quarenta. nenhuma']],
 c: ['previsao do tempo amanha', 'farmacia 24 horas centro', 'onde aperta para ligar', 'bonito como faz para aumentar a letra'],
 r: [['Aqui não é a busca, $V.', 'e qual é'], ['Já achou?', 'achei mas nao era isso'], ['Eu te ligo.', 'esta tocando', 'lig']],
 niv: 'quantos anos faz quem nasceu em $y', apo: 'o que fazer segunda feira de manha', ucs: 'como dar no em gravata casamento $e hoje', ufl: 'presente para bebe que ja tem tudo $q', uap: 'aposentadoria $e baralho dois jogadores' },
 bi: {
 f: [['sala:🐢', 'Dia 1 do Sebastião aqui em casa. Já escolheu um lado do sofá.', 'Bem-vindo, Sebastião!', 'Ele leu. Está formulando.'],
 ['sala:🐢', 'Sebastião hoje. Ontem ele estava ali, um pouco mais para a esquerda.', 'Está mais solto.', 'Também achei.'],
 ['mato:🐢📸', 'Sessão de fotos. Ele piscou em todas, menos nesta. Nesta, saiu.', 'Pegou o casco ainda.', 'É o melhor ângulo dele.'],
 ['festa:🐢🎂', 'Aniversário do Sebastião. Vieram seis pessoas e ninguém da idade dele.', 'Ele fez pedido?', 'Fez. Alface.'],
 ['sala:🐢', 'Gente, ele não está doente. É a cara.', 'Ele está sorrindo?', 'Esse é o sorriso. É o de sempre.'],
 ['', 'Muita gente perguntando do Sebastião. Eu também estou bem, obrigad{o|a}.', 'E você, como está?', 'Comi alface. Entendi muita coisa.'],
 ['mato:🐢', 'O veterinário disse que ele passa dos cem. Fui ver se eu tenho onde deixar escrito quem fica com ele.', 'Põe o meu nome.', 'Escrevi. Ele olhou para mim devagar.', 'bem']],
 c: ['Lindo. O Sebastião curtiu primeiro.', '🐢', 'O Sebastião ficou dois minutos olhando esta foto.', 'Mandei para ele. Ainda está abrindo.'],
 r: [['Ele está enorme!', 'Do mesmo tamanho. Mas agradece.'], ['Manda um beijo para ele.', 'Mandei. Ele recolheu a cabeça.'], ['E você, como está?', 'Que gentil. Bem. Ele também.']],
 cas: ['festa:🐢💍', 'Casei com $q. O Sebastião trouxe as alianças. Saiu de casa na terça.'], dem: 'Fui demitid{o|a}. Contei para o Sebastião. Ele parou de mastigar.', apo: 'Me aposentei. O Sebastião mostrou como se faz.', niv: '$i anos. O Sebastião me deu uma folha. Meia folha.',
 ucs: ['festa:🐢🎩', 'Fomos ao casamento de $e. O Sebastião dançou a lenta. As rápidas também, só que lentas.'] },
 ra: {
 f: [['', 'Fila do banco. 2 estrelas. Uma pelo ventilador, uma pela senhora que contou a cirurgia, com pausa para suspense.', 'Você está avaliando a fila?', 'Alguém precisa.'],
 ['rua:👕🌬️', 'Vento de ontem à noite. 1 estrela. Não recomendo para quem tem varal.', 'A sua toalha está aqui.', 'Subiu para 2 estrelas.'],
 ['festa:🎂', 'Meu aniversário. 3 estrelas. Bolo ótimo, público de sempre.', 'Eu fui!', 'Você foi metade das estrelas.'],
 ['', 'Exame em jejum. 1 estrela. O café depois: 5.', 'E o resultado?', 'Colesterol, 4 estrelas.'],
 ['ceu:🪟', 'Silêncio de domingo, às quatro da tarde. 5 estrelas. Voltarei.', 'Desculpa interromper.', 'Já tinha acabado. Um vizinho comprou uma furadeira.'],
 ['ceu:⭐', 'A vida, até aqui. 4 estrelas. Demorou a chegar e veio trocada, mas o atendimento foi bom.', 'Por que não 5?', 'Falta provar a sobremesa.']],
 c: ['4 estrelas. O fundo podia ser outro.', '5 estrelas. Já tinha visto no zap.', '2 estrelas. Não me chamaram.', '3 estrelas, e uma é pela luz.'],
 r: [['E esta publicação?', '4 estrelas. Podia ter parado antes.'], ['Que nota eu tiro?', 'Ainda em avaliação. Vai bem.', 'not'], ['Exagero.', '1 estrela. Comentário raso.']],
 fil: '$q. 5 estrelas. A entrega levou nove meses.', pro: 'Promoção a $t. 4 estrelas. A quinta é o salário.', dem: 'Demissão. 1 estrela. A caixa de papelão era boa.', apo: 'Carreira de $t. 4 estrelas. Faria de novo, com outra cadeira.', niv: '$i anos. 4 estrelas. O joelho não quis comentar.',
 ucs: 'Casamento de $e. 5 estrelas. Quem não saiu na foto fui eu, que tirei.', ufl: '$q, de $e. 5 estrelas. Chorou bem na minha vez.', ufa: 'Fama de $e. 5 estrelas. Eu já tinha avisado em 3.' },
 ca: {
 f: [['cam:🐈', '3h12. ATENÇÃO, VIZINHANÇA. Alguém reconhece o elemento?', 'É um gato.', 'É o que ele quer que a gente pense.'],
 ['cam:🐈🐈', '3h12. Voltou. Trouxe outro.', 'São dois gatos.', 'Agora é quadrilha.'],
 ['cam:🔑', 'Indivíduo rondou o meu portão por vinte minutos. Era eu, procurando a chave.', 'Achou?', 'Estava na outra mão. Câmera 2 confirma.'],
 ['cam:🗑️🌬️', 'Derrubaram a minha lixeira. Tenho as imagens. Foi o vento. Vou prestar queixa assim mesmo.', 'Eu vi passar!', 'Preciso do seu depoimento por escrito.'],
 ['cam:📹📹', 'Instalei a quinta câmera. Ela filma as outras quatro.', 'E quem filma a quinta?', 'Comprei mais uma ontem.'],
 ['cam:🌙', '3h12. O gato não veio. Alguém sabe de alguma coisa?', 'Vai voltar.', 'Deixei um pratinho. Para fins de investigação.'],
 ['cam:🐈', '3h12. Voltou. Obrigad{o|a} a todos pelas mensagens.', 'Dá zoom.', 'Dei. Agora é um gato grande.']],
 c: ['Quem é esse atrás da janela?', '3ª foto com essa camisa. Só estou anotando.', 'Dá zoom no canto esquerdo.', 'Tenho isso de outro ângulo.'],
 r: [['Eu vi passar!', 'Preciso do seu depoimento por escrito.'], ['Dá zoom.', 'Dei. Está maior e pior.'], ['Esse de pijama sou eu.', 'Eu sei. Tenho 41 imagens desse pijama.']],
 cas: ['cam:💒', '16h40. Registrado o momento do “sim”. Câmera 2.'], fil: ['cam:👶', '3h12. Suspeito identificado. $q. Tem 52 centímetros.'], niv: ['cam:🎂', '$i anos. O gato apareceu às 3h12. Não vou dizer que foi por isso.'],
 ucs: ['cam:💒', '$e entrou às 17h04 e saiu casad[o|a]. Tenho o vídeo.'], umd: ['cam:📦', '$e se mudou. Uma caixa ficou na calçada por onze minutos. Está tudo registrado.'], upz: ['cam:🚪', '9h31. $e chegou em casa. Desliguei a câmera. Hoje não precisa.'] },
 cz: {
 f: [['mesa:🍝', 'Lembrei de tirar foto no meio.', 'O que era?', 'Era lasanha. Agora é saudade.'],
 ['mesa:🥘', 'Receita da família. Falta um ingrediente, e a minha tia não diz qual.', 'Será noz-moscada?', 'Ela riu quando eu disse noz-moscada.'],
 ['mesa:🍞', 'Fiz pão. Ele também não esperava por isso.', 'Cresceu?', 'Como pessoa.'],
 ['mesa:🥗', 'Dieta. (A foto é antiga.)', 'De quando?', 'De quando eu achei que ia fazer dieta.'],
 ['mesa:🍳🧯', 'Jantar para dois. Vieram os bombeiros. Jantar para seis.', 'Eles gostaram?', 'Repetiram.'],
 ['mesa:🥘', 'A minha tia contou o ingrediente que faltava. Era fome. Todo mundo chegava com fome.', 'Eu ainda chego.', 'Então vem. Domingo.', 'bem']],
 c: ['Faltou sal. Deu para ver daqui.', 'Guardou um pedaço?', 'E o que serviram?', 'Lindo. Que horas sai o jantar?'],
 r: [['Passa a receita!', 'É no olho. E o olho é da minha avó.'], ['Sobrou?', 'Sobrou a travessa.'], ['O que é isso?', 'Depende de quem pergunta.']],
 cas: ['festa:🎂', 'Bolo de três andares. O de cima era isopor. Comi assim mesmo.'], fil: 'Nasceu $q. Faz onze dias que janto em pé.', job: ['mesa:🍱', 'Primeiro almoço de $t. Levei marmita. Levaram a marmita. Já sou da equipe.'], dem: ['mesa:🍲', 'Fui demitid{o|a} às onze. Ao meio-dia fiz sopa. Ficou boa, a sopa.'], niv: ['mesa:🎂', '$i anos. Lembrei de tirar a foto do bolo no meio.'],
 ufm: ['mesa:🥘', 'Fiz comida demais. $e, passa aqui. Não precisa conversar.'] }
};
T.F = {
 cas: { t: [['festa:💒', 'Casei com $q. O bolo caiu antes da foto, então a foto é esta.'], ['festa:💍', 'Foi hoje. $q chorou, eu chorei, o DJ chorou. Descobrimos depois que era a cebola do canapé.'], ['festa:💐', 'Casad{o|a}. Quem pegou o buquê foi o garçom. Ele ficou muito mexido.']],
 r: [['Felicidades, de coração.', 'Obrigad{o|a}, $e. Guardei um bem-casado para você. Guardei na barriga.'], ['Até que enfim!', 'O cartório falou igual.'], ['Que foto linda.', 'Foi a única em que os quatro olhos abriram.']] },
 fil: { t: [['sala:👶', '$q nasceu às 5h10, com três quilos e a cara de quem quer falar com o gerente.'], ['sala:🍼', '$q chegou. Obrigad{o|a} a todos. Venham em março.'], ['noite:👶', 'Apresento $q. Ainda não parece com ninguém. Vamos aguardar.']],
 r: [['Que coisa mais linda!', 'É. De manhã, principalmente.'], ['Está dormindo bem?', '<Ele|Ela>, sim.'], ['É a sua cara.', 'Coitad<o|a>. Obrigad{o|a}.']] },
 net: { t: [['sala:👶', 'Nasceu $q. Eu já tinha esquecido como é pequeno o pé.'], ['sala:🍼', '$q. Agora quem estraga sou eu.']] },
 job: { t: [['sala:🪪', 'Agora eu sou $t. Tem crachá. A foto do crachá não será divulgada.'], ['rua:💼', 'Primeiro dia como $t. Perguntei onde ficava o banheiro e me deram um formulário.']],
 r: [['Parabéns!', 'Obrigad{o|a}! Ainda não me explicaram nada.'], ['E faz o quê, exatamente?', 'É a pergunta que eu me faço às segundas.'], ['Arruma uma vaga para mim?', 'Manda o currículo. Eu ponho embaixo do café.']] },
 pro: { t: [['', 'Agora sou $t. É o mesmo trabalho, com mais gente perguntando.'], ['mesa:🖊️', '$T, desde hoje. Comprei uma caneta boa. Já sumiu.'], ['festa:👔', '$T. Esperei tanto que a roupa da comemoração não serviu.']] },
 dem: { t: [['rua:📦🪴', 'Não sou mais $t. Trouxe a planta. A planta também estava cansada.'], ['mesa:☕', 'Fui demitid{o|a} hoje. Me devolveram uma caneca. Não era a minha. Gostei mais desta.']],
 r: [['Sinto muito. Precisa de alguma coisa?', 'Preciso. Fala mal deles um pouquinho.', 'bem'], ['Conheço alguém que está contratando.', 'Passa o contato. E obrigad{o|a} por não mandar frase.', 'bem'], ['Melhor assim.', 'É. Amanhã eu acho isso também.']] },
 apo: { t: [['ceu:☕', 'Último dia de $t foi ontem. Acordei às seis por costume e voltei a dormir por direito.'], ['festa:🎂', 'Me aposentei. Fizeram bolo. Escreveram o meu nome errado, como sempre.']],
 r: [['Merecido!', 'Obrigad{o|a}. Já arrumei a mesma gaveta três vezes.'], ['E agora?', 'Agora eu vou à padaria com calma.'], ['Que inveja.', 'Passa. A fila do banco é a mesma.']] },
 niv: { t: { 30: '30. Ganhei três panelas. Ninguém tinha avisado que era isso.', 40: '40 anos. Dormi de mau jeito na quinta, e agora é assim.', 50: '50. Meio século. Um inteiro, se contar a espera no telefone.', 60: '60. Entrei na fila preferencial esperando que alguém reclamasse. Ninguém reclamou.', 70: '70. Soprei a vela em duas parcelas.', 80: '80 anos. Perguntaram o segredo. É não contar.' },
 r: [['Parabéns! Nem parece.', 'Nem eu pareço. Pareço outra pessoa.'], ['Parabéns!!! 🎂', 'Obrigad{o|a}! Você foi a terceira pessoa. A primeira foi o dentista.'], ['Cadê o bolo?', 'Foi embora cedo. Igual a você da última vez.']] },
 lut: { t: [['ceu:🕯️', '$q sempre dizia que ia só até ali e já voltava. Hoje eu fui até ali.'], ['mesa:☕', 'Pus duas xícaras. Deixei as duas.'], ['sala:🪑', 'A cadeira ficou. Ninguém combinou nada, mas ninguém senta.'], ['ceu:📞', 'Guardei o número de $q. Não vou ligar. Também não vou apagar.']],
 r: [['Um abraço, $V.', 'Chegou aqui. Obrigad{o|a}.', 'bem'], ['Também sinto falta.', 'Eu sei. Por isso escrevi aqui.', 'bem'], ['🤍', '🤍']] }
};
T.U = {
 cs: { P: ['$m casou. Eu disse que não ia chorar. Disse chorando.'], A: ['$e casou, e a pista abriu com a música errada. Ninguém trocou.'] },
 fl: { P: ['Fui conhecer $q. Levei um casaquinho que serviu em $e. Eu guardei. Eu guardo tudo.'], A: ['Conheci $q, de $e. Apertou o meu dedo e não devolveu.'] },
 ej: { P: ['Alguém aqui precisa de $t? Agora eu tenho [um|uma].'], A: ['$e agora é $t. Já pedi desconto.'] },
 po: { P: ['Contei para a fila da padaria que $e virou $t. Perguntaram o que faz. Eu disse que é muita coisa.'], A: ['$e virou $t. Emprestei a caneta que assinou. Quero a caneta.'] },
 dm: { P: ['Alguém precisa de [um ótimo funcionário|uma ótima funcionária]? Pergunto por $e, que não sabe que eu estou perguntando.'], A: ['Hoje a firma de $e perdeu a única pessoa que sabia usar o ar-condicionado.'] },
 fm: { P: ['$e vem almoçar no domingo. Fiz a comida de quando era criança. Não vou dizer nada.'], A: ['Hoje é pizza com $e. Não perguntem.'] },
 md: { P: ['$e mudou de casa. Levei pano de prato, sal e um conselho. Usou o pano.'], A: ['Ajudei na mudança de $e. A geladeira venceu.'] },
 pz: { P: ['$e está em casa. A porta está aberta, porque pediu.'], A: ['$e voltou. Fui levar pão. Conversamos sobre pão.'] },
 fo: { P: ['$m se formou. Gritei na hora errada. Gritei na certa também.'], A: ['$e se formou. Fui eu que achei o capelo. Estava no lustre.'] },
 ap: { P: ['$m se aposentou. Isso quer dizer que eu tenho idade para isso. Não gostei.'], A: ['$e se aposentou e já me perguntou se eu jogo dominó.'] },
 fa: { P: ['Perguntaram se eu sou da família de $e. Eu disse que $e é da minha.'], A: ['Conheço $e desde antes. Continua devendo um lanche.'] },
 r: [['Eu vi, hein.', 'Era para ver.'], ['❤️', '❤️', 'bem'], ['Apaga, por favor.', 'Já mandei no grupo.']]
};
T.DIA = [['', 'Perguntaram o que faz {um|uma} $t. Expliquei por vinte minutos. Agora somos dois sem saber.'], ['mesa:🍦', 'Abri o pote de sorvete. Era feijão. Todo ano eu acredito.'],
 ['ceu:🦆', 'Sonhei com $e. Estava igual, só que era um pato. Enfim, saudade.'], ['rua:🚶', 'Comecei a caminhar. Fui até a esquina. A esquina estava ótima.'], ['sala:🪴', 'A planta que me deram “porque essa não morre” morreu.'],
 ['sala:🔩', 'Consertei a gaveta. Sobraram quatro parafusos. Ela está aberta a sugestões.'], ['', 'Comprei um livro sobre organização. Não estou achando.'], ['noite:🎸', 'O vizinho ganhou um violão. Estamos todos aprendendo.'], ['ceu:🧥', 'Achei cinco reais num casaco. Vou usar mais casacos.'],
 ['', 'Troquei a senha por uma que eu ia lembrar. Boa sorte para mim.'], ['ceu:☔', 'Lavei o carro ontem. De nada, agricultores.'], ['sala:🧦', 'Hoje eu dobrei tudo e sobrou uma meia. Ela também ficou surpresa.'],
 ['mesa:☕', 'Fiz café para a visita. A visita não toma café. São duas da manhã e eu já resolvi tudo.'], ['sala:📺', 'Vi o último capítulo sem ter visto os outros. Chorei do mesmo jeito.'], ['', 'Fui ao mercado buscar sal. Voltei com onze coisas. Vou lá buscar o sal.'], ['sala:🧩', 'Terminei o quebra-cabeça. Mil peças na caixa, 999 na mesa.']];
T.DIA_R = [['Aqui em casa também.', 'Então não sou só eu. Obrigad{o|a}.', 'bem'], ['Me liga qualquer dia.', 'Ligo. Quinta.', 'soc'], ['😂', 'Eu falei sério.']];
T.TBT = ['Olha o que apareceu na gaveta.', '$e vai me ligar em cinco minutos por causa disto.', 'Eu estava do outro lado desta foto.', 'Fui limpar o celular. Não apaguei nada.', 'Ninguém está olhando para a câmera. É assim que eu lembro.', 'Não lembro se choveu. Lembro do lanche.', 'Pus na parede da sala. A parede ficou melhor.'];
T.LOJA = {
 pad: ['O sonho da vitrine foi vendido hoje. Estamos sem saber o que fazer.', 'O pão das quatro sai às quatro e dez. Sempre saiu. Parem de telefonar às quatro.', 'Hoje o padeiro acordou às três e o despertador, às cinco.'],
 bar: ['Hoje tem música ao vivo: $k vai cantar enquanto lava os copos.', 'Achado: um guarda-chuva preto, cabo de madeira. Está na parede, com outros vinte.', 'Reservamos a mesa do canto para quem fala baixo. Está livre há doze anos.'],
 ban: ['Chegou jornal! É de ontem, mas está muito bem conservado.', 'Avisamos que a rua de trás continua na rua de trás.'],
 sal: ['Antes e depois. No meio tem uma história que não podemos contar.', 'Quem pediu “só as pontas” na quinta: a gente ouviu. A tesoura é que não.'],
 ofi: ['Seu carro fica pronto na sexta. (Vale para todos.)', 'Aquele barulho que some quando você chega aqui: ele também nos deixa muito tristes.'],
 mer: ['Arroz em promoção, com o gato em cima. O gato não acompanha.', 'Acabou o troco. Aceitamos conversa.', 'O carrinho com a roda torta voltou. Sozinho.'],
 cos: ['A noiva de sempre ligou. Vem buscar o vestido no mês que vem.', 'Roupa pronta há mais de um ano vira nossa. Estou com um terno muito bom.']
};
T.LOJA_R = [['Guarda um para mim?', 'Guardado. Com o seu nome e tudo. Escreveram errado.'], ['Fica aberto até que horas?', 'Até a conversa acabar.'], ['Quem escreve esta conta?', 'O sobrinho. Quando ele viaja, a gente fica quieto.']];
T.FECHOU = 'Hoje foi o último dia. O caderno do fiado fica por conta da casa. Obrigado pela preferência, e pela conversa na porta.';
T.TIME = {
 tit: 'CAMPEÕES! A pessoa que cuida desta conta está sem voz e sem camisa.', lib: 'CAMPEÕES DE TUDO! Amanhã a gente escreve direito.', copa: 'A TAÇA É NOSSA! O goleiro dormiu abraçado com ela. A taça não reclamou.', ace: 'SUBIMOS! Pedimos desculpa pelo que esta conta escreveu no ano passado.',
 reb: 'Boa noite. É só isso mesmo.', vice: 'Vice também é. Boa noite.', nada: ['Treino aberto no sábado. Por favor, parem de levar chuteira.', 'Perdido no estádio: um radinho de pilha, ligado. Ainda está narrando.', 'Empatamos. O gramado foi o melhor em campo.']
};
T.TIME_R = [['Eu acredito.', 'A gente também. Às vezes.'], ['Contrata um lateral!', 'Você tem chuteira?'], ['Estarei lá.', 'Setor 4, o de sempre. O senhor de trás já perguntou de você.']];
T.FIRMA = ['O nosso maior patrimônio são as pessoas. Pedimos que devolvam as cadeiras.', 'Hoje celebramos o Dia da Integração. Durou quarenta minutos. O bolo durou nove.', 'Informamos que a máquina de café voltou. Ela pediu para não falarem no assunto.'];
T.FIRMA_R = [['(curtir, por segurança)', 'O RH também curtiu o seu.'], ['Que time! 👏', 'O chefe respondeu com um joinha. Está printado.'], ['As cadeiras do segundo andar são melhores.', 'Já foi aberta uma apuração.']];
T.BI2 = ['sala:🐢', 'Dia 1 do Sebastião aqui em casa. $k deixou escrito. Ele já escolheu um lado do sofá.', 'Ele sente falta?', 'Olhou para a porta por dois dias. Para ele é pouco.'];
T.AD = ['Você olhou para um guarda-sol por quatro segundos. O guarda-sol não esqueceu.', 'O guarda-sol continua disponível. Ele perguntou de você.', 'Outras três pessoas olharam para o seu guarda-sol.', 'Última unidade! (Dizemos isso desde $k.)', 'O guarda-sol baixou de preço. Ele também está ficando velho.', 'Desistimos de vender. Levamos o guarda-sol para a praia. Foi um dia bom. Obrigado por olhar.'];
T.MAIS = [
 ['Com o coração apertado, venho comunicar aqui uma perda muito grande, que', 'para mim é uma vitória: quatro quilos! Quatro! 🎉', 'Meus sentimentos. 🙏', 'Foram quatro quilos. Mas obrigad{o|a} pelo carinho.', 'Você escreveu “meus sentimentos” na publicação em que $n contava que tinha emagrecido quatro quilos.', ['Quatro quilos! Parabéns!', 'Obrigad{o|a} por ler até o fim. Você e mais duas pessoas.']],
 ['Hoje é um dia que eu esperei muito. Depois de 22 anos, chegou a hora de dizer', 'adeus à minha geladeira. Ela gelava até o fim. Só não parava de gemer.', 'Parabéns!!! 🎉🎉', 'Ela gemia baixinho, $e. Mas obrigad{o|a}.', 'Você escreveu “parabéns!!!” no velório da geladeira de $n.', ['Foi uma guerreira.', 'Foi. A de vocês é nova, né? Aproveita.']],
 ['Família, amigos, chegou o resultado. Foram meses de espera, e quero dividir com quem sempre me apoiou:', 'é micose. O médico disse que passa. Ele disse de longe.', 'Você merece! ❤️', 'Eu mereço uma micose?', 'Você escreveu “você merece!” para $n. Era o resultado de um exame, e era micose.', ['Passa pomada e melhora.', 'Era exatamente isso que eu queria ouvir. Obrigad{o|a}.']]
];
T.EX = { a: 'Você entrou no perfil de $n “só para ver uma coisa”. Está em $k. São 3h07.', f: [['praia:⛱️🌧️', 'Choveu o fim de semana inteiro. Melhor viagem.'], ['mesa:🍕', 'Pizza no chão da sala. A mesa chega sexta.'], ['rua:🚲', 'Aprendi a andar de bicicleta com 20 e tantos. Alguém correu atrás segurando o banco.']],
 o: [['O dedo escorregou no coração', 'Ficou vermelho. Você tirou em um segundo. Um segundo é muito tempo.', 'cur'], ['Sair bem devagar', 'Você saiu prendendo a respiração, como se desse para ouvir do outro lado.'], ['Escrever “bons tempos”', 'Você escreveu, apagou, escreveu e foi. Às 3h11, quem estava digitando era $n. Depois parou.', 'com']] };
T.SOG = ['Meu pavê. Receita da minha mãe. Feito com amor para quem soube aproveitar. $s', 'Almoço de domingo. Quem veio, veio. $s', 'Minhas orquídeas. Uma abriu, as outras estão olhando quem curte. $s'];
T.SOG_R = [['Que delícia, $V!', 'OBRIGAD{O|A}. SOBROU. VENHA BUSCAR. TRAGA O POTE.'], ['Lindo demais!', 'BONITO É VOCÊ APARECER.'], ['Faltou eu aí!', 'EU REPAREI.']];
T.BLO = { a: 'Este perfil não está disponível para você. É de $n, que mora na sua casa.', o: [['Perguntar no jantar', '“Bloqueei a família inteira”, disse $n. “Foi igual para todo mundo.” Era justo.', 'bem'], ['Criar uma conta falsa', 'Nasceu @capivara_curiosa. $n aceitou em nove segundos.', 'fal'], ['Deixar quieto', 'Você fechou o celular. No quarto ao lado, deu para ouvir $n rindo de alguma coisa.', 'blq']] };
// a pessoa que tem o seu nome. A é quem marca errado (mãe, pai, avó)
T.HOM = [
 ['mesa:🎂', 'Feliz aniversário, $m! Te amo. @$E', '$E, de $k: “Acho que marcaram a pessoa errada. Mas obrigad[o|a]! Faço em novembro.”'],
 ['', '$v, leva casaco hoje. @$E', '$E, de $k: “Levei, $D $n. Fez frio mesmo.”'],
 ['', 'Boa prova amanhã! Come alguma coisa antes. @$E', '$E, de $k: “Passei, $D $n!!! Comi ovo.”'],
 ['mesa:🥧', 'Fiz a torta que você gosta. @$E', '$E, de $k: “$D $n, eu nunca comi essa torta.” Dois meses depois: “Chegou. É muito boa.”']
];
T.HOM_FIM = ['ceu:🧥', '$D $q me marcou por engano durante $i anos. Hoje esfriou e ninguém mandou eu levar casaco. Levei.'];
T.HOM_FIMR = [['Obrigad[o|a]. De [um|uma] $E para [o outro|a outra].', 'Leva o seu também.', 'bem'], ['$M gostava muito de você.', 'Eu nunca soube se <ele|ela> sabia que eu não era você. Acho que sabia.', 'bem'], ['🤍', '🤍']];
T.HOM_VELHO = ['mesa:☕', 'A minha neta perguntou quem é a pessoa com o meu nome que comenta aqui. Eu disse que somos parentes por parte de mãe.'];
T.HOM_VELHOR = [['E somos.', 'E somos.', 'bem'], ['Como está o casaco?', 'No gancho, perto da porta.'], ['Um dia eu vou a $k.', 'Tem torta.', 'bem']];
T.HOM_R = [['$V, essa pessoa não sou eu.', 'Eu sei, $v. Mas estava com frio.'], ['(agradecer no lugar [do outro|da outra])', '$E, de $k, curtiu. Vocês nunca se viram.'], ['Fala, xará.', '$E, de $k: “Fala. A sua família é muito atenciosa.”']];
T.MOR = {
 a: ['Hoje seria aniversário de $n. $k pessoas escreveram no perfil.', 'O perfil de $n continua lá. Hoje seria aniversário, e $k pessoas passaram.'],
 p: ['Fiz o seu bolo. Solou. Você ia gostar de saber.', 'Ainda tenho aquele áudio seu de sete minutos. Nunca ouvi até o fim. Estou guardando.', 'Só passei para dizer oi.', 'Arrumei a torneira. Do jeito que você falava, mesmo.', 'Sonhei que você reclamava do meu cabelo. Cortei.', 'Está fazendo aquele frio que você gostava.', 'Usei o seu casaco no casamento. Tinha uma bala no bolso.', 'Hoje eu ri igual a você. Todo mundo na mesa parou.'],
 b: ['Tapetes Sossego: “Feliz aniversário, $n! 15% na lavagem de qualquer tapete.”', 'Um conhecido: “Parabéns, sumid{o|a}! Vamos marcar!” Ninguém respondeu. Ninguém teve coragem.', 'Clínica Sorrir: “$n, faz tempo que você não aparece!”'],
 o: [['“Fiz o café do seu jeito. Ficou forte.”'], ['“Só vim dizer oi.”'], ['Ler tudo e não escrever', 'Você leu até a primeira de todas. Levou a tarde.']],
 d: ['Você escreveu e ficou olhando a tela até ela apagar.', 'Ficou ali, embaixo das outras.'],
 l: ['Alguém respondeu ao que você escreveu no perfil de $n: “Eu também só vim dizer oi.” Vocês não se conhecem.', 'Você soube que uma pessoa abre o perfil de $n todo ano e lê o que você escreveu lá. Não quis saber quem é.']
};
// há dez anos: a rede escolhe o dia. ctx: fim (separação) · dem · lut · _
T.HA = {
 t: 'A rede achou que você ia gostar de lembrar disto hoje:',
 fim: ['No ano em que vocês se separaram, com confete na tela.', [['Apagar', 'A rede perguntou se você tinha certeza. Duas vezes. Na segunda, com um coração.'], ['Publicar de novo', 'Você publicou de novo, com uma palavra só: “enfim”. Quarenta e duas pessoas entenderam.'], ['Responder embaixo', 'valeu, viu']]],
 dem: ['No ano em que você perdeu o emprego. A rede pôs um balãozinho.', [['Apagar', 'Você apagou. A rede sugeriu, no lugar, uma foto do seu crachá.'], ['Publicar de novo', 'Você publicou de novo: “saudade desse cabelo”. Ninguém perguntou do emprego. Era o que você queria.'], ['Responder embaixo', 'calma, isso passa. as duas coisas']]],
 lut: ['No ano do luto. A rede não sabe dessas coisas.', [['Apagar', 'Você ia apagar. Aí viu quem tinha comentado, em 5º lugar. Não apagou.'], ['Publicar de novo', 'Você publicou de novo, sem escrever nada. Quem precisava entender ligou.'], ['Responder embaixo', '<ele|ela> ainda estava aqui nesse dia']]],
 _: ['Assim, sem perguntar.', [['Apagar', 'Sumiu da grade. Da cabeça, vai levar uns dias.'], ['Publicar de novo', 'Você publicou de novo: “eu sabia de tudo”. Você não sabia de nada.'], ['Responder embaixo', 'você está indo bem']]]
};
T.L = {
 cas: [['Assinei sem ler.', 'Eu li para você. Está bom.'], ['Dissemos “sim” juntos. Depois discutimos quem disse primeiro.', 'Foi $q. Eu estava na frente.'], ['$q e eu. O resto é bolo.', 'O resto estava ótimo. Levei num guardanapo.']],
 noi: [['O anel ficou preso. Interpretamos como um sim.', 'Sabão resolve. O anel.'], ['Pedido feito, pedido aceito, prato frio.', 'Que prato era?'], ['Vocês vão receber um convite. Finjam surpresa.', 'Nossa. Que surpresa.']],
 nam: [['Sem legenda. Olhem a foto de novo.', 'Olhei. Quem é? Traz aqui.'], ['Conheci alguém que também não gosta de uva-passa.', 'Então case.'], ['Ocupad[o|a] aos sábados, até segunda ordem.', 'E no domingo tem almoço aqui. Traz.']],
 fil: [['$q chegou. Contei os dedos. Vinte. Contei de novo.', 'Contar de novo é a melhor parte.'], ['Nome: $q. Peso: três quilos. Opinião: forte.', 'Puxou a quem?'], ['Me avisaram que era pequen<o|a>. Achei que era modo de dizer.', 'Agora passa rápido. Desculpa avisar.']],
 net: [['Virei [avô|avó]. No dia seguinte chegou uma cadeira de balanço.', 'Fui eu que mandei.'], ['$q segurou o meu dedo. Cancelei a quinta-feira.', 'E a sexta, pelo visto.'], ['Agora quem estraga sou eu.', 'Nem pensar. (Pode.)']],
 for: [['Formad[o|a]. Devolvi o livro da biblioteca. Falta a multa.', 'De quanto é a multa?'], ['Joguei o chapéu para o alto e ele voltou na cabeça de outra pessoa.', 'Ficou melhor nela.'], ['Só hoje descobri onde ficava a secretaria.', 'Eu falei que era do lado da escada.']],
 emp: [['Crachá, cordão e uma senha que eu já esqueci.', 'É a data do seu aniversário. Sempre é.'], ['Primeiro dia. Ri de uma piada que não entendi.', 'É assim que se chega à gerência.'], ['O uniforme veio dois tamanhos acima. Vou crescer na função.', 'Traz aqui que eu faço a barra.']],
 pro: [['Agora, quando algo dá errado, perguntam para mim.', 'E você responde o quê?'], ['Mesma mesa, outro suspiro.', 'E o salário? (Me conta no privado.)'], ['Subi. O elevador ajudou.', 'Você foi de escada a vida inteira.']],
 dem: [['Trouxe a caneca, a planta e a dignidade. A planta está bem.', 'Vem jantar. Traz a planta.'], ['Disponível para trabalho, conversa e carona.', 'Conversa eu aceito. Hoje.'], ['Segunda-feira de pijama. Recomendo, com ressalvas.', 'Passa. Estou te ligando.']],
 apo: [['Devolvi o crachá. Na foto estava outra pessoa, mais descansada.', 'Essa pessoa volta em duas semanas.'], ['Acordei cedo por costume e fiquei na cama por convicção.', 'Escola nova. Gostei.'], ['Se alguém da firma ligar: não sei onde está a chave.', 'Liguei. Era brincadeira. Onde está a chave?']],
 cmp: [['É nossa. Minha e de mais trinta anos de parcela.', 'Posso conhecer? Levo pano de prato.'], ['A chave não entrou de primeira. Estamos nos conhecendo.', 'Depois me dá uma cópia.'], ['Tem um quarto a mais. Não contem para o meu primo.', 'Chego sexta.']],
 via: [['Levei três casacos e fez sol.', 'Eu falei do chapéu.'], ['A foto não mostra a fila.', 'Mostra, no canto. Dá zoom.'], ['Aprendi a dizer “obrigad[o|a]” e “onde fica o banheiro”. Usei mais a segunda.', 'E trouxe o quê para mim?']],
 pet: [['Eu ia só olhar.', 'Todo mundo ia só olhar.'], ['Chegou agora e já escolheu um lado da cama. É o meio.', 'E você dorme onde?'], ['A casa já tem dono.', 'Aceita visita?']],
 lut: [['$q.', '🤍'], ['Peguei o telefone para contar uma novidade a $q. A novidade ficou aqui comigo.', 'Conta para mim. Estou em casa.'], ['Esta foto foi $q quem tirou. Por isso não aparece.', 'Dá para ver a sombra.']],
 fim: [['Dividimos os livros. Fiquei com os que não li.', 'São os melhores.'], ['A cama tem dois lados. Quem diria.', 'Dorme no meio. Confia.'], ['Sem comentários. (Os comentários estão abertos.)', 'Só vim avisar que fiz bolo.']],
 niv: [['$i. Pedi para não cantarem. Cantaram duas vezes.', 'A segunda foi melhor.'], ['$i anos. O bolo soube antes de mim.', 'Eu contei para o bolo.'], ['Hoje eu faço $i. Amanhã eu desfaço.', 'Desfaz nada. Parabéns!']],
 tit: [['Eu disse. Em fevereiro eu disse.', 'Você diz isso todo fevereiro.'], ['Sem voz. O resto passa bem.', 'Deu para ouvir daqui.'], ['Não foi o juiz.', 'Foi um pouco o juiz.']],
 tur: [['Faltou gente na foto. Na conta, não faltou ninguém.', 'Eu paguei a minha parte?'], ['Os mesmos, com menos cabelo.', 'Fala por você.'], ['Combinamos de repetir no mês que vem. Todo mundo riu.', 'Eu topo. (Ri também.)']],
 mud: [['Endereço novo. A caixa escrita “frágil” chegou leve.', 'Era a louça. Era.'], ['Achei o abridor na última caixa, depois do jantar.', 'E jantou o quê?'], ['Ainda não sei qual botão acende a luz do corredor. São sete.', 'Já sabe onde vende pão?']],
 pri: [['Voltei. O sofá é o mesmo. Eu sento diferente.', 'Senta como quiser.'], ['Senti falta de abrir a porta por dentro.', 'Abre quantas vezes quiser.'], ['Hoje, sem perguntas. Amanhã, café.', 'Levo o pão.']],
 mom: [['Foi assim mesmo. Ninguém filmou, então fica a minha palavra.', 'Palavra aceita.'], ['Não estava nos planos. Nos planos eu dormia cedo.', 'E dormiu?'], ['Um dia eu conto direito.', 'Conta agora.'], ['Se perguntarem, fui eu.', 'Eu já desconfiava.'], ['Guardando aqui para o dia em que eu duvidar.', 'Eu te lembro.'], ['Explico nos comentários. (Não explico.)', 'Estou esperando.'], ['Hoje de manhã eu não imaginava.', 'Eu imaginava. Conheço a peça.'], ['Quem estava lá sabe. Eram duas pessoas.', 'Eu sou a outra?'], ['Podem rir. Eu ri primeiro.', 'Ri. Desculpa. Ri de novo.']],
 selfie: [['A 47ª ficou boa.', 'Mostra as outras 46.'], ['Luz de banheiro, minha maior apoiadora.', 'Lava o espelho.'], ['Sem filtro. (Com um só.)', 'Qual? Funcionou.'], ['Os óculos escondem metade. A outra metade é de família.', 'A de família ficou ótima.'], ['Dormi oito horas. Em três dias.', 'Dá para ver quais.'], ['Achei o meu ângulo. Estou parad[o|a] nele desde terça.', 'Não se mexe.'], ['Foto tirada por mim. O dedo também é meu.', 'Ficou ótimo, o dedo.'], ['As rugas são de rir. Duas são de susto.', 'Quais são as de susto?'], ['Arrumei o cabelo para ir à padaria.', 'A padaria agradece.']],
 food: [['Macarrão instantâneo, versão de autor.', 'O autor já comeu melhor aqui em casa.'], ['A receita pedia paciência. Usei queijo.', 'Queijo serve.'], ['Três panelas sujas, um prato.', 'Quem lavou?'], ['Ficou pior do que parece e melhor do que eu esperava.', 'Guarda um pedaço. Com calma.'], ['Segui a receita até a parte em que eu achei que sabia mais.', 'Dá para ver a parte.'], ['Queimou só de um lado. A foto é do outro.', 'Esperto.']],
 dance: [['Errei o passo no começo, no meio e, de propósito, no fim.', 'O fim foi bom.'], ['O joelho esquerdo não autorizou o uso da imagem.', 'O direito estava ótimo.'], ['Podem parar no segundo 7. Do 8 em diante é outra pessoa.', 'Fui até o 12. Gritei.'], ['A coreografia é minha. Ninguém está reivindicando.', 'Eu reivindico o braço.'], ['Ensaiei uma semana para parecer que foi na hora.', 'Pareceu uma semana.'], ['O sofá foi afastado para esta apresentação e não volta mais.', 'E a luminária?']],
 live: [['Três horas ao vivo sobre nada. Obrigad[o|a] às $z pessoas que ficaram.', 'Dormi com você ligad[o|a]. É elogio.'], ['Entrei para dar boa-noite e expliquei a minha infância.', 'A parte do muro não foi assim.'], ['Respondi a todas as perguntas. Foram duas.', 'Uma era minha.'], ['Caiu a luz, e foi a melhor parte.', 'Deu para ouvir você procurando a vela.']]
};
T.ASS = [['Gratidão por mais este ciclo. ✨ #gratidão #ciclo', 'Quem escreveu isso? Desde quando você fala “gratidão”?'], ['Muito feliz por este momento tão especial para toda a equipe. 🙏', 'Que equipe?'], ['Novidades em breve. 👀', 'Que novidade? Me liga.']];
T.AUTO = ['Momento especial em um lugar especial, com pessoas especiais.', 'Isso não é você falando. Você nunca disse “especial” na vida.'];
// [o que a fama.js chama de assunto, a legenda, o que respondem]
T.POL = [['disse que pizza com ketchup é aceitável', 'Pizza com ketchup é aceitável.', 'Vou fingir que não li.'], ['defendeu que biscoito é o nome certo', 'É biscoito. Encerrado.', 'Bolacha.'], ['disse que não gosta de praia', 'Praia é areia com trânsito.', 'Devolve a minha canga.'], ['falou mal do Carnaval', 'O Carnaval podia ser sentado e de tarde.', 'Isso existe. Chama consulta.'], ['disse que o arroz vai por cima do feijão', 'Arroz por cima do feijão.', 'Em que casa você aprendeu isso?'], ['declarou que coxinha se come pela base', 'Coxinha se começa pela base.', 'Você sempre foi assim.'], ['propôs um sumário para áudio de mais de um minuto', 'Áudio de mais de um minuto devia ter sumário.', '(áudio, 6:14)'], ['disse que nenhuma festa é melhor que a cama às dez da noite', 'Nenhuma festa é melhor que a minha cama às dez da noite.', 'Vou lembrar disso no meu aniversário.']];
T.MODA = { 1: ' de três segundos', 3: ' parada (é a moda)', 4: ' de antigamente', 5: ' sentada', 6: ' dos avós' };
T.LIVE = { 3: ' sem som (é a moda)', 4: ' para os de sempre', 5: ' (tem alguém aí)', 6: ', como antigamente' };
T.FAS = ['lenda', 'responde eu 🙏', 'quem veio antes de viralizar', 'alguém sabe de onde é essa camisa', 'vi [ele|ela] na padaria uma vez. comprou pão', 'primeiro!! (cheguei quatro mil depois)', 'li com a voz [dele|dela]'];
T.BOTS = ['parabens vc ganhou um chuveiro clique', 'oi sumid[o|a] sou eu a sua prima do banco', 'bom conteudo. compro sua bicicleta'];
T.P0 = ['Primeiro post. Isso aconteceu mesmo.', 'Vou começar pela verdade.', 'Para quem não me conhece: fui eu.'];
T.P0R = ['Eu estava lá. Confirmo.', 'Por que você não me contou que ia postar isso?', 'Primeira curtida! Contem para todo mundo.'];
T.FIM = { q: 'Quer rever o seu primeiro post?', s: 'A rede pergunta isso a pouca gente. É preciso ter ficado muito tempo.', o: ['Deu certo, sim.', 'Você ia gostar do resto.', 'Ainda bem que você postou.'],
 l: 'O Bobogram perguntou se você quer rever o seu primeiro post. Não disse por quê.',
 d: 'Você respondeu ao próprio post, $i anos depois. A rede avisou você que alguém tinha comentado.', m: '$k das pessoas que comentaram não estão mais aqui. Os comentários, sim.', m1: 'Uma das pessoas que comentaram não está mais aqui. O comentário, sim.' };
T.ERA = [
 { y: 0, l: 'fotos e legendas', b: 'Curtir' },
 { y: 2046, l: 'agora em três segundos', b: 'Curtir', a: 'Agora toda foto vira um vídeo de três segundos. A sua de formatura pisca.', d: 'O Bobogram transformou toda foto em vídeo de três segundos. Na de família, todo mundo pisca na mesma hora. Ficou assustador.' },
 { y: 2059, l: 'a gente escreve por você', b: 'Sentir', a: 'O Bobogram passou a escrever as legendas. Quem prefere escrever sozinho encontra a opção em Ajustes, Avançado, Outros, Tem certeza.', d: 'O Bobogram começou a escrever as legendas sozinho. A foto do enterro do vizinho saiu como “dia incrível com pessoas incríveis”.' },
 { y: 2073, l: 'fotos paradas, de novo', b: 'Gostar', a: 'As fotos paradas voltaram. A rede pede desculpa pelos vídeos. Agora só quem postou vê o número de curtidas.', d: 'O Bobogram trouxe de volta a foto parada e anunciou como invenção. Teve fila.' },
 { y: 2087, l: 'para os de sempre', b: 'Curtir', a: 'Você está entre os quatro mil usuários mais antigos. Os outros 3.900 são lojas de colchão.', d: 'O Bobogram mandou uma medalha digital a quem ainda entra. A sua chegou com o nome certo.' },
 { y: 2101, l: 'no ar enquanto alguém entrar', b: 'Curtir', a: 'O Bobogram avisa que fica no ar enquanto alguém entrar. Obrigado por entrar.', d: 'O Bobogram avisou que fica no ar enquanto alguém entrar. Você entrou, só para garantir.' },
 { y: 2118, l: 'o clássico voltou', b: 'Curtir', a: 'Voltou à moda. A turma nova chama de “fotinho” e acha que inventou.', d: 'O Bobogram voltou à moda. Uma pessoa de doze anos explicou a você como se posta uma foto.' }
];
T.NETO = ['$n explicou que ninguém mais usa o Bobogram. Explicou devagar, com a mão no seu ombro.', '“Isso ainda existe?”, perguntou $n, olhando o seu Bobogram. Olhou mais um pouco. “Que calmo.”'];
T.KID = [
 ['sala:🍼', '$e. Três quilos e duzentos. Chegou reclamando, como todo mundo da família.'], ['festa:🎂', '1 ano! Chorou no parabéns. Eu chorei depois, lavando a forma.'], ['sala:🗣️', 'Primeira palavra: “$k”. Eu esperava outra.'],
 ['noite:🌙', 'Dormiu até as sete, sem escala. Fui ver se estava tudo bem. Fui de novo. Agora está acordad[o|a].'], ['papel:🖍️', 'Perguntei o que era o desenho. “É você.” Tenho sete dedos e estou feliz.'], ['sala:🐄', 'A casa ficou quieta por uns minutos. Fui ver. A parede agora é uma vaca.'],
 ['rua:🎒', 'Primeiro dia de aula. Um de nós chorou. $e já estava lá dentro.'], ['papel:🦷', 'Caiu um dente. A fada só tinha nota alta e ficou de passar no dia seguinte.'], ['mato:📸', '“$e, sorri para a foto.” Esta é a melhor de trinta.'],
 ['festa:🌳🌳🌳', 'Peça da escola. $e é a terceira árvore. A que está acenando.'], ['mesa:✖️', 'Dez anos. Já me corrige na tabuada.'], ['', 'Pediu para eu não postar mais nada. Estou postando que pediu.'], ['mato:📸', 'Doze. Acho que é a última foto antes de ter vergonha de mim. Tremeu. Fui eu.']
];
T.KID2 = 'Primeira palavra: “$k”. Disse olhando para a geladeira. Eu aceito.';
T.KIDO = [['Fazer careta na próxima', 'Você estreou a careta. Virou a sua foto no telefone da família inteira.', 'car'], ['Pedir para apagar', 'Apagou na sua frente. Você viu apagar. Não viu que já tinha mandado imprimir.', 'apa'], ['Escolher outra foto', 'Você escolheu uma em que só aparece a bicicleta. Foi a mais curtida do ano.', 'bic']];
T.KIDV = { car: ['No telão da festa apareceu a careta de $y. Você não tinha autorizado. Ninguém tinha perguntado.', 'Encomendaram um bolo com a sua foto. Escolheram a careta de $y. O nariz veio de brigadeiro.'],
 apa: '$P abriu a carteira para pagar a feira. A foto que você mandou apagar em $y estava lá, plastificada.', apl: 'Na carteira de $p estava a foto que você mandou apagar em $y. Plastificada, com a ponta gasta.', bic: '$P ainda mostra a foto da bicicleta, a de $y, quando perguntam de você. “É [esse|essa] aqui, atrás.”' };
T.K13 = 'A conta era sua fazia nove minutos quando $p marcou você em $i fotos. Duas são de outra criança.';
T.ML = {
 cur: ['$n respondeu, onze meses depois, àquela curtida das 3h07. Mandou um “👀”. Você está pensando no que responder desde quinta.', '$n curtiu uma foto sua de muitos anos atrás. Às 3h07. Vocês não falaram sobre isso.'],
 com: ['$n respondeu ao seu “bons tempos”: “foram”. Você leu a palavra de vários jeitos.', '$n respondeu ao seu “bons tempos” com uma foto: a mesma, tirada do outro lado.'],
 sog: ['{Seu sogro|Sua sogra} comentou, no almoço, quem tinha curtido a foto {dele|dela}. Foram onze nomes. {Ele|Ela} parou no seu lugar da mesa.', '{Seu sogro|Sua sogra} publicou outra foto e escreveu embaixo: “AGORA VAI TODO MUNDO VER”. Você viu. Curtiu na hora.'],
 fal: ['$n descobriu quem era @capivara_curiosa. Foi o ponto final: “ninguém põe ponto depois de kkk, [pai|mãe]”.'],
 blq: ['$n desbloqueou você. A primeira foto era a sua, dormindo no sofá, de boca aberta. A legenda: “em casa”.'],
 soc: ['$n ligou na quinta, como tinha prometido. Era a quinta de outro mês, de outro ano. Vocês falaram duas horas.'],
 pot: ['Você devolveu o pote de $n, lavado. $n olhou contra a luz antes de guardar.'],
 ind: ['Você descobriu para quem era a indireta de $n. Era para a operadora do cabo.'],
 not: ['$n publicou a sua nota: 4 estrelas e meia. “Perde meia porque demora a responder.”'],
 rif: ['Chegou o liquidificador da rifa de $n. Três velocidades, duas funcionando, como estava no papelzinho.'],
 lig: ['Você ligou para $n. Atendeu no primeiro toque. “Procurei e achei”, disse, muito satisfeit{o|a} com a internet.'],
 mor: T.MOR.l
};
T.RIFA = ['Saiu o resultado da rifa do liquidificador! Deu o 14. É meu.', 'Saiu o resultado da rifa do liquidificador! Deu o 7. É d[o|a] $e, que guardou o papelzinho.'];
})();
