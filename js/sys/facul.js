/* BoboLife — vida universitária e pós-graduação: semestres, CR, marcos, TCC, defesa, trancamento e jubilamento (prefixo uv_) */
'use strict';
(function () {
const B = window.B;
const S = B.sys.school;
const C = B.sys.career;
const UI = () => B.ui;
// estado: G.uv = { c: curso acompanhado (histórico, TCC, marcos), cv, xp, est, orient, tr (trancamento), pend (formatura do ano) }
const NOVO = () => ({ cv: 0, xp: 0 });
const U = () => { const G = B.G; return G.uv || (G.uv = NOVO()); };
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
const r1 = v => Math.round(v * 10) / 10;
const fcr = v => r1(v).toFixed(1).replace('.', ',');
const sh = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = B.rand(0, i); const t = b[i]; b[i] = b[j]; b[j] = t; } return b; };
const lista = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1] : a.join('');
const addCv = (u, d) => { u.cv = cl((u.cv || 0) + d, 0, 10); };
// frase ainda não usada nesta vida (world.js); sem ele, sorteio simples
const fresh = (k, arr) => (B.freshPick ? B.freshPick(k, arr) : B.pick(arr));
const popAdd = d => { const e = B.G.edu; e.pop = cl(Math.round((e.pop ?? 50) + d), 0, 100); };
const polXP = d => { B.G.flags.politicalXP = (B.G.flags.politicalXP || 0) + d; };
const estuda = G => !!(G && G.edu && (G.edu.stage === 'facul' || G.edu.stage === 'pos'));
const br = G => G.country === 'BR';
const nomeCurso = id => { const m = B.majorDef(id || B.G.edu.major); return m ? m.name : 'seu curso'; };
const cvTxt = n => n >= 6 ? 'Impressiona quem lê' : n >= 3 ? 'Respeitável' : n >= 1 ? 'Com alguma coisa dentro' : 'Em branco';
// idade (em anos de vida) em que um evento de uma vez só disparou; null se nunca
const evAge = id => { const v = B.G && B.G.evDone ? B.G.evDone[id] : null; return typeof v === 'number' ? v : null; };
// jubilamento: CR abaixo de 4,0 em 5 semestres seguidos; trancamento vale 5 anos
const JUB_CR = 4, JUB_N = 5, TRANC_ANOS = 5;

// ---------- curso acompanhado ----------
const ck = G => { const e = G.edu; return e.stage === 'pos' ? 'pos' + (e.posLevel === 6 ? 6 : 5) + ':' + e.major : 'facul:' + e.major; };
// curso atual (cria o registro se o curso mudou ou se é uma matrícula nova depois de jubilar/trancar); só para quem está estudando
const cur = G => {
  const u = U(), k = ck(G);
  if (!u.c || u.c.k !== k || u.c.fim != null || u.c.jub != null) {
    u.c = { k, kind: G.edu.stage, major: G.edu.major, lvl: G.edu.posLevel, h: [], low: 0, dp: '', sit: 'ok', on: false, atlF: B.flag('sc_atletica') || null, rs0: u.seen ? !!B.flag('research') : false };
    u.seen = true;
  }
  return u.c;
};
// curso atual sem criar nada (para condições de eventos e menus)
const curRO = G => { const u = G && G.uv; return u && u.c && estuda(G) && u.c.k === ck(G) && u.c.fim == null && u.c.jub == null ? u.c : null; };
const sitTxt = c => c.sit === 'jub' ? `Jubilamento à vista: ${c.low} semestres seguidos com CR abaixo de ${fcr(JUB_CR)}.` : c.dp ? `DP em ${c.dp}: uma matéria pendurada.` : 'Regular: frequência em dia e nenhuma pendência.';

// ---------- matérias por área ----------
const MAT = {
  eng: ['Cálculo I', 'Álgebra Linear', 'Física I', 'Desenho Técnico', 'Química Geral', 'Cálculo II', 'Física II', 'Resistência dos Materiais', 'Mecânica dos Fluidos', 'Programação em C', 'Estatística Aplicada', 'Termodinâmica'],
  arq: ['Desenho Arquitetônico', 'História da Arquitetura', 'Plástica', 'Cálculo I', 'Projeto de Arquitetura I', 'Conforto Ambiental', 'Topografia', 'Urbanismo', 'Sistemas Estruturais'],
  avi: ['Teoria de Voo', 'Meteorologia Aeronáutica', 'Navegação Aérea', 'Regulamentação Aeronáutica', 'Inglês Técnico', 'Física I', 'Motores e Sistemas', 'Segurança de Voo'],
  comp: ['Lógica Matemática', 'Algoritmos e Estruturas de Dados', 'Banco de Dados', 'Cálculo I', 'Arquitetura de Computadores', 'Redes de Computadores', 'Engenharia de Software', 'Sistemas Operacionais'],
  mat: ['Cálculo I', 'Álgebra Linear', 'Geometria Analítica', 'Lógica Matemática', 'Análise Real', 'Probabilidade', 'Teoria dos Números', 'Cálculo II'],
  fis: ['Física I', 'Cálculo I', 'Mecânica Clássica', 'Física Experimental', 'Eletromagnetismo', 'Álgebra Linear', 'Termodinâmica', 'Ondas e Óptica'],
  qui: ['Química Geral', 'Química Orgânica I', 'Química Analítica', 'Físico-Química', 'Cálculo I', 'Laboratório de Química', 'Bioquímica Básica', 'Química Inorgânica'],
  med: ['Anatomia Humana', 'Histologia', 'Bioquímica', 'Fisiologia', 'Semiologia', 'Patologia Geral', 'Farmacologia', 'Clínica Médica I'],
  saude: ['Anatomia', 'Bioquímica', 'Microbiologia', 'Fisiologia', 'Farmacologia', 'Epidemiologia', 'Ética Profissional em Saúde', 'Parasitologia'],
  bio: ['Biologia Celular', 'Zoologia dos Invertebrados', 'Botânica', 'Genética', 'Ecologia', 'Bioquímica', 'Evolução', 'Microbiologia'],
  psi: ['Psicologia do Desenvolvimento', 'Teorias da Personalidade', 'Estatística', 'Neuroanatomia', 'Ética em Psicologia', 'Psicopatologia', 'Psicologia Social', 'Métodos de Pesquisa'],
  dir: ['Introdução ao Estudo do Direito', 'Direito Civil I', 'Direito Constitucional', 'Teoria Geral do Estado', 'Direito Penal I', 'Direito Romano', 'Filosofia do Direito', 'Sociologia Jurídica', 'Direito Processual Civil'],
  adm: ['Teoria Geral da Administração', 'Microeconomia', 'Macroeconomia', 'Contabilidade Básica', 'Matemática Financeira', 'Estatística', 'Direito Empresarial', 'Gestão de Pessoas', 'Marketing'],
  com: ['Teorias da Comunicação', 'Redação Jornalística', 'Fotojornalismo', 'Semiótica', 'Ética e Legislação da Comunicação', 'Criação Publicitária', 'Pesquisa de Opinião', 'Produção em Áudio e Vídeo'],
  hum: ['Introdução à Filosofia', 'Sociologia', 'Ciência Política', 'Metodologia Científica', 'História Contemporânea', 'Antropologia', 'Ética', 'Teoria Política', 'História do Brasil', 'Economia Política'],
  art: ['Desenho de Observação', 'História da Arte', 'Teoria da Cor', 'Oficina de Ateliê', 'Fotografia', 'Estética', 'Composição Visual', 'Introdução ao Audiovisual'],
  mus: ['Teoria Musical', 'Percepção Musical', 'Harmonia I', 'História da Música', 'Prática de Conjunto', 'Contraponto', 'Instrumento I', 'Canto Coral'],
  cen: ['Interpretação I', 'História do Teatro', 'Linguagem Audiovisual', 'Roteiro', 'Direção de Atores', 'Expressão Vocal', 'Montagem', 'Dramaturgia'],
  let: ['Teoria Literária', 'Linguística I', 'Literatura Brasileira', 'Latim', 'Redação Acadêmica', 'Literatura Portuguesa', 'Semântica', 'Leitura e Produção de Texto'],
  ped: ['Didática', 'Psicologia da Educação', 'Políticas Educacionais', 'Alfabetização', 'História da Educação', 'Currículo e Avaliação', 'Libras', 'Estágio Supervisionado'],
  edf: ['Anatomia Funcional', 'Fisiologia do Exercício', 'Cinesiologia', 'Atletismo', 'Natação Didática', 'Pedagogia do Esporte', 'Ginástica Básica', 'Primeiros Socorros'],
  agro: ['Solos e Fertilidade', 'Botânica Agrícola', 'Genética Vegetal', 'Irrigação e Drenagem', 'Cálculo I', 'Entomologia', 'Zootecnia Básica', 'Economia Rural'],
  gas: ['Técnicas de Cozinha', 'Higiene e Segurança Alimentar', 'Nutrição Básica', 'Gestão de Restaurantes', 'Panificação', 'Confeitaria', 'Custos de Cozinha', 'Harmonização'],
  pos: ['Seminário de Pesquisa', 'Metodologia Científica Avançada', 'Estatística para Pesquisa', 'Leitura Dirigida I', 'Tópicos Especiais', 'Estágio em Docência', 'Redação de Artigos', 'Ética na Pesquisa']
};
const AREA = { engenharia: 'eng', arquitetura: 'arq', aviacao: 'avi', computacao: 'comp', matematica: 'mat', fisica: 'fis', quimica: 'qui', medicina: 'med', enfermagem: 'saude', odontologia: 'saude', farmacia: 'saude', veterinaria: 'saude', nutricao: 'saude', biologia: 'bio', psicologia: 'psi', direito: 'dir', administracao: 'adm', economia: 'adm', contabilidade: 'adm', jornalismo: 'com', publicidade: 'com', historia: 'hum', filosofia: 'hum', ri: 'hum', edfisica: 'edf', artes: 'art', moda: 'art', design: 'art', musica: 'mus', teatro: 'cen', cinema: 'cen', letras: 'let', pedagogia: 'ped', agronomia: 'agro', gastronomia: 'gas' };
const areaOf = id => AREA[id] || 'hum';
const newSubs = (G, c) => {
  const pool = c.kind === 'pos' ? MAT.pos : (MAT[areaOf(c.major)] || MAT.hum);
  const s = sh(pool);
  c.sub = [s.slice(0, 4), s.slice(4, 8)];
};
const ensureSubs = (G, c) => { if (!c.sub) newSubs(G, c); };

