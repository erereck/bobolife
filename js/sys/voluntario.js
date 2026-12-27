/* BoboLife — Voluntariado, doação e causas (prefixo vo_, estado G.vo).
   A partir dos 14 anos dá pra escolher uma causa (abrigo, sopão, reforço, lar de idosos, mutirão, brigada, agasalho,
   palhaço de hospital), indo "de vez em quando" ou "toda semana" (ocupa 1 ou 2 dos 8 compromissos grandes do ano).
   Doação de sangue com as regras reais (16 a 69 anos, autorização do responsável aos 16 e 17, quem passou dos 60 só se
   já doava, até 4 vezes por ano para homens e 3 para mulheres), cadastro de medula (18 a 35, fica na lista até os 60)
   e a chamada raríssima de compatibilidade. Histórias com nome, quase todas só no diário: o cachorro do canil 7, a
   senhora do lar que conta causos, o aluno do reforço, quem vivia na rua e reencontra a família.
   Criança participa com os pais; preso ajuda no projeto de leitura; realeza tem patronatos; morando fora, as causas
   ganham nome local. Tela "Voluntariado" em Ações. Integra por wrappers em tempo de execução: "Doar para caridade" e
   "Fazer trabalho voluntário" (acts.js), "Doar sangue" (health.js), tatuagem (prazo para doar) e o evento
   ya_doar_sangue (young.js) passam a contar no histórico. Carregue depois de acts.js, health.js e young.js. */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
const VO = B.sys.voluntario = {};
const UI = () => B.ui;

// ======================================================================
// UTILIDADES
// ======================================================================
const F = p => B.first(p);
const o = () => B.o();
const g = (m, f) => B.g(m, f);
const gp = (p, m, f) => B.gp(p, m, f);
const cap = s => (s ? String(s)[0].toUpperCase() + String(s).slice(1) : '');
const low = s => (s ? String(s)[0].toLowerCase() + String(s).slice(1) : '');
const esc = s => B.esc(s);
const num = n => B.num(n);
const livre = G => !!G && !!G.me && !G.dead && !G.prison && !B.away();
const br = G => !!G && G.country === 'BR';
// realeza "em serviço": herdeiros, monarca, emérito e os duques (quem renunciou ou foi deposto vive como plebeu)
const ryOn = G => !!(G && G.royal && G.royal.st !== 'deposto' && G.royal.st !== 'renunciou');
const gravida = G => !!(G && G.gv && G.gv.p && typeof G.gv.p === 'object' && G.gv.p.g === 'eu');
const pais = G => (G && G.npcs ? G.npcs.filter(p => p.alive && !p.away && (p.rel === 'mae' || p.rel === 'pai')) : []);
const seuP = p => (p.rel === 'mae' ? 'sua mãe' : 'seu pai');
const SeuP = p => cap(seuP(p));
const ele = p => gp(p, 'ele', 'ela');
const Ele = p => gp(p, 'Ele', 'Ela');
const dele = p => gp(p, 'dele', 'dela');
const aqui = (G, p) => B.sys.home.perto(G, p); // está no mesmo país que você (home.js)
const nasceu = G => { try { return B.sys.travel.born(G); } catch (e) { return G.country; } };
const noP = k => { try { return B.sys.travel.noP(k); } catch (e) { return 'no outro país'; } };
// personagem das histórias (cachorro, moradora do lar, aluno, seu Orlando) ainda está no país onde você está?
// k: país em que apareceu; saves antigos só têm br (1 = Brasil)
const noPais = (G, x) => !!x && (x.k ? x.k === G.country : x.br ? G.country === 'BR' : G.country !== 'BR');
const lit = G => { try { const C = B.sys.cidades; const f = C && C.info ? C.info(G.city) : null; return !!(br(G) && f && f.lt); } catch (e) { return false; } };

// ======================================================================
// ESTADO — G.vo (criado sob demanda; saves antigos não têm)
//   c: causa atual · f: 1 de vez em quando, 2 toda semana · y0: ano em que começou · k: país da causa
//   h: horas na vida · hy: [ano, horas no ano] · hc: horas por causa · yc: anos por causa · pa: unidades por causa
//   ex: passagens encerradas [c, y0, y1, horas, [artigo, entidade], país] (saves antigos: só os três primeiros) · hb: horas da causa
//   e entidade (on) quando a passagem atual começou · p1: {país: ano do 1º dia no hospital} · kk: país da doação do casaco (kc) · sg: bolsas de sangue · sa: idade na 1ª doação · sy: [ano, doações no ano]
//   sr: doador(a) de rotina · md: ano do cadastro de medula · mu: ano da última atualização · mdd: ano da doação
//   mdc: carta recebida · tt: ano da última tatuagem · dn/dv: doações em dinheiro (vezes / R$ de hoje) · dc: última causa
//   nf: amigos feitos · pp: ano do último popup de história · hi: histórias [ano, ícone, texto] · u: frases usadas
//   dog / vv / al / mr: personagens das histórias · pal: nome de palhaço · ry: patronatos reais · kd: vezes com os pais
//   b: [flags.volunteer, flags.ya_doacoes] já contados · pz: causa em pausa (preso) · mk: marcos já anotados
// ======================================================================
const st = (G = B.G) => {
  if (!G) return null;
  let s = G.vo;
  if (!s || typeof s !== 'object') {
    s = G.vo = { v: 1, c: null, f: 1, h: 0, sg: (G.flags && G.flags.bloodDonations) || 0, pp: -99 };
  }
  for (const k of ['hc', 'yc', 'pa', 'u', 'mk']) if (!s[k] || typeof s[k] !== 'object' || Array.isArray(s[k])) s[k] = {};
  for (const k of ['ex', 'hi', 'ry']) if (!Array.isArray(s[k])) s[k] = [];
  if (!Array.isArray(s.b)) s.b = [0, 0];
  if (!(s.h >= 0)) s.h = 0;
  if (!(s.sg >= 0)) s.sg = 0;
  if (typeof s.pp !== 'number') s.pp = -99;
  if (/Mertiolate/.test(s.pal || '')) s.pal = s.pal.replace('Mertiolate', 'Soprinho');
  return s;
};
VO.st = st;
const STORY = [];
const hist = (icon, t) => { const s = st(), G = B.G; s.hi.push([G.year, icon, t]); if (s.hi.length > 14) s.hi.splice(0, s.hi.length - 14); };
const popOk = G => { const s = G.vo; return !s || G.year - (typeof s.pp === 'number' ? s.pp : -99) >= 5; };
const anosNa = (s, c) => (s.yc && s.yc[c]) || 0;

// variações: lista de textos ou funções (c) => texto|null; sorteia uma ainda não usada nesta vida
const vary = (key, arr, c) => {
  const s = st(); const u = Array.isArray(s.u[key]) ? s.u[key] : (s.u[key] = []);
  const ok = [];
  arr.forEach((f, i) => { let t = null; try { t = typeof f === 'function' ? f(c) : f; } catch (e) { console.error('vo texto', key, e); } if (t && typeof t === 'string') ok.push([i, t]); });
  if (!ok.length) return null;
  let fr = ok.filter(x => !u.includes(x[0]));
  // acabou a lista: recomeça, mas sem repetir logo de cara as duas últimas
  if (!fr.length) { const last = u.slice(-2); s.u[key] = u.filter(i => !ok.some(x => x[0] === i) || last.includes(i)); fr = ok.filter(x => !last.includes(x[0])); if (!fr.length) fr = ok; }
  const v = B.fresco ? B.fresco('vo_' + key, fr.map(x => x[0])) : null, [i, t] = fr.find(x => x[0] === v) || B.pick(fr);
  s.u[key].push(i);
  return t;
};

// ======================================================================
// CAUSAS E NOMES (paródias no Brasil; nome local fora; patronatos na Bobônia)
// ======================================================================
const ORDEM = ['abrigo', 'sopao', 'reforco', 'ilpi', 'mutirao', 'brigada', 'agasalho', 'hospital'];
const CAUSAS = {
  abrigo: { i: '🐾', n: () => 'Abrigo de animais', min: 14, u: ['passeio com cachorro', 'passeios com cachorro'], w: [80, 130], oc: [15, 30] },
  sopao: { i: '🍲', n: () => 'Sopão para quem vive na rua', min: 16, u: ['prato servido', 'pratos servidos'], w: [1800, 2800], oc: [250, 500] },
  reforco: { i: '✏️', n: () => 'Reforço escolar na comunidade', min: 15, u: ['aluno no reforço', 'alunos no reforço'], w: [6, 12], oc: [2, 5] },
  ilpi: { i: '🫖', n: () => 'Visitas no lar de idosos (ILPI)', min: 14, u: ['tarde de visita', 'tardes de visita'], w: [40, 48], oc: [8, 12] },
  mutirao: { i: '🧹', n: G => 'Mutirão de limpeza ' + (lit(G) ? 'da praia' : br(G) ? 'da praça' : 'do parque'), min: 14, u: ['quilo de lixo recolhido', 'quilos de lixo recolhidos'], w: [300, 600], oc: [60, 150] },
  brigada: { i: '🚒', n: () => 'Brigada de incêndio florestal', min: 18, max: 60, u: ['foco de incêndio combatido', 'focos de incêndio combatidos'], w: [8, 20], oc: [1, 5] },
  agasalho: { i: '🧥', n: () => 'Campanha do agasalho', min: 14, u: ['agasalho separado', 'agasalhos separados'], w: [800, 1500], oc: [150, 400] },
  hospital: { i: '🤡', n: () => g('Palhaço', 'Palhaça') + ' de hospital infantil', min: 16, u: ['criança visitada', 'crianças visitadas'], w: [300, 500], oc: [50, 100] }
};
const BRN = {
  abrigo: () => ['a', 'ONG Patinhas da Bobolândia'], sopao: () => ['o', 'Sopão do Seu Zé'], reforco: () => ['o', 'Projeto Bobo Saber'],
  ilpi: () => ['o', 'Lar Recanto Vovó Bobina'], mutirao: G => (lit(G) ? ['o', 'Mutirão Maré Boba'] : ['o', 'Mutirão Bobo Limpo']),
  brigada: () => ['a', 'Brigada Voluntária Tamanduá Bobo'], agasalho: () => ['a', 'Campanha do Agasalho do bairro'], hospital: () => ['a', 'trupe Bobos de Jaleco']
};
const NOUN = { abrigo: ['a', 'ONG'], sopao: ['a', 'cozinha solidária'], reforco: ['o', 'projeto'], ilpi: ['o', 'lar de idosos'], mutirao: ['o', 'mutirão'], brigada: ['a', 'brigada'], agasalho: ['a', 'campanha'], hospital: ['a', 'trupe'] };
const LOC = {
  pt: { abrigo: 'Patudos Bobos', sopao: 'Sopa Amiga', reforco: 'Explicações Solidárias', ilpi: 'Bons Anos', mutirao: 'Jardim Limpo', brigada: 'Floresta Viva', agasalho: 'Roupa Quentinha', hospital: 'Palhaços Bobos no Hospital' },
  en: { abrigo: 'Bobo Paws Rescue', sopao: 'Soup for All', reforco: 'Homework Club', ilpi: 'Sunny Days', mutirao: 'Clean Park Day', brigada: 'Volunteer Fire Crew', agasalho: 'Bobo Coat Drive', hospital: 'Bobo Hospital Clowns' },
  es: { abrigo: 'Patitas Bobas', sopao: 'Olla Solidaria', reforco: 'Apoyo Escolar', ilpi: 'Años Dorados', mutirao: 'Parque Limpio', brigada: 'Forestales Voluntarios', agasalho: 'Abrigo para Todos', hospital: 'Payasos Bobos de Hospital' },
  fr: { abrigo: 'Les Pattes Bobos', sopao: 'Soupe Solidaire', reforco: 'Soutien Scolaire', ilpi: 'Les Beaux Jours', mutirao: 'Parc Propre', brigada: 'Sentinelles de la Forêt', agasalho: 'Manteaux pour Tous', hospital: 'Clowns Bobos à l’Hôpital' },
  it: { abrigo: 'Zampe Bobe', sopao: 'Mensa Solidale', reforco: 'Doposcuola Insieme', ilpi: 'Casa Serena', mutirao: 'Parco Pulito', brigada: 'Squadra Antincendio Volontaria', agasalho: 'Cappotti per Tutti', hospital: 'Bobo Clown di Corsia' },
  de: { abrigo: 'Bobo-Pfoten', sopao: 'Suppenküche am Markt', reforco: 'Hausaufgabenhilfe', ilpi: 'Haus Sonnenschein', mutirao: 'Saubere Parks', brigada: 'Freiwillige Waldbrandhilfe', agasalho: 'Warme Jacken', hospital: 'Bobo-Klinikclowns' },
  bo: { abrigo: 'Patinhas da Bobônia', sopao: 'Sopa do Povo', reforco: 'Reforço do Ducado', ilpi: 'Lar dos Nobres Velhinhos', mutirao: 'Bobônia Limpa', brigada: 'Vale do Chá Sem Fogo', agasalho: 'Casacos do Ducado', hospital: 'Bobos da Corte de Jaleco' }
};
const LANG = { PT: 'pt', AO: 'pt', US: 'en', GB: 'en', CA: 'en', AU: 'en', JP: 'en', KR: 'en', AR: 'es', ES: 'es', MX: 'es', FR: 'fr', IT: 'it', DE: 'de', BO: 'bo' };
// instituições dos patronatos reais
const RYN = {
  abrigo: ['a', 'Real Sociedade Protetora dos Bichos'], sopao: ['a', 'Cozinha Real do Povo'], reforco: ['a', 'Real Fundação do Reforço Escolar'],
  ilpi: ['o', 'Real Lar dos Avós'], mutirao: ['a', 'Real Comissão das Praças Limpas'], brigada: ['a', 'Real Brigada Florestal do Vale do Chá'],
  agasalho: ['a', 'Campanha Real do Agasalho'], hospital: ['o', 'Hospital Infantil Rainha Bobolina']
};
const org = (c, G = B.G) => {
  if (br(G)) return BRN[c](G);
  const L = LOC[LANG[G.country] || 'en'] || LOC.en, nn = NOUN[c];
  return [nn[0], nn[1] + ' ' + L[c]];
};
const naO = x => (x[0] === 'a' ? 'na ' : 'no ') + x[1];
const daO = x => (x[0] === 'a' ? 'da ' : 'do ') + x[1];
const aO = x => (x[0] === 'a' ? 'a ' : 'o ') + x[1];
const proO = x => (x[0] === 'a' ? 'pra ' : 'pro ') + x[1];
const aoO = x => (x[0] === 'a' ? 'à ' : 'ao ') + x[1];
const nameC = (c, G = B.G) => CAUSAS[c].n(G);
const hemo = G => (br(G) ? 'hemocentro' : G.country === 'BO' ? 'Hemocentro Real' : 'banco de sangue');
const oHemo = G => 'o ' + hemo(G), doHemo = G => 'do ' + hemo(G);
const cadMed = G => (br(G) ? 'cadastro nacional de doadores de medula' : 'registro de doadores de medula do país');

// ======================================================================
// HORAS, MARCOS E AMIGOS
// ======================================================================
const addHours = (s, h, G, c) => {
  const h0 = s.h;
  s.h += h;
  if (!Array.isArray(s.hy) || s.hy[0] !== G.year) s.hy = [G.year, 0];
  s.hy[1] += h;
  if (c) s.hc[c] = (s.hc[c] || 0) + h;
  for (const m of [100, 500, 1000, 2000, 5000]) if (h0 < m && s.h >= m && !s.mk['h' + m]) { s.mk['h' + m] = G.year; return m; }
  return 0;
};
// a meta de Ano-Novo "Fazer trabalho voluntário" (goals.js) olha a ação 'volunteer' do ano: qualquer dia de causa conta
const contaMeta = () => { B.limit('volunteer', 1); };
const incVol = () => { const G = B.G, s = st(G); B.incFlag('volunteer'); s.b[0] = G.flags.volunteer || 0; };
const MARCO_H = [
  m => `Você passou das ${num(m)} horas de voluntariado. Se fosse emprego, já tinha direito a férias e a uma caneca com o seu nome.`,
  m => `${num(m)} horas de voluntariado na conta. Hora extra não tem, mas o lanche melhorou.`,
  m => `Marco do ano: ${num(m)} horas de trabalho voluntário. Você fez as contas e preferiu não converter em salário mínimo.`,
  m => `${num(m)} horas de voluntariado. Ganhou um crachá sem “provisório” escrito embaixo.`,
  m => `Você completou ${num(m)} horas de trabalho voluntário. Fizeram um bolo, e você lavou a louça do bolo.`,
  m => `${num(m)} horas de voluntariado. Você já sabe onde fica o fusível, a chave reserva e o choro de cada um.`,
  m => `São ${num(m)} horas de voluntariado, segundo a coordenação. Segundo você, foi “uma passadinha”.`,
  m => `${num(m)} horas de trabalho voluntário. No mural, o seu nome finalmente saiu escrito certo.`,
  m => `Você chegou a ${num(m)} horas de voluntariado. Um menino perguntou se você morava ali.`,
  m => `${num(m)} horas de voluntariado, todas numa ficha de papel, com quatro cores de caneta e uma mancha de café com leite.`,
  m => `A coordenação somou ${num(m)} horas de voluntariado suas. Somou de novo, achou mais duas e deixou por isso mesmo.`
];
const marcoH = m => { if (!m) return; B.log(vary('mh', MARCO_H, m), 'good'); if (m === 1000) B.memory('Passou das 1.000 horas de voluntariado', '🤲'); };

