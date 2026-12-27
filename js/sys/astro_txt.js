/* BoboLife — astro (prefixo aa_, estado G.aa): a vida de quem ficou famoso, dos 35 aos 80, quando a carreira já deu certo.
   Aqui ficam as linhas do diário. O motor está em astro.js e as cenas em astro_cenas.js.
   Contexto x (AA.ctx): { G, s, o, cs carreiras que já teve, tem(k), at(k) em atividade, px auge, nome, fb, mu, cn, pl, tb }
   · fb { cl clube em que mais jogou, st estádio, no "no Estádio X", num, y1 ano em que parou, gb gol da vida { r, ra, y }, an temporadas, cp última Copa }
   · mu { t música mais famosa, y ano dela } · cn { L obras, v vilão, b protagonista } · pl { of maior cargo, ex } · tb { n canal, y ano do primeiro vídeo }
   Uma linha sai uma vez por vida. Eco { de: cena, n: anos depois, v: escolhas que servem }: x.d = o que a cena guardou, x.n = anos que passaram. */
'use strict';
(function () {
const B = window.B;
if (!B || !B.sys) return;
const AA = B.sys.astro = {}, X = AA.X = {};
const g = (m, f) => B.g(m, f), g2 = (p, m, f) => (p && p.g === 'f' ? f : m);

// ======================================================================
// O QUE VOLTA ANOS DEPOIS DE UMA CENA
// ======================================================================
X.ECO = {
  rua1: { de: 'rua', n: 3, t: x => `Ligaram para reclamar de um buraco na Rua ${x.d.n}. Você explicou que só emprestou o nome. A mulher respondeu que o nome está bem na frente do buraco.` },
  rua2: { de: 'rua', n: 10, t: x => `Um corretor anunciou um apartamento “a duas quadras de ${x.d.n}, do lado da sombra”. É a sua rua, a do nome errado.` },
  casa1: { de: 'casa', n: 5, t: () => 'Tombaram a casa onde você não nasceu. A dona agora precisa de autorização para trocar a janela do seu quarto.' },
  casa2: { de: 'casa', n: 9, v: [2], t: () => 'A loja de pneu da casa onde você nasceu de verdade pôs uma plaquinha atrás do balcão: “aqui também”.' },
  filme1: { de: 'filme', n: 2, t: x => `O filme da sua vida estreou. Tiraram a escola inteira e puseram um cachorro que você nunca teve. ${x.d.p.n} está muito bem. O cachorro está melhor.` },
  filme2: { de: 'filme', n: 4, v: [1], t: () => 'Você saiu de um restaurante sem bater três vezes na porta. O garçom correu atrás de você na calçada: “esqueceu”.' },
  filme3: { de: 'filme', n: 5, v: [0, 2], t: x => `${x.d.p.n} ganhou um prêmio por fazer você. No discurso, agradeceu à família e ao cachorro.` },
  obj0: { de: 'objeto', n: 4, v: [0], t: () => 'Uma professora levou a turma ao museu e explicou, uma por uma, as manchas originais da sua vitrine. A maior é de molho, de um domingo.' },
  obj1: { de: 'objeto', n: 4, v: [1], t: x => `Saiu um estudo de noventa páginas sobre as marcas de uso ${x.d.do} que está no museu. Você tinha comprado na véspera.` },
  obj2: { de: 'objeto', n: 4, v: [2], t: () => 'A vitrine vazia com o seu nome foi emprestada para um museu de outro país. Viajou de avião, com seguro.' },
  voz1: { de: 'voz', n: 2, v: [0, 1], t: () => 'Você entrou num elevador e ouviu a própria voz dizer “porta fechando”. Tirou o pé na hora, por obediência.' },
  voz2: { de: 'voz', n: 9, v: [0, 1], t: () => 'Trocaram a voz do elevador do shopping. A nova é mais jovem e não espera ninguém entrar.' },
  viz1: { de: 'vizinho', n: 2, t: x => `${x.d.p.n}, ${g2(x.d.p, 'o vizinho', 'a vizinha')} que não sabe quem você é, te viu na televisão. “Tem uma pessoa igualzinha a você”, contou no corredor. “Só que mais simpática.”` },
  viz2: { de: 'vizinho', n: 7, dp: 'viz1', c: 'good', t: x => `${x.d.p.n}, ${g2(x.d.p, 'o vizinho que não te reconhecia', 'a vizinha que não te reconhecia')}, se mudou. No portão, contou que sabia quem você era desde o primeiro dia. “Achei que você estava precisando.”` },
  festa1: { de: 'festa', n: 3, v: [2], t: () => 'Ainda tem guardanapo com a sua cara na gaveta. A família usa todo domingo e nem olha antes de limpar a boca.' },
  festa2: { de: 'festa', n: 13, t: x => `Uma moça de ${5 + x.n} anos te parou na rua: “a minha festa de cinco anos foi você”. Não lembrava de você. Lembrava do bolo.` },
  prova1: { de: 'prova', n: 2, t: () => 'Uma professora te convidou para explicar aos alunos a frase da questão 14. Você explicou. Eles discutiram entre si e te deram seis.' },
  outra1: { de: 'outra', n: 3, t: x => `Perguntaram a ${x.d.p.n}, numa entrevista, o que acha de você. “De quem?” Depois riu e disse que era brincadeira. Você assistiu quatro vezes para ter certeza.` },
  bio1: { de: 'bio', n: 2, v: [2], t: x => `Você mandou as suas trezentas páginas para uma editora. Gostaram muito da 212 e perguntaram se ${x.d.p.n} tem mais histórias.` },
  antes1: { de: 'antes', n: 3, v: [1], c: 'good', t: () => 'Chegou pelo correio uma borracha usada, sem remetente. Num dos lados, à caneta: “estamos quites”.' },
  retro1: { de: 'retro', n: 3, v: [0], t: () => 'A marca que usa a sua cara como logotipo lançou uma linha de meias. O seu queixo fica no calcanhar.' },
  leilao1: { de: 'leilao', n: 4, v: [1], t: x => `Ainda sobrou guardanapo assinado. ${x.d.p.n} usa no churrasco, e ninguém leva para casa.` },
  filho1: { de: 'filho', n: 6, c: 'good', t: x => { const k = x.d.k && B.npc(x.d.k); return k && k.alive ? `Num jantar, te apresentaram como “${g('o pai', 'a mãe')} de ${k.first}”. Você olhou para trás, para ver com quem era.` : null; } },
  desp1: { de: 'fb_despedida', n: 6, v: [1], t: x => `Alguém da base do ${x.d.cl} pediu a camisa 42. Explicaram que está aposentada, em sua homenagem. A pergunta seguinte foi quem é você.` },
  desp2: { de: 'fb_despedida', n: 8, v: [2], c: 'good', t: () => 'Chegou o convite das bodas daquele casamento no gramado. Pedem traje esporte e caneleira.' },
  gol1: { de: 'fb_gol', n: 4, v: [0], t: x => `A história do seu gol contra ${x.d.r} já está em quatro dribles. O quarto é o gandula.` },
  cover1: { de: 'mu_cover', n: 3, t: x => `${x.d.p.n}, que cantava as suas músicas naquele bar, agora lota teatro com as próprias. No bar entrou outra pessoa, que canta ${x.d.p.n} melhor do que ${x.d.p.n}.` },
  disco1: { de: 'mu_disco', n: 4, v: [0, 1], t: () => 'O disco que ninguém pediu virou som de sala de espera de dentista. Toca das oito às seis. É o seu maior público.' },
  disco2: { de: 'mu_disco', n: 14, v: [0], c: 'good', t: () => 'Um rapaz de 22 anos escreveu três páginas dizendo que o disco que ninguém pediu é o seu melhor. As cópias valem mais do que um carro. Você tinha nove e deu de brinde num bingo.' },
  letra1: { de: 'mu_letra', n: 4, v: [1, 2], t: x => `Regravaram aquela sua música antiga. Na letra oficial já está “${x.d.b}”. Metade dos direitos ficou para o público, que ainda não foi buscar.` },
  flauta1: { de: 'mu_flauta', n: 8, c: 'good', t: x => `O menino da flauta tem ${10 + x.n} anos e toca numa orquestra. No meio do concerto, fez o erro de propósito e olhou para a sua cadeira.` },
  espera1: { de: 'mu_espera', n: 2, t: () => 'A operadora trocou a música de espera. Você ligou para conferir, aguardou vinte minutos e achou a nova fraca.' },
  dubla1: { de: 'cn_dubla', n: 2, t: x => `${x.d.p.n}, que faz a sua voz em ${x.d.l}, pegou uma gripe. Você passou um filme inteiro resfriad${x.o}, só naquele país.` },
  dubla2: { de: 'cn_dubla', n: 9, t: x => `${x.d.p.n} se aposentou. Em ${x.d.l}, agora você tem 26 anos e fala depressa.` },
  medico1: { de: 'cn_medico', n: 2, v: [1], t: () => 'Um passageiro daquele voo te mandou os exames dele. Você olhou contra a luz, com a cara do papel, e indicou um médico.' },
  santinho1: { de: 'pl_santinho', n: 8, v: [2], c: 'good', t: () => 'A mulher do santinho voltou para cobrar, como tinha avisado. Desta vez trouxe a filha, “para o caso de demorar mais”.' },
  viaduto1: { de: 'pl_viaduto', n: 5, v: [0, 1], t: () => 'O viaduto que desce no mesmo lugar ganhou uma barraca de milho no alto. É o melhor pôr do sol da cidade, e o trânsito piorou.' },
  bebed1: { de: 'pl_viaduto', n: 5, v: [2], t: () => 'O bebedouro com o seu nome continua gelando. Um menino disse na fila que ia “ali beber” e falou o seu nome completo.' },
  cadeira1: { de: 'tb_cadeira', n: 2, v: [0, 1], t: () => 'A sua cadeira recebeu uma proposta de publicidade maior do que a sua. Você sentou nela para pensar.' }
};

// ======================================================================
// UMA CARREIRA SÓ
// ======================================================================
const tempo = (x, k) => x.G.year - k;
X.SO = {
  // a conta de quem estava no estádio cresce com os anos
  fbv1: { c: x => x.fb && x.fb.gb && tempo(x, x.fb.gb.y) >= 7, t: x => `No dia do seu gol contra ${x.fb.gb.r}, cabiam quarenta e um mil no estádio. Pelas suas contas, sessenta e três mil pessoas já te disseram que estavam lá.` },
  fbv2: { dp: 'fbv1', n: 7, c: x => !!x.fb, t: x => `Já são oitenta e oito mil as pessoas que estavam no estádio naquele gol contra ${x.fb.gb.r}. Uma delas mandou a foto do ingresso, que era de um circo.` },
  fbv3: { dp: 'fbv2', n: 8, c: x => !!x.fb, t: x => `Passou de cento e quarenta mil a conta de quem estava no gol contra ${x.fb.gb.r}. O último da lista nasceu três anos depois.` },
  fbtropeco: { c: x => x.fb && x.fb.y1, t: () => 'Você tropeçou numa calçada. Dois homens que vinham atrás levantaram o braço e pediram falta.' },
  fblaranja: { c: x => x.fb && x.fb.y1 && tempo(x, x.fb.y1) >= 5, t: () => 'Uma laranja rolou da barraca da feira e você devolveu com o pé, por cima da banca. Um menino perguntou se você já tinha pensado em jogar.' },
  fbfig: { c: x => x.fb && x.fb.y1 && tempo(x, x.fb.y1) >= 6, t: x => `Trocaram uma figurinha sua do ${x.fb.cl} por um saco de cimento. Os dois lados saíram achando que ganharam.` },
  fbtaxi: { c: x => x.fb && x.fb.y1, t: x => `Um motorista falou mal do ${x.fb.cl} durante vinte minutos, com você no banco de trás. No fim, olhou pelo espelho e fez um desconto, “pelo que você passou lá”.` },
  fbrampa: { c: x => x.fb && x.fb.y1 && tempo(x, x.fb.y1) >= 3, t: () => 'No supermercado, uma lata caiu da prateleira e você amorteceu no peito do pé. O gerente veio ver o que eram as palmas.' },
  mulista: { c: x => x.mu && x.mu.t && tempo(x, x.mu.y) >= 8, t: x => `“${x.mu.t}” entrou numa lista de músicas para lavar louça. Fica entre um sucesso do ano passado e uma gravação de chuva.` },
  muvelha: { c: x => x.mu && x.mu.t && tempo(x, x.mu.y) >= 15, t: x => `Um rapaz quis saber se “${x.mu.t}” é uma música antiga ou só velha. Você pediu um tempo para responder.` },
  muacad: { c: x => x.mu && x.mu.t && tempo(x, x.mu.y) >= 6, t: x => `Fizeram uma versão de “${x.mu.t}” para academia. Você subiu três andares de escada antes de perceber que era sua.` },
  muassobio: { c: x => x.mu && x.mu.t && tempo(x, x.mu.y) >= 4, t: x => `O pintor do prédio em frente assobiou “${x.mu.t}” uma semana inteira. Na sexta-feira você abriu a janela e fez a segunda voz. Ele errou um rodapé.` },
  cncao: { c: x => x.cn && x.cn.b, t: x => `Um casal pôs no cachorro o nome da sua personagem de “${x.cn.b.t}”. Ele atende. Você também.` },
  cnloja: { c: x => x.cn && x.cn.L.some(w => tempo(x, w.ano) >= 8), t: x => { const w = x.cn.L.filter(z => tempo(x, z.ano) >= 8)[0]; return `Numa loja, todas as televisões passavam “${w.t}”. O vendedor comparou você com as doze telas e ofereceu a garantia estendida.`; } },
  cnchoro: { c: x => x.cn && x.at('cn'), t: () => 'Você chorou de verdade num almoço de família. Esperaram você terminar e aplaudiram.' },
  plvoto: { c: x => !!x.pl, t: () => 'Na padaria, um homem apertou a sua mão e disse que votou em você. A mulher dele, logo atrás, fez que não com a cabeça.' },
  plmanda: { c: x => !!x.pl, t: () => 'Uma criança perguntou se você ainda manda. “Em quê?”, você quis saber. “Em qualquer coisa.”' },
  plaperto: { c: x => x.pl && x.pl.ex, t: () => 'Você apertou a mão de um manequim na entrada de uma loja e perguntou da família. Foi um segundo só. Tinha gente vendo.' },
  tbalgo: { c: x => !!x.tb, t: () => 'O BoboTube te sugeriu um vídeo seu: “talvez você goste”. Você viu até a metade.' },
  tbcampainha: { c: x => !!x.tb, t: () => 'Um menino tocou a sua campainha e disse que foi você quem mandou, no fim do vídeo.' },
  geobit: { c: x => x.G.me.age >= 58, t: () => 'Um jornal mandou o seu obituário para você conferir, “só para deixar pronto”. Faltava uma vírgula. Você pôs a vírgula.' },
  gefarol: { c: x => x.px >= 75 && x.G.fame >= 60, t: () => 'Uma pesquisa precisava de alguém que nunca tivesse ouvido falar de você. Levaram quatro dias. Era um faroleiro, e ele quis saber se você estava bem.' },
  geassina: { c: x => x.n >= 18, t: x => `Um colecionador pôs lado a lado um autógrafo seu de ${x.G.year - 18} e um deste ano. Perguntou, com delicadeza, se está tudo bem em casa.` },
  geniver: { c: x => x.px >= 60, t: () => 'A televisão deu parabéns pelo seu aniversário no dia errado. Ligou mais gente do que no dia certo.' },
  geveterano: { c: x => x.G.me.age >= 40 && x.G.me.age <= 52, t: x => `Um jornal te chamou de “veteran${x.o}”. Você foi procurar no dicionário, de óculos.` },
  gelegenda: { c: x => x.G.me.age >= 50 && x.G.fame >= 40, t: () => 'Saiu uma foto sua de trinta anos atrás numa revista de moda. A legenda dizia “como não errar”. Você não lembra de ter escolhido aquela roupa.' },
  gesenha: { c: x => x.px >= 70, t: () => 'Um banco usou o seu nome na lista de senhas proibidas, por ser óbvio demais. Era a sua senha.' },
  gebancofrente: { c: x => x.G.fame >= 55, t: () => 'Você chegou no horário a uma festa. Não tinha ninguém. Explicaram que gente como você chega duas horas depois, e que por isso ninguém tinha avisado o cozinheiro.' }
};

// ======================================================================
// QUEM FOI DUAS COISAS (ou três): [carreiras, linha, condição]
// ======================================================================
X.DUO = {
  fbmu1: [['fb', 'mu'], () => 'No meio de um show, a plateia pediu um gol. Você chutou uma toalha enrolada para a décima fila. Mataram no peito.'],
  fbmu2: [['fb', 'mu'], x => `A torcida do ${x.fb.cl} canta uma música sua no estádio. No seu tempo de campo, ela cantava para pedir a sua substituição.`, x => !!x.fb.y1],
  fbmu3: [['fb', 'mu'], () => 'No hotel, em “profissão”, você escreveu futebol e música. Deram um quarto longe do bar e longe da piscina.'],
  fbcn1: [['fb', 'cn'], () => 'Um crítico escreveu que você cai muito bem em cena. Três antigos adversários confirmaram.'],
  fbcn2: [['fb', 'cn'], x => `O seu antigo treinador foi ver “${x.cn.L[0].t}” e te mandou um bilhete: “marca mais em cima”.`],
  fbcn3: [['fb', 'cn'], x => `Um programa de cinema analisou o seu gol contra ${x.fb.gb.r}, quadro a quadro. Gostaram da entrada. Acharam a comemoração exagerada para a personagem.`, x => !!x.fb.gb],
  fbpl1: [['fb', 'pl'], () => 'Numa visita de obra, jogaram uma bola para você. Você matou no peito, de roupa de cerimônia. É a única foto do mandato que está em moldura.'],
  fbpl2: [['fb', 'pl'], x => `Quem votou contra o seu projeto pediu um autógrafo no verso do voto. Era para um sobrinho, que torce para o ${x.fb.cl}.`],
  fbpl3: [['fb', 'pl'], () => 'Você apresentou um projeto sobre esgoto. O jornal deu na primeira página, com uma foto sua de chuteira.'],
  fbtb1: [['fb', 'tb'], x => `Um menino te reconheceu do canal. O pai dele ficou pálido: “filho, essa pessoa foi a ${x.fb.num} do ${x.fb.cl}”. O menino quis saber se era um jogo antigo.`, x => x.fb.y1 && x.fb.num],
  fbtb2: [['fb', 'tb'], x => `O seu vídeo mais visto é aquele em que você erra a bola e acerta o microfone. São ${B.anos(Math.max(5, x.fb.an))} de futebol e sete segundos de microfone.`],
  mucn1: [['mu', 'cn'], x => `Você cantou no enterro da própria personagem. O cachê veio em duas notas: uma de cantor${g('', 'a')} e outra de falecid${x.o}.`],
  mucn2: [['mu', 'cn'], () => 'Num restaurante, uma mesa pediu “aquela da novela”. A novela era sua. A música era de outra pessoa. Você cantou assim mesmo.'],
  mucn3: [['mu', 'cn'], () => 'No set pedem silêncio e, no show, pedem barulho. Na semana em que você confundiu os dois, o estúdio aplaudiu e a plateia sentou.'],
  mupl1: [['mu', 'pl'], x => `Chegaram 4.112 cartas ao seu gabinete. Três são sobre leis. O resto pede “${x.mu.t}”.`, x => x.mu.t && x.at('pl')],
  mupl2: [['mu', 'pl'], x => `Numa cerimônia, a banda tocou o hino e, por hábito, emendou em “${x.mu.t}”. Ficou todo mundo de pé até o último refrão.`, x => !!x.mu.t],
  mutb1: [['mu', 'tb'], () => 'Na mesma semana você postou uma música nova e um vídeo arrumando a gaveta de talheres. A gaveta ganhou de nove a um.', x => x.at('mu')],
  mutb2: [['mu', 'tb'], x => `Deixaram um comentário em “${x.mu.t}”: “adorei, e você devia cantar mais”. Quem escreveu te segue há nove anos.`, x => !!x.mu.t],
  cnpl1: [['cn', 'pl'], x => `Uma pesquisa perguntou em quem o povo confia. A sua personagem de “${x.cn.b.t}” ficou doze pontos na sua frente.`, x => !!x.cn.b],
  cnpl2: [['cn', 'pl'], x => `A oposição apresentou como prova uma cena sua de “${x.cn.v.t}”. O juiz pediu para ver também o capítulo seguinte.`, x => !!x.cn.v],
  cnpl3: [['cn', 'pl'], () => 'Um aliado te ligou depois do discurso, emocionado. Queria saber quem era o autor.'],
  cntb1: [['cn', 'tb'], () => 'Você decorou noventa páginas para um papel e errou o próprio nome na abertura do canal. Deixou assim. Elogiaram o roteiro.', x => x.at('cn')],
  cntb2: [['cn', 'tb'], x => `Um espectador do canal foi ver “${x.cn.L[0].t}” e reclamou que não dava para pular.`],
  pltb1: [['pl', 'tb'], () => 'No fim de um discurso, por costume, você pediu para ativarem o sininho. Está na ata.'],
  pltb2: [['pl', 'tb'], () => 'O seu vídeo explicando o orçamento teve 312 visualizações. O do gato que passa atrás teve dois milhões. É o mesmo vídeo, cortado.'],
  obcn: [['ob', 'cn'], () => 'Você subiu para receber um prêmio de atuação e, por hábito, ficou esperando o hino.', x => x.cn.L.some(w => w.premio)],
  obmu: [['ob', 'mu'], () => 'Num show, você aqueceu cinquenta minutos e cantou trinta. O baterista pediu para ficar com a parte do aquecimento.'],
  obpl: [['ob', 'pl'], () => 'Você chegou antes de todo mundo a uma votação, do outro lado da cidade, a pé. O resto da bancada veio de carro e está pedindo exame.'],
  rbpl: [['rb', 'pl'], () => 'Na primeira reunião secreta do cargo, você olhou para o canto do teto procurando a câmera. Não achou. Acenou do mesmo jeito.', x => x.at('pl')],
  rbcn: [['rb', 'cn'], () => 'O diretor pediu que você esquecesse a câmera. Você viveu meses numa casa cheia delas. Esqueceu tão bem que saiu do estúdio.'],
  tres1: [3, () => 'Uma enciclopédia dividiu você em páginas separadas, uma para cada carreira. Uma delas avisa que vocês não são parentes.'],
  tres2: [3, () => 'Três pessoas te cumprimentaram na mesma fila, por motivos diferentes. A quarta perguntou qual dos três era você.'],
  tres3: [3, x => `No seu aniversário, ${x.tem('fb') ? 'a mesa do futebol' : 'a mesa da música'} não entendeu a piada ${x.tem('cn') ? 'da mesa do teatro' : 'da mesa do canal'}. A mesa da política riu das duas, por segurança.`, x => x.tem('pl') && (x.tem('fb') || x.tem('mu')) && (x.tem('cn') || x.tem('tb'))],
  tres4: [3, () => 'Na escola, pediram às crianças um trabalho sobre uma profissão, com você de exemplo. Veio uma de cada. A professora achou que era um erro de digitação.']
};

// ======================================================================
// QUEM JÁ JOGOU UMA COPA E AGORA VÊ DO SOFÁ (copa.js pergunta antes de escrever a cena do ano)
// ======================================================================
X.COPA = [
  x => `Você deixou o telefone do lado no dia da convocação, até as duas da tarde. Faz ${B.anos(Math.max(1, x.G.year - x.fb.y1))} que você parou.`,
  () => 'Num contra-ataque, a sua perna foi sozinha e chutou a mesinha da sala. Foi no ângulo.',
  () => 'No bar, desligaram o som para ouvir o que você achava do time. Você achava que faltava gelo.',
  x => `Você viu sem som, porque o narrador insiste em contar errado a sua Copa de ${x.fb.cp}.`,
  () => 'Ligaram de nove programas para saber o que faltou. Você disse em todos que, do sofá, é bem mais fácil.',
  x => `${x.fb.num ? `A camisa ${x.fb.num} ficou com uma criança de vinte anos` : 'A sua camisa ficou com uma criança de vinte anos'}. Você achou que corria pouco. Depois achou o vídeo da sua estreia e mudou de assunto.`,
  () => 'A família não deixa mais você ver jogo na sala. Você grita “segura” para gente que está a nove mil quilômetros.',
  () => 'Você explicou o lance com o saleiro, o açucareiro e dois palitos. O açucareiro estava impedido.',
  () => 'Na hora do hino, você ficou de pé na sala, de chinelo, com a mão no peito e o controle na outra.',
  () => 'Um programa te chamou para comentar. Você passou o segundo tempo de pé, e o microfone ficou sentado.',
  () => 'Você escalou o time num guardanapo e, por distração, se pôs de titular.',
  x => `Reprisaram os lances de ${x.fb.cp} no intervalo. Você avisou a sala inteira do que ia acontecer, e aconteceu.`,
  () => 'O vizinho gritou o gol três segundos antes, porque a TV dele é melhor. Você desceu para ver o resto lá.',
  () => 'Pediram a sua opinião em quatro mesas. Você deu quatro opiniões, e a do garçom foi a melhor.'
];
})();
