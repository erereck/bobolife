/* BoboLife — frescor, textos 3: as linhas do diário que saíam idênticas em toda vida (mortes, heranças, 18 anos, fim da escola, Serabobo).
   O começo da frase fica igual, porque outros arquivos leem (diario, press, boletim, modos); muda o que vem depois.
   CARREGAR DEPOIS de frescor.js e ANTES de js/music.js. */
'use strict';
(function () {
const B = window.B, CF = B && B.frescor;
if (!CF || !CF.menos) return;
// {m|f} concorda com a pessoa · <m|f> com você · %N primeiro nome dela
const T = (t, p) => t.replace(/%N/g, () => (p ? p.first : '')).replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (m, a, b) => (p && p.g === 'f' ? b : a)).replace(/<([^<>|]*)\|([^<>|]*)>/g, (m, a, b) => (B.G.me.g === 'f' ? b : a)).replace(/\bvocês dois\b/g, B.gpar(p, 'vocês dois', 'vocês duas'));
const GRAVE = /câncer|leucemia|tumor|alzheimer|parkinson|esclerose|cirrose|depress|bipolar|esquizo|borderline|HIV|insufici|epilepsia|AVC|infarto|alcoolismo|vício|tabagismo|IST\b|tubercul|burnout/i;
const cauda = (k, L, p) => T(L[CF.menos('l:' + k, L.map((_, i) => i))], p);
const quieta = (k, L, p) => T(L[CF.quieto('l:' + k, L.map((_, i) => i))], p); // sem sorteio: serve para o berço

// ======================================================================
// DESPEDIDAS (uma frase curta depois de "faleceu aos N anos")
// ======================================================================
const ADEUS = {
  avo: [
    'O rádio {dele|dela} continuou ligado na cozinha por mais três dias, porque ninguém quis ser quem desliga.',
    'Na gaveta do criado-mudo tinha bala, terço e um recorte com o seu nome.',
    'Você ficou com a lata de botões. Fez questão da lata.',
    'O relógio da sala parou na mesma semana. Era {ele|ela} quem dava corda.',
    'Alguém pediu a receita no velório. Ninguém sabia as quantidades. “Era no olho.”',
    'A cadeira da varanda ficou virada para a rua, do jeito que {ele|ela} gostava.',
    'O telefone de casa ainda está na sua discagem rápida.',
    'Na foto do velório está todo mundo. Fazia onze anos que não estava todo mundo.',
    'O pé de manjericão {dele|dela} passou a morar na sua janela.',
    'Você achou um caderno com as datas de aniversário da família inteira, em letra de fôrma. A sua estava sublinhada.',
    'Contaram três histórias {dele|dela} no velório. Uma você nunca tinha ouvido.',
    'O casaco ainda tinha um lenço passado no bolso.',
    'A vizinha regou as plantas {dele|dela} por um mês, sem avisar ninguém.',
    'Na última vez, {ele|ela} segurou a sua mão e perguntou se você tinha comido.',
    'Os óculos ficaram em cima do jornal, abertos.',
    'Todo mundo saiu do enterro com um pedaço de bolo embrulhado em guardanapo. {Ele|Ela} teria exigido.',
    'O celular {dele|dela} tinha quatro mil fotos. Umas três mil eram do próprio dedo.',
    'No caderno de receitas, ao lado do bolo de fubá, estava escrito: “não dar para a Neide”.',
    'A sua altura aos sete anos continua riscada no batente da porta {dele|dela}.',
    'Ninguém acertava a senha do wi-fi da casa. Era o seu nome.',
    'No mercadinho, {ele|ela} tinha uma conta aberta. Você foi pagar. Já tinham rasgado.',
    'Acharam 23 sacolas plásticas dobradas em triângulo. Cada um levou uma.',
    'Os passarinhos da varanda apareceram na hora de sempre. Alguém teve que explicar, com alpiste.',
    '{Ele|Ela} tinha deixado a roupa separada e um bilhete preso no cabide: “sem choro na hora do lanche”.'
  ],
  avoCr: [
    'Explicaram para você com muito cuidado. Você perguntou quem ia ficar com o cachorro de porcelana.',
    'Você fez um desenho, e o desenho foi junto.',
    'Durante semanas você pôs um prato a mais na mesa de brincadeira.',
    'Você perguntou quando {ele|ela} volta. Na segunda vez que perguntou, já sabia.',
    'Você dormiu com o travesseiro {dele|dela} até perder o cheiro.',
    'No carro, na volta, ninguém falou. Você contou os postes em voz baixa.',
    'Você guardou um pedaço de bolo para {ele|ela}. Ninguém teve coragem de jogar fora.',
    'Disseram que {ele|ela} “foi descansar”. Você quis saber de quê, se era {aposentado|aposentada}.',
    'Deram a você uma flor para segurar. Você segurou até o dia seguinte.',
    'Os adultos falavam baixo na cozinha. Você brincou baixo também.'
  ],
  pais: [
    'A voz {dele|dela} ainda atende na caixa postal. Você ligou duas vezes.',
    'O molho de chaves tinha uma chave que ninguém sabe do que é. Você guardou assim mesmo.',
    'Você achou os seus boletins numa pasta, em ordem, com clipe.',
    'Na padaria perguntaram por {ele|ela}. Você disse “tudo bem” e só depois percebeu.',
    'Tinha um pote no congelador com o seu nome e a data. Você demorou um ano para abrir.',
    'Você pôs o relógio {dele|dela} no pulso. Está adiantado cinco minutos, e vai continuar.',
    'Uma pessoa que você nunca viu chorou mais que todo mundo e foi embora sem dizer o nome.',
    'De todas as roupas, você ficou com o chinelo.',
    'No mercado, você pegou a marca de café que {ele|ela} gostava. Depois lembrou. Levou.',
    'A lista de compras na geladeira ficou com a letra {dele|dela}: “ovo, pilha, ligar pr<o menino|a menina>”.',
    'Você passou a tarde ensinando os outros a fazer o que {ele|ela} fazia sem ninguém ver.',
    'Vocês tinham combinado de almoçar no domingo. Você foi, e sentou.',
    'Ligaram da ótica: os óculos novos {dele|dela} tinham ficado prontos. Você foi buscar.',
    'Na carteira {dele|dela} tinha a sua foto 3x4 da segunda série, a pior de todas.',
    'A última mensagem {dele|dela} no grupo da família é a foto de um bolo, desfocada.',
    'Você levantou da cadeira e fez o mesmo barulho que {ele|ela} fazia.',
    'Você foi contar a notícia a alguém e percebeu que era sempre a {ele|ela} que contava primeiro.',
    'Tinha feijão pronto na geladeira para três dias. Vocês comeram em silêncio, e estava ótimo.',
    'Um vizinho devolveu a furadeira que {ele|ela} emprestou em outra década, com a caixa.',
    'Você abriu o armário para separar as roupas e fechou. Fica para domingo.'
  ],
  irmao: [
    'Só vocês sabiam por que aquela janela não fecha.',
    'Você ainda deixa a última fatia, por costume.',
    'No velório contaram da bicicleta. Você corrigiu os detalhes.',
    'Na última mensagem tinha um “depois a gente vê isso”.',
    'O apelido que só {ele|ela} usava não tem mais quem use.',
    'Vocês brigaram a vida inteira pelo lugar da janela. Na volta, você sentou no meio.',
    'O casaco que você emprestou em outra década estava no armário {dele|dela}, lavado.',
    'Tinha uma foto de vocês dois na carteira {dele|dela}, dobrada bem no seu rosto, para caber.',
    'Quem mais ia lembrar do nome daquele cachorro?',
    'Agora só você sabe quem quebrou o vaso. Vai continuar assim.',
    'Vocês tinham uma língua inventada. Ela perdeu metade dos falantes.',
    'Você procurou uma foto de vocês dois sem careta. Não existe.',
    'Vocês discutiram a vida inteira sobre quem era o preferido da casa. No enterro, uma tia contou: era o cachorro.',
    'No seu celular, {ele|ela} ainda está como “não atender”. Você ligou.',
    'No quarto antigo, a fita adesiva no chão ainda separa o lado {dele|dela} do seu.'
  ],
  amigo: [
    'O grupo ficou três dias em silêncio. Depois alguém mandou uma foto antiga, e ninguém parou mais.',
    'Você ainda devia vinte reais a {ele|ela}. Vai ficar devendo.',
    'Na playlist que vocês fizeram tem uma música que você sempre pulava. Agora não pula.',
    'O garçom trouxe dois copos, por costume.',
    'Você tinha um áudio {dele|dela} de quatro minutos que nunca tinha ouvido até o fim. Ouviu.',
    'A camiseta que {ele|ela} esqueceu na sua casa deixou de ser esquecida.',
    'No velório você conheceu gente que sabia tudo sobre você.',
    'Você foi contar uma coisa a {ele|ela} e já estava com o telefone na mão.',
    'Vocês iam fazer aquela viagem. O mapa continua no porta-luvas.',
    'Ficou combinado que ninguém apaga o número.',
    'Alguém leu em voz alta uma piada {dele|dela}. Era ruim. Todo mundo riu muito.',
    'Você passou na frente da casa e a luz da varanda estava acesa.',
    'Da última vez, a despedida foi um “falou”, de costas, com a mão para cima.',
    'O lugar {dele|dela} na mesa do bar foi ocupado por um casaco. Ninguém tirou o casaco.',
    'Ficou com você um guarda-chuva {dele|dela}. Desde então você sai torcendo para chover.',
    'Vocês tinham uma aposta em aberto sobre o nome de um ator. Você pesquisou. {Ele|Ela} tinha razão.',
    'Quatro pessoas disseram no velório que conheciam {ele|ela} melhor que ninguém. Você não corrigiu.',
    'Na agenda do mês que vem está escrito “almoço com %N”. Você foi e pediu por dois.',
    'Pediram para você dizer umas palavras. Você disse onze, e foram as certas.',
    'Só vocês sabiam a história inteira do ônibus errado. Agora existe uma versão só, e é a sua.',
    'No aniversário {dele|dela}, o telefone avisou. Você não desligou o aviso.',
    'O último visto {dele|dela} é de uma terça-feira. Você ainda confere.'
  ],
  conhecido: [
    'Vocês se cumprimentaram por anos e nunca passaram do tempo.',
    'Você ficou sabendo três semanas depois, na fila do mercado.',
    'O pessoal passou uma lista para as flores. Você assinou com letra caprichada.',
    'Você só sabia uma coisa sobre {ele|ela}, e era uma coisa boa.',
    'Uma conhecida em comum contou por mensagem, entre duas outras notícias.',
    'Você foi ao velório e descobriu que {ele|ela} tocava sanfona.',
    'O número {dele|dela} estava salvo com um apelido que ninguém mais entende.',
    'Você lembrou de uma tarde só, e a tarde era boa.',
    'Mandaram um cartão. Você demorou para achar as palavras e escreveu poucas.',
    'Ficou o costume de olhar para aquela porta quando passa por lá.',
    'Você quis lembrar da última conversa de vocês. Era sobre chuva.',
    'Na missa, você sentou no fundo e conhecia três pessoas.',
    'A rede social ainda sugere que vocês virem amigos.',
    'Vocês dividiram um táxi uma vez. Foi uma corrida boa.',
    'Contaram que {ele|ela} sempre perguntava por você. Você não sabia.',
    'No velório, confundiram você com outra pessoa e agradeceram muito. Você disse “de nada”.',
    'Fazia anos que você queria perguntar o que era aquela tatuagem.',
    'Você tinha um livro {dele|dela} na estante, emprestado. Leu naquela semana.',
    'Disseram o nome completo {dele|dela} no rádio, e você levou um minuto para ligar à pessoa.',
    'A vaga em que {ele|ela} sempre parava ficou vazia uma semana inteira.'
  ],
  // dividia a casa e a vida
  par: [
    'O lado {dele|dela} da cama continua feito.',
    'Você pôs dois pratos na mesa. Tirou um. Pôs de novo.',
    'Na geladeira, a lista de compras tinha o seu biscoito, com a letra {dele|dela}.',
    'Você descobriu que quem trancava a porta de noite era {ele|ela}. Agora é você, duas vezes.',
    'Os óculos {dele|dela} ficaram na página 112. Você terminou o livro em voz alta.',
    'A casa inteira tinha o barulho {dele|dela}, e você só reparou agora.',
    'Você dormiu no meio da cama uma vez. Voltou para o seu canto.',
    'No bolso do casaco {dele|dela} tinha dois ingressos para sábado.',
    'Todo mundo perguntou como você estava. Só {ele|ela} saberia responder.',
    'A escova de dente ficou no copo. Ninguém mexe na escova.'
  ],
  parN: [
    'No bolso do casaco {dele|dela} tinha dois ingressos para sábado.',
    'Todo mundo perguntou como você estava. Só {ele|ela} saberia responder.',
    'Vocês ainda não tinham decidido se era namoro ou o quê. Era.',
    'Tinha uma escova de dente sua na casa {dele|dela}. Devolveram num envelope.',
    'A família {dele|dela} guardou para você a cadeira da frente.',
    'A última conversa foi sobre o que jantar. Ficou sem resposta.'
  ],
  rival: [
    'Faltou o desempate.',
    'Você ganhou. Não contou para ninguém.',
    'A família {dele|dela} disse que {ele|ela} falava muito de você. Não disse o quê.',
    'Você ficou no velório até o fim. Alguém comentou que {ele|ela} teria feito o mesmo.',
    'Agora não tem de quem chegar na frente. Você chegou atrasad<o|a> de segunda a sexta.',
    'Entre as flores tinha uma sua. O cartão dizia só “boa”.'
  ],
  // já dividiram a casa
  foiCasal: [
    'Você ainda sabia de cor o número do sapato {dele|dela}.',
    'Na gaveta dos cabos tinha uma chave da casa que foi de vocês.',
    'Perguntaram o que você era {dele|dela}. Você pensou e respondeu: “fomos casados”.',
    'Vocês tinham parado de discutir fazia anos. Faltou contar isso um para o outro.',
    'A receita que você faz aos domingos foi {ele|ela} quem ensinou.',
    'Você era a única pessoa do velório que sabia que {ele|ela} tinha medo de borboleta.',
    'Perguntaram se você queria dizer alguma coisa. Você respondeu que já tinha dito muito, em outra época.',
    'A maior briga de vocês foi por causa de um tapete. O tapete continua com você.',
    'Sobrou uma foto em que vocês estão rindo de alguém que ficou fora do quadro.'
  ],
  // já foi da turma
  foiTurma: [
    'Fazia tempo que vocês não se falavam. A piada interna veio inteira, sem esforço.',
    'Na foto da turma, {ele|ela} é quem saiu piscando.',
    'Alguém reativou o grupo antigo só para avisar. Todo mundo respondeu em um minuto.',
    'Vocês tinham prometido marcar alguma coisa. A mensagem ainda está lá, com um joinha.',
    'Você reconheceu metade da turma pela risada, do outro lado da rua.',
    'O apelido {dele|dela} voltou na hora. O sobrenome, vocês tiveram que ler na faixa.',
    'Vocês pararam de se falar por preguiça. Antes fosse briga.',
    'Alguém levou a foto de uma viagem antiga. {Ele|Ela} era o único rosto em foco.'
  ],
  parente: [
    'Nos almoços de família, a cadeira da ponta ficou vaga. Ninguém quis assumir.',
    'Era {ele|ela} quem sabia o nome de todo mundo nas fotos antigas.',
    'Acharam no armário {dele|dela} um presente embrulhado, sem nome.',
    'A família se reuniu e prometeu se ver mais. Desta vez, marcou data.',
    'O pavê do Natal vai ter que ter outro responsável.',
    'Ninguém mais sabe cantar aquela música até o fim.',
    'No velório, duas partes da família que não se falavam dividiram um guarda-chuva.',
    'Você herdou a piada {dele|dela}. Vai ter que contar todo ano.',
    'O grupo da família ficou sem “bom dia” às seis da manhã. Às sete, alguém assumiu.',
    'O cofre {dele|dela} levou dois dias para abrir. Dentro estava a senha.',
    'No velório, descobriram o apelido {dele|dela} no trabalho. Era “furacão”.',
    'Duas parentes disputaram quem chorava mais. Deu empate, com café.',
    'O álbum de figurinhas {dele|dela} está completo, menos uma. A família inteira está procurando.',
    'Sobrou uma cadeira de praia com o nome {dele|dela} escrito a caneta. Ninguém senta nela.',
    '{Ele|Ela} pagava a escola de um vizinho, em segredo. O vizinho contou.',
    'A sobremesa do Natal tinha um ingrediente secreto. Contaram no velório: era leite condensado.'
  ],
  pet: [
    'A casa ficou com um barulho a menos, e foi o que mais se ouviu.',
    'Você ainda abre a porta devagar, para não acertar em ninguém.',
    'Ficou um brinquedo embaixo do sofá. Você achou meses depois e deixou lá.',
    'Você passou uma semana desviando do lugar onde {ele|ela} dormia.',
    'O carteiro perguntou. O padeiro também. {Ele|Ela} conhecia mais gente que você.',
    'O canto da sala continua com a marca.',
    'Sobrou meio pacote de comida no armário. Ninguém teve pressa de resolver.',
    'Na foto da geladeira {ele|ela} saiu com a língua de fora, e é a melhor foto da casa.',
    'Você ainda separa um pedacinho do almoço, sem perceber.',
    'O veterinário mandou um cartão escrito à mão. Chamou {ele|ela} de “paciente exemplar”, e era mentira.',
    'Por um mês, você acordou às seis para ninguém.',
    'O sofá voltou a ser seu. Ninguém tinha pedido.',
    'Você achou um pelo {dele|dela} no casaco de frio, num dia de calor. Guardou o casaco como estava.',
    'A marca de dente no pé da mesa não vai ser lixada.',
    'A coleira ficou no gancho da entrada, do lado das chaves.',
    'Continua proibido sentar naquele canto.'
  ],
  // papagaio, coelho, cavalo, peixe...
  bicho: [
    'Você ainda passa por lá na hora da comida.',
    'O canto {dele|dela} ficou do mesmo tamanho e parece maior.',
    'Sobrou ração para um mês. Você deu a um vizinho e explicou mais do que precisava.',
    'Na rua, ninguém tinha conhecido um bicho dessa idade. Você contava a idade {dele|dela} com orgulho.',
    'O veterinário disse que foi uma vida boa. Você concordou com a cabeça.',
    'Uma criança da rua deixou um desenho na sua porta. {Ele|Ela} está sorrindo, o que nunca aconteceu.',
    'Você teve que explicar por que estava daquele jeito. Metade entendeu.',
    'Enterraram {ele|ela} no quintal de um parente, com discurso. O discurso foi seu.'
  ],
  fora: [
    'Você assistiu ao velório por chamada de vídeo. A imagem travou num abraço.',
    'A passagem mais próxima era para dali a quatro dias. Você ficou olhando a tela até ela apagar.',
    'Do outro lado da ligação, alguém segurou o telefone perto da janela, para você ouvir a rua de lá.',
    'Aqui ninguém conhecia {ele|ela}. Você contou para a moça da padaria daqui, que não entendeu metade e deu um café.',
    'Você acendeu uma vela na pia da cozinha, no fuso errado.',
    'Mandaram pelo correio uma caixinha com um relógio parado e um bilhete de quatro linhas.',
    'A família pôs o celular numa cadeira, na primeira fila, com você dentro.',
    'Você achou no mapa a rua {dele|dela} e ficou um tempo parad<o|a> na frente da casa, pela tela.',
    'Você fez a receita {dele|dela} com o que tinha no mercado daqui. Ficou parecido. Foi o pior.',
    'A notícia chegou às três da manhã daqui. Você respondeu a todo mundo até clarear.'
  ],
  longe: [
    'Vocês não se falavam fazia tempo. Você ficou com a parte da conversa que faltava.',
    'Você soube por outra pessoa e não soube que cara fazer.',
    'Não deu tempo de fazer as pazes. Também não deu tempo de brigar de novo.',
    'Você ensaiou por anos o que ia dizer. Ficou ensaiado.',
    'Você não foi ao velório. Perguntou quem tinha ido, duas vezes.',
    'Você lembrou primeiro das coisas ruins. As boas demoraram uma semana e chegaram todas juntas.',
    'Alguém disse “no fundo, vocês eram iguais”. Você passou a semana procurando um argumento.',
    'Você tinha apagado o número. Dois dias depois, lembrou de cor.',
    'A última conversa de vocês foi sobre dinheiro. Nem era muito.',
    'Sobrou um pedido de desculpas sem endereço.',
    'Você ficou do lado de fora do velório, com quem fumava. Você não fuma.'
  ],
  // o pai que sumiu antes de você nascer
  sumiu: [
    'Quem ligou foi uma pessoa da família {dele|dela}, falando baixo, como quem disca para o número errado.',
    'No velório contaram uma porção de histórias {dele|dela}. Você ouviu como quem ouve a vida de um vizinho.',
    'Você foi até a esquina do velório e voltou.',
    'Pediram uma foto {dele|dela}. A única que você tinha era metade: a outra tinha sido cortada.'
  ]
};
const GRUPO = { avo: 'avo', mae: 'pais', pai: 'pais', irmao: 'irmao', amigo: 'amigo', melhoramigo: 'amigo', conhecido: 'conhecido', colega: 'conhecido', chefe: 'conhecido', inimigo: 'longe', ex: 'conhecido', excon: 'foiCasal', cunhado: 'parente', sogro: 'parente', primo: 'parente', tio: 'parente', sobrinho: 'parente', pet: 'pet' };
let indo = null; // quem está partindo agora (B.killNpc em andamento)
const kill0 = B.killNpc;
B.killNpc = function (p) { const a = indo; indo = p; try { return kill0.apply(this, arguments); } finally { indo = a; } };
const adeus = t => {
  const p = indo, G = B.G; if (!p || !p.first || !t.includes(p.first)) return '';
  if (/^(conjuge|namorado|noivo|rival)$/.test(p.rel)) return G.prison || B.away() || G.me.age < 13 || (p.bond != null && p.bond < 25 && p.rel !== 'rival') ? '' : p.rel === 'rival' ? cauda('mt_rival', ADEUS.rival, p) : p.rel === 'conjuge' || p.livesWith ? cauda('mt_par', ADEUS.par, p) : cauda('mt_parN', ADEUS.parN, p);
  let g = GRUPO[p.rel]; if (!g) return '';
  if (g === 'irmao' && (p.rlHalf || p.achado)) g = 'parente'; // meio-irmão ou gêmeo achado depois de adulto não dividiu o quarto
  if (g === 'conhecido' && G.am && Array.isArray(G.am.ids) && G.am.ids.concat(G.am.ex || []).includes(p.id)) g = 'foiTurma';
  if (g === 'conhecido' && p.xa) g = 'foiTurma'; // foi amigo e perdeu o contato (people.js)
  if (G.me.age < 5) return ''; // pequeno demais para guardar a cena
  if (g === 'avo' && G.me.age < 11) g = 'avoCr';
  else if (G.me.age < 13 && g !== 'pet') return '';
  if (g === 'pais' && p.away) return cauda('mt_sumiu', ADEUS.sumiu, p);
  if (g !== 'pet' && g !== 'conhecido' && g !== 'foiTurma' && p.bond != null && p.bond < 25 && !(g === 'amigo' && G.am && Array.isArray(G.am.ids) && G.am.ids.includes(p.id))) g = 'longe'; // da turma ninguém morre brigado
  if ((G.prison || B.away()) && g !== 'longe') return ''; // de lá, a cena seria outra
  if (['avo', 'pais', 'irmao', 'amigo', 'parente'].includes(g) && !CF.v.perto(p)) g = 'fora';
  if (g === 'pet' && !/^(Cachorr|Gat)/.test(B.relName(p))) g = 'bicho';
  if (g === 'fora' && G.country !== 'BR' && G.evDone && G.evDone.ex_velorio == null) return cauda('mt_fora_ex', ADEUS.fora.slice(2), p); // o velório de longe ainda vai ser contado (exterior_vida.js)
  let r = cauda('mt_' + g, ADEUS[g], p); if (B.astro && B.astro(G) && /confundiram você com outra/.test(r)) r = cauda('mt_' + g, ADEUS[g], p);
  return r;
};

// ======================================================================
// AS OUTRAS LINHAS
// ======================================================================
const HERDA = [
  'Junto veio uma pasta com elástico e um bilhete: “não gasta tudo de uma vez”.',
  'O cartório levou quatro meses e errou o seu nome duas vezes.',
  'O inventário também tinha uma bicicleta sem roda. Você ficou com ela.',
  'Você olhou para o extrato e trocaria tudo por uma ligação.',
  'Na mesma conta tinha um débito mensal de um jornal que ninguém assina há dez anos.',
  'O dinheiro estava numa poupança com o seu nome escrito errado, aberta no dia em que você nasceu.',
  'A partilha foi resolvida na mesa da cozinha, com café, em vinte minutos. A família inteira ficou orgulhosa.',
  'Dividiram o dinheiro sem briga. A briga foi pela panela de ferro.',
  'O gerente deu os parabéns e depois os pêsames, nessa ordem.',
  'Você separou uma parte para fazer alguma coisa de que {ele|ela} ia rir.',
  'No extrato aparecia a assinatura de uma revista de pesca. {Ele|Ela} nunca pescou.',
  'Um pedaço veio em moedas, num pote de azeitona.',
  'Na lista de bens tinha também um terreno que, segundo a prefeitura, é um lago.',
  'Três parentes lembraram, na mesma tarde, que sempre gostaram muito de você.',
  'O advogado leu tudo com voz de locutor. Na parte do seu nome, tossiu.',
  'Você prometeu não mexer. Durou até o conserto da geladeira.',
  'Você pagou uma conta atrasada e comprou flores. Sobrou o resto.',
  'No envelope tinha ainda um vale-presente vencido e uma foto sua de fantasia.'
];
// cada doença comum tem o seu jeito de aparecer (vem antes do diagnóstico, como nas outras)
const SINT = {
  gastrite: ['O café cobrou a conta.', 'Às três da manhã, o pastel voltou a se manifestar.', 'Você contou ao médico o que costuma almoçar, e ele pediu para você repetir.', 'Proibiram café, fritura, molho e o seu restaurante preferido.', 'O estômago avisou primeiro pelo barulho, no meio de um minuto de silêncio.', 'Você passou a andar com bolacha de água e sal no bolso, como quem anda com documento.', 'O limão da casa foi dado ao vizinho.'],
  'colesterol alto': ['O laudo usava a palavra “torresmo”.', 'Os números do exame pareciam um telefone com DDD.', 'Você jurou que era só a gema.', 'O médico olhou o exame, olhou para você e perguntou do queijo.', 'Você perguntou se azeitona conta.', 'Trocaram o seu pastel por uma maçã. Você olhou para a maçã um bom tempo.', 'A manteiga foi embora da mesa, e o pão ficou sem assunto.'],
  dengue: ['Um mosquito de meio centímetro ganhou de você.', 'Doía até o cabelo.', 'O vaso de planta do vizinho é o principal suspeito.', 'Você passou quatro dias na cama e decorou o forro do quarto.', 'O agente de saúde olhou o pratinho do vaso, olhou para você e anotou.', 'Você sentiu dor num músculo que nem sabia que tinha comprado.', 'O termômetro subiu, e você acompanhou cada décimo como quem acompanha apuração.', 'Você bebeu tanta água de coco que o vendedor perguntou se era para revenda.', 'O mosquito te encontrou no único dia sem repelente.'],
  enxaqueca: ['A luz da geladeira parecia um holofote.', 'Você pediu para o vizinho mastigar mais baixo.', 'Você passou a tarde num quarto escuro, de mal com o mundo.', 'Uma colher caiu no prato, e você sentiu no dente.', 'O relógio de parede foi passar o dia no quintal.', 'Você pediu silêncio a um gato.', 'Você pôs óculos escuros para abrir a geladeira.', 'Alguém passou perfume no elevador, e o seu dia acabou ali.', 'Você descobriu que a vizinha usa salto às seis da manhã.', 'O cheiro do almoço do prédio inteiro subiu de uma vez.'],
  conjuntivite: ['Você acordou, e um dos olhos não quis vir junto.', 'Ninguém aceitou o seu aperto de mão.', 'Você estava com um olho vermelho e o outro com pena.', 'Você ganhou uma toalha só sua, com o nome escrito à caneta.', 'Você piscou para a pessoa errada na fila. Era só o olho.', 'Você andou de óculos escuros na chuva e deu várias explicações.', 'A pomada embaçou o mundo por uma semana, e ele até melhorou.', 'Você assistiu à novela com um olho e pediu para contarem a outra metade.', 'O travesseiro foi interditado.', 'Todo mundo em casa passou a lavar a mão antes de falar com você.'],
  'hipertensão': ['O aparelho apertou o seu braço, apertou de novo e pediu para chamar alguém.', 'A enfermeira mediu três vezes e foi buscar o outro aparelho.', 'O saleiro foi o primeiro a ser avisado.', 'Disseram para você evitar preocupação, e você ficou preocupad<o|a>.', 'O médico pediu menos sal, menos pressa e menos grupo da família.', 'Você ganhou um caderninho para anotar a pressão. A primeira semana parece placar de basquete.', 'A braçadeira apitou, e a sala de espera inteira olhou.', 'Você tirou o sapato, a jaqueta e o relógio antes de medir, para ajudar. Não ajudou.'],
  'insônia': ['Você já sabe a que horas passa o caminhão do lixo.', 'Às quatro da manhã, você ficou íntim<o|a> do teto.', 'Você contou carneiros até eles pedirem folga.', 'Você arrumou a gaveta de talheres às três e quarenta.', 'O vizinho da frente também não dorme. Vocês já se conhecem pela luz da janela.', 'O travesseiro já foi virado onze vezes, e não tem um terceiro lado.', 'Você dormiu numa fila e ficou acordad<o|a> na cama.', 'Você já decorou os comerciais das três da manhã, com os preços.', 'Você levantou para beber água e, já que estava lá, limpou o forno.'],
  'transtorno de ansiedade': ['Você chegou quarenta minutos antes da consulta para dizer que estava tudo bem.', 'O coração corria sem ninguém atrás.', 'A psicóloga perguntou desde quando, e a sessão inteira foi sobre isso.', 'Você ensaiou por dois dias uma ligação de dois minutos.', 'A sua lista de preocupações já tinha índice.', 'Você respondeu “tudo bem” tão rápido que perguntaram de novo.', 'Você releu sete vezes uma mensagem que dizia “ok”.', 'Você fez a mala três dias antes de uma viagem de um dia.', 'O telefone tocou, e você ficou olhando até ele desistir.'],
  catarata: ['Você elogiou a neblina. Era dia de sol.', 'Você cumprimentou um cabide na casa de um amigo.', 'O jornal foi ficando com a letra de outro país.'],
  osteoporose: ['A radiografia saiu transparente demais.', 'O médico pediu cuidado com tapete, escada e criança correndo.', 'Você tropeçou num chinelo, e o chinelo saiu inteiro.', 'Os tapetes da casa foram enrolados e guardados em pé, de castigo.', 'Receitaram sol, leite e corrimão.'],
  artrite: ['A tampa do pote de azeitona ganhou pela primeira vez.', 'Os seus dedos começaram a prever chuva, com mais acerto que a TV.', 'Abotoar a camisa virou uma atividade com começo, meio e fim.', 'A chave de casa passou a pedir as duas mãos.', 'Você e o botão da calça negociaram por dez minutos.'],
  diabetes: ['O médico olhou o exame e perguntou do pudim.', 'Você andava bebendo água como quem apaga incêndio.', 'O açucareiro saiu da mesa no mesmo dia, sem se despedir.', 'Você perguntou se a fruta do bolo conta como fruta.', 'O furinho no dedo virou o primeiro compromisso do dia.'],
  'hérnia de disco': ['Você abaixou para pegar uma meia e ficou por lá.', 'Foi o sofá. Você jura que levantou com os joelhos.', 'Você espirrou e teve que deitar no chão da sala. O chão estava ótimo.', 'Você se abaixou para amarrar o sapato e aproveitou para ficar um tempo por lá.', 'Três pessoas ensinaram três alongamentos, um contra o outro.'],
  'Bobovírus': ['O café perdeu o gosto, e você culpou a padaria.', 'O teste deu dois risquinhos. Você leu o manual de novo, com esperança.', 'Você já conhecia o corredor do hospital. Desta vez conheceu o teto.'],
  'pedra no rim': ['Às duas da manhã, você prometeu beber água pelo resto da vida.', 'O médico apontou na tela um pontinho branco, todo orgulhoso.', 'Você descreveu a dor com as mãos, porque não havia palavra.', 'Em uma hora, você experimentou todas as posições do sofá.', 'Eram quatro milímetros. Você jurava que era um paralelepípedo.'],
  'chulé crônico': ['O médico pediu para você calçar de novo.', 'O cachorro do vizinho parou de visitar.', 'O sapateiro fez um desconto para você não voltar.'],
  'calvície': ['O ralo do banheiro sabia antes de você.', 'Você achou uma foto antiga e ficou um tempo olhando a franja.', 'O pente durou mais que o combinado.', 'No salão, terminaram na metade do tempo e cobraram o mesmo.', 'Você passou a sentir o vento com mais detalhes.', 'O mesmo xampu já dura um ano.', 'Numa foto tirada de cima, você perguntou quem era.'],
  miopia: ['Você acenou, com carinho, para um poste.', 'O ônibus já tinha passado quando você conseguiu ler a placa.', 'Você entrou no carro errado e chegou a pôr o cinto.', 'Você fez sinal para o caminhão do lixo, cert<o|a> de que era o ônibus.', 'Você atravessou a rua para falar com um conhecido. Era um cartaz.'],
  acne: ['Você contou onze no espelho e desistiu de contar.', 'O travesseiro, o chocolate e o sabonete foram interrogados.', 'Apareceu na véspera da única foto do ano.', 'Nasceu uma no meio da testa, com vista para todos os lados.', 'Você descobriu qual é o seu lado de tirar foto.', 'Cada parente receitou uma pasta diferente, e uma delas era de dente.', 'Você passou a conhecer o espelho do banheiro por centímetro.'],
  asma: ['Você subiu um lance de escada e ficou lendo o quadro de avisos até o ar voltar.', 'O gato da vizinha foi inocentado. O tapete, não.', 'A bombinha ganhou um bolso só dela.', 'Você riu de uma piada boa e teve que pedir licença.'],
  pneumonia: ['Era “só uma tosse” fazia três semanas.', 'O médico pediu para você dizer trinta e três e parou no trinta.', 'Você tossiu na sala de espera, e a fila inteira mudou de lugar.', 'O estetoscópio demorou num ponto das costas, e ninguém falou nada.'],
  'apendicite': ['Você achou que era o pastel.']
};
const SINT_C = {
  catapora: ['Você amanheceu com bolinhas e achou que era caneta.', 'Você ligou os pontos com canetinha antes que alguém visse.', 'A casa inteira contou as suas bolinhas. Deu 84, 91 e “muitas”.', 'Você passou uma semana de luvas de lã, por decisão da casa.'],
  piolho: ['A sala inteira coçou a cabeça na mesma aula.', 'Veio um bilhete na agenda, escrito com muito cuidado.', 'O pente fino foi passado três vezes, com contagem.', 'Você achou que eram amigos.'],
  caxumba: ['Você acordou com cara de quem guarda uma bala.', 'O espelho mostrou um lado do rosto maior que o outro. Você chamou a família para ver.', 'Você passou a semana de lenço amarrado na cabeça, igual a desenho antigo.'],
  conjuntivite: ['Um dos seus olhos colou de noite, e você contou como se fosse vantagem.', 'Metade da sua turma estava de óculos escuros.', 'Você ficou de fora do pega-pega, com colírio e muita raiva.', 'Você acordou piratinha, de um olho só.'],
  acne: ['Saiu a primeira. Você deu nome.', 'A primeira nasceu na ponta do nariz. Você entrou na escola de lado.', 'Você pôs um curativo em cima e disse que tinha sido uma briga.'], miopia: ['Você deu bom-dia para um arbusto.', 'Na escola, você copiava a lousa do caderno do lado.', 'A professora perguntou o que estava escrito na lousa. Você perguntou que lousa.', 'Você contou que as árvores são bolas verdes. Em casa, marcaram consulta.']
};
const sintoma = t => { const m = /com ([^.]+)\.$/.exec(t), a = B.G.me.age, L = m && CF.v.livre() && (a < 13 ? SINT_C : SINT)[m[1]]; const vez = L && ['sint', 'sinb', 'sinc'].slice(0, Math.max(1, L.length / 3 | 0)).find(x => CF.ha(x + m[1]) !== 0); return !vez ? '' : (CF.anota(vez + m[1]), `${cauda('si_' + m[1] + (a < 13 ? 'c' : ''), L)} ${t}`); };const R = [
  [/^Você herdou R\$.* (do seu|da sua) .+\.$/, t => { const p = indo || null; return `${t} ${cauda('her', HERDA, /da sua/.test(t) ? { g: 'f' } : p || { g: 'm' })}`; }],
  [/^Você completou 18 anos! Agora é maior de idade\. 🎉$/, () => 'Você completou 18 anos! ' + cauda('m18', [
    'Agora é maior de idade. 🎉',
    'Pediram o seu documento na porta e, pela primeira vez, você queria que pedissem. 🎉',
    'À meia-noite não aconteceu nada. Ao meio-dia chegou um boleto. 🎉',
    'A partir de hoje, a culpa é oficialmente sua. 🎉',
    'Você assinou o próprio nome num papel importante e errou o sobrenome. 🎉',
    'Alguém em casa disse “agora é por sua conta” e depois perguntou se você tinha levado casaco. 🎉',
    'Você esperava se sentir diferente. Sentiu fome. 🎉',
    B.G.royal && B.sys.royal && B.sys.royal.active(B.G) ? 'Tiraram o quadro da girafa do seu quarto e puseram o retrato de um bisavô. A girafa era mais simpática. 🎉' : 'O posto de saúde passou você da sala com girafa na parede para a sala sem nada na parede. 🎉',
    'Você ganhou uma carteira de couro, vazia, com um cartão dentro: “boa sorte”. 🎉',
    'No banco, perguntaram se o seu responsável vinha junto. Você olhou para trás. 🎉',
    'O presente da família foi uma chave de casa. Cópia. 🎉',
    'Você foi comprar uma coisa proibida para menores e voltou com um sorvete. 🎉',
    'Chamaram você de “<senhor|senhora>” no ponto de ônibus. Você cedeu o lugar por susto. 🎉',
    'Agora você pode votar, assinar contrato e dormir tarde. Dormiu tarde. 🎉',
    'Você fez uma lista do que ia mudar. O quarto continua igual. 🎉',
    'A vizinha que viu você nascer contou que viu você nascer. Vai contar até os seus quarenta. 🎉'
  ])],
  [/^Você concluiu o Ensino Fundamental e entrou no Ensino Médio! 🎓$/, t => `${t} ` + cauda('ef', [
    'Os livros ficaram mais grossos e o recreio, mais curto.',
    'A mochila de rodinhas foi aposentada sem cerimônia.',
    'Agora são onze professores, e cada um acha que só existe a matéria dele.',
    'No primeiro dia você se perdeu e assistiu a meia aula do terceiro ano.',
    'A turma dos grandes virou a sua. De perto, ninguém era tão grande.',
    'Você doou os lápis de cor e ficou com o azul.',
    'O inspetor já sabe o seu nome, o que nunca é bom sinal.',
    'Apareceu uma matéria com letra no meio dos números.',
    'O professor de Física começou com “isto é fácil”. Foi a última frase que você entendeu.',
    'Você ganhou um armário, um cadeado e, em dois dias, um armário emperrado.',
    'Perguntaram o que você quer fazer da vida. Era só a aula de apresentação.',
    'A merenda é a mesma. Mudou quem fura a fila.',
    'A lista de material pede uma calculadora que custa mais que uma bicicleta.'
  ])],
  [/^Você se formou no Ensino Médio! 🎓🎉/, t => `${t} ` + cauda('em', [
    'Você devolveu o livro da biblioteca com dois anos de atraso, e a bibliotecária abraçou o livro.',
    'A camiseta do uniforme foi assinada por 43 pessoas, uma delas o carteiro.',
    'Na foto da turma, você é quem está olhando para o lado.',
    'O sinal tocou pela última vez e metade da turma continuou sentada.',
    'O porteiro disse “até segunda”, por costume.',
    'Sobrou um cadeado de armário cujo número você nunca mais vai esquecer.',
    'Você jurou manter contato com 38 pessoas. Era sério, na hora.',
    'O professor mais bravo da escola foi o único que chorou.',
    'Você jogou o capelo para o alto e pegou o de outra pessoa. Ficou melhor em você.',
    'Devolveram um estilingue seu, confiscado no sexto ano, com etiqueta e data.',
    'A cantina perdoou a sua dívida de dois salgados e um suco.',
    'A família ocupou duas fileiras e bateu palma também para um menino que ninguém conhecia.',
    'A diretora errou o seu sobrenome no microfone. Está na gravação, para sempre.',
    'Você limpou a carteira em que tinha escrito o seu nome. Só por cima.'
  ])],
  [/^📱 Você ganhou seu primeiro celular! (.+) já te adicionou no grupo da família do ZapZap\. Começou\.$/, (t, m) => cauda('cel', [
    '📱 Você ganhou seu primeiro celular! %Q já te adicionou no grupo da família do ZapZap. Começou.',
    '📱 Você ganhou seu primeiro celular! Em quatro minutos já estava no grupo da família do ZapZap. Em cinco, tinha recebido onze “bom dia”. Eram seis da tarde.',
    '📱 Você ganhou seu primeiro celular! %Q pôs você no grupo da família do ZapZap e avisou: tudo o que você escrever lá será lido em voz alta no domingo.',
    '📱 Você ganhou seu primeiro celular! A tela já veio trincada, “para você não sofrer depois”. O grupo da família do ZapZap foi instalado de fábrica.',
    '📱 Você ganhou seu primeiro celular! %Q salvou o próprio número na sua agenda quatro vezes, com nomes diferentes, para garantir.',
    '📱 Você ganhou seu primeiro celular! A primeira ligação foi de %q, da cozinha, para saber se estava funcionando.',
    '📱 Você ganhou seu primeiro celular! A regra é desligar às nove. Às nove e um, o grupo da família do ZapZap mandou um vídeo de um porco dançando.',
    '📱 Você ganhou seu primeiro celular! %Q mandou a primeira mensagem: “chegou?”. Vocês estavam na mesma sala.',
    '📱 Você ganhou seu primeiro celular! A primeira foto é do teto. A segunda também. As duas estão guardadas.',
    '📱 Você ganhou seu primeiro celular! Era de %q, com outra capinha e trezentas fotos de nota fiscal.',
    '📱 Você ganhou seu primeiro celular! A senha é o nome do seu bicho de pelúcia, e a família inteira acertou de primeira.'
  ]).replace('%Q', () => m[1]).replace('%q', () => m[1].charAt(0).toLowerCase() + m[1].slice(1))],
  [/^Seu nome foi parar (?:no Serabobo|na lista de devedores)\. As ligações de cobrança começaram\.$/, t => t.replace(/As ligações.*$/, '') + cauda('ser', [
    'As ligações de cobrança começaram.',
    'A moça da cobrança liga todo dia às oito. Já sabe que você toma café sem açúcar.',
    'A loja de colchões retirou o cumprimento.',
    'Um robô chamado Edson liga de hora em hora e diz que está preocupado com você.',
    'Você tentou parcelar uma torradeira e a máquina riu.',
    'Chegou uma carta com o seu nome em negrito. Não era convite.',
    'O telefone toca, você não atende, e os dois lados sabem.'
  ])],
  [/^Você limpou seu nome no Serabobo! 🧼$/, t => `${t} ` + cauda('lim', [
    'O robô da cobrança ligou uma última vez, para dar tchau.',
    'No mesmo dia chegaram quatro cartões de crédito que você não pediu.',
    'Você comprou uma torradeira em dez vezes, só para ver se dava.',
    'O gerente do banco voltou a lembrar o seu nome.',
    'Você imprimiu o comprovante e deixou na mesa, virado para as visitas.',
    'O telefone ficou mudo a semana inteira, e você estranhou.'
  ])],
  // aqui a variação vem antes: press.js lê do nome da doença até o fim da linha
  [/^Você foi diagnosticad[oa] com .+\.$/, t => sintoma(t) || (!CF.v.livre() || (B.chance(0.5) && !GRAVE.test(t)) || (B.G.me.age >= 13 && /acne|miopia|piolho|catapora|caxumba|conjuntivite|resfriad|gripe/i.test(t)) ? null : (GRAVE.test(t) && B.G.me.age >= 13 ? cauda('dgg', [
    'O resultado saiu numa terça.',
    'A doutora puxou a cadeira para mais perto.',
    'Você abriu o envelope na calçada e ficou um tempo ali, com gente desviando.',
    'Você já tinha ensaiado ouvir outra coisa.',
    'Você pediu para a médica repetir, e ela repetiu devagar.',
    'A sala era pequena e tinha uma janela. Você olhou para a janela.',
    'Quem insistiu para você marcar a consulta estava do seu lado.',
    'Você saiu do consultório e andou três quarteirões na direção errada.',
    'A médica desenhou num papel para explicar. Você guardou o papel.',
    'Você contou primeiro para uma pessoa só, na cozinha.',
    'Explicaram tudo duas vezes. Na segunda, você ouviu.',
    'No ônibus de volta estava tudo igual, e isso foi o mais estranho.',
    'O telefone tocou fora do horário, e você soube pelo “tudo bem?”.'
  ]) : B.G.me.age < 13 ? cauda('dgc', [
    'O pediatra deu primeiro o pirulito e depois a notícia.',
    'Você mostrou a língua, e o médico balançou a cabeça.',
    'Descobriram numa terça, no posto, entre uma vacina e outra.',
    'Você ouviu a palavra difícil do colo de quem levou.',
    'Você perguntou se doía. Disseram “um pouquinho”, que é a palavra que dói.',
    'Você ganhou um adesivo de “paciente nota dez” e colou na porta de casa.',
    'Você quis ver o estetoscópio por dentro.',
    'O médico tinha uma girafa na caneta. Você só se lembra da girafa.'
  ]) : cauda('dg', [
    'O exame ficou pronto na quinta, e você só foi buscar na segunda.',
    'O médico virou a tela para você.',
    'A doutora disse o nome em latim e depois em português.',
    'Você achou que era cansaço.',
    'Você abriu o envelope no estacionamento.',
    'Foram duas horas de espera para uma resposta de um minuto.',
    'O exame chegou por e-mail, com letra miúda.',
    'Quem insistiu para você marcar a consulta tinha razão.',
    'O médico escreveu o nome num papel, e por milagre deu para ler.',
    'Na internet eram doze doenças. No consultório, uma.',
    'A enfermeira chamou o seu nome inteiro.',
    'Você leu o laudo de trás para a frente, e deu na mesma.',
    'O médico tirou os óculos para falar.',
    'Você perguntou se era grave. “É comum”, disseram.',
    'Na letra do médico estava escrito isso ou “geladeira”.',
    'Pediram mais um exame, só para o primeiro não ficar sozinho.',
    'Você já tinha chegado com outro diagnóstico pronto, e com muita certeza.',
    'O posto estava vazio, e mesmo assim demorou.',
    'Na fila da farmácia, metade das pessoas tinha a mesma receita.'
  ])) + ' ' + t)],
  [/^(Você fez 18 e a herança que estava com seus responsáveis finalmente é sua: .+!) Use com sabedoria \(ou não\)\.$/, (t, m) => `${m[1]} ` + cauda('h18', [
    'Use com sabedoria (ou não).',
    'Apareceram dois primos que você não via desde o batizado.',
    'O gerente do banco puxou a cadeira para você sentar.',
    'Você conferiu o extrato três vezes e foi comprar um pastel.',
    'Já veio com onze conselhos, e ninguém pediu nenhum.'
  ])],
  [/^Você fez (o ENEM|a prova de admissão da universidade) e tirou (\d+) pontos\.$/, (t, m) => `${t} ` + (+m[2] >= 700 ? cauda('en1', [
    'A redação falava de uma padaria e emocionou o corretor.',
    'Você contou a nota para o motorista do ônibus, que contou para o ônibus.',
    'O cursinho pediu uma foto sua para o outdoor. Você saiu de olho fechado.',
    'Na última questão você chutou C, com muita fé e algum estudo.',
    'No dia do resultado, o site caiu. Você viu a nota pelo celular de um desconhecido no mercado.',
    'Você saiu da prova murmurando. Agora se sabe que eram as respostas.',
    'Um parente que nunca liga ligou. Falou da nota dele, de outro século.'
  ]) : +m[2] >= 500 ? cauda('en2', [
    'Sobraram dez minutos, que você usou para se arrepender da questão 42.',
    'O portão fechou dois segundos depois de você entrar.',
    'Do seu lado, alguém abriu um pacote de biscoito na redação inteira.',
    'Você levou duas canetas. As duas falharam na mesma palavra.',
    'No gabarito, a sua letra preferida apareceu menos do que devia.',
    'Você marcou o gabarito com tanta força que a mesa também fez a prova.',
    'A questão mais fácil parecia pegadinha. Você caiu na pegadinha que não existia.',
    'Em casa, perguntaram se a nota era boa. Você perguntou o que eles achavam.'
  ]) : cauda('en3', [
    'Você leu a prova inteira. A prova não ajudou.',
    'Na redação, o tema era um e a sua opinião, outra.',
    'Você dormiu na página 9 e sonhou com a página 10.',
    'A caneta era transparente. Os seus pensamentos, também.',
    'Você levou lanche para seis horas e saiu em duas. O lanche estava muito bom.',
    'Você chutou tudo em D. Este ano, o D não foi.',
    'O fiscal desejou boa sorte olhando para a pessoa de trás.'
  ]))]
];
// ======================================================================
// O BERÇO, A ESCOLA, A FAMÍLIA E O MÉDICO (as linhas que toda vida tem; a escolha não gasta sorteio)
// ======================================================================
const CASA = {
  humilde: [
    'A casa tem três cadeiras e nunca faltou lugar.',
    'O sofá já foi de três famílias e conhece histórias de todas.',
    'O chuveiro tem duas temperaturas, e nenhuma é a que se pede.',
    'No congelador tem um pote de sorvete. Não é sorvete.',
    'O berço veio de um primo, que ganhou de outro primo.',
    'O orçamento do mês mora dentro de uma xícara, na prateleira de cima.',
    'O rádio só funciona se alguém encostar nele. Já tem escala.'
  ],
  'de classe média': [
    'Todo fim de mês alguém diz “vamos apertar” e pede pizza.',
    'Tem uma bicicleta ergométrica na sala. Serve de cabide.',
    'Há uma gaveta só de pilhas. Nenhuma funciona, ninguém joga fora.',
    'O carro é de segunda mão e tem apelido.',
    'Existe um jogo de pratos que só sai do armário para visita. Você, pelo visto, não conta.',
    'O seu quarto era o escritório. O computador ainda está lá, olhando.',
    'A viagem de férias é a mesma todo ano, e todo ano é “a última vez nessa estrada”.',
    'Compraram uma máquina de pão. O pão continua vindo da padaria.'
  ],
  rica: [
    'A casa tem um cômodo em que ninguém entra há dois anos. É a academia.',
    'O seu berço chegou com manual, garantia e um montador.',
    'A geladeira avisa quando o leite acaba. Ninguém em casa sabe quem compra o leite.',
    'Tem um quadro na sala que ninguém entende e todo mundo elogia.',
    'Vocês têm uma sala para receber e outra para ficar. Só usam a cozinha.'
  ],
  milionária: [
    'Com um dia de vida, você já tinha um advogado.',
    'Há três pessoas contratadas para segurar você e uma para anotar quem segurou.',
    'O enxoval veio de avião. Você veio de carro.',
    'A lista de visitas do primeiro dia tinha senha, crachá e manobrista.'
  ]
};
const bebe = () => { const L = B.npcs('irmao'); return L.reduce((a, b) => (!a || b.age <= a.age ? b : a), null); };
const CURA = [
  'O exame voltou sem nenhuma palavra em negrito.',
  '“Pode guardar a receita”, disse a médica.',
  'O médico olhou a sua ficha e, pela primeira vez, não escreveu nada.',
  'Na consulta de retorno, vocês só falaram de futebol.',
  'Você contou a boa notícia para a sala de espera inteira. Teve palma.',
  'Numa manhã comum, você reparou que não estava pensando nisso.',
  'A doutora disse “não quero mais ver você aqui”, sorrindo.',
  'O alarme do remédio tocou, e não tinha mais remédio. Você deixou tocar até o fim.',
  'A caixinha de comprimidos virou caixinha de parafusos.',
  'A moça da farmácia perguntou por você.',
  'Você subiu a escada do consultório sem pensar na escada.'
];
R.push(
  [/^Você nasceu uma? menin[oa] .+, no dia \d+\/\d+\/\d+\.$/, t => `${t} ` + quieta('nb', [
    'No berçário havia sete bebês. Seis dormiam.',
    'Três quilos e duzentos, dos quais um quilo era voz.',
    'A primeira coisa que você viu foi um relógio atrasado onze minutos. Nunca mais recuperou.',
    'Você segurou o dedo da primeira pessoa que apareceu. Era o moço da limpeza, e ele ficou vinte minutos ali.',
    'Disseram que você era a cara da família. A família inteira se ofendeu.',
    'A mala da maternidade tinha tudo, menos roupa de bebê.',
    'Chovia. Todo mundo que conta essa história começa pela chuva.',
    'Você chegou duas semanas depois do combinado, sem se explicar.',
    'A enfermeira carimbou o seu pé e, sem querer, o próprio jaleco.',
    'A primeira visita trouxe flores, uma fralda e uma opinião.',
    'Faltou luz e voltou na hora do choro. Ninguém soube dizer quem puxou quem.',
    'A primeira foto saiu tremida. Escolheram essa.',
    'Você espirrou antes de chorar. Alguém disse “saúde”.',
    'O táxi esperou na porta com o taxímetro ligado e, no fim, não quis cobrar.',
    'Foi numa terça, às quatro da tarde, bem no meio da novela da enfermagem.',
    'Você abriu um olho, conferiu o movimento e fechou de novo.'
  ])],
  [/^Seu nome é .+\. Signo: .+\.$/, t => `${t} ` + quieta('nm', [
    'O cartório pediu para soletrar duas vezes.',
    'Quase foi outro. A discussão acabou na porta do cartório.',
    'Era o terceiro nome da lista. Os dois primeiros já tinham dono na vizinhança.',
    'Gritaram o nome no corredor, para testar. Funcionou.',
    'O horóscopo do dia dizia “bom momento para começar”. Dizia isso todo dia.',
    'A moça do cartório comentou que tinha uma tia assim. Não disse se era elogio.',
    'O apelido ficou pronto antes da certidão.',
    'Escolheram pelo som de chamar para o almoço.',
    'Três parentes juram que a ideia foi deles.',
    'Na primeira semana, todo mundo chamou você de “neném”, por garantia.'
  ])],
  [/^Seu pai, .+, sumiu pra "comprar cigarro" antes de você nascer\.$/, t => `${t} ` + quieta('cg', [
    'Ele não fumava.', 'Levou o guarda-chuva bom.', 'A padaria fica a duas quadras.', 'Um vizinho viu: ele levou mala.', 'Sua mãe trocou a fechadura e, de quebra, a cortina.', 'Ficou um chinelo. Um só.'
  ])],
  [/^Sua família é (humilde|de classe média|rica|milionária)\.$/, (t, m) => `${t} ` + quieta('cs' + m[1].length, CASA[m[1]])],
  [/^Você tem um irmão mais velho: |^Você tem uma irmã mais velha: /, t => { const p = B.npcs('irmao')[0]; return `${t} ` + (p.age > 12 ? quieta('iv', [
    '{Ele|Ela} já segura você com uma mão e o celular com a outra.',
    'Na portaria, acham que {ele|ela} é {seu pai|sua mãe}. {Ele|Ela} já parou de explicar.',
    '{Ele|Ela} tinha planos para aquele quarto.',
    '{Ele|Ela} disse que não troca fralda. Trocou no segundo dia.'
  ], p) : quieta('ic', [
    '{Ele|Ela} olhou o berço e perguntou quando iam devolver.',
    '{Ele|Ela} tinha pedido um cachorro.',
    '{Ele|Ela} pôs os brinquedos numa caixa, escreveu o próprio nome e sentou em cima.',
    '{Ele|Ela} encostou um dedo no seu nariz e avisou à casa: “é mole”.',
    '{Ele|Ela} espalhou a notícia na rua inteira, com o peso errado.',
    '{Ele|Ela} ofereceu metade de um biscoito. Você ainda não tinha dente.',
    '{Ele|Ela} avisou que o lado da janela já tem dono.'
  ], p)); }],
  [/^Você tem \d+ irm(?:ãos mais velhos|ãs mais velhas): /, t => `${t} ` + quieta('in', [
    'Houve uma votação sobre o seu nome. Quem votou perdeu.',
    'A fila para segurar você no colo teve senha.',
    'No mesmo dia, dividiram o quarto de novo, com fita adesiva.',
    'Fizeram uma reunião para saber quem perdia o posto de caçula.',
    'Existem versões diferentes sobre para quem você sorriu primeiro.'
  ])],
  [/^Você começou a frequentar .+\.$/, t => `${t} ` + quieta('cr', [
    'Perguntaram como foi. Você respondeu: “tinha banana”.',
    'Quem chorou ficou do lado de fora do portão, de óculos escuros.',
    'Você deu uma mordida e levou outra. Começou aí a sua vida social.',
    'Você ficou com o gancho da joaninha. É o seu gancho, e isso é sério.',
    'Você voltou com a meia de outra criança e uma música que nunca mais saiu da casa.',
    'A hora do sono é às duas. Você cumpriu até as duas e quatro.',
    'O casaco tem o seu nome, a mochila tem o seu nome, e a lancheira é de outra pessoa.',
    'No mural, a sua pintura estava de cabeça para baixo. Você avisou.',
    'No primeiro dia, você se despediu de todo mundo às nove da manhã e foi sentar no portão.',
    'Lá todo mundo tem três anos. Você achou o ambiente ótimo.',
    'Existe um triciclo só, e existe uma fila. Você conheceu a fila.'
  ])],
  [/^Primeiro dia de aula .+! Quem vai te dar aula é .+\.$/, t => `${t} ` + quieta('pa', [
    'Você perguntou que horas acabava. Faltavam doze anos.',
    'Sua lancheira foi aberta às oito e cinco.',
    'Na chamada, você disse “presente” três vezes, duas delas na vez dos outros.',
    'Na fila, alguém segurou a sua mão e só soltou no recreio.',
    'Contaram que ali se aprende a ler. Você levou um livro, para adiantar.',
    'Em casa, você avisou que tinha gostado, mas que não precisava ser todo dia.',
    'No fim do dia, o lápis novo tinha metade do tamanho e ponta dos dois lados.',
    'Na hora de ir embora, você apertou a mão de cada um.',
    'Você sentou na primeira carteira, depois na última, depois na cadeira giratória.',
    'Sobrou um casaco azul no fim da aula. Doze crianças disseram que não era delas, e uma era a dona.',
    'Você levou uma pedra para dar de presente. Está na mesa da sala até hoje.'
  ])],
  [/^Sua mãe teve (?:um menino|uma menina)! Você ganhou /, t => { const p = bebe(), a = B.G.me.age; return `${t} ` + (a < 3 ? quieta('ib', [
    'Você apontou e disse “nenê”. Até a véspera, o cargo era seu.',
    'Você tentou dar banana para {ele|ela}.',
    'Você passou dois dias dentro da caixa do berço novo.',
    'Agora os dois choram, em turnos. A casa não dorme desde terça.'
  ], p) : quieta('ig', [
    'Pelo tanto que falaram, você esperava alguém que já soubesse jogar bola.',
    'Cabe numa caixa de sapato. Você mediu com a caixa.',
    'Você segurou {ele|ela} por dezoito segundos, com quatro adultos em volta.',
    'As visitas trouxeram presente para {ele|ela} e, para você, um “e aí, gostou?”.',
    'Você explicou as regras da casa. {Ele|Ela} dormiu na segunda.',
    'A casa inteira passou a falar baixo. Só {ele|ela} não foi {avisado|avisada}.',
    'Você perguntou quanto tempo {ele|ela} ia ficar.',
    'Você emprestou o seu urso. Emprestou: ficou combinado na frente de testemunhas.'
  ], p)); }],
  [/^Seus pais se divorciaram\. O Natal agora vai ser em duas casas\.$/, () => 'Seus pais se divorciaram. ' + (B.G.me.age < 5 ? quieta('d0', [
    'O Natal agora vai ser em duas casas.',
    'O seu urso ganhou uma mala e viaja às sextas.',
    'Você dormiu numa cama nova, com o lençol de sempre.'
  ]) : quieta('dv', [
    'O Natal agora vai ser em duas casas.',
    'Contaram juntos, no sofá, com a TV desligada. Você ficou olhando para a TV.',
    'Você agora tem duas escovas de dente, em dois bairros.',
    'Dividiram os móveis com uma lista. O seu quarto não estava na lista, e você conferiu.',
    'Disseram que a culpa não era sua, um de cada vez, com as mesmas palavras.',
    'Na porta da geladeira ficou um espaço do tamanho de uma foto.',
    'A mochila de sexta-feira ficou mais pesada.'
  ]))],
  [/^Você se formou em (.+)! Seu nome saiu na lista de formandos, e a família já avisou o grupo inteiro\. 🎓🎉$/, (t, m) => `Você se formou em ${m[1]}! ` + quieta('fc', [
    'Seu nome saiu na lista de formandos, e já tem print circulando, com seta vermelha. 🎓🎉',
    'O canudo da foto estava vazio. O diploma sai em noventa dias úteis. 🎓🎉',
    'Você procurou o próprio nome na lista quatro vezes, com o dedo. 🎓🎉',
    'Alguém perguntou “e agora?” antes de você sair do prédio. 🎓🎉',
    'O rapaz da xerox apertou a sua mão. Ele também leu tudo. 🎓🎉',
    'O arquivo do trabalho final se chamava “final_agora_vai_3”. Foi. 🎓🎉',
    'A última aula acabou vinte minutos mais cedo, e ninguém levantou. 🎓🎉',
    'A biblioteca lembrou de um livro do primeiro ano. Você devolveu sem nunca ter aberto. 🎓🎉',
    'Você já pode dar opinião no almoço com fundamento. Vai dar do mesmo jeito de antes. 🎓🎉'
  ])],
  [/^Você concluiu o curso de .+! 🛠️$/, t => `${t} ` + quieta('tc', [
    'No mesmo dia, um conhecido pediu um serviço “rapidinho, de amigo”.',
    'A turma começou com trinta e terminou com onze. Os onze estão na foto.',
    'O certificado veio com o seu nome em letra gótica. Em casa, acharam chique.',
    'Quem duvidou já pediu o seu telefone.',
    'Você tirou foto do certificado antes de tirar o certificado do plástico.',
    'No crachá do curso, a foto é a do primeiro dia. A cara já é outra.',
    'O professor pediu o jaleco de volta. Você já tinha se apegado.'
  ])],
  [/^(?:Você se recuperou|Alta médica: você está livre|Exame limpo: nem sinal|Página virada: você se curou) de (?!catarata)[^.]+\.$/, t => (B.G.me.age < 13 || !CF.v.livre() ? null : `${quieta('cu', CURA)} ${t}`)],
  [/^Você bateu 1 MILHÃO de seguidores! 🎉$/, t => `${t} ` + quieta('mi', [
    'Desses, uns trinta você conhece.',
    'Você agradeceu em vídeo. O comentário mais curtido foi “quem é?”.',
    'Você tentou agradecer um por um e parou no quarenta.',
    'A padaria da esquina pediu um vídeo e pagou em pão.',
    'O seu dentista mandou parabéns e lembrou da limpeza.'
  ])],
  [/^Você faturou .+ com publis no Bobogram este ano\.$/, t => `${t} ` + quieta('pb', [
    'A marca pediu “naturalidade” e mandou o roteiro.',
    'Você gravou onze vezes a frase “uso todo dia”.',
    'Metade dos comentários queria saber da parede atrás de você.',
    'Em todas, você disse que estava <apaixonado|apaixonada>.',
    'Uma delas era de escorredor de arroz, e você usa mesmo.',
    'O seu cupom deu desconto para duzentas pessoas, e onze eram parentes.',
    'O vídeo que mais vendeu foi o que saiu com o cachorro latindo.'
  ])]
);const log0 = B.log;
B.log = function (t) {
  if (typeof t === 'string' && B.G && B.G.me) {
    try {
      let n = null;
      if (indo && / faleceu aos .+\)\.$/.test(t)) { const a = adeus(t); if (a) n = `${t} ${a}`; }
      else for (const [re, f] of R) { const m = re.exec(t); if (m) { n = f(t, m); break; } }
      if (n) arguments[0] = n;
    } catch (e) { console.error('frescor linha', e); }
  }
  return log0.apply(this, arguments);
};
})();