// ---------- temas de TCC, banca e orientação ----------
const TEMAS = {
  eng: ['Análise de vibrações em pontes de concreto', 'Aproveitamento de água da chuva em prédios do bairro', 'Um robô que recolhe garrafas PET', 'Vazamento em caixa-d’água: um estudo do teto do vizinho', 'Passarela que ninguém usa: fluxo e atalho', 'Tijolo de entulho em casas populares'],
  arq: ['Puxadinhos: arquitetura espontânea na periferia', 'Ventilação natural em casas de laje', 'A calçada brasileira como pista de obstáculos', 'O banheiro de rodoviária como projeto', 'Sombra: um direito urbano', 'Reforma sem planta: memórias de um pedreiro'],
  avi: ['Atrasos em aeroportos regionais: causas e desculpas', 'Ergonomia da poltrona da classe econômica', 'Comunicação em inglês técnico na torre de controle', 'Turbulência e medo: o que a tripulação diz', 'Pista curta, chuva e bom senso', 'A mala extraviada: rotas e destinos'],
  comp: ['Um app para marcar consulta no posto de saúde', 'Compressão de imagens de churrasco sem perder a graça', 'Chatbot que responde a tia do zap', 'Previsão de fila em padaria com dados abertos', 'Um corretor ortográfico que não julga', 'Senha de roteador: hábitos e consequências'],
  mat: ['Probabilidade no jogo do bicho (só na teoria)', 'Padrões em séries de números aleatórios', 'Um método numérico para dividir a conta do bar', 'A geometria da pizza dividida em sete', 'Filas de banco e distribuição de Poisson', 'O sudoku como sistema de equações'],
  fis: ['Medição de atrito em carrinho de supermercado', 'Ondas sonoras em quadra de escola', 'Termodinâmica do café da manhã', 'A queda do pão com manteiga: resultados finais', 'Acústica de banheiro e afinação', 'Eficiência do ventilador apontado para a parede'],
  qui: ['Síntese de sabão caseiro com óleo de cozinha', 'Análise de pH da água da torneira do bairro', 'Corrosão em latas de refrigerante', 'Por que o feijão gruda: uma abordagem térmica', 'Corantes naturais de beterraba em tecido', 'Ferrugem em portão de praia'],
  med: ['Efeito do café da manhã na atenção dos plantonistas', 'Perfil epidemiológico de gripes em escolas', 'Dor lombar em motoristas de aplicativo', 'Letra de médico: legibilidade em 400 receitas', 'Pressão alta em dia de clássico', 'Sono de residentes: dados parciais, por falta de sono'],
  saude: ['Prevalência de cárie em crianças da escola municipal', 'Saúde mental de estudantes de faculdade', 'Hábitos de higiene em feiras livres', 'Vacinação em dia de chuva', 'Quedas de idosos em tapetes de sala', 'Hidratação de carteiros no verão'],
  bio: ['Diversidade de formigas em canteiros urbanos', 'Polinização em hortas comunitárias', 'O pombo da praça: ecologia de uma espécie subestimada', 'Sapos em piscina abandonada', 'O bem-te-vi e o alarme de carro', 'Fungos em geladeira de república'],
  psi: ['Ansiedade em grupos de ZapZap da família', 'Sono e rendimento em estudantes de cursinho', 'Memória afetiva e comida de vó', 'O luto por plantas de apartamento', 'Procrastinação: resultados entregues com atraso', 'Quem fala sozinho no mercado, e por quê'],
  dir: ['A função social da praça do bairro', 'Responsabilidade civil por fila de banco', 'Direito de vizinhança e o cachorro do vizinho', 'O fiado como contrato verbal', 'Guarda compartilhada de bicho de estimação', 'Barulho de obra aos sábados: limites'],
  adm: ['Consumo de pão de queijo na periferia', 'A reforma tributária e o preço do cafezinho', 'Gestão de estoque na padaria da esquina', 'O cafezinho como ferramenta de gestão', 'Reunião que podia ser bilhete: custos ocultos', 'Sucessão familiar em bancas de jornal'],
  com: ['Notícia falsa no grupo de ZapZap da família', 'O jingle de carro de som como patrimônio cultural', 'Memes como linguagem: um estudo de caso', 'A previsão do tempo como gênero dramático', 'Cartazes de cachorro perdido: forma e função', 'O locutor de supermercado e a sua plateia'],
  hum: ['A praça do bairro como espaço político', 'A ética do jeitinho: uma investigação', 'Diplomacia de churrasco: acordos informais entre vizinhos', 'História oral da fila do pão', 'A cadeira na calçada como instituição', 'Apelidos de rua e memória do bairro'],
  art: ['Coleção de cerâmicas de cozinha de avó', 'Fotografia de feiras livres ao amanhecer', 'Um curta sobre a vó que não aceita Pix', 'Azulejos de banheiro como paisagem', 'Desenhos feitos ao telefone', 'Escultura em sabão de coco'],
  mus: ['A harmonia do arrocha', 'Flauta doce na escola: trauma ou método?', 'A percussão nas baterias de escola de samba mirim', 'O assobio de portão como sinal musical', 'Afinação de sinos de igreja pequena', 'Canções de ninar que assustam'],
  cen: ['O figurante de novela como personagem esquecido', 'Teatro de rua para uma plateia que não pediu', 'O plano-sequência em festa de aniversário infantil', 'O ponto: a voz que ninguém aplaude', 'Quedas em cena, de propósito ou não', 'Luz de abajur no teatro de garagem'],
  let: ['Gírias na conversa de grupo da família', 'Os clássicos da literatura lidos em áudio de ZapZap', 'Tradução de "bobo": uma análise semântica', 'O bilhete de geladeira como gênero literário', 'Placas com erro e o que elas querem dizer', 'Romances começados e nunca terminados'],
  ped: ['Alfabetização com jogos de tabuleiro', 'Escola de tempo integral em cidade pequena', 'Recreio como espaço de aprendizagem', 'A lancheira e a troca de lanche', 'O aluno que pergunta: estudo de um caso', 'Contar histórias em dia de chuva'],
  edf: ['Frequência de treino em academias de bairro', 'Jogos cooperativos em aulas de Educação Física', 'Lesões em atletas amadores de futsal', 'Queimada: regras não escritas', 'O último a ser escolhido: um acompanhamento', 'Caminhada em volta do quarteirão e pressão arterial'],
  agro: ['Compostagem em hortas urbanas', 'Irrigação por gotejamento em pequenas propriedades', 'Pragas do milho na safrinha', 'A horta de laje e o gato', 'Abelhas sem ferrão em quintais', 'Conversas de produtores sobre a chuva'],
  gas: ['Pão de queijo: 40 receitas e uma conclusão', 'Desperdício de alimentos em restaurantes por quilo', 'Harmonização de cachaça com sobremesa', 'A receita da avó sem medidas: tentativa de medir', 'O ponto do brigadeiro: consenso impossível', 'Marmita: conservação e saudade']
};
const SUBT = ['um estudo de caso', 'evidências de campo', 'uma abordagem longitudinal', 'novas perspectivas', 'uma revisão crítica'];
// o tema não repete na família: a escolha lembra das últimas vidas
const tema = id => { const a = TEMAS[areaOf(id)] ? areaOf(id) : 'hum'; return B.freshPick ? B.freshPick('uv_tema_' + a, TEMAS[a]) : B.pick(TEMAS[a]); };
const temaPos = id => `${tema(id)}: ${B.pick(SUBT)}`;
// a mesma lista de professores dos eventos de faculdade (school2.js), com gênero
const PROFS_U = [['Prof. Dr. Anselmo', 'm'], ['Profa. Dra. Beatriz', 'f'], ['Prof. Dr. Clóvis', 'm'], ['Profa. Dra. Heloísa', 'f'], ['Prof. Dr. Ubiratan', 'm'], ['Profa. Dra. Marisa', 'f'], ['Prof. Dr. Teodoro', 'm'], ['Profa. Dra. Leonor', 'f']];
const banca = (n, fora) => lista(sh(PROFS_U.map(x => x[0]).filter(x => x !== fora)).slice(0, n));
const oOrient = pf => pf && pf.g === 'f' ? 'Orientadora' : 'Orientador';

// ---------- orientadores (NPC professor) ----------
const newProf = pf => {
  const g = pf && pf.g ? pf.g : (B.chance(0.5) ? 'm' : 'f');
  const first = pf && pf.n ? pf.n.replace(/^Profa?\.\s+Dra?\.\s+/, '') : undefined;
  const job = g === 'f' ? 'Professora universitária' : 'Professor universitário';
  const p = B.newNpc({ rel: 'conhecido', g, first, job, age: B.rand(38, 62), bond: B.rand(48, 62) });
  p.job = job;
  return { id: p.id, n: (g === 'f' ? 'Profa. Dra. ' : 'Prof. Dr. ') + B.first(p), g };
};
// iniciação científica: orientador do curso atual (se veio do convite do evento sc_ic_convite, é a mesma pessoa)
const ensureIC = (G, u, c) => {
  if (c.ic || c.kind !== 'facul') return;
  const pf = u.icPf && G.year - (u.icPf.y || 0) <= 1 ? u.icPf : null;
  c.ic = newProf(pf);
  u.icPf = null;
  u.icLast = { n: c.ic.n, g: c.ic.g, id: c.ic.id, m: c.major };
};
// pós: orientador (o da IC, se for da mesma área) e tema
const ensurePos = (G, u, c) => {
  const m = G.edu.major;
  if (!u.orient || u.orientM !== m) {
    u.orient = u.icLast && u.icLast.m === m ? { n: u.icLast.n, g: u.icLast.g, id: u.icLast.id } : newProf();
    u.orientM = m;
  }
  if (!c.tema) c.tema = temaPos(m);
};

