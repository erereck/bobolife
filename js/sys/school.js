/* BoboLife — educação: creche, fundamental, médio, ENEM, faculdade, técnico, pós */
'use strict';
(function () {
const B = window.B;
const S = B.sys.school = {};
const UI = () => B.ui;

const PROF = ['Dona Cida', 'Professor Juvenal', 'Tia Marlene', 'Professora Kátia', 'Seu Valdemar', 'Professor Ricardão', 'Professora Iolanda', 'Tio Jailson'];
// morando fora, a professora do 1º ano tem nome do país (nada de "Seu Valdemar" em Houston)
const profDia1 = G => {
  if (!G || !G.country || G.country === 'BR' || !B.firstName) return B.pick(PROF);
  const gn = B.chance(0.7) ? 'f' : 'm';
  return `${gn === 'f' ? 'Professora' : 'Professor'} ${B.firstName(gn, G.country)}`;
};
// média do boletim (0 a 10, com vírgula) a partir da nota geral (0 a 100)
const mediaTxt = g => ((g || 0) / 10).toFixed(1).replace('.', ',');
const pts = d => `${mediaTxt(d)} ponto${d >= 20 ? 's' : ''}`; // a nota interna vai de 0 a 100; na tela, sempre de 0 a 10
// aprovação no fundamental e no médio: decide pela nota do ano (a mesma que vira a média do boletim)
//  · 1º e 2º ano: ciclo de alfabetização, sem reprovação
//  · dois anos atrás da idade certa: segue com a turma (correção de fluxo); ninguém fica no fundamental aos 18
//  · nota 40+ passa; 30 a 39, quase sempre (recuperação); 20 a 29, às vezes (conselho de classe); abaixo de 20, repete
// devolve o motivo: 'nota' | 'rec' | 'cc' | 'ciclo' | 'fluxo' | null (repetiu)
S.passa = (G, e, a) => {
  const g = e.grade ?? 50;
  const idx = e.stage === 'medio' ? 9 + (e.year || 0) : (e.year || 0);
  const atraso = (a - 7) - idx;
  if (g >= 40) return 'nota';
  if (e.stage === 'fund' && (e.year || 0) <= 1) return 'ciclo';
  if (atraso >= 2 || (e.stage === 'fund' && a >= 16) || (e.stage === 'medio' && a >= 19)) return 'fluxo';
  if (g >= 30) return B.chance(0.8) ? 'rec' : null;
  if (g >= 20) return B.chance(0.35) ? 'cc' : null;
  return null;
};
const REPETIU2 = [ // a mesma série pela segunda vez seguida, ou mais
  (s, m) => `Você repetiu o ${s} de novo.${m} A sua carteira já tem a sua inicial, feita a compasso no ano passado.`,
  (s, m) => `Outra vez o ${s}.${m} A professora pulou o seu nome na apresentação da turma: "você a gente já conhece".`,
  (s, m) => `Você não passou do ${s} mais uma vez.${m} Os colegas novos te perguntam onde fica tudo, e você sabe.`
];
const REPETIU = [
  (s, m) => `Você repetiu o ${s}.${m} Na reunião da escola, a sua família sentou na última fileira e assinou a lista com letra pequena.`,
  (s, m) => `Você vai repetir o ${s}.${m} A mochila é a mesma; a turma, não.`,
  (s, m) => `Reprovação: ano que vem tem ${s} de novo.${m} Em casa, o assunto virou "aquilo que aconteceu".`,
  (s, m) => `Você repetiu o ${s}.${m} Pelo menos você já sabe onde fica o banheiro da sala.`
];
S.schoolName = (stage, priv) => {
  const G = B.G;
  if (stage === 'creche') {
    // realeza: escolinha dentro do palácio, com a babá real; fora do Brasil: creche com cara de lá (nada de "Pinguinho de Gente")
    if (G && G.royal) return B.pick(['Escolinha Real do Palácio', 'Brinquedoteca do Palácio']);
    if (G && G.country && G.country !== 'BR') return B.pick([`Creche Municipal ${B.deCid(G.city)}`, `Escolinha Bilíngue ${B.deCid(G.city)}`, 'Creche Internacional Bobo', `Pré-escola Comunitária ${B.deCid(G.city)}`]);
    return B.pick(['Creche Pinguinho de Gente', 'Escolinha Pequeno Bobo', 'Creche Arco-Íris', 'Berçário Sonho Meu']);
  }
  // morando fora: nada de "Universidade Federal", Escola Estadual Tiradentes nem rede de colégio brasileira
  if (G && G.country && G.country !== 'BR') {
    if (stage === 'facul') return priv ? B.pick(['Universidade Bobo Internacional', `Universidade Particular ${B.deCid(G.city)}`]) : `Universidade Pública ${B.deCid(G.city)}`;
    if (G.royal && stage !== 'facul') return B.pick(['Escola do Palácio', 'Colégio da Corte', 'Liceu Real']);
    return priv ? B.pick(['Colégio Internacional Bobo', 'Escola Bilíngue Bobolândia', 'Colégio Saint-Bobo']) : B.pick([`Escola Pública Nº ${B.rand(2, 48)} ${B.deCid(G.city)}`, `Escola Municipal ${B.deCid(G.city)}`, `Escola Central ${B.deCid(G.city)}`]);
  }
  if (stage === 'facul') return priv ? B.pick(['Universidade Bobo-Paulista', 'Centro Universitário Unibobo', 'Faculdade Estácio de Bobá', 'PUC (Pontifícia Universidade dos Bobos)']) : `Universidade Federal ${B.deCid(G.city)}`;
  if (G && G.royal) return B.pick(['Escola do Palácio', 'Colégio da Corte', 'Liceu Real']);
  if (priv) return B.pick(['Colégio Objetivo Bobo', 'Colégio Santa Bobolina', 'Colégio Anglo-Bobo', 'Colégio Elite do Saber', 'Colégio Marista São Bobo']);
  return B.pick([(gn => `Escola Municipal ${B.pick(gn === 'm' ? ['Prof.', 'Dr.'] : ['Profa.', 'Dra.', 'Dona'])} ${B.firstName(gn, 'BR')} ${B.lastName('BR')}`)(B.chance(.5) ? 'm' : 'f'), `Escola Estadual ${B.pick(['Tiradentes', 'Rui Barbosa', 'Castro Alves', 'Monteiro Lobato', 'Cecília Meireles', 'Machado de Assis', 'Anísio Teixeira', 'Paulo Freire'])}`]);
};
const famPays = () => { const p = B.parents().filter(x => !x.away); return p.reduce((s, x) => s + (x.money || 0), 0); };
S.famPays = famPays;
const chargeParents = amt => {
  const ps = B.parents().filter(x => !x.away);
  let left = amt;
  for (const p of ps.filter(x => x.money > 0).sort((a, b) => b.money - a.money)) { const take = Math.min(p.money, left); p.money -= take; left -= take; if (left <= 0) break; }
  // órfão (ou pais sem dinheiro) com herança guardada: os responsáveis pagam com a poupança da criança
  const G = B.G;
  if (left > 0 && G && G.me && G.me.age < 18 && (G.kidSave || 0) > 0) { const take = Math.min(G.kidSave, left); G.kidSave -= take; left -= take;
    if (ps.length && G.flags.kidEsc == null) { G.flags.kidEsc = G.year; B.log(`O dinheiro da escola apertou, e ${ps.length > 1 ? B.seusPais() + ' usaram' : ps[0].g === 'f' ? 'sua mãe usou' : 'seu pai usou'} ${B.fmt(take)} da sua poupança para pagar a mensalidade. Avisaram você na mesa da cozinha, com cara de quem preferia não avisar.`); } else if (!ps.length && take > 0 && G.flags.kidEsc == null) { G.flags.kidEsc = G.year; B.log(`A mensalidade da escola está saindo da sua poupança: ${B.fmt(take)} este ano. Fica tudo anotado num caderno, centavo por centavo.`); } }
  return left <= 0;
};

S.masc = n => /^(Colégio|Centro|Instituto|SENAI|SENAC|Berçário)/.test(n || '');
S.na = n => (S.masc(n) ? 'no ' : 'na ') + n;
S.a = n => (S.masc(n) ? 'o ' : 'a ') + n;
S.cutoff = m => Math.round(480 + m.int * 4.6);
S.hasMajor = id => (B.G.edu.majors || []).includes(id);

// ---------- ciclo anual ----------
B.on('newLife', (G, legacy) => {
  if (legacy) {
    // herdeiro em idade escolar: matricula na etapa certa pela idade
    const a = G.me.age, e = G.edu;
    if (e.stage === 'none' || !e.stage) {
      if (a >= 3 && a < 6) { e.stage = 'creche'; e.school = S.schoolName('creche'); }
      else if (a >= 6 && a <= 14) { e.stage = 'fund'; e.year = a - 6; e.grade = B.clamp(Math.round(45 + (G.me.int - 50) / 2 + B.rand(-10, 10))); e.school = S.schoolName('fund', e.private); }
      else if (a >= 15 && a <= 17) { e.level = Math.max(e.level || 0, 1); if (!e.degrees.includes('Ensino Fundamental')) e.degrees.push('Ensino Fundamental'); e.stage = 'medio'; e.year = Math.min(2, a - 15); e.grade = B.clamp(Math.round(45 + (G.me.int - 50) / 2 + B.rand(-10, 10))); e.school = S.schoolName('medio', e.private); }
    }
    return;
  }
  G.edu.private = ['rica', 'milionaria'].includes(G.cls) || (G.cls === 'media' && B.chance(0.3));
}, 10);

B.on('year', G => {
  const e = G.edu, a = G.me.age;
  // internação de menor: a escola continua dentro da unidade (o ECA garante); adulto preso ou em Marte: a escola fica parada
  if (G.prison) { if ((e.stage === 'fund' || e.stage === 'medio') && (a < 18 || /Socioeducativo/.test(G.prison.name || ''))) S.unitYear(G); return; }
  if (G.space && G.space.away) return;
  if (a === 3 && e.stage === 'none') { e.stage = 'creche'; e.school = S.schoolName('creche'); B.log(`Você começou a frequentar ${S.a(e.school)}.`); return; }
  if (a === 6 && (e.stage === 'creche' || e.stage === 'none')) {
    e.stage = 'fund'; e.year = 0; e.grade = B.clamp(Math.round(45 + (G.me.int - 50) / 2 + B.rand(-10, 10))); e.school = S.schoolName('fund', e.private);
    B.log(`Primeiro dia de aula ${S.na(e.school)}! Quem vai te dar aula é ${profDia1(G)}.`, 'big'); B.memory('Primeiro dia de aula', '🎒');
    return;
  }
  if (!['fund', 'medio', 'facul', 'tecnico', 'pos'].includes(e.stage)) { if (e.loan > 0) S.repayLoan(G); return; }
  // desempenho
  if (e.rb) { e.grade = B.clamp((e.grade ?? 50) + e.rb); delete e.rb; }
  let dg = (G.me.int - 50) / 9 + B.rand(-8, 6);
  if (B.trait('esforcado')) dg += 4; if (B.trait('preguicoso')) dg -= 4; if (B.trait('ansioso')) dg += 1;
  if (e.private) dg += 2;
  if (G.yr.studied) dg += 0; // já aplicado na ação
  e.grade = B.clamp(Math.round(e.grade * 0.75 + (50 + dg * 3) * 0.25 + dg));
  // na escola, ninguém zera o ano (média 0,0 não existe nem pra quem dorme na aula)
  if ((e.stage === 'fund' || e.stage === 'medio') && e.grade < 5) e.grade = 5;
  B.stat('int', B.rand(0, 2) + (e.grade > 70 ? 1 : 0));
  // mensalidades (sem como pagar nem FIES: a matrícula tranca e o ano não conta)
  if (e.stage === 'facul' || e.stage === 'tecnico' || e.stage === 'pos') {
    if (S.charge(G) === false) return;
    // FIES de um curso anterior: a cobrança corre mesmo durante outro curso (só o contrato em uso tem carência)
    if (e.loan > 0 && e.payer !== 'fies') S.repayLoan(G);
  }
  if (e.private && (e.stage === 'fund' || e.stage === 'medio')) {
    const cost = B.price(e.stage === 'medio' ? 22000 : 16000);
    if (!chargeParents(cost)) { e.private = false; e.school = S.schoolName(e.stage, false); const ps = B.parents().filter(p => !p.away); B.log((ps.length > 1 ? 'Seus pais não conseguiram' : ps.length ? (ps[0].rel === 'mae' ? 'Sua mãe não conseguiu' : 'Seu pai não conseguiu') : 'A família não conseguiu') + ' mais pagar a escola particular. Você foi transferid' + B.o() + ' para a escola pública.', 'bad'); }
  }
  // aprovação: pela nota do ano (S.passa); o boletim (boletim.js) só narra o que foi decidido aqui
  if (e.stage === 'fund' || e.stage === 'medio') {
    const why = S.passa(G, e, a);
    G.yr.passWhy = why;
    if (!why) {
      const serie = `${e.year + 1}º ano${e.stage === 'medio' ? ' do Ensino Médio' : ''}`;
      const dnv = e.rpS === serie; e.rpS = serie;
      B.log(B.freshPick(dnv ? 'sc_repetiu2' : 'sc_repetiu', dnv ? REPETIU2 : REPETIU)(serie, B.sys.boletim ? '' : ` Média final: ${mediaTxt(e.grade)}.`), 'bad');
      B.stat('hap', -8); B.incFlag('repetiu'); B.parents().forEach(p => B.bond(p, -5));
      // refazer a série ajuda: a matéria já não é novidade (o bônus entra no ano que vem, depois do boletim deste)
      e.rb = B.rand(6, 12);
      return;
    }
    e.year++;
    if (e.stage === 'fund' && e.year >= 9) {
      e.level = Math.max(e.level, 1); e.degrees.push('Ensino Fundamental');
      e.stage = 'medio'; e.year = 0;
      B.log(`Você concluiu o Ensino Fundamental e entrou no Ensino Médio! 🎓`, 'good');
    } else if (e.stage === 'medio' && e.year >= 3) {
      e.level = Math.max(e.level, 2); e.degrees.push('Ensino Médio');
      e.stage = 'done';
      B.log(`Você se formou no Ensino Médio! 🎓🎉${B.sys.boletim ? '' : ` Média final: ${mediaTxt(e.grade)}.`}`, 'good big');
      B.memory('Formou-se no Ensino Médio', '🎓');
      B.stat('hap', 8); B.confetti();
      S.afterHS();
    }
    return;
  }
  // faculdade / técnico / pós
  if (e.grade < 20 && B.chance(0.4)) { B.log(`Você reprovou em várias matérias e perdeu o ano ${e.stage === 'tecnico' ? 'no curso técnico' : e.stage === 'pos' ? 'na pós' : 'na faculdade'}. Nota: ${mediaTxt(e.grade)}.`, 'bad'); B.stat('hap', -6); return; }
  e.year++;
  const m = B.majorDef(e.major);
  const yrs = e.stage === 'pos' ? (e.posLevel === 6 ? 4 : 2) : (m ? m.yrs : 4);
  if (e.year >= yrs) S.graduate(G);
}, 30);

// ano letivo dentro da unidade socioeducativa: turma pequena, monitor na porta e diploma que vale igual
S.unitYear = G => {
  const e = G.edu;
  e.grade = B.clamp(Math.round(e.grade * 0.8 + 55 * 0.2 + B.rand(-4, 4)));
  e.year++;
  if (e.stage === 'fund' && e.year >= 9) {
    e.level = Math.max(e.level, 1); if (!e.degrees.includes('Ensino Fundamental')) e.degrees.push('Ensino Fundamental');
    e.stage = 'medio'; e.year = 0;
    B.log('Na escola da unidade, você concluiu o Ensino Fundamental. O certificado não diz onde você estudou, só que você estudou. 🎓', 'good');
    return;
  }
  if (e.stage === 'medio' && e.year >= 3) {
    e.level = Math.max(e.level, 2); e.degrees.push('Ensino Médio'); e.stage = 'done';
    B.log('Você concluiu o Ensino Médio pela escola da unidade socioeducativa. Teve beca emprestada, discurso da diretora e um monitor chorando escondido no fundo. 🎓', 'good big');
    B.memory('Concluiu o Ensino Médio na unidade', '🎓');
    return;
  }
  B.log(B.pick([
    `Na escola da unidade, você passou para o ${e.year + 1}º ano${e.stage === 'medio' ? ' do Ensino Médio' : ''}. Turma de doze alunos e ninguém consegue matar aula.`,
    `Mais um ano letivo atrás do muro: você passou para o ${e.year + 1}º ano${e.stage === 'medio' ? ' do Ensino Médio' : ''}. A professora vem de fora e traz bolo no último dia.`,
    `Você foi aprovad${B.o()} para o ${e.year + 1}º ano${e.stage === 'medio' ? ' do Ensino Médio' : ''} na escola da unidade. Sem celular na sala, a matéria até que entra.`
  ]));
};

const depois = v => { const G = B.G, t = () => { if (B.G !== G || G.dead || B.ui.cur !== 'game') return; if (B.ui.modalOpen() || G._queue.length) return void setTimeout(t, 300); B.ui.open(v); }; setTimeout(t, 300); }; // a tela só abre quando o último popup do ano fechar
S.afterHS = () => {
  // quem já é jogador, cantor ou estrela não está procurando o que fazer da vida
  const c = B.G.career || {}, ja = B.astro() || !!(c.fb && c.fb.stage === 'pro') || !!(c.music && !c.music.kid && c.music.fans >= 1e5);
  B.popup({
    icon: '🎓', title: 'E agora?', feito: ja, text: ja ? 'Você terminou a escola. Tirou a foto de beca entre um compromisso e outro, e a agenda do mês que vem já está cheia. Mesmo assim, onze parentes perguntaram: e agora?' : 'Você terminou a escola! O mundo adulto bate à porta. O que você vai fazer?',
    choices: [
      { t: B.G.country !== 'BR' ? 'Prestar a prova de admissão e ir pra faculdade' : 'Fazer ENEM e ir pra faculdade', fx: () => { depois(S.viewUni); return null; } },
      { t: 'Fazer um curso técnico', fx: () => { depois(S.viewTech); return null; } },
      { t: 'Procurar emprego', fx: () => { depois(B.sys.career.viewJobs); return null; } },
      { t: ja ? 'Seguir só com a carreira' : 'Tirar um ano sabático', fx: () => { B.stat('hap', 10); return ja ? 'Você guardou o diploma e foi trabalhar. A família disse que estudo ninguém tira, e pediu um autógrafo no canudo.' : 'Você decidiu dar um tempo e curtir a vida. Bobflix e sono não faltarão.'; } }
    ]
  });
};

// FIES (fora do Brasil, o empréstimo estudantil): como o de verdade, só financia a primeira graduação e não abre
// contrato novo enquanto o antigo tiver saldo. Tem teto anual (o que passa dele é coparticipação), o saldo só é
// corrigido pela inflação (sem juros sobre juros) e quem fica 3 anos sem pagar ganha uma renegociação (uma por vida).
const FIES_TETO = 86000;
const temGraduacao = G => (G.edu.majors || []).some(id => (B.MAJORS || []).some(m => m.id === id));
S.fiesWhy = (G = B.G) => (G.edu.loan > 0 ? 'o contrato antigo ainda tem saldo em aberto' : temGraduacao(G) ? 'ele só financia a primeira graduação' : '');
S.fiesOk = (G = B.G) => !S.fiesWhy(G);
S.charge = G => {
  const e = G.edu;
  if (!e.cost || e.public) return true;
  const cost = B.price(e.cost) * (e.scholar ? 0 : 1);
  if (!cost) return true;
  // o que passa do teto (só Medicina, hoje) é coparticipação: os pais pagam se puderem; senão, sai da sua conta
  const fin = v => { const f = Math.min(v, B.price(FIES_TETO)), x = v - f; e.loan = (e.loan || 0) + f; if (x > 0 && !(G.me.age < 26 && chargeParents(x))) B.money(-x); return true; };
  // quem já deve muito não segue acumulando a coparticipação todo ano: tranca (depois dos 55, com uma dívida menor)
  const semParte = cost > B.price(FIES_TETO) && !(G.me.age < 26) && G.money < -B.price(G.me.age >= 55 ? 40000 : 130000);
  const tranca = why => {
    const m = B.majorDef(e.major);
    B.log(`${why}, você teve que trancar ${e.stage === 'tecnico' ? 'o curso técnico' : e.stage === 'pos' ? 'a pós' : 'a faculdade'}${m ? ` de ${m.name}` : ''}.`, 'bad');
    e.stage = 'done'; e.cost = 0; e.year = 0;
    B.stat('hap', -6);
    return false;
  };
  // contrato que já existe neste curso segue até o fim
  if (e.payer === 'fies') return semParte ? tranca(`Sem dinheiro para a parte da mensalidade que ${G.country !== 'BR' ? 'o empréstimo estudantil' : 'o FIES'} não cobre`) : fin(cost);
  const pode = S.fiesOk(G);
  if (!e.payer) e.payer = pode ? 'fies' : 'eu';
  if (e.payer === 'fies') { fin(cost); return true; }
  if (e.payer === 'pais') {
    if (chargeParents(cost)) return true;
    if (pode) { B.log(`Seus pais não conseguem mais pagar sua mensalidade. Você passou a usar ${S.fies()}.`, 'bad'); e.payer = 'fies'; fin(cost); return true; }
    e.payer = 'eu';
  }
  if (B.pay(cost)) return true;
  if (pode) { B.log(`Você não teve dinheiro para a mensalidade e entrou ${G.country !== 'BR' ? 'num empréstimo estudantil' : 'no FIES'}.`, 'bad'); e.payer = 'fies'; fin(cost); return true; }
  // sem dinheiro e sem direito a outro financiamento: a matrícula tranca (o facul.js guarda o curso para voltar)
  return tranca(`Sem dinheiro para a mensalidade e sem direito a outro ${G.country !== 'BR' ? 'empréstimo estudantil' : 'FIES'} (${S.fiesWhy(G)})`);
};
S.repayLoan = G => {
  const e = G.edu; if (!(e.loan > 0)) return;
  const inc = G.job && B.sys.career && B.sys.career.salary ? (B.sys.career.salary() || 0) : 0;
  const pay = Math.min(e.loan, Math.max(B.price(1500), inc * 0.12));
  if (G.money >= pay) { B.money(-pay); e.loan -= pay; e.atr = 0; if (e.loan <= 0) { e.loan = 0; B.log(`Você quitou ${S.fies()}! ${B.freshPick('sc_quit', ['Liberdade financeira (quase).', 'O aplicativo mostrou um zero, e você tirou uma foto do zero.', 'O banco mandou uma pesquisa de satisfação.', 'O diploma, agora, é todo seu, inclusive a moldura.', 'Você ainda esperou um mês, por desconfiança, para ver se vinha mais uma.'])} 🎉`, 'good'); } return; }
  // atrasou: só a correção da inflação (o FIES não cobra juros sobre juros)
  e.loan = Math.round(e.loan * (1 + (G.infl || 0.03)));
  e.atr = (e.atr || 0) + 1;
  const fora = G.country !== 'BR';
  if (e.atr >= 3 && !G.flags.fiesReneg) {
    const v0 = e.loan, d = inc > 0 ? 0.7 : 0.9;
    e.loan = Math.round(v0 * (1 - d)); e.atr = 0; G.flags.fiesReneg = G.year;
    B.log(`${fora ? 'O governo abriu uma renegociação das dívidas estudantis' : 'Saiu o programa de renegociação do FIES'}: quem estava em atraso ganhou ${Math.round(d * 100)}% de desconto. A sua dívida caiu de ${B.fmt(v0)} para ${B.fmt(e.loan)}, em parcelas que cabem no ${inc > 0 ? 'salário' : 'bolso, quando entrar algum dinheiro'}.`, 'good');
    return;
  }
  if (e.atr === 1 || B.chance(0.3)) B.log(`Você atrasou a parcela d${fora ? 'o empréstimo estudantil' : 'o FIES'}. O saldo (${B.fmt(e.loan)}) fica corrigido pela inflação até você voltar a pagar.`, 'bad');
};
// fora do Brasil não existe FIES: é o empréstimo estudantil do país
S.fies = () => (B.G.country !== 'BR' ? 'o empréstimo estudantil' : 'o FIES');
S.graduate = G => {
  const e = G.edu, m = B.majorDef(e.major);
  e.majors = e.majors || [];
  if (e.stage === 'pos') {
    e.level = Math.max(e.level, e.posLevel);
    const t = e.posLevel === 6 ? 'Doutorado' : 'Mestrado';
    e.degrees.push(`${t} em ${m ? m.name : 'algo complicado'}`);
    B.log(`Você concluiu seu ${t}! Agora pode exigir ser chamad${B.o()} de ${e.posLevel === 6 ? B.g('Doutor', 'Doutora') : B.g('Mestre', 'Mestra')}. 🎓${B.freshPick('sc_poscabou', ['', ' Uma pessoa da banca dormiu. As outras fizeram perguntas.', ' Em casa, o tema segue um mistério, e todo mundo chorou na defesa.', ' O trabalho tem trezentas páginas e já foi lido por quatro pessoas.', ' O banco continuou chamando você pelo primeiro nome, com erro.'])}`, 'good big');
    B.memory(`Concluiu ${t}`, '📜');
  } else if (e.stage === 'tecnico') {
    e.level = Math.max(e.level, 3); e.majors.push(e.major);
    e.degrees.push(m.name);
    B.log(`Você concluiu o curso de ${m.name}! 🛠️`, 'good big');
    B.memory('Concluiu ' + m.name, '🛠️');
  } else {
    e.level = Math.max(e.level, 4); e.majors.push(e.major);
    e.degrees.push(`${m.name} (${e.school})`);
    // a cerimônia (beca, capelo, juramento) é narrada pelo facul.js ou pelo evento da colação: aqui só o diploma
    B.log(`Você se formou em ${m.name}! Seu nome saiu na lista de formandos, e a família já avisou o grupo inteiro. 🎓🎉`, 'good big');
    B.memory('Formou-se em ' + m.name, '🎓');
    if (e.grade >= 90) { B.log('Você se formou com honras: summa cum laude!' + B.freshPick('sc_honra', ['', ' Em casa, acharam que era o nome de outro curso.', ' O mestre de cerimônias tinha treinado a pronúncia e errou assim mesmo.', ' Você procurou a tradução antes de contar para alguém.', ' No diploma, a frase em latim ficou maior que o seu nome.']), 'good'); B.setFlag('honors'); }
  }
  // próximo passo: lembrar das vagas da área (o diploma tem que levar a algum lugar)
  if (e.stage !== 'pos' && m) {
    const area = (B.JOBS || []).filter(d => d.req && d.req.major && d.req.major.includes(m.id) && !d.concurso).map(d => (B.jt ? B.jt(d.name) : d.name)); // cargo no gênero de quem se formou
    if (area.length && (!G.job || !(B.jobDef(G.job.id) || {}).req || !((B.jobDef(G.job.id).req.major || []).includes(m.id)))) B.log(`💼 ${B.freshPick('sc_area', ['Diploma na mão, vaga na área', 'O diploma já serve para isto aqui', 'Com a tinta do diploma ainda fresca, a área chama', 'Profissões que agora aceitam o seu currículo'])}: ${area.slice(0, 3).join(', ')}. Procure em Carreira → Procurar emprego.`);
  }
  B.stat('hap', 12); B.confetti();
  e.stage = 'done'; e.year = 0; e.cost = 0; e.scholar = false; e.public = false; e.payer = null;
};

// ---------- ENEM ----------
S.enem = async () => {
  const G = B.G;
  if (G.yr.enem) return G.yr.enem;
  const fora = G.country !== 'BR';
  const r = await B.mini.quiz({ title: (fora ? 'Prova de admissão ' : 'ENEM ') + G.year, sub: 'Responda 6 questões. Cada uma vale muito.', n: 6, lvl: [1, 3], time: 20 });
  let nota = 300 + r.correct / r.total * 520 + (G.me.int - 50) * 2.2 + (G.edu.grade - 50) * 1.2 + B.rand(-30, 30);
  if (B.trait('ansioso')) nota -= 20;
  nota = Math.round(B.clamp(nota, 280, 990));
  G.yr.enem = nota;
  G.flags.enemBest = Math.max(G.flags.enemBest || 0, nota);
  B.log(`Você fez ${fora ? 'a prova de admissão da universidade' : 'o ENEM'} e tirou ${nota} pontos.`, nota >= 750 ? 'good' : nota < 500 ? 'bad' : '');
  if (nota >= 900) B.memory('Nota ' + nota + (fora ? ' na prova de admissão' : ' no ENEM'), '📝');
  return nota;
};

// ---------- telas ----------
S.items = () => {
  const G = B.G, e = G.edu, a = G.me.age, out = [];
  if (G.prison) return out;
  if (['fund', 'medio', 'creche'].includes(e.stage)) {
    out.push({ h: 'Escola', r: e.stage === 'creche' ? '' : `Nota ${mediaTxt(e.grade)}` });
    out.push({ icon: '🏫', t: e.school || 'Escola', s: (e.stage === 'creche' ? 'Creche' : `${e.year + 1}º ano · ${e.stage === 'fund' ? 'Fundamental' : 'Ensino Médio'}`) + (e.private ? ' · particular' : ' · pública'), r: '', meter: e.stage === 'creche' ? null : { v: e.grade } });
    if (e.stage !== 'creche') {
      out.push({ icon: '📖', t: 'Estudar mais', s: B.used('study') ? 'Já estudou bastante este ano' : 'Melhora nota e inteligência', fn: () => UI().act(S.study) });
      out.push({ icon: '📝', t: 'Fazer prova', s: 'Mostre o que sabe (quiz)', fn: () => UI().act(S.exam) });
      out.push({ icon: '🎭', t: 'Atividades extracurriculares', s: 'Clubes, esportes, grêmio...', go: true, fn: () => UI().push(S.viewClubs) });
      out.push({ icon: '😎', t: 'Popularidade', s: `Você é ${S.popName(e.pop)}`, meter: { v: e.pop, c: '#8e5cf0' }, fn: () => UI().act(S.popular) });
      out.push({ icon: '🙋', t: 'Puxar o saco dos professores', s: 'Bajulação estratégica', fn: () => UI().act(S.teacher) });
      if (a >= 12) out.push({ icon: '🏃', t: 'Matar aula', s: 'Vale a pena?', fn: () => UI().act(S.skip) });
      if (a >= 16 && e.stage === 'medio') out.push({ icon: '🚪', t: 'Largar a escola', s: 'Decisão drástica', fn: () => UI().act(S.dropout) });
      if (!e.private && famPays() > B.price(60000)) out.push({ icon: '💎', t: 'Pedir escola particular', s: `Se ${B.quemCria('topar', 'toparem')} pagar`, fn: () => UI().act(S.askPrivate) });
    }
  } else if (['facul', 'tecnico', 'pos'].includes(e.stage)) {
    const m = B.majorDef(e.major);
    out.push({ h: e.stage === 'tecnico' ? 'Curso técnico' : e.stage === 'pos' ? 'Pós-graduação' : 'Faculdade', r: `Nota ${mediaTxt(e.grade)}` });
    out.push({ icon: m ? m.icon : '🎓', t: (e.stage === 'pos' ? (e.posLevel === 6 ? 'Doutorado em ' : 'Mestrado em ') : '') + (m ? m.name : 'Curso'), s: `${e.school} · ${e.year + 1}º ano` + (e.public ? ' · pública' : e.payer === 'fies' ? (G.country !== 'BR' ? ' · empréstimo' : ' · FIES') : e.scholar ? ' · bolsista' : ''), meter: { v: e.grade } });
    out.push({ icon: '📚', t: 'Estudar mais', s: 'Nota e inteligência', fn: () => UI().act(S.study) });
    out.push({ icon: '📝', t: 'Fazer prova', s: 'Quiz valendo nota', fn: () => UI().act(S.exam) });
    if (e.stage === 'facul') {
      out.push({ icon: '🍻', t: 'Ir a uma festa universitária', s: 'Open bar de cerveja quente', fn: () => UI().act(S.party) });
      out.push({ icon: '🔬', t: 'Iniciação científica', s: 'Pesquisa com bolsa', fn: () => UI().act(S.research) });
      out.push({ icon: '✈️', t: 'Intercâmbio', s: B.fmt(B.price(45000)) + ' · melhora inglês', fn: () => UI().act(S.exchange) });
    }
    out.push({ icon: '⏸️', t: 'Trancar o curso', s: 'Abandonar os estudos', fn: () => UI().act(S.quitUni) });
  } else if (a >= 17 && e.level >= 2) {
    out.push({ h: 'Estudos' });
    out.push({ icon: '🎓', t: 'Faculdade', s: G.country !== 'BR' ? 'Prova de admissão, pública ou particular' : 'ENEM, pública ou particular', go: true, fn: () => UI().push(S.viewUni) });
    out.push({ icon: '🛠️', t: 'Curso técnico', s: 'Rápido e profissionalizante', go: true, fn: () => UI().push(S.viewTech) });
    if (e.level >= 4 && S.posMajors().length) out.push({ icon: '📜', t: 'Pós-graduação', s: e.level >= 5 ? 'Doutorado' : 'Mestrado', go: true, fn: () => UI().push(S.viewPos) });
    if (S.hasMajor('direito') && !G.flags.oab && G.country === 'BR') out.push({ icon: '⚖️', t: 'Exame da OAB', s: 'Necessário para advogar', fn: () => UI().act(S.oab) });
  } else if (a >= 18 && e.level < 2) {
    out.push({ h: 'Estudos' });
    out.push({ icon: '📘', t: 'Supletivo (EJA)', s: 'Uma prova para tirar o diploma do Ensino Médio', fn: () => UI().act(S.eja) });
  }
  return out;
};
S.popName = v => v > 85 ? 'a lenda da escola' : v > 65 ? 'popular' : v > 40 ? 'mais um rosto na multidão' : v > 20 ? 'meio invisível' : 'o alvo das zoeiras';

// frases do "Estudar mais" por etapa, sem repetir na mesma vida até esgotar (B.freshPick, world.js)
const ESTUDO = {
  kid: ['Você fez a lição de casa na mesa da cozinha, com a tabuada colada na porta da geladeira.', 'Você leu o livro da escola inteirinho e ainda desenhou uma capa nova pra ele.', 'Você treinou a letra cursiva até o caderno de caligrafia pedir arrego.', 'Você brincou de escolinha com os bichos de pelúcia: deu aula, passou dever e corrigiu as provas. A turma tirou dez.', 'Você estudou com a turma e até aprendeu algo.', 'Você deu aula da matéria para o espelho. O espelho não aprendeu, você sim.', 'Você passou a tarde na biblioteca da escola e voltou com três livros e uma carteirinha nova.'],
  teen: ['Você passou horas na biblioteca.', 'Você fez resumos coloridos com marca-texto.', 'Você assistiu videoaulas até tarde.', 'Você estudou com a turma e até aprendeu algo.', 'Você ensinou a matéria para os bichos de pelúcia, com chamada e tudo. Quem passou de ano foi você.', 'Você desligou o celular por uma tarde. Foi estranho, mas rendeu.', 'Você encheu o quarto de post-it com fórmula. Até o espelho do banheiro virou cola.', 'Você refez a lista de exercícios até acertar sem espiar o gabarito.', 'Você montou um cronograma de estudos colorido e, pela primeira vez na vida, cumpriu metade.', 'Você trocou a série da noite por uma pilha de exercícios. A série espera.', 'Você fez mapa mental com setinha, nuvenzinha e três cores de caneta. Ficou lindo e, surpreendentemente, útil.'],
  facul: ['Você virou a noite na biblioteca da faculdade, à base de café de máquina.', 'Você fez resumos coloridos com marca-texto.', 'Você montou um grupo de estudos que, contra todas as expectativas, estudou.', 'Você leu os textos da xerox inteiros, inclusive as notas de rodapé.', 'Você assistiu videoaulas até tarde e entendeu mais que na aula presencial.', 'Você desligou o celular por uma tarde. Foi estranho, mas rendeu.', 'Você refez as listas de exercícios do semestre passado só pra garantir.', 'Você foi ao plantão de dúvidas do monitor. Era só você e ele, e foi a melhor aula do semestre.']
};
const estudoTxt = G => {
  const e = G.edu, k = ['facul', 'tecnico', 'pos'].includes(e.stage) ? 'facul' : G.me.age < 11 ? 'kid' : 'teen';
  return B.freshPick ? B.freshPick('sc_estudo_' + k, ESTUDO[k]) : B.pick(ESTUDO[k]);
};
S.study = () => {
  const G = B.G, e = G.edu;
  if (!B.limit('study', 2)) return { t: 'Você já estudou demais este ano. Seu cérebro pediu férias.', icon: '🥵' };
  let g = B.rand(3, 8) + (B.trait('esforcado') ? 3 : 0) - (B.trait('preguicoso') ? 2 : 0);
  const g0 = e.grade; e.grade = B.clamp(Math.round(e.grade + g)); g = e.grade - g0; B.stat('int', B.rand(1, 3)); B.stat('hap', -B.rand(0, 3));
  G.yr.studied = true;
  return { t: estudoTxt(G) + (g > 0 ? ` Sua nota subiu ${pts(g)}.` : ' Sua nota já está no teto. Estudou pelo prazer, acredite.'), icon: '📖', c: 'good' };
};
S.exam = async () => {
  const G = B.G, e = G.edu;
  if (!B.limit('exam', 1)) return { t: 'Você já fez a prova deste ano.', icon: '📝' };
  const lvl = e.stage === 'fund' ? [1, 1] : e.stage === 'medio' ? [1, 2] : [2, 3];
  const r = await B.mini.quiz({ title: 'Prova', sub: 'Valendo nota!', n: 4, lvl, time: 18 });
  const g0 = e.grade;
  e.grade = B.clamp(Math.round(e.grade + Math.round((r.correct / r.total - 0.5) * 24))); B.stat('int', r.correct);
  const d = e.grade - g0;
  if (r.correct === r.total) { B.incFlag('perfectExams'); return { t: `Gabaritou! ${r.correct}/${r.total}. A professora te elogiou na frente da turma.`, icon: '💯', c: 'good' }; }
  return { t: `Você acertou ${r.correct} de ${r.total}. ${d > 0 ? `Sua nota subiu ${pts(d)}.` : d < 0 ? `Sua nota caiu ${pts(-d)}.` : 'A nota ficou igual.'}`, icon: '📝', c: d >= 0 ? 'good' : 'bad' };
};
S.popular = () => {
  const e = B.G.edu;
  if (!B.limit('pop', 1)) return { t: 'Você já tentou demais. Calma, isso pega mal.', icon: '😅' };
  const m = B.me();
  let p = 0.35 + (m.look - 50) / 160 + (B.trait('carismatico') ? 0.2 : 0) - (B.trait('timido') ? 0.15 : 0);
  if (B.chance(p)) { e.pop = B.clamp(e.pop + B.rand(8, 15)); B.stat('hap', 5); return { t: B.pick(['Você contou uma piada no recreio e todo mundo riu.', 'Você apareceu com um tênis novo e virou assunto.', 'Você organizou o amigo secreto da sala e virou referência.']), icon: '😎', c: 'good' }; }
  e.pop = B.clamp(e.pop - B.rand(3, 9)); B.stat('hap', -4);
  return { t: B.pick(['Você tentou fazer uma dancinha viral e tropeçou. Gravaram.', `Você falou uma gíria de ${B.G.year - 16}. Silêncio constrangedor.`, 'Você tentou sentar com a galera popular e fingiram que o lugar estava ocupado.']), icon: '😬', c: 'bad' };
};
S.teacher = () => {
  if (!B.limit('teacher', 1)) return { t: B.pick(['O professor já está desconfiado da sua simpatia.', 'A professora já está desconfiada da sua simpatia.']), icon: '🤨' };
  const e = B.G.edu;
  const pf = B.chance(0.5), oP = pf ? 'a professora' : 'o professor', dP = pf ? 'da professora' : 'do professor';
  if (B.chance(0.6)) {
    e.grade = B.clamp(e.grade + B.rand(2, 6)); e.pop = B.clamp(e.pop - 3);
    return { t: B.freshPick ? B.freshPick('sc_puxa', [
      `Você levou uma maçã ${pf ? 'pra professora. Ela' : 'pro professor. Ele'} sorriu. A turma te chamou de puxa-saco.`,
      `Você se ofereceu pra apagar o quadro a semana inteira. Pr${pf ? 'a professora' : 'o professor'}, você virou um anjo; pra turma, ${B.g('um traidor', 'uma traidora')}.`,
      `Você riu de uma piada ${dP} que não tinha a menor graça. Ganhou simpatia e um apelido novo no recreio: puxa-saco.`,
      `Você elogiou ${pf ? 'o brinco da professora' : 'a gravata do professor'} na frente de todo mundo. Funcionou, e a turma nunca vai te deixar esquecer.`,
      `Você chegou mais cedo pra ajudar ${oP} a carregar o material. Ganhou um "muito bem" e um olhar torto da última fileira.`
    ]) : `Você levou uma maçã ${pf ? 'pra professora. Ela' : 'pro professor. Ele'} sorriu. A turma te chamou de puxa-saco.`, icon: '🍎', c: 'good' };
  }
  return { t: B.pick([`${B.cap(oP)} percebeu a bajulação e te deu mais lição de casa.`, `${B.cap(oP)} agradeceu o elogio e anunciou prova surpresa. Pra turma toda. Por sua causa.`]), icon: '📚', c: 'bad' };
};
S.skip = () => {
  if (!B.limit('skip', 2)) return { t: 'A coordenação já tem o telefone da sua casa na discagem rápida.', icon: '📞' };
  const e = B.G.edu;
  B.stat('hap', B.rand(3, 8));
  if (B.chance(0.35)) {
    e.grade = B.clamp(e.grade - 8); B.parents().forEach(p => B.bond(p, -8));
    return { t: 'A coordenação ligou pra sua casa. Você ficou de castigo sem celular.', icon: '📞', c: 'bad' };
  }
  e.grade = B.clamp(e.grade - 3); e.pop = B.clamp(e.pop + 3);
  return { t: B.pick(['Você matou aula e foi pra praça comer pastel.', 'Você pulou o muro e foi jogar bola.', 'Você passou a tarde no fliperama.']), icon: '🏃', c: 'good' };
};
S.dropout = async () => {
  if (!await UI().confirm('Largar a escola?', 'Sem Ensino Médio fica bem mais difícil arrumar emprego.', 'Largar', 'Melhor não', '🚪')) return null;
  const e = B.G.edu; e.stage = 'done'; B.setFlag('dropout');
  B.parents().forEach(p => B.bond(p, -15)); B.stat('hap', 5);
  return { t: 'Você largou a escola. ' + (B.npcs('mae').some(p => !p.away) ? 'Sua mãe chorou no banheiro.' : 'Alguém lá em casa chorou no banheiro.'), icon: '🚪', c: 'bad' };
};
S.askPrivate = () => {
  if (!B.limit('askpriv', 1)) return { t: B.osPais() + ' já disseram que vão pensar. (Não vão.)', icon: '🙄' };
  const ps = B.parents(); const bond = ps.reduce((s, p) => s + p.bond, 0) / (ps.length || 1);
  if (B.chance(bond / 120)) { const e = B.G.edu; e.private = true; e.school = S.schoolName(e.stage, true); return { t: `${B.osPais()} toparam! Você foi transferid${B.o()} para ${S.a(e.school)}.`, icon: '💎', c: 'good' }; }
  return { t: B.osPais() + ' riram e disseram "dinheiro não dá em árvore".', icon: '🌳' };
};
S.party = () => {
  if (!B.limit('party', 2)) return { t: 'Seu fígado pediu arrego.', icon: '🥴' };
  B.stat('hap', B.rand(4, 10)); B.G.edu.grade = B.clamp(B.G.edu.grade - B.rand(0, 4));
  const r = Math.random();
  if (r < 0.25) { const p = B.newNpc({ rel: 'amigo', age: B.age() + B.rand(-2, 2), bond: B.rand(50, 75) }); return { t: `Você fez amizade com ${B.name(p)} na festa.`, icon: '🍻', c: 'good' }; }
  if (r < 0.35) { B.stat('hea', -5); return { t: 'Você acordou no sofá de um desconhecido com um cone de trânsito na cabeça.', icon: '🚧', c: 'bad' }; }
  return { t: B.pick(['A festa foi épica. Ou pelo menos é o que dizem os stories.', 'Você dançou funk até o sol nascer.', 'Você ganhou o campeonato de beer pong da Atlética.']), icon: '🎉', c: 'good' };
};
S.research = () => {
  if (!B.limit('research', 1)) return { t: 'Você já está numa pesquisa.', icon: '🔬' };
  if (B.me().int < 55 && B.chance(0.5)) return { t: 'O orientador disse que você ainda não está pront' + B.o() + ' para a pesquisa.', icon: '🔬', c: 'bad' };
  B.money(B.price(4800)); B.stat('int', B.rand(2, 5)); B.G.edu.grade = B.clamp(B.G.edu.grade + 4); B.setFlag('research');
  return { t: 'Você entrou na iniciação científica e ganhou uma bolsa! Seu orientador responde e-mails a cada 40 dias.', icon: '🔬', c: 'good' };
};
S.exchange = () => {
  if (B.flag('exchange')) return { t: 'Você já fez intercâmbio. Pare de falar disso em toda conversa.', icon: '🌍' };
  const c = B.price(45000);
  if (!B.pay(c)) return { t: 'Você não tem ' + B.fmt(c) + ' para o intercâmbio.', icon: '💸', c: 'bad' };
  B.setFlag('exchange'); B.skill('ingles', B.rand(20, 35)); B.stat('hap', 12); B.stat('int', 4);
  const casa = (B.COUNTRIES[B.G.country] || {}).cities || [];
  return { t: `Você passou um semestre em ${B.pick(['Dublin', 'Toronto', 'Vancouver', 'Sydney', 'Londres', 'Auckland'].filter(x => !casa.includes(x)))}. Voltou falando português com sotaque gringo, sabe-se lá como.`, icon: '✈️', c: 'good' };
};
S.quitUni = async () => {
  if (!await UI().confirm('Trancar o curso?', 'Você vai sair sem diploma.', 'Trancar', 'Continuar estudando', '⏸️')) return null;
  const e = B.G.edu; e.stage = 'done'; e.cost = 0; e.year = 0;
  B.stat('hap', 3);
  return { t: 'Você trancou o curso. "Vou voltar ano que vem", disse você.', icon: '⏸️' };
};
S.eja = () => {
  const e = B.G.edu;
  if (!B.limit('eja', 1)) return null;
  if (B.chance(0.55 + (B.me().int - 50) / 150)) {
    e.level = Math.max(e.level, 2); e.degrees.push('Ensino Médio (EJA)'); e.stage = 'done';
    B.memory('Concluiu o supletivo', '📘');
    return { t: 'Você concluiu o supletivo! Diploma do Ensino Médio na mão. 🎓', icon: '📘', c: 'good big', confetti: true };
  }
  return { t: 'Você não passou no supletivo desta vez. Tente de novo ano que vem.', icon: '📘', c: 'bad' };
};
S.oab = async () => {
  if (!B.limit('oab', 1)) return { t: 'O exame só acontece uma vez por ano.', icon: '⚖️' };
  const r = await B.mini.quiz({ title: 'Exame da OAB', sub: 'Acerte pelo menos 4 de 6.', n: 6, lvl: [2, 3], time: 18 });
  if (r.correct + (B.me().int > 75 ? 1 : 0) >= 4) { B.setFlag('oab'); B.memory('Aprovad' + B.o() + ' na OAB', '⚖️'); return { t: 'Aprovad' + B.o() + ' na OAB! Agora você pode advogar.', icon: '⚖️', c: 'good', confetti: true }; }
  return { t: `Reprovad${B.o()} na OAB (${r.correct}/6). Faz parte.`, icon: '⚖️', c: 'bad' };
};

S.viewClubs = () => ({
  title: 'Atividades',
  items: [
    { note: 'Uma atividade por ano. Melhora habilidades e popularidade.' },
    ...[
      ['⚽', 'Time de futebol', 'futebol', 'Treinos às 6h da manhã'], ['🎸', 'Banda da escola', 'violao', 'Ensaios no porão'], ['🎤', 'Coral', 'canto', 'Afinação duvidosa'],
      ['🎭', 'Grupo de teatro', 'atuacao', 'Romeu e Julieta versão nordestina'], ['♟️', 'Clube de xadrez', 'xadrez', 'Silêncio absoluto'], ['🤖', 'Robótica', 'programacao', 'Robôs que quase funcionam'],
      ['💃', 'Dança', 'danca', 'Coreografia do festival'], ['🏊', 'Natação', 'natacao', 'Cloro no cabelo'], ['🥋', 'Judô', 'luta', 'Faixa branca com orgulho'],
      ['✏️', 'Clube de desenho', 'desenho', 'Mangás nas margens'], ['📰', 'Jornal da escola', 'escrita', 'Fofocas investigativas'], ['🗣️', 'Grêmio estudantil', null, 'Política estudantil']
    ].filter(([, n]) => !((n === 'Grêmio estudantil' && B.age() < 11) || (n === 'Jornal da escola' && B.age() < 9))).map(([i, n, sk, s]) => ({ icon: i, t: n, s, r: sk ? `${B.SKILLS[sk].name} ${B.skill(sk)}` : '', fn: () => UI().act(() => S.club(n, sk)) }))
  ]
});
S.club = (n, sk) => {
  if (!B.limit('club', 1)) return { t: 'Você já está em uma atividade este ano.', icon: '📅' };
  const e = B.G.edu;
  e.pop = B.clamp(e.pop + B.rand(2, 7)); B.stat('hap', B.rand(2, 6));
  if (sk) { const d = B.rand(6, 14); B.skill(sk, d); if (sk === 'futebol' || sk === 'natacao' || sk === 'luta' || sk === 'danca') B.stat('hea', 3); }
  else { B.setFlag('gremio'); B.G.flags.politicalXP = (B.G.flags.politicalXP || 0) + 5; }
  B.incFlag('clubs');
  return { t: `Você participou ${/^(Banda|Robótica|Dança|Natação)/.test(n) ? 'da' : 'do'} ${n.charAt(0).toLowerCase() + n.slice(1)} este ano.` + (sk ? ` ${B.SKILLS[sk].name}: ${B.skill(sk)}.` : ' Você aprendeu a discursar e a fazer promessas.'), icon: '🎯', c: 'good' };
};

S.viewUni = () => {
  const G = B.G, e = G.edu;
  const nota = G.yr.enem || (G.flags.k_enem_ano === G.year ? (G.yr.enem = G.flags.k_enem_nota) : null);
  return {
    title: 'Faculdade',
    items: [
      // morando fora: a prova é a de admissão da universidade pública local (sem ENEM, ProUni nem FIES)
      G.country !== 'BR' ? { icon: '📝', t: nota ? `Sua nota na prova de admissão: ${nota}` : 'Fazer a prova de admissão', s: nota ? 'Use para entrar numa universidade pública' : 'Quiz de 6 questões', hot: !nota, fn: nota ? null : () => UI().act(async () => { const n = await S.enem(); return { t: `Você tirou ${n} na prova de admissão!`, icon: '📝', c: n >= 700 ? 'good' : '', nolog: true }; }) } :
      { icon: '📝', t: nota ? `Sua nota no ENEM: ${nota}` : 'Fazer o ENEM deste ano', s: nota ? 'Use para entrar numa federal' : 'Quiz de 6 questões', hot: !nota, fn: nota ? null : () => UI().act(async () => { const n = await S.enem(); return { t: `Você tirou ${n} no ENEM!`, icon: '📝', c: n >= 700 ? 'good' : '', nolog: true }; }) }, // o S.enem já escreveu a nota no diário
      { h: 'Escolha um curso', r: 'corte · particular/ano' },
      ...B.MAJORS.map(m => ({ icon: m.icon, t: m.name, s: `${m.yrs} anos · corte ${S.cutoff(m)}`, r: B.fmt(B.price(m.cost)), fn: () => S.enroll(m, 'facul') }))
    ]
  };
};
S.viewTech = () => ({
  title: 'Cursos técnicos',
  items: [{ note: 'Rápidos e baratos (na rede pública, de graça, com prova de seleção). Abrem portas para empregos técnicos.' }, ...B.TECH.map(m => ({ icon: m.icon, t: m.name, s: B.anos(m.yrs), r: B.fmt(B.price(m.cost)) + '/ano', fn: () => S.enroll(m, 'tecnico') }))]
});
S.posLvl = () => (B.G.edu.level >= 5 ? 6 : 5);
S.posTitle = (lvl, m) => (lvl === 6 ? 'Doutorado em ' : 'Mestrado em ') + m.name;
// áreas em que ainda cabe uma pós: um título por área (nada de segundo doutorado em Administração com bolsa eterna)
S.posMajors = () => { const e = B.G.edu, lvl = S.posLvl(); return (e.majors || []).map(id => B.majorDef(id)).filter((m, i, a) => m && B.MAJORS.includes(m) && a.indexOf(m) === i && !(e.degrees || []).includes(S.posTitle(lvl, m))); };
S.viewPos = () => {
  const lvl = S.posLvl();
  return {
    title: lvl === 6 ? 'Doutorado' : 'Mestrado',
    items: [{ note: `Requer boa nota e inteligência. ${lvl === 6 ? '4' : '2'} anos com bolsa ${B.G.country !== 'BR' ? 'de pesquisa' : 'da Capes'} (que mal paga o aluguel).` },
    ...S.posMajors().map(m => ({ icon: m.icon, t: (lvl === 6 ? 'Doutorado em ' : 'Mestrado em ') + m.name, s: 'Bolsa de ' + B.fmt(B.price(lvl === 6 ? 37000 : 25000)) + '/ano', fn: () => UI().act(() => S.enrollPos(m, lvl)) }))]
  };
};
// formação militar em internato (escola/academia) ou engajado no quartel: curso só depois
const mlBusy = G => { const s = G.ml; return !!(s && s.st === 'ativo' && G.job && /^ml_/.test(G.job.id) && (s.esc > 0 || s.tr === 'eng')); };
const mlBusyTxt = G => G.ml.esc > 0
  ? 'Você está em formação militar, em regime de internato e tempo integral. A faculdade fica para depois da formatura.'
  : `Engajad${B.o()}, você vive em regime de quartel, em tempo integral. Curso, só depois da baixa (ou do concurso para sargento).`;
S.enrollPos = (m, lvl) => {
  const G = B.G, e = G.edu;
  if (mlBusy(G)) return { t: mlBusyTxt(G), icon: '🎒' };
  if ((e.degrees || []).includes(S.posTitle(lvl, m))) return { t: `Você já tem ${lvl === 6 ? 'doutorado' : 'mestrado'} em ${m.name}. Um título por área já basta para encher a paciência no almoço de família.`, icon: '📜' };
  if (G.me.int < (lvl === 6 ? 65 : 55) && B.chance(0.6)) return { t: 'Seu projeto de pesquisa foi recusado. O avaliador escreveu só "não".', icon: '📄', c: 'bad' };
  e.stage = 'pos'; e.posLevel = lvl; e.major = m.id; e.year = 0; e.public = true; e.cost = 0; e.school = S.schoolName('facul', false);
  if (G.job && !B.sys.career.isPartTime()) B.sys.career.quit(true);
  G.flags.posStipend = lvl === 6 ? 37000 : 25000;
  const q = `${lvl === 6 ? 'doutorado' : 'mestrado'} em ${m.name}`;
  return { t: B.freshPick('sc_pos', [`Você entrou no ${q}!`, `Você entrou no ${q}! Em casa, perguntaram quando você ia parar de estudar e começar a trabalhar.`, `Você entrou no ${q}. A orientação disse “vai ser tranquilo” e riu sem olhar para você.`, `Aprovação no ${q}! O tema tem quatro linhas e um dois-pontos no meio.`, `Você entrou no ${q}. A bolsa é curta, o prazo é curto e o título da pesquisa é comprido.`, `Você entrou no ${q}! Já ganhou uma mesa, uma luminária e uma impressora que só obedece a uma pessoa.`]), icon: '📜', c: 'good' };
};
// técnico: Instituto Federal e ETEC são públicos e gratuitos; os pagos são SENAI, SENAC e afins
S.techName = pub => {
  const G = B.G, c = G.city;
  if (G.country !== 'BR') return pub ? `Escola Técnica Pública de ${c}` : `Instituto Politécnico Bobo de ${c}`;
  return pub ? B.pick([`Instituto Federal de ${c}`, `ETEC Bobo de ${c}`]) : `${B.pick(['SENAI', 'SENAC', 'Escola Técnica Bobo'])} de ${c}`;
};
S.enroll = async (m, kind) => {
  const G = B.G, e = G.edu, UIx = UI(), fora = G.country !== 'BR';
  if (G.me.age < 17) return UIx.info('Calma!', `Você ainda é muito ${B.g('novo', 'nova')} para isso.`);
  if (['facul', 'tecnico', 'pos'].includes(e.stage)) return UIx.info('Já estudando', 'Termine (ou tranque) o curso atual primeiro.');
  if (mlBusy(G)) return UIx.info(G.ml.esc > 0 ? 'Regime de internato' : 'Vida de quartel', mlBusyTxt(G), '🎒');
  if (kind !== 'pos' && (e.majors || []).includes(m.id)) return UIx.info(B.g('Já formado', 'Já formada'), `Você já tem diploma de ${m.name}. Que tal uma pós ou um curso novo?`);
  const cost = B.price(m.cost);
  const opts = [];
  let falta = '';
  // técnico público (Instituto Federal, ETEC) é de graça, mas tem prova de seleção
  if (kind === 'tecnico' && !G.yr.tecSel) opts.push({ t: fora ? 'Escola técnica pública (grátis, com prova de seleção)' : 'Instituto Federal ou ETEC (grátis, com prova de seleção)', k: 'pubt' });
  if (kind === 'facul') {
    const nota = G.yr.enem || (G.flags.k_enem_ano === G.year ? (G.yr.enem = G.flags.k_enem_nota) : null);
    if (!nota) {
      const go = fora ? await UIx.confirm('Prova de admissão', 'Para entrar na universidade pública daqui, você precisa passar na prova de admissão deste ano. Fazer agora?', 'Fazer a prova', 'Só particular', '📝')
        : await UIx.confirm('Precisa do ENEM', 'Para entrar numa universidade federal, você precisa da nota do ENEM deste ano. Fazer agora?', 'Fazer ENEM', 'Só particular', '📝');
      if (go) await S.enem();
    }
    const n2 = G.yr.enem || (G.flags.k_enem_ano === G.year ? G.flags.k_enem_nota : 0) || 0;
    const pubN = fora ? 'Universidade pública' : 'Federal';
    if (n2 >= S.cutoff(m)) opts.push({ t: `${pubN} (grátis) — passou com ${n2}!`, k: 'pub' });
    else if (n2) falta = `Sua nota (${n2}) não alcançou o corte ${fora ? 'da universidade pública' : 'da federal'} (${S.cutoff(m)}). `;
    // ProUni, como o FIES, é para quem ainda não tem diploma de graduação
    if (!fora && n2 >= 600 && ['pobre', 'media'].includes(G.cls) && !temGraduacao(G)) opts.push({ t: 'Particular com bolsa ProUni', k: 'prouni' });
  }
  const fam = famPays();
  if (fam > cost * 3 && G.me.age < 26) opts.push({ t: `Particular — pais pagam (${B.fmt(cost)}/ano)`, k: 'pais' });
  if (G.money >= cost) opts.push({ t: `Particular — eu pago (${B.fmt(cost)}/ano)`, k: 'eu' });
  if (S.fiesOk(G)) opts.push({ t: fora ? 'Particular com empréstimo estudantil' : `Particular com FIES (empréstimo)`, k: 'fies' });
  else falta += `${fora ? 'Empréstimo estudantil' : 'FIES'}: não dá, porque ${S.fiesWhy(G)}. `;
  opts.push({ t: 'Cancelar', k: 'no' });
  const i = await UIx.modal({ icon: m.icon, title: m.name, text: `Duração: ${B.anos(m.yrs)}. ${falta}Como você quer estudar?`, choices: opts.map(o => ({ t: o.t, cls: o.k === 'pub' ? 'good' : '' })) });
  const k = opts[i] && opts[i].k;
  if (!k || k === 'no' || k === 'x') return;
  if (k === 'pubt' && !B.chance(B.clamp(0.4 + (G.me.int - 50) / 120 + ((e.grade || 50) - 50) / 250, 0.15, 0.9))) {
    G.yr.tecSel = 1;
    await UIx.info('Lista de espera', 'Muita gente pra pouca vaga: no processo seletivo você ficou na lista de espera, e a lista não andou. Ano que vem tem edital novo (ou dá pra ir de particular).', '📝');
    return;
  }
  if (k === 'pais') {
    const ps = B.parents(); const bond = ps.reduce((s, p) => s + p.bond, 0) / (ps.length || 1);
    if (!B.chance(0.3 + bond / 100)) { await UIx.info('Pedido negado', 'Seus pais disseram que você precisa se virar. Tente o FIES.', '🙅'); return; }
  }
  e.stage = kind; e.major = m.id; e.year = 0; e.cost = m.cost;
  e.public = k === 'pub' || k === 'pubt'; e.scholar = k === 'prouni'; e.payer = e.public || k === 'prouni' ? null : k;
  e.school = kind === 'tecnico' ? S.techName(e.public) : S.schoolName('facul', !e.public);
  e.grade = B.clamp(Math.round(50 + (G.me.int - 50) / 2));
  B.log(`Você começou ${kind === 'tecnico' ? 'o curso de' : 'a faculdade de'} ${m.name} ${S.na(e.school)}!${B.freshPick('sc_comeco', ['', ' No primeiro dia, você assistiu à aula da sala errada, até o fim, e gostou.', ' Todo mundo se apresentou, e você decorou um nome: o seu.', ' A lista de leitura tem mais páginas que a sua vida até aqui.', ' Um veterano explicou onde fica o café bom. Foi a aula mais útil da semana.', ' Você comprou um caderno novo e escreveu bonito até a primeira prova.', ' Na carteirinha, você saiu de olho fechado. Vale até o fim do curso.'])}`, 'good big');
  B.memory((kind === 'tecnico' ? 'Começou o curso de ' : 'Começou a faculdade de ') + m.name, m.icon);
  B.stat('hap', 8); B.confetti(60);
  UIx.close();
  UIx.render();
  B.save();
};
})();
