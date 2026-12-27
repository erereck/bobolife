/* BoboLife — Cidades brasileiras (prefixo cd_, estado G.cd): ficha de cada cidade, "Mudar de cidade" (família, moradia e saudade),
   identidade no diário e custo de vida suave. Sem popup de sistema: só ações do jogador e linhas no diário. */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
const CD = B.sys.cidades = {};
const esc = s => B.esc(String(s ?? ''));
const P = x => B.price(x);
const R$ = v => B.fmt(v);
const cap = s => { s = String(s || ''); return s ? s[0].toUpperCase() + s.slice(1) : s; };
const joinE = a => (a.length <= 1 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1]);
const fresh = (k, arr) => (B.freshPick ? B.freshPick(k, arr) : B.pick(arr));

// ======================================================================
// ficha das cidades brasileiras (as 42 de data/base.js)
// r região · lt 1 = litoral · cl clima: quente | seco | chuvoso | frio (inverno de verdade) | ameno
// ca custo de vida (0,85–1,25) · sa salário (0,90–1,15)
// co comidas (só coisas de comer) · bb bebida típica (opcional)
// fe festa (com artigo) · fq detalhe da festa (só na tela) · fk tipo: p popular, r religiosa, c cultural
// hol família de feriado do holidays.js que já conta a mesma festa (a linha do diário não repete no mesmo ano)
// so expressão do sotaque · sx o que ela quer dizer · og orgulho local · cx frase de clima própria (opcional)
// Na dúvida, o texto fica genérico: nada de fato errado sobre cidade real.
// ======================================================================
const FICHA = {
  'São Paulo': { r: 'Sudeste', lt: 0, cl: 'ameno', ca: 1.20, sa: 1.15, co: ['pastel de feira', 'coxinha de padaria', 'sanduíche de mortadela'], fe: 'a Festa da Achiropita', fq: 'no Bixiga, em agosto', fk: 'p', so: 'mano', sx: 'Serve para cumprimentar, pedir informação e encerrar a discussão.', og: 'Tem tudo aberto de madrugada, até padaria com fila.', cx: 'A garoa de São Paulo não chega a molhar, mas também não deixa o cabelo em paz.' },
  'Rio de Janeiro': { r: 'Sudeste', lt: 1, cl: 'quente', ca: 1.20, sa: 1.10, co: ['biscoito de polvilho', 'bolinho de bacalhau', 'açaí na tigela'], bb: 'mate gelado', fe: 'o Réveillon de Copacabana', fq: 'de branco, com flor para Iemanjá', fk: 'p', hol: 'reveillon', so: 'caraca', sx: 'Serve para espanto, elogio e susto, às vezes no mesmo minuto.', og: 'Praia de manhã, trilha na floresta à tarde, e ainda chamar isso de rotina.', cx: 'No Rio de Janeiro, o verão de 40 graus não é exagero: é a previsão do tempo.' },
  'Belo Horizonte': { r: 'Sudeste', lt: 0, cl: 'ameno', ca: 1.00, sa: 1.05, co: ['pão de queijo', 'feijão tropeiro', 'queijo com goiabada'], fe: 'o Carnaval de rua', fq: 'que cresceu e não parou mais', fk: 'p', hol: 'carnaval', so: 'uai', sx: 'Serve para espanto, para concordar e para dizer "tá bom" sem dizer nada.', og: 'Tem boteco em toda esquina, e cada um jura que serve o melhor torresmo.' },
  'Salvador': { r: 'Nordeste', lt: 1, cl: 'quente', ca: 0.95, sa: 0.95, co: ['acarajé', 'moqueca', 'cocada'], fe: 'a Lavagem do Bonfim', fq: 'em janeiro', fk: 'p', so: 'ó paí, ó', sx: 'Quer dizer "olha só isso", e serve para apontar qualquer absurdo do dia.', og: 'Tem festa de rua quase toda semana, e ninguém precisa de convite.' },
  'Recife': { r: 'Nordeste', lt: 1, cl: 'quente', ca: 0.95, sa: 0.98, co: ['bolo de rolo', 'cartola', 'tapioca'], bb: 'caldo de cana', fe: 'o Galo da Madrugada', fq: 'no sábado de Carnaval', fk: 'p', hol: 'carnaval', so: 'visse', sx: 'É o "viu?" pernambucano, e fecha qualquer frase, até as que não perguntam nada.', og: 'Frevo na rua, sem ensaio e sem hora para acabar.' },
  'Fortaleza': { r: 'Nordeste', lt: 1, cl: 'quente', ca: 0.90, sa: 0.92, co: ['baião de dois', 'caranguejo', 'tapioca'], fe: 'o Fortal', fq: 'o carnaval fora de época', fk: 'p', so: 'macho', sx: 'Vale para qualquer pessoa, de qualquer gênero, e quase sempre vem antes de uma piada.', og: 'Sol o ano inteiro e a fama de ter o povo mais piadista do país.' },
  'Porto Alegre': { r: 'Sul', lt: 0, cl: 'frio', ca: 1.05, sa: 1.04, co: ['churrasco de domingo', 'xis', 'cuca'], bb: 'chimarrão', fe: 'a Semana Farroupilha', fq: 'em setembro', fk: 'p', so: 'bah', sx: 'É espanto, alegria e concordância ao mesmo tempo.', og: 'O pôr do sol no Guaíba é o mais bonito do mundo, e não adianta discutir.', cx: 'Porto Alegre tem dois climas: o calorão de janeiro e o minuano de julho.' },
  'Curitiba': { r: 'Sul', lt: 0, cl: 'frio', ca: 1.08, sa: 1.08, co: ['pinhão cozido', 'barreado', 'carne de onça'], fe: 'o Festival de Teatro', fq: 'entre março e abril', fk: 'c', so: 'vina', sx: 'É salsicha. Pedir "salsicha" em Curitiba entrega na hora que você é de fora.', og: 'Parques por toda parte, ônibus expresso e um jeito organizado de fazer tudo funcionar.', cx: 'Curitiba consegue ter as quatro estações no mesmo dia, e o curitibano sai de casa preparado para todas.' },
  'Manaus': { r: 'Norte', lt: 0, cl: 'chuvoso', ca: 1.10, sa: 1.05, co: ['tacacá', 'x-caboquinho', 'tambaqui assado'], fe: 'o Festival Amazonas de Ópera', fq: 'no Teatro Amazonas', fk: 'c', so: 'leseira', sx: 'É bobeira, preguiça ou besteira. "Deixa de leseira" resolve qualquer discussão.', og: 'O encontro das águas, onde o rio escuro e o barrento correm lado a lado sem se misturar.' },
  'Belém': { r: 'Norte', lt: 0, cl: 'chuvoso', ca: 1.00, sa: 0.98, co: ['açaí com peixe frito', 'pato no tucupi', 'tacacá'], fe: 'o Círio de Nazaré', fq: 'no segundo domingo de outubro', fk: 'r', hol: 'cirio', so: 'égua', sx: 'Vai do espanto ao elogio, e às vezes é as duas coisas.', og: 'Açaí de verdade é aqui, e ninguém precisa discutir isso.', cx: 'Em Belém, dá para marcar compromisso "depois da chuva da tarde", e todo mundo entende o horário.' },
  'Goiânia': { r: 'Centro-Oeste', lt: 0, cl: 'seco', ca: 0.98, sa: 0.98, co: ['pamonha', 'arroz com pequi', 'empadão goiano'], fe: 'a Pecuária', fq: 'com rodeio e show sertanejo', fk: 'p', so: 'trem', sx: '"Trem" é coisa, situação, problema ou comida. "Esse trem tá bão" serve para tudo.', og: 'Capital do sertanejo, onde até o vizinho canta afinado.' },
  'Florianópolis': { r: 'Sul', lt: 1, cl: 'ameno', ca: 1.25, sa: 1.05, co: ['ostra', 'tainha na brasa', 'sequência de camarão'], fe: 'a Festa da Tainha', fq: 'no inverno', fk: 'p', so: 'ó-lhó-lhó', sx: 'É o espanto do manezinho: quanto mais "lhó", maior o espanto.', og: 'Dizem que são mais de 40 praias, e cada morador tem a sua favorita e não conta qual.', cx: 'Em Florianópolis, quando o vento sul chega, a ilha inteira troca a canga pelo casaco.' },
  'Brasília': { r: 'Centro-Oeste', lt: 0, cl: 'seco', ca: 1.22, sa: 1.12, co: ['galinhada', 'pastel com caldo de cana', 'pão de queijo'], fe: 'o Festival de Cinema', fq: 'um dos mais antigos do país', fk: 'c', so: 'véi', sx: 'Vocativo oficial do candango, usado com qualquer um, do colega ao chefe.', og: 'Cidade planejada em forma de avião, com um céu azul que cansa de tão bonito.' },
  'Natal': { r: 'Nordeste', lt: 1, cl: 'quente', ca: 0.92, sa: 0.92, co: ['ginga com tapioca', 'carne de sol', 'camarão'], fe: 'o Carnatal', fq: 'o carnaval fora de época, em dezembro', fk: 'p', so: 'oxe', sx: 'Serve de espanto, de risada e de "como assim?".', og: 'Dunas, praias de água morna e um cajueiro gigante que os potiguares mostram com orgulho.' },
  'Campinas': { r: 'Sudeste', lt: 0, cl: 'quente', ca: 1.10, sa: 1.10, co: ['pastel de feira', 'pão na chapa', 'cachorro-quente de carrinho'], fe: 'a festa junina do bairro', fk: 'p', hol: 'junina', so: 'ô loco', sx: 'Serve de espanto, de elogio e de "nem me fala".', og: 'Universidade, tecnologia e um jeito de trabalhar que não para nunca.' },
  'Vitória': { r: 'Sudeste', lt: 1, cl: 'quente', ca: 1.05, sa: 1.04, co: ['moqueca capixaba', 'torta capixaba', 'casquinha de siri'], fe: 'a Festa da Penha', fq: 'no convento, em Vila Velha', fk: 'r', so: 'pocar', sx: 'É o "estourar" capixaba: o pneu poca, o balão poca e a turma poca de rir.', og: '"Moqueca é capixaba, o resto é peixada", e não adianta discutir.' },
  'João Pessoa': { r: 'Nordeste', lt: 1, cl: 'quente', ca: 0.88, sa: 0.90, co: ['tapioca', 'carne de sol com macaxeira', 'cocada'], fe: 'a Festa das Neves', fq: 'em agosto', fk: 'p', so: 'arretado', sx: 'Quer dizer "muito bom", e cabe em quase qualquer frase.', og: 'A Ponta do Seixas, o ponto mais a leste das Américas, com fila para a foto.' },
  'Maceió': { r: 'Nordeste', lt: 1, cl: 'quente', ca: 0.88, sa: 0.90, co: ['sururu', 'tapioca', 'cocada'], fe: 'a festa junina na orla', fk: 'p', hol: 'junina', so: 'vixe', sx: 'Dita para surpresa, desistência ou "não acredito".', og: 'Piscinas naturais de água clara, que aparecem quando a maré baixa.' },
  'Cuiabá': { r: 'Centro-Oeste', lt: 0, cl: 'quente', ca: 0.98, sa: 0.98, co: ['arroz Maria Isabel', 'ventrecha de pacu', 'farofa de banana'], fe: 'a Festa de São Benedito', fq: 'com siriri e cururu', fk: 'r', so: 'tchá por Deus', sx: 'Espanto cuiabano, com o "tch" bem caprichado.', og: 'O Pantanal fica logo ali, e o calor faz questão de lembrar que esta é uma das capitais mais quentes do país.' },
  'Teresina': { r: 'Nordeste', lt: 0, cl: 'quente', ca: 0.85, sa: 0.90, co: ['paçoca de carne de sol', 'galinha caipira', 'arroz Maria Isabel'], bb: 'cajuína', fe: 'a festa junina', fk: 'p', hol: 'junina', so: 'pense num', sx: 'É a medida piauiense de tudo: "pense num calor", "pense numa festa".', og: 'Cidade entre dois rios, o Parnaíba e o Poti, com pôr do sol de cartão-postal.', cx: 'Em Teresina, o B-R-O-Bró, de setembro a dezembro, é quase uma quinta estação: calor de forno e nenhuma nuvem.' },
  'São Luís': { r: 'Nordeste', lt: 1, cl: 'chuvoso', ca: 0.88, sa: 0.90, co: ['arroz de cuxá', 'torta de camarão', 'juçara com farinha'], fe: 'o Bumba meu boi', fq: 'no período junino', fk: 'p', hol: 'saojoao', so: 'eita', sx: 'Serve de espanto e de "ô, menino!", para qualquer assunto.', og: 'Casarões cobertos de azulejos portugueses e um sotaque que, dizem os ludovicenses, é o mais bonito do Brasil.' },
  'Campo Grande': { r: 'Centro-Oeste', lt: 0, cl: 'quente', ca: 0.95, sa: 0.95, co: ['sobá', 'chipa', 'sopa paraguaia'], bb: 'tereré', fe: 'a Expogrande', fq: 'com rodeio e show', fk: 'p', so: 'rapaz', sx: 'Vocativo para qualquer pessoa, de qualquer idade, na roda de tereré.', og: 'Terra do tereré gelado passando de mão em mão, e do sobá da Feira Central.' },
  'Aracaju': { r: 'Nordeste', lt: 1, cl: 'quente', ca: 0.88, sa: 0.90, co: ['caranguejo', 'amendoim cozido', 'tapioca'], fe: 'o Forró Caju', fq: 'no São João', fk: 'p', hol: 'saojoao', so: 'oxente', sx: 'Espanto, dúvida e "deixa de besteira", tudo numa palavra só.', og: 'A orla de Atalaia e o pôr do sol com a família na areia.' },
  'Londrina': { r: 'Sul', lt: 0, cl: 'ameno', ca: 0.95, sa: 0.95, co: ['pastel de feira', 'bolinho de chuva', 'pão de queijo'], bb: 'café coado', fe: 'o Festival Internacional de Londrina', fq: 'de teatro', fk: 'c', so: 'piá', sx: 'No Paraná, criança é "piá", e o termo vale até para marmanjo de trinta anos.', og: 'Cidade pé-vermelho: a terra roxa gruda no tênis, e o orgulho, no peito.' },
  'Uberlândia': { r: 'Sudeste', lt: 0, cl: 'quente', ca: 0.98, sa: 0.98, co: ['pamonha', 'queijo minas', 'frango com quiabo'], fe: 'a festa junina', fk: 'p', hol: 'junina', so: 'uai', sx: 'No Triângulo, "uai" é espanto que dura a frase inteira.', og: 'Cidade grande que ainda tem cara de interior, e tem orgulho disso.' },
  'Santos': { r: 'Sudeste', lt: 1, cl: 'quente', ca: 1.12, sa: 1.06, co: ['pastel de camarão', 'peixe frito', 'bolinho de bacalhau'], bb: 'caldo de cana', fe: 'o Réveillon na praia', fq: 'com fogos sobre o mar', fk: 'p', hol: 'reveillon', so: 'né', sx: 'Serve de confirmação, pergunta e pedido de desculpas, tudo num só "né".', og: 'O jardim da orla é o maior do mundo, garantem os santistas, e o porto nunca dorme.' },
  'Niterói': { r: 'Sudeste', lt: 1, cl: 'quente', ca: 1.08, sa: 1.04, co: ['camarão ao alho', 'pastel de feira', 'peixe frito'], fe: 'o Réveillon na praia de Icaraí', fk: 'p', hol: 'reveillon', so: 'mermão', sx: 'É "meu irmão" com pressa, e vale para amigo, desconhecido e motorista de ônibus.', og: 'A vista do Rio do outro lado da baía e um museu que parece um disco voador.' },
  'Juiz de Fora': { r: 'Sudeste', lt: 0, cl: 'ameno', ca: 0.95, sa: 0.98, co: ['pão de queijo', 'doce de leite', 'tutu de feijão'], fe: 'a festa junina', fk: 'p', hol: 'junina', so: 'uai, sô', sx: 'Juiz de Fora fala com chiado de carioca e "uai" de mineiro, tudo na mesma frase.', og: 'Ar de serra e um jeito mineiro de resolver tudo na conversa.' },
  'Ribeirão Preto': { r: 'Sudeste', lt: 0, cl: 'quente', ca: 1.02, sa: 1.02, co: ['pastel de feira', 'sanduíche de pernil', 'pamonha'], bb: 'chope gelado', fe: 'o rodeio', fq: 'com show sertanejo', fk: 'p', so: 'ô, meu', sx: 'Chama atenção, cumprimenta e fecha o combinado, do jeito do interior paulista.', og: 'Capital do agronegócio e do chope gelado, porque o calor não perdoa.' },
  'Feira de Santana': { r: 'Nordeste', lt: 0, cl: 'quente', ca: 0.86, sa: 0.90, co: ['carne de sol', 'bolo de milho', 'cocada'], fe: 'a Micareta', fq: 'o carnaval fora de época que a cidade diz ter inventado', fk: 'p', so: 'oxe', sx: 'Serve de espanto e para dizer que o ônibus demorou.', og: 'Cidade da feira, onde tudo se negocia com um "vai, leva" no fim.' },
  'Caruaru': { r: 'Nordeste', lt: 0, cl: 'quente', ca: 0.85, sa: 0.90, co: ['carne de sol', 'pé de moleque', 'cuscuz'], fe: 'o São João de Caruaru', fk: 'p', hol: 'saojoao', so: 'arretado', sx: 'É o elogio máximo do agreste: arretado é bom, bonito e corajoso ao mesmo tempo.', og: 'Capital do forró, dizem os caruaruenses, e ninguém discute a quadrilha deles.' },
  'Petrolina': { r: 'Nordeste', lt: 0, cl: 'seco', ca: 0.88, sa: 0.90, co: ['bode assado', 'cuscuz', 'manga'], fe: 'o São João', fk: 'p', hol: 'saojoao', so: 'oxe', sx: 'Serve para espanto, risada e "que calor!".', og: 'Uva e manga saem daqui para o mundo, e o rio São Francisco faz o resto.' },
  'Blumenau': { r: 'Sul', lt: 0, cl: 'chuvoso', ca: 1.02, sa: 1.02, co: ['marreco recheado', 'cuca', 'strudel'], fe: 'a Oktoberfest', fq: 'em outubro', fk: 'p', hol: 'oktober', so: 'ó', sx: 'É "olha" com pressa: "ó, vem cá", "ó, que bonito", "ó, a chuva".', og: 'Casas em estilo enxaimel e cuca em todo café da tarde.' },
  'Joinville': { r: 'Sul', lt: 0, cl: 'chuvoso', ca: 1.05, sa: 1.05, co: ['marreco recheado', 'cuca', 'pastel de feira'], fe: 'o Festival de Dança', fq: 'em julho', fk: 'c', so: 'capaz', sx: 'Quer dizer "imagina!" ou "de jeito nenhum", dependendo da cara de quem fala.', og: 'A cidade das flores, das bicicletas e de um festival que transforma até a fila do mercado em coreografia.' },
  'Sobral': { r: 'Nordeste', lt: 0, cl: 'seco', ca: 0.85, sa: 0.90, co: ['baião de dois', 'carne de sol', 'cuscuz'], fe: 'a festa junina', fk: 'p', hol: 'junina', so: 'arriégua', sx: 'Espanto cearense de respeito, para calor, preço e notícia ruim.', og: 'Cidade conhecida pela educação, e onde um eclipse em 1919 ajudou a provar uma teoria famosa da física.' },
  'Itabuna': { r: 'Nordeste', lt: 0, cl: 'quente', ca: 0.87, sa: 0.90, co: ['moqueca', 'acarajé', 'cocada'], fe: 'a festa junina na praça', fk: 'p', hol: 'junina', so: 'mainha', sx: 'Chama a mãe, mas também serve para chamar qualquer pessoa querida.', og: 'Terra do cacau, e o chocolate que nasce dele vira assunto em qualquer conversa.' },
  'Pelotas': { r: 'Sul', lt: 0, cl: 'frio', ca: 0.92, sa: 0.92, co: ['doces finos', 'arroz com charque', 'pastel de carne'], bb: 'chimarrão', fe: 'a Fenadoce', fq: 'a feira nacional do doce', fk: 'p', so: 'bah', sx: 'Espanto, alegria e concordância, do jeito gaúcho.', og: 'Doces de tacho e uma tradição que passa de avó para neta.' },
  'Macapá': { r: 'Norte', lt: 0, cl: 'chuvoso', ca: 1.00, sa: 1.00, co: ['açaí', 'pirarucu', 'tacacá'], fe: 'o Marabaixo', fq: 'com tambor e saia rodada', fk: 'p', so: 'mana', sx: 'Dito para qualquer pessoa, do vendedor ao vizinho do outro lado da rua.', og: 'Cidade cortada pela linha do Equador, e com foto no Marco Zero para provar.' },
  'Boa Vista': { r: 'Norte', lt: 0, cl: 'quente', ca: 1.02, sa: 1.02, co: ['peixe na brasa', 'macaxeira', 'paçoca de carne'], fe: 'o arraial junino', fk: 'p', hol: 'junina', so: 'ô, rapaz', sx: 'Espanto e carinho, usado para começar qualquer conversa.', og: 'O lavrado a perder de vista e um pôr do sol que parece pintado.' },
  'Porto Velho': { r: 'Norte', lt: 0, cl: 'chuvoso', ca: 1.02, sa: 1.02, co: ['tambaqui', 'pupunha', 'açaí'], fe: 'o Arraial Flor do Maracujá', fq: 'no período junino', fk: 'p', hol: 'junina', so: 'pois é', sx: 'Concordância tranquila, usada no meio de qualquer história.', og: 'O rio Madeira de um lado e a velha ferrovia Madeira-Mamoré na memória da cidade.' },
  'Palmas': { r: 'Norte', lt: 0, cl: 'seco', ca: 0.95, sa: 0.98, co: ['peixe de rio', 'pamonha', 'tapioca'], fe: 'a festa junina', fk: 'p', hol: 'junina', so: 'bora', sx: 'Convite para sair, comer ou começar qualquer coisa.', og: 'Capital planejada há pouco tempo, com lago, praia de rio e muita área verde.' },
  'Rio Branco': { r: 'Norte', lt: 0, cl: 'chuvoso', ca: 1.00, sa: 1.00, co: ['baixaria', 'tacacá', 'castanha'], fe: 'a festa junina no parque', fk: 'p', hol: 'junina', so: 'ó lá', sx: 'Chama atenção com ou sem palavra: basta apontar com a boca.', og: 'Terra da floresta, e de um povo que cuida da própria história.' }
};
const REG_ORDER = ['Norte', 'Nordeste', 'Centro-Oeste', 'Sudeste', 'Sul'];
const CLN = { quente: 'quente', seco: 'quente e seco', chuvoso: 'chuvoso', frio: 'inverno frio', ameno: 'ameno' };
const wCusto = v => (v >= 1.1 ? 'alto' : v >= 0.97 ? 'médio' : 'baixo');
const wSal = v => (v >= 1.08 ? 'bons' : v >= 0.97 ? 'na média' : 'mais apertados');
const litoral = f => (f.lt ? 'litoral' : 'interior');