// ---------- semestres ----------
const DP_TXT = [
  x => `Você ficou de DP em ${x}. A prova de segunda chamada é a mesma, só que com mais raiva.`,
  x => `DP em ${x}: a matéria volta no próximo semestre, com o mesmo professor e a mesma piada.`,
  x => `Sua média em ${x} não bateu. Agora você tem uma segunda chance de sofrer com ${x}.`,
  x => `Você ficou de DP em ${x} por dois décimos. Foi ao gabinete pedir os dois décimos e voltou com uma bala.`,
  x => `DP em ${x}. O professor disse “até logo” na porta, e foi a primeira frase dele que você entendeu inteira.`,
  x => `${x} ficou para o próximo semestre. O livro ainda está no plástico, o que ajuda na revenda.`
];
const jubilate = (G, u, c) => {
  const e = G.edu, nome = nomeCurso(c.major);
  e.stage = 'done'; e.cost = 0; e.year = 0; e.payer = null; e.scholar = false;
  c.on = false; c.jub = G.year - 1; c.low = 0; c.dp = ''; c.sit = 'ok';
  if (c.tcc) c.tcc.res = true;
  u.jub = (u.jub || 0) + 1;
  if (u.est) { B.log(`O estágio em ${u.est.co} acabou junto com a matrícula.`); u.est = null; }
  B.stat('hap', -8);
  B.log(`Você foi jubilad${B.o()} de ${nome}: CR baixo por tempo demais. O diploma vai ter que esperar outro vestibular.`, 'bad');
  B.memory(`Jubilad${B.o()} de ${nome}`, '📉');
  B.softPop({ icon: '📉', title: 'Jubilamento', text: `A coordenação mandou a carta: CR abaixo de ${fcr(JUB_CR)} por ${JUB_N} semestres seguidos. Você está jubilad${B.o()} de ${nome}. Dá para tentar de novo, se houver vaga e coragem.`, choices: [{ t: 'Guardar o histórico numa caixa', fx: () => 'Você guardou o histórico escolar numa caixa de sapato. Os sapatos você usou para ir perguntar o preço em outra faculdade.' }] });
};
// fecha o ano letivo que acabou (dois semestres); final = ano da formatura
const closeYear = (G, u, c, final) => {
  const e = G.edu, yEnd = G.year - 1, fac = c.kind === 'facul';
  ensureSubs(G, c);
  const base = (e.grade ?? 50) / 10;
  const tr = (B.trait('genio') ? 0.2 : 0) - (B.trait('preguicoso') ? 0.2 : 0);
  let alerta = false;
  const res = [0, 1].map(i => {
    const cr = cl(r1(base + B.rand(-6, 6) / 10 + tr), 0, 10);
    const dp = cr < 5.5 && B.chance(cr < 4.5 ? 0.8 : 0.4) ? (B.pick(c.sub[i] || []) || '') : '';
    c.h.push([yEnd, i + 1, Math.round(cr * 10), dp]);
    if (fac) { c.low = cr < JUB_CR ? (c.low || 0) + 1 : 0; if (c.low === 3) alerta = true; }
    return { cr, dp };
  });
  c.h = c.h.slice(-12);
  const a = res[0], b = res[1];
  c.lcr = [a.cr, b.cr];
  c.dp = b.dp || '';
  c.sit = fac && c.low >= 3 ? 'jub' : c.dp ? 'dp' : 'ok';
  const avg = (a.cr + b.cr) / 2;
  // greve no ano que passou (eventos x_greve e sc_greve_assembleia): o semestre atrasou
  const greve = ['x_greve', 'sc_greve_assembleia'].some(id => evAge(id) === G.me.age - 1);
  const c1 = fcr(a.cr), c2 = fcr(b.cr);
  B.log(`${B.freshPick(avg >= 7.5 ? 'fa_ano_b' : avg < 5 ? 'fa_ano_r' : 'fa_ano_m', avg >= 7.5 ? [
    `Ano letivo de ${yEnd} fechado: CR ${c1} no 1º semestre e ${c2} no 2º. Pediram o seu caderno emprestado. Voltou com marca de copo.`,
    `CR ${c1} e depois ${c2} em ${yEnd}. Citaram o seu trabalho em aula e erraram o seu nome.`,
    `Fechou ${yEnd} com CR ${c1} no 1º semestre e ${c2} no 2º. Na biblioteca já tem uma cadeira com o formato das suas costas.`,
    `CR ${c1} no 1º semestre de ${yEnd}, ${c2} no 2º. Um calouro perguntou qual era o seu segredo. Era café.`,
    `As notas de ${yEnd} saíram de madrugada: CR ${c1} e ${c2}. Você viu um minuto depois.`,
    `${yEnd} na faculdade: CR ${c1}, depois ${c2}. Você dormiu oito horas uma vez, em agosto.`,
    `CR ${c1} e ${c2} em ${yEnd}. Você marcou de estudar em grupo e acabou dando aula em grupo.`,
    `As notas de ${yEnd}: CR ${c1} no 1º semestre, ${c2} no 2º. O bibliotecário guarda a sua mesa com um casaco.`,
    `Em ${yEnd}, CR ${c1} e depois ${c2}. Na prova final, você pediu mais uma folha, e a sala inteira suspirou.`,
    `${yEnd} terminou com CR ${c1} e ${c2}. Numa festa, te apresentaram como “a nota da turma”.`,
    `CR ${c1} no 1º semestre e ${c2} no 2º. Em ${yEnd}, você achou um erro no gabarito, e o professor agradeceu entre os dentes.`,
    `Fim de ${yEnd}: CR ${c1}, depois ${c2}. O seu resumo circulou tanto que voltou para você, com a capa de outra pessoa.`
  ] : avg < 5 ? [
    `CR ${c1} no 1º semestre de ${yEnd} e ${c2} no 2º. O sistema mostra em vermelho, como se precisasse.`,
    `Ano letivo de ${yEnd} fechado: CR ${c1} e depois ${c2}. Um professor perguntou se você era da turma. Em novembro.`,
    `As notas de ${yEnd}: CR ${c1} e ${c2}. Na lista de presença, a sua assinatura tem três letras diferentes.`,
    `Fechou ${yEnd} com CR ${c1} no 1º semestre e ${c2} no 2º. Na cantina, a sua frequência é exemplar.`,
    `CR ${c1} e ${c2}. Em ${yEnd}, você fez planos de estudo lindos, com caneta de quatro cores.`,
    `${yEnd} na faculdade: CR ${c1}, depois ${c2}. Você abriu o portal, fechou o portal e conferiu se o portal era o seu.`,
    `CR ${c1} e ${c2} em ${yEnd}. A professora devolveu a prova virada para baixo e deu dois tapinhas nela.`,
    `Fim de ${yEnd}: CR ${c1}, depois ${c2}. Você estudou o capítulo certo do livro de outra matéria.`,
    `Em ${yEnd}, CR ${c1} no 1º semestre e ${c2} no 2º. Alguém copiou de você e depois veio reclamar.`
  ] : [
    `Ano letivo de ${yEnd} fechado: CR ${c1} no 1º semestre e ${c2} no 2º.`,
    `CR ${c1} no 1º semestre e ${c2} no 2º. Em ${yEnd}, o trabalho em grupo teve cinco nomes e dois autores.`,
    `${yEnd} na faculdade: CR ${c1}, depois ${c2}. Você aprendeu a matéria e a hora em que a cantina repõe a sobremesa.`,
    `CR ${c1} e ${c2} em ${yEnd}. Você perguntou sete vezes se “isso caía na prova”. Caiu a nota de rodapé.`,
    `As notas de ${yEnd}: CR ${c1} no 1º semestre, ${c2} no 2º. Uma delas veio com um ponto de interrogação a lápis.`,
    `Fechou ${yEnd} com CR ${c1} e ${c2}. O xerox do semestre pesa quatro quilos, e você leu uns dois.`,
    `CR ${c1} no 1º semestre de ${yEnd} e ${c2} no 2º. Você entendeu tudo na véspera da prova, já com o galo cantando, e esqueceu no caminho.`,
    `CR ${c1} e ${c2} em ${yEnd}. O professor escreveu “interessante” na margem, e você passou a semana sem saber se era bom.`,
    `Fim de ${yEnd}: CR ${c1} no 1º semestre e ${c2} no 2º. Você apresentou um seminário inteiro olhando para a parede do fundo. A parede gostou.`,
    `Em ${yEnd}, CR ${c1}, depois ${c2}. A aula das sete da manhã contou com a presença do seu corpo.`,
    `As notas de ${yEnd} saíram: CR ${c1} e ${c2}. Em abril você descobriu que a sala era outra. A matéria também.`,
    `${yEnd} na faculdade: CR ${c1} e ${c2}. Você comprou quatro marca-textos e leu um texto.`,
    `CR ${c1} no 1º semestre, ${c2} no 2º. Em ${yEnd}, a sua frase mais dita foi “manda no grupo”.`,
    `Ano de ${yEnd} fechado com CR ${c1} e ${c2}. A impressora da faculdade funcionou uma vez, e você estava lá para ver.`
  ])}${greve ? ' Com a reposição da greve, o 2º semestre só acabou em março.' : ''}`, avg >= 7.5 ? 'good' : avg < 5 ? 'bad' : '');
  if (b.dp && !final) B.log(fresh('uv_dp', DP_TXT)(b.dp), 'bad');
  if (alerta && !final && c.low >= 3 && c.low < JUB_N) B.log(`Jubilamento à vista: CR abaixo de ${fcr(JUB_CR)} em ${c.low} semestres seguidos. A coordenação mandou um e-mail em caixa-alta.`, 'bad');
  if (!final && fac && (c.low || 0) >= JUB_N) { jubilate(G, u, c); return 'jub'; }
  if (!final) newSubs(G, c);
  return '';
};

