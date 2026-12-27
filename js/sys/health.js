/* BoboLife — saúde: doenças, médicos (SUS e particular), plano, cirurgias, terapia */
'use strict';
(function () {
const B = window.B;
const H = B.sys.health = {};
const UI = () => B.ui;

const RISK = [
  // id, idade min, max, chance base/ano
  ['gripe', 0, 120, 0.12], ['resfriado', 0, 120, 0.1], ['catapora', 1, 12, 0.08], ['caxumba', 2, 14, 0.03], ['piolho', 4, 12, 0.08], ['conjuntivite', 3, 60, 0.03],
  ['acne', 12, 20, 0.2], ['miopia', 7, 30, 0.04], ['asma', 2, 30, 0.01], ['enxaqueca', 14, 70, 0.025], ['gastrite', 18, 80, 0.03], ['dengue', 5, 90, 0.025],
  ['ansiedade', 14, 80, 0.02], ['depressao', 14, 90, 0.015], ['insonia', 20, 90, 0.02], ['apendicite', 8, 40, 0.008], ['pedrarim', 25, 80, 0.01],
  ['hernia', 30, 80, 0.012], ['colesterol', 35, 90, 0.03], ['hipertensao', 40, 100, 0.035], ['diabetes', 45, 100, 0.02], ['calvicie', 22, 60, 0.04],
  ['cancer', 40, 120, 0.004], ['artrite', 55, 120, 0.035], ['osteoporose', 60, 120, 0.03], ['catarata', 62, 120, 0.04], ['alzheimer', 68, 120, 0.012],
  ['parkinson', 62, 120, 0.008], ['pneumonia', 65, 120, 0.025], ['tuberculose', 18, 90, 0.003], ['chule', 12, 70, 0.01]
];

// quantos anos depois da cura a doença pode voltar (99 = não volta: já teve caxumba, já operou a catarata)
const VOLTA = { apendicite: 99, caxumba: 99, catapora: 99, catarata: 99, calvicie: 99, hipertensao: 8, hernia: 8, colesterol: 5, dengue: 4, depressao: 4, ansiedade: 4, enxaqueca: 4, gastrite: 4, pedrarim: 4, insonia: 3, conjuntivite: 12 };

// doenças leves (sem diagnóstico formal no diário): frases variadas, sorteadas sem repetir na vida
const LEVE = {
  gripe: () => [`Você pegou uma gripe daquelas: três dias de cama, chá com mel e ${B.G.prison ? 'cobertor fino dobrado em três' : B.age() < 18 ? 'novela da tarde com a família' : B.G.job && !B.G.job.custom ? 'atestado amassado no bolso' : 'novela da tarde no sofá'}.`, 'Gripe forte: você passou uma semana espirrando em sequências de sete, como quem conta.', 'A gripe que estava rodando a cidade chegou em você. Você perdeu o paladar e a dignidade, nessa ordem.', 'Gripe: febre, cobertor no calor de 30 graus e uma canja que resolveu mais que o remédio.', 'Você ficou gripad' + B.o() + ' e descobriu que o lenço de papel acaba sempre na hora errada.', B.age() < 5 ? 'Gripe: o seu nariz virou uma torneira, e a família inteira aprendeu a dormir em turnos.' : 'Uma gripe te derrubou por quatro dias. No quinto, você jurou que nunca mais sairia de cabelo molhado. Mentira.'],
  resfriado: () => ['Um resfriado chato: nariz entupido de um lado só, que trocava de lado quando você deitava.', 'Você passou uma semana resfriad' + B.o() + ', falando "bom dia" com voz de taquara rachada.', 'Resfriado de troca de estação: espirro, coriza e uma caixa de lenço que virou sua melhor amiga.', B.G.prison ? 'O resfriado passou de cela em cela, na ordem dos números. Chegou à sua numa quarta.' : 'Você pegou um resfriado no ar-condicionado e passou o resto do mês culpando o ar-condicionado.', 'Nariz vermelho, garganta arranhando: o resfriado anual chegou, pontual como boleto.']
};
// quem leva a criança ao médico: só quem está presente (pai que sumiu não leva)
const levou = () => { const ps = B.parents().filter(p => !p.away && !B.outraCasa(p)); if (ps.length > 1) return 'Seus pais'; if (ps.length) return ps[0].rel === 'mae' ? 'Sua mãe' : 'Seu pai'; const av = B.npcs('avo'); return av.length ? (av.some(p => p.g === 'f') ? 'Sua avó' : 'Seu avô') : ''; };
// menor de idade: consulta e tratamento saem do bolso dos pais presentes (dinheiro de NPC em reais da época dele)
const npcAgora = p => (p.money || 0) * ((B.G.cpi || 1) / (p.cpiAt || 1));
const paisPagam = cost => {
  const ps = B.parents().filter(p => !p.away && npcAgora(p) > 0).sort((x, y) => npcAgora(y) - npcAgora(x));
  if (ps.reduce((s, p) => s + npcAgora(p), 0) < cost) return false;
  let left = cost;
  for (const p of ps) { const take = Math.min(npcAgora(p), left); B.npcCash(p, -take); left -= take; if (left <= 0) break; }
  return true;
};
const payCare = cost => (!cost ? true : B.age() < 18 ? paisPagam(cost) : B.pay(cost));
const semGrana = (cost, o) => (B.age() < 18 ? `${B.cap(B.quemCria('não tem', 'não têm'))} ${B.fmt(cost)} para ${o}. Por enquanto, fica o atendimento ${B.G.country === 'BR' ? 'do SUS' : 'público'}.` : null);
H.payCare = payCare;
const fora = () => B.G.country !== 'BR'; // morando fora: rede pública local, sem SUS nem CAPS

// a frase da cura muda de uma doença para outra ('catarata' fica fixa: saude2.js procura esse texto)
const CURAS = ['Você se recuperou de #.', 'Alta médica: você está livre de #.', 'Exame limpo: nem sinal de #.', 'Página virada: você se curou de #.'];
const curou = def => (def.name === 'catarata' ? CURAS[0] : ['terapia', 'rehab'].includes(def.cure) ? B.pick([CURAS[0], CURAS[3]]) : B.freshPick('cura', CURAS)).replace('#', def.name);
// linha da cura: doença que passa sozinha ou com remédio, sem risco, é cor no diário enxuto; o resto sai sempre
const cura = (def, yrs, t, c) => {
  if (B.enxuto() && !def.lethal && !def.chronic && (def.hit || 0) <= 5 && ['auto', 'med'].includes(def.cure) && yrs <= 2) B.cor({ k: 'cura', p: 2, fn: () => ({ t, c }) });
  else B.log(t, c);
};

const apend = () => { B.stat('hea', -B.rand(4, 10)); B.log('Você teve uma crise de apendicite e foi operad' + B.o() + ' às pressas no pronto-socorro. Sobreviveu!', 'good'); };

B.on('year', G => {
  const a = G.me.age, me = G.me;
  // doenças existentes
  for (const d of G.dis.slice()) {
    const def = B.DISEASES[d.id]; if (!def) { B.cure(d.id); continue; }
    d.yrs++;
    // pronto-socorro do SUS resolve as emergências
    if (d.id === 'apendicite' && B.chance(0.88)) { B.cure(d.id); apend(); continue; }
    if (d.id === 'pedrarim' && B.chance(0.5)) { B.cure(d.id); B.log(B.freshPick('pedra_rim', ['Você expeliu a pedra no rim. A pior dor da sua vida, mas acabou.', 'A pedra no rim saiu. Tinha três milímetros. Você esperava, no mínimo, um paralelepípedo.', 'Você expeliu a pedra no rim e quis mostrar para alguém. A plateia dispensou.', 'Acabou: a pedra no rim saiu. O médico mandou beber mais água. Você já estava com o copo na mão.', 'Você expeliu a pedra no rim. Uma senhora que teve cinco filhos ouviu o relato até o fim e não disse nada.']), 'good'); continue; }
    let hit = def.hit;
    if (G.flags.plan) hit = Math.round(hit * 0.8);
    if (d.treated) hit = Math.round(hit * 0.5);
    if (def.chronic && d.yrs > 1) hit = Math.round(hit * 0.5);
    if (hit) B.stat('hea', -B.rand(0, hit));
    if (def.hap) B.stat('hap', Math.round(def.hap / 2));
    if (def.int) B.stat('int', def.int);
    if (def.look && d.yrs === 1) B.stat('look', def.look);
    // curas espontâneas: pais levam a criança ao médico, adultos se automedicam
    const pc = d.id === 'calvicie' ? 0 : ['piolho', 'catapora', 'caxumba', 'conjuntivite', 'dengue'].includes(d.id) ? 1 : { auto: 0.75, med: a < 18 ? 0.7 : 0.3, terapia: a < 18 ? 0.35 : 0.15, rehab: 0.06, cirurgia: a < 18 ? 0.5 : 0.05 }[def.cure] || 0;
    // gripe e resfriado passam sem linha no diário (eram dezenas de "você se recuperou" iguais por vida)
    // no diário enxuto, a cura de doença leve é cor: a linha que conta é a do diagnóstico
    if (pc && B.chance(pc)) { B.cure(d.id); if ((def.hit > 0 || def.look) && !LEVE[d.id]) cura(def, d.yrs, a < 18 && def.cure !== 'auto' && levou() ? `${levou()} ${levou() === 'Seus pais' ? 'te levaram' : 'te levou'} ao médico e você se curou de ${def.name}.` : curou(def), 'good'); continue; }
    if (def.lethal && !d.treated && B.chance(def.lethal * (1 + d.yrs * 0.5))) { B.die(def.name); return; }
    if (d.id === 'acne' && a > 20) B.cure('acne');
  }
  // novas doenças
  const pand = G.flags.w_pandemia === G.year;
  if (pand && B.chance(0.45)) B.disease('bobovirus');
  let mult = (me.hea < 30 ? 1.5 : me.hea < 55 ? 1.2 : me.hea > 85 ? 0.7 : 1) * (B.trait('saudavel') ? 0.7 : 1);
  let n = 0;
  const cap = pand ? 2 : 1;
  for (const [id, mn, mx, p] of B.shuffle(RISK)) {
    if (n >= cap) break;
    if (a < mn || a > mx || B.hasDisease(id)) continue;
    if (id === 'catapora' && G.flags.hadCatapora) continue;
    if (G.dh && G.dh[id] != null && G.year - G.dh[id] < (VOLTA[id] || 1)) continue;
    if (id === 'calvicie' && me.g === 'f') continue;
    if (id === 'miopia' && G.sd && G.sd.oc) continue; // já usa óculos: o grau muda na consulta (saude2.js), não vira diagnóstico novo
    let pp = p * mult;
    if ((id === 'depressao' || id === 'ansiedade') && me.hap < 30) pp *= 4;
    if (id === 'osteoporose' && me.g === 'f') pp *= 1.8;
    if (id === 'diabetes' && G.flags.junk) pp *= 2;
    if (id === 'dengue' && G.country !== 'BR') pp *= B.sys.travel && B.sys.travel.frio && B.sys.travel.frio(G) ? 0 : 0.2; // mosquito não mora na neve
    if (B.chance(pp)) {
      if (LEVE[id]) { // gripe e resfriado: pegam sem o "diagnosticado" de sempre; uma frase variada no máximo a cada 3 anos
        n++;
        const fala = G.year - (G.flags.hl_leve || -99) >= 3;
        // no diário enxuto, ou a linha aparece ou a gripe não acontece (nada de humor caindo sem motivo)
        if (fala || !B.enxuto()) B.cor({ k: 'leve', p: 1, fn: () => {
          G.dis.push({ id, yrs: 0 }); B.stat('hap', -B.rand(1, 4));
          if (fala) { G.flags.hl_leve = G.year; B.log(B.freshPick('hl_' + id, LEVE[id]()), 'bad'); }
        } });
      } else if (id === 'apendicite' && B.chance(0.88)) { n++; (G.dh || (G.dh = {}))[id] = G.year; apend(); // apêndice não espera o ano que vem
      } else if (B.disease(id)) { n++; if (id === 'catapora') G.flags.hadCatapora = true; }
    }
  }
  // plano de saúde
  if (G.flags.plan) { const c = B.price(H.planCost()); if (G.money >= c) B.money(-c); else { G.flags.plan = false; B.log('Seu plano de saúde foi cancelado por falta de pagamento.', 'bad'); } }
}, 20);

H.planCost = () => { const a = B.age(); return a < 30 ? 3600 : a < 50 ? 7200 : a < 65 ? 14000 : 26000; };

// ---------- telas ----------
H.view = () => {
  const G = B.G, me = G.me;
  const items = [];
  items.push({ html: `<div class="meters" style="margin-top:8px"><div class="meter"><span>Saúde</span><span class="tr"><i style="width:${me.hea}%;background:${UI().barColor(me.hea)}"></i></span><span>${me.hea}%</span></div></div>` });
  if (G.dis.length) {
    items.push({ h: 'Suas doenças' });
    G.dis.forEach(d => { const def = B.DISEASES[d.id]; if (def) items.push({ icon: def.icon, t: B.cap(def.name), s: `${B.anos(d.yrs)} · ${({ auto: 'passa sozinha (ou com remédio)', med: 'tratável com remédio', cirurgia: 'precisa de cirurgia', terapia: 'tratável com terapia', rehab: 'precisa de reabilitação', none: 'crônica, sem cura' })[def.cure]}${d.treated ? ' · em tratamento' : ''}`, go: true, fn: () => UI().act(() => H.treat(d.id)) }); });
  } else items.push({ note: '✅ Nenhuma doença diagnosticada. Por enquanto.' });
  items.push({ h: 'Cuidados' });
  items.push(fora() ? { icon: '🏥', t: 'Consulta no hospital público', s: 'Sem custo · fila de espera', fn: () => UI().act(() => H.checkup(false)) } : { icon: '🏥', t: 'Consulta no posto de saúde (SUS)', s: 'Grátis · fila de 4 horas', fn: () => UI().act(() => H.checkup(false)) });
  items.push({ icon: '👨‍⚕️', t: 'Consulta particular', s: B.fmt(B.price(450)) + (me.age < 18 ? ' · ' + B.quemCria('paga', 'pagam') : ''), fn: () => UI().act(() => H.checkup(true)) });
  // plano: a 1ª anuidade é paga na assinatura; nome sujo não passa na análise
  if (me.age >= 18) items.push({ icon: '🩺', t: G.flags.plan ? 'Cancelar plano de saúde' : 'Assinar plano de saúde', s: `${B.fmt(B.price(H.planCost()))}/ano · melhora tratamentos`, fn: () => UI().act(() => {
    if (G.flags.plan) { G.flags.plan = false; return { t: 'Você cancelou o plano de saúde.', icon: '🩺' }; }
    if (G.flags.serasa) return { t: 'O plano recusou a adesão: nome no Serabobo não passa na análise de crédito. Por enquanto, é o SUS.', icon: '🩺' };
    const c = B.price(H.planCost()); if (!B.pay(c)) return { t: `A primeira anuidade do plano é ${B.fmt(c)}, paga na assinatura. Não deu.`, icon: '💸' };
    G.flags.plan = true; return { t: `Você assinou o plano de saúde Bobo Saúde Premium e pagou a primeira anuidade (${B.fmt(c)}).`, icon: '🩺' }; }) });
  if (me.age >= 12) items.push({ icon: '🛋️', t: 'Terapia', s: B.fmt(B.price(4000)) + '/ano · felicidade e saúde mental' + (me.age < 18 ? ' · ' + B.quemCria('paga', 'pagam') : ''), fn: () => UI().act(H.therapy) });
  items.push({ icon: '🌿', t: 'Ir à benzedeira', s: 'Grátis · arruda e fé', fn: () => UI().act(H.benzedeira) });
  items.push({ icon: '🍵', t: 'Chá de boldo da vó', s: 'Cura tudo (dizem)', fn: () => UI().act(H.tea) });
  if (me.age >= 18) items.push({ icon: '🩸', t: 'Doar sangue', s: 'Karma em dobro', fn: () => UI().act(H.blood) });
  if (me.age >= 18) items.push({ h: 'Estética' }, { icon: '💉', t: 'Cirurgia plástica', s: 'Aparência ↑ (com riscos)', go: true, fn: () => UI().push(H.viewPlastic) });
  return { title: 'Saúde', items };
};
H.checkup = priv => {
  const G = B.G;
  if (!B.limit('checkup', 2)) return { t: 'O médico disse que você está virando hipocondríac' + B.o() + '.', icon: '🙄' };
  if (priv && !payCare(B.price(450))) return { t: semGrana(B.price(450), 'a consulta particular') || 'Sem dinheiro para a consulta.', icon: '💸', c: 'bad' };
  B.stat('hea', B.rand(1, priv ? 6 : 3));
  if (!G.dis.length) return { t: B.pick([`O médico disse que você está ótim${B.o()} e mandou beber mais água.`, `Exames normais! O médico recomendou "${B.age() < 13 ? 'menos tela, mais quintal' : 'menos sal, mais caminhada'}".`, 'Tudo certo. O médico olhou mais para o computador do que para você.']), icon: '👨‍⚕️', c: 'good' };
  const easy = G.dis.filter(d => ['auto', 'med'].includes(B.DISEASES[d.id]?.cure));
  if (easy.length && B.chance(priv ? 0.85 : 0.5)) { const d = B.pick(easy); B.cure(d.id); return { t: `O médico acertou o remédio e você se curou de ${B.DISEASES[d.id].name}!`, icon: '💊', c: 'good' }; }
  if (B.age() < 13) return { t: B.freshPick('hl_checkup_k', ['A pediatra apertou a sua barriga em quatro lugares e perguntou qual doía. Você escolheu o terceiro, por educação.', 'O pediatra pediu um exame de sangue. Você negociou dois adesivos e um pirulito, e fechou negócio.', 'A pediatra ouviu o seu peito e deixou você ouvir o dela. Repouso, sopa e volta em um mês.', 'O pediatra receitou um xarope. Vem com copinho, e disseram que tem gosto de morango. Não tem.']), icon: '📋' };
  const dr = B.chance(0.5) ? `A doutora ${B.pick(['Marisa', 'Celeste', 'Telma', 'Rosângela'])}` : `O doutor ${B.pick(['Ivo', 'Haroldo', 'Quirino', 'Wilson'])}`;
  return { t: B.freshPick('hl_checkup', [
    'O médico passou uns exames e mandou voltar daqui a 6 meses.',
    `${dr} pediu exame de sangue, de urina e "um de imagem, por garantia". O resultado sai em 40 dias úteis.`,
    `${dr} ouviu seus sintomas, digitou muito e disse "vamos acompanhar". Você saiu com uma pilha de exames e nenhuma resposta.`,
    `${dr} receitou repouso, água e menos celular antes de dormir. Das três coisas, você vai fazer uma.`,
    `${dr} disse que "pode ser várias coisas" e pediu pra você voltar se piorar. Você vai voltar quando piorar.`,
    `A consulta durou sete minutos, cinco deles na sala de espera do consultório. ${dr} mandou repetir os exames do ano passado.`
  ]), icon: '📋' };
};
H.treat = async id => {
  const G = B.G, def = B.DISEASES[id];
  const d = G.dis.find(x => x.id === id); if (!d) return null;
  const plan = G.flags.plan;
  const opts = [];
  const pub = fora(); // morando fora: rede pública local
  if (def.cure === 'med' || def.cure === 'auto') opts.push({ t: pub ? 'Rede pública — remédios' : 'SUS — remédios grátis', p: 0.55, c: 0 }, { t: 'Médico particular', p: 0.88, c: plan ? 0 : 1200 });
  if (def.cure === 'cirurgia') opts.push({ t: pub ? 'Cirurgia no hospital público (fila longa)' : 'Cirurgia pelo SUS (fila longa)', p: 0.35, c: 0, risk: 0.04 }, { t: 'Cirurgia particular', p: 0.9, c: plan ? 3000 : (id === 'cancer' ? 180000 : 35000), risk: id === 'cancer' ? 0.08 : 0.02 });
  if (def.cure === 'terapia') opts.push({ t: pub ? 'Psicólogo da rede pública' : 'Psicólogo do SUS (CAPS)', p: 0.35, c: 0 }, { t: 'Psicólogo particular', p: 0.6, c: 6000 }, { t: 'Psiquiatra + terapia', p: 0.8, c: plan ? 4000 : 12000 });
  if (def.cure === 'rehab') opts.push({ t: 'Grupo de apoio (grátis)', p: 0.3, c: 0 }, { t: 'Clínica de reabilitação', p: 0.7, c: 45000 });
  if (def.cure === 'none') opts.push({ t: pub ? 'Rede pública — acompanhamento' : 'SUS — acompanhamento no posto', p: 0, c: 0, ctrl: 1 }, { t: 'Tratamento particular', p: 0, c: plan ? 0 : 3000, ctrl: 3 });
  if (id === 'cancer') opts.push({ t: 'Quimioterapia', p: 0.55, c: plan ? 5000 : 90000 });
  opts.push({ t: B.age() < 14 ? 'Agora não' : 'Deixar pra lá' });
  const i = await UI().modal({ icon: def.icon, title: B.cap(def.name), text: `Como você quer tratar?${plan ? ' (Plano de saúde cobre parte)' : ''}${B.age() < 18 ? ' (' + B.cap(B.quemCria('paga', 'pagam')) + '.)' : ''}`, choices: opts.map(o => ({ t: o.t + (o.c ? ' · ' + B.fmt(B.price(o.c)) : o.p != null ? ' · grátis' : '') })) });
  const o = opts[i]; if (!o || o.p == null) return null;
  if (!B.limit('treat_' + id, 1)) return { t: 'Você já tentou tratar isso este ano. Aguarde.', icon: '⏳' };
  const cost = B.price(o.c);
  if (cost && !payCare(cost)) return { t: semGrana(cost, 'esse tratamento') || `O tratamento custa ${B.fmt(cost)}. Você não tem.`, icon: '💸', c: 'bad' };
  if (o.ctrl) { d.treated = true; B.stat('hea', o.ctrl); return { t: `Você começou o tratamento contínuo para ${def.name}. ${o.ctrl === 1 ? (pub ? 'O hospital da cidade marcou os retornos e entregou os remédios.' : 'O posto marcou os retornos e entregou os remédios de graça.') : 'O médico atendeu na hora marcada, que é quase um sintoma novo.'} Os sintomas diminuíram.`, icon: '💊', c: 'good' }; }
  if (o.risk && B.chance(o.risk)) { B.die('complicações na cirurgia'); return { t: 'Houve complicações graves na cirurgia...', icon: '🕯️', c: 'bad big' }; }
  if (B.chance(o.p)) { B.cure(id); B.stat('hea', B.rand(3, 10)); B.stat('hap', 5); if (id === 'cancer') { B.memory('Venceu o câncer', '🎗️'); B.setFlag('beatCancer'); } return { t: `O tratamento funcionou! Você está curad${B.o()} de ${def.name}.`, icon: '✅', c: 'good' + (id === 'cancer' ? ' big' : '') }; }
  d.treated = true;
  return { t: `O tratamento ainda não resolveu, mas os sintomas melhoraram um pouco.`, icon: '🩹' };
};
H.therapy = () => {
  if (!B.limit('therapy', 1)) return { t: 'Você já fez terapia este ano.', icon: '🛋️' };
  const c = B.price(4000); if (!payCare(c)) return { t: semGrana(c, 'a terapia') || 'Terapia custa ' + B.fmt(c) + '/ano.', icon: '💸', c: 'bad' };
  B.stat('hap', B.rand(6, 14));
  const m = B.G.dis.find(d => ['terapia'].includes(B.DISEASES[d.id]?.cure));
  if (m && B.chance(0.45)) { B.cure(m.id); return { t: `A terapia te ajudou a superar ${B.DISEASES[m.id].name}. 💚`, icon: '🛋️', c: 'good' }; }
  return { t: B.pick(['Você descobriu que a culpa é da sua mãe. Como sempre.', 'Você chorou, riu e saiu mais leve.', 'O psicólogo disse "e como você se sente com isso?" 47 vezes. Ajudou.']), icon: '🛋️', c: 'good' };
};
H.benzedeira = () => {
  if (!B.limit('benze', 1)) return { t: 'A benzedeira disse que já fez o que pôde.', icon: '🌿' };
  B.stat('hap', 3);
  if (B.G.dis.length && B.chance(0.12)) { const d = B.pick(B.G.dis); B.cure(d.id); return { t: `A benzedeira rezou com um galho de arruda e... você se curou de ${B.DISEASES[d.id].name}?! Milagre.`, icon: '🌿', c: 'good' }; }
  return { t: 'A benzedeira disse que é "olho gordo" e mandou usar fita do Senhor do Bonfim.', icon: '🌿' };
};
H.tea = () => {
  if (!B.limit('tea', 1)) return null;
  B.stat('hea', B.rand(0, 3));
  return { t: B.pick(['O chá de boldo era tão amargo que você esqueceu da dor.', 'Sua vó fez chá de boldo e um sermão de brinde.', 'Você tomou o chá. O fígado agradeceu.']), icon: '🍵', c: 'good' };
};
H.blood = () => {
  if (!B.limit('blood', 1)) return { t: 'Só pode doar de novo daqui a uns meses.', icon: '🩸' };
  if (B.G.me.hea < 40) return { t: 'Você foi recusad' + B.o() + ' na triagem. Cuide da saúde primeiro.', icon: '🩸' };
  B.stat('karma', 6); B.stat('hap', 3); B.incFlag('bloodDonations');
  return { t: 'Você doou sangue e ganhou um suco e um biscoito. ' + B.g('Herói anônimo', 'Heroína anônima') + '!', icon: '🩸', c: 'good' };
};
const PLASTIC = [['👃', 'Rinoplastia (nariz)', 18000, 6], ['🫦', 'Preenchimento labial', 3500, 3], ['💆', 'Harmonização facial', 12000, 5], ['💉', 'Botox', 2000, 2], ['🏋️', 'Lipoaspiração', 25000, 7], ['🍑', 'Prótese de silicone', 20000, 6], ['👨‍🦲', 'Transplante capilar', 30000, 6], ['👀', 'Blefaroplastia (pálpebras)', 12000, 4], ['🦷', 'Lentes de contato dental', 25000, 5]];
H.viewPlastic = () => ({ title: 'Cirurgia plástica', items: [{ note: 'Com cirurgião renomado, a chance de dar errado é de 6%. Na clínica baratinha, 30%.' }, ...PLASTIC.map(([i, n, c, g]) => ({ icon: i, t: n, s: `Aparência +${g}–${g * 2}`, r: B.fmt(B.price(c)), fn: () => UI().act(() => H.plastic(n, c, g)) }))] });
H.plastic = async (n, c, g) => {
  if (!B.limit('plastic', 1)) return { t: 'O cirurgião exige um ano de recuperação entre procedimentos.', icon: '🩺' };
  const cheap = await UI().modal({ icon: '💉', title: n, text: 'Que tipo de clínica?', choices: [{ t: 'Cirurgião renomado · ' + B.fmt(B.price(c)) }, { t: 'Clínica "baratinha" do Bobogram · ' + B.fmt(B.price(c * 0.3)) }, { t: 'Cancelar' }] });
  if (cheap == null || cheap === 2) return null;
  const cost = B.price(cheap === 1 ? c * 0.3 : c);
  if (!B.pay(cost)) return { t: 'Sem dinheiro para o procedimento.', icon: '💸', c: 'bad' };
  B.incFlag('plastic');
  if (n.includes('capilar')) B.cure('calvicie');
  const risk = cheap === 1 ? 0.3 : 0.06;
  if (B.chance(risk)) { B.stat('look', -B.rand(8, 20)); B.stat('hap', -10); if (B.chance(0.04)) { B.die('complicações em cirurgia plástica'); return { t: 'Houve complicações fatais.', c: 'bad big', icon: '🕯️' }; } return { t: `O procedimento (${n.toLowerCase()}) deu errado. Você ficou parecendo um personagem de desenho animado.`, icon: '😱', c: 'bad' }; }
  B.stat('look', B.rand(g, g * 2)); B.stat('hap', 6);
  return { t: `${n}: sucesso! Você está se achando no espelho.`, icon: '✨', c: 'good' };
};
})();
