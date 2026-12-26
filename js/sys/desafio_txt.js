/* BoboLife — 📨 viva a minha vida (textos). TREINO faz parte do formato do código (js/sys/desafio.js): não mexa, nem para corrigir vírgula.
   {N} nome · {S} sobrenome · {C} "de Recife" · {E} "em Recife" · {A} ano · {O} "a outra Marina" · {f} o feito, em minúscula · {i} idade · {w} dinheiro · {c} causa · {o/a} pelo gênero da vida */
'use strict';
(function () {
const X = window.B.sys._desafioTxt = {};
X.TREINO = [
  [0, 'Maria|Ana|João|José|Antônio|Francisca|Marina|Luiz|Pedro|Lucas|Luana|Juliana|Mariana|Fernanda|Camila|Bruna|Gabriel|Rafael|Carlos|Paulo|Marcos|Felipe|Sandra|Severino|Priscila|Rayane|Kailane|Emanuel|Miguel|Lívia|Helena|Benjamin|Thiago|Marta|Lorena|Igor|Pietra|Kleber|Jaqueline|Beatriz|Larissa|Aparecida|Raimundo|Rosângela|Alice|Joaquim|Sofia|Laura|Valentina|Davi|Arthur|Enzo|Mateus|Cristiano|Simone|Jane|Chris|Eric|Mark|Emma|Louise|Hugo|Anna|Elisa|Marco|Yuki|Min-ho|Ji-yoo|Seo-yeon|Hiroshi|Carmen|Diego|Lucía|Mateo|Hans|Greta|Indira|Paulina|Tereza|Vera|Sebastião'],
  [1, 'Silva|Santos|Oliveira|Souza|Pereira|Ferreira|Barbosa|Monteiro|Vieira|Queiroz|Azevedo|Reis|Prado|Siqueira|Teixeira|Aguiar|Duarte|Lima|Costa|Rodrigues|Almeida|Nascimento|Carvalho|Araújo|Ribeiro|Gonçalves|Martins|Rocha|Mendes|Cardoso|Nogueira|Moreira|Batista|Fernandes|Gomes|García|Martínez|Thompson|Taylor|Young|Nelson|Jackson|Rossi|Caruso|Lombardi|Dupont|Bernard|Müller|Schmidt|Yoon|Kim|Tanaka|Sato|da Silva|dos Santos|de Souza|Ana|Beto|Mãe|Lu'],
  [2, 'Salvou uma palavra no dicionário|Virou síndico do Conde de Salamanca|Virou síndica do prédio|Foi despejada|Adotou o caramelo que salvou sua vida|Corrigiu à caneta o jornal de 2026|Pulou de bungee jump aos 44|Herdou a barraca de Madame Clotilde|Fugiu da prisão por um túnel|Ganhou na loteria com o número da vidente|Casou-se com João|Divorciou-se de Ana|Começou a namorar Francisca|Realizou o sonho: Ter a casa própria quitada|Quitou a casa própria|Chegou ao topo do Everest|Quebrou um recorde mundial|Venceu o MasterBobo|Viajou para Portugal|Trocou a cidade pela roça|Abriu a própria empresa|Achou o botão de +1 ano|Ficou milionária aos 38|Defendeu o que fez na rua aos 8 anos|Recebeu uma carta que escreveu aos 8 anos|Reencontrou o elefante Tutu, da infância|Passou a batuta para uma menina de 13 anos|Formou-se em Direito|Saiu da prisão|Deu a volta no Brasil de bicicleta|Transformou um castelo na Itália num santuário de gatos|Emoldurou o bilhete premiado que passou pela máquina de lavar|Perdeu tudo na falência da empresa|Foi eleito vereador|Conheceu o homenzinho verde do semáforo|Descobriu o segredo da obra infinita|Guardou o caderno da Dona Júlia, sem ler|Ficou sabendo da verdade sobre o mistério das tampas de pote|Terminou cinco quilômetros em último lugar|Aposentou-se|Abriu a cápsula do tempo da turma, 34 anos depois|Saiu da casa dos pais|Vendeu o fermento centenário|Atravessou uma piscina|Entrou para a máfia'],
  [3, 'Viveu, amou e esqueceu a senha do Wi-Fi.|Foi embora, mas o boleto ficou.|Fez o que pôde. Às vezes até mais.|Descanse em paz. Agora sim sem despertador.|Eu avisei que não estava me sentindo bem.|Viveu do seu jeito. Meio bobo, mas do seu jeito.|Aqui jaz Maria. Viveu, amou e esqueceu a senha do Wi-Fi.|O céu ganhou mais um anjo (que pagava as contas em dia).|O céu ganhou mais um anjo (que deixou umas continhas por aqui).|Saiu de cena, mas não dos stories.|Uma vela que queimou rápido e brilhou forte.|Ninguém foi ao velório. Só por garantia.|Prometeu muito. Cumpriu o que deu.|Levou tudo, menos o dinheiro.|Viveu do seu jeito. Meio boba, mas do seu jeito.'],
  [4, 'Milionário|Milionária|Bilionário|Workaholic|Santo|Santa|Vida simples|Realizou o sonho|Personagem de novela|Vida que dá um álbum|Especialista em terças|Lenda completa|Tutora de petfluencer|Partiu cedo demais|Pai de família numerosa|Mãe de família numerosa|Endividado|Vagabunda profissional|Criminoso|Celebridade|Subcelebridade|Empresária|Viajante|Romântica|Sortudo|Centenária|Presidente|Político|Ex-detento|Vilão de novela|Gênio|Estrela da música|Freguês desde 1952'],
  [5, 'velhice|causas naturais|dormiu e não acordou|infarto|infarto fulminante|AVC|pneumonia|câncer|insuficiência renal|insuficiência cardíaca|aneurisma|acidente doméstico|escorregou no sabonete|engasgou com uma azeitona|raio (!)|complicações de diabetes|complicações de asma|complicações de Alzheimer|complicações de Parkinson|complicações na cirurgia|acidente de carro|avalanche no Everest|paraquedas não abriu|tuberculose']
];

// ---- o que vale contar da vida de alguém: a linha do diário já vem na terceira pessoa ("Salvou uma palavra no dicionário")
X.VERBO = /^[A-ZÀ-Ý][a-zà-ÿ]*(ou|eu|iu|oi|ez|ôs|uis|eve|oube|ouxe|isse)(-se)?(?= )/;
X.FORA = /^(Nasceu |Meu |Seu |Teu |Rio |Deu os primeiros|Disse a primeira|Fez \d+ anos|Formou-se no Ensino|Concluiu o Ensino|Ganhou uma turma|Tornou-se |Ficou com a casa|Votou pela|Ouviu as previ|Enterrou |Perdeu |Despediu-se|Foi aluno|Foi aluna|Cumpriu a meta)|falec|morreu|partiu|velório|saudade|luto|abort|câncer|suic|hospital|\bUTI\b/i;
X.FORTE = [
  [/^Ganhou uma? rival/, 20],
  [/president|Marte|foguete|espaço|Everest|abduz|disco voador|recorde mundial|Bola de Ouro|Prêmio Bobel/i, 95], [/loteria|bilion|máfia|Fugiu|túnel|raspadinha/i, 88], [/^(Foi despej|Foi demit|Foi pres|Saiu da prisão|Caiu n|Levou cartão|Protagonizou|Acusou|Tentou|Emoldurou)/, 80],
  [/^(Virou|Salvou|Inventou|Transformou|Herdou|Corrigiu|Atravessou|Assombrou|Comprou a|Patenteou|Trocou|Adotou o|Venceu|Leu|Serviu|Descobriu|Entregou|Quebrou|Pulou|Saltou|Parou)/, 66], [/milion/i, 60], [/^Realizou o sonho/, 52], [/^(Casou-se|Divorciou-se|Ficou noiv|Quitou|Foi eleit|Abriu)/, 48],
  [/^(Viu|Comemorou|Conheceu|Ouviu|Recebeu|Ficou sabendo|Achou|Reencontrou|Viajou)/, 34], [/^(Começou a namorar|Formou-se|Concluiu|Contrat|Promov|Saiu da casa|Passou no|Aposentou-se)/, 24]
];

// ---- durante a vida: uma linha com o que a outra pessoa fez com esta idade, e o que você está fazendo
X.HORA = ['Com {i} anos, {O} {f}.', 'Aos {i}, {O} {f}.', 'Foi com {i} anos que {O} {f}.', 'Do outro lado, com esta mesma idade, {O} {f}.', 'Nesta altura da vida, {O} {f}.', '{i} anos. Com essa idade, {O} {f}.'];
X.AGORA = {
  preso: ['Você, hoje, tem a agenda livre e a porta trancada.', 'Daqui de dentro não dá para conferir.', 'Você tem banho de sol às dez.', 'Você trocou um pacote de bolacha por um lugar perto da janela.', 'Você já sabe a hora pelo barulho do carrinho da comida.'],
  cria: ['Você aprendeu a assobiar, mais ou menos.', 'Você está com o joelho ralado e uma figurinha repetida.', 'Você acha que gente de 30 anos é muito velha.', 'Você trocou o lanche por um lanche pior.', 'Você sabe o nome de onze dinossauros e o de um vizinho.', 'Você perdeu um casaco. Foi o terceiro.'],
  jovem: ['Você está no quarto, de porta fechada, por princípio.', 'Você pediu mais dez minutos de sono e conseguiu quatro.', 'Você tem prova amanhã e soube agora.', 'Você cortou a própria franja. Vai crescer.', 'Você está decidindo que tipo de pessoa vai ser. Por enquanto, é do tipo que dorme até tarde.'],
  rico: ['Você mandou trocar um lustre que ninguém olhava.', 'Você tem uma geladeira só para gelo.', 'Você passou a manhã procurando o controle do portão.', 'Você tem alguém para cuidar da agenda de quem cuida da sua agenda.'],
  famoso: ['Você assinou um guardanapo.', 'Você saiu de boné e óculos escuros, e reconheceram o boné.', 'Você deu uma entrevista de quatro minutos. Publicaram uma frase, que era da pergunta.', 'Você esperou uma foto terminar com o suco na mão. Não terminou.'],
  parado: ['Você abriu a geladeira três vezes hoje, para ver se tinha mudado alguma coisa.', 'Você atualizou o currículo: trocou a fonte.', 'Você está bem ocupad{o/a} com a parte de não fazer nada.', 'Você assistiu a um vídeo de gente organizando gaveta. Até o fim.', 'Você foi até a cozinha e esqueceu o que ia buscar. Voltou com um biscoito.', 'Você contou os azulejos do banheiro. Deu número ímpar.', 'Você ainda não escolheu o que vai ver, e o jantar esfriou.', 'Você tirou um cochilo de vinte minutos que durou três horas.'],
  trampo: ['Você respondeu “ciente” num e-mail e se sentiu produtiv{o/a}.', 'Você tem reunião às três, e ninguém sabe sobre o quê.', 'Você leu isso no horário do almoço, com o garfo na outra mão.', 'Você está com um copo de café que já foi quente.', 'Você passou a manhã procurando um anexo.', 'Você descobriu que a impressora sente medo. Ou sente o seu.'],
  pais: ['Você achou uma peça de quebra-cabeça dentro do sapato.', 'Você comeu a casca do pão de alguém e chamou de jantar.', 'Você respondeu quarenta e dois “por quê?” antes do café.', 'Você decorou a música de um desenho que nem queria conhecer.'],
  velho: ['Você acabou uma palavra cruzada inteira e não tinha contado para ninguém até agora.', 'Você tem uma cadeira boa, e isso também é uma conquista.', 'Você cumprimentou os passarinhos da rua pelo nome. Eles não corrigiram.', 'Você guardou um pote de sorvete, com feijão dentro.', 'Você chegou ao médico uma hora antes, por garantia, e já tinha fila.'],
  todos: ['Você descongelou um frango.', 'Você trocou a pilha do controle. Cada um com o seu ritmo.', 'Fica o registro, que ninguém aqui está comparando.', 'Você achou uma nota de vinte no bolso de uma calça. Conta?', 'Você regou uma planta de plástico por engano.', 'Você está há dois dias com a mesma música na cabeça, e só sabe o refrão.', 'Você comprou um guarda-chuva, e parou de chover.']
};
X.IGUAL = ['Você também, veja só. Deve ser coisa de família.', 'Você já fez parecido. Tem coisa que vem no começo e não adianta.', 'Nisso vocês combinaram sem combinar.'];
X.PASSOU = [
  '{i} anos. {O} parou nos {v}: daqui para a frente não tem com quem comparar.', 'Você acaba de passar {O}, que foi até os {v}. A partir de agora é mato, e o facão é seu.', '{O} foi até os {v}. Você tem {i}, e o resto da estrada é inédito.',
  'Aqui acabou o caminho d{O}. Você tem {i} anos e uma vantagem que não serve para nada, mas é sua.', 'Com {i} anos, você já viveu mais do que {O}. Ninguém trouxe bolo. Fica o aviso.', '{O} não chegou aos {i}. Se alguém perguntar como é, só você sabe responder.'
];
X.CONTA = {
  dem: ['Demissão número {n}. {O} parou na {ma}.', '{O} foi demitid{o/a} {m} na vida inteira. Você acaba de passar, e já pode levar a plantinha para casa.'], dem0: ['{O} nunca foi demitid{o/a}. Você abriu vantagem.', 'Primeira demissão. {O} morreu sem saber como é carregar a caixa com o porta-retrato.'],
  cas: ['Casamento número {n}. {O} parou no {mo} e nunca explicou.', '{O} casou {m}. Você já vai em {x} casamentos e um faqueiro repetido.'], cas0: ['{O} nunca casou. Você já teve que escolher a cor do guardanapo.'],
  fil: ['Filho número {n}. {O} parou no {mo} e dormia melhor.', 'Com {x} filhos, você passou {O}, que parou no {mo}. A mesa ficou pequena.'], fil0: ['{O} não teve filhos. Você acaba de descobrir onde foi parar o seu sábado.'],
  pri: ['Passagem pela prisão número {n}. {O} ficou na {ma}. Não era bem para competir nisso.'], pri0: ['{O} nunca foi pres{o/a}. Você resolveu testar.', 'Nisso {O} não pensou: ser pres{o/a}. A ideia foi toda sua.']
};

// ---- a mensagem pronta para mandar
X.MANDA = [
  'Te passo {N} {S}, nascid{o/a} {E} em {A}. Comigo foi até os {i} e, no caminho, {f}. Devolve quando acabar.',
  '{N} {S} nasceu de novo, e desta vez sobrou para você. Da última vez foram {i} anos e {w}. O fim: {c}.',
  'Mesma mãe, mesma cidade, mesmo nariz. Comigo, {N} {f}. Com você eu tenho até medo.',
  'Vivi a vida de {N} {S} inteira e acho que dava para melhor. Foram {i} anos e {w}. Tenta você, que eu quero ver.',
  'Cuida d{o/a} {N} para mim? Comigo {f}. Pode mudar tudo, menos o signo.',
  'Eu fui {N} {S}, {C}. {i} anos, {w} e uma certa história: {f}. Agora é a sua vez de explicar isso para a mãe del{e/a}.',
  'Precisa-se de alguém para viver {N} {S}, {C}. Não exige experiência. {O/A} últim{o/a} que tentou {f}.',
  '{N} veio ao mundo sem manual. Comigo foram {i} anos e {w}. Agora é com você.',
  'Te desafio a ser {N} {S}. Eu consegui {i} anos e {w}. Não vou dizer como, porque tem processo.',
  'Peguei {N} no berço e entreguei aos {i}. No meio disso, {f}. Quero saber o que você faz com o mesmo berço.',
  'Olha o que eu fiz com {N}: {i} anos, {w}, e {f}. Faz melhor. Ou faz pior, que também rende assunto.'
];
X.DEVOLVE = [
  'Devolvendo {N} {S}, com marcas de uso: {i} anos, {w}. No caminho, {f}.',
  'Vivi {o/a} s{eu/ua} {N}. Foram {i} anos e {w}. O placar está aí dentro, e eu não vou comentar.',
  'Acabou {o/a} {N}. Comigo {f}. Quem se saiu melhor? O jogo também não quis responder.',
  'Pronto, já fui {N}. Durou {i} anos. O fim: {c}. Abre aí para ver nós dois lado a lado.',
  'Missão cumprida, se é que era uma missão: {N} {f} e chegou aos {i}. Abre e compara com {o/a} s{eu/ua}.',
  'Sua vida voltou da revisão. {N} rodou {i} anos na minha mão e {f}.'
];
X.COMO = ['Para viver a mesma vida: abra o BoboLife, toque em Nova vida e depois em 📨 Código, e cole esta mensagem.', 'É um jogo de viver a vida toda, de graça, no navegador. Para nascer no mesmo berço, é só abrir:'];
X.COMOV = ['Para ver o placar: abra o BoboLife, toque em Nova vida e depois em 📨 Código, e cole esta mensagem.', 'Para ver o placar, é só abrir:'];
X.ERRO = {
  vazio: 'Falta colar o código. Pode ser a mensagem inteira, que o jogo acha.', nada: 'Não achei código nenhum aí. Ele começa com VIVA, é comprido e não quer dizer nada.', copia: 'Isso é a cópia de uma vida sua, que se abre em Ajustes. O código daqui começa com VIVA.',
  novo: 'Este código veio de um BoboLife mais novo do que o seu. Recarregue a página e cole de novo.', pedaco: 'O código chegou pela metade. Copie a mensagem inteira, até a última letra.', torto: 'Este código amassou no caminho: tem letra trocada. Peça para mandarem outra vez.'
};

// ---- o fim: cada lado leva alguma coisa. {Q} é "Você" ou o nome de quem mandou · {K} é o outro lado, no meio da frase · {v} o número dele · {o} o do outro
X.LEVA = {
  anos: ['{Q} leva em tempo de casa: {v} anos, contra {o}.', '{Q} leva em aniversários: {v} bolos, e {K} parou em {o}.', '{Q} leva em teimosia: foi até os {v}.', '{Q} leva em fôlego: {v} anos. {K} saiu aos {o}, alegando compromisso.', '{Q} leva em fila de banco: {v} anos delas.'],
  cedo: ['{Q} leva em rapidez: resolveu em {v} anos o que {K} arrastou por {o}.', '{Q} leva em pontualidade: aos {v} já tinha liberado a mesa.'],
  rico: ['{Q} leva em saldo: {v}, contra {o}. Caixão continua sem gaveta.', '{Q} leva em herança: {v}. Os parentes já estão a caminho.', '{Q} leva em poupança, e não levou nada.', '{Q} leva em extrato: {v}. Pouca gente morre tão organizada.', '{Q} leva na partilha: {v}, e três primos que ninguém conhecia.'],
  duro: ['{Q} leva em desapego: deixou {v}, e ninguém brigou no velório.', '{Q} leva em aproveitar a vida: sobraram {v}, e o banco nem percebeu.'],
  duro0: ['{Q} leva em desapego: não deixou um centavo, e ninguém brigou no velório.', '{Q} leva em pontaria: gastou tudo e o troco deu zero.'],
  deve: ['{Q} leva em ousadia: morreu devendo {v}, e o banco que se entenda.', '{Q} leva na conversa: conseguiu sair devendo {v}.', '{Q} leva em criatividade: {v} de dívida, e o moço do banco foi ao velório.'],
  casou: ['{Q} leva em bolo de casamento: {v} contra {o}.', '{Q} leva em otimismo: disse “para sempre” {z}.', '{Q} leva em álbum de casamento: {v}, com elenco variado.'],
  solto: ['{Q} leva em sossego: não casou, e dormiu a vida inteira no meio da cama.', '{Q} leva em paz: nenhum casamento, nenhuma discussão sobre o ar-condicionado.'],
  filhos: ['{Q} leva em mesa cheia: {v} no almoço de domingo, contra {o}.', '{Q} leva em barulho: {v} para dividir o controle remoto.', '{Q} leva em nomes para gritar da janela: {v}.'],
  semf: ['{Q} leva em silêncio: nunca pisou numa pecinha de montar.', '{Q} leva em sofá branco: ninguém para desenhar nele.'],
  demit: ['{Q} leva em recomeços: {v}, todos com caixa de papelão.', '{Q} leva em chefe para contar história: {v} mandaram embora.', '{Q} leva em bolo de despedida: {v}, e nenhum foi ideia sua.'],
  preso: ['{Q} leva em história de advogado: {v}, e uma melhor do que a outra.', '{Q} leva em chá de cadeira: {v} pela prisão.'],
  preso1: ['{Q} leva em história de advogado: uma só, mas rende.', '{Q} leva em curiosidade: viu a prisão por dentro.'],
  limpo: ['{Q} leva em ficha limpa, o que nesta família já é notícia.', '{Q} leva em bom comportamento, já que {K} conheceu a cela.'],
  saida: ['{Q} leva na saída: “{v}” é difícil de esquecer.', '{Q} leva no fim: ninguém vai errar a história no velório.', '{Q} leva em última cena: “{v}”. O roteirista pediu aumento.'],
  sono: ['{Q} leva na saída: foi sem susto e sem fila.', '{Q} leva em despedida: devagar, na idade certa, como quem apaga a luz.'],
  feito: ['{Q} leva em assunto de almoço: {f}.', '{Q} leva em currículo: {f}, e isso não se aprende em curso.', '{Q} leva em história: {f}. Tente explicar isso num elevador.', '{Q} leva em originalidade: {f}, e {K} nem pensou nisso.', '{Q} leva no quesito “como assim?”: {f}.', '{Q} leva em biografia: {f}. Dá um capítulo, fácil.', '{Q} leva em coisa que ninguém pediu: {f}.'],
  nada: ['{Q} leva em discrição: passou pela vida sem acordar ninguém.', '{Q} leva em simplicidade, que ninguém valoriza e todo mundo inveja.']
};
X.FECHA = {
  rara: ['E terminaram igual: {c}. Tem gente que não aprende nem na segunda vez.', 'Mesmo começo e mesmo fim ({c}). Alguém avisa a terceira.'], sono: ['E terminaram igual: {c}. É o melhor empate que existe.'], causa: ['As duas saíram pela mesma porta. O que mudou foi o caminho até ela.'], idade: ['As duas vidas pararam aos {i}. O destino tem pouca imaginação.'], duros: ['Dinheiro, nenhum dos lados deixou. O inventário durou um café.'],
  longe: ['Diferença de {d} anos com o mesmo berço. A culpa, portanto, é de vocês.'], eu: ['Ganhou você. Perdeu você. Está tudo em casa.', 'O júri conhece os dois lados e pediu para não se envolver.', 'Quem se saiu melhor? Você. Quem se saiu pior também.', 'Duas tentativas, a mesma pessoa. Já dá para culpar o signo.', 'Os dois lados reclamaram do juiz, que também era você.'],
  todos: ['O júri saiu para decidir e pediu pizza. Ainda não voltou.', 'Empate técnico. O técnico não quis dar entrevista.', 'Quem ganhou? Depende de quem estiver contando.', 'Mesmo berço, duas bagunças. Nenhuma pode falar da outra.', 'Fica combinado assim: cada lado conta a história do seu jeito.', 'A mãe de {N} disse que gosta das duas vidas igual. Todo mundo reparou na pausa.', 'Pelo regulamento, vence quem rir por último. Falta combinar quando.', 'O placar foi para o arquivo, na gaveta de coisas que ninguém perguntou.', 'Dava para fazer melhor? Dava. Dava para fazer pior? Também foi tentado.', 'Somando as duas, dá uma vida bem razoável.', 'O jogo perguntou à vizinha. Ela falou quarenta minutos e não respondeu.']
};
})();