const AMIGO_DESC = {
  abrigo: [p => 'que chama todo cachorro de "meu filho" e todo gato de "senhor"', p => `que sabe o nome, a idade e o signo de cada bicho do canil`, p => `que nunca saiu de uma feira de adoção sem chorar, nem quando dá tudo certo`],
  sopao: [p => 'que corta cebola sem chorar e conta piada sem rir', p => 'que mede sal no olho e nunca erra', p => `que chega sempre meia hora antes pra "adiantar o pão"`],
  reforco: [p => 'que explica regra de três com receita de bolo', p => 'que transforma qualquer prova em gincana', p => 'que corrige até cardápio de restaurante'],
  ilpi: [p => 'que toca violão e só sabe quatro músicas, todas pedidas', p => gp(p, 'que é campeão invicto de buraco no lar e só perde no aniversário dos outros', 'que é campeã invicta de buraco no lar e só perde no aniversário dos outros'), p => 'que faz as unhas das senhoras do lar com esmalte vermelho e muita fofoca'],
  mutirao: [p => 'que separa reciclável com rigor de juiz de futebol', p => 'que tem uma luva de estimação', p => `que conta as tampinhas recolhidas e publica o placar no grupo`],
  brigada: [p => gp(p, 'que tem o apelido de "Extintor" e faz jus', 'que tem o apelido de "Extintora" e faz jus'), p => 'que lê o vento só de olhar pra copa das árvores', p => 'que leva o melhor café da brigada numa garrafa térmica amassada'],
  agasalho: [p => gp(p, 'que dobra blusa como vendedor de loja chique', 'que dobra blusa como vendedora de loja chique'), p => 'que acha o par de qualquer meia, um talento raro', p => 'que dirige a van da campanha cantando o caminho inteiro'],
  hospital: [p => gp(p, 'que atende pelo nome de palhaço até na fila do mercado', 'que atende pelo nome de palhaça até na fila do mercado'), p => 'que faz mágica com moeda, e às vezes a moeda some de verdade', p => 'que toca ukulele desafinado de propósito']
};
const novoAmigo = (G, s, c) => {
  const a = G.me.age;
  const age = a < 18 ? B.rand(Math.max(14, a - 1), Math.min(17, a + 2)) : B.rand(Math.max(18, a - 10), Math.max(20, Math.min(90, a + 10)));
  const p = B.newNpc({ rel: 'amigo', age, bond: B.rand(55, 65) });
  p.vo = c; s.nf = (s.nf || 0) + 1;
  return `${cap(naO(org(c, G)))}, você fez amizade com ${B.name(p)}, ${vary('am_' + c, AMIGO_DESC[c], p)}.`;
};

// ======================================================================
// LINHAS DO ANO POR CAUSA (também usadas no "dia a mais")
// c = { o: [art, nome], G, s, pal }
// ======================================================================
const LINHAS = {
  abrigo: [
    c => `${cap(naO(c.o))}, você aprendeu a diferença entre o latido de "oi", o de "comida" e o de "o veterinário chegou". O terceiro é o mais alto.`,
    c => `Feira de adoção ${daO(c.o)}: você passou a manhã apresentando cachorro como quem vende carro seminovo. "Esse aqui é tranquilo, só late pra moto."`,
    () => 'Você deu banho em onze cachorros num sábado só. Eles saíram cheirosos; você saiu com cheiro de onze cachorros.',
    c => `Mutirão de castração ${daO(c.o)}: você segurou a prancheta, o cone de proteção e, por dez minutos, um gato muito ofendido.`,
    c => `A ração doada acabou no meio do mês e ${aO(c.o)} fez vaquinha. Você vendeu brigadeiro na porta do mercado e voltou com doze sacos de ração e dor nas costas.`,
    () => 'Um vira-lata te escolheu como pessoa favorita do canil e agora late com ciúme quando você faz carinho nos outros. Voluntariado também tem triângulo amoroso.',
    () => 'Você aprendeu a cortar unha de cachorro sem perder um dedo. O cachorro aprendeu a fingir que manca pra ganhar petisco.',
    c => `Dia de vacina ${daO(c.o)}: quarenta cachorros, um veterinário e você, segurando cada um como se fosse um bebê de vinte quilos.`,
    c => `Um cachorro ${daO(c.o)} foi adotado e a família mandou vídeo dele dormindo no sofá, de barriga pra cima. O grupo dos voluntários assistiu quarenta vezes.`,
    () => 'Chegou uma ninhada de oito filhotes numa caixa de papelão. Você passou o sábado escolhendo nomes de jogador de futebol. Três já foram adotados; o Zagueiro ainda espera.',
    () => 'Você descobriu que gato de abrigo tem hierarquia: o mais velho dorme na cadeira da recepção. A coordenadora assiste à reunião em pé.',
    () => `Dia de faxina geral no canil: mangueira, desinfetante e um cachorro convencido de que a mangueira era a melhor brincadeira do mundo. Você voltou ${g('encharcado', 'encharcada')}.`
  ],
  sopao: [
    c => (br(c.G) ? `O Seu Zé repete toda semana que o segredo da sopa é "carinho e muita batata". Você confirmou: é a batata.` : null),
    c => `Você descascou tanta cebola ${naO(c.o)} que passou a lacrimejar por reflexo quando vê uma panela.`,
    () => 'Noite de sopão: fila na calçada, pão quentinho e um senhor que sempre pede "a concha do fundo, que é onde fica a carne". Ele está certo.',
    c => `Você aprendeu o nome de quase todo mundo da fila ${daO(c.o)} e virou, pra eles, ${g('"o do pão"', '"a do pão"')}. Tem apelido pior.`,
    c => `No inverno, ${aO(c.o)} passou a servir também chá de erva-cidreira. Faltou copo, sobrou conversa.`,
    c => `A panela gigante ${daO(c.o)} ganhou o apelido de "Titanic". Você é ${g('o único', 'a única')} que consegue lavar sem afundar junto.`,
    () => 'Um morador da calçada corrigiu o tempero da sopa com autoridade de chef: menos sal, mais cheiro-verde. A sopa melhorou e ele virou consultor oficial.',
    c => `Você chegou ${proO(c.o)} com uma sacola de pão doado pela padaria da esquina. A padaria agora manda toda semana, e o padeiro quer crédito na plaquinha.`,
    () => 'Faltou gás no meio do preparo e a sopa terminou de cozinhar no fogareiro emprestado do vizinho. Ficou com gosto de churrasco e fez sucesso.',
    () => 'Você aprendeu a fazer sopa pra duzentas pessoas e desaprendeu a cozinhar pra duas. Em casa, sobra sopa até sexta.',
    () => 'Um senhor da fila pediu a receita da sopa pra fazer "quando tiver cozinha de novo". Você escreveu num guardanapo, com a letra mais caprichada da sua vida.'
  ],
  reforco: [
    c => `${cap(naO(c.o))}, você descobriu que explicar fração com pizza funciona. O problema é que agora a turma quer pizza.`,
    () => 'Você passou o ano ensinando tabuada com música. A do 7 ainda não pegou, mas a do 5 virou hit no recreio.',
    () => 'Um aluno do reforço perguntou pra que serve equação. Você respondeu com tanta convicção que quase acreditou também.',
    c => `Semana de prova na escola do bairro: ${aO(c.o)} virou plantão de dúvidas, com biscoito de polvilho e uma lousa que já foi porta de armário.`,
    () => 'Você corrigiu redação com caneta verde, porque a vermelha "assusta". Os erros de crase continuaram, mas sem trauma.',
    () => 'O melhor dia do reforço: alguém que jurava "odiar conta" acertou a conta sem ajuda e olhou pra você como quem fez gol de bicicleta.',
    () => 'Você inventou um bingo de verbos irregulares. Ninguém aprendeu o pretérito mais-que-perfeito, mas todo mundo gritou "BINGO" com a conjugação certa.',
    () => 'Você explicou a mesma regra de acentuação de cinco jeitos. No sexto, uma aluna explicou pra turma melhor que você. Você passou a palavra pra ela.',
    () => 'Dia de simulado no reforço: silêncio, lápis mordido e um aluno que terminou em dez minutos e passou o resto da aula desenhando você. Ficou parecido.',
    () => 'Você levou um globo terrestre velho pra aula de geografia. Ele tinha países que já nem existem, e a aula virou de história.',
    () => `A turma do reforço descobriu que você também erra conta. Desde então, conferir a conta ${g('do professor', 'da professora')} virou o jogo favorito de todo mundo.`
  ],
  ilpi: [
    c => `${cap(naO(c.o))}, o bingo de quinta é coisa séria: você foi ${g('acusado', 'acusada')} de favorecer a mesa 3 e teve que cantar as pedras de costas.`,
    () => 'Você ensinou uma turma de oitenta e poucos anos a mandar áudio no celular. Agora eles mandam áudios de quatro minutos pra você, todo dia, às seis da manhã.',
    c => `Tarde de visita ${naO(c.o)}: um senhor ex-ferroviário te explicou o horário de todos os trens que já não passam. Você anotou, por respeito.`,
    c => `O baile da tarde ${daO(c.o)} tem regra: quem chega, dança. Você dançou bolero com uma senhora de 88 anos que conduzia melhor que professor de academia.`,
    () => 'Você leu o jornal em voz alta pra roda da manhã. A página de esporte rende discussão até o almoço; a de política, até o jantar.',
    c => !br(c.G) ? null : `Festa junina ${naO(c.o)}: pescaria, quadrilha com cadeira de rodas e um casamento caipira em que a noiva tinha 93 anos e muitas exigências.`,
    () => 'Você levou massinha de modelar numa visita. Saíram dois vasos, um cinzeiro (pra ninguém que fuma) e um busto seu, assustadoramente parecido.',
    () => 'Você levou um rádio velho pro lar e a tarde virou programa de calouros. Uma senhora cantou um bolero de olhos fechados e ganhou de todo mundo.',
    c => `Hora do chá ${naO(c.o)}: a discussão do dia foi se novela boa é a de antigamente ou a de agora. Antigamente venceu por 14 a 1. O 1 foi você.`,
    () => 'Um senhor do lar te desafiou no dominó e ganhou oito partidas seguidas. Ele chama isso de "aula".'
  ],
  mutirao: [
    c => (lit(c.G) ? 'Mutirão na praia: vocês recolheram uma boia de unicórnio, um guarda-sol inteiro e uma carteira com um bilhete de loteria vencido. Conferiram: não era premiado.' : null),
    c => (!lit(c.G) ? `Mutirão ${br(c.G) ? 'na praça' : 'no parque'}: vocês pintaram o banco, replantaram o canteiro e desenterraram um patinete. Ninguém sabe como ele foi parar ali.` : null),
    c => `${cap(naO(c.o))}, a disputa entre quem varre e quem recolhe é eterna. Você virou ${g('o diplomata', 'a diplomata')} do rastelo.`,
    c => `Você juntou tanta bituca de cigarro que dava pra fazer um tapete. ${cap(aO(c.o))} mandou tudo pra reciclagem e uma foto pras redes.`,
    () => 'A prefeitura apareceu no mutirão pra tirar foto e foi embora antes da segunda sacola. Vocês terminaram o serviço e tiraram outra foto, com mais gente suja.',
    () => 'Você aprendeu a separar reciclável com tanto rigor que agora corrige o lixo da família em casa. A família não pediu.',
    () => 'Choveu no dia do mutirão e só apareceram você e mais três. Os quatro encheram uma caçamba e fundaram, sem querer, o núcleo duro.',
    c => `Mutirão de grafite no muro ${lit(c.G) ? 'da orla' : br(c.G) ? 'da praça' : 'do parque'}: você ficou com a parte do céu e pintou nuvens tão boas que o muro virou ponto de foto.`,
    () => 'Vocês plantaram trinta mudas de ipê. Você batizou a sua e passa toda semana pra ver se cresceu. Cresceu dois centímetros, e houve comemoração.',
    () => 'O mutirão ganhou um carrinho de mão novo, doado por uma loja de material de construção. Teve inauguração, com fita vermelha e discurso.'
  ],
  brigada: [
    () => 'Temporada de seca: fins de semana na trilha com abafador, bomba costal nas costas e sanduíche de mortadela amassado. O fogo perdeu todas.',
    c => `Curso de reciclagem ${daO(c.o)}: você aprendeu a ler o vento pela fumaça e a desconfiar de quem diz "é só uma fogueirinha".`,
    () => 'Um foco pequeno virou grande num domingo de vento. Vocês fizeram aceiro até o anoitecer e salvaram a mata da beira do rio. Você dormiu de botina.',
    () => 'O caminhão-pipa atolou e a brigada inteira empurrou. A foto de vocês empurrando o caminhão rodou todos os grupos da cidade.',
    c => `A seca deu trégua e ${aO(c.o)} passou a temporada plantando mudas nas áreas queimadas. Você plantou 140 e deu nome pra três.`,
    () => 'Você aprendeu a montar uma linha de aceiro tão reta que o coordenador pediu pra você riscar o campinho de futebol do bairro.',
    () => 'Semana de prevenção: vocês passaram nas escolas explicando que balão e queima de lixo começam incêndio. Uma criança perguntou se você era bombeiro. Você disse "quase".',
    () => `Treino de resgate com corda: você ficou dez minutos ${g('pendurado', 'pendurada')} num barranco "pra testar o equipamento". O equipamento passou no teste; o seu estômago, não.`,
    () => 'Noite de vigília na torre de observação: garrafa de café, rádio e um céu tão estrelado que você quase esqueceu que estava ali pra procurar fumaça.'
  ],
  agasalho: [
    c => `Triagem ${daO(c.o)}: você separou casaco, cobertor e uma quantidade inexplicável de meia sem par.`,
    () => 'Alguém doou um casaco de pele falsa cor-de-rosa com ombreira. Foi o primeiro a sair: a senhora que levou disse que era o casaco dos sonhos dela.',
    c => `O frio chegou de surpresa e ${aO(c.o)} fez entrega de madrugada. Você distribuiu cobertor até acabar a garrafa térmica de café.`,
    () => 'Você descobriu que dobrar casaco é uma arte. Tem gente que dobra como loja de shopping; você dobra como quem embrulha peixe.',
    c => `Doaram uma jaqueta com dinheiro esquecido no bolso. ${cap(aO(c.o))} achou o dono pelo nome na etiqueta; ele agradeceu e doou o dinheiro também.`,
    () => 'Escola, padaria e salão de beleza viraram ponto de coleta. Você passou o inverno buscando caixas com um carrinho de feira emprestado.',
    () => 'Alguém doou um cobertor de casal com estampa de tigre. Ele causou disputa na distribuição e foi parar com um senhor que disse que "agora sim tem personalidade".',
    () => 'Você montou um varal de casacos na praça, com a placa "leve se precisar". Em duas horas, o varal estava vazio, e alguém tinha deixado um cachecol a mais.',
    () => 'A campanha recebeu um saco só de luvas da mão esquerda. A história deve ser boa. Você guardou uma, por superstição.'
  ],
  hospital: [
    c => `De nariz vermelho e crachá de "${c.pal}", você fez a ronda dos quartos: mágica que dá errado de propósito, bolha de sabão e uma enfermeira que finge brava muito bem.`,
    () => 'Uma menina de 7 anos te ensinou um truque de mágica melhor que o seu. Agora você abre o número com ele, dando os créditos.',
    () => 'Seu número do estetoscópio que ausculta a barriga e ouve "fome" virou sucesso na pediatria. Até o plantonista riu.',
    c => `O desafio do ano ${naO(c.o)}: fazer rir um garoto de 12 anos que "já é grande demais pra palhaço". Levou meses e um tombo ensaiado.`,
    () => 'Você aprendeu a regra de ouro do palhaço de hospital: pedir licença antes de entrar, até quando a criança diz "pode". Às vezes ela diz "hoje não", e tudo bem.',
    c => `Você ganhou um rival: o palhaço de pelúcia de um menino da ala, que segundo ele é "mais engraçado que ${c.pal}". Você aceitou a derrota com dignidade e uma torta na cara.`,
    () => 'Você aprendeu a fazer cachorrinho de bexiga. A pediatria inteira tem um agora, e a enfermeira-chefe implorou que você aprenda outro bicho.',
    () => 'Dia de alta na ala: você puxou o desfile de saída com corneta de plástico até a porta do hospital. A criança saiu dando tchau como miss.',
    () => 'Você descobriu que mãe e pai que dormem no hospital com o filho também precisam rir. Agora o seu número tem uma parte só pra eles, com piada de fila de banco.'
  ]
};

