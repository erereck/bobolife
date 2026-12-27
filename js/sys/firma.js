/* BoboLife — firma: a vida de quem tem um emprego comum. Gente e lugar no trabalho, a papelada numa linha só,
   metas que dá para cumprir e a gaveta do último dia, com um objeto para cada coisa que aconteceu ali.
   Prefixo fm_, estado G.fm. Carrega depois de work, goals, trampo, financas, emprego, diario, oficio e descoberta.
   Nada aqui mexe em dinheiro. O sorteio é próprio (semSorte): as outras contas do ano saem iguais com ou sem o pacote. */
'use strict';
(function () {
const B = window.B, C = B.sys && B.sys.career;
if (!C) return;
const FM = B.sys.firma = {};
const UI = () => B.ui;
const esc = B.esc, cap = B.cap, R$ = v => B.fmt(v), P = v => B.price(v);
const gp = (p, m, f) => (p && p.g === 'f' ? f : m);
const lista = a => (a.length > 1 ? a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1] : a[0] || '');
const hash = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };

// ======================================================================
// ESTADO
// r: semente · s: emprego atual · y0: ano em que entrou · ob: objetos guardados [{k, y, n?, g?, v?}] · ar: histórias em andamento {id: [passo, ano, dados]}
// u: cenas avulsas já vistas nesta firma · cf: firmas anteriores [{n, a, id, y0, y1, o}] · ap: apelido · es: quem chegou como novato
// ult: a última gaveta esvaziada · pp: papéis dos últimos anos · fg: último marco do FGTS · he: objeto herdado
// ======================================================================
const st = G => {
  const s = G.fm && typeof G.fm === 'object' ? G.fm : (G.fm = {});
  if (!(s.r >= 0)) s.r = hash((G.me && G.me.first) + ':' + G.year + ':' + (G.me && G.me.age));
  if (!Array.isArray(s.ob)) s.ob = [];
  if (!s.ar || typeof s.ar !== 'object') s.ar = {};
  if (!Array.isArray(s.u)) s.u = [];
  if (!Array.isArray(s.cf)) s.cf = [];
  if (!Array.isArray(s.pp)) s.pp = [];
  return s;
};
FM.st = st;
// sorteio próprio: enquanto roda, Math.random sai da semente guardada em G.fm.r
let dentro = false;
const semSorte = fn => {
  const G = B.G; if (dentro || !G) return fn();
  const s = st(G), r0 = Math.random; let a = s.r;
  Math.random = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  dentro = true;
  try { return fn(); } finally { Math.random = r0; dentro = false; s.r = a >>> 0; }
};
FM.semSorte = semSorte;

// ======================================================================
// LUGARES: onde se trabalha, onde se toma café, onde se guarda a vida
// ca: onde a turma para · cx: onde ficam as suas coisas (fo: o desenho) · as: onde se senta · af: como se chama o lugar
// ======================================================================
const LG = {
  esc: { af: ['a', 'firma'], ca: ['a', 'copa'], cx: ['a', 'gaveta'], fo: 'gav', as: ['a', 'cadeira'], lu: ['a', 'sua mesa'], nv: ['estagiário', 'estagiária'], mq: ['a', 'impressora'], jan: 1 },
  pub: { af: ['a', 'repartição'], ca: ['a', 'copa'], cx: ['a', 'gaveta'], fo: 'gav', as: ['a', 'cadeira'], lu: ['a', 'sua mesa'], nv: ['estagiário', 'estagiária'], mq: ['o', 'carimbo automático'], jan: 1 },
  lab: { af: ['o', 'laboratório'], ca: ['a', 'copa'], cx: ['a', 'gaveta'], fo: 'gav', as: ['a', 'banqueta'], lu: ['a', 'sua bancada'], nv: ['estagiário', 'estagiária'], mq: ['a', 'centrífuga'], jan: 1 },
  loja: { af: ['a', 'loja'], ca: ['o', 'quartinho dos fundos'], cx: ['o', 'armário'], fo: 'arm', as: ['o', 'banquinho'], lu: ['o', 'seu pedaço do balcão'], nv: ['novato', 'novata'], mq: ['a', 'máquina de cartão'] },
  fab: { af: ['a', 'fábrica'], ca: ['o', 'refeitório'], cx: ['o', 'armário'], fo: 'arm', as: ['a', 'banqueta'], lu: ['a', 'sua bancada'], nv: ['aprendiz', 'aprendiz'], mq: ['a', 'máquina 7'] },
  coz: { af: ['o', 'restaurante'], ca: ['a', 'porta dos fundos'], cx: ['o', 'armário'], fo: 'arm', as: ['o', 'engradado virado'], lu: ['o', 'seu canto da bancada'], nv: ['novato', 'novata'], mq: ['a', 'coifa'] },
  hosp: { af: ['o', 'hospital'], ca: ['a', 'sala de descanso'], cx: ['o', 'armário'], fo: 'arm', as: ['a', 'poltrona'], lu: ['o', 'seu posto'], nv: ['residente', 'residente'], mq: ['a', 'máquina de café'] },
  ens: { af: ['a', 'escola'], ca: ['a', 'sala dos professores'], cx: ['o', 'armário'], fo: 'arm', as: ['a', 'cadeira'], lu: ['o', 'seu lugar na mesa grande'], nv: ['estagiário', 'estagiária'], mq: ['o', 'projetor'], jan: 1 },
  rua: { af: ['a', 'empresa'], ca: ['a', 'garagem'], cx: ['a', 'mochila'], fo: 'moc', as: ['o', 'banco'], lu: ['o', 'seu canto na garagem'], nv: ['novato', 'novata'], mq: ['o', 'elevador de carga'] },
  vol: { af: ['a', 'garagem'], ca: ['o', 'barzinho da garagem'], cx: ['o', 'porta-luvas'], fo: 'luv', as: ['o', 'banco'], lu: ['o', 'seu volante'], nv: ['novato', 'novata'], mq: ['a', 'catraca'] },
  obra: { af: ['a', 'obra'], ca: ['o', 'barracão'], cx: ['a', 'caixa de ferramentas'], fo: 'fer', as: ['a', 'lata de tinta virada'], lu: ['o', 'seu canto no barracão'], nv: ['ajudante', 'ajudante'], mq: ['a', 'betoneira'] },
  campo: { af: ['a', 'fazenda'], ca: ['o', 'galpão'], cx: ['a', 'caixa de ferramentas'], fo: 'fer', as: ['o', 'toco'], lu: ['o', 'seu canto no galpão'], nv: ['ajudante', 'ajudante'], mq: ['o', 'trator'] },
  port: { af: ['o', 'prédio'], ca: ['a', 'guarita'], cx: ['a', 'gaveta'], fo: 'gav', as: ['a', 'cadeira'], lu: ['a', 'portaria'], nv: ['novato', 'novata'], mq: ['o', 'interfone'] },
  palco: { af: ['a', 'produção'], ca: ['o', 'camarim'], cx: ['a', 'mochila'], fo: 'moc', as: ['o', 'caixote'], lu: ['o', 'seu canto no camarim'], nv: ['novato', 'novata'], mq: ['a', 'mesa de som'] },
  aut: { af: ['a', 'clientela'], ca: ['a', 'esquina'], cx: ['a', 'mochila'], fo: 'moc', as: ['o', 'banquinho'], lu: ['o', 'seu ponto'], nv: ['ajudante', 'ajudante'], mq: ['a', 'maquininha'] }
};
const LGF = { escritorio: 'esc', tecnologia: 'esc', jornal: 'esc', direito: 'esc', geral: 'esc', publico: 'pub', ciencia: 'lab', comercio: 'loja', beleza: 'loja', oficina: 'fab', cozinha: 'coz', saude: 'hosp', cuidado: 'rua', ensino: 'ens', transporte: 'rua', resgate: 'port', obra: 'obra', campo: 'campo', portaria: 'port', palco: 'palco' };
const LGID = { carteiro: 'rua', motorista_onibus: 'vol', caminhoneiro: 'vol', motorista_app: 'aut', servente: 'esc', cuidador_idosos: 'hosp', coveiro: 'port', socorrista: 'hosp', veterinario: 'hosp', biologo: 'lab', analista_logistica: 'esc', escrivao: 'pub', juiz: 'pub', promotor: 'pub', delegado: 'pub', defensor_publico: 'pub', analista_judiciario: 'pub', policial_federal: 'pub', perito_criminal: 'lab', bibliotecario: 'esc', recepcionista: 'port', curador_museu: 'esc', professor_universitario: 'ens', corretor_imoveis: 'esc', engenheiro_petrobobras: 'fab', guarda_municipal: 'rua', policial_militar: 'rua', bombeiro_militar: 'port', comissario_bordo: 'rua', piloto: 'rua', manobrista: 'port', personal_trainer: 'loja', arqueologo: 'campo' };
// o que é só daquela profissão
const JB = {
  caixa_supermercado: { af: ['o', 'mercado'], lu: ['o', 'caixa 4'] }, repositor: { af: ['o', 'mercado'], lu: ['o', 'corredor 6'] }, frentista: { af: ['o', 'posto'], lu: ['a', 'bomba 3'] }, vendedor_carros: { af: ['a', 'concessionária'] },
  atendente_farmacia: { af: ['a', 'farmácia'], ca: ['o', 'estoque'], as: ['o', 'banquinho'], nv: ['novato', 'novata'], mq: ['a', 'balança'] }, farmaceutico: { af: ['a', 'farmácia'], ca: ['o', 'estoque'], as: ['o', 'banquinho'], nv: ['novato', 'novata'], mq: ['a', 'balança'] },
  agente_saude: { af: ['o', 'posto'], nv: ['novato', 'novata'] }, dentista: { af: ['a', 'clínica'], nv: ['estagiário', 'estagiária'] }, psicologo: { af: ['a', 'clínica'], nv: ['estagiário', 'estagiária'] }, nutricionista: { af: ['a', 'clínica'], nv: ['estagiário', 'estagiária'] }, dermatologista: { af: ['a', 'clínica'] }, psiquiatra: { af: ['a', 'clínica'] }, veterinario: { af: ['a', 'clínica'], nv: ['estagiário', 'estagiária'] },
  tecnico_enfermagem: { nv: ['novato', 'novata'] }, enfermeiro: { nv: ['novato', 'novata'] }, cuidador_idosos: { af: ['a', 'casa de repouso'], nv: ['novato', 'novata'] }, socorrista: { af: ['o', 'pronto-socorro'], ca: ['a', 'garagem'], nv: ['novato', 'novata'] },
  telemarketing: { af: ['a', 'central'], lu: ['a', 'baia 12'], nv: ['novato', 'novata'] }, contador: { af: ['o', 'escritório'] }, economista: { af: ['o', 'escritório'] }, atuario: { af: ['o', 'escritório'] }, advogado: { af: ['o', 'escritório'] }, bibliotecario: { af: ['a', 'biblioteca'], lu: ['o', 'balcão das devoluções'] }, curador_museu: { af: ['o', 'museu'] }, corretor_imoveis: { af: ['a', 'imobiliária'] }, analista_logistica: { af: ['o', 'galpão'] },
  jornalista: { af: ['a', 'redação'] }, locutor: { af: ['a', 'rádio'] }, redator: { af: ['a', 'agência'] }, publicitario: { af: ['a', 'agência'] }, designer: { af: ['a', 'agência'] }, servente: { cx: ['o', 'armário'], fo: 'arm', lu: ['o', 'quartinho das vassouras'], as: ['o', 'balde virado'], nv: ['novato', 'novata'], jan: 0 },
  garcom: { lu: ['a', 'sua praça'] }, cozinheiro: { lu: ['o', 'seu fogão'] }, confeiteiro: { af: ['a', 'confeitaria'] }, sommelier: { lu: ['a', 'adega'] },
  operador_maquinas: { lu: ['a', 'máquina 7'], mq: ['a', 'esteira'] }, mecanico: { af: ['a', 'oficina'] }, borracheiro: { af: ['a', 'borracharia'] }, marceneiro: { af: ['a', 'marcenaria'] }, eletricista_auto: { af: ['a', 'oficina'] }, mecanico_aeronaves: { af: ['o', 'hangar'] }, tecnico_refrigeracao: { af: ['a', 'oficina'] }, engenheiro_petrobobras: { af: ['a', 'plataforma'] },
  motorista_onibus: { lu: ['o', 'volante do 407'] }, caminhoneiro: { lu: ['a', 'boleia'] }, gari: { af: ['a', 'garagem'], ca: ['o', 'vestiário'], cx: ['o', 'armário'], fo: 'arm', as: ['o', 'banco'], lu: ['o', 'fundo do caminhão'], mq: ['a', 'prensa do caminhão'] }, carteiro: { af: ['a', 'agência'], ca: ['a', 'copa'], lu: ['a', 'sua rota'], mq: ['a', 'balança'] }, motoboy: { ca: ['a', 'calçada'], as: ['o', 'meio-fio'], lu: ['a', 'sua vaga de moto'] }, piloto: { af: ['a', 'companhia'], ca: ['a', 'sala da tripulação'], lu: ['o', 'seu canto na sala da tripulação'], mq: ['a', 'esteira de malas'] }, comissario_bordo: { af: ['a', 'companhia'], ca: ['a', 'sala da tripulação'], lu: ['o', 'seu canto na sala da tripulação'], mq: ['a', 'esteira de malas'] },
  engenheiro_civil: { cx: ['a', 'mochila'], fo: 'moc', nv: ['estagiário', 'estagiária'] }, arquiteto: { af: ['o', 'escritório'], ca: ['a', 'copa'], cx: ['a', 'gaveta'], fo: 'gav', as: ['a', 'cadeira'], lu: ['a', 'sua prancheta'], nv: ['estagiário', 'estagiária'], mq: ['a', 'impressora'], jan: 1 },
  barbeiro: { af: ['a', 'barbearia'] }, cabeleireiro: { af: ['o', 'salão'] }, manicure: { af: ['o', 'salão'] }, esteticista: { af: ['a', 'clínica'] }, costureiro: { af: ['o', 'ateliê'], lu: ['a', 'sua máquina'] }, personal_trainer: { af: ['a', 'academia'] },
  seguranca: { lu: ['o', 'seu posto'] }, vigia: { lu: ['o', 'seu posto'] }, coveiro: { af: ['o', 'cemitério'], lu: ['a', 'casinha do portão'] }, ascensorista: { lu: ['o', 'elevador'] }, recepcionista: { lu: ['o', 'balcão da recepção'] }, manobrista: { af: ['o', 'estacionamento'], cx: ['a', 'mochila'], fo: 'moc', as: ['o', 'banquinho'], lu: ['o', 'quadro das chaves'], mq: ['a', 'cancela'] },
  salva_vidas: { af: ['o', 'clube'], ca: ['a', 'beira da piscina'], as: ['a', 'cadeira alta'], lu: ['a', 'cadeira alta'], mq: ['o', 'aspirador da piscina'] }, policial_militar: { af: ['o', 'batalhão'], ca: ['a', 'copa'], cx: ['o', 'armário'], fo: 'arm', lu: ['o', 'banco da viatura'], mq: ['o', 'rádio da viatura'] }, guarda_municipal: { af: ['a', 'base'], ca: ['a', 'copa'], cx: ['o', 'armário'], fo: 'arm', lu: ['o', 'banco da viatura'], mq: ['o', 'rádio da viatura'] }, bombeiro_militar: { af: ['o', 'quartel'], ca: ['o', 'refeitório'], cx: ['o', 'armário'], fo: 'arm', as: ['o', 'banco'], lu: ['o', 'seu beliche'], mq: ['a', 'sirene'] }, agente_penitenciario: { af: ['o', 'presídio'], cx: ['o', 'armário'], fo: 'arm', lu: ['o', 'seu posto'], mq: ['o', 'portão eletrônico'] }
};
const AUTON = new Set(['camelo', 'ambulante_praia', 'catador', 'motorista_app', 'feirante', 'vendedor_brigadeiro', 'panfleteiro', 'pescador', 'diarista', 'lavador_carro', 'passeador_caes', 'baba', 'professor_particular', 'recreador_festa', 'entregador_bike', 'pipoqueiro', 'lugar_na_fila', 'dj_festa', 'chaveiro', 'adestrador', 'organizador', 'detetive_particular', 'prof_dancinha', 'locutor_carro_som']);
const lugarDe = id => {
  let k = AUTON.has(id) ? 'aut' : LGID[id]; if (!k) { let f = 'geral'; try { f = B.sys.oficio.familia(id) || f; } catch (e) { } k = LGF[f] || 'esc'; }
  return Object.assign({ k }, LG[k], JB[id] || {});
};
FM.lugar = lugarDe;
// B.onde(): a chave do lugar em LG ('obra', 'coz', 'port'…), ou '' sem emprego da tabela. B.mesa(): passa o dia sentado, com impressora e reunião
const SEM_MESA = new Set(['servente', 'instalador_internet', 'operador_drone', 'locutor', 'provador_colchao', 'testador_toboagua', 'monitor_colonia', 'instrutor_autoescola', 'astronauta']), COM_MESA = new Set(['recepcionista', 'arquiteto', 'sindico_profissional']);
B.onde = (G = B.G) => (G && G.job && !G.job.custom && B.jobDef(G.job.id) ? lugarDe(G.job.id).k : '');
B.mesa = (G = B.G) => !!(G && G.job) && !SEM_MESA.has(G.job.id) && (COM_MESA.has(G.job.id) || ['', 'esc', 'pub', 'lab', 'ens'].includes(B.onde(G)));
const of0 = B.officeJob; B.officeJob = (G = B.G) => of0(G) && B.mesa(G); // cargo da área que passa o dia na obra, na rua ou no palco não é de escritório
// a mesma frase no lugar certo: para quem não tem mesa, o escritório vira a cozinha, o barracão, a guarita…
B.noLugar = (t, G = B.G) => {
  if (typeof t !== 'string' || !G || !G.job || B.mesa(G)) return t;
  const W = lugarDe(G.job.id), c = W.k === 'coz' ? W.af : W.ca, oa = w => (w[0] === 'a' ? 'a' : 'o'), PR = { do: do_, no: no_, o: o_, da: do_, na: no_, a: o_ };
  const sub = w => (m, p, r) => { const s = PR[p.toLowerCase()](w); return (p[0] === p[0].toUpperCase() ? cap(s) : s) + (typeof r === 'string' ? r.slice(0, -1) + oa(w) : ''); };
  return t.replace(/\b([dn]?o) escritório( inteiro| vazio)?/gi, (m, p, r) => sub(r && W.k === 'hosp' ? ['a', 'equipe'] : W.af)(m, p, r)).replace(/\b([DdNn]a|[Aa]) copa\b( nunca esteve tão movimentada| foi interditada)?/g, sub(c))
    .replace(/\b([dn]?a) impressora\b/gi, sub(W.mq)).replace(/\bO andar inteiro\b/, `${cap(o_(W.af))} inteir${oa(W.af)}`).replace(/\bplanilha\b/g, 'lista')
    .replace('apagou a pasta compartilhada inteira', BEST[W.k] || BEST.port).replace(/\b(uma estagiária nova|um estagiário novo)\b/, m => (m[2] === 'a' ? 'uma ' + W.nv[1] : 'um ' + W.nv[0]) + (/^novat/.test(W.nv[0]) ? '' : m[2] === 'a' ? ' nova' : ' novo'));
};
const o_ = w => w[0] + ' ' + w[1], do_ = w => (w[0] === 'a' ? 'da ' : 'do ') + w[1], no_ = w => (w[0] === 'a' ? 'na ' : 'no ') + w[1];

// emprego que vale para o pacote: gente comum. Farda, mandato, palco grande, realeza, prisão e espaço têm pacote próprio
const vale = G => {
  if (!G || !G.me || !G.job || G.dead || G.royal || G.prison || B.away() || G.me.age < 18) return false;
  const j = G.job; if (j.custom || /^ml_/.test(j.id)) return false;
  const d = B.jobDef(j.id); if (!d || d.pt) return false;
  const c = G.career || {};
  return !(c.special || (c.pol && c.pol.office) || (c.fb && c.fb.stage === 'pro'));
};
FM.vale = vale;
const carimbo = G => (G.job ? G.job.id + '#' + (G.job.epS != null ? G.job.epS : (G.jobsHad || []).length) : null);
const coDe = G => { const c = G.ep && G.ep.cur; return c && G.job && c.id === G.job.id && c.co && c.co.n ? c.co : null; };

// ---------- gente ----------
const elenco = G => ((G.tp && G.tp.cast) || []).map(id => B.npc(id)).filter(p => p && p.alive && !(G.am && G.am.lg && G.am.lg[p.id]) && ['colega', 'amigo', 'melhoramigo'].includes(p.rel) && p.job && !/^(Aposentad|Desempregad)/.test(p.job));
const nomes = G => new Set(G.npcs.filter(p => p.alive).map(p => p.first).concat([G.me.first], Object.values((G.fm && G.fm.ar) || {}).map(a => a[2] && a[2].n)));
// alguém de passagem: nome e gênero, sem virar NPC
const alguem = (G, g) => { const s = nomes(G); if (B.takenNames) B.takenNames(true).forEach(n => s.add(n)); g = g || (B.chance(0.5) ? 'm' : 'f'); let n = B.firstName(g, G.country); for (let i = 0; i < 12 && s.has(n); i++) n = B.firstName(g, G.country); return { n, g }; };
const colega = (G, fora) => { const L = elenco(G).filter(p => p.first !== fora); if (L.length) { const p = B.pick(L); return { n: p.first, g: p.g, id: p.id }; } const s = st(G); if (!s.q || s.q.n === fora) s.q = alguem(G); return s.q; };

// tudo o que uma frase pode precisar
const ctx = G => {
  const W = lugarDe(G.job.id), co = coDe(G), s = st(G), b = B.npcs('chefe')[0] || null, x = { G, W, s, yrs: Math.max(0, G.year - (s.y0 || G.year)), o: B.o() };
  x.af = o_(W.af); x.daf = do_(W.af); x.naf = no_(W.af); x.Af = cap(x.af); x.Naf = cap(x.naf);
  const F = co ? [co.a, co.n] : W.af; x.F = o_(F); x.dF = do_(F); x.nF = no_(F); x.cF = cap(x.F); x.nM = s.ar.fusao && s.ar.fusao[0] ? 'de casa' : x.nF;
  for (const k of ['ca', 'cx', 'as', 'lu', 'mq']) { x[k] = o_(W[k]); x['d' + k] = do_(W[k]); x['n' + k] = no_(W[k]); }
  x.ch = b ? gp(b, 'o chefe', 'a chefe') : 'a chefia'; x.Ch = cap(x.ch); x.dch = b ? gp(b, 'do chefe', 'da chefe') : 'da chefia'; x.b = b; x.ele = b ? gp(b, 'ele', 'ela') : 'ela';
  const c = colega(G); x.c = c.n; x.cp = c; x.co = gp(c, 'o', 'a');
  x.nv = p => gp(p, W.nv[0], W.nv[1]);
  return x;
};
// valor redondo para conversa: R$ 23.397 vira R$ 23.000
const redondo = v => { const e = Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.max(1, v))) - 1)); return Math.round(v / e) * e; };
const TESTE = FM.teste = {}; // chaves para medir o pacote por partes: { seco: sem efeito nenhum fora do texto, popup: 0, meta: 0, menu: 0 }
const frase = (k, L) => (TESTE.seco ? L[Math.floor(Math.random() * L.length)] : B.freshPick('fm_' + k, L));
const novo = (k, ids) => (TESTE.seco || !B.fresco ? ids[Math.floor(Math.random() * ids.length)] : B.fresco('fm_' + k, ids));

// ---------- objetos ----------
const MAX = 14, FIXO = new Set(['cracha', 'he', 'tampa', 'pote', 'vela', 'toco', 'caderno', 'muda', 'rodinha', 'papelao', 'garrafa', 'guardanapo', 'ficha', 'placa']);
const guarda = (G, k, d) => {
  const s = st(G), L = s.ob; if (L.some(z => z.k === k && !(d && d.v != null))) return;
  L.push(Object.assign({ k, y: G.year }, d || {}));
  while (L.length > MAX) { let i = L.findIndex(z => !FIXO.has(z.k)); if (i < 0) i = 0; L.splice(i, 1); }
};
const troca = (G, a, b, d) => { const L = st(G).ob, i = L.findIndex(z => z.k === a); if (i < 0) return guarda(G, b, d); L[i] = Object.assign({}, L[i], { k: b, w: G.year }, d || {}); };
const tira = (G, k) => { const L = st(G).ob, i = L.findIndex(z => z.k === k); if (i >= 0) L.splice(i, 1); };

