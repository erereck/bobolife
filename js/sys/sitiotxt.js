/* BoboLife — textos do sítio: plantas, árvores, bichos com gênio, causos da roça e recados do caseiro.
   Só dados e frases. A regra do jogo mora em js/sys/sitio.js e o desenho em js/sys/sitiocena.js. */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
const T = B.sys.sitioTxt = {};
const S = (k, d) => B.stat(k, d);
const ok = t => ({ t, c: 'good' }), ruim = t => ({ t, c: 'bad' });
const P = x => B.price(x);
const fp = (k, a) => B.freshPick('si_' + k, a);

// ---------- quem é quem ----------
const art = (p, m, f) => (p && p.g === 'f' ? f : m);
T.art = art;
T.o = (nm, M) => { const a = /^(fazenda|ch[áa]cara|terras?|ro[çc]a|granja|casa|vila|est[âa]ncia|quinta|grota|toca|v[áa]rzea|serra|colina|lagoa|morada|pousada|porteira|horta|ilha|aldeia|fazendinha|rocinha|casinha)\b/i.test(nm) ? 'a' : 'o'; return M ? a.toUpperCase() : a; };
T.trato = p => !p ? 'o vizinho' : (p.a != null ? p.a : p.age) >= 50 ? art(p, 'Seu ', 'Dona ') + (p.n || p.first) : (p.n || p.first);
const vz = s => T.trato(s.vz);
const bic = (s, k) => (s.b || []).find(b => b.k === k);
const arv = (s, k) => (s.t || []).find(t => t.k === k);
T.bic = bic; T.arv = arv;
const cas = (G, s) => (s.cas ? G.npcs.find(p => p.id === s.cas && p.alive) : null);
T.cas = cas;
const vb = (s, d) => { if (s.vz) s.vz.b = B.clamp(s.vz.b + d); };
const casB = (G, s, d) => { const c = cas(G, s); if (c) B.bond(c, d); };

// ======================================================================
// TERRAS
// ======================================================================
T.PF = {
  brejo: { n: 'Terra de baixada', ic: '🐸', so: ['u', 'u', 'r', 'a'], p: [150000, 230000], h: 90, comb: 2100, net: 0,
    d: 'Terra preta, nascente própria e sapo que canta em coro a partir das sete.', pr: 'Verdura e cana adoram', co: 'Em janeiro o carro fica do lado de fora' },
  asfalto: { n: 'Sítio na beira do asfalto', ic: '🛣️', so: ['c', 'c', 'a', 'r'], p: [210000, 320000], h: 50, comb: 1200, net: 1,
    d: 'Perto da cidade, com internet, vizinho e caminhão passando na sua soneca.', pr: 'Internet boa e estrada boa', co: 'Terra de cascalho, que devolve a enxada' },
  grota: { n: 'Grota no fim da estrada', ic: '🏔️', so: ['r', 'r', 'r', 'u'], p: [65000, 110000], h: 240, comb: 3800, net: -1,
    d: 'Barata e linda. O corretor disse que são "quinze minutinhos do asfalto" e não disse em qual veículo.', pr: 'Terra roxa, das que plantam sozinhas', co: 'Quatro horas de viagem e sinal só em cima da pedra' },
  avo: { n: 'Sítio da família', ic: '🌳', so: ['r', 'u', 'a', 'r'], p: [60000, 60000], h: 120, comb: 1900, net: 0, d: '', pr: '', co: '' },
  pisc: { n: 'Sítio com piscina', ic: '🏊', so: ['r', 'a', 'u', 'c'], p: [450000, 1600000], h: 70, comb: 1500, net: 1, d: '', pr: '', co: '' }
};
T.SOLO = { r: ['terra roxa', 'Roxa'], a: ['terra arenosa', 'Areia'], u: ['terra úmida', 'Úmida'], c: ['terra de cascalho', 'Cascalho'] };
T.NOMES = ['Sítio Sossego', 'Sítio Deus Me Livre', 'Sítio Vai Quem Quer', 'Sítio Três Porteiras', 'Sítio Fim da Picada', 'Sítio Volta Sempre', 'Sítio Quase Lá', 'Sítio Boa Esperança', 'Sítio Recanto da Preguiça', 'Sítio Pau-d’Alho', 'Sítio Água Fria', 'Sítio Dois Irmãos', 'Sítio Tá Longe', 'Sítio Bem Ali'];

// ======================================================================
// LAVOURA — so: chão de que gosta · w: tempo de que gosta (+) ou não (-) · v: quanto rende um canteiro bom, em reais de hoje
// ======================================================================
T.CR = {
  mil: { n: 'milho', ic: '🌽', g: 'm', so: 'r', w: { bom: 1, seca: -1 }, v: 1500, d: 'Gosta de terra roxa e de ano comportado.', b: 'deu espiga até no pé que você tinha dado como perdido', m: 'subiu bonito e embonecou sem grão' },
  fei: { n: 'feijão', ic: '🫘', g: 'm', so: 'a', w: { chuva: -1 }, v: 1400, d: 'Descansa a terra para quem vier depois. Detesta chuva na colheita.', b: 'encheu quatro sacos e meio, o meio foi para a vizinhança', m: 'brotou dentro da vagem de tanta umidade' },
  man: { n: 'mandioca', ic: '🥔', g: 'f', so: 'a', w: { seca: 1 }, v: 1300, d: 'Vai bem na areia e na seca. Difícil de matar, até de propósito.', b: 'veio com raiz do tamanho de um braço de goleiro', m: 'saiu fina, comprida e cheia de fiapo' },
  abo: { n: 'abóbora', ic: '🎃', g: 'f', so: 'u', w: { bom: 1 }, v: 1300, d: 'Quer terra úmida e espaço. Vai dormir num canteiro e acorda em outro.', b: 'invadiu o caminho, a cerca e o assunto das conversas', m: 'deu folha para cobrir o município e três abóboras' },
  cou: { n: 'couve', ic: '🥬', g: 'f', so: 'u', w: { frio: 1, seca: -1 }, v: 1200, d: 'Verdura de frio. Fica mais doce depois da geada.', b: 'ficou tão viçosa que a vizinha pediu muda', m: 'virou renda na mão da lagarta' },
  mor: { n: 'morango', ic: '🍓', g: 'm', so: 'u', w: { frio: 1, chuva: -1 }, v: 2600, d: 'Dá dinheiro e dá trabalho, nessa mesma proporção.', b: 'vendeu antes de chegar na banca', m: 'mofou na véspera, com a caixinha já comprada' },
  caf: { n: 'café', ic: '☕', g: 'm', so: 'r', w: { frio: -1, bom: 1 }, v: 2300, per: 3, d: 'Demora três anos para começar e fica no canteiro para sempre. Tem pavor de geada.', b: 'secou no terreiro e perfumou a estrada inteira', m: 'derrubou a flor cedo e rendeu meio pote' },
  can: { n: 'cana', ic: '🎋', g: 'f', so: 'u', w: { chuva: 1 }, v: 1200, per: 1, d: 'Gosta de água. Rebrota sozinha, como certos parentes.', b: 'rendeu garapa para a vizinhança e um corte no dedo de cada um', m: 'tombou com o vento e ninguém teve coragem de entrar lá' },
  gir: { n: 'girassol', ic: '🌻', g: 'm', so: 'c', w: { seca: 1, chuva: -1 }, v: 1300, d: 'Dá até no cascalho. Metade da renda vem de gente tirando foto.', b: 'parou três carros na estrada, todos para tirar foto', m: 'virou as costas para o sol e baixou a cabeça' },
  tom: { n: 'tomate', ic: '🍅', g: 'm', so: 'r', w: { chuva: -1, frio: -1 }, v: 2500, d: 'Adoece de olhar torto. Quando dá certo, dá muito.', b: 'pesou tanto que envergou a estaca', m: 'pegou uma doença que só existe no seu tomate' }
};
T.W = { chuva: ['chuva demais', '🌧️'], seca: ['seca', '🏜️'], frio: ['geada', '❄️'], bom: ['tempo bom', '🌤️'] };
// sinais que os antigos liam no quintal: cada um aponta um tempo e acerta sete em cada dez
T.SINAIS = {
  chuva: ['O joão-de-barro fez a porta virada para o norte.', 'As formigas estão de mudança para o alto do barranco.', 'Os cupins fizeram revoada fora de época.', 'O sapo subiu na varanda e não quis descer.'],
  seca: ['A lua nova veio deitada, sem segurar água.', 'O sabiá está cantando ao meio-dia.', 'O ipê perdeu a folha antes da hora.', 'O capim da beira da estrada parou de crescer.'],
  frio: ['As abelhas guardaram mel como quem não vai trabalhar.', 'A palha do milho veio grossa este ano.', 'O gado está dormindo encostado na cerca de baixo.', 'As noites já estão limpas demais.'],
  bom: ['As andorinhas voltaram para o beiral.', 'A paineira carregou de flor.', 'Os vaga-lumes apareceram cedo e em turma.', 'A galinha está botando no horário comercial.']
};

