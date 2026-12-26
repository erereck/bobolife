/* BoboLife — televisão (tw_): os textos. "O Último Centavo", o programa de perguntas num guichê de banco, e o seu programa de entrevistas.
   Só texto: não guarda estado nem sorteia nada. CARREGAR ANTES de televisao.js.
   x no quiz: s/S "o senhor|a senhora|você" · ao · do · o (gênero de quem joga) · nome · H apresentador(a) · HE/He/Hd ele, dele · o2 gênero dele(a) · v valor escrito · r sua resposta · c a certa
   x no sofá: n convidado(a) · g2(m, f) pelo gênero dele(a) · E/e/d Ele, ele, dele · o final · M você · o1 seu final · pr nome do programa · R$(v) */
'use strict';
(function () {
const B = window.B; B.sys = B.sys || {};
const X = B.sys.televisaoTxt = {};

// ======================================================================
// O ÚLTIMO CENTAVO
// ======================================================================
X.CARTA = [ // [id, para quem, o que você escreveu, o que ouve no guichê]
  ['rico', 'r', '“Dinheiro eu tenho. Quero saber se eu sei.”', x => `“Dinheiro eu tenho.” Que bom. Então não vai doer em ninguém se ele ficar aqui comigo.`],
  ['nunca', 'a', '“Nunca ganhei nada na vida.”', x => `“Nunca ganhei nada na vida.” Li a carta. Vou fazer o possível para ${x.s} não perder o costume.`],
  ['preciso', 'a', '“Preciso muito do dinheiro.”', () => '“Preciso muito do dinheiro.” Eu também preciso. Sente-se.'],
  ['sofa', 'ajv', '“Do sofá de casa eu acerto todas.”', () => '“Do sofá eu acerto todas.” No sofá tem almofada. Aqui a banqueta é de ferro.'],
  ['acre', 'ajv', '“Eu sei a capital do Acre.”', () => '“Eu sei a capital do Acre.” Interessante. Essa pergunta saiu do banco hoje de manhã. Coincidência.', 'BR'],
  ['sair', 'av', '“Eu só queria sair um pouco de casa.”', () => '“Eu só queria sair um pouco de casa.” Já saiu. Eu diria que o prêmio está pago.'],
  ['pref', 'v', '“Ou eu sei agora, ou não sei mais.”', () => '“Ou eu sei agora, ou não sei mais.” Eu gosto de cliente preferencial. Não tem fila e não tem pressa.'],
  ['visto', 'v', '“Vejo o programa desde o primeiro dia.”', x => `“Vejo desde o primeiro dia.” Então ${x.s} sabe o que acontece com quem senta aí.`],
  ['futuro', 'j', '“É para pagar os meus estudos.”', () => '“É para pagar os meus estudos.” Um jovem que pensa no futuro. Isso me dá um aperto aqui. É a carteira.'],
  ['mae', 'jm', '“Quem está escrevendo é a mãe.”', () => '“Quem está escrevendo é a mãe.” São quatro páginas. Três são sobre o seu quarto.'],
  ['prova', 'j', '“Se eu for, eu falto na prova.”', () => '“Se eu for, eu falto na prova.” Aqui também é prova. E quem corrige sou eu.']
];
X.ABRE = [ // a primeira vez de cada vida
  x => `Boa noite. Fui caixa de banco por vinte e oito anos e nunca faltou um centavo na minha gaveta. Aí me deram um programa em que eu tenho que entregar o dinheiro.`,
  x => `Boa noite. São oito senhas. A cada resposta certa o prêmio dobra, e eu envelheço. ${x.S} pode ir embora com o dinheiro quando quiser. Eu vou entender. Vou sofrer, mas vou entender.`,
  x => `Boa noite. Este dinheiro não é meu. Eu repito isso no espelho todo dia, antes de entrar. Este dinheiro não é meu.`
];
X.ABRE_F = [ // a filha, o neto: o cargo é de família
  x => `Boa noite. Este guichê é da minha família desde 2026. Herdei a gaveta, o carimbo e a dor de pagar.`,
  x => `Boa noite. Quando eu era criança, pedi mesada. Recebi um comprovante. É essa a escola deste programa.`
];
X.REGRA = x => `São oito senhas. Acertou, dobra. Errou, volta para casa com um centavo.`;
X.FORA = ['O programa é o mesmo no mundo inteiro. Aqui passa dublado, e a boca nunca combina com a voz.', 'Aqui o programa é dublado. Quem dubla parece feliz. É a única diferença.'];
X.FAMA0 = [
  x => `Hoje temos alguém famoso. O meu contador pediu para avisar que fama não é forma de pagamento. ${x.S} joga por quem?`,
  x => `Reconheci ${x.s} na fila. Pedi documento mesmo assim. O prêmio de gente famosa vai para outra pessoa. Para quem?`
];
X.CAUSA = { // para quem o famoso joga: [ícone, como aparece no botão, o que o guichê diz, o que aconteceu com o dinheiro anos depois]
  escola: ['🏫', x => `Para ${x.esc}`, () => 'Uma escola. Muito bem. Eles vão pedir recibo ou eu posso chorar?', x => `${B.cap(x.esc)} inaugurou uma quadra com o dinheiro de “O Último Centavo”. Cobriram metade. Ninguém joga na outra.`],
  bicho: ['🐕', () => 'Para um abrigo de bichos', () => 'Cachorro não conta nota. Gosto deles por isso.', () => 'O abrigo mandou uma foto: quarenta cachorros e uma faixa com o seu nome. A faixa está mordida na segunda sílaba.'],
  hospital: ['🏥', () => 'Para o hospital da cidade', () => 'Um hospital. Vou pagar com a mão no peito e já aproveito para medir a pressão.', () => 'O hospital comprou doze poltronas para quem passa a noite de acompanhante. Uma tem plaquinha com o seu nome. É a que mais reclina.'],
  livro: ['📚', () => 'Para a biblioteca do bairro', () => 'Uma biblioteca: empresta e pega de volta. É o único negócio que eu respeito.', () => 'A biblioteca do bairro passou a abrir no sábado, com o dinheiro do programa. Num dos livros novos alguém já anotou a lápis: “chato até a 90”.'],
  musica: ['🎻', () => 'Para uma orquestra de crianças', () => 'Violinos. Quarenta crianças com violinos. A vizinhança vai lembrar do seu nome.', () => 'As crianças da orquestra já têm os violinos que você pagou. A vizinhança fez um abaixo-assinado muito educado.']
};
X.SENHA = [ // chama a senha
  n => `Senha ${n}. Pode se aproximar.`, n => `Senha ${n}. Se for ${n === 'quatro' ? 'cinco' : 'outra'}, é na outra fila.`, n => `Senha ${n}. Guichê único.`, n => `Senha ${n}. Documento eu já vi.`, n => `Senha ${n}. A caneta está presa por um motivo.`, n => `Senha ${n}. Fale perto do vidro.`, n => `Senha ${n}. Sem encostar no balcão.`, n => `Senha ${n}. Respire. O ar é por nossa conta.`, n => `Senha ${n}. Eu também preferia estar em casa.`
];
X.DUVIDA = [ // você escolheu, falta carimbar: ele tenta de tudo, esteja certo ou não
  x => 'Posso carimbar? O carimbo não apaga.', x => 'Tem certeza? Não é obrigatório ter.', x => 'Hum.', x => `Não estou dizendo nada. Estou só olhando para ${x.s}.`, x => 'Vou carimbar. Estou indo. Está vendo a minha mão? Ela está indo.',
  x => 'Da última vez que alguém respondeu rápido assim, voltou para casa de ônibus.', x => 'Eu não posso comentar. Mas reparou que eu respirei?', x => 'Interessante. Não vou dizer o que é interessante.', x => 'Se quiser trocar, eu espero. Sou pago por hora.', x => 'O pessoal da técnica parou de mastigar.',
  x => `${x.S} respondeu com a cabeça ou com o coração? Só aceito com a cabeça.`, x => 'O meu contador está na plateia e fez uma cara. Pode não ser por isso.', x => 'Essa era a que eu escolheria. Isso não quer dizer nada. Eu escolhi este emprego.'
];
X.CERTO = [
  x => 'Certa. Eu tinha fé em outra coisa.', x => 'Correto. Estou bem. Só preciso de um minuto.', x => 'Certa resposta. A plateia aplaudiu. Eu anotei quem.', x => 'Confere. No banco, isto se chamava prejuízo.', x => 'É essa. Eu sei todas as respostas. Por isso durmo mal.',
  x => `Certa. ${x.S} estudou ou foi sem querer?`, x => 'Correto. Por favor, não comemore encostando no vidro.', x => 'Certa. A minha mão tremeu. Reparou? A câmera reparou.', x => 'Exato. Vou buscar mais notas no cofre. Vou a pé.', x => 'Confere. Alguém me traga uma água. É para mim.',
  x => 'Certa resposta. Quem escreveu esta pergunta não trabalha mais aqui.', x => 'Certo. Eu chamaria de sorte, mas o jurídico não deixa.', x => 'Correto. Nesta hora, no banco, eu pedia para falar com o gerente.', x => 'Está certa. Fiz a conta duas vezes e deu certo nas duas, infelizmente.', x => 'Certa. Estou contando devagar por respeito. Ao dinheiro.',
  x => 'É isso mesmo. Próxima senha, antes que eu pense no valor.', x => 'Certa. Carimbei com força. Era raiva.', x => `Acertou. Parabéns ${x.ao}. Meus pêsames à gaveta.`
];
X.CC_BOM = ['[APLAUSOS]', '[PALMAS E UM ESPIRRO]', '[APLAUSO DA SEGUNDA FILEIRA]', '[ALGUÉM GRITA “AÍ SIM”]', '[APLAUSOS. UMA CADEIRA RANGE]', '[UM ASSOBIO, REPREENDIDO]', '[PALMAS FORA DO RITMO]', '[PLATEIA EM PÉ, MENOS UM SENHOR]', '[MOEDAS CAINDO DEVAGAR]'];
X.CC_DUV = ['[SILÊNCIO]', '[TAMBOR, BEM BAIXINHO]', '[ALGUÉM TOSSE]', '[ALGUÉM COCHICHA “NÃO”]', '[UM PACOTE DE BALA ABRINDO]', '[CARIMBO NO AR]', '[A PLATEIA PRENDE O AR]'];
X.CC_RUIM = ['[OOOH]', '[UMA PESSOA BATE PALMA E PARA]', '[SOM DE GAVETA FECHANDO]', '[PLATEIA OLHANDO PARA O CHÃO]', '[ALGUÉM DIZ “EU SABIA”]', '[RISO NERVOSO]'];
X.ERRO = [
  x => `“${x.r}”. Não. Era “${x.c}”. Sinto muito. Mentira, já estou respirando melhor.`,
  x => `Era “${x.c}”. O dinheiro volta para a gaveta. Ouviu o barulhinho? É o meu preferido.`,
  x => `Não é “${x.r}”. Por um segundo eu queria que fosse, e isso me assustou.`,
  x => `“${x.r}” é uma ótima resposta. Para outra pergunta. Aqui era “${x.c}”.`,
  x => `Era “${x.c}”. Mas ${x.s} disse “${x.r}” com uma firmeza que eu vou levar comigo.`,
  x => `Não. Era “${x.c}”. A plateia também achava que era “${x.r}”. Estão todos convidados a ir embora.`
];
X.ERRO1 = x => `Era “${x.c}”. Foi a participação mais curta da história do programa. O recorde era de um senhor que tinha errado de porta.`;
X.ERRO8 = [
  x => `Não foi “${x.r}”. Foi “${x.c}”. Perguntei à plateia quem lembraria da própria. Ninguém levantou a mão.`,
  x => `Era “${x.c}”. ${x.S} estava lá, e mesmo assim. Não se culpe. Eu esqueci o nome do meu primeiro gerente, e ele mora comigo.`
];
X.MOEDA = [
  x => `${x.H} abriu o vidro e pôs no balcão uma moeda de um centavo. “Não se fabrica mais. Vale uma revanche.”`,
  x => `“Ninguém sai do meu guichê de mão vazia.” Era uma moeda de um centavo, polida. “Guarde. Vale uma revanche.”`
];
X.MOEDA2 = [ // segunda vez: não há terceira
  x => `${x.H} pôs a moeda no balcão outra vez. “Esta não vale mais revanche. É só um centavo.” Pensou. “É só sua.”`,
  x => `A mesma moeda de um centavo, de volta. “Agora ela é só bonita”, disse ${x.H}.`
];
X.PAROU = [
  x => `Parou. Uma decisão madura. ${x.H} contou ${x.v} em voz alta, duas vezes. Na terceira achou que faltava. Não faltava.`,
  x => `“${x.S} me deu prejuízo com educação. É o pior tipo.” ${x.HE} empurrou ${x.v} pelo vidro com dois dedos e ficou segurando a ponta da última nota.`,
  x => `“Vai com ${x.v}. Não corra. Quem corre assusta o segurança e me dá esperança.”`,
  x => `${x.H} pôs ${x.v} num envelope pardo, grampeou, olhou e grampeou de novo. “Agora está protegido de nós dois.”`
];
X.PAROU_ERA = [x => `A resposta era “${x.c}”. Agora vai pensar nisso no banho.`, x => `Era “${x.c}”. Eu não precisava contar. Eu quis.`, x => `Para constar: “${x.c}”. Boa viagem.`];
X.PAROU_8 = x => `“Não quis ouvir a pergunta sobre a própria vida.” ${x.HE} dobrou a ficha e guardou. “Eu também não quis ouvir a minha.”`;
X.GANHOU = [
  x => `${x.H} levou meia hora contando ${x.v}. No fim, tirou do próprio bolso uma moeda de um centavo e pôs por cima. “Agora fechou.”`,
  x => `As luzes piscaram, caiu papel picado, e ${x.H} foi recolher o papel, porque dá para usar de novo. ${x.V} e um centavo. O centavo era ${x.Hd}.`
];
X.GANHOU_F = x => `${x.HE} sentou no degrau do cenário e disse, sem microfone: “Era para alguém ganhar um dia.”`;
X.TEEN_PG = v => `${v} em bolsa de estudo. O dinheiro espera você fazer 18 anos.`;
// a oitava senha
X.OITO = [
  x => `A oitava não é de livro. É sobre ${x.s}. Quem mandou foi ${x.quem}. Depois que eu ler, não dá mais para pegar o dinheiro e ir embora.`,
  x => `Senha oito. Esta ficha não veio do banco de perguntas. Veio ${x.quem2}. É sobre a sua vida. Se eu abrir, ${x.s} responde.`
];
X.OITO_OK = ['Ouvir a pergunta', v => `Levar ${v}`];
X.OITO_CERTO = [x => `“${x.c}.” Certo. ${x.S} prestou atenção na própria vida. É mais raro do que parece.`, x => `Foi “${x.c}”. Eu apostei que essa já tinha se perdido. Perdi a aposta.`];
// a revanche: o livro-caixa lembra de tudo
X.VOLTA = {
  e: [x => `“Consta aqui.” ${x.H} abriu o livro-caixa em ${x.y}. “Eu perguntei: ${x.q} E ${x.s} me respondeu, olhando nos meus olhos: ‘${x.a}’. Eu não esqueci. Eu tentei.”`,
    x => `${x.H} pôs a moeda na lupa. “É a mesma.” Depois abriu o livro em ${x.y} e leu, baixinho: “‘${x.a}’.” Fechou. “Sente-se. A primeira é por minha conta.”`],
  p: [x => `“Consta que em ${x.y} ${x.s} saiu daqui com ${x.v0}, andando depressa.” ${x.H} tirou os óculos. “Veio devolver?”`]
};
X.VOLTA_F = { // quem atende agora é outra pessoa da família
  e: x => `“${x.pai} anotou tudo”, disse ${x.H}, e virou o livro-caixa para o seu lado. ${x.y}. “‘${x.a}’.” Estava sublinhado três vezes. “${x.pai} contava essa no Natal.”`,
  p: x => `“${x.pai} falava de ${x.s}”, disse ${x.H}. “${x.v0}, em ${x.y}. Foi a única vez que eu vi alguém da minha família fechar a janela para chorar.”`
};
X.VOLTA_H = x => `Você pôs a moeda no balcão. ${x.H} reconheceu. “Esta é de ${x.y}. Quem sentou aí foi ${x.dono}. Respondeu ‘${x.a}’.” Empurrou a banqueta com o pé. “A moeda é da família. A dívida também.”`;
X.MESMA = ['Só por curiosidade.', 'A produção pediu para eu não fazer isto.', 'Esta ficha estava separada.'];
X.MESMA_OK = [x => `“${x.c}.” ${x.HE} riscou a linha do livro com régua. “Agora eu posso virar a página.”`];
X.MESMA_NO = x => `“${x.r}.” ${x.H} fechou o livro bem devagar. Era “${x.c}”. Continua sendo “${x.c}”.`;

// ---------- AJUDA 1: ligar para alguém. K: do que cada um entende · t: sempre com a mesma certeza (a certeza não diz nada) ----------
X.SABE = {
  avo: ['Culinária', 'Folclore', 'Natureza'], mae: ['Culinária', 'Corpo Humano', 'Brasil'], pai: ['Esportes', 'Geografia', 'História'], padrasto: ['Esportes', 'Tecnologia'], tio: ['Esportes', 'História'], filho: ['Tecnologia', 'Mitologia'], neto: ['Tecnologia', 'Natureza']
};
X.SABE_J = [ // o emprego manda mais do que o parentesco
  [/profess|diretor.* escol|pedagog/i, ['História', 'Geografia', 'Ciências']], [/médic|enferm|dentist|fisio|farmac|cirurg|socorrista/i, ['Corpo Humano', 'Ciências']], [/cozinh|chef\b|chef de|confeit|padeir|garç|pastel|churras/i, ['Culinária']],
  [/program|desenvolv|dados|suporte|técnic.* inform|engenheir/i, ['Tecnologia', 'Ciências']], [/veterin|biólog|jardin|agr[ôo]|zelador|fazend/i, ['Natureza', 'Ciências']], [/atleta|jogador|treinador|personal|árbitr/i, ['Esportes']], [/motorist|pilot|carteir|comissári|marinh|caminhon/i, ['Geografia']], [/historiad|arque|juiz|juíza|advog|jornal/i, ['História', 'Brasil']], [/músic|cantor|dj\b|ator|atriz|artist/i, ['Cultura Geral', 'Mitologia']]
];
X.SABE_N = { 'Culinária': 'cozinha', 'Folclore': 'lenda', 'Natureza': 'bicho', 'Corpo Humano': 'corpo humano', 'Brasil': 'Brasil', 'Esportes': 'esporte', 'Geografia': 'mapa', 'História': 'história', 'Tecnologia': 'computador', 'Mitologia': 'deus grego', 'Ciências': 'ciência', 'Cultura Geral': 'um pouco de tudo' };
X.LIGA = {
  avo: { t: 1, f: [x => `“É ${x.r}. Tenho certeza, eu estava lá.”`, x => `“${x.r}. Anota. E agasalha, que esse estúdio é frio.”`, x => `“Claro que é ${x.r}. No meu tempo todo mundo sabia, e ninguém tinha escola.”`] },
  mae: { f: [x => `“É ${x.r}, meu amor. Você está comendo direito? Daqui não parece.”`, x => `“${x.r}. Eu te ensinei isso. Você estava olhando pela janela.”`, x => `“${x.r}. Senta reto, que estão filmando.”`], d: [x => `“Acho que é ${x.r}. Mas eu fico feliz com qualquer uma, meu amor.”`] },
  pai: { t: 1, f: [x => `“${x.r}. Você estacionou onde?”`, x => `“É ${x.r}. Se não for, eu falo com essa pessoa do guichê.”`, x => `“Deixa eu ver.” Ouviu-se uma gaveta. “${x.r}. Não diz que fui eu.”`] },
  irmao: { f: [x => `“${x.r}. Metade é minha.”`, x => `“É ${x.r}. Você sempre copiou de mim. Agora é em rede nacional.”`, x => `“${x.r}, óbvio. Fala alto para quem você ligou.”`], d: [x => `“Acho que ${x.r}. Se der errado, a ligação caiu.”`] },
  filho: { f: [x => `“${x.r}. Posso voltar para o jogo?”`, x => `“É ${x.r}. A gente viu isso semana passada. Você assinou a prova.”`, x => `“${x.r}. Se ganhar, lembra daquilo que eu pedi.”`], d: [x => `“${x.r}? Eu faltei nesse dia. Você sabe que eu faltei?”`] },
  filhoa: { f: [x => `“${x.r}. Por que você não me avisou que ia? Estou de pijama, assistindo.”`, x => `“É ${x.r}. Fala mais perto do microfone, está estourando.”`, x => `“${x.r}. Respira. ${x.r}.”`], d: [x => `“Olha… ${x.r}. Mas foi você que me ajudava nessas.”`] },
  neto: { f: [x => `“${x.r}! Fala que fui eu!”`, x => `“É ${x.r}. Todo mundo sabe. Você não sabia?”`], d: [x => `“${x.r}. Eu chutei com a mão que dá sorte.”`] },
  conjuge: { f: [x => `“${x.r}. E esse dinheiro a gente já gastou, viu?”`, x => `“É ${x.r}. Você não vai escutar, você nunca escuta. ${x.r}.”`, x => `“${x.r}. Já que está na rua, traz pão.”`], d: [x => `“Acho que ${x.r}. Se errar, a gente nunca fala disso no jantar.”`] },
  ex: { t: 1, f: [x => `“Eu atendi só para ouvir.” Uma pausa. “É ${x.r}. Você continua deixando tudo para a última hora.”`, x => `“${x.r}. Viu como era fácil a gente conversar?”`, x => `“É ${x.r}. Mudei o sofá de lugar. Achei que você devia saber.”`] },
  amigo: { f: [x => `“${x.r}! Estou no bar, e todo mundo aqui falou ${x.r}. Um falou outra coisa, mas ninguém gosta dele.”`, x => `“${x.r}. Se errar, eu nunca atendi.”`, x => `“É ${x.r}. Eu sei porque já errei essa.”`], d: [x => `“Cara… ${x.r}. Nove de dez.” Do outro lado, alguém riu.`] },
  rival: { t: 1, f: [x => `“Que delícia.” Uma pausa comprida. “É ${x.r}. Agora decide se acredita em mim.”`, x => `“${x.r}. Eu jamais mentiria para você. Em público.”`] },
  parente: { f: [x => `“${x.r}. Eu falei na família que você ia ligar para mim. Ninguém acreditou.”`, x => `“É ${x.r}. Aproveitando: vocês vêm no domingo?”`], d: [x => `“${x.r}? Você tem certeza de que ligou para a pessoa certa?”`] },
  colega: { f: [x => `“${x.r}. Isso conta como hora extra?”`, x => `“É ${x.r}. Você não estava de atestado hoje?”`], d: [x => `“${x.r}, acho. Vou confirmar e te mando por e-mail.”`] }
};
X.LIGA_D = [ // honesto e sem certeza
  x => `“Olha… ${x.r}. Mas eu disse isso do jeito que se escolhe melancia.”`, x => `“${x.r}? Essa também é uma pergunta minha.”`, x => `“Se eu tivesse que apostar, ${x.r}. Eu não apostaria.”`, x => `“${x.r}. Estou lendo na tela daqui. As quatro me parecem bonitas.”`
];
X.LIGA_NAO = 'Quem mandou a pergunta não pode atender.';
// ---------- AJUDA 2: a plateia (e a quinta barra) ----------
X.PLAT_X = ['quer água', 'apertou sem querer', 'veio pelo lanche', 'dormiu', 'está no banheiro', 'perguntou se já começou', 'achou que era bingo', 'torce contra', 'prefere não se comprometer', 'só trouxe a sogra', 'votou nas quatro', 'sentou em cima do botão', 'está vendo pela segunda vez e não quer estragar', 'quer mandar um beijo'];
X.PLAT = [x => 'A plateia votou. Ela também está perdida, mas em grupo.', x => 'A plateia é de graça. Leve isso em consideração.', x => `${x.H} leu o resultado com a mão na frente da boca.`, x => 'Oitocentas pessoas, oitocentas certezas.'];
// ---------- AJUDA 3: pular para o comercial ----------
X.AD = [ // [ícone, produto, frase, letra miúda, duas cores]
  ['🛏️', 'Colchão Promessa', 'Você só vai levantar para trocar de colchão.', 'Garantia de dez anos ou até você acordar.', '#dfe7f5', '#33507a'],
  ['🌂', 'Guarda-chuva Talvez', 'Abre quando quer.', 'Fecha quando venta.', '#cfe0ee', '#27334a'],
  ['🍅', 'Molho da Vó de Alguém', 'O sabor da avó. De alguém.', 'A avó não autorizou.', '#f7d9c4', '#a8322a'],
  ['🥡', 'Seguro de Marmita', 'Sumiu da geladeira da firma? A gente chora junto.', 'Não cobre estrogonofe.', '#fff0c4', '#8a5a2c'],
  ['🩴', 'Chinelo Direito', 'Porque é sempre o esquerdo que some.', 'O esquerdo é vendido em agosto.', '#ffe3a8', '#b5562f'],
  ['☕', 'Café Segunda-Feira', 'Tão forte que vai trabalhar no seu lugar.', 'Volta às seis e reclama.', '#ead7c0', '#5a3420'],
  ['🌀', 'Ventilador Silêncio 3000', 'Você não vai ouvir nada. O QUÊ? VOCÊ NÃO VAI OUVIR NADA!', 'Imagem ilustrativa, barulho real.', '#d9efe9', '#1f6f63'],
  ['🏷️', 'Loja Tudo por Dois', 'Agora por três e noventa.', 'O nome fica.', '#fbe0ea', '#a8326a'],
  ['⏰', 'Despertador Só Mais Cinco', 'Toca, pede desculpa e volta depois.', 'Acorda o vizinho na hora certa.', '#e6e0f7', '#4a3f7a'],
  ['🎨', 'Tintas Quase Branco', 'Em 214 tons de quase.', 'O 87 e o 88 são o mesmo. Não conte.', '#f4f1ea', '#6b675c'],
  ['📣', 'Curso Fale em Público', 'Perca o medo em oito aulas.', 'Inscrições só por escrito.', '#ffe9c9', '#c2541c'],
  ['🔋', 'Pilhas Até Logo', 'Duram até o controle cair no chão.', 'Morder a pilha não recarrega. Já tentamos.', '#dff0c9', '#3f6b2a'],
  ['🍪', 'Biscoito Último do Pacote', 'Já vem faltando.', 'Alguém comeu. Não fomos nós.', '#f5e2c0', '#8a4a1c'],
  ['🧦', 'Meias Viúva', 'Vendidas uma a uma.', 'A outra você já perdeu.', '#e3e9f0', '#3a4a5e'],
  ['🚪', 'Portas Entreaberta', 'Nem uma coisa, nem outra.', 'Bate com o vento, como todas.', '#efe3d2', '#6b4a2c'],
  ['🧴', 'Xampu Depois Eu Vejo', 'Para cabelos decididos a não colaborar.', 'Resultados podem ser vistos de longe.', '#d8f0f2', '#1f6a78']
];
X.AD_VOLTA = [
  x => `Na volta do intervalo, a ficha tinha sumido, e ${x.H} tinha migalha na gravata. “Outra pergunta.”`, x => `“Voltamos. A pergunta anterior passou mal.”`, x => `“Voltamos. Durante o intervalo houve um vazamento de café em cima da ficha. Foi café meu.”`, x => `“Voltamos. Esta é outra. A primeira estava com cheiro de dica.”`
];
// ---------- famoso errando na televisão ----------
X.MICO = [
  x => `“${x.r}” virou camiseta antes de o programa acabar.`, x => `O vídeo teve nove milhões de visualizações. Numa das versões, alguém pôs música.`, x => `Uma professora do primário gravou uma aula só para explicar a você que era “${x.c}”.`,
  x => `Passaram a cena quatro vezes, uma delas no telejornal, entre o dólar e a chuva.`, x => `Um bar perto do estúdio lançou um drinque chamado “${x.r}”. É de limão. Dizem que não era para ser.`
];
// ---------- o que fica depois: uma linha, anos mais tarde ----------
X.ECO = {
  e: [x => `Na fila do mercado, alguém perguntou se era você do “${x.a}”. Faz ${x.n} anos. Era.`, x => `A moeda de um centavo caiu do seu bolso e rolou para baixo da geladeira. Você afastou a geladeira.`, x => `Caiu “${x.q}” numa conversa de elevador. Você respondeu tão rápido que as pessoas se afastaram.`],
  p: [x => `Você acordou no meio da noite e disse “${x.c}” em voz alta. Era a resposta de ${x.y}.`, x => `Passou uma reprise de “O Último Centavo”. Era você, de ${x.y}, indo embora com o envelope. Você quase gritou para ficar.`],
  g: [x => `A moeda que veio por cima do prêmio, em ${x.y}, continua na prateleira. O resto do dinheiro já virou outras coisas.`, x => `${x.H} mandou um cartão de aniversário. Dentro tinha um recibo de ${x.y}, para você assinar a segunda via.`],
  l: [x => `${x.lig} continua dizendo que a resposta era “${x.a}”. Já escreveu duas vezes para o programa, em letra de fôrma.`]
};
X.DIA = { // diário
  e: [x => `Você foi a “O Último Centavo”, passou por ${x.k} e caiu em “${x.q}”. Disse “${x.a}”. Voltou com um centavo.`, x => `“${x.a}.” Foi o que você respondeu em “O Último Centavo”, ao vivo, em rede nacional. Veio para casa com uma moeda de um centavo no bolso.`],
  e0: x => `Você foi a “O Último Centavo” e errou a primeira. A viagem de ida durou mais do que o programa.`,
  p: [x => `Você foi a “O Último Centavo”, passou por ${x.k} e parou com ${x.v}. ${x.H} contou as notas no ônibus, por dentro do bolso.`],
  g: [x => `Você zerou “O Último Centavo”: oito senhas, ${x.v} e uma moeda. ${x.H} pediu para sentar.`],
  c: [x => ` O dinheiro foi ${x.para}.`],
  r: [' No seu banco, não fez diferença. Na sua rua, só se falou disso.']
};
// ---------- a pergunta sobre a sua vida: opções de mentira ----------
X.VD = {
  palavra: ['mamã', 'papá', 'não', 'aga', 'gol', 'qué', 'oi', 'au-au', 'vó', 'cocô', 'bola', 'dá'],
  tema: ['circo', 'fazendinha', 'fundo do mar', 'jardim encantado', 'dinossauros', 'festa junina', 'floresta', 'piquenique', 'arco-íris', 'safári'],
  sonho: ['Ficar milionário', 'Conhecer o mundo', 'Ter um negócio de sucesso', 'Chegar ao topo da carreira', 'Ter uma família grande', 'Ficar famoso'],
  turma: ['Os de Sempre', 'Fundão Eterno', 'Linha Extinta', 'Comitê do Churrasco', 'Os Inimigos do Fim', 'Cadeira Quebrada', 'Última Mesa'],
  escola: ['Escola Estadual Boa Memória', 'Escola Municipal Dona Zuleica', 'Colégio Três Recreios', 'Escola Municipal do Morro Alto', 'Colégio Santa Tabuada', 'Escola da Rua de Baixo'],
  escolaF: ['Escola da Praça Velha', 'Colégio do Canal', 'Escola da Rua de Baixo', 'Colégio Três Recreios', 'Escola do Moinho'],
  rival: ['do pastel', 'do vulcão', 'do pênalti', 'da caneta', 'da etiqueta', 'do moletom'],
  des: ['A Galinha Bobolina', 'Porquinha Popó', 'Patrulha Bobina', 'Dinobobo', 'Os Bobonautas', 'Mundo Bobita', 'Trem Bobolino', 'Princesa Bolota', 'Capitão Cotonete'],
  pelucia: ['Bolota', 'Seu Orelha', 'Tatá', 'Pimpão', 'Fubá', 'Doutor Pano', 'Zeca', 'Pudim', 'Lelê']
};
X.NUM = ['um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito'];
})();
