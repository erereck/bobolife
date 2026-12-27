/* BoboLife — Empreender pequeno: MEI (CNPJ na hora, DAS, teto e desenquadramento), lojinha na Bobo Shop, entregas e
   corridas por app, bico de fim de semana junto com a CLT, freelancer morando fora e a tela "Meu MEI". Prefixo mi_, estado G.mi.
   Carregar DEPOIS de special.js, career.js, money.js, emprego.js, financas.js, cozinha.js, cursos.js, volante.js e gravidez.js
   (usa todos quando existem e funciona sem eles). Nada no núcleo muda; os ganchos são wrappers em tempo de execução, que
   encadeiam com os que já existem:
   - B.sys.money.noIncome: quem vive do MEI tem renda (ajuda em casa, despejo e alívio de dívida);
   - B.sys.money.padrao: o lucro do MEI sobe o padrão de vida, como o salário;
   - B.sys.career.retireRule: os anos de MEI (5% do mínimo) contam para a aposentadoria por idade, mas não para a antecipada;
     com renda do MEI, o benefício assistencial não sai;
   - B.sys.special.open: abrir um negócio grande desenquadra o MEI (MEI não pode ter outra empresa).
   Economia (R$ de hoje, sempre por B.price): DAS de uns R$ 76 a R$ 81 por mês (5% do salário mínimo + R$ 1 de ICMS e/ou
   R$ 5 de ISS), teto de R$ 81 mil por ano. O lucro (faturamento − custos) entra com a parcela isenta por B.money e o resto
   por B.earn (o IR do money.js/financas.js cobra uma vez só; o DAS não é IR). Venda extra sempre vem com custo e entra no
   faturamento do ano. Microempresa: Simples (4% a 6% do faturamento), contador e INSS do pró-labore. */
