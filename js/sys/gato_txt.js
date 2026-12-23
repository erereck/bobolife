/* BoboLife — As sete vidas do gato, os textos (1 de 3): os oito lugares, as pessoas, as lembranças e a sétima vida.
   Voz: o gato, primeira pessoa, presente, frase curta. Nega antes de perguntarem.
   Marcas: {o} e {a|b} pelo gênero do gato · {L} a lembrança trazida · {N} o nome trazido.
   Lembranças, cinco tipos: c cheiro, n nome, m medo, s som, j jeito. Cada lugar dá as cinco (lem) e reage às cinco que vêm de fora (usa). */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
const GT = B.sys.gato = {};
GT.ORD = ['Primeira', 'Segunda', 'Terceira', 'Quarta', 'Quinta', 'Sexta', 'Sétima'];
GT.TIPO = { c: ['👃'], n: ['🏷️'], m: ['🙀'], s: ['👂'], j: ['🧶'] };
const av = (skin, hair, tx, x) => ({ skin, hair, style: 1, eye: 0, glasses: false, beard: false, tx, cs: 3, x: Object.assign({ v: 1 }, x) });

// g1, g2: os dois gestos (tipo em js/sys/gato.js). d: a dica, só enquanto o gesto é novo. er: quando dá errado.
// es: a escolha. m: que lembranças aquele lugar da cena deixa levar. cp: o copo no chão. nao: o que a pessoa diz se empurrarem depressa.
GT.L = {
  farol: {
    a: 1911, l: 'Um farol', em: 'num farol', nm: 'Pavio', P: { f: 'Firmina', g: 'f', a: 52, av: av(5, 0, 2, { c: 'cx', r: 'tri', k: 9, e: 'no' }) },
    ab: 'Acordo em cima de uma corda. Cheira a querosene e a mar fechado. Tem uma mulher dormindo sentada.', q: 'o bicho de luz que anda na parede',
    g1: { g: 'cacar', t: 'Um bicho de luz passa pela parede. Para. Passa de novo. Não estou olhando.', d: 'Toque nele quando ele parar.', er: ['Fugiu. Eu que deixei.', 'Era isso mesmo que eu queria acertar.', 'Estava só alongando.'], f: 'Peguei. Levanto a pata para conferir. Não tem nada embaixo. Ninguém viu.' },
    es: { t: 'Falta uma hora para clarear e ela não acorda. Dá tempo de mexer em alguma coisa.', o: [
      { l: 'A lente', m: 'cj', t: 'Encosto o nariz na lente. Do outro lado tem um gato enorme, de cabeça para baixo. Encaro até ele desviar.' },
      { l: 'O livro da mesa', m: 'sn', t: 'Sento no livro onde ela anota os navios. Esta noite não passa navio nenhum, porque a página está ocupada.' },
      { l: 'A janela', m: 'mj', t: 'Uma gaivota pousa do outro lado do vidro. Batendo os dentes, explico para ela o que vai acontecer. Ela vai embora antes do fim.' }] },
    g2: { g: 'miar', t: 'A luz engasga e apaga. Lá fora tem um barco que contava com ela. Isso não é comigo. Só acho que está na hora do meu peixe.', d: 'Segure o dedo. Quanto mais tempo, mais miado.', f: 'Ela acorda num pulo, vê o escuro e corre com o querosene. A luz volta. O barco passa. O peixe, não.' },
    bo: 'Ela volta para a cadeira. Sobra um pedaço de manta.', cp: 'Firmina abre um olho. Olha para os cacos. Olha para mim. Fecha o olho.', cp2: 'Firmina larga o querosene e olha para mim. Depois olha para o mar, para ver se alguém mais viu.', nao: ['«Não», diz Firmina, dormindo.', '«Nem pense», ela diz, sem acordar.'],
    ep: 'Firmina anotou no livro do farol: «4h10, luz restabelecida. Motivo: gato».', e2: 'Firmina anotou no livro: «4h10, luz restabelecida pelo gato, que já conhecia o serviço».',
    lem: { c: 'o cheiro de querosene', n: 'Pavio', m: 'o medo da sirene de neblina', s: 'o barulho do mar embaixo do chão', j: 'a mania de vigiar a janela' },
    usa: {
      c: 'Enfio o nariz na manta dela e procuro {L}. Está lá, bem no fundo. Não pergunto como chegou antes de mim.',
      n: 'Firmina fala dormindo. Diz três nomes de barco e um «{N}». Já estou no colo quando percebo.',
      m: 'Trouxe comigo {L}. Aqui não tem nada disso. Confiro embaixo da cadeira, dentro da bota e atrás da lente. Não tem. Confiro de novo.',
      s: 'O vento acha uma fresta e faz {L}. Respondo baixinho. Firmina, dormindo, diz «pode entrar».',
      j: 'Já chego aqui com {L}. Um marinheiro diz que o gato do faroleiro antigo fazia igual. Não comento.' }
  },
  armazem: {
    a: 1922, l: 'Um armazém', em: 'num armazém', nm: 'Quilo', P: { f: 'Anselmo', g: 'm', a: 49, av: av(1, 1, 0, { c: 'kg', r: 'soc', k: 9, b: 'bi' }) },
    ab: 'Acordo num saco de feijão que já tem o meu formato. Um homem de bigode pesa tudo o que existe, menos eu.', q: 'o prato vazio da balança',
    g1: { g: 'deitar', t: 'A balança tem dois pratos. Num deles não tem nada. Não é problema meu.', d: 'Arraste o gato até o prato.', er: ['Aqui, não.', 'Só vim ver.', 'Este lugar não me merece.'], f: 'Subo e a balança desce. «Três quilos e novecentos», ele diz, e anota. Fico com o nome de Quilo.' },
    es: { t: 'Entra dona Zulmira, viúva, com uma lista pequena e a mão dentro de um bolso vazio. Olho para outro lado. Tem vários.', o: [
      { l: 'As latas', m: 'cs', t: 'Ando entre as latas sem encostar em nenhuma. Derrubo só a última, para ele saber que eu podia.' },
      { l: 'O bigode dele', m: 'nj', t: 'Passo o rabo no bigode dele enquanto ele soma. Ele perde a conta e começa de novo. Na quarta vez a soma saiu bem menor.' },
      { l: 'A caixa de louça', m: 'mj', t: 'Na caixa cabem doze pratos ou um gato. Ele tira os pratos.' }] },
    g2: { g: 'arranhar', t: 'O caderno do fiado está aberto na página dela. É muita letra vermelha para um papel tão bom de arranhar.', d: 'Esfregue o dedo no caderno.', f: 'A página vira fita. Anselmo olha para o caderno, olha para ela e fecha a gaveta. «O gato comeu a sua conta, dona Zulmira.» Não comi. Estava seca.' },
    bo: 'Volto para o feijão. Ele guardou o meu formato.', cp: 'Anselmo para de somar, tira o lápis da orelha e olha para mim por cima dos óculos que ele não usa.', nao: ['«Quilo. Não.»', '«Esse copo é da casa.»'],
    ep: 'Anselmo comprou outro caderno. A página da letra Z ele deixou em branco.', e2: 'Anselmo comprou outro caderno e nunca mais abriu o velho. Diz que o gato leu e achou injusto.',
    lem: { c: 'o cheiro de feijão cru', n: 'Quilo', m: 'o medo da sineta da porta', s: 'o barulho de moeda caindo na gaveta', j: 'a mania de sentar no que estão contando' },
    usa: {
      c: 'Vou de lata em lata com o focinho. Atrás do café tem {L}. Anselmo jura que nunca vendeu isso. Nunca vendeu mesmo.',
      n: 'Anselmo grita «Quilo» e não me mexo. Dona Zulmira diz baixinho «{N}». Viro a cabeça. Nem ela sabe de onde tirou.',
      m: 'Entra um homem com uma mala e me volta {L}. Vou para a prateleira mais alta. De lá, por segurança, derrubo a mala.',
      s: 'Uma moeda rola para baixo do balcão e faz {L}. Procuro por uma hora. Acho um botão, dois tostões e o ano de 1919.',
      j: 'Exerço {L} em cima da conta da luz. Anselmo diz que isso não é coisa de gato daqui. Não é.' }
  },
  telegrafo: {
    a: 1929, l: 'Um telégrafo', em: 'numa estação de trem', nm: 'Traço', P: { f: 'Jandira', g: 'f', a: 33, av: av(3, 0, 0, { c: 'cf', r: 'alt', k: 4, e: 'per' }) },
    ab: 'Acordo do lado de um saco de cartas. São três da manhã, a estação está vazia e a moça da mesa não tem com quem falar.', q: 'a fita de papel que sai da máquina',
    g1: { g: 'arranhar', t: 'A máquina põe a língua para fora, bem devagar. É uma língua de papel. Não me interessa.', d: 'Puxe a fita para baixo, várias vezes.', f: 'Agora o chão tem onze metros de fita e eu estou embaixo dela. Jandira desenrola tudo procurando a mensagem. A mensagem era «ok».' },
    es: { t: 'O trem da noite atrasou. Ela olha para o relógio. O relógio olha para a janela.', o: [
      { l: 'A janela', m: 'mj', t: 'Na plataforma tem um homem com uma mala e nenhum trem. Ficamos nos olhando até um dos dois ter que ir embora. Ganhei.' },
      { l: 'A luz verde', m: 'cs', t: 'Enfio a cabeça embaixo do abajur. É quente, e fico verde. Ela ri sozinha pela primeira vez no turno.' },
      { l: 'O saco de cartas', m: 'cj', t: 'Deito em cima das cartas. Três vão chegar amassadas e uma vai chegar com pelo. Quem receber essa vai achar que é um recado.' }] },
    g2: { g: 'amassar', t: 'Jandira cochilou com a mão na testa. Aquele botão de latão tem a altura exata da minha pata. Das duas.', d: 'Um lado, depois o outro.', f: 'Do outro lado da linha alguém responde na hora: QUEM É. Jandira acorda, lê, arruma o cabelo para uma máquina e escreve: JANDIRA. E VOCÊ.' },
    bo: 'O saco de cartas ficou vazio e quente. Alguém arrumou para mim.', cp: 'Jandira ergue a mão da máquina no meio de uma palavra e olha para mim. Numa cidade longe, alguém recebeu «CHEGO AMANH».', nao: ['«Traço, não.»', '«Tem água aí dentro», ela explica. Eu sei.'],
    ep: 'Jandira casou em 1931 com a outra ponta da linha. Cada um jura que foi o outro que começou.', e2: 'Jandira casou em 1931 com a outra ponta da linha. A primeira mensagem está num quadro. Ninguém consegue ler.',
    lem: { c: 'o cheiro de carta fechada', n: 'Traço', m: 'o medo de apito de trem', s: 'o tique-tique da máquina', j: 'a mania de dormir em cima de papel' },
    usa: {
      c: 'Cheiro as cartas uma por uma. Numa delas tem {L}. Sento em cima. Esta não vai.',
      n: 'A máquina bate sozinha. Jandira lê em voz alta: «{N}». Só isso, sem remetente. Olho para a máquina. Ela não olha para mim.',
      m: 'O trem chega e traz {L}. Entro no saco do correio até a ponta do rabo. Jandira escreve FRÁGIL do lado de fora.',
      s: 'No meio do tique-tique dá para ouvir {L}. Encosto a orelha na mesa. Jandira encosta a dela também. Não ouve nada, mas fica.',
      j: 'Apresento à estação {L}. O chefe pergunta quem ensinou isso ao gato. Jandira diz que eu já vim assim.' }
  },
  navio: {
    a: 1937, l: 'Um navio cargueiro', em: 'num navio', nm: 'Comandante', P: { f: 'Otávio', g: 'm', a: 19, av: av(4, 0, 1, { c: 'bg', r: 'reg', k: 9, t: 'gor', tk: 11, b: 'no' }) },
    ab: 'Acordo e o chão está indo embora. Depois ele volta. O rapaz está verde. Eu estou {ótimo|ótima}.', q: 'a sardinha dele, na minha rede',
    g1: { g: 'presente', t: 'Otávio não vai comer essa sardinha. Ninguém come nessa cor. E tem uma rede vazia ali em cima, ótima para guardar coisas.', d: 'Arraste a sardinha até a rede.', er: ['Escorregou. O mar é que é torto.', 'Volta aqui.'], f: 'Guardo a sardinha na rede para mais tarde. Mais tarde o comandante deita. A tripulação decide que agora o Comandante sou eu.' },
    es: { t: 'Vinte e dois dias de mar, a primeira viagem. Ele olha para uma folha em branco e não sai nada, nem dela nem dele.', o: [
      { l: 'A escotilha', m: 'sm', t: 'Do lado de fora tem água até o fim. É a maior falta de educação que eu já vi.' },
      { l: 'O mapa', m: 'jn', t: 'Afio a unha no mapa. Agora existem quatro rios novos. Ninguém vai até lá conferir.' },
      { l: 'O balde', m: 'cj', t: 'Tiro uma batata do balde. O navio inclina e ela vai embora. O navio inclina e ela volta. É o melhor rato que já tive.' }] },
    g2: { g: 'deitar', t: 'Faz quatro dias que a folha está ali, em branco. Só pode ser lugar reservado.', d: 'Arraste o gato até a folha.', er: ['Não é aqui.', 'Isto balança.'], f: 'Ele suspira e escreve em volta de mim: «Mãe, não dá para escrever direito porque tem um gato em cima da carta». Depois disso não para mais. São quatro páginas, com um buraco no meio.' },
    bo: 'O comandante desistiu da rede. Ela balança mais devagar que o resto.', cp: 'A caneca não quebra. Rola para lá, rola para cá. Otávio larga o lápis e olha para mim. Ficou menos verde.', nao: ['«Comandante, não.» Ele bate continência sem querer.', '«É a única caneca», diz Otávio.'],
    ep: 'A mãe de Otávio guardou a carta a vida toda. No meio dela tem um vazio com o formato de um gato.', e2: 'Otávio virou comandante de verdade. Na cabine dele tinha uma rede sobrando, e ninguém podia usar.',
    lem: { c: 'o cheiro de sardinha', n: 'Comandante', m: 'o medo de chão que não balança', s: 'o ronco do motor do navio', j: 'a mania de andar inclinado' },
    usa: {
      c: 'Otávio abre a mala. Embaixo das camisas está {L}. Entro e não deixo fechar. Ele também não queria fechar.',
      n: 'De noite o rapaz repete uma lista de nomes para não esquecer de ninguém. No meio, sem motivo, diz «{N}». Respondo.',
      m: 'Ligam alguma coisa na cozinha e me volta {L}. Subo no ombro do Otávio. Ele esquece o enjoo, porque agora está ardendo.',
      s: 'Encosto a orelha no casco. Do outro lado do ferro, bem longe, tem {L}. Um navio não devia ter isso. Fico de guarda.',
      j: 'Faço no convés {L}. Os marinheiros copiam, por via das dúvidas. O navio não afundou. Virou regra.' }
  },
  teatro: {
    a: 1948, l: 'Um teatro', em: 'num teatro', nm: 'Deixa', P: { f: 'Evaristo', g: 'm', a: 61, av: av(6, 0, 3, { c: 'bc', r: 'blz', k: 11, b: 'bi', o: 'red' }) },
    ab: 'Acordo no meio de um palco. No escuro tem quinhentas pessoas tossindo e nenhuma está olhando para mim.', q: 'aquela roda de luz',
    g1: { g: 'deitar', t: 'Uma roda de luz passeia pelo chão atrás de um ator. Parece quente lá dentro. O ator não merece.', d: 'Arraste o gato até a luz. Ela anda.', er: ['A luz saiu de perto. Coisa dela.', 'Quase. De propósito.'], f: 'Sento no meio da luz e lavo a pata. O ator continua falando. Ninguém mais escuta. É a melhor cena da peça.' },
    es: { t: 'Embaixo da capota vermelha mora um homem que sopra as falas dos outros. Trinta anos soprando, e ninguém nunca viu a cara dele.', o: [
      { l: 'A cidade pintada', m: 'cj', t: 'Passeio na frente da cidade pintada. Fico maior que os prédios. A plateia ri. O diretor, não.' },
      { l: 'O cartaz', m: 'nc', t: 'Esfrego a bochecha no cartaz de hoje. Tem dezoito nomes e nenhum é o do homem da capota. Deixo pelo nos dezoito.' },
      { l: 'A beira do palco', m: 'sm', t: 'Sento na beira e escolho uma senhora da terceira fila. Olho só para ela até o fim do segundo ato. Isso ela vai contar para os netos.' }] },
    g2: { g: 'arranhar', t: 'Veludo vermelho, esticado, na altura certa. Quem pôs isso aqui pensou em mim.', d: 'Esfregue o dedo no veludo.', f: 'O veludo desce inteiro. Embaixo tem um homem de óculos, com o texto na mão e a boca aberta no meio de uma frase. O teatro fica quieto. Depois fica de pé.' },
    bo: 'Apagam tudo, menos uma luz no meio do palco. Deixaram para mim.', cp: 'O galã para no meio do «eu te amo». A voz embaixo da capota também. Todo mundo olha para mim, e com razão.', cp2: 'O teatro para de aplaudir Evaristo e olha para mim. Um segundo depois aplaude de novo.', nao: ['«Não», sopra a capota.', '«Deixa, não», sopra a voz, no tom certo.'],
    ep: 'No domingo o nome de Evaristo saiu no cartaz, em letra pequena. A família leu em voz alta, cada um uma vez.', e2: 'No domingo o nome de Evaristo saiu no cartaz. Embaixo, na mesma letra: «e o gato».',
    lem: { c: 'o cheiro de pó de arroz', n: 'Deixa', m: 'o medo de palma', s: 'a tosse no escuro', j: 'a mania de parar onde bate luz' },
    usa: {
      c: 'No camarim tem quarenta vidros de perfume, e dentro de um deles está {L}. Derrubo os outros trinta e nove para não ficar dúvida.',
      n: 'Evaristo sopra a fala para o galã e sai errado: «{N}». O galã repete, com emoção. Entro em cena. Era comigo.',
      m: 'Balançam o trovão de lata atrás do pano e me volta {L}. Atravesso o palco em linha reta, por cima de um duque. Primeiro aplauso da noite.',
      s: 'No silêncio da cena triste escuto {L}. Respondo do fundo do palco, comprido. Uma senhora chora. O jornal elogia.',
      j: 'Represento {L} no meio do segundo ato. O diretor manda pôr no roteiro. Nunca mais faço.' }
  },
  observatorio: {
    a: 1969, l: 'Um observatório', em: 'num observatório', nm: 'Cometa', P: { f: 'Iolanda', g: 'f', a: 44, av: av(0, 3, 1, { c: 'ch', r: 'soc', k: 5, o: 'red', l: '' }) },
    ab: 'Acordo numa poltrona quente, num lugar onde o teto tem um rasgo e dá para ver a noite. A manta é da Iolanda. A poltrona era.', q: 'continuar na poltrona',
    g1: { g: 'ouvir', t: 'Ela quer sentar. Dá para perceber porque está de pé do meu lado, falando.', d: 'Não toque em nada.', fala: ['Cometa, desce.', 'Cometa.', 'Dá licença?', 'Estou em pé desde as seis.', 'Psiu.', 'Cometa, por favor.'], er: ['A orelha virou sozinha. Ela viu.', 'Mexi. Agora ela sabe que eu sei.'], f: 'Ela puxa um banquinho. A gente se respeita muito, principalmente ela.' },
    es: { t: 'Faz onze meses que ela procura uma coisa no céu. Os outros dizem que a coisa não existe. Ela anota e continua.', o: [
      { l: 'O céu', m: 'sj', t: 'Fico olhando para o rasgo no teto. Tem um monte de pontinhos parados. Pulo num deles. É mais longe do que parece.' },
      { l: 'A luneta', m: 'cn', t: 'Esfrego a bochecha na ponta da luneta. Ela olha e descobre uma nuvem marrom, com bigode. Limpa a lente com a manga.' },
      { l: 'A caixa de vidro', m: 'mj', t: 'Entro na caixa das placas de vidro. Ela para de respirar. Saio de ré, sem encostar em nenhuma, para ela ver o que é talento.' }] },
    g2: { g: 'presente', t: 'Embaixo da mesa tem uma mariposa seca. Não fui eu, já estava assim. Mas uma pessoa que trabalha tanto precisa comer.', d: 'Leve o presente até o mapa.', er: ['Caiu. Regra dos três segundos.', 'Aí ela não vai ver.'], f: 'Deixo em cima do mapa do céu. Ela grita, vai espanar e para. No lugar onde a asa sujou o papel, ninguém nunca tinha procurado. Ela corre para a luneta e nem me agradece.' },
    bo: 'A poltrona vagou outra vez. Coincidência.', cp: 'O café se espalha pelo chão no formato de uma galáxia. Iolanda olha para o chão, olha para mim e pega o caderno.', nao: ['«Cometa. Não.»', '«Isso é café», ela avisa. Era.'],
    ep: 'A coisa existia. Nos papéis ela tem um número comprido. Em casa, Iolanda chama de Mariposa.', e2: 'A coisa existia. Perguntaram a Iolanda como ela soube onde olhar. Ela respondeu a verdade e ninguém riu.',
    lem: { c: 'o cheiro de café frio', n: 'Cometa', m: 'o medo de espanador', s: 'o zumbido do teto girando', j: 'a mania de olhar para o nada' },
    usa: {
      c: 'Iolanda abre uma gaveta fechada desde 1950 e sobe {L}. Ela cheira também. Diz que é a cola. Não é a cola.',
      n: 'Ela dá nome às estrelas para não dormir. Rosa. Bento. «{N}». Levanto a cabeça. Ela anota a hora e a posição do gato.',
      m: 'O teto começa a girar e me volta {L}. Vou parar dentro do armário. Ela encosta a porta e não faz nenhuma pergunta.',
      s: 'Ela liga o rádio grande, que só escuta o céu. Chia, chia e, no meio, vem {L}. Nós dois olhamos para a caixa. Ela não anota. Eu não conto.',
      j: 'Pratico {L} em cima da mesa. Iolanda diz que teve um gato igual quando era pequena. Faço a cara de sempre.' }
  },
  apartamento: {
    a: 1983, l: 'Um apartamento', em: 'num terceiro andar', nm: 'Antena', P: { f: 'Marlene', g: 'f', a: 58, av: av(4, 1, 2, { c: 'pv', r: 'bab', k: 8, e: 'arG' }) },
    ab: 'Acordo num tapete redondo. A mulher da poltrona está de pantufa às três da tarde. Perto da porta dorme um bicho vermelho de rabo comprido. É uma enceradeira. Fico de olho.', q: 'o alto da televisão',
    g1: { g: 'deitar', t: 'A televisão está cheia de chuva por dentro. Por fora é o lugar mais quente da casa.', d: 'Arraste o gato até lá em cima.', er: ['Frio.', 'Mais para cima. Eu sei subir, só não quero ajuda.'], f: 'Deito e deixo o rabo cair na frente da tela. A chuva para e aparece uma novela. «Não se mexe, Antena», diz Marlene. Eu nem ia.' },
    es: { t: 'Faz quatro meses que ela não desce. A vizinha pendura o pão na maçaneta. Ninguém toca no assunto na minha frente, e eu fico muito na frente.', o: [
      { l: 'A televisão', m: 'sc', t: 'Passo a pata na tela bem na hora do beijo. Ela briga com o casal, com a televisão e comigo. Fazia tempo que não falava tanto.' },
      { l: 'O colo', m: 'nc', t: 'Piso no colo dela em quatro lugares antes de escolher. Escolho o primeiro.' },
      { l: 'O quadro da praia', m: 'jm', t: 'Entorto o quadro da praia. Ela levanta e acerta. Entorto de novo. Na terceira vez ela fica de pé, olhando para a praia.' }] },
    g2: { g: 'miar', t: 'Depois da porta tem um corredor, uma escada e uma rua. Quero que abra. Só isso, abrir.', d: 'Segure o dedo na porta até ela abrir.', f: 'Ela abre. Olho para o corredor. Olho para ela. Sento. «Não vai?» Não vou. Ela espera um pouco. Bate sol na escada. Quem vai é ela.' },
    bo: 'Fico em cima da televisão, esperando ninguém. Dali se vê a rua.', cp: 'Marlene levanta da poltrona. Vem até perto, põe a mão na cintura e olha para mim. Fazia dias que não levantava.', cp2: 'Marlene volta da escada por causa do barulho. Olha para mim. Desce de novo.', nao2: 'Não tem ninguém aqui para dizer não.', nao: ['«Antena!»', '«Esse é da coleção», diz Marlene. São nove, todos iguais.'],
    ep: 'Marlene voltou com pão, jornal e uma fofoca do segundo andar. No dia seguinte desceu de sapato.', e2: 'Marlene desceu no outro dia também. A vizinha perguntou o que tinha mudado. «O gato pediu.»',
    lem: { c: 'o cheiro de cera de chão', n: 'Antena', m: 'o medo de enceradeira', s: 'o chiado da televisão', j: 'a mania de mandar abrir a porta' },
    usa: {
      c: 'No fundo do armário, atrás de um casaco de homem, está {L}. Marlene senta no chão comigo e cheira também.',
      n: 'Na novela, um homem de bigode grita «{N}». Viro a cabeça. Marlene vê. «Conhece?» De vista.',
      m: 'Marlene põe o bicho vermelho na tomada e me volta {L}. Subo na cortina. Ela desliga e guarda o bicho no armário. Naquela casa, nunca mais.',
      s: 'Arrastam um móvel no andar de cima e sai {L}. Respondo para o teto. Dez minutos depois o vizinho desce para se desculpar, e ela oferece café.',
      j: 'Mostro para ela {L}. «Igualzinho ao gato da minha avó.» A avó dela só teve um gato. Não faço a conta.' }
  },
  futuro: {
    a: 2064, l: 'Uma casa', em: 'numa casa que faz tudo', nm: 'Original', P: { f: 'Ícaro', g: 'm', a: 79, av: av(5, 0, 3, { c: 'bc', r: 'gv', k: 4, b: 'pf' }) },
    ab: 'Acordo num chão que me dá bom dia e diz a minha temperatura. Aqui os gatos são de montar. Seu Ícaro me chama de Original.', q: 'o bicho redondo que limpa',
    g1: { g: 'cacar', t: 'Um bicho redondo anda pelo chão comendo o meu pelo. Só para quando precisa pensar.', d: 'Toque nele quando ele parar.', er: ['Ele desviou. Deve ter estudado.', 'Deixei ir. Ele tem filhos.', 'Errei para ele ganhar confiança.'], f: 'Subo nele. Ele pede licença em três línguas, desiste e me leva para passear. Todo mundo devia ter um.' },
    es: { t: 'Faz nove dias que Seu Ícaro não levanta da poltrona. Não está doente. É que não precisa.', o: [
      { l: 'A janela', m: 'sj', t: 'Passa um bonde voando, com gente dentro. Sigo com a cabeça até acabar o pescoço. Volto a cabeça e espero o próximo.' },
      { l: 'A planta', m: 'cm', t: 'Como a ponta da única planta de verdade. A casa avisa: «planta danificada». Como a outra ponta.' },
      { l: 'A poltrona', m: 'nj', t: 'Afio a unha na poltrona que flutua. Ela desce um palmo. Seu Ícaro diz que era isso que faltava nela.' }] },
    g2: { g: 'rocar', t: 'O pote enche sozinho. A água corre sozinha. Não encosto em nada disso. Vou até a perna dele e volto.', d: 'Vá e volte com o dedo na perna dele.', f: '«A casa não te deu comida?» Deu. Continuo na perna dele. Ele levanta, estala inteiro e atravessa a sala para encher, com a mão dele, um pote que já estava cheio.' },
    bo: 'Da janela dá para ver os bondes. Ele vem ver comigo, de pé.', cp: 'A casa informa que aquele copo não cai. Seu Ícaro olha para o copo no chão, olha para mim e ri até tossir.', nao: ['«Objeto protegido», diz a casa.', '«Movimento não recomendado», diz a casa.'],
    ep: 'Seu Ícaro desligou o pote automático. Agora levanta sete vezes por dia para me servir e reclama nas sete.', e2: 'Seu Ícaro desligou a casa inteira por uma tarde. Ficaram no escuro ele, o gato e um barulho de chuva de verdade.',
    lem: { c: 'o cheiro de chuva artificial', n: 'Original', m: 'o medo de voz sem dono', s: 'o bipe do bicho redondo', j: 'a mania de andar de carona' },
    usa: {
      c: 'Peço à casa {L}. Ela tem quatro mil cheiros e me oferece lavanda. Acho sem ajuda, num casaco velho do Seu Ícaro.',
      n: 'A casa tenta adivinhar o meu nome por ordem alfabética. Leva dois dias. Em «{N}» eu levanto a cabeça. Ela registra: erro.',
      m: 'A casa se oferece para apagar {L}. Diz que é rápido e que eu nem sinto. Saio da sala. Isso é meu.',
      s: 'Seu Ícaro manda a casa calar a boca e, no silêncio, aparece {L}. Nós dois viramos para o mesmo lado. A casa diz que não detectou nada.',
      j: 'A casa me examina: «comportamento sem explicação: {L}». Recomenda atualizar. Seu Ícaro recomenda à casa cuidar da vida dela.' }
  }
};

