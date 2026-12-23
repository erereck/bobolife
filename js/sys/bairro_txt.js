/* BoboLife — a rua: os textos (prefixo bz_). CARREGAR ANTES de js/sys/bairro_arte.js e js/sys/bairro.js. Só dados, sem estado.
   Fichas: {A} {B} vizinhos (com Seu/Dona quando cabe) · {dA} "do Seu Zé" · {A:ele|ela} concorda com A · {F} o herdeiro ou a herdeira
   {L} "a Padaria Nova" · {dL} "da Padaria Nova" · {nL} "na Padaria Nova" · {N} o negócio novo · {D} o cachorro · {R} a rua · {n} número */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
const X = B.sys.bairroTxt = {};

// ======================================================================
// NOMES: a rua e como ela fica depois do canetão
// ======================================================================
X.RUA = [['Rua Bela Vista', 'Rua Bela Visita'], ['Rua das Dores', 'Rua das Cores'], ['Rua da Boa Morte', 'Rua da Boa Sorte'], ['Rua do Porto', 'Rua do Porco'], ['Rua do Sol', 'Rua do Gol'], ['Rua da Capela', 'Rua da Panela'],
  ['Rua Coronel Prates', 'Rua Coronel Pratos'], ['Rua do Carmo', 'Rua do Carro'], ['Rua da Mata', 'Rua da Nata'], ['Rua do Cravo', 'Rua do Bravo'], ['Rua do Ouro', 'Rua do Ovo'], ['Rua do Moinho', 'Rua do Soninho'], ['Rua do Lago', 'Rua do Lagarto'], ['Rua 8', 'Rua 18']];
X.RUA_FORA = [3, 4, 11, 12, 13];
X.CAO = ['Fiado', 'Prefeito', 'Marmita', 'Domingo', 'Sete', 'Almirante', 'Vareta', 'Feriado', 'Rascunho'];

