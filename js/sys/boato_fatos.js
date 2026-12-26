/* BoboLife — O que contaram de você (prefixo bt_): os fatos. CARREGAR DEPOIS de boato_txt.js e ANTES de boato.js. Só dados, sem estado.
   Cada ficha: [id, o que procurar em G.moments, o fato ("você …" / "Fulana …"), [escadas], idade mínima do fato, G => pode]
   Escada = dois degraus: [mania de quem mexe, como o miolo fica («…» = o que mudou), por quê (sem isso, vale um motivo da mania)].
   $1 $2: o que a busca pegou. O segundo degrau já parte do primeiro. {dA} num miolo é quem está contando. */
'use strict';
(function () {
const B = window.B, X = B && B.sys && B.sys.boatoTxt; if (!X) return;
X.F = [
  ['votou', /^Votou pela primeira vez/, 'votou pela primeira vez', [
    [['ouv', '«foi votad{o|a}» pela primeira vez', 'Passou um caminhão bem na hora do verbo.'], ['num', 'foi votad{o|a} pela primeira vez «e está no segundo turno»', '{A} já tinha até decorado o número.']],
    [['num', 'votou «dezoito vezes»', 'Dezoito era a idade. {A} pegou o número mais perto.'], ['seg', 'votou dezoito vezes «e não diz em quem»', '{A} respeita o voto secreto. Os dezoito.']]]],
  ['titulo', /^Tirou o título de eleitor/, 'tirou o título de eleitor', [[['fut', 'tirou o título «do time adversário»', '{A} só conhece um tipo de título.'], ['fut', 'tirou o título do time adversário «com um gol de mão»', '{A} não esquece quem apitou.']]]],
  ['medio', /^Formou-se no Ensino Médio/, 'se formou no Ensino Médio', [
    [['ouv', '«deu aula» na formatura do Ensino Médio', '{A} chegou na hora do discurso e deduziu o resto.'], ['num', 'deu aula na formatura do Ensino Médio «e reprovou quatro»', '{A} achou que quatro era pouco, mas parou aí.']],
    [['nov', '«fugiu» da formatura do Ensino Médio', 'Na versão {dA}, ninguém fica até o fim de uma festa.'], ['com', 'fugiu da formatura do Ensino Médio «com a mesa dos doces»', 'Foi {A} quem fez os doces, e a mesa continua sumida.']]]],
  ['turma', /^Nasceu a turma “(.+?)”/, 'entrou para uma turma chamada “$1”', [
    [['ouv', '«fundou um país» chamado “$1”', '{A} ouviu o nome e achou que pedia uma bandeira.'], ['din', 'fundou um país chamado “$1” «e já cobra pedágio»', '{A} foi até lá conferir e pagou.']],
    [['mus', '«montou a banda» “$1”', 'Com esse nome, {A} nem pensou em outra coisa.'], ['num', 'montou a banda “$1” «e está no terceiro disco»', '{A} jura que tem os dois primeiros.']]], 10],
  ['time', /^Viu ([oa]s? .+?) (?:ser )?campe(?:ão|ã|ões|ãs)\b/, 'viu $1 levar o campeonato', [
    [['fut', '«jogou a final» pel$1', '{A} conta futebol na primeira pessoa e empresta a camisa para os outros.'], ['num', 'jogou a final pel$1 «e fez três gols»', 'A final foi um a zero. {A} achou pouco.']],
    [['com', '«tomou café» com $1 inteir$g', '{A} contou as xícaras.'], ['din', 'tomou café com $1 inteir$g «e pagou a conta»', '{A} quer saber de onde sai esse dinheiro.']]], 6],
  ['festa', /^Festa surpresa de (\d+) anos/, 'ganhou uma festa surpresa', [
    [['ouv', '«não foi» na própria festa surpresa', '{A} não viu você na foto. Quem segurou a câmera foi você.'], ['com', 'não foi na própria festa surpresa «e mandou buscar o bolo»', '{A} fez o bolo e não se conforma.']],
    [['num', 'ganhou «três» festas surpresa no mesmo dia', '{A} contou uma por balão.'], ['hor', 'ganhou três festas surpresa no mesmo dia «e dormiu na segunda»', '{A} viu você voltar para casa às nove, de sapato na mão.']]], 12],
  ['aposen', /^Aposentou-se/, 'se aposentou', [
    [['num', 'se aposentou «três vezes»', 'Uma para cada crachá que {A} lembrava.'], ['ouv', 'se aposentou três vezes «e foi demitid{o|a} da terceira»', '{A} misturou com a história do cunhado.']],
    [['din', '«aposentou o chefe»', '{A} também tem um chefe, e sonha alto.'], ['nov', 'aposentou o chefe «e ficou com a cadeira dele»', '{A} achou que a cadeira merecia um destino.']]]],
  ['vest', /^Passou no vestibular/, 'passou no vestibular', [
    [['org', 'passou «em primeiro lugar» no vestibular', 'A lista era em ordem alfabética. {A} não reparou.'], ['num', 'passou «em primeiro, segundo e terceiro lugar» no vestibular', '{A} achou desperdício dividir o pódio.']],
    [['ouv', '«escreveu a prova» do vestibular', '{A} viu você com uma caneta na mão e tirou conclusões.'], ['fut', 'escreveu a prova do vestibular «e perdeu para ela»', '{A} não aceita empate.']]]],
  ['formou', /^(?:Formou-se|Se formou) em ([^(]+?)(?: aos .*| \(.*)?$/, 'se formou em $1', [
    [['ouv', '«fechou uma faculdade» de $1', '“Fechou a faculdade”, disseram. {A} pensou em cadeado.'], ['din', 'fechou uma faculdade de $1 «e abriu um estacionamento no lugar»', '{A} já perguntou o preço da hora.']]]],
  ['emprego', /^Contratad[oa] como ([^(]+?)(?: \(.*)?$/, 'arranjou trabalho de $1', [
    [['num', '«virou chefe» no primeiro dia de trabalho', '{A} não tem paciência para carreira.'], ['din', 'virou chefe no primeiro dia de trabalho «e comprou a firma no segundo»', '{A} precisava de um final até o almoço.']],
    [['ouv', '«recusou» um trabalho de $1', '{A} ouviu “aceitou” e não acreditou.'], ['org', 'recusou um trabalho de $1 «porque vai ser presidente»', '{A} já mandou passar a faixa.']]], 16, G => !(G.career && G.career.pol && G.career.pol.office)],
  ['promo', /^Promovid[oa] a ([^(]+?)(?: \(.*)?$/, 'foi promovid{o|a}', [
    [['num', 'foi promovid{o|a} «duas vezes na mesma reunião»', '{A} foi ao banheiro, voltou e contou de novo.'], ['fut', 'foi promovid{o|a} duas vezes na mesma reunião «e saiu carregad{o|a} pela torcida»', 'Para {A}, reunião boa termina em volta olímpica.']],
    [['ouv', 'foi promovid{o|a} «a mascote»', '{A} pegou a frase pela metade e preencheu com carinho.'], ['bic', 'foi promovid{o|a} a mascote «e ganhou um uniforme de capivara»', '{A} viu alguém de capivara e quis que fosse você.']]]],
  ['casa', /^Comprou (?:a casa própria|um imóvel|na planta)/, 'comprou um lugar para morar', [
    [['num', 'comprou «três casas»', '{A} viu três caminhões de mudança. Um era o do gás.'], ['med', 'comprou «a rua, do poste até a curva»', '{A} já marcou com giz onde começa a sua parte.']],
    [['ouv', '«vendeu» a casa onde mora', '{A} viu uma placa. A placa era da ótica.'], ['nov', 'vendeu a casa onde mora «e vive escondid{o|a} dentro dela»', '{A} viu luz acesa e não achou outra explicação.']]]],
  ['casou', /^Casou-se com ([^ (,]+)/, 'se casou com $1', [
    [['hor', 'se casou com $1 «às quatro da manhã»', '{A} foi varrer a calçada e achou arroz.'], ['num', 'se casou com $1 às quatro da manhã, «três vezes seguidas»', '{A} contou um casamento por foto.']],
    [['nov', '«fugiu» para se casar com $1', 'Casamento com convite, para {A}, não conta.'], ['moto', 'fugiu para se casar com $1 «na garupa de um entregador»', '{A} achou que fugir de ônibus tirava o clima.']]]],
  ['noivo', /^Ficou noiv[oa] de ([^ (,]+)/, 'ficou noiv{o|a} de $1', [[['num', 'ficou noiv{o|a} de $1 «pela quinta vez»', 'Foi um pedido só. {A} ouviu de cinco pessoas.'], ['din', 'ficou noiv{o|a} de $1 pela quinta vez «e vai ganhar a sexta de graça»', '{A} perguntou se o cartãozinho carimba.']]], 18],
  ['namoro', /^Começou a namorar ([A-ZÀ-Ú][^ (,]+)$/, 'começou a namorar $1', [[['rom', '«se casou» com $1', '{A} não acompanha a parte do meio das coisas.'], ['num', '«já fez bodas de prata» com $1', 'Eram vinte e cinco dias. {A} não reparou na unidade.']]], 18],
  ['filho', /^(?:Nasceu|Adotou|Chegou) (o filho|a filha) ([^ (,]+)/, 'ganhou $u, $2', [
    [['num', 'ganhou «trigêmeos»', '{A} viu três mamadeiras na pia. É uma criança só e muito cansaço.'], ['nov', 'ganhou trigêmeos «e só reconhece dois»', '{A} prefere quando sobra uma dúvida.']],
    [['org', 'ganhou $u «que já nasceu falando»', '{A} garante que ouviu um “bom dia”.'], ['ouv', 'ganhou $u que já nasceu falando «inglês»', 'O bebê espirrou. {A} traduziu.']]], 18],
  ['neto', /^(?:Nasceu|Chegou) (o neto|a neta) ([^ (,]+)/, 'ganhou $u, $2', [
    [['num', 'ganhou «onze netos de uma vez»', '{A} passou na porta na hora da festa.'], ['fut', 'ganhou onze netos de uma vez «e já tem técnico»', 'Com onze, {A} não pensou em outra coisa.']]]],
  ['bicho', /^Adotou (?:[^ ,]+), (um|uma) ([^,(]+)$/, 'adotou $1 $2', [[['ouv', '«foi adotad{o|a}» por $1 $2', '{A} viu quem é que puxava a coleira.'], ['bic', 'foi adotad{o|a} por $1 $2 «e dorme na casinha»', '{A} achou justo.']]]],
  ['medalha', /^Medalha de (\w+) (n[ao]s? .*Olimp.+)/, 'ganhou uma medalha de $1 $2', [
    [['ouv', '«nadou» $2', 'Com medalha no meio, {A} imaginou logo a piscina.'], ['num', 'nadou $2 «e chegou antes da água»', '{A} não tinha onde pôr mais nenhum recorde.']]], 7],
  ['aluno', /^(?:Alun[oa] destaque|Boletim só com nota)/, 'foi destaque na escola', [[['org', '«corrigiu» a professora', '{A} já corrigiu a mesma professora, no pensamento.'], ['num', 'corrigiu a professora «e deu as aulas até sexta»', '{A} achou que um dia só não provava nada.']]], 7],
  ['habil', /^Tirou a carteira de motorista/, 'tirou a carteira de motorista', [[['ouv', '«perdeu» a carteira', '{A} pegou só a palavra carteira.'], ['din', 'perdeu a carteira «com o carro dentro»', '{A} procurou os dois na sarjeta a semana inteira.']]]],
  ['paraq', /^(?:Saltou|Pulou) de paraquedas/, 'saltou de paraquedas', [
    [['ouv', 'saltou «sem» paraquedas', '{A} tinha visto a mochila no chão. Era outra mochila.'], ['nov', 'saltou sem paraquedas «e voltou para buscar»', '{A} não quis deixar você lá em cima sem nada para fazer.']]]],
  ['livro', /^Lançou (?:o livro|um livro|o e-book)/, 'lançou um livro', [
    [['ouv', 'lançou um livro «pela janela»', '“Lançou um livro.” {A} só quis saber de que andar.'], ['fut', 'lançou um livro pela janela «e acertou o ângulo»', '{A} viu a trajetória. Foi bonita.']],
    [['rom', 'lançou um livro «sobre a rua»', '{A} se reconheceu na personagem bonita.'], ['seg', 'lançou um livro sobre a rua «com os nomes trocados, menos um»', '{A} sabe qual.']]]],
  ['disco', /^Lançou (?:o primeiro álbum|o álbum)/, 'lançou um disco', [[['ouv', 'lançou um disco «voador»', '{A} estava no quintal e olhou para cima.'], ['lug', 'lançou um disco voador «do telhado da escola»', '{A} apontou o telhado com o dedo e com a certeza.']]]],
  ['viral', /^Viralizou /, 'viralizou na internet', [[['ouv', '«derrubou» a internet', 'A internet {dA} caiu na mesma hora. {A} só juntou as coisas.'], ['moto', 'derrubou a internet «passando por cima do cabo»', '{A} viu o cabo no chão. É um varal.']]]],
  ['mei', /virou MEI|^Abriu o MEI/, 'virou MEI', [[['ouv', 'virou «{rei|rainha}»', '“Virou MEI.” {A} estava com a torneira aberta.'], ['com', 'virou {rei|rainha} «e foi coroad{o|a} na padaria»', '{A} emprestou a coroa. É uma forma de pudim.']]]],
  ['mesario', /^Foi mesári[oa]/, 'trabalhou de mesári{o|a}', [[['ouv', '«ganhou» a eleição', '{A} viu você sair da escola às cinco, com uma pasta e cara de vitória.'], ['num', 'ganhou a eleição «com mais votos do que gente»', '{A} somou os votos com os santinhos do chão.']]]],
  ['eleito', /^(?:Reeleit|Eleit)[oa] (?!rei|rainha)([^(“]+?)(?: \(.*| com .*)?$/, 'ganhou uma eleição', [[['num', 'ganhou uma eleição «por um voto»', '{A} acha que diferença grande não tem graça.'], ['bic', 'ganhou uma eleição por um voto, «o de um papagaio»', '{A} ouviu o papagaio dizer o número.']]], 10],
  ['viagem', /^Viajou ((?:para|pr[ao]s?) [^(]+?)(?: \(.*| com .*| levando .*)?$/, 'viajou $1', [
    [['ouv', '«se mudou» $1', '{A} viu uma mala grande e se despediu por conta própria.'], ['nov', 'se mudou $1 «e mandou uma pessoa igual no lugar»', '{A} te viu no dia seguinte e precisou explicar.']],
    [['lug', 'viajou $1 «a pé»', '{A} calculou a corrida e achou que você não pagaria.'], ['com', 'viajou $1 a pé «atrás de um sanduíche»', '{A} conhece o sanduíche. Vale a viagem.']]], 16],
  ['mudou', /^Mudou-se (?:para|pra) ([^(]+)$/, 'se mudou para $1', [[['med', 'se mudou para $1 «com a casa junto»', '{A} viu o caminhão e achou grande demais para móveis.'], ['moto', 'se mudou para $1 com a casa junto, «na carroceria de uma moto»', '{A} não quis tirar a moto só porque não cabia.']]], 18],
  ['saiu', /^Saiu da casa dos pais/, 'saiu da casa dos pais', [[['med', 'saiu da casa dos pais «e foi morar no portão»', '{A} te viu ali com uma caixa, esperando a carona.'], ['com', 'saiu da casa dos pais, foi morar no portão «e recebe marmita pela grade»', '{A} passou e deixou uma coxinha.']]]],
  ['lata', /^Enterrou uma (?:lata|cápsula)/, 'enterrou uma lata com a turma', [[['din', 'enterrou «um tesouro»', '{A} reparou que a turma olhou para os dois lados antes.'], ['seg', 'enterrou um tesouro «e vende o mapa»', '{A} comprou dois. São diferentes.']]], 7],
  ['abriu', /^Abriu a cápsula do tempo/, 'desenterrou uma lata antiga', [[['com', 'desenterrou uma lata «de pêssego»', 'Para {A}, lata é de comer até prova em contrário.'], ['num', 'desenterrou uma lata de pêssego «e comeu com trinta anos de atraso»', '{A} perguntou se ainda estava boa. Estava.']]]],
  ['praca', /^Ganhou uma turma no banco da praça/, 'fez amizade no banco da praça', [[['din', '«abriu um banco» na praça', '{A} já quis saber dos juros.'], ['num', 'abriu um banco na praça «com seis agências»', '{A} contou os outros bancos. São de cimento.']]]],
  ['bbb', /^(?:Participou do BBB|Finalista do Bobo Brother|Venceu o Bobo Brother)/, 'participou do Bobo Brother Brasil', [[['ouv', '«morou dentro da televisão»', '{A} viu você lá dentro, escovando os dentes.'], ['din', 'morou dentro da televisão «e não pagou aluguel»', '{A} quer saber como faz.']]]],
  ['espaco', /^(?:Foi ao espaço|Pisou n|Morou na Estação)/, 'foi ao espaço', [[['ouv', 'foi ao «terraço»', '{A} achou que espaço era exagero de quem contou.'], ['med', 'foi ao terraço «e ficou com medo da altura»', '{A} mediu o terraço. São quatro metros.']]]],
  ['show', /^(?:Show |Primeira turnê|Fez o show|Tocou no Bobo in Rio)/, 'fez um show', [[['med', 'fez um show «no quintal {dA}»', '{A} mediu o quintal e achou que cabia.'], ['din', 'fez um show num quintal «e não deixou gorjeta»', '{A} ficou esperando ao lado do pandeiro.']]]],
  ['palavra', /^Salvou uma palavra no dicionário/, 'salvou uma palavra do dicionário', [[['ouv', 'salvou uma «pessoa» do dicionário', '{A} não ia perder tempo contando de palavra.'], ['nov', 'salvou uma pessoa do dicionário «e recebe carta dela todo mês»', 'Pessoa salva escreve. {A} faria o mesmo.']]]],
  ['jornal', /^Corrigiu à caneta o jornal/, 'corrigiu o jornal à caneta', [[['num', 'corrigiu «todos os jornais da banca»', '{A} foi comprar um e já veio corrigido.'], ['nov', 'corrigiu todos os jornais da banca «e mudou o final da novela»', '{A} gostou mais assim.']]]],
  ['fila', /^Entrou numa fila que não dava em nada/, 'entrou numa fila que não dava em nada', [[['num', 'entrou numa fila «e está nela desde março»', '{A} guardou o seu lugar uma tarde.'], ['ven', 'entrou numa fila, está nela desde março «e vende lugar»', '{A} comprou o décimo quarto.']]]],
  ['cimento', /^Deixou a mão no cimento/, 'deixou a mão marcada no cimento da calçada', [[['nov', '«ficou pres{o|a}» no cimento da calçada', '{A} viu a mão. O resto foi por conta própria.'], ['com', 'ficou pres{o|a} no cimento da calçada «e almoçou ali mesmo»', '{A} levou o prato.']]], 6],
  ['acesso', /^Comemorou o acesso d([oa]s? .+)/, 'comemorou o acesso d$1', [[['num', 'comemorou o acesso d$1 «por nove dias seguidos»', '{A} contou pelos rojões. Era obra.'], ['hor', 'comemorou o acesso d$1 por nove dias seguidos «e acordou na sede do outro time»', '{A} viu você sair e não viu você voltar.']]], 6],
  ['cigana', /^Ouviu as previsões/, 'ouviu as previsões do futuro na quermesse', [[['ouv', '«deu» as previsões do futuro na quermesse', '{A} só viu a mesa por trás.'], ['din', 'deu as previsões do futuro na quermesse «e acertou o preço do tomate»', '{A} fez estoque.']]]],
  ['botao', /^Achou o botão de \+1 ano/, 'achou um botão no chão', [[['cri', 'achou um botão «que não pode apertar»', 'Uma criança perguntou para que servia. {A} achou melhor proibir.'], ['seg', 'achou um botão que não pode apertar «e apertou»', '{A} sentiu uma coisa na hora.']]]]
];
// fato sem ficha ("consertou a cadeira"): [verbo trocado, por quê, quem conclui, a conclusão, por quê]
X.VERBO = [
  ['inventou', '{A} achou que alguém tinha de ter sido o primeiro.', 'din', 'e recebe por isso', '{A} já deve dois meses.'],
  ['patenteou', '{A} avisa que, agora, para fazer igual tem que pedir.', 'num', 'e já cobrou de três vizinhos', '{A} é um dos três. Pagou.'],
  ['processou', '{A} viu você com um envelope na mão.', 'fut', 'e ganhou por dois a zero', '{A} não sabe como funciona um tribunal, mas sabe torcer.'],
  ['leiloou', '{A} deu um lance.', 'nov', 'e arrematou de volta, no último segundo', '{A} prendeu a respiração contando.'],
  ['adotou', '{A} viu o jeito como você olhava.', 'nov', 'e deu o próprio sobrenome', '{A} ficou com os olhos molhados nessa parte.'],
  ['desafiou', '{A} achou que faltava um duelo.', 'fut', 'e pediu melhor de três', '{A} guardou lugar na calçada.'],
  ['hipnotizou', '{A} garante que foi sem querer.', 'seg', 'e não lembra a palavra que desfaz', '{A} lembra, mas não vai dizer.'],
  ['alugou', '{A} quer alugar também, só por um fim de semana.', 'com', 'para um casamento com quatrocentos salgados', '{A} fez os salgados. Foram quinhentos.'],
  ['consertou', '{A} nem sabia que tinha defeito.', 'moto', 'e com a peça que sobrou fez uma moto', '{A} viu a peça. Dava.'],
  ['escondeu', '{A} passou lá e não viu nada. Tirou a conclusão.', 'hor', 'e só vai buscar de madrugada', '{A} está esperando, com uma garrafa de café.'],
  ['batizou', '{A} achou que merecia um nome.', 'bic', 'com o nome de um cavalo', '{A} conheceu o cavalo. Era bom.'],
  ['treinou', '{A} ouviu você falando sozinh{o|a} e achou que era aula.', 'bic', 'e agora atende pelo assobio', '{A} assobiou, e jura que alguma coisa se mexeu.']
];
// diário e momentos sem ficha: a frase serve como está, se for uma coisa simples que você fez. Nada de doença, corpo, crime, luto ou briga de casal
X.NAO = /falec|morr|mort|enterr|velór|luto|aborto|bebê|grávid|gravid|hospital|cirurg|intern|médic|dor(es)?\b|doen|gripe|febre|virose|câncer|remédio|diagn|sangu|osso|peso|quilo|gord|magr|dent|cabelo|careca|ruga|beij|sex|tra(iu|ição|ír)|amante|preso|presa|prisão|cadeia|crime|roub|furt|assalt|polícia|droga|bêbad|beb(eu|ed)|cerveja|ressaca|chor|brig|separ|divórc|termin|saudade|despe(diu|dida)|homenag|demit|despej|dívid|faliu|perdeu o|perdeu a|suic|arma|deus|reza|igreja|herd|testament|R\$|\d{4}|Tornou-se|Sonho|sonh|^Fez \d|Realizou|^Concluiu o desafio|^Nasceu|BoboTube|seguidores|patrimôn|bolsa de|\b(rim|rins|pele|p[ée]s?|dedos?|mãos?|braços?|pernas?|nariz|cabeça|costas?|costelas?|joelhos?|olhos?|boca|barriga|unhas?|orelhas?|pescoço|ombros?|coluna|pulso|tornozelo|coração|pulm|sutiã|cueca|calcinha|cama)\b|expel|pedra|exame|consult|clínic|espera|vacina|gesso|muleta|atestado|laudo|terap|psic|parto|fralda|remed|golpe|fraud|suborn|propina|contraband|falsific|multa|delegac|juiz|advogad|aposta|caixão|cemit|cinzas|urna|funer|sobreviv|acident|bat(eu|ida)|incênd/i;
// e só com um verbo destes: coisa simples, que se conta na calçada
X.SIM = /^(comprou|vendeu|montou|consertou|pintou|plantou|colheu|regou|escolheu|inventou|achou|encontrou|guardou|levou|trouxe|abriu|construiu|desenhou|escreveu|quebrou|ganhou|jogou|batizou|ensaiou|cozinhou|assou|fritou|lavou|costurou|bordou|tricotou|soltou|empinou|organizou|colecionou|trocou|devolveu|emprestou|ensinou|decorou|elogiou|dançou|cantou|tocou|filmou|fotografou|gravou|descobriu|parou|provou|pescou|carregou|salvou|venceu|completou|terminou|atravessou|aprendeu|fez|deu) /i;
})();
