/* BoboLife — carreira: vagas, entrevistas, concursos, promoções, bicos e aposentadoria */
'use strict';
(function () {
const B = window.B;
const C = B.sys.career = {};
const UI = () => B.ui;
// chefe atual (para concordar o gênero nos textos)
const chefe = () => B.npcs('chefe')[0] || null;
const oChefe = (p = chefe()) => B.gp(p, 'o chefe', 'a chefe');

C.def = () => B.G.job ? B.jobDef(B.G.job.id) : null;
C.isPartTime = () => { const d = C.def(); return d && d.pt; };
C.salary = (G = B.G) => {
  const j = G.job; if (!j) return 0;
  if (j.custom) return B.price(j.base || 0);
  const d = B.jobDef(j.id); if (!d) return 0;
  const base = d.ladder[Math.min(j.lvl, d.ladder.length - 1)][1];
  return Math.round(B.price(base) * (1 + (j.raise || 0)));
};

C.check = d => {
  const G = B.G, r = d.req || {}, me = G.me, e = G.edu;
  const why = [];
  if (me.age < (r.minAge || (d.pt ? 14 : 18))) why.push(`idade mínima ${r.minAge || (d.pt ? 14 : 18)}`);
  if (r.maxAge && me.age > r.maxAge) why.push(`idade máxima ${r.maxAge}`);
  if (r.study && !['facul', 'tecnico', 'pos'].includes(e.stage)) why.push('estar matriculad' + B.o() + ' em faculdade ou técnico');
  if ((d.br || d.concurso) && G.country !== 'BR') why.push('vaga que só existe no Brasil');
  if (d.id === 'ambulante_praia' && B.sys.cidades && B.sys.cidades.temMar && !B.sys.cidades.temMar(G.city)) why.push('uma cidade com mar');
  if (!d.pt && B.inSchool() && !['pos'].includes(e.stage) && me.age < 18) why.push('termine a escola');
  if ((r.edu || 0) > e.level) why.push(B.EDU_NAMES[r.edu]);
  if (r.major && r.major.length && !r.major.some(m => (e.majors || []).includes(m))) why.push('formação em ' + r.major.slice(0, 2).map(m => (B.majorDef(m) || {}).name || m).join(' ou ') + (r.major.length > 2 ? '…' : ''));
  if (/advogad|socio_escrit/.test(d.id) && !G.flags.oab) why.push('carteira da OAB');
  if (d.req && d.req.license && !G.licenses[d.req.license]) why.push('habilitação');
  if (G.record.length && /policia|delegad|juiz|promotor|agente_pen|guarda|militar|exercito|bombeiro|federal/.test(d.id)) why.push('ficha limpa');
  // mandato e contrato de jogador são dedicação exclusiva (tomar posse/virar profissional já encerra o emprego)
  if (G.career && G.career.pol && G.career.pol.office) why.push('renunciar ao mandato');
  if (G.career && G.career.fb && G.career.fb.stage === 'pro') why.push('pendurar as chuteiras');
  if (C.famaDemais(d, G)) why.push('menos fama (com a fila do autógrafo, ninguém trabalha)');
  return why;
};
// celebridade não segura emprego simples (panfleto, babá, balcão): vale para meio período e vaga sem diploma, fora do palco
C.famaDemais = (d, G = B.G) => {
  if (!d || d.concurso || /^ml_/.test(d.id) || !(d.pt || ((d.req && d.req.edu) || 0) <= 1) || /^(Artes|Comunicação|Moda)$/.test(d.cat || '')) return false;
  if ((G.fame || 0) >= 70) return true;
  const SP = B.sys.special; return !!(SP && SP.FULL && SP.FULL.some(f => ['act', 'music', 'tube'].includes(f.k) && f.on(G)));
};

// idade mínima de cada degrau: ladder[i][2] quando a escada define; senão, a partir da idade de entrada, +5 anos por degrau
// (meio período não tem: é emprego de estudante)
C.minAge = (d, i) => { const l = d && d.ladder && d.ladder[i]; if (!l) return 0; if (l[2] != null) return l[2]; if (d.pt || i <= 0) return 0; return Math.max(22, (d.req && d.req.minAge) || 18) + i * 5; };
// maior degrau já alcançado em cada carreira (a experiência conta quando volta ao mercado)
C.noteBest = (G, j) => { if (!j || j.custom || !j.id) return; const b = G.flags.bestLvl = G.flags.bestLvl || {}; if ((b[j.id] ?? -1) < (j.lvl || 0)) b[j.id] = j.lvl || 0; };
// degrau de entrada: mesma carreira, um abaixo do melhor que já teve; outra carreira da mesma área (com exigência de estudo
// igual ou menor), dois abaixo. Concurso e farda sempre começam do início, e cada degrau respeita a idade mínima
C.hireLvl = (G, d) => {
  if (!d || !d.ladder || d.pt || d.concurso || /^ml_/.test(d.id)) return 0;
  const b = G.flags.bestLvl || {}, ed = (d.req && d.req.edu) || 0;
  let lvl = 0;
  if (b[d.id] != null) lvl = b[d.id] - 1;
  else { let m = -1; for (const id in b) { const o = B.jobDef(id); if (o && o.id !== d.id && !o.pt && o.cat === d.cat && ((o.req && o.req.edu) || 0) >= ed) m = Math.max(m, b[id]); } lvl = m - 2; }
  lvl = Math.max(0, Math.min(d.ladder.length - 1, lvl));
  while (lvl > 0 && G.me.age < C.minAge(d, lvl)) lvl--;
  return lvl;
};
// promoção: nunca reduz o salário (paga pelo menos +5% sobre o que já ganhava; o aumento acumulado vira bônus na faixa nova)
C.promote = (G, d, byTime) => {
  const j = G.job, old = C.salary(G);
  j.lvl++; j.yrsLvl = 0;
  const base = B.price(d.ladder[j.lvl][1]);
  j.raise = Math.max(0, Math.min(C.RAISE_CAP, old * 1.05 / Math.max(1, base) - 1));
  C.noteBest(G, j);
  // por conta própria não há quem promova: quem repara é a clientela
  if (!B.temFirma(G)) B.log(`${B.freshPick('cr_sobe', [`Agora você é ${B.jt(d.ladder[j.lvl][0])}! 🎉 Ninguém promoveu: a clientela é que espalhou.`, `Você virou ${B.jt(d.ladder[j.lvl][0])}! 🎉 Mudou o cartão de visita antes de contar em casa.`, `De tanto te indicarem, você já é ${B.jt(d.ladder[j.lvl][0])}! 🎉 O preço subiu, sem direito a pechincha.`, `${B.cap(B.jt(d.ladder[j.lvl][0]))}: é assim que te chamam agora! 🎉 Você fingiu costume.`])} Renda: ${B.fmt(C.salary(G))}/ano.`, 'good big');
  else B.log(`Você foi promovid${B.o()} a ${B.jt(d.ladder[j.lvl][0])}${byTime ? ' por tempo de casa' : ''}! 🎉 Novo salário: ${B.fmt(C.salary(G))}/ano.${B.freshPick('cr_promo', ['', ' O crachá novo chegou com a foto antiga.', ' As mesmas pessoas passaram a rir mais das suas piadas.', ' O título não coube na porta. Usaram letra menor.', ' Agora você entra em reuniões sobre outras reuniões.', ' Você contou em casa antes de sentar.', ' Veio junto uma cadeira que sobe, desce e range.'])}`, 'good big');
  B.memory('Promovid' + B.o() + ' a ' + B.jt(d.ladder[j.lvl][0]), '📈');
  B.stat('hap', byTime ? 5 : 8);
  if (j.lvl === d.ladder.length - 1) B.setFlag('topCareer');
};
// saves antigos somavam salários nominais na média do INSS: converte uma vez para reais de hoje (pela inflação média, ~√cpi)
C.migrateSal = G => { if (!G || !G.flags || G.flags.salReal) return; if (G.flags.salSum > 0) G.flags.salSum = Math.round(G.flags.salSum / Math.sqrt(G.cpi || 1)); G.flags.salReal = 1; };
// rescisão de quem é cortado numa reestruturação (aviso prévio + FGTS + multa): proporcional ao salário e ao tempo de casa.
// Concursado e militar não têm rescisão de firma (devolve 0). Uso nos eventos: const v = B.severance(G) * (k ?? 1)
B.severance = (G = B.G) => {
  const j = G && G.job; if (!j) return 0;
  const d = B.jobDef(j.id); if ((d && d.concurso) || /^ml_/.test(j.id || '')) return 0;
  return Math.round(C.salary(G) * Math.min(1.5, 0.15 + (j.yrs || 0) * 0.08));
};

// ---------- ciclo anual ----------
B.on('year', G => {
  C.migrateSal(G);
  // bolsa da pós
  if (G.edu.stage === 'pos' && G.flags.posStipend && !G.prison && !(G.space && G.space.away)) { B.money(B.price(G.flags.posStipend)); }
  // aposentadoria: renda tributável (a tabela do IR isenta até R$ 28 mil, como a reserva militar)
  if (G.flags.retired && G.pension) { B.earn(B.price(G.pension)); }
  const j = G.job;
  if (!j || G.prison) { C.autoRetire(G); return; }
  const d = B.jobDef(j.id);
  if (!d && !j.custom) { G.job = null; return; }
  if (d && d.req && d.req.maxAge && G.me.age > d.req.maxAge) { G.job = null; B.npcs('chefe').forEach(p => { p.rel = 'conhecido'; }); B.log(`Seu contrato de ${B.jt(d.name).toLowerCase()} terminou: aos ${G.me.age} anos, a lei já não te considera tão jovem assim.`); return; }
  j.yrs++; j.yrsLvl = (j.yrsLvl || 0) + 1;
  const sal = C.salary(G);
  // salário de emprego entra inteiro, mesmo para menor (jovem aprendiz recebe o que a vaga anuncia)
  B._kidRelease = true; try { B.money(sal); } finally { B._kidRelease = false; }
  G.yr.salPaid = (G.yr.salPaid || 0) + sal; // o IR do ano cobra o salário pago, mesmo se o emprego acabar ou mudar de faixa
  G.flags.inssYears = (G.flags.inssYears || 0) + (d && d.pt ? 0.5 : 1);
  G.flags.salSum = (G.flags.salSum || 0) + sal / (G.cpi || 1); G.flags.salN = (G.flags.salN || 0) + 1; // média do INSS em reais de hoje
  if (d) C.noteBest(G, j);
  if (d && C.famaDemais(d, G)) {
    const t = C.jobTitleOf(d, j.lvl).toLowerCase(); C.quit(true);
    B.log(B.freshPick('cr_fama', [`Você deixou o trabalho de ${t}. A fila era para ver você, e o serviço não andava.`, `Seu último dia no trabalho de ${t} teve bolo. Pediram autógrafo no guardanapo do bolo.`, `Todo mundo parava para tirar foto no meio do serviço. Você largou o trabalho de ${t} antes que o serviço largasse você.`]), 'big');
    B.memory('Deixou o emprego para viver da fama', '🌟'); return;
  }
  // desempenho
  let dp = B.rand(-6, 6) + (G.me.int - 50) / 15;
  if (B.trait('esforcado')) dp += 4; if (B.trait('preguicoso')) dp -= 5;
  if (d && d.skill) dp += B.skill(d.skill) / 25;
  if (G.yr.workHard || (G.yrPrev && G.yrPrev.workHard)) dp += 6; // trabalhou duro no ano que passou
  if (G.dis.some(x => x.id === 'burnout' || x.id === 'depressao')) dp -= 6;
  j.perf = B.clamp(Math.round(j.perf + dp));
  // estresse
  const stress = d ? d.stress || 0 : 1;
  if (stress >= 2) { B.stat('hea', -B.rand(0, stress)); B.stat('hap', -B.rand(0, stress)); }
  if (stress >= 3 && B.chance(0.06)) B.disease('burnout');
  if (stress === 0) B.stat('hap', 1);
  if (d && d.skill) B.skill(d.skill, B.rand(1, 3));
  // promoção: por mérito (desempenho 70+), com interstício que cresce a cada degrau (2, 3, 4… anos) e idade mínima por degrau
  const canUp = d && !j.custom && j.lvl < d.ladder.length - 1 && G.me.age >= C.minAge(d, j.lvl + 1);
  if (canUp && j.perf >= 70 && j.yrsLvl >= 2 + j.lvl && B.chance(0.35 + (j.perf - 70) / 60)) C.promote(G, d);
  // ou por tempo de casa: no serviço público é a regra (antiguidade); na firma, só até o penúltimo degrau
  else if (canUp && !/^ml_/.test(j.id) && (d.concurso ? (j.yrsLvl >= 5 + j.lvl && j.perf >= 30) : (j.yrsLvl >= 6 + j.lvl && j.perf >= 40 && j.lvl + 1 < d.ladder.length - 1)) && B.chance(0.3)) C.promote(G, d, true);
  // demissão
  const crise = G.flags.w_crise === G.year;
  if (!(d && d.concurso) && (j.perf < 18 && B.chance(0.45) || (crise && B.chance(0.07)))) {
    const t = d ? C.jobTitleOf(d, j.lvl) : 'trabalho';
    // quem trabalha por conta própria não é "demitido" nem tem empresa: os clientes é que somem
    const Ep = B.sys.emprego, aut = !!(j.custom || (Ep && Ep.aut ? Ep.aut(G) : Ep && Ep.reg && Ep.reg(G) === 'aut'));
    const oq = d ? `o trabalho de ${t.charAt(0).toLowerCase() + t.slice(1)}` : 'o seu trabalho por conta própria';
    G.job = null; B.npcs('chefe').forEach(p => { p.rel = 'conhecido'; });
    if (aut) B.log(crise ? B.freshPick('cr_aut_crise', [`A crise chegou e os clientes sumiram: ${oq} parou de render. Por enquanto, você está sem renda.`, `Com a crise, ninguém mais quis pagar pelo seu serviço, e ${oq} acabou. "Não é você, é a economia."`]) : B.freshPick('cr_aut_fim', [`Os clientes foram sumindo e ${oq} acabou. Nem quem é patrão de si mesmo escapa de um ano ruim.`, `Sem cliente e sem pedido, ${oq} parou de dar dinheiro. Você guardou as coisas e foi procurar outra coisa.`, `As avaliações caíram, os chamados pararam e ${oq} chegou ao fim. Hora de recomeçar.`]), 'bad big');
    else B.log(crise ? B.freshPick('cr_dem_crise', [`A crise chegou na empresa e você foi demitid${B.o()}. "Não é você, é a economia."`, `A empresa cortou gente por causa da crise e você foi demitid${B.o()}. O e-mail começava com “Olá, [NOME]”.`]) : B.freshPick('cr_dem', [`Você foi demitid${B.o()} do cargo de ${t}. Desempenho péssimo, dizia o relatório. Você leu o relatório inteiro, e isso surpreendeu todo mundo.`, `Você foi demitid${B.o()} do cargo de ${t}. A reunião estava na agenda como “café”. Não teve café.`, `Você foi demitid${B.o()} do cargo de ${t} por desempenho. Para não ficar só nisso, elogiaram a sua pontualidade na hora do almoço.`]), 'bad big');
    B.stat('hap', -12); B.incFlag('fired');
    return;
  }
  // concursado relapso: 3 anos seguidos com desempenho abaixo de 10 abrem processo administrativo (40% de exoneração)
  if (d && d.concurso && !/^ml_/.test(j.id)) {
    j.lowPerf = j.perf < 10 ? (j.lowPerf || 0) + 1 : 0;
    if (j.lowPerf >= 3) {
      j.lowPerf = 0;
      if (B.chance(0.4)) {
        const t = C.jobTitleOf(d, j.lvl);
        G.job = null; B.npcs('chefe').forEach(p => { p.rel = 'conhecido'; });
        B.log(`Depois de um processo administrativo por desempenho insuficiente, você foi exonerad${B.o()} do cargo de ${t}. A estabilidade do serviço público tem limite.`, 'bad big');
        B.stat('hap', -12); B.incFlag('fired');
        return;
      }
      j.perf = B.clamp(j.perf + 10);
      B.log('Você respondeu a um processo administrativo por baixo desempenho e escapou da exoneração por pouco, com uma advertência na ficha.', 'bad');
    }
  }
  // aposentadoria automática na velhice
  if (G.me.age >= 75 && B.chance(0.4)) C.retire(true);
}, 40);

C.jobTitleOf = (d, lvl) => B.jt(d.ladder[Math.min(lvl, d.ladder.length - 1)][0]);

C.hire = (d, how) => {
  const G = B.G;
  if (G.job && !C.isPartTime()) C.quit(true);
  else if (G.job) G.job = null;
  const lvl = C.hireLvl(G, d), tit = B.jt(d.ladder[lvl][0]);
  G.job = { id: d.id, lvl, perf: 55, yrs: 0, yrsLvl: 0, raise: 0 };
  G.jobsHad.push(d.id); C.noteBest(G, G.job);
  // aposentado que volta a trabalhar: o benefício fica suspenso até se aposentar de novo (nada de salário + pensão)
  if (G.flags.retired) { G.flags.retired = false; B.log('Você voltou ao mercado de trabalho. A aposentadoria fica suspensa enquanto durar o emprego.'); }
  if (!((G.career.pol && G.career.pol.office) || (G.career.fb && G.career.fb.stage === 'pro'))) G.career.special = null;
  // por conta própria não tem contratação nem chefe
  const aut = !!(B.sys.emprego && B.sys.emprego.aut && B.sys.emprego.aut(G)), boss = aut ? null : B.newNpc({ rel: 'chefe', age: B.rand(30, 60), bond: B.rand(35, 65) });
  if (boss) boss.job = 'Chefe';
  B.npcs('chefe').filter(p => p !== boss).forEach(p => p.rel = 'conhecido');
  B.memory('Contratad' + B.o() + ' como ' + tit, d.icon);
  if (d.concurso) B.setFlag('servidor');
  if (aut) return { t: `Você começou a trabalhar por conta própria como ${tit}${how ? ' ' + how : ''}${lvl > 0 ? ' (a experiência que você já tinha contou)' : ''}! Renda: ${B.fmt(C.salary(G))}/ano. ${B.freshPick('cr_aut_ini', ['Chefe não tem. Tem cliente, que é parecido.', 'O horário é seu, inclusive o de domingo.', 'No primeiro dia, você se deu bom-dia e começou.'])}`, icon: d.icon, c: 'good big', confetti: true };
  return { t: `Você foi contratad${B.o()} como ${tit}${how ? ' ' + how : ''}${lvl > 0 ? ' (a experiência que você já tinha contou)' : ''}! Salário: ${B.fmt(C.salary(G))}/ano. ${B.gp(boss, 'Seu chefe', 'Sua chefe')} é ${B.name(boss)}.`, icon: d.icon, c: 'good big', confetti: true };
};
C.quit = silent => {
  const G = B.G; const d = C.def();
  if (!G.job) return;
  const t = d ? C.jobTitleOf(d, G.job.lvl) : 'emprego';
  C.noteBest(G, G.job);
  G.job = null;
  B.npcs('chefe').forEach(p => p.rel = 'conhecido');
  if (!silent) B.log(`Você pediu demissão do cargo de ${t}.`);
};
const mlReserve = G => !!(G.ml && G.ml.st === 'reserva');
// ---------- aposentadoria pelo INSS ----------
// 62 anos (mulher) ou 65 (homem) com 15 anos de contribuição; antecipada a partir dos 55 só com 35 anos de contribuição (fator 0,7).
// Sem os 15 anos: benefício assistencial de um salário mínimo (R$ 18 mil) a partir dos 65, sem emprego e sem patrimônio.
C.retireAge = (G = B.G) => G.me.g === 'f' ? 62 : 65;
C.BPC = 18000;
C.retireRule = (G = B.G) => {
  const a = G.me.age, y = G.flags.inssYears || 0, ia = C.retireAge(G);
  if (mlReserve(G)) return { ok: false, kind: null, why: 'militar da reserva recebe os proventos da farda, não o INSS' };
  if (y >= 15 && a >= ia) return { ok: true, kind: 'inss', f: 1 };
  if (y >= 35 && a >= 55) return { ok: true, kind: 'antecipada', f: 0.7 };
  const pobre = B.real(B.netWorth(G), G) < 300000;
  if (y < 15 && a >= 65 && pobre) return { ok: true, kind: 'bpc' };
  if (y < 15) return { ok: false, kind: null, why: a >= 65 ? `com ${B.anos(Math.floor(y))} de contribuição (o mínimo é 15) e patrimônio acima do limite, nem o benefício assistencial sai` : `com menos de 15 anos de contribuição, só o benefício assistencial, a partir dos 65 (e para quem não tem patrimônio)` };
  return { ok: false, kind: null, why: `a idade mínima é ${ia} anos (ou 35 anos de contribuição, a partir dos 55)` };
};
// valor (em reais de hoje): média dos salários da carreira, 60% + 1% por ano de contribuição, entre R$ 18 mil e R$ 95 mil
C.pensionOf = (G = B.G, f = 1) => {
  C.migrateSal(G);
  const avg = (G.flags.salSum || 0) / Math.max(1, G.flags.salN || 1), yrs = G.flags.inssYears || 0;
  return Math.round(Math.max(C.BPC, Math.min(95000, avg * Math.min(1, 0.6 + yrs * 0.01)) * f));
};
C.retire = auto => {
  const G = B.G;
  // militar da reserva não se aposenta de novo pelo INSS: só larga o emprego civil e segue com os proventos da reserva
  if (mlReserve(G)) {
    if (G.job) C.quit(true);
    const t = `Você deixou o emprego civil${auto ? ' de vez' : ''}. Como militar da reserva, nada de aposentadoria do INSS: os proventos da farda continuam pagando o pão de queijo.`;
    if (auto) B.log(t, 'good');
    return { t, icon: '🎖️', c: 'good' };
  }
  const r = C.retireRule(G);
  if (!r.ok) {
    if (G.job) C.quit(true);
    const t = `Você deixou o emprego, mas ainda não tem direito à aposentadoria do INSS: ${r.why}. Por enquanto, vive do que juntou.`;
    if (auto) B.log(t);
    return { t, icon: '🏖️', retired: false };
  }
  if (r.kind === 'bpc') { G.pension = C.BPC; G.flags.bpc = true; }
  else { G.pension = C.pensionOf(G, r.f); delete G.flags.bpc; }
  if (G.job) C.quit(true);
  G.flags.retired = true;
  B.memory(r.kind === 'bpc' ? 'Passou a receber o benefício assistencial' : 'Aposentou-se', '🏖️');
  const t = r.kind === 'bpc' ? `Sem tempo de contribuição para se aposentar, você passou a receber o benefício assistencial do INSS: ${B.fmt(B.price(G.pension))}/ano. Não é muito, mas paga o arroz e o remédio.`
    : `Você se aposentou${r.kind === 'antecipada' ? ' mais cedo, com desconto no valor' : auto ? ' (finalmente)' : ''}! Aposentadoria do INSS: ${B.fmt(B.price(G.pension))}/ano.`;
  if (auto) B.log(r.kind === 'bpc' ? t : t + B.freshPick('cr_apos', ['', ' Na segunda, você acordou às seis, vestiu a roupa e tirou de novo.', ' Você ganhou um relógio no primeiro dia em que não precisava saber as horas.', ' O despertador foi para uma gaveta, virado para baixo.', ' A sua senha do trabalho parou de funcionar às cinco em ponto.', ' Perguntaram o que você ia fazer agora. Você ia almoçar.']), r.kind === 'bpc' ? '' : 'good big');
  return { t, icon: '🏖️', c: 'good big', confetti: r.kind !== 'bpc', retired: true };
};
// sem emprego e já com direito: dá entrada sozinh@ no INSS (aposentadoria pela idade, ou o benefício assistencial aos 65)
C.autoRetire = G => {
  if (G.job || G.flags.retired || G.prison || (G.space && G.space.away) || mlReserve(G) || G.dead) return;
  if (G.career && G.career.special) return; // mandato, contrato de jogador etc.: ainda na ativa
  if (G.me.age < C.retireAge(G)) return;
  const r = C.retireRule(G);
  if (r.ok && r.kind === 'inss') C.retire(true);
  else if (r.ok && r.kind === 'bpc' && !(G.biz && G.biz.length)) C.retire(true);
};

// ---------- candidaturas ----------
C.apply = async d => {
  const G = B.G;
  if (G.prison) return { t: 'Difícil fazer entrevista de dentro da cadeia.', icon: '⛓️' };
  if (B.away && B.away()) return { t: 'Entrevista de emprego por rádio interplanetário? Fica para a volta de Marte.', icon: '🚀' };
  if (!d.pt && G.royal && B.sys.royal && B.sys.royal.active && B.sys.royal.active(G)) return { t: 'O protocolo real não permite bater ponto. Um dia de trabalho comum viraria escândalo nos tabloides (e o mordomo pediria demissão).', icon: '👑' };
  const why = C.check(d);
  if (why.length) return { t: 'Você não preenche os requisitos: ' + why.join(', ') + '.', icon: '🚫', c: 'bad' };
  if (G.job && G.job.id === d.id) return { t: 'Você já trabalha aqui!', icon: '🙃' };
  const fullJ = !d.pt && B.sys.special && B.sys.special.agendaFull ? B.sys.special.agendaFull(G, 'job') : null; // emprego de tempo integral conta na agenda de 2
  if (fullJ) return { t: fullJ, icon: '🗓️' };
  if (!B.limit('apply_' + d.id, 1)) return { t: 'Você já se candidatou a essa vaga este ano. Aguarde.', icon: '⏳' };
  const r = d.req || {};
  if (d.concurso) {
    const q = await B.mini.quiz({ title: 'Concurso: ' + B.jt(d.name), sub: 'Acerte 4 de 5 para passar (ou chegue perto e conte com a sorte).', n: 5, lvl: [2, 3], time: 16 });
    const score = q.correct + (G.me.int >= (r.int || 0) + 25 ? 1 : 0) + (B.trait('sortudo') && !q.perdeuEmpate && B.chance(0.3) ? 1 : 0);
    if (score >= 4) { B.setFlag('passouConcurso'); return C.hire(d, 'após passar no concurso público'); }
    return { t: `Você fez a prova do concurso e acertou ${q.correct}/5. Não passou, mas o cursinho já ligou oferecendo matrícula pro ano que vem.`, icon: '📝', c: 'bad' };
  }
  const iv = await B.mini.interview(d);
  let p = 0.42 + iv * 0.09 + (G.me.int - (r.int || 0)) / 250 + (G.me.look - 50) / 400 + (r.look ? (G.me.look - r.look) / 150 : 0);
  if (B.trait('carismatico')) p += 0.1; if (B.trait('timido')) p -= 0.08;
  if (G.flags.w_crise === G.year) p -= 0.15;
  if (G.flags.w_boom === G.year) p += 0.1;
  if (G.record.length) p -= 0.15;
  if (d.skill) p += B.skill(d.skill) / 300;
  if (G.fame > 50) p += 0.1;
  if (B.chance(B.clamp(p, 0.05, 0.95))) return C.hire(d);
  return { t: B.pick(['Eles disseram que vão "entrar em contato". Nunca entraram.', 'Você não foi selecionad' + B.o() + '. A vaga ficou com o sobrinho do dono.', 'Recusad' + B.o() + '. O RH achou seu perfil "pouco sinérgico".', 'Não passou. O entrevistador bocejou duas vezes.']), icon: '📭', c: 'bad' };
};

const jobRow = d => {
  const why = C.check(d);
  const sal = B.price(d.ladder[0][1]);
  return { icon: d.icon, t: B.jt(d.name), s: why.length ? 'Requer: ' + why.join(', ') : (d.concurso ? 'Concurso público · ' : '') + (d.desc || ''), r: B.fmt(sal), dis: why.length > 0, peek: true, fn: () => UI().push(() => C.viewJob(d)) };
};
C.viewJob = d => {
  const why = C.check(d);
  return {
    title: B.jt(d.name),
    top: `<div class="prof"><div class="pa" style="font-size:52px">${d.icon}</div><div><h4>${B.esc(B.jt(d.name))}</h4><p>${B.esc(d.cat || '')}${d.concurso ? ' · concurso público' : ''}${d.pt && d.cat !== 'Meio período' ? ' · meio período' : ''}</p></div></div><p class="note">${B.esc(d.desc || '')}</p>`,
    items: [
      { h: 'Plano de carreira' },
      ...d.ladder.map((l, i) => ({ icon: ['🌱', '🌿', '🌳', '🏆', '👑', '💎'][i] || '⭐', t: B.jt(l[0]), s: C.minAge(d, i) ? `a partir dos ${C.minAge(d, i)} anos` : '', r: B.fmt(B.price(l[1])) + '/ano' })),
      { h: 'Requisitos' },
      { icon: '🎓', t: B.EDU_NAMES[d.req?.edu || 0], s: d.req?.major ? d.req.major.map(m => (B.majorDef(m) || {}).name).join(', ') : 'Qualquer formação' },
      { icon: '😰', t: 'Estresse', r: ['Tranquilo', 'Moderado', 'Alto', 'Infernal'][d.stress || 0] },
      why.length ? { note: '🚫 Falta: ' + why.join(', ') } : { icon: '📨', t: d.concurso ? 'Fazer o concurso' : 'Candidatar-se', s: d.concurso ? 'Prova de 5 questões' : 'Entrevista de emprego', hot: true, fn: () => UI().act(() => C.apply(d)) }
    ]
  };
};
const seedPick = (arr, n, seed) => { let s = seed; const out = arr.slice(); for (let i = out.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor(s / 233280 * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; } return out.slice(0, n); };
C.viewJobs = () => {
  const G = B.G;
  const JOBS = B.JOBS.filter(d => !d.br || G.country === 'BR'); // sem queijo coalho em Montreal
  const ok = JOBS.filter(d => !C.check(d).length);
  const feat = seedPick(ok.length ? ok : JOBS, 8, G.year * 7 + G.me.age);
  const cats = {};
  JOBS.forEach(d => { (cats[d.cat] = cats[d.cat] || []).push(d); });
  return {
    title: 'Vagas de emprego',
    items: [
      { note: `Você se qualifica para ${ok.length} de ${JOBS.length} profissões.` },
      { h: 'Vagas em destaque este ano' },
      ...feat.map(jobRow),
      { h: 'Todas as áreas' },
      ...Object.keys(cats).sort().map(c => ({ icon: cats[c][0].icon, t: c, s: `${cats[c].length} profissões · ${cats[c].filter(d => !C.check(d).length).length} disponíveis`, go: true, fn: () => UI().push(() => ({ title: c, items: cats[c].map(jobRow) })) }))
    ]
  };
};

// ---------- ações no emprego ----------
C.items = () => {
  const G = B.G, j = G.job, out = [];
  if (!j) return out;
  const d = C.def(), ml = /^ml_/.test(j.id || '');
  out.push({ h: ml ? 'Farda' : 'Emprego', r: B.fmt(C.salary()) + '/ano' });
  out.push({ icon: d ? d.icon : '💼', t: B.jobTitle(), s: `${d ? B.jt(d.name) : ''} · ${B.anos(j.yrs)} ${ml ? 'de serviço' : 'na empresa'}`, meter: { v: j.perf }, r: `${j.perf}%` });
  // militar da ativa: nada de hora extra, chefe, RH ou "pedir as contas" (promoção e baixa são pelas Forças Armadas)
  if (ml) {
    out.push({ icon: '💪', t: 'Caprichar no serviço', s: 'Conceito ↑, saúde ↓', fn: () => UI().act(C.workHard) });
    out.push({ icon: '🍲', t: 'Confraternizar no rancho', fn: () => UI().act(C.rancho) });
    out.push({ icon: '🏝️', t: 'Tirar férias', s: 'Felicidade ↑', fn: () => UI().act(C.vacation) });
    out.push({ icon: '🪖', t: 'Pedir baixa', s: 'Voltar à vida civil', fn: () => UI().act(async () => { if (!await UI().confirm('Pedir baixa?', 'Você deixa a farda e volta à vida civil.', 'Pedir baixa', 'Ficar', '🪖')) return null; C.quit(true); return { t: 'Você entregou o pedido de baixa ao comando.', icon: '🪖', nolog: true }; }) });
    return out;
  }
  out.push({ icon: '💪', t: 'Trabalhar mais duro', s: 'Desempenho ↑, saúde ↓', fn: () => UI().act(C.workHard) });
  out.push({ icon: '🕰️', t: 'Fazer hora extra', s: 'Dinheiro extra, cansaço extra', fn: () => UI().act(C.overtime) });
  out.push({ icon: '🙏', t: 'Pedir aumento', fn: () => UI().act(C.raise) });
  out.push({ icon: '🤝', t: 'Socializar com colegas', fn: () => UI().act(C.socialize) });
  out.push({ icon: '👔', t: 'Puxar saco do chefe', fn: () => UI().act(C.boss) });
  out.push({ icon: '🏝️', t: 'Tirar férias', s: 'Felicidade ↑', fn: () => UI().act(C.vacation) });
  if (B.officeJob(G)) out.push({ icon: '🖇️', t: 'Levar material do escritório pra casa', s: 'Clipes, grampeador, dignidade...', fn: () => UI().act(C.steal) });
  out.push({ icon: '🚪', t: 'Pedir demissão', fn: () => UI().act(async () => { if (!await UI().confirm('Pedir demissão?', 'Você vai perder seu salário.', 'Pedir demissão', 'Ficar')) return null; C.quit(); B.stat('hap', 4); return { t: B.freshPick('cr_contas', ['Você pediu as contas e saiu de cabeça erguida (e sem plano B).', 'Você entregou a carta de demissão. Tinha duas linhas, e uma era a data.', 'Você pediu demissão. Até a hora do almoço, metade do setor já tinha cochichado que queriam fazer igual.', 'Você pediu as contas. Perguntaram o motivo, e você tinha trazido uma lista. Usou só o primeiro item.', 'Você saiu do emprego com uma caixa de papelão: caneca, planta, grampeador. O grampeador não era seu.', 'Você pediu as contas. Tinha ensaiado um discurso inteiro e, na hora, disse “então tá”.', 'Você pediu demissão numa segunda, para a segunda aprender.']), icon: '🚪' }; }) });
  return out;
};
C.workHard = () => {
  if (!B.limit('workhard', 1)) return { t: 'Você já está se matando de trabalhar este ano.', icon: '😵' };
  const j = B.G.job; j.perf = B.clamp(j.perf + B.rand(6, 12)); B.G.yr.workHard = true;
  B.stat('hea', -B.rand(1, 4)); B.stat('hap', -B.rand(1, 4));
  // frases sem repetir na mesma vida até esgotar (B.freshPick, world.js): é uma ação que muita gente clica todo ano
  const desconf = `${B.cap(oChefe())} ficou ${B.gp(chefe(), 'desconfiado', 'desconfiada')}.`;
  const L = B.officeJob() ? [
    'Você chegou cedo e saiu tarde a semana toda.',
    'Você respondeu e-mails até de madrugada.',
    `Você entregou o relatório antes do prazo. ${desconf}`,
    'Você zerou a caixa de entrada pela primeira vez desde a contratação. Durou quarenta minutos, mas foi lindo.',
    'Você almoçou na mesa, entre uma planilha e outra, e derrubou farofa no teclado. A planilha ficou pronta.',
    'Você ficou até o segurança apagar as luzes do andar. Ele te deu boa-noite com pena.',
    'Você organizou a pasta compartilhada que ninguém organizava desde a mudança de sala. O time te olha diferente agora.'
  ] : [
    'Você chegou cedo e saiu tarde a semana toda.',
    'Você fez o serviço de dois e ainda cobriu a folga de um colega.',
    `Você terminou tudo antes do prazo. ${desconf}`,
    'Você pegou o turno mais puxado da escala sem reclamar (muito).',
    'Você aprendeu o serviço do colega que saiu de férias e fez os dois sem ninguém pedir.',
    'Você foi a primeira pessoa a chegar e a última a sair em todos os dias do mês.',
    'Você resolveu aquele problema que estava parado havia semanas. Ninguém sabe como; nem você.'
  ];
  return { t: B.freshPick ? B.freshPick(B.officeJob() ? 'cr_duro_of' : 'cr_duro_op', L) : B.pick(L), icon: '💪', c: 'good' };
};
C.overtime = () => {
  if (!B.limit('overtime', 2)) return { t: 'O RH limitou suas horas extras. Vá pra casa.', icon: '🏠' };
  const v = Math.round(C.salary() * B.randf(0.03, 0.07));
  B.earn(v); B.stat('hea', -2); B.stat('hap', -2); // hora extra é salário: entra no IR do ano
  const q = B.fmt(v);
  return { t: B.freshPick('cr_extra', [`Você fez hora extra e ganhou ${q}.`, `Você fez hora extra e ganhou ${q}. O vigia passou a chamar você pelo nome.`, `Hora extra feita, ${q} na conta. O jantar foi um biscoito, com guardanapo.`, `${q} de hora extra. Você fez a conta por hora e, depois, por bocejo.`, `Você ficou até mais tarde e ganhou ${q}. Na volta, só tinha você no ônibus. O motorista perguntou como foi o dia.`, `Você fez hora extra e ganhou ${q}. Entre as sete e as nove, o relógio da parede andou para trás.`, `${q} a mais. Agradeceram com um joinha. O joinha veio à parte.`, `Você fez hora extra e ganhou ${q}. Descobriu que, depois das oito, todo mundo fica engraçado.`]), icon: '🕰️', c: 'good' };
};
C.RAISE_CAP = 0.5;
C.raise = () => {
  const j = B.G.job, ch = chefe();
  if (!B.limit('raise', 1)) return { t: 'Pedir aumento duas vezes no mesmo ano? Ousad' + B.o() + '.', icon: '😬' };
  // aumentos acumulados têm teto de +50% sobre a faixa do cargo (depois, só promoção)
  if ((j.raise || 0) >= C.RAISE_CAP) return { t: `Você já está no teto da faixa salarial do cargo. Só uma promoção te dá mais dinheiro agora.`, icon: '📊' };
  let p = ((j.perf - 40) / 80 + (B.trait('malandro') ? 0.1 : 0) + (B.trait('carismatico') ? 0.08 : 0)) * (1 - (j.raise || 0) / C.RAISE_CAP);
  if (B.chance(p)) { const r = Math.min(B.rand(5, 15) / 100, C.RAISE_CAP - (j.raise || 0)); j.raise = (j.raise || 0) + r; const a = `${Math.round(r * 100)}%`, s = B.fmt(C.salary()); return { t: B.freshPick('cr_aum', [`Você conseguiu um aumento de ${a}! Novo salário: ${s}.`, `Aumento de ${a}! Novo salário: ${s}. Você saiu da sala andando normal e correu no corredor.`, `Você pediu, esperou o silêncio passar e levou ${a} de aumento. Novo salário: ${s}.`, `Aumento de ${a}. Novo salário: ${s}. Você tinha onze argumentos e só precisou de dois.`, `“Achei que você nunca ia pedir.” Aumento de ${a}, novo salário de ${s} e uma raiva leve dos anos anteriores.`]), icon: '💰', c: 'good' }; }
  if (j.perf < 35 && B.chance(0.25)) { C.quit(true); B.stat('hap', -10); return { t: `${B.cap(oChefe(ch))} riu, chamou o RH e você saiu demitid${B.o()}. Ops.`, icon: '🔥', c: 'bad big' }; }
  j.perf = B.clamp(j.perf - 3);
  if ((j.raise || 0) >= 0.4) return { t: `"Você já ganha bem acima da faixa do cargo", explicou ${oChefe(ch)}. Agora, só uma promoção mexe no seu salário.`, icon: '🙅', c: 'bad' };
  return { t: B.pick([
    `"Agora não é um bom momento", disse ${oChefe(ch)}, comprando um carro novo.`,
    `${B.cap(oChefe(ch))} disse que vai "levar para a diretoria". A diretoria, pelo visto, mora em outro fuso horário.`,
    `"O orçamento deste ano já fechou", explicou ${oChefe(ch)}, enquanto aprovava a reforma da própria sala.`,
    `${B.cap(oChefe(ch))} prometeu rever seu salário "no próximo ciclo". Ninguém na empresa sabe quando começa esse ciclo.`,
    `Você saiu da conversa com um "vamos ver isso com calma" e um tapinha nas costas. O salário continuou igual.`
  ]), icon: '🙅', c: 'bad' };
};
C.rancho = () => {
  if (!B.limit('socialize', 2)) return { t: 'Você já confraternizou com a tropa inteira este ano.', icon: '🍲' };
  B.stat('hap', B.rand(1, 4));
  if (B.chance(0.45)) { const p = B.newNpc({ rel: 'colega', age: B.clamp(B.age() + B.rand(-6, 8), 18, 60), bond: B.rand(45, 70) }); const dj = C.def(), raw = dj ? dj.ladder[Math.min(B.G.job.lvl, dj.ladder.length - 1)][0] : 'Militar'; p.job = B.gp(p, raw, B.fem(raw)); return { t: `Você fez amizade com ${B.name(p)} na fila do rancho.`, icon: '🍲', c: 'good' }; }
  return { t: B.pick(['O feijão do rancho estava salgado, mas a resenha compensou.', 'Você ouviu pela décima vez a história de quem dormiu na guarita e acordou com o comandante.', 'Futebol de areia depois do expediente: seu pelotão perdeu, mas ninguém se machucou.']), icon: '🍲' };
};
C.socialize = () => {
  if (!B.limit('socialize', 2)) return { t: 'Você já conversou com todo mundo no cafezinho.', icon: '☕' };
  B.stat('hap', B.rand(1, 4));
  if (B.chance(0.45)) { const p = B.newNpc({ rel: 'colega', age: B.clamp(B.age() + B.rand(-8, 10), B.age() < 18 ? 14 : 18, 70), bond: B.rand(45, 70) }); const dj = C.def(), raw = dj ? dj.ladder[Math.min(B.G.job.lvl, dj.ladder.length - 1)][0] : B.jobTitle(); p.job = B.gp(p, raw, B.fem(raw)); const n = B.name(p); return { t: B.freshPick('cr_cafe', [`Você fez amizade com ${n} no cafezinho.`, `Você e ${n} reclamaram do café ao mesmo tempo, com as mesmas palavras. Amizade feita.`, `${n} ensinou você a pegar café na garrafa boa, a do fundo. Isso não se conta para qualquer um.`, `Você e ${n} ficaram do mesmo lado numa discussão sobre o ar-condicionado. É para a vida toda.`, `Você fez amizade com ${n} no cafezinho. Já têm uma piada interna e nenhuma lembrança de como começou.`]), icon: '☕', c: 'good' }; }
  return { t: B.pick(['Você participou da fofoca do cafezinho. Descobriu coisas que não queria saber.', 'Você foi ao happy hour e cantou no karaokê. Ninguém vai esquecer.', 'Você comeu o bolo do aniversariante do mês. Missão cumprida.']), icon: '🎂' };
};
C.boss = () => {
  if (!B.limit('boss', 1)) return { t: `Mais puxa-saquismo e ${oChefe()} vai pedir medida protetiva.`, icon: '🚫' };
  const j = B.G.job, b = B.npcs('chefe')[0];
  if (B.chance(0.55 + (B.trait('carismatico') ? 0.15 : 0))) { j.perf = B.clamp(j.perf + B.rand(3, 8)); if (b) B.bond(b, 8); return { t: `Você elogiou ${B.gp(b, 'a gravata do chefe e riu das piadas dele', 'o brinco da chefe e riu das piadas dela')}. Funcionou.`, icon: '👔', c: 'good' }; }
  if (b) B.bond(b, -5);
  return { t: `${B.cap(oChefe(b))} percebeu a bajulação e ficou ${B.gp(b, 'desconfiado', 'desconfiada')}.`, icon: '🤨', c: 'bad' };
};
C.vacation = () => {
  if (!B.limit('vacation', 1)) return { t: 'Você já tirou férias este ano.', icon: '📅' };
  B.stat('hap', B.rand(6, 12)); B.stat('hea', B.rand(1, 4));
  const j = B.G.job; j.perf = B.clamp(j.perf - B.rand(0, 4));
  return { t: B.freshPick('cr_ferias', ['Você tirou 30 dias de férias e desligou o celular. Paz.', 'Férias! Você passou 20 dias dormindo e 10 maratonando série.', 'Você foi pra praia nas férias e voltou vermelh' + B.o() + ' como um camarão.', 'Férias na casa de parentes no interior: rede, café passado na hora e nenhum sinal de celular.', 'Nas férias, você arrumou o armário, foi ao dentista e descobriu que descansar também cansa.', 'Você passou as férias viajando de ônibus e voltou com mais histórias do que fotos.']), icon: '🏝️', c: 'good' };
};
C.steal = () => {
  if (!B.limit('steal', 1)) return null;
  B.stat('karma', -3);
  if (B.chance(0.2)) { C.quit(true); B.stat('hap', -10); return { t: 'Pegaram você saindo com 3 resmas de papel e um grampeador. Justa causa!', icon: '📎', c: 'bad big' }; }
  B.addItem({ kind: 'item', name: B.pick(['Grampeador da firma', 'Caneca "Melhor funcionário"', 'Cadeira giratória', 'Monitor velho']), icon: '🖇️', value: B.price(B.rand(20, 400)) });
  return { t: 'Você levou umas coisinhas do escritório pra casa. Ninguém percebeu.', icon: '🖇️' };
};
// a tela do emprego pode ter vencido (demissão, falência, contrato que acabou): a ação avisa em vez de quebrar
['workHard', 'overtime', 'raise', 'rancho', 'socialize', 'boss', 'vacation', 'steal'].forEach(k => { const f = C[k]; C[k] = function () { return B.G.job ? f.apply(this, arguments) : { t: 'Você já não trabalha mais lá. O crachá, inclusive, parou de abrir a porta.', icon: '🚪', toast: true, nolog: true }; }; });

// ---------- bicos ----------
const GIGS = [
  { id: 'entrega', icon: '🛵', t: 'Entregas de app', s: 'Bike ou moto, chuva ou sol', min: 18, pay: [300, 1200], fx: () => B.stat('hea', -1) },
  { id: 'uber', icon: '🚗', t: 'Motorista de app (Ubobo)', s: 'Precisa de carro e CNH', min: 18, pay: [800, 2500], need: () => B.G.licenses.carro && B.G.assets.some(a => a.kind === 'carro') },
  { id: 'praia', icon: '🌽', t: 'Vender milho na praia', s: '"Ó o milho!"', min: 16, pay: [100, 600] },
  { id: 'trufa', icon: '🍫', t: 'Vender trufa no intervalo', s: 'Empreendedorismo raiz', min: 10, pay: [50, 400], fx: () => B.skill('culinaria', 2) },
  { id: 'grama', icon: '🌱', t: 'Cortar grama dos vizinhos', s: 'Trabalho honesto', min: 14, pay: [80, 300], fx: () => B.skill('jardinagem', 3) },
  { id: 'freela', icon: '💻', t: 'Freela de programação', s: 'Requer Programação 40+', min: 15, pay: [1500, 8000], need: () => B.skill('programacao') >= 40, fx: () => B.skill('programacao', 2) },
  { id: 'design', icon: '🖌️', t: 'Freela de design', s: 'Requer Desenho 40+', min: 15, pay: [800, 5000], need: () => B.skill('desenho') >= 40 },
  { id: 'aula', icon: '🧑‍🏫', t: 'Dar aula particular', s: 'Requer inteligência 65+', min: 15, pay: [400, 2000], need: () => B.me().int >= 65 },
  { id: 'show', icon: '🎸', t: 'Tocar em barzinho', s: 'Requer Violão ou Canto 35+', min: 18, pay: [300, 1800], need: () => B.skill('violao') >= 35 || B.skill('canto') >= 35 },
  { id: 'reciclagem', icon: '♻️', t: 'Catar latinha', s: 'Ajuda o planeta e o bolso', min: 10, pay: [30, 200], fx: () => B.stat('karma', 1) },
  { id: 'cobaia', icon: '🧪', t: 'Cobaia de pesquisa médica', s: 'Paga bem, efeitos colaterais grátis', min: 18, pay: [2000, 6000], fx: () => { if (B.chance(0.25)) { B.stat('hea', -8); return ' Efeito colateral: sua orelha ficou verde por uma semana.'; } } },
  { id: 'fantasia', icon: '🐻', t: 'Animar festa infantil', s: 'Fantasia de urso num calor de 40 graus', min: 16, pay: [200, 700], fx: () => B.stat('hea', -1) }
];
C.viewGigs = () => (B.sys.royal && B.sys.royal.active && B.sys.royal.active(B.G) ? { title: 'Bicos', items: [{ note: 'O protocolo real não permite bico: vender milho na praia viraria manchete no mundo inteiro (e o mordomo pediria demissão).' }] } : {
  title: 'Bicos',
  items: [{ note: 'Trabalhos rápidos por dinheiro extra. Até 3 bicos por ano.' }, ...GIGS.map(g => {
    const ok = B.age() >= g.min && (!g.need || g.need());
    return { icon: g.icon, t: g.t, s: ok ? g.s : (B.age() < g.min ? `A partir de ${g.min} anos` : g.s), dis: !ok, r: `${B.short(B.price(g.pay[0]))}–${B.short(B.price(g.pay[1]))}`, fn: ok ? () => UI().act(() => C.gig(g)) : null };
  })]
});
C.gig = g => {
  if (B.G.prison || (B.away && B.away())) return null;
  if (B.sys.royal && B.sys.royal.active && B.sys.royal.active(B.G)) return { t: 'O protocolo real não permite bico. O mordomo já desmarcou.', icon: '👑' };
  if (!B.limit('gigs', 3)) return { t: 'Chega de bico por este ano. Seu corpo agradece.', icon: '🥱' };
  const v = B.price(B.rand(g.pay[0], g.pay[1]) * (B.trait('esforcado') ? 1.2 : 1));
  B.money(v);
  const ex = g.fx ? g.fx() : ''; const extra = typeof ex === 'string' ? ex : '';
  return { t: `${g.t}: você ganhou ${B.fmt(v)}.${extra}`, icon: g.icon, c: 'good' };
};

// ---------- tela principal da carreira ----------
C.view = () => {
  const G = B.G, a = G.me.age;
  if (G.prison) return B.sys.crime.prisonView();
  const items = [];
  items.push(...B.sys.school.items());
  items.push(...C.items());
  if (a >= 14 && !G.flags.retired) {
    items.push({ h: 'Trabalho' });
    items.push({ k: 'vagas', icon: '🔎', t: G.job ? 'Procurar outro emprego' : 'Procurar emprego', s: `${B.JOBS.length} profissões`, go: true, fn: () => UI().push(C.viewJobs) });
  }
  if (a >= 10) items.push({ k: 'bicos', icon: '🧰', t: 'Bicos', s: 'Dinheiro rápido', go: true, fn: () => UI().push(C.viewGigs) });
  if (B.sys.special && a >= 6) items.push(...B.sys.special.items());
  if (a >= 55 && !G.flags.retired && !mlReserve(G)) {
    const r = C.retireRule(G), y = Math.floor(G.flags.inssYears || 0);
    if (r.ok) items.push({ h: 'Aposentadoria' }, { icon: '🏖️', t: r.kind === 'bpc' ? 'Pedir o benefício assistencial' : 'Aposentar-se', s: r.kind === 'bpc' ? `${B.anos(y)} de contribuição (menos de 15) · ${B.fmt(B.price(C.BPC))}/ano` : `${B.anos(y)} de contribuição · ${B.fmt(B.price(C.pensionOf(G, r.f)))}/ano${r.kind === 'antecipada' ? ' (antecipada: 30% a menos)' : ''}`, fn: () => UI().act(async () => { if (!await UI().confirm(r.kind === 'bpc' ? 'Pedir o benefício?' : 'Aposentar?', r.kind === 'bpc' ? 'Você deixa o emprego (se tiver) e passa a receber um salário mínimo por ano do INSS.' : 'Você vai parar de trabalhar e viver da aposentadoria do INSS.', r.kind === 'bpc' ? 'Pedir' : 'Aposentar', 'Ainda não', '🏖️')) return null; return C.retire(); }) });
    else if (y >= 5) items.push({ h: 'Aposentadoria' }, { icon: '🏖️', t: 'Aposentadoria', s: `${B.anos(y)} de contribuição: ${r.why}.`, dis: true });
  }
  if (G.flags.retired) items.push({ h: 'Aposentadoria' }, { icon: '🏖️', t: 'Aposentad' + B.o(), s: `${G.flags.bpc ? 'Benefício assistencial' : 'Benefício do INSS'}: ${B.fmt(B.price(G.pension || 0))}/ano` });
  if (a < 3) items.push({ empty: 'Você é um bebê. Sua única carreira é chorar e dormir.' });
  else if (!items.length) items.push({ empty: 'Ainda é cedo para pensar em carreira. Vá brincar!' });
  return { title: 'Carreira', items };
};
})();