// ======================================================================
// AS CASAS. l: loja · w: peso no sorteio · ic: ícone · r: como a rua chama · nm: nome do negócio [texto, gênero]
// d: [frases do dia a dia] · d2: as mesmas depois de 2050 · p: quando você bate na porta (k: só criança · a: só adulto)
// ======================================================================
X.T = {
  pad: { l: 1, w: 10, ic: '🥖', nm: [['Padaria Flor do Trigo', 'f'], ['Padaria Nova', 'f'], ['Padaria Dois Irmãos', 'f'], ['Padaria {F1}', 'f']],
    d: ['O pão sai às seis e às quatro. Às cinco sai {A}, para olhar a rua.', 'A fila das seis tem lugar marcado. O seu é o quarto.', 'A vitrine tem um sonho só. É sempre o mesmo sonho.'],
    d2: ['O forno novo tem opinião. {A} discute com ele às cinco da manhã.', 'Dá para receber o pão pela janela. A fila das seis continua, pela conversa.'],
    p: [['{A} te deu um pão doce "de ontem". Estava quente.'], ['Você ajudou a sovar a massa. {A} sovou de novo, sem comentar.'], ['Você pediu seis pães. {A} pôs sete e disse que errou a conta. Erra toda vez.', 'a']] },
  bar: { l: 1, w: 9, ic: '🍺', nm: [['Bar {dF1}', 'm'], ['Bar Amarelo', 'm'], ['Bar Último Gole', 'm']],
    d: ['Quatro mesas, seis cadeiras e um caderno de fiado em três volumes.', 'O banheiro é lá no fundo e já teve luz.', 'A televisão do bar fica ligada sem som. {A} faz as vozes.'],
    d2: ['O cardápio flutua em cima da mesa. {A} escreve o prato do dia a giz, por baixo.', 'As cadeiras se arrumam sozinhas. {A} desarruma, para parecer que tem gente.'],
    p: [['{A} puxou uma cadeira e contou a história da enchente. A água batia no joelho. Da outra vez, batia na cintura.'], ['{A} te deu um guaraná e um banquinho. "Em casa sabem que você está aqui?" Sabiam. {A} já tinha avisado.', 'k'], ['Você pediu a conta. {A} perguntou: "De hoje?"', 'a']] },
  ban: { l: 1, w: 7, ic: '📰', nm: [['Banca {dF1}', 'f'], ['Banca Central', 'f'], ['Banca da Esquina', 'f']],
    d: ['Vende chiclete, capinha, jornal e a informação de onde fica o cartório.', 'As revistas da vitrine desbotaram. Todo mundo na capa ficou azul.'],
    d2: ['Faz anos que não chega jornal. {A} abre às sete do mesmo jeito.', 'Virou ponto de retirada de encomenda. {A} chacoalha todas e adivinha.'],
    p: [['{A} deixou você folhear a revista inteira e cobrou o chiclete.'], ['{A} guardou uma revista para você. É de palavras cruzadas, com metade feita.'], ['Você perguntou onde fica a rua de trás. {A} explicou por sete minutos. É a rua de trás.']] },
  sal: { l: 1, w: 7, ic: '💇', nm: [['Salão {F1}', 'm'], ['Salão Tesoura de Ouro', 'm'], ['Salão Glamour', 'm']],
    d: ['Corte, escova e a versão completa da história. A versão completa é mais cara.', 'Três cadeiras. Numa delas tem sempre alguém com papel-alumínio na cabeça.'],
    d2: ['O espelho mostra o corte antes de cortar. {A} corta outra coisa e fica melhor.', 'Secador nenhum faz mais barulho. {A} faz com a boca, por costume.'],
    p: [['Você entrou para dizer oi e saiu com a franja aparada.'], ['{A} contou uma história sem dizer o nome. Era você.'], ['{A} girou a cadeira, olhou a sua nuca e perguntou, com calma, quem tinha feito aquilo.']] },
  ofi: { l: 1, w: 7, ic: '🔧', nm: [['Oficina {dF1}', 'f'], ['Oficina Já Fica Pronto', 'f'], ['Oficina Parafuso', 'f']],
    d: ['Tem um carro ali desde que a oficina abriu. "Falta uma peça", diz {A}.', 'O calendário da parede é de outro ano. {A} gosta da foto do trator.'],
    d2: ['Conserta carro, drone e liquidificador com a mesma chave.', 'O computador diz qual é o defeito. {A} encosta o ouvido, por educação, e diz outro.'],
    p: [['Você imitou o barulho. {A} fechou os olhos, ouviu até o fim e disse: "É a correia". Era a correia.'], ['{A} apertou um parafuso de graça. Você não sabe de onde era o parafuso. {A} também não.'], ['Você pediu uma ideia de preço. {A} limpou as mãos num pano por um tempo comprido.', 'a']] },
  mer: { l: 1, w: 7, ic: '🧺', nm: [['Mercadinho {F1}', 'm'], ['Mercadinho Economia', 'm'], ['Mercadinho Três Corredores', 'm']],
    d: ['Três corredores. O do meio é para uma pessoa por vez, de lado.', '{A} marca o preço à mão e arredonda conforme a cara.', 'O gato dorme em cima do arroz. O arroz de baixo vende mais.'],
    d2: ['As compras chegam sozinhas na casa de todo mundo. {A} abre para quem esqueceu o limão.', 'O caixa automático fala bom-dia. {A} fala antes.'],
    p: [['{A} cortou três fatias de queijo a mais e olhou para o outro lado.'], ['Faltou um trocado. {A} anotou no caderno, com data e hora.'], ['{A} perguntou da sua família pelo nome da fruta que cada um leva.']] },
  cos: { l: 1, w: 6, ic: '🧵', nm: [['Costuras {F1}', 'f'], ['Ateliê Bainha Feita', 'm']],
    d: ['Toda roupa de festa da rua passou por aqui. {A} sabe quem engordou e não conta.', 'Tem um vestido de noiva na vitrine há {anos}. A noiva disse que vem buscar.'],
    d2: ['A roupa agora se ajusta sozinha. {A} conserta quando ela se ajusta demais.'],
    p: [['{A} olhou você de longe e disse a sua medida. Acertou até o braço mais comprido.'], ['{A} pregou o seu botão sem tirar a sua camisa. Mandou você morder uma linha, por garantia.']] },
  fof: { w: 14, ic: '🪟', r: 'O portão {dA}',
    d: ['{A} fica no portão das quatro às sete. A cadeira tem a marca.', '{A} rega a calçada duas vezes por dia. A calçada não tem planta.', '{A} não é de falar da vida dos outros. Fala, mas não é de falar.'],
    d2: ['Todo portão da rua tem câmera. {A} viu primeiro.', '{A} aprendeu a usar o drone. Diz que é para as compras.'],
    p: [['"Eu não sou de falar da vida dos outros", disse {A}. Você voltou para casa cinquenta minutos depois.'], ['{A} perguntou da sua família. Corrigiu duas respostas.'], ['{A} te ofereceu a cadeira do lado. Dali dá para ver a rua inteira, inclusive a sua janela.']] },
  mur: { w: 7, ic: '📏', r: 'A casa {dA}',
    d: ['{A} mediu o terreno três vezes. Deu três medidas. Ficou com a maior.', '{A} pintou o meio-fio em frente de casa. Só em frente de casa.'],
    d2: ['{A} contratou um satélite para medir o terreno. Está contestando o satélite.'],
    p: [['{A} pediu que você segurasse a ponta da trena. Você segurou e não fez pergunta.'], ['{A} mostrou o muro, a planta do muro e uma foto do muro pequeno.']] },
  fec: { w: 6, ic: '🚪', vz: 1, r: 'A casa fechada',
    d: ['A casa está fechada desde sempre. A conta de luz chega e alguém paga.', 'A janela de cima fica aberta dois dedos. No inverno, um dedo.'],
    d2: ['A casa fechada é a única sem painel, sem câmera e sem campainha nova. O jardim está em dia.'],
    p: [['Você bateu. Bateu de novo. Lá dentro, alguém parou de arrastar uma cadeira.'], ['Você tocou a campainha. Lá dentro tocou uma música inteira.'], ['Você olhou pela fechadura. Do outro lado, a sala estava varrida.']] },
  mus: { w: 6, ic: '🎺', r: 'A casa {dA}',
    d: ['{A} toca trompete há {anos}. Melhorou no terceiro.', '{A} ensaia às seis. A rua janta no compasso.'],
    d2: ['A parede ficou à prova de som. {A} abre a janela.'],
    p: [['{A} tocou a música nova para você. É a mesma, mais depressa.'], ['{A} deixou você soprar o trompete. Um cachorro respondeu a duas ruas dali.']] },
  gat: { w: 6, ic: '🐈', r: 'A casa {dA}',
    d: ['{A} diz que tem dois gatos. Da calçada dá para contar nove.', 'Todo gato da rua come aqui e dorme em outra casa.'],
    d2: ['Os gatos {dA} têm porta automática. Ela abre para eles e para o vento.'],
    p: [['{A} apresentou os gatos pelo nome. Três responderam por Mimi.'], ['Você saiu com pelo na roupa e com um gato te seguindo até a esquina.']] },
  bol: { w: 6, ic: '⚽', r: 'A casa {dA}',
    d: ['{A} tem catorze bolas no quintal. Nenhuma é {A:dele|dela}.', '{A} cansou de devolver a bola. Aprendeu a chutar.'],
    d2: ['As bolas de hoje voltam sozinhas para o dono. {A} sente falta de alguém batendo no portão.'],
    p: [['{A} devolveu uma bola. Era outra bola. Você aceitou.'], ['{A} chutou a bola de volta por cima do muro. Ela passou por cima da sua casa também.']] },
  vas: { w: 7, ic: '🧹', r: 'A casa {dA}',
    d: ['{A} varre a calçada às sete e às cinco. No intervalo, vigia a folha.', '{A} conhece cada folha. Avisa quando é da árvore dos outros.'],
    d2: ['A prefeitura mandou um robô varrer a rua. {A} varre atrás do robô.'],
    p: [['{A} te contou qual árvore solta folha de propósito.'], ['Você pôs um papel no lixo. {A} viu. Vocês são amigos agora.']] },
  cri: { w: 6, ic: '🪁', r: 'A casa {dA}',
    d: ['Moram aqui cinco crianças, dois adultos e um hamster. O hamster é o único que dorme.', 'A casa tem cinco crianças. Cada dia uma está de gesso.'],
    d2: ['As cinco crianças cresceram. Vieram outras cinco, parecidas.'],
    p: [['Cinco crianças abriram a porta ao mesmo tempo. Todas disseram que eram a mais velha.'], ['Você entrou para tomar uma água e saiu com maquiagem de tigre.']] },
  lon: { w: 6, ic: '🚙', r: 'A casa {dA}',
    d: ['Tem um carro embaixo da lona. {A} vai consertar nas férias.', 'O pneu do carro da lona murchou de um lado. {A} diz que é o terreno.'],
    d2: ['O carro da lona virou o último da rua a gasolina. {A} já recebeu proposta de um museu.'],
    p: [['{A} levantou a ponta da lona para você ver o farol. "Esse é o bom", disse.'], ['{A} deixou você sentar ao volante. Vocês foram até a praia. O carro ficou na garagem.']] },
  // o que abre no lugar de um negócio que fechou
  nov: { l: 1, w: 0, ic: '🏪',
    d: ['{A} atende na porta, para o caso de alguém querer entrar.', 'Abriu com balão. Um balão ainda resiste.'], d2: ['{A} programou a porta para dizer "bem-vindo". Ela diz para quem sai.'],
    p: [['{A} te ofereceu uma amostra. Você aceitou e continua sem saber do quê.'], ['{A} perguntou o que tinha aqui antes. Você contou por vinte minutos.']] },
  pre: { w: 0, ic: '🏢', d: ['São nove andares e um porteiro. Ninguém da rua conhece quem mora do terceiro para cima.', 'O prédio faz sombra na rua até as onze. A rua chama de "o prédio".'], d2: ['O prédio novo ficou velho. Já tem gente defendendo a fachada.'], p: [['Você tocou o interfone. Alguém disse "pode subir". Você só queria dar oi.'], ['O porteiro perguntou com quem você queria falar. Você não tinha pensado nisso.']] },
  est: { l: 1, w: 0, ic: '🅿️', d: ['Cabem vinte carros. A placa diz que não se responsabiliza.', 'A primeira hora é barata. A segunda aprendeu com a primeira.'], d2: ['Quase não tem mais carro na cidade. O estacionamento aluga vaga para churrasco.'], p: [['O rapaz da guarita te deu um tíquete. Você estava a pé.']] }
};
X.PAPEL = { pad: 'da padaria', bar: 'do bar', ban: 'da banca', sal: 'do salão', ofi: 'da oficina', mer: 'do mercadinho', cos: 'da costura', fof: 'do portão', mur: 'da trena', mus: 'do trompete', gat: 'dos gatos', bol: 'das bolas', vas: 'da vassoura', cri: 'da casa das crianças', lon: 'do carro da lona' };
X.FOF_NM = ['Residencial', 'Edifício'];

