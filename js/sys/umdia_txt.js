/* BoboLife — Viver um dia (prefixo ud_): os textos. Motor em umdia.js, desenho em umdia_arte.js.
   A(id, vagas do dia, lugar, quem ('' ninguém), condições, texto, escolhas, escolhas na volta)
   escolha = [rótulo, o que acontece, marcas ('mus' liga, '+25' minutos), o que fica, condição ('j' mora com alguém, 's' mora só, função)] · na volta = [rótulo, o que acontece, o que se traz]
   condições: a [idades] · d 'u' dia útil 'f' folga · tp só nestes dias, nt nunca · f / nf marca · cm nem rico nem famoso · job, esc · cl céu limpo · br · aus a pessoa não está ali · h minutos
   {p} a pessoa, {P} no começo · {n} nome curto · {o|a} gênero dela, <o|a> o seu, [os dois|as duas] o par · {ele} {dele} · {p:bi} outra pessoa do dia · {dia} terça · {a} idade no dia, {ag} agora, {gap} anos entre as duas · {y} o ano */
'use strict';
(function () {
const B = window.B, UD = B.sys.umdia = {}, M = UD.M = [], T = UD.T = [];
const A = (id, sl, lu, q, c, t, o, r) => M.push({ id, sl, lu, q, c, t, o, r });
const D = (id, n, c, ab, fim) => T.push({ id, n, c, ab, fim });
const CASA = 'par|cria|ir|fj';

// OS DIAS: cada um traz o jeito de acordar (ab) e o de apagar a luz (fim)
D('semana', '{Umdia} qualquer', { d: 'u', w: 3 }, [
  { h: 380, q: 'cria', c: { a: [5, 17] }, t: '"Levanta, que já são sete horas." São seis e vinte. {P} mente a mesma hora todos os dias.', o: [
    ['Fingir que acreditou', 'Você se vestiu correndo e chegou à cozinha com quarenta minutos de sobra. {P} nem piscou.', '', 'as sete horas {dele}, que eram seis e vinte'],
    ['Mostrar o relógio', '"Esse relógio está atrasado." O relógio também levou bronca.', '+10'], ['Mais dez minutos', 'Você dormiu os quarenta minutos da mentira, um por um.', 'cama +40']] },
  { t: 'Você acordou com a certeza de que era sábado. Durou quatro segundos.', c: { a: [8, 99] }, o: [
    ['Aceitar que é {dia}', 'Você sentou na beira da cama e olhou para a parede. A parede também achava que era sábado.', '', 'os quatro segundos em que era sábado'], ['Defender o sábado', 'Você fechou os olhos para continuar no sábado. Funcionou por quinze minutos.', 'cama +15']] },
  { t: 'Antes do despertador, um passarinho. Ele só sabe três notas e a terceira está errada.', c: { a: [6, 99], cl: 1 }, o: [
    ['Assobiar a nota certa', 'Silêncio. Depois ele repetiu do jeito dele, mais alto.', 'mus', 'o passarinho da terceira nota errada'], ['Cobrir a cabeça', 'Dava para ouvir igual, só que com cheiro de fronha.', 'cama +15']] },
  { t: 'O despertador tocou no sonho antes de tocar no quarto. No sonho, você já tinha chegado.', c: { a: [10, 99] }, o: [
    ['Chegar de novo, agora de verdade', 'Demorou mais, e ninguém aplaudiu.', '', 'o sonho em que você já tinha chegado'], ['Desligar os dois', 'Só um tinha botão.', 'cama +15']] },
  { t: 'Você acordou, e o seu braço direito continuou dormindo.', o: [
    ['Sacudir', 'Voltou cheio de formiga e de mau humor.', '', 'o braço que acordou depois'], ['Carregar com a outra mão', 'Você atravessou o corredor levando o próprio braço, como quem leva um peixe.']] },
  { t: 'Às seis da manhã, alguém na rua disse "então é isso" e foi embora. Você acordou por causa do "isso".', c: { a: [9, 99] }, o: [
    ['Ir até a janela', 'Não tinha mais ninguém. Tinha um sofá na calçada.', '', '"então é isso", dito na rua às seis'], ['Inventar o começo da conversa', 'Você inventou três. Numa delas, ninguém ia embora.', 'cama +15']] }
], ['Você conferiu a porta, a torneira e a porta. Nada aconteceu hoje, e deu trabalho.', 'O dia acabou do lado de dentro da pálpebra. Você ainda lembrou de uma coisa que ia fazer e deixou para {amanha}.', 'Você deitou, e o dia começou a passar de novo, com cortes. Ficou melhor assim.', 'O dia foi pequeno e coube inteiro embaixo do cobertor.', 'A última coisa que você ouviu foi a geladeira desligando, como quem também encerra o expediente.']);

D('domingo', 'Um domingo qualquer', { d: 'f', w: 2.4 }, [
  { h: 362, q: 'cria', c: { a: [5, 11] }, t: 'Domingo, seis da manhã. A casa dorme e a televisão é toda sua, no volume um.', o: [
    ['Assistir de pertinho', 'Você viu tudo lendo a boca do desenho.'], ['Ver se alguém acordou', 'Você ficou de pé ao lado da cama de {p}, respirando, até funcionar.', '+10', 'a cama {dele}, vista da altura do colchão']] },
  { h: 505, t: 'Você acordou sem despertador e olhou a hora, para saber quanto tinha ganhado.', c: { a: [12, 99] }, o: [
    ['Virar para o outro lado', 'O outro lado do travesseiro estava gelado. É o melhor lugar da casa e ninguém fala disso.', 'cama +40', 'o lado frio do travesseiro'], ['Levantar antes de todo mundo', 'A casa sem ninguém acordado faz uns barulhos que ela esconde durante a semana.', '', 'os barulhos que a casa esconde', 'j'], ['Levantar e abrir a janela', 'A rua estava vazia, com um sapato no meio. Um só.', '', 'um sapato sozinho no meio da rua', 's']] },
  { h: 540, t: 'Domingo, nove da manhã, e alguém no prédio ao lado tem uma furadeira. Faz um furo e pensa. Faz outro e pensa.', c: { a: [12, 99] }, o: [
    ['Contar os furos', 'Foram onze. Depois, o barulho de pendurarem um quadro só.', '', 'onze furos para um quadro'], ['Cantar na mesma nota', 'A furadeira respondeu. Vocês chegaram a um acordo às dez.', '+20']] },
  { h: 520, t: 'Cheiro de bolo. Você seguiu o cheiro pela casa inteira. O bolo é dos vizinhos.', c: { a: [10, 99] }, o: [
    ['Abrir mais a janela', 'O cheiro entrou. Só ele.', '', 'o cheiro do bolo dos vizinhos'], ['Fazer um também', 'Faltavam o ovo, a farinha e a vontade. Você comeu pão pensando em bolo.']] }
], ['Domingo à noite tem barulho próprio: gente lembrando de coisa que era para sexta.', 'A última hora do domingo é a mais curta da semana. Você gastou escovando os dentes devagar.', 'O domingo foi embora às seis da tarde e deixou o resto da noite tomando conta.', 'Você pôs a roupa de amanhã na cadeira. No escuro, a cadeira parecia alguém com compromisso.']);

D('semluz', 'O dia em que acabou a luz', { w: 1.2, casa: 1 }, [
  { t: 'A luz acabou de madrugada e não voltou. A geladeira está quieta, e só agora você reparou que ela falava.', o: [
    ['Abrir a geladeira para conferir', 'Conferiu. O frio saiu para conhecer a cozinha.', 'derrete', 'o silêncio da geladeira'], ['Levantar no escuro', 'Você achou o interruptor de primeira, com muita segurança, e apertou.']] },
  { t: 'Todos os relógios da casa morreram na mesma hora: quatro e dezessete.', c: { a: [8, 99] }, o: [
    ['Adivinhar a hora', 'Você disse dez para as sete. Eram nove e meia, e ninguém tinha como provar.', '+40', 'quatro e dezessete, em todos os relógios'], ['Perguntar na rua', 'Três vizinhos na calçada, três horas diferentes. Ganhou a do mais velho.']] }
], ['A luz voltou às nove e dez. A rua gritou inteira. Depois ficou tudo claro e meio sem graça.']);

D('chuva', 'Um dia de chuva', { w: 1.6, t: 'chuva', casa: 1 }, [
  { t: 'Choveu a noite toda. De manhã, o pingo da sala já tinha ritmo.', c: { cm: 1, a: [8, 99] }, o: [
    ['Buscar um balde', 'O balde é azul e tem uma rachadura. Você pôs um pano embaixo do balde.', 'balde', 'o balde azul embaixo da goteira'], ['Arrastar o sofá', 'O sofá saiu da chuva. A sala ficou com cara de mudança.', 'balde']] },
  { t: 'Chove de lado, dessas chuvas que entram por baixo da porta para ver como está.', o: [
    ['Pôr um pano na porta', 'O pano bebeu tudo e pediu mais um.'], ['Olhar a chuva', 'Duas gotas apostaram corrida no vidro. A sua perdeu no fim, para uma terceira que nem estava competindo.', '+15', 'a gota que perdeu a corrida no vidro']] }
], ['Parou de chover bem na hora de dormir. O telhado continuou pingando mais um pouco, por costume.']);

D('casanova', 'A primeira manhã na casa nova', { w: 30, a: [18, 99], s: c => c.mudou, casa: 1 }, [
  { t: 'Você acordou e a porta estava do lado errado. A janela também. Faz um dia que a casa é essa, e ninguém avisou o seu corpo.', o: [
    ['Ir ao banheiro no escuro', 'Você abriu a porta do armário e pediu licença a um casaco.', '', 'o armário no lugar do banheiro'], ['Olhar o teto novo', 'O teto antigo tinha uma rachadura em forma de rio. Este ainda não tem nada.', '+15']] }
], ['De noite a casa nova estala. Você vai aprender os barulhos um por um. O primeiro é o da terceira tábua.']);

D('enterro', 'O dia seguinte', { w: 60, mo: 1 }, [
  { q: 'mo', t: 'Ontem foi o enterro de {p}. Hoje é {dia}, e o caminhão do lixo passou na hora de sempre.', o: [
    ['Arrumar a cama', 'Você esticou o lençol com capricho, sem saber para quem.', '', 'a cama esticada com capricho'], ['Ficar mais um pouco', 'Ninguém veio chamar. Hoje todo mundo entende.', 'cama +40']] },
  { q: 'mo', t: 'No dia seguinte ao enterro de {p}, você acordou antes do despertador e esperou ele tocar.', o: [
    ['Desligar no primeiro toque', 'Um toque, e silêncio. Nem o despertador insistiu.', '', 'o despertador que não insistiu'], ['Deixar tocar', 'Tocou até cansar. Alguém bateu na parede e, logo depois, bateu de novo, mais baixo, pedindo desculpa.', '', 'a batida baixinha na parede']] },
  { q: 'mo', t: 'A roupa do enterro de {p} ficou na cadeira. Hoje é {dia}, e ela ainda está com o formato de ontem.', o: [
    ['Pendurar no armário', 'Você pendurou no fundo, atrás do casaco que ninguém usa.', '', 'a roupa pendurada no fundo do armário'], ['Deixar na cadeira', 'A cadeira ficou ocupada a semana toda. Ninguém pediu o lugar.', '', 'a cadeira que ninguém pediu']] },
  { q: 'mo', t: 'Ontem foi o enterro de {p}. A geladeira amanheceu cheia de travessa dos outros.', o: [
    ['Comer torta no café da manhã', 'Era de palmito. Às sete da manhã, estava certa.', '', 'a torta de palmito das sete da manhã'], ['Ler os nomes embaixo das travessas', 'Fita crepe e caneta: seis famílias. Você não sabia que eram tantas.', '', 'os nomes embaixo das travessas']] }
], ['O lixo, a louça, a janela do vizinho. O dia foi igual do começo ao fim, com uma cadeira a mais.']);

D('ferias', 'O último dia de férias', { w: 1.4, d: 'f', s: c => c.esc || c.job }, [
  { t: 'Último dia de férias. Você acordou cedo para aproveitar e passou vinte minutos decidindo o quê.', o: [
    ['Fazer uma lista', 'Item um: descansar. Você riscou na hora, por honestidade.', '', 'uma lista com "descansar" já riscado'], ['Não decidir nada', 'Foi a decisão mais firme das férias inteiras.', 'cama +30']] }
], ['Você deitou cedo para render amanhã. Ficou de olho aberto até tarde, por causa disso.']);

D('gripe', 'Um dia de gripe', { w: 1.2, casa: 1 }, [
  { t: 'Você acordou com a cabeça cheia de algodão e a voz de outra pessoa, mais velha.', o: [
    ['Dizer que está bem', 'Você disse "tô bem" e saiu "tô bode".', '', '"tô bem" que saiu "tô bode"'], ['Avisar que hoje não dá', 'Disseram "melhoras" antes de você terminar. A voz convenceu.', 'cama +30']] }
], ['O nariz destampou de um lado só. Você virou devagar, para não perder.']);

D('vespera', 'Véspera do seu aniversário', { w: 1.2 }, [
  { t: 'Amanhã você faz {a1} anos. Hoje ainda dá tempo de ter {a}.', o: [
    ['Procurar diferença no espelho', 'Nada por fora. O umbigo também continua no lugar.', '', 'a última manhã com {a} anos'], ['Dormir com {a} mais um pouco', 'Os {a} estavam quentinhos.', 'cama +25']] }
], ['Faltam onze minutos. Com {a} anos você ainda escovou os dentes e conferiu a porta.']);

D('plantao', 'Um plantão', { w: 9, a: [18, 66], s: c => c.plan, noite: 1 }, [
  { t: 'São cinco e meia da tarde e você acabou de acordar. Lá fora está todo mundo voltando do dia que você ainda não teve.', o: [
    ['Tomar café da manhã às seis', 'Pão na chapa olhando o pôr do sol. O corpo aceitou, com uma ressalva.', '', 'pão na chapa ao pôr do sol'], ['Jantar logo', 'Você comeu sopa de pijama. Não era café e não era janta.']] }
], ['São oito e vinte da manhã. Você fecha a cortina e o dia continua sem você, muito animado.']);

D('semescola', 'Um dia sem escola', { w: 1.8, a: [6, 13], d: 'u', s: c => c.esc }, [
  { t: 'Hoje não tem aula. A professora está em reunião, e você imagina que a reunião é sobre você.', o: [
    ['Pensar no que você fez', 'Você achou quatro coisas. Duas ainda nem tinham sido descobertas.'], ['Aproveitar enquanto não ligam', 'O telefone tocou às oito. Era engano. Você envelheceu um ano.', '', 'o telefone que tocou às oito e era engano']] }
], ['Amanhã tem aula. Você descobriu às nove da noite que tinha trabalho, e que era de cartolina.']);

D('fama', 'Um dia sem ser ninguém', { w: 7, a: [12, 99], s: c => c.astro }, [
  { h: 484, t: 'Dia de folga. Você decidiu passar o dia sem ser ninguém. Às oito, o rapaz do gás pediu uma foto.', o: [
    ['Boné e óculos escuros', 'Com o disfarce, você ficou parecid<o|a> com alguém famoso disfarçado.', 'disf', 'o boné que não disfarçou ninguém'], ['Sair com a cara mesmo', 'Sua cara funciona melhor de dia. Ninguém espera.']] }
], ['Ninguém pediu nada depois das seis. Você foi conferir se o telefone estava ligado.']);

D('bebe', 'Um dia de bebê novo', { w: 14, bb: 1, casa: 1 }, [
  { h: 303, q: 'bb', t: 'São cinco da manhã ou da tarde. {P} chorou, parou, olhou para a luminária e sorriu para ela. Para você, nada.', o: [
    ['Ficar do lado da luminária', 'Você ganhou um sorriso por engano. Vale.', '', 'o sorriso que era para a luminária'], ['Pedir reforço', 'Você chamou alguém e, quando chegou alguém, já tinham dormido [os dois|as duas], você e {p}.', 'cama +20']] }
], ['Silêncio. Você levantou três vezes para conferir o silêncio.']);

D('visita', 'A visita que veio só de passagem', { w: 1.8, a: [16, 90], ve: 1, casa: 1 }, [
  { h: 450, q: 've', t: '{P} avisou que passa "rapidinho", por volta das onze. São sete e meia e a campainha já tocou.', o: [
    ['Abrir de pijama', '"Ainda dormindo?" {Ele} já entrou com uma mala. Pequena, mas mala.', '', 'uma mala pequena para uma visita rapidinha'], ['Fingir que já estava de pé', 'Você abriu a porta com a marca do travesseiro no rosto e uma revista na mão, de cabeça para baixo.']] }
], ['{P:ve} dorme na sua cama. Você está no sofá, com os pés para fora, e "rapidinho" é uma palavra que mudou.']);

// OS MOMENTOS DE CADA DIA
A('sl_vela', '7', 'vela', CASA, { h: 1141, tp: 'semluz' }, 'Às sete, uma vela no pires. Na parede, a sombra de {p} é muito maior do que {ele} e se mexe um pouco atrasada.', [
  ['Fazer um coelho na parede', 'O seu coelho parecia um pato. {P} fez um cavalo tão bom que vocês ficaram olhando, sem falar.', '', 'o cavalo de sombra na parede'], ['Contar uma história de medo', 'Você se assustou com a sua própria história. {P} teve que acender outra vela.']], [
  ['Olhar a sombra', 'A sombra {dele} toma a parede inteira. A luz volta às nove e dez. Você sabe, {ele} não. Você não diz que horas são.', 'a sombra {dele} na parede']]);
A('sl_so', '7', 'vela', '', { tp: 'semluz', s: c => !c.j }, 'Uma vela, você e o escuro. Dá para ouvir a casa do lado conversando, palavra por palavra. Falam de um primo.', [
  ['Escutar até o fim', 'O primo casou mal. Você dormiria pensando nele.', '', 'a história do primo dos outros'], ['Tossir para avisar', 'Silêncio. Depois, baixinho: "fala mais baixo, que dá para ouvir".']]);
A('ch_balde', '6', 'sal', '', { tp: 'chuva', f: 'balde' }, 'O balde encheu no meio da tarde. O pingo mudou de voz: de "tec" passou para "tum".', [
  ['Esvaziar na planta', 'A planta já estava na chuva. Ficou com água para o mês.', '', 'o pingo, que passou de "tec" para "tum"'], ['Trocar por uma panela', 'A panela dava um dó quase perfeito. {P:casa} pediu para pôr de volta o balde.', '', 'a goteira afinada em dó', 'j'], ['Trocar por uma panela', 'A panela dava um dó quase perfeito. Você pôs outra do lado, e quase saiu uma música.', '', 'a goteira afinada em dó', 's']], [
  ['Ouvir o pingo', 'Sala, chuva, balde azul. Você tinha certeza de que o balde era verde.', 'a cor certa do balde: azul']]);
A('cn_caixa', '23', 'cx', '', { tp: 'casanova' }, 'Ninguém escreveu "copos" em caixa nenhuma. Existe uma escrita "diversos 4".', [
  ['Abrir a "diversos 4"', 'Um sapato, um abridor de lata e o carregador de um aparelho que não existe mais. Faltam a 1, a 2 e a 3.', '', 'a caixa "diversos 4"'], ['Beber na tampa da garrafa', 'Oito viagens até matar a sede. Você sentiu saudade da outra pia.']]);
A('en_tel', '5', 'sal', 'mo', { tp: 'enterro', a: [14, 99] }, 'Você pegou o telefone para contar uma coisa para {p}. Já estava no terceiro número.', [
  ['Contar assim mesmo', 'Você contou em voz alta, na sala. Era sobre uma promoção de detergente.', '', 'uma promoção de detergente, contada em voz alta'], ['Guardar o telefone', 'A novidade ficou com você. Era pequena.']], [
  ['Contar o que veio depois', 'Agora são {gap} anos de novidade. Você começa pela que {ele} ia gostar mais, sentad<o|a> no braço do sofá, e vai até escurecer.', '{gap} anos de novidade, contados de uma vez']]);
A('en_lista', '67', 'sal', 'mo', { tp: 'enterro' }, 'No bolso de um casaco {dele} tinha uma bala e meia lista de compras: arroz, pilha e uma palavra que ninguém consegue ler.', [
  ['Guardar a lista', 'Você testou "bárbaro", "barbeiro" e "berço". Guardou no meio de um livro.', '', 'a palavra que ninguém conseguiu ler na lista'], ['Chupar a bala', 'Hortelã. Das fortes.', '', 'a bala de hortelã do bolso do casaco']], [
  ['Ler a palavra', 'Com calma e outra luz, dá para ler. Barbante. Passaram {gap} anos achando que era "barbeiro".', 'a palavra da lista: barbante']]);
A('fe_mochila', '3456', 'qua', '', { a: [7, 99], nt: 'enterro' }, 'No fundo de uma mochila velha: um ingresso, meio biscoito e uma pedra. Da pedra você não lembra.', [
  ['Guardar a pedra', 'Foi para a gaveta das coisas sem explicação. Já tinha outra pedra lá.'], ['Pôr no vaso', 'Ficou ótima no vaso. Parecia que a pedra sempre tinha querido isso.', '', 'a pedra que foi morar num vaso']], [
  ['Segurar a pedra', 'Está morna, do fundo da mochila. Ela tem uma volta onde cabe o polegar, e foi por isso que você trouxe. Só por isso.', 'por que a pedra veio: cabia no polegar']]);
A('gr_cha', '34', 'qua', CASA, { tp: 'gripe' }, '{P} entra com o termômetro, a mão na sua testa e um chá de cor duvidosa.', [
  ['Tomar sem perguntar', 'Tinha alho. Tinha mais coisa, mas você parou no alho.', '', 'a mão {dele} na sua testa'], ['Perguntar o que tem', '"Toma." A receita inteira era essa.']], [
  ['Segurar a mão mais um pouco', 'A mão está fria e cheira a alho. {Ele} deixa ficar e diz "trinta e oito e meio", sem olhar o termômetro. Dá trinta e oito e meio.', 'trinta e oito e meio, medido na mão']]);
A('gr_tarde', '56', 'qua', '', { nt: 'enterro', s: c => c.tipo.id === 'gripe' || c.d === 'f' || !(c.job || c.esc) }, 'Do quarto, a tarde tem barulhos que você nunca está em casa para ouvir: uma vassoura, um avião, um homem que passa gritando uma palavra que você não entende.', [
  ['Tentar entender o homem', 'Parecia "olha o pente". Ele passou duas vezes, e ninguém comprou pente.', '', 'o homem que talvez vendesse pente'], ['Dormir no meio', 'Você acordou sem saber se era hoje ou amanhã. Era hoje, de novo.']], [
  ['Ir à janela ver o homem', 'Ele empurra uma roda e afia faca. {gap} anos achando que era pente.', 'o que o homem gritava: ele afiava faca']]);
A('ve_saco', '345', 'sal', CASA, { tp: 'vespera' }, '{P} passa com uma sacola atrás das costas e diz que não é nada. O nada faz barulho de papel de presente.', [
  ['Fingir que não viu', '{Ele} guardou o nada em cima do armário, onde esta família esconde tudo.', 'nada', 'o nada em cima do armário'], ['Perguntar do que é', '"É parafuso." Você nunca tinha visto parafuso com laço.']], [
  ['Fingir melhor desta vez', 'Você faz uma cara tão distraída que {ele} passa duas vezes na sua frente, sem pressa, só pelo gosto de esconder. O laço é vermelho.', 'o laço vermelho atrás das costas {dele}']]);
A('pl_troca', '2', 'coz', 'fi|par|cria|fj|ir', { tp: 'plantao' }, '{P} janta. Você toma o café da manhã. Por quinze minutos, as duas pontas do dia cabem na mesma mesa.', [
  ['Trocar um pedaço', 'Pão com manteiga por uma almôndega. Os dois lados acharam que tinham ganhado.'], ['Ficar até o último minuto', 'Você saiu correndo com o tênis na mão. {P} ficou na porta fazendo hora.', '', '{n} na porta, fazendo hora']]);
A('pl_maq', '3', 'hos', 'co', { tp: 'plantao' }, 'A máquina de café do corredor aceita a sua moeda e não aceita a ideia do café. {P} conhece o ponto certo do tapa.', [
  ['Aprender o tapa', 'É do lado, mais baixo do que parece, e pedindo licença. Saíram dois.', '', 'o ponto certo do tapa na máquina de café'], ['Pedir a moeda de volta', 'Você ainda está pedindo.']]);
A('pl_tres', '4', 'hos', '', { h: 1621, tp: 'plantao' }, 'Três da manhã. Não acontece nada, com muita atenção. Uma lâmpada pisca no fim do corredor, sempre duas vezes.', [
  ['Piscar de volta', 'Você piscou duas vezes para a lâmpada. Ela pensou antes de responder.'], ['Contar os passos do corredor', 'Sessenta e um para ir, sessenta e quatro para voltar.', '', 'o corredor de sessenta e um passos']]);
A('pl_alguem', '5', 'hos', '', { h: 1681, tp: 'plantao' }, 'Um senhor aparece no balcão às quatro. Não tem nada, está sem sono, e viu a luz acesa.', [
  ['Puxar uma cadeira', 'Ele contou de um cavalo chamado Prefeito. Às cinco agradeceu, dormindo em pé.', '', 'um cavalo chamado Prefeito'], ['Mandar para casa', 'Ele foi até a porta, voltou, deixou uma bala no balcão e foi.']]);
A('pl_sol', '6', 'ruaa', '', { tp: 'plantao' }, 'O sol nasce no estacionamento, atrás de um caminhão de pão. Quem chega diz bom dia, quem sai diz boa noite.', [
  ['Dizer bom dia', 'Você disse bom dia e boa noite na mesma frase, e estava cert<o|a> nas duas.', '', 'o sol nascendo atrás do caminhão de pão'], ['Comprar um pão quente', 'Você segurou o pão com as duas mãos até o ponto. Chegou metade.']]);
A('se_caixa', '456', 'cx', 'ir|am', { a: [5, 12], nt: 'enterro gripe', s: c => c.d === 'f' || c.tipo.id === 'semescola' }, 'Uma caixa de geladeira vazia, na calçada, sem dono. {P} viu primeiro. Você viu primeiro também.', [
  ['Foguete', 'Vocês foram à Lua e voltaram para o lanche. A Lua tinha cheiro de papelão.', '', 'a Lua com cheiro de papelão'], ['Casa', 'Tinha janela, regra e aluguel. {P} atrasou o aluguel.']], [
  ['Entrar na caixa', 'Você cabe. {P} também cabe, com o joelho na sua costela. Lá dentro é escuro, quente, e {ele} explica o painel de controle todo outra vez.', 'o painel de controle, desenhado a canetinha']]);
A('fc_cabana', '456', 'cab', 'fi', { nt: 'enterro' }, 'A sala virou cabana: quatro cadeiras, dois lençóis e uma lei que proíbe adulto.', [
  ['Pedir para entrar', 'Tinha senha. Você acertou na terceira tentativa: abacaxi.', '', 'a senha da cabana: abacaxi'], ['Trabalhar na mesa que sobrou', 'A mesa era o telhado.']], [
  ['Dizer a senha de primeira', '"Abacaxi." {Ele} abre o lençol, impressionad{o|a}. Dentro tem almofada, lanterna e meio biscoito, guardado para o caso de você acertar.', 'o meio biscoito guardado na cabana']]);
A('fa_banco', '45', 'rua', '', { tp: 'fama' }, 'Num banco de praça, um senhor joga milho para os pombos. Não faz ideia de quem você é. Pergunta em que você trabalha.', [
  ['"Com gente."', '"Coitad<o|a>." E deu a você metade do milho.', '', 'metade do milho dos pombos'], ['Contar a verdade', '"Ah." Ele continuou com os pombos. Um deles veio até você.']], [
  ['Ficar até acabar o milho', 'Ele fala do joelho, da filha que mora longe, de um pombo chamado Doutor. Em nenhum momento pergunta o seu nome. O milho dura até as cinco.', 'um pombo chamado Doutor']]);
A('fx_foto', '3456', 'sal', 'cria|par', { a: [10, 90], nt: 'enterro' }, 'Atrás do armário caiu uma foto: {p}, mais jovem, com um corte de cabelo que nunca foi mencionado nesta casa.', [
  ['Mostrar', '"Isso era moda." Você procurou alguém na foto com o mesmo cabelo. Não tinha.', '', 'o cabelo {dele} na foto atrás do armário'], ['Guardar para usar um dia', 'Você pôs no bolso. É bom ter um trunfo.']], [
  ['Perguntar do dia da foto', '"Nesse dia choveu e eu perdi um sapato." Sai uma história inteira, com um caminhão, uma prima e um sapato só. Atrás da foto não estava escrito nada. Agora você sabe.', 'a história do sapato perdido na chuva']]);
A('be_peito', '34', 'sal', 'bb', { tp: 'bebe' }, '{P} dormiu no seu peito. Você está com sede, o braço torto e a água a um metro.', [
  ['Não se mexer', 'Uma hora e dez. O braço morreu com honra.', '', 'uma hora e dez sem mexer o braço'], ['Tentar o berço', '{Ele} acordou no último centímetro.']]);
A('be_so', '7', 'cor', 'bb', { h: 1322, tp: 'bebe' }, 'Dez da noite. Você anda no corredor com {p}, oito passos para lá, oito para cá, cantando a única música de que lembra a letra. É a do gás.', [
  ['Cantar até o fim', 'Dormiu no refrão. Você deu mais uma volta, para garantir, ou por gostar.', '', 'a música do gás cantada no corredor'], ['Inventar outra letra', 'Rimava com o nome {dele}, mais ou menos.']], [
  ['Dar mais uma volta', 'Oito para lá, oito para cá. Nesse tamanho {ele} cabe inteir{o|a} entre a sua mão e o seu cotovelo. Você mede, para levar.', 'o tamanho {dele}: da mão ao cotovelo']]);
A('vi_comida', '45', 'coz', 've', { tp: 'visita' }, '{P} abre a sua geladeira, olha para dentro e solta um "hum". É um "hum" de três páginas.', [
  ['Perguntar o que foi', '"Nada. Você que sabe." Às duas havia sopa para uma semana.', '', 'o "hum" de três páginas'], ['Fechar a geladeira', '{Ele} foi para o armário.']], [
  ['Deixar {ele} cozinhar', '{Ele} pede o alho sem dizer "por favor" e canta baixo uma música sem letra. Você passa o alho. Na sua casa, por uma tarde, a cozinha é {dele}.', 'a música sem letra que {ele} cantava picando alho']]);
A('vi_porta', '6', 'por', 've', { tp: 'visita' }, '"Então eu já vou." Isso foi às quatro. A despedida já passou pela sala, pela porta, e agora está na calçada, com a mala voltando para dentro.', [
  ['Oferecer mais um café', '"Só um golinho, que eu já vou."'], ['Encostar na porta e esperar', 'Saiu a melhor história do dia, já com a mão no portão.', '', 'a melhor história, contada com a mão no portão']]);
// OS MOMENTOS QUE SERVEM PARA QUALQUER DIA
// a cozinha
A('cz_cria', '2', 'coz', 'cria', { a: [5, 40], nf: 'cama' }, '{P} coa o café e reclama do pó. "Comprei o fraco sem querer. Agora tem que acabar." O rádio fala do trânsito numa rua onde ninguém desta casa passa.', [
  ['Pedir um gole', '"Pode, com leite." Era leite. Tinha passado perto de um café.', '', '', c => c.a < 14], ['Imitar o homem do rádio', '{P} riu com a boca cheia e teve que limpar a pia.', 'mus', 'a imitação do homem do trânsito'], ['Comer sem falar', '[Os dois|As duas] olhando para o mesmo azulejo trincado. Foi bom.', '', 'o azulejo trincado da cozinha']], [
  ['Perguntar quanto de pó vai', '"No olho." Você pede em colheres. {Ele} estranha, mede no ar e decide: três e um pouquinho. O pouquinho {ele} mostra com os dedos.', 'três colheres de pó e um pouquinho'], ['Sentar do lado, não na frente', '{Ele} pergunta o que você quer. "Nada." "Então passa a manteiga." Você passa a manteiga.', '"então passa a manteiga"']]);
A('cz_par', '2', 'coz', 'par', { nf: 'cama' }, '{P} já está na cozinha, com uma meia de cada cor, lendo a caixa do cereal como quem lê contrato.', [
  ['Perguntar o que diz', '"Que a gente devia comer mais fibra." {Ele} guardou o cereal e comeu bolo.'], ['Avisar da meia', '"Que meia?" {Ele} olhou, pensou e ficou assim o dia todo.', '', 'uma meia de cada cor na cozinha']], [
  ['Reparar na xícara', '{Ele} segura com as duas mãos e não usa a asa. Tanta xícara com asa nesta casa, e {ele} nunca usou nenhuma. Você não tinha visto.', 'as duas mãos na xícara, sem usar a asa']]);
A('cz_fi', '2', 'coz', 'fi', {}, '{P} quer o pão sem casca. Depois quer a casca. Depois quer saber quem inventou {odia}.', [
  ['"Foi um padeiro."', '{Ele} aceitou. À noite ainda estava explicando o padeiro para um urso.', '', 'o padeiro que inventou {odia}'], ['"Não sei."', '{Ele} olhou em volta, procurando outro adulto.']], [
  ['Responder tudo', 'São catorze perguntas em quatro minutos. A última é se você vai ficar velh<o|a>. "Vou." "Muito?" "Bastante." {Ele} dá a casca do pão para você, por garantia.', 'a casca do pão, por garantia']]);
A('cz_so', '2', 'coz', '', { a: [18, 99], s: c => !c.j }, 'Você toma café em pé, usando a pia de mesa. A geladeira conversa com ela mesma.', [
  ['Sentar, pelo menos hoje', 'Prato, xícara, guardanapo. Você quase pediu a conta.', '', 'o guardanapo dobrado para uma pessoa'], ['Continuar na pia', 'Sem migalha, sem prato, sem testemunha.']], [
  ['Abrir a janela', 'O barulho daquela rua: um portão, uma criança, a moto de sempre. Você tinha esquecido a moto.', 'a moto daquela rua, às sete da manhã']]);
A('cz_bilhete', '2', 'coz', 'par|cria', { f: 'cama', aus: 1 }, 'Quando você chegou à cozinha, já não tinha ninguém. Tinha um bilhete de {p} na geladeira: "o pão é de ontem, esquenta".', [
  ['Esquentar o pão', 'Esquentou demais. Dava para bater na porta com ele.', '', 'o bilhete na geladeira: "esquenta"'], ['Responder embaixo', '"Quem manda no pão sou eu." À noite tinha uma tréplica, com desenho.']], [
  ['Ler o bilhete de novo', 'A letra {dele} tomba para a direita quando tem pressa. Você põe no bolso, sabendo que no fim do dia o bolso vai estar vazio. Tira e lê mais uma vez.', 'a letra {dele}, tombada para a direita']]);
A('cz_ir', '2', 'coz', 'ir', { a: [5, 17] }, 'Só existe um copo bom, o do desenho, e {p} chegou primeiro. {Ele} bebe olhando para você.', [
  ['Esperar', 'Você esperou. Quando o copo veio, tinha acabado o leite.'], ['"Esse caiu no chão ontem."', '{Ele} parou no meio do gole. O copo é seu.', '', 'o golpe do copo que caiu no chão']]);
A('cz_bicho', '23', 'coz', 'bi', { nt: 'enterro' }, '{P} já comeu ou diz que não comeu. O pote está limpo demais para um inocente.', [
  ['Dar de novo', '{Ele} comeu pela segunda vez, sem nenhum constrangimento.'], ['Encarar', '{P} sustentou o olhar por seis segundos e foi ver uma coisa em outro cômodo.', '', 'seis segundos de culpa {dele}']]);
A('fx_sofa', '3456', 'sal', '', { a: [9, 99], nt: 'enterro casanova' }, 'Embaixo do sofá: seis tampas, uma peça azul de quebra-cabeça e a prova de que alguém come biscoito deitado.', [
  ['Procurar o quebra-cabeça', 'Era o céu. Faltava aquela peça fazia uns três anos. Encaixou com um barulhinho.', '', 'a peça azul que faltava no céu'], ['Investigar o biscoito', 'Recheio de morango. Só uma pessoa da casa gosta de morango, e é você.']]);
A('no_ir', '7', 'cam', 'ir', { a: [6, 17], nt: 'enterro' }, 'Luz apagada. Do outro lado do quarto, {p} pergunta: "Tá acordad<o|a>?"', [
  ['"Não."', '"Então por que respondeu?" Vocês foram até uma da manhã com isso.', '', '"tá acordad<o|a>?", no escuro'], ['Fingir que dorme', 'Você roncou um pouco, para dar credibilidade. {P} riu.']]);
A('ru_nome', '3456', 'rua', '', { a: [15, 99], nt: 'fama', s: c => !c.t.casa }, 'Um homem atravessa a rua de braços abertos. "Olha quem é!" Ele sabe o seu nome e pergunta do seu joelho. Você não faz ideia de quem seja.', [
  ['"Quanto tempo!"', 'Sete minutos de conversa. Ele mandou um abraço para todo mundo lá, e você prometeu entregar.', 'nome'], ['Perguntar o nome', '"Valdir!" Não ajudou em nada.', '', 'um homem chamado Valdir']], [
  ['"Valdir!"', 'Ele abre os braços de novo, agora com motivo. Vocês falam do tempo e do joelho. Na saída ele diz "você não mudou nada", e hoje é verdade.', 'o nome do Valdir']]);
A('ru_moeda', '3456', 'rua', '', { a: [7, 90], s: c => !c.t.casa }, 'Uma placa num poste: "Procura-se tartaruga. Atende por Ligeiro. Fugiu na quarta". Hoje é {dia}.', [
  ['Procurar um pouco', 'Você olhou embaixo de quatro carros. Num deles tinha outra pessoa procurando.', 'tarta', 'a tartaruga Ligeiro, fugida na quarta'], ['Seguir andando', 'Você olhou para o chão até em casa, sem admitir por quê.', 'tarta']], [
  ['Olhar atrás do poste', 'Está ali. Estava ali o tempo todo, a dois metros da placa, comendo um dente-de-leão. Você deixa. O dono acha na sexta.', 'onde estava a tartaruga: atrás do poste']]);
A('es_quadro', '34', 'esc', '', { a: [6, 14], d: 'u', esc: 1, nt: 'semescola gripe semluz chuva' }, 'Sobrou uma pergunta no quadro, e a professora procura uma vítima com os olhos.', [
  ['Olhar para o teto', 'Ela chamou você. O teto não protege ninguém.'], ['Levantar a mão sem saber', 'Você respondeu "Madagascar". Era matemática.', '', 'a resposta "Madagascar" na aula de matemática']], [
  ['Olhar para a turma', 'Vinte e tantas nucas. De umas cinco você sabe o que vai ser. Nenhuma delas sabe. A da terceira fileira passa um bilhete, e o bilhete é sobre queijo.', 'as nucas da turma']]);
A('tr_marmita', '4', 'tra', 'co', { h: 705, d: 'u', job: 1, cm: 1 }, 'Quinze para o meio-dia, {p} pergunta o que você trouxe de almoço. Já está olhando.', [
  ['Dividir', '{Ele} comeu a sua metade e metade da sua metade.'], ['"Hoje eu não trouxe."', 'A sua bolsa cheirava a alho.', '', 'a bolsa que cheirava a alho']], [
  ['Dividir e perguntar', 'Enquanto come o que é seu, {ele} conta de um sítio, de um barco sem motor, de um filho que toca trombone. Você trabalhou anos do lado do trombone e não sabia.', 'o filho {dele} que tocava trombone']]);
A('cs_sesta', '45', 'sal', '', { nt: 'fama consulta', s: c => c.d === 'f' || !c.job }, 'Depois do almoço a tarde para. Dá para ouvir um relógio, e não tem relógio nesta sala.', [
  ['Deitar no chão fresco', 'Cinco minutos. O piso deixou um desenho na sua bochecha, e ninguém avisou.', 'piso'], ['Procurar o relógio', 'Vinha de dentro do armário. Ninguém sabia que havia um relógio no armário.', '', 'o relógio que batia dentro do armário']], [
  ['Deitar no chão fresco', 'O corpo desce sem negociar com ninguém. Dali se vê embaixo do sofá: um botão, uma tampa e a tesourinha que vão procurar por dois anos.', 'onde estava a tesourinha']]);
A('cs_almoco', '4', 'mes', 'cria', { a: [5, 15], d: 'f', nt: 'enterro semluz' }, 'Quem não comer a abobrinha não ganha sobremesa, avisa {p}. Não tem sobremesa.', [
  ['Comer', 'A sobremesa era uma banana com canela, anunciada com muita pompa.', '', 'banana com canela, anunciada com pompa'], ['Esconder embaixo do arroz', '{P} esperou você terminar para levantar o arroz com o garfo.', '', 'a abobrinha embaixo do arroz']], [
  ['Comer tudo e pedir mais', '{Ele} olha para a abobrinha, olha para você, e serve outra vez, bem devagar, para o caso de ser um sonho.', 'abobrinha, repetida']]);
A('cs_jogo', '5', 'sal', 'fi', { nt: 'enterro' }, '{P} aparece com o jogo na mão e uma regra nova. "Joga comigo?" Você está no meio de uma coisa.', [
  ['"Agora."', 'A regra nova é que {ele} ganha. Você perdeu quatro vezes e contestou duas.', '', 'a regra nova, feita para você perder'], ['"Cinco minutos e eu vou."', '"Tá." {Ele} foi sentar no corredor, para esperar.', 'prom', 'os cinco minutos prometidos']], [
  ['Jogar até o fim', 'São quarenta minutos. Você nunca soube que ali cabiam quarenta minutos. {Ele} trapaceia muito mal, com o corpo inteiro.', 'quarenta minutos, que cabiam ali']]);
A('cs_jogo2', '7', 'cor', 'fi', { f: 'prom' }, 'No corredor, {p} dormiu sentad{o|a}, com o jogo montado na frente. A sua peça já está na primeira casa.', [
  ['Levar para a cama', '{Ele} abriu um olho: "É a sua vez".', '', '"é a sua vez", dito dormindo'], ['Fazer a sua jogada', 'Você andou quatro casas. De manhã, {ele} já tinha jogado também.']]);
A('cs_pergunta', '567', 'sal', 'fj', {}, '{P} saiu do quarto. Atravessou a sala, abriu a geladeira, olhou, suspirou e está voltando. Você tem uns seis segundos.', [
  ['Perguntar como foi', '"Normal." Mas parou no batente. Ficou ali quase um minuto, sem dizer mais nada, por perto.', '', 'um minuto no batente da porta'], ['Oferecer pão', '{Ele} sentou, comeu três e falou de uma pessoa chamada "ninguém".', '', 'uma pessoa chamada "ninguém"']], [
  ['Não perguntar nada', 'Você chega para o lado no sofá e olha para a frente. {Ele} passa, volta e senta. A televisão está desligada. Vocês assistem.', 'a televisão desligada, assistida [pelos dois|pelas duas]']]);
A('cs_ve', '3456', 'tel', 've', { a: [19, 90], aus: 1, nt: 'visita enterro' }, 'Toca o telefone. É {p}, para perguntar uma coisa e contar outras nove.', [
  ['Ouvir as nove', 'A oitava era a melhor: um vizinho, uma escada e um pudim.', '', 'a história do vizinho, da escada e do pudim'], ['"Eu ligo mais tarde."', '"Então tá, mais tarde você liga." Isso ficou na cozinha com você.']]);
A('cs_viz', '3456', 'por', 'vz', { a: [18, 95], cm: 1, nt: 'casanova' }, '{P} está na porta, com uma tigela coberta por um pano. A tigela é sua. Fazia três anos.', [
  ['Fingir que nem lembrava', 'Voltou com bolo dentro. Juros.', '', 'a tigela que voltou com juros'], ['Perguntar pela outra', '"Que outra?" Vocês [dois|duas] sabiam qual outra.', '', 'a outra tigela, da qual ninguém falou']]);
A('cs_quintal', '456', 'rua', 'am|ir', { a: [6, 13], nt: 'enterro gripe semluz chuva' }, 'A bola caiu no quintal do lado. {P} olha para o muro, para você, e para o muro de novo.', [
  ['Pular', 'Do outro lado tinha a bola, outras três bolas e uma galinha muito séria.', '', 'a galinha séria do quintal do lado'], ['Tocar a campainha', 'Atenderam, devolveram a bola e deram um suco. Isso estragou a lenda.']], [
  ['Pular sem pensar', 'Um pé no tijolo solto, a mão na quina, e pronto. Você fica um tempo montad<o|a> no muro. Dali dá para ver a casa inteira, com todo mundo dentro.', 'a casa inteira, vista de cima do muro']]);
A('cs_neto', '456', 'sal', 'ne', { a: [48, 99], nt: 'enterro' }, '{P} quer saber se no seu tempo já existia escada.', [
  ['"Só para subir."', '"E para descer?" "A gente pulava." {Ele} olhou para os seus joelhos e entendeu tudo.'], ['Contar a verdade', 'A verdade decepcionou. Você acrescentou um dinossauro.', '', 'o dinossauro acrescentado por educação']]);
A('cs_bicho', '34567', 'sal', 'bi', { nt: 'enterro' }, c => '{P} ' + (c.P.bi.species === 'Gato' ? 'mia' : 'late') + ' para o nada, no canto da sala. Você olha para o nada. O nada parece incomodado.', [
  ['Conferir o canto', 'Tinha uma meia. Era a que faltava desde o inverno.'], ['Ficar do lado {dele}', 'Vocês enfrentaram o nada juntos. Ele recuou.', '', 'a vitória contra o nada, com {n}']], [
  ['Chamar pelo nome', '{P} vira a cabeça, com aquela orelha. O nada perde na mesma hora. Você chama mais uma vez, sem precisar, para ver a orelha.', 'a orelha {dele}, quando ouvia o nome']]);
A('cs_espelho', '237', 'ban', '', { a: [30, 99], nt: 'enterro' }, 'No espelho, um fio de sobrancelha comprido demais aponta para o teto. Ontem ele não estava lá.', [
  ['Arrancar', 'Você espirrou três vezes e ficou com uma lágrima, de um olho só.'], ['Dar uma chance', 'Você penteou. Ele esperou você sair.', '', 'o fio de sobrancelha que apontava para o teto']]);
A('cs_chave', '56', 'por', '', { a: [14, 90], cm: 1, s: c => !c.t.casa }, 'Na porta de casa, todos os bolsos. De novo, todos os bolsos. Pela janela dá para ver a chave, descansando em cima da mesa.', [
  ['Sentar no degrau', 'Passaram um gato, um vizinho e a sua dignidade. O gato ficou.', '', 'o gato que ficou com você no degrau'], ['Tentar a janela do banheiro', 'Você entrou até a metade e passou um tempo sendo metade de cada coisa.']], [
  ['Ficar no degrau', 'O degrau ainda está quente do sol. A rua passa inteira na sua frente, e você sabe o nome de todo mundo.', 'o degrau quente às cinco e meia']]);
A('cz_liq', '2', 'coz', '', { a: [10, 95], nf: 'cama', nt: 'semluz enterro' }, 'O liquidificador só liga se alguém segurar a tampa, o fio e a respiração.', [
  ['Segurar os três', 'Deu vitamina. Respirar, só depois do segundo copo.', '', 'o liquidificador que pedia três mãos'], ['Comer a banana inteira', 'A banana ficou aliviada.']]);
A('cz_formiga', '3456', 'coz', '', { a: [6, 99], nt: 'enterro' }, 'Uma fila de formigas sai do açúcar e some atrás do azulejo. Cada uma leva um grão e um plano.', [
  ['Seguir com o dedo', 'Atrás do azulejo tem mais cozinha do que você pensava.', '+20', 'a estrada das formigas atrás do azulejo'], ['Mudar o açúcar de lugar', 'Elas levaram quatro minutos para achar. Você, da próxima vez que quis café, levou quinze.']], [
  ['Acompanhar até o fim', 'A fila passa pelo rodapé, sobe o batente e entra num buraco do tamanho de um grão de arroz. Você põe um grão de arroz na porta. À noite, não está mais.', 'o grão de arroz na porta das formigas']]);
A('cs_camisa', '2', 'qua', '', { a: [14, 95], nf: 'cama', nt: 'enterro gripe' }, 'A camisa está do avesso. Você percebeu com um braço já dentro.', [
  ['Começar de novo', 'Ficou do lado certo e de trás para a frente.', '', 'a camisa que não acertou nenhum lado'], ['Sair assim mesmo', 'Três pessoas elogiaram a costura.']]);
A('cs_banho', '237', 'cor', CASA, { a: [8, 95], nt: 'enterro' }, '{P} está no banheiro há vinte e cinco minutos. Dá para ouvir a torneira e um pedaço de discurso.', [
  ['Bater na porta', '"Já vou." O "já" durou um pão com manteiga e uma maçã.', '', 'o discurso atrás da porta do banheiro'], ['Escutar o discurso', 'Era para o espelho, e {ele} estava ganhando.']], [
  ['Bater palma no fim', 'Silêncio lá dentro. A porta abre dois dedos. "Você ouviu tudo?" Você diz que só o final. {Ele} pergunta se o final estava bom.', 'o final do discurso {dele}']]);
A('cs_controle', '3456', 'sal', CASA, { a: [6, 99], nt: 'enterro semluz' }, 'O controle da televisão sumiu. {P} jura que estava com você. Você jura a mesma coisa, ao contrário.', [
  ['Levantar as almofadas', 'Uma moeda, um grampo e o controle do aparelho antigo, que ninguém teve coragem de jogar fora.', '', 'o controle de um aparelho que não existe mais'], ['Procurar no lugar impossível', 'Estava na geladeira, do lado da manteiga. Vocês [dois|duas] olharam para a manteiga.', '', 'o controle dentro da geladeira']]);
A('cs_gilmar', '3456', 'tel', '', { a: [18, 99], nt: 'enterro' }, 'O telefone toca. É uma gravação, e ela quer falar com uma pessoa chamada Gilmar.', [
  ['Explicar para a gravação', 'Ela pediu para você aguardar. Você aguardou, por educação.', '+12', 'a gravação que procurava o Gilmar'], ['Dizer que é o Gilmar', 'O Gilmar deve quarenta e nove prestações de um colchão. Você desligou preocupad<o|a> com ele.', '', 'as quarenta e nove prestações do Gilmar']], [
  ['Torcer pelo Gilmar', 'Você sabe de uma coisa que a gravação não sabe: daqui a uns meses ela para de ligar. Ou ele pagou, ou mudou de colchão.', 'a dívida do Gilmar, que um dia acabou']]);
A('cs_carta', '45', 'por', 'vz', { a: [18, 95], cm: 1, nt: 'casanova enterro' }, '{P} veio entregar uma carta sua, que caiu na casa errada. Já sabe o que ela diz.', [
  ['Agradecer', '"Eu não abri." Pausa. "Parabéns pelo desconto."', '', 'o desconto que {n} soube antes'], ['Perguntar o que diz', '{Ele} contou em voz baixa, com pena. Era a conta da água.']]);
A('ru_fila', '3456', 'rua', '', { a: [18, 90], cm: 1, s: c => !c.t.casa }, 'Tem uma fila na calçada, de umas vinte pessoas. Ninguém sabe dizer para quê.', [
  ['Entrar na fila', 'Era para medir a pressão. Doze por oito. Duas pessoas deram parabéns.', '+20', 'a fila que era para medir a pressão'], ['Perguntar lá na frente', 'O primeiro disse que só tinha encostado na parede. Ninguém foi embora.', '', 'o homem que começou uma fila encostando na parede']]);
A('ru_chuva', '456', 'rua', '', { a: [7, 95], s: c => !c.t.casa }, 'Um guarda-chuva aberto atravessa a rua sem ninguém embaixo. Espera um carro passar e continua.', [
  ['Correr atrás', 'Você pegou na esquina. Uma senhora agradeceu, do segundo andar, e pediu para deixar na portaria.', '+15', 'o guarda-chuva que atravessou a rua sozinho'], ['Dar passagem', 'Ele virou à esquerda. Parecia saber o caminho.']]);
A('ru_pao', '3456', 'rua', '', { a: [6, 95], s: c => !c.t.casa }, 'Um cachorro vem pela calçada com uma sacola de pão na boca e ninguém atrás.', [
  ['Ir atrás', 'Ele entrou numa casa amarela, deixou a sacola na mesa e voltou à porta, para ver se você precisava de alguma coisa.', '+15', 'o cachorro que buscava o pão'], ['Dar bom dia', 'Ele fez que sim com a cabeça. Não dava para responder de boca cheia.']], [
  ['Ir atrás outra vez', 'Casa amarela, portão baixo. Desta vez alguém abre a janela: "Ele trouxe o troco?" Trouxe. Está no fundo da sacola, dentro de um papel.', 'o troco no fundo da sacola']]);
A('tr_elev', '34', 'tra', 'co', { d: 'u', job: 1, cm: 1 }, 'O elevador parou entre dois andares. Dentro estão você, {p} e uma torta que era para uma festa às três.', [
  ['Conversar sobre a torta', 'Era de limão. Vocês combinaram uma versão, e na versão nunca existiu torta.', '+30', 'a torta de limão no elevador'], ['Apertar todos os botões', 'Abriu num andar onde ninguém conhecia vocês. Ofereceram café.', '+10']]);
// a noite
A('no_ponto', '7', 'ban', '', { a: [10, 95], nt: 'semluz enterro' }, 'O chuveiro só tem duas temperaturas: gelo e sopa. Entre as duas existe um ponto, da largura de um fio de cabelo.', [
  ['Procurar o ponto', 'Você achou. Alguém abriu a torneira da cozinha.', '', 'o ponto exato do chuveiro', 'j'], ['Procurar o ponto', 'Você achou e não se mexeu por onze minutos.', '', 'o ponto exato do chuveiro', 's'], ['Escolher a sopa', 'Você saiu cozid<o|a>.']]);
A('no_mosca', '7', 'cam', '', { a: [8, 99], nt: 'enterro' }, 'Luz apagada. Um pernilongo passa rente à sua orelha, para avisar que chegou.', [
  ['Acender a luz', 'Não tem pernilongo nenhum. Nunca teve. Você apagou, e ele voltou a contar a mesma história.', '', 'o pernilongo que só existia no escuro'], ['Cobrir a cabeça', 'Ele esperou do lado de fora, assobiando.']]);
A('no_filme', '7', 'tv', 'par', { nt: 'semluz enterro' }, '{P} escolhe o filme há quarenta minutos. O filme tem noventa.', [
  ['Aceitar qualquer um', '{Ele} dormiu no começo. Você viu até o fim para contar, e {ele} jurou que tinha visto.', '', '{n} dormindo no começo do filme'], ['Escolher você', 'Às onze, vocês conheciam a história de trinta filmes.']], [
  ['Ver {ele} em vez do filme', '{Ele} dormiu no começo, de boca aberta, com a mão no seu joelho. Da outra vez, você tirou a mão para alcançar o controle.', 'a mão {dele} no seu joelho durante o filme']]);
A('no_raposa', '7', 'cam', 'cria', { a: [5, 10], nt: 'enterro' }, '{P} conta a história da raposa e, de sono, pula uma parte. Você conhece a parte.', [
  ['"E a ponte?"', '{Ele} voltou até a ponte.', '', 'a ponte da história da raposa'], ['Deixar pular', 'A raposa chegou mais cedo em casa. {P} dormiu antes dela.']], [
  ['Pedir a história inteira', '{Ele} suspira, começa do começo e faz a voz do rio. Você não lembrava que o rio tinha voz.', 'a voz do rio, na história da raposa'], ['Fingir que dormiu', '{Ele} para de contar, espera, e não vai embora. Fica ali um tempo, no escuro, cobrindo um pé que já estava coberto.', 'o que {ele} fazia quando você dormia']]);
A('no_janela', '7', 'jan', '', { a: [10, 99] }, 'Na janela da frente tem sempre uma luz acesa a esta hora. Nunca se viu quem é.', [
  ['Acenar', 'A luz apagou e acendeu de novo. Vocês nunca mais tocaram no assunto.', '', 'a janela que respondeu'], ['Só olhar', 'Alguém regava uma planta com um copo, com toda a calma do mundo.', '', 'alguém regando uma planta com um copo']]);
A('no_louca', '7', 'coz', CASA, { a: [13, 95], nt: 'semluz fama enterro' }, 'Você lava, {p} seca. {Ele} segura um prato contra a luz e devolve para a pia, sem comentário.', [
  ['Lavar de novo', 'Voltou outra vez. No terceiro turno vocês já estavam rindo do prato.', '', 'o prato que voltou três vezes'], ['Trocar de função', 'Você achou defeito em todos. É muito mais gostoso secar.']], [
  ['Lavar bem devagar', 'Tem água quente, um pano no ombro {dele} e conversa pela metade. Você sujou dois copos limpos para render.', 'dois copos sujos de propósito']]);
A('no_radio', '7', 'sal', '', { a: [18, 99], s: c => !c.j, nt: 'semluz enterro' }, 'A casa do lado está dando uma festa pequena. Você conhece a festa inteira pela parede.', [
  ['Bater para abaixarem', 'Bateram de volta, convidando. Você foi de chinelo e ficou até a sobremesa.', '', 'o convite que veio pela parede'], ['Dançar do lado de cá', 'Ninguém soube que a festa tinha mais um.']]);

// O QUE O DIA COBRA À NOITE: uma frase colada no último momento, se a marca ficou ligada
UD.ECO = {
  nome: 'No escuro, sem aviso, às onze e quarenta: Valdir. O homem da rua se chamava Valdir.',
  mus: 'A música da manhã ainda está na sua cabeça, e {casa|alguém na rua} acaba de cantar o mesmo pedaço.',
  piso: 'No espelho do banheiro, você descobriu o desenho do piso na sua bochecha. Tinha passado a tarde inteira assim.',
  tarta: 'Você pensou na tartaruga Ligeiro, lá fora, indo.',
  derrete: 'A geladeira voltou a falar, magoada, tudo de uma vez.',
  disf: 'O boné ficou na cadeira, com o formato da sua cabeça, mais famoso do que você.',
  nada: 'Em cima do armário, o nada fez um barulhinho de papel.'
};
UD.IGUAL = ['Igual a quando você tinha {ia} anos. Você até fez a mesma cara.', 'Você já sabia como acabava. Acabou assim.', 'Deu no mesmo. Faz {ig} que dá no mesmo.', 'Da outra vez teve mais graça. Desta vez foi mais rápido.', 'Você mudou a cara, para variar. O resultado não reparou.', 'Aos {ia} anos você achou que da próxima vez faria diferente. Esta era a próxima vez.', 'Faz {ig}, e continua sendo a primeira ideia que aparece.']; // a mesma escolha, no mesmo momento, noutro ano
UD.FIM = [ // as últimas escolhas do dia
  ['Apagar a luz', 'Você apagou.'], ['Conferir a porta mais uma vez', 'Estava fechada. Agora está fechada e conferida.'], ['Ler mais uma página', 'Você leu a mesma página três vezes. Era boa.'], ['Beber água no escuro', 'Você acertou o caminho, a porta e o copo. Errou a quina.'],
  ['Pensar em amanhã', 'Amanhã não quis conversar.'], ['Puxar o cobertor até o nariz', 'O pé ficou de fora. Sempre fica.'], ['Virar o travesseiro', 'O outro lado estava esperando a vez.'], ['Procurar a ponta do lençol', 'Você achou. Soltou a outra.'], ['Olhar para o teto', 'O teto já estava olhando.'], ['Fechar um olho de cada vez', 'O esquerdo dormiu primeiro.'], ['Pôr o celular para carregar', 'O fio só funciona se ninguém respirar. Você não respirou.']
];

// VOLTAR A UM DIA (65 anos ou mais): o começo, o fim e o que serve para qualquer um
UD.VOLTA = {
  abre: [ // antes de entrar
    'Você fecha os olhos na poltrona. Quando abre, o teto é o de {y}.', 'O despertador toca um toque que não se fabrica mais. É {dia}, {y}.', 'Você acorda antes da hora, como sempre, e a cama é outra. É a de {y}.'],
  sabe: [ // quem já morreu, e quantos anos faltavam ({f} = "quatro anos", "alguns meses")
    '{P} está vindo pelo corredor. {Faltam}, e só você sabe.', 'Dá para ouvir {p} no outro cômodo, procurando os óculos. Ainda tem {f}. {Ele} está preocupad{o|a} com os óculos.', '{P} está em casa. Tem {f} pela frente e acha que hoje é {umdia} como {outras}. É.'],
  sabeL: ['Neste momento, do outro lado da cidade, {p} está procurando a chave. {Faltam}. {Ele} vai achar a chave.', 'Se você ligar agora, {p} atende. {Faltam}, e o telefone daquele tempo está ali, no lugar dele.'],
  sabeC: ['{P} ainda dorme, com uma perna para fora da cama. Você fica um tempo na porta do quarto.'],
  sabeB: [c => (c.P.bi.species === 'Gato' ? '{P} está sentad{o|a} no seu peito, esperando você abrir o olho. Pesa mais do que você lembrava.' : '{P} está atrás da porta, respirando alto, esperando você acordar. Abanando, a julgar pelo barulho.')],
  todos: ['Está todo mundo onde estava. Ninguém sabe que você não é d<o|a> {a} anos.', 'Do lado de fora, os carros antigos ainda são novos.'],
  corpo: [ // no lugar das escolhas da manhã
    ['Levantar de uma vez', 'Você levanta sem apoiar a mão em nada. Senta e levanta de novo, só para conferir.', 'levantar sem apoiar a mão'], ['Olhar para as mãos', 'Lisas, com uma mancha de caneta. Você abre e fecha. Elas não reclamam.', 'as mãos com {a} anos'], ['Andar descalç<o|a> pela casa', 'Os pés lembram do caminho melhor do que você: a tábua que range, o degrau, o frio da cozinha.', 'o caminho da casa, descalç<o|a>'],
    ['Encostar a mão na parede', 'A tinta tem um caroço perto do interruptor. Você passa o dedo nele, como passava, sem nunca ter reparado que passava.', 'o caroço na tinta, perto do interruptor'], ['Correr até o portão e voltar', 'Dá. Você chega sem precisar inventar que ia buscar alguma coisa.', 'a corrida até o portão']],
  gente: [ // com alguém, quando o momento não traz a sua
    ['Olhar mais um pouco', '{P} percebe. "Que foi?" "Nada." "Então para, que eu fico achando que tem coisa no meu dente."', 'o jeito {dele} de perguntar "que foi?"'], ['Reparar nas mãos {dele}', 'Tem uma cicatriz pequena no polegar. Você pergunta. "Lata de milho, faz anos." Era só ter perguntado.', 'a história da cicatriz: lata de milho'], ['Pedir para repetir', 'Você ouviu. Pede assim mesmo. {Ele} repete mais alto, achando que é o seu ouvido. Melhor ainda.', 'a voz {dele}, duas vezes'],
    ['Contar uma piada do futuro', 'Você tem {gap} anos de piada guardada e gasta uma. {P} ri até tossir, e pergunta onde você ouviu.', 'a risada {dele} com uma piada adiantada'], ['Chegar mais perto', '{Ele} cheira a sabonete, a cozinha e a um casaco que passou o ano no armário. Você fica até {ele} dizer "licença".', 'o cheiro {dele}: sabonete, cozinha, casaco'], ['Agradecer uma coisa à toa', '"Obrigad<o|a> por aquele dia." "Que dia?" Você diz que esqueceu qual. {Ele} diz "de nada", por garantia.', '"de nada", por garantia']],
  crianca: [['Olhar mais um pouco', '{P} percebe e faz uma careta. Você devolve. Isso dura bastante, porque ninguém quer ser {o primeiro|a primeira} a parar.', 'a careta {dele}'], ['Pegar no colo', '{Ele} já estava ficando grande para isso. Você não lembrava qual tinha sido a última vez. Pode ter sido esta.', 'o peso {dele} no colo'], ['Perguntar qualquer coisa', 'A resposta demora doze minutos e passa por um jacaré.', 'a resposta que passava por um jacaré']],
  bicho: [['Coçar atrás da orelha', 'No lugar certo, que você não esqueceu. A pata de trás começa a bater sozinha.', 'o lugar certo, atrás da orelha {dele}'], ['Ficar parad<o|a>', '{P} dá duas voltas e deita em cima do seu pé. Você não tem mais nenhum compromisso.', '{n} em cima do seu pé']],
  igual: [0, 2, 3, 5], // criança com criança: destas de cima
  so: [ // sem ninguém
    ['Abrir a janela', 'O ar daquele ano. Alguém frita alho, alguém chama um menino pelo nome inteiro.', 'o nome inteiro do menino da rua'], ['Demorar', 'Você faz a mesma coisa, só que devagar. Descobre que a pressa daquele dia não era para nada.', 'a pressa daquele dia, que não era para nada'], ['Abrir a geladeira e olhar', 'Meio limão, um pote com feijão, um iogurte com nome. Você lê o nome.', 'o iogurte com nome na geladeira'],
    ['Escutar', 'Um portão, um rádio, uma bola na parede. Você sabe de que casa vem cada um.', 'de que casa vinha cada barulho'], ['Olhar o calendário', 'Tem um dia circulado de vermelho, mais para a frente. Você nem lembrava do que era. Era dentista.', 'o dia circulado de vermelho: dentista']],
  longe: [ // sem ninguém e fora de casa
    ['Demorar', 'Você faz a mesma coisa, só que devagar. Descobre que a pressa daquele dia não era para nada.', 'a pressa daquele dia, que não era para nada'], ['Olhar em volta', 'Um casaco esquecido, um copo pela metade, um relógio três minutos adiantado. Você deixa o relógio como está.', 'o relógio três minutos adiantado'],
    ['Fazer tudo igual', 'Palavra por palavra. Você lembrava de tudo, menos de que estava de bom humor.', 'o bom humor daquele dia'], ['Sentar um pouco', 'Naquele dia não deu tempo de sentar. Dali se vê quem entra, quem sai e quem só passa na frente e desiste.', 'quem passava na frente e desistia']],
  fim: ['À meia-noite o dia acaba, como acabou. Você já sabe que ninguém vai se despedir, porque ninguém está indo a lugar nenhum.', 'Você tenta ficar de olho aberto. O sono daquela idade é pesado e não discute.', 'A luz do corredor fica acesa por baixo da porta. Alguém passa, para um segundo, e segue.'],
  boa: ['Dizer boa noite', '"Boa noite." Do outro cômodo respondem, sem levantar a voz, como se houvesse outras.', '"boa noite", do outro cômodo'], apaga: ['Apagar a luz', 'O interruptor daquela casa ficava do lado errado. A sua mão vai direto.', 'o lado errado do interruptor'], fica: ['Deixar a luz acesa', 'Você deixa. Ela apaga sozinha, às sete da manhã de hoje.', 'uma luz acesa em {y}'],
  acorda: ['A poltrona, a manta, {ag} anos. Nada mudou no mundo.', 'Você está de volta, com {ag} anos e a mesma manta. O mundo não percebeu.'],
  liga: [ // alguém daquele dia ainda vive
    'Você contou para {p} que tinha lembrado {daquele}. "Que {dia}?"', 'Você perguntou se {p} lembrava. {Ele} não lembrava de nada, e completou um detalhe que você tinha perdido.', '{P} ouviu tudo e disse que não foi assim. Contou do jeito {dele}. Eram dois dias muito parecidos.'],
  depois: [ // no ano seguinte, uma linha: {k} é o que veio
    'De vez em quando você ainda confere se não perdeu: {k}. Não perdeu.', 'Perguntaram do que você estava rindo, sem companhia, na fila. Era {dk}.', 'Você anotou num papel, para não perder outra vez: {k}.'],
  linha: ['Você voltou a {umdia} de {y}. O dia correu igual. Você trouxe {k}.', 'Por um dia, foi {y} outra vez, com todo mundo no lugar. Você voltou com {k}.', 'Você passou {umdia} em {y}, do começo ao fim. Ninguém notou nada. Você trouxe {k}.']
};

// ANOS DEPOIS: o detalhe volta sozinho ({k} o que ficou, {dk} "do balde", {dia} e {y} de quando era)
UD.ECOA = ['Do nada, no meio da louça, você lembrou {dk}. Era {umdia} de {y}. Não tinha acontecido nada naquele dia.', 'Você parou com a chave na mão. Tinha acabado de lembrar {dk}, de {y}, sem motivo nenhum.', 'Perguntaram em que você estava pensando. Você disse "em nada". Era mentira: {k}, em {y}.', 'Um cheiro na rua trouxe {k}. Fazia {gap} anos. Quando você virou a esquina, tinha ido embora.', 'Numa noite sem sono, no lugar dos carneiros, você ficou com {k}. {Dia}, {y}. Dormiu em seguida.', 'Esqueceu o que ia buscar no quarto. Em compensação, lembrou {dk}, de {gap} anos atrás.'];
UD.ULTIMA = ['No fim, você lembrou {dk}. Era {umdia} de {y}, e naquele dia não tinha acontecido nada.', 'A última lembrança foi pequena: {k}, {numdia} de {y}.', 'Perto do fim, com tanta coisa grande para lembrar, você ficou com {k}. {Dia}, {y}.'];
UD.LINHA = ['Você viveu {umdia} {inteir}, hora por hora. Guardou {k}.', 'Um dia sem importância, vivido até o fim. O que ficou: {k}.', 'Nada aconteceu {numdia} de {y}, e você estava lá. O que ficou: {k}.', 'Você prestou atenção num dia comum. Trouxe {k}.', '{Odia} não entrou para a história. Para a sua, entrou por causa disto: {k}.', 'Você passou {umdia} {inteir} sem pressa. De lá, trouxe {k}.', 'Ninguém vai perguntar o que você fez {numdia} de {y}. Se perguntarem, a resposta é curta: {k}.', 'Café, relógio, janela, sono. Coube tudo {numdia}, e ainda {k}.', 'Era para ser só mais {umdia}. Você olhou de perto e guardou {k}.', 'Do café da manhã à luz apagada, {umdia}. No bolso, {k}.'];
})();
