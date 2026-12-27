/* BoboLife — palavra, parte 2: as cenas de gente grande que mais voltam, contadas de outro jeito.
   Como em palavra.js: id, ordem, número de escolhas e efeitos são os da cena original. O dinheiro escrito aqui sai da resposta original (din). */
'use strict';
(function () {
const B = window.B, CF = B && B.frescor, Q = B && B.sys && B.sys.quintal, K = CF && CF.conta;
if (!K || !Q) return;
const { tx } = Q, F = B.first, P = x => B.price(x), R$ = x => B.fmt(x);
const din = r => ((r.t.match(/R\$ [\d.,]+(?: (?:tri|mi|bi))?/) || ['uns trocados'])[0]).replace(/[.,]$/, '');
const ult = rel => B.npcs(rel).slice(-1)[0], nm = (rel, z) => { const p = ult(rel); return p ? F(p) : z; };
const cauda = (r, re) => (r.t.split(re)[1] || ''); // o que a cena original acrescenta no fim (um traço novo, por exemplo)
// se(deu certo, deu errado, nem um nem outro): texto ou (resposta original, ctx, G) => texto
const se = (b, m, n) => (c, r, G) => { const t = /good/.test(r.c || '') ? b : /bad/.test(r.c || '') ? m : n; return typeof t === 'function' ? t(r, c, G) : t ? tx(t, c) : null; };
const quem = () => { const p = B.partner(); return p ? F(p) : 'A pessoa'; };

// ======================================================================
// LONGE DE CASA (exterior_vida.js) E A DOIS (casal_cenas.js). O que os ecos lembram depois continua valendo: o ralo, a lista, a barata, a lata, a gravação.
// ======================================================================
K('ex_palavra', 0, [{ i: '🔩' }, 'O nome daquilo', 'A água da pia não desce, e você chegou à loja de ferragens com o problema inteiro na cabeça e nenhuma palavra na boca. O dicionário do celular sugeriu “escoadouro”, “dreno” e “tristeza”.',
  'Você girou o dedo pra baixo e fez o barulho. A loja parou pra ouvir. Trouxeram um ventilador, um pião e, por conta de um cliente, um remédio pra tontura.',
  'Um círculo com furinhos. “Biscoito”, arriscou o vendedor. “Botão”, disse a moça do caixa. Quem acertou foi um menino de seis anos, que cobrou um pirulito.',
  'Era uma peneira de chá. Serviu de ralo por dois anos. O chá é que ficou sem.']);
K('ex_palavra2', 0, [{ dx: 'O palavrão errado', i: '🚪' }, 'O palavrão errado', 'Você prendeu o dedo na gaveta, em casa, sozinh{o}. O palavrão saiu na língua daqui. Você esperou o alívio, e ele não veio.',
  ['Repetir na língua de nascença', 'Saiu com tudo. A gaveta abriu.'],
  ['Ligar pra casa e contar', 'Riram, e cada um ensinou um novo. O melhor foi o da pessoa mais velha da sala.'],
  ['Ficar com o dedo na boca', 'Às quatro da manhã a palavra certa apareceu, com a voz de quem te ensinou. Você disse baixinho, pro travesseiro.']]);
K('ex_sotaque', 0, [{ dx: 'O sotaque dos dois lados', i: '🥖' }, 'Do outro lado do balcão', 'Na padaria daqui corrigiram a sua pronúncia. Você ligou pra casa pra contar, e do outro lado também corrigiram a sua pronúncia.',
  ['Pedir desculpa aos dois', 'Nas duas línguas. Nas duas, com sotaque.'],
  ['Perguntar como é que se diz', 'Cada lado ensinou do seu jeito. Você anotou os dois e agora erra com fonte.'],
  ['Dizer que é de uma ilha', 'Quiseram saber o nome da ilha. Você disse o do seu prédio. Até hoje te perguntam como está o tempo por lá.']]);
const HORA = { BR: 1, AR: 1, PT: 2, GB: 2, FR: 3, DE: 3, ES: 3, IT: 3, AO: 3, US: 4, CA: 4, MX: 5, JP: 6, KR: 6, AU: 7 };
K('ex_saudade', G => { const x = B.sys.exterior, n = x && x.nasceu ? x.nasceu(G) : null; return CF.v.comum() && n && HORA[n] !== HORA[G.country]; },
  [{ dx: 'O relógio com a hora de lá', i: '🕰️' }, 'A hora de lá', (G, c) => `Na sua cozinha tem dois relógios: o daqui e um com a hora ${c.dola}. A pilha do segundo acabou em algum dia do ano passado. Você reparou hoje.`,
    ['Descobrir quando ele parou', 'Pela poeira, em março. Você passou março inteiro sem querer saber que horas eram lá.'],
    ['Trocar a pilha', 'Ele voltou a andar. Você acertou o ponteiro sem pensar, pela hora daqui, e só notou no almoço.'],
    ['Deixar parado', c => `Parou às quatro e dez. Duas vezes por dia ele acerta aqui, e outras duas ${c.nola}.`]]);

K('kx_silencio', 0, ['O gás, a chave e o guarda-chuva', 'Hoje vocês conversaram sobre o gás, a chave e o guarda-chuva. Ontem também. Você fez a conta: faz vinte e dois dias que nesta casa toda frase termina em objeto.',
  () => `“Estamos?”, devolveu ${quem()}. A comida esfriou, foi esquentada e esfriou de novo. Vocês foram dormir às duas da manhã. A louça ficou pra quem brigasse primeiro.`,
  () => `${quem()} ligou do corredor do mercado: “A última é de que marca?”. Comprou o leite, os ovos e voltou rápido.`,
  'Passou no trigésimo primeiro dia, por causa de uma barata voadora. Vocês subiram na mesma cadeira. Lá de cima deu pra conversar.']);
K('kx_envelope', 0, [{ i: '🥣' }, 'O bolo parou na farinha', () => `Você foi fazer um bolo. No fundo da lata de farinha, a colher bateu em papel: um envelope com ${R$(P(640))} e a letra de ${quem()}, “não mexer”. O bolo já está com os ovos.`,
  () => `${quem()} não levantou os olhos. “É farinha.” Você disse que farinha não vem com elástico. “Essa vem.” No dia seguinte o envelope tinha mudado de lata.`,
  'Você pôs uma nota no meio das outras e fechou a lata. O bolo solou. Valeu como álibi.',
  'Você contou, devolveu e alisou a farinha com a mão, pra ninguém notar. No dia seguinte ela estava lisa de outro jeito.']);
K('kx_quartos', 0, [{ i: '🌙' }, 'Alguém aqui ronca', () => `“Alguém neste quarto ronca”, disse ${quem()}, no café, olhando pro pão. No quarto só dormem vocês dois. A proposta veio em seguida: um quarto pra cada um.`.replace('vocês dois', B.gpar(B.partner() || {}, 'vocês dois', 'vocês duas')),
  'Foi um descanso. Na terceira noite, dois travesseiros se cruzaram no corredor, cada um indo pro quarto do outro.',
  'A gravação tem dois roncos e, às três da manhã, uma risada. Ninguém assumiu a risada.',
  'Com o tampão, você passou a ouvir o próprio coração. Ele também ronca.']);

// ======================================================================
// DE 18 A 35
// ======================================================================
K('a_balada_open_bar', 0, [{ i: '🧊' }, 'Até acabar o gelo', (G, c) => `Festa open bar, ${R$(c.v)} na porta. No cartaz: “até o sol raiar”. Embaixo, de caneta: “ou até acabar o gelo”.`,
  'Você dançou, conversou e achou o próprio casaco na saída. No dia seguinte contou a noite pra quatro pessoas que estavam nela.',
  (c, r) => (/abacaxi/.test(r.t) ? 'Você acordou no sofá de uma família que não conhecia. Tinham te coberto. O café estava pronto, e o avô queria saber de quem você era.' : 'A luz doía, e o barulho da luz também. Você jurou que nunca mais. O juramento venceu na sexta.'),
  'Você segurou oito casacos, três celulares e uma testa. Pôs seis pessoas em casa. Elas têm certeza de que quem bebeu foi você.']);
K('ya_camping_1', 0, [{ i: '🔥' }, 'Sem sinal, sem chuveiro', '“Sem sinal, sem chuveiro, sem frescura”, escreveu alguém no grupo do feriado. Onze pessoas mandaram foguinho. Nenhuma tem barraca.',
  'Barraca, colchonete, lanterna de testa e uma panela que dobra. Você testou tudo na sala. A lanterna achou o controle remoto, que estava sumido desde o Natal.',
  (c, r, G) => `A barraca do tio é de ${G.year - 32} e está sem uma vareta. “Nunca fez falta”, disse ele, que nunca montou.`,
  'Você ficou. Às três da manhã chegou uma foto: oito pessoas dentro de um carro, de guarda-chuva aberto.']);
K('ya_vaga_falsa', 0, [{ i: '😘' }, 'O RH mandou beijo', () => `“Oi, sumid${B.o()}! Aqui é do RH. Ganhe ${R$(P(500))} por dia curtindo vídeo. Só falta a taxa de ativação, ${R$(P(150))}. Bjs.” Você nunca recebeu “bjs” de um RH.`,
  null, 'Veio o CNPJ de uma padaria. Você ligou. O pão sai às cinco, e o recrutamento, nunca.',
  se('“Curto vídeo desde criança, com férias em julho.” O RH te bloqueou sem mandar beijo. A conversa foi parar no Bobogram.', null, '“Aprovad{o}!”, respondeu o RH, e te pôs em quarenta grupos. Você passou a semana saindo de um por um, como quem apaga luz.')]);
K('a_dinamica_grupo', 0, [{ dx: 'O novelo da entrevista', i: '🧶' }, 'O novelo', 'A recrutadora sentou nove candidatos no chão, em roda, e jogou um novelo. “Se você fosse uma coisa da cozinha, qual seria?” O novelo veio parar na sua mão.',
  ['Panela de pressão: eu aviso antes', (c, r) => (/segunda fase/.test(r.t) ? 'Ela repetiu a frase baixinho e escreveu alguma coisa. Te chamaram pra segunda fase. Você passou a noite chiando.' : 'Já tinham dito panela de pressão duas vezes. Na terceira, ninguém levou susto.')],
  ['Aquela gaveta que ninguém sabe o que tem', { b: '“Continua”, pediu ela. Você falou da pilha, do elástico e do parafuso importante. Marcaram outra conversa.', m: 'Ela perguntou o que tinha na gaveta. Você não tinha pensado nisso. Ficaram os nove olhando pro novelo.' }],
  'Você saiu sem pisar na lã e comprou um pastel. No balcão, ninguém quis saber que salgado você seria.']);
K('a_app_encontro', 0, [{ i: '🐕' }, 'Cinco fotos', 'Deu match no Bobinder. São cinco fotos: de óculos escuros, de costas, num barco, com um golden e no meio de um grupo de onze. Vocês marcaram de sair.',
  se(() => `Era a pessoa do canto esquerdo, de boné. ${nm('namorado', 'Ela')} pediu batata frita e dividiu sem contar. Quando vocês olharam em volta, as cadeiras já estavam em cima das mesas.`, r => `Veio a pessoa do barco, com três horas de barco pra contar. Na hora da conta, foi atender o marinheiro. Os ${din(r)} ficaram com você, em terra.`, 'Era a pessoa do golden. Falou dele no couvert, mostrou foto dele e foi embora cedo por causa dele. Você voltou pra casa querendo um cachorro.'),
  se(() => `Vocês erraram de sala e viram um filme de bicho que fala, no meio de trinta crianças. ${nm('namorado', 'A pessoa')} chorou mais alto que todas. Já tem outro marcado.`, null, 'Três horas de filme, sem intervalo. Quando a luz acendeu, a poltrona do lado estava vazia e morna.'),
  se(() => `${nm('namorado', 'A pessoa')} apareceu às 4h50, de lanterna na testa e com café pra dois. Vocês viram o sol nascer sem dizer nada. Quem acorda a essa hora por você merece um segundo encontro, mais tarde.`, null, 'Às 4h58 chegou uma foto de travesseiro. Você foi assim mesmo e respondeu com uma foto do sol. Nunca mais se falaram. Foi uma troca bonita.')]);

// ======================================================================
// BICHO NA RUA (pets2.js)
// ======================================================================
K('pt_doacao_abrigo', 0, [{ i: '🥣' }, 'Oitenta tigelas', 'O abrigo do bairro postou uma foto: oitenta tigelas vazias, em fila, e oitenta cachorros sentados atrás, cada um na sua. Ninguém ensinou.',
  se(r => `Você mandou ${din(r)} em ração. Na foto de sexta, as oitenta tigelas continuam vazias, agora por outro motivo.`, null, 'Faltou dinheiro. Você levou jornal velho, um saco de arroz e um cobertor. Um deles escolheu o cobertor e não deixa ninguém lavar.'),
  'Você deu banho em doze. O décimo terceiro já estava limpo: tinha entrado na fila pela conversa.',
  'Você compartilhou. A sua tia viu, doou e compartilhou com a legenda “aprendam”. Ninguém sabe com quem era.']);
K('pt_passarinho', 0, [{ i: '🚶' }, 'Pedindo carona', 'Tem um passarinho parado no meio da calçada, com uma asa pra fora, como quem pede carona. As pessoas desviam. Ele olha uma por uma.',
  'A bióloga anotou: sabiá, asa esquerda, mau humor. Um mês depois mandaram o vídeo da soltura. Ele não olhou pra trás. Você olhou umas quarenta vezes.',
  se('Ele morou nove dias numa caixa de sapato 42, com papinha de duas em duas horas. No décimo foi até o varal, depois até o muro, depois até não dar mais pra ver.', null, 'No segundo dia ele parou de comer, e você correu com a caixa pro centro de reabilitação. Lá ele comeu na mão de outra pessoa. Doeu um pouco e deu certo.'),
  () => `Ele não cantou. Nem um pio, em onze dias. No décimo segundo bateu a fiscalização, que levou o passarinho e deixou um sermão${B.age() < 18 ? ' pra casa inteira' : ' e uma multa'}.`]);
K('pt_vizinho_viaja', 0, [{ i: '🛍️' }, 'Florzinha', 'O vizinho vai viajar e quer deixar a cachorra com você. Ela se chama Florzinha, pesa cinquenta quilos, usa coleira de tachas e tem medo de sacola plástica.',
  (c, r) => `Você cobrou ${din(r)}. Florzinha dormiu a semana inteira no banheiro, com a luz acesa. Você também, porque ela pediu.`,
  () => `Vocês passearam todo dia, por um caminho sem sacola. O vizinho trouxe ${B.age() < 18 ? 'uma caixa de bombom' : 'uma cachaça artesanal'} e contou que ela nunca tinha chegado até a esquina.`,
  'Você espirrou. Florzinha levou um susto e se escondeu atrás do vizinho, até onde coube. Ficou com a sogra dele, que não espirra.']);
K('pt_perdido_achado', 0, [{ i: '🍮' }, 'Eu fujo', 'Um cachorrinho atravessou a avenida na faixa, sozinho, no verde, e sentou do seu lado. Na plaquinha: “Meu nome é Pudim. Eu fujo. Liga pra gente”. E um telefone.',
  (c, r) => `“De novo?”, disse a voz. Chegaram em dez minutos, com a coleira reserva e ${din(r)} num envelope que já estava pronto.`,
  se('Em uma hora, seiscentas pessoas comentaram que já tinham devolvido o Pudim. A família passou pra buscar e agradeceu a todas pelo nome.', null, 'Ninguém respondeu no grupo. Aí você virou a plaquinha e ligou, como ela pedia desde o começo.'),
  'Ele ficou uma semana e fugiu. Você saiu pra colar cartaz e colou o seu por cima do cartaz da família. Devolveu o Pudim com cola na mão.']);
K('pt_feira_adocao', 0, [{ i: '🐾' }, 'O cercado da sombra', 'Feira de adoção no parque. Trinta filhotes pulam, latem e vendem o próprio peixe. No último cercado, na sombra, um cachorro velho de focinho branco não está vendendo nada.',
  () => `${nm('pet', 'O filhote')} roeu o cadarço, a guia e o papel da adoção. Pelo papel que sobrou, você é “responsável pelo ani”.`, null,
  (c, r) => { const p = /amizade com/.test(r.t) && ult('amigo'); return `Você passou o dia de colete, apresentando cachorro pra gente. Doze foram pra casa.${p ? ` Na hora de dobrar as grades, você já ria das piadas de ${F(p)}, que segurava a outra ponta.` : ' O décimo terceiro foi atrás do carro até a esquina, e você também, com o olho.'}`; },
  'Você fez carinho em trinta e um. O velho deitou a cabeça na sua mão e fechou o olho, sem pedir nada. Foi o mais difícil de largar.']);
K('pt_galinha', 0, [{ i: '👜', q: () => CF.v.comum() && B.age() <= 60 }, 'Na sacola', 'A sua tia do interior chegou com uma galinha numa sacola de pano, só a cabeça pra fora. “É pra canja”, disse a tia. A galinha olhou pra você, como quem pergunta se ouviu direito.',
  'Mafalda ficou com o sofá, o seu chinelo e a novela das nove. A tia jantou sopa de legumes e não comentou.',
  'A galinha voltou pro sítio na mesma sacola, agora no banco da frente. A tia manda foto todo mês. Nas últimas, as outras andam em fila atrás dela.',
  'Veio meia calabresa, meia portuguesa. A galinha ficou na mesa até o fim, numa cadeira, e foi embora com a tia, viva e muito bem-educada.']);
K('pt_gato_adota', 0, [{ i: '🐀' }, 'A mudança', 'O gato laranja da rua entrou pela sua janela, como sempre. Comeu, como sempre. Só que hoje trouxe um rato de pelúcia sem rabo e pôs em cima da sua cama.',
  () => `Era a mudança inteira. ${nm('pet', 'Ele')} dorme do lado da parede. Você, onde sobra.`,
  se(() => `Você bateu em onze portas com ele no colo. Em nenhuma ele quis descer. ${nm('pet', 'Ele')} agora tem vacina e travesseiro.`, null, 'Ele tem dono, na rua de trás, e outro nome. Ficou combinado: semana lá, fim de semana aqui. O rato viaja junto.'),
  'Ele sentou do lado de fora, com o rato na boca. Você durou quatro minutos. Teimoso entrou sem olhar pra você.']);
K('a_gato_bueiro', 0, [{ i: '🕳️' }, 'O bueiro está reclamando', 'O bueiro da frente da sua casa está miando. Você chegou perto, e ele parou. Você se afastou, e ele continuou, em tom de cobrança.',
  () => `Foram uma vassoura, uma corda e uma sardinha. ${nm('pet', 'O gato')} subiu pela sardinha, olhou a sua casa de cima a baixo e entrou na frente.`,
  'Saiu de lá um gato cinza que, depois do banho, era branco. Ficou com a vizinha. Ela reclama dele todo dia, com ele no colo.',
  'Você entrou e aumentou a televisão. Às duas da manhã o miado parou. Foi aí que você não dormiu mais.']);
K('s_viralata_1', 0, [{ i: '🥖' }, 'Vocês estão juntos?', 'Tem um cachorro caramelo do seu lado na fila da padaria. Estava na do mercado também. A moça do caixa perguntou se vocês estavam juntos, e ele olhou pra você, esperando a resposta.',
  'Ele cheirou os quartos, experimentou o sofá e deitou no meio do corredor. Desde então, todo mundo nesta casa passa por cima do Caramelo.',
  'Você passou a andar com ração no bolso. Ele passou a dormir no seu capacho e já recebeu duas encomendas.',
  'Ele foi. Parou na esquina, olhou, e foi de novo. No dia seguinte a moça do caixa perguntou por ele.']);

// ======================================================================
// NA RUA E EM CASA
// ======================================================================
K('rz_galo', 0, [{ i: '🎟️' }, 'O primeiro prêmio', 'O vizinho ganhou um galo numa rifa. Desde segunda ele canta às 3h, às 3h10 e às 3h20. É igual a despertador, só que ninguém acha o botão.',
  se('O vizinho também não dormia. Deu a ideia de cobrir o galinheiro com uma manta, e agora, pro galo, amanhece às oito. Você ganhou uma dúzia de ovos e uma manta.', null, 'O vizinho abriu a porta de pijama, com mais olheira do que você. Explicou que o galo foi o primeiro prêmio da rifa. O segundo eram dois galos.'),
  se('O vídeo correu o mundo. Do outro lado do planeta, onde 3h é o meio da tarde, um rapaz escreveu pedindo mais.', null, 'Foram doze visualizações. Onze são suas, tentando ver onde ele respira.'),
  'Às 3h30 você já correu, leu e tomou banho. Às nove da noite, no meio de uma frase, dorme. Seus amigos aprenderam a terminar as frases.',
  (c, r) => (/sanduíche/.test(r.t) ? 'Um travesseiro embaixo e dois em cima. Você acordou com a cara quadrada e oito horas de sono.' : 'Travesseiro abafa trânsito, chuva e vizinho. Galo, não. Você passou o ano bocejando antes do almoço.')]);
K('rz_chas', 0, [{ i: '🤧' }, 'Um espirro', 'Você espirrou uma vez. Em dez minutos tinha na mesa boldo, alho com mel, limão com gengibre e uma garrafa sem rótulo que “era da sua bisavó”.',
  se('O resfriado foi embora no meio da terceira xícara e não deixou endereço.', 'O resfriado passou. O que veio no lugar ficou entre você, o boldo e o banheiro, e durou o dia inteiro.'),
  'Funcionou. Durante uma semana, falaram com você de longe e por escrito.',
  'A médica escreveu “repouso” e perguntou, baixinho, como era aquele de gengibre. A mãe dela anda com tosse.',
  'Você dormiu de meia, com pomada até o pescoço e três cobertores, no calor. Acordou curad{o}. O lençol nunca mais foi só um lençol.']);
K('rz_falta_luz', 0, [{ i: '👞' }, 'Um “NÃO” só', 'Último capítulo da novela. A porta abriu, a câmera foi subindo pelo sapato de quem matou o vilão, e acabou a luz. Do bairro inteiro subiu um “NÃO” só.',
  se('Você viu numa tela do tamanho de um biscoito, com 1% de bateria. Foi a governanta. Você contou pra rua, da janela, com as pausas certas.', 'A bateria acabou no joelho do assassino. Podia ser joelho de qualquer um.'),
  'Sua tia narrou pelo telefone, com pausa pros comerciais. Quando chegou no nome, mandou você adivinhar primeiro.',
  se('Vinte e três pessoas num sofá de três lugares. Quando apareceu o rosto, o vizinho do gerador disse “eu sabia”. Ele diz isso desde o primeiro capítulo, de cada personagem.', 'O diesel acabou na altura do cinto. Vinte e três pessoas olharam pra você, que chegou por último.'),
  se('A sua versão tinha um irmão gêmeo e um testamento. Na reprise, teve gente desligando a TV: preferia a outra.', 'Você disse que foi a vovó da novela. A vizinha, que é a cara dela, parou de te cumprimentar.')]);
K('rz_gas_acabou', 0, [{ i: '🫘' }, 'A dez minutos', 'A chama do fogão ficou azul, ficou baixinha e se despediu. Na panela, o feijão está a dez minutos de ser feijão.',
  'O moço subiu com o botijão no ombro, trocou, testou com sabão e provou o feijão. “Falta louro”, disse, e foi embora com a musiquinha.',
  se('A vizinha acabou de cozinhar o feijão e acrescentou uma coisa que não disse o que era. Você já ofereceu dinheiro, amizade e um botijão. Ela não conta.', null, 'A vizinha cedeu a boca de trás e ficou do lado, de braço cruzado, dizendo “ah, você faz assim”. Disse isso seis vezes.'),
  se('Você passou tudo pras suas panelas e ainda sujou um pouco o fogão. Pediram a receita. Você disse que é de família. De alguma, é.', 'Estava linda a travessa, com o molhinho do restaurante esquecido na borda. Ninguém disse nada. O molhinho passou de mão em mão.'),
  se('Três tijolos, um pouco de lenha e paciência. O feijão ficou tão bom que o botijão novo passou uma semana de enfeite.', 'A fumaça chegou na casa do vizinho antes do cheiro. Vieram os bombeiros, que olharam a panela, tiraram o capacete e perguntaram se tinha farinha.')]);
K('rz_pix_engano', 0, [{ i: '👵' }, 'O remédio da vó', (G, c) => `“Oi! Mandei ${R$(c.v)} pra sua chave SEM QUERER!! É do remédio da minha vó 😭 Devolve nessa OUTRA chave?” Veio um comprovante. O banco se chama Banco Banco.`,
  (c, r) => `Você mandou ${din(r)}. No extrato, só saiu: nunca tinha entrado nada. A vó, ao que consta, passa bem.`,
  'No extrato, nada. Você respondeu que devia ter caído na conta da pessoa mesmo, e que ela desse uma olhada. Ela foi olhar.',
  'Você disse que só devolvia pelo botão do banco. Veio um “deixa” e, logo depois, um coração. Devia ser pra outra vítima.',
  'Veio um áudio de sete minutos, em prantos. No minuto cinco, a vó do remédio gritou lá do fundo que o almoço estava na mesa.']);
K('rz_boi_estrada', 0, [{ i: '🌽' }, 'Deitado', 'Tem um boi deitado na estrada. Atrás dele já estão onze carros, um ônibus e um vendedor de milho, que chegou antes de todo mundo.',
  'Você buzinou, e ele mexeu uma orelha. A fila inteira buzinou, e ele mexeu a outra.',
  se('Você agachou e explicou a situação. O boi levantou, pensou e saiu pelo acostamento. O dono viu da cerca e te deu um queijo, sem perguntar o que você tinha dito.', null, 'Você explicou que todo mundo ali tinha compromisso. Ele apoiou a cabeça no seu colo. A fila andou pelo acostamento, e você ficou.'),
  'Foi uma hora e quarenta. Você conheceu a família do carro da frente, comeu dois milhos e foi convidad{o} pra um batizado.',
  '“Ele sabe”, narrou você, em voz baixa, por onze minutos. Muita gente que nunca viu estrada assistiu até o fim. O boi não mudou de posição.']);
K('rz_ubobo_cardapio', 0, [{ i: '🪞' }, 'Pelo espelho', () => `O motorista do Ubobo perguntou, pelo espelho: “A viagem hoje vai ser com futebol, com a minha ex-mulher ou com a verdade sobre os pombos? Calado são ${R$(P(3))} a mais”.`,
  se('Mesmo time, mesma final perdida, mesma raiva do mesmo juiz. Vocês passaram da sua rua, e ninguém avisou.', 'Ele perguntou o seu time. O carro encostou com muita calma, duas quadras antes. “Daqui é pertinho.”'),
  'Ela ficou com a casa, e ele, com o papagaio, que só fala o nome dela. Você pediu pra dar mais uma volta no quarteirão.',
  'Você desceu rindo. Na calçada tinha um pombo. Ele piscou um olho de cada vez.',
  'Foram vinte minutos sem uma palavra. No último semáforo ele suspirou fundo, e você passou o dia querendo saber.']);
K('rz_cartorio', 0, [{ i: '🎫' }, 'Senha 84', 'Cartório. A sua senha é a 84, e o painel está no 12. A moça do guichê avisou a sala inteira: “Quem não tem a cópia da cópia já pode ir levantando”. Levantaram dezesseis.',
  (c, r) => `Foram três idas e ${din(r)} em carimbo. No fim, leram o documento em voz alta. Era você mesm${B.o()}.`,
  se('Você perguntou, com calma, quem tinha autenticado a primeira cópia do mundo. Ela pensou. O colega pensou. Carimbaram, pra encerrar o assunto.', 'Você tinha razão nos quatro argumentos. Ela concordou com os quatro e chamou a 85.'),
  se('Ela comeu um pedaço e carimbou. Comeu outro e carimbou. Mais uma fatia e você saía com escritura.', null, 'Ela guardou o bolo na gaveta e pediu a receita em duas vias, com firma reconhecida.'),
  'Você foi embora sem o documento. Faz tempo, e ninguém pediu. Às vezes você sonha com o número 84.']);
K('rz_reveillon', 0, [{ i: '📜' }, 'A letra miúda', 'Faltam dez minutos pra meia-noite, há quarenta minutos. A tia distribuiu as simpatias por escrito, com letra miúda no verso. Só ela leu o verso.',
  se(null, 'Na quinta onda você caiu. O mar levou o chinelo, uma pulseira e dois pedidos que ainda não estavam prontos.', 'Sete ondas, sete pedidos. A sexta veio pequena, e você pediu uma coisa pequena: achar o chinelo. Estava lá.'),
  'Doze uvas, doze badaladas. A nona tinha caroço. Setembro que se cuide.',
  se(r => `Em fevereiro, procurando a semente, você achou ${din(r)} numa divisória da carteira que nunca tinha aberto.`, null, 'Dinheiro, nenhum. A semente manchou o documento, bem na foto. Agora você está de batom em tudo que é portaria.'),
  (c, r) => (/amarelo/.test(r.t) ? 'Você foi de amarelo, da meia ao chapéu, pra chamar dinheiro. Três pessoas te pediram informação e uma te pediu o cardápio.' : 'Você foi de vermelho, pra chamar amor. Veio um pernilongo, que ficou até as quatro e não ligou no dia seguinte.')]);
K('rz_carnaval_fora', 0, [{ i: '🧣' }, 'Fevereiro em julho', 'É julho, e a cidade resolveu que é Carnaval. O trio elétrico já está na avenida. O cantor está de cachecol.',
  se('Você pulou seis horas. Perdeu a voz, um tênis e a noção do mês. Acordou procurando o calendário.', null, 'O abadá não cabia no orçamento. Você ficou do lado de fora da corda e ouviu a mesma música, as mesmas quarenta vezes.'),
  'Você foi sem corda e com o casaco amarrado na cintura. Foram seis horas e trinta pisões. Um deles pediu desculpa e te fez companhia até a esquina.',
  (c, r) => `Água ninguém queria. Você encheu o isopor de café e fez ${din(r)}. Dançou nos intervalos, com a garrafa térmica no ombro.`,
  'O trio passou três vezes na sua porta. Na terceira você já sabia a coreografia e fez da janela, de pantufa.']);
K('a_pato', 0, [{ i: '🪧' }, 'Não alimente o pato', 'No parque tem uma placa: “Não alimente o pato”. No singular. Ele está embaixo da placa, olhando pra você.',
  (c, r) => (/views/.test(r.t) ? 'Alguém filmou. Dois milhões de pessoas viram você perder uma corrida pra um pato.' : 'Você subiu num banco. Ele deu três voltas, sentou e esperou. Quando escureceu, foi embora sem pressa. Sabe onde você caminha.'),
  se('Você não piscou. Ele também não, mas pato pisca de lado, e você viu. Foi embora andando, pra não parecer que ia.', 'Você piscou. Foram três bicadas, na frente de uma excursão de escola.'),
  se('Ele leu a placa, olhou pros lados e comeu. Agora te espera no portão, longe da placa.', null, 'Ele comeu o pão, comeu o saco do pão e continuou vindo. A placa era pra sua proteção.')]);
K('a_abducao', 0, [{ i: '🛸' }, 'Cinco minutinhos', 'Você vinha a pé pra casa quando os postes da rua se apagaram, menos um, que desceu. De dentro dele saiu uma voz: “Pesquisa rápida, humano. Cinco minutinhos. Tem biscoito”.',
  'Quiseram saber, de zero a dez, o quanto você recomenda a Terra. Você disse sete e explicou. Eles ficaram duas horas anotando a explicação. O biscoito era de maisena.',
  (c, r) => (/borrada/.test(r.t) ? 'Na foto saíram você, de olho fechado, e um clarão. Um programa de madrugada te chamou pra explicar o clarão.' : 'Eles toparam. Só que um piscava sempre, e com nove olhos isso demora. Depois da décima tentativa, foram embora.'),
  'Você correu três quilômetros e só parou na padaria. Era o moço da companhia de luz, no alto do caminhão, com uma pesquisa de satisfação.']);
K('a_corrida_rua', 0, [{ i: '🎽' }, 'Número 4.312', 'Você descobriu que ia correr dez quilômetros quando o número de peito chegou pelo correio. É o 4.312. Seus amigos já estão no grupo “Os Queridos do Asfalto”.',
  'Você treinou quatro meses e passou da linha chorando. A medalha fica na sala, no caminho de qualquer visita. Teve gente que veio ler o medidor e soube do seu tempo.',
  se(null, 'No terceiro quilômetro você sentou no meio-fio. Voltou de ambulância, na frente de todo mundo, e de sirene. Foi o melhor tempo do grupo.', 'Você correu quatro e andou seis. No fim, ultrapassou um senhor de oitenta anos. Ele deixou.'),
  'Você pegou a camiseta, a banana e uma foto na largada. Na foto, parece que você vai.']);
K('cr_bilhete', 0, [{ i: '🎩' }, 'O homem do chapéu', (G, c) => `Na porta da lotérica, um senhor de chapéu segura um bilhete da Bobo-Sena com as duas mãos. “Deu o meu número, ${B.g('meu filho', 'minha filha')}, e eu sem documento. Por ${R$(c.v)} ele é seu, e você saca ${R$(c.big)}.” Uma senhora que ninguém chamou conferiu e disse: “Virgem Maria”.`,
  se(null, 'Na lotérica, a moça chamou a colega, e a colega chamou o gerente. Queriam ver de perto: o bilhete era do ano em que a loja abriu. Lá fora, o senhor já estava com outro chapéu.'),
  'Você desejou boa sorte. Três passos depois ouviu tudo de novo, com a mesma emoção na mesma sílaba.',
  se('A viatura encostou. “Boa tarde, seu Valdir. Boa tarde, dona Cida.” Eles já sabiam em que banco sentar.', null, 'Quando a polícia chegou, só tinha o chapéu, no chão, virado pra cima. Alguém já tinha posto uma moeda.'),
  se(r => `Você chorou, contou que também tinha um bilhete premiado e trocou o seu pelo dele, com ${din(r)} de volta. O seu era do estacionamento.`, null, 'No meio da sua história, a senhora tossiu. “Meu bem, essa fui eu que inventei.” Te pagaram um caldo de cana.')]);
K('cr_ladrao_trapalhao', 0, [{ i: '👟' }, 'Uma perna na janela', 'São três da manhã, e tem uma perna na janela da sua cozinha. De tênis, balançando. Do lado de fora, uma voz pergunta, com educação, se tem alguém em casa pra empurrar.',
  'Vieram dois policiais e um bombeiro. Um empurrou, outro puxou, e o terceiro ficou com o tênis na mão. O ladrão pediu pra falarem baixo, que a rua acorda cedo.',
  se('Ele tomou duas xícaras e contou que entala desde menino. Um mês depois chegou um cartão: abriu uma confeitaria, com porta larga.', 'Você empurrou, passou um café e foi buscar o açúcar. Quando voltou, a xícara estava lavada, e a torradeira tinha ido embora com ele.'),
  'A foto era só a perna, contra a luz. Três vizinhos reconheceram o tênis. Era deles.']);
K('gr_ninguem_parava', 0, [{ dx: 'As laranjas na chuva', i: '🍊' }, 'Ladeira abaixo', 'No meio da chuva, a sacola de um senhor arrebentou. Vinte laranjas descem a ladeira, cada uma no seu ritmo. As pessoas levantam o pé pra elas passarem.',
  (c, r) => `Você pegou dezenove. A vigésima vocês acompanharam com o olho até a esquina. Ele te deu três, molhadas, e foi embora contando as outras.${cauda(r, /bala de goma\./)}`,
  'Você levantou o pé também. De noite descascou uma laranja e deixou metade no prato.']);
K('gr_fatura', 0, [{ i: '🔮' }, 'Quatro páginas', (G, c) => `A fatura do cartão veio com quatro páginas. Você reconheceu o mercado, a farmácia e mais nada. São ${c.n} assinaturas, e uma delas é de horóscopo pra gato.`,
  (c, r) => `Você passou a tarde no telefone, ouvindo flauta, e cancelou uma por uma. No fim do ano tinham sobrado ${din(r)}.${cauda(r, /economizou R\$ [\d.,]+(?: (?:tri|mi|bi))?\.(?!\d)/)}`,
  (c, r) => `Você assinou um clube de sabonetes. O primeiro chegou partido no meio. Pelas contas do clube, são dois.${cauda(r, /renováveis\./)}`,
  'Você fechou o aplicativo do banco. Ele mandou uma notificação: “Sentimos a sua falta”. Deve ser cobrado também.']);
K('gr_esquema', 0, [{ i: '👀' }, 'Sem risco', 'Um conhecido tem quarenta ingressos de um show esgotado e um plano pra eles. Disse “sem risco” quatro vezes. Na terceira, olhou pra trás.',
  se(null, 'O primeiro interessado perguntou o preço, o setor e o seu nome completo. Era fiscal. Você devolveu os ingressos e ouviu o resto sentad{o}.', r => `Acabou em duas horas. Você saiu com ${din(r)} e uma voz de vendedor que te assustou um pouco.${cauda(r, /perigoso\./)}`),
  'Ele te chamou de careta. Meia hora depois mandou mensagem, querendo saber se você conhecia advogado.']);
K('cr_seguranca', 0, [{ i: '🍱' }, 'A mesma vitrine', 'Você está de capuz, na frente de uma vitrine de enxoval. Do seu lado, o segurança do shopping olha a mesma vitrine. Olhou a de sapato também. Ele quer saber o que tem nessa mochila enorme. Tem marmita.',
  'Ele olhou a marmita, olhou o relógio e suspirou. Vocês comeram na escada de emergência. O ovo foi dividido com muita precisão.',
  se(r => `A gerência pediu desculpa por escrito, com um vale de ${din(r)}. O segurança foi junto escolher. Já conhecia o seu gosto.`, null, 'A gerência estava em reunião. Quando você saiu da sala, eram dois. O segundo tinha vindo ver se era verdade.'), null]);
K('s_vidente_1', 0, [{ i: '🧻' }, 'Abre na terça', 'Na feira, uma senhora de turbante roxo te deu um guardanapo dobrado. “Madame Clotilde. Abre na terça.” Na terça você pisou num chiclete e lembrou do guardanapo. Estava escrito: “menta”. Era.',
  (c, r) => `Ela virou uma carta: um envelope. Virou outra: um homem de bigode. No dia seguinte o carteiro trouxe uma restituição de ${din(r)}. Na outra semana ele raspou o bigode, sem explicar.`,
  'Você deu a volta por três ruas. Ela estava na quarta, num banquinho, com um guardanapo pronto: “atrasou”.',
  'Na outra semana você pisou num de tutti-frutti. Foi reler o guardanapo, por garantia. O verso estava em branco. Você ficou um pouco decepcionad{o}.']);

// ======================================================================
// DATAS (events/holidays.js)
// ======================================================================
K('hol_namor_solteiro', 0, [{ i: '🕯️' }, 'Mesa pra um', 'Dia dos Namorados. O restaurante da esquina pôs uma vela em cada mesa e tirou a segunda cadeira da sua, sem você pedir.',
  se(() => `Nos dois perfis estava escrito “só olhando”. O café com ${nm('namorado', 'essa pessoa')} durou cinco horas, e vocês continuam olhando.`, null, 'Seu encontro trouxe uma apresentação sobre aluguel de temporada. Você pediu a conta no slide nove.'),
  () => { const a = ult('amigo'); return a && B.npcs('ex').length ? `Na entrada, cada um escrevia no crachá o nome do ex. Você e ${F(a)} tinham escrito o mesmo. Ficaram até o fim, comparando.` : null; },
  'Você jantou em casa. O pote de sorvete dizia “serve duas pessoas”. Você repetiu, e ficou certo.',
  se(r => `${r.t.split(' respondeu')[0]} respondeu em dois minutos, com ponto final e tudo. Às dez vocês já tinham voltado. A família ainda tinha a foto na estante.`, r => `${r.t.split(' respondeu')[0]} respondeu: “Oi! Quem fala?”. O que doeu foi o ponto de exclamação.`)]);
K('hol_pascoa_ovo', 0, [{ i: '🍫' }, 'O ar de dentro', () => `Páscoa. O ovo de 300 gramas custa ${R$(P(130))}. A barra, com o mesmo chocolate, ${R$(P(18))}. A diferença é o ar de dentro, que deve ser importado.`,
  'Vieram um chaveiro, dois laços e uma cinta de papelão. O chocolate acabou antes de você achar o lixo.',
  'Foram duas barras, sem laço. Você embrulhou uma, escondeu e se deu ao trabalho de procurar.',
  se(r => `Encomendaram um, depois onze. No domingo você entregou o último, de avental, com ${din(r)} no bolso.`, null, 'O ovo saiu da forma em quatro estados diferentes. Foi servido de colher mesmo. Ninguém deixou nada.'),
  'Um pedacinho em cada casa. Na quarta visita você já escolhia o recheio.']);
K('hol_mentira', 0, [{ i: '🧂' }, 'O açúcar', 'Primeiro de abril. No café da manhã, ninguém passou o açúcar sem provar antes.',
  (c, r) => (/loteria/.test(r.t) ? `Você anunciou que ia morar sozinh${B.o()}, e já. Ajudaram a fazer a mala.` : 'Você jurou que tinha um jacaré na pia. Foram todos ver, com vassoura. Quando voltaram, não tinha jacaré nem pudim.'),
  'Você não acreditou no bom-dia, no troco nem na campainha. Era uma encomenda. Voltou pro depósito.',
  'Você contou a coisa mais verdadeira que já te aconteceu. Riram muito e pediram outra.']);
K('hol_maes_presente', 0, [{ i: '🛍️' }, 'Não precisa de nada', (G, c) => `“Não precisa me dar nada, não”, disse ${F(c.m)}, sua mãe, sobre o Dia das Mães. Disse isso duas vezes. Na segunda, olhou pra vitrine.`,
  se('Ela disse que não precisava. Em um mês, já tinha posto na air fryer batata, bolo, pão velho e um pano de prato.', null, '“Olha, pra cozinha”, ela disse, com o sorriso que usa pra dentista.'),
  'Ela voltou do spa com vocabulário novo. Passou a semana dizendo “respira” pra geladeira.',
  'Ela leu em pé, sentou e leu de novo. O cartão mora na carteira dela, na frente do documento.',
  se('Às sete, na bandeja. Ela tinha acordado às cinco e ficou fingindo que dormia, pra não estragar.', null, 'O pão queimou, o alarme tocou e o café foi na colcha. Ela riu até chorar e fez outro café. Pra você.'),
  se('Ela provou, parou e provou de novo. “Quem te ensinou?” Tinha sido ela.', null, 'Ela comeu tudo, elogiou tudo e bebeu quatro copos de água.')]);
K('hol_rev_metas', 0, [{ i: '📒' }, 'A lista do ano passado', 'Véspera de ano novo. Você abriu o caderno pra escrever as metas e achou a lista do ano passado. Está novinha.',
  se('Você foi o ano inteiro. Na recepção já sabem o seu nome e o dia da semana em que você inventa desculpa.', null, r => `O plano anual custou ${din(r)}. Você foi três vezes: conhecer, levar o atestado e buscar a garrafinha.`),
  se('Você estudou todo dia. Agora entende letra de música em inglês, e gostava mais antes.', null, 'Você parou na lição quatro. Sabe dizer que o livro está em cima da mesa. Falta alguém perguntar.'),
  se(r => `Sobraram ${din(r)} no fim do ano. Você abriu o saldo três vezes, só pra olhar.`, null, 'Você guardou muito bem guardado. Em fevereiro, o Carnaval achou.'),
  'A folha ficou em branco. Foi a primeira lista que você cumpriu inteira.']);

// ======================================================================
// DEPOIS DOS 65 (avos_cenas.js)
// ======================================================================
K('vh_pelada', 0, [{ i: '⚽' }, 'Duas regras', 'Futebol dos setenta. O regulamento tem duas linhas: é proibido correr e é proibido cair. Último minuto, 1 a 1, e a bola parou no seu pé, esperando você decidir.',
  'Você correu quatro passos. Foi gol, foi anulado e foi vermelho, nessa ordem. O juiz levantou o cartão com uma mão e bateu palma na perna com a outra.',
  se('Você foi andando, o goleiro veio andando, e deu tempo de um cumprimentar o outro. A bola passou no meio do aperto de mão.', null, 'O goleiro chegou antes, pisou na bola e perguntou do seu joelho. Vocês ficaram conversando. O jogo acabou em volta.'),
  'Seu Lindolfo tem setenta e nove anos e nunca tinha feito um. Chutou de olho fechado e abriu no barulho. O time correu pra abraçar, e o juiz correu atrás, distribuindo cartão.']);
K('vh_receita', 0, [{ i: '🥄' }, 'Receita da casa', 'Você provou o bolo da padaria nova e já conhecia o bolo. A rachadura em cima, o furo no meio, a colher de canela que ninguém põe. “É receita da casa”, disse a moça. É. Da sua.',
  se(r => `Foram trinta vizinhos de olho vendado. Vinte e nove acertaram qual era o seu, e o outro estava gripado. O padeiro pagou ${din(r)} e trocou a placa: agora o bolo tem o seu nome.`, null, 'Deu empate. O padeiro chorou: nunca tinha chegado tão perto. Você voltou com um avental de presente e uma dúvida.'),
  (c, r) => `“E quem te recomendou?” “O bolo.” Toda quinta você entra pelos fundos às seis e faz doze. No ano, foram ${din(r)}.`,
  (c, r) => `Foi ${(r.t.match(/^Foi (.+?), que/) || [0, 'a sua antiga vizinha'])[1]}. A receita saiu por seis meses de pão. Você chegou ${B.g('bravo', 'brava')}, provou o pão, sentou e pediu manteiga.`]);
K('vh_oculos', 0, ['Lendo placa', 'Você pôs os óculos novos e voltou pra casa lendo todas as placas em voz alta, até as de aluguel. Em casa, a primeira coisa que leu foi o próprio rosto, no espelho do corredor.',
  'Tinha mais gente ali do que você lembrava. A testa era da sua mãe. A ruga do lado da boca era sua, e você sabia de que ano.',
  'Você limpou até o que era sombra. Foram seis horas e quatro baldes. De noite tirou os óculos, e a casa ficou bonita outra vez.',
  'Eles moram na janela, presos num barbante. O resto do mundo segue borrado, e está ótimo assim. O casal de passarinhos do fio, você descobriu, são três.']);
K('vh_quatro', 0, [{ i: '☕' }, 'A xícara do outro lado', 'Quatro da manhã, e você de pé, sem motivo. Foi até a janela conferir se era só com você. No prédio da frente acendeu uma luz, depois outra. Alguém de pijama listrado te deu bom-dia com a xícara.',
  () => { const p = ult('amigo'); return `Você respondeu com a sua. Fizeram isso um inverno inteiro, sem uma palavra. Um dia, na farmácia, alguém pediu o mesmo remédio que você e levantou a caixinha. Era ${p ? B.name(p) : 'o pijama listrado'}.`; },
  'A rua das quatro é outra cidade. Tinha o padeiro, uma enfermeira de tênis e um cachorro com hora marcada. Te deram o primeiro pão. Ele mal sabia que era pão.',
  'Você pôs uma cadeira na janela e um livro no colo. Dezenove livros depois, continua sem saber por que acorda às quatro. Parou de perguntar.']);
K('vh_fila', 0, [{ i: '🔨' }, 'Leilão', () => `Fila preferencial, senha 14. Um rapaz de gravata ofereceu ${R$(P(80))} pelo seu lugar. O de trás cobriu: ${R$(P(110))}. Virou leilão. Você só queria reconhecer uma firma.`,
  (c, r) => `Você levou cadeira, café e uma tabela: banco é um preço, cartório é outro. No fim do ano eram ${din(r)} e uma cadeira melhor.`,
  'Você deu o lugar pra moça do bebê. Ela deu o dela pra uma grávida, que deu pra um senhor de bengala. Vinte minutos depois, a senha 14 voltou pra sua mão.',
  'Você perguntou um por um e refez a fila. Quem só tinha uma dúvida resolveu com quem estava do lado e foi embora. O gerente apareceu com um colete do seu tamanho.']);
K('vh_trote', 0, [{ i: '📻' }, 'Qual é a música?', 'Sexta, sete da noite, telefone. “Aqui é da rádio! Se cantar, ganha!” São três adolescentes, e dois estão mordendo a almofada. Você passava esse mesmo trote, com telefone de disco.',
  'Você cantou inteira, com as duas vozes. Ninguém riu até o refrão. No fim, pediram outra.',
  '“Nota cinco. Falta pausa.” Na sexta seguinte eles fizeram a pausa. Você quase acreditou. Estão prontos.',
  'Seis da manhã: “Bom dia, aqui é da rádio! O prêmio está no portão!”. Desceram os três, de pijama. A mãe deles te mandou um bolo.']);
K('vh_orelhao', 0, [{ i: '☎️' }, 'Aquilo toca?', 'O telefone com fio da farmácia tocou. Está naquela parede há tanto tempo que já pintaram por cima. A moça do caixa olhou pra ele, olhou pra você e perguntou se era o alarme.',
  'Era engano. Vocês conversaram quarenta minutos. No fim a voz pediu o número certo, e você não deu.',
  'Tocou onze vezes. Juntou gente. Um menino quis saber onde ficava a tela. Quando parou, todo mundo foi embora achando que era com ele.',
  'Você discou sem olhar. O dedo sabia. Tocou lá, na sala vazia, e você deixou cinco vezes, pra casa saber que você já estava voltando.']);
const lata = 'Dentro tinha um dente de leite e um bilhete: “guarda aí, depois eu pego”. Você guardou.';
K('vh_lata', 0, [{ i: '✉️' }, 'Chamaram a turma', G => `Uma obra na escola achou a lata que a sua turma enterrou em ${G.birthYear + 8}. Vieram nove, de óculos e de bengala. Cada um pegou o próprio envelope e ficou segurando, sem abrir.`,
  'Era uma lista: “Dez coisas pra fazer até ficar velho”. Você tinha feito oito. As outras duas, a turma resolveu ali mesmo, no pátio.', lata, lata,
  'Você escreveu no verso “deu certo, menos a lua” e devolveu pra lata. A turma da vez enterrou por cima, com muita cerimônia e um chiclete.']);
K('vh_tubo', 0, [{ dx: 'Meia hora na ressonância', i: '👃' }, 'O nariz', '“Trinta minutos sem se mexer”, disse a técnica, e o tubo da ressonância fechou. No minuto dois, coçou o nariz.',
  ['Coçar com o pensamento', 'Funcionou. O nariz parou, e começou o joelho. Você passou o exame inteiro coçando de longe, uma parte de cada vez.'],
  ['Fazer a lista do mercado de cabeça', 'Arroz, feijão, uma vassoura. No quarto corredor você encontrou gente que não via fazia anos. Saiu do tubo com a lista pronta e saudade de todo mundo.'],
  'Você roncou junto com a máquina. Teve uma hora em que ela parou, e você continuou.']);
K('vh_sebo', 0, [{ i: '📕' }, 'Com pressa', (G, c) => `Num sebo tem um livro que já foi seu. A dedicatória é com a sua letra: “Para ${c.p ? F(c.p) : 'Helena'}, com pressa”. Custa ${R$(P(9))}. Você se lembra da pressa. Do motivo, não.`,
  (c) => `Você comprou, escreveu embaixo “agora com calma” e mandou de novo. ${c.p ? F(c.p) : 'Helena'} ligou. Jurou que tinha emprestado, e que aquela voz era rinite.`,
  'Você riscou o nome e pôs “para quem tiver tempo”. Na semana seguinte ele já não estava na estante.',
  'Na página 88 tem uma frase sublinhada três vezes. Do lado, a lápis: “isto é com você”. Era. Você comprou o livro pra ninguém mais ler.']);
K('vh_domino', 0, [{ i: '🧩' }, 'A tampinha também', 'Já faltam sete peças no dominó da praça, uma por semana. No lugar do duplo cinco estavam jogando com uma tampinha. Hoje sumiu a tampinha.',
  'Foram oito depoimentos. Sete falaram de política, e um confessou uma coisa de décadas atrás que não tem nada a ver com dominó. Você prometeu não contar.',
  'O pombo manco levava as peças no bico, uma por viagem, como quem carrega pasta. No telhado da igreja, o ninho estava nivelado, com o duplo cinco na entrada. Vocês compraram outro jogo.',
  'Você confessou, e te perdoaram. Por via das dúvidas, mais três confessaram também. No dia seguinte sumiu o duplo seis.']);

// ======================================================================
// MAIS DA RUA, DE LONGE DE CASA E DA FAMÍLIA. Os nomes ({A}, {V}, {N}) saem do contexto da cena original, pelo molde de cada sistema.
// ======================================================================
const bz = s => (G, c) => B.sys.bairro.T(s, c), bzr = s => c => B.sys.bairro.T(s, c);
const ex = s => (G, c) => B.sys.exterior.enche(s, G, c), exr = s => (c, r, G) => B.sys.exterior.enche(s, G, c);
const S1 = p => `${p.g === 'f' ? 'sua' : 'seu'} ${B.relName(p).toLowerCase()}`;
if (B.sys.bairro && B.sys.bairro.T) {
K('bz_assalto', 0, [{ i: '🧥' }, undefined, (G, c) => B.sys.bairro.T(c.j ? '{L} amanheceu com a porta no chão e sem o cofre. {A} está na calçada, de pijama, perguntando a cada pessoa que passa se ouviu alguma coisa.' : 'Um rapaz entrou {nL} com a mão dentro do casaco e anunciou um assalto. {A} disse que o caixa só abre às dez.', c),
  c => B.sys.bairro.T(c.j ? '{A} pediu para você assobiar. Você assobiou a primeira parte. A segunda veio da casa {dB}. O cofre apareceu no portão antes do almoço.' : 'Você entregou a carteira. Ele abriu, olhou lá dentro, olhou para você e devolveu, com pena.', c),
  c => B.sys.bairro.T(c.j ? '“A rua inteira dormiu”, disse {A}, e anotou. Na semana seguinte, comprou um galo.' : `Você ficou tão quiet${B.o()} que ele pediu licença para passar. Levou o caixa e deixou o caderno do fiado, para tristeza geral.`, c),
  (c, r) => B.sys.bairro.T(c.j ? '“Para isso mesmo”, disse {A}. O dinheiro mora no pote de farinha. Era segredo até agora.' : r.icon ? 'Era. Tirou a mão do casaco: tinha um pente. {B} entrou, tomou o pente e mandou ele varrer a calçada.' : 'Não era, e não gostou da comparação. Levou o caixa e a sua jaqueta.', c)]);
K('bz_arvore', 0, [{ i: '🪚' }, undefined, (G, c) => B.sys.bairro.T(c.j ? 'Apareceu uma fita vermelha na árvore da rua. {A} diz que marcaram para cortar. {B} diz que marcaram para proteger. A companhia de luz diz que vai verificar.' : 'Chegou a ordem de cortar a árvore da rua. A raiz levantou a calçada {dA}, que guardou todos os protocolos. O moço da serra pediu um copo de água e sentou na sombra.', c),
  c => B.sys.bairro.T(c.j ? 'Às três da manhã você foi tirar a fita e encontrou {B} com uma tesoura na mão, indo fazer a mesma coisa. O caminhão veio na sexta e não achou nada marcado.' : 'Você levou uma cadeira. {D} levou outra. O moço da serra foi ficando. Às cinco acabou o expediente, e ele foi embora com a serra debaixo do braço.', c),
  c => B.sys.bairro.T(c.j ? 'Levaram o poste. A rua pedia isso por escrito havia nove anos. Com fita, foram dois dias. A árvore ficou.' : 'Deram o menor. A árvore foi embora num caminhão. O galho passou o inverno num balde e, na primavera, resolveu.', c),
  c => B.sys.bairro.T(c.j ? 'Era para cortar. {A} tinha razão e preferia não ter.' : 'Em quarenta minutos, a rua ficou com mais céu do que precisava. A calçada {dA} está lisa. Ninguém anda nela ao meio-dia.', c)]);
K('bz_caderno', 0, [{ dx: 'O caderno do portão', i: '🪑' }, 'Uma cadeira no portão', bz('Morreu {A}. A cadeira ficou no portão, vazia, e a rua inteira passou devagar. À tarde te entregaram um caderno: “O seu nome aparece bastante”. A primeira vez é em {y0}.'),
  null,
  'Você guardou. De vez em quando alguém da rua pergunta o que está escrito, e você responde que a letra é difícil.',
  'Quem herdou a cadeira estreou o caderno na mesma tarde: “17h. Me deram este caderno. Cara de quem leu”.']);
}
if (B.sys.exterior && B.sys.exterior.enche) {
K('ex_feijao', 0, [{ dx: 'O domingo no fogão', i: '♨️' }, 'Das nove às quatro', ex('O fogão ficou ligado das nove às quatro: comida da sua terra, com um ingrediente que custou mais do que a panela. Às duas, {V} passou devagar pela sua porta. Às duas e dez, passou de novo.'),
  exr('{V} comeu em silêncio e pediu para levar um pouco “para um parente”. No domingo seguinte, veio com o parente.'),
  exr('O pote voltou vazio, com um bilhete na língua daqui. Você procurou palavra por palavra no dicionário. Dizia: “tem mais?”.'),
  exr('{V} pensou um pouco e aceitou as desculpas, com arroz.')]);
K('ex_velorio', 0, [{ dx: 'A despedida por vídeo', i: '🪑' }, 'A primeira fila', ex('A despedida {dQ} é amanhã às três, {la_}. O avião que dava tempo saiu hoje de manhã. Perguntaram se podem deixar um celular ligado numa cadeira da primeira fila, para você.'),
  'Puseram o celular na cadeira, e quem chegava cumprimentava a cadeira. No fim, esqueceram de desligar. Você ficou mais vinte minutos ouvindo lavarem as xícaras.',
  'Você chegou depois. Abriram a porta antes de você bater. A cadeira ainda estava separada das outras, no canto da sala, e foi nela que você sentou.',
  'Você mandou quatro linhas. Leram duas vezes, porque na primeira o microfone estava desligado. Contaram que a segunda saiu melhor.',
  'Às três, no horário de lá, você estava lavando um prato. Lavou até as cinco.']);
K('ex_filhos', 0, [{ dx: 'A tradução da mesma língua', i: '🧾' }, 'Tradução simultânea', ex('Você falou com a moça do caixa por dois minutos. {N} esperou você terminar, pediu licença e repetiu tudo. Na mesma língua.'),
  exr('Você disse de novo, do jeito certo. A moça do caixa sorriu. {N} agradeceu por você.'),
  exr('Uma moeda por palavra. Em março, {N} já andava com um caderninho e dava desconto nos verbos.'),
  exr('{N} pediu “aquela colher que tem buraco”. Você ensinou a palavra. {N} testou duas vezes e preferiu a versão antiga.')]);
}
K('kx_longe', 0, [{ dx: 'A vaga a nove horas', i: '🍚' }, 'O arroz queimou', () => `${quem()} leu o e-mail três vezes, em pé na cozinha, e te entregou o celular. É a vaga com que sempre sonhou. São dois anos, a nove horas daqui. O arroz queimou.`,
  () => `${quem()} foi. Na geladeira ficou um calendário com as sextas circuladas. Você aprendeu o nome de todo mundo que trabalha na rodoviária.`,
  () => `“Fico”, disse ${quem()}, e respondeu ao e-mail ali mesmo. Levou vinte minutos para escrever duas linhas.`,
  () => `Você falou olhando para a panela. ${quem()} esperou o resto da frase. Não tinha. A resposta para a vaga foi “não”, e você só soube na quinta.`]);
K('kx_tentacao', 0, [{ dx: 'A piada do pinguim', i: '🐧' }, 'Alguém riu', 'Na copa do trabalho, alguém que chegou na semana passada riu alto da sua piada do pinguim. Em casa ninguém ri dela há anos. A pessoa enxugou o olho e perguntou se você almoça sempre sozinh{o}.',
  () => `Era mentira, e já era sexta. Você ligou do corredor: “Almoça comigo? Eu explico depois”. ${quem()} chegou em vinte minutos. Virou costume.`,
  () => `${quem()} largou o garfo. “Conta a piada.” Você contou. “É”, disse, e voltou a comer. Mais tarde, no escuro, perguntou por que logo um pinguim.`,
  () => `O prato do dia era peixe. A pessoa riu do pinguim outra vez, e da segunda vez não teve a mesma graça. Em casa, você lavou a louça sem ${quem()} pedir.`,
  'Foram almoços de duas horas, depois de três, depois nenhum. A pessoa mudou de setor. O pinguim ficou, e você não conta mais.']);
K('kx_contrato', 0, [{ dx: 'O carimbo de ursinho', i: '🧸' }, 'Dez anos, com carimbo', () => `${quem()} chegou com um papel e um carimbo de ursinho. “Contrato novo. Dez anos. A cláusula 1 é a briga de sempre, não mexi.” O carimbo já está com tinta.`,
  () => `Você assinou, e ${quem()} carimbou o urso em cima. “E a cláusula sete?”, você perguntou. “Devia ter lido.”`,
  'Foram duas rodadas e um pacote de biscoito. No fim, a cláusula 1 ganhou uma vírgula. As duas partes se declararam vencedoras.',
  () => `${quem()} olhou o papel, olhou a mesa bamba e dobrou o contrato em quatro. Foi o documento mais útil que já passou por ela.`]);
K('rl_amigo_infancia', 0, [{ dx: 'Uma mensagem de longe', i: '💬' }, '“É você?”', (G, c) => `A mensagem é de ${B.name(c.f)}, com quem você ${c.what}. O rosto da foto é outro. O sorriso é o mesmo de uns ${B.age() - 10} anos atrás, com um dente a mais.`,
  (c, r) => (/good/.test(r.c || '') ? `Marcaram num café e só saíram quando empilharam as cadeiras. Cada ${B.gpar(c.f, 'um', 'uma')} guardava uma versão do mesmo tombo, e nas duas a culpa era do outro.`.replace('do outro', B.gpar(c.f, 'do outro', 'da outra')) : `Durou um suco. ${B.gpar(c.f, 'Os dois', 'As duas')} olharam o relógio na mesma hora e riram disso. Foi a melhor parte.`),
  'Você curtiu a foto. Três segundos depois, chegou uma curtida de volta, numa foto sua de oito anos atrás.',
  'O grupo nasceu com cinco pessoas e um nome ruim. Em dois dias tinha vinte, e três contavam a mesma história com heróis diferentes.']);
K('tr_foto_turista', 0, [{ dx: 'A câmera na mão', i: '📸' }, 'Sem tempo de recusar', (G, c) => { const Tr = B.sys.travel; return `Um casal de turistas ${Tr.doP(c.k)} pôs um celular na sua mão, correu até o meio da praça e já estava de pose quando você achou o botão.`; },
  { b: 'Você pediu para chegarem mais para a direita, esperou uma nuvem passar e agachou. Quando levantou, tinha fila.', n: 'Você pediu três poses, duas trocas de lugar e um pulo. Do pulo saiu só o chão. O casal gostou do chão.' },
  'Saiu a praça inteira e um cotovelo. O casal fez sinal de positivo e agradeceu ao cotovelo.',
  (c, r) => { const m = r.t.match(/tanto que (.+?) te passou/); return m ? `${m[1]} tirou a foto e, para mandar a foto, precisou do seu número. Vocês conversam até hoje, com tradutor.` : 'Tiraram onze. Em dez você está falando. A que sobrou foi para o seu perfil.'; }]);
K('rl_heranca_briga', 0, [{ dx: 'O que sobrou na mesa', i: '🏷️' }, 'Sem caixa', (G, c) => `As coisas ${c.d.g === 'f' ? 'da' : 'do'} ${S1(c.d)} ${F(c.d)} foram divididas em caixas, e cada caixa tem um nome. Em cima da mesa sobrou uma coisa sem caixa: ${c.obj.d}. Você e ${S1(c.s)} ${F(c.s)} olharam ao mesmo tempo.`,
  c => `Você empurrou para o lado de ${F(c.s)}, que não disse nada e, na saída, carregou as suas caixas até a porta.`,
  (c, r) => (/ficou com o objeto/.test(r.t) ? `Você levou. Você e ${F(c.s)} desceram pela mesma escada, com um lance de distância.` : 'Discutiram até a tia mais velha levantar, pegar a coisa e guardar na bolsa dela. “Quando crescerem, eu devolvo.”'),
  (c, r) => `“Melhor de três”, pediu quem perdeu, como sempre. ${/Você ganhou/.test(r.t) ? 'Você ganhou' : `${F(c.s)} ganhou`} do mesmo jeito, e a risada foi a primeira naquela casa desde o velório.`]);
K('fm_c_ponto', 0, [{ i: '🪪' }, 'O crachá na gaveta', (G, c) => `“Tô chegando. Passa meu crachá?” O recado de ${c.n} veio às 7h51. O crachá dorme na sua gaveta desde sexta. São oito segundos e, pelo regulamento, justa causa.`,
  (c, r) => (/bad/.test(r.c || '') ? `Você passou o crachá. ${c.ch} estava atrás de você na fila e perguntou, com calma, qual das duas pessoas você era.` : `Você passou. ${c.n} apareceu às nove e meia, de óculos escuros, e pôs um pastel na sua mesa sem dizer nada.`),
  c => `Você avisou que ${c.n} ia se atrasar por causa de um cano. Inventou o cano. À tarde, ${c.n} chegou de sapato molhado. Era um cano.`,
  c => `Você virou o celular para baixo. ${c.n} viu você virando o celular para baixo, porque estava do outro lado do vidro.`]);
if (B.sys.exterior && B.sys.exterior.enche) {
K('ex_domingo', 0, [{ dx: 'O teto de lá', i: '📞' }, 'O teto de lá', ex('{QQ} aprendeu a fazer chamada de vídeo e agora liga todo domingo, às onze. O celular fica deitado na mesa. Você conhece o teto de lá melhor do que quando morava embaixo dele.'),
  exr('{N} acompanhou cômodo por cômodo, com a testa na tela. No fim, pediu para voltar ao banheiro. Tinha visto uma toalha torta.'),
  exr('“Sei”, disse {Ne}, e ficou em silêncio até você falar da fila, do preço do tomate e da janela que não fecha.'),
  exr('Você comeu aqui, {Ne} comeu lá. No meio do almoço, {N} empurrou o saleiro para perto da câmera.')]);
K('ex_domingo2', 0, [{ dx: 'A chamada sem assunto', i: '🧵' }, 'Onze e quatro', ex('Às onze e quatro acabou o assunto. {N} está fazendo uma bainha. Você está lavando arroz. A chamada continua aberta, encostada no açucareiro.'),
  'Durou uma hora e vinte. Saíram três palavras, e uma delas foi “agulha”.',
  exr('{N} largou a agulha e contou. Tinha um baile, um ônibus errado e uma pessoa de quem você nunca tinha ouvido falar.'),
  exr('“Vai, vai”, disse {Ne}, e não desligou. Você também não. Quem desligou foi a bateria.')]);
K('ex_visita', 0, [{ dx: 'O quarto de quem foi embora', i: '🧺' }, 'A cama feita', ex('Férias {nola}. {QQ} abriu a porta do seu quarto e pediu desculpa pela bagunça: virou depósito, costura e academia. A cama está feita desde o dia em que você comprou a passagem.'),
  'Você deitou, e o corpo achou sozinho o buraco do colchão. Dormiu onze horas, ao lado de uma máquina de costura.',
  exr('A bicicleta rangeu. “Está boa, não está?”, gritou {N} da cozinha. Era o primeiro quilômetro dela.'),
  exr('“Não joguei nada fora”, disse {N}. Era verdade. Você achou um ingresso, três chaves e um trabalho de escola sobre a água.')]);
}
K('kx_alianca', 0, [{ dx: 'O barulhinho na pia', i: '🚰' }, 'Que barulhinho foi esse?', () => `Você tirou a aliança para lavar a louça. Agora tem a louça, tem a pia e não tem a aliança. Da sala, ${quem()} perguntou que barulhinho foi esse.`,
  () => `${quem()} trouxe a caixa de ferramentas, que tem um martelo e três velas. Vocês desmontaram a pia até as dez. Saíram um brinco, uma bolinha de gude e nenhuma aliança. O jantar foi no chão da cozinha.`,
  () => `A nova é igual. No jantar, ${quem()} pegou a sua mão, olhou um pouco e disse que o tempo estava te fazendo bem.`,
  () => `O braço entrou. Sair foi outra história. ${quem()} passou óleo, avisou que ia contar até três e puxou no dois.`]);
K('kx_doenca', 0, [{ dx: 'O papel com setas', i: '📝' }, 'O papel com setas', () => `O médico desenhou os exames de ${quem()} num papel, com setas. No elevador, ${quem()} virou o papel de um lado, virou do outro e te entregou: “traduz”.`,
  () => `Você explicou, seta por seta. ${quem()} já sabia de todas. “Você explica melhor”, disse, e guardou o papel na carteira.`,
  () => `${quem()} apertou o botão do térreo, que já estava apertado. “Você mente muito mal”, disse, e só soltou a sua mão na rua.`,
  () => `Foi no balcão, em pé. ${quem()} partiu tudo no meio, pensou, e te deu a metade com mais recheio. O papel com as setas virou guardanapo.`]);
K('w_meiaidade', 0, [{ dx: 'A crise de meia-idade', i: '📋' }, 'Marque a sua faixa', 'O formulário do dentista tem faixas de idade. Você desceu o dedo procurando a sua, e o dedo foi descendo. Bateu a crise de meia-idade.',
  { b: 'Você comprou uma moto esportiva e uma jaqueta de couro que range quando você senta. A moto não range.', m: 'Para a moto não deu. Deu para o capacete. Você usa para levar o lixo.' },
  'Foi um mês de mochila nas costas e beliche de cima. Você voltou com dezesseis amigos de vinte e dois anos e uma opinião firme sobre colchão.',
  'Na terceira sessão você entendeu. Na quarta, esqueceu. Na quinta vocês riram disso por dois minutos, cobrados.',
  'Ficou azul por duas semanas e verde por três meses. Na padaria ainda te chamam de “{o} do cabelo”.']);
})();