// negócios que abrem no lugar dos que fecharam: [de, até, nome, gênero, ícone]
X.NOVA = [[2026, 2044, 'Açaí do Beco', 'm', '🍧'], [2026, 2046, 'Capinha & Película', 'f', '📱'], [2026, 2050, 'Barbearia Dom Navalha', 'f', '💈'], [2026, 2050, 'Studio Sobrancelha em Pé', 'm', '✨'], [2028, 2058, 'Depósito de Encomendas', 'm', '📦'],
  [2030, 2062, 'Pet Shop Focinho', 'm', '🐾'], [2036, 2066, 'Café Sem Tomada', 'm', '☕'], [2042, 2072, 'Conserto de Drone', 'm', '🛸'], [2046, 2080, 'Autoescola À Mão', 'f', '🚗'], [2050, 2086, 'Aluguel de Sombra', 'm', '⛱️'], [2054, 2100, 'Oficina do Robô Teimoso', 'f', '🤖'],
  [2060, 2110, 'Loja de Silêncio', 'f', '🤫'], [2066, 2120, 'Museu do Boleto', 'm', '🧾'], [2070, 2130, 'Loja de Coisa de Pegar', 'f', '🧸'], [2076, 2140, 'Pão de Verdade', 'm', '🥖'], [2080, 2150, 'Volta de Carro a Gasolina', 'f', '🚙'], [2090, 2170, 'Papelaria Antiga (nova)', 'f', '✏️']];

// o que o herdeiro queria ser. q: na linha · eu: na fala · ok: se foi · mi: se fez as duas coisas
X.SONHO = [
  { q: 'queria ser dentista', eu: 'passei em odontologia', ok: 'virou dentista. Atende de graça quem é da rua', mi: '{F} atende como dentista nos fundos {dL}. O balcão é a sala de espera.' },
  { q: 'queria tocar bateria', eu: 'toco bateria', ok: 'toca bateria numa banda que viaja de van', mi: 'Agora {L} fecha das três às quatro. É a hora da bateria.' },
  { q: 'queria estudar baleia', eu: 'passei para estudar baleia', ok: 'estuda baleia numa ilha fria e manda foto da água', mi: '{F} pintou uma baleia na parede {dL}, em tamanho natural. Coube o olho.' },
  { q: 'queria morar na praia', eu: 'ia morar na praia', ok: 'abriu uma loja igualzinha, na praia', mi: '{F} pôs areia no chão {dL}. Varre todo dia e põe de novo.' },
  { q: 'queria ser poeta', eu: 'escrevo poesia', ok: 'publicou um livro. O segundo poema é sobre o cheiro {dL}', mi: 'A nota fiscal {dL} agora rima.' },
  { q: 'queria pilotar avião', eu: 'ia ser piloto', ok: 'pilota avião. Quando passa por cima da rua, balança a asa', mi: '{F} voa de parapente no domingo. Na segunda, {L} abre mais tarde.' }
];

// ======================================================================
// O QUE ACONTECE NA RUA. d: linha do diário · h: linha curta na história da casa
// ======================================================================
X.E = {
  ca: { d: ['{A} e {B} se casaram. Eram da mesma rua, e a mudança foi feita a pé, em catorze viagens.', '{A} e {B} começaram a namorar. A rua soube antes {AB:dos dois|das duas}.', '{A} se casou com {B}, de três casas adiante. Agora a rua tem uma casa cheia e uma para alugar.'], h: '{A} se casou com {B}, da mesma rua.' },
  na: { d: ['Nasceu {F}, na casa {dA}. A rua se reuniu para decidir com quem parece.', 'Nasceu {F}, na casa {dA}. Chora às três, às quatro e às cinco. A rua acompanha.'], h: 'Nasceu {F}.' },
  mo: { d: ['{A} morreu numa terça. Na quarta, a calçada {A:dele|dela} amanheceu varrida. Ninguém assumiu.', 'Morreu {A}, aos {n} anos. O portão ficou aberto uma semana, e a rua não teve coragem de fechar.', 'Morreu {A}. No velório, faltou cadeira e sobrou história.'], h: '{A} morreu, aos {n}.' },
  he: { d: ['{A} morreu, e {L} ficou para {F}, que {S}.', 'Quem abre {L} agora é {F}, que {S}. {A} morreu em {n}.'], h: '{L} ficou para {F}, que {S}.' },
  ap: { d: ['{A} se aposentou e deixou {L} com {F}, que {S}. Vai lá todo dia conferir.', 'Agora quem cuida {dL} é {F}, que {S}. {A} se aposentou e ganhou uma cadeira ao lado do caixa.'], h: '{A} se aposentou. {L} ficou com {F}, que {S}.' },
  fe: { d: ['Fecharam {L}. O papel na porta diz "volto já".', 'Fecharam {L}. Três pessoas empurraram a porta na mesma manhã.', 'Fecharam {L}. A rua descobriu que comprava pouco e gostava muito.'], h: 'Fechou. O papel na porta dizia "volto já".' },
  ab: { d: ['Abriu {N} onde era {L}. A rua continua dizendo que vai {aL}.', 'Onde era {L}, agora é {N}. Já entraram perguntando pelo de sempre.'], h: 'Virou {N}. A rua ainda chama pelo nome antigo.' },
  mu: { d: ['Chegou gente nova na casa que era {dA}: {F} e onze caixas escrito "frágil".', '{F} se mudou para a casa que era {dA}. No primeiro dia, já sabiam o signo {F:dele|dela}.'], h: '{F} veio morar aqui.' },
  pr: { d: ['Derrubaram a casa {dA}. Vão subir nove andares e dar o nome de {N}.', 'A casa {dA} virou tapume. O desenho no tapume tem gente magra e árvore grande.'], h: 'Derrubaram a casa. Subiu o {N}.' },
  hc: { d: ['Morreu {A}. {F} voltou para a casa e pôs a cadeira {A:dele|dela} no mesmo lugar.', '{A} morreu, e {F} ficou com a casa. Na primeira noite, deixou a luz da sala acesa.'], h: '{A} morreu. {F} ficou com a casa.' },
  mb: { d: ['{A} morreu. {B}, que não falava com {A:ele|ela} por causa {dabriga}, levou a maior coroa.', 'Morreu {A}. {B}, da briga da rua, foi ao velório, sentou na última fileira e saiu depois de todo mundo.'], h: '{A} morreu. {B} levou a maior coroa.' },
  cb: { d: ['{A} e {B} se casaram. São {AB:os dois|as duas} {dabriga}. A rua devolveu o dinheiro das apostas.'], h: '{A} se casou com {B}. Sim, por causa {dabriga}.' },
  cf: { d: ['{A} e {B} se casaram, muitos anos depois da primeira tentativa. Colaram a foto.'], h: '{A} e {B} se casaram e colaram a foto.' },
  cn: { d: ['{D}, o cachorro de todos, morreu de velho no sol. A rua plantou uma flor sem combinar de quem era o vaso.', '{D} não apareceu para o café em nenhuma das cinco casas. A rua inteira guardou o pote.'], h: '' },
  cv: { d: ['Apareceu outro cachorro na rua. A votação do nome durou três noites, e ele atende por {D}.', 'Tem cachorro novo na rua. Cada casa deu um nome. Ele atende por {D}, que era o da casa com carne.'], h: '' },
  as: { d: [], h: 'Um assalto. Cada vizinho conta de um jeito.' },
  fi: { d: [], h: '{F} resolveu ficar.' }, vi: { d: ['Chegou um cartão de {F}, que cuidava {dL}: {S}.'], h: '{F} foi embora e {S}.' }, mi: { d: [], h: '' }
};