// efeitos pequenos por causa (k = 2 toda semana, 1 de vez em quando, 0.5 um dia a mais)
const efeito = (G, c, k) => {
  const ka = G.karma > 85 ? 0 : 1;
  B.stat('hap', Math.max(1, Math.round(B.rand(1, 2) * k)));
  if (ka) B.stat('karma', Math.max(1, Math.round(k)));
  if (c === 'reforco' && B.chance(k >= 2 ? 0.9 : 0.5)) B.stat('int', B.rand(1, 2));
  if (c === 'sopao' && B.chance(0.6)) B.skill('culinaria', B.rand(1, 2));
  if (c === 'hospital' && B.chance(0.7)) B.skill('atuacao', B.rand(1, 2));
  if ((c === 'mutirao' || c === 'brigada') && B.chance(0.6)) B.stat('hea', 1);
  if (c === 'ilpi' || c === 'abrigo') B.stat('hap', 1);
};

// ======================================================================
// ESCOLHER, LARGAR E TROCAR DE CAUSA
// ======================================================================
const PAL_M = ['Dr. Esparadrapo', 'Dr. Pipoca', 'Dr. Bolha de Sabão', 'Dr. Sabugo', 'Dr. Soprinho'];
const PAL_F = ['Dra. Gaze', 'Dra. Pipoca', 'Dra. Bolinha', 'Dra. Soprinho', 'Dra. Algodão-Doce'];
const BOAS = {
  abrigo: c => `Primeiro dia ${naO(c.o)}: você aprendeu a abrir o portão sem fuga em massa (falhou uma vez), a medir ração e a resistir ao olhar pidão de baia em baia.`,
  sopao: c => (br(c.G) ? `O Seu Zé te recebeu ${naO(c.o)} com touca, avental e uma regra: "aqui só se come sentado". Em duas horas, ${B.rand(120, 200)} pratos servidos.` : `Primeira noite ${naO(c.o)}: touca, avental e uma concha na mão. Em duas horas, ${B.rand(120, 200)} pratos servidos e uma aula de como cortar pão sem esmagar.`),
  reforco: c => `Primeira aula ${naO(c.o)}: cinco crianças, uma lousa e uma pergunta sobre divisão que você precisou conferir escondid${o()} no banheiro.`,
  ilpi: c => `Primeira visita ${aoO(c.o)}: café ralo, biscoito de maisena e uma senhora que te chamou pelo nome do neto dela, do começo ao fim. Você respondeu por ele.`,
  mutirao: c => `Primeiro dia ${naO(c.o)}: luva, saco de 100 litros e um sol de rachar. Até o almoço vocês encheram uma caçamba e você descobriu músculos novos.`,
  brigada: c => `Você entrou ${naO(c.o)}: curso de formação de brigadista, teste físico e a primeira lição: fogo no mato sobe morro mais rápido que você.`,
  agasalho: c => `Primeiro dia ${naO(c.o)}: você abriu a primeira caixa de doações e achou um casaco, um cobertor e um vestido de noiva. Tudo foi triado com o mesmo respeito.`,
  hospital: c => `Você fez o curso ${daO(c.o)}: um mês de sábados aprendendo a cair sem se machucar, a lavar as mãos como cirurgião e a nunca entrar num quarto sem pedir licença. Seu nome de ${g('palhaço', 'palhaça')}: ${c.pal}.`
};
const VOLTA = [
  c => `De volta ${aoO(c.o)}. O crachá estava mesmo guardado na gaveta, e alguém tinha colado um adesivo de "saudade" nele.`,
  c => `Você voltou ${proO(c.o)} e foi recebid${o()} como quem volta de viagem: abraço, café requentado e três novidades que todo mundo já sabia.`,
  c => `Retorno ${aoO(c.o)}: mudaram a escala, o grupo do ZapZap e a cor da parede, mas a garrafa de café é a mesma.`
];
// a mesma causa, em outro país: ninguém te conhece, mas o serviço é igual
const casaDe = G => (B.sys.travel && B.sys.travel.born && B.sys.travel.born(G) === G.country ? 'De volta ao país' : 'País novo');
const NOVO_PAIS = [
  c => `Primeiro dia ${naO(c.o)}: você contou que já fazia isso ${noP(c.de)} e, em dez minutos, tinha crachá, tarefa e um apelido que ainda não entendeu.`,
  c => `Você chegou ${proO(c.o)} já sabendo metade do serviço. A outra metade era onde ficam as coisas, e isso ninguém traz de outro país.`,
  c => `${cap(naO(c.o))}, você ensinou logo na primeira manhã um truque que trouxe ${c.de === 'BR' ? 'do Brasil' : 'de casa'}. Ninguém entendeu a explicação; todo mundo copiou.`
];
const ctxC = (G, c) => ({ o: org(c, G), G, s: st(G), pal: (G.vo && G.vo.pal) || g('Dr. Pipoca', 'Dra. Pipoca') });
const slots = f => (f === 2 ? 2 : 1);
const bigLivres = () => B.BIG_MAX - B.used('grande');
const podeCausa = (G, c) => {
  const C = CAUSAS[c], a = G.me.age;
  if (a < C.min) return `A partir dos ${C.min} anos.`;
  if (C.max && a > C.max - 5) return c === 'brigada' ? 'A brigada só forma gente nova até os 55.' : 'Fora da faixa de idade.';
  if (c === 'brigada' && G.me.hea < 50) return 'O teste físico da brigada pede saúde em dia.';
  return null;
};
// horas só desta passagem (saves antigos não guardavam o começo: vale o total, se for a única)
const horasPass = s => (s.hb != null ? Math.max(0, (s.hc[s.c] || 0) - s.hb) : s.ex.some(e => e[0] === s.c) ? null : s.hc[s.c] || 0);
const lugarK = (G, k) => (!k || k === G.country ? G : { country: k, city: '' });
const passagem = (G, s) => { const k = s.k || G.country; s.ex.push([s.c, s.y0 || G.year, G.year, horasPass(s), s.on || org(s.c, lugarK(G, k)), k]); if (s.ex.length > 8) s.ex.splice(0, s.ex.length - 8); };
const ultEx = (s, c) => s.ex.slice().reverse().find(e => e[0] === c) || null;
// entidade em que você fez a causa: a atual ou a da última passagem
const orgVida = (G, s, c) => { if (s.c === c) return org(c, G); const e = ultEx(s, c); return e && Array.isArray(e[4]) ? e[4] : org(c, G); };
const abrePass = (G, s, c) => { s.y0 = G.year; s.k = G.country; s.hb = s.hc[c] || 0; s.on = org(c, G); if (c === 'hospital') pal1(G, s); };
// ano do primeiro dia no hospital, por país (o reencontro com a criança que cresceu precisa de tempo e do mesmo lugar)
const pal1 = (G, s) => {
  if (!s.p1 || typeof s.p1 !== 'object') s.p1 = {};
  if (s.p1[G.country] == null) { const e = s.ex.find(x => x[0] === 'hospital' && (x[5] || nasceu(G)) === G.country); s.p1[G.country] = e ? e[1] : s.c === 'hospital' && s.k === G.country && s.y0 ? s.y0 : G.year; }
  return s.p1[G.country];
};
const fechaCausa = (G, s) => {
  if (!s.c) return;
  passagem(G, s);
  if (s.dog && s.dog.st === 1 && s.c === 'abrigo') s.dog.st = 4;
  s.c = null; s.f = 1;
};
VO.escolher = async c => {
  const G = B.G, s = st(G);
  if (!livre(G)) return null;
  const nao = podeCausa(G, c); if (nao) return { t: nao, icon: CAUSAS[c].i };
  const i = await UI().modal({ icon: CAUSAS[c].i, title: nameC(c, G), text: `${cap(aO(org(c, G)))} precisa de gente. Com que frequência você vai?`, choices: [{ t: 'De vez em quando · 1 compromisso grande do ano' }, { t: 'Toda semana · 2 compromissos grandes do ano', cls: 'primary' }, { t: 'Cancelar' }] });
  if (i == null || i > 1) return null;
  const f = i === 1 ? 2 : 1;
  if (bigLivres() < slots(f)) return B.bigFull() || { t: 'Sua agenda deste ano já está cheia de compromissos grandes. Tente "de vez em quando", ou comece no ano que vem.', icon: '🗓️' };
  const antes = s.c;
  if (antes) fechaCausa(G, s);
  for (let k = 0; k < slots(f); k++) B.bigUse();
  const ja = (s.hc[c] || 0) > 0 ? ultEx(s, c) : null, kx = ja && ja[5], deFora = !!kx && !s.ex.some(e => e[0] === c && (e[5] || kx) === G.country);
  s.c = c; s.f = f; abrePass(G, s, c); contaMeta();
  if (c === 'hospital' && !s.pal) s.pal = B.pick(G.me.g === 'f' ? PAL_F : PAL_M);
  const cx = Object.assign(ctxC(G, c), { de: kx }), volta = (s.hc[c] || 0) > 0 && !deFora;
  const mh = addHours(s, f === 2 ? B.rand(40, 80) : B.rand(8, 16), G, c);
  efeito(G, c, 1);
  if (!s.mk.c1) { s.mk.c1 = G.year; hist(CAUSAS[c].i, `Começou ${naO(cx.o)}`); }
  else hist(CAUSAS[c].i, volta ? `Voltou ${proO(cx.o)}` : deFora ? `${casaDe(G)}, mesma causa: ${naO(cx.o)}` : antes ? `Trocou de causa: agora ${naO(cx.o)}` : `Nova causa: ${naO(cx.o)}`);
  const t = volta ? vary('volta', VOLTA, cx) : deFora ? vary('novop', NOVO_PAIS, cx) : BOAS[c](cx);
  if (mh) setTimeout(() => marcoH(mh), 0);
  return { t, icon: CAUSAS[c].i, c: 'good', keep: true };
};
VO.freq = () => {
  const G = B.G, s = st(G);
  if (!s.c) return null;
  if (s.f === 2) { s.f = 1; return { t: `Você passou a ir ${proO(org(s.c, G))} de vez em quando. A escala da semana chorou, mas entendeu.`, icon: CAUSAS[s.c].i, keep: true }; }
  if (G.me.age >= 80) return { t: 'Aos 80, toda semana ficou puxado. De vez em quando está ótimo.', icon: '🗓️' };
  if (bigLivres() < 1) return B.bigFull();
  B.bigUse(); s.f = 2;
  return { t: `Agora é toda semana ${naO(org(s.c, G))}. Seu sábado tem dono.`, icon: CAUSAS[s.c].i, keep: true };
};
const TCHAU = [
  c => `Você se despediu ${daO(c.o)} depois de ${c.anos}. Levou ${c.h} na conta e uma camiseta da causa que vai virar pijama.`,
  c => `Fim de ciclo ${naO(c.o)}: ${c.anos}, ${c.h} e um grupo no ZapZap que você nunca vai ter coragem de sair.`,
  c => `Você deu um tempo ${daO(c.o)}. Foram ${c.anos} e ${c.h}. Na saída, prometeram guardar o seu crachá na gaveta.`
];
VO.largar = async () => {
  const G = B.G, s = st(G);
  if (!s.c) return null;
  const ok = await UI().confirm('Dar um tempo?', `Sair ${daO(org(s.c, G))}? Dá pra voltar quando quiser.`, 'Dar um tempo', 'Ficar');
  if (!ok) return null;
  const c = s.c, y = G.year - (s.y0 || G.year), h = Math.round(horasPass(s) ?? s.hc[c] ?? 0), cx = Object.assign(ctxC(G, c), { anos: y < 1 ? 'uns meses' : B.anos(y), h: h === 1 ? 'uma hora' : `${num(h)} horas` });
  fechaCausa(G, s);
  B.stat('hap', -1);
  return { t: vary('tchau', TCHAU, cx), icon: CAUSAS[c].i, keep: true };
};
// um dia a mais (menu) ou o "Fazer trabalho voluntário" de Mente & corpo quando já existe uma causa
const dia = (G, semLimite) => {
  const s = st(G), c = s.c;
  if (!c) return null;
  if (!B.limit('vo_dia', 1)) return { t: `Você já deu o seu dia a mais este ano. ${cap(aO(org(c, G)))} agradece e manda descansar.`, icon: CAUSAS[c].i };
  const cx = ctxC(G, c);
  const mh = addHours(s, B.rand(5, 8), G, c);
  efeito(G, c, 0.5); incVol(); contaMeta();
  s.pa[c] = (s.pa[c] || 0) + Math.max(1, Math.round(B.rand(CAUSAS[c].oc[0], CAUSAS[c].oc[1]) / 6));
  const t = vary('l_' + c, LINHAS[c], cx);
  if (mh) setTimeout(() => marcoH(mh), 0);
  return { t, icon: CAUSAS[c].i, c: 'good', keep: true };
};
VO.dia = () => dia(B.G, false);