// ======================================================================
// ÁRVORES — fr: idades em que dá as primeiras, dá bem e fica carregada · es: estações de fruta · fl: estação da flor
// ======================================================================
T.AR = {
  jab: { n: 'jabuticabeira', N: 'Jabuticabeira', g: 'f', ic: '🌳', fr: [14, 22, 34], es: [3], fl: 2, c: 60, fru: 'jabuticaba', fg: 'f', frus: 'jabuticabas', d: 'Leva uns quinze anos para dar as primeiras e trinta e poucos para carregar. Quem planta já sabe para quem é.' },
  man: { n: 'mangueira', N: 'Mangueira', g: 'f', ic: '🥭', fr: [5, 10, 20], es: [0], fl: 2, c: 45, fru: 'manga', fg: 'f', frus: 'mangas', d: 'Cinco anos para a primeira manga. Depois, manga para a família, para os vizinhos e para o chão.' },
  lar: { n: 'laranjeira', N: 'Laranjeira', g: 'f', ic: '🍊', fr: [4, 7, 12], es: [1, 2], fl: 3, c: 40, fru: 'laranja', fg: 'f', frus: 'laranjas', d: 'Quatro anos. Na florada, o sítio inteiro cheira a casamento.' },
  goi: { n: 'goiabeira', N: 'Goiabeira', g: 'f', ic: '🍈', fr: [3, 5, 9], es: [0, 1], fl: 3, c: 25, fru: 'goiaba', fg: 'f', frus: 'goiabas', d: 'Três anos, galho bom de subir. O bichinho da goiaba vem incluído.' },
  aba: { n: 'abacateiro', N: 'Abacateiro', g: 'm', ic: '🥑', fr: [5, 9, 15], es: [1], fl: 3, c: 40, fru: 'abacate', fg: 'm', frus: 'abacates', d: 'Cinco anos. Amadurecem todos na mesma terça-feira.' },
  jac: { n: 'jaqueira', N: 'Jaqueira', g: 'f', ic: '🟢', fr: [6, 11, 20], es: [0], fl: 3, c: 30, fru: 'jaca', fg: 'f', frus: 'jacas', d: 'Seis anos. Não estacione embaixo, nem você, nem o carro.' },
  ban: { n: 'bananeira', N: 'Bananeira', g: 'f', ic: '🍌', fr: [1, 2, 3], es: [0, 1, 2, 3], fl: -1, c: 15, fru: 'banana', fg: 'f', frus: 'bananas', d: 'Um ano e já tem cacho. Para quem não sabe esperar.' },
  pit: { n: 'pitangueira', N: 'Pitangueira', g: 'f', ic: '🍒', fr: [3, 5, 8], es: [3], fl: 2, c: 25, fru: 'pitanga', fg: 'f', frus: 'pitangas', d: 'Três anos. Os passarinhos ficam sabendo antes de você.' },
  ipe: { n: 'ipê-amarelo', N: 'Ipê-amarelo', g: 'm', ic: '💛', fr: [99, 99, 99], es: [], fl: 2, flor: 6, c: 50, fru: '', frus: '', d: 'Não dá fruta nenhuma. Em agosto, durante uma semana, ninguém reclama disso.' },
  pin: { n: 'araucária', N: 'Araucária', g: 'f', ic: '🌲', fr: [14, 22, 34], es: [1, 2], fl: -1, c: 50, fru: 'pinhão', fg: 'm', frus: 'pinhões', d: 'Quinze anos para o primeiro pinhão. Se você cortar, dá cadeia. Se você esperar, dá festa.' }
};
T.PLACAS = ['Essa é pra quem vier.', 'Não precisa agradecer. Só não corta.', 'Se estiver carregada, me chama.', 'Plantei torta. Cresceu do jeito dela.', 'Quem subir, segura firme.', 'Demora mesmo. Senta aí.', 'Pode comer. Era esse o plano.'];
T.PLANTAR = [
  'Você cavou, pôs a muda, firmou a terra com o pé e ficou olhando. Ela não fez nada. É assim nos primeiros anos.',
  'A muda tem um palmo e quatro folhas. Uma delas já está mordida.',
  'Você amarrou a muda na estaca com uma tira de camiseta velha. Era a camiseta boa, você viu depois.',
  'Terra na unha, joelho sujo e um graveto em pé no meio do pasto. De longe, ninguém diria.'
];

