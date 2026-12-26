/* BoboLife — palavra: a mesma cena de criança pequena (até 4 anos), contada de outro jeito. As de 5 anos para cima: palavra_escola.js.
   Id, ordem, número de escolhas e efeitos são os da cena original (events/kids.js, events/school2.js, events/holidays.js, quintal_cenas.js).
   Aqui só mudam o texto, o rótulo e a resposta. Motor: B.frescor.voz (frescor.js). Moldes {r}, {o}, {a|b}: B.sys.quintal.tx.
   CARREGAR DEPOIS de frescor.js e quintal_jogo.js. */
'use strict';
(function () {
const B = window.B, CF = B && B.frescor, Q = B && B.sys && B.sys.quintal;
if (!CF || !CF.voz || !Q) return;
const { tx, um, resp, ry } = Q;
// resposta: 'molde' | { b: deu certo, m: deu errado, n: nem um nem outro } | [rótulo novo, resposta] | null (fica a original)
const molde = s => (s == null ? undefined : typeof s === 'function' ? s : /\{/.test(s) ? (G, c) => tx(s, c) : s);
const fala = q => (q == null ? null : Array.isArray(q) ? [molde(q[0]), fala(q[1])] : typeof q === 'function' ? q : typeof q === 'string' ? c => tx(q, c) : (c, r0) => { const t = /good/.test(r0.c || '') ? q.b : /bad/.test(r0.c || '') ? q.m : q.n; return t ? tx(t, c) : null; });
// K(id, quando, [título, texto, resposta, resposta, ...], ...): se o primeiro item for um objeto, são os extras da voz ({ dx, i, q })
// cena de 5 anos para cima espera os arquivos de antes na lista (B.tarde): fortuna.js e outros da terceira onda ainda põem condição nelas
const K = CF.conta = (id, q, ...L) => {
  const e = B.falta && B.falta() && B.EVENTS.find(x => x.id === id);
  if (e && e.min > 4) return B.tarde(() => K(id, q, ...L));
  return CF.voz(id, L.map(v => { const x = v[0] && typeof v[0] === 'object' ? v[0] : null, a = x ? v.slice(1) : v; return { q: (x && x.q) || q, i: x && x.i, dx: x ? molde(x.dx) : undefined, t: molde(a[0]), x: molde(a[1]), r: a.slice(2).map(fala) }; }));
};
const T = () => true, SR = G => !ry(G);
const dono = c => (c.s ? B.first(c.s) : c.pet ? c.pet.first : 'ninguém'); // quem levou a culpa na cena da parede
const R = G => { const r = !ry(G) && um(resp(G)); return r ? { r } : null; }; // {r}: quem cuida de você

// ======================================================================
// 1 A 3 ANOS
// ======================================================================
K('in_espelho', SR,
  [{ dx: 'O elevador cheio', i: '🛗' }, 'Elevador cheio', 'O elevador tem espelho dos dois lados. Entraram você e {r}. Lá dentro já tinha uma fila de vocês {D2 r}, até onde a vista alcança.',
    ['Dar tchau pra fila', 'A fila inteira deu tchau junto, sem ninguém atrasar. Vocês desceram no quarto andar. Os outros ficaram lá, trabalhando.'],
    ['Oferecer a chupeta', 'Todos ofereceram a deles. Ninguém quis a de ninguém. Foi a troca mais justa do dia.'],
    ['Procurar o último da fila', 'Você contou um, dois, muitos. O último tinha o tamanho de um grão de feijão e também estava contando.']],
  [{ dx: 'O rosto na colher', i: '🥄' }, 'Mora alguém na colher', 'Tem um rosto comprido nas costas da colher. Você virou a colher, e ele ficou de ponta-cabeça. Não reclamou. Está com a boca suja de mamão, igual a você.',
    ['Dar um beijo nele', 'Tinha gosto de mamão. Quando você olhou de novo, ele estava de cabeça pra baixo, de tanta emoção.'],
    ['Dividir o purê com ele', 'Você encheu a colher, e ele sumiu debaixo do purê. Você comeu tudo pra salvar. Ele voltou inteiro e agradecido.'],
    ['Virar a colher muitas vezes', 'De um lado, em pé. Do outro, de ponta-cabeça. Quem é que está do lado certo você ainda não decidiu.']]);
K('in_colher', SR,
  ['Uma árvore no prato', 'Tem uma árvore no seu prato. É pequena, é verde, e {r} jura que é de comer. Você nunca viu {r} comer uma árvore.',
    ['Comer a árvore', 'Primeiro a copa, depois o tronco. {R} ligou pra três pessoas contando.'],
    ['Replantar no purê', 'Ficou de pé no alto do morro, com vista pra cenoura. Ninguém teve coragem de colher.'],
    ['Dar pra {r} comer', '{R} mastigou fazendo “hummm”. Você ficou olhando bem de perto. {Ele r} teve que engolir.']],
  ['Uma pra você, uma pra mim', '“Uma colher pra você, uma colher pra mim”, propôs {r}. Parece justo. A sopa é a mesma, a colher também, mas só você está de babador.',
    ['Aceitar o acordo', 'A sua vinha cheia. A {dele r}, vazia, com barulho. Você só reparou na sexta, e aí já tinha jantado.'],
    ['Fechar a boca na sua vez', 'A sopa acabou do mesmo jeito. Estava no babador, na cadeira e numa sobrancelha que ninguém assumiu.'],
    ['Servir {r} primeiro', 'Você pegou a colher e mirou na boca. Acertou a orelha. {Ele r} elogiou o tempero.']]);
K('in_chave', SR,
  ['Ela fez plim', 'A coisa que brilha caiu do bolso {de r} e fez plim, bem do seu lado. {R} disse “já estou saindo!” no telefone e não ouviu. Ela tem dentes, uma argola e um patinho pendurado. Agora ela é sua.',
    'Lá na ponta do sapato, onde é escuro. {R} procurou na geladeira, no cesto de roupa e dentro do casaco que estava vestindo. Do seu pé, ninguém desconfiou.',
    'Você cavou com a mão e cobriu com terra, como se faz com o que é importante. {R} passou por ali cinco vezes. Numa delas, até regou.',
    '{R} beijou a chave, beijou você e saiu correndo. Voltou em seguida: ainda estava de pantufa.']);
K('in_sombra', SR,
  [{ dx: 'O baile do varal', i: '👕' }, 'Baile no quintal', 'Tem gente dançando no chão do quintal. Você olhou pra cima, e era só a roupa no varal. No chão, continuam dançando.',
    ['Entrar na dança', 'Você dançou com uma calça, duas camisas e um lençol de casal. Eles não cansam. Você dormiu às seis.'],
    ['Sentar em cima de uma camisa', 'Ela passou por cima de você e continuou dançando. Você ficou ali, vestindo uma manga de cada vez.'],
    ['Apresentar a sua sombra', 'A sua era a menor da festa. Deu a mão pra uma meia e não soltou mais.']],
  [{ dx: 'O bicho na parede', i: '🐇', q: G => !ry(G) && resp(G).length > 0 }, 'Um bicho na parede', 'Acenderam o abajur, e apareceu um bicho de orelha comprida na parede. Ele só mexe quando {r} mexe as mãos. Deve ser coincidência.',
    ['Correr atrás dele', 'Ele foi pra porta, pro teto e pra sua barriga. Na barriga, você ganhou.'],
    ['Morder a orelha dele', 'Tinha gosto de parede. O bicho riu com a voz {de r}.'],
    ['Mostrar a sua mão pra ele', 'Saiu um bicho sem orelha, sem rabo e com cinco patas. Os dois se cheiraram na parede e dormiram na mesma luz.']]);
K('in_nao', SR,
  [{ dx: 'A fase do “meu”', i: '🫳' }, '“Meu”', 'Saiu hoje, no café. Você apontou pra banana e disse: “meu”. Ninguém contestou. Você olhou em volta. A casa é grande.',
    ['Dizer pra tudo', 'Meu copo. Meu chão. Meu chuva. Chegou a conta de luz, e {r} perguntou se essa não era sua também.'],
    ['Guardar pra quando precisar', 'Precisou no parquinho. Você disse “meu”, o outro menino disse “meu”, e o balanço ficou balançando sozinho entre vocês.'],
    ['Agarrar a perna {de r} e dizer', '{R} perdeu o ônibus. Chegou atrasad{r:o|a} no trabalho, com a barra da calça babada, e contou pra todo mundo.']],
  [{ dx: 'Quem manda na casa', i: '👑' }, 'Quem manda aqui', '“Quem é que manda nesta casa?”, perguntou {r}, de brincadeira, com o seu pijama na mão. Você pensou a sério.',
    ['“Eu.”', '{R} riu. Depois olhou em volta: nove da noite, a TV no seu desenho e o jantar no chão. Parou de rir.'],
    ['Apontar pra geladeira', 'Faz sentido. Todo mundo para na frente dela, abre, olha um tempo e vai embora sem discutir.'],
    ['“Não.”', 'Não respondia à pergunta, mas era a sua palavra mais nova. O pijama voltou pra gaveta e só saiu às dez.']]);
K('in_porta', SR,
  ['Três minutos', '“Três minutos”, disse {r}, e fechou a porta do banheiro com o celular na mão. Você não sabe o que é minuto, mas sabe o que é porta fechada.',
    ['Contar as novidades pela fechadura', 'A novidade era uma formiga. Do outro lado, {r} pediu detalhes. Você deu. Foram quinze minutos de formiga.'],
    ['Sentar encostad{o} na porta', 'Quando abriram, você caiu pra dentro, sentad{o}, sem desfazer a posição. “Já?”, você perguntou.'],
    ['Chamar até abrirem', 'Abriram. Era pra mostrar o joelho. O joelho estava bem.']]);
K('in_ralo', SR,
  ['O buraco que come água', 'No fundo da banheira tem um buraco que come água. Já comeu a espuma. Pelo barulho, ainda está com fome. Ele é redondo. Você também tem partes redondas.',
    'Você saiu de costas, sem tirar o olho dele. Te enxugaram no corredor. No banheiro, ele arrotou.',
    'Ficou preso só o dedão. A água parou. Você segurou uma banheira inteira com um pé e pediu que chamassem mais gente pra ver.',
    'O pato não passou. Voltou com cara de quem viu coisas. Desde então, prefere ficar na beirada.']);
K('in_reuniao', SR,
  [{ dx: 'O telefone do trabalho', i: '📞' }, 'A voz do trabalho', '{R} está no telefone, de pé, andando em círculo e dizendo “perfeitamente” e “com certeza”. A voz é outra. Deve ter mais alguém dentro {dele r}.',
    ['Cantar junto', 'Do outro lado, alguém perguntou quem era o novo diretor. {R} te passou o telefone. Você aprovou tudo.'],
    ['Esconder a caneta', '“Vou anotar”, disse {ele r}, e procurou no bolso, na mesa e atrás da orelha. Anotou no pão, com geleia.'],
    ['Chorar bem na hora do “com certeza”', '“Com certeza”, disse {r}, “é a TV do vizinho.” Você chorou mais alto, pra não deixar dúvida.']]);
K('k_panelas', R,
  ['A gaveta de baixo', 'A gaveta de baixo não tem trava. Lá moram as tampas, o escorredor e uma forma de pudim que ninguém usa desde que você nasceu. São todos de ferro. Todos falam.',
    { b: 'Foram quarenta minutos, com duas tampas e muita opinião. No fim, alguém da rua gritou “toca outra!”. Você tocou a mesma.', n: 'Você tocou até amassar a forma de pudim. Agora ela tem som de sino, e o assunto do pudim está encerrado.' },
    ['Usar o escorredor de chapéu', 'Serviu certinho. Por cada furo saía um fio de cabelo e entrava um pouco de luz. Você não deixou tirarem nem pro banho.'],
    'Levou onze minutos. No vídeo, uma mão abria uma caixa, que tinha dentro outra caixa. Você assistiu até a mão cansar.'],
  ['Meio-dia na cozinha', 'O almoço está atrasado. Enquanto não sai, você tirou do armário tudo que cabe na sua boca e algumas coisas em que cabe você.',
    { b: 'Você batia na tampa, e {r} respondia no copo. Fizeram a música inteira sem combinar. O arroz queimou no refrão.', n: 'A colher quebrou no começo do solo. Você terminou com a testa. O almoço saiu tarde, e todo mundo comeu falando alto.' },
    'Lá dentro é escuro e tem eco. Você disse “oi”. Responderam “oi”, com a sua voz. Ficaram a tarde toda nisso.',
    'Te deram o celular. Você ligou, sem querer, pra alguém do trabalho {de r} e respirou no telefone por quatro minutos.']);
K('k_chupeta', R,
  ['Reunião no tapete', 'Três adultos sentaram no tapete, na sua altura, e começaram a falar com voz de dentista. O assunto é a chupeta. Você está com ela na boca, então não pode responder.',
    'Você deixou na janela, de noite. De manhã tinha um brinquedo no lugar. Você ainda foi ver se a fada aceitava o penico.',
    { b: 'Tinha uma no bico da bota, uma dentro do urso e uma terceira que só o urso sabia. Duraram oito meses.', m: 'Acharam a primeira. Depois te viram olhando pro lugar da segunda.' },
    'Na primeira noite, choraram todos. Na segunda, só você. Na terceira, você esqueceu o motivo no meio e dormiu com a mão na boca.'],
  [{ dx: 'A chupeta no bueiro' }, 'A última', 'A chupeta caiu no bueiro. Foi sem querer, mas {r} está com uma cara de alívio que você não vai esquecer. Dizem que em casa não tem outra.',
    ['Mandar tchau pra ela', 'Você deu tchau pro bueiro todo dia, por uma semana. No domingo tinha um brinquedo em cima da tampa. {R} olhou pro outro lado.'],
    ['Procurar outra pela casa', { b: 'Tinha uma atrás da almofada, com poeira e gosto de sofá. Você guardou o segredo até o ano seguinte.', m: '{R} tinha passado na sua frente. Atrás da almofada só restava uma moeda, que você também pôs na boca e também te tiraram.' }],
    'Foram três noites. Na última, à uma da manhã, {r} foi até o bueiro de lanterna e pijama. Voltou e disse que ela já estava no mar.']);
K('k_parede', G => { const r = !ry(G) && um(resp(G)); return r ? { r } : null; },
  ['A folha maior', 'Na canetinha está escrito “permanente”. Você não sabe ler. A parede da sala é a maior folha que você já viu, e está em branco.',
    { b: '{R} veio com o pano, parou no meio da sala e foi buscar o celular. Depois, o pano. A foto está na geladeira. A parede, branca de novo.', n: 'Tinha sol, casa, {r} e um bicho de sete pernas. Passaram duas mãos de tinta. Em dia de chuva, o bicho volta.' },
    { n: ((G, c) => `${dono(c)} levou a bronca e ficou te olhando de longe. Você ofereceu metade do seu biscoito, sem explicar por quê.`), m: '{R} mediu a altura do desenho com a mão. Dava bem no seu nariz.' },
    ['Assinar com a mão', 'Você molhou a palma na tinta e carimbou: cinco dedos, do seu tamanho. A investigação durou pouco.']],
  ['Pego no sofá', 'Acharam você de pé no sofá, com a canetinha na mão e a ponta da língua de fora. Na parede, por enquanto, só tem um círculo.',
    { b: 'O círculo virou um rosto. {R} achou tão parecido com {ele r} que só pintou por cima na semana seguinte.', n: 'Você fez a família toda, do maior pro menor. O maior era você. Custou uma lata de tinta e uma palestra.' },
    { n: ((G, c) => `Você passou o resto do dia sendo muito gentil com ${dono(c)}. Isso devia ter chamado a atenção de alguém.`), m: ((G, c) => `Você disse que foi ${dono(c)}. Com a mão azul.`) },
    'Era uma letra só, virada pro lado errado. Você não sabia outra. Bastou.']);

// ======================================================================
// 3 A 5 ANOS
// ======================================================================
K('in_ami', T,
  ['“Eu estava te esperando”', 'Você voltou à cozinha pra buscar o boneco, e tinha alguém sentado na cadeira vazia, balançando os pés. “Eu estava te esperando”, disse. Os pés de lá também não alcançam o chão.',
    null, null, 'Você piscou, e a cadeira ficou só cadeira. No almoço, sem saber por quê, você pediu pra ninguém sentar ali.'],
  ['Sobrou um prato', 'Puseram a mesa, contaram as pessoas e sobrou um prato. “Contei errado”, disse {r}. Você olhou pra cadeira do canto. Contou certo.',
    null, null, 'Você olhou até os olhos arderem. Era uma cadeira, com uma almofada torta. Quem entortou a almofada é outra conversa.']);
K('in_esc', T,
  ['Endereço próprio', 'Você procura um lugar onde não te achem nem pra tomar banho, nem pra dar beijo em visita. Precisa ser escuro, pequeno e perto da cozinha.',
    'Lá embaixo dá pra ouvir a conversa dos grandes. Falaram de dinheiro, de uma prima e de você. De você, falaram bem.',
    'Os casacos abriram espaço e não fizeram perguntas. Um deles tinha um bombom no bolso, do inverno passado. Ainda servia.',
    'Passaram duas vezes por você. Na segunda, alguém disse bem alto “sumiu mesmo!” e deixou uma bolacha no chão, do lado dos seus pés.'],
  ['De mudança', 'Você decidiu morar em outro lugar. Já fez a mala: uma lanterna, um cachorro de pano e uma banana. Só não pode ser longe, porque às sete tem janta.',
    'Você se mudou às quatro. Às sete, serviram a janta bem em cima da sua casa. O vizinho de cima faz barulho, mas cai comida.',
    'Bairro escuro, vizinhança de lã. Você acendeu a lanterna e leu a etiqueta de um casaco do começo ao fim. Você ainda não sabe ler.',
    'Tem janela, sol de manhã e vista pra rua. É o melhor imóvel da casa, e ninguém tinha percebido.']);
K('in_roupeiro', T,
  ['Um palmo', 'A porta do guarda-roupa abriu sozinha, um palmo. Rangeu baixinho, como quem pede licença. A casa toda já dorme, menos você e a porta.',
    'Você foi primeiro com o pé de que gosta menos. Fechou, voltou e conferiu: os dois vieram.',
    '“À meia-noite você fecha”, você disse. Ela rangeu. De manhã, estava fechada. Palavra é palavra.',
    '{im} mandou dar boa-noite. Você deu. Lá dentro, um cabide balançou. Depois disso, ficou muito difícil ter medo.'],
  ['Quatro senhores', 'De dia, são três casacos e uma mochila. De noite, com a porta entreaberta, são quatro senhores conversando em pé. Pararam de falar quando você olhou.',
    'Você fechou a porta sem bater, pra não ofender. Eles continuaram lá dentro, mais baixo.',
    '“Podem conversar, mas só de coisa boa”, você avisou. Dormiu antes de saber o assunto.',
    '{im} mandou você perguntar as horas. Ninguém soube dizer. Gente perigosa sempre sabe as horas.']);
K('in_mentira', T,
  ['Cinco pedaços', 'Crás. A casa ficou em silêncio. O vaso da sala virou um quebra-cabeça, e a sua bola saiu rolando devagar, até parar no pé {de r}. “Quem fez isso?”',
    '{R} lambeu um dedo, levantou no ar e esperou. “Que vento forte”, disse. Não mexia uma folha. {arte}',
    '“{i.} saiu às sete da manhã”, lembrou {r}. Você respondeu que então devia ter sido antes das sete.',
    '{R} quis ouvir os dois lados. {im} não apareceu pra depor. Ficou feio pra {ele im}.',
    '{R} abriu a boca, fechou, sentou no chão e perguntou se você tinha se machucado. A bronca ficou pra amanhã. Amanhã, ninguém lembrou.']);
K('in_bicho', T,
  ['De barriga pra cima', 'O besouro do muro está deitado de costas desde ontem. Você levou água numa tampinha. Levou grama. {R} sentou no chão, do seu lado, e disse que ele morreu.',
    'Foram quatro pessoas e um vizinho que ia passando. Você falou por todos: “Ele era preto e andava.” O vizinho tirou o boné.',
    '{R} arrancou um matinho antes de responder. “Uns acham uma coisa, outros acham outra. Eu acho que ele gostava deste muro.”',
    'Você escolheu a folha menos mordida. No dia seguinte tinha outro besouro em cima dela, vivo, almoçando. Você não contou pra ele de quem era.']);
K('in_rouba', T,
  ['Roupa de frio', 'Quinta derrota seguida no baralho. {V} dá as cartas bem devagar, de manga comprida. Faz trinta e cinco graus. Caiu um rei no tapete, do lado do seu pé.',
    '“Eu?”, disse {v}, e abriu os braços, ofendid{v:o|a}. Da outra manga caiu a rainha.',
    'Você empurrou o rei de volta com o pé, por baixo da mesa, sem olhar. {V} agradeceu com a sobrancelha. Na rodada seguinte, os reis vieram todos pra você.',
    '“Primeira lição: roupa de frio”, disse {v}, e te vestiu num casaco que ia até o chão. No domingo, ganharam da família inteira.']);
K('in_perdido', T,
  ['A mão errada', 'No mercado, você soltou a mão {de r} por um segundo, pra ver os peixes no gelo. Quando pegou de volta, a mão tinha anel e pelos, e a outra segurava um repolho. O dono dela também levou um susto.',
    'O homem do repolho ficou parado também. Olharam os peixes, lado a lado, sem assunto. {R} chegou correndo e agradeceu muito. “{Ele|Ela} é que me fez companhia”, disse ele.',
    'A moça do caixa perguntou como era {r}. “Grande”, você disse. Ela anunciou exatamente isso no alto-falante. Vieram quatro.',
    'As mães olharam. Dois pais também. Uma moça sem filhos olhou sem saber por quê, e foi ela que te deu a mão até {r} sair do corredor dos iogurtes.']);
K('in_tesoura', T,
  ['Um fio só', 'Tem um fio do seu cabelo fora do lugar. Um. A tesoura sem ponta está na mesa, {r} está no telefone, e ontem você recortou um círculo quase redondo.',
    'O fio saiu. Os amigos dele foram atrás. Você varreu tudo pra baixo do tapete, onde acharam na mesma hora, porque o tapete ficou peludo.',
    'A boneca saiu com um corte moderno. Três adultos elogiaram sem saber que tinha sido acidente. Você entendeu alguma coisa sobre a moda.',
    '{im} disse “fica parad{o}” e “confia em mim”. É o que todo cabeleireiro diz antes. No dia seguinte tinha foto na escolinha.']);
K('in_beijo', T,
  ['Cadê o meu beijo?', 'Abriram a porta e gritaram o seu nome com muitos is. Vem vindo uma tia de perfume, pulseira e braços abertos. “Cadê o meu beijo?” Você olhou nos bolsos. Não está com você.',
    'Ela apertou, sacudiu duas vezes e disse “prazer”. Você respondeu “igualmente”, que tinha ouvido na TV.',
    'Você deu um só, bem rápido, como quem tira esparadrapo. Ela ficou um tempo com a mão na bochecha.',
    'Os adultos explicaram a estátua: é sono, é dente, é a fase. Quando a tia foi embora, a estátua deu tchau da janela.']);
K('in_nariz', T,
  [{ dx: 'O botão no nariz', i: '🔵' }, 'Um botão a menos', 'Tinha um botão azul em cima da mesa e um nariz seu sem uso. Foi rápido. Agora você está respirando só pelo outro.',
    '{R} apagou a luz, acendeu a lanterna e disse “achei”, com a voz de quem preferia ter achado no chão.',
    'Espirraram você, {r} e a visita. Na sétima rodada, o botão saiu e acertou o relógio da cozinha, que voltou a andar.',
    ['Não comentar com ninguém', 'Você passou três dias falando como quem mora num balde. O médico tirou o botão com uma pinça e perguntou de que camisa era. {R} olhou pra própria camisa.']]);
K('in_porque', T,
  ['Dois joelhos', 'Por que a água é molhada? Por que o tio ronca? Por que a gente tem dois joelhos? Às cinco da tarde, {r} olhou pro teto e anunciou que {q}.',
    'Era só o que faltava pra entender o resto. À noite, você explicou tudo pra uma visita, com desenho.',
    '{R} disse que ia ver e foi. Voltou vinte minutos depois, com um copo d’água e a mesma cara. “Por que demorou?”, você perguntou.',
    'Você fez a mesma pergunta pra outro adulto. Veio uma resposta diferente, com a mesma segurança. Eles não combinam antes.']);
K('in_lua', T,
  ['Ela veio junto', 'Estrada escura, todo mundo calado, você com a testa no vidro. A lua vem por cima dos morros. Já deixou pra trás três carros e um caminhão. Só quer saber do de vocês.',
    'Ela esperou vocês guardarem o carro. Depois ficou lá fora, na altura do muro, até apagarem a sua luz.',
    '{R} buzinou duas vezes pra ela e pisou. Na curva, ela apareceu do outro lado. “Cortou caminho”, você avisou.',
    'Pararam num mirante. Ficou todo mundo fora do carro, de braço cruzado, olhando pra cima. Ninguém disse que já era tarde.'],
  ['Trocou de janela', 'Você dormiu no carro com a lua na janela da esquerda e acordou com ela na da direita. No banco da frente, ninguém viu ela passar.',
    'Você deu tchau pela janela nova. Ela continuou ali, na altura do seu ombro, sem pressa nenhuma.',
    '“Não adianta”, disse {r}. “Ela conhece a estrada.” Você passou a olhar pra ela com outros olhos.',
    '{R} disse que precisava mesmo abastecer. Você desceu de pijama e mostrou o posto pra ela: a bomba, o cachorro, a máquina de café.']);
K('in_trovao', T,
  ['Arrastaram um piano', 'Arrastaram um piano pelo céu e depois jogaram. A janela tremeu. O cachorro da rua pediu demissão. A sua coberta, de repente, ficou pequena.',
    'Você foi ver se {r} estava com medo. “Estou”, disse {ele r}, e abriu espaço. Você ficou, pra ajudar.',
    'Quatro segundos. Depois, sete. Depois, onze. Você fez a conta e virou pro lado, como quem já resolveu.',
    'Você tapou as orelhas dela com as duas mãos. O resto do temporal, quem ouviu foi você, pela dupla.'],
  ['O quarto acendeu', 'Clarão. Por um segundo dá pra ver o quarto inteiro, branco: a cadeira, a mochila, o seu pé. Aí vem o barulho, e o quarto some de novo.',
    'Você atravessou a casa entre um clarão e outro, como quem pula poça. A porta {de r} já estava aberta. “Demorou”, disseram lá de dentro.',
    'Você contou em voz alta. No quarto ao lado, começaram a contar junto. No nove, já era a casa toda.',
    'Você pôs a pelúcia dentro do pijama e foi explicando o que era cada barulho. Inventou metade. Ela dormiu na outra metade.']);
K('in_capa', T,
  ['Toalha com pregador', 'A capa é uma toalha presa com pregador. A máscara é de ontem. {R} tem hora no dentista, nove minutos de atraso e uma pergunta: “Você vai assim?”',
    'Na sala de espera, uma menina chorava. Você abriu a toalha pra ela ver. Ela parou pra perguntar se você voava. “Às vezes”, você disse.',
    'De longe, uma criança agasalhada. Quando ventava, aparecia a ponta da toalha. Um motorista de ônibus viu e não contou pra ninguém.',
    'Você tirou a capa e dobrou. No caminho, um gato em cima de um telhado ficou te olhando, esperando alguma coisa.']);
K('in_formiga', T,
  ['Mudança grande', 'Elas saem de uma rachadura no muro, uma atrás da outra, levando folha, asa e um pedaço de salgadinho. Ninguém conversa. Você se abaixou pra ver, e o almoço esfriou.',
    'A fila dava a volta no quintal e entrava no mesmo buraco de onde saía. Você já viu gente grande fazer isso de carro.',
    'Você pôs uma folha na cabeça, pra não parecer turista. Andou um metro em vinte minutos. Foi o melhor emprego que você já teve.',
    'Elas pararam, cheiraram e fizeram uma reunião em volta. O arroz entrou pela rachadura às três da tarde, em pé, como um sofá.'],
  [{ dx: 'Uma formiga sozinha' }, 'Uma só', 'Tem uma formiga sozinha no azulejo do banheiro. Ela vai até a quina, para e volta. Está muito longe de casa pra quem tem pernas daquele tamanho.',
    ['Ir atrás dela', 'Foram a pia, o cano, o rodapé e meia parede. No fim tinha um buraquinho. Ela olhou pra trás antes de entrar. Você jura.'],
    ['Dar carona até o quintal', 'Você foi de mão aberta, devagar, como quem carrega sopa. Ela desceu sem agradecer. Estava atrasada.'],
    ['Deixar um grão de açúcar', 'Ela cheirou, largou e foi embora. Cinco minutos depois, voltou com a família.']]);
K('in_jaja', T,
  ['Só um minutinho', '“Só um minutinho”, disse {r}, que encontrou uma pessoa conhecida na calçada. Você está de mão dada, na altura da conversa das pernas. Já decorou os dois sapatos da pessoa.',
    'Catorze, catorze de novo e depois um número seu, que vem depois do catorze. Quando ele acabou, a conversa estava no casamento de alguém.',
    '{R} respondia “já” sem parar a frase. A outra pessoa começou a responder também. Você ficou conversando com dois “já”.',
    ['Deitar na calçada', 'Você deitou com as mãos na barriga. A pessoa perguntou se estava tudo bem. “{Ele|Ela} está esperando”, disse {r}. A conversa acabou em seguida.']]);
K('sc_creche_brinquedo', SR,
  ['Um só', 'Veio um bilhete: amanhã cada criança leva um brinquedo. Um só. Você pôs todos em fila no tapete, em ordem de importância, e eles estão olhando.',
    { b: 'Você levou o de sempre. Passou de mão em mão e voltou cheirando a vinte crianças. Dormiu no seu travesseiro, contando tudo.', m: 'Voltou sem um olho, e ninguém viu quem foi. Em casa costuraram um botão no lugar. Agora ele olha pra você meio desconfiado.' },
    'De manhã, foi volante. À tarde, escudo. Em casa, o almoço atrasou duas horas, e até segunda ninguém te ligou ao caso.',
    { b: 'Você chegou de mãos vazias e foi experimentando os dos outros. Saiu de lá com dois convites e nenhuma responsabilidade.', n: 'Cada um agarrou o seu. Você ficou com a fechadura da porta. Abre, fecha. No fim, dois colegas trocaram os carrinhos por uma vez na fechadura.' }],
  ['O dinossauro não perdoou', 'Amanhã é dia do brinquedo na escolinha. O urso já foi na semana passada, e o dinossauro ficou sabendo.',
    { b: 'Foi o dinossauro, com a cabeça pra fora da mochila. Ele mordeu a turma toda e foi convidado a voltar.', m: 'Foi o dinossauro. Voltou com três patas. Em casa disseram que dinossauro é assim mesmo, que perde coisa com o tempo.' },
    'Você explicou que era um escudo de rei e ganhou o lugar da ponta na fila. Em casa abriram todos os armários, duas vezes.',
    ['Um invisível', { b: 'Três pediram pra brincar com o seu brinquedo invisível. Um deles quebrou.', n: 'Ninguém acreditou no invisível. Você virou a caixa dos brinquedos e sentou dentro. Fizeram fila.' }]]);
K('k_monstro_cama', R,
  ['Um palmo de escuro', 'O travesseiro caiu. Você ia pegar e pensou melhor. Do chão até o colchão tem um palmo de escuro, e nele cabe muita coisa.',
    ['Chamar {r}', '{R} se ajoelhou, olhou embaixo da cama e disse “ninguém”. Depois ficou até você dormir. Se não tinha ninguém, ficou por quê?'],
    { b: 'Você iluminou o travesseiro, um lápis e o dinossauro sumido desde as férias. O reencontro foi emocionante.', n: 'A luz bateu em dois olhos. Era um boneco de pilha. Com o seu grito, ele ligou e começou a cantar. Aí gritou a casa toda.' },
    'Você deixou meio biscoito na beirada. De manhã só tinha farelo. Ou era ele, ou era um rato. Você preferiu que fosse ele.'],
  ['Fez “crec”', 'Embaixo da cama, alguma coisa fez “crec”. Você parou de respirar, pra ouvir melhor. Ela também.',
    ['Ir pra cama {de r}', 'Você chegou de coberta nas costas. {R} abriu espaço sem abrir os olhos. De manhã, {ele r} dormia no tapete.'],
    { b: 'Era a tábua do estrado. Você apertou com o dedo: crec. De novo: crec. Agora quem assusta é você.', n: 'Você contou até três, apontou a lanterna, e a pilha acabou. O grito acordou até quem já estava acordado.' },
    '“Eu não olho aí embaixo, e você não olha aqui em cima.” Vocês apertaram as mãos. A dele era fria e cheirava a meia.']);
K('sc_creche_mascote', R,
  ['Hóspede de fim de semana', '{n}, o hamster da turma, vai passar o fim de semana na sua casa. Veio com gaiola, ração, caderninho e uma folha de recomendações. Você já dormiu fora com menos.',
    { b: '{n} corre de noite, então você cantou pra ele até as onze. Na segunda, ele foi entregue gordo, penteado e com sono.', n: '{n} sumiu no sábado. A família inteira andou de meia, na ponta do pé, com uma cenoura na mão. Ele estava na pantufa {de r}, dormindo como quem paga aluguel.' },
    'No caderninho, {n} tirou carteira, brigou no trânsito e voltou arrependido. A tia leu pra turma, duas vezes. {n} ouviu da gaiola e não desmentiu.',
    'Ele foi pra casa de um colega e voltou de laço no pescoço. Você passou a segunda-feira olhando pro laço.'],
  ['Gaiola no colo', 'Sexta-feira, quatro da tarde. A tia pôs a gaiola de {n} no seu colo como quem entrega um recém-nascido. Você não se mexeu até chegar em casa.',
    { b: 'Não aconteceu nada. Você ditou o relatório: “Comeu. Correu. Me olhou.” A tia disse que foi o melhor caderninho do ano.', n: '{n} abriu a gaiola por dentro. Depois de duas horas de lanterna embaixo dos móveis, acharam {n}, onze tampinhas e um controle remoto.' },
    'Você ditou, e {r} escreveu: no domingo, {n} foi à Lua e achou igual. “Igual a quê?”, perguntou {r}. “À gaiola”, você disse.',
    'Você disse que ainda não estava {pronto|pronta}. A tia respondeu que ninguém está. O hamster foi com outra criança.']);
// ======================================================================
// 4 ANOS (e datas que começam cedo)
// ======================================================================
K('in_caixa', T,
  ['Esqueceram a melhor parte', 'A geladeira nova chegou. Gela, acende a luzinha, e está todo mundo abrindo e fechando a porta. Num canto, de pé, esquecida, ficou a caixa. Cabe você, uma lanterna e um plano.',
    'A contagem foi até dez, porque pra trás você ainda não sabe. Subiu do mesmo jeito. {R} acenou da pia, de pano de prato na mão, e foi ficando pequen{r:o|a}.',
    'Você desenhou a janela, a TV e uma conta de luz. {R} leu a conta e achou caro. Você explicou que a casa é grande.',
    'Abriu às oito, com uma lata de milho e três meias. Às nove, {r} veio buscar o milho e pagou. Às dez, veio buscar as meias e reclamou do preço.'],
  ['Essa fica', 'A caixa da geladeira nova ia pro lixo. Você abraçou a caixa. O braço não deu nem metade da volta, mas o entregador entendeu e largou o lado dele.',
    'Faltava o painel. Você colou doze tampinhas e apertou todas. Alguma deve ter funcionado, porque você voltou, e o almoço já tinha passado.',
    'Tem regra: sapato do lado de fora e voz baixa. {R} bateu no papelão com dois dedos. Você demorou um pouco a atender, pra não parecer que estava à toa.',
    'O forte da casa é o fiado. Até a noite, {r} já devia quatro bananas e um controle remoto. Ficou anotado com giz de cera, sem data.']);
K('in_mostra', T,
  ['Pedido da plateia', 'Depois do bolo, {r} bateu palma e avisou as visitas que você sabe a tabuada do dois, o hino e uma dança. Era pra ser segredo. Principalmente a dança.',
    ['Fazer a dança', 'Você fez a dança inteira, com a parte do chão. No fim, uma visita estava de pé, e {r} disse que não sabia de quem você puxou. {orgulho}'],
    ['Cobrar a entrada', 'Um biscoito por pessoa, sem meia-entrada. Rendeu onze biscoitos. A bilheteria não dividiu.'],
    '{R} levantou, ajeitou a roupa e fez um passo antigo, com as duas mãos. As visitas esqueceram de você. Você, não: ficou olhando de boca aberta.']);
K('hol_criancas_pedido', R,
  ['A música da propaganda', 'O Robô Bobotron Turbo X anda, fala e acende o peito. Pelo menos na propaganda. Você já sabe a música de cor. {R} também, contra a vontade.',
    { b: 'Ele anda. Diz “olá, comandante” de três em três segundos. Na terceira noite, alguém tirou a pilha, e ninguém confessou.', n: 'Veio um robô com outro nome, outra cor e uma perna maior que a outra. Ele anda em círculo. Você explicou que ele está patrulhando.' },
    { b: 'Vocês foram a tudo que a sua altura deixava. Num deles faltava um dedo, e {r} armou o seu cabelo com água.', n: 'Algodão-doce, barco viking e algodão-doce de novo, agora no sentido contrário. A fileira da frente foi muito compreensiva.' },
    { b: 'Era uma caixa com furinhos, e a caixa espirrou. Saiu de lá um vira-lata caramelo, com o laço na boca. Você deu o nome de “Presente”.', n: '“Vamos ver”, disse {r}. Você mostrou a coleira, que já estava pronta, feita de barbante. “Vamos ver”, disse {ele r} de novo, mais baixo.' }],
  ['Um item só', 'Você fez a lista do Dia das Crianças. Tem um item, sublinhado nove vezes: Robô Bobotron Turbo X. Embaixo, em letra menor, vêm o plano B e o plano C.',
    { b: 'A caixa era do seu tamanho. O robô, lá dentro, era do tamanho do seu pé. Vocês dois moraram na caixa por um mês.', n: '“Robô Boboton”, dizia a caixa, sem o R e com um ponto de interrogação no lugar do X. O braço dele caiu no primeiro abraço. Foi um abraço forte.' },
    { b: 'No alto da roda-gigante, {r} perguntou se você estava com medo. Você disse que não e segurou a mão {dele r}, pro caso de {ele r} estar.', n: 'Você quis ir três vezes no barco. Na terceira, devolveu o cachorro-quente. O moço do brinquedo já estava com o balde na mão.' },
    { b: 'Tinha um laço vermelho no portão e, na outra ponta do laço, um cachorro. Você gritou “Presente!”, e ele veio. Ficou sendo o nome.', n: 'Te deram um peixe de plástico e a frase “vamos começar por esse”. Você passeou com ele na coleira por uma semana.' }]);
K('hol_natal_auto_escola', SR,
  ['Ninguém quer ser o burro', 'Três meninas querem ser o anjo. Ninguém quer ser o burro. A professora do auto de Natal está com uma caixa de barbas, uma de asas e os olhos em você.',
    { b: 'O seu papel era ficar em pé e brilhar. Você brilhou até depois do fim, quando já estavam varrendo o palco.', n: 'O pisca-pisca da fantasia estava no modo “festa”. Belém inteira dançou sem querer.' },
    'O seu presente era mirra, representada por orégano. No ensaio geral alguém teve fome. Na estreia, você entregou o pote vazio, com muito respeito.',
    'O algodão da fantasia coçava. Ovelha também se coça, você pensou. Um pai da plateia disse que foi a atuação mais realista da noite.',
    { b: 'Você segurou o boneco pela cabeça, como te ensinaram. Na plateia, alguém fungou alto. Era a professora.', n: 'O boneco da manjedoura era daqueles que falam. No meio do silêncio, ele disse: “Vamos brincar?” Você fez “shh” e seguiu a cena.' }],
  ['A ovelha pegou catapora', 'Faltam dois dias pro auto de Natal, e a ovelha titular pegou catapora. Mexeram em todos os papéis. Chegou a sua vez de escolher, e estão todos com pressa.',
    { b: 'Te puseram no alto de uma escada, atrás de um pano azul, com uma estrela de papel-alumínio na testa. De lá dava pra ver a careca de todos os pais.', n: 'A estrela caiu da sua testa no meio da cena e foi parar no burro. Os três reis, que são obedientes, seguiram o burro.' },
    'Você trouxe ouro num pote de margarina. O bebê não disse obrigado. Você esperou um pouco e agradeceu por ele.',
    'A sua fala era “mé”. Você estudou em casa, com entonação. Saiu tão boa que pediram bis, e o pastor teve que esperar.',
    { b: 'Faltou luz na hora mais bonita. Você continuou no escuro, sem errar uma fala, e a plateia iluminou a manjedoura com os celulares.', n: 'O burro eram dois meninos. Brigaram no meio da viagem, e o burro se separou. Você seguiu pra Belém com a parte da frente.' }]);
K('hol_natal_carta', SR,
  ['Prezado Papai Noel', 'Você ditou, apagaram, você ditou de novo. A folha já está fina de tanta borracha. A parte da saudação ficou ótima. Falta o pedido.',
    { b: 'O brinquedo estava lá. No fundo da caixa, esqueceram a nota da loja da esquina. O Papai Noel compra no bairro, pra ajudar o comércio.', n: 'Veio um que é igualzinho, se olhar de longe e com sono. Você olhou de longe o dia inteiro.' },
    { b: 'Era azul e tinha buzina. Deixaram a bicicleta dormir no seu quarto, só na primeira noite. Você dormiu de capacete.', n: 'Veio a buzina. “O resto está a caminho”, disseram. Você buzinou até o Ano-Novo.' },
    { b: 'No dia 25 ninguém olhou pro relógio. O telefone do trabalho passou o dia na gaveta das meias. Vocês jogaram até inventar regra nova.' },
    { b: 'Veio uma caixa com o seu nome, numa letra que você não conhece. Mochila, caderno, tênis e um bilhete: “Estuda, viu?” O tênis é um número maior. Quem escolheu pensou no ano que vem.' }],
  ['Envelope usado', 'Acabou o envelope, então a carta do Papai Noel vai no da conta de luz, com o endereço riscado. Ele deve entender. Deve receber a mesma conta.',
    { b: 'O brinquedo veio no papel da loja, sem o preço, mas com a cola do preço. Você brincou até a meia-noite do dia 25 e dormiu em cima dele.', n: 'Veio o “Robô Transformadô”. Ele se transforma em doze peças e, com paciência, em robô de novo.' },
    { b: 'Estava no corredor, com um laço no guidão e uma marca de dedo na campainha. Alguém testou antes.', n: 'Você ganhou um par de rodinhas. “É pra ir se acostumando”, disseram.' },
    { b: 'Ninguém disse que leu a carta. Mas o despertador do dia 25 não tocou, o café durou até o meio-dia e teve guerra de almofada com juiz.' },
    { b: 'Alguém que você nunca vai ver escolheu a sua carta no meio de um monte. Chegaram um tênis, uma mochila e um estojo com o lápis já apontado. Foi o lápis que você mostrou pra todo mundo.' }]);
K('hol_cosme_kid', SR,
  ['Oitenta saquinhos', 'No portão da Dona Nair tem uma mesa, uma toalha e oitenta saquinhos de doce, contados. É dia de Cosme e Damião. A fila já dobrou a esquina, e tem criança passando pela terceira vez, com outro boné.',
    { b: 'Você fez doze portões e voltou com onze saquinhos. Um não resistiu à viagem.', n: 'Você perdeu o chinelo na terceira casa e não voltou pra buscar. No dia seguinte ele estava no portão, com um saquinho dentro.' },
    'No fim do dia, abriu a bolsa de valores na calçada. O coração de abóbora despencou. Você vendeu a maria-mole na hora certa.',
    { b: 'Um menino chegou com a mesa já vazia. Você abriu o seu saquinho e foi repartindo, uma bala pra cada lado. Dona Nair viu e foi buscar o que tinha guardado pra ela.' }]);
})();