// a sexta vida: o gato já sabe
GT.SEX = {
  ab: ['Já sei. Lugar novo, pessoa nova, um copo na beirada.', 'Já sei como é. Eu quero uma coisa, a pessoa precisa de outra, e no fim eu durmo.'],
  q: 'desta vez eu sei: {Q}',
  es: 'Cheguei com a cabeça cheia. São cinco lugares, e um deles serve aqui.',
  dep: '«Parece que você já esteve aqui», diz {P}. Aqui, não.',
  bo: 'Não escolho o que levar. Passou a caber tudo.'
};

// a sétima
GT.SET = {
  ab: 'Abro os olhos e não estranho. Nunca pisei nesta sala e sei onde fica a água.',
  quem: 'Quem mora aqui é {P}. {ANO}, {ID} anos. Tem mais alguém na sala, do lado de fora, com um dedo parado no ar. Esse já conhecia a casa.',
  quem0: 'Quem mora aqui é {P}. Não conheço. Conheço os retratos.',
  par: 'As pessoas penduram na parede o que têm medo de esquecer.',
  par0: 'Tem seis retratos na parede.',
  com: ['Entorto um pouco, para saberem que eu li.', 'Passo a bochecha na moldura. Agora consta.', 'Embaixo dele bate sol às três. Isso ninguém anotou.', 'Cheiro bem de perto. Foi verdade.', 'Olho para {P}. Olho para o quadro. É a mesma pessoa, com mais paciência.'],
  feira: '«Comprei na feira, os seis juntos», diz {P}. «Nunca soube quem era essa gente.» Eu sei quem era.',
  fut: 'Este retrato ainda não foi tirado. Ninguém reparou.',
  nom: '{P} me vê e não pergunta de onde eu vim. Senta no chão e começa a experimentar nomes.',
  nom0: 'Atrás de cada retrato tem um nome escrito a lápis. {P} vai virando um por um e lendo em voz alta.',
  nomd: 'Toque quando quiser atender.',
  sim: '«{N}?» Viro a cabeça. Não sei por que esse. Sei, sim.',
  gato: '«Gato, então.» Está bem. É o que eu sou.',
  bot: 'Ali embaixo tem um botão redondo. Cada vez que apertam, passa um ano.',
  passa: ['{ANO}. Trocaram a almofada. Aprovo.', '{ANO}. {P} mudou um pouco. Eu, não.', '{ANO}. O sol agora entra mais para a esquerda. Vou junto.'],
  quente: 'Espera. Esse botão está quente?',
  dbot: 'Arraste o gato até o botão.',
  deita: 'Deito em cima. É redondo, é morno e tem o meu tamanho. O ano não passa.',
  rr: ['O ano não passa.', 'Rrrrr.', 'Ainda {ANO}.', '{P} ri de alguma coisa na cozinha. Continua {ANO}.', 'Aperte o quanto quiser. Estou em cima.'],
  fecha: 'Fecho os olhos. Já sei o que vem.',
  volta: 'Abro. A mesma sala. {P}. {ANO}. Confiro o sofá. Confiro de novo.',
  ainda: 'Ninguém me mandou embora. A porta está aberta.',
  fica: 'Fico. Não faço festa. Só troco de lado.',
  sai: 'Saio. Dou a volta na casa inteira, sem pressa, e entro pela janela. Queria saber se dava.',
  ep: 'O botão continua ocupado.',
  nao: ['«Esse não», diz {P}. A voz é boa. Quase obedeço.', '«Era do jogo de seis.» Agora é do jogo de um.'], cp: '{P} olha para o chão, olha para mim e nem finge raiva.'
};
GT.COPOS = ['Sete copos.', 'Ninguém perguntou por quê.', 'Nas sete vezes, a pessoa largou o que estava fazendo e olhou para mim.'];

// na vida comum, no máximo uma vez: um gato que parece conhecer a pessoa. {G} é o nome do último gato
GT.VIDA = [
  'Um gato {C} parou no portão e olhou para você como quem lembra de onde. Depois lembrou, e foi embora.',
  'Um gato {C} entrou, foi direto até a água, bebeu, olhou para você com intimidade e saiu. Ninguém na casa tem gato.',
  'No ponto de ônibus, um gato {C} sentou do seu lado e ficou olhando para o seu rosto até o ônibus chegar. Não era pena. Parecia conferência.',
  'Um gato {C} dormiu a tarde toda no seu casaco, na casa dos outros. Quando você foi embora ele levantou a cabeça, como quem anota a hora.'
];
GT.VIDAN = [
  'Um gato {C} atravessou a rua para olhar para você. Você disse «{G}» sem saber por quê. Ele virou a cabeça.',
  'Um gato {C} subiu no seu colo como quem volta. Você pensou no nome {G}. Não conhece ninguém com esse nome.'
];
})();