// ======================================================================
// BICHOS — cada um nasce com um gênio e fica com ele até o fim
// ======================================================================
T.BI = {
  gal: { n: 'galinha', N: 'Galinha', g: 'f', ic: '🐔', pr: 45, mt: 120, vida: [7, 11], nm: ['Generala', 'Cida', 'Benta', 'Margarida', 'Princesa', 'Carijó', 'Socorro', 'Maria Bonita', 'Penosa', 'Gertrudes'], ge: [
    ['manda em tudo', ['{n} subiu no cocho, olhou para todo mundo e o curral ficou em silêncio. Depois desceu e liberou o almoço.', '{n} implicou com o seu chapéu. Você tirou o chapéu.', 'O cachorro foi beber água e {n} achou que ainda não era hora. Ele esperou.']],
    ['bota ovo escondido', ['Você achou o ninho secreto da {n}: dentro da sua bota de borracha, seis ovos.', '{n} cantou de um lado e botou do outro. Você caiu de novo.']],
    ['entra em casa sem bater', ['{n} atravessou a sala, conferiu a cozinha e saiu pela porta da frente.', 'Você abriu o armário e {n} estava lá, com cara de quem foi interrompida.']],
    ['acha que é cachorro', ['{n} correu atrás do carro até a porteira e voltou satisfeita.', 'Você jogou um graveto por brincadeira. {n} trouxe.']]] },
  gan: { n: 'ganso', N: 'Ganso', g: 'm', ic: '🪿', pr: 120, mt: 150, vida: [14, 20], nm: ['Delegado', 'Alarme', 'Tenente', 'Sinhozinho', 'Bacana', 'Porteiro'], ge: [
    ['guarda a porteira', ['{n} não deixou o entregador passar. O pacote foi arremessado por cima da cerca, com pontaria.', '{n} pediu documento a uma visita. Do jeito dele, no tornozelo.']],
    ['apaixonado pela caminhonete', ['{n} passou a tarde ao lado do pneu, fazendo companhia.', '{n} grasnou quando ligaram o motor. Parecia uma despedida.']],
    ['odeia o seu cunhado', ['{n} estava dormindo. Ouviu uma voz parecida com a do seu cunhado e levantou.', 'Você mostrou uma foto da família para {n}. Ele bicou exatamente uma pessoa.']]] },
  bod: { n: 'bode', N: 'Bode', g: 'm', ic: '🐐', pr: 380, mt: 280, vida: [12, 16], nm: ['Doutor', 'Cartório', 'Gravata', 'Cavanhaque', 'Baltazar', 'Professor', 'Fiscal'], ge: [
    ['come documento', ['{n} comeu a conta de luz. A segunda via ele comeu na frente do carteiro.', 'Você deu falta da bula do remédio. {n} passou a tarde muito calmo.']],
    ['sobe em qualquer coisa', ['{n} estava em cima do carro. Você nem perguntou.', '{n} foi visto no telhado do galinheiro, avaliando o telhado da casa.']],
    ['encara as visitas', ['{n} encarou o moço da internet até ele errar a senha.', 'Você piscou primeiro. {n} foi embora sem comemorar.']],
    ['foge toda quinta', ['Era quinta. {n} voltou na sexta, com um sino que não é seu.', '{n} abriu o trinco com a boca e deixou a porteira encostada, por educação.']]] },
  vac: { n: 'vaca', N: 'Vaca', g: 'f', ic: '🐄', pr: 5200, mt: 1700, vida: [16, 21], nm: ['Mimosa', 'Estrela', 'Serenata', 'Pintada', 'Jandira', 'Formosa', 'Viola'], ge: [
    ['só dá leite com moda de viola', []],
    ['não gosta de segunda-feira', ['Hoje {n} deu quatro litros. Ontem era segunda e ela deu as costas.', '{n} olhou o balde, olhou você e resolveu colaborar. Depende do dia.']],
    ['lambe todo mundo', ['{n} lambeu a sua orelha com a delicadeza de uma lixa.', '{n} penteou você. Ficou para o lado que ela quis.']],
    ['some no nevoeiro', ['{n} ficou parada no nevoeiro e você tomou café procurando por ela. Estava a três metros.', 'Você chamou {n} de longe. Ela respondeu atrás de você.']]] },
  bur: { n: 'burro', N: 'Burro', g: 'm', ic: '🫏', pr: 1500, mt: 800, vida: [26, 34], nm: ['Einstênio', 'Compadre', 'Sossegado', 'Barão', 'Filósofo', 'Pacato'], ge: [
    ['só anda se for ideia dele', ['Você puxou {n} por vinte minutos. Desistiu, foi embora, e ele foi junto.', '{n} parou no meio do caminho. Mais adiante a ponte tinha caído. Você pediu desculpas.']],
    ['fecha a porteira', ['{n} foi o único a fechar a porteira neste mês. Usou o focinho.', 'A visita deixou a porteira aberta e {n} ficou olhando para ela, para a visita.']],
    ['ouve conversa', ['Vocês falavam de vender umas coisas do sítio. {n} chegou mais perto para ouvir.', 'Você contou um problema para {n}. Ele pensou bastante antes de comer o seu boné.']]] },
  por: { n: 'porco', N: 'Porco', g: 'm', ic: '🐖', pr: 420, mt: 620, vida: [13, 18], nm: ['Prefeito', 'Marquês', 'Rosado', 'Bolota', 'Lorde', 'Bacurinho'], ge: [
    ['toma banho todo dia', ['{n} entrou no tanque, fez cara de spa e só saiu quando a água esfriou.', 'Você encheu o cocho. {n} esperou você trocar a água.']],
    ['abre qualquer trinco', ['Você trocou o trinco. {n} levou quatro minutos, contando a pausa.', '{n} estava na despensa. A porta estava fechada. Por dentro.']],
    ['é de estimação e sabe disso', ['Perguntaram quando seria o churrasco. {n} e você olharam feio, no mesmo ângulo.', '{n} deitou no tapete da varanda. O cachorro foi reclamar com você.']]] },
  ove: { n: 'ovelha', N: 'Ovelha', g: 'f', ic: '🐑', pr: 520, mt: 420, vida: [11, 15], nm: ['Nuvem', 'Lã de Aço', 'Algodão', 'Belinha', 'Cacheada'], ge: [
    ['segue qualquer pessoa', ['{n} seguiu o carteiro até a estrada. Ele assinou o recebimento e devolveu.', 'Você foi ao banheiro. {n} esperou na porta.']],
    ['conta gente para dormir', ['{n} olhou uma visita por uma. No quarto parente, dormiu.', 'Fim de tarde. {n} conferiu quem estava na varanda e só então deitou.']]] }
};
T.ADEUS = [
  '{n} dormiu debaixo {arv} e não acordou. Tinha {i}. Você fez um canteirinho no lugar.',
  '{n} partiu de velhice aos {i}, com a barriga cheia e a opinião formada.',
  'De manhã, {n} não veio para o café. Tinha {i}. O sítio passou o dia falando baixo.'
];

// ======================================================================
// VIZINHO E CASEIRO
// ======================================================================
T.VZ = ['mede a cerca com o olho e erra sempre para o mesmo lado', 'sabe a previsão do tempo pelo joelho', 'empresta tudo e lembra de tudo', 'chama qualquer carro de "aquele prata"', 'tem opinião sobre a sua enxada'];
T.PROSA = [
  '{v} contou a mesma história da onça. A onça cresceu desde o ano passado.',
  'Vocês falaram do tempo por quarenta minutos. O tempo mudou nesse intervalo.',
  '{v} disse que passaria "rapidinho". Você serviu três cafés e metade de um queijo.',
  '{v} trouxe um saco de limão. Tem limoeiro nos dois sítios, e o saco já foi e voltou duas vezes.',
  'Vocês ficaram encostados na cerca sem dizer quase nada. Foi uma conversa boa.',
  '{v} explicou onde fica a casa do primo: depois da mangueira que caiu, antes de onde era a venda.',
  '{v} perguntou quanto você pagou na bota. Você disse um valor menor. Ainda assim, foi considerado um absurdo.'
];
T.CQ = ['só planta com a lua certa', 'conversa com a vaca e resume para você', 'responde "tá tranquilo" para tudo', 'manda áudio de seis minutos', 'conserta tudo com arame'];
T.RECADO = [
  'A bomba parou, mas tá tranquilo.', 'O bicho que o senhor ouviu era a geladeira.', 'Choveu a noite toda. Fora isso, tudo seco.', 'Vendi o cacho grande. O pequeno comeram. Fui eu.', 'Veio um moço perguntar do sítio. Falei que o dono é bravo.',
  'O galo do vizinho agora canta aqui. Ninguém chamou.', 'Achei o alicate. Estava dentro do porco. Mentira, estava na gaveta.', 'A mangueira estourou. A de regar, não a de manga.', 'Tá tudo do mesmo jeito, só que maior.', 'O senhor quer a notícia boa ou a da caixa-d’água?',
  'Podei a jabuticabeira não, que ela é da casa.', 'O pneu tava ruim, botei um pior até segunda.', 'Passou o moço da luz. Não era da luz.', 'As abelhas voltaram. Pediram para avisar.'
];