// ======================================================================
// OBJETOS: [ícone, como se chama, o que aconteceu]  (z: { k, y: ano, w: ano em que mudou, n: nome, g: gênero, v: variação })
// ======================================================================
const an = (z, G) => Math.max(1, (G || B.G).year - z.y);
const OB = {
  cracha: ['🪪', () => 'o crachá velho', z => `O crachá de quando você entrou, em ${z.y}. A foto é de alguém que ainda não sabia onde ficava o banheiro.`],
  he: ['🎁', z => z.n || 'uma lembrança de casa', z => `Veio da gaveta de ${z.q || 'quem trabalhou antes de você'}. Você pôs aí no primeiro dia e não contou para ninguém.`],
  vela: ['🕯️', () => 'a vela “Brisa do Campo”', z => (z.w ? `Ganhou em ${z.y}, passou adiante e recebeu de volta em ${z.w}, com o seu próprio cartão dentro. Nunca foi acesa.` : `Amigo secreto de ${z.y}. Cheira a sabão em pó.`)],
  toco: ['🕯️', () => 'um toco de vela', z => `O que sobrou da “Brisa do Campo”. Esperou desde ${z.y} por uma falta de luz.`],
  post: ['🟨', () => 'um papelzinho amarelo', z => `Letra de ${z.n}, primeira semana, ${z.y}: “perguntar onde fica a tomada”.`],
  caderno: ['📒', z => `o caderninho de ${z.n}`, z => `${z.n} anotava tudo o que você dizia. Na capa de dentro: “Dia 1: perguntar menos.” Embaixo, de outro ano: “Dia 1 estava errado.”`],
  gesso: ['🧱', () => 'um pedaço de gesso', z => `Da parede que subiu em ${z.y} na frente da sua janela.`],
  desenho: ['🖼️', z => `o desenho de ${VISTA[z.v] ? VISTA[z.v][0] : 'uma janela'}`, z => `Feito a caneta em ${z.y}, por ninguém, para tapar a parede. Você deu bom-dia para ele por anos.`],
  tampa: ['🔵', () => 'uma tampa sem pote', z => `O pote sumiu em ${z.y}, com estrogonofe. A tampa ficou de prova.`],
  pote: ['🥡', () => 'o pote azul', z => `Sumiu em ${z.y}, voltou em ${z.w || z.y}. A tampa ainda serve.`],
  muda: ['🌱', () => 'uma muda da planta', z => `Filha da planta que estava lá antes de você. Gosta de rádio.`],
  rodinha: ['🛞', () => 'a rodinha da cadeira', z => `Saiu na sua mão em ${z.y}. Você ia mandar consertar.`],
  papelao: ['🟫', () => 'um papelão dobrado', z => `Calçava ${z.v || 'o banquinho'} que balançava. Aguentou até ${z.y}.`],
  placa: ['🏷️', z => `a plaquinha escrita “${z.v}”`, z => `Em ${z.y} o RH imprimiu o seu apelido no lugar do nome. Você nunca pediu para corrigir.`],
  print: ['📱', () => 'uma conversa impressa', z => `Grupo da firma, ${z.y}. Alguém adicionou a chefia sem querer. Dá para ver as onze mensagens apagadas.`],
  guardanapo: ['📝', () => 'a medida do café', z => `Num guardanapo, letra de ${z.n}: duas colheres e uma que você não conta para ninguém.`],
  envelope: ['✉️', () => 'o envelope da vaquinha', z => `De ${z.y}, com o seu nome a lápis na frente. Vinte e três assinaturas, uma ilegível.`],
  garrafa: ['🫖', z => `a garrafa térmica de ${z.n}`, z => `${z.n} se aposentou e continuou vindo tomar café. Em ${z.y}, deixou a garrafa com você.`],
  xicara: ['🍵', z => `a xícara de ${z.n}`, z => `Serviram o café de ${z.n} por mais uma quinta. Depois alguém lavou a xícara e deixou com você.`],
  numero: ['🔢', () => 'um 9 de plástico', z => `Do quadro de dias sem acidentes, que em ${z.y} chegou a 999 e não tinha a quarta casa.`],
  cartao: ['🕕', () => 'o último cartão de ponto', z => `Marca 18h04 de ${z.y}. Lá dentro eram seis em ponto.`],
  bolao: ['🎟️', () => 'o bilhete do bolão', z => `Quatro acertos em ${z.y}. Deu catorze reais para cada um.`],
  antena: ['📡', () => 'um pedaço de antena', z => `Era ${z.n} quem segurava. Desde ${z.y}, a mão é a sua.`],
  ficha: ['🗂️', () => 'a sua ficha de admissão', z => `Em papel, com uma foto em que ninguém te reconheceu quando acharam, em ${z.y}.`],
  caneca: ['☕', () => 'a caneca da firma', z => `Presente do RH em ${z.y}, pelo tempo de casa. O logotipo saiu na terceira lavagem.`],
  fotomes: ['📸', () => 'a foto de funcionário do mês', z => `${z.y}. Um mês inteiro na parede, com um olho fechado.`],
  gorro: ['🎅', () => 'um gorro de Papai Noel', z => `Festa de fim de ano de ${z.y}. O resto daquela noite não está ${z.v || 'aqui'}.`],
  apito: ['📣', () => 'um apito', z => `Da greve de ${z.y}. Ainda funciona, e já testaram.`],
  sabonete: ['🧼', () => 'um sabonete de hotel', z => `Convenção de ${z.y}. Você trouxe seis. Este é o último.`],
  comanda: ['🍻', () => 'uma comanda amassada', z => `Happy hour de ${z.y}. “Só uma cervejinha”, dizia o convite.`],
  joelheira: ['⚽', () => 'uma caneleira', z => `Pelada da firma, ${z.y}. Só tem uma. A outra ficou no campo.`],
  etiqueta: ['🍮', () => 'uma etiqueta com o seu nome', z => `Estava no pote do pudim que sumiu em ${z.y}. Sublinhada duas vezes.`],
  sugestao: ['🗳️', () => 'uma sugestão devolvida', z => `Você pôs na caixinha em ${z.y}. Voltou com um carimbo: “analisado com carinho”.`],
  certo: ['📜', () => 'um certificado de 14 horas', z => `Treinamento obrigatório de ${z.y}. Você passou com 70%.`],
  slide: ['✂️', () => 'a caneta da consultoria', z => `Esqueceram em ${z.y}, quando vieram decidir quem ficava. Escreve bem, e isso irrita.`],
  cacto: ['🌵', () => 'um cacto pequeno', z => `De quem saiu com a caixa de papelão em ${z.y}. Ninguém rega. Ele prefere.`],
  ima: ['🧲', () => 'um ímã de geladeira', z => `Pagamento por trinta dias cobrindo as férias de outra pessoa, em ${z.y}.`],
  oi: ['🖨️', () => 'a folha escrita “oi”', z => `A impressora imprimiu sozinha em ${z.y}. Ninguém nunca assumiu.`],
  baralho: ['🃏', () => 'um baralho gasto', z => `De um paciente de noventa e um anos, ${z.y}. Falta o quatro de paus, e ele sabia.`],
  jornal: ['📰', () => 'um recorte de jornal', z => `Estava dentro de uma parede que vocês abriram em ${z.y}. No canto, a lápis: “fiz o melhor que deu”.`],
  foto: ['📷', () => 'a foto oficial da equipe', z => `${z.y}. Você de olho fechado, ${z.n} de costas e um entregador de pizza no meio, sorrindo.`],
  caneta: ['🖊️', () => 'a caneta do aniversário da firma', z => `Brinde de ${z.y}. Nunca escreveu.`],
  bala: ['🍬', () => 'uma bala sem bilhete', z => `Apareceu ${z.v || 'na sua mesa'} em ${z.y}, um dia depois de você emprestar o ombro. Você nunca abriu.`],
  recado: ['✏️', () => 'o rodapé de uma prova', z => `Prova oitenta e três de ${z.y}. No fim da folha: “sei que ${B.g('o senhor', 'a senhora')} já corrigiu um monte, obrigado por ler esta”.`],
  dente: ['🦷', () => 'uma dentadura num saquinho', z => `Esquecida no banco em ${z.y}. Você ainda acha que vão ligar.`],
  // guardados à mão (um por ano, na tela da gaveta)
  d_clipe: ['📎', () => 'um clipe torto', z => `Você entortou durante uma reunião de ${z.y}. Dá para medir a reunião pelo clipe.`],
  d_bala: ['🍬', () => 'uma bala de hortelã', z => `Veio de troco em ${z.y}. Ficou valendo cinco centavos.`],
  d_botao: ['🔘', () => 'um botão', z => `Caiu da sua camisa em ${z.y}. Você ia pregar no fim de semana.`],
  d_chave: ['🗝️', () => 'uma chave pequena', z => `Achada no chão em ${z.y}. Você testou em todas as portas de lá. Não abre nenhuma.`],
  d_moeda: ['🪙', () => 'uma moeda de cinco centavos', z => `Estava no chão em ${z.y}, bem no dia do pagamento. Você contou como bônus.`],
  d_caneta: ['🖊️', () => 'uma caneta sem tampa', z => `Assinou tudo o que você assinou em ${z.y}.`],
  d_senha: ['🎫', () => 'uma senha número 1', z => `Dia em que você chegou antes de todo mundo, em ${z.y}. Não se repetiu.`],
  d_folha: ['🍂', () => 'uma folha seca', z => `Entrou com o vento em ${z.y} e ficou.`],
  d_planta: ['📐', () => 'um guardanapo com uma planta', z => `A casa que você ia construir, desenhada no almoço de ${z.y}. Tinha varanda dos dois lados.`],
  d_fita: ['🩹', () => 'um curativo fechado', z => `Do dia em que você disse que não precisava, em ${z.y}. Precisava.`],
  d_34: ['🖼️', () => 'três fotos 3x4', z => `Sobraram de ${z.y}. Eram quatro, a mesma cara em todas.`],
  d_peca: ['🧩', () => 'uma peça de quebra-cabeça', z => `Apareceu no chão em ${z.y}. Ninguém lá monta quebra-cabeça.`],
  d_meia: ['🧦', () => 'um par de meias secas', z => `Para dia de chuva. Você trouxe em ${z.y} e choveu fraco desde então.`],
  d_colher: ['🥄', () => 'uma colher', z => `Pertence ao lugar. Você ia devolver em ${z.y}.`],
  d_pilha: ['🔋', () => 'duas pilhas', z => `Guardadas em ${z.y} porque talvez funcionem.`],
  d_tres: ['🎂', () => 'uma velinha em forma de 3', z => `Do bolo de alguém, em ${z.y}. O outro número ficou com outra pessoa.`],
  d_oculos: ['👓', () => 'um óculos sem dono', z => `Ninguém procurou desde ${z.y}. Você experimentou: é quase o seu grau.`],
  d_cha: ['🍃', () => 'um sachê de chá', z => `De ${z.y}, o ano em que você ia largar o café.`]
};
const icO = z => (OB[z.k] || ['📦'])[0], noO = z => { const d = OB[z.k]; try { return d ? d[1](z) : 'uma coisa'; } catch (e) { return 'uma coisa'; } }, txO = z => { const d = OB[z.k]; try { return d ? d[2](z) : ''; } catch (e) { return ''; } };
FM.OB = OB;
// popups que já existem no jogo também deixam coisas: [evento, objeto]
const EVOB = { wk_tempo_casa: 'caneca', wk_funcionario_mes: 'fotomes', wk_festa_fim_ano: 'gorro', wk_greve: 'apito', wk_viagem: 'sabonete', a_happy_hour: 'comanda', a_pelada_firma: 'joelheira', wk_marmita: 'etiqueta', wk_caixinha: 'sugestao', wk_ead: 'certo', a_demissao_massa: 'slide', wk_caixa_papelao: 'cacto', wk_cobrir_ferias: 'ima' };

// ======================================================================
// HISTÓRIAS QUE ATRAVESSAM OS ANOS: cada passo é uma linha, e quase sempre sobra um objeto
// w(x): cabe neste trabalho · n: anos de casa para começar · d(G, x): dados · p: passos { e: anos desde o passo anterior, q?: condição, f: texto }
// ======================================================================
// o que se via da janela, e o que se vê quando a parede cai: [curto, na frase, depois]
const VISTA = [
  ['uma mangueira', 'uma mangueira', 'A mangueira passou do segundo andar.'],
  ['um pátio de escola', 'o pátio de uma escola', 'O pátio trocou de cor. O sinal continua desafinado.'],
  ['uma padaria', 'os fundos de uma padaria', 'A padaria ainda solta fumaça às quatro em ponto.'],
  ['um cavalo', 'um terreno com um cavalo', 'O terreno virou prédio. Sobre o cavalo, você preferiu não perguntar.'],
  ['um varal', 'o varal de alguém no quinto andar', 'O varal continua lá, agora com roupa de criança.']
];
// apelidos: [masculino, feminino, como pegou, em quais lugares (vazio: qualquer um)]
const APEL = [
  ['Dez pras Seis', 'Dez pras Seis', x => `Você olhou o relógio uma única vez, às cinco e cinquenta. Bastou. ${x.Naf}, agora você é “Dez pras Seis”.`],
  ['Café com Leite', 'Café com Leite', x => `Você pediu café com leite. ${x.Naf}, ninguém toma café com leite. O apelido chegou antes do copo.`],
  ['Nove e Dois', 'Nove e Dois', x => `Você chegou às nove e dois durante um mês inteiro. Nunca nove e um, nunca nove e três. Virou “Nove e Dois”.`],
  ['Sem Açúcar', 'Sem Açúcar', x => `Você disse “sem açúcar” com tanta seriedade que pegou. “Sem Açúcar, telefone pra você.”`],
  ['Fita Crepe', 'Fita Crepe', x => `Você consertou ${x.mq} com fita crepe. Continua funcionando. O apelido também.`],
  ['Wi-Fi', 'Wi-Fi', x => `Você perguntou a senha do wi-fi antes de dizer o próprio nome. Agora é esse o seu nome.`],
  ['Bom Dia', 'Bom Dia', x => `Você deu bom-dia às três da tarde, uma vez só, distraíd${x.o}. Desde então respondem “bom dia, Bom Dia”, a qualquer hora.`],
  ['Ventilador', 'Ventilador', x => `Você defendeu o ventilador numa discussão sobre calor. Ganhou a discussão e o apelido.`],
  ['Carimbo', 'Carimbo', x => `Você saiu para almoçar com a palavra PAGO carimbada na testa. Ninguém avisou. Voltou como “Carimbo”.`, ['esc', 'pub']],
  ['Magrão', 'Magrona', x => `Você repetiu o prato três vezes no primeiro almoço com a turma. Por algum motivo que só faz sentido lá dentro, virou “${B.g('Magrão', 'Magrona')}”.`],
  ['Doutor', 'Doutora', x => `Você leu a bula em voz alta para quem estava com dor de cabeça. Agora ${x.af} inteir${x.W.af[0]} marca consulta com “${B.g('o Doutor', 'a Doutora')}”.`, ['esc', 'pub', 'loja', 'fab', 'coz', 'rua', 'vol', 'obra', 'port', 'campo']]
];
const NCO = [['o', 'Grupo Uni-Duni'], ['a', 'Abraço Participações'], ['o', 'Conglomerado Dois Irmãos e Um Primo'], ['a', 'BoboMais Holding'], ['o', 'Grupo Nós Mesmos'], ['a', 'Rede Quase Lá'], ['o', 'Grupo Boa Vontade & Filhos']];
const nota = (p, a, b) => gp(p, a, b);
const DON = p => nota(p, 'Seu', 'Dona') + ' ' + p.n;
const euSr = () => B.g('senhor', 'senhora');