// preposições: "no Rio de Janeiro", "do Recife"; o resto é "em/de"
const ART = { 'Rio de Janeiro': 1, 'Recife': 1, 'Porto': 1, 'Cidade do México': 2 };
const em = c => ['em ', 'no ', 'na '][ART[c] || 0] + c;
const de = c => ['de ', 'do ', 'da '][ART[c] || 0] + c;
const pra = c => ['para ', 'para o ', 'para a '][ART[c] || 0] + c;
const ao = c => ['a ', 'ao ', 'à '][ART[c] || 0] + c;
const Em = c => cap(em(c));
// festa com artigo: "a Lavagem do Bonfim" → "na", "da", "à"
const fx = (fe, m) => String(fe).replace(/^(as|os|a|o) /, (x, a) => m[a] + ' ');
const naF = fe => fx(fe, { a: 'na', o: 'no', as: 'nas', os: 'nos' });
const daF = fe => fx(fe, { a: 'da', o: 'do', as: 'das', os: 'dos' });
const aF = fe => fx(fe, { a: 'à', o: 'ao', as: 'às', os: 'aos' });

// ======================================================================
// estado: G.cd = { natal, nk (país natal), morou: [{ c, k?, from, to }], mvY (ano da última troca de cidade),
//                  de (cidade anterior), ad e adU (linhas de adaptação desde a mudança), vY (ano do "de volta") }
// no NPC: cdLonge = cidade onde ficou o par do namoro à distância
// criado preguiçosamente: saves antigos e o formato da primeira versão continuam valendo
// ======================================================================
const cdSt = G => {
  if (!G.cd || typeof G.cd !== 'object') G.cd = {};
  const s = G.cd;
  if (!s.natal) { s.natal = G.city; s.nk = G.country; }
  if (!Array.isArray(s.morou) || !s.morou.length) { s.morou = [{ c: s.natal, from: G.birthYear || G.year, to: null }]; if (s.nk && s.nk !== 'BR') s.morou[0].k = s.nk; }
  return s;
};
// registra qualquer troca de cidade (mudança, emigração, transferência militar): "onde já morou" nunca fica para trás
const track = G => {
  const s = cdSt(G), last = s.morou[s.morou.length - 1];
  if (last && last.c === G.city) return s;
  if (last && last.to == null) last.to = G.year;
  const e = { c: G.city, from: G.year, to: null };
  if (G.country !== 'BR') e.k = G.country;
  s.morou.push(e);
  if (s.morou.length > 14) s.morou.splice(0, s.morou.length - 14);
  s.de = last ? last.c : null; s.mvY = G.year; s.ad = 0; s.adU = [];
  return s;
};
const cityOf = G => (G && G.country === 'BR' ? FICHA[G.city] || null : null);
const freeG = G => !!(G && G.me && !G.dead && !G.prison && !B.away());
const HMo = () => B.sys.home || {};
const myHouse = G => (G.home ? (G.assets || []).find(a => a.uid === G.home && a.kind === 'casa') || null : null);
const royalNow = G => !!(G.royal || (B.sys.royal && B.sys.royal.active && B.sys.royal.active(G)));
const natalBR = G => { const s = cdSt(G); return FICHA[s.natal] && (!s.nk || s.nk === 'BR') ? s.natal : null; };
const nativo = G => natalBR(G) === G.city;
const cname = k => (B.COUNTRIES[k] ? B.COUNTRIES[k].name : k);
const doPais = k => { const T = B.sys.travel; return T && T.doP ? T.doP(k) : 'de ' + cname(k); };