// ======================================================================
// PASSAR O DIA — uma por ano, sem objetivo nenhum
// ======================================================================
T.DIA = [
  'Você deitou na rede para descansar cinco minutos. O sol já tinha ido embora quando a rede parou.',
  'Você passou a manhã consertando a cerca e a tarde olhando a cerca.',
  'O café ficou pronto junto com o dia. Você tomou na soleira, ouvindo quem acordou primeiro.',
  'Choveu no telhado e não tinha nada para fazer. Foi o melhor programa do ano.',
  'Você subiu na pedra para ver se pegava sinal. Pegou. Desligou o telefone e ficou lá em cima.',
  'Almoço tarde, conversa comprida, pão caseiro. Alguém dormiu sentado e ninguém acordou essa pessoa.',
  'À noite você apagou a luz da varanda e o céu apareceu inteiro, com o preço de sempre.',
  'Você achou um caramujo, um botão antigo e a tesoura de poda perdida desde o ano passado.',
  'Você contou os vaga-lumes até trinta e dois. O trinta e três era alguém fumando na cerca.',
  'Banho de bica, roupa no varal, pé no chão. A segunda-feira ficou do lado de fora da porteira.',
  'Você tentou assobiar com uma folha de capim, como te ensinaram. Saiu no décimo quarto capim.'
];
// quem mora lá: uma frase de vez em quando
T.MORA = [
  'Você já sabe a hora pela posição da vaca.', 'O carteiro agora entrega também as notícias da estrada.', 'Você foi à cidade e achou o elevador apertado, o suco caro e todo mundo com pressa.',
  'Faltou luz por dois dias. No segundo, você só percebeu à noite.', 'A internet caiu com a chuva. Você leu um livro inteiro e o rótulo do vermífugo.', 'Você deu bom-dia para um desconhecido na cidade. Ele apertou o passo.',
  'O silêncio, que no começo tirava o sono, agora é o que faz dormir.', 'Pediram uma pizza. O entregador chegou no dia seguinte, com história para contar.', 'Você trocou três dúzias de ovos por um conserto de telhado e saiu achando que lucrou.'
];

// ======================================================================
// CAUSOS — um por vez, sem pressa e sem castigo. m: marca no desenho · e: estação em que aparece · q: condição
// op: { t, s, c (custo em reais de hoje), f(G, s) => texto }
// ======================================================================
const K = T.CAUSOS = [];
const causo = d => K.push(d);

causo({ id: 'formiga', m: 'formiga', e: 0, ic: '🐜', t: 'Uma estrada de formiga', q: (G, s) => s.ct.some(c => c.k),
  x: (G, s) => `Tem uma fila de saúvas atravessando ${T.o(s.nm)} ${s.nm}. Cada uma leva um pedaço da sua horta na cabeça, com uma organização que você nunca viu em reunião nenhuma.`,
  op: [
    { t: 'Seguir a trilha de lanterna, à noite', f: () => { S('hea', 1); if (B.chance(0.55)) { S('hap', 5); return ok('O formigueiro ficava a oitenta metros, com sete entradas e uma que parecia social. Você fechou uma por uma. A oitava apareceu na semana seguinte, longe da horta. Acordo aceito.'); } S('hap', 2); return 'A trilha passou pela cerca, pelo barranco e pelo córrego. Você perdeu as formigas de vista, e elas não perderam você.'; } },
    { t: 'Plantar uma fileira de gergelim só para elas', c: 60, f: () => { S('karma', 2); S('hap', 4); return ok('Dizem que saúva leva a folha do gergelim e o formigueiro não gosta. Você não sabe se foi isso ou o capricho, mas a horta ficou em paz.'); } },
    { t: 'Perguntar ao vizinho o que ele faz', f: (G, s) => { vb(s, 5); S('hap', 2); return `${vz(s)} disse que não tem formiga. ${art(s.vz, 'Ele', 'Ela')} falou olhando para o outro lado, na direção de onde vem a fila.`; } }
  ] });

causo({ id: 'onca', m: 'onca', e: 1, ic: '🐆', t: 'Rastro grande perto do galinheiro', q: (G, s) => !!bic(s, 'gal'),
  x: (G, s) => `Amanheceu com um rastro redondo em volta do galinheiro e dois olhos no mato. ${vz(s)} olhou a pegada, coçou o queixo e decretou: "É onça".`,
  op: [
    { t: 'Montar guarda com lanterna e café', f: (G, s) => { vb(s, 6); S('hap', 6); return ok(`Às duas da manhã, o mato mexeu. Saiu de lá ${art(s.vz, 'o gato do vizinho', 'o gato da vizinha')}: nove quilos, passo de proprietário. ${vz(s)} contou a história da onça na venda assim mesmo.`); } },
    { t: 'Chamar o pessoal do meio ambiente', f: G => { S('karma', 4); if (B.chance(0.3)) { S('hap', 9); B.memory('Filmou uma jaguatirica no sítio', '🐆'); return ok('A câmera ficou duas semanas no pé da goiabeira. Gravou quarenta horas de galinha e onze segundos de uma jaguatirica com filhote. Os técnicos bateram palma baixinho.'); } S('hap', 3); return 'A câmera ficou duas semanas no mato. Gravou um gato enorme se espreguiçando em horário nobre. O técnico anotou "felino" para não deixar ninguém sem graça.'; } },
    { t: 'Dormir com o rádio ligado para espantar', f: () => { S('hap', 2); return 'A onça não voltou. As galinhas passaram a semana sabendo a cotação do boi e o resultado da loteria.'; } }
  ] });

causo({ id: 'cerca', m: '', e: 0, ic: '📏', t: 'A cerca andou', q: (G, s) => (s.cer || 0) >= 3,
  x: (G, s) => `Você contou no passo: a cerca de ${vz(s)} já entrou ${s.cer} palmos no seu terreno. Não tem buraco velho, não tem marca de arrasto. A cerca apenas está em outro lugar.`,
  op: [
    { t: 'Medir junto, de trena e café', f: (G, s) => { const v = Math.ceil(s.cer / 2); s.cer -= v; vb(s, 7); S('hap', 4); return ok(`Vocês mediram três vezes e deu três números. ${vz(s)} aceitou voltar ${v} palmos "pela amizade" e levou para casa meio bolo de fubá, também pela amizade.`); } },
    { t: 'Andar com ela de volta, de madrugada', f: (G, s) => { if (B.chance(0.7)) { s.cer = -2; vb(s, -3); S('hap', 8); return ok(`Você passou a noite andando com a cerca para o outro lado. Exagerou dois palmos. De manhã, ${vz(s)} olhou, contou no passo e não disse nada. O respeito aumentou.`); } vb(s, 4); S('hap', 5); return `No escuro, você bateu com o mourão em outro mourão. Era ${vz(s)}, também trabalhando. Os dois disseram que tinham perdido uma bezerra e cada um foi dormir.`; } },
    { t: 'Deixar. A terra não vai a lugar nenhum', f: (G, s) => { vb(s, 3); S('karma', 2); S('hap', 1); return `Você deixou. ${vz(s)} percebeu que você percebeu, e no domingo apareceu com um queijo sem dar explicação.`; } }
  ] });