// ======================================================================
// DOAÇÃO DE SANGUE
// 16 a 69 anos; aos 16 e 17 com autorização do responsável; de 61 em diante só quem já doava;
// homens até 4 vezes por ano (60 dias de intervalo), mulheres até 3 (90 dias)
// ======================================================================
const GRIPES = ['gripe', 'resfriado', 'dengue', 'bobovirus', 'pneumonia', 'catapora', 'caxumba', 'conjuntivite'];
const TRAT = ['cancer', 'tuberculose', 'ist'];
const maxSg = G => (G.me.g === 'f' ? 3 : 4);
const sgAno = (G, s) => (Array.isArray(s.sy) && s.sy[0] === G.year ? s.sy[1] : 0);
const disNome = id => (B.DISEASES && B.DISEASES[id] ? B.DISEASES[id].name : id);
const sangueNao = (G, s) => {
  const a = G.me.age;
  if (G.prison || B.away()) return 'Agora não dá.';
  if (a < 16) return 'Doação de sangue é a partir dos 16 anos, e até os 18 com autorização dos pais.';
  if (a >= 70) return `Depois dos 69, ${oHemo(G)} não aceita mais doação. Você agora é ${g('torcedor', 'torcedora')} na sala de espera.`;
  if (a > 60 && !s.sg) return 'Pela regra, quem passou dos 60 só continua doando se já era doador. A recepcionista lamentou e ofereceu um biscoito mesmo assim.';
  if (gravida(G)) return `Grávida não doa sangue: ${oHemo(G)} te espera depois do bebê e do resguardo.`;
  if (s.tt === G.year) return 'Tatuagem ou piercing novo: pela regra, só dá pra doar 12 meses depois. Ficou lindo; o estoque espera.';
  const dis = (G.dis || []).map(d => d.id);
  const tr = dis.find(d => TRAT.includes(d)); if (tr) return `Por causa do tratamento de ${disNome(tr)}, a triagem achou melhor você não doar agora.`;
  const gr = dis.find(d => GRIPES.includes(d)); if (gr) return `Com ${disNome(gr)} não dá: a triagem mandou voltar quando sarar.`;
  if (G.me.hea < 40) return 'Na triagem, a pressão e o exame de anemia não deixaram. Melhor cuidar da saúde e voltar depois.';
  const n = sgAno(G, s), m = maxSg(G);
  if (n >= m) return `Você já doou ${n} vezes este ano, o máximo para ${g('homens', 'mulheres')} (o intervalo é de ${G.me.g === 'f' ? 90 : 60} dias). Ano que vem tem mais.`;
  return null;
};
const porResp = G => { const p = pais(G).map(x => x.rel); return p.includes('mae') && (!p.includes('pai') || B.chance(0.5)) ? 'pela sua mãe' : p.includes('pai') ? 'pelo seu pai' : 'pelo seu responsável'; };
const deResp = G => porResp(G).replace(/^pela /, 'da ').replace(/^pelo /, 'do ');
// carteira assinada (emprego.js): a folga de doador é direito da CLT
const clt = G => { try { const E = B.sys.emprego; return !!G.job && !G.job.custom && (E && E.reg ? E.reg(G) === 'clt' : true); } catch (e) { return false; } };
const DOA = [
  G => `Você doou sangue: ficha, picadinha no dedo, entrevista com perguntas constrangedoras e dez minutos de bolsa enchendo. No fim, suco e biscoito. Uma bolsa pode ajudar até quatro pessoas; o biscoito ajudou você.`,
  G => `Doação feita. A enfermeira acertou a veia de primeira e você ficou tão ${g('grato', 'grata')} que quase pediu o contato dela pro próximo exame.`,
  G => 'Você doou e ganhou o adesivo "Doei sangue". Usou o dia inteiro, de propósito, pra ver quem perguntava.',
  G => `Na sala de espera ${doHemo(G)}, a TV passava programa de culinária. Você doou sangue e saiu com vontade de fazer escondidinho.`,
  G => 'Depois de doar, a recomendação é não pegar peso no resto do dia. Você usou isso como desculpa pra não lavar a louça. Funcionou uma vez.',
  G => 'Na triagem perguntaram se você tinha comido. Tinha: banana e pão com queijo branco, como manda a cartilha. A doação foi tranquila e o lanche de depois virou segundo café da manhã.',
  G => { const f = B.friends().filter(p => p.age >= 18 && p.age < 60 && aqui(G, p)); if (!f.length) return null; const p = B.pick(f); B.bond(p, 3); return `Você levou ${F(p)} pra doar junto. ${Ele(p)} ficou ${gp(p, 'branco', 'branca')} só de ver a agulha e desistiu na triagem; você doou pelos dois e dividiu o biscoito.`; },
  G => (br(G) && clt(G) && G.me.age >= 18 && !(G.vo && G.vo.mk.folga === G.year) ? (G.vo.mk.folga = G.year, 'Doação feita, com direito ao dia de folga que a lei garante a quem doa sangue, uma vez por ano. Você foi pra casa e dormiu à tarde como quem cumpre um dever cívico.') : null)
];
const MARCO_SG = {
  1: ['Primeira doação de sangue', '🩸'], 10: null, 25: ['25 doações de sangue', '🩸'], 50: ['50 doações de sangue', '🩸'], 100: ['100 doações de sangue', '🏅']
};
const marcoSg = (G, s, n0) => {
  const out = [];
  for (const m of [1, 10, 25, 50, 100, 150]) {
    if (n0 < m && s.sg >= m) {
      if (m === 10) out.push(`Décima doação de sangue! ${cap(oHemo(G))} te deu um certificado, que foi direto pra porta da geladeira, ao lado do boleto.`);
      if (m === 25) out.push(`Vigésima quinta doação. A recepcionista ${doHemo(G)} já pergunta da sua família pelo nome.`);
      if (m === 50) out.push('Cinquenta doações! A equipe fez uma plaquinha e um bolo de chocolate, servido depois da doação, como manda o figurino. Você comeu duas fatias.');
      if (m === 100) out.push('Cem bolsas de sangue: uns 45 litros, quase o tanque de um carro popular. A enfermeira mais antiga fez um discurso de dois minutos que durou quinze.');
      if (m === 150) out.push('Cento e cinquenta doações. Você já viu três reformas na sala de coleta e ainda reclama da cadeira nova.');
      const mm = MARCO_SG[m]; if (mm) B.memory(mm[0], mm[1]);
      if (m >= 10) hist('🩸', `${m} doações de sangue`);
    }
  }
  return out;
};
const registraSg = (G, s, n) => {
  const n0 = s.sg;
  s.sg += n; B.incFlag('bloodDonations', n);
  if (s.sa == null) s.sa = G.me.age;
  s.sy = [G.year, sgAno(G, s) + n];
  return marcoSg(G, s, n0);
};
VO.doarSangue = () => {
  const G = B.G; if (!livre(G)) return null;
  const s = st(G);
  const nao = sangueNao(G, s); if (nao) return { t: nao, icon: '🩸' };
  const n0 = s.sg, a = G.me.age;
  B.stat('karma', n0 ? 3 : 5); B.stat('hap', B.rand(2, 3)); B.stat('hea', -1);
  let t;
  if (ryOn(G)) { t = vary('sg_ry', [`Você doou sangue no Hemocentro Real, com fotógrafo oficial e um mordomo segurando o suco. A foto do curativo virou capa de revista.`, 'Doação de sangue em visita oficial: a enfermeira pediu pra você fechar a mão, e a guarda real fechou a dela também, por reflexo.', 'Você doou sangue e a Casa Real soltou nota: "Sua Alteza passa bem e recomenda o biscoito de maisena".']); if (G.royal && typeof G.royal.pop === 'number') G.royal.pop = B.clamp(G.royal.pop + 1); }
  else if (!n0 && a < 18) t = `Com a autorização assinada ${porResp(G)} e documento com foto, você fez a primeira doação de sangue aos ${a}. Saiu de curativo de bolinha e carteirinha de doador${G.me.g === 'f' ? 'a' : ''}.`;
  else if (!n0) t = `Primeira doação de sangue! Você chegou ${g('nervoso', 'nervosa')}, explicou para a sala de espera que "não tem medo de agulha, só respeito", e saiu com curativo de bolinha e carteirinha de doador${G.me.g === 'f' ? 'a' : ''}.`;
  else if (a < 18) t = `Mais uma doação, de novo com a autorização ${deResp(G)} na pasta. A enfermeira já te chama pelo nome.`;
  else t = vary('doa', DOA, G);
  const extra = registraSg(G, s, 1);
  if (!n0) hist('🩸', 'Primeira doação de sangue');
  return { t: [t].concat(extra).join(' '), icon: '🩸', c: 'good', keep: true };
};
VO.rotina = () => {
  const G = B.G, s = st(G);
  if (s.sr) { s.sr = 0; return { t: 'Você saiu da lista de doadores de rotina. Dá pra doar quando quiser, na hora que der.', icon: '🩸', keep: true }; }
  if (G.me.age < 16 || G.me.age >= 70 || (G.me.age > 60 && !s.sg)) return { t: sangueNao(G, s) || 'Fora da faixa de idade.', icon: '🩸' };
  s.sr = 1;
  return { t: `Agora você é ${g('doador', 'doadora')} de rotina: ${oHemo(G)} manda lembrete e você vai, até ${maxSg(G)} vezes por ano, respeitando o intervalo de ${G.me.g === 'f' ? 90 : 60} dias.`, icon: '🩸', keep: true };
};
const ROTINA = [
  c => `${c.n} doações de sangue no ano, como ${g('doador', 'doadora')} de rotina. ${cap(oHemo(c.G))} manda mensagem lembrando, e você já responde com o horário.`,
  c => `Você manteve a rotina de doar sangue: ${c.n} vezes no ano. A agenda tem até lembrete com emoji de gotinha.`,
  c => `Mais um ano de ${g('doador', 'doadora')} de rotina (${c.n} bolsas). Você sabe de cor as perguntas da triagem e responde antes da enfermeira terminar.`,
  c => `Campanha de estoque baixo antes do feriado: ${oHemo(c.G)} chamou e você foi. Foram ${c.n} doações no ano.`,
  c => `A moça do lanche ${doHemo(c.G)} aprendeu que você prefere suco de goiaba. ${c.n} doações no ano, ${c.n} sucos de goiaba.`,
  c => `${c.n} bolsas no ano. Você já tem lugar preferido na sala de coleta: perto da janela, longe da TV.`,
  c => `Mais ${c.n} doações de sangue. A enfermeira nova errou a veia; a veterana veio, acertou de primeira e piscou pra você.`
];

// ======================================================================
// MEDULA ÓSSEA — cadastro dos 18 aos 35, fica na lista até os 60
// ======================================================================
VO.medula = () => {
  const G = B.G, s = st(G), a = G.me.age;
  if (!livre(G)) return null;
  if (s.mdd) return { t: `Você já doou medula em ${s.mdd}. O cadastro te tirou da fila, com honras.`, icon: '🦴' };
  if (s.md) {
    if (a > 60) return { t: 'Seu cadastro de medula venceu aos 60, como manda a regra.', icon: '🦴' };
    if (!B.limit('vo_md', 1)) return { t: 'Seus dados já estão em dia este ano.', icon: '🦴' };
    s.mu = G.year;
    return { t: vary('mdu', ['Você atualizou telefone e endereço no cadastro de medula. Três minutos, e o seu "eu" de daqui a vinte anos agradece.', 'Atualização feita no cadastro de medula: telefone novo, endereço novo, mesma medula.', 'Você confirmou seus dados no cadastro de medula. A atendente elogiou: quase ninguém lembra de atualizar.']), icon: '🦴', keep: true };
  }
  if (a < 18) return { t: 'O cadastro de doador de medula é a partir dos 18 anos.', icon: '🦴' };
  if (a > 35) return { t: 'Cadastro novo de doador de medula só até os 35 anos. Mas dá pra ajudar espalhando a ideia pros mais novos da família.', icon: '🦴' };
  if (!B.limit('vo_md', 1)) return null;
  s.md = G.year; s.mu = G.year;
  B.stat('karma', 3); B.stat('hap', 2);
  hist('🦴', 'Entrou no ' + cadMed(G));
  return { t: `Você entrou no ${cadMed(G)}: ficha preenchida, um tubinho de sangue e o aviso de que a chance de ser ${g('chamado', 'chamada')} é pequena. "Mas, se ligarem, atende", disse a enfermeira. Você salvou o número como "NÃO IGNORAR".`, icon: '🦴', c: 'good', keep: true };
};

// ======================================================================
// WRAPPERS DO NÚCLEO (encadeiam com quem já embrulhou antes)
// ======================================================================
const X = B.sys.acts, H = B.sys.health;
// "Doar para caridade": entra no histórico
if (X && typeof X.donate === 'function' && !X.donate._vo) {
  const d0 = X.donate;
  const w = async function (...a) {
    const G = B.G, f0 = (G && G.flags && G.flags.donated) || 0;
    const r = await d0.apply(this, a);
    try {
      const d = ((G.flags && G.flags.donated) || 0) - f0;
      if (d > 0) { const s = st(G); s.dn = (s.dn || 0) + 1; s.dv = (s.dv || 0) + d; const m = r && typeof r.t === 'string' ? r.t.match(/ para (.+?)\. /) : null; if (m) s.dc = m[1].slice(0, 40); }
    } catch (e) { console.error('vo donate', e); }
    return r;
  };
  w._vo = true; X.donate = w;
}
// "Fazer trabalho voluntário" (Mente & corpo): com causa, vira um dia a mais nela
if (X && typeof X.volunteer === 'function' && !X.volunteer._vo) {
  const v0 = X.volunteer;
  const w = function (...a) {
    const G = B.G;
    if (G && G.vo && G.vo.c && CAUSAS[G.vo.c] && livre(G) && G.me.age >= CAUSAS[G.vo.c].min) return dia(G, true);
    return v0.apply(this, a);
  };
  w._vo = true; X.volunteer = w;
}
// tatuagem: guarda o ano (12 meses sem doar sangue)
if (X && typeof X.tattoo === 'function' && !X.tattoo._vo) {
  const t0 = X.tattoo;
  const w = function (...a) {
    const G = B.G, n0 = (G && G.flags && G.flags.tattoos) || 0;
    const r = t0.apply(this, a);
    try { if (G && ((G.flags.tattoos || 0) > n0)) st(G).tt = G.year; } catch (e) { }
    return r;
  };
  w._vo = true; X.tattoo = w;
}
// "Doar sangue" da tela Saúde: mesmas regras e mesmo contador
if (H && typeof H.blood === 'function' && !H.blood._vo) {
  const w = function () { return VO.doarSangue(); };
  w._vo = true; H.blood = w;
}
// ya_doar_sangue (young.js): quem é doador de rotina não precisa do convite da campanha
{
  const e = B.EVENTS.find(x => x.id === 'ya_doar_sangue');
  if (e && !e._vo) { const c0 = e.cond; e.cond = G => !(G.vo && G.vo.sr) && !sangueNao(G, st(G)) && (!c0 || c0(G)); e._vo = true; }
}

// meta de Ano-Novo "Fazer trabalho voluntário" (goals.js): quem já tem uma causa não recebe a oferta (seria de graça),
// e no balanço vale também o ano inteiro de causa ou o "dia a mais"
{
  const d = B.sys.goals && B.sys.goals.DEF && B.sys.goals.DEF.volunt;
  if (d && !d._vo) {
    const ok0 = d.ok, p0 = d.prog;
    d.ok = G => !(G.vo && G.vo.c) && !ryOn(G) && (!ok0 || ok0(G));
    d.prog = (G, c, A, fim) => {
      const s = G.vo, y = c && c.y;
      const causa = !!(fim && s && y != null && ((s.c && (s.y0 || 0) <= y) || (Array.isArray(s.ex) && s.ex.some(e => e[1] <= y && e[2] > y))));
      return causa || (A && A.vo_dia) ? [1, 1] : p0(G, c, A, fim);
    };
    d.how = 'Ações → Voluntariado, ou Mente & corpo';
    d._vo = true;
  }
}

// ======================================================================
// ANO A ANO
// ======================================================================
const CORP = [
  c => `${cap(c.co)} fez o Dia do Voluntariado: metade da equipe pintou uma escola, a outra metade tirou foto pintando.`,
  c => `O RH ${c.de} lançou o programa de voluntariado corporativo, com camiseta, hashtag e um sábado plantando mudas. Você plantou quatro; o diretor, uma, com fotógrafo, para-sol e assessor.`,
  c => `Gincana solidária ${c.em}: cada setor tinha que arrecadar alimento. O seu ganhou com 400 quilos de feijão e uma acusação de ter comprado tudo no atacado.`,
  c => (c.col ? `${F(c.col)}, do seu setor, te arrastou pro mutirão de pintura da empresa num sábado. ${Ele(c.col)} pintou o muro; você pintou ${F(c.col)}, sem querer, de ombro a ombro.` : null),
  c => (c.cause ? `${cap(c.co)} descobriu que você é voluntári${o()} ${naO(c.cause)} e te chamou pra falar no Dia do Voluntariado. Você falou dez minutos; o slide tinha mais fotos de cachorro do que dados.` : null),
  c => `Dia do Voluntariado ${c.de}: trinta pessoas de colete para trocar uma lâmpada na creche do bairro. Trocaram duas, por garantia.`,
  c => `${cap(c.co)} levou a equipe para limpar uma praça. A praça estava limpa. Vocês lancharam, sujaram um pouco e limparam.`,
  c => `Bazar solidário ${c.em}: você ficou no caixa e vendeu, sem querer, o casaco da chefia, que estava só pendurado.`,
  c => `${cap(c.co)} montou uma horta comunitária num sábado. O relatório saiu com oito páginas, e a horta, com quatro alfaces.`
];
const ARTCO = { a: ['a', 'da', 'na'], o: ['o', 'do', 'no'] };
const LEVOU = [
  c => `Você levou ${F(c.p)} ${proO(c.o)} uma vez, "só pra conhecer". ${Ele(c.p)} voltou todas as semanas depois.`,
  c => `${F(c.p)} foi com você ${proO(c.o)} num sábado e saiu de crachá, camiseta e escala fixa. Você só queria companhia.`,
  c => `Você convenceu ${F(c.p)} a ir junto ${proO(c.o)}. ${Ele(c.p)} reclamou do horário na ida e, na volta, perguntou quando era a próxima.`
];
const ANIV = {
  5: o => `Cinco anos ${naO(o)}: você já tem caneca com nome, apelido e opinião formada sobre a escala de sábado.`,
  10: o => `Dez anos ${naO(o)}: uma placa, um bolo e a chave da porta dos fundos, honra maior que a placa.`,
  20: o => `Vinte anos ${naO(o)}. Tem gente na equipe que nem era nascida quando você começou.`,
  30: o => `Trinta anos ${naO(o)}. Você virou parte da mobília, no melhor sentido: no dia em que faltou, ligaram para saber se era feriado.`,
  40: o => `Quarenta anos ${naO(o)}. A turma preparou uma festa surpresa, e o seu susto saiu quase natural.`
};
const coOf = G => { try { const c = G.ep && G.ep.cur && G.ep.cur.co; return c && c.n ? c : null; } catch (e) { return null; } };

