/* BoboLife — as suas vidas, os textos (prefixo cl_). CARREGAR ANTES de vidas.js.

   As listas de códigos (COD) são congeladas: cada item vira duas letras em B.meta.cl. Só se acrescenta NO FIM de cada lista; mudar a ordem
   ou apagar um item troca o passado de quem já joga.
   Figurinha: [id, ícone, nome, pista de quando falta, o que "nenhuma das suas vidas" fez ('' = nunca vira convite)] */
'use strict';
(function () {
const B = window.B;
if (!B || !B.sys) return;
const X = B.sys.vidasTxt = {};
const w = s => s.trim().split(/\s+/);

// CÓDIGOS (só acrescentar no fim)
X.COD = {
  j: w(`atendente_mcbobos empacotador baba passeador_caes panfleteiro monitor_colonia vendedor_brigadeiro jovem_aprendiz entregador_bike salva_vidas lavador_carro caixa_sorveteria repositor recreador_festa auxiliar_buffet professor_particular estagiario barista lugar_na_fila
    gari servente diarista catador zelador borracheiro carregador jardineiro coveiro porteiro adestrador chaveiro ascensorista testador_toboagua animador_condominio sindico_profissional organizador obra pedreiro marceneiro pintor eletricista instalador_solar
    camelo feirante ambulante_praia caixa_supermercado vendedor_loja vendedor_carros frentista corretor_imoveis atendente_farmacia pipoqueiro lavrador pescador cortador_cana agronomo manobrista motoboy motorista_app motorista_onibus caminhoneiro instrutor_autoescola
    auxiliar_cozinha garcom cozinheiro cozinheiro_chique confeiteiro chef degustador_salgados sommelier vigia seguranca policial_militar bombeiro_militar agente_penitenciario guarda_municipal escrivao policial_federal detetive_particular perito_criminal costureiro modelo estilista
    cuidador_idosos agente_saude tecnico_enfermagem socorrista medico_clinico cirurgiao pediatra dermatologista psiquiatra dentista enfermeiro farmaceutico veterinario nutricionista psicologo personal_trainer recepcionista telemarketing auxiliar_administrativo administrador analista_rh despachante
    carteiro auditor_fiscal diplomata exercito ml_ex_eng ml_ex_sgt ml_ex_of ml_mb_sgt ml_mb_of ml_fab_sgt ml_fab_of comissario_bordo mecanico_aeronaves piloto barbeiro cabeleireiro esteticista maquiador manicure
    operador_maquinas mecanico tecnico_seguranca analista_logistica provador_colchao tecnico_refrigeracao eletricista_auto tecnico_bancario atuario contador economista corretor_seguros dublador fotografo tatuador curador_museu designer cineasta ator_teatro dj_festa duble_corpo palhaco_circo prof_dancinha mascote_estadio
    locutor tradutor jornalista redator publicitario locutor_carro_som cerimonialista suporte_ti instalador_internet engenheiro_software dev_games cientista_dados operador_drone advogado juiz promotor delegado defensor_publico analista_judiciario engenheiro_petrobobras engenheiro_civil arquiteto
    quimico biologo cientista astronauta meteorologista arqueologo professor professor_universitario prof_cursinho bibliotecario`),
  // ramos: também servem para emprego que não está na lista de cima
  r: ['Meio período', 'Serviços gerais', 'Construção', 'Comércio', 'Campo', 'Transporte', 'Gastronomia', 'Segurança', 'Moda', 'Saúde', 'Escritório', 'Serviço público', 'Forças Armadas', 'Aviação', 'Beleza', 'Indústria', 'Finanças', 'Artes', 'Comunicação', 'Tecnologia', 'Jurídico', 'Engenharia', 'Ciência', 'Educação'],
  p: w('BR PT US AR JP IT FR DE ES MX GB CA AO KR AU BO'),
  c: ['São Paulo', 'Rio de Janeiro', 'Belo Horizonte', 'Salvador', 'Recife', 'Fortaleza', 'Porto Alegre', 'Curitiba', 'Manaus', 'Belém', 'Goiânia', 'Florianópolis', 'Brasília', 'Natal', 'Campinas', 'Vitória', 'João Pessoa', 'Maceió', 'Cuiabá', 'Teresina', 'São Luís', 'Campo Grande', 'Aracaju', 'Londrina', 'Uberlândia', 'Santos', 'Niterói', 'Juiz de Fora', 'Ribeirão Preto', 'Feira de Santana', 'Caruaru', 'Petrolina', 'Blumenau', 'Joinville', 'Sobral', 'Itabuna', 'Pelotas', 'Macapá', 'Boa Vista', 'Porto Velho', 'Palmas', 'Rio Branco'],
  s: w('canto violao piano bateria danca desenho escrita fotografia atuacao programacao culinaria xadrez futebol luta natacao ingles espanhol japones marcenaria jardinagem'),
  d: w('rico famoso familia viajar doutor medico atleta artista ator politico casa amor topo empresa cem bondade aventura genio ob_podio'),
  a: w('namoro app casou prata ouro tres divorcio viuvez solteiro filho cinco gemeos adotivo neto cao gato estranho amigo'),
  x: w('craque hit novela fama canal reality eleito presidente realeza fortuna loteria falencia preso fuga mafia espiao espaco everest et recorde santo vilao viagens tatuagem circo palco centavo poder pais mochila invento quadro'),
  m: w('velhice dormindo coracao cabeca pulmao rins cancer acucar memoria virus transito casa azeitona raio aventura cirurgia espaco cem cedo outra')
};
// onde começa a faixa de cada letra (há folga no fim de cada uma)
X.BASE = { j: 0, r: 400, p: 450, c: 520, s: 650, d: 700, a: 740, x: 790, m: 880 };

// AS OITO CAPAS
X.CAPAS = [
  { k: 'r', i: '💼', n: 'Ofícios', s: 'Os ramos em que você já trabalhou', cor: '#e8743b' },
  { k: 'p', i: '🛂', n: 'Passaporte', s: 'Os países em que você já morou', cor: '#2f7dd1' },
  { k: 'c', i: '🏙️', n: 'Cidades', s: 'Os endereços no Brasil', cor: '#2f9e6b' },
  { k: 's', i: '🖐️', n: 'Mãos', s: 'O que elas já aprenderam', cor: '#8a5cd6' },
  { k: 'a', i: '💘', n: 'Amores', s: 'Gente, bichos e um lado da cama', cor: '#d6457a' },
  { k: 'd', i: '🌠', n: 'Sonhos', s: 'Só os que deram certo', cor: '#4657b8' },
  { k: 'x', i: '🎢', n: 'Fora da curva', s: 'O que não estava no plano', cor: '#c28a00' },
  { k: 'm', i: '🕯️', n: 'Finais', s: 'Como acabou, até agora', cor: '#5f6b7a' }
];
X.F = {
  r: [
    ['🍟', 'Meio período', 'O boné é da empresa. O cabelo amassado é seu.', 'passou por um emprego de meio período'],
    ['🧹', 'Serviços gerais', 'Sem essa turma, a cidade para na terça.', 'trabalhou com serviços gerais'],
    ['🧱', 'Construção', 'Prumo, marmita e um rádio em cima do tijolo.', 'trabalhou em obra'],
    ['🏷️', 'Comércio', '“Só estou dando uma olhadinha.”', 'trabalhou no comércio'],
    ['🌾', 'Campo', 'Quem manda aqui é a chuva.', 'trabalhou no campo'],
    ['🚚', 'Transporte', 'O caminho mais curto está em obras.', 'ganhou a vida dirigindo'],
    ['🍳', 'Gastronomia', 'Quem serve o almoço almoça às quatro.', 'trabalhou com comida'],
    ['🔦', 'Segurança', 'Passa a noite olhando o que não acontece.', 'trabalhou com segurança'],
    ['🧵', 'Moda', 'Aperta, mas cai bem.', 'trabalhou com moda'],
    ['🩺', 'Saúde', 'A letra piora com a experiência.', 'trabalhou com saúde'],
    ['📎', 'Escritório', 'Esta figurinha podia ter sido um e-mail.', 'trabalhou em escritório'],
    ['🏛️', 'Serviço público', 'Falta um carimbo. Sempre falta.', 'entrou para o serviço público'],
    ['🎖️', 'Forças Armadas', 'Cama esticada, botina brilhando, cinco da manhã.', 'entrou para as Forças Armadas'],
    ['✈️', 'Aviação', 'O escritório treme um pouco na decolagem.', 'trabalhou com aviões'],
    ['💇', 'Beleza', 'Sabe os segredos de metade do bairro.', 'trabalhou com beleza'],
    ['🏭', 'Indústria', 'O apito manda mais que o gerente.', 'trabalhou na indústria'],
    ['🧮', 'Finanças', 'O dinheiro é dos outros. A dor de cabeça fica.', 'trabalhou com finanças'],
    ['🎭', 'Artes', 'A família pergunta quando começa o trabalho de verdade.', 'viveu de arte'],
    ['📰', 'Comunicação', 'Era para ontem, e o cliente ainda não sabe o quê.', 'trabalhou com comunicação'],
    ['🔌', 'Tecnologia', 'Já tentou desligar e ligar de novo?', 'trabalhou com tecnologia'],
    ['⚖️', 'Jurídico', 'A resposta é “depende”.', 'trabalhou com leis'],
    ['📐', 'Engenharia', 'Calcula quanto aguenta e torce para ninguém testar.', 'trabalhou com engenharia'],
    ['🔬', 'Ciência', 'Descobre uma coisa e perde três verbas.', 'fez ciência'],
    ['🍎', 'Educação', 'Quem faltou vai perguntar se cai na prova.', 'trabalhou com educação']
  ],
  p: [
    ['🦜', 'Brasil', 'O café é de graça e a conversa demora.', 'morou no Brasil'],
    ['⛵', 'Portugal', 'A língua é a sua. Quase.', 'morou em Portugal'],
    ['🗽', 'Estados Unidos', 'Tudo vem em tamanho grande, até a conta.', 'morou nos Estados Unidos'],
    ['🧉', 'Argentina', 'O mate roda e a discussão também.', 'morou na Argentina'],
    ['🍣', 'Japão', 'O trem chega antes da sua desculpa.', 'morou no Japão'],
    ['🍕', 'Itália', 'As mãos falam. As outras mãos respondem.', 'morou na Itália'],
    ['🥐', 'França', 'O pão vai embaixo do braço, sem embrulho.', 'morou na França'],
    ['🥨', 'Alemanha', 'Furar parede no domingo, nem pensar.', 'morou na Alemanha'],
    ['🥘', 'Espanha', 'Jantar às dez é cedo.', 'morou na Espanha'],
    ['🌮', 'México', '“Quase não arde”, disseram.', 'morou no México'],
    ['💂', 'Reino Unido', 'Tem fila até para reclamar da fila.', 'morou no Reino Unido'],
    ['🍁', 'Canadá', 'Pedem desculpa até para o alce.', 'morou no Canadá'],
    ['🪘', 'Angola', 'A sua língua, com outra ginga.', 'morou em Angola'],
    ['🍜', 'Coreia do Sul', 'Tire o sapato. Agora confira a meia.', 'morou na Coreia do Sul'],
    ['🦘', 'Austrália', 'O bicho do quintal tem mais músculo que você.', 'morou na Austrália'],
    ['🏰', 'Reino da Bobônia', 'Um reino pequeno, com uma coroa grande demais.', 'morou no Reino da Bobônia']
  ],
  c: ['A garoa tem hora marcada. O trânsito, também.', 'Todo mundo jura que mora perto da praia.', 'É “logo ali”, depois de três morros.', 'A ladeira sobe cantando.', 'As pontes ganham dos rios por pouco.', 'O vento leva o boné antes do meio-dia.', 'O pôr do sol é assunto de família.', 'As quatro estações, antes do almoço.', 'Tem um teatro de ópera no meio da floresta.', 'A chuva da tarde é pontual.', 'Pequi no prato. Cuidado ao morder.', 'Uma ponte, e todos os carros em cima dela.', 'O endereço parece uma senha.', 'Tem duna, tem jangada e ninguém acha o Papai Noel.', 'É interior até alguém dizer que é.', 'É uma ilha e quase não comenta.', 'O sol passa aqui primeiro.', 'O mar parece retocado.', 'Até a sombra procura uma sombra.', 'Dois rios em volta e o sol em cima.', 'Azulejo por fora, reggae por dentro.', 'Arara no fio de luz, tereré na calçada.', 'O estado é pequeno, o caranguejo não.', 'Nome de inglesa, terra vermelha no sapato.', 'Todo caminhão passa. O queijo fica.', 'Os prédios da praia têm uma leve inclinação.', 'Dizem que o melhor é a vista para a cidade da frente.', 'Mineira com sotaque de praia.', 'O chope chega antes de você sentar.', 'Todas as estradas resolveram se encontrar aqui.', 'O São João de junho termina em julho.', 'Uva no sertão, e o rio achando normal.', 'Aqui, outubro dura bastante.', 'Chove, dança-se, chove.', 'Um eclipse passou por aqui e ajudou a ciência.', 'O cacau já mandou em tudo.', 'O doce é sério, e o frio também.', 'A linha do Equador corta a cidade, e o jogo continua.', 'As ruas abrem em leque.', 'A ferrovia desistiu. A cidade, não.', 'É mais nova que a sua tia.', 'Existe, sim, e tem foto.'],
  s: [
    ['🎤', 'Canto', 'O chuveiro já é uma plateia.', 'aprendeu a cantar'],
    ['🎸', 'Violão', 'Todo churrasco tem um. Toca sempre a mesma.', 'aprendeu violão'],
    ['🎼', 'Piano', 'Oitenta e oito teclas e um vizinho de baixo.', 'aprendeu piano'],
    ['🥁', 'Bateria', 'O prédio votou contra.', 'aprendeu bateria'],
    ['💃', 'Dança', 'Dois pra lá, dois pra cá, um no pé do outro.', 'aprendeu a dançar'],
    ['✏️', 'Desenho', 'Mãos nos bolsos: assim ninguém precisa desenhar mão.', 'aprendeu a desenhar'],
    ['✍️', 'Escrita', 'Começa com um caderno e uma dor de cotovelo.', 'aprendeu a escrever de verdade'],
    ['📷', 'Fotografia', 'Mais uma, que alguém piscou.', 'aprendeu a fotografar'],
    ['🎭', 'Atuação', 'Chorar é fácil. Difícil é parar na hora.', 'aprendeu a atuar'],
    ['⌨️', 'Programação', 'Funciona. Ninguém mexe.', 'aprendeu a programar'],
    ['🍲', 'Culinária', '“Uma pitada” é quanto, exatamente?', 'aprendeu a cozinhar'],
    ['♟️', 'Xadrez', 'O cavalo anda em L e ninguém pergunta.', 'aprendeu xadrez'],
    ['⚽', 'Futebol', 'O joelho manda lembranças depois dos trinta.', 'aprendeu a jogar bola direito'],
    ['🥋', 'Artes marciais', 'Primeiro se aprende a cair.', 'aprendeu a lutar'],
    ['🏊', 'Natação', 'Respira do lado certo. Do outro lado certo.', 'aprendeu a nadar direito'],
    ['🫖', 'Inglês', 'O livro está sobre a mesa. E agora?', 'aprendeu inglês'],
    ['🌶️', 'Espanhol', 'Portunhol não vale.', 'aprendeu espanhol'],
    ['🎏', 'Japonês', 'Três alfabetos, e você reclamando da crase.', 'aprendeu japonês'],
    ['🪚', 'Marcenaria', 'Meça duas vezes, corte uma, compre outra tábua.', 'aprendeu marcenaria'],
    ['🪴', 'Jardinagem', 'Água demais também é um problema.', 'aprendeu a cuidar de planta']
  ],
  a: [
    ['💘', 'Primeiro amor', 'A mão sua antes de chegar na outra mão.', 'namorou'],
    ['🔥', 'Deu match', 'A foto era de alguns verões atrás.', 'namorou alguém do Bobinder'],
    ['💒', 'Casamento', 'O andar de baixo do bolo é de isopor.', 'casou'],
    ['🥈', 'Bodas de prata', 'O mesmo lado da cama, por muito tempo.', 'chegou às bodas de prata'],
    ['🥇', 'Bodas de ouro', 'Dois óculos perdidos na mesma casa.', 'chegou às bodas de ouro'],
    ['💍', 'Terceiro casamento', 'Os convidados já sabem onde fica o banheiro.', 'casou três vezes'],
    ['📄', 'Divórcio', 'Quem fica com a panela de pressão?', ''],
    ['🌧️', 'Viuvez', 'Sobra um lado inteiro da cama.', ''],
    ['🧍', 'Solteirice', 'O controle remoto nunca teve oposição.', 'chegou aos 60 sem namorar ninguém'],
    ['👶', 'Um filho', 'Dormir passa a ser uma lembrança.', 'teve filhos'],
    ['🚐', 'Casa cheia', 'O carro comum já não resolve.', 'teve cinco filhos'],
    ['👯', 'Gêmeos', 'Chegou. Espera, tem mais.', ''],
    ['🧸', 'Adoção', 'Já chegou com opinião sobre o jantar.', 'adotou uma criança'],
    ['🍬', 'Um neto', 'Pode tudo, e a culpa é sua.', 'teve netos'],
    ['🐶', 'Cachorro', 'Late para o carteiro e para o próprio rabo.', 'teve cachorro'],
    ['🐱', 'Gato', 'O sofá era seu.', 'teve gato'],
    ['🦚', 'Bicho sem explicação', 'O síndico foi reler o regulamento.', 'teve um bicho que assustasse o síndico'],
    ['🤝', 'Melhor amizade', 'Sabe demais para ser dispensada.', '']
  ],
  d: [
    ['💰', 'Dinheiro', 'Seis zeros e a mesma marmita.', 'realizou o sonho de enriquecer'],
    ['🌟', 'Fama', 'Padaria de pijama, nunca mais.', 'realizou o sonho da fama'],
    ['👨‍👩‍👧‍👦', 'Família grande', 'Uma mesa só já não resolve.', 'realizou o sonho da família grande'],
    ['🌍', 'O mundo', 'A geladeira sumiu embaixo dos ímãs.', 'realizou o sonho de conhecer o mundo'],
    ['📜', 'Doutorado', 'Ninguém mais pergunta “e a tese?”.', 'realizou o sonho do doutorado'],
    ['🩺', 'Jaleco', 'A família inteira manda foto de mancha.', 'realizou o sonho da medicina'],
    ['🥅', 'Gramado', 'O hino, a grama, a mãe na arquibancada.', 'realizou o sonho de jogar bola'],
    ['🎙️', 'Palco', 'O refrão gruda até em quem não gosta.', 'realizou o sonho da música'],
    ['🎬', 'Tela', 'A vizinha jura que viu você na novela. E viu.', 'realizou o sonho de aparecer na tela'],
    ['🗳️', 'Urna', 'Santinho com a sua cara na calçada.', 'realizou o sonho de ganhar uma eleição'],
    ['🏡', 'Casa quitada', 'A última parcela dá vontade de emoldurar.', 'realizou o sonho da casa quitada'],
    ['❤️', 'Amor da vida', 'Divide a pia e não desiste.', 'realizou o sonho do amor da vida'],
    ['🪜', 'Topo', 'Da sala do fundo se vê o estacionamento inteiro.', 'realizou o sonho de chegar ao topo'],
    ['🏪', 'Negócio próprio', 'O cafezinho agora é por sua conta.', 'realizou o sonho do negócio próprio'],
    ['💯', 'Cem anos', 'O bolo não comporta as velas.', 'realizou o sonho dos cem anos'],
    ['😇', 'Bondade', 'Empresta o guarda-chuva já sabendo.', 'realizou o sonho de ser boa'],
    ['🧗', 'Aventura', 'A mãe só soube depois.', 'realizou o sonho da aventura'],
    ['🧠', 'Gênio', 'Reclamou do gabarito e tinha razão.', 'realizou o sonho de ser um gênio'],
    ['🏅', 'Pódio', 'O degrau é baixinho. O caminho até ele, nem tanto.', 'realizou o sonho do pódio']
  ],
  x: [
    ['⚽', 'Futebol de verdade', 'Chuteira, contrato e o joelho no seguro.', 'jogou futebol profissional'],
    ['🎵', 'Um hit', 'Toca no casamento, no posto e na sua cabeça.', 'emplacou uma música'],
    ['📺', 'Protagonista', 'Morre no capítulo 40 e volta como gêmea.', 'protagonizou uma novela'],
    ['🌟', 'Fama', 'Óculos escuros no corredor do arroz.', 'ficou famosa'],
    ['📹', 'Canal de sucesso', 'Ativa o sininho? Por favor?', 'fez um canal dar certo'],
    ['👁️', 'Reality', 'Piscina, câmeras e votação na terça.', 'entrou no Bobo Brother Brasil'],
    ['🗳️', 'Mandato', 'Prometeu a ponte. Faltou o rio.', 'ganhou uma eleição'],
    ['🏛️', 'Presidência', 'A faixa pinica.', 'chegou à Presidência'],
    ['👑', 'Coroa', 'Escorrega quando você espirra.', ''],
    ['💎', 'Fortuna', 'Os zeros não cabem no extrato.', 'juntou cem milhões'],
    ['🍀', 'Mega-Bobo', 'Primos novos aparecem no mesmo dia.', ''],
    ['📉', 'Nome sujo', 'O telefone toca, e é sempre alguém muito simpático.', ''],
    ['⛓️', 'Cadeia', 'Banho de sol com hora marcada.', ''],
    ['🥄', 'Fuga', 'Uma colher e muita paciência.', ''],
    ['🕴️', 'A Família', 'Um anel para beijar e muita coisa para não ver.', ''],
    ['🕶️', 'Agente secreto', 'Se perguntarem, você vende seguros.', ''],
    ['🚀', 'Espaço', 'Sem gravidade e sem farofa.', 'foi ao espaço'],
    ['🏔️', 'Topo do mundo', 'Tanto esforço, e a foto sai com o nariz congelado.', 'subiu o Everest'],
    ['🛸', 'Abdução', 'Eles só queriam mostrar o biscoito.', ''],
    ['🏆', 'Recorde mundial', 'Alguém de colete conferiu com a fita métrica.', 'bateu um recorde mundial'],
    ['😇', 'Auréola', 'Até o pombo da praça cumprimenta.', ''],
    ['😈', 'Vilania', 'A risada ecoa mesmo em quitinete.', ''],
    ['🧳', 'Mala pronta', 'O chinelo conhece mais aeroportos que muita gente.', 'fez dez viagens'],
    ['🐉', 'Pele de galeria', 'Uma delas era para ser um golfinho.', 'fez cinco tatuagens'],
    ['🎪', 'Lona', 'O endereço muda toda semana. Os vizinhos vão junto.', 'foi embora com o circo'],
    ['🎙️', 'Microfone aberto', 'A primeira risada é sempre a do garçom.', 'contou piada num palco'],
    ['🪙', 'O Último Centavo', 'Oito perguntas, uma moeda e a mão gelada.', 'acertou as oito perguntas de “O Último Centavo”'],
    ['🦸', 'Poder inútil', 'Serve para uma coisa só. Uma vez.', ''],
    ['🏳️', 'País próprio', 'A fronteira fica entre o tanque e o varal.', 'fundou um país'],
    ['🎒', 'Mochila', 'Voltou com areia de onde não tem praia.', 'voltou de uma aventura'],
    ['🪛', 'Cedo demais', 'O mundo riu. Anos depois, pediu uma.', ''],
    ['🖼️', 'Quadro na parede', 'Combinou com o sofá de alguém.', 'vendeu um quadro']
  ],
  m: [
    ['🌙', 'Velhice', 'A vela foi até o fim.'], ['😴', 'Dormindo', 'Boa noite, e só.'], ['❤️', 'Coração', 'Ele trabalhou sem férias.'], ['🧠', 'Cabeça', 'Rápido demais para um bilhete.'],
    ['🫁', 'Pulmões', 'Começou com uma friagem e uma teimosia.'], ['💧', 'Rins', 'Muito café, pouca água.'], ['🎗️', 'Câncer', 'Uma briga comprida, de cabeça erguida.'], ['🍬', 'Diabetes', 'A sobremesa mandou a conta.'],
    ['🍂', 'Aos poucos', 'Foi embora devagar, folha por folha.'], ['🦟', 'Mosquito ou vírus', 'Pequeno demais para levar a culpa.'], ['🚗', 'Trânsito', 'Era logo ali.'], ['🧼', 'Em casa', 'O tapete do banheiro nunca foi de confiança.'],
    ['🫒', 'Azeitona', 'Tinha caroço.'], ['⚡', 'Raio', 'Uma chance em um milhão, com o seu nome.'], ['🪂', 'Aventura', 'Lá de cima parecia uma boa ideia.'], ['🏥', 'Cirurgia', 'Era só um procedimento.'],
    ['🛰️', 'Fora da Terra', 'O socorro chegaria em sete meses.'], ['🎂', 'Depois dos cem', 'Os médicos foram antes.'], ['🕯️', 'Cedo demais', 'Faltou muita coisa.'], ['🌫️', 'Causa rara', 'Nem o plantão sabia escrever.']
  ]
};
X.F.c = X.COD.c.map((n, i) => ['', n, X.F.c[i], '']);
X.REG = { Norte: '🌳', Nordeste: '🌵', 'Centro-Oeste': '🦜', Sudeste: '🏙️', Sul: '🧉' };

// A LINHA DE CADA VIDA NA PRATELEIRA: "Cuidou de gente e morreu rico sem avisar ninguém."
// r = a vida (veja CL.le em vidas.js); g(m, f) concorda com a pessoa
X.FEZ = {
  r: [['Viveu de meio período em meio período', 'Teve crachá provisório a vida toda'], ['Manteve o mundo funcionando', 'Tinha a chave de tudo'], ['Levantou parede para os outros', 'Entendia de cimento'], ['Vendeu de tudo', 'Perguntou “posso ajudar?” até o fim'], ['Trabalhou na terra', 'Acordou antes do galo'], ['Rodou muito', 'Conhecia todos os atalhos'], ['Alimentou meio mundo', 'Comeu em pé quase sempre'], ['Tomou conta de todo mundo', 'Passou muita noite de olho aberto'], ['Vestiu os outros', 'Reparava na barra da calça alheia'], ['Cuidou de gente', 'Viu a sala de espera pelo lado de dentro'], ['Respondeu e-mails', 'Sobreviveu a muitas reuniões'], ['Serviu ao público', 'Gastou um carimbo inteiro'], ['Bateu continência', 'Dormiu em beliche depois de adult{o}'], ['Viveu entre aviões', 'Achava turbulência normal'], ['Deixou o bairro mais bonito', 'Ouviu os segredos de meio bairro'], ['Consertou o que dava', 'Entendia mais de máquina que de gente'], ['Contou o dinheiro dos outros', 'Fez conta para todo mundo'], ['Viveu de arte', 'Fez arte com ou sem almoço'], ['Viveu de palavras', 'Falou para muita gente'], ['Reiniciou tudo o que viu pela frente', 'Se dava bem com computador'], ['Discutiu por profissão', 'Respondeu “depende” a vida toda'], ['Calculou tudo duas vezes', 'Projetou coisas que ficaram de pé'], ['Fez ciência com pouca verba', 'Perguntou “por quê?” até o fim'], ['Ensinou muita gente', 'Corrigiu prova no domingo']],
  x: { presidente: 'Governou o país', realeza: 'Usou coroa', espaco: 'Foi ao espaço', craque: 'Jogou bola de verdade', novela: 'Fez novela', hit: 'Emplacou uma música', eleito: 'Ganhou eleição', espiao: 'Dizia que vendia seguros', mafia: 'Beijou um anel que não devia', reality: 'Morou numa casa cheia de câmeras', canal: 'Pediu like a vida inteira', everest: 'Subiu o Everest', recorde: 'Entrou no livro dos recordes', fuga: 'Fugiu da cadeia', et: 'Conheceu uma nave por dentro', preso: 'Viu o sol nascer quadrado', centavo: 'Acertou as oito perguntas', pais: 'Fundou um país no quintal', invento: 'Inventou antes da hora', circo: 'Foi embora com o circo' },
  nada: ['Nunca bateu ponto', 'Não teve patrão'], crianca: ['Mal deu tempo de escolher profissão'],
  pouco: ['Viveu do jeito que deu', 'Passou por aqui', 'Não deixou currículo', 'Fez o que tinha para fazer']
};
const S = {
  canto: 'cantava no banho para o prédio todo', violao: 'tocava violão sem ninguém pedir', piano: 'tinha um piano e um vizinho paciente', bateria: 'tocava bateria, segundo o prédio inteiro', danca: 'não perdia um baile', desenho: 'desenhava na toalha de papel', escrita: 'deixou gavetas cheias de papel', fotografia: 'nunca apareceu nas próprias fotos', atuacao: 'chorava quando queria', programacao: 'falava sozinh{o} com o computador', culinaria: 'cozinhava como ninguém', xadrez: 'não perdia no xadrez', futebol: 'batia bem na bola', luta: 'sabia cair', natacao: 'nadava melhor do que andava', ingles: 'xingava em inglês', espanhol: 'reclamava em espanhol', japones: 'sonhava em japonês', marcenaria: 'fez as próprias cadeiras', jardinagem: 'conversava com as plantas'
};
// [condição, frases]; a primeira que servir e ainda não tiver saído na prateleira ganha. As mais raras vêm antes
X.FIM = [
  [r => r.m === 'azeitona', () => ['perdeu para uma azeitona']],
  [r => r.m === 'raio', () => ['foi escolhid{o} por um raio']],
  [r => r.m === 'aventura', () => ['quis ver de cima', 'pulou assim mesmo']],
  [r => r.m === 'espaco', () => ['ficou por lá']],
  [r => r.m === 'casa', () => ['escorregou no final', 'confiou no tapete do banheiro']],
  [r => r.a >= 100, () => ['passou dos cem só para conferir', 'viu os médicos irem antes']],
  [r => r.w >= 1e8, () => ['morreu com mais zeros que visitas', 'deixou uma fortuna e uma briga']],
  [r => r.w < 0, () => ['deixou boletos de herança', 'saiu devendo até o cafezinho']],
  [r => r.cas >= 3, r => [`casou ${r.cas} vezes, todas para sempre`]],
  [r => r.kids >= 4, r => [`criou ${r.kids} filhos e nunca mais achou uma tesoura`, `teve ${r.kids} filhos e nenhum silêncio`]],
  [r => r.tem.loteria, () => ['descobriu primos no dia do prêmio']],
  [r => r.fam >= 5, () => ['nunca mais comprou pão em paz', 'morreu dando autógrafo']],
  [r => r.a < 30, () => ['foi cedo', 'tinha pressa']],
  [r => r.sonho, () => ['fez o que tinha prometido', 'realizou o que disse que ia realizar']],
  [r => r.tem.santo, () => ['não fez um inimigo', 'devolveu até o que não pegou', 'cumprimentava todo mundo pelo nome']],
  [r => r.tem.vilao, () => ['não deixou saudade em todo mundo', 'ria sozinh{o} na janela']],
  [r => r.mao, r => [S[r.mao]]],
  [r => r.fora, r => [`foi morrer longe, ${r.emFim}`]],
  [r => r.tem.divorcio && r.cas < 3, () => ['perdeu a panela de pressão no divórcio']],
  [r => r.tem.ouro, () => ['dormiu cinquenta anos do mesmo lado da cama']],
  [r => r.w >= 1e6, () => ['morreu ric{o} sem avisar ninguém', 'deixou dinheiro no banco e a senha na cabeça', 'tinha mais do que dizia', 'pechinchou até o último dia, sem precisar', 'guardou bem guardado']],
  [r => r.cas === 0 && r.a >= 60 && !r.pc, () => ['nunca dividiu o controle remoto', 'dormiu no meio da cama', 'nunca precisou esconder o chocolate']],
  [r => r.fixo && r.a >= 50, r => [`nunca saiu ${r.deCid}`, `achava que nada prestava fora ${r.deCid}`]],
  [r => r.tem.estranho, () => ['dividiu a casa com um bicho sem explicação']],
  [r => r.cas === 1 && !r.kids && !r.pc, () => ['dividiu a pia com uma pessoa só']],
  [r => r.kids > 0, r => [r.kids === 1 ? 'deixou um filho com a mesma teimosia' : `deixou ${r.kids} filhos com a mesma teimosia`]],
  [r => r.a >= 88, () => ['foi a mais velórios do que gostaria', 'reclamou de tudo com saúde']],
  [() => true, () => ['deixou um pote sem tampa', 'guardou sacola dentro de sacola', 'deixou saudade e um guarda-chuva', 'nunca devolveu um livro', 'deu pouco trabalho', 'levou uma receita embora', 'chegava sempre dez minutos antes', 'deixou uma gaveta que ninguém abriu']]
];

// O CONVITE (uma linha, no começo da vida) E O RECONHECIMENTO
X.CONVITE = [
  (n, v) => `Nenhuma das suas ${n} vidas ${v}. É só um comentário.`,
  (n, v) => `Você já viveu ${n} vidas, e nenhuma ${v}.`,
  (n, v) => `Já foram ${n} vidas. Nenhuma ${v}, e tudo bem.`,
  (n, v) => `No álbum das suas vidas sobrou um espaço: ali, ninguém ${v}.`,
  (n, v) => `Em ${n} vidas coube muita coisa. Só que nenhuma ${v}.`,
  (n, v) => `Se faltar ideia: das suas ${n} vidas, nenhuma ${v}.`
];
X.ACONTECEU = [
  (n, v) => `Pronto: uma das suas vidas ${v}. Foi a ${n}ª.`,
  (n, v) => `${n} vidas depois, uma delas ${v}. É esta.`,
  (n, v) => `Tinha um espaço vazio no seu álbum. Esta vida ${v}, e ele fechou.`,
  (n, v) => `Das suas ${n} vidas, esta é a primeira que ${v}.`,
  (n, v) => `Lembra do comentário do começo? Pois esta vida ${v}.`
];
// quem nasce num lugar inédito já nasce com a linha pronta
X.ESTREIA = [
  (n, em) => `É a primeira das suas ${n} vidas que começa ${em}.`,
  (n, em) => `Você nunca tinha nascido ${em}. Demorou ${n} vidas.`,
  (n, em) => `${n} vidas, e só agora uma delas nasce ${em}.`
];

// HÁBITOS: o que você faz em todas as vidas. sim = fez, o resto das opções = teve a chance e não fez
X.HAB = {
  d: { ev: { a_carteira: [0, 3, 5, 7], k_achou_carteira: [0], pt_perdido_achado: [0, 1] } },
  g: { ev: { a_golpe_pix: [0], fz_loja_falsa: [0], a_golpe_link: [0], a_piramide: [0], cr_bilhete: [0], a_falso_sequestro: [1] } },
  p: { ev: { a_pato: [0] } },
  e: { ev: { a_checkup: [0, 1] } },
  m: { ev: { a_emprestimo_amigo: [0, 1], rl_amigo_some_volta: [0] } },
  f: { ev: { rl_amigo_mudanca: [1] } },
  h: { ev: { rl_heranca_briga: [0], md_partilha: [0, 2] } },
  v: { ev: { a_vizinho_festa: [0, 1, 2], pt_vizinho_latido: [2] } },
  z: { ev: { a_fake_news_tia: [0], rl_grupo_familia: [0], a_motorista_app: [1] } },
  a: { ev: { a_academia: [0], hol_rev_metas: [0] } },
  c: { ev: { bl_recup: [2] } },
  t: { ev: { a_promo_passagem: [0, 1], tr_cruzeiro: [0] } },
  l: { ev: { a_bolao: [0], hol_copa_bolao: [0, 1, 2] } },
  // contados no fim da vida: bichos que você teve e mandou embora; coisas que começou a aprender e deixou pela metade
  b: {}, q: {}
};
const vz = n => (n === 1 ? '1 vez' : n + ' vezes');
// [capa preferida, hábito, mínimo de chances, nunca, sempre, às vezes]: N vidas, s = fez, t = chances
X.FRASES = [
  ['a', 'b', 3, (N, s, t) => `Em ${N} vidas, você teve ${t} bichos e nunca mandou nenhum embora.`, (N, s, t) => `Em ${N} vidas, você teve ${t} bichos e deu todos. Eles se falam.`, (N, s, t) => `Em ${N} vidas, você teve ${t} bichos e mandou ${s} embora. Os outros souberam.`],
  ['x', 'd', 3, (N, s, t) => `Em ${N} vidas, você achou ${t} coisas perdidas e não devolveu nenhuma.`, (N, s, t) => `Em ${N} vidas, você achou ${t} coisas perdidas e devolveu todas. Ninguém estava olhando.`, (N, s, t) => `Em ${N} vidas, você achou ${t} coisas perdidas e devolveu ${s}. Depende do dia.`],
  ['x', 'g', 4, (N, s, t) => `Em ${N} vidas, tentaram lhe dar ${t} golpes. Você não caiu em nenhum, nem no bem escrito.`, (N, s, t) => `Em ${N} vidas, tentaram lhe dar ${t} golpes, e você caiu em todos. Eles têm o seu número anotado.`, (N, s, t) => `Em ${N} vidas, tentaram lhe dar ${t} golpes. Você caiu em ${s} e contou isso para menos gente.`],
  ['x', 'p', 2, (N, s, t) => `Em ${N} vidas, você encontrou o pato ${vz(t)} e nunca correu. Ele respeita.`, (N, s, t) => `Em ${N} vidas, você encontrou o pato ${vz(t)} e correu em todas. O pato conta isso para os outros.`, (N, s, t) => `Em ${N} vidas, você encontrou o pato ${vz(t)} e correu ${s === 1 ? 'só uma' : 'em ' + s}. Está melhorando.`],
  ['m', 'e', 3, (N, s, t) => `Em ${N} vidas, o médico pediu exames ${vz(t)}. Ficou para o ano que vem em todas.`, (N, s, t) => `Em ${N} vidas, o médico pediu exames ${vz(t)}, e você fez todos. Mesmo assim, olha só.`, (N, s, t) => `Em ${N} vidas, o médico pediu exames ${vz(t)}, e você fez ${s}. Os outros ficaram para o ano que vem.`],
  ['d', 'a', 3, (N, s, t) => `Em ${N} vidas, você teve ${t} chances de prometer que ia para a academia e nunca mentiu.`, (N, s, t) => `Em ${N} vidas, você prometeu academia ${vz(t)}. A academia agradece, principalmente em fevereiro.`, (N, s, t) => `Em ${N} vidas, você prometeu academia ${vz(s)}. O sonho dela é que você apareça.`],
  ['a', 'm', 3, (N, s, t) => `Em ${N} vidas, pediram dinheiro emprestado ${vz(t)}, e você sempre arrumou um jeito de não ter.`, (N, s, t) => `Em ${N} vidas, pediram dinheiro emprestado ${vz(t)}, e você nunca disse não. Procure nos bolsos deles.`, (N, s, t) => `Em ${N} vidas, você emprestou dinheiro ${vz(s)}. Lembra de todas.`],
  ['a', 'f', 2, (N, s, t) => `Em ${N} vidas, chamaram você para carregar mudança ${vz(t)}, e você foi em todas. A sua lombar também lembra.`, (N, s, t) => `Em ${N} vidas, chamaram você para carregar mudança ${vz(t)}. Em todas, você tinha um compromisso.`, (N, s, t) => `Em ${N} vidas, você fugiu de ${s} mudanças. Alguém carregou aquela geladeira.`],
  ['r', 'l', 3, (N, s, t) => `Em ${N} vidas, você ficou fora de todos os ${t} bolões. O escritório sabe.`, (N, s, t) => `Em ${N} vidas, você entrou em todos os ${t} bolões. Foi por medo de o resto ganhar.`, (N, s, t) => `Em ${N} vidas, você entrou em ${s} de ${t} bolões e passou os outros torcendo contra.`],
  ['c', 'v', 3, (N, s, t) => `Em ${N} vidas, o vizinho fez barulho ${vz(t)}, e você nunca reclamou. Ele acha que você gosta.`, (N, s, t) => `Em ${N} vidas, o vizinho fez barulho ${vz(t)}, e você reclamou em todas. Em toda cidade, o vizinho é outro. Você, não.`, (N, s, t) => `Em ${N} vidas, você reclamou do vizinho ${vz(s)}. Nas outras, aumentou a televisão.`],
  ['c', 'h', 2, (N, s, t) => `Em ${N} vidas, teve ${t} partilhas de herança, e você brigou em todas.`, (N, s, t) => `Em ${N} vidas, teve ${t} partilhas de herança, e você abriu mão em todas. Ficou com a panela.`, (N, s, t) => `Em ${N} vidas, você brigou por herança ${vz(t - s)}. Nas outras, deixou passar e comentou depois.`],
  ['p', 't', 3, (N, s, t) => `Em ${N} vidas, você deixou passar ${t} passagens em promoção. O mundo continua lá, esperando.`, (N, s, t) => `Em ${N} vidas, você nunca recusou uma passagem em promoção. Foram ${t}, todas com escala.`, (N, s, t) => `Em ${N} vidas, você aproveitou ${s} de ${t} passagens em promoção. Lembra mais das que perdeu.`],
  ['s', 'c', 3, (N, s, t) => `Em ${N} vidas, você ficou de recuperação ${vz(t)} e nunca colou.`, (N, s, t) => `Em ${N} vidas, você ficou de recuperação ${vz(t)} e colou em todas. Isso também é uma habilidade.`, (N, s, t) => `Em ${N} vidas, você colou na recuperação ${vz(s)}. Nas outras, sentou longe de quem sabia.`],
  ['s', 'q', 4, (N, s, t) => `Em ${N} vidas, você começou a aprender ${t} coisas e não largou nenhuma no meio.`, (N, s, t) => `Em ${N} vidas, você começou a aprender ${t} coisas e largou todas no meio. As aulas de abertura foram ótimas.`, (N, s, t) => `Em ${N} vidas, você começou a aprender ${t} coisas e largou ${s} no meio.`],
  ['m', 'z', 3, (N, s, t) => `Em ${N} vidas, você viu ${t} notícias falsas passarem e nunca discutiu. Dormiu melhor por isso.`, (N, s, t) => `Em ${N} vidas, você corrigiu ${t} notícias falsas, com fontes. O grupo da família tem outro grupo.`, (N, s, t) => `Em ${N} vidas, você corrigiu notícia falsa ${vz(s)}. O grupo da família segue igual.`]
];

// quem não tem hábito que baste ganha uma frase tirada dos registros: z = contas de todas as vidas (veja CL.contas)
X.CONTAS = {
  r: [z => z.ramo && z.ramo[1] >= 3 && `Das suas ${z.N} vidas, ${z.ramo[1]} passaram por ${X.F.r[z.ramo[0]][1]}. Alguma coisa ali chama você.`, z => `Em ${z.N} vidas, você teve ${z.emp} empregos. Em nenhum pediram essa experiência toda.`],
  p: [z => z.longe && `Das suas ${z.N} vidas, ${z.longe} ${z.longe === 1 ? 'acabou' : 'acabaram'} longe de onde ${z.longe === 1 ? 'começou' : 'começaram'}. As outras acharam que era longe.`, z => `Em ${z.N} vidas, você nunca morreu longe de onde nasceu. E olha que conhece o mundo.`],
  c: [z => z.fixo >= 2 && `Das suas ${z.N} vidas, ${z.fixo} nunca saíram da cidade em que nasceram. O mapa era maior.`, z => `Em ${z.N} vidas, você sempre arrumou um jeito de se mudar. As caixas agradecem o descanso.`],
  s: [z => z.maos && `Em ${z.N} vidas, as suas mãos aprenderam ${z.maos} coisas. Todas começaram com um desastre pequeno.`, z => `Em ${z.N} vidas, você ainda não terminou de aprender.`],
  a: [z => z.cas >= 2 && `Somando as suas ${z.N} vidas, você casou ${vz(z.cas)} e disse “até que a morte nos separe” em todas.`, z => `Em ${z.N} vidas, você teve ${z.filhos} filhos. Nenhum ligou hoje.`],
  d: [z => `Das suas ${z.N} vidas, ${z.sonhos} ${z.sonhos === 1 ? 'realizou' : 'realizaram'} o sonho. As outras tiveram bons motivos, e você era todos eles.`],
  x: [z => `Em ${z.N} vidas, você já foi um pouco de tudo. A vida simples, você deixou para a próxima. De novo.`],
  m: [z => `Somando as suas ${z.N} vidas, você já viveu ${z.anos} anos. Morreu ${vz(z.N)} e continua voltando.`]
};
// em cada 100 vidas simuladas, quantas tiveram cada figurinha (499 vidas, na ordem de X.F)
X.RARO = { r: [18, 24, 12, 13, 9.8, 12, 8.6, 9.8, 7.2, 6.6, 8.2, 2.6, 7.6, 6, 9.8, 10, 6.4, 13, 9.6, 0.8, 0.2, 0.2, 0.4, 0.4], p: [90, 5.2, 2.6, 5.6, 2.4, 3.8, 3, 3.6, 4.8, 4.2, 1.6, 2.8, 3, 3.2, 4.2, 3], c: [2.4, 3.4, 1.4, 3.6, 3, 2, 3.2, 3, 3.2, 4.6, 2.8, 4, 3, 3.6, 3.6, 3, 2.8, 3.4, 3, 2.6, 3.6, 3, 4.6, 3.2, 2.4, 2.6, 3, 3.2, 2.4, 3, 2.4, 5.2, 2, 4, 2.8, 3.2, 2.4, 4.4, 3, 4, 2.8, 4], s: [2.8, 2.6, 4, 2.4, 3.2, 5.8, 3, 2.6, 4.6, 2, 7.2, 2.6, 3.2, 3.4, 7.6, 9.8, 6.2, 3.8, 4, 3.8], a: [90, 0, 53, 43, 9.8, 0, 1.4, 22, 15, 40, 6.4, 6.4, 16, 18, 40, 46, 38, 7], d: [3.4, 0, 0.6, 1, 0, 0, 0, 0, 0, 0, 4.6, 2.8, 2.6, 0.6, 0, 2, 0, 1.8, 0], x: [1.6, 0, 0, 0.4, 0, 4, 2.2, 0, 0, 0.2, 0, 24, 12, 0, 2.4, 5.6, 0.2, 0, 0.4, 0.2, 24, 2.2, 0, 0, 12, 0, 0, 17, 0, 0, 0, 0], m: [15, 1, 9.2, 8.8, 20, 7.8, 9.4, 16, 6.2, 2.6, 0.8, 0.8, 1.2, 0.4, 0, 0, 0, 0, 0.8, 0.2] };
})();