// ======================================================================
// mudança: quem pode, quem vai junto, onde morar
// ======================================================================
const bloqueio = G => {
  if (!G || !G.me || G.dead) return 'Sem ficha.';
  if (G.me.age < 18) return 'Menor de idade não escolhe cidade: quem decide a mudança é a família.';
  if (G.prison) return 'Preso não se muda de cidade. A visita de domingo é o máximo.';
  if (B.away()) return 'Longe da Terra, a cidade é o espaço.';
  if (royalNow(G)) return 'Quem é da realeza não se muda: o endereço é protocolo.';
  if (G.country !== 'BR') return 'Você mora fora do Brasil: esta mudança é só entre cidades brasileiras.';
  if (G.ml && G.ml.st === 'ativo') return 'Na ativa, quem escolhe a cidade é o comando: a transferência vem por ordem.';
  const H = HMo(), w = H.where ? H.where(G) : 'sem';
  if (w === 'pais') return 'Você ainda mora com ' + B.quemCria('', '', 1).trim() + '. Saia de casa antes de mudar de cidade.';
  if (w === 'palacio') return 'Você mora no palácio. Realeza não se muda.';
  const hf = H.comFilho ? H.comFilho(G) : null;
  if (hf) return `Você mora com ${B.gp(hf, 'seu filho', 'sua filha')} ${B.first(hf)}. Mudar de cidade agora seria deixar a família.`;
  return null;
};
// quem vai junto: cônjuge, par que mora junto e filhos menores; filhos adultos ficam; par que não mora junto vira namoro à distância
const famGo = G => {
  const sp = B.spouse && B.spouse();
  const pt = !sp && B.partner ? B.partner() : null;
  const ok = p => p && p.alive !== false && !p.away;
  const kids = B.kids().filter(k => k.alive !== false && !k.away);
  const comigo = ok(sp) ? sp : ok(pt) && pt.livesWith ? pt : null;
  const longe = !comigo && ok(pt) ? pt : null;
  const minors = kids.filter(k => k.age < 18), adults = kids.filter(k => k.age >= 18);
  return { par: comigo, longe, minors, adults, n: (comigo ? 1 : 0) + minors.length };
};
const freteDe = (G, city) => { const f = FICHA[city], ff = FICHA[G.city], n = famGo(G).n; return Math.round(P((ff && f && ff.r === f.r ? 4000 : 8000) + n * 1500) / 10) * 10; };
// renda para o proprietário: salário, aposentadoria e a parte do cônjuge que trabalha
const renda = G => {
  const M = B.sys.money || {}, sp = B.spouse && B.spouse();
  return (G.job && B.sys.career ? B.sys.career.salary(G) : 0) + (G.pension ? P(G.pension) : 0) + (sp && M.spouseWorks && M.spouseIncome && M.spouseWorks(G, sp) ? M.spouseIncome(sp) : 0);
};
// aluguel anual em R$ de hoje (o mesmo cardápio do home.js, com uma casa para família), ajustado pelo custo da cidade
const RENTS = [['Quarto em república', 7000, 0], ['Quitinete no centro', 9000, 0], ['Apartamento 2 quartos', 18000, 1], ['Casa com quintal', 24000, 1], ['Apartamento de alto padrão', 90000, 1]];
const caucao = y => Math.round(y * 0.25 / 10) * 10;
// imóvel próprio que fica nessa cidade (anúncios trazem "Rua X, 12 — Cidade"; a casa herdada guarda só a cidade)
const casaEm = (h, city) => { const a = String(h.addr || ''); return a === city || a.endsWith('— ' + city) || a.endsWith('- ' + city); };
const VAC = { praia: 1, sitio: 1, ilha: 1, castelo: 1 };
// renda de inquilino: a mesma conta do assets.js
const rentOf = h => Math.round((h.value || 0) * 0.05 * ((h.cond ?? 100) / 100));