causo({ id: 'porteira', m: 'porteira', e: 3, ic: '🐄', t: 'Quem deixou a porteira aberta?', q: () => true,
  x: (G, s) => `A porteira amanheceu escancarada e tem uma vaca que não é sua no meio da sua horta. Ela olhou para você e continuou mastigando.`,
  op: [
    { t: 'Levar a vaca de volta com educação', f: (G, s) => { vb(s, 8); S('hap', 4); return ok(`Você levou a vaca até a casa de ${vz(s)}. Voltou com dois litros de leite, um pedaço de broa e a vaca atrás, que tinha gostado da couve.`); } },
    { t: 'Pregar uma placa: FECHE A PORTEIRA', c: 40, f: () => { S('hap', 3); return B.pick(['A placa durou quatro dias. A porteira continua aberta e a placa sumiu, provavelmente por ela.', 'Todo mundo leu a placa. Um motorista parou só para dizer que tinha achado a placa ótima e foi embora deixando aberta.']); } },
    { t: 'Ordenhar, já que ela está aí', f: (G, s) => { if (B.chance(0.5)) { S('hap', 5); vb(s, -2); return ok('Três litros. Você guardou dois e deixou um na cerca do dono, com um bilhete dizendo "achado".'); } S('hap', -1); S('hea', -1); return ruim('A vaca tinha outras ideias. Você passou o dia com a marca de um casco na coxa e a horta passou o dia sem defesa.'); } }
  ] });

causo({ id: 'perdido', m: '', e: 1, ic: '🚙', t: 'Isto aqui é a pousada?', q: (G, s) => s.casa,
  x: () => 'Um casal desceu do carro com mala de rodinha e perguntou se o café da manhã é até as dez. Eles reservaram uma pousada que fica a quarenta quilômetros daqui, na direção contrária.',
  op: [
    { t: 'Receber assim mesmo', f: (G, s) => { B.money(P(320)); S('hap', 6); s.din.r += 320; return ok('Eles ficaram dois dias, dormiram com o barulho do sapo e pagaram sem discutir. Na avaliação, deram cinco estrelas para a pousada, que não entendeu nada.'); } },
    { t: 'Ensinar o caminho', f: () => { S('karma', 2); return B.pick(['Você explicou: segue reto, vira na mangueira, passa a ponte que não tem mais. Eles voltaram em duas horas e almoçaram com você.', 'Você desenhou um mapa. Eles agradeceram, foram embora e passaram na frente do sítio mais três vezes até a noite.']); } },
    { t: 'Dizer que a pousada é aqui e cobrar o dobro', f: (G, s) => { B.money(P(700)); s.din.r += 700; S('karma', -6); return 'Eles pagaram, posaram com a enxada e chamaram o seu varal de "instalação". Você dormiu pior do que eles.'; } }
  ] });

causo({ id: 'escritura', m: '', e: 0, ic: '🐐', t: 'O bode comeu a escritura', q: (G, s) => !!bic(s, 'bod') && s.tp === 'dono',
  x: (G, s) => `Você deixou a pasta na cadeira da varanda por dois minutos. ${bic(s, 'bod').n} comeu a escritura do sítio, a planta e a carteirinha de vacina. Sobrou o carimbo, que ${art(bic(s, 'bod'), 'ele', 'ela')} cuspiu.`,
  op: [
    { t: 'Pedir segunda via no cartório', c: 280, f: (G, s) => { S('hap', 3); return `No campo "motivo", você escreveu "bode". O escrevente disse que é o terceiro caso este ano e que há um formulário próprio.`; } },
    { t: 'Levar o bode ao cartório como prova', f: (G, s) => { if (B.chance(0.5)) { S('hap', 8); return ok(`O tabelião olhou o carimbo, olhou ${bic(s, 'bod').n} e reconheceu firma. Você saiu com a segunda via de graça e uma foto com a equipe.`); } S('hap', 4); return `${bic(s, 'bod').n} comeu também o edital da parede. Vocês foram convidados a esperar do lado de fora, onde havia mais papel.`; } }
  ] });

causo({ id: 'abelha', m: 'abelha', e: 3, ic: '🐝', t: 'Um enxame escolheu a caixa-d’água', q: () => true,
  x: () => 'Umas dez mil abelhas chegaram na terça e já parecem moradoras antigas. O zumbido dá para ouvir da cozinha.',
  op: [
    { t: 'Chamar o apicultor da região', c: 120, f: (G, s) => { S('karma', 3); S('hap', 5); B.setFlag('si_mel', G.year); return ok('Ele veio de macacão branco, conversou com elas e levou todo mundo numa caixa. Deixou um pote de mel e o conselho de não usar perfume por uns dias.'); } },
    { t: 'Fazer uma caixa e ficar com elas', c: 190, f: (G, s) => { if (B.chance(0.6)) { S('hap', 8); B.skill('jardinagem', 3); s.din.r += 260; B.money(P(260)); return ok('Você aprendeu com três vídeos e um tio do vizinho. Em outubro, tirou seis quilos de mel e só quatro ferroadas. A florada das árvores nunca foi tão boa.'); } S('hea', -2); return ruim('Você levou onze ferroadas, uma na pálpebra. As abelhas se mudaram para o vizinho, que hoje vende mel com o seu esforço.'); } },
    { t: 'Deixar quieto e dar bom-dia de longe', f: () => { S('hap', 3); return 'Elas ficaram uma semana e foram embora num sábado, todas juntas, sem deixar endereço.'; } }
  ] });

causo({ id: 'bomba', m: 'raio', e: 0, ic: '⚡', t: 'O raio queimou a bomba', q: (G, s) => s.tp === 'dono',
  x: () => 'Caiu um raio perto da mangueira. A mangueira está ótima. A bomba-d’água, a geladeira e o rádio não tiveram a mesma sorte.',
  op: [
    { t: 'Comprar bomba nova', c: 850, f: (G, s) => { S('hap', 1); return 'O vendedor garantiu que essa aguenta raio. Você perguntou se estava na garantia. Ele mudou de assunto para enxada.'; } },
    { t: 'Consertar com arame, fita e fé', f: (G, s) => { if (B.chance(0.45)) { S('hap', 6); B.skill('marcenaria', 2); return ok('Funcionou. Você não sabe por quê, então deixou uma placa pedindo para ninguém encostar.'); } if (B.pay(P(850))) s.din.g += 850; else S('hap', -2); return ruim('Funcionou por nove minutos, com cheiro de queimado e muita alegria. Depois você comprou a bomba nova.'); } },
    { t: 'Buscar água na bica, como antigamente', f: () => { S('hea', 2); S('hap', -1); return 'Dois baldes, duzentos metros, quatro vezes ao dia. Você criou um respeito enorme pela torneira.'; } }
  ] });

