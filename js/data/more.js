/* BoboLife — pacote "more": +quiz (categorias novas), entrevistas, prova de direção, manchetes do jornal e profissões novas */
'use strict';
(function () {
const B = window.B;

// =====================================================================
// QUIZ — a[0] é a correta; lvl 1 fácil, 2 médio, 3 difícil
// =====================================================================
const quiz = (cat, list) => list.forEach(([lvl, q, a]) => B.QUIZ.push({ q, a, cat, lvl }));

quiz('Português', [
  [1, 'Qual é o coletivo de "abelhas"?', ['Enxame', 'Cardume', 'Matilha', 'Alcateia']],
  [1, 'Qual é o feminino de "cavalo"?', ['Égua', 'Cavala', 'Potra', 'Mula']],
  [1, 'Qual é o feminino de "boi"?', ['Vaca', 'Boia', 'Bezerra', 'Novilha']],
  [1, 'Qual destas palavras é um verbo?', ['Dormir', 'Cama', 'Sonolento', 'Travesseiro']],
  [1, 'Qual é o antônimo de "alto"?', ['Baixo', 'Grande', 'Largo', 'Comprido']],
  [1, 'Qual é a grafia correta?',['Cachorro', 'Caxorro', 'Cachoro', 'Caichorro']],
  [1, 'Qual é o coletivo de "estrelas"?', ['Constelação', 'Arquipélago', 'Cordilheira', 'Frota']],
  [1, 'Qual é o plural de "flor"?', ['Flores', 'Flors', 'Floris', 'Florzes']],
  [1, 'Em "A menina bonita sorriu", qual palavra é um adjetivo?', ['Bonita', 'Menina', 'Sorriu', 'A']],
  [2, 'Qual destas palavras é paroxítona?', ['Caderno', 'Sofá', 'Lâmpada', 'Café']],
  [2, 'Qual é um sinônimo de "célebre"?', ['Famoso', 'Rápido', 'Celeste', 'Cerebral']],
  [2, '"Tic-tac" é um exemplo de:', ['Onomatopeia', 'Metáfora', 'Hipérbole', 'Eufemismo']],
  [2, '"Ele partiu desta para melhor" é um exemplo de:', ['Eufemismo', 'Hipérbole', 'Onomatopeia', 'Pleonasmo']],
  [2, '"Subir para cima" é um exemplo de:', ['Pleonasmo', 'Metáfora', 'Eufemismo', 'Ironia']],
  [2, 'Qual é o plural de "pastel"?', ['Pastéis', 'Pastels', 'Pasteles', 'Pastéus']],
  [2, 'Qual é um sinônimo de "procrastinar"?', ['Adiar', 'Antecipar', 'Resolver', 'Acelerar']],
  [3, 'Complete: "Não sei ___ ele faltou."', ['por que', 'porque', 'por quê', 'porquê']],
  [3, 'Qual é o plural de "guarda-chuva"?', ['Guarda-chuvas', 'Guardas-chuvas', 'Guardas-chuva', 'Guarda-chuvaes']],
  [3, 'Pela norma-padrão, complete: "Assisti ___ filme ontem."', ['ao', 'o', 'pelo', 'no']],
  [3, 'Pela norma-padrão, qual é a forma correta?', ['Vendem-se casas.', 'Vende-se casas.', 'Vendem-se casa.', 'Se vendem casas.']],
  [3, 'Qual é o antônimo de "prolixo"?', ['Conciso', 'Extenso', 'Detalhado', 'Confuso']],
  [3, 'Qual é o coletivo de "camelos"?', ['Cáfila', 'Cardume', 'Vara', 'Alcateia']]
]);

quiz('Matemática', [
  [1, 'Quanto é 6 × 9?', ['54', '56', '48', '63']],
  [1, 'Quanto é 12 × 12?', ['144', '124', '142', '132']],
  [1, 'Quanto é 100 − 37?', ['63', '73', '67', '53']],
  [1, 'Quanto é 81 ÷ 9?', ['9', '8', '7', '11']],
  [1, 'Quanto é a metade de 250?', ['125', '150', '120', '105']],
  [1, 'Quanto é 10% de 350?', ['35', '3,5', '30', '70']],
  [1, 'Quantos lados tem um pentágono?', ['5', '6', '4', '8']],
  [1, 'Quantos centímetros tem um metro?', ['100', '10', '1.000', '50']],
  [1, 'Quantos gramas tem um quilograma?', ['1.000', '100', '10', '10.000']],
  [1, 'Quanto é 8 + 7 + 5?', ['20', '18', '21', '19']],
  [2, 'Quanto é 3 + 4 × 2?', ['11', '14', '10', '9']],
  [2, 'Quanto é 2³?', ['8', '6', '9', '5']],
  [2, 'Quanto é 15% de 60?', ['9', '6', '12', '15']],
  [2, 'Qual é o perímetro de um quadrado de lado 7 cm?', ['28 cm', '49 cm', '14 cm', '21 cm']],
  [2, 'Quanto é a metade de 3/4?', ['3/8', '3/2', '1/4', '2/3']],
  [2, 'Quanto é (−3) × (−4)?', ['12', '−12', '7', '−7']],
  [2, 'Quanto somam os ângulos internos de um triângulo?', ['180°', '360°', '90°', '270°']],
  [2, 'Qual fração equivale a 0,25?', ['1/4', '1/25', '2/5', '1/2']],
  [2, 'Qual é o volume de um cubo de aresta 3 cm?', ['27 cm³', '9 cm³', '18 cm³', '12 cm³']],
  [2, 'Se f(x) = 2x + 1, quanto vale f(5)?', ['11', '10', '12', '7']],
  [2, 'Qual é o próximo termo de 3, 6, 12, 24, ...?', ['48', '36', '30', '42']],
  [2, 'Qual é a raiz cúbica de 125?', ['5', '25', '15', '12,5']],
  [3, 'Quanto é 5! (cinco fatorial)?', ['120', '25', '60', '720']],
  [3, 'Quanto somam os ângulos internos de um hexágono?', ['720°', '540°', '360°', '1.080°']],
  [3, 'Quantas diagonais tem um pentágono?', ['5', '10', '3', '7']],
  [3, 'Um preço sobe 10% e depois cai 10%. Comparado ao original, ele fica:', ['1% menor', 'Igual', '1% maior', '10% menor']],
  [3, 'Quantos subconjuntos tem um conjunto de 3 elementos?', ['8', '6', '3', '9']],
  [3, 'Qual é a chance de dar "cara" em dois lançamentos seguidos de uma moeda?', ['1/4', '1/2', '1/3', '2/3']],
  [3, 'Quanto é 0,5 ÷ 0,25?', ['2', '0,125', '0,2', '1,25']]
]);

quiz('História', [
  [1, 'Em que ano Colombo chegou à América?', ['1492', '1500', '1498', '1520']],
  [1, 'Quem foi o primeiro imperador do Brasil?', ['Dom Pedro I', 'Dom Pedro II', 'Dom João VI', 'Deodoro da Fonseca']],
  [1, 'Qual navio famoso afundou em 1912 após bater num iceberg?', ['Titanic', 'Lusitânia', 'Britannic', 'Queen Mary']],
  [1, 'O apelido "Tiradentes" vem de qual atividade de Joaquim José da Silva Xavier?', ['Arrancar dentes', 'Fabricar facas', 'Vender pentes', 'Pescar']],
  [1, 'Em qual cidade da Grécia Antiga surgiu a democracia?', ['Atenas', 'Esparta', 'Roma', 'Troia']],
  [2, 'Qual povo construiu Machu Picchu?', ['Incas', 'Astecas', 'Maias', 'Olmecas']],
  [2, 'Quem chegou às Índias por mar em 1498, contornando a África?', ['Vasco da Gama', 'Pedro Álvares Cabral', 'Cristóvão Colombo', 'Américo Vespúcio']],
  [2, 'Quem governou o Brasil durante o Estado Novo (1937–1945)?', ['Getúlio Vargas', 'Juscelino Kubitschek', 'Dom Pedro II', 'Floriano Peixoto']],
  [2, 'O Ciclo do Ouro no Brasil colonial teve como centro qual região?', ['Minas Gerais', 'Pernambuco', 'Rio Grande do Sul', 'Amazonas']],
  [2, 'Qual líder francês morreu exilado na ilha de Santa Helena?', ['Napoleão Bonaparte', 'Luís XVI', 'Carlos Magno', 'Luís XIV']],
  [2, 'A Guerra Fria foi a rivalidade entre os Estados Unidos e:', ['A União Soviética', 'A Alemanha', 'O Japão', 'A Inglaterra']],
  [2, 'Quem liderou a independência da Índia pregando a não violência?', ['Mahatma Gandhi', 'Nelson Mandela', 'Martin Luther King', 'Simón Bolívar']],
  [2, 'Nelson Mandela foi presidente de qual país?', ['África do Sul', 'Quênia', 'Nigéria', 'Egito']],
  [2, 'Que cidade romana foi soterrada pela erupção do Vesúvio em 79 d.C.?', ['Pompeia', 'Roma', 'Veneza', 'Florença']],
  [2, 'Em que ano o ser humano pisou na Lua pela primeira vez?', ['1969', '1961', '1972', '1957']],
  [2, 'Quem foi o primeiro ser humano a ir ao espaço?', ['Yuri Gagarin', 'Neil Armstrong', 'Buzz Aldrin', 'John Glenn']],
  [2, 'Qual foi o último país das Américas a abolir a escravidão?', ['Brasil', 'Estados Unidos', 'Argentina', 'México']],
  [2, 'Em que ano terminou a ditadura militar no Brasil?', ['1985', '1988', '1979', '1964']],
  [2, 'A Revolução Farroupilha ocorreu principalmente em qual estado atual?', ['Rio Grande do Sul', 'Bahia', 'Pará', 'Minas Gerais']],
  [3, 'Como ficou conhecida a campanha de 1984 por eleições diretas para presidente?', ['Diretas Já', 'Caras-pintadas', 'Tenentismo', 'Marcha da Família']],
  [3, 'Qual revolta de 1904, no Rio de Janeiro, foi contra a vacinação obrigatória?', ['Revolta da Vacina', 'Revolta da Chibata', 'Sabinada', 'Balaiada']],
  [3, 'Qual marinheiro liderou a Revolta da Chibata, em 1910?', ['João Cândido', 'Tiradentes', 'Zumbi', 'Antônio Conselheiro']],
  [3, 'Constantinopla foi por mais de mil anos a capital de qual império?', ['Império Bizantino', 'Império Inca', 'Império Asteca', 'Império Mongol']],
  [3, 'Em que ano Constantinopla foi tomada pelos turcos otomanos?', ['1453', '1492', '1517', '1389']],
  [3, 'Qual foi o primeiro satélite artificial, lançado em 1957?', ['Sputnik', 'Apollo', 'Vostok', 'Explorer']],
  [3, 'Qual povo antigo construiu a cidade de Tenochtitlán?', ['Astecas', 'Incas', 'Maias', 'Tupis']]
]);

quiz('Geografia', [
  [1, 'Qual é a capital da França?', ['Paris', 'Lyon', 'Marselha', 'Nice']],
  [1, 'Qual é a capital da Espanha?', ['Madri', 'Barcelona', 'Sevilha', 'Valência']],
  [1, 'Qual é a capital da Itália?', ['Roma', 'Milão', 'Veneza', 'Nápoles']],
  [1, 'Qual é a capital do Japão?', ['Tóquio', 'Osaka', 'Quioto', 'Hiroshima']],
  [1, 'Qual é a capital da Alemanha?', ['Berlim', 'Munique', 'Frankfurt', 'Hamburgo']],
  [1, 'Qual é a capital do Uruguai?', ['Montevidéu', 'Punta del Este', 'Assunção', 'Buenos Aires']],
  [1, 'Em qual continente fica a Índia?', ['Ásia', 'África', 'Oceania', 'Europa']],
  [1, 'Qual é o maior continente em área?', ['Ásia', 'África', 'América', 'Europa']],
  [1, 'Qual cordilheira atravessa a América do Sul de norte a sul?', ['Andes', 'Alpes', 'Himalaia', 'Montanhas Rochosas']],
  [1, 'Qual é a capital da Bahia?', ['Salvador', 'Feira de Santana', 'Ilhéus', 'Porto Seguro']],
  [1, 'Qual é a capital do Rio Grande do Sul?', ['Porto Alegre', 'Pelotas', 'Caxias do Sul', 'Gramado']],
  [2, 'Qual é a capital do Chile?', ['Santiago', 'Valparaíso', 'Lima', 'La Paz']],
  [2, 'Qual é a capital do Peru?', ['Lima', 'Cusco', 'Quito', 'Bogotá']],
  [2, 'Qual é a capital da Colômbia?', ['Bogotá', 'Medellín', 'Cartagena', 'Caracas']],
  [2, 'Qual é a capital do Paraguai?', ['Assunção', 'Ciudad del Este', 'Montevidéu', 'La Paz']],
  [2, 'Qual é a capital da Coreia do Sul?', ['Seul', 'Busan', 'Pyongyang', 'Tóquio']],
  [2, 'O Canal do Panamá liga quais oceanos?', ['Atlântico e Pacífico', 'Atlântico e Índico', 'Pacífico e Índico', 'Ártico e Atlântico']],
  [2, 'Qual mar separa o sul da Europa do norte da África?', ['Mediterrâneo', 'Mar Vermelho', 'Mar do Norte', 'Mar Báltico']],
  [2, 'O Deserto do Atacama fica em qual país?', ['Chile', 'México', 'Egito', 'Austrália']],
  [2, 'Qual é a capital do Pará?', ['Belém', 'Santarém', 'Manaus', 'Marabá']],
  [2, 'Qual é a capital de Santa Catarina?', ['Florianópolis', 'Joinville', 'Blumenau', 'Chapecó']],
  [2, 'Qual é a capital do Ceará?', ['Fortaleza', 'Juazeiro do Norte', 'Sobral', 'Natal']],
  [2, 'Qual é a capital do Espírito Santo?', ['Vitória', 'Vila Velha', 'Serra', 'Guarapari']],
  [2, 'Qual é a capital de Goiás?', ['Goiânia', 'Anápolis', 'Brasília', 'Rio Verde']],
  [2, 'Qual é a capital da Paraíba?', ['João Pessoa', 'Campina Grande', 'Natal', 'Recife']],
  [2, 'Qual é a capital de Mato Grosso?', ['Cuiabá', 'Campo Grande', 'Rondonópolis', 'Sinop']],
  [3, 'Qual é a capital da Nova Zelândia?', ['Wellington', 'Auckland', 'Christchurch', 'Sydney']],
  [3, 'Qual é a capital da Suíça?', ['Berna', 'Zurique', 'Genebra', 'Basileia']],
  [3, 'Qual é a capital do Marrocos?', ['Rabat', 'Casablanca', 'Marrakech', 'Fez']],
  [3, 'Qual é o país mais populoso da África?', ['Nigéria', 'Egito', 'África do Sul', 'Quênia']],
  [3, 'Qual é o lago mais profundo do mundo?', ['Baikal', 'Titicaca', 'Vitória', 'Superior']],
  [3, 'Qual estreito separa a Ásia da América do Norte?', ['Estreito de Bering', 'Estreito de Gibraltar', 'Estreito de Magalhães', 'Canal da Mancha']],
  [3, 'Qual é o maior país da África em área?', ['Argélia', 'Egito', 'Nigéria', 'África do Sul']],
  [3, 'Qual é o rio mais longo da Europa?', ['Volga', 'Danúbio', 'Reno', 'Sena']],
  [3, 'Qual é a capital de Rondônia?', ['Porto Velho', 'Rio Branco', 'Ji-Paraná', 'Boa Vista']],
  [3, 'Qual é a capital do Piauí?', ['Teresina', 'Parnaíba', 'São Luís', 'Picos']],
  [3, 'Qual é a capital de Sergipe?', ['Aracaju', 'Maceió', 'Itabaiana', 'Lagarto']],
  [3, 'Qual é a capital de Mato Grosso do Sul?', ['Campo Grande', 'Cuiabá', 'Dourados', 'Corumbá']]
]);

quiz('Ciências', [
  [1, 'Qual é o satélite natural da Terra?', ['Lua', 'Sol', 'Marte', 'Vênus']],
  [1, 'Qual planeta é famoso por seus grandes anéis?', ['Saturno', 'Marte', 'Mercúrio', 'Vênus']],
  [1, 'Quanto tempo a Terra leva para dar uma volta completa em torno do Sol?', ['Cerca de 365 dias', 'Cerca de 24 horas', 'Cerca de 30 dias', 'Cerca de 7 dias']],
  [1, 'Como se chama o animal que se alimenta só de plantas?', ['Herbívoro', 'Carnívoro', 'Onívoro', 'Insetívoro']],
  [1, 'As vacinas funcionam estimulando o sistema:', ['Imunológico', 'Digestório', 'Respiratório', 'Excretor']],
  [2, 'O movimento da Terra em torno do próprio eixo causa:', ['O dia e a noite', 'As estações do ano', 'As marés', 'Os eclipses']],
  [2, 'Qual é o planeta mais distante do Sol?', ['Netuno', 'Plutão', 'Urano', 'Saturno']],
  [2, 'Qual camada da Terra fica logo abaixo da crosta?', ['Manto', 'Núcleo interno', 'Núcleo externo', 'Atmosfera']],
  [2, 'Num eclipse solar, o que fica entre o Sol e a Terra?', ['A Lua', 'Marte', 'Vênus', 'Outra estrela']],
  [2, 'Quem descobriu a penicilina?', ['Alexander Fleming', 'Louis Pasteur', 'Marie Curie', 'Oswaldo Cruz']],
  [2, 'Qual é a unidade básica da vida?', ['Célula', 'Átomo', 'Tecido', 'Órgão']],
  [2, 'Qual molécula guarda a informação genética dos seres vivos?', ['DNA', 'ATP', 'Glicose', 'Hemoglobina']],
  [3, 'Qual é o maior planeta rochoso do Sistema Solar?', ['Terra', 'Marte', 'Vênus', 'Mercúrio']],
  [3, 'Quem criou a primeira vacina, contra a varíola?', ['Edward Jenner', 'Louis Pasteur', 'Alexander Fleming', 'Carlos Chagas']],
  [3, 'Qual inseto transmite a doença de Chagas?', ['Barbeiro', 'Pernilongo', 'Pulga', 'Carrapato']],
  [3, 'Qual mosquito transmite a malária?', ['Anopheles', 'Aedes aegypti', 'Culex', 'Mosca tsé-tsé']],
  [3, 'Quanto tempo a luz do Sol leva, em média, para chegar à Terra?', ['Cerca de 8 minutos', 'Cerca de 8 segundos', 'Cerca de 8 horas', 'Cerca de 8 dias']]
]);

quiz('Física e Química', [
  [1, 'Qual gás precisamos respirar para viver?', ['Oxigênio', 'Hélio', 'Gás carbônico', 'Metano']],
  [1, 'Um ímã atrai objetos feitos de:', ['Ferro', 'Madeira', 'Plástico', 'Vidro']],
  [1, 'Qual gás faz os balões de festa flutuarem no ar?', ['Hélio', 'Oxigênio', 'Gás carbônico', 'Cloro']],
  [1, 'Qual é o símbolo químico do oxigênio?', ['O', 'Ox', 'Oi', 'Oxi']],
  [2, 'Qual é o símbolo químico da prata?', ['Ag', 'Au', 'Pt', 'Pr']],
  [2, 'Como se chama a passagem do estado gasoso para o líquido?', ['Condensação', 'Fusão', 'Sublimação', 'Evaporação']],
  [2, 'Como se chama a passagem direta do sólido para o gasoso?', ['Sublimação', 'Fusão', 'Condensação', 'Solidificação']],
  [2, 'Qual é a unidade de potência no Sistema Internacional?', ['Watt', 'Joule', 'Newton', 'Volt']],
  [2, 'Qual força faz um navio flutuar na água?', ['Empuxo', 'Atrito', 'Força magnética', 'Força elástica']],
  [2, 'Qual é a unidade de corrente elétrica no Sistema Internacional?', ['Ampère', 'Volt', 'Ohm', 'Watt']],
  [3, 'Qual é o símbolo químico do potássio?', ['K', 'P', 'Po', 'Pt']],
  [3, 'Qual é o número atômico do hidrogênio?', ['1', '2', '0', '8']],
  [3, 'Quantos elétrons cabem, no máximo, na camada K de um átomo?', ['2', '8', '18', '32']],
  [3, 'Qual é a fórmula da amônia?', ['NH₃', 'CH₄', 'NO₂', 'H₂S']],
  [3, 'O vinagre é uma solução diluída de qual ácido?', ['Ácido acético', 'Ácido clorídrico', 'Ácido sulfúrico', 'Ácido cítrico']],
  [3, 'Um corpo de 2 kg a 10 m/s tem energia cinética de:', ['100 J', '20 J', '200 J', '10 J']]
]);

quiz('Inglês', [
  [1, 'Como se diz "gato" em inglês?', ['Cat', 'Dog', 'Rat', 'Cow']],
  [1, 'O que significa "water"?', ['Água', 'Vento', 'Fogo', 'Terra']],
  [1, 'Como se diz "azul" em inglês?', ['Blue', 'Black', 'Brown', 'Green']],
  [1, 'O que significa "house"?', ['Casa', 'Cavalo', 'Hora', 'Hotel']],
  [1, 'Qual número é "seven"?', ['7', '6', '11', '17']],
  [1, 'O que significa "good morning"?', ['Bom dia', 'Boa noite', 'Boa tarde', 'Até logo']],
  [1, 'O que significa "brother"?', ['Irmão', 'Pai', 'Primo', 'Tio']],
  [1, '"Sunday" é qual dia da semana?', ['Domingo', 'Sábado', 'Segunda-feira', 'Sexta-feira']],
  [1, 'O que significa "pull" escrito numa porta?', ['Puxe', 'Empurre', 'Pule', 'Feche']],
  [2, 'O que significa "grandmother"?', ['Avó', 'Mãe', 'Tia', 'Madrinha']],
  [2, 'O que significa a palavra inglesa "pasta"?', ['Massa (macarrão)', 'Pasta de documentos', 'Pasta de dente', 'Mochila']],
  [2, 'Qual é o passado simples de "eat"?', ['Ate', 'Eated', 'Eaten', 'Eats']],
  [2, 'Qual é o passado simples de "see"?', ['Saw', 'Seen', 'Seed', 'Sawed']],
  [2, 'Complete: "There ___ two cats on the sofa."', ['are', 'is', 'am', 'be']],
  [2, 'Qual é o plural de "tooth"?', ['Teeth', 'Tooths', 'Toothes', 'Teeths']],
  [2, 'Qual é o plural de "woman"?', ['Women', 'Womans', 'Womens', 'Womanes']],
  [3, 'O que significa "fabric"?', ['Tecido', 'Fábrica', 'Fabricante', 'Fábula']],
  [3, 'O que significa "costume"?', ['Fantasia, traje', 'Hábito', 'Costura', 'Custo']],
  [3, 'O que significa "eventually"?', ['Com o tempo, finalmente', 'Às vezes, ocasionalmente', 'Imediatamente', 'Raramente']],
  [3, 'O que significa o verbo "assist"?', ['Ajudar', 'Assistir (ver)', 'Assinar', 'Assustar']],
  [3, 'Complete: "She has ___ finished her homework."', ['already', 'yet', 'ago', 'ever']],
  [3, 'Qual é o particípio passado de "write"?', ['Written', 'Wrote', 'Writed', 'Writing']],
  [3, 'Complete: "I\'m looking forward to ___ you."', ['seeing', 'see', 'saw', 'seen']]
]);

quiz('Artes e Literatura', [
  [1, 'Que cor resulta da mistura de vermelho e amarelo?', ['Laranja', 'Verde', 'Roxo', 'Marrom']],
  [1, 'Que cor resulta da mistura de vermelho e azul?', ['Roxo', 'Verde', 'Laranja', 'Amarelo']],
  [2, 'Quem escreveu "Memórias Póstumas de Brás Cubas"?', ['Machado de Assis', 'José de Alencar', 'Aluísio Azevedo', 'Graciliano Ramos']],
  [2, 'Quem escreveu "O Auto da Compadecida"?', ['Ariano Suassuna', 'Jorge Amado', 'Nelson Rodrigues', 'Dias Gomes']],
  [2, 'Quem escreveu "Gabriela, Cravo e Canela"?', ['Jorge Amado', 'Erico Verissimo', 'Rachel de Queiroz', 'Graciliano Ramos']],
  [2, 'Quem compôs a Nona Sinfonia, com o coral "Ode à Alegria"?', ['Ludwig van Beethoven', 'Wolfgang Amadeus Mozart', 'Johann Sebastian Bach', 'Antonio Vivaldi']],
  [2, 'Quem pintou "O Grito"?', ['Edvard Munch', 'Vincent van Gogh', 'Pablo Picasso', 'Claude Monet']],
  [2, 'Quantos versos tem um soneto?', ['14', '12', '10', '16']],
  [2, 'Claude Monet é um dos principais nomes de qual movimento?', ['Impressionismo', 'Cubismo', 'Surrealismo', 'Barroco']],
  [3, 'Quem escreveu "O Cortiço"?', ['Aluísio Azevedo', 'Machado de Assis', 'José de Alencar', 'Lima Barreto']],
  [3, 'Quem escreveu "Morte e Vida Severina"?', ['João Cabral de Melo Neto', 'Ariano Suassuna', 'Carlos Drummond de Andrade', 'Manuel Bandeira']],
  [3, 'Quem pintou "Os Retirantes", de 1944?', ['Candido Portinari', 'Tarsila do Amaral', 'Di Cavalcanti', 'Anita Malfatti']],
  [3, 'Quem escreveu "A Moreninha"?', ['Joaquim Manuel de Macedo', 'José de Alencar', 'Machado de Assis', 'Álvares de Azevedo']],
  [3, 'Quem escreveu o poema "O Navio Negreiro"?', ['Castro Alves', 'Gonçalves Dias', 'Álvares de Azevedo', 'Olavo Bilac']],
  [3, 'Quem escreveu a "Canção do Exílio" ("Minha terra tem palmeiras...")?', ['Gonçalves Dias', 'Castro Alves', 'Olavo Bilac', 'Casimiro de Abreu']]
]);

quiz('Cultura Geral', [
  [1, 'Qual mês tem 28 dias (ou 29 nos anos bissextos)?', ['Fevereiro', 'Janeiro', 'Abril', 'Novembro']],
  [1, 'Quantas cores tem o arco-íris, tradicionalmente?', ['7', '5', '6', '12']],
  [1, 'Qual é a moeda usada na maior parte da União Europeia?', ['Euro', 'Libra', 'Dólar', 'Franco']],
  [1, 'Quantos anos tem um século?', ['100', '10', '1.000', '50']],
  [1, 'Qual peça do xadrez se move em "L"?', ['Cavalo', 'Bispo', 'Torre', 'Rainha']],
  [1, 'Em que cidade fica o Big Ben?', ['Londres', 'Paris', 'Dublin', 'Edimburgo']],
  [1, 'Em que país fica a Grande Muralha?', ['China', 'Japão', 'Coreia do Sul', 'Índia']],
  [2, 'Quantos meses do ano têm 31 dias?', ['7', '6', '5', '8']],
  [2, 'Bodas de prata comemoram quantos anos de casamento?', ['25', '50', '10', '15']],
  [2, 'Qual é a moeda do Reino Unido?', ['Libra esterlina', 'Euro', 'Dólar', 'Coroa']],
  [2, 'Qual destes países tem o português como língua oficial?', ['Moçambique', 'Marrocos', 'Senegal', 'Quênia']],
  [2, 'Aracnofobia é o medo de:', ['Aranhas', 'Altura', 'Lugares fechados', 'Multidões']],
  [3, 'Como se chama o medo exagerado de altura?', ['Acrofobia', 'Claustrofobia', 'Aracnofobia', 'Agorafobia']],
  [3, 'Que instrumento mede a pressão atmosférica?', ['Barômetro', 'Termômetro', 'Higrômetro', 'Anemômetro']],
  [3, 'Qual calendário é usado hoje na maior parte do mundo?', ['Gregoriano', 'Juliano', 'Maia', 'Chinês']]
]);

quiz('Brasil', [
  [1, 'Qual figura amarela aparece na bandeira do Brasil?', ['Losango', 'Círculo', 'Triângulo', 'Estrela']],
  [1, 'Qual é a língua oficial do Brasil?', ['Português', 'Espanhol', 'Tupi', 'Inglês']],
  [1, 'Em que mês acontecem as tradicionais festas juninas?', ['Junho', 'Dezembro', 'Fevereiro', 'Outubro']],
  [1, 'Qual é a moeda oficial do Brasil?', ['Real', 'Peso', 'Cruzeiro', 'Dólar']],
  [1, 'Em quantas regiões o IBGE divide o Brasil?', ['5', '4', '6', '7']],
  [1, 'O Pão de Açúcar é um morro de qual cidade?', ['Rio de Janeiro', 'Santos', 'Florianópolis', 'Vitória']],
  [1, 'Qual cidade é chamada de "Cidade Maravilhosa"?', ['Rio de Janeiro', 'Salvador', 'Florianópolis', 'Recife']],
  [1, 'Em que estado ficam os Lençóis Maranhenses?', ['Maranhão', 'Ceará', 'Piauí', 'Bahia']],
  [2, 'Em que estado fica a Chapada Diamantina?', ['Bahia', 'Minas Gerais', 'Goiás', 'Mato Grosso']],
  [2, 'O Teatro Amazonas fica em qual cidade?', ['Manaus', 'Belém', 'Porto Velho', 'Macapá']],
  [2, 'O Elevador Lacerda é um cartão-postal de qual cidade?', ['Salvador', 'Recife', 'Fortaleza', 'São Luís']],
  [2, 'A cidade histórica de Ouro Preto fica em qual estado?', ['Minas Gerais', 'Goiás', 'Bahia', 'São Paulo']],
  [2, 'A Praça dos Três Poderes fica em qual cidade?', ['Brasília', 'Rio de Janeiro', 'São Paulo', 'Salvador']],
  [3, 'Qual é o maior estado da região Sul em área?', ['Rio Grande do Sul', 'Paraná', 'Santa Catarina', 'Mato Grosso do Sul']],
  [3, 'Qual ave foi oficializada como símbolo nacional do Brasil em 2002?', ['Sabiá-laranjeira', 'Arara-azul', 'Tucano', 'Bem-te-vi']],
  [3, 'Em que cidade fica o Museu do Ipiranga?', ['São Paulo', 'Rio de Janeiro', 'Petrópolis', 'Santos']],
  [3, 'Qual usina hidrelétrica é binacional entre Brasil e Paraguai?', ['Itaipu', 'Belo Monte', 'Tucuruí', 'Sobradinho']]
]);

quiz('Culinária', [
  [1, 'Qual é o ingrediente principal do guacamole?', ['Abacate', 'Tomate', 'Pepino', 'Ervilha']],
  [1, 'O brigadeiro leva leite condensado, manteiga e:', ['Chocolate em pó', 'Coco ralado', 'Amendoim', 'Café']],
  [1, 'Qual doce é feito com leite condensado e coco?', ['Beijinho', 'Brigadeiro', 'Paçoca', 'Pé de moleque']],
  [1, 'A paçoca doce é feita principalmente com:', ['Amendoim', 'Coco', 'Milho', 'Feijão']],
  [1, 'A pipoca é feita de qual grão?', ['Milho', 'Arroz', 'Trigo', 'Feijão']],
  [1, 'A tapioca é feita com a goma de qual planta?', ['Mandioca', 'Milho', 'Arroz', 'Batata']],
  [1, 'O sushi é um prato típico de qual país?', ['Japão', 'China', 'Tailândia', 'Coreia do Sul']],
  [1, 'Qual país é famoso pela pizza napolitana?', ['Itália', 'França', 'Grécia', 'Espanha']],
  [1, 'O açaí é um fruto típico de qual região do Brasil?', ['Norte', 'Sul', 'Sudeste', 'Centro-Oeste']],
  [2, 'O cuscuz nordestino é feito principalmente com:', ['Flocos de milho', 'Farinha de trigo', 'Arroz', 'Aveia']],
  [2, 'O vatapá e o caruru são típicos de qual estado?', ['Bahia', 'Rio Grande do Sul', 'Paraná', 'Goiás']],
  [2, 'O arroz com pequi é um prato típico de qual estado?', ['Goiás', 'Santa Catarina', 'Rio de Janeiro', 'Amazonas']],
  [2, 'O que significa cozinhar uma massa "al dente"?', ['Cozida, mas ainda firme ao morder', 'Muito mole', 'Crua', 'Frita no alho']],
  [2, 'Qual erva é a base do molho pesto tradicional?', ['Manjericão', 'Salsinha', 'Coentro', 'Hortelã']],
  [2, 'O quindim é feito principalmente com gemas, açúcar e:', ['Coco', 'Amendoim', 'Chocolate', 'Milho']],
  [2, 'O arroz carreteiro é um prato típico de qual região?', ['Sul', 'Norte', 'Nordeste', 'Sudeste']],
  [2, 'Qual processo faz a massa do pão crescer?', ['Fermentação', 'Destilação', 'Oxidação', 'Evaporação']],
  [3, 'O barreado é um prato típico de qual estado?', ['Paraná', 'Bahia', 'Pará', 'Ceará']],
  [3, 'O tucupi, usado no pato no tucupi, é extraído de:', ['Mandioca', 'Milho', 'Açaí', 'Cupuaçu']],
  [3, 'A moqueca capixaba se diferencia da baiana por não levar:', ['Dendê e leite de coco', 'Peixe', 'Tomate', 'Coentro']],
  [3, 'Qual tempero dá a cor amarela à paella tradicional?', ['Açafrão', 'Páprica', 'Cominho', 'Canela']],
  [3, 'Na confeitaria, o "ponto de fio" se refere a:', ['Calda de açúcar', 'Massa de pão', 'Clara em neve', 'Chocolate temperado']],
  [3, 'Qual queijo é o tradicional da pizza margherita?', ['Muçarela', 'Parmesão', 'Gorgonzola', 'Provolone']]
]);

quiz('Natureza', [
  [1, 'Qual é o maior roedor do mundo?', ['Capivara', 'Castor', 'Rato', 'Paca']],
  [1, 'Qual ave brasileira tem um bico enorme e colorido?', ['Tucano', 'Pica-pau', 'Beija-flor', 'Coruja']],
  [1, 'Quantas patas tem uma aranha?', ['8', '6', '10', '4']],
  [1, 'Quantas patas tem um inseto?', ['6', '8', '4', '10']],
  [1, 'O boto-cor-de-rosa vive em:', ['Rios da Amazônia', 'Desertos', 'Geleiras', 'Montanhas']],
  [1, 'O tamanduá-bandeira se alimenta principalmente de:', ['Formigas e cupins', 'Frutas', 'Peixes', 'Folhas']],
  [1, 'Como se chama o filhote do cavalo?', ['Potro', 'Bezerro', 'Cabrito', 'Leitão']],
  [1, 'O camaleão é famoso por:', ['Mudar de cor', 'Voar', 'Brilhar no escuro', 'Viver 500 anos']],
  [1, 'Qual destes é um mamífero capaz de voar?', ['Morcego', 'Pinguim', 'Galinha', 'Avestruz']],
  [1, 'A jararaca é um tipo de:', ['Cobra', 'Lagarto', 'Sapo', 'Aranha']],
  [1, 'Qual é o animal mais alto do mundo?', ['Girafa', 'Elefante', 'Avestruz', 'Camelo']],
  [2, 'Qual é o maior felino das Américas?', ['Onça-pintada', 'Leão', 'Tigre', 'Jaguatirica']],
  [2, 'O mico-leão-dourado é nativo de qual bioma?', ['Mata Atlântica', 'Caatinga', 'Pampa', 'Pantanal']],
  [2, 'Qual ave consegue voar para trás?', ['Beija-flor', 'Pardal', 'Coruja', 'Gavião']],
  [2, 'O ornitorrinco é um mamífero que:', ['Bota ovos', 'Voa', 'Vive no deserto', 'Não tem pelos']],
  [2, 'Qual é a maior ave do mundo?', ['Avestruz', 'Ema', 'Condor', 'Águia']],
  [2, 'O peixe-boi é um:', ['Mamífero', 'Peixe', 'Anfíbio', 'Réptil']],
  [2, 'Qual árvore produz a castanha-do-pará?', ['Castanheira', 'Seringueira', 'Jatobá', 'Ipê']],
  [2, 'De qual árvore se extrai o látex da borracha natural?', ['Seringueira', 'Castanheira', 'Pau-brasil', 'Araucária']],
  [2, 'A araucária (pinheiro-do-paraná) é típica de qual região?', ['Sul', 'Norte', 'Nordeste', 'Centro-Oeste']],
  [2, 'Como se chama o processo em que a semente começa a brotar?', ['Germinação', 'Polinização', 'Metamorfose', 'Fermentação']],
  [2, 'As abelhas ajudam as plantas a se reproduzirem por meio da:', ['Polinização', 'Fotossíntese', 'Germinação', 'Erosão']],
  [3, 'Qual é a maior ave do Brasil?', ['Ema', 'Tuiuiú', 'Gavião-real', 'Arara-azul']],
  [3, 'O tuiuiú é a ave símbolo de qual bioma?', ['Pantanal', 'Caatinga', 'Pampa', 'Mata Atlântica']],
  [3, 'Qual destes animais é um marsupial?', ['Gambá', 'Tatu', 'Preguiça', 'Tamanduá']],
  [3, 'Quantos corações tem um polvo?', ['3', '1', '2', '8']],
  [3, 'O cavalo-marinho é um:', ['Peixe', 'Mamífero', 'Molusco', 'Crustáceo']],
  [3, 'Nos cavalos-marinhos, quem carrega os ovos até os filhotes nascerem?', ['O macho', 'A fêmea', 'Os dois, alternando', 'Ninguém: ficam na areia']],
  [3, 'A baleia-jubarte é famosa por:', ['Seus cantos complexos', 'Viver em rios', 'Ter dentes enormes', 'Ser a menor baleia']]
]);

quiz('Corpo Humano', [
  [1, 'Qual órgão usamos para respirar?', ['Pulmões', 'Rins', 'Estômago', 'Fígado']],
  [1, 'Quais órgãos filtram o sangue e produzem a urina?', ['Rins', 'Pulmões', 'Fígado', 'Baço']],
  [1, 'Quantos sentidos básicos o ser humano tem, tradicionalmente?', ['5', '4', '6', '7']],
  [1, 'A córnea e a retina fazem parte de qual órgão?', ['Olho', 'Ouvido', 'Nariz', 'Língua']],
  [1, 'Qual é o principal órgão do sistema nervoso?', ['Cérebro', 'Coração', 'Fígado', 'Estômago']],
  [1, 'A temperatura normal do corpo humano fica em torno de:', ['36 a 37 °C', '30 a 31 °C', '39 a 40 °C', '42 a 43 °C']],
  [2, 'Quantos dentes tem a dentição completa de um adulto, com os sisos?', ['32', '28', '20', '36']],
  [2, 'Quantos dentes de leite tem uma criança?', ['20', '32', '24', '16']],
  [2, 'Qual é o osso mais longo do corpo humano?', ['Fêmur', 'Úmero', 'Tíbia', 'Rádio']],
  [2, 'O que a hemoglobina transporta no sangue?', ['Oxigênio', 'Gordura', 'Insulina', 'Vitamina C']],
  [2, 'Em que parte do corpo fica a tíbia?', ['Na perna', 'No braço', 'No crânio', 'Na coluna']],
  [2, 'Que vasos levam o sangue do coração para o corpo?', ['Artérias', 'Veias', 'Vasos linfáticos', 'Tendões']],
  [2, 'Quantos litros de sangue tem, aproximadamente, um adulto?', ['5', '1', '12', '20']],
  [2, 'As plaquetas ajudam principalmente na:', ['Coagulação do sangue', 'Digestão', 'Visão', 'Respiração']],
  [2, 'A rótula (patela) é um osso de qual articulação?', ['Joelho', 'Ombro', 'Cotovelo', 'Tornozelo']],
  [3, 'Qual é o menor osso do corpo humano?', ['Estribo, no ouvido', 'Falange do dedinho', 'Rótula', 'Clavícula']],
  [3, 'Qual é o maior músculo do corpo humano?', ['Glúteo máximo', 'Bíceps', 'Coração', 'Panturrilha']],
  [3, 'Qual órgão produz a bile?', ['Fígado', 'Vesícula biliar', 'Pâncreas', 'Estômago']],
  [3, 'Que estrutura liga o músculo ao osso?', ['Tendão', 'Ligamento', 'Cartilagem', 'Nervo']],
  [3, 'Em que parte do corpo fica a epiglote?', ['Garganta', 'Joelho', 'Pé', 'Olho']],
  [3, 'Qual glândula é chamada de "glândula mestra"?', ['Hipófise', 'Tireoide', 'Suprarrenal', 'Pâncreas']]
]);

quiz('Mitologia', [
  [1, 'Na mitologia grega, quem é o rei dos deuses?', ['Zeus', 'Hades', 'Apolo', 'Ares']],
  [1, 'Qual deus grego governa os mares?', ['Poseidon', 'Zeus', 'Hermes', 'Hefesto']],
  [1, 'Qual deus nórdico empunha um martelo poderoso?', ['Thor', 'Odin', 'Loki', 'Balder']],
  [1, 'Qual criatura mitológica é um cavalo com asas?', ['Pégaso', 'Centauro', 'Minotauro', 'Grifo']],
  [1, 'O Minotauro era metade homem e metade:', ['Touro', 'Cavalo', 'Leão', 'Bode']],
  [1, 'O centauro é metade homem e metade:', ['Cavalo', 'Touro', 'Peixe', 'Águia']],
  [1, 'Que ave mitológica renasce das próprias cinzas?', ['Fênix', 'Grifo', 'Harpia', 'Pégaso']],
  [2, 'Qual herói grego tinha o calcanhar como ponto fraco?', ['Aquiles', 'Hércules', 'Ulisses', 'Perseu']],
  [2, 'Qual criatura tinha serpentes no lugar dos cabelos?', ['Medusa', 'Esfinge', 'Hidra', 'Quimera']],
  [2, 'Qual deus grego reina sobre o mundo dos mortos?', ['Hades', 'Ares', 'Apolo', 'Dionísio']],
  [2, 'Qual é o nome romano de Zeus?', ['Júpiter', 'Marte', 'Netuno', 'Mercúrio']],
  [2, 'Qual é a deusa grega da sabedoria?', ['Atena', 'Afrodite', 'Hera', 'Ártemis']],
  [2, 'Afrodite é a deusa grega de quê?', ['Amor e beleza', 'Guerra', 'Agricultura', 'Mundo dos mortos']],
  [2, 'Ares é o deus grego de quê?', ['Guerra', 'Amor', 'Vinho', 'Mar']],
  [2, 'Quantos trabalhos Hércules precisou cumprir?', ['12', '7', '10', '3']],
  [2, 'Quem voou perto demais do Sol com asas de cera?', ['Ícaro', 'Dédalo', 'Perseu', 'Teseu']],
  [2, 'Na mitologia nórdica, quem é o pai de Thor?', ['Odin', 'Loki', 'Freyr', 'Tyr']],
  [2, 'Na mitologia egípcia, Rá é o deus do:', ['Sol', 'Mar', 'Vinho', 'Trovão']],
  [2, 'O que Pandora abriu, liberando os males do mundo?', ['Uma caixa', 'Uma gaiola', 'Uma porta', 'Um livro']],
  [3, 'Quem roubou o fogo dos deuses para dá-lo aos humanos?', ['Prometeu', 'Ícaro', 'Hermes', 'Atlas']],
  [3, 'Na mitologia egípcia, qual deus tem cabeça de chacal?', ['Anúbis', 'Rá', 'Hórus', 'Osíris']],
  [3, 'Qual herói matou o Minotauro no labirinto de Creta?', ['Teseu', 'Perseu', 'Aquiles', 'Jasão']],
  [3, 'Qual herói grego decapitou a Medusa?', ['Perseu', 'Teseu', 'Aquiles', 'Jasão']],
  [3, 'Qual titã foi condenado a sustentar o céu nos ombros?', ['Atlas', 'Cronos', 'Prometeu', 'Hipérion']],
  [3, 'Ulisses (Odisseu) é o herói de qual poema épico?', ['Odisseia', 'Eneida', 'Os Lusíadas', 'Divina Comédia']],
  [3, 'Quem é o deus grego do vinho e das festas?', ['Dionísio', 'Apolo', 'Hermes', 'Hefesto']],
  [3, 'Qual é o nome romano de Afrodite?', ['Vênus', 'Minerva', 'Juno', 'Diana']]
]);

quiz('Folclore', [
  [1, 'O que o Saci-Pererê usa na cabeça?', ['Um gorro vermelho', 'Um chapéu de palha', 'Uma coroa de ouro', 'Um capacete']],
  [1, 'Qual criatura do folclore solta fogo pelo pescoço e não tem cabeça?', ['Mula sem cabeça', 'Boitatá', 'Curupira', 'Lobisomem']],
  [1, 'Na lenda, o Boto-cor-de-rosa se transforma em:', ['Um rapaz elegante', 'Uma onça', 'Uma árvore', 'Um pássaro']],
  [1, 'No Sítio do Picapau Amarelo, a Cuca é uma bruxa com cara de:', ['Jacaré', 'Sereia', 'Vaca', 'Coruja']],
  [1, 'Qual criatura do folclore é um homem que vira lobo em noites de lua cheia?', ['Lobisomem', 'Curupira', 'Boto', 'Saci-Pererê']],
  [2, 'Qual festa popular tem um boi que morre e ressuscita?', ['Bumba meu boi', 'Cavalhada', 'Congada', 'Folia de Reis']],
  [2, 'O Saci-Pererê costuma aparecer em qual fenômeno?', ['Redemoinhos de vento', 'Terremotos', 'Arco-íris', 'Neve']],
  [2, 'Segundo a lenda, a Caipora protege:', ['Os animais da floresta', 'Os tesouros enterrados', 'Os pescadores', 'As plantações de café']],
  [3, 'A lenda de Mani, menina indígena, explica a origem de qual planta?', ['Mandioca', 'Guaraná', 'Vitória-régia', 'Açaí']],
  [3, 'Na lenda da vitória-régia, a jovem indígena era apaixonada pela:', ['Lua', 'Chuva', 'Montanha', 'Onça']],
  [3, 'Qual lenda gaúcha fala de um menino que ajuda a achar objetos perdidos?', ['Negrinho do Pastoreio', 'Saci-Pererê', 'Curupira', 'Caipora']],
  [3, 'Em que dia se comemora o Dia do Folclore no Brasil?', ['22 de agosto', '31 de outubro', '20 de novembro', '12 de outubro']],
  [3, 'Que criatura amazônica é um gigante peludo com uma boca na barriga?', ['Mapinguari', 'Curupira', 'Caipora', 'Cuca']],
  [3, 'Que lenda amazônica fala de uma serpente gigante que vive nos rios?', ['Cobra Grande (Boiúna)', 'Boitatá', 'Mapinguari', 'Iara']]
]);

quiz('Música Brasileira', [
  [1, 'Qual destes é um instrumento de percussão típico do samba?', ['Pandeiro', 'Violino', 'Flauta', 'Harpa']],
  [1, 'A sanfona é o instrumento símbolo de qual ritmo?', ['Forró', 'Samba', 'Bossa nova', 'Frevo']],
  [1, 'A viola caipira é símbolo de qual estilo musical?', ['Música sertaneja de raiz', 'Bossa nova', 'Funk', 'Frevo']],
  [2, 'Quem ficou conhecido como o "Rei do Baião"?', ['Luiz Gonzaga', 'Dominguinhos', 'Jackson do Pandeiro', 'Sivuca']],
  [2, 'Que estilo surgiu no Rio no fim dos anos 1950, com Tom Jobim e João Gilberto?', ['Bossa nova', 'Axé', 'Forró', 'Sertanejo']],
  [2, 'Qual cantora ficou famosa nos EUA usando turbante de frutas?', ['Carmen Miranda', 'Elis Regina', 'Clara Nunes', 'Gal Costa']],
  [2, 'Em que cidade nasceu o axé music?', ['Salvador', 'Recife', 'Rio de Janeiro', 'Fortaleza']],
  [2, 'Quantas cordas tem um cavaquinho?', ['4', '6', '5', '7']],
  [2, 'A Tropicália foi um movimento cultural brasileiro de qual década?', ['Anos 1960', 'Anos 1980', 'Anos 1930', 'Anos 2000']],
  [3, 'Quem compôs "Aquarela do Brasil"?', ['Ary Barroso', 'Noel Rosa', 'Lupicínio Rodrigues', 'Cazuza']],
  [3, 'Quem compôs a marchinha "Ó Abre Alas", de 1899?', ['Chiquinha Gonzaga', 'Carmen Miranda', 'Noel Rosa', 'Pixinguinha']],
  [3, 'Quem compôs o choro "Carinhoso"?', ['Pixinguinha', 'Cartola', 'Ary Barroso', 'Tom Jobim']],
  [3, 'Qual sambista, um dos fundadores da Mangueira, compôs "As Rosas Não Falam"?', ['Cartola', 'Noel Rosa', 'Adoniran Barbosa', 'Nelson Cavaquinho']],
  [3, 'O samba "Trem das Onze" é de qual compositor?', ['Adoniran Barbosa', 'Cartola', 'Noel Rosa', 'Ary Barroso']],
  [3, 'Quem compôs "Asa Branca" em parceria com Luiz Gonzaga?', ['Humberto Teixeira', 'Zé Dantas', 'Dominguinhos', 'Tom Jobim']]
]);

quiz('Esportes', [
  [1, 'Quanto vale uma cesta feita de trás da linha de três no basquete?', ['3 pontos', '2 pontos', '1 ponto', '4 pontos']],
  [1, 'Qual é o metal da medalha de primeiro lugar nas Olimpíadas?', ['Ouro', 'Prata', 'Bronze', 'Platina']],
  [1, 'Em qual esporte se usa raquete e peteca?', ['Badminton', 'Tênis', 'Squash', 'Tênis de mesa']],
  [1, 'No futebol, quantos cartões amarelos na mesma partida resultam em expulsão?', ['2', '3', '1', '4']],
  [1, 'Em qual jogo existe o "xeque-mate"?', ['Xadrez', 'Damas', 'Pôquer', 'Dominó']],
  [1, 'Em que cidade foram disputados os Jogos Olímpicos de 2016?', ['Rio de Janeiro', 'São Paulo', 'Londres', 'Tóquio']],
  [1, 'Qual arte marcial brasileira mistura luta, dança e música?', ['Capoeira', 'Jiu-jítsu', 'Muay thai', 'Caratê']],
  [1, 'Na Fórmula 1, qual bandeira indica o fim da corrida?', ['Quadriculada', 'Vermelha', 'Amarela', 'Azul']],
  [2, 'No vôlei, em jogos de melhor de cinco sets, quantos sets é preciso vencer?', ['3', '2', '4', '5']],
  [2, 'No tênis, como se chama o placar zero?', ['Love', 'Zero', 'Nil', 'Deuce']],
  [2, 'Qual é a distância aproximada de uma meia maratona?', ['21 km', '10 km', '42 km', '5 km']],
  [2, 'Quantos jogadores de cada time ficam em quadra no handebol?', ['7', '6', '5', '11']],
  [2, 'Qual esporte é disputado no Tour de France?', ['Ciclismo', 'Atletismo', 'Automobilismo', 'Hipismo']],
  [2, 'Em qual esporte se faz um "strike" derrubando todos os pinos?', ['Boliche', 'Golfe', 'Sinuca', 'Polo']],
  [2, 'Quantos metros de comprimento tem uma piscina olímpica?', ['50', '25', '100', '75']],
  [2, 'No vôlei, quantos toques um time pode dar na bola antes de passá-la?', ['3', '2', '4', '5']],
  [3, 'Qual país sediou a primeira Copa do Mundo, em 1930?', ['Uruguai', 'Brasil', 'Itália', 'França']],
  [3, 'No judô, como se chama o golpe perfeito que encerra a luta?', ['Ippon', 'Wazari', 'Yuko', 'Shido']],
  [3, 'Quantos buracos tem um campo de golfe padrão?', ['18', '9', '12', '24']],
  [3, 'Em qual esporte se usa o termo "birdie"?', ['Golfe', 'Tênis', 'Boliche', 'Vôlei']],
  [3, 'Qual é o estilo mais rápido da natação?', ['Crawl (nado livre)', 'Peito', 'Costas', 'Borboleta']],
  [3, 'Quantos jogadores titulares tem um time de beisebol?', ['9', '11', '7', '10']]
]);

quiz('Tecnologia', [
  [1, 'Qual atalho de teclado costuma copiar um texto no PC?', ['Ctrl + C', 'Ctrl + V', 'Ctrl + X', 'Ctrl + Z']],
  [1, 'Qual atalho costuma desfazer a última ação no PC?', ['Ctrl + Z', 'Ctrl + C', 'Ctrl + P', 'Ctrl + S']],
  [1, 'Qual peça é considerada o "cérebro" do computador?', ['Processador (CPU)', 'Monitor', 'Teclado', 'Mouse']],
  [1, 'Para que serve um antivírus?', ['Detectar e remover programas maliciosos', 'Acelerar a internet', 'Limpar a tela', 'Carregar a bateria']],
  [1, 'O que é um "backup"?', ['Uma cópia de segurança dos dados', 'Um vírus', 'Um tipo de teclado', 'Uma senha']],
  [1, 'Qual destas senhas é a mais segura?', ['T7#qL9!vR2', '123456', 'senha', 'meunome2000']],
  [2, 'Qual tecla apaga o caractere à esquerda do cursor?', ['Backspace', 'Delete', 'Shift', 'Tab']],
  [2, 'Quantos bits formam um byte?', ['8', '4', '16', '10']],
  [2, 'O sistema binário usa quais algarismos?', ['0 e 1', '1 e 2', '0 a 9', '0, 1 e 2']],
  [2, 'O que é "phishing"?', ['Golpe que imita sites e mensagens para roubar dados', 'Pescaria transmitida ao vivo', 'Um jogo de celular', 'Um cabo de rede']],
  [2, 'O que significa a sigla RAM?', ['Memória de acesso aleatório', 'Memória apenas de leitura', 'Rede de alta velocidade', 'Registro de arquivos mortos']],
  [2, 'Um gigabyte equivale a cerca de quantos megabytes?', ['1.000', '100', '10', '1.000.000']],
  [2, 'O que é uma URL?', ['O endereço de uma página na internet', 'Um vírus de computador', 'Um tipo de cabo', 'Uma rede social']],
  [2, 'Quem patenteou o telefone, em 1876?', ['Alexander Graham Bell', 'Thomas Edison', 'Santos Dumont', 'Nikola Tesla']],
  [3, 'Quanto vale o número binário 1010 em decimal?', ['10', '1.010', '5', '12']],
  [3, 'O que significa a sigla PDF?', ['Portable Document Format', 'Print Data File', 'Public Digital File', 'Personal Document Folder']],
  [3, 'Para que serve o HTML?', ['Estruturar páginas da web', 'Proteger contra vírus', 'Enviar e-mails', 'Resfriar o processador']],
  [3, 'Qual matemático britânico é considerado um dos pais da computação?', ['Alan Turing', 'Isaac Newton', 'Charles Darwin', 'Stephen Hawking']],
  [3, 'Quanto é 2¹⁰, número famoso na computação?', ['1.024', '1.000', '2.048', '512']]
]);

quiz('Cultura Pop', [
  [1, 'Qual personagem da Turma da Mônica troca o "R" pelo "L"?', ['Cebolinha', 'Cascão', 'Magali', 'Chico Bento']],
  [1, 'Qual personagem da Turma da Mônica morre de medo de água?', ['Cascão', 'Cebolinha', 'Mônica', 'Magali']],
  [1, 'Qual personagem da Turma da Mônica é famosa por comer muita melancia?', ['Magali', 'Mônica', 'Marina', 'Rosinha']],
  [1, 'Como se chama a boneca de pano falante do Sítio do Picapau Amarelo?', ['Emília', 'Narizinho', 'Cuca', 'Dona Benta']],
  [1, 'Chico Bento, da Turma da Mônica, vive:', ['Na roça', 'Na praia', 'Numa cidade grande', 'No espaço']],
  [2, 'Como se chama o coelhinho de pelúcia da Mônica?', ['Sansão', 'Floquinho', 'Bidu', 'Mingau']],
  [2, 'O Visconde de Sabugosa, do Sítio, é feito de:', ['Sabugo de milho', 'Pano', 'Madeira', 'Barro']],
  [2, 'Quem é a cozinheira do Sítio do Picapau Amarelo?', ['Tia Nastácia', 'Dona Benta', 'Narizinho', 'Emília']],
  [2, 'O que o Menino Maluquinho usa na cabeça?', ['Uma panela', 'Um boné', 'Uma coroa', 'Um balde']],
  [3, 'Como se chama o cachorro do Cebolinha?', ['Floquinho', 'Bidu', 'Rex', 'Totó']],
  [3, 'Quem é o dono do cachorro Bidu, na Turma da Mônica?', ['Franjinha', 'Cebolinha', 'Cascão', 'Chico Bento']],
  [3, 'Qual é o nome do gato da Magali?', ['Mingau', 'Floquinho', 'Bidu', 'Sansão']],
  [3, 'Como se chama o rinoceronte do Sítio do Picapau Amarelo?', ['Quindim', 'Rabicó', 'Conselheiro', 'Tonico']],
  [3, 'Como se chama o porquinho do Sítio do Picapau Amarelo?', ['Rabicó', 'Quindim', 'Sansão', 'Floquinho']]
]);

// =====================================================================
// ENTREVISTAS — s de -2 (desastre) a +2 (ótima). Textos neutros em gênero.
// =====================================================================
const iv = (q, ...a) => B.INTERVIEW.push({ q, a: a.map(([t, s]) => ({ t, s })) });

iv('O sistema da empresa caiu no meio do expediente. O que você faz?',
  ['Aviso o suporte e adianto o que dá para fazer sem o sistema.', 2],
  ['Espero voltar.', 0],
  ['Desligo o computador da tomada. E o do colega também, por garantia.', -2]);
iv('Por que você escolheu essa profissão?',
  ['Porque gosto do que ela me permite construir e aprender todo dia.', 2],
  ['Foi o que apareceu.', 0],
  ['Errei a opção na inscrição do vestibular e tive vergonha de trocar.', -2]);
iv('Como você lida com clientes mal-educados?',
  ['Mantenho a calma, escuto e busco resolver o problema.', 2],
  ['Tento não levar para o lado pessoal.', 1],
  ['Devolvo na mesma moeda, com juros e correção monetária.', -2]);
iv('Qual foi a sua maior conquista profissional?',
  ['Liderei um projeto que reduziu os custos da equipe em 20%.', 2],
  ['Nunca levei advertência.', 0],
  ['Fui destaque do mês três vezes seguidas. A empresa só tinha eu.', -2]);
iv('Você se considera uma pessoa criativa?',
  ['Sim, gosto de propor soluções novas para problemas antigos.', 2],
  ['Um pouco.', 0],
  ['Muito! Já inventei 14 desculpas diferentes para faltar.', -2]);
iv('O que você faria no seu primeiro dia aqui?',
  ['Conheceria a equipe e entenderia como as coisas funcionam.', 2],
  ['Faria o que mandassem.', 0],
  ['Escolheria a melhor cadeira e colaria meu nome nela.', -2]);
iv('Como você lida com tarefas repetitivas?',
  ['Procuro formas de automatizar ou de fazer melhor.', 2],
  ['Faço e pronto.', 0],
  ['Invento uma dancinha para cada planilha. Já são 47.', -2]);
iv('Você prefere trabalhar só ou em equipe?',
  ['Me adapto bem aos dois; depende da tarefa.', 2],
  ['Tanto faz.', 0],
  ['Prefiro em casa, de pijama, com o celular desligado. Inclusive pra vocês.', -2]);
iv('Qual foi o último livro que você leu?',
  ['Um livro sobre gestão do tempo; já apliquei várias dicas.', 2],
  ['Faz tempo, não lembro.', 0],
  ['O cardápio da pizzaria. Li duas vezes. Recomendo.', -2]);
iv('Como você define sucesso?',
  ['Entregar bem o que me proponho e evoluir sempre.', 2],
  ['Ter um bom salário.', 0],
  ['Ganhar uma discussão no grupo da família.', -2]);
iv('O outro candidato tem mais experiência que você. O que você diz?',
  ['Pode ser, mas eu aprendo rápido e trago energia nova para a equipe.', 2],
  ['Então contrata ele, né.', -1],
  ['Ele mente no currículo. Sei porque fui eu que ensinei.', -2]);
iv('Como você se comporta em reuniões longas?',
  ['Levo uma pauta e ajudo a manter o foco.', 2],
  ['Aguento firme.', 0],
  ['Finjo que a internet caiu. Mesmo quando a reunião é presencial.', -2]);
iv('O que você faria se visse um colega levando material da empresa para casa?',
  ['Conversaria com ele e, se continuasse, avisaria a gestão.', 2],
  ['Fingiria que não tinha visto.', 0],
  ['Pediria a minha parte.', -2]);
iv('Qual é a sua maior fraqueza técnica?',
  ['Ainda estou aprendendo uma ferramenta da área e já comecei um curso.', 2],
  ['Acho que não tenho nenhuma.', -1],
  ['Não sei ligar o computador. Mas desligo rapidinho.', -2]);
iv('Você mantém um perfil profissional nas redes?',
  ['Sim, atualizado com meus projetos e cursos.', 2],
  ['Tenho, mas quase não uso.', 0],
  ['Tenho um perfil de memes de gato com 40 mil seguidores. Conta?', -2]);
iv('Como você reage a uma crítica do chefe na frente de todos?',
  ['Escuto e depois peço uma conversa a sós para entender melhor.', 2],
  ['Fico em silêncio e engulo.', 0],
  ['Começo a chorar e puxo um coro de solidariedade.', -2]);
iv('Quanto você ganhava no último emprego?',
  ['Era compatível com o mercado, mas prefiro focar no valor que posso entregar aqui.', 2],
  ['Um salário mínimo e meio.', 0],
  ['Recebia em vale-coxinha. Ainda tenho 300 para trocar.', -2]);
iv('Conte uma piada para descontrair.',
  ['Faço uma piada leve sobre a própria entrevista, e todo mundo ri.', 2],
  ['Não sei contar piada.', 0],
  ['Conto a do papagaio. A versão de 25 minutos.', -2]);
iv('Você trabalha bem com alguém supervisionando?',
  ['Sim, gosto de alinhar expectativas e receber orientação.', 2],
  ['Trabalho, sim.', 0],
  ['Só se o supervisor não respirar perto do meu teclado.', -2]);
iv('O que você acha do trabalho remoto?',
  ['Funciona bem com comunicação clara e metas definidas.', 2],
  ['Gosto, economiza tempo de trânsito.', 1],
  ['Amo! Faço as reuniões direto da rede, na praia.', -2]);
iv('O que você mudaria na nossa empresa?',
  ['Primeiro eu escutaria a equipe, para entender antes de sugerir.', 2],
  ['Nada, está tudo ótimo.', 0],
  ['O logotipo, a cor das paredes e o seu cargo.', -2]);
iv('Como você acompanha as novidades da sua área?',
  ['Faço cursos, leio artigos e vou a eventos.', 2],
  ['Vejo umas coisas na internet.', 0],
  ['Pergunto pra tia do zap. Ela sabe de tudo.', -2]);
iv('Você se dá bem com tecnologia?',
  ['Sim, aprendo novos sistemas com facilidade.', 2],
  ['O básico eu sei.', 0],
  ['Já imprimi um PDF sem chamar ninguém. Uma vez. Foi lindo.', -2]);
iv('Por que você está de óculos escuros na entrevista?',
  ['Desculpe! Acabei de dilatar a pupila no oculista. Posso tirar, se preferir.', 2],
  ['É meu estilo.', 0],
  ['Para você não ver meus olhos julgando sua gravata.', -2]);
iv('Como você lida com o estresse fora do trabalho?',
  ['Pratico exercícios e tento manter uma rotina saudável.', 2],
  ['Assisto a uma série.', 0],
  ['Grito no travesseiro. Depois grito com o travesseiro.', -2]);
iv('Conte sobre um projeto do qual você se orgulha.',
  ['Organizei um evento beneficente que arrecadou o dobro da meta.', 2],
  ['Um trabalho da faculdade que tirou nota boa.', 1],
  ['Construí uma pirâmide de latinhas de 2 metros na sala de casa.', -2]);
iv('Qual é a sua disponibilidade de horário?',
  ['Integral, e posso me adaptar quando necessário.', 2],
  ['Horário comercial.', 0],
  ['Entre o almoço e o cochilo da tarde. Às vezes antes do lanche.', -2]);
iv('Se você tivesse um superpoder no trabalho, qual seria?',
  ['Organização instantânea, para ajudar a equipe toda a render mais.', 2],
  ['Voar, para fugir do trânsito.', 0],
  ['Ficar invisível na reunião de segunda-feira.', -2]);
iv('O que você faz se um cliente pedir algo impossível?',
  ['Explico com calma o que é viável e ofereço alternativas.', 2],
  ['Digo que vou ver o que dá para fazer.', 0],
  ['Prometo tudo e depois mudo de cidade.', -2]);
iv('O que você espera da nossa empresa?',
  ['Um ambiente de aprendizado e chance de crescer.', 2],
  ['Salário em dia.', 0],
  ['Pão de queijo na copa, rede de descanso e sexta-feira livre. Toda semana.', -2]);
iv('Alguma empresa já te dispensou?',
  ['Sim, num corte de custos. Aproveitei para me qualificar.', 2],
  ['Nunca.', 0],
  ['Três vezes. Uma delas durante a entrevista.', -2]);
iv('Você trouxe o currículo impresso?',
  ['Sim, trouxe duas cópias, caso precisem.', 2],
  ['Mandei por e-mail.', 0],
  ['Trouxe, mas meu cachorro comeu no caminho. Sobrou a foto 3x4.', -2]);
iv('Como seus amigos descreveriam você?',
  ['Como alguém leal, que ajuda e cumpre o que promete.', 2],
  ['Gente boa.', 0],
  ['Como alguém que some sempre que chega a conta.', -2]);
iv('Você aceita trabalhar aos fins de semana?',
  ['Sim, quando for necessário e combinado com antecedência.', 2],
  ['Prefiro não, mas dá.', 0],
  ['Só se o fim de semana cair numa terça.', -2]);
iv('Se você ganhasse uma promoção e seu melhor amigo não, o que faria?',
  ['Comemoraria com humildade e o ajudaria a crescer também.', 2],
  ['Vida que segue.', 0],
  ['Mandaria print do novo salário no grupo dele. Por amor.', -2]);
iv('Qual é a sua relação com o café?',
  ['Saudável: uma xícara de manhã e foco total no trabalho.', 2],
  ['Não tomo café.', 0],
  ['Tomo 14 por dia. Estou tremendo agora. Isso é normal?', -2]);
iv('Você sabe falar em público?',
  ['Sim, já apresentei projetos e treino sempre que posso.', 2],
  ['Bate um nervosismo, mas consigo.', 1],
  ['Uma vez apresentei um trabalho e desmaiei no segundo slide. Foi marcante.', -2]);
iv('Por que você chegou com um pastel na mão?',
  ['Peço desculpas: foi um café da manhã corrido. Já guardei e estou aqui.', 2],
  ['Fome, né?', 0],
  ['Trouxe um pra você também, mas comi no elevador.', -2]);
iv('Quais são seus planos de estudo?',
  ['Quero fazer uma especialização na área nos próximos anos.', 2],
  ['Talvez um curso.', 0],
  ['Estudar o cardápio de todos os restaurantes da região.', -2]);
iv('Você tem carteira de motorista?',
  ['Sim, e dirijo com responsabilidade.', 2],
  ['Ainda não, mas pretendo tirar.', 0],
  ['Tenho a de videogame. Nunca bati no modo fácil.', -2]);
iv('O que você faz quando não sabe a resposta de algo no trabalho?',
  ['Pesquiso e, se precisar, pergunto a quem sabe.', 2],
  ['Pergunto para alguém.', 1],
  ['Respondo com tanta confiança que ninguém questiona.', -2]);
iv('O cafezinho da copa acabou. O que você faz?',
  ['Aviso quem cuida da copa ou passo um café novo para a equipe.', 2],
  ['Fico sem.', 0],
  ['Declaro estado de emergência e paro a empresa.', -2]);

// =====================================================================
// PROVA TEÓRICA DE DIREÇÃO — a[0] é a correta (regras gerais do CTB)
// =====================================================================
const dr = (q, a) => B.DRIVING.push({ q, a });

dr('Sem placa, qual é a velocidade máxima numa via de trânsito rápido urbana?', ['80 km/h', '60 km/h', '110 km/h', '40 km/h']);
dr('Sem placa, qual é a velocidade máxima numa via coletora urbana?', ['40 km/h', '30 km/h', '60 km/h', '80 km/h']);
dr('Sem placa, qual é o limite para carros numa rodovia de pista dupla?', ['110 km/h', '80 km/h', '100 km/h', '120 km/h']);
dr('Sem placa, qual é o limite para carros numa rodovia de pista simples?', ['100 km/h', '110 km/h', '80 km/h', '120 km/h']);
dr('Uma placa circular com a letra "E" cortada por uma faixa vermelha significa:', ['Proibido estacionar', 'Estrada fechada', 'Proibido entrar', 'Estacionamento pago']);
dr('Para que serve o triângulo de sinalização?', ['Sinalizar o veículo parado na via por pane ou acidente', 'Enfeitar o porta-malas', 'Medir a pressão dos pneus', 'Reservar vaga na rua']);
dr('Ao chegar a um acidente com vítimas, o que fazer primeiro?', ['Sinalizar o local e chamar o socorro', 'Retirar as vítimas do carro na hora', 'Dar água para as vítimas', 'Filmar para as redes sociais']);
dr('Qual é o número do SAMU?', ['192', '190', '193', '199']);
dr('Transitar pelo acostamento para fugir do engarrafamento é:', ['Infração gravíssima', 'Permitido em feriados', 'Permitido com pisca-alerta ligado', 'Infração leve']);
dr('Avançar o sinal vermelho do semáforo é infração:', ['Gravíssima', 'Leve', 'Média', 'Grave']);
dr('Dirigir sem habilitação é infração:', ['Gravíssima', 'Leve', 'Média', 'Grave']);
dr('Quantos pontos na CNH gera uma infração gravíssima?', ['7', '5', '4', '3']);
dr('Quantos pontos na CNH gera uma infração leve?', ['3', '4', '5', '7']);
dr('Estacionar em fila dupla é infração:', ['Grave', 'Leve', 'Média', 'Gravíssima']);
dr('Ao estacionar numa descida, o mais seguro é:', ['Puxar o freio de mão e virar as rodas para o meio-fio', 'Deixar em ponto morto e sem freio de mão', 'Deixar o motor ligado', 'Deixar as rodas retas e torcer']);
dr('Em pista molhada, o motorista deve:', ['Reduzir a velocidade e aumentar a distância do veículo à frente', 'Acelerar para secar os pneus', 'Ligar o pisca-alerta e seguir rápido', 'Frear forte em toda curva']);
dr('Com neblina forte, o certo é:', ['Usar farol baixo e reduzir a velocidade', 'Usar farol alto', 'Parar no meio da pista', 'Seguir colado no carro da frente']);
dr('Numa via sem ciclovia, o ciclista deve circular:', ['Pelo bordo da pista, no mesmo sentido dos carros', 'Na contramão, para ver os carros', 'No meio da faixa, em zigue-zague', 'Na calçada, em alta velocidade']);
dr('Ao ultrapassar um ciclista, qual distância lateral mínima o motorista deve manter?', ['1,5 metro', '50 centímetros', '20 centímetros', '10 centímetros']);
dr('Ao se aproximar de uma passagem de nível (cruzamento com trilhos), você deve:', ['Reduzir, olhar e só cruzar se não vier trem', 'Acelerar para passar logo', 'Parar sobre os trilhos para olhar melhor', 'Buzinar para o trem parar']);
dr('Como deve ser transportado um bebê de poucos meses?', ['No bebê-conforto, no banco de trás, de costas para o movimento', 'No colo de um adulto', 'Só com o cinto comum', 'No banco da frente, sem nada']);
dr('Qual destes itens é de porte obrigatório num carro de passeio?', ['Triângulo de sinalização', 'Extintor de incêndio', 'Kit de primeiros socorros', 'Lanterna']);
dr('Ao ser ultrapassado, você deve:', ['Manter-se na sua faixa, sem acelerar', 'Acelerar para não deixar passar', 'Frear bruscamente', 'Jogar o carro para a esquerda']);
dr('Dirigir com o braço apoiado do lado de fora da janela é:', ['Infração média', 'Permitido', 'Permitido só na estrada', 'Infração gravíssima']);
dr('Dirigir usando fones de ouvido ligados ao celular ou ao som é:', ['Infração de trânsito', 'Permitido com volume baixo', 'Permitido só na estrada', 'Recomendado para manter a calma']);
dr('Uma linha branca contínua entre faixas de mesmo sentido indica:', ['Proibido mudar de faixa', 'Mudança de faixa liberada', 'Área de estacionamento', 'Faixa exclusiva de bicicletas']);
dr('Numa via com várias faixas no mesmo sentido, a faixa da esquerda é preferencialmente para:', ['Ultrapassagens e veículos mais rápidos', 'Veículos lentos', 'Estacionar', 'Carga e descarga']);
dr('Quando o farol alto pode ser usado?', ['Em vias sem iluminação, sem ofuscar outros motoristas', 'Sempre, na cidade', 'Para apressar o carro da frente', 'Ao cruzar com outro veículo']);
dr('O que é o "ponto cego"?', ['Área ao redor do veículo que os retrovisores não mostram', 'Um ponto da CNH que não conta', 'Um cruzamento sem semáforo', 'Um farol queimado']);
dr('Recusar o teste do bafômetro:', ['Gera as mesmas penalidades administrativas de dirigir alcoolizado', 'Não gera nenhuma consequência', 'É apenas falta de educação', 'Rende só uma advertência verbal']);
dr('Se um pneu furar com o carro em movimento, você deve:', ['Segurar firme o volante, reduzir aos poucos e parar em local seguro', 'Frear bruscamente', 'Continuar até chegar em casa', 'Parar no meio da pista']);
dr('Parar o carro sobre a faixa de pedestres na mudança do sinal é:', ['Infração de trânsito', 'Permitido se for rapidinho', 'Permitido à noite', 'Uma gentileza com os pedestres']);
dr('O passageiro de moto também precisa usar capacete?', ['Sim, sempre', 'Não, só o piloto', 'Só em rodovias', 'Só se for criança']);
dr('Qual é a função do airbag?', ['Amortecer o impacto em colisões, junto com o cinto', 'Substituir o cinto de segurança', 'Refrescar o carro', 'Avisar que a porta está aberta']);

// barco, avião e moto têm a sua própria prova: antes, quem ia tirar arrais respondia sobre faixa de pedestres
const pv = l => l.map(([q, ...a]) => ({ q, a }));
B.PROVAS = {
  barco: pv([
    ['Olhando para a frente do barco, bombordo é o lado:', 'Esquerdo', 'Direito', 'De trás', 'Do bar'],
    ['Boreste é o lado:', 'Direito, para quem olha para a proa', 'Esquerdo, para quem olha para a proa', 'De baixo', 'Que pega mais sol'],
    ['Como se chama a parte da frente do barco?', 'Proa', 'Popa', 'Quilha', 'Focinho'],
    ['A parte de trás do barco se chama:', 'Popa', 'Proa', 'Convés', 'Porta-malas'],
    ['Quantos coletes salva-vidas o barco precisa levar?', 'Um para cada pessoa a bordo', 'Dois, para revezar', 'Um só, para quem não sabe nadar', 'Nenhum, se o mar estiver calmo'],
    ['A velocidade de um barco é medida em:', 'Nós', 'Laços', 'Braçadas por minuto', 'Ondas por hora'],
    ['Uma milha náutica tem cerca de:', '1.852 metros', '1.000 metros', '1.609 metros', '3.000 metros'],
    ['Dois barcos a motor vêm de frente um para o outro. O certo é:', 'Cada um desviar para a sua direita', 'Cada um desviar para a sua esquerda', 'O menor mergulhar', 'Buzinar e manter o rumo'],
    ['Alguém caiu na água. A primeira coisa a fazer é:', 'Jogar a boia e não perder a pessoa de vista', 'Pular atrás, de roupa', 'Dar ré com o motor ligado', 'Tirar uma foto para o seguro'],
    ['A luz de navegação do lado direito do barco é:', 'Verde', 'Vermelha', 'Azul', 'Roxa, nos fins de semana'],
    ['Perto de uma praia com banhistas, o barco a motor deve:', 'Manter distância e só se aproximar bem devagar, no lugar permitido', 'Passar rápido para não atrapalhar', 'Parar na areia, com licença', 'Fazer onda para as crianças'],
    ['Antes de sair para o mar, é indispensável conferir:', 'A previsão do tempo e o combustível', 'O horóscopo', 'Se tem sinal de celular', 'A lista de músicas'],
    ['Para que serve a âncora?', 'Manter o barco parado no lugar', 'Pescar peixe grande', 'Frear em emergência', 'Dar sorte']
  ]),
  piloto: pv([
    ['O que mostra o altímetro?', 'A altitude do avião', 'A velocidade do vento', 'A idade do motor', 'O humor da torre'],
    ['Um avião decola melhor quando o vento vem:', 'De frente', 'De trás', 'De lado', 'Do ar-condicionado'],
    ['No voo, "estol" é:', 'A perda de sustentação da asa', 'Um tipo de pouso', 'O lanche de bordo', 'A pintura da cauda'],
    ['Para que servem os flaps?', 'Dar mais sustentação em baixa velocidade', 'Espantar passarinho', 'Aumentar a velocidade máxima', 'Fechar a janela'],
    ['No alfabeto do rádio, a letra B é:', 'Bravo', 'Banana', 'Bola', 'Beta'],
    ['O chamado de emergência no rádio, dito três vezes, é:', 'Mayday', 'Socorro', 'Alô, torre', 'Ferrou'],
    ['A caixa-preta de um avião é de que cor?', 'Laranja', 'Preta', 'Cinza', 'Transparente'],
    ['O leme de direção faz o nariz do avião virar para:', 'Os lados', 'Cima e baixo', 'Dentro', 'O destino, sozinho'],
    ['Quem autoriza pousos e decolagens num aeroporto controlado?', 'A torre de controle', 'O passageiro da janela', 'O piloto mais velho', 'A loja de pão de queijo'],
    ['Mil pés são cerca de:', '300 metros', '1.000 metros', '30 metros', '500 pares de sapato'],
    ['O manche, puxado para trás, faz o nariz do avião:', 'Subir', 'Descer', 'Virar à direita', 'Coçar'],
    ['Antes do voo, o piloto anda em volta do avião para:', 'Conferir se está tudo em ordem', 'Tirar foto', 'Escolher o lado mais bonito', 'Se despedir'],
    ['Nuvem de tempestade no meio da rota. O certo é:', 'Desviar', 'Atravessar bem depressa', 'Buzinar', 'Voar por dentro, com a luz acesa']
  ]),
  moto: pv([
    ['Para frear bem, o motociclista usa:', 'Os dois freios juntos, com mais força no da frente', 'Só o de trás', 'Só o da frente, de uma vez', 'O pé no chão'],
    ['Na curva, os olhos do motociclista devem ir para:', 'A saída da curva', 'A roda da frente', 'O retrovisor', 'O celular'],
    ['De dia, o farol da moto deve ficar:', 'Aceso', 'Apagado', 'Piscando', 'Aceso só na chuva'],
    ['A antena na frente da moto serve para:', 'Cortar linha de pipa antes que ela chegue no pescoço', 'Pegar rádio', 'Medir a altura do túnel', 'Pendurar a bandeirinha'],
    ['Pilotar de chinelo é:', 'Infração: o calçado precisa ficar firme no pé', 'Permitido no verão', 'Permitido perto de casa', 'Recomendado para trocar a marcha'],
    ['Os primeiros minutos de chuva são perigosos porque:', 'A água se mistura com o óleo e a sujeira da pista', 'A chuva começa mais forte', 'O capacete encolhe', 'O motor esfria'],
    ['Tampa de bueiro molhada no caminho. O certo é:', 'Passar reto, sem frear nem inclinar em cima dela', 'Frear forte em cima dela', 'Acelerar e inclinar', 'Levantar os pés e torcer'],
    ['Quem vai na garupa deve:', 'Acompanhar a inclinação e se segurar firme', 'Inclinar para o outro lado', 'Soltar as mãos na reta', 'Guiar com o joelho'],
    ['O ponto cego de um caminhão é:', 'Onde o motorista não consegue te ver', 'Um buraco na estrada', 'O farol queimado', 'Um lugar bom para descansar do vento'],
    ['Capacete que levou uma pancada forte deve ser:', 'Trocado', 'Pintado', 'Usado virado', 'Emprestado para a garupa']
  ])
};

// =====================================================================
// JORNAL DO ANO — manchetes (p = peso). Algumas mexem no mundo.
// Mesmas regras de quiz.js: w_crise / w_boom / w_pandemia / w_copa = G.year
// =====================================================================
const news = (t, p = 1, extra) => B.NEWS.push(Object.assign({ t, p }, extra || {}));

// ---- economia (crise e boom não coincidem no mesmo ano) ----
const semBoom = G => G.flags.w_boom !== G.year;
const semCrise = G => G.flags.w_crise !== G.year;
const crise = (hap = 0) => G => { G.flags.w_crise = G.year; if (hap) B.stat('hap', hap); };
const boom = (hap = 0) => G => { G.flags.w_boom = G.year; if (hap) B.stat('hap', hap); };
news('Crise aperta e brasileiros passam a dividir até o sachê de ketchup.', 0.3 / 2, { cond: semBoom, fx: crise() });
news('Com a crise, rodízio passa a servir a carne por foto.', 0.3 / 2, { cond: semBoom, fx: crise() });
news('Bobolsa despenca tanto que o gráfico sai da tela e cai no chão da corretora.', 0.3 / 2, { cond: semBoom, fx: crise(-2) });
news('Bobolsa cai três vezes no mesmo dia; na terceira, ninguém ajudou a levantar.', 0.3 / 2, { cond: semBoom, fx: crise(-2) });
news('Economia aquecida: até o vendedor de picolé abriu filial e contratou gerente.', 0.3 / 2, { cond: semCrise, fx: boom() });
news('Comércio vende tudo em dezembro e fecha em janeiro por falta do que vender.', 0.3 / 2, { cond: semCrise, fx: boom() });
news('Empregos sobrando: empresas passam a buscar candidatos de porta em porta, com bolo e café.', 0.3 / 2, { cond: semCrise, fx: boom(2) });
news('Empresa oferece vaga, plano de saúde e um sítio; candidato pede uns dias para pensar.', 0.3 / 2, { cond: semCrise, fx: boom(2) });

// ---- surtos de doença ----
const pandemia = (hea = 0) => G => { G.flags.w_pandemia = G.year; if (hea) B.stat('hea', hea); };
news('Surto de Bobovírus: escritórios adotam o cumprimento de cotovelo e o abraço vira lenda.', 0.25 / 2, { fx: pandemia() });
news('Com o novo surto de Bobovírus, o aperto de mão é aposentado outra vez.', 0.25 / 2, { fx: pandemia() });
news('Virose misteriosa se espalha e "é uma virose" vira o diagnóstico oficial do ano.', 0.25 / 2, { fx: pandemia(-2) });
news('Virose derruba metade do país; a outra metade cuida e cai na semana seguinte.', 0.25 / 2, { fx: pandemia(-2) });

// ---- Copa do Mundo (anos em que G.year % 4 === 2), mesma trava de quiz.js ----
const copaAberta = G => G.year % 4 === 2 && G.flags.w_copa !== G.year && G.flags.quiz_copa_fora !== G.year && (!B.sys.special || !B.sys.special.selecao || B.sys.special.selecao(G).br); // manchete de Copa é da Seleção Brasileira: quem torce por outra seleção lê a dela no calendário (world.js)
news('Gol de bicicleta no último minuto: o Brasil é campeão da Copa e o país vira um carnaval!', 0.3 / 2, { cond: copaAberta, fx: G => { G.flags.w_copa = G.year; B.stat('hap', 10); } });
news('Brasil é campeão da Copa com gol de canela; canela do autor vira monumento.', 0.3 / 2, { cond: copaAberta, fx: G => { G.flags.w_copa = G.year; B.stat('hap', 10); } });
news('Seleção cai na semifinal da Copa e 2 milhões de cornetas encalham nas mãos dos ambulantes.', 0.35 / 2, { cond: copaAberta, fx: G => { G.flags.quiz_copa_fora = G.year; B.stat('hap', -3); } });
news('Brasil para na semifinal da Copa; faixas de “campeão” são vendidas como toalha de mesa.', 0.35 / 2, { cond: copaAberta, fx: G => { G.flags.quiz_copa_fora = G.year; B.stat('hap', -3); } });

// ---- outros efeitos ----
news('Conta de luz chega com desconto inédito; famílias comemoram ligando todas as lâmpadas.', 0.3 / 2, { fx: G => { B.money(B.price(200)); } });
news('Chove demais, a represa transborda e a conta de luz chega menor.', 0.3 / 2, { fx: G => { B.money(B.price(200)); } });
news('Companhia de luz lê o relógio ao contrário e fica devendo a todo mundo.', 0, { fx: G => { B.money(B.price(200)); } });
news('Safra recorde de tomate: feira passa a dar troco em tomate, e sobra dinheiro.', 0, { fx: G => { B.money(B.price(200)); } });
news('Ar da cidade amanhece limpo; moradores estranham e respiram com cautela.', 0, { fx: G => { B.stat('hea', 2); } });
news('Escada rolante quebra em todo o país, e a saúde da população melhora.', 0, { fx: G => { B.stat('hea', 2); } });
news('Campanha pede um copo de água a cada hora; país passa bem e não sai de perto do banheiro.', 0, { fx: G => { B.stat('hea', 2); } });
news('Ciência comprova que o cochilo depois do almoço faz bem, e o país inteiro adere na hora.', 0.35 / 2, { fx: G => { B.stat('hea', 2); } });
news('Estudo recomenda caminhar depois do jantar; calçadas ficam congestionadas às oito.', 0.35 / 2, { fx: G => { B.stat('hea', 2); } });

// ---- manchetes curiosas ----
[
  'Homem acha a ponta da fita adesiva na primeira tentativa e é convidado para a agência espacial.',
  'Vizinho devolve vasilha emprestada há 9 anos; a tampa continua desaparecida.',
  'Tampa de pote é encontrada junto com o pote certo pela primeira vez na história da humanidade.',
  'Cientistas concluem que o "já vou" da mãe tem duração indefinida, assim como o universo.',
  'Cachorro que latia para o carteiro havia 15 anos pede desculpas formais por escrito.',
  'Aplicativo de previsão do tempo admite em nota oficial: "a gente chuta".',
  'Motorista dá seta antes de mudar de faixa e causa engarrafamento de curiosos.',
  'Brasileiro abre a geladeira pela 14ª vez na esperança de que algo novo tenha aparecido. Não apareceu.',
  'Academia de Bobópolis registra 3 mil matrículas em janeiro e 4 frequentadores em março.',
  'Avó descobre as figurinhas do zap e manda 412 antes do café da manhã.',
  'Tio do pavê recebe medalha por 40 anos ininterruptos de "é pavê ou pra comer?".',
  'Liquidificador às 6h da manhã é eleito o inimigo público número 1 dos condomínios.',
  'Cidadão devolve troco a mais e ganha feriado municipal em sua homenagem.',
  'Vizinho troca a senha do wi-fi e a rua inteira decreta luto oficial.',
  'Empresa adota semana de quatro dias: segunda, segunda, segunda e segunda.',
  'Gato passa 7 horas encarando a parede; especialistas temem que ele saiba de alguma coisa.',
  'Bobópolis inaugura ciclovia que termina dentro de um rio; prefeitura chama de "integração modal".',
  'Pesquisa: 7 em cada 10 brasileiros guardam sacolas de mercado dentro de outra sacola de mercado.',
  'Capivaras fundam sindicato e exigem sombra e água fresca em todos os lagos do país.',
  'Fila do posto de saúde anda tão rápido que senhora não consegue contar a vida inteira ao vizinho de cadeira.',
  'Grupo do condomínio aprova, após 47 reuniões, a cor do novo capacho.',
  'Pai acerta de primeira o nome de todos os amigos do filho; família desconfia de clonagem.',
  'Cientistas criam meia que nunca perde o par. Máquinas de lavar entram com recurso.',
  'Professor termina a aula antes do sinal e alunos entram em pânico sem saber o que fazer.',
  'Galinha atravessa a rua; motivo segue desconhecido após séculos de investigação.',
  'Novo Bobofone vem sem carregador, sem cabo e agora sem tela. "É minimalismo", diz o fabricante.',
  'Cuspe de caroço de melancia vira modalidade olímpica em Bobópolis.',
  'Escola proíbe celular e alunos redescobrem o bilhetinho dobrado em triângulo.',
  'Feirante grita "olha a promoção!" tão alto que é ouvido no estado vizinho.',
  'Churrasqueiro jura que "tá quase pronto" pela 19ª vez; convidados já almoçaram em casa.',
  'Turista aprende a dizer "oxente", "uai" e "bah" na mesma frase e recebe cidadania na hora.',
  'Pacote de biscoito resiste ao "abra aqui" e é enviado para análise em laboratório.',
  'Banhista entra no mar gelado e grita "tá quentinha!" com a boca roxa.',
  'Mulher dobra lençol de elástico perfeitamente e é chamada para palestrar no exterior.',
  'Plantinha de escritório sobrevive a três estagiários e é promovida a gerente.',
  'Frio de 5 °C no Sul: gaúchos saem de bermuda e chamam de "fresquinho".',
  'Senhora pede "só um pedacinho" do bolo e leva metade embrulhada no guardanapo.',
  'Bebê dorme a noite inteira pela primeira vez; os pais passam a noite acordados conferindo se está tudo bem.',
  'Fone de ouvido sai da gaveta sem nenhum nó; especialistas falam em milagre.',
  'Patos da lagoa do parque passam a recusar pão que não seja integral.',
  'Morador da capital descobre que, no interior, "logo ali" significa 40 minutos de estrada de terra.',
  'Empresa cria o cargo de "responsável pelo bom-dia no grupo" e recebe 3 mil candidatos.',
  'Mãe enfim aprende a mandar áudio curto: o áudio tem 11 minutos.',
  'Tribunal decide que quem paga a pizza escolhe o sabor; grupo de amigos recorre.',
  'Papelaria esgota cola branca depois que adultos lembram que dá para passar na mão e descascar.',
  'Homem atende número desconhecido e, pela primeira vez, não é telemarketing. Ninguém acredita.',
  'Supermercado instala esteira de bagagem no caixa para quem faz a compra do mês.',
  'Carro da pamonha passa sem o áudio e os moradores não o reconhecem.',
  'Ventilador de teto ligado na velocidade 3 faz casa decolar em Bobópolis; ninguém se feriu.',
  'Passageiros fazem vaquinha para dar fone de ouvido ao rapaz da caixinha de som no ônibus.',
  'Ex-participante do Bobo Brother lança curso "Como ficar famoso em 3 meses e sumir em 4".',
  'Pesquisa aponta que 100% dos almoços de família terminam com alguém dormindo no sofá.',
  'Cientistas descobrem para onde vão as canetas emprestadas: um buraco negro no escritório.',
  'Pombo aprende a usar a faixa de pedestres e passa a dar aulas para motoristas.',
  'Senhorinhas do bingo da igreja aplicam estatística avançada e quebram a banca.',
  'Música do caminhão do gás ganha remix de funk e vira o hit do verão.',
  'Homem passa 3 horas escolhendo filme no Bobflix e dorme na abertura.',
  'Parque aquático abre vaga de testador de toboágua e a fila dá três voltas no quarteirão.',
  'Loja de colchões anuncia vaga de provador profissional e recebe 80 mil currículos com foto de pijama.',
  'Síndico proíbe tudo no condomínio, inclusive a reunião que proibiu tudo.',
  'Estudo confirma que a fila do lado sempre anda mais rápido. Mesmo depois que você troca.',
  'Homem lava o carro e chove logo em seguida pela 37ª vez; meteorologistas querem contratá-lo.',
  'Estudante faz sozinho o trabalho em grupo e ganha estátua no pátio da escola.',
  'Padaria lança pão francês que continua crocante depois das 10h; cientistas desconfiam.',
  'Cliente responde "pode ser" para tudo no restaurante e recebe um prato com tudo.',
  'Gatos de Bobópolis declaram as caixas de papelão território soberano.',
  'Engarrafamento é tão longo que motoristas montam uma feira livre entre as faixas.',
  'Criança pergunta "por quê?" 400 vezes seguidas e o pai recebe diploma de filosofia por notório saber.',
  'Convidado chega na hora marcada da festa e encontra o aniversariante ainda de toalha.',
  'Sogra e nora concordam sobre o tempero do feijão; organismos internacionais acompanham as negociações.',
  'Robô de atendimento automático pede para falar com um humano.',
  'Tia pergunta "e as namoradinhas?" e sobrinho responde com apresentação de 40 slides sobre a carreira.',
  'Cliente paga o boleto antes do vencimento e o banco liga para saber se está tudo bem.',
  'Cachorro caramelo organiza o trânsito de um cruzamento melhor que o semáforo.'
].forEach(t => news(t, 1));

// =====================================================================
// PROFISSÕES NOVAS — salários anuais em R$ (sem inflação)
// Títulos escritos para o B.fem funcionar (palavra a palavra até a 1ª preposição).
// =====================================================================

// ---- meio período ----
B.job({
  id: 'barista', name: 'Barista', icon: '☕', cat: 'Meio período',
  req: { edu: 0, int: 10, look: 0, minAge: 16 },
  ladder: [['Barista aprendiz', 8500], ['Barista', 10500], ['Barista campeão de latte art', 13500]],
  stress: 1, pt: true, concurso: false, skill: 'culinaria',
  desc: 'Desenhar corações na espuma e escrever o nome do cliente errado no copo, como manda a tradição.'
});

B.job({
  id: 'lugar_na_fila', name: 'Guardador de lugar na fila', icon: '🧍', cat: 'Meio período',
  req: { edu: 0, int: 0, look: 0, minAge: 15 },
  ladder: [['Guardador de lugar na fila do banco', 6000], ['Guardador de lugar em fila de show', 8500], ['Profissional de fila de lançamento', 11500]],
  stress: 1, pt: true, concurso: false,
  desc: 'Passar três dias de acampamento na calçada para o cliente chegar descansado e pegar o ingresso.'
});

// ---- sem escolaridade / fundamental ----
B.job({
  id: 'manicure', name: 'Manicure', icon: '💅', cat: 'Beleza',
  req: { edu: 1, int: 10, look: 15, minAge: 18 },
  ladder: [['Manicure iniciante', 16000], ['Manicure', 21000], ['Manicure de agenda lotada', 30000], ['Gerente de esmalteria', 50000]],
  stress: 1, pt: false, concurso: false, skill: 'desenho',
  desc: 'Ouvir a vida inteira da cliente enquanto tira a cutícula sem tirar sangue. Quase sempre.'
});

B.job({
  id: 'dj_festa', name: 'DJ de festa', icon: '🎧', cat: 'Artes',
  req: { edu: 0, int: 15, look: 10, minAge: 18 },
  ladder: [['DJ de festa de 15 anos', 15000], ['DJ de casamento', 28000], ['DJ residente de balada', 50000], ['DJ de festival', 140000]],
  stress: 1, pt: false, concurso: false,
  desc: 'Tocar "só mais uma" seis vezes por noite e fingir que tem a música que o tio pediu.'
});

B.job({
  id: 'adestrador', name: 'Adestrador de cães', icon: '🦮', cat: 'Serviços gerais',
  req: { edu: 1, int: 20, look: 0, minAge: 18 },
  ladder: [['Adestrador iniciante', 18000], ['Adestrador', 27000], ['Adestrador de cães de elite', 42000], ['Celebridade do adestramento', 75000]],
  stress: 1, pt: false, concurso: false,
  desc: '"Senta." "Fica." "Larga o chinelo." Ensinar o cachorro é fácil; difícil é ensinar o dono.'
});

B.job({
  id: 'chaveiro', name: 'Chaveiro', icon: '🔑', cat: 'Serviços gerais',
  req: { edu: 1, int: 15, look: 0, minAge: 18 },
  ladder: [['Chaveiro de quiosque', 17000], ['Chaveiro 24 horas', 25000], ['Chaveiro especialista em cofres', 40000]],
  stress: 1, pt: false, concurso: false,
  desc: 'Abrir em 30 segundos a porta que o cliente trancou "com a chave lá dentro, juro que foi o vento".'
});

B.job({
  id: 'pipoqueiro', name: 'Pipoqueiro', icon: '🍿', cat: 'Comércio',
  req: { edu: 0, int: 0, look: 0, minAge: 16 },
  ladder: [['Pipoqueiro de porta de escola', 12000], ['Pipoqueiro de praça', 18000], ['Pipoqueiro de estádio', 25000], ['Magnata da pipoca gourmet', 42000]],
  stress: 0, pt: false, concurso: false, skill: 'culinaria',
  desc: 'Doce ou salgada? A decisão mais difícil do dia de alguém passa pelas suas mãos.'
});

B.job({
  id: 'ascensorista', name: 'Ascensorista', icon: '⬆️', cat: 'Serviços gerais',
  req: { edu: 1, int: 0, look: 0, minAge: 18 },
  ladder: [['Ascensorista', 19000], ['Ascensorista do elevador panorâmico', 22000], ['Chefe dos ascensoristas', 27000]],
  stress: 0, pt: false, concurso: false,
  desc: 'Passar o dia subindo e descendo sem sair do lugar. Uma bela metáfora da vida corporativa.'
});

B.job({
  id: 'locutor_carro_som', name: 'Locutor de carro de som', icon: '📢', cat: 'Comunicação', br: true,
  req: { edu: 0, int: 10, look: 0, minAge: 18 },
  ladder: [['Locutor de carro de pamonha', 14000], ['Locutor de carro de som de ofertas', 20000], ['Voz oficial das promoções da cidade', 30000]],
  stress: 1, pt: false, concurso: false, skill: 'canto',
  desc: '"Atenção, freguesia! Ofertas imperdíveis!" Repetir isso 900 vezes por dia sem perder a voz.'
});

// ---- profissões absurdas (mas alguém tem que fazer) ----
B.job({
  id: 'provador_colchao', name: 'Provador de colchão', icon: '🛏️', cat: 'Indústria',
  req: { edu: 0, int: 0, look: 0, minAge: 18 },
  ladder: [['Provador de colchão de solteiro', 18000], ['Provador de colchão de casal', 25000], ['Provador-chefe de colchão king', 36000], ['Diretor nacional de cochilos', 52000]],
  stress: 0, pt: false, concurso: false,
  desc: 'Dormir 8 horas durante o expediente e escrever um relatório sobre a maciez. Sim, isso é um emprego.'
});

B.job({
  id: 'testador_toboagua', name: 'Testador de toboágua', icon: '🌊', cat: 'Serviços gerais',
  req: { edu: 0, int: 0, look: 0, minAge: 18 },
  ladder: [['Testador de piscina de bolinhas', 15000], ['Testador de toboágua', 23000], ['Testador de toboágua radical', 34000], ['Inspetor-chefe de diversão molhada', 50000]],
  stress: 1, pt: false, concurso: false, skill: 'natacao',
  desc: 'Descer 200 vezes por dia gritando "UHUUUL" com total responsabilidade técnica.'
});

B.job({
  id: 'duble_corpo', name: 'Dublê de corpo', icon: '🎬', cat: 'Artes',
  req: { edu: 0, int: 0, look: 50, minAge: 18 },
  ladder: [['Dublê de mão em comercial', 18000], ['Dublê de corpo de novela', 34000], ['Dublê de corpo de cinema', 62000], ['Dublê oficial de estrela de cinema', 115000]],
  stress: 1, pt: false, concurso: false, skill: 'atuacao',
  desc: 'Aparecer de costas em todas as cenas e nunca mostrar o rosto. A nuca mais famosa do país.'
});

B.job({
  id: 'palhaco_circo', name: 'Palhaço de circo', icon: '🤡', cat: 'Artes',
  req: { edu: 0, int: 10, look: 0, minAge: 18 },
  ladder: [['Palhaço de semáforo', 12000], ['Palhaço de circo itinerante', 22000], ['Palhaço principal do picadeiro', 38000], ['Palhaço lendário', 65000]],
  stress: 1, pt: false, concurso: false, skill: 'atuacao',
  desc: 'Levar torta na cara com dignidade e fazer criança rir sem assustar ninguém. A segunda parte é a difícil.'
});

B.job({
  id: 'animador_condominio', name: 'Animador de torcida de condomínio', icon: '📣', cat: 'Serviços gerais',
  req: { edu: 0, int: 0, look: 15, minAge: 18 },
  ladder: [['Animador do torneio de truco do bloco B', 12000], ['Animador de torcida do condomínio', 17000], ['Animador oficial das assembleias', 25000], ['Diretor de eventos do condomínio-clube', 38000]],
  stress: 1, pt: false, concurso: false, skill: 'danca',
  desc: 'Pompom na mão para animar o bloco B na gincana e na assembleia sobre a taxa extra.'
});

B.job({
  id: 'prof_dancinha', name: 'Professor de dancinha do BoboTok', icon: '🕺', cat: 'Artes',
  req: { edu: 0, int: 10, look: 30, minAge: 18 },
  ladder: [['Professor de dancinha no quintal', 10000], ['Professor de dancinha do BoboTok', 22000], ['Coreógrafo de dancinha viral', 45000], ['Mestre supremo das trends', 85000]],
  stress: 1, pt: false, concurso: false, skill: 'danca',
  desc: 'Ensinar uma coreografia de 15 segundos que todo mundo vai esquecer em 15 dias.'
});

B.job({
  id: 'degustador_salgados', name: 'Degustador de salgadinhos', icon: '🥟', cat: 'Gastronomia',
  req: { edu: 1, int: 10, look: 0, minAge: 18 },
  ladder: [['Degustador de coxinha', 16000], ['Degustador de salgados de festa', 23000], ['Avaliador-chefe de esfirra', 34000], ['Juiz supremo do salgado', 55000]],
  stress: 0, pt: false, concurso: false, skill: 'culinaria',
  desc: 'Comer 400 coxinhas por semana em nome da ciência. O colesterol manda lembranças.'
});

B.job({
  id: 'mascote_estadio', name: 'Mascote de estádio', icon: '🦁', cat: 'Artes',
  req: { edu: 0, int: 0, look: 0, minAge: 18 },
  ladder: [['Mascote de loja de móveis', 13000], ['Mascote de time da várzea', 18000], ['Mascote oficial de time grande', 32000], ['Mascote lendário da seleção', 55000]],
  stress: 2, pt: false, concurso: false, skill: 'danca',
  desc: 'Vestir uma fantasia de 12 kg num calor de 38 °C e ainda dar cambalhota na hora do gol.'
});

// ---- nível médio ----
B.job({
  id: 'sindico_profissional', name: 'Síndico profissional', icon: '🏢', cat: 'Serviços gerais',
  req: { edu: 2, int: 40, look: 0, minAge: 25 },
  ladder: [['Síndico de um prédio', 30000], ['Síndico de três prédios', 52000], ['Síndico de condomínio-clube', 80000], ['Magnata dos condomínios', 125000]],
  stress: 3, pt: false, concurso: false,
  desc: 'Resolver briga por vaga de garagem, latido às 3h da manhã e o mistério do lixo deixado no corredor.'
});

B.job({
  id: 'despachante', name: 'Despachante', icon: '📑', cat: 'Escritório', br: true,
  req: { edu: 2, int: 35, look: 0, minAge: 18 },
  ladder: [['Auxiliar de despachante', 21000], ['Despachante', 32000], ['Despachante-chefe', 48000], ['Lenda da papelada', 70000]],
  stress: 1, pt: false, concurso: false,
  desc: 'Enfrentar a fila do órgão público para que os outros não precisem. A capa de super-herói é opcional; o carimbo, não.'
});

B.job({
  id: 'corretor_seguros', name: 'Corretor de seguros', icon: '🛡️', cat: 'Finanças',
  req: { edu: 2, int: 35, look: 15, minAge: 18 },
  ladder: [['Corretor trainee', 22000], ['Corretor de seguros', 36000], ['Corretor sênior', 60000], ['Diretor de corretora', 110000]],
  stress: 2, pt: false, concurso: false,
  desc: 'Convencer as pessoas a pagar todo mês por algo que elas torcem para nunca usar.'
});

B.job({
  id: 'detetive_particular', name: 'Detetive particular', icon: '🕵️', cat: 'Segurança',
  req: { edu: 2, int: 50, look: 0, minAge: 21 },
  ladder: [['Detetive de condomínio', 24000], ['Detetive particular', 38000], ['Investigador renomado', 65000], ['Lenda da lupa', 110000]],
  stress: 2, pt: false, concurso: false,
  desc: 'Seguir maridos suspeitos, achar gatos sumidos e descobrir quem comeu o iogurte da geladeira do escritório.'
});

B.job({
  id: 'instrutor_autoescola', name: 'Instrutor de autoescola', icon: '🚘', cat: 'Transporte',
  req: { edu: 2, int: 30, look: 0, minAge: 21, license: 'carro' },
  ladder: [['Instrutor de autoescola', 26000], ['Instrutor sênior', 33000], ['Coordenador de autoescola', 42000], ['Diretor de autoescola', 65000]],
  stress: 3, pt: false, concurso: false,
  desc: 'Ter um pedal de freio só seu e envelhecer cinco anos a cada baliza.'
});

B.job({
  id: 'organizador', name: 'Organizador profissional', icon: '🧺', cat: 'Serviços gerais',
  req: { edu: 2, int: 25, look: 15, minAge: 20 },
  ladder: [['Arrumador de gavetas', 16000], ['Consultor de organização', 30000], ['Guru da arrumação', 52000], ['Celebridade do destralhe', 85000]],
  stress: 1, pt: false, concurso: false,
  desc: 'Dobrar camisetas em quadradinhos perfeitos e decidir se aquele pote sem tampa ainda tem futuro.'
});

B.job({
  id: 'cerimonialista', name: 'Cerimonialista', icon: '💍', cat: 'Comunicação',
  req: { edu: 2, int: 35, look: 25, minAge: 21 },
  ladder: [['Assistente de cerimonial', 20000], ['Cerimonialista', 35000], ['Cerimonialista de casamento de luxo', 65000], ['Diretor de eventos', 115000]],
  stress: 3, pt: false, concurso: false,
  desc: 'Garantir que a noiva entre na hora, que o tio não pegue o microfone e que o bem-casado chegue a todas as mesas.'
});

// ---- técnico ----
B.job({
  id: 'sommelier', name: 'Sommelier', icon: '🍷', cat: 'Gastronomia',
  req: { edu: 3, major: ['t_cozinha', 'gastronomia'], int: 35, look: 20, minAge: 21 },
  ladder: [['Sommelier assistente', 28000], ['Sommelier', 40000], ['Sommelier-chefe', 60000], ['Master sommelier', 90000]],
  stress: 1, pt: false, concurso: false, skill: 'culinaria',
  desc: '"Notas de frutas vermelhas, couro e um leve toque de boleto atrasado."'
});

B.job({
  id: 'tecnico_refrigeracao', name: 'Técnico de refrigeração', icon: '❄️', cat: 'Indústria',
  req: { edu: 3, major: ['t_eletrica', 't_mecanica'], int: 30, look: 0, minAge: 18 },
  ladder: [['Ajudante de refrigeração', 22000], ['Técnico de ar-condicionado', 33000], ['Técnico sênior de refrigeração', 48000], ['Gerente de climatização', 72000]],
  stress: 2, pt: false, concurso: false,
  desc: 'No verão, sua agenda é mais disputada que ingresso de show. No inverno, ninguém se lembra de você.'
});

B.job({
  id: 'eletricista_auto', name: 'Eletricista automotivo', icon: '🔋', cat: 'Indústria',
  req: { edu: 3, major: ['t_eletrica', 't_mecanica'], int: 25, look: 0, minAge: 18 },
  ladder: [['Ajudante de autoelétrica', 20000], ['Eletricista automotivo', 30000], ['Mestre da autoelétrica', 44000]],
  stress: 1, pt: false, concurso: false,
  desc: 'Descobrir por que a luz do painel só pisca quando o cliente não está olhando.'
});

B.job({
  id: 'operador_drone', name: 'Operador de drone', icon: '🚁', cat: 'Tecnologia',
  req: { edu: 3, major: ['t_ti', 't_eletrica'], int: 35, look: 0, minAge: 18 },
  ladder: [['Piloto de drone de casamento', 24000], ['Operador de drone profissional', 36000], ['Piloto de drone de cinema', 58000], ['Comandante de esquadrilha de drones', 90000]],
  stress: 1, pt: false, concurso: false, skill: 'fotografia',
  desc: 'Filmar casamentos lá do alto e rezar para o drone não pousar no bolo.'
});

B.job({
  id: 'instalador_solar', name: 'Instalador de energia solar', icon: '☀️', cat: 'Construção',
  req: { edu: 3, major: ['t_eletrica'], int: 30, look: 0, minAge: 18 },
  ladder: [['Ajudante de instalação solar', 22000], ['Instalador de painéis solares', 33000], ['Projetista de energia solar', 52000], ['Gerente de energia solar', 85000]],
  stress: 1, pt: false, concurso: false,
  desc: 'Passar o dia no telhado, debaixo do sol, para que os outros paguem menos por ele.'
});

// ---- superior ----
B.job({
  id: 'perito_criminal', name: 'Perito criminal', icon: '🔬', cat: 'Segurança',
  req: { edu: 4, major: ['quimica', 'biologia', 'farmacia', 'fisica', 'computacao', 'engenharia', 'medicina'], int: 65, look: 0, minAge: 22 },
  ladder: [['Perito criminal de terceira classe', 120000], ['Perito criminal de segunda classe', 140000], ['Perito criminal de primeira classe', 165000], ['Perito criminal de classe especial', 200000]],
  stress: 2, pt: false, concurso: true,
  desc: 'Achar uma digital num copo de requeijão e resolver o caso antes do fim da novela.'
});

B.job({
  id: 'prof_cursinho', name: 'Professor de cursinho', icon: '📐', cat: 'Educação',
  req: { edu: 4, major: ['matematica', 'fisica', 'quimica', 'biologia', 'historia', 'letras', 'filosofia'], int: 55, look: 0, minAge: 21 },
  ladder: [['Plantonista de dúvidas', 26000], ['Professor de cursinho', 45000], ['Professor-celebridade do cursinho', 85000], ['Diretor de cursinho', 150000]],
  stress: 2, pt: false, concurso: false, skill: 'atuacao',
  desc: 'Ensinar logaritmo com paródia de funk e fazer 300 adolescentes rirem às 7h da manhã.'
});

B.job({
  id: 'bibliotecario', name: 'Bibliotecário', icon: '📚', cat: 'Educação',
  req: { edu: 4, major: ['letras', 'historia', 'filosofia', 'pedagogia'], int: 45, look: 0, minAge: 21 },
  ladder: [['Auxiliar de biblioteca', 24000], ['Bibliotecário', 36000], ['Bibliotecário-chefe', 52000], ['Guardião do acervo raro', 72000]],
  stress: 0, pt: false, concurso: false, skill: 'escrita',
  desc: 'Pedir silêncio com um "shhh" tão poderoso que as estantes tremem.'
});

B.job({
  id: 'meteorologista', name: 'Meteorologista', icon: '🌦️', cat: 'Ciência',
  req: { edu: 4, major: ['fisica', 'agronomia'], int: 60, look: 0, minAge: 22 },
  ladder: [['Meteorologista júnior', 42000], ['Meteorologista', 65000], ['Apresentador da previsão do tempo', 110000], ['Chefe do instituto de meteorologia', 160000]],
  stress: 1, pt: false, concurso: false,
  desc: 'Prever chuva com 80% de certeza e levar a culpa pelos outros 20%.'
});

B.job({
  id: 'arqueologo', name: 'Arqueólogo', icon: '🏺', cat: 'Ciência',
  req: { edu: 4, major: ['historia'], int: 55, look: 0, minAge: 22 },
  ladder: [['Assistente de escavação', 26000], ['Arqueólogo', 48000], ['Arqueólogo-chefe de escavação', 78000], ['Lenda da arqueologia', 125000]],
  stress: 1, pt: false, concurso: false,
  desc: 'Passar dez anos escavando com um pincel para achar um pente de 3 mil anos. Faltavam dois dentes.'
});

})();