B.on('year', G => {
  if (!G || !G.me || G.dead) return;
  const a = G.me.age;
  if (a < 5) return;
  const s = st(G);
  const linhas = [];
  // preso: a causa fica em pausa (uma linha só)
  if (G.prison) {
    if (s.c && !s.pz) { s.pz = 1; const x = org(s.c, G); linhas.push(s.c === 'abrigo' && s.dog && s.dog.st === 1 ? `Sua causa ficou em pausa. ${cap(aO(x))} mandou, pela família, uma foto ${s.dog.g === 'f' ? 'da' : 'do'} ${s.dog.n} deitad${s.dog.g === 'f' ? 'a' : 'o'} na sua toalha velha.` : `Sua causa ficou em pausa: ${aO(x)} mandou recado pela família dizendo que a sua vaga continua lá.`); }
    linhas.forEach(t => B.log(t));
    return;
  }
  if (B.away()) return;
  if (s.pz && !G.prison) { s.pz = 0; if (s.c) linhas.push(`De volta, você passou ${naO(org(s.c, G))}. Te receberam com abraço, café e uma pilha de tarefas acumuladas.`); }
  // realeza: patronatos (texto próprio, sem horas)
  if (ryOn(G)) {
    if (s.ry.length && B.chance(0.45)) {
      const c = B.pick(s.ry), inst = RYN[c];
      const t = B.chance(0.6) ? vary('ry_' + c, RY_GAG[c].map(x => () => `Como ${g('patrono', 'patronesse')} ${daO(inst)}, você ${typeof x === 'function' ? x() : x}.`)) : vary('ry_ger', RY_GER, inst);
      if (t) linhas.push(t);
    }
    if (s.ry.length) { B.stat('karma', 1); if (G.royal && typeof G.royal.pop === 'number') G.royal.pop = B.clamp(G.royal.pop + Math.min(2, s.ry.length)); }
  }
  // causa
  if (s.c && !ryOn(G)) {
    const c = s.c, C = CAUSAS[c];
    if (!s.k) s.k = G.country;
    if (s.k !== G.country) {
      const dg = c === 'abrigo' && s.dog && s.dog.st === 1 ? s.dog : null;
      linhas.push(`${casaDe(G)}, mesma causa: você achou ${aO(org(c, G))} e se apresentou já sabendo o serviço.${dg ? ` ${dg.n} ficou no canil 7 de lá, promovid${dg.g === 'f' ? 'a' : 'o'} a mascote, e abana o rabo pra sua foto na recepção.` : ''}`);
      if (dg) dg.st = 4;
      passagem(G, s); abrePass(G, s, c);
    }
    if (c === 'hospital') pal1(G, s);
    if (C.max && a > C.max) { linhas.push(`Aos ${a}, você pendurou o abafador ${daO(org(c, G))}. Virou ${g('conselheiro', 'conselheira')} da turma nova: no fogo, agora, só de longe.`); fechaCausa(G, s); }
    else if (a < C.min) { fechaCausa(G, s); }
    else if (G.me.hea < 25) { if (!(G.year - (s.mk.sf || -99) < 5)) { s.mk.sf = G.year; linhas.push(`Este ano a saúde pediu folga, e ${aO(org(c, G))} mandou um cartão assinado por todo mundo.`); } }
    else {
      if (a >= 80 && s.f === 2 && !s.mk.f80) { s.f = 1; s.mk.f80 = G.year; linhas.push(`Aos ${a}, você passou a ir ${proO(org(c, G))} de vez em quando. "Toda semana" ficou para os mais novos, que você supervisiona.`); }
      const f = s.f === 2 ? 2 : 1;
      for (let k = 0; k < f; k++) B.bigUse();
      s.yc[c] = (s.yc[c] || 0) + 1;
      const mh = addHours(s, f === 2 ? B.rand(120, 170) : B.rand(18, 40), G, c);
      const R = f === 2 ? C.w : C.oc;
      s.pa[c] = (s.pa[c] || 0) + B.rand(R[0], R[1]);
      efeito(G, c, f);
      incVol();
      let feito = false;
      if (c === 'brigada' && B.chance(f === 2 ? 0.08 : 0.03)) {
        B.stat('hea', -B.rand(3, 6));
        linhas.push(vary('brig_dor', ['Fumaça demais num combate: você passou dois dias tossindo e ganhou um sermão do coordenador sobre máscara.', 'Você torceu o tornozelo pulando um tronco no aceiro. Três semanas de gelo e de piada no grupo.', 'Uma fagulha achou o único buraco da sua luva. A bolha durou uma semana; a história, a vida inteira.']));
        feito = true;
      }
      if (!feito && (s.nf || 0) < 2 && B.chance(f === 2 ? 0.06 : 0.025)) { linhas.push(novoAmigo(G, s, c)); feito = true; }
      if (!feito && (s.lv || 0) < 2 && B.chance(0.04)) {
        const fr = B.friends().filter(p => !p.vo && p.age >= 14 && Math.abs(p.age - a) < 25 && aqui(G, p) && !((G.am && G.am.lg) || {})[p.id]);
        if (fr.length) { const p = B.pick(fr); p.vo = c; B.bond(p, 6); s.lv = (s.lv || 0) + 1; linhas.push(vary('levou', LEVOU, { p, o: org(c, G) })); feito = true; }
      }
      // placa e chave da porta dos fundos são de quem fez os anos todos no mesmo lugar
      const yc = s.yc[c], an = [5, 10, 20, 30, 40].includes(yc) && !s.mk['a' + c + yc] && !s.ex.some(e => e[0] === c && e[5] && e[5] !== G.country);
      if (!feito && an) { s.mk['a' + c + yc] = G.year; linhas.push(ANIV[yc](org(c, G))); feito = true; }
      // a rotina vira pano de fundo: quanto mais tempo na causa, menos linha no diário
      const pl = (f === 2 ? 0.42 : 0.25) * (yc > 15 ? 0.45 : yc > 6 ? 0.7 : 1);
      if (!feito && B.chance(pl)) { const t = vary('l_' + c, LINHAS[c], ctxC(G, c)); if (t) linhas.push(t); }
      if (mh) marcoH(mh);
    }
  }
  // doador de rotina
  if (s.sr) {
    if (a >= 70) { s.sr = 0; if (s.sg && !s.mk.a70) { s.mk.a70 = G.year; const nt = G.npcs.some(p => p.alive && p.rel === 'neto' && p.age >= 16); linhas.push(`Aos 70, pela regra ${doHemo(G)}, você se aposentou da doação de sangue com ${num(s.sg)} bolsas no currículo. ${nt ? 'Agora você leva os netos e fiscaliza o lanche.' : 'Agora você vai só pra conversar com a recepcionista.'}`); } }
    else if (!sangueNao(G, s)) {
      const m = maxSg(G) - sgAno(G, s), n = Math.max(1, Math.min(m, a < 18 ? B.rand(1, 2) : B.rand(2, maxSg(G))));
      B.stat('karma', 1); B.stat('hap', 1);
      const n0 = s.sg, extra = registraSg(G, s, n);
      if (!n0) { linhas.push(a < 18 ? `Primeira doação de sangue, aos ${a}, com a autorização assinada ${porResp(G)}. Saiu de curativo de bolinha e carteirinha de ${g('doador', 'doadora')}, e o ${hemo(G)} já marcou a próxima.` : `Primeira doação de sangue como ${g('doador', 'doadora')} de rotina: curativo de bolinha, carteirinha nova e a próxima já marcada no calendário.`); hist('🩸', 'Primeira doação de sangue'); }
      if (extra.length) linhas.push(...extra);
      else if (n0 && B.chance(0.15)) { const t = vary('rot', ROTINA, { n, G }); if (t) linhas.push(t); }
    }
  }
  // cadastro de medula: sai da lista aos 61
  if (s.md && !s.mdd && a === 61 && !s.mk.md60) { s.mk.md60 = G.year; linhas.push(`Seu cadastro de medula venceu aos 60, como manda a regra. Foram ${B.anos(Math.max(1, G.year - s.md - 1))} de telefone ligado e nenhuma ligação, o que no cadastro de medula é o normal: a chance de ser chamad${o()} é pequena mesmo.`); }
  // no máximo duas linhas por ano vindas daqui (o resto é evento)
  linhas.slice(0, 2).forEach(t => B.log(t, ''));
  historias(G);
}, 52);
// histórias com nome: no máximo uma por ano, disparada daqui (o motor de eventos só deixa 3 automáticos por ano
// e, com centenas na fila, elas quase nunca teriam vez). Os popups (convite, cachorro, medula) seguem no motor.
const historias = G => {
  if (!livre(G)) return;
  const a = G.me.age;
  const cand = B.shuffle(STORY.filter(e => a >= (e.min ?? 0) && a <= (e.max ?? 130) && (e.once === false || G.evDone[e.id] == null)));
  for (const e of cand) {
    let ok = false; try { ok = !e.cond || e.cond(G); } catch (er) { ok = false; }
    if (ok && B.chance(e.vp) && B.fireEvent(e)) return;
  }
};

// conta o que vem de fora (acts.js, senior.js, old.js, young.js): voluntariado avulso e doações da campanha
B.on('afterYear', G => {
  if (!G || !G.me || G.dead) return;
  const s = st(G), fl = G.flags || {};
  const fv = fl.volunteer || 0;
  if (fv > s.b[0]) { const mh = addHours(s, (fv - s.b[0]) * 4, G); if (mh) marcoH(mh); }
  s.b[0] = fv;
  const fy = fl.ya_doacoes || 0;
  if (fy > s.b[1]) { const d = fy - s.b[1]; registraSg(G, s, d).forEach(t => B.log(t, 'good')); }
  s.b[1] = fy;
});

// ======================================================================
// REALEZA: PATRONATOS
// ======================================================================
const RY_GER = [
  i => `Jantar beneficente anual ${daO(i)}: você fez um discurso de três minutos, leiloou uma gravata do seu avô e comeu salpicão de pé, por protocolo.`,
  i => `${cap(aO(i))} ganhou uma ala nova com o seu nome na placa. O nome saiu com um erro de grafia, e a Casa Real decidiu que agora se escreve assim.`,
  i => `Você recebeu a diretoria ${daO(i)} no palácio para o chá anual. Ninguém tocou nos biscoitos até você tocar; ninguém parou depois.`,
  i => `A revista do reino fez uma reportagem sobre o seu patronato ${daO(i)}. A foto de capa foi a única em que você não estava piscando.`
];
const RY_GAG = {
  abrigo: ['cortou a fita do canil novo, e um filhote fez xixi no tapete vermelho na hora do hino', 'posou para a foto oficial com um gato que, claramente, não reconhece a monarquia'],
  sopao: ['serviu sopa de avental bordado com o brasão; o mordomo provou antes, por protocolo, e repetiu', 'descascou batata ao vivo para a TV do reino; a batata ficou do tamanho de uma uva'],
  reforco: ['assistiu a uma aula de reforço e errou a tabuada do 8 na frente da turma; virou piada nacional e recorde de matrículas', 'entregou os certificados da turma e acertou o nome de todos os 40 alunos, com um assessor soprando atrás da cortina'],
  ilpi: ['dançou valsa com o morador mais velho do lar, que reclamou que a sua mão estava fria', () => `ouviu de uma senhora de 99 anos que a sua bisavó dançava muito melhor, e que você está ${g('magro', 'magra')} demais`],
  mutirao: ['recolheu lixo na praça de luvas brancas; as luvas não sobreviveram', 'plantou uma árvore com uma pá de prata que entortou na primeira pedra'],
  brigada: ['visitou a base da brigada e posou para a foto oficial com o capacete ao contrário', 'dirigiu, por trinta segundos e com instrutor, o caminhão-pipa no desfile da brigada'],
  agasalho: ['doou três casacos do guarda-roupa real; um deles tinha uma carta de amor esquecida no bolso, de autoria ainda desconhecida', 'passou a tarde separando agasalhos e voltou ao palácio com um cachecol de tricô que ninguém quis'],
  hospital: ['visitou a ala infantil de nariz vermelho, e uma criança disse que você era "a palhaçada mais chique que já viu"', () => `leu histórias para as crianças internadas e foi ${g('corrigido', 'corrigida')} três vezes sobre o final`]
};
VO.patronato = async c => {
  const G = B.G, s = st(G);
  if (!ryOn(G)) return null;
  if (s.ry.includes(c)) {
    if (B.used('vo_ry')) return { t: 'A Casa Real só mexe nos patronatos uma vez por ano. Protocolo.', icon: '👑' };
    const ok = await UI().confirm('Deixar o patronato?', `Sair ${daO(RYN[c])}? A imprensa vai perguntar por quê.`, 'Deixar', 'Ficar');
    if (!ok) return null;
    if (!B.limit('vo_ry', 1)) return { t: 'A Casa Real só mexe nos patronatos uma vez por ano. Protocolo.', icon: '👑' };
    s.ry = s.ry.filter(x => x !== c);
    return { t: `Você deixou o patronato ${daO(RYN[c])}. A diretoria mandou flores e uma carta de quatro páginas, com cópia para a imprensa.`, icon: '👑', keep: true };
  }
  if (G.me.age < 16) return { t: 'A Casa Real só entrega patronatos a partir dos 16 anos.', icon: '👑' };
  if (s.ry.length >= 2) return { t: 'Dois patronatos é o máximo que a agenda real comporta. Deixe um antes de assumir outro.', icon: '👑' };
  if (!B.limit('vo_ry', 1)) return { t: 'A Casa Real só mexe nos patronatos uma vez por ano. Protocolo.', icon: '👑' };
  s.ry.push(c);
  B.stat('karma', 2); B.stat('hap', 2);
  if (G.royal && typeof G.royal.pop === 'number') G.royal.pop = B.clamp(G.royal.pop + 2);
  hist('👑', `Patronato: ${RYN[c][1]}`);
  return { t: `Você assumiu o patronato ${daO(RYN[c])}. Primeiro compromisso: cortar uma fita, plantar uma muda e decorar o nome de todo mundo da diretoria.`, icon: '👑', c: 'good', keep: true };
};
VO.visitaReal = () => {
  const G = B.G, s = st(G);
  if (!ryOn(G) || !s.ry.length) return null;
  if (!B.limit('vo_ryv', 1)) return { t: 'Uma visita surpresa por ano. Duas viram visita esperada.', icon: '👑' };
  const c = B.pick(s.ry);
  B.stat('hap', 3); B.stat('karma', 1);
  if (G.royal && typeof G.royal.pop === 'number') G.royal.pop = B.clamp(G.royal.pop + 2);
  return { t: vary('ryv', [
    `Visita surpresa ${aoO(RYN[c])}: sem fanfarra, sem tapete, só você e um segurança disfarçado de jardineiro. Você ajudou de verdade por uma tarde e ninguém postou nada. Bom, quase ninguém.`,
    `Você apareceu sem avisar ${naO(RYN[c])} e foi ${g('posto', 'posta')} pra trabalhar na hora, como qualquer voluntário. A diretora só te reconheceu no fim e quase desmaiou.`,
    `Visita sem protocolo ${aoO(RYN[c])}: você chegou de boné, trabalhou a manhã inteira e saiu pela porta dos fundos. O jornal do reino descobriu dois dias depois e chamou de "a visita mais elegante do ano".`,
    `Você passou a tarde ${naO(RYN[c])} lavando panela de luva amarela. A diretora jurou segredo; a foto vazou no grupo das tias do reino antes do jantar.`,
    `Visita sem anúncio ${aoO(RYN[c])}: a equipe achou que você era ${g('um voluntário novo', 'uma voluntária nova')} e te deu a tarefa mais chata do dia. Você fez sem reclamar e ganhou um "volta semana que vem".`,
    `Você chegou ${aoO(RYN[c])} de ônibus, sem avisar ninguém. O motorista te reconheceu e não quis cobrar a passagem; você pagou mesmo assim, e ele guardou a moeda de lembrança.`
  ]), icon: '👑', c: 'good', keep: true };
};

// ======================================================================
// EVENTOS (prefixo vo_) — histórias quase sempre no diário; popups só a cada 5 anos
// ======================================================================
const naCausa = (G, c) => !!(G.vo && G.vo.c === c && !ryOn(G));
const DOG_BR_M = ['Paçoca', 'Torresmo', 'Amendoim', 'Brigadeiro', 'Pirulito', 'Feijão'], DOG_BR_F = ['Farofa', 'Cocada', 'Rapadura', 'Bolacha', 'Pipoca', 'Jabuticaba'];
const DOG_X_M = ['Max', 'Toby', 'Rocky', 'Bruno'], DOG_X_F = ['Luna', 'Lola', 'Kira', 'Mel'];
const um = x => (x.g === 'f' ? 'uma' : 'um'), oD = x => (x.g === 'f' ? 'a' : 'o'), eleD = x => (x.g === 'f' ? 'ela' : 'ele'), EleD = x => (x.g === 'f' ? 'Ela' : 'Ele');

// convite (popup): para quem ainda não tem causa
B.ev({
  id: 'vo_convite', min: 15, max: 45, p: 0.03,
  cond: G => livre(G) && !ryOn(G) && !(G.vo && (G.vo.c || G.vo.mk.c1)) && popOk(G),
  setup: G => {
    const ok = ORDEM.filter(c => !podeCausa(G, c));
    if (ok.length < 2) return null;
    const cs = B.shuffle(ok.slice()).slice(0, 2);
    const fr = B.friends().filter(p => Math.abs(p.age - G.me.age) < 15 && p.age >= 14 && aqui(G, p));
    st(G).pp = G.year;
    return { cs, p: fr.length ? B.pick(fr) : null };
  },
  icon: '🤲', title: () => 'Bora ser voluntári' + o() + '?',
  text: (G, c) => {
    const o1 = org(c.cs[0], G), o2 = org(c.cs[1], G);
    return c.p ? `${F(c.p)} te chamou pra ir junto ${naO(o1)}: "É só um sábado por mês. Ou toda semana, se você se apaixonar." No mesmo dia, você viu um cartaz ${daO(o2)} pedindo gente no mercadinho. O universo está insistindo.`
      : `Na padaria, dois cartazes lado a lado: ${aO(o1)} e ${aO(o2)} precisam de voluntários. Um deles tem desenho de coraçãozinho; o outro, telefone escrito à mão.`;
  },
  choices: [
    { t: (G, c) => `Topar: ${low(nameC(c.cs[0], G))}`, fx: (G, c) => convAceita(G, c, 0) },
    { t: (G, c) => `Topar: ${low(nameC(c.cs[1], G))}`, fx: (G, c) => convAceita(G, c, 1) },
    { t: 'Agora não, mas valeu', fx: (G, c) => { if (c.p) B.bond(c.p, -1); return 'Você agradeceu e deixou pra depois. O cartaz continua na padaria, olhando pra você toda manhã.'; } }
  ]
});
const convAceita = (G, c, i) => {
  const s = st(G), k = c.cs[i];
  if (s.c) fechaCausa(G, s);
  B.bigUse();
  s.c = k; s.f = 1; abrePass(G, s, k); contaMeta();
  if (k === 'hospital' && !s.pal) s.pal = B.pick(G.me.g === 'f' ? PAL_F : PAL_M);
  s.mk.c1 = G.year;
  addHours(s, B.rand(8, 16), G, k);
  efeito(G, k, 1);
  if (c.p && i === 0) { B.bond(c.p, 5); c.p.vo = k; }
  hist(CAUSAS[k].i, `Começou ${naO(org(k, G))}`);
  return { t: BOAS[k](ctxC(G, k)), c: 'good', keep: true };
};

