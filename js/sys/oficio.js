/* BoboLife — o caso do ano: um dia de serviço na sua profissão, com decisões do ofício e gente que volta décadas depois.
   Prefixo oc_ · estado G.oc · textos dos casos em js/sys/oficio_casos1.js … 5 (carregar ANTES deste arquivo).

   Como funciona
   - Cada profissão cai numa família (PROF). A família tem um brinquedo próprio (triagem, tesoura, carimbo, pechincha...).
   - Um caso é uma lista de passos (e) que termina num desfecho (f). O desfecho pode guardar uma pessoa, que volta 5, 15 e
     30 anos depois com o texto daquele desfecho, e um causo, que cresce a cada década.
   - Quem só passa o ano vive alguns casos sozinho: no máximo uma linha de diário por ano, sem popup.

   Estado: G.oc = { h: caso do ano, u: [ids já vividos], p: [pessoas, até 12], j: 'últimas decisões', c: [causos, até 6],
     n: dias vividos, ly: ano da última linha, py: ano do último popup, fe: despedida, he: gente que procura o herdeiro }
   Pessoa: { i: caso, f: desfecho, n: nome, g, a: idade no dia, y: ano, t: variações, v: volta já vista (0 a 3), u: ano dela, m: 1 se você jogou, k: 1 se trocaram telefone, d: 1 se pediu desculpa, o: país } */
'use strict';
(function () {
const B = window.B;
const O = B.OC || (B.OC = { c: [], add() { } });
const OC = B.sys.oficio = {};
const UI = () => B.ui;
const esc = s => B.esc(s);
const C = B.sys.career;

// ======================================================================
// FAMÍLIAS E PROFISSÕES
// ======================================================================
const FAM = {
  saude: { n: 'saúde', ic: '🩺', co: '#129488', op: 'Um plantão com você' },
  ensino: { n: 'ensino', ic: '✏️', co: '#c8492f' },
  direito: { n: 'justiça e investigação', ic: '⚖️', co: '#5b4b8a' },
  cozinha: { n: 'cozinha', ic: '🍳', co: '#d9622b' },
  obra: { n: 'obra e engenharia', ic: '🧱', co: '#b5651d' },
  resgate: { n: 'segurança e resgate', ic: '🛟', co: '#c0392b' },
  beleza: { n: 'beleza e roupa', ic: '✂️', co: '#b8417a' },
  transporte: { n: 'estrada e entrega', ic: '🛣️', co: '#2f6fb0' },
  comercio: { n: 'balcão e venda', ic: '🏷️', co: '#1f8a4c' },
  tecnologia: { n: 'tecnologia', ic: '💾', co: '#3a5bd0' },
  campo: { n: 'campo e bichos', ic: '🌾', co: '#5f8a1f' },
  jornal: { n: 'comunicação', ic: '📰', co: '#4a4a55' },
  cuidado: { n: 'limpeza e cuidado', ic: '🧺', co: '#2a8fa8' },
  publico: { n: 'serviço público', ic: '📮', co: '#8a6d1f' },
  palco: { n: 'palco e festa', ic: '🎭', co: '#8e3fb0' },
  escritorio: { n: 'escritório', ic: '🗂️', co: '#3f6f8f' },
  oficina: { n: 'oficina e conserto', ic: '🔧', co: '#6b5a4a' },
  portaria: { n: 'portaria e prédio', ic: '🔑', co: '#7a5c2e' },
  ciencia: { n: 'ciência', ic: '🔬', co: '#23789a' },
  geral: { n: 'todo tipo de trabalho', ic: '💼', co: '#d9622b' }
};
const PROF = {};
// "ids | lugar | segunda família (opcional)"
const poe = (f, s) => s.trim().split('\n').forEach(l => { const [ids, lu, f2] = l.split('|').map(x => x.trim()); ids.split(' ').forEach(id => { PROF[id] = { f, lu, f2: f2 || null }; }); });
poe('saude', `medico_clinico cirurgiao pediatra enfermeiro tecnico_enfermagem | no hospital
dermatologista | na clínica
psiquiatra psicologo nutricionista dentista | no consultório
farmaceutico | na farmácia
atendente_farmacia | na farmácia | comercio
agente_saude | no posto de saúde | cuidado`);
poe('ensino', `professor | na escola
professor_universitario | na universidade
prof_cursinho | no cursinho
professor_particular | na mesa da cozinha dos alunos
instrutor_autoescola | na autoescola | transporte
bibliotecario | na biblioteca
monitor_colonia | na colônia de férias | palco
personal_trainer | na academia
prof_dancinha | na aula de dança | palco`);
poe('direito', `advogado | no escritório
juiz promotor analista_judiciario defensor_publico | no fórum
delegado escrivao | na delegacia
policial_federal | na delegacia federal | resgate
detetive_particular | na rua
perito_criminal | no laboratório da perícia | ciencia`);
poe('cozinha', `atendente_mcbobos | na lanchonete
barista | na cafeteria
garcom sommelier | no salão
auxiliar_cozinha cozinheiro cozinheiro_chique chef | na cozinha
confeiteiro | na confeitaria
caixa_sorveteria | na sorveteria | comercio
auxiliar_buffet | no buffet | palco
degustador_salgados | na sala de degustação`);
poe('obra', `obra pedreiro pintor engenheiro_civil arquiteto eletricista instalador_solar tecnico_seguranca | na obra
engenheiro_petrobobras | na plataforma | oficina`);
poe('resgate', `policial_militar guarda_municipal | na ronda
bombeiro_militar | no quartel dos bombeiros
agente_penitenciario | no presídio
seguranca vigia | no posto de vigilância | portaria
salva_vidas | na beira da piscina
socorrista | na ambulância | saude
exercito ml_ex_eng ml_ex_sgt ml_ex_of | no quartel
ml_mb_sgt ml_mb_of | no navio
ml_fab_sgt ml_fab_of | na base aérea`);
poe('beleza', `barbeiro | na barbearia
cabeleireiro manicure | no salão
esteticista | na clínica de estética
maquiador | no camarim
tatuador | no estúdio
costureiro estilista | no ateliê`);
poe('transporte', `motoboy entregador_bike | na rua
motorista_app | no carro
motorista_onibus | no ônibus
caminhoneiro | na estrada
carregador | na mudança
piloto comissario_bordo | no avião`);
poe('comercio', `empacotador caixa_supermercado repositor | no supermercado
vendedor_loja | na loja
vendedor_carros | na concessionária
camelo | na calçada
feirante | na feira
ambulante_praia | na areia
frentista | no posto
corretor_imoveis | na imobiliária
panfleteiro | no semáforo
lugar_na_fila | na fila
pipoqueiro | na praça | cozinha
vendedor_brigadeiro | na porta da escola | cozinha`);
poe('tecnologia', `suporte_ti | no suporte
instalador_internet | no alto da escada
engenheiro_software dev_games cientista_dados | na frente da tela
operador_drone | no campo de voo | jornal`);
poe('campo', `lavrador agronomo | na roça
cortador_cana | no canavial
pescador | no barco
veterinario | na clínica veterinária
adestrador passeador_caes | na praça
jardineiro | no jardim
biologo | no mato | ciencia`);
poe('jornal', `jornalista | na redação
locutor | no estúdio da rádio
redator publicitario | na agência
tradutor | na cabine de tradução
locutor_carro_som | no carro de som
designer | na agência | palco`);
poe('cuidado', `gari | na rua
servente | no corredor
diarista | na casa dos outros
catador | no carrinho
cuidador_idosos | na casa de quem precisa
baba | na casa das crianças
coveiro | no cemitério
organizador | no armário dos outros
lavador_carro | no lava-rápido | oficina`);
poe('publico', `carteiro | na rua | transporte
auditor_fiscal | na repartição
diplomata | no consulado
despachante | no balcão
tecnico_bancario | na agência | escritorio`);
poe('palco', `ator_teatro | no teatro
dj_festa cerimonialista | na festa
palhaco_circo | no circo
mascote_estadio | no estádio
dublador | no estúdio de dublagem
cineasta duble_corpo | no set
fotografo | no estúdio
recreador_festa | na festa infantil
modelo | no camarim
animador_condominio | no salão de festas do prédio | portaria
curador_museu | no museu | ciencia`);
poe('escritorio', `auxiliar_administrativo administrador analista_rh estagiario jovem_aprendiz | na firma
contador economista atuario | no escritório
telemarketing | na central de atendimento
analista_logistica | no galpão
corretor_seguros | na seguradora`);
poe('oficina', `mecanico eletricista_auto | na oficina
borracheiro | na borracharia
chaveiro | no quiosque de chaves
tecnico_refrigeracao | na casa do cliente
mecanico_aeronaves | no hangar
operador_maquinas | na fábrica
marceneiro | na marcenaria`);
poe('portaria', `porteiro zelador recepcionista sindico_profissional | na portaria
ascensorista | no elevador
manobrista | no estacionamento | comercio`);
poe('ciencia', `cientista quimico | no laboratório
astronauta | no centro espacial
meteorologista | no instituto
arqueologo | na escavação`);
poe('geral', `provador_colchao | na sala de cochilos
testador_toboagua | no parque aquático`);
// profissão que outro pacote inventar: cai pela área da vaga; o resto, no conjunto de casos que servem para todo mundo
const CAT = { 'Saúde': 'saude', 'Educação': 'ensino', 'Jurídico': 'direito', 'Gastronomia': 'cozinha', 'Construção': 'obra', 'Engenharia': 'obra', 'Segurança': 'resgate', 'Forças Armadas': 'resgate', 'Beleza': 'beleza', 'Moda': 'beleza', 'Transporte': 'transporte', 'Aviação': 'transporte', 'Comércio': 'comercio', 'Tecnologia': 'tecnologia', 'Campo': 'campo', 'Comunicação': 'jornal', 'Serviços gerais': 'cuidado', 'Serviço público': 'publico', 'Artes': 'palco', 'Escritório': 'escritorio', 'Finanças': 'escritorio', 'Indústria': 'oficina', 'Ciência': 'ciencia' };
const profDe = id => { if (PROF[id]) return PROF[id]; const d = B.jobDef(id), f = d && CAT[d.cat]; return { f: f || 'geral', lu: 'no serviço', f2: null }; };
OC.familia = id => profDe(id).f;
OC.FAM = FAM; OC.PROF = PROF;
// quem trabalha por conta: sem firma, chefe nem colega de mesa
const SOLO = new Set('camelo ambulante_praia catador motorista_app feirante vendedor_brigadeiro panfleteiro pescador diarista lavador_carro passeador_caes baba professor_particular recreador_festa entregador_bike pipoqueiro lugar_na_fila dj_festa chaveiro adestrador organizador detetive_particular prof_dancinha locutor_carro_som pedreiro pintor tatuador fotografo personal_trainer modelo duble_corpo caminhoneiro motoboy jardineiro borracheiro costureiro cuidador_idosos'.split(' '));

// ======================================================================
// ESTADO
// ======================================================================
const TETO_P = 12, TETO_C = 6;
const st = (G = B.G) => {
  const s = G.oc && typeof G.oc === 'object' ? G.oc : (G.oc = {});
  if (!Array.isArray(s.p)) s.p = [];
  if (!Array.isArray(s.c)) s.c = [];
  if (!Array.isArray(s.u)) s.u = [];
  if (!Array.isArray(s.r)) s.r = s.p.map(p => p.i + ':' + p.f);
  if (typeof s.j !== 'string') s.j = '';
  if (!(s.n >= 0)) s.n = 0;
  return s;
};
let BY = null;
const casoDe = id => { if (!BY) BY = new Map(O.c.map(c => [c.id, c])); return BY.get(id) || null; };
const fimDe = p => { const c = casoDe(p.i); return c && c.f[p.f] || null; };
const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h; };
const adulto = () => B.G.me.age >= 18;

// ---------- texto: {n} nome · {ele|ela} gênero da pessoa · [cansado|cansada] seu gênero · {obj} variação · {lu} lugar · {R:50} preço · <3~8~20> causo ----------
const varIdx = (c, t) => { const o = {}; if (c.va) Object.keys(c.va).forEach((k, i) => { const L = c.va[k]; o[k] = L[(t ? parseInt(t[i] || '0', 36) : 0) % L.length]; }); return o; };
const fill = (s, x) => {
  s = String(s == null ? '' : s);
  for (let i = 0; i < 2; i++) s = s.replace(/\{(\w+)\}/g, (m, k) => (k === 'n' ? x.n : k === 'lu' ? x.lu : k === 'LU' ? B.cap(x.lu) : k === 'eu' ? B.G.me.first : x.va[k] != null ? x.va[k] : m));
  return s.replace(/\{R:(\d+)\}/g, (_, v) => B.fmt(B.price(+v)))
    .replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, a, b) => (x.g === 'f' ? b : a))
    .replace(/\[([^[\]|]*)\|([^[\]|]*)\]/g, (_, a, b) => (B.G.me.g === 'f' ? b : a))
    .replace(/\b([Vv])ocês dois\b/g, (m, v) => (x.g === 'f' && B.G.me.g === 'f' ? v + 'ocês duas' : m));
};
OC.fill = fill;
const cx = (c, o) => ({ n: o.n, g: o.g, a: o.a, t: o.t || '', lu: o.lu || profDe(B.G.job ? B.G.job.id : '').lu, va: varIdx(c, o.t) });
const cxP = p => { const c = casoDe(p.i); return cx(c, p); };
const quemDe = p => { const c = casoDe(p.i), f = c && c.f[p.f]; return c ? fill((f && f.w) || c.q[0], cxP(p)) : ''; };
const idadeDe = (p, G = B.G) => p.a + (G.year - p.y);
const avDe = (p, a) => ({ id: 'oc' + p.i + p.y, first: p.n, g: p.g, age: Math.max(0, Math.min(96, a == null ? idadeDe(p) : a)), bond: 62, look: 50 });
const av = (p, a) => { try { return B.avatar(avDe(p, a)) || ''; } catch (e) { return ''; } };

