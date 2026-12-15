/* BoboLife — carreiras: meio período, sem escolaridade, nível médio, técnico e superior */
'use strict';
(function () {
const B = window.B;

/* =====================================================================
   MEIO PERÍODO (pt: true) — adolescentes 14-17 e estudantes
   ===================================================================== */

B.job({
  id: 'atendente_mcbobos', name: "Atendente do McBobo's", icon: '🍔', cat: 'Meio período',
  req: { edu: 0, int: 0, look: 0, minAge: 16 },
  ladder: [['Atendente de chapa', 9000], ['Atendente de caixa', 10000], ['Líder de turno', 12500]],
  stress: 2, pt: true, concurso: false, skill: 'culinaria',
  desc: 'Vai querer batata frita com esse sonho destruído?'
});

B.job({
  id: 'empacotador', name: 'Empacotador de supermercado', icon: '🛍️', cat: 'Meio período',
  req: { edu: 0, int: 0, look: 0, minAge: 15 },
  ladder: [['Empacotador', 8000], ['Empacotador veterano', 9000], ['Rei das sacolas', 10500]],
  stress: 1, pt: true, concurso: false,
  desc: 'Ovos sempre por cima. A não ser que você seja do mal.'
});

B.job({
  id: 'baba', name: 'Babá', icon: '🍼', cat: 'Meio período',
  req: { edu: 0, int: 20, look: 0, minAge: 14 },
  ladder: [['Babá do vizinho', 6000], ['Babá de confiança', 8000], ['Babá mais disputado do condomínio', 11000]],
  stress: 1, pt: true, concurso: false,
  desc: 'Ganhe dinheiro assistindo desenho com crianças que não são suas.'
});

B.job({
  id: 'passeador_caes', name: 'Passeador de cães', icon: '🐕', cat: 'Meio período',
  req: { edu: 0, int: 0, look: 0, minAge: 14 },
  ladder: [['Passeador de um cachorro só', 5000], ['Passeador de matilha', 8000], ['Encantador de cães do bairro', 11000]],
  stress: 0, pt: true, concurso: false,
  desc: 'Ser arrastado por seis labradores ao mesmo tempo conta como academia.'
});

B.job({
  id: 'panfleteiro', name: 'Panfleteiro', icon: '📄', cat: 'Meio período',
  req: { edu: 0, int: 0, look: 0, minAge: 14 },
  ladder: [['Panfleteiro de semáforo', 6000], ['Panfleteiro de shopping', 7000], ['Placa humana premium', 8500]],
  stress: 1, pt: true, concurso: false,
  desc: '"Compro ouro." "Empréstimo na hora." Distribua 2 mil papéis que vão direto pro chão.'
});

B.job({
  id: 'monitor_colonia', name: 'Monitor de colônia de férias', icon: '⛺', cat: 'Meio período',
  req: { edu: 0, int: 25, look: 0, minAge: 16 },
  ladder: [['Monitor auxiliar', 7000], ['Monitor', 8500], ['Coordenador de gincana', 10500]],
  stress: 2, pt: true, concurso: false, skill: 'natacao',
  desc: 'Ensinar 40 crianças movidas a açúcar a fazer pulseirinha de miçanga.'
});

B.job({
  id: 'vendedor_brigadeiro', name: 'Vendedor de brigadeiro', icon: '🍫', cat: 'Meio período', br: true,
  req: { edu: 0, int: 0, look: 0, minAge: 14 },
  ladder: [['Vendedor de brigadeiro no recreio', 4000], ['Brigadeireiro de porta de faculdade', 7000], ['Magnata do docinho gourmet', 12000]],
  stress: 0, pt: true, concurso: false, skill: 'culinaria',
  desc: 'Lucro de 300% por bolinha. Prejuízo de 100% quando você come o estoque.'
});

B.job({
  id: 'jovem_aprendiz', name: 'Jovem aprendiz', icon: '📎', cat: 'Meio período',
  req: { edu: 0, int: 25, look: 0, minAge: 14, maxAge: 24 },
  ladder: [['Jovem aprendiz', 9500], ['Jovem aprendiz veterano', 10500], ['Aprendiz promissor', 12000]],
  stress: 1, pt: true, concurso: false,
  desc: 'Tirar xerox, buscar café e descobrir, enfim, o que é uma "planilha".'
});

B.job({
  id: 'entregador_bike', name: 'Entregador de bike', icon: '🚲', cat: 'Meio período',
  req: { edu: 0, int: 0, look: 0, minAge: 16 },
  ladder: [['Entregador iniciante', 8000], ['Entregador de bike', 10000], ['Lenda do pedal', 13000]],
  stress: 2, pt: true, concurso: false,
  desc: 'Pedalar 40 km por dia pra entregar um açaí que derrete no caminho.'
});

B.job({
  id: 'salva_vidas', name: 'Salva-vidas de piscina', icon: '🛟', cat: 'Meio período',
  req: { edu: 0, int: 15, look: 10, minAge: 16 },
  ladder: [['Salva-vidas de clube', 8500], ['Salva-vidas chefe', 10500], ['Guardião da piscina olímpica', 13000]],
  stress: 1, pt: true, concurso: false, skill: 'natacao',
  desc: 'Sentar no sol de óculos escuros gritando "NÃO CORRE NA BORDA!".'
});

B.job({
  id: 'lavador_carro', name: 'Lavador de carro', icon: '🚿', cat: 'Meio período',
  req: { edu: 0, int: 0, look: 0, minAge: 15 },
  ladder: [['Lavador de carro', 7000], ['Especialista em cera', 8500], ['Mestre do polimento', 10000]],
  stress: 1, pt: true, concurso: false,
  desc: 'Deixar o carro dos outros brilhando enquanto você volta de ônibus.'
});

B.job({
  id: 'caixa_sorveteria', name: 'Caixa de sorveteria', icon: '🍦', cat: 'Meio período',
  req: { edu: 0, int: 15, look: 0, minAge: 15 },
  ladder: [['Caixa de sorveteria', 7500], ['Atendente de casquinha', 8500], ['Supervisor de sabores', 10000]],
  stress: 0, pt: true, concurso: false,
  desc: 'Prove o pistache. E o flocos. E o napolitano. Pronto: demitido.'
});

B.job({
  id: 'repositor', name: 'Repositor de estoque', icon: '📦', cat: 'Meio período',
  req: { edu: 0, int: 0, look: 0, minAge: 16 },
  ladder: [['Repositor', 8500], ['Repositor líder', 10000], ['Senhor do estoque', 11500]],
  stress: 1, pt: true, concurso: false,
  desc: 'Arrumar prateleiras que um cliente vai bagunçar em 4 segundos.'
});

B.job({
  id: 'recreador_festa', name: 'Recreador de festa infantil', icon: '🎈', cat: 'Meio período',
  req: { edu: 0, int: 0, look: 15, minAge: 16 },
  ladder: [['Ajudante de pula-pula', 6000], ['Recreador', 8500], ['Personagem fantasiado premium', 11500]],
  stress: 2, pt: true, concurso: false, skill: 'danca',
  desc: 'Dançar "Baby Tubarão" fantasiado de dinossauro em pleno janeiro.'
});

B.job({
  id: 'auxiliar_buffet', name: 'Auxiliar de buffet infantil', icon: '🧁', cat: 'Meio período',
  req: { edu: 0, int: 0, look: 0, minAge: 15 },
  ladder: [['Repositor de coxinha', 7000], ['Auxiliar de buffet', 8500], ['Chefe do salgadinho', 10000]],
  stress: 1, pt: true, concurso: false,
  desc: 'Desviar de crianças correndo com uma bandeja de coxinha. Proibido comer. Teoricamente.'
});

B.job({
  id: 'professor_particular', name: 'Professor particular', icon: '📝', cat: 'Meio período',
  req: { edu: 1, int: 60, look: 0, minAge: 16 },
  ladder: [['Explicador de matemática', 8000], ['Professor particular', 12000], ['Salvador da recuperação', 16000]],
  stress: 1, pt: true, concurso: false,
  desc: 'Explicar fração pela décima vez para um aluno que está no celular.'
});

B.job({
  id: 'estagiario', name: 'Estagiário', icon: '🗂️', cat: 'Meio período',
  req: { edu: 2, int: 40, look: 0, minAge: 16, study: true },
  ladder: [['Estagiário', 12000], ['Estagiário sênior', 15000], ['Estagiário prestes a ser efetivado', 18000]],
  stress: 2, pt: true, concurso: false,
  desc: 'Trabalhe como CLT, ganhe como estagiário, sonhe como CEO.'
});

/* =====================================================================
   SEM ESCOLARIDADE (edu 0–1)
   ===================================================================== */

B.job({
  id: 'gari', name: 'Gari', icon: '🧹', cat: 'Serviços gerais',
  req: { edu: 0, int: 0, look: 0, minAge: 18 },
  ladder: [['Gari de varrição', 19000], ['Gari coletor', 22000], ['Encarregado de limpeza', 28000], ['Fiscal de limpeza urbana', 34000]],
  stress: 1, pt: false, concurso: false,
  desc: 'Deixar a cidade limpa enquanto a cidade joga lixo em você.'
});

B.job({
  id: 'obra', name: 'Construção civil', icon: '🧱', cat: 'Construção',
  req: { edu: 0, int: 0, look: 0, minAge: 18 },
  ladder: [['Ajudante de pedreiro', 19000], ['Meio-oficial', 23000], ['Pedreiro', 30000], ['Encarregado de obra', 42000], ['Mestre de obras', 60000]],
  stress: 2, pt: false, concurso: false,
  desc: 'Ganhe a vida carregando o mundo nas costas. Literalmente.'
});

B.job({
  id: 'pedreiro', name: 'Pedreiro autônomo', icon: '🏚️', cat: 'Construção',
  req: { edu: 0, int: 10, look: 0, minAge: 18 },
  ladder: [['Pedreiro de bico', 18000], ['Pedreiro autônomo', 30000], ['Pedreiro que some no meio da obra', 40000], ['Pedreiro com agenda lotada até o ano que vem', 55000]],
  stress: 2, pt: false, concurso: false,
  desc: '"Segunda-feira eu passo aí." Spoiler: não passa.'
});

B.job({
  id: 'servente', name: 'Servente de limpeza', icon: '🪣', cat: 'Serviços gerais',
  req: { edu: 0, int: 0, look: 0, minAge: 18 },
  ladder: [['Servente', 18000], ['Auxiliar de limpeza', 20000], ['Líder de limpeza', 25000], ['Supervisor de facilities', 34000]],
  stress: 1, pt: false, concurso: false,
  desc: 'Ninguém repara quando está limpo. Todo mundo repara quando não está.'
});

B.job({
  id: 'diarista', name: 'Diarista', icon: '🧽', cat: 'Serviços gerais',
  req: { edu: 0, int: 0, look: 0, minAge: 18 },
  ladder: [['Diarista', 18000], ['Diarista com clientela fixa', 24000], ['Diarista disputado do bairro', 32000], ['Mordomo de mansão', 48000]],
  stress: 2, pt: false, concurso: false,
  desc: 'A patroa diz que você é "praticamente da família". Menos na hora do 13º.'
});

B.job({
  id: 'catador', name: 'Catador de recicláveis', icon: '♻️', cat: 'Serviços gerais',
  req: { edu: 0, int: 0, look: 0, minAge: 16 },
  ladder: [['Catador avulso', 9000], ['Catador cooperado', 14000], ['Presidente da cooperativa', 26000]],
  stress: 2, pt: false, concurso: false,
  desc: 'Salvar o planeta latinha por latinha, sem ninguém dizer obrigado.'
});

B.job({
  id: 'camelo', name: 'Camelô', icon: '🕶️', cat: 'Comércio', br: true,
  req: { edu: 0, int: 0, look: 0, minAge: 16 },
  ladder: [['Camelô de calçada', 14000], ['Camelô de barraca fixa', 22000], ['Rei do camelódromo', 38000]],
  stress: 2, pt: false, concurso: false,
  desc: 'Capinha, óculos "Ray-Bobo" e fone que dura uma semana. Tudo por 10 reais.'
});

B.job({
  id: 'lavrador', name: 'Lavrador', icon: '🌱', cat: 'Campo', br: true,
  req: { edu: 0, int: 0, look: 0, minAge: 16 },
  ladder: [['Boia-fria', 15000], ['Lavrador', 19000], ['Capataz', 28000], ['Administrador de fazenda', 45000]],
  stress: 2, pt: false, concurso: false, skill: 'jardinagem',
  desc: 'Acordar antes do galo, almoçar marmita fria e alimentar o país inteiro.'
});

B.job({
  id: 'pescador', name: 'Pescador', icon: '🎣', cat: 'Campo',
  req: { edu: 0, int: 0, look: 0, minAge: 16 },
  ladder: [['Ajudante de barco', 14000], ['Pescador artesanal', 20000], ['Mestre de embarcação', 32000], ['Lenda do porto', 45000]],
  stress: 1, pt: false, concurso: false, skill: 'natacao',
  desc: 'Doze horas no mar pra voltar com três sardinhas e a história de um peixe gigante.'
});

B.job({
  id: 'cortador_cana', name: 'Cortador de cana', icon: '🎋', cat: 'Campo', br: true,
  req: { edu: 0, int: 0, look: 0, minAge: 18 },
  ladder: [['Cortador de cana', 17000], ['Cortador recordista', 21000], ['Fiscal de turma', 27000]],
  stress: 3, pt: false, concurso: false,
  desc: 'Facão, sol de 40 graus e 12 toneladas por dia. Academia pra quê?'
});

B.job({
  id: 'feirante', name: 'Feirante', icon: '🍅', cat: 'Comércio',
  req: { edu: 0, int: 0, look: 0, minAge: 16 },
  ladder: [['Ajudante de barraca', 14000], ['Feirante', 22000], ['Feirante com bordão famoso', 30000], ['Patriarca da feira', 40000]],
  stress: 1, pt: false, concurso: false,
  desc: '"Olha a xepa! Três por dez, freguesa!" — você, às 13h, sem voz.'
});

B.job({
  id: 'manobrista', name: 'Manobrista', icon: '🔑', cat: 'Transporte',
  req: { edu: 1, int: 0, look: 0, minAge: 18 },
  ladder: [['Manobrista', 19000], ['Manobrista de restaurante chique', 23000], ['Chefe dos manobristas', 28000]],
  stress: 1, pt: false, concurso: false,
  desc: 'Dirigir carros de luxo por exatamente 40 metros.'
});

B.job({
  id: 'zelador', name: 'Zelador', icon: '🔧', cat: 'Serviços gerais',
  req: { edu: 1, int: 10, look: 0, minAge: 18 },
  ladder: [['Auxiliar de manutenção', 19000], ['Zelador', 24000], ['Zelador-chefe', 30000], ['Gerente predial', 40000]],
  stress: 1, pt: false, concurso: false, skill: 'marcenaria',
  desc: 'Saber toda a fofoca do prédio e consertar a descarga do 302 pela quinta vez.'
});

B.job({
  id: 'borracheiro', name: 'Borracheiro', icon: '🛞', cat: 'Serviços gerais',
  req: { edu: 0, int: 0, look: 0, minAge: 18 },
  ladder: [['Ajudante de borracharia', 17000], ['Borracheiro', 23000], ['Borracheiro 24 horas', 32000]],
  stress: 1, pt: false, concurso: false,
  desc: 'O único que abre domingo às 3 da manhã. Com preço de domingo às 3 da manhã.'
});

B.job({
  id: 'motoboy', name: 'Motoboy', icon: '🏍️', cat: 'Transporte',
  req: { edu: 1, int: 0, look: 0, minAge: 18 },
  ladder: [['Motoboy iniciante', 20000], ['Motoboy', 26000], ['Motoboy veterano', 32000], ['Coordenador de frota', 40000]],
  stress: 3, pt: false, concurso: false,
  desc: 'Corredor é pista, buzina é idioma e retrovisor alheio é obstáculo.'
});

B.job({
  id: 'auxiliar_cozinha', name: 'Auxiliar de cozinha', icon: '🔪', cat: 'Gastronomia',
  req: { edu: 1, int: 0, look: 0, minAge: 18 },
  ladder: [['Lavador de pratos', 18000], ['Auxiliar de cozinha', 21000], ['Ajudante de chef', 26000]],
  stress: 2, pt: false, concurso: false, skill: 'culinaria',
  desc: 'Descascar 30 quilos de cebola por dia. Chorar está previsto em contrato.'
});

B.job({
  id: 'carregador', name: 'Carregador de mudanças', icon: '🛋️', cat: 'Serviços gerais',
  req: { edu: 0, int: 0, look: 0, minAge: 18 },
  ladder: [['Chapa', 17000], ['Carregador de mudança', 21000], ['Chefe da equipe de mudança', 28000]],
  stress: 2, pt: false, concurso: false,
  desc: 'Subir uma geladeira duplex por oito andares sem elevador. Sorrindo.'
});

B.job({
  id: 'vigia', name: 'Vigia noturno', icon: '🔦', cat: 'Segurança',
  req: { edu: 1, int: 0, look: 0, minAge: 18 },
  ladder: [['Vigia de rua', 18000], ['Vigia noturno', 21000], ['Chefe de ronda', 26000]],
  stress: 1, pt: false, concurso: false,
  desc: 'Pago para ficar acordado. Bônus: ver o mesmo filme no celular 40 vezes.'
});

B.job({
  id: 'jardineiro', name: 'Jardineiro', icon: '🌳', cat: 'Serviços gerais',
  req: { edu: 0, int: 0, look: 0, minAge: 18 },
  ladder: [['Ajudante de jardinagem', 18000], ['Jardineiro', 23000], ['Paisagista autodidata', 34000]],
  stress: 0, pt: false, concurso: false, skill: 'jardinagem',
  desc: 'Conversar com as plantas é permitido. Elas responderem já é outro departamento.'
});

B.job({
  id: 'costureiro', name: 'Costureiro', icon: '🧵', cat: 'Moda',
  req: { edu: 0, int: 0, look: 0, minAge: 18 },
  ladder: [['Auxiliar de costura', 18000], ['Costureiro', 22000], ['Alfaiate de bairro', 30000]],
  stress: 1, pt: false, concurso: false,
  desc: 'Fazer barra de calça "pra ontem" por 15 reais.'
});

B.job({
  id: 'marceneiro', name: 'Marceneiro', icon: '🪚', cat: 'Construção',
  req: { edu: 1, int: 10, look: 0, minAge: 18 },
  ladder: [['Aprendiz de marcenaria', 18000], ['Marceneiro', 28000], ['Marceneiro de móveis planejados', 42000], ['Mestre marceneiro', 60000]],
  stress: 1, pt: false, concurso: false, skill: 'marcenaria',
  desc: 'Transformar madeira em armário e cliente em fila de espera.'
});

B.job({
  id: 'pintor', name: 'Pintor de paredes', icon: '🖌️', cat: 'Construção',
  req: { edu: 0, int: 0, look: 0, minAge: 18 },
  ladder: [['Ajudante de pintura', 18000], ['Pintor', 25000], ['Pintor de acabamento fino', 34000]],
  stress: 1, pt: false, concurso: false,
  desc: '"É só uma demão", disse ele, antes da quarta demão.'
});

B.job({
  id: 'coveiro', name: 'Coveiro', icon: '⚰️', cat: 'Serviços gerais',
  req: { edu: 0, int: 0, look: 0, minAge: 18 },
  ladder: [['Auxiliar de cemitério', 19000], ['Coveiro', 23000], ['Administrador de cemitério', 34000]],
  stress: 1, pt: false, concurso: false,
  desc: 'Um emprego onde nenhum cliente jamais reclamou.'
});

B.job({
  id: 'ambulante_praia', name: 'Ambulante de praia', icon: '🏖️', cat: 'Comércio', br: true,
  req: { edu: 0, int: 0, look: 0, minAge: 16 },
  ladder: [['Vendedor de mate', 12000], ['Vendedor de queijo coalho', 18000], ['Lenda da areia', 26000]],
  stress: 1, pt: false, concurso: false,
  desc: '"Olha o mate! Olha o biscoito!" — a trilha sonora do verão, agora na sua voz.'
});

B.job({
  id: 'cuidador_idosos', name: 'Cuidador de idosos', icon: '👵', cat: 'Saúde',
  req: { edu: 1, int: 15, look: 0, minAge: 18 },
  ladder: [['Cuidador', 20000], ['Cuidador de confiança', 26000], ['Cuidador particular de família rica', 38000]],
  stress: 2, pt: false, concurso: false,
  desc: 'Ouvir as mesmas histórias de 1974 com toda a atenção do mundo.'
});

B.job({
  id: 'modelo', name: 'Modelo', icon: '📸', cat: 'Moda',
  req: { edu: 0, int: 0, look: 78, minAge: 16 },
  ladder: [['Modelo de catálogo', 24000], ['Modelo de passarela', 60000], ['Modelo de campanha nacional', 150000], ['Top model internacional', 900000]],
  stress: 2, pt: false, concurso: false,
  desc: 'Andar em linha reta com cara de quem esqueceu o gás ligado.'
});

/* =====================================================================
   NÍVEL MÉDIO (edu 2)
   ===================================================================== */

B.job({
  id: 'caixa_supermercado', name: 'Caixa de supermercado', icon: '🛒', cat: 'Comércio',
  req: { edu: 2, int: 15, look: 0, minAge: 18 },
  ladder: [['Operador de caixa', 19000], ['Caixa rápido (até 10 itens)', 21000], ['Fiscal de caixa', 25000], ['Encarregado de frente de loja', 34000]],
  stress: 2, pt: false, concurso: false,
  desc: 'Passar 3 mil produtos por dia e ouvir "não passou" em todos.'
});

B.job({
  id: 'recepcionista', name: 'Recepcionista', icon: '🛎️', cat: 'Escritório',
  req: { edu: 2, int: 30, look: 35, minAge: 18 },
  ladder: [['Recepcionista', 21000], ['Recepcionista executivo', 26000], ['Chefe de recepção', 34000]],
  stress: 1, pt: false, concurso: false,
  desc: 'Sorrir pra quem chega, pra quem grita e pra quem pergunta do banheiro pela vigésima vez.'
});

B.job({
  id: 'telemarketing', name: 'Operador de telemarketing', icon: '🎧', cat: 'Escritório',
  req: { edu: 2, int: 20, look: 0, minAge: 18 },
  ladder: [['Operador de telemarketing', 19000], ['Operador sênior', 22000], ['Monitor de qualidade', 28000], ['Supervisor de operação', 38000]],
  stress: 3, pt: false, concurso: false,
  desc: '"Senhor, eu entendo a sua frustração." Repita 200 vezes por dia.'
});

B.job({
  id: 'vendedor_loja', name: 'Vendedor de loja', icon: '🏬', cat: 'Comércio',
  req: { edu: 2, int: 20, look: 25, minAge: 18 },
  ladder: [['Vendedor', 20000], ['Vendedor destaque do mês', 26000], ['Subgerente de loja', 36000], ['Gerente de loja', 52000]],
  stress: 2, pt: false, concurso: false,
  desc: '"Posso ajudar?" "Só estou olhando." A dança eterna do varejo.'
});

B.job({
  id: 'vendedor_carros', name: 'Vendedor de concessionária', icon: '🚙', cat: 'Comércio',
  req: { edu: 2, int: 30, look: 30, minAge: 18 },
  ladder: [['Vendedor de seminovos', 28000], ['Vendedor de zero-quilômetro', 45000], ['Vendedor top do ano', 70000], ['Gerente de vendas', 110000]],
  stress: 2, pt: false, concurso: false,
  desc: '"Esse aqui é seminovo, só rodou 300 mil quilômetros. Com uma senhorinha."'
});

B.job({
  id: 'motorista_app', name: 'Motorista de app', icon: '🚗', cat: 'Transporte',
  req: { edu: 2, int: 10, look: 0, minAge: 18 },
  ladder: [['Motorista Ubobo', 24000], ['Motorista nota 4,9', 30000], ['Motorista Ubobo Black', 40000]],
  stress: 2, pt: false, concurso: false,
  desc: 'Bala, água e playlist de sertanejo. Cinco estrelas, por favor.'
});

B.job({
  id: 'seguranca', name: 'Segurança', icon: '🕴️', cat: 'Segurança',
  req: { edu: 2, int: 15, look: 0, minAge: 21 },
  ladder: [['Vigilante', 24000], ['Segurança de evento', 28000], ['Líder de segurança', 36000], ['Supervisor de segurança', 48000]],
  stress: 2, pt: false, concurso: false, skill: 'luta',
  desc: 'Cara fechada, terno preto e um ponto no ouvido que só pega rádio AM.'
});

B.job({
  id: 'porteiro', name: 'Porteiro', icon: '🚪', cat: 'Serviços gerais',
  req: { edu: 2, int: 10, look: 0, minAge: 18 },
  ladder: [['Porteiro', 21000], ['Porteiro noturno', 23000], ['Porteiro-chefe', 28000]],
  stress: 0, pt: false, concurso: false,
  desc: 'Guardião das encomendas, dono das fofocas e inimigo do "sobe sem interfonar".'
});

B.job({
  id: 'frentista', name: 'Frentista', icon: '⛽', cat: 'Comércio',
  req: { edu: 2, int: 10, look: 0, minAge: 18 },
  ladder: [['Frentista', 20000], ['Frentista caixa', 22000], ['Chefe de pista', 28000], ['Gerente de posto', 40000]],
  stress: 1, pt: false, concurso: false,
  desc: '"Completa?" "Vinte reais, por favor." "Calibra o pneu?" "Não precisa."'
});

B.job({
  id: 'carteiro', name: 'Carteiro', icon: '📬', cat: 'Serviço público',
  req: { edu: 2, int: 35, look: 0, minAge: 18 },
  ladder: [['Carteiro', 30000], ['Carteiro motorizado', 34000], ['Supervisor operacional', 45000], ['Gerente de agência', 65000]],
  stress: 1, pt: false, concurso: true,
  desc: 'Fugir de cachorro todo dia, faça chuva ou faça sol. Estabilidade inclusa.'
});

B.job({
  id: 'policial_militar', name: 'Policial militar', icon: '🚓', cat: 'Segurança',
  req: { edu: 2, int: 40, look: 0, minAge: 18 },
  ladder: [['Soldado', 50000], ['Cabo', 58000], ['Sargento', 70000], ['Tenente', 100000], ['Capitão', 130000], ['Coronel', 220000]],
  stress: 3, pt: false, concurso: true, skill: 'luta',
  desc: 'Patrulhar a cidade numa viatura que só pega no tranco.'
});

B.job({
  id: 'bombeiro_militar', name: 'Bombeiro militar', icon: '🚒', cat: 'Segurança',
  req: { edu: 2, int: 40, look: 0, minAge: 18 },
  ladder: [['Soldado bombeiro', 52000], ['Cabo bombeiro', 60000], ['Sargento bombeiro', 72000], ['Tenente bombeiro', 105000], ['Coronel bombeiro', 210000]],
  stress: 2, pt: false, concurso: true, skill: 'natacao',
  desc: 'Apagar incêndios, resgatar gato de árvore e estampar o calendário beneficente.'
});

B.job({
  id: 'exercito', name: 'Exército', icon: '🪖', cat: 'Forças Armadas',
  req: { edu: 2, int: 35, look: 0, minAge: 18 },
  ladder: [['Recruta', 18000], ['Soldado', 26000], ['Sargento', 55000], ['Tenente', 95000], ['Coronel', 230000], ['General de Exército', 480000]],
  stress: 2, pt: false, concurso: false, skill: 'luta',
  desc: 'Acordar às 5h, arrumar a cama com régua e pintar meio-fio por amor à pátria.'
});

B.job({
  id: 'agente_penitenciario', name: 'Agente penitenciário', icon: '🔐', cat: 'Segurança',
  req: { edu: 2, int: 35, look: 0, minAge: 18 },
  ladder: [['Agente penitenciário', 48000], ['Agente de classe especial', 60000], ['Chefe de plantão', 75000], ['Diretor de presídio', 110000]],
  stress: 3, pt: false, concurso: true,
  desc: 'Passar mais tempo na cadeia que muito condenado. Mas com contracheque.'
});

B.job({
  id: 'guarda_municipal', name: 'Guarda municipal', icon: '👮', cat: 'Segurança',
  req: { edu: 2, int: 30, look: 0, minAge: 18 },
  ladder: [['Guarda municipal', 36000], ['Guarda de 1ª classe', 44000], ['Inspetor', 58000], ['Comandante da guarda', 85000]],
  stress: 2, pt: false, concurso: true,
  desc: 'Multar quem para na calçada e vigiar o carrinho de pipoca da praça.'
});

B.job({
  id: 'comissario_bordo', name: 'Comissário de bordo', icon: '🧳', cat: 'Aviação',
  req: { edu: 2, int: 40, look: 55, minAge: 18 },
  ladder: [['Comissário trainee', 36000], ['Comissário de bordo', 55000], ['Comissário internacional', 80000], ['Chefe de cabine', 110000]],
  stress: 2, pt: false, concurso: false, skill: 'ingles',
  desc: 'Demonstrar o uso do cinto para 180 pessoas que não estão olhando.'
});

B.job({
  id: 'corretor_imoveis', name: 'Corretor de imóveis', icon: '🏠', cat: 'Comércio',
  req: { edu: 2, int: 35, look: 30, minAge: 18 },
  ladder: [['Corretor iniciante', 22000], ['Corretor de imóveis', 45000], ['Corretor de alto padrão', 90000], ['Diretor de imobiliária', 160000]],
  stress: 2, pt: false, concurso: false,
  desc: '"Esse apê de 18 m² é compacto, funcional e tem vista para o vizinho."'
});

B.job({
  id: 'barbeiro', name: 'Barbeiro', icon: '💈', cat: 'Beleza',
  req: { edu: 2, int: 10, look: 15, minAge: 18 },
  ladder: [['Barbeiro aprendiz', 18000], ['Barbeiro', 28000], ['Barbeiro visagista', 42000], ['Barbeiro com fila no Bobogram', 60000]],
  stress: 1, pt: false, concurso: false,
  desc: 'Degradê navalhado, risquinho na sobrancelha e conselho amoroso de graça.'
});

B.job({
  id: 'cabeleireiro', name: 'Cabeleireiro', icon: '💇', cat: 'Beleza',
  req: { edu: 2, int: 10, look: 20, minAge: 18 },
  ladder: [['Auxiliar de salão', 18000], ['Cabeleireiro', 30000], ['Colorista renomado', 48000], ['Hair stylist das celebridades', 85000]],
  stress: 1, pt: false, concurso: false,
  desc: '"Só tira as pontinhas", disse a cliente. Você ouviu "corte chanel".'
});

B.job({
  id: 'garcom', name: 'Garçom', icon: '🍽️', cat: 'Gastronomia',
  req: { edu: 2, int: 15, look: 10, minAge: 18 },
  ladder: [['Cumim', 18000], ['Garçom', 23000], ['Garçom sênior', 28000], ['Maître', 42000]],
  stress: 2, pt: false, concurso: false,
  desc: 'Equilibrar seis chopes numa bandeja e ainda lembrar quem pediu sem cebola.'
});

B.job({
  id: 'cozinheiro', name: 'Cozinheiro', icon: '🍳', cat: 'Gastronomia',
  req: { edu: 2, int: 15, look: 0, minAge: 18 },
  ladder: [['Cozinheiro de lanchonete', 20000], ['Cozinheiro', 26000], ['Cozinheiro-chefe', 36000]],
  stress: 2, pt: false, concurso: false, skill: 'culinaria',
  desc: '300 PFs por dia: arroz, feijão, bife e aquela salada que ninguém come.'
});

B.job({
  id: 'operador_maquinas', name: 'Operador de máquinas', icon: '🏭', cat: 'Indústria',
  req: { edu: 2, int: 25, look: 0, minAge: 18 },
  ladder: [['Auxiliar de produção', 20000], ['Operador de máquinas', 28000], ['Operador líder', 36000], ['Supervisor de produção', 52000]],
  stress: 2, pt: false, concurso: false,
  desc: 'Apertar o botão verde. Nunca o vermelho. Repetir por oito horas.'
});

B.job({
  id: 'auxiliar_administrativo', name: 'Auxiliar administrativo', icon: '📑', cat: 'Escritório',
  req: { edu: 2, int: 35, look: 0, minAge: 18 },
  ladder: [['Auxiliar administrativo', 22000], ['Assistente administrativo', 30000], ['Analista administrativo', 42000], ['Coordenador administrativo', 65000]],
  stress: 1, pt: false, concurso: false,
  desc: 'Mestre do Excel, rei do grampeador e única pessoa que sabe destravar a impressora.'
});

B.job({
  id: 'tecnico_bancario', name: 'Técnico bancário', icon: '🏦', cat: 'Finanças',
  req: { edu: 2, int: 50, look: 0, minAge: 18 },
  ladder: [['Escriturário', 45000], ['Caixa executivo', 55000], ['Assistente de negócios', 72000], ['Gerente de relacionamento', 110000], ['Gerente-geral de agência', 180000]],
  stress: 2, pt: false, concurso: true,
  desc: 'Vender consórcio para quem só entrou pra pagar um boleto.'
});

B.job({
  id: 'escrivao', name: 'Escrivão de polícia', icon: '🖋️', cat: 'Segurança',
  req: { edu: 2, int: 50, look: 0, minAge: 18 },
  ladder: [['Escrivão de 3ª classe', 80000], ['Escrivão de 2ª classe', 95000], ['Escrivão de 1ª classe', 115000], ['Escrivão de classe especial', 140000]],
  stress: 2, pt: false, concurso: true, skill: 'escrita',
  desc: 'Transformar "aí o maluco veio e pá" em linguagem jurídica formal.'
});

B.job({
  id: 'atendente_farmacia', name: 'Atendente de farmácia', icon: '🧴', cat: 'Comércio',
  req: { edu: 2, int: 25, look: 0, minAge: 18 },
  ladder: [['Atendente de farmácia', 20000], ['Balconista experiente', 23000], ['Gerente de loja', 38000]],
  stress: 1, pt: false, concurso: false,
  desc: '"CPF na nota?" — 400 vezes por dia. E indicar pomada pra absolutamente tudo.'
});

B.job({
  id: 'motorista_onibus', name: 'Motorista de ônibus', icon: '🚌', cat: 'Transporte',
  req: { edu: 2, int: 15, look: 0, minAge: 21 },
  ladder: [['Cobrador', 22000], ['Motorista de ônibus', 34000], ['Motorista de ônibus executivo', 42000], ['Fiscal de linha', 46000]],
  stress: 3, pt: false, concurso: false,
  desc: 'Frear de supetão é uma arte. Abrir a porta fora do ponto, jamais.'
});

B.job({
  id: 'caminhoneiro', name: 'Caminhoneiro', icon: '🚚', cat: 'Transporte',
  req: { edu: 2, int: 15, look: 0, minAge: 21 },
  ladder: [['Ajudante de caminhão', 20000], ['Caminhoneiro', 42000], ['Caminhoneiro de carreta', 60000], ['Rei da estrada', 85000]],
  stress: 2, pt: false, concurso: false,
  desc: 'Conhecer todo posto de beira de estrada e todo sertanejo raiz já gravado.'
});

B.job({
  id: 'agente_saude', name: 'Agente comunitário de saúde', icon: '🏘️', cat: 'Saúde', br: true,
  req: { edu: 2, int: 25, look: 0, minAge: 18 },
  ladder: [['Agente comunitário de saúde', 22000], ['Agente veterano', 26000], ['Supervisor de território', 34000]],
  stress: 1, pt: false, concurso: false,
  desc: 'Bater de porta em porta perguntando da pressão e ganhar um cafezinho em cada casa.'
});

B.job({
  id: 'dublador', name: 'Dublador', icon: '🎙️', cat: 'Artes',
  req: { edu: 2, int: 35, look: 0, minAge: 18 },
  ladder: [['Dublador de figurante', 22000], ['Dublador de coadjuvante', 40000], ['Voz de protagonista de anime', 80000], ['Voz clássica que todo brasileiro reconhece', 140000]],
  stress: 1, pt: false, concurso: false, skill: 'atuacao',
  desc: 'Gritar "NÃÃÃÃO!" em câmera lenta numa cabine abafada por quatro horas.'
});

B.job({
  id: 'locutor', name: 'Locutor de rádio', icon: '📻', cat: 'Comunicação',
  req: { edu: 2, int: 30, look: 0, minAge: 18 },
  ladder: [['Locutor de rádio comunitária', 22000], ['Locutor de FM', 40000], ['Voz do horário nobre', 85000]],
  stress: 1, pt: false, concurso: false,
  desc: '"Alô, ouvinte! Manda o recado pro mozão!" — às 6h, com energia de meio-dia.'
});

B.job({
  id: 'fotografo', name: 'Fotógrafo', icon: '📷', cat: 'Artes',
  req: { edu: 2, int: 25, look: 0, minAge: 18 },
  ladder: [['Fotógrafo de formatura', 22000], ['Fotógrafo de casamento', 45000], ['Fotógrafo de revista', 80000]],
  stress: 1, pt: false, concurso: false, skill: 'fotografia',
  desc: 'Gritar "agora uma fazendo careta!" para 200 parentes que não se conhecem.'
});

B.job({
  id: 'tatuador', name: 'Tatuador', icon: '🖋️', cat: 'Artes',
  req: { edu: 2, int: 15, look: 0, minAge: 18 },
  ladder: [['Aprendiz de tatuagem', 18000], ['Tatuador', 40000], ['Tatuador com um ano de fila', 90000]],
  stress: 1, pt: false, concurso: false, skill: 'desenho',
  desc: 'Tatuar o nome da namorada no braço do cliente. E, um ano depois, a cobertura.'
});

/* =====================================================================
   TÉCNICO (edu 3 com curso técnico)
   ===================================================================== */

B.job({
  id: 'tecnico_enfermagem', name: 'Técnico de enfermagem', icon: '🩹', cat: 'Saúde',
  req: { edu: 3, major: ['t_enfermagem', 'enfermagem'], int: 30, look: 0, minAge: 18 },
  ladder: [['Técnico de enfermagem', 30000], ['Técnico de UTI', 38000], ['Técnico supervisor', 48000]],
  stress: 3, pt: false, concurso: false,
  desc: 'Fazer o trabalho pesado do hospital enquanto o médico leva os créditos.'
});

B.job({
  id: 'socorrista', name: 'Socorrista do SAMU', icon: '🚑', cat: 'Saúde', br: true,
  req: { edu: 3, major: ['t_enfermagem', 'enfermagem'], int: 35, look: 0, minAge: 20 },
  ladder: [['Socorrista', 34000], ['Socorrista de UTI móvel', 44000], ['Coordenador de resgate', 58000]],
  stress: 3, pt: false, concurso: false,
  desc: 'Sirene ligada, coração a mil e um sanduíche frio comido no semáforo.'
});

B.job({
  id: 'suporte_ti', name: 'Técnico de suporte de TI', icon: '🖥️', cat: 'Tecnologia',
  req: { edu: 3, major: ['t_ti', 'computacao'], int: 35, look: 0, minAge: 18 },
  ladder: [['Estagiário de suporte', 22000], ['Técnico de suporte', 32000], ['Analista de suporte N2', 45000], ['Coordenador de infraestrutura', 80000]],
  stress: 2, pt: false, concurso: false, skill: 'programacao',
  desc: '"Já tentou desligar e ligar de novo?" — seu mantra, seu ganha-pão, sua cruz.'
});

B.job({
  id: 'instalador_internet', name: 'Técnico de telecom', icon: '📡', cat: 'Tecnologia',
  req: { edu: 3, major: ['t_eletrica', 't_ti'], int: 25, look: 0, minAge: 18 },
  ladder: [['Instalador de internet', 24000], ['Técnico de campo', 32000], ['Supervisor técnico', 46000]],
  stress: 2, pt: false, concurso: false,
  desc: 'Chegar "entre 8h e 18h". Ninguém sabe exatamente quando. Nem você.'
});

B.job({
  id: 'mecanico', name: 'Mecânico', icon: '🔧', cat: 'Indústria',
  req: { edu: 3, major: ['t_mecanica'], int: 25, look: 0, minAge: 18 },
  ladder: [['Ajudante de mecânico', 22000], ['Mecânico', 34000], ['Mecânico-chefe', 48000], ['Chefe de oficina', 65000]],
  stress: 1, pt: false, concurso: false,
  desc: 'Abrir o capô, fazer "hmmm" com cara séria e cobrar 800 reais.'
});

B.job({
  id: 'mecanico_aeronaves', name: 'Mecânico de aeronaves', icon: '🛩️', cat: 'Aviação',
  req: { edu: 3, major: ['t_mecanica', 't_eletrica'], int: 45, look: 0, minAge: 20 },
  ladder: [['Auxiliar de manutenção aeronáutica', 32000], ['Mecânico de aeronaves', 55000], ['Inspetor de manutenção aeronáutica', 85000]],
  stress: 2, pt: false, concurso: false,
  desc: 'Apertar o parafuso certo do avião. Sem pressão: são só 300 vidas.'
});

B.job({
  id: 'eletricista', name: 'Eletricista', icon: '⚡', cat: 'Construção',
  req: { edu: 3, major: ['t_eletrica'], int: 30, look: 0, minAge: 18 },
  ladder: [['Eletricista auxiliar', 24000], ['Eletricista', 36000], ['Eletricista industrial', 52000], ['Encarregado de manutenção elétrica', 70000]],
  stress: 2, pt: false, concurso: false,
  desc: 'O primeiro choque é um rito de passagem. O segundo, uma lição.'
});

B.job({
  id: 'esteticista', name: 'Esteticista', icon: '💅', cat: 'Beleza',
  req: { edu: 3, major: ['t_estetica'], int: 15, look: 40, minAge: 18 },
  ladder: [['Manicure de salão', 20000], ['Esteticista', 32000], ['Esteticista de clínica renomada', 50000], ['Diretor técnico de spa', 75000]],
  stress: 1, pt: false, concurso: false,
  desc: 'Ouvir os segredos mais profundos de alguém enquanto tira a cutícula dele.'
});

B.job({
  id: 'maquiador', name: 'Maquiador profissional', icon: '💄', cat: 'Beleza',
  req: { edu: 3, major: ['t_estetica'], int: 15, look: 30, minAge: 18 },
  ladder: [['Maquiador de formatura', 20000], ['Maquiador de noivas', 38000], ['Maquiador de TV', 60000]],
  stress: 1, pt: false, concurso: false, skill: 'desenho',
  desc: 'Transformar olheira de plantão em pele de comercial de iogurte.'
});

B.job({
  id: 'tecnico_seguranca', name: 'Técnico de segurança do trabalho', icon: '🦺', cat: 'Indústria',
  req: { edu: 3, major: ['t_seguranca'], int: 30, look: 0, minAge: 18 },
  ladder: [['Técnico de segurança do trabalho', 36000], ['Técnico sênior', 46000], ['Coordenador de SESMT', 70000]],
  stress: 1, pt: false, concurso: false,
  desc: 'Ser a pessoa mais odiada da obra só porque pediu pra usar capacete.'
});

B.job({
  id: 'analista_logistica', name: 'Analista de logística', icon: '🚛', cat: 'Indústria',
  req: { edu: 3, major: ['t_logistica', 'administracao', 'engenharia'], int: 30, look: 0, minAge: 18 },
  ladder: [['Assistente de logística', 26000], ['Analista de logística', 40000], ['Supervisor de centro de distribuição', 60000], ['Gerente de logística', 95000]],
  stress: 2, pt: false, concurso: false,
  desc: 'Fazer 10 mil caixas chegarem no lugar certo. Ou pelo menos no estado certo.'
});

B.job({
  id: 'cozinheiro_chique', name: 'Cozinheiro de restaurante chique', icon: '🍷', cat: 'Gastronomia',
  req: { edu: 3, major: ['t_cozinha', 'gastronomia'], int: 20, look: 0, minAge: 18 },
  ladder: [['Commis de cozinha', 24000], ['Cozinheiro de praça', 32000], ['Chef de partie', 45000], ['Sous-chef', 65000]],
  stress: 3, pt: false, concurso: false, skill: 'culinaria',
  desc: 'Montar pratos com pinça: espuma de beterraba e três ervilhas perfeitamente alinhadas.'
});

B.job({
  id: 'confeiteiro', name: 'Confeiteiro', icon: '🎂', cat: 'Gastronomia',
  req: { edu: 3, major: ['t_cozinha', 'gastronomia'], int: 15, look: 0, minAge: 18 },
  ladder: [['Auxiliar de confeitaria', 20000], ['Confeiteiro', 30000], ['Confeiteiro de bolo de casamento de 7 andares', 50000]],
  stress: 1, pt: false, concurso: false, skill: 'culinaria',
  desc: 'Fazer um bolo de sete andares e ver o tio bêbado derrubar no terceiro.'
});

/* =====================================================================
   SUPERIOR (edu 4+)
   ===================================================================== */

// ---------- Saúde ----------
B.job({
  id: 'medico_clinico', name: 'Médico clínico geral', icon: '🩺', cat: 'Saúde',
  req: { edu: 4, major: ['medicina'], int: 75, look: 0, minAge: 24 },
  ladder: [['Médico residente', 90000], ['Clínico geral', 180000], ['Clínico de hospital particular', 280000], ['Chefe da clínica médica', 400000]],
  stress: 3, pt: false, concurso: false,
  desc: 'Ouvir "doutor, já que eu tô aqui..." e resolver mais três problemas sem cobrar.'
});

B.job({
  id: 'cirurgiao', name: 'Cirurgião', icon: '🔬', cat: 'Saúde',
  req: { edu: 4, major: ['medicina'], int: 82, look: 0, minAge: 26 },
  ladder: [['Residente de cirurgia', 90000], ['Cirurgião', 280000], ['Cirurgião renomado', 450000], ['Chefe da cirurgia', 600000]],
  stress: 3, pt: false, concurso: false,
  desc: 'Abrir pessoas, consertar e fechar. E torcer para não esquecer a tesoura lá dentro.'
});

B.job({
  id: 'pediatra', name: 'Pediatra', icon: '🧸', cat: 'Saúde',
  req: { edu: 4, major: ['medicina'], int: 75, look: 0, minAge: 24 },
  ladder: [['Residente de pediatria', 90000], ['Pediatra', 170000], ['Pediatra de agenda lotada', 260000], ['Chefe da pediatria', 340000]],
  stress: 2, pt: false, concurso: false,
  desc: 'Examinar crianças que choram e acalmar os pais, que choram mais.'
});

B.job({
  id: 'dermatologista', name: 'Dermatologista', icon: '☀️', cat: 'Saúde',
  req: { edu: 4, major: ['medicina'], int: 78, look: 30, minAge: 26 },
  ladder: [['Residente de dermatologia', 90000], ['Dermatologista', 220000], ['Dermatologista das famosas', 420000], ['Referência nacional em pele', 580000]],
  stress: 1, pt: false, concurso: false,
  desc: 'Olhar pintas o dia inteiro e dizer "use protetor solar" a cada 15 minutos.'
});

B.job({
  id: 'psiquiatra', name: 'Psiquiatra', icon: '🛋️', cat: 'Saúde',
  req: { edu: 4, major: ['medicina'], int: 78, look: 0, minAge: 26 },
  ladder: [['Residente de psiquiatria', 90000], ['Psiquiatra', 200000], ['Psiquiatra renomado', 320000], ['Diretor de hospital psiquiátrico', 420000]],
  stress: 2, pt: false, concurso: false,
  desc: 'Cuidar da cabeça de todo mundo enquanto a sua pede socorro.'
});

B.job({
  id: 'dentista', name: 'Dentista', icon: '🦷', cat: 'Saúde',
  req: { edu: 4, major: ['odontologia'], int: 60, look: 10, minAge: 22 },
  ladder: [['Dentista recém-formado', 50000], ['Dentista', 90000], ['Ortodontista', 150000], ['Implantodontista de prestígio', 260000]],
  stress: 1, pt: false, concurso: false,
  desc: 'Fazer perguntas a pacientes com a boca cheia de algodão. E esperar resposta.'
});

B.job({
  id: 'enfermeiro', name: 'Enfermeiro', icon: '💉', cat: 'Saúde',
  req: { edu: 4, major: ['enfermagem'], int: 42, look: 0, minAge: 22 },
  ladder: [['Enfermeiro assistencial', 48000], ['Enfermeiro de UTI', 62000], ['Enfermeiro supervisor', 80000], ['Gerente de enfermagem', 120000]],
  stress: 3, pt: false, concurso: false,
  desc: 'O hospital funciona porque você existe. O salário finge que não.'
});

B.job({
  id: 'farmaceutico', name: 'Farmacêutico', icon: '💊', cat: 'Saúde',
  req: { edu: 4, major: ['farmacia'], int: 52, look: 0, minAge: 22 },
  ladder: [['Farmacêutico responsável', 50000], ['Farmacêutico hospitalar', 70000], ['Farmacêutico industrial', 110000], ['Diretor técnico farmacêutico', 180000]],
  stress: 1, pt: false, concurso: false,
  desc: 'Decifrar letra de médico é o superpoder. O resto é bônus.'
});

B.job({
  id: 'veterinario', name: 'Veterinário', icon: '🐾', cat: 'Saúde',
  req: { edu: 4, major: ['veterinaria'], int: 58, look: 0, minAge: 22 },
  ladder: [['Veterinário plantonista', 45000], ['Veterinário clínico', 75000], ['Veterinário especialista', 120000], ['Diretor de hospital veterinário', 190000]],
  stress: 2, pt: false, concurso: false,
  desc: 'Seus pacientes mordem, arranham e nunca dizem onde dói.'
});

B.job({
  id: 'nutricionista', name: 'Nutricionista', icon: '🥗', cat: 'Saúde',
  req: { edu: 4, major: ['nutricao'], int: 40, look: 0, minAge: 22 },
  ladder: [['Nutricionista de cozinha industrial', 36000], ['Nutricionista clínico', 55000], ['Nutricionista esportivo', 85000], ['Nutricionista das celebridades', 160000]],
  stress: 1, pt: false, concurso: false,
  desc: 'Ouvir "mas é só um pedacinho" cinquenta vezes por semana.'
});

B.job({
  id: 'psicologo', name: 'Psicólogo', icon: '🧠', cat: 'Saúde',
  req: { edu: 4, major: ['psicologia'], int: 50, look: 0, minAge: 22 },
  ladder: [['Psicólogo recém-formado', 36000], ['Psicólogo clínico', 70000], ['Psicólogo de consultório lotado', 120000], ['Supervisor clínico renomado', 180000]],
  stress: 2, pt: false, concurso: false,
  desc: '"E como você se sente sobre isso?" — 250 reais a sessão.'
});

B.job({
  id: 'personal_trainer', name: 'Personal trainer', icon: '🏋️', cat: 'Saúde',
  req: { edu: 4, major: ['edfisica'], int: 30, look: 35, minAge: 21 },
  ladder: [['Instrutor de academia', 22000], ['Personal trainer', 45000], ['Personal das celebridades', 120000]],
  stress: 1, pt: false, concurso: false,
  desc: '"Só mais uma!" — a mentira mais repetida da história da humanidade.'
});

// ---------- Jurídico ----------
B.job({
  id: 'advogado', name: 'Advogado', icon: '💼', cat: 'Jurídico',
  req: { edu: 4, major: ['direito'], int: 55, look: 10, minAge: 22 },
  ladder: [['Advogado júnior', 48000], ['Advogado pleno', 85000], ['Advogado sênior', 150000], ['Advogado coordenador', 240000], ['Sócio do escritório', 450000]], // estágio de verdade é o 'estagiario' (meio período, para estudante)
  stress: 3, pt: false, concurso: false,
  desc: 'Cobrar 500 reais para responder "depende".'
});

B.job({
  id: 'juiz', name: 'Juiz', icon: '⚖️', cat: 'Jurídico',
  req: { edu: 4, major: ['direito'], int: 75, look: 0, minAge: 26 },
  ladder: [['Juiz substituto', 380000], ['Juiz de direito', 420000], ['Desembargador', 480000], ['Ministro de tribunal superior', 560000]],
  stress: 2, pt: false, concurso: true,
  desc: 'Bater o martelo, vestir a toga e tirar 60 dias de férias. Ordem no tribunal!'
});

B.job({
  id: 'promotor', name: 'Promotor de justiça', icon: '🏛️', cat: 'Jurídico',
  req: { edu: 4, major: ['direito'], int: 72, look: 0, minAge: 26 },
  ladder: [['Promotor substituto', 360000], ['Promotor de justiça', 400000], ['Procurador de justiça', 460000], ['Procurador-geral de justiça', 520000]],
  stress: 3, pt: false, concurso: true,
  desc: 'Acusar os outros profissionalmente. Igual à sua tia no almoço de domingo, mas com salário.'
});

B.job({
  id: 'delegado', name: 'Delegado de polícia', icon: '🕵️', cat: 'Jurídico',
  req: { edu: 4, major: ['direito'], int: 65, look: 0, minAge: 24 },
  ladder: [['Delegado substituto', 200000], ['Delegado de polícia', 260000], ['Delegado titular', 320000], ['Delegado-geral', 400000]],
  stress: 3, pt: false, concurso: true,
  desc: 'Dar entrevista coletiva na frente de uma mesa de apreensões organizada por cor.'
});

B.job({
  id: 'defensor_publico', name: 'Defensor público', icon: '🤝', cat: 'Jurídico',
  req: { edu: 4, major: ['direito'], int: 68, look: 0, minAge: 25 },
  ladder: [['Defensor público substituto', 280000], ['Defensor público', 330000], ['Defensor de classe especial', 380000], ['Defensor público-geral', 430000]],
  stress: 2, pt: false, concurso: true,
  desc: 'Defender quem não pode pagar advogado. Karma infinito, cafezinho ruim.'
});

B.job({
  id: 'analista_judiciario', name: 'Analista judiciário', icon: '📜', cat: 'Jurídico',
  req: { edu: 4, major: ['direito'], int: 60, look: 0, minAge: 22 },
  ladder: [['Analista judiciário', 140000], ['Assessor de juiz', 180000], ['Diretor de secretaria', 220000]],
  stress: 1, pt: false, concurso: true, skill: 'escrita',
  desc: 'Escrever a sentença que o juiz vai assinar. Glória anônima, estabilidade eterna.'
});

// ---------- Serviço público (superior) ----------
B.job({
  id: 'policial_federal', name: 'Policial federal', icon: '🛂', cat: 'Segurança',
  req: { edu: 4, int: 60, look: 0, minAge: 21 },
  ladder: [['Agente de polícia federal', 160000], ['Agente de classe especial', 200000], ['Superintendente regional', 280000]],
  stress: 3, pt: false, concurso: true, skill: 'luta',
  desc: 'Colete preto escrito POLÍCIA FEDERAL. Isso já é 80% do trabalho.'
});

B.job({
  id: 'auditor_fiscal', name: 'Auditor-fiscal da Receita', icon: '🔎', cat: 'Serviço público',
  req: { edu: 4, major: ['contabilidade', 'economia', 'direito', 'administracao'], int: 70, look: 0, minAge: 22 },
  ladder: [['Auditor-fiscal', 300000], ['Auditor-fiscal sênior', 340000], ['Delegado da Receita', 400000]],
  stress: 2, pt: false, concurso: true,
  desc: 'Achar aquele Pix de R$ 3,50 que você esqueceu de declarar.'
});

B.job({
  id: 'diplomata', name: 'Diplomata', icon: '🌍', cat: 'Serviço público',
  req: { edu: 4, major: ['ri', 'direito', 'economia', 'historia'], int: 72, look: 20, minAge: 23 },
  ladder: [['Terceiro-secretário', 240000], ['Segundo-secretário', 270000], ['Primeiro-secretário', 300000], ['Conselheiro', 340000], ['Ministro de segunda classe', 390000], ['Embaixador', 460000]],
  stress: 1, pt: false, concurso: true, skill: 'ingles',
  desc: 'Comer canapé em nome da pátria e dizer "é uma questão delicada" em seis idiomas.'
});

B.job({
  id: 'engenheiro_petrobobras', name: 'Engenheiro da Petrobobras', icon: '🛢️', cat: 'Engenharia', br: true,
  req: { edu: 4, major: ['engenharia', 'quimica', 'fisica'], int: 70, look: 0, minAge: 22 },
  ladder: [['Engenheiro júnior', 140000], ['Engenheiro de plataforma', 220000], ['Gerente de plataforma', 330000], ['Diretor de exploração', 520000]],
  stress: 3, pt: false, concurso: true,
  desc: 'Catorze dias numa plataforma no meio do oceano, catorze explicando pra família onde você estava.'
});

// ---------- Engenharia / Tecnologia ----------
B.job({
  id: 'engenheiro_civil', name: 'Engenheiro civil', icon: '🏗️', cat: 'Engenharia',
  req: { edu: 4, major: ['engenharia'], int: 62, look: 0, minAge: 22 },
  ladder: [['Engenheiro trainee', 60000], ['Engenheiro civil júnior', 85000], ['Engenheiro pleno', 120000], ['Engenheiro sênior', 180000], ['Diretor de engenharia', 320000]],
  stress: 2, pt: false, concurso: false,
  desc: 'Calcular tudo com precisão milimétrica e ver o pedreiro fazer "no olho".'
});

B.job({
  id: 'engenheiro_software', name: 'Engenheiro de software', icon: '💻', cat: 'Tecnologia',
  req: { edu: 4, major: ['computacao', 'engenharia', 'matematica'], int: 60, look: 0, minAge: 21 },
  ladder: [['Desenvolvedor júnior', 60000], ['Desenvolvedor pleno', 110000], ['Desenvolvedor sênior', 180000], ['Tech lead', 260000], ['CTO', 600000]],
  stress: 2, pt: false, concurso: false, skill: 'programacao',
  desc: 'Transformar café em código e código em bugs que você mesmo vai consertar amanhã.'
});

B.job({
  id: 'dev_games', name: 'Desenvolvedor de games', icon: '🎮', cat: 'Tecnologia',
  req: { edu: 4, major: ['computacao', 'design'], int: 55, look: 0, minAge: 21 },
  ladder: [['Desenvolvedor de games júnior', 45000], ['Desenvolvedor de games', 80000], ['Game designer líder', 150000], ['Diretor de estúdio', 260000]],
  stress: 3, pt: false, concurso: false, skill: 'programacao',
  desc: 'Fazer jogos o dia inteiro e não jogar nenhum por falta de tempo.'
});

B.job({
  id: 'cientista_dados', name: 'Cientista de dados', icon: '📊', cat: 'Tecnologia',
  req: { edu: 4, major: ['computacao', 'matematica', 'economia', 'fisica', 'engenharia'], int: 68, look: 0, minAge: 22 },
  ladder: [['Analista de dados júnior', 65000], ['Cientista de dados', 130000], ['Cientista de dados sênior', 200000], ['Head de dados', 340000]],
  stress: 2, pt: false, concurso: false, skill: 'programacao',
  desc: 'Torturar planilhas até elas confessarem.'
});

B.job({
  id: 'quimico', name: 'Químico industrial', icon: '⚗️', cat: 'Ciência',
  req: { edu: 4, major: ['quimica', 'farmacia', 'engenharia'], int: 58, look: 0, minAge: 22 },
  ladder: [['Analista de laboratório', 45000], ['Químico industrial', 75000], ['Gerente de P&D', 160000]],
  stress: 1, pt: false, concurso: false,
  desc: 'Misturar líquidos coloridos e torcer pra não explodir. Quase nunca explode.'
});

B.job({
  id: 'biologo', name: 'Biólogo', icon: '🧬', cat: 'Ciência',
  req: { edu: 4, major: ['biologia'], int: 50, look: 0, minAge: 22 },
  ladder: [['Biólogo de campo', 40000], ['Analista ambiental', 65000], ['Coordenador de pesquisa ambiental', 110000]],
  stress: 1, pt: false, concurso: false,
  desc: 'Passar três meses no mato contando sapos. E amar cada segundo.'
});

B.job({
  id: 'atuario', name: 'Atuário', icon: '🧮', cat: 'Finanças',
  req: { edu: 4, major: ['matematica', 'economia'], int: 68, look: 0, minAge: 22 },
  ladder: [['Analista atuarial', 60000], ['Atuário', 110000], ['Atuário-chefe', 220000]],
  stress: 1, pt: false, concurso: false, skill: 'xadrez',
  desc: 'Calcular com precisão quando você vai morrer. Profissionalmente.'
});

B.job({
  id: 'agronomo', name: 'Engenheiro agrônomo', icon: '🌾', cat: 'Campo',
  req: { edu: 4, major: ['agronomia'], int: 45, look: 0, minAge: 22 },
  ladder: [['Agrônomo trainee', 55000], ['Engenheiro agrônomo', 85000], ['Consultor do agro', 150000], ['Diretor de fazenda corporativa', 300000]],
  stress: 1, pt: false, concurso: false, skill: 'jardinagem',
  desc: 'Saber tudo sobre soja, solo e chuva. E ainda errar a previsão do tempo.'
});

// ---------- Escritório / Finanças ----------
B.job({
  id: 'administrador', name: 'Executivo corporativo', icon: '👔', cat: 'Escritório',
  req: { edu: 4, major: ['administracao', 'economia', 'engenharia', 'contabilidade'], int: 45, look: 15, minAge: 22 },
  ladder: [['Trainee', 50000], ['Analista', 75000], ['Gerente', 140000], ['Diretor', 320000], ['CEO', 2500000]],
  stress: 3, pt: false, concurso: false,
  desc: 'Reuniões sobre reuniões para planejar a próxima reunião. Sinergia!'
});

B.job({
  id: 'analista_rh', name: 'Analista de RH', icon: '🗃️', cat: 'Escritório',
  req: { edu: 4, major: ['psicologia', 'administracao'], int: 40, look: 10, minAge: 22 },
  ladder: [['Analista de RH júnior', 38000], ['Analista de RH', 55000], ['Gerente de RH', 110000], ['Diretor de Gente e Cultura', 220000]],
  stress: 2, pt: false, concurso: false,
  desc: 'Organizar o amigo secreto e demitir alguém na mesma tarde.'
});

B.job({
  id: 'contador', name: 'Contador', icon: '🧾', cat: 'Finanças',
  req: { edu: 4, major: ['contabilidade'], int: 45, look: 0, minAge: 22 },
  ladder: [['Assistente contábil', 34000], ['Contador', 60000], ['Contador sênior', 95000], ['Controller', 180000], ['CFO', 500000]],
  stress: 2, pt: false, concurso: false,
  desc: 'Época de imposto de renda: dormir é opcional, café é obrigatório.'
});

B.job({
  id: 'economista', name: 'Analista financeiro', icon: '💹', cat: 'Finanças',
  req: { edu: 4, major: ['economia', 'administracao', 'contabilidade', 'matematica', 'engenharia'], int: 60, look: 0, minAge: 22 },
  ladder: [['Analista financeiro júnior', 55000], ['Analista financeiro', 90000], ['Gerente de investimentos', 180000], ['Diretor financeiro', 400000], ['Economista-chefe de banco', 900000]],
  stress: 3, pt: false, concurso: false,
  desc: 'Prever o futuro da economia com 100% de certeza. E errar com 100% de confiança.'
});

// ---------- Educação ----------
B.job({
  id: 'professor', name: 'Professor', icon: '🧑‍🏫', cat: 'Educação',
  req: { edu: 4, major: ['letras', 'matematica', 'pedagogia', 'historia', 'fisica', 'quimica', 'biologia', 'filosofia', 'edfisica'], int: 45, look: 0, minAge: 21 },
  ladder: [['Professor substituto', 30000], ['Professor', 48000], ['Coordenador pedagógico', 70000], ['Diretor de escola', 95000]],
  stress: 2, pt: false, concurso: false,
  desc: 'Moldar mentes jovens por um salário que não molda nada.'
});

B.job({
  id: 'professor_universitario', name: 'Professor universitário', icon: '🎓', cat: 'Educação',
  req: { edu: 6, int: 70, look: 0, minAge: 26 },
  ladder: [['Professor visitante', 90000], ['Professor adjunto', 140000], ['Professor associado', 180000], ['Professor titular', 240000], ['Reitor', 320000]],
  stress: 1, pt: false, concurso: true,
  desc: 'Doze anos estudando pra ouvir "professor, isso cai na prova?".'
});

B.job({
  id: 'tradutor', name: 'Tradutor', icon: '🌐', cat: 'Comunicação',
  req: { edu: 4, major: ['letras', 'ri'], int: 50, look: 0, minAge: 21 },
  ladder: [['Tradutor freelancer', 36000], ['Tradutor juramentado', 60000], ['Intérprete simultâneo', 140000]],
  stress: 1, pt: false, concurso: false, skill: 'ingles',
  desc: 'Traduzir "it\'s raining cats and dogs" sem alarmar a protetora de animais.'
});

B.job({
  id: 'curador_museu', name: 'Curador de museu', icon: '🏺', cat: 'Artes',
  req: { edu: 4, major: ['historia', 'artes', 'filosofia'], int: 50, look: 0, minAge: 22 },
  ladder: [['Assistente de museu', 32000], ['Curador', 60000], ['Diretor de museu', 110000]],
  stress: 0, pt: false, concurso: false,
  desc: 'Proteger obras de arte de turistas armados com pau de selfie.'
});

B.job({
  id: 'cientista', name: 'Cientista', icon: '🔭', cat: 'Ciência',
  req: { edu: 6, major: ['fisica', 'quimica', 'biologia', 'matematica', 'medicina', 'engenharia', 'computacao', 'agronomia', 'farmacia'], int: 75, look: 0, minAge: 26 },
  ladder: [['Pesquisador pós-doc', 100000], ['Pesquisador', 150000], ['Pesquisador sênior', 220000], ['Cientista renomado', 320000]],
  stress: 1, pt: false, concurso: false,
  desc: 'Dez anos estudando uma proteína para concluir que ela é, de fato, uma proteína.'
});

B.job({
  id: 'astronauta', name: 'Astronauta', icon: '🚀', cat: 'Ciência',
  req: { edu: 5, major: ['fisica', 'engenharia'], int: 85, look: 0, minAge: 26 },
  ladder: [['Candidato a astronauta', 150000], ['Astronauta em treinamento', 220000], ['Astronauta', 400000], ['Comandante de missão orbital', 800000], ['Primeiro brasileiro a plantar mandioca em Marte', 3000000]],
  stress: 3, pt: false, concurso: false, skill: 'ingles',
  desc: 'Ir ao espaço, ver a Terra lá de cima e mesmo assim receber corrente da tia do zap.'
});

// ---------- Comunicação / Artes ----------
B.job({
  id: 'jornalista', name: 'Jornalista', icon: '📺', cat: 'Comunicação',
  req: { edu: 4, major: ['jornalismo'], int: 45, look: 30, minAge: 21 },
  ladder: [['Repórter de rua', 40000], ['Repórter de TV', 70000], ['Editor-chefe', 140000], ['Âncora do telejornal', 450000]],
  stress: 3, pt: false, concurso: false, skill: 'escrita',
  desc: 'Entrar ao vivo debaixo de chuva para informar que está chovendo.'
});

B.job({
  id: 'redator', name: 'Redator de conteúdo', icon: '✍️', cat: 'Comunicação',
  req: { edu: 4, major: ['letras', 'jornalismo', 'publicidade', 'filosofia', 'historia'], int: 40, look: 0, minAge: 21 },
  ladder: [['Redator júnior', 32000], ['Redator', 48000], ['Editor de conteúdo', 75000], ['Head de conteúdo', 120000]],
  stress: 1, pt: false, concurso: false, skill: 'escrita',
  desc: 'Escrever "10 motivos para..." até o fim dos tempos. O motivo 7 vai te surpreender.'
});

B.job({
  id: 'publicitario', name: 'Publicitário', icon: '📢', cat: 'Comunicação',
  req: { edu: 4, major: ['publicidade', 'jornalismo', 'design'], int: 42, look: 0, minAge: 21 },
  ladder: [['Assistente de criação', 36000], ['Redator publicitário', 60000], ['Diretor de criação', 140000], ['VP de criação', 300000]],
  stress: 3, pt: false, concurso: false, skill: 'escrita',
  desc: 'Três semanas criando um slogan que o cliente vai trocar por uma ideia do sobrinho dele.'
});

B.job({
  id: 'designer', name: 'Designer gráfico', icon: '🎨', cat: 'Artes',
  req: { edu: 4, major: ['design', 'artes', 'publicidade'], int: 35, look: 0, minAge: 21 },
  ladder: [['Designer júnior', 36000], ['Designer pleno', 60000], ['Designer sênior', 90000], ['Diretor de arte', 150000]],
  stress: 2, pt: false, concurso: false, skill: 'desenho',
  desc: '"Dá pra deixar a logo maior?" "Moderno, mas clássico." "Coloca um degradê."'
});

B.job({
  id: 'arquiteto', name: 'Arquiteto', icon: '📐', cat: 'Engenharia',
  req: { edu: 4, major: ['arquitetura'], int: 55, look: 0, minAge: 22 },
  ladder: [['Arquiteto júnior', 48000], ['Arquiteto', 80000], ['Arquiteto sênior', 130000], ['Arquiteto premiado', 250000]],
  stress: 2, pt: false, concurso: false, skill: 'desenho',
  desc: 'Projetar casas com pé-direito duplo e janelas que ninguém consegue limpar.'
});

B.job({
  id: 'estilista', name: 'Estilista', icon: '👗', cat: 'Moda',
  req: { edu: 4, major: ['moda', 'design', 'artes'], int: 30, look: 30, minAge: 21 },
  ladder: [['Assistente de estilo', 30000], ['Estilista', 55000], ['Estilista-chefe de grife', 120000], ['Diretor criativo de maison', 400000]],
  stress: 2, pt: false, concurso: false, skill: 'desenho',
  desc: 'Decretar que bege é o novo preto. E, na estação seguinte, que preto é o novo bege.'
});

B.job({
  id: 'cineasta', name: 'Cineasta', icon: '🎬', cat: 'Artes',
  req: { edu: 4, major: ['cinema'], int: 40, look: 0, minAge: 21 },
  ladder: [['Assistente de produção', 30000], ['Diretor de curtas', 45000], ['Diretor de longas', 120000], ['Cineasta premiado em festival europeu', 300000]],
  stress: 2, pt: false, concurso: false, skill: 'fotografia',
  desc: 'Filmar três horas em preto e branco sobre uma cadeira. Aplausos de pé em Cannes.'
});

B.job({
  id: 'ator_teatro', name: 'Ator de teatro', icon: '🎭', cat: 'Artes',
  req: { edu: 4, major: ['teatro', 'cinema'], int: 25, look: 20, minAge: 20 },
  ladder: [['Figurante de peça', 20000], ['Ator de teatro', 32000], ['Protagonista de temporada', 55000], ['Lenda dos palcos', 110000]],
  stress: 2, pt: false, concurso: false, skill: 'atuacao',
  desc: 'Morrer em cena oito vezes por semana. Para 12 pessoas e a sua mãe.'
});

// ---------- Gastronomia / Aviação ----------
B.job({
  id: 'chef', name: 'Chef de cozinha', icon: '👨‍🍳', cat: 'Gastronomia',
  req: { edu: 4, major: ['gastronomia'], int: 30, look: 0, minAge: 20 },
  ladder: [['Cozinheiro de praça', 30000], ['Sous-chef', 55000], ['Chef de cozinha', 90000], ['Chef estrelado', 250000]],
  stress: 3, pt: false, concurso: false, skill: 'culinaria',
  desc: 'Gritar "SIM, CHEF!" por anos até virar o chef que é gritado.'
});

B.job({
  id: 'piloto', name: 'Piloto de avião', icon: '✈️', cat: 'Aviação',
  req: { edu: 4, major: ['aviacao'], int: 60, look: 0, minAge: 22 },
  ladder: [['Copiloto', 120000], ['Comandante', 300000], ['Comandante internacional', 450000], ['Chefe de pilotos', 550000]],
  stress: 2, pt: false, concurso: false, skill: 'ingles',
  desc: '"Senhoras e senhores, aqui quem fala é o comandante." Melhor frase de efeito do mundo.'
});

})();