// o cachorro do canil 7
B.ev({
  id: 'vo_cao', min: 14, max: 99, p: 0.3,
  cond: G => livre(G) && naCausa(G, 'abrigo') && anosNa(G.vo, 'abrigo') >= 1 && !G.vo.dog,
  setup: G => {
    const gg = B.chance(0.5) ? 'm' : 'f', bra = br(G);
    const n = B.pick(bra ? (gg === 'f' ? DOG_BR_F : DOG_BR_M) : (gg === 'f' ? DOG_X_F : DOG_X_M));
    if (G.npcs.some(p => p.alive && p.rel === 'pet' && p.first === n)) return null;
    const d = { n, g: gg, a: B.rand(3, 7), y: G.year, st: 1, br: bra ? 1 : 0, k: G.country };
    st(G).dog = d;
    return { d };
  },
  icon: '🐕', title: 'O canil 7',
  fx: (G, c) => {
    const d = c.d, x = org('abrigo', G);
    hist('🐕', `${d.n}, ${um(d)} ${d.br ? 'vira-lata caramelo' : 'vira-lata desengonçad' + oD(d)} do canil 7`);
    return `No canil 7 ${daO(x)} mora ${um(d)} ${d.br ? 'vira-lata caramelo' : 'vira-lata desengonçad' + oD(d)} chamad${oD(d)} ${d.n}, de ${d.a} anos, que volta de toda feira de adoção: late pra todo adotante e deita no seu pé quando você chega. ${d.n} já escolheu a pessoa ${d.g === 'f' ? 'dela' : 'dele'}.`;
  }
});
B.ev({
  id: 'vo_cao_casa', min: 14, max: 99, p: 0.35,
  cond: G => livre(G) && naCausa(G, 'abrigo') && !!G.vo.dog && G.vo.dog.st === 1 && noPais(G, G.vo.dog) && G.year - G.vo.dog.y >= 1 && popOk(G),
  setup: G => { const d = G.vo && G.vo.dog; if (!d || d.st !== 1) return null; st(G).pp = G.year; return { d }; },
  icon: '🐕', title: (G, c) => `${c.d.n} de novo`,
  text: (G, c) => `Mais uma feira de adoção ${daO(org('abrigo', G))}, e ${c.d.n} voltou pro canil sem família. Na saída, ${eleD(c.d)} sentou na sua frente e não quis sair do lugar. A coordenadora olhou pra você com cara de "e aí?".`,
  choices: [
    { t: (G, c) => `Levar ${c.d.n} pra casa`, fx: (G, c) => {
      const d = (G.vo && G.vo.dog) || c.d, age = d.a + Math.max(0, G.year - d.y);
      const p = B.addPet({ species: 'Cachorro', name: d.n, g: d.g, age });
      d.st = 2; d.ad = 1; d.pid = p.id;
      B.stat('karma', 4); B.stat('hap', 10); B.incFlag('pets');
      B.memory(`Adotou ${d.n}, ${d.g === 'f' ? 'a cachorra' : 'o cachorro'} do canil 7`, '🐕', p.id);
      hist('🐕', `${d.n} foi pra casa com você`);
      const pp = pais(G);
      const conv = G.me.age < 18 ? (pp.length ? `Você convenceu ${seuP(B.pick(pp))} com uma apresentação de slides sobre "por que ${d.n} merece uma chance", com tabela de gastos e foto ${d.g === 'f' ? 'dela' : 'dele'} de laço. ` : 'Você convenceu os adultos da casa com uma apresentação de slides e foto de laço. ') : 'Você assinou o termo de adoção responsável e comprou uma coleira nova. ';
      return { t: `${conv}${d.n} entrou em casa, cheirou tudo e dormiu em cima do seu tênis como quem sempre morou ali.`, c: 'good', keep: true };
    } },
    { t: 'Caprichar no anúncio de adoção', fx: (G, c) => {
      const d = (G.vo && G.vo.dog) || c.d;
      if (B.chance(0.7)) { d.st = 3; B.stat('karma', 3); B.stat('hap', 4); hist('🐕', `${d.n} ganhou uma família pelo seu anúncio`); return { t: `Você fez fotos de ${d.n} no sol da tarde e escreveu "tranquil${oD(d)}, só late pra moto". Em uma semana, uma família com três crianças levou ${d.n}. Agora você ganha foto todo Natal.`, c: 'good', keep: true }; }
      d.st = 4; B.stat('hap', 2); return `Você caprichou no anúncio, mas ninguém apareceu. ${d.n} virou mascote oficial ${daO(org('abrigo', G))}, com crachá e cama perto da recepção.`;
    } },
    { t: 'Não dá agora', fx: (G, c) => { const d = (G.vo && G.vo.dog) || c.d; d.st = 4; return `Você explicou pra ${c.d.n} que agora não dá. ${EleD(c.d)} não entendeu, mas aceitou o petisco. Virou ${c.d.g === 'f' ? 'a mascote' : 'o mascote'} da recepção.`; } }
  ]
});

// a senhora do lar de idosos
const VV_BR = ['Iolanda', 'Conceição', 'Dirce', 'Lindalva', 'Erotildes', 'Alzira'];
const VV_PROF = ['costureira', 'telefonista', 'professora de piano', 'cobradora de ônibus', 'dona de pensão', 'radialista'];
const vvN = v => (v.br ? 'Dona ' + v.n : v.n);
B.ev({
  id: 'vo_ilpi', min: 14, max: 99, p: 0.3,
  cond: G => livre(G) && naCausa(G, 'ilpi') && !G.vo.vv,
  setup: G => { const v = { n: br(G) ? (l => B.pick(l.length ? l : VV_BR))(VV_BR.filter(n => !G.npcs.some(p => p.alive && p.first === n))) : B.freshName('f', G.country), a: B.rand(88, 93), y: G.year, st: 1, k: 0, pr: B.pick(VV_PROF), br: br(G) ? 1 : 0, k: G.country }; st(G).vv = v; return { v }; },
  icon: '🫖', title: 'Uma contadora de causos',
  fx: (G, c) => { const v = c.v; hist('🫖', `Conheceu ${vvN(v)}, ${v.a} anos, contadora de causos`); return `${cap(naO(org('ilpi', G)))}, você conheceu ${vvN(v)}, ${v.a} anos, ex-${v.pr}, que conta uma história nova a cada visita e jura que todas são verdade. Conferir seria falta de educação.`; }
});
const CAUSOS = [
  n => `${n} contou que, aos 20 anos, ganhou um concurso de dança de salão com um par que pisou no pé dela a noite inteira. "Ganhei por pena dos jurados", diz ela.`,
  n => `${n} jura que conheceu um cantor famoso de rádio quando era moça e que ele cantou só pra ela. Ela não lembra o nome do cantor; lembra da gravata.`,
  n => `Nova história de ${n}: aos 17, ela fugiu de casa pra ver o mar pela primeira vez e voltou no mesmo dia, porque tinha esquecido o guarda-chuva.`,
  n => `${n} contou como aprendeu a dirigir: sozinha, num caminhão de mudança, num domingo. O caminhão era do vizinho, e o vizinho não sabia.`,
  n => `${n} revelou a receita do bolo dela, menos um ingrediente. "Esse eu levo comigo", avisou, rindo da sua cara.`,
  n => `${n} te ensinou a jogar buraco e a roubar no buraco, nessa ordem. Vocês agora são dupla no torneio do lar.`,
  n => `${n} contou que teve três pretendentes e escolheu o que sabia consertar rádio. "Os outros eram bonitos, mas rádio quebra."`
];
B.evCap(B.ev({
  id: 'vo_ilpi_causo', min: 14, max: 99, p: 0.4,
  cond: G => livre(G) && naCausa(G, 'ilpi') && !!G.vo.vv && G.vo.vv.st === 1 && noPais(G, G.vo.vv) && G.year > G.vo.vv.y,
  setup: G => { const v = G.vo && G.vo.vv; if (!v) return null; v.k = (v.k || 0) + 1; return { v }; },
  icon: '🫖', title: 'Causo do lar',
  fx: (G, c) => vary('causo', CAUSOS, vvN(c.v))
}), { cd: 1, max: 4 });
B.ev({
  id: 'vo_ilpi_adeus', min: 14, max: 110, p: 0.3,
  cond: G => livre(G) && !!(G.vo && G.vo.vv && G.vo.vv.st === 1) && (G.year - G.vo.vv.y >= 3 || G.vo.vv.a + G.year - G.vo.vv.y >= 97),
  setup: G => { const v = G.vo && G.vo.vv; if (!v || v.st !== 1) return null; v.st = 2; return { v, i: B.rand(0, 2), fora: !naCausa(G, 'ilpi') || !noPais(G, v), cor: !noPais(G, v) }; },
  icon: '🫖', title: 'Até logo',
  fx: (G, c) => {
    const v = c.v, idade = v.a + (G.year - v.y), n = vvN(v);
    const L = [['um pano de prato bordado com o seu nome escrito errado', 'o pano de prato bordado'], ['a receita do bolo, agora com o ingrediente secreto, num papel dobrado em quatro', 'a receita secreta do bolo'], ['o baralho do buraco, com um ás faltando, "pra você ter sempre uma desculpa"', 'o baralho do buraco']][c.i];
    B.stat('hap', -3);
    B.memory(`Guardou ${L[1]} de ${n}`, '🫖');
    hist('🫖', `${n} partiu aos ${idade} e deixou ${L[1]} pra você`);
    return `${c.fora ? 'A notícia chegou pelo grupo dos voluntários do lar: ' : ''}${n} partiu aos ${idade}, dormindo, depois de ganhar o bingo da tarde. Deixou pra você ${L[0]}.${c.cor ? ' Chegou pelo correio, num envelope que cheirava a biscoito.' : ''}`;
  }
});

// o aluno do reforço
const CURSOS = ['Engenharia', 'Matemática', 'Enfermagem', 'Ciência da Computação', 'Contabilidade', 'Física'];
B.ev({
  id: 'vo_aluno', min: 15, max: 99, p: 0.3,
  cond: G => livre(G) && naCausa(G, 'reforco') && !G.vo.al,
  setup: G => { const gg = B.chance(0.5) ? 'm' : 'f'; const al = { n: B.freshName(gg, G.country), g: gg, a: B.rand(10, 13), y: G.year, st: 1, br: br(G) ? 1 : 0, k: G.country }; st(G).al = al; return { al }; },
  icon: '✏️', title: 'A aposta',
  fx: (G, c) => { const al = c.al; hist('✏️', `${al.n}, ${al.g === 'f' ? 'a aluna' : 'o aluno'} que "não nasceu pra matemática"`); return `${cap(naO(org('reforco', G)))}, chegou ${al.g === 'f' ? 'uma aluna' : 'um aluno'} de ${al.a} anos, ${al.n}, que jurava que "não nasceu pra matemática". Você jurou o contrário. Começou a aposta.`; }
});
B.ev({
  id: 'vo_aluno_prog', min: 15, max: 99, p: 0.4,
  cond: G => livre(G) && naCausa(G, 'reforco') && !!G.vo.al && G.vo.al.st === 1 && noPais(G, G.vo.al) && G.year - G.vo.al.y >= 1,
  setup: G => { const al = G.vo && G.vo.al; if (!al || al.st !== 1) return null; al.st = 2; return { al }; },
  icon: '✏️', title: 'Fração',
  fx: (G, c) => { B.stat('hap', 3); return { t: `${c.al.n} tirou 8,5 na prova de frações e comemorou como gol de final, com dancinha em cima da carteira. A professora da escola mandou bilhete perguntando o que tinha acontecido.`, c: 'good', keep: true }; }
});
B.ev({
  id: 'vo_aluno_volta', min: 18, max: 99, p: 0.3,
  cond: G => livre(G) && !!(G.vo && G.vo.al && G.vo.al.st === 2) && G.year - G.vo.al.y >= 5 && G.vo.al.a + G.year - G.vo.al.y >= 18,
  setup: G => { const al = G.vo && G.vo.al; if (!al || al.st !== 2) return null; al.st = 3; return { al, cu: B.pick(CURSOS), longe: !noPais(G, al) }; },
  icon: '🎓', title: 'A aposta, anos depois',
  fx: (G, c) => {
    const al = c.al, id = al.a + (G.year - al.y), f = al.g === 'f';
    const passou = al.br ? `passou no vestibular de ${c.cu}` : `entrou na universidade pra estudar ${c.cu}`;
    B.stat('hap', 8); B.stat('karma', 2);
    B.memory(`${al.n}, ${f ? 'a aluna' : 'o aluno'} do reforço, ${passou}`, '🎓');
    hist('🎓', `${al.n} ${passou}`);
    // quem mudou de país recebe a notícia por mensagem
    if (c.longe) return { t: `Chegou uma chamada de vídeo de um número que você não conhecia: era ${al.n}, ${f ? 'a aluna' : 'o aluno'} do reforço que "não nasceu pra matemática", hoje com ${id} anos. ${cap(passou)}. "Achei você pela coordenadora. Vim avisar que a aposta é sua." A caixa de bombom, disse, fica pra quando você aparecer por lá.`, c: 'good', keep: true };
    return { t: `Bateu na sua porta ${f ? 'uma moça' : 'um rapaz'} de ${id} anos com uma caixa de bombom: era ${al.n}, ${f ? 'a aluna' : 'o aluno'} que "não nasceu pra matemática". ${cap(passou)}. "Vim avisar que a aposta é sua", disse, e pediu pra você não fazer discurso. Você fez um curto.`, c: 'good', keep: true };
  }
});

// quem vive na rua e reencontra a família (sopão)
const MR_M = ['Orlando', 'Adauto', 'Juvêncio', 'Lindomar'], MR_F = ['Lurdes', 'Cleonice', 'Dalvina'];
const MR_PROF = { m: ['ex-padeiro', 'ex-feirante', 'ex-pedreiro'], f: ['ex-cozinheira', 'ex-feirante', 'ex-costureira'] };
const mrN = m => (m.br ? (m.g === 'f' ? 'Dona ' : 'Seu ') + m.n : m.n);
B.ev({
  id: 'vo_rua', min: 16, max: 99, p: 0.3,
  cond: G => livre(G) && naCausa(G, 'sopao') && !G.vo.mr,
  setup: G => { const gg = B.chance(0.65) ? 'm' : 'f'; const m = { n: br(G) ? B.pick(gg === 'f' ? MR_F : MR_M) : B.firstName(gg, G.country), g: gg, pr: B.pick(MR_PROF[gg]), y: G.year, st: 1, br: br(G) ? 1 : 0, k: G.country }; st(G).mr = m; return { m }; },
  icon: '🍞', title: 'O crítico de pão',
  fx: (G, c) => { const m = c.m, n = mrN(m); hist('🍞', `${n}, ${m.pr} e crític${m.g === 'f' ? 'a' : 'o'} de pão do sopão`); return `Na fila ${daO(org('sopao', G))} tem ${m.g === 'f' ? 'a' : 'o'} ${n}, ${m.pr}, que dá nota de 0 a 10 pro pão de todo dia. O recorde é 6, "por educação".`; }
});
B.ev({
  id: 'vo_rua_doc', min: 16, max: 99, p: 0.35,
  cond: G => livre(G) && naCausa(G, 'sopao') && !!G.vo.mr && G.vo.mr.st === 1 && noPais(G, G.vo.mr) && G.year - G.vo.mr.y >= 1,
  setup: G => { const m = G.vo && G.vo.mr; if (!m || m.st !== 1) return null; m.st = 2; m.y2 = G.year; return { m }; },
  icon: '🍞', title: 'Segunda via',
  fx: (G, c) => {
    const m = c.m, n = mrN(m), f = m.g === 'f';
    B.stat('karma', 2);
    return `Você e a assistente social ${daO(org('sopao', G))} passaram a semana em fila pra tirar a segunda via dos documentos ${f ? 'da' : 'do'} ${n}. Na foto nova, ${f ? 'ela' : 'ele'} achou que estava mais ${f ? 'bonita' : 'bonito'} que na antiga. Estava. Com o documento, veio uma vaga num abrigo e um bico de ajudante ${m.pr === 'ex-padeiro' ? 'de padaria' : 'de cozinha'}.`;
  }
});
B.ev({
  id: 'vo_rua_familia', min: 16, max: 110, p: 0.35,
  cond: G => livre(G) && !!(G.vo && G.vo.mr && G.vo.mr.st === 2) && G.year - (G.vo.mr.y2 || G.vo.mr.y) >= 1,
  setup: G => { const m = G.vo && G.vo.mr; if (!m || m.st !== 2) return null; m.st = 3; return { m, fora: !naCausa(G, 'sopao') || !noPais(G, m) }; },
  icon: '🍞', title: 'Nota 7',
  fx: (G, c) => {
    const m = c.m, n = mrN(m), f = m.g === 'f';
    B.stat('hap', 5);
    B.memory(`${n}, do sopão, reencontrou a família`, '🍞');
    hist('🍞', `${n} reencontrou a família`);
    return { t: `${c.fora ? 'A turma do sopão te mandou a notícia: ' : ''}${cap(f ? 'a' : 'o')} ${n} reencontrou a irmã, que ${f ? 'a' : 'o'} procurava havia anos, graças a uma postagem compartilhada mil vezes. Foi morar com ela no interior e mandou foto: ${f ? 'as duas' : 'os dois'} de boné igual, numa festa de aniversário. Recado: "o pão daqui é nota 7".`, c: 'good', keep: true };
  }
});