'use strict';
(function () {
const B = window.B;
if (!B || !B.sys || !B.sys.career) return;
const MI = B.sys.mei = {};
const P = x => B.price(x), R$ = v => B.fmt(v), UI = () => B.ui, esc = s => B.esc(String(s == null ? '' : s));
const g = (m, f) => B.g(m, f), o = () => B.o();
const CR = () => B.sys.career, SPm = () => B.sys.special, MO = () => B.sys.money;
const fresh = (k, arr) => { const L = arr.filter(Boolean); return L.length ? (B.freshPick ? B.freshPick('mi_' + k, L) : B.pick(L)) : ''; };
const ok = t => ({ t, c: 'good' }), ruim = t => ({ t, c: 'bad' });
const low = s => (s ? String(s)[0].toLowerCase() + String(s).slice(1) : '');
// um salário mínimo por ano, em R$ de hoje (o mesmo do benefício assistencial do career.js)
const BPC = () => (CR() && CR().BPC) || 18000;
const royalOn = G => { const R = B.sys.royal; return !!(G && G.royal && (R && R.active ? R.active(G) : G.royal.st !== 'deposto')); };
const mlOn = G => { const S = SPm(); return !!(S && S.mlAtivo ? S.mlAtivo(G) : (G.job && /^ml_/.test(G.job.id || ''))); };
const isBR = G => (G.country || 'BR') === 'BR';
const EM_PAIS = { PT: 'em Portugal', US: 'nos Estados Unidos', AR: 'na Argentina', JP: 'no Japão', IT: 'na Itália', FR: 'na França', DE: 'na Alemanha', ES: 'na Espanha', MX: 'no México', GB: 'no Reino Unido', CA: 'no Canadá', AO: 'em Angola', KR: 'na Coreia do Sul', AU: 'na Austrália' };
const emPais = G => EM_PAIS[G.country] || 'no exterior';

// ======================================================================
// ATIVIDADES
// tp: c = comércio/indústria (ICMS), s = serviço (ISS), cs = os dois · pr: parcela do faturamento isenta no IR (presunção:
// 8% comércio e frete, 16% passageiros, 32% serviços) · f: faturamento/ano em tempo integral, ritmo normal [iniciante, craque]
// (R$ de hoje) · cu: custos (fração do faturamento) · eq: investimento inicial · me: fora da lista do MEI (só microempresa)
// ======================================================================
const AT = {
  doces: { n: 'Doces e salgados', i: '🧁', tp: 'c', pr: 0.08, f: [26000, 70000], cu: 0.45, eq: 1500, sk: 'culinaria', dn: (G, f) => `Doces d${o()} ${f}`,
    sub: 'Brigadeiro, bolo de pote e coxinha por encomenda', ct: 'ingredientes, embalagens e gás', kit: 'batedeira, formas e embalagens' },
  manicure: { n: 'Manicure e pedicure', i: '💅', tp: 's', pr: 0.32, f: [24000, 60000], cu: 0.2, eq: 900, sk: 'desenho', dn: (G, f) => `Esmalteria d${o()} ${f}`,
    sub: 'Atendimento em casa ou na cadeira do salão do bairro', ct: 'esmaltes, lixas e algodão', kit: 'alicates, estufa e 60 vidrinhos de esmalte' },
  eletrica: { n: 'Eletricista', i: '🔌', tp: 's', pr: 0.32, f: [32000, 78000], cu: 0.22, eq: 1800, dn: (G, f) => `${f} Instalações Elétricas`,
    sub: 'Tomada, chuveiro queimado e o eterno "já que você está aqui"', ct: 'fios, disjuntores e combustível', kit: 'alicates, multímetro e uma escada boa' },
  costura: { n: 'Costura e ajustes', i: '🧵', tp: 'cs', pr: 0.32, f: [20000, 52000], cu: 0.25, eq: 2200, dn: (G, f) => `Ateliê d${o()} ${f}`,
    sub: 'Barra de calça, ajuste de terno e vestido de festa', ct: 'linhas, tecidos e aviamentos', kit: 'máquina de costura, overloque e muita linha' },
  artes: { n: 'Artesanato', i: '🧶', tp: 'c', pr: 0.08, f: [14000, 44000], cu: 0.4, eq: 600, sk: 'desenho', dn: (G, f) => `Artes d${o()} ${f}`,
    sub: 'Crochê, biscuit e lembrancinha de festa', ct: 'material e banca de feirinha', kit: 'linhas, agulhas, cola quente e uma banca dobrável' },
  entregas: { n: 'Entregas por app', i: '🛵', tp: 's', pr: 0.08, f: [32000, 62000], cu: 0.3, eq: 400, dn: (G, f) => `${f} Entregas`,
    sub: 'De moto, de bike ou de bike alugada, pelo iBobo Food', ct: 'gasolina e manutenção', kit: 'bag térmica, capa de chuva e suporte de celular' },
  foto: { n: 'Fotografia', i: '📷', tp: 's', pr: 0.32, f: [24000, 76000], cu: 0.25, eq: 7000, sk: 'fotografia', dn: (G, f) => `${f} Fotografia`,
    sub: 'Casamento, formatura e ensaio de gestante', ct: 'equipamento, deslocamento e edição', kit: 'câmera, duas lentes e um flash' },
  aulas: { n: 'Aulas particulares', i: '📚', tp: 's', pr: 0.32, f: [16000, 52000], cu: 0.05, eq: 200, dn: (G, f) => `Reforço d${o()} ${f}`,
    sub: 'Reforço escolar e preparação para provas', ct: 'material e passagem de ônibus', kit: 'quadro branco, pincéis e apostilas' },
  celular: { n: 'Conserto de celular', i: '📱', tp: 'cs', pr: 0.2, f: [30000, 78000], cu: 0.38, eq: 2500, sk: 'programacao', dn: (G, f) => `${f} Cell Conserto`,
    sub: 'Tela trincada, bateria viciada e celular que caiu no vaso', ct: 'peças, telas e baterias', kit: 'bancada, ferro de solda, lupa e estoque de telas' },
  loja: { n: 'Lojinha online de roupas', i: '👗', tp: 'c', pr: 0.08, f: [30000, 70000], cu: 0.7, eq: 4000, sk: 'fotografia', dn: (G, f) => `Lojinha d${o()} ${f}`,
    sub: 'Roupas na Bobo Shop, com frete para todo o Brasil', ct: 'mercadoria, frete e a taxa da Bobo Shop', kit: 'estoque inicial, cabide, ring light e caixas' },
  design: { n: 'Design gráfico', i: '🎨', tp: 's', pr: 0.32, f: [34000, 90000], cu: 0.08, eq: 4500, sk: 'desenho', me: true, dn: (G, f) => `${f} Design`,
    sub: 'Logo, cardápio e post para rede social (fora do MEI: abre como microempresa)', ct: 'programas, fontes e equipamento', kit: 'notebook, mesa digitalizadora e programas' },
  motorista: { n: 'Motorista de app', i: '🚗', tp: 's', pr: 0.16, f: [60000, 100000], cu: 0.42, eq: 300, dn: (G, f) => `${f} Transportes`,
    sub: 'Corridas pelo Ubobo, com carro próprio ou alugado', ct: 'gasolina, pneus e manutenção do carro', kit: 'carregador, película e um pacote de balinhas' }
};
const ORD = ['doces', 'manicure', 'eletrica', 'costura', 'artes', 'entregas', 'foto', 'aulas', 'celular', 'loja', 'design', 'motorista'];
const APPS = ['motorista', 'entregas'];
// trabalhos informais do jogo que dá para formalizar como MEI (o emprego vira o próprio negócio)
const FORMAL = { vendedor_brigadeiro: 'doces', entregador_bike: 'entregas', motorista_app: 'motorista', professor_particular: 'aulas', fotografo: 'foto' };
MI.AT = AT;

const TETO = 81000;
const teto = () => P(TETO);
const SIMPLES = { c: 0.04, s: 0.06, cs: 0.05 };
const CONTADOR = 3600;
// DAS: 5% do salário mínimo (INSS) + R$ 1 de ICMS (comércio/indústria) e/ou R$ 5 de ISS (serviço), por mês
const dasMes = k => { const tp = (AT[k] || AT.doces).tp; return Math.round(BPC() / 12 * 0.05 + (tp !== 's' ? 1 : 0) + (tp !== 'c' ? 5 : 0)); };
const dasAno = k => P(dasMes(k) * 12);
MI.dasAno = dasAno;

// ======================================================================
// ESTADO — G.mi (criado na hora; saves antigos não têm)
// a: atividade · nm: nome · st: 'mei' | 'me' (microempresa) | 'fl' (freelancer no exterior) · y0: ano de abertura · rt: ritmo 0-2
// xa: anos de experiência por atividade · nt: nota ×10 · fi: clientes fiéis · esc: escala da lojinha · cb: bônus de curso
// bn: bônus (ou ônus) do ano seguinte · dv: DAS atrasado (R$ de hoje) · pi: anos de INSS presos no DAS atrasado
// i5: anos de INSS pelo MEI (5%) · yy/fy/ly/cy/tt: ano em curso (faturamento, lucro, custos, teto daquele ano)
// fat/luc: último ano fechado · h: [[ano, fat, lucro, regime]] · pp: ano do último popup · pz: anos parado · lo: anos sem cobrir o DAS
// n: negócios abertos na vida · tot: lucro da vida (R$ de hoje) · aw: avisos já dados · gp: gestante · mt: ano do salário-maternidade
// ======================================================================
const st = (G = B.G) => {
  let m = G.mi;
  if (!m || typeof m !== 'object') m = G.mi = {};
  if (!m.xa || typeof m.xa !== 'object') m.xa = {};
  if (!m.aw || typeof m.aw !== 'object') m.aw = {};
  if (!Array.isArray(m.h)) m.h = [];
  if (!(m.rt >= 0 && m.rt <= 2)) m.rt = 1;
  if (!(m.nt > 0)) m.nt = 45;
  if (!(m.esc > 0)) m.esc = 1;
  for (const k of ['fi', 'cb', 'bn', 'dv', 'pi', 'i5', 'n', 'tot', 'pz', 'lo', 'fy', 'ly', 'cy']) if (typeof m[k] !== 'number' || !isFinite(m[k])) m[k] = 0;
  return m;
};
MI.st = st;
const tem = G => !!(G && G.mi && G.mi.a && AT[G.mi.a]);
const parado = G => !!(G.prison || B.away());
// tem renda do negócio (para as contas da casa e do banco)
const renda = G => tem(G) && !G.mi.pz && ((G.mi.luc || 0) > 0 || (G.mi.ly || 0) > 0);
MI.ativo = tem;

// ======================================================================
// AJUDANTES
// ======================================================================
const cert = (G, id) => !!(G.cs && (G.cs.certs || []).some(x => x && x.id === id));
const major = (G, ...ids) => !!(G.edu && (G.edu.majors || []).some(x => ids.includes(x)));
const had = (G, id) => (G.jobsHad || []).includes(id) || !!(G.job && G.job.id === id);
const veics = G => (G.assets || []).filter(a => a && a.kind === 'carro' && !a.vlPatio && !a.impounded && !a.junk);
const ehMoto = a => a.lic === 'moto' || /moto/i.test(a.name || '');
const cnhOk = (G, k) => { const v = G.vl || {}; return !!(G.licenses && G.licenses[k]) && !(v.susp && G.year < v.susp) && !v.venc && !v.parou; };
const carroDe = G => (cnhOk(G, 'carro') ? veics(G).filter(a => a.cat !== 'bike' && !ehMoto(a)).sort((a, b) => (b.value || 0) - (a.value || 0))[0] || null : null);
const motoDe = G => (cnhOk(G, 'moto') ? veics(G).find(a => a.cat !== 'bike' && ehMoto(a)) || null : null);
const bikeDe = G => veics(G).find(a => a.cat === 'bike') || null;
const nomeQ = m => `"${m.nm}"`;
const seu = m => (m.st === 'me' ? `Sua microempresa ${nomeQ(m)}` : m.st === 'fl' ? `Seu trabalho de freelancer (${nomeQ(m)})` : `Seu MEI ${nomeQ(m)}`);
const ONDE = { loja: 'na Bobo Shop', motorista: 'no Ubobo', entregas: 'no iBobo Food', foto: 'no Bobo Maps', eletrica: 'no Bobo Maps', celular: 'no Bobo Maps' };
const onde = k => ONDE[k] || 'no perfil do Bobogram';

// requisitos para abrir (null = pode); s: motivo curto para a lista, t: explicação
const REQ = {
  eletrica: G => (cert(G, 'cs_eletricista') || major(G, 't_eletrica') || had(G, 'eletricista') ? null
    : { s: 'Precisa do curso de Eletricista ou do técnico em Elétrica', t: 'Mexer com fiação exige formação: faça o curso de Eletricista (em Cursos) ou o técnico em Elétrica antes de oferecer o serviço.' }),
  aulas: G => ((G.edu && G.edu.level) >= 2 ? null : { s: 'Precisa ter terminado o ensino médio', t: 'Para dar aula particular, termine pelo menos o ensino médio. Os pais dos alunos sempre perguntam.' }),
  design: G => (B.skill('desenho') >= 30 || cert(G, 'cs_design') || major(G, 'design', 'artes', 'publicidade') || had(G, 'designer') ? null
    : { s: 'Precisa de desenho, do curso de Design ou de faculdade da área', t: 'Para viver de design, falta repertório: treine desenho (em Hobbies), faça o curso de Design gráfico ou uma faculdade da área.' }),
  motorista: G => (cnhOk(G, 'carro') ? null : { s: 'Precisa de CNH de carro válida', t: 'Motorista de app precisa de carteira de carro válida. Tire a CNH em Ações → Licenças (e fique longe dos pontos).' }),
  entregas: G => (G.me.age < 60 ? null : { s: 'Os joelhos votaram contra', t: `Entrega de moto ou de bike aos ${G.me.age} anos? Os joelhos fizeram uma assembleia e votaram contra.` })
};
const reqOf = (G, k) => (REQ[k] ? REQ[k](G) : null);
// regime de quem abre: fora do Brasil é freelancer; design e quem já tem empresa grande abrem microempresa
const regimeNovo = (G, k) => (!isBR(G) ? 'fl' : (AT[k].me || (G.biz || []).length ? 'me' : 'mei'));

// tempo livre: compromissos de tempo integral (emprego CLT, mandato, coroa...) viram MEI de fim de semana
const ocup = G => {
  let n = 0;
  try { const S = SPm(); n = S && S.busy ? S.busy(G).length : (G.job && !(B.jobDef(G.job.id) || {}).pt ? 1 : 0); } catch (e) { n = 0; }
  if (G.job && !G.job.custom && (B.jobDef(G.job.id) || {}).pt) n += 0.5;
  return n;
};
const fds = G => ocup(G) >= 1;
const HR = [[0.55, 0.85, 1.1], [0.38, 0.55, 0.7], [0.2, 0.3, 0.42], [0.08, 0.12, 0.18]];
const horas = (G, m) => {
  const n = ocup(G), row = HR[n >= 2 ? 3 : n >= 1 ? 2 : n > 0 ? 1 : 0];
  let h = row[m.rt];
  if (G.edu && ['facul', 'tecnico', 'pos'].includes(G.edu.stage)) h *= 0.7;
  const a = G.me.age;
  h *= a >= 80 ? 0.35 : a >= 70 ? 0.6 : a >= 65 ? 0.85 : 1;
  if (G.me.hea < 30) h *= 0.6;
  return h;
};
const RITMO = [['Leve', 'Poucas horas, sem estresse'], ['Normal', 'O ritmo de sempre'], ['Puxado', 'Mais horas, mais dinheiro, menos saúde']];
const modoTxt = (G, m) => (m.st === 'fl' ? 'freela' : fds(G) ? 'nos fins de semana' : 'em tempo integral');

// qualidade do trabalho (0 a 1): habilidade, cursos, experiência, nota e clientes fiéis
const qual = (G, m) => {
  const sk = k => B.skill(k) || 0, me = G.me;
  let q = 0.12;
  switch (m.a) {
    case 'doces': { const CZ = B.sys.cozinha; let fam = false; try { fam = !!(CZ && CZ.st && (CZ.st(G).rec || []).some(r => (r.p || 0) >= 70)); } catch (e) { fam = false; } q += sk('culinaria') / 220 + (cert(G, 'cs_confeiteiro') ? 0.12 : 0) + (fam ? 0.06 : 0) + (had(G, 'confeiteiro') ? 0.08 : 0); break; }
    case 'manicure': q += sk('desenho') / 300 + (me.look - 50) / 500 + (cert(G, 'cs_maquiagem') ? 0.06 : 0) + (had(G, 'manicure') ? 0.12 : 0); break;
    case 'eletrica': q += (me.int - 40) / 250 + (major(G, 't_eletrica') ? 0.15 : 0) + (cert(G, 'cs_eletricista') ? 0.08 : 0) + (had(G, 'eletricista') ? 0.1 : 0); break;
    case 'costura': q += (had(G, 'costureiro') ? 0.15 : 0) + (B.trait('artista') ? 0.06 : 0) + sk('desenho') / 400 + (major(G, 'moda') ? 0.1 : 0); break;
    case 'artes': q += sk('desenho') / 300 + sk('marcenaria') / 300 + (B.trait('artista') ? 0.1 : 0); break;
    case 'entregas': q += (me.hea - 50) / 300 + (B.trait('atleta') ? 0.06 : 0) + 0.1; break;
    case 'foto': q += sk('fotografia') / 200 + (cert(G, 'cs_fotografia') ? 0.1 : 0) + (had(G, 'fotografo') ? 0.08 : 0); break;
    case 'aulas': q += (me.int - 50) / 160 + Math.max(0, ((G.edu && G.edu.level) || 0) - 2) * 0.06 + Math.max(sk('ingles'), sk('espanhol')) / 600; break;
    case 'celular': q += sk('programacao') / 300 + (me.int - 50) / 300 + (major(G, 't_ti') ? 0.12 : 0); break;
    case 'loja': q += sk('fotografia') / 400 + Math.min(0.12, Math.log10(1 + (G.followers || 0)) / 50) + (B.trait('malandro') ? 0.05 : 0) + (major(G, 'moda', 'publicidade') ? 0.08 : 0); break;
    case 'design': q += sk('desenho') / 220 + (cert(G, 'cs_design') ? 0.1 : 0) + (major(G, 'design', 'artes', 'publicidade') ? 0.15 : 0) + (had(G, 'designer') ? 0.1 : 0); break;
    case 'motorista': q += (me.int - 50) / 500 + 0.12; break;
    default: break;
  }
  if (B.trait('carismatico')) q += 0.05;
  if (B.trait('esforcado')) q += 0.05;
  if (B.trait('preguicoso')) q -= 0.06;
  if (B.trait('timido') && !['artes', 'design', 'loja'].includes(m.a)) q -= 0.03;
  q += Math.min(0.2, (m.xa[m.a] || 0) * 0.02);
  q += (m.nt - 45) / 100;
  q += Math.min(0.05, m.fi / 500) + Math.min(0.06, m.cb);
  return B.clamp(q, 0.03, 1);
};
MI.qual = qual;
// faturamento-base de um ano inteiro (R$ de hoje, antes do tempo livre e da sorte)
const baseAno = (G, m, q) => { const A = AT[m.a]; return A.f[0] + (A.f[1] - A.f[0]) * (q == null ? qual(G, m) : q); };

// entrada de dinheiro: lucro com a parte isenta por B.money e a tributável por B.earn (o IR anual cobra uma vez só)
// MEI: isenta a presunção da atividade; microempresa: pró-labore de um salário mínimo tributável (só no balanço anual) e
// o resto é lucro distribuído; freelancer lá fora: tudo tributável. Na microempresa, o Simples sai na hora, junto do custo.
const entra = (G, m, fat, cu, anual) => {
  fat = Math.max(0, Math.round(fat)); cu = Math.max(0, Math.round(cu));
  if (m.st === 'me') cu += Math.round(fat * (SIMPLES[AT[m.a].tp] || 0.06));
  const luc = fat - cu;
  m.fy += fat; m.ly += luc; m.cy += cu;
  if (luc <= 0) { if (luc < 0) B.money(luc); return luc; }
  let trib;
  if (m.st === 'fl') trib = luc;
  else if (m.st === 'me') trib = anual ? Math.min(luc, P(BPC())) : 0;
  else trib = Math.max(0, luc - Math.round(fat * (AT[m.a].pr || 0.08)));
  if (trib > 0) B.earn(trib);
  if (luc - trib > 0) B.money(luc - trib);
  return luc;
};
// venda extra (evento ou ação): fração do faturamento-base do ano, com o custo da atividade
const vendaExtra = (G, m, frac, cuMult = 1) => {
  const A = AT[m.a], fat = Math.round(P(baseAno(G, m)) * frac * (m.a === 'loja' ? Math.min(2, m.esc) : 1));
  const luc = entra(G, m, fat, fat * A.cu * cuMult, false);
  return { fat, luc };
};
// dinheiro que deixa de entrar (dias parados): tira uma fração do que entrou no ano
const perde = (G, m, frac) => {
  const fat = Math.round((m.fy || 0) * frac), luc = Math.max(0, Math.round((m.ly || 0) * frac));
  if (fat <= 0) return 0;
  m.fy -= fat; m.ly -= luc; m.cy -= Math.max(0, fat - luc);
  if (luc > 0) B.money(-luc);
  return fat;
};
const custo = (G, m, v) => { v = Math.round(v); B.money(-v); m.ly -= v; m.cy += v; return v; };

// ======================================================================
// INSS: snapshot no começo do ano para saber quanto o emprego já contou (no máximo 1 ano de contribuição por ano)
// ======================================================================
let snapI = 0, snapY = null;
B.on('year', G => { snapI = (G.flags && G.flags.inssYears) || 0; snapY = G.year; }, 1);
const inssAdd = (G, add, mei) => {
  if (!(add > 0)) return;
  G.flags.inssYears = (G.flags.inssYears || 0) + add;
  if (mei) st(G).i5 += add;
  // média do INSS em reais de hoje: o MEI contribui sobre um salário mínimo (o pró-labore da microempresa também)
  const n = Math.floor(add + 1e-9);
  if (n > 0) { G.flags.salSum = (G.flags.salSum || 0) + BPC() * n; G.flags.salN = (G.flags.salN || 0) + n; }
};
const inssAno = (G, m, pago) => {
  if (G.flags.retired || m.st === 'fl') return;
  const d = Math.max(0, snapY === G.year ? (G.flags.inssYears || 0) - snapI : 0);
  const add = Math.max(0, Math.min(1, 1 - d));
  if (add <= 0) return;
  if (m.st === 'mei' && !pago) { m.pi = Math.min(10, m.pi + add); return; }
  inssAdd(G, add, m.st === 'mei');
};
// paga o DAS atrasado (com multa e juros já somados); devolve o valor pago ou 0
const quitaDv = (G, m, folga) => {
  if (!(m.dv > 0)) return 0;
  const v = Math.round(m.dv * (G.cpi || 1));
  if (G.money < v + (folga || 0)) return 0;
  B.money(-v); m.dv = 0;
  if (m.pi > 0 && !G.flags.retired) inssAdd(G, m.pi, true);
  m.pi = 0;
  return v;
};

// ======================================================================
// ABRIR, MUDAR, FECHAR
// ======================================================================
const defNome = (G, k) => AT[k].dn(G, G.me.first);
const ABRE = {
  doces: 'A cozinha virou linha de produção, e a geladeira ganhou uma placa: "NÃO É PRA COMER".',
  manicure: 'Os alicates estão esterilizados, a agenda está aberta e a cadeira de plástico ganhou almofada.',
  eletrica: 'Você mandou fazer adesivo para o carro com telefone e um raio desenhado.',
  costura: 'A mesa da sala virou bancada, e o barulho da máquina virou a trilha sonora da casa.',
  artes: 'A primeira feirinha já está marcada, e a banca dobrável já passou por ensaio geral na sala.',
  entregas: 'Bag térmica nas costas, capa de chuva na mochila e o celular preso no guidão.',
  foto: 'O primeiro ensaio foi de graça, para a vizinha grávida, só para ter portfólio.',
  aulas: 'Você colou um cartaz no poste: "Reforço de matemática e português. Paciência garantida."',
  celular: 'A bancada ganhou lupa, luz de LED e um pote só para parafusinho.',
  loja: 'A loja estreou na Bobo Shop com quinze peças, fotos na ring light e a sala virando estoque.',
  design: 'O primeiro cliente foi a lanchonete da esquina, que pagou em dinheiro e em pastel.',
  motorista: 'Água gelada, balinha e uma playlist que agrada todo mundo (ou quase).'
};
const regTxt = m => (m.st === 'me' ? 'microempresa' : m.st === 'fl' ? 'freelancer' : 'MEI');

// abre (ou monta direto, nos testes) o negócio
const monta = (G, k, nm, opt = {}) => {
  const m = st(G);
  m.a = k; m.nm = nm; m.st = opt.reg || regimeNovo(G, k); m.y0 = opt.y0 != null ? opt.y0 : G.year;
  m.rt = 1; m.pz = 0; m.lo = 0; m.bn = 0;
  if (!opt.troca) { m.fi = 0; m.nt = 44 + B.rand(0, 3); m.esc = 1; m.n += 1; m.best = 0; m.yy = G.year; m.fy = 0; m.ly = 0; m.cy = 0; m.tt = teto(); }
  else { m.fi = Math.round(m.fi / 3); m.esc = 1; }
  m.xa[k] = Math.max(m.xa[k] || 0, opt.xp || 0);
  return m;
};
MI.monta = monta;

const abrir = async (k, opt = {}) => {
  const G = B.G, A = AT[k];
  if (!A || !G || G.dead) return null;
  if (G.me.age < 18) return { t: 'MEI é coisa de maior de idade. Por enquanto, o negócio é o recreio.', icon: '🧾' };
  if (G.prison || B.away() || royalOn(G)) return null;
  if (mlOn(G)) return { t: 'Militar da ativa não pode ter empresa. Peça baixa antes de virar empreendedor' + (G.me.g === 'f' ? 'a' : '') + '.', icon: '🪖' };
  const m0 = G.mi;
  if (!opt.troca && tem(G)) return { t: 'Você já tem um negócio aberto. Para trocar de ramo, use "Mudar de atividade".', icon: A.i };
  if (opt.troca && (!tem(G) || m0.a === k)) return { t: 'Você já trabalha com isso.', icon: A.i };
  if (opt.troca && B.used('mi_troca')) return { t: 'Uma mudança de atividade por ano já está de bom tamanho. O portal do governo também precisa descansar.', icon: '🔁' };
  const why = reqOf(G, k); if (why) return { t: why.t, icon: A.i };
  const cheio = opt.form ? null : B.bigFull(); if (cheio) return cheio;
  const cost = opt.form ? 0 : P(A.eq);
  if (cost && G.money < cost) return { t: `O kit para começar (${A.kit}) sai ${R$(cost)}, e o saldo não deixa.`, icon: '💸' };
  const reg = opt.troca ? (m0.st === 'fl' ? 'fl' : A.me ? 'me' : m0.st) : regimeNovo(G, k);
  const n0 = await UI().ask(reg === 'fl' ? 'Nome do seu trabalho' : 'Nome do negócio', 'Como vai se chamar?', defNome(G, k), { icon: A.i, max: 28 });
  if (!n0) return null;
  const nm = String(n0).replace(/[<>"]/g, '').trim().slice(0, 28) || defNome(G, k);
  if (cost && !B.pay(cost)) return { t: `O kit para começar sai ${R$(cost)}, e o saldo não deixa.`, icon: '💸' };
  if (!opt.form) B.bigUse();
  if (opt.troca) B.limit('mi_troca', 1);
  // formalizar: o trabalho informal vira o próprio negócio (os clientes e a experiência vêm junto)
  let jobN = '', xp = 0;
  if (opt.form && G.job) { const d = B.jobDef(G.job.id); jobN = d ? low(B.jt(d.ladder[Math.min(G.job.lvl || 0, d.ladder.length - 1)][0])) : 'trabalho por conta própria'; xp = G.job.yrs || 0; CR().quit(true); }
  const old = m0 && opt.troca ? AT[m0.a] : null;
  const m = monta(G, k, nm, { reg, troca: !!opt.troca, xp, y0: opt.form ? G.year - 3 : undefined });
  // benefício assistencial e renda do negócio não combinam: fica suspenso enquanto o MEI der renda
  let bpc = '';
  if (G.flags.retired && G.flags.bpc && reg !== 'fl') { G.flags.retired = false; G.pension = 0; delete G.flags.bpc; bpc = ' O benefício assistencial do INSS ficou suspenso: ele é para quem não tem renda, e agora você tem.'; }
  const kitT = cost ? ` O kit (${A.kit}) saiu ${R$(cost)}.` : '';
  const das = R$(P(dasMes(k)));
  let t;
  if (opt.troca) {
    t = reg === 'me' && old && !old.me && A.me
      ? `Design gráfico não está na lista de atividades do MEI (é considerado trabalho intelectual), então a mudança de ramo veio com desenquadramento: ${nomeQ(m)} agora é microempresa no Simples, com contador.${kitT}`
      : `Você trocou a atividade do CNPJ no portal do governo, de graça e em cinco minutos: ${nomeQ(m)} deixou ${old ? low(old.n) : 'o ramo antigo'} e agora trabalha com ${low(A.n)}.${kitT} ${ABRE[k]}`;
  } else if (opt.form) {
    t = `Você formalizou o trabalho de ${jobN} e virou MEI: ${nomeQ(m)} tem CNPJ, emite nota fiscal pelo celular e paga ${das} de DAS por mês, que já inclui o INSS. Os clientes são os mesmos; a diferença é que agora você existe para a Previdência.`;
    B.memory(`Formalizou o trabalho e virou MEI (${nm})`, A.i);
  } else if (reg === 'fl') {
    t = `Morando ${emPais(G)}, CNPJ brasileiro não serve: você começou como freelancer de ${low(A.n)} por lá, com o nome ${nomeQ(m)}. Sem DAS e sem INSS daqui; imposto, só o de renda.${kitT} ${ABRE[k]}`;
    B.memory(`Começou a trabalhar como freelancer (${nm})`, A.i);
  } else if (reg === 'me') {
    t = (A.me ? 'Design gráfico não está na lista de atividades do MEI (é considerado trabalho intelectual), então ' : 'Como você já é don' + (G.me.g === 'f' ? 'a' : 'o') + ' de outra empresa, a lei não deixa ser MEI, e ')
      + `${nomeQ(m)} nasceu como microempresa no Simples Nacional: contador, uns ${Math.round((SIMPLES[A.tp] || 0.06) * 100)}% de imposto sobre o faturamento e a sensação de ser CEO de uma firma de uma pessoa só.${kitT} ${ABRE[k]}`;
    B.memory(`Abriu a própria empresa (${nm})`, A.i);
  } else {
    t = `CNPJ na hora: em vinte minutos no portal do governo, ${nomeQ(m)} virou empresa de verdade, com nota fiscal pelo celular e um DAS de ${das} por mês, que já inclui o INSS.${kitT} ${ABRE[k]} Sem chefe, sem ponto, sem FGTS e sem 13º: ${g('o patrão', 'a patroa')} agora é você.`;
    B.memory(`Abriu o MEI ${nm}`, A.i);
  }
  return { t: t + bpc, icon: A.i, c: 'good big', confetti: !opt.troca };
};
MI.abrir = abrir;

const fecha = (G, m, motivo) => {
  if (!tem(G)) return;
  m.cl = G.year; m.a = null; m.pz = 0; m.bn = 0;
  if (motivo) B.log(motivo, '');
};
const baixa = async () => {
  const G = B.G, m = G.mi; if (!tem(G)) return null;
  const nome = regTxt(m) === 'MEI' ? 'dar baixa no MEI' : m.st === 'me' ? 'fechar a microempresa' : 'parar com os freelas';
  if (!await UI().confirm('Fechar o negócio?', `Quer mesmo ${nome} ${nomeQ(m)}? Os clientes vão sentir falta (alguns, pelo menos).`, 'Fechar', 'Agora não', '🧾')) return null;
  const nm = nomeQ(m), divida = m.dv > 0 ? Math.round(m.dv * (G.cpi || 1)) : 0;
  const pg = divida ? quitaDv(G, m, 0) : 0;
  fecha(G, m);
  B.memory(`Fechou ${m.nm}`, '📦');
  const dv = divida && !pg ? ` O DAS atrasado (${R$(divida)}) não some com a baixa: a dívida passa para o seu CPF e será paga quando o dinheiro deixar.` : pg ? ` Antes, você quitou o DAS atrasado: ${R$(pg)}.` : '';
  const t = m.st === 'fl' ? `Você parou com os freelas de ${nm}. O computador voltou a ser só para ver série.` : m.st === 'me'
    ? `Você fechou a microempresa ${nm}, com direito a uma última guia do contador e um abraço sincero de despedida.${dv}`
    : fresh('baixa', [`Você deu baixa no MEI ${nm} pelo portal do governo. Foram dez minutos para fechar o que levou anos para construir.${dv}`, `Fim de ${nm}: CNPJ baixado, cartão de visita na gaveta e um alívio misturado com saudade.${dv}`]);
  return { t, icon: '📦' };
};

// ======================================================================
// O ANO DO NEGÓCIO
// ======================================================================
// fecha o ano anterior: histórico, teto do MEI (desenquadramento) e volta ao MEI
const fechaAno = (G, m) => {
  if (m.yy == null || m.yy >= G.year) return;
  const y = m.yy, fat = Math.round(m.fy || 0), luc = Math.round(m.ly || 0), tt = m.tt || teto();
  m.yy = null; m.fy = 0; m.ly = 0; m.cy = 0;
  if (!fat && !luc) return;
  m.fat = fat; m.luc = luc;
  m.h.push([y, fat, luc, m.st === 'me' ? 'me' : m.st === 'fl' ? 'fl' : 'mei']); if (m.h.length > 12) m.h.splice(0, m.h.length - 12);
  m.tot += B.real(luc, G);
  if (!tem(G)) return;
  if (m.st === 'mei' && fat > tt) {
    const A = AT[m.a], rate = SIMPLES[A.tp] || 0.06, retro = fat > tt * 1.2;
    const v = Math.max(0, Math.round(retro ? fat * rate - dasAno(m.a) : (fat - tt) * rate));
    if (v > 0) B.money(-v);
    m.st = 'me'; m.meY = G.year;
    B.log(retro
      ? `🧾 ${nomeQ(m)} faturou ${R$(fat)} em ${y}, mais de 20% acima do teto do MEI (${R$(tt)}). O desenquadramento foi retroativo a janeiro: o ano inteiro foi recalculado como microempresa, e a conta do imposto ficou em ${R$(v)}. Agora tem contador, Simples Nacional e um pouco mais de imposto.`
      : `🧾 ${nomeQ(m)} faturou ${R$(fat)} em ${y} e passou do teto do MEI (${R$(tt)}). Como passou menos de 20%, você pagou o imposto só sobre o excesso (${R$(v)}) e, a partir de janeiro, virou microempresa: contador, Simples Nacional e um pouco mais de imposto.`, 'bad');
    B.memory(`${m.nm} cresceu e virou microempresa`, '📈');
    return;
  }
  // microempresa que voltou a caber no MEI pede o reenquadramento em janeiro (design e quem tem outra empresa não podem)
  if (m.st === 'me' && !AT[m.a].me && !(G.biz || []).length && isBR(G) && fat <= tt * 0.85 && m.meY !== G.year) {
    m.st = 'mei';
    B.log(`🧾 Em ${y}, ${nomeQ(m)} faturou ${R$(fat)}, abaixo do teto. Em janeiro, você pediu para voltar ao MEI e conseguiu: adeus, contador (ele mandou um cartão de despedida junto com o último boleto).`, '');
  }
};

const ctTxt = m => (m.a === 'entregas' ? (m.vk === 'moto' ? 'gasolina e manutenção da moto' : m.vk === 'bikeal' ? 'aluguel da bike e manutenção do celular' : 'manutenção da bike e do celular')
  : m.a === 'motorista' && m.vk === 'alugado' ? 'aluguel do carro e gasolina' : AT[m.a].ct);

// balanço do ano no diário: sempre no primeiro ano, em ano ruim, em recorde e com DAS atrasado; nos outros, às vezes
const resumo = (G, m, fat, luc, das) => {
  const nmS = seu(m), mo = fds(G) && m.st !== 'fl' ? ', tudo nos fins de semana e feriados' : '';
  const late = m.st === 'mei' && !das.pago, lr = B.real(luc, G), rec = lr > 0 && m.best > 0 && m.h.length >= 2 && lr > m.best * 1.08;
  const dT = late ? ` O DAS ficou atrasado: ${R$(Math.round(m.dv * (G.cpi || 1)))} em aberto, com multa e juros.` : '';
  const anos = G.year - m.y0;
  if (lr > (m.best || 0)) m.best = Math.round(lr);
  if (anos <= 1 && !m.aw.ano1) {
    m.aw.ano1 = 1;
    const dz = m.st === 'mei' ? ` O DAS levou ${R$(das.v)} no ano, com o INSS incluído.` : m.st === 'me' ? ` Contador, pró-labore e Simples levaram ${R$(das.v)}.` : '';
    const comeco = APPS.includes(m.a) ? 'Começo é assim: decorar atalho, portaria e quebra-molas, e descobrir que quem manda no seu horário é o aplicativo.' : 'Começo é assim: muita divulgação, pouco cliente e parente contratando por solidariedade.';
    return { t: `🧾 Primeiro ano de ${nomeQ(m)}: ${R$(fat)} faturados e ${R$(luc)} de lucro, já descontados ${ctTxt(m)}${mo}. ${comeco}${dz || dT}`, c: '' };
  }
  if (lr < 3000) return { t: fresh('res_ruim', [
    `🧾 Ano fraco: ${low(nmS)} faturou só ${R$(fat)}, e o lucro ficou em ${R$(luc)}. Quem trabalha por conta própria não tem salário fixo para segurar mês ruim.${dT}`,
    `🧾 ${nmS} fechou o ano no aperto: ${R$(fat)} de faturamento e ${R$(luc)} de lucro. Demissão não tem, e décimo terceiro também não.${dT}`,
    `🧾 Balanço do ano: ${R$(fat)} entraram, quase tudo foi embora em ${ctTxt(m)}, e o lucro ficou em ${R$(luc)}.${dT}`,
    `🧾 ${nmS} faturou ${R$(fat)} no ano e deixou ${R$(luc)} de lucro. Você deu um desconto para cada amigo e tem muitos amigos.${dT}`,
    `🧾 Ano magro de ${nomeQ(m)}: ${R$(fat)} de faturamento, ${R$(luc)} de lucro. O caderno de fiado vai bem, obrigado.${dT}`,
    `🧾 ${nmS} teve um ano comprido: ${R$(fat)} faturados e ${R$(luc)} de lucro. Os cartões de visita acabaram antes do dinheiro, porque você deu para todo mundo.${dT}`,
    `🧾 De ${R$(fat)} faturados com ${nomeQ(m)}, o lucro foi de ${R$(luc)}. Você refez a conta em outra calculadora, por educação.${dT}`,
    `🧾 O ano de ${nomeQ(m)} coube num envelope: ${R$(fat)} de faturamento, ${R$(luc)} de lucro e um recibo que ninguém sabe do que é.${dT}`,
    `🧾 ${nmS} faturou ${R$(fat)} e lucrou ${R$(luc)}. O cliente mais fiel é da família e paga com elogio.${dT}`,
    `🧾 Fim de ano para ${nomeQ(m)}: ${R$(fat)} de faturamento e ${R$(luc)} de lucro. Janeiro pediu para falar com você em particular.${dT}`,
    `🧾 ${nmS} faturou ${R$(fat)}, e o lucro foi de ${R$(luc)}. Em março entrou só um cliente, para usar o banheiro.${dT}`,
    `🧾 Pouco movimento em ${nomeQ(m)}: ${R$(fat)} faturados, ${R$(luc)} de lucro. Você arrumou o estoque três vezes, por ordem de tamanho, de cor e de saudade.${dT}`,
    `🧾 ${R$(luc)} de lucro com ${nomeQ(m)}, em ${R$(fat)} de faturamento. A promoção “leve dois” levou um.${dT}`
  ]), c: 'bad' };
  if (rec && anos >= 3) return { t: fresh('res_rec', [
    `🧾 Melhor ano da história de ${nomeQ(m)}: ${R$(fat)} faturados e ${R$(luc)} de lucro${mo}. Você comemorou com um pastel e uma planilha colorida.${dT}`,
    `🧾 Recorde! ${nmS} faturou ${R$(fat)} e deu ${R$(luc)} de lucro. Ser ${g('patrão', 'patroa')} de si mesm${o()} tem seus dias bons.${dT}`,
    `🧾 ${R$(luc)} de lucro com ${nomeQ(m)}, o maior de todos (faturamento de ${R$(fat)}). A clientela cresceu, e o cansaço também.${dT}`,
    `🧾 O maior lucro que ${nomeQ(m)} já deu: ${R$(luc)}, com ${R$(fat)} de faturamento${mo}. Você conferiu de trás para a frente, com medo de ser vírgula.${dT}`,
    `🧾 ${nmS} bateu o próprio recorde: ${R$(fat)} faturados e ${R$(luc)} de lucro. Um cliente antigo disse que “sempre soube”. Ele deve dois meses.${dT}`,
    `🧾 Ano histórico de ${nomeQ(m)}: faturou ${R$(fat)} e lucrou ${R$(luc)}. Você se deu um aumento e, por hábito, agradeceu.${dT}`,
    `🧾 Recorde de ${nomeQ(m)}: ${R$(luc)} de lucro, com ${R$(fat)} de faturamento. Você imprimiu o extrato e pendurou na geladeira, na altura dos olhos.${dT}`,
    `🧾 ${nmS} nunca tinha lucrado tanto: ${R$(luc)}, com ${R$(fat)} faturados${mo}. O gerente do banco passou a acertar o seu nome.${dT}`,
    `🧾 ${R$(fat)} faturados e ${R$(luc)} de lucro: o melhor ano de ${nomeQ(m)}. Para a família, você contou em números redondos, arredondados para baixo.${dT}`,
    `🧾 O ano de ${nomeQ(m)} passou por cima de todos os outros: ${R$(luc)} de lucro e ${R$(fat)} de faturamento. Você comprou uma cadeira boa e sentou nela para pensar no próximo.${dT}`
  ]), c: 'good' };
  if (!late && B.chance(0.6)) return null;
  return { t: fresh('res_ok', [
    `🧾 ${nmS} fechou o ano com ${R$(fat)} de faturamento. Tirando ${ctTxt(m)}, o lucro foi de ${R$(luc)}${mo}.${dT}`,
    `🧾 Balanço de ${nomeQ(m)}: entraram ${R$(fat)}, ${R$(Math.max(0, fat - luc))} cobriram ${ctTxt(m)}${m.st === 'mei' ? ', mais o DAS' : m.st === 'me' ? ', mais os impostos' : ''}, e sobraram ${R$(luc)} de lucro.${dT}`,
    `🧾 ${R$(luc)} de lucro com ${nomeQ(m)} este ano (faturamento de ${R$(fat)}${mo}).${dT}`,
    `🧾 ${nmS} faturou ${R$(fat)} no ano. Lucro: ${R$(luc)}. Sem 13º e sem férias pagas, é isso e mais nada.${dT}`,
    `🧾 Conta do ano de ${nomeQ(m)}: ${R$(fat)} faturados, ${R$(luc)} de lucro. A planilha fechou, e você até entendeu a planilha.${dT}`,
    `🧾 Mais um ano de ${nomeQ(m)}: ${R$(fat)} de faturamento, ${R$(luc)} de lucro${mo}. Nem rico, nem quebrado: no azul, que já é muita coisa.${dT}`,
    `🧾 ${nmS} fechou com ${R$(fat)} de faturamento e ${R$(luc)} de lucro${mo}. A cliente que ia “só dar uma olhada” já tem crediário.${dT}`,
    `🧾 Contas de ${nomeQ(m)}: ${R$(fat)} entraram, ${R$(luc)} ficaram. Você tirou férias numa terça à tarde.${dT}`,
    `🧾 O ano de ${nomeQ(m)} deu ${R$(luc)} de lucro, com ${R$(fat)} de faturamento. Um cliente virou amigo, e um amigo virou devedor.${dT}`,
    `🧾 ${R$(fat)} faturados, ${R$(luc)} de lucro. ${nmS} segue de pé, e você também, das sete às sete.${dT}`,
    `🧾 ${nmS} rendeu ${R$(luc)} de lucro, com ${R$(fat)} de faturamento${mo}. Perguntaram se dá para viver disso. Você respondeu que está vivendo.${dT}`,
    `🧾 Fechamento de ${nomeQ(m)}: ${R$(fat)} faturados e ${R$(luc)} de lucro. A pasta de recibos já precisa de elástico.${dT}`,
    `🧾 ${R$(luc)} de lucro com ${nomeQ(m)}, em ${R$(fat)} faturados. Em agosto você quase desistiu. Em setembro esqueceu que ia desistir.${dT}`,
    `🧾 ${nmS} faturou ${R$(fat)} e lucrou ${R$(luc)}. A reunião de diretoria foi no banho, e a decisão saiu por unanimidade.${dT}`,
    `🧾 Ano normal para ${nomeQ(m)}: ${R$(fat)} de faturamento, ${R$(luc)} de lucro${mo}. Três clientes pediram desconto, e um pediu desculpa.${dT}`,
    `🧾 As contas de ${nomeQ(m)} fecharam em ${R$(luc)} de lucro, com ${R$(fat)} faturados. Fecharam na terceira tentativa, às onze da noite.${dT}`,
    `🧾 ${nmS}: ${R$(fat)} de faturamento, ${R$(luc)} de lucro. Um cliente mandou foto do resultado para a família, e a família virou cliente.${dT}`,
    `🧾 ${R$(fat)} faturados com ${nomeQ(m)} e ${R$(luc)} de lucro. O funcionário do mês foi você, outra vez. A foto na parede é a mesma.${dT}`,
    `🧾 ${nomeQ(m)} deu ${R$(luc)} de lucro no ano, sobre ${R$(fat)}. Você explicou para um parente o que faz. Ele disse “ah, então é isso”, e não era.${dT}`,
    `🧾 Balanço de ${nomeQ(m)}: ${R$(fat)} de faturamento, ${R$(luc)} de lucro e uma gaveta só de carregador de celular que ninguém veio buscar.${dT}`,
    `🧾 O ano rendeu ${R$(luc)} de lucro com ${nomeQ(m)} (${R$(fat)} faturados). Um cliente pagou adiantado, e você passou a semana desconfiando.${dT}`
  ]), c: '' };
};

const calcAno = (G, m) => {
  const A = AT[m.a], k = m.a, h = horas(G, m), q = qual(G, m);
  let vm = 1, cuR = A.cu, extra = 0;
  m.vk = null;
  if (k === 'motorista') {
    const car = carroDe(G);
    if (car) { m.vk = 'carro'; const vr = B.real(car.value || 0, G); if (vr >= 90000) vm *= 1.15; if ((car.cond == null ? 80 : car.cond) < 35) vm *= 0.8; car.cond = B.clamp((car.cond == null ? 80 : car.cond) - [2, 4, 6][m.rt]); }
    else { m.vk = 'alugado'; extra += P(22000) * Math.min(1, h); }
  } else if (k === 'entregas') {
    const mo = motoDe(G), bk = bikeDe(G);
    if (mo) { m.vk = 'moto'; mo.cond = B.clamp((mo.cond == null ? 80 : mo.cond) - [2, 3, 5][m.rt]); }
    else if (bk) { m.vk = 'bike'; vm *= 0.55; cuR = 0.05; }
    else { m.vk = 'bikeal'; vm *= 0.5; cuR = 0.05; extra += P(1500) * Math.min(1, h); }
  }
  let mult = h * B.randf(0.82, 1.18) * vm * (1 + B.clamp(m.bn, -0.3, 0.3));
  const anos = G.year - m.y0;
  if (anos <= 1) mult *= 0.6; else if (anos === 2) mult *= 0.85;
  if (G.flags.w_crise === G.year) mult *= 0.8; else if (G.flags.w_boom === G.year) mult *= 1.08;
  if (m.st === 'fl') mult *= 0.9;
  if (k === 'loja') mult *= m.esc;
  m.bn = 0;
  const fat = Math.round(P(baseAno(G, m, q)) * mult);
  const cu = Math.round(fat * cuR + extra);
  entra(G, m, fat, cu, true);
  // obrigações do ano: DAS (MEI) ou contador + INSS do pró-labore (microempresa; o Simples já saiu junto do custo)
  let das = { pago: true, v: 0 };
  if (m.st === 'mei') {
    quitaDv(G, m, P(3000));
    const d = dasAno(k);
    if (G.money >= d || m.ly >= d * 2) { B.money(-d); m.ly -= d; das = { pago: true, v: d }; }
    else { m.dv += Math.round(B.real(d, G) * 1.2); das = { pago: false, v: d }; }
  } else if (m.st === 'me') {
    const v = P(CONTADOR) + P(Math.round(BPC() * 0.11));
    B.money(-v); m.ly -= v; m.cy += v;
    das = { pago: true, v: v + Math.round(fat * (SIMPLES[A.tp] || 0.06)) };
  }
  inssAno(G, m, das.pago);
  // o lucro entra no padrão de vida do ano (money.js, ordem 50)
  G.yr.miR = Math.max(0, B.real(m.ly, G));
  // corpo, cabeça e reputação
  if (m.rt === 2) { B.stat('hea', -B.rand(1, 2)); B.stat('hap', -B.rand(0, 1)); } else if (m.rt === 0) B.stat('hap', 1);
  if (APPS.includes(k) && h >= 0.3) B.stat('hea', -B.rand(0, 1));
  if (A.sk && h >= 0.15 && B.chance(0.6)) B.skill(A.sk, B.rand(1, 2));
  m.xa[k] = (m.xa[k] || 0) + (h >= 0.15 ? 1 : 0.5);
  // a nota anda para perto do que a qualidade merece (sem espiral para baixo nem para cima)
  m.nt = B.clamp(Math.round(m.nt + (41 + q * 9 - m.nt) * 0.35 + B.randf(-1, 1)), 30, 50);
  if (!APPS.includes(k)) m.fi = Math.max(0, Math.round(m.fi * 0.9 + (m.nt >= 44 ? B.rand(0, 3) * Math.min(1, h + 0.2) : 0)));
  // lojinha: cresce com nota boa e ritmo; sem tempo (CLT junto), encolhe aos poucos até o tamanho de bico
  if (k === 'loja') {
    const cap = fds(G) ? 1.5 : 2.6;
    if (m.esc > cap) m.esc = Math.max(cap, m.esc * 0.9);
    else if (m.nt >= 42 && m.rt >= 1) m.esc = Math.min(cap, m.esc * B.randf(1.02, 1.12 + (m.rt === 2 ? 0.06 : 0)));
    else if (m.nt < 40 || m.rt === 0) m.esc = Math.max(0.7, m.esc * 0.93);
    m.esc = Math.round(m.esc * 100) / 100;
  }
  if (m.ly > P(30000)) B.stat('hap', 2); else if (m.ly <= 0) B.stat('hap', -3);
  m.lo = m.ly < dasAno(k) ? m.lo + 1 : 0;
  const r = resumo(G, m, m.fy, m.ly, das);
  if (r) B.log(r.t, r.c);
};

// salário-maternidade: MEI com o DAS em dia há pelo menos um ano (10 contribuições) recebe 4 meses de um salário mínimo
const maternidade = G => {
  const m = G.mi, gv = G.gv;
  if (!m || !gv || typeof gv !== 'object') return;
  if (gv.p && gv.p.g === 'eu') m.gp = G.year;
  if (!m.gp || !Array.isArray(gv.b)) return;
  const e = gv.b.find(x => x && x.t === 'n' && x.y >= m.gp && x.y !== m.mt);
  if (!e) { if (G.year - m.gp > 2) m.gp = null; return; }
  m.mt = e.y; m.gp = null;
  if (!tem(G) || m.st === 'fl' || G.me.g !== 'f') return;
  const okInss = m.st === 'me' || (m.dv <= 0 && G.year - m.y0 >= 1);
  m.bn -= 0.1;
  if (okInss) {
    const v = P(Math.round(BPC() / 12 * 4));
    B.earn(v);
    B.log(`🧾 Como ${m.st === 'me' ? 'microempresária' : 'MEI'} com a contribuição em dia, você recebeu o salário-maternidade do INSS: quatro meses de um salário mínimo, ${R$(v)} no total. ${nomeQ(m)} parou algumas semanas; cliente não tira licença, mas espera (quase sempre).`, 'good');
  } else {
    B.log(`🧾 Com o DAS atrasado, o salário-maternidade do INSS não saiu: a contribuição precisa estar em dia. ${nomeQ(m)} parou algumas semanas, e o dinheiro parou junto.`, 'bad');
  }
};

B.on('year', G => {
  const m = G.mi;
  if (!m || typeof m !== 'object' || G.dead) return;
  st(G);
  fechaAno(G, m);
  if (!tem(G)) { if (m.dv > 0 && !G.prison) { const v = quitaDv(G, m, P(5000)); if (v) B.log(`Você quitou o DAS atrasado do antigo CNPJ, que tinha ido para o seu CPF: ${R$(v)}, com multa e juros. Nome limpo de novo.`, ''); } return; }
  // situações que encerram ou pausam o negócio
  if (royalOn(G)) { fecha(G, m, `Com os compromissos da Coroa, ${nomeQ(m)} foi encerrad${m.st === 'me' ? 'a' : 'o'}. Realeza não emite nota fiscal.`); return; }
  if (mlOn(G)) { fecha(G, m, `Militar da ativa não pode ter empresa: você deu baixa em ${nomeQ(m)} antes do juramento.`); return; }
  if (parado(G)) {
    m.pz += 1; m.yy = G.year; m.tt = teto();
    if (m.st === 'mei') { const d = dasAno(m.a); if (!G.prison && G.money >= d) { B.money(-d); inssAno(G, m, true); } else { m.dv += Math.round(B.real(d, G) * 1.2); inssAno(G, m, false); } }
    else if (m.st === 'me' && !G.prison) B.money(-P(CONTADOR));
    if (G.prison && m.pz >= 2) { fecha(G, m, `Com dois anos sem movimento, ${nomeQ(m)} teve o CNPJ baixado. Quando sair, dá para abrir outro.`); return; }
    if (m.pz === 1) B.log(G.prison ? `Atrás das grades, ${nomeQ(m)} parou. O DAS, não: continua chegando todo mês.` : `Longe da Terra, ${nomeQ(m)} ficou parad${m.st === 'me' ? 'a' : 'o'}. O débito automático, esse, não tira férias.`, 'bad');
    return;
  }
  if (m.pz) { m.pz = 0; B.log(`De volta à rotina, você reabriu a agenda de ${nomeQ(m)}. Alguns clientes esperaram; outros arrumaram outro.`, ''); m.fi = Math.round(m.fi / 2); }
  // mudou de país: o CNPJ brasileiro dá baixa e o trabalho segue como freela; na volta, reabre o MEI
  if (!isBR(G) && m.st !== 'fl') {
    const dv = m.dv > 0 ? quitaDv(G, m, 0) : 0;
    m.st = 'fl'; m.fi = Math.round(m.fi / 3);
    B.log(`Morando ${emPais(G)}, você deu baixa no CNPJ brasileiro${dv ? ` (e quitou ${R$(dv)} de DAS atrasado)` : ''}. ${fresh('mudou', [`${nomeQ(m)} segue como freela por lá: clientes novos, impostos de lá e o mesmo jeitinho daqui.`, `Lá, ${nomeQ(m)} virou freela: sem DAS e sem INSS daqui, com imposto e burocracia de outro país.`])}`, '');
  } else if (isBR(G) && m.st === 'fl') {
    m.st = AT[m.a].me || (G.biz || []).length ? 'me' : 'mei'; m.fi = Math.round(m.fi / 3);
    B.log(fresh('volta', [`De volta ao Brasil, você abriu o CNPJ de novo pelo celular: ${nomeQ(m)} voltou a ser ${m.st === 'me' ? 'microempresa' : 'MEI'}, com nota fiscal e o boleto de sempre, que nem sentiu a sua falta.`, `Mala desfeita, CNPJ reaberto: ${nomeQ(m)} voltou a ser ${m.st === 'me' ? 'microempresa' : 'MEI'} no Brasil. Os clientes antigos estranharam o sotaque novo.`]), '');
  }
  m.yy = G.year; m.fy = 0; m.ly = 0; m.cy = 0; m.tt = teto();
  calcAno(G, m);
  // MEI que não paga nem o próprio DAS há três anos, ou dono muito idoso: fecha
  if (m.a === 'entregas' && G.me.age >= 68) { fecha(G, m, `Aos ${G.me.age} anos, você pendurou a bag térmica e deu baixa em ${nomeQ(m)}. As ladeiras da cidade agradecem; os seus joelhos, mais ainda.`); return; }
  if (m.lo >= 3) { fecha(G, m, fresh('baixa', [`Três anos seguidos sem lucro nem para o DAS: você deu baixa em ${nomeQ(m)}. Às vezes, fechar também é uma decisão de negócio.`, `Depois de três anos sem lucro nem para o DAS, você deu baixa em ${nomeQ(m)}. Levou cinco minutos. Abrir tinha levado vinte.`, `Você deu baixa em ${nomeQ(m)}: três anos sem lucro nem para o DAS. Sobraram duzentos cartões de visita, que viraram lista de compras.`, `Três anos sem lucro nem para o DAS, e você deu baixa em ${nomeQ(m)}. O último cliente perguntou se tinha promoção de encerramento.`, `Fim de ${nomeQ(m)}: foram três anos sem lucro nem para o DAS, e você deu baixa. O CNPJ foi embora sem fazer barulho.`])); return; }
  if (G.me.age >= 88 && B.chance(0.3)) fecha(G, m, `Aos ${G.me.age} anos, você fechou ${nomeQ(m)} e pendurou ${m.a === 'doces' ? 'o avental' : m.a === 'motorista' ? 'a chave do carro' : 'as ferramentas'}. Os clientes ficaram órfãos; você ficou com tempo para a novela.`);
}, 45);
B.on('afterYear', G => { try { if (G.mi && !G.dead) maternidade(G); } catch (e) { console.error('mi maternidade', e); } }, 30);

// ======================================================================
// GANCHOS NO NÚCLEO (wrappers; encadeiam com quem já embrulhou)
// ======================================================================
{
  const M = MO();
  if (M && typeof M.noIncome === 'function' && !M.noIncome._mi) {
    const f0 = M.noIncome;
    M.noIncome = function (G) { return f0.apply(this, arguments) && !renda(G || B.G); };
    M.noIncome._mi = true;
  }
  if (M && typeof M.padrao === 'function' && !M.padrao._mi) {
    const p0 = M.padrao;
    M.padrao = function (G, rendaR) { const x = G && G.yr && G.yr.miR > 0 ? G.yr.miR : 0; return p0.call(this, G, (rendaR || 0) + x); };
    M.padrao._mi = true;
  }
  const C = CR();
  if (C && typeof C.retireRule === 'function' && !C.retireRule._mi) {
    const r0 = C.retireRule;
    C.retireRule = function (G) {
      const r = r0.apply(this, arguments);
      try {
        const GG = G || B.G, m = GG && GG.mi;
        if (!r || !m) return r;
        // a contribuição de 5% do MEI dá direito à aposentadoria por idade, não à antecipada por tempo de contribuição
        if (r.ok && r.kind === 'antecipada' && m.i5 > 0 && ((GG.flags.inssYears || 0) - m.i5) < 35) return { ok: false, kind: null, why: `os anos de MEI (5% do salário mínimo) não contam para a aposentadoria antecipada; pela idade, aos ${C.retireAge(GG)} anos` };
        if (r.ok && r.kind === 'bpc' && tem(GG) && !m.pz && (GG.year - m.y0 < 2 || (m.luc || 0) > P(BPC()) * 0.25)) return { ok: false, kind: null, why: 'com a renda do seu negócio, o benefício assistencial não sai' };
      } catch (e) { }
      return r;
    };
    C.retireRule._mi = true;
  }
  const SP = SPm();
  if (SP && typeof SP.open === 'function' && !SP.open._mi) {
    const o0 = SP.open;
    SP.open = async function () {
      const G = B.G, n0 = (G && G.biz || []).length;
      const r = await o0.apply(this, arguments);
      try {
        const m = G && G.mi;
        if (G === B.G && tem(G) && m.st === 'mei' && (G.biz || []).length > n0) {
          m.st = 'me'; m.meY = G.year;
          const x = ` Como MEI não pode ter outra empresa, ${nomeQ(m)} foi desenquadrado e virou microempresa, com contador e Simples Nacional.`;
          if (r && typeof r === 'object' && r.t) r.t += x; else B.log(x.trim(), '');
        }
      } catch (e) { }
      return r;
    };
    SP.open._mi = true;
  }
}

// eventos antigos que repetiriam o negócio (bolo de pote, bico de aposentado, bico de imigrante) ficam quietos enquanto ele está aberto
{
  const calar = (id, f) => { const e = B.EVENTS.find(x => x && x.id === id); if (!e || e._mi) return; const c0 = e.cond; e.cond = G => !f(G) && (!c0 || c0(G)); e._mi = true; };
  calar('ya_bolo_1', G => tem(G) && G.mi.a === 'doces');
  calar('ya_bolo_2', G => tem(G) && G.mi.a === 'doces');
  calar('ol_bico', G => tem(G));
  calar('tr_bico', G => tem(G));
}

// ======================================================================
// AÇÕES DA TELA
// ======================================================================
const EXTRA = {
  doces: ['Você aceitou uma encomenda de 600 docinhos para um casamento e passou a madrugada enrolando brigadeiro. A tendinite veio de brinde.', 'Fim de semana de festa junina: você vendeu paçoca, pé de moleque e canjica até a última colher.', "Semana de Páscoa: você fez ovo de colher até a cozinha cheirar a chocolate por um mês.", "Uma empresa do bairro encomendou 300 salgados para a confraternização. A fritadeira trabalhou mais que você, e você trabalhou muito."],
  manicure: ['Você abriu agenda no domingo e atendeu onze clientes. Saiu com a mão travada e a conta sorrindo.', 'Semana de formatura no bairro: você fez unha de madrinha, de formanda e da avó da formanda.', "Véspera de Natal: fila de cliente até a calçada e você pintando unha de vermelho com glitter até meia-noite.", "Um casamento contratou você para a noiva, as madrinhas e a mãe do noivo. A mãe do noivo trocou de cor três vezes."],
  eletrica: ['Você pegou a reforma elétrica de uma casa inteira num fim de semana. Saiu com cheiro de fio queimado e o bolso cheio.', 'O temporal derrubou metade dos disjuntores do bairro, e o seu telefone não parou de tocar.', "Um condomínio inteiro chamou para trocar as lâmpadas da garagem por LED. Foram 140 lâmpadas e uma escada que já pediu aposentadoria.", "Você passou o feriado instalando chuveiro novo na rua inteira: a onda de frio fez a propaganda por você."],
  costura: ['Época de festa junina: você costurou vestido de quadrilha até sonhar com babado.', 'Você virou a noite ajustando os ternos de uma família inteira para um casamento.', "Formatura da escola do bairro: você ajustou 40 becas e um terno que claramente era do avô.", "Uma loja de noivas te passou os ajustes da temporada. Você sonhou com renda e alfinete por uma semana."],
  artes: ['Você levou a banca para a feira de artesanato do fim de semana e voltou só com a toalha da mesa.', 'Uma encomenda de 150 lembrancinhas de chá de bebê ocupou a sala inteira por uma semana.', "Dia das Mães chegando: você fez 80 caixinhas decoradas e vendeu a última na porta da igreja, no domingo de manhã.", "Uma escola encomendou as lembrancinhas da festa junina. Você nunca mais quer ver um chapéu de palha em miniatura."],
  entregas: ['Você emendou o fim de semana inteiro nas entregas, da hora do almoço até o último lanche da madrugada.', 'Chuva forte, tarifa dinâmica e você na rua: foi o fim de semana mais molhado e mais lucrativo do ano.', "Final de campeonato: todo mundo pediu pizza na mesma hora, e você fez entrega até o último minuto da prorrogação.", "Semana de liquidação: as encomendas viraram uma maratona, e você conheceu cada portaria da cidade."],
  foto: ['Você fotografou dois casamentos no mesmo sábado, um de manhã e outro à noite, e trocou de camisa no carro.', 'Temporada de formatura: três escolas, seiscentas becas e uma lente embaçada de tanto chororô.', "Você cobriu um festival de música de três dias e voltou com 9 mil fotos e um bronzeado de camiseta.", "Uma loja contratou fotos de produto para o site inteiro: 300 peças, um fundo branco e muita paciência."],
  aulas: ['Semana de prova final: você deu aula de reforço de manhã, de tarde e por chamada de vídeo à noite.', 'Você montou uma turminha de revisão para o vestibular na sala de casa. A mesa de jantar virou carteira escolar.', "Um cursinho do bairro te chamou para cobrir as férias de um professor. Você deu oito aulas por dia e sonhou com equação.", "Época de recuperação: três irmãos da mesma família, três matérias diferentes e uma mesa de cozinha disputada."],
  celular: ['Você pegou um lote de vinte celulares de uma loja de usados para consertar em uma semana. A lupa virou extensão do seu rosto.', 'Depois do Carnaval, metade do bairro apareceu com celular molhado, trincado ou as duas coisas.', "Uma escola te contratou para consertar os tablets da sala de informática. Metade tinha figurinha colada na câmera.", "Feriado prolongado: você abriu a bancada no sábado e no domingo e trocou tela até a lupa embaçar."],
  loja: ['Você fez uma live de vendas de três horas na Bobo Shop e vendeu peça até do seu próprio armário.', 'Uma liquidação relâmpago de fim de estação esvaziou o estoque e encheu a sala de caixas para despachar.', "Você levou a lojinha para um bazar de fim de semana e vendeu até o cabide de amostra.", "Dia dos Namorados: kits de presente embrulhados um por um, com laço e bilhete, até a fita acabar."],
  design: ['Você pegou três identidades visuais ao mesmo tempo e entregou todas, com olheira de brinde.', 'Uma agência te passou um pacote de posts para o mês inteiro, com prazo de "ontem".', "Um restaurante pediu cardápio novo, logo novo e fachada nova, tudo para a inauguração de sexta. Era quarta.", "Você pegou a campanha de fim de ano de uma loja inteira: 60 artes, 4 revisões e um \"pode aumentar o logo?\"."],
  motorista: ['Você rodou o feriadão inteiro com tarifa dinâmica, de aeroporto em aeroporto.', 'Você virou a noite de sexta levando gente da balada para casa. Três pediram para casar com você; um pediu para mudar a música.', 'Show grande na cidade: você fez corrida do estádio até de madrugada, com a tarifa dinâmica sorrindo para você.', 'Você pegou o turno da madrugada de domingo: rodoviária, hospital e um passageiro que contou a vida inteira.']
};
const horaExtra = () => {
  const G = B.G, m = G.mi; if (!tem(G)) return null;
  if (m.pz || parado(G)) return { t: 'Com o negócio parado, não tem como pegar trabalho extra.', icon: '⏸️' };
  if (m.a === 'motorista' && !cnhOk(G, 'carro')) return { t: 'Sem carteira válida, nada de corrida. Primeiro resolva a CNH.', icon: '🚫' };
  const cheio = B.bigFull(); if (cheio) return cheio;
  if (!B.limit('mi_extra', 2)) return { t: 'Você já virou duas maratonas pelo negócio este ano. O corpo pediu arrego.', icon: '🥱' };
  B.bigUse();
  const r = vendaExtra(G, m, B.randf(0.06, 0.1) * (fds(G) ? 0.6 : 1));
  B.stat('hea', -B.rand(1, 3)); B.stat('hap', B.rand(0, 2));
  return { t: `${fresh('ex_' + m.a, EXTRA[m.a])} Faturamento extra de ${R$(r.fat)} (lucro de ${R$(Math.max(0, r.luc))}).`, icon: AT[m.a].i, c: 'good' };
};
const DIV = {
  loja: ['Você pagou anúncio patrocinado na Bobo Shop e refez as fotos da vitrine na luz da janela.', 'Você chamou uma influenciadora do bairro para provar as peças num vídeo. Ela provou, gostou e pediu desconto.', 'Você reescreveu os anúncios: "blusa bonita" virou "blusa de malha fria, veste do P ao GG, não amassa na mala".', 'Você fez uma promoção de frete grátis no fim de semana e embalou pedido até a fita adesiva acabar.'],
  motorista: ['Você lavou o carro por dentro, comprou cheirinho novo e um carregador para cada tipo de celular.', 'Você trocou os tapetes, pôs água gelada num isopor e uma plaquinha: "Wi-Fi não tem, mas tem bala".', 'Você alinhou, balanceou e encerou o carro. Os passageiros passaram a perguntar se ele era novo.', 'Você montou uma playlist "neutra", que não ofende ninguém, e deixou balinha de menta no console. A nota subiu.'],
  entregas: ['Você trocou a bag térmica rasgada, comprou capa de chuva nova e um suporte de celular que não cai no buraco.', 'Você comprou bateria extra, luvas novas e um baú decente. Agora o celular não morre às oito da noite.', 'Você trocou o pneu careca, regulou o freio e comprou uma capa de chuva que cobre até a bag.', 'Você comprou um carregador decente e um suporte firme. Agora a rota não some do celular no meio da entrega.'],
  aulas: ['Você imprimiu cartazes para a porta das escolas e fez um grupo de "dicas de prova" para os pais.', 'Você gravou vídeos curtos resolvendo questões de prova e postou no Bobogram. Os pais adoraram; os alunos fingiram que não viram.', 'Você deu uma aula grátis de revisão na biblioteca do bairro e saiu de lá com seis alunos novos.', 'Você fez um panfleto com os aprovados do ano, com foto e autorização dos pais, e espalhou pelas papelarias.'],
  eletrica: ['Você mandou fazer ímã de geladeira com o seu telefone e um raio desenhado, e distribuiu pelo bairro inteiro.', 'Você adesivou o carro com "Elétrica 24 horas" (as 24 horas são negociáveis) e entrou nos grupos de moradores do bairro.', 'Você gravou um vídeo curto mostrando o perigo da gambiarra na tomada. Rodou o grupo do condomínio inteiro.', 'Você deu desconto para quem indicasse um vizinho. Em um mês, atendeu a rua inteira.'],
  doces: ['Você caprichou nas fotos dos doces, montou um cardápio novo e impulsionou as postagens no Bobogram.', 'Você levou caixinhas de degustação para as portarias do bairro. Os porteiros viraram seus maiores divulgadores.', 'Você montou um kit degustação para o grupo de mães da escola. Na semana seguinte, choveu encomenda de aniversário.', 'Você passou a postar o "doce do dia" toda manhã. Os vizinhos começaram a passar na porta "só para ver".']
};
const DIV0 = ['Você caprichou nas fotos de antes e depois, atualizou o perfil no Bobogram e impulsionou as postagens.', 'Você imprimiu cartões de visita, deixou na padaria, no salão e na lotérica, e pediu para os clientes marcarem você nas fotos.', 'Você criou uma promoção de "indique um amigo" e um perfil novo com depoimentos de clientes.', 'Você fez um cartaz caprichado para o mural da padaria e pôs a tabela de preços no status do ZapZap.', 'Você ofereceu desconto para quem deixasse avaliação no Bobo Maps. Vieram trinta estrelas e uma reclamação sobre o estacionamento.', 'Você patrocinou o time de várzea do bairro: o seu nome foi na camisa, logo abaixo do da borracharia.'];
const divN = k => (k === 'motorista' ? 'Caprichar no carro' : k === 'entregas' ? 'Trocar o equipamento' : 'Divulgar');
const divulgar = () => {
  const G = B.G, m = G.mi; if (!tem(G)) return null;
  if (m.pz || parado(G)) return { t: 'Com o negócio parado, gastar com isso agora seria jogar dinheiro fora.', icon: '⏸️' };
  if (!B.limit('mi_div', 1)) return { t: 'Você já fez isso este ano. Agora é esperar o retorno.', icon: '📣' };
  const c = P(m.a === 'loja' ? 900 : 500);
  if (!B.pay(c)) return { t: `Isso custa ${R$(c)}, e o caixa não deixa agora.`, icon: '💸' };
  m.cy += c; m.ly -= c;
  m.bn = Math.min(0.2, m.bn + 0.07);
  if (m.a === 'loja') m.esc = Math.round(m.esc * 1.04 * 100) / 100;
  const t = fresh('div_' + m.a, DIV[m.a] || DIV0);
  return { t: `${t} Custou ${R$(c)}; o efeito aparece no ano que vem.`, icon: APPS.includes(m.a) ? AT[m.a].i : '📣', c: 'good' };
};
const pagaDv = () => {
  const G = B.G, m = G.mi; if (!m || !(m.dv > 0)) return null;
  const v = Math.round(m.dv * (G.cpi || 1));
  if (G.money < v) return { t: `O DAS atrasado já está em ${R$(v)}, com multa e juros, e o saldo não cobre.`, icon: '💸' };
  const pi = m.pi;
  quitaDv(G, m, 0);
  return { t: `Você pagou ${R$(v)} de DAS atrasado, com multa e juros. ${pi > 0 && !G.flags.retired ? 'As contribuições voltaram a contar para a aposentadoria.' : 'CNPJ em dia de novo.'}`, icon: '🧾', c: 'good' };
};
const ritmo = i => () => {
  const G = B.G, m = G.mi; if (!tem(G)) return null;
  if (m.rt === i) return { t: `O ritmo já é ${low(RITMO[i][0])}.`, icon: '⏱️' };
  m.rt = i;
  return { t: [`Ritmo leve: menos horas, menos dinheiro e mais tempo para viver.`, `Ritmo normal: o de sempre, sem heroísmo.`, `Ritmo puxado: mais horas, mais clientes e um café a mais por dia. A saúde vai mandar a conta.`][i], icon: '⏱️' };
};
// só carteira assinada (CLT): concursado, PJ, estágio, meio período e autônomo ficam de fora
const clt = G => { const E = B.sys.emprego; if (E && E.reg) return E.reg(G) === 'clt'; const d = G.job && B.jobDef(G.job.id); return !!(d && !d.pt && !d.concurso && !G.job.custom && !mlOn(G)); };
const podeLargar = (G, m) => !!(G.job && clt(G) && m.st !== 'fl' && G.year - m.y0 >= 2 && (m.fat || 0) >= teto() * 0.15);
const largarTxt = (G, m, t) => fresh('largou', [
  `Você pediu demissão do cargo de ${t} para viver só de ${nomeQ(m)}. Sem FGTS novo, sem 13º e sem férias pagas, mas com a agenda nas suas mãos. Na segunda-feira, você acordou sem despertador e trabalhou o dobro.`,
  `Adeus, crachá: você largou o emprego de ${t} e agora é ${g('dono', 'dona')} do próprio horário. O primeiro mês teve medo; o segundo, cliente novo.`
]);
const largar = async () => {
  const G = B.G, m = G.mi; if (!tem(G) || !podeLargar(G, m)) return null;
  const t = low(B.jobTitle() || 'emprego');
  if (!await UI().confirm('Largar a CLT?', `Pedir demissão do cargo de ${t} e viver só de ${nomeQ(m)}? Sem salário fixo, sem FGTS, sem 13º e sem férias pagas.`, 'Pedir demissão', 'Ainda não', '🧾')) return null;
  CR().quit();
  m.rt = Math.max(1, m.rt);
  B.memory('Largou a CLT para viver do próprio negócio', AT[m.a].i);
  B.stat('hap', 6);
  return { t: largarTxt(G, m, t), icon: AT[m.a].i, c: 'good big' };
};

// ======================================================================
// TELAS
// ======================================================================
const formalizavel = G => { const j = G.job; if (!j || !isBR(G) || (G.biz || []).length) return null; const k = FORMAL[j.id]; return k && !tem(G) ? k : null; };
const viewAbrir = troca => () => {
  const G = B.G, fora = !isBR(G), m = G.mi, items = [];
  const fk = !troca && formalizavel(G);
  if (fk) {
    const why = reqOf(G, fk);
    items.push({ h: 'O que você já faz' }, { icon: AT[fk].i, t: 'Formalizar e virar MEI', s: why ? why.s : `${AT[fk].n}: CNPJ, nota fiscal e INSS, sem investimento`, hot: !why, dis: !!why, fn: why ? null : () => UI().act(() => abrir(fk, { form: true })) });
  }
  items.push({ h: troca ? 'Nova atividade' : fora ? 'Com o que você vai trabalhar' : 'Escolha a atividade', r: 'investimento' });
  for (const k of ORD) {
    if (troca && m && m.a === k) continue;
    const A = AT[k], why = reqOf(G, k);
    const sub = why ? why.s : (fora && k === 'loja' ? 'Roupas numa loja online local' : fora && k === 'design' ? 'Logo, cardápio e post para rede social' : A.sub);
    items.push({ icon: A.i, t: A.n, s: sub, r: A.eq ? R$(P(A.eq)) : 'grátis', dis: !!why, fn: why ? null : () => UI().act(() => abrir(k, { troca: !!troca })) });
  }
  items.push({ note: fora
    ? esc(`Morando fora, não existe MEI: você trabalha como freelancer, sem DAS e sem INSS daqui, e paga imposto de renda sobre o lucro.`)
    : esc(`MEI: CNPJ grátis e na hora, DAS de uns ${R$(P(80))} por mês (já com o INSS) e faturamento de até ${R$(teto())} por ano${B.hoje(teto()) ? ` (${B.hoje(teto())})` : ''}. Dá para ter junto com emprego de carteira assinada: aí o negócio vira bico de fim de semana. Não tem FGTS, férias pagas nem 13º.`) });
  return { title: troca ? 'Mudar de atividade' : fora ? 'Freelancer' : 'Abrir MEI', items };
};
MI.viewAbrir = viewAbrir;

const viewMeu = () => {
  const G = B.G, m = G.mi;
  if (!tem(G)) return { title: 'Meu MEI', items: [{ empty: 'Nenhum negócio aberto agora.' }] };
  const A = AT[m.a], anos = G.year - m.y0, tt = teto(), das = dasAno(m.a);
  const fat = m.fy || 0, luc = m.ly || 0, dvN = m.dv > 0 ? Math.round(m.dv * (G.cpi || 1)) : 0;
  const tit = m.st === 'me' ? 'Minha microempresa' : m.st === 'fl' ? 'Meus freelas' : 'Meu MEI';
  const regL = m.st === 'me' ? 'Microempresa (Simples Nacional)' : m.st === 'fl' ? `Freelancer ${emPais(G)}` : 'MEI';
  const items = [];
  items.push({ h: `Este ano (${G.year})` });
  items.push({ icon: '💰', t: 'Faturamento', s: m.st === 'mei' ? `Teto do MEI: ${R$(tt)} por ano` : m.st === 'me' ? 'Sem o teto do MEI (até o limite da microempresa)' : 'Sem CNPJ brasileiro', r: R$(fat), meter: m.st === 'mei' ? { v: Math.min(100, Math.round(fat / tt * 100)), c: fat > tt ? 'var(--bad)' : 'var(--good)' } : undefined });
  items.push({ icon: '📈', t: 'Lucro', s: `Já descontados ${ctTxt(m)}${m.st === 'mei' ? ' e o DAS' : m.st === 'me' ? ', o Simples e o contador' : ''}`, r: R$(luc) });
  if (m.st === 'mei') items.push({ icon: '🧾', t: dvN ? 'DAS atrasado' : 'DAS em dia', s: dvN ? `${R$(dvN)} em aberto, com multa e juros${m.pi > 0 ? ' · essas contribuições ainda não contam para a aposentadoria' : ''}` : `${R$(P(dasMes(m.a)))} por mês (${R$(das)} no ano), com INSS ${A.tp === 'c' ? 'e ICMS' : A.tp === 's' ? 'e ISS' : ', ICMS e ISS'}`, r: dvN ? '⚠️' : '✅' });
  else if (m.st === 'me') items.push({ icon: '🧾', t: 'Impostos', s: `Simples de ${Math.round((SIMPLES[A.tp] || 0.06) * 100)}% do faturamento, contador e INSS do pró-labore` });
  items.push({ icon: '⭐', t: 'Avaliação', s: APPS.includes(m.a) ? `Nota ${onde(m.a)}` : `${m.fi} ${m.fi === 1 ? 'cliente fiel' : 'clientes fiéis'}`, r: `${(m.nt / 10).toFixed(1).replace('.', ',')} ★` });
  if (m.a === 'loja') items.push({ icon: '📦', t: 'Tamanho da loja', s: m.esc >= 2 ? 'Vende para o Brasil inteiro, com fila de pacotes na sala' : m.esc >= 1.3 ? 'Clientela crescendo e estoque ocupando o quarto' : 'Começando: cada venda é comemorada', meter: { v: Math.min(100, Math.round(m.esc / 2.6 * 100)), c: 'var(--teal)' } });
  if (APPS.includes(m.a) && m.vk) items.push({ icon: m.vk === 'moto' ? '🏍️' : m.vk === 'carro' ? '🚗' : m.vk === 'alugado' ? '🔑' : '🚲', t: { moto: 'De moto', carro: 'Com carro próprio', alugado: 'Com carro alugado', bike: 'De bike', bikeal: 'De bike alugada' }[m.vk], s: m.vk === 'alugado' ? 'O aluguel come boa parte do lucro: carro próprio rende mais' : m.vk === 'bikeal' ? 'Uma moto (e a CNH de moto) rende bem mais' : m.vk === 'bike' ? 'Moto rende mais, mas gasta gasolina' : 'Gasolina e manutenção saem do faturamento' });
  items.push({ h: 'Ritmo de trabalho', r: modoTxt(G, m) });
  RITMO.forEach((x, i) => items.push({ icon: ['🐢', '🚶', '🏃'][i], t: x[0], s: x[1], r: m.rt === i ? '✓' : '', hot: m.rt === i, fn: () => UI().act(ritmo(i)) }));
  items.push({ h: 'Ações' });
  items.push({ icon: '💪', t: 'Pegar mais trabalho', s: 'Maratona de trabalho: dinheiro agora, cansaço junto · conta como compromisso grande', dis: B.used('mi_extra') >= 2, fn: () => UI().act(horaExtra) });
  items.push({ icon: APPS.includes(m.a) ? '🧽' : '📣', t: divN(m.a), s: `${R$(P(m.a === 'loja' ? 900 : 500))} · melhora o ano que vem`, dis: B.used('mi_div') >= 1, fn: () => UI().act(divulgar) });
  if (dvN) items.push({ icon: '🧾', t: 'Pagar o DAS atrasado', s: `${R$(dvN)} com multa e juros`, hot: true, fn: () => UI().act(pagaDv) });
  if (podeLargar(G, m)) items.push({ icon: '🚪', t: 'Largar a CLT e viver do negócio', s: `Pedir demissão de ${low(B.jobTitle() || 'emprego')}`, fn: () => UI().act(largar) });
  items.push({ icon: '🔁', t: 'Mudar de atividade', s: B.used('mi_troca') ? 'Já mudou este ano' : 'Outro ramo, mesmo CNPJ', dis: !!B.used('mi_troca'), go: true, fn: () => UI().push(viewAbrir(true)) });
  items.push({ icon: '📦', t: m.st === 'mei' ? 'Dar baixa no MEI' : m.st === 'me' ? 'Fechar a microempresa' : 'Parar com os freelas', s: 'Encerrar o negócio', fn: () => UI().act(async () => { const r = await baixa(); if (r) UI().back(); return r; }) });
  if (m.h.length) {
    items.push({ h: 'Histórico' });
    m.h.slice().reverse().slice(0, 8).forEach(x => items.push({ icon: '📅', t: String(x[0]), s: `Faturou ${R$(x[1])} · lucro de ${R$(x[2])}`, r: x[3] === 'me' ? 'ME' : x[3] === 'fl' ? 'freela' : 'MEI' }));
  }
  const inss = m.i5 > 0 ? ` ${B.anos(Math.floor(m.i5))} de INSS pelo MEI até agora: contam para a aposentadoria por idade, com um salário mínimo, mas não para a antecipada.` : '';
  items.push({ note: esc(m.st === 'fl' ? 'Freelancer lá fora não tem CNPJ brasileiro nem INSS daqui: o lucro inteiro paga imposto de renda.' : m.st === 'me'
    ? 'Microempresa no Simples Nacional: sem o teto do MEI, mas com contador, imposto sobre o faturamento e o INSS do pró-labore.'
    : `O DAS garante aposentadoria por idade, auxílio-doença e salário-maternidade. Não tem FGTS, férias pagas nem 13º.${inss}`) });
  const vida = m.tot > 0 ? ` · ${R$(P(m.tot))} de lucro na vida` : '';
  return {
    title: tit,
    top: `<div class="prof"><div class="pa" style="font-size:50px">${A.i}</div><div><h4>${esc(m.nm)}</h4><p>${esc(A.n)} · ${esc(regL)}</p><p>${esc(anos <= 0 ? 'Aberto este ano' : B.anos(anos) + ' de estrada')}${esc(vida)}</p></div></div>`,
    items
  };
};
MI.viewMeu = viewMeu;

B.addMenu('career', {
  id: 'mi_menu', order: 47, min: 18,
  cond: G => !royalOn(G) && !G.dead,
  item: G => {
    const m = G.mi;
    if (tem(G)) {
      const sub = m.pz ? 'Parado por enquanto' : `${AT[m.a].n} · ${m.fat ? `${R$(m.fat)} no último ano` : 'começando'}${m.dv > 0 ? ' · DAS atrasado' : ''}`;
      return [{ h: 'Por conta própria' }, { icon: AT[m.a].i, t: m.st === 'fl' ? 'Meus freelas' : m.st === 'me' ? 'Minha microempresa' : 'Meu MEI', s: `${m.nm} · ${sub}`, go: true, hot: m.dv > 0, fn: () => UI().push(viewMeu) }];
    }
    if (mlOn(G)) return [{ h: 'Por conta própria' }, { icon: '🧾', t: 'Abrir MEI', s: 'Militar da ativa não pode ter empresa', dis: true }];
    const fora = !isBR(G), fk = formalizavel(G);
    return [{ h: 'Por conta própria' }, { icon: fora ? '🌎' : '🧾', t: fora ? 'Trabalhar como freelancer' : 'Abrir MEI', s: fora ? 'CNPJ brasileiro não vale aqui: freela por conta própria' : fk ? 'Formalize o que você já faz, ou abra outra coisa' : `CNPJ na hora, DAS de uns ${R$(P(80))} por mês`, go: true, fn: () => UI().push(viewAbrir(false)) }];
  }
});

// ======================================================================
// EVENTOS (automáticos, só no diário; os três com escolha respeitam 1 popup a cada 5 anos do pacote)
// ======================================================================
const ativoEv = G => tem(G) && !G.mi.pz && !G.prison && !B.away() && !royalOn(G) && G.me.age >= 18;
const EV = (d, cap) => {
  const c0 = d.cond, acts = d.acts;
  d.min = d.min == null ? 18 : d.min; d.max = d.max == null ? 100 : d.max;
  d.cond = G => ativoEv(G) && (!acts || acts.includes(G.mi.a)) && (!c0 || c0(G));
  return B.ev(B.evCap(d, cap));
};
const popOk = G => { const m = G.mi; return !!m && (m.pp == null || G.year - m.pp >= 5); };
const NM = G => nomeQ(G.mi);

// cliente chato
const CHATO = {
  doces: ['Uma cliente encomendou um bolo de três andares às onze da noite, "para amanhã cedinho", e ainda pediu desconto de amiga. Vocês se conheceram naquele dia.', 'Um cliente pediu brigadeiro sem açúcar, sem leite condensado e sem chocolate. Você entregou uma bolinha de esperança.', 'Uma cliente devolveu o bolo de aniversário porque "o rosa estava rosa demais". Você comeu a fatia da raiva.'],
  manicure: ['Uma cliente chegou com a foto de uma unha de três centímetros, decorada à mão, e perguntou se dava para fazer em vinte minutos.', 'A cliente contou a vida inteira, inclusive o divórcio da prima, e no fim pediu para pagar "semana que vem". Faz três semanas.', 'Depois de escolher o esmalte entre quarenta vidrinhos, a cliente mudou de ideia com a primeira mão pronta.'],
  eletrica: ['O cliente ficou do seu lado o serviço inteiro dizendo que "o cunhado faz por metade do preço". O cunhado foi quem ligou o chuveiro no fio do abajur.', 'Você foi trocar uma tomada e saiu com uma lista de dezoito "já que você está aqui".', 'Um cliente pediu orçamento por um áudio de seis minutos, sem dizer o endereço nem qual era o problema.'],
  costura: ['A cliente trouxe uma calça para fazer a barra "para hoje à tarde" e voltou às cinco pedindo para ajustar a cintura também.', 'Um noivo deixou o terno para ajustar na véspera do casamento e emagreceu quatro quilos de nervoso até a prova final.', 'A cliente quis um vestido "igual ao da novela, mas diferente, entendeu?". Você não entendeu, e ela amou mesmo assim.'],
  artes: ['Uma cliente quis duzentas lembrancinhas personalizadas para o chá de bebê, com o nome do bebê, que ainda não tinha nome.', 'Um cliente achou o crochê caro e disse que a avó dele faz de graça. Você indicou a avó.', 'Na feirinha, uma senhora pegou cada peça da banca, comentou uma por uma e foi embora levando só um cartão.'],
  entregas: ['Um cliente pediu, pelo chat do app, para você "passar na farmácia rapidinho" no caminho, como se a bag térmica fosse carrinho de supermercado.', 'O endereço do app levava a um terreno baldio. O cliente, por mensagem: "é a casa azul depois do terreno, todo mundo sabe".', 'O cliente desceu de pijama depois de vinte minutos e ainda perguntou por que o sorvete tinha derretido.'],
  foto: ['A noiva pediu mil e duzentas fotos editadas "rapidinho", sem nenhum olho fechado, inclusive o do tio que dormiu na cerimônia.', 'Um cliente pediu para tirar dez anos do rosto na edição e depois reclamou que ficou "artificial".', 'Na formatura, cada família quis foto com a avó, a outra avó, o cachorro e o primo que veio de longe. Duas horas de "só mais uma".'],
  aulas: ['A mãe de um aluno pediu para você garantir o dez na prova. Você garantiu o esforço; o dez ficou por conta do aluno.', 'Um aluno passou a aula inteira provando que matemática "não serve para nada" e depois pediu ajuda para dividir a conta da pizza.', 'Remarcaram a aula pela quinta vez, sempre com dez minutos de antecedência.'],
  celular: ['O cliente trouxe o celular que caiu no vaso e jurou que "só molhou um pouquinho".', 'Um cliente pediu para recuperar as fotos de 2015 de um aparelho que tinha passado embaixo de um caminhão.', 'A cliente quis saber por que a troca de tela não resolveu a bateria, a câmera e o sinal do vizinho.'],
  loja: ['Uma cliente comprou um vestido, usou no casamento (a foto estava no Bobogram) e pediu a devolução porque "não serviu".', 'Um comprador abriu reclamação na Bobo Shop porque a blusa azul-marinho "era azul".', 'Um cliente perguntou no chat, às três da manhã, se a calça tinha outras cores além das doze do anúncio.'],
  design: ['O cliente pediu uma logo "moderna, mas clássica, chamativa, mas discreta" e aprovou a primeira versão. Depois de 23 alterações.', 'Pediram para deixar a logo maior. Depois, menor. Depois, "como estava no começo".', 'O cliente mandou a marca famosa de referência e pediu "igualzinho, mas que não seja cópia".'],
  motorista: ['O passageiro pediu para parar em três lugares "rapidinho" numa corrida de seis quilômetros. Foram quarenta minutos e uma estrela.', 'Um passageiro deu nota baixa porque a balinha era de menta, e não de morango.', 'Um passageiro entrou, deu boa-noite e dormiu. Acordou no destino e reclamou que o caminho "foi meio longo".']
};
EV({ id: 'mi_chato', p: 0.12, fx: G => { const m = G.mi; B.stat('hap', -B.rand(1, 3)); if (B.chance(0.3)) m.nt = Math.max(30, m.nt - 1); return fresh('chato_' + m.a, CHATO[m.a]); } }, { cd: 3 });

// avaliação boa ou ruim
EV({ id: 'mi_estrela', p: 0.12, fx: G => {
  const m = G.mi, ond = onde(m.a), boa = B.chance(B.clamp(0.35 + qual(G, m) * 0.5, 0.2, 0.9));
  if (boa) {
    m.nt = Math.min(50, m.nt + 1); B.stat('hap', 2);
    return ok(fresh('estrela_b', [
      `Avaliação nova ${ond}: cinco estrelas e um "atendimento nota mil, voltarei!". Você printou e mandou para a família.`,
      `Um cliente escreveu um textão ${ond} elogiando ${NM(G)}, com emoji de coração e tudo. Você leu e mandou para ${B.npcs('mae').some(p => !p.away) ? 'a sua mãe' : 'o grupo da família'}.`,
      `Cinco estrelas ${ond}, com a legenda "melhor da cidade". Exagero, claro. Mas ficou fixado no topo.`,
      `Um cliente deixou cinco estrelas ${ond} e uma foto do resultado. Virou a melhor propaganda do ano, e foi de graça.`
    ]));
  }
  m.nt = Math.max(30, m.nt - B.rand(1, 2)); B.stat('hap', -2);
  return ruim(fresh('estrela_r', [
    `Uma estrela ${ond}: "não gostei". Só isso. Sem motivo, sem foto, sem piedade.`,
    `Avaliação de uma estrela ${ond}, de alguém que pelo visto nunca foi cliente. Você respondeu com toda a educação do mundo e um ódio bem guardado.`,
    `Duas estrelas ${ond} porque "demorou". Demorou porque caía um temporal, mas tudo bem.`
  ]));
} }, { cd: 2 });

// cliente fiel e indicação (não vale para app, onde o cliente é do aplicativo)
EV({ id: 'mi_fiel', p: 0.1, cond: G => !APPS.includes(G.mi.a), fx: G => {
  const m = G.mi; m.fi += B.rand(2, 5); m.bn = Math.min(0.2, m.bn + 0.04); B.stat('hap', 2);
  return ok(fresh('fiel', [
    `Uma cliente fiel indicou ${NM(G)} no grupo da família, e choveram pedidos. Boca a boca ainda é o melhor anúncio.`,
    'A vizinha da esquina virou cliente fiel e agora faz propaganda grátis na fila da padaria, para quem quiser e para quem não quiser.',
    'Você ganhou um cliente que volta todo mês, paga em dia e ainda agradece. Espécie rara, a ser protegida.',
    `Um cliente antigo apareceu com dois amigos e uma frase: "falei que aqui é o melhor da cidade". Você fingiu modéstia por um instante.`
  ]));
} }, { cd: 3 });

// lojinha: frete que deu errado
EV({ id: 'mi_frete', p: 0.18, acts: ['loja'], fx: G => {
  const m = G.mi, c = custo(G, m, P(B.rand(60, 220)));
  if (B.chance(0.5)) m.nt = Math.max(30, m.nt - 1);
  return ruim(fresh('frete', [
    `O correio extraviou um pacote da lojinha, e o cliente abriu reclamação. Você mandou outra peça por conta própria: ${R$(c)} de prejuízo e uma avaliação salva.`,
    `Um pacote de ${NM(G)} foi parar em outro estado, deu uma volta pelo Brasil e voltou para você no mês seguinte. O reenvio saiu do seu bolso: ${R$(c)}.`,
    `A transportadora entregou a encomenda no vizinho, que usou a blusa num churrasco antes de devolver. Você mandou outra: ${R$(c)}.`,
    `O cliente jurou que a caixa chegou vazia. A foto mostrava a blusa no corpo dele, mas a Bobo Shop deu razão ao comprador. Prejuízo de ${R$(c)}.`
  ]));
} }, { cd: 2, max: 8 });

// lojinha: Bobo Friday
EV({ id: 'mi_friday', p: 0.3, acts: ['loja'], fx: G => {
  const m = G.mi, r = vendaExtra(G, m, B.randf(0.08, 0.14) * (fds(G) ? 0.6 : 1), 1.15);
  B.stat('hea', -1);
  return ok(fresh('friday', [
    `Bobo Friday na Bobo Shop: tudo pela metade do dobro, e ${NM(G)} vendeu num fim de semana o que vende num mês. Faturamento extra de ${R$(r.fat)}, com a margem apertada pelos descontos.`,
    `Na Bobo Friday, você ficou até de madrugada embalando pedido com fita adesiva e fé. ${R$(r.fat)} a mais no faturamento.`,
    `A Bobo Friday quase derrubou o site e derrubou de vez a mesa da sala, que virou estoque. Vendas extras: ${R$(r.fat)}.`
  ]));
} }, { cd: 2 });

// datas fortes do ano (Páscoa, Dia das Mães, Natal, formaturas, provas finais)
const DATAS = {
  doces: [c => `Páscoa chegou e ${c} virou fábrica de ovo de colher. A cozinha ficou interditada por duas semanas.`, () => 'No Dia das Mães, as cestas de café da manhã esgotaram na quinta. Você montou a última às cinco da manhã de domingo.', () => 'Encomendas de Natal: panetone caseiro, pavê e um pedido de rabanada para sessenta pessoas.'],
  artes: [() => 'Natal na feirinha: guirlanda, presépio de biscuit e enfeite de crochê saíram mais que pão quente.', () => 'Dia das Mães: as caixinhas decoradas esgotaram, e você passou a madrugada colando lacinho.'],
  manicure: [() => 'Semana de formaturas e casamentos: agenda lotada de sábado a sábado, e pé de madrinha até no domingo.', () => 'Véspera de Natal e Ano-Novo: todo mundo quis unha vermelha e dourada no mesmo dia.'],
  foto: [() => 'Temporada de formaturas: você fotografou beca, canudo e mãe chorando de três escolas diferentes.', () => 'Ensaio de Natal com a família toda de pijama combinando virou moda no bairro.'],
  costura: [() => 'Festa junina: você costurou vestido de quadrilha e camisa xadrez até sonhar com babado.', () => 'Fim de ano: todo mundo quis ajustar a roupa da festa da firma "para ontem".'],
  aulas: [() => 'Época de recuperação: pais desesperados lotaram sua agenda de reforço de matemática.', () => 'Véspera de vestibular: você virou plantão de dúvidas, inclusive por mensagem às onze da noite.'],
  celular: [() => 'Depois do Natal, metade do bairro apareceu com celular novo e película torta para você trocar.', () => 'Depois do Carnaval, choveu celular molhado, trincado ou as duas coisas.']
};
EV({ id: 'mi_datas', p: 0.12, acts: Object.keys(DATAS), fx: G => {
  const m = G.mi, r = vendaExtra(G, m, B.randf(0.05, 0.09) * (fds(G) ? 0.6 : 1));
  const f = B.freshPick ? B.freshPick('mi_datas_' + m.a, DATAS[m.a]) : B.pick(DATAS[m.a]);
  return ok(`${f(NM(G))} Faturamento extra de ${R$(r.fat)}.`);
} }, { cd: 3 });

// DAS esquecido ou declaração anual atrasada (multa pequena, como a de verdade)
EV({ id: 'mi_das', p: 0.06, cond: G => G.mi.st === 'mei' && isBR(G), fx: G => {
  const m = G.mi, decl = B.chance(0.5), c = custo(G, m, P(decl ? 50 : B.rand(15, 60)));
  B.stat('hap', -1);
  return ruim(decl ? fresh('dasn', [
    `A declaração anual do MEI vencia em maio, e você lembrou em julho. Multa de ${R$(c)} e um lembrete novo no celular.`,
    `Você esqueceu de entregar a declaração anual do MEI e só descobriu quando o portal travou a guia. Multa: ${R$(c)}.`
  ]) : fresh('dasesq', [
    `O boleto do DAS ficou embaixo do ímã da geladeira e venceu. Pagou depois com multa e juros: ${R$(c)} pela distração.`,
    `Você pagou o DAS de março em junho, com multa e juros (${R$(c)}). Prometeu pôr no débito automático. Prometeu.`
  ]));
} }, { cd: 4, max: 3 });

// nota fiscal: a primeira a gente nunca esquece
EV({ id: 'mi_nf', p: 0.1, cond: G => G.mi.st !== 'fl', fx: G => {
  B.stat('hap', 2);
  return fresh('nf', [
    'Uma empresa pediu nota fiscal, e você emitiu a primeira da vida pelo portal do governo. Levou quarenta minutos, dois tutoriais e um café. Você imprimiu uma cópia para emoldurar.',
    'Um cliente grande pediu nota fiscal. Você descobriu que dá para emitir pelo celular e se sentiu uma multinacional.'
  ]);
} }, { max: 1 });

// tombo nas entregas: sem patrão, o que segura é o INSS (se o DAS estiver em dia)
EV({ id: 'mi_tombo', p: 0.07, acts: ['entregas'], fx: G => {
  const m = G.mi, moto = m.vk === 'moto', okInss = m.st === 'me' || (m.st === 'mei' && m.dv <= 0 && G.year - m.y0 >= 1);
  B.stat('hea', -B.rand(4, 8)); B.stat('hap', -3);
  const lost = perde(G, m, 1 / 12);
  const queda = moto ? fresh('tombo_m', ['Você tomou um tombo de moto numa curva com areia e ficou um mês parad' + o() + ', com o joelho ralado e a bag térmica amassada.', 'Um carro abriu a porta sem olhar, e você foi parar no chão com moto e tudo. Um mês de molho e um capacete novo.'])
    : fresh('tombo_b', ['Você caiu da bike num buraco que estava lá desde a Copa passada e ficou um mês parad' + o() + ' com o pulso imobilizado.', 'A corrente da bike escapou numa descida, e você e o lanche foram parar na calçada. Um mês sem pedalar.']);
  let t = queda + (lost > 0 ? ` Foram ${R$(lost)} a menos no faturamento.` : '');
  if (m.st === 'fl') t += ' Freela lá fora não tem INSS daqui: o mês parado foi mês sem renda.';
  else if (okInss && !G.flags.retired) { const v = P(Math.round(BPC() / 12)); B.earn(v); t += ` Sem patrão, sem FGTS e sem atestado para a firma: o que segurou as contas foi o auxílio por incapacidade do INSS (${R$(v)}), garantido pelo DAS em dia.`; }
  else if (G.flags.retired) t += ' Aposentadoria não se acumula com auxílio do INSS: o mês parado foi só prejuízo.';
  else t += ' Com o DAS atrasado (ou pouco tempo de contribuição), nem auxílio do INSS: o mês parado foi mês sem renda.';
  return ruim(t);
} }, { cd: 6, max: 2 });

// motorista: o carro cobra a conta
EV({ id: 'mi_carro', p: 0.15, acts: ['motorista'], fx: G => {
  const m = G.mi;
  if (m.vk === 'alugado') { B.stat('hap', -2); return ruim(fresh('carro_al', ['A locadora cobrou a revisão, o arranhão na porta que já estava lá e a lavagem. Carro alugado é carro dos outros, até na hora da conta.', 'O aluguel do carro subiu de novo, e as corridas, não. Você fez a conta três vezes e ela continuou dando o mesmo resultado triste.'])); }
  if (B.chance(0.3)) { B.stat('hap', -2); return ruim(fresh('gasolina', ['A gasolina subiu de novo e a tarifa do Ubobo, não. Você passou a desligar o ar nas corridas curtas e a rezar nos sinais vermelhos.', 'Você calculou quanto ganha por quilômetro e descobriu que o posto de gasolina é seu sócio majoritário.'])); }
  const c = custo(G, m, P(B.rand(600, 1800)));
  const car = carroDe(G); if (car) car.cond = B.clamp((car.cond == null ? 80 : car.cond) - 4);
  return ruim(fresh('carro', [
    `O pneu furou duas vezes no mesmo mês, e a revisão dos 60 mil quilômetros chegou junto: ${R$(c)} saíram do lucro das corridas. Carro de aplicativo envelhece em dobro.`,
    `A suspensão pediu arrego depois de tanto quebra-molas. Oficina, peça e dois dias sem rodar: ${R$(c)}.`,
    `A embreagem foi embora numa subida, com passageiro dentro. Guincho, oficina e um pedido de desculpas: ${R$(c)}.`
  ]));
} }, { cd: 3 });

// apps: regras que mudam do nada
EV({ id: 'mi_app', p: 0.12, acts: APPS, fx: G => {
  const m = G.mi, app = m.a === 'motorista' ? 'Ubobo' : 'iBobo Food';
  const x = B.rand(0, 2);
  if (x === 0) { const lost = perde(G, m, 0.02); B.stat('hap', -3); return ruim(`Sua conta no ${app} foi bloqueada até segunda por "comportamento suspeito": você tinha aceitado pedidos demais. O suporte era um robô que pedia desculpas sem parar.${lost > 0 ? ` ${R$(lost)} a menos no ano.` : ''}`); }
  if (x === 1) { const r = vendaExtra(G, m, 0.03); B.stat('hea', -1); return ok(`Tarifa dinâmica na sexta à noite: você fez em quatro horas o que faz num dia inteiro (${R$(r.fat)} a mais) e foi dormir às quatro, rico de cansaço.`); }
  B.stat('hap', -2);
  return fresh('app', [`O ${app} mudou o cálculo dos ganhos de novo. Ninguém entendeu, mas todo mundo achou que ficou pior. Você passou a rodar mais para ganhar o mesmo.`, `O ${app} lançou uma "promoção para parceiros": rodar cem vezes na semana para ganhar um bônus que pagava um lanche. Você riu de nervoso.`]);
} }, { cd: 3 });

// fiado e preço de parente
const PROD = { doces: 'um bolo de aniversário', costura: 'a barra de seis calças', manicure: 'a unha do casamento', celular: 'a troca de tela', artes: 'as lembrancinhas do batizado', aulas: 'as aulas de reforço do filho', eletrica: 'a troca da fiação do banheiro' };
EV({ id: 'mi_fiado', p: 0.08, acts: Object.keys(PROD), setup: G => {
  const ps = (G.npcs || []).filter(p => p && p.alive && ['tio', 'primo', 'irmao', 'sogro', 'cunhado'].includes(p.rel) && p.age >= 18 && !p.away);
  return { p: ps.length ? B.pick(ps) : null };
}, fx: (G, c) => {
  const m = G.mi, pr = PROD[m.a], v = custo(G, m, P(B.rand(80, 260)));
  if (c.p) { B.bond(c.p, 2); return ruim(`${B.gp(c.p, 'Seu', 'Sua')} ${low(B.relName(c.p))} ${B.first(c.p)} pediu ${pr} fiado, "te pago no dia 10". Não disse de qual mês. O material (${R$(v)}) saiu do seu bolso.`); }
  return ruim(fresh('fiado', [`Você abriu um caderninho de fiado para a vizinhança. Já tem três páginas e nenhum pagamento: ${R$(v)} em material que não volta.`, `A família descobriu que você tem um negócio, e agora todo aniversário tem pedido com "preço de parente", que é de graça com abraço. ${R$(v)} em material só este ano.`]));
} }, { cd: 4, max: 3 });

// concorrência
const RIVAL = {
  doces: 'Abriu uma doceria gourmet na esquina, com brigadeiro de pistache a preço de joia.',
  manicure: 'Abriu uma esmalteria de rede no shopping do bairro, com promoção de inauguração e café expresso grátis.',
  celular: 'Abriu uma assistência técnica do outro lado da rua com o cartaz "conserto em 15 minutos".',
  loja: 'Uma loja gigante da Bobo Shop começou a vender as mesmas peças por um preço que nem cobre o seu custo.',
  aulas: 'Um cursinho online começou a oferecer reforço por um preço de lanche.',
  foto: 'Um sobrinho com celular novo começou a fazer "foto profissional" de casamento por um terço do preço.'
};
EV({ id: 'mi_rival', p: 0.06, cond: G => !APPS.includes(G.mi.a), fx: G => {
  const m = G.mi, base = RIVAL[m.a] || 'Um concorrente abriu perto de você com preço de inauguração e faixa na porta.';
  if (m.nt >= 46 && m.fi >= 6) { B.stat('hap', 2); return ok(`${base} A clientela fiel nem piscou: foi conferir e voltou dizendo que o seu é melhor.`); }
  m.bn = Math.max(-0.2, m.bn - 0.08); m.fi = Math.max(0, m.fi - 2); B.stat('hap', -2);
  return ruim(`${base} Parte da freguesia foi experimentar; o ano que vem vai exigir capricho.`);
} }, { cd: 6, max: 2 });

// curso gratuito para pequeno negócio
EV({ id: 'mi_curso', p: 0.07, cond: G => isBR(G) && G.mi.cb < 0.06, fx: G => {
  const m = G.mi; m.cb = Math.min(0.06, m.cb + 0.03); B.stat('int', 1);
  return ok(fresh('curso', [
    `Você fez o curso grátis do Sebobrae sobre "como precificar sem chorar" e descobriu que vendia abaixo do custo havia dois anos.`,
    'No curso gratuito do Sebobrae de redes sociais para pequenos negócios, você aprendeu a postar na hora certa e a não responder cliente com "?".',
    'Oficina do Sebobrae sobre fluxo de caixa: você fez uma planilha e, pela primeira vez, separou o dinheiro do negócio do dinheiro do mercado.'
  ]));
} }, { cd: 6, max: 2 });

// folga: quem é dono não tem férias remuneradas
EV({ id: 'mi_folga', p: 0.07, fx: G => {
  const m = G.mi;
  if (B.chance(0.5) && (m.fy || 0) > 0) { const lost = perde(G, m, 0.02); B.stat('hap', 4); return ok(fresh('folga_s', [`Você tirou uma semana de folga, a primeira em anos. Sem férias remuneradas, a praia custou a viagem e mais ${R$(lost)} que deixaram de entrar. Valeu cada centavo.`, `Você fechou a agenda por uma semana e foi visitar a família. Quem trabalha por conta própria paga as férias duas vezes: na viagem e no faturamento (${R$(lost)} a menos).`])); }
  B.stat('hap', -2);
  return fresh('folga_n', ['No feriadão, todo mundo viajou e você ficou trabalhando. Ser dono do próprio negócio é isso: o chefe nunca te dá folga.', 'Você tentou tirar férias e respondeu cliente da beira da piscina. Metade da viagem foi no celular; a outra metade, no protetor solar.']);
} }, { cd: 5 });

// microempresa: vida com contador
EV({ id: 'mi_contador', p: 0.15, cond: G => G.mi.st === 'me', fx: () => fresh('contador', [
  'O contador mandou a guia do Simples no último dia, às 23h40, com um "segue :)". Você pagou e envelheceu um pouco.',
  'Agora microempresa, você tem contador, certificado digital e uma pasta de papel que só cresce. Saudade do boleto único do MEI.',
  'O contador sugeriu separar a conta da empresa da conta pessoal. Você separou. Durou duas semanas.'
]) }, { cd: 4, max: 3 });

// equipamento que quebra na pior hora
const QUEBRA = {
  doces: ['A batedeira morreu no meio de um pedido de trezentos brigadeiros. Você terminou na mão e comprou outra no dia seguinte', 900],
  manicure: ['A estufa de esterilizar alicates queimou numa sexta-feira de agenda lotada. Estufa nova, na hora', 600],
  eletrica: ['A escada de alumínio entortou no meio de um serviço, com você em cima. Escada nova e um susto de graça', 700],
  costura: ['A máquina de costura travou com um vestido de noiva pela metade. Conserto urgente', 800],
  artes: ['A pistola de cola quente e o estoque de linha morreram na mesma semana', 300],
  entregas: ['O celular de trabalho caiu do suporte num buraco e virou mosaico. Sem celular, sem entrega: aparelho novo na hora', 1200],
  foto: ['A lente principal escorregou da mão no meio de um casamento. A noiva não percebeu; o seu bolso, sim', 3500],
  celular: ['A estação de solda pifou, e a lupa rachou no mesmo dia. Bancada nova', 1100],
  loja: ['A impressora de etiquetas parou na semana de mais pedidos, e você escreveu endereço à mão até comprar outra', 700],
  design: ['O notebook travou e levou junto o arquivo final de um cliente. Formatação, recuperação e um HD novo', 2500]
};
EV({ id: 'mi_quebra', p: 0.07, acts: Object.keys(QUEBRA), fx: G => {
  const m = G.mi, q = QUEBRA[m.a], c = custo(G, m, P(Math.round(q[1] * B.randf(0.8, 1.3))));
  return ruim(`${q[0]}: ${R$(c)}.`);
} }, { cd: 5, max: 3 });

// a família ajuda
EV({ id: 'mi_ajuda', p: 0.07, acts: ORD.filter(k => !APPS.includes(k)), setup: G => {
  const ps = (G.npcs || []).filter(p => p && p.alive && !p.away && p.rel !== 'pet' && ((['conjuge', 'namorado', 'noivo'].includes(p.rel) && p.age >= 18) || (p.rel === 'filho' && p.age >= 12 && p.age <= 40) || (['mae', 'pai'].includes(p.rel) && p.age <= 85)));
  return ps.length ? { p: B.pick(ps) } : null;
}, fx: (G, c) => {
  const p = c.p, n = `${B.gp(p, 'Seu', 'Sua')} ${low(B.relName(p))} ${B.first(p)}`, nm1 = B.first(p), ele = B.gp(p, 'ele', 'ela'), tarefa = { doces: 'enrolando brigadeiro', loja: 'embalando pedidos', costura: 'pregando botão', artes: 'colando lacinho', foto: 'segurando o rebatedor', celular: 'separando parafusinho', manicure: 'atendendo o telefone', aulas: 'corrigindo exercício', design: 'dando palpite na paleta de cores', eletrica: 'segurando a lanterna', entregas: 'conferindo o mapa no celular', motorista: 'limpando o carro' }[G.mi.a] || 'ajudando';
  B.bond(p, 4); B.stat('hap', 2);
  return ok(fresh('ajuda', [
    `${n} passou o fim de semana ${tarefa} com você e saiu com a frase do ano: "você precisa contratar alguém". Você contratou: ${ele}, com pagamento em pizza.`,
    `Num sábado corrido, ${low(n)} largou o que estava fazendo e passou o dia ${tarefa}. Negócio de uma pessoa só, com ajuda de quem ama.`,
    `${nm1} virou ${B.gp(p, 'sócio', 'sócia')} honorári${B.gp(p, 'o', 'a')} do negócio: participação zero nos lucros, mas ${tarefa} como ninguém.`
  ]));
} }, { cd: 5, max: 3 });

// golpe do comprovante falso
EV({ id: 'mi_golpe', p: 0.04, acts: ['loja', 'celular', 'doces', 'artes'], fx: G => {
  const m = G.mi, c = custo(G, m, P(B.rand(200, 900)));
  B.stat('hap', -4);
  return ruim(fresh('golpe', [
    `Um "cliente" mandou o comprovante de um Pix que nunca caiu, e você só percebeu depois de entregar a encomenda. Prejuízo de ${R$(c)} e uma lição: conferir o extrato antes.`,
    `Pediram uma encomenda grande e pagaram com um comprovante editado. Você entregou tudo antes de conferir: ${R$(c)} de prejuízo e um aviso fixado no perfil, "só entrego depois do Pix cair".`
  ]));
} }, { max: 1 });

// freela lá fora
EV({ id: 'mi_fora', p: 0.15, cond: G => G.mi.st === 'fl', fx: G => fresh('fora', [
  `Um cliente ${emPais(G)} pediu orçamento, achou caro, pechinchou e fechou. Pechincha, descobriu você, é idioma universal.`,
  'Lá fora, a parte mais difícil do freela é a burocracia: formulário em outra língua, imposto com outro nome e um carimbo que fica sempre na sala ao lado.',
  'A comunidade brasileira da cidade virou sua melhor clientela. Pagam bem, indicam muito e sempre perguntam se você traz pão de queijo.'
]) }, { cd: 3 });

// ---------- popups (no máximo 1 a cada 5 anos vindo deste pacote) ----------
const VIRAL = ['loja', 'doces', 'artes', 'manicure', 'costura', 'foto'];
EV({ id: 'mi_viral', p: 0.05, acts: VIRAL, cond: G => popOk(G) && G.year - G.mi.y0 >= 2,
  setup: G => { G.mi.pp = G.year; return { v: B.pick(['230 mil', '480 mil', '1,2 milhão de', '2 milhões de']) }; },
  icon: '📲', title: 'Viralizou!',
  text: (G, c) => `Um vídeo de ${NM(G)} viralizou no Bobogram: ${c.v} visualizações em dois dias. O celular não para de apitar com pedidos, perguntas e gente querendo saber "se entrega em Manaus".`,
  choices: [
    { t: 'Aceitar todos os pedidos', fx: G => { const m = G.mi, r = vendaExtra(G, m, B.randf(0.15, 0.25)); B.stat('hea', -5); B.stat('hap', 3); if (m.a === 'loja') m.esc = Math.round(Math.min(3, m.esc + 0.3) * 100) / 100; if (B.chance(0.4)) { m.nt = Math.max(30, m.nt - 2); return { t: `Você aceitou tudo e trabalhou feito louc${o()}. Faturou ${R$(r.fat)} a mais, mas atrasou metade das entregas, e as avaliações cobraram a conta.`, c: 'bad' }; } B.memory(`${m.nm} viralizou`, '📲'); return ok(`Você aceitou tudo, dormiu quatro horas por noite durante um mês e deu conta. ${R$(r.fat)} a mais no faturamento e um apelido novo: "aquel${o()} do vídeo".`); } },
    { t: 'Só o que dá para entregar bem', fx: G => { const m = G.mi, r = vendaExtra(G, m, B.randf(0.06, 0.1)); m.fi += B.rand(5, 10); m.nt = Math.min(50, m.nt + 1); m.bn = Math.min(0.2, m.bn + 0.08); if (m.a === 'loja') m.esc = Math.round(Math.min(3, m.esc + 0.15) * 100) / 100; B.memory(`${m.nm} viralizou`, '📲'); return ok(`Você abriu uma lista de espera e entregou tudo no capricho. ${R$(r.fat)} a mais agora e uma clientela nova que voltou depois.`); } },
    { t: 'Aproveitar e subir o preço', fx: G => { const m = G.mi, r = vendaExtra(G, m, B.randf(0.05, 0.08), 0.75); if (B.chance(0.5)) { m.nt = Math.max(30, m.nt - 1); return { t: `Preço novo, margem melhor: ${R$(r.fat)} a mais. Mas os comentários viraram "ficou metid${o()} depois da fama".`, c: 'bad' }; } return ok(`Você subiu o preço e ninguém reclamou: ${R$(r.fat)} a mais, com margem gorda. A fama tem lá suas vantagens.`); } }
  ] }, { cd: 8, max: 2 });

const GRANDE = {
  eletrica: 'Um condomínio de quatro prédios quer você para refazer a parte elétrica das áreas comuns.',
  foto: 'Uma escola quer você para as fotos de formatura de todas as turmas do ano.',
  costura: 'Uma quadrilha junina quer quarenta vestidos e quarenta camisas xadrez para o mês que vem.',
  doces: 'Um bufê quer três mil docinhos por mês para as festas da temporada.',
  aulas: 'Um cursinho do bairro quer você para as aulas de reforço de todo sábado do ano.',
  celular: 'Uma loja de usados quer passar para você todos os consertos do estoque.',
  design: 'Uma rede de padarias quer a identidade visual nova das doze lojas.',
  manicure: 'Um salão do centro quer você fixa nos sábados, com metade da agenda já cheia.'
};
EV({ id: 'mi_grande', p: 0.04, acts: Object.keys(GRANDE), cond: G => popOk(G) && G.year - G.mi.y0 >= 2,
  setup: G => { G.mi.pp = G.year; return {}; },
  icon: '🤝', dx: 'A proposta grande para o negócio', title: 'Proposta grande',
  text: G => `${GRANDE[G.mi.a].replace('você fixa', 'você ' + g('fixo', 'fixa'))} É o maior contrato da história de ${NM(G)}, e o prazo é apertado.${G.mi.st === 'mei' && (G.mi.fy || 0) > teto() * 0.7 ? ' Detalhe: com ele, o faturamento do ano pode passar do teto do MEI.' : ''}`,
  choices: [
    { t: 'Topar', fx: G => { const m = G.mi, r = vendaExtra(G, m, B.randf(0.12, 0.2)); B.stat('hea', -3); B.stat('hap', 4); m.fi += B.rand(2, 4); B.memory(`Fechou o maior contrato de ${m.nm}`, '🤝'); return ok(`Você topou, contratou ajuda por diária e entregou no prazo, por pouco. ${R$(r.fat)} a mais no faturamento do ano.`); } },
    { t: 'Negociar um prazo maior', fx: G => { const m = G.mi; if (B.chance(0.6)) { const r = vendaExtra(G, m, B.randf(0.07, 0.11)); return ok(`Eles aceitaram um prazo maior e um contrato menor. ${R$(r.fat)} a mais, sem virar noites.`); } B.stat('hap', -2); return { t: 'Eles não quiseram esperar e fecharam com outra pessoa. Pelo menos você dormiu bem.', c: 'bad' }; } },
    { t: 'Recusar', fx: G => { B.stat('hap', 1); return 'Você recusou com educação. Crescer é bom, mas dormir também é.'; } }
  ] }, { cd: 8, max: 2 });

EV({ id: 'mi_largar', p: 0.25, cond: G => popOk(G) && podeLargar(G, G.mi) && (G.mi.fat || 0) >= teto() * 0.25 && (G.mi.luc || 0) >= (CR().salary(G) - (G.yr.tax || 0)) * 0.35,
  setup: G => { G.mi.pp = G.year; return { t: low(B.jobTitle() || 'emprego') }; },
  icon: '🚪', title: 'Largar a CLT?',
  text: (G, c) => `${NM(G)} faturou ${R$(G.mi.fat || 0)} no ano passado só nos fins de semana, e o lucro já encosta no salário de ${c.t}. Dá para largar a carteira assinada e viver do negócio... mas sem FGTS, sem 13º, sem férias pagas e sem vale-refeição.`,
  choices: [
    { t: 'Pedir demissão e viver do negócio', fx: (G, c) => { const m = G.mi; if (!G.job) return null; CR().quit(); m.rt = Math.max(1, m.rt); B.memory('Largou a CLT para viver do próprio negócio', AT[m.a].i); B.stat('hap', 6); return { t: largarTxt(G, m, c.t), c: 'good big' }; } },
    { t: 'Ficar com os dois por enquanto', fx: () => { B.stat('hap', -1); return fresh('fica', ['Você ficou com os dois. A segurança da carteira assinada ganhou, por enquanto; o cansaço do fim de semana continua.', 'Por ora, o crachá fica. Você fez uma planilha com a data provável da sua liberdade e escondeu na gaveta.']); } }
  ] }, { cd: 5, max: 2 });

})();
