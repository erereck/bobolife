/* BoboLife — emprego de verdade: processo seletivo, período de experiência, carteira assinada (FGTS, férias, 13º e
   seguro-desemprego), CLT × PJ, home office e a tela "Meu emprego" (prefixo ep_, estado G.ep)
   Tudo por wrappers em tempo de execução sobre B.sys.career (apply, hire, quit, retire, raise, steal, vacation, items,
   viewJob), B.severance, B.netWorth e B.wrapChoices; carregue DEPOIS de facul.js, trampo.js e military.js.
   Economia: o salário anual do jogo é um "pacote" que já inclui 13º, férias e o FGTS. O depósito de 8% sai desse pacote
   (B.money negativo) e fica guardado em G.ep.fg, que conta no patrimônio (B.netWorth) e na herança; ao sacar, o dinheiro
   só volta para a conta. Dinheiro novo de verdade: a multa de 40% (demissão sem justa causa), o seguro-desemprego,
   o "a mais" do PJ e a venda de 10 dias de férias. */
'use strict';
(function () {
const B = window.B;
const C = B.sys && B.sys.career;
if (!C) return;
const P = x => B.price(x), R$ = x => B.fmt(x);
const UI = () => B.ui;
const o = () => B.o();
const low = s => (s ? String(s)[0].toLowerCase() + String(s).slice(1) : '');

// ======================================================================
// CONSTANTES
// ======================================================================
const FG_RATE = 0.08, FG_APR = 0.02, MULTA = 0.4, PJ_EXTRA = 0.15;
// sem carteira: autônomos e informais (mesma lista do trampo.js/work.js) + quem trabalha por conta própria
const AUTONOMO = new Set(['camelo', 'ambulante_praia', 'catador', 'motorista_app', 'feirante', 'vendedor_brigadeiro', 'panfleteiro', 'pescador', 'diarista', 'lavador_carro', 'passeador_caes', 'baba', 'professor_particular', 'recreador_festa', 'entregador_bike',
  'pipoqueiro', 'lugar_na_fila', 'dj_festa', 'chaveiro', 'adestrador', 'organizador', 'detetive_particular', 'prof_dancinha', 'locutor_carro_som', 'pedreiro', 'pintor', 'tatuador', 'fotografo', 'personal_trainer', 'modelo', 'duble_corpo']);
// vagas com seleção própria (ou que não têm cara de processo seletivo de RH)
const NAO_PROC = new Set(['astronauta', 'cientista']);
const PJ_CATS = new Set(['Tecnologia', 'Escritório', 'Finanças', 'Comunicação']);
const HO_CATS = new Set(['Tecnologia', 'Escritório', 'Finanças', 'Comunicação', 'Jurídico']);
const HO_NAO = new Set(['instalador_internet', 'operador_drone', 'cerimonialista', 'locutor', 'recepcionista', 'despachante', 'suporte_ti']);

// ======================================================================
// ESTADO (G.ep), criado na hora e completado campo a campo (saves antigos funcionam)
// fg: saldo do FGTS em R$ de hoje · h: histórico · pend: respostas "a gente te liga" · nf: processos seguidos sem sucesso
// cur: emprego atual { s, id, reg, y0, a0, fj, exp, co, mod, l, sal, fy, mY } · sd: seguro-desemprego a receber
// ======================================================================
const EP = G => {
  const e = G.ep && typeof G.ep === 'object' ? G.ep : (G.ep = {});
  if (!(e.fg >= 0)) e.fg = 0;
  if (!Array.isArray(e.h)) e.h = [];
  if (!Array.isArray(e.pend)) e.pend = [];
  if (!(e.nf >= 0)) e.nf = 0;
  if (!(e.seq >= 0)) e.seq = 0;
  return e;
};
const defOf = G => (G && G.job && !G.job.custom ? B.jobDef(G.job.id) || null : null);
const isML = (id, d) => /^ml_/.test(id || '') || (!!d && d.cat === 'Forças Armadas');
const regOf = (G, d) => {
  const j = G.job; if (!j) return null;
  if (j.custom) return 'aut';
  if (isML(j.id, d)) return 'ml';
  if (!d) return 'aut';
  if (d.concurso) return 'pub';
  if (j.id === 'estagiario') return 'est';
  if (j.id === 'jovem_aprendiz') return G.country === 'BR' ? 'apr' : 'pt';
  if (d.pt) return 'pt';
  if (AUTONOMO.has(j.id)) return 'aut';
  if (G.country !== 'BR') return 'fora';
  return 'clt';
};
const clt = c => !!c && (c.reg === 'clt' || c.reg === 'apr');
const curOf = G => { const e = G && G.ep, c = e && e.cur; return c && G.job && G.job.epS === c.s && G.job.id === c.id ? c : null; };
const fgNom = (G, v) => Math.round((v == null ? EP(G).fg : v) * (G.cpi || 1));
const chefe = () => B.npcs('chefe')[0] || null;
const oChefe = b => (b ? B.gp(b, 'o chefe', 'a chefe') : 'a chefia');
// guarda o degrau e o salário (R$ de hoje) do emprego atual, para o histórico e o seguro-desemprego
const touch = (G, c) => { if (c && G.job && G.job.epS === c.s) { c.l = G.job.lvl || 0; c.sal = Math.round(C.salary(G) / (G.cpi || 1)); } };

// ======================================================================
// EMPRESAS (nomes inventados, sempre no singular)
// ======================================================================
const CO = {
  'Tecnologia': [['a', 'Bytebobo Sistemas'], ['a', 'Nuvem Boba Tecnologia'], ['a', 'Código Bobo Labs'], ['a', 'BoboSoft'], ['a', 'Pixel Bobo Digital']],
  'Escritório': [['a', 'Bobocorp Soluções Integradas'], ['o', 'Grupo Carimbo de Ouro'], ['a', 'Papelada & Companhia'], ['a', 'Planilha Viva Consultoria'], ['a', 'Bobo Serviços Administrativos']],
  'Finanças': [['a', 'Bobo Investimentos'], ['a', 'Cofrinho Gestão de Recursos'], ['a', 'Financeira Juro Camarada'], ['a', 'Seguradora Bobo Tranquilo']],
  'Comércio': [['a', 'Loja Bobo Variedades'], ['o', 'Supermercado Bom Bobo'], ['o', 'Atacadão do Bobo'], ['a', 'Magazine Boba']],
  'Indústria': [['a', 'Metalúrgica Bobo'], ['a', 'Bobotex Têxtil'], ['a', 'Fábrica de Parafusos Rosca Fina'], ['a', 'Indústria Bobolândia']],
  'Saúde': [['o', 'Hospital São Bobo'], ['a', 'Clínica Bem-Estar Bobo'], ['a', 'Rede Saúde Boba']],
  'Comunicação': [['a', 'Agência Bobo Criativa'], ['o', 'Portal Bobonotícias'], ['a', 'Produtora Bobo Filmes']],
  'Engenharia': [['a', 'Construtora Tijolo Bobo'], ['a', 'Bobo Engenharia e Obras'], ['o', 'Escritório Régua & Compasso']],
  'Construção': [['a', 'Construtora Tijolo Bobo'], ['a', 'Empreiteira Bobo Forte'], ['a', 'Bobo Reformas']],
  'Gastronomia': [['o', 'Restaurante Tempero Bobo'], ['a', 'Cantina da Nonna Boba'], ['a', 'Lanchonete Bobo Burger']],
  'Educação': [['o', 'Colégio Bobo Saber'], ['a', 'Escola Pequeno Gênio'], ['o', 'Colégio Bobo Futuro']],
  'Transporte': [['a', 'Bobolog Transportes'], ['a', 'Transportadora Estrada Boba']],
  'Jurídico': [['o', 'Escritório Bobo & Associados'], ['o', 'Escritório Toga Boba']],
  'Ciência': [['o', 'Instituto Bobo de Pesquisas'], ['o', 'Laboratório Bobotech']],
  'Aviação': [['a', 'Bobo Linhas Aéreas'], ['a', 'Voa Bobo Aviação']],
  'Beleza': [['o', 'Salão Bobo Hair'], ['o', 'Espaço Beleza Boba']],
  'Segurança': [['a', 'Bobo Segurança Patrimonial'], ['a', 'Vigilância Olho Vivo']],
  'Serviços gerais': [['a', 'Bobo Facilities'], ['a', 'Limpadora Brilho Bobo']],
  'Moda': [['o', 'Ateliê Bobo Fashion'], ['a', 'Confecção Linha Boba']],
  'Artes': [['o', 'Estúdio Bobo Criações'], ['a', 'Companhia Bobo de Teatro']],
  'Campo': [['a', 'Fazenda Boa Bobo'], ['a', 'Agropecuária Bobo Verde']]
};
const CONDO = [['o', 'Condomínio Edifício Bobo Garden'], ['o', 'Condomínio Residencial Bobo Park']];
const RESTO_CHIQUE = [['o', 'Restaurante Le Bobô'], ['o', 'Restaurante Tempero Bobo'], ['a', 'Cantina da Nonna Boba']];
const OFICINA = [['a', 'Oficina Bobo Motors'], ['o', 'Auto Center Bobo']];
const CO_ID = {
  caixa_supermercado: [['o', 'Supermercado Bom Bobo'], ['o', 'Atacadão do Bobo']], atendente_farmacia: [['a', 'Farmácia Bobofarma']], frentista: [['o', 'Posto Bobo Combustíveis']],
  vendedor_loja: [['a', 'Loja Bobo Variedades'], ['a', 'Magazine Boba']], corretor_imoveis: [['a', 'Imobiliária Bobo Lar'], ['a', 'Imobiliária Chave de Ouro']], vendedor_carros: [['a', 'Concessionária Bobo Motors']],
  telemarketing: [['a', 'Central Bobo de Atendimento']], despachante: [['o', 'Despachante Bobo Documentos']],
  corretor_seguros: [['a', 'Seguradora Bobo Tranquilo'], ['a', 'Corretora Bobo Protege']], contador: [['o', 'Escritório de Contabilidade Bobo Balanço']], atuario: [['a', 'Seguradora Bobo Tranquilo']],
  degustador_salgados: [['a', 'Fábrica de Salgados Bobo']], confeiteiro: [['a', 'Confeitaria Doce Bobo'], ['a', 'Padaria Pão Quentinho']], cozinheiro_chique: RESTO_CHIQUE, sommelier: RESTO_CHIQUE, chef: RESTO_CHIQUE,
  provador_colchao: [['a', 'Colchões Bobo Sono']], eletricista_auto: OFICINA, mecanico: OFICINA, tecnico_refrigeracao: [['a', 'Bobo Refrigeração']], analista_logistica: [['a', 'Bobolog Transportes'], ['a', 'Metalúrgica Bobo']],
  marceneiro: [['a', 'Marcenaria Bobo Móveis']], instalador_solar: [['a', 'Bobo Energia Solar']], eletricista: [['a', 'Bobo Instalações Elétricas'], ['a', 'Construtora Tijolo Bobo']],
  cuidador_idosos: [['a', 'Casa de Repouso Bobo Bem-Viver']], agente_saude: [['o', 'Posto de Saúde Bobo']], socorrista: [['o', 'Pronto-Socorro Bobo']], veterinario: [['a', 'Clínica Veterinária Bobo Pet']],
  farmaceutico: [['a', 'Farmácia Bobofarma'], ['o', 'Laboratório Bobolab']], dentista: [['a', 'Clínica Odontológica Sorriso Bobo']],
  vigia: [['o', 'Condomínio Edifício Bobo Garden'], ['a', 'Vigilância Olho Vivo']],
  animador_condominio: CONDO, porteiro: CONDO, zelador: CONDO, ascensorista: CONDO, sindico_profissional: CONDO, testador_toboagua: [['o', 'Parque Aquático Bobo Splash']], carregador: [['a', 'Bobo Mudanças']],
  borracheiro: [['a', 'Borracharia do Bobo']], jardineiro: [['a', 'Bobo Jardins e Paisagismo']], coveiro: [['o', 'Cemitério Bobo da Paz']], gari: [['a', 'Bobo Limpeza Urbana']],
  suporte_ti: [['a', 'Bytebobo Sistemas'], ['a', 'Bobonet Telecom']], instalador_internet: [['a', 'Bobonet Telecom']], operador_drone: [['a', 'Bobo Drones']],
  manobrista: [['o', 'Estacionamento Bobo Park']], motoboy: [['a', 'Bobo Express Entregas']], motorista_onibus: [['a', 'Viação Bobo Expresso']], instrutor_autoescola: [['a', 'Autoescola Bobo Direção']],
  comissario_bordo: [['a', 'Bobo Linhas Aéreas'], ['a', 'Voa Bobo Aviação']], piloto: [['a', 'Bobo Linhas Aéreas'], ['a', 'Voa Bobo Aviação']], mecanico_aeronaves: [['a', 'Bobo Linhas Aéreas'], ['o', 'Hangar Bobo Manutenção']],
  palhaco_circo: [['o', 'Circo Bobo Encantado']], mascote_estadio: [['o', 'Bobo Futebol Clube']], dublador: [['o', 'Estúdio de Dublagem Voz Boba']], cineasta: [['a', 'Produtora Bobo Filmes']], curador_museu: [['o', 'Museu Bobo de Arte']],
  barbeiro: [['a', 'Barbearia do Bobo']], arqueologo: [['o', 'Instituto Bobo de Pesquisas']], meteorologista: [['o', 'Instituto Bobo de Meteorologia']], quimico: [['a', 'Química Bobo Industrial'], ['o', 'Laboratório Bobotech']],
  cerimonialista: [['o', 'Buffet Bobo Festas']], locutor: [['a', 'Rádio Bobo FM']], jornalista: [['o', 'Portal Bobonotícias'], ['a', 'Rádio Bobo FM'], ['a', 'TV Bobo']],
  prof_cursinho: [['o', 'Cursinho Bobo Aprova'], ['o', 'Cursinho Pré-Bobo']]
};
const CO_GEN = [['a', 'Bobo & Companhia'], ['a', 'Comercial Bobo']];
const coFor = (G, d, nova) => {
  const h = EP(G).h, last = h[h.length - 1];
  // voltou para o último emprego (convite da firma antiga): mesma firma
  if (!nova && last && last.id === d.id && last.co) return last.co;
  // candidatura nova: outra firma, se der
  const L = CO_ID[d.id] || CO[d.cat] || CO_GEN, L2 = last && last.co ? L.filter(x => x[1] !== last.co.n) : L;
  const x = B.pick(L2.length ? L2 : L);
  return { a: x[0], n: x[1] };
};
const DE = { o: 'do', a: 'da' }, EM = { o: 'no', a: 'na' };
const deCo = co => (co ? `${DE[co.a] || 'da'} ${co.n}` : 'da firma');
const emCo = co => (co ? `${EM[co.a] || 'na'} ${co.n}` : 'na firma');
const oCo = co => (co ? `${co.a === 'o' ? 'o' : 'a'} ${co.n}` : 'a firma');
const OCo = co => B.cap(oCo(co));

// ======================================================================
// EMPREGO ATUAL: início, fim e histórico
// ======================================================================
const hoAble = (d, reg) => (reg === 'clt' || reg === 'pj') && !!d && HO_CATS.has(d.cat) && !HO_NAO.has(d.id);
const setMod = (G, c, m) => {
  c.mod = m;
  if (m === 'ho') { G.wk = G.wk || {}; G.wk.ho = G.job.id; } else if (G.wk && G.wk.ho === G.job.id) G.wk.ho = null;
};
// modalidade de verdade: o "Pedir home office" do work.js (G.wk.ho) também conta
const modNow = (G, c) => { if (!c || !G.job) return null; if (G.wk && G.wk.ho === G.job.id) return 'ho'; return c.mod ? (c.mod === 'hib' ? 'hib' : 'pres') : null; };

const initCur = (G, opt = {}) => {
  const e = EP(G), j = G.job; if (!j) return null;
  const d = defOf(G), reg0 = regOf(G, d), reg = opt.pj && reg0 === 'clt' ? 'pj' : reg0;
  const yrs = opt.ini ? Math.max(0, j.yrs || 0) : 0;
  const last = e.h[e.h.length - 1], volta = !!last && last.id === j.id && G.me.age - last.a1 <= 1;
  j.epS = ++e.seq;
  const c = { s: j.epS, id: j.id, reg, y0: G.year - yrs, a0: G.me.age - yrs, fj: 0, exp: !opt.ini && reg === 'clt' && !volta ? 1 : 0, co: reg === 'pub' || reg === 'aut' || reg === 'ml' ? null : opt.co || (d ? coFor(G, d) : null), mod: null, l: j.lvl || 0, sal: 0 };
  e.cur = c;
  touch(G, c);
  if (hoAble(d, reg)) { const r = Math.random(), tech = d.cat === 'Tecnologia'; setMod(G, c, r < (tech ? 0.35 : 0.55) ? 'pres' : r < (tech ? 0.75 : 0.9) ? 'hib' : 'ho'); }
  // emprego que já existia (save antigo ou herdeiro que começa trabalhando): saldo coerente com o tempo de casa
  if (opt.est && clt(c) && yrs > 0) { c.fj = Math.round((c.reg === 'apr' ? FG_APR : FG_RATE) * c.sal * Math.min(yrs, 35)); e.fg += c.fj; }
  if (clt(c)) e.lastClt = G.year;
  return c;
};

const KIND = {
  sj: () => `demitid${o()} sem justa causa`, pdv: () => 'aderiu ao PDV', justa: () => `demitid${o()} por justa causa`, pediu: () => 'pediu demissão',
  troca: () => 'trocou de emprego', exp: () => `não foi efetivad${o()}`, fim: () => 'fim do contrato', apos: () => `aposentou-se`, saiu: () => 'saiu da empresa', exon: () => `exonerad${o()}`
};
const FG_SJ = [
  (v, m) => `A rescisão saiu: o FGTS liberou ${R$(v)} e a multa de 40% rendeu mais ${R$(m)}. Nunca um "sinto muito" veio tão bem acompanhado.`,
  (v, m) => `Demitid${o()} sem justa causa, você pôde sacar o FGTS: ${R$(v)}, mais ${R$(m)} de multa paga pela firma. A fila do banco valeu a pena.`,
  (v, m, y) => `O FGTS de ${y >= 1 ? B.anos(y) : 'poucos meses'} de casa caiu na conta: ${R$(v)}, mais a multa de 40% (${R$(m)}). Pela primeira vez você viu o tamanho do cofrinho que nunca podia abrir.`
];
const FG_APOS = [
  v => `Com a aposentadoria, o FGTS de uma vida inteira foi liberado: ${R$(v)}. Você olhou o extrato e lembrou de cada crachá.`,
  v => `Aposentad${o()}, você sacou o FGTS: ${R$(v)}. Dinheiro guardado à força, mas guardado.`,
  (v, n) => `O FGTS juntado em ${n > 1 ? n + ' empregos' : 'anos de carteira assinada'} saiu de uma vez: ${R$(v)}. O seu eu de 25 anos mandou um abraço.`
];
const FG_INAT = [
  v => `Depois de três anos sem carteira assinada, você pôde sacar o FGTS parado: ${R$(v)}. Era dinheiro esquecido, agora lembrado.`,
  v => `A conta inativa do FGTS foi liberada: ${R$(v)}. Você nem lembrava desse dinheiro, e ele também não lembrava de você.`,
  v => `Três anos sem carteira assinada, e o FGTS parado foi liberado: ${R$(v)}. O aplicativo pediu uma foto do seu rosto e demorou a acreditar.`,
  v => `Você sacou ${R$(v)} de FGTS parado, depois de três anos sem carteira assinada. É como achar dinheiro no bolso de um casaco, só que com senha.`,
  v => `Com três anos sem carteira assinada, liberaram o seu FGTS parado: ${R$(v)}. Ele tinha rendido, nesse tempo, um café. Pequeno.`
];
// texto adiado para depois do resultado da ação/evento (o diário fica na ordem certa)
const later = (G, t, cls) => { if (!t) return; Promise.resolve().then(() => { if (B.G === G && !G.dead) B.log(t, cls || ''); }); };
const say = (G, t, cls, opt) => { if (!t || opt.quiet) return; if (opt.defer) later(G, t, cls); else B.log(t, cls || ''); };

// fim do emprego atual: histórico, FGTS (saque e multa) e seguro-desemprego. Devolve o texto do FGTS (já escrito no diário, salvo quiet)
const endJob = (G, kind, opt = {}) => {
  const e = EP(G), c = e.cur; if (!c) return '';
  e.cur = null;
  const yrs = Math.max(0, G.year - c.y0);
  if (c.reg !== 'ml') { e.h.push({ id: c.id, l: c.l || 0, a0: c.a0, a1: G.me.age, k: kind, r: c.reg, co: c.co }); if (e.h.length > 12) e.h.splice(0, e.h.length - 12); }
  if (!clt(c)) return '';
  const fj = Math.min(c.fj || 0, e.fg), v = fgNom(G, fj);
  let t = '';
  if (kind === 'sj' || kind === 'pdv') {
    const m = Math.round(v * MULTA);
    if (v >= 1) {
      e.fg = Math.max(0, e.fg - fj); B.money(v + m); ST.saque += fj; ST.multa += real(G, m);
      t = kind === 'pdv' ? `Junto com o PDV, saiu o FGTS: ${R$(v)} do saldo e ${R$(m)} de multa.` : B.freshPick('ep_fg_sj', FG_SJ)(v, m, yrs);
    }
    // seguro-desemprego: 12 meses de casa, adulto, carteira de verdade (aprendiz não)
    if (c.reg === 'clt' && yrs >= 1 && G.me.age >= 18 && G.country === 'BR') {
      const mes = (c.sal || 0) / 13;
      e.sd = { y: G.year, n: yrs >= 2 ? 5 : 4, v: B.clamp(Math.round(mes * 0.8 / 10) * 10, 1520, 2420) };
    }
  } else if (kind === 'exp' || kind === 'fim') {
    if (v >= 1) { e.fg = Math.max(0, e.fg - fj); B.money(v); ST.saque += fj; t = `O FGTS desse contrato foi liberado: ${R$(v)}.`; }
  } else if (kind === 'pediu' && v >= P(2000)) {
    t = `O FGTS desse emprego (${R$(v)}) ficou guardado: quem pede demissão não saca. O dinheiro fica lá, quietinho, até a aposentadoria ou até você passar três anos sem carteira assinada.`;
  } else if (kind === 'justa' && v >= P(2000)) {
    t = `Na justa causa, nada de saque nem de multa: o FGTS desse emprego (${R$(v)}) ficou parado na conta.`;
  }
  say(G, t, kind === 'sj' || kind === 'pdv' || kind === 'exp' || kind === 'fim' ? 'good' : '', opt);
  return t;
};
// saca todo o FGTS (aposentadoria ou conta inativa há 3 anos)
const releaseAll = (G, why) => {
  const e = EP(G), v = fgNom(G);
  if (v < 1) { e.fg = 0; return ''; }
  e.fg = 0; if (e.cur) e.cur.fj = 0;
  B.money(v); ST.saque += real(G, v);
  if (why === 'apos') { const n = e.h.filter(x => x.r === 'clt' || x.r === 'apr').length; return B.freshPick('ep_fg_apos', FG_APOS)(v, n); }
  const na = e.lastClt != null ? G.year - e.lastClt : 3, x = B.freshPick('ep_fg_inat', FG_INAT)(v);
  return na > 3 ? x.replace(/três anos/, B.anos(na)).replace(/Três anos/, B.cap(B.anos(na))) : x;
};
// emprego sumiu sem passar pelo career.quit (eventos do work.js, por exemplo): classifica pelas marcas do ano
const settle = (G, yr) => {
  const e = EP(G), c = e.cur;
  if (!c || curOf(G)) return '';
  const f = G.flags || {};
  let k = 'saiu';
  if (f.wk_pdv === yr) k = 'pdv';
  else if (f.wk_demitido === yr) k = G.wk && G.wk.atest === yr ? 'justa' : 'sj';
  return endJob(G, k);
};

// ======================================================================
// WRAPPERS DA CARREIRA (encadeiam com facul.js, trampo.js e military.js, que já embrulharam antes)
// ======================================================================
let CTX = null, SEV = null, NEXT = null;
// totais da sessão em R$ de hoje (só para medir a economia; não vai para o save)
const ST = { dep: 0, saque: 0, multa: 0, seguro: 0, pj: 0, abono: 0, casa: 0, sevNovo: 0, sevVelho: 0 };
const real = (G, v) => v / ((G && G.cpi) || 1);

// rescisão: com carteira assinada, o B.severance vira só aviso prévio e verbas (o FGTS e a multa saem à parte, pelo saldo real);
// PJ leva só a multa contratual de um mês. Marca o emprego para o career.quit que vem logo em seguida saber que foi corte
const sev0 = B.severance;
if (typeof sev0 === 'function') {
  B.severance = function (G = B.G) {
    try {
      const c = curOf(G);
      if (c) {
        SEV = c.s; Promise.resolve().then(() => { SEV = null; });
        let v = null;
        if (clt(c)) { const y = Math.max(0, G.year - c.y0); v = Math.round(C.salary(G) * (0.08 + 0.008 * Math.min(20, y))); }
        else if (c.reg === 'pj') v = Math.round(C.salary(G) / 12);
        if (v != null) { ST.sevNovo += real(G, v); ST.sevVelho += real(G, sev0.apply(this, arguments)); return v; }
      }
    } catch (er) { console.error('ep severance', er); }
    return sev0.apply(this, arguments);
  };
}

// patrimônio: o saldo do FGTS é dinheiro seu (entra no patrimônio e na herança)
const nw0 = B.netWorth;
B.netWorth = function (G = B.G) {
  const v = nw0.apply(this, arguments);
  const f = G && G.ep && G.ep.fg;
  return f > 0 ? Math.round(v + f * (G.cpi || 1)) : v;
};

// saída do emprego pelo career.quit (pedido de demissão, troca, justa causa, corte com rescisão...)
const q0 = C.quit;
C.quit = function (silent) {
  const G = B.G; let c = null;
  try { c = G && G.me ? curOf(G) : null; if (c) touch(G, c); } catch (er) { c = null; }
  const r = q0.apply(this, arguments);
  try {
    if (c && G.ep.cur === c && !curOf(G)) {
      const k = CTX || (silent ? (SEV === c.s ? 'sj' : 'saiu') : 'pediu');
      endJob(G, k, { defer: true, quiet: k === 'troca' || k === 'apos' });
    }
  } catch (er) { console.error('ep quit', er); }
  return r;
};

// contratação: registra o emprego novo (regime, firma, experiência, modalidade)
const h0 = C.hire;
C.hire = function (d) {
  const G = B.G, nx = NEXT; NEXT = null;
  try { const c0 = curOf(G); if (c0) touch(G, c0); } catch (er) { }
  const pc = CTX; CTX = 'troca';
  let r;
  try { r = h0.apply(this, arguments); } finally { CTX = pc; }
  try {
    const e = EP(G);
    // meio período largado sem career.quit (o career.hire só zera o G.job)
    if (e.cur && !curOf(G)) endJob(G, 'troca', { quiet: true });
    if (G.job && d && G.job.id === d.id && G.job.epS == null) {
      const c = initCur(G, { pj: !!(nx && nx.pj), co: nx && nx.co });
      e.nf = 0;
      if (nx && nx.note && r && typeof r.t === 'string') {
        const sal = C.salary(G);
        if (c.reg === 'pj') r.t = r.t.replace('Salário:', 'Faixa do cargo:') + ` Como PJ, você fatura ${R$(Math.round(sal * (1 + PJ_EXTRA)))} por ano na nota fiscal, sem FGTS, férias nem 13º.`;
        else if (c.reg === 'clt') r.t += ` Carteira assinada${nx.K ? nx.K.em() : c.co ? ' ' + emCo(c.co) : ''}${c.exp ? ', com 90 dias de experiência' : ''}.`;
      }
    }
  } catch (er) { console.error('ep hire', er); }
  return r;
};

// aposentadoria: o FGTS inteiro é liberado
const r0 = C.retire;
C.retire = function (auto) {
  const G = B.G;
  try { const c = curOf(G); if (c) touch(G, c); } catch (er) { }
  const pc = CTX; CTX = 'apos';
  let r;
  try { r = r0.apply(this, arguments); } finally { CTX = pc; }
  try {
    if (G && G.flags && G.flags.retired) {
      const t = releaseAll(G, 'apos');
      if (t) { if (!auto && r && typeof r.t === 'string') r.t += ' ' + t; else B.log(t, 'good', { com: /^Você se aposentou/ }); }
    } else if (G) {
      const h = EP(G).h, x = h[h.length - 1];
      if (x && x.k === 'apos' && x.a1 === G.me.age) x.k = 'saiu';
    }
  } catch (er) { console.error('ep retire', er); }
  return r;
};

// pedir aumento e ser mandado embora = sem justa causa; levar o grampeador = justa causa
const withCtx = (k, fn) => function () { const pc = CTX; CTX = k; try { return fn.apply(this, arguments); } finally { CTX = pc; } };
if (typeof C.raise === 'function') C.raise = withCtx('sj', C.raise);
if (typeof C.steal === 'function') C.steal = withCtx('justa', C.steal);

// eventos que zeram o emprego direto (demitir/PDV do work.js): confere depois de cada escolha de popup
if (typeof B.wrapChoices === 'function' && !B.wrapChoices._ep) {
  const w0 = B.wrapChoices;
  const w1 = function (ev, cx) {
    return w0.apply(this, arguments).map(ch => (ch && ch.fx ? Object.assign({}, ch, { fx: function () {
      const G = B.G; let had = null;
      try { had = G && G.me ? curOf(G) : null; if (had) touch(G, had); } catch (er) { had = null; }
      const r = ch.fx.apply(this, arguments);
      if (had) {
        const go = () => { try { if (B.G === G && !G.dead) settle(G, G.year); } catch (er) { console.error('ep settle', er); } };
        if (r && typeof r.then === 'function') r.then(go, () => {}); else Promise.resolve().then(go);
      }
      return r;
    } }) : ch));
  };
  w1._ep = true; if (w0._ml) w1._ml = true;
  B.wrapChoices = w1;
}

// o seguro-desemprego avulso do work.js (uma bolada só) fica para quem mora fora; no Brasil, quem paga é este pacote
{
  const ws = (B.EVENTS || []).find(x => x.id === 'wk_seguro_desemprego');
  if (ws && !ws._ep) { const c0 = ws.cond; ws.cond = G => G.country !== 'BR' && !(G.flags.wk_ultEmp && G.flags.wk_ultEmp.aut) && (!c0 || c0(G)); ws._ep = true; }
  // marca se o último emprego do ano era por conta própria (o work.js grava o ano e o meio período na ordem 39)
  B.on('year', G => { const u = G && G.flags && G.flags.wk_ultEmp; if (u && G.job && u.y === G.year) u.aut = !!(G.job.custom || AUTONOMO.has(G.job.id) || regOf(G, defOf(G)) === 'aut'); }, 40);
}
// home office dos outros pacotes conversa com a modalidade daqui: "Home office liberado" (adults.js) muda a modalidade,
// e o "trabalhei de pijama a semana inteira" (extra.js) não aparece para quem está no presencial
{
  const ho = (B.EVENTS || []).find(x => x.id === 'a_home_office');
  if (ho && !ho._ep && Array.isArray(ho.choices)) {
    ho._ep = true;
    ho.choices = ho.choices.map((ch, i) => (ch && ch.fx ? Object.assign({}, ch, { fx: function () {
      const r = ch.fx.apply(this, arguments);
      try { const G = B.G, c = curOf(G); if (c && G.job) { if (i < 2) setMod(G, c, 'ho'); else if (modNow(G, c) === 'ho') setMod(G, c, 'hib'); c.mY = G.year; } } catch (er) { console.error('ep ho', er); }
      return r;
    } }) : ch));
  }
  const xh = (B.EVENTS || []).find(x => x.id === 'x_homeoffice');
  if (xh && !xh._ep) { const c0 = xh.cond; xh.cond = G => { const c = curOf(G), m = c ? modNow(G, c) : null; return (!c || !m || m !== 'pres') && (!c0 || c0(G)); }; xh._ep = true; }
}

// ======================================================================
// PROCESSO SELETIVO (vagas de firma de nível médio para cima)
// ======================================================================
const usaProcesso = d => !!d && !d.pt && !d.concurso && !isML(d.id, d) && ((d.req && d.req.edu) || 0) >= 2 && !AUTONOMO.has(d.id) && !NAO_PROC.has(d.id);
const NIVEL = ['estudo nenhum', 'ensino fundamental', 'ensino médio', 'curso técnico', 'faculdade', 'mestrado', 'doutorado'];
const QUEM = {
  mae: () => 'sua mãe', pai: () => 'seu pai', conjuge: p => B.gp(p, 'seu marido', 'sua esposa'), irmao: p => B.gp(p, 'seu irmão', 'sua irmã'),
  primo: p => B.gp(p, 'seu primo', 'sua prima'), tio: p => B.gp(p, 'seu tio', 'sua tia'), amigo: p => B.gp(p, 'seu amigo', 'sua amiga'),
  melhoramigo: p => B.gp(p, 'seu melhor amigo', 'sua melhor amiga'), cunhado: p => B.gp(p, 'seu cunhado', 'sua cunhada')
};
const quem = p => { const f = QUEM[p.rel], s = f ? f(p) : B.gp(p, 'um conhecido', 'uma conhecida'); return p.rel === 'mae' || p.rel === 'pai' ? s : `${s} ${B.first(p)}`; };
// indicação: alguém próximo, adulto e empregado (desempregado, aposentado e estudante não indicam)
const indicador = G => {
  const L = B.npcs(Object.keys(QUEM)).filter(p => !p.away && p.age >= 22 && p.age <= 66 && p.job && (!B.sys.home || !B.sys.home.perto || B.sys.home.perto(G, p)) && !/^(Desempregad|Aposentad|Estudante|Do lar)/.test(p.job) && (p.bond == null || p.bond >= 45));
  return L.length && B.chance(0.45) ? B.pick(L) : null;
};
// experiência: empregos de verdade que já teve, se algum foi da mesma área e se fez estágio na faculdade
const experiencia = (G, d) => {
  const ids = (G.jobsHad || []).filter(id => { const x = B.jobDef(id); return x && !x.pt && !isML(id, x); });
  return { n: new Set(ids).size, area: ids.some(id => { const x = B.jobDef(id); return x && x.cat === d.cat; }), est: !!(G.uv && G.uv.xp > 0) || (G.jobsHad || []).includes('estagiario') };
};

// a firma é citada pelo nome só na primeira frase do processo; depois vira "a empresa" (ou some)
const nomeador = co => {
  let n = false;
  const f = (real, gen) => () => { if (n) return gen; n = true; return real; };
  return { de: f(' ' + deCo(co), ''), em: f(' ' + emCo(co), ''), o: f(oCo(co), 'a empresa'), O: f(OCo(co), 'A empresa') };
};
const IND = [
  (p, K) => `${B.cap(quem(p))} conhece alguém${K.de()} e levou o seu currículo em mãos até quem decide. Nada de triagem.`,
  (p, K) => `${B.cap(quem(p))} falou bem de você para um gerente${K.de()}, e o seu currículo pulou a fila da triagem.`,
  (p, K) => `${B.cap(quem(p))} mandou o seu nome para o RH${K.de()} com a frase mágica: "é gente boa, pode confiar".`
];
const PERSIST = [
  K => `Depois de tantas entrevistas, você já sabe de cor o que o RH quer ler. O seu currículo passou direto pela triagem${K.de()}.`,
  K => `O seu currículo, reescrito pela décima vez, finalmente ficou do jeito que o robô do RH gosta. Passou na triagem${K.de()}.`,
  K => `Você já é ${B.g('veterano', 'veterana')} de processo seletivo: passou na triagem${K.de()} sem suar.`
];
const TRI_OK = [
  K => `O seu currículo passou no filtro${K.de()}, que procurava a palavra "proatividade" e achou.`,
  K => `A triagem${K.de()} aprovou o seu currículo em quatro segundos. Você nunca vai saber se foi mérito ou bom humor do robô do RH.`,
  K => `O seu currículo sobreviveu a uma pilha de 800 candidatos${K.em()}. Dizem que foi a foto sem óculos escuros.`,
  K => `O RH${K.de()} ligou para confirmar se você ainda tinha interesse na vaga. Tinha, e atendeu no segundo toque.`
];
const TRI_NO = [
  K => `O seu currículo não passou da triagem${K.de()}: o sistema procurava "inglês avançado" e encontrou "inglês: assisto série com legenda".`,
  K => `Reprovad${o()} na triagem${K.de()}. O robô do RH leu o seu currículo em 0,3 segundo e preferiu não comentar.`,
  K => `A vaga${K.de()} recebeu 1.200 currículos, e o RH só abriu os 40 primeiros e-mails. O seu era o 41º.`,
  K => `${K.O()} respondeu na mesma hora, com um e-mail automático: "o seu perfil não está alinhado". Alinhado com o quê, ninguém explicou.`
];
const TRI_FICHA = K => `A triagem${K.de()} pediu certidão de antecedentes criminais. A sua veio com anexo, e o processo parou ali.`;
const TRI_DEMAIS = (K, lvl, d) => `O seu currículo foi barrado na triagem${K.de()} por excesso de estudo: o RH achou que alguém com ${NIVEL[lvl]} ia pedir as contas em três meses na vaga de ${low(B.jt(d.name))}.`;
const TRI_DEMAIS_OK = (K, lvl, d) => `O RH${K.de()} estranhou alguém com ${NIVEL[lvl]} concorrendo à vaga de ${low(B.jt(d.name))}, mas deixou passar.`;
const DIN = [
  { t: () => 'montar a torre mais alta possível com espaguete cru, fita crepe e um marshmallow, em 15 minutos.', d: 'da torre de espaguete' },
  { t: () => 'imaginar que o grupo naufragou numa ilha deserta e escolher, sem brigar, cinco itens de uma lista de quinze para salvar.', d: 'da ilha deserta' },
  { t: () => 'vender juntos, para o recrutador, uma caneta que não escreve.', d: 'da caneta que não escreve' },
  { t: () => 'criar o plano de lançamento de um guarda-chuva de chocolate.', d: 'do guarda-chuva de chocolate' },
  { t: () => 'construir, com jornal e fita adesiva, uma ponte que aguente o peso de um grampeador.', d: 'da ponte de jornal' },
  { t: () => `organizar a festa de fim de ano da empresa com um orçamento de ${R$(P(50))}.`, d: 'da festa de fim de ano' }
];
const ABORD = [
  { t: 'Assumir a liderança', p: () => (B.trait('carismatico') ? 0.75 : B.trait('timido') ? 0.3 : 0.5), bom: 0.1, ruim: -0.06,
    ok: sc => `Na dinâmica ${sc.d}, você assumiu a liderança com voz firme e um plano em três etapas. O recrutador escreveu "liderança" e sublinhou duas vezes.`,
    no: sc => `Na dinâmica ${sc.d}, você tentou liderar, mas outros três candidatos tiveram a mesma ideia. Virou reunião de condomínio.` },
  { t: 'Ouvir todo mundo e propor um meio-termo', p: () => 0.6 + (B.trait('bondoso') ? 0.15 : 0) + (B.trait('carismatico') ? 0.05 : 0), bom: 0.07, ruim: 0,
    ok: sc => `Na dinâmica ${sc.d}, você ouviu todo mundo e costurou um acordo. A recrutadora escreveu "agrega" ao lado do seu nome.`,
    no: sc => `Na dinâmica ${sc.d}, você propôs um meio-termo tão equilibrado que ninguém percebeu que você tinha falado.` },
  { t: 'Ficar na sua e caprichar na parte prática', p: () => 0.55 + (B.trait('esforcado') || B.trait('genio') ? 0.15 : 0), bom: 0.05, ruim: -0.03,
    ok: sc => `Na dinâmica ${sc.d}, você falou pouco e resolveu muito. O recrutador gostou de ver alguém trabalhando enquanto os outros discursavam.`,
    no: sc => `Na dinâmica ${sc.d}, você ficou tão na sua que a recrutadora te chamou de "${B.g('candidato', 'candidata')} número 7". O seu número era 4.` },
  { t: 'Fazer uma piada para quebrar o gelo', p: () => (B.trait('carismatico') || B.trait('malandro') ? 0.65 : 0.4) - (B.trait('timido') ? 0.15 : 0), bom: 0.09, ruim: -0.08,
    ok: sc => `Na dinâmica ${sc.d}, a sua piada quebrou o gelo e o grupo rendeu o dobro. A recrutadora riu de verdade, sem olhar o relógio.`,
    no: sc => `Na dinâmica ${sc.d}, a sua piada caiu num silêncio tão grande que deu para ouvir o ar-condicionado.` }
];
const LIGA = [
  K => `No fim, o pessoal${K.de()} disse a frase mais famosa do RH: "a gente te liga". Agora é esperar.`,
  K => `"Obrigado, a gente dá um retorno até sexta", disse a recrutadora${K.de()}. Não disse de qual ano.`,
  K => `O gestor${K.de()} gostou, mas "precisa alinhar com a diretoria". Você saiu com um aperto de mão e o celular no volume máximo.`
];
const REPROV = [
  K => `${K.O()} agradeceu a sua participação e informou, por e-mail automático, que você "não seguiu para a próxima etapa". Era a última etapa.`,
  K => `Você chegou à entrevista final${K.de()} e perdeu a vaga para alguém com "mais fit cultural". Ninguém na sala soube explicar o que é isso.`,
  K => `A vaga${K.de()} ficou com ${B.pick(['o sobrinho do dono', 'a sobrinha da gerente', 'um candidato interno'])}. Você ganhou uma caneta do processo seletivo.`,
  K => `Reprovad${o()}. O retorno${K.de()} veio por escrito: "perfil interessante". Interessante mesmo é ninguém saber o que isso quer dizer.`
];
const CRAQUE = ['Pelo menos você está ficando craque em entrevista.', 'Cada "não" deixa o próximo processo um pouco mais fácil. É o que dizem.', 'O seu currículo já tem mais versões do que novela tem capítulo.'];

const A0 = C.apply;
const processo = async (G, d) => {
  const e = EP(G), r = d.req || {}, co = coFor(G, d, true), K = nomeador(co), lines = [];
  const lvl = (G.edu && G.edu.level) || 0, acima = Math.max(0, lvl - (r.edu || 0));
  const x = experiencia(G, d), ind = indicador(G);
  const crise = G.flags.w_crise === G.year, boom = G.flags.w_boom === G.year, ficha = (G.record || []).length > 0;
  // 1) triagem de currículo (indicação e persistência passam direto)
  if (ind) lines.push(B.freshPick('ep_ind', IND)(ind, K));
  else if (e.nf >= 2) lines.push(B.freshPick('ep_persist', PERSIST)(K));
  else {
    const pt = 0.88 + Math.min(0.06, acima * 0.03) + Math.min(0.06, x.n * 0.02) - (ficha ? 0.25 : 0) - (crise ? 0.08 : 0) - (acima >= 3 ? 0.15 : 0);
    if (!B.chance(B.clamp(pt, 0.5, 0.97))) {
      e.nf++;
      const t = ficha && B.chance(0.6) ? TRI_FICHA(K) : acima >= 3 && B.chance(0.6) ? TRI_DEMAIS(K, lvl, d) : B.freshPick('ep_tri_no', TRI_NO)(K);
      return { t, icon: '📄', c: 'bad', keep: true };
    }
    if (acima >= 3) lines.push(TRI_DEMAIS_OK(K, lvl, d));
    else if (B.chance(0.5)) lines.push(B.freshPick('ep_tri_ok', TRI_OK)(K));
  }
  // 2) dinâmica de grupo, às vezes
  let dq = 0;
  if (B.chance(['Escritório', 'Comércio', 'Finanças', 'Tecnologia', 'Comunicação'].includes(d.cat) ? 0.4 : 0.25)) {
    const sc = B.freshPick('ep_din', DIN);
    const i = await UI().modal({ icon: '🧩', title: 'Dinâmica de grupo', text: `Próxima etapa ${deCo(co)}: dinâmica de grupo. Oito candidatos, uma sala sem janela e uma tarefa: vocês precisam ${sc.t()}`, choices: ABORD.map((a, k) => ({ t: a.t, cls: k === 0 ? 'primary' : '' })) });
    const a = ABORD[i] || ABORD[0], ok = B.chance(B.clamp(a.p(), 0.1, 0.9));
    dq = ok ? a.bom : a.ruim;
    lines.push(ok ? a.ok(sc) : a.no(sc));
  }
  // 3) entrevista: o minijogo de sempre
  const iv = await B.mini.interview(d);
  // 4) chance final: a mesma base do career.js + indicação, experiência, estudo, dinâmica e persistência
  let p = 0.42 + iv * 0.09 + (G.me.int - (r.int || 0)) / 250 + (G.me.look - 50) / 400 + (r.look ? (G.me.look - r.look) / 150 : 0);
  if (B.trait('carismatico')) p += 0.08;
  if (B.trait('timido')) p -= 0.05;
  if (crise) p -= 0.15;
  if (boom) p += 0.1;
  if (ficha) p -= 0.15;
  if (d.skill) p += B.skill(d.skill) / 300;
  if (G.fame > 50) p += 0.1;
  p += (ind ? 0.12 : 0) + Math.min(0.09, x.n * 0.03) + (x.area ? 0.04 : 0) + (x.est ? 0.04 : 0) + Math.min(0.06, acima * 0.03) + dq + Math.min(0.15, e.nf * 0.05);
  const ok = B.chance(B.clamp(p, 0.05, 0.95));
  // 5) resposta na hora ou "a gente te liga" (sai no diário do ano que vem)
  if (B.chance(0.2) && e.pend.length < 3) {
    e.pend.push({ id: d.id, ok: ok ? 1 : 0, y: G.year, co });
    lines.push(B.freshPick('ep_liga', LIGA)(K));
    return { t: lines.join(' '), icon: '📱', keep: true };
  }
  if (!ok) {
    e.nf++;
    lines.push(B.freshPick('ep_reprov', REPROV)(K) + (e.nf >= 2 ? ' ' + B.pick(CRAQUE) : ''));
    return { t: lines.join(' '), icon: '📭', c: 'bad', keep: true };
  }
  // 6) aprovad@: em tecnologia e escritório, às vezes dá para escolher entre carteira assinada e PJ
  let pj = false;
  if (G.country === 'BR' && PJ_CATS.has(d.cat) && (r.edu || 0) >= 3 && B.chance(0.5)) {
    const base = Math.round(B.price(d.ladder[C.hireLvl(G, d)][1]));
    const i = await UI().modal({ icon: '📑', title: 'Proposta de contratação', text: `Você passou! ${OCo(co)} aceita te contratar de dois jeitos. Com carteira assinada: ${R$(base)} por ano, com FGTS, férias e 13º. Como PJ: ${R$(Math.round(base * (1 + PJ_EXTRA)))} por ano na nota fiscal, sem FGTS, sem férias remuneradas e sem 13º.`, choices: [{ t: 'Carteira assinada (CLT)', cls: 'primary' }, { t: 'PJ: quero o dinheiro agora' }] });
    pj = i === 1;
  }
  NEXT = { pj, co, K, note: true };
  let res;
  try { res = C.hire(d, ''); } finally { NEXT = null; }
  return Object.assign({}, res, { t: lines.concat(res && res.t ? [res.t] : []).join(' ') });
};
C.apply = async function (d) {
  if (!usaProcesso(d)) return A0.apply(this, arguments);
  const G = B.G;
  // as mesmas portas do career.js
  if (G.prison) return { t: 'Difícil fazer entrevista de dentro da cadeia.', icon: '⛓️' };
  if (B.away && B.away()) return { t: 'Entrevista de emprego por rádio interplanetário? Fica para a volta de Marte.', icon: '🚀' };
  if (G.royal && B.sys.royal && B.sys.royal.active && B.sys.royal.active(G)) return { t: 'O protocolo real não permite bater ponto. Um dia de trabalho comum viraria escândalo nos tabloides (e o mordomo pediria demissão).', icon: '👑' };
  const why = C.check(d);
  if (why.length) return { t: 'Você não preenche os requisitos: ' + why.join(', ') + '.', icon: '🚫', c: 'bad' };
  if (G.job && G.job.id === d.id) return { t: 'Você já trabalha aqui!', icon: '🙃' };
  const fullJ = B.sys.special && B.sys.special.agendaFull ? B.sys.special.agendaFull(G, 'job') : null;
  if (fullJ) return { t: fullJ, icon: '🗓️' };
  if (EP(G).pend.some(x => x.id === d.id)) return { t: 'Você ainda está esperando a resposta dessa vaga. O RH "vai ligar".', icon: '📱' };
  if (!B.limit('apply_' + d.id, 1)) return { t: 'Você já se candidatou a essa vaga este ano. Aguarde.', icon: '⏳' };
  return processo(G, d);
};
// tela da vaga: o botão avisa que tem processo seletivo
if (typeof C.viewJob === 'function') {
  const vj0 = C.viewJob;
  C.viewJob = function (d) {
    const v = vj0.apply(this, arguments);
    try {
      if (v && Array.isArray(v.items) && usaProcesso(d)) {
        const it = v.items.find(x => x && x.fn && x.t === 'Candidatar-se');
        const G = B.G;
        if (it) it.s = G && G.ep && G.ep.pend.some(x => x.id === d.id) ? 'Aguardando a ligação do RH' : 'Processo seletivo: currículo, às vezes dinâmica de grupo, e entrevista';
      }
    } catch (er) { console.error('ep viewJob', er); }
    return v;
  };
}

// ======================================================================
// FÉRIAS (carteira assinada e PJ no Brasil; o resto segue o "Tirar férias" de sempre)
// ======================================================================
const FER_VIAJA = [
  'Férias na praia: trinta dias de sol, picolé de fruta e uma areia que vai aparecer na sua mochila até o Natal.',
  'Você subiu a serra nas férias: fondue, lareira e um frio que você jurou que não ia sentir.',
  'Férias numa cidade histórica: ladeira de pedra, igreja barroca e uma panturrilha que nunca mais foi a mesma.',
  'Você passou as férias no interior, na casa de parentes: rede na varanda, café passado no coador e um galo que cantava às quatro da manhã.',
  'Férias no litoral: você leu meio livro na areia, perdeu um chinelo no mar e jurou que no ano que vem fica o mês inteiro.',
  'Você foi para um hotel-fazenda nas férias: andou a cavalo, tirou leite de vaca e voltou para casa com saudade do galinheiro.'
];
const FER_CASA = [
  'Férias em casa: você dormiu sem despertador, arrumou metade do armário e maratonou três temporadas de uma série.',
  'Trinta dias de férias em casa. Na primeira semana, descanso; na segunda, faxina; na terceira, saudade do trabalho; na quarta, passou.',
  'Nas férias, você descobriu que a padaria do bairro tem pão saindo às dez da manhã, um horário que você nunca tinha visto.',
  'Você passou as férias em casa consertando tudo o que estava quebrado desde o ano passado. Sobrou um parafuso, e ninguém sabe de onde ele veio.',
  'Férias sem viagem, mas com almoço demorado, cochilo depois do almoço e café da tarde. Um luxo que não cabe na rotina.',
  () => `Você aproveitou as férias para ir ao médico, ao dentista, ao cartório e ao banco. Voltou ao trabalho mais organizad${o()} e mais cansad${o()}.`
];
const FER_VENDE = [
  v => `Você vendeu 10 dias das férias: descansou 20 e voltou com ${R$(v)} a mais. O corpo reclamou; o extrato, não.`,
  v => `Abono de férias: 10 dias trocados por ${R$(v)}. Você descansou 20 e passou os outros 10 explicando para a família por que estava no computador.`,
  v => `Você trocou 10 dias de férias por ${R$(v)}. O RH chamou de "abono pecuniário"; a sua coluna chamou de outra coisa.`
];
const FER_PJ = [
  'Você tirou 15 dias por conta própria. Descansou, mas fez a conta do faturamento perdido todo santo dia.',
  'Férias de PJ: sem nota fiscal, sem chefe e sem culpa. Quer dizer, com um pouquinho de culpa.',
  'Você desligou o notebook por 15 dias. O cliente ligou no segundo.',
  'Quinze dias de folga como PJ: deu para descansar, mas a cada pôr do sol você fazia a conta de quanto deixou de faturar.'
];
const FER_AUT = [
  'Você deu uma pausa nos bicos por uns dias. Descansou, mas o celular de trabalho ficou ligado, só por garantia.',
  'Folga por conta própria: ninguém pra pedir licença e ninguém pra pagar os dias parados. Mesmo assim, valeu o descanso.',
  'Você pendurou a plaquinha de "volto já" e sumiu por uma semana. Na volta, os clientes fiéis ainda estavam lá.',
  'Uma semana sem trabalho, sem cliente e sem pressa. No terceiro dia, você já estava fazendo conta do que deixou de ganhar.'
];
const v0 = C.vacation;
C.vacation = async function () {
  const G = B.G, c = curOf(G);
  if (G.job && (G.job.custom || AUTONOMO.has(G.job.id) || (c ? c.reg === 'aut' : regOf(G, defOf(G)) === 'aut'))) {
    if (!B.limit('vacation', 1)) return { t: 'Você já tirou uns dias de folga este ano.', icon: '📅' };
    B.stat('hap', B.rand(4, 8)); B.stat('hea', B.rand(1, 3));
    return { t: B.freshPick('ep_fer_aut', FER_AUT), icon: '🏝️', c: 'good' };
  }
  if (!c || !['clt', 'apr', 'pj'].includes(c.reg) || G.country !== 'BR') return v0.apply(this, arguments);
  if (B.used('vacation')) return { t: 'Você já tirou férias este ano.', icon: '📅' };
  const sal = C.salary(G), j = G.job;
  if (c.reg === 'pj') {
    const custo = Math.round(sal / 24);
    if (!await UI().confirm('Férias de PJ', `Como PJ, férias não são pagas: 15 dias sem emitir nota fiscal custam ${R$(custo)} no faturamento do ano.`, 'Tirar 15 dias', 'Deixar pra depois', '🏝️')) return null;
    B.limit('vacation', 1); c.fy = G.year;
    B.stat('hap', B.rand(5, 9)); B.stat('hea', B.rand(1, 3));
    return { t: B.freshPick('ep_fer_pj', FER_PJ), icon: '🏝️', c: 'good' };
  }
  if (G.year - c.y0 < 1) return { t: 'Você ainda está no período aquisitivo: as férias só vêm depois de 12 meses de casa. Por enquanto, o jeito é emendar o feriado.', icon: '📅' };
  if (c.reg === 'apr') {
    B.limit('vacation', 1); c.fy = G.year;
    B.stat('hap', B.rand(5, 9)); B.stat('hea', B.rand(1, 3));
    return { t: 'As férias de aprendiz caíram junto com as da escola: um mês inteiro para colocar o sono em dia.', icon: '🏝️', c: 'good' };
  }
  const custo = P(B.rand(15, 35) * 100), vende = Math.round(sal * 10 / 365 * 4 / 3);
  const i = await UI().modal({ icon: '🏝️', title: 'Férias de 30 dias', text: 'O RH aprovou as suas férias. Como vai ser?', choices: [{ t: `Viajar (${R$(custo)})`, cls: 'primary' }, { t: 'Ficar em casa, sem despertador' }, { t: `Vender 10 dias (+${R$(vende)})` }, { t: 'Deixar pra depois' }] });
  if (i !== 0 && i !== 1 && i !== 2) return null;
  B.limit('vacation', 1); c.fy = G.year;
  if (i === 2) {
    B.money(vende); ST.abono += real(G, vende); B.stat('hap', B.rand(1, 3)); if (j) j.perf = B.clamp(j.perf + 1);
    return { t: B.freshPick('ep_fer_vende', FER_VENDE)(vende), icon: '💸', c: 'good' };
  }
  if (i === 0 && B.pay(custo)) {
    B.stat('hap', B.rand(8, 13)); B.stat('hea', B.rand(2, 4)); if (j) j.perf = B.clamp(j.perf - B.rand(0, 3));
    return { t: B.freshPick('ep_fer_viaja', FER_VIAJA), icon: '🧳', c: 'good' };
  }
  B.stat('hap', B.rand(5, 9)); B.stat('hea', B.rand(2, 4)); if (j) j.perf = B.clamp(j.perf - B.rand(0, 2));
  return { t: (i === 0 ? 'Sem dinheiro para a viagem, as férias foram em casa mesmo. ' : '') + txt(B.freshPick('ep_fer_casa', FER_CASA)), icon: '🛋️', c: 'good' };
};

// ======================================================================
// CICLO DO ANO
// ======================================================================
// 39: antes de o career.js pagar o salário — confere saídas por fora, registra empregos sem ficha e deposita o FGTS do ano
B.on('year', G => {
  if (!G || G.dead || !G.me) return;
  const e = EP(G);
  settle(G, G.year - 1);
  if (G.job && G.job.epS == null) initCur(G, { ini: true, est: (G.job.yrs || 0) > 0 });
  else if (G.job && !curOf(G)) initCur(G, { ini: true });
  e.fsnap = G.flags.fired || 0;
  e.pre = null;
  const c = curOf(G), j = G.job;
  if (!c || G.prison) return;
  touch(G, c);
  // mudou de país com o emprego: a carteira assinada fica para trás
  if ((clt(c) || c.reg === 'pj') && G.country !== 'BR') c.reg = 'fora';
  const d = defOf(G);
  if (!d && !j.custom) return;
  if (d && d.req && d.req.maxAge && G.me.age > d.req.maxAge) return;
  const sal = C.salary(G);
  e.pre = { s: c.s, reg: c.reg, sal, fy: c.fy };
  // o depósito sai do pacote anual (que já inclui o FGTS) e fica guardado na conta vinculada
  if (clt(c) && sal > 0 && G.country === 'BR') {
    const dep = Math.round(sal * (c.reg === 'apr' ? FG_APR : FG_RATE));
    B.money(-dep);
    const r = dep / (G.cpi || 1); e.fg += r; c.fj = (c.fj || 0) + r; e.lastClt = G.year; ST.dep += r;
  }
}, 39);

const EFET = [
  () => `Fim dos 90 dias de experiência: você foi efetivad${o()}. Agora tem crachá definitivo e o direito de reclamar do café.`,
  c => `O RH ${deCo(c.co)} mandou o e-mail mais bonito do ano: "parabéns, você foi efetivad${o()}". O print foi direto para o grupo da família.`,
  () => 'Passou na experiência! O crachá provisório, com aquela foto de olho fechado, finalmente foi trocado. A foto nova também está de olho fechado.',
  () => { const b = chefe(); return `Efetivad${o()}! ${B.cap(oChefe(b))} assinou a avaliação dos 90 dias sem ler, que é o melhor tipo de avaliação.`; },
  c => `Passaram os 90 dias, e você foi efetivad${o()}. A sua caneca já pode morar na copa ${deCo(c.co)}.`,
  () => `Você foi efetivad${o()}! No mesmo dia descobriram que a sua cadeira era emprestada de outro setor.`,
  () => `Efetivad${o()} depois dos 90 dias de experiência. Você relaxou, e às três da tarde já tinha uma planilha nova no seu nome.`,
  () => `Você foi efetivad${o()}. Contaram a notícia no corredor, entre uma reunião e outra, e você comemorou no elevador, em silêncio.`
];
// quem não trabalha em mesa
const EFET_OP = [
  () => `Acabaram os 90 dias de experiência e ninguém te mandou embora. Você perguntou se era isso mesmo. Era.`,
  () => `Efetivad${o()}! O uniforme emprestado foi trocado por um do seu tamanho, ou quase.`,
  () => `Passou a experiência. Avisaram na hora do almoço, com a boca cheia, e você quase não entendeu.`,
  () => `Você foi efetivad${o()}. O armário que era “de quem chegar” agora tem o seu nome, com fita adesiva.`
];
const NAO_EFET = [
  c => `Fim do período de experiência: ${oCo(c.co)} decidiu não te efetivar. "Não é você, é o momento da empresa." O momento da empresa estava ótimo.`,
  () => { const b = chefe(); return `Na avaliação dos 90 dias, ${oChefe(b)} disse que você "não teve o fit esperado". Você saiu com três meses de carteira assinada e uma caneca da firma.`; },
  c => `Não foi efetivad${o()}: a experiência acabou antes de você decorar o nome de todo mundo ${emCo(c.co)}.`
];
const SEGURO = [
  (n, v) => `O seguro-desemprego pagou ${n} parcelas de ${R$(v)}. Não é salário, mas segurou o arroz com feijão.`,
  (n, v) => `Depois de duas idas à agência e uma senha que não funcionava, saíram ${n} parcelas do seguro-desemprego, de ${R$(v)} cada.`,
  (n, v) => `${n} parcelas de ${R$(v)} do seguro-desemprego caíram ao longo do ano. Você aprendeu a fazer um real render por quatro.`
];
const NAO_LIGOU = [
  co => `Chegou o e-mail ${deCo(co)}: "Agradecemos o interesse, mas seguimos com outro perfil." O seu currículo ficou guardado no "banco de talentos", que ninguém nunca abriu.`,
  co => `${OCo(co)} nunca ligou. Você ainda olha o celular de vez em quando, por via das dúvidas.`,
  co => `A resposta ${deCo(co)} finalmente chegou: "vaga congelada". Congelada junto com a sua esperança.`,
  co => `${OCo(co)} mandou uma pesquisa de satisfação sobre o processo seletivo. Sobre a vaga, nem uma palavra.`
];
const HOW_LIGOU = ['depois de semanas esperando a ligação do RH', 'quando você já tinha desistido de esperar a ligação', 'numa ligação de número desconhecido que, pela primeira vez, não era golpe'];
const FICA = [
  co => `Você agradeceu e ficou onde estava. ${OCo(co)} respondeu com um "que pena, fica para a próxima" e um emoji de joinha.`,
  co => `Você recusou a vaga ${deCo(co)} com toda a educação. Pela primeira vez na vida, foi você quem disse "a gente te liga".`
];
const MUDA = {
  'pres>hib': [c => `Nova regra ${deCo(c.co)}: trabalho híbrido, três dias no escritório e dois em casa. A sua planta de mesa agora passa dois dias da semana sozinha.`, c => `${OCo(c.co)} adotou o modelo híbrido. Você agora tem duas rotinas, e nenhuma delas inclui dormir mais.`],
  'pres>ho': [c => `${OCo(c.co)} liberou home office total. O seu trajeto até o trabalho agora tem sete passos, contando o do banheiro.`],
  'hib>pres': [c => `A diretoria ${deCo(c.co)} voltou de um congresso e decretou trabalho presencial cinco dias por semana. O trânsito comemorou a sua volta.`, c => `Fim do híbrido: ${oCo(c.co)} alugou um andar novo e quer ver gente nele.`],
  'hib>ho': [c => `${OCo(c.co)} devolveu metade do prédio e mandou todo mundo trabalhar de casa. Você ganhou tempo e perdeu o cafezinho com os colegas.`],
  'ho>hib': [c => `Acabou o home office total ${emCo(c.co)}: agora são dois dias no escritório "para fortalecer a cultura". A cultura, ao que parece, é o café ruim.`],
  'ho>pres': [c => `${OCo(c.co)} decretou a volta ao escritório. A sua calça social, esquecida no armário, não fechou de primeira.`]
};
const MUDA_HAP = { 'pres>hib': 3, 'pres>ho': 4, 'hib>pres': -4, 'hib>ho': 2, 'ho>hib': -2, 'ho>pres': -5 };
const DIR_13 = [
  'O 13º caiu e foi direto para o boleto. Ficou só o cheirinho.',
  'A primeira parcela do 13º pagou o cartão; a segunda sumiu entre o panetone e o amigo secreto.',
  'O 13º chegou em dezembro já com destino certo: as contas de janeiro, que nem tinham chegado ainda.',
  () => `Você recebeu o 13º e, por cinco minutos, se sentiu ${B.g('rico', 'rica')}. Depois abriu o aplicativo do banco.`
];
const DIR_FER = [
  'O RH avisou que as suas férias iam vencer e te mandou para casa por 30 dias. Você passou a primeira semana acordando às 6h por puro hábito.',
  'Férias de 30 dias: dez para descansar, dez para arrumar a casa e dez para pensar no trabalho sem querer.',
  'Você tirou as férias vencidas. O terço de férias já vinha contado no salário, mas o descanso veio inteirinho.',
  'Trinta dias de férias em casa: você descobriu que o vizinho toca trompete às três da tarde e que a sua janela pega sol de manhã.',
  'Você saiu de férias e deixou uma mensagem automática no e-mail. Ficou tão boa que ninguém reparou quando você voltou.',
  'Nas férias, você arrumou uma gaveta. A gaveta levou nove dias. As outras seguem no aguardo.'
];
const DIR_FG = [
  v => `Chegou o extrato do FGTS: ${R$(v)} guardados. Rendeu menos que a poupança, mas rendeu.`,
  v => `Você conferiu o FGTS no aplicativo: ${R$(v)}. É o único dinheiro que você não consegue gastar.`,
  v => `Entre a senha, a contrassenha e a foto do rosto, você levou quarenta minutos para ver o saldo do FGTS: ${R$(v)}. Continua lá, do outro lado do vidro.`,
  v => `Alguém no almoço perguntou quanto cada um tinha de FGTS. Você tinha ${R$(v)}. Ninguém disse mais nada até a sobremesa.`
];
const DIR_PJ = [
  'Mês de emitir nota fiscal: você descobriu que o contador cobra mais do que o seu cafezinho do ano inteiro.',
  () => `Como PJ, você virou uma empresa de uma pessoa só: é ${B.g('dono', 'dona')}, ${B.g('funcionário', 'funcionária')} e ${B.g('estagiário', 'estagiária')} ao mesmo tempo.`,
  'Dezembro chegou e, para quem é PJ, o 13º é só um número entre o 12 e o 14.'
];
const txt = x => (typeof x === 'function' ? x() : x);

// respostas do "a gente te liga" do ano passado
const resolvePend = G => {
  const e = EP(G);
  const due = e.pend.filter(x => x.y < G.year); if (!due.length) return;
  e.pend = e.pend.filter(x => x.y >= G.year);
  due.sort((a, b) => b.ok - a.ok);
  let feito = false;
  for (const x of due) {
    const d = B.jobDef(x.id); if (!d) continue;
    if (!x.ok) { B.log(B.freshPick('ep_nao_ligou', NAO_LIGOU)(x.co), 'bad'); continue; }
    if (G.job && G.job.id === x.id) continue;
    const royal = G.royal && B.sys.royal && B.sys.royal.active && B.sys.royal.active(G);
    const agenda = !G.job && B.sys.special && B.sys.special.agendaFull ? B.sys.special.agendaFull(G, 'job') : null;
    if (feito || G.prison || B.away() || royal || agenda || C.check(d).length) { B.log(`${OCo(x.co)} ligou com a aprovação, mas a vida já tinha mudado de rumo, e a vaga ficou para outra pessoa.`, ''); continue; }
    if (!G.job || C.isPartTime()) {
      NEXT = { co: x.co, note: true };
      let r; try { r = C.hire(d, B.freshPick('ep_how', HOW_LIGOU)); } finally { NEXT = null; }
      feito = true;
      if (r && r.t) B.log(r.t, 'good big');
      continue;
    }
    // já tem emprego: se a vaga paga mais, oferta em popup (raro); se paga menos, recusa no diário
    const lv = C.hireLvl(G, d), cargo = low(B.jt(d.ladder[lv][0])), salN = Math.round(B.price(d.ladder[lv][1])), sal = R$(salN);
    if (salN <= C.salary(G)) { B.log(`${OCo(x.co)} ligou: você tinha passado no processo seletivo! Como a troca não compensava, você agradeceu e recusou com toda a educação.`, ''); continue; }
    if (B.softPop({ icon: '📱', title: `${OCo(x.co)} ligou`,
      text: `Chegou a resposta do processo seletivo${x.n ? '' : ' do ano passado'}: você passou para a vaga de ${cargo}, com salário de ${sal} por ano. Só que agora você já trabalha como ${low(B.jobTitle())}.`,
      choices: [
        { t: 'Aceitar a vaga nova', fx: () => { const G2 = B.G; if (!G2 || G2.prison || C.check(d).length || (G2.job && G2.job.id === d.id)) return 'Quando você ligou de volta, a vaga já tinha sido preenchida.'; NEXT = { co: x.co, note: true }; let r; try { r = C.hire(d, 'depois da ligação do RH'); } finally { NEXT = null; } return { t: r.t, c: 'good' }; } },
        { t: 'Ficar onde está', fx: () => B.freshPick('ep_fica', FICA)(x.co) }
      ] })) { feito = true; continue; }
    // ano cheio de popups: o RH liga de novo no ano que vem (uma vez só)
    if (!x.n) { e.pend.push(Object.assign({}, x, { y: G.year, n: 1 })); continue; }
    B.log(`${OCo(x.co)} ligou de novo, mas você já estava empregad${o()} e deixou a vaga passar.`, '');
  }
};

// 41: depois do salário, da promoção e da demissão do career.js
B.on('year', G => {
  if (!G || G.dead || !G.me) return;
  const e = EP(G), pre = e.pre; e.pre = null;
  // 1) saiu no ciclo da carreira: demissão por desempenho ou crise (sem justa causa), fim de contrato
  if (e.cur && !curOf(G)) {
    const fired = (G.flags.fired || 0) > (e.fsnap || 0);
    endJob(G, fired ? (e.cur.reg === 'pub' ? 'exon' : 'sj') : (G.flags.retired ? 'apos' : 'fim'));
  }
  // 2) PJ: o "a mais" da nota fiscal (menos os dias de férias sem nota)
  if (pre && pre.reg === 'pj' && (G.yr.salPaid || 0) > 0) {
    const v = Math.round(pre.sal * PJ_EXTRA - (pre.fy === G.year - 1 ? pre.sal / 24 : 0));
    if (v > 0) { B.earn(v); ST.pj += real(G, v); }
  }
  let c = curOf(G), falou = false;
  if (c) touch(G, c);
  // 3) período de experiência: a efetivação sai no primeiro fim de ano
  if (c && c.exp && G.year > c.y0) {
    c.exp = 0;
    if (c.reg === 'clt' && G.job.perf < 40 && B.chance(0.5)) {
      const t = B.freshPick('ep_nao_efet', NAO_EFET)(c), f = endJob(G, 'exp', { quiet: true });
      B.stat('hap', -8);
      B.log(t + (f ? ' ' + f : ''), 'bad');
      const pc = CTX; CTX = 'exp';
      try { C.quit(true); } finally { CTX = pc; }
      c = null;
    } else if (c.reg === 'clt' && B.chance(0.5)) { const mesa = B.officeJob(); B.log((mesa ? B.freshPick('ep_efet', EFET) : B.freshPick('ep_efeto', EFET.filter(f => !/planilha|O RH|reunião|sua cadeira/.test(String(f))).concat(EFET_OP)))(c), 'good'); falou = true; }
  }
  // 4) respostas do "a gente te liga" (antes do seguro: quem é chamad@ no começo do ano não chega a receber parcelas)
  if (e.pend.length && !G.prison) resolvePend(G);
  // 5) seguro-desemprego: pago no ano seguinte, só para quem continua desempregad@
  if (e.sd && G.year > e.sd.y) {
    const sd = e.sd; e.sd = null;
    if (!G.job && !G.prison && G.country === 'BR' && !(G.flags && G.flags.retired)) {
      const v = P(sd.v); B.money(v * sd.n); ST.seguro += sd.v * sd.n;
      B.log((B.netWorth() > P(500000) ? SEGURO[1] : B.freshPick('ep_seguro', SEGURO))(sd.n, v), 'good');
    }
  }
  // 6) FGTS parado: aposentadoria ou três anos sem carteira assinada
  if (e.fg > 0.5 && !G.prison) {
    if (G.flags.retired) { const t = releaseAll(G, 'apos'); if (t) B.log(t, 'good'); }
    else if (!clt(c) && e.lastClt != null && G.year - e.lastClt >= 3) { const t = releaseAll(G, 'inat'); if (t) B.log(t, 'good'); }
  }
  c = curOf(G);
  if (!c || G.prison || G.me.age < 18) return;
  // 7) a firma muda de ideia sobre o home office (texto e felicidade, no máximo a cada 3 anos)
  const m = modNow(G, c);
  if (m && !c.exp && G.year - (c.mY || c.y0) >= 3 && B.chance(0.06)) {
    const r = Math.random(), nm = m === 'pres' ? (r < 0.65 ? 'hib' : 'ho') : m === 'hib' ? (r < 0.55 ? 'pres' : 'ho') : (r < 0.6 ? 'hib' : 'pres');
    const k = m + '>' + nm;
    setMod(G, c, nm); c.mY = G.year;
    B.stat('hap', MUDA_HAP[k] || 0);
    B.log(B.freshPick('ep_muda_' + k, MUDA[k])(c), MUDA_HAP[k] > 0 ? 'good' : '');
    return;
  }
  // 8) uma linha sobre os direitos, de vez em quando (13º, férias vencidas, extrato do FGTS; ou a vida de PJ)
  if (falou || (e.dY != null && G.year - e.dY < 2)) return;
  if (c.reg === 'clt' && G.year - c.y0 >= 1 && B.chance(0.3)) {
    const ops = ['13'];
    if (c.fy !== G.year - 1 && G.year - c.y0 >= 2) ops.push('fer', 'fer');
    if (fgNom(G) >= P(3000)) ops.push('fg');
    const k = B.pick(ops); e.dY = G.year;
    if (k === 'fer') { B.stat('hap', 2); papel('fer', B.freshPick('ep_dir_fer', DIR_FER), 'good'); }
    else if (k === 'fg') papel('fg', B.freshPick('ep_dir_fg', DIR_FG)(fgNom(G)), '');
    else papel('13', txt(B.freshPick('ep_dir_13', DIR_13)), '');
  } else if (c.reg === 'pj' && B.chance(0.15)) { e.dY = G.year; papel('pj', txt(B.freshPick('ep_dir_pj', DIR_PJ)), ''); }
}, 41);

// ======================================================================
// EVENTOS
// ======================================================================
const cltAdulto = G => { const c = curOf(G); return !!c && c.reg === 'clt' && G.me.age >= 18 && !G.prison && G.country === 'BR'; };

// a firma quer te passar para PJ (popup raro, uma vez na vida)
B.ev({ id: 'ep_pejota', min: 22, max: 60, p: 0.025,
  cond: G => { const c = curOf(G), d = defOf(G); return cltAdulto(G) && !!d && PJ_CATS.has(d.cat) && ((d.req && d.req.edu) || 0) >= 3 && G.year - c.y0 >= 2 && !c.exp; },
  setup: G => { const c = curOf(G); return c ? { co: c.co, sal: C.salary(G) } : null; },
  icon: '📑', title: 'A firma quer te "pejotizar"',
  text: (G, x) => `O RH ${deCo(x.co)} te chamou com um sorriso ensaiado: a firma quer te "transformar em parceir${o()}". Você sairia da carteira assinada e passaria a emitir nota fiscal como PJ, faturando ${R$(Math.round(x.sal * (1 + PJ_EXTRA)))} por ano em vez de ${R$(x.sal)}, mas sem FGTS, sem férias remuneradas e sem 13º.`,
  choices: [
    { t: 'Topar e abrir um CNPJ', fx: G => {
      const c = curOf(G); if (!c || c.reg !== 'clt') return 'A proposta saiu da mesa antes de você assinar. Coisas do RH.';
      const e = EP(G), fj = Math.min(c.fj || 0, e.fg), v = fgNom(G, fj * 0.8), m = fgNom(G, fj * 0.2);
      if (v >= 1) { e.fg = Math.max(0, e.fg - fj * 0.8); B.money(v + m); ST.saque += fj * 0.8; ST.multa += fj * 0.2; }
      c.fj = 0; c.reg = 'pj'; c.exp = 0; B.stat('hap', 2);
      return { t: `Você virou PJ: agora é uma empresa de uma pessoa só, com CNPJ, contador e guia de imposto.${v >= 1 ? ` No acordo para sair da carteira, você sacou 80% do FGTS deste emprego (${R$(v)}; os outros 20% continuam na conta) e recebeu da firma a multa de 20% (${R$(m)}).` : ''}`, c: 'good' };
    } },
    { t: 'Ficar na carteira assinada', fx: G => {
      if (B.chance(0.65)) return 'O RH disse "sem problemas" com cara de planilha. Você continua CLT, com FGTS e com a pulga atrás da orelha.';
      const b = chefe(); if (G.job) G.job.perf = B.clamp(G.job.perf - 3); if (b) B.bond(b, -3);
      return { t: `Você ficou na CLT, mas ${oChefe(b)} passou a te olhar como quem olha uma despesa.`, c: 'bad' };
    } },
    { t: 'Pedir um aumento em vez disso', sub: 'arriscado', fx: G => {
      const j = G.job; if (!j) return 'A conversa acabou antes de começar.';
      if (B.chance(0.3) && (j.raise || 0) < 0.45) { j.raise = (j.raise || 0) + 0.05; return { t: `O RH fez as contas e preferiu te dar 5% de aumento a perder ${B.g('um bom funcionário', 'uma boa funcionária')}. Você continua CLT e um pouco mais ${B.g('rico', 'rica')}.`, c: 'good' }; }
      j.perf = B.clamp(j.perf - 1);
      return { t: 'O RH disse que aumento "não está no escopo desta conversa". A conversa acabou ali.', c: 'bad' };
    } }
  ] });

// vale-refeição (diário)
const VALE = [
  'O vale-refeição caiu no dia 1 e acabou no dia 12. Do dia 13 em diante, foi marmita de arroz, ovo e fé.',
  'O cartão do vale-alimentação foi recusado no caixa do mercado. Era dia 25. Ele sabia.',
  'O restaurante do lado da firma aumentou o prato feito no mesmo dia em que o vale-refeição foi reajustado. Coincidência, dizem.',
  'A firma trocou o cartão do vale-refeição por um novo, aceito em três restaurantes da cidade. Os três fecham às duas da tarde.'
];
B.evCap(B.ev({ id: 'ep_vale', min: 18, max: 70, p: 0.04, once: false, cond: cltAdulto, icon: '🍽️',
  fx: () => B.freshPick('ep_vale', VALE) }), { cd: 6, max: 3 });

// banco de horas (diário, uma vez)
B.ev({ id: 'ep_banco_horas', min: 20, max: 65, p: 0.02, cond: G => cltAdulto(G) && G.year - curOf(G).y0 >= 2, icon: '⏱️',
  fx: () => 'O seu banco de horas chegou a 140 horas positivas. O RH explicou que banco de horas não rende juros e sugeriu que você "tire umas folguinhas" num dia sem trabalho. Esse dia ainda não chegou.' });

// carteira de trabalho digital (diário, uma vez)
B.ev({ id: 'ep_carteira_digital', min: 25, max: 70, p: 0.03, cond: G => cltAdulto(G) && EP(G).h.length >= 2, icon: '📲',
  fx: () => 'Você abriu a carteira de trabalho digital no celular e lá estavam todos os seus empregos, com data de entrada, de saída e salário. Foi como ler o próprio diário, só que com CNPJ.' });

// ======================================================================
// TELA "MEU EMPREGO"
// ======================================================================
const REG = {
  clt: { i: '📘', n: 'Carteira assinada (CLT)', s: 'FGTS, férias de 30 dias e 13º salário' },
  pj: { i: '🧾', n: 'PJ (nota fiscal)', s: 'Ganha mais na nota, sem FGTS, sem férias remuneradas e sem 13º' },
  apr: { i: '🎒', n: 'Jovem aprendiz', s: 'Carteira de aprendiz: FGTS de 2% e férias junto com as da escola' },
  est: { i: '🎓', n: 'Estágio', s: 'Bolsa e recesso de 30 dias; sem FGTS e sem 13º' },
  aut: { i: '🧰', n: 'Por conta própria', s: 'Sem carteira assinada: sem FGTS e sem férias pagas' },
  pub: { i: '🏛️', n: 'Servidor público', s: 'Estabilidade e férias; sem FGTS (e nenhuma crise te demite)' },
  pt: { i: '⏰', n: 'Meio período', s: 'Emprego de estudante: o importante é não atrapalhar os estudos' },
  fora: { i: '🌍', n: 'Contrato local', s: 'As leis trabalhistas daqui são outras: nada de FGTS' }
};
const REG_CURTO = { clt: 'CLT', pj: 'PJ', apr: 'Aprendiz', est: 'Estágio', aut: 'Por conta própria', pub: 'Servidor', pt: 'Meio período', fora: 'Contrato local' };
const MOD = { pres: { i: '🏢', n: 'Presencial', s: 'Crachá, catraca e café de garrafa térmica' }, hib: { i: '🔀', n: 'Híbrido', s: 'Uns dias no escritório, outros em casa' }, ho: { i: '🏠', n: 'Home office', s: 'Você e o seu sofá agora são colegas de trabalho' } };
const casaFin = G => (G.country === 'BR' && G.home ? (G.assets || []).find(a => a.uid === G.home && a.kind === 'casa' && a.loan > 0) || null : null);
// abate o saldo devedor pelo valor presente (mesma conta do assets.js: parcela anual igual, menos anos)
const amortiza = (h, v, pv) => {
  if (v >= pv - 1) { h.loan = 0; return; }
  if (h.yearly > 0) { const q = 1 - (pv - v) * 0.105 / h.yearly; if (q > 0 && q < 1) { h.loan = Math.max(1, Math.round(h.yearly * (-Math.log(q) / Math.log(1.105)))); return; } }
  h.loan = Math.max(0, Math.round(h.loan - v));
};
const usarFgtsCasa = () => {
  const G = B.G, e = EP(G), h = casaFin(G);
  if (!h) return { t: 'Não há financiamento da casa própria para abater.', icon: '🏠' };
  if (e.fcY != null && G.year - e.fcY < 2) return { t: 'O FGTS só pode ser usado no financiamento a cada dois anos.', icon: '⏳' };
  const A = B.sys.assets, pv = A && A.payoff ? A.payoff(h) : h.loan, v = Math.min(fgNom(G), pv);
  if (v < P(500)) return { t: 'O saldo do FGTS é pequeno demais para fazer diferença no financiamento.', icon: '🏦' };
  amortiza(h, v, pv);
  e.fg = Math.max(0, e.fg - v / (G.cpi || 1)); if (e.cur) e.cur.fj = Math.min(e.cur.fj || 0, e.fg); e.fcY = G.year; ST.casa += real(G, v);
  if (!(h.loan > 0)) { B.memory('Quitou a casa própria', '🔑'); return { t: `Com ${R$(v)} do FGTS, você quitou o financiamento de ${h.name}. A casa agora é toda sua!`, icon: '🔑', c: 'good big', confetti: true }; }
  return { t: `Você usou ${R$(v)} do FGTS para abater o financiamento de ${h.name}. O saldo devedor caiu para ${R$(A && A.payoff ? A.payoff(h) : h.loan)}: a parcela anual continua a mesma, só que por menos anos.`, icon: '🏠', c: 'good' };
};
// a papelada do ano vira no máximo uma linha (js/sys/firma.js decide); sem o pacote, cada papel sai sozinho
const papel = (k, t, c) => (B.sys.firma ? B.sys.firma.papel(k, t, c) : B.log(t, c));
const tpRow = G => {
  try {
    const def = (B.MENU.career || []).find(x => x.id === 'tp_firma'); if (!def) return null;
    if (def.cond && !def.cond(G)) return null;
    return [].concat(def.item(G) || []).filter(x => x && !x.h && x.t)[0] || null;
  } catch (er) { return null; }
};
const viewMeu = () => {
  const G = B.G, e = EP(G), c = curOf(G), j = G.job, d = defOf(G), items = [];
  if (j && c) {
    const R = REG[c.reg] || REG.clt, yrs = G.year - c.y0, sal = C.salary(G), fat = Math.round(sal * (1 + PJ_EXTRA));
    items.push({ h: 'Contrato' });
    items.push({ icon: d ? d.icon : '💼', t: B.jobTitle(), s: `${c.co ? c.co.n + ' · ' : ''}${yrs >= 1 ? B.anos(yrs) + ' de casa' : `recém-chegad${o()}`}`, r: R$(c.reg === 'pj' ? fat : sal) + '/ano' });
    items.push({ icon: R.i, t: R.n, s: R.s });
    if (c.exp) items.push({ icon: '⏳', t: 'Período de experiência', s: '90 dias para mostrar serviço; a efetivação sai no fim do ano' });
    const m = modNow(G, c); if (m) items.push({ icon: MOD[m].i, t: MOD[m].n, s: MOD[m].s });
    if (clt(c) && G.country === 'BR') {
      items.push({ h: 'Direitos' });
      const ok = yrs >= 1, usou = !!B.used('vacation');
      items.push({ icon: '🏝️', t: 'Férias', s: usou ? 'Você já tirou férias este ano' : ok ? (c.reg === 'clt' ? '30 dias por ano, e dá para vender 10' : 'Junto com as férias da escola') : 'Liberadas depois de 12 meses de casa', dis: usou || !ok, fn: !usou && ok ? () => UI().act(C.vacation) : null });
      items.push({ icon: '🎄', t: '13º salário', s: 'Cai em duas parcelas no fim do ano (já está contado no salário anual)' });
      items.push({ icon: '🏦', t: 'FGTS deste emprego', s: `A firma deposita ${c.reg === 'apr' ? '2%' : '8%'} do salário todo mês`, r: R$(fgNom(G, c.fj || 0)) });
    } else if (c.reg === 'pj') {
      items.push({ h: 'Vida de PJ' });
      items.push({ icon: '🧾', t: 'Faturamento', s: `${R$(sal)} da faixa do cargo + ${Math.round(PJ_EXTRA * 100)}% por ser PJ`, r: R$(fat) });
      const usou = !!B.used('vacation');
      items.push({ icon: '🏝️', t: 'Férias', s: usou ? 'Você já tirou uns dias este ano' : `Sem férias pagas: 15 dias de folga custam ${R$(Math.round(sal / 24))} de faturamento`, dis: usou, fn: usou ? null : () => UI().act(C.vacation) });
    }
  } else if (j) items.push({ note: 'Este trabalho não passa pela carteira de trabalho.' });
  else items.push({ note: G.flags.retired ? `Aposentad${o()}: a carteira de trabalho agora é só lembrança.` : 'Sem emprego no momento.' });
  if (e.fg > 0.5 || (clt(c) && G.country === 'BR')) {
    const tot = fgNom(G), h = casaFin(G), cedo = e.fcY != null && G.year - e.fcY < 2;
    items.push({ h: 'FGTS', r: R$(tot) });
    items.push({ icon: '🏦', t: 'Saldo total', s: 'Sai na demissão sem justa causa, na aposentadoria, depois de 3 anos sem carteira ou para a casa própria', r: R$(tot) });
    if (h && tot >= P(500)) items.push({ icon: '🏠', t: 'Usar o FGTS no financiamento', s: cedo ? 'Só dá para usar a cada dois anos' : `Abate o saldo devedor de ${h.name}`, dis: cedo, fn: cedo ? null : () => UI().act(async () => { if (!await UI().confirm('Usar o FGTS?', `O saldo do FGTS (${R$(tot)}) vai abater o financiamento de ${h.name}.`, 'Usar', 'Agora não', '🏠')) return null; return usarFgtsCasa(); }) });
  }
  if (e.sd && !G.job) items.push({ h: 'Seguro-desemprego' }, { icon: '📄', t: `${e.sd.n} parcelas de ${R$(P(e.sd.v))}`, s: 'Pagas ao longo do próximo ano, se você continuar sem emprego' });
  if (e.pend.length) items.push({ h: 'Esperando resposta' }, ...e.pend.map(x => { const dd = B.jobDef(x.id); return { icon: '📱', t: dd ? dd.name : 'Vaga', s: `${x.co ? x.co.n + ' · ' : ''}"a gente te liga"` }; }));
  const tp = c ? tpRow(G) : null, gv = B.sys.firma ? B.sys.firma.itens(G) : []; if (tp || gv.length) items.push({ h: 'Gente da firma' }, ...(tp ? [tp] : []), ...gv);
  if (e.h.length) {
    items.push({ h: 'Carteira de trabalho', r: `${e.h.length} ${e.h.length === 1 ? 'registro' : 'registros'}` });
    e.h.slice().reverse().forEach(x => {
      const dd = B.jobDef(x.id), t = dd ? B.jt(dd.ladder[Math.min(x.l || 0, dd.ladder.length - 1)][0]) : 'Emprego';
      items.push({ icon: dd ? dd.icon : '💼', t, s: `${x.co ? x.co.n + ' · ' : ''}${x.a0 === x.a1 ? `aos ${x.a1} anos` : `dos ${x.a0} aos ${x.a1} anos`} · ${(KIND[x.k] || KIND.saiu)()}` });
    });
  }
  return { title: 'Meu emprego', items };
};
const rowMeu = (G, c) => {
  const yrs = G.year - c.y0, bits = [REG_CURTO[c.reg] || 'Emprego'];
  bits.push(c.exp ? 'em experiência' : yrs >= 1 ? `${B.anos(yrs)} de casa` : `recém-chegad${o()}`);
  const m = modNow(G, c); if (m) bits.push(MOD[m].n.toLowerCase());
  if (clt(c) && G.ep.fg > 0.5) bits.push('FGTS ' + R$(fgNom(G)));
  return { icon: '🗂️', t: 'Meu emprego', s: bits.join(' · '), go: true, fn: () => UI().push(viewMeu) };
};
// a linha "Meu emprego" fica logo abaixo do cargo, no bloco do emprego da Carreira
if (typeof C.items === 'function') {
  const it0 = C.items;
  C.items = function () {
    const out = it0.apply(this, arguments);
    try {
      const G = B.G, c = curOf(G);
      if (Array.isArray(out) && out.length >= 2 && c && c.reg !== 'ml' && c.reg !== 'pt') out.splice(2, 0, rowMeu(G, c));
    } catch (er) { console.error('ep items', er); }
    return out;
  };
}
// sem emprego: a carteira de trabalho (FGTS, seguro e histórico) continua acessível
B.addMenu('career', { id: 'ep_carteira', order: 46, min: 16,
  cond: G => !G.job && !!G.ep,
  item: G => {
    const e = G.ep, fg = (e.fg || 0) > 0.5, n = (e.h || []).length, pend = (e.pend || []).length;
    if (!fg && !e.sd && !n && !pend) return null;
    const bits = [];
    if (fg) bits.push('FGTS ' + R$(fgNom(G)));
    if (e.sd) bits.push(`seguro: ${e.sd.n} parcelas a receber`);
    if (pend) bits.push(pend === 1 ? '1 resposta de RH pendente' : `${pend} respostas de RH pendentes`);
    if (n) bits.push(`${n} ${n === 1 ? 'registro' : 'registros'}`);
    return [{ h: 'Carteira de trabalho' }, { icon: '🗂️', t: 'Meu histórico de trabalho', s: bits.join(' · '), go: true, fn: () => UI().push(viewMeu) }];
  } });
// o FGTS aparece no banco e nos bens (ele entra no patrimônio)
const fgRow = G => ({ icon: '🏦', t: 'FGTS', s: 'Conta vinculada ao trabalho: não dá para sacar quando quiser', r: R$(fgNom(G)), go: true, fn: () => UI().push(viewMeu) });
B.addMenu('bank', { id: 'ep_fgts_banco', order: 70, min: 14, cond: G => !!G.ep && G.ep.fg > 0.5, item: fgRow });
B.addMenu('assets', { id: 'ep_fgts_bens', order: 70, min: 14, cond: G => !!G.ep && G.ep.fg > 0.5, item: fgRow });

// API: saldo do FGTS (nominal), a tela e os totais de QA
B.sys.emprego = { fgts: G => fgNom(G || B.G), view: viewMeu, st: ST, reg: G => { try { G = G || B.G; return G && G.job ? regOf(G, defOf(G)) : null; } catch (er) { return null; } }, aut: G => { try { G = G || B.G; return !!(G && G.job && (G.job.custom || AUTONOMO.has(G.job.id) || regOf(G, defOf(G)) === 'aut')); } catch (er) { return false; } } };

})();