// mutirão: a praia ou a praça que mudou
B.ev({
  id: 'vo_praca', min: 14, max: 99, p: 0.25,
  cond: G => livre(G) && naCausa(G, 'mutirao') && anosNa(G.vo, 'mutirao') >= 3 && !G.vo.ex.some(e => e[0] === 'mutirao' && e[5] && e[5] !== G.country && G.year - G.vo.y0 < 3),
  icon: '🌳', title: 'Adotada',
  fx: G => {
    const x = org('mutirao', G);
    B.stat('hap', 5); B.stat('karma', 2);
    if (lit(G)) { B.memory('Tartarugas voltaram a desovar na praia do mutirão', '🐢'); hist('🐢', 'Tartarugas voltaram à praia do mutirão'); return { t: `O trecho de praia que ${aO(x)} limpa todo mês voltou a ter ninho de tartaruga marinha. Vocês cercaram com fitinha e plaquinha, e a criançada do bairro virou plantão de vigia.`, c: 'good', keep: true }; }
    const lugar = br(G) ? ['A praça', 'praça de verdade', 'A praça do mutirão'] : ['O cantinho abandonado do parque', 'um lugar de verdade', 'O cantinho do parque do mutirão'];
    B.memory(`${lugar[2]} ganhou vida nova`, '🌳'); hist('🌳', `${lugar[2]} ganhou vida nova`);
    return { t: `${lugar[0]} que ${aO(x)} limpava toda semana virou ${lugar[1]}: banco pintado, horta de tempero e uma placa escrita à mão: "adotada pelo mutirão". Agora tem até briga pela sombra.`, c: 'good', keep: true };
  }
});

// brigada: o grande incêndio
B.ev({
  id: 'vo_fogo', min: 18, max: 60, p: 0.2,
  cond: G => livre(G) && naCausa(G, 'brigada') && anosNa(G.vo, 'brigada') >= 2 && G.me.hea >= 40,
  icon: '🔥', title: 'Três dias de aceiro',
  fx: G => {
    const ap = B.pick([g('Abafador', 'Abafadora'), 'Bomba Costal', 'Sobrancelha']);
    B.stat('hea', -3); B.stat('hap', 6); B.stat('karma', 3);
    B.memory(`Três dias segurando o maior incêndio da brigada`, '🔥');
    hist('🔥', `O grande incêndio; apelido: "${ap}"`);
    return { t: `A seca trouxe o maior incêndio que ${aO(org('brigada', G))} já enfrentou: três dias de aceiro, abafador e marmita fria. Vocês seguraram o fogo na beira do córrego, a dois metros do viveiro de mudas. Você voltou pra casa com a sobrancelha chamuscada e um apelido: "${ap}".`, c: 'good', keep: true };
  }
});

// agasalho: o casaco que voltou
B.ev({
  id: 'vo_casaco', min: 16, max: 45, p: 0.1,
  cond: G => livre(G) && !G.royal && !!G.vo && (G.vo.kk || nasceu(G)) === G.country && ((naCausa(G, 'agasalho') && anosNa(G.vo, 'agasalho') >= 2) || (!!G.vo.kc && G.me.age >= 18)),
  icon: '🧥', title: 'O casaco',
  fx: G => {
    const k = G.vo.kc === 'm' ? ['um moletom de dinossauro igualzinho ao que', 'o moletom', 'um moletom'] : G.vo.kc === 'r' ? ['uma blusa igualzinha à que', 'a blusa', 'uma blusa'] : ['um casaco igualzinho ao que', 'o casaco', 'um casaco'];
    hist('🧥', `Reencontrou ${k[1]} que doou`); B.stat('hap', 4);
    return `Na calçada, uma criança vestia ${k[0]} você doou anos atrás. De longe, deu pra ler a etiqueta: ainda tinha o seu nome escrito com caneta de tecido, do tempo da escola. A criança achou estranho você sorrir tanto pra ${k[2]}.`;
  }
});

// palhaço de hospital: a criança que cresceu
B.ev({
  id: 'vo_palhaco', min: 25, max: 99, p: 0.2,
  cond: G => livre(G) && !!G.vo && anosNa(G.vo, 'hospital') >= 4 && !!G.vo.pal && (!!(G.vo.p1 && G.vo.p1[G.country]) || st(G).ex.some(e => e[0] === 'hospital' && (e[5] || nasceu(G)) === G.country)) && G.year - pal1(G, G.vo) >= 12,
  setup: G => ({ gg: B.chance(0.5) ? 'm' : 'f' }),
  icon: '🤡', title: 'Você é...?',
  fx: (G, c) => {
    const f = c.gg === 'f', pal = G.vo.pal;
    B.stat('hap', 8);
    B.memory(`Reencontrou uma criança da pediatria, hoje ${f ? 'enfermeira' : 'enfermeiro'} na mesma ala`, '🤡');
    hist('🤡', `Uma criança da pediatria, hoje ${f ? 'enfermeira' : 'enfermeiro'}`);
    return { t: `No mercado, ${f ? 'uma mulher' : 'um homem'} de jaleco te parou: "Você é ${pal}?". Era uma das crianças da pediatria de anos atrás, hoje ${f ? 'enfermeira' : 'enfermeiro'} na mesma ala. Disse que nunca esqueceu o truque da moeda que sumia. Você confessou: a moeda sumia porque caía.`, c: 'good', keep: true };
  }
});

// medula: a ligação (popup raríssimo)
B.ev({
  id: 'vo_medula', min: 18, max: 60, p: 0.004,
  cond: G => livre(G) && !!(G.vo && G.vo.md) && !G.vo.mdd && G.me.hea >= 40 && popOk(G),
  setup: G => { const s = G.vo; if (!s || !s.md) return null; s.pp = G.year; return { anos: Math.max(1, G.year - s.md), vel: (s.mu || s.md) <= G.year - 8 }; },
  icon: '🦴', title: 'Uma ligação do cadastro de medula',
  text: (G, c) => `${c.vel ? `O telefone do cadastro era o de ${B.anos(c.anos)} atrás; acharam você pelo e-mail, que por sorte ainda é o mesmo. ` : 'Número desconhecido, três chamadas perdidas e uma mensagem: "Aqui é do cadastro de doadores de medula. Pode retornar?". '}Depois de novos exames, a confirmação: você é compatível com uma pessoa que precisa de transplante. Ninguém te diz quem é.`,
  choices: [
    { t: 'Doar', sub: 'exames, preparo e um dia de hospital', fx: G => {
      const s = st(G);
      s.mdd = G.year;
      B.stat('hea', -3); B.stat('hap', 12); B.stat('karma', 12);
      B.memory('Doou medula óssea para alguém que nunca conheceu', '🦴');
      hist('🦴', 'Doou medula óssea');
      return { t: B.chance(0.5)
        ? 'Duas semanas depois, centro cirúrgico: anestesia, algumas punções no osso da bacia e um dia de internação. Você saiu andando devagar, com um curativo e a sensação esquisita de ter um pedaço seu viajando pra longe. Em poucas semanas, a sua medula se refez sozinha.'
        : 'Foram uns dias de injeção pra medula soltar células no sangue, com dor no corpo de gripe forte, e depois algumas horas ligad' + o() + ' a uma máquina que tira o sangue de um braço e devolve no outro. Você viu dois filmes e comeu três gelatinas.', c: 'good big' };
    } },
    { t: 'Não posso agora', fx: G => { B.stat('karma', -2); return 'Você explicou que não dava. A equipe agradeceu a sinceridade, disse que desistir cedo é muito melhor do que desistir depois, e foi atrás do próximo nome da lista.'; } }
  ]
});
B.ev({
  id: 'vo_medula_carta', min: 19, max: 110, p: 0.5,
  cond: G => livre(G) && !!(G.vo && G.vo.mdd) && !G.vo.mdc && G.year - G.vo.mdd >= 2,
  setup: G => { const s = G.vo; if (!s || !s.mdd || s.mdc) return null; s.mdc = G.year; return {}; },
  icon: '✉️', title: 'Uma carta sem nome',
  fx: G => { B.stat('hap', 8); B.memory('Recebeu a carta de quem ganhou a sua medula', '✉️'); hist('✉️', 'Carta de quem recebeu a sua medula'); return { t: 'Chegou, pela equipe do cadastro, uma carta sem nome nem cidade: "Não sei quem você é, mas agora o meu tipo sanguíneo é o seu. Tô bem, voltei a trabalhar e a reclamar do trânsito. Valeu demais." Você leu três vezes e guardou na gaveta das coisas importantes.', c: 'good', keep: true }; }
});

// criança: voluntariado com os pais (campanha do agasalho, mutirão, brinquedos)
const FAM = [
  c => `${SeuP(c.p)} te levou ${c.ry ? 'na Campanha Real do Agasalho' : 'pra campanha do agasalho do bairro'}: você ficou ${g('encarregado', 'encarregada')} das meias. Achou 37 sem par e uma com um bilhete de amor dentro.`,
  c => `Na campanha do agasalho, ${seuP(c.p)} te deixou escolher qual casaco seu ia pra doação. Você escolheu o que pinicava. ${Ele(c.p)} reparou, e deixou.`,
  c => (!c.ry ? `Mutirão de limpeza ${c.lit ? 'na praia' : c.br ? 'na praça' : 'no parque'} com ${seuP(c.p)}: você ganhou luva, saquinho e a missão de achar bituca. Achou ${B.rand(90, 260)} e quer medalha.` : null),
  c => `Você e ${seuP(c.p)} separaram brinquedos pra doar no Natal. A negociação pelo carrinho sem roda durou até escurecer; o carrinho foi.`,
  c => (c.ry ? `${SeuP(c.p)} te levou pra entregar casacos na Campanha Real do Agasalho, de luvas de cetim. Você entregou um casaco, um cachecol e, sem querer, uma das luvas.` : null),
  c => (!c.ry ? `${SeuP(c.p)} te levou pra ajudar num mutirão de pintura da escola. Você pintou mais o próprio cabelo do que a parede, mas a parede ficou linda.` : null),
  c => (!c.ry ? `${SeuP(c.p)} te levou para servir sopa num sábado à noite. Você ficou com o pão, um por pessoa, e deu dois para um senhor que piscou.` : null),
  c => (!c.ry ? `Feira de troca de livros do bairro, com ${seuP(c.p)}: você levou três livros, trouxe três e, no caminho, quis de volta um dos primeiros.` : null),
  c => (!c.ry ? `Você e ${seuP(c.p)} foram ler histórias na casa de repouso. Você leu uma. As outras quatro contaram para você.` : null)
];
B.evCap(B.ev({
  id: 'vo_familia', min: 5, max: 13, p: 0.06,
  cond: G => livre(G) && pais(G).length > 0,
  setup: G => { const p = B.pick(pais(G)); if (!p) return null; return { p, ry: !!G.royal, lit: lit(G), br: br(G) }; },
  icon: '🧤', title: 'Com a família',
  fx: (G, c) => { const s = st(G); s.kd = (s.kd || 0) + 1; B.stat('karma', 1); B.stat('hap', 2); B.bond(c.p, 2); const t = vary('fam', FAM, c); if (t && /casaco/i.test(t)) { s.kc = 'c'; s.kk = G.country; } return t; }
}), { cd: 3, max: 3 });

// voluntariado corporativo (só texto)
B.evCap(B.ev({
  id: 'vo_corp', min: 20, max: 65, p: 0.06,
  cond: G => livre(G) && !G.royal && !!G.job && !G.job.custom && !(B.sys.emprego && B.sys.emprego.aut(G)) && !!coOf(G),
  setup: G => {
    const co = coOf(G); if (!co) return null;
    const A = ARTCO[co.a === 'o' ? 'o' : 'a'];
    const cast = (G.tp && Array.isArray(G.tp.cast) ? G.tp.cast : []).map(id => B.npc(id)).filter(p => p && p.alive && p.rel === 'colega');
    return { co: A[0] + ' ' + co.n, de: A[1] + ' ' + co.n, em: A[2] + ' ' + co.n, col: cast.length ? B.pick(cast) : null, cause: G.vo && G.vo.c ? org(G.vo.c, G) : null };
  },
  icon: '🏢', title: 'Voluntariado corporativo',
  fx: (G, c) => { B.stat('hap', 1); return vary('corp', CORP, c); }
}), { cd: 4, max: 3 });

// faculdade: horas complementares
B.ev({
  id: 'vo_facul', min: 17, max: 40, p: 0.5,
  cond: G => livre(G) && br(G) && !!G.edu && (G.edu.stage === 'facul') && !!G.vo && G.vo.h >= 40 && !!(G.vo.c || G.vo.ex.length),
  icon: '📋', title: 'Atividades complementares',
  fx: () => 'A coordenação do curso aceitou as suas horas de voluntariado como atividades complementares. Pela primeira vez, a burocracia jogou no seu time.'
});

// herança: o sobrenome conhecido no hemocentro ou na ONG
B.ev({
  id: 'vo_heranca', min: 16, max: 35, p: 0.2,
  cond: G => livre(G) && !!(G.vo && G.vo.her) && (!G.vo.her.k || G.vo.her.k === G.country),
  setup: G => { const h = G.vo && G.vo.her; if (!h) return null; G.vo.her = null; return { h }; },
  icon: '🧬', title: 'Sobrenome conhecido',
  fx: (G, c) => {
    const h = c.h, mae = h.g === 'f', quem = mae ? 'sua mãe' : 'seu pai', Ele0 = mae ? 'Ela' : 'Ele';
    B.stat('hap', 4);
    if (h.sg >= 10) return `Numa campanha ${doHemo(G)}, a enfermeira mais antiga leu o seu sobrenome e perguntou se você era ${g('filho', 'filha')} d${mae ? 'a' : 'o'} ${h.n}. "${Ele0} doou ${num(h.sg)} bolsas aqui. Sentava sempre na cadeira da janela." Você sentou na cadeira da janela.`;
    return `Na parede ${daO(org(h.c || 'abrigo', G))} tem uma foto antiga de ${quem}, ${h.n}, de avental e cara de quem estava se divertindo. Embaixo, à mão: "${num(h.h)} horas". Você tirou uma foto da foto.`;
  }
});

// histórias: saem do sorteio do motor (p = 0) e passam a ser disparadas pelo hook do pacote, com a chance vp
const VP = { vo_cao: 0.35, vo_ilpi: 0.35, vo_ilpi_causo: 0.4, vo_ilpi_adeus: 0.3, vo_aluno: 0.35, vo_aluno_prog: 0.45, vo_aluno_volta: 0.35, vo_rua: 0.35, vo_rua_doc: 0.4, vo_rua_familia: 0.4, vo_praca: 0.2, vo_fogo: 0.2, vo_casaco: 0.015, vo_palhaco: 0.15, vo_medula_carta: 0.5, vo_familia: 0.12, vo_corp: 0.06, vo_facul: 0.5, vo_heranca: 0.25 };
for (const id in VP) { const e = B.EVENTS.find(x => x.id === id); if (e) { e.p = 0; e.vp = VP[id]; STORY.push(e); } }

