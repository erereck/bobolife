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
  if (d.br && G.country !== 'BR') why.push('vaga que só existe no Brasil');
  if (!d.pt && B.inSchool() && !['pos'].includes(e.stage) && me.age < 18) why.push('termine a escola');
  if ((r.edu || 0) > e.level) why.push(B.EDU_NAMES[r.edu]);
  if (r.major && r.major.length && !r.major.some(m => (e.majors || []).includes(m))) why.push('formação em ' + r.major.slice(0, 2).map(m => (B.majorDef(m) || {}).name || m).join(' ou ') + (r.major.length > 2 ? '…' : ''));
  if (/advogad|socio_escrit/.test(d.id) && !G.flags.oab) why.push('carteira da OAB');
  if (d.req && d.req.license && !G.licenses[d.req.license]) why.push('habilitação');
  if (G.record.length && /policia|delegad|juiz|promotor|agente_pen|guarda|militar|exercito|bombeiro|federal/.test(d.id)) why.push('ficha limpa');
  // mandato e contrato de jogador são dedicação exclusiva (tomar posse/virar profissional já encerra o emprego)
  if (!d.pt && G.career && G.career.pol && G.career.pol.office) why.push('renunciar ao mandato');
  if (!d.pt && G.career && G.career.fb && G.career.fb.stage === 'pro') why.push('pendurar as chuteiras');
  return why;
};

// ---------- ciclo anual ----------
B.on('year', G => {
  // bolsa da pós
  if (G.edu.stage === 'pos' && G.flags.posStipend && !G.prison && !(G.space && G.space.away)) { B.money(B.price(G.flags.posStipend)); }
  // aposentadoria
  if (G.flags.retired && G.pension) { B.money(B.price(G.pension)); }
  const j = G.job; if (!j || G.prison) return;
  const d = B.jobDef(j.id);
  if (!d && !j.custom) { G.job = null; return; }
  if (d && d.req && d.req.maxAge && G.me.age > d.req.maxAge) { G.job = null; B.npcs('chefe').forEach(p => { p.rel = 'conhecido'; }); B.log(`Seu contrato de ${B.jt(d.name).toLowerCase()} terminou: aos ${G.me.age} anos, a lei já não te considera tão jovem assim.`); return; }
  j.yrs++; j.yrsLvl = (j.yrsLvl || 0) + 1;
  const sal = C.salary(G);
  B.money(sal);
  G.flags.inssYears = (G.flags.inssYears || 0) + (d && d.pt ? 0.5 : 1);
  G.flags.salSum = (G.flags.salSum || 0) + sal; G.flags.salN = (G.flags.salN || 0) + 1;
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
  // promoção
  if (d && !j.custom && j.lvl < d.ladder.length - 1 && j.perf >= 70 && j.yrsLvl >= 2 && B.chance(0.35 + (j.perf - 70) / 60)) {
    j.lvl++; j.yrsLvl = 0; j.raise = 0;
    B.log(`Você foi promovid${B.o()} a ${B.jt(d.ladder[j.lvl][0])}! 🎉 Novo salário: ${B.fmt(C.salary(G))}/ano.`, 'good big');
    B.memory('Promovid' + B.o() + ' a ' + B.jt(d.ladder[j.lvl][0]), '📈');
    B.stat('hap', 8);
    if (j.lvl === d.ladder.length - 1) B.setFlag('topCareer');
  }
  // demissão
  const crise = G.flags.w_crise === G.year;
  if (!(d && d.concurso) && (j.perf < 18 && B.chance(0.45) || (crise && B.chance(0.07)))) {
    const t = d ? C.jobTitleOf(d, j.lvl) : 'trabalho';
    G.job = null; B.npcs('chefe').forEach(p => { p.rel = 'conhecido'; });
    B.log(crise ? `A crise chegou na empresa e você foi demitid${B.o()}. "Não é você, é a economia."` : `Você foi demitid${B.o()} do cargo de ${t}. Desempenho péssimo.`, 'bad big');
    B.stat('hap', -12); B.incFlag('fired');
    return;
  }
  // aposentadoria automática na velhice
  if (G.me.age >= 75 && B.chance(0.4)) C.retire(true);
}, 40);

