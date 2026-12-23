/* BoboLife — dados base: nomes, países, cursos, doenças, traços */
'use strict';
(function () {
const B = window.B;

const N = {
  pt: {
    m: 'Miguel Arthur Gael Heitor Theo Davi Gabriel Bernardo Samuel João Pedro Lucas Rafael Gustavo Matheus Enzo Guilherme Nicolas Lorenzo Benjamin Felipe Leonardo Daniel Vinícius Bruno Thiago Diego Rodrigo Carlos José Antônio Francisco Paulo Marcos Luiz Fernando Ricardo Eduardo André Caio Igor Murilo Otávio Henrique Cauã Kauê Ryan Wesley Juliano Renato Sérgio Fábio Jorge Raimundo Severino Edson Cláudio Wellington Jefferson Anderson Washington Kleber Josué Emanuel Benício Ravi Joaquim Valdir Gilberto Ronaldo Adriano Juninho Cristiano Rogério Elias'.split(' '),
    f: 'Helena Alice Laura Maria Valentina Heloísa Sophia Isabella Manuela Júlia Luiza Lorena Lívia Giovanna Beatriz Mariana Ana Clara Cecília Eloá Lara Yasmin Isadora Rafaela Larissa Camila Fernanda Amanda Bruna Letícia Gabriela Juliana Patrícia Aline Vanessa Jéssica Daniela Carla Simone Sandra Francisca Antônia Adriana Márcia Tatiane Rayane Kailane Thaís Bianca Natália Raquel Priscila Débora Luana Ágatha Esther Rebeca Pietra Melissa Antonella Aurora Jaqueline Rosângela Cláudia Vitória Sabrina Michele Kelly Gisele Ivete Marta'.split(' '),
    l: 'Silva Santos Oliveira Souza Rodrigues Ferreira Alves Pereira Lima Gomes Costa Ribeiro Martins Carvalho Almeida Lopes Soares Fernandes Vieira Barbosa Rocha Dias Nascimento Andrade Moreira Nunes Marques Machado Mendes Freitas Cardoso Ramos Gonçalves Santana Teixeira Araújo Pinto Moraes Campos Cavalcanti Batista Monteiro Correia Barros Farias Medeiros Brito Xavier Bezerra Castro Reis Matos Bittencourt Siqueira Toledo Fonseca Cunha Prado Azevedo Queiroz Bragança Magalhães Pimentel Tavares Leite Sales Aguiar'.split(' ')
  },
  en: {
    m: 'James John Michael David Chris Ryan Tyler Jake Ethan Noah Liam Mason Logan Owen Kevin Brandon Justin Aaron Connor Dylan Hunter Austin William Henry Jack Samuel Benjamin Daniel Matthew Andrew Nathan Caleb Adam Alex Blake Brian Carl Cody Cole Derek Eric Frank Garrett George Ian Joel Joshua Keith Kyle Luke Marcus Mark Miles Oliver Patrick Paul Peter Philip Scott Sean Simon Steven Theodore Travis Trevor Victor Walter Wesley'.split(' '),
    f: 'Emma Olivia Ava Mia Emily Madison Abigail Chloe Grace Lily Hannah Ashley Jessica Sarah Taylor Brooke Kayla Megan Lauren Amber Sophie Charlotte Amelia Harper Ella Zoe Natalie Rachel Samantha Victoria Alice Allison Audrey Bethany Brenda Caroline Claire Courtney Daisy Diane Eleanor Erin Fiona Georgia Heather Holly Jane Jenna Joanna Julie Karen Katie Laura Leah Lucy Molly Nancy Nicole Nora Paige Penelope Rebecca Rose Ruby Stella Tessa Vanessa Wendy'.split(' '),
    l: 'Smith Johnson Williams Brown Jones Miller Davis Wilson Anderson Taylor Thomas Moore Jackson White Harris Martin Thompson Clark Lewis Walker Hall Young King Wright Scott Green Baker Adams Nelson Carter Mitchell Turner'.split(' ')
  },
  es: {
    m: 'Mateo Santiago Diego Javier Alejandro Pablo Carlos Juan Martín Lucas Thiago Facundo Agustín Joaquín Emiliano Sergio Raúl Andrés Miguel Daniel Hugo Álvaro Adrián Manuel Gonzalo Nicolás Tomás Rodrigo Alberto Alonso Bruno César Cristian Eduardo Emilio Esteban Felipe Fernando Gabriel Gerardo Guillermo Héctor Ignacio Iván Jaime Julián Leandro Marcos Óscar Ramiro Ricardo Rubén Salvador Vicente'.split(' '),
    f: 'Lucía Sofía Martina Valentina Camila Isabella Paula Carmen Daniela Florencia Agustina Rocío Guadalupe Ximena Renata Pilar Elena Julia Andrea Natalia Mariana Victoria Alba Claudia Inés Regina Alicia Ana Antonia Beatriz Belén Blanca Carolina Catalina Cecilia Dolores Estela Eva Fernanda Gabriela Irene Jimena Laura Leticia Luz Marcela Marta Mercedes Miriam Mónica Noelia Raquel Silvia Teresa Verónica'.split(' '),
    l: 'García Fernández González Rodríguez López Martínez Sánchez Pérez Gómez Díaz Romero Álvarez Torres Ruiz Ramírez Flores Herrera Medina Castro Vargas Morales Ortiz Navarro Ríos Mendoza Silva'.split(' ')
  },
  ja: {
    m: 'Haruto Sota Yuto Riku Ren Kaito Hiroshi Takeshi Kenji Daiki Shota Yuki Kazuki Ryo Hayato Takumi Kenta Naoki Sho Yusuke Tatsuya Koji Minato Haruki Akira Makoto Jun Satoru Daisuke Shin Isamu Osamu Tetsuo Kazuo Noboru Yoshio'.split(' '),
    f: 'Yui Hina Sakura Aoi Mei Yuna Rin Hana Miyu Akari Emi Nanami Kaori Ayaka Mio Saki Yuka Misaki Haruka Natsuki Chihiro Kana Riko Asuka Keiko Yumi Naomi Tomoko Michiko Noriko Ayumi Megumi Reiko Sayuri Kyoko Hitomi'.split(' '),
    l: 'Sato Suzuki Takahashi Tanaka Watanabe Ito Yamamoto Nakamura Kobayashi Kato Yoshida Yamada Sasaki Matsumoto Inoue Kimura Hayashi Shimizu Mori Ikeda Hashimoto Ishikawa'.split(' ')
  },
  it: {
    m: 'Francesco Alessandro Lorenzo Leonardo Mattia Andrea Gabriele Matteo Tommaso Riccardo Giuseppe Marco Luca Davide Federico Simone Pietro Giovanni Antonio Stefano Edoardo Nicola Filippo Samuele Enrico Giacomo Vincenzo Alberto Claudio Emanuele Dario Cesare Umberto Ettore Renzo Tullio Aldo Gino'.split(' '),
    f: 'Sofia Giulia Aurora Alice Ginevra Emma Giorgia Greta Beatrice Chiara Francesca Martina Anna Elena Sara Valentina Ludovica Camilla Bianca Elisa Federica Noemi Lucia Silvia Paola Roberta Teresa Rosa Carla Marta Ilaria Serena Viola Irene Luciana Donatella Ornella Rosalia'.split(' '),
    l: 'Rossi Russo Ferrari Esposito Bianchi Romano Colombo Ricci Marino Greco Bruno Gallo Conti Costa Giordano Mancini Lombardi Moretti Barbieri Fontana Rinaldi Caruso'.split(' ')
  },
  fr: {
    m: 'Louis Gabriel Léo Raphaël Arthur Jules Hugo Lucas Adam Nathan Théo Antoine Paul Tom Maxime Clément Baptiste Victor Mathis Noé Julien Alexandre Étienne François Gérard Bastien Rémi Marcel Olivier Laurent Yves Benoît Thierry Guillaume Émile Gaspard'.split(' '),
    f: 'Emma Jade Louise Alice Chloé Lina Léa Manon Camille Inès Zoé Juliette Clara Sarah Anna Eva Margaux Lucie Charlotte Pauline Mathilde Romane Élise Colette Sylvie Nathalie Céline Hélène Océane Margot Odile Solange Simone Yvette Élodie Agathe'.split(' '),
    l: 'Martin Bernard Dubois Thomas Robert Richard Petit Durand Leroy Moreau Simon Laurent Lefebvre Michel Garcia David Bertrand Roux Vincent Fournier Morel'.split(' ')
  },
  de: {
    m: 'Ben Paul Leon Finn Elias Jonas Luis Noah Felix Lukas Maximilian Jakob Henry Emil Theo Moritz Anton Julian Niklas Tim David Matthias Stefan Jürgen Karl Otto Florian Sebastian Tobias Klaus Dieter Fabian Lennart Konrad Ulrich'.split(' '),
    f: 'Mia Emma Hannah Sofia Anna Emilia Lina Marie Lea Lena Clara Johanna Ella Leonie Amelie Luisa Charlotte Frieda Paula Greta Ida Katharina Heike Sabine Ursula Monika Petra Birgit Lotte Karin Nele Svenja Helga Ingrid Annika'.split(' '),
    l: 'Müller Schmidt Schneider Fischer Weber Meyer Wagner Becker Schulz Hoffmann Koch Richter Bauer Klein Wolf Schröder Neumann Schwarz Zimmermann Braun'.split(' ')
  },
  ko: {
    m: 'Min-jun Seo-jun Do-yun Ha-joon Ji-ho Joon-woo Hyun-woo Ji-hoon Jae-won Sung-min Dong-hyun Woo-jin Tae-yang Jun-seo Si-woo Eun-woo Ye-jun Jung-ho Min-ho Seung-hyun Young-soo Sang-woo Kyung-ho Dong-wook Tae-ho In-ho Jin-woo Chang-min Byung-ho Sung-ho'.split(' '),
    f: 'Seo-yeon Ji-woo Ha-eun Seo-yun Min-seo Ji-yoo Yuna Soo-ah Ji-min Su-bin Ye-eun Chae-won Da-eun Hye-jin Eun-ji Na-yeon So-yeon Ji-hye Min-ji Ha-rin Young-hee Mi-sook Soo-jin Kyung-hee Eun-jung Mi-ran Hyun-ju Yoon-ah Bo-ram Jung-ah'.split(' '),
    l: 'Kim Lee Park Choi Jung Kang Cho Yoon Jang Lim Han Oh Seo Shin Kwon Hwang'.split(' ')
  }
};
B.NAMES = N;

B.COUNTRIES = {
  BR: { name: 'Brasil', flag: '🇧🇷', lang: 'pt', w: 10, cities: 'São Paulo|Rio de Janeiro|Belo Horizonte|Salvador|Recife|Fortaleza|Porto Alegre|Curitiba|Manaus|Belém|Goiânia|Florianópolis|Brasília|Natal|Campinas|Vitória|João Pessoa|Maceió|Cuiabá|Teresina|São Luís|Campo Grande|Aracaju|Londrina|Uberlândia|Santos|Niterói|Juiz de Fora|Ribeirão Preto|Feira de Santana|Caruaru|Petrolina|Blumenau|Joinville|Sobral|Itabuna|Pelotas|Macapá|Boa Vista|Porto Velho|Palmas|Rio Branco'.split('|') },
  PT: { name: 'Portugal', flag: '🇵🇹', lang: 'pt', w: 1, cities: 'Lisboa|Porto|Coimbra|Braga|Faro|Aveiro|Funchal'.split('|') },
  US: { name: 'Estados Unidos', flag: '🇺🇸', lang: 'en', w: 1, cities: 'Nova York|Los Angeles|Miami|Orlando|Chicago|Houston|Boston|Las Vegas|San Francisco'.split('|') },
  AR: { name: 'Argentina', flag: '🇦🇷', lang: 'es', w: 1, cities: 'Buenos Aires|Córdoba|Rosário|Mendoza|Bariloche'.split('|') },
  JP: { name: 'Japão', flag: '🇯🇵', lang: 'ja', w: 1, cities: 'Tóquio|Osaka|Kyoto|Nagoya|Sapporo'.split('|') },
  IT: { name: 'Itália', flag: '🇮🇹', lang: 'it', w: 1, cities: 'Roma|Milão|Nápoles|Florença|Veneza'.split('|') },
  FR: { name: 'França', flag: '🇫🇷', lang: 'fr', w: 1, cities: 'Paris|Marselha|Lyon|Nice|Bordeaux'.split('|') },
  DE: { name: 'Alemanha', flag: '🇩🇪', lang: 'de', w: 1, cities: 'Berlim|Munique|Hamburgo|Colônia|Frankfurt'.split('|') },
  ES: { name: 'Espanha', flag: '🇪🇸', lang: 'es', w: 1, cities: 'Madri|Barcelona|Sevilha|Valência|Málaga'.split('|') },
  MX: { name: 'México', flag: '🇲🇽', lang: 'es', w: 1, cities: 'Cidade do México|Guadalajara|Cancún|Monterrey'.split('|') },
  GB: { name: 'Reino Unido', flag: '🇬🇧', lang: 'en', w: 1, cities: 'Londres|Manchester|Liverpool|Edimburgo'.split('|') },
  CA: { name: 'Canadá', flag: '🇨🇦', lang: 'en', w: 1, cities: 'Toronto|Vancouver|Montreal|Calgary'.split('|') },
  AO: { name: 'Angola', flag: '🇦🇴', lang: 'pt', w: 1, cities: 'Luanda|Benguela|Huambo|Lobito'.split('|') },
  KR: { name: 'Coreia do Sul', flag: '🇰🇷', lang: 'ko', w: 1, cities: 'Seul|Busan|Incheon|Daegu'.split('|') },
  AU: { name: 'Austrália', flag: '🇦🇺', lang: 'en', w: 1, cities: 'Sydney|Melbourne|Brisbane|Perth'.split('|') }
};
B.lang = c => (B.COUNTRIES[c] || B.COUNTRIES.BR).lang;
const NL = c => N[B.lang(c)] || N.pt || N[Object.keys(N)[0]];
B.firstName = (g, c) => B.pick(NL(c)[g === 'f' ? 'f' : 'm']);
B.lastName = c => B.pick(NL(c).l);
// nome e sobrenome sorteados que, juntos, são de gente conhecida de verdade: quem sorteia tenta outro
const HOM = new Set('Eduardo Cunha,Eduardo Campos,Eduardo Costa,Fernanda Lima,Fernanda Souza,Gustavo Lima,Camila Queiroz,Carlos Nascimento,Carla Dias,Rafael Cardoso,Rafaela Silva,Rebeca Andrade,Bruno Fernandes,Daniel Alves,Thiago Silva,Gabriel Barbosa,Cristiano Araújo,Cláudia Leite,Marta Vieira,Marta Silva,Ricardo Teixeira,Ricardo Sales,Sérgio Reis,Fernando Pimentel,João Campos,João Gomes,Raquel Queiroz,Lucas Lima,Aline Barros,Caio Castro,Anderson Silva,Simone Mendes,Débora Nascimento,Adriana Lima,Adriana Araújo,Gilberto Barros,Paulo Barros,Paulo Vieira,Pedro Barros,Matheus Cunha,Diego Souza,Beatriz Souza,Vinícius Moraes,Edson Nascimento,Amanda Nunes,Jaqueline Carvalho,Carlos Brito,Luiz Silva,Michael Jackson,Emma Thompson,Taylor Swift,Emily Williams,James Brown,Chris Brown'.split(','));
B.homonimo = (f, l) => HOM.has(f + ' ' + l);

// cursos: lvl 4 = faculdade, lvl 3 = técnico
B.MAJORS = [
  { id: 'administracao', name: 'Administração', yrs: 4, cost: 18000, int: 35, icon: '📊' },
  { id: 'direito', name: 'Direito', yrs: 5, cost: 28000, int: 55, icon: '⚖️' },
  { id: 'medicina', name: 'Medicina', yrs: 6, cost: 110000, int: 80, icon: '🩺' },
  { id: 'engenharia', name: 'Engenharia', yrs: 5, cost: 30000, int: 65, icon: '🏗️' },
  { id: 'computacao', name: 'Ciência da Computação', yrs: 4, cost: 26000, int: 62, icon: '💻' },
  { id: 'psicologia', name: 'Psicologia', yrs: 5, cost: 24000, int: 50, icon: '🧠' },
  { id: 'enfermagem', name: 'Enfermagem', yrs: 5, cost: 16000, int: 42, icon: '💉' },
  { id: 'odontologia', name: 'Odontologia', yrs: 5, cost: 50000, int: 62, icon: '🦷' },
  { id: 'arquitetura', name: 'Arquitetura', yrs: 5, cost: 32000, int: 55, icon: '📐' },
  { id: 'jornalismo', name: 'Jornalismo', yrs: 4, cost: 20000, int: 45, icon: '📰' },
  { id: 'letras', name: 'Letras', yrs: 4, cost: 12000, int: 40, icon: '📚' },
  { id: 'matematica', name: 'Matemática', yrs: 4, cost: 12000, int: 60, icon: '➗' },
  { id: 'fisica', name: 'Física', yrs: 4, cost: 12000, int: 70, icon: '⚛️' },
  { id: 'quimica', name: 'Química', yrs: 4, cost: 14000, int: 60, icon: '⚗️' },
  { id: 'biologia', name: 'Biologia', yrs: 4, cost: 14000, int: 50, icon: '🧬' },
  { id: 'historia', name: 'História', yrs: 4, cost: 11000, int: 40, icon: '🏛️' },
  { id: 'pedagogia', name: 'Pedagogia', yrs: 4, cost: 10000, int: 30, icon: '🍎' },
  { id: 'edfisica', name: 'Educação Física', yrs: 4, cost: 13000, int: 30, icon: '🏃' },
  { id: 'artes', name: 'Artes Visuais', yrs: 4, cost: 15000, int: 30, icon: '🎨' },
  { id: 'musica', name: 'Música', yrs: 4, cost: 15000, int: 35, icon: '🎼' },
  { id: 'economia', name: 'Economia', yrs: 4, cost: 22000, int: 60, icon: '💹' },
  { id: 'contabilidade', name: 'Ciências Contábeis', yrs: 4, cost: 15000, int: 40, icon: '🧾' },
  { id: 'farmacia', name: 'Farmácia', yrs: 5, cost: 22000, int: 52, icon: '💊' },
  { id: 'veterinaria', name: 'Medicina Veterinária', yrs: 5, cost: 40000, int: 60, icon: '🐾' },
  { id: 'nutricao', name: 'Nutrição', yrs: 4, cost: 16000, int: 40, icon: '🥗' },
  { id: 'gastronomia', name: 'Gastronomia', yrs: 2, cost: 22000, int: 25, icon: '👨‍🍳' },
  { id: 'moda', name: 'Design de Moda', yrs: 4, cost: 24000, int: 30, icon: '👗' },
  { id: 'publicidade', name: 'Publicidade', yrs: 4, cost: 22000, int: 40, icon: '📢' },
  { id: 'cinema', name: 'Cinema e Audiovisual', yrs: 4, cost: 26000, int: 40, icon: '🎬' },
  { id: 'teatro', name: 'Artes Cênicas', yrs: 4, cost: 14000, int: 25, icon: '🎭' },
  { id: 'agronomia', name: 'Agronomia', yrs: 5, cost: 20000, int: 45, icon: '🌾' },
  { id: 'ri', name: 'Relações Internacionais', yrs: 4, cost: 26000, int: 55, icon: '🌍' },
  { id: 'filosofia', name: 'Filosofia', yrs: 4, cost: 10000, int: 45, icon: '🤔' },
  { id: 'aviacao', name: 'Ciências Aeronáuticas', yrs: 4, cost: 60000, int: 55, icon: '✈️' },
  { id: 'design', name: 'Design Gráfico', yrs: 4, cost: 20000, int: 35, icon: '🖌️' }
];
B.TECH = [
  { id: 't_enfermagem', name: 'Técnico em Enfermagem', yrs: 2, cost: 7000, int: 25, icon: '🩹' },
  { id: 't_ti', name: 'Técnico em Informática', yrs: 2, cost: 6000, int: 30, icon: '🖥️' },
  { id: 't_mecanica', name: 'Técnico em Mecânica', yrs: 2, cost: 6000, int: 25, icon: '🔧' },
  { id: 't_eletrica', name: 'Técnico em Eletrotécnica', yrs: 2, cost: 6000, int: 30, icon: '⚡' },
  { id: 't_estetica', name: 'Técnico em Estética', yrs: 2, cost: 6500, int: 15, icon: '💅' },
  { id: 't_seguranca', name: 'Técnico em Segurança do Trabalho', yrs: 2, cost: 5500, int: 25, icon: '🦺' },
  { id: 't_logistica', name: 'Técnico em Logística', yrs: 2, cost: 5000, int: 20, icon: '📦' },
  { id: 't_cozinha', name: 'Técnico em Cozinha', yrs: 1, cost: 5000, int: 10, icon: '🍳' }
];
B.majorDef = id => B.MAJORS.find(m => m.id === id) || B.TECH.find(m => m.id === id);
B.EDU_NAMES = ['Sem estudo', 'Ensino Fundamental', 'Ensino Médio', 'Curso Técnico', 'Faculdade', 'Mestrado', 'Doutorado'];

// doenças — hit = perda de saúde/ano; cure: auto|med|cirurgia|terapia|none
B.DISEASES = {
  gripe: { name: 'gripe', icon: '🤧', hit: 4, cure: 'auto' },
  resfriado: { name: 'resfriado', icon: '🤒', hit: 2, cure: 'auto' },
  catapora: { name: 'catapora', icon: '🔴', hit: 5, cure: 'auto' },
  caxumba: { name: 'caxumba', icon: '😮', hit: 5, cure: 'auto' },
  piolho: { name: 'piolho', icon: '🐜', hit: 1, cure: 'med' },
  dengue: { name: 'dengue', icon: '🦟', hit: 12, cure: 'auto', lethal: 0.02 },
  bobovirus: { name: 'Bobovírus', icon: '🦠', hit: 10, cure: 'auto', lethal: 0.03 },
  conjuntivite: { name: 'conjuntivite', icon: '👁️', hit: 1, cure: 'med' },
  asma: { name: 'asma', icon: '🫁', hit: 3, cure: 'none', chronic: true },
  enxaqueca: { name: 'enxaqueca', icon: '🤕', hit: 2, cure: 'med' },
  depressao: { name: 'depressão', icon: '🌧️', hit: 4, cure: 'terapia', hap: -12 },
  ansiedade: { name: 'transtorno de ansiedade', icon: '😰', hit: 2, cure: 'terapia', hap: -8 },
  hipertensao: { name: 'hipertensão', icon: '🩸', hit: 4, cure: 'med', chronic: true },
  diabetes: { name: 'diabetes', icon: '🍬', hit: 4, cure: 'none', chronic: true },
  colesterol: { name: 'colesterol alto', icon: '🍔', hit: 3, cure: 'med' },
  gastrite: { name: 'gastrite', icon: '🔥', hit: 2, cure: 'med' },
  apendicite: { name: 'apendicite', icon: '🩻', hit: 25, cure: 'cirurgia', lethal: 0.15 },
  pedrarim: { name: 'pedra no rim', icon: '🪨', hit: 8, cure: 'cirurgia' },
  hernia: { name: 'hérnia de disco', icon: '🦴', hit: 4, cure: 'cirurgia', chronic: true },
  artrite: { name: 'artrite', icon: '🦵', hit: 3, cure: 'none', chronic: true },
  osteoporose: { name: 'osteoporose', icon: '🦴', hit: 4, cure: 'none', chronic: true },
  catarata: { name: 'catarata', icon: '👓', hit: 2, cure: 'cirurgia' },
  alzheimer: { name: 'Alzheimer', icon: '🧩', hit: 8, cure: 'none', chronic: true, int: -6 },
  parkinson: { name: 'Parkinson', icon: '🫨', hit: 7, cure: 'none', chronic: true },
  cancer: { name: 'câncer', icon: '🎗️', hit: 18, cure: 'cirurgia', lethal: 0.2 },
  pneumonia: { name: 'pneumonia', icon: '🫁', hit: 14, cure: 'med', lethal: 0.08 },
  ist: { name: 'uma IST', icon: '🚫', hit: 4, cure: 'med' },
  tuberculose: { name: 'tuberculose', icon: '😷', hit: 12, cure: 'med', lethal: 0.05 },
  insonia: { name: 'insônia', icon: '🌙', hit: 2, cure: 'terapia', hap: -4 },
  acne: { name: 'acne', icon: '🔴', hit: 0, cure: 'med', look: -6 },
  miopia: { name: 'miopia', icon: '🤓', hit: 0, cure: 'cirurgia' },
  calvicie: { name: 'calvície', icon: '👨‍🦲', hit: 0, cure: 'cirurgia', look: -4 },
  chule: { name: 'chulé crônico', icon: '🧦', hit: 0, cure: 'med', look: -2 },
  vicio_alcool: { name: 'alcoolismo', icon: '🍺', hit: 7, cure: 'rehab', hap: -4 },
  vicio_jogo: { name: 'vício em apostas', icon: '🎰', hit: 2, cure: 'rehab', hap: -5 },
  vicio_cigarro: { name: 'tabagismo', icon: '🚬', hit: 5, cure: 'rehab' },
  burnout: { name: 'burnout', icon: '🔋', hit: 6, cure: 'terapia', hap: -10 }
};

B.TRAITS = {
  otimista: { name: 'Otimista', icon: '🌞', d: 'Tristezas doem 30% menos.' },
  ansioso: { name: 'Ansioso', icon: '😬', d: 'Tristezas doem 30% mais, mas estuda melhor.' },
  atleta: { name: 'Atleta nato', icon: '🏅', d: 'Saúde resistente e talento para esportes.' },
  genio: { name: 'Gênio', icon: '🧠', d: 'Aprende tudo mais rápido.' },
  preguicoso: { name: 'Preguiçoso', icon: '🦥', d: 'Rende menos, mas é feliz assim.' },
  esforcado: { name: 'Esforçado', icon: '💪', d: 'Bônus em estudo e trabalho.' },
  carismatico: { name: 'Carismático', icon: '✨', d: 'Relações melhoram mais rápido.' },
  timido: { name: 'Tímido', icon: '🙈', d: 'Socializar é mais difícil.' },
  sortudo: { name: 'Sortudo', icon: '🍀', d: 'A sorte sorri mais pra você.' },
  azarado: { name: 'Azarado', icon: '🐈‍⬛', d: 'Se algo pode dar errado...' },
  romantico: { name: 'Romântico', icon: '💘', d: 'Mais sucesso no amor.' },
  encrenqueiro: { name: 'Encrenqueiro', icon: '🧨', d: 'Bom de briga e de crime. Péssimo de juízo.' },
  artista: { name: 'Artista', icon: '🎨', d: 'Habilidades artísticas crescem rápido.' },
  aventureiro: { name: 'Aventureiro', icon: '🧭', d: 'Viagens rendem o dobro de felicidade.' },
  economico: { name: 'Pão-duro', icon: '🪙', d: 'Gasta 15% menos com custo de vida.' },
  gastador: { name: 'Gastador', icon: '🛍️', d: 'Compras dão mais felicidade, gasta 15% mais.' },
  fotogenico: { name: 'Fotogênico', icon: '📸', d: 'A câmera te ama: fama cresce mais rápido.' },
  bondoso: { name: 'Bondoso', icon: '😇', d: 'Karma alto e boas ações rendem mais.' },
  malandro: { name: 'Malandro', icon: '😏', d: 'Lábia afiada: golpes e negociações.' },
  saudavel: { name: 'Metabolismo de ouro', icon: '🥦', d: 'Envelhece mais devagar.' }
};

B.ZODIAC = [
  ['Capricórnio', '♑', 1, 19], ['Aquário', '♒', 2, 18], ['Peixes', '♓', 3, 20], ['Áries', '♈', 4, 19], ['Touro', '♉', 5, 20], ['Gêmeos', '♊', 6, 20],
  ['Câncer', '♋', 7, 22], ['Leão', '♌', 8, 22], ['Virgem', '♍', 9, 22], ['Libra', '♎', 10, 22], ['Escorpião', '♏', 11, 21], ['Sagitário', '♐', 12, 21], ['Capricórnio', '♑', 13, 0]
];
B.zodiac = (d, m) => { for (const z of B.ZODIAC) { if (m < z[2] || (m === z[2] && d <= z[3])) return z; } return B.ZODIAC[0]; };
// corrige: tabela usa mês de término
B.zodiac = (d, m) => {
  const t = [[1, 20, 'Capricórnio', '♑'], [2, 19, 'Aquário', '♒'], [3, 21, 'Peixes', '♓'], [4, 20, 'Áries', '♈'], [5, 21, 'Touro', '♉'], [6, 21, 'Gêmeos', '♊'], [7, 23, 'Câncer', '♋'], [8, 23, 'Leão', '♌'], [9, 23, 'Virgem', '♍'], [10, 23, 'Libra', '♎'], [11, 22, 'Escorpião', '♏'], [12, 22, 'Sagitário', '♐']];
  const [mm, dd, n, s] = t[m - 1];
  if (d < dd) return [n, s];
  const nx = t[m % 12];
  return [nx[2], nx[3]];
};

B.SKILLS = {
  canto: { name: 'Canto', icon: '🎤', art: 1 }, violao: { name: 'Violão', icon: '🎸', art: 1 }, piano: { name: 'Piano', icon: '🎹', art: 1 },
  bateria: { name: 'Bateria', icon: '🥁', art: 1 }, danca: { name: 'Dança', icon: '💃', art: 1 }, desenho: { name: 'Desenho', icon: '✏️', art: 1 },
  escrita: { name: 'Escrita', icon: '✍️', art: 1 }, fotografia: { name: 'Fotografia', icon: '📷', art: 1 }, atuacao: { name: 'Atuação', icon: '🎭', art: 1 },
  programacao: { name: 'Programação', icon: '👩‍💻' }, culinaria: { name: 'Culinária', icon: '🍲' }, xadrez: { name: 'Xadrez', icon: '♟️' },
  futebol: { name: 'Futebol', icon: '⚽', sport: 1 }, luta: { name: 'Artes marciais', icon: '🥋', sport: 1 }, natacao: { name: 'Natação', icon: '🏊', sport: 1 },
  ingles: { name: 'Inglês', icon: '🇬🇧', lang: 1 }, espanhol: { name: 'Espanhol', icon: '🇪🇸', lang: 1 }, japones: { name: 'Japonês', icon: '🇯🇵', lang: 1 },
  marcenaria: { name: 'Marcenaria', icon: '🪚' }, jardinagem: { name: 'Jardinagem', icon: '🌱' }
};
B.skill = (k, d) => { const s = B.G.skills; if (d) { let m = 1; const def = B.SKILLS[k] || {}; if (B.trait('genio')) m += 0.4; if (def.art && B.trait('artista')) m += 0.6; if (def.sport && B.trait('atleta')) m += 0.5; if (B.trait('preguicoso')) m -= 0.25; const old = s[k] || 0; let nv = B.clamp(old + Math.round(d * m)); if (d > 0 && B.G.me) { const a = B.G.me.age; const cap = Math.min(100, (a < 6 ? 25 : a < 10 ? 45 : a < 13 ? 65 : a < 16 ? 85 : 100) + (B.trait('genio') ? 10 : 0)); nv = Math.min(nv, Math.max(old, cap)); } s[k] = nv; } return s[k] || 0; };
B.skillCap = () => { const a = B.G.me.age; return Math.min(100, (a < 6 ? 25 : a < 10 ? 45 : a < 13 ? 65 : a < 16 ? 85 : 100) + (B.trait('genio') ? 10 : 0)); };

B.eduLabel = (G = B.G) => { const st = { creche: 'Na creche', fund: 'Cursando o Fundamental', medio: 'Cursando o Ensino Médio', tecnico: 'Cursando técnico', facul: 'Cursando faculdade', pos: 'Na pós-graduação' }[G.edu.stage]; return st || B.EDU_NAMES[G.edu.level]; };
B.PETNAMES = 'Rex Thor Bob Mel Pipoca Paçoca Bolinha Pretinha Nina Luna Simba Fred Tobias Belinha Max Pandora Biscoito Farofa Amora Chico Pingo Pituca Sushi Brigadeiro Caramelo Zeus Mia Lili Fumaça Tequila Nego Bidu Kiko Tchutchuca Banguela Jujuba'.split(' ');
B.PETNAMES_M = 'Rex Thor Bob Simba Fred Tobias Max Chico Zeus Nego Bidu Kiko'.split(' ');
B.PETNAMES_F = 'Pretinha Nina Luna Belinha Pandora Amora Pituca Mia Lili Tchutchuca'.split(' ');

B.HAIR_COLORS = ['#1b1210', '#3b2314', '#6b3e1f', '#a8692f', '#d9a441', '#e9cf86', '#b2381f', '#2d2d2d'];
B.SKINS = ['#ffe0c4', '#f6c9a1', '#e3a878', '#c98a5a', '#a46a3f', '#7c4a2a', '#5a3420'];
B.EYES = ['#3b2314', '#2a5d8f', '#3f7a3a', '#6b4b2a', '#1b1210', '#7a8b99'];

})();