// ======================================================================
// A BRIGA DA RUA: três capítulos e um fim. ic: ícone · q: a pergunta que chega em você · m: a sua ideia [botão, resultado]
// ======================================================================
X.BRIGA = {
  muro: { n: 'a briga do muro', s: ['{A} subiu um muro entre a casa {A:dele|dela} e a {dB}. {B} mediu: vinte centímetros para o lado errado.', '{B} plantou uma trepadeira do seu lado do muro. Ela já passou para o lado {dA}.', 'A chuva derrubou o muro. {A} e {B} passaram a tarde catando tijolo, cada lado a sua metade, sem se falar.'],
    f: '{A} e {B} refizeram o muro. Com um portão no meio.', q: 'O muro entre {A} e {B} tem vinte centímetros de discussão. {AB:Os dois|As duas} te deram a trena.', m: ['Sugerir um portão no muro', '{AB:Os dois|As duas} disseram que era a pior ideia que já ouviram. O portão ficou pronto em três semanas.'] },
  vaga: { n: 'a briga da vaga', s: ['{A} pôs um cone na vaga em frente de casa. {A} não tem carro.', '{B} pôs um cone ao lado do cone {dA}.', 'A vaga em frente à casa {dA} está com sete cones e nenhum carro.'],
    f: '{A} comprou um carro. Não cabe na vaga. {B} ajudou a empurrar.', q: 'A vaga em frente à casa {dA} tem um cone {dA} e um cone {dB}. {AB:Os dois|As duas} querem saber de quem é a vaga.', m: ['Pôr um cone seu', 'Você pôs um cone no meio. {A} olhou para {B}. {AB:Os dois|As duas} tiraram o seu, {AB:juntos|juntas}, e foram tomar café.'] },
  galo: { n: 'a briga do galo', s: ['{A} ganhou um galo. O galo não sabe que horas são.', '{B} comprou um despertador para o galo {dA}. Deixou no portão, com laço.', 'O galo {dA} sumiu por três dias. {A} não acusou ninguém, olhando para {B}.'],
    f: 'O galo {dA} morreu de velho. {B} não consegue mais acordar na hora.', q: 'O galo {dA} canta às duas e quarenta. {B} tem gravação e quer que você ouça, na frente {dA}.', m: ['Ficar uma noite com o galo', 'O galo cantou às duas e quarenta, na sua cozinha. De manhã você devolveu o galo e pediu desculpa {aB}.'] },
  luz: { n: 'a guerra das luzinhas', s: ['{A} pôs luzinha de Natal na fachada. {B} olhou e foi comprar mais.', 'A casa {dB} pisca de novembro a março.', '{A} ligou as luzinhas às seis da tarde, e a rua inteira ficou no escuro.'],
    f: '{A} e {B} dividiram a compra de um Papai Noel inflável. Ele passa seis meses em cada casa.', q: '{A} e {B} querem que a rua vote na fachada de Natal mais bonita. Só falta o seu voto.', m: ['Votar na casa apagada do meio', 'Ganhou a casa apagada, por um voto. {A} e {B} recorreram {AB:juntos|juntas}.'] },
  bolo: { n: 'a briga da receita', s: ['{A} levou um bolo para {B}. {B} mastigou e disse que aquela receita era da avó. Da avó de {B1}.', '{A} e {B} levaram o mesmo bolo para a mesma festa. Quem comeu de um não comeu do outro.', '{B} pôs um ingrediente secreto no bolo. {A} adivinhou em voz alta, no portão.'],
    f: 'A receita do bolo estava no verso da lata de fermento. {A} e {B} descobriram no mesmo dia e só contaram para você.', q: '{A} e {B} puseram dois pratos na sua frente. É o mesmo bolo. Só uma receita é a verdadeira.', m: ['Comer os dois até o fim', 'Você comeu os dois e pediu mais, dos dois. Fizeram um terceiro, {AB:juntos|juntas}, para tirar a dúvida.'] },
  folha: { n: 'a briga das folhas', s: ['A árvore fica na calçada {dB}. As folhas caem na calha {dA}.', '{A} juntou as folhas de um mês e devolveu {aB}, em sacos, com etiqueta.', '{B} varre as folhas de manhã. {A} diz que é para o lado errado.'],
    f: '{A} anda varrendo a calçada {dB} também. Diz que é para não perder o costume.', q: '{A} apareceu com um saco de folhas. {B} apareceu com a foto da árvore em agosto, pelada, como álibi. {AB:Os dois|As duas} olharam para você.', m: ['Buscar uma vassoura', 'Você varreu as duas calçadas. {AB:Os dois|As duas} apontaram onde faltou, e nisso concordaram.'] },
  som: { n: 'a briga do ensaio', s: ['{A} comprou um trompete.', '{B} bate na parede quando {A} ensaia. {A} acha que é acompanhamento.', '{B} começou a bater na parede no ritmo certo. {A} não comentou, mas espera a entrada.'],
    f: '{A} e {B} tocaram na calçada, {AB:juntos|juntas}. A rua pediu silêncio. {AB:Eles|Elas} entenderam bis.', q: '{A} ensaia trompete às seis. {B} dorme às seis. {AB:Os dois|As duas} bateram na sua porta às seis e dez.', m: ['Pedir uma música só', '{A} tocou uma só, inteira, sem errar. {B} disse da janela que essa podia.'] }
};