causo({ id: 'asfalto', m: 'promessa', e: 1, ic: '🪧', t: 'Vem aí o asfalto', q: (G, s) => s.pf !== 'asfalto',
  x: (G, s) => `Um candidato fincou uma placa na sua porteira prometendo asfalto até ${T.o(s.nm)} ${s.nm}. ${vz(s)} já viu essa placa três vezes na vida. Só mudaram o retrato.`,
  op: [
    { t: 'Tirar foto apertando a mão dele', f: () => { S('hap', 2); if (B.chance(0.2)) { S('hap', 5); return ok('Asfaltaram cento e vinte metros, em frente à casa do cunhado dele. É um trecho muito bom. Vocês vão até lá aos domingos só para andar nele.'); } return 'A foto ficou bonita. A estrada continua com os mesmos buracos, que já têm nome e aniversário.'; } },
    { t: 'Aproveitar a placa para fazer um cocho', f: () => { S('hap', 5); S('karma', 1); return ok('Madeira boa, tinta resistente. As galinhas bebem água em cima do slogan. Foi a promessa mais útil da região.'); } },
    { t: 'Pedir por escrito', f: () => { S('int', 1); return 'Ele assinou, carimbou e abraçou você. O papel diz "envidar esforços". Você procurou no dicionário e entendeu tudo.'; } }
  ] });

causo({ id: 'atola', m: 'atola', e: 0, ic: '🚜', t: 'Atolaram um trator na sua porteira', q: () => true,
  x: (G, s) => `Um homem que você nunca viu atolou o trator na entrada do sítio e está sentado em cima dele, tranquilo. "Já vem um rapaz ajudar", ele disse. Você olhou em volta e entendeu que o rapaz era você.`,
  op: [
    { t: (G, s) => bic(s, 'bur') ? `Chamar ${bic(s, 'bur').n} para puxar` : 'Empurrar com tábua e força', f: (G, s) => { const b = bic(s, 'bur'); if (b) { S('hap', 7); return ok(`${b.n} olhou o trator, olhou o barro e puxou de uma vez, como quem faz um favor a uma máquina. O homem ofereceu trocar os dois. Você pensou por educação.`); } S('hea', 1); S('hap', 4); vb(s, 3); return 'Saiu na quinta tentativa. Você ficou com barro até na carteira. O homem agradeceu, deu partida e atolou de novo vinte metros à frente.'; } },
    { t: 'Fazer café enquanto a chuva passa', f: () => { S('hap', 5); return ok('Vocês tomaram duas garrafas. Ele contou a vida inteira, inclusive a parte do trator, que é emprestado. No fim da tarde a lama secou e ele foi embora sem ninguém ter feito nada.'); } }
  ] });

causo({ id: 'disco', m: 'disco', e: 2, ic: '🛸', t: 'Luzes em cima do pasto', q: () => true,
  x: (G, s) => `Três noites seguidas, uma luz redonda parou em cima do pasto por volta das nove. A vaca do vizinho mugiu uma vez e foi dormir. ${vz(s)} já vendeu duas entrevistas.`,
  op: [
    { t: 'Ir até lá com uma lanterna', f: (G, s) => { S('hap', 6); if (B.chance(0.12)) { B.memory('Viu uma luz pousar no pasto e nunca soube explicar', '🛸'); return ok('A luz desceu, ficou a dois metros do chão, piscou três vezes e subiu sem fazer barulho. No capim ficou uma roda perfeita. Você resolveu não contar e depois contou para todo mundo.'); } return 'Era o drone da fazenda ao lado, contando boi. O operador ficou com mais medo de você do que você dele.'; } },
    { t: 'Cobrar estacionamento', f: (G, s) => { B.money(P(450)); s.din.r += 450; S('hap', 5); return ok('Vieram onze carros, uma equipe de rádio e um senhor com capacete próprio. Você vendeu milho cozido até as onze. A luz não apareceu, o que só aumentou a procura.'); } },
    { t: 'Fechar a janela. Já é tarde', f: () => { S('hea', 1); return 'Você dormiu muito bem. De manhã a vaca estava virada para o outro lado, mas isso ela já fazia.'; } }
  ] });

causo({ id: 'botija', m: '', e: 2, ic: '🏺', t: 'Sonharam com ouro no seu quintal', q: (G, s) => (s.t || []).some(t => G.year - t.y >= 8),
  x: (G, s) => { const t = s.t.find(t => G.year - t.y >= 8), a = T.AR[t.k]; return `${vz(s)} sonhou três vezes com uma botija de moedas enterrada debaixo ${art(a, 'do seu', 'da sua')} ${a.n}. ${art(s.vz, 'Ele', 'Ela')} já trouxe a pá, por coincidência.`; },
  op: [
    { t: 'Cavar longe da raiz, com jeito', f: (G, s) => { vb(s, 5); S('hap', 5); return ok(B.pick(['Um metro e meio de buraco: uma ferradura, uma lata de biscoito vazia e um chinelo pé esquerdo. Vocês ficaram meia hora tentando entender o chinelo.', 'Acharam uma garrafa com um bilhete dentro. Dizia: "Se você achou isto, também cavou à toa. Abraço". Tinha data de sessenta anos atrás.', 'Nada de ouro. Mas o buraco ficou tão bom que virou o lugar de uma muda nova.'])); } },
    { t: 'Ninguém mexe na raiz dessa árvore', f: (G, s) => { S('hap', 4); S('karma', 1); return ok(`${vz(s)} entendeu e guardou a pá. À noite sonhou de novo, dessa vez com os números da loteria, e não avisou ninguém.`); } }
  ] });

causo({ id: 'vidro', m: 'vidro', e: 3, ic: '🫙', t: 'Um pote de doce na porteira', q: () => true,
  x: () => 'Apareceu um pote de doce de leite pendurado na porteira, sem bilhete. Pela regra da roça, vidro nenhum volta vazio.',
  op: [
    { t: 'Devolver o vidro com alguma coisa do sítio', f: (G, s) => { vb(s, 10); S('hap', 6); return ok('Você devolveu com conserva de cebola. Voltou com banha. Você mandou tempero. Voltou com pimenta. O vidro já deu onze viagens e está mais gasto que o carro.'); } },
    { t: 'Comer tudo e esquecer o vidro na pia', f: (G, s) => { S('hap', 4); vb(s, -5); return 'Estava ótimo. O vidro ficou na pia três meses. Na venda, alguém comentou alto, para ninguém em especial, que "tem gente que não devolve vidro".'; } }
  ] });

causo({ id: 'geada', m: '', e: 2, ic: '❄️', t: 'Vai gear esta noite', q: (G, s) => s.lw === 'frio' && s.ct.some(c => c.k),
  x: (G, s) => `O céu limpou, o vento parou e ${vz(s)} já está de gorro às cinco da tarde. Vai gear. A horta está toda descoberta e você está de chinelo.`,
  op: [
    { t: 'Cobrir tudo com os lençóis da casa', f: (G, s) => { S('hap', 6); s.pro = G.year; return ok('Você usou os lençóis, as toalhas e a cortina da sala. De madrugada, a horta parecia uma reunião de fantasmas. De manhã, tudo verde por baixo e nenhum lençol limpo para a semana.'); } },
    { t: 'Fazer fumaça a noite toda', f: (G, s) => { S('hap', 3); S('hea', -1); if (B.chance(0.6)) s.pro = G.year; return 'Você e os vizinhos queimaram palha molhada até o sol nascer. Salvou metade. A outra metade ficou defumada.'; } },
    { t: 'Dormir. A couve gosta', f: () => { S('hap', 1); return 'De manhã, o pasto estava branco e rangia debaixo da bota. Tão bonito que você demorou dez minutos para lembrar da plantação.'; } }
  ] });