// ---------- estágio ----------
const ESTAGIO_CO = {
  ex: ['uma startup de software com cachorro no escritório', 'uma construtora que chama planilha de "sistema"', 'uma fábrica de parafusos com crachá magnético', 'um laboratório de controle de qualidade com jaleco de brinde'],
  sa: ['um hospital universitário com café de garrafa térmica', 'uma clínica popular do bairro', 'um laboratório de análises clínicas que abre às 6h'],
  di: ['um escritório de advocacia com sala de jogos e zero tempo para jogar', 'a defensoria pública, com fila desde as 7h', 'o fórum da cidade, carimbando processo de 1998'],
  hu: ['uma consultoria com café infinito', 'uma agência de publicidade com pufe e prazo', 'a secretaria de cultura da prefeitura', 'uma editora pequena que ainda usa fax'],
  ar: ['um estúdio de criação com mais plantas que funcionários', 'uma produtora que grava casamento no fim de semana', 'um ateliê que aceita pagamento em elogio']
};
const GRUPO = { eng: 'ex', arq: 'ex', avi: 'ex', comp: 'ex', mat: 'ex', fis: 'ex', qui: 'ex', agro: 'ex', med: 'sa', saude: 'sa', bio: 'sa', psi: 'sa', edf: 'sa', dir: 'di', art: 'ar', mus: 'ar', cen: 'ar', gas: 'ar' };
const estagioCo = id => { const g = GRUPO[areaOf(id)] || 'hu'; return id === 'gastronomia' ? 'a cozinha de um restaurante de bairro com chef temperamental' : B.pick(ESTAGIO_CO[g]); };
const estagioStart = () => {
  const G = B.G, u = U(), e = G.edu;
  if (u.est || e.stage !== 'facul') return null;
  if (G.job && G.job.id === 'estagiario') return { t: `Você já é ${B.g('estagiário', 'estagiária')} pelo menu de empregos. Dois estágios ao mesmo tempo é lenda urbana.`, icon: '💼' };
  if (G.job && !(C && C.isPartTime && C.isPartTime())) return { t: 'Com emprego de tempo integral, não sobra horário para estágio. Sobra só a vontade.', icon: '💼' };
  const co = estagioCo(e.major);
  u.est = { k: ck(G), co, n: 0, y: G.year };
  B.stat('hap', 3);
  return { t: `Você começou o estágio em ${co}. Bolsa de ${B.fmt(B.price(800))} por mês, vale-transporte prometido e um crachá com foto de quem acabou de acordar.`, icon: '💼', c: 'good', keep: true };
};
const estagioFim = (G, u, why) => {
  const st = u.est; if (!st) return;
  u.est = null; u.estLast = G.year;
  if ((st.n || 0) < 1) return;
  u.xp = (u.xp || 0) + 1; addCv(u, 1);
  let efetiva = '';
  if (!G.flags.sc_estagio_promessa && B.chance(cl(0.3 + ((G.edu.grade || 50) - 50) / 200, 0.1, 0.6))) {
    B.setFlag('sc_estagio_promessa', st.k.split(':')[1]);
    efetiva = ' E ainda disseram para você ligar quando tiver o diploma.';
  }
  B.log(why === 'formou'
    ? `O estágio em ${st.co} terminou junto com a faculdade: carta de recomendação e experiência de verdade no currículo.${efetiva}`
    : `Fim do estágio em ${st.co}: carta de recomendação, experiência no currículo e a certeza de que o café é de graça só para quem chega antes das 8h.${efetiva}`, 'good');
};
const estagioPay = (G, u, c) => {
  const st = u.est; if (!st || st.k !== c.k) return;
  B.earn(B.price(9600));
  st.n = (st.n || 0) + 1;
  if (st.n >= 2 && estuda(G)) estagioFim(G, u, 'fim');
};

// ---------- marcos ----------
const icReuniao = () => {
  const G = B.G, u = U(), c = curRO(G);
  if (!c || !c.ic) return null;
  if (!B.limit('uv_ic', 1)) return { t: `${c.ic.n} já respondeu seu e-mail deste ano. Foi uma resposta de três linhas e um emoji de polegar.`, icon: '🔬' };
  B.stat('int', 2);
  const ele = c.ic.g === 'f' ? 'ela' : 'ele';
  if (B.chance(0.4)) {
    addCv(u, 1); B.stat('hap', 2);
    return { t: fresh('uv_ic_ok', [
      `Reunião com ${c.ic.n}: ${ele} leu seu resumo, riscou metade e disse "dá para virar algo". Você saiu do laboratório flutuando.`,
      `Reunião com ${c.ic.n}: ${ele} gostou do gráfico e pediu para você mandar o arquivo "versão final_mesmo". Você mandou a versão 7.`,
      `Reunião com ${c.ic.n}: ${ele} disse que o seu método é "meio esquisito, mas funciona". Em orientação, isso é um abraço.`
    ]), icon: '🔬', c: 'good', keep: true };
  }
  return { t: fresh('uv_ic', [
    `Reunião com ${c.ic.n}: ${ele} pediu mais uma análise, um gráfico e um café. Você saiu com três tarefas e o café.`,
    `Reunião com ${c.ic.n}: ${ele} passou quarenta minutos falando de um artigo de 1987 e cinco minutos do seu experimento.`,
    `Reunião com ${c.ic.n}: o projetor não funcionou, então ${ele} desenhou tudo no quadro, com a letra mais bonita da faculdade.`
  ]), icon: '🔬', keep: true };
};
const monitoria = () => {
  const G = B.G, u = U(), e = G.edu, c = curRO(G);
  if (!c || c.kind !== 'facul' || c.monY === G.year) return null;
  if ((e.grade || 0) < 60) return { t: 'A coordenação disse que monitoria é para quem tira nota boa. Você ainda não é esse tipo de aluno. Ainda.', icon: '🧑‍🏫' };
  c.monY = G.year;
  B.earn(B.price(2400));
  B.stat('int', 2); e.grade = cl(Math.round((e.grade || 0) + 3), 0, 100); addCv(u, 1);
  const d = B.pick(c.sub && c.sub[0] && c.sub[0].length ? c.sub[0] : MAT[areaOf(c.major)] || MAT.hum);
  // libera o evento sc_monitoria_2 (a proposta do calouro)
  B.setFlag('sc_monitor', d);
  const txt = fresh('uv_mon', [
    `Você virou ${B.g('monitor', 'monitora')} de ${d}. Duas tardes por semana tirando dúvida de calouro, e a dúvida mais comum é "isso cai na prova?".`,
    `Monitoria de ${d}: você explicou a mesma matéria onze vezes, de onze jeitos diferentes. Na décima segunda, alguém entendeu. Foi você.`,
    `Você assumiu a monitoria de ${d}. A sala de plantão tem uma mesa, duas cadeiras e uma fila que só aparece na véspera da prova.`,
    `${B.g('Monitor', 'Monitora')} de ${d}: na semana de prova, os calouros te tratam como celebridade; no resto do semestre, como desconhecid${B.o()}.`
  ]);
  return { t: txt, icon: '🧑‍🏫', c: 'good', keep: true };
};
const ejEntrar = () => {
  const G = B.G, u = U(), c = curRO(G);
  if (!c || c.ej) return null;
  c.ej = { y: G.year };
  addCv(u, 1); popAdd(3); B.stat('hap', 3);
  B.skill(['eng', 'arq', 'avi', 'comp', 'mat', 'fis', 'qui'].includes(areaOf(c.major)) ? 'programacao' : 'escrita', B.rand(3, 6));
  return { t: `Você entrou na empresa júnior como ${B.g('diretor', 'diretora')} de projetos. Sem salário, com crachá, reunião às 7h e um networking que cabe num elevador.`, icon: '🏢', c: 'good', keep: true };
};
const ejProjeto = () => {
  const u = U();
  if (!B.limit('uv_ej', 1)) return { t: 'A empresa júnior já fechou a agenda de projetos deste ano.', icon: '🗂️' };
  if (B.chance(0.6)) {
    addCv(u, 1); popAdd(2); B.stat('hap', 3);
    return { t: fresh('uv_ej_ok', [
      'O projeto para a loja do bairro deu certo: o cliente pagou a empresa júnior, elogiou e pediu proposta para o ano que vem. Para você, ficaram a experiência e uma pizza de comemoração.',
      'Pesquisa de mercado entregue no prazo: a padaria da esquina descobriu que o público gosta de pão de queijo. O pagamento foi para o caixa da EJ; o mérito, para o seu currículo.',
      'Site de um bufê entregue. O cliente chorou de emoção ao ver o botão do ZapZap no lugar certo.'
    ]), icon: '🏢', c: 'good', keep: true };
  }
  B.stat('hap', -2); B.stat('hea', -1);
  return { t: fresh('uv_ej_ruim', ['O projeto para a loja do bairro saiu do planejado: o cliente mudou o logo três vezes e cancelou a última reunião.', 'O relatório do projeto ficou pronto às 3h da manhã e o cliente só leu o resumo, em 40 segundos.']), icon: '🏢', c: 'bad', keep: true };
};
const ATL_TXT = { time: 'Time', bateria: 'Bateria', loja: 'Lojinha' };
const atletEntrar = () => {
  const G = B.G, c = curRO(G);
  if (!c || c.atl) return null;
  const v = B.price(300);
  if (!B.pay(v)) return { t: `A anuidade da Atlética custa ${B.fmt(v)}, e a camiseta mais um rim. Você não tem nem a anuidade.`, icon: '🏆', c: 'bad' };
  c.atl = B.trait('atleta') || B.chance(0.5) ? 'time' : 'bateria';
  // a mesma marca do evento sc_atletica_1: libera os jogos universitários (sc_atletica_2)
  B.setFlag('sc_atletica', c.atl); c.atlF = c.atl;
  popAdd(2); B.stat('hap', 3);
  if (c.atl === 'time') { B.stat('hea', 2); return { t: `Você entrou na Atlética e passou na peneira do ${B.pick(['futsal', 'vôlei', 'handebol', 'basquete'])}. Treino às 22h, uniforme parcelado em três vezes e um apelido que você não escolheu.`, icon: '🏆', c: 'good', keep: true }; }
  B.skill('bateria', 4);
  return { t: `Você entrou na bateria da Atlética. Em um mês, já tocava agogô sem errar e sem ser convidad${B.o()} a parar.`, icon: '🥁', c: 'good', keep: true };
};
const atletFesta = () => {
  if (B.age() < 18) return { t: 'A festa da Atlética é só para maiores de 18. Você ficou com a camiseta e a vontade.', icon: '🍻' };
  if (!B.limit('uv_atl', 1)) return { t: 'A Atlética já fez a festa deste ano. Você tem lembranças, e algumas são ruins.', icon: '🍻' };
  popAdd(1); B.stat('hap', 4); B.stat('hea', -1);
  return { t: fresh('uv_festa', [
    'A festa da Atlética teve bateria até as 4h, fila de uma hora no banheiro e um DJ que só tocava pedido de quem pagava.',
    'Você foi à festa da Atlética, perdeu a voz cantando o grito do curso e passou a segunda-feira pedindo café por mímica.',
    'A festa da Atlética lotou: tinha gente de cinco cursos, três faculdades e um tio que ninguém sabe quem convidou.'
  ]), icon: '🍻', c: 'good', keep: true };
};
const dceConcorrer = () => {
  const G = B.G, u = U(), c = curRO(G);
  if (!c || c.dceY === G.year) return null;
  c.dceY = G.year;
  if (B.chance(0.4 + (B.trait('carismatico') ? 0.15 : 0) - (B.trait('timido') ? 0.1 : 0))) {
    c.dce = G.year;
    B.setFlag('sc_dce', true); popAdd(4); polXP(4); B.stat('hap', 4); addCv(u, 1);
    B.memory('Eleit' + B.o() + ' para o DCE', '🏛️');
    return { t: fresh('uv_dce_ok', [
      'Sua chapa venceu a eleição do DCE depois de uma recontagem feita à luz de lanterna, e você virou presidente. Primeiro ato da gestão: comprar uma cafeteira para o prédio de aulas com o dinheiro da rifa.',
      'Vitória no DCE! Você assumiu a presidência prometendo wi-fi que funciona e uma cafeteira por andar. A cafeteira saiu; o wi-fi, ainda não.',
      'Sua chapa ganhou o DCE com folga e você assumiu a presidência. Agora assina nota de repúdio, organiza calourada e defende a cafeteira nova com a própria vida. Sem salário.'
    ]), icon: '🏛️', c: 'good', keep: true };
  }
  popAdd(-1);
  return { t: fresh('uv_dce_ruim', [
    'Sua chapa perdeu a eleição do DCE. Na apuração, um voto veio escrito "a chapa do bolo", e a chapa do bolo não era a sua.',
    'Derrota no DCE: a chapa vencedora prometeu um micro-ondas por andar, e contra isso não há argumento.'
  ]), icon: '🏛️', c: 'bad', keep: true };
};
const dceReuniao = () => {
  if (!B.limit('uv_dce', 1)) return { t: 'Você já foi à reunião do DCE este ano. A pauta foi a mesma.', icon: '🏛️' };
  polXP(2); B.stat('hap', 1); popAdd(1);
  return { t: fresh('uv_dce_reu', [
    'Reunião do DCE: duas horas de pauta, uma hora de questão de ordem e cinco minutos para decidir a cor da faixa.',
    'Reunião do DCE: a moção de repúdio ao preço da xerox foi aprovada por aclamação. A xerox não tomou conhecimento.',
    'Reunião do DCE: a chapa da oposição apareceu para "acompanhar os trabalhos" e ficou para o lanche.'
  ]), icon: '🏛️', c: 'good', keep: true };
};
const artigo = () => {
  const u = U();
  if (!B.limit('uv_art', 1)) return { t: 'Você já mandou um artigo este ano. A revista ainda nem confirmou o recebimento.', icon: '📄' };
  if (B.chance(0.35 + (B.me().int - 50) / 200)) {
    if (!B.flag('sc_artigo')) B.memory('Primeiro artigo científico publicado', '📄');
    B.setFlag('sc_artigo', true); addCv(u, 2); B.stat('hap', 4); B.stat('int', 2);
    return { t: fresh('uv_art_ok', [
      'Seu artigo foi aceito! Três rodadas de revisão, um gráfico refeito sete vezes e um e-mail de aceite de duas linhas, que você leu umas quarenta.',
      'Artigo aceito! Seu nome saiu em quarto lugar numa lista de seis autores, e a família imprimiu a página mesmo assim.',
      'A revista aceitou seu artigo com "pequenas correções". As pequenas correções levaram um mês, mas agora está publicado.'
    ]), icon: '📄', c: 'good', keep: true };
  }
  B.stat('hap', -3);
  return { t: fresh('uv_art_ruim', [
    'Artigo rejeitado. O parecer elogiou a introdução e demoliu todo o resto, em tom muito educado.',
    'A revista levou oito meses para responder "fora do escopo". Você reformatou tudo para outra revista, com outra regra de citação.',
    'O artigo voltou pedindo um experimento que custa mais que o laboratório inteiro. Engavetado, por enquanto.'
  ]), icon: '📄', c: 'bad', keep: true };
};

