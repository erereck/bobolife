/* BoboLife — palavra, parte 6: mais cenas de depois dos 65 contadas de outro jeito (avos_fios.js, avos_cenas.js e outras). Mesmas regras de palavra_velhice.js:
   Id, ordem, número de escolhas e efeitos são os da cena original. O que os capítulos seguintes e os ecos lembram continua valendo:
   a professora Kátia, a linha 2 das 6h12, o banco verde das cinco da tarde. O dinheiro escrito sai da resposta original (din).
   Motor: B.frescor.voz (frescor.js), pelo K de palavra.js. CARREGAR DEPOIS de palavra_adulto.js, avos_cenas.js, fama.js, diario.js, futuro.js e exterior_vida.js. */
'use strict';
(function () {
const B = window.B, CF = B && B.frescor, Q = B && B.sys && B.sys.quintal, K = CF && CF.conta;
if (!K || !Q) return;
const { tx } = Q, F = B.first, g = (m, f) => B.g(m, f), P = x => B.price(x), R$ = x => B.fmt(x);
const res = (t, r, c) => (typeof t === 'function' ? t(r, c) : tx(t, c));
const se = (b, n) => (c, r) => res(/good/.test(r.c || '') ? b : n, r, c); // deu certo | não deu
const qual = (re, a, b) => (c, r) => res(re.test(r.t) ? a : b, r, c); // as duas são boas: qual delas saiu
const acha = (re, alt, f) => (c, r) => f((r.t.match(re) || [0, alt])[1]); // a pessoa que a cena original escolheu
const fio = (k, i) => { const V = B.sys.avos, f = V && V.fio(k); return f ? f.v[i] : null; };
const CR = () => ['Cecília', 'Marina', 'Teresa', 'Alice', 'Joana'].find(n => n !== B.G.me.first && !B.G.npcs.some(p => p.first === n)) || 'Cecília'; // a mesma de avos_fios.js


K('vh_raia2', 0, [{ i: '🫧' }, 'O que fazer com os joelhos', () => `${fio('raia', 0) === 2 ? 'Hoje você desceu da arquibancada. ' : ''}O corpo quer boiar, garante a professora Kátia; quem atrapalha é a pessoa. A aula é de costas, olhando o teto, e você já quis saber o que fazer com os joelhos.`,
  'Com a mão dela nas costas, você boiou até o ponteiro grande dar meia-volta. Foi agradecer, e a professora estava do outro lado da piscina, enchendo uma boia.',
  'O espaguete é verde e tem marca de dente. Com ele embaixo dos braços, você deu a volta na piscina cumprimentando as raias, feito candidat{o}.',
  () => `Valia um picolé. ${CR()} boiou até o apito e ainda deu tchau com o pé. Você pagou o picolé e levou o truque, que era de graça: “É só pensar no almoço.”`]);
K('vh_raia3', 0, [{ i: '📏' }, 'A linha azul', () => `No fundo da raia 4 tem uma linha azul. Pra cá, dá pé. Pra lá, são treze metros de fé. A professora Kátia foi esperar na outra ponta, com a toalha aberta, e ${CR()} está na borda, de cronômetro.`,
  se(() => `Você foi e, quando achou que faltava metade, bateu com a mão na parede. “Um e cinquenta e dois”, leu ${CR()}. “Minha avó faz em nunca.”`, 'No meio do fundo, você lembrou que estava no meio do fundo. Virou de costas, tomou ar, contou os ventiladores do teto e chegou assim mesmo, de barriga pra cima.'),
  'Você segurou na corda quatro vezes, pra conversar com o coração. Na quarta, ele já estava mais calmo que você. A toalha tinha ficado no sol e estava quente.',
  'De costas não dá pra ver quanto falta, e isso ajudou bastante. Você só soube que tinha chegado quando a professora Kátia pôs a mão entre a sua cabeça e a parede.']);
K('vh_raia4', 0, [{ i: '🚌' }, 'O mar não tem borda', () => `Ônibus fretado, isopor, protetor solar atrás da orelha: a turma da piscina foi ver o mar. Ele não tem raia nem borda, e não parou quando vocês chegaram. ${CR()}, que já é da turma grande, espera na areia, de óculos de natação.`,
  'Você furou a primeira onda, engoliu a segunda e cumprimentou a terceira. Lá atrás o mar balança devagar, e a praia parece um lugar de onde você veio faz muito tempo.',
  '{p.} gritou na primeira onda, na segunda e numa que nem era onda. Aí você ensinou: “É só pensar no almoço.” Boiaram até os dedos enrugarem e saíram com fome de verdade.',
  'O sal segura melhor que o cloro. De braços abertos e orelhas dentro da água, você ouviu um barulho de pedrinhas que quem fica na areia não ouve.']);
K('vh_banco3', 0, [{ i: '🔨' }, 'Página catorze', (G, c) => (c.g ? '“Julgo procedente”, dizia a página catorze, e você teve que perguntar se isso era bom. Era. O banco verde fica. O rapaz da prancheta já estava na praça, oferecendo a própria caneta pra você assinar.' : 'A prefeitura ganhou: sai o banco, entra o totem. Na última folha, a juíza mandou avisar você do dia e da hora do descarte. A palavra “hora” estava sublinhada à mão.'),
  'A gráfica cobrava por letra, e você economizou: “Sente. Deu trabalho.” Já tem casal que marca encontro dizendo só “na plaquinha”.',
  'Você sentou às cinco, no lugar de costume. Um conhecido passou e perguntou se tinha novidade. Você disse que não, estava tudo igual. Foi a melhor notícia que já deu.',
  'O rapaz da prancheta conferiu o relógio e anunciou que ia tomar um café bem demorado. Quando voltou, só tinha quatro marcas no chão e um carrinho de feira virando a esquina, muito carregado.',
  'O totem diz “aguarde” com uma voz gentil. A turma trouxe cadeira de praia e aguarda, das quatro às sete. Descobriram que ele solta um ventinho morno por baixo. No inverno, vai ser disputado.']);
K('vh_banda3', 0, [{ i: '🎼' }, 'Hoje é você', 'Aniversário da cidade, coreto enfeitado, prefeito na primeira fila. O maestro Nicanor sentou em cima dos óculos. Pôs a batuta na sua mão com um bilhete enrolado nela: “Hoje é você. Não corra na segunda parte.”',
  qual(/respiraram junto/, 'Você ergueu o braço sem saber o que ia sair. Saiu a valsa, redonda, do começo ao fim. O maestro regeu junto, com um dedo só, escondido no bolso.', 'Você correu na segunda parte. A banda correu atrás, o coreto balançou, e as crianças dançaram em volta, achando que era assim. Chegaram ao fim um minuto antes, sem fôlego, e o povo pediu de novo.'),
  'Ela disse que não alcançava. Arrumaram um caixote de laranja. A primeira batida saiu miúda; a segunda já mandava. Você tocou a noite toda de olho naquela batuta, com muito orgulho de obedecer.',
  'Você dava a entrada com a cabeça, tocava a sua parte e virava a página com o cotovelo. O vento virou mais duas. A banda pulou direto pro hino, o povo levantou, e ficou parecendo ensaiado.']);
K('vh_amor2', 0, [{ i: '✏️' }, 'Mesa do fundo', (G, c) => `A dica era “encontro, quatro letras”. Fora dos quadrinhos, a mesma mão completou: QUINTA, DEZ HORAS, MESA DO FUNDO. Você foi. ${F(c.p)}, ${c.p.age} anos, tinha pedido dois cafés e já tomava o segundo, de nervoso.`,
  '{p.} pegou a borracha, leu a marca e devolveu. “Não precisa. Gosto de ver onde a gente errou.” Passaram a manhã errando.',
  'Você virava as páginas tão devagar que {p.} se apresentou lendo a manchete do outro lado. Era de anteontem. {Ele p} também tinha chegado cedo e dado duas voltas no quarteirão.',
  'O pão veio partido, e cada um elogiou a metade do outro. Na segunda rodada pediram dois e dividiram os dois.']);
K('vh_esc1', 0, [{ i: '📚' }, 'Até o fim do bimestre', 'Na mudança da escola caiu do armário o seu boletim da sétima série, com um buraco: Matemática, prova final. Ligaram pra você. “{O senhor|A senhora} tem até o fim do bimestre”, disse a secretária. “Deste ou daquele?”, você perguntou. Ela foi consultar.',
  'Ficou pra segunda, às sete e dez. Você comprou lápis, apontador e uma borracha com cheiro de morango. No domingo teve frio na barriga. Era o mesmo da sétima série, conservado.',
  '{n.} montou uma lousa na cozinha e não aceitou “depois eu vejo” como resposta. No quinto exercício, você pediu pra ir beber água. “Já foi”, disse {ele n}.',
  'A secretária quis saber a raça. Você improvisou um pastor-alemão. Ela escreveu tudo na ficha e manteve a prova: segunda, às sete e dez, sem o cachorro.']);
K('vh_esc2', 0, [{ i: '🚂' }, 'O trem das oito', 'Sala 7B, carteira 14. A cadeira é baixa, o lápis é novo. Na questão 3, um trem sai às oito de uma cidade que não existe. A menina de trás cutucou o seu ombro com a régua: “Moç{o}, quanto deu?”',
  se('Você somou, conferiu, dividiu e conferiu outra vez. Tirou 6,5. O professor entregou a prova virada pra baixo, por costume, e você desvirou devagar, por costume também.', 'Tirou 4. Nas suas contas, o trem chegou antes de sair. Tem recuperação em julho, e você já escolheu a carteira.'),
  'Você cochichou tão alto que a sala toda acertou a três. O professor recolheu as provas e mandou {2 c} pra diretoria. No bilhete: comparecer com um responsável.'.replace('{2 c}', 'você e a menina'),
  'Uns disseram que era a mãe. Outros, um namorado atrasado. O professor largou o giz e sentou pra ouvir. Você entregou a prova em branco e levou 7, com um recado: “pela pergunta”.']);
K('vh_radio3', 0, [{ i: '📊' }, 'O gráfico do diretor', 'A rádio comprou um programa que escolhe as músicas. Ele não tosse, não atrasa e não dá bom-dia. “Às seis não tem audiência mesmo”, disse o diretor, mostrando um gráfico do horário em que ele dorme.',
  qual(/O programa ficou/, 'Você leu rua por rua, com o número da casa. Às sete, os donos dos nomes estavam na calçada, de pantufa, pedindo correção de sobrenome. O programa ficou. O gráfico foi refeito.', 'Você chegou até a letra M. Cortaram o som no meio de uma Marlene. Ela foi até a rádio, de robe, terminar o próprio nome na porta.'),
  '{n.} errou a hora, errou a estação do ano e acertou o bom-dia. Você ouviu de casa, ainda na cama. Era bom do lado de cá também.',
  'Você agradeceu ao padeiro, ao galo do 30 e a quem ouve baixinho pra não acordar o marido. Encerrou dando a hora certa e ficou mais um pouco no estúdio, de fone.']);
const chove = (a, b) => (c, r) => tx(c.ch ? a : b, c);
K('vh_joe2', 0, [{ i: '🌦️' }, 'Consulta de noiva', 'Uma moça de véu e tênis tocou a campainha. Casa no sábado, às quatro e meia, num gramado, e não confia no aplicativo. Pediu pra falar com o joelho. O joelho, coitado, foi sincero: temporal às cinco.',
  chove('Mudaram tudo pro galpão, inclusive o noivo, que não queria. Às cinco, o céu caiu. O álbum da festa tem uma página só do seu joelho.', 'Mudaram tudo pro galpão, e fez uma tarde de cartão-postal. A noiva mandou bolo assim mesmo, com um bilhete pro joelho: “Acontece.”'),
  chove('Às cinco e pouco, choveu até dentro do bolo. A banda tocou em cima das mesas. Um ano depois ela mandou um cartão: “Foi o melhor conselho errado que já me deram.”', 'O sol ficou até a última dança. Você passou a tarde em casa, de guarda-chuva aberto na sala, só por respeito ao joelho.'),
  chove('Você falou que toldo dá um ar de festa antiga. Às cinco, embaixo dele, estavam os convidados, os garçons, um vizinho e a égua da charrete. A noiva entendeu no primeiro pingo.', 'O toldo passou a festa sem trabalho nenhum, muito elegante. À noite, serviu pra esconder os recém-casados dos tios.')]);
K('vh_joe3', 0, [{ i: '🩻' }, 'Um minuto a sós', '“É peça nova, com garantia”, disse o ortopedista, girando um joelho de metal na mão. Acaba a dor, acaba descer escada de lado. Acaba também a previsão da chuva. Você pediu um minuto a sós com a perna.',
  'A primeira chuva pegou você na rua, sem aviso. Você ia apertar o passo e lembrou que agora podia correr. Foi andando.',
  'Vocês se conhecem há muito tempo, e ele nunca mentiu. Dói às terças. Em compensação, a rua tem roupa seca o ano todo.',
  qual(/prevê vento/, 'O novo não sente nada. O velho, vendo o colega se aposentar, assumiu o posto: erra a hora, mas acerta o vento. A turma da pipa voltou.', 'O novo não avisa. O velho também não, e ainda se ofende quando você pergunta. A rua comprou um barômetro e vem mostrar pra você, por educação.')]);
K('vh_voz3', 0, [{ i: '💾' }, 'Reunião com biscoito', 'Chamaram você pra uma reunião com café e biscoito, o que não é bom sinal. A empresa comprou uma voz de computador “idêntica” e pôs as duas pra tocar. A sua dizia “hospital” com cuidado. A outra dizia “hospital” e já estava no ponto seguinte.',
  se('A carta era curta: “Aqui é a voz. Querem me trocar. Obrigad{o} pela companhia.” Na segunda, os passageiros anunciaram as paradas eles mesmos, em coro, até a empresa ligar pra você.', 'A carta foi lida, dobrada e guardada em muita carteira. A voz nova entrou assim mesmo. Só o 0047, o mais velho da garagem, continua falando como você: a máquina dele não aceita novidade.'),
  'O computador ficou com o trajeto, e você, com o ponto final. Os técnicos acharam que era pouca coisa. Tem gente que passa do próprio ponto pra ouvir.',
  'Você explicou que antes de “hospital” a gente toma ar, e depois de “escola” sorri. Os técnicos procuraram o botão de sorrir. Não tinha, e fizeram um.']);
K('vh_cam2', 0, [{ i: '🚪' }, 'Um portão qualquer', (G, c) => `${c.n} parou pra olhar uma vitrine. Depois, uma árvore. Depois, um portão que não tinha nada de mais. A turma da caminhada já ia na outra quadra. “Podem ir, eu estou passeando”, disse ${c.g === 'f' ? 'ela' : 'ele'}, com a mão na parede.`,
  c => `Você parou também, pra admirar o portão. ${c.n} contou que ali morou uma professora que jogava bola. Quando o grupo voltou, vocês ainda estavam no portão, e a história, no segundo tempo.`,
  c => `O caminho novo passa pela praça, pelo ponto de ônibus e pela porta da igreja, tudo com onde sentar. O grupo leva o dobro do tempo. ${c.n} voltou a chegar junto.`,
  c => `${c.n} pendurou o apito no pescoço e ficou um palmo mais ${c.g === 'f' ? 'alta' : 'alto'}. Apitou no banco, na sombra e na frente da sorveteria. O grupo obedeceu sempre.`]);
K('vh_cam3', 0, [{ i: '🎽' }, 'Dezoito números de peito', 'O carteiro deixou uma caixa com dezoito números de peito. O grupo da caminhada está inscrito na corrida da primavera: cinco quilômetros. Quem clicou jura que era promoção de tênis. No domingo, às sete, lá estavam vocês na largada, alongando o pescoço.',
  'No quilômetro 2, o caminhão dos cones encostou e baixou o vidro pra conversar. Vocês cruzaram a chegada em fila, de mão dada, com farol aceso e buzina. O moço das medalhas já tinha ido embora. Voltou.',
  se('No quilômetro 4 você emparelhou com um rapaz que conversava com o relógio. “Força, campeão”, você disse, e seguiu. Na chegada, guardou um copo d’água pra ele.', 'Você largou forte, forte demais, e fez amizade com a ambulância no quilômetro 3. Terminou andando, com ela do lado, de sirene desligada, por gentileza.'),
  'Teve café, broa e a única cadeira da prova. O líder parou “só um minutinho”, terminou em quinto e voltou pra pedir a receita.']);
K('vh_con2', 0, [{ dx: 'O rádio do marido dela', i: '🔈' }, 'Só pra saber que está ligado', 'A senhora tirou da sacola um rádio de pilha, embrulhado numa toalha de rosto. “Meu marido dormia com ele no ouvido. Não pega mais nada, e eu não faço questão de estação. Só queria ouvir que está ligado.”',
  qual(/fio solto/, 'Era o contato da pilha. O rádio ligou no meio de um jogo, com o volume lá em cima, do jeito que ele deixava. “Abaixa isso, Osvaldo”, disse ela, e tapou a boca.', 'A peça já não existe. Mas você trocou o fio, e a luzinha do mostrador acendeu, amarela. Ela apagou a lâmpada da sala, pra ver melhor, e a fila esperou no escuro.'),
  'Chiado também se afina. Você foi girando o botão até ela balançar a cabeça: “Mais pra cá. Aí.” Era o ponto entre duas estações onde ele parava quando pegava no sono.',
  '“Futebol, com raiva. E um programa de receita, escondido”, contou ela. No meio da frase, entendeu de onde tinha saído um certo assado de domingo e riu até a hora de fechar.']);
K('vh_con3', 0, [{ i: '🔩' }, 'Meia-volta', 'O parafuso menor caiu da sua mão outra vez. Quem achou foi a moça de 19 anos que vem todo sábado ao conserto sem trazer nada quebrado. Ela pôs o parafuso no lugar e deu meia-volta, certinho, sem apertar demais.',
  'O cabo já tem o formato dos seus dedos. Ela disse que ia ficar grande. “Fica nada, ele se acostuma”, você garantiu, e foi cuidar do café.',
  'Riscaram a mesa com giz. Do lado dela, molas e parafusinhos. Do seu, os donos. Tem aparelho que fica pronto em dez minutos e só vai embora às cinco.',
  'No primeiro sábado trouxeram uma cadeira de barbeiro. No segundo, um portão. No outro, um sino. O sino você testou, e o bairro ficou sabendo.']);
K('vh_xad3', 0, [{ i: '✉️' }, 'Chegou carta?', 'O carteiro entregou sem dizer nada. Era um envelope pequeno, da Regina: “Papai se foi em agosto, dormindo. Na véspera perguntou se tinha chegado carta. O tabuleiro continua armado na sala. É a sua vez.”',
  'Você mandou a torre. Voltou um peão da Regina, corajoso e errado, e no fim da folha: “É assim que anda, né?” É. Você comprou selo pro ano todo.',
  'Você deitou o rei na sua sala e escreveu contando. A Regina foi até o tabuleiro dele e deitou o seu lá também. Disse que a sala ficou com um jeito bom, de fim de festa.',
  'Na parede da sala estava a cara dele, que você imaginava de bigode. Não tinha. Você moveu a peça, disse “xeque” baixinho e ficou mais um pouco com a mão em cima dela.']);
K('vh_img2', 0, [{ i: '🛒' }, 'O ponto do cartaz', 'No mercado, uma moça parou o carrinho na sua frente. “É você, do ponto de ônibus!” Ela passou um ano difícil esperando ali, todo dia, do lado do cartaz da pomada. “Parecia que você sabia que ia passar.”',
  '“Passou”, ela contou: o remédio, a firma, o frio daquele ponto. Vocês bloquearam o corredor do arroz por meia hora, e as pessoas deram a volta com cuidado.',
  '“Mas a risada era sua”, ela teimou. Você pensou. O fundo era de pano, o sol era um refletor, e a risada era sua.',
  'Você pôs o nome dela na agenda, toda segunda. Ela responde com um joinha e, quando o dia é ruim, com a foto do cartaz. Aí você liga.']);
K('vh_pap1', 0, [{ i: '📜' }, 'O item verde', 'O advogado leu: Dona Quitéria, do quarto andar, partiu aos 96, deixou os quadros pra sobrinha e, pra você, o Barbosa. O Barbosa tem 30 anos, é verde e estava no encosto da cadeira. “Fecha o gás!”, gritou, com a voz dela. O advogado foi fechar.',
  'Na primeira semana, a voz de Dona Quitéria mandou você pôr um casaco, comer direito e fechar o gás. Você obedeceu a tudo. Andava bem precisad{o}.',
  'Às cinco, na janela do quarto andar, ele chamou o gato, a síndica e o rapaz do pão, cada um pelo nome, na ordem dela. O pátio respondeu.',
  'A professora de canto do segundo andar ficou com ele. Em um mês ele fazia escalas e, no agudo, mandava fechar o gás.']);
K('vh_pap2', 0, [{ i: '💬' }, 'A sua tosse na sala', 'Alguém tossiu na sala. Era a sua tosse, e você estava na cozinha. O Barbosa anda decorando tudo: o seu bocejo, o seu espirro, o seu “ai, ai” de sentar. Falta escolher uma frase. Papagaio guarda por décadas.',
  'Ele oferece ao carteiro, ao gato do telhado e ao telefone. Metade da rua já aceitou, e quem passa o café é você.',
  'Ele estreou no jogo. O seu time perdeu de virada, e veio do poleiro a sua voz: “Eu avisei.” Cobriram a gaiola. Ele repetiu, por baixo do pano.',
  'Toda noite, quando a última visita levanta, ele diz. Já teve gente que entregou a chave.']);
K('vh_quarto', 0, [{ i: '🌙' }, '“Só pra olhar”', (G, c) => `Puseram você no hospital por dois dias, “só pra olhar”. Quem olha é ${c.nm}, do leito ao lado: olha a sua janta, o seu exame, a sua visita. Tarde da noite, veio a voz: “Não dorme? Então vou te contar uma que eu nunca contei.”`,
  c => `Era sobre uma carta que ${c.gg === 'f' ? 'ela' : 'ele'} nunca mandou. Você não deu conselho. De manhã, ${c.nm} pediu papel e caneta à enfermeira.`,
  c => `A sua foi pior, e ${c.nm} mandou acender a luz pra ver a sua cara. A enfermeira separou os leitos, e vocês continuaram por mímica. Na alta, viram que fazem compras no mesmo mercado. Agora vão ter que se cumprimentar.`,
  c => `${c.nm} levou a gelatina vermelha e a verde e ficou em paz por quinze minutos. Aí perguntou se a amarela valia um segredo pequeno. Valia.`]);
K('vh_rua', 0, [{ i: '🪛' }, 'Sem pressa da nossa parte', G => `O vereador desembrulhou a placa em cima da sua mesa: “Rua ${G.me.first} ${G.me.last}”. Azul, esmaltada, sem um erro. Você quis saber quando inauguram. Ele tossiu e mexeu no açúcar. “A homenagem é póstuma. Mas sem pressa nenhuma da nossa parte.”`,
  'Você pendurou no corredor. Quem procura o banheiro agora recebe o endereço certo. À noite, você confere o trânsito.',
  'Você mandou trocar o nome: Dona Cotinha, a merendeira. O vereador ia dizer que não conhecia e parou. Conhecia. Repetia o arroz-doce dela quando tinha 8 anos. Aprovaram em uma semana.',
  'Você dispensou a avenida, que é barulhenta, e a ladeira, por consideração a quem sobe. Ficou com uma travessa de três casas e um pé de pitanga, onde bate sol às quatro. Passa lá às vezes, pra ela ir se acostumando.']);
K('vh_triciclo', 0, [{ dx: 'A ladeira de triciclo', i: '⛑️' }, 'Trinta e um por hora', 'O triciclo elétrico da rifa veio com laço no guidão, cesto, buzina e manual. O manual diz: “não ultrapassar doze por hora”. Ele nunca tinha visto a ladeira da igreja. Você já tinha, mas não desse ângulo. O painel marca trinta e um.',
  qual(/melancia/, 'Você fez a curva, e o triciclo preferiu a floricultura. Saiu com o cotovelo ralado e uma coroa de margaridas. A dona não quis cobrar: disse que combinou.', 'O sino tocou, as freiras abriram alas, e um cachorro correu do seu lado até a praça. Você parou com a buzina ainda tocando e o cabelo de outra época.'),
  acha(/cesto\. (.+?) foi a primeira/, 'A vizinha', n => `${n} entrou no cesto de costas, com a bolsa no colo e os olhos fechados. No fim da ladeira, abriu um. “Já foi?” Já. “Então sobe de novo.”`),
  'A farmácia pintou uma cruz verde no cesto. Você entrega o remédio, vê se tomaram e fica pro fim da novela. Tem gente que pede aspirina só pra você vir.']);
K('vh_nada', 0, [{ dx: 'Uma quarta livre', i: '📅' }, 'Livre', 'Na agenda, a quarta-feira diz só “quarta-feira”. Você ligou pro consultório pra conferir, e a moça confirmou: {o senhor|a senhora} está livre. Livre. Você repetiu a palavra no corredor, pra ver como soava.',
  'Você sentou perto da janela e foi ficando. Passou o gás, passou a chuva, passou a vontade de arrumar a despensa. Às seis, recomendou a experiência ao vizinho.',
  'No ponto final tinha um campinho e um time com dez. Você ficou no gol por vinte minutos, de sapato social. Perderam de pouco e pediram o seu telefone.',
  acha(/perguntou (.+?)\. "Nada"/, 'a vizinha do lado', n => `“Quem morreu?”, atendeu ${n}. Você jurou que estava todo mundo ótimo. Depois a conversa rendeu e só acabou porque o feijão pegou, dos dois lados da linha.`)]);
// quem lê o caderno vê a folha desenhada da resposta original: só muda quem adia
K('fa_caderno', 0,
  [{ i: '🥪' }, 'Assunto: um sanduíche', (G, c) => `“${g('O senhor', 'A senhora')} não vai lembrar de mim”, avisou ${c.n}, ${B.anos(c.i)}, ${B.deCid(c.c)}, na sua porta. E tinha razão. “Eu escrevi uma carta quando era criança. Era sobre um sanduíche.” Aí você lembrou. ${c.g === 'f' ? 'Ela' : 'Ele'} tirou da bolsa um caderno espiral.`,
    null, null, c => `“Eu volto quando acabar”, prometeu ${c.n}. Você ficou com a porta aberta e, na mão, uma receita de sanduíche que não era sua.`],
  [{ i: '✉️' }, 'Volta da carta', (G, c) => `Tinha uma pessoa no portão ensaiando o que ia dizer. Era ${c.n}, ${B.anos(c.i)}, ${B.deCid(c.c)}. Esqueceu o texto todo e mostrou um envelope antigo, com a sua letra. “${g('O senhor', 'A senhora')} me respondeu. A do sanduíche. Eu fui escrevendo o resto aqui.” O resto era um caderno espiral.`,
    null, null, c => `${c.n} concordou que ainda faltava um pedaço e pediu uma caneta emprestada. Levou a caneta. Você achou justo.`]);
K('w_aposentar_pergunta', 0, [{ i: '🏖️' }, 'Sessenta e cinco', () => (B.temFirma() ? 'No seu aniversário de 65, o RH deixou na sua mesa um folheto: um casal de branco andando na areia, de mãos dadas, sem chave, sem bolsa, sem nada. Você ficou preocupad' + B.o() + ' com a chave deles.' : 'No seu aniversário de 65, um cliente perguntou se você ia parar. Antes da resposta, já tinha deixado encomenda pra três meses.'), null,
  () => (B.temFirma() ? 'Você devolveu o folheto com um bilhete: “Ótima praia. Vou nas férias.” O RH mudou a sua ficha de pasta.' : 'Você pregou um aviso: “Continua aberto.” A clientela trouxe bolo e mais serviço.')]);
K('ol_voluntario', 0, [{ i: '📖' }, 'Precisa-se de gente que lê alto', 'Na porta da biblioteca, um cartaz com letra de criança: “PRECISA-SE DE GENTE QUE LÊ ALTO”. É aos sábados de manhã. A bibliotecária explicou que o último voluntário lia baixinho e dormiu antes da turma.',
  'Você fez o lobo, a avó e a porta rangendo. Na saída, um menino pediu pra mãe andar depressa: o lobo ia pegar o mesmo ônibus.',
  'Você contou da vez em que se perdeu numa feira e foi achad{o} comendo de graça na barraca de melancia. No sábado seguinte pediram de novo, e você precisou lembrar em que parte tinha aumentado.',
  'Foram duas caixas. Dentro de um romance, marcando a página 40, estava uma conta de luz antiga. Paga, graças a Deus.']);
K('ol_cruzeiro', 0, [{ i: '⚓' }, '“Comandante”', 'No folheto, um casal de cabelo branco brinda na proa, com um pôr do sol que parece cobrado à parte. São sete dias de navio, bufê, mágico e karaokê na piscina. A moça da agência já chama você de “comandante”.', null,
  'Três dias é pouco pra enjoar do mar e bastante pra entender a fila do bufê. Você voltou com um chapéu de papelão e o bingo do navio atravessado na garganta.',
  'A barca tem banco de madeira, um rádio e um comandante de chinelo. Foram quarenta minutos. Você acenou pra um rebocador, e o rebocador apitou.',
  'Você fez sete noites de navio sem sair da rede. Na quarta desligou o ventilador, que balançava demais.']);
K('a_vacina', 0, [{ dx: 'O dia da vacina', i: '🦖' }, 'Adesivo de dinossauro', 'Dia de vacina da gripe no posto. A fila dobra a esquina e tem de tudo: cadeira de praia, palavra cruzada, gente que só veio conversar. Lá na frente, uma enfermeira pergunta a cada um qual é o braço de estimação.',
  'Foi um beliscão. Você pediu o adesivo das crianças, o de dinossauro, e foi com ele à feira, à farmácia e à missa.',
  'Você passou de porta em porta, e a turma foi em bando, já de braço de fora. O que tinha mais medo entrou na frente e saiu contando vantagem.',
  { m: 'Você disse que em você não pega. Pegou na sexta.', n: 'Você passou pela fila de peito estufado. Neste inverno, por sorte, o vírus foi por outra rua.' }]);
K('ol_baile_flashback', 0, [{ i: '🪩' }, 'Músicas de época', 'O clube anunciou um baile “com músicas de época”. A época é a sua. O rapaz do som tem 22 anos e estudou o repertório pra uma prova.',
  'A roupa entrou, com jeito e um alfinete. Na porta, um casal novo perguntou em que loja você tinha alugado.',
  'Você ensinou os dois passos que resolvem qualquer música. À meia-noite tinha uma fila de jovens esperando a vez de dançar com você.',
  { b: 'O rapaz achou. Nos primeiros acordes, você já estava no meio do salão, sem lembrar de ter levantado.', n: 'O rapaz não achou e pediu pra você cantar um pedaço. Você cantou. Ele gravou e disse que vai pôr uma batida embaixo.' }]);
})();