const climaArr = (f, c) => {
  const L = {
    quente: f.lt ? [`O calor ${de(c)} faz a praia lotar desde cedo, e o protetor solar acaba antes do mês.`, `${Em(c)}, a sombra virou o assunto mais disputado do bairro.`, `O mormaço ${de(c)} derrete qualquer plano. Programa bom é depois das cinco, com a brisa do mar.`]
      : [`O calor ${de(c)} te ensinou a beber água antes de sentir sede.`, `${Em(c)}, o asfalto ferve ao meio-dia e o ventilador de teto virou ídolo da casa.`, `${Em(c)}, a geladeira virou o lugar mais visitado da casa, logo depois do ventilador.`],
    seco: [`Na seca, a umidade ${de(c)} cai tanto que tem gente dormindo com toalha molhada no quarto. Você virou essa gente.`, `${Em(c)}, o protetor labial virou item de sobrevivência na época da seca.`, `A seca ${de(c)} deixa o céu azul e a garganta arranhando. Você bebe água como quem cumpre meta.`],
    chuvoso: [`A chuva de fim de tarde ${em(c)} vira rio na rua por uma hora. O guarda-chuva virou acessório.`, `Na época das chuvas, o céu ${de(c)} passa a semana cinza, e o sol volta quando quer.`, `Você saiu sem guarda-chuva ${em(c)} e voltou com o cabelo de outro século.`],
    frio: [`O inverno ${de(c)} é de verdade: três camadas, cachecol e desconfiança de qualquer janela aberta.`, `${Em(c)}, o inverno chega sem avisar e fica. O aquecedor virou membro da família.`, `Em julho, acordar ${em(c)} e ver o vapor saindo da própria boca virou rotina.`],
    ameno: [`${Em(c)}, faz frio de manhã e calor à tarde. O casaco passa o dia amarrado na cintura.`, `O tempo ${em(c)} muda de ideia antes do almoço. Você sai de casaco, sombrinha e protetor solar.`, `${Em(c)}, a noite de inverno pede cobertor e a tarde de verão pede sorvete. A cidade gosta de contrariar.`]
  }[f.cl] || [];
  return f.cx ? L.concat([f.cx]) : L;
};
// chegada: as frases mudam a cada mudança (fresh), para quem troca de cidade três ou quatro vezes na vida
const comidaPrimeira = (f, c) => fresh('cd_comida1', [
  () => `Você descobriu que ${f.co[0]} é coisa séria ${em(c)}, e aprendeu a pedir ${f.co[1]} sem apontar.`,
  () => `Logo no segundo dia, um vizinho apareceu com ${f.co[B.rand(0, 2)]} "para dar as boas-vindas". Você aceitou, e a vizinhança aprovou.`,
  () => `A primeira refeição na cidade nova foi ${f.co[1]}, direto da esquina. Você voltou no dia seguinte, e no outro também.`,
  () => `No primeiro fim de semana, você foi atrás de ${f.co[0]} e descobriu que cada morador tem o seu lugar preferido, e uma opinião forte sobre os outros.`,
  () => `Você pediu ${f.co[2] || f.co[0]} do jeito errado e o atendente corrigiu com toda a paciência do mundo. Na segunda vez, já saiu certo.`
].concat(f.bb ? [() => `Você descobriu que ${f.bb} ${em(c)} não é bebida, é ritual.`] : []))();
// a gíria da cidade (f.so, f.sx): a abertura varia; a explicação é da ficha da cidade
const licao = (f, c) => fresh('cd_licao', [
  () => `Primeira lição ${de(c)}: "${f.so}". ${f.sx}`,
  () => `Palavra mais ouvida na primeira semana ${em(c)}: "${f.so}". ${f.sx}`,
  () => `Você ainda não sabe onde fica o mercado, mas já entendeu o "${f.so}". ${f.sx}`,
  () => `O vocabulário ${de(c)} começou por "${f.so}". ${f.sx}`
])();