// ---------- TCC ----------
const openTcc = (G, u, c) => {
  // orientação: a da IC; senão, quem o evento sc_tcc_1 já apresentou; senão, alguém do departamento
  const pf = c.ic ? { n: c.ic.n, g: c.ic.g } : u.tccPf && G.year - (u.tccPf.y || 0) <= 2 ? { n: u.tccPf.n, g: u.tccPf.g } : (([n, g]) => ({ n, g }))(B.pick(PROFS_U));
  u.tccPf = null;
  c.tcc = { t: tema(c.major), o: pf.n, og: pf.g, m: null, res: false, a: G.me.age };
};
// o TCC já foi narrado pelos eventos de faculdade (x_tcc ou sc_tcc_2) desde que o último ano começou?
const tccNarrado = t => !!t && ['x_tcc', 'sc_tcc_2'].some(id => { const a = evAge(id); return a != null && a >= t.a; });
const tccEscolha = modo => () => UI().act(() => {
  const c = curRO(B.G), t = c && c.tcc;
  if (!t || t.res || t.m || tccNarrado(t)) return null;
  t.m = modo;
  if (modo === 'cap') { B.stat('hea', -3); B.stat('hap', -2); return { t: `Você decidiu caprichar no TCC "${t.t}". Três capítulos, uma planilha de 400 linhas e um café por hora.`, icon: '📑', c: 'good', keep: true }; }
  B.stat('hap', 2);
  return { t: `Você deixou o TCC "${t.t}" para a última semana, como manda a tradição dos veteranos. Até lá, paz.`, icon: '📑', keep: true };
});
const tccFim = (G, u, c) => {
  const t = c.tcc;
  if (!t || t.res) return;
  t.res = true; G.flags.uv_tcc = t.t;
  if (tccNarrado(t)) {
    B.log(`Seu TCC, "${t.t}", foi para a biblioteca, com orientação de ${t.o}. Daqui a dez anos, alguém vai citar a página 37 sem ler o resto.`);
    return;
  }
  const base = c.lcr ? (c.lcr[0] + c.lcr[1]) / 2 : (G.edu.grade || 50) / 10;
  const I = ((G.me.int || 50) - 50) / 50;
  const nota = cl(r1(t.m === 'cap' ? base + B.rand(0, 20) / 10 + I * 0.5 : t.m === 'ult' ? base - B.rand(0, 30) / 10 : base + B.rand(-10, 10) / 10), 0, 10);
  const bn = banca(3, t.o);
  // aprovado com louvor é raro: precisa caprichar, tirar nota alta e ter sorte
  if (t.m === 'cap' && nota >= 9 && B.chance(0.15 + Math.max(0, I) * 0.05)) {
    B.stat('hap', 6); addCv(u, 2);
    B.log(`Defesa do TCC "${t.t}", com ${bn}. Orientação: ${t.o}. Nota ${fcr(nota)}. Aprovad${B.o()} com louvor! A banca pediu uma cópia para o acervo da biblioteca.`, 'good big');
    B.memory('TCC aprovado com louvor', '🏅');
    return;
  }
  if (nota >= 5) {
    addCv(u, 1); B.stat('hap', 2);
    B.log(`Defesa do TCC "${t.t}", com ${bn}. Orientação: ${t.o}. Nota ${fcr(nota)}. ${B.pick([
      `Aprovad${B.o()}, com duas vírgulas para corrigir e uma piada da banca sobre o título.`,
      `Aprovad${B.o()}. A banca fez uma pergunta que você não entendeu, você respondeu outra coisa e todo mundo saiu satisfeito.`,
      `Aprovad${B.o()}, com o pedido de incluir uma seção de "limitações do estudo", que você vai escrever com toda a sinceridade.`
    ])}`, 'good');
    return;
  }
  B.stat('hap', -3);
  B.log(`Defesa do TCC "${t.t}", com ${bn}. Orientação: ${t.o}. Nota ${fcr(nota)}. A banca pediu revisão, mas a secretaria já tinha mandado o diploma. Ninguém pediu a revisão de volta.`, 'bad');
};

// ---------- formatura e defesa da pós ----------
const temFam = () => B.G.npcs.some(p => p.alive && !p.away && ['mae', 'pai', 'padrasto', 'avo', 'irmao', 'conjuge', 'filho', 'tio', 'primo'].includes(p.rel));
const BECA = [
  () => `Colação de grau: a beca foi alugada por ${B.fmt(B.price(150))} e veio com o nome de outra pessoa bordado por dentro. De longe, na foto, não dá para ler.`,
  () => (temFam() ? 'Na colação de grau, o reitor errou a pronúncia do seu sobrenome, a família gritou o nome do curso como se fosse time de futebol e o capelo foi parar na terceira fileira.' : 'Na colação de grau, o reitor errou o seu sobrenome. A família da cadeira ao lado gritou o nome certo por você, e ganhou um lugar na foto.'),
  () => 'Beca, capelo e juramento lido em voz alta, inclusive por quem não tinha entendido o que estava jurando. Você jurou com convicção.',
  () => 'A colação de grau durou quatro horas, com trezentos formandos chamados um por um. Quando chegou a sua vez, a plateia já estava no terceiro pacote de biscoito.'
];
const formatura = (G, c) => {
  // a colação do evento sc_formatura_facul já aconteceu neste ano: nada de segunda beca
  if (evAge('sc_formatura_facul') === G.me.age) return;
  const n = (G.edu.majors || []).length;
  if (n > 1) {
    const qual = n === 2 ? 'Segunda' : n === 3 ? 'Terceira' : 'Mais uma', cur = nomeCurso(c.major);
    B.log(fresh('uv_colacao_n', [
      () => `${qual} colação de grau da vida, agora em ${cur}. Desta vez você já sabia prender o capelo com grampo.`,
      () => `${qual} colação de grau, agora em ${cur}. A plateia já sabe: almofada, garrafa d'água e um livro para os trezentos nomes antes do seu.`,
      () => `${qual} colação de grau da vida, em ${cur}. Na hora do juramento, você recitou o do curso anterior por engano, e só o reitor percebeu.`,
      () => `${qual} formatura, agora em ${cur}. Você alugou a mesma beca da última vez, e a loja te deu desconto de cliente fiel.`
    ])(), 'good');
    return;
  }
  B.log(fresh('uv_beca', BECA)(), 'good');
};
const RES_POS = [
  () => `Aprovad${B.o()} depois de uma tarde de perguntas, duas crises de tosse e um café que esfriou intocado no copo.`,
  () => (temFam() ? 'A banca pediu "pequenos ajustes" em 40 páginas e aprovou. No corredor, a família aplaudiu como se fosse gol.' : 'A banca pediu "pequenos ajustes" em 40 páginas e aprovou. No corredor, a moça da limpeza deu os parabéns e um copo d’água.'),
  () => `Dois avaliadores discutiram entre si uma nota de rodapé por quarenta minutos. Você ficou em pé, olhando de um para o outro. Aprovad${B.o()}.`,
  () => `Faltou luz no slide nove. Você defendeu o resto de cabeça, no escuro, e a banca disse que foi a melhor parte. Aprovad${B.o()}.`,
  () => `Um dos avaliadores cochilou por dez minutos e acordou com a pergunta mais difícil da tarde. Aprovad${B.o()} mesmo assim.`
];
const defesaPos = (G, u, c) => {
  const dr = c.lvl === 6, area = nomeCurso(c.major);
  const o = u.orient && u.orientM === c.major ? u.orient.n : B.pick(PROFS_U)[0];
  B.log(`Defesa ${dr ? 'da tese' : 'da dissertação'} "${c.tema || temaPos(c.major)}", com ${banca(dr ? 4 : 2, o)} na banca e ${o} na orientação. ${fresh('uv_respos', RES_POS)()}`, 'good');
  if (dr) B.log(`Agora é oficial: ${B.g('Dr.', 'Dra.')} ${B.name(G.me)}, ${B.g('doutor', 'doutora')} em ${area}. O título vai no e-mail, no crachá e no grupo da família.`, 'good big');
};
const drArea = G => { const d = (G.edu.degrees || []).filter(x => /^Doutorado em /.test(x)).pop(); return d ? d.replace(/^Doutorado em /, '') : ''; };