// ======================================================================
// O SEGREDO DA RUA: três pistas (p) e a verdade (v). W: a casa que esconde · sim/nao: guardar ou contar
// ======================================================================
X.SEG = {
  fiado: { p: ['O fiado {dV} no caderno {dL} apareceu pago. {V} não sabe por quem.', 'Pagaram de novo o fiado {dV}. Em dinheiro trocado, dentro de um envelope.', 'O envelope do fiado {dV} tem cheiro de {pista}.'],
    v: 'Você viu {W} passar {nL} com um envelope. É {W} quem paga o fiado {dV} há anos. {WV:Os dois|As duas} não se falam desde uma discussão de portão.',
    g: 'Você guardou. {W} te cumprimenta com a cabeça, um pouco mais devagar que os outros.', c: 'Você contou para {V}. {V} ficou um tempo olhando a parede. No dia seguinte, tinha um bolo no portão {dW}, sem bilhete.' },
  pao: { need: 'pad', p: ['Um caminhão sem nome parou atrás {dL} às quatro da manhã.', 'O pão de queijo {dL} é receita de família. {W} muda de assunto quando perguntam de qual família.', 'Caiu um papel do lixo {dL}: "manter a dezoito graus negativos".'],
    v: 'A porta dos fundos {dL} estava aberta. O famoso pão de queijo da família chega congelado, em caixa de cinco quilos. {W} viu que você viu.',
    g: 'Você não falou nada. O seu pão de queijo passou a vir em dobro.', c: 'A rua soube. Durante uma semana, todos torceram o nariz. Na outra, a fila voltou: era bom do mesmo jeito.' },
  lote: { p: ['{W} trocou a campainha. Por uma igual, só que nova.', '{W} viajou por um mês e disse que foi ao dentista.', '{W} deu gorjeta para o carteiro. O carteiro voltou para devolver.'],
    v: '{W} ganhou na loteria há {n} anos. Contou para você porque esqueceu que era segredo. Está tudo guardado. "Se eu gastar, vou ter que mudar de rua."',
    g: 'Você guardou. Uma vez por mês, vocês se olham e falam do preço do tomate.', c: 'A rua soube na sexta. No sábado, {W} descobriu onze primos.' },
  foto: { p: ['Na sala {dW} tem uma foto com alguém recortado.', '{W} pergunta pela saúde {dV} e finge que é por educação.', 'Todo dia dez de maio, {W} e {V} fecham a janela no mesmo horário.'],
    v: 'A pessoa recortada na foto da sala {dW} é {V}. O noivado durou um ano e quatro meses. Cada lado ficou com metade da foto.',
    g: 'Você guardou. A foto {dW} agora fica virada para a rua.', c: 'Você contou no lugar errado, e a rua inteira passou a deixar {WV:os dois sozinhos|as duas sozinhas} na fila. Hoje {WV:eles|elas} conversam. Sobre a fila.' },
  casa: { p: ['Na casa {dW}, a luz do quarto dos fundos acende às nove, todo dia, e apaga às dez.', '{W} compra comida para dois. {W} mora só.', 'Das nove às dez, quem passa na calçada {dW} ouve alguém ler em voz alta.'],
    v: 'Você passou às nove e a janela estava aberta. {W} lê em voz alta toda noite, para o telefone. Do outro lado da linha, a irmã {A0} não enxerga mais.',
    g: 'Você guardou. Às nove, você passou a desligar a televisão. A leitura é boa.', c: 'A rua soube. Às nove da noite, agora, tem gente sentada na calçada {dW}. {W} lê mais alto e não comenta.' },
  cao: { p: ['{D} janta em quatro casas. Em cada uma, com fome.', '{D} apareceu de coleira nova. No dia seguinte, com outra.', '{D} vai ao veterinário toda hora e volta ofendido.'],
    v: 'O veterinário espalhou as fichas no balcão. {D} tem cinco carteiras de vacina, com cinco nomes, todas em dia. Cada casa da rua achava que era a única.',
    g: 'Você guardou. {D} continua com a melhor saúde da cidade.', c: 'A rua soube e fez uma reunião. Ficou decidido que tudo continua igual, mas agora com escala.' }
};
X.CHEIRO = { pad: 'pão', bar: 'azeitona', ban: 'papel novo', sal: 'laquê', ofi: 'graxa', mer: 'sabão em pó', cos: 'ferro de passar', fof: 'café', mur: 'cimento', mus: 'óleo de trompete', gat: 'gato', bol: 'grama', vas: 'folha seca', cri: 'giz de cera', lon: 'gasolina', nov: 'plástico novo' };

