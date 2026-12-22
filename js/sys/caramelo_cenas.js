/* BoboLife — Vida de caramelo: as cenas com escolha (motor em caramelo.js; regras de voz e marcas de texto em caramelo_textos.js)

   E(id, regra, ícone, título, texto, escolhas)
   regra: a [idade mín, máx] · at caminhos ('B' = os do bairro, '*' = todos; padrão: todos menos o caminhão) · sea estações (0 verão … 3 primavera)
          ka [idade da criança] · w peso · se condição · must (vale antes de todas) · fi 1 = só por agendamento
   escolha: [rótulo, efeito, resultado, 'ícone|marco'] ou [rótulo, [[peso, efeito, resultado, marco], ...]]; o último item pode ser { se, fx }
   efeito: b barriga · c coração · f fama · l estações de vida · k d g a p v laço com criança, dono, gato, amor, poodle, vizinho
           w:PALAVRA · >caminho · +marca · !enfeite · @cena:estações · G1/A1/P1/K1 = passo da história do gato, amor, poodle, criança */
'use strict';
(function () {
const B = window.B, VB = B && B.sys && B.sys.caramelo;
if (!VB) return;
const E = (id, r, i, t, x, c) => VB.E.push(Object.assign({ id, i, t, x, c }, r));

// ======================================================================
// COMEÇO
// ======================================================================
E('nome1', { must: c => c.s >= 1 && !c.nm.length, fi: 1 }, '🗣️', 'Uma palavra só para mim', 'As pessoas fizeram uma roda e ficaram testando palavras, para ver em qual delas eu olhava. Eu olhava em todas. Ninguém tinha me dito que era prova.', c => VB.opcNome(c));

E('sapato', { a: [0, 1.2], w: 3 }, '👞', 'O bicho de couro', 'Encontrei um bicho de couro dormindo no chão. Não respirava. Tinha uma cordinha por cima e cheiro de pé por dentro.', [
  ['Soltar a cordinha', 'c4 w:FEIO', 'Soltei a cordinha inteira. Levou a manhã. Uma pessoa disse «FEI{O}» com a voz comprida, e eu ganhei mais um nome.'],
  ['Dormir dentro', 'c6 f2', 'Dormi com a cabeça lá no fundo. Quando acordei, três pessoas estavam agachadas em volta, falando fino.'],
  ['Levar para tomar ar', 'c5 w:QUEMFEZ', 'Levei o bicho para passear e voltei sem ele. Fizeram muitas perguntas. Olhei para a parede até acabarem.']
]);
E('noite', { a: [0, 0.8], w: 3, at: '*' }, '🌑', 'A primeira noite', 'Apagaram tudo: as luzes, os barulhos, as pessoas. Só eu continuei ligad{o}.', [
  ['Chorar', 'c8 d4', 'Chorei comprido. Veio um pé de meia, depois um pano, depois uma mão. Dormi segurando a mão com os dentes, de leve.'],
  ['Andar até bater em alguém', 'c7 d6', 'Andei no escuro até bater num pé. Era um pé bom. Deitei em cima e ele não se mexeu até de manhã.'],
  ['Ficar cheirando', 'c5 l1', 'Fiquei cheirando o escuro. Estava tudo ali, no mesmo lugar de antes. Só tinham parado de aparecer.']
]);
E('vacina', { a: [0.3, 2], w: 6, at: '*' }, '💉', 'O jaleco', 'Uma moça de jaleco pegou a minha cabeça com as duas mãos e disse que eu era {lindo|linda}. Depois ficou com uma mão só. A outra foi para trás das costas dela.', [
  ['Comer o biscoito da mão que ficou', 'l3 b3 w:VACINA +vac', 'Comi. Uma abelha me picou na nuca. Virei e não tinha abelha, tinha outro biscoito. Disseram que ela volta todo ano. Por mim, combinado.'],
  ['Fingir que morri', 'l3 f2 w:VACINA +vac', 'Caí de lado com a língua para fora. Ela esperou. Abri um olho para ver se tinha dado certo. Ela estava olhando para esse olho.'],
  ['Latir para a mão escondida', 'l3 c2 w:VACINA +vac', 'Avisei todo mundo sobre a mão escondida. Riram e me seguraram em três. Depois cada um me deu um pedaço de pão. Culpa tem gosto de pão.']
]);
E('cone', { a: [0.7, 3.5], w: 5, at: '*' }, '📢', 'O abajur', 'Passei uma tarde dormindo numa casa que cheira a álcool e a gato. Acordei com um abajur em volta da cabeça e {umas coisas a menos|uma costura na barriga}. Disseram que assim eu vivo mais e brigo menos. Com a primeira parte eu concordo.', [
  ['Usar como antena', 'l4 f2 +cast !cone', 'Com o abajur eu ouvia até a geladeira do vizinho pensar. Quando tiraram, o mundo ficou baixo.'],
  ['Medir as portas', 'l4 c2 +cast !cone', 'Medi a largura de todas as portas com o abajur. Nenhuma passou. Dez dias depois ele sumiu e as portas voltaram ao tamanho certo.'],
  ['Deitar no colo de alguém', 'l4 c8 d6 +cast !cone', 'Deitei no colo {doD} e o abajur cobriu tudo. Lá dentro era pequeno e só se ouvia respirar.']
]);
E('trovao', { a: [0, 4], w: 2, sea: [0, 1], at: '*' }, '⛈️', 'O céu caiu', 'O céu fez um barulho que não cabia nele. Tudo tremeu, inclusive eu.', [
  ['Latir para cima', 'c3 f2', 'Lati para o céu até cansar. Ele ainda resmungou um pouco, mais longe. Foi embora.'],
  ['Procurar {oD}', 'c6 d8 w:CHUVA', 'Entrei embaixo do braço {doD}. «Calma, é só CHUVA», {eleD} disse. No barulho seguinte, o braço tremeu também.'],
  ['Cavar um buraco no piso', 'c4', 'Cavei o piso até de madrugada. Não abriu, mas ficou limpo. Fiquei com a cabeça no canto da parede, onde o céu não alcança.']
]);
E('enterro', { a: [0.5, 3], w: 6, at: '*', se: c => !c.en }, '🕳️', 'Uma coisa minha', 'Achei umas coisas que ninguém estava usando naquele minuto. Uma delas vai ser minha. Preciso pôr num lugar que só eu saiba.', c => VB.opcEnterro(c));

// ======================================================================
// BANHO (a palavra e as tentativas de esconder a palavra)
// ======================================================================
E('banho1', { a: [0.3, 2.5], w: 4, at: '*' }, '🛁', 'A palavra', '{OD} falou uma palavra nova, com a voz boa demais: «vem cá, {N}, vamos tomar um !BANHO». Tinha uma bacia, uma mangueira e três pessoas perto da saída.', [
  ['Entrar com calma', 'c3 d4 w:BANHO +banho', 'Entrei. Saí com metade do tamanho e cheiro de flor. Levei dois dias rolando no chão para voltar a ser eu.'],
  ['Esperar a espuma e correr', 'c5 f4 w:BANHO +banho', 'Esperei a espuma e corri. Dei três voltas no quarteirão. O quarteirão também tomou banho.', '🛁|Corri ensaboad{o} por três quarteirões'],
  ['Morder a água', 'c6 w:BANHO +banho', 'Mordi a água. Ela não acaba e não tem osso. No fim, ficou todo mundo igual a mim.']
]);
E('banho2', { a: [1.5, 8], w: 3, at: '*', se: c => c.fl.banho }, '🔤', 'Soletrando', '{OD} mudou de tática. Agora fala as letras separadas, olhando para outro lado: “acho que hoje é dia de B, A, N, H, O”. Decorei a ordem.', [
  ['Sumir no N', 'c4 +banho2', 'No N eu já estava embaixo de um carro. {OD} terminou de soletrar para ninguém.'],
  ['Esperar até o O, para ter certeza', 'c2 d3 +banho2', 'Esperei o O. Foi o meu erro. Da próxima vez saio no A e, se for ABACAXI, eu volto.'],
  ['Entrar na bacia por conta própria', 'c5 d7 +banho2', 'Entrei na bacia antes do H e sentei. {OD} ficou sem saber o que fazer com as mãos.']
]);

// ======================================================================
// A CRIANÇA
// ======================================================================
E('k1', { a: [0.3, 4], w: 12, se: c => c.k.st === 0 }, '🧒', 'A pessoa pequena', 'Apareceu uma pessoa pequena. Tem a minha altura, corre torto e cheira a {ck}. Pôs a mão inteira dentro da minha orelha.', [
  ['Deixar', 'c10 k15 K1', 'Deixei. Ela achou o que queria lá dentro e tirou a mão. Chama {K}. As pessoas grandes disseram «CUIDADO», e não disseram para quem.'],
  ['Lamber a cara dela', 'c10 k18 K1', 'Lambi a bochecha. {ck}, com certeza. Chama {K} e riu até sentar. Vou ficar responsável.'],
  ['Sair andando', 'c5 k10 K1', 'Saí andando. Ela veio atrás, caindo. Na terceira queda eu voltei. Chama {K}.']
]);
E('k2', { ka: [6, 7], w: 9, se: c => c.k.st >= 1 }, '🎒', 'A mochila', 'Puseram {noK} uma mochila maior que {eleK} e levaram embora às sete da manhã. {EleK} olhou para trás. Eu vi.', [
  ['Esperar no portão da escola', 'c6 k12 f3', 'Esperei a manhã toda no portão. O porteiro me trouxe água. Quando {oK} saiu, fiz que estava só passando.', '🏫|Esperei {oK} no portão da escola'],
  ['Entrar na fila', 'c5 k9 f6', 'Entrei na fila e fui até a sala. Só me descobriram na hora do lanche, porque fui eu que me apresentei.', '🏫|Fui ao primeiro dia de aula {doK}'],
  ['Esperar no meu canto', 'c4 k8', '{OK} voltou com um desenho: uma casa, um sol e um pão com quatro pernas. O pão sou eu.', '🖍️|{OK} me desenhou. Saí parecid{o} com um pão']
]);
E('k3', { ka: [7, 10], w: 6, se: c => c.k.st >= 1 }, '🚲', 'Duas rodas', '{OK} ganhou uma bicicleta. Tiraram as rodinhas de trás. {EleK} me olhou e foi. A bicicleta foi também, mas para outro lado.', [
  ['Correr na frente, abrindo caminho', 'c7 k10 f2', 'Corri na frente latindo para as pessoas saírem. Saíram. O portão não saiu. {OK} levantou rindo, com um dente na mão.', '🚲|Abri caminho para a primeira bicicleta {doK}'],
  ['Correr do lado', 'c8 k13', 'Corri do lado, do lado, do lado, e uma hora {eleK} foi mais rápido que eu. Sentei no meio da rua e fiquei vendo ir.', '🚲|Um dia {oK} me passou de bicicleta'],
  ['Deitar e olhar', 'c3 k5', 'Fiquei deitad{o}. {OK} caiu quatro vezes e nas quatro veio me contar. Escutei as quatro.']
]);
E('k4', { ka: [8, 11], w: 6, se: c => c.k.st >= 1 }, '🥪', 'O lanche', 'Dois meninos maiores ficaram com o lanche {doK}. {EleK} não chorou. Ficou olhando para o próprio tênis.', [
  ['Sentar no meio e bocejar', 'c6 k14 f3', 'Sentei entre eles e bocejei devagar, com todos os dentes. O lanche voltou inteiro. {OK} dividiu comigo sem eu pedir. Eu ia pedir.', '🥪|Recuperei o lanche {doK} com um bocejo'],
  ['Comer o lanche deles', 'c5 k10 b7 f3', 'Cheguei por trás e comi o lanche {doK}, da mão deles. Ficou empatado para todo mundo. {OK} riu a tarde inteira.'],
  ['Buscar alguém grande', 'c5 k8', 'Puxei uma professora pela manga. Ela veio brava comigo, viu os três e ficou brava com as pessoas certas.']
]);
E('k5', { ka: [7, 10], w: 5, se: c => c.k.st >= 1 }, '📚', 'Trabalho da escola', '{OK} me levou para a escola no colo, metade para fora. Fiquei na frente de trinta pessoas pequenas. A professora pediu para {eleK} falar sobre “uma pessoa importante da família”.', [
  ['Ficar sentad{o}, fazendo cara de importante', 'c9 k13 f4', '{OK} falou de mim por muito tempo. Falou o meu nome nove vezes. Ganhou dez, e eu ganhei um giz.', '📚|Fui o trabalho de escola {doK}. Ganhamos dez'],
  ['Cumprimentar a turma', 'c6 k9 f6 b4', 'Passei de carteira em carteira. Trinta lancheiras. A apresentação ficou curta, mas ninguém esqueceu.'],
  ['Comer o cartaz', 'c4 k7 f4', 'O cartaz tinha a minha foto e cola de farinha. {OK} disse para a professora que o cachorro comeu o trabalho. Dessa vez ela acreditou.', '📚|Comi o trabalho de escola {doK}. Havia testemunhas']
]);
E('k6', { ka: [13, 16], w: 8, se: c => c.k.st >= 1 }, '💧', 'Molhado de um lado', '{OK} sentou no chão, me abraçou e molhou o meu pescoço. Cheirei a mão {deleK}: tinha o cheiro de outra pessoa, já indo embora.', [
  ['Soltar o peso', 'c8 k14', 'Encostei e soltei o peso todo. Pessoa com um cachorro em cima não consegue sair correndo atrás de quem não presta. Ficamos até secar.', '💧|{OK} chorou no meu pescoço. Esperei secar'],
  ['Trazer um chinelo', 'c6 k11', 'Trouxe um chinelo. {EleK} parou de chorar para perguntar por quê. Essa parte foi rápida.'],
  ['Ir atrás de quem fez isso', 'c5 k8 f3', 'Segui o cheiro até um portão azul e deixei um recado bem no meio do tapete. Voltei antes do jantar.']
]);
E('k7', { ka: [15, 18], w: 7, se: c => c.k.st >= 1 }, '🌹', 'Perfume e medo', 'Uma pessoa nova veio buscar {oK}. Cheira a perfume, a chiclete e a medo. Trouxe uma flor. A flor não tem culpa.', [
  ['Cheirar tudo, sem pressa', 'c5 k6', 'Cheirei sapato, joelho e bolso. No bolso tinha um biscoito de cachorro. Pensou em mim antes de vir. Pode levar, mas devolve às dez.'],
  ['Sentar em cima do pé dela', 'c4 k5 f2', 'Sentei no pé e fiquei. Conversaram meia hora em volta de mim. Quem não tira o pé tem futuro.'],
  ['Comer a flor', 'c5 k7 b2', 'Comi a flor. As duas pessoas riram ao mesmo tempo e o medo saiu de perto. Não sei como fariam sem mim.', '🌹|Comi a flor do primeiro encontro {doK}']
]);
E('k8', { ka: [17, 19], w: 30, se: c => c.k.st >= 1 && c.k.st < 5 }, '🧳', 'A caixa com rodinhas', '{OK} pôs as roupas numa caixa com rodinhas. Não foram algumas. Foram as de frio também.', [
  ['Deitar dentro da mala', 'c-4 k14 K5 w:MALA @k9:3', 'Deitei em cima das roupas e fiquei pesad{o}. {OK} deitou do lado, no chão. Ninguém fechou nada naquela noite. Fecharam de manhã.', '🧳|{OK} foi embora com uma caixa de rodinhas'],
  ['Esconder um pé de tênis', 'c-3 k11 K5 w:MALA @k9:3', 'Escondi um pé de tênis. Procuraram a casa toda. {OK} foi de chinelo e deixou o outro pé comigo. Agora eu tenho o par.', '🧳|{OK} foi embora. O tênis ficou'],
  ['Ir até a rodoviária', 'c-5 k12 K5 w:MALA @k9:3', 'Fui junto até o ônibus. {OK} pôs a mão no vidro. O ônibus era grande e não olhou para trás. {K:Ele|Ela} olhou.', '🧳|Levei {oK} até o ônibus']
]);
E('k9', { fi: 1, at: '*', se: c => c.k.st === 5 }, '🚪', 'Uma pessoa alta', 'Bateram palma lá fora. Era uma pessoa alta, com mochila, que cheira a ônibus, café e outra cidade. Por baixo de tudo, {ck}.', [
  ['Correr', 'c18 k15 K6', 'Corri do jeito que eu ainda corro. {OK} largou a mochila no meio da rua e sentou no chão, que é o lugar certo.', '🚪|{OK} voltou. Por baixo de tudo, {ck}'],
  ['Virar de costas', 'c14 k12 K6', 'Virei de costas, para ficar claro. {OK} deu a volta e sentou na minha frente. Virei de novo. Deu a volta de novo. Na terceira o meu rabo falou por mim.', '🚪|{OK} voltou. Fiquei de mal por três voltas'],
  ['Buscar o que ficou comigo', 'c16 k14 K6', 'Fui buscar o tênis velho {deleK} e pus na frente, com um pouco de baba. Não servia mais em ninguém. {EleK} levou embora assim mesmo.', '🚪|{OK} voltou. Devolvi o tênis']
]);
E('k10', { ka: [14, 40], a: [9.5, 20], w: 7, se: c => c.k.st >= 1 && c.k.st !== 5 }, '🪜', 'Ao contrário', 'Tinha três degraus. Olhei para eles e eles para mim. {OK} se abaixou e abriu os braços. Eu lembro de quando era {eleK} que montava nas minhas costas.', [
  ['Aceitar o colo', 'c10 k12', 'Aceitei. {EleK} cheira igual e aguenta mais. Subi olhando por cima do ombro {deleK}, vendo os degraus passarem sem mim.', '🪜|{OK} me carregou. Antes era eu'],
  ['Subir sozinh{o}', 'c6 k7 f1', 'Subi os três. No segundo parei para admirar a vista. {OK} veio atrás com as mãos abertas, sem encostar, e não comentou.'],
  ['Dar a volta', 'c5 k6', 'Fui pela rampa. Existe uma rampa. {OK} veio comigo e disse que nunca tinha reparado nela. Quem anda perto do chão repara.']
]);

// ======================================================================
// O GATO DO MURO
// ======================================================================
E('g1', { a: [0.5, 5], w: 6, se: c => c.ga.st === 0 }, '🐈', 'O bicho do muro', 'Tem um bicho em cima do muro. Parece um cachorro que desistiu no meio. As pessoas chamam de {G}. Ficou me olhando de cima, sem piscar.', [
  ['Latir', 'c2 f2 G1 w:GATO', 'Lati até ficar rouc{o}. {EleG} lavou uma pata, conferiu a pata e foi dormir. Nunca fui tão pouco ouvid{o}.'],
  ['Olhar de volta', 'c4 G1 g8 w:GATO', 'Olhei de volta. Ficamos assim até anoitecer. Ninguém ganhou, mas eu espirrei primeiro.'],
  ['Fazer de conta que não vi', 'c3 G1 g5 w:GATO', 'Passei sem olhar. {EleG} veio andando pelo muro, na mesma velocidade, sem olhar para mim. Estamos nos ignorando em dupla.']
]);
E('g2', { a: [1.5, 10], w: 7, sea: [0, 1, 2], se: c => c.ga.st === 1 }, '🌧️', 'A ponta do papelão', 'Choveu de lado. {OG} desceu do muro e parou na ponta do meu papelão, molhad{G:o|a}, com metade do tamanho, olhando para o outro lado como quem espera um ônibus.', [
  ['Chegar para lá', 'c9 g20 G2', 'Cheguei para lá um palmo e olhei para o outro lado também. {OG} entrou. De manhã tinha pelo {deleG} em mim. Não comentei.', '🌧️|Dividi o papelão com {oG}. Não se fala nisso'],
  ['Fingir que estou dormindo', 'c7 g16 G2', 'Fechei os olhos e ronquei. {OG} foi chegando de costas, um centímetro por trovão. No último trovão já estava embaixo do meu queixo.', '🌧️|{OG} dormiu embaixo do meu queixo por causa de um trovão'],
  ['Ocupar o papelão inteiro', 'c-4 g-5 G2', 'Estiquei as quatro pernas. {OG} ficou na chuva, sem reclamar. Não dormi. O papelão é pequeno, mas naquela noite sobrou.']
]);
E('g3', { a: [3, 13], w: 6, se: c => c.ga.st === 2 }, '🔎', 'O muro vazio', 'Faz três dias que não tem ninguém em cima do muro. O sol está sem dono. Deitei nele e não estava bom.', [
  ['Procurar', 'c10 g20 f5 G3', 'Procurei rua por rua. {OG} estava trancad{G:o|a} na garagem do 22, com cara de quem tinha alugado. Lati até abrirem. Voltamos cada um por uma calçada.', '🔎|Achei {oG} trancad{G:o|a} numa garagem'],
  ['Levar {oD} pela manga', 'c7 g15 f3 G3', 'Puxei {oD} pela manga até o muro e olhei para cima. {EleD} entendeu. Colaram papel em seis postes. {OG} voltou sozinh{G:o|a} no dia seguinte, ofendid{G:o|a} com a foto.'],
  ['Guardar o lugar', 'c6 g14 G3', 'Fiquei embaixo do muro e não deixei outro gato subir. No quinto dia {eleG} voltou mais magr{G:o|a}, pisou na minha cabeça e subiu.', '🧱|Guardei o muro para {oG}']
]);

// ======================================================================
// O AMOR DO PORTÃO VERDE
// ======================================================================
E('a1', { a: [1.2, 7], w: 5, at: 'B praia', se: c => c.am && c.am.st === 0 }, '💨', 'Um cheiro', 'O vento trouxe um cheiro do outro lado da cidade. É como pão, só que o pão parece que também está me cheirando.', [
  ['Ir atrás agora', 'c5 A1 @a2:1', 'Andei até a ponte. Do outro lado da ponte o cheiro continuava. Voltei para comer, porque para ir longe é preciso ter jantado.'],
  ['Uivar para aquele lado', 'c6 f2 A1 @a2:2', 'Uivei comprido. Todo mundo do bairro respondeu, menos quem eu queria. Aí, bem no fim, uma voz.'],
  ['Esperar o vento voltar', 'c3 A1 @a2:3', 'Sentei virad{o} para aquele lado e esperei. O vento é o único que vai lá e volta no mesmo dia.']
]);
E('a2', { fi: 1, at: 'B praia', se: c => c.am && c.am.st === 1 }, '🌉', 'A travessia', 'O cheiro voltou, mais forte. Entre mim e ele tem uma avenida, uma linha de trem e um córrego. Comi bem hoje.', [
  ['Pela ponte, com as pessoas', 'c12 a15 A2', 'Fui no meio das pernas de todo mundo. Do outro lado tinha um portão verde e, atrás do portão, {oA}. {EleA} cheirou a minha orelha e não perguntou nada.', '💚|Atravessei a cidade. Atrás do portão verde estava {oA}'],
  ['De ônibus', 'c10 f5 a13 A2', 'Entrei no ônibus com uma moça de guarda-chuva. Desci onde o cheiro mandou. {OA} estava atrás de um portão verde e não pareceu surpres{A:o|a}. Disse que o vento já tinha avisado.', '💚|Fui de ônibus conhecer {oA}'],
  ['Pelo córrego', 'c12 b-6 a16 A2', 'Cheguei imund{o}, com um sapo atrás de mim. {OA} me olhou pelo vão de um portão verde e chegou perto assim mesmo. O sapo foi embora, vendo que sobrava.', '💚|Cheguei imund{o} ao portão verde. {OA} chegou perto assim mesmo']
]);
E('a3', { a: [1.5, 11], w: 7, at: 'B praia', se: c => c.am && c.am.st === 2 }, '🟩', 'O portão verde', 'O portão verde continua fechado. {OA} fica de um lado e eu do outro. Dá para passar o focinho. O resto da gente fica esperando.', [
  ['Cavar por baixo', 'c10 a14 A3 f3', 'Cavei a noite toda. De manhã eu estava dentro, {oA} estava fora, e as pessoas da casa olhavam para o buraco. Resolveram abrir o portão, para economizar terra.', '🟩|Cavei por baixo do portão verde'],
  ['Levar um presente', 'c10 a16 A3 b-4', 'Atravessei a cidade com um osso na boca, sem morder. São duas horas. {OA} comeu metade e empurrou a outra metade por baixo do portão. Abriram para ver o que era aquilo.', '🦴|Atravessei a cidade com um osso sem morder'],
  ['Deitar na calçada até abrirem', 'c8 a13 A3', 'Deitei. Choveu, parou, choveu. No terceiro dia a dona pôs dois potes, um de cada lado. No quarto pôs os dois do mesmo lado.', '🟩|Três dias deitad{o} na frente de um portão']
]);
E('a4', { a: [3, 13], w: 5, at: 'B praia', se: c => c.am && c.am.st === 3 }, '🍼', 'Assunto de gente', 'As pessoas do portão verde e as minhas conversaram por cima da gente, balançando a cabeça. Olharam para mim. Olharam para {oA}. Contaram nos dedos.', c => VB.opcAmor(c));
E('a5', { a: [10, 20], w: 9, at: 'B praia', se: c => c.am && c.am.st >= 3 && !c.fl.a5 }, '🚶', 'Até o portão verde', 'Fui ver {oA}. Eu fazia o caminho em duas horas. Hoje saí de manhã.', [
  ['Parar em cada sombra', 'c12 a10 +a5', 'Cheguei de tarde. {OA} também demorou para levantar. Ficamos de focinho no vão do portão, que agora fica aberto. Era só para lembrar.', '🚶|Fui até o portão verde pela sombra'],
  ['Pedir carona', 'c10 a8 f4 +a5', 'Sentei no ponto. O motorista desceu, me pôs no banco da frente e avisou os passageiros que ia fazer um desvio. Ninguém reclamou.', '🚌|Um ônibus fez um desvio por minha causa'],
  ['Voltar e uivar daqui', 'c7 a6 +a5', 'Na ponte eu vi que não dava. Uivei de lá mesmo. A resposta veio devagar, com pausa para respirar. Conversamos até escurecer.', '🌉|Uivei da ponte e {oA} respondeu']
]);

// ======================================================================
// O HOMEM DE AMARELO
// ======================================================================
E('c1', { a: [0.5, 5], w: 6, at: 'rua familia', se: c => !c.fl.cart }, '✉️', 'O homem de amarelo', 'Todo dia um homem de amarelo vem com uma bolsa grande e tenta pôr coisas dentro das casas. Ninguém faz nada. Alguém precisa fazer.', [
  ['Latir', 'f3 c4 +cart #1', 'Lati onze vezes. Ele foi para a próxima casa. Na próxima casa eu já estava. Placar: eu 1, homem de amarelo 0.', '✉️|Expulsei o homem de amarelo pela primeira vez'],
  ['Revistar a bolsa', 'b4 c3 +cart #1', 'Revistei a bolsa: papel, papel, papel, um sanduíche, papel. Ele é perigoso, mas se alimenta mal. Foi embora sem o sanduíche. 1 a 0.', '✉️|Revistei a bolsa do homem de amarelo'],
  ['Seguir a um metro', 'f4 c4 +cart #1', 'Fui atrás dele a rua inteira, a um metro, sem latir. Suou muito. No fim da rua foi embora por vontade própria, que é como eu gosto. 1 a 0.', '✉️|Escoltei o homem de amarelo para fora da rua']
]);
E('c2', { a: [2.5, 10], w: 6, at: 'rua familia', se: c => c.fl.cart && !c.fl.cart2 && VB.placar(c) > 150 }, '🌂', 'A bolsa aberta', 'Choveu e o homem de amarelo escorregou. A bolsa abriu, os papéis saíram correndo pela rua e ele ficou sentado na água. Nunca esteve tão fácil.', [
  ['Buscar os papéis', 'f6 c7 +cart2', 'Busquei os papéis na boca, um por um. Alguns ficaram com a minha letra. Ele agradeceu. No dia seguinte lati normalmente, para não criar costume.', '✉️|Devolvi as cartas do inimigo, uma por uma'],
  ['Latir por ajuda', 'f7 c5 +cart2', 'Usei o latido diferente, que eu guardo para essas coisas. Saíram três pessoas com toalha. De dentro da toalha, ele não tirava o olho de mim.', '🌂|Pedi ajuda para o homem de amarelo'],
  ['Sentar em cima da bolsa', 'f3 c4 +cart2 #10', 'Dei uma volta em torno dele e sentei na bolsa. Os papéis que estavam embaixo de mim foram os únicos que não molharam. Placar especial: valeu dez.']
]);
E('c3', { a: [7, 17], w: 9, at: 'rua familia', se: c => c.fl.cart && !c.fl.cartf && VB.placar(c) > 1100 }, '🟡', 'Sem o amarelo', 'O homem de amarelo veio de tarde, sem o amarelo, sem a bolsa e sem pressa. Sentou no meio-fio. Falou um tempo comigo, com a voz de quem acaba uma coisa, e abriu um pacote de biscoito.', [
  ['Sentar do lado', 'c12 b4 f3 +cartf @c4:1', 'Sentei. Comemos o pacote olhando para as casas, como dois que trabalharam na mesma rua. Quando ele levantou, lati uma vez, para ele saber que tinha valido.', '🟡|O homem de amarelo se aposentou. Dividimos o biscoito'],
  ['Latir onze vezes', 'c11 f4 +cartf @c4:1', 'Lati onze vezes, igual ao primeiro dia. Ele ficou de pé e ouviu até o fim. Depois passou a mão no rosto e foi embora, dessa vez de verdade.', '🟡|Onze latidos para o homem de amarelo, em pé'],
  ['Acompanhar até o fim da rua', 'c12 f3 +cartf @c4:1', 'Fui com ele até a esquina, a um metro. Ele parou em cada portão. Na última casa a gente se olhou. Ninguém fugiu.', '🟡|Levei o homem de amarelo até a esquina, sem latir']
]);

// ======================================================================
// O POODLE QUE SE ACHA
// ======================================================================
E('p1', { a: [1, 8], w: 3, at: 'B praia', se: c => c.po.st === 0 }, '🎀', 'Quatro bolas e uma no rabo', '{OL} é um cachorro cortado em formato de bola. Vem pela rua sem pisar em nada. Parou na minha frente e olhou para o meu pelo como quem procura a etiqueta.', [
  ['Mostrar a poça', 'c5 p10 P1', 'Mostrei a poça. {OL} disse que não podia. Entrou só uma pata. Depois olhou para trás, viu que ninguém via e entrou o resto.', '🎀|{OL} entrou na poça comigo'],
  ['Andar igual', 'c4 f4 p4 P1', 'Fui atrás, andando igualzinho, na ponta dos pés. A rua inteira riu. {OL} fingiu que era sorriso.'],
  ['Sentar em cima do rabo {deleL}', 'c2 f2 p-3 P1', 'Sentei na bola do rabo. É macia. Foi um mal-entendido que durou a tarde toda.']
]);
E('p2', { a: [2, 12], w: 4, at: 'B praia', se: c => c.po.st === 1 }, '🛑', 'Cachorro de sala na rua', '{OL} está na calçada sozinh{L:o|a}, sem coleira e sem pessoa, olhando para os dois lados da rua como se um deles fosse abrir.', [
  ['Levar para casa', 'c8 f6 p20 P2', 'Fui na frente e {eleL} veio atrás, pisando onde eu pisava. Tocaram a campainha por nós. A dona chorou em cima da gente. Ganhei um biscoito com cobertura.', '🎀|Levei {oL} de volta para casa'],
  ['Mostrar a rua primeiro', 'c9 f4 p18 b4 P2', 'Já que estava fora, mostrei: o lixo bom, o poste, o sol das três. Só depois levei para casa. {OL} entrou com cheiro de linguiça e cara de quem vai lembrar.', '🎀|Dei uma tarde de rua para {oL}'],
  ['Ficar com {eleL} até virem', 'c7 p15 P2', 'Sentei do lado. {OL} tremia. Falei do tempo, dos pombos, essas coisas. Quando o carro parou, {eleL} me encostou a bola da cabeça no ombro.']
]);

// ======================================================================
// VOCÊ, DO OUTRO LADO DA RUA (uma vida humana que o jogador viveu)
// ======================================================================
E('v1', { a: [0.7, 9], w: 14, at: 'B praia', se: c => c.vz && c.vz.st === 0 && VB.vizAqui(c) }, '👁️', 'Alguém que cheira igual', 'Tem uma pessoa neste bairro que cheira igual a mim. Parecido eu conheço muito. Essa é igual. Chama {V}. Parou na minha frente como quem entrou num cômodo e esqueceu o que foi buscar.', [
  ['Cheirar a mão', 'c8 v15 V1', 'Cheirei a mão por muito tempo. {OV} deixou. No fundo da mão, atrás do sabonete, estava eu, de antes. Não sei explicar melhor.', '👁️|Conheci {oV}, que cheira igual a mim'],
  ['Deitar na porta {deleV}', 'c7 v14 V1', 'Fui atrás e deitei na porta. {OV} abriu, passou por cima de mim com cuidado e disse «oi, você». Como se a gente já tivesse parado de conversar uma vez.', '👁️|Conheci {oV} e passei a dormir na porta {deleV}'],
  ['Seguir por um dia', 'c6 v12 V1 f2', 'Segui {oV} o dia inteiro. Eu já sabia em que esquina ia virar.', '👁️|Segui {oV} um dia inteiro. Eu já sabia o caminho']
]);
E('v2', { a: [2, 15], w: 7, at: 'B praia', se: c => c.vz && c.vz.st === 1 && VB.vizAqui(c) && VB.vizIdade(c) >= 14 }, '🌙', 'Conversa na calçada', '{OV} sentou no chão de noite e falou comigo sobre a vida inteira {deleV}, com a mão parada nas minhas costas. Eu sabia todas as partes. Não me perguntem como.', [
  ['Escutar até o fim', 'c10 v15 V2', 'Escutei até o fim. {OV} disse que era maluquice contar tudo aquilo para um cachorro. Eu só estava conferindo se continuava igual.', '🌙|{OV} me contou a vida. Eu já conhecia'],
  ['Pôr a pata na mão {deleV}', 'c12 v18 V2', 'Pus a pata em cima da mão. {OV} parou de falar. Ficaram uma mão e uma pata, uma em cima da outra, do mesmo jeito que se segura uma coisa que é sua.', '🌙|Pus a pata na mão {doV}'],
  ['Lamber a parte triste', 'c9 v14 V2', 'Na parte triste eu lambi a cara {deleV}. Era salgada. {OV} riu e pulou essa parte.']
]);
E('v3', { fi: 1, must: c => c.vz && c.vz.st >= 1 && c.vz.st < 9 && VB.vizMorreu(c) }, '🕯️', 'A porta aberta', 'A porta {doV} ficou aberta o dia todo e entrou muita gente. Tinha flor, café e pessoas falando baixo. Cheirei uma por uma. {OV} não estava com ninguém.', [
  ['Deitar na porta', 'c2 v10 V9 @v4:2', 'Deitei na porta, no lugar de sempre. Passaram por cima de mim com cuidado. De noite o cheiro {deleV} saiu, passou por mim e foi pela rua, com pressa, como quem está atrasad{V:o|a} para nascer. Eu me levantei para dar passagem.', '🕯️|O cheiro {doV} passou por mim, com pressa'],
  ['Entrar e procurar', 'c2 v10 V9 @v4:2', 'Procurei em todos os quartos. No último tinha um chinelo. Deitei em cima do chinelo e ninguém me tirou. Antes de amanhecer, o cheiro {deleV} passou, fez uma volta na minha cabeça e saiu pela janela.', '🕯️|Dormi em cima do chinelo {doV}'],
  ['Ir com todo mundo', 'c1 f5 v10 V9 @v4:2', 'Fui com todo mundo, na frente, porque alguém tinha que saber o caminho. Lá, todos olhavam para baixo. Só eu olhei para o outro lado, porque o cheiro {deleV} estava indo embora por ali, contente.', '🕯️|Fui na frente no enterro {doV}']
]);
E('v5', { a: [1, 16], w: 4, at: 'B praia', se: c => c.vz && c.vz.st >= 1 && c.vz.st < 9 && VB.vizAqui(c) && c.vz.fm >= 45 && !c.fl.v5 }, '📸', 'Luz na porta {doV}', 'Juntou gente com luz na mão na porta {doV}. Gritam o nome {deleV} e ninguém entra. Nunca vi tanta visita que fica do lado de fora.', [
  ['Posar no lugar {deleV}', 'f9 c5 v6 +v5', 'Sentei na frente do portão e olhei para as luzes, uma por uma. Ficaram satisfeitos. {OV} saiu pelos fundos e me deve essa.', '📸|Posei no lugar {doV}'],
  ['Latir até irem embora', 'c6 v12 f4 +v5', 'Lati até a última luz apagar. {OV} abriu uma fresta do portão, pôs metade de um sanduíche no chão e fechou. Por dentro, a casa cheira a silêncio.'],
  ['Entrar por baixo do portão', 'c9 v14 +v5', 'Entrei por baixo. {OV} estava no chão da cozinha, de meia, comendo direto da panela. Dividiu comigo. Aqui dentro ninguém grita o nome {deleV}. Eu também não.', '📸|Jantei com {oV} no chão da cozinha']
]);

// ======================================================================
// QUALQUER BAIRRO
// ======================================================================
E('cimento', { a: [0.6, 11], w: 3, at: 'B' }, '🐾', 'O chão mole', 'Os homens da obra passaram a manhã alisando um pedaço de calçada. Ficou uma beleza. Estava pedindo.', [
  ['Atravessar devagar', 'f8 c4 +cim', 'Atravessei com as quatro patas, sem pressa. O homem da obra pôs a mão na cabeça, olhou bem e disse para deixar. Já secou. Quem passa pisa do lado.', '🐾|Assinei a calçada com as quatro patas'],
  ['Deitar, para testar', 'f6 c4 +cim', 'Deitei. É gelado e não larga. Saí com um pedaço da calçada na barriga e deixei a minha barriga na calçada.', '🐾|Deixei a minha barriga na calçada nova'],
  ['Dar a volta', 'c3', 'Dei a volta, por respeito ao serviço. Um pombo não teve o mesmo respeito. Agora o bairro tem a assinatura de um pombo.']
]);
E('casamento', { a: [1, 13], w: 2.5, at: 'B praia' }, '💒', 'O tapete comprido', 'Abriram a porta grande da igreja, estenderam um tapete e ficou todo mundo de pé, olhando para a entrada. Eu estava na entrada.', [
  ['Ir pelo tapete', 'f8 c5', 'Fui pelo tapete, no passo da música. Muita gente chorou. Deitei lá na frente, entre os dois, e só levantei na hora do beijo.', '💒|Entrei na igreja pelo tapete, antes da noiva'],
  ['Levar o vestido', [[2, 'f7 c5', 'Peguei a ponta do vestido na boca e levei até o altar, sem morder. Nas fotos estou em todas.', '💒|Segurei a ponta de um vestido de noiva'], [1, 'f6 c2', 'Peguei a ponta do vestido e sentei. O vestido continuou. A noiva riu primeiro, e aí os outros puderam respirar.', '💒|Fiquei com a ponta de um vestido de noiva']]],
  ['Esperar a comida lá fora', 'b5', 'Esperei. No fim jogaram arroz para cima. Cru. Comi assim mesmo, para não fazer desfeita.']
]);
E('bolo', { a: [0.5, 9], w: 2.5, at: 'B' }, '🎂', 'Mesa sem ninguém', 'Uma mesa. Um bolo. Nenhuma pessoa. Todo mundo no portão, tirando foto de quem chegava.', [
  ['Comer um canto', 'b12 f3', 'Comi um canto e virei esse lado para a parede. Cantaram parabéns para três quartos de um bolo.'],
  ['Comer tudo', 'b18 c-2 l-1 w:QUEMFEZ', 'Comi tudo, menos as velas. Depois as velas. «QUEM FEZ ISSO?» Olhei para {oG}, que não estava lá, o que piorou a situação {deleG}.', '🎂|Comi um bolo de aniversário inteiro'],
  ['Montar guarda', 'b8 c5 f4', 'Sentei do lado do bolo e não deixei ninguém chegar perto. Nem quem fazia anos. Me deram a primeira fatia, para poderem cortar a segunda.']
]);
E('musico', { a: [1, 14], w: 2.5, at: 'B praia' }, '🎸', 'O homem da caixa de madeira', 'Um homem sentou na calçada com uma caixa de madeira que faz barulho bonito e abriu um chapéu no chão. Tocou três músicas. As pessoas passavam por cima das três.', [
  ['Cantar junto', 'f7 b6 c4', 'Entrei na parte alta. Pararam quinze pessoas. O chapéu encheu. Ele cortou o sanduíche em dois e me deixou escolher.', '🎸|Cantei com um músico de rua e o chapéu encheu'],
  ['Deitar no chapéu', 'f5 c3', 'Deitei no chapéu. Caiu moeda em mim até de tarde. De vez em quando ele me levantava para recolher.', '🎸|Trabalhei uma tarde dentro de um chapéu'],
  ['Só escutar', 'c9', 'Sentei na frente e escutei tudo. Nas últimas ele tocou olhando para mim. É mais difícil dormir quando tocam para a gente.']
]);
E('caixa2', { a: [3, 16], w: 3 }, '📦', 'Outra caixa', 'Tinha uma caixa na esquina. Dentro da caixa tinha um cachorro do tamanho de um pão. Ainda não tinham contado para ele que era cachorro.', [
  ['Deitar em volta da caixa', 'c10 f4', 'Deitei em volta da caixa inteira. De manhã uma moça veio me procurar e achou dois. Levou o pequeno embora no casaco. Antes eu cheirei bem o casaco.', '📦|Dormi em volta de uma caixa até alguém levar o menor'],
  ['Levar para {oD}', 'c8 d5 f3', 'Peguei pela nuca, do jeito que fizeram comigo, e pus em cima do pé {doD}. {EleD} disse que não tinha como. Em dois dias ele tinha casa, vacina marcada e nome de sobremesa.', '📦|Entreguei um filhote no pé {doD}'],
  ['Latir até abrirem as janelas', 'c6 f6', 'Lati e abriram quatro janelas. As quatro disseram que não podiam. A quinta não disse nada e desceu de pijama.', '📦|Acordei uma rua por causa de uma caixa']
]);
E('faixa', { a: [2, 13], w: 2.5, at: 'B' }, '🦯', 'A beira da faixa', 'Um homem de óculos escuros parou na beira da faixa com uma vareta branca. Os carros não paravam. Ele virou a cabeça para o meu lado e disse «BOM DIA».', [
  ['Encostar na perna dele e ir', 'f6 c8 w:BOMDIA', 'Encostei e fui. Os carros pararam. Do outro lado ele me perguntou se amanhã eu podia no mesmo horário. Atravessamos às oito, de segunda a sexta.', '🦯|Atravesso um senhor às oito, de segunda a sexta'],
  ['Parar os carros', 'f8 c5 w:BOMDIA', 'Fui até o meio e lati até pararem dos dois lados. Ele atravessou devagar e tirou o chapéu para a rua inteira, sem saber que só tinha a mim. Mas eu contei como a rua inteira.', '🦯|Parei o trânsito para um senhor passar'],
  ['Ficar onde eu estava', 'c-2', 'Fiquei. Uma moça agarrou o braço dele sem avisar e ele levou um susto. Eu teria encostado primeiro.']
]);
E('onibus', { a: [1, 13], w: 2.5, at: 'B' }, '🚌', 'A sala que anda', 'Parou na minha frente uma sala comprida, cheia de gente sentada olhando para o mesmo lado. A porta abriu sozinha.', [
  ['Subir e sentar na janela', 'f8 c4', 'Sentei na janela. No ponto final o motorista desceu para o café e eu também. Voltei na mesma sala. Agora ele me espera.', '🚌|Tenho lugar na janela do ônibus das nove'],
  ['Subir e deitar no corredor', 'f5 c3', 'Deitei no corredor. Quarenta pessoas passaram por cima de mim sem encostar. Nunca vi gente tão educada e tão cansada.'],
  ['Avisar a porta', 'c3 f1', 'Lati para a porta. Ela se fechou e foi embora com todo mundo dentro. Fiz o que eu pude.']
]);
E('galo', { a: [1, 8], w: 3, at: 'rua familia' }, '🐓', 'O galo do 17', 'O 17 comprou um galo. Ele anda na calçada como quem veio cobrar o aluguel. Hoje parou na minha frente e abriu o peito.', [
  ['Abrir o peito também', [[3, '!cic f6 c-3 l-1', 'Durou pouco. Fiquei com um risco em cima do olho e ele ficou com a calçada. As pessoas dizem que o risco me dá história. A história é essa.', '🐓|Perdi para um galo. A marca ficou'], [2, 'f7 c5', 'Espirrei bem na hora. Ele voou para cima do muro e disse umas coisas de lá. A calçada é minha.', '🐓|Venci um galo com um espirro']]],
  ['Ler o poste até ele passar', 'c2', 'Tinha muita coisa para ler no poste. Quando acabei, ele já ia longe. Escrevi embaixo o que eu achava dele.'],
  ['Dividir a calçada', 'f3 c5', 'Combinamos por turno. Ele fica com a calçada até as sete e grita quando acaba. É pontual. Eu não ouço, porque durmo.']
]);
E('perdida', { a: [1.5, 13], w: 2.5 }, '🎈', 'Pequena e sem ninguém', 'Tinha uma criança parada no meio de muita gente, com a boca aberta e sem som. Depois veio o som.', [
  ['Deitar do lado', 'f6 c7', 'Deitei e ela segurou a minha orelha. O som parou. Quando a mãe chegou, a gente já estava em outro assunto.', '🎈|Segurei uma criança perdida até a mãe chegar'],
  ['Achar a mãe pelo cheiro', 'f10 c6', 'Cheirei a mochila, abaixei a cabeça e fui. Duas ruas, uma fila e uma moça chorando com o mesmo cheiro. Puxei pela saia.', '🎈|Achei uma mãe pelo cheiro da mochila'],
  ['Latir em volta', 'f5 c4', 'Lati até abrir uma roda. Perguntaram de quem era a criança e de quem era o cachorro. A primeira pergunta se resolveu em cinco minutos.']
]);
E('fogos', { a: [0.8, 16], w: 5, sea: [0], at: '*' }, '🎆', 'Meia-noite', 'As pessoas contaram juntas, de trás para a frente. Quando acabaram os números, o céu se quebrou.', [
  ['Entrar embaixo de alguma coisa', 'c7 d8 w:FOGOS', 'Entrei embaixo da primeira coisa que tinha embaixo. {OD} deitou no chão do meu lado, de roupa branca, e ficou falando baixo até o céu colar de volta.'],
  ['Correr', 'c-4 f9 w:FOGOS', 'Corri sem escolher para onde. Quando parei, a rua tinha outro cheiro. De manhã ouvi me chamarem. Eram uns oito nomes diferentes, vindo de várias esquinas. Todos meus.', '🎆|Me perdi nos fogos e saiu todo mundo me chamando'],
  ['Encostar em quem tremia mais', 'c9 w:FOGOS', 'Tinha uma criança com as mãos nos ouvidos. Encostei e tremi também. Dividido por dois, deu para aguentar.', '🎆|Dividi o medo dos fogos com uma criança']
]);
E('presepio', { a: [1, 14], w: 4, sea: [3], at: 'B' }, '🌟', 'A casinha sem parede', 'Montaram na praça uma casinha sem parede, com palha de verdade, luz amarela e uns bonecos olhando para um lugar vazio. Eu estava com sono.', [
  ['Deitar no lugar vazio', 'f10 c5', 'Deitei e encaixou. De manhã acordei com três reis, um boi e umas quarenta pessoas tirando foto. O padre disse para ninguém me tirar dali.', '🌟|Dormi no presépio. O padre mandou deixar'],
  ['Deitar ao lado do boi', 'f5 c4', 'O boi é de gesso, mas não ocupa espaço. Ninguém estranhou a minha presença. Já tinha burro.'],
  ['Levar um dos reis', 'f5 c4', 'Levei o rei do meio. Puseram no lugar. Levei de novo. Na quarta vez me deram um rei só meu, de plástico, e o outro pôde trabalhar em paz.', '👑|Tive um rei']
]);
E('reporter', { a: [1.5, 16], w: 9, se: c => c.fa >= 55 && !c.fl.rep, at: 'B praia' }, '🎤', 'O bicho no cabo', 'Uma moça pôs na minha frente um bicho peludo preso num cabo e ficou esperando. Atrás dela, um homem segurava um olho de vidro que não piscava.', [
  ['Pegar o bicho', 'f12 c4 +rep', 'Peguei pelo pescoço. Era de espuma. Passou no jornal do almoço e depois passou de novo, mais devagar, para todo mundo ver que fui eu.', '🎤|Apareci no jornal mordendo o microfone'],
  ['Mostrar o serviço', 'f10 c5 +rep', 'Levei os dois para conhecer tudo: a calçada boa, o poste, o lixo de quarta. A moça disse que nunca tinha entrevistado alguém tão objetivo.', '🎤|Dei uma entrevista andando'],
  ['Dormir', 'f9 c6 +rep', 'Dormi. Ela falou baixo sobre mim por quatro minutos, com a mão no meu pescoço. No fim não queria devolver a mão.', '🎤|Dormi durante a minha reportagem']
]);
E('candidato', { a: [1.5, 16], w: 5, se: c => c.fa >= 62 && !c.fl.cand, at: 'B' }, '🤳', 'O homem do cartaz', 'O homem do cartaz do poste veio pessoalmente. É mais baixo. Me levantou do chão com as duas mãos e sorriu para o outro lado.', [
  ['Lamber a cara dele', 'f6 c2 +cand', 'Lambi. Saiu uma cor que não era dele. Todo mundo fotografou a parte de baixo.'],
  ['Ficar mole', 'f4 c4 +cand', 'Fiquei mole. Cachorro mole pesa o dobro. Ele aguentou duas fotos e me pôs no chão como quem devolve um sofá.'],
  ['Fazer xixi', 'f10 c4 +cand', 'Faz tempo que eu deixo os meus comentários no cartaz dele. Só mudei de lugar. Fui muito aplaudid{o} por gente que não se cumprimentava.', '🤳|Deixei um comentário no sapato de um candidato']
]);
E('estatua', { must: c => c.fa >= 82 && !c.est && c.s >= 16 && VB.PATHS[c.p].b !== 'x', fi: 1, at: '*' }, '🗿', 'O homem com barro na mão', 'Teve abaixo-assinado, vaquinha e discussão na praça. Agora tem um homem com barro nas mãos que me olha como nem o açougueiro olhava. Pediu para eu ficar do meu jeito.', [
  ['Sentar olhando a rua', 'c10 f25 E1 @est2:1', 'Sentei e olhei a rua, que é o que eu faço. Ele levou quatro tardes. Vão pôr na praça, no lugar onde eu durmo. Espero que sobre espaço para mim.', '🗿|Ganhei uma estátua na praça'],
  ['Trazer um chinelo na boca', 'c10 f25 E2 @est2:1', 'Fui buscar um chinelo e posei com ele. Ele disse que era exatamente isso. Levou quatro tardes. O dono do chinelo assinou uma autorização.', '🗿|Ganhei uma estátua, com chinelo'],
  ['Dormir', 'c10 f25 E3 @est2:1', 'Dormi as quatro tardes. Ficou igualzinho: de bronze, dormindo. Já tem gente que passa na ponta dos pés.', '🗿|Ganhei uma estátua dormindo']
]);
E('feira', { a: [0.8, 14], w: 2.5, at: 'B' }, '🧺', 'Rua de lona', 'Fecharam a rua e encheram de lona, caixote e grito. Três cheiros me chamaram ao mesmo tempo.', [
  ['O da barraca de pastel', 'b10 f2', 'Sentei embaixo da fritura. O que quebra não se vende, e naquele dia quebrou muito. O pasteleiro tem mão de quem gosta de cachorro.'],
  ['O da barraca de peixe', 'b7 c3 f3', 'Ganhei uma cabeça com olho e tudo. Andei a feira inteira com ela na boca, bem alto. Ninguém fala com você do mesmo jeito.'],
  ['O da senhora de sacola', 'c7 f3 b4', 'Fui com a senhora. A sacola pesava e ela não. Andei do lado até o ônibus. Ela abriu a carteira, viu que não tinha nada, abriu a sacola e me deu um ovo cozido.']
]);
E('eleicao', { a: [1, 14], w: 2, sea: [3], at: 'B' }, '🗳️', 'Uma fila para uma caixa', 'Domingo. A escola encheu de gente que não estuda. Fazem fila, entram uma de cada vez atrás de um papelão e lá dentro uma caixa apita.', [
  ['Entrar na fila', 'f7 c3', 'Fiquei na fila por ordem de chegada. Na minha vez pediram documento. Mostrei a barriga. O presidente da mesa disse que estava em dia.', '🗳️|Entrei na fila da votação e mostrei a barriga'],
  ['Deitar atrás do papelão', 'f5 c3', 'Deitei atrás do papelão. Vi o sapato de todo mundo na hora de decidir. Sapato conta muita coisa. Eu não conto nada.'],
  ['Ficar com os mesários', 'b9 c4', 'Tinha quatro pessoas presas numa mesa desde cedo, com um lanche cada. Fiquei. Às cinco horas elas tinham um lanche a menos e uma amizade.']
]);
E('carnaval', { a: [0.8, 14], w: 3.5, sea: [0], at: '!caminhao' }, '🎭', 'Todo mundo de bicho', 'Fecharam a rua e as pessoas vieram fantasiadas de tudo, inclusive de cachorro. Tinha seis. Nenhum cheirava.', [
  ['Ir na frente do bloco', 'f9 c6 w:CARNAVAL', 'Fui na frente. O estandarte vinha atrás de mim e a bateria atrás do estandarte. Parei para fazer xixi e parou tudo. Depois todo mundo aplaudiu.', '🎭|Puxei um bloco de Carnaval'],
  ['Limpar o chão', 'b12 c2 w:CARNAVAL', 'Fui atrás, com calma. Espetinho, milho, meio cachorro-quente, uma asa de anjo. A asa eu devolvi.'],
  ['Cheirar os cachorros falsos', 'c5 f5 w:CARNAVAL', 'Cheirei os seis no lugar certo. Cinco correram. O sexto me cheirou de volta. Com esse eu passei a tarde.']
]);
E('junina', { a: [0.8, 14], w: 3, sea: [2] }, '🌽', 'Fogueira', 'Acenderam uma casa de lenha no meio do pátio e em vez de apagar ficaram dançando em volta. Uma moça me pôs um lenço xadrez.', [
  ['Entrar na quadrilha', 'f7 c5 !lenco', 'Entrei na fila e fiz tudo: o túnel, a cobra, a chuva. No “é mentira” eu acreditei e fui embora. Vieram me buscar.', '🌽|Dancei quadrilha até o “é mentira”'],
  ['Ganhar na pescaria', 'f4 c5 b3 !lenco', 'Pus a cabeça dentro da areia e tirei um peixe de papelão. Valia um pente. O pente está comigo.', '🎣|Ganhei um pente na pescaria'],
  ['Dormir perto do fogo', 'c6 !lenco', 'Deitei onde esquenta sem queimar. É um lugar pequeno. Veio um velho, depois um menino, depois {oG}. Coube.']
]);
E('copa', { a: [1.5, 14], w: 2, sea: [2], at: '!caminhao', se: c => (c.y0 + Math.floor((c.s0 + c.s) / 4)) % 4 === 2 }, '📣', 'A rua verde e amarela', 'Pintaram o chão, penduraram fita e puseram uma televisão na calçada. Todos vestiram a mesma camisa. Em mim também.', [
  ['Assistir com eles', 'f4 c7 b4', 'Ficaram noventa minutos em volta da caixa. Gritaram com ela, rezaram para ela, uma senhora virou de costas para ela. No fim todo mundo se abraçou e caiu muito amendoim.'],
  ['Atravessar na frente bem na hora', 'f8 c2', 'Passei na frente da televisão. Durou um segundo. Foi o segundo do gol. Agora, quando o time perde, me chamam para passar de novo.', '📣|Tapei o gol e virei talismã'],
  ['Uivar com a corneta', 'f5 c4', 'Respondi a todas as cornetas da rua, uma por uma. Não venceram. Desistiram lá pelas duas da manhã.']
]);
E('barbeiro', { a: [1, 13], w: 2, at: 'B' }, '🚿', 'O dia da tosa', 'Uma moça montou uma mesa na praça, com uma maquininha que ronca, e disse que era de graça. Uma fila de cachorro. Todos olhando para o chão.', [
  ['Deixar', 'c3 f4', 'Ela tirou de mim um cachorro inteiro, só de pelo. Ele ficou no chão. Fui embora leve e com vento em lugares novos.'],
  ['Deixar só a metade', 'f7 c4', 'Levantei na metade e fui viver a minha vida. De um lado sou verão, do outro sou inverno. Dá certo o ano todo.', '🚿|Passei um mês com metade da tosa'],
  ['Trazer {oL} para a frente da fila', 'c4 p6 f3', 'Cedi a vez {proL}. A máquina viu tanta coisa para fazer que ficou sem bateria.', { se: c => c.po.st >= 1 }]
]);
E('apagao', { a: [1, 15], w: 2 }, '🔦', 'Acabou a luz', 'A cidade apagou de uma vez. Ouvi todo mundo dizer a mesma palavra feia, ao mesmo tempo, em todas as casas. Para mim não mudou nada.', [
  ['Guiar as pessoas', 'f7 c5', 'Fui na frente, encostando. Levei uma senhora até o portão, um rapaz até a escada e um homem até a geladeira. Ele já ia para lá.', '🔦|Guiei uma rua inteira no escuro'],
  ['Sentar com quem saiu na calçada', 'c9 f2', 'Todo mundo pôs cadeira na rua. Conversaram, olharam para cima, alguém trouxe bolo. Quando a luz voltou, uma pessoa disse “ah, que pena”. Fui eu que quis dizer.'],
  ['Visitar as geladeiras', 'b13', 'Tudo descongela para alguém. Foi uma noite de muitas portas abertas e pouca pergunta.']
]);
E('selfie', { a: [1, 14], w: 2, at: 'B praia', se: c => c.fa >= 25 }, '📱', 'Uma fila para mim', 'Uma moça ajoelhou, encostou a cabeça na minha e esticou o braço. Depois veio outra. Depois tinha fila. Disseram que eu virei figurinha.', [
  ['Atender a fila', 'f8 c3 w:CELULAR', 'Atendi trinta e sete pessoas. Fiz a mesma cara nas trinta e sete. Parece que é por causa dela que elas vêm.', '📱|Virei figurinha de conversa'],
  ['Cobrar', 'f5 b10 w:CELULAR', 'Sentei do lado do carrinho de cachorro-quente e só olhava para a câmera depois da salsicha. Ninguém achou caro.'],
  ['Mostrar o rabo', 'f7 c4 w:CELULAR', 'Quando levantavam a pedra, eu virava. A figurinha mais usada é essa. Mandam nas segundas-feiras.', '📱|Virei figurinha, do lado de trás']
]);
E('dono_doente', { a: [2.5, 15], w: 3, at: '*', se: c => VB.laco(c) >= 40 }, '🤒', '{OD} não levantou', 'Passou da hora e {oD} não levantou. O cheiro {deleD} mudou de noite: ficou quente e azedo. Eu soube antes do termômetro.', [
  ['Chamar alguém', 'd14 c8 f6', 'Fui na porta mais perto e lati até a pessoa vir, puxando pela roupa, voltando, puxando. Depois de meia hora entenderam. O médico disse que foi por pouco. Eu disse isso primeiro.', '🤒|Chamei ajuda quando {oD} não levantou'],
  ['Deitar em cima do pé', 'd15 c9', 'Fiquei em cima do pé {deleD} dois dias. Só saí para fazer xixi, correndo. No terceiro dia o pé se mexeu e pediu café.', '🤒|Dois dias em cima do pé {doD}'],
  ['Trazer a minha comida', 'd13 c7 b-5', 'Trouxe a minha comida, um caroço de cada vez, e pus na beira do travesseiro. {OD} riu tanto que tossiu, e tossiu tanto que levantou.']
]);
E('cemiterio', { a: [4, 15], w: 1.5, at: 'B' }, '🌿', 'O jardim das pedras', 'Tem um jardim murado onde as pessoas deixam flor na frente de uma pedra e conversam com ela. A pedra não responde, mas elas voltam no domingo.', [
  ['Sentar do lado de quem está sozinho', 'c9 f3', 'Sentei do lado de um velho. Ele me contou quem era a pedra. Fazia um bolo de fubá muito bom. Voltamos juntos até o portão.', '🌿|Faço companhia no jardim das pedras'],
  ['Dormir na sombra', 'c5', 'Dormi na sombra de um anjo. Aqui ninguém me pede para sair. O coveiro me chama de Vivo.', { fx: c => VB.nome(c, 'Vivo', 'do coveiro') }],
  ['Comer as flores', 'b2 f2', 'Comi uma. Tem gosto de sala de visita. A dona da pedra não se incomodou. A filha dela, um pouco.']
]);
E('mercado', { a: [0.8, 12], w: 2, at: 'B' }, '🛒', 'O corredor das carnes', 'O segurança foi ao banheiro. A porta abriu. No fundo, no corredor sete, tem uma parede inteira de carne com uma luz em cima.', [
  ['Ir direto', [[1, 'b16 f7', 'Fui direto, peguei uma bandeja e saí pelo caixa rápido. Menos de dez volumes. Tem vídeo, mas eu saí bem.', '🛒|Passei pelo caixa rápido com uma picanha'], [1, 'b2 f4', 'Escorreguei no piso encerado do corredor três e só parei no quatro, no meio dos iogurtes. Não era o meu setor.', '🛒|Conheci os iogurtes deslizando']]],
  ['Sentar e esperar que ofereçam', 'b9 c3 f3', 'Sentei na frente do balcão, bem na linha. O açougueiro cortou, pesou, olhou para os dois lados e errou o lixo de propósito.'],
  ['Seguir uma criança com biscoito', 'b8 c4', 'O carrinho ia devagar e chovia biscoito. Fui embaixo dele por quatro corredores, como um peixe daqueles que acompanham tubarão.']
]);

// ======================================================================
// RUA
// ======================================================================
E('jantas', { a: [1, 13], w: 5, at: 'rua', se: c => !c.fl.jantas }, '🍽️', 'A reunião', 'As três casas onde eu janto se encontraram na fila da padaria e começaram a me descrever.', [
  ['Chegar com cara de fome', 'b15 f6 +jantas', 'Cheguei no meio da conversa com a barriga encolhida. Cada uma acusou as outras duas de não me dar nada. Naquele dia jantei quatro vezes.', '🍽️|Três casas descobriram que eu jantava nas três'],
  ['Passar reto', 'b8 f7 +jantas', 'Passei reto, como um cachorro parecido comigo. Não adiantou. Fizeram uma escala: segunda no 12, terça no 20. Agora eu tenho planilha.', '🍽️|Meus jantares viraram planilha'],
  ['Escolher uma', 'c9 b5 f2 +jantas', 'Escolhi a do 12, onde a moça senta no chão para me ver comer. As outras duas continuaram pondo o pote. Por via das dúvidas, passo lá.']
]);
E('marquise', { a: [0.8, 14], w: 6, at: 'rua', sea: [1, 2] }, '🧣', 'A marquise', 'Fez muito frio. Embaixo da marquise do banco dorme um homem chamado Sebastião. Ele tem um cobertor. Quando me viu, levantou uma ponta.', [
  ['Entrar', 'c11 b3 +seb @seb2:5', 'Entrei. Ele esquentou as minhas costas e eu esquentei os pés dele. De manhã dividiu o pão em dois e trocou os pedaços, porque o meu estava menor.', '🧣|Dividi um cobertor com o Sebastião'],
  ['Trazer ajuda', 'f7 c8 +seb @seb2:4', 'Fui buscar a moça do sopão pela manga. Ela veio, viu e voltou com sopa, meia e um cobertor a mais. Sobrou ponta para nós três.', '🧣|Trouxe a moça do sopão para o Sebastião'],
  ['Deitar do lado do vento', 'c9 f2 +seb @seb2:5', 'Deitei na beirada, do lado de onde vinha o vento. Foi uma noite comprida e ninguém mexeu com ele.', '🧣|Fiquei do lado do vento']
]);
E('adocao', { a: [0.5, 12], w: 3, at: 'rua posto facul estadio praia', se: c => !c.fl.adoc && c.s >= 5 }, '🏠', 'Um portão aberto', 'Uma família abriu o portão, pôs um pote no chão e deu três passos para trás. O pote era novo. Ainda tinha a etiqueta.', [
  ['Entrar', '>familia c10 +adoc w:CASA', 'Entrei para ver. Vi a cozinha, o quintal e um tapete. Quando lembrei de sair, já era de noite e alguém tinha posto um cobertor em cima de mim.', '🏠|Entrei num portão para ver e fiquei'],
  ['Comer e voltar', 'b9 f3 c2 +adoc', 'Comi tudo, lambi a etiqueta e voltei para o meu serviço. Eles deixam o portão encostado. Ficou combinado assim, sem ninguém falar.'],
  ['Sentar bem na linha', 'c5 f2 +adoc', 'Sentei no meio do portão, com a frente dentro e o rabo fora. Fiquei assim até chover. Choveu só na metade de trás. Fui atrás dela.']
]);
E('dono', { a: [1.5, 12], w: 4, at: 'rua' }, '⚖️', 'De quem é esse cachorro', 'Dois homens discutiram na calçada por minha causa. Um disse que eu era dele. O outro disse que eu era dele. Juntou gente, e apareceram mais três donos.', [
  ['Sentar no pé de um', 'c5 f3 d5', 'Sentei no pé {doD}, que nem estava na conversa. Acabou a discussão. {OD} ficou olhando para o próprio pé, sem poder sair dali.'],
  ['Ir embora no meio', 'f7 c4', 'Fui embora no meio. Da esquina ainda dava para ouvir. Decidiram que eu sou do bairro. Eu já tinha decidido que o bairro é meu, então ficou bom para todos.', '⚖️|Cinco donos discutiram por mim. Fui embora'],
  ['Deitar de barriga para cima', 'f5 c6', 'Deitei de barriga para cima no meio da roda. Ninguém consegue sustentar uma opinião vendo aquilo. Os cinco se abaixaram.']
]);
E('sopa', { a: [2, 14], w: 3, at: 'rua', se: c => c.fa >= 20 }, '👕', 'A camisa do bairro', 'Fizeram uma camisa com a minha cara para ajudar a pagar uma cirurgia. Não sabia que eu estava tão grande por dentro da camisa.', [
  ['Usar a minha', 'f8 c5', 'Me puseram uma também. Eu com uma camisa de mim. Um cachorro da rua de cima perguntou quem era.', '👕|Vesti uma camisa com a minha cara'],
  ['Ir com quem precisava da cirurgia', 'c10 f6', 'Era a menina do 30. Fui na porta do hospital no dia e fiquei. Ela saiu andando devagar, com a minha cara na roupa.', '👕|Esperei a menina do 30 na porta do hospital'],
  ['Roer a gola', 'f4 c3', 'Roí uma gola. Disseram que aquela vale mais, porque tem a minha assinatura. Roí mais onze.']
]);

// ======================================================================
// FAMÍLIA
// ======================================================================
E('sozinho', { a: [0.3, 6], w: 5, at: 'familia' }, '🚪', 'Todos de sapato', 'Todo mundo pôs sapato ao mesmo tempo. Disseram «!JÁ !VOLTO» e a porta fechou. O barulho do carro foi ficando pequeno até acabar.', [
  ['Esperar na porta', 'c5 d5 w:JAVOLTO', 'Esperei na porta. Passaram onze carros que não eram. O décimo segundo era. Fiz festa como se fosse surpresa, para ninguém ficar sem graça.'],
  ['Conversar com o sofá', 'c3 d-3 w:SOFA', 'Fui conversar com o sofá. Ele não respondia, então procurei lá dentro. É espuma até o fundo.', '🛋️|Procurei uma pessoa dentro do sofá'],
  ['Cantar', 'f4 c4 w:JAVOLTO', 'Cantei a tarde inteira. O vizinho do lado acompanhou batendo na parede. Nunca no tempo certo.']
]);
E('portao', { a: [1, 11], w: 4, at: 'familia', se: c => !c.fl.fugi && c.s >= 6 }, '🔓', 'Ninguém segurando', 'O portão ficou aberto. Do lado de fora estava a rua inteira, de ponta a ponta, e ninguém segurando.', [
  ['Ir só até a esquina', '>rua @cartaz:1 +fugi c-3', 'Fui só até a esquina. Depois até a outra. As esquinas não acabam, e cada uma cheira melhor que a anterior. Quando olhei para trás, a casa não estava mais no lugar.', '🔓|Fui só até a esquina e não achei a volta'],
  ['Avisar', 'd11 c6 +fugi', 'Sentei na frente do portão e lati até virem fechar. {OD} me abraçou com muita força. Eu só queria que fechassem. Estava ventando.', '🔓|O portão ficou aberto e eu fiquei dentro'],
  ['Dar uma volta e voltar para o jantar', 'c6 f3 b2', 'Dei a volta no quarteirão, cumprimentei quem precisava e voltei na hora do pote. Ninguém ficou sabendo. Estou contando agora.']
]);
E('cartaz', { fi: 1, at: 'rua', se: c => c.fl.fugi && !c.fl.achado }, '📄', 'O cartaz', 'Em todos os postes tem um papel com um cachorro igual a mim. Embaixo, umas letras grandes e o cheiro {doF}. Esse aí deve estar muito perdido.', [
  ['Ajudar a procurar', '>familia c12 f7 +achado', 'Passei dois dias procurando o cachorro do cartaz. Fui em tudo que é canto. Uma senhora olhou para o papel, olhou para mim e pegou o telefone. Acho que encontraram, porque {oF} chegou chorando de alegria.', '📄|Ajudei a procurar o cachorro do cartaz'],
  ['Seguir o cheiro de poste em poste', '>familia c14 d15 +achado', 'O cheiro {doF} estava em cada poste, um depois do outro, e o último era em frente de casa. {OF} abriu a porta, sentou no chão e não disse nenhuma palavra que eu conheça.', '📄|Voltei para casa lendo os meus cartazes'],
  ['Deixar recado embaixo', 'c-4 f5', 'Deixei um recado embaixo de cada papel: estou bem, jantei, a rua é maior do que parece. Espero que leiam.', '📄|Respondi os meus próprios cartazes']
]);
E('churrasco', { a: [0.5, 14], w: 4, at: 'familia posto bombeiro rua' }, '🍖', 'Fogo de propósito', 'Acenderam fogo de propósito e puseram carne em cima. Um homem de avental manda em tudo. Ele já me viu.', [
  ['Suspirar do lado da grelha', 'b13 d2 w:DOMINGO', 'Suspirei a cada dois minutos, virando só um pouco a cabeça. No quarto suspiro caiu uma costela. No sexto, outra. É um serviço de paciência.'],
  ['Levar a linguiça', [[3, 'b18 f6 w:LARGA', 'Levei a linguiça inteira, com todos os elos. Passei pela sala, pelo corredor e pela visita. Quando gritaram «LARGA», o último elo ainda estava na cozinha.', '🍖|Levei um metro e meio de linguiça pela sala'], [2, 'b5 c-1 w:LARGA', 'Peguei uma ponta. A outra ponta estava com o homem do avental. Esticou, esticou, e eu fiquei com o gosto.']]],
  ['Escolher um pé', 'b9 c5 w:DOMINGO', 'Escolhi o pé de quem falava mais com o garfo na mão. Choveu farofa a tarde toda.']
]);
E('bebe', { a: [2, 11], w: 4, at: 'familia' }, '👶', 'A pessoa embrulhada', 'Voltaram da rua com uma pessoa do tamanho de um frango, embrulhada num pano. Todo mundo falava fino. Fiquei quarenta minutos sem ninguém olhar para mim.', [
  ['Deitar embaixo do berço', 'c9 f2 +bebe @bebe2:6', 'Deitei embaixo da cama dela. Ela chora, eu aviso, eles vêm, eu confiro. Trabalhamos por turno. O da noite é meu.', '👶|Assumi o turno da noite de uma pessoa embrulhada'],
  ['Trazer um chinelo', 'c7 +bebe @bebe2:6', 'Pus um chinelo do lado dela. Acharam que era bagunça e devolveram. Trouxe outro, maior. Ela segurou.'],
  ['Ficar de mal', 'c4 +bebe @bebe2:6', 'Fiquei de costas para a casa inteira. Durou até ela espirrar. Fui ver.']
]);
E('mudanca', { a: [2, 12], w: 3, at: 'familia' }, '🚚', 'A casa nas caixas', 'Puseram a casa dentro de umas caixas e as caixas dentro de um caminhão. O quintal não coube. Ninguém avisou o quintal.', [
  ['Entrar no caminhão', 'c5 d4', 'Entrei e deitei em cima do tapete, para ele não estranhar. A casa nova fica no alto, e a gente sobe por um quartinho que muda de lugar sozinho.', '🚚|A casa mudou de lugar. Fui com o tapete'],
  ['Me despedir do quintal', 'c7', 'Passei em cada canto e deixei um recado. O próximo cachorro vai saber onde bate sol, quem joga osso por cima do muro e que a torneira pinga.', '🚚|Deixei instruções para o próximo cachorro'],
  ['Buscar o que é meu', 'c9 d5', 'Corri, desenterrei {E} e entrei no carro com terra até a orelha. {OD} abriu a boca para dizer NÃO e não disse.', '🚚|Mudei de casa levando {E}', { se: c => c.en && !c.en.fora, fx: c => { c.en.l = 'num vaso da varanda'; } }]
]);
E('mesa', { a: [1, 13], w: 3, at: 'familia', sea: [3, 0] }, '🍗', 'A ave grande', 'Puseram na mesa uma ave do tamanho da pessoa embrulhada. Vieram parentes. Um tio falou alto, uma tia saiu para o quintal, e a ave ficou sozinha.', [
  ['Uma coxa', 'b13 f3 w:QUEMFEZ', 'Tirei uma coxa com cuidado e virei a ave para o lado inteiro. Quando descobriram, o tio e a tia já estavam brigados por outra coisa e cada um achou que tinha sido o outro.', '🍗|Uma coxa sumiu e o tio levou a culpa'],
  ['Ir ver a tia', 'c9 b3', 'Fui para o quintal. A tia chorava com o copo na mão. Encostei. Ela me contou do tio. Concordei com tudo e levei um pedaço de torta por isso.'],
  ['Deitar embaixo da mesa', 'b9 c5', 'Deitei embaixo da mesa, onde a família é mais sincera. Vi dois pés que se chutam e dois que se procuram. E caiu farofa.']
]);

// ======================================================================
// POSTO
// ======================================================================
E('funcionario', { a: [0.8, 13], w: 5, at: 'posto' }, '🧢', 'Foto na parede', 'Tem uma parede com fotos de quem trabalha aqui. Hoje {oD} me sentou numa cadeira, pôs um boné em mim e fez um barulho com a pedra lisa.', [
  ['Ficar sério', 'f7 c4 d5 !bone', 'Estou na parede, entre o gerente e o extintor. Embaixo da foto tem umas letras. {OD} leu para mim: “segurança do mês”. O mês foi passando e ninguém trocou.', '🧢|Fui funcionári{o} do mês do posto por vários meses'],
  ['Lamber na hora', 'f6 c6 d4 !bone', 'A foto é a minha língua. Atrás dela dá para ver que tem um cachorro. Os clientes tiram foto da foto.', '🧢|A foto oficial é a minha língua'],
  ['Olhar para a vitrine dos salgados', 'b7 f4 !bone', 'Na foto eu estou olhando para fora, com muita esperança. Dizem que vendeu mais coxinha.']
]);
E('madrugada', { a: [1, 13], w: 4, at: 'posto' }, '🌃', 'Três e quinze', 'De madrugada um homem entrou na loja com a mão dentro do casaco. {OD} ficou branc{D:o|a}. O homem cheirava a medo, mais do que {oD}.', [
  ['Latir do jeito grave', 'f9 c5 d14', 'Usei o latido de cachorro grande, que eu guardo no fundo. O homem saiu correndo e deixou cair o que tinha no casaco: uma banana. Comi a prova.', '🌃|Assustei um ladrão com o latido grave'],
  ['Deitar em cima do pé dele', 'f7 c9 d10', 'Deitei no pé dele e soltei o peso. Ele olhou para baixo, tirou a mão do casaco e começou a chorar. {OD} fez um café para os dois. Ele voltou no outro mês, para pagar o café.', '🌃|Deitei no pé de um ladrão e ele desistiu'],
  ['Apertar o botão vermelho', 'f8 c4 d12', 'Vi {oD} olhando para um botão embaixo do balcão. Pulei em cima. Chegou um carro com luz em dois minutos. Me chamaram de herói. Eu tinha visto uma mosca no botão.', '🌃|Salvei o posto atrás de uma mosca']
]);
E('esquecido', { a: [1, 13], w: 4, at: 'posto' }, '🧸', 'O ônibus foi, a criança ficou', 'O ônibus de excursão foi embora. Na porta do banheiro sobrou um menino com um boné escrito com o nome do ônibus.', [
  ['Correr atrás do ônibus', 'f10 c5', 'Corri na pista, do lado da janela do motorista, até ele olhar para baixo. Contaram as crianças. Uma professora ficou da cor do sal.', '🧸|Fiz um ônibus voltar para buscar um menino'],
  ['Sentar com o menino', 'c9 f5 b4', 'Sentei do lado dele. Dividiu comigo um saco de salgadinho, igualzinho, um para cada. Quando o ônibus voltou, ele perguntou se podia ficar.', '🧸|Fiz companhia para um menino esquecido'],
  ['Buscar {oD}', 'd7 c5 f4', 'Puxei {oD}. {EleD} ligou para alguém, pôs o menino atrás do balcão e deixou ele apertar os botões da máquina. Foi o melhor passeio da excursão.']
]);
E('caronap', { a: [1, 11], w: 5, at: 'posto rua praia', se: c => !c.fl.car1 }, '🚛', 'Uma porta alta', 'Um caminhão parou para dormir. De manhã a porta ficou aberta, lá no alto, e uma voz disse «VEM, se quiser». Tinha um pano velho em cima do banco, do meu tamanho.', [
  ['Subir', '>caminhao c8 +car1 w:VEM', 'Subi. O caminhão ligou e tudo começou a andar para trás: as bombas, as casas, a rua. Eu fiquei parad{o}. Eles é que foram embora.', '🚛|Subi num caminhão e o mundo andou para trás'],
  ['Ficar olhando ir', 'c3 +car1', 'Fiquei. O caminhão ficou pequeno e depois virou barulho. Toda vez que passa um igual, eu levanto a cabeça.'],
  ['Subir, comer o lanche e descer', 'b10 +car1 f2', 'Subi, vi, comi o que tinha no porta-luvas e desci pela outra porta. Muito boa a casa. Desejei boa viagem.']
]);
E('oleo', { a: [0.8, 12], w: 3, at: 'posto' }, '🛢️', 'Preto por fora', 'Tinha uma bacia com um líquido grosso embaixo de um carro. Olhei dentro e vi um cachorro escuro. Fui falar com ele.', [
  ['Entrar com o focinho', 'f5 c3', 'Fiquei com a cara preta por uma semana. Três clientes perguntaram do cachorro novo. Um deles gostava mais do antigo.'],
  ['Cair dentro', 'f8 c1 w:BANHO', 'Caí inteir{o}. Deixei a minha marca em catorze carros, num pão e num padre. O banho levou dois dias e um detergente que tem um pato no desenho.', '🛢️|Fui pret{o} por dois dias'],
  ['Chamar {oD}', 'd6 c4 f2', 'Lati até {oD} vir. {EleD} tirou a bacia dali e disse que alguém podia escorregar. Eu estava preocupad{o} era com o cachorro.']
]);

// ======================================================================
// FACULDADE
// ======================================================================
E('cracha', { a: [0.8, 12], w: 8, at: 'facul', se: c => !c.lk.crac }, '🪪', 'O crachá', 'Agora só entra quem tem um cartão no pescoço. {OD} me barrou na porta, muito séri{D:o|a}. Depois tirou um cartão do bolso. Tinha a minha cara.', [
  ['Usar no peito', 'f8 c8 d6 !crac', 'No cartão está escrito “{N}, comunitári{o}”. Eu passo e a catraca abre. Os alunos passam e a catraca pensa.', '🪪|Ganhei crachá da faculdade'],
  ['Roer o cantinho', 'f6 c6 d4 !crac', 'Roí o canto do cartão, para ficar com cara de veterano. {OD} fez o segundo em plástico duro. Roí também. Fui aceit{o} na categoria.', '🪪|Roí meu crachá até ficar veteran{o}'],
  ['Entrar pela janela, como sempre', 'f5 c5 !crac', 'Aceitei o cartão, agradeci e entrei pela janela. É bonito ter documento. Não precisa usar toda hora.', '🪪|Tenho crachá e entro pela janela']
]);
E('tcc', { a: [1, 13], w: 5, at: 'facul' }, '📎', 'O papel grosso', 'Uma moça sentou no chão do corredor com um monte de papel no colo. Cheirava a café de ontem. Disse que ia desistir. Disse para mim, porque não tinha mais ninguém.', [
  ['Deitar em cima do papel', 'c9 f5', 'Deitei em cima do trabalho. Ela tentou tirar, não conseguiu e começou a rir. Depois leu para mim, em voz alta. Na página vinte achou o erro. Na página quarenta eu dormi.', '📎|Ouvi um trabalho de conclusão inteiro'],
  ['Ir na apresentação', 'f8 c7', 'No dia, sentei na primeira fila. Quando fizeram a pergunta difícil, bocejei. Ela respondeu olhando para mim. Nota máxima. Meu nome está na página dos agradecimentos.', '📎|Estou nos agradecimentos de um trabalho'],
  ['Comer a capa', 'b2 f4 c4', 'Comi a capa. Ela me olhou, olhou o resto e disse que a capa era mesmo a pior parte.']
]);
E('trote', { a: [0.8, 12], w: 4, at: 'facul', sea: [0, 1] }, '🎨', 'Gente colorida', 'Chegou gente nova com cheiro de casa de mãe. Os antigos jogaram tinta neles e riram. Eu estava no meio, por hábito.', [
  ['Me sacudir no meio da roda', 'f9 c5 w:CALOURO', 'Me sacudi. Agora está todo mundo colorido, os novos e os antigos. Acabou a diferença. Começou a festa.', '🎨|Pintei os veteranos com uma sacudida'],
  ['Ficar com quem não riu', 'c10 k0 w:CALOURO', 'Tinha um rapaz azul que não riu. Foi sentar longe. Fui também. Ele me contou de uma cidade pequena, de uma mãe e de um cachorro. Em junho ele já tinha amigos. Continuou dividindo o almoço comigo.', '🎨|Sentei com o calouro azul'],
  ['Pedir moeda no sinal com eles', 'f6 b8 w:CALOURO', 'Fui para o sinal com eles. Eu rendia mais que os outros. Com o dinheiro compraram bebida. A minha parte veio em coxinha.']
]);
E('ossos', { a: [0.8, 11], w: 4, at: 'facul' }, '🦴', 'O laboratório de anatomia', 'Esqueceram uma porta aberta. Lá dentro tinha um osso. Do lado do osso tinha outro. Estavam todos os ossos, montados, em pé, sorrindo.', [
  ['Levar um', 'f9 c6', 'Escolhi o da perna. Corri o campus inteiro com doze alunos de medicina atrás. Na prova seguinte, todos sabiam o nome daquele.', '🦴|Levei um fêmur para passear'],
  ['Sentar e admirar', 'c7 f3', 'Sentei na frente e olhei com respeito. O professor me encontrou de manhã e disse que, em trinta anos, nunca viu alguém tão interessado.', '🦴|Passei uma noite no laboratório de anatomia'],
  ['Latir para ele', 'f5 c3', 'Lati. Ele não parou de sorrir. Lati mais. Nada. É o segurança mais calmo que eu já conheci.']
]);
E('reitoria', { a: [1.5, 13], w: 4, at: 'facul' }, '📜', 'Fica proibido', 'Puseram um papel na porta. Os alunos leram e ficaram bravos. Um deles se abaixou e me explicou: a partir de segunda, não pode cachorro.', [
  ['Ir falar com quem escreveu', 'f9 c5', 'Subi até a sala do tapete. Um homem de gravata assinava papéis. Pus o queixo no joelho dele. Ele assinou mais dois, parou, e o terceiro foi para desfazer o primeiro.', '📜|Revoguei uma portaria com o queixo'],
  ['Deixar os alunos resolverem', 'f10 c6', 'Na segunda, duzentos alunos vieram com focinho de papel. Ninguém sabia qual era o cachorro. Entrei no meio.', '📜|Duzentos alunos usaram focinho por minha causa'],
  ['Ficar do lado de fora da linha', 'f5 c4 b6', 'Sentei do lado de fora do portão, a um centímetro da proibição. Tiveram que passar por mim com dó e com lanche. Durou três dias.']
]);
E('formatura', { a: [3.5, 14], w: 5, at: 'facul', se: c => c.s - (c.ch.facul || 0) >= 10 }, '🎓', 'Os de roupa preta', 'Os que chegaram com cheiro de casa de mãe agora estão de roupa preta comprida e chapéu quadrado. Vieram me buscar na portaria, em grupo.', [
  ['Vestir a roupa também', 'f9 c7 !chap', 'Me puseram um chapéu quadrado com elástico. Chamaram o meu nome no microfone. Subi, recebi um canudo e roí. Não tinha nada dentro. Os outros disseram que era isso mesmo.', '🎓|Me formei. O canudo é oco'],
  ['Passar de colo em colo', 'c11 f4', 'Passei de colo em colo. Um por um disseram no meu ouvido uma coisa que não disseram para os outros. Depois foram embora. Em fevereiro vêm mais.', '🎓|Uma turma inteira se despediu no meu ouvido'],
  ['Pegar um chapéu no ar', 'f7 c5', 'Jogaram os chapéus para cima, todos ao mesmo tempo. É a melhor ideia que já tiveram aqui. Peguei sete.']
]);

// ======================================================================
// ESTÁDIO
// ======================================================================
E('invasao', { a: [0.8, 12], w: 6, at: 'estadio' }, '⚽', 'Portão do campo aberto', 'Dia de final. Estádio cheio. O portãozinho do campo ficou encostado. A bola vinha rolando para o meu lado, sozinha.', [
  ['Levar a bola', 'f12 c6', 'Peguei a bola e fui. Passei por sete, contando o homem do apito. Entrei no gol com bola e tudo. Não valeu, mas foi o único da partida.', '⚽|Fiz o único gol de uma final'],
  ['Sentar na marca do pênalti', 'f9 c5', 'Sentei na pintinha branca, que é o lugar com a melhor vista. O jogo parou quatro minutos. Me tiraram no colo, com aplauso para mim e vaia para quem me tirou.', '⚽|Parei uma final por quatro minutos'],
  ['Tirar a bola em cima da linha', 'f13 c4', 'A bola ia entrar no gol do nosso lado. Não entrou. Eu estava lá, deitad{o}. O outro time reclamou muito. Está na regra: não tem nada sobre cachorro.', '⚽|Salvei um gol em cima da linha']
]);
E('mascote', { a: [1, 13], w: 5, at: 'estadio' }, '🦸', 'Um cachorro de dois metros', 'Contrataram um cachorro de dois metros. Anda em pé, acena e tem a cabeça enorme. Tem um homem dentro. Ninguém mais parece notar.', [
  ['Avisar todo mundo', 'f7 c3', 'Puxei o rabo dele até a cabeça cair. Apareceu o homem, suado. Um menino chorou. Depois me pediu um autógrafo.', '🦸|Desmascarei um cachorro de dois metros'],
  ['Trabalhar com ele', 'f9 c6', 'Fizemos dupla. Ele acena, eu durmo. No intervalo ele tira a cabeça e divide a água comigo. Diz que lá dentro faz cinquenta graus. Eu nunca tirei a minha.', '🦸|Fiz dupla com o mascote'],
  ['Dormir dentro da cabeça', 'f5 c6', 'Achei a cabeça sozinha no vestiário. É a melhor casa em que já morei: tem dois olhos para olhar para fora. Só devolvi no apito.']
]);
E('apito', { a: [0.8, 12], w: 4, at: 'estadio' }, '🟥', 'O barulhinho', 'Entendi o truque do homem do apito: a força dele está num barulhinho que ele carrega pendurado. Ele deixou em cima do banco.', [
  ['Levar o barulhinho', 'f9 c5', 'Levei. O segundo tempo foi apitado com dois dedos na boca. Ainda tenho. Quando eu respiro perto, ele fala.', '🟥|Fiquei com o apito do juiz'],
  ['Engolir', 'f7 c2 l-1', 'Engoli. Por dois dias, cada vez que eu corria, paravam todos. A moça do jaleco disse para esperar. Esperamos. Era falta minha, sem dúvida.', '🟥|Apitei por dois dias, por dentro'],
  ['Devolver na mão dele', 'c7 f4', 'Levei até a mão dele. Ele agachou, coçou a minha orelha e disse que eu era o primeiro aqui que tratava ele bem. Fiquei com pena. Na hora do jogo passou.']
]);
E('queda', { a: [2, 14], w: 4, at: 'estadio' }, '🌧️', 'Quarenta pessoas', 'O time caiu. Não sei de onde. No jogo seguinte choveu, e nas vinte mil cadeiras tinha quarenta pessoas.', [
  ['Sentar com as quarenta', 'c10 f6', 'Subi a arquibancada e sentei no meio delas. A gente se juntou embaixo de uma lona. Perdemos de novo. No outro sábado éramos quarenta e uma, porque uma trouxe a mãe.', '🌧️|Fui um dos quarenta'],
  ['Entrar com o time', 'f8 c7', 'Entrei na frente do time, sozinh{o}, no campo molhado. As quarenta gritaram como doze mil. O capitão disse que correu por vergonha de mim.', '🌧️|Entrei na frente do time no pior ano'],
  ['Ficar com {oD} na lavanderia', 'd12 c7', '{OD} passou a tarde lavando a camisa de um time que caiu, com a mesma força de quando era campeão. Fiquei em cima do pé {deleD}. Camisa limpa não sabe o resultado.', '🌧️|Lavamos a camisa do mesmo jeito']
]);
E('goleiro', { a: [1, 13], w: 4, at: 'estadio' }, '🧤', 'O pé do outro', 'Pênalti no último minuto. O goleiro olhou para mim, atrás do gol. Eu conheço o batedor. Ele me dá presunto com a mão direita.', [
  ['Olhar para a direita', [[1, 'f11 c6', 'Olhei para a direita. O goleiro pulou para a direita. A bola também. Ganhei uma luva, que é a melhor coisa que já roí.', '🧤|Peguei um pênalti com o olhar'], [1, 'f5 c1', 'Olhei para a direita. O goleiro foi. A bola não. Descobri que com o pé ele é canhoto. Ninguém me culpou em voz alta.']]],
  ['Latir na hora do chute', 'f8 c4', 'Lati bem na hora. O batedor chutou na lua. Não foi bonito. Foi um a zero.', '🧤|Lati e o batedor chutou na lua'],
  ['Coçar a orelha', 'f4 c4', 'Eu estava com coceira. O goleiro entendeu que era para ficar parado no meio. Ficou. A bola veio nele. Agora toda semana ele me pergunta coisas.']
]);

// ======================================================================
// BOMBEIROS
// ======================================================================
E('busca', { a: [1, 12], w: 6, at: 'bombeiro' }, '🔦', 'Procurando alguém', 'Choveu muito e uma parte do morro desceu. Todo mundo procura com lanterna, em silêncio. {OD} abriu a mão perto do meu focinho. Tinha uma meia pequena.', [
  ['Procurar pelo cheiro da meia', 'f14 c10 d8 !capa', 'Era lama, telha, fogão, lama. E embaixo de uma porta, a meia. Lati uma vez só. Cavaram com a mão. Ela saiu piscando, com um pé descalço. O pé estava bem.', '🔦|Achei uma menina pelo cheiro da meia'],
  ['Ficar com quem espera', 'c12 f6 !capa', 'Tinha uma mulher parada na chuva com a outra meia na mão. Encostei nela. Quando gritaram “achamos”, ela caiu sentada em cima de mim. Aguentei.', '🔦|Esperei com a mãe até gritarem “achamos”'],
  ['Pedir silêncio', 'f11 c8 d6 !capa', 'Lati forte e parei. Todo mundo parou junto. No silêncio deu para ouvir um barulhinho. Não fui eu que achei. Fui eu que calei o resto.', '🔦|Fiz um morro inteiro ficar em silêncio']
]);
E('resgategato', { a: [1, 13], w: 5, at: 'bombeiro', se: c => c.ga.st >= 1 }, '🌳', 'Chamado: gato na árvore', 'Fomos com o caminhão grande, a escada e a sirene. No último galho estava {oG}. {EleG} me viu lá embaixo e virou a cara.', [
  ['Latir as instruções', 'f6 g10 c5', 'Lati o que tinha que ser feito. {OG} desceu sozinh{G:o|a}, para não me dever nada. Recolheram a escada. No relatório está “gato colaborou”. Não colaborou.', '🌳|Fui de sirene buscar {oG}'],
  ['Fingir que não conheço', 'c4 g6 f3', 'Olhei para o chão. {OG} desceu no colo de um bombeiro, passou por mim e disse uma coisa baixinho. Não vou repetir.'],
  ['Contar para a rua inteira', 'f8 c4 g-6', 'Lati a rua toda até juntar gente. Teve foto. {OG} ficou um mês sem descer do muro. Valeu cada dia.']
]);
E('medalha', { a: [2, 14], w: 5, at: 'bombeiro', se: c => c.fa >= 35 }, '🏅', 'Em fila', 'Puseram todos em fila, com a roupa sem mancha. Um homem cheio de enfeites no peito veio prendendo um enfeite em cada um. Parou em mim e procurou onde prender.', [
  ['Ficar em pé', 'f9 c7 !med', 'Prenderam na coleira. Faz barulho quando eu me coço. Já não consigo surpreender mosca, mas o respeito aumentou.', '🏅|Ganhei uma medalha que faz barulho'],
  ['Lamber o homem dos enfeites', 'f8 c8 !med', 'Lambi do queixo até o olho. A fila inteira ficou séria com muita dificuldade. {OD} teve que tossir por um minuto.', '🏅|Lambi o comandante na cerimônia'],
  ['Dar a minha para {oD}', 'd16 c9 f5', 'Peguei a medalha na boca e pus no pé {doD}. {EleD} não pôs no peito. Pendurou na minha toalha.', '🏅|A medalha está pendurada na minha toalha']
]);
E('escolab', { a: [1, 14], w: 3, at: 'bombeiro' }, '🧯', 'O que fazer com fogo', 'Fomos numa escola ensinar o que se faz quando pega fogo. {OD} fala, o rapaz segura a mangueira e eu demonstro.', [
  ['Deitar e rolar', 'f8 c5', '{OD} disse “deita e rola” e eu deitei e rolei. Trinta crianças deitaram e rolaram. A diretora também. Nunca mais esquecem.', '🧯|Ensinei trinta crianças a deitar e rolar'],
  ['Achar a saída', 'f6 c4 b5', 'Mostrei a saída de emergência. Passa pela cozinha. É a que eu recomendo.'],
  ['Dormir na demonstração', 'f5 c5', 'Dormi. {OD} disse que aquilo era exatamente o que não se deve fazer. Também é preciso alguém para essa parte.']
]);
E('bfogo', { a: [2, 13], w: 4, at: 'bombeiro' }, '🧑‍🚒', 'O que voltou por último', 'Voltaram tarde, pretos de fumaça. O mais novo ficou sentado no estribo do caminhão, com o capacete na mão, olhando para dentro dele.', [
  ['Pôr o focinho dentro do capacete', 'c11 d3', 'Pus o focinho lá dentro, para ver o que ele via. Não tinha nada. Ele riu pelo nariz, encostou a testa na minha e ficou assim até a chaleira apitar.', '🧑‍🚒|Vi com o mais novo o que tinha no capacete'],
  ['Sentar e não fazer nada', 'c10', 'Sentei do lado. Ele falou de uma casa, de uma escada e de um nome. Falou tudo uma vez só. Depois foi dormir, e eu fui na frente.'],
  ['Trazer os outros', 'c8 d6', 'Busquei um por um. Ninguém falou nada. Sentaram no estribo, em fila, e alguém passou um pão. O estribo aguentou.', '🧑‍🚒|Pus o quartel inteiro sentado no estribo']
]);

// ======================================================================
// PRAIA
// ======================================================================
E('tartaruga', { a: [0.8, 14], w: 6, at: 'praia' }, '🐢', 'A areia andou', 'De madrugada a areia começou a andar. Eram umas pedrinhas com patas, saindo de um buraco, uma atrás da outra. Cheiram a começo.', [
  ['Abrir caminho', 'c10 f7', 'Fui na frente, tirando caranguejo do caminho. O mar veio e eu não lati. Deixei ele levar. Contei todas até onde eu sei contar, que é bastante.', '🐢|Escoltei tartarugas até o mar e não lati'],
  ['Chamar as pessoas certas', 'f10 c6', 'Fui acordar a moça da barraca azul, a que mede os bichos. Ela veio de pijama e lanterna. Fizeram uma cerca. Agora eu tenho um colete que brilha.', '🐢|Trabalho com as moças das tartarugas'],
  ['Deitar e olhar', 'c12', 'Deitei e fiquei com a cabeça no chão. Uma subiu na minha pata, descansou e desceu do outro lado. Depois dessa eu demorei para dormir.', '🐢|Uma tartaruga descansou na minha pata']
]);
E('ressaca', { a: [1.5, 14], w: 5, at: 'praia', sea: [1, 2] }, '🌊', 'O mar perdeu a paciência', 'O mar ficou alto e escuro e veio buscar o quiosque. Levou duas mesas, a geladeira do sorvete e o meu buraco preferido.', [
  ['Salvar o que der', 'd13 c7 f5', 'Salvei uma cadeira, um chinelo e o ventilador, que mordeu. {OD} salvou a fotografia da parede. Ficamos na areia, com as coisas em volta, até o sol sair.', '🌊|O mar levou o quiosque. Salvei uma cadeira'],
  ['Latir para o mar', 'f7 c5', 'Lati a noite inteira. De manhã ele estava longe, liso, fingindo que não tinha sido ele. Placar suspenso.', '🌊|Passei uma noite discutindo com o mar'],
  ['Trazer gente para ajudar', 'f9 c7 d8', 'Fui de barraca em barraca. Vieram com pá, martelo e isopor. Em uma semana tinha quiosque de novo, mais torto. O torto fui eu que ajudei a segurar.', '🌊|Ajudei a levantar o quiosque de novo']
]);
E('surfe', { a: [1, 11], w: 5, at: 'praia' }, '🏄', 'A tábua que boia', 'Um rapaz deitou numa tábua, remou com as mãos e ficou em pé em cima do mar. O mar carregou ele no colo até a areia. Quero saber o que ele tem que eu não tenho.', [
  ['Subir na tábua', [[2, 'f12 c8 !ocul', 'Subi. O mar me levantou. Passei por cima dele em pé, com as orelhas para trás, olhando para baixo pela primeira vez. Ficou uns minutos sem vir na minha pata.', '🏄|Fiquei em pé em cima do mar'], [1, 'f8 c4 !ocul', 'Subi. O mar me levantou e me largou. Fui até a areia por dentro da água, cheguei sentad{o} e fiz que era assim mesmo.', '🏄|Surfei por dentro da onda']]],
  ['Buscar a tábua quando ela foge', 'f5 c6 b3', 'Toda vez que ele cai, a tábua foge. Eu busco. Já são quatro que me contratam. Pagam em sanduíche natural.'],
  ['Morder a cordinha', 'f4 c3', 'A tábua fica presa no pé dele por uma cordinha. Soltei, para ela ter escolha. Ela escolheu ir embora.']
]);
E('milho', { a: [0.8, 13], w: 4, at: 'praia' }, '🌽', 'Sociedade', 'O homem do milho grita o dia inteiro e vende pouco. Eu fico deitad{o} na sombra do carrinho dele e reparei numa coisa: param mais por mim do que pelo milho.', [
  ['Entrar de sócio', 'b10 f8 w:MILHO', 'Agora eu vou na frente. A pessoa para, faz carinho, lembra que está com fome. No fim do dia ele me dá a minha parte em espiga.', '🌽|Virei sóci{o} do homem do milho'],
  ['Gritar junto', 'f7 b5 w:MILHO', 'Ele grita “olha o milho” e eu grito a outra metade. Vendemos tudo até as três. Ele comprou um chapéu novo e pôs o velho em mim.'],
  ['Levar uma espiga e correr', 'b7 f2 w:MILHO', 'Levei uma. Ele correu atrás de mim com a buzina. Passamos por umas trezentas pessoas. Foi o dia em que ele mais vendeu.', '🌽|Fiz a propaganda do milho fugindo']
]);
E('boia', { a: [1, 13], w: 4, at: 'praia' }, '🛟', 'O patinho foi longe', 'Um menino estava dentro de um patinho de borracha. O patinho foi indo. A mãe olhava para a pedra lisa.', [
  ['Nadar até lá', 'f13 c8', 'Nadei. O mar estava muito interessado no patinho. Peguei pelo bico e vim, sem discutir. Na areia a mãe segurou o menino, o patinho e eu, os três ao mesmo tempo.', '🛟|Trouxe um menino de volta pelo bico do pato'],
  ['Latir para a cadeira alta', 'f10 c6', 'Lati embaixo da cadeira alta, onde mora o homem de vermelho. Ele olhou para mim, olhou para onde eu olhava e pulou. Agora ele me deixa subir.', '🛟|Avisei o salva-vidas. Agora eu subo na cadeira'],
  ['Puxar a mãe', 'c6 f5', 'Puxei a mãe pela canga. Ela viu, correu e trouxe o menino. Ficou sem canga e com o menino. Não pediu a canga de volta.']
]);

// ======================================================================
// CAMINHÃO
// ======================================================================
E('neblina', { a: [1, 14], w: 6, at: 'caminhao', sea: [1, 2] }, '🌫️', 'O branco', 'A estrada entrou dentro de uma nuvem. {OD} pôs o rosto perto do vidro. Eu pus o focinho no vento. Lá na frente, no meio do nada, tinha cheiro de vaca.', [
  ['Latir', 'd15 c8 f3', 'Lati. {OD} pisou no freio primeiro e perguntou depois. O caminhão parou a dois metros de uma vaca, que não estava preocupada. {OD} ficou um tempo com a mão na minha cabeça.', '🌫️|Cheirei uma vaca antes do farol'],
  ['Pôr a pata no braço {doD}', 'd16 c9', 'Pus a pata no braço {deleD}. {EleD} me olhou, foi para o acostamento e desligou tudo. Dormimos ali. De manhã a nuvem tinha ido e a gente viu o precipício.', '🌫️|Pedi para parar. Paramos'],
  ['Uivar para a nuvem', 'c6 d6', 'Uivei para o branco. Responderam três buzinas, uma de cada lado. Fomos em fila, cada um seguindo o barulho do outro, eu na frente.']
]);
E('ficou', { a: [1, 13], w: 5, at: 'caminhao' }, '🅿️', 'O caminhão foi', 'Desci para ver um cheiro. Quando voltei, o lugar do caminhão estava vazio, com a mancha de óleo ainda molhada. {OD} acha que eu durmo no banco de trás.', [
  ['Esperar em cima da mancha', 'd14 c5', 'Deitei em cima da mancha. Quem esquece volta para o lugar onde esqueceu. Demorou uma soneca e meia. {OD} desceu com o caminhão ainda andando.', '🅿️|{OD} me esqueceu e voltou. Esperei na mancha'],
  ['Correr atrás', 'd12 c4 b-6', 'Corri na beira da pista até a perna acabar. Um motoqueiro me pôs entre os braços e a gente alcançou na descida. {OD} viu pelo espelho e chorou antes de parar.', '🅿️|Alcancei o caminhão de moto'],
  ['Contar para o frentista', 'd11 f4 c4', 'Sentei na frente do frentista e olhei para a estrada. Ele entendeu e falou num rádio. Trinta caminhoneiros passaram o recado. {OD} fez o retorno em lugar proibido.', '🅿️|Trinta caminhoneiros avisaram que eu tinha ficado']
]);
E('fronteira', { a: [1, 14], w: 4, at: 'caminhao' }, '🛂', 'Outra língua', 'Passamos por uma linha no chão e depois dela todo mundo fala enrolado. Até os cachorros. Um veio até mim e latiu com sotaque.', [
  ['Latir devagar, para ele entender', 'c7 f3', 'Lati devagar, abrindo bem a boca. Ele fez igual. No fim a gente se cheirou, que é a mesma coisa em todo lugar.', '🛂|Conversei com um cachorro estrangeiro'],
  ['Provar a comida', 'b14 c3', 'Aqui assam a vaca inteira e ninguém tem pressa. Se perguntarem, eu morava aqui antes.'],
  ['Mijar dos dois lados da linha', 'f5 c5', 'Fiz de um lado, atravessei e fiz do outro. O guarda olhou no papel dele e não achou nada sobre isso.', '🛂|Marquei dois países em um minuto']
]);
E('foto', { a: [1, 14], w: 5, at: 'caminhao' }, '🖼️', 'A foto do painel', '{OD} tem uma foto no painel: uma menina de uniforme. De noite {eleD} liga para a pedra lisa e a menina aparece dentro, falando. {EleD} diz que está tudo bem. O cheiro diz outra coisa.', [
  ['Entrar na conversa', 'd12 c8', 'Pus a cara na frente da pedra. A menina gritou o meu nome. Agora ela liga e pergunta primeiro por mim. {OD} ri. O cheiro melhorou.', '🖼️|Entrei na ligação da filha {doD}'],
  ['Pegar a foto e ir para a porta', 'd15 c9', 'Tirei a foto do painel e sentei perto da porta, do lado de voltar. {OD} me olhou muito. Fez a volta com o caminhão. Chegamos de madrugada. A menina é maior do que na foto.', '🖼️|Fiz o caminhão dar a volta por causa de uma foto'],
  ['Deitar no colo depois', 'd11 c9', 'Quando a pedra apagou, deitei no colo {deleD}, com o volante e tudo. A gente não coube. Ficamos.']
]);
E('volta', { a: [2, 15], w: 5, at: 'caminhao', se: c => c.s - (c.ch.caminhao || 0) >= 5 && c.ps.some(p => VB.PATHS[p].b === 'B') }, '↩️', 'Um cheiro conhecido', 'Acordei com a cabeça já levantada. Lá fora tinha uma ponte, uma padaria e um poste. O poste era meu.', [
  ['Descer aqui', '>rua c9 f4', 'Fiquei em pé no banco até {oD} parar. {EleD} abriu a porta e disse «vai». Fui. Na esquina olhei para trás. O caminhão estava com o pisca ligado, sem ir.', '↩️|Desci do caminhão no meu poste'],
  ['Mostrar o bairro para {oD}', 'c10 d8 f5', 'Puxei {oD} pela rua: a padaria, o muro, o poste. Todo mundo veio. Me chamaram de seis nomes. {OD} disse que achava que eu era só {deleD}. Voltamos para o caminhão de noite.', '↩️|Apresentei {oD} para o meu bairro'],
  ['Deixar recado e seguir', 'c5 d5', 'Escrevi no poste: passei aqui, estou bem, vi o mar e uma vaca de perto. Embaixo já tinha um recado para mim. Era d{oG}. Só dizia “hum”.', { se: c => c.ga.st >= 1 }],
  ['Seguir viagem', 'c4 d6', 'Li o poste da janela, bem depressa, e guardei. {OD} diminuiu sem eu pedir.']
]);
E('mar1', { a: [1, 13], w: 4, at: 'caminhao', se: c => !c.ch.praia }, '🌅', 'Acabou a estrada', 'A estrada acabou. Depois dela tinha areia e depois da areia tinha água até o fim. {OD} desligou o motor e a gente ficou olhando pelo vidro, como quem espera o sinal abrir.', [
  ['Ir ver de perto', 'c9 d7', 'Fui até a beira. A água veio, eu fui para trás. A água foi, eu fui para a frente. Fizemos isso até escurecer. {OD} filmou tudo e não mandou para ninguém.', '🌅|Conheci o mar no fim da estrada'],
  ['Ficar por aqui', '>praia c7', 'Deitei na sombra de um quiosque e não levantei quando o motor ligou. {OD} entendeu antes de mim. Deixou o pano do banco dobrado do meu lado.', '🌅|Fiquei na praia. O caminhão seguiu'],
  ['Beber', 'c2 b-3', 'Bebi. Alguém pôs sal em tudo. É sal demais para uma pessoa só ter feito.']
]);

// ======================================================================
// PORTAS PARA OUTRAS VIDAS (saem da rua, da casa…)
// ======================================================================
E('pfacul', { a: [0.8, 9], w: 5, at: 'rua posto estadio', se: c => !c.ch.facul && !c.fl.pf }, '🏛️', 'O prédio das mochilas', 'Todo dia passa muita gente de mochila para o mesmo lado. Fui atrás. Eles entram num lugar com gramado, sentam no chão e comem no chão. Comem no chão, todos eles.', [
  ['Ficar', '>facul c8 +pf', 'Sentei na roda como se tivesse combinado. Ninguém estranhou. Um perguntou de que curso eu era.', '🏛️|Entrei na faculdade pela porta da frente'],
  ['Almoçar e voltar', 'b10 +pf', 'Almocei em quatro rodas diferentes e voltei para casa com sono. Isso é estudar.'],
  ['Latir para as mochilas', 'c3 f3 +pf', 'Lati. As mochilas pararam, abriram e saiu bolacha. Não entendi o método, mas funciona.']
]);
E('pestadio', { a: [0.8, 9], w: 4.6, at: 'rua familia posto facul', se: c => !c.ch.estadio && !c.fl.pe }, '🏟️', 'O barulho grande', 'Domingo, o vento traz um barulho de muita gente dizendo a mesma coisa. Segui o barulho e cheguei a uma casa redonda. Tinha um buraco na grade, do meu tamanho.', [
  ['Entrar pelo buraco', '>estadio c8 +pe', 'Entrei. Dei de cara com uma grama do tamanho de um bairro, verde, cortada, vazia. Rolei de uma ponta à outra. Quando cheguei à outra ponta, já trabalhava lá.', '🏟️|Entrei num estádio por um buraco do meu tamanho'],
  ['Ficar na fila do espetinho', 'b12 +pe', 'Do lado de fora também é bom. Tem fumaça e todo mundo come nervoso, olhando para outro lado.'],
  ['Voltar com um torcedor', 'c5 f3 +pe', 'Um velho saiu antes do fim, cabisbaixo. Fui com ele até o ônibus. No caminho, a casa redonda gritou. Ele voltou correndo. Acho que deu tempo.']
]);
E('pbombeiro', { a: [0.8, 9], w: 4.6, at: 'rua familia posto estadio', se: c => !c.ch.bombeiro && !c.fl.pb }, '🚒', 'O caminhão que grita', 'Passou um caminhão vermelho gritando. Gritei também e fui atrás. Ele parou na frente de uma casa com um portão da altura dele, e saíram homens que cheiram a fumaça.', [
  ['Entrar com eles', '>bombeiro c8 +pb', 'Entrei atrás do último, no passo dos outros. Alguém disse para eu sair. Alguém disse para eu ficar. Tocou o sino, correram todos, e quem ficou tomando conta fui eu.', '🚒|Entrei no quartel atrás de um caminhão que gritava'],
  ['Conferir o caminhão', 'f4 c4 +pb', 'Cheirei as seis rodas e deixei a minha marca em duas. O caminhão agora anda pela cidade inteira com o meu nome.', '🚒|Assinei a roda de um caminhão de bombeiros'],
  ['Continuar gritando', 'f3 c3 +pb', 'Ele parou e eu continuei. Alguém tinha que terminar o que ele começou.']
]);
E('pposto', { a: [0.8, 9], w: 5, at: 'rua facul', se: c => !c.ch.posto && !c.fl.pp }, '⛽', 'A luz que não apaga', 'Na avenida tem um lugar que não dorme. Fica aceso a noite inteira, e um cheiro de pão com carne sai de lá de hora em hora.', [
  ['Passar a noite lá', '>posto c7 b6 +pp', 'Fui passar a noite. Uma pessoa de uniforme me contou a história de cada caminhão que parou. De manhã trocou o turno e o outro já sabia o meu nome.', '⛽|Fui passar uma noite no posto e fiquei'],
  ['Comer e voltar', 'b10 +pp', 'Comi meio pão com carne na mão de um motoqueiro e voltei antes de clarear, para a rua não dar pela minha falta.'],
  ['Latir para a luz', 'f2 c2 +pp', 'Lati para a luz. Ela não apaga. Já tentei com a lua e é a mesma coisa.']
]);
E('ppraia', { a: [0.8, 10], w: 7, at: 'rua familia posto facul', sea: [0, 3], se: c => !c.ch.praia && !c.fl.pr }, '🏖️', 'O carro das cadeiras', 'Um carro foi enchendo de cadeira, isopor e gente de chinelo. A porta de trás ficou aberta. Dentro cheirava a coco e a frango.', [
  ['Entrar no meio das cadeiras', '>praia c8 +pr w:CARRO', 'Entrei e fiquei quiet{o} embaixo da toalha. Quando abriram, a rua tinha virado areia. Na hora de ir embora me chamaram bastante. Eu estava ocupad{o} com o mar.', '🏖️|Fui para a praia embaixo de uma toalha'],
  ['Ir e voltar com eles', 'c9 f3 +pr w:CARRO', 'Fui, cavei, nadei, comi areia e voltei dormindo em cima de duas crianças. Dormiram as duas. O carro inteiro dormiu, menos quem dirigia.', '🏖️|Passei um dia na praia com uma família emprestada'],
  ['Ficar com o frango', 'b13 +pr', 'Tirei o frango do isopor pela porta de trás. Eles foram para a praia. Eu fui para trás do muro. Cada um teve o seu domingo.', '🍗|Um frango desceu do carro comigo']
]);

// ======================================================================
// CORPO E CORAÇÃO (quando uma barra pede)
// ======================================================================
E('dieta', { must: c => c.ba >= 90 && !c.fl.dieta && c.s > 6, fi: 1, at: '*' }, '⚖️', 'Defeito no pote', 'O meu pote veio pela metade. Avisei. Veio pela metade outra vez. A moça do jaleco passou a mão na minha barriga e falou uma palavra curta.', [
  ['Pedir em outras portas', 'b4 f4 +dieta w:DIETA', 'Fui de porta em porta levando o pote na boca. Voltei com mais do que antes. O defeito é só aqui.', '⚖️|Levei o meu pote para pedir em outras portas'],
  ['Aceitar', 'b-24 l2 c-1 +dieta w:DIETA', 'Aceitei. Um mês depois a escada ficou mais baixa e eu voltei a passar embaixo do portão.'],
  ['Empurrar o pote às seis da manhã', 'b-14 l1 d2 +dieta w:DIETA', 'Empurrei o pote pelo chão até a cama {doD}, às seis da manhã, por uma semana. Fechamos em metade, mais uma cenoura. Cenoura não é comida, mas estala.']
]);
E('costelas', { must: c => c.ba <= 16 && c.s > 2 && (c.s - (c.fl.cos || -20)) > 8, fi: 1, at: '*' }, '🍲', 'Contando', 'Uma moça passou a mão em mim e contou baixinho: um, dois, três, quatro. Eram as minhas costelas. Parou no sete.', [
  ['Ir com ela', 'b48 c6 l1', 'Fui. Comi frango com arroz por dez dias, num pote de sorvete. No décimo dia ela contou de novo e se perdeu no dois.', '🍲|Contaram as minhas costelas até não achar mais', { fx: c => { c.fl.cos = c.s; } }],
  ['Me deitar na frente {doD}', 'b38 d5', 'Deitei de lado na frente {doD}, bem esticad{o}, com a luz por trás. {EleD} entendeu o desenho e saiu para comprar carne.', { fx: c => { c.fl.cos = c.s; } }]
]);
E('peso', { must: c => c.co <= 14 && c.s > 3 && (c.s - (c.fl.pes || -20)) > 8, fi: 1, at: '*' }, '🧶', 'Virad{o} para a parede', 'Passei uns dias virad{o} para a parede. Trouxeram água, comida e uma bolinha. A bolinha ficou olhando para mim.', [
  ['Deixar alguém sentar do lado', 'c34 d10', '{OD} sentou no chão e também ficou olhando para a parede. Depois de um tempo falou que era uma boa parede. Era. Levantei para ver as outras.', { fx: c => { c.fl.pes = c.s; } }],
  ['Seguir um cheiro qualquer', 'c30 f2', 'Passou um cheiro de pão. Levantei só para ver de onde vinha. Vinha de longe. No caminho tinha gente, tinha poça, tinha uma pomba que eu conheço.', { fx: c => { c.fl.pes = c.s; } }],
  ['Empurrar a bolinha', 'c32', 'Empurrei a bolinha com o nariz. Ela foi e voltou. Empurrei mais forte. Quando vi, já estava do outro lado da rua, e era de tarde, e estava bom.', { fx: c => { c.fl.pes = c.s; } }]
]);
E('chamados', { a: [1, 14], w: 6, at: 'B praia', se: c => c.nm.length >= 3 && !c.fl.cham }, '📛', 'Três chamados', 'Três pessoas me chamaram ao mesmo tempo, de três calçadas, cada uma com um nome. As três tinham razão.', c => VB.opcChamados(c));

// ======================================================================
// VELHICE
// ======================================================================
E('oouvido', { a: [9.5, 20], w: 7, at: '*' }, '🩺', 'O ouvido de metal', 'A moça do jaleco encostou um ouvido de metal no meu peito e demorou. Depois fez carinho antes do biscoito. Costuma ser depois.', [
  ['Cobrar o biscoito', 'b4 c5', 'Cobrei. Vieram três. Nunca tinham vindo três.'],
  ['Lamber a mão da abelha', 'c9', 'Lambi a mão direita dela, a da abelha. Faz tempo que não guardo mágoa. Ela tirou os óculos para limpar e não estavam sujos.', '🩺|Fiz as pazes com a mão da abelha'],
  ['Encostar {noD}', 'd9 c7', '{OD} olhava para o chão. Encostei a cabeça na perna {deleD} e soltei o peso. Costuma resolver.']
]);
E('aprendiz', { a: [9, 20], w: 6, at: '!caminhao' }, '🐕', 'Um segundo depois', 'Apareceu um cachorro novo que anda atrás de mim e faz tudo o que eu faço, um segundo depois.', [
  ['Ensinar o serviço', 'c9 f4 +apr', 'Mostrei o poste, a padaria, o portão que não fecha e quem derruba comida. Ele quis saber da chuva. Expliquei sobre o aspirador. Ficou muito impressionado.', '🐕|Passei o serviço para um cachorro novo'],
  ['Ensinar a dormir', 'c8 +apr', 'Comecei pelo mais difícil. Ele levou três dias para conseguir ficar parado. Agora dormimos das duas às cinco, e ele acorda um segundo depois.', '🐕|Ensinei um cachorro novo a dormir'],
  ['Rosnar', 'c6 f2 +apr', 'Rosnei. Um segundo depois ele rosnou igualzinho, com a mesma cara. Achei graça, e um segundo depois ele também achou.']
]);
E('otesouro', { a: [9.5, 20], w: 9, at: 'B praia', se: c => c.en && !c.en.fora && !c.fl.tes }, '🕳️', 'Ainda está lá', 'Acordei lembrando do que eu enterrei: {E}. Só eu sei que está {EE}.', [
  ['Dar para {oK}', 'c12 k15 +tes', 'Desenterrei devagar, parando para respirar. Levei na boca até {oK} e soltei no colo {deleK}. {EleK} riu. Depois parou de rir e ficou segurando.', '🎁|Dei para {oK} o que eu tinha enterrado', { se: c => c.k.st >= 1 && c.k.st !== 5, fx: c => { c.en.fora = 'k'; } }],
  ['Deixar lá', 'c8 +tes', 'Fui até lá, conferi com o nariz e deixei. Um dia alguém vai cavar bem ali e não vai entender. Gosto de pensar nisso.', '🕳️|Deixei enterrado, para alguém não entender'],
  ['Mudar de lugar', 'c8 +tes', 'Tirei de lá e levei para o lado da minha cama. Nessa idade a gente quer as coisas mais perto.', { fx: c => { c.en.l = 'bem do lado de onde eu durmo'; } }],
  ['Mostrar para {oG}', 'c9 g12 +tes', 'Levei {oG} até o lugar e mostrei. {EleG} olhou, pensou e sentou em cima. Está guardado.', '🕳️|{OG} sabe onde está', { se: c => c.ga.st >= 2 }]
]);
E('oronda', { a: [11, 20], w: 8, at: 'B praia', se: c => c.fa >= 25 }, '🏘️', 'A volta inteira', 'Hoje eu quis dar a volta inteira, como antes. Cheguei até a esquina e sentei para pensar no resto.', [
  ['Esperar ali mesmo', 'c12 f5', 'Fiquei sentad{o}. Aí a volta veio até mim: o açougue, a farmácia, o bar, a escola. Um por um, cada um com o seu nome para mim. Atendi todos sem levantar.', '🏘️|Não consegui dar a volta e a volta veio até mim'],
  ['Ir uma porta por dia', 'c9 f6', 'Fiz uma porta por dia. Levei quase um mês. Em cada uma parei o tempo que quis. A volta inteira nunca tinha sido tão comprida nem tão boa.', '🏘️|Dei a volta inteira em um mês'],
  ['Mandar o cachorro novo', 'c7 f3', 'Mandei o cachorro novo fazer. Ele voltou e me contou tudo, fora de ordem. Corrigi uns nomes. Está em boas patas.', { se: c => c.fl.apr }]
]);
E('osol', { a: [11, 20], w: 7, at: '*' }, '🟨', 'O quadrado de sol', 'O quadrado de sol andou e eu não andei junto. Fiquei na sombra vendo ele ir. Antigamente a gente ia no mesmo passo.', [
  ['Esperar ele voltar', 'c8', 'Esperei. No dia seguinte ele passou no mesmo lugar, na mesma hora. Eu já estava lá. É só questão de chegar antes.'],
  ['Deixar que me levem', 'c9 d9', '{OD} viu, segurou a ponta do pano e me arrastou até o sol, com pano e tudo. Fez isso quatro vezes naquela tarde, sem falar nada.', '🟨|{OD} me arrastou atrás do sol'],
  ['Pedir para {oG}', 'c8 g8', '{OG} estava no sol. Olhou para mim, levantou, veio e deitou encostad{G:o|a}. {EleG} guarda calor. Nem precisei sair.', { se: c => c.ga.st >= 2 }]
]);

// ======================================================================
// CONTINUAÇÕES (agendadas por outras cenas)
// ======================================================================
E('orelhas', { must: c => c.s >= 3 && !c.fl.ore, fi: 1, at: '*' }, '👂', 'Assunto das orelhas', 'Uma das minhas orelhas levantou hoje, sozinha. A outra ainda está pensando.', [
  ['Levantar as duas', 'f3 +ore !e0', 'Levantei as duas. Agora escuto tudo, inclusive o que não era comigo.'],
  ['Deixar uma dormindo', 'c4 f1 +ore !e3', 'Uma fica acordada e a outra descansa. Elas trocam informação no meio da cabeça.', '👂|Resolvi ficar com uma orelha em pé e a outra não'],
  ['Baixar as duas', 'c5 +ore !e1', 'Baixei. Com elas assim, as pessoas acham que eu estou triste e abrem a geladeira.'],
  ['Dobrar as pontas', 'f2 c2 +ore !e2', 'Dobrei só as pontinhas. Fica entre uma coisa e outra, como todo mundo aqui.']
]);
E('c4', { fi: 1, at: 'rua familia' }, '👟', 'Outra pessoa dentro do amarelo', 'O amarelo voltou, mas com outra pessoa dentro. É uma moça de tênis. Não corre. Ela se abaixou e disse «OI, COLEGA». Preciso rever os meus métodos.', [
  ['Latir assim mesmo', 'c6 f3', 'Lati onze vezes. Ela esperou acabar, bateu palma e entregou as cartas. Zero a zero. Fazia anos que eu não via um zero do meu lado.'],
  ['Pedir os documentos', 'c6 b2', 'Revistei a bolsa: papel, papel, tangerina. Ela me deu um gomo. O homem antigo nunca teve essa ideia.'],
  ['Mostrar a rua para ela', 'c8 f5', 'Fui na frente, parando em cada portão, para ela saber quem morde, quem deve e quem espera carta. Alguém tinha que passar o serviço.', '👟|Treinei a carteira nova']
]);
E('seb2', { fi: 1, at: 'B praia' }, '👔', 'Um homem de camisa passada', 'Um homem de camisa passada parou na minha frente. Eu não conhecia. Aí o vento virou, e era o Sebastião.', [
  ['Cheirar a camisa inteira', 'c14 f3', 'Cheira a sabão, a carteira assinada e, bem no fundo, ao nosso cobertor. Ele tinha um pão. Dividiu e trocou os pedaços, porque o meu estava menor.', '👔|O Sebastião voltou de camisa passada'],
  ['Levar até a marquise', 'c12 f3', 'Levei ele até a marquise. O cobertor ainda estava lá, com outro homem dentro. O Sebastião sentou, conversou e deixou um papel com um telefone. Depois a gente foi embora, cada um para a sua casa.', '👔|Voltei à marquise com o Sebastião']
]);
E('bebe2', { fi: 1, at: 'familia' }, '👣', 'A pessoa embrulhada ficou em pé', 'A pessoa embrulhada já não é embrulhada. Hoje ela se soltou do sofá, ficou em pé no meio da sala e olhou em volta, escolhendo. Tinha mãe, tinha vó, tinha eu.', [
  ['Ficar parad{o}', 'c14 f2', 'Ela deu três passos e caiu em cima de mim. Fiquei bem quiet{o}, sendo parede. A mãe chorou. A vó filmou o teto.', '👣|Os três primeiros passos foram na minha direção'],
  ['Ir um passo para trás', 'c12 f3', 'Cada vez que ela chegava, eu ia um passo para trás. Atravessamos a sala inteira assim. Fui eu que ensinei, mas ela já não lembra.', '👣|Ensinei uma pessoa a andar, indo para trás']
]);
E('v4', { fi: 1, at: 'B praia' }, '🌱', 'Uma pessoa nova', 'Numa casa da outra rua começou a chorar uma pessoa nova. Passei lá. Cheira igual a mim. Cheira igual {aoV}.', [
  ['Cheirar o pé pela grade', 'c16', 'Me deixaram cheirar o pé pela grade. Era do tamanho do meu focinho. Parou de chorar e ficou me olhando, como quem entrou num cômodo e lembrou o que foi buscar.', '🌱|Achei de novo o cheiro {doV}, bem pequeno'],
  ['Dormir embaixo da janela', 'c14 f2', 'Dormi embaixo da janela por uma semana. Toda noite aquilo chora, eu respondo e aquilo dorme. Já tínhamos feito isso antes, do outro jeito.', '🌱|Dormi embaixo da janela de uma pessoa nova'],
  ['Não comentar com ninguém', 'c12', 'Não comentei com ninguém. Voltei pelo caminho mais comprido, com vontade de chegar.', '🌱|Descobri uma coisa e não comentei']
]);
E('est2', { fi: 1, at: 'B praia' }, '🎏', 'Embaixo do pano', 'Juntou a praça toda. Puxaram um pano e embaixo do pano estava eu, mais alto e sem piscar. Bateram palma. Um pombo já tinha chegado.', [
  ['Cheirar', 'c12 f5', 'Cheirei. Cheira a moeda. Fiz xixi no pedestal, para ficar claro qual dos dois é o original.', '🎏|Assinei a minha própria estátua'],
  ['Sentar do lado, igual', 'c12 f5', 'Sentei do lado, do mesmo jeito. Ficamos iguais por uns vinte minutos. As crianças tinham que encostar para saber qual era o quente.', '🎏|Fiquei do lado da minha estátua até confundirem'],
  ['Dormir na sombra dela', 'c14 f3', 'A sombra dela tem exatamente o meu tamanho. Nunca me fizeram nada tão sob medida.', '🎏|Dormi na sombra da minha estátua']
]);

// ---------- as cenas que quase toda vida tem ganham outra versão: quem joga de novo não lê a mesma ----------
VB.X2 = {
  nome1: { x: ['Cada pessoa me chamou de uma coisa diferente a manhã inteira. Depois sentaram para decidir, como se a palavra fosse para elas.', 'Até ontem eu atendia pelo barulho do pote. As pessoas acharam pouco. Sentaram em volta de mim e foram dizendo palavras, uma de cada vez, me olhando.'] },
  orelhas: { x: ['Acordei e uma orelha estava em outro lugar. Subiu de noite, sem avisar. A outra esperou para ver no que ia dar.', 'Alguém abriu uma sacola e só uma orelha foi. A outra ficou onde estava. Preciso que elas combinem alguma coisa.'] },
  k1: {
    x: ['Tem uma pessoa do meu tamanho. Caiu, levantou, caiu de novo e achou normal. Cheira a {ck}. Quando chegou em mim, pôs a mão dentro da minha orelha, até o pulso.', 'Vieram me mostrar uma pessoa que ainda não acabaram de fazer. Cheira a {ck}, fala sozinha e quer saber o que tem dentro da minha orelha. Foi ver com a mão.'],
    r: {
      Deixar: ['Deixei. Ela procurou com calma e não achou nada, mas gostou do lugar. Chama {K}. No outro dia voltou e procurou de novo.'],
      'Lamber a cara dela': ['Lambi um lado. Ela virou o outro. Chama {K}. Cheira a {ck} até atrás da orelha.'],
      'Sair andando': ['Saí. Ela segurou no meu rabo e veio junto, como se fosse corrimão. Andamos a rua toda assim. Chama {K}.']
    }
  },
  vacina: {
    x: ['Me puseram em cima de uma mesa fria, que é onde se põe comida. Fiquei {lisonjeado|lisonjeada}. Uma moça de jaleco me ofereceu um biscoito com uma mão e escondeu a outra.', 'A sala tinha um gato numa caixa, um papagaio quieto e um cachorro enorme tremendo embaixo da cadeira. Ninguém quis me dizer por quê. Aí uma moça de jaleco me chamou, com um biscoito numa mão e a outra nas costas.'],
    r: {
      'Comer o biscoito da mão que ficou': ['Comi. Senti uma coisa na nuca, comprida e rápida, e quando virei a mão já estava vazia. Perguntei com o olho. Ela respondeu com outro biscoito.'],
      'Fingir que morri': ['Deitei e parei de respirar. Ela aproveitou. Quando lembrei de respirar, já tinha acabado.'],
      'Latir para a mão escondida': ['Lati para a mão. A mão parou. Lati para a moça. A moça esperou. No intervalo entre um latido e outro coube tudo.']
    }
  },
  cone: { x: ['Entrei com fome e saí com sono. Quando o sono passou, o mundo tinha paredes: um abajur em volta da minha cabeça. Faltava alguma coisa em mim. Disseram que era para eu viver mais. Aceitei a troca, já que não perguntaram.', 'Fui dormir inteir{o} e acordei de abajur, com {umas coisas a menos|uma costura na barriga}. Ninguém queria me olhar no olho. Me deram frango desfiado. Deve ter sido sério.'] },
  banho1: { x: ['{OD} encheu uma bacia sem ninguém estar com sede. Depois fechou a saída, tirou o chinelo e disse, com muita alegria: «{N}, olha o !BANHO».', 'Rolei num peixe. Foi o melhor cheiro que eu já tive. {OD} sentiu da esquina e voltou com uma mangueira e uma palavra nova: «{N}, já para o !BANHO».'] },
  k6: { x: ['{OK} chegou sem fazer barulho e veio direto para o chão. Abraçou o meu pescoço e o meu pescoço foi ficando molhado. Na mão {deleK} tinha o cheiro de outra pessoa, já indo embora.', 'O prato {doK} voltou cheio. Fui ver. {EleK} estava no chão, com a cara molhada e uma mão fechada. Abri a mão com o focinho: tinha o cheiro de outra pessoa, já indo embora.'] },
  k7: { x: ['Uma pessoa nova tocou a campainha {doK} e ajeitou o cabelo no vidro do portão. Cheira a perfume, a bala e a susto. Trouxe uma flor, segurando longe do corpo, como quem segura um peixe.', '{OK} tomou banho sem ninguém mandar. Duas vezes. Aí chegou uma pessoa nova, com uma flor na mão e o coração tão alto que eu ouvi da esquina.'] },
  k8: { x: ['Faz três dias que {oK} dobra roupa. Dobra, olha, desdobra. Hoje tudo entrou numa caixa com rodinhas, e no quarto ficou só a cama.', '{OK} me abraçou sem motivo de manhã, na hora do almoço e de tarde. Depois eu vi o motivo: tem rodinhas, um fecho comprido, e cabe um quarto inteiro dentro.'] },
  k9: { x: ['Latiram na rua de baixo, depois na esquina, depois aqui. Vinha vindo alguém alto, com mochila, cheirando a ônibus e a sabonete de outro lugar. Aí o vento virou e, por baixo de tudo, {ck}.', 'Eu estava dormindo e o meu rabo começou a bater sozinho. Abri um olho. No portão tinha uma pessoa alta, com uma mochila. Café, ônibus, outra cidade. Lá no fundo, {ck}.'] },
  g1: { x: ['Em cima do muro mora um bicho que não late, não busca nada e mesmo assim tem pote. Chama {G}. Eu queria entender como se consegue um emprego desses.', 'Alguém estava me olhando. Procurei na rua, no portão, atrás do poste. Era de cima. Tinha bigode e a cara de quem já reclamou de mim. Chama {G}.'] },
  g2: { x: ['Caiu uma chuva de encher bacia. {OG} apareceu do meu lado com o pelo colado no corpo e a cara de sempre. Sentou na pontinha do meu papelão e ficou olhando a parede.', 'O muro estava escorrendo. {OG} desceu devagar, para não parecer que era por causa da água, e parou a um focinho do meu papelão.'] },
  g3: { x: ['Passei embaixo do muro e não caiu nada na minha cabeça, nem folha, nem olhar. No outro dia também não. {OG} nunca tinha faltado.', 'O pote {doG} está cheio há três dias, lá em cima do muro. Eu daria um jeito nisso, mas perdi a vontade no meio.'] },
  a1: { x: ['Eu estava no meio de um osso quando o vento virou. Larguei o osso. Nunca tinha largado um osso. Do outro lado da cidade tem alguém que cheira a chuva em telha quente.', 'Tem um cheiro que passa todo dia às cinco. Vem de longe e não é de comida. Hoje fiquei esperando por ele com a cara lavada.'] },
  a2: { x: ['Não dormi. O cheiro está vindo em linha reta, e em linha reta tem uma avenida, um trem e um córrego. Jantei duas vezes.', 'Hoje o vento trouxe o cheiro inteiro, com endereço. Fica depois da avenida, depois do trem, depois do córrego. Comi, bebi água e me cocei, para chegar com tudo resolvido.'] },
  a3: { x: ['Do portão verde eu conheço um focinho, uma pata e metade de uma orelha. O resto {doA} eu completo de cabeça.', 'A gente conversa pelo vão do portão verde. {OA} deita de lá, eu deito de cá, e as pessoas passam dizendo que eu estou atrapalhando a calçada.'] },
  a4: { x: ['A dona do portão verde trouxe um bolo. As minhas pessoas fizeram café. Falaram baixo, olharam para {oA}, olharam para mim. Eu olhei para o bolo.'] },
  c1: { x: ['Ele veio ontem. Veio anteontem. Veio hoje. Homem, roupa amarela, bolsa. Para em cada portão, mexe em alguma coisa e sai andando depressa, como quem sabe que está errado.', 'Tem um homem de amarelo que enfia papel dentro da casa dos outros. As pessoas pegam o papel, leem e ficam tristes. No outro dia ele volta e traz mais.'] },
  v1: { x: ['Conheço o cheiro de todo mundo daqui. Hoje passou um que eu conheço mais que os outros: é o meu. Estava numa pessoa. Chama {V}. Olhou para mim e ficou com a chave parada no ar.', 'Gritaram {V} do outro lado da rua e quem virou fui eu. {OV} também virou. Cheira igual a mim, igual mesmo. A gente ficou se olhando até um carro buzinar.'] },
  v2: { x: ['Faltou sono para {oV}. Sentou na calçada de madrugada, do meu lado, e foi contando a vida {deleV} desde o começo. Quando esquecia um pedaço, eu levantava a orelha no lugar certo.', '{OV} trouxe um café e uma história. A história era comprida, e eu já sabia o fim de quase todas as partes. A mão ficou nas minhas costas o tempo todo.'] },
  v3: { x: ['Hoje a porta {doV} não fechou. Entrou gente de roupa escura, saiu gente de lenço na mão, e o café não parava. Procurei {oV} de colo em colo. Não estava com ninguém.', 'Muitos sapatos na porta {doV}. Sapato de domingo, numa terça. Passei por baixo de todos. {OV} não estava em nenhum.'] },
  adocao: { x: ['Faz uma semana que uma família deixa um pote do lado de fora. Cada dia o pote está um palmo mais para dentro. Hoje estava no meio do quintal, com a etiqueta ainda colada, e todos fingiam olhar para o céu.'] },
  ppraia: { x: ['Puseram num carro seis cadeiras, um guarda-sol, uma melancia, um isopor e, por último, as pessoas. Esqueceram a porta de trás aberta. Dentro cheirava a coco e a frango.'] },
  pestadio: { x: ['Tem uma casa redonda que só acorda no domingo. Fica rouca, chora, canta e dorme de novo. Dei a volta nela toda e achei, na grade, um buraco do meu tamanho.'] },
  pbombeiro: { x: ['Eu achava que só eu gritava desse jeito. Hoje passou um caminhão vermelho falando a minha língua. Corri atrás até uma casa de portão alto, cheia de homens que cheiram a fumaça.'] },
  caronap: { x: ['Acordei do lado de uma roda maior que eu. Em cima da roda tinha uma porta aberta, e na porta uma voz: «VEM, se quiser». Tinha um pano velho no banco, do meu tamanho.'] }
};
})();