// ---------- ciclo anual ----------
// o curso acompanhado acabou desde o último ano: formatura ou matrícula encerrada (trancou, prisão, mudança de país, quartel, Marte)
const fimCurso = (G, u, c) => {
  const e = G.edu;
  const formou = (e.degrees || []).length > (c.nd || 0);
  c.on = false;
  if (formou) {
    estagioPay(G, u, c);
    closeYear(G, u, c, true);
    estagioFim(G, u, 'formou');
    u.gy = G.year;
    u.pend = { y: G.year, k: c.k };
    return;
  }
  if (u.est) { B.log(`O estágio em ${u.est.co} acabou junto com a matrícula.`); u.est = null; u.estLast = G.year; }
  c.fim = G.year;
  // matrícula encerrada por fora (prisão, mudança de país, quartel, Marte): fica trancada, como o diário avisou
  if (c.kind === 'facul' && !u.tr && c.snap) u.tr = Object.assign({}, c.snap);
};
const anoCurso = (G, u, c) => {
  const e = G.edu;
  c.on = true;
  c.nd = (e.degrees || []).length;
  c.snap = c.kind === 'facul' ? { st: 'facul', major: e.major, year: e.year, school: e.school, public: e.public, cost: e.cost, payer: e.payer, scholar: e.scholar, y: G.year, c: G.country } : null;
  // pesquisa que começou desde o último ano (convite do evento ou menu de estudo): ganha orientador
  if (c.kind === 'facul' && !c.ic && B.flag('research') && !c.rs0) ensureIC(G, u, c);
  c.rs0 = !!B.flag('research');
  // entrou na Atlética pelo evento sc_atletica_1 neste curso
  const fa = B.flag('sc_atletica') || null;
  if (fa && fa !== c.atlF && !c.atl) c.atl = fa;
  c.atlF = fa;
  if (c.kind === 'pos') ensurePos(G, u, c);
  // estágio de verdade pelo menu de empregos também conta como experiência
  if (G.job && G.job.id === 'estagiario' && !c.estJ) { c.estJ = true; u.xp = (u.xp || 0) + 1; addCv(u, 1); }
  if (!u.cvX && (B.flag('sc_inter_fim') || B.flag('exchange'))) { u.cvX = true; addCv(u, 2); }
  estagioPay(G, u, c);
  if (closeYear(G, u, c, false) === 'jub') return;
  const m = B.majorDef(c.major);
  if (c.kind === 'facul' && !c.tcc && m && e.year === m.yrs - 1) openTcc(G, u, c);
};

B.on('newLife', G => { G.uv = NOVO(); patchEv(); }, 60);

B.on('year', G => {
  patchEv();
  const e = G.edu;
  if (!e || !G.me) return;
  const u = U();
  const st = estuda(G);
  if (u.tr && !['facul', 'tecnico', 'pos'].includes(e.stage) && G.year - u.tr.y > TRANC_ANOS) {
    B.log(`A matrícula trancada em ${nomeCurso(u.tr.major)} venceu: depois de ${TRANC_ANOS} anos fora, a faculdade encerrou o vínculo. Para voltar, só prestando ${u.tr.c === 'BR' ? 'vestibular' : 'a prova de admissão'} de novo.`);
    u.tr = null;
  }
  // curso encerrado por prisão ou viagem a Marte também fecha aqui (sem notas: o ano não foi cursado)
  if (u.c && u.c.on && !(st && u.c.k === ck(G))) fimCurso(G, u, u.c);
  // preso ou em Marte: a faculdade fica parada (a escola também)
  if (G.prison || B.away()) return;
  if (!st) return;
  if (u.tr) u.tr = null;
  anoCurso(G, u, cur(G));
}, 35);

// formatura e defesa saem depois dos eventos do ano, para não repetir a colação nem a banca dos eventos de faculdade
B.on('afterYear', G => {
  const u = G.uv;
  if (!u || !u.pend) return;
  const p = u.pend; u.pend = null;
  const c = u.c;
  if (p.y !== G.year || !c || c.k !== p.k) return;
  if (c.kind === 'facul') { tccFim(G, u, c); formatura(G, c); }
  else defesaPos(G, u, c);
});

// ---------- ganchos em funções existentes (em tempo de execução) ----------
// funciona com função síncrona ou assíncrona
const after = (r, fn) => {
  if (r && typeof r.then === 'function') return r.then(x => { try { fn(x); } catch (er) { console.error('uv', er); } return x; });
  try { fn(r); } catch (er) { console.error('uv', er); }
  return r;
};
// pesquisa: a iniciação científica do menu de estudo ganha orientador no curso atual
if (S && typeof S.research === 'function') {
  const resOrig = S.research;
  S.research = function () {
    const had = !!B.flag('research');
    return after(resOrig.apply(S, arguments), r => {
      const G = B.G;
      if (G.edu.stage === 'facul' && ((r && r.c === 'good') || (!had && B.flag('research')))) ensureIC(G, U(), cur(G));
    });
  };
}
// trancamento: guarda o curso para voltar depois
if (S && typeof S.quitUni === 'function') {
  const quitOrig = S.quitUni;
  S.quitUni = function () {
    const G = B.G, e = G.edu;
    const snap = e.stage === 'facul' ? { st: 'facul', major: e.major, year: e.year, school: e.school, public: e.public, cost: e.cost, payer: e.payer, scholar: e.scholar, y: G.year, c: G.country } : null;
    return after(quitOrig.apply(S, arguments), r => { if (r && snap && B.G.edu.stage === 'done') U().tr = snap; });
  };
}
// pós: mestrado e doutorado ganham orientador e tema já na matrícula
if (S && typeof S.enrollPos === 'function') {
  const posOrig = S.enrollPos;
  S.enrollPos = function () {
    return after(posOrig.apply(S, arguments), () => { const G = B.G; if (G.edu.stage === 'pos') ensurePos(G, U(), cur(G)); });
  };
}
// experiência de estágio, formatura recente (até 3 anos) e vaga de nível superior: degrau de entrada maior,
// mas só quando a idade mínima do degrau (C.minAge) já permite
const recente = G => { const u = G.uv; return !!u && ((u.gy != null && G.year - u.gy <= 3) || estuda(G)); };
const vagaSup = d => !!(d && d.ladder && d.ladder.length > 1 && !d.pt && !d.concurso && !/^ml_/.test(d.id || '') && ((d.req && d.req.edu) || 0) >= 4);
if (C && typeof C.hireLvl === 'function') {
  const hlOrig = C.hireLvl;
  C.hireLvl = function (G, d) {
    const l = hlOrig.apply(C, arguments);
    const u = G && G.uv;
    if (l === 0 && u && vagaSup(d) && recente(G) && ((u.xp || 0) > 0 || (u.cv || 0) >= 6) && C.minAge && G.me.age >= C.minAge(d, 1)) return 1;
    return l;
  };
}
// quem chega com estágio no currículo começa o primeiro emprego da área com desempenho melhor
if (C && typeof C.hire === 'function') {
  const hireOrig = C.hire;
  C.hire = function (d) {
    const r = hireOrig.apply(C, arguments);
    try {
      const G = B.G, u = G.uv;
      if (r && r.t && G.job && d && G.job.id === d.id && vagaSup(d) && u && (u.xp || 0) > 0 && recente(G) && !u.xpUsed) {
        u.xpUsed = true;
        G.job.perf = Math.max(G.job.perf || 55, 66);
        r.t += ' O estágio pesou: você já chega sabendo onde fica o café, a impressora e quem manda de verdade.';
      }
    } catch (er) { console.error('uv hire', er); }
    return r;
  };
}