causo({ id: 'seca', m: '', e: 0, ic: '🏜️', t: 'Quarenta dias sem chuva', q: (G, s) => s.lw === 'seca',
  x: (G, s) => `A terra abriu em desenhos e o balde bate no fundo do poço. ${vz(s)} olha para o céu de braços cruzados, como quem espera uma explicação.`,
  op: [
    { t: 'Pedir um caminhão-pipa', c: 480, f: (G, s) => { s.pro = G.year; S('hap', 3); return 'O caminhão chegou, encheu a caixa e foi embora. Vinte minutos depois choveu por três dias. O motorista jura que isso acontece sempre e que devia cobrar mais.'; } },
    { t: 'Ir na procissão pedindo chuva', f: (G, s) => { vb(s, 5); S('hap', 5); if (B.chance(0.5)) { s.pro = G.year; return ok('Foram quarenta pessoas, uma sanfona e um santo. Só uma levou guarda-chuva, uma menina de seis anos. Choveu na volta. Ela foi a única que chegou seca.'); } return 'Foram quarenta pessoas, uma sanfona e um santo. A chuva não veio. O padre explicou que o pedido entrou na fila.'; } },
    { t: 'Regar de balde, um pé por vez', f: (G, s) => { s.pro = G.year; S('hea', 1); S('hap', 2); return 'Você regou de madrugada, conversando com cada pé. No fim do mês sabia quais eram os mais ingratos.'; } }
  ] });

causo({ id: 'loteio', m: '', e: 1, ic: '🏗️', t: 'Residencial Vila Toscana', q: (G, s) => s.tp === 'dono' && G.me.age >= 18 && !!s.uid && (G.year - s.y0) >= 6, raro: 1,
  x: (G, s) => { const a = G.assets.find(x => x.uid === s.uid), v = a ? Math.round(a.value * 1.5) : 0; return `Um moço de sapato limpo desenrolou um projeto em cima do capô: duzentos lotes, um lago artificial e um pórtico romano. O sítio inteiro cabe na área de lazer. Ele oferece ${B.fmt(v)}, bem mais do que vale.`; },
  op: [
    { t: 'Recusar e servir um café', f: (G, s) => { S('hap', 6); vb(s, 8); return ok(`Ele deixou um cartão, um boné e a barra da calça suja de barro. ${vz(s)} viu tudo da cerca e, pela primeira vez em anos, andou com ela um palmo para o lado de lá.`); } },
    { t: 'Perguntar o que fariam com as árvores', f: (G, s) => { S('hap', 3); const t = (s.t || [])[0]; return t ? `Ele procurou no projeto, achou ${T.AR[t.k].g === 'f' ? 'a sua' : 'o seu'} ${T.AR[t.k].n} e disse, animado, que ali ficaria a rotatória. Você recolheu a xícara dele, que ainda estava na metade.` : 'Ele disse que o projeto prevê palmeiras importadas. Você recolheu a xícara dele, que ainda estava na metade.'; } },
    { t: 'Vender', s: 'O sítio vai embora, com tudo que está plantado', vende: 1.5 }
  ] });

causo({ id: 'burro', m: '', e: 1, ic: '🫏', t: 'O burro emprestado', q: (G, s) => !!bic(s, 'bur'),
  x: (G, s) => `${vz(s)} pediu ${bic(s, 'bur').n} emprestado "só até o almoço". Isso foi há três semanas. Você passou na estrada e viu ${bic(s, 'bur').n} de chapéu, puxando turista.`,
  op: [
    { t: 'Ir buscar', f: (G, s) => { vb(s, 2); S('hap', 4); return `${bic(s, 'bur').n} não quis vir. Você tentou cenoura, corda e argumento. No dia seguinte ele voltou sozinho, trazendo o chapéu.`; } },
    { t: 'Pedir comissão', f: (G, s) => { B.money(P(280)); s.din.r += 280; S('hap', 6); return ok(`${vz(s)} acertou na hora, sem discutir, o que fez você desconfiar do faturamento. ${bic(s, 'bur').n} é o único do sítio que dá lucro.`); } }
  ] });

causo({ id: 'choca', m: '', e: 3, ic: '🐣', t: 'A galinha sumiu e voltou acompanhada', q: (G, s) => !!bic(s, 'gal') && s.b.length < 8,
  x: (G, s) => `${bic(s, 'gal').n} desapareceu por três semanas. Você já tinha feito um discurso bonito quando ela saiu de trás do forno com nove pintinhos em fila.`,
  op: [
    { t: 'Ficar com a mais atrevida', bic: 'gal', f: (G, s) => { S('hap', 6); const n = T.novoBicho(G, s, 'gal'); return ok(`Você ficou com uma, que já nasceu ${T.BI.gal.ge[n.m][0].replace(/^acha/, 'achando').replace(/^bota/, 'botando').replace(/^entra/, 'entrando').replace(/^manda/, 'mandando')}. Ganhou o nome de ${n.n}. Os outros foram para a vizinhança, onde já estão causando.`); } },
    { t: 'Dar os pintinhos para a vizinhança', f: (G, s) => { vb(s, 8); S('karma', 3); S('hap', 4); return ok('Cada casa ficou com um. Agora, às cinco da manhã, você ouve seus nove galos em nove direções diferentes.'); } }
  ] });

causo({ id: 'macaco', m: '', e: 0, ic: '🐒', t: 'Descobriram as suas bananas', q: (G, s) => !!arv(s, 'ban'),
  x: () => 'Um bando de macacos-prego achou a bananeira. Eles descascam, provam e trocam de cacho. Um deles ficou com o seu boné e parece ter mais presença do que você.',
  op: [
    { t: 'Deixar um cacho só para eles', f: () => { S('karma', 4); S('hap', 5); return ok('Eles entenderam o acordo em dois dias. Comem o cacho deles e só depois o seu.'); } },
    { t: 'Fazer um espantalho', f: () => { S('hap', 4); return 'O espantalho durou uma manhã. À tarde ele estava sentado na varanda, de pernas cruzadas, e ninguém assumiu.'; } },
    { t: 'Negociar o boné', f: () => { S('hap', 5); return B.pick(['Custou três bananas, um espelhinho e o orgulho. O boné voltou com um furo estratégico.', 'Ele jogou o boné no açude e ficou olhando para ver se você ia. Você foi.']); } }
  ] });

causo({ id: 'internet', m: '', e: 1, ic: '📡', t: 'O técnico da internet está a caminho', q: (G, s) => s.up && !s.up.ant && T.PF[s.pf].net < 1 && s.tp === 'dono',
  x: (G, s) => `A empresa marcou a visita "entre 8h e o fim do mês". O técnico ligou de um lugar com barulho de cachoeira, pedindo uma referência. Você disse: "depois da porteira". Ele disse: "qual das nove?"`,
  op: [
    { t: 'Ir buscar o técnico', f: (G, s) => { if (B.chance(0.6)) { s.up.ant = 1; S('hap', 7); return ok('Você achou o rapaz abraçado numa árvore, com um ganso embaixo. Em agradecimento, ele instalou a antena sem cobrar. Funciona perfeitamente, menos quando chove, venta ou alguém liga o liquidificador.'); } S('hap', 2); return 'Ele olhou o morro, fez uma conta no celular e disse que "aqui o sinal não faz a curva". Ficou para o almoço, que ninguém é de ferro.'; } },
    { t: 'Desmarcar e subir na pedra', f: () => { S('hap', 3); S('hea', 1); return 'Você manda mensagem de cima da pedra, uma vez por dia, com vento. As pessoas passaram a responder com mais cuidado.'; } }
  ] });

