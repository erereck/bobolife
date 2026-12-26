/* BoboLife — Casa própria de verdade: visitas com o corretor, simulação SAC, FGTS na entrada, "Minha Casa Bobo",
   ITBI e cartório, vistoria, entrega das chaves, obra na planta, condomínio, amortizar, quitar e trocar de imóvel.
   Prefixo cp_ · estado G.cp (busca, corretor, popups) · o financiamento mora no próprio bem (a.cp).
   O bem é o MESMO do assets.js: kind 'casa', a.loan = soma das parcelas que faltam, a.yearly = parcela do ano.
   O assets.js continua cobrando a parcela e o IPTU; este arquivo só recalcula a parcela SAC antes (ordem 69) e o saldo
   depois (ordem 71). A.payoff passa a devolver o saldo devedor real desses contratos, então patrimônio, falência,
   herança, venda e o FGTS do emprego.js enxergam o valor certo. Wrappers de tempo de execução: A.payoff, A.buyHouse,
   A.listings, A.viewHouses, A.viewOwned e HM.view (nenhum arquivo do núcleo foi editado). */
'use strict';
(function () {
const B = window.B;
B.sys = B.sys || {};
const CP = B.sys.cp = {};
const A = B.sys.assets;
const UI = () => B.ui;
const P = x => B.price(x);
const R$ = v => B.fmt(v);
const S = (k, d) => B.stat(k, d);
const o = () => B.o();
const esc = s => B.esc(String(s ?? ''));
const fresh = (k, arr) => (B.freshPick ? B.freshPick(k, arr) : B.pick(arr));
const pct = x => String(Math.round(x * 1000) / 10).replace('.', ',') + '%';
const HMo = () => B.sys.home || {};
const MO = () => B.sys.money || {};
const CDo = () => B.sys.cidades || {};
if (!A) return;

// ======================================================================
// regras (valores em R$ de hoje; B.price corrige pela inflação)
// ======================================================================
const TAXA_BANCO = 0.105;
// "Minha Casa Bobo": renda familiar anual, juros e teto do imóvel por faixa (paródia do programa habitacional)
const FAIXAS = [
  { n: 1, ate: 36000, r: 0.05, teto: 270000 },
  { n: 2, ate: 60000, r: 0.065, teto: 270000 },
  { n: 3, ate: 100000, r: 0.08, teto: 350000 }
];
// juros de hipoteca no banco local, para quem mora fora (aproximados; o texto não cita lei de lá)
const TAXA_FORA = { PT: 0.04, ES: 0.04, IT: 0.04, FR: 0.04, DE: 0.04, GB: 0.05, CA: 0.05, US: 0.065, AU: 0.06, JP: 0.02, KR: 0.045, MX: 0.11, AR: 0.09, AO: 0.15 };
const TETO_SFH = 1500000;
const PRAZOS = [20, 25, 30, 35];
const ENTRADA = 0.2;
const COMPROMETE = 0.3;
// imóvel residencial urbano: FGTS e Minha Casa Bobo valem só para estes
const RES = { quitinete: 1, apto: 1, casa: 1, sobrado: 1, cobertura: 1 };
// banco nenhum financia castelo na Europa ou ilha particular
const NOFIN = { castelo: 1, ilha: 1 };
const PRED_RE = /apart|apto|quitinete|kitnet|flat|cobertura|studio|estúdio|loft/i;

// ======================================================================
// estado
// G.cp = { f: { t: 'apto'|'casa', e: 'usado'|'novo'|'planta' }, v: { y, l: [imóveis visitados] }, cor: { n, g },
//          pop: ano do último popup do pacote, mcb: ano em que usou o Minha Casa Bobo, n: compras pelo processo }
// a.cp = { y0, p0, c0, en, fg, it, st, k, r, n, am, s, L, pre, co, cop, mcb, ob, atr, atrY, atrP, q, port, mip }
// ======================================================================
const st = (G = B.G) => {
  const s = G.cp && typeof G.cp === 'object' ? G.cp : (G.cp = {});
  if (!s.f || typeof s.f !== 'object') s.f = { t: 'apto', e: 'usado' };
  if (s.f.t !== 'casa' && s.f.t !== 'apto') s.f.t = 'apto';
  if (!['usado', 'novo', 'planta'].includes(s.f.e) || (s.f.t === 'casa' && s.f.e === 'planta')) s.f.e = 'usado';
  return s;
};
const isBR = G => (G.country || 'BR') === 'BR';
const royalNow = G => !!(G.royal && B.sys.royal && B.sys.royal.active && B.sys.royal.active(G));
const myHouse = G => (G.home ? (G.assets || []).find(a => a.uid === G.home && a.kind === 'casa') || null : null);
const imoveis = G => (G.assets || []).filter(a => a && ((a.kind === 'casa' && a.cat !== 'sitio') || a.kind === 'planta')); // o sítio tem tela própria (sitio.js)
const cityOfAddr = a => { const m = String((a && a.addr) || '').match(/[—-]\s*([^—-]+)$/); return m ? m[1].trim() : String((a && a.addr) || '').trim(); };
const casaEm = (h, city) => { const a = String(h.addr || ''); return a === city || a.endsWith('— ' + city) || a.endsWith('- ' + city); };
const em = c => (CDo().em ? CDo().em(c) : 'em ' + c);
const predio = a => ['quitinete', 'apto', 'cobertura'].includes(a.cat) || PRED_RE.test(a.name || '');
const fin = a => !!(a && a.cp && a.cp.r != null);
// artigo pelo nome do imóvel: 'do apartamento 2 quartos', 'da casa térrea', 'na quitinete'
const FEM_W = /^(casa|quitinete|cobertura|mansão|ilha|chácara|fazenda|kitnet|vila)\b/i;
const nomeL = a => { const n = String((a && a.name) || 'imóvel'); return n[0].toLowerCase() + n.slice(1); };
const fem = a => FEM_W.test(String((a && a.name) || ''));
const doN = a => (fem(a) ? 'da ' : 'do ') + nomeL(a);
const oN = a => (fem(a) ? 'a ' : 'o ') + nomeL(a);
const emN = a => (fem(a) ? 'na ' : 'no ') + nomeL(a);
const umN = a => (fem(a) ? 'uma ' : 'um ') + nomeL(a);
// 'vocês dois' / 'vocês duas' (casal de duas mulheres)
const voc2 = sp => 'vocês ' + B.gpar(sp, 'dois', 'duas');

// custo dos imóveis pela cidade (cidades.js: ca 0,85–1,25 no custo de vida; o metro quadrado varia mais que a feira)
const cityF = (G, city) => {
  if (!isBR(G)) return 1;
  const f = CDo().info ? CDo().info(city || G.city) : null;
  return f && f.ca ? B.clamp(1 + (f.ca - 1) * 1.5, 0.78, 1.4) : 1;
};

// ======================================================================
// renda, parcela e FGTS
// ======================================================================
const salario = G => (G.job && B.sys.career ? B.sys.career.salary(G) : 0) + (G.pension ? P(G.pension) : 0);
const conjTrab = G => { const sp = B.spouse && B.spouse(); return sp && MO().spouseWorks && MO().spouseWorks(G, sp) ? sp : null; };
const rendaConj = sp => (sp && MO().spouseIncome ? MO().spouseIncome(sp) : 0);
// composição de renda: o banco soma a renda do cônjuge que trabalha
const renda = G => salario(G) + rendaConj(conjTrab(G));
// renda que o banco aceita comprovar além do holerite: rendimento das aplicações (uns 6% ao ano do que está investido)
// e aluguéis recebidos (o mesmo cálculo do assets.js). O patrimônio parado não paga parcela: só entra o que ele rende.
const rendaBens = (G, skip) => {
  let v = 0;
  try { if (MO().portfolioValue && G.invest) v += Math.max(0, MO().portfolioValue(G)) * 0.06; } catch (e) { console.error('cp rendaBens', e); }
  for (const a of G.assets || []) if (a && a !== skip && a.kind === 'casa' && a.tenant) v += (a.value || 0) * 0.05 * ((a.cond ?? 90) / 100) * 0.9;
  return Math.round(v);
};
const rendaBanco = (G, skip) => renda(G) + rendaBens(G, skip);
// nome marcado pela falência (money.js: 5 anos)
const falAte = G => (G.flags && G.flags.falY ? G.flags.falY + 5 : 0);
const serasaTxt = G => (falAte(G) > G.year ? `Depois da falência, o nome fica marcado no Serabobo por cinco anos: financiamento, só a partir de ${falAte(G)}.` : 'Com o nome no Serabobo, o banco nem abriu a pasta.');
const parcelaDe = a => (a.cp && a.cp.am ? Math.round(Math.min(a.cp.s, a.cp.am) + a.cp.r * a.cp.s) : (a.yearly || 0));
const comprometido = (G, skip) => (G.assets || []).reduce((t, a) => t + (a !== skip && a.loan > 0 ? parcelaDe(a) : 0), 0) + (G.loan && G.loan.left > 0 ? (G.loan.yearly || 0) : 0);
const maxPrazo = G => PRAZOS.filter(n => G.me.age + n <= 80).pop() || 0;
const EMP = () => B.sys.emprego || {};
const fgSaldo = G => (isBR(G) && EMP().fgts ? EMP().fgts(G) || 0 : 0);
// saca do FGTS para a casa (mesma conta do emprego.js: saldo em R$ de hoje, contrato atual e o intervalo de 2 anos)
const fgTake = (G, v) => {
  const e = G.ep; if (!e || !(v > 0)) return 0;
  const real = Math.min(e.fg || 0, v / (G.cpi || 1));
  e.fg = Math.max(0, (e.fg || 0) - real);
  if (e.cur) e.cur.fj = Math.min(e.cur.fj || 0, e.fg);
  e.fcY = G.year;
  const ST = EMP().st; if (ST && typeof ST.casa === 'number') ST.casa += real;
  return Math.round(real * (G.cpi || 1));
};
// pode usar o FGTS neste imóvel? (devolve o motivo do "não" ou null)
const fgNao = (G, h, vendendo) => {
  if (!isBR(G)) return 'fora';
  if (fgSaldo(G) < P(500)) return 'pouco';
  if (!RES[h.k]) return 'tipo';
  if (!casaEm(h, G.city)) return 'cidade';
  if (h.price / (G.cpi || 1) > TETO_SFH) return 'teto';
  if ((G.assets || []).some(a => a !== vendendo && a.kind === 'casa' && casaEm(a, G.city))) return 'imovel';
  if ((G.assets || []).some(a => a !== vendendo && (a.kind === 'casa' || a.kind === 'planta') && a.loan > 0)) return 'financ';
  return null;
};
const FG_WHY = { tipo: 'o FGTS só vale para imóvel residencial na cidade', cidade: 'o FGTS só vale para imóvel na cidade onde você mora', teto: 'o imóvel passa do teto do sistema de habitação (SFH)', imovel: 'você já tem imóvel nesta cidade', financ: 'você já tem um financiamento habitacional ativo' };

// ======================================================================
// SAC: parcela = amortização fixa + juros sobre o saldo; a.loan guarda a soma das parcelas que faltam
// ======================================================================
// resto de centavos (arredondamento) não vira uma parcela extra de R$ 1 no fim do contrato
const tolS = am => Math.max(1, (am || 0) * 0.01);
const somaRest = (s, am, r) => { let t = 0, x = s, g = 0; while (x > tolS(am) && g++ < 80) { const a = Math.min(x, am); t += a + r * x; x -= a; } return Math.round(t); };
const anosRest = (s, am) => (am > 0 ? Math.max(0, Math.ceil((s - tolS(am)) / am)) : 0);
// recalcula a.loan / a.yearly a partir do saldo (fonte da verdade: a.cp.s)
const rebuild = a => {
  const c = a.cp; if (!fin(a)) return;
  if (!(c.s > tolS(c.am))) { c.s = 0; a.loan = 0; a.yearly = 0; c.L = 0; return; }
  a.loan = Math.max(1, somaRest(c.s, c.am, c.r));
  a.yearly = a.kind === 'planta' ? Math.round(c.s * c.r * 0.5) : Math.round(Math.min(c.s, c.am) + c.r * c.s);
  c.L = a.loan;
};
const P0 = A.payoff;
// alguém de fora mexeu em a.loan (o FGTS do emprego.js abate pela conta do assets.js): descobre quanto foi abatido
const resync = a => {
  const c = a.cp, Ln = a.loan || 0;
  if (!(Ln > 0)) { c.s = 0; c.L = 0; return; }
  if (Ln === c.L || c.L == null) { c.L = Ln; return; }
  if (Ln > c.L) { c.L = Ln; return; }
  const s = c.s, y = a.yearly || 0;
  let v = null;
  if (y > 0) {
    // emprego.js: "a parcela continua a mesma, por menos anos" na conta de 10,5% → P0(novo) = saldo − abatido
    const vA = s - P0(a), q = 1 - (s - vA) * 0.105 / y;
    if (vA > 0 && q > 0 && q < 1) { const pred = Math.max(1, Math.round(y * (-Math.log(q) / Math.log(1.105)))); if (Math.abs(pred - Ln) <= 2) v = vA; }
  }
  if (v == null) v = c.L - Ln;
  c.s = Math.max(0, Math.round(s - v));
  c.ext = Math.round((c.ext || 0) + v);
  rebuild(a);
};
// ano que ficou pela metade (morte entre os ganchos 69 e 71): fecha a conta do jeito certo
const settle = a => {
  const c = a.cp; if (c.pre == null) return false;
  // a parcela do ano ainda não saiu (alguém pediu o saldo antes do assets.js cobrar): nada a fechar
  if ((a.loan || 0) === c.pre) return false;
  const pre = c.pre; c.pre = null;
  const exp = pre - Math.min(pre, a.yearly || 0);
  // quanto o assets.js cobrou de parcela neste ano (o gancho 71 usa para a metade do cônjuge)
  c.pg = Math.max(0, pre - (a.loan || 0)); c.pgY = B.G ? B.G.year : null;
  if ((a.loan || 0) === exp) { c.s = (a.loan || 0) <= 0 ? 0 : Math.max(0, c.s - Math.min(c.s, c.am)); rebuild(a); return true; }
  c.L = pre; resync(a); return true;
};
// saldo devedor de verdade (o que o banco cobra para quitar hoje)
CP.saldo = a => { if (!fin(a) || !(a.loan > 0)) return 0; if (a.cp.pre != null) settle(a); if (a.loan !== a.cp.L) resync(a); return Math.max(0, Math.round(a.cp.s)); };
A.payoff = function (x) {
  try { if (x && fin(x) && x.loan > 0) return Math.min(x.loan, CP.saldo(x)); } catch (e) { console.error('cp payoff', e); }
  return P0.apply(this, arguments);
};

// ======================================================================
// preços, corretor e visitas
// ======================================================================
const HOUSE = k => A.HOUSES.find(h => h.k === k) || A.HOUSES[1];
const NOMES = {
  quitinete: [['Quitinete', '🚪'], ['Estúdio compacto', '🚪']],
  apto: [['Apartamento 2 quartos', '🏢'], ['Apartamento 3 quartos', '🏢'], ['Apartamento com varanda', '🏢']],
  cobertura: [['Cobertura duplex', '🌆'], ['Cobertura com piscina', '🌆']],
  casa: [['Casa térrea', '🏠'], ['Casa de vila', '🏠'], ['Casa com edícula', '🏠']],
  sobrado: [['Sobrado com quintal', '🏡'], ['Sobrado geminado', '🏡']],
  mansao: [['Mansão', '🏰'], ['Casarão com jardim', '🏰']]
};
const RUAS = ['Rua das Acácias', 'Rua dos Bobos', 'Av. das Palmeiras', 'Rua do Sossego', 'Rua Sete de Setembro', 'Travessa da Saudade', 'Rua da Paz', 'Av. Brasil', 'Rua das Mangueiras', 'Rua do Bem-te-vi', 'Alameda dos Ipês', 'Rua Quinze de Novembro'];
const EDIF = ['Edifício Solar dos Bobos', 'Residencial Vila Feliz', 'Edifício Mirante do Sol', 'Residencial Bobo Garden', 'Edifício Primavera', 'Residencial Portal das Palmeiras', 'Edifício Recanto dos Ipês', 'Residencial Jardim Bobo'];
const PRO = {
  apto: ['perto do metrô', 'sol da manhã na sala', 'vista para o mar, esticando o pescoço na janela do banheiro', 'padaria na esquina', 'portaria 24 horas', 'piscina no prédio', 'varanda gourmet (cabe uma churrasqueira e meia)', 'armários planejados', 'andar alto, longe dos pernilongos', 'vaga de garagem coberta', 'academia no prédio com uma esteira que funciona'],
  casa: ['quintal com pé de manga', 'rua sem saída e tranquila', 'perto da escola', 'garagem para dois carros', 'churrasqueira no fundo', 'sem condomínio', 'espaço para cachorro correr', 'edícula que vira escritório', 'pé-direito alto', 'feira livre na rua aos domingos'],
  novo: ['tudo novinho, com cheiro de tinta fresca', 'nenhum vizinho reclamão (ainda)', 'tomadas em todos os lugares certos'],
  planta: ['piscina com borda infinita (na maquete)', 'apartamento decorado lindo (o seu não vem com os móveis)', 'preço de lançamento', 'lazer completo: brinquedoteca, espaço pet e salão gourmet']
};
const CON = {
  apto: ['longe do sol', 'vizinho de cima é baterista', 'fica em cima de um karaokê', 'a janela do quarto dá para o poço de ventilação', 'a vista é a parede do prédio vizinho', 'condomínio salgado', 'o box do banheiro é do tamanho de uma geladeira', 'a vaga é para carro pequeno (ou moto grande)', 'cheiro de fritura do restaurante do térreo', 'síndica que mede o volume da TV', 'o elevador tem personalidade própria'],
  casa: ['a rua alaga quando chove forte', 'vizinho com galo que canta às 4h', 'fica no caminho do bloco de carnaval', 'o portão emperra na segunda tentativa', 'longe de tudo, até do ponto de ônibus', 'telhado "que é só trocar umas telhas"', 'o quintal é metade formigueiro', 'a dona quer vender com o papagaio junto', 'a fiação parece ninho de passarinho', 'infiltração "que é só pintar"'],
  novo: ['nenhuma árvore na rua ainda', 'a obra do prédio ao lado começa às 7h', 'o bairro ainda está "em valorização" (ou seja, longe)'],
  planta: ['por enquanto é um buraco com tapume', 'entrega prevista para "em breve"', 'o estande de vendas é mais bonito que o prédio vai ser', 'a construtora jura que atraso "não é costume da casa"']
};
const EST = {
  usado: { n: 'Usado', d: 'Mais barato, com as manias do dono anterior', i: '🔑' },
  novo: { n: 'Novo', d: 'Pronto para morar, cheiro de tinta fresca', i: '✨' },
  planta: { n: 'Na planta', d: 'Mais barato, mas a obra leva uns anos', i: '🏗️' }
};
const corretor = G => {
  const s = st(G);
  if (!s.cor || !s.cor.n) { const g = B.chance(0.5) ? 'm' : 'f', c = G.country || 'BR'; s.cor = { g, n: (B.freshName ? B.freshName(g, c) : B.firstName(g, c)) || (g === 'f' ? 'Simone' : 'Valdir') }; }
  return s.cor;
};
const corN = G => { const c = corretor(G); return `${c.g === 'f' ? 'a corretora' : 'o corretor'} ${c.n}`; };
const corG = (G, m, f) => (corretor(G).g === 'f' ? f : m);
const venda = h => Math.round((h.value || 0) * 0.95) - A.payoff(h);

// orçamento que o corretor imagina: à vista ou com 80% financiados (30% da renda), contando FGTS e a venda do imóvel atual
const orcamento = G => {
  const cur = myHouse(G), vend = cur && !cur.fam ? Math.max(0, venda(cur)) : 0;
  const C = Math.max(0, G.money) + vend + fgSaldo(G), tx = 0.045;
  let bud = C / (1 + tx);
  const n = maxPrazo(G), lim = rendaBanco(G, cur) * COMPROMETE - comprometido(G, cur);
  if (n && lim > 0 && !G.flags.serasa) { const Lm = lim / (1 / n + TAXA_BANCO); bud = Math.max(bud, Math.min(C / (ENTRADA + tx), (Lm + C) / (1 + tx))); }
  return Math.round(Math.max(P(60000), bud) / 1000) * 1000;
};

// metrô só onde tem metrô; mar só no litoral (fora do Brasil, só as capitais grandes têm metrô)
const METRO = /^(São Paulo|Rio de Janeiro|Belo Horizonte|Recife|Porto Alegre|Brasília|Salvador|Fortaleza|Lisboa|Porto|Nova York|Chicago|Boston|San Francisco|Buenos Aires|Tóquio|Osaka|Kyoto|Nagoya|Sapporo|Roma|Milão|Nápoles|Paris|Marselha|Lyon|Berlim|Munique|Hamburgo|Colônia|Frankfurt|Madri|Barcelona|Sevilha|Valência|Málaga|Cidade do México|Guadalajara|Monterrey|Londres|Manchester|Liverpool|Toronto|Vancouver|Montreal|Seul|Busan|Incheon|Daegu|Sydney|Melbourne)$/;
const okCidade = (G, x) => { if (/metrô/.test(x)) return METRO.test(G.city || ''); if (/mar\b/.test(x)) { const fc = CDo().info ? CDo().info(G.city) : null; return !!(fc && fc.lt); } return true; };
const gerar = (G, f, bud) => {
  const cats = f.t === 'apto' ? ['quitinete', 'apto', 'cobertura'] : ['casa', 'sobrado', 'mansao'];
  const cf = cityF(G), city = G.city || '';
  const rng = k => { const h = HOUSE(k); return [P(h.p[0]) * cf, P(h.p[1]) * cf]; };
  const used = new Set();
  const out = [0.62, 0.85, 1.05].map(x => {
    const t = x * bud;
    let best = cats[0], bd = Infinity;
    for (const k of cats) { const [lo, hi] = rng(k); const d = t < lo ? lo - t : t > hi ? t - hi : 0; if (d < bd - 1) { bd = d; best = k; } }
    const [lo, hi] = rng(best);
    let pr = B.clamp(t * B.randf(0.92, 1.08), lo, hi);
    if (pr <= lo * 1.001) pr = lo * B.randf(1, bud < lo ? 1.06 : 1.15);
    const est = f.e, cond = est === 'usado' ? B.rand(45, 92) : 100;
    const fe = est === 'usado' ? (0.7 + cond / 330) : est === 'planta' ? 0.88 : 1;
    pr *= fe;
    // "na faixa de até": se o orçamento alcança o piso da categoria, o preço não passa dele
    if (pr > bud && bud >= lo * fe) pr = Math.max(lo * fe, bud * B.randf(0.94, 1));
    const nm = B.pick(NOMES[best] || NOMES.apto);
    const ed = f.t === 'apto' ? B.pick(G.country === 'BR' ? EDIF : EDIF.filter(x => !/Palmeiras|Ipês/.test(x))) : null;
    const kp = f.t, pool = k => (PRO[k] || []).filter(x => !used.has(x) && okCidade(G, x)), poolC = k => (CON[k] || []).filter(x => !used.has(x));
    const pro = B.pick(est !== 'usado' && B.chance(0.5) ? pool(est) : pool(kp)) || B.pick(PRO[kp]);
    // prédio novo não tem elevador velho, infiltração antiga nem fiação de ninho
    const velho = x => /elevador|infiltra|telhado|fiação|portão emperra/.test(x);
    const con = B.pick(est !== 'usado' && B.chance(0.5) ? poolC(est) : poolC(kp).filter(x => est === 'usado' || !velho(x))) || B.pick(CON[est] || CON[kp]);
    used.add(pro); used.add(con);
    return { k: best, name: nm[0], icon: nm[1], price: Math.round(pr / 1000) * 1000, cond, est, ed, pro, con,
      addr: `${B.pick(RUAS)}, ${B.rand(10, 990)} — ${city}`, ent: est === 'planta' ? G.year + B.rand(2, 3) : null };
  });
  return out.sort((a, b) => a.price - b.price);
};

const visitar = () => {
  const G = B.G;
  if (!G || G.prison || G.me.age < 18) return null;
  if (B.used('cp_visita') >= 2) return { t: 'Duas maratonas de visita por ano é o limite da sua paciência (e da do corretor).', icon: '🥱' };
  B.limit('cp_visita', 2);
  const s = st(G), f = s.f, bud = orcamento(G), piso = bud <= Math.round(P(60000) / 1000) * 1000;
  s.v = { y: G.year, l: gerar(G, f, bud) };
  const c = corretor(G), Cn = B.cap(corN(G)), ele = corG(G, 'Ele', 'Ela');
  const oque = f.t === 'apto' ? (f.e === 'planta' ? 'três apartamentos na planta' : `três apartamentos ${f.e === 'novo' ? 'novos' : 'usados'}`) : `três casas ${f.e === 'novo' ? 'novas' : 'usadas'}`;
  const fim = fresh('cp_vis', [
    f.t === 'casa' ? `${ele} chamou todas de "oportunidade única", e a terceira de "oportunidade única mesmo".` : `${ele} chamou todos de "oportunidade única", e o terceiro de "oportunidade única mesmo".`,
    f.t === 'casa' ? `${ele} falou "essa aqui não dura uma semana" em todas as três.` : `${ele} falou "esse aqui não dura uma semana" em todos.`,
    `No carro, ${c.n} contou dois casamentos e uma mudança e ainda vendeu uma rifa.`,
    `Em ${f.t === 'casa' ? 'cada uma' : 'cada um'}, ${c.n} abriu a janela e disse "sente essa ventilação" com os olhos fechados.`,
    f.e === 'planta' ? `${ele} mostrou a maquete com uma caneta laser e a voz de quem narra final de campeonato.` : `${ele} pediu para você "imaginar com os seus móveis". Você imaginou com os móveis do dono.`
  ]);
  // o que passou do orçamento (só acontece quando nem o mais barato daquele tipo cabe): o texto não promete o que não mostra
  const acima = s.v.l.filter(h => h.price > bud), menor = Math.min(...s.v.l.map(h => h.price));
  let t;
  if (piso) t = `🚗 ${Cn} olhou o seu extrato, respirou fundo e mostrou ${oque} ${em(G.city)}, ${f.t === 'casa' ? 'as' : 'os'} mais em conta que tinha. ${fim}`;
  else if (acima.length === s.v.l.length) t = `🚗 ${Cn} procurou ${oque} ${em(G.city)} na faixa de até ${R$(bud)} e não achou: ${f.t === 'casa' ? 'a mais em conta' : 'o mais em conta'} começa em uns ${R$(menor)}. Mostrou ${f.t === 'casa' ? 'essas' : 'esses'} mesmo, "para você ir sonhando".${f.t === 'casa' ? ' Apartamento sai mais barato.' : ''} ${fim}`;
  else if (acima.length) t = `🚗 ${Cn} te levou para ver ${oque} ${em(G.city)}, na faixa de até ${R$(bud)}. ${f.t === 'casa' ? (acima.length === 1 ? 'Uma delas passa' : 'Duas delas passam') : (acima.length === 1 ? 'Um deles passa' : 'Dois deles passam')} do orçamento: desse tipo, não tinha nada mais barato. ${fim}`;
  else t = `🚗 ${Cn} te levou para ver ${oque} ${em(G.city)}, na faixa de até ${R$(bud)}. ${fim}`;
  return { t, icon: '🚗', keep: true };
};

// ======================================================================
// ITBI, cartório e avaliação
// ======================================================================
const taxas = (G, h, financiado, primeiro) => {
  const p = h.price;
  if (!isBR(G)) { const t = Math.round(p * 0.05); return { itbi: t, cart: 0, aval: 0, aliq: 0.05, tot: t, br: false }; }
  const f = CDo().info ? CDo().info(cityOfAddr(h)) : null;
  const aliq = f && f.ca >= 1.05 ? 0.03 : 0.02;
  const itbi = Math.round(p * aliq);
  let cart = Math.round(Math.min(P(25000), Math.max(P(2500), p * 0.012)));
  // financiado: o contrato do banco vale como escritura (fica só o registro); primeiro imóvel residencial pelo SFH paga metade
  if (financiado) cart = Math.round(cart * 0.6 * (primeiro ? 0.5 : 1));
  const aval = financiado ? P(3000) : 0;
  return { itbi, cart, aval, aliq, tot: itbi + cart + aval, br: true, desc: !!(financiado && primeiro) };
};
const txTxt = (G, t) => !t.br ? `${R$(t.tot)} de impostos de transferência e cartório`
  : `${R$(t.itbi)} de ITBI (${pct(t.aliq)}, para a prefeitura), ${R$(t.cart)} de cartório${t.aval ? ` e ${R$(t.aval)} de avaliação do banco` : ''}`;

// ======================================================================
// programas de financiamento e simulação
// ======================================================================
const faixaMCB = (G, h, vendendo) => {
  if (!isBR(G)) return { no: 'fora' };
  if (!RES[h.k]) return { no: 'tipo' };
  if (st(G).mcb) return { no: 'usou' };
  if ((G.assets || []).some(a => a !== vendendo && (a.kind === 'casa' || a.kind === 'planta'))) return { no: 'imovel' };
  const Rr = renda(G) / (G.cpi || 1);
  if (!(Rr > 0)) return { no: 'renda0' };
  const fx = FAIXAS.find(x => Rr <= x.ate);
  if (!fx) return { no: 'renda' };
  if (h.price / (G.cpi || 1) > fx.teto * cityF(G, cityOfAddr(h))) return { no: 'teto', fx };
  return { fx };
};
const progs = (G, h, vendendo) => {
  if (NOFIN[h.k] || royalNow(G)) return [];
  if (!isBR(G)) return [{ k: 'fora', r: TAXA_FORA[G.country] || 0.06, nome: 'banco local' }];
  const out = [{ k: 'banco', r: TAXA_BANCO, nome: 'banco' }];
  const m = faixaMCB(G, h, vendendo);
  if (m.fx && !m.no) out.unshift({ k: 'mcb', r: m.fx.r, nome: 'Minha Casa Bobo', fx: m.fx });
  return out;
};
// planos por prazo: devolve { ok: [...], why } (why = o motivo mais útil quando nada cabe)
const planos = (G, h, pg, vendendo, cash, fgAv, tx) => {
  if (G.flags.serasa) return { ok: [], why: serasaTxt(G) };
  // Minha Casa Bobo olha a renda familiar; o banco também aceita o que as aplicações e os aluguéis rendem
  const R = pg.k === 'mcb' ? renda(G) : rendaBanco(G, vendendo), lim = R * COMPROMETE - comprometido(G, vendendo);
  const ns = PRAZOS.filter(n => G.me.age + n <= 80);
  if (!ns.length) return { ok: [], why: 'Pela regra do seguro habitacional, a sua idade mais o prazo não pode passar de 80 anos. Financiamento, agora, só para os netos.' };
  if (!(lim > 0)) return { ok: [], why: R > 0 ? `As parcelas que você já paga comem os 30% da renda que o banco aceita comprometer.` : 'Sem renda comprovada, o banco não financia. Ele pediu holerite; você mostrou um meme.' };
  const ok = []; let falta = null, pouco = null;
  for (const n of ns) {
    const maxL = Math.floor(lim / (1 / n + pg.r));
    const L = Math.min(Math.round(h.price * (1 - ENTRADA)), maxL);
    if (L < h.price * 0.1 || L < P(10000)) { pouco = pouco || { n, L: Math.max(0, L) }; continue; }
    const en = h.price - L, fgU = Math.min(fgAv, en), need = en - fgU + tx.tot;
    if (cash < need) { if (!falta || need < falta.need) falta = { n, need, en, L }; continue; }
    const am = L / n;
    ok.push({ n, L, en, fgU, need, am, p1: Math.round(am + L * pg.r), pn: Math.round(am * (1 + pg.r)), tot: Math.round(L * (1 + pg.r * (n + 1) / 2)) });
  }
  if (ok.length) return { ok, lim, R };
  if (falta) {
    const lim80 = falta.L >= Math.round(h.price * (1 - ENTRADA)) - 1;
    return { ok: [], why: `Falta entrada: em ${falta.n} anos, ${pg.k === 'mcb' ? 'pelo Minha Casa Bobo, o banco empresta' : 'o banco empresta'} até ${R$(falta.L)} (${lim80 ? '80% do valor' : 'o que cabe em 30% da renda'}), então a entrada fica em ${R$(falta.en)}${fgAv ? `, com ${R$(Math.min(fgAv, falta.en))} do FGTS` : ''}, mais ${R$(tx.tot)} de impostos e cartório. Você tem ${R$(Math.max(0, cash))}.` };
  }
  const p1 = Math.round(h.price * (1 - ENTRADA) * (1 / ns[ns.length - 1] + pg.r));
  return { ok: [], why: `A parcela não cabe: o banco aceita comprometer até 30% da renda (${R$(Math.max(0, lim))} por ano) e, mesmo em ${ns[ns.length - 1]} anos, a primeira parcela deste imóvel seria de ${R$(p1)}.` };
};

// ======================================================================
// a compra (visitas do corretor, classificados do assets.js e troca de imóvel passam por aqui)
// ======================================================================
const VIST_USADO = [
  'o engenheiro bateu em todas as paredes como quem procura passagem secreta e aprovou o imóvel.',
  'você achou uma infiltração atrás do armário. O dono disse que "sempre esteve ali, faz parte do charme".',
  'tudo certo, menos a descarga, que pede duas tentativas e um pouco de fé.',
  'a tomada da cozinha é 110, a do quarto é 220 e a do banheiro é surpresa.',
  'o antigo dono deixou de presente um sofá, um vaso de planta e um ímã de geladeira em forma de abacaxi.'
];
const VIST_NOVO = [
  'você listou 14 defeitos; a construtora consertou 9 e chamou os outros 5 de "característica do acabamento".',
  'o rejunte do banheiro estava torto e a porta da varanda abria para o lado errado. Consertaram em duas semanas.',
  'tudo novinho. O único defeito é a falta total de cortinas, e isso é com você.',
  'a construtora entregou o manual do proprietário: 80 páginas, das quais você leu a capa.'
];
// fora do Brasil: papelada local (sem cartório, ITBI nem boleto)
const CART_FORA = [
  'A papelada veio num idioma que nem o tradutor do celular entendeu direito. Você assinou onde o corretor apontou.',
  'O funcionário do registro carimbou tudo duas vezes e disse que era "rapidinho". Foi quase um mês.',
  'Você precisou traduzir a certidão de nascimento, autenticar a tradução e traduzir a autenticação.'
];
const CART = [
  'O cartório pediu cópia autenticada de um documento que você já tinha autenticado.',
  'O cartório pediu a certidão de nascimento "atualizada", como se você tivesse nascido de novo.',
  'No cartório, reconheceram a firma da sua firma reconhecida.',
  'A senha do cartório era 147. Chamaram a 52. Você levou lanche.'
];
const primeiroDia = (G, sp) => fresh('cp_dia1', [
  'Primeira noite na casa nova: colchão no chão, pizza na caixa e o barulho de uma geladeira que você ainda não conhece.',
  'No primeiro dia, você abriu e fechou todas as portas só porque podia. Todas são suas. Até a que range.',
  'Primeiro dia de casa própria: a tarde foi para decidir onde vai o sofá; a noite, para achar o carregador numa das 37 caixas.',
  'Primeira manhã no endereço novo: o café saiu na panela, porque a cafeteira está numa caixa escrita "COZINHA (?)".',
  'Você pendurou um quadro torto na sala e achou lindo. Em casa própria, até prego na parede é conquista.',
  sp ? `Você e ${B.first(sp)} brindaram com copo de requeijão no meio das caixas. O primeiro jantar foi no chão da sala.` : 'O primeiro jantar foi no chão da sala, sentad' + o() + ' numa caixa de livros. Melhor jantar do ano.'
]);

const comprar = async (h, src) => {
  const G = B.G;
  if (!G || !G.me || G.dead || G.prison) return null;
  if (G.me.age < 18) return { t: 'Você precisa ser maior de idade para comprar imóveis.', icon: '🙅' };
  if (!h || h.sold) return { t: 'Esse imóvel já foi vendido. O corretor jura que "aparece outro igualzinho".', icon: '🏚️' };
  const br = isBR(G), royal = royalNow(G), est = h.est || ((h.cond || 0) >= 92 ? 'novo' : 'usado');
  const planta = est === 'planta';
  // o imóvel onde mora hoje pode virar entrada (vender e comprar outro); nos classificados é "mais um imóvel"
  const cur = myHouse(G);
  let vend = 0, vende = false;
  if (cur && !cur.fam && !royal && src !== 'lst') {
    const net = venda(cur);
    if (net > 0) {
      const i = await UI().modal({ icon: cur.icon || '🏠', title: 'E o imóvel de hoje?', text: `Você mora ${emN(cur)}. Vendendo, sobram uns ${R$(net)}, já quitado o que deve e paga a corretagem. Dá para usar na compra.`, choices: [{ t: `Vender e usar na compra (+${R$(net)})` }, { t: 'Ficar com os dois' }, { t: 'Cancelar' }] });
      if (i !== 0 && i !== 1) return null;
      vende = i === 0; if (vende) vend = net;
    }
  }
  const vd = vende ? cur : null;
  const primeiro = !imoveis(G).some(a => a !== vd) && !(st(G).n > 0);
  const fgN = fgNao(G, h, vd), fgAv = fgN ? 0 : fgSaldo(G);
  const cash = G.money + vend;
  const tx0 = taxas(G, h, false, false), txF = taxas(G, h, true, primeiro && RES[h.k] && br);
  const opts = [], whys = [];
  // à vista (o FGTS também vale para comprar à vista, se o imóvel se encaixa)
  const fgV = Math.min(fgAv, h.price), needV = h.price - fgV + tx0.tot;
  if (cash >= needV) opts.push({ k: 'vista', t: `À vista · ${R$(h.price)}${fgV ? ` (${R$(fgV)} do FGTS)` : ''} + ${R$(tx0.tot)} de ${br ? 'ITBI e cartório' : 'taxas'}` });
  for (const pg of progs(G, h, vd)) {
    const pl = planos(G, h, pg, vd, cash, fgAv, txF);
    if (pl.ok.length) {
      const enMin = Math.min(...pl.ok.map(x => x.en));
      opts.push({ k: pg.k, pg, pl: pl.ok, lim: pl.lim, R: pl.R, t: pg.k === 'mcb' ? `Minha Casa Bobo · faixa ${pg.fx.n} · juros de ${pct(pg.r)} ao ano · entrada a partir de ${R$(enMin)}` : `Financiar ${br ? 'no banco' : 'no banco local'} · juros de ${pct(pg.r)} ao ano · entrada a partir de ${R$(enMin)}` });
    } else if (pl.why) whys.push(pl.why);
  }
  if (!opts.length) {
    const why = whys[0] || (NOFIN[h.k] ? 'Nenhum banco financia esse tipo de imóvel: é à vista ou nada.' : royal ? 'A tesouraria real só paga à vista, e o caixa do palácio não cobre.' : '');
    return { t: `${why ? why + ' ' : ''}À vista, seriam ${R$(h.price + tx0.tot)} com impostos e cartório${fgV ? ` (${R$(fgV)} podem sair do FGTS)` : ''}.${/Você tem/.test(why) ? '' : ` Você tem ${R$(Math.max(0, cash))}.`}`, icon: '🏦', c: 'bad' };
  }
  opts.push({ k: 'no', t: 'Cancelar' });
  const cAp = predio({ cat: h.k, name: h.name }) ? `Condomínio: uns ${R$(condoAno({ value: h.price }))} por ano. ` : '';
  const iptu = Math.round(h.price * 0.006);
  const det = [h.addr, planta ? `Na planta: entrega prevista para ${h.ent || G.year + 2}.` : est === 'novo' ? 'Novo, nunca habitado.' : `Usado, estado de conservação ${h.cond}%.`,
    h.pro ? `✅ ${h.pro} · ⚠️ ${h.con}` : '', `${br ? 'IPTU' : 'Imposto anual do imóvel'}: uns ${R$(iptu)} por ano. ${cAp}`,
    fgN && fgSaldo(G) >= P(500) && FG_WHY[fgN] ? `FGTS: não dá para usar aqui (${FG_WHY[fgN]}).` : fgAv ? `FGTS disponível: ${R$(fgAv)}.` : ''].filter(Boolean).join('\n');
  const i = await UI().modal({ icon: planta ? '🏗️' : h.icon, title: `${h.name} · ${R$(h.price)}`, text: det, choices: opts.map(x => ({ t: x.t })) });
  const op = opts[i];
  if (!op || op.k === 'no') return null;
  let plan = null;
  const sp = conjTrab(G);
  if (op.k !== 'vista') {
    const j = await UI().modal({ icon: '🏦', title: op.k === 'mcb' ? 'Minha Casa Bobo: simulação' : 'Simulação do financiamento',
      text: `${br ? 'Tabela SAC' : 'Parcelas decrescentes'}: a parcela começa mais alta e cai um pouco todo ano. O banco aceita comprometer até 30% da renda${sp ? ` de ${voc2(sp)} (você e ${B.first(sp)})` : ''}${op.k !== 'mcb' && rendaBens(G, vd) > 0 ? ', contando o que as aplicações e os aluguéis rendem' : ''}: parcela de até ${R$(Math.max(0, op.lim))} por ano${op.lim < op.R * COMPROMETE - 1 ? ', já descontadas as parcelas que você paga' : ''}. Escolha o prazo:`,
      choices: op.pl.map(p => ({ t: `${p.n} anos · entrada ${R$(p.en)} · 1ª parcela ${R$(p.p1)}/ano, a última ${R$(p.pn)}` })).concat([{ t: 'Cancelar' }]) });
    plan = op.pl[j]; if (!plan) return null;
  }
  // confere de novo (os diálogos esperam o jogador)
  if (h.sold || G !== B.G || G.dead || G.prison) return null;
  if (vende && (!G.assets.includes(cur) || G.home !== cur.uid)) return null;
  const tx = plan ? txF : tx0;
  const parte = plan ? plan.en : h.price;
  const fgU = Math.min(fgN ? 0 : fgSaldo(G), parte);
  const sai = parte - fgU + tx.tot;
  const venNow = vende ? venda(cur) : 0;
  if (G.money + venNow < sai) return { t: `Na hora de assinar, a conta não fechou: faltam ${R$(sai - G.money - venNow)}.`, icon: '💸', c: 'bad' };
  // 1) vende o atual (mesma conta do "Vender" do assets.js)
  let vendT = '';
  if (vende) { G.assets = G.assets.filter(x => x !== cur); if (G.home === cur.uid) G.home = null; B.money(venNow); vendT = `Antes, você vendeu ${oN(cur)} por ${R$(venNow)} líquidos${cur.loan > 0 ? ', já quitado o financiamento' : ''}. `; }
  // 2) paga entrada (ou o preço), impostos e cartório; saca o FGTS
  B.money(-sai);
  const fgOut = fgTake(G, fgU);
  // 3) o bem, no formato do assets.js
  const a = B.addItem({ kind: planta ? 'planta' : 'casa', name: planta ? `${h.name} (na planta)` : h.name, icon: planta ? '🏗️' : h.icon, value: h.price, price: h.price, cond: planta ? 100 : (h.cond ?? 90), addr: h.addr, cat: h.k });
  a.cp = { y0: G.year, p0: h.price, c0: G.cpi || 1, en: parte, fg: fgOut, it: tx.tot, st: est, k: plan ? op.k : 'vista' };
  if (h.ed) a.cp.ed = h.ed;
  if (plan) {
    Object.assign(a.cp, { r: op.pg.r, n: plan.n, am: plan.L / plan.n, s: plan.L, cop: 0 });
    if (sp) a.cp.co = sp.id;
    if (op.k === 'mcb') { a.cp.mcb = op.pg.fx.n; st(G).mcb = G.year; }
  }
  if (planta) a.cp.ob = h.ent || G.year + B.rand(2, 3);
  rebuild(a);
  h.sold = true;
  const s = st(G); s.n = (s.n || 0) + 1;
  // 4) mudança (na planta, só na entrega das chaves)
  let mudou = false;
  if (!planta) {
    const w = HMo().where ? HMo().where(G) : (G.home ? 'casa' : 'x');
    if (vende) mudou = true;
    else if (w !== 'casa' && w !== 'palacio') mudou = await UI().confirm('Mudar para cá?', `Quer morar ${a.name.startsWith('Casa') ? 'nesta casa' : 'neste imóvel'}?`, 'Mudar', 'Deixar vazio', '📦');
    if (mudou && G.assets.includes(a)) { G.home = a.uid; G.rent = null; a.tenant = false; B.setFlag('movedOut'); if (CDo().segue) CDo().segue(a); if (HMo().sync) HMo().sync(G); }
    else mudou = false;
  }
  // 5) marcos e diário: o resumo primeiro, depois escritura, vistoria e chaves
  const city = cityOfAddr(h) || G.city;
  S('hap', primeiro ? 12 : 6); B.incFlag('housesBought');
  B.memory(planta ? `Comprou na planta: ${h.name}` : primeiro ? `Comprou a casa própria: ${h.name}` : `Comprou um imóvel: ${h.name}`, planta ? '🏗️' : h.icon);
  const como = plan ? `entrada de ${R$(plan.en)}${fgOut ? ` (${R$(fgOut)} do FGTS)` : ''} e ${plan.n} anos de financiamento ${op.k === 'mcb' ? `pelo Minha Casa Bobo, a ${pct(op.pg.r)} ao ano` : `${br ? 'no banco' : 'no banco local'}, a ${pct(op.pg.r)} ao ano`}${a.cp.co && sp ? `, no nome de ${voc2(sp)}` : ''}. ${planta ? 'Parcela depois da entrega' : 'Primeira parcela'}: ${R$(a.yearly && !planta ? a.yearly : plan.p1)} por ano`
    : `à vista${fgOut ? `, ${R$(fgOut)} do FGTS` : ''}`;
  const head = planta ? `🏗️ Você comprou ${umN(h)} na planta${h.ed ? ` no ${h.ed}` : ''}, ${em(city)}, por ${R$(h.price)}: ${como}.`
    : `🔑 ${primeiro ? 'Casa própria! ' : ''}Você comprou ${umN(h)} ${em(city)} por ${R$(h.price)}: ${como}.`;
  const tail = planta ? ` A entrega está prevista para ${a.cp.ob}.${plan ? ` Até lá, o banco cobra só os juros da obra, uns ${R$(Math.round(plan.L * op.pg.r * 0.5))} por ano.` : ''}` : mudou ? '' : ' Por enquanto, o imóvel fica vazio: dá para se mudar, alugar ou reformar em Bens.';
  const t = vendT + head + tail;
  B.log(t, 'good');
  B.log(`📜 ${br ? 'Escritura' : 'Papelada'}: ${txTxt(G, tx)}.${tx.desc ? ' Por ser o primeiro imóvel residencial financiado, o registro saiu pela metade.' : ''}${br && plan ? ' O contrato do banco vale como escritura.' : ''} ${br ? fresh('cp_cart', CART) : fresh('cp_cartf', CART_FORA)}`, '', { com: 1 });
  if (!planta) B.log(`🔍 Vistoria: ${fresh(est === 'novo' ? 'cp_vn' : 'cp_vu', est === 'novo' ? VIST_NOVO : VIST_USADO)}`, '', { com: 1 });
  if (mudou) B.log(`🗝️ ${fresh('cp_dia1x', ['Entrega das chaves com foto e legenda "conquista".', 'Entrega das chaves: o molho tem 6 chaves e você só sabe para que servem 2.', 'Entrega das chaves: você guardou a primeira no bolso de dentro, como quem guarda um troféu.'])} ${primeiroDia(G, B.spouse && B.spouse())}`, 'good', { com: 1 });
  return { t, icon: planta ? '🏗️' : h.icon, c: 'good big', confetti: primeiro, nolog: true };
};
CP.comprar = comprar;

// ======================================================================
// condomínio, cônjuge, seguro e obra (ganchos do ano)
// ======================================================================
const condoAno = a => P(Math.round(Math.min(60000, Math.max(3000, B.real(a.value || 0) * 0.012))));
const coSp = (G, c) => (c && c.co ? (G.npcs || []).find(p => p.id === c.co) || null : null);

// 69: antes do assets.js cobrar a parcela — sincroniza o saldo, aplica o seguro, cuida da obra e monta a parcela SAC
B.on('year', G => {
  if (!G || !G.me || G.dead) return;
  for (const a of (G.assets || []).slice()) {
    const c = a.cp; if (!c) continue;
    try {
      if (fin(a)) {
        if (c.pre != null) settle(a);
        if (a.loan > 0 && a.loan !== c.L) resync(a);
        // quitado por fora (FGTS do emprego.js, por exemplo): o texto de quitação já saiu lá
        if (!(a.loan > 0) && c.q == null && c.s > 0 && a.kind === 'casa') { c.s = 0; c.L = 0; c.q = G.year; }
      }
      // cônjuge do contrato: morreu (o seguro habitacional quita a parte dele) ou se separou
      if (fin(a) && c.co && a.loan > 0) {
        const p = coSp(G, c);
        if (p && p.alive === false && !c.mip) {
          const v = Math.round(c.s / 2), s0 = c.s; c.s = Math.max(0, c.s - v); c.mip = 1; c.co = null; rebuild(a);
          B.log(`🕊️ O seguro habitacional, que vem embutido na parcela, quitou a parte de ${B.first(p)} no financiamento ${doN(a)}: o saldo devedor caiu de ${R$(s0)} para ${R$(c.s)}.`);
        } else if (!p || p.rel !== 'conjuge') { c.co = null; if (p) B.log(`📄 Com a separação, a parcela do financiamento ${doN(a)} ficou toda com você. O banco não quis saber de partilha.`, 'bad'); }
      }
      if (a.kind === 'planta') obraAno(G, a);
      // (na entrega das chaves o bem vira 'casa' agora mesmo e já paga a primeira parcela SAC)
      if (a.kind === 'casa' && fin(a) && a.loan > 0) { rebuild(a); c.pre = a.loan; }
    } catch (e) { console.error('cp ano', e); }
  }
}, 69);

// 71: depois do assets.js — baixa a amortização, metade da parcela do cônjuge, condomínio, quitação
B.on('year', G => {
  if (!G || !G.me || G.dead) return;
  const M = MO();
  for (const a of (G.assets || []).slice()) {
    const c = a.cp; if (!c || a.kind !== 'casa') continue;
    try {
      if (fin(a)) {
        if (c.pre != null) settle(a);
        const pago = c.pgY === G.year && c.cpY !== G.year ? c.pg || 0 : 0;
        if (pago > 0 && c.co) {
          const sp = coSp(G, c);
          if (sp && sp.alive !== false && sp.rel === 'conjuge' && M.spouseWorks && M.spouseWorks(G, sp) && G.home === a.uid) {
            const v = Math.round(pago / 2); B.money(v); c.cop = (c.cop || 0) + v; c.cpY = G.year;
            if (!c.coL && !st(G).coL) { c.coL = 1; st(G).coL = 1; B.log(`🤝 ${B.first(sp)} pagou metade da parcela do financiamento (${R$(v)}): o contrato é no nome de ${voc2(sp)}, e a conta também.`); }
          }
        }
        if (!(a.loan > 0) && c.q == null && c.pgY === G.year) {
          c.q = G.year; c.s = 0;
          B.memory('Quitou a casa própria', '🔑');
          B.log(`🔑 Financiamento quitado: ${a.name}! ${fresh('cp_quit', ['Você levou o termo de quitação ao cartório e deu baixa na alienação: a matrícula agora só tem o seu nome. Você leu três vezes.', 'Para comemorar a quitação, você fez um churrasco e mostrou o termo do banco para cada convidado.', 'Você imprimiu o termo de quitação e pendurou na geladeira, do lado do ímã da pizzaria.', `Último boleto pago. Você ficou uns minutos olhando para o comprovante, como quem olha ${B.g('um filho', 'uma filha')} que se formou.`])}`, 'good');
        }
      }
      // condomínio: quem mora paga; vazio, o dono paga; alugado, o inquilino paga. Casado com quem trabalha: metade
      if (predio(a) && !a.tenant) {
        let v = condoAno(a);
        const casal = G.home === a.uid && M.spouseWorks && M.spouseWorks(G);
        if (casal) v = Math.round(v / 2);
        if (v > 0) {
          B.money(-v); c.cd = v; c.cdY = G.year;
          if (!c.cdl) { c.cdl = 1; B.log(`🏢 ${isBR(G) ? 'Primeiro boleto anual' : 'Primeira conta anual'} do condomínio: ${R$(v)}${casal ? ' (a sua metade)' : ''}. ${fresh('cp_cond', ['Portaria, faxina das áreas comuns e uma assembleia por mês sobre a cor do portão.', 'Inclui a portaria, a limpeza e o direito vitalício de reclamar no grupo do prédio.', 'Portaria, limpeza e um fundo de reserva muito reservado.'])}`); }
        }
      }
    } catch (e) { console.error('cp ano 71', e); }
  }
}, 71);

// obra na planta: juros de obra, valorização e entrega das chaves (o atraso pode virar popup em cp_obra_atraso)
const obraAno = (G, a) => {
  const c = a.cp;
  a.value = Math.round((a.value || 0) * (1 + (G.infl ?? 0.035) + B.randf(-0.01, 0.015)));
  if (G.year >= (c.ob || G.year)) {
    if (c.atr == null && B.chance(0.35)) { c.atr = B.rand(1, 2); c.ob = G.year + c.atr; c.atrY = G.year; return pagaObra(G, a); }
    return entrega(G, a);
  }
  pagaObra(G, a);
  const pctObra = Math.min(95, Math.round(100 * (G.year - c.y0) / Math.max(1, (c.ob || G.year) - c.y0)));
  if (pctObra > 0 && B.chance(0.6)) B.log(`🏗️ ${fresh('cp_obra', [`Obra ${c.ed ? 'do ' + c.ed : 'do seu apartamento'}: ${pctObra}% concluída, segundo a construtora. Segundo a foto do grupo dos compradores, uns ${Math.max(5, pctObra - 20)}%.`, `Você passou na frente da obra${c.ed ? ' do ' + c.ed : ''} e contou os andares. Faltam alguns. Você contou de novo.`, `A construtora mandou o relatório da obra (${pctObra}%) com fotos de um pedreiro sorrindo em cada etapa.`])}`);
};
const pagaObra = (G, a) => {
  const c = a.cp; if (!fin(a) || !(c.s > 0)) return;
  const v = Math.round(c.s * c.r * 0.5); if (!(v > 0)) return;
  B.money(-v);
  const sp = coSp(G, c), M = MO();
  if (sp && sp.alive !== false && sp.rel === 'conjuge' && M.spouseWorks && M.spouseWorks(G, sp)) { const h = Math.round(v / 2); B.money(h); c.cop = (c.cop || 0) + h; }
  if (!c.jo) { c.jo = 1; B.log(`🏦 Juros de obra: ${R$(v)} este ano. Enquanto o prédio sobe, o banco cobra juros só sobre o que já repassou à construtora; a amortização começa na entrega das chaves.`); }
};
const entrega = (G, a) => {
  const c = a.cp;
  a.kind = 'casa'; a.cond = 100; a.name = String(a.name || '').replace(/ \(na planta\)$/, '');
  a.icon = (NOMES[a.cat] && NOMES[a.cat][0][1]) || '🏢';
  // pronto e com habite-se, vale como novo (o desconto de lançamento era o prêmio pela espera)
  a.value = Math.round(a.value * 1.08);
  c.ent = G.year;
  if (fin(a)) rebuild(a);
  const w = HMo().where ? HMo().where(G) : '';
  const pode = !G.prison && !B.away() && G.me.age >= 18 && w !== 'casa' && w !== 'palacio';
  let t = `🗝️ Entrega das chaves ${c.ed ? 'do ' + c.ed : doN(a)}${c.atr ? `, com ${c.atr === 1 ? 'um ano' : 'dois anos'} de atraso` : ''}! Vistoria: ${fresh('cp_vn', VIST_NOVO)}`;
  if (pode) {
    G.home = a.uid; G.rent = null; a.tenant = false; B.setFlag('movedOut'); if (HMo().sync) HMo().sync(G);
    t += ` ${primeiroDia(G, B.spouse && B.spouse())}`;
    B.memory(`Recebeu as chaves: ${a.name}`, '🗝️');
  } else t += ' Por enquanto, o imóvel fica vazio: dá para se mudar ou alugar em Bens.';
  B.log(t, 'good');
};

// realeza: no palácio, nada de "Comprar a casa própria" (os classificados continuam lá, à vista)
// legado: o herdeiro fica com o imóvel e com o financiamento; o cônjuge do contrato era do falecido
B.on('newLife', (G, isLegacy) => {
  if (!isLegacy || !G) return;
  for (const a of (G.assets || [])) if (a && a.cp) { a.cp = Object.assign({}, a.cp); delete a.cp.co; delete a.cp.coL; if (a.cp.pre != null) settle(a); }
}, 60);

// atraso da obra que não virou popup: vai para o diário
B.on('afterYear', G => {
  if (!G || G.dead) return;
  for (const a of (G.assets || [])) {
    const c = a.cp;
    if (c && a.kind === 'planta' && c.atrY === G.year && !c.atrP) {
      c.atrP = 1;
      B.log(`🏗️ A construtora mandou um comunicado: a entrega ${c.ed ? 'do ' + c.ed : doN(a)} atrasou ${c.atr === 1 ? 'um ano' : 'dois anos'}. ${fresh('cp_atr', ['O motivo oficial é "chuvas acima da média". Choveu normal.', 'O motivo oficial é "falta de material". O estande de vendas segue lindo.', 'O motivo oficial é "ajustes no cronograma". O grupo dos compradores já tem 900 mensagens.'])}`, 'bad');
    }
  }
});

// ======================================================================
// amortizar e quitar
// ======================================================================
const amortizar = async uid => {
  const G = B.G, a = (G.assets || []).find(x => x.uid === uid);
  if (!a || !(a.loan > 0) || G.prison) return null;
  if (B.used('cp_amort')) return { t: 'Você já mexeu no financiamento este ano. O gerente pediu um tempinho.', icon: '🏦' };
  // contrato antigo (parcela fixa do assets.js): só quitar, pelo saldo devedor
  if (!fin(a)) {
    const v = A.payoff(a);
    if (G.money < v) return { t: `Para quitar, o banco pede ${R$(v)} (o saldo devedor de hoje). Você tem ${R$(Math.max(0, G.money))}.`, icon: '💸' };
    if (!await UI().confirm('Quitar o financiamento?', `O saldo devedor de hoje é ${R$(v)}. As parcelas que faltam somam ${R$(a.loan)}: a diferença é juros que você deixa de pagar.`, 'Quitar', 'Agora não', '🔑')) return null;
    if (!B.pay(v)) return null;
    B.limit('cp_amort', 1); const L0 = a.loan; a.loan = 0; a.yearly = 0;
    B.memory('Quitou a casa própria', '🔑');
    return { t: `🔑 Você quitou o financiamento ${doN(a)} com ${R$(v)}. As parcelas que faltavam somavam ${R$(L0)}: ${R$(L0 - v)} de juros ficaram no seu bolso.`, icon: '🔑', c: 'good big', confetti: true };
  }
  const c = a.cp, s = CP.saldo(a), L0 = a.loan, n0 = anosRest(s, c.am), opts = [];
  if (G.money >= s) opts.push({ v: s, t: `Quitar tudo · ${R$(s)}` });
  for (const f of [0.5, 0.25, 0.1]) { const v = Math.round(s * f / 100) * 100; if (v >= P(2000) && v < s && G.money >= v) opts.push({ v, t: `Amortizar ${R$(v)} (${Math.round(f * 100)}% do saldo)` }); }
  if (!opts.length) return { t: `Para amortizar, o banco pede pelo menos ${R$(Math.min(s, P(2000)))} na conta.`, icon: '💸' };
  const i = await UI().modal({ icon: '🏦', title: 'Amortizar ou quitar', text: `Saldo devedor: ${R$(s)}. As parcelas que faltam somam ${R$(L0)}; a diferença é juros. Pagando antes, você só paga o saldo: os juros do futuro saem da conta. Amortizar mantém a parcela parecida e encurta o prazo.`, choices: opts.map(x => ({ t: x.t })).concat([{ t: 'Cancelar' }]) });
  const op = opts[i]; if (!op) return null;
  if (!G.assets.includes(a) || !(a.loan > 0)) return null;
  const v = Math.min(op.v, CP.saldo(a));
  if (!B.pay(v)) return { t: 'O saldo da conta não cobriu.', icon: '💸' };
  B.limit('cp_amort', 1);
  c.s = Math.max(0, Math.round(c.s - v)); c.ext = Math.round((c.ext || 0) + v); rebuild(a);
  if (!(c.s > 0)) {
    c.q = G.year; a.loan = 0; a.yearly = 0;
    B.memory('Quitou a casa própria', '🔑');
    return { t: `🔑 Você quitou o financiamento ${doN(a)}: ${R$(v)} de saldo devedor. As parcelas que faltavam somavam ${R$(L0)}, então ${R$(L0 - v)} de juros ficaram no seu bolso. Agora é ir ao cartório dar baixa e pendurar o termo na geladeira.`, icon: '🔑', c: 'good big', confetti: true };
  }
  const n1 = anosRest(c.s, c.am);
  return { t: `🏦 Você amortizou ${R$(v)} do financiamento ${doN(a)}. Saldo devedor: ${R$(c.s)}; ${n0 - n1 > 0 ? `o prazo encurtou ${B.anos(n0 - n1)} (faltam ${B.anos(n1)})` : `faltam ${B.anos(n1)}`}. Juros que você não vai mais pagar: ${R$(Math.max(0, L0 - a.loan - v))}.`, icon: '🏦', c: 'good' };
};

// ======================================================================
// telas
// ======================================================================
const subFin = a => {
  const c = a.cp;
  if (a.kind === 'planta') return `Na planta · entrega prevista para ${c && c.ob ? c.ob : '?'}`;
  if (a.loan > 0) return fin(a) ? `Saldo ${R$(CP.saldo(a))} · faltam ${B.anos(anosRest(c.s, c.am))}` : `Financiamento antigo · ${R$(a.loan)} em parcelas`;
  return c && c.q ? `Quitado em ${c.q}` : 'Sem financiamento';
};
const situ = (G, a) => (a.kind === 'planta' ? 'Em obra' : G.home === a.uid ? 'Você mora aqui' : a.tenant ? 'Alugado para inquilinos' : 'Vazio');

const viewImovel = uid => {
  const G = B.G, a = (G.assets || []).find(x => x.uid === uid);
  if (!a) return { title: 'Imóvel', items: [{ empty: 'Esse imóvel não é mais seu.' }] };
  const c = a.cp || {}, items = [], br = isBR(G);
  const real = c.p0 ? (a.value / (G.cpi || 1)) / (c.p0 / (c.c0 || 1)) - 1 : null, nom = c.p0 ? a.value / c.p0 - 1 : null;
  items.push({ h: 'O imóvel' });
  items.push({ icon: '📍', t: situ(G, a), s: a.addr || '' });
  if (real != null && G.year > c.y0) items.push({ icon: real >= 0 ? '📈' : '📉', t: 'Valorização', s: `Comprado por ${R$(c.p0)} em ${c.y0}. Descontada a inflação: ${real >= 0 ? '+' : ''}${pct(real)}`, r: `${nom >= 0 ? '+' : ''}${pct(nom)}` });
  if (a.kind === 'casa') items.push({ icon: '🧾', t: br ? 'IPTU' : 'Imposto anual do imóvel', s: 'Sai da conta todo ano, com as contas da casa', r: `~${R$(Math.round(a.value * 0.006))}` });
  if (a.cp && a.kind === 'casa' && predio(a)) items.push({ icon: '🏢', t: 'Condomínio', s: a.tenant ? 'Com inquilino, quem paga é ele' : G.home === a.uid && MO().spouseWorks && MO().spouseWorks(G) ? 'Dividido com quem mora com você' : 'Portaria, limpeza e as áreas comuns', r: `~${R$(condoAno(a))}/ano` });
  if (a.kind === 'planta') items.push({ icon: '🏗️', t: 'Obra', s: `${c.ed ? c.ed + ' · ' : ''}entrega prevista para ${c.ob}${c.atr ? ` (já atrasou ${B.anos(c.atr)})` : ''}` });
  if (a.cp) {
    items.push({ h: 'A compra' });
    items.push({ icon: '💵', t: c.k === 'vista' ? 'Pago à vista' : 'Entrada', s: c.fg ? `${R$(c.fg)} vieram do FGTS` : 'Do seu bolso', r: R$(c.en || 0) });
    items.push({ icon: '📜', t: br ? 'ITBI e cartório' : 'Impostos e cartório', s: 'Pagos na escritura', r: R$(c.it || 0) });
    if (c.k && c.k !== 'vista') items.push({ icon: c.k === 'mcb' ? '🏘️' : '🏦', t: c.k === 'mcb' ? `Minha Casa Bobo (faixa ${c.mcb})` : c.k === 'fora' ? 'Banco local' : 'Financiamento bancário', s: `${br ? 'SAC' : 'Parcelas decrescentes'} · juros de ${pct(c.r)} ao ano · prazo de ${c.n} anos`, r: c.port ? 'portabilidade' : '' });
  }
  if (a.loan > 0) {
    items.push({ h: 'Financiamento' });
    if (fin(a)) {
      const s = CP.saldo(a), n = anosRest(s, c.am), sp = coSp(G, c);
      items.push({ icon: '🏦', t: 'Saldo devedor', s: `É o que o banco cobra para quitar hoje · faltam ${n} ${n === 1 ? 'parcela anual' : 'parcelas anuais'}`, r: R$(s) });
      items.push({ icon: '🗓️', t: a.kind === 'planta' ? 'Juros de obra' : 'Parcela deste ano', s: a.kind === 'planta' ? 'A amortização começa na entrega' : `Cai um pouco a cada ano · a última será de uns ${R$(Math.round(c.am * (1 + c.r)))}`, r: R$(a.kind === 'planta' ? Math.round(s * c.r * 0.5) : parcelaDe(a)) });
      items.push({ icon: '💸', t: 'Juros que ainda vêm', s: 'Se pagar antes, eles somem da conta', r: R$(Math.max(0, a.loan - s)) });
      if (sp && sp.alive !== false && sp.rel === 'conjuge') items.push({ icon: '🤝', t: `No nome de ${voc2(sp)}`, s: `${B.first(sp)} paga metade da parcela enquanto estiver trabalhando${c.cop ? ` (até agora, ${R$(c.cop)})` : ''}` });
    } else items.push({ icon: '🏦', t: 'Financiamento antigo', s: `Parcela fixa de ${R$(a.yearly || 0)} por ano`, r: R$(A.payoff(a)) });
    const usou = !!B.used('cp_amort');
    if (a.kind === 'casa') items.push({ icon: '🔑', t: fin(a) ? 'Amortizar ou quitar' : 'Quitar o financiamento', s: usou ? 'Já mexeu no financiamento este ano' : 'Pagando antes, os juros do futuro somem', go: true, dis: usou, fn: () => UI().act(() => amortizar(uid)) });
    if (br && G.home === a.uid && a.kind === 'casa' && fgSaldo(G) >= P(500) && EMP().view) items.push({ icon: '🏦', t: 'Usar o FGTS para abater', s: `Saldo do FGTS: ${R$(fgSaldo(G))} · na sua carteira de trabalho`, go: true, fn: () => UI().push(EMP().view) });
  } else if (c.q) items.push({ note: `🔑 Quitado em ${c.q}. A matrícula só tem o seu nome.` });
  items.push({ h: 'Mais' });
  items.push({ icon: '🏷️', t: a.kind === 'planta' ? 'Repassar o contrato' : 'Vender, alugar ou reformar', s: 'Na tela do bem', go: true, fn: () => UI().push(() => A.viewOwned(uid)) });
  if (!royalNow(G)) items.push({ icon: '🔎', t: 'Procurar outro imóvel', s: 'Dá para vender este e usar na entrada', go: true, fn: () => UI().push(viewBuscar) });
  const top = `<div class="prof"><div class="pa" style="font-size:48px">${a.icon || '🏠'}</div><div><h4>${esc(a.name)}</h4><p>Valor de mercado: ${R$(a.value)}${a.kind === 'casa' && a.cond != null ? ` · estado ${a.cond}%` : ''}</p>${B.hoje(a.value) ? `<p>${esc(B.hoje(a.value))}</p>` : ''}</div></div>`;
  return { title: 'Papéis da casa', top, items };
};
CP.viewImovel = viewImovel;

const viewMinha = () => {
  const G = B.G, list = imoveis(G), items = [];
  if (G.prison) return { title: 'Papéis da casa', items: [{ empty: 'Seus imóveis estão lá fora esperando você.' }] };
  if (!list.length) items.push({ empty: 'Você ainda não tem imóvel. O corretor está esperando a sua ligação.' });
  else {
    items.push({ h: 'Seus imóveis', r: String(list.length) });
    const ord = list.slice().sort((x, y) => (y.uid === G.home) - (x.uid === G.home));
    for (const a of ord) items.push({ icon: a.icon || '🏠', t: a.name, s: `${situ(G, a)} · ${subFin(a)}`, r: R$(a.value), go: true, fn: () => UI().push(() => viewImovel(a.uid)) });
  }
  if (!royalNow(G)) items.push({ h: 'Comprar' }, { icon: '🔎', t: list.length ? 'Procurar outro imóvel' : 'Comprar a casa própria', s: 'Visitas com o corretor, simulação e financiamento', go: true, fn: () => UI().push(viewBuscar) });
  return { title: 'Papéis da casa', items };
};
CP.viewMinha = viewMinha;

const viewBuscar = () => {
  const G = B.G, s = st(G), br = isBR(G), items = [];
  if (G.prison) return { title: 'Comprar a casa própria', items: [{ empty: 'Atrás das grades, o corretor não te atende.' }] };
  if (G.me.age < 18) return { title: 'Comprar a casa própria', items: [{ empty: 'Imóvel só depois dos 18. Por enquanto, o seu patrimônio é o quarto (e olhe lá).' }] };
  if (royalNow(G)) return { title: 'Comprar a casa própria', items: [{ note: 'Você mora no palácio. A Casa Real não financia nada: se quiser um imóvel, os classificados aceitam à vista.' }, { icon: '📰', t: 'Classificados', go: true, fn: () => UI().push(A.viewHouses) }] };
  const cur = myHouse(G), R = rendaBanco(G, cur), lim = Math.max(0, R * COMPROMETE - comprometido(G, cur)), fg = fgSaldo(G), sp = conjTrab(G), rb = rendaBens(G, cur);
  const bits = [];
  bits.push(R > 0 ? `Renda ${sp ? `de ${voc2(sp)}` : 'comprovada'}${rb > 0 ? ', com o que as aplicações e os aluguéis rendem' : ''}: ${R$(R)} por ano. O banco aceita parcela de até ${R$(lim)} por ano (30%).` : 'Sem renda comprovada (salário, aposentadoria, aplicação ou aluguel), o banco não financia.');
  bits.push(`Na conta: ${R$(Math.max(0, G.money))}${fg ? ` · FGTS: ${R$(fg)}` : ''}${cur && !cur.fam ? ` · o imóvel onde você mora pode entrar na troca` : ''}.`);
  if (G.flags.serasa) bits.push(falAte(G) > G.year ? `Nome marcado pela falência: financiamento, só a partir de ${falAte(G)}.` : 'Nome no Serabobo: financiamento, só depois de limpar o nome.');
  if (br) {
    const m = faixaMCB(G, { k: 'apto', price: 0, addr: G.city }, cur && !cur.fam ? cur : null);
    if (m.fx) bits.push(`Minha Casa Bobo: você se encaixa na faixa ${m.fx.n} (juros de ${pct(m.fx.r)} ao ano, imóvel de até ${R$(P(m.fx.teto) * cityF(G))}).`);
    else if (m.no === 'renda') bits.push('Minha Casa Bobo: a renda passou do limite do programa.');
    else if (m.no === 'usou') bits.push('Minha Casa Bobo: você já usou o programa.');
  } else bits.push(`Morando fora, quem financia é o banco local (juros de ${pct(TAXA_FORA[G.country] || 0.06)} ao ano). FGTS e Minha Casa Bobo ficaram no Brasil.`);
  items.push({ note: esc(bits.join(' ')) });
  items.push({ h: 'O que procurar' });
  items.push({ icon: s.f.t === 'apto' ? '🏢' : '🏠', t: s.f.t === 'apto' ? 'Apartamento' : 'Casa', s: 'Toque para trocar', fn: () => { const f = st(B.G).f; f.t = f.t === 'apto' ? 'casa' : 'apto'; if (f.t === 'casa' && f.e === 'planta') f.e = 'usado'; if (UI().refresh) UI().refresh(); } });
  const E = EST[s.f.e];
  items.push({ icon: E.i, t: E.n, s: `${E.d} · toque para trocar`, fn: () => { const f = st(B.G).f, ord = f.t === 'apto' ? ['usado', 'novo', 'planta'] : ['usado', 'novo']; f.e = ord[(ord.indexOf(f.e) + 1) % ord.length]; if (UI().refresh) UI().refresh(); } });
  const left = 2 - B.used('cp_visita'), c = corretor(G);
  items.push({ icon: '🚗', t: `Visitar 3 imóveis com ${corN(G)}`, s: left > 0 ? `${em(G.city)}, na faixa de até ${R$(orcamento(G))} · ${left === 1 ? 'última rodada' : 'duas rodadas'} este ano` : `${c.n} volta a ligar ano que vem`, dis: left <= 0, fn: () => UI().act(visitar) });
  const v = s.v && s.v.y === G.year ? s.v.l : [];
  if (v.length) {
    items.push({ h: 'Visitados este ano', r: 'preço' });
    v.forEach(h => items.push({ icon: h.est === 'planta' ? '🏗️' : h.icon, t: h.name + (h.est === 'planta' ? ' (na planta)' : ''), s: `${EST[h.est] ? EST[h.est].n : ''}${h.est === 'usado' ? ` · estado ${h.cond}%` : h.est === 'planta' ? ` · entrega em ${h.ent}` : ''} · ✅ ${h.pro} · ⚠️ ${h.con}`, r: h.sold ? 'vendido' : R$(h.price), dis: !!h.sold, fn: h.sold ? null : () => UI().act(() => comprar(h, 'vis')) }));
  }
  items.push({ h: 'Também' });
  items.push({ icon: '📰', t: 'Classificados', s: 'Imóveis à venda em outras cidades, casas de praia e sítios', go: true, fn: () => UI().push(A.viewHouses) });
  if (imoveis(G).length) items.push({ icon: '📑', t: 'Papéis da casa', s: 'Financiamento, saldo, FGTS e valorização', go: true, fn: () => UI().push(viewMinha) });
  return { title: 'Comprar a casa própria', items };
};
CP.viewBuscar = viewBuscar;

// ======================================================================
// wrappers no assets.js e no home.js (encadeados: chamam a versão anterior)
// ======================================================================
// classificados: preço pela cidade do anúncio (mesma régua das visitas) e estado novo/usado
const L0 = A.listings;
A.listings = function () {
  const G = B.G, novo = !!(G && G.yr && !G.yr.listings);
  const out = L0.apply(this, arguments);
  try {
    if (novo && Array.isArray(out) && G && isBR(G) && !G.yr.cpLst) {
      G.yr.cpLst = 1;
      for (const h of out) { h.price = Math.round(h.price * cityF(G, cityOfAddr(h)) / 1000) * 1000; h.est = h.cond >= 92 ? 'novo' : 'usado'; }
      out.sort((x, y) => x.price - y.price);
    }
  } catch (e) { console.error('cp listings', e); }
  return out;
};
// comprar pelos classificados passa pelo mesmo processo (financiamento, FGTS, ITBI, vistoria)
const BH0 = A.buyHouse;
A.buyHouse = async function (i) {
  const h = A.listings()[i];
  if (!h) return BH0.apply(this, arguments);
  return comprar(h, 'lst');
};
const VH0 = A.viewHouses;
A.viewHouses = function () {
  const v = VH0.apply(this, arguments);
  try {
    const G = B.G;
    if (v && Array.isArray(v.items) && G && G.me.age >= 18 && !royalNow(G)) v.items.unshift({ icon: '🔑', t: 'Comprar a casa própria', s: `Visitas com ${corN(G)}, simulação e financiamento`, go: true, fn: () => UI().push(viewBuscar) });
  } catch (e) { console.error('cp viewHouses', e); }
  return v;
};
const VO0 = A.viewOwned;
A.viewOwned = function (uid) {
  const v = VO0.apply(this, arguments);
  try {
    const G = B.G, x = (G.assets || []).find(a => a.uid === uid);
    if (v && Array.isArray(v.items) && x && (x.kind === 'casa' || x.kind === 'planta')) {
      const add = [];
      if (x.kind === 'planta' && x.cp) add.push({ note: esc(`🏗️ Em obra${x.cp.ed ? ' (' + x.cp.ed + ')' : ''}: entrega prevista para ${x.cp.ob}. Dá para repassar o contrato, mas não dá para morar nem alugar antes das chaves.`) });
      if (x.cp || x.loan > 0) add.push({ icon: '📑', t: 'Financiamento e escritura', s: subFin(x), go: true, fn: () => UI().push(() => viewImovel(uid)) });
      v.items.unshift(...add);
    }
  } catch (e) { console.error('cp viewOwned', e); }
  return v;
};
const HM = B.sys.home;
if (HM && typeof HM.view === 'function') {
  const HV0 = HM.view;
  HM.view = function () {
    const v = HV0.apply(this, arguments);
    try {
      const G = B.G;
      if (v && Array.isArray(v.items) && G && !G.prison && G.me.age >= 18 && !royalNow(G)) {
        const w = HM.where ? HM.where(G) : '';
        const h = myHouse(G);
        if (w === 'casa' && h && (h.cp || h.loan > 0)) v.items.push({ h: 'Casa própria' }, { icon: '📑', t: 'Financiamento e escritura', s: subFin(h), go: true, fn: () => UI().push(() => viewImovel(h.uid)) });
        else if (w !== 'casa' && w !== 'palacio') v.items.push({ h: 'Casa própria' }, { icon: '🔑', t: 'Comprar a casa própria', s: `${w === 'aluguel' ? 'Sair do aluguel' : w === 'pais' ? 'Sair da casa dos pais' : 'Ter um endereço seu'}: visitas, financiamento e ${isBR(G) ? 'FGTS' : 'banco local'}`, go: true, fn: () => UI().push(viewBuscar) });
      }
    } catch (e) { console.error('cp HM.view', e); }
    return v;
  };
}

// Bens: logo abaixo de "Minha casa"
B.addMenu('assets', { id: 'cp_casa', order: 6, min: 18, top: true, item: G => {
  const list = imoveis(G);
  if (list.length) {
    const h = myHouse(G) || list[0];
    return { icon: '📑', t: 'Papéis da casa', s: `${h.name} · ${subFin(h)}`, go: true, fn: () => UI().push(viewMinha) };
  }
  if (royalNow(G)) return null;
  return { icon: '🔑', t: 'Comprar a casa própria', s: `Visitas com ${corN(G)}, financiamento e ${isBR(G) ? 'FGTS' : 'banco local'}`, go: true, fn: () => UI().push(viewBuscar) };
} });

// ======================================================================
// eventos (cp_): diário quase sempre; dois popups raros (no máximo um a cada 6 anos)
// ======================================================================
const popOk = G => { const s = st(G); return s.pop == null || G.year - s.pop >= 6; };
const finCasas = G => (G.assets || []).filter(a => a && a.kind === 'casa' && fin(a) && a.loan > 0);
const livre = G => !G.prison && !B.away() && !G.dead;

// feirão de imóveis: o empurrão para quem ainda paga aluguel
B.ev({ id: 'cp_feirao', min: 24, max: 50, p: 0.03,
  cond: G => livre(G) && !royalNow(G) && !!G.rent && !imoveis(G).length && renda(G) > 0 && B.comum(G),
  fx: G => {
    const br = isBR(G);
    return fresh('cp_fei', [
      `🏘️ Você passou num feirão de imóveis "só para olhar". Saiu com 14 panfletos, uma caneta, um chaveiro em forma de casinha e a certeza de que o aluguel é dinheiro jogado fora.${br ? ' (Em Bens, "Comprar a casa própria".)' : ''}`,
      `🏘️ No feirão de imóveis, um corretor te ofereceu "a última unidade" de um prédio, e depois a de outro, e a de outro. Você pegou o cafezinho e o folheto.`,
      `🏘️ Você fez uma simulação de financiamento no celular, na fila do mercado. A parcela assustou, o aluguel também. Empate técnico.`
    ]);
  } });

// extrato anual do financiamento
B.evCap(B.ev({ id: 'cp_extrato', min: 18, max: 100, p: 0.12,
  cond: G => !G.dead && finCasas(G).length > 0,
  setup: G => ({ a: B.pick(finCasas(G)) }),
  fx: (G, c) => {
    const a = c.a, s = CP.saldo(a), n = anosRest(s, a.cp.am);
    return fresh('cp_ext', [
      `📬 Chegou o extrato anual do financiamento ${doN(a)}: saldo devedor de ${R$(s)} e ${B.anos(n)} pela frente. Você guardou na gaveta das coisas que dão medo.`,
      `📬 O banco mandou o extrato do financiamento. Na página 3, a palavra "amortização" aparece 14 vezes. Saldo: ${R$(s)}.`,
      `📬 Extrato do financiamento: ${n === 1 ? 'falta um ano' : `faltam ${n} anos`}. Você fez as contas de quantos aniversários ainda vai comemorar pagando parcela. Melhor não.`,
      `📬 Boa notícia do extrato: a parcela deste ano (${R$(parcelaDe(a))}) é a menor desde a assinatura. ${isBR(G) ? 'O SAC' : 'A parcela decrescente'} trabalha em silêncio.`
    ]);
  } }), { cd: 6, max: 4 });

// o corretor liga quando o imóvel valorizou (ou você vê um anúncio quando desvalorizou)
B.evCap(B.ev({ id: 'cp_valoriza', min: 20, max: 100, p: 0.1,
  cond: G => livre(G) && (G.assets || []).some(a => a.kind === 'casa' && a.cp && a.cp.p0 && G.year - a.cp.y0 >= 4),
  setup: G => {
    const l = (G.assets || []).filter(a => a.kind === 'casa' && a.cp && a.cp.p0 && G.year - a.cp.y0 >= 4).map(a => ({ a, r: (a.value / (G.cpi || 1)) / (a.cp.p0 / (a.cp.c0 || 1)) - 1 })).filter(x => x.r >= 0.15 || x.r <= -0.1);
    return l.length ? B.pick(l) : null;
  },
  fx: (G, c) => {
    const a = c.a, cn = corN(G), cc = corretor(G);
    if (c.r > 0) return fresh('cp_val', [
      `📈 ${B.cap(cn)}, que te vendeu ${oN(a)}, ligou do nada: "imóveis como o seu estão saindo por uns ${R$(a.value)}". Você pagou ${R$(a.cp.p0)} em ${a.cp.y0}${(G.cpi || 1) / (a.cp.c0 || 1) > 1.1 ? `; descontada a inflação, valorizou ${pct(c.r)}` : ''}. ${cc.g === 'f' ? 'Ela' : 'Ele'} já tinha um comprador "muito interessado". Você desligou se sentindo ${B.g('rico', 'rica')} sem um real a mais na conta.`,
      `📈 O bairro ${doN(a)} virou "tendência": abriram uma cafeteria com nome em inglês e uma hamburgueria artesanal. Os vizinhos comemoraram, ${isBR(G) ? 'o IPTU' : 'o imposto do imóvel'} também. Valor estimado: ${R$(a.value)}.`,
      `📈 Você viu no aplicativo que um imóvel igual ao seu foi vendido por ${R$(a.value)}. Contou para três pessoas e para o grupo da família.`
    ]);
    return fresh('cp_desv', [
      `📉 Você viu um anúncio de um imóvel igualzinho ao seu por ${R$(a.value)}. Descontada a inflação, vale menos do que você pagou. Ainda bem que é para morar, e não para vender.`,
      predio(a) ? `📉 Subiu um prédio de 30 andares colado no seu: a vista ${doN(a)} virou a janela do vizinho. O valor caiu, e agora você sabe a novela que ele assiste.` : `📉 Construíram um viaduto na frente ${doN(a)}. O valor caiu, o barulho subiu. Pelo menos ninguém mais estaciona na sua porta.`
    ]);
  } }), { cd: 10, max: 2 });

// um ano de casa própria (quem se mudou para um imóvel comprado pelo processo)
B.ev({ id: 'cp_um_ano', min: 19, max: 100, p: 0.5,
  cond: G => { if (!livre(G)) return false; const h = myHouse(G); return !!(h && h.cp && G.year - (h.cp.ent || h.cp.y0) === 1); },
  fx: G => {
    const h = myHouse(G);
    return fresh('cp_1a', [
      `🏠 Um ano de casa própria: você já sabe qual degrau range, qual tomada dá choque e qual vizinho cumprimenta. É lar.`,
      `🏠 Um ano ${emN(h)}: a caixa escrita "DIVERSOS" continua fechada no canto. Ela mora aqui também, agora.`,
      `🏠 Faz um ano que você pegou as chaves. A planta da sala sobreviveu, o que muda tudo.`
    ]);
  } });

// atraso da obra (popup; só para quem comprou na planta e a construtora atrasou)
B.ev({ id: 'cp_obra_atraso', min: 18, max: 100, p: 0.8,
  cond: G => !G.dead && popOk(G) && (G.assets || []).some(a => a.kind === 'planta' && a.cp && a.cp.atrY === G.year && !a.cp.atrP),
  setup: G => { const a = (G.assets || []).find(x => x.kind === 'planta' && x.cp && x.cp.atrY === G.year && !x.cp.atrP); if (!a) return null; a.cp.atrP = 1; st(G).pop = G.year; return { a }; },
  icon: '🏗️', title: 'A obra atrasou',
  text: (G, c) => `A construtora mandou um comunicado: a entrega ${c.a.cp.ed ? 'do ' + c.a.cp.ed : doN(c.a)} atrasou ${c.a.cp.atr === 1 ? 'um ano' : 'dois anos'}. O motivo oficial é "chuvas acima da média". Choveu normal. O contrato prevê multa por atraso depois da tolerância de seis meses.`,
  choices: [
    { t: 'Esperar com paciência', fx: () => { S('hap', -2); return 'Você respirou fundo e esperou. A construtora mandou um panetone de desculpas. Fora de época.'; } },
    { t: 'Cobrar a multa do contrato', fx: (G, c) => {
      const a = c.a, meses = Math.max(1, (a.cp.atr || 1) * 12 - 6), v = Math.round((a.cp.en || 0) * 0.005 * meses);
      if (B.chance(0.7) && v > 0) { B.money(v); return { t: `Você mandou notificação com o contrato marcado a caneta. A construtora pagou ${R$(v)} de multa pelo atraso e ainda chamou de "gesto de boa vontade".`, c: 'good' }; }
      S('hap', -3); return { t: 'A construtora respondeu com um e-mail de 4 parágrafos sem nenhuma informação. O advogado disse que sai, mas "com calma". Calma você já tem de sobra.', c: 'bad' };
    } },
    { t: 'Desabafar no grupo dos compradores', fx: () => { S('hap', 1); return 'O grupo dos compradores tem 312 pessoas, 4 advogados, 1 engenheiro e 80 figurinhas de pedreiro dormindo. Você se sentiu menos só.'; } }
  ] });

// portabilidade: outro banco quer o seu financiamento (popup raro)
B.ev({ id: 'cp_portabilidade', min: 22, max: 75, p: 0.05,
  cond: G => livre(G) && isBR(G) && popOk(G) && finCasas(G).some(a => a.cp.r >= 0.095 && !a.cp.port && G.year - a.cp.y0 >= 3 && CP.saldo(a) >= P(80000)),
  setup: G => {
    const a = B.pick(finCasas(G).filter(x => x.cp.r >= 0.095 && !x.cp.port && G.year - x.cp.y0 >= 3 && CP.saldo(x) >= P(80000)));
    if (!a) return null;
    st(G).pop = G.year; a.cp.port = 1;
    const nr = Math.round((a.cp.r - B.pick([0.01, 0.015])) * 1000) / 1000;
    return { a, nr, eco: Math.round(CP.saldo(a) * (a.cp.r - nr)) };
  },
  icon: '🏦', title: 'Portabilidade do financiamento',
  text: (G, c) => `O gerente de outro banco ligou: quer "trazer o seu financiamento" ${doN(c.a)} com juros de ${pct(c.nr)} ao ano, em vez dos ${pct(c.a.cp.r)} de hoje. Na parcela deste ano, dá uns ${R$(c.eco)} a menos. A troca tem custo de avaliação e cartório.`,
  choices: [
    { t: (G, c) => `Fazer a portabilidade (${R$(P(3000))})`, fx: (G, c) => {
      if (!G.assets.includes(c.a) || !(c.a.loan > 0)) return 'O financiamento já tinha mudado de figura. Ficou como estava.';
      if (!B.pay(P(3000))) return { t: 'Faltou dinheiro para a avaliação e o cartório. A proposta ficou para outra vida.', c: 'bad' };
      CP.saldo(c.a); c.a.cp.r = c.nr; rebuild(c.a);
      return { t: `Portabilidade feita: o saldo de ${R$(CP.saldo(c.a))} foi para o banco novo, a ${pct(c.nr)} ao ano. O banco antigo ligou oferecendo a mesma taxa. Uma semana depois.`, c: 'good' };
    } },
    { t: 'Usar a proposta para negociar com o seu banco', fx: (G, c) => {
      if (B.chance(0.5) && G.assets.includes(c.a) && c.a.loan > 0) { CP.saldo(c.a); c.a.cp.r = Math.round((c.a.cp.r - 0.005) * 1000) / 1000; rebuild(c.a); return { t: `Você mostrou a proposta e o seu gerente "conseguiu uma condição especial": ${pct(c.a.cp.r)} ao ano, sem custo nenhum. Ele chamou de fidelidade; você chamou de concorrência.`, c: 'good' }; }
      return 'O gerente disse que ia "ver com a diretoria". A diretoria não viu.';
    } },
    { t: 'Deixar como está', fx: () => 'Você desligou pensando que trocar de banco dá mais trabalho que trocar de casa. Talvez dê mesmo.' }
  ] });

CP.st = st; CP.renda = renda; CP.orcamento = orcamento; CP.rebuild = rebuild;
})();