const ARC = {
  vela: { w: x => x.W.k !== 'aut', n: 1, d: G => alguem(G), p: [
    { f: (G, x, d) => { guarda(G, 'vela'); return frase('vela0', [
      `No amigo secreto, ${d.n} te deu uma vela aromática chamada “Brisa do Campo”. Tem cheiro de sabão em pó.`,
      `Você ganhou de ${d.n}, no amigo secreto, uma vela “Brisa do Campo”. A etiqueta do preço veio junto, riscada com caneta vermelha.`,
      `${d.n} te tirou no amigo secreto e deu uma vela aromática. “Achei a sua cara.” A vela é bege.`]); } },
    { e: 2, f: (G, x, d) => { const q = alguem(G); d.q = q.n; tira(G, 'vela'); return frase('vela1', [
      `Você embrulhou de novo a vela do amigo secreto e deu para ${q.n}, que agradeceu com a mesma cara que você tinha feito.`,
      `Papel novo, cartão novo, a mesma vela “Brisa do Campo”. ${q.n} ganhou no amigo secreto e disse que adorou. Ninguém adora essa vela.`,
      `Chegou o amigo secreto e você se livrou da vela “Brisa do Campo”. ${q.n} cheirou, sorriu e procurou a etiqueta do preço.`]); } },
    { e: 6, f: (G, x, d) => { const y0 = d.y0 || G.year - 8; guarda(G, 'vela', { y: y0, w: G.year }); return { c: 'good', t: frase('vela2', [
      `A vela “Brisa do Campo” voltou. Rodou ${x.af} inteir${x.W.af[0]} e chegou em você no amigo secreto, com o seu próprio cartão ainda dentro da caixa.`,
      `No amigo secreto deste ano você reconheceu o presente pelo cheiro, antes de abrir. Era a vela. A sua vela. Nunca foi acesa.`]) }; } },
    { e: 4, f: (G, x, d) => { troca(G, 'vela', 'toco'); return { c: 'good', t: frase('vela3', [
      `Faltou luz às quatro da tarde e alguém perguntou se havia uma vela. Depois de tantos amigos secretos, a “Brisa do Campo” foi acesa. O cheiro ficou ${x.nca} até a outra semana.`,
      `Apagão ${x.naf}. Você abriu ${x.cx} e tirou a “Brisa do Campo”. Aplaudiram. Era a primeira vez que alguém ficava feliz em ver essa vela.`]) }; } }
  ] },

  novato: { w: x => x.W.k !== 'aut', n: 2, d: G => Object.assign(alguem(G), { a: B.rand(18, 21), y: G.year }), p: [
    { f: (G, x, d) => { guarda(G, 'post', { n: d.n }); return frase('nov0', [
      `Chegou ${gp(d, 'um', 'uma')} ${x.nv(d)}, ${d.n}, ${d.a} anos. Te chamou de ${euSr()} e perguntou se podia ir ao banheiro.`,
      `${d.n}, ${gp(d, 'o', 'a')} ${x.nv(d)}, anota tudo o que você fala num caderninho. Anotou até “bom dia”.`,
      `${d.n} começou na segunda, como ${x.nv(d)}. Na terça já tinha te feito trinta e uma perguntas. A última era onde ficava a tomada.`,
      `Deixaram ${d.n}, ${x.nv(d)}, aos seus cuidados. No fim do dia, ${gp(d, 'ele', 'ela')} agradeceu e perguntou a que horas era o almoço.`]); } },
    { e: 3, f: (G, x, d) => frase('nov1', [
      `${d.n} te corrigiu na frente de todo mundo, com educação. Estava cert${gp(d, 'o', 'a')}. Você disse “boa” e foi buscar um café de que não precisava.`,
      `${d.n}, que perguntava onde ficava a tomada, agora resolve em dez minutos o que você faz numa tarde. Ainda te chama de ${euSr()}.`,
      `Escolheram ${d.n} para ensinar quem chega. ${gp(d, 'Ele', 'Ela')} usa as suas frases, com as suas pausas.`]) },
    { e: 4, q: (G, x) => !!x.b && !(G.rv && G.rv.id === x.b.id) && x.b.rel === 'chefe', f: (G, x, d) => {
      const v = d.v || 0, b = B.newNpc({ rel: 'chefe', first: d.n, g: d.g, age: d.a + (G.year - d.y), bond: B.clamp(68 + v * 8, 30, 92) }); b.job = 'Chefe'; b.tpH = 0;
      x.b.rel = 'conhecido'; if (G.tp && Array.isArray(G.tp.bosses) && !G.tp.bosses.includes(b.id)) G.tp.bosses = G.tp.bosses.concat(b.id).slice(-12);
      B.memory(`${d.n}, que você ensinou, virou ${gp(d, 'seu chefe', 'sua chefe')}`, '👔', b.id);
      guarda(G, 'caderno', { n: d.n, g: d.g });
      if (v < 0) return frase('nov2r', [`Mudou a chefia, e quem assumiu foi ${d.n}. ${gp(d, 'Ele', 'Ela')} se lembra de tudo, inclusive da vez em que você apontou o dedo. Nunca tocou no assunto. Nunca mesmo.`, `${d.n} assumiu a chefia. Na primeira reunião distribuiu as tarefas em ordem alfabética, e a sua veio por último, fora da ordem.`]);
      return { c: 'good', t: frase('nov2', [
        `Mudou a chefia, e quem assumiu foi ${d.n}, ${gp(d, 'o', 'a')} ${x.nv(d)} de ${d.y}. Na primeira reunião, ${gp(d, 'ele', 'ela')} puxou a cadeira para você sentar.`,
        `${d.n} agora é ${gp(d, 'o seu chefe', 'a sua chefe')}. Entrou na sala nova, sentou, levantou e foi te perguntar onde ficava a tomada.`,
        `Promoveram ${d.n} a chefe. No discurso, ${gp(d, 'ele', 'ela')} agradeceu “a quem me ensinou o caminho do banheiro”. Todo mundo olhou para você.`]) }; } },
    { e: 3, q: (G, x, d) => !!x.b && x.b.first === d.n, f: (G, x, d) => frase('nov3', [
      `${d.n} te chamou na sala, fechou a porta e pediu ajuda para ensaiar uma conversa difícil. Você fez o papel ${x.dch}.`,
      `Na sala ${x.dch} tem um papelzinho emoldurado. É a senha do wi-fi, com a sua letra, de ${d.y}.`]) }
  ] },

  janela: { w: x => !!x.W.jan, n: 1, d: () => ({ v: B.rand(0, VISTA.length - 1) }), p: [
    { f: (G, x, d) => frase('jan0', [
      `Você conseguiu o lugar do lado da janela. Dá para ver ${VISTA[d.v][1]} e, esticando o pescoço, um pedaço de céu.`,
      `Sobrou para você o canto da janela, com vista para ${VISTA[d.v][1]}. “Sobrou”, disseram. Você não corrigiu ninguém.`]) },
    { e: 3, f: (G, x, d) => { guarda(G, 'gesso'); return { c: 'bad', t: frase('jan1', [
      `Reforma ${x.naf}: ergueram uma parede de gesso bem na frente da sua janela. O projeto se chama Integração.`,
      `Você voltou do feriado e a janela não estava mais lá. No lugar, uma parede branca e um quadro com a palavra FOCO.`]) }; } },
    { e: 1, f: (G, x, d) => { guarda(G, 'desenho', { v: d.v }); return { c: 'good', t: frase('jan2', [
      `Alguém desenhou ${VISTA[d.v][1]} na parede da reforma, a caneta, com moldura de fita crepe. Ninguém assumiu. Você dá bom-dia para o desenho.`,
      `Na parede de gesso apareceu uma janela desenhada, com ${VISTA[d.v][1]} do lado de fora. ${x.c} jura que não foi ${gp(x.cp, 'ele', 'ela')} e está com a mão suja de caneta.`]) }; } },
    { e: 7, f: (G, x, d) => ({ c: 'good', t: frase('jan3', [
      `Derrubaram a parede de gesso para “trazer luz ao ambiente”. A janela estava lá o tempo todo. ${VISTA[d.v][2]}`,
      `Outra reforma, e a parede foi embora. Você ficou um minuto parad${x.o} na frente da janela. ${VISTA[d.v][2]}`]) }) }
  ] },

  fusao: { w: x => !!coDe(x.G), n: 3, d: G => ({ a: coDe(G).n }), p: [
    { f: (G, x, d) => { const n = B.pick(NCO.filter(z => z[1] !== d.a)); guarda(G, 'cracha', { y: st(G).y0 || G.year }); G.ep.cur.co = { a: n[0], n: n[1] }; d.b = n[1]; const N = o_(n);
      return frase('fus0', [
        `${x.cF} foi vendid${x.F[0]} e agora se chama ${n[1]}. Trocaram o crachá, a placa e o nome do wi-fi. A senha continua a mesma.`,
        `${x.cF} virou ${N}. No crachá novo a foto é de hoje. Ninguém tinha te avisado que você estava com essa cara.`,
        `Fusão: ${x.F} agora é ${N}. Pediram o crachá velho de volta. Você disse que perdeu e pôs ${x.ncx}.`]); } },
    { e: 2, f: (G, x, d) => frase('fus1', [
      `A pintura nova descascou, e embaixo de “${d.b}” apareceu “${d.a}”, inteirinho. Metade da equipe tirou foto. A outra metade nunca tinha parado de falar o nome antigo.`,
      `Um cliente ligou procurando “${d.a}”. Você atendeu com o nome antigo, sem pensar, e a conversa correu muito melhor.`]) },
    { e: 7, q: G => !!coDe(G), f: (G, x, d) => { const n = B.pick(NCO.filter(z => z[1] !== d.b)); G.ep.cur.co = { a: n[0], n: n[1] }; return frase('fus2', [
      `Mais uma fusão, agora com ${o_(n)}. O rapaz do crachá perguntou há quanto tempo você estava na empresa. “Em qual delas?”, você quis saber.`,
      `Trocaram a placa da entrada de novo: ${n[1]}. O instalador achou as duas anteriores atrás dela, empilhadas, e perguntou qual era a certa.`]); } }
  ] },

  pote: { w: x => !['aut', 'vol', 'palco'].includes(x.W.k), n: 1, d: G => alguem(G), p: [
    { f: (G, x, d) => { guarda(G, 'tampa'); return frase('pot0', [
      `O seu pote azul sumiu da geladeira, com estrogonofe dentro. A tampa ficou. Você guardou a tampa ${x.ncx}, como prova.`,
      `Levaram o seu pote azul ${x.dca} e deixaram a tampa. Um crime pela metade incomoda mais.`]); } },
    { e: 2, f: (G, x, d) => frase('pot1', [
      `Na foto do aniversário de ${x.c} aparece, lá no fundo, um pote azul sem tampa, cheio de brigadeiro. Você ampliou até o pote virar quadradinho.`,
      `Saiu um aviso sobre “potes abandonados”. Eram dezenove, em fila, em cima de uma mesa. Você olhou um por um. O azul não estava.`,
      `${d.n} almoçou num pote azul. Você pediu para ver a tampa. Era de outro pote, e ${gp(d, 'ele', 'ela')} agora te olha de longe.`]) },
    { e: 6, f: (G, x, d) => { troca(G, 'tampa', 'pote'); return { c: 'good', t: frase('pot2', [
      `Trocaram a geladeira. Atrás dela, de pé, estava o seu pote azul. Ninguém tinha roubado nada. Você pediu desculpa, em silêncio, para onze pessoas.`,
      `${d.n} se despediu e deixou, lavado, um pote azul. “Acho que isso é de alguém daqui.” Você abriu ${x.cx}, pegou a tampa e fechou o caso.`]) }; } }
  ] },

  planta: { w: x => ['esc', 'pub', 'lab', 'port', 'ens', 'hosp', 'loja'].includes(x.W.k), n: 1, p: [
    { f: (G, x) => frase('pla0', [
      `Quem ficava ${x.nlu} antes de você deixou um vaso com uma folha só e um bilhete: “ela gosta de rádio”. Você herdou a planta.`,
      `Veio junto com ${x.lu} uma planta de plástico. Em maio ela deu uma folha nova. Você pediu desculpa e começou a regar.`]) },
    { e: 3, f: (G, x) => frase('pla1', [
      `A planta deu a terceira folha no mesmo mês em que cortaram o pão de queijo. Foi a única notícia de crescimento do ano.`,
      `Nas suas férias, ${x.c} ficou de regar a planta. Regou, conversou e trocou de lugar. Você voltou e a planta estava melhor sem você.`]) },
    { e: 5, f: (G, x) => frase('pla2', [
      `A planta passou da sua altura e ${x.ch} mandou tirar. No dia seguinte, a equipe inteira tinha levado a cadeira para perto dela. ${x.Ch} mudou de ideia.`,
      `Puseram um crachá na planta. Cargo: supervisora. Um fornecedor marcou reunião com ela.`]) },
    { e: 5, f: (G, x) => { guarda(G, 'muda'); return { c: 'good', t: frase('pla3', [
      `Você tirou mudas da planta e foi dando. Agora tem uma em cada canto ${x.daf}, e só você sabe que são todas a mesma.`,
      `A planta que era uma folha só já deu nove mudas. Uma delas foi para a sua casa e recebe rádio todo dia.`]) }; } }
  ] },

  cadeira: { w: x => x.W.k !== 'aut' && x.W.as[1] !== 'cadeira', n: 1, d: (G, x) => ({ a: x.as }), p: [
    { f: (G, x, d) => frase('cad0', [
      `Todo mundo tem lugar certo para sentar ${x.nca}. Você ficou com ${d.a}, que balança. Pôs um papelão dobrado embaixo e não contou para ninguém.`,
      `${cap(d.a)} que sobrou para você ${x.nca} balançava. Um papelão dobrado resolveu. Agora todo mundo quer sentar ali.`]) },
    { e: 7, f: (G, x, d) => frase('cad1', [
      `${cap(d.a)} já é seu lugar. Ninguém combinou. Quem chega depois descobre no primeiro dia, pelo silêncio.`,
      `Você faltou uma terça e deixaram ${d.a} vazi${W0(x.W.as)}, com um café na frente. Contaram na quarta, rindo. O café era de verdade.`]) },
    { e: 8, f: (G, x, d) => frase('cad2', [
      `Alguém novo sentou no seu lugar ${x.nca}. A equipe inteira parou de mastigar. Você disse que não tinha problema. Tinha.`,
      `Chegaram cadeiras novas ${x.nca}. ${cap(d.a)} foi para o lixo e voltou no mesmo dia, sem que ninguém admitisse ter buscado.`]) },
    { e: 7, f: (G, x, d) => { guarda(G, 'papelao', { v: d.a }); return { c: 'good', t: frase('cad3', [`Levantaram ${d.a} para varrer e acharam o papelão dobrado que você pôs ali no primeiro ano. Estava da espessura de um bilhete de ônibus. Você guardou.`]) }; } }
  ] },
  rodinha: { w: x => x.W.as[1] === 'cadeira', n: 1, p: [
    { f: (G, x) => frase('rod0', [
      `A sua cadeira descia sozinha, devagar, durante as reuniões. Numa sexta, às sete, você trocou pela da sala da diretoria. Na segunda, a diretoria estava dois palmos mais baixa.`,
      `Deram a você a cadeira que range. Com seis meses, você aprendeu a sentar de um jeito que ela só range para os outros.`]) },
    { e: 7, f: (G, x) => frase('rod1', [
      `A sua cadeira pegou o seu formato. Quem senta nela por engano levanta e pede desculpa.`,
      `Fizeram um rodízio de cadeiras. A sua deu a volta ${x.naf} inteir${x.W.af[0]} e, em nove dias, estava com você de novo. Ninguém se adaptou.`]) },
    { e: 8, f: (G, x) => frase('rod2', [
      `Chegaram cadeiras novas, com onze regulagens. ${x.Ch} olhou para a sua, olhou para você e passou para o próximo da lista.`,
      `Etiquetaram os móveis ${x.daf}. A sua cadeira está no sistema como “antiguidade”. Você achou carinhoso até entender que era o valor.`]) },
    { e: 7, f: (G, x) => { guarda(G, 'rodinha'); return { c: 'good', t: frase('rod3', [`A rodinha da sua cadeira saiu na sua mão. Veio gente de outro setor ver. Alguém sugeriu um minuto de silêncio e alguém, de fato, fez.`]) }; } }
  ] },

  apelido: { w: x => x.W.k !== 'aut' && !B.sys.emprego.aut(x.G), n: 2, d: (G, x) => ({ i: B.pick(APEL.map((a, i) => i).filter(i => !APEL[i][3] || APEL[i][3].includes(x.W.k))) }), p: [
    { f: (G, x, d) => { const a = APEL[d.i]; st(G).ap = d.i; return a[2](x); } },
    { e: 4, f: (G, x, d) => { const a = APEL[d.i], n = B.g(a[0], a[1]); return frase('ape1', [
      `Telefonaram pedindo para falar com ${G.me.first}. Responderam que não tinha ninguém com esse nome. Meia hora depois lembraram que era você, ${n}.`,
      `Chegou alguém novo procurando “${n}” e perguntou, com cuidado, se era nome de família.`]); } },
    { e: 7, f: (G, x, d) => { const a = APEL[d.i], n = B.g(a[0], a[1]); guarda(G, 'placa', { v: n }); return { c: 'good', t: frase('ape2', [
      `O crachá novo veio com “${n}” impresso no lugar do nome. O RH jura que copiou da lista de ramais. Você passou na catraca e ela reconheceu.`,
      `Mandaram fazer uma plaquinha para cada um. Na sua está escrito “${n}”. Já faz tanto tempo que só você achou graça.`]) }; } }
  ] },

  zap: { w: x => !!x.b && x.W.k !== 'aut', n: 1, p: [
    { f: (G, x) => frase('zap0', [
      `Criaram um grupo da equipe sem ${x.ch}. Chama-se “Equipe (o outro)”. Em uma semana tinha 340 mensagens, todas sobre ${x.ele}.`,
      `Nasceu um segundo grupo da equipe no ZapZap, sem ${x.ch}. No oficial, o pessoal manda joinha. No outro, explica o joinha.`]) },
    { e: 2, f: (G, x) => { guarda(G, 'print'); return frase('zap1', [
      `Alguém adicionou ${x.ch} por engano no grupo que era para falar ${gp(x.b, 'dele', 'dela')}. Foram onze dias de silêncio. ${cap(x.ele)} quebrou o gelo com uma figurinha de coxinha.`,
      `${x.Ch} entrou por engano no grupo paralelo. Todo mundo começou a apagar mensagem ao mesmo tempo. Você imprimiu a tela.`]); } },
    { e: 4, f: (G, x) => frase('zap2', [
      `A equipe agora tem quatro grupos: o oficial, o sem ${x.ch}, o do bolo e um que você descobriu hoje. Perguntou qual era o assunto. Era o seu aniversário.`,
      `O grupo da equipe fez uma enquete para decidir a pizza. Deu empate. Faz dois meses e ninguém comeu.`]) }
  ] },

  cafe: { w: x => !['aut', 'coz', 'rua', 'palco'].includes(x.W.k) && !B.sys.emprego.aut(x.G), n: 1, d: G => alguem(G, B.chance(0.7) ? 'f' : 'm'), p: [
    { f: (G, x, d) => frase('caf0', [
      `Quem faz o café ${x.daf} é ${DON(d)}, há dezenove anos. Sabe como cada um toma. No seu segundo mês, o seu já vinha certo.`,
      `${DON(d)}, do café, chamou você de “filh${x.o}” na frente ${x.dch}. Foi a sua primeira promoção de verdade.`]) },
    { e: 3, f: (G, x, d) => frase('caf1', [
      `${DON(d)} tirou férias. Na segunda, ${x.c} fez o café. Na terça, a equipe tomava chá.`,
      `Compraram uma máquina de cápsula. ${DON(d)} olhou, desligou da tomada e fez o café. Ninguém falou mais da máquina.`]) },
    { e: 5, f: (G, x, d) => { guarda(G, 'guardanapo', { n: DON(d) }); return { c: 'good', t: frase('caf2', [
      `${DON(d)} se aposentou e entregou a medida do café para você, num guardanapo, olhando para os lados. São duas colheres e uma que você não conta para ninguém.`,
      `Último dia de ${DON(d)}. Deram flores, uma placa e um discurso. ${gp(d, 'Ele', 'Ela')} esperou acabar, te puxou num canto e pôs a receita do café na sua mão.`]) }; } },
    { e: 4, f: (G, x, d) => frase('caf3', [
      `Hoje quem faz o café às segundas é você. Perguntaram o segredo. Você olhou para os lados e disse que não tinha.`,
      `${DON(d)} apareceu de visita, tomou um gole do seu café e ficou quiet${gp(d, 'o', 'a')}. “Está quase.” Você contou em casa como quem conta uma medalha.`]) }
  ] },

  vaquinha: { w: x => x.W.k !== 'aut', n: 1, d: G => alguem(G), p: [
    { f: (G, x, d) => frase('vaq0', [
      `Passou o envelope da vaquinha. Era para alguém de outro setor, ou de outro ano. Compraram bolo, vela e um cartão com vinte e três assinaturas.`,
      `${d.n} cuida das vaquinhas num caderno de capa dura. Está tudo lá: nome, valor e uma coluna chamada “prometeu”.`]) },
    { e: 3, f: (G, x, d) => { guarda(G, 'envelope'); return { c: 'good', t: frase('vaq1', [
      `O envelope da vaquinha parou na sua mão por engano. Na frente, a lápis, estava o seu nome. Você fechou, passou adiante e treinou a cara de surpresa a semana inteira.`,
      `Você pôs cinco reais numa vaquinha, assinou o cartão e desejou felicidades. Na sexta descobriu que o aniversário era seu.`]) }; } },
    { e: 6, f: (G, x, d) => frase('vaq2', [
      `${d.n} abriu o caderno das vaquinhas numa página antiga e pôs o dedo numa linha. Você devia cinco reais desde ${G.year - B.rand(9, 11)}. Pagou em bolo.`,
      `O caderno das vaquinhas acabou. ${d.n} comprou outro e passou a limpo só as dívidas. A sua veio na primeira linha, sublinhada.`]) }
  ] },

  volta: { w: () => false, n: 0, d: G => alguem(G), p: [
    { f: (G, x, d) => frase('vol0', [
      `Numa quinta, ${d.n}, já de aposentadoria, apareceu para tomar café. “Estava passando aqui perto.” Mora a dois ônibus de distância.`,
      `Quinta, dez horas, a porta abriu e era ${d.n}, que já se aposentou, de camisa passada, perguntando se tinha café.`]) },
    { e: 1, q: vivoD, f: (G, x, d) => frase('vol1', [
      `${d.n} continua vindo às quintas. O crachá não abre mais nada, então quem estiver mais perto abre com o seu.`,
      `Esqueceram de avisar ${d.n} que o café mudou para as nove. ${gp(d, 'Ele', 'Ela')} chegou às dez. Mudaram o café de volta para as dez.`]) },
    { e: 2, q: vivoD, f: (G, x, d) => ({ c: 'good', t: frase('vol2', [
      `Quebrou ${x.mq} e ninguém sabia mexer. Por sorte era quinta. ${d.n} largou a xícara, deu um tapa do lado esquerdo e voltou para o café.`,
      `Ninguém achava a pasta de um serviço antigo. ${d.n}, que se aposentou faz anos, apontou sem levantar da cadeira: atrás do armário, no chão, de pé.`]) }) },
    { e: 3, f: (G, x, d) => {
      if (vivoD(G, x, d)) { guarda(G, 'garrafa', { n: d.n }); return { c: 'good', t: frase('vol3', [
        `${d.n} faltou numa quinta. Na outra, veio com uma garrafa térmica e deixou com você. “Agora eu tomo em casa. Alguém precisa ficar com ela.”`,
        `${d.n} mudou de cidade para ficar perto dos netos. Na última quinta lavou a própria xícara, coisa que nunca tinha feito, e te deu a garrafa térmica.`]) }; }
      guarda(G, 'xicara', { n: d.n }); return frase('vol3m', [`Na quinta, alguém serviu o café de ${d.n} no lugar de sempre. Esfriou sem ninguém mexer. Na outra quinta, a xícara estava lavada, com você.`]); } }
  ] },

  quadro: { w: x => ['fab', 'obra', 'coz', 'loja', 'rua', 'vol', 'campo'].includes(x.W.k), n: 1, p: [
    { f: (G, x) => frase('qua0', [
      `Tem um quadro ${x.nca}: “Estamos há 212 dias sem acidentes”. Na sexta, alguém escorregou no pano que limpava o quadro.`,
      `Puseram ${x.nca} um quadro de dias sem acidentes. No primeiro dia ele caiu no pé de quem estava pendurando.`]) },
    { e: 3, f: (G, x) => { guarda(G, 'numero'); return { c: 'good', t: frase('qua1', [
      `O quadro de dias sem acidentes chegou a 999 e não tem a quarta casa. ${x.Ch} mandou comemorar. Por segurança, ninguém subiu em nada.`,
      `Novecentos e noventa e nove dias sem acidentes. No milésimo, o quadro voltou para 000, e um fiscal veio saber o que tinha acontecido.`]) }; } },
    { e: 4, f: (G, x) => frase('qua2', [
      `O quadro de dias sem acidentes voltou ao zero por sua causa. Você prendeu o dedo no próprio quadro, trocando o número.`,
      `Você virou responsável pelo quadro de dias sem acidentes. Todo dia, às sete, sobe na escada com muito cuidado.`]) }
  ] },

  ponto: { w: x => ['esc', 'pub', 'lab', 'fab', 'loja', 'hosp', 'ens', 'coz', 'port'].includes(x.W.k), n: 1, p: [
    { f: (G, x) => frase('pon0', [
      `O relógio de ponto ${x.daf} adianta quatro minutos desde antes de você. É ruim às oito e ótimo às seis.`,
      `Você descobriu que o relógio de ponto toca um sininho se bater às 8h00 cravadas. Tem gente que espera na fila por causa disso.`]) },
    { e: 4, f: (G, x) => frase('pon1', [
      `Trocaram o relógio de ponto por um leitor de digital. Reconhece todo mundo, menos você. Você entra com o dedo de ${x.c}.`,
      `O ponto agora é por reconhecimento facial. De segunda a quinta, funciona. Na sexta, com outra cara, ele não te deixa entrar.`]) },
    { e: 5, f: (G, x) => { guarda(G, 'cartao'); return { c: 'good', t: frase('pon2', [
      `Iam jogar fora o relógio de ponto velho. Você pediu o último cartão. Marca 18h04, que lá dentro eram seis em ponto.`,
      `Acharam o relógio de ponto antigo no depósito, ainda andando, ainda quatro minutos na frente. Bateram um último cartão cada um. O seu ficou com você.`]) }; } }
  ] },

  bolao: { w: x => !['aut'].includes(x.W.k), n: 1, d: G => alguem(G), p: [
    { f: (G, x, d) => frase('bol0', [
      `O bolão ${x.daf} joga os mesmos seis números desde antes de você. Um deles é a idade de um cachorro que já morreu.`,
      `Você entrou no bolão. ${d.n}, que cuida das apostas, explicou as regras: não muda número, não atrasa e não fala em ganhar.`]) },
    { e: 3, f: (G, x, d) => { guarda(G, 'bolao'); return { c: 'good', t: frase('bol1', [
      `O bolão acertou quatro números. Deu catorze reais para cada um. ${d.n} chorou. O bilhete foi emoldurado e a cópia ficou com você.`,
      `Quatro acertos no bolão. Dividido, deu catorze reais. Vocês discutiram uma tarde o que fazer com o dinheiro.`]) }; } },
    { e: 6, f: (G, x, d) => frase('bol2', [
      `Propuseram trocar os números do bolão. Houve votação, com urna. Perdeu por vinte e dois a um, e todo mundo sabe quem foi o um.`,
      `${d.n} passou o caderno do bolão para você. Junto vieram as regras: não muda número, não atrasa e não fala em ganhar.`]) }
  ] },

  radio: { w: x => ['fab', 'obra', 'coz', 'rua', 'loja', 'campo', 'port', 'vol'].includes(x.W.k), n: 1, d: G => alguem(G), p: [
    { f: (G, x, d) => frase('rad0', [
      `O rádio ${x.dca} só pega uma estação, e só se ${d.n} ficar com a mão na antena. Já deram um banquinho para ${gp(d, 'ele', 'ela')}.`,
      `O rádio ${x.dca} está preso numa estação de música triste desde março. Vocês já sabem todas. ${d.n} faz a segunda voz.`]) },
    { e: 3, f: (G, x, d) => frase('rad1', [
      `Compraram um rádio novo, que pega tudo. No terceiro dia puseram de volta o velho, com ${d.n} na antena.`,
      `O rádio velho pegou, por onze minutos, uma estação de outro país. Ninguém entendeu nada. Pararam o serviço para ouvir.`]) },
    { e: 5, f: (G, x, d) => { guarda(G, 'antena', { n: d.n }); return { c: 'good', t: frase('rad2', [`${d.n} foi embora e quebrou a antena em duas: um pedaço para levar, outro para você. O rádio agora só pega com a sua mão.`]) }; } }
  ] }
};
function W0(w) { return w[0]; }
function vivoD(G, x, d) { if (d.id == null) return true; const p = B.npc(d.id); return !!p && p.alive !== false; }
FM.ARC = ARC; FM.APEL = APEL; FM.VISTA = VISTA;