// ======================================================================
// OS OITO ANOS: b: botão · r: na hora · e: ecos (o primeiro, poucos anos depois; o segundo, muitos) · v: a volta · f: quem nunca saiu
// c: contar · q: ficar quieto · m: mexer de novo · t: ao tocar no desenho · h: para o filho ou a filha · ic · mem: momento da vida
// ======================================================================
X.OITO = {
  placa: { ic: '🖍️', b: 'Consertar a placa da rua com canetão', mem: 'Mexeu na placa da rua, aos {i8} anos',
    r: 'Você subiu no muro e mexeu em {letras} da placa. A {R0} agora é {R1}. {D}, o cachorro de todos, viu.',
    e: ['Chegou uma carta endereçada à {R1}. Chegou certo.', 'A prefeitura trocou a placa da sua rua de infância. A nova diz {R1}, em letra oficial.'],
    v: 'A placa da esquina é nova, de metal, com o brasão da prefeitura: {R1}. Embaixo, em letra menor: "nome tradicional". Você tinha {i8} anos e um canetão.',
    f: 'Uma pesquisadora da prefeitura quer saber de onde vem o nome {R1}. A rua inteira apontou para a sua janela, porque você é quem mora aqui há mais tempo.',
    m: ['Voltar à noite com um canetão', 'Você esperou escurecer e subiu no muro com muito mais cuidado do que da outra vez. Pôs um acento onde não precisava. Deve levar uns vinte anos.'],
    c: '{Z} não acreditou que foi você. Você pediu um papel e escreveu o nome com a mesma letra torta. {Z} acreditou.',
    q: 'Você perguntou de onde veio o nome. {Z} contou uma história de 1910, com uma princesa. Era ótima. Você não corrigiu.',
    l: ["Contar que foi você","Perguntar de onde veio o nome"], F: [["Contar a verdade","\"Fui eu, com um canetão\", você disse. Ela anotou, riscou e pediu uma história melhor."],["Inventar uma princesa","Você falou de uma princesa que passou por aqui em 1910. Está no site da prefeitura."]],
    x: [18,"A prefeitura corrigiu a placa da sua rua de infância. Agora tem acento."],
    z: "O correio continua entregando na {R1}.",
    t: 'A placa que você mudou aos {i8} anos. Hoje é o nome da rua.', h: 'O nome da rua onde {P} cresceu sempre te pareceu estranho: {R1}. Atrás da placa, a canetão, tem uma data e a letra {dP}, de criança.' },
  mao: { ic: '✋', b: 'Pôr a mão no cimento fresco', mem: 'Deixou a mão no cimento da calçada, aos {i8} anos',
    r: 'A calçada {dA} ainda estava mole. Você pôs a mão. {D}, o cachorro de todos, pôs a pata do lado.',
    e: ['Refizeram a calçada {dA}. O pedreiro desviou do pedaço com a sua mão.', 'Na sua rua de infância, uma criança mediu a mão na sua marca do cimento. Falta um ano.'],
    v: 'A calçada é outra, mas no canto ainda estão a sua mão, aos {i8} anos, e a pata de {D}. Você se abaixou e pôs a mão em cima. Sobrou mão para todo lado.',
    f: 'Vão refazer a calçada inteira. O pedreiro parou em frente à marca da sua mão e da pata de {D} e veio perguntar o que fazer.',
    m: ['Esperar o pedreiro ir almoçar', 'O cimento da casa ao lado estava fresco. Agora são duas mãos na calçada, com {n} anos de diferença e o mesmo dedo torto.'],
    c: 'Você contou para uma criança que estava olhando. Ela pôs a mão na marca. Serviu certinho. Ela tem {i8} anos.',
    q: 'Você se abaixou e limpou a terra das duas marcas. Primeiro a da pata.',
    l: ["Contar que a mão é sua","Limpar a terra"], F: [["Pedir para desviar","A calçada nova tem um quadrado velho no meio. O pedreiro cobrou a mais pelo contorno."],["Deixar refazer","Quando você voltou, a calçada estava lisa. O quadrado antigo, cortado com cuidado, estava encostado no seu portão."]],
    x: [5,"Na sua rua de infância apareceu uma terceira mão no cimento. É pequena. Tem {i8} anos, com certeza."],
    z: "Na calçada da {R}, a sua mão continua com {i8} anos.",
    t: 'A sua mão, aos {i8} anos, e a pata de {D}. O cimento lembra dos dois.', h: 'Na calçada da rua onde {P} cresceu tem uma mão de criança no cimento, ao lado de uma pata. O dedo torto é igual ao seu.' },
  gol: { ic: '🥅', b: 'Pintar um gol no muro', mem: 'Pintou um gol no muro da rua, aos {i8} anos',
    r: 'Você pintou duas traves e um travessão no muro {dA}. Saiu torto. Do lado esquerdo é mais fácil fazer gol.',
    e: ['{A} pintou o muro inteiro de amarelo, menos o gol.', 'Um menino da sua rua de infância assinou com um time grande. Só chuta no canto esquerdo.'],
    v: 'O muro mudou de cor várias vezes, e o gol continua lá, torto para o mesmo lado. Duas crianças discutiam se a bola tinha entrado. Entrou.',
    f: 'Vão pintar o muro. As crianças da rua fizeram fila na frente do gol, de braço cruzado, e mandaram chamar você.',
    m: ['Buscar uma lata de tinta branca', 'Você reforçou as duas traves. O travessão você deixou torto.'],
    c: 'Você contou que foi você que pintou. A goleira pensou um pouco. "Então foi você que entortou?"',
    q: 'A bola veio no seu pé. Você bateu no canto esquerdo. Entrou. Você foi embora andando normalmente, até a esquina.',
    l: ["Contar que foi você que pintou","Ficar para ver o jogo"], F: [["Defender o gol","Você ficou no gol enquanto o pintor esperava. Tomou quatro. Pintaram em volta."],["Deixar com o pintor","O pintor olhou o gol, olhou a fila e mediu com a mão. \"Esse canto esquerdo é fácil\", disse. Pintou em volta."]],
    x: [6,"As crianças da sua rua de infância montaram um time. O nome é Canto Esquerdo."],
    z: "Na {R}, o canto esquerdo continua fácil.",
    t: 'O gol que você pintou aos {i8} anos. O canto esquerdo continua fácil.', h: 'Na rua onde {P} cresceu, as crianças jogam num gol pintado torto. Na trave tem uma inicial. É a letra {dP}.' },
  tampa: { ic: '🧢', b: 'Escrever a sua inicial no asfalto, com tampinhas', mem: 'Escreveu a inicial no asfalto com tampinhas, aos {i8} anos',
    r: 'O sol amoleceu o asfalto. Você afundou 31 tampinhas com o calcanhar, em forma de {I}. Ficou com o pé preto até quinta.',
    e: ['Recapearam a rua. O {I} de tampinhas apareceu de novo em dois meses.', 'Na sua rua de infância, dizem que o {I} de tampinhas marca alguma coisa. Ninguém estaciona em cima.'],
    v: 'No meio da rua, lisas de tanto pneu, 29 tampinhas ainda formam um {I}. Faltam duas.',
    f: 'A rua vai virar calçadão. O engenheiro parou em cima do {I} de tampinhas e quis saber o que aquilo marcava.',
    m: ['Pôr as duas que faltam', 'Você comprou duas garrafas, bebeu uma e deu a outra. Quando o sol amoleceu o chão, usou o calcanhar. São 31 de novo.'],
    c: 'Você contou para {Z}. {Z} olhou o {I}, olhou para você e disse: "Eu sempre achei que era hidrante".',
    q: 'Você ficou olhando até um carro buzinar. O carro desviou do {I}.',
    l: ["Contar que o {I} é seu","Ficar olhando"], F: [["Dizer o que marca","\"Marca eu\", você disse. Ele pôs na planta: ponto {I}."],["Dizer que é hidrante","Você disse que era hidrante. O calçadão fez uma curva de três metros em volta."]],
    x: [5,"Recapearam de novo a sua rua de infância. O {I} já apareceu. São 31."],
    z: "No asfalto da {R}, os carros continuam desviando do {I}.",
    t: 'O {I} é seu. Você tinha {i8} anos e 31 tampinhas.', h: 'No asfalto da rua onde {P} cresceu tem um {I} de tampinhas. Você achou coincidência até contar: são 31, e {P} conta tudo até 31.' },
  lata: { ic: '🥫', b: 'Passar um telefone de lata até a casa da frente', mem: 'Ligou duas casas com um telefone de lata, aos {i8} anos',
    r: 'Você furou duas latas e esticou o barbante até a janela de {K}, na casa da frente. A primeira frase foi "oi". A segunda foi "oi?".',
    e: ['O barbante do telefone de lata arrebentou com a chuva. De manhã estava emendado, e não foi você.', 'Passaram um cabo novo na sua rua de infância. O técnico desviou do barbante: achou que era instalação.'],
    v: 'O barbante ainda atravessa a rua, da sua janela até a de {K}. Tem emenda de linha, de fio dental e de cadarço. Alguém trocou as latas.',
    f: 'Uma equipe quer tirar o barbante que atravessa a rua. Perguntaram a quem pertence a linha. Do outro lado, {K} abriu a janela.',
    m: ['Emendar onde está fraco', 'Você emendou o barbante com o cordão do seu casaco. Antes de ir embora, falou "oi" na lata, por via das dúvidas.'],
    c: 'Você bateu na casa de {K}. Fazia {n} anos. {K} olhou para você, olhou para a lata e disse: "Caiu a ligação".',
    q: 'Você encostou o ouvido na lata. Do outro lado, alguém respirou e disse: "Oi?"',
    l: ["Bater na casa de {K}","Encostar o ouvido na lata"], F: [["Dizer que a linha está em uso","\"A linha está em uso\", disseram as duas janelas, ao mesmo tempo. A equipe foi embora."],["Deixar tirar","Desceram o barbante com cuidado e entregaram uma lata em cada casa. À noite, {K} jogou uma ponta nova."]],
    x: [6,"{K} tentou te ligar pela lata. De longe não pegou. Aí ligou pelo telefone."],
    z: "Na {R}, o barbante continua esticado entre as duas janelas.",
    t: 'O seu telefone de lata. A linha está muda, mas está esticada.', h: 'Na rua onde {P} cresceu, um barbante liga duas janelas. Você encostou o ouvido na lata. Alguém perguntou por {P}, pelo apelido.' },
  tenis: { ic: '👟', b: 'Jogar o tênis no fio', mem: 'Jogou o tênis no fio da rua, aos {i8} anos',
    r: 'Você errou três vezes. Na quarta, o par se enrolou no fio e ficou. Você voltou para casa de meia e disse que não sabia de nada.',
    e: ['Apareceu outro par de tênis no fio da rua. O seu tem companhia.', 'Na sua rua de infância, quem faz {i8} anos joga um par de tênis no fio. São onze pares. Ninguém sabe quem começou.'],
    v: 'Enterraram os fios da cidade inteira e deixaram este. Tem uns trinta pares de tênis nele. O primeiro, já sem cor, é o seu. Embaixo, uma criança amarrava um cadarço no outro.',
    f: 'Vão enterrar os fios da cidade. O eletricista contou trinta pares de tênis neste e veio perguntar se pode cortar.',
    m: ['Tirar os sapatos', 'Você jogou os seus sapatos no fio. Enrolou de primeira. São {n} anos de experiência. Voltou para casa de meia.'],
    c: 'Você contou que o primeiro par era seu. "Por que você jogou?", perguntou a criança. Você pensou bastante. Ainda não sabe.',
    q: 'A criança errou três vezes. Na quarta, enrolou. Você bateu palmas e não explicou.',
    l: ["Contar que o primeiro é seu","Assistir"], F: [["Pedir para deixar","Ele enterrou todos os outros fios da cidade. Este ficou, com uma plaquinha: \"em uso\"."],["Deixar cortar","Ele subiu, olhou o primeiro par e desceu. Disse que esqueceu o alicate. Esqueceu nas três semanas seguintes também."]],
    x: [5,"No fio da sua rua de infância apareceu um par de sapatos sociais ao lado do seu. Mais alguém voltou para casa de meia."],
    z: "Na {R}, alguém que fez {i8} anos hoje está mirando no fio.",
    t: 'O primeiro par é o seu. Era o único que servia.', h: 'Na rua onde {P} cresceu, tem um fio cheio de tênis. No par mais velho, na sola, está escrito o nome {dP}, com telefone, para o caso de perder.' },
  pato: { ic: '🦆', b: 'Pendurar uma placa: CUIDADO COM O PATO', mem: 'Avisou a rua sobre um pato que não existia, aos {i8} anos',
    r: 'Você escreveu num pedaço de madeira e pendurou no portão {dA}. Não existe pato.',
    e: ['{A} teve que explicar o pato pela terceira vez este mês. Agora diz que ele está descansando.', 'A prefeitura pôs uma placa oficial na sua rua de infância: um triângulo amarelo com um pato.'],
    v: 'Na entrada da rua tem uma placa oficial, amarela, com um pato. As pessoas atravessam olhando para os dois lados e para baixo. Nunca houve pato.',
    f: 'Veio um fiscal contar o pato da rua. Todos os vizinhos juraram que ele estava ali agora mesmo. Olharam para você.',
    m: ['Voltar no sábado com um pato', 'Você soltou um pato na rua. Agora existe pato. {Z} olhou bem e disse que o antigo era maior.'],
    c: 'Você contou a {Z} que inventou o pato aos {i8} anos. {Z} baixou a voz: "Fala baixo. Ele não gosta".',
    q: 'Você atravessou a rua olhando para baixo. Da outra calçada, {Z} fez que sim com a cabeça.',
    l: ["Contar que inventou o pato","Atravessar com cuidado"], F: [["Confirmar o pato","Você disse que ele era bravo, mas justo. Foi para a ficha. A rua ganhou verba para milho."],["Contar a verdade","Você contou que inventou tudo aos {i8} anos. O fiscal fechou a pasta e perguntou, baixinho: \"Ele mandou você dizer isso?\""]],
    x: [4,"O pato da sua rua de infância arranjou companhia. São onze. Trocaram a placa por uma no plural."],
    z: "Na {R}, as pessoas continuam atravessando com cuidado.",
    t: 'A placa do pato. Você tinha {i8} anos. O pato, nenhum.', h: 'Na rua onde {P} cresceu, todo mundo tem medo de um pato. {P} nunca conseguiu contar essa história até o fim sem rir.' },
  degrau: { ic: '🪜', b: 'Sentar no degrau e olhar a rua', mem: '',
    r: 'Você sentou no degrau e olhou a rua até escurecer. Não fez nada. Foi uma tarde ótima.',
    e: ['Você ainda senta no mesmo degrau. {A} passa e diz: "Segurando a casa?"', 'Uma foto antiga da sua rua de infância apareceu num jornal da cidade. No canto, tem uma criança sentada num degrau.'],
    v: 'Você procurou na rua alguma coisa sua e não tinha deixado nada. Aí viu o degrau. Está gasto de um lado só, do seu tamanho aos {i8} anos.',
    f: 'O pedreiro disse que o degrau da sua casa está gasto de um lado só e que dá para nivelar.',
    m: ['Sentar mais um pouco', 'Você sentou no lado gasto e olhou a rua até escurecer. Foi a segunda tarde ótima.'],
    c: '{Z} parou na sua frente. "Você é aquela criança do degrau." Era. {Z} sentou do lado gasto e deixou você com o outro.',
    q: 'Você passou a mão no degrau e foi embora devagar. Na esquina, olhou para trás. Já tinha outra criança.',
    l: ["Esperar alguém passar","Passar a mão no degrau"], F: [["Deixar torto","Ele deixou. Antes de ir, sentou um minuto, para entender. Ficou até escurecer."],["Mandar nivelar","Ele nivelou. No dia seguinte você sentou, levantou e foi procurar uma pedra para pôr do lado."]],
    x: [5,"Puseram uma almofada no degrau da sua rua de infância. Do lado gasto."],
    z: "Na {R}, tem uma criança sentada do lado gasto.",
    t: 'O degrau gasto de um lado só. O lado é o seu.', h: 'Na casa onde {P} cresceu, o degrau da frente é gasto de um lado só. Você sentou ali sem pensar. Serviu.' }
};
// ======================================================================
// BATER NA PORTA depois que a pessoa já te conhece. o: condição · as outras falas estão em X.T[tipo].p
// ======================================================================
X.VIS = [
  ['Vocês ficaram em pé no portão, dizendo "bom, vou indo", por quarenta minutos.'], ['{A} contou uma história que você já conhecia. Desta vez, com outro final.'], ['Você ficou para o café. Vieram três tipos de bolacha e um tipo de silêncio, dos bons.'],
  ['{A} mostrou as fotos da rua antiga. Em metade delas, tem um pedaço da sua orelha.', 'velho'], ['{A} perguntou do trabalho e respondeu antes de você.', 'job'], ['{A} perguntou das crianças e deu um conselho que já estava vencido.', 'kid'],
  ['{A} abriu a porta de avental. Você saiu com um pote. Vai ter que devolver o pote.'], ['Você emprestou uma escada. {A} disse que devolve sábado. Não disse qual.', 'a'], ['{A} te pediu para ler uma letra pequena. Era a validade. Você leu em silêncio e jogou fora.', 'a'],
  ['Você ajudou {A} a mudar o sofá de lugar. Depois, a voltar o sofá.', 'a'], ['{A} deixou você apertar todos os botões do controle. A televisão ficou em outro idioma.', 'k'], ['{A} te ensinou a assobiar com dois dedos. A rua inteira agradeceu, por educação.', 'k'],
  ['Choveu, e vocês dois ficaram na porta olhando a chuva como se fosse jogo.'], ['{A} não estava. Você deixou um recado com a janela da frente, que anotou.'], ['{A} te deu uma muda. "Não mata", disse. Era um pedido.', 'a']
];
X.VIS_B = ['{A} te contou o lado {A:dele|dela} {dabriga}. Você ouviu tudo e concordou com o relógio.', '{A} apontou a casa {dB} com o queixo e suspirou. É {abriga}.'];
X.VIS_Z = ['{Z} te reconheceu pelo jeito de andar.', '{Z} disse que você não mudou nada e te chamou por outro nome.', '{Z} perguntou se você ainda tinha medo do portão.', '{Z} mediu você com os olhos e disse: "Cresceu". Você tem {n} anos.'];
// o que o vizinho deixa para você quando morre: [texto, momento]
X.DEIXA = { pad: ['a receita do sonho, com um ingrediente riscado', 'a receita do sonho'], bar: ['o caderno do fiado, com a sua conta paga', 'o caderno do fiado'], ban: ['uma revista de palavras cruzadas. Faltava uma', 'a revista de palavras cruzadas'], sal: ['a tesoura de ouro, que era de latão', 'a tesoura'], ofi: ['a chave que serve em tudo', 'a chave que serve em tudo'], mer: ['o lápis da orelha', 'o lápis da orelha'], cos: ['a almofada de alfinetes', 'a almofada de alfinetes'],
  fof: ['a cadeira do portão', 'a cadeira do portão'], mur: ['a trena', 'a trena'], mus: ['o trompete e um pedido de desculpas à rua', 'o trompete'], gat: ['dois gatos. Vieram nove', 'dois gatos, que eram nove'], bol: ['catorze bolas e um bilhete: "eram suas"', 'catorze bolas'], vas: ['a vassoura', 'a vassoura'], cri: ['um desenho seu, de quando você passava na calçada', 'um desenho'], lon: ['a chave do carro da lona', 'a chave do carro da lona'], nov: ['uma amostra grátis, fechada', 'uma amostra grátis'] };
