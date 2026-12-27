/* BoboLife — O que você sonha dormindo (prefixo so_): os sonhos. Só texto e quem entra em cada um; a máquina está em sono.js, os desenhos em sono_cena.js.
   CARREGAR ANTES de sono_cena.js e sono.js, e DEPOIS de saga_txt.js.

   D(id, { f: [de, até], w: peso ou G => peso (0 = não serve), s: G => { a, b: gente, v: { palavras } } ou nada (não dá para sonhar isso),
     l: linhas do diário (passado, param antes da melhor parte), c: cor do sono (sono_cena.js), i: quem guarda a cena,
     a: o começo, o: [[toque, quadro, linha que fica no diário, [x, y] do que brilha na cena], ...], (cada quadro: texto ou G => texto), z: o fim do sonho,
     m: acordar, h: humor, t: ['a', 'o que você conta para a pessoa'], n: [bicho do palpite], r: o que sobra dele quando os sonhos se misturam })
   Molde: [o|a] gênero de quem joga · {a} nome · {a:seu} "sua mãe" · {a:Seu} · {a:do} "da sua mãe" · {a:ele} {a:Ele} {a:dele} · {a:o|a} gênero da pessoa
          {$x} palavra · <os dois|as duas> o casal */
'use strict';
(function () {
const B = window.B;
if (!B || !B.sys) return;
const SO = B.sys.sono = B.sys.sono || {};
const L = SO.L = [], POR = SO.POR = {};
const D = (id, o) => { o.id = id; POR[id] = o; L.push(o); };

// ---------- quem aparece ----------
const vivo = (G, rels, f) => { const v = G.npcs.filter(p => p && p.alive && !p.away && rels.includes(p.rel) && (!f || f(p))); return v.length ? B.pick(v) : null; };
const bem = p => (p.bond == null ? 50 : p.bond) >= 40;
const cria = G => vivo(G, ['mae', 'pai'], bem) || vivo(G, ['avo', 'padrasto'], bem);
const car = G => G.career || {};
const br = G => G.country === 'BR';
const casa = G => br(G) && !(B.away && B.away());
const real = v => v / (B.G.cpi || 1);
const livre = G => !G.royal || G.royal.st === 'deposto';
const cid = G => { try { return B.sys.cidades.info(G.city); } catch (e) { return null; } };
const nasceu = G => { try { return B.sys.exterior.nasceu(G); } catch (e) { return G.country; } };
SO.q = { vivo, bem, cria, car, br, casa, real, livre, nasceu };

// ==== CRIANÇA
D('lua', { f: [5, 12], w: 2, c: 'doce', h: 4, n: 'coruja',
  l: ['Você sonhou que a lua tinha caído na caixa-d’água da sua casa.', 'Você sonhou que a torneira da cozinha pingava luz.', 'No seu sonho, a noite apagou no meio, e o barulho veio de cima da casa: tchibum.'],
  a: 'A lua caiu na caixa-d’água. Agora a torneira da cozinha pinga luz, e ninguém quer chamar o encanador.',
  o: [['Pescar a lua', 'b', 'Você pescou com a peneira de macarrão.', [96, 120]], ['Beber um copo de luz', 'e', 'Você bebeu um copo, e a barriga acendeu.', [220, 262]]],
  b: 'A peneira de macarrão serve. A lua é leve, um pouco áspera, e cheira a giz.',
  e: 'Tem gosto de leite gelado. A sua barriga acende. Dá para ler embaixo da coberta sem lanterna.',
  z: 'Batem palma no portão. É a noite, de chinelo, perguntando se alguém viu a lua dela. Você devolve, e ela deixa a chave com você, para a próxima vez.',
  m: 'Você acordou com a mão fechada. Não tinha chave. Tinha o lugar dela.', r: 'a noite, de chinelo' });

D('monstro', { f: [5, 10], w: 2, c: 'febre', h: 3,
  l: ['Você sonhou com o monstro que mora embaixo da sua cama. Ele estava pior que você.', 'De noite, alguém chorava baixinho embaixo da sua cama. Você sonhou que foi ver.', 'Você sonhou que o monstro de baixo da cama tinha medo do que ficava em cima.'],
  a: 'Tem um monstro embaixo da cama. Você sabe porque ele está chorando baixinho.',
  o: [['Perguntar o que foi', 'b', 'O monstro não dormia desde agosto, por sua causa.', [160, 306]], ['Cobrir a cabeça', 'e', 'Debaixo da coberta já estava o monstro.', [96, 210]]],
  b: '“Tem uma criança em cima do meu teto”, ele diz. “Ela mexe o pé a noite inteira. Eu não durmo desde agosto.”',
  e: 'Debaixo da coberta já tem alguém coberto. É o monstro. Ele correu primeiro.',
  z: 'Vocês combinam: segunda, quarta e sexta, você tem medo dele. Terça, quinta e sábado, ele tem medo de você. Domingo ninguém trabalha.',
  m: 'Na noite seguinte, você deixou um biscoito embaixo da cama. De manhã só tinha farelo.', r: 'o monstro de baixo da cama, já grisalho' });

D('voo', { f: [6, 15], w: 2, c: 'doce', h: 4, n: 'pombo',
  s: G => ({ a: vivo(G, ['pet'], p => /^(Cachorro|Gato|Caramelo)$/.test(p.species || '')) }),
  l: ['Você sonhou que voava. Era fácil: bastava desistir de um passo na metade.', 'Você sonhou que sabia voar e que isso não constava no seu cadastro.', 'No sonho, os seus pés esqueceram do chão. Foi sem querer, e depois foi de propósito.'],
  a: 'Você descobre que sempre soube voar. É só começar um passo e desistir dele na metade.',
  o: c => [['Passar por cima da escola', 'b', 'No telhado da escola morava um menino de 1987.', [236, 250]], c.a ? ['Levar {a} junto', 'p', '{a} já sabia voar fazia tempo.', [96, 300]] : ['Voar de costas', 'e', 'De costas, você quase pisou numa nuvem.', [160, 110]]],
  b: 'No telhado da escola moram onze bolas, uma sandália e um menino que subiu em 1987 para buscar a dele e gostou.',
  p: '{a} voa melhor que você. Vai na frente, com as orelhas para trás, e olha com cara de quem estava esperando.',
  e: 'De costas, o céu fica embaixo. Você quase pisa numa nuvem, pede desculpa, e ela diz que acontece.',
  z: 'Aí alguém lá embaixo grita “cuidado!”, e você lembra que pesa.',
  m: 'Você acordou com o coração na altura do teto. O resto do corpo ainda demorou um pouco para descer.', r: 'um menino que subiu num telhado em 1987' });

// ==== A VIDA TODA
D('palavra', { preso: 1, f: [8, 64], w: 2, c: 'noite', h: 4,
  s: G => { const m = (G.moments || []).find(x => /^Primeira palavra: “/.test(x.t)), a = cria(G), pal = m && (m.t.match(/“([^”]+)”/) || [])[1]; return pal && a ? { a, v: { pal } } : null; },
  l: ['Você sonhou que só se sabia dizer uma palavra: “{$pal}”.', 'Você sonhou com um jornal em que toda manchete era “{$pal}”.', 'No sonho, um feirante gritava “{$pal}, {$pal}!”. E vendia.'],
  a: 'Ninguém mais sabe falar. O jornal, o feirante e o cachorro só dizem uma palavra: “{$pal}”.',
  o: [['Dizer “{$pal}”', 'b', 'Você disse também, e alguém anotou a data.'], ['Dizer outra coisa', 'e', 'Você disse “paralelepípedo” e foi um escândalo.']],
  b: 'Você diz “{$pal}”. A rua inteira para, emocionada. Alguém corre para anotar a data.',
  e: 'Você diz “paralelepípedo”. Faz-se um silêncio. Uma senhora tapa os ouvidos do neto.',
  z: '{a:Seu} vem correndo, ajoelha na calçada e abre os braços. “Fala de novo”, pede. É a única pessoa que sabe outra frase.',
  m: 'Você disse “{$pal}” em voz alta, no quarto, só para ver. Ainda funciona.',
  t: ['a', 'Sonhei que o mundo inteiro só sabia dizer “{$pal}”. Você era a única que sabia o resto.', 'Sonhei que o mundo inteiro só sabia dizer “{$pal}”. Você era o único que sabia o resto.'], r: 'um feirante que só diz “{$pal}”' });

D('prova', { f: [13, 72], w: 2, c: 'febre', h: 2, n: 'cupim',
  s: G => ({ v: { id: B.anos(G.me.age), alu: B.inSchool() && G.me.age < 20 ? 1 : 0, form: (G.edu && G.edu.level || 0) >= 2 ? 1 : 0 } }),
  l: ['Você sonhou com uma prova para a qual não tinha estudado. A matéria era Nuvens II.', 'Você sonhou com uma prova em branco. Todo mundo já tinha entregado, menos você.', 'Você sonhou que tinha prova, e só o seu lápis sabia.'],
  a: c => c.v.alu ? 'Hoje tem prova. Ninguém avisou você, mas avisaram o seu lápis, que está muito nervoso. A matéria é Nuvens II.' : 'Ligaram da escola. Faltou uma prova, e ela é hoje. Você tem {$id} e o uniforme ainda serve, na manga. A matéria é Nuvens II.',
  o: [['Colar', 'b', 'Você tentou colar de você, e não deixou.', [250, 220]], ['Responder com sinceridade', 'e', 'Você escreveu “não sei” e tirou dez.', [138, 330]]],
  b: 'Você olha para o lado. Na outra carteira está você aos sete anos, com o braço em volta da folha. “Estuda”, cochicha.',
  e: 'Você escreve “não sei” em todas. A professora tira os óculos. “Até que enfim”, diz. “Trinta anos de prova, e é a primeira resposta certa.”',
  z: 'O sinal toca, e o sinal é o seu despertador. Ele também não estudou: toca às três e quarenta.',
  m: c => c.v.alu ? 'Na escola não tinha prova nenhuma. Você perguntou duas vezes. Na segunda, o professor gostou da ideia.' : c.v.form ? 'Levou um minuto para lembrar que você já se formou. Foi o minuto mais comprido do mês.' : 'Levou um minuto para lembrar que ninguém marcou prova nenhuma. Foi o minuto mais comprido do mês.', r: 'a prova de Nuvens II, ainda em branco' });

D('mar', { f: [9, 90], w: 3, c: 'mar', h: 4, n: 'siri',
  s: G => { const i = cid(G); return casa(G) && i && i.lt === 0 && !G.prison ? { v: { em: B.emCid(G.city), ano: G.birthYear + 8 } } : null; },
  l: ['Você sonhou que o mar tinha chegado {$em}.', 'Você sonhou com uma onda na sua rua, parada na faixa de pedestre.', 'No sonho, tinha maré {$em}, e o vizinho já alugava cadeira.'],
  a: 'O mar chegou {$em}. Subiu a sua rua devagar, educado, e parou na faixa de pedestre.',
  o: [['Molhar o pé', 'b', 'Ele devolveu uma bola sua, de muito tempo atrás.', [170, 316]], ['Perguntar o que ele quer', 'e', '“Vim conhecer”, ele disse.', [160, 226]]],
  b: 'A água é morna e devolve coisas: um chinelo, uma cadeira de praia e uma bola que você chutou longe demais em {$ano}.',
  e: '“Vim conhecer”, diz o mar. “Todo mundo daqui fala de mim. Ninguém nunca me chamou.”',
  z: 'Às seis da tarde ele vai embora, de ré. Deixa a calçada molhada, um siri confuso e uma conta de água no nome do vizinho.',
  m: 'Tinha areia no lençol. Pouca. Devia ser farelo.', r: 'o mar, que veio sem avisar' });

D('cozinha', { preso: 1, f: [7, 95], w: G => G.me.age >= 60 ? 3 : 2, c: 'luz', h: 5, n: 'galinha',
  s: G => { const v = G.npcs.filter(p => p && p.rel === 'avo' && !p.away && p.cause !== 'fugiu' && bem(p) && (p.alive || G.year - p.deathYear >= 2)); return v.length ? { a: B.pick(v) } : null; },
  l: ['Você sonhou com a cozinha {a:do}. Ela ficava em cima de uma nuvem.', 'Você sonhou que subia seis andares de nuvem atrás de um cheiro de comida. Era a cozinha {a:do}.', 'No sonho, o fogão {a:do} estava ligado na tomada da lua.'],
  a: 'A cozinha {a:do} fica em cima de uma nuvem, na altura do sexto andar. O fogão está ligado na tomada da lua.',
  o: [['Provar', 'b', 'Tinha gosto de domingo.', [214, 262]], ['Pedir a receita', 'e', 'A receita levava um pouco de barulho de chuva.', [116, 190]]],
  b: 'Tem gosto de domingo. Você não sabia que domingo tinha gosto, mas reconhece na hora.',
  e: '“Duas xícaras de farinha, um pouco de barulho de chuva e o que sobrou de ontem.” Você anota. A caneta escreve em açúcar.',
  z: '{a:Ele} põe na mesa um prato a mais do que tem de gente. Você pergunta para quem é. “Sempre chega alguém”, diz.',
  m: 'Você acordou com fome de uma coisa que não vende.',
  t: ['a', 'Sonhei com a sua cozinha. Ela ficava em cima de uma nuvem, e o fogão ligava na lua.'], r: 'um prato a mais, ainda quente' });

D('bicho', { f: [7, 95], w: 5, c: 'luz', h: 4, n: c => c.v.gato ? 'gato' : 'caramelo',
  s: G => { const v = G.npcs.filter(p => p && p.rel === 'pet' && !p.alive && /^(Cachorro|Gato|Caramelo)$/.test(p.species || '') && G.year - p.deathYear >= 1 && G.year - p.deathYear <= 14); if (!v.length) return null; const a = v[v.length - 1]; return { a, v: { gato: a.species === 'Gato' ? 1 : 0, ano: Math.max(G.birthYear + 3, (a.deathYear || G.year) - 3) } }; },
  l: ['Você sonhou com {a}. {a:Ele} falava, e tinha voz de locutor de rádio.', 'Você sonhou que {a} usava óculos e lia o jornal no seu lugar do sofá.', 'No sonho, {a} tinha uma opinião sobre você. E disse, com uma voz muito grave.'],
  a: '{a} está no sofá, de óculos, lendo o jornal. “Ah, você acordou”, diz, sem levantar os olhos. A voz é de locutor de rádio.',
  o: c => [['Perguntar como é lá', 'b', '{a:Ele} contou que o portão fica sempre aberto.', [160, 200]], c.v.gato ? ['Perguntar do vaso', 'g', '{a:Ele} explicou o caso do vaso.', [262, 300]] : ['Perguntar do chinelo', 'e', '{a:Ele} assumiu o chinelo.', [262, 330]]],
  b: '“Tem um portão que fica sempre aberto”, diz {a}. “Eu não fujo. Fico deitad{a:o|a} na frente, para ver quem chega.”',
  e: '“O de {$ano} fui eu”, {a:ele} admite. “O outro, não. O outro foi o seu primo.”',
  g: '“O vaso estava no lugar errado”, {a:ele} explica, virando a página. “Eu só corrigi.”',
  z: '{a:Ele} dobra o jornal, desce do sofá em três tempos, como sempre, e encosta a cabeça na sua mão. Agora sem dizer nada.',
  m: 'Você acordou com a mão pendurada para fora da cama, na altura certa.', r: '{a}, de óculos, lendo o jornal' });

// ==== TRABALHO, DINHEIRO, AMOR
D('elevador', { f: [21, 80], w: 2.5, c: 'noite', h: 3, n: 'lagartixa',
  s: G => { const a = vivo(G, ['ex'], p => p.age >= 18); return a && { a }; },
  l: ['Você sonhou que ficava pres[o|a] no elevador com {a}.', 'Você sonhou com um elevador de um botão só. {a} já estava lá dentro.', 'No sonho, {a} segurava uma planta que era de vocês, e o elevador não tinha pressa.'],
  a: 'Você entra no elevador. {a} já está lá dentro, segurando uma planta que era de vocês. Só tem um botão, e nele está escrito E AÍ?',
  o: [['Apertar o botão', 'b', 'A porta abriu numa terça-feira antiga, e ninguém desceu.', [262, 214]], ['Falar do tempo', 'e', 'Choveu dentro do elevador, só para dar assunto.', [160, 60]]],
  b: 'A porta abre numa terça-feira antiga. Tem louça na pia e uma conversa sobre de quem era a vez. Ninguém desce.',
  e: 'Começa a chover dentro do elevador, fininho, só para dar assunto.',
  z: 'No térreo, {a} entrega a planta para você. Ela está enorme. “Eu reguei”, diz, e sobe.',
  m: 'Você levantou e regou as plantas da casa. A de plástico também.', r: 'uma planta enorme, que já foi de duas pessoas' });

D('mercado', { f: [20, 55], w: 4, c: 'febre', h: 3, n: 'mico',
  s: G => { const a = vivo(G, ['filho', 'enteado'], p => p.age >= 1 && p.age <= 9); return a && { a }; },
  l: ['Você sonhou que perdia {a} no supermercado.', 'Você sonhou com {a} na prateleira do mercado, entre o arroz e o feijão.', 'No sonho, o alto-falante do supermercado chamava o seu nome. {a} não estava no carrinho.'],
  a: 'Você perdeu {a} no supermercado. Procura no corredor do leite, no dos brinquedos, e acha na prateleira, entre o arroz e o feijão, com código de barras.',
  o: [['Ler o rótulo', 'b', 'O rótulo dizia: “manter em local barulhento”.', [160, 214]], ['Passar no caixa', 'e', 'Ninguém no mercado sabia o preço.', [270, 320]]],
  b: '“Contém cinquenta por cento de teimosia, trinta de pão e vinte não identificados. Manter em local barulhento.”',
  e: 'O código não passa. A moça do caixa grita: “alguém sabe o preço {a:deste menino|desta menina}?” O mercado inteiro responde: “não tem!”',
  z: 'Vocês voltam para casa a pé. {a} vai dentro da sacola, com a cabeça de fora, dando tchau para um abacaxi.',
  m: 'Às três da manhã, você foi conferir. {a:Ele} dormia atravessad{a:o|a}, ocupando a cama inteira. O tamanho estava certo.', r: 'um abacaxi que acena' });

D('festa', { f: [24, 88], w: 2.5, c: 'noite', h: 3, n: 'ganso',
  s: G => { const a = vivo(G, ['amigo', 'melhoramigo', 'conhecido', 'primo', 'irmao'], p => p.age >= 18 && (p.bond || 0) < 58 && (p.bond || 0) >= 12 && !(G.am && Array.isArray(G.am.ids) && G.am.ids.includes(p.id) && p.bond > 50)); return a && { a }; },
  l: ['Você sonhou que chegava ao aniversário de {a} com nove anos de atraso.', 'Você sonhou com o aniversário de {a}. Estavam todos lá, e o bolo continuava inteiro na mesa.', 'No sonho, era aniversário de {a}, e você chegava nove anos atrasad[o|a].', 'Você sonhou que entrava numa festa de {a}. Estavam esperando você fazia nove anos.'],
  a: 'Você chega à festa de {a} com o presente na mão e nove anos de atraso. Ninguém foi embora. Ninguém cortou o bolo.',
  o: [['Pedir desculpa', 'b', '“Você só foi buscar gelo”, disseram.', [212, 200]], ['Entregar o presente', 'e', 'O presente era um telefone tocando.', [104, 300]]],
  b: '“Desculpa do quê?”, pergunta {a}. “Você só foi buscar gelo.”',
  e: '{a} abre o embrulho. É um telefone, e está tocando. “É para você”, diz.',
  z: 'Apagam as velas. Na foto cabe mais gente do que na sala, e alguém guarda um lugar do seu lado.',
  m: 'Você acordou com o nome de {a} na ponta da língua.',
  t: ['a', 'Sonhei com a sua festa. Eu chegava nove anos depois, e você dizia que eu só tinha ido buscar gelo.'], r: 'um bolo que espera há nove anos' });

D('boleto', { f: [20, 76], w: 3, c: 'febre', h: 3, n: 'formiga',
  s: G => livre(G) && !G.prison && (G.money < 0 || (G.debt || 0) > 0 || (G.loan && G.loan.left > 0) || B.netWorth(G) < B.price(30000)) ? {} : null,
  l: ['Você sonhou que um boleto batia na sua porta, de terno, com a família.', 'Bateram na porta no meio do seu sonho. Era um boleto, e ele trazia as crianças.', 'Você sonhou com uma conta que só queria um lugar para vencer.'],
  a: 'Um boleto bate na sua porta. Veio de terno, com os três boletinhos. “A gente só queria um lugar para vencer”, diz.',
  o: [['Deixar entrar', 'b', 'O menorzinho venceu no seu sofá, antes da janta.', [170, 220]], ['Fingir que não tem ninguém', 'e', 'Dos dois lados da porta, todo mundo prendeu a respiração.', [60, 200]]],
  b: 'Os pequenos correm pela sala. O menor vence no sofá, antes da janta, e você cobre com uma mantinha.',
  e: 'Você prende a respiração atrás da porta. Do outro lado, eles também prendem. Ninguém quer incomodar.',
  z: 'Na hora de ir embora, o boleto aperta a sua mão. “Até o dia dez”, diz, e dá para ver que ele também não queria.',
  m: 'De manhã você olhou embaixo da porta. Tinha uma conta. Pelo tamanho, era a caçula.', r: 'uma família de boletos, os menores no colo' });

// ==== QUEM FICOU CONHECIDO
D('gol', { f: [17, 95], w: 7, c: 'noite', h: 4, n: 'coruja',
  s: G => { const f = car(G).fb; return f && ['pro', 'aposentado'].includes(f.stage) ? {} : null; },
  l: ['Você sonhou com um pênalti. No lugar do gol tinha o portão da casa em que você cresceu.', 'Você sonhou com um estádio cheio e, no fundo do campo, o portão da sua infância.', 'No sonho, a bola estava na marca, e o goleiro era um portão conhecido.'],
  a: 'A bola está na marca. O estádio está cheio. No lugar do gol tem o portão da casa em que você cresceu.',
  o: [['Bater', 'b', 'A bola subiu tanto que virou a lua.', [160, 318]], ['Entrar para jantar', 'e', 'Sessenta mil pessoas lavaram as mãos.', [160, 190]]],
  b: 'A bola sobe, sobe, sobe e vira a lua. O estádio inteiro olha para cima. Ninguém sabe se valeu.',
  e: 'Você deixa a bola ali e entra. A torcida vem atrás: sessenta mil pessoas, uma de cada vez, lavando as mãos.',
  z: 'O juiz vai olhar o vídeo. No vídeo está você, com oito anos, chutando a mesma bola no mesmo portão. “Foi gol”, ele decide.',
  m: 'Você acordou com a perna esticada para fora da cama. O abajur não teve chance.', r: 'um juiz assistindo à sua infância' });

D('palco', { f: [14, 95], w: 7, c: 'noite', h: 4, n: 'pinguim',
  s: G => { const m = car(G).music; return m && (m.fans || 0) >= 20000 ? {} : null; },
  l: ['Você sonhou que o estádio estava lotado e que da sua boca saía o barulho de uma geladeira.', 'Você sonhou que cantava, e quem saía na sua voz era a geladeira de casa.', 'No sonho, quarenta mil pessoas esperavam o refrão, e o refrão era um motor de geladeira.'],
  a: 'O estádio está lotado. Você abre a boca e sai o barulho da geladeira da casa em que cresceu.',
  o: [['Cantar assim mesmo', 'b', 'O estádio acendeu as lanternas, como quem abre a geladeira de madrugada.', [150, 210]], ['Virar o microfone para o público', 'e', 'O público sabia de cor a lista de compras.', [160, 350]]],
  b: 'Oitenta mil pessoas acendem a lanterna do celular. Parece todo mundo de madrugada, olhando para dentro da mesma geladeira.',
  e: 'Eles sabem a letra. É uma lista de compras: arroz, sabão, pilha. Na parte da pilha tem gente chorando.',
  z: 'No camarim está você aos sete anos, sentad[o|a] em cima da caixa do violão. “Demorou”, diz. “Eu já cantei.”',
  m: 'Às quatro da manhã você abriu a geladeira e ficou ouvindo. Afinada, ela é.', r: 'uma geladeira que canta' });

D('estreia', { f: [14, 95], w: 7, c: 'noite', h: 4, n: 'mico',
  s: G => { const a = car(G).act; return a && (a.lvl || 0) >= 2 ? {} : null; },
  l: ['Você sonhou com uma estreia. A peça era a sua vida, e você não tinha decorado.', 'Você sonhou que a sua vida ia a cartaz e só você não tinha recebido o texto.', 'No sonho, a cortina subiu, e o cenário era o seu quarto. Cochicharam a primeira fala. Você não ouviu.'],
  a: 'Noite de estreia. A peça é a sua vida, e você é a única pessoa do elenco que não decorou.',
  o: [['Improvisar', 'b', 'Você improvisou uma terça-feira, e alguém chorou.', [160, 210]], ['Olhar para a coxia', 'e', 'Na coxia, todo mundo esperava a deixa.', [36, 200]]],
  b: 'Você improvisa uma terça-feira. Ninguém tosse. Na parte em que você procura a chave, uma pessoa da primeira fila chora.',
  e: 'Na coxia está todo mundo que já passou pela sua vida, de figurino, esperando a deixa. Alguém cochicha: “agora você cresce!”',
  z: 'O crítico fecha o caderno. “Comprida no meio”, diz. “Mas eu não levantava daqui por nada.”',
  m: 'Você disse bom-dia virad[o|a] para o lado em que ficava a plateia.', r: 'um crítico que não levanta por nada' });

// ==== A MELHOR IDADE
D('banco', { f: [66, 130], w: 4, c: 'ouro', h: 5, n: 'pombo',
  s: G => { const c = G.npcs.find(p => p && p.rel === 'pet' && /^(Cachorro|Caramelo)$/.test(p.species || '')); return { v: { fui: SO.oQueVirou(G), cao: c ? '“Teve”, você diz. “{$cn}.”'.replace('{$cn}', c.first) : '“Não”, você diz. “Mas teve muito cachorro dos outros.”' } }; },
  l: ['Num cochilo depois do almoço, você sonhou com um banco de praça cheio de você.', 'Você cochilou e sonhou com três pessoas dividindo uma pipoca. As três eram você.', 'Num cochilo, alguém de oito anos guardou um lugar no banco da praça. Você conhecia a camiseta.'],
  a: 'No banco da praça estão você aos oito, aos vinte e aos quarenta anos, dividindo uma pipoca. Guardaram o seu lugar.',
  o: [['Contar o que aconteceu', 'b', 'Quem tinha oito anos só quis saber do cachorro.', [84, 210]], ['Passar a pipoca', 'e', 'Quem tinha quarenta estava com dor nas costas e não tinha contado para ninguém.', [160, 280]]],
  b: '“O que a gente virou?”, pergunta quem tem oito. Você conta: {$fui}. Quem tem oito pensa bem. “E teve cachorro?” {$cao}',
  e: 'Quem tem vinte está com pressa. Quem tem quarenta está com dor nas costas e não contou para ninguém. Você passa a pipoca para esse lado.',
  z: 'Escurece. Quem tem oito anos dorme no seu ombro. Vocês combinam que ninguém levanta primeiro.',
  m: 'Você abriu os olhos na poltrona. Do seu lado, o lugar ainda estava quente.', r: 'você aos oito anos, com sono' });

D('voo2', { f: [68, 130], w: 4, c: 'ouro', h: 5, n: 'pombo',
  s: G => ({ v: { ja: (G.so && G.so.l || []).some(x => x[0] === 'voo') ? 1 : 0 } }),
  l: ['Num cochilo, você voou. Os joelhos ficaram.', 'Você cochilou e voou baixo, para acompanhar os próprios joelhos, que iam pela calçada.', 'Num cochilo depois do almoço, você passou por cima da padaria. Os joelhos foram a pé.'],
  a: c => (c.v.ja ? 'Você ainda sabe voar, como em criança.' : 'Você descobre que sabe voar.') + ' Os joelhos é que não acompanham, então vão andando lá embaixo, pela calçada.',
  o: [['Passar na casa em que cresceu', 'b', 'Alguém tinha acendido a luz da cozinha.', [230, 280]], ['Subir mais', 'e', 'Lá em cima ainda subia uma pipa sua.', [170, 80]]],
  b: 'Do alto, a casa em que você cresceu cabe na palma da mão. Alguém acendeu a luz da cozinha. Você não desce: só confere.',
  e: 'Lá em cima ninguém tem idade. Tem vento, e uma pipa que você perdeu aos nove anos e que ainda está subindo.',
  z: 'Quando você volta, os joelhos já chegaram e abriram a porta.',
  m: 'Naquele dia você levantou devagar, como quem pousa.', r: 'dois joelhos que voltaram a pé' });

// os sonhos antigos vêm todos: {$r1} a {$r3} são os restos (r) dos que você já teve
D('mistura', { f: [68, 130], w: 6, c: 'ouro', h: 5,
  s: G => SO.restos(G),
  l: ['Você cochilou na poltrona, e os sonhos antigos vieram todos de uma vez, para o café.', 'Num cochilo, a sala encheu. Eram os seus sonhos de outras épocas, e trouxeram bolo.'],
  a: 'Você abre os olhos na poltrona e tem visita. No sofá tem {$r1}. Do lado, {$r2}. Parece que já se conheciam.',
  o: [['Passar um café', 'b', 'Faltou xícara para tanta visita.', [262, 320]], ['Perguntar de onde se conhecem', 'e', '“De você”, responderam.', [120, 210]]],
  b: 'Falta xícara. Alguém toma na tampa da garrafa térmica e diz que assim é até melhor.',
  e: '“De você”, respondem, como se fosse óbvio.',
  z: 'Tocam a campainha, pedindo desculpa pela hora: {$r3}. Você puxa mais uma cadeira.',
  m: 'Você acordou e contou as cadeiras da sala. Uma estava fora do lugar.' });
// ==== QUEM SE FOI. O sonho não explica nada e não consola: é um dia comum, com a pessoa dentro.
const foi = SO.foi = (p, rels) => !!p && !p.alive && p.deathYear != null && p.cause !== 'fugiu' && !p.away && rels.includes(p.rel) && (p.bond == null ? 50 : p.bond) >= 40;
const DELES = ['mae', 'pai', 'avo', 'conjuge', 'noivo', 'namorado', 'irmao', 'melhoramigo'];
// cada dia: linha do diário, a cena, o toque, o que acontece, o que fica no diário, onde brilha, a despedida, a manhã. Cada um só se usa uma vez por vida
const DIA = {
  tampa: ['Você sonhou com {a:seu}. Era um dia comum.', '{a:Seu} está na cozinha, procurando a tampa de uma panela.', 'Ajudar a procurar', 'Vocês procuram a tampa pela casa inteira, sem pressa. Ninguém quer achar.', 'Vocês procuraram uma tampa de panela, sem querer achar.', [262, 262],
    '“Está ficando tarde”, {a:ele} diz, sem bronca nenhuma. Arruma a gola da sua camisa, que nem gola tem.', 'Você acordou e ficou de olhos fechados mais um pouco, para dar tempo de {a:ele} sair com calma.'],
  radio: ['Você sonhou com {a:seu}, às voltas com um rádio.', '{a:Seu} está na mesa, consertando um rádio que já funciona.', 'Segurar a lanterna', 'Você segura a lanterna e ilumina tudo, menos o lugar certo. {a:Ele} não reclama. Nunca se demorou tanto para apertar um parafuso.', 'Você segurou a lanterna no lugar errado, e {a:ele} não reclamou.', [196, 264],
    'O rádio dá a previsão do tempo, e {a:ele} aumenta o volume. “Olha só”, diz. “Amanhã faz sol.”', 'Fez sol. Você reparou.'],
  cama: ['Você sonhou com {a}. Era uma noite comum.', '{a} está no lado de sempre da cama, lendo com a luz fraca. “Te acordei?”', 'Dizer que não', '“Não”, você diz. {a:Ele} vira a página devagar, para não fazer barulho. Você confere: o livro não acaba.', '{a:Ele} lia um livro que não acabava.', [226, 292],
    '{a:Ele} apaga a luz. “Dorme”, diz, e empurra a coberta para o seu lado, coisa que nunca fez.', 'Você acordou com a coberta inteira. Usou só a sua metade.'],
  rua: ['Você sonhou com {a}. Vocês estavam de saída.', '{a} está na sua calçada, com duas bicicletas. “Vai ficar aí parad[o|a]?”', 'Ir junto', 'Vocês pedalam até o fim da rua, e a rua põe mais um quarteirão. Depois, mais um.', 'Vocês pedalaram, e a rua foi ficando mais comprida.', [152, 316],
    'Na esquina, {a} freia. “Eu fico por aqui”, diz. “A bicicleta você devolve depois.”', 'Naquele dia você foi a pé, pelo caminho mais comprido.']
};
const dia = i => c => DIA[c.v.k][i];
// a linha do diário muda de uma vida para outra; a cena é a mesma
const DIA0 = { tampa: ['Você sonhou com {a:seu} na cozinha. Estava tudo no lugar.', 'Você sonhou com {a:seu}, de pano de prato no ombro.', 'No sonho, {a:seu} procurava a tampa de uma panela, sem pressa nenhuma.', 'Você sonhou com {a:seu} abrindo e fechando os armários da cozinha.'], radio: ['Você sonhou com {a:seu} na mesa da sala, de óculos e chave de fenda.', 'No sonho, {a:seu} pediu para você segurar a lanterna.', 'No sonho, {a:seu} consertava um rádio que já funcionava.', 'Você sonhou com {a:seu} e um rádio aberto em cima da mesa.'],
  cama: ['Você sonhou com {a}, no lado de sempre da cama.', 'No sonho, {a} lia com a luz fraca e perguntou se tinha acordado você.', 'Você sonhou com {a}, um livro e uma luz fraca.'], rua: ['Você sonhou com {a} na sua calçada, com duas bicicletas.', 'No sonho, {a} chamou você da rua, do jeito de antes.', 'Você sonhou com {a}. A rua tinha mais quarteirões do que devia.'] };
const dia0 = c => { const k = c.v.k, L = [DIA[k][0]].concat(DIA0[k] || []); return L.length > 1 && B.fresco ? L[B.fresco('so_d' + k, L.map((x, i) => i))] : L[0]; };
D('visita', { f: [7, 130], w: 0, c: 'luto', h: 3, luto: 1, quem: DELES,
  v: (p, ja, G) => { const k = (/^(conjuge|noivo)$/.test(p.rel) ? ['cama'] : /^(irmao|melhoramigo|namorado)$/.test(p.rel) ? ['rua'] : ['tampa', 'radio']).filter(x => !ja.includes(x)); return k.length > (p.rel === 'avo' ? G.npcs.filter(q => q.alive && !q.away && (q.rel === 'mae' || q.rel === 'pai')).length : 0) ? { k: B.pick(k) } : null; }, // guarda um dia para cada um dos pais
  l: [dia0], a: c => DIA[c.v.k][1] + ' Você sabe que tem alguma coisa errada e resolve não lembrar.',
  o: c => [[DIA[c.v.k][2], 'b', DIA[c.v.k][4], DIA[c.v.k][5]], ['Só ficar olhando', 'e', '“Que foi?”, {a:ele} perguntou. Você disse que nada.', c.v.k === 'cama' ? [226, 200] : [200, 180]]],
  b: dia(3), e: '{a:Ele} sente o olhar, como sempre sentia. “Que foi?”, pergunta. “Nada”, você diz. É a maior mentira que você já contou, e {a:ele} deixa passar.', z: dia(6), m: dia(7) });

D('recado', { f: [24, 130], w: 3, c: 'luz', h: 4,
  s: G => { const v = G.npcs.filter(p => foi(p, DELES) && G.year - p.deathYear >= 6); if (!v.length) return null; const a = B.pick(v), L = SO.marcos(G).filter(x => G.birthYear + x.age > a.deathYear); return { a, v: { m: L.length ? B.pick(L).t.replace(/^Casou-se/, 'Casou').replace(/^Formou-se/, 'Se formou').replace(/^Aposentou-se/, 'Se aposentou') : '' } }; },
  l: ['Você sonhou com {a:seu} no ponto de ônibus, com uma sacola de pão.', 'Você sonhou que passava de ônibus e {a:seu} estava no ponto, com uma sacola de pão na mão.', 'No sonho, {a:seu} perguntou se você queria pão. Ainda estava quente.'],
  a: '{a:Seu} está no ponto de ônibus, com uma sacola de pão. Você pergunta de onde {a:ele} veio. “Da padaria”, diz, e mostra a sacola.',
  o: [['Contar as novidades', 'b', 'Você contou as novidades, todas fora de ordem.', [100, 330]], ['Perguntar do ônibus', 'e', 'O seu ônibus estava atrasado.', [42, 102]]],
  b: c => 'Você conta tudo fora de ordem. {a:Ele} ouve com a cabeça de lado, como ouvia. ' + (c.v.m ? '“{$m}?”, pergunta. “Conta essa de novo.” Você conta.' : 'Nas partes boas, pede para repetir.'),
  e: '“O meu já passou”, {a:ele} diz. “O seu está atrasado.” Ninguém nunca deu essa notícia com tanto gosto.',
  z: '“Vai, que o pão esfria.” Você vai. Quando olha para trás, {a:ele} ainda está acenando, sem pressa de baixar a mão.',
  m: 'Naquele dia você comprou um pão a mais. Comeu os dois.', r: 'uma sacola de pão, ainda quente' });
})();
