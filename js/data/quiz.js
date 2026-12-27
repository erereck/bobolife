/* BoboLife — quiz (provas, ENEM, concursos), entrevistas de emprego, prova teórica de direção e manchetes do jornal do ano */
'use strict';
(function () {
const B = window.B;

// =====================================================================
// QUIZ — a[0] é a correta; lvl 1 fácil (fundamental), 2 médio, 3 difícil
// =====================================================================
const quiz = (cat, list) => list.forEach(([lvl, q, a]) => B.QUIZ.push({ q, a, cat, lvl }));

quiz('Português', [
  [1, 'Qual é o plural de "cidadão"?', ['Cidadãos', 'Cidadões', 'Cidadães', 'Cidadãoes']],
  [1, 'Qual palavra está escrita corretamente?', ['Exceção', 'Excessão', 'Esceção', 'Exseção']],
  [1, 'Qual é o antônimo de "generoso"?', ['Mesquinho', 'Bondoso', 'Gentil', 'Caridoso']],
  [1, 'Quantas sílabas tem a palavra "pássaro"?', ['Três', 'Duas', 'Quatro', 'Cinco']],
  [1, 'Qual destas palavras é um substantivo?', ['Mesa', 'Correr', 'Bonito', 'Rapidamente']],
  [1, 'Qual é um sinônimo de "contente"?', ['Alegre', 'Triste', 'Zangado', 'Cansado']],
  [1, 'Em "Ele correu rapidamente", "rapidamente" é um:', ['Advérbio', 'Adjetivo', 'Substantivo', 'Verbo']],
  [1, 'Qual destas palavras é oxítona?', ['Café', 'Mesa', 'Lâmpada', 'Livro']],
  [1, 'Qual é o feminino de "ator"?', ['Atriz', 'Atora', 'Atoa', 'Atresa']],
  [1, 'Qual é o plural de "pão"?', ['Pães', 'Pãos', 'Pões', 'Pãoes']],
  [1, 'Qual é o coletivo de "peixes"?', ['Cardume', 'Alcateia', 'Matilha', 'Rebanho']],
  [1, 'Qual é o aumentativo de "casa"?', ['Casarão', 'Casinha', 'Caseiro', 'Casebre']],
  [2, 'Qual destas palavras é proparoxítona?', ['Máquina', 'Caderno', 'Jacaré', 'Útil']],
  [2, 'Em "Os alunos estudaram muito", qual é o sujeito?', ['Os alunos', 'Estudaram', 'Muito', 'Não há sujeito']],
  [2, 'Em qual frase a crase está correta?', ['Vou à escola amanhã.', 'Fui à pé para casa.', 'Comecei à estudar cedo.', 'Entreguei o livro à ele.']],
  [1, 'Qual é o coletivo de "lobos"?', ['Alcateia', 'Cardume', 'Enxame', 'Manada']],
  [2, 'Que figura de linguagem há em "Seus olhos são duas estrelas"?', ['Metáfora', 'Hipérbole', 'Ironia', 'Onomatopeia']],
  [2, '"Morri de rir" é um exemplo de:', ['Hipérbole', 'Eufemismo', 'Onomatopeia', 'Antítese']],
  [2, 'Em que tempo está o verbo em "eu cantarei"?', ['Futuro do presente', 'Pretérito perfeito', 'Presente', 'Futuro do pretérito']],
  [2, 'Em que tempo está o verbo em "eu cantaria"?', ['Futuro do pretérito', 'Futuro do presente', 'Pretérito imperfeito', 'Presente']],
  [2, 'Qual frase está correta?', ['Queria ir, mas choveu.', 'Queria ir, mais choveu.', 'Quero mas um pedaço.', 'Ela é mas alta que eu.']],
  [2, 'Qual destas palavras está grafada corretamente?', ['Paralisar', 'Paralizar', 'Paraliçar', 'Parallisar']],
  [2, 'Qual destas palavras está escrita do jeito certo?', ['Enxergar', 'Enchergar', 'Inxergar', 'Encherguar']],
  [2, 'Qual é o plural do substantivo "mal"?', ['Males', 'Mals', 'Maus', 'Mais']],
  [3, 'Qual frase segue a norma-padrão?', ['Faz dois anos que não o vejo.', 'Fazem dois anos que não o vejo.', 'Fazem dois anos que eu não vejo.', 'Fizeram dois anos que não o vejo.']],
  [3, 'Qual opção usa o verbo "haver" corretamente?', ['Havia muitas pessoas na festa.', 'Haviam muitas pessoas na festa.', 'Houveram muitas pessoas na festa.', 'Haverão muitas pessoas na festa.']],
  [3, 'Em "Espero que você venha", o "que" é:', ['Conjunção integrante', 'Pronome relativo', 'Advérbio', 'Preposição']],
  [3, 'Em "Precisa-se de funcionários", o sujeito é:', ['Indeterminado', 'Oculto', 'Simples', 'Composto']],
  [3, 'Qual é um sinônimo de "efêmero"?', ['Passageiro', 'Eterno', 'Enorme', 'Feliz']]
]);

quiz('Matemática', [
  [1, 'Quanto é 7 × 8?', ['56', '54', '64', '48']],
  [1, 'Quanto é 144 ÷ 12?', ['12', '14', '11', '13']],
  [1, 'Quanto é 25% de 200?', ['50', '25', '40', '75']],
  [1, 'Quantos lados tem um hexágono?', ['6', '5', '7', '8']],
  [1, 'Quanto é 15 + 27?', ['42', '32', '41', '52']],
  [1, 'Quanto é 9²?', ['81', '18', '72', '99']],
  [1, 'Qual é a raiz quadrada de 64?', ['8', '6', '32', '16']],
  [1, 'Quantos minutos há em 2 horas e meia?', ['150', '130', '120', '250']],
  [1, 'Quanto é 1.000 − 357?', ['643', '753', '657', '743']],
  [1, 'Qual é o próximo número: 2, 4, 8, 16, ...?', ['32', '24', '20', '18']],
  [1, 'Quantos segundos tem uma hora?', ['3.600', '360', '6.000', '600']],
  [1, 'Quanto mede um ângulo reto?', ['90°', '180°', '45°', '360°']],
  [2, 'Quanto é 3/4 + 1/2?', ['5/4', '4/6', '1', '3/8']],
  [2, 'Se 2x + 6 = 20, quanto vale x?', ['7', '13', '8', '10']],
  [2, 'Qual é a área de um retângulo de 8 cm por 5 cm?', ['40 cm²', '26 cm²', '13 cm²', '80 cm²']],
  [2, 'Um produto de R$ 80 tem 15% de desconto. Quanto passa a custar?', ['R$ 68', 'R$ 65', 'R$ 72', 'R$ 70']],
  [2, 'Qual é o MMC de 4 e 6?', ['12', '24', '2', '10']],
  [2, 'Qual é o MDC de 18 e 24?', ['6', '3', '12', '72']],
  [2, 'Qual é a média de 4, 8 e 9?', ['7', '6', '8', '21']],
  [2, 'Qual destes números é primo?', ['17', '21', '27', '15']],
  [1, 'Quantas horas tem uma semana?', ['168', '144', '172', '186']],
  [2, 'Num triângulo retângulo de catetos 6 e 8, quanto mede a hipotenusa?', ['10', '14', '12', '48']],
  [2, 'Quanto é √144 + √81?', ['21', '15', '225', '25']],
  [2, 'Um quilo de feijão custa R$ 8. Quanto custam 750 g?', ['R$ 6', 'R$ 7,50', 'R$ 5', 'R$ 6,50']],
  [2, 'Qual é a chance de sair um número par num dado comum?', ['1/2', '1/3', '1/6', '2/3']],
  [2, 'Quanto é 0,2 × 0,3?', ['0,06', '0,6', '0,5', '0,006']],
  [3, 'Quais são as raízes de x² − 5x + 6 = 0?', ['2 e 3', '1 e 6', '−2 e −3', '5 e 6']],
  [3, 'Quanto é log₁₀ 1000?', ['3', '100', '10', '4']],
  [3, 'R$ 1.000 a juros simples de 10% ao mês geram quanto de juros em 3 meses?', ['R$ 300', 'R$ 331', 'R$ 30', 'R$ 1.300']],
  [3, 'R$ 1.000 a juros compostos de 10% ao ano viram quanto em 2 anos?', ['R$ 1.210', 'R$ 1.200', 'R$ 1.100', 'R$ 1.020']],
  [3, 'Quantos anagramas tem a palavra "AMOR"?', ['24', '16', '12', '4']],
  [3, 'Qual é o 10º termo da PA 3, 7, 11, ...?', ['39', '43', '40', '35']],
  [3, 'Qual é a área de um círculo de raio 3 cm (use π = 3,14)?', ['28,26 cm²', '18,84 cm²', '9,42 cm²', '113,04 cm²']]
]);

quiz('História', [
  [1, 'Em que ano o Brasil declarou a independência?', ['1822', '1500', '1889', '1888']],
  [1, 'Quem proclamou a Independência do Brasil?', ['Dom Pedro I', 'Dom Pedro II', 'Tiradentes', 'Deodoro da Fonseca']],
  [1, 'Em que ano a esquadra de Cabral chegou ao Brasil?', ['1500', '1492', '1822', '1530']],
  [1, 'Qual lei aboliu a escravidão no Brasil?', ['Lei Áurea', 'Lei do Ventre Livre', 'Lei Eusébio de Queirós', 'Lei dos Sexagenários']],
  [1, 'Quem comandava a esquadra portuguesa que chegou ao Brasil em 1500?', ['Pedro Álvares Cabral', 'Cristóvão Colombo', 'Vasco da Gama', 'Fernão de Magalhães']],
  [1, 'Em que ano foi proclamada a República no Brasil?', ['1889', '1822', '1888', '1891']],
  [1, 'Qual civilização construiu as pirâmides de Gizé?', ['Egípcia', 'Romana', 'Grega', 'Asteca']],
  [1, 'Tiradentes participou de qual movimento?', ['Inconfidência Mineira', 'Revolução Farroupilha', 'Guerra de Canudos', 'Cabanagem']],
  [1, 'Quem assinou a Lei Áurea?', ['Princesa Isabel', 'Dom Pedro I', 'Dona Maria I', 'Carlota Joaquina']],
  [1, 'Quem foi o primeiro homem a pisar na Lua?', ['Neil Armstrong', 'Yuri Gagarin', 'Buzz Aldrin', 'Michael Collins']],
  [1, 'Qual foi a primeira capital do Brasil?', ['Salvador', 'Rio de Janeiro', 'São Paulo', 'Recife']],
  [2, 'Em que ano começou a Segunda Guerra Mundial?', ['1939', '1914', '1945', '1941']],
  [2, 'Em que ano começou a Primeira Guerra Mundial?', ['1914', '1918', '1939', '1905']],
  [2, 'Em que ano Brasília foi inaugurada?', ['1960', '1950', '1964', '1955']],
  [2, 'Qual presidente inaugurou Brasília?', ['Juscelino Kubitschek', 'Getúlio Vargas', 'Jânio Quadros', 'João Goulart']],
  [2, 'Em que ano começou a Revolução Francesa?', ['1789', '1776', '1815', '1848']],
  [2, 'Em que ano caiu o Muro de Berlim?', ['1989', '1991', '1961', '1945']],
  [2, 'Quem foi o último imperador do Brasil?', ['Dom Pedro II', 'Dom Pedro I', 'Dom João VI', 'Dom Miguel']],
  [2, 'Em que ano a família real portuguesa chegou ao Brasil?', ['1808', '1822', '1792', '1750']],
  [2, 'Em que ano começou a ditadura militar no Brasil?', ['1964', '1930', '1945', '1985']],
  [2, 'Qual tratado de 1494 dividiu as terras entre Portugal e Espanha?', ['Tratado de Tordesilhas', 'Tratado de Madri', 'Tratado de Versalhes', 'Tratado de Petrópolis']],
  [2, 'Zumbi foi líder de qual quilombo?', ['Palmares', 'Canudos', 'Contestado', 'Caldeirão']],
  [2, 'Quem foi o primeiro presidente do Brasil?', ['Deodoro da Fonseca', 'Floriano Peixoto', 'Prudente de Morais', 'Getúlio Vargas']],
  [2, 'Quem escreveu a carta que relatou ao rei a chegada dos portugueses ao Brasil?', ['Pero Vaz de Caminha', 'Pedro Álvares Cabral', 'José de Anchieta', 'Padre Antônio Vieira']],
  [2, 'Quem liderou o arraial de Canudos?', ['Antônio Conselheiro', 'Lampião', 'Zumbi', 'Padre Cícero']],
  [2, 'A atual Constituição do Brasil é de qual ano?', ['1988', '1985', '1967', '1990']],
  [3, 'Em qual batalha Napoleão foi derrotado de vez, em 1815?', ['Waterloo', 'Austerlitz', 'Trafalgar', 'Marne']],
  [3, 'Em que ano foi promulgada a primeira Constituição republicana do Brasil?', ['1891', '1824', '1934', '1889']],
  [3, 'Em que ano terminou a Guerra do Paraguai?', ['1870', '1865', '1888', '1850']],
  [3, 'Em que ano ocorreu a Revolução Russa?', ['1917', '1945', '1871', '1929']],
  [3, 'Em que ano quebrou a Bolsa de Nova York, iniciando a Grande Depressão?', ['1929', '1939', '1919', '1945']],
  [3, 'Em que ano foi criada a CLT (Consolidação das Leis do Trabalho)?', ['1943', '1930', '1950', '1964']],
  [3, 'A Mesopotâmia ficava entre quais rios?', ['Tigre e Eufrates', 'Nilo e Jordão', 'Ganges e Indo', 'Reno e Danúbio']]
]);

quiz('Geografia', [
  [1, 'Qual é a capital do Brasil?', ['Brasília', 'Rio de Janeiro', 'São Paulo', 'Salvador']],
  [1, 'Qual é o maior oceano do mundo?', ['Pacífico', 'Atlântico', 'Índico', 'Ártico']],
  [1, 'Qual é a capital da Argentina?', ['Buenos Aires', 'Montevidéu', 'Santiago', 'Lima']],
  [1, 'Qual é a capital de Portugal?', ['Lisboa', 'Porto', 'Madri', 'Coimbra']],
  [1, 'Qual é o maior país da América do Sul?', ['Brasil', 'Argentina', 'Peru', 'Colômbia']],
  [1, 'Quantos estados tem o Brasil, sem contar o Distrito Federal?', ['26', '27', '25', '24']],
  [1, 'Em qual região do Brasil fica a Bahia?', ['Nordeste', 'Sudeste', 'Norte', 'Centro-Oeste']],
  [1, 'Qual é a capital de Minas Gerais?', ['Belo Horizonte', 'Uberlândia', 'Ouro Preto', 'Juiz de Fora']],
  [1, 'Qual é o maior bioma brasileiro?', ['Amazônia', 'Cerrado', 'Caatinga', 'Pampa']],
  [1, 'Qual país tem o formato de uma bota?', ['Itália', 'Espanha', 'Grécia', 'Chile']],
  [1, 'Qual é o maior país do mundo em área?', ['Rússia', 'Canadá', 'China', 'Estados Unidos']],
  [1, 'Qual é a montanha mais alta do mundo em altitude?', ['Everest', 'K2', 'Aconcágua', 'Kilimanjaro']],
  [1, 'Qual linha imaginária divide a Terra em hemisférios Norte e Sul?', ['Linha do Equador', 'Meridiano de Greenwich', 'Trópico de Capricórnio', 'Círculo Polar Ártico']],
  [2, 'Qual é a capital da Austrália?', ['Camberra', 'Sydney', 'Melbourne', 'Perth']],
  [2, 'Qual é a capital do Canadá?', ['Ottawa', 'Toronto', 'Vancouver', 'Montreal']],
  [2, 'Qual é o maior estado brasileiro em área?', ['Amazonas', 'Pará', 'Mato Grosso', 'Minas Gerais']],
  [2, 'Qual é o menor estado brasileiro em área?', ['Sergipe', 'Alagoas', 'Rio de Janeiro', 'Espírito Santo']],
  [2, 'Qual é a capital do Acre?', ['Rio Branco', 'Porto Velho', 'Boa Vista', 'Macapá']],
  [2, 'Qual é a capital do Tocantins?', ['Palmas', 'Araguaína', 'Goiânia', 'Porto Velho']],
  [2, 'Qual rio é conhecido como "Velho Chico"?', ['São Francisco', 'Amazonas', 'Paraná', 'Tietê']],
  [2, 'Qual é o ponto mais alto do Brasil?', ['Pico da Neblina', 'Pico da Bandeira', 'Monte Roraima', 'Pedra da Gávea']],
  [2, 'Qual é o maior deserto quente do mundo?', ['Saara', 'Atacama', 'Gobi', 'Kalahari']],
  [2, 'Qual rio tem o maior volume de água do mundo?', ['Amazonas', 'Nilo', 'Mississippi', 'Yangtzé']],
  [2, 'Qual destes países NÃO faz fronteira com o Brasil?', ['Chile', 'Argentina', 'Peru', 'Bolívia']],
  [1, 'Em qual continente fica o Quênia?', ['África', 'Ásia', 'Oceania', 'América do Sul']],
  [2, 'Qual bioma predomina no sertão nordestino?', ['Caatinga', 'Pampa', 'Pantanal', 'Mata Atlântica']],
  [2, 'O Pantanal fica principalmente em quais estados?', ['Mato Grosso e Mato Grosso do Sul', 'Goiás e Tocantins', 'Pará e Amazonas', 'Bahia e Minas Gerais']],
  [3, 'Qual é a capital da Turquia?', ['Ancara', 'Istambul', 'Esmirna', 'Antália']],
  [3, 'Qual é o fuso horário oficial de Brasília?', ['UTC−3', 'UTC−2', 'UTC−4', 'UTC−5']],
  [3, 'O arquipélago de Fernando de Noronha pertence a qual estado?', ['Pernambuco', 'Rio Grande do Norte', 'Bahia', 'Ceará']],
  [3, 'Qual é a capital do Amapá?', ['Macapá', 'Belém', 'Boa Vista', 'Oiapoque']],
  [3, 'Qual é a capital de Roraima?', ['Boa Vista', 'Rio Branco', 'Macapá', 'Palmas']]
]);

quiz('Ciências', [
  [1, 'Qual é o maior órgão do corpo humano?', ['Pele', 'Fígado', 'Intestino', 'Pulmão']],
  [1, 'Qual gás as plantas absorvem do ar na fotossíntese?', ['Gás carbônico', 'Oxigênio', 'Nitrogênio', 'Hélio']],
  [1, 'Qual órgão bombeia o sangue pelo corpo?', ['Coração', 'Pulmão', 'Fígado', 'Rim']],
  [1, 'A baleia é um:', ['Mamífero', 'Peixe', 'Anfíbio', 'Réptil']],
  [1, 'Qual é o planeta mais próximo do Sol?', ['Mercúrio', 'Vênus', 'Terra', 'Marte']],
  [1, 'Qual é o maior planeta do Sistema Solar?', ['Júpiter', 'Saturno', 'Netuno', 'Terra']],
  [1, 'Quantos planetas tem o Sistema Solar?', ['8', '9', '7', '10']],
  [1, 'Qual destes animais é um anfíbio?', ['Sapo', 'Jacaré', 'Tartaruga', 'Lagarto']],
  [1, 'Qual planeta é conhecido como "planeta vermelho"?', ['Marte', 'Júpiter', 'Vênus', 'Mercúrio']],
  [1, 'Como se chama a transformação da lagarta em borboleta?', ['Metamorfose', 'Mitose', 'Fotossíntese', 'Germinação']],
  [1, 'O que protege a Terra de boa parte dos raios ultravioleta do Sol?', ['Camada de ozônio', 'Camada pré-sal', 'Crosta terrestre', 'Manto']],
  [2, 'Quantos ossos tem o corpo humano adulto?', ['206', '180', '250', '312']],
  [2, 'Qual organela é responsável pela respiração celular?', ['Mitocôndria', 'Ribossomo', 'Complexo de Golgi', 'Lisossomo']],
  [2, 'Qual tipo sanguíneo é considerado doador universal?', ['O negativo', 'AB positivo', 'A positivo', 'B negativo']],
  [1, 'Qual doença é transmitida pelo mosquito Aedes aegypti?', ['Dengue', 'Malária', 'Tuberculose', 'Sarampo']],
  [2, 'Qual é a principal função dos glóbulos brancos?', ['Defender o organismo', 'Transportar oxigênio', 'Coagular o sangue', 'Produzir bile']],
  [2, 'Quantos cromossomos tem uma célula humana comum (não sexual)?', ['46', '23', '48', '44']],
  [2, 'Quem propôs a teoria da evolução por seleção natural?', ['Charles Darwin', 'Isaac Newton', 'Louis Pasteur', 'Gregor Mendel']],
  [2, 'Seres que produzem o próprio alimento são chamados de:', ['Autótrofos', 'Heterótrofos', 'Decompositores', 'Parasitas']],
  [2, 'Qual órgão produz a insulina?', ['Pâncreas', 'Fígado', 'Rim', 'Baço']],
  [2, 'Qual estrutura existe na célula vegetal, mas não na animal?', ['Parede celular', 'Núcleo', 'Mitocôndria', 'Membrana plasmática']],
  [2, 'Antibióticos servem para combater:', ['Bactérias', 'Vírus', 'Gripes e resfriados', 'Alergias']],
  [1, 'Qual vitamina o corpo produz com a ajuda da luz do sol?', ['Vitamina D', 'Vitamina C', 'Vitamina A', 'Vitamina B12']],
  [2, 'Quantas cavidades tem o coração humano?', ['4', '2', '3', '6']],
  [1, 'Qual é o pigmento verde das plantas?', ['Clorofila', 'Melanina', 'Hemoglobina', 'Caroteno']],
  [2, 'Qual é a estrela mais próxima da Terra?', ['Sol', 'Próxima Centauri', 'Sirius', 'Estrela Dalva']],
  [3, 'Qual tipo sanguíneo é considerado receptor universal?', ['AB positivo', 'O negativo', 'A negativo', 'B positivo']],
  [3, 'Em qual órgão ocorre a maior parte da absorção de nutrientes?', ['Intestino delgado', 'Estômago', 'Intestino grosso', 'Esôfago']],
  [3, 'Quem é considerado o pai da genética?', ['Gregor Mendel', 'Charles Darwin', 'Louis Pasteur', 'Robert Hooke']],
  [3, 'Os cogumelos pertencem a qual reino?', ['Fungi', 'Plantae', 'Monera', 'Protista']],
  [3, 'Em qual organela ocorre a fotossíntese?', ['Cloroplasto', 'Mitocôndria', 'Ribossomo', 'Núcleo']]
]);

quiz('Física e Química', [
  [1, 'Qual é a fórmula química da água?', ['H₂O', 'CO₂', 'O₂', 'NaCl']],
  [1, 'A que temperatura a água ferve ao nível do mar?', ['100 °C', '90 °C', '0 °C', '120 °C']],
  [1, 'A que temperatura a água pura congela ao nível do mar?', ['0 °C', '10 °C', '−10 °C', '4 °C']],
  [1, 'Em que estado físico está o gelo?', ['Sólido', 'Líquido', 'Gasoso', 'Plasma']],
  [1, 'Quem formulou a lei da gravitação universal?', ['Isaac Newton', 'Albert Einstein', 'Galileu Galilei', 'Nikola Tesla']],
  [1, 'Quem formulou a teoria da relatividade?', ['Albert Einstein', 'Isaac Newton', 'Stephen Hawking', 'Marie Curie']],
  [1, 'Metais costumam ser bons condutores de:', ['Eletricidade e calor', 'Apenas som', 'Frio, mas não calor', 'Apenas magnetismo']],
  [1, 'Um carro percorre 120 km em 2 horas. Qual a velocidade média?', ['60 km/h', '240 km/h', '120 km/h', '30 km/h']],
  [1, 'Como se chama a passagem do estado líquido para o gasoso?', ['Vaporização', 'Fusão', 'Solidificação', 'Condensação']],
  [2, 'Como se chama a passagem do estado sólido para o líquido?', ['Fusão', 'Sublimação', 'Condensação', 'Solidificação']],
  [2, 'O sal de cozinha é formado principalmente por:', ['Cloreto de sódio', 'Bicarbonato de sódio', 'Carbonato de cálcio', 'Sulfato de cobre']],
  [2, 'Qual é o símbolo químico do ouro?', ['Au', 'Ag', 'Ou', 'Go']],
  [2, 'Qual é o símbolo químico do ferro?', ['Fe', 'F', 'Fr', 'Ir']],
  [2, 'Qual é o símbolo químico do sódio?', ['Na', 'S', 'So', 'Sd']],
  [2, 'Qual gás é o mais abundante na atmosfera terrestre?', ['Nitrogênio', 'Oxigênio', 'Gás carbônico', 'Argônio']],
  [2, 'Qual é a unidade de força no Sistema Internacional?', ['Newton', 'Joule', 'Watt', 'Pascal']],
  [2, 'Qual é a unidade de energia no Sistema Internacional?', ['Joule', 'Newton', 'Volt', 'Ampère']],
  [2, 'Uma solução com pH menor que 7 é:', ['Ácida', 'Básica', 'Neutra', 'Salina']],
  [2, 'Qual é a fórmula do gás carbônico?', ['CO₂', 'CO', 'CH₄', 'H₂O₂']],
  [2, 'Qual partícula do átomo tem carga negativa?', ['Elétron', 'Próton', 'Nêutron', 'Pósitron']],
  [2, 'Qual metal é líquido à temperatura ambiente?', ['Mercúrio', 'Chumbo', 'Alumínio', 'Ferro']],
  [2, 'O som se propaga no vácuo?', ['Não, ele precisa de um meio', 'Sim, mais rápido que no ar', 'Sim, mas só de dia', 'Só se for música alta']],
  [3, 'A velocidade da luz no vácuo é de aproximadamente:', ['300 mil km/s', '300 km/s', '30 mil km/s', '3 milhões de km/s']],
  [3, 'Qual é o pH da água pura a 25 °C?', ['7', '0', '14', '1']],
  [3, 'Qual é a fórmula do metano?', ['CH₄', 'CO₂', 'NH₃', 'C₂H₆']],
  [3, 'Qual é a fórmula da glicose?', ['C₆H₁₂O₆', 'C₁₂H₂₂O₁₁', 'CH₄', 'C₂H₅OH']],
  [3, 'Qual é a aceleração da gravidade aproximada na superfície da Terra?', ['9,8 m/s²', '1,6 m/s²', '98 m/s²', '3,0 m/s²']],
  [3, 'Pela Lei de Ohm, com R = 10 Ω e i = 2 A, qual é a tensão?', ['20 V', '5 V', '12 V', '0,2 V']],
  [3, 'Um corpo de 5 kg tem aceleração de 2 m/s². Qual é a força resultante?', ['10 N', '2,5 N', '7 N', '25 N']],
  [3, 'Qual é o elemento químico mais abundante no Universo?', ['Hidrogênio', 'Oxigênio', 'Carbono', 'Hélio']]
]);

quiz('Inglês', [
  [1, 'Como se diz "cachorro" em inglês?', ['Dog', 'Cat', 'Bird', 'Horse']],
  [1, 'O que significa "apple"?', ['Maçã', 'Abacaxi', 'Banana', 'Laranja']],
  [1, 'O que significa "thank you"?', ['Obrigado', 'Por favor', 'Desculpe', 'Bom dia']],
  [1, 'Como se diz "vermelho" em inglês?', ['Red', 'Blue', 'Green', 'Yellow']],
  [1, 'O que significa "book"?', ['Livro', 'Caderno', 'Boca', 'Bota']],
  [1, '"Wednesday" é qual dia da semana?', ['Quarta-feira', 'Terça-feira', 'Quinta-feira', 'Segunda-feira']],
  [1, 'Como se diz "eu sou" em inglês?', ['I am', 'I is', 'I are', 'I be']],
  [1, 'Complete: "She ___ a doctor."', ['is', 'are', 'am', 'be']],
  [1, 'O que significa "kitchen"?', ['Cozinha', 'Quarto', 'Banheiro', 'Sala']],
  [1, 'A pergunta "How old are you?" quer saber:', ['A idade', 'O nome', 'O endereço', 'A altura']],
  [1, 'O que significa "exit"?', ['Saída', 'Êxito', 'Entrada', 'Exame']],
  [2, 'Qual é o passado simples de "go"?', ['Went', 'Goed', 'Gone', 'Goes']],
  [2, 'Qual é o plural de "child"?', ['Children', 'Childs', 'Childrens', 'Childes']],
  [2, 'Qual é o plural de "mouse" (o animal)?', ['Mice', 'Mouses', 'Mices', 'Meese']],
  [2, 'O que significa "pretend"?', ['Fingir', 'Pretender', 'Prender', 'Prestar']],
  [1, 'O que significa "push" escrito numa porta?', ['Empurre', 'Puxe', 'Pule', 'Pare']],
  [2, 'O que significa "library"?', ['Biblioteca', 'Livraria', 'Liberdade', 'Laboratório']],
  [2, 'O que significa "parents"?', ['Pais (pai e mãe)', 'Parentes', 'Padrinhos', 'Vizinhos']],
  [2, 'Qual é o passado simples de "buy"?', ['Bought', 'Buyed', 'Brought', 'Bied']],
  [2, 'Qual é o comparativo de "good"?', ['Better', 'Gooder', 'Best', 'More good']],
  [2, 'Complete: "They ___ playing soccer now."', ['are', 'is', 'am', 'was']],
  [2, 'O que significa "lunch"?', ['Almoço', 'Lanche', 'Jantar', 'Café da manhã']],
  [2, 'Qual é o oposto de "cheap"?', ['Expensive', 'Cheaper', 'Poor', 'Small']],
  [3, 'O que significa "actually"?', ['Na verdade', 'Atualmente', 'Ativamente', 'Exatamente']],
  [3, 'Complete: "If I ___ rich, I would travel the world."', ['were', 'am', 'will be', 'have been']],
  [3, 'Complete: "I have lived here ___ 2010."', ['since', 'for', 'ago', 'during']],
  [3, 'Complete: "I have lived here ___ ten years."', ['for', 'since', 'ago', 'until']],
  [3, 'Qual é o superlativo de "bad"?', ['Worst', 'Baddest', 'Worse', 'Most bad']],
  [3, 'O que significa "exquisite"?', ['Requintado', 'Esquisito', 'Estranho', 'Exigente']]
]);

quiz('Artes e Literatura', [
  [1, 'Quem pintou a Mona Lisa?', ['Leonardo da Vinci', 'Michelangelo', 'Vincent van Gogh', 'Pablo Picasso']],
  [1, 'Quem criou o Sítio do Picapau Amarelo?', ['Monteiro Lobato', 'Ziraldo', 'Mauricio de Sousa', 'Ruth Rocha']],
  [1, 'Quem criou a Turma da Mônica?', ['Mauricio de Sousa', 'Ziraldo', 'Monteiro Lobato', 'Henfil']],
  [1, 'Quem escreveu "O Menino Maluquinho"?', ['Ziraldo', 'Monteiro Lobato', 'Mauricio de Sousa', 'Ana Maria Machado']],
  [1, 'Quem escreveu "Romeu e Julieta"?', ['William Shakespeare', 'Charles Dickens', 'Miguel de Cervantes', 'Victor Hugo']],
  [1, 'Quais são as cores primárias tradicionais da pintura escolar?', ['Vermelho, azul e amarelo', 'Verde, laranja e roxo', 'Preto, branco e cinza', 'Rosa, verde e marrom']],
  [1, 'Que cor resulta da mistura de azul e amarelo?', ['Verde', 'Roxo', 'Laranja', 'Marrom']],
  [1, 'Quantas cordas tem um violão comum?', ['6', '4', '5', '8']],
  [1, 'Qual destes instrumentos tem teclas brancas e pretas?', ['Piano', 'Violão', 'Saxofone', 'Bateria']],
  [1, 'Quem escreveu "Dom Casmurro"?', ['Machado de Assis', 'José de Alencar', 'Jorge Amado', 'Carlos Drummond de Andrade']],
  [2, 'Quem pintou "A Noite Estrelada"?', ['Vincent van Gogh', 'Claude Monet', 'Salvador Dalí', 'Rembrandt']],
  [2, 'Quem pintou o "Abaporu"?', ['Tarsila do Amaral', 'Anita Malfatti', 'Candido Portinari', 'Di Cavalcanti']],
  [2, 'Quem pintou o teto da Capela Sistina?', ['Michelangelo', 'Leonardo da Vinci', 'Rafael', 'Donatello']],
  [2, 'Em que ano aconteceu a Semana de Arte Moderna?', ['1922', '1930', '1889', '1945']],
  [2, 'Quem escreveu "Dom Quixote"?', ['Miguel de Cervantes', 'William Shakespeare', 'Dante Alighieri', 'Luís de Camões']],
  [2, 'Quem escreveu "Os Lusíadas"?', ['Luís de Camões', 'Fernando Pessoa', 'Eça de Queirós', 'José Saramago']],
  [2, 'Quem escreveu "Iracema"?', ['José de Alencar', 'Machado de Assis', 'Gonçalves Dias', 'Castro Alves']],
  [2, 'Quem escreveu o poema "No Meio do Caminho" (aquele da pedra)?', ['Carlos Drummond de Andrade', 'Manuel Bandeira', 'Vinicius de Moraes', 'Cecília Meireles']],
  [2, 'Quem escreveu "Capitães da Areia"?', ['Jorge Amado', 'Erico Verissimo', 'José de Alencar', 'Graciliano Ramos']],
  [1, 'Quem escreveu "O Pequeno Príncipe"?', ['Antoine de Saint-Exupéry', 'Júlio Verne', 'Victor Hugo', 'Hans Christian Andersen']],
  [2, '"Garota de Ipanema" foi composta por Tom Jobim e:', ['Vinicius de Moraes', 'Chico Buarque', 'Cazuza', 'Roberto Carlos']],
  [2, 'Pablo Picasso é um dos criadores de qual movimento?', ['Cubismo', 'Impressionismo', 'Renascimento', 'Barroco']],
  [2, 'Salvador Dalí é o grande nome de qual movimento?', ['Surrealismo', 'Impressionismo', 'Barroco', 'Cubismo']],
  [2, 'Quem compôs "As Quatro Estações"?', ['Antonio Vivaldi', 'Ludwig van Beethoven', 'Wolfgang Amadeus Mozart', 'Johann Sebastian Bach']],
  [3, 'Quem escreveu "Grande Sertão: Veredas"?', ['Guimarães Rosa', 'Graciliano Ramos', 'Jorge Amado', 'Rachel de Queiroz']],
  [3, 'Quem escreveu "Vidas Secas"?', ['Graciliano Ramos', 'Guimarães Rosa', 'Euclides da Cunha', 'José Lins do Rego']],
  [3, 'Quem escreveu "Os Sertões"?', ['Euclides da Cunha', 'Graciliano Ramos', 'Aluísio Azevedo', 'Machado de Assis']],
  [3, 'Quem escreveu "A Hora da Estrela"?', ['Clarice Lispector', 'Cecília Meireles', 'Rachel de Queiroz', 'Lygia Fagundes Telles']],
  [3, 'Quem escreveu "Macunaíma"?', ['Mário de Andrade', 'Oswald de Andrade', 'Manuel Bandeira', 'Monteiro Lobato']],
  [3, 'Aleijadinho foi um grande artista de qual estilo?', ['Barroco', 'Modernismo', 'Romantismo', 'Cubismo']],
  [3, 'Quem compôs as "Bachianas Brasileiras"?', ['Heitor Villa-Lobos', 'Carlos Gomes', 'Tom Jobim', 'Chiquinha Gonzaga']],
  [3, 'Machado de Assis foi o primeiro presidente de qual instituição?', ['Academia Brasileira de Letras', 'Universidade de São Paulo', 'Biblioteca Nacional', 'Museu Imperial']]
]);

quiz('Cultura Geral', [
  [1, 'Quantos jogadores de cada time ficam em campo no futebol?', ['11', '10', '12', '9']],
  [1, 'De quantos em quantos anos acontece a Copa do Mundo de futebol?', ['4', '2', '3', '5']],
  [1, 'Quanto dura o tempo regulamentar de uma partida de futebol?', ['90 minutos', '80 minutos', '100 minutos', '60 minutos']],
  [1, 'Quantos anéis tem o símbolo olímpico?', ['5', '4', '6', '7']],
  [1, 'Quantos dias tem um ano bissexto?', ['366', '365', '364', '360']],
  [1, 'Em que cidade fica o Coliseu?', ['Roma', 'Atenas', 'Paris', 'Cairo']],
  [1, 'Em que cidade fica a Torre Eiffel?', ['Paris', 'Londres', 'Roma', 'Berlim']],
  [1, 'Qual é a moeda dos Estados Unidos?', ['Dólar', 'Euro', 'Libra', 'Peso']],
  [1, 'Qual é o maior animal do mundo?', ['Baleia-azul', 'Elefante-africano', 'Tubarão-baleia', 'Girafa']],
  [1, 'O que mede um termômetro?', ['Temperatura', 'Pressão', 'Umidade', 'Velocidade do vento']],
  [1, 'Quantos signos tem o zodíaco tradicional?', ['12', '10', '13', '7']],
  [1, 'Como se chama o símbolo @?', ['Arroba', 'Cerquilha', 'E comercial', 'Asterisco']],
  [2, 'Quantas cartas tem um baralho comum, sem os coringas?', ['52', '54', '48', '50']],
  [2, 'Quantas casas tem um tabuleiro de xadrez?', ['64', '81', '100', '48']],
  [2, 'Qual peça do xadrez se move apenas na diagonal?', ['Bispo', 'Torre', 'Cavalo', 'Rei']],
  [1, 'Em que cidade fica a Estátua da Liberdade?', ['Nova York', 'Washington', 'Chicago', 'Los Angeles']],
  [2, 'Qual é a moeda do Japão?', ['Iene', 'Yuan', 'Won', 'Rúpia']],
  [2, 'Quantos jogadores de cada time ficam em quadra no vôlei?', ['6', '5', '7', '11']],
  [2, 'Quantos jogadores de cada time ficam em quadra no basquete?', ['5', '6', '7', '4']],
  [2, 'Quantos jogadores de cada time ficam em quadra no futsal?', ['5', '6', '7', '4']],
  [2, 'O que significa a sigla ONU?', ['Organização das Nações Unidas', 'Ordem das Nações Unificadas', 'Organização Nacional Unida', 'Ordem Nacional da União']],
  [2, 'Bodas de ouro comemoram quantos anos de casamento?', ['50', '25', '40', '60']],
  [1, 'Qual é o animal terrestre mais rápido?', ['Guepardo', 'Leão', 'Cavalo', 'Avestruz']],
  [2, 'Em que país surgiram os Jogos Olímpicos da Antiguidade?', ['Grécia', 'Itália', 'Egito', 'Turquia']],
  [2, 'Qual destes NÃO é um dos sete pecados capitais?', ['Coragem', 'Gula', 'Preguiça', 'Inveja']],
  [2, 'Em que país fica Machu Picchu?', ['Peru', 'Bolívia', 'México', 'Chile']],
  [2, 'Em que país fica o Taj Mahal?', ['Índia', 'Paquistão', 'Egito', 'Irã']],
  [2, 'O que significa "www" nos endereços da internet?', ['World Wide Web', 'World Wide Wi-fi', 'Web World Wide', 'Wide World Web']],
  [3, 'Qual destas NÃO está entre as Sete Maravilhas do Mundo Moderno eleitas em 2007?', ['Torre Eiffel', 'Cristo Redentor', 'Machu Picchu', 'Coliseu']],
  [3, 'Que país deu a Estátua da Liberdade de presente aos EUA?', ['França', 'Inglaterra', 'Espanha', 'Itália']],
  [3, 'Qual é a sigla da agência de saúde da ONU?', ['OMS', 'OTAN', 'FMI', 'OEA']],
  [3, 'Quantos quilômetros, aproximadamente, tem uma maratona?', ['42 km', '21 km', '10 km', '100 km']]
]);

quiz('Brasil', [
  [1, 'Quais são as cores da bandeira do Brasil?', ['Verde, amarelo, azul e branco', 'Verde, amarelo e vermelho', 'Azul, branco e vermelho', 'Verde, branco e preto']],
  [1, 'Qual é o lema escrito na bandeira do Brasil?', ['Ordem e Progresso', 'Paz e Amor', 'Liberdade e União', 'Ordem e Justiça']],
  [1, 'Em que cidade fica o Cristo Redentor?', ['Rio de Janeiro', 'Salvador', 'São Paulo', 'Belo Horizonte']],
  [1, 'Qual árvore deu nome ao Brasil?', ['Pau-brasil', 'Ipê-amarelo', 'Jequitibá', 'Araucária']],
  [1, 'Qual prato leva feijão-preto e carnes de porco?', ['Feijoada', 'Moqueca', 'Acarajé', 'Tacacá']],
  [1, 'O acarajé é típico de qual estado?', ['Bahia', 'Pará', 'Rio Grande do Sul', 'Paraná']],
  [1, 'O chimarrão é típico de qual região?', ['Sul', 'Nordeste', 'Norte', 'Centro-Oeste']],
  [1, 'O pão de queijo é símbolo da culinária de qual estado?', ['Minas Gerais', 'Bahia', 'Amazonas', 'Santa Catarina']],
  [1, 'Em que dia se comemora a Independência do Brasil?', ['7 de setembro', '15 de novembro', '21 de abril', '1º de maio']],
  [1, 'Em que dia se comemora a Proclamação da República?', ['15 de novembro', '7 de setembro', '21 de abril', '12 de outubro']],
  [1, 'Qual é o instrumento símbolo da capoeira?', ['Berimbau', 'Cavaquinho', 'Sanfona', 'Piano']],
  [1, 'Quantas pernas tem o Saci-Pererê?', ['Uma', 'Duas', 'Três', 'Nenhuma']],
  [1, 'Qual personagem do folclore tem os pés virados para trás?', ['Curupira', 'Saci-Pererê', 'Iara', 'Boitatá']],
  [1, 'Qual cidade foi capital do Brasil antes de Brasília?', ['Rio de Janeiro', 'Salvador', 'São Paulo', 'Belo Horizonte']],
  [2, 'Quantas estrelas tem a bandeira do Brasil?', ['27', '26', '22', '50']],
  [2, 'Em que ano o Brasil ganhou sua primeira Copa do Mundo?', ['1958', '1962', '1970', '1950']],
  [2, 'A Copa do Mundo de 1950 foi disputada em qual país?', ['Brasil', 'Uruguai', 'Itália', 'Argentina']],
  [2, 'O tacacá é um prato típico de qual região?', ['Norte', 'Sul', 'Sudeste', 'Centro-Oeste']],
  [2, 'O Festival de Parintins acontece em qual estado?', ['Amazonas', 'Pará', 'Maranhão', 'Bahia']],
  [2, 'O frevo é típico de qual estado?', ['Pernambuco', 'Rio Grande do Sul', 'São Paulo', 'Goiás']],
  [2, 'Quem é homenageado no feriado de 21 de abril?', ['Tiradentes', 'Zumbi dos Palmares', 'Santos Dumont', 'Dom Pedro I']],
  [2, 'Em que data é o Dia da Consciência Negra?', ['20 de novembro', '13 de maio', '7 de setembro', '22 de abril']],
  [2, 'No Hino Nacional, o "Ipiranga" é:', ['Um riacho', 'Uma montanha', 'Um rei', 'Um navio']],
  [2, 'As Cataratas do Iguaçu ficam em qual estado brasileiro?', ['Paraná', 'Santa Catarina', 'Mato Grosso do Sul', 'São Paulo']],
  [2, 'A Iara, do folclore brasileiro, é:', ['Uma sereia dos rios', 'Uma cobra de fogo', 'Um menino de uma perna só', 'Uma mula sem cabeça']],
  [2, 'O Boitatá, do folclore brasileiro, é:', ['Uma cobra de fogo', 'Uma sereia', 'Um lobisomem', 'Um boto cor-de-rosa']],
  [2, 'Quais santos são homenageados nas festas juninas?', ['Santo Antônio, São João e São Pedro', 'São Jorge, São Bento e São Paulo', 'São Francisco, São José e São Lucas', 'São Cosme, São Damião e São Tomé']],
  [1, 'Quem é chamado de "Pai da Aviação" no Brasil?', ['Santos Dumont', 'Bartolomeu de Gusmão', 'Irmãos Wright', 'Rui Barbosa']],
  [2, 'Quantos estados formam a região Sudeste?', ['4', '3', '5', '6']],
  [2, 'Qual cidade é conhecida como "terra da garoa"?', ['São Paulo', 'Curitiba', 'Porto Alegre', 'Belo Horizonte']],
  [3, 'Quem compôs a música do Hino Nacional Brasileiro?', ['Francisco Manuel da Silva', 'Heitor Villa-Lobos', 'Carlos Gomes', 'Tom Jobim']],
  [3, 'Como se chamam os dois bois do Festival de Parintins?', ['Garantido e Caprichoso', 'Bumba e Meu-Boi', 'Mimoso e Bandido', 'Estrela e Malhado']],
  [3, 'Em que cidade surgiu o trio elétrico?', ['Salvador', 'Rio de Janeiro', 'Recife', 'Olinda']],
  [3, 'Qual arquiteto projetou os principais prédios de Brasília?', ['Oscar Niemeyer', 'Lina Bo Bardi', 'Paulo Mendes da Rocha', 'Ruy Ohtake']],
  [3, 'Em que ano o Real começou a circular?', ['1994', '1986', '1990', '2000']],
  [3, 'Qual moeda o Real substituiu em 1994?', ['Cruzeiro real', 'Cruzado novo', 'Réis', 'Peso']],
  [3, 'Quantos estados formam a região Nordeste?', ['9', '7', '8', '10']],
  [3, 'Qual avião Santos Dumont pilotou em Paris em 1906?', ['14-Bis', 'Demoiselle', 'Flyer', 'Concorde']]
]);

// =====================================================================
// ENTREVISTAS — s de -2 (desastre) a +2 (ótima)
// =====================================================================
const iv = (q, ...a) => B.INTERVIEW.push({ q, a: a.map(([t, s]) => ({ t, s })) });

iv('Fale um pouco sobre você.',
  ['Tenho dedicação, aprendo rápido e gosto de resolver problemas.', 2],
  ['Sou uma pessoa normal. Gosto de comer e dormir.', 0],
  ['Meu signo é escorpião e isso já diz tudo. Cuidado comigo.', -2]);
iv('Qual é o seu maior defeito?',
  ['Sou perfeccionista demais.', 0],
  ['Às vezes assumo tarefas demais, mas aprendi a priorizar.', 2],
  ['Roubo canetas. Inclusive essa aqui já é minha.', -2]);
iv('Por que você quer trabalhar aqui?',
  ['Admiro o trabalho da empresa e vejo como posso contribuir.', 2],
  ['Porque vi a vaga na internet.', 0],
  ['Sinceramente? Minha mãe mandou eu sair de casa.', -2]);
iv('Onde você se vê daqui a cinco anos?',
  ['Crescendo aqui dentro, com mais responsabilidades.', 2],
  ['Sei lá, cinco anos mais velho.', 0],
  ['Sentado na sua cadeira. Literalmente. Ela parece confortável.', -2]);
iv('Qual é a sua maior qualidade?',
  ['Tenho organização e cumpro prazos sem drama.', 2],
  ['Eu me esforço muito.', 0],
  ['Consigo dormir de olho aberto em reunião. Ninguém percebe.', -2]);
iv('Por que você saiu do último emprego?',
  ['Buscava novos desafios e mais oportunidade de crescer.', 2],
  ['O contrato acabou.', 0],
  ['Coloquei fogo na copa tentando fazer pipoca. Duas vezes.', -2]);
iv('Qual é a sua pretensão salarial?',
  ['Pesquisei o mercado e acho justo algo na média da função.', 2],
  ['O que vocês pagarem tá bom.', 0],
  ['Um milhão por mês e um jatinho. O jatinho é negociável.', -2]);
iv('Como você lida com pressão?',
  ['Respiro, organizo as prioridades e resolvo uma coisa de cada vez.', 2],
  ['Trabalho bem sob pressão.', 0],
  ['Choro no banheiro e volto como se nada tivesse acontecido.', -2]);
iv('Conte uma situação difícil que você resolveu.',
  ['Um cliente estava furioso; ouvi, propus uma solução e ele virou fiel.', 2],
  ['Ah, várias. Não lembro agora.', 0],
  ['Uma vez abri um pote de azeitona que ninguém conseguia. Lenda.', -2]);
iv('Você trabalha bem em equipe?',
  ['Sim. Gosto de dividir tarefas e ajudar quem precisa.', 2],
  ['Trabalho, sim.', 0],
  ['Trabalho ótimo em equipe, desde que a equipe seja só eu.', -2]);
iv('Você tem alguma pergunta para nós?',
  ['Como é um dia típico na equipe e como vocês medem o sucesso?', 2],
  ['Não, tá tudo certo.', 0],
  ['Posso tirar um cochilo depois do almoço? Tipo, todo dia?', -2]);
iv('O que você sabe sobre a nossa empresa?',
  ['Pesquisei os produtos e os valores de vocês, e me identifiquei.', 2],
  ['Que vocês estão contratando.', 0],
  ['Nada. Achei que aqui era a pastelaria.', -2]);
iv('Como você lida com críticas?',
  ['Escuto, agradeço e uso para melhorar.', 2],
  ['Aceito numa boa.', 0],
  ['Anoto o nome da pessoa num caderninho. Por motivos.', -2]);
iv('Você é pontual?',
  ['Sim, gosto de chegar alguns minutos antes.', 2],
  ['Na maioria das vezes, sim.', 0],
  ['Muito! Hoje foram só 40 minutos de atraso. Culpa do trânsito... do meu sono.', -2]);
iv('Se você fosse um animal, qual seria?',
  ['Uma formiga: persistente e boa em trabalho em equipe.', 2],
  ['Um cachorro, porque sim.', 0],
  ['Um bicho-preguiça. Dorme 15 horas por dia e ninguém reclama.', -2]);
iv('Como você organiza o seu dia?',
  ['Uso uma lista de prioridades e uma agenda.', 2],
  ['Vou fazendo conforme as coisas aparecem.', 0],
  ['Escrevo tudo na mão e depois lavo a mão.', -2]);
iv('Você sabe usar planilhas?',
  ['Sim: fórmulas, filtros e gráficos básicos.', 2],
  ['Sei o básico.', 0],
  ['Planilha é aquela coisa que trava o computador, né?', -2]);
iv('Por que devemos contratar você?',
  ['Tenho as habilidades da vaga e muita vontade de entregar resultado.', 2],
  ['Porque eu preciso muito do emprego.', 0],
  ['Porque se não contratarem, eu volto amanhã. E depois. E depois.', -2]);
iv('Como seria o seu chefe ideal?',
  ['Alguém que dê direção clara e feedback honesto.', 2],
  ['Um chefe legal.', 0],
  ['Um que nunca apareça e me pague em dobro.', -2]);
iv('Como foi seu último trabalho em grupo?',
  ['Dividimos as tarefas e entregamos antes do prazo.', 2],
  ['Foi ok, cada um fez a sua parte.', 0],
  ['Não fiz nada, mas coloquei meu nome no slide em fonte 72.', -2]);
iv('Você tem disponibilidade para viajar?',
  ['Sim, com planejamento, sem problemas.', 2],
  ['Depende do lugar.', 0],
  ['Só se for pra praia, com tudo pago e meu cachorro junto.', -2]);
iv('Você aceita fazer hora extra?',
  ['Quando for necessário, sim.', 2],
  ['Se pagarem, tudo bem.', 1],
  ['Meu horário acaba às 17h59. Às 18h eu viro abóbora.', -2]);
iv('Como você reage quando comete um erro?',
  ['Assumo, corrijo e aprendo para não repetir.', 2],
  ['Erro acontece, né?', 0],
  ['Culpo o estagiário. Sempre funciona.', -2]);
iv('Qual foi o seu maior fracasso?',
  ['Um projeto meu atrasou; aprendi a planejar melhor.', 2],
  ['Não tenho fracassos.', -1],
  ['Esta entrevista, provavelmente.', -2]);
iv('O que você faz no tempo livre?',
  ['Leio, faço cursos e pratico esportes.', 2],
  ['Assisto séries no Bobflix.', 0],
  ['Fico stalkeando o Bobogram do meu ex até as 4 da manhã.', -2]);
iv('Você se considera um líder?',
  ['Sim, gosto de motivar e ouvir a equipe.', 2],
  ['Às vezes.', 0],
  ['Sim. Já liderei um motim na quinta série. Ganhamos recreio extra.', -2]);
iv('Como você lida com um colega difícil?',
  ['Converso com respeito e busco um meio-termo.', 2],
  ['Ignoro e sigo a vida.', 0],
  ['Escondo o grampeador dele até ele pedir desculpas.', -2]);
iv('Descreva-se em uma palavra.',
  ['Dedicação.', 2],
  ['Legal.', 0],
  ['Fome. Tem biscoito aí?', -2]);
iv('Qual é o seu nível de inglês?',
  ['Intermediário, e estou fazendo curso para melhorar.', 2],
  ['O básico do básico.', 0],
  ['"The book is on the table." Fluente, né?', -2]);
iv('Como você lida com prazos apertados?',
  ['Priorizo o essencial e aviso dos riscos cedo.', 2],
  ['Faço tudo na última hora, mas entrego.', 0],
  ['Prazo é uma construção social.', -2]);
iv('O que te motiva?',
  ['Aprender e ver o resultado do meu trabalho.', 2],
  ['O salário.', 0],
  ['O café de graça e o ar-condicionado.', -2]);
iv('Você tem experiência na área?',
  ['Sim, e trouxe exemplos do que já fiz.', 2],
  ['Pouca, mas aprendo rápido.', 1],
  ['Assisti a muitos vídeos sobre isso. Na velocidade 2x.', -2]);
iv('O que você faria se discordasse do seu chefe?',
  ['Apresentaria meus argumentos com respeito e com dados.', 2],
  ['Faria do jeito dele e pronto.', 0],
  ['Criaria um grupo no zap só para falar mal dele.', -2]);
iv('Quanto tempo você pretende ficar na empresa?',
  ['Muitos anos, se houver espaço para crescer.', 2],
  ['Enquanto der certo.', 0],
  ['Até cair o primeiro salário.', -2]);
iv('O que você faria se ganhasse na loteria?',
  ['Investiria com calma e continuaria trabalhando no que gosto.', 2],
  ['Viajaria um pouco, mas voltaria.', 0],
  ['Mandaria um áudio de 10 minutos pra vocês pedindo demissão.', -2]);
iv('Por que há um buraco de dois anos no seu currículo?',
  ['Fiz cursos e projetos pessoais nesse período.', 2],
  ['Estava procurando emprego.', 0],
  ['Estava zerando um videogame. Era muito difícil.', -2]);
iv('Como você descreveria seu antigo chefe?',
  ['Exigente, e aprendi muito com ele.', 2],
  ['Era normal.', 0],
  ['Um vilão de novela das nove, só que sem o carisma.', -2]);
iv('Venda esta caneta para mim.',
  ['Do que você precisa numa caneta? Pois esta resolve exatamente isso.', 2],
  ['É uma caneta muito boa, escreve bem.', 0],
  ['Compre agora ou ela explode em 10 segundos.', -2]);
iv('Como você lida com mudanças?',
  ['Me adapto rápido e procuro entender o motivo da mudança.', 2],
  ['Mudança é sempre bom.', 0],
  ['Mal. Ainda não superei a troca do papel de parede do computador.', -2]);
iv('Você sabe trabalhar com metas?',
  ['Sim. Gosto de acompanhar os números e ajustar o plano.', 2],
  ['Sei, sim.', 0],
  ['Minha meta é bater o ponto. Às vezes eu bato.', -2]);

// =====================================================================
// PROVA TEÓRICA DE DIREÇÃO — a[0] é a correta
// =====================================================================
const dr = (q, a) => B.DRIVING.push({ q, a });

dr('O que significa a luz amarela do semáforo?', ['Atenção: pare, se puder fazer isso com segurança', 'Acelere para passar', 'Pode seguir à vontade', 'Hora de buzinar']);
dr('Sem placa, qual é a velocidade máxima numa via local urbana?', ['30 km/h', '60 km/h', '80 km/h', '110 km/h']);
dr('Sem placa, qual é a velocidade máxima numa via arterial urbana?', ['60 km/h', '40 km/h', '30 km/h', '90 km/h']);
dr('Qual é a idade mínima para tirar a habilitação no Brasil?', ['18 anos', '16 anos', '17 anos', '21 anos']);
dr('O que significa a placa "PARE" (octogonal vermelha)?', ['Parada obrigatória', 'Diminua a velocidade', 'Proibido estacionar', 'Pare só se vier alguém']);
dr('O cinto de segurança é obrigatório para:', ['Todos os ocupantes do veículo', 'Só o motorista', 'Só quem vai na frente', 'Só em viagem longa']);
dr('Onde devem ser transportadas crianças com menos de 10 anos?', ['No banco de trás, com o dispositivo de retenção adequado', 'No colo do passageiro da frente', 'No porta-malas, pra não atrapalhar', 'Em pé entre os bancos']);
dr('Beber e depois dirigir:', ['É proibido: qualquer quantidade de álcool é infração', 'Pode, se for só uma cerveja', 'Pode, se dirigir devagar', 'Pode, se mascar chiclete antes']);
dr('Uma faixa amarela contínua no centro da pista indica:', ['Proibido ultrapassar', 'Ultrapassagem liberada', 'Estacionamento permitido', 'Ciclovia']);
dr('Uma faixa amarela tracejada no centro da pista indica:', ['Ultrapassagem permitida, se for seguro', 'Proibido ultrapassar', 'Área de estacionamento', 'Pista exclusiva de ônibus']);
dr('Ao ouvir a sirene de uma ambulância atrás de você, deve-se:', ['Abrir passagem com segurança', 'Acelerar e correr na frente dela', 'Frear bruscamente no meio da pista', 'Seguir colado atrás dela pra aproveitar']);
dr('Numa rotatória, a preferência é de quem:', ['Já está circulando nela', 'Está entrando nela', 'Buzinar primeiro', 'Tiver o carro maior']);
dr('Num cruzamento sem sinalização, a preferência é de quem vem:', ['Pela direita', 'Pela esquerda', 'Mais rápido', 'Com o carro mais bonito']);
dr('Dirigir segurando ou manuseando o celular é:', ['Infração gravíssima', 'Permitido no sinal vermelho', 'Permitido se for só áudio', 'Infração leve']);
dr('Placas amarelas em formato de losango são placas de:', ['Advertência', 'Regulamentação', 'Indicação turística', 'Propaganda']);
dr('Placas circulares com borda vermelha geralmente são de:', ['Regulamentação', 'Advertência', 'Serviços auxiliares', 'Turismo']);
dr('Placas de fundo marrom indicam:', ['Atrativos turísticos', 'Perigo à frente', 'Proibição', 'Área escolar']);
dr('À noite, ao cruzar com outro veículo, você deve usar:', ['Farol baixo', 'Farol alto', 'Pisca-alerta', 'Nenhum farol, pra economizar']);
dr('Para que serve o pisca-alerta?', ['Indicar veículo imobilizado ou situação de emergência', 'Estacionar em fila dupla à vontade', 'Comemorar gol', 'Avisar que vai seguir em frente']);
dr('Antes de mudar de faixa, você deve:', ['Ligar a seta e olhar os retrovisores', 'Buzinar três vezes', 'Mudar rápido pra ninguém notar', 'Abrir o vidro e acenar']);
dr('Em regra, a ultrapassagem deve ser feita pela:', ['Esquerda', 'Direita', 'Calçada', 'Acostamento']);
dr('Na faixa de pedestres sem semáforo, quem tem preferência?', ['O pedestre', 'O carro', 'Quem buzinar primeiro', 'O ônibus']);
dr('Estacionar em vaga de idoso sem a credencial é:', ['Infração gravíssima', 'Permitido por 5 minutos', 'Permitido com o pisca-alerta ligado', 'Permitido se ninguém vir']);
dr('Ao ver a placa de "Área escolar", você deve:', ['Reduzir a velocidade e redobrar a atenção', 'Acelerar antes da saída dos alunos', 'Buzinar para avisar as crianças', 'Fechar os olhos e confiar']);
dr('O que fazer se o carro aquaplanar?', ['Segurar firme o volante e tirar o pé do acelerador, sem frear bruscamente', 'Frear com toda a força', 'Girar o volante com força', 'Acelerar para sair voando']);
dr('Qual documento o motorista deve portar ao dirigir?', ['A CNH (física ou digital)', 'A certidão de nascimento', 'O título de eleitor', 'A carteirinha da academia']);
dr('O que o motociclista deve usar obrigatoriamente?', ['Capacete com viseira ou óculos de proteção', 'Boné virado pra trás', 'Capacete só na estrada', 'Nada, se for pertinho']);
dr('Qual é a validade da Permissão para Dirigir (a primeira habilitação)?', ['1 ano', '5 anos', '6 meses', '10 anos']);
dr('O que significa a placa "Dê a preferência" (triângulo invertido)?', ['Ceder a passagem aos veículos da via preferencial', 'Proibido virar', 'Fim da pista', 'A preferência é sua']);
dr('O que é direção defensiva?', ['Dirigir de modo a evitar acidentes, apesar dos erros dos outros', 'Dirigir um carro blindado', 'Revidar todas as fechadas', 'Dirigir só de marcha a ré']);
dr('Qual é a distância correta em relação ao veículo da frente?', ['Uma distância segura, que permita frear a tempo', 'Colado nele, pra economizar vento', 'Um palmo, no máximo', 'Encostando o para-choque, pra ele saber que você está ali']);
dr('Qual cor de faixa separa fluxos de sentidos opostos?', ['Amarela', 'Branca', 'Vermelha', 'Azul']);
dr('Ultrapassar em curva ou subida sem visibilidade é:', ['Proibido', 'Permitido se for rápido', 'Obrigatório', 'Permitido buzinando']);
dr('As ordens do agente de trânsito prevalecem sobre:', ['A sinalização e as demais normas de circulação', 'Nada, o GPS manda mais', 'Só as placas de turismo', 'Só os pedestres']);
dr('Quando a buzina pode ser usada?', ['Em toque breve, para advertir e evitar acidentes', 'Para cumprimentar os amigos às 3h da manhã', 'Para apressar o carro da frente no sinal', 'Sempre que der vontade']);
dr('Quando se deve calibrar os pneus?', ['Periodicamente, com os pneus frios', 'Só quando furar', 'Uma vez na vida', 'Logo após uma viagem longa, com eles bem quentes']);

// =====================================================================
// JORNAL DO ANO — manchetes (p = peso). Algumas mexem no mundo.
// Flags lidas pelo motor: w_crise, w_boom, w_pandemia, w_copa (= G.year)
// =====================================================================
const news = (t, p = 1, extra) => B.NEWS.push(Object.assign({ t, p }, extra || {}));

// ---- economia em crise (não coincide com boom) ----
const semBoom = G => G.flags.w_boom !== G.year;
const crise = (hap = 0) => G => { G.flags.w_crise = G.year; if (hap) B.stat('hap', hap); };
news('Crise econômica derruba a Bobolsa; analistas choram em posição fetal.', 0.3 / 2, { cond: semBoom, fx: crise() });
news('Economia encolhe; ministro pede calma e um café pequeno.', 0.3 / 2, { cond: semBoom, fx: crise() });
news('Preço do pão de queijo dispara e mineiros decretam luto. Economia entra em recessão!', 0.3 / 2, { cond: semBoom, fx: crise() });
news('Recessão chega às festas: coxinha volta a ser dividida em quatro.', 0.3 / 2, { cond: semBoom, fx: crise() });
news('Desemprego em alta: até o estagiário do estagiário foi demitido.', 0.3 / 2, { cond: semBoom, fx: crise(-3) });
news('Fila do emprego dá a volta no quarteirão e encontra a própria fila.', 0.3 / 2, { cond: semBoom, fx: crise(-3) });
news('Inflação faz brasileiros parcelarem até o cafezinho em 12 vezes.', 0.3 / 2, { cond: semBoom, fx: crise() });
news('Preço muda tanto que supermercado troca a etiqueta por uma lousa.', 0.3 / 2, { cond: semBoom, fx: crise() });
news('Recessão! Bancos agora cobram tarifa até para você olhar o extrato.', 0.25 / 2, { cond: semBoom, fx: crise(-2) });
news('Crise: loja faz liquidação total, inclusive da loja.', 0.25 / 2, { cond: semBoom, fx: crise(-2) });

// ---- economia aquecida (não coincide com crise) ----
const semCrise = G => G.flags.w_crise !== G.year;
const boom = (hap = 0) => G => { G.flags.w_boom = G.year; if (hap) B.stat('hap', hap); };
news('Economia bomba: empresas disputam funcionários oferecendo pizza e massagem.', 0.3 / 2, { cond: semCrise, fx: boom() });
news('Sobra tanta vaga que candidato passa a entrevistar a empresa.', 0.3 / 2, { cond: semCrise, fx: boom() });
news('PIB cresce tanto que economistas precisam comprar uma régua nova.', 0.3 / 2, { cond: semCrise, fx: boom() });
news('Economia cresce pelo quinto mês seguido; especialistas procuram o defeito.', 0.3 / 2, { cond: semCrise, fx: boom() });
news('Bobolsa bate recorde e até a tia do zap virou investidora.', 0.3 / 2, { cond: semCrise, fx: boom(2) });
news('Bobolsa sobe, e taxistas voltam a dar conselho financeiro.', 0.3 / 2, { cond: semCrise, fx: boom(2) });
news('Pleno emprego: agências não acham ninguém disponível nem para ficar desempregado.', 0.25 / 2, { cond: semCrise, fx: boom() });
news('Falta gente para trabalhar: loja promove o manequim a vendedor.', 0.25 / 2, { cond: semCrise, fx: boom() });
news('Real se valoriza e brasileiros lotam aeroportos rumo a Bobolândia.', 0.3 / 2, { cond: semCrise, fx: boom(3) });
news('Real forte: turista brasileiro volta da viagem com troco.', 0.3 / 2, { cond: semCrise, fx: boom(3) });

// ---- surtos de doença ----
const pandemia = (hea = 0) => G => { G.flags.w_pandemia = G.year; if (hea) B.stat('hea', hea); };
news('Surto de Bobovírus: autoridades recomendam álcool em gel e evitar o abraço da tia.', 0.25 / 2, { fx: pandemia() });
news('Bobovírus volta; fábrica de máscaras lança coleção de inverno.', 0.25 / 2, { fx: pandemia() });
news('Nova gripe se espalha e farmácias ficam sem lenço de papel.', 0.3 / 2, { fx: pandemia() });
news('Gripe forte circula no país; canja some das prateleiras.', 0.3 / 2, { fx: pandemia() });
news('Epidemia de espirros fecha escolas; alunos comemoram, pais choram.', 0.25 / 2, { fx: pandemia(-2) });
news('Surto de gripe fecha escolas; crianças aprendem dominó e já ganham dos avós.', 0.25 / 2, { fx: pandemia(-2) });
news('Ministério do Bem-Estar pede: lave as mãos cantando parabéns duas vezes.', 0.2 / 2, { fx: pandemia() });
news('Postos de saúde lotam com a nova gripe; dono da senha 400 já está curado.', 0.2 / 2, { fx: pandemia() });

// ---- Copa do Mundo (anos em que G.year % 4 === 2) ----
const copaAberta = G => G.year % 4 === 2 && G.flags.w_copa !== G.year && G.flags.quiz_copa_fora !== G.year && (!B.sys.special || !B.sys.special.selecao || B.sys.special.selecao(G).br); // manchete de Copa é da Seleção Brasileira: quem torce por outra seleção lê a dela no calendário (world.js)
const campeao = hap => G => { G.flags.w_copa = G.year; B.stat('hap', hap); };
news('É CAMPEÃO! Seleção vence a Copa do Mundo e o país para por três dias!', 0.35 / 2, { cond: copaAberta, fx: campeao(10) });
news('Brasil ganha a Copa, e a segunda-feira é cancelada.', 0.35 / 2, { cond: copaAberta, fx: campeao(10) });
news('Hexa, hepta, perdemos a conta: Brasil é campeão do mundo de novo!', 0.3 / 2, { cond: copaAberta, fx: campeao(8) });
news('Seleção ergue a taça da Copa; capitão deixa cair e diz que ficou melhor assim.', 0.3 / 2, { cond: copaAberta, fx: campeao(8) });
news('Goleiro defende pênalti com a testa e o Brasil leva a taça da Copa!', 0.25 / 2, { cond: copaAberta, fx: campeao(10) });
news('Brasil é campeão do mundo nos pênaltis; cardiologistas pedem aumento.', 0.25 / 2, { cond: copaAberta, fx: campeao(10) });
news('Brasil cai nos pênaltis e a nação decreta tristeza coletiva até o próximo churrasco.', 0.4 / 2, { cond: copaAberta, fx: G => { G.flags.quiz_copa_fora = G.year; B.stat('hap', -4); } });
news('Brasil é eliminado da Copa, e padaria suspende o telão até segunda ordem.', 0.4 / 2, { cond: copaAberta, fx: G => { G.flags.quiz_copa_fora = G.year; B.stat('hap', -4); } });

// ---- outros efeitos ----
news('Feriadão de cinco dias é decretado; ninguém lembra o motivo, ninguém reclama.', 0.4 / 2, { fx: G => { B.stat('hap', 4); } });
news('Erro no calendário oficial cria feriado na quarta; governo decide não corrigir.', 0.4 / 2, { fx: G => { B.stat('hap', 4); } });
news('Onda de calor histórica: ventiladores esgotam e o povo dorme com a cabeça na geladeira.', 0.4 / 2, { fx: G => { B.stat('hea', -2); } });
news('Calor recorde: asfalto amolece e fica com um chinelo de cada pedestre.', 0.4 / 2, { fx: G => { B.stat('hea', -2); } });
news('Governo devolve parte do imposto: cada cidadão recebe um troquinho via Pix.', 0.3 / 2, { fx: G => { B.money(B.price(300)); } });
news('Receita erra a conta a favor do povo e devolve um troco a cada cidadão.', 0.3 / 2, { fx: G => { B.money(B.price(300)); } });
news('Horário de verão volta e ninguém mais sabe que horas são.', 0.4 / 2, { fx: G => { B.stat('hap', -2); } });
news('Relógio oficial atrasa uma hora, e o país inteiro chega cedo, de mau humor.', 0.4 / 2, { fx: G => { B.stat('hap', -2); } });
// peso 0: não mudam a chance de nada; o world.js as põe no lugar das irmãs de mesmo efeito que já saíram em outra vida
news('Feriado cai num domingo; país entra em luto simbólico, e a segunda vira ponto facultativo.', 0, { fx: G => { B.stat('hap', 4); } });
news('Ponte de feriado emenda na outra ponte; engenheiros não veem problema.', 0, { fx: G => { B.stat('hap', 4); } });
news('Praças ganham rede, e a fila da rede tem rede.', 0, { fx: G => { B.stat('hap', 4); } });
news('Verão não sabe que acabou; cubos de gelo são vendidos por unidade.', 0, { fx: G => { B.stat('hea', -2); } });
news('Calor faz estátua da praça ser vista na sombra; prefeitura nega.', 0, { fx: G => { B.stat('hea', -2); } });
news('Termômetro de rua desiste e passa a mostrar só a hora.', 0, { fx: G => { B.stat('hea', -2); } });
news('Governo acha dinheiro esquecido na gaveta e divide com a população. Deu um troco para cada um.', 0, { fx: G => { B.money(B.price(300)); } });
news('Imposto cobrado duas vezes é devolvido uma vez e meia.', 0, { fx: G => { B.money(B.price(300)); } });
news('Novela termina sem revelar o culpado; país acorda de péssimo humor.', 0, { fx: G => { B.stat('hap', -2); } });
news('Mudança no horário do jornal deixa o jantar do país inteiro sem assunto.', 0, { fx: G => { B.stat('hap', -2); } });
news('Falta café por três dias; ninguém se lembra de nada do que foi dito nesse período.', 0, { fx: G => { B.stat('hap', -2); } });

// ---- manchetes curiosas ----
[
  'Cientistas de Bobópolis comprovam: pão de queijo de ontem no micro-ondas vira borracha.',
  'Tia do zap compartilha a milésima corrente do ano e ganha troféu de honra ao mérito.',
  'Homem encontra vaga para estacionar no centro e é recebido com honras de herói.',
  'Pombo é eleito síndico de prédio após comparecer a todas as reuniões de condomínio.',
  'Pesquisa revela que 9 em cada 10 brasileiros dizem "tô chegando" ainda no banho.',
  'Fila do banco anda tão rápido que clientes desconfiam e chamam a polícia.',
  'Capivara toma sol na lagoa da cidade e vira influenciadora com 2 milhões de seguidores.',
  'Ônibus passa no horário e passageiros acham que é pegadinha.',
  'Grupo da família fica 24 horas sem briga; especialistas investigam o fenômeno.',
  'Novela das nove termina e o país inteiro não sabe o que fazer às 21h.',
  'Bobo Brother Brasil bate recorde: 3 bilhões de votos, 2,9 bilhões de uma única tia.',
  'Cachorro caramelo é declarado patrimônio cultural imaterial do país.',
  'Homem diz "só mais um episódio" e é encontrado assistindo à série três dias depois.',
  'Estudo confirma que o feijão da vó continua sendo o melhor do mundo. A vó não quis comentar.',
  'Buraco da avenida completa 10 anos e ganha festa com bolo e parabéns.',
  'Pote de sorvete na geladeira tinha mesmo sorvete dentro; família em choque.',
  'Influenciador posta foto do almoço e é processado pelo próprio prato.',
  'Calor é tanto que ovo frita na calçada e padaria abre filial na rua.',
  'Frio de 18 °C faz cariocas saírem de casaco, cachecol e luva.',
  'Galo do bairro passa a cantar às 4h e vira o despertador oficial da vizinhança.',
  'Moradora de Bobópolis vence campeonato mundial de cochilo no sofá depois do almoço.',
  'Inventor cria guarda-chuva que ninguém esquece no ônibus. Ninguém acredita.',
  'Gato derruba copo da mesa e alega que foi acidente. Investigação segue.',
  'Pesquisa: 100% de quem disse "começo a dieta segunda" não começou.',
  'Churrasco de domingo dura até terça e é reconhecido como evento oficial.',
  'Concurso público recebe 2 milhões de inscritos para uma vaga de porteiro da Lua.',
  'Feira lança pastel de vento premium: agora com vento importado.',
  'Cientistas descobrem que o "rapidinho" do brasileiro dura, em média, 47 minutos.',
  'Motoboy entrega pizza antes do pedido e é investigado por viagem no tempo.',
  'Quadrilha de festa junina de escola é tão boa que vira atração internacional.',
  'Bobogram fica fora do ar por uma hora e população redescobre a conversa cara a cara.',
  'App de namoro Bobinder une casal que morava na mesma casa havia 12 anos.',
  'Senhora vence discussão com o telemarketing após seis horas de ligação.',
  'Papagaio aprende a fazer Pix e transfere a mesada do dono para o vizinho.',
  'Universidade cria pós-graduação em "Como Sair do Serabobo".',
  'Carnaval fora de época vira dentro de época: folia agora dura o ano inteiro.',
  'Cliente recusa sacolinha no mercado e é aplaudido de pé pelos caixas.',
  'Maior coxinha do mundo é feita em Bobópolis e precisa de guindaste para ser frita.',
  'Vidente erra todas as previsões do ano e diz que estava "testando o público".',
  'Previsão do tempo acerta pela primeira vez e meteorologista chora ao vivo.',
  'Rodízio de pizza fecha as portas após cliente comer 74 fatias.',
  'Ex-participante de reality vira coach de coach de coach.',
  'Estudo comprova: toalha molhada na cama é a maior causa de briga de casal.',
  'Robô aspirador foge de casa e é encontrado na praia tomando água de coco.',
  'Sogra elogia genro em público pela primeira vez; jornais do mundo repercutem.',
  'Prefeitura instala semáforo para pedestres com sinal verde de meio segundo.',
  'Preço do cafezinho sobe e escritórios instalam cofre na copa.',
  'Lenda urbana confirmada: existe, sim, alguém que lê os termos de uso.',
  'Mãe encontra objeto perdido em 3 segundos depois de o filho procurar por 2 horas.',
  'Tartaruga de 150 anos se aposenta e reclama do valor do benefício.',
  'Pagode termina às 3h e vizinho reclama: "achei curto".',
  'Bobflix lança série tão longa que a temporada nova sai antes do fim da anterior.',
  'Bobópolis tem as quatro estações do ano no mesmo dia. De novo.',
  'Homem monta móvel sem sobrar parafuso; fabricante pede para estudar o caso.',
  'Grupo de amigos marca viagem e ela realmente acontece. A ciência não explica.',
  'Especialistas confirmam: quando a mãe diz "vamos ver", a resposta é não.',
  'iBobo novo é igual ao anterior, mas custa o dobro. Fila dobra a esquina.',
  'Escola pública vence olimpíada nacional de robótica com robô feito de sucata.',
  'Formiga carrega folha 50 vezes maior que ela e é contratada por empresa de mudança.',
  'Avó tricota cachecol de 2 km e aquece um bairro inteiro.',
  'Primeiro restaurante da Lua serve brigadeiro sem gravidade.',
  'Rua muda de nome pela sétima vez e o carteiro pede demissão.',
  'Funcionário responde "bom dia" no grupo do trabalho e é promovido.',
  'Estagiário apaga a planilha mais importante da empresa e vira lenda.',
  'Mutirão de faxina retira 3 toneladas de tampinhas de caneta de baixo dos sofás.',
  'Canal de culinária ensina a fazer miojo em 3 horas e 12 passos.',
  'Coxinha e esfirra são declaradas patrimônio do lanche nacional.',
  'Cobrador dá o troco certinho e ganha estátua na praça.',
  'Ciência confirma: "só mais 5 minutinhos" de sono equivale a duas horas.',
  'Supermercado anuncia promoção "leve 3, pague 3" e clientes compram mesmo assim.',
  'Torcedor promete raspar a cabeça se o time cair; time cai e ele se muda para Bobolândia.',
  'Pesquisa mostra que o controle remoto sempre está no último lugar onde você procura.',
  'Cidade do interior elege um bode como vereador honorário.',
  'Vizinho da furadeira bate recorde: sete domingos seguidos às 8h da manhã.',
  'Bebê fala a primeira palavra e ela é "boleto".',
  'Cão aprende a abrir a geladeira e o mistério do queijo sumido é resolvido.',
  'Feriado cai num domingo e o país entra em luto oficial.',
  'Ubobo lança corrida compartilhada com a sogra: preço cai pela metade, paciência também.',
  'McBobo\'s lança hambúrguer de pão de queijo e Minas Gerais exige direitos autorais.',
  'Homem lê o manual de instruções antes de usar o aparelho e é internado para observação.'
].forEach(t => news(t, 1));

})();