// ======================================================================
// CENAS AVULSAS: [id, lugares ('' = todos os de firma), anos de casa, texto, objeto?]
// ======================================================================
const AV = [
  // qualquer lugar com equipe
  ['disc', '', 1, x => `Festa de fim de ano ${x.dF}: ${x.ch} leu o discurso no papel, inclusive a parte em que estava escrito “pausa para emoção”.`],
  ['cesta', '', 1, x => `Sortearam uma cesta ${x.naf}. Ganhou quem organizou o sorteio, pela quarta vez. Pediram o vídeo.`],
  ['alarme', '', 1, x => `${x.c} esqueceu um despertador ligado ${x.ncx} e perdeu a chave. Toca todo dia às 14h10. Virou a hora do café.`],
  ['foto', '', 1, x => { guarda(x.G, 'foto', { n: x.c }); return `Tiraram a foto oficial da equipe. Você saiu de olho fechado, ${x.c} de costas e um entregador de pizza no meio, sorrindo. Foi a escolhida.`; }],
  ['luvas', '', 1, x => `A campanha do agasalho ${x.daf} arrecadou trinta e uma luvas, todas da mão esquerda.`],
  ['caneta', '', 2, x => { guarda(x.G, 'caneta'); return `${x.cF} fez aniversário e distribuiu canetas. As canetas não escrevem. Fizeram um bolo, e o bolo compensou.`; }],
  ['agua', '', 1, x => `Faltou água, faltou luz e a internet continuou. A equipe passou a tarde no escuro, com sede, vendo receita.`],
  ['papel', '', 2, x => `Trocaram a marca do papel higiênico ${x.naf}. A antiga voltou em quatro dias, com um pedido de desculpa por escrito.`],
  ['parab', '', 1, x => `Você cantou parabéns para ${x.c} três vezes no mesmo dia: a primeira, a de quem chegou atrasado e a da foto.`],
  ['letra', '', 1, x => `Escreveram o seu nome errado no bolo. Você pegou justo a fatia com a letra errada e resolveu a questão.`],
  ['bala', '', 2, x => { guarda(x.G, 'bala', { v: x.nlu }); return `${x.c} chorou no banheiro, e você disse a todo mundo que era rinite. No dia seguinte havia uma bala ${x.nlu}, sem bilhete.`; }],
  ['aniv2', '', 3, x => `Descobriram que você e ${x.c} fazem aniversário no mesmo mês e juntaram as festas. Um bolo, dois nomes, uma vela. Vocês dividiram o sopro.`],
  ['silen', '', 5, x => `Você e ${x.c} almoçaram juntos, sem dizer uma palavra, por uma semana. Foi uma semana ótima para todo mundo.`],
  ['carona', '', 2, x => `${x.c} te dá carona às sextas. O caminho leva quarenta minutos e o assunto, trinta e oito. Os dois últimos são de rádio.`],
  ['chuva', '', 1, x => `Caiu um temporal na hora de ir embora. Ficaram nove pessoas presas ${x.nca}, com um guarda-chuva só e um pacote de biscoito. Foi a melhor reunião do ano.`],
  ['chave', '', 4, x => `${x.Ch} te deu uma cópia da chave ${x.daf}. Ninguém explicou o motivo. Você dormiu mal a primeira semana e bem todas as outras.`],
  ['primeira', '', 6, x => `Perguntaram quem estava ${x.naf} no dia da enchente. Só você levantou a mão. Todo mundo puxou a cadeira para perto.`],
  // escritório, repartição, laboratório
  ['dedet', 'esc pub', 1, x => `Dedetização ${x.naf}: todo mundo para casa ao meio-dia. Foi a tarde mais elogiada da década.`],
  ['incen', 'esc pub lab', 1, x => `Simulado de incêndio. Você desceu doze andares de escada, esperou na calçada e voltou para uma reunião que não tinha parado.`],
  ['pombo', 'esc pub lab ens', 1, x => `Um pombo entrou na sala de reunião e ficou quarenta minutos. Foi o único que não pediu a palavra.`],
  ['elev', 'esc pub recepcionista porteiro zelador ascensorista sindico_profissional', 1, x => `O elevador parou com você, ${x.c} e o bolo de aniversário ${x.dch}. Uma hora depois, abriram a porta. Não havia mais bolo.`],
  ['oi', 'esc pub lab', 1, x => { guarda(x.G, 'oi'); return `Às três da tarde, a impressora imprimiu sozinha uma folha com a palavra “oi”. Ninguém assumiu. Responderam “oi” e deixaram na bandeja.`; }],
  ['consul', 'esc', 1, x => `Contrataram uma consultoria para descobrir por que as pessoas saíam das reuniões. A apresentação durou quatro horas. Saiu todo mundo.`],
  ['predio', 'esc pub', 2, x => `${x.c} voltou das férias e bateu ponto no andar errado por dois dias. A outra empresa elogiou o trabalho.`],
  ['sino', 'esc loja', 1, x => `Puseram um sino para tocar a cada venda. No primeiro mês ninguém aguentava mais o sino. No terceiro, sentiam falta.`],
  ['frio', 'esc pub', 1, x => `Consertaram o ar-condicionado num dia de frio. Houve um abaixo-assinado para quebrar de novo.`],
  ['senha', 'esc pub lab', 3, x => `A senha do sistema venceu e a nova não podia repetir as últimas vinte. Você está nos nomes dos cachorros dos vizinhos.`],
  ['ata', 'esc pub', 4, x => `Você escreveu a ata da reunião com um parágrafo sobre um avestruz. Foi aprovada por unanimidade. O avestruz tem até prazo.`],
  // loja, mercado, posto, salão
  ['vent', 'loja', 1, x => `Devolveram um ventilador porque “fazia vento demais”. Você trocou por um que faz menos.`],
  ['crianca', 'loja', 1, x => `Uma criança se perdeu ${x.naf}. Você anunciou no microfone. Apareceram duas mães erradas antes da certa.`],
  ['escada', 'loja', 1, x => `Contagem de estoque: sobraram onze guarda-chuvas e faltou uma escada. Ninguém sabe como se rouba uma escada.`],
  ['fregues', 'loja', 1, x => `Um freguês vem todo dia, compra uma bala e conta um capítulo da vida. Você já está no segundo casamento dele.`],
  ['troco', 'loja', 1, x => `Faltou moeda a semana inteira e você deu o troco em bala de hortelã. Na segunda, um senhor quis pagar a conta em bala.`],
  ['refrao', 'loja', 1, x => `A música ambiente travou no mesmo refrão por nove horas. À noite você lavou a louça no ritmo.`],
  ['provad', 'loja', 2, x => `Uma senhora perguntou a sua opinião sincera. Você deu. Ela levou as duas peças e voltou toda semana, só com as amigas, atrás da sua opinião sincera.`],
  ['inaug', 'loja', 4, x => `A concorrente abriu do outro lado da rua, com balão e carro de som. No segundo mês, vocês já emprestavam troco um para o outro.`],
  // fábrica e oficina
  ['sirene', 'fab', 1, x => `A sirene do almoço tocou vinte minutos antes, sozinha. Ninguém avisou a chefia. Foi um almoço memorável.`],
  ['gato', 'fab obra rua', 1, x => `Uma gata teve quatro filhotes ${x.nca}. ${cap(x.mq)} ficou dois dias sem ligar, “para manutenção”.`],
  ['tinta', 'fab', 1, x => `Na véspera da visita da diretoria pintaram o chão de amarelo. A diretoria foi embora de sapato amarelo.`],
  ['ouvido', 'fab', 5, x => `Pelo barulho, você avisou que ${x.mq} ia quebrar na quinta. Quebrou na quinta. Desde então as pessoas te perguntam do tempo e do casamento.`],
  ['alianca', 'fab coz', 1, x => `${x.c} perdeu a aliança no serviço. Abriram quarenta caixas. Estava no bolso, junto com um pedido de desculpa que ${gp(x.cp, 'ele', 'ela')} já tinha escrito.`],
  // cozinha e salão
  ['bife', 'coz', 1, x => `Um cliente devolveu o bife três vezes. Na quarta, mandaram o primeiro de volta. “Agora sim.”`],
  ['velas', 'coz', 1, x => `A luz caiu no meio do jantar. Serviram tudo à luz de celular. Foi a noite mais elogiada do ano, e agora tem fila para repetir.`],
  ['critico', 'coz', 1, x => `Um crítico famoso jantou lá e só descobriram depois. Tinha ficado na mesa que balança. Deu quatro estrelas e um calço.`],
  ['bolo2', 'coz', 1, x => `Festa para duzentas pessoas, bolo em dois carros. O segundo carro parou em outra festa, onde foi muito bem recebido.`],
  ['acucar', 'coz', 1, x => `${x.c} trocou o sal pelo açúcar num tacho de feijão. Um cliente pediu a receita. Está no cardápio.`],
  // saúde
  ['pinheiro', 'hosp', 1, x => `No plantão de Natal alguém montou um pinheiro com luvas cheias de ar. Ficou até o Carnaval, cada vez mais baixinho.`],
  ['truco', 'hosp', 1, x => { guarda(x.G, 'baralho'); return `Um paciente de noventa e um anos ensinou a equipe a jogar truco e não perdeu uma. Teve alta, deu tchau e deixou o baralho.`; }],
  ['cafe4', 'hosp', 1, x => `A máquina de café engoliu a sua moeda às quatro da manhã. Você falou coisas para ela. Às sete, ela serviu dois.`],
  ['pastel', 'hosp', 1, x => `Um senhor que tinha recebido alta voltou com uma bandeja de pastel para o andar inteiro. Foi internado de novo por excesso de abraço, segundo o prontuário de ${x.c}.`],
  // escola
  ['mae', 'ens', 1, x => `Um aluno te chamou de ${B.g('pai', 'mãe')} na frente da turma. Você respondeu “fala, filho” e seguiu a aula.`],
  ['reuniao', 'ens', 1, x => `Vieram dois pais na reunião. Um tinha errado de escola e ficou até o fim, tomando nota.`],
  ['patio', 'ens', 1, x => `Faltou caneta, faltou luz e faltou projetor. Você deu a aula no pátio, com pedrinhas no chão. Pediram outra igual.`],
  ['recado', 'ens', 1, x => { guarda(x.G, 'recado'); return `Você corrigiu noventa provas no ônibus. Na oitenta e três havia um recado no rodapé, para quem chegasse até ali. Você chegou.`; }],
  ['sinal', 'ens', 1, x => `O sinal quebrou e a escola passou uma tarde inteira no recreio, sem ninguém admitir que sabia.`],
  // rua e volante
  ['estatua', 'rua vol', 1, x => `Você fez o mesmo trajeto trezentas vezes. Na trezentos e um, reparou que a praça tem uma estátua. É de alguém com o seu sobrenome.`],
  ['infancia', 'rua vol', 1, x => `Um desvio te levou pela rua da sua infância, no horário de serviço. Você passou devagar. Buzinaram.`],
  ['cachorro', 'rua', 1, x => `Um cachorro te acompanhou por onze quarteirões. No dia seguinte esperava no mesmo poste, com um amigo.`],
  ['dente', 'vol', 1, x => { guarda(x.G, 'dente'); return `Esqueceram uma dentadura num banco. Você anunciou no fim da linha. Todo mundo fechou a boca ao mesmo tempo.`; }],
  ['pneu', 'rua vol', 1, x => `Pneu furado às seis da manhã, na chuva. Quem parou para ajudar foi exatamente quem tinha te fechado na véspera. Nenhum dos dois comentou.`],
  // obra e campo
  ['lama', 'obra', 1, x => `Choveu onze dias. No décimo segundo fez sol, e o caminhão atolou mesmo assim.`],
  ['parede', 'obra', 1, x => { guarda(x.G, 'jornal'); return `Vocês abriram uma parede e acharam um jornal velho e um bilhete do pedreiro: “fiz o melhor que deu”. Puseram outro bilhete junto e fecharam.`; }],
  ['urubu', 'obra campo', 1, x => `Um urubu levou a marmita de ${x.c}. Deixou o talher.`],
  ['porta', 'obra', 1, x => `O dono da casa mudou a porta de lugar quatro vezes. Voltou para a primeira. “Viu como faltava alguma coisa?”`],
  ['bezerro', 'campo', 1, x => `Um bezerro nasceu às três da manhã e resolveu que você era da família. Vai atrás de você até a porta do banheiro.`],
  ['espant', 'campo', 1, x => `Vestiram o espantalho com um casaco seu. Os pássaros continuaram vindo. ${x.Ch} deu bom-dia para ele duas vezes.`],
  // portaria e vigilância
  // (além do lugar, vale o nome da profissão: sofá, pijama e carta são de prédio com morador)
  ['sofa', 'porteiro zelador sindico_profissional ascensorista', 1, x => `Entregaram um sofá por engano, e ele passou três semanas ${x.nlu}. Quando vieram buscar, houve abaixo-assinado.`],
  ['sonho', 'porteiro zelador ascensorista', 1, x => `Alguém desceu de pijama às duas da manhã para contar um sonho. Você estava no sonho. Estava trabalhando.`],
  ['carta', 'porteiro zelador sindico_profissional ascensorista', 2, x => `Chegou carta para quem se mudou faz vinte anos. Você escreveu “mudou-se” e, embaixo, “boa sorte”.`],
  ['limao', 'porteiro zelador ascensorista', 1, x => `Faltou luz e você subiu quatorze andares com a compra de uma moradora. Eram dois limões. Ela te deu um.`],
  ['vagas', 'manobrista', 1, x => `Você pôs quarenta carros onde cabem trinta. Quando o primeiro quis sair, saíram todos, um por um, e voltaram em outra ordem.`],
  ['esquec', 'manobrista', 2, x => `Um cliente esqueceu o carro com você por onze meses. Você deu a partida nele toda sexta. No Natal chegou um cartão, endereçado ao carro.`],
  ['ronda', 'vigia seguranca', 1, x => `Você passou a noite vigiando uma porta. De manhã descobriram que ela não dava em lugar nenhum. Continua no roteiro da ronda.`],
  // por conta própria
  ['vizin', 'aut', 1, x => `A concorrência montou o ponto bem do lado do seu. No fim do mês vocês dividiam o guarda-sol, o troco e um inimigo em comum.`],
  ['desemp', 'aut', 1, x => `Alguém que tinha sumido por dois anos voltou e pediu “o de sempre”. Você lembrou. A pessoa ficou de olho cheio d'água por causa disso.`],
  ['folga', 'aut', 1, x => `Você se deu folga numa terça. Pediu, negou, insistiu e acabou deixando, com a condição de não virar costume.`],
  ['conf', 'aut', 1, x => `A chefia é você, o RH é você, e a confraternização de fim de ano coube num pastel. O discurso foi curto.`],
  ['indic', 'aut', 1, x => `Uma pessoa te indicou para outra, que te indicou para outra. Em dezembro você descobriu que tinha passado o ano trabalhando para uma família só.`],
  ['ferias', 'aut', 3, x => `Você avisou a clientela que ia tirar uma semana. Mandaram dois bolos, uma simpatia e a pergunta: “mas a semana inteira?”`],
  ['recibo', 'aut', 1, x => `Uma cliente antiga acertou uma conta de anos atrás com um bolo de fubá. Você somou os juros e concluiu que saiu devendo.`],
  ['chuvaA', 'aut', 1, x => `Choveu a semana inteira e não apareceu ninguém. Na segunda vieram todos juntos, cada um jurando que tinha chegado primeiro.`],
  ['precoA', 'aut', 1, x => `Você aumentou o preço um pouquinho. A clientela reclamou em coro, pagou e, no outro dia, trouxe um primo.`],
  ['cartaoA', 'aut', 1, x => `O cartão de visita saiu com o telefone errado. O senhor que atende do outro lado já marcou três serviços para você.`],
  ['ultimaA', 'aut', 3, x => `Tem um nome na sua agenda riscado e escrito de novo seis vezes. A pessoa vem toda semana, sempre pela última vez.`],
  ['domingoA', 'aut', 3, x => `Ligaram no domingo pedindo desculpa por ligar no domingo. Foram quarenta minutos de conversa. Era só para dizer que ficou bom.`]
];

// ---------- quem fica: dez, vinte, trinta, quarenta anos no mesmo lugar ----------
const MARCOS = {
  10: x => frase('m10', [
    `Dez anos ${x.nM}. Você já enterrou duas impressoras, três geladeiras e um plano de carreira com o seu nome na capa.`.replace('duas impressoras', x.W.k === 'esc' || x.W.k === 'pub' ? 'duas impressoras' : 'dois rádios'),
    `Dez anos ${x.nM}. Você sabe qual degrau range, qual torneira mente e a que horas ${x.ch} está de bom humor.`,
    `Dez anos ${x.nM}. Quem chega novo pergunta para você onde fica tudo. Você responde sem olhar, apontando com o queixo.`,
    `Dez anos ${x.nM}. O que era para ser provisório ganhou aniversário, e desta vez compraram bolo.`,
    ['obra', 'rua', 'vol', 'campo'].includes(x.W.k) ? `Dez anos ${x.nM}. Você já sabe a hora pela sombra, o dia da semana pela marmita dos outros e a chuva pelo joelho.` : `Dez anos ${x.nM}. Você já tem opinião formada sobre marca de café, estilo de chefia e o jeito certo de fechar a torneira da copa.`,
    `Faz dez anos que você entrou ${x.nF} avisando em casa que era só por uns meses.`]),
  20: x => frase('m20', [
    `Vinte anos de casa. Já tem gente trabalhando com você que nasceu depois do seu crachá.`,
    ['obra', 'rua', 'vol', 'campo'].includes(x.W.k) ? `Vinte anos ${x.nM}. Trocaram a chefia, o uniforme e o caminho. Você continua sabendo onde tem sombra a cada hora do dia.` : `Vinte anos ${x.nM}. Mudaram o piso, o sistema, o logotipo e a chefia. O sol das três da tarde continua batendo no mesmo lugar, e o lugar é seu.`,
    `Vinte anos ${x.nM}. Fizeram as contas: você passou mais tempo com ${x.c} do que com qualquer parente, e ainda não sabe o sobrenome.`,
    `Vinte anos ${x.nM}. Você ouviu a palavra “provisório” em 2 de março do primeiro ano. Continua valendo.`,
    `Vinte anos ${x.nM}. Perguntaram o segredo. Você disse que esqueceu de pedir demissão numa sexta e foi ficando.`]),
  30: x => { guarda(x.G, 'ficha'); return frase('m30', [
    `Trinta anos ${x.nM}. Procuraram a sua ficha de admissão e acharam em papel, com uma foto em que ninguém te reconheceu. Nem você, de primeira.`,
    `Trinta anos ${x.nM}. Acharam a sua ficha de admissão. Em “pretensão”, você tinha escrito “ficar até o Natal”.`,
    `Trinta anos ${x.nM}. Deram a você a ficha de admissão original, emoldurada. A letra é redonda, a foto é magra e o e-mail dá vergonha.`,
    `Trinta anos de casa. Quando alguém quer saber como era antes, mandam falar com você. Hoje te entregaram a sua ficha de admissão, porque “só você entende essa letra”. A letra é sua.`]); },
  40: x => frase('m40', [
    `Quarenta anos ${x.nM}. Deram o seu nome ${x.W.ca[0] === 'a' ? 'à' : 'ao'} ${x.W.ca[1]}. A plaquinha é de fita crepe, mas é sua.`,
    `Quarenta anos ${x.nM}. Você viu passar onze chefias. Todas disseram que iam mudar tudo, e todas aprenderam com você onde acende a luz.`,
    `Quarenta anos ${x.nM}. Quiseram te dar uma placa de prata. Você perguntou se dava para trocar por um ventilador, e deu.`,
    `Quarenta anos ${x.nM}. Na homenagem, pediram que você dissesse umas palavras. Você explicou como se desliga o registro geral da água, porque ninguém mais sabia.`])
};
const MARCA = {
  10: () => B.freshPick('fm_a10', [`Dez anos por conta própria. Você já se demitiu onze vezes e se recontratou todas, com o mesmo salário.`, `Dez anos nesse serviço, sem chefe. Você se deu os parabéns, um dia de folga e uma bronca por causa da folga.`]),
  20: () => B.freshPick('fm_a20', [`Vinte anos por conta própria. Os filhos dos primeiros clientes agora chegam sozinhos e pedem o desconto da família.`, `Vinte anos nesse serviço. Já tem gente que marca com você e só depois pergunta o que você faz.`]),
  30: () => B.freshPick('fm_a30', [`Trinta anos por conta própria. Perguntaram se você era franquia.`, `Trinta anos nesse serviço. O filho de um cliente antigo pediu para aprender, e você cobrou o que cobraram de você: nada e muita paciência.`]),
  40: () => B.freshPick('fm_a40', [`Quarenta anos por conta própria. Quando você falta, a rua pergunta.`, `Quarenta anos nesse serviço. Usam você como ponto de referência para ensinar caminho.`])
};
// ---------- quem troca muito: outra história, igualmente boa ----------
const ORD = ['', 'Primeiro', 'Segundo', 'Terceiro', 'Quarto', 'Quinto', 'Sexto', 'Sétimo', 'Oitavo', 'Nono', 'Décimo'];
const HOP = [
  ['cracha', (x, n) => `${ORD[n] || 'Mais um'} crachá da sua vida. Você já sabe a ordem: banheiro, café, quem manda, quem parece que manda.`, (x, n) => x.yrs <= 1 && n <= 10],
  ['entrev', (x, n) => `Na entrevista perguntaram por que tantos empregos. Você disse “curiosidade”. Anotaram “inquiet${x.o}” e te contrataram do mesmo jeito.`, x => x.yrs <= 1],
  ['ex', (x, n, a) => `No emprego novo você deu de cara com ${a.o}, ${do_([a.a, a.n])}. Vocês fizeram a mesma cara de quem se encontra saindo do cinema no meio do filme.`, (x, n, a) => x.yrs <= 2 && !!a.o],
  ['grupos', (x, n) => `Você continua em ${NUM[n - 1] || n - 1} grupos de ex-firma. Num deles só dão parabéns. Em outro ainda discutem o sumiço de um pudim.`],
  ['embora', (x, n, a) => `Você ficou bom em ir embora: devolve a chave do armário, abraça todo mundo e não escreve texto comprido. ${cap(o_([a.a, a.n]))} ainda usa a sua despedida como modelo.`.replace('ficou bom', B.g('ficou bom', 'ficou boa')), x => x.yrs >= 1],
  ['cabelo', (x, n) => `Arrumando uma caixa, você achou ${NUM[n] || n} crachás de ${NUM[n] || n} empregos. O cabelo é de uma pessoa diferente em cada um.`, x => x.yrs >= 2],
  ['planilha', (x, n, a) => `${x.Af} usa um jeito de fazer que você inventou ${no_([a.a, a.n])}. Chamam de “método”. Você assistiu ao treinamento sem levantar a mão.`],
  ['refer', (x, n, a) => `Ligaram pedindo referência sobre você e discaram o seu próprio número. Você se recomendou, com moderação.`],
  ['traduz', (x, n) => `Cada lugar tem um nome para a mesma coisa. Você já trabalhou em ${NUM[n] || n} e virou tradut${B.g('or', 'ora')}: explica para o pessoal novo o que ${x.ch} quis dizer.`, x => x.yrs >= 1],
  ['cafe', (x, n) => `Depois de ${NUM[n] || n} empregos, você tem um ranking de cafés. ${x.cF} está em penúltimo. Em último, um lugar que servia chá e dizia que era café.`]
];
const NUM = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'quatorze'];

// ---------- o bilhete no fundo da gaveta, de quem veio antes ----------
const BILH = [
  a => `Se você achou isto, já ficou mais tempo do que pretendia. Eu também.`,
  a => `A chave pequena não abre nada. Guardei vinte anos para ter certeza.`,
  a => `Não aceite cuidar da festa de fim de ano. Se já aceitou, sinto muito.`,
  a => `Devo cinco reais ao rapaz do café. Se ele ainda estiver aí, pague, por favor.`,
  a => `Ninguém vai ler isto, então vou dizer: eu gostava daqui.`,
  a => `O lugar é bom. O ventilador faz barulho até maio, depois acostuma.`,
  a => `Deixei uma planta. Ela finge que morre em agosto. Não acredite.`,
  a => `No primeiro dia eu também procurei a tomada.`
];

// ======================================================================
// PAPELADA: 13º, férias vencidas, FGTS, dissídio e Leão passam por aqui. No máximo uma linha por ano, e só quando há algo a dizer.
// O dinheiro já entrou ou saiu em quem chama; aqui só se decide o que vira texto. A tela “Meu emprego” guarda os últimos papéis.
// ======================================================================
let PAP = null; // { y, L: [{ k, t, c, w, f }] }
const CAD = [10000, 100000, 1000000];
const pct = r => String(Math.round(r * 1000) / 10).replace('.', ',') + '%';
const naPapelada = (G, i) => { if (!PAP || PAP.y !== G.year || PAP.G !== G) PAP = { G, y: G.year, L: [] }; PAP.L.push(i); };
FM.papel = (k, t, c, d) => {
  const G = B.G; if (!G || !G.me) return B.log(t, c);
  if (!B.enxuto() || !(B.diario && B.diario.noAno && B.diario.noAno()) || G.dead) return logCru(t, c);
  semSorte(() => {
    const s = st(G), x = d || {};
    if (k === '13') { const um = !s.d13 && !s.cf.length && G.year - (s.y0 || G.year) <= 3; s.d13 = 1; naPapelada(G, { k, w: um ? 2 : 0, f: frase('p13', ['o 13º virou pneu', 'o 13º pagou o IPVA antes de existir', 'o 13º durou três dias', 'metade do 13º foi presente e a outra metade foi janeiro', 'o 13º consertou a geladeira']), um: () => frase('p13u', [
      `O seu primeiro 13º! Você fez uma lista com onze coisas. Deu para a primeira e para o frete da segunda.`,
      `Caiu o primeiro 13º da sua vida. Você andou o dia inteiro com cara de quem sabe de alguma coisa.`,
      `Primeiro 13º. Você jurou guardar metade e guardou: metade do recibo.`]) }); }
    else if (k === 'fer') naPapelada(G, { k, w: 0, f: frase('pfer', ['as férias vencidas saíram na marra', 'o RH te mandou descansar por escrito', 'você tirou as férias que iam vencer']) });
    else if (k === 'fg') naPapelada(G, { k, w: 0, f: '' });
    else if (k === 'pj') naPapelada(G, { k, w: 1.5, f: 'a nota fiscal de dezembro saiu em dezembro', um: () => t });
    else if (k === 'dis') naPapelada(G, { k, w: x.r >= 0.05 ? 2 : 1, f: `${G.country === 'BR' ? 'o dissídio' : 'o reajuste'} deu ${pct(x.r)}`, um: () => { const ds = G.country === 'BR' ? 'dissídio' : 'reajuste'; const y = B.G.job ? ctx(B.G) : null, q = y ? y.c : 'Alguém'; return frase('pdis', [
      `O ${ds} deu ${pct(x.r)}. ${q} levou a calculadora para o almoço e provou que dava um pastel por semana.`,
      `${cap(ds)} de ${pct(x.r)}. No mesmo dia subiu o preço do almoço, e ninguém conseguiu provar que foi combinado.`,
      `Saiu o ${ds}: ${pct(x.r)}. A inflação mandou lembranças. Mesmo assim, teve quem batesse palma.`]); } });
    else if (k === 'ir') naPapelada(G, { k, w: x.w, f: x.f, um: x.um || (() => t), c });
  });
};
// o FGTS só é notícia quando muda de tamanho
const degrauFG = G => {
  const v = G.ep && G.ep.fg || 0, s = st(G), i = CAD.filter(z => v >= z).length, a = s.fg || 0;
  if (i < a) { s.fg = i; return; }
  if (i > a) { s.fg = i; const n = R$(redondo(P(CAD[i - 1]))); if (s.f0) naPapelada(G, { k: 'fgm', w: 2, f: `o FGTS passou de ${n}`, um: () => frase('pfg', [
    `O FGTS passou de ${n}. Você abriu o aplicativo, olhou e fechou, como quem confere uma criança dormindo.`,
    `${n} de FGTS. Está no seu nome e mora na casa de outra pessoa.`,
    `O seu FGTS passou de ${n}. Só dá para pegar se te mandarem embora, e a chefia também sabe disso.`,
    `Alguém perguntou no almoço quanto cada um tinha de FGTS. Você disse “passou de ${n}”, e a conversa mudou para futebol.`, `O FGTS chegou a ${n}. É um dinheiro que só abraça quem vai embora.`, `${n} de FGTS. Você contou em casa, e cada um já tinha gastado de um jeito.`, `O extrato do FGTS mostrou ${n}. No ano, rendeu uma coxinha e meia.`, `O seu FGTS passou de ${n}. Você pensou em casa própria. A casa própria estava pensando em outra pessoa.`]) }); }
  s.f0 = 1;
};
const CABE = [
  L => `Ano de papel: ${L}.`,
  L => `${cap(L)}. Você guardou tudo numa pasta escrita “importante”, ao lado das outras três escritas “importante”.`,
  L => `Na pasta dos papéis deste ano: ${L}.`,
  L => `${cap(L)}. O resto do ano não veio em duas vias.`,
  L => `Os papéis do ano: ${L}. Você assinou todos no mesmo lugar, onde tinha um x.`
];
B.on('afterYear', G => {
  if (!G || G.dead || !G.me) { PAP = null; return; }
  semSorte(() => { if (G.job && G.ep && G.ep.cur && G.ep.cur.reg === 'clt') degrauFG(G); });
  const L = PAP && PAP.G === G && PAP.y === G.year ? PAP.L : []; PAP = null;
  if (!L.length) return;
  semSorte(() => {
    const s = st(G);
    for (const i of L) if (i.f) { s.pp.push([G.year, i.f]); } s.pp = s.pp.slice(-6);
    const D = L.filter(i => i.w >= 1.5); if (!D.length) return;
    // sem nada de peso, o assunto espera; dois anos seguidos de papel cansam
    const forte = D.some(i => i.w >= 3); if (!forte && s.py != null && G.year - s.py < 3) return;
    s.py = G.year;
    const J = L.filter(i => i.f && (i.w >= 1 || (D.length && L.length <= 3)));
    if (D.length === 1 && J.length < 2) { const i = D[0]; B.log(i.um(), i.c || ''); return; }
    // o que tem valor em dinheiro abre a lista
    const F = J.sort((a, b) => b.w - a.w).slice(0, 4).map(i => i.f);
    if (F.length < 2) { const i = D[0]; B.log(i.um(), i.c || ''); return; }
    const c = L.find(i => i.c && i.w >= 3); B.log('🗂️ ' + frase('pcab', CABE)(lista(F)), c ? c.c : '');
  });
}, 88);

