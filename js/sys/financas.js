/* BoboLife — Finanças do dia a dia: cartão de crédito com fatura anual, golpes de Pix, declaração do Imposto de Renda e previdência privada. Prefixo fz_ · estado G.fz */
'use strict';
(function () {
const B = window.B;
const FZ = (B.sys = B.sys || {}).fz = {};
const UI = () => B.ui;
const MO = () => B.sys.money;
const CR = () => B.sys.career;
const P = v => B.price(v);
const R$ = v => B.fmt(v);
const ok = t => ({ t, c: 'good' });
const ruim = t => ({ t, c: 'bad' });
const fresh = (k, arr) => (B.freshPick ? B.freshPick(k, arr) : B.pick(arr));
const NUM = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez'];
const numF = n => (n === 1 ? 'uma' : n === 2 ? 'duas' : NUM[n] || String(n));
const joinE = a => (a.length <= 1 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1]);

// ---------- estado compacto (saves antigos não têm G.fz) ----------
// G.fz = { cc: cartão | null, pv: previdência | null, ir: { pend, last, malha, n }, gp: { ok, nok, lost (R$ de hoje) }, pop: ano do último popup do pacote, cd/nn: limites dos eventos }
const st = (G = B.G) => {
  const s = G.fz || (G.fz = {});
  s.gp = s.gp || { ok: 0, nok: 0, lost: 0 };
  s.ir = s.ir || {};
  return s;
};
const isBR = G => (G.country || 'BR') === 'BR';
const adult = G => !!(G.me && G.me.age >= 18);
const free = G => !G.prison && !G.dead && !B.away();
// quem declara o IR brasileiro pelo pacote: adulto, morando no Brasil, fora da realeza
const declara = G => adult(G) && isBR(G) && !G.royal && !G.dead;
const temCartao = G => !!(G && G.fz && G.fz.cc);
const curso60 = G => !!(G.cs && (G.cs.certs || []).some(x => x && x.id === 'cs_idoso_info'));

// no máximo um popup do pacote a cada 5 anos
const popOk = G => { const s = st(G); return s.pop == null || G.year - s.pop >= 5; };
const markPop = G => { st(G).pop = G.year; };
const capOk = (G, k, cd, max) => { const s = st(G), c = s.cd || {}, n = s.nn || {}; return (c[k] == null || G.year - c[k] >= cd) && (!max || (n[k] || 0) < max); };
const capUse = (G, k) => { const s = st(G); s.cd = s.cd || {}; s.nn = s.nn || {}; s.cd[k] = G.year; s.nn[k] = (s.nn[k] || 0) + 1; };
// placar de golpes (perda guardada em reais de hoje)
const golpe = (G, caiu, perda = 0) => { const g = st(G).gp; if (caiu) { g.nok++; g.lost += Math.round((perda || 0) / (G.cpi || 1)); } else g.ok++; };

// renda anual de referência (salário + aposentadoria, ou o que entrou no último ano declarado)
const rendaAnual = (G = B.G) => {
  const sal = G.job && CR() ? CR().salary(G) : 0;
  const pen = G.flags.retired && G.pension ? B.price(G.pension) : 0;
  const L = G.fz && G.fz.ir && G.fz.ir.last;
  const ult = L && L.y >= G.year - 2 ? Math.round((L.baseR || 0) * (G.cpi || 1)) : 0;
  return Math.max(sal + pen, ult);
};

// ======================================================================
// CARTÃO DE CRÉDITO
// cc = { L: limite em R$ de hoje, since, y: anos em dia, ruim, pts, Llog, fat: { y, v, st: aberta|paga|min|parc, it }, rot: { v }, parc: { p, n } }
// A fatura fecha uma vez por ano com parte das contas do dia a dia, que o custo de vida já descontou.
// Sem fazer nada, ela é paga inteira no débito automático (nada muda). Mínimo e parcelamento devolvem o dinheiro
// agora e cobram com juros no ano seguinte: o rotativo dobra (teto legal de 100% da dívida) e o parcelado sai 43% mais caro.
// ======================================================================
const PARC_I = 0.06;
const PARC_K = PARC_I / (1 - Math.pow(1 + PARC_I, -12)) * 12;
const limReal = (G, cc) => {
  const r = rendaAnual(G) / (G.cpi || 1);
  let L = B.clamp(r * 0.2, 1500, 80000);
  if (cc) L *= (1 + Math.min(0.5, 0.05 * (cc.y || 0))) * Math.pow(0.85, Math.min(3, cc.ruim || 0));
  return Math.max(1500, Math.round(L / 100) * 100);
};
const limTxt = L => R$(Math.round(P(L) / 100) * 100);
const ccDebt = cc => (cc ? (cc.rot ? Math.round(cc.rot.v * 1.5) : 0) + (cc.parc ? Math.round(cc.parc.p * cc.parc.n * 0.85) : 0) : 0);
FZ.ccDebt = (G = B.G) => ccDebt(G.fz && G.fz.cc);
const ITENS12 = ['a geladeira em 12x sem juros', 'o celular em 10x sem juros', 'a fritadeira elétrica em 12x sem juros', 'o sofá retrátil em 12x sem juros', 'a TV nova em 12x sem juros', 'o colchão ortopédico em 12x sem juros', 'a máquina de lavar em 12x sem juros', 'a bicicleta ergométrica em 12x sem juros (que virou cabide)'];
const ITENS = ['o mercado do mês', 'a farmácia', 'o delivery de sexta', 'duas assinaturas de streaming', 'o posto de gasolina', 'a padaria de domingo', 'o presente do amigo-secreto', 'o pet shop'];
const pickItens = () => { const a = B.shuffle(ITENS.slice()).slice(0, 2); return { a, p: B.pick(ITENS12) }; };

FZ.canAsk = (G = B.G) => {
  if (!adult(G)) return `Só a partir dos 18. Até lá, quem tem cartão são os adultos da casa.`;
  if (G.royal) return 'A Coroa não usa cartão de banco: as contas reais são assunto do Tesouro do Reino.';
  if (!isBR(G)) return 'O cartão do BoboBank só é emitido para quem mora no Brasil.';
  if (G.flags.serasa) return 'Com o nome sujo, nenhum banco libera cartão de crédito.';
  if (rendaAnual(G) < P(15000)) return 'Sem renda comprovada, sem cartão de crédito.';
  return null;
};
FZ.pedir = (G = B.G) => {
  const s = st(G); if (s.cc) return null;
  const no = FZ.canAsk(G);
  if (no) return { t: no + (/renda/.test(no) ? ' O gerente ofereceu um cartão pré-pago e um folheto.' : ''), icon: '🚫' };
  if (!B.limit('fz_pedir', 1)) return { t: 'Você já pediu um cartão este ano.', icon: '💳' };
  s.cc = { L: 0, since: G.year, y: 0, ruim: 0, pts: 0, fat: null }; s.tc = 1;
  s.cc.L = limReal(G, s.cc); s.cc.Llog = s.cc.L;
  return { t: `Cartão de crédito aprovado! Limite de ${limTxt(s.cc.L)}, sem anuidade. O app soltou confete e já sugeriu parcelar um celular em 12x sem juros.`, icon: '💳', c: 'good', keep: true };
};
FZ.cancelar = (G = B.G) => {
  const s = st(G), cc = s.cc; if (!cc) return null;
  const d = ccDebt(cc);
  if (d > 0) return { t: `Antes de cancelar, quite a dívida do cartão (${R$(d)}).`, icon: '💳' };
  s.cc = null;
  return { t: B.pick(['Você cancelou o cartão de crédito. O atendente ofereceu três vezes um limite maior antes de aceitar.', 'Cartão cancelado. Você cortou o plástico em quatro pedaços, numa cerimônia solene na cozinha.']), icon: '✂️', keep: true };
};
FZ.doMin = (G = B.G) => {
  const cc = st(G).cc, f = cc && cc.fat; if (!f || f.st !== 'aberta') return null;
  const min = Math.round(f.v * 0.15), R = f.v - min;
  f.st = 'min'; cc.rot = { v: R }; cc.ruim = (cc.ruim || 0) + 1;
  B.money(R);
  return { t: `Você pagou só o mínimo da fatura (${R$(min)}) e ${R$(R)} ficaram na conta... e no rotativo. Até o fechamento do ano que vem, essa dívida vira ${R$(R * 2)}: os juros do rotativo passam de 100% ao ano, e a lei só segura o total no dobro.`, icon: '🔄', c: 'bad' };
};
FZ.doParc = (G = B.G) => {
  const cc = st(G).cc, f = cc && cc.fat; if (!f || f.st !== 'aberta') return null;
  const p = Math.round(f.v * PARC_K / 12);
  f.st = 'parc'; cc.parc = { p, n: 11 }; cc.ruim = (cc.ruim || 0) + 1;
  B.money(f.v - p);
  return { t: `Fatura parcelada em 12x de ${R$(p)}, com juros de 6% ao mês. A primeira parcela já saiu; as outras 11 vêm no ano que vem. Total: ${R$(p * 12)}, ${R$(p * 12 - f.v)} só de juros.`, icon: '📆', c: 'bad' };
};
FZ.quitar = (G = B.G) => {
  const cc = st(G).cc, d = ccDebt(cc); if (!d) return null;
  if (!B.pay(d)) return { t: `Você precisa de ${R$(d)} na conta para quitar a dívida do cartão.`, icon: '💸' };
  cc.rot = null; cc.parc = null; if (cc.fat && cc.fat.st !== 'aberta') cc.fat.st = 'paga';
  return { t: `Dívida do cartão quitada: ${R$(d)}. O app mostrou "fatura em dia" e você quase chorou.`, icon: '🎉', c: 'good' };
};

// ======================================================================
// PREVIDÊNCIA PRIVADA (BoboPrev)
// pv = { t: 'pgbl'|'vgbl', b: saldo, ap: total aportado (base do VGBL), y0: ano do 1º aporte, pct: % da renda por ano, aY: { y, v }, renda: { n } }
// Rende como o Tesouro do money.js (inflação + 3 a 5%), menos 1,2% de taxa de administração e sem IR anual;
// no resgate, IR da tabela regressiva (35% até 2 anos ... 10% depois de 10). PGBL: o aporte de até 12% da renda abate na
// declaração e o IR do resgate é sobre tudo. VGBL: não abate, e o IR é só sobre o rendimento.
// ======================================================================
const ADM = 0.012;
const pvRate = (G, pv) => { const y = pv.y0 == null ? 0 : G.year - pv.y0; return y <= 2 ? 0.35 : y <= 4 ? 0.3 : y <= 6 ? 0.25 : y <= 8 ? 0.2 : y <= 10 ? 0.15 : 0.1; };
const pvIR = (G, pv, g) => { if (!(g > 0) || !(pv.b > 0)) return 0; const base = pv.t === 'vgbl' ? g * Math.max(0, 1 - (pv.ap || 0) / pv.b) : g; return Math.round(base * pvRate(G, pv)); };
const pvNet = (G, pv) => (pv && pv.b > 0 ? pv.b - pvIR(G, pv, pv.b) : 0);
FZ.pvNet = (G = B.G) => pvNet(G, G.fz && G.fz.pv);
// tira g do saldo (com o IR) e devolve o líquido
const pvTake = (G, pv, g) => {
  g = Math.min(pv.b, Math.round(g)); if (g <= 0) return { g: 0, ir: 0, net: 0 };
  const ir = pvIR(G, pv, g);
  pv.ap = Math.round((pv.ap || 0) * (1 - g / pv.b));
  pv.b = Math.round(pv.b - g);
  return { g, ir, net: g - ir };
};
FZ.contratar = (G, t, pct) => {
  const s = st(G); if (s.pv) return null;
  if (!adult(G)) return { t: 'Previdência privada só a partir dos 18.', icon: '🏦' };
  if (!isBR(G) || G.royal) return { t: 'O BoboPrev só atende quem mora no Brasil.', icon: '🏦' };
  s.pv = { t: t === 'vgbl' ? 'vgbl' : 'pgbl', b: 0, ap: 0, y0: null, pct: [0, 4, 8, 12].includes(pct) ? pct : 8, aY: null, renda: null, since: G.year };
  const tp = s.pv.t.toUpperCase();
  return { t: `Você contratou um plano BoboPrev ${tp}, com aporte anual de ${s.pv.pct}% da renda, debitado no fim de cada ano. O gerente comemorou mais que você. Seu eu de 70 anos mandou um joinha.`, icon: '🏦', c: 'good', keep: true };
};
FZ.setPct = (G, pct) => { const pv = st(G).pv; if (!pv || pv.renda) return null; pv.pct = [0, 4, 8, 12].includes(pct) ? pct : pv.pct; return { t: pv.pct ? `Aporte anual da previdência: ${pv.pct}% da renda.` : 'Aportes anuais da previdência pausados. O saldo continua rendendo.', icon: '🏦', toast: true, keep: true, nolog: true }; };
FZ.aportar = (G, v) => {
  const pv = st(G).pv; if (!pv || pv.renda) return null;
  v = Math.round(v); if (!(v > 0)) return null;
  if (!B.limit('fz_pv_extra', 1)) return { t: 'Você já fez um aporte extra este ano.', icon: '🏦' };
  if (!B.pay(v)) { G.yr.acts.fz_pv_extra--; return { t: 'Saldo insuficiente para esse aporte.', icon: '💸' }; }
  pvIn(G, pv, v);
  return { t: `Aporte extra de ${R$(v)} na previdência. Saldo do plano: ${R$(pv.b)}.`, icon: '🏦', c: 'good' };
};
const pvIn = (G, pv, v) => {
  pv.b += v; pv.ap = (pv.ap || 0) + v; if (pv.y0 == null) pv.y0 = G.year;
  pv.aY = { y: G.year, v: (pv.aY && pv.aY.y === G.year ? pv.aY.v : 0) + v };
};
FZ.resgatar = G => {
  const s = st(G), pv = s.pv; if (!pv || !(pv.b > 0)) return null;
  const r = pvTake(G, pv, pv.b), rate = Math.round(pvRate(G, pv) * 100);
  s.pv = null;
  B.money(r.net);
  const cedo = !G.flags.retired && G.me.age < 60;
  return { t: `Você resgatou ${R$(r.g)} da previdência. O IR levou ${R$(r.ir)} (${rate}%${pv.t === 'vgbl' ? ' sobre o rendimento' : ''}) e ${R$(r.net)} caíram na conta.${cedo ? ' Resgate antes da aposentadoria: o plano acabou cedo, mas o dinheiro é seu.' : ' O plano cumpriu a missão.'}`, icon: '🏦', c: 'good' };
};
FZ.virarRenda = G => {
  const pv = st(G).pv; if (!pv || pv.renda || !(pv.b > 0)) return null;
  if (!G.flags.retired && G.me.age < 60) return { t: 'A renda da previdência é para a aposentadoria (ou a partir dos 60).', icon: '🏦' };
  pv.renda = { n: 20 }; pv.pct = 0;
  return { t: `A previdência virou renda: cerca de ${R$(Math.round(pv.b / 20))} por ano durante 20 anos, com o saldo ainda rendendo. O IR é descontado em cada pagamento.`, icon: '🏖️', c: 'good', keep: true };
};
// conta no vermelho: depois da poupança, do Tesouro e das ações, a previdência cobre o rombo (com o IR do resgate)
const coverPv = G => {
  const pv = G.fz && G.fz.pv; if (!pv || !(pv.b > 0) || !(G.money < 0)) return;
  const need = -G.money;
  const k = pv.t === 'vgbl' ? 1 - Math.max(0, 1 - (pv.ap || 0) / pv.b) * pvRate(G, pv) : 1 - pvRate(G, pv);
  const r = pvTake(G, pv, Math.min(pv.b, Math.ceil(need / Math.max(0.5, k))));
  if (!r.g) return;
  B.money(r.net);
  if (!(pv.b > 0)) G.fz.pv = null;
  B.log(`Sua conta afundou e você resgatou ${R$(r.g)} da previdência para cobrir o rombo (${R$(r.ir)} ficaram com o IR).`, 'bad');
};

// ======================================================================
// IMPOSTO DE RENDA: declaração em abril, com o que o jogo já cobrou
// O money.js desconta o IR do salário no ano e o das outras rendas (B.earn) no fim do ano. Aqui:
// - quem tem salário E outras rendas: o fim do ano cobra as outras rendas como se fossem a única fonte, e a diferença da
//   faixa maior (a soma pula de faixa) vira o "imposto a pagar" de abril. O total cobrado é o mesmo de antes, uma vez só;
// - restituição: o que os dependentes (filhos até 21 anos, ou 24 na faculdade) e o PGBL (até 12% da renda) abatem.
// ======================================================================
const CONTR = { de: { os: 'dos', as: 'das', o: 'do', a: 'da' }, a: { os: 'aos', as: 'às', o: 'ao', a: 'à' } };
const contr = (pre, t) => t.replace(/^(os|as|o|a) /, (x, ar) => CONTR[pre][ar] + ' ');
const DEP = 2275;
const dependentes = G => G.npcs.filter(p => p.alive && p.rel === 'filho' && (p.age < 21 || (p.age < 24 && p.kd && p.kd.facul && !p.kd.formou)));
const fontes = G => {
  const f = [];
  if ((G.assets || []).some(a => a.kind === 'casa' && a.tenant)) f.push('o aluguel do imóvel');
  if ((G.biz || []).length) f.push(G.biz.length > 1 ? 'o lucro dos negócios' : 'o lucro da empresa');
  const c = G.career || {};
  if (c.special || c.music || c.act || (c.fb && c.fb.stage === 'pro') || (G.tube && G.tube.subs > 1000)) f.push('os cachês');
  if (G.flags.retired && G.pension) f.push('a aposentadoria');
  return f.length ? f.slice(0, 2) : ['as outras rendas'];
};
const fTxt = (p, pre) => joinE((p.fa || ['as outras rendas']).map(x => (pre ? contr(pre, x) : x)));
B.on('afterYear', G => {
  if (!declara(G)) return;
  const s = st(G), tax = MO().tax, sal = G.yr.salPaid || 0, v = G.txAcc || 0;
  // o ajuste de salário da cidade (cidades.js) entra pelo B.earn, mas é salário: retido na fonte, não é "outra renda"
  const cd = Math.max(0, Math.min(v, G.yr.cdSal > 0 ? G.yr.cdSal : 0)), salE = sal + cd, out = v - cd, base = sal + v;
  // abaixo da faixa de isenção não precisa declarar
  if (base <= 0 || tax(base) <= 0) return;
  let stack = 0;
  if (sal > 0 && out > 0) {
    stack = Math.max(0, tax(salE + out) - tax(salE) - tax(out));
    if (stack > 0) {
      // no lugar do money.js (ordem 20): na fonte e no carnê-leão sai o imposto de cada renda sozinha; o pulo de faixa fica para abril
      const yEnd = tax(salE) - tax(sal) + tax(out);
      G.txAcc = 0;
      if (yEnd > 0) { B.money(-yEnd); G.yr.tax = (G.yr.tax || 0) + yEnd; if (yEnd >= P(5000)) MO().leao(yEnd); }
    }
  }
  const kids = dependentes(G);
  const pv = s.pv, prev = pv && pv.t === 'pgbl' && pv.aY && pv.aY.y === G.year ? Math.min(pv.aY.v, Math.round(base * 0.12)) : 0;
  const D = kids.length * P(DEP) + prev;
  const devido = tax(base), rest = D > 0 ? Math.max(0, devido - tax(Math.max(0, base - D))) : 0;
  s.ir.pend = { y: G.year, sal: salE, v: out, stack, rest, deps: kids.length, dg: kids.length && kids.every(k => k.g === 'f') ? 'f' : 'm', prev, devido, baseR: Math.round(base / (G.cpi || 1)), fa: out > 0 ? fontes(G) : null };
}, 19);

const LOTE = ['primeiro', 'segundo', 'terceiro', 'quarto', 'último'];
// motivos da restituição: lista de expressões com artigo (contraídas com "de"/"a" quando preciso) e se o sujeito é plural
const motivo = p => {
  const it = [];
  if (p.deps === 1) it.push(p.dg === 'f' ? 'a filha declarada como dependente' : 'o filho declarado como dependente');
  else if (p.deps > 1) it.push(p.dg === 'f' ? `as ${numF(p.deps)} filhas declaradas como dependentes` : `os ${NUM[p.deps] || p.deps} filhos declarados como dependentes`);
  if (p.prev) it.push('os aportes na previdência');
  if (!it.length) it.push('os descontos da declaração');
  return { it, pl: it.length > 1 || p.deps !== 1, t: pre => joinE(pre ? it.map(x => contr(pre, x)) : it) };
};
const irLine = (G, p, net) => {
  const x = R$(Math.abs(net));
  if (net < 0) {
    const m = motivo(p), lote = B.pick(LOTE);
    return fresh('fz_irr', [
      `Com ${m.t()}, deu restituição de ${x}, que caiu na conta no ${lote} lote. ${G.prison ? 'A notícia chegou por carta, com a conta feita a lápis.' : 'Você conferiu o app quatro vezes por dia até cair.'}`,
      `${B.cap(m.t())} ${m.pl ? 'renderam' : 'rendeu'} ${x} de restituição, paga no ${lote} lote. O Leão devolveu um pedacinho.`,
      `A Receita aceitou o desconto ${m.t('de')} e devolveu ${x} no ${lote} lote. Dinheiro que já era seu, mas parece presente.`,
      `Restituição de ${x} no ${lote} lote, graças ${m.t('a')}. ${G.prison ? 'Na cantina do presídio, isso compra muito biscoito.' : B.rico(G) ? 'Quem cuida das suas contas mandou a notícia com um emoji de festa.' : 'Você já sabe onde vai gastar: em nada, porque tem boleto.'}`
    ]);
  }
  if (net > 0) {
    const cota = B.rico(G) ? ', pagos de uma vez só' : net >= P(3000) ? ', parcelados em 8 quotas' : ', pagos à vista no DARF';
    const alivio = p.rest > 0 ? `, já descontado o abatimento ${motivo(p).t('de')}` : '', sl = G.flags.retired && !G.job ? 'a aposentadoria' : B.sys.emprego && B.sys.emprego.aut(G) ? 'o ganho do trabalho' : 'o salário';
    return fresh('fz_irp', [
      `Somando ${sl} com ${fTxt(p)}, a renda pulou de faixa: deu ${x} de imposto a pagar${cota}${alivio}. O Leão mandou lembranças.`,
      `A declaração juntou ${sl} e ${fTxt(p)}, e a conta não fechou: ${x} de imposto a pagar${cota}${alivio}. Mais de uma fonte de renda, mais de um motivo para suspirar.`,
      `O desconto do ano não contava com ${fTxt(p)}. Faltaram ${x}${cota}${alivio}. Você pagou e foi conferir o extrato de olho meio fechado.`
    ]);
  }
  return fresh('fz_ir0', [
    'O que foi descontado ao longo do ano bateu certinho: nem restituição, nem boleto. O Leão bocejou.',
    'Resultado: zero a pagar, zero a restituir. Emoção nenhuma, paz total.',
    `O programa da Receita fez 47 perguntas, você respondeu 46 e a conta fechou em zero. Vocês estão quites, até o ano que vem.`,
    `Saldo final: nem um centavo pra lá, nem pra cá. Você ficou ${B.g('levemente decepcionado', 'levemente decepcionada')}.`
  ]);
};
// abril: a declaração do ano que passou
B.on('year', G => {
  const s = G.fz; if (!s || !s.ir) return;
  // malha do ano passado que não chegou a virar popup: resolve sozinha (como quem deixou como está)
  if (s.ir.malha && s.ir.malha.y < G.year) malhaAuto(G);
  const p = s.ir.pend; if (!p) return;
  delete s.ir.pend;
  if (G.dead || !adult(G)) return;
  s.ir.n = (s.ir.n || 0) + 1;
  const net = p.stack - p.rest;
  const first = s.ir.n === 1 && !(G.gen > 1 && G.me.age > 28); // herdeiro adulto já declarava
  const last = { y: p.y, baseR: p.baseR, base: p.sal + p.v, pago: p.devido, deps: p.deps, prev: p.prev, net, malha: null };
  s.ir.last = last;
  // malha fina: rara, só com algo para conferir e com espaço para um popup
  const chk = p.rest > 0 || p.stack > 0 || p.baseR > 60000;
  const pm = 0.012 + (p.rest >= P(2000) ? 0.02 : 0) + (p.stack > 0 ? 0.015 : 0) + (B.trait('malandro') ? 0.01 : 0) + (p.deps >= 3 ? 0.01 : 0);
  if (!first && chk && free(G) && isBR(G) && popOk(G) && B.chance(pm)) {
    markPop(G);
    const rest = net < 0 ? -net : 0, aPagar = net > 0 ? net : 0;
    if (aPagar) { B.money(-aPagar); s.ir.paid = { y: G.year, v: aPagar }; }
    const dif = rest > 0 ? Math.round(rest * B.randf(0.3, 0.7)) : Math.round(B.clamp(p.devido * B.randf(0.03, 0.08), P(300), P(15000)));
    const kind = p.stack > 0 && B.chance(0.6) ? 'fonte' : p.prev > 0 && B.chance(0.5) ? 'prev' : p.deps > 0 && B.chance(0.6) ? 'dep' : dif < P(3000) ? 'bico' : 'informe';
    s.ir.malha = { y: G.year, rest, dif: Math.max(P(150), dif), kind, fa: p.fa };
    last.malha = 'pend';
    B.log(`🦁 ${B.freshPick('fz_malha', [`Declaração do IR (ano-base ${p.y}) entregue... e o extrato veio amarelo: pendência na Receita.`, `A sua declaração do IR (ano-base ${p.y}) caiu na malha fina: pendência na Receita. O aviso veio num tom de amarelo muito educado.`, `Você entregou a declaração do IR (ano-base ${p.y}) às onze da noite do último dia. Às oito da manhã, a Receita já tinha achado uma pendência.`, `Pendência na Receita: a declaração do IR (ano-base ${p.y}) não bateu. Era um número só, e ele estava bem escondido.`, `A Receita leu a sua declaração do IR (ano-base ${p.y}) com mais atenção do que você: pendência.`])}${rest ? ` A restituição de ${R$(rest)} ficou retida.` : ''}${aPagar ? ` Os ${R$(aPagar)} de imposto a pagar já saíram da conta.` : ''}`, 'bad');
    return;
  }
  if (net > 0) { B.money(-net); s.ir.paid = { y: G.year, v: net }; }
  else if (net < 0) B.money(-net);
  const pre = () => G.prison ? 'Mesmo atrás das grades, seu advogado entregou a declaração do Imposto de Renda. ' : B.away() ? 'Lá do espaço, por procuração, você entregou a declaração do Imposto de Renda. A Receita não aceitou "estava em órbita" como desculpa. ' : !isBR(G) ? 'Mesmo morando fora, você acertou o Imposto de Renda do último ano no Brasil. ' : first && G.me.age < 45 ? `Sua primeira declaração do Imposto de Renda! Você achou o informe de rendimentos no e-mail, baixou o programa da Receita e entregou em abril. ` : fresh('fz_irpre', ['Em abril, você entregou a declaração do Imposto de Renda. ', 'Imposto de Renda entregue no último dia, com a internet já engasgando. ', 'Você passou um sábado procurando recibo de dentista para o Imposto de Renda. ', 'A declaração do Imposto de Renda saiu em maio, com café e uma calculadora emprestada. ', 'Imposto de Renda: você digitou tudo de novo, porque o programa fechou sozinho. ', 'Este ano você fez o Imposto de Renda em março e contou para todo mundo. ', 'Chegou a época da pasta azul: Imposto de Renda. ', 'Você pediu ajuda a um primo que entende de Imposto de Renda. Ele entendia de ligar para outro primo. ']);
  // no diário: a primeira, as grandes, as que mudam de sinal e, no resto, uma a cada nove anos (a tela mostra todas)
  const sg = Math.sign(Math.abs(net) >= P(150) ? net : 0);
  const notavel = first || (G.prison && G.year - (s.ir.logY || 0) >= 5) || B.away() || !isBR(G) || (Math.abs(net) >= P(3000) && G.year - (s.ir.logY || 0) >= 6) || (sg !== 0 && G.year - (s.ir.logY || 0) >= (sg !== s.ir.logS ? 5 : 9));
  if (notavel || B.chance(0.06)) { s.ir.logY = G.year; s.ir.logS = sg; B.log('🦁 ' + pre() + irLine(G, p, net), net < 0 ? 'good' : net > 0 ? 'bad' : '', !sg && { so: 1 }); }
}, 49);
// o imposto a pagar de abril entra no "Imposto de renda" do resumo do ano (o money.js escreve o do salário na ordem 50)
B.on('year', G => { const s = G.fz; if (s && s.ir && s.ir.paid && s.ir.paid.y === G.year) G.yr.tax = (G.yr.tax || 0) + s.ir.paid.v; }, 51);

const MALHA_TXT = {
  fonte: m => `A Receita diz que o valor declarado ${fTxt(m, 'de')} não bate com o que a fonte pagadora informou`,
  prev: () => 'A Receita quer conferir o comprovante dos aportes na previdência',
  dep: () => 'Um dos seus dependentes também apareceu na declaração de outra pessoa, e a Receita quer saber, afinal, quem declara quem',
  bico: () => 'Apareceu no sistema um informe de rendimentos de um bico antigo que você nem lembrava',
  informe: () => 'O informe de rendimentos que a empresa mandou para a Receita não bate com o que você declarou, e ninguém sabe dizer quem errou'
};
const malhaFim = (G, outcome) => { const s = st(G); if (s.ir.last && s.ir.last.malha === 'pend') s.ir.last.malha = outcome; delete s.ir.malha; };
const malhaAuto = G => {
  const m = st(G).ir.malha; if (!m) return;
  if (B.chance(0.5)) { if (m.rest) B.money(m.rest); malhaFim(G, 'ok'); B.log(`🦁 A pendência da malha fina se resolveu: era erro da fonte pagadora.${m.rest ? ` A restituição de ${R$(m.rest)} foi liberada no lote residual.` : ''}`, 'good'); }
  else { const v = Math.round(m.dif * 1.75); B.money(m.rest - v); malhaFim(G, 'multa'); B.log(`🦁 A malha fina virou auto de infração: diferença de ${R$(m.dif)} mais multa de 75%${m.rest ? `, descontados da restituição retida` : ''}. O Leão não esquece.`, 'bad'); }
};
B.ev({
  id: 'fz_malha', min: 18, max: 120, p: 1, once: false, chain: true,
  cond: G => !!(G.fz && G.fz.ir && G.fz.ir.malha && G.fz.ir.malha.y === G.year) && free(G),
  setup: G => { const m = G.fz.ir.malha; return { m, ct: B.chance(0.5) ? 'm' : 'f' }; },
  icon: '🦁', title: 'Malha fina',
  text: (G, c) => `Você abriu o extrato da declaração e lá estava, em amarelo: "pendências". ${MALHA_TXT[c.m.kind] ? MALHA_TXT[c.m.kind](c.m) : MALHA_TXT.bico()}. A diferença é de ${R$(c.m.dif)}.${c.m.rest ? ` Sua restituição de ${R$(c.m.rest)} está retida até resolver.` : ''}`,
  choices: [
    { t: 'Mandar a declaração retificadora', sub: 'paga a diferença com juros, sem multa',
      fx: (G, c) => { const m = c.m, v = Math.round(m.dif * 1.1); B.money(m.rest - v); malhaFim(G, 'ret'); B.stat('int', 1);
        return m.rest > v ? ok(`Você corrigiu a declaração. A Receita liberou ${R$(m.rest - v)} da restituição, já descontada a diferença com juros. Sem multa, só um susto.`) : ruim(`Você retificou e pagou ${R$(v - m.rest)} de diferença, com juros e sem multa. Doeu, mas o CPF voltou a dormir em paz.`); } },
    { t: 'Deixar como está', sub: 'pode ser erro da Receita... ou não',
      fx: (G, c) => { const m = c.m;
        if (B.chance(0.5)) { if (m.rest) B.money(m.rest); malhaFim(G, 'ok'); B.stat('hap', 3); return ok(`Você não fez nada e, meses depois, a pendência sumiu: era erro da fonte pagadora.${m.rest ? ` A restituição de ${R$(m.rest)} caiu no lote residual.` : ''} Sorte de quem tem paciência.`); }
        const v = Math.round(m.dif * 1.75); B.money(m.rest - v); malhaFim(G, 'multa'); B.stat('hap', -5); return ruim(`Chegou a intimação: diferença de ${R$(m.dif)} mais multa de 75%${m.rest ? ', descontadas da restituição retida' : ''}. Ignorar o Leão saiu caro.`); } },
    { t: () => `Chamar um contador (${R$(P(900))})`, cond: () => B.cash() >= P(900),
      fx: (G, c) => { const m = c.m, fee = P(900); B.money(-fee);
        const f = c.ct === 'f', Ct = f ? 'A contadora' : 'O contador';
        if (B.chance(0.6)) { if (m.rest) B.money(m.rest); malhaFim(G, 'ok'); return ok(`${Ct} juntou os comprovantes, protocolou tudo e a pendência caiu.${m.rest ? ` A restituição de ${R$(m.rest)} foi liberada.` : ''} ${f ? 'Ela' : 'Ele'} cobrou ${R$(fee)} e ainda te deu uma pasta sanfonada de brinde.`); }
        const v = Math.round(m.dif * 0.6); B.money(m.rest - v); malhaFim(G, 'ret'); return `${Ct} achou o erro e ainda um desconto que você tinha esquecido: a diferença caiu para ${R$(v)}, mais os ${R$(fee)} ${f ? 'dela' : 'dele'}.${m.rest ? ' O resto da restituição foi liberado.' : ''}`; } }
  ]
});

// ======================================================================
// GOLPES NOVOS (os clássicos já existem: falso parente, boleto falso, falsa central do banco, link premiado...)
// Estes giram em torno de Pix, maquininha, restituição e loja falsa. Idoso (60+) recebe mais tentativas;
// quem fez o curso de Informática para 60+ ganha a saída da aula.
// ======================================================================
const expo = G => (G.me.age >= 60 ? 1 : 0.65);
const golpeOk = G => free(G) && isBR(G) && adult(G) && popOk(G);
// Pix e débito só passam com saldo: o golpe leva no máximo o que há na conta (quem está no vermelho escapa)
const leva = v => Math.max(0, Math.min(v, Math.floor(B.cash())));
const SEM_SALDO = ['Pela primeira vez na vida, o vermelho da conta te protegeu.', 'Quem não tem saldo não cai em golpe: a vida tem suas ironias.', 'O golpista ficou esperando, e você ficou rindo de nervoso.'];
const CONFERE = ['Desde então você confere até o troco da bala.', 'Desde então, maquininha rachada só com a máquina na sua mão.', 'Agora você lê cada número da maquininha como quem lê contrato.', 'Desde aquele dia, você paga no Pix e confere o nome do recebedor duas vezes.'];
const confere = () => fresh('fz_confere', CONFERE);
const aulaCh = (txt) => ({ t: 'Lembrar da aula do curso de informática', cond: G => curso60(G), fx: G => { golpe(G, false); B.stat('hap', 3); B.stat('int', 1); return ok(txt(G)); } });

B.ev({
  id: 'fz_pix_engano', min: 18, max: 100, p: 0.04, once: false,
  cond: G => !(G.me.age - G.evDone.rz_pix_engano < 15) && golpeOk(G) && capOk(G, 'pe', 15, 2) && B.chance(expo(G)),
  setup: G => { if (!popOk(G)) return null; markPop(G); capUse(G, 'pe'); const g = B.chance(0.5) ? 'm' : 'f'; return { g, n: g === 'm' ? B.pick(['Robson', 'Claudinei', 'Wanderley', 'Edivaldo', 'Josué']) : B.pick(['Rosimeire', 'Daiane', 'Josiane', 'Kelly', 'Sueli']), v: P(B.rand(3, 9) * 100 + 80), q: B.pick(['do aluguel', 'da conta de luz', 'do remédio da minha mãe', 'da mensalidade da escola']) }; },
  icon: '💸', title: 'Pix por engano',
  text: (G, c) => `Caiu um Pix de ${R$(c.v)} na sua conta, de ${c.g === 'm' ? 'um tal' : 'uma tal'} ${c.n}. Dez minutos depois chega a mensagem: "Oi, mandei errado!! 😭 Era o dinheiro ${c.q}. Devolve nessa outra chave aqui, por favor? Deus te abençoe!"`,
  choices: [
    { t: 'Devolver na chave nova que mandaram', fx: (G, c) => { const v = leva(c.v);
      if (!v) { golpe(G, true, 0); return `Você devolveu na chave nova. No dia seguinte, o banco quis estornar o Pix original, que tinha saído da conta de uma vítima de golpe, mas a sua conta já estava no vermelho e não tinha de onde tirar. ${B.pick(SEM_SALDO)}`; }
      B.money(-v); B.stat('hap', -6); golpe(G, true, v); return ruim(`Você devolveu na chave nova. No dia seguinte, o banco estornou o Pix original: ele tinha saído da conta de uma vítima de golpe. Resultado: ${R$(v)} a menos e uma lição. Pix errado se devolve pelo botão "devolver", para a mesma conta.`); } },
    { t: 'Usar o botão "Devolver" do app', fx: (G, c) => { golpe(G, false); B.stat('int', 1); return ok(`Você devolveu pelo próprio Pix, para a conta de origem. ${c.n} sumiu do mapa: o golpe só funcionava se você mandasse para outra chave.`); } },
    { t: 'Não mexer e avisar o banco', fx: G => { golpe(G, false); B.stat('hap', 1); return ok('O banco analisou, achou cheiro de golpe e devolveu o valor à conta de origem. Sua conta voltou ao normal, e seu coração também.'); } },
    aulaCh(() => 'Você lembrou da professora do curso: "Pix por engano se devolve pelo app, nunca para outra chave". Devolveu pelo botão certo e ainda ensinou a vizinha.')
  ]
});

B.ev({
  id: 'fz_maquininha', min: 18, max: 100, p: 0.04, once: false,
  cond: G => golpeOk(G) && capOk(G, 'mq', 15, 2) && B.chance(expo(G)),
  setup: G => { if (!popOk(G)) return null; markPop(G); capUse(G, 'mq'); const k = B.rand(2, 6) * 10 + 5; return { lugar: B.pick(['na barraca da praia', 'no food truck da esquina', 'com o entregador da farmácia', 'na barraquinha de churrasquinho da saída do estádio']), v: P(k), big: P(k * 100) }; },
  icon: '📟', title: 'A maquininha rachada',
  text: (G, c) => `A maquininha de cartão ${c.lugar} estava com o visor rachado, bem em cima dos números. "Pode passar, deu ${R$(c.v)}!", disse o ${/farmácia/.test(c.lugar) ? 'entregador' : 'vendedor'}, já virando a máquina pra você.`,
  choices: [
    { t: 'Passar o cartão sem conferir', fx: (G, c) => {
      if (temCartao(G)) { golpe(G, true, 0); B.stat('hap', -3); return ruim(`A compra veio de ${R$(c.big)}: dois zeros a mais escondidos na rachadura. Como foi no crédito, você contestou no app e, depois de 40 dias e três protocolos, o banco estornou. ${confere()}`); }
      const v = leva(c.big);
      if (!v) { golpe(G, false); return `Foi no débito e a máquina tentou cobrar ${R$(c.big)}: dois zeros a mais escondidos na rachadura. Recusada por saldo insuficiente. ${B.pick(SEM_SALDO)}`; }
      B.money(-v); golpe(G, true, v); B.stat('hap', -5);
      return ruim(v < c.big ? `Foi no débito e a máquina cobrou ${R$(c.big)}: dois zeros a mais escondidos na rachadura. Só passaram ${R$(v)}, tudo o que havia na conta. ${confere()}` : `Foi no débito, e a compra saiu ${R$(v)}: dois zeros a mais escondidos na rachadura. Boletim de ocorrência feito, dinheiro perdido. ${confere()}`); } },
    { t: 'Pedir pra ver o valor antes da senha', fx: (G, c) => { golpe(G, false); B.stat('hap', 2); return ok(`Você inclinou a máquina contra o sol e leu: ${R$(c.big)}. O ${/farmácia/.test(c.lugar) ? 'entregador' : 'vendedor'} "se enganou", cancelou e cobrou ${R$(c.v)}. Seus olhos de águia salvaram o mês.`); } },
    { t: 'Pagar no Pix, pelo QR code', fx: G => { golpe(G, false); return ok('Você pagou no Pix e conferiu o valor e o nome do recebedor antes de confirmar. A maquininha rachada ficou só olhando.'); } },
    aulaCh(() => 'A professora do curso tinha avisado: "máquina rachada, olho dobrado". Você pediu a máquina na mão, leu cada número e pagou o valor certo.')
  ]
});

B.ev({
  id: 'fz_restituicao_falsa', min: 18, max: 100, p: 0.04, once: false,
  cond: G => golpeOk(G) && (st(G).ir.n || 0) >= 1 && capOk(G, 'rf', 12, 2) && B.chance(expo(G)),
  setup: G => { if (!popOk(G)) return null; markPop(G); capUse(G, 'rf'); return { r: P(B.rand(2, 6) * 1000 + B.rand(100, 900)), taxa: P(B.rand(6, 12) * 10 - 0.1), extra: P(B.rand(8, 20) * 100) }; },
  icon: '📩', title: 'Restituição retida',
  text: (G, c) => `SMS de um número estranho: "RECEEITA FEDERAL: sua restituição de ${R$(c.r)} está RETIDA. Para liberar, pague a taxa de ${R$(c.taxa)} no link receita-bobo.restituicao.top". O "RECEEITA" tinha um E sobrando.`,
  choices: [
    { t: 'Pagar a taxa pra liberar', fx: (G, c) => {
      if (B.cash() < c.taxa) { golpe(G, false); return `O Pix da "taxa" não passou: saldo insuficiente. ${B.pick(SEM_SALDO)} Depois você descobriu que a Receita nem cobra taxa nenhuma.`; }
      B.money(-c.taxa); const ex = B.chance(0.5) ? leva(c.extra) : 0; if (ex) B.money(-ex); B.stat('hap', -6); golpe(G, true, c.taxa + ex);
      return ruim(ex ? `Você pagou a taxa e o site ainda pediu os dados do cartão "para o depósito". Dias depois, sumiram mais ${R$(ex)}. A Receita não cobra taxa para liberar restituição. Nunca.` : `Você pagou a taxa de ${R$(c.taxa)} e a restituição "liberada" nunca apareceu. A Receita não cobra taxa e não manda link por SMS.`); } },
    { t: 'Consultar no site oficial, digitando o endereço', fx: G => { golpe(G, false); B.stat('int', 1); return ok('No site oficial, nada de restituição retida, nem taxa nenhuma. Você apagou o SMS com o prazer de quem vence o chefão final.'); } },
    { t: 'Mandar no grupo da família, em caixa-alta', fx: G => { golpe(G, false); B.stat('hap', 2); B.npcs(['mae', 'pai', 'irmao', 'filho', 'tio']).filter(p => p.age >= 12).slice(0, 4).forEach(p => B.bond(p, 1)); return ok('"GOLPE!!! NÃO CLIQUEM!!!" Em cinco minutos, meia família confessou que tinha recebido a mesma mensagem. Você salvou o patrimônio da família inteira.'); } },
    aulaCh(() => 'Você lembrou da aula: "órgão do governo não cobra taxa por mensagem". Bloqueou o número e ainda denunciou como spam.')
  ]
});

B.ev({
  id: 'fz_loja_falsa', min: 18, max: 90, p: 0.04, once: false,
  cond: G => golpeOk(G) && capOk(G, 'lf', 15, 2) && B.chance(expo(G)),
  setup: G => { if (!popOk(G)) return null; markPop(G); capUse(G, 'lf'); const it = B.pick([['uma TV de 65 polegadas', 4500], ['um celular iBobo novinho', 6000], ['uma geladeira duas portas', 5200], ['um notebook gamer', 7000]]); return { it: it[0], v: P(Math.round(it[1] / 3 / 10) * 10) }; },
  icon: '🛒', title: 'Bobo Friday',
  text: (G, c) => `Na Bobo Friday, um site vendia ${c.it} por ${R$(c.v)}, um terço do preço. "Só no Pix, com 10% de desconto. Restam 3 unidades!" O relógio da oferta corria na tela.`,
  choices: [
    { t: 'Pagar no Pix antes que acabe', fx: (G, c) => { if (B.cash() < c.v) { golpe(G, false); return `O Pix não passou: saldo insuficiente. No dia seguinte, o site tinha sumido, junto com ${c.it} e as "3 unidades". ${B.pick(SEM_SALDO)}`; } B.money(-c.v); B.stat('hap', -6); golpe(G, true, c.v); return ruim(`O produto nunca chegou e o site sumiu no dia seguinte. Pix feito, ${R$(c.v)} perdidos. A única coisa que chegou foi o e-mail de outra promoção.`); } },
    { t: 'Só compro se aceitar cartão de crédito', fx: G => { golpe(G, false); return ok('Quando você tentou pagar no cartão, o site "saiu do ar para manutenção". Golpista gosta de Pix porque cartão tem estorno.'); } },
    { t: 'Pesquisar a loja no Reclama Bobo', fx: G => { golpe(G, false); B.stat('int', 1); return ok('Três mil reclamações, CNPJ de uma borracharia e foto de produto roubada de outro site. Você fechou a aba e foi tomar um café.'); } },
    aulaCh(() => 'Você lembrou do slide da professora: "preço bom demais + só Pix = golpe". Fechou a aba sem dó.')
  ]
});

B.ev({
  id: 'fz_cartao_clonado', min: 18, max: 100, p: 0.04, once: false,
  cond: G => free(G) && isBR(G) && temCartao(G) && popOk(G) && capOk(G, 'cl', 10, 2),
  setup: G => { if (!popOk(G)) return null; markPop(G); capUse(G, 'cl'); return { v: P(B.rand(9, 39) * 100 + 90), loja: B.pick(['BOBOELETRO*INTL', 'PG *GAMESBOBO', 'BOBOSHOP*ONLINE', 'APOSTA*BOBOBET']) }; },
  icon: '💳', title: 'Compra estranha',
  text: (G, c) => `O app do BoboBank apitou: "Compra aprovada: ${R$(c.v)} em ${c.loja}". Você estava no sofá, de chinelo, comendo pipoca. Não comprou nada.`,
  choices: [
    { t: 'Contestar no app e bloquear o cartão', fx: G => { golpe(G, false); return ok('Você contestou a compra e bloqueou o cartão. O banco estornou o valor e mandou um cartão novo, com outro número. O clonador ficou a ver navios.'); } },
    { t: 'Deixar pra lá, vai que fui eu', fx: (G, c) => { B.money(-c.v); golpe(G, true, c.v); B.stat('hap', -3); return ruim(`Não foi você. A compra entrou na fatura e saiu no débito automático: ${R$(c.v)} pagos para um clonador. Contestar dá trabalho, mas não contestar dá prejuízo.`); } }
  ]
});

// ======================================================================
// GANCHOS DO ANO
// ======================================================================
// início do ano (antes do money.js): previdência rende e paga a renda; dívida do cartão do ano passado é cobrada
B.on('year', G => {
  const s = G.fz; if (!s || G.dead) return;
  const pv = s.pv;
  if (pv && pv.b > 0) {
    const inf = G.infl != null ? G.infl : 0.04;
    pv.b = Math.round(pv.b * (1 + inf + B.randf(0.03, 0.05) - ADM));
    if (pv.renda && pv.renda.n > 0) {
      const r = pvTake(G, pv, pv.b / pv.renda.n); pv.renda.n--;
      if (r.net > 0) B.money(r.net);
      if (!pv.renda.n || !(pv.b > 0)) { s.pv = null; B.log(`🏦 A última parcela da previdência caiu na conta: ${R$(r.net)}. O plano acabou; o hábito de guardar ficou.`); }
    }
  }
  const cc = s.cc;
  if (cc && cc.rot) {
    const due = cc.rot.v * 2; B.money(-due); cc.rot = null;
    B.log(fresh('fz_rot', [
      `💳 O rotativo do cartão cobrou a conta: os ${R$(due / 2)} que ficaram para trás viraram ${R$(due)}, o teto que a lei permite. Pagar só o mínimo saiu caríssimo.`,
      `💳 A dívida do rotativo dobrou até o limite legal e foi cobrada: ${R$(due)}. O gerente mandou um "conte com a gente" que soou como ameaça.`
    ]), 'bad');
  }
  if (cc && cc.parc) {
    const due = cc.parc.p * cc.parc.n; B.money(-due); cc.parc = null;
    B.log(`💳 Ao longo do ano, saíram as 11 parcelas da fatura parcelada: ${R$(due)}. Os juros fizeram a festa.`, 'bad');
  }
}, 49);

// fim do ano: fatura do cartão (depois do custo de vida, filhos e aluguel) e aporte da previdência
B.on('year', G => {
  const s = G.fz; if (!s || G.dead) return;
  const cc = s.cc;
  if (cc) {
    if (G.flags.serasa) {
      s.cc = null;
      const ja = (G.log[G.log.length - 1] || { items: [] }).items.some(it => /cartão black/.test(it.t || ''));
      B.log(ja ? '💳 E não foi só o black: o BoboBank também cancelou o seu cartão de crédito comum.' : '💳 Com o nome sujo, o BoboBank cancelou o seu cartão de crédito. O app agora só mostra um boleto e um emoji triste.', 'bad');
    } else if (adult(G)) {
      const f0 = cc.fat;
      if (f0 && f0.st === 'aberta') { f0.st = 'paga'; cc.y = (cc.y || 0) + 1; if (cc.ruim && cc.y % 3 === 0) cc.ruim--; }
      const usa = isBR(G) && !G.prison && !B.away();
      let S = 0;
      if (usa) {
        let sh = 0.5; if (B.trait('gastador')) sh += 0.15; if (B.trait('economico')) sh -= 0.1;
        S = Math.round(Math.min(((G.yr.living || 0) + (G.yr.kids || 0)) * sh, P(cc.L) * 12 * 0.8));
      }
      cc.L = limReal(G, cc);
      if (S >= P(600)) {
        cc.fat = { y: G.year, v: S, st: 'aberta', it: pickItens() };
        cc.pts = (cc.pts || 0) + Math.round(S / (G.cpi || 1) / 5);
        let said = false;
        if (cc.pts >= 20000 && G.year - (cc.milY || 0) >= 9 && !B.rico(G)) {
          cc.pts -= 20000; cc.milY = G.year; B.stat('hap', 4); said = true;
          const d = fresh('fz_destino', ['Salvador', 'Fortaleza', 'Florianópolis', 'Porto Seguro', 'Maceió', 'Natal', 'Foz do Iguaçu', 'Bonito'].filter(c => c !== G.city));
          B.log(fresh('fz_milhas', [
            `✈️ Os pontos do cartão viraram uma passagem de ida e volta para ${d}. De graça, tirando as taxas, que custaram quase uma passagem.`,
            `✈️ Depois de anos juntando pontos do cartão, você trocou tudo por uma viagem a ${d}. A poltrona não reclinava, mas era sua.`,
            `✈️ Pontos do cartão resgatados: passagem para ${d}! Você contou para todo mundo que "nem pagou". Pagou, ao longo de anos, no mercado.`,
            `✈️ Os pontos do cartão deram uma passagem para ${d}, com saída às quatro e dez da manhã. Era o único horário que aceitava pontos.`,
            `✈️ Faltavam onze pontos para a passagem. Você comprou um pacote de bala no cartão e foi para ${d}.`,
            `✈️ Você ia trocar os pontos do cartão por uma sanduicheira. Olhou de novo o catálogo e foi para ${d}.`
          ]), 'good', { e: 2 });
        }
        const first = !cc.f1;
        if (!said && (first || (G.year - (cc.fatY || 0) >= 5 && B.chance(0.2)))) { cc.fatY = G.year;
          cc.f1 = 1; const it = cc.fat.it;
          B.log(first ? `💳 Primeira fatura anual do cartão: ${R$(S)}, entre ${it.a[0]}, ${it.a[1]} e ${it.p}. Está no débito automático, e você prometeu controlar os gastos.` : fresh('fz_fat', [
            `💳 Fechou a fatura do ano: ${R$(S)} no cartão, entre ${it.a[0]}, ${it.a[1]} e ${it.p}. Vai tudo no débito automático.`,
            `💳 Na fatura deste ano (${R$(S)}): ${it.a[0]}, ${it.a[1]} e ${it.p}. Você jura que não lembra da metade.`,
            `💳 A fatura do cartão chegou em ${R$(S)}. Destaque para ${it.p}, que você já nem lembra de ter comprado.`,
            `💳 Fatura anual: ${R$(S)}. ${B.cap(it.a[0])}, ${it.a[1]} e ${it.p}. O débito automático já está de olho.`,
            `💳 Você leu a fatura do cartão linha por linha: ${R$(S)} no ano. Ficou em paz com ${it.a[0]} e ${it.a[1]}. Com ${it.p}, ainda não.`,
            `💳 Somando o ano, foram ${R$(S)} no cartão. ${B.cap(it.a[0])} e ${it.a[1]} tinham explicação. Para ${it.p}, você ensaiou uma.`
          ]), '', first ? null : { so: 1 });
        } else if (!said && cc.L >= (cc.Llog || 0) * 1.25 && G.year - (cc.limY || 0) >= 8 && B.chance(0.5)) {
          cc.Llog = cc.L; cc.limY = G.year;
          B.log(fresh('fz_lim', [
            `💳 O BoboBank aumentou o seu limite para ${limTxt(cc.L)}. O app mandou confete. Você sentiu o poder e o perigo.`,
            `💳 O limite do cartão subiu para ${limTxt(cc.L)} sem você pedir. "Você merece", dizia a mensagem. Você ficou na dúvida se era elogio.`,
            `💳 Seu cartão agora aceita até ${limTxt(cc.L)}. Você decidiu não contar para ninguém em casa, nem para você mesm${B.o()}.`,
            `💳 Limite novo no cartão: ${limTxt(cc.L)}. A gerente ligou para dar os parabéns e aproveitou para oferecer um título de capitalização.`
          ]), '', { so: 1 });
        }
      } else cc.fat = null;
    }
  }
  // aporte anual da previdência (só com renda no ano e sem estar preso)
  const pv = s.pv;
  if (pv && pv.pct > 0 && !pv.renda && !G.prison && adult(G)) {
    const base = (G.yr.salPaid || 0) + (G.txAcc || 0);
    if (base > 0) {
      const x = Math.round(base * pv.pct / 100);
      if (B.pay(x)) { const first = pv.y0 == null; pvIn(G, pv, x); if (first) B.log(`🏦 Primeiro aporte na previdência: ${R$(x)}. ` + fresh('fz_pv1', ['O extrato do plano saiu do zero, e o gerente mandou um e-mail de parabéns com fonte de convite de casamento.', 'Pouco agora, bastante lá na frente: é a matemática dos juros trabalhando enquanto você dorme.', 'O app mostrou um gráfico subindo, bem pouquinho. Você tirou print mesmo assim.'])); }
      else if (G.year - (pv.miss || 0) >= 5) { pv.miss = G.year; B.log('🏦 Sem saldo na conta, o aporte da previdência deste ano não saiu. O plano esperou, paciente.'); }
    }
  }
}, 82);

// ======================================================================
// INTEGRAÇÃO COM O QUE JÁ EXISTE (wrappers em tempo de execução, sem editar outros arquivos)
// ======================================================================
// patrimônio: previdência (líquida do IR do resgate), dívida do cartão e imposto de abril ainda não pago
if (!B.netWorth._fz) {
  const nw0 = B.netWorth;
  const w = function (G = B.G) {
    let v = nw0.call(this, G);
    try {
      const s = G && G.fz;
      if (s) { if (s.pv) v += pvNet(G, s.pv); if (s.cc) v -= ccDebt(s.cc); if (s.ir && s.ir.pend) v -= Math.max(0, (s.ir.pend.stack || 0) - (s.ir.pend.rest || 0)); }
    } catch (e) { console.error('fz netWorth', e); }
    return Math.round(v);
  };
  w._fz = true; B.netWorth = w;
}
// conta no vermelho: depois das aplicações do money.js, a previdência entra na fila
{
  const Mo = MO();
  if (Mo && Mo.cover && !Mo.cover._fz) {
    const c0 = Mo.cover;
    const w = function (G) { const r = c0.apply(this, arguments); try { if (G && G.me && G.me.age >= 18) coverPv(G); } catch (e) { console.error('fz cover', e); } return r; };
    w._fz = true; Mo.cover = w;
  }
}
// eventos que duplicariam o pacote: a declaração do IR e a fatura real ficam aqui (e a realeza não declara IR comum)
// - IR: o pacote declara para todo adulto no Brasil; quem mora fora não declara o IR brasileiro e a realeza não declara
//   (antes, "!declara" deixava o Leão antigo só para quem mora fora: o contrário do certo)
// - fatura antiga: só para quem tem o cartão antigo (aceitou o pré-aprovado num save antigo) e nunca teve o do pacote
//   (antes, "!temCartao" cobrava fatura justamente de quem não tem cartão)
// - pré-aprovado: só no Brasil, sem nome sujo, fora da realeza; aceitar cria o cartão do pacote (aparece em Minhas finanças)
const cartaoVelho = G => isBR(G) && !temCartao(G) && !st(G).tc && G.flags.ya_cartao != null && !G.flags.serasa;
const SUPR = {
  a_leao: () => false,
  x_imposto_malha: () => false,
  a_fatura: cartaoVelho,
  md_cartao_1: cartaoVelho,
  ya_cartao_1: G => isBR(G) && adult(G) && !temCartao(G) && !G.flags.serasa && !G.royal,
  ya_cartao_2: cartaoVelho
};
// aceitou o pré-aprovado do young.js: o cartão passa a existir de verdade no pacote
const wrapPreAprov = fx => {
  const w = function (G) {
    const G0 = B.G, f0 = G0 && G0.flags ? G0.flags.ya_cartao : null;
    const r = fx.apply(this, arguments);
    try {
      const G1 = B.G;
      if (G1 && G1 === G0 && G1.flags.ya_cartao != null && G1.flags.ya_cartao !== f0) {
        const s = st(G1);
        if (!s.cc) {
          s.cc = { L: 0, since: G1.year, y: 0, ruim: 0, pts: 0, fat: null }; s.tc = 1;
          s.cc.L = 800; s.cc.Llog = 800;
          const extra = ' O cartão já aparece no app do banco, em Minhas finanças.';
          if (typeof r === 'string') return r + extra;
          if (r && typeof r.t === 'string') return Object.assign({}, r, { t: r.t + extra });
        }
      }
    } catch (e) { console.error('fz pre-aprovado', e); }
    return r;
  };
  w._fz = true; return w;
};
// golpes que já existem: contam no placar de "golpes evitados" (caiu = marcou golpe ou perdeu dinheiro)
const GOLPES = ['a_golpe_pix', 'a_golpe_link', 'a_falso_sequestro', 'a_central_falsa', 'a_piramide', 'ol_golpe_parente', 'ol_falso_inss', 'ol_bilhete_premiado', 'rz_golpe_boleto', 'ya_vaga_falsa', 'ya_kit_canetas'];
const GFLAGS = ['a_golpes_caidos', 'ol_golpes', 'ya_golpes'];
const gsum = G => GFLAGS.reduce((n, k) => n + (+G.flags[k] || 0), 0);
const wrapGolpeFx = fx => {
  const w = function (G, c) {
    const G0 = B.G, m0 = G0 ? G0.money : 0, f0 = G0 ? gsum(G0) : 0;
    const r = fx.apply(this, arguments);
    try {
      const G1 = B.G;
      if (G1 && G1 === G0 && !G1.dead) {
        const d = G1.money - m0, th = B.price(100);
        if (gsum(G1) > f0 || d < -th) golpe(G1, true, Math.max(0, -d));
        else if (d <= th) golpe(G1, false);
      }
    } catch (e) { console.error('fz golpe', e); }
    return r;
  };
  w._fz = true; return w;
};
FZ.integrar = () => {
  for (const e of B.EVENTS) {
    if (!e || e._fz) continue;
    if (SUPR[e.id]) {
      const c0 = e.cond, f = SUPR[e.id]; e.cond = G => f(G) && (!c0 || c0(G));
      // o game.js lê o texto da condição para invalidar popups (emprego/par que sumiu): preserva o original
      e.cond.toString = () => (c0 ? String(c0) : '');
      if (e.id === 'ya_cartao_1' && e.choices) for (const ch of e.choices) { if (ch && ch.fx && !ch.fx._fz) ch.fx = wrapPreAprov(ch.fx); }
      e._fz = true; continue;
    }
    if (GOLPES.includes(e.id)) {
      if (e.choices) for (const ch of e.choices) { if (ch && ch.fx && !ch.fx._fz) ch.fx = wrapGolpeFx(ch.fx); }
      e._fz = true;
    } else if (e.id === 'cs_ev_golpe_vovo' && e.fx && !e.fx._fz) {
      const f0 = e.fx; const w = function (G) { const r = f0.apply(this, arguments); try { if (B.G) golpe(B.G, false); } catch (er) { } return r; }; w._fz = true; e.fx = w; e._fz = true;
    }
  }
};
FZ.integrar();
B.on('newLife', () => FZ.integrar(), 99);

// ======================================================================
// TELA "MINHAS FINANÇAS" (Banco)
// ======================================================================
const act = fn => () => UI().act(() => fn(B.G));
const regressivaTxt = '35% até 2 anos de plano, caindo 5 pontos a cada 2 anos, até 10% depois de 10 anos';
FZ.viewCard = G => {
  const s = st(G), cc = s.cc, items = [{ h: 'Cartão de crédito' }];
  if (!cc) {
    const no = FZ.canAsk(G);
    items.push({ icon: '💳', t: 'Pedir cartão de crédito', s: no || `Sem anuidade · limite de uns ${limTxt(limReal(G))}, conforme a renda`, dis: !!no, fn: act(FZ.pedir) });
    items.push({ note: 'Com cartão, parte das contas do dia a dia (mercado, farmácia, delivery e aquela geladeira em 12x sem juros) passa por ele. A fatura fecha uma vez por ano e, se você não fizer nada, é paga inteira no débito automático.' });
    return items;
  }
  const f = cc.fat, d = ccDebt(cc);
  items.push({ icon: '💳', t: 'Cartão BoboBank', s: `Limite ${limTxt(cc.L)} · cliente desde ${cc.since}${cc.pts ? ` · ${B.num(cc.pts)} pontos` : ''}`, r: d ? 'em dívida' : 'em dia' });
  if (!isBR(G)) items.push({ note: 'Morando fora, o cartão brasileiro fica na gaveta: sem compras, sem fatura.' });
  if (f && f.st === 'aberta') {
    const min = Math.round(f.v * 0.15), p = Math.round(f.v * PARC_K / 12);
    items.push({ icon: '🧾', t: `Fatura de ${f.y}: ${R$(f.v)}`, s: 'Fechada · débito automático da fatura inteira programado', hot: true });
    items.push({ icon: '✅', t: 'Pagar a fatura inteira', s: 'Já está no débito automático. Sem juros, sem drama.', fn: () => UI().toast('A fatura inteira já está no débito automático. 👍', '✅') });
    items.push({ icon: '🔄', t: `Pagar só o mínimo (${R$(min)})`, s: `O resto (${R$(f.v - min)}) vai pro rotativo e vira ${R$((f.v - min) * 2)} no ano que vem`, fn: act(FZ.doMin) });
    items.push({ icon: '📆', t: 'Parcelar a fatura em 12x', s: `12x de ${R$(p)} (juros de 6% ao mês) · total ${R$(p * 12)}`, fn: act(FZ.doParc) });
  } else if (f && f.st === 'min') items.push({ icon: '🔄', t: `Rotativo: ${R$(cc.rot ? cc.rot.v : 0)}`, s: `No fechamento vira ${R$(cc.rot ? cc.rot.v * 2 : 0)}: juros de mais de 100% ao ano, e a lei só limita o total ao dobro` });
  else if (f && f.st === 'parc') items.push({ icon: '📆', t: `Fatura de ${f.y} parcelada`, s: cc.parc ? `Faltam 11 parcelas de ${R$(cc.parc.p)}, cobradas ao longo do ano que vem` : 'Parcelas quitadas' });
  else if (f) items.push({ icon: '🧾', t: `Fatura de ${f.y}: ${R$(f.v)}`, s: 'Paga' });
  else items.push({ icon: '🧾', t: 'Sem fatura neste ano', s: 'Nenhuma compra no cartão' });
  if (d) items.push({ icon: '🧹', t: `Quitar a dívida do cartão agora (${R$(d)})`, s: 'Antecipar corta parte dos juros', fn: act(FZ.quitar) });
  items.push({ icon: '✂️', t: 'Cancelar o cartão', s: d ? 'Quite a dívida antes' : 'O app vai implorar para você ficar', dis: !!d, fn: async () => { if (await UI().confirm('Cancelar o cartão?', 'Você perde o limite e os pontos acumulados.', 'Cancelar o cartão', 'Manter', '✂️')) UI().act(() => FZ.cancelar(B.G)); } });
  return items;
};
FZ.viewIR = G => {
  const s = st(G), L = s.ir.last, items = [{ h: 'Imposto de renda' }];
  if (G.royal) { items.push({ note: 'A Coroa não preenche declaração comum: as finanças reais são assunto do Tesouro do Reino, e o Leão daqui não entra no palácio.' }); return items; }
  if (!isBR(G)) items.push({ note: 'Morando fora do Brasil, você não declara o IR brasileiro. O Leão ficou do lado de cá.' });
  if (L) {
    const res = L.malha === 'pend' ? 'malha fina' : L.net < 0 ? 'restituição ' + R$(-L.net) : L.net > 0 ? 'a pagar ' + R$(L.net) : 'zerada';
    const ded = [L.deps ? `${L.deps} dependente${L.deps > 1 ? 's' : ''}` : '', L.prev ? `previdência ${R$(L.prev)}` : ''].filter(Boolean).join(' · ');
    items.push({ icon: '🦁', t: `Declaração ${L.y + 1} (ano-base ${L.y})`, s: `Rendimentos ${R$(L.base)} · imposto do ano ${R$(L.pago)}${ded ? ' · descontos: ' + ded : ''}`, r: res });
    if (L.malha && L.malha !== 'pend') items.push({ icon: L.malha === 'multa' ? '🧾' : '✅', t: 'Malha fina', s: L.malha === 'multa' ? 'Resolvida com multa' : L.malha === 'ret' ? 'Resolvida com retificadora' : 'Pendência derrubada' });
  } else if (declara(G)) items.push({ icon: '🦁', t: 'Nenhuma declaração ainda', s: 'Quem passa da faixa de isenção declara todo ano, em abril' });
  if (declara(G)) {
    const sal = G.yr.salPaid || 0, v = G.txAcc || 0, abr = s.ir && s.ir.paid && s.ir.paid.y === G.year ? s.ir.paid.v : 0;
    if (sal + v > 0) {
      const isento = MO().tax(sal + v) <= 0;
      items.push({ icon: '📊', t: isento ? 'Este ano: isento' : `Este ano (declara em abril de ${G.year + 1})`, s: `Salário ${R$(sal)}${v ? ` · outras rendas ${R$(v)}` : ''}${isento ? ' · abaixo da faixa de isenção, não precisa declarar' : ` · descontado na fonte ${R$(Math.max(0, (G.yr.tax || 0) - abr))}${abr ? ` · mais ${R$(abr)} pagos na declaração de abril` : ''}`}` });
    }
  }
  return items;
};
FZ.viewPv = G => {
  const s = st(G), pv = s.pv, items = [{ h: 'Previdência privada' }];
  if (!pv) {
    const no = !adult(G) ? 'Só a partir dos 18' : (!isBR(G) || G.royal) ? 'Só para quem mora no Brasil' : null;
    items.push({ icon: '🏦', t: 'Contratar o BoboPrev', s: no || 'PGBL ou VGBL · aporte anual · resgate na aposentadoria', dis: !!no, fn: () => FZ.uiContratar() });
    items.push({ note: `Rende como o Tesouro, menos 1,2% de taxa de administração. PGBL: o aporte de até 12% da renda abate na declaração do IR, e o imposto do resgate é sobre tudo. VGBL: não abate, e o imposto é só sobre o rendimento. IR do resgate: ${regressivaTxt}.` });
    return items;
  }
  const anos = pv.y0 == null ? 0 : G.year - pv.y0, rate = Math.round(pvRate(G, pv) * 100), net = pvNet(G, pv);
  items.push({ icon: '🏦', t: `BoboPrev ${pv.t.toUpperCase()}`, s: pv.b > 0 ? `${B.anos(anos)} de plano · IR no resgate hoje: ${rate}%${pv.t === 'vgbl' ? ' do rendimento' : ''} · líquido ${R$(net)}` : 'Sem saldo ainda · o aporte sai no fim do ano', r: R$(pv.b) });
  if (pv.renda) items.push({ icon: '🏖️', t: 'Recebendo como renda', s: `Faltam ${pv.renda.n} pagamento${pv.renda.n > 1 ? 's' : ''} anuais · próximo ≈ ${R$(Math.round(pv.b / Math.max(1, pv.renda.n)))}` });
  else {
    items.push({ icon: '📅', t: `Aporte anual: ${pv.pct ? pv.pct + '% da renda' : 'pausado'}`, s: pv.t === 'pgbl' ? 'Até 12% da renda abate no IR' : 'Debitado no fim de cada ano', fn: () => FZ.uiPct() });
    items.push({ icon: '➕', t: 'Aporte extra', s: B.used('fz_pv_extra') ? 'Já fez um aporte extra este ano' : 'Um por ano', dis: !!B.used('fz_pv_extra'), fn: () => FZ.uiExtra() });
    if (G.flags.retired || G.me.age >= 60) items.push({ icon: '🏖️', t: 'Receber como renda (20 anos)', s: `Cerca de ${R$(Math.round(pv.b / 20))} por ano, com o saldo rendendo`, dis: !(pv.b > 0), fn: act(FZ.virarRenda) });
  }
  items.push({ icon: '💰', t: 'Resgatar tudo', s: pv.b > 0 ? `Líquido de ${R$(net)} (IR de ${R$(pv.b - net)})` : 'Saldo zerado', dis: !(pv.b > 0), fn: async () => { if (await UI().confirm('Resgatar a previdência?', `Você recebe ${R$(net)} líquidos e o plano acaba.${!G.flags.retired && G.me.age < 60 ? ' É um resgate antes da aposentadoria.' : ''}`, 'Resgatar', 'Cancelar', '🏦')) UI().act(() => FZ.resgatar(B.G)); } });
  return items;
};
FZ.uiContratar = async () => {
  const t = await UI().modal({ icon: '🏦', title: 'BoboPrev', text: 'Qual plano? PGBL: o aporte de até 12% da renda abate no Imposto de Renda, e no resgate o imposto é sobre tudo. VGBL: não abate, e no resgate o imposto é só sobre o rendimento.', choices: [{ t: 'PGBL (abate no IR)', cls: 'primary' }, { t: 'VGBL (imposto só no rendimento)' }, { t: 'Cancelar' }] });
  if (t !== 0 && t !== 1) return;
  const i = await UI().modal({ icon: '📅', title: 'Aporte anual', text: 'Quanto da renda vai para o plano todo fim de ano?', choices: [{ t: '4% da renda' }, { t: '8% da renda', cls: 'primary' }, { t: '12% da renda' }, { t: 'Cancelar' }] });
  if (i < 0 || i > 2) return;
  UI().act(() => FZ.contratar(B.G, t === 1 ? 'vgbl' : 'pgbl', [4, 8, 12][i]));
};
FZ.uiPct = async () => {
  const i = await UI().modal({ icon: '📅', title: 'Aporte anual', text: 'Quanto da renda vai para a previdência no fim de cada ano?', choices: [{ t: 'Pausar' }, { t: '4% da renda' }, { t: '8% da renda' }, { t: '12% da renda' }, { t: 'Cancelar' }] });
  if (i >= 0 && i <= 3) UI().act(() => FZ.setPct(B.G, [0, 4, 8, 12][i]));
};
FZ.uiExtra = async () => {
  const G = B.G; if (G.money <= 0) return UI().info('Sem saldo', 'Você não tem dinheiro em conta para um aporte.', '💸');
  const v = await UI().ask('Aporte extra', `Quanto aplicar na previdência? Saldo em conta: ${R$(G.money)}`, String(Math.max(0, Math.floor(G.money / 10))), { icon: '🏦', max: 14 });
  const n = Math.round(+String(v || '').replace(/\D/g, ''));
  if (n > 0) UI().act(() => FZ.aportar(B.G, n));
};
FZ.view = () => {
  const G = B.G, s = st(G);
  if (!adult(G)) return { title: 'Minhas finanças', items: [{ empty: 'Cartão, previdência e Imposto de Renda são coisa de adulto. Por enquanto, quem cuida disso são os adultos da casa.' }] };
  const g = s.gp, items = [];
  items.push(...FZ.viewCard(G));
  items.push(...FZ.viewIR(G));
  items.push(...FZ.viewPv(G));
  items.push({ h: 'Golpes' });
  items.push({ icon: '🛡️', t: `Golpes evitados: ${g.ok}`, s: g.nok ? `Caiu em ${g.nok} · perdeu ${R$(Math.round(g.lost * (G.cpi || 1)))}` : 'Nenhum golpe deu certo com você (ainda)' });
  items.push({ note: 'Banco não pede senha por telefone, a Receita não cobra taxa por SMS e Pix errado se devolve pelo botão do app, para a mesma conta.' });
  const top = `<div class="prof"><div class="pa" style="font-size:46px">💼</div><div><h4>${R$(G.money)}</h4><p>Saldo em conta${s.cc ? ` · cartão ${ccDebt(s.cc) ? 'com dívida' : 'em dia'}` : ''}${s.pv ? ` · previdência ${R$(s.pv.b)}` : ''}</p></div></div>`;
  return { title: 'Minhas finanças', top, items };
};
B.addMenu('bank', {
  id: 'fz_fin', order: 10, min: 18, top: true,
  item: G => {
    const s = st(G), bits = [];
    if (s.cc) bits.push(s.cc.fat && s.cc.fat.st === 'aberta' ? 'fatura fechada' : ccDebt(s.cc) ? 'cartão em dívida' : 'cartão em dia');
    if (s.pv) bits.push('previdência');
    if (s.ir.last && s.ir.last.malha === 'pend') bits.push('malha fina');
    return { icon: '💼', t: 'Minhas finanças', s: bits.length ? B.cap(bits.join(' · ')) : 'Cartão, Imposto de Renda, previdência e golpes', go: true, fn: () => UI().push(FZ.view) };
  }
});
})();