// ======================================================================
// JEITO DE TRABALHAR: uma palavra, tirada das últimas decisões
// ======================================================================
const JEITO = {
  c: { n: 'Capricho', ic: '📏', s: 'Refaz o que já estava bom e não conta para ninguém.' },
  p: { n: 'Pressa', ic: '⏱️', s: 'Termina antes de todo mundo e já está em outra.' },
  m: { n: 'Coração mole', ic: '🫶', s: 'Diz que é a última vez. É sempre a última vez.' },
  r: { n: 'Regra é regra', ic: '📋', s: 'Vale para todo mundo, inclusive para o amigo do dono.' }
};
const jeitoDe = G => {
  const j = st(G).j.slice(-10); if (j.length < 4) return null;
  const n = {}; for (const k of j) n[k] = (n[k] || 0) + 1;
  const L = Object.keys(n).sort((a, b) => n[b] - n[a] || j.lastIndexOf(b) - j.lastIndexOf(a));
  return n[L[0]] >= 3 ? L[0] : null;
};
OC.jeito = (G = B.G) => { const k = jeitoDe(G); return k ? JEITO[k].n : ''; };
const FALA = {
  c: ['“Deixa pronto na sexta e volta segunda para ver se ficou reto. Estava.”', '“Tem gente que termina. E tem gente que passa a mão para conferir.”', '“Demora, mas ninguém liga reclamando. A gente até esquece o telefone.”', '“Já vi refazer serviço dos outros escondido, para não ofender.”', '“Se está torto, não dorme. Se está reto, desconfia.”'],
  p: ['“Quando eu cheguei com o café, já tinha acabado.”', '“Faz em uma hora o que a gente leva o dia. A outra hora é para achar onde deixou a chave.”', '“Não anda, atravessa. Já perdi duas conversas no corredor.”', '“O relógio da parede atrasa. Quem trabalha do lado, também.”', '“Entrega antes e pergunta depois. Funciona mais do que devia.”'],
  m: ['“Não sabe dizer não. A gente ensaiou no espelho e não adiantou.”', '“A fila de gente pedindo favor já tem fila de gente guardando lugar.”', '“Diz que tem que ir embora e fica mais uma hora ouvindo a história.”', '“Todo mundo que saiu daqui chorando saiu com um copo d’água na mão.”', '“O regulamento, com essa pessoa, vira sugestão.”'],
  r: ['“O próprio chefe já foi barrado. E pediu desculpa.”', '“Sabe o regulamento de cor, inclusive a parte que ninguém leu.”', '“Não tem jeitinho. Já ofereceram bolo.”', '“Quando diz que é às oito, a porta fecha às oito. Eu estava do lado de fora.”', '“Trata todo mundo igual. No começo a gente estranha.”']
};
const comentario = G => {
  const k = jeitoDe(G); if (!k) return null;
  const L = B.npcs(['colega', 'chefe']).filter(p => p.age >= 16), q = L.length ? L[hash(G.year + 'x') % L.length] : null;
  const f = FALA[k][hash(G.year + k) % FALA[k].length];
  return { t: f, q: q ? B.first(q) : (G.job && SOLO.has(G.job.id) ? 'freguesia antiga' : 'gente que trabalha com você') };
};

// ======================================================================
// ESCOLHA DO CASO DO ANO
// ======================================================================
const GR = {}; // grupos de profissões usados nos casos ("#ps"): os arquivos de casos registram em B.OC.g
const lista = s => { const o = new Set(); String(s).split(' ').forEach(k => { if (k[0] === '#') String((O.g || GR)[k.slice(1)] || '').split(' ').forEach(z => o.add(z)); else if (k) o.add(k); }); return o; };
const serve = (c, G) => {
  const id = G.job.id;
  if (c.so) { if (!c._so) c._so = lista(c.so); if (!c._so.has(id)) return false; }
  if (c.no) { if (!c._no) c._no = lista(c.no); if (c._no.has(id)) return false; }
  if (c.br && G.country !== 'BR') return false;
  if (c.ad && G.me.age < 18) return false;
  if (c.fi && SOLO.has(id)) return false;
  if (c.je && jeitoDe(G) !== c.je) return false;
  return true;
};
OC.casosDe = (id, G = B.G) => { const g2 = Object.assign({}, G, { job: { id } }), p = profDe(id); const L = f => O.c.filter(c => c.fa === f && !c.je && serve(c, g2)); return { fam: L(p.f), sec: p.f2 ? L(p.f2) : [], ger: p.f === 'geral' ? [] : L('geral') }; };
const podeDia = G => !!G && !!G.job && !G.dead && !G.prison && !B.away() && !G.royal && G.me.age >= 14;
const sorteia = G => {
  const s = st(G), p = profDe(G.job.id), novo = f => O.c.filter(c => c.fa === f && serve(c, G) && !s.u.includes(c.id));
  const B0 = [];
  const pot = (L, w) => { if (L.length) B0.push({ L, w }); };
  const ger = novo('geral');
  pot(novo(p.f), 6); if (p.f2) pot(novo(p.f2).filter(c => !!c.so || p.f2 !== 'saude'), 2.4);
  if (p.f !== 'geral') pot(ger.filter(c => !c.je), 1.8);
  pot(ger.filter(c => c.je), 2.4);
  // viveu todos: libera a metade mais antiga, para o mesmo caso demorar a voltar
  if (!B0.length) { const E = O.c.filter(c => (c.fa === p.f || c.fa === 'geral') && serve(c, G)).map(c => c.id), v = s.u.filter(i => E.includes(i)); if (!v.length) return null; const sai = v.slice(0, Math.ceil(v.length / 2)); s.u = s.u.filter(i => !sai.includes(i)); return sorteia(G); }
  const L = B.pickW(B0, x => x.w).L;
  const id = B.fresco ? B.fresco('oc', L.map(c => c.id)) : B.pick(L).id;
  return casoDe(id);
};
const pessoaNova = (c, G) => {
  const q = c.q || ['', 20, 50], g = q[3] || (B.chance(0.5) ? 'm' : 'f');
  const usados = new Set(st(G).p.map(p => p.n)); let n = '';
  for (let i = 0; i < 12; i++) { n = B.freshName ? B.freshName(g, G.country) : B.firstName(g, G.country); if (!usados.has(n)) break; }
  const t = c.va ? Object.keys(c.va).map(k => B.rand(0, c.va[k].length - 1).toString(36)).join('') : '';
  return { n, g, a: B.rand(q[1], q[2]), t };
};
// o caso fica marcado no ano (a isca aparece no menu); trocou de emprego, troca o caso
const hoje = G => {
  const s = st(G);
  if (s.h && s.h.y === G.year && s.h.j === G.job.id && casoDe(s.h.i)) return s.h;
  if (s.h && s.h.y === G.year && s.h.ok) return s.h;
  const c = sorteia(G); if (!c) return null;
  s.h = Object.assign({ y: G.year, j: G.job.id, i: c.id }, pessoaNova(c, G));
  return s.h;
};

// ======================================================================
// O DIA: motor de passos
// ======================================================================
let D = null; // dia em andamento, só na memória: nada muda na vida antes do desfecho
const vivo = () => D && D.G === B.G && D.y === B.G.year;
const passo = () => D.c.e[D.i];
const T = s => fill(s, D.x);
const comeca = (G, h, auto) => {
  const c = casoDe(h.i);
  D = { G, y: G.year, c, x: cx(c, Object.assign({}, h, { lu: profDe(h.j).lu })), h, i: 0, n: 1, m: [], j: '', re: '', s: {}, auto: !!auto, fim: null };
  return D;
};
// chave do desfecho: 'a' direto; 'a|b' olha como foi o último brinquedo (foi bem | não foi); 'a|b|c' separa bem, mais ou menos e mal
// texto que muda com o passo anterior: 'deu certo||não deu' (rótulo '-' some da tela)
const deu = s => D.n >= (s && s.nv || 1);
const dois = (t, s) => { const L = String(t).split('||'); return L.length > 1 && !deu(s) ? L[1] : L[0]; };
const visiveis = s => s.o.map((o, i) => i).filter(i => dois(s.o[i][0], s) !== '-');
const chave = (k, s) => { const L = String(k).split('|'); return L.length === 1 ? L[0] : L.length === 2 ? L[deu(s) ? 0 : 1] : L[2 - Math.max(0, Math.min(2, D.n))]; };
const segue = (re, lvl, j, fim, m) => {
  const s = D && !D.fim && passo(); if (!s) return; // toque numa tela que já venceu
  D.re = re ? T(re) : ''; if (lvl != null) D.n = lvl; if (j) D.j += j;
  D.m.push(m == null ? 0 : m);
  const k = fim || (s.k && s.fs ? s.fs : null);
  if (k) return termina(chave(k, s));
  D.i++; D.s = {};
  if (D.i >= D.c.e.length) return termina(D.c.z ? D.c.z(D) : Object.keys(D.c.f)[0]);
  if (!D.auto) UI().refresh();
};
const BONS = ['Você foi bem', 'Foi por pouco', 'Não saiu como você queria'];

// ---------- guardar gente e causos ----------
const guardaPessoa = (G, r) => {
  const s = st(G);
  if (s.p.length >= TETO_P) {
    // sai quem tem menos história com você: quem trocou telefone e quem você conheceu há mais tempo fica
    const nota = p => (p.k ? 9 : 0) + (p.m ? 2 : 0) + p.v * 1.2 + Math.min(4, (G.year - p.y) / 7) - (idadeDe(p, G) > 88 ? 6 : 0);
    const pior = s.p.slice().sort((a, b) => nota(a) - nota(b))[0];
    s.p = s.p.filter(p => p !== pior);
  }
  s.p.push(r);
};
const guardaCauso = (G, h, f) => {
  const s = st(G); if (s.c.some(x => x.i === h.i && x.f === f)) return;
  if (s.c.length >= TETO_C) { const m = s.c.slice().sort((a, b) => (a.k || 0) - (b.k || 0) || b.y - a.y)[0]; s.c = s.c.filter(x => x !== m); }
  s.c.push({ i: h.i, f, y: G.year, n: h.n, g: h.g, a: h.a, t: h.t || '', j: h.j, k: 0 });
};
// escreve a linha com o nome do caso na frente (como os popups fazem)
const anota = (t, cls, titulo) => {
  const G = B.G; B.log(t, cls || '');
  const b = G.log[G.log.length - 1], it = b && b.items.slice(-3).find(x => x.t === t);
  if (it && titulo && titulo.length <= 34) it.h = titulo;
};
const termina = k => {
  const c = D.c, f = c.f[k], G = B.G, s = st(G), h = D.h, b = f.b == null ? 1 : f.b;
  D.fim = k; D.txt = T(f.t);
  s.j = (s.j + D.j).slice(-14); s.n++;
  s.u = s.u.filter(i => i !== c.id); s.u.push(c.id);
  h.ok = k;
  const x = f.x || (b > 0 ? [3, 3, 1] : b < 0 ? [-2, -3, 0] : [1, 0, 0]);
  if (!D.auto) { if (G.job) G.job.perf = B.clamp((G.job.perf == null ? 50 : G.job.perf) + x[0]); B.stat('hap', x[1]); B.stat('karma', x[2]); }
  else B.stat('hap', Math.sign(x[1]));
  D.pess = null;
  // o mesmo final duas vezes na vida não guarda outra pessoa: as notícias dela seriam iguais às da primeira
  const fx = c.id + ':' + k, inedito = !s.r.includes(fx);
  if (f.v && inedito) { s.r.push(fx); D.pess = { i: c.id, f: k, n: h.n, g: h.g, a: h.a, y: G.year, t: h.t || '', v: 0, u: G.year, o: G.country }; if (!D.auto) D.pess.m = 1; guardaPessoa(G, D.pess); }
  if (f.c) guardaCauso(G, h, k);
  D.causo = !!f.c;
  s.ly = G.year;
  anota(D.txt, b > 0 ? 'good' : b < 0 ? 'bad' : '', T(c.t));
  if (!D.auto) { if (b > 0) B.sfx('good'); else if (b < 0) B.sfx('bad'); if (B.save) B.save(); UI().refresh(); }
};