// ======================================================================
// O DIÁRIO: linhas de outros pacotes que falam de trabalho passam por aqui antes de sair
// ======================================================================
const nIR = G => { const l = G.fz && G.fz.ir && G.fz.ir.last; return l ? l.net : 0; };
const FIXA = [
  // declaração do IR: a zerada não conta nada; a que mexe no bolso entra na papelada
  [/^🦁 (Sua primeira declaração|Em abril, você entregou)/, (m, t, c, G) => {
    if (!B.enxuto() || !G.fz || !G.fz.ir) return t;
    const net = nIR(G), v = R$(Math.abs(net)), um = /primeira/.test(m[1]);
    if (Math.abs(net) < P(150)) FM.papel('ir', t, '', { w: um ? 2 : 0, f: um ? 'a primeira declaração de Imposto de Renda deu zero' : 'o Leão bocejou', um: () => frase(G.txLog ? 'ir1b' : 'ir1', G.txLog ? [
      `Primeira declaração de Imposto de Renda. O Leão já conhecia você dos cachês. Levou vinte minutos e, desta vez, deu zero.`,
      `Você entregou a sua primeira declaração de Imposto de Renda. O Leão já tinha passado antes, sem formulário. Deu zero, e você conferiu três vezes.`] : [
      `Primeira declaração de Imposto de Renda. Você reservou o domingo, uma garrafa de café e todas as canetas. Levou vinte minutos e deu zero.`,
      `Você entregou a sua primeira declaração de Imposto de Renda e ficou olhando para a tela. Deu zero. Você esperava pelo menos uma música.`]) });
    else FM.papel('ir', t, c, { w: 3, f: net < 0 ? `o Leão devolveu ${v}` : `o Leão ficou com ${v}` });
    return null;
  }],
  [/^🦁 .*?(R\$ [\d.]+)/, (m, t, c, G) => { if (!/^🦁 (O Leão levou|Imposto de renda sobre|Você juntou os recibos|Deu )/.test(t) || !B.enxuto()) return t; FM.papel('ir', t, c, { w: 3, f: `o Leão ficou com ${m[1]} do que entrou por fora` }); return null; }],
  // a aposentadoria de um colega tinha uma frase só; e é ela que começa a história de quem volta para o café
  [/^(\S+) se aposentou\. Ganhou da firma um relógio de parede, um bolo de fubá e jurou nunca mais abrir uma planilha\.( Vocês continuam se falando\.)?$/, (m, t, c, G) => {
    if (!vale(G)) return B.mesa(G) ? t : t.replace('jurou nunca mais abrir uma planilha', 'prometeu nunca mais acordar antes das nove');
    const x = ctx(G), p = G.npcs.find(q => q.first === m[1] && q.alive && /^Aposentad/.test(q.job || '')), g = p ? p.g : 'm';
    if (x.W.k !== 'aut' && !x.s.ar.volta) x.s.ar.volta = [0, G.year, { n: m[1], g, id: p ? p.id : null }];
    return frase('apo', [
      `${m[1]} se aposentou ${x.dF}. Ganhou um relógio de parede, coisa que ${gp({ g }, 'ele', 'ela')} tinha jurado nunca mais olhar.`,
      `Último dia de ${m[1]} ${x.naf}. Bolo de fubá, cartão assinado e um discurso que ${gp({ g }, 'ele', 'ela')} trouxe pronto há seis anos.`,
      `${m[1]} se aposentou. Limpou ${x.cx} em cinco minutos e passou duas horas se despedindo da cafeteira.`,
      `${m[1]} se aposentou e deixou para você a caneca, a senha do armário e uma lista de quem não gosta de quem.`]);
  }],
  [/^A equipe ganhou (um chefe novo|uma chefe nova): (.+?), que chegou já pedindo "um panorama geral" de tudo\.$/, (m, t, c, G) => {
    if (!vale(G)) return t; const x = ctx(G), f = /uma/.test(m[1]);
    return frase('chg', [t,
      `Chefia nova ${x.naf}: ${m[2]}. No primeiro dia mudou a mesa de lugar. No segundo, mudou de volta e disse que era um teste.`,
      `${m[2]} é ${f ? 'a sua nova chefe' : 'o seu novo chefe'}. Decorou o nome de todo mundo em uma tarde e errou só o seu, com muita segurança.`,
      `Chegou ${m[2]} para chefiar a equipe. Disse que a porta estaria sempre aberta. A sala não tem porta.`]);
  }],
  [/^(\S+) deixou de ser só colega e virou (amigo|amiga) de verdade: manda bom-dia, aparece no seu aniversário e leva bolo sem ninguém pedir\.$/, (m, t, c, G) => {
    if (!vale(G)) return t; const x = ctx(G), f = m[2] === 'amiga';
    return frase('ami', [t,
      `${m[1]} apareceu na sua casa num sábado, sem assunto de trabalho. Ficou até a janta. Colega vai embora antes da louça.`,
      `Você ligou para ${m[1]} de madrugada, com um problema que não era do serviço. ${f ? 'Ela' : 'Ele'} atendeu no segundo toque. Virou ${m[2]}.`,
      `${m[1]} e você descobriram que se conhecem há anos e nunca tinham falado de outra coisa que não fosse ${x.af}. Agora falam de tudo. Virou ${m[2]} de verdade.`,
      `${m[1]} guardou para você o último pedaço de bolo ${x.dca}, embrulhado e com nome. É assim que começa uma amizade.`]);
  }],
  // frases de escritório ditas de quem trabalha de capacete, de avental ou na rua
  [/dentro do escritório\.$/, (m, t, c, G) => (!G.job || B.mesa(G) ? t : t.replace('dentro do escritório', no_(lugarDe(G.job.id).ca)))]
];
// cenas de qualquer emprego que falam em escritório, copa e planilha: a frase vai para o lugar de quem está lendo
for (const id of ['wk_peixe', 'wk_fofoca', 'wk_vaquinha', 'wk_estagiario', 'a_aumento', 'hol_copa_expediente']) {
  const e = B.EVENTS.find(z => z.id === id); if (!e) { console.error('firma: cena que não existe', id); continue; }
  const T1 = f => (typeof f === 'function' ? function () { return B.noLugar(f.apply(this, arguments)); } : typeof f === 'string' && /escritório|copa|planilha/.test(f) ? () => B.noLugar(f) : f);
  const R1 = f => function () { const r = f.apply(this, arguments); if (r && typeof r.t === 'string') r.t = B.noLugar(r.t); return B.noLugar(r); };
  e.text = T1(e.text); e.title = T1(e.title); if (e.fx) e.fx = R1(e.fx); (e.choices || []).forEach(c => { c.t = T1(c.t); if (c.fx) c.fx = R1(c.fx); });
}
const log1 = B.log;
const logCru = function (t, c) { return log1.call(B, t, c); };
let SAI = null; // saída do emprego em andamento: as linhas de “ex-colega” esperam para ver se a gaveta tem algo a dizer
B.log = function (t, c, dica) {
  const G = B.G;
  if (typeof t === 'string' && G && G.me && !G.dead) {
    if (SAI && /ex-colega|^Sem crachá, /.test(t) && !/sem crachá\. O almoço/.test(t)) { SAI.push([t, c]); return; }
    for (const [re, fn] of FIXA) {
      const m = re.exec(t); if (!m) continue;
      let r = t; try { r = semSorte(() => fn(m, t, c, G)); } catch (e) { console.error('firma linha', e); r = t; }
      if (r === null) return;
      return log1.call(this, r, c, dica);
    }
  }
  return log1.apply(this, arguments);
};

// ======================================================================
// POPUPS: cenas que nascem do que já aconteceu ali. Nenhum popup a mais: cada uma entra no lugar de um popup morno que ia sair
// ======================================================================
const perf = d => { const j = B.G.job; if (j && j.perf != null) j.perf = B.clamp(j.perf + d); };
const boa = (t, c) => ({ t, c: c || 'good' });
const chf = d => { const p = B.npcs('chefe')[0]; if (p) B.bond(p, d); };
const arc = (G, id) => (G.fm && G.fm.ar && G.fm.ar[id]) || null;
const emPasso = (G, id, a, b) => { const z = arc(G, id); return !!z && z[0] >= a && z[0] <= b; };
const casa = G => (G.fm ? G.year - G.fm.y0 : 0);
const BEST = { esc: 'apagou a pasta com o trabalho de três meses', pub: 'carimbou “indeferido” em duzentos pedidos aprovados', lab: 'desligou a geladeira das amostras para carregar o celular', loja: 'derrubou a prateleira das conservas', fab: 'travou a esteira com o próprio crachá', coz: 'queimou o molho de oitenta jantares', hosp: 'trocou as fichas de duas pacientes com o mesmo nome', ens: 'mandou a prova para o grupo dos alunos, um dia antes', rua: 'entregou a carga inteira no endereço errado', vol: 'raspou o carro todo no portão', obra: 'levantou uma parede no lugar da porta', campo: 'deixou a porteira aberta a noite toda', port: 'deixou entrar um estranho que disse ser o dono', palco: 'soltou a cortina no meio da cena' };
// (cond só responde “sim” de dentro do sorteio do pacote: para o sorteio do ano, estas cenas não existem e a conta sai igual)
const CN = {};
const cena = (id, d) => { CN[id] = B.ev(Object.assign({ id, min: 18, max: 80, p: 0 }, d, { cond: G => dentro && !!G.job && vale(G) && !!G.fm && G.fm.s === carimbo(G) && d.cond(G) })); };

cena('fm_c_erro', { cond: G => emPasso(G, 'novato', 1, 2) && !arc(G, 'novato')[2].v, icon: '🫣', dx: (G, c) => `O erro de ${c.n} no trabalho`, title: 'Quem foi?',
  setup: G => { const d = arc(G, 'novato')[2], x = ctx(G); return { n: d.n, g: d.g, nv: x.nv(d), f: BEST[x.W.k] || BEST.esc, ch: x.Ch }; },
  text: (G, c) => `${c.n}, ${gp(c, 'o', 'a')} ${c.nv}, ${c.f}. ${c.ch} reuniu a equipe e perguntou quem foi. ${c.n} está olhando para o chão.`,
  choices: [
    { t: '“Fui eu.”', fx: (G, c) => { const a = arc(G, 'novato'); if (a) a[2].v = 2; perf(-3); B.stat('karma', 3); return boa(`Você disse “fui eu”. ${c.ch} fez cara de quem não acreditou e anotou assim mesmo. ${c.n} não falou nada. A semana inteira, o seu café apareceu pronto.`); } },
    { t: '“A gente conserta. Depois vê quem foi.”', fx: (G, c) => { const a = arc(G, 'novato'); if (a) a[2].v = 1; perf(1); B.stat('hea', -1); return boa(`Vocês ficaram até as dez da noite. Metade se salvou, a outra metade ficou melhor do que era. Ninguém perguntou de novo quem tinha sido.`); } },
    { t: (G, c) => `Apontar para ${c.n}`, fx: (G, c) => { const a = arc(G, 'novato'); if (a) a[2].v = -2; perf(2); B.stat('karma', -3); return boa(`Você apontou. Era verdade, e mesmo assim a sala ficou em silêncio. ${c.n} agradeceu a sinceridade com uma educação que foi com você até em casa.`, 'bad'); } }
  ] });

cena('fm_c_janela', { cond: G => !!lugarDe(G.job.id).jan && !arc(G, 'janela') && casa(G) >= 2, icon: '🪟', dx: 'O lugar da janela no trabalho', title: 'O lugar da janela',
  setup: G => { const p = alguem(G); return { n: p.n, g: p.g, v: B.rand(0, VISTA.length - 1) }; },
  text: (G, c) => `Vagou o lugar do lado da janela. Só duas pessoas pediram: você e ${c.n}, que está a dois anos de se aposentar e nunca pegou sol no serviço.`,
  choices: [
    { t: 'Ficar com a janela', fx: (G, c) => { st(G).ar.janela = [1, G.year, { v: c.v }]; B.stat('hap', 4); return boa(`Você ficou com o lugar. Dá para ver ${VISTA[c.v][1]}. ${c.n} deu os parabéns e virou o porta-retrato de lado, para pegar pelo menos o reflexo.`); } },
    { t: (G, c) => `Deixar para ${c.n}`, fx: (G, c) => { B.stat('karma', 3); B.stat('hap', 2); return boa(`${c.n} pôs um vaso, um rádio e uma almofada. Às três, quando bate sol, te chama para tomar café lá. O sol dura onze minutos.`); } },
    { t: 'Propor um rodízio', fx: (G, c) => (B.chance(0.5) ? boa(`Segunda, quarta e sexta, você. Terça e quinta, ${c.n}. Funcionou tão bem que na sexta aparecem os dois.`) : `O rodízio precisou de uma escala, a escala precisou de uma reunião, e a reunião foi marcada na sala sem janela.`) }
  ] });

cena('fm_c_pote', { cond: G => emPasso(G, 'pote', 1, 2) && G.fm.ob.some(z => z.k === 'tampa'), icon: '🥡', dx: 'O pote azul do trabalho', title: 'O pote azul',
  setup: G => { const d = arc(G, 'pote')[2], x = ctx(G); return { n: d.n, g: d.g, ca: x.dca }; },
  text: (G, c) => `Procurando um copo no armário ${c.ca}, você achou um pote azul sem tampa, com o nome de ${c.n} numa fita. Você levantou a fita. Embaixo dela estava o seu.`,
  choices: [
    { t: 'Buscar a tampa e encaixar', fx: (G, c) => { const a = arc(G, 'pote'); if (a) { a[0] = 3; a[1] = G.year; } troca(G, 'tampa', 'pote'); B.stat('hap', 5); return boa(`Você encaixou a tampa sem dizer nada. Fez “clic”. ${c.n} ficou da cor da parede, devolveu o pote e, no dia seguinte, trouxe estrogonofe dentro.`); } },
    { t: 'Colar um bilhete debaixo da fita: “sei”', fx: (G, c) => { B.stat('hap', 4); return `${c.n} achou o bilhete na segunda. Passou a semana oferecendo carona para todo mundo, para garantir.`; } },
    { t: 'Fechar o armário', fx: G => { B.stat('karma', 1); return `Você fechou a porta e ficou com a tampa. Agora vocês têm metade da história cada um, e só você sabe disso.`; } }
  ] });

cena('fm_c_vaquinha', { cond: G => emPasso(G, 'vaquinha', 1, 1), icon: '✉️', dx: 'A vaquinha para você', title: 'O envelope da vaquinha',
  setup: G => ({ c: colega(G).n }),
  text: () => `O envelope da vaquinha parou na sua mão, por engano. Na frente, a lápis, está o seu nome. Dentro tem ${R$(P(87))} e uma lista de sugestões. A primeira é “livro?”. A segunda é “não lê”.`,
  choices: [
    { t: 'Fechar e passar adiante', fx: (G, c) => { avanca(G, 'vaquinha'); guarda(G, 'envelope'); B.stat('hap', 5); return boa(`Você passou o envelope sem piscar. Na sexta, fez a melhor cara de surpresa da sua vida. ${c.c} filmou e disse que dava para ver que você já sabia.`); } },
    { t: 'Acrescentar “fone de ouvido”, com a outra mão', fx: G => { avanca(G, 'vaquinha'); guarda(G, 'envelope'); B.stat('hap', 5); return boa(B.chance(0.5) ? `Na sexta você ganhou um fone de ouvido e um livro. O fone era bom. O livro também, mas isso você só descobriu em agosto.` : `Você ganhou um livro. Na dedicatória: “a gente conhece a sua letra, até com a outra mão”.`); } },
    { t: 'Conferir quem ainda não deu', fx: G => { avanca(G, 'vaquinha'); B.stat('karma', -1); B.stat('hap', 2); return `Faltavam quatro. Você passou a semana sendo especialmente simpátic${B.o()} com os quatro. Dois deram em dobro, e ninguém entendeu o clima.`; } }
  ] });
const avanca = (G, id) => { const a = arc(G, id); if (a) { a[0]++; a[1] = G.year; } };

cena('fm_c_quinta', { cond: G => emPasso(G, 'volta', 1, 3) && vivoD(G, null, arc(G, 'volta')[2]), icon: '☕', dx: (G, c) => `A visita de ${c.n} ao trabalho`, title: 'Cinco minutos',
  setup: G => { const d = arc(G, 'volta')[2], x = ctx(G); return { n: d.n, g: d.g, lu: x.lu }; },
  text: (G, c) => `É quinta. ${c.n}, que já se aposentou, terminou o café e ficou olhando para ${c.lu}. “Posso sentar cinco minutos? Só para ver uma coisa.”`,
  choices: [
    { t: 'Deixar, e demorar no café', fx: (G, c) => { B.stat('hap', 4); B.stat('karma', 2); return boa(`Quando você voltou, ${c.n} tinha resolvido uma pendência sua de três semanas e arrumado tudo por tamanho.`); } },
    { t: 'Sentar do lado e pedir para aprender', fx: (G, c) => { perf(4); B.stat('int', 1); return boa(`${c.n} te mostrou um jeito que não está em manual nenhum. Leva metade do tempo. “Por que você nunca contou?” “Ninguém perguntou.”`); } },
    { t: 'Explicar que a regra não deixa', fx: (G, c) => { B.stat('hap', -3); B.stat('karma', -2); return boa(`${c.n} disse que claro, que imagina, e lavou a xícara. Na quinta seguinte não veio. Na outra veio, e ficou em pé.`, 'bad'); } }
  ] });

cena('fm_c_cracha', { cond: G => emPasso(G, 'apelido', 1, 2), icon: '🏷️', dx: 'O crachá novo', title: 'Como você quer ser chamad(o)?'.replace('(o)', 'o'),
  setup: G => { const a = APEL[arc(G, 'apelido')[2].i], x = ctx(G); return a ? { i: arc(G, 'apelido')[2].i, naf: x.Naf, dch: x.dch } : null; },
  text: (G, c) => `Vão refazer os crachás, e o formulário tem um campo novo: “como prefere ser chamad${B.o()}”. ${c.naf}, ninguém diz o seu nome há anos. Dizem “${apel(c.i)}”.`,
  choices: [
    { t: (G, c) => `Escrever “${apel(c.i)}”`, fx: (G, c) => { const a = arc(G, 'apelido'); if (a) { a[0] = 3; a[1] = G.year; } guarda(G, 'placa', { v: apel(c.i) }); B.stat('hap', 5); return boa(`Saiu impresso: “${apel(c.i)}”, com foto séria. A catraca pensou um pouco e ficou verde.`); } },
    { t: 'Escrever o seu nome', fx: G => `Chegou o crachá com o seu nome, sem nenhum erro. Duas pessoas perguntaram de quem era.` },
    { t: (G, c) => `Escrever o nome ${c.dch}`, sub: 'arriscado', fx: G => { perf(-2); B.stat('hap', 6); return `Por uma semana, a lista de ramais teve duas chefias. Você recebeu três pedidos de folga e aprovou todos.`; } }
  ] });
CN.fm_c_cracha.title = () => `Como você quer ser chamad${B.o()}?`;
const apel = i => { const a = APEL[i] || APEL[0]; return B.g(a[0], a[1]); };

cena('fm_c_ponto', { cond: G => casa(G) >= 1 && !['aut', 'palco'].includes(lugarDe(G.job.id).k), icon: '🕗', dx: (G, c) => `Bater o ponto para ${c.n}`, title: 'Bate o ponto pra mim?',
  setup: G => { const c = colega(G), x = ctx(G); return { n: c.n, g: c.g, id: c.id || null, ch: x.Ch, ch2: x.ch }; },
  text: (G, c) => `Mensagem de ${c.n} às 7h51: “Bate o ponto pra mim? Depois eu explico.” Leva oito segundos e, segundo o regulamento, dá justa causa.`,
  choices: [
    { t: 'Bater', sub: 'arriscado', fx: (G, c) => { const p = c.id && B.npc(c.id); if (B.chance(0.75)) { if (p) B.bond(p, 6); B.stat('hap', 2); return boa(`Você bateu. ${c.n} chegou às nove, com a cara inchada e um pacote de pão de queijo. Explicou no almoço. Você faria de novo.`); } perf(-6); chf(-4); if (p) B.bond(p, 4); return boa(`${c.ch} era a pessoa atrás de você na fila. A bronca foi para duas pessoas, e o pão de queijo chegou no meio dela.`, 'bad'); } },
    { t: 'Avisar que vai haver um atraso', fx: (G, c) => { perf(1); return `Você contou para ${c.ch2} que ${c.n} ia se atrasar por causa de um problema em casa. Você não sabia se era. Era.`; } },
    { t: 'Fingir que estava sem sinal', fx: (G, c) => { const p = c.id && B.npc(c.id); if (p) B.bond(p, -4); B.stat('hap', -2); return `Às onze você respondeu “nossa, só vi agora”. Os dois tracinhos estavam azuis desde as 7h52.`; } }
  ] });

cena('fm_c_senha', { cond: G => casa(G) >= 2 && ['esc', 'pub', 'lab', 'loja', 'hosp', 'ens', 'port'].includes(lugarDe(G.job.id).k), icon: '🏖️', dx: 'Ligaram nas suas férias', title: 'Segundo dia de férias',
  setup: G => ({ n: colega(G).n }),
  text: (G, c) => `Segundo dia das suas férias, e ${c.n} ligou: “É rapidinho. Onde fica a senha do sistema?” Fica num papel, colado embaixo da mesa. Embaixo desse papel tem outro, e esse é pessoal.`,
  choices: [
    { t: 'Dizer onde está', fx: (G, c) => { B.stat('hap', 2); return `Você ouviu a mesa sendo levantada, um silêncio e uma risada. Quando voltou, ninguém falou da sua lista “o que eu faria se ganhasse na loteria”. Só perguntaram do barco.`; } },
    { t: 'Ditar de cabeça', fx: (G, c) => (B.chance(0.5) ? (perf(2), boa(`Dezesseis letras, dois números e um cifrão, sem respirar. Do outro lado da linha, bateram palma.`)) : (B.stat('hap', 3), `Você errou três vezes e bloqueou o sistema até segunda. Mandaram todo mundo para casa. Nunca gostaram tanto de você.`)) },
    { t: 'Não atender', fx: () => { perf(-2); B.stat('hap', 5); return `Você olhou o celular tocar até parar. Foi o som mais bonito da viagem.`; } }
  ] });