C.jobTitleOf = (d, lvl) => B.jt(d.ladder[Math.min(lvl, d.ladder.length - 1)][0]);

C.hire = (d, how) => {
  const G = B.G;
  if (G.job && !C.isPartTime()) C.quit(true);
  else if (G.job) G.job = null;
  G.job = { id: d.id, lvl: 0, perf: 55, yrs: 0, yrsLvl: 0, raise: 0 };
  G.jobsHad.push(d.id);
  // aposentado que volta a trabalhar: o benefício fica suspenso até se aposentar de novo (nada de salário + pensão)
  if (G.flags.retired) { G.flags.retired = false; B.log('Você voltou ao mercado de trabalho. A aposentadoria fica suspensa enquanto durar o emprego.'); }
  if (!((G.career.pol && G.career.pol.office) || (G.career.fb && G.career.fb.stage === 'pro'))) G.career.special = null;
  const boss = B.newNpc({ rel: 'chefe', age: B.rand(30, 60), bond: B.rand(35, 65) });
  boss.job = 'Chefe';
  B.npcs('chefe').filter(p => p !== boss).forEach(p => p.rel = 'conhecido');
  B.memory('Contratad' + B.o() + ' como ' + B.jt(d.ladder[0][0]), d.icon);
  if (d.concurso) B.setFlag('servidor');
  return { t: `Você foi contratad${B.o()} como ${B.jt(d.ladder[0][0])}${how ? ' ' + how : ''}! Salário: ${B.fmt(C.salary(G))}/ano. ${B.gp(boss, 'Seu chefe', 'Sua chefe')} é ${B.name(boss)}.`, icon: d.icon, c: 'good big', confetti: true };
};
C.quit = silent => {
  const G = B.G; const d = C.def();
  if (!G.job) return;
  const t = d ? C.jobTitleOf(d, G.job.lvl) : 'emprego';
  G.job = null;
  B.npcs('chefe').forEach(p => p.rel = 'conhecido');
  if (!silent) B.log(`Você pediu demissão do cargo de ${t}.`);
};
const mlReserve = G => !!(G.ml && G.ml.st === 'reserva');
C.retire = auto => {
  const G = B.G;
  // militar da reserva não se aposenta de novo pelo INSS: só larga o emprego civil e segue com os proventos da reserva
  if (mlReserve(G)) {
    if (G.job) C.quit(true);
    const t = `Você deixou o emprego civil${auto ? ' de vez' : ''}. Como militar da reserva, nada de aposentadoria do INSS: os proventos da farda continuam pagando o pão de queijo.`;
    if (auto) B.log(t, 'good');
    return { t, icon: '🎖️', c: 'good' };
  }
  const avg = (G.flags.salSum || 0) / Math.max(1, G.flags.salN || 1) / G.cpi;
  const yrs = G.flags.inssYears || 0;
  G.pension = Math.round(Math.min(95000, Math.max(18000, avg * Math.min(1, 0.6 + yrs * 0.01))));
  if (yrs < 15) G.pension = 18000;
  if (G.job) C.quit(true);
  G.flags.retired = true;
  B.memory('Aposentou-se', '🏖️');
  const t = `Você se aposentou${auto ? ' (finalmente)' : ''}! Aposentadoria do INSS: ${B.fmt(B.price(G.pension))}/ano.`;
  if (auto) B.log(t, 'good big');
  return { t, icon: '🏖️', c: 'good big', confetti: true };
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
    const q = await B.mini.quiz({ title: 'Concurso: ' + d.name, sub: 'Acerte 4 de 5 para passar (ou chegue perto e conte com a sorte).', n: 5, lvl: [2, 3], time: 16 });
    const score = q.correct + (G.me.int >= (r.int || 0) + 25 ? 1 : 0) + (B.trait('sortudo') && B.chance(0.3) ? 1 : 0);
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
  return { icon: d.icon, t: d.name, s: why.length ? 'Requer: ' + why.join(', ') : (d.concurso ? 'Concurso público · ' : '') + (d.desc || ''), r: B.fmt(sal), dis: why.length > 0, peek: true, fn: () => UI().push(() => C.viewJob(d)) };
};
C.viewJob = d => {
  const why = C.check(d);
  return {
    title: d.name,
    top: `<div class="prof"><div class="pa" style="font-size:52px">${d.icon}</div><div><h4>${B.esc(d.name)}</h4><p>${B.esc(d.cat || '')}${d.concurso ? ' · concurso público' : ''}${d.pt ? ' · meio período' : ''}</p></div></div><p class="note">${B.esc(d.desc || '')}</p>`,
    items: [
      { h: 'Plano de carreira' },
      ...d.ladder.map((l, i) => ({ icon: ['🌱', '🌿', '🌳', '🏆', '👑', '💎'][i] || '⭐', t: B.jt(l[0]), r: B.fmt(B.price(l[1])) + '/ano' })),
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
  const d = C.def();
  out.push({ h: 'Emprego', r: B.fmt(C.salary()) + '/ano' });
  out.push({ icon: d ? d.icon : '💼', t: B.jobTitle(), s: `${d ? B.jt(d.name) : ''} · ${B.anos(j.yrs)} na empresa`, meter: { v: j.perf }, r: `${j.perf}%` });
  out.push({ icon: '💪', t: 'Trabalhar mais duro', s: 'Desempenho ↑, saúde ↓', fn: () => UI().act(C.workHard) });
  out.push({ icon: '🕰️', t: 'Fazer hora extra', s: 'Dinheiro extra, cansaço extra', fn: () => UI().act(C.overtime) });
  out.push({ icon: '🙏', t: 'Pedir aumento', fn: () => UI().act(C.raise) });
  out.push({ icon: '🤝', t: 'Socializar com colegas', fn: () => UI().act(C.socialize) });
  out.push({ icon: '👔', t: 'Puxar saco do chefe', fn: () => UI().act(C.boss) });
  out.push({ icon: '🏝️', t: 'Tirar férias', s: 'Felicidade ↑', fn: () => UI().act(C.vacation) });
  if (B.officeJob(G)) out.push({ icon: '🖇️', t: 'Levar material do escritório pra casa', s: 'Clipes, grampeador, dignidade...', fn: () => UI().act(C.steal) });
  out.push({ icon: '🚪', t: 'Pedir demissão', fn: () => UI().act(async () => { if (!await UI().confirm('Pedir demissão?', 'Você vai perder seu salário.', 'Pedir demissão', 'Ficar')) return null; C.quit(); B.stat('hap', 4); return { t: 'Você pediu as contas e saiu de cabeça erguida (e sem plano B).', icon: '🚪' }; }) });
  return out;
};
C.workHard = () => {
  if (!B.limit('workhard', 1)) return { t: 'Você já está se matando de trabalhar este ano.', icon: '😵' };
  const j = B.G.job; j.perf = B.clamp(j.perf + B.rand(6, 12)); B.G.yr.workHard = true;
  B.stat('hea', -B.rand(1, 4)); B.stat('hap', -B.rand(1, 4));
  return { t: B.pick(B.officeJob() ? ['Você chegou cedo e saiu tarde a semana toda.', 'Você respondeu e-mails até de madrugada.', `Você entregou o relatório antes do prazo. ${B.cap(oChefe())} ficou ${B.gp(chefe(), 'desconfiado', 'desconfiada')}.`] : ['Você chegou cedo e saiu tarde a semana toda.', 'Você fez o serviço de dois e ainda cobriu a folga de um colega.', `Você terminou tudo antes do prazo. ${B.cap(oChefe())} ficou ${B.gp(chefe(), 'desconfiado', 'desconfiada')}.`]), icon: '💪', c: 'good' };
};
C.overtime = () => {
  if (!B.limit('overtime', 2)) return { t: 'O RH limitou suas horas extras. Vá pra casa.', icon: '🏠' };
  const v = Math.round(C.salary() * B.randf(0.03, 0.07));
  B.money(v); B.stat('hea', -2); B.stat('hap', -2);
  return { t: `Você fez hora extra e ganhou ${B.fmt(v)}.`, icon: '🕰️', c: 'good' };
};
C.RAISE_CAP = 0.5;
C.raise = () => {
  const j = B.G.job, ch = chefe();
  if (!B.limit('raise', 1)) return { t: 'Pedir aumento duas vezes no mesmo ano? Ousad' + B.o() + '.', icon: '😬' };
  // aumentos acumulados têm teto de +50% sobre a faixa do cargo (depois, só promoção)
  if ((j.raise || 0) >= C.RAISE_CAP) return { t: `Você já está no teto da faixa salarial do cargo. Só uma promoção te dá mais dinheiro agora.`, icon: '📊' };
  let p = ((j.perf - 40) / 80 + (B.trait('malandro') ? 0.1 : 0) + (B.trait('carismatico') ? 0.08 : 0)) * (1 - (j.raise || 0) / C.RAISE_CAP);
  if (B.chance(p)) { const r = Math.min(B.rand(5, 15) / 100, C.RAISE_CAP - (j.raise || 0)); j.raise = (j.raise || 0) + r; return { t: `Você conseguiu um aumento de ${Math.round(r * 100)}%! Novo salário: ${B.fmt(C.salary())}.`, icon: '💰', c: 'good' }; }
  if (j.perf < 35 && B.chance(0.25)) { C.quit(true); B.stat('hap', -10); return { t: `${B.cap(oChefe(ch))} riu, chamou o RH e você saiu demitid${B.o()}. Ops.`, icon: '🔥', c: 'bad big' }; }
  j.perf = B.clamp(j.perf - 3);
  return { t: `"Agora não é um bom momento", disse ${oChefe(ch)}, comprando um carro novo.`, icon: '🙅', c: 'bad' };
};
C.socialize = () => {
  if (!B.limit('socialize', 2)) return { t: 'Você já conversou com todo mundo no cafezinho.', icon: '☕' };
  B.stat('hap', B.rand(1, 4));
  if (B.chance(0.45)) { const p = B.newNpc({ rel: 'colega', age: B.clamp(B.age() + B.rand(-8, 10), B.age() < 18 ? 14 : 18, 70), bond: B.rand(45, 70) }); const dj = C.def(), raw = dj ? dj.ladder[Math.min(B.G.job.lvl, dj.ladder.length - 1)][0] : B.jobTitle(); p.job = B.gp(p, raw, B.fem(raw)); return { t: `Você fez amizade com ${B.name(p)} no cafezinho.`, icon: '☕', c: 'good' }; }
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
  return { t: B.pick(['Você tirou 30 dias de férias e desligou o celular. Paz.', 'Férias! Você passou 20 dias dormindo e 10 maratonando série.', 'Você foi pra praia nas férias e voltou vermelh' + B.o() + ' como um camarão.']), icon: '🏝️', c: 'good' };
};
C.steal = () => {
  if (!B.limit('steal', 1)) return null;
  B.stat('karma', -3);
  if (B.chance(0.2)) { C.quit(true); B.stat('hap', -10); return { t: 'Pegaram você saindo com 3 resmas de papel e um grampeador. Justa causa!', icon: '📎', c: 'bad big' }; }
  B.addItem({ kind: 'item', name: B.pick(['Grampeador da firma', 'Caneca "Melhor funcionário"', 'Cadeira giratória', 'Monitor velho']), icon: '🖇️', value: B.price(B.rand(20, 400)) });
  return { t: 'Você levou umas coisinhas do escritório pra casa. Ninguém percebeu.', icon: '🖇️' };
};

// ---------- bicos ----------
const GIGS = [
  { id: 'entrega', icon: '🛵', t: 'Entregas de app', s: 'Bike ou moto, chuva ou sol', min: 16, pay: [300, 1200], fx: () => B.stat('hea', -1) },
  { id: 'uber', icon: '🚗', t: 'Motorista de app (Ubobo)', s: 'Precisa de carro e CNH', min: 18, pay: [800, 2500], need: () => B.G.licenses.carro && B.G.assets.some(a => a.kind === 'carro') },
  { id: 'praia', icon: '🌽', t: 'Vender milho na praia', s: '"Ó o milho!"', min: 12, pay: [100, 600] },
  { id: 'trufa', icon: '🍫', t: 'Vender trufa no trabalho/escola', s: 'Empreendedorismo raiz', min: 10, pay: [50, 400], fx: () => B.skill('culinaria', 2) },
  { id: 'grama', icon: '🌱', t: 'Cortar grama dos vizinhos', s: 'Trabalho honesto', min: 12, pay: [80, 300], fx: () => B.skill('jardinagem', 3) },
  { id: 'freela', icon: '💻', t: 'Freela de programação', s: 'Requer Programação 40+', min: 15, pay: [1500, 8000], need: () => B.skill('programacao') >= 40, fx: () => B.skill('programacao', 2) },
  { id: 'design', icon: '🖌️', t: 'Freela de design', s: 'Requer Desenho 40+', min: 15, pay: [800, 5000], need: () => B.skill('desenho') >= 40 },
  { id: 'aula', icon: '🧑‍🏫', t: 'Dar aula particular', s: 'Requer inteligência 65+', min: 15, pay: [400, 2000], need: () => B.me().int >= 65 },
  { id: 'show', icon: '🎸', t: 'Tocar em barzinho', s: 'Requer Violão ou Canto 35+', min: 16, pay: [300, 1800], need: () => B.skill('violao') >= 35 || B.skill('canto') >= 35 },
  { id: 'reciclagem', icon: '♻️', t: 'Catar latinha', s: 'Ajuda o planeta e o bolso', min: 10, pay: [30, 200], fx: () => B.stat('karma', 1) },
  { id: 'cobaia', icon: '🧪', t: 'Cobaia de pesquisa médica', s: 'Paga bem, efeitos colaterais grátis', min: 18, pay: [2000, 6000], fx: () => { if (B.chance(0.25)) { B.stat('hea', -8); return ' Efeito colateral: sua orelha ficou verde por uma semana.'; } } },
  { id: 'fantasia', icon: '🐻', t: 'Animar festa infantil', s: 'Fantasia de urso num calor de 40 graus', min: 16, pay: [200, 700], fx: () => B.stat('hea', -1) }
];
C.viewGigs = () => ({
  title: 'Bicos',
  items: [{ note: 'Trabalhos rápidos por dinheiro extra. Até 3 bicos por ano.' }, ...GIGS.map(g => {
    const ok = B.age() >= g.min && (!g.need || g.need());
    return { icon: g.icon, t: g.t, s: ok ? g.s : (B.age() < g.min ? `A partir de ${g.min} anos` : g.s), dis: !ok, r: `${B.short(B.price(g.pay[0]))}–${B.short(B.price(g.pay[1]))}`, fn: ok ? () => UI().act(() => C.gig(g)) : null };
  })]
});
C.gig = g => {
  if (B.G.prison || (B.away && B.away())) return null;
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
    items.push({ icon: '🔎', t: G.job ? 'Procurar outro emprego' : 'Procurar emprego', s: `${B.JOBS.length} profissões`, go: true, fn: () => UI().push(C.viewJobs) });
  }
  if (a >= 10) items.push({ icon: '🧰', t: 'Bicos', s: 'Dinheiro rápido', go: true, fn: () => UI().push(C.viewGigs) });
  if (B.sys.special && a >= 6) items.push(...B.sys.special.items());
  if (a >= 55 && !G.flags.retired && !mlReserve(G) && (G.flags.inssYears || 0) >= 10) items.push({ h: 'Aposentadoria' }, { icon: '🏖️', t: 'Aposentar-se', s: `${Math.round(G.flags.inssYears || 0)} anos de contribuição`, fn: () => UI().act(async () => { if (!await UI().confirm('Aposentar?', 'Você vai parar de trabalhar e viver da aposentadoria do INSS.', 'Aposentar', 'Ainda não', '🏖️')) return null; return C.retire(); }) });
  if (G.flags.retired) items.push({ h: 'Aposentadoria' }, { icon: '🏖️', t: 'Aposentad' + B.o(), s: `Benefício do INSS: ${B.fmt(B.price(G.pension || 0))}/ano` });
  if (a < 3) items.push({ empty: 'Você é um bebê. Sua única carreira é chorar e dormir.' });
  else if (!items.length) items.push({ empty: 'Ainda é cedo para pensar em carreira. Vá brincar!' });
  return { title: 'Carreira', items };
};
})();