// filhos menores que vão junto: o texto acompanha a idade
const kidLine = ks => {
  if (!ks.length) return '';
  const nm = l => joinE(l.map(k => B.first(k)));
  const bb = ks.filter(k => k.age < 4), cr = ks.filter(k => k.age >= 4 && k.age < 13), tn = ks.filter(k => k.age >= 13);
  const out = [];
  if (bb.length) out.push(`${nm(bb)} nem ${bb.length > 1 ? 'perceberam' : 'percebeu'} a mudança: o berço foi junto e é isso que importa.`);
  if (cr.length) out.push(`${nm(cr)}: escola nova no meio do ano. A primeira semana foi de choro; a segunda, de amigo novo.`);
  if (tn.length) out.push(tn.length > 1 ? `${nm(tn)} passaram a viagem dizendo que você estragou a vida ${tn.every(k => k.g === 'f') ? 'delas' : 'deles'}. Um mês depois, já tinham turma nova.` : `${nm(tn)} passou a viagem de fone, dizendo que você estragou a vida ${B.gp(tn[0], 'dele', 'dela')}. Um mês depois, já tinha turma nova.`);
  return out.join(' ');
};

const mudar = async city => {
  const G = B.G, bl = bloqueio(G);
  if (bl) return { t: bl, icon: '🚫' };
  const f = FICHA[city];
  if (!f || city === G.city) return null;
  if (B.used('cd_mudar')) return { t: 'Uma mudança por ano já basta. As caixas da última ainda estão no corredor.', icon: '📦' };
  const from = G.city, fam = famGo(G), mv = freteDe(G, city), cur = myHouse(G);
  // onde morar: imóvel próprio nessa cidade ou um aluguel que caiba no bolso (família não cabe em quitinete)
  const inc = renda(G);
  const own = (G.assets || []).filter(a => a.kind === 'casa' && a !== cur && casaEm(a, city));
  const rents = RENTS.filter(r => !(fam.n && !r[2])).map(([nm, c]) => { const cost = Math.round(c * f.ca / 100) * 100; return { nm, cost, y: P(cost) }; })
    .filter(r => r.y <= inc * 0.45 || G.money >= r.y * 2);
  if (!own.length && !rents.length) return { t: G.job ? `O seu salário não passou na análise de nenhum aluguel ${em(city)}, e a palavra "fiador" esvaziou o grupo da família. Melhor juntar um dinheiro antes da mudança.` : `Nenhum proprietário ${em(city)} topou alugar sem renda comprovada e sem fiador. Melhor juntar um dinheiro antes da mudança.`, icon: '🙅' };
  const opts = (G.money >= mv ? own : []).map(h => ({ h, t: `📦 Morar no seu imóvel: ${h.name}${h.tenant ? ' (o inquilino sai)' : ''} · ${R$(mv)} de frete` }))
    .concat(rents.filter(r => G.money >= mv + caucao(r.y)).map(r => ({ r, t: `🔑 ${r.nm} · ${R$(r.y)}/ano · ${R$(mv + caucao(r.y))} na entrada` })));
  if (!opts.length) { const min = Math.min(...(own.length ? [mv] : []), ...rents.map(r => mv + caucao(r.y))); return { t: `A mudança ${pra(city)} sai pelo menos ${R$(min)} entre frete${rents.length ? ' e caução' : ''}. Seu saldo pediu para ficar mais um pouco.`, icon: '💸' }; }
  const quem = fam.n ? ` para você e mais ${fam.n === 1 ? 'uma pessoa' : fam.n + ' pessoas'} da família` : '';
  const i = await B.ui.modal({ icon: '🚚', title: `Mudar ${pra(city)}`, text: `Frete e caminhão: ${R$(mv)}${quem}. No aluguel, a caução é de 25% do ano. Onde ${fam.n ? 'vocês vão' : 'você vai'} morar?`, choices: opts.map(o => ({ t: o.t })).concat([{ t: 'Cancelar' }]) });
  const x = opts[i]; if (!x) return null;
  // a casa onde mora hoje: alugar para inquilinos (a mesma renda do assets.js) ou deixar fechada
  let alugar = false;
  if (cur) {
    const rv = rentOf(cur), ferias = !!VAC[cur.cat];
    const j = await B.ui.modal({ icon: cur.icon || '🏠', title: 'E o imóvel atual?', text: `${cur.name}${ferias ? '' : `, ${em(from)}`}. Com inquilino, rende uns ${R$(rv)} por ano (e alguma dor de cabeça). Dá para mudar de ideia depois, em Bens.`, choices: [{ t: `Alugar para inquilinos · uns ${R$(rv)}/ano` }, { t: ferias ? 'Deixar fechado para as férias' : 'Deixar fechado' }, { t: 'Cancelar a mudança' }] });
    if (j !== 0 && j !== 1) return null;
    alugar = j === 0;
  }
  const total = mv + (x.r ? caucao(x.r.y) : 0);
  if (!B.pay(total)) return { t: `A mudança sai ${R$(total)} entre frete${x.r ? ' e caução' : ''}. Seu saldo pediu para ficar mais um pouco.`, icon: '💸' };
  B.limit('cd_mudar', 1);
  // aplica: endereço, cidade, histórico e o "endereço novo" do home.js (vizinho, astral)
  if (cur) { cur.tenant = alugar; G.home = null; }
  if (x.h) { G.home = x.h.uid; G.rent = null; x.h.tenant = false; }
  else { G.home = null; G.rent = { name: x.r.nm, cost: x.r.cost, city }; }
  G.city = city;
  const natal = natalBR(G), volta = natal === city;
  track(G);
  B.setFlag('movedOut'); B.incFlag('cd_mudancas');
  if (fam.par) { fam.par.livesWith = true; B.bond(fam.par, B.rand(1, 4)); }
  let longeT = '';
  if (fam.longe) {
    const pl = fam.longe;
    if (pl.cdLonge == null) { pl.cdLonge = from; B.bond(pl, -4); longeT = `${B.first(pl)} ficou ${em(from)}, e o namoro virou de videochamada.`; }
    else if (pl.cdLonge === city) { delete pl.cdLonge; B.bond(pl, 6); longeT = `Enfim na mesma cidade que ${B.first(pl)}: o namoro de videochamada acabou.`; }
  }
  if (HMo().sync) HMo().sync(G);
  B.stat('hap', volta ? B.rand(3, 6) : B.rand(0, 4));
  B.memory(volta ? `Voltou ${pra(city)}, a terra natal` : `Mudou-se ${pra(city)}`, '🚚');
  // diário
  const casa = x.h ? `Endereço novo: o seu imóvel ${em(city)} (${x.h.name}).` : `Endereço novo: ${x.r.nm}, por ${R$(x.r.y)} por ano.`;
  const head = `🚚 Você se mudou ${de(from)} ${pra(city)}${fam.par ? ` com ${B.first(fam.par)}` : ''}. Frete e caminhão: ${R$(mv)}${x.r ? `, mais ${R$(caucao(x.r.y))} de caução` : ''}. ${casa}`;
  B.log(head, 'good');
  const onde = VAC[cur && cur.cat] ? `O imóvel (${cur.name})` : cur ? `O imóvel ${em(from)} (${cur.name})` : '';
  if (cur) B.log(alugar ? `🏠 ${onde} ficou alugado para inquilinos: uns ${R$(rentOf(cur))} por ano de renda, e o telefone do inquilino salvo como "não atender de madrugada".` : `🏠 ${onde} ficou fechado, com lençol por cima dos móveis${VAC[cur.cat] ? ', esperando as férias' : ' e um vizinho de olho'}.`);
  const famT = [];
  if (fam.par) famT.push(B.pick([`${B.first(fam.par)} foi junto e já escolheu o lado da cama.`, `${B.first(fam.par)} foi junto e passou a primeira semana procurando a caixa das panelas.`, `${B.first(fam.par)} foi junto e já fez amizade com a vizinhança antes de você.`]));
  if (fam.minors.length) famT.push(kidLine(fam.minors));
  // cdOnde = cidade onde o filho adulto ficou: na mudança seguinte ele não "fica" de novo num lugar onde nunca morou
  const fica = fam.adults.filter(k => !k.cdOnde || k.cdOnde === from), perto = fam.adults.filter(k => k.cdOnde === city);
  fica.forEach(k => { k.cdOnde = from; });
  if (fica.length) famT.push(fica.length > 1 ? `${joinE(fica.map(k => B.first(k)))} ficaram ${em(from)} e prometeram visitar no Natal.` : `${B.first(fica[0])} ficou ${em(from)} e prometeu visitar no Natal.`);
  if (perto.length) famT.push(`${joinE(perto.map(k => B.first(k)))} já ${perto.length > 1 ? 'moram' : 'mora'} ${em(city)}: agora o almoço de domingo cabe no domingo.`);
  if (longeT) famT.push(longeT);
  const pet = B.npcs('pet').find(p => p.alive !== false && (p.species === 'Cachorro' || p.species === 'Gato'));
  if (pet) famT.push(`${B.gp(pet, 'O', 'A')} ${B.first(pet)} estranhou a casa nova por uma semana e depois escolheu o melhor canto do sofá.`);
  if (famT.length) B.log(famT.join(' '), '', { com: /^🚚/ });
  if (volta) B.log(`🏡 De volta ${ao(city)}, a terra natal. Você reconheceu tudo e, ao mesmo tempo, nada. O cheiro de ${f.co[0]} na rua continua o mesmo.`, 'good');
  else {
    B.log(`🧭 Primeira semana ${em(city)}. ${fresh('cd_clima', climaArr(f, city))} ${comidaPrimeira(f, city)}`);
    B.log(licao(f, city), '', { com: 1 });
    if (natal && natal !== city) B.log(`Saudade ${de(natal)}: ${fresh('cd_saud', [() => `você já sente falta de ${FICHA[natal].co[0]} e do jeito de falar de lá.`, () => `a primeira coisa que você procurou foi um lugar que fizesse ${FICHA[natal].co[0]} do jeito de casa. Não achou.`, () => 'você ainda diz "lá em casa" querendo dizer a cidade inteira.'])()}`, '', { com: 1 });
  }
  if (G.job && !B.officeJob(G)) B.log(fresh('cd_trab2', ['O trabalho veio junto. Os clientes são outros, e as reclamações são as mesmas.', 'Na primeira semana de trabalho, você se perdeu três vezes e aprendeu a cidade inteira.', 'No serviço, já te deram um apelido. É o nome da sua cidade.']), '', { com: 1 });
  else if (G.job) B.log(fresh('cd_trab', ['No trabalho, você conseguiu transferência. O crachá novo veio com o seu nome escrito errado.', 'No trabalho, o chefe aceitou o remoto "por enquanto". Já faz uns meses.', 'No trabalho, a transferência saiu. A mesa nova é perto do ar-condicionado, para o bem e para o mal.']), '', { com: 1 });
  else if (G.edu && ['facul', 'tecnico', 'pos'].includes(G.edu.stage)) B.log('Você transferiu a matrícula. A secretaria pediu sete documentos e uma foto 3x4 que ninguém tinha.');
  const resumo = volta ? `🚚 Você voltou ${pra(city)}, a terra natal. ${casa}` : `🚚 Vida nova ${em(city)}! ${casa} ${fam.n ? 'A família foi junto, e as caixas' : 'As caixas'} vão ficar no corredor por pelo menos um ano.`;
  return { t: resumo, icon: '🚚', c: 'good', nolog: true };
};
CD.mudar = mudar; CD.track = track; CD.temMar = c => !FICHA[c] || !!FICHA[c].lt;
// foi morar num imóvel seu em outra cidade (Bens): a cidade vai junto, com frete e uma linha no diário
CD.segue = a => {
  const G = B.G;
  if (!a || a.si || (G.country || 'BR') !== 'BR' || !FICHA[G.city]) return;
  const c = Object.keys(FICHA).find(x => x !== G.city && casaEm(a, x));
  if (!c) return;
  const de0 = G.city, mv = freteDe(G, c), volta = natalBR(G) === c;
  B.money(-mv); G.city = c; track(G); B.limit('cd_mudar', 1); B.incFlag('cd_mudancas');
  B.memory(volta ? `Voltou ${pra(c)}, a terra natal` : `Mudou-se ${pra(c)}`, '🚚');
  B.log(`🚚 A casa nova fica em outra cidade, e você foi junto: saiu ${de(de0)} ${pra(c)}, com ${R$(mv)} de frete.${G.job ? ' No trabalho, a transferência saiu.' : ''} ${volta ? 'De volta à terra natal.' : `Primeira lição ${de(c)}: "${FICHA[c].so}". ${FICHA[c].sx}`}`, 'good');
};
CD.bloqueio = bloqueio;
CD.ficha = FICHA;
CD.info = c => FICHA[c] || null;
CD.em = em; CD.de = de;