// ---------- integração com os eventos de faculdade que já existem (school2.js e extra.js) ----------
const evDef = id => (B.EVENTS || []).find(x => x.id === id);
// cada evento é embrulhado uma vez só (marca _uvC/_uvS), e a busca para quando todos foram achados
const PATCH = {
  // TCC: quem já escolheu pela tela "Minha faculdade" não recebe a mesma escolha em popup
  x_tcc: { cond: G => { const c = curRO(G); return !(c && c.tcc && c.tcc.m); } },
  // orientação de TCC, de pós e do convite de IC: a mesma pessoa da tela "Minha faculdade"
  sc_tcc_1: { setup: (G, x) => { const c = curRO(G); if (c && c.tcc) x.pf = { n: c.tcc.o, g: c.tcc.og }; else if (x.pf) U().tccPf = { n: x.pf.n, g: x.pf.g, y: G.year }; } },
  sc_pos_orientador: { setup: (G, x) => { const u = G.uv; if (u && u.orient && G.edu.stage === 'pos' && u.orientM === G.edu.major) x.pf = { n: u.orient.n, g: u.orient.g }; } },
  sc_ic_convite: { setup: (G, x) => { if (x.pf) U().icPf = { n: x.pf.n, g: x.pf.g, y: G.year }; } },
  // marcos que já existem como evento: quem fez pelo menu não recebe o convite de novo
  sc_monitoria_1: { cond: G => { const c = curRO(G); return !(c && c.monY != null); } },
  sc_atletica_1: { cond: G => { const c = curRO(G); return !(c && c.atl); } },
  sc_dce: { cond: G => { const c = curRO(G); return !B.flag('sc_dce') && !(c && c.dceY != null); } },
  sc_artigo: { cond: () => !B.flag('sc_artigo') }
};
const patchedIds = new Set();
function patchEv() {
  if (patchedIds.size >= Object.keys(PATCH).length || !B.EVENTS) return;
  for (const id in PATCH) {
    if (patchedIds.has(id)) continue;
    const d = evDef(id); if (!d) continue;
    const w = PATCH[id];
    if (w.cond && !d._uvC) { const c0 = d.cond; d.cond = G => !!w.cond(G) && (!c0 || c0(G)); d._uvC = true; }
    if (w.setup && !d._uvS) { const s0 = d.setup; d.setup = G => { const x = s0 ? s0(G) : {}; if (x) { try { w.setup(G, x); } catch (er) { console.error('uv setup', id, er); } } return x; }; d._uvS = true; }
    patchedIds.add(id);
  }
}
patchEv();

// ---------- voltar ao curso trancado ----------
const mlBusy = G => { const s = G.ml; return !!(s && s.st === 'ativo' && G.job && /^ml_/.test(G.job.id) && (s.esc > 0 || s.tr === 'eng')); };
const trancOk = G => { const u = G.uv; return !!(u && u.tr && !['facul', 'tecnico', 'pos'].includes(G.edu.stage) && G.year - u.tr.y <= TRANC_ANOS); };
const voltarBloq = (G, t) => {
  if (['facul', 'tecnico', 'pos'].includes(G.edu.stage)) return 'Termine (ou tranque) o curso atual primeiro.';
  if (t.c && G.country !== t.c) return `Seu curso trancado ficou ${t.c === 'BR' ? 'no Brasil' : 'em outro país'}. Daqui, não dá para voltar.`;
  if (mlBusy(G)) return 'Na vida de quartel, em tempo integral, não sobra horário para a faculdade.';
  return '';
};
const quitVoltar = () => UI().act(async () => {
  const G = B.G, u = U(), e = G.edu, t = u.tr;
  if (!t || !trancOk(G)) return null;
  if ((e.majors || []).includes(t.major)) { u.tr = null; return { t: `Você já tem diploma de ${nomeCurso(t.major)}. O trancamento virou só lembrança.`, icon: '🎓' }; }
  const why = voltarBloq(G, t);
  if (why) return { t: why, icon: '🎓' };
  if (!await UI().confirm('Voltar ao curso?', `Você volta para ${nomeCurso(t.major)}, no ${t.year + 1}º ano, ${t.public ? 'na mesma universidade pública' : 'com a mesma mensalidade'} (e a mesma culpa).`, 'Voltar', 'Agora não', '🎓')) return null;
  e.stage = 'facul'; e.major = t.major; e.year = t.year; e.school = t.school; e.public = t.public; e.cost = t.cost; e.payer = t.payer; e.scholar = t.scholar;
  u.tr = null;
  // é o mesmo curso continuando: histórico, TCC e marcos seguem valendo
  if (u.c && u.c.k === 'facul:' + t.major && u.c.jub == null) u.c.fim = null;
  B.stat('hap', 4);
  return { t: `Você voltou ao curso de ${nomeCurso(t.major)}, no ${t.year + 1}º ano. "Agora vai", disse você, pela terceira vez.`, icon: '🎓', c: 'good', keep: true };
});

// ---------- tela "Minha faculdade" ----------
const histItems = (c, items) => {
  if (!c.h || !c.h.length) return;
  items.push({ h: 'Histórico', r: `${c.h.length} semestres` });
  c.h.slice(-6).reverse().forEach(x => items.push({ icon: x[3] ? '📕' : '📗', t: `${x[0]} · ${x[1]}º semestre`, s: x[3] ? `DP em ${x[3]}` : 'Sem pendências', r: fcr(x[2] / 10), meter: { v: x[2], c: x[3] ? '#e0584a' : '#2fa36b' } }));
};
const crGeral = c => c && c.h && c.h.length ? r1(c.h.reduce((s, x) => s + x[2], 0) / c.h.length / 10) : null;
const viewTranc = () => {
  const G = B.G, u = U(), t = u.tr, items = [];
  if (!t) return { title: 'Minha faculdade', items: [{ empty: 'Nenhum curso trancado.' }] };
  const m = B.majorDef(t.major), c = u.c && u.c.k === 'facul:' + t.major ? u.c : null, media = crGeral(c);
  items.push({ h: 'Curso trancado' });
  items.push({ icon: m ? m.icon : '🎓', t: nomeCurso(t.major), s: `${t.school || 'Faculdade'} · ${t.year + 1}º ano · trancado em ${t.y}` });
  if (media != null) items.push({ icon: '📈', t: 'CR geral', s: `${c.h.length} semestres cursados`, r: fcr(media), meter: { v: Math.round(media * 10), c: '#8e5cf0' } });
  items.push({ icon: '📄', t: 'Currículo', s: cvTxt(u.cv || 0), meter: { v: Math.min(100, (u.cv || 0) * 10), c: '#2fa36b' } });
  items.push({ note: `O trancamento vale até ${t.y + TRANC_ANOS}. Depois disso, só ${t.c === 'BR' ? 'vestibular' : 'prova de admissão'} de novo.` });
  const why = voltarBloq(G, t);
  items.push({ icon: '↩️', t: 'Voltar ao curso', s: why || `${nomeCurso(t.major)} · ${t.year + 1}º ano`, dis: !!why, fn: why ? null : quitVoltar });
  if (c) histItems(c, items);
  return { title: 'Minha faculdade', items };
};
const view = () => {
  const G = B.G, e = G.edu, u = U();
  if (!estuda(G)) return viewTranc();
  const c = curRO(G) || cur(G), m = B.majorDef(e.major), pos = e.stage === 'pos';
  const yrs = pos ? (e.posLevel === 6 ? 4 : 2) : (m ? m.yrs : 4);
  const nome = m ? m.name : 'Curso';
  const items = [];
  ensureSubs(G, c);
  const cr = c.lcr ? (c.lcr[0] + c.lcr[1]) / 2 : null;
  const media = crGeral(c);
  items.push({ h: pos ? 'Pós-graduação' : 'Graduação' });
  items.push({ icon: m ? m.icon : '🎓', t: (pos ? (e.posLevel === 6 ? 'Doutorado em ' : 'Mestrado em ') : '') + nome + ((e.level || 0) >= 6 ? ' · ' + B.g('Dr.', 'Dra.') : ''), s: `${e.school || 'Faculdade'} · ${e.year + 1}º ano de ${yrs}` });
  items.push({ icon: '🗓️', t: `Ano letivo de ${G.year}`, s: '1º e 2º semestres · as notas fecham no fim do ano' });
  items.push({ icon: '📊', t: 'CR do último ano', s: cr == null ? 'Nenhuma nota fechada ainda' : 'Média dos dois semestres', r: cr == null ? '' : fcr(cr), meter: cr == null ? null : { v: Math.round(cr * 10), c: '#8e5cf0' } });
  items.push({ icon: '📈', t: 'CR geral', s: media == null ? 'Começa no primeiro semestre' : `${c.h.length / 2} ${c.h.length / 2 === 1 ? 'ano' : 'anos'} de histórico`, r: media == null ? '' : fcr(media), meter: media == null ? null : { v: Math.round(media * 10), c: '#8e5cf0' } });
  items.push({ icon: c.sit === 'jub' ? '⚠️' : c.sit === 'dp' ? '📕' : '✅', t: 'Situação', s: sitTxt(c), hot: c.sit === 'jub' || c.sit === 'dp' });
  items.push({ icon: '📄', t: 'Currículo', s: cvTxt(u.cv || 0) + ((u.xp || 0) > 0 ? ' · com estágio' : ''), meter: { v: Math.min(100, (u.cv || 0) * 10), c: '#2fa36b' } });
  items.push({ h: '1º semestre' });
  (c.sub[0] || []).forEach(x => items.push({ icon: '📘', t: x, s: 'Em andamento' }));
  items.push({ h: '2º semestre' });
  (c.sub[1] || []).forEach(x => items.push({ icon: '📘', t: x, s: 'Em andamento' }));
  histItems(c, items);
  items.push({ h: 'Marcos' });
  if (pos) {
    const st = G.flags.posStipend;
    items.push({ icon: '🧑‍🏫', t: u.orient && u.orientM === e.major ? oOrient(u.orient) : 'Orientação', s: u.orient && u.orientM === e.major ? u.orient.n : 'Definida no início do ano letivo' });
    if (c.tema) items.push({ icon: '📚', t: e.posLevel === 6 ? 'Tese' : 'Dissertação', s: c.tema });
    if (st) items.push({ icon: '💸', t: 'Bolsa', s: `${B.fmt(B.price(st))}/ano, quando não atrasa` });
    items.push({ icon: '📄', t: 'Escrever artigo', s: 'Uma revista, dois pareceristas e muita paciência', dis: !!B.used('uv_art'), fn: () => UI().act(artigo) });
  } else {
    if (c.ic) {
      items.push({ icon: '🔬', t: `Laboratório de ${c.ic.n}`, s: 'Iniciação científica · reunião de orientação', go: true, dis: !!B.used('uv_ic'), fn: () => UI().act(icReuniao) });
      items.push({ icon: '📄', t: 'Escrever artigo', s: `Com ${c.ic.g === 'f' ? 'a orientadora' : 'o orientador'} na primeira página`, dis: !!B.used('uv_art'), fn: () => UI().act(artigo) });
    } else {
      items.push({ icon: '🔬', t: 'Iniciação científica', s: `Pesquisa com orientação e bolsa de ${B.fmt(B.price(4800))}`, fn: () => UI().act(S.research) });
    }
    const idade = G.me.age;
    if (idade >= 18 && e.year >= 1) {
      if (u.est) items.push({ icon: '💼', t: 'Estágio em ' + u.est.co, s: `Bolsa de ${B.fmt(B.price(800))}/mês · conta como experiência` });
      else if (u.estLast == null || G.year - u.estLast >= 2) items.push({ icon: '💼', t: 'Estágio remunerado', s: `Bolsa de ${B.fmt(B.price(800))}/mês por dois anos · conta como experiência`, fn: () => UI().act(estagioStart) });
    }
    if (e.year >= 1) {
      if ((e.grade || 0) < 60) items.push({ icon: '🧑‍🏫', t: 'Monitoria', s: 'Exige nota acima de 60', dis: true });
      else if (c.monY === G.year) items.push({ icon: '🧑‍🏫', t: 'Monitoria', s: `Você já é ${B.g('monitor', 'monitora')} este ano`, dis: true });
      else items.push({ icon: '🧑‍🏫', t: 'Monitoria', s: `Bolsa de ${B.fmt(B.price(2400))} por ano · dá trabalho e prestígio`, fn: () => UI().act(monitoria) });
    }
    if (br(G) && e.year >= 1) {
      if (!c.ej) items.push({ icon: '🏢', t: 'Empresa júnior', s: 'Projetos reais, sem salário e com networking', fn: () => UI().act(ejEntrar) });
      else items.push({ icon: '🏢', t: 'Empresa júnior', s: B.used('uv_ej') ? 'Você já tocou um projeto este ano' : 'Tocar um projeto para um cliente', dis: !!B.used('uv_ej'), fn: () => UI().act(ejProjeto) });
    }
    if (br(G)) {
      if (!c.atl) items.push({ icon: '🏆', t: 'Atlética', s: `Anuidade de ${B.fmt(B.price(300))} e uma camiseta linda`, fn: () => UI().act(atletEntrar) });
      else items.push({ icon: '🏆', t: 'Atlética', s: `${ATL_TXT[c.atl] || 'Membro'} · ${G.me.age < 18 ? 'festa só depois dos 18' : 'festa do ano'}`, dis: !!B.used('uv_atl') || G.me.age < 18, fn: () => UI().act(atletFesta) });
    }
    if (br(G) && e.year >= 1) {
      if (c.dce != null && G.year - c.dce <= 1) items.push({ icon: '🏛️', t: 'DCE', s: 'Você está na diretoria · reunião do mês', dis: !!B.used('uv_dce'), fn: () => UI().act(dceReuniao) });
      else if (c.dceY !== G.year) items.push({ icon: '🏛️', t: 'DCE', s: 'Concorrer na chapa do diretório central dos estudantes', fn: () => UI().act(dceConcorrer) });
    }
    const ix = B.flag('sc_inter');
    const ixTxt = ix && ix.city ? `Feito: ${ix.city}${B.COUNTRIES && B.COUNTRIES[ix.k] ? ' (' + B.COUNTRIES[ix.k].name + ')' : ''}` : B.flag('exchange') ? 'Feito' : 'Ainda não · a opção paga fica em Estudos; o edital com bolsa sai quando sai';
    items.push({ icon: '✈️', t: 'Intercâmbio', s: ixTxt });
  }
  if (!pos && c.tcc && !c.tcc.res) {
    const t = c.tcc;
    items.push({ h: 'TCC' });
    items.push({ icon: '📑', t: t.t, s: `Orientação: ${t.o}` });
    if (t.m) items.push({ icon: '📑', t: 'Plano decidido', s: t.m === 'cap' ? 'Você vai caprichar' : 'Você vai deixar para a última semana', dis: true });
    else if (tccNarrado(t)) items.push({ icon: '📑', t: 'Plano decidido', s: 'A estratégia saiu no dia em que o título apareceu', dis: true });
    else {
      items.push({ icon: '🔥', t: 'Caprichar no TCC', s: 'Mais tempo, mais noites sem dormir', fn: tccEscolha('cap') });
      items.push({ icon: '⏰', t: 'Fazer na última semana', s: 'Funciona até não funcionar', fn: tccEscolha('ult') });
    }
  }
  return { title: 'Minha faculdade', items };
};
B.addMenu('career', {
  id: 'uv_faculdade', order: 26, top: true,
  cond: G => !!(G.edu && (estuda(G) || trancOk(G))),
  item: G => {
    if (!estuda(G)) return { icon: '🎓', t: 'Minha faculdade', s: `Curso trancado · ${nomeCurso(G.uv.tr.major)}`, go: true, fn: () => B.ui.push(view) };
    const c = curRO(G), m = B.majorDef(G.edu.major), pos = G.edu.stage === 'pos';
    const cr = c && c.lcr ? fcr((c.lcr[0] + c.lcr[1]) / 2) : null;
    return { icon: '🎓', t: 'Minha faculdade', s: `${pos ? 'Pós' : (m ? m.name : 'Faculdade')}${cr ? ' · CR ' + cr : ''}`, go: true, fn: () => B.ui.push(view) };
  }
});
B.addMenu('me', {
  id: 'uv_dr', order: 55,
  cond: G => (G.edu.level || 0) >= 6,
  item: G => { const a = drArea(G); return { icon: '🎓', t: B.g('Dr.', 'Dra.') + ' ' + B.name(G.me), s: 'Título de doutorado' + (a ? ' em ' + a : '') }; }
});