cena('fm_c_telao', { cond: G => casa(G) >= 9 && lugarDe(G.job.id).k !== 'aut', icon: '📽️', dx: 'A homenagem na festa da firma', title: 'Apagaram a luz',
  setup: G => { const x = ctx(G), o = x.s.ob.find(z => z.y <= G.year - 5 && z.k !== 'cracha' && !/^d_/.test(z.k)); return { F: x.dF, y: o ? o.y : x.s.y0, o: o ? noO(o) : 'um copo de refrigerante', q: arc(G, 'cafe') && arc(G, 'cafe')[2].n ? DON(Object.assign({ g: 'f' }, arc(G, 'cafe')[2])) : null }; },
  text: (G, c) => `Festa de fim de ano ${c.F}. Apagaram a luz para uma homenagem. No telão, uma foto sua de ${c.y}, com outro cabelo, segurando ${c.o}. Pediram discurso.`,
  choices: [
    { t: 'Dizer umas palavras', fx: () => { B.stat('hap', 6); perf(2); return boa(`Você falou dois minutos. Citou quem já tinha ido embora, errou um nome e onze pessoas corrigiram ao mesmo tempo. Os celulares ficaram no bolso.`); } },
    { t: () => `“${B.g('Esse', 'Essa')} aí não sou eu.”`, fx: () => { B.stat('hap', 5); return `“${B.g('Esse', 'Essa')} aí não sou eu.” O telão passou para a foto seguinte: você, de frente, com crachá.`; } },
    { t: 'Perguntar quem tirou a foto', fx: (G, c) => { B.stat('hap', 4); return c.q ? boa(`Tinha sido ${c.q}, do café, que naquele ano levou a máquina de casa para gastar o filme. No fundo da foto dá para ver a garrafa térmica.`) : `Ninguém sabia. No chão da foto dá para ver a sombra de quem tirou, com o braço levantado. Passaram a noite comparando sombras.`; } }
  ] });

cena('fm_c_luz', { cond: G => casa(G) >= 4 && !!B.npcs('chefe')[0] && lugarDe(G.job.id).k !== 'aut', icon: '🌆', dx: '“Você é feliz aqui?”', title: 'Sexta, sete da noite',
  setup: G => { const x = ctx(G); return { ch: x.Ch, chm: x.ch, ele: x.ele, naf: x.naf }; },
  text: (G, c) => `Só ficaram você e ${c.chm}. Na hora de apagar a luz, ${c.ele} parou na porta: “Você é feliz aqui?” Não tinha cara de pergunta de formulário.`,
  choices: [
    { t: 'Responder a verdade', fx: (G, c) => { chf(6); B.stat('hap', 3); return boa(`A verdade era comprida. ${c.ch} puxou uma cadeira. Vocês saíram às nove, e na segunda estava tudo igual, menos o bom-dia.`); } },
    { t: 'Devolver a pergunta', fx: (G, c) => { chf(4); B.stat('hap', 3); return `${c.ch} pensou um tempo e respondeu: “Às terças.” Apagou a luz e foi embora assobiando.`; } },
    { t: '“Sou, sim, claro.”', fx: (G, c) => { perf(2); B.stat('hap', -1); return `${c.ch} fez que sim com a cabeça e saiu. Você ficou mais um minuto no escuro, conferindo.`; } }
  ] });

cena('fm_c_antiga', { cond: G => G.fm.cf.length >= 2 && casa(G) <= 4 && G.fm.cf.some(z => !AUTON.has(z.id) && z.y1 >= G.year - 6), icon: '☎️', title: 'O emprego antigo ligou',
  setup: G => { const a = G.fm.cf.filter(z => !AUTON.has(z.id) && z.y1 >= G.year - 6).pop(); return a ? { F: do_([a.a, a.n]), o: a.o || 'Alguém' } : null; },
  text: (G, c) => `Ligaram ${c.F}. ${c.o} foi embora e ninguém sabe fazer o que você fazia. Querem saber se você explica por telefone, “coisa de dez minutos”.`,
  choices: [
    { t: 'Explicar', fx: () => { B.stat('karma', 3); return boa(`Foram duas horas. No fim, alguém perguntou por que você tinha saído mesmo. Você abriu a boca e não lembrou.`); } },
    { t: 'Explicar errado, com muita calma', sub: 'maldade pequena', fx: () => { B.stat('karma', -4); B.stat('hap', 5); return `Você ensinou um método que inventou na hora. Meses depois ficou sabendo que estava funcionando muito bem.`; } },
    { t: 'Dizer que não se lembra', fx: () => `Você disse que não se lembrava. Passou o resto do dia se lembrando de tudo, em ordem.` }
  ] });

const MORNO = new Set(['a_happy_hour', 'a_chefe_madrugada', 'a_pelada_firma', 'wk_estagiario', 'wk_festa_fim_ano', 'wk_puxa_saco', 'wk_peixe', 'wk_cobrir_ferias', 'wk_caixinha', 'wk_dress_code', 'wk_responder_todos', 'wk_ead', 'wk_post_corporativo', 'wk_reuniao_chamado', 'wk_familia', 'wk_pra_ontem']);
// a cena que nasce de uma história vem antes das que servem para qualquer um
const PES = { fm_c_erro: 6, fm_c_pote: 5, fm_c_vaquinha: 5, fm_c_quinta: 6, fm_c_cracha: 4, fm_c_antiga: 2.5, fm_c_telao: 2, fm_c_luz: 1.2, fm_c_janela: 1.2, fm_c_ponto: 1, fm_c_senha: 1 };
const escolhe = G => { const L = Object.values(CN).filter(e => G.evDone[e.id] == null && (() => { try { return e.cond(G); } catch (er) { return false; } })()); return L.length ? B.pickW(L, e => PES[e.id] || 1) : null; };
const fire1 = B.fireEvent;
B.fireEvent = function (e, force) {
  const G = B.G;
  if (e && e.choices && !force && MORNO.has(e.id) && TESTE.popup !== 0 && G && G.fm && vale(G)) {
    const z = semSorte(() => (G.evDone[e.id] != null || Math.random() < 0.6 ? escolhe(G) : null));
    if (z && semSorte(() => fire1.call(B, z, true))) { G.evDone[e.id] = G.me.age; const s = st(G); (s.nb = s.nb || {})[e.id] = G.me.age; return true; }
  }
  return fire1.apply(this, arguments);
};
// ---------- eventos automáticos de sempre, com o mesmo efeito e outra conversa ----------
const EV = id => B.EVENTS.find(e => e.id === id);
const TEMPO = x => frase('tempo', [
  `${B.anos(x.yrs)} de casa, e o RH te deu uma caneca com o logotipo ${x.daf}. Na terceira lavagem o logotipo foi embora. A caneca ficou.`,
  `Pelos seus ${B.anos(x.yrs)} de casa veio um bolo de supermercado com a frase “PARABÉNS EQUIPE”. A equipe era você.`,
  `Você ganhou uma caneca pelos ${B.anos(x.yrs)} de casa. Já tinha nome nela. Não era o seu, mas começava igual.`,
  `${B.anos(x.yrs)} de casa: ${x.ch} fez um discurso curto, te deu uma caneca e perguntou, baixinho, o que você fazia mesmo.`,
  `O sistema mandou um e-mail automático pelos seus ${B.anos(x.yrs)} de casa. ${x.c} achou pouco, foi à padaria e voltou com um sonho e uma vela.`]);
const FMES = x => frase('fmes', [
  `Funcionári${x.o} do mês! A sua foto ficou trinta dias na parede ${x.dca}, tirada de um ângulo que nem a sua mãe conhecia.`,
  `Você foi ${B.g('o funcionário', 'a funcionária')} do mês. Puseram a sua foto na parede. Alguém desenhou um bigode, com capricho.`,
  `Elegeram você ${B.g('funcionário', 'funcionária')} do mês e deram um vale-pizza. Venceu na véspera.`,
  `A sua foto foi para a parede como ${B.g('funcionário', 'funcionária')} do mês. ${x.c} passa por ela e bate continência.`,
  `${cap(B.g('funcionário', 'funcionária'))} do mês. Em fevereiro, que tem vinte e oito dias. Você reparou.`]);
const muda = (id, fn) => { const e = EV(id); if (!e || typeof e.fx !== 'function' || e._fm) return; const f0 = e.fx; e._fm = 1; e.fx = function (G, c) { const r0 = G.job && G.job.raise || 0, r = f0.apply(this, arguments); try { return semSorte(() => fn(G, r, r0)); } catch (er) { console.error('firma', id, er); return r; } }; };
muda('wk_tempo_casa', (G, r) => (r && r.t && vale(G) ? { t: TEMPO(ctx(G)), c: r.c } : r));
muda('wk_funcionario_mes', (G, r) => (r && r.t && vale(G) ? { t: FMES(ctx(G)), c: r.c } : r));
muda('wk_reajuste', (G, r) => { const m = r && r.t && /([\d,]+)%/.exec(r.t); if (!m || !B.enxuto()) return r; FM.papel('dis', r.t, r.c, { r: parseFloat(m[1].replace(',', '.')) / 100 }); return null; });

// ======================================================================
// METAS DE ANO-NOVO que conversam com a vida da pessoa. O que depende de fato (dinheiro, promoção, namoro) continua dependendo do fato;
// o que é hábito dá certo cerca de metade das vezes para quem se esforça (botão na tela Metas do ano).
// ======================================================================
const GL = B.sys.goals, MD = GL && GL.D, MDEF = GL && GL.DEF;
const eMae = () => B.npcs('mae').find(p => !p.away), eFi = (a, b) => B.npcs('filho').filter(p => !p.away && p.age >= a && p.age <= b).sort((x, y) => x.age - y.age)[0];
const comP = p => (p ? { pid: p.id, nm: B.first(p), f: p.g === 'f' ? 1 : 0 } : null);
const trab = G => vale(G) && !AUTON.has(G.job.id) && !G.flags.retired;
const laco = (n, k) => (G, c) => { const p = B.npc(c.pid); if (p && p.alive) B.bond(p, n); B.stat('hap', k || 1); };
const hap = n => () => B.stat('hap', n);
// chance de um hábito pegar: g(G, c, feito) → 0..1
const sorteHab = (G, c, feito) => B.clamp((c.e ? 0.55 : 0.36) + 0.3 * feito + (B.trait('esforcado') ? 0.1 : 0) - (B.trait('preguicoso') ? 0.12 : 0), 0.05, 0.9);
const NM = [
  { id: 'fm_mae', icon: '📞', min: 20, w: 1.4, ok: () => { const m = eMae(); return !!m && !B.moraCom(m); }, mk: () => comP(eMae()), n: () => 'Ligar para a mãe aos domingos', rw: laco(6, 1),
    win: () => frase('g1w', ['No terceiro mês ela já atendia dizendo “eu ia te ligar”.', 'Foram cinquenta e um domingos. No que faltou, quem ligou foi ela, para saber quem tinha morrido.']),
    fail: () => frase('g1f', ['Você ligou para a sua mãe em sete domingos. Nos outros, ela ligou na segunda e não comentou nada, com ênfase.', 'A ligação de domingo virou figurinha de domingo. Sua mãe responde com outra. As duas têm flores.', 'Você ligou no primeiro domingo e falaram duas horas. Precisaram de um ano para se recuperar.']) },
  { id: 'fm_almoco', icon: '🍽️', min: 18, w: 1.3, ok: trab, n: () => 'Almoçar longe do trabalho', rw: () => { B.stat('hap', 2); B.stat('hea', 1); },
    win: G2 => frase('g2w', ['Você descobriu uma praça a duas quadras. Ela está lá desde 1970.', 'O restaurante da esquina já põe o seu prato sem perguntar, e o cachorro da calçada também tem opinião.']),
    fail: () => frase('g2f', ['Você almoçou longe do trabalho uma vez. O trabalho ligou.', 'Você saiu para almoçar fora e encontrou a equipe inteira na mesma mesa, com o mesmo plano.', 'Você continuou comendo em pé. Pelo menos agora com guardanapo.']) },
  { id: 'fm_hora', icon: '🕕', min: 18, w: 1.4, ok: trab, n: () => 'Sair do trabalho na hora', rw: hap(3),
    win: () => frase('g3w', ['Na primeira semana olharam feio. Na quarta, já tinha uma fila atrás de você na porta.', 'Você descobriu que às seis e dez ainda tem sol. Ninguém tinha te avisado.']),
    fail: () => frase('g3f', ['Você ia sair às seis. Às cinco e cinquenta e oito, alguém sempre dizia “já que você está aqui”.', 'Você saiu na hora numa terça. Voltou porque tinha esquecido a chave, e aí já que estava lá.', 'Às seis em ponto você levantava, vestia o casaco e trabalhava mais uma hora de casaco.']) },
  { id: 'fm_nomes', icon: '📛', min: 18, ok: trab, n: () => 'Decorar o nome de todo mundo no trabalho', rw: () => { const p = B.npcs('colega')[0]; if (p) B.bond(p, 4); B.stat('hap', 2); },
    win: () => frase('g4w', ['Até o do moço da manutenção, que chorou um pouco.', 'Só faltava um. Era o seu vizinho de lugar, e você descobriu lendo o bolo dele.']),
    fail: () => frase('g4f', ['Você decorou todos os nomes, com capricho, e trocou dois. Agora os dois atendem pelo do outro.', 'Você chegou a trinta nomes. O trigésimo primeiro te chama pelo nome há seis anos, e já não dá mais para perguntar.', 'Continua todo mundo sendo “meu querido” e “minha querida”. Acham você um amor.']) },
  { id: 'fm_falar', icon: '🙋', min: 18, w: 1.1, ok: trab, n: () => 'Falar nas reuniões', rw: () => { B.stat('hap', 2); B.stat('int', 1); },
    win: () => frase('g5w', ['Você disse a coisa que todo mundo estava pensando. Houve um silêncio, e depois acabou a reunião, meia hora mais cedo.', 'Na primeira vez a voz falhou. Na décima, pediram para você falar primeiro e resumir.']),
    fail: () => frase('g5f', ['Você ensaiou a frase o ano inteiro. Quando ia falar, alguém falou igualzinho, e bateram palma.', 'Você falou numa reunião só. Estava no mudo.', 'Você levantou a mão. Deram a você a ata.']) },
  { id: 'fm_gaveta', icon: '🧺', min: 20, ok: G => trab(G) && st(G).ob.length >= 3, n: G => 'Arrumar as coisas do trabalho', rw: hap(2),
    win: () => frase('g6w', ['Você tirou tudo, limpou e pôs tudo de volta. Não jogou nada fora, mas agora sabe o que tem.', 'Levou uma sexta inteira. Você achou três coisas que tinha comprado de novo.']),
    fail: () => frase('g6f', ['Você abriu, olhou e fechou devagar, para nada acordar.', 'Você começou a arrumar as coisas do trabalho, achou uma foto antiga e passou a tarde nela.']) },
  { id: 'fm_torneira', icon: '🚰', min: 22, w: 1.2, n: () => 'Consertar a torneira que pinga', rw: hap(3),
    win: () => frase('g7w', ['Na primeira noite de silêncio, você não conseguiu dormir.', 'Você mesm' + '§' + ' trocou a borrachinha. Custou dois reais e a sua modéstia.']),
    fail: () => frase('g7f', ['Você apertou a torneira com força. Agora ela pinga em outro ritmo.', 'Você pôs um pano embaixo. Depois um balde. O balde já tem lugar fixo e, segundo as visitas, combina.', 'Você assistiu a seis vídeos sobre torneira, comprou a peça certa e mora com ela desde março.']) },
  { id: 'fm_irmao', icon: '👋', min: 22, w: 1.3, ok: () => B.npcs('irmao').some(p => !p.away && p.age >= 16), mk: () => comP(B.npcs('irmao').filter(p => !p.away && p.age >= 16).sort((a, b) => a.bond - b.bond)[0]), n: c => `Se aproximar ${c.f ? 'da sua irmã' : 'do seu irmão'} ${c.nm}`, rw: laco(9, 2),
    win: c => frase('g8w', [`Vocês criaram o costume de um café por mês. ${c.nm} sempre chega antes e finge que acabou de chegar.`, `Você e ${c.nm} consertaram uma cerca ${c.f && B.G.me.g === 'f' ? 'juntas' : 'juntos'}, sem falar de nada importante. Foi a conversa mais comprida em anos.`]),
    fail: c => frase('g8f', [`Você e ${c.nm} marcaram de se ver o ano inteiro. No Natal, marcaram de marcar.`, `Você ligou para ${c.nm} para se aproximar. Em quatro minutos já discutiam quem quebrou o abajur em casa.`, `Você mandou “saudade” para ${c.nm}. ${c.f ? 'Ela' : 'Ele'} respondeu “quem morreu?”.`]) },
  { id: 'fm_escola', icon: '🎭', min: 20, w: 1.8, ok: () => !!eFi(4, 13), mk: () => comP(eFi(4, 13)), n: c => `Ir a tudo da escola ${c.f ? 'da' : 'do'} ${c.nm}`, rw: laco(8, 3),
    win: c => frase('g9w', [`${c.nm} foi uma árvore na peça. Balançou no texto dos outros e te procurou na plateia. Você estava lá.`, `Festa junina, feira de ciências, reunião e um vulcão de bicarbonato. ${c.nm} parou de perguntar se você ia.`]),
    fail: c => frase('g9f', [`Você foi à festa da escola ${c.f ? 'da' : 'do'} ${c.nm} no dia certo, no mês errado. O porteiro te deu um café.`, `Você chegou no fim da peça ${c.f ? 'da' : 'do'} ${c.nm} e aplaudiu em pé o moço que recolhia o cenário.`, `Você perdeu a feira de ciências, mas ouviu ${c.nm} explicar o vulcão em casa, do começo, três vezes.`]) },
  { id: 'fm_bici', icon: '🚲', min: 22, w: 1.6, ok: G => G.me.age < 80 && !!(B.npcs(['filho', 'neto']).find(p => !p.away && p.age >= 5 && p.age <= 9)), mk: () => comP(B.npcs(['filho', 'neto']).find(p => !p.away && p.age >= 5 && p.age <= 9)), n: c => `Ensinar ${c.nm} a andar de bicicleta`, rw: laco(9, 3),
    win: c => frase('g10w', [`Você soltou o banco sem avisar. ${c.nm} foi até o fim da rua falando sozinh${c.f ? 'a' : 'o'} com você.`, `${c.nm} aprendeu numa tarde. Você ficou três dias com dor nas costas e contou para todo mundo das duas coisas.`]),
    fail: c => frase('g10f', [`${c.nm} disse que ia de patinete. Quem ficou com a bicicleta foi você, com cestinha e tudo.`, `Você foi mostrar como se fazia e caiu primeiro. ${c.nm} achou melhor esperar o ano que vem.`]) },
  { id: 'fm_celular', icon: '📵', min: 16, w: 1.1, n: () => 'Dormir com o celular fora do quarto', rw: () => { B.stat('hea', 2); B.stat('hap', 1); },
    win: () => frase('g11w', ['Você voltou a sonhar com coisas que não têm legenda.', 'O celular dorme na cozinha. De manhã vocês se cumprimentam.']),
    fail: () => frase('g11f', ['O celular dormiu na sala até quinta. Na sexta, você dormiu na sala.', 'Você precisava do celular no quarto por causa do despertador. Comprou um despertador. Ele toca, e você confere a hora no celular.', 'Durou até a primeira madrugada em que você quis saber a idade de um ator.']) },
  { id: 'fm_receita', icon: '🥘', min: 18, w: 1.2, ok: () => B.npcs(['mae', 'avo']).some(p => !p.away && p.g === 'f'), mk: () => { const p = B.npcs(['mae', 'avo']).filter(p => !p.away && p.g === 'f').sort((a, b) => b.age - a.age)[0], o = comP(p); if (o) o.nm = p.rel === 'mae' ? 'sua mãe' : 'sua avó'; return o; }, n: c => `Aprender uma receita com ${c.nm}`, rw: laco(7, 2),
    win: c => frase('g12w', [`A medida é “até ficar bom”. No quinto domingo, ${c.nm} provou o seu, fez silêncio e foi buscar mais.`, `Você anotou tudo. ${B.cap(c.nm)} leu a folha, riscou metade e escreveu “alho” no fim.`]),
    fail: c => frase('g12f', [`${B.cap(c.nm)} ensinou a receita e disse que faltava uma coisa, mas não disse qual. Continua faltando.`, `Você seguiu à risca a receita que aprendeu com ${c.nm}. O bombeiro foi muito educado.`, `${B.cap(c.nm)} não deixou você chegar perto do fogão. Você aprendeu a lavar a panela.`]) },
  { id: 'fm_diario', icon: '📔', min: 14, w: 0.9, n: () => 'Escrever uma linha por dia', rw: () => { B.stat('int', 1); B.stat('hap', 1); },
    win: () => frase('g13w', ['A linha de 14 de agosto diz só “sopa”. É a sua preferida.', 'Relendo em dezembro, você descobriu que o ano tinha sido bom. Na hora, esqueceram de te avisar.']),
    fail: () => frase('g13f', ['O caderno vai até 9 de janeiro. A última linha é “amanhã escrevo mais”.', 'Você escreveu uma linha por dia, durante um dia. Era comprida.', 'O caderno virou lista de compras. Em março tem um poema, entre o detergente e a cebola.']) },
  { id: 'fm_agua', icon: '💧', min: 12, w: 0.7, n: () => 'Beber dois litros de água por dia', rw: () => B.stat('hea', 2),
    win: () => frase('g14w', ['Você conhece agora todos os banheiros da cidade, por nota.', 'A garrafa tem marquinha de hora em hora. Você ganha dela por muito.']),
    fail: () => frase('g14f', ['Você comprou uma garrafa de dois litros. Ela segura a porta da área de serviço.', 'Café tem água. Foi a sua defesa, e você não foi absolvid§.', 'O aplicativo te lembrava de beber água de hora em hora. Você bebeu a paciência dele.']) },
  { id: 'fm_cao', icon: '🐕', min: 14, w: 1.5, ok: () => B.npcs('pet').some(p => !p.away), mk: () => comP(B.npcs('pet').find(p => !p.away)), n: c => `Dar mais atenção para ${c.nm}`, rw: laco(8, 2),
    win: c => frase('g15w', [`${c.nm} agora te espera na porta. Antes esperava a comida.`, `${c.nm} ganhou uma hora do seu dia. Escolheu a das seis da manhã.`]),
    fail: c => frase('g15f', [`Você comprou um brinquedo para ${c.nm}. ${c.nm} preferiu a caixa, e ${c.f && B.G.me.g === 'f' ? 'vocês duas' : 'vocês dois'} respeitaram isso.`, `${c.nm} dormiu no seu lugar do sofá o ano inteiro. No fim, quem recebeu atenção foi o sofá.`]) },
  { id: 'fm_vizinho', icon: '🚪', min: 20, w: 0.9, n: () => 'Saber o nome dos vizinhos', rw: () => { B.stat('hap', 2); B.stat('karma', 1); },
    win: () => frase('g16w', ['A vizinha da frente se chama Neide e também estava há seis anos sem coragem de perguntar.', 'Você aprendeu todos. Agora leva doze minutos para sair de casa.']),
    fail: () => frase('g16f', ['Você perguntou o nome do vizinho. Ele disse com a chave na boca. Agora é “seu Mmf”.', 'Vocês continuam se chamando de “opa”. O nome do cachorro dele você sabe: Rodrigo.', 'Você fez um bolo para se apresentar. Provou um pedaço, por garantia, e o bolo não chegou à porta.']) },
  { id: 'fm_alongar', icon: '🧎', min: 35, w: 1, n: () => 'Encostar a mão no pé', rw: () => B.stat('hea', 3),
    win: () => frase('g17w', ['Encostou em outubro. O pé levou um susto.', 'Você encostou a mão no pé e pediu para alguém tirar uma foto. Demoraram a achar o celular, e você aguentou.']),
    fail: () => frase('g17f', ['Você e o seu pé seguem se falando de longe.', 'Você chegou ao joelho. No joelho fez amizades e ficou.', 'Você encostou a mão no pé, sentad§, com o pé no banquinho. O júri está dividido.']) },
  { id: 'fm_jantar', icon: '🕯️', min: 22, w: 1.5, ok: () => { const p = B.partner(); return !!p && !p.away; }, mk: () => comP(B.partner()), n: c => `Jantar fora com ${c.nm} uma vez por mês`, rw: laco(8, 3),
    win: c => frase('g18w', [`Em agosto só deu para um cachorro-quente na praça, em pé. ${c.nm} pôs em primeiro lugar.`, `Doze jantares. No quarto vocês já não falavam de conta, e no nono ${c.nm} riu até o garçom rir junto.`]),
    fail: c => frase('g18f', [`Você e ${c.nm} saíram para jantar em janeiro, comeram muito bem e viveram dessa lembrança até dezembro.`, `Você reservou mesa para dois. Às nove, ${c.nm} dormia de sapato no sofá, e você também.`, `Você e ${c.nm} passaram uma hora por mês decidindo onde jantar. Nunca faltou ovo em casa.`]) },
  { id: 'fm_cafe', icon: '☕', min: 25, w: 1.2, ok: () => B.friends().some(p => !p.away && p.age >= 18), mk: () => { const L = B.friends().filter(p => !p.away && p.age >= 18); return comP(L.sort((a, b) => a.bond - b.bond)[0]); }, n: c => `Rever ${c.nm} com calma`, rw: laco(9, 2),
    win: c => frase('g19w', [`Você e ${c.nm} marcaram meia hora e fecharam o lugar. Puseram as cadeiras para cima em volta de vocês.`, `${c.nm} apareceu com a mesma jaqueta de dez anos atrás. Vocês continuaram a conversa do ponto em que tinha parado.`]),
    fail: c => frase('g19f', [`Você e ${c.nm} trocaram dezenove mensagens começando com “vamos marcar”. A vigésima é sua.`, `Você encontrou ${c.nm} no mercado, com pressa, os dois com sorvete derretendo. Durou um congelado.`]) },
  { id: 'fm_quebra', icon: '🧩', min: 30, w: 0.8, n: () => 'Terminar o quebra-cabeça de mil peças', rw: () => { B.stat('int', 1); B.stat('hap', 2); },
    win: () => frase('g20w', ['A mesa de jantar voltou a ser mesa em outubro. Todo mundo sentiu falta do castelo.', 'Você encaixou a última peça às duas da manhã e acordou a casa inteira para ver.']),
    fail: () => frase('g20f', ['Novecentas e noventa e nove peças. Você já olhou embaixo de tudo, inclusive das visitas.', 'Você fez a borda e o céu ficou para depois. São seiscentas peças de céu.', 'Você montou o castelo inteiro e uma torre a mais, que não está na foto da caixa. A torre segue sem explicação.']) },
  { id: 'fm_acordar', icon: '⏰', min: 13, max: 24, w: 1.2, n: () => 'Acordar antes do despertador', rw: hap(2),
    win: () => frase('g21w', ['Você conheceu o sol de manhã. Ele é outro.', 'Você passou a acordar às 6h29. O despertador toca para ninguém e parece magoado.']),
    fail: () => frase('g21f', ['Você apertou “soneca” o equivalente a onze dias inteiros.', 'Você acordou antes do despertador uma vez. Era domingo, era quatro da manhã e era vontade de fazer xixi.', 'Você pôs o despertador do outro lado do quarto. Agora dorme do outro lado do quarto.']) },
  { id: 'fm_mesada', icon: '🐷', min: 10, max: 15, w: 1.2, n: () => 'Guardar a mesada até o fim do mês', rw: () => B.stat('int', 2),
    win: () => frase('g22w', ['No dia 30 você ainda tinha dinheiro e ficou sem saber o que se faz nessa situação.', 'Seu tio pediu dez reais emprestados. Você cobrou juros em chocolate.']),
    fail: () => frase('g22f', ['A mesada durou até a cantina.', 'Você guardou a mesada tão bem que ainda não achou.', 'Você emprestou a mesada a um colega que ia “dobrar”. Ele dobrou, sim: ao meio, e pôs no bolso.']) },
  { id: 'fm_quarto', icon: '🛏️', min: 10, max: 17, w: 1.2, n: () => 'Manter o quarto arrumado', rw: hap(1),
    win: () => frase('g23w', ['Sua família entrou, olhou, saiu e entrou de novo, para conferir se era ali.', 'Você achou o chão. É de madeira.']),
    fail: () => frase('g23f', ['Você arrumou o quarto. Está tudo no armário. Ninguém pode abrir o armário.', 'A pilha de roupa na cadeira ganhou uma cadeira só para ela.']) },
  { id: 'fm_nao', icon: '🙅', min: 25, w: 1.1, n: () => 'Aprender a dizer não', rw: hap(3),
    win: () => frase('g24w', ['O primeiro foi para um panfleto. O último, para uma rifa, uma festa e um cunhado, no mesmo dia.', 'Você disse “não posso” e não explicou. A pessoa agradeceu. Você passou o fim de semana ensaiando a explicação.']),
    fail: () => frase('g24f', ['Perguntaram se você conseguia ajudar numa mudança no sábado. Você está com dor nas costas e com uma geladeira que não é sua.', 'Você ia aprender a dizer não. Aí pediram para você dar uma palestra sobre isso, e você aceitou.', 'Você treinou no espelho. O espelho pediu um favor.']) },
  { id: 'fm_horta', icon: '🌿', min: 20, w: 0.9, n: () => 'Manter uma planta viva', rw: hap(2),
    win: () => frase('g25w', ['Ela deu um botão em novembro. Você mostrou a foto no trabalho como quem mostra um filho.', 'Está viva e enorme. Você tem um pouco de medo, mas ganhou a aposta.']),
    fail: () => frase('g25f', ['Você matou um cacto. O moço da floricultura pediu para ver, por interesse profissional.', 'A planta sobreviveu ao ano. Em dezembro alguém te contou que era de plástico.', 'Você regou demais, depois de menos, depois pediu desculpa.']) },
  { id: 'fm_dois', icon: '🪑', min: 60, w: 1.4, n: () => 'Aprender uma coisa nova depois de velho', ok: () => true, rw: () => { B.stat('int', 2); B.stat('hap', 2); },
    win: () => frase('g26w', ['Você aprendeu a assobiar com dois dedos. O bairro inteiro sabe.', 'Você aprendeu a fazer nó de marinheiro. Já amarrou a cortina, o portão e um genro.']),
    fail: () => frase('g26f', ['Você se matriculou em sapateado. A vizinhança se matriculou em reclamação.', 'Você começou a aprender mandarim. Sabe pedir água e água.']) }
];
if (MD && MDEF) {
  const fix = f => function () { const r = f.apply(this, arguments); return typeof r === 'string' ? r.replace('mesm§', 'mesm' + B.o()).replace('§', B.o()) : r; };
  for (const d of NM) {
    const ok0 = d.ok; d.ok = G => TESTE.meta !== 0 && !G.prison && !B.away() && (!ok0 || ok0(G)); d.how = 'Esforço ajuda (Ficha → Metas do ano)';
    d.win = fix(d.win); d.fail = fix(d.fail); d.hab = 1; d.prog = () => [0, 1]; d.show = (G, c) => (c.e ? 'Você está se esforçando' : 'Por enquanto, só a intenção');
    if (d.id === 'fm_dois') d.n = () => `Aprender uma coisa nova depois de velh${B.o()}`;
    MD.push(d); MDEF[d.id] = d;
  }
  // hábitos que já existiam: fazer a ação garante; ter tentado pela metade, ou se esforçado, também pode bastar
  for (const id of ['ler', 'treino', 'avo', 'familia', 'meditar', 'dieta', 'volunt', 'checkup', 'skill']) if (MDEF[id]) MDEF[id].hab = 2;
  for (const d of MD) {
    if (!d.hab || d.done) continue;
    d.done = (G, c, A, fim) => {
      const p = d.prog(G, c, A, fim), feito = Math.min(1, p[0] / (p[1] || 1)); if (feito >= 1) return true;
      if (!fim || TESTE.meta === 0) return false;
      if (G.prison || B.away()) return false; if (c.pid) { const n = B.npc(c.pid); if (!n || !n.alive) return false; }
      return semSorte(() => Math.random() < (d.hab === 2 && !c.e && !feito ? 0.16 : sorteHab(G, c, feito)));
    };
  }
  for (const d of NM) { const f0 = d.fail; d.fail = (c, G) => { const p = c.pid ? B.npc(c.pid) : null; return p && !p.alive ? `A meta deste ano era: ${c.n[0].toLowerCase() + c.n.slice(1)}. Não deu tempo.` : `Meta do ano: ${c.n[0].toLowerCase() + c.n.slice(1)}. ${f0(c, G)}`; }; }
  const v0 = GL.view, ESF = [
    ['Você pôs um lembrete na geladeira. Agora a geladeira também cobra.', 'Você contou a meta para três pessoas. Não dá mais para fingir que não era com você.', 'Você marcou um X no calendário. Um X só parece um erro, então amanhã vai ter outro.'],
    ['Você acordou decidid§. Durou o dia inteiro, o que já é recorde.', 'Hoje deu certo. Você anotou o que comeu, para repetir as condições.', 'Você fez hoje, com má vontade e tudo. Conta igual.']
  ];
  GL.view = () => {
    const G = B.G, s = GL.state(), c = s.cur, d = c && MDEF[c.id], v = v0();
    if (c && d && d.hab && !G.prison && !(d.hab === 2 && doneNow(G, c, d))) {
      const i = v.items.findIndex(z => z.h === 'Histórico');
      v.items.splice(i < 0 ? v.items.length : i, 0, c.e ? { icon: '✊', t: 'Você já fez a sua parte', s: 'Agora é o ano que decide', dis: true } : { icon: '✊', t: 'Se esforçar de verdade', s: 'Uma vez por meta · a chance aumenta', hot: true, fn: () => B.ui.act(() => { c.e = 1; return { t: semSorte(() => frase('esf', ESF[0].concat(ESF[1]))).replace('§', B.o()), icon: c.i, toast: true, nolog: true, keep: true }; }) });
    }
    return v;
  };
  const doneNow = (G, c, d) => { const p = d.prog(G, c, (G.yr && G.yr.acts) || {}, false); return p[0] >= p[1]; };
}

