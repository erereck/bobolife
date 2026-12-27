/* BoboLife — Na beira do campo (prefixo td_): os textos. O motor e a tela estão em js/sys/treinador.js. CARREGAR ANTES dele.
   {P} quem joga · <o|a> no gênero de quem joga · [o|a] no gênero de quem treina · {C} o seu time e {D} o outro (sempre "o ...")
   {X} quem auxilia · {y} ano · {a} idade · {M} quem voltou · {w} a frase lembrada · {t} a frase do caderno */
'use strict';
(function () {
const B = window.B; if (!B || !B.sys) return;
const X = (B.sys.treinador = B.sys.treinador || {}).X = {};

// ---------- manias: [o que faz, entrou e deu certo, entrou e deu errado, só: a adulto · c criança] ----------
X.MANIA = [
  ['amarra a chuteira três vezes', '{P} entrou e abaixou para amarrar a chuteira pela terceira vez. A zaga deles relaxou. Foi a última vez que relaxou no ano.', '{P} estava amarrando a chuteira pela terceira vez quando a bola passou. Foi um laço bonito.'],
  ['faz questão de entrar por último', '{P} entrou depois de todo mundo, como sempre. A marcação já estava dividida e não sobrou ninguém para <ele|ela>.', '{P} esperou todo mundo entrar para entrar também. O juiz contou, achou que era gente demais e deu cartão.'],
  ['conversa com a trave', '{P} passou pela trave e falou alguma coisa. Dois minutos depois a bola bateu nela e entrou.', '{P} chutou na trave. Ficaram sem se falar até o fim do jogo.'],
  ['pede desculpa antes da falta', '{P} chegou na dividida pedindo desculpa. O adversário respondeu “imagina” e, quando viu, estava sem a bola.', '{P} pediu desculpa, fez a falta e pediu desculpa pela falta. O juiz aceitou as duas e marcou o pênalti.'],
  ['entra em campo cantando', '{P} entrou cantando. O lateral deles ficou tentando lembrar o resto da letra, e o gol saiu por ali.', '{P} entrou cantando e não ouviu ninguém gritar “ladrão!”.'],
  ['narra as próprias jogadas', '“Dominou, olhou, que categoria”, disse {P}, antes de dominar. Depois fez exatamente isso.', '“É agora”, narrou {P}. A narração saiu melhor que o chute.'],
  ['liga para a mãe no intervalo', '{P} tinha falado com a mãe no intervalo. Chutou de longe, de um jeito que nunca treinou. “Ela mandou”, explicou.', '{P} chutou para fora e olhou para a arquibancada. A mãe balançou a cabeça bem devagar.'],
  ['dá nome às bolas', '{P} chamou a bola de Marlene, e ela foi sozinha para o ângulo.', '{P} demorou a chutar. Explicou que aquela era a Odete, e que a Odete não gosta de força.'],
  ['não olha o placar, dá azar', '{P} achava que o time perdia de três e jogou como quem perde de três. Só soube do placar no banho.', '{P} segurou a bola no canto por seis minutos, para gastar o tempo. O time precisava de gol. Ninguém avisou.'],
  ['conta final de filme em campo', 'O bandeirinha ia levantar o braço, mas {P} tinha acabado de contar o final do filme. O gol valeu.', '{P} contou o final do filme para o bandeirinha. Dali em diante, tudo foi impedimento.'],
  ['só chuta com o pé errado', '{P} bateu com o pé errado, por princípio. O goleiro foi no canto certo.', '{P} bateu com o pé errado, por princípio. O princípio foi parar no estacionamento.'],
  ['tem primo em todo time', 'O zagueiro deles era primo de {P} e abriu os braços para o abraço. {P} passou por baixo e fez o gol. Hoje se falam por mensagem.', 'O zagueiro deles era primo de {P}. Passaram a tarde pondo a conversa em dia.'],
  ['imita o apito do juiz', 'Alguém apitou, a zaga deles parou, e {P} seguiu e marcou. O juiz jura que não foi ele.', 'Alguém apitou e o jogo parou. Era {P}, de nervoso, com o time no ataque.'],
  ['troca de camisa antes da hora', '{P} pediu a camisa do marcador aos 31. Ele foi tirando, e {P} foi passando.', '{P} trocou de camisa antes da hora. Nos últimos dez minutos, ninguém soube para quem tocar.'],
  ['sabe o regulamento de cor', '{P} cobrou o lateral nas costas do zagueiro, pegou a sobra e marcou. Era permitido. Só <ele|ela> sabia.', '{P} parou a jogada para citar um artigo ao juiz. O juiz leu o artigo. Era contra vocês.'],
  ['joga com chuteira emprestada', 'A chuteira de {P} voou junto com a bola. O goleiro agarrou a chuteira.', 'A chuteira de {P} voou junto com a bola. A chuteira entrou.'],
  ['comemora antes de chutar', '{P} comemorou, a zaga deles desanimou, e aí ficou fácil chutar.', '{P} correu para a torcida de braços abertos. A bola ficou lá, onde <ele|ela> tinha deixado.'],
  ['pergunta as horas para o juiz', '{P} perguntou as horas. O juiz olhou o relógio, viu que tinha parado e deu mais cinco minutos. O gol saiu no quinto.', '{P} perguntou as horas. O juiz olhou o relógio e acabou o jogo.'],
  ['acena para a avó quando pega na bola', '{P} acenou para a avó, o zagueiro virou para ver quem era, e a avó viu o gol inteiro.', '{P} foi para o gol só por um minuto. A avó chegou. {P} acenou com as duas mãos.', 'c'],
  ['cata joaninha durante o jogo', '{P} estava abaixad<o|a> olhando uma joaninha. A bola desviou nas costas <dele|dela> e entrou. A joaninha está bem.', '{P} largou a bola para levar uma joaninha até a sombra. O outro time ficou com a bola.', 'c'],
  ['vem direto do plantão', '{P} vinha de doze horas de plantão e só queria ir para casa. Fez dois em cinco minutos.', '{P} sentou na bola para descansar, e ninguém teve coragem de acordar.', 'a'],
  ['deixa a marmita atrás do gol', '{P} viu o ataque deles correr na direção da marmita e fez o desarme do ano.', 'A bola derrubou a marmita de {P}. <Ele|Ela> não voltou para a marcação. Foi ver o feijão.', 'a']
];

// ---------- o que cada um precisa ouvir: [como o caderno anota, sinais no vestiário] ----------
X.PREC = {
  G: ['só acorda no grito', ['está rindo de um vídeo', 'já perguntou o que tem de jantar', 'está com a camisa limpa. Limpa', 'pediu para abrir a janela, que o ventinho está bom', 'deitou no banco e pediu para avisarem']],
  C: ['precisa de calma', ['amarra e desamarra a mesma chuteira', 'está respirando rápido, pela boca', 'bebeu três copos d’água e segura o quarto', 'balança a perna, e o banco inteiro balança junto', 'fala sem parar com ninguém']],
  V: ['quer ouvir a verdade', ['te olha sem piscar, esperando', 'perguntou se a culpa foi <dele|dela>', 'desenhou o lance no chão, com água', 'já disse que não quer palma', 'está com a caneta da sua prancheta']],
  P: ['precisa rir', ['está com cara de foto de documento', 'não ri desde terça-feira', 'está séri<o|a> como quem assina escritura', 'suspirou para o armário', 'olha para a chuteira como se fosse um boleto']],
  F: ['precisa que acreditem', ['cobriu o número da camisa com a toalha', 'pediu desculpa para a chuteira', 'perguntou se você não prefere tirar <ele|ela>', 'olha para a porta, medindo', 'sentou no canto, atrás do cesto de roupa']],
  S: ['precisa de silêncio', ['pôs a toalha na cabeça. Toda', 'virou o banquinho para a parede', 'está de olho fechado e fone sem música', 'reza ou dorme, não dá para saber', 'contou os azulejos e começou de novo']]
};

// ---------- a conversa do intervalo: [tom, o que você disse, como vão lembrar, ato em silêncio: o que o caderno anota] ----------
X.FALA = [
  ['G', 'Vocês estão jogando como quem pede licença. Parem de pedir licença!', 'Nunca peça licença.'],
  ['G', 'Eu já vi poste com mais vontade. E o poste estava apagado!', 'Até poste apagado tem vontade.'],
  ['G', 'Tem uma bola lá fora. Alguém aqui faz questão dela?', 'Tem sempre uma bola lá fora.'],
  ['G', 'Quem está com frio, corre. Quem está com medo, corre também!', 'Quem tem medo, corre.'],
  ['G', 'Acabou o passeio! O guia sou eu, e o ônibus já foi!', 'A vida é um passeio, e o ônibus já foi.'],
  ['G', 'Ninguém senta! A grama está em pé desde cedo!', 'A grama nunca senta.'],
  ['C', 'Respira. Falta um tempo inteiro, e vocês querem resolver em dois minutos.', 'Respira, que tudo se resolve em dois minutos.'],
  ['C', 'Um passe de cada vez. O primeiro é para quem está do lado.', 'Cuide de quem está do lado.'],
  ['C', 'Ninguém aqui está pegando fogo. Dá tempo de olhar antes de chutar.', 'Só chute se estiver pegando fogo.'],
  ['C', 'Bebam água, sentem e me digam que dia é hoje.', 'Beba água e lembre que dia é hoje.'],
  ['C', 'A pressa é do relógio. Deixa ele.', 'Deixa o relógio, que ele tem pressa.'],
  ['C', 'Podem errar, mas errem devagar. Assim dá tempo de consertar.', 'Erre devagar.'],
  ['V', 'O problema é a marcação. A culpa é minha, e o conserto é com vocês.', 'O problema é meu, mas a culpa é de vocês.'],
  ['V', 'Eles são melhores que a gente. Só não deixem eles repararem.', 'A gente é melhor, só não reparou.'],
  ['V', 'Se jogar assim, a gente perde. Se jogar do outro jeito, também pode perder, mas eu durmo.', 'Perder, tudo bem. O importante é dormir.'],
  ['V', 'Foram três erros. Dois de posição e um de chuteira.', 'No fundo, todo erro é de chuteira.'],
  ['V', 'Vocês cansaram. Eu vi, eles viram. Agora escondam.', 'Cansou? Esconde.'],
  ['V', 'Eu escalei errado. Vou consertar, e vocês fingem que era o plano.', 'Finja que era o plano.'],
  ['P', 'Se a gente virar, eu conto o que tem nesta pasta.', 'O importante é o que tem na pasta.'],
  ['P', 'O outro time está rindo do nosso calção. E tem razão.', 'Nunca deixe rirem do seu calção.'],
  ['P', 'A minha prancheta caiu no vaso. Agora é com vocês.', 'Um dia a prancheta cai no vaso.'],
  ['P', 'Quem fizer gol escolhe a música do ônibus. Quem tomar, escuta.', 'Quem faz o gol escolhe a música.'],
  ['P', 'Eu tinha um discurso e esqueci. Era lindo.', 'Aquele discurso lindo que você fez.', 'q'],
  ['P', 'O juiz não enxerga nada abaixo do bigode. Joguem rasteiro.', 'Na dúvida, fique abaixo do bigode.'],
  ['F', 'Eu não trocaria ninguém daqui por ninguém de lá. Nem o ônibus.', 'Eu não trocaria você nem por um ônibus.'],
  ['F', 'Vocês fizeram isso na terça, sem ninguém olhando. Façam de novo, que agora tem gente.', 'Faça sempre como se fosse terça.'],
  ['F', 'Daqui a trinta anos alguém vai perguntar deste jogo. Vão lá buscar a resposta.', 'Daqui a trinta anos alguém vai perguntar.'],
  ['F', 'Camisa é grande para todo mundo no começo. Depois ela encolhe.', 'Calma, que a camisa encolhe.'],
  ['F', 'Se der errado, fui eu que mandei. Se der certo, foram vocês.', 'Se der errado, diga que mandaram.'],
  ['F', 'Eu escolhi cada um aqui. Eu erro muito, mas não onze vezes seguidas.', 'Ninguém erra onze vezes seguidas.'],
  ['S', 'Não dizer nada e repartir uma laranja', 'O que você falou naquele intervalo mudou a minha vida.', 'Não disse nada. Repartiu uma laranja.'],
  ['S', 'Apagar a luz do vestiário e esperar um minuto', 'Eu nunca esqueci as suas palavras no escuro.', 'Não disse nada. Apagou a luz por um minuto.'],
  ['S', 'Sentar no chão, no meio de todo mundo, e ficar', 'Tudo aquilo que você disse no chão do vestiário, eu repito em casa.', 'Não disse nada. Sentou no chão.'],
  ['S', 'Arrumar as chuteiras em fila, sem olhar para ninguém', 'Aquela conversa que você teve com a gente sobre chuteira. Nunca ouvi nada igual.', 'Não disse nada. Arrumou as chuteiras.'],
  ['S', 'Abrir a porta e deixar entrar o barulho de lá fora', 'Você abriu aquela porta e disse tudo. Eu sei de cor.', 'Não disse nada. Abriu a porta.']
];

// ---------- como cada um ouviu ----------
X.OUVIU = {
  '*': ['{P} anotou na mão e, logo depois, lavou a mão.', '{P} só reparou que você está com molho na camisa.', '{P} levantou a mão para perguntar e desistiu no meio.', '{P} continuou do jeito que estava, com mais atenção.', '{P} pediu para repetir. Você repetiu. Ficou pior.', '{P} estava olhando uma mosca. A mosca ouviu tudo.', '{P} disse “ok”. Só “ok”.'],
  G: [['{P} levantou antes do fim da frase.', '{P} guardou o celular. Dentro da chuteira, sem querer.', '{P} parou de rir e foi procurar a outra caneleira.', '{P} saiu do vestiário na sua frente, já correndo.'],
    ['{P} encolheu dois números.', 'Os olhos de {P} encheram d’água. Disse que era o desodorante.', '{P} vai lembrar disso num jantar, daqui a dez anos.']],
  C: [['{P} soltou o ar. Devia estar segurando desde quinta.', '{P} amarrou a chuteira uma vez só.', 'A perna de {P} parou de balançar, e o banco também.', '{P} contou até dez, chegou no seis e já estava bem.'],
    ['{P} bocejou.', '{P} relaxou tanto que tirou a outra chuteira.', '{P} entendeu que já podia ir tomar banho.']],
  V: [['{P} fez que sim. Era o que já tinha dito para a chuteira.', '{P} pegou a caneta da sua mão e completou a seta.', '“Obrigad<o|a>”, disse {P}, que esperava isso desde agosto.', '{P} te olhou e, pela primeira vez, piscou.'],
    ['{P} ouviu a primeira metade e ficou com ela.', '{P} achou que era com <ele|ela>. Não era. Agora é.', '{P} começou a procurar um culpado e parou no espelho.']],
  P: [['{P} riu pelo nariz, engasgou e pronto: estava de volta.', '{P} riu tanto que o outro vestiário bateu na parede.', '{P} repetiu errado para quem estava do lado, e ficou melhor.', '{P} riu, e a testa <dele|dela> voltou para o lugar.'],
    ['{P} não entendeu e vai perguntar em casa.', 'Ninguém contou a {P} que era piada.', '{P} riu por educação, um segundo atrasad<o|a>.']],
  F: [['{P} tirou a toalha de cima do número.', '{P} pediu para bater a próxima falta.', '{P} levantou e parecia mais alt<o|a>. Eram as travas, mas parecia.', '{P} olhou para os lados para ver se era com <ele|ela>. Era.'],
    ['{P} achou bonito e continuou deitad<o|a>.', '{P} perguntou se era o mesmo discurso do mês passado. Era.', '{P} acreditou demais e já está combinando a comemoração.']],
  S: [['{P} respirou, levantou e foi. Não precisava de mais nada.', '{P} te olhou por um tempo. Foi a melhor conversa que vocês já tiveram.', '{P} dobrou a toalha com cuidado. Estava pront<o|a>.', '{P} tirou o fone, que não tocava nada, e sorriu.'],
    ['{P} ficou esperando você falar. Ainda está.', '{P} cochichou: “é agora que a gente entra?”', '{P} puxou assunto com o bebedouro.']]
};

// ---------- o vestiário no intervalo: [nível: e escolinha · v várzea · p profissional · * todos · d só perdendo, texto] ----------
X.INTER = [
  ['*', 'Dá para ouvir o outro vestiário cantando. Cantam mal, e mesmo assim.'],
  ['*', 'Alguém trouxe laranja, e a laranja acabou antes de você entrar.'],
  ['*', 'Alguém chorou no ônibus. Todo mundo sabe quem foi, e ninguém diz.'],
  ['*', 'O relógio da parede parou às quatro e dez. Aqui são quatro e dez desde a fundação.'],
  ['p', 'O roupeiro contou as camisas, contou as cabeças e saiu com pressa.'],
  ['p', 'Um torcedor errou a porta do banheiro e está parado no meio do vestiário, emocionado.'],
  ['p', 'O presidente está na porta, de braços cruzados, lendo o extintor.'],
  ['pd', 'A televisão do vestiário mostra o gol deles de sete ângulos. Entra nos sete.'],
  ['p', 'O departamento de estatística mandou quarenta páginas. O massagista está sentado nelas.'],
  ['v', 'O vestiário é um corredor, e no corredor tem uma geladeira. Vendem picolé no meio da sua preleção.'],
  ['v', 'O juiz lancha no mesmo banco que vocês e faz de conta que não ouve.'],
  ['v', 'Um cachorro escolheu a sua prancheta para deitar em cima. Está com cara de quem fica.'],
  ['v', 'O dono do bar quer saber quantos pastéis, porque o óleo já está quente.'],
  ['e', 'Três pais estão na janela, um em cima do outro.'],
  ['e', 'A avó de alguém mandou um bolo. O bolo chegou antes do discurso.'],
  ['e', 'Metade do time está no escorregador. A outra metade segura a fila.'],
  ['e', 'Perguntaram se quem perde também ganha lanche. Você disse que sim, e o clima melhorou muito.']
];

// ---------- as cartas: [chave, D defesa · A ataque · C sorte, ícone, nome, a ideia, deu certo, deu errado, desenho] ----------
X.IDEIA = [
  ['ret', 'D', '🚌', 'Retranca com orgulho', 'Onze atrás da bola, e a bola que se vire', 'A defesa passou nove jogos sem tomar gol. A torcida trouxe travesseiro, e depois trouxe faixa.', 'Onze atrás da bola. A bola foi por cima.', '6,30 14,14 14,24 14,36 14,46 22,12 22,22 22,30 22,38 22,48 30,30'],
  ['mur', 'D', '🧱', 'Marcar só quem sabe jogar', 'Os outros não vão fazer nada mesmo', 'Vocês marcaram um por jogo, sempre o certo. Os outros dez não souberam o que fazer com tanta liberdade.', 'Vocês marcaram um por jogo. Os gols foram dos outros dez.', '6,30 60,22 66,22 72,26 72,34 66,38 60,38 55,34 55,26 40,30 30,30'],
  ['zer', 'D', '🥱', 'Vencer pelo cansaço', 'Tocar de lado até alguém desistir', 'Teve jogo com quarenta passes na mesma linha. No quadragésimo primeiro, a zaga deles sentou.', 'Quarenta passes de lado. Quem cansou foi a sua torcida, no trigésimo.', '6,30 40,6 40,11 40,16 40,21 40,26 40,34 40,39 40,44 40,49 40,54'],
  ['trv', 'D', '🥅', 'Confiar na trave', 'O goleiro cuida do meio, a trave cuida do resto', 'Foram catorze bolas na trave em dez jogos. A torcida pôs uma flor em cada uma.', 'Trocaram as traves no meio do campeonato. As novas não tinham compromisso nenhum com vocês.', '6,30 5,18 5,42 9,18 9,42 34,14 34,30 34,46 60,14 60,30 60,46'],
  ['atq', 'A', '🌊', 'Todo mundo no ataque', 'Inclusive quem é do gol, se quiser', 'O time fez quatro, tomou três e fez quatro de novo. O vendedor de amendoim pediu para comprar ingresso.', 'Todo mundo foi para o ataque. Ninguém voltou. Um dos gols que vocês tomaram foi andando.', '58,30 84,10 84,18 84,26 84,34 84,42 84,50 91,16 91,26 91,36 91,46'],
  ['pon', 'A', '🪁', 'Bola na ponta e fé', 'Cruza, que alguém vai estar lá', 'Alguém estava lá. Quase nunca era quem devia, mas estava.', 'Foram duzentos e doze cruzamentos. A moça da pipoca pegou nove.', '6,30 24,20 24,40 40,30 88,4 80,4 72,4 88,56 80,56 72,56 88,30'],
  ['dri', 'A', '🎩', 'Só drible', 'Passe é para quem tem pressa', 'Numa tarde de sábado, vocês driblaram o time inteiro do líder e o bandeirinha.', 'Cada um ficou com a bola o tempo que quis. O campeonato acabou antes.', '6,30 20,12 26,44 38,24 44,52 50,10 56,36 66,18 70,46 82,28 60,56'],
  ['pri', 'A', '⏱️', 'Resolver nos dez primeiros minutos', 'Depois ninguém aguenta mesmo', 'Aos dez já estava dois a zero. Dali em diante, vocês cuidaram do placar como quem carrega sopa.', 'Aos dez, zero a zero. Aos onze, todo mundo com a mão no joelho.', '10,30 46,8 46,18 46,30 46,42 46,52 54,13 54,24 54,36 54,47 62,30'],
  ['ver', 'C', '🎲', 'Vamos ver no que dá', 'Ninguém sabe a escalação, nem você', 'Os adversários estudaram o seu time a semana inteira e não acharam nada. Não tinha nada. Deu certo até novembro.', 'Deu no que deu.', '6,30 20,52 33,8 41,41 47,20 58,50 63,9 71,33 80,55 90,14 96,60'],
  ['tro', 'C', '🔀', 'Cada um na posição do outro', 'O pessoal da zaga pediu faz tempo', 'Quem era do gol foi para o ataque e fez nove. Quem era do ataque foi para o gol e não quer mais sair de lá.', 'Cada um descobriu que o trabalho do outro era difícil. Descobriram durante os jogos.', '94,30 84,14 84,46 72,30 60,12 60,48 44,24 44,36 26,14 26,46 6,30'],
  ['bar', 'C', '🗳️', 'Votação no vestiário', 'A maioria escala, você apita', 'O time se escalou com mais justiça que você. Deixou no banco quem tinha o voto de desempate.', 'Deu empate na votação e, depois, nos jogos.', '6,30 44,24 48,20 54,18 60,20 64,24 64,34 60,40 54,42 48,40 44,36'],
  ['aux', 'C', '🤐', 'A ideia de {X}', 'Quem anota tudo tem um plano', '{X} passou o campeonato inteiro sem comentar que a ideia era boa. Foi insuportável.', 'Não funcionou, e {X} anotou isso também, com a mesma letra.', '6,30 20,12 20,24 20,36 20,48 42,18 42,30 42,42 66,12 72,30 66,48']
];
X.TIME = { D: ['A defesa é boa. O ataque pede desculpa.', 'Atrás, ninguém passa. Na frente, ninguém chega.', 'O time se defende bem até de elogio.'], A: ['O ataque é bom. A defesa torce junto.', 'Na frente, um perigo. Atrás, também, mas para vocês.', 'O time faz gol fácil e toma com a mesma facilidade.'], M: ['O time é equilibrado: cai para os dois lados.', 'Atrás e na frente, a mesma boa vontade.', 'Defesa e ataque no mesmo nível, e é esse o problema.'] };

// ---------- o que se ouve da arquibancada na hora de mexer: [nível, texto] ----------
X.GRITO = [
  ['p', 'Vinte mil pessoas gritam um nome. Daqui, parece {P}.'],
  ['p', 'A torcida canta o nome de {P} numa música que rima com “burr[o|a]”. [O burro|A burra] é você.'],
  ['p', 'Jogaram no gramado um papel dobrado com um nome: {P}. A letra é do presidente.'],
  ['p', 'O telão mostrou {P} no banco, e o estádio levantou. {P} acenou para o telão.'],
  ['*', 'Uma pessoa atrás do banco repete “{P}” desde o começo do segundo tempo. Está rouca e não desistiu.'],
  ['*', '{P} já tirou o agasalho, já aqueceu, já esfriou e está te olhando.'],
  ['v', 'O dono do bar parou de servir para gritar “põe {P}!”. É grave.'],
  ['v', 'Um cachorro invadiu o campo, foi até o banco e sentou do lado de {P}. A torcida entendeu como sinal.'],
  ['v', 'A sogra de {P} veio pela primeira vez. Trouxe cadeira.'],
  ['e', 'A avó de {P} está na grade, com a carteirinha <dele|dela> na mão, para o caso de faltar documento.'],
  ['e', '{P} perguntou se já é a hora. Tinha perguntado também na semana passada.'],
  ['e', 'A família de {P} veio inteira, com um cartaz. No cartaz está o nome de {P} e a palavra “hoje”.']
];
X.NADA = [['Você cruzou os braços e não mexeu em ninguém. Aos 44 saiu o gol, de quem já estava em campo. Vão chamar de convicção.', 'Você olhou para o banco, o banco olhou para você, e ninguém se mexeu. O time tomou como elogio e segurou o jogo.', 'Você não mexeu. O adversário trocou cinco, estranhou tanta calma e desandou.'],
  ['Você não mexeu. O banco inteiro viu o gol deles de pé, de agasalho e com o corpo quente.', 'Você não mexeu em ninguém. {P} dobrou o colete. Depois desdobrou e dobrou de novo.', 'Você guardou as substituições. Estão guardadas até hoje.']];

// ---------- a coletiva: [quando, pergunta, [resposta, o que saiu, efeito] x3]  efeito: t torcida · d diretoria · g grupo ----------
// quando: L perdeu · W ganhou · X quem foi craque · F famoso · K tem filho no time · * sempre
X.COLET = [
  ['L', '“Professor[|a], a que [o senhor|a senhora] atribui a derrota?”', [['Ao gol deles', '[TÉCNICO|TÉCNICA] CULPA O GOL', { t: 3 }], ['À grama', 'GRAMADO SE DEFENDE: “EU ESTAVA PARADO”', { t: 2, d: 2 }], ['A mim', '“FUI EU”, CONFESSA [TÉCNICO|TÉCNICA]. DELEGACIA DISPENSA O DEPOIMENTO', { g: 7, d: -2 }]]],
  ['W', '“Qual foi o segredo da vitória?”', [['Segredo é segredo', '“TEM SEGREDO”, CONFIRMA [TÉCNICO|TÉCNICA]. SENADO QUER SABER', { t: 4 }], ['Fizemos mais gols que eles', 'ESPECIALISTA EXPLICA A VITÓRIA COM NÚMEROS', { d: 3 }], ['Pergunte a {P}', '{P} FALA POR CINQUENTA MINUTOS E NÃO EXPLICA', { g: 6 }]]],
  ['X', '“No seu tempo, [o senhor|a senhora] fazia de outro jeito, não fazia?”', [['Fazia. O deles é melhor', '“SÃO MELHORES QUE EU”. ELENCO EMOLDURA A PÁGINA', { g: 9 }], ['Fazia, e olha o meu joelho', 'JOELHO DE EX-CRAQUE DÁ ENTREVISTA EXCLUSIVA', { t: 4 }], ['Quer que eu entre?', 'TORCIDA JÁ TEM ABAIXO-ASSINADO PARA [ELE|ELA] ENTRAR', { t: 8, g: -3 }]]],
  ['*', '“O presidente disse que confia no seu trabalho. Isso preocupa?”', [['Muito', '“MUITO”, DIZ [TÉCNICO|TÉCNICA], E PEDE OUTRA PERGUNTA', { t: 6, d: -3 }], ['Confio no trabalho dele também', 'PRESIDENTE TEME PELO CARGO', { t: 4, d: -1, g: 2 }], ['Ele falou isso de pé ou sentado?', 'IMPRENSA INVESTIGA: ELE ESTAVA DE PÉ', { d: 1, t: 3 }]]],
  ['*', '“Por que {P} não joga?”', [['Porque são onze', 'REGRA DOS ONZE VOLTA A CAUSAR POLÊMICA', { t: 3 }], ['{P} joga domingo', '{P} COMPRA CHUTEIRA NOVA', { g: 5 }], ['Pergunte para {X}', 'AUXILIAR ABRE O CADERNO, OLHA PARA A SALA E FECHA', { t: 2, g: 2 }]]],
  ['*', '“[O senhor|A senhora] se arrepende de alguma coisa?”', [['Deste agasalho', 'AGASALHO SOME DAS LOJAS EM DUAS HORAS', { t: 5 }], ['De ter vindo hoje', 'ENTREVISTA DURA DOIS MINUTOS E É A MELHOR DO ANO', { d: -2, t: 5 }], ['Faria tudo igual, com mais água', '“FALTOU ÁGUA”, ADMITE COMISSÃO', { g: 4 }]]],
  ['*', '“Um número para a torcida?”', [['Onze', '[TÉCNICO|TÉCNICA] CRAVA: SERÃO ONZE', { t: 3 }], ['Quarenta e cinco pontos', 'PROFESSOR DE MATEMÁTICA REFAZ A CONTA: FALTAM NOVE', { d: -2, t: 2 }], ['O da pizzaria', 'PIZZARIA CONGESTIONA. TORCIDA PEDIU MEIA CALABRESA', { t: 7 }]]],
  ['*', 'Um repórter dormiu na primeira fila. Os outros esperam para ver o que você faz.', [['Falar mais baixo', 'EM VOZ BAIXA, [TÉCNICO|TÉCNICA] ANUNCIA REFORÇO. NINGUÉM OUVIU', { g: 3 }], ['Responder ao que ele perguntaria', 'COLEGA DORME E FAZ A MELHOR PERGUNTA DO DIA', { t: 6 }], ['Dormir também', 'A COLETIVA MAIS SINCERA DO CAMPEONATO', { t: 5, d: -2 }]]],
  ['*', 'Uma criança de oito anos entrou com o crachá do pai e levantou a mão. “Por que vocês tocam para trás?”', [['Para pegar impulso', '“É IMPULSO”: PASSE PARA TRÁS GANHA NOVO SENTIDO', { t: 4 }], ['Não sei', '“NÃO SEI”, DIZ [TÉCNICO|TÉCNICA]. PAÍS AGRADECE', { t: 7, d: -2 }], ['Quer jogar domingo?', 'CRIANÇA DE OITO ANOS RECUSA PROPOSTA: “TENHO PROVA”', { t: 6, g: 2 }]]],
  ['F', '“[O senhor é mais famoso|A senhora é mais famosa] que o time. Isso atrapalha?”', [['Só no mercado', 'FILA DO PÃO PARA E DISCUTE A ESCALAÇÃO', { t: 5 }], ['Eu carrego as bolas', '“CARREGO AS BOLAS”, DIZ CELEBRIDADE. ROUPEIRO DESMENTE', { g: 6 }], ['Hoje me pediram um lateral, não uma foto', 'TORCIDA DISPENSA AUTÓGRAFO E PEDE LATERAL', { t: 4, d: 2 }]]],
  ['K', '“{P} joga porque joga ou porque é <seu filho|sua filha>?”', [['Porque joga. Em casa é que não ajuda', '{P} PROMETE LAVAR A LOUÇA', { t: 5, g: 3 }], ['Pergunte a quem ficou no banco', 'BANCO DIZ QUE ENTENDE. BANCO NÃO ENTENDE', { g: -3, t: 3 }], ['Por ser da família, corre o dobro', '{P} CORRE O DOBRO E JANTA O TRIPLO', { g: 5 }]]]
];
X.COLETV = [   // várzea: quem pergunta é o bairro
  ['*', 'O moço da rádio comunitária encostou o microfone na sua boca. É uma lanterna. Ele está tão sério que você vai responder.', [['Agradecer ao grupo', 'A entrevista foi ao ar no dia seguinte. Era um chiado muito sincero.', { g: 5 }], ['Pedir para acender', 'Você deu a primeira entrevista da várzea com iluminação própria.', { t: 5 }], ['Mandar um beijo para a mãe dele', 'A mãe dele ouviu. Era a única ouvinte, e agora é a sua maior torcedora.', { t: 7 }]]],
  ['L', '“E aí, professor[|a], por que perdeu?” Quem pergunta é o açougueiro. Ele patrocina as camisas.', [['Porque a camisa pesa', 'Ele pesou a camisa. Deu cento e noventa gramas, com o osso.', { t: 5, d: 2 }], ['Porque o outro time treinou', 'Ele disse que isso é covardia e quer denunciar na liga.', { t: 4 }], ['Fui eu, escalei mal', 'O açougueiro respeitou. Naquele sábado, veio mais carne do que o pedido.', { g: 5, d: 3 }]]],
  ['*', '“Domingo tem treino ou tem churrasco?” O time inteiro espera a resposta.', [['Treino', 'Vieram quatro. Um era o churrasqueiro.', { g: -3, d: 3 }], ['Churrasco', 'Vieram trinta e um. O time tem onze.', { g: 9 }], ['Treino com churrasco', 'A linguiça passou do ponto no segundo tempo. O zagueiro também.', { g: 5, t: 2 }]]],
  ['*', 'Uma senhora que viu todos os times deste campo, desde o primeiro, diz que o seu é o segundo pior.', [['Perguntar qual foi o pior', 'Foi o do marido dela. Ela contou os gols um por um, com saudade.', { t: 6 }], ['Discordar', 'Ela abriu uma pasta. Tinha gráfico.', { t: 2, d: -1 }], ['Pagar um café', 'Vocês subiram para terceiro pior.', { t: 6, g: 2 }]]],
  ['*', 'O juiz veio perguntar, depois do jogo, se apitou bem. Ele quer saber mesmo.', [['Dizer que sim', 'Ele chorou. Ninguém nunca tinha dito. Domingo ele volta, infelizmente.', { t: 3, d: 2 }], ['Mostrar os lances', 'Foram dezenove. No décimo, ele pediu para sentar.', { g: 4 }], ['Perguntar como ele está em casa', 'Conversaram até apagarem a luz. O campeonato inteiro ele errou para os dois lados, por justiça.', { t: 4, g: 3 }]]]
];
X.COLETE = [   // escolinha: quem pergunta é a família
  ['*', 'Grupo dos pais, 23h40: “Professor[|a], o meu filho jogou oito minutos. Eu cronometrei.”', [['Mandar os minutos de todo mundo', 'Uma mãe achou um erro de quarenta segundos na sua tabela. Era a favor dela.', { d: 4 }], ['Chamar o pai para apitar o treino', 'Ele apitou quinze minutos e deu cartão para o próprio filho. Não cronometra mais.', { t: 6, g: 3 }], ['Mandar um joinha', 'O joinha foi analisado até as duas da manhã.', { d: -3, t: 2 }]]],
  ['*', 'Uma criança do outro time veio perguntar por que quem perde também ganha medalha.', [['Porque sobrou', 'Ela achou justo e pediu duas.', { t: 3 }], ['Para lembrar do sábado', 'Ela pendurou a medalha no cachorro. O cachorro não deixa mais tirar.', { t: 6, g: 2 }], ['Você quer devolver?', 'Ela pensou até segunda-feira.', { t: 4 }]]],
  ['*', 'A mãe de {P} perguntou, bem baixinho, se <o filho|a filha> leva jeito.', [['Leva', 'Ela contou para a rua inteira. No sábado seguinte, vieram de ônibus fretado.', { t: 6, d: 2 }], ['Leva jeito de gente boa', 'Ela entendeu e agradeceu assim mesmo.', { t: 3, g: 3 }], ['É quem guarda os cones sem ninguém pedir', 'A mãe disse que em casa <ele|ela> não guarda nem a meia.', { t: 5, g: 4 }]]],
  ['*', 'A reunião dos pais tem um assunto só, que é o lanche. Já são nove da noite.', [['Votar em bolo', 'Passou por oito a sete. Os sete criaram outro grupo.', { t: 4, d: -2 }], ['Votar em fruta', 'Veio fruta. Jogaram bola com a fruta.', { d: 4 }], ['Cada um traz o seu', 'As crianças montaram um mercado. Uma coxinha está valendo três figurinhas.', { g: 6, t: 2 }]]],
  ['*', '{P} quer saber se pode jogar de capa.', [['Pode', 'Na semana seguinte eram nove capas. O adversário pediu para jogar de capa também.', { t: 7, g: 5 }], ['No treino, pode', '{P} não faltou a nenhum treino, nem com febre. A capa também não.', { g: 5, d: 2 }], ['Capa atrasa no impedimento', '{P} estudou a regra a semana toda e voltou com argumentos.', { g: 3, t: 3 }]]]
];

// ---------- prestigiado: [ano ruim], [ano bom] por nível; respostas: [texto, o que acontece, efeito] ----------
X.PRES = {
  p: [['O presidente te chamou. “Professor[|a], fique tranquil[o|a]. Você está prestigiad[o|a].” Disse isso em pé, com a mão na maçaneta.', '“Você está prestigiad[o|a]”, disse o presidente. Atrás dele tem um cabide com um agasalho novo. As iniciais do agasalho são de outra pessoa.', 'O presidente ligou para dizer que você está prestigiad[o|a]. No fundo da ligação, alguém pediu mais café e perguntou onde fica o campo de treino.', 'O presidente leu num papel que você está prestigiad[o|a]. Virou o papel e, por engano, leu o outro lado. Era uma lista de nomes.', 'O clube publicou que você está prestigiad[o|a]. Na foto da nota, a sua cadeira está vazia.'],
    ['O presidente quer fazer uma estátua sua. Já arranjou o pombo.', 'O presidente chorou, te abraçou e te chamou pelo nome de quem treinava o time antes.', 'O presidente quer vender {P} amanhã cedo. “No auge”, explicou. Quer a sua bênção e a chave do vestiário.', 'O presidente disse que você está prestigiad[o|a]. Desta vez estava sentado, e você também sentou.']],
  v: [['“Você está prestigiad[o|a]”, disse o presidente, que também é o dono do açougue. Falou isso afiando a faca, mas estava em horário de trabalho.', 'O presidente do time, que é o dono do açougue, disse que confia em você. Pesou bem a palavra e cobrou sem osso.', 'O dono do açougue, que preside o time, disse que você está prestigiad[o|a] e perguntou se prefere sair antes ou depois do feriado.', 'O presidente, que é o dono do açougue, pôs uma placa no balcão: “prestigiamos [o nosso técnico|a nossa técnica]”. No verso está a promoção do acém.'], ['O presidente, que é o dono do açougue, pôs o seu nome na linguiça da casa. É a apimentada.', 'O dono do açougue, que preside o time, fechou o balcão mais cedo para te ouvir explicar o esquema com almôndegas.']],
  e: [['“Os pais confiam muito em você”, disse a coordenadora do projeto. Ela estava com o abaixo-assinado na mão.', 'A coordenadora do projeto disse que está tudo ótimo, três vezes, cada vez mais devagar.', 'A coordenadora do projeto disse que você está prestigiad[o|a]. As crianças perguntaram se isso pega.'], ['A coordenadora do projeto contou que a fila de espera dobrou. Depois perguntou se você sabe consertar alambrado.', 'A coordenadora do projeto quer pôr o seu nome no campinho. A tinta que sobrou é rosa.']]
};
X.RESP = {
  m: [['Agradecer e não acreditar', ['Você agradeceu. Ele agradeceu o agradecimento. Ninguém acreditou em ninguém, e o café estava bom.', 'Você agradeceu e foi olhar os classificados.'], { g: 3 }], ['Pedir isso por escrito', ['Veio por escrito. A palavra “prestigiad[o|a]” estava entre aspas. O valor da multa, não.', 'Veio por escrito, em três vias. Uma já era a da rescisão. Você leu com calma e corrigiu o valor para cima.'], { d: -3, mu: 1 }], ['Apostar o cargo no último jogo', ['Ele aceitou antes de você terminar a frase.', 'Ele perguntou se podia ser no penúltimo.'], { bet: 1, g: 6 }], ['Perguntar quem vem depois', ['Ele disse o nome. É bom. Você também contrataria.', 'Ele jurou que não tem ninguém. O ninguém acenou da sala ao lado.'], { t: 3 }]],
  b: [['Pedir um reforço', ['Veio um. Tem trinta e oito anos e uma fisioterapeuta só para <ele|ela>.', 'Veio um reforço para o portão.', 'Vieram três. Um era para o time.'], { s: 4 }], ['Pedir aumento', ['Ele riu, você riu, e no mês seguinte caiu um pouco mais na conta. Ninguém tocou no assunto.'], { au: 1, d: -2 }], ['Pedir que ele não desça ao vestiário', ['Ele parou de descer. Agora manda bilhete pelo elevador.', 'Ele parou de descer. O vestiário sentiu falta dos bombons.'], { g: 8, d: -4 }]]
};
X.RESPL = { m: [0, 2, 3], b: [0, 2] };   // fora do clube de verdade: sem papel, sem aumento
X.RESPV = [['Pedir um jogo de coletes', ['Vieram onze coletes, um de cada cor.', 'Vieram os coletes. São do posto de gasolina e brilham no escuro. Marcaram um jogo à noite.'], { g: 6 }], ['Pedir uma bola nova', ['A bola nova veio com nota fiscal e uma lista de quem pode chutar.', 'Veio a bola. É de vôlei. Ninguém quis magoar.'], { s: 3, g: 2 }]];

// ---------- como terminou ----------
X.FIM = {
  c: { p: ['O {C} é campeão! Jogaram um balde de gelo em você. Depois jogaram o balde.', 'O {C} é campeão! O ônibus da festa quebrou na avenida, e a festa ficou na avenida.', 'O {C} é campeão! {P} chorou, {X} anotou que {P} chorou, e a tinta borrou.', 'O {C} é campeão! O presidente fez questão de levantar a taça primeiro e não aguentou o peso.', 'O {C} é campeão! Te carregaram até a rua errada e te deixaram lá, com a taça e sem o sapato.'],
    v: ['O {C} é campeão da várzea! A taça tem o nome de outro campeonato, lixado com capricho.', 'O {C} é campeão da várzea! O prêmio era uma geladeira. Voltou de ônibus, com o time em volta.', 'O {C} é campeão da várzea! O carro de som passou na sua rua nove vezes. O motorista mora lá.'],
    e: ['O {C} é campeão! São onze medalhas e dezenove crianças. Você resolveu com tampinha e fita.', 'O {C} é campeão! Metade do time já estava no escorregador quando o juiz apitou.', 'O {C} é campeão! Dormiram com a taça em rodízio. Na casa de {P}, ela sumiu e voltou lavada.'] },
  b: { p: ['O {C} terminou em {n}º. Ninguém pediu a sua cabeça, e um senhor pediu a sua receita.', 'O {C} ficou em {n}º. O gandula já repete as suas instruções, com as mãos na cintura.', 'O {C} ficou em {n}º. No aeroporto, três torcedores e um cartaz com o seu nome quase certo.', 'O {C} chegou em {n}º. {P} deu a camisa para o porteiro, e o porteiro foi trabalhar com ela.', 'O {C} terminou em {n}º. O presidente pediu para sair na foto e saiu na frente de {P}.', 'O {C} ficou em {n}º. A padaria da esquina pôs o seu nome num sanduíche. Vem com muito recheio na defesa.'],
    v: ['O {C} ficou em {n}º, e o bairro fechou a rua. Já fecham para qualquer coisa, mas desta vez teve motivo.', 'O {C} ficou em {n}º. O bar pôs a foto do time do lado do alvará e do calendário do açougue.', 'O {C} terminou em {n}º. O pastel de {P} saiu de graça até dezembro.'],
    e: ['O {C} ficou em {n}º. Na volta, cantaram a mesma música quarenta vezes. Você ainda sabe a letra.', 'O {C} ficou em {n}º. {P} pediu a sua assinatura no gesso, e o gesso nem era do futebol.', 'O {C} terminou em {n}º, e nenhuma criança soube dizer se isso era bom. Pediram pizza.'] },
  m: { p: ['O {C} ficou em {n}º. A imprensa chamou de estabilidade. A torcida usou outra palavra.', 'O {C} ficou em {n}º. O gramado novo recebeu mais elogios que o time.', 'O {C} terminou em {n}º. O capitão pediu para emoldurar assim mesmo.', 'O {C} ficou em {n}º. Ganhou do líder numa quarta e perdeu do lanterna no domingo, com o mesmo time.', 'O {C} terminou em {n}º. {X} fez a conta: foram onze jogos bons, espalhados com muito cuidado.', 'O {C} ficou em {n}º. Um torcedor pediu o dinheiro de volta e, na mesma ligação, renovou o carnê.', 'O {C} terminou em {n}º. {P} fez o gol do ano, contra.', 'O {C} ficou em {n}º. Você mudou o esquema quatro vezes e voltou para o primeiro em novembro.'],
    v: ['O {C} ficou em {n}º. Ninguém sabe quantos times eram.', 'O {C} terminou em {n}º. Dois jogos foram adiados por chuva e um por aniversário.'],
    e: ['O {C} ficou em {n}º. Você entregou uma medalha a cada um e ficou sem a sua.', 'O {C} terminou em {n}º. {P} aprendeu a amarrar a chuteira, e isso não aparece na tabela.', 'O {C} ficou em {n}º. No último jogo, os dois times pediram para continuar depois do apito.'] },
  r: { p: ['O {C} terminou em {n}º. O ônibus voltou com a luz apagada.', 'O {C} ficou em {n}º. A torcida devolveu as camisas dobradas, o que doeu mais.', 'O {C} terminou em {n}º. O mascote pediu para trabalhar sem a cabeça.', 'O {C} ficou em {n}º. Na última rodada, o locutor leu a escalação como quem lê uma conta.', 'O {C} terminou em {n}º. {X} fechou o caderno antes do apito final.'],
    v: ['O {C} ficou em {n}º. A camisa virou pano de chão no açougue, mas dos bons.', 'O {C} terminou em {n}º. O carro de som passou assim mesmo, baixinho.', 'O {C} ficou em {n}º. No último jogo foram sete, contando o seu cunhado e o juiz.'],
    e: ['O {C} ficou em {n}º. As crianças perguntaram se ano que vem tem mais. Você também.', 'O {C} terminou em {n}º. Perderam todas, e {P} achou que foi a melhor época da vida.', 'O {C} ficou em {n}º. Fizeram um gol no ano inteiro e comemoraram até dezembro.'] }
};
X.COPA = { campeao: ['A seleção é campeã do mundo, e quem estava no banco era você. {X} anotou: “não discordei”. É a única vez no caderno.', 'A seleção é campeã do mundo com você no banco. O país inteiro diz que sempre acreditou.'],
  fora: ['A seleção caiu na Copa com você no banco. O país inteiro tinha outra escalação, e cada um fez questão de te mostrar a sua.', 'A seleção caiu na Copa. No aeroporto não tinha ninguém te esperando, nem o motorista.'] };
X.DEMI = ['Você chegou para o treino e já tinha um treino.', 'Trocaram a senha da cafeteira. Foi assim que você soube que não era mais [o técnico|a técnica].', '{X} ligou perguntando se era verdade. Você não sabia do que se tratava. Aí soube.', 'A sua foto saiu da parede às nove. Às dez, no lugar, já tinha um extintor.', 'O presidente ligou para elogiar o seu trabalho, com o verbo no passado.', 'O seu crachá abriu a porta da rua e mais nenhuma.', 'Você soube no posto de gasolina. O frentista não cobrou a calibragem.'];
X.DEMIL = ['O açougueiro disse que agora quem treina é o cunhado dele. O cunhado estava do lado, de apito, com vergonha.', 'Mudaram o horário do treino e esqueceram de te contar. Esqueceram duas semanas seguidas.', 'Fizeram uma votação, e você perdeu por um voto. Era o seu, por educação.'];
X.CAIXA = ['um apito sem bolinha', 'três ímãs de geladeira, e um deles era o lateral', 'uma caneca que você achava que era sua', 'um pé de chinelo de alguém', 'o guarda-chuva de quem treinava antes de você', 'o seu retrato feito pela filha do roupeiro, sem pescoço', 'dois carregadores, nenhum do seu celular', 'a foto oficial, em que você saiu piscando', 'a pasta. Vazia, como sempre foi', 'um bilhete de “obrigado por tudo”, com a letra do massagista', 'um pão de queijo de quando as coisas iam bem', 'uma bola murcha que insistiram em te dar', 'nove canetas do clube e uma do rival', 'a lista de compras que quase foi a escalação'];

// ---------- o caderno de quem auxilia ----------
X.ANOTA = ['{X} anotou alguma coisa.', '{X} anotou, sublinhou e tampou a caneta.', '{X} escreveu uma palavra só. Parecia curta.', '{X} virou a página com força.', '{X} parou de escrever. É pior.', '{X} desenhou uma seta e riscou a seta.', '{X} olhou para o céu e anotou o céu.'];
X.NOTA = {
  c: ['Discordei da escalação, da substituição e da coletiva. Campeões.', 'Deu certo. Não contar que eu era contra.', 'Chorei. Riscar esta linha.', 'Eu teria mexido antes. Ainda bem que não me perguntam.'],
  b: ['Eu teria feito diferente. Talvez pior.', 'Bom ano. Faltou água nos treinos. Já falei.', 'Concordei duas vezes. Cuidado.', 'Funcionou por motivos que não entendi. Anotei os motivos.'],
  m: ['Nada a declarar. Quatorze páginas.', 'Empatamos até no ônibus.', 'Discordei em silêncio. Acho que ninguém ouviu.', 'Sugeri três zagueiros. Sugeri com os olhos.'],
  r: ['Eu avisei. (Não avisei.)', 'A ideia era boa. O campo é que é retangular.', 'Comprar outro caderno.', 'Doeu mais do que eu esperava. Não mostrar.'],
  S: ['Não falou nada no intervalo. Concordo.', 'Ficou em silêncio no intervalo. Foi a melhor preleção do ano.'],
  E: ['Falou da própria cabeça no intervalo. Copiei inteiro.', 'A frase do intervalo não estava combinada. Guardar.']
};

// ---------- quem ficou no banco aos 12 (0) ou entrou (1), e voltou ----------
X.VOLTA = [
  ['Quem fez o gol deles foi {M}, {a} anos. Aos {i}, você deixou {M} no banco num sábado de sol. <Ele|Ela> passou pela sua frente e disse: “hoje eu entrei”.', 'Quem fez o gol deles foi {M}, {a} anos. É <aquele|aquela> que passou um campeonato inteiro no seu banco, aos {i}, de colete. Comemorou dobrando um colete no ar, com muito cuidado.'],
  ['Quem fez o gol deles foi {M}, {a} anos. Você pôs <ele|ela> em campo aos {i}. Não comemorou: olhou para o seu banco e pôs a mão no peito, do lado errado.', 'Quem fez o gol deles foi {M}, {a} anos, que aos {i} jogava no seu time de chuteira emprestada. Veio te cumprimentar antes da própria torcida. A torcida esperou.']
];
X.VOLTATV = [
  ['Na TV, {M} fez o gol do título. Perguntaram a quem dedicava, e <ele|ela> disse: “a quem me deixou no banco aos {i}”. Procurou a câmera certa. Achou.', '{M}, que aos {i} esquentou o seu banco um ano inteiro, assinou contrato profissional. Mandou uma foto do vestiário novo. No banco, um colete dobrado.', 'Você viu {M} num outdoor, de chuteira, com quatro metros de altura. Aos {i}, cabia no seu banco de reservas e sobrava lugar.'],
  ['{M}, que você pôs em campo aos {i}, assinou contrato profissional. Na foto, está segurando a caneta igual segurava o picolé.', 'Na TV, perguntaram a {M} quem foi o primeiro técnico. <Ele|Ela> disse o seu nome inteiro e soletrou.', '{M}, <aquele|aquela> que aos {i} jogava no seu time de chuteira emprestada, te mandou uma chuteira. É o número <dele|dela> de quando tinha {i}.']
];

// ---------- a frase, muitos anos depois: [cena, * sempre · a só quem ainda trabalha · l longe daqui] ----------
X.REVE = [
  ['Num casamento, <o padrinho|a madrinha> pegou o microfone. É {P}, que jogou no seu {C} em {y}. “Eu tive [um técnico|uma técnica] que dizia uma coisa”, começou, e disse: “{w}” As pessoas anotaram no guardanapo.', '*'],
  ['<O enfermeiro|A enfermeira> que veio tirar o seu sangue parou no seu nome. É {P}, do {C} de {y}. “Eu digo isso a todo paciente, antes da agulha”, contou: “{w}” Você não sentiu a agulha.', 'a'],
  ['Na parede de uma padaria, em letra dourada: “{w}” Embaixo, o seu nome, com um erro. <O dono|A dona> saiu de trás do balcão limpando a mão no avental. É {P}, do {C} de {y}.', '*'],
  ['Você passava por um campinho e ouviu alguém gritar para vinte crianças: “{w}” Era {P}, {a} anos, de apito no pescoço. As crianças não entenderam. {P} também não tinha entendido, em {y}.', '*'],
  ['Na feira, alguém te chamou de professor[|a] e levantou a manga. No braço, em letra de mão: “{w}” É {P}, que jogou no seu {C} em {y}. “Quando está difícil, eu leio”, disse. “De cabeça para baixo, que é como eu enxergo.”', '*'],
  ['No avião, a voz da cabine avisou da turbulência e completou: “Como dizia [um velho técnico meu|uma velha técnica minha]: {w}” Era {P}, do {C} de {y}. O avião inteiro aplaudiu. A turbulência continuou.', 'a'],
  ['{P} virou técnic<o|a> e ganhou um campeonato. Na TV, pediram a maior lição que recebeu na vida. “Foi num intervalo, em {y}”, disse, e parou para respirar: “{w}” O estúdio ficou em silêncio. Você derrubou o controle.', 'l'],
  ['Tocaram a sua campainha. Era {P}, {a} anos, com um bolo e a camisa do {C} de {y}, que não fecha mais. “Eu criei três filhos com uma frase sua”, disse: “{w}”', '*']
];
X.REVES = 'Num casamento, <o padrinho|a madrinha> largou o microfone e veio até a sua mesa. É {P}, que jogou no seu {C} em {y}. Segurou a sua mão com as duas <dele|dela>. “{w}”';
X.REVES2 = ['Você estava na fila da farmácia, e <um homem|uma mulher> de {a} anos começou a chorar. É {P}, do {C} de {y}. “{w}” A fila inteira se virou para ouvir o que era.', 'Chegou uma carta de {P}, que jogou no seu {C} em {y}. Seis páginas. No fim, sublinhado: “{w}” Não dizia o quê.'];
X.INICIO = { c: 'No primeiro treino, você mostrou como se bate uma falta. {P} tentou, errou e perguntou por que você não ensina do jeito que fazia. Em casa, você viu o vídeo. Era mesmo de outro jeito.', e: 'No primeiro treino vieram onze crianças e nove opiniões. A décima era a de {X}, que anotou.¦No primeiro treino você pediu uma fila. Fizeram três, e uma delas era para beber água. {X} contou as crianças e chegou a dois números diferentes.¦No primeiro treino, metade do time estava de meia de cor trocada e a outra metade queria ser goleiro. {X} abriu um caderno e escreveu a data, com capricho.', v: 'No primeiro treino, metade veio de chuteira e metade veio do trabalho. {X} apareceu com um caderno e disse que auxilia. Ninguém tinha chamado.¦O primeiro treino começou com quarenta minutos de atraso e um cachorro na lateral. {X} já tinha anotado o nome do cachorro.¦No primeiro treino, o mais velho do time perguntou a sua idade e riu. {X} anotou quem riu.', p: 'No primeiro treino, {X} se apresentou: auxilia quem estiver no cargo, há quatro técnicos. Mostrou o caderno. Você tem uma página em branco e um asterisco.' };
X.CHEGA = ['O {C} ligou primeiro para outras três pessoas. Você atendeu.', 'Você assumiu o {C}. {X} já estava lá, com o mesmo caderno.', 'Você assumiu o {C}. O agasalho que te deram ainda tinha as iniciais do anterior.', 'No {C}, te apresentaram ao elenco, ao gramado e ao departamento jurídico, nessa ordem.'];

// ---------- nomes ----------
X.VARZEA = ['Unidos do Fim da Linha', 'Só Canela', 'Boteco Atlético', 'Estrela da Caixa d’Água', 'Arranca-Toco', 'Poeirão', 'Barranco', 'Carreto Futebol', 'Perna de Pau', 'Amigos do Seu Zeca', 'Canarinho do Morro', 'Deixa Que Eu Chuto', 'Sem Compromisso', 'Domingueira', 'Última Rodada'];
X.CAMPO = ['do Campinho', 'do Bairro Novo', 'da Vila Esperança', 'do Morro do Sabão', 'da Beira-Linha', 'do Jardim das Bicas', 'do Largo da Feira', 'do Conjunto Dois', 'da Ladeira'];
X.FORA = { v: ['Turno da Noite', 'Padaria Central', 'Veteranos da Ponte', 'Sem Compromisso', 'Última Rodada'], e: ['da Estação', 'do Parque', 'da Ponte', 'da Escola Dois', 'do Canal'] };   // longe do Brasil
X.APEL = ['Maçaneta', 'Dobradiça', 'Meia-Noite', 'Pastel', 'Caçamba', 'Bigorna', 'Tomada', 'Domingo', 'Parafuso', 'Cebola', 'Varal', 'Goteira', 'Rodapé', 'Farofa', 'Catraca', 'Vírgula', 'Gengibre', 'Estopa', 'Ventania', 'Barbante', 'Cumbuca', 'Lombada'];
// quem só aperta +1 ano: uma linha
X.AUTO = {
  v: ['O {C} ficou em {n}º na várzea. Você perdeu a voz em junho e ela não fez falta.', 'O {C} terminou em {n}º. Faltaram coletes, e um lado jogou sem camisa o ano inteiro.', 'O {C} terminou em {n}º na várzea, e o churrasco terminou em primeiro.', 'O {C} ficou em {n}º. O dono da bola se mudou no meio do campeonato.'],
  e: ['O {C} ficou em {n}º. Duas crianças cresceram tanto que você pediu documento.', 'O {C} terminou em {n}º. Na festa do fim do ano, os pais jogaram e perderam feio.', 'O {C} terminou em {n}º. Uma bola caiu no quintal da vizinha e voltou com um recado.', 'O {C} ficou em {n}º. O cachorro do campinho aprendeu a cobrar lateral.'],
  p: ['O {C} terminou em {n}º. Você repetiu o mesmo agasalho o campeonato todo. No fim, ele já ficava em pé sozinho.', 'O {C} ficou em {n}º. O carro do clube te deixou em casa com a chave do vestiário no bolso.', 'O {C} ficou em {n}º. A torcida aprendeu a dizer o seu sobrenome.', 'O {C} terminou em {n}º. Na coletiva, você respondeu nove vezes “trabalho”, e uma vez era a pergunta.', 'O {C} ficou em {n}º. O roupeiro acertou o placar de seis jogos e agora quer opinar.', 'O {C} terminou em {n}º. Você sonhou com escanteio até março.']
};
})();