// ======================================================================
// TELAS
// ======================================================================
const fmtH = h => `${num(h)} h`;
// horas de cada passagem; saves antigos só sabem o total da causa, que vale quando houve uma passagem só
const exH = (s, e) => (e[3] != null ? e[3] : s.c !== e[0] && s.ex.filter(x => x[0] === e[0]).length === 1 ? s.hc[e[0]] || 0 : 0);
const unidades = (s, G) => ORDEM.filter(c => (s.pa[c] || 0) > 0).map(c => { const v = s.pa[c], U = CAUSAS[c].u; return { icon: CAUSAS[c].i, t: `${num(v)} ${v === 1 ? U[0] : U[1]}`, s: `${cap(aO(orgVida(G, s, c)))}${s.hc[c] ? ' · ' + fmtH(s.hc[c]) : ''}` }; });
const subCausa = (G, c) => { const nao = podeCausa(G, c); return nao || `${cap(aO(org(c, G)))}`; };
const sangueItem = (G, s) => {
  const nao = sangueNao(G, s), n = sgAno(G, s);
  const sub = nao && G.me.age < 16 ? 'A partir dos 16 anos' : `${n} de ${maxSg(G)} este ano · ${num(s.sg)} na vida${G.me.age < 18 && G.me.age >= 16 ? ' · com autorização' : ''}`;
  return { icon: '🩸', t: 'Doar sangue', s: sub, dis: G.me.age < 16, fn: () => UI().act(VO.doarSangue) };
};
const viewEscolher = () => {
  const G = B.G, s = st(G);
  const items = [{ note: `De vez em quando ocupa 1 dos ${B.BIG_MAX} compromissos grandes do ano; toda semana, 2. Uma causa por vez.` }];
  for (const c of ORDEM) {
    if (c === s.c) continue;
    const nao = podeCausa(G, c);
    items.push({ icon: CAUSAS[c].i, t: nameC(c, G), s: subCausa(G, c), dis: !!nao, fn: () => UI().act(async () => { const r = await VO.escolher(c); if (r && r.c === 'good') { try { UI().back(); } catch (e) { } } return r; }) });
  }
  return { title: 'Escolher uma causa', items };
};
const viewKid = () => {
  const G = B.G, s = st(G), pp = pais(G);
  const items = [{ note: 'Antes dos 14, voluntariado é programa de família. A partir dos 14, dá pra escolher uma causa sua.' }];
  items.push({ icon: '🧸', t: 'Separar roupas e brinquedos pra doar', s: pp.length ? `Com ${seuP(pp[0])}` : 'Com um adulto da casa', fn: () => UI().act(() => {
    const G2 = B.G, s2 = st(G2);
    if (!B.limit('vo_kid', 1)) return { t: 'Você já fez a sua triagem de brinquedos este ano. O resto ainda está em negociação.', icon: '🧸' };
    const p = pais(G2)[0];
    s2.kd = (s2.kd || 0) + 1; B.stat('karma', 1); B.stat('hap', 2); if (p) B.bond(p, 2);
    const quem = p ? seuP(p) : 'um adulto da casa';
    const tk = vary('kidm', [
      `Você e ${quem} encheram uma sacola de roupa que não serve mais. O moletom do dinossauro quase ficou, mas foi.`,
      `Triagem de brinquedos com ${quem}: um boneco sem braço, um quebra-cabeça com 997 peças e um pião sem ponta que você jurou nunca mais usar. Tudo pra doação, menos o pião.`,
      `Você separou livros de história pra doar e releu todos antes, "pra conferir se estavam bons". Estavam.`,
      `Você e ${quem} levaram uma caixa de roupas pro ponto de coleta. Você explicou pra moça qual era a sua blusa favorita, pra ela entregar pra alguém legal.`,
      'Você doou o tênis que ficou pequeno. Antes, lavou com escova de dente, "pra ir bonito".',
      `Você e ${quem} montaram uma caixa de material escolar pra doação: lápis apontados, caderno com folhas sobrando e uma borracha mordida que você jura que não foi você.`
    ]);
    if (tk && /moletom/i.test(tk)) { s2.kc = 'm'; s2.kk = G2.country; } else if (tk && /blusa/i.test(tk) && !s2.kc) { s2.kc = 'r'; s2.kk = G2.country; }
    return { t: tk, icon: '🧸', c: 'good', keep: true };
  }) });
  if (s.kd) items.push({ h: 'Na ponta do lápis' }, { icon: '🧤', t: `${s.kd === 1 ? '1 vez' : s.kd + ' vezes'} ajudando com a família` });
  return { title: 'Voluntariado em família', items };
};
const viewPreso = () => {
  const G = B.G, juv = G.me.age < 18;
  return {
    title: 'Projeto de leitura',
    items: [
      { note: `Na ${juv ? 'unidade' : 'prisão'}, quem lê um livro e escreve uma resenha aprovada desconta uns dias da pena: é a remição pela leitura. Quem lê bem pode ajudar quem ainda tropeça.` },
      { icon: '📖', t: 'Ajudar colegas no projeto de leitura', s: 'Karma e cabeça ocupada · uma vez por ano', fn: () => UI().act(() => {
        if (!B.limit('vo_preso', 1)) return { t: 'Você já ajudou no projeto este ano. A fila de resenhas agradece.', icon: '📖' };
        B.stat('karma', 2); B.stat('int', 1); B.stat('hap', 1);
        const LV = ['Dom Resmungão', 'O Puxadinho', 'Memórias Póstumas de Brás Bobo', 'Capitães da Areia Movediça', 'O Auto da Bobecida'];
        return { t: vary('preso', [
          `Você ajudou ${g('um colega', 'uma colega')} a terminar a resenha de "${B.pick(LV)}". A frase de abertura foi sua; a opinião sobre o final, toda ${g('dele', 'dela')}.`,
          `No projeto de leitura, você virou ${g('monitor', 'monitora')}: lê em voz alta pra quem está aprendendo e corrige as resenhas a lápis, pra ninguém se ofender.`,
          `${g('Um colega', 'Uma colega')} que nunca tinha lido um livro inteiro terminou o primeiro e veio te mostrar a última página, como prova.`,
          `Clube de leitura da ${juv ? 'unidade' : 'ala'}: vocês discutiram "${B.pick(LV)}" por duas horas, e quase saiu briga por causa do final.`,
          'Você ajudou a montar a estante do projeto com caixotes de feira. Os livros ficaram tortos, e todo mundo achou o que queria.'
        ]), icon: '📖', c: 'good', keep: true };
      }) }
    ]
  };
};
const viewReal = () => {
  const G = B.G, s = st(G);
  const items = [{ note: 'A Casa Real empresta o seu nome a instituições. Você escolhe até duas; em troca, corta fitas, visita, aparece nas fotos e, às vezes, ajuda de verdade.' }];
  items.push({ h: 'Seus patronatos' });
  if (!s.ry.length) items.push({ empty: G.me.age < 16 ? 'Os patronatos chegam aos 16 anos.' : 'Nenhum ainda.' });
  for (const c of s.ry) items.push({ icon: CAUSAS[c].i, t: RYN[c][1], s: 'Toque para deixar o patronato', fn: () => UI().act(() => VO.patronato(c)) });
  if (s.ry.length) items.push({ icon: '🎩', t: 'Visita surpresa', s: 'Sem protocolo · uma por ano', fn: () => UI().act(VO.visitaReal) });
  if (G.me.age >= 16 && s.ry.length < 2) {
    items.push({ h: 'Instituições do reino' });
    for (const c of ORDEM) if (!s.ry.includes(c)) items.push({ icon: CAUSAS[c].i, t: RYN[c][1], s: 'Assumir o patronato', fn: () => UI().act(() => VO.patronato(c)) });
  }
  doacoes(G, s, items);
  return { title: 'Patronatos reais', items };
};
const doacoes = (G, s, items) => {
  if (G.me.age < 16) return;
  items.push({ h: 'Doação' });
  items.push(sangueItem(G, s));
  if (G.me.age < 70 && (G.me.age <= 60 || s.sg)) items.push({ icon: '🗓️', t: s.sr ? `${g('Doador', 'Doadora')} de rotina` : `Virar ${g('doador', 'doadora')} de rotina`, s: s.sr ? `Você doa sozinh${o()} até ${maxSg(G)}x por ano · toque para sair` : `${cap(oHemo(G))} lembra e você vai, até ${maxSg(G)}x por ano`, fn: () => UI().act(VO.rotina) });
  if (G.me.age >= 18) items.push({ icon: '🦴', t: 'Cadastro de medula', s: s.mdd ? `Doou em ${s.mdd}` : s.md ? (G.me.age > 60 ? `Cadastro vencido aos 60` : `Na lista desde ${s.md} · toque para atualizar os dados`) : G.me.age > 35 ? 'Cadastro novo só até os 35' : 'Dos 18 aos 35 · fica na lista até os 60', dis: !s.md && G.me.age > 35, fn: () => UI().act(VO.medula) });
  if (!ryOn(G) && X && typeof X.donate === 'function') items.push({ icon: '💝', t: 'Doar dinheiro', s: s.dn ? `${s.dn === 1 ? '1 doação' : s.dn + ' doações'} · ${B.fmt(Math.round(s.dv || 0))} em valores de hoje` : G.money <= 0 ? 'Quando sobrar algum' : 'Para uma causa escolhida na hora', dis: G.money <= 0, fn: () => UI().act(X.donate) });
};
VO.view = () => {
  const G = B.G;
  if (G.prison) return viewPreso();
  if (G.me.age < 14) return viewKid();
  if (ryOn(G)) return viewReal();
  const s = st(G), items = [];
  items.push({ h: 'Sua causa' });
  if (s.c) {
    const c = s.c, x = org(c, G);
    items.push({ icon: CAUSAS[c].i, t: x[1], s: `${nameC(c, G)} · ${s.f === 2 ? 'toda semana' : 'de vez em quando'} · desde ${s.y0}${c === 'hospital' && s.pal ? ' · ' + s.pal : ''}`, r: fmtH(s.hc[c] || 0) });
    items.push({ icon: '☀️', t: 'Um dia a mais', s: B.used('vo_dia') ? 'Você já deu o seu dia a mais este ano' : `Horas extras ${naO(x)} · uma vez por ano`, fn: () => UI().act(VO.dia) });
    items.push({ icon: '🗓️', t: s.f === 2 ? 'Passar a ir de vez em quando' : 'Passar a ir toda semana', s: s.f === 2 ? 'Libera 1 compromisso grande por ano' : 'Ocupa mais 1 compromisso grande por ano', fn: () => UI().act(VO.freq) });
    items.push({ icon: '🔁', t: 'Trocar de causa', go: true, fn: () => UI().push(viewEscolher) });
    items.push({ icon: '🚪', t: 'Dar um tempo', s: 'Sair da causa (dá pra voltar)', fn: () => UI().act(VO.largar) });
  } else {
    items.push({ note: `Escolha uma causa. De vez em quando ocupa 1 dos ${B.BIG_MAX} compromissos grandes do ano; toda semana, 2.` });
    for (const c of ORDEM) { const nao = podeCausa(G, c); items.push({ icon: CAUSAS[c].i, t: nameC(c, G), s: subCausa(G, c), dis: !!nao, fn: () => UI().act(() => VO.escolher(c)) }); }
  }
  doacoes(G, s, items);
  items.push({ h: 'Na ponta do lápis' });
  const hy = Array.isArray(s.hy) && s.hy[0] === G.year ? s.hy[1] : 0;
  items.push({ icon: '⏱️', t: `${fmtH(s.h)} de voluntariado`, s: hy ? `${fmtH(hy)} este ano` : 'Nenhuma hora este ano, por enquanto' });
  unidades(s, G).forEach(u => items.push(u));
  if (s.sg) items.push({ icon: '🩸', t: `${num(s.sg)} ${s.sg === 1 ? 'bolsa' : 'bolsas'} de sangue`, s: `Cada uma pode ajudar até quatro pessoas: até ${num(s.sg * 4)}` });
  if (s.mdd) items.push({ icon: '🦴', t: 'Doou medula óssea', s: `Em ${s.mdd}${s.mdc ? ' · recebeu uma carta sem nome' : ''}` });
  if (s.ex.length) { items.push({ h: 'Causas anteriores' }); s.ex.slice().reverse().forEach(e => items.push({ icon: CAUSAS[e[0]] ? CAUSAS[e[0]].i : '🤲', t: Array.isArray(e[4]) ? e[4][1] : CAUSAS[e[0]] ? org(e[0], G)[1] : e[0], s: `${e[1] === e[2] ? e[1] : e[1] + '–' + e[2]}${exH(s, e) ? ' · ' + fmtH(exH(s, e)) : ''}` })); }
  if (s.hi.length) { items.push({ h: 'Histórias' }); s.hi.slice().reverse().forEach(h => items.push({ icon: h[1], t: h[2], s: String(h[0]) })); }
  return { title: 'Voluntariado', items };
};

B.addMenu('acts', {
  id: 'vo_menu', order: 41, min: 8, top: true, prison: true,
  cond: G => !G.prison || G.me.age >= 14,
  item: G => {
    if (G.prison) return { icon: '📖', t: 'Projeto de leitura', s: 'Ajudar colegas na remição pela leitura', go: true, fn: () => UI().push(VO.view) };
    if (G.me.age < 14) return { icon: '🧤', t: 'Voluntariado em família', s: `Doações e mutirões com ${B.quemCria('', '').trim()}`, go: true, fn: () => UI().push(VO.view) };
    const s = G.vo;
    if (ryOn(G)) { const n = s && s.ry ? s.ry.length : 0; return { icon: '👑', t: 'Patronatos reais', s: n ? (n === 1 ? '1 instituição' : `${n} instituições`) : 'Empreste o seu nome a uma causa', go: true, fn: () => UI().push(VO.view) }; }
    const sub = s && s.c ? `${org(s.c, G)[1]} · ${fmtH(s.h)}` : s && s.sg ? `Causas e doações · ${num(s.sg)} ${s.sg === 1 ? 'bolsa' : 'bolsas'} de sangue` : 'Causas, sangue e doações';
    return { icon: '🤲', t: 'Voluntariado', s: sub, go: true, fn: () => UI().push(VO.view) };
  }
});

// ======================================================================
// VIDA NOVA, HERANÇA, CONQUISTAS E TELA DE MORTE
// ======================================================================
B.on('newLife', (G, legacy, old) => {
  try {
    st(G);
    if (legacy && old && old.vo && old.me) {
      const v = old.vo;
      const hc = v.hc || {}, top = Object.keys(hc).sort((a, b) => hc[b] - hc[a])[0];
      if ((v.sg || 0) >= 10 || (v.h || 0) >= 300) G.vo.her = { g: old.me.g, n: old.me.first, sg: v.sg || 0, h: Math.round(v.h || 0), c: CAUSAS[top] ? top : null, k: old.country };
    }
  } catch (e) { console.error('vo newLife', e); }
});

if (B.sys.ach && Array.isArray(B.sys.ach.ALL)) {
  const AL = B.sys.ach.ALL;
  const add = (id, icon, n, d, chk) => { if (!AL.some(a => a.id === id)) AL.push({ id, icon, n, d, chk, death: false }); };
  add('vo_100', '🏅', 'Cem bolsas', 'Doe sangue 100 vezes numa vida', G => !!(G.vo && G.vo.sg >= 100));
  add('vo_medula', '🦴', 'Compatível', 'Doe medula óssea para alguém que você nunca conheceu', G => !!(G.vo && G.vo.mdd));
  add('vo_1000h', '⏱️', 'Mil horas', 'Some 1.000 horas de voluntariado numa vida', G => !!(G.vo && G.vo.h >= 1000));
  add('vo_canil7', '🐕', 'Canil 7', 'Adote o cachorro que ninguém escolhia no abrigo', G => !!(G.vo && G.vo.dog && G.vo.dog.ad));
}

B.css('.vo-death{margin:12px 0 4px}.vo-death p{margin:4px 0 0;opacity:.9}');
B.DEATH.push({
  id: 'vo_vida', order: 48,
  html: G => {
    const s = G && G.vo; if (!s || !G.me) return '';
    const bits = [];
    if (s.h >= 50) { const hc = s.hc || {}, top = Object.keys(hc).filter(k => CAUSAS[k]).sort((a, b) => hc[b] - hc[a])[0]; bits.push(`${num(s.h)} horas de voluntariado${top ? ', a maior parte ' + naO(orgVida(G, Array.isArray(s.ex) ? s : { c: s.c, ex: [] }, top)) : ''}`); }
    if (s.ry && s.ry.length) bits.push(`${G.me.g === 'f' ? 'patronesse' : 'patrono'} ${s.ry.map(c => daO(RYN[c])).join(' e ')}`);
    if (s.sg >= 3) bits.push(`${num(s.sg)} bolsas de sangue`);
    if (s.mdd) bits.push(`doou medula em ${s.mdd}`);
    if (!bits.length) return '';
    return `<div class="vo-death"><b>🤲 ${G.me.g === 'f' ? 'Voluntária' : 'Voluntário'}</b><p>${esc(cap(bits.join(' · ')))}.</p></div>`;
  }
});
})();