// ======================================================================
// ENTRAR E SAIR: abre a gaveta no primeiro dia, esvazia no último
// ======================================================================
const abre = G => {
  const s = st(G); s.s = carimbo(G); s.id = G.job.id; s.y0 = G.year - Math.max(0, Math.round(G.job.yrs || 0)); s.a0 = G.me.age - (G.year - s.y0);
  s.ob = []; s.ar = {}; s.u = []; delete s.ap; delete s.q; delete s.co;
  s.bi = Math.floor(Math.random() * BILH.length);
  if (s.he) { guarda(G, 'he', { n: s.he.n, q: s.he.q }); delete s.he; }
};
// guarda o que a última linha vai precisar, porque depois da saída o emprego já não existe
const retrato = G => { const s = st(G), co = coDe(G), W = lugarDe(G.job.id); s.co = co ? [co.a, co.n] : W.af.slice(0, 2); s.y1 = G.year; const L = elenco(G); s.cc = L.length ? L[0].first : (s.q && s.q.n) || ''; };
const fraseSai = (G, u, modo) => {
  const W = lugarDe(u.id), L = u.ob.filter(z => z.k !== 'cracha'), top = L.slice().sort((a, b) => (FIXO.has(b.k) ? 1 : 0) - (FIXO.has(a.k) ? 1 : 0)).slice(0, 3).sort((a, b) => a.y - b.y).map(noO), l = lista(top), F = [u.co[0], u.co[1]], n = B.anos(Math.max(1, u.y1 - u.y0)), cx = o_(W.cx), aut = W.k === 'aut';
  if (modo === 'apos') return aut ? frase('sairA', [`Último dia de trabalho. Você esvaziou ${cx} em cima da cama: ${l}.`, `Você se despediu ${do_(W.lu)} e esvaziou ${cx}. Tinha ${l}.`]) : frase('sair', [
    `Último dia ${no_(F)}. Você esvaziou ${cx} em onze minutos: ${l}.`,
    `Último dia ${no_(F)}. ${n} couberam numa sacola: ${l}.`,
    `No último dia ${no_(F)}, você deixou ${cx} para o fim. Tinha ${l}. Fechar de novo levou mais tempo do que abrir.`]);
  if (modo === 'sj') return frase('sairD', [
    `Deram a você uma caixa de papelão e vinte minutos. ${n} ${no_(F)} couberam direito: ${l}.`,
    `Você esvaziou ${cx} ${do_(F)} com alguém olhando. Levou ${l}. Quem olhava ajudou a carregar.`]);
  return frase('sairP', [
    `Você saiu ${do_(F)} com uma sacola: ${l}.`,
    `Antes de ir embora ${do_(F)}, você esvaziou ${cx}: ${l}. Cada coisa demorou mais do que devia.`,
    `Trocar de emprego coube numa sacola: ${l}.`]);
};
const marcaLinha = G => { const b = G.log[G.log.length - 1], it = b && b.items[b.items.length - 1]; if (it) it.k = 'fm'; };
const apagaLinhas = G => { for (const b of G.log.slice(-60)) for (const it of b.items) if (it && it.k === 'fm') delete it.k; };
// modo: apos (aposentadoria) · sj (mandaram embora) · saiu
const fecha = (G, modo) => {
  const s = st(G); if (!s.s) return false;
  const u = { id: s.id, co: s.co || LG.esc.af, y0: s.y0, y1: G.year, a0: s.a0, ob: s.ob.slice(), bi: s.bi || 0, m: modo }, n = u.y1 - u.y0;
  s.s = null; s.ob = []; s.ar = {}; s.u = []; delete s.q;
  if (n >= 1) { s.cf.push({ a: u.co[0], n: u.co[1], id: u.id, y0: u.y0, y1: u.y1, o: s.cc || '' }); s.cf = s.cf.slice(-12); }
  if (s.ap != null) { u.ap = s.ap; delete s.ap; }
  // vale a cena: aposentadoria com três coisas, ou saída depois de um bom tempo
  if (u.ob.length < 3 || (modo !== 'apos' && n < 5)) return false;
  apagaLinhas(G); s.ult = u;
  B.log(fraseSai(G, u, modo), modo === 'sj' ? '' : 'good'); marcaLinha(G);
  return true;
};
const sync = (G, modo) => {
  if (!G || !G.me) return false;
  const s = G.fm; if (!s && !vale(G)) return false;
  return semSorte(() => {
    const q = st(G), c = vale(G) ? carimbo(G) : null; let r = false;
    // preso, em órbita, coroado: o emprego acabou de outro jeito, sem gaveta
    if (q.s && q.s !== c) { if (G.prison || G.royal || B.away() || G.dead) { if (!G.job || G.job.id !== q.id) { q.s = null; q.ob = []; q.ar = {}; } } else r = fecha(G, modo || ((G.flags.fired || 0) > (q.fd || 0) ? 'sj' : G.flags.retired ? 'apos' : 'saiu')); }
    if (c && q.s !== c) abre(G);
    if (c) retrato(G);
    q.fd = G.flags.fired || 0;
    return r;
  });
};
FM.sync = sync;
const embrulha = (nome, modo) => {
  const f0 = C[nome]; if (typeof f0 !== 'function') return;
  C[nome] = function () {
    const G = B.G, fora = !SAI; if (G && G.me && fora) { try { sync(G); } catch (e) { console.error('firma', e); } SAI = []; }
    let r, L = null;
    try { r = f0.apply(this, arguments); } finally { if (fora) { L = SAI; SAI = null; } }
    if (!fora || !G || !G.me) return r;
    try {
      const y0 = st(G).ult, foi = !G.dead && sync(G, modo && G.flags.retired ? modo : null);
      if (!foi && L) for (const [t, c] of L) B.log(t, c);
      if (foi && modo === 'apos' && r && typeof r === 'object' && r.t && st(G).ult !== y0) r.html = `<p>${esc(r.t)}</p>${convite(st(G).ult)}`;
    } catch (e) { console.error('firma saída', e); }
    return r;
  };
};
embrulha('quit'); embrulha('hire'); embrulha('retire', 'apos');

// ======================================================================
// O ANO
// ======================================================================
B.on('year', G => { if (G && G.me && !G.dead && !G.prison && (G.fm || G.job)) try { sync(G); } catch (e) { console.error('firma ano', e); } }, 44);
// objetos que ficaram dos popups do ano passado
const colhe = G => { const s = st(G); if (s.oy != null && G.year - s.oy < 3) return; const L = Object.keys(EVOB).filter(k => { const a = G.evDone[k]; return a != null && a >= G.me.age - 1 && a >= s.a0 && (s.nb || {})[k] !== a && !s.ob.some(z => z.k === EVOB[k]); }); if (!L.length) return; const k = B.pick(L); s.oy = G.year; guarda(G, EVOB[k], { y: G.year - (G.me.age - G.evDone[k]) }); };
const passo = (G, id) => { const s = st(G), a = s.ar[id], A = ARC[id]; if (!a) return null; const p = A.p[a[0]]; return p ? [p, a] : null; };
const pronto = (G, x, id) => { const r = passo(G, id); if (!r) return false; const [p, a] = r; if (G.year - a[1] < (p.e || 0)) return false; try { return !p.q || !!p.q(G, x, a[2] || {}); } catch (e) { return false; } };
const anda = (G, id) => {
  const x = ctx(G), s = st(G); let a = s.ar[id];
  if (!a) a = s.ar[id] = [0, G.year, ARC[id].d ? ARC[id].d(G, x) : {}];
  const p = ARC[id].p[a[0]]; if (!p) return null;
  const r = p.f(G, x, a[2]); a[0]++; a[1] = G.year; if (a[0] >= ARC[id].p.length) a[2] = a[2] && a[2].n ? { n: a[2].n, g: a[2].g } : {};
  s.ly = G.year; return r;
};
const abertos = s => Object.keys(s.ar).filter(k => ARC[k] && s.ar[k][0] < ARC[k].p.length);
const firmas = s => s.cf.filter(z => !AUTON.has(z.id)).length + 1;
const sorteia = G => {
  const x = ctx(G), s = st(G), L = [], ab = abertos(s), W = x.W.k;
  const mad = ab.filter(id => pronto(G, x, id) && !(TESTE.seco && id === 'novato' && s.ar[id][0] === 2));
  for (const id of mad) L.push([3 + Math.min(6, G.year - s.ar[id][1]) * 0.5 + s.ar[id][0], 'a', id]);
  // história nova só quando há poucas abertas: melhor terminar duas do que começar seis
  if (ab.length < (x.yrs >= 12 ? 3 : 2)) {
    const N = []; for (const id in ARC) { if (s.ar[id] || x.yrs < ARC[id].n) continue; let ok = false; try { ok = ARC[id].w(x); } catch (e) { } if (id === 'volta') ok = W !== 'aut' && x.yrs >= 5 && !(G.tp && G.tp.firma); if (ok) N.push(id); }
    if (N.length) L.push([ab.length ? 2.2 : 4, 'a', novo('arc', N)]);
  }
  // cenas soltas: as do lugar pesam mais que as que servem para qualquer um, e as vistas em outras vidas ficam para o fim
  const V = AV.filter(v => !s.u.includes(v[0]) && x.yrs >= v[2] && (v[1] === '' ? W !== 'aut' : v[1].split(' ').some(k => k === W || k === G.job.id))), prop = V.filter(v => v[1]), ger = V.filter(v => !v[1]);
  const P1 = prop.length && (!ger.length || Math.random() < 0.7) ? prop : ger; if (P1.length) { const id = novo('av', P1.map(v => v[0])); L.push([W === 'aut' ? 4 : 1.8, 'v', P1.find(v => v[0] === id)]); }
  const n = firmas(s); if (n >= 4 && W !== 'aut' && s.cf.length) { const c = s.cf.slice(-3), a = c[Math.floor(Math.random() * c.length)], H = HOP.filter(h => !(s.hv || []).includes(h[0]) && (!h[2] || h[2](x, n, a))); if (H.length) L.push([4, 'h', B.pick(H), n, a]); }
  return L.length ? B.pickW(L, z => z[0]) : null;
};
// ano de perder alguém de perto: a firma não faz piada
const PERTO = ['mae', 'pai', 'filho', 'neto', 'irmao', 'conjuge', 'namorado', 'noivo', 'melhoramigo', 'avo'];
const luto = G => G.npcs.some(p => p && !p.alive && p.deathYear === G.year && PERTO.includes(p.rel));
const pesoAno = G => { const b = G.log[G.log.length - 1]; return (b && b.age === G.me.age ? b.items.length : 0) + ((G.yr && G.yr.npop) || 0); };
const chaveC = (G, z) => 'fm:' + (z[1] === 'a' ? z[2] + ((st(G).ar[z[2]] || [0])[0]) : z[2][0]);
const conta = (G, z) => {
  const s = st(G); if (s.ly === G.year || !vale(G) || s.s !== carimbo(G)) return null;
  if (z[1] === 'a') return anda(G, z[2]);
  s.ly = G.year; const x = ctx(G);
  if (z[1] === 'v') { s.u.push(z[2][0]); if (s.u.length > 40) s.u.shift(); return z[2][3](x); }
  (s.hv = s.hv || []).push(z[2][0]); return z[2][1](x, z[3], z[4]);
};
B.on('afterYear', G => {
  if (!G || G.dead || !G.me) return;
  try { sync(G); } catch (e) { console.error('firma', e); }
  if (!vale(G)) { semSorte(() => depois(G)); return; }
  semSorte(() => {
    const s = st(G), x = ctx(G); colhe(G);
    if (s.ly === G.year || luto(G)) return;
    // dez, vinte, trinta, quarenta anos no mesmo lugar: sai sempre, uma vez cada
    const m = [40, 30, 20, 10].find(k => x.yrs >= k && x.yrs <= k + 2 && !(s.mk || []).includes(k + s.s));
    if (m && x.yrs === m + 1 && G.evDone.wk_tempo_casa === G.me.age - 1) s.mk = (s.mk || []).concat(m + s.s).slice(-5); // o bolo do RH já contou os dez anos no ano passado
    else if (m && G.evDone.wk_tempo_casa !== G.me.age && !(B.anoCheio && B.anoCheio(G))) { s.mk = (s.mk || []).concat(m + s.s).slice(-5); s.ly = G.year; B.log((x.W.k === 'aut' || (B.sys.emprego && B.sys.emprego.aut(G)) ? MARCA : MARCOS)[m](x), 'good'); return; }
    const d = s.ly == null ? 3 : G.year - s.ly, n = pesoAno(G); if (d < 2 && Math.random() < 0.5) return;
    const z = sorteia(G); if (!z) return;
    // de tempos em tempos a história sai de qualquer jeito, se o ano não estiver cheio; nos outros anos disputa o espaço com o resto da vida
    if (B.enxuto() && n <= (d >= 4 ? 6 : 4) && Math.random() < (d >= 4 ? 0.9 : d === 3 ? 0.65 : d === 2 ? 0.35 : 0)) { const r = conta(G, z); if (r) B.log(r.t || r, r.c || ''); return; }
    B.cor({ k: chaveC(G, z), p: 4, fn: () => semSorte(() => conta(G, z)) });
  });
}, 55);

// ---------- depois do último dia ----------
const depois = G => {
  const s = G.fm; if (!s || !s.ult || G.prison || B.away() || G.royal) return;
  const u = s.ult, W = lugarDe(u.id), F = [u.co[0], u.co[1]], d = G.year - u.y1; if (W.k === 'aut' || u.z >= 2) return;
  // a visita: quem se aposentou volta para tomar café
  if (u.m === 'apos' && !u.v && d >= 1 && d <= 3 && u.y1 - u.y0 >= 8) { u.v = 1; B.cor({ k: 'fm:visita', p: 4, fn: () => semSorte(() => { if (!TESTE.seco) B.stat('hap', 2); return { c: 'good', t: frase('visita', [
    `Numa quinta você estava passando perto ${do_(F)} e entrou para tomar um café. O crachá não abria mais. Alguém que você não conhecia abriu com o dele.`,
    `Você voltou ${W.af[0] === 'a' ? 'à' : 'ao'} ${W.af[1]} só para dar um oi. Tinha uma pessoa nova ${no_(W.lu).replace('sua ', 'sua antiga ').replace('seu ', 'seu antigo ')}, com a sua cara de primeiro dia. Você mostrou onde fica a tomada.`]) }; }) }); return; }
  // o que ficou na gaveta aparece na vida de outra pessoa
  if (d >= 2 && !u.e && (d >= 7 || Math.random() < 0.3)) { u.e = 1; if (d > 9 || u.dx === -1) return; const z = u.dx != null ? u.ob[u.dx] : null; B.cor({ k: 'fm:eco', p: 4, fn: () => semSorte(() => { const o = z || u.ob.find(q => q.k !== 'he' && q.k !== 'cracha') || u.ob[0]; if (z && !TESTE.seco) B.stat('hap', 3); return { c: 'good', t: z ? frase('eco', [
    `Mensagem de um número desconhecido: “Oi, fiquei ${no_(W.lu).replace('sua ', 'sua antiga ').replace('seu ', 'seu antigo ')}. Achei ${noO(o)}. É seu ou é da casa?” Você respondeu que é da casa.`,
    `Mandaram uma foto ${do_(W.cx)} que era sua. Está cheia de coisa nova, e no canto, intocada, ${noO(o)} que você deixou.`.replace('que era sua. Está cheia', W.cx[0] === 'a' ? 'que era sua. Está cheia' : 'que era seu. Está cheio')]) : frase('ecoN', [
    `Ligaram ${do_(F)}: acharam ${noO(o)} no fundo ${do_(W.cx)}, atrás de tudo. Perguntaram se podia ficar. Já tinha gente apegada.`]) }; }) }); }
};

