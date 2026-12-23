/* BoboLife — frescor, textos 3: as linhas do diário que saíam idênticas em toda vida (mortes, heranças, 18 anos, fim da escola, Serasa).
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
    'Todo mundo saiu do enterro com um pedaço de bolo embrulhado em guardanapo. {Ele|Ela} teria exigido.'
  ],
  avoCr: [
    'Explicaram para você com muito cuidado. Você perguntou quem ia ficar com o cachorro de porcelana.',
    'Você fez um desenho, e o desenho foi junto.',
    'Durante semanas você pôs um prato a mais na mesa de brincadeira.',
    'Você perguntou quando {ele|ela} volta. Na segunda vez que perguntou, já sabia.',
    'Você dormiu com o travesseiro {dele|dela} até perder o cheiro.',
    'No carro, na volta, ninguém falou. Você contou os postes em voz baixa.'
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
    'Vocês tinham combinado de almoçar no domingo. Você foi, e sentou.'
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
    'Quem mais ia lembrar do nome daquele cachorro?'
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
    'O lugar {dele|dela} na mesa do bar foi ocupado por um casaco. Ninguém tirou o casaco.'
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
    'Na missa, você sentou no fundo e conhecia três pessoas.'
  ],
  // já dividiram a casa
  foiCasal: [
    'Você ainda sabia de cor o número do sapato {dele|dela}.',
    'Na gaveta dos cabos tinha uma chave da casa que foi de vocês.',
    'Perguntaram o que você era {dele|dela}. Você pensou e respondeu: “fomos casados”.',
    'Vocês tinham parado de discutir fazia anos. Faltou contar isso um para o outro.',
    'A receita que você faz aos domingos foi {ele|ela} quem ensinou.'
  ],
  // já foi da turma
  foiTurma: [
    'Fazia tempo que vocês não se falavam. A piada interna veio inteira, sem esforço.',
    'Na foto da turma, {ele|ela} é quem saiu piscando.',
    'Alguém reativou o grupo antigo só para avisar. Todo mundo respondeu em um minuto.',
    'Vocês tinham prometido marcar alguma coisa. A mensagem ainda está lá, com um joinha.'
  ],
  parente: [
    'Nos almoços de família, a cadeira da ponta ficou vaga. Ninguém quis assumir.',
    'Era {ele|ela} quem sabia o nome de todo mundo nas fotos antigas.',
    'Acharam no armário {dele|dela} um presente embrulhado, sem nome.',
    'A família se reuniu e prometeu se ver mais. Desta vez, marcou data.',
    'O pavê do Natal vai ter que ter outro responsável.',
    'Ninguém mais sabe cantar aquela música até o fim.',
    'No velório, duas partes da família que não se falavam dividiram um guarda-chuva.',
    'Você herdou a piada {dele|dela}. Vai ter que contar todo ano.'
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
    'Você ainda separa um pedacinho do almoço, sem perceber.'
  ],
  fora: [
    'Você assistiu ao velório por chamada de vídeo. A imagem travou num abraço.',
    'A passagem mais próxima era para dali a quatro dias. Você ficou olhando a tela até ela apagar.',
    'Do outro lado da ligação, alguém segurou o telefone perto da janela, para você ouvir a rua de lá.',
    'Aqui ninguém conhecia {ele|ela}. Você contou para a moça da padaria daqui, que não entendeu metade e deu um café.',
    'Você acendeu uma vela na pia da cozinha, no fuso errado.',
    'Mandaram pelo correio uma caixinha com um relógio parado e um bilhete de quatro linhas.'
  ],
  longe: [
    'Vocês não se falavam fazia tempo. Você ficou com a parte da conversa que faltava.',
    'Você soube por outra pessoa e não soube que cara fazer.',
    'Não deu tempo de fazer as pazes. Também não deu tempo de brigar de novo.',
    'Você ensaiou por anos o que ia dizer. Ficou ensaiado.',
    'Você não foi ao velório. Perguntou quem tinha ido, duas vezes.',
    'Você lembrou primeiro das coisas ruins. As boas demoraram uma semana e chegaram todas juntas.'
  ]
};
const GRUPO = { avo: 'avo', mae: 'pais', pai: 'pais', irmao: 'irmao', amigo: 'amigo', melhoramigo: 'amigo', conhecido: 'conhecido', colega: 'conhecido', chefe: 'conhecido', inimigo: 'longe', ex: 'conhecido', excon: 'foiCasal', cunhado: 'parente', sogro: 'parente', primo: 'parente', tio: 'parente', sobrinho: 'parente', pet: 'pet' };
let indo = null; // quem está partindo agora (B.killNpc em andamento)
const kill0 = B.killNpc;
B.killNpc = function (p) { const a = indo; indo = p; try { return kill0.apply(this, arguments); } finally { indo = a; } };
const adeus = t => {
  const p = indo, G = B.G; if (!p || !p.first || !t.includes(p.first)) return '';
  let g = GRUPO[p.rel]; if (!g) return '';
  if (g === 'conhecido' && G.am && Array.isArray(G.am.ids) && G.am.ids.concat(G.am.ex || []).includes(p.id)) g = 'foiTurma';
  if (g === 'conhecido' && p.xa) g = 'foiTurma'; // foi amigo e perdeu o contato (people.js)
  if (G.me.age < 5) return ''; // pequeno demais para guardar a cena
  if (g === 'avo' && G.me.age < 11) g = 'avoCr';
  else if (G.me.age < 13 && g !== 'pet') return '';
  if (g !== 'pet' && g !== 'conhecido' && g !== 'foiTurma' && p.bond != null && p.bond < 25) g = 'longe';
  if ((G.prison || B.away()) && g !== 'longe') return ''; // de lá, a cena seria outra
  if (['avo', 'pais', 'irmao', 'amigo', 'parente'].includes(g) && !CF.v.perto(p)) g = 'fora';
  if (g === 'pet' && !/^(Cachorr|Gat)/.test(B.relName(p))) return '';
  if (g === 'fora' && G.country !== 'BR' && G.evDone && G.evDone.ex_velorio == null) return cauda('mt_fora_ex', ADEUS.fora.slice(2), p); // o velório de longe ainda vai ser contado (exterior_vida.js)
  return cauda('mt_' + g, ADEUS[g], p);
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
  'Você separou uma parte para fazer alguma coisa de que {ele|ela} ia rir.'
];
const R = [
  [/^Você herdou R\$.* (do seu|da sua) .+\.$/, t => { const p = indo || null; return `${t} ${cauda('her', HERDA, /da sua/.test(t) ? { g: 'f' } : p || { g: 'm' })}`; }],
  [/^Você completou 18 anos! Agora é maior de idade\. 🎉$/, () => 'Você completou 18 anos! ' + cauda('m18', [
    'Agora é maior de idade. 🎉',
    'Pediram o seu documento na porta e, pela primeira vez, você queria que pedissem. 🎉',
    'À meia-noite não aconteceu nada. Ao meio-dia chegou um boleto. 🎉',
    'A partir de hoje, a culpa é oficialmente sua. 🎉',
    'Você assinou o próprio nome num papel importante e errou o sobrenome. 🎉',
    'Alguém em casa disse “agora é por sua conta” e depois perguntou se você tinha levado casaco. 🎉',
    'Você esperava se sentir diferente. Sentiu fome. 🎉',
    'O posto de saúde passou você da sala com girafa na parede para a sala sem nada na parede. 🎉',
    'Você ganhou uma carteira de couro, vazia, com um cartão dentro: “boa sorte”. 🎉'
  ])],
  [/^Você concluiu o Ensino Fundamental e entrou no Ensino Médio! 🎓$/, t => `${t} ` + cauda('ef', [
    'Os livros ficaram mais grossos e o recreio, mais curto.',
    'A mochila de rodinhas foi aposentada sem cerimônia.',
    'Agora são onze professores, e cada um acha que só existe a matéria dele.',
    'No primeiro dia você se perdeu e assistiu a meia aula do terceiro ano.',
    'A turma dos grandes virou a sua. De perto, ninguém era tão grande.',
    'Você doou os lápis de cor e ficou com o azul.',
    'O inspetor já sabe o seu nome, o que nunca é bom sinal.',
    'Apareceu uma matéria com letra no meio dos números.'
  ])],
  [/^Você se formou no Ensino Médio! 🎓🎉/, t => `${t} ` + cauda('em', [
    'Você devolveu o livro da biblioteca com dois anos de atraso, e a bibliotecária abraçou o livro.',
    'A camiseta do uniforme foi assinada por 43 pessoas, uma delas o carteiro.',
    'Na foto da turma, você é quem está olhando para o lado.',
    'O sinal tocou pela última vez e metade da turma continuou sentada.',
    'O porteiro disse “até segunda”, por costume.',
    'Sobrou um cadeado de armário cujo número você nunca mais vai esquecer.',
    'Você jurou manter contato com 38 pessoas. Era sério, na hora.',
    'O professor mais bravo da escola foi o único que chorou.'
  ])],
  [/^📱 Você ganhou seu primeiro celular! (.+) já te adicionou no grupo da família do ZapZap\. Começou\.$/, (t, m) => cauda('cel', [
    '📱 Você ganhou seu primeiro celular! %Q já te adicionou no grupo da família do ZapZap. Começou.',
    '📱 Você ganhou seu primeiro celular! Em quatro minutos já estava no grupo da família do ZapZap. Em cinco, tinha recebido onze “bom dia”. Eram seis da tarde.',
    '📱 Você ganhou seu primeiro celular! %Q pôs você no grupo da família do ZapZap e avisou: tudo o que você escrever lá será lido em voz alta no domingo.',
    '📱 Você ganhou seu primeiro celular! A tela já veio trincada, “para você não sofrer depois”. O grupo da família do ZapZap foi instalado de fábrica.',
    '📱 Você ganhou seu primeiro celular! %Q salvou o próprio número na sua agenda quatro vezes, com nomes diferentes, para garantir.',
    '📱 Você ganhou seu primeiro celular! A primeira ligação foi de %q, da cozinha, para saber se estava funcionando.',
    '📱 Você ganhou seu primeiro celular! A regra é desligar às nove. Às nove e um, o grupo da família do ZapZap mandou um vídeo de um porco dançando.'
  ]).replace('%Q', () => m[1]).replace('%q', () => m[1].charAt(0).toLowerCase() + m[1].slice(1))],
  [/^Seu nome foi parar (?:no Serasa|na lista de devedores)\. As ligações de cobrança começaram\.$/, t => t.replace(/As ligações.*$/, '') + cauda('ser', [
    'As ligações de cobrança começaram.',
    'A moça da cobrança liga todo dia às oito. Já sabe que você toma café sem açúcar.',
    'A loja de colchões retirou o cumprimento.',
    'Um robô chamado Edson liga de hora em hora e diz que está preocupado com você.',
    'Você tentou parcelar uma torradeira e a máquina riu.',
    'Chegou uma carta com o seu nome em negrito. Não era convite.',
    'O telefone toca, você não atende, e os dois lados sabem.'
  ])],
  [/^Você limpou seu nome no Serasa! 🧼$/, t => `${t} ` + cauda('lim', [
    'O robô da cobrança ligou uma última vez, para dar tchau.',
    'No mesmo dia chegaram quatro cartões de crédito que você não pediu.',
    'Você comprou uma torradeira em dez vezes, só para ver se dava.',
    'O gerente do banco voltou a lembrar o seu nome.',
    'Você imprimiu o comprovante e deixou na mesa, virado para as visitas.',
    'O telefone ficou mudo a semana inteira, e você estranhou.'
  ])],
  // aqui a variação vem antes: press.js lê do nome da doença até o fim da linha
  [/^Você foi diagnosticad[oa] com .+\.$/, t => (!CF.v.livre() || (B.chance(0.5) && !GRAVE.test(t)) || (B.G.me.age >= 13 && /acne|miopia|piolho|catapora|caxumba|conjuntivite|resfriad|gripe/i.test(t)) ? null : (GRAVE.test(t) && B.G.me.age >= 13 ? cauda('dgg', [
    'O resultado saiu numa terça.',
    'A doutora puxou a cadeira para mais perto.',
    'Você abriu o envelope na calçada e ficou um tempo ali, com gente desviando.',
    'Você já tinha ensaiado ouvir outra coisa.',
    'Você pediu para a médica repetir, e ela repetiu devagar.',
    'A sala era pequena e tinha uma janela. Você olhou para a janela.',
    'Quem insistiu para você marcar a consulta estava do seu lado.'
  ]) : B.G.me.age < 13 ? cauda('dgc', [
    'O pediatra deu primeiro o pirulito e depois a notícia.',
    'Você mostrou a língua, e o médico balançou a cabeça.',
    'Descobriram numa terça, no posto, entre uma vacina e outra.',
    'Você ouviu a palavra difícil do colo de quem levou.'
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
    'Você leu o laudo de trás para a frente, e deu na mesma.'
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
    'Na última questão você chutou C, com muita fé e algum estudo.'
  ]) : +m[2] >= 500 ? cauda('en2', [
    'Sobraram dez minutos, que você usou para se arrepender da questão 42.',
    'O portão fechou dois segundos depois de você entrar.',
    'Do seu lado, alguém abriu um pacote de biscoito na redação inteira.',
    'Você levou duas canetas. As duas falharam na mesma palavra.',
    'No gabarito, a sua letra preferida apareceu menos do que devia.'
  ]) : cauda('en3', [
    'Você leu a prova inteira. A prova não ajudou.',
    'Na redação, o tema era um e a sua opinião, outra.',
    'Você dormiu na página 9 e sonhou com a página 10.',
    'A caneta era transparente. Os seus pensamentos, também.'
  ]))]
];
const log0 = B.log;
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