// ======================================================================
// telas
// ======================================================================
const viewMudar = () => {
  const G = B.G, bl = bloqueio(G);
  if (bl) return { title: 'Mudar de cidade', items: [{ note: esc(bl) }] };
  const fam = famGo(G), natal = natalBR(G);
  const items = [{ note: esc(`Você mora ${em(G.city)}. O frete custa ${R$(P(4000))} dentro da mesma região e ${R$(P(8000))} para outra, mais ${R$(P(1500))} por pessoa da família que vai junto${fam.n ? ` (${fam.n === 1 ? 'uma pessoa' : fam.n + ' pessoas'})` : ''}. No aluguel, a caução é de 25% do ano. Uma mudança por ano.`) }];
  if (B.used('cd_mudar')) items.push({ note: 'Você já se mudou este ano. As caixas ainda estão no corredor.' });
  REG_ORDER.forEach(r => {
    const cs = Object.keys(FICHA).filter(c => FICHA[c].r === r && c !== G.city);
    if (!cs.length) return;
    items.push({ h: r });
    cs.forEach(c => {
      const f = FICHA[c];
      items.push({ icon: c === natal ? '🏡' : '📍', t: c, s: `${c === natal ? 'terra natal · ' : ''}${litoral(f)} · ${CLN[f.cl]} · custo ${wCusto(f.ca)}`, r: R$(freteDe(G, c)), dis: !!B.used('cd_mudar'), fn: () => B.ui.act(() => mudar(c)) });
    });
  });
  return { title: 'Mudar de cidade', items };
};
CD.viewMudar = viewMudar;
const viewCidade = () => {
  const G = B.G, s = cdSt(G), f = cityOf(G), nat = FICHA[s.natal] && (!s.nk || s.nk === 'BR') ? FICHA[s.natal] : null;
  const nk = s.nk || 'BR', k = G.country || 'BR';
  const desc = f ? `${f.r} · ${litoral(f)} · clima ${CLN[f.cl]}`
    : k === 'BR' ? 'Cidade brasileira'
    : k === nk ? `${(B.COUNTRIES[k] || {}).flag || ''} ${cname(k)}`.trim()
    : `Morando fora ${doPais(nk)}, em ${cname(k)}`;
  const items = [];
  if (f) {
    items.push({ h: 'A cidade' });
    items.push({ icon: '💰', t: 'Custo de vida', s: `${wCusto(f.ca)} · salários ${wSal(f.sa)}` });
    const y = G.yr || {};
    if (G.me.age >= 18 && (y.cdSal || y.cdCusto)) {
      const bits = [];
      if (y.cdSal) bits.push(`salário ${y.cdSal > 0 ? '+' : '−'}${R$(Math.abs(y.cdSal))} pelo mercado local`);
      if (y.cdCusto) bits.push(`contas ${y.cdCusto > 0 ? '+' : '−'}${R$(Math.abs(y.cdCusto))} pelo custo da cidade`);
      items.push({ icon: '🧾', t: 'No último ano', s: bits.join(' · ') });
    }
    items.push({ icon: '🍲', t: 'Comida típica', s: f.co.join(', ') + (f.bb ? ` · para beber: ${f.bb}` : '') });
    items.push({ icon: '🎉', t: 'Festa', s: cap(f.fe.replace(/^(as|os|a|o) /, '')) + (f.fq ? `, ${f.fq}` : '') });
    items.push({ icon: '🗣️', t: 'Sotaque', s: `"${f.so}": ${f.sx}` });
    items.push({ icon: '🏆', t: 'Orgulho local', s: f.og });
  }
  items.push({ h: 'Terra natal' });
  items.push({ icon: '🏡', t: s.natal, s: nat ? `${nat.r} · ${litoral(nat)} · clima ${CLN[nat.cl]}` : nk !== 'BR' ? `Onde você nasceu (${cname(nk)})` : 'Onde você nasceu' });
  items.push({ h: 'Onde já morou' });
  s.morou.slice().reverse().forEach(m => items.push({ icon: m.k && m.k !== 'BR' ? (B.COUNTRIES[m.k] || {}).flag || '🌍' : '📍', t: m.c + (m.k && m.k !== 'BR' ? ` (${cname(m.k)})` : ''), s: m.to == null ? `Desde ${m.from}` : m.to === m.from ? `Em ${m.from}` : `De ${m.from} a ${m.to}` }));
  if (!bloqueio(G)) items.push({ icon: '🚚', t: 'Mudar de cidade', s: 'Caminhão, caixas e saudade', go: true, fn: () => B.ui.push(viewMudar) });
  const top = `<div class="prof"><div class="pa" style="font-size:44px">🗺️</div><div><h4>${esc(G.city)}</h4><p>${esc(desc)}</p></div></div>`;
  return { title: 'Minha cidade', top, items };
};
CD.viewCidade = viewCidade;