// ======================================================================
// A GAVETA (ou o armário, o porta-luvas, a mochila, a caixa de ferramentas): cada objeto é uma coisa que aconteceu ali
// ======================================================================
const DK = Object.keys(OB).filter(k => /^d_/.test(k));
const meu = (W, m, f) => (W.cx[0] === 'a' ? f || 'a sua ' : m || 'o seu ') + W.cx[1];
const ti = W => (W.cx[0] === 'a' ? 'A sua ' : 'O seu ') + W.cx[1];
const eu = (G, a) => { try { return B.avatar(Object.assign({}, G.me, { age: Math.max(18, a || G.me.age) })); } catch (e) { return ''; } };
const apelTxt = i => (i != null && APEL[i] ? apel(i) : '');
const giro = (z, i) => (hash(z.k + z.y + i) % 25) - 12;
const cracha = (G, u, extra) => `<div class="fm-cr"><i class="fm-cd"></i><div class="fm-ca">${eu(G, u.a0)}</div><div class="fm-ct"><b>${esc(cap(u.co[1]))}</b><span>${esc(G.me.first)}${apelTxt(u.ap) ? ` · “${esc(apelTxt(u.ap))}”` : ''}</span><small>${esc(extra)}</small></div></div>`;
const bot = (z, i, q) => `<button class="fm-o" data-fo="${i}" style="--r:${giro(z, i)}deg;--y:${hash('y' + z.k + i) % 9}px" aria-label="${esc(noO(z))}"${q ? ' data-q="1"' : ''}><span>${icO(z)}</span></button>`;
const movel = (W, dentro_, vazio) => `<div class="fm-mv fm-${W.fo}"><div class="fm-in">${dentro_ || `<p class="fm-vz">${esc(vazio)}</p>`}</div><div class="fm-fr"><i></i></div></div>`;
const legenda = z => `<b>${esc(cap(noO(z)))}</b>${esc(txO(z))}`;
let ABERTO = null; // objeto tocado por último, para a tela não esquecer ao redesenhar

const opcoes = G => { const s = st(G), L = DK.filter(k => !s.ob.some(z => z.k === k)), out = []; let h = hash(s.r0 || (s.r0 = hash(G.me.first + s.y0)) + ':' + G.year); while (out.length < 3 && L.length) { h = hash('g' + h); out.push(L.splice(h % L.length, 1)[0]); } return out; };
const view = () => {
  const G = B.G, s = st(G);
  if (!vale(G) || !s.s) return s.ult ? viewFim() : { title: 'As coisas do trabalho', items: [{ empty: 'Você não tem onde guardar nada no momento.' }].concat(passados(s)) };
  const x = ctx(G), W = x.W, u = { co: coDe(G) ? [coDe(G).a, coDe(G).n] : W.af, a0: s.a0, ap: s.ap }, items = [], n = x.yrs;
  const top = cracha(G, u, n ? `Desde ${s.y0} · ${B.anos(n)} de casa` : 'Primeiro ano') + movel(W, s.ob.map((z, i) => bot(z, i)).join(''), `Por enquanto só tem um clipe que já estava aí. O que acontecer ${x.naf} vem parar aqui.`)
    + `<p class="fm-lg" aria-live="polite">${ABERTO && s.ob.includes(ABERTO) ? legenda(ABERTO) : s.ob.length ? 'Toque em um objeto para lembrar de onde ele veio.' : ''}</p>`;
  if (s.gd !== G.year && s.ob.length < MAX) {
    items.push({ h: 'Guardar uma coisa hoje' });
    for (const k of opcoes(G)) items.push({ icon: OB[k][0], t: cap(OB[k][1]({ k, y: G.year })), cls: 'slim', fn: () => { const z = { k, y: G.year }; s.gd = G.year; s.ob.push(z); ABERTO = z; if (!s.gh) { s.gh = 0; } s.gh++; B.stat('hap', 1); B.save(); B.ui.refresh(); } });
  } else if (s.gd === G.year) items.push({ note: 'Por este ano, chega. Ano que vem cabe mais uma coisa.' });
  if (s.pp.length) { items.push({ h: 'Na pasta dos papéis' }); items.push({ html: `<ul class="fm-pp">${s.pp.slice(-5).reverse().map(p => `<li><b>${p[0]}</b>${esc(cap(p[1]))}</li>`).join('')}</ul>` }); }
  items.push(...passados(s));
  return { title: ti(W), top, items, mount: body => liga(body, s.ob) };
};
const passados = s => {
  const L = s.cf.slice(-8).reverse(), out = []; if (!L.length && !s.ult) return out;
  out.push({ h: s.cf.length > 3 ? 'A caixa dos crachás' : 'Antes daqui', r: s.cf.length > 1 ? `${s.cf.length} crachás` : '' });
  if (s.ult) { const u = s.ult, W = lugarDe(u.id); out.push({ icon: '📦', t: `${ti(W)} ${do_([u.co[0], u.co[1]])}`, s: u.z ? `${u.ob.length} coisas, de ${u.y0} a ${u.y1}` : 'Ainda falta esvaziar', go: true, hot: !u.z, fn: () => B.ui.push(viewFim) }); }
  if (L.length) out.push({ html: `<ul class="fm-pp">${L.map(z => `<li><b>${z.y0 === z.y1 ? z.y0 : z.y0 + '–' + String(z.y1).slice(-2)}</b>${esc(cap(o_([z.a, z.n])))}${z.o ? `<small>com ${esc(z.o)}</small>` : ''}</li>`).join('')}</ul>` });
  return out;
};
const liga = (body, ob) => {
  const lg = body.querySelector('.fm-lg');
  body.querySelectorAll('.fm-o').forEach(b => b.addEventListener('click', () => { const z = ob[+b.dataset.fo]; if (!z) return; ABERTO = z; B.sfx('pop'); body.querySelectorAll('.fm-o.on').forEach(q => q.classList.remove('on')); b.classList.add('on'); if (lg) lg.innerHTML = legenda(z); }));
};

// ---------- o último dia ----------
let CX = null; // { u, f: índices já na caixa }
const viewFim = () => {
  const G = B.G, s = st(G), u = s.ult; if (!u) return { title: 'As coisas do trabalho', items: [{ empty: 'Nenhuma gaveta para esvaziar.' }] };
  const W = lugarDe(u.id), nn = u.ob.length, T = u.m === 'apos' ? 'O último dia' : 'A caixa de papelão';
  if (!CX || CX.u !== u) CX = { u, f: u.z ? u.ob.map((z, i) => i) : [], b: !!u.z, l: null };
  const tudo = CX.f.length >= nn, anos = Math.max(1, u.y1 - u.y0);
  const cr = cracha(G, u, `${u.y0} a ${u.y1} · ${B.anos(anos)}`);
  if (!u.z) {
    const resto = u.ob.map((z, i) => (CX.f.includes(i) ? '' : bot(z, i))).join('');
    let top = cr + movel(W, tudo ? (CX.b ? `<div class="fm-bi"><p>${esc(BILH[u.bi % BILH.length]({}))}</p><small>quem usou ${esc(W.cx[0] === 'a' ? 'esta' : 'este')} ${esc(W.cx[1])} antes de você</small></div>` : `<button class="fm-dob" data-bi="1"><span>📄</span>No fundo, um papel dobrado</button>`) : resto)
      + `<p class="fm-lg" aria-live="polite">${CX.l != null ? legenda(u.ob[CX.l]) : tudo ? '' : 'Toque em cada coisa para pôr na caixa.'}</p>`
      + `<div class="fm-cx"><div class="fm-cc">${CX.f.map(i => `<span>${icO(u.ob[i])}</span>`).join('')}</div><b>${CX.f.length} de ${nn}</b></div>`;
    const items = [];
    if (tudo && CX.b) {
      items.push({ h: `Deixar uma coisa ${W.cx[0] === 'a' ? 'na' : 'no'} ${W.cx[1]}, para quem vier` });
      const fim = i => { u.dx = i; u.z = 1; if (i >= 0) { B.stat('hap', 2); B.stat('karma', 1); } else B.stat('hap', 1); B.sfx('good'); B.save(); B.ui.refresh(); };
      const mel = u.ob.map((z, i) => i).filter(i => u.ob[i].k !== 'cracha').slice(-6);
      for (const i of mel) items.push({ icon: icO(u.ob[i]), t: cap(noO(u.ob[i])), cls: 'slim', fn: () => fim(i) });
      items.push({ icon: '📦', t: 'Levar tudo', cls: 'slim', fn: () => fim(-1) });
    } else if (!tudo) items.push({ icon: '🫳', t: 'Virar tudo na caixa de uma vez', cls: 'slim', fn: () => { CX.f = u.ob.map((z, i) => i); CX.l = null; B.ui.refresh(); } });
    return { title: T, top, items, mount: body => {
      body.querySelectorAll('.fm-o').forEach(b => b.addEventListener('click', () => { const i = +b.dataset.fo; if (CX.f.includes(i)) return; CX.f.push(i); CX.l = i; B.sfx('pop'); b.classList.add('foi'); const lg = body.querySelector('.fm-lg'); if (lg) lg.innerHTML = legenda(u.ob[i]); setTimeout(() => B.ui.refresh(), 230); }));
      const d = body.querySelector('[data-bi]'); if (d) d.addEventListener('click', () => { CX.b = true; B.sfx('pop'); B.ui.refresh(); });
    } };
  }
  const dx = u.dx != null && u.dx >= 0 ? u.ob[u.dx] : null;
  const frase1 = u.m === 'apos' ? `${B.anos(anos)} ${no_([u.co[0], u.co[1]])}` : `De ${u.y0} a ${u.y1}, ${no_([u.co[0], u.co[1]])}`;
  const top = `<div class="fm-fim"><div class="fm-du"><div class="fm-ca">${eu(G, u.a0)}</div><i>➜</i><div class="fm-ca">${eu(G, u.a0 + anos)}</div></div><h3>${esc(frase1)}</h3><div class="fm-cc">${u.ob.map((z, i) => (i === u.dx ? '' : bot(z, i))).join('')}</div><p class="fm-lg" aria-live="polite">${ABERTO && u.ob.includes(ABERTO) ? legenda(ABERTO) : 'Tudo o que coube na caixa.'}</p><p class="fm-de">${dx ? `Ficou ${esc(no_(W.cx))}: ${icO(dx)} ${esc(noO(dx))}.` : `${esc(cap(o_(W.cx)))} ficou vazi${W.cx[0]}. Quem veio depois achou que era ${W.cx[0] === 'a' ? 'nova' : 'novo'}.`}</p></div>`;
  return { title: T, top, items: [{ html: `<div class="fm-bi fm-b2"><p>${esc(BILH[u.bi % BILH.length]({}))}</p><small>o bilhete do fundo</small></div>` }], mount: body => liga(body, u.ob) };
};
FM.view = view; FM.viewFim = viewFim;
const convite = u => { const W = lugarDe(u.id); return `<button class="btn primary fm-go" data-fmgo="1">${u.m === 'apos' ? 'Esvaziar' : 'Abrir'} ${esc(o_(W.cx))}</button>`; };
// linha para as telas de trabalho que já existem (Meu emprego, Gente da firma)
FM.itens = G => {
  if (!vale(G) || TESTE.menu === 0) return [];
  const s = st(G); if (!s.s || s.s !== carimbo(G)) return [];
  const W = lugarDe(G.job.id), n = s.ob.length;
  return [{ icon: { gav: '🗄️', arm: '🚪', luv: '🚙', moc: '🎒', fer: '🧰' }[W.fo], t: ti(W), s: n ? `${lista(s.ob.slice(-2).map(noO))}${n > 2 ? ` e mais ${n - 2}` : ''}` : 'Quase nada, por enquanto', go: true, busca: 'gaveta armario objetos guardar cracha firma lembranca papeis', fn: () => { ABERTO = null; B.ui.push(view); } }];
};
FM.itemFim = G => { const u = G && G.fm && G.fm.ult; if (!u) return []; const W = lugarDe(u.id); return [{ icon: '📦', t: `${ti(W)} ${do_([u.co[0], u.co[1]])}`, s: u.z ? lista(u.ob.slice(0, 3).map(noO)) : 'Ainda falta esvaziar', go: true, hot: !u.z, fn: () => { ABERTO = null; B.ui.push(viewFim); } }]; };
// amigo secreto: presentes a mais para a lista do trampo
FM.amigo = (p, v) => [
  `Amigo secreto: você tirou ${p}, gastou ${v} e errou o tamanho por quatro números. ${p} usa mesmo assim, por educação e com cinto.`,
  `Amigo secreto: ${v} num jogo de copos para ${p}. ${p} te deu um jogo de copos. Vocês brindaram.`,
  `Amigo secreto: você pagou ${v} no presente de ${p} e descreveu a pessoa com tanto carinho que metade da sala se levantou para receber.`,
  `Amigo secreto: ${p} abriu o seu presente de ${v}, disse “não precisava” e olhou para o pacote do lado, que era maior.`
];

// ---------- a linha que se toca e o botão do último dia ----------
const DR = B.diario;
if (DR && DR.cls) { const cls1 = DR.cls; DR.cls = (its, i) => (its[i].k === 'fm' ? ' fm-l' : cls1(its, i)); }
if (typeof document !== 'undefined' && document.addEventListener && document.getElementById) {
  const abreFim = () => { const G = B.G; if (!G || G.dead || !G.fm || !G.fm.ult) return; ABERTO = null; B.ui.open(viewFim); };
  document.addEventListener('click', ev => {
    const t = ev.target && ev.target.closest ? ev.target : null; if (!t) return;
    if (t.closest('.fm-l')) { ev.preventDefault(); B.sfx('tap'); abreFim(); return; }
    const g = t.closest('[data-fmgo]'); if (!g) return;
    const m = g.closest('.modal-card, .m-card, #modal') || document, ok = m.querySelector('[data-c]'); if (ok) ok.click();
    setTimeout(abreFim, 60);
  });
  document.addEventListener('keydown', ev => { const t = ev.target; if ((ev.key === 'Enter' || ev.key === ' ') && t && t.classList && t.classList.contains('fm-l')) { ev.preventDefault(); abreFim(); } });
  const veste = () => { const log = document.getElementById('log'); if (!log || log._fm || typeof MutationObserver === 'undefined') return; log._fm = 1; const f = () => log.querySelectorAll('.fm-l:not([role])').forEach(b => { b.setAttribute('role', 'button'); b.tabIndex = 0; }); new MutationObserver(f).observe(log, { childList: true, subtree: true }); f(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', veste); else veste();
}

// ---------- de uma vida para a outra ----------
B.on('newLife', (G, legado, old) => {
  CX = null; ABERTO = null; PAP = null; SAI = null; if (!G) return;
  if (!legado || !old || !old.fm) return;
  const o = old.fm, L = (o.ob && o.ob.length ? o.ob : (o.ult && o.ult.ob) || []).filter(z => !['cracha', 'he'].includes(z.k)); if (!L.length) return;
  const z = L.slice().sort((a, b) => (FIXO.has(b.k) ? 1 : 0) - (FIXO.has(a.k) ? 1 : 0) || a.y - b.y)[0];
  G.fm = { he: { n: noO(z), q: (old.me && old.me.first) || 'quem veio antes' } };
}, 92);

// ---------- na despedida ----------
B.DEATH.push({ id: 'fm_gaveta', order: 47, html: G => {
  const s = G && G.fm; if (!s) return '';
  const vivo = s.s && s.ob && s.ob.length >= 4, u = vivo ? null : s.ult && s.ult.ob.length >= 4 ? s.ult : null; if (!vivo && !u) return '';
  const id = vivo ? s.id : u.id, W = lugarDe(id), ob = vivo ? s.ob : u.ob, co = vivo ? s.co : u.co;
  const t = vivo ? `${cap(o_(W.cx))} ${do_(co)} ficou ${W.cx[0] === 'a' ? 'fechada' : 'fechado'} por um mês. Depois alguém abriu, com cuidado, e ${noO(ob[ob.length - 1])} ficou no armário dos achados.` : `A caixa ${do_(co)} ainda estava em cima do guarda-roupa, com ${lista(ob.slice(0, 3).map(noO))}.`;
  return `<div class="fm-mo"><h3>${icO(ob[0])} ${esc(cap(o_(W.cx)))} do trabalho</h3><div class="fm-cc">${ob.map(z => `<span title="${esc(noO(z))}">${icO(z)}</span>`).join('')}</div><p>${esc(t)}</p></div>`;
} });

// ---------- um convite no diário para quem nunca abriu ----------
if (B.sys.descoberta && B.sys.descoberta.add) B.sys.descoberta.add({ id: 'fm', de: ['career', 'fm_gaveta'], tela: /^(A sua|O seu) (gaveta|armário|porta-luvas|mochila|caixa de ferramentas)$/, ja: G => !!(G.fm && G.fm.gh), ok: G => (vale(G) && G.fm && G.fm.ob && G.fm.ob.length >= 2 ? 3 : 0), t: [
  G => { const W = lugarDe(G.job.id); return `${ti(W)} já não fecha direito. Tem ${lista(G.fm.ob.slice(-2).map(noO))} fazendo volume.`; },
  G => { const W = lugarDe(G.job.id); return `Procurando uma caneta, você abriu ${meu(W)} e achou ${noO(G.fm.ob[0])}. Quando foi que isso veio parar aí?`; }
] });
B.addMenu('career', { id: 'fm_gaveta', order: 58, cond: G => !!(vale(G) && G.fm && G.fm.s && TESTE.menu !== 0), item: G => FM.itens(G) });

if (B.css) B.css(`
.li.fm-l{margin:8px 0 6px;padding:10px 34px 10px 12px;min-height:48px;border:1.5px dashed var(--sun-d);border-radius:14px;background:color-mix(in srgb,#b9854f 14%,transparent);cursor:pointer;-webkit-tap-highlight-color:transparent}
.li.fm-l::before{display:none}
.li.fm-l::after{content:'';position:absolute;right:15px;top:50%;width:8px;height:8px;border:solid var(--tx2);border-width:2.5px 2.5px 0 0;transform:translateY(-50%) rotate(45deg)}
.li.fm-l:active{transform:scale(.985)}
.li.fm-l:focus-visible,.fm-o:focus-visible,.fm-dob:focus-visible{outline:3px solid var(--tom);outline-offset:2px}
.fm-cr{position:relative;display:flex;align-items:center;gap:12px;margin:16px auto 12px;padding:12px 14px 10px;max-width:330px;background:#fffdf7;color:#2b2230;border-radius:14px;box-shadow:0 0 0 1.5px #0002,0 3px 0 #0002}
.fm-cd{position:absolute;top:-9px;left:50%;width:46px;height:14px;margin-left:-23px;border-radius:5px;background:var(--teal)}
.fm-cd::after{content:'';position:absolute;left:15px;top:5px;width:16px;height:4px;border-radius:3px;background:#0005}
.fm-ca{width:58px;height:58px;flex:none;border-radius:10px;overflow:hidden;background:#dff1ee}
.fm-ca .av{display:block;width:100%;height:100%}
.fm-ct{display:flex;flex-direction:column;min-width:0;line-height:1.25}
.fm-ct b{font:600 17px/1.15 var(--f-t);overflow-wrap:anywhere}.fm-ct span{font-weight:700;font-size:14.5px}.fm-ct small{color:#6c6172;font-size:13px}
.fm-mv{position:relative;margin:0 2px 8px;border-radius:16px;padding:12px 12px 0;background:var(--c1);box-shadow:inset 0 0 0 2px #0002}
.fm-gav{--c1:#b9854f;--c2:#d8ab74;--c3:#8a5d30}.fm-arm{--c1:#7d97a6;--c2:#a9c0cc;--c3:#516875}.fm-luv{--c1:#4b4a57;--c2:#6d6b7c;--c3:#2f2e39}.fm-moc{--c1:#c0563f;--c2:#de7d63;--c3:#8c3827}.fm-fer{--c1:#c93f35;--c2:#e2685d;--c3:#8e241c}
.fm-in{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 8px;min-height:92px;align-content:center;padding:10px 6px 14px;border-radius:10px;background:#2b2230;box-shadow:inset 0 8px 14px #0008}
.fm-fr{height:38px;margin:0 -12px;border-radius:0 0 16px 16px;background:var(--c2);box-shadow:inset 0 3px 0 #fff3,inset 0 -3px 0 #0002;display:grid;place-items:center}
.fm-fr i{width:74px;height:10px;border-radius:99px;background:var(--c3)}
.fm-arm .fm-fr i{width:46px;height:18px;background:repeating-linear-gradient(var(--c3) 0 3px,transparent 3px 7px)}
.fm-moc .fm-fr i{width:100%;height:4px;border-radius:0;background:repeating-linear-gradient(90deg,var(--c3) 0 5px,#ffd9a0 5px 8px)}
.fm-fer .fm-fr i{width:120px;height:12px;background:#ffc83d}
.fm-luv .fm-fr i{width:26px;height:26px;border-radius:50%;background:radial-gradient(circle,#ddd 0 5px,var(--c3) 6px)}
.fm-vz{margin:0;padding:6px 14px;text-align:center;color:#e9dfd2;font-size:14.5px;line-height:1.4}
.fm-o{width:52px;height:52px;display:grid;place-items:center;border-radius:14px;font-size:31px;line-height:1;background:transparent;-webkit-tap-highlight-color:transparent;transform:translateY(var(--y)) rotate(var(--r));transition:transform .18s,opacity .2s}
.fm-o span{filter:drop-shadow(0 3px 2px #0009)}
.fm-o.on{transform:translateY(-3px) scale(1.22);background:#fff2}
.fm-o.foi{transform:translateY(70px) scale(.5);opacity:0}
.fm-lg{min-height:62px;margin:4px 6px 8px;padding:9px 12px;border-radius:12px;background:var(--bg2);font-size:15px;line-height:1.4;color:var(--tx)}
.fm-lg:empty{display:none}.fm-lg b{display:block;font:600 16px/1.25 var(--f-t)}
.fm-pp{list-style:none;margin:0 2px 10px;padding:4px 12px;border:1px solid var(--line);border-radius:14px;background:var(--card)}
.fm-pp li{display:flex;gap:10px;align-items:baseline;padding:7px 0;font-size:15px;line-height:1.35;border-top:1px solid var(--line)}.fm-pp li:first-child{border-top:0}
.fm-pp b{flex:none;min-width:58px;font:600 14px var(--f-t);color:var(--tx2)}.fm-pp small{margin-left:auto;color:var(--tx2);font-size:13px;white-space:nowrap}
.fm-cx{display:flex;align-items:center;gap:10px;margin:0 2px 10px;padding:10px 12px;min-height:56px;border-radius:6px 6px 12px 12px;background:#c99a63;color:#2b2230;box-shadow:inset 0 6px 0 #a87a45,inset 0 0 0 1.5px #0002}
.fm-cx b{margin-left:auto;font:600 15px var(--f-t);white-space:nowrap}
.fm-cc{display:flex;flex-wrap:wrap;gap:2px 6px;font-size:24px;line-height:1.2}
.fm-bi{width:100%;max-width:290px;margin:4px auto;padding:14px 16px 10px;background:#fff6c9;color:#2b2230;border-radius:3px;transform:rotate(-1.5deg);box-shadow:0 4px 10px #0005}
.fm-bi p{margin:0 0 6px;font:400 18px/1.35 'Segoe Print','Bradley Hand','Chalkboard SE','Marker Felt','Comic Sans MS',cursive}.fm-bi small{font-size:12.5px;color:#6b5f3c}
.fm-b2{margin:14px auto 10px;box-shadow:0 0 0 1px #0001,0 3px 6px #0002}
.fm-dob{display:flex;align-items:center;gap:10px;min-height:52px;padding:8px 16px;border-radius:12px;background:#fff6c9;color:#2b2230;font:600 16px var(--f-t)}.fm-dob span{font-size:26px}
.fm-go{margin:12px auto 0;display:flex}
.fm-fim{margin:8px 2px 4px;padding:16px 12px 12px;border-radius:18px;text-align:center;background:color-mix(in srgb,#c99a63 22%,var(--card));box-shadow:inset 0 0 0 1.5px var(--line)}
.fm-du{display:flex;align-items:center;justify-content:center;gap:12px}.fm-du .fm-ca{width:76px;height:76px;border-radius:14px}.fm-du i{font-style:normal;font-size:20px;color:var(--tx2)}
.fm-fim h3{margin:10px 0 8px;font:600 20px/1.2 var(--f-t)}.fm-fim .fm-cc{justify-content:center}.fm-fim .fm-lg{text-align:left;background:var(--card)}
.fm-de{margin:4px 0 0;font-size:14.5px;font-weight:700;color:var(--tx2)}
.fm-mo{width:100%;max-width:420px;margin:4px 0 14px;padding:12px 14px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);border-radius:18px;text-align:center}
.fm-mo h3{font:600 20px/1.15 var(--f-t);color:var(--sun);margin:0 0 6px}.fm-mo .fm-cc{justify-content:center}.fm-mo p{margin:8px 0 0;font-size:15px;line-height:1.4}
@media (prefers-reduced-motion:reduce){.fm-o{transition:none}}
`);
})();