causo({ id: 'parente', m: '', e: 0, ic: '🚐', t: 'Catorze parentes para o feriado', q: (G, s) => s.casa && G.me.age >= 16,
  x: () => 'Parou uma van na porteira. Desceram catorze parentes, dois isopores e uma piscina inflável. Um deles disse: "A gente avisou no grupo". O grupo você silenciou há três anos.',
  op: [
    { t: 'Abrir a porteira e contar os colchões', f: G => { S('hap', 6); S('hea', -1); B.npcs(['tio', 'primo', 'irmao', 'avo']).forEach(p => B.bond(p, 4)); return ok('Dormiu gente até na caçamba. Quebraram dois copos e consertaram o portão que estava torto há dez anos. Quando a van foi embora, o silêncio ficou grande demais para o lugar.'); } },
    { t: 'Dar uma enxada para cada um', f: (G, s) => { S('hap', 5); s.mut = G.year; return ok('Até o meio-dia, catorze pessoas capinaram o sítio inteiro. Às duas, onze lembraram de um compromisso. Foi o melhor mutirão que você já fez sem convidar.'); } },
    { t: 'Apagar a luz e ficar em silêncio', f: G => { S('karma', -2); S('hap', 1); B.npcs(['tio', 'primo']).forEach(p => B.bond(p, -4)); return 'Vocês ficaram quarenta minutos atrás do sofá. Um primo bateu na janela e disse que dava para ver o seu pé.'; } }
  ] });

causo({ id: 'pescador', m: '', e: 0, ic: '🎣', t: 'Tem um senhor pescando no seu açude', q: (G, s) => s.up && s.up.acu,
  x: () => 'Ele trouxe banquinho, marmita e uma sombrinha. Diz que pesca ali desde ' + (B.G.year - 38) + ' e perguntou, com muita educação, quem é você.',
  op: [
    { t: 'Sentar do lado', f: (G, s) => { S('hap', 7); return ok('Vocês pescaram até escurecer sem trocar dez palavras. Ele foi embora deixando o banquinho, o que na região é quase uma escritura.'); } },
    { t: 'Explicar que o açude é particular', f: () => { S('hap', -1); return 'Ele concordou com tudo, elogiou a sua cerca e no sábado seguinte estava lá, com mais dois amigos de respeito.'; } }
  ] });

causo({ id: 'jaca', m: '', e: 0, ic: '🚗', t: 'A jaca e o carro', q: (G, s) => (s.t || []).some(t => t.k === 'jac' && G.year - t.y >= 7),
  x: () => 'Uma visita estacionou na única sombra do sítio, embaixo da jaqueira. A jaca, de onze quilos, esperou o momento certo.',
  op: [
    { t: 'Dividir o conserto e a jaca', c: 300, f: () => { S('karma', 3); S('hap', 4); return 'Vocês racharam o conserto e comeram a prova do crime. O teto ficou com um vinco que a visita mostra em toda festa.'; } },
    { t: 'Apontar para a placa que você ia fazer', f: () => { S('hap', 3); return 'Você explicou que a placa estava na sua cabeça. A visita explicou que a jaca também quase ficou na dela.'; } }
  ] });

causo({ id: 'ladrao', m: '', e: 3, ic: '🧒', t: 'Tem criança em cima da árvore', q: (G, s) => (s.t || []).some(t => T.AR[t.k].es.includes(3) && G.year - t.y >= T.AR[t.k].fr[0]),
  x: (G, s) => { const t = s.t.find(t => T.AR[t.k].es.includes(3) && G.year - t.y >= T.AR[t.k].fr[0]); return `Cinco crianças da escola rural pularam a cerca e estão ${T.AR[t.k].g === 'f' ? 'na sua' : 'no seu'} ${T.AR[t.k].n}. Têm a boca roxa, os bolsos cheios e a convicção de que estão invisíveis.`; },
  op: [
    { t: 'Passar assobiando, sem olhar para cima', f: () => { S('karma', 4); S('hap', 7); return ok('Você passou devagar, falando sozinho sobre como estava com sono. Ouviu cinco pessoas prendendo a respiração e uma semente caindo no seu chapéu.'.replace('sozinho', B.g('sozinho', 'sozinha'))); } },
    { t: 'Levar uma bacia para eles', f: (G, s) => { S('karma', 5); S('hap', 6); vb(s, 6); return ok('No começo ninguém desceu, com medo de ser armadilha. Depois desceram todos. No dia seguinte tinha uma cartinha na porteira: "Obrigado. A de cima é a melhor".'); } },
    { t: 'Correr atrás gritando', f: () => { S('hap', 2); S('hea', 1); return 'Você correu trinta metros e perdeu o fôlego e um chinelo. As crianças voltaram para devolver o chinelo e comeram mais um pouco.'; } }
  ] });

causo({ id: 'saci', m: '', e: 1, ic: '🌪️', t: 'Trança na crina', q: (G, s) => !!bic(s, 'bur') || B.npcs('pet').some(p => p.species === 'Cavalo'),
  x: (G, s) => { const b = bic(s, 'bur'), c = b ? b.n : B.first(B.npcs('pet').find(p => p.species === 'Cavalo')); return `${c} amanheceu com a crina cheia de trancinhas bem-feitas. O açúcar sumiu, o leite talhou e o fósforo está todo molhado. ${vz(s)} disse só: "É ele".`; },
  op: [
    { t: 'Deixar um pedaço de fumo no toco', c: 15, f: () => { S('hap', 6); return ok('De manhã, o fumo não estava lá. As ferramentas perdidas desde março estavam, todas em fila, da menor para a maior.'); } },
    { t: 'Esperar com uma peneira e uma garrafa', f: () => { S('hap', 5); return 'Você passou a noite no mato e pegou um redemoinho pequeno, três mosquitos e um resfriado. A garrafa está em cima da geladeira. Ninguém tem coragem de abrir.'; } },
    { t: 'Desfazer as tranças', f: () => { S('hap', 3); return 'Você levou duas horas. No dia seguinte estavam lá de novo, com lacinho.'; } }
  ] });

causo({ id: 'donovende', m: '', e: 1, ic: '🤝', t: 'O dono quer conversar', q: (G, s) => s.tp === 'arr' && G.me.age >= 18 && G.year - s.y0 >= 3, forte: 1,
  x: (G, s) => `${T.trato(s.dono)}, ${art(s.dono, 'dono', 'dona')} da terra que você arrenda, está ficando sem joelho para a roça. Quer vender o sítio inteiro e pensou em você primeiro, "porque já tem árvore sua aí". O preço é ${B.fmt(P(s.dono.p))}.`,
  op: [
    { t: 'Fechar negócio', compra: 1 },
    { t: 'Agora não dá', f: (G, s) => { S('hap', -1); s.y0 = G.year - 1; return `${T.trato(s.dono)} disse que espera. Na roça ninguém compra terra com pressa, só vende.`; } }
  ] });
})();