// ---------- eventos automáticos da vida universitária (sem popup) ----------
const FAC = G => G.edu.stage === 'facul' && !B.away() && !G.prison;
B.ev({
  id: 'uv_calouro_matricula', min: 17, max: 30, p: 0.5, icon: '🧾', title: 'Matrícula',
  // os eventos rodam depois do school.js (ordem 90 x 30): no primeiro ano letivo o contador já passou de 0
  cond: G => FAC(G) && (G.edu.year || 0) <= 1,
  fx: () => B.pick([
    'A matrícula foi pelo site, que caiu três vezes e na quarta te inscreveu em Dança de Salão II. Foram duas semanas para desfazer.',
    'Seu horário saiu com aula às 7h da manhã e uma matéria que só existe às sextas, às 22h. A secretaria disse que "isso é normal".',
    'Você passou meia hora na fila da carteirinha para descobrir que a foto precisava de fundo branco. A parede do banheiro não conta.',
    'O cartaz de boas-vindas tinha seu nome escrito errado. Só o cartaz. O curso acertou o resto.'
  ])
});
B.ev({
  id: 'uv_veterano', min: 19, max: 35, p: 0.2, once: false, icon: '🎓', title: 'Veteranice',
  cond: G => FAC(G) && (G.edu.year || 0) >= 2,
  fx: () => B.freshPick('uv_veterano', [
    'Um calouro te perguntou onde ficava a xerox. Você respondeu com a serenidade de quem já passou por isso.',
    'Você já sabe qual bandejão tem o arroz bom e qual tem só a fé. Um calouro pediu a dica e você deu, com um pouco de culpa.',
    `Os calouros agora te chamam de ${B.g('veterano', 'veterana')}. Você fingiu que não ligou e contou para a família no mesmo dia.`,
    'Um colega novo quis entender o sistema de matrícula. Você explicou em dez minutos e ainda teve que desenhar.',
    `Você percebeu que virou ${B.g('o veterano', 'a veterana')} que dá conselho não pedido no corredor. Aconteceu rápido.`
  ])
});
B.ev({
  id: 'uv_enade', min: 18, max: 40, p: 1, icon: '📝', title: 'Provão',
  cond: G => FAC(G) && br(G) && !(G.uv && G.uv.enade) && G.edu.year >= ((B.majorDef(G.edu.major) || { yrs: 4 }).yrs - 2),
  fx: G => {
    const c = cl(Math.round((G.edu.grade || 50) / 20) + B.rand(-1, 1), 1, 5);
    G.uv = G.uv || NOVO(); G.uv.enade = c;
    return { t: `Você fez o ENADE, o provão. ${B.pick(['Prova num domingo de manhã, com fiscal que lia o relógio em voz alta.', 'Prova de quatro horas com questão sobre um tema que passou longe das aulas.', 'Prova com um questionário de perfil de cinquenta perguntas, que ninguém sabe para que serve.'])} Conceito do curso: ${c}. ${c >= 4 ? 'O curso comemorou com um banner no corredor.' : 'A coordenação prometeu um "plano de melhoria" e um logo novo.'}`, c: c >= 4 ? 'good' : '' };
  }
});
// título de doutorado aparecendo na vida (raro, no máximo 4 vezes, com 6 anos entre uma e outra)
const DR_TXT = [
  G => `Na fila do banco, a atendente leu "${B.g('Dr.', 'Dra.')} ${B.name(G.me)}" no cadastro e passou a falar mais devagar, como se você fosse dar um diagnóstico.`,
  G => `O porteiro viu a correspondência e passou a te chamar de ${B.g('doutor', 'doutora')}. Agora o prédio inteiro te pede opinião sobre tudo, de infiltração a mercado de ações.`,
  G => `Você assinou o abaixo-assinado do condomínio como "${B.g('Dr.', 'Dra.')} ${B.first(G.me)}". Foi o único nome que a síndica leu em voz alta na reunião.`,
  G => { const a = drArea(G); return a && a !== 'Medicina' ? `No almoço de domingo, um tio pediu uma consulta para a dor no joelho. Você lembrou, pela décima vez, que o doutorado é em ${a}. Ele pediu a consulta mesmo assim.` : `Um primo te apresentou na festa como "${B.g('o doutor', 'a doutora')} da família". Em cinco minutos, você já tinha ouvido três sintomas e um pedido de atestado.`; },
  G => `A sua tese apareceu citada num trabalho de outra universidade. ${B.g('Dr.', 'Dra.')} ${B.first(G.me)} leu o próprio nome em voz alta, duas vezes, sozinh${B.o()} na sala.`
];
const drEv = B.ev({
  id: 'uv_dr_titulo', min: 26, max: 95, p: 0.06, once: false, icon: '🎓', title: 'Doutor(a)',
  cond: G => (G.edu.level || 0) >= 6 && !B.away(),
  fx: G => DR_TXT[B.rand(0, DR_TXT.length - 1)](G)
});
if (B.evCap) B.evCap(drEv, { cd: 6, max: 4 });

})();
