/* BoboLife — frescor, textos 2: outras situações para os popups que mais voltavam de uma vida para a outra.
   A cena original continua no páreo como mais uma cara; a memória entre vidas escolhe a que faz mais tempo que não sai.
   Sem "o", a cara usa as escolhas (e as consequências) do evento original. Com "o", traz as suas.
   CARREGAR DEPOIS de frescor.js e ANTES de js/music.js. */
'use strict';
(function () {
const B = window.B, CF = B && B.frescor;
if (!CF || !CF.caras) return;
const V = CF.v, F = V.F, N = V.nome, NN = V.Nome, C = CF.caras, fp = CF.fp;
const S = (k, d) => B.stat(k, d), P = x => B.price(x), R$ = x => B.fmt(x), L = p => B.chance(p);
const g = (m, f) => B.g(m, f), o = () => B.o(), gp = (p, m, f) => B.gp(p, m, f);
const ok = t => ({ t, c: 'good' }), ruim = t => ({ t, c: 'bad' });
const id = G => G.me.age, entre = (G, a, b) => id(G) >= a && id(G) <= b;
const pes = p => (p ? { z: p } : null);
const PETZ = ['Cachorro', 'Gato'];
const firma = () => !!(V.prof() && B.npcs('chefe').length && !(B.sys.emprego && B.sys.emprego.aut(B.G)));
const casaP = () => { const r = V.resp(); if (r) B.bond(r, 3); };
const emCasa = G => { const H = B.sys.home, T = B.sys.travel; return V.livre() && !(H && H.where && H.where(G) === 'sem') && !(T && T.abroad && T.abroad(G)); };
const predio = G => { const H = B.sys.home; return !!(H && H.predio && H.predio(G)); };

// ======================================================================
// INFÂNCIA
// ======================================================================
C('k_creche', [
  { i: '🚂', dx: 'O trenzinho da escolinha', t: 'O trenzinho parou', x: 'Primeiro dia na escolinha. Lá todo mundo anda de trenzinho, com a mão no ombro da frente. No meio do corredor, a locomotiva sentou no chão e não quer mais ser locomotiva.', o: [
    { t: 'Virar a locomotiva', fx: () => { S('hap', 3); return ok('Você passou para a frente e apitou. O trem chegou ao refeitório com dois vagões a menos, que ficaram no bebedouro.'); } },
    { t: 'Sentar também', fx: () => { S('hap', 2); return 'Você sentou. Atrás de você, onze crianças acharam que era assim mesmo. A tia sentou por último, e pareceu gostar.'; } },
    { t: 'Descarrilar para o parquinho', fx: () => { S('hap', 4); S('karma', -1); return 'Você saiu correndo e levou meio trem junto. A escolinha agora tem um portãozinho.'; } }] },
  { i: '🎒', dx: 'A mochila trocada na escolinha', t: 'Duas mochilas iguais', x: 'Primeiro dia na escolinha. Tem outra criança com a mochila igualzinha à sua, até no arranhão. As duas estão no mesmo gancho, e uma delas tem pão com goiabada.', o: [
    { t: 'Abrir a que cheira melhor', fx: () => { S('hap', 3); return L(0.5) ? ok('Era a sua. Você comeu a goiabada com a tranquilidade de quem tem razão.') : 'Era a do outro. Vocês dividiram o pão, depois a água, depois um resfriado.'; } },
    { t: 'Vestir as duas', fx: () => { S('hap', 2); return 'Você vestiu uma na frente e outra atrás e passou a manhã assim. Na foto do primeiro dia, parece uma tartaruga dos dois lados.'; } },
    { t: 'Chorar no gancho', fx: () => { S('hap', -1); casaP(); return 'Você chorou no gancho até alguém ler a etiqueta. O seu nome estava lá o tempo todo, em letra bem grande.'; } }] },
  { i: '😴', dx: 'O soninho da escolinha', t: 'A hora do soninho', x: 'Primeiro dia na escolinha. Depois do almoço, a tia apagou a luz, ligou uma música de passarinho e disse que agora todo mundo dorme. Você nunca esteve tão acordad%o.', o: [
    { t: 'Fingir que dorme', fx: () => { S('int', 1); return 'Você fechou os olhos com muita força. A tia cochichou “que anjinho”. Dez minutos depois, era verdade.'; } },
    { t: 'Perguntar “já é de manhã?”', fx: () => { S('hap', 3); return 'Você perguntou uma vez. Depois todos perguntaram. O soninho daquele dia durou quatro minutos.'; } },
    { t: 'Visitar os colchonetes dos outros', fx: () => { S('hap', 2); S('karma', 1); return ok('Você foi de colchonete em colchonete cobrindo quem estava descoberto. Na última visita, dormiu lá mesmo.'); } }] }
]);
C('if_dente_leite', [
  { i: '🔎', t: 'Cadê o dente?', x: 'O primeiro dente de leite caiu, quicou na pia e sumiu. Tem dois adultos de joelhos no banheiro com a lanterna do celular. Você acabou de abrir a mão: o dente está aí.' },
  { i: '📸', t: 'Véspera da foto', x: 'O dente da frente caiu na véspera da foto da escola. O fotógrafo vai pedir para sorrir. Você está treinando no espelho um sorriso que passa por cima do buraco.' },
  { i: '🍎', t: 'Uma maçã com dente', x: 'Você mordeu uma maçã e devolveu um dente. Ele ficou lá, espetado, reto, como uma bandeirinha. Todo mundo em casa quis ver, menos quem ia comer a outra metade.' }
]);
C('sc_creche_formatura', [
  { q: () => true, i: '😴', dx: 'A formatura da creche', t: 'Dormiu no palco', x: 'Formatura da creche. A diretora chama por ordem alfabética, e o menino antes de você dormiu em pé no meio do palco, de beca e tudo. Agora é a sua vez.', o: [
    { t: 'Passar por ele na ponta do pé', fx: () => { S('hap', 4); casaP(); return 'Você passou na ponta do pé, pegou o diploma e voltou na ponta do pé. A plateia aplaudiu baixinho.'; } },
    { t: 'Pegar o diploma dos dois', fx: () => { S('karma', 3); S('hap', 3); return ok('Você pegou o seu e o dele, e pôs o dele embaixo do braço de quem dormia. Saiu no vídeo de todas as famílias.'); } },
    { t: 'Avisar no microfone', fx: () => { S('hap', 5); return '“ELE DORMIU!” O microfone estava alto. Ele acordou, você ganhou a festa e a música começou na hora errada.'; } }] },
  { q: () => true, i: '🎤', dx: 'A frase na formatura da creche', t: 'Cinco palavras', x: () => `Formatura da creche. Escolheram você para dizer a frase da turma: “Obrigad${o()}, tias, por todo carinho”. São cinco palavras. No caminho até o palco, sobraram duas.`, o: [
    { t: 'Dizer as duas', fx: () => { S('hap', 3); casaP(); return ok('“Tias carinho.” As tias choraram mais do que com a frase inteira.'); } },
    { t: 'Contar outra coisa', fx: () => { S('hap', 5); return `Você contou que ${V.bicho() ? F(V.bicho()) + ' vomitou' : 'o seu tio ronca'}. Foi o discurso mais aplaudido da história da escola.`; } },
    { t: 'Devolver o microfone', fx: () => { S('hap', -1); casaP(); return 'Você entregou o microfone de volta, com educação, e sentou. A tia disse a frase por você, com a sua voz.'; } }] },
  { q: () => true, i: '🦖', dx: 'De dinossauro na formatura da creche', t: 'Não era à fantasia', x: 'Formatura da creche. Dezenove crianças de beca azul e você de dinossauro. Alguém em casa leu o bilhete depressa demais.', o: [
    { t: 'Rugir na hora do diploma', fx: () => { S('hap', 6); return ok('Você rugiu. A diretora entregou o diploma de longe. No ano seguinte, seis famílias perguntaram se podia ir de bicho.'); } },
    { t: 'Pôr a beca por cima', fx: () => { S('hap', 3); casaP(); return 'A beca fechou em tudo, menos no rabo. Você é a única pessoa da turma que se formou com cauda.'; } },
    { t: 'Se esconder atrás da cortina', fx: () => { S('hap', -2); casaP(); return 'Você se escondeu atrás da cortina, com o rabo para fora. Todo mundo fingiu que procurava.'; } }] },
  { q: () => true, i: '☔', dx: 'Goteira na formatura da creche', t: 'Goteira no salão', x: 'Formatura da creche, e o céu caiu. Tem uma goteira bem em cima do lugar do seu capelo de cartolina, que já está virando mingau. As famílias filmam mesmo assim.', o: [
    { t: 'Dançar embaixo da goteira', fx: () => { S('hap', 6); S('hea', -1); return 'Você dançou debaixo da goteira e a turma inteira veio atrás. A formatura acabou com vinte crianças ensopadas e um tio do som muito preocupado.'; } },
    { t: 'Usar o diploma de guarda-chuva', fx: () => { S('int', 2); return 'Funcionou por meio minuto. O seu diploma é o único da turma com um rio desenhado no meio.'; } },
    { t: 'Emprestar o capelo a quem está sem', fx: () => { S('karma', 3); return ok('Você deu o seu capelo para a menina que tinha perdido o dela. Era quase só mingau, e ela usou até o fim.'); } }] }
]);
C('sc_primeiro_dia', [
  { q: () => true, i: '🚪', dx: 'Primeiro dia, na sala do nono ano', t: 'A sala errada', x: 'Primeiro dia de aula. Você entrou, sentou e abriu o estojo. A professora começou a falar de equação. Os colegas têm bigode. Esta é a sala do nono ano.', o: [
    { t: 'Copiar a equação', fx: () => { S('int', 3); return ok('Você copiou tudo, com capricho. A professora do nono corrigiu, pôs uma estrelinha e levou você pela mão até a sala certa.'); } },
    { t: 'Levantar a mão', fx: () => { S('hap', 2); return '“Tia, que horas é o recreio?” O nono ano inteiro quis saber também.'; } },
    { t: 'Sair andando de costas', fx: () => { S('hap', 1); return 'Você saiu de costas para ninguém perceber. Todo mundo percebeu. Até o fim do ano o nono ano dava tchau para você no corredor.'; } }] },
  { q: () => pes(V.irmao(8, 15)), i: '🤐', dx: 'Primeiro dia, com gente de casa', t: '“Você não me conhece”', x: (G, c) => `No caminho do primeiro dia de aula, ${N(c.z)} avisou: “lá dentro você não me conhece”. Agora é recreio, e ${gp(c.z, 'ele', 'ela')} está bem ali, com a turma dos grandes.`, o: [
    { t: 'Cumprir o combinado', fx: (G, c) => { B.bond(c.z, 5); S('hap', -1); return `Você passou reto, com a cabeça erguida. Na saída, ${F(c.z)} carregou a sua mochila sem dizer nada.`; } },
    { t: 'Gritar o apelido de casa', fx: (G, c) => { B.bond(c.z, -5); S('hap', 5); return `Você gritou o apelido de casa, aquele. A turma dos grandes caiu no chão. ${F(c.z)} atendeu por ele até a formatura.`; } },
    { t: 'Pedir o dinheiro do lanche', fx: (G, c) => { B.bond(c.z, -1); B.money(P(5)); return `${F(c.z)} pagou na hora, em voz baixa. Foi o silêncio mais barato do ano.`; } }] },
  { q: () => pes(V.resp()), i: '😭', dx: 'O choro no portão da escola', t: 'Quem chora no portão', x: (G, c) => `Primeiro dia de aula. Tem alguém chorando agarrad${gp(c.z, 'o', 'a')} no portão, e é ${N(c.z)}. O porteiro já ofereceu água duas vezes. O sinal vai tocar.`, o: [
    { t: 'Prometer que volta', fx: (G, c) => { B.bond(c.z, 6); S('hap', 2); return ok(`“Eu volto meio-dia.” ${F(c.z)} assoou o nariz e concordou. Você entrou com o passo de quem sai para trabalhar.`); } },
    { t: 'Emprestar o seu bichinho de pelúcia', fx: (G, c) => { B.bond(c.z, 8); S('karma', 2); return ok(`${F(c.z)} passou a manhã com o bichinho dentro da bolsa. Devolveu na saída, um pouco molhado.`); } },
    { t: 'Entrar e fingir que não é com você', fx: (G, c) => { B.bond(c.z, -1); S('hap', 3); return 'Você entrou sem olhar para trás. Um colega perguntou quem era aquela pessoa. “Não sei”, você disse, e se sentiu mal até a hora do lanche.'; } }] },
  { q: () => true, i: '🏷️', dx: 'A chamada com o nome errado', t: 'Nome em tudo', x: G => `Alguém em casa escreveu o seu nome em cada lápis, na borracha, no pão e nas duas meias. Na chamada, a professora leu “${B.pick(['Vanderleia', 'Astolfo', 'Hermenegildo', 'Clodoalda'])}”. Era a sua vez.`, o: [
    { t: 'Mostrar a meia', fx: () => { S('hap', 4); return ok('Você tirou o sapato e mostrou a meia. A professora pediu desculpa à meia e corrigiu a lista.'); } },
    { t: 'Responder “presente”', fx: () => { S('hap', 2); S('int', -1); return 'Você achou mais fácil responder. O outro nome tirou ótimas notas naquele bimestre.'; } },
    { t: 'Esperar o próximo nome', fx: () => { S('hap', -1); return 'O seu nome não veio. No fim da chamada, a professora perguntou quem você era, e a sala toda se virou.'; } }] }
]);

// ======================================================================
// ESCOLA E JUVENTUDE
// ======================================================================
C('ds_capsula', [
  { i: '🕳️', t: 'O buraco no pátio', x: (G, c) => `Abriram um buraco no pátio da escola, bem embaixo da árvore, para consertar um cano. Antes de fecharem, ${c.pf || 'a professora'} correu com uma lata de tinta vazia: cada aluno põe uma coisa dentro, e só se abre daqui a 25 anos. O pedreiro deu dez minutos.` },
  { i: '🎖️', t: 'O aniversário da escola', x: (G, c) => `A escola faz aniversário, e a festa tem bolo, discurso e uma lata. ${B.cap(c.pf || 'a professora')} explicou: vai para debaixo da árvore e só sai daqui a 25 anos. Cada um da turma escolhe uma coisa para mandar.` },
  { i: '🥫', t: 'A lata da outra turma', x: (G, c) => `Cavando uma horta embaixo da árvore do pátio, a turma achou uma lata de vinte e cinco anos atrás: um pião, um bilhete, uma foto de gente rindo. ${B.cap(c.pf || 'a professora')} olhou para a lata vazia e depois para vocês. E você, o que põe nela?` }
]);
const fichaQ = [
  ['📝', 'Letra caprichada', (G, x) => 'Junto com o objeto vai uma ficha, para preencher sem borrar. Primeira linha: “O que você quer ser quando crescer?”. Tem espaço para uma palavra só.'],
  ['🖊️', 'Uma pergunta em voz alta', () => 'Para a ficha da lata, cada um tem que responder em pé, na frente da turma: o que você quer ser quando crescer? A sala já riu de duas respostas. A próxima é a sua.'],
  ['🔖', 'O verso da ficha', () => 'Vai uma ficha junto. No verso está escrito: “não vale responder o que os seus pais querem”. O que você quer ser quando crescer?']
];
const fichaA = [
  ['🤝', 'A última linha da ficha', () => 'Última linha da ficha: “Quem é o seu melhor amigo?”. Do seu lado, alguém cobriu a própria ficha com o braço.'],
  ['🫣', 'Só um nome', () => 'A ficha pede o nome do seu melhor amigo, e só cabe um. Você olhou em volta. Todo mundo olhou para você ao mesmo tempo.'],
  ['✍️', 'Quem abre com você', () => '“Quem você quer do seu lado quando a lata abrir?” Era essa a última pergunta. Faltam 25 anos, e a caneta já está falhando.']
];
const ficha = l => l.map(([i, t, x]) => ({ f: (d, c, G) => ({ icon: i, title: t, text: x(G) }) }));
CF.troca('caps1', d => d.title === 'A ficha da cápsula' && /quer ser/.test(d.text || ''), ficha(fichaQ));
CF.troca('caps2', d => d.title === 'A ficha da cápsula' && /melhor amigo/.test(d.text || ''), ficha(fichaA));
const limpo = t => String(t || '').replace(/^📦\s*/u, '');
CF.troca('caps3', d => d.title === 'A cápsula do tempo' && d.icon === '📦', [
  { f: d => d },
  { f: d => ({ title: 'A lata da turma', text: limpo(d.text).replace('chegou no grupo da turma: "GENTE! A CÁPSULA!".', 'um número da escola ligou, e você quase não atendeu. Era sobre a cápsula.') }) },
  { f: d => ({ title: 'Debaixo da árvore', text: limpo(d.text).replace('com uma pá emprestada do zelador.', 'com uma pá emprestada do zelador. A árvore tinha crescido tanto que foi preciso cavar em volta dela toda.') }) },
  { f: d => ({ title: 'A turma, de pá na mão', text: limpo(d.text).replace('meio mundo se reuniu no pátio', 'onze pessoas da turma se reuniram no pátio').replace(', com uma pá emprestada do zelador.', '. Só faltou a pá. O zelador foi buscar a dele, com cara de quem já esperava.') }) }
]);
const VID = 'Madame Creusa', festa = G => (G.country === 'BR' ? 'festa junina da paróquia' : 'quermesse do bairro');
const semPv = G => !(G.dst && G.dst.pv && G.dst.pv.f); // quem herdou uma previsão da família vê a cena original, que fala dela
C('ds_vidente', [
  { q: semPv, i: '🐔', t: 'Atrás da galinha', x: (G, c) => `Na ${festa(G)}, a galinha da rifa fugiu e entrou numa tenda de chita. Você foi atrás. A galinha saiu pelo outro lado. Você, não: uma senhora de unhas douradas já segurava a sua mão. “Eu sou a ${VID}. Por ${R$(c.pr)}, eu leio.”` },
  { q: semPv, i: '👟', t: 'Próximo!', x: (G, c) => `Na ${festa(G)}, você parou para amarrar o cadarço bem na porta de uma tenda. “PRÓXIMO!”, gritaram de dentro. A ${VID}, vidente, já tinha embaralhado as cartas, acendido a vela e feito o preço: ${R$(c.pr)}.` },
  { q: semPv, i: '🌧️', t: 'A única tenda sem goteira', x: (G, c) => `Choveu na ${festa(G)} e todo mundo correu para debaixo de alguma coisa. A única tenda sem goteira era a da ${VID}, vidente. “Eu sabia que você vinha”, disse ela. Tinha outras nove pessoas ali. “Por ${R$(c.pr)}, eu conto o resto.”` },
  { q: G => semPv(G) && pes(V.amigo(8)), i: '🎟️', t: 'A vez de quem?', x: (G, c) => `Na ${festa(G)}, ${F(c.z)} saiu pálid${gp(c.z, 'o', 'a')} da tenda da ${VID} e não quis contar o que ouviu. Só empurrou você para dentro. A vidente ajeitou o lenço: “${R$(c.pr)}. E a sua história é mais comprida que a ${gp(c.z, 'dele', 'dela')}”.` }
]);
C('sc_formatura_2', [
  { i: '🔦', t: 'O baile sem luz', x: () => `Noite do baile de formatura. A luz do salão caiu na hora da entrada. As famílias levantaram os celulares, e a turma atravessou a pista assim, no meio de trezentas lanterninhas. A luz voltou depois. Teve quem pedisse para apagar.` },
  { i: '👰', t: 'Dois eventos, um salão', x: () => 'O salão marcou a sua formatura e um casamento para a mesma noite. A noiva chegou, olhou a turma de gala, olhou o noivo e decidiu: “cabe todo mundo”. O bolo tem quatro andares.' },
  { i: '🏀', t: 'O baile na quadra', x: () => 'A comissão gastou o dinheiro do salão numa máquina de fumaça. O baile é na quadra da escola, com a cesta de basquete enfeitada de tule. A fumaça é realmente muito boa.' },
  { q: () => pes(V.avo()), i: '🕺', t: 'A pista vazia', x: (G, c) => `Noite do baile de formatura. A pista estava vazia, todo mundo com vergonha, até ${N(c.z)} largar ${gp(c.z, 'o paletó', 'a bolsa')} na sua mão e ir sozinh${gp(c.z, 'o', 'a')} para o meio. Agora o salão olha para você.` }
]);

// ======================================================================
// TRABALHO, AMOR, FAMÍLIA
// ======================================================================
const vaga = c => ({ cargo: V.low(B.jt(c.d.ladder[0][0])), sal: R$(P(c.d.ladder[0][1])) });
const quemInd = c => (c.p ? N(c.p) : `${c.inv[1]}, ${c.inv[2]},`);
const temV = (G, c) => !!(c && c.d && c.d.ladder && c.d.ladder[0] && (c.p || c.inv));
(B.tarde || (f => f()))(() => C('ph_vaga', [ // amizades.js mexe neste evento antes e pode chegar depois (as ondas do index.html)
  { q: temV, i: '📌', t: 'Papel de poste', x: (G, c) => { const v = vaga(c); return `${B.cap(quemInd(c))} arrancou do poste o anúncio inteiro, com as tirinhas de telefone e tudo, “para eliminar a concorrência”. Já ligou, já falou bem de você e já combinou o horário. A vaga é de ${v.cargo}. Salário inicial: ${v.sal} por ano.`; } },
  { q: temV, i: '🪪', t: 'Crachá provisório', x: (G, c) => { const v = vaga(c); return `Tem um crachá provisório com o seu nome numa portaria onde você nunca entrou. Foi ideia ${c.p ? V.de(c.p) : gp({ g: c.inv[0] }, 'do ', 'da ') + c.inv[1]}, que indicou você para a vaga de ${v.cargo} e esqueceu de avisar. Começa quando você quiser, de preferência hoje. Salário inicial: ${v.sal} por ano.`; } },
  { q: temV, i: '📄', t: 'O currículo revisado', x: (G, c) => { const v = vaga(c); return `${B.cap(quemInd(c))} refez o seu currículo sem perguntar. Agora você tem “perfil de liderança” e fala um inglês “quase”. Funcionou: chamaram para a vaga de ${v.cargo}. Salário inicial: ${v.sal} por ano.`; } },
  { q: temV, i: '☂️', t: 'Conversa de ponto de ônibus', x: (G, c) => { const v = vaga(c); return `Chovia, o ônibus não vinha, e ${quemInd(c)} puxou assunto com a pessoa do lado. A pessoa do lado precisava contratar. Quando o ônibus chegou, você já tinha uma vaga de ${v.cargo} à sua espera. Salário inicial: ${v.sal} por ano.`; } }
]));
const quemA = c => `${c.q.first} (${c.q.age} anos${c.q.job ? ', ' + V.low(c.q.job) : ''})`;
const temQ = (G, c) => !!(c && c.q && c.q.first);
C('ph_amor', [
  { q: temQ, i: '☂️', t: 'Guarda-chuva trocado', x: (G, c) => `Alguém levou o seu guarda-chuva da porta da farmácia e deixou outro igual no lugar. No dia seguinte, no mesmo horário, ${quemA(c)} estava na porta com o seu na mão. Não chovia. Vocês ficaram conversando debaixo dos dois.` },
  { q: temQ, i: '📚', t: 'Página 112', x: (G, c) => `O livro que você pegou na biblioteca tinha comentários a lápis na margem, todos engraçados. Você respondeu a um deles e devolveu. Na semana seguinte tinha resposta. Hoje, ${quemA(c)} estava na mesa do fundo, com o lápis atrás da orelha.` },
  { q: temQ, i: '📦', t: 'Entregue no endereço errado', x: (G, c) => `O carteiro deixou na sua casa uma caixa em nome de ${c.q.first}. Você foi entregar a pé, ali perto do campinho. Quem abriu a porta foi ${quemA(c)}, de avental e farinha no nariz. O bolo já estava saindo do forno.` },
  { q: temQ, i: '🛗', t: 'Entre o terceiro e o quarto', x: (G, c) => `O elevador parou com você e ${quemA(c)} dentro, mais um saco de pão e um ventilador na caixa. Vocês comeram o pão e montaram o ventilador. Quando a porta abriu, ${c.q.g === 'f' && G.me.g === 'f' ? 'as duas' : 'os dois'} demoraram a sair.` },
  { q: temQ, i: '🎭', t: 'Cadeira 14, duas vezes', x: (G, c) => `Venderam a cadeira 14 duas vezes: uma para você, outra para ${quemA(c)}. A peça era comprida e ruim. Vocês revezaram a cadeira, depois dividiram o degrau da escada, depois saíram antes do final e inventaram um melhor.` }
]);
const temP = (G, c) => !!(c && c.p && c.p.first);
C('cu_adulto', [
  { q: temP, i: '🏥', t: 'Contato de emergência', x: (G, c) => `Na recepção do hospital, ${N(c.p)} preencheu a ficha em letra bem firme. Em “responsável”, escreveu o seu nome, sem perguntar e sem levantar os olhos. Tem ${c.p.age} anos e nunca tinha preenchido aquela linha assim. E agora?` },
  { q: temP, i: '🍲', t: 'A panela no fogo', x: (G, c) => `É a segunda vez neste mês que ${N(c.p)} esquece a panela no fogo. Nas duas, o feijão salvou a casa: queimou primeiro e avisou pelo cheiro. ${F(c.p)}, ${c.p.age} anos, riu e jogou a panela fora. Você não conseguiu rir. E agora?` },
  { q: temP, i: '🔑', t: 'Um molho de chaves', x: (G, c) => `${NN(c.p)} pôs na sua mão um molho de chaves: portão, porta, gaveta, cadeado da bicicleta que nem existe mais. “Fica com você. Eu ando perdendo.” Foi dito com leveza, aos ${c.p.age} anos, e pesou no bolso o caminho inteiro. E agora?` },
  { q: temP, i: '💡', t: 'A lâmpada da sala', x: (G, c) => `Você subiu na escada para trocar uma lâmpada, e ${N(c.p)} ficou embaixo, segurando. Quando desceu, percebeu que ${V.ele(c.p)} se segurava na escada, e não o contrário. São ${c.p.age} anos. Alguém vai ter que organizar isso. E agora?` }
]);
const PELO = ['Gato', 'Cachorro', 'Coelho'];
C('pt_luto', [
  { q: (G, c) => PELO.includes(c.l.sp), i: '🥣', t: 'A tigela', x: (G, c) => `Hoje cedo, por costume, você encheu a tigela de ${c.l.name}. Só percebeu com o pacote ainda na mão. A tigela ficou cheia, no lugar de sempre, até de noite.` },
  { q: (G, c) => PELO.includes(c.l.sp), i: '🧥', t: 'Um pelo no casaco', x: (G, c) => `Esfriou. Você tirou o casaco do fundo do armário e achou nele um pelo de ${c.l.name}. A escova estava logo ali, na mesma prateleira. Você vestiu do jeito que estava.` },
  { q: (G, c) => PELO.includes(c.l.sp), i: '📞', t: 'Lembrete de vacina', x: (G, c) => `A clínica ligou para lembrar da vacina de ${c.l.name}. Você explicou. A moça ficou sem jeito, você também, e as duas pontas da linha ficaram quietas por um tempo. Depois ela disse que lembrava do nome.` },
  { i: '🛋️', t: 'O lugar vazio', x: (G, c) => `Uma visita perguntou por ${c.l.name} antes mesmo de dizer oi. Era assim com todo mundo. Você apontou para o canto de sempre, e a visita entendeu.` }
]);
C('sn_velorio', [
  { q: (G, c) => temP(G, c), i: '💐', t: 'Saudades da truma', x: (G, c) => `${F(c.p)} partiu aos ${c.p.deathAge ?? c.p.age} anos. A turma da praça fez vaquinha para a coroa de flores, e a faixa veio com um erro: “SAUDADES DA TRUMA”. Foi com o erro mesmo. ${gp(c.p, 'Ele', 'Ela')} teria rido por uma semana.` },
  { q: (G, c) => temP(G, c), i: '🃏', t: 'O que tinha no bolso', x: (G, c) => `${F(c.p)} partiu aos ${c.p.deathAge ?? c.p.age} anos. No velório, a família devolveu à turma da praça o que achou no bolso do casaco: uma bala, um lápis e a carta que faltava no baralho havia meses.` },
  { q: (G, c) => temP(G, c), i: '🪑', t: 'O banco ficou grande', x: (G, c) => `${F(c.p)} partiu aos ${c.p.deathAge ?? c.p.age} anos. Depois do velório, sem combinar, a turma foi parar na praça. Sentou todo mundo no banco de sempre, e pela primeira vez sobrou lugar.` }
]);

// ======================================================================
// O DIA A DIA
// ======================================================================
C('a_bolao', [
  { q: () => firma(), i: '☕', t: 'A lista da copa', x: (G, c) => `Na copa da firma apareceu a lista do bolão da Bobo-Sena da Virada: ${R$(c.v)} a cota. O pessoal já sabe quem pede demissão primeiro e em que ordem. O seu nome está escrito a lápis, com um ponto de interrogação.` },
  { q: () => pes(V.avo() || V.um('tio')), i: '🐊', t: 'Seis números e um jacaré', x: (G, c) => `${NN(c.z)} sonhou com seis números e um jacaré, e ligou para a família inteira às cinco da manhã. O bolão da Bobo-Sena da Virada está formado: ${R$(c.v)} por cota. O jacaré entrou de graça.` },
  { i: '🎟️', t: 'A fila dá a volta no quarteirão', x: (G, c) => `A fila da lotérica dava a volta no quarteirão, e a fila resolveu virar um bolão. São 48 desconhecidos, um caderno e ${R$(c.v)} por cota na Bobo-Sena da Virada. Quem guarda o bilhete é o homem do cachorro-quente.` }
]);
C('a_checkup', [
  { q: () => pes(V.filho(18)), i: '📅', t: 'Já está marcado', x: (G, c) => `${NN(c.z)} marcou os seus exames sem perguntar. Mandou o dia, a hora, o endereço e avisou que vai junto “só para ouvir o que o médico diz de verdade”.` },
  { i: '⚖️', t: 'A balança da farmácia', x: 'Você subiu na balança da farmácia só por curiosidade. Ela imprimiu um papelzinho com o peso, a altura, um horóscopo e, embaixo, em negrito: “PROCURE UM MÉDICO”.' },
  { i: '🪜', t: 'Dois lances de escada', x: 'O consultório é no segundo andar, sem elevador, e você chegou lá sem conseguir dizer o próprio nome. A recepcionista escreveu “paciente” e pediu os exames antes do médico.' }
]);
C('ph_p_exame', [
  { i: '🗃️', t: 'A ficha de papel', x: 'O posto digitalizou os prontuários e achou a sua ficha de papel: a última anotação é de uma catapora. O médico leu em voz alta, com respeito, e emendou um pedido de exames grampeado.' },
  { q: () => pes(V.par()), i: '👂', t: 'Quem ronca é quem mede', x: (G, c) => `${F(c.z)} gravou o seu ronco e levou o áudio ao médico sem você saber. O médico ouviu até o fim, de olhos fechados, e pediu todos os exames que conhecia.` }
]);
C('a_churrasco', [
  { q: () => firma(), i: '🍖', t: 'Churrasco da firma', x: () => `Churrasco da firma, num sábado. ${(B.npcs('chefe')[0] || {}).g === 'f' ? 'A' : 'O'} chefe apareceu de bermuda e isso, por si só, já mudou o ambiente. Falta gente na grelha, falta gelo e sobra assunto de trabalho.`, o: [
    { t: 'Assumir a grelha', fx: () => { const p = B.npcs('chefe')[0]; if (L(0.5 + B.skill('culinaria') / 250)) { S('hap', 5); if (p) B.bond(p, 6); B.skill('culinaria', 1); return ok(`A carne saiu no ponto e ${p && p.g === 'f' ? 'a' : 'o'} chefe repetiu três vezes. Na segunda, chamou você pelo nome certo.`); } S('hap', -3); return ruim('Você queimou a linguiça do financeiro. Seu reembolso está em análise desde então.'); } },
    { t: 'Buscar o gelo, bem devagar', fx: () => { S('hap', 3); return 'Você demorou uma hora e quarenta para comprar gelo. Voltou no parabéns, com o gelo certo e a paz de quem não ouviu nenhum discurso.'; } },
    { t: 'Ficar perto da bermuda', fx: () => { const p = B.npcs('chefe')[0]; if (p) B.bond(p, 3); S('hap', -1); return 'Você ouviu a história de como a empresa começou. Tem uma garagem, um sócio que saiu e um segundo sócio que também saiu.'; } }] },
  { i: '🌧️', dx: 'O churrasco na chuva', t: 'Choveu na brasa', x: 'A chuva chegou junto com a linguiça. São vinte pessoas, uma churrasqueira, e um guarda-sol com propaganda de cerveja. Alguém precisa tomar uma decisão.', o: [
    { t: 'Assar debaixo do guarda-sol', fx: () => { S('hap', 6); S('hea', -1); return ok('Você assou a carne debaixo do guarda-sol, com uma mão no espeto e outra no cabo. Foi o melhor churrasco do ano, e o único com sopa.'); } },
    { t: 'Transferir tudo para a frigideira', fx: () => { S('hap', 3); B.skill('culinaria', 1); return 'Vinte bifes, uma frigideira, duas horas. O último a comer já estava com fome de novo.'; } },
    { t: 'Declarar encerrado', fx: () => { S('hap', -1); return 'Você declarou encerrado. A chuva parou em seguida, como quem só queria saber.'; } }] },
  { q: () => pes(V.filho(6, 17) || V.neto(6, 17)), i: '🐄', dx: 'O churrasco e a vaca', t: '“Ela tinha nome?”', x: (G, c) => `No meio do churrasco, ${N(c.z)} olhou para a picanha e perguntou se a vaca tinha nome. A mesa parou de mastigar. Agora ${V.ele(c.z)} disse que não come mais bicho.`, o: [
    { t: 'Assar uns legumes também', fx: (G, c) => { B.bond(c.z, 6); B.skill('culinaria', 1); S('hea', 1); return ok(`Você assou abobrinha, milho e queijo. ${F(c.z)} comeu tudo. A abobrinha acabou antes da picanha, e ninguém quis comentar.`); } },
    { t: 'Dizer que se chamava Picanha', fx: (G, c) => { B.bond(c.z, -3); S('hap', 2); return `${F(c.z)} levou a sério e fez um minuto de silêncio pela Picanha. A mesa inteira participou.`; } },
    { t: 'Parar de comer também', fx: (G, c) => { B.bond(c.z, 9); S('hea', 2); S('karma', 2); S('hap', -1); return `Durou até quinta-feira. ${F(c.z)} disse que quinta já era muito bom e continuou sem você.`; } }] },
  { q: () => pes(V.um('sogro')), i: '🧂', dx: 'O palpite no seu churrasco', t: 'O sal grosso', x: (G, c) => `${NN(c.z)} chegou ao seu churrasco com o próprio sal, a própria faca e a própria cadeira. Sentou de frente para a grelha. “Pode ir fazendo”, disse. “Eu só olho.”`, o: [
    { t: 'Pedir para provar o sal', fx: (G, c) => { B.bond(c.z, 8); S('hap', 4); return ok(`Era só sal. ${F(c.z)} contou de onde vinha, quem ensinou e por que os outros não prestam. No fim, deixou o pote com você.`); } },
    { t: 'Fazer do seu jeito', fx: (G, c) => { const b = L(0.5); B.bond(c.z, b ? 5 : -4); S('hap', b ? 4 : -2); return b ? `${F(c.z)} provou, mastigou por muito tempo e disse “tá”. A família garante que é o maior elogio já registrado.` : `${F(c.z)} provou, guardou a faca e perguntou se tinha arroz.`; } },
    { t: 'Entregar o garfo', fx: (G, c) => { B.bond(c.z, 4); return `${F(c.z)} fingiu resistência por três segundos. Você comeu muito bem e lavou a grelha.`; } }] }
]);
C('a_academia', [
  { q: predio, i: '🪜', dx: 'Seis semanas sem elevador', t: 'Só de escada', x: 'O elevador do prédio quebrou, e a peça vem de outro estado. A previsão é de seis semanas. Você acabou de chegar lá em cima e lembrou que esqueceu o pão.', o: [
    { t: 'Subir correndo, todo dia', fx: () => { S('hea', 5); S('look', 2); return ok('Na sexta semana você subia conversando. Quando o elevador voltou, foi de escada mais uma vez, para se despedir.'); } },
    { t: 'Instalar uma cadeira no meio da escada', fx: () => { S('hap', 4); S('hea', 2); return 'A cadeira virou ponto de encontro. No fim do mês tinha uma garrafa de café, um baralho e duas amizades novas.'; } },
    { t: 'Não descer mais', fx: () => { S('hea', -2); S('hap', 1); return 'Você passou onze dias sem descer. O porteiro mandou subir um bilhete perguntando se estava tudo bem.'; } }] },
  { q: () => pes(V.bicho('Cachorro')), i: '🦮', dx: 'O regime do bicho e o seu', t: 'Quem leva quem', x: (G, c) => `O veterinário disse que ${F(c.z)} precisa emagrecer. Depois olhou para você, olhou para ${V.ele(c.z)}, olhou para você de novo, e receitou uma hora de caminhada por dia “para a dupla”.`, o: [
    { t: 'Cumprir a receita', fx: (G, c) => { S('hea', 5); B.bond(c.z, 8); return ok(`Chuva ou sol, uma hora por dia. ${F(c.z)} perdeu dois quilos. Você perdeu dois e a vergonha de falar com cachorro em público.`); } },
    { t: 'Só uma volta no quarteirão', fx: (G, c) => { S('hea', 1); B.bond(c.z, 2); return `Uma volta no quarteirão leva quarenta minutos, porque ${F(c.z)} lê todos os postes.`; } },
    { t: 'Jogar a bolinha do sofá', fx: (G, c) => { S('hap', 3); B.bond(c.z, 3); return `${F(c.z)} emagreceu. Seu braço direito também.`; } }] },
  { q: () => pes(V.amigo(18)), i: '🤸', dx: 'A aula de tecido pendurado', t: 'Aula experimental', x: (G, c) => `${F(c.z)} ganhou duas aulas experimentais de uma coisa chamada “funcional aéreo”. Tem um tecido pendurado no teto, um professor muito calmo e um termo de responsabilidade de quatro páginas.`, o: [
    { t: 'Subir no tecido', fx: (G, c) => { B.bond(c.z, 5); if (L(0.6)) { S('hea', 3); S('hap', 4); return ok(`Você ficou de cabeça para baixo por nove segundos e viu a vida de outro ângulo. ${F(c.z)} filmou.`); } S('hea', -3); return ruim(`O tecido enrolou em você como num pacote de bala. ${F(c.z)} e o professor levaram quinze minutos para achar a ponta.`); } },
    { t: 'Ler as quatro páginas', fx: (G, c) => { S('int', 1); B.bond(c.z, 1); return 'Você leu até a página 3, item “morcegos”, e devolveu a caneta.'; } },
    { t: 'Ir só para a vitamina depois', fx: (G, c) => { B.bond(c.z, 3); S('hap', 3); return `${F(c.z)} suou, você aplaudiu, e ${B.gpar(c.z, 'os dois', 'as duas')} tomaram vitamina com a mesma sensação de dever cumprido.`; } }] }
]);
C('a_dor_costas', [
  { q: () => pes(V.filho(2, 7) || V.neto(2, 7)), i: '🐴', t: 'Cavalinho', x: (G, c) => `Você foi brincar de cavalinho com ${N(c.z)}, deu duas voltas na sala e parou. Suas costas pararam primeiro. ${F(c.z)} continua lá em cima, batendo o pé e pedindo para o cavalo andar.` },
  { q: () => !!V.prof(), i: '📦', t: 'Uma caixa só', x: () => `No trabalho, alguém pediu uma ajudinha com uma caixa só. Você se abaixou como ${g('um rapaz', 'uma moça')} de vinte anos e ficou lá embaixo, na posição, cumprimentando as pessoas pelo sapato.` },
  { q: () => pes(V.bicho(PETZ)), i: '🛏️', t: 'Quem dorme no meio', x: (G, c) => `${F(c.z)} dorme no meio da cama, e você, na beirada, em forma de vírgula. Hoje de manhã a vírgula não desentortou. ${F(c.z)} se espreguiçou muito bem.` },
  { i: '🛋️', t: 'Espirrou', x: 'Foi só um espirro. Você ouviu o espirro, depois um estalo, depois mais nada. Está em pé no meio da cozinha há vinte minutos, com uma mão na pia e a outra pedindo calma.' }
]);
C('a_motorista_app', [
  { q: () => pes(V.rival()), i: '🚗', dx: 'Rosto conhecido no Ubobo', t: 'O carro chegou', x: (G, c) => `Você pediu um Ubobo, abriu a porta de trás e deu bom-dia. No volante estava ${F(c.z)}. Ninguém disse nada por um quarteirão. O aplicativo avisou que a corrida é de 34 minutos.`, o: [
    { t: 'Passar para o banco da frente', fx: (G, c) => { B.bond(c.z, 8); S('hap', 3); return ok(`Você pulou para a frente. ${F(c.z)} explicou que está cobrindo a folga de um primo, você explicou que não tinha perguntado, e os 34 minutos viraram 50.`); } },
    { t: 'Olhar pela janela até o fim', fx: (G, c) => { S('hap', -1); return `Foram 34 minutos de janela. Na chegada, ${F(c.z)} deu cinco estrelas para você. Você ainda está tentando entender.`; } },
    { t: 'Corrigir o caminho', fx: (G, c) => { B.bond(c.z, -5); S('hap', 2); return `“À direita era mais rápido.” ${F(c.z)} foi pela esquerda. Pegaram a feira, a procissão e uma ponte levantada.`; } }] },
  { i: '🐓', dx: 'O galo no Ubobo', t: 'Corrida compartilhada', x: 'No Ubobo compartilhado, a outra passageira é uma senhora com um galo no colo. O galo tem cinto de segurança. A senhora perguntou se você se importa de trocar de lado, porque ele enjoa.', o: [
    { t: 'Trocar de lado', fx: () => { S('karma', 2); S('hap', 3); return ok('Você trocou. O galo olhou pela janela até o fim, muito digno. Na descida, a senhora deu a você meia dúzia de ovos de uma galinha conhecida dele.'); } },
    { t: 'Perguntar aonde o galo vai', fx: () => { S('hap', 4); return 'A um batizado. O galo é o padrinho. A história fazia mais sentido no carro.'; } },
    { t: 'Descer e ir a pé', fx: () => { S('hea', 1); return 'Você desceu e foi a pé. Lá na frente o carro passou, e o galo olhou para você sem rancor.'; } }] },
  { i: '🎤', dx: 'O carro com karaokê', t: 'Karaokê sobre rodas', x: 'O carro tem luz colorida, dois microfones e um caderno com oitocentas músicas. O motorista entregou um microfone e explicou a regra: passageiro que canta ganha desconto. Passageiro que não canta ouve ele.', o: [
    { t: 'Cantar um sertanejo sofrido', fx: () => { S('hap', 6); return ok('Você cantou de olhos fechados, com um semáforo inteiro de plateia. O carro do lado buzinou no refrão.'); } },
    { t: 'Pedir para ouvir', fx: () => { S('hap', 2); return 'Ele cantava bem. Bem mesmo. Você pediu bis e perdeu a hora do compromisso.'; } },
    { t: 'Fazer só a segunda voz', fx: () => { S('hap', 4); return 'Vocês fizeram um dueto por onze quilômetros e nunca mais se viram. A segunda voz era ótima.'; } }] }
]);
C('a_carteira', [
  { i: '💝', dx: 'A carteira devolvida', t: 'Faltava nada, sobrava', x: (G, c) => `Uma moça tocou a campainha para devolver a sua carteira, que você ainda não sabia que tinha perdido. Você agradeceu, ela foi embora. Abrindo: está tudo ali, e tem ${R$(c.v)} a mais.`, o: [
    { t: 'Correr atrás dela', fx: () => { S('karma', 7); S('hap', 4); return ok('Você alcançou a moça na esquina. O dinheiro era do ônibus, do almoço e do presente da mãe dela: tinha posto tudo na carteira errada, com pressa de devolver.'); } },
    { t: 'Achar que é seu mesmo', fx: (G, c) => { B.money(c.v); S('karma', -6); return 'Você decidiu que era seu, que tinha esquecido. A moça voltou à noite, olhou para a sua porta por um tempo e não tocou.'; } },
    { t: 'Pôr um cartaz no poste', fx: () => { S('karma', 4); return 'O cartaz dizia: “Moça que devolveu a carteira, volte”. Apareceram quatro moças. Uma delas era a certa e riu do cartaz.'; } }] },
  { i: '📱', dx: 'O celular perdido no ponto', t: '“Vó ❤️” está ligando', x: 'Tem um celular tocando sozinho no banco do ponto de ônibus. Na tela: “Vó ❤️”. É a sétima chamada. O banco está vazio.', o: [
    { t: 'Atender', fx: () => { S('karma', 5); S('hap', 4); return ok('“Meu filho, você almoçou?” Você explicou tudo. Ela agradeceu, disse onde o neto trabalha e perguntou se você, pelo menos, tinha almoçado.'); } },
    { t: 'Entregar na padaria em frente', fx: () => { S('karma', 3); return 'O padeiro pôs o celular do lado do caixa. O dono apareceu à tarde, tremendo. A avó já tinha conversado com o padeiro por quarenta minutos.'; } },
    { t: 'Deixar tocar', fx: () => { S('hap', -2); S('karma', -1); return 'O seu ônibus chegou. Pela janela dava para ver a tela acendendo de novo.'; } }] },
  { i: '🐕', dx: 'O cachorro chamado Prefeito', t: 'Se perdido, ligue', x: 'Um cachorro de rua parou na sua frente, sentou e esperou. Na coleira, uma plaquinha: “Meu nome é Prefeito. Não estou perdido. Pode me dar um pedaço”. Você está com um pastel na mão.', o: [
    { t: 'Dar um pedaço', fx: () => { S('karma', 3); S('hap', 4); return ok('Prefeito comeu o pedaço, apertou a sua mão com a pata e foi atender o próximo. Todo mundo no bairro conhecia. Está no segundo mandato.'); } },
    { t: 'Negociar metade', fx: () => { S('hap', 3); return 'Metade para cada um. Prefeito escolheu a metade com mais recheio, como fazem os prefeitos.'; } },
    { t: 'Comer tudo olhando nos olhos dele', fx: () => { S('karma', -2); return 'Prefeito não latiu. Só anotou o seu rosto. Por meses, na sua rua, cachorro nenhum abanou o rabo.'; } }] }
]);
C('a_feriado_praia', [
  { q: emCasa, i: '🧊', dx: 'Parentes no feriadão', t: 'Surpresa!', x: 'Véspera de feriadão. A campainha tocou: sete parentes, dois colchões infláveis e um cooler. “A gente nem avisou para não dar trabalho.” Já tem alguém no seu banho.', o: [
    { t: 'Pôr água no feijão', fx: () => { S('hap', 6); B.money(-P(300)); return ok('Você pôs água no feijão três vezes. No último dia ninguém queria ir embora, você ficou no portão dando tchau e sentiu falta do barulho antes de fechar a porta.'); } },
    { t: 'Dizer que estava de saída', fx: () => { S('hap', 2); S('karma', -2); B.money(-P(200)); return 'Você saiu mesmo, para a mentira não ficar feia. Passou o feriado num hotel a quatro quadras de casa.'; } },
    { t: 'Encher os colchões', fx: () => { S('hap', 4); S('hea', -1); return 'A bomba quebrou no primeiro. Você encheu os outros dois no pulmão e viu estrelas às três da tarde.'; } }] },
  { i: '🗺️', dx: 'Turistas na sua rua', t: 'Turista na própria cidade', x: 'Todo mundo viajou no feriadão. Você ficou, e um ônibus de turismo parou na sua rua por engano. O guia pediu, em desespero, que alguém dissesse alguma coisa sobre o lugar.', o: [
    { t: 'Contar a história verdadeira', fx: () => { S('int', 2); S('hap', 4); return ok('Você contou de uma árvore, de uma briga de vizinhos e de uma enchente. Os turistas tiraram foto do seu portão. Agora ele está em álbuns no mundo todo.'); } },
    { t: 'Inventar tudo', fx: () => { S('hap', 6); S('karma', -1); return 'Você disse que um imperador tinha dormido na casa da dona Neide. A dona Neide confirmou da janela e começou a cobrar entrada.'; } },
    { t: 'Subir no ônibus', fx: () => { S('hap', 5); B.money(-P(80)); return 'Você passou o dia conhecendo a sua cidade com 42 estranhos e um boné amarelo. Tem uma cachoeira. Você nunca soube da cachoeira.'; } }] },
  { q: () => pes(V.par() || V.amigo(18)), i: '⛺', dx: 'O feriadão na barraca', t: 'Barraca para dois', x: (G, c) => `${F(c.z)} achou uma barraca de camping “quase nova” e um lugar “quase no mapa”. O feriadão está resolvido. A previsão do tempo pediu para falar com vocês antes.`, o: [
    { t: 'Ir assim mesmo', fx: (G, c) => { B.bond(c.z, 7); S('hap', L(0.5) ? 7 : 3); S('hea', -1); B.money(-P(150)); return ok(`Choveu, a barraca virou pipa e vocês dormiram no carro com a buzina espetada nas costas. ${F(c.z)} conta essa história melhor do que você.`); } },
    { t: 'Montar a barraca na sala', fx: (G, c) => { B.bond(c.z, 6); S('hap', 5); return ok('Vocês acamparam na sala, com lanterna, miojo e som de grilo no celular. O grilo de verdade apareceu no segundo dia.'); } },
    { t: 'Mandar foto de praia do ano passado', fx: (G, c) => { B.bond(c.z, -2); S('hap', 2); return `Você disse que já tinha viagem marcada e postou uma foto antiga. ${F(c.z)} estava na foto antiga.`; } }] }
]);
C('gr_fila', [
  { i: '👴', dx: 'Os seis senhores na fila do banco', t: 'O lugar dos outros cinco', x: 'Na fila do banco, um senhor com chapéu guarda lugar para outros cinco senhores com chapéu, que ainda estão terminando o dominó. Eles somam uns quatrocentos anos. A sua senha é logo depois.', o: [
    { t: 'Deixar os seis passarem', fx: () => { S('karma', 4); S('hap', 2); return ok('Cada um pagou uma conta de luz, em dinheiro, moeda por moeda. No fim, chamaram você para completar a mesa do dominó.'); } },
    { t: 'Reclamar com jeitinho', fx: () => { if (L(0.5)) { S('hap', 2); return 'O senhor pediu desculpa e deixou você passar na frente. Atrás de você, a fila aplaudiu os seis. Não ficou claro de que lado você saiu disso.'; } S('hap', -3); return ruim('“Mocidade tem pressa”, disse ele, para a fila toda. Setenta pessoas olharam para a sua pressa.'); } },
    { t: 'Ir ver o dominó', fx: () => { S('hap', 5); S('karma', 1); return 'Você saiu da fila, sentou na mesa do dominó e só levantou de noite, devendo um refrigerante. A conta venceu no dia seguinte, com juros de centavos.'; } }] },
  { i: '😳', dx: 'Você furou a fila', t: 'Era você', x: 'Vinte minutos numa fila, tudo calmo. Aí você entendeu os olhares: a fila começava do outro lado do cartaz. Quem furou foi você. Faltam duas pessoas para a sua vez.', o: [
    { t: 'Ir para o fim da fila', fx: () => { S('karma', 4); S('hap', -1); return ok(`Você pediu desculpa para a fila e foi para o fim. No meio do caminho, uma senhora puxou você pela manga: “fica aqui, ${g('meu filho', 'minha filha')}”.`); } },
    { t: 'Olhar para o celular até a sua vez', fx: () => { S('karma', -3); S('hap', -2); return 'Foram as duas pessoas mais demoradas da história. O seu celular estava desligado.'; } },
    { t: 'Fingir que trabalha ali', fx: () => { S('hap', 5); S('karma', -1); return 'Você organizou a fila, distribuiu senha de papel e deu informação errada a um casal. O gerente agradeceu e perguntou de que turno você era.'; } }] },
  { q: () => pes(V.filho(3, 9)), i: '🍭', dx: 'As balas do caixa', t: 'A altura do caixa', x: (G, c) => `Fila do mercado. ${NN(c.z)} descobriu que as balas ficam exatamente na altura dos olhos ${gp(c.z, 'dele', 'dela')}. Já respirou fundo para começar a gritar. A fila inteira prendeu a respiração junto.`, o: [
    { t: 'Dizer não', fx: (G, c) => { S('hap', -2); B.bond(c.z, -1); return `${F(c.z)} deitou no chão e girou como um ponteiro. Você passou as compras com calma. Uma mãe, no caixa ao lado, bateu continência.`; } },
    { t: 'Dizer sim, mas uma só', fx: (G, c) => { B.bond(c.z, 3); B.money(-P(6)); return `${F(c.z)} escolheu por onze minutos. A fila participou, deu opinião e votou. Ganhou a de morango.`; } },
    { t: 'Deitar no chão primeiro', fx: (G, c) => { S('hap', 5); B.bond(c.z, 5); return ok(`Você deitou antes. ${F(c.z)} ficou tão sem graça que pagou a conta com o olhar e pediu para ir embora. Nunca mais teve birra em mercado.`); } }] }
]);
C('x_cripto_amigo', [
  { i: '🐂', dx: 'A cota do boi Horizonte', t: 'Um boi chamado Horizonte', x: () => `Estão vendendo cotas de um boi. Você não vê o boi, não busca o boi, só “participa do boi”. Ele se chama Horizonte e, na foto, parece confiante. A cota custa ${R$(P(1500))}.`, o: [
    { t: 'Participar do boi', cond: () => B.cash() >= P(1500), fx: () => { B.money(-P(1500)); if (L(0.35)) { const v = P(2600); B.money(v); return ok(`Horizonte ganhou uma exposição agropecuária e uma faixa azul. Sua parte: ${R$(v)} e uma foto autografada com o casco.`); } S('hap', -2); return ruim('Horizonte pulou a cerca e foi viver com outra fazenda. O contrato previa isso, na página 9.'); } },
    { t: 'Pedir para conhecer o boi', fx: () => { S('int', 1); S('hap', 2); return 'Mandaram outra foto. Era o mesmo boi, no mesmo pasto, com a mesma data. Atrás dava para ver o cavalete.'; } },
    { t: 'Passar longe', fx: () => 'Você passou longe. Meses depois viu Horizonte num calendário de açougue, sorrindo.' }] },
  { q: () => pes(V.um(['primo', 'cunhado', 'tio'], 18)), i: '🧁', t: 'Sociedade no brigadeiro', x: (G, c) => `${NN(c.z)} quer abrir uma loja que só vende brigadeiro, com 46 sabores, um deles de alho. Já tem o nome, o logotipo e o avental. Falta ${R$(P(2000))}, e falta você.`, o: [
    { t: 'Entrar na sociedade', cond: () => B.cash() >= P(2000), fx: (G, c) => { B.money(-P(2000)); B.bond(c.z, 8); if (L(0.32)) { const v = P(3900); B.money(v); return ok(`O de alho viralizou. Tinha fila de gente filmando a própria careta. ${F(c.z)} devolveu ${R$(v)} e um brigadeiro emoldurado.`); } return ruim('A loja durou quatro meses. Você recebeu a sua parte em avental: onze.'); } },
    { t: () => `Entrar só como ${g('provador', 'provadora')}`, fx: (G, c) => { B.bond(c.z, 4); S('hap', 4); S('hea', -2); return `Você provou os 46. O de alho, duas vezes, para ter certeza. ${F(c.z)} anotou as suas caras numa planilha.`; } },
    { t: 'Dar um conselho sincero', fx: (G, c) => { B.bond(c.z, -5); S('int', 1); return `Você disse que 46 é muito. ${F(c.z)} ouviu, pensou e foi para 52.`; } }] },
  { i: '🗝️', dx: 'O leilão de depósito fechado', t: 'Leilão de depósito', x: () => `Um galpão vai leiloar depósitos abandonados, de porta fechada. Dá para ver uma ponta de tapete e o que talvez seja um piano. O lance é de ${R$(P(900))}.`, o: [
    { t: 'Dar o lance', cond: () => B.cash() >= P(900), fx: () => { B.money(-P(900)); if (L(0.3)) { const v = P(2100); B.money(v); return ok(`Era um piano. Desafinado, mas de verdade. Você vendeu por ${R$(v)} a uma escola de música e foi ouvir a primeira aula.`); } S('hap', 2); return 'Não era um piano. Era um armário deitado, cheio de fitas de casamento de gente que você não conhece. Você assistiu a três. Uma era linda.'; } },
    { t: 'Só olhar os outros', fx: () => { S('hap', 3); return 'Um homem de terno pagou caro numa porta e achou dentro outra porta, trancada. Foi a melhor tarde do mês, e de graça.'; } }] }
]);
const paredes = (G, c) => !(c && c.pr === false);
C('a_vizinho_festa', [
  { i: '🥁', dx: 'A bateria que a tia deu', t: 'O presente da tia', x: (G, c) => `O filho do vizinho ganhou uma bateria. Quem deu foi uma tia que mora em outro estado. Ele tem nove anos, muita força e uma música só. São sete da manhã de domingo.`, o: [
    { t: 'Ensinar uma segunda música', fx: () => { S('hap', 3); S('karma', 2); return ok('Você batucou na mesa, ele copiou, e no fim do mês tinha duas músicas. A segunda é mais baixa. O vizinho trouxe um bolo.'); } },
    { t: 'Dar um violão de presente', fx: () => { if (B.cash() < P(250)) { S('hap', 1); return 'Você não tinha dinheiro para um violão. Deu uma flauta de feira. Foi um erro técnico.'; } B.money(-P(250)); S('hap', 2); return 'Ele largou a bateria pelo violão. O irmão mais novo assumiu a bateria.'; } },
    { t: 'Mandar um presente para a tia', fx: () => { S('hap', 5); S('karma', -2); return 'Você descobriu o endereço dela e mandou um galo. Nunca houve resposta, mas a bateria foi vendida.'; } }] },
  { q: G => !predio(G), i: '🎈', dx: 'A festa das nove da manhã', t: 'Parabéns às nove da manhã', x: 'Festa infantil na casa ao lado, sábado, nove da manhã. Tem trinta crianças, um palhaço com microfone e um pula-pula encostado no seu muro. Cabeças aparecem e somem na sua janela.', o: [
    { t: 'Dar tchau para as cabeças', fx: () => { S('hap', 5); return ok('Você deu tchau. Elas deram tchau, uma de cada vez, no ar. Às onze, alguém passou um prato de brigadeiro por cima do muro.'); } },
    { t: 'Conversar com o palhaço', fx: () => { S('hap', 2); S('karma', 1); return 'No intervalo, o palhaço fumava no portão, sem o nariz. Pediu desculpa pelo volume e contou que toca violoncelo.'; } },
    { t: 'Dormir no banheiro', fx: () => { S('hap', -1); return 'O banheiro é o único cômodo longe do muro. Você dormiu na banheira, ou no lugar onde ela ficaria.'; } }] },
  { i: '🎻', dx: 'A serenata no endereço errado', t: 'Serenata no endereço errado', x: () => `Você acordou com música. Tem um homem de violão embaixo da sua janela cantando para uma tal de Gislaine. Canta bem. Gislaine morava ali antes de você.`, o: [
    { t: 'Dizer que ela se mudou', fx: () => { S('karma', 2); S('hap', -1); return 'Ele agradeceu, guardou o violão e perguntou se ela parecia feliz quando foi embora. Você disse que sim. Não sabia, mas disse.'; } },
    { t: 'Pedir mais uma', fx: () => { S('hap', 5); return ok('Ele cantou mais uma, e outra. A rua toda abriu a janela. Às quatro, uma vizinha desceu com café, e Gislaine foi ficando para outro dia.'); } },
    { t: 'Responder com voz de Gislaine', fx: () => { S('hap', 4); S('karma', -4); return '“Esquece, Rogério.” Ele não se chamava Rogério. Você abriu um buraco numa história que nem era sua.'; } }] },
  { q: G => paredes(G) && predio(G), i: '🐟', dx: 'O cheiro de bacalhau do vizinho', t: 'Bacalhau no corredor', x: 'O corredor do prédio cheira a peixe há quatro dias. A síndica mandou uma mensagem sem citar nomes. O vizinho da frente respondeu com um joinha e um ventilador apontado para a sua porta.', o: [
    { t: 'Tocar a campainha dele', fx: () => { S('hap', 4); return ok('Ele abriu, pediu desculpa e pôs mais um prato na mesa. O bacalhau estava ótimo. Agora o cheiro também é seu.'); } },
    { t: 'Acender um incenso', fx: () => { S('hap', -1); return 'Agora o corredor cheira a bacalhau num templo. A síndica citou nomes.'; } },
    { t: 'Virar o ventilador', fx: () => { S('hap', 2); S('karma', -1); return 'De madrugada, você virou o ventilador. De manhã, estava virado de novo. Durou uma semana, e ninguém tocou no assunto no elevador.'; } }] }
]);
C('a_golpe_pix', [
  { i: '🎙️', t: 'A voz era igual', x: (G, c) => `Ligação de um número novo, com a voz de ${c.n}, direitinho, até na respiração: “por gentileza, preciso de ${R$(c.v)} no Pix, agora”. No visor, a foto de um girassol. É a mesma voz, só que ${c.n} nunca disse “por gentileza” na vida.` },
  { i: '🛞', t: 'Pneu furado, bateria em 1%', x: (G, c) => `Mensagem de um número que você não tem: “é ${c.q || c.n}, pneu furado, estrada vazia, bateria em 1%. Manda ${R$(c.v)} no Pix do borracheiro?”. O borracheiro se chama Soluções Digitais Globais e usa um girassol na foto.` },
  { i: '🎂', t: 'Vaquinha surpresa', x: (G, c) => `“Oi! Aqui é ${c.q || c.n}, número novo. Estou juntando dinheiro para uma festa surpresa. Sua parte é ${R$(c.v)}, no Pix. É segredo! 🌻” Quem faz aniversário, pela mensagem, é você.` }
]);
C('a_dieta_moda', [
  { q: () => { const p = V.par(); return p && (p.livesWith || p.rel === 'conjuge') ? pes(p) : null; }, i: '🍬', t: 'A despensa vazia', x: (G, c) => `${F(c.z)} leu alguma coisa, acordou diferente e jogou fora todo o açúcar da casa. Agora ${B.gpar(c.z, 'vocês dois', 'vocês duas')} fazem ${c.d}. Você soube por último, e o pote de biscoito está com aveia.` },
  { q: () => firma(), i: '🏆', t: 'O desafio do RH', x: (G, c) => `O RH lançou um desafio: quem seguir ${c.d} por trinta dias ganha uma folga. Tem tabela na parede, com nome e carinha triste. A sua carinha já nasceu triste.` },
  { q: () => pes(V.mae()), i: '📰', t: 'Deu na televisão', x: (G, c) => `Sua mãe viu na televisão que ${c.d} “limpa tudo por dentro”. Já comprou os ingredientes para você também e quer foto do prato, antes e depois de cada refeição.` }
]);
C('pt_capivara', [
  { i: '🚏', t: 'No ponto de ônibus', x: 'No ponto de ônibus, seis pessoas e uma capivara, em fila. A fila respeitou a ordem de chegada. O ônibus veio, as seis subiram, e ela continuou ali, do seu lado, como quem espera outra linha.' },
  { i: '🏊', t: 'Raia quatro', x: 'O clube fechou a piscina por causa de uma capivara na raia quatro. Ela nada bem. Quando você sentou na borda para olhar, ela encostou a cabeça no seu pé e parou.' }
]);
C('rz_gato_telhado', [
  { i: '🌕', t: 'Assembleia de gatos', x: 'De madrugada, o seu telhado virou uma assembleia. São os gatos do quarteirão, e falam todos juntos. A pauta deve ser séria. Aos poucos foram embora. Um ficou, e olha para você.' },
  { i: '🎀', t: 'Gato de gravata', x: 'Apareceu no seu telhado um gato de gravata-borboleta. Está sentado bem na ponta, de costas para a rua, como quem saiu de uma festa no meio. Não desce por nada.' }
]);

// ======================================================================
// POPUPS DE SISTEMA MENORES
// ======================================================================
const cas = (i, t, x, q) => ({ q: (G, d) => (d.av && d.av.first && (!q || q(G, d.av)) ? { p: d.av } : null), f: (d, c) => ({ title: t, text: x(c.p, F(c.p)) }) });
CF.troca('pedido', d => d.title === 'Pedido de casamento!', [
  cas('', 'Pedido de casamento!', (p, n) => `${n} se ajoelhou com uma aliança e pediu você em casamento! 💍`),
  cas('', 'Dentro do pão de queijo', (p, n) => `Você mordeu um pão de queijo e quase quebrou um dente. Era uma aliança. ${n} tinha planejado tudo, menos qual dos seis você ia pegar primeiro. 💍`),
  cas('', 'Na fila do supermercado', (p, n) => `${n} ia esperar o jantar, as velas e a música. Não aguentou. Tirou a aliança do bolso na fila do supermercado, entre o arroz e o papel higiênico, e perguntou. A moça do caixa parou de passar as compras. 💍`),
  cas('', 'Ensaiou com a pessoa errada', (p, n) => `Você ouviu ${n} pedindo alguém em casamento na cozinha, com a voz tremendo. Era a geladeira. Era ensaio. Quando viu você na porta, respirou fundo e fez de novo, agora valendo. 💍`),
  cas('', 'Por escrito', (p, n) => `Entre a conta de luz e um folheto de pizzaria, veio um envelope sem selo. Dentro, um pedido de casamento em múltipla escolha, com “sim” duas vezes. ${n} está na esquina, fingindo que olha uma vitrine. 💍`),
  cas('', 'O cachorro trouxe', (p, n) => { const b = V.bicho('Cachorro'); return `${F(b)} entrou na sala com uma caixinha amarrada na coleira e foi direto para a pessoa errada. ${n} corrigiu a rota, pegou a caixinha, abriu e perguntou. ${F(b)} ficou esperando a resposta também. 💍`; }, () => !!V.bicho('Cachorro'))
]);
CF.troca('crescer', d => d.title === 'Hora de crescer', [
  { f: d => d },
  { f: () => ({ title: 'A fantasia não fecha', text: 'Você fez 14 anos e o figurino de estrelinha não fecha mais atrás. Já dá para deixar a música infantil e escolher um estilo de verdade. Quando quiser, é em Carreira → Música.', choices: [{ t: 'Aposentar a estrelinha' }] }) },
  { f: () => ({ title: 'Voz nova', text: `No meio da música do sapinho, a sua voz mudou de andar. A plateia de quatro anos ficou confusa. Aos 14, já dá para escolher um estilo seu, em Carreira → Música.`, choices: [{ t: 'Adeus, sapinho' }] }) },
  { f: () => ({ title: 'O fã cresceu também', text: 'Um menino de bigodinho pediu autógrafo e disse que ouvia você “quando era pequeno”. Você tem 14 anos. Talvez seja hora de trocar de estilo, em Carreira → Música.', choices: [{ t: 'Autografar e pensar no assunto' }] }) }
]);
// "%o" vira "o" ou "a" conforme quem joga
const comO = () => { for (const k in CF.CARAS) CF.CARAS[k].forEach(c => {
  const m = v => (typeof v === 'string' && v.includes('%o') ? () => v.replace(/%o/g, () => o()) : v);
  c.t = m(c.t); c.x = m(c.x);
  (c.o || []).forEach(h => { h.t = m(h.t); });
}); };
comO(); if (B.tarde) B.tarde(comO); // e as caras de evento que ainda vai chegar
})();