// quem mora ao lado na casa própria ou alugada vem do home.js; aqui, só como a rua vê
X.NB = { fofoca: ['fof', 'Sabe quem chegou, a que horas e com qual sapato.'], barulho: ['mus', 'O som da casa chega antes de você virar a esquina.'], prest: ['vas', 'Já consertou alguma coisa em todas as casas. Em duas, foi a mesma coisa.'], sindico: ['mur', 'Tem uma caderneta. A rua inteira está nela, em ordem alfabética.'] };
X.CASA = ['A sua. A caixa de correio vermelha foi ideia de quem morava antes.', 'A sua. Da calçada, parece mais arrumada.', 'A sua. A luz da sala fica acesa quando você esquece, e a rua comenta.'];
X.PRED = ['O seu prédio. A janela acesa é a sua.', 'O seu prédio. No elevador, todo mundo olha o número subir.'];
X.CAO_T = ['{D} não é de ninguém e janta em quatro casas.', '{D} acompanha todo mundo até a esquina e volta com outra pessoa.', '{D} late só para um carro. É sempre o mesmo carro.', '{D} dorme no meio da rua. A rua desvia.'];
X.ARV_T = [['O toco da árvore. Virou banco, mesa e, uma vez, palco.'], ['A árvore da rua. Já segurou pipa, faixa e um primo de alguém.', 'A árvore da rua. A sombra das três é disputada.'], ['A muda que você plantou. Já pensa que é árvore.'], ['A árvore que você não deixou cortar. O jardineiro cumprimenta.']];

