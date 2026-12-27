/* BoboLife — O que você sonha dormindo (prefixo so_): o sonho que volta a vida inteira, o que havia atrás da porta, e o molde dos textos.
   CARREGAR DEPOIS de sono_txt.js e ANTES de sono.js.

   SO.V[tipo] = { l: linhas do diário por fase (1 criança, 2 jovem, 3 adulto, 4 maduro, 5 o último), k: linha para quem já era adulto na primeira vez,
     f: as cinco fases (mesmo molde de sono_txt.js, sem z), e: ao entrar, sim / nao: a frase da tela de morte ({$q} é o que havia lá), j: a mesma noite na cabeça de outra pessoa }
   SO.PORTAS: o que havia atrás da porta. Sai da vida que a pessoa teve. { id, w: G => peso, s: G => { a, v }, q: frase curta, t: a cena } */
'use strict';
(function () {
const B = window.B, SO = B && B.sys && B.sys.sono;
if (!SO || !SO.L) return;
const vida = c => c.G || B.G;
const V = SO.V = {};

V.corredor = {
  l: [['Você sonhou com um corredor tão comprido que a porta do fim era do tamanho de uma unha.', 'De madrugada você andou por um corredor que não acabava. Lá no fim tinha uma porta.', 'No sonho, a sua casa tinha um corredor que ia até outro bairro.', 'Você sonhou com um corredor, um tapete sem fim e uma porta lá longe.'],
    ['O corredor comprido voltou. Agora ele tem portas dos lados.', 'De madrugada você estava outra vez naquele corredor.', 'Você sonhou outra vez com o corredor. Contou as portas dos lados e se perdeu na conta.', 'O corredor sem fim voltou, com uma maçaneta de cada lado.'],
    ['Você sonhou de novo com o corredor. Alguém tinha pendurado quadros.', 'O corredor comprido apareceu de novo, encerado.', 'O corredor voltou. Agora tinha quadros, todos um pouco tortos.', 'De madrugada, o corredor de novo. O chão brilhava, e dava para escorregar de meia.'],
    ['O corredor outra vez. Parecia mais curto.', 'Você sonhou com o corredor de sempre. Tinha gente rindo atrás da porta.', 'O mesmo corredor, uns metros a menos. Do outro lado da porta, alguém ria.', 'Você sonhou com o corredor de sempre. Dava para ouvir talher e conversa lá no fim.'],
    ['Você sonhou com o corredor de sempre. Ele tinha três passos.', 'O corredor de sempre voltou, e desta vez cabia num tapete.', 'No sonho, o corredor acabava logo ali. A porta ficava ao alcance da mão.', 'Você sonhou com o corredor comprido. Ele tinha ficado do tamanho de um corredor.']],
  k: 'Voltou um sonho de quando você era criança: um corredor comprido, com uma porta no fim.',
  f: [
    { a: 'Um corredor comprido. O chão é o da sua casa, o teto é o da escola. No fim tem uma porta, com luz embaixo.',
      o: [['Correr até lá', 'b', 'Quanto mais você corria, mais ele esticava.', [160, 250]], ['Ir na ponta do pé', 'e', 'Você quase chegou, na ponta do pé.']],
      b: 'Quanto mais você corre, mais o corredor estica. Ele está achando graça.', e: 'Assim ele não percebe. Você chega perto, perto, perto, e alguém chama para o café.',
      m: 'Era café mesmo. Você contou os passos da cama até a cozinha. Deu nove.' },
    { a: 'O corredor outra vez. Agora tem portas dos lados, e em cada uma está escrito o que esperam de você.',
      o: [['Abrir uma delas', 'b', 'Todas as portas dos lados eram armários de vassoura.', [52, 240]], ['Seguir para a do fim', 'e', 'A porta do fim crescia junto com você.']],
      b: 'É um armário de vassouras. Todas as portas dos lados são armários de vassoura. Você já desconfiava.', e: 'Você anda a noite inteira e gasta um par de tênis. A porta do fim continua longe. Ela cresce junto com você.',
      m: 'Você acordou com os pés cansados. Eles não acreditaram que era a cama.' },
    { a: c => 'O mesmo corredor. Alguém encerou o chão e pendurou quadros. ' + (c.v.m1 ? 'Embaixo de um deles está escrito: “{$m1}”.' : 'Em todos eles você saiu piscando.'),
      s: G => { const M = SO.marcos(G); return { v: { m1: M.length ? B.pick(M).t : '' } }; },
      o: [['Bater na porta', 'b', '“Ainda não”, disseram lá de dentro. Não foi de mau jeito.', [160, 250]], ['Olhar pela fechadura', 'e', 'Do outro lado também tinha um olho.', [178, 262]]],
      b: 'Do outro lado, alguém para de falar. Depois diz: “ainda não”. Não foi de mau jeito.', e: 'Do outro lado tem um olho olhando. Ele pisca primeiro.',
      m: 'Você foi beber água de madrugada. O corredor de casa estava do tamanho de sempre. Você conferiu.' },
    { a: 'O corredor está mais curto. Ou o seu passo aprendeu. A luz embaixo da porta anda de um lado para o outro, como quem arruma a casa.',
      o: [['Girar a maçaneta', 'b', 'Faltou um tiquinho para a porta abrir.', [186, 250]], ['Encostar o ouvido', 'e', 'Lá dentro, riam antes do fim da história.']],
      b: 'A maçaneta gira, gira, gira. Falta um tiquinho, e o despertador não sabe disso.', e: 'Tem barulho de talher. Alguém conta uma história, e as pessoas riem antes do fim, porque já conhecem.',
      m: c => c.q === 'b' ? 'Você acordou com a mão fechada, do tamanho certo de uma maçaneta.' : 'Você acordou com vontade de contar uma história que todo mundo já conhecia. Contou.' },
    { a: 'O corredor tem três passos. Sempre teve. A porta do fim está encostada.', o: [['Abrir', 'q', '', [160, 200]], ['Ficar um pouco aqui fora', 'e', '']], e: 'A porta espera. Ela nunca teve pressa.' }
  ],
  e: 'Você empurra com um dedo.', sim: 'A porta no fim do corredor dava para {$q}.', nao: 'Você nunca abriu a porta no fim do corredor. Ela dava para {$q}.',
  j: 'passou a noite no meio de um corredor comprido, de costas, esperando alguém chegar.' };

V.onibus = {
  l: [['Você sonhou com um ônibus que não parava em ponto nenhum.', 'De madrugada você andou de ônibus sem sair da cama. Ele não parava.', 'Você sonhou que pegava um ônibus de pijama. Ele não parava.', 'No sonho, um ônibus passou três vezes na frente da sua casa, com você dentro.'],
    ['O ônibus que não para voltou. No letreiro estava escrito CALMA.', 'De madrugada você estava outra vez naquele ônibus, em pé.', 'O ônibus que não para voltou. Os bancos estavam cheios de mochilas.', 'Você sonhou com o mesmo ônibus. No lugar do destino, ele pedia CALMA.'],
    ['Você sonhou de novo com o ônibus. Passou o seu ponto, e ele não parou.', 'O ônibus que não para apareceu outra vez, no meio da semana.', 'O mesmo ônibus, de novo. O seu ponto passou pela janela, sem pressa.', 'Você sonhou outra vez com o ônibus que não para. Já conhecia o banco.'],
    ['O ônibus de sempre voltou, quase vazio. O motorista falou com você.', 'Você sonhou com o ônibus de sempre. Dava para escolher o lugar.', 'O ônibus que não para voltou. Dessa vez o motorista puxou assunto.', 'De madrugada, o ônibus de sempre. Quase ninguém nos bancos.'],
    ['Você sonhou com o ônibus que nunca para. Ele diminuiu.', 'O ônibus que não para voltou e, desta vez, ligou a seta.', 'Você sonhou com o ônibus de sempre. A porta fez aquele suspiro.', 'No sonho, o ônibus foi parando perto de casa, sem ninguém dar sinal.']],
  k: 'Voltou um sonho de quando você era criança: um ônibus de noite, que não parava em ponto nenhum.',
  f: [
    { a: 'Você está num ônibus, de noite, e ele não para em ponto nenhum. Pela janela passa a sua casa. Passa a escola. Passa a sua casa de novo.',
      o: [['Puxar a cordinha', 'b', 'A cordinha virou macarrão.', [230, 62]], ['Falar com o motorista', 'e', 'O motorista era um casaco, de quepe.', [160, 140]]],
      b: 'A cordinha estica, estica e vira macarrão. Ninguém no ônibus estranha.', e: 'O motorista é um casaco. Só um casaco, de quepe, dirigindo muito bem.',
      m: 'De manhã você perguntou onde os ônibus dormem. Na garagem, disseram. Você achou pouco.' },
    { a: 'O ônibus outra vez. Você está em pé, porque os bancos estão ocupados por mochilas. No letreiro, em vez do destino, está escrito CALMA.',
      o: [['Abrir uma mochila', 'b', 'Dentro da mochila tinha um bilhete: “desce comigo?”', [44, 250]], ['Dar sinal', 'e', 'Ele viu que era você e acelerou.', [230, 62]]],
      b: 'A mochila é a sua, da quinta série. Dentro tem um lanche, ainda bom, e um bilhete: “desce comigo?”', e: 'O ônibus diminui, abre um pouco a porta, vê que é você e acelera.',
      m: 'Você acordou com a costura do travesseiro marcada no rosto. Parecia encosto de ônibus.' },
    { a: c => 'O mesmo ônibus. ' + (c.a ? '{a} está lá atrás, com o nariz no vidro. ' : 'No letreiro está escrito EM FRENTE. ') + 'Pela janela passa o ponto em que você devia ter descido.',
      s: G => ({ a: SO.q.vivo(G, ['filho', 'conjuge', 'irmao', 'melhoramigo'], SO.q.bem) }),
      o: [['Acenar para o ponto', 'b', 'No ponto, alguém com as suas mãos acenou de volta.', [60, 140]], ['Perguntar quanto falta', 'e', '“Falta o de sempre”, responderam.', [160, 140]]],
      b: 'No ponto tem uma pessoa acenando de volta. Tem a sua idade e as suas mãos. O ônibus dela também não parou.', e: 'Todo mundo olha o relógio ao mesmo tempo. Nenhum tem ponteiro. “Falta o de sempre”, responde o casaco.',
      m: 'De manhã, na rua, um ônibus de verdade parou no ponto. Você agradeceu alto demais.' },
    { a: 'O ônibus está quase vazio. O casaco do motorista olha pelo retrovisor. “Falta pouco”, diz. É a primeira vez que puxa assunto em todos esses anos.',
      o: [['Sentar na frente', 'b', 'O banco da frente ainda estava quente.', [70, 270]], ['Perguntar para onde vai', 'e', '“Você vai reconhecer”, disse o motorista.', [160, 140]]],
      b: 'O banco da frente está quente, como se alguém tivesse guardado o lugar. O casaco abaixa o quebra-sol, para a luz não pegar em você.', e: '“Você vai reconhecer”, diz o casaco. Pensa um pouco e liga a seta.',
      m: 'Você acordou antes do despertador e foi até a janela. Passou um ônibus vazio, todo aceso.' },
    { a: 'O ônibus diminui. Você nem deu sinal. A porta abre com aquele suspiro de porta de ônibus. No letreiro está escrito AQUI.', o: [['Descer', 'q', '', [262, 250]], ['Ficar mais um pouco no banco', 'e', '']], e: 'O casaco desliga o motor e espera. Ninguém reclama do horário.' }
  ],
  e: 'Você desce. O casaco tira o quepe.', sim: 'O ônibus que não parava ia para {$q}.', nao: 'Você nunca desceu do ônibus que não parava. Ele ia para {$q}.',
  j: 'passou a noite no último banco de um ônibus que não parava, olhando a sua nuca.' };

V.quarto = {
  l: [['Você sonhou que a sua casa tinha um quarto a mais.', 'De madrugada apareceu uma porta entre o banheiro e o seu quarto.', 'Você sonhou com uma porta que, de dia, a sua casa não tem.', 'No sonho, a sua casa cresceu um quarto durante a noite.'],
    ['O quarto a mais voltou. Dessa vez a porta estava espremida do lado da geladeira.', 'De madrugada a sua casa tinha, de novo, uma porta a mais.', 'Você sonhou de novo com aquela porta. Agora ela ficava ao lado da geladeira.', 'O quarto a mais voltou. A geladeira chegou para o lado, para dar lugar.'],
    ['Você sonhou outra vez com o quarto a mais. Tinha vindo até conta de luz.', 'O quarto a mais apareceu de novo. Dava para ver a luz embaixo da porta.', 'A porta a mais voltou. Alguém tinha deixado a luz acesa lá dentro.', 'De madrugada, o quarto a mais, de novo. Por baixo da porta vinha uma luz amarela.'],
    ['O quarto a mais, de novo. A porta agora ficava no meio da sala.', 'Você sonhou com o quarto de sempre. Lá dentro, estavam arrumando alguma coisa.', 'A porta de sempre apareceu no meio da sala, sem parede em volta.', 'De madrugada, o quarto a mais. Dava para ouvir móvel mudando de lugar.'],
    ['Você sonhou com o quarto a mais. A porta estava encostada.', 'O quarto a mais voltou. A porta já estava aberta um dedo.', 'No sonho, a porta do quarto a mais estava só encostada, como porta de quem espera visita.', 'Você sonhou com o quarto de sempre. Dessa vez não era preciso bater.']],
  k: 'Voltou um sonho de quando você era criança: a sua casa com um quarto a mais.',
  f: [
    { a: 'É a sua casa, igualzinha. Só que entre o banheiro e o quarto tem uma porta que não tem de dia.',
      s: G => ({ a: SO.q.cria(G) }),
      o: c => [c.a ? ['Contar para {a:seu}', 'b', '“É a que sobrou”, {a:ele} explicou.', [250, 236]] : ['Bater', 'b', 'Lá de dentro bateram de volta.'], ['Encostar o ouvido', 'e', 'Lá dentro chovia. Só lá dentro.', [166, 230]]],
      b: c => c.a ? '{a:Seu} olha a porta, conta nos dedos e diz: “é a que sobrou”. Depois volta a lavar a louça.' : 'Você bate duas vezes. Lá de dentro batem duas vezes também, um pouco mais baixo, por educação.', e: 'Lá dentro está chovendo. Só lá dentro.',
      m: 'De manhã você procurou a porta e só achou parede. Bateu duas vezes mesmo assim.' },
    { a: 'Você mudou de altura e de voz, e a porta veio junto. Agora está do lado da geladeira, onde não cabe uma porta.',
      o: [['Empurrar', 'b', 'A porta empurrou de volta. Foi quase um abraço.', [236, 230]], ['Passar um bilhete por baixo', 'e', 'O bilhete voltou respondido, na sua letra.', [236, 316]]],
      b: 'A porta empurra de volta. Vocês ficam assim um tempo. É quase um abraço.', e: 'O bilhete volta com a resposta, na sua letra, só que mais bonita: “ainda estou arrumando”.',
      m: 'Você acordou e foi olhar do lado da geladeira. Tinha um pano de prato, caído ali fazia muito tempo.' },
    { a: 'Um moço vem ler o relógio da luz. “Aqui consta um quarto a mais”, ele diz, e bate o lápis no papel.',
      o: [['Dizer que não sabe de nada', 'b', '“Pois é o que mais gasta”, disse o moço da luz.', [262, 220]], ['Apagar a luz da casa', 'e', 'Só ficou aceso o risco embaixo da porta.', [166, 316]]],
      b: '“Pois é o que mais gasta”, ele responde. “A luz de lá nunca foi apagada.”', e: 'Fica tudo escuro, menos o risco embaixo da porta. O moço tira o boné, por respeito.',
      m: 'Naquele mês você leu a conta de luz linha por linha.' },
    { a: 'A porta mudou para o meio da sala, sem parede nenhuma. As visitas desviam, e ninguém comenta.',
      o: [['Bater', 'b', '“Um minuto!”, gritaram lá de dentro.', [170, 220]], ['Pôr um capacho na frente', 'e', 'Você pôs um capacho, e alguém limpou os pés do lado de dentro.', [170, 338]]],
      b: '“Um minuto!”, gritam lá de dentro. É uma voz animada, de quem está terminando de enfeitar alguma coisa.', e: 'Você põe um capacho. Do lado de dentro, alguém limpa os pés.',
      m: 'De manhã você atravessou a sala desviando de uma coisa que não estava lá.' },
    { a: 'A porta está encostada. O capacho está limpo, e a luz de dentro, acesa.', o: [['Entrar', 'q', '', [166, 220]], ['Ficar mais um pouco no capacho', 'e', '']], e: 'Você ajeita o cabelo. Lá dentro, alguém afofa uma almofada.' }
  ],
  e: 'Você limpa os pés e entra.', sim: 'O quarto a mais era {$q}.', nao: 'Você nunca abriu o quarto a mais. Era {$q}.',
  j: 'passou a noite do lado de fora de um quarto, mexendo na maçaneta.' };

SO.TIPOS = Object.keys(V);
SO.FIM = 'Foi a última vez. Não precisou de outra.';
SO.JUNTO = '{a:Seu} tinha sonhado a mesma coisa, do outro lado. Vocês nunca mais tocaram no assunto.';

// ==== O QUE HAVIA ATRÁS DA PORTA
const mom = (G, re) => (G.moments || []).find(m => re.test(m.t));
const morto = (G, rels, b) => G.npcs.filter(p => p && !p.alive && p.cause !== 'fugiu' && !p.away && rels.includes(p.rel) && (p.bond == null ? 50 : p.bond) >= b).sort((x, y) => (y.bond || 0) - (x.bond || 0))[0] || null;
const filhos = G => G.npcs.filter(p => p && p.rel === 'filho');
const NUM = ['', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze'];
const conta = L => { const n = L.length, f = n && L.every(p => p.g === 'f'); return (n === 1 ? (f ? 'uma' : 'um') : n === 2 && f ? 'duas' : NUM[n] || n) + (n > 1 ? (f ? ' filhas' : ' filhos') : f ? ' filha' : ' filho'); };
const sonhoVida = G => { const X = B.sys.saga && B.sys.saga.X && B.sys.saga.X.SO, s = G.dream && !G.dreamDone && !['cem', 'bondade', 'genio'].includes(G.dream) && X && X[G.dream]; return s ? s.sv.replace(/\{o\}/g, B.g('o', 'a')) : ''; };
const OBS = { rico: 'dinheiro', famoso: 'trofeu', familia: 'bolo', viajar: 'mala', doutor: 'livro', medico: 'livro', atleta: 'bola', artista: 'violao', ator: 'trofeu', politico: 'placa', casa: 'casa', amor: 'alianca', topo: 'cafe', empresa: 'placa', aventura: 'mala' };
const lida = G => { const a = mom(G, /^(Contratad|Promovid)/), z = mom(G, /^Aposentou-se/); return a ? (z ? z.age : Math.min(G.me.age, 70)) - a.age : 0; };
SO.PORTAS = [
  { id: 'mesa', w: 5, s: G => { const a = morto(G, ['avo', 'mae', 'pai'], 60); return a && { a }; }, q: 'a cozinha {a:do}, com a luz acesa e um prato a mais', t: 'É a cozinha {a:do}. A luz está acesa. Na mesa tem um prato a mais, e a cadeira já está puxada.' },
  { id: 'terca', w: 7, s: G => { const a = morto(G, ['conjuge'], 45); return a && { a }; }, q: 'a sala que era sua e de {a}, numa terça-feira qualquer', t: 'É a sala de vocês, numa terça-feira qualquer. {a} está procurando os óculos. Estão na cabeça {a:dele}. Você não conta.' },
  { id: 'fama', w: 6, s: G => (G.fame || 0) >= 60 ? {} : null, q: 'um quarto pequeno, onde ninguém sabia o seu nome e ofereciam café', t: 'É um quarto pequeno. Uma senhora oferece café e pergunta o seu nome. Pede para repetir. Nunca ouviu falar.' },
  { id: 'quintal', w: 4, s: G => { const a = G.npcs.filter(p => p && p.rel === 'pet' && !p.alive && /^(Cachorro|Gato|Caramelo)$/.test(p.species || '')).pop(); return a && { a }; }, q: 'um quintal com sol, onde {a} dormia esse tempo todo', t: 'É um quintal, com sol. {a} está deitad{a:o|a} bem no meio. Levanta uma orelha só, porque já conhece o seu passo.' },
  { id: 'sonho', w: 5, s: G => { const sv = sonhoVida(G); return sv ? { v: { sv, ob: OBS[G.dream] || 'mala' } } : null; }, q: 'um quarto com tudo pronto para você {$sv}, sem um grão de pó', t: 'Está tudo pronto para você {$sv}. Sem pó, sem prazo e sem ninguém olhando. A luz ficou acesa esse tempo todo.' },
  { id: 'silencio', w: 7, s: G => { const L = filhos(G); return L.length >= 4 ? { v: { n: conta(L) } } : null; }, q: 'um quarto de silêncio, com cortina e uma poltrona', t: 'É silêncio. Um quarto inteiro de silêncio, com cortina e uma poltrona. Você teve {$n} e nunca tinha entrado num desses.' },
  { id: 'goteira', w: 6, s: G => B.netWorth(G) > B.price(8e6) ? {} : null, q: 'um quarto apertado, com goteira e balde, que dinheiro nenhum consertou', t: 'É um quarto apertado, com goteira e balde. Você tem dinheiro para consertar. Puxa um banquinho e fica ouvindo.' },
  { id: 'macaneta', w: 8, s: G => mom(G, /^(Saiu|Fugiu) da prisão/) ? {} : null, q: 'um quarto comum, com a maçaneta do lado de dentro', t: 'É um quarto comum, com cama, janela e cortina. A maçaneta fica do lado de dentro.' },
  { id: 'varanda', w: 4, s: G => lida(G) >= 32 ? {} : null, q: 'uma varanda com uma cadeira e nenhum recado', t: 'É uma varanda, com uma cadeira só e nenhum recado. Ninguém precisa de você até o café.' },
  { id: 'rua', w: 5, s: G => SO.q.nasceu(G) !== G.country || mom(G, /^Voltou a morar|depois de morar fora/) ? {} : null, q: 'a rua em que você cresceu, com o nome certo na placa', t: 'É a rua em que você cresceu. A placa está certa, o portão está aberto, e ninguém pergunta do seu sotaque.' },
  { id: 'carteira', w: 6, s: G => G.me.age >= 40 && (G.edu && G.edu.level || 0) <= 1 ? {} : null, q: 'uma sala de aula, com o seu nome na carteira da frente e um lápis novo', t: 'É uma sala de aula. O seu nome está na carteira da frente, com um lápis novo do lado. A professora faz a chamada e espera.' },
  { id: 'achados', w: 6, s: G => (G.karma == null ? 50 : G.karma) < 25 ? {} : null, q: 'uma sala com tudo o que você devia devolver, já com etiqueta', t: 'É uma sala cheia de prateleiras. Está tudo ali, o que você devia devolver, já com etiqueta e endereço. A chave ficou com você.' },
  { id: 'capricho', w: 5, s: G => !filhos(G).length && !G.npcs.some(p => p && p.alive && ['conjuge', 'noivo', 'namorado'].includes(p.rel)) ? {} : null, q: 'uma sala com a mesa posta para uma pessoa só, com o copo bom', t: 'É uma mesa posta para uma pessoa só, com toalha, guardanapo em pé e o copo bom. Quem arrumou conhece bem o seu gosto.' },
  { id: 'todos', w: 4, s: G => SO.todos(G).length >= 5 ? {} : null, q: 'uma mesa comprida com todo mundo, e a sua cadeira vazia na ponta', t: '“Olha quem chegou”, alguém diz. É uma mesa comprida, com todo mundo. Tem uma cadeira vazia na ponta, e é a sua.' },
  { id: 'quarto', w: 1.5, s: () => ({}), q: 'o seu quarto de criança, com a cama feita e a luz do corredor acesa', t: 'É o seu quarto de criança. A cama está feita, a bola está no canto, e alguém deixou a luz do corredor acesa.' }
];
// quem senta à mesa comprida: os mais chegados, daqui e de lá
SO.todos = G => { const N = { conjuge: 0, mae: 1, pai: 1, filho: 2, avo: 3, irmao: 3, melhoramigo: 4, neto: 4, pet: 5 }; return G.npcs.filter(p => p && N[p.rel] != null && !p.away && p.cause !== 'fugiu' && (p.bond == null ? 50 : p.bond) >= 40 && (p.rel !== 'pet' || /^(Cachorro|Gato|Caramelo)$/.test(p.species || ''))).sort((a, b) => N[a.rel] - N[b.rel] || (b.bond || 0) - (a.bond || 0)).slice(0, 6); };
SO.atras = G => {
  const L = []; for (const d of SO.PORTAS) { try { const s = d.s(G); if (s) L.push({ d, s }); } catch (e) { console.error('sono porta', d.id, e); } }
  const E = []; let P = L; while (P.length && E.length < 3) { const x = B.pickW(P, y => y.d.w ** 1.5); E.push(x); P = P.filter(y => y !== x); }
  const id = B.fresco ? B.fresco('so_p', E.map(x => x.d.id)) : E[0].d.id, x = E.find(y => y.d.id === id) || E[0], c = { G, a: x.s.a || null, v: x.s.v || {} };
  return { id: x.d.id, a: c.a ? c.a.id : 0, v: c.v, q: SO.tx(x.d.q, c), t: SO.tx(x.d.t, c) };
};

// ==== PEDAÇOS DA SUA VIDA QUE ENTRAM NAS FRASES
// momentos que cabem numa plaquinha
SO.marcos = G => (G.moments || []).filter(m => m.age >= 6 && m.t.length >= 12 && m.t.length <= 56 && /^(Casou-se|Formou-se|Comprou|Primeir[oa] (beijo|casa|carro|emprego|turnê|gol)|Ganhou|Aprendeu|Venceu|Viajou|Mochilão|Adotou|Salvou|Gravou|Aposentou-se|Viu o|Andou|Chegou ao|Plantou|Pendurou|Abriu|Lançou|Baile|Cozinhou|Vendeu|Achou|Terceiro lugar|Votou)/.test(m.t) && !/faleceu|partiu|morr/.test(m.t)).map(m => ({ age: m.age, t: m.t.replace(/[.!]+$/, '').replace(/[“”"]/g, '’') }));
// “você conta: costureira, dois filhos e uma porção de segundas-feiras”
SO.oQueVirou = G => {
  const c = G.career || {}, f = G.me.g === 'f', P = [], j = G.jobsHad && G.jobsHad.length ? B.jobDef(G.jobsHad[G.jobsHad.length - 1]) : null;
  if (G.royal && G.royal.st !== 'deposto') P.push('realeza'); else if (c.fb && ['pro', 'aposentado'].includes(c.fb.stage)) P.push(f ? 'jogadora de bola' : 'jogador de bola'); else if (c.music && (c.music.fans || 0) >= 20000) P.push(f ? 'cantora' : 'cantor'); else if (c.act && (c.act.lvl || 0) >= 2) P.push(f ? 'atriz' : 'ator'); else if (c.pol && (c.pol.terms || c.pol.office)) P.push('gente da política');
  else if (j && j.name) { const n = B.jt(j.name); P.push(/^[A-ZÀ-Ú]{2}/.test(n) ? n : n.charAt(0).toLowerCase() + n.slice(1)); }
  const k = filhos(G); if (k.length) P.push(conta(k)); else if (G.npcs.some(p => p && p.rel === 'conjuge')) P.push('um casamento');
  P.push('uma porção de segundas-feiras');
  return P.length > 1 ? P.slice(0, -1).join(', ') + ' e ' + P[P.length - 1] : P[0];
};
// o que sobrou dos sonhos que você já teve: três, de preferência os que você quis ver
SO.restos = G => {
  const L = ((G.so && G.so.l) || []).map(x => ({ x, d: SO.POR[x[0]] })).filter(y => y.d && y.d.r); if (L.length < 3) return null;
  const E = []; let P = L; while (E.length < 3) { const x = B.pickW(P, y => y.x[2] ? 3 : 1); E.push(x); P = P.filter(y => y !== x); }
  const v = { ids: E.map(y => y.x[0]) };
  E.forEach((y, i) => { const a = y.x[3] ? B.npc(y.x[3]) : null, pal = mom(G, /^Primeira palavra: “/); if (a && a.species) { v.sp = a.species; v.pn = a.first; } v['r' + (i + 1)] = y.d.r.includes('{a') && !a ? 'um cachorro de óculos, lendo o jornal' : SO.tx(y.d.r, { G, a, v: { pal: pal ? (pal.t.match(/“([^”]+)”/) || [])[1] : 'oi' } }); });
  return { v };
};

// ==== O MOLDE
const PARENTE = ['mae', 'pai', 'avo', 'padrasto', 'irmao', 'tio', 'primo', 'filho', 'enteado', 'neto', 'conjuge', 'noivo', 'namorado', 'sobrinho', 'cunhado', 'sogro'], SO1 = ['mae', 'pai', 'conjuge', 'noivo', 'namorado'];
// “sua mãe”, “sua avó Lourdes”, “Rogério”. Com duas mães, o nome vai junto
const seu = SO.seu = (p, G) => !PARENTE.includes(p.rel) ? p.first : B.gp(p, 'seu ', 'sua ') + B.relName(p).toLowerCase() + (SO1.includes(p.rel) && !G.npcs.some(q => q !== p && q.rel === p.rel && q.g === p.g && !q.away) ? '' : ' ' + p.first);
const FORMA = {
  seu, Seu: (p, G) => B.cap(seu(p, G)), do: (p, G) => (PARENTE.includes(p.rel) ? B.gp(p, 'do ', 'da ') : 'de ') + seu(p, G),
  ele: p => B.gp(p, 'ele', 'ela'), Ele: p => B.gp(p, 'Ele', 'Ela'), dele: p => B.gp(p, 'dele', 'dela')
};
SO.tx = (s, c) => {
  if (typeof s === 'function') s = s(c);
  if (s == null || s === '') return '';
  const G = vida(c), v = c.v || {}, eu = G.me.g === 'f';
  return String(s).replace(/\{\$(\w+)\}/g, (m, k) => (v[k] == null ? '' : v[k]))
    .replace(/\{a:([^{}|]+)\|([^{}|]+)\}/g, (m, x, y) => (c.a ? B.gp(c.a, x, y) : x)).replace(/\{a:(\w+)\}/g, (m, k) => (c.a && FORMA[k] ? FORMA[k](c.a, G) : '')).replace(/\{a\}/g, () => (c.a ? c.a.first : ''))
    .replace(/<([^<>|]+)\|([^<>|]+)>/g, (m, x, y) => (eu && c.a && c.a.g === 'f' ? y : x)).replace(/\[([^\][|]*)\|([^\][|]*)\]/g, (m, x, y) => (eu ? y : x));
};
})();