// ======================================================================
// OS BRINQUEDOS: cada um sabe se desenhar (tela) e se resolver sozinho (auto)
// ======================================================================
const op = (i, t, s, fn, o) => Object.assign({ icon: 'ABCDEF'[i], t, s, cls: 'oc-op', fn }, o || {});
const sort = (n, seed) => { const a = []; for (let i = 0; i < n; i++) a.push(i); let h = hash(seed); for (let i = n - 1; i > 0; i--) { h = (h * 9301 + 49297) % 233280; const j = Math.floor(h / 233280 * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const semente = () => D.c.id + D.i + D.y;
// chance de acertar quando o dia anda sozinho
const mira = () => { const G = B.G, r = Math.random() + (G.me.int - 50) / 260 + ((G.job && G.job.perf || 50) - 50) / 300; return r > 0.5 ? 2 : r > 0.22 ? 1 : 0; };
const reage = (r, lvl) => (Array.isArray(r) ? (r.length === 2 ? r[lvl >= 1 ? 0 : 1] : r[2 - lvl]) : r);
const TOY = {
  // decisão simples
  op: {
    tela: s => ({ items: visiveis(s).map((k, i) => op(i, T(dois(s.o[k][0], s)), '', () => TOY.op.vai(s, k))) }),
    vai: (s, i) => { const o = s.o[i]; segue(o[3], o[2], o[1], o[4], i); },
    auto: s => { const w = { c: 1, p: 1, m: 1, r: 1 }, k = jeitoDe(B.G), G = B.G; if (k) w[k] += 1.4; if (B.trait('esforcado')) w.c += 1; if (B.trait('preguicoso')) w.p += 1; if (B.trait('bondoso')) w.m += 1; if (G.karma > 65) w.m += 0.6; if (G.karma < 30) w.p += 0.6; const o = B.pickW(visiveis(s).map(i => s.o[i]), z => w[z[1]] || 0.8); TOY.op.vai(s, s.o.indexOf(o)); }
  },
  // pôr em ordem: triagem, montagem, fila
  ord: {
    dica: 'Toque na ordem certa',
    tela: s => { const L = D.s.l || (D.s.l = []); return { items: sort(s.it.length, semente()).map(i => { const n = L.indexOf(i); return { icon: s.it[i][0], t: T(s.it[i][1]), s: T(s.it[i][2] || ''), r: n >= 0 ? `${n + 1}º` : '', hot: n >= 0, cls: 'oc-op oc-or', fn: () => TOY.ord.toca(s, i) }; }) }; },
    toca: (s, i) => { const L = D.s.l || (D.s.l = []), n = L.indexOf(i); if (n >= 0) L.splice(n); else L.push(i); if (L.length === s.it.length - 1) L.push(s.it.map((_, z) => z).find(z => !L.includes(z))); if (L.length < s.it.length) { if (!D.auto) UI().refresh(); return; } TOY.ord.vai(s, L); },
    vai: (s, L) => { const ok = String(s.ok), lvl = L.join('') === ok ? 2 : String(L[0]) === ok[0] ? 1 : 0; segue(reage(s.r, lvl), lvl, s.j || (lvl ? 'c' : 'p'), null, lvl); },
    auto: s => { const l = mira(), ok = String(s.ok).split('').map(Number); TOY.ord.vai(s, l === 2 ? ok : l === 1 ? [ok[0], ...ok.slice(1).reverse()] : ok.slice().reverse()); }
  },
  // régua: escolhe a medida, vê como fica e só então confirma
  reg: {
    tela: s => { const i = D.s.i; return { html: VIZ[s.vz] ? VIZ[s.vz](i == null ? -1 : i, s) : '', items: [...s.o.map((o, k) => ({ icon: o[5] || String(k + 1), t: T(o[0]), cls: 'oc-op slim', hot: i === k, fn: () => { D.s.i = k; UI().refresh(); } })), { icon: s.bi || '✔️', t: T(s.bt || 'Pode ser assim'), dis: i == null, cls: 'oc-go', fn: () => { if (D.s.i != null) TOY.op.vai(s, D.s.i); } }] }; },
    auto: s => TOY.op.auto(s)
  },
  // o ponto da cozinha: esperar ou tirar agora
  pon: {
    tela: s => { const i = D.s.i || 0; return { html: (PONTO[s.vz] || panela)(s, i), items: [{ icon: '⏳', t: T(s.ma || 'Esperar mais um pouco'), cls: 'oc-op', fn: () => { D.s.i = i + 1; if (D.s.i >= s.es.length) TOY.pon.vai(s, s.es.length); else UI().refresh(); } }, { icon: '✋', t: T(s.ve || 'Tirar agora'), cls: 'oc-op', hot: true, fn: () => TOY.pon.vai(s, i) }] }; },
    vai: (s, i) => { const d = i - s.ok, lvl = d === 0 ? 2 : Math.abs(d) === 1 ? 1 : 0; segue(d === 0 ? s.r[0] : d < 0 ? s.r[1] : s.r[2], lvl, d < 0 ? 'p' : 'c', null, d); },
    auto: s => { const l = mira(); TOY.pon.vai(s, l === 2 ? s.ok : l === 1 ? s.ok + (B.chance(0.5) ? 1 : -1) : s.es.length); }
  },
  // achar o que não bate: depoimento, planilha, parede
  ach: {
    dica: 'Toque no que não bate',
    tela: s => { const it = i => s.it[i]; return s.sk === 'casa' ? { html: casa(s), items: s.it.map((x, i) => op(i, T(x[1]), '', () => TOY.ach.vai(s, i), { icon: String(i + 1) })) } : { items: s.it.map((x, i) => ({ icon: s.sk === 'plan' ? String.fromCharCode(65 + i) + (i + 2) : String(i + 1), t: Array.isArray(x) ? T(it(i)[0]) : T(x), r: Array.isArray(x) ? T(x[1]) : undefined, cls: 'oc-op slim ' + (s.sk === 'plan' ? 'oc-pl' : 'oc-dp'), fn: () => TOY.ach.vai(s, i) })) }; },
    vai: (s, i) => { const lvl = i === s.ok ? 2 : 0; segue(reage(s.r, lvl), lvl, lvl ? 'c' : 'p', null, lvl); },
    auto: s => { const l = mira(); TOY.ach.vai(s, l ? s.ok : (s.ok + 1) % s.it.length); }
  },
  // só dá tempo de duas
  dua: {
    dica: 'Escolha duas',
    tela: s => { const L = D.s.l || (D.s.l = []); return { items: s.it.map((x, i) => ({ icon: x[0], t: T(x[1]), s: T(x[2] || ''), hot: L.includes(i), r: L.includes(i) ? '✓' : '', cls: 'oc-op', fn: () => { const n = L.indexOf(i); if (n >= 0) L.splice(n, 1); else L.push(i); if (L.length < 2) return void UI().refresh(); TOY.dua.vai(s, L); } })) }; },
    vai: (s, L) => { const ok = String(s.ok), n = L.filter(i => ok.includes(String(i))).length; segue(reage(s.r, n), n, s.j || (n === 2 ? 'c' : 'm'), null, n); },
    auto: s => { const l = mira(), ok = String(s.ok).split('').map(Number), no = s.it.map((_, i) => i).filter(i => !ok.includes(i)); TOY.dua.vai(s, l === 2 ? ok : l === 1 ? [ok[0], no[0]] : no.slice(0, 2)); }
  },
  // três caminhos no mapa: cada um com a sua aposta
  rot: {
    tela: s => ({ html: mapa(s), items: s.it.map((x, i) => ({ icon: String(i + 1), bg: CAM[i], t: T(x[0]), s: T(x[1]), cls: 'oc-op', fn: () => TOY.rot.vai(s, i) })) }),
    vai: (s, i) => { const x = s.it[i], ok = B.chance(x[2]); segue(ok ? x[3] : x[4], ok ? 2 : 0, x[5], null, i); },
    auto: s => { const i = B.pickW(s.it.map((_, k) => k), k => s.it[k][2]); TOY.rot.vai(s, i); }
  },
  // pechincha: segurar, ceder ou adoçar
  pec: {
    tela: s => { const z = pecIni(s); return { html: etiqueta(s, z), items: [
      { icon: '🧱', t: `Segurar em ${B.fmt(B.price(z.meu))}`, s: 'E olhar para o teto', cls: 'oc-op', fn: () => TOY.pec.vai(s, 's') },
      { icon: '🤏', t: `Descer para ${B.fmt(B.price(pecDesce(s, z)))}`, s: 'Com cara de quem perde dinheiro', cls: 'oc-op', fn: () => TOY.pec.vai(s, 'd') },
      { icon: '🎁', t: T(s.br || 'Jogar um brinde'), s: z.b ? 'O brinde já foi' : 'Só funciona uma vez', dis: !!z.b, cls: 'oc-op', fn: () => TOY.pec.vai(s, 'b') },
      { icon: '🤝', t: `Fechar em ${B.fmt(B.price(z.dele))}`, s: 'A oferta que está na mesa', cls: 'oc-go', fn: () => TOY.pec.vai(s, 'f') }] }; },
    vai: (s, a) => {
      const z = pecIni(s), fecha = v => { const q = (v - s.mn) / (s.pr - s.mn), lvl = q >= 0.5 ? 2 : q >= 0.12 ? 1 : 0; D.x.va.preco = B.fmt(B.price(v)); segue(s.r[lvl === 2 ? 0 : lvl === 1 ? 1 : 2], lvl, lvl === 2 ? 'c' : 'm', null, lvl); };
      if (a === 'f') return fecha(z.dele);
      z.n++;
      if (a === 's') { z.pa -= B.chance(0.55) ? 1 : 2; z.dele = Math.min(z.meu, Math.round((z.dele + (z.lim - z.dele) * 0.45) / 5) * 5); z.fala = B.pick(PEC_S); }
      else if (a === 'd') { z.meu = pecDesce(s, z); z.pa -= B.chance(0.3) ? 1 : 0; z.dele = Math.min(z.meu, Math.round((z.dele + (z.lim - z.dele) * 0.6) / 5) * 5); z.fala = B.pick(PEC_D); }
      else { z.b = 1; z.pa += 1; z.lim = Math.min(s.pr, Math.round(z.lim * 1.06)); z.fala = T(s.bf || 'Olhou o brinde como quem não quer nada. Queria.'); }
      if (z.meu <= z.lim && (a === 'd' || z.dele >= z.meu * 0.97)) return fecha(z.meu);
      if (z.pa <= 0) { D.x.va.preco = B.fmt(B.price(z.meu)); return segue(s.r[3] || s.r[2], 0, 'r', null, 0); }
      if (!D.auto) UI().refresh();
    },
    auto: s => { for (let i = 0; i < 6 && D.s.pec !== null; i++) { const k = D.i; TOY.pec.vai(s, B.pick(['s', 'd', 'd', 'b'])); if (D.i !== k || D.fim) return; } if (!D.fim) TOY.pec.vai(s, 'f'); }
  },
  // duas pistas e um palpite
  pis: {
    dica: 'Dá tempo de olhar duas coisas',
    tela: s => { const L = D.s.l || (D.s.l = []), cheio = L.length >= 2; return { html: L.length ? `<div class="oc-pi">${L.map(i => `<p><b>${s.pi[i][0]}</b> ${esc(T(s.pi[i][2]))}</p>`).join('')}</div>` : '', items: cheio ? [{ note: esc(T(s.qu)) }, ...sort(s.o.length, semente()).map((k, i) => op(i, T(s.o[k]), '', () => TOY.pis.vai(s, k)))] : s.pi.map((x, i) => L.includes(i) ? null : { icon: x[0], t: T(x[1]), cls: 'oc-op', fn: () => { L.push(i); UI().refresh(); } }).filter(Boolean) }; },
    vai: (s, k) => { const lvl = k === 0 ? 2 : 0; segue(reage(s.r, lvl), lvl, lvl ? 'c' : 'p', null, lvl); },
    auto: s => TOY.pis.vai(s, mira() ? 0 : 1)
  },
  // mais um passo: chegar perto sem espantar, colher na hora
  pas: {
    tela: s => { const z = D.s, i = z.i || 0; return { html: trilha(s, i, z), items: [
      { icon: s.ai || '👣', t: T(s.av || 'Dar mais um passo'), cls: 'oc-op', fn: () => TOY.pas.vai(s, 'a') },
      { icon: s.ei || '🧘', t: T(s.ep || 'Esperar'), s: z.e >= 2 ? T(s.ef || 'Já esperou o que dava') : '', dis: z.e >= 2, cls: 'oc-op', fn: () => TOY.pas.vai(s, 'e') },
      { icon: s.pi || '✋', t: T(s.pa || 'Parar por aqui'), dis: !i, cls: 'oc-op', fn: () => TOY.pas.vai(s, 'p') }] }; },
    vai: (s, a) => {
      const z = D.s; z.i = z.i || 0; z.e = z.e || 0; z.t = z.t == null ? 0.16 : z.t; z.fala = '';
      if (a === 'e') { z.e++; z.t = Math.max(0.03, z.t - 0.2); z.fala = T(s.ed || 'Os dois respiraram.'); if (!D.auto) UI().refresh(); return; }
      if (a === 'p') return segue(s.r[1], 1, 'c', null, 1);
      if (B.chance(z.t)) return segue(s.r[2], 0, 'p', null, 0);
      z.i++; z.t += 0.17;
      if (z.i >= s.ps.length) return segue(s.r[0], 2, z.e ? 'c' : 'p', null, 2);
      if (!D.auto) UI().refresh();
    },
    auto: s => { let n = 0; while (D && !D.fim && D.c.e[D.i] === s && n++ < 14) { const z = D.s; TOY.pas.vai(s, (z.t || 0.16) > 0.3 && (z.e || 0) < 2 ? 'e' : (z.t || 0) > 0.45 ? 'p' : 'a'); } }
  },
  // montar a frase: começo e fim
  man: {
    tela: s => { const a = D.s.a; return { html: `<div class="oc-man"><small>${esc(T(s.cb || 'EDIÇÃO DE HOJE'))}</small><b>${a == null ? '…' : esc(T(s.a[a][0]))}${a == null ? '' : ' …'}</b></div>`, items: a == null ? s.a.map((x, i) => op(i, T(x[0]) + '…', '', () => { D.s.a = i; UI().refresh(); })) : [...s.b.map((x, i) => op(i, '…' + T(x[0]), '', () => TOY.man.vai(s, a, i))), { icon: '↩️', t: 'Trocar o começo', cls: 'oc-op slim', fn: () => { D.s.a = null; UI().refresh(); } }] }; },
    vai: (s, a, b) => { const x = s.a[a], y = s.b[b], n = x[1] + y[1], lvl = n >= 3 ? 2 : n >= 1 ? 1 : 0; D.x.va.frase = T(x[0]) + ' ' + T(y[0]); segue(reage(s.r, lvl), lvl, y[2] || x[2] || 'c', null, a * 10 + b); },
    auto: s => { const f = L => { const l = mira(); return L.map((x, i) => [x[1], i]).sort((p, q) => q[0] - p[0])[l === 2 ? 0 : l === 1 ? 1 : 2][1]; }; TOY.man.vai(s, f(s.a), f(s.b)); }
  },
  // um de cada vez: gaveta, carimbo, porta
  lot: {
    tela: s => { const i = D.s.i || 0, x = s.it[i]; return { html: `<div class="oc-lot oc-${s.sk || 'gav'}"><small>${i + 1} de ${s.it.length}</small><span>${x[0]}</span><b>${esc(T(x[1]))}</b>${D.s.ca ? `<em>${esc(D.s.ca)}</em>` : ''}</div>${D.s.re ? `<p class="oc-re">${esc(D.s.re)}</p>` : ''}`, items: s.bt.map((b, k) => ({ icon: b[0], t: T(b[1]), cls: 'oc-op', fn: () => TOY.lot.toca(s, k) })) }; },
    toca: (s, k) => { const z = D.s, i = z.i || 0, x = s.it[i], ok = String(x[2]).includes(String(k)); z.ok = (z.ok || 0) + (ok ? 1 : 0); z.js = (z.js || '') + (s.bt[k][2] || ''); z.re = T(ok ? x[3] : x[4]); z.ca = s.bt[k][3] || ''; z.i = i + 1; if (z.i < s.it.length) { if (!D.auto) UI().refresh(); return; } const n = z.ok, t = s.it.length, lvl = n === t ? 2 : n >= t - 1 ? 1 : 0; const j = z.js[z.js.length - 1]; const re = z.re; segue((re ? re + ' ' : '') + reage(s.r, lvl), lvl, j, null, n); },
    auto: s => { const l = mira(); s.it.forEach((x, i) => { const ok = +String(x[2])[0], er = s.bt.findIndex((_, k) => !String(x[2]).includes(String(k))); if (D && !D.fim && D.c.e[D.i] === s) TOY.lot.toca(s, l === 2 || er < 0 ? ok : l === 1 ? (i === 0 ? er : ok) : er); }); }
  },
  // ler a plateia: três números, e o público muda de cara
  pla: {
    tela: s => { const z = plaIni(s); return { html: plateia(z, s), items: s.mv.map((x, i) => z.u.includes(i) ? null : op(i, T(x[0]), '', () => TOY.pla.vai(s, i), { icon: x[4] || 'ABCDEF'[i] })).filter(Boolean) }; },
    vai: (s, i) => { const z = plaIni(s), x = s.mv[i]; z.u.push(i); z.h = B.clamp(z.h + x[1] + B.rand(-5, 5), 4, 98); z.fala = T(x[2]); z.js += x[3] || ''; if (z.u.length < 3) { if (!D.auto) UI().refresh(); return; } const lvl = z.h >= 66 ? 2 : z.h >= 40 ? 1 : 0; segue(z.fala + ' ' + reage(s.r, lvl), lvl, z.js[z.js.length - 1], null, lvl); },
    auto: s => { const l = mira(), L = s.mv.map((x, i) => [x[1], i]).sort((a, b) => b[0] - a[0]).map(x => x[1]); (l === 2 ? L.slice(0, 3) : l === 1 ? [L[0], L[2], L[3]] : L.slice(-3)).filter(i => i != null).forEach(i => { if (D && !D.fim && D.c.e[D.i] === s) TOY.pla.vai(s, i); }); }
  }
};

// ---------- pechincha ----------
const PEC_S = ['Coçou a nuca e olhou para a porta. A porta não ajudou.', 'Fez a conta nos dedos, em voz alta, para você ouvir.', 'Disse que viu mais barato na rua de cima. Ninguém nunca achou a rua de cima.', 'Deu dois passos para ir embora e parou no segundo.', 'Suspirou como quem perdeu um parente distante.'];
const PEC_D = ['Gostou, mas fez questão de não parecer.', 'Repetiu o número baixinho, para ver se cabia na boca.', 'Perguntou se era à vista. Era.', 'Balançou a cabeça de um jeito que já era quase sim.', 'Contou o dinheiro no bolso sem tirar do bolso.'];
const pecIni = s => D.s.pec || (D.s.pec = { meu: s.pr, dele: Math.round(s.pr * 0.55 / 5) * 5, lim: Math.round(s.pr * B.randf(0.74, 0.95)), pa: B.rand(3, 4), n: 0, b: 0, fala: '' });
const pecDesce = (s, z) => Math.max(s.mn, Math.round((z.meu - (s.pr - s.mn) * 0.28) / 5) * 5);
const etiqueta = (s, z) => `<div class="oc-pec"><div class="oc-tag"><small>${esc(T(s.oq))}</small><b>${esc(B.fmt(B.price(z.meu)))}</b></div><div class="oc-of"><span aria-hidden="true">${z.pa >= 4 ? '😀' : z.pa === 3 ? '🙂' : z.pa === 2 ? '😐' : '😤'}</span><small>oferece</small><b>${esc(B.fmt(B.price(z.dele)))}</b></div></div>${z.fala ? `<p class="oc-re">${esc(z.fala)}</p>` : ''}`;

// ---------- plateia ----------
const plaIni = s => D.s.pla || (D.s.pla = { h: s.h || 38, u: [], js: '', fala: '' });
const CARA = [['😴', '🥱', '📱', '😐'], ['😐', '🙂', '📱', '😐'], ['🙂', '😄', '🙂', '👏'], ['😂', '🤩', '👏', '😭']];
const plateia = (z, s) => {
  const n = z.h < 28 ? 0 : z.h < 50 ? 1 : z.h < 74 ? 2 : 3, q = s.pu ? s.nu || 1 : 18, ruido = i => (q < 3 ? 0 : hash('c' + i + z.u.length) % 5 === 0 ? -1 : hash('d' + i + z.u.length) % 6 === 0 ? 1 : 0);
  let t = '';
  for (let i = 0; i < q; i++) { const k = Math.max(0, Math.min(3, n + ruido(i))); t += `<span>${s.pu ? s.pu[k] : CARA[k][hash(i + 'k' + z.u.length) % 4]}</span>`; }
  const como = s.pu ? ['mal', 'indo', 'melhorando', 'ótimo'][n] : ['dormindo', 'distraída', 'gostando', 'de pé'][n];
  return `<div class="oc-pla${s.pu ? ' oc-p' + (q === 1 ? '1' : 'n') : ''}" role="img" aria-label="${s.pu ? 'Como está' : 'Plateia'}: ${como}">${t}</div><div class="oc-ap"><i style="width:${Math.round(z.h)}%"></i></div>${z.fala ? `<p class="oc-re">${esc(z.fala)}</p>` : `<p class="oc-nu">Você tem três jogadas</p>`}`;
};

// ---------- mais um passo ----------
const trilha = (s, i, z) => `<div class="oc-tri" role="img" aria-label="Passo ${i} de ${s.ps.length}"><span class="oc-eu" style="left:${6 + i * (68 / s.ps.length)}%">${s.eu || '🧍'}</span><span class="oc-al">${s.ic}</span>${s.ps.map((_, k) => `<i style="left:${12 + k * (68 / s.ps.length)}%"${k < i ? ' class="on"' : ''}></i>`).join('')}</div><p class="oc-re">${esc(z.fala || T(s.ps[Math.min(i, s.ps.length - 1)]))}</p>`;

// ---------- o ponto ----------
const CORES = ['#f6ead0', '#f1d59a', '#e0ab57', '#b87230', '#5d3417', '#1f1511'];
const panela = (s, i) => { const k = Math.min(CORES.length - 1, Math.round(i / Math.max(1, s.es.length - 1) * (CORES.length - 1))); return `<div class="oc-pan"><svg viewBox="0 0 200 110" role="img" aria-label="${esc(T(s.es[Math.min(i, s.es.length - 1)]))}"><ellipse cx="92" cy="92" rx="70" ry="9" fill="rgba(0,0,0,.12)"/><path d="M150 52h40a6 6 0 0 1 0 12h-40z" fill="#3a3346"/><ellipse cx="92" cy="58" rx="66" ry="34" fill="#3a3346"/><ellipse cx="92" cy="53" rx="57" ry="26" fill="${CORES[k]}"/><ellipse cx="74" cy="46" rx="18" ry="6" fill="#fff" opacity=".22"/>${i > 0 ? `<g fill="none" stroke="#9a93ad" stroke-width="3" stroke-linecap="round" opacity="${0.25 + 0.12 * i}"><path d="M70 22q-6-8 0-16"/><path d="M92 18q-6-8 0-16"/><path d="M114 22q-6-8 0-16"/></g>` : ''}</svg><p class="oc-re">${esc(T(s.es[Math.min(i, s.es.length - 1)]))}</p></div>`; };

// um rosto de poucos traços: olho aberto, fechado, de lado, um só; boca reta, sorriso, riso, choro
const rosto = (x, y, r, pele, o, b, extra) => {
  const e = r * 0.38, ey = y - r * 0.12, tr = 'fill="none" stroke="#2b2333" stroke-width="2.6" stroke-linecap="round"';
  const olho = (cx, k) => (k === 'c' ? `<path d="M${cx - 5} ${ey}q5 4 10 0" ${tr}/>` : k === 'r' ? `<path d="M${cx - 5} ${ey + 2}q5 -6 10 0" ${tr}/>` : `<circle cx="${cx + (k === 'l' ? -3 : k === 'd' ? 3 : 0)}" cy="${ey}" r="3.2" fill="#2b2333"/>`);
  const by = y + r * 0.4, boca = { reta: `<path d="M${x - 7} ${by}h14" ${tr}/>`, sorri: `<path d="M${x - 9} ${by - 2}q9 9 18 0" ${tr}/>`, ri: `<path d="M${x - 11} ${by - 4}h22q-2 14-11 14t-11-14z" fill="#8e2b3a"/>`, chora: `<ellipse cx="${x}" cy="${by + 1}" rx="9" ry="8" fill="#8e2b3a"/>`, triste: `<path d="M${x - 7} ${by + 3}q7 -7 14 0" ${tr}/>`, oh: `<circle cx="${x}" cy="${by}" r="3.6" fill="#8e2b3a"/>` }[b];
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${pele}"/>${extra || ''}${olho(x - e, o[0])}${olho(x + e, o[1] || o[0])}${boca}`;
};
const quadroP = (s, i, cor, d) => `<div class="oc-pan"><svg viewBox="0 0 240 120" role="img" aria-label="${esc(T(s.es[Math.min(i, s.es.length - 1)]))}"><rect width="240" height="120" rx="14" fill="${cor}"/>${d}</svg><p class="oc-re">${esc(T(s.es[Math.min(i, s.es.length - 1)]))}</p></div>`;
const PONTO = {
  // o visor da câmera: ela à esquerda, ele à direita
  visor: (s, i) => {
    const k = Math.min(5, i), ela = [['a', 'reta'], ['d', 'reta'], ['d', 'oh'], ['r', 'ri'], ['a', 'sorri'], ['d', 'reta']][k], ele = [['a', 'reta'], ['c', 'reta'], ['c', 'oh'], ['l', 'sorri'], ['a', 'sorri'], ['l', 'oh']][k];
    return quadroP(s, i, '#5b4a78', `<path d="M58 120q0-34 36-34t36 34z" fill="#d9694f"/><path d="M112 120q0-36 38-36t38 36z" fill="#2f6f73"/>${rosto(94, 58, 28, '#d9a07a', ela[0], ela[1], '<path d="M64 60q-4-36 30-36t30 36q-6-22-30-22t-30 22z" fill="#e9e4ee"/><circle cx="94" cy="20" r="9" fill="#e9e4ee"/>')}${rosto(150, 54, 28, '#b9805a', ele[0], ele[1], '<path d="M121 52q-2-12 4-20M179 52q2-12-4-20" fill="none" stroke="#e9e4ee" stroke-width="7" stroke-linecap="round"/>')}<g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"><path d="M14 30V14h16M210 14h16v16M226 90v16h-16M30 106H14V90"/></g><circle cx="216" cy="24" r="4" fill="#ff5a4e"/>`);
  },
  // o bebê no colo, de madrugada
  berco: (s, i) => {
    const k = Math.min(5, i), c = [['c', 'chora'], ['c', 'triste'], ['c', 'reta'], ['c', 'oh'], ['ac', 'reta'], ['a', 'ri']][k];
    return quadroP(s, i, '#28304f', `<circle cx="206" cy="26" r="12" fill="#ffe9a8"/><circle cx="211" cy="22" r="10" fill="#28304f"/><path d="M48 120q4-44 72-44t72 44z" fill="#8fc7c9"/><path d="M60 104q60-26 120 0" fill="none" stroke="#fff" stroke-width="3" opacity=".5"/>${rosto(120, 58, 34, k === 0 ? '#f0917c' : k === 1 ? '#eda78c' : '#e8b696', c[0], c[1], '<path d="M116 26q-2-10 6-10t3 8" fill="none" stroke="#5a3a26" stroke-width="4" stroke-linecap="round"/>')}${k < 2 ? '<path d="M98 62q-5 9 0 12q5-3 0-12zM142 62q-5 9 0 12q5-3 0-12z" fill="#8fd3ff"/>' : ''}${k === 3 ? '<g fill="#fff" font-family="sans-serif" font-weight="800"><text x="162" y="42" font-size="15">z</text><text x="174" y="30" font-size="11">z</text></g>' : ''}`);
  },
  // três por quatro: ombro na orelha, depois o rosto chega
  retrato: (s, i) => {
    const k = Math.min(5, i), c = [['a', 'reta'], ['d', 'reta'], ['a', 'oh'], ['a', 'sorri'], ['a', 'ri'], ['r', 'ri']][k], o = [92, 88, 94, 98, 98, 100][k], h = ['', 'M118 22q4-10 10-8M126 24q8-6 12 0', '', '', '', ''][k];
    return quadroP(s, i, '#7d8fa8', `<rect x="74" y="4" width="92" height="112" rx="4" fill="#fff"/><path d="M78 8h84v104H78z" fill="#dfeaf2"/><path d="M80 112q0-${112 - o + 6} 40-${112 - o + 6}t40 ${112 - o + 6}z" fill="#5b4b8a"/><path d="M90 60q-6-42 30-42t30 42q2 16-6 22h-48q-8-6-6-22z" fill="#3a2a22"/>${rosto(120, 58, 27, '#c98d66', c[0], c[1], '<path d="M94 52q2-26 26-26t26 26q-12-14-30-14-14 2-22 14z" fill="#3a2a22"/>' + (h ? `<path d="${h}" fill="none" stroke="#3a2a22" stroke-width="3" stroke-linecap="round"/>` : ''))}`);
  },
  // levantando o que tem na despensa
  balanca: (s, i) => {
    const k = Math.min(5, i), w = [22, 30, 42, 54, 66, 80][k], q = w * 0.62, y = 34 - q / 2, c = [['a', 'reta'], ['a', 'sorri'], ['a', 'sorri'], ['r', 'ri'], ['c', 'reta'], ['c', 'oh']][k], cor = ['#8a4a2f', '#e0ab57', '#f6ead0', '#f6ead0', '#aab0b8', '#8c8597'][k];
    return quadroP(s, i, '#cfe6dc', `<rect y="104" width="240" height="16" fill="#b98a55"/><path d="M96 120q0-34 24-34t24 34z" fill="#d9694f"/><path d="M102 98L${120 - w / 2 + 6} 36M138 98L${120 + w / 2 - 6} 36" stroke="#d9a07a" stroke-width="8" stroke-linecap="round"/><rect x="${120 - w / 2}" y="${y}" width="${w}" height="${q}" rx="6" fill="${cor}" stroke="#3a3346" stroke-width="2"/><text x="120" y="39" font-size="13" font-weight="800" text-anchor="middle" font-family="sans-serif" fill="${k < 1 ? '#fff' : '#2b2333'}">${['1', '3', '6', '12', '18', '25'][k]}${k ? ' kg' : ''}</text>${rosto(120, 76, 18, '#d9a07a', c[0], c[1], '<path d="M101 74q-2-20 19-20t19 20q-6-10-19-10t-19 10z" fill="#e9e4ee"/>')}`);
  }
};

// ---------- mapa de três caminhos ----------
const CAM = ['#ff5a4e', '#14a39a', '#4d7cfe'];
const mapa = s => `<div class="oc-map"><svg viewBox="0 0 320 120" role="img" aria-label="Mapa com três caminhos"><rect width="320" height="120" rx="14" fill="var(--bg2)"/><g stroke="var(--line)" stroke-width="2"><path d="M0 30h320M0 62h320M0 94h320M64 0v120M128 0v120M192 0v120M256 0v120"/></g><g fill="none" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M28 62 L292 62" stroke="${CAM[0]}"/><path d="M28 62 L64 30 L128 30 L150 16 L192 30 L256 30 L292 62" stroke="${CAM[1]}"/><path d="M28 62 L64 94 L128 94 L160 106 L192 94 L256 94 L292 62" stroke="${CAM[2]}"/></g><g font-size="13" font-weight="800" text-anchor="middle" fill="#fff"><circle cx="160" cy="62" r="11" fill="${CAM[0]}"/><text x="160" y="67">1</text><circle cx="160" cy="24" r="11" fill="${CAM[1]}"/><text x="160" y="29">2</text><circle cx="160" cy="101" r="11" fill="${CAM[2]}"/><text x="160" y="106">3</text></g><g font-size="22" text-anchor="middle"><text x="24" y="70">${s.ini || '📍'}</text><text x="298" y="70">${s.des || '🏁'}</text></g></svg></div>`;

// ---------- casa com os lugares numerados ----------
const LUG = { telhado: [150, 26], parede: [70, 68], janela: [118, 68], banheiro: [200, 68], piso: [150, 96], alicerce: [92, 112], quintal: [272, 98], quadro: [228, 52], escada: [160, 74], poste: [298, 40] };
const casa = s => `<div class="oc-map"><svg viewBox="0 0 320 128" role="img" aria-label="Desenho da casa com os lugares numerados"><rect width="320" height="128" rx="14" fill="var(--bg2)"/><rect y="104" width="320" height="24" fill="#8a9a52" opacity=".35"/><path d="M34 42 L148 8 L262 42z" fill="#c8492f"/><rect x="46" y="42" width="204" height="60" fill="#f6ead0" stroke="#3a3346" stroke-width="2"/><rect x="46" y="102" width="204" height="8" fill="#8c8597"/><path d="M178 42v60M140 42v60" stroke="#3a3346" stroke-width="1.5" opacity=".5"/><rect x="104" y="56" width="26" height="22" fill="#9fd3e6" stroke="#3a3346" stroke-width="2"/><rect x="60" y="66" width="20" height="36" fill="#7a5c2e"/><path d="M190 90h20v8h-20z" fill="#fff" stroke="#3a3346" stroke-width="2"/><circle cx="288" cy="78" r="16" fill="#5f8a1f"/><path d="M286 90h5v16h-5z" fill="#7a5c2e"/><path d="M58 44l8 14-6 10 9 12" fill="none" stroke="#3a3346" stroke-width="2" opacity=".55"/>${s.it.map((x, i) => { const p = LUG[x[0]] || LUG.parede; return `<circle cx="${p[0]}" cy="${p[1]}" r="12" fill="#1e1b2e"/><text x="${p[0]}" y="${p[1] + 5}" font-size="14" font-weight="800" text-anchor="middle" fill="#fff">${i + 1}</text>`; }).join('')}</svg></div>`;

// ---------- o que a régua mostra ----------
const VIZ = {
  // quantos dedos: o cabelo encurta de verdade
  cabelo: i => { const h = i < 0 ? 62 : [52, 40, 27, 13, 3][Math.min(4, i)], c = '#5a3a26', y = 46 + h; return `<div class="oc-viz"><svg viewBox="0 0 200 130" role="img" aria-label="${i < 0 ? 'Cabelo comprido' : 'Como fica o corte'}"><path d="M56 48 Q54 14 100 12 Q146 14 144 48 L${146 + h / 14} ${y} Q100 ${y + 12} ${54 - h / 14} ${y} Z" fill="${c}"/><rect x="88" y="88" width="24" height="24" rx="8" fill="#d9a07a"/><path d="M52 130 Q56 106 100 106 Q144 106 148 130z" fill="#b8417a"/><ellipse cx="100" cy="62" rx="33" ry="38" fill="#e8b48f"/><path d="M66 52 Q70 24 100 24 Q132 24 134 52 Q118 34 100 36 Q80 36 66 52z" fill="${c}"/><circle cx="87" cy="64" r="3.4" fill="#1e1b2e"/><circle cx="113" cy="64" r="3.4" fill="#1e1b2e"/><path d="${i >= 3 ? 'M88 84 Q100 76 112 84' : i >= 2 ? 'M89 81 L111 81' : 'M88 79 Q100 88 112 79'}" fill="none" stroke="#8a3f33" stroke-width="3" stroke-linecap="round"/>${i < 0 ? '' : `<path d="M20 ${y}h22M158 ${y}h22" stroke="var(--tom)" stroke-width="3" stroke-dasharray="5 4"/><text x="186" y="${y + 6}" font-size="18" text-anchor="middle">✂️</text>`}</svg></div>`; },
  // a prova com a nota em vermelho
  prova: (i, s) => `<div class="oc-prova"><p>${(s.pv || ['', '', '']).map(l => esc(T(l)).replace(/~~(.+?)~~/g, '<s>$1</s>')).join('</p><p>')}</p>${i < 0 ? '<b class="vz">?</b>' : `<b>${esc(s.o[i][5] || '')}</b>`}</div>`,
  // rampa: quanto mais comprida, mais suave
  rampa: i => { const w = i < 0 ? 0 : [34, 92, 176][Math.min(2, i)], x0 = 226 - w; return `<div class="oc-viz"><svg viewBox="0 0 300 120" role="img" aria-label="A entrada da casa, com dois degraus${i < 0 ? '' : ' e a rampa'}"><rect y="100" width="300" height="20" fill="#8a9a52" opacity=".45"/><rect x="226" y="18" width="74" height="82" fill="#f6ead0" stroke="#3a3346" stroke-width="2"/><rect x="246" y="32" width="26" height="40" fill="#7a5c2e"/><path d="M202 100v-14h12v-14h12v28z" fill="#8c8597" stroke="#3a3346" stroke-width="1.5"/>${w ? `<path d="M${x0} 100L226 72v28z" fill="#d9a24a" stroke="#3a3346" stroke-width="2"/>` : ''}<g transform="translate(${w ? Math.max(6, x0 - 40) : 128} 66)"><circle cx="12" cy="24" r="11" fill="none" stroke="#1e1b2e" stroke-width="3"/><circle cx="27" cy="31" r="4" fill="#1e1b2e"/><path d="M6 2v14h16l4 12" fill="none" stroke="#4d7cfe" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9" cy="-6" r="7" fill="#d9a07a"/></g><circle cx="${i === 2 ? 118 : 180}" cy="${i === 2 ? 96 : 94}" r="7" fill="#ff5a4e"/></svg></div>`; },
  // a parede da sala na cor escolhida
  cor: i => { const c = i < 0 ? '#d8d3cb' : ['#f7c948', '#3f8fd2', '#f7f5f0', '#c8333f'][Math.min(3, i)]; return `<div class="oc-viz"><svg viewBox="0 0 300 120" role="img" aria-label="A sala${i < 0 ? ' antes da pintura' : ' na cor escolhida'}"><rect width="300" height="88" rx="8" fill="${c}"/><rect y="88" width="300" height="32" fill="#b98a55"/><rect x="26" y="16" width="62" height="46" fill="#cfeaf7" stroke="#fff" stroke-width="4"/><path d="M57 16v46M26 39h62" stroke="#fff" stroke-width="3"/><path d="M88 16l70 72h-46L26 62z" fill="#fff" opacity=".16"/><path d="M196 62h62v32h-62z" fill="#5b4b8a"/><path d="M188 72h12v24h-12zM254 72h12v24h-12z" fill="#4a3c74"/><rect x="204" y="18" width="40" height="26" fill="#fff" stroke="#7a5c2e" stroke-width="3"/><path d="M130 96h36M136 96v14M160 96v14" stroke="#7a5c2e" stroke-width="4"/></svg></div>`; },
  // a barra da calça
  barra: i => { const y = i < 0 ? 118 : [112, 104, 96, 84, 72][Math.min(4, i)]; return `<div class="oc-viz"><svg viewBox="0 0 200 130" role="img" aria-label="A barra da calça"><path d="M62 0h76l-6 ${y}h-28l-4-70-4 70h-28z" fill="#33405e"/><path d="M68 ${y - 8}h28M104 ${y - 8}h28" stroke="#ffc83d" stroke-width="2.5" stroke-dasharray="4 3"/><path d="M60 122q0-10 10-10h20q6 0 6 12H60zM140 122q0-10-10-10h-20q-6 0-6 12h36z" fill="#1e1b2e"/><path d="M71 ${y}h20v${Math.max(0, 114 - y)}h-20zM109 ${y}h20v${Math.max(0, 114 - y)}h-20z" fill="#e8b48f"/></svg></div>`; }
};

// ======================================================================
// TELA DO DIA
// ======================================================================
const HORA = ['7h10', '8h25', '9h40', '10h15', '11h50', '14h05', '15h30', '16h45', '17h20'];
const cena = () => {
  const c = D.c, F = FAM[c.fa] || FAM.geral, G = B.G, tot = c.e.length, pr = profDe(D.h.j);
  const FF = c.fa === 'geral' ? FAM[pr.f] || F : F;
  const h = c.h || HORA[hash(c.id) % HORA.length];
  return { co: FF.co, cab: `<div class="oc-cab" style="--oc:${FF.co}"><span class="oc-ho">${esc(h)}</span><span class="oc-lu">${esc(B.cap(D.x.lu))}</span><span class="oc-bo" role="img" aria-label="Parte ${Math.min(D.i + 1, tot)} de ${tot}">${c.e.map((_, i) => `<i class="${i < D.i || D.fim ? 'ok' : i === D.i ? 'on' : ''}"></i>`).join('')}</span></div>` };
};
const viewDia = () => {
  if (!vivo()) return null;
  const c = D.c, z = cena();
  if (D.fim) return viewFim(z);
  const s = passo(), toy = TOY[s.k || 'op'], v = toy.tela(s);
  const fala = D.re ? `<p class="oc-an">${esc(D.re)}</p>` : '';
  const cara = c.q && !c.oc ? `<span class="oc-av">${av(Object.assign({ i: c.id, y: D.y }, D.h), D.h.a)}</span>` : `<span class="oc-av oc-em">${c.ic}</span>`;
  const top = `${z.cab}<div class="oc-pap">${D.i === 0 ? cara : ''}<div>${fala}<p>${esc(T(dois(s.p, s))).replace(/\n/g, '</p><p>')}</p></div></div>${v.html || ''}${toy.dica && !(s.k === 'pis' && (D.s.l || []).length >= 2) ? `<p class="oc-di">${esc(toy.dica)}</p>` : ''}`;
  const items = v.items.map(x => (x && x.fn ? Object.assign({}, x, { fn: () => (vivo() ? x.fn() : UI().refresh()) }) : x)); // o dia pode ter acabado com a tela aberta
  if (D.i === 0 && !Object.keys(D.s).some(k => k !== 'l' && k !== 'pec' && k !== 'pla')) items.push({ icon: '🍃', t: 'Deixar o dia correr', s: 'Resolve sozinho, do seu jeito', cls: 'oc-x slim', fn: () => { D.pulou = 1; roda(); } });
  return { title: T(c.t), top, items, mount: b => { const k = D ? D.i + (D.fim || '') : ''; if (b._ock !== k || b._ocd !== D) { b._ock = k; b._ocd = D; b.scrollTop = 0; } } };
};
// resolve os passos que faltam sem perguntar (vida que só passa o ano e o botão "Deixar o dia correr")
const roda = () => { let n = 0; const m = D.auto; D.auto = true; if (D.pulou) D.leve = 1; while (D && !D.fim && n++ < 12) { const s = passo(); D.s = {}; TOY[s.k || 'op'].auto(s); } D.auto = m; if (!m) { if (D.pess) D.pess.m = 1; if (B.save) B.save(); UI().refresh(); } };
const viewFim = z => {
  const f = D.c.f[D.fim], G = B.G, k = jeitoDe(G), p = D.pess;
  const top = `${z.cab}<div class="oc-pap oc-fim">${p ? '' : `<span class="oc-av oc-em">${D.c.ic}</span>`}<div>${D.re ? `<p class="oc-an">${esc(D.re)}</p>` : ''}<p><b>${esc(D.txt)}</b></p></div></div>`
    + (p ? `<div class="oc-nov"><span class="oc-av">${av(p, p.a)}</span><p><b>${esc(p.n)}</b><small>${esc(quemDe(p))}</small><em>${(f.b == null ? 1 : f.b) < 0 ? 'Vai lembrar de você. Você também.' : 'Entrou na lista de quem passou por você.'}</em></p></div>` : '');
  return { title: T(D.c.t), top, items: [
    D.causo ? { icon: '🍖', t: 'Este dia virou causo', s: 'Dá para contar no churrasco, e ele cresce com o tempo', cls: 'slim', fn: () => UI().push(viewCausos) } : null,
    k ? { icon: JEITO[k].ic, t: 'Seu jeito: ' + JEITO[k].n.toLowerCase(), s: JEITO[k].s, cls: 'slim', fn: () => UI().toast(JEITO[k].s, JEITO[k].ic) } : null,
    { icon: '🏠', t: 'Encerrar o dia', cls: 'oc-go', fn: () => { D = null; UI().back(); } }] .filter(Boolean),
    mount: b => { b.scrollTop = 0; } };
};
OC.dia = () => D; OC.viewDia = viewDia;

// ======================================================================
// A TELA DO OFÍCIO: crachá, caso do ano, gente e causos
// ======================================================================
// a farda sai do INSS quando vira reserva: soma de volta
const anosServ = G => Math.floor(((G.flags && G.flags.inssYears) || 0) + (G.ml && G.ml.st === 'reserva' ? G.ml.yrs || 0 : 0));
const cracha = G => {
  const k = jeitoDe(G), s = st(G), pr = G.job ? profDe(G.job.id) : null, F = pr ? FAM[pr.f] : FAM.geral, f = comentario(G);
  let me = ''; try { me = B.avatar(G.me); } catch (e) { }
  const cargo = G.job ? B.jobTitle() : s.fe ? B.g('Aposentado', 'Aposentada') : 'Entre um serviço e outro';
  return `<div class="oc-cr" style="--oc:${F.co}"><span class="oc-fu" aria-hidden="true"></span><div class="oc-c1"><span class="oc-av">${me}</span><div><b>${esc(G.me.first)}</b><small>${esc(cargo)}</small><small class="oc-lug">${esc(pr ? B.cap(pr.lu) : 'Lembranças do serviço')}</small></div></div><div class="oc-je"><small>jeito de trabalhar</small><strong>${k ? JEITO[k].ic + ' ' + JEITO[k].n : 'ainda se formando'}</strong></div>${f ? `<p class="oc-fala">${esc(f.t)} <i>${esc(B.cap(f.q))}</i></p>` : ''}</div>`;
};
const ultima = p => { // a última notícia, curtinha, para a lista
  const G = B.G, e = G.year - p.y;
  if (p.v) return `Última notícia há ${B.anos(Math.max(0, G.year - p.u))}`.replace('há 0 anos', 'este ano');
  return e === 0 ? 'Deste ano' : `Faz ${B.anos(e)}`;
};
const linhaP = p => ({ icon: '🙂', av: avDe(p), t: `${p.n}${idadeDe(p) <= 90 && !foi(p) ? ', ' + idadeDe(p) : ''}`, s: `${B.cap(quemDe(p))} · ${ultima(p).toLowerCase()}`, go: true, fn: () => UI().push(() => viewPessoa(p)) });
const viewPessoa = p => {
  const c = casoDe(p.i), f = c && c.f[p.f], x = cxP(p); if (!f) return null;
  const G = B.G, L = [];
  const bloco = (ano, t) => `<li><b>${ano}</b><p>${esc(t)}</p></li>`;
  L.push(bloco(p.y, fill(f.t, x)));
  for (let k = 1; k <= Math.min(p.v, f.v.length); k++) if (f.v[k - 1]) L.push(bloco(p['y' + k] || p.u, limpa(fill(f.v[k - 1], x))));
  const idade = idadeDe(p);
  return { title: p.n, top: `<div class="oc-pe"><span class="oc-av">${av(p)}</span><div><b>${esc(p.n)}</b><small>${esc(B.cap(quemDe(p)))}</small><small>${foi(p) ? 'Quem conta agora é a família' : idade > 90 ? 'A família ainda manda notícia' : esc(`Hoje com ${idade} anos`)}${p.k ? ' · vocês trocaram telefone' : ''}${p.d ? ' · você pediu desculpa' : ''}</small></div></div><ol class="oc-li">${L.join('')}</ol>`, items: p.v >= f.v.length ? [] : [{ note: G.year - p.y < 5 ? 'Ainda é cedo para saber no que deu.' : 'A história continua por aí. Um dia vocês se cruzam de novo.' }] };
};
const viewOficio = () => {
  const G = B.G, s = st(G), items = [];
  if (podeDia(G)) {
    const h = hoje(G);
    if (h && h.ok) { const c = casoDe(h.i); items.push({ h: 'O dia deste ano' }, { icon: c.ic, t: fill(c.t, cx(c, h)), s: 'Você já viveu este. No ano que vem tem outro.', dis: true }); }
    else if (h) { const c = casoDe(h.i), x = cx(c, Object.assign({ lu: profDe(h.j).lu }, h)), meio = vivo() && D.h === h && D.i > 0 && !D.fim; items.push({ h: 'O dia deste ano' }, { icon: c.ic, t: fill(c.t, x), s: meio ? 'Você parou no meio. Dá para continuar.' : fill(c.ga, x), hot: true, go: true, fn: abreDia }); }
  }
  if (s.fe) items.push({ icon: '🎂', t: 'A sua despedida', s: `${s.fe.y} · ${s.fe.p.length === 1 ? 'uma pessoa apareceu' : s.fe.p.length + ' pessoas apareceram'}`, go: true, fn: () => UI().push(viewFesta) });
  if (B.sys.firma && !G.job) items.push(...B.sys.firma.itemFim(G));
  if (s.p.length) { items.push({ h: 'Quem passou por você', r: String(s.p.length) }); items.push(...s.p.slice().sort((a, b) => (b.k || 0) - (a.k || 0) || b.u - a.u || b.y - a.y).map(linhaP)); }
  else items.push({ h: 'Quem passou por você' }, { empty: 'Ninguém ainda. Todo serviço tem gente do outro lado: encare um dia e veja quem fica.' });
  if (s.c.length) { items.push({ h: 'Causos do serviço' }); items.push(...causoRows()); }
  return { title: 'Um dia de serviço', top: cracha(G), items };
};
OC.view = viewOficio;
const abreDia = () => { const G = B.G, h = podeDia(G) ? hoje(G) : null; if (!h || h.ok) return; if (!(vivo() && D.h === h)) comeca(G, h); UI().push(viewDia); };
OC.abre = abreDia;

// ======================================================================
// CAUSOS: a mesma história, um pouco maior a cada década
// ======================================================================
const causoTxt = (x, k) => { const c = casoDe(x.i), f = c && c.f[x.f]; if (!f || !f.c) return ''; const d = k != null ? k : Math.min(3, Math.floor((B.G.year - x.y) / 10)); return fill(String(f.c).replace(/<([^<>]*)>/g, (_, s) => { const L = s.split('~'); return L[Math.min(L.length - 1, d)]; }), cx(c, Object.assign({ lu: profDe(x.j).lu }, x))); };
OC.causo = causoTxt;
const OUVE = {
  novo: [n => `${n} ouviu até o fim, o que nunca acontece.`, n => `${n} pediu para repetir a parte do meio.`, n => `${n} riu com a boca cheia e quase deu trabalho.`, n => `A mesa inteira parou o garfo no ar. ${n} perguntou se era verdade.`],
  velho: [n => `${n} lembrou que da última vez a história era menor. Ninguém deu ouvidos.`, n => `${n} já sabe de cor e mexeu a boca junto, corrigindo os números.`, n => `${n} fez sinal com a mão de que o tamanho aumentou. Você fingiu que era o vento.`, n => `Quem nunca tinha ouvido adorou. ${n}, que ouve há anos, foi buscar gelo.`]
};
const plateiaDe = () => { const L = B.npcs(['conjuge', 'filho', 'irmao', 'melhoramigo', 'amigo', 'primo', 'cunhado', 'neto', 'tio', 'genro', 'sobrinho']).filter(p => p.age >= 8 && !p.away); return L.length ? B.pick(L) : null; };
const contar = x => {
  const G = B.G, t = causoTxt(x);
  if (!B.limit('oc_causo', 1)) return { t: 'Você já contou um causo este ano. Deixe o povo com saudade.', icon: '🍖' };
  const p = plateiaDe(), n = p ? B.first(p) : 'Um vizinho', d = Math.min(3, Math.floor((G.year - x.y) / 10)), mudou = x.k > 0 && d > (x.d || 0);
  x.k = (x.k || 0) + 1; x.d = d;
  B.stat('hap', B.rand(2, 4)); if (p) B.bond(p, mudou ? 1 : 3);
  return { t: `No churrasco, você contou: “${t}” ${B.freshPick(mudou || x.k > 2 ? 'oc_ouve2' : 'oc_ouve1', mudou || x.k > 2 ? OUVE.velho : OUVE.novo)(n)}`, icon: '🍖', c: 'good', keep: true };
};
const causoRows = () => st().c.slice().sort((a, b) => a.y - b.y).map(x => { const c = casoDe(x.i); if (!c || !c.f[x.f]) return null; return { icon: c.ic, t: fill(c.t, cx(c, x)), s: `De ${x.y} · ${x.k ? `contado ${x.k === 1 ? 'uma vez' : x.k + ' vezes'}` : 'ninguém ouviu ainda'}`, go: true, fn: () => UI().push(() => viewCauso(x)) }; }).filter(Boolean);
const viewCausos = () => ({ title: 'Causos do serviço', items: [{ note: 'Um churrasco por ano. A cada década, a história engorda um pouco.' }, ...causoRows()] });
const viewCauso = x => { const c = casoDe(x.i), d = Math.min(3, Math.floor((B.G.year - x.y) / 10)); return { title: fill(c.t, cx(c, x)), top: `<div class="oc-cau"><small>${['Como foi', 'Dez anos depois', 'Vinte anos depois', 'Trinta anos depois'][d]}</small><p>“${esc(causoTxt(x))}”</p>${d ? `<small>No dia, era assim</small><p class="oc-ant">“${esc(causoTxt(x, 0))}”</p>` : ''}</div>`, items: [{ icon: '🍖', t: 'Contar no churrasco', s: B.used('oc_causo') ? 'Já teve causo este ano' : 'Uma vez por ano', dis: !!B.used('oc_causo') || !!B.G.prison, cls: 'oc-go', fn: () => UI().act(() => contar(x)) }] }; };

// ======================================================================
// AS VOLTAS: 5, 15 e 30 anos depois
// ======================================================================
const MARCO = [5, 15, 30];
const estagio = (p, G) => { const e = G.year - p.y, j = hash(p.n + p.y) % 3; return e >= MARCO[2] + j ? 3 : e >= MARCO[1] + j ? 2 : e >= MARCO[0] + j ? 1 : 0; };
const limpa = t => t.replace(/^[@^]/, '');
const PERTO = ['Na fila da padaria, alguém te chamou pelo nome.', 'No ponto de ônibus, uma pessoa te olhou, hesitou e veio.', 'Bateram na sua porta num sábado de manhã.', 'No corredor do mercado, um carrinho parou na frente do seu.', 'Na sala de espera do dentista, alguém baixou a revista para te olhar melhor.', 'Num casamento de conhecidos, puxaram uma cadeira do seu lado.', 'Na feira, seguraram o seu braço com cuidado.', 'No sinal fechado, o carro do lado abriu o vidro.', 'No elevador, uma pessoa estudou o seu rosto por quatro andares.', 'Na farmácia, alguém atrás de você riu baixinho.', 'Na calçada, uma pessoa atravessou a rua só para falar com você.', 'No banco da praça, alguém perguntou se o lugar estava vago.', 'Na saída do cinema, alguém esperou acenderem a luz para ter certeza de que era você.', 'No posto de gasolina, uma pessoa pendurou a mangueira e veio.', 'Num jogo de bairro, a pessoa da fileira de baixo virou para trás e não virou de volta.', 'Na loja de material de construção, alguém ia te perguntar o preço de uma torneira e parou no meio.', 'No cartório, chamaram o seu nome e duas pessoas levantaram a cabeça.', 'Na porta de uma escola, na hora da saída, alguém acenou por cima das crianças.', 'Na barraca de pastel, esbarraram em você e pediram desculpa antes de olhar.', 'Numa sala de espera com a TV no mudo, alguém leu a legenda em voz alta. Você conhecia a voz.', 'Na rodoviária, puseram uma mala ao lado da sua e ficaram lendo a etiqueta.', 'Na fila do banco, a pessoa de trás disse o seu nome em forma de pergunta.', 'Numa festa de rua, alguém te ofereceu a vez na fila do milho.', 'Na porta do prédio errado, você e outra pessoa tocaram o mesmo interfone.'];
const LONGE = ['Chegou uma mensagem de um número desconhecido.', 'Chegou um áudio de três minutos. Você ouviu inteiro, coisa rara.', 'Um envelope com letra bonita apareceu na sua caixa de correio.', 'Alguém te achou na internet depois de muita busca.', 'O telefone tocou na hora do almoço, e você atendeu sem olhar.', 'Um conhecido de um conhecido te trouxe um recado, dobrado em dois.', 'Deixaram um pacote na sua porta, sem campainha. Tinha o seu nome e um remetente antigo.', 'Marcaram você numa foto. Era de muito tempo atrás, e você estava no canto.'];
const VIAGEM = ['De passagem pela cidade onde você mora agora, alguém te reconheceu na rua.', 'Numa visita à sua terra, uma pessoa parou no meio da calçada e disse o seu nome.', 'Na fila do aeroporto, alguém leu o nome na sua mala e depois olhou para você.', 'Num restaurante com comida da sua terra, a mesa do lado virou inteira.'];
const FONEMA = ['O telefone tocou na hora do almoço, e você atendeu sem olhar.', 'O telefone tocou tarde. Você atendeu com medo, e era coisa boa.', 'Uma ligação de número desconhecido. Você quase não atendeu.', 'O telefone tocou três vezes, parou e tocou de novo. Quem liga assim quer mesmo falar.', 'O telefone tocou com o feijão no fogo. Você atendeu com a colher na mão.'];
const RECADO = ['Chegou uma mensagem de um número desconhecido.', 'Alguém te achou na internet depois de muita busca.', 'Chegou uma coisa para você, com o nome escrito à mão.'];
// quem já trocou telefone com você não liga de número desconhecido
const FONEK = ['O telefone tocou, e o nome na tela te fez sorrir antes de atender.', 'O telefone tocou na hora do almoço. O nome na tela era conhecido.', 'O telefone tocou, e apareceu um número salvo há anos, com o caso anotado do lado.'];
const RECADOK = ['Chegou uma mensagem de um número que você salvou faz tempo.', 'Chegou uma mensagem de um nome conhecido, daqueles que você não apaga da agenda.', 'Chegou uma coisa para você, com uma letra que você já conhecia.'];
// o texto diz como a pessoa apareceu: por telefone, por recado, em carne e osso, ou só dá a notícia
const LIGA = /^Ligou|te ligou|ligou para você/, MANDA = /^Mandou (uma (foto|conta)|foto|outra carta|a (oitava|prancheta)|um (cartão|saleiro|convite|endereço|dedão|pote)|o (apito|áudio))|Mandou (uma )?foto|mandou para você|^Escreveu que /;
const PRES = /(^|[^\wà-ÿ])(na sua frente|foto com você|chamou você|conversa com você|olh(ou|ando|ava|aram)|mostr(ou|ando)|trouxe|trazia|estava|usa(va)? |abriu a|pediu para ver|levantou|apontou|sentou|riu|rindo|ri |entregou|devolveu|reconheceu|provou|gritou|sussurrou|recitou|ofereceu|conferiu|parou|abraç[\wà-ÿ]+|apert[\wà-ÿ]+|chor[\wà-ÿ]+|antes que você|bom-dia|vocês|você (abriu|olhou|disse|respondeu|contou|reconheceu|riu|viu|perguntou|aceitou|provou|comeu|fingiu|ficou|teve|tinha|não)|balançou|cumprimentou|te (olhou|deu|levou|abraçou|puxou|apresentou|parou|mostrou|entregou|ofereceu|serviu)|pôs|tirou|tirando|segur[\wà-ÿ]+|bolso|assobi[\wà-ÿ]+|sem dizer|baixinho|sorri[\wà-ÿ]+|acenou|voltou com|veio|chegou|apareceu|vinha|fez (sinal|questão|um|a|o)|bateu|de mãos|no colo|sorriso)(?![\wà-ÿ])/i;
const modo = t => (LIGA.test(t) ? 'liga' : MANDA.test(t) ? 'manda' : PRES.test(t) ? 'perto' : '');
const cenaDe = (fora, m, cara, k) => {
  if (k && m === 'liga') return B.freshPick('oc_fonek', FONEK);
  if (k && (m === 'manda' || (fora && m !== 'perto' && !cara))) return B.freshPick('oc_recadok', RECADOK);
  if (m === 'liga') return B.freshPick('oc_fonema', FONEMA);
  if (m === 'manda') return B.freshPick('oc_recado', RECADO);
  if (m === 'perto' || cara) return fora ? B.freshPick('oc_viagem', VIAGEM) : B.freshPick('oc_perto', PERTO);
  return fora || B.chance(0.25) ? B.freshPick('oc_longe', LONGE) : B.freshPick('oc_perto', PERTO);
};
// quando a última notícia veio pela família, a pessoa não aparece mais
const foi = p => { const f = fimDe(p), t = p.v && f && f.v ? f.v[p.v - 1] : ''; return !!t && t[0] === '^'; };
const podeVir = (p, G) => {
  const f = fimDe(p); if (!f || !f.v || G.year - p.u < 4 || foi(p)) return 0;
  const k = Math.min(estagio(p, G), f.v.length); if (k <= p.v || !f.v[k - 1]) return 0;
  const t = f.v[k - 1], id = idadeDe(p, G);
  if (id > 88 && t[0] !== '^') return 0;
  if ((t[0] === '@' || t[0] === '^') && G.country !== p.o) return 0;
  return k;
};
const textoVolta = (p, k, G, cara) => { const f = fimDe(p), t = f.v[k - 1], x = cxP(p); if (t[0] === '@' || t[0] === '^') return fill(t.slice(1), x); return `${cenaDe(G.country !== p.o, modo(t), cara, p.k)} Era ${p.n}, ${quemDe(p)}. ${fill(t, x)}`; };
const RESP = ['Você respondeu na hora. Escreveu quatro vezes e mandou a primeira versão.', 'Você respondeu com um áudio comprido, coisa que jurou nunca fazer.', 'Você respondeu na mesma tarde. A resposta da resposta veio antes da janta.'];
const CONTA = ['Você contou a história desde o começo. Fizeram silêncio na parte certa.', 'Você contou como foi. No meio, precisou beber água.', 'Você contou tudo, até a parte em que ninguém tinha reparado. Era a que eles queriam.'];
const CALA = ['Você agradeceu, foi andando e só contou em casa, no domingo.', 'Você guardou para você. No serviço seguinte, fez tudo um pouco mais devagar.', 'Você ficou um tempo olhando para o mesmo lugar. Era uma tristeza com alguma coisa boa dentro.'];
const ABRACO = ['O abraço durou mais do que os dois tinham combinado.', 'Vocês ficaram se olhando com cara de quem procura o rosto antigo dentro do novo.', 'Você disse “imagina” três vezes. Na quarta, a voz falhou.', 'Vocês conversaram em pé por quarenta minutos, com a sacola pesando no braço.', 'Você contou para a casa inteira no jantar. Pediram para passar o arroz.'];
const FONE = ['Vocês trocaram telefone. Na mesma noite chegou um bom-dia, com seis horas de adiantamento.', 'Vocês trocaram telefone e, contra toda a estatística, usaram.', 'Você salvou o número com o nome e o caso do lado, para nunca precisar perguntar.', 'Vocês marcaram um café. Marcaram mesmo, com dia e hora.'];
const SALVA = ['Você salvou o número com o nome e o caso do lado, para nunca precisar perguntar.', 'Você salvou o número. No dia seguinte chegou um bom-dia, com seis horas de adiantamento.', 'Você salvou o número e, contra toda a estatística, usou.'];
const EMDIA = ['Vocês puseram a conversa em dia. O dia acabou antes.', 'Vocês falaram de tudo, menos daquele dia. No fim, falaram daquele dia.', 'Vocês atualizaram a lista: quem casou, quem mudou e quem ainda usa o mesmo sapato.', 'A conversa rendeu tanto que marcaram outra, para terminar.'];
const DESC = ['Você pediu desculpa, com anos de atraso. Foi aceita com um aceno e metade de um sorriso.', 'Você pediu desculpa. “Eu ensaiei tanta resposta para isso”, ouviu de volta, “e agora não quero usar nenhuma.”', 'Você pediu desculpa sem explicar nada. Era só isso que faltava.', 'Você pediu desculpa. Ficou um silêncio, e depois um “tá bom” que valeu.'];
const FINGE = ['Você fez cara de quem não lembrava. Lembrava até da hora.', 'Você disse que tinha compromisso. O compromisso era virar a esquina.', 'Você sorriu, concordou com a cabeça e passou o resto do dia pensando naquilo.'];
const marcaVolta = (p, k, G) => { p.v = k; p.u = G.year; p['y' + k] = G.year; };
const volta = G => {
  const s = st(G), L = s.p.map(p => [p, podeVir(p, G)]).filter(x => x[1]);
  if (!L.length || !B.chance(0.6)) return false;
  const [p, k] = B.pickW(L, x => (x[0].m ? 3 : 1) + x[1] + (x[0].k ? 2 : 0));
  const f = fimDe(p), bom = (f.b == null ? 1 : f.b) >= 0, cena = p.m && G.year - (s.py || -9) >= 3 && G._queue.length < 2, t = textoVolta(p, k, G, cena);
  const depois = `${p.n}, ${B.anos(G.year - p.y)} depois`, m = modo(f.v[k - 1]), saiu = f.v[k - 1][0] === '^', longe = m === 'liga' || m === 'manda';
  marcaVolta(p, k, G); s.ly = G.year;
  // só quem você atendeu de verdade ganha a cena inteira, e no máximo uma a cada três anos; o resto é uma linha no diário
  if (cena) {
    s.py = G.year;
    const fala = r => { anota(t, bom ? 'good' : '', depois); return { t: r, nolog: true, c: bom ? 'good' : '' }; };
    B.popup({ icon: '👋', av: avDe(p), title: depois, text: t, choices: saiu ? [
      { t: 'Contar como foi naquele dia', fx: () => { B.stat('hap', 4); return fala(B.freshPick('oc_conta', CONTA)); } },
      { t: 'Guardar para você', fx: () => { B.stat('hap', 2); return fala(B.freshPick('oc_cala', CALA)); } }
    ] : bom ? [
      longe ? { t: 'Responder na hora', fx: () => { B.stat('hap', 5); return fala(m === 'liga' ? 'Vocês falaram até a comida esfriar. Você esquentou e contou para a mesa.' : B.freshPick('oc_resp', RESP)); } } : { t: 'Dar um abraço', fx: () => { B.stat('hap', 5); return fala(B.freshPick('oc_abraco', ABRACO)); } },
      { t: p.k ? 'Pôr a conversa em dia' : longe ? 'Salvar o número' : 'Trocar telefone', fx: () => { B.stat('hap', 4); if (p.k) return fala(B.freshPick('oc_emdia', EMDIA)); p.k = 1; return fala(longe ? B.freshPick('oc_salva', SALVA) : B.freshPick('oc_fone', FONE)); } }
    ] : [
      { t: 'Pedir desculpa', fx: () => { p.d = 1; B.stat('karma', 2); B.stat('hap', 2); return fala(B.freshPick('oc_desc', DESC)); } },
      { t: 'Fingir que não lembra', fx: () => { B.stat('hap', -2); return fala(B.freshPick('oc_finge', FINGE)); } }
    ] });
  } else { B.stat('hap', bom ? 2 : -1); anota(t, bom ? 'good' : '', depois); }
  return true;
};
// herdeiro: alguém procura a família de quem já foi
const voltaHeranca = G => {
  const s = st(G), L = Array.isArray(s.he) ? s.he : []; if (!L.length || G.me.age < 8 || !B.chance(0.28)) return false;
  const p = L.shift(); if (!L.length) delete s.he; const f = fimDe(p); if (!f || idadeDe(p, G) > 90) return false;
  s.ly = G.year; B.stat('hap', 3);
  const nome = s.hn || 'quem veio antes', x = cxP(p);
  anota(`${cenaDe(G.country !== p.o, 'perto')} Era ${p.n}, que ${nome} conheceu no trabalho em ${p.y}: ${quemDe(p)}. ` + B.freshPick('oc_her', [`Soube tarde demais. Deixou com você ${f.l ? fill(f.l, x) : 'um abraço'} e a história inteira, contada em pé.`, `Perguntou se você era da família. Quando você disse que sim, te entregou ${f.l ? fill(f.l, x) : 'um abraço'} e ficou sem jeito.`, `Queria agradecer e chegou atrasad${p.g === 'f' ? 'a' : 'o'}. Agradeceu a você e te deu ${f.l ? fill(f.l, x) : 'um abraço'}. Você voltou para casa sem saber onde pôr.`].map((t, i) => (!p.v || i === 1 ? t : i ? `Já tinha agradecido em vida, disse, e ainda achava pouco. Te deu ${f.l ? fill(f.l, x) : 'um abraço'}, e você voltou para casa sem saber onde pôr.` : `Deixou com você ${f.l ? fill(f.l, x) : 'um abraço'} e a história inteira, contada em pé.`))), 'good', '');
  return true;
};

// ======================================================================
// DESPEDIDA: quem você atendeu aparece no dia da aposentadoria
// ======================================================================
const TITF = 'Tem gente na porta';
const chaveP = p => p.i + ':' + p.y;
const achaP = k => st().p.find(p => chaveP(p) === k) || null;
const convida = G => {
  const L = st(G).p.filter(p => { const f = fimDe(p); return f && f.q && !foi(p) && idadeDe(p, G) >= 6 && idadeDe(p, G) <= 92; });
  const nota = p => (p.k ? 5 : 0) + (p.d ? 3 : 0) + (p.m ? 2 : 0) + p.v + Math.min(3, (G.year - p.y) / 10) + (hash(p.n) % 10) / 10;
  const bons = L.filter(p => (fimDe(p).b == null ? 1 : fimDe(p).b) >= 0).sort((a, b) => nota(b) - nota(a)), maus = L.filter(p => fimDe(p).b < 0).sort((a, b) => nota(b) - nota(a));
  // um que você deixou na mão também vem: é a parte da festa que ninguém esquece
  const out = bons.slice(0, maus.length ? 4 : 5).concat(maus.slice(0, 1));
  return out.sort((a, b) => a.y - b.y);
};
const ABRE = [
  (n, onde) => `Depois de ${n}, compraram um bolo com o seu nome escrito errado. Na hora do discurso, a porta abriu.`,
  (n, onde) => `Foram ${n}. O discurso da casa durou dois minutos e tinha um erro de português. Aí começou a chegar gente.`,
  (n, onde) => `${B.cap(n)} de serviço cabem numa caixa de papelão. Você já estava com ela na mão quando bateram na porta.`
];
const ABRE_CASA = [n => `A aposentadoria saiu numa terça. Na quarta, sem aviso, a sua calçada encheu.`, n => `Você achou que o último dia ia passar batido. Aí a campainha tocou, e não parou mais.`];
const FECHA = ['O bolo não deu para todo mundo. Quem ficou sem ganhou o segundo abraço.', 'Na hora da foto, as duas famílias se misturaram. Ficou uma foto boa.', 'Você tinha preparado umas frases. Usou nenhuma.', 'Alguém perguntou quem organizou. Ninguém tinha organizado.'];
const despedida = (G, jobId) => {
  const s = st(G); if (s.fe) return false;
  const L = convida(G); if (!L.length) return false;
  const n = anosServ(G) >= 2 ? B.anos(anosServ(G)) : 'tanto tempo', casa = !jobId;
  s.fe = { y: G.year, a: G.me.age, j: jobId || null, p: L.map(chaveP), ab: casa ? 10 + B.rand(0, ABRE_CASA.length - 1) : B.rand(0, ABRE.length - 1), fc: B.rand(0, FECHA.length - 1), n };
  B.memory(L.length === 1 ? `Na despedida do trabalho, ${L[0].n} apareceu` : `Na despedida do trabalho, apareceu gente de décadas atrás`, '🎂');
  G._queue.push({ icon: '🎂', title: TITF, html: htmlFesta(G), choices: [
    { t: 'Agradecer, sem conseguir terminar a frase', fx: () => { B.stat('hap', 14); return fimFesta(L, 'Você começou a agradecer por ordem de chegada e parou em ' + L[0].n + '. O resto da frase ninguém ouviu, e todo mundo entendeu.'); } },
    s.c.length ? { t: 'Contar um causo', fx: () => { B.stat('hap', 14); const x = s.c.slice().sort((a, b) => a.y - b.y)[0]; x.k = (x.k || 0) + 1; return fimFesta(L, `Você pediu a palavra e contou: “${causoTxt(x)}” Quem estava lá no dia não corrigiu nada.`); } } : { t: 'Perguntar de cada um', fx: () => { B.stat('hap', 14); return fimFesta(L, 'Você perguntou de cada um: dos filhos, do joelho, da obra que não acabava. A festa durou mais que o expediente.'); } }
  ] });
  return true;
};
const fimFesta = (L, r) => { const nm = L.map(p => p.n), lista2 = nm.length > 1 ? nm.slice(0, -1).join(', ') + ' e ' + nm[nm.length - 1] : nm[0]; anota(B.freshPick('of_fim', [`No seu último dia de trabalho, ${nm.length > 1 ? 'apareceram' : 'apareceu'} ${lista2}: gente que passou por você no serviço e não esqueceu.`, `Último dia de trabalho. Na saída, ${nm.length > 1 ? 'esperavam' : 'esperava'} por você ${lista2}, que um dia ${nm.length > 1 ? 'passaram' : 'passou'} pelo seu serviço.`, `No último dia, você já ia apagar a luz quando ${nm.length > 1 ? 'chegaram' : 'chegou'} ${lista2}, com a lembrança de um dia do seu serviço que você tinha esquecido.`, `Trabalhar acabou numa sexta. ${lista2} ${nm.length > 1 ? 'vieram' : 'veio'} se despedir, e a despedida durou mais que o expediente.`]), 'good big', ''); return { t: r, nolog: true, c: 'good' }; };
const gente = (G, L, morte) => `<ul class="oc-ge">${L.map(p => { const f = fimDe(p), x = cxP(p), id = idadeDe(p, G); return `<li><span class="oc-av">${av(p, id)}</span><div><b>${esc(p.n)}, ${id}</b><small>${esc(quemDe(p))}, em ${p.y}</small><p>${morte ? esc(morte(p, f, x)) : `“${esc(fill(f.q, x))}”${p.d ? ' <i>E a desculpa foi aceita.</i>' : ''}`}</p></div></li>`; }).join('')}</ul>`;
const htmlFesta = G => { const s = st(G), fe = s.fe, L = fe.p.map(achaP).filter(Boolean), ab = fe.ab >= 10 ? ABRE_CASA[fe.ab - 10](fe.n) : ABRE[fe.ab](fe.n); return `<div class="oc-fes"><p>${esc(ab)}</p>${gente(Object.assign({}, G, { year: fe.y }), L)}<p>${esc(FECHA[fe.fc])}</p></div>`; };
const viewFesta = () => ({ title: 'A sua despedida', top: `<div class="oc-pap">${htmlFesta(B.G)}</div>`, items: [] });
OC.htmlFesta = htmlFesta;
if (C && C.retire) {
  const r0 = C.retire;
  C.retire = function () {
    const G = B.G, id = G && G.job ? G.job.id : null, r = r0.apply(this, arguments);
    try { if (G && !G.dead && G.flags.retired) despedida(G, id); } catch (e) { console.error('oc retire', e); }
    return r;
  };
}

// ======================================================================
// VELÓRIO
// ======================================================================
const velorio = G => {
  const s = G.oc && Array.isArray(G.oc.p) ? st(G) : null; if (!s || !s.p.length) return '';
  const fe = s.fe ? s.fe.p : [], nota = p => (p.k ? 5 : 0) + (p.m ? 2 : 0) + p.v + (fe.includes(chaveP(p)) ? -2.5 : 0) + (hash(p.n) % 10) / 10;
  const L = s.p.filter(p => { const f = fimDe(p); return f && f.l && !foi(p) && (f.b == null ? 1 : f.b) >= 0 && idadeDe(p, G) <= 92 && idadeDe(p, G) >= 5; }).sort((a, b) => nota(b) - nota(a)).slice(0, 4).sort((a, b) => a.y - b.y);
  const c = s.c.slice().sort((a, b) => (b.k || 0) - (a.k || 0) || a.y - b.y)[0];
  if (!L.length && !c) return '';
  const JEI = [(o) => `Deixou ${o} do lado das flores e não explicou.`, (o) => `Trouxe ${o}. Quem perguntou ouviu a história inteira.`, (o) => `Pôs ${o} na mesa do café e ficou por perto, tomando conta.`, (o) => `Chegou cedo, com ${o} na mão, e foi das últimas pessoas a sair.`];
  const h0 = hash(G.me.first + G.year);
  const conta = c ? causoTxt(Object.assign({}, c), 3) : '';
  return `<div class="oc-ve"><h3>🧰 Gente do serviço</h3>${L.length ? `<p>${L.length === 1 ? 'Uma pessoa desconhecida da família ficou até o fim.' : 'Apareceu gente nova para a família inteira.'}</p>${gente(G, L, (p, f, x) => JEI[(h0 + L.indexOf(p)) % JEI.length](fill(f.l, x)))}` : ''}${conta ? `<p>Alguém lembrou do causo, do jeito que você contava: <i>“${esc(conta)}”</i></p>` : ''}</div>`;
};
B.DEATH.push({ id: 'oficio', order: 26, html: G => { try { return velorio(G); } catch (e) { console.error('oc velorio', e); return ''; } } });

// ======================================================================
// O ANO
// ======================================================================
const rodaAuto = G => {
  const s = st(G); if (!podeDia(G) || (s.h && s.h.y === G.year && s.h.ok) || s.ly === G.year) return;
  const h = hoje(G); if (!h || h.ok) return;
  comeca(G, h, true); roda(); D = null;
};
B.on('year', G => {
  if (!G || G.dead || !G.me) return;
  if (!G.job && !G.oc) return;
  const s = st(G); D = null;
  if (G.prison || B.away()) return;
  // a despedida que não passou pelo pedido de aposentadoria (reserva militar, por exemplo)
  if (!s.fe && s.p.length && !G.job && ((G.flags.retired) || (G.ml && G.ml.st === 'reserva')) && G.me.age >= 45) { if (despedida(G, (G.jobsHad || []).slice(-1)[0] || null)) { s.ly = G.year; return; } }
  if (voltaHeranca(G) || volta(G)) return;
  const velho = s.c.find(x => G.year - x.y >= 8);
  if (velho && G.me.age >= 28 && B.chance(0.06)) { B.cor({ k: 'oc_causo:' + velho.i + Math.floor((G.year - velho.y) / 10), p: 2, fn: () => { if (s.ly === G.year) return null; const x = B.pick(s.c.filter(z => G.year - z.y >= 8)); if (!x) return null; s.ly = G.year; x.k = (x.k || 0) + 1; x.d = Math.min(3, Math.floor((G.year - x.y) / 10)); return { t: `No almoço de domingo, você contou de novo: “${causoTxt(x)}”`, c: '' }; } }); return; }
  if (podeDia(G) && B.chance(0.5)) B.cor({ k: 'oc:' + ((hoje(G) || {}).i || ''), p: 4, fn: () => { rodaAuto(G); } });
}, 46);
B.on('newLife', (G, legado, old) => {
  D = null;
  if (!legado || !old || !old.oc || !Array.isArray(old.oc.p)) return;
  const L = old.oc.p.filter(p => { const f = fimDe(p); return f && f.l && !foi(p) && (f.b == null ? 1 : f.b) >= 0 && p.a + (old.year - p.y) <= 78; }).sort((a, b) => ((b.k || 0) * 5 + (b.m || 0) * 2 + b.v) - ((a.k || 0) * 5 + (a.m || 0) * 2 + a.v)).slice(0, 2);
  if (L.length) { const s = st(G); s.he = L.map(p => ({ i: p.i, f: p.f, n: p.n, g: p.g, a: p.a, y: p.y, t: p.t, o: p.o, v: p.v })); s.hn = old.me.first; }
});

// ======================================================================
// MENUS
// ======================================================================
const resumo = G => { const s = st(G), k = jeitoDe(G); return [k ? 'Seu jeito: ' + JEITO[k].n.toLowerCase() : '', s.p.length ? (s.p.length === 1 ? 'uma pessoa guardada' : s.p.length + ' pessoas guardadas') : ''].filter(Boolean).join(' · ') || 'Gente e causos do trabalho'; };
B.addMenu('career', { id: 'oc_dia', order: 40, min: 14, item: G => {
  if (!podeDia(G)) return G.oc && st(G).p.length && !G.royal ? { icon: '🧰', t: 'Gente do serviço', s: resumo(G), go: true, busca: 'caso ajudou trabalho lembranca causo', fn: () => UI().push(viewOficio) } : null;
  const h = hoje(G); if (!h) return null;
  const c = casoDe(h.i);
  return { icon: h.ok ? '🧰' : c.ic, t: 'Um dia de serviço', s: h.ok ? resumo(G) : fill(c.ga, cx(c, Object.assign({ lu: profDe(h.j).lu }, h))), go: true, busca: 'caso profissao plantao atendimento oficio jeito causo pessoas ajudou', fn: () => UI().push(viewOficio) };
} });
B.addMenu('me', { id: 'oc_gente', order: 57, min: 14, prison: true, cond: G => !!G.oc && ((G.oc.p || []).length > 0 || (G.oc.c || []).length > 0), item: G => ({ icon: '🧰', t: 'Gente do serviço', s: resumo(G), go: true, fn: () => UI().push(viewOficio) }) });

// ======================================================================
// ESTILO
// ======================================================================
B.css(`
.oc-av{display:block;border-radius:50%;background:var(--bg2);overflow:hidden;flex:none}.oc-av .av{width:100%;height:100%;display:block}
.oc-cab{display:flex;align-items:center;gap:8px;background:var(--oc);color:#fff;border-radius:16px 16px 0 0;padding:8px 14px;font:600 14px var(--f-t);margin-top:4px}
.oc-ho{background:rgba(0,0,0,.24);border-radius:8px;padding:1px 8px}.oc-lu{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.oc-bo{display:flex;gap:5px}.oc-bo i{width:9px;height:9px;border-radius:50%;border:2px solid #fff}.oc-bo i.ok{background:#fff}.oc-bo i.on{background:var(--sun);border-color:var(--sun)}
.oc-pap{display:flex;gap:12px;align-items:flex-start;background:var(--card);border:1px solid var(--line);border-top:0;border-radius:0 0 16px 16px;padding:14px;margin-bottom:10px}
.oc-pap>div{flex:1}.oc-pap p{margin:0 0 6px;font-size:16px;line-height:1.45}.oc-pap p:last-child{margin:0}
.oc-pap>.oc-av{width:62px;height:62px}.oc-em{display:grid;place-items:center;font-size:32px}
.oc-an{color:var(--tx2);font-weight:700;padding-bottom:8px;border-bottom:1px dashed var(--line);margin-bottom:9px!important}
.oc-di,.oc-nu{margin:2px 4px 8px;font:600 14px var(--f-t);color:var(--tx2);text-align:center}
.oc-re{margin:6px 4px 10px;font-weight:700;font-size:15px;text-align:center;line-height:1.35}
.row.oc-op .ri{font:600 18px var(--f-t);color:var(--tx)}.row.oc-op .rt b{font-weight:700;font-size:15px;line-height:1.3}
.row.oc-op.hot{border-color:var(--teal);background:color-mix(in srgb,var(--teal) 10%,var(--card))}.row.oc-op .rr{color:var(--good);font-size:16px}
.row.oc-go{background:light-dark(var(--ink),var(--tom-d));color:#fff;border-color:light-dark(var(--ink),var(--tom-d))}.row.oc-go .ri{background:rgba(255,255,255,.14)}.row.oc-go .rt small{color:light-dark(rgba(255,255,255,.72),#fff)}
.row.oc-x{background:none;border-style:dashed;margin-top:12px}.row.oc-op.slim,.row.oc-x{min-height:48px;padding:6px 10px}.row.oc-op.slim .ri,.row.oc-x .ri{width:34px;height:34px;font-size:16px;border-radius:10px}
.row.oc-dp .rt b{font-weight:600;font-style:italic}.row.oc-pl{border-radius:4px;margin-bottom:-1px}.row.oc-pl .ri{background:none;color:var(--tx2);font-size:13px;border-right:1px solid var(--line);border-radius:0}.row.oc-pl .rr{color:var(--tx);font-variant-numeric:tabular-nums}
.oc-map svg,.oc-viz svg,.oc-pan svg{display:block;width:100%;height:auto;max-height:180px}.oc-map,.oc-viz{margin-bottom:10px}.oc-viz{background:var(--bg2);border-radius:14px;padding:6px}
.oc-pan svg{max-height:130px}
.oc-tri{position:relative;height:76px;border-radius:14px;background:linear-gradient(var(--bg2) 62%,color-mix(in srgb,#8a9a52 40%,var(--bg2)) 62%);margin-bottom:4px;overflow:hidden}
.oc-tri span{position:absolute;bottom:14px;font-size:32px;line-height:1;transition:left .35s}.oc-al{right:5%;font-size:40px!important}.oc-tri i{position:absolute;bottom:8px;width:9px;height:5px;border-radius:50%;background:rgba(0,0,0,.16)}.oc-tri i.on{background:var(--ink)}
.oc-pec{display:flex;gap:10px;align-items:stretch;margin-bottom:6px}.oc-tag{flex:1.2;background:var(--sun);color:var(--ink);border-radius:8px 18px 18px 8px;padding:10px 14px;position:relative}.oc-tag::after{content:"";position:absolute;right:9px;top:9px;width:9px;height:9px;border-radius:50%;background:var(--bg)}
.oc-tag small,.oc-of small{display:block;font-weight:700;font-size:12.5px;line-height:1.2;padding-right:12px}.oc-tag b,.oc-of b{font:600 21px/1.2 var(--f-t)}.oc-of{flex:1;background:var(--bg2);border-radius:16px;padding:8px 10px;text-align:center}.oc-of span{font-size:24px;line-height:1}.oc-of small{padding:0;color:var(--tx2)}
.oc-pi p{background:color-mix(in srgb,var(--sun) 22%,var(--card));border-left:4px solid var(--sun-d);border-radius:4px 12px 12px 4px;margin:0 0 7px;padding:8px 12px;font-weight:700;font-size:15px;line-height:1.35}
.oc-man{background:#f7f1e3;color:#1e1b2e;border:1px solid #d9cfb8;border-top:6px double #1e1b2e;padding:10px 14px 12px;margin-bottom:10px;text-align:center}.oc-man small{display:block;font-weight:800;font-size:11px;letter-spacing:1.5px;border-bottom:1px solid #1e1b2e;padding-bottom:3px;margin-bottom:7px}.oc-man b{font:600 21px/1.2 var(--f-t)}
.oc-lot{position:relative;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 16px 14px;text-align:center;margin-bottom:8px;box-shadow:0 4px 0 var(--line)}.oc-lot small{display:block;color:var(--tx2);font-weight:700;font-size:12px}.oc-lot span{font-size:34px;line-height:1.2;display:block}.oc-lot b{font-size:15.5px;line-height:1.35;display:block}
.oc-car{border-radius:3px;background:#fbf8ef;color:#1e1b2e}.oc-car small{color:#6c6879}.oc-lot em{position:absolute;right:8px;top:8px;font:600 14px var(--f-t);font-style:normal;text-transform:uppercase;color:var(--tom);border:3px solid var(--tom);border-radius:6px;padding:0 6px;transform:rotate(-9deg);opacity:.75}
.oc-pla{display:grid;grid-template-columns:repeat(9,1fr);gap:3px;background:var(--plum);border-radius:14px;padding:10px 8px;font-size:21px;text-align:center;line-height:1.35}.oc-pla.oc-p1,.oc-pla.oc-pn{display:flex;justify-content:center;gap:10px;font-size:34px;padding:12px 8px}.oc-pla.oc-p1{font-size:58px;line-height:1.2}.oc-ap{height:8px;border-radius:9px;background:var(--line);margin:8px 2px 4px;overflow:hidden}.oc-ap i{display:block;height:100%;background:var(--sun);transition:width .3s}
.oc-prova{position:relative;background:repeating-linear-gradient(#fffdf6 0 25px,#cfe0ee 25px 26px);color:#26306b;border-radius:4px;padding:6px 84px 8px 16px;margin-bottom:10px;border:1px solid #d9cfb8;min-height:86px}.oc-prova p{margin:0;font:600 14.5px/26px var(--f-b)}.oc-prova b{position:absolute;right:12px;top:16px;width:58px;height:58px;border:3px solid #d4362b;border-radius:50%;display:grid;place-items:center;color:#d4362b;font:600 21px var(--f-t);transform:rotate(-8deg)}.oc-prova b.vz{border-style:dashed;opacity:.5}
.oc-nov{display:flex;gap:12px;align-items:center;background:color-mix(in srgb,var(--sun) 24%,var(--card));border:2px solid var(--sun-d);border-radius:16px;padding:10px 12px;margin-bottom:12px}.oc-nov .oc-av{width:58px;height:58px}.oc-nov p{margin:0;line-height:1.3}.oc-nov b{font:600 18px var(--f-t);display:block}.oc-nov small,.oc-nov em{display:block;font-size:13.5px;font-style:normal;font-weight:700}.oc-nov small{color:var(--tx2)}
.oc-cr{position:relative;background:var(--card);border:1px solid var(--line);border-top:10px solid var(--oc);border-radius:16px;padding:16px 14px 12px;margin:12px 0 6px;box-shadow:0 5px 0 var(--line)}.oc-fu{position:absolute;top:-6px;left:50%;width:44px;height:9px;margin-left:-22px;border-radius:9px;background:var(--bg);box-shadow:inset 0 1px 2px rgba(0,0,0,.35)}
.oc-c1{display:flex;gap:12px;align-items:center}.oc-c1 .oc-av{width:70px;height:70px;border-radius:12px}.oc-c1 b{display:block;font:600 21px/1.15 var(--f-t)}.oc-c1 small{display:block;font-weight:700;line-height:1.3}.oc-lug{color:var(--tx2)}
.oc-je{margin-top:12px;padding-top:9px;border-top:1px dashed var(--line);display:flex;justify-content:space-between;align-items:center;gap:8px}.oc-je small{color:var(--tx2);font-weight:700}.oc-je strong{font:600 17px var(--f-t);color:light-dark(var(--oc),var(--sun));filter:saturate(1.1)}
.oc-fala{margin:9px 0 0;font-size:14.5px;line-height:1.4}.oc-fala i{color:var(--tx2);font-style:normal;font-weight:700;white-space:nowrap}
.oc-pe{display:flex;gap:14px;align-items:center;padding:8px 4px 12px}.oc-pe .oc-av{width:84px;height:84px}.oc-pe b{display:block;font:600 22px/1.2 var(--f-t)}.oc-pe small{display:block;color:var(--tx2);font-weight:700;font-size:14px;line-height:1.35}
.oc-li{list-style:none;margin:0;padding:0 0 0 14px;border-left:3px solid var(--sun-d)}.oc-li li{position:relative;margin:0 0 14px;padding-left:6px}.oc-li li::before{content:"";position:absolute;left:-22px;top:5px;width:12px;height:12px;border-radius:50%;background:var(--sun);border:3px solid var(--ink);box-sizing:border-box}.oc-li b{font:600 15px var(--f-t);color:var(--tx2)}.oc-li p{margin:2px 0 0;font-size:15.5px;line-height:1.45}
.oc-cau{background:var(--bg2);border-radius:16px;padding:14px 16px;margin:6px 0 12px}.oc-cau small{color:var(--tx2);font-weight:800;font-size:13px}.oc-cau p{margin:4px 0 12px;font-size:17px;line-height:1.45;font-weight:700}.oc-cau .oc-ant{font-size:14.5px;font-weight:600;color:var(--tx2);margin-bottom:0}
.oc-fes{text-align:left}.oc-fes>p{margin:0 0 10px;font-size:15.5px;line-height:1.45}.oc-fes>p:last-child{margin:4px 0 0;font-weight:700}
.oc-ge{list-style:none;margin:0 0 8px;padding:0}.oc-ge li{display:flex;gap:10px;padding:9px 0;border-top:1px solid var(--line)}.oc-ge .oc-av{width:48px;height:48px}.oc-ge b{display:block;font:600 16px/1.2 var(--f-t)}.oc-ge small{display:block;color:var(--tx2);font-weight:700;font-size:12.5px;line-height:1.3}.oc-ge p{margin:3px 0 0;font-size:14.5px;line-height:1.4}.oc-ge i{font-style:normal;color:var(--good);font-weight:700}
.dx-oficio{width:100%;max-width:420px;margin:4px 0 14px}.oc-ve{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);border-radius:18px;padding:14px;text-align:left;color:#fff}.oc-ve h3{font:600 20px/1.15 var(--f-t);color:var(--sun);margin:0 0 6px;text-align:center}.oc-ve p{margin:0 0 6px;font-size:14.5px;line-height:1.45}.oc-ve .oc-ge li{border-color:rgba(255,255,255,.12)}.oc-ve small{color:rgba(255,255,255,.66)}.oc-ve i{color:inherit}
`);
})();