B.addMenu('me', { id: 'cd_me', order: 63, prison: true, item: G => {
  const s = cdSt(G);
  return { icon: '🗺️', t: 'Minha cidade', s: G.city + (s.natal && s.natal !== G.city ? ` · terra natal: ${s.natal}` : ' · terra natal'), go: true, fn: () => B.ui.push(viewCidade) };
} });

// a tela Minha casa ganha o "Mudar de cidade" (embrulho em tempo de execução: o home.js não muda).
// Instala no carregamento e de novo a cada vida, caso este arquivo carregue antes do home.js.
const wrapHome = () => {
  const H = B.sys.home;
  if (!H || typeof H.view !== 'function' || H.view._cd) return;
  const hv = H.view;
  const w = function () {
    const r = hv.apply(this, arguments);
    try {
      const G = B.G;
      if (r && Array.isArray(r.items) && G && G.me && G.country === 'BR' && G.me.age >= 18 && !G.prison && !B.away() && !royalNow(G)) {
        const bl = bloqueio(G), ja = !bl && B.used('cd_mudar');
        r.items.push({ h: 'Mudança' });
        r.items.push({ icon: '🚚', t: 'Mudar de cidade', s: bl || (ja ? 'Você já se mudou este ano' : 'Outra cidade brasileira, com caminhão e caução'), dis: !!(bl || ja), go: !(bl || ja), fn: () => B.ui.push(viewMudar) });
      }
    } catch (e) { console.error('cidades home', e); }
    return r;
  };
  w._cd = true; H.view = w;
};
wrapHome();

// ======================================================================
// ganchos de ciclo de vida
// ======================================================================
B.on('newLife', (G, legacy, old) => {
  wrapHome();
  const by = G.birthYear || G.year;
  const s = G.cd = { natal: G.city, nk: G.country, morou: [{ c: G.city, from: by, to: null }] };
  if (G.country !== 'BR') s.morou[0].k = G.country;
  // herdeiro: nasceu onde o pai ou a mãe morava naquele ano e acompanhou as mudanças da família
  try {
    const om = legacy && old && old.cd && Array.isArray(old.cd.morou) ? old.cd.morou.filter(m => m && m.c && (m.to == null || m.to > by)) : [];
    if (!om.length) return;
    s.natal = om[0].c; s.nk = om[0].k || 'BR';
    s.morou = om.map(m => { const e = { c: m.c, from: Math.max(m.from || by, by), to: m.to == null ? null : m.to }; if (m.k) e.k = m.k; return e; });
    const last = s.morou[s.morou.length - 1];
    if (last.c !== G.city) { if (last.to == null) last.to = G.year; const e = { c: G.city, from: G.year, to: null }; if (G.country !== 'BR') e.k = G.country; s.morou.push(e); }
  } catch (e) { console.error('cidades legado', e); }
}, 70);

// ano: registra trocas de cidade e aplica, de leve, o custo de vida e o mercado de trabalho da cidade (metade da diferença)
B.on('year', G => {
  if (!G || !G.me || G.dead) return;
  track(G);
  if (G.prison || B.away()) return;
  const f = cityOf(G);
  if (!f || G.me.age < 18) return;
  const y = G.yr || (G.yr = { acts: {} });
  if (G.home || G.rent) { const d = Math.round(P(12000) * (f.ca - 1) * 0.5); if (d) { B.money(-d); y.cdCusto = d; } }
  // o salário que de fato entrou neste ano (o career.js paga antes, na ordem 40)
  const sal = y.salPaid || 0;
  if (sal > 0) { const d = Math.round(sal * (f.sa - 1) * 0.5); if (d > 0) B.earn(d); else if (d < 0) B.money(d); if (d) y.cdSal = d; }
  const s = cdSt(G);
  if ((G.home || G.rent) && G.year - (s.cvY || 0) >= 9 && B.chance(0.08)) { s.cvY = G.year;
    B.log(f.ca >= 1.05 ? fresh('cd_caro', [`Custo de vida ${em(G.city)}: até o cafezinho da padaria subiu.`, !B.rico(G) && `Viver ${em(G.city)} pesou mais no bolso este ano. Você passou a olhar o preço antes de olhar o queijo.`, `O aluguel dos vizinhos virou assunto de elevador ${em(G.city)}. Cada um acha que o outro ganha mais.`, !B.rico(G) && `Na feira ${em(G.city)}, você perguntou o preço do tomate e fingiu que só estava curios${B.o()}.`].filter(Boolean))
      : f.ca <= 0.95 ? fresh('cd_barato', [`Custo de vida ${em(G.city)}: a feira continua em conta, e você agradece.`, `O dinheiro rendeu mais que o esperado ${em(G.city)}. Sobrou para o pastel e para o caldo de cana.`, `Um parente de fora veio visitar, viu os preços ${em(G.city)} e perguntou se tinha casa para alugar na sua rua.`, `Você fez as contas do ano e sobrou um pouco. Uma das vantagens de morar ${em(G.city)}.`])
        : fresh('cd_medio', [`Custo de vida ${em(G.city)}: na média, sem susto.`, `As contas do ano ${em(G.city)} fecharam quase iguais às do ano passado. Você refez a soma, de tão estranho.`, `O mercado ${em(G.city)} trocou o tamanho do pacote e manteve o preço. Você reparou.`]), '', { so: 1 }); }
}, 60);

// ======================================================================
// identidade no diário: frases automáticas e raras (sem popup), no máximo uma do pacote por ano
// ======================================================================
const CAP = (o = {}) => Object.assign({ tema: 'cd', tcd: 1 }, o);
const holRecente = (G, h) => !!(h && G.hol && G.hol.lf && G.hol.lf[h] != null && G.year - G.hol.lf[h] <= 1);
const anosAqui = G => { const s = cdSt(G); return s.mvY != null ? G.year - s.mvY : 99; };

B.ev(B.evCap({ id: 'cd_clima', min: 6, max: 130, p: 0.05, cond: G => freeG(G) && !!cityOf(G), fx: G => fresh('cd_clima', climaArr(cityOf(G), G.city)) }, CAP({ cd: 3 })));