// ======================================================================
X.OITO_T = ['São três da tarde e a rua está dormindo. Você tem {i8} anos e nenhum plano.', 'Os adultos da rua estão dentro de casa, com o ventilador ligado. Você tem {i8} anos e a tarde inteira.', 'Você tem {i8} anos. A rua está vazia até as quatro, e a lição pode esperar até domingo à noite.'];

// ======================================================================
// A RUA REPARA NA SUA VIDA (linha que entra no lugar de uma morna)
// ======================================================================
X.EU = {
  bebe: ['{A} soube do bebê antes de você contar. Já tinha um casaquinho pronto, amarelo, para garantir.', 'A rua desceu para ver o bebê. {A} disse que é a cara do carteiro e depois explicou que era elogio.'],
  casou: ['A rua inteira foi ver você sair para o casamento. {A} jogou arroz. Já temperado.', '{A} chorou no seu casamento mais do que a família. Levou marmita.'],
  luto: ['Em uma semana, seis vizinhos trouxeram seis lasanhas. {A} trouxe um garfo.', '{A} bateu na porta, não disse nada e lavou a sua louça. Foi embora com o pano de prato no ombro.'],
  solto: ['Você voltou para casa. A rua abaixou a televisão. {A} varreu a sua calçada e disse que já ia varrer mesmo.'],
  fama: ['{A} contou para uma repórter que sempre soube que você ia longe. Para outra, contou da vez da vidraça.', 'Tem excursão parando em frente da sua casa. {A} cobra pela explicação.'],
  desem: ['A rua soube da demissão. {A} passou o dia pedindo ajuda para carregar coisas leves.'],
  sep: ['A rua soube da separação pelo caminhão. {A} apareceu com uma caneca. "Levaram as canecas, não levaram?" Levaram.', 'A rua soube da separação pelo caminhão. {A} ficou do seu lado antes de ouvir a história.']
};
})();