B.ev(B.evCap({ id: 'cd_comida', min: 5, max: 130, p: 0.05, cond: G => freeG(G) && !!cityOf(G), fx: G => {
  const f = cityOf(G), c = G.city, x = B.pick(f.co);
  return fresh('cd_comida', [
    `Domingo de almoço ${em(c)}: ${x} na mesa e a família toda falando ao mesmo tempo.`,
    `Você comeu ${x} na esquina de casa e jurou que era a última vez. Até a próxima.`,
    `Alguém trouxe ${x} para a roda da família. Ninguém esperou a sobremesa.`,
    f.bb ? `Visita chegou, e antes do "tudo bem?" já tinha ${f.bb} na mão. É assim ${em(c)}.` : `Teve briga na família para decidir onde se come ${x} de verdade ${em(c)}. Ninguém mudou de opinião.`
  ]);
} }, CAP({ cd: 4 })));

const FESTA = {
  p: (fe, c, G) => (G.me.age < 16 ? [
    `Você foi ${aF(fe)} com a família, comeu de tudo e voltou dormindo no banco de trás.`,
    `${cap(fe)} foi o assunto da escola a semana inteira. Você voltou de lá com o rosto pintado e o bolso cheio de bala.`
  ] : [
    `Teve ${fe} ${em(c)}. Você foi "só dar uma passadinha" e voltou de madrugada, sem voz.`,
    `${cap(fe)} tomou conta da cidade, e a sua agenda do fim de semana foi cancelada sem consulta.`,
    `Você passou ${naF(fe)} e voltou com uma sacola de quitute, uma foto tremida e o pé doendo.`
  ]),
  r: (fe, c, G) => [
    `${cap(fe)} encheu as ruas ${de(c)} de fé, flor e promessa. ${G.me.age < 16 ? 'Você foi de mãos dadas com a família e não largou de jeito nenhum.' : 'Você acompanhou um trecho e se emocionou sem saber direito por quê.'}`,
    `Dia ${daF(fe)}: a cidade parou, e até quem não é de igreja foi ver passar.`,
    `${cap(fe)} mobilizou a família inteira: promessa, roupa nova e almoço caprichado depois.`
  ],
  c: (fe, c, G) => [
    `Teve ${fe}. Você foi a uma apresentação, entendeu metade e aplaudiu de pé mesmo assim.`,
    `${cap(fe)} lotou a cidade de gente de fora. Você ficou ${B.g('orgulhoso', 'orgulhosa')} e sem mesa no restaurante.`,
    `Você foi ${aF(fe)} e voltou falando como ${B.g('crítico', 'crítica')} de arte por uma semana.`
  ]
};
B.ev(B.evCap({ id: 'cd_festa', min: 8, max: 130, p: 0.04, cond: G => { const f = cityOf(G); return freeG(G) && !!f && !holRecente(G, f.hol); }, fx: G => { const f = cityOf(G); return fresh('cd_festa_' + f.fk, (FESTA[f.fk] || FESTA.p)(f.fe, G.city, G)); } }, CAP({ cd: 4 })));

B.ev(B.evCap({ id: 'cd_sotaque', min: 8, max: 130, p: 0.035, cond: G => freeG(G) && !!cityOf(G), fx: G => {
  const f = cityOf(G), c = G.city;
  if (nativo(G)) return fresh('cd_sot_nat', [
    `Um primo de fora riu quando você disse "${f.so}". Você nem sabia que falava assim. ${f.sx}`,
    `Bastam dois minutos de conversa fora ${de(c)} para alguém perguntar de onde você é. O "${f.so}" te entrega.`,
    `Você tentou explicar "${f.so}" para alguém de fora e desistiu no meio. ${f.sx}`
  ]);
  return fresh('cd_sot_new', [
    `${Em(c)}, todo mundo diz "${f.so}". ${f.sx}`,
    `Você ouviu "${f.so}" três vezes no mesmo ônibus. ${f.sx}`,
    `Na padaria, alguém te cumprimentou com um "${f.so}" e você só respondeu "oi". ${f.sx}`
  ]);
} }, CAP({ cd: 4 })));

B.ev(B.evCap({ id: 'cd_orgulho', min: 10, max: 130, p: 0.025, cond: G => freeG(G) && !!cityOf(G), fx: G => { const f = cityOf(G); return fresh('cd_og', [`Um senhor no ponto de ônibus, com toda a calma, te disse: "${f.og}"`, `No caixa do mercado, a moça nem te olhou e soltou: "${f.og}"`, `Num papo de calçada, um vizinho resumiu tudo: "${f.og}"`]); } }, CAP({ cd: 8, max: 3 })));

B.ev(B.evCap({ id: 'cd_saudade', min: 12, max: 130, p: 0.04, cond: G => freeG(G) && !!cityOf(G) && !!natalBR(G) && G.city !== natalBR(G) && anosAqui(G) >= 1, fx: G => {
  const n = natalBR(G), c0 = FICHA[n].co[0];
  return fresh('cd_saud', [
    `Bateu saudade ${de(n)}. ${Em(G.city)}, você procurou ${c0} e só achou uma versão "mais ou menos".`,
    `Você ouviu alguém dizer "${FICHA[n].so}" no ponto de ônibus e ficou olhando para a pessoa por um tempo. Saudade ${de(n)}.`,
    `Você fez ${c0} em casa para matar a saudade ${de(n)}. Ficou mais ou menos, mas tudo bem.`
  ]);
} }, CAP({ cd: 4 })));

// recém-chegad@ (até 5 anos depois de trocar de cidade): o sotaque pega, a comida vira favorita, o corpo entende o clima
const ADAPTA = {
  quente: c => `Você parou de reclamar do calor ${de(c)}. Agora reclama do "frio" de 22 graus, como todo mundo.`,
  seco: c => `Você aprendeu as regras da seca ${de(c)}: garrafa d'água na bolsa, hidratante no bolso e paciência com o nariz.`,
  chuvoso: c => `Você já sabe, pela cor do céu, se a chuva ${de(c)} vem às quatro ou às cinco.`,
  frio: c => `Você já não sai sem casaco e chama de "fresquinho" o que, no começo, chamava de frio ${de(c)}.`,
  ameno: c => `Você aprendeu a se vestir em camadas, como todo mundo ${em(c)}.`
};
B.ev(B.evCap({ id: 'cd_adapta', min: 18, max: 130, p: 0.4, cond: G => { const s = cdSt(G), a = anosAqui(G); return freeG(G) && !!cityOf(G) && !nativo(G) && a >= 1 && a <= 5 && (s.ad || 0) < 2; }, fx: G => {
  const s = cdSt(G), f = cityOf(G), c = G.city, ant = s.de && s.de !== c ? s.de : null;
  s.ad = (s.ad || 0) + 1;
  const L = [
    `${anosAqui(G) <= 1 ? 'Um ano' : anosAqui(G) + ' anos'} ${em(c)} e você já diz "${f.so}" sem perceber. ${ant ? `Ligou para alguém ${de(ant)} e ninguém entendeu.` : 'Ligou para a família e ninguém entendeu.'}`,
    `Você já pede ${f.co[0]} sem olhar o cardápio. ${ant ? `Os amigos ${de(ant)} dizem que você mudou. Mudou mesmo.` : 'Virou gente da terra.'}`,
    (ADAPTA[f.cl] || ADAPTA.ameno)(c)
  ];
  const u = Array.isArray(s.adU) ? s.adU : (s.adU = []), livres = L.map((x, k) => k).filter(k => !u.includes(k)), k = B.pick(livres.length ? livres : [0, 1, 2]);
  u.push(k);
  return L[k];
} }, CAP({ cd: 1 })));

// de volta à terra natal: só nos primeiros anos depois do retorno, uma vez por volta
B.ev(B.evCap({ id: 'cd_volta', min: 18, max: 130, p: 0.35, cond: G => { const s = cdSt(G), a = anosAqui(G); return freeG(G) && !!natalBR(G) && G.city === natalBR(G) && s.morou.length > 1 && a >= 1 && a <= 3 && s.vY !== s.mvY; }, fx: G => {
  const s = cdSt(G), f = cityOf(G); s.vY = s.mvY;
  return fresh('cd_volta', [
    `De volta ${ao(G.city)}, a cidade parece menor e maior ao mesmo tempo. A comida é a mesma, mas você já não é.`,
    `A padaria da esquina ${de(G.city)} fechou, a praça ganhou banco novo e o seu "${f.so}" voltou mais forte do que nunca.`,
    `Você reencontrou um colega de infância no mercado. Ele lembrava de você. Você fingiu que lembrava dele.`
  ]);
} }, CAP({ cd: 2 })));

})();
