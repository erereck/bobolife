/* BoboLife — pacote Vida Escolar 2: creche, fundamental, médio, técnico, faculdade e pós-graduação (prefixo sc_) */
'use strict';
(function () {
const B = window.B;

// =====================================================================
// UTILIDADES DO PACOTE
// =====================================================================
const E = () => B.G.edu;
const S = (k, d) => B.stat(k, d);
const ok = t => ({ t, c: 'good' });
const ruim = t => ({ t, c: 'bad' });
const one = a => (a && a.length ? B.pick(a) : null);
const sorte = () => (B.trait('sortudo') ? 0.12 : 0) - (B.trait('azarado') ? 0.12 : 0);
const L = p => B.chance(B.clamp(p + sorte(), 0.03, 0.97));
const int = () => B.me().int ?? 50;
const nt = () => E().grade ?? 50;
const pv = () => E().pop ?? 50;
// testes de sorte temperados por atributos
const cabeca = (b = 0) => L(0.45 + b + (int() - 50) / 110 + (nt() - 50) / 220 + (B.trait('genio') ? 0.15 : 0) + (B.trait('esforcado') ? 0.08 : 0) - (B.trait('preguicoso') ? 0.08 : 0));
const estudo = (b = 0) => L(0.45 + b + (nt() - 50) / 100 + (int() - 50) / 250 + (B.trait('esforcado') ? 0.1 : 0) - (B.trait('preguicoso') ? 0.1 : 0) - (B.trait('ansioso') ? 0.04 : 0));
const charme = (b = 0.45) => L(b + (pv() - 50) / 150 + (B.trait('carismatico') ? 0.18 : 0) - (B.trait('timido') ? 0.15 : 0) + ((B.me().look ?? 50) - 50) / 300);
const corpo = (b = 0.45) => L(b + (B.trait('atleta') ? 0.2 : 0) + ((B.me().hea ?? 60) - 60) / 200);
const malandro = (b = 0.4) => L(b + (B.trait('malandro') ? 0.18 : 0) + (B.trait('encrenqueiro') ? 0.05 : 0) - (B.trait('timido') ? 0.06 : 0));
// escola
const nota = d => { const e = E(); e.grade = B.clamp(Math.round((e.grade ?? 50) + d)); return e.grade; };
const pop = d => { const e = E(); e.pop = B.clamp(Math.round((e.pop ?? 50) + d)); return e.pop; };
const polXP = d => { B.G.flags.politicalXP = (B.G.flags.politicalXP || 0) + d; };
// pessoas
const paisBond = d => B.parents().forEach(p => { if (!p.away) B.bond(p, d); });
const par = () => one(B.parents().filter(p => !p.away));
// mãe ausente (p.away) não aparece na plateia nem na cozinha: só quem está presente
const mae = () => one(B.npcs('mae').filter(p => !p.away));
const amigo = () => one(B.friends());
const bff = () => one(B.npcs('melhoramigo')) || amigo();
const rel = p => B.relName(p).toLowerCase();
const seu = p => (p.g === 'f' ? 'sua ' : 'seu ') + rel(p);
const Seu = p => B.cap(seu(p));
const dSeu = p => (p.g === 'f' ? 'da sua ' : 'do seu ') + rel(p);
const cg = () => B.pick(['m', 'f']);
const nomeX = g => B.freshName(g, B.G.country);
const da = g => (g === 'f' ? 'da' : 'do');
const novo = (r, o = {}) => B.newNpc(Object.assign({ rel: r, age: Math.max(3, B.age() + B.rand(-1, 1)), g: cg(), bond: 55 }, o));
const amizade = (g, first) => novo('amigo', { g, first, bond: B.rand(58, 72) });
// dinheiro
const reais = x => B.fmt(B.price(x));
const ganha = x => { const v = B.price(x); B.money(v); return B.fmt(v); };
const paisPagam = x => {
  const v = B.price(x);
  const p = B.parents().filter(q => !q.away && (q.money || 0) >= v).sort((a, b) => b.money - a.money)[0];
  if (!p) return false;
  p.money -= v; return true;
};
const famTem = x => B.parents().some(q => !q.away && (q.money || 0) >= B.price(x));
// professores
const PROFS = [['Dona Cida', 'f'], ['Professor Juvenal', 'm'], ['Tia Marlene', 'f'], ['Professora Kátia', 'f'], ['Seu Valdemar', 'm'], ['Professor Ricardão', 'm'], ['Professora Iolanda', 'f'], ['Tio Jailson', 'm'], ['Professora Rosângela', 'f'], ['Professor Edivaldo', 'm'], ['Professora Cleonice', 'f'], ['Professor Wellington', 'm']];
const PROFS_U = [['Prof. Dr. Anselmo', 'm'], ['Profa. Dra. Beatriz', 'f'], ['Prof. Dr. Clóvis', 'm'], ['Profa. Dra. Heloísa', 'f'], ['Prof. Dr. Ubiratan', 'm'], ['Profa. Dra. Marisa', 'f'], ['Prof. Dr. Teodoro', 'm'], ['Profa. Dra. Leonor', 'f']];
const prof = (u = false) => { const [n, g] = B.pick(u ? PROFS_U : PROFS); return { n, g }; };
const pEle = pf => (pf.g === 'f' ? 'ela' : 'ele');
const pDele = pf => (pf.g === 'f' ? 'dela' : 'dele');
const oProf = pf => (pf.g === 'f' ? 'a professora' : 'o professor');
const orient = pf => (pf.g === 'f' ? 'sua orientadora' : 'seu orientador');
// etapas
const em = (...ss) => G => ss.includes(G.edu.stage);
const fundI = G => G.edu.stage === 'fund' && (G.edu.year || 0) <= 4;
const fundII = G => G.edu.stage === 'fund' && (G.edu.year || 0) >= 5;
const mdef = () => B.majorDef(E().major);
const curso = () => { const m = mdef(); return m ? m.name : 'seu curso'; };
const anosCurso = G => { const e = G.edu; if (e.stage === 'pos') return e.posLevel === 6 ? 4 : 2; const m = B.majorDef(e.major); return m ? m.yrs : 4; };
const ultimoAno = G => (G.edu.year || 0) >= anosCurso(G) - 1;
const isMajor = (...ids) => ids.includes(E().major);
const exatas = () => isMajor('engenharia', 'computacao', 'matematica', 'fisica', 'economia', 'arquitetura', 'aviacao', 'contabilidade', 'agronomia');
const saude = () => isMajor('medicina', 'enfermagem', 'odontologia', 'veterinaria', 'farmacia', 'biologia', 'nutricao', 'edfisica', 'psicologia');
const disciplina = () => exatas() ? 'Cálculo I' : saude() ? 'Anatomia' : isMajor('direito') ? 'Introdução ao Estudo do Direito' : isMajor('quimica') ? 'Química Geral' : isMajor('letras', 'jornalismo', 'historia', 'filosofia') ? 'Teoria Literária' : 'Estatística';
const escolaNa = () => { const s = E().school; return s && B.sys.school && B.sys.school.na ? B.sys.school.na(s) : 'na escola'; };
const artPais = k => ({ BR: 'o ', US: 'os ', AR: 'a ', JP: 'o ', IT: 'a ', FR: 'a ', DE: 'a ', ES: 'a ', MX: 'o ', GB: 'o ', CA: 'o ', KR: 'a ', AU: 'a ' })[k] || '';
const formou = (G, lv) => { const g = G.flags.sc_grad; return !!g && g.y === G.year && g.lv === lv; };

// detecta formaturas (o school.js gradua no hook de ano 30; aqui, logo depois, guardamos o ano)
B.on('newLife', G => { G.flags.sc_lv = G.edu.level || 0; }, 60);
B.on('year', G => {
  const f = G.flags, lv = G.edu.level || 0;
  if (f.sc_lv == null) { f.sc_lv = lv; return; }
  if (lv > f.sc_lv) {
    const last = (G.edu.degrees || [])[(G.edu.degrees || []).length - 1] || '';
    f.sc_grad = { y: G.year, lv, eja: /EJA/.test(last) };
  }
  f.sc_lv = lv;
}, 31);

// =====================================================================
// CRECHE (3–5)
// =====================================================================

B.ev({
  id: 'sc_creche_mordida', min: 3, max: 5, p: 0.12, icon: '🦷', title: (G, c) => (c && c.g === 'f' ? 'A coleguinha que morde' : 'O coleguinha que morde'),
  cond: em('creche'),
  setup: () => { const g = cg(); return { g, n: nomeX(g) }; },
  text: (G, c) => `${c.n} anda mordendo a turma inteira. Hoje ${c.g === 'f' ? 'ela' : 'ele'} está olhando pro seu braço com cara de quem viu ${B.G.country === 'BR' ? 'um pão de queijo' : 'um pãozinho quente'}.`,
  choices: [
    { t: 'Oferecer seu biscoito no lugar', fx: (G, c) => {
      if (L(0.6)) { amizade(c.g, c.n); S('hap', 4); S('karma', 2); return ok(`${c.n} trocou seu braço pelo biscoito e virou ${c.g === 'f' ? 'sua amiga inseparável' : 'seu amigo inseparável'}. A tia chamou isso de diplomacia.`); }
      S('hea', -1); S('hap', -3); return ruim(`${c.n} comeu o biscoito E mordeu seu braço. Primeiro o biscoito.`); } },
    { t: 'Contar pra tia', fx: () => { S('karma', 1); return 'A tia fez uma roda de conversa sobre "dentinho é pra comer, não pra morder". A turma inteira prometeu. Durou até o lanche.'; } },
    { t: 'Morder de volta', fx: (G, c) => { S('hap', -2); paisBond(-1); return ruim(`Vocês foram parar no cantinho do pensamento. ${c.n} pensou. Você pensou. O bilhete foi para as duas casas, com as mesmas palavras e os nomes trocados.`); } }
  ]
});

B.ev({
  id: 'sc_creche_soneca', min: 3, max: 5, p: 0.14, icon: '😴', title: 'Hora da soneca',
  cond: em('creche'),
  fx: () => { S('hap', 2); return B.pick([
    'Na hora da soneca você fingiu dormir tão bem que roncou de mentira. A tia te deu nota dez em atuação.',
    'Você dormiu na soneca e acordou com a marca do colchonete na bochecha até a hora da saída.',
    `Você passou a soneca inteira contando as manchas do teto. Eram 47. Você ficou ${B.g('orgulhoso', 'orgulhosa')}.`,
    'Você acordou todo mundo na soneca perguntando, bem alto, se já era amanhã.'
  ]); }
});

B.ev({
  id: 'sc_lancheira', min: 3, max: 9, p: 0.08, icon: '🍱', title: 'Lancheira trocada',
  cond: G => G.edu.stage === 'creche' || fundI(G),
  setup: () => B.pick([
    { d: 'sushi com hashi de treinamento', bom: 0.6 },
    { d: 'salada de quinoa e um bilhete escrito "coma tudo, meu amor"', bom: 0.25 },
    { d: 'pão com mortadela dobrado em quatro e um suco de saquinho', bom: 0.85 },
    { d: 'um ovo cozido, sem sal e sem explicação', bom: 0.2 },
    { d: 'três bolachas recheadas e uma maçã que claramente nunca seria comida', bom: 0.9 }
  ]),
  text: (G, c) => `Na hora do lanche você abriu a lancheira e... não era a sua. Dentro tinha ${c.d}. Do outro lado da sala, alguém está comendo o SEU lanche.`,
  choices: [
    { t: 'Comer assim mesmo', fx: (G, c) => {
      if (B.chance(c.bom)) { S('hap', 4); return ok('Você comeu tudo e adorou. Agora quer trocar de lancheira toda semana, por "acidente".'); }
      S('hap', -2); return 'Você comeu fazendo careta e passou a tarde pensando no seu lanche perdido. Do outro lado da sala, alguém fazia a mesma careta com o seu.'; } },
    { t: 'Ir atrás do seu lanche', fx: () => {
      if (charme(0.5)) { S('hap', 3); return ok('Você atravessou a sala, negociou como gente grande e recuperou seu lanche com só uma mordida faltando. O formato da mordida você ainda lembra.'); }
      S('hap', -2); return 'Quando você chegou, só sobrou o guardanapo. O dono da outra lancheira ainda agradeceu.'; } },
    { t: 'Propor dividir tudo com o dono', fx: () => { S('hap', 4); S('karma', 2);
      if (L(0.55)) { const n = amizade(cg()); return ok(`Vocês fizeram um piquenique misturado e inventaram o "lanche fusão". ${B.first(n)} ${B.gp(n, 'virou seu amigo', 'virou sua amiga')}.`); }
      return 'Vocês dividiram tudo, mas o dono da lancheira só queria a parte boa. Você ficou com a casca do pão e com a palavra dele de que amanhã seria diferente.'; } }
  ]
});

B.ev({
  id: 'sc_creche_mascote', min: 3, max: 5, p: 0.1, icon: '🐹', title: 'O mascote da turma',
  cond: em('creche'),
  setup: () => ({ n: B.pick(['Bolinha', 'Pipoca', 'Sr. Bigodes', 'Paçoca', 'Rajado']) }),
  text: (G, c) => `É a sua vez de levar ${c.n}, o hamster da turma, para passar o fim de semana em casa. Tem até um caderninho para registrar a "viagem".`,
  choices: [
    { t: 'Levar e cuidar com carinho', fx: (G, c) => {
      if (L(0.75)) { S('hap', 4); return ok(`${c.n} comeu, correu na rodinha e posou para fotos. Seu caderninho ganhou desenho, adesivo e elogio da tia.`); }
      S('hap', 1); return `${c.n} fugiu da gaiola e foi encontrado no sábado dentro de uma pantufa. Ninguém se machucou, mas o caderninho ganhou uma página bem dramática.`; } },
    { t: 'Inventar aventuras no caderninho', fx: (G, c) => { B.skill('escrita', 2); S('hap', 3); B.setFlag('lt_mascote', B.G.year); return `Segundo o seu caderninho, ${c.n} foi à praia, andou de avião e conheceu um astronauta. A tia ficou impressionada com a imaginação (e com o hamster bronzeado).`; } },
    { t: 'Passar a vez pro colega', fx: () => { S('hap', -1); return 'Você passou a vez. E ficou o fim de semana inteiro pensando no que o hamster estaria fazendo sem você.'; } }
  ]
});

B.ev({
  id: 'sc_creche_brinquedo', min: 3, max: 5, p: 0.1, icon: '🧸', title: 'Dia do brinquedo',
  cond: em('creche'),
  text: 'Sexta-feira é dia do brinquedo! Cada criança pode levar um brinquedo de casa. O que você leva?',
  choices: [
    { t: 'Meu brinquedo favorito', fx: () => {
      if (L(0.6)) { S('hap', 4); return ok('Seu brinquedo fez o maior sucesso e voltou inteirinho pra casa. Que alívio.'); }
      S('hap', -4); return ruim('Um coleguinha arrancou o braço do seu boneco. O braço voltou para casa no seu bolso e está numa gaveta, esperando cola.'); } },
    { t: 'A tampa da panela de pressão', fx: () => { S('hap', 3); paisBond(-1); return 'Os coleguinhas acharam que era um disco voador e brincaram a manhã inteira. Em casa, passaram a semana procurando a tampa.'; } },
    { t: 'Nada, vou brincar com o dos outros', fx: () => {
      if (charme(0.5)) { S('hap', 3); return ok('Você circulou pela sala e brincou com tudo. Na saída, três crianças achavam que o brinquedo delas era seu.'); }
      S('hap', 1); return 'Ninguém quis emprestar. Você brincou com uma tampinha de garrafa e, no fim da manhã, tinha fila para a tampinha.'; } }
  ]
});

B.ev({
  id: 'sc_creche_tinta', min: 3, max: 5, p: 0.12, icon: '🎨', title: 'Pintura a dedo',
  cond: em('creche'),
  fx: () => { S('hap', 2); return B.pick([
    'Aula de pintura a dedo: você pintou a folha, a mesa, a bochecha da colega e a camiseta nova. Arte total.',
    'Você desenhou sua família. Todo mundo ficou com seis braços e um sorriso enorme. A obra foi direto pra porta da geladeira.',
    'A tia pediu um desenho do que você quer ser quando crescer. Você desenhou um dinossauro astronauta. Coerente.',
    'Você ganhou uma estrelinha na testa por ajudar a guardar os lápis de cor. Ela ficou lá até a hora do banho.'
  ]); }
});

B.ev({
  id: 'sc_creche_formatura', min: 5, max: 6, p: 0.4, icon: '🧑‍🎓', title: 'Formatura do ABC',
  cond: em('creche'),
  text: 'Formatura da creche! Beca de TNT, capelo de cartolina e uma música ensaiada nos últimos três meses. As famílias lotaram o salão com os celulares erguidos.',
  choices: [
    { t: 'Cantar a música com tudo', fx: () => { S('hap', 5); paisBond(4);
      if (L(0.5)) return ok('Você cantou alto, desafinado e com coreografia própria. O vídeo rodou todos os grupos da família.');
      return 'Você cantou uma música completamente diferente da das outras crianças. Na segunda estrofe, metade da turma já tinha passado para a sua.'; } },
    { t: 'Acenar pra família o tempo todo', fx: () => { paisBond(6); S('hap', 3); return 'Você acenou do começo ao fim e esqueceu de cantar. No vídeo, todas as crianças cantam e uma limpa um vidro que não existe.'; } },
    { t: 'Chorar porque o capelo caiu', fx: () => { S('hap', 2); return 'O capelo caiu, você chorou, a plateia fez "ownnn" e você ganhou um picolé. No bis, dois colegas derrubaram o capelo também.'; } }
  ]
});

// =====================================================================
// ENSINO FUNDAMENTAL (6–15)
// =====================================================================

B.ev({
  id: 'sc_primeiro_dia', min: 6, max: 8, p: 0.45, icon: '🎒', title: 'Mochila de rodinhas',
  cond: G => G.edu.stage === 'fund' && (G.edu.year || 0) === 0,
  setup: () => ({ p: par() }),
  text: () => `Primeiro dia de aula ${escolaNa()}. Uniforme novo, estojo com 48 lápis de cor e uma mochila de rodinhas que faz mais barulho que trator.`,
  choices: [
    { t: 'Entrar sem olhar pra trás', fx: (G, c) => { S('hap', 3); pop(2); return `Você entrou na sala sem nem dar tchau. ${c.p ? Seu(c.p) + ' chorou no portão' : 'Sua família chorou no portão'}. Você nem viu.`; } },
    { t: () => `Chorar agarrad${B.o()} no portão`, fx: () => { paisBond(3); S('hap', -1); return 'Você se agarrou no portão como se fosse um bote salva-vidas. Na saída, se agarrou no portão de novo, para não ir embora.'; } },
    { t: 'Fazer amizade com quem senta do lado', fx: () => {
      if (charme(0.55)) { const n = amizade(cg()); S('hap', 4); return ok(`Você ofereceu um lápis de cor e ganhou ${B.gp(n, 'um amigo', 'uma amiga')}: ${B.first(n)}.`); }
      return 'Você ofereceu um lápis e a criança do lado começou a chorar. Você ofereceu outro, de outra cor, e ela chorou mais. Depois ficou com os dois.'; } }
  ]
});

B.ev({
  id: 'sc_salsicha', min: 6, max: 12, p: 0.08, icon: '🌭', title: 'Dia da salsicha',
  cond: em('fund'),
  text: 'O boato correu pelos corredores: hoje a merenda é cachorro-quente com salsicha ao molho. A fila já dá a volta no pátio.',
  choices: [
    { t: 'Repetir até a tia proibir', fx: () => { S('hap', 4);
      if (L(0.72)) return ok('Você repetiu três vezes e só parou porque a tia da cantina disse "chega, criatura" e tirou a panela do seu campo de visão.');
      S('hea', -2); return ruim(`Na quarta salsicha sua barriga pediu demissão. Você passou a Educação Física sentad${B.o()} no banco.`); } },
    { t: 'Trocar a salsicha por figurinhas', fx: () => {
      if (malandro(0.5)) { pop(2); S('hap', 3); return ok('Você trocou uma salsicha por cinco figurinhas e uma figurinha holográfica rara. O mercado do recreio te respeita.'); }
      S('hap', -2); return 'Você trocou sua salsicha por uma figurinha repetida. Ficou sem lanche e sem dignidade.'; } },
    { t: 'Elogiar a tia da merenda', fx: () => { S('karma', 2);
      if (L(0.65)) { S('hap', 3); return ok('A tia da merenda sorriu e te deu uma salsicha extra, escondida no pão. Você contou para um amigo. Na quinta, tinha doze crianças elogiando o cabelo dela.'); }
      return 'A tia agradeceu, mas a fila não andou mais rápido. Na sua vez, a salsicha tinha acabado. Ela te deu a concha para lamber, em consideração.'; } }
  ]
});

B.ev({
  id: 'sc_zoologico', min: 6, max: 12, p: 0.07, icon: '🦒', title: 'Excursão ao zoológico',
  cond: G => em('fund')(G) && G.evDone.k_excursao == null, // uma excursão de escola por infância (k_excursao, kids.js)
  text: 'Excursão ao zoológico! A professora contou as crianças cinco vezes antes de descer do ônibus. Na frente da jaula, um macaco está te encarando fixamente.',
  choices: [
    { t: 'Imitar o macaco', fx: () => {
      if (L(0.5)) { pop(4); S('hap', 5); return ok('Você imitou o macaco, o macaco imitou você. Virou um espetáculo. Até o tratador riu.'); }
      pop(-3); S('hap', -2); return ruim('O macaco se ofendeu e jogou uma casca de banana na sua testa. A turma inteira viu. Você virou "Bananinha" por uma semana.'); } },
    { t: 'Ler todas as plaquinhas', fx: () => { S('int', 3); nota(2); return 'Você descobriu que a girafa dorme só duas horas por dia e repetiu isso pra todo mundo no ônibus. Duas vezes.'; } },
    { t: 'Tirar foto com a lhama', fx: () => {
      if (L(0.5)) { S('hap', 4); return ok('A lhama posou como modelo profissional. A melhor foto da excursão.'); }
      pop(2); return 'A lhama cuspiu bem na hora da foto. A foto ficou lendária; o seu casaco, nem tanto.'; } }
  ]
});

B.ev({
  id: 'sc_vulcao_1', min: 10, max: 15, p: 0.08, icon: '🌋', title: 'O vulcão do 6º ano',
  cond: G => fundII(G) && G.evDone.rv_vulcao == null,
  text: 'A professora de Ciências pediu um vulcão de bicarbonato para a feira da escola. Seu grupo já tem a argila, o corante e uma confiança totalmente injustificada.',
  choices: [
    { t: 'Seguir a receita certinho', fx: () => { S('int', 2);
      if (cabeca(0.05)) { nota(5); B.setFlag('sc_vulcao_ok'); return ok('A erupção foi perfeita, com espuma vermelha escorrendo na hora certa. O vulcão foi escolhido para a feira regional!'); }
      nota(1); return 'O vulcão borbulhou timidamente, como um refrigerante esquecido aberto. Nota de esforço.'; } },
    { t: 'Dobrar o vinagre', fx: () => {
      if (L(0.4)) { nota(4); pop(5); B.setFlag('sc_vulcao_ok'); return ok('A erupção chegou no teto. A turma gritou, a diretora gritou e os jurados escolheram o vulcão para a feira regional.'); }
      pop(3); nota(-2); return ruim('O vulcão explodiu antes da hora e pintou de vermelho o jaleco da professora. Você vai ouvir sobre isso até o 9º ano.'); } },
    { t: 'Adicionar detergente para fazer "lava"', fx: () => {
      if (L(0.55)) { nota(3); S('hap', 3); return 'A espuma ficou linda e cheirosa. Não era bem uma lava, era mais um banho de espuma vulcânico.'; }
      S('hap', -2); return 'Saiu tanta espuma que o vulcão sumiu dentro dela. O jurado perguntou se era um projeto sobre nuvens, e vocês disseram que sim.'; } }
  ]
});

B.ev({
  id: 'sc_vulcao_2', min: 10, max: 17, p: 0.6, icon: '🏆', title: 'Feira regional de ciências',
  cond: G => !!G.flags.sc_vulcao_ok && B.inSchool(),
  text: 'Feira regional de ciências! Seu vulcão está numa mesa entre um robô de um colégio particular e uma maquete da usina hidrelétrica feita com palito de sorvete.',
  choices: [
    { t: 'Explicar a química com segurança', fx: () => { S('int', 3);
      if (cabeca(0.05)) { nota(6); pop(5); S('hap', 8); B.memory('1º lugar na feira regional de ciências', '🌋'); return ok('Você explicou a reação ácido-base sem gaguejar. Primeiro lugar! O robô do colégio particular ficou com cara de "erro 404".'); }
      nota(2); return 'Você explicou direitinho e ficou em quarto lugar. Perdeu pro robô, mas o robô não sabia o que era bicarbonato.'; } },
    { t: 'Transformar a explicação em teatro', fx: () => { B.skill('atuacao', 3);
      if (charme(0.45)) { pop(7); S('hap', 6); return ok('Você se fantasiou de vulcão e narrou a erupção. Prêmio do júri popular e uma plateia em lágrimas de rir.'); }
      pop(2); return 'A fantasia de vulcão era quente demais e você suou mais que o vulcão. Mas a plateia adorou.'; } },
    { t: 'Turbinar o vulcão com luz de LED', sub: 'uns trocados', fx: () => {
      if (!B.pay(B.price(40)) && !paisPagam(40)) return 'Ninguém tinha dinheiro pro LED. Você pintou o vulcão com caneta marca-texto. Brilhou um pouquinho.';
      if (L(0.5)) { nota(4); pop(4); return ok('O vulcão de LED brilhou no escuro e roubou a cena. Segundo lugar e muitas fotos.'); }
      return 'O LED queimou na hora da erupção e soltou uma fumacinha. Os jurados acharam que era parte do efeito. Você deixou acharem.'; } }
  ]
});

B.ev({
  id: 'sc_quadrilha_par', min: 6, max: 14, p: 0.07, icon: '🤠', title: 'O par da quadrilha',
  cond: G => G.edu.stage === 'fund' && G.country === 'BR',
  setup: () => { const g = cg(); return { g, n: nomeX(g), d: B.pick(['pisa no pé de todo mundo', 'só fala de dinossauro', 'nunca dançou na vida', 'é a criança mais competitiva da escola']) }; },
  text: (G, c) => `A professora sorteou os pares da quadrilha e você caiu com ${c.n}, que ${c.d}. A festa junina é no sábado.`,
  choices: [
    { t: 'Ensaiar todo dia no recreio', fx: (G, c) => { B.skill('danca', 3);
      if (L(0.6)) { S('hap', 4); pop(3); return ok(`Vocês ensaiaram tanto que no "anarriê" arrancaram aplausos. ${c.n} virou ${c.g === 'f' ? 'sua grande parceira' : 'seu grande parceiro'} de dança.`); }
      return 'Vocês ensaiaram muito, mas na hora H a sanfona desafinou e todo mundo foi pro lado errado. ' + B.gpar(c, 'Vocês dois', 'Vocês duas') + ' foram para o certo, e por isso apareceram na foto fora da roda.'; } },
    { t: 'Trocar de par escondido', fx: () => {
      if (malandro(0.45)) { S('hap', 2); return 'Você trocou de par com um colega em troca de duas paçocas. A professora percebeu, mas fingiu que não viu.'; }
      pop(-3); return ruim('A professora percebeu a troca e dançou ela mesma com você, na frente da escola inteira.'); } },
    { t: 'Fingir dor no pé', fx: () => {
      if (L(0.4)) { S('hap', 2); return 'Você mancou tão bem que passou a festa na barraca de pipoca. Na segunda-feira mancou do outro pé, e a professora anotou.'; }
      S('hap', -2); return ruim('Seu "pé machucado" foi visto correndo atrás do quentão de criança. Você dançou a quadrilha inteira, de castigo.'); } }
  ]
});

B.ev({
  id: 'sc_dia_maes_palco', min: 6, max: 10, p: 0.07, icon: '🌷', title: 'Homenagem no pátio',
  cond: fundI,
  setup: () => { const p = mae() || par() || one(B.npcs('avo').filter(x => !x.away)); return p ? { p } : null; },
  text: (G, c) => `A escola preparou uma apresentação de dança para o ${c.p.rel === 'mae' ? 'Dia das Mães' : 'Dia da Família'}. Você está na primeira fila e ${seu(c.p)} está na plateia, gravando desde antes de começar.`,
  choices: [
    { t: 'Dançar a coreografia certinha', fx: (G, c) => { B.bond(c.p, 6); B.skill('danca', 2); return ok(`Você não errou um passo. ${Seu(c.p)} chorou tanto que precisou de um lenço emprestado.`); } },
    { t: 'Esquecer tudo e improvisar', fx: (G, c) => {
      if (charme(0.5)) { B.bond(c.p, 5); pop(3); return ok('Você esqueceu a coreografia e inventou uma dança nova. Metade da turma te seguiu. Foi o momento mais aplaudido da tarde.'); }
      B.bond(c.p, 3); return 'Você travou no meio do palco e ficou acenando. A plateia acenou de volta. A música acabou antes de você.'; } },
    { t: 'Correr pro colo no meio da música', fx: (G, c) => { B.bond(c.p, 8); S('hap', 3); return `No meio da música você desceu do palco e correu pro colo ${dSeu(c.p)}. A professora desistiu e a plateia aplaudiu de pé.`; } }
  ]
});

B.ev({
  id: 'sc_figurinhas_confisco', min: 6, max: 13, p: 0.06, icon: '🃏', title: 'Figurinhas confiscadas',
  cond: em('fund'),
  text: 'A diretora proibiu o bafo depois que três crianças ficaram com a mão vermelha. Agora uma caixa cheia de figurinhas confiscadas, inclusive as suas, mora na gaveta da diretoria.',
  choices: [
    { t: 'Resgatar da gaveta no recreio', fx: () => {
      if (malandro(0.4)) { pop(6); S('hap', 5); return ok(`Missão cumprida: você recuperou suas figurinhas e as de mais seis colegas. ${B.g('Herói', 'Heroína')} do recreio.`); }
      nota(-2); paisBond(-2); return ruim('A diretora abriu a porta no exato momento. Você passou o recreio organizando o almoxarifado.'); } },
    { t: 'Negociar com a diretora', fx: () => {
      if (charme(0.35) || cabeca(-0.1)) { pop(3); S('int', 2); return ok('Você propôs um "campeonato oficial de figurinhas, com regras". A diretora devolveu tudo e te pediu para organizar. Política de alto nível.'); }
      B.setFlag('lt_figconf', B.G.year); return 'A diretora ouviu com paciência e disse que as figurinhas voltam "no fim do ano". Que ano, ela não disse.'; } },
    { t: 'Abrir um banco de figurinhas', fx: () => {
      if (L(0.5)) { const v = ganha(20); return ok(`Você passou a guardar figurinhas dos colegas "em segurança", cobrando uma bala por semana. Lucro do semestre: ${v}. Primeiro banco do recreio.`); }
      S('hap', -2); return `Seu banco quebrou quando o principal cliente pediu tudo de volta no mesmo dia. Você ofereceu pagar em chiclete, a prazo.`; } }
  ]
});

B.ev({
  id: 'sc_piolho_surto', min: 6, max: 10, p: 0.05, icon: '🪮', title: 'Bilhete do piolho',
  cond: G => fundI(G) && !B.hasDisease('piolho'),
  text: 'Chegou bilhete na agenda: "Prezados responsáveis, identificamos casos de pediculose na turma." Sua cabeça começou a coçar no exato momento em que você leu.',
  choices: [
    { t: () => B.npcs('avo').some(p => p.g === 'f') ? 'Pente fino e vinagre da vó' : 'Pente fino e vinagre', fx: () => {
      if (L(0.75)) { S('hap', -1); return 'Uma hora de pente fino e nenhum piolho. Você passou a semana cheirando a salada, e ninguém comentou, o que foi pior.'; }
      B.disease('piolho'); return 'Mesmo com o vinagre, eles chegaram. A guerra durou duas semanas. O último foi achado num sábado e mostrado para as visitas.'; } },
    { t: 'Cortar o cabelo bem curtinho', fx: () => { S('look', -2); S('hap', -1); return 'Cabelo curtinho, cabeça fresca, zero piolho. Você ficou parecendo um kiwi. A turma inteira passou a mão para conferir.'; } },
    { t: 'Esconder a coceira', fx: () => {
      if (L(0.35)) return 'Você se coçou discretamente por uma semana e... era só psicológico. Ufa.';
      B.disease('piolho'); pop(-3); return ruim('Você se coçou tanto que a professora percebeu. Bilhete na agenda, pente fino em casa e a turma sabendo de tudo.'); } }
  ]
});

B.ev({
  id: 'sc_soletrando', min: 7, max: 12, p: 0.07, icon: '🔤', title: 'Soletrando',
  cond: em('fund'),
  setup: () => ({ w: B.pick(['paralelepípedo', 'excepcional', 'otorrinolaringologista', 'idiossincrasia', 'ascensorista', 'mexerica', 'exceção', 'beneficente']) }),
  text: (G, c) => `Final do soletrando da escola! A palavra é "${c.w}". O ginásio está em silêncio. Até a tia da cantina parou de fritar pastel.`,
  choices: [
    { t: 'Soletrar com calma, letra por letra', fx: (G, c) => {
      if (cabeca(0)) { nota(5); pop(5); S('hap', 6); S('int', 2); return ok(`Você soletrou "${c.w}" sem errar uma letra. Campe${B.g('ão', 'ã')} do soletrando! Ganhou um dicionário maior que a sua mochila.`); }
      nota(1); S('hap', -3); return `Você travou entre o "s" e o "c" e escolheu errado. Vice-campe${B.g('ão', 'ã')}. Você ainda acha que o seu jeito é mais bonito.`; } },
    { t: 'Pedir a palavra numa frase', fx: (G, c) => {
      if (cabeca(0.08)) { nota(5); pop(4); S('hap', 6); return ok(`A jurada disse: "${c.w}, como em: esta palavra é ${c.w}". Não ajudou em nada, mas você ganhou tempo e acertou. Campe${B.g('ão', 'ã')}!`); }
      S('hap', -2); return 'A frase da jurada era tão confusa que você soletrou outra palavra. A plateia aplaudiu a ousadia.'; } },
    { t: 'Soletrar cantando', fx: () => {
      if (charme(0.4)) { pop(6); S('hap', 5); return ok(`Você soletrou em ritmo de pagode. Errou duas letras, mas ganhou o prêmio de mais animad${B.o()} e o ginásio cantou junto.`); }
      pop(2); return `Você cantou, a plateia riu e a jurada não. Eliminad${B.o()} com estilo.`; } }
  ]
});

B.ev({
  id: 'sc_substituto', min: 6, max: 15, p: 0.07, icon: '🧑‍🏫', title: (G, c) => (c && c.sub && c.sub.g === 'f' ? 'Aula com substituta' : 'Aula com substituto'),
  cond: em('fund'),
  setup: () => ({ pf: prof(), sub: prof() }),
  text: (G, c) => `${c.pf.n} faltou e a escola mandou ${c.sub.g === 'f' ? 'uma professora substituta' : 'um professor substituto'} que não sabe o nome de ninguém. A turma já combinou de trocar todos os nomes na chamada.`,
  choices: [
    { t: 'Entrar na troca de nomes', fx: () => {
      if (malandro(0.5)) { pop(5); S('hap', 4); return ok('Você respondeu a chamada como "Josefina" e ninguém percebeu. A turma chorou de rir em silêncio por 50 minutos.'); }
      nota(-3); paisBond(-1); return ruim('Deu errado: a lista de chamada tinha foto. A turma inteira ganhou uma redação de 30 linhas sobre honestidade.'); } },
    { t: (G, c) => `Ajudar ${c.sub.g === 'f' ? 'a substituta' : 'o substituto'}`, fx: (G, c) => { S('karma', 3); nota(2); pop(-2); return `Você ajudou com a chamada e com o projetor. ${B.cap(pEle(c.sub))} te agradeceu e disse que você vai longe. A turma te chamou de puxa-saco por uma semana.`; } },
    { t: 'Aproveitar pra cochilar', fx: () => {
      if (L(0.5)) { S('hap', 2); return 'Você dormiu a aula inteira e acordou com a marca do caderno na testa. O professor passou o resto da aula falando mais baixo.'; }
      nota(-2); pop(1); return 'Te acordaram com uma pergunta sobre a matéria. Você respondeu "presente". Risada geral.'; } }
  ]
});

B.ev({
  id: 'sc_clube_amigos', min: 7, max: 11, p: 0.07, icon: '🏰', title: 'O clube dos melhores amigos',
  cond: em('fund'),
  setup: () => ({ a: amigo() }),
  text: 'A turma do fundão criou o "Clube Secreto dos Melhores Amigos": tem senha, carteirinha desenhada à mão e um regulamento de 12 artigos. O artigo 1 diz que ninguém novo pode entrar.',
  choices: [
    { t: 'Aceitar o regulamento', fx: (G, c) => { pop(4); S('hap', 3); if (c.a) B.bond(c.a, 4); return 'Você virou membro oficial. A senha é "pastel". O clube se reúne debaixo da escada e não faz absolutamente nada. É incrível.'; } },
    { t: 'Propor deixar a criança nova entrar', fx: () => { S('karma', 4);
      if (charme(0.45)) { pop(3); const n = amizade(cg()); return ok(`Depois de uma votação acalorada, o artigo 1 caiu. ${B.first(n)} entrou no clube e trouxe biscoito. O artigo 2 passou a tratar do biscoito.`); }
      pop(-3); const n = amizade(cg()); return `O clube votou contra e você foi suspens${B.o()} por "comportamento revolucionário". Você e ${B.first(n)} fundaram outro, sem regulamento. O primeiro clube mandou um observador.`; } },
    { t: 'Fundar um clube rival', fx: () => {
      if (charme(0.4)) { pop(6); S('hap', 4); return ok('Seu "Clube dos Amigos Melhores Ainda" teve mais membros em uma semana. A guerra fria do recreio começou.'); }
      pop(-2); return 'Seu clube rival teve exatamente um membro: você. Mas a carteirinha ficou linda.'; } }
  ]
});

B.ev({
  id: 'sc_briga_bff', min: 7, max: 15, p: 0.06, icon: '💔', title: 'Briga de melhores amigos',
  cond: em('fund', 'medio'),
  setup: G => { const a = bff(); return a && !(G.es && Array.isArray(G.es.ex) && G.es.ex.includes(a.id)) ? { a, m: B.pick(['quem seria o capitão no recreio', 'um lápis de cor dourado que sumiu', 'um segredo que "escapou" no recreio', 'quem viu o desenho primeiro']) } : null; },
  text: (G, c) => `Você e ${B.first(c.a)} brigaram feio por causa de ${c.m}. Já são três dias sem se falar e o recreio perdeu a graça.`,
  choices: [
    { t: 'Pedir desculpas primeiro', fx: (G, c) => { B.bond(c.a, 12); S('hap', 4); S('karma', 2); return ok(`Você pediu desculpas e ${B.first(c.a)} disse "eu também". Em cinco minutos vocês já estavam rindo de outra coisa.`); } },
    { t: 'Mandar bilhete: "( ) sim ( ) não"', fx: (G, c) => {
      if (L(0.7)) { B.bond(c.a, 10); S('hap', 3); return ok('O bilhete voltou com o "sim" marcado e um desenho de coração. Correio elegante nunca falha.'); }
      B.bond(c.a, -3); return 'O bilhete voltou com uma terceira opção escrita à mão: "( ) talvez". As negociações continuam.'; } },
    { t: 'Esperar a outra pessoa vir', fx: (G, c) => {
      if (L(0.45)) { B.bond(c.a, 2); return 'Depois de uma semana de orgulho, vocês se esbarraram na fila do bebedouro e fizeram as pazes sem dizer nada. Ninguém lembrou de contar para os outros, que continuaram levando recado.'; }
      B.bond(c.a, -10); S('hap', -4); return ruim(`Ninguém deu o braço a torcer e ${B.first(c.a)} arrumou outra dupla para o trabalho de Ciências. O vulcão ${B.gp(c.a, 'dele', 'dela')} ficou ótimo. Você foi ver de longe.`); } }
  ]
});

B.ev({
  id: 'sc_representante_1', min: 8, max: 15, p: 0.07, icon: '🗳️', title: 'Representante de turma',
  cond: em('fund'),
  setup: () => ({ a: amigo() }),
  text: 'Eleição para representante de turma! O cargo dá direito a apagar o quadro, levar recado para a coordenação e um poder simbólico enorme.',
  choices: [
    { t: 'Prometer recreio de uma hora', fx: () => {
      if (charme(0.42)) { B.setFlag('sc_representante', 'populista'); pop(5); S('hap', 5); return ok('Você ganhou de lavada! Agora só falta convencer a diretora a dar uma hora de recreio. Detalhe.'); }
      pop(-2); return 'Ninguém acreditou na promessa. Você teve dois votos: o seu e o de quem não entendeu a pergunta.'; } },
    { t: 'Campanha séria, com propostas', fx: () => {
      if (L(0.35 + (nt() - 50) / 150 + (pv() - 50) / 150)) { B.setFlag('sc_representante', 'serio'); pop(3); S('int', 1); return ok('Suas propostas, como "lixeira nova" e "ventilador que funcione", convenceram a turma. Eleit' + B.o() + ' representante!'); }
      return 'Você perdeu para o colega que prometeu "festa toda sexta". A democracia tem dessas.'; } },
    { t: (G, c) => `Ser cabo eleitoral de ${B.first(c.a)}`, cond: (G, c) => !!c.a, fx: (G, c) => { B.bond(c.a, 6); S('karma', 1);
      if (L(0.5)) return ok(`A campanha funcionou: ${B.first(c.a)} venceu e te nomeou vice. Poder sem responsabilidade, o melhor tipo.`);
      return `${B.first(c.a)} perdeu, mas vocês fizeram os cartazes mais bonitos da escola.`; } }
  ]
});

B.ev({
  id: 'sc_representante_2', min: 8, max: 17, p: 0.45, icon: '📣', title: 'Missão do representante',
  cond: G => !!G.flags.sc_representante && em('fund', 'medio')(G),
  text: G => G.flags.sc_representante === 'populista'
    ? 'A turma está cobrando o recreio de uma hora que você prometeu na campanha. A diretora te chamou para uma "conversinha".'
    : 'Como representante, você foi escalad' + B.o() + ' para a missão mais difícil do ano: pedir à diretora um ventilador novo. O atual só gira e faz barulho de helicóptero.',
  choices: [
    { t: 'Levar um abaixo-assinado', fx: G => {
      const pp = G.flags.sc_representante === 'populista';
      if (charme(0.4) || cabeca(-0.1)) { pop(6); S('hap', 4); return ok(pp ? 'A diretora não deu uma hora, mas deu 15 minutos a mais na sexta. A turma comemorou como final de Copa.' : 'O ventilador novo chegou em duas semanas! Seu nome foi gritado no recreio.'); }
      pop(-3); return 'A diretora agradeceu o abaixo-assinado e guardou numa pasta escrita "depois". A turma te olhou torto.'; } },
    { t: 'Renunciar ao cargo', fx: () => { pop(-4); S('hap', 2); B.setFlag('sc_representante', false); return 'Você renunciou com um discurso emocionante sobre "o peso do poder". Ninguém entendeu, mas aplaudiram.'; } },
    { t: 'Culpar a "burocracia"', fx: () => {
      if (malandro(0.5)) { pop(2); return 'Você explicou que "o processo está tramitando". A turma não sabe o que é tramitar, mas ficou satisfeita.'; }
      pop(-5); return ruim('A turma descobriu que você nem tinha ido à diretoria. Teve até um "fora, representante!" no recreio.'); } }
  ]
});

B.ev({
  id: 'sc_olimpiada_nacional', min: 10, max: 18, p: 0.3, icon: '🏅', title: 'Treinamento olímpico',
  cond: G => !!G.flags.k_medalha_mat && em('fund', 'medio')(G),
  text: () => `Por causa da sua medalha, você foi convidad${B.o()} para uma semana de treinamento olímpico de matemática na capital. Problemas impossíveis com gente que resolve cubo mágico de olhos fechados.`,
  choices: [
    { t: 'Ir e dar o seu máximo', fx: () => { S('int', 4);
      if (cabeca(0.05)) { nota(5); S('hap', 6); B.memory('Treinamento olímpico de matemática', '🧮'); return ok('Você resolveu o problema 6, que ninguém tinha resolvido. Os professores te olharam como quem vê um cometa.'); }
      const n = amizade(cg()); return `Você passou a semana se sentindo a pessoa menos inteligente do país. Voltou sabendo muito mais e com ${B.gp(n, 'um amigo', 'uma amiga')} que fala em fórmulas: ${B.first(n)}.`; } },
    { t: 'Ir pelo passeio', fx: () => { S('hap', 6); return 'Você aprendeu pouca matemática e muito sobre a cidade. Voltou com ímã de geladeira e uma história sobre um elevador panorâmico.'; } },
    { t: 'Recusar: tem prova na escola', fx: () => { nota(2); return 'Você ficou para a prova de Geografia e tirou 10. A questão 6 da olimpíada você achou na internet, meses depois. Levou uma tarde, e deu certo.'; } }
  ]
});

B.ev({
  id: 'sc_foguete_pet', min: 10, max: 17, p: 0.06, icon: '🚀', title: 'Foguete de garrafa PET',
  cond: G => fundII(G) || G.edu.stage === 'medio',
  text: 'Na olimpíada de astronomia, cada grupo precisa lançar um foguete de garrafa PET movido a água e ar comprimido. O recorde da escola é de 87 metros.',
  choices: [
    { t: 'Calcular o ângulo perfeito', fx: () => { S('int', 2);
      if (cabeca(0)) { const m = B.rand(90, 140); nota(4); pop(4); return ok(`Ângulo de 45 graus, três dedos de água e muita física: o foguete voou ${m} metros e bateu o recorde!`); }
      return 'Os cálculos estavam certos, mas a garrafa estava furada. O foguete fez "pfff" e caiu no seu pé.'; } },
    { t: 'Pressão máxima!', fx: () => {
      if (L(0.45)) { pop(6); S('hap', 5); return ok('O foguete sumiu no céu e foi achado dois dias depois no telhado da padaria. O padeiro devolveu com um pão dentro.'); }
      nota(-1); pop(1); return ruim('A garrafa estourou na base e molhou o jurado, o diretor e o seu orgulho.'); } },
    { t: 'Decorar o foguete com glitter', fx: () => { B.skill('desenho', 2); S('hap', 3); return 'O foguete voou só 12 metros, mas ganhou o prêmio de mais bonito. Tem glitter na quadra até hoje, e a faxineira sabe o seu nome.'; } }
  ]
});

B.ev({
  id: 'sc_hino', min: 7, max: 15, p: 0.05, icon: '🇧🇷', title: 'Hino na sexta-feira',
  cond: G => G.edu.stage === 'fund' && G.country === 'BR',
  text: 'Toda sexta-feira a escola canta o Hino Nacional no pátio. Hoje a diretora escolheu você para segurar a bandeira, na frente de todo mundo.',
  choices: [
    { t: 'Cantar alto e com orgulho', fx: () => {
      if (charme(0.55)) { pop(3); S('hap', 3); return ok('Você cantou com tanta emoção que a diretora quase chorou. Ninguém sabe o que é "lábaro", mas você cantou como quem sabe.'); }
      pop(1); return 'Você cantou bem alto e trocou "lábaro" por "lápis raro". Metade do pátio ouviu.'; } },
    { t: 'Só mexer a boca', fx: () => {
      if (L(0.6)) return 'Ninguém percebeu a dublagem. No fim, a diretora elogiou o volume da sua fileira.';
      pop(-3); S('hap', -3); return ruim(`A diretora percebeu e te fez cantar sozinh${B.o()} a segunda estrofe. Que ninguém sabe.`); } },
    { t: 'Fazer pose de atleta no pódio', fx: () => {
      if (L(0.5)) { pop(4); return 'Você ergueu a bandeira como quem ganhou ouro olímpico. A escola aplaudiu. A diretora fingiu que não gostou.'; }
      pop(1); nota(-1); return 'Você ergueu a bandeira com tanta empolgação que derrubou o vaso de planta da diretoria.'; } }
  ]
});

B.ev({
  id: 'sc_queimada', min: 7, max: 15, p: 0.07, icon: '🏐', title: 'Queimada',
  cond: em('fund'),
  text: 'Educação Física: queimada valendo a honra da turma. Do seu lado, só sobrou você. Do outro, quatro adversários sorrindo.',
  choices: [
    { t: 'Desviar de tudo como num filme', fx: () => {
      if (corpo(0.4)) { pop(7); S('hap', 6); S('hea', 1); return ok(`Você desviou de cinco boladas, pegou uma no ar e virou o jogo sozinh${B.o()}. Teve gente que gravou em câmera lenta.`); }
      pop(2); return `Você desviou de três e tomou a quarta na orelha. Saiu ovacionad${B.o()} mesmo assim.`; } },
    { t: 'Pedir tempo pra amarrar o tênis', fx: () => {
      if (malandro(0.5)) { pop(2); return 'Você enrolou tanto amarrando o tênis que o sinal tocou. Empate técnico. A turma considera vitória.'; }
      pop(-2); return 'O professor esperou você amarrar os dois tênis. Duas vezes. Depois você tomou bolada.'; } },
    { t: 'Se deixar queimar e ir beber água', fx: () => { pop(-3); S('hap', 1); return 'Você saiu de propósito e foi ao bebedouro. A turma reclamou, mas a água estava geladinha.'; } }
  ]
});

B.ev({
  id: 'sc_agenda', min: 7, max: 15, p: 0.06, icon: '📒', title: 'Bilhete na agenda',
  cond: em('fund'),
  setup: () => ({ p: par() }),
  text: () => `A professora escreveu na sua agenda: "Senhores responsáveis, ${B.g('o aluno', 'a aluna')} conversou durante a aula inteira." Precisa voltar assinado amanhã.`,
  choices: [
    { t: 'Entregar e encarar', fx: (G, c) => { paisBond(-2); S('karma', 2); return `${c.p ? Seu(c.p) : 'Sua família'} leu, suspirou e assinou. A bronca durou um capítulo inteiro da novela, mas acabou.`; } },
    { t: 'Imitar a assinatura', fx: () => { S('karma', -3);
      if (malandro(0.35)) return 'A falsificação ficou tão boa que até você se impressionou. Desde então você assina o seu próprio nome com a letra da sua família.';
      paisBond(-6); nota(-2); S('hap', -5); return ruim('A assinatura "do responsável" tinha um coraçãozinho no lugar do pingo do i. A professora ligou para casa.'); } },
    { t: '"Perder" a agenda', fx: () => {
      if (L(0.3)) { B.setFlag('lt_agenda', B.G.year); return 'A agenda sumiu misteriosamente atrás do armário. Você vai achá-la daqui a 15 anos, numa mudança.'; }
      paisBond(-4); return ruim('A professora mandou o bilhete de novo, agora numa folha separada, grampeada e com cópia para a coordenação.'); } }
  ]
});

B.ev({
  id: 'sc_dever_cachorro', min: 7, max: 14, p: 0.06, icon: '🐕', title: 'O cachorro comeu o dever',
  cond: em('fund'),
  setup: () => ({ pet: B.npcs('pet').find(x => x.species === 'Cachorro') || null }),
  text: (G, c) => c.pet ? `Você não fez o dever de casa. Por coincidência, ${c.pet.first} está ali, com cara de culpad${B.gp(c.pet, 'o', 'a')} de tudo.` : 'Você esqueceu completamente o dever de casa, e a professora está passando de carteira em carteira.',
  choices: [
    { t: (G, c) => c.pet ? 'Dizer que o cachorro comeu' : 'Dizer que o cachorro comeu (você não tem cachorro)', fx: (G, c) => {
      if (c.pet && L(0.35)) { S('hap', 2); return ok(`Você mostrou uma foto de ${c.pet.first} com um pedaço de papel na boca. A professora riu tanto que te deu mais um dia.`); }
      if (!c.pet && L(0.15)) return 'A professora estava tão cansada que nem questionou. Milagre registrado.';
      nota(-3); return ruim(c.pet ? 'A professora disse que já ouviu essa 400 vezes. Bilhete na agenda.' : 'A professora perguntou o nome do cachorro. Você disse "Cachorro". Bilhete na agenda.'); } },
    { t: 'Fazer correndo antes da correção', fx: () => {
      if (estudo(0.1)) { nota(1); return 'Você fez tudo em 12 minutos com letra de médico. Contou como entregue.'; }
      nota(-2); return 'Você fez metade, e a outra metade era um desenho de um gato. A professora deu meio ponto pelo gato.'; } },
    { t: 'Confessar que esqueceu', fx: () => { S('karma', 2); nota(-1); return 'A professora agradeceu a sinceridade e te deu até amanhã. Os três que falaram do cachorro ficaram te olhando.'; } }
  ]
});

B.ev({
  id: 'sc_recreio', min: 6, max: 15, p: 0.06, once: false, icon: '🔔', title: 'Recreio',
  cond: em('fund'),
  fx: () => { S('hap', 1); return B.pick([
    'No recreio você ganhou uma partida épica de bafo e perdeu tudo na seguinte. O menino que ganhou de você ofereceu te emprestar duas, a juros.',
    `Você passou o recreio inteiro na fila da cantina e o sinal tocou quando chegou sua vez. Saiu ${B.g('faminto', 'faminta')} e filósof${B.o()}.`,
    'O recreio virou um campeonato de quem fica mais tempo pendurado no trepa-trepa. Você ficou em terceiro, com bolhas de ' + B.g('campeão', 'campeã') + '.',
    'Alguém trouxe uma bola nova e o pátio virou estádio. Você fez um gol de canela que vai contar para os netos.',
    'Você trocou seu salgadinho por metade de um sanduíche natural. Arrependimento instantâneo.'
  ]); }
});

B.ev({
  id: 'sc_dia_tematico', min: 6, max: 10, p: 0.07, icon: '🥳', title: 'Dia temático',
  cond: fundI,
  fx: () => { S('hap', 2); return B.pick([
    'Dia do pijama na escola! Você foi de pijama de dinossauro e a professora, de pijama de unicórnio. Ninguém aprendeu nada, todo mundo foi feliz.',
    'Dia do cabelo maluco: sua família passou meia hora fazendo um penteado de antena. Você ganhou o concurso da sala.',
    'Dia da fruta: você levou uma jaca inteira. A sala cheirou a jaca até o fim do bimestre.',
    'Dia de levar um objeto antigo: você levou um celular de tela minúscula que morava na gaveta. A turma achou que era um controle remoto.'
  ]); }
});

B.ev({
  id: 'sc_aniversario_prof', min: 7, max: 14, p: 0.06, icon: '🎂', title: 'Surpresa de aniversário',
  cond: em('fund'),
  setup: () => ({ pf: prof() }),
  text: (G, c) => `É aniversário de ${c.pf.n}! A turma quer fazer uma surpresa: bolo, balões e todo mundo escondido quando ${pEle(c.pf)} abrir a porta.`,
  choices: [
    { t: 'Organizar a vaquinha do bolo', fx: () => {
      if (charme(0.45)) { pop(4); nota(2); S('hap', 4); return ok(`Você juntou as moedinhas da turma inteira e comprou um bolo de ${B.G.country === 'BR' ? 'brigadeiro' : 'chocolate'}. Teve choro, foto e um "vocês são a melhor turma", que o 8º B também ouviu, no mês seguinte.`); }
      pop(-1); return 'A vaquinha arrecadou o suficiente para um pacote de bolacha. Vocês colocaram uma vela em cima mesmo assim. A bolacha rachou no parabéns.'; } },
    { t: 'Ficar de vigia na porta', fx: (G, c) => {
      if (L(0.6)) { S('hap', 3); return 'Você deu o sinal na hora certa: três tossidas. Todo mundo se escondeu atrás da mesma mesa.'; }
      return `Você gritou "${pEle(c.pf).toUpperCase()} TÁ VINDO!" tão alto que estragou a surpresa. Mas a reação foi ótima mesmo assim.`; } },
    { t: 'Fazer um cartão gigante', fx: (G, c) => { B.skill('desenho', 2); nota(1); return `Você desenhou ${oProf(c.pf)} como ${c.pf.g === 'f' ? 'super-heroína' : 'super-herói'}. O cartão ficou pendurado na sala até o fim do ano.`; } }
  ]
});

B.ev({
  id: 'sc_bullying_ver', min: 9, max: 17, p: 0.06, icon: '🤝', title: 'Zoeira que passou do ponto',
  cond: em('fund', 'medio'),
  setup: () => { const g = cg(); return { g, n: nomeX(g) }; },
  text: (G, c) => `Um grupo da sala pega no pé ${da(c.g)} ${c.n} todo dia: escondem o material, imitam o jeito de falar. Hoje ${c.g === 'f' ? 'ela' : 'ele'} saiu da sala com os olhos vermelhos.`,
  choices: [
    { t: 'Sentar junto e fazer companhia', fx: (G, c) => { S('karma', 5); S('hap', 2); amizade(c.g, c.n); return ok(`Você sentou junto no recreio e conversou sobre qualquer coisa. ${c.n} dividiu o biscoito em dois e deu a metade maior para você. No dia seguinte, a cadeira do lado já estava guardada.`); } },
    { t: 'Avisar a coordenação', fx: () => { S('karma', 4);
      if (L(0.7)) return ok('A coordenação conversou com a turma e com as famílias. A zoeira parou. Ninguém soube que foi você. A coordenadora piscou no corredor, e com ela ninguém nunca tinha visto isso.');
      return 'A coordenação demorou a agir, mas você insistiu. Na segunda tentativa a turma teve uma conversa séria, e o clima melhorou bastante.'; } },
    { t: 'Dizer "chega" na frente de todos', fx: () => { S('karma', 4);
      if (charme(0.4)) { pop(4); return ok('Você disse "isso não tem graça" na frente de todo mundo. Silêncio. O grupo parou, e outros colegas ficaram do seu lado.'); }
      pop(-3); return 'O grupo riu de você também. No dia seguinte, dois colegas mudaram de mesa. Na sexta, eram cinco.'; } },
    { t: 'Fingir que não viu', fx: () => { S('karma', -3); S('hap', -3); return ruim('Você amarrou o tênis até o corredor esvaziar. O tênis já estava amarrado.'); } }
  ]
});

B.ev({
  id: 'sc_reuniao_pais', min: 7, max: 18, p: 0.06, icon: '👨‍👩‍👧', title: 'Reunião de pais',
  cond: em('fund', 'medio'),
  setup: () => { const p = par(); return p ? { p } : null; },
  text: (G, c) => `Hoje tem reunião de pais e ${seu(c.p)} vai conversar com a coordenação sobre você. Sua nota atual: ${(nt() / 10).toFixed(1).replace('.', ',')}.`,
  choices: [
    { t: 'Pedir pra não ir', fx: (G, c) => {
      if (L(0.25)) return 'Por milagre, a reunião foi cancelada por falta de luz. Remarcaram para sexta. Você passou a semana olhando para a lâmpada.';
      return reuniao(c.p, -2); } },
    { t: 'Ir junto e se comportar', fx: (G, c) => reuniao(c.p, 2) },
    { t: 'Preparar um discurso de defesa', fx: (G, c) => {
      if (charme(0.35) && cabeca(0)) { B.bond(c.p, 3); return ok('Você apresentou slides sobre o seu "crescimento pessoal". A coordenação ficou impressionada; sua família, desconfiada.'); }
      return reuniao(c.p, -1, 'Seu discurso começou com "data venia" e terminou em gagueira. '); } }
  ]
});
function reuniao(p, d, pre = '') {
  const g = nt();
  if (g >= 70) { B.bond(p, 6 + d); S('hap', 4); return ok(pre + `A professora elogiou tanto que ${seu(p)} saiu andando nas nuvens. No caminho, contou para o cobrador, para a moça da padaria e para um cachorro.`); }
  if (g >= 45) { B.bond(p, 1 + d); return pre + '"Tem potencial, mas conversa muito." A reunião durou uma hora e vinte, porque a professora também.'; }
  B.bond(p, -6 + d); S('hap', -4); return ruim(pre + `Foi uma hora de conversa, e ${seu(p)} voltou com uma lista de recomendações. A lista está na geladeira, com o ímã bom.`);
}

B.ev({
  id: 'sc_livro_herdado', min: 11, max: 18, p: 0.05, icon: '📗', title: 'Livro didático usado',
  cond: G => fundII(G) || G.edu.stage === 'medio',
  text: 'Você recebeu um livro didático usado. O dono anterior respondeu todos os exercícios a lápis, com muita confiança, e deixou recadinhos nas margens.',
  choices: [
    { t: 'Confiar nas respostas', fx: () => {
      if (L(0.3)) { nota(2); return 'As respostas estavam certas. Na última página, o dono anterior tinha escrito: "passei. boa sorte".'; }
      nota(-5); return ruim('As respostas estavam todas erradas. TODAS. Inclusive a que pedia o nome do próprio livro.'); } },
    { t: () => `Apagar tudo e fazer sozinh${B.o()}`, fx: () => { S('int', 2); nota(3); return 'Você gastou uma borracha inteira, mas aprendeu de verdade. E guardou um dos recadinhos: "Se você está lendo isso, beba água".'; } },
    { t: 'Deixar recadinhos pro próximo dono', fx: () => { B.skill('escrita', 2); S('hap', 3); B.setFlag('lt_livro', B.G.year); return 'Você escreveu dicas, piadas e um "a página 84 sempre cai na prova". Um dia alguém vai rir disso tudo.'; } }
  ]
});

B.ev({
  id: 'sc_cantina_fiado', min: 10, max: 18, p: 0.05, icon: '🧾', title: 'Fiado na cantina',
  cond: G => fundII(G) || G.edu.stage === 'medio',
  setup: () => ({ v: B.rand(18, 45) }),
  text: (G, c) => `O dono da cantina abriu o caderninho na sua frente: você deve ${reais(c.v)} em coxinhas "pagas amanhã". Faz um mês que amanhã não chega.`,
  choices: [
    { t: 'Pagar tudo com a mesada', fx: (G, c) => {
      if (B.pay(B.price(c.v))) { S('karma', 2); return ok('Você quitou a dívida. O dono da cantina riscou o seu nome com régua e abriu uma página nova, para adiantar.'); }
      S('hap', -2); B.setFlag('lt_fiado', B.G.year); return 'Você não tinha o dinheiro. Prometeu pagar "semana que vem". O caderninho ganhou uma estrelinha ao lado do seu nome.'; } },
    { t: 'Pedir pra família pagar', fx: (G, c) => {
      if (paisPagam(c.v)) { paisBond(-2); return 'Sua família pagou e emendou um sermão sobre educação financeira que durou mais que o intervalo.'; }
      B.setFlag('lt_fiado', B.G.year); return 'Sua família riu e disse que coxinha fiada é problema seu. O caderninho ganhou uma estrelinha ao lado do seu nome.'; } },
    { t: 'Propor trabalhar na cantina no intervalo', fx: () => { B.skill('culinaria', 2); S('hap', -1); pop(1); return 'Você passou duas semanas servindo pastel no intervalo. A dívida acabou na quarta-feira. Você ficou até sexta, por causa do pastel.'; } }
  ]
});

B.ev({
  id: 'sc_formatura_9', min: 13, max: 18, p: 0.3, icon: '🎈', title: 'Formatura do 9º ano',
  cond: G => G.edu.stage === 'fund' && (G.edu.year || 0) >= 8,
  text: 'Último ano do fundamental! A turma organizou uma formaturinha no salão da escola: telão com fotos de quando vocês eram pequenos, refrigerante morno e muita emoção.',
  choices: [
    { t: 'Chorar vendo as fotos antigas', fx: () => { S('hap', 5); paisBond(2); return 'Apareceu sua foto de 6 anos, sem os dentes da frente. Do lado, na foto, tinha uma criança que ninguém reconheceu. Ela estava no salão e levantou a mão.'; } },
    { t: 'Fazer um discurso', fx: () => {
      if (charme(0.5)) { pop(6); S('hap', 5); return ok('Seu discurso teve uma citação inventada, atribuída a "um sábio". No fim, a diretora pediu o nome do sábio para pôr no mural.'); }
      pop(1); return 'O microfone deu microfonia na primeira palavra. Você seguiu firme. Ninguém ouviu nada, mas todo mundo aplaudiu.'; } },
    { t: 'Dançar até o DJ ir embora', fx: () => { S('hap', 6); pop(3); return 'O DJ era o tio de alguém e só tocava sucessos de 30 anos atrás. Você dançou todos. Na última, ele tirou o fone, veio para a pista e deixou o aparelho com a tia da limpeza, que era melhor.'; } }
  ]
});

// =====================================================================
// ENSINO MÉDIO (14–20)
// =====================================================================

B.ev({
  id: 'sc_primeiro_dia_medio', min: 13, max: 18, p: 0.4, icon: '🪑', title: 'Primeiro dia do Ensino Médio',
  cond: G => G.edu.stage === 'medio' && (G.edu.year || 0) === 0,
  text: 'Primeiro dia do Ensino Médio. Sala nova, gente nova e uma decisão que vai definir os próximos três anos: onde sentar.',
  choices: [
    { t: () => `Primeira fila, colad${B.o()} no quadro`, fx: () => { nota(5); pop(-2); S('int', 1); return 'Você sentou na frente e os professores decoraram seu nome no primeiro dia. Quando a sala faz silêncio, é para você que olham.'; } },
    { t: 'No meio, zona neutra', fx: () => { nota(1); pop(1); return 'O meio da sala: longe o bastante para cochilar, perto o bastante para ouvir o que cai na prova. Em três anos, ninguém vai lembrar se você veio.'; } },
    { t: 'No fundão', fx: () => {
      if (charme(0.5)) { pop(7); nota(-3); S('hap', 4); return ok('Você foi aceit' + B.o() + ' no fundão logo no primeiro dia. Agora tem acesso ao truco, às fofocas e à melhor vista da janela.'); }
      pop(-1); nota(-2); return 'Você sentou no fundão, mas o fundão já tinha dono. Emprestaram uma cadeira de três pernas. Você passou o dia sendo a quarta.'; } }
  ]
});

B.ev({
  id: 'sc_grupo_1', min: 14, max: 35, p: 0.08, icon: '👥', title: 'Trabalho em grupo',
  cond: em('medio', 'tecnico', 'facul'),
  setup: () => ({ ns: [nomeX(cg()), nomeX(cg()), nomeX(cg())] }),
  text: (G, c) => `Trabalho em grupo valendo nota! O grupo: você, ${c.ns[0]}, ${c.ns[1]} e ${c.ns[2]}. Um "esqueceu", outro "está sem internet" e o terceiro visualizou e não respondeu. Faltam dois dias.`,
  choices: [
    { t: 'Fazer tudo e pôr o nome de todo mundo', fx: () => { nota(6); S('hap', -4); S('hea', -1); S('karma', 2); B.setFlag('sc_grupo', 'nomes'); return 'Você virou duas noites e entregou um trabalho impecável com quatro nomes na capa. Os três mandaram "valeu, salvou" no grupo.'; } },
    { t: 'Fazer tudo e tirar o nome deles', fx: () => { nota(6); pop(-5); return `Você entregou o trabalho só com o seu nome. O professor entendeu tudo. O grupo te chama de traíra, mas você dormiu tranquil${B.o()}.`; } },
    { t: 'Dividir tarefas com planilha e prazo', fx: () => {
      if (charme(0.45)) { nota(4); S('int', 1); B.setFlag('sc_grupo', 'planilha'); return ok('Você criou uma planilha com cores, prazos e lembretes passivo-agressivos. Milagre: todo mundo entregou a sua parte.'); }
      nota(-2); return ruim('A planilha foi ignorada. Na véspera, vocês fizeram tudo juntos numa chamada de vídeo às 3h da manhã.'); } },
    { t: 'Também não fazer nada', fx: () => { nota(-8); S('hap', 2); return ruim('Quatro pessoas esperando alguém tomar a iniciativa. Ninguém tomou. Na hora de entregar, os quatro olharam para a porta, e a porta também não tinha feito.'); } }
  ]
});

B.ev({
  id: 'sc_grupo_2', min: 14, max: 36, p: 0.5, icon: '📊', title: 'A apresentação',
  cond: G => ['nomes', 'planilha'].includes(G.flags.sc_grupo) && em('medio', 'tecnico', 'facul')(G),
  text: 'Dia de apresentar o trabalho em grupo. Os colegas que não fizeram quase nada apareceram arrumados, confiantes e sem ter lido uma linha.',
  choices: [
    { t: 'Deixar cada um apresentar um slide', fx: () => {
      if (L(0.4)) { nota(3); return 'Por milagre eles improvisaram bem. Um até inventou um dado que o professor achou genial.'; }
      nota(-4); return ruim('Um colega leu o slide errado e o outro chamou o tema pelo nome errado. O professor olhou direto para você, decepcionado.'); } },
    { t: () => `Apresentar tudo sozinh${B.o()}`, fx: () => {
      if (charme(0.4) || estudo(0)) { nota(5); pop(2); return ok('Você apresentou 20 minutos sem respirar. O professor elogiou "a liderança" e os colegas balançavam a cabeça como quem entende.'); }
      nota(2); S('hap', -2); return 'Você apresentou tudo, e na hora das perguntas os colegas responderam com "como a gente falou...". Que audácia.'; } },
    { t: 'Fazer uma pergunta pros encostados', fx: () => { S('hap', 4); pop(-2); S('karma', -1); return ok('Com um sorriso, você perguntou: "E aí, o que o grupo concluiu?". O silêncio foi a vingança mais doce da sua vida.'); } }
  ]
});

B.ev({
  id: 'sc_prova_fisica', min: 14, max: 21, p: 0.08, icon: '⚡', title: 'Prova surpresa de Física',
  cond: em('medio'),
  setup: () => ({ pf: prof() }),
  text: (G, c) => `${c.pf.n} entrou, fechou a porta e anunciou: "Prova surpresa de Física. Valendo dois pontos." Alguém no fundão desmaiou por dentro.`,
  choices: [
    { t: 'Usar a única fórmula que lembra', fx: () => {
      if (cabeca(0)) { nota(5); S('int', 2); return ok('Você aplicou F = m·a em todas as questões. Funcionou em três. A física é generosa às vezes.'); }
      nota(-4); return 'Você usou a fórmula em tudo, inclusive na questão de óptica. Ganhou meio ponto pela coragem.'; } },
    { t: 'Chutar letra C em tudo', fx: () => {
      if (L(0.25)) { nota(2); return 'O gabarito tinha cinco letras C. A estatística é uma ciência. A sua é outra.'; }
      nota(-5); return ruim('Não tinha nenhuma letra C no gabarito. Nenhuma. O universo te odeia pessoalmente.'); } },
    { t: 'Entregar em branco, com um desenho', fx: (G, c) => { B.skill('desenho', 2); nota(-3); S('hap', 2); return `Você desenhou um gato fazendo um experimento de física. ${B.cap(oProf(c.pf))} deu zero, mas pendurou o desenho no mural.`; } }
  ]
});

B.ev({
  id: 'sc_cola_tosse', min: 14, max: 22, p: 0.06, icon: '🤧', title: 'O código das tosses',
  cond: em('medio', 'tecnico'),
  text: 'Prova de Matemática amanhã. O fundão bolou um plano: uma tossida é A, duas é B, três é C, um espirro é D. Você está na fileira estratégica.',
  choices: [
    { t: 'Topar o plano', fx: () => { S('karma', -3);
      if (malandro(0.45)) { nota(5); pop(3); return ok('O plano funcionou. A professora só achou estranho que a sala inteira estivesse gripada no mesmo dia. Trouxe chá para todos na aula seguinte.'); }
      nota(-10); paisBond(-3); S('hap', -5); return ruim('Alguém espirrou de verdade no meio da questão 4 e a sala inteira marcou D. A professora anulou a prova de todo mundo.'); } },
    { t: 'Estudar à noite e ignorar o plano', fx: () => {
      if (estudo(0.1)) { nota(6); S('int', 2); return ok(`Você estudou, fez a prova sozinh${B.o()} e tirou mais que o fundão inteiro. Ainda teve que aguentar 40 tossidas aleatórias.`); }
      nota(1); return 'Você estudou e foi razoável. A sinfonia de tosses atrapalhou mais do que ajudou.'; } },
    { t: 'Avisar que é furada', fx: () => { pop(-2); S('karma', 2); return 'Você lembrou que a professora já foi do fundão e conhece todos os truques. Metade desistiu. A outra metade tossiu, e ela tossiu de volta, com as respostas erradas.'; } }
  ]
});

B.ev({
  id: 'sc_recup_1', min: 11, max: 22, p: 0.12, icon: '🆘', title: 'Ficou de recuperação',
  cond: G => (fundII(G) || em('medio', 'tecnico')(G)) && nt() < 58,
  setup: () => ({ m: B.pick(['Matemática', 'Química', 'Física', 'Português', 'Biologia', 'Geografia', 'História', 'Inglês']) }),
  text: (G, c) => `O boletim chegou e não teve jeito: você ficou de recuperação em ${c.m}. A mala da praia já estava no corredor. Ficou ali, fechada, para você tropeçar.`,
  choices: [
    { t: 'Estudar todo dia das férias', fx: (G, c) => { B.setFlag('sc_recup', { m: c.m, prep: 2 }); S('hap', -5); S('int', 2); return `Você trocou a piscina pelo livro de ${c.m}. Os amigos mandam fotos da praia; você manda fotos de exercícios resolvidos.`; } },
    { t: 'Professor particular', sub: 'custa uma grana', cond: () => famTem(800) || B.cash() >= B.price(800), fx: (G, c) => {
      if (!paisPagam(800) && !B.pay(B.price(800))) { B.setFlag('sc_recup', { m: c.m, prep: 1 }); return 'Na hora de pagar, o dinheiro sumiu. Você estudou por videoaula mesmo.'; }
      B.setFlag('sc_recup', { m: c.m, prep: 3 }); S('int', 3); return ok(`Um professor particular explicou em uma tarde o que você não entendeu em um ano. ${reais(800)} bem gastos.`); } },
    { t: 'Deixar pra estudar na véspera', fx: (G, c) => { B.setFlag('sc_recup', { m: c.m, prep: 0 }); S('hap', 4); return 'Você decidiu aproveitar as férias e "estudar na véspera". Marcou no calendário a véspera e, por segurança, a véspera da véspera.'; } }
  ]
});

B.ev({
  id: 'sc_recup_2', min: 11, max: 23, p: 0.9, icon: '📋', title: 'A prova de recuperação',
  cond: G => !!G.flags.sc_recup && !G.flags.sc_recup_fim && (fundII(G) || em('medio', 'tecnico')(G)),
  setup: () => { const r = B.flag('sc_recup'); return r && r.m ? { m: r.m, prep: r.prep || 0 } : null; },
  text: (G, c) => `Chegou o dia da prova de recuperação de ${c.m}. Sala vazia, ventilador barulhento e só os sobreviventes do ano.`,
  choices: [
    { t: 'Fazer a prova com calma', fx: (G, c) => recup(c, 0.32 + c.prep * 0.17 + (int() - 50) / 150) },
    { t: 'Rezar pra todos os santos', fx: (G, c) => recup(c, 0.2 + c.prep * 0.15 + (B.trait('sortudo') ? 0.1 : 0)) },
    { t: 'Pedir uma questão extra', fx: (G, c) => {
      if (charme(0.3)) { B.setFlag('sc_recup_fim', true); nota(10); S('hap', 7); return ok('A professora ficou com pena e deu uma questão extra de "interpretação". Você interpretou que passou. Ela leu duas vezes e concordou com a interpretação.'); }
      return recup(c, 0.25 + c.prep * 0.15); } }
  ]
});
function recup(c, p) {
  B.setFlag('sc_recup_fim', true);
  if (B.chance(B.clamp(p, 0.05, 0.95))) { nota(12); S('hap', 8); return ok(`Passou! Nota suficiente em ${c.m}, com meio décimo de sobra. Você não sabe o que fazer com o meio décimo.`); }
  nota(-6); S('hap', -8); paisBond(-2); return ruim(`Não deu. A recuperação de ${c.m} ficou por três décimos. O livro voltou para a mochila, no mesmo bolso, com a mesma casca de banana.`);
}

B.ev({
  id: 'sc_gremio_coxinha', min: 14, max: 21, p: 0.07, icon: '🥟', title: 'A crise da coxinha',
  cond: em('medio'),
  text: () => (B.flag('gremio') ? 'Você está no grêmio, e a bomba caiu no seu colo: ' : '') + 'A cantina aumentou o preço da coxinha pela terceira vez no ano. O grêmio convocou assembleia no pátio e a escola está em clima de revolução.',
  choices: [
    { t: 'Propor boicote à cantina', fx: () => {
      if (charme(0.45)) { pop(6); polXP(3); return ok('O boicote durou dois dias e a coxinha voltou ao preço antigo. Você entrou para a história como liderança da Revolta da Coxinha.'); }
      pop(-3); S('hap', -2); return 'O boicote durou 40 minutos. O cheiro de coxinha saindo do forno derrubou a revolução.'; } },
    { t: 'Negociar com o dono da cantina', fx: () => {
      if (charme(0.35) || cabeca(-0.05)) { pop(4); polXP(2); return ok('Você negociou um "combo estudante": coxinha e suco pelo preço antigo. Talento raro para negociação.'); }
      S('karma', -1); S('hap', 2); return 'O dono da cantina te ofereceu uma coxinha grátis para você desistir. Você aceitou. A revolução foi vendida por uma coxinha.'; } },
    { t: 'Vender brigadeiro no intervalo', fx: () => { B.skill('culinaria', 3);
      if (L(0.72)) { const v = ganha(B.rand(150, 400)); pop(2); return ok(`Seus brigadeiros esgotaram em dez minutos. Você lucrou ${v} e virou concorrência oficial da cantina.`); }
      return ruim('A coordenação proibiu a venda de doces e confiscou sua caixa. Os brigadeiros foram vistos depois na sala dos professores.'); } }
  ]
});

B.ev({
  id: 'sc_gincana_medio', min: 14, max: 21, p: 0.07, icon: '🏁', title: 'Gincana do Ensino Médio',
  cond: em('medio'),
  setup: () => ({ t: B.pick(['empurrar um carro velho até a quadra', 'fantasiar um professor de galinha', 'juntar 300 kg de alimentos', 'achar alguém que nasceu no mesmo dia que o diretor', 'montar uma pirâmide humana de 15 pessoas']) }),
  text: (G, c) => `Gincana da escola valendo uma viagem para a turma! A tarefa surpresa da vez: ${c.t}. Faltam duas horas.`,
  choices: [
    { t: 'Liderar a equipe', fx: () => {
      if (charme(0.45)) { pop(6); S('hap', 5); return ok('Você distribuiu funções, gritou ordens e cumpriu a tarefa com três minutos de sobra. A turma te carregou nos ombros.'); }
      pop(-2); return 'Você liderou com tanta energia que todo mundo foi para o lado errado, em fila e cantando. Terceiro lugar, entre três.'; } },
    { t: 'Ligar pra família toda', fx: () => {
      if (L(0.5)) { pop(4); paisBond(2); return ok('Um tio seu apareceu buzinando com exatamente o que faltava. Não quis dizer de onde tirou nem por que já estava no porta-malas.'); }
      return 'Você ligou para a família inteira. Uma tia mandou um áudio de sete minutos perguntando "que gincana?".'; } },
    { t: 'Ficar no apoio moral', fx: () => { S('hap', 2); return 'Você ficou gritando "VAI, VAI!" na arquibancada. Só no fim percebeu que era a outra turma.'; } }
  ]
});

B.ev({
  id: 'sc_torcida', min: 13, max: 21, p: 0.06, icon: '📢', title: 'Torcida organizada',
  cond: G => fundII(G) || G.edu.stage === 'medio',
  text: 'Final do interclasse! Você ficou com a torcida da sua sala: faixa, grito de guerra e uma bateria improvisada com baldes.',
  choices: [
    { t: 'Criar um grito de guerra épico', fx: () => {
      if (charme(0.5)) { pop(7); S('hap', 5); return ok('Seu grito de guerra pegou tanto que até a sala rival cantou. Virou hino oficial da turma.'); }
      pop(1); return 'O grito rimava "sala" com "bala" e ninguém entendeu o resto. Cantaram três vezes, para ver se melhorava.'; } },
    { t: 'Faixa gigante com glitter', fx: () => { B.skill('desenho', 3); S('hap', 4);
      if (L(0.6)) { pop(3); return 'A faixa brilhou na quadra. Ninguém lembra do placar, mas todo mundo lembra da faixa.'; }
      pop(2); nota(-1); return 'O glitter foi parar em todos os cantos da escola. Encontram até hoje. A coordenação também.'; } },
    { t: 'Provocar a sala rival', fx: () => {
      if (L(0.4)) { pop(5); return 'A provocação foi tão engraçada que até o time rival riu. Rivalidade saudável.'; }
      pop(-4); S('karma', -2); return ruim('A provocação passou do ponto, a coordenação suspendeu a torcida e você teve que pedir desculpas no microfone.'); } }
  ]
});

B.ev({
  id: 'sc_simulado', min: 15, max: 20, p: 0.09, icon: '📝', title: 'Simulado do ENEM',
  cond: G => G.country === 'BR' && G.edu.stage === 'medio' && (G.edu.year || 0) >= 1,
  text: 'A escola aplicou um simulado do ENEM num sábado de manhã. Cinco horas de prova, um lanche de bolacha e o barulho do ventilador.',
  choices: [
    { t: 'Fazer a sério, do começo ao fim', fx: () => { S('int', 2); nota(3); S('hap', -2);
      const est = simEst(30); B.setFlag('sc_simulado', est);
      if (est >= 750) return ok(`Estimativa de ${est} pontos! A coordenação colou seu nome no mural.`);
      if (est >= 550) return `Estimativa de ${est} pontos. Dá para sonhar, mas precisa caprichar na redação.`;
      return ruim(`Estimativa de ${est} pontos. Pelo menos agora você sabe onde está. A coordenação chamou de "ponto de partida".`); } },
    { t: 'Chutar tudo e dormir na carteira', fx: () => { S('hap', 3); nota(-2); const est = simEst(-120); B.setFlag('sc_simulado', est);
      return `Você chutou tudo em 40 minutos e dormiu o resto. Estimativa: ${est} pontos. O fiscal te acordou na saída e perguntou se era para o ano que vem.`; } },
    { t: 'Caprichar só na redação', fx: () => { B.skill('escrita', 4); S('int', 1);
      if (estudo(0)) { nota(2); return ok('Sua redação citou um filósofo, um dado e uma experiência no ônibus. O corretor escreveu "promissor" com caneta verde. O motorista do ônibus nunca soube que foi citado.'); }
      return 'Sua redação fugiu um pouco do tema e entrou num desabafo sobre a fila do bandejão da vida. O corretor escreveu "?".'; } }
  ]
});
function simEst(b) { return Math.round(B.clamp(500 + (int() - 50) * 4 + (nt() - 50) * 3 + b + B.rand(-40, 40), 300, 960)); }

B.ev({
  id: 'sc_feira_cultural', min: 14, max: 20, p: 0.06, icon: '🌎', title: 'Feira cultural',
  cond: em('medio'),
  setup: G => { const ks = Object.keys(B.COUNTRIES).filter(k => k !== 'BR' && k !== G.country); const k = B.pick(ks); return k ? { C: B.COUNTRIES[k], a: artPais(k) } : null; },
  text: (G, c) => `Feira cultural da escola: sua sala tirou ${c.a}${c.C.name} ${c.C.flag} no sorteio. Vocês têm uma semana para montar um estande "autêntico".`,
  choices: [
    { t: 'Cozinhar um prato típico', fx: () => { B.skill('culinaria', 3);
      if (L(0.55)) { pop(4); S('hap', 4); return ok('O prato fez fila no estande e acabou em 15 minutos. Um senhor que nasceu lá provou, pensou e perguntou o que era.'); }
      return 'O prato ficou com gosto do que tem em casa. A professora comeu dois e deu ponto em Geografia.'; } },
    { t: 'Ensaiar uma dança típica', fx: () => { B.skill('danca', 3);
      if (charme(0.45)) { pop(5); S('hap', 4); return ok('A dança arrancou aplausos e um "bis!" da diretora. O estande ganhou o prêmio de mais animado.'); }
      pop(1); return 'Metade da sala ensaiou uma dança, a outra metade ensaiou outra. Na apresentação, as duas aconteceram ao mesmo tempo. Alguém da plateia perguntou se lá era sempre assim.'; } },
    { t: 'Fazer um painel de curiosidades', fx: (G, c) => { S('int', 2); nota(3); return `Você leu tanto sobre ${c.a}${c.C.name} que agora sabe a moeda, o prato nacional e a previsão do tempo de lá. Menção honrosa no painel.`; } }
  ]
});

B.ev({
  id: 'sc_vizprof_1', min: 12, max: 20, p: 0.05, icon: '🏠', dx: 'Um professor de vizinho', title: 'Vizinhança nova',
  cond: G => fundII(G) || G.edu.stage === 'medio',
  setup: () => ({ pf: prof() }),
  text: (G, c) => `Um caminhão de mudança parou na casa ao lado e quem desceu foi ${c.pf.n}, ${oProf(c.pf)} de Matemática mais ${c.pf.g === 'f' ? 'brava' : 'bravo'} da escola. Agora vocês são vizinhos.`,
  choices: [
    { t: 'Cumprimentar todo dia com um sorriso', fx: (G, c) => { B.setFlag('sc_vizprof', { n: c.pf.n, g: c.pf.g, k: 'amigo' }); nota(3); pop(-1); return `Você virou ${B.g('o vizinho', 'a vizinha')} mais educad${B.o()} do quarteirão. ${c.pf.n} já te deu bom-dia na sala, na frente de todo mundo.`; } },
    { t: 'Pedir ajuda com a lição no portão', fx: (G, c) => { B.setFlag('sc_vizprof', { n: c.pf.n, g: c.pf.g, k: 'aluno' });
      if (estudo(0.1)) { nota(6); S('int', 3); return ok('Virou rotina: dúvida no portão, explicação de dez minutos e um "isso cai na prova, hein". Sua nota disparou.'); }
      nota(2); return 'A ajuda virou uma aula de duas horas no portão, enquanto o seu sorvete derretia. Valeu, mas cansou.'; } },
    { t: 'Evitar a todo custo', fx: (G, c) => { B.setFlag('sc_vizprof', { n: c.pf.n, g: c.pf.g, k: 'fuga' }); S('hap', -1); return 'Você passou a sair pelos fundos e a espiar pela cortina antes de abrir o portão. Num sábado, os dois espiaram na mesma hora. Vocês nunca falaram disso.'; } }
  ]
});

B.ev({
  id: 'sc_vizprof_2', min: 12, max: 22, p: 0.45, icon: '👀', dx: 'O flagra do professor vizinho', title: 'Flagra do vizinho',
  cond: G => !!(G.flags.sc_vizprof && G.flags.sc_vizprof.n) && !G.flags.sc_vizprof_fim && (fundII(G) || G.edu.stage === 'medio'),
  setup: () => ({ v: B.flag('sc_vizprof'), s: B.pick(['cantando sertanejo no karaokê do churrasco da família', 'saindo de fininho para uma festa na véspera da prova', 'jogando videogame às 3h da manhã com o som no máximo', 'dançando sozinh' + B.o() + ' na laje achando que ninguém via']) }),
  text: (G, c) => `${c.v.n} te viu ${c.s}. Amanhã tem aula ${c.v.g === 'f' ? 'dela' : 'dele'}.`,
  choices: [
    { t: 'Fingir que não era você', fx: (G, c) => { B.setFlag('sc_vizprof_fim', true);
      if (L(0.35 + (c.v.k === 'fuga' ? 0.1 : 0))) return 'Você jurou que era um primo seu, muito parecido. Não colou totalmente, mas o assunto morreu.';
      pop(-2); nota(-2); return ruim(`Na aula, ${c.v.n} comentou: "uns estudam, outros fazem show às 3h". A sala inteira olhou para você.`); } },
    { t: 'Chamar pra participar', fx: (G, c) => { B.setFlag('sc_vizprof_fim', true);
      if (charme(0.4 + (c.v.k === 'amigo' ? 0.15 : 0))) { nota(3); pop(5); return ok(`${c.v.n} topou, cantou uma música de abertura de novela e foi a sensação da noite. Na segunda, fez a chamada sem voz.`); }
      return `${c.v.n} recusou com educação e fechou a janela. Cinco minutos depois a janela abriu dois dedos, para ouvir o refrão.`; } },
    { t: 'Pedir desculpas no portão', fx: (G, c) => { B.setFlag('sc_vizprof_fim', true); S('karma', 2); nota(1); return `Você pediu desculpas e ganhou um sermão de quinze minutos e um pedaço de bolo de cenoura. Ser vizinh${B.o()} de ${c.v.g === 'f' ? 'professora' : 'professor'} rende bolo e tira ponto.`; } }
  ]
});

B.ev({
  id: 'sc_apelido_pegou', min: 14, max: 22, p: 0.06, icon: '🏷️', title: 'O apelido pegou',
  cond: em('medio', 'tecnico'),
  setup: () => B.pick([
    { i: 'tropeçou na escada na frente da escola inteira', ap: 'Escorrega' },
    { i: 'espirrou no microfone durante uma apresentação', ap: 'Atchim' },
    { i: 'chamou a professora de "mãe" sem querer', ap: B.g('Filhinho', 'Filhinha') },
    { i: 'dormiu na aula e falou "mais cinco minutos" em voz alta', ap: 'Soneca' },
    { i: 'apareceu com um corte de cabelo ousado', ap: 'Cotonete' }
  ]),
  text: (G, c) => `Depois que você ${c.i}, a sala inteira passou a te chamar de "${c.ap}". Já tem até figurinha no grupo da turma.`,
  choices: [
    { t: 'Assumir o apelido com orgulho', fx: (G, c) => { pop(5); S('hap', 2); B.setFlag('sc_apelido', c.ap); return ok(`Você começou a assinar "${c.ap}" nas provas. Uma professora corrigiu a prova inteira e só no fim perguntou quem era.`); } },
    { t: 'Pedir pra turma parar', fx: () => {
      if (charme(0.4)) { pop(1); return ok('Você falou sério com a turma e, surpreendentemente, o pessoal respeitou. O apelido sumiu em uma semana. De vez em quando alguém começa a falar e tosse.'); }
      S('hap', -3); return 'Pedir para parar só aumentou o uso. Dois pararam. Um deles é quem tinha inventado.'; } },
    { t: 'Conversar com a coordenação', fx: () => { S('karma', 2); S('hap', 1); pop(-1); return 'Quando a zoeira começou a passar do ponto, você procurou a coordenação. Rolou uma conversa com a turma sobre limites e o clima melhorou bastante.'; } },
    { t: 'Inventar um apelido pra quem começou', fx: () => {
      if (L(0.4)) { pop(4); S('karma', -2); return 'Seu contra-apelido pegou mais que o original. Até o diretor já tem um, e parece que gostou.'; }
      pop(-4); S('karma', -3); return ruim('O contra-apelido não pegou e ainda pareceu maldade. A turma ficou do lado do outro.'); } }
  ]
});

B.ev({
  id: 'sc_aula_vaga', min: 14, max: 21, p: 0.07, once: false, icon: '🪑', title: 'Aula vaga',
  cond: em('medio'),
  fx: () => { S('hap', 2); return B.pick([
    'O professor de Química faltou. A sala virou uma mistura de karaokê, dormitório e casa de apostas.',
    'Aula vaga! Metade da turma foi para a quadra, a outra metade jogou truco no fundão. Você foi ' + B.g('o juiz', 'a juíza') + '.',
    'Na aula vaga alguém trouxe uma caixa de som e o corredor virou pista de dança até a coordenadora aparecer.',
    'Aula vaga e chuva lá fora: a sala inteira cochilou ao som da goteira. Paz.'
  ]); }
});

B.ev({
  id: 'sc_professor_bravo', min: 12, max: 21, p: 0.06, icon: '😠', title: 'O celular que tocou',
  cond: G => fundII(G) || G.edu.stage === 'medio',
  setup: () => ({ pf: prof() }),
  text: (G, c) => `${c.pf.n} é famos${c.pf.g === 'f' ? 'a' : 'o'} por expulsar gente da sala por qualquer coisa. Um celular tocou funk no volume máximo e ${pEle(c.pf)} está olhando direto para a sua carteira. Não era o seu.`,
  choices: [
    { t: 'Provar sua inocência', fx: (G, c) => {
      if (charme(0.4) || cabeca(-0.1)) { pop(-2); return ok('Você mostrou seu celular desligado e apontou o verdadeiro culpado com o olhar. O dono do celular mudou o toque. Agora é o seu nome, gritado.'); }
      nota(-1); return ruim(`Você explicou, mas ${pEle(c.pf)} disse "não quero saber" e te mandou para fora junto com o dono do celular. No corredor, o dono do celular pediu desculpas e mostrou o resto da playlist.`); } },
    { t: 'Assumir a culpa pelo colega', fx: () => { S('karma', 3); pop(5); nota(-2); return 'Você assumiu a culpa e foi para a coordenação. Desde então, o colega guarda para você o melhor lugar da fila do lanche.'; } },
    { t: 'Segurar o riso', fx: () => {
      if (L(0.4)) return 'Você segurou o riso com tanta força que chorou. Perguntaram se estava tudo bem em casa.';
      pop(3); nota(-3); return ruim('Você explodiu numa gargalhada e foi parar fora de sala. O fundão te aplaudiu pela janela.'); } }
  ]
});

B.ev({
  id: 'sc_feira_profissoes', min: 14, max: 20, p: 0.07, icon: '🧭', title: 'Feira de profissões',
  cond: em('medio'),
  text: 'A escola organizou uma feira de profissões com estandes de várias áreas. Dá tempo de visitar só um com calma antes do sinal.',
  choices: [
    { t: 'Saúde (tem um esqueleto de plástico)', fx: () => { B.setFlag('sc_vocacao', 'saude'); S('int', 1); return 'Você segurou um coração de plástico e mediu a pressão de um colega: 12 por 8 de pressão, 20 por 10 de ansiedade.'; } },
    { t: 'Tecnologia (tem óculos de realidade virtual)', fx: () => { B.setFlag('sc_vocacao', 'tec'); B.skill('programacao', 3); return 'Você pôs os óculos de realidade virtual, gritou com um dinossauro e derrubou um banner. Mas aprendeu o que é algoritmo.'; } },
    { t: 'Direito (tem bala de graça)', fx: () => { B.setFlag('sc_vocacao', 'direito'); S('hap', 2); return 'Um advogado explicou o curso por 40 minutos. Você aprendeu o que é "data venia" e pegou dez balas. Uma delas ainda está no bolso da calça da escola.'; } },
    { t: 'Artes (tem argila)', fx: () => { B.setFlag('sc_vocacao', 'artes'); B.skill('desenho', 3); S('hap', 3); return 'Você fez um vaso de argila que parecia um pato. A expositora perguntou quanto. O pato está hoje na sala dela.'; } }
  ]
});

B.ev({
  id: 'sc_leitura_obrigatoria', min: 14, max: 20, p: 0.07, icon: '📚', title: 'Leitura obrigatória',
  cond: em('medio'),
  text: 'Prova sobre o livro da lista do vestibular na sexta: um romance clássico do século retrasado, 200 páginas, sobre ciúme e uma dúvida que ninguém resolve até hoje.',
  choices: [
    { t: 'Ler o livro inteiro', fx: () => { S('int', 3); B.skill('escrita', 2);
      if (estudo(0.05)) { nota(5); return ok('Você leu tudo e formou uma opinião fortíssima. Agora discute com quem discorda no intervalo.'); }
      nota(1); return 'Você leu, mas cochilou em três capítulos. Na prova, sabia o começo e o fim. Do meio, inventou um cavalo. A professora procurou o cavalo a noite inteira.'; } },
    { t: 'Ler o resumo da internet', fx: () => {
      if (L(0.5)) { nota(1); return 'O resumo rendeu um 6. Você não sabe o nome de nenhum personagem secundário, mas sobreviveu.'; }
      nota(-6); return ruim('O resumo era de outro livro. Você escreveu duas páginas sobre um navio que não existe na história.'); } },
    { t: 'Ver a adaptação na TV', fx: () => {
      if (L(0.45)) { nota(2); S('hap', 3); return 'A adaptação ajudou bastante, mas você citou o nome do ator no lugar do personagem. A professora riu e deu meio ponto.'; }
      nota(-3); return 'A adaptação mudou o final. A sua nota também.'; } }
  ]
});

B.ev({
  id: 'sc_aula_online', min: 14, max: 35, p: 0.05, icon: '💻', title: 'Aula online',
  cond: em('medio', 'tecnico', 'facul'),
  text: () => `A aula de hoje foi online por causa de um temporal. Câmera desligada, microfone no mudo e você ainda de pijama, deitad${B.o()} na cama.`,
  choices: [
    { t: 'Participar de verdade', fx: () => { nota(3); S('int', 1); return 'Você abriu a câmera, respondeu duas perguntas e o professor quase chorou de emoção. Era a única pessoa visível.'; } },
    { t: 'Deixar rodando e voltar a dormir', fx: () => {
      if (L(0.5)) { S('hap', 3); return 'Ninguém percebeu. Você acordou com a aula encerrada e um resumo automático que ninguém vai ler.'; }
      pop(-3); nota(-2); return ruim('O professor fez chamada oral. Você acordou com seu nome repetido sete vezes e respondeu "mãe?" com o microfone aberto.'); } },
    { t: 'Mandar memes no chat', fx: () => {
      if (L(0.55)) { pop(4); S('hap', 3); return ok('Seus memes salvaram a aula. Até o professor mandou um emoji de risada.'); }
      nota(-2); return 'Você mandou o meme no chat da turma, não no grupo dos amigos. O meme era sobre o professor.'; } }
  ]
});

B.ev({
  id: 'sc_carteirinha', min: 13, max: 30, p: 0.05, icon: '🪪', title: 'Carteirinha de estudante',
  cond: em('medio', 'tecnico', 'facul'),
  fx: () => { S('hap', 2); return B.pick([
    'Você fez sua carteirinha de estudante. A foto ficou parecendo ficha policial, mas a meia-entrada no cinema compensa tudo.',
    `Você usou a carteirinha de estudante pela primeira vez no cinema e se sentiu adult${B.o()} e econômic${B.o()} ao mesmo tempo.`,
    'A moça do cinema olhou sua carteirinha, olhou para você, olhou de novo e deixou passar. A foto não te faz justiça.'
  ]); }
});

B.ev({
  id: 'sc_formatura_1', min: 16, max: 22, p: 0.32, icon: '💸', title: 'Comissão de formatura',
  cond: G => G.edu.stage === 'medio' && (G.edu.year || 0) >= 2,
  text: 'Terceirão! A comissão de formatura apresentou o pacote: baile, fotos, camiseta e um álbum que custa mais que um carro usado. Parcelado em 12 vezes, claro.',
  choices: [
    { t: 'Entrar na comissão', fx: () => { B.setFlag('sc_comissao', true);
      if (charme(0.45)) { pop(5); return ok('Você organizou rifa, bingo e uma festa junina fora de época. O baile ficou mais barato. A rifa era de um liquidificador, e quem ganhou foi o porteiro, que nem tinha comprado.'); }
      pop(-3); S('hap', -3); return 'Ser da comissão é ouvir reclamação 24 horas por dia no grupo da turma. Você saiu com olheiras, o contato de dois buffets e uma opinião sobre guardanapo.'; } },
    { t: 'Só pagar as parcelas', fx: () => {
      if (paisPagam(1500)) { paisBond(-1); return 'Sua família pagou as parcelas, entre suspiros. O baile está garantido.'; }
      if (B.pay(B.price(1500))) return 'Você pagou as parcelas do próprio bolso. Doeu, mas o baile está garantido.';
      return `Ninguém em casa tinha dinheiro para o pacote. Você vai ao baile como convidad${B.o()} de um amigo, e está ótimo assim.`; } },
    { t: 'Pular a festa', fx: () => { B.setFlag('sc_formatura_skip', true); S('hap', -2); return 'Você decidiu não participar. Vai buscar o diploma numa terça-feira qualquer, na secretaria, de chinelo.'; } }
  ]
});

B.ev({
  id: 'sc_ultimo_dia', min: 16, max: 22, p: 0.3, icon: '✍️', title: 'Último dia de aula',
  cond: G => G.edu.stage === 'medio' && (G.edu.year || 0) >= 2,
  fx: () => { S('hap', 3); return B.pick([
    'Último dia de aula do Ensino Médio: todo mundo assinou a camiseta de todo mundo. A sua tem até a assinatura da tia da cantina.',
    'No último dia, a turma tirou uma foto na escadaria e cantou a música da formatura antes da hora. O porteiro chorou.',
    'Você deu uma última volta pela escola e ficou com saudade até do bebedouro que dava choque.'
  ]); }
});

B.ev({
  id: 'sc_formatura_2', min: 16, max: 24, p: 0.85, icon: '💃', dx: 'O baile de formatura', title: 'Baile de formatura',
  cond: G => formou(G, 2) && !G.flags.sc_grad.eja && !G.flags.sc_formatura_skip,
  setup: () => ({ p: par() || one(B.npcs('avo')) }),
  text: () => `Noite do baile de formatura! ${B.g('Terno alugado e gravata torta', 'Vestido escolhido depois de 14 provas')}, salão decorado e uma família inteira chorando antes mesmo da valsa.`,
  choices: [
    { t: () => `Discursar como ${B.g('orador', 'oradora')} da turma`, cond: () => nt() >= 65 || !!B.flag('sc_comissao'), fx: () => { baile(); S('hap', 6);
      if (charme(0.45) || cabeca(0)) { pop(5); B.memory('Discurso no baile de formatura', '🎤'); return ok('Seu discurso misturou piada, uma homenagem à tia da cantina e um agradecimento que fez até o professor de Matemática chorar.'); }
      return 'Você esqueceu a segunda página do discurso e improvisou um "valeu, galera". Foi o discurso mais sincero da noite.'; } },
    { t: 'Dançar a valsa com a família', cond: (G, c) => !!c.p, fx: (G, c) => { baile(); B.bond(c.p, 10); S('hap', 6); return ok(`Você dançou a valsa com ${seu(c.p)} e pisou no pé umas quatro vezes. Na foto, vocês estão contando "um, dois, três" com a boca.`); } },
    { t: 'Causar com o look', fx: () => { baile();
      if (charme(0.5)) { S('look', 2); pop(6); S('hap', 5); return ok(`${B.g('Seu terno', 'Seu vestido')} roubou a cena. Teve fila para tirar foto com você.`); }
      pop(2); S('hap', -1); return `${B.g('O terno alugado', 'O vestido')} rasgou na primeira música. Você dançou o resto da noite com um casaco amarrado na cintura. Lá pela meia-noite, mais duas pessoas tinham amarrado também.`; } },
    { t: 'Dançar até o último minuto', fx: () => { baile(); S('hap', 8); S('hea', -2); return 'Você dançou até o DJ desligar o som e o garçom recolher as cadeiras. Chegou em casa com o sapato na mão. Um era seu.'; } }
  ]
});
function baile() { B.memory('Baile de formatura do Ensino Médio', '💃'); }

// =====================================================================
// CURSO TÉCNICO
// =====================================================================

const TEC_EST = {
  t_enfermagem: 'num posto de saúde, medindo pressão e ouvindo histórias de vida', t_ti: 'no suporte de uma empresa, onde 90% dos chamados se resolvem desligando e ligando de novo',
  t_mecanica: 'numa oficina, debaixo de um carro que faz um barulho que ninguém sabe explicar', t_eletrica: 'numa empresa de manutenção elétrica, onde tudo tem etiqueta de "não mexa"',
  t_estetica: 'num salão de beleza onde a clientela fala mais alto que o rádio', t_seguranca: 'numa obra onde ninguém quer usar capacete',
  t_logistica: 'num centro de distribuição com 4 mil caixas e uma planilha que trava', t_cozinha: 'na cozinha de um restaurante onde o chef grita "SIM, CHEF" sozinho'
};
const TEC_PRAT = {
  t_enfermagem: 'aplicar injeção numa laranja (e depois num colega voluntário)', t_ti: 'montar um computador do zero com peças de quatro marcas diferentes',
  t_mecanica: 'desmontar e remontar um motor sem sobrar parafuso', t_eletrica: 'instalar um quadro de luz sem apagar o quarteirão',
  t_estetica: 'fazer uma maquiagem completa em 30 minutos', t_seguranca: 'simular uma evacuação de incêndio com a turma inteira',
  t_logistica: 'organizar um estoque bagunçado contra o relógio', t_cozinha: 'fazer um molho holandês sem talhar'
};
const vagaPara = (major, edu) => {
  const C = B.sys.career; if (!C || !C.check) return null;
  const ok1 = j => !j.pt && !j.concurso && j.req && (j.req.edu || 0) <= edu && j.req.major && j.req.major.includes(major) && !C.check(j).length;
  const all = B.JOBS.filter(ok1);
  return one(all.filter(j => (j.req.edu || 0) === edu)) || one(all);
};

B.ev({
  id: 'sc_tec_estagio', min: 16, max: 45, p: 0.22, icon: '🧰', title: 'Estágio do técnico',
  cond: em('tecnico'),
  setup: () => ({ d: TEC_EST[E().major] || 'numa empresa da cidade', m: E().major }),
  text: (G, c) => `Começou o estágio obrigatório do curso: você está ${c.d}. Bolsa-auxílio de ${reais(500)} por mês e muita coisa para aprender.`,
  choices: [
    { t: 'Dar o sangue', fx: (G, c) => { ganha(6000); nota(6); S('hea', -2);
      if (L(0.45 + (nt() - 50) / 150)) { B.setFlag('sc_estagio_efetivar', c.m); return ok('Seu supervisor disse que, quando você se formar, a vaga é sua. Anotou o seu nome num papel e prendeu o papel no monitor. Está lá há dois meses.'); }
      return ok('Você trabalhou duro, aprendeu muito e recebeu a bolsa do ano inteiro. O supervisor sabe o seu nome, e no estágio isso já é muito.'); } },
    { t: 'Fazer o mínimo', fx: () => { ganha(6000); nota(-2); S('hap', 3); return `Você cumpriu as horas, fez cara de ocupad${B.o()} e descobriu onde fica o café. No relatório final, isso virou "mapeamento de processos".`; } },
    { t: 'Fazer amizade com a equipe toda', fx: () => { ganha(6000);
      if (charme(0.5)) { S('karma', 1); const n = novo('amigo', { age: B.age() + B.rand(2, 15) }); return ok(`Você virou a alma do setor e ganhou ${B.gp(n, 'um amigo', 'uma amiga')} para a vida: ${B.first(n)}. No crachá, os dois estão de olho fechado.`); }
      return 'Você tentou se enturmar, mas o setor só conversa sobre futebol de várzea. Você aprendeu a escalação de três times amadores.'; } }
  ]
});

B.ev({
  id: 'sc_tec_pratica', min: 16, max: 45, p: 0.16, icon: '🔧', title: 'Aula prática',
  cond: em('tecnico'),
  setup: () => ({ d: TEC_PRAT[E().major] || 'resolver um problema real em 40 minutos' }),
  text: (G, c) => `Aula prática valendo nota: ${c.d}. O professor está de braços cruzados, com o cronômetro na mão.`,
  choices: [
    { t: 'Com calma e técnica', fx: () => {
      if (estudo(0.1)) { nota(7); S('int', 2); return ok('Execução perfeita. O professor descruzou os braços, que é o sinal máximo de aprovação dele.'); }
      nota(-2); return 'Você fez tudo certinho... até o último passo. O professor apontou, sem dizer nada, para a única peça que ficou na mesa.'; } },
    { t: 'No improviso', fx: () => {
      if (L(0.45)) { nota(4); S('hap', 3); return ok('O improviso funcionou e você ainda inventou um jeito mais rápido. O professor anotou no caderninho.'); }
      nota(-4); return ruim('O improviso deu errado de um jeito tão criativo que virou exemplo na aula seguinte. De como não fazer.'); } },
    { t: 'Pedir ajuda pro colega mais experiente', fx: () => { nota(3);
      if (L(0.5)) { const n = amizade(cg()); return `Você aprendeu um truque que não estava na apostila e ganhou a amizade de ${B.first(n)}, que jurou ter inventado o truque numa terça-feira.`; }
      return 'Você aprendeu um truque que não estava na apostila. O colega pediu para não contar que ele também aprendeu assim.'; } }
  ]
});

B.ev({
  id: 'sc_tec_churrasco', min: 17, max: 45, p: 0.07, icon: '🍖', title: 'Papo de churrasco',
  cond: em('tecnico'),
  setup: () => ({ p: one(B.npcs(['tio', 'primo', 'avo'])) }),
  text: (G, c) => `No churrasco de domingo, ${c.p ? seu(c.p) : 'um parente distante'} perguntou bem alto: "E quando é que vai fazer uma faculdade de verdade?" A picanha parou no ar.`,
  choices: [
    { t: 'Explicar o curso com calma', fx: (G, c) => {
      if (charme(0.45) || cabeca(-0.05)) { if (c.p) B.bond(c.p, 2); S('hap', 3); return ok('Você explicou o mercado, a empregabilidade e o salário inicial. O parente ficou em silêncio e depois pediu para você dar uma olhada no chuveiro dele.'); }
      return '"Ah, mas faculdade é faculdade", respondeu, encerrando o debate com um pedaço de linguiça.'; } },
    { t: 'Citar o salário médio da área', fx: (G, c) => { S('hap', 4); if (c.p) B.bond(c.p, -2); return 'Você citou números. Três primos que estão na faculdade ficaram pensativos olhando para o prato.'; } },
    { t: 'Mudar o assunto pro futebol', fx: () => { S('hap', 1); return 'Você puxou o clássico de domingo e a família esqueceu tudo em segundos. No portão, na despedida, lembraram.'; } }
  ]
});

B.ev({
  id: 'sc_tec_projeto', min: 17, max: 46, p: 0.35, icon: '🛠️', title: 'Projeto final do técnico',
  cond: G => G.edu.stage === 'tecnico' && ultimoAno(G),
  text: () => `Último semestre de ${curso()}: o projeto final precisa resolver "um problema real da comunidade". A banca é o professor mais exigente do curso.`,
  choices: [
    { t: 'Projeto ambicioso', fx: () => {
      if (cabeca(0)) { nota(8); S('int', 3); S('hap', 5); B.memory('Projeto final premiado no técnico', '🛠️'); return ok('Seu projeto resolveu de verdade um problema do bairro. Nota máxima e entrevista na rádio comunitária.'); }
      nota(-3); return `O projeto era grande demais para seis meses. A banca elogiou a ideia e mandou "amadurecer". Aprovad${B.o()} raspando.`; } },
    { t: 'Projeto simples e bem feito', fx: () => { nota(5); return 'Simples, funcional e bem documentado. A banca aprovou sem perguntas e passou os quinze minutos que sobraram falando de almoço.'; } },
    { t: 'Reaproveitar o projeto de um veterano', fx: () => { S('karma', -3);
      if (L(0.4)) { nota(2); return 'Ninguém percebeu. Mas o rodapé tinha o nome do veterano, e você apagou bem a tempo.'; }
      nota(-10); return ruim('O professor reconheceu o projeto: ele mesmo tinha dado nota àquele trabalho três anos antes. Refazer em 30 dias.'); } }
  ]
});

B.ev({
  id: 'sc_formatura_tec', min: 17, max: 55, p: 0.8, icon: '🎓', title: 'Formatura do técnico',
  cond: G => formou(G, 3),
  text: 'Você concluiu o curso técnico! A cerimônia foi num auditório com o ar-condicionado no máximo e um mestre de cerimônias que errou o nome de metade da turma.',
  choices: [
    { t: 'Aceitar a vaga da empresa do estágio', cond: G => !!G.flags.sc_estagio_efetivar && !G.job, fx: G => {
      const d = vagaPara(G.flags.sc_estagio_efetivar, 3); B.setFlag('sc_estagio_efetivar', false);
      if (d) { const r = B.sys.career.hire(d, 'na empresa onde você fez estágio'); S('hap', 5); return { t: r.t, c: 'good' }; }
      return ok('A empresa do estágio ainda não tinha vaga aberta, mas prometeu te chamar. Seu currículo está no topo da pilha.'); } },
    { t: 'Subir no palco com a família gritando', fx: () => { paisBond(4); S('hap', 6); return 'Sua família gritou seu nome como se fosse gol em final de campeonato. O mestre de cerimônias errou seu nome do mesmo jeito.'; } },
    { t: 'Mandar currículos no mesmo dia', fx: () => { S('int', 1); S('hap', 3); return 'Você mandou 30 currículos antes da festa. Num deles, por engano, foi a receita do salpicão. Foi o único que responderam.'; } },
    { t: 'Comemorar com a turma', fx: () => { S('hap', 7); B.money(-B.price(80)); return 'A turma fechou um rodízio de pizza e você comeu 23 pedaços. Técnico em rodízio, também.'; } }
  ]
});

// =====================================================================
// FACULDADE (17+)
// =====================================================================

B.ev({
  id: 'sc_calourada', min: 17, max: 40, p: 0.3, icon: '🎉', title: 'Calourada',
  cond: G => G.edu.stage === 'facul' && (G.edu.year || 0) <= 1, // a escola vira o ano antes do sorteio: no primeiro ano ele já chega valendo 1
  text: () => `Calourada de ${curso()}! Tema da festa: "Anos 2000". Ingresso com desconto para quem vier fantasiad${B.o()}.`,
  choices: [
    { t: () => `Ir fantasiad${B.o()} caprichando`, fx: () => {
      if (charme(0.5)) { const n = amizade(cg()); pop(6); S('hap', 6); return ok(`Sua fantasia ganhou o concurso da noite e você saiu de lá com ${B.gp(n, 'um amigo novo', 'uma amiga nova')}: ${B.first(n)}.`); }
      pop(2); S('hap', 3); return 'Você foi a única pessoa fantasiada. Um segurança pediu informação para você, achando que era da produção.'; } },
    { t: 'Vender geladinho na porta', fx: () => { const v = ganha(B.rand(200, 500)); B.skill('culinaria', 2); return `Enquanto a festa rolava, você vendeu geladinho na porta. Saiu com ${v} e o apelido de "Geladinho". Vai constar no convite de formatura.`; } },
    { t: 'Ir embora cedo pra estudar', fx: () => { nota(3); pop(-3); S('int', 1); return `Você foi embora à meia-noite para estudar ${disciplina()}. No ponto de ônibus, de fantasia de disquete, leu o capítulo 2 inteiro.`; } }
  ]
});

B.ev({
  id: 'sc_trote', min: 17, max: 40, p: 0.3, icon: '🖌️', title: 'Trote dos veteranos',
  cond: G => G.edu.stage === 'facul' && (G.edu.year || 0) <= 1 && G.evDone.x_trote == null,
  text: 'Na porta do prédio, um grupo de veteranos espera os calouros com tinta guache, um megafone e a "tradicional" lista de tarefas. Uma veterana avisa no megafone: "É opcional, tá? Ninguém é obrigado."',
  choices: [
    { t: 'Topar só a parte divertida', fx: () => { pop(4); S('hap', 4); return 'Você deixou pintarem um bigode de guache, cantou o grito do curso desafinado e ganhou um apelido. O bigode saiu na terceira lavada. O apelido, na formatura.'; } },
    { t: 'Recusar com educação', fx: () => { S('karma', 1);
      if (L(0.75)) { S('hap', 2); return ok('Você disse "valeu, mas eu passo". A veterana respeitou na hora e ainda te chamou para o churrasco de integração. No churrasco, foi ela quem apareceu de cara pintada.'); }
      pop(-2); return 'Uns veteranos resmungaram, mas a coordenação já tinha avisado que trote é opcional. Em uma semana ninguém lembrava mais disso.'; } },
    { t: 'Propor doar sangue no lugar', fx: () => { S('karma', 6); pop(5); S('hea', -1); return ok('A ideia pegou: a turma inteira foi ao hemocentro. Virou o trote oficial do curso. O veterano do megafone desmaiou só de ver a agulha.'); } }
  ]
});

B.ev({
  id: 'sc_padrinho', min: 17, max: 40, p: 0.1, icon: '🧑‍🎓', title: 'Apadrinhamento',
  cond: G => G.edu.stage === 'facul' && (G.edu.year || 0) <= 1,
  setup: () => { const g = cg(); return { g, n: nomeX(g), per: B.rand(5, 9) }; },
  text: (G, c) => `${c.n}, ${c.g === 'f' ? 'uma veterana' : 'um veterano'} do ${c.per}º período, resolveu te apadrinhar: promete resumos antigos, dicas sobre os professores e o segredo da melhor coxinha do campus.`,
  choices: [
    { t: 'Aceitar e seguir todos os conselhos', fx: (G, c) => { amizade(c.g, c.n); nota(4); pop(3); return ok(`Os resumos ${da(c.g)} ${c.n} eram ouro puro. A coxinha também.`); } },
    { t: 'Aceitar só a dica da coxinha', fx: () => { S('hap', 4); return 'A coxinha era mesmo a melhor do campus. Os resumos você usou para embrulhar a segunda.'; } },
    { t: 'Dispensar: prefiro me virar', fx: () => { S('int', 1); return `Você decidiu desbravar a faculdade sozinh${B.o()}. Descobriu que o professor de Estatística aceita consulta na prova. No último dia do semestre.`; } }
  ]
});

B.ev({
  id: 'sc_bandejao', min: 17, max: 40, p: 0.09, icon: '🍛', title: 'Bandejão',
  cond: em('facul', 'pos'),
  text: () => `O ${E().public ? 'bandejão da universidade' : 'restaurante universitário'} custa menos que uma passagem de ônibus. Cardápio de hoje: "estrogonofe de proteína" (não especificada), arroz, feijão e uma gelatina que treme sozinha.`,
  choices: [
    { t: 'Encarar o estrogonofe misterioso', fx: () => {
      if (L(0.65)) { S('hap', 3); return 'Estava ótimo! A moça da concha disse "hoje deu certo", e você preferiu não perguntar.'; }
      S('hea', -3); return ruim('O estrogonofe misterioso cobrou seu preço à tarde. Você conheceu todos os banheiros do campus.'); } },
    { t: 'Arroz, feijão e fé', fx: () => { S('hea', 1); return 'Arroz, feijão e salada. Na mesa do lado, quem pegou o estrogonofe olhava para o seu prato com inveja.'; } },
    { t: 'Encarar a fila do frango à milanesa', fx: () => { S('hap', 5); nota(-1); return 'Quarenta minutos de fila e o começo da aula perdido, mas você comeu o frango à milanesa mais disputado do estado. A aula era sobre gestão do tempo.'; } }
  ]
});

B.ev({
  id: 'sc_campus', min: 17, max: 40, p: 0.07, once: false, icon: '🏛️', title: 'Vida no campus',
  cond: em('facul'),
  fx: () => { S('hap', 1); return B.pick([
    'Você descobriu que a xerox do centro acadêmico fecha exatamente cinco minutos antes de você chegar. Todo santo dia.',
    'O professor passou a aula inteira lendo os slides. Eram 74. Você contou.',
    'Você cochilou na biblioteca e acordou com o carimbo de "devolução" estampado na bochecha.',
    'A turma criou um grupo chamado "Sobreviventes de ' + disciplina() + '". Já tem 300 figurinhas e zero resumos.',
    'Você atravessou o campus debaixo de chuva para descobrir que a aula tinha sido cancelada por e-mail às 6h da manhã.',
    'A cantina do prédio aumentou o preço do café. Um abaixo-assinado online já tem 2 mil assinaturas.'
  ]); }
});

B.ev({
  id: 'sc_rep_vaga', min: 17, max: 32, p: 0.08, icon: '🏠', title: 'Entrevista na república',
  cond: G => G.edu.stage === 'facul' && !G.flags.republica && G.evDone.x_republica == null,
  setup: () => ({ r: B.pick(['Toca do Tatu', 'Casa do Caos', 'Ninho das Corujas', 'Saudade da Mãe', 'Panela Velha']) }),
  text: (G, c) => `A república "${c.r}" tem uma vaga e marcou uma "entrevista": quatro moradores sentados num sofá rasgado te encarando, enquanto um deles segura uma prancheta.`,
  choices: [
    { t: 'Prometer lavar a louça toda semana', fx: (G, c) => {
      if (L(0.8)) { B.setFlag('republica'); B.setFlag('sc_rep', c.r); S('hap', 6); novo('amigo', { age: B.age() + B.rand(-1, 3) }); return ok(`Aprovad${B.o()} por unanimidade! Os moradores se emocionaram: fazia oito meses que ninguém lavava a louça.`); }
      return 'Os moradores desconfiaram da promessa. "Todo mundo diz isso", disse a pessoa da prancheta, riscando seu nome.'; } },
    { t: 'Contar suas melhores histórias', fx: (G, c) => {
      if (charme(0.5)) { B.setFlag('republica'); B.setFlag('sc_rep', c.r); S('hap', 6); return ok('Você contou a história do macaco do zoológico e ganhou a vaga na hora. Só depois perguntaram seu nome.'); }
      return 'Você contou suas histórias e os moradores preferiram o outro candidato, que tinha uma air fryer.'; } },
    { t: 'Desistir ao ver a geladeira', fx: () => { S('hap', 1); return 'Você abriu a geladeira para "conhecer a casa" e encontrou um pote com algo que se mexia. Agradeceu e foi embora.'; } }
  ]
});

B.ev({
  id: 'sc_rep_louca', min: 17, max: 35, p: 0.1, icon: '🍽️', title: 'A pia da república',
  cond: G => !!G.flags.republica && em('facul', 'pos')(G),
  setup: () => { const a = amigo(); const g = a ? a.g : cg(); return { g, n: a ? B.first(a) : nomeX(g) }; },
  text: (G, c) => `A pia da república atingiu um nível histórico: tem prato ali desde o semestre passado e uma panela que ganhou vida própria. ${c.n} jura que "não é ${c.g === 'f' ? 'dela' : 'dele'}".`,
  choices: [
    { t: () => `Lavar tudo sozinh${B.o()}`, fx: () => { S('karma', 3); S('hap', -4); S('hea', -1); return 'Você lavou 87 itens em três horas. No fundo da cuba apareceu um morador antigo da casa, em foto, segurando a mesma panela.'; } },
    { t: 'Criar uma escala na geladeira', fx: () => {
      if (charme(0.45)) { S('hap', 3); return ok('A escala funcionou! Por duas semanas inteiras. Na terceira, alguém lavou a escala.'); }
      S('hap', -2); return 'A escala virou mural de recados passivo-agressivos. Alguém escreveu "QUEM COMEU MEU IOGURTE?" em caneta vermelha.'; } },
    { t: 'Esconder sua louça no quarto', fx: () => { S('hap', 2); S('karma', -1); return 'Agora seu prato, seu copo e seu garfo moram numa caixa trancada no seu quarto. Na segunda-feira, você já tinha emprestado o garfo três vezes, com recibo.'; } }
  ]
});

B.ev({
  id: 'sc_rep_festa', min: 17, max: 32, p: 0.08, icon: '🔊', title: 'Festa na república',
  cond: G => !!G.flags.republica && G.edu.stage === 'facul',
  text: 'A república decidiu fazer a festa do ano: playlist de nove horas, um isopor de 200 litros e convite para o campus inteiro. A vizinha do lado já está de olho.',
  choices: [
    { t: 'Ser DJ da noite', fx: () => {
      if (charme(0.5)) { pop(6); S('hap', 6); return ok('Seu set misturou forró, funk e pop dos anos 2000. A pista não esvaziou nem quando acabou a luz.'); }
      S('hap', 3); return 'Você tocou a mesma música três vezes sem perceber. A galera achou que era de propósito e dançou todas.'; } },
    { t: 'Fazer as pazes antecipadas com a vizinha', fx: () => {
      if (charme(0.45)) { S('karma', 2); return ok('Você levou um pedaço de bolo e um convite para a vizinha. Ela veio, dançou e, às três, foi quem pediu para aumentar.'); }
      B.money(-B.price(300)); return ruim(`A vizinha não se comoveu, reclamou às 2h e a festa acabou. Multa do condomínio: ${reais(300)} para cada morador.`); } },
    { t: 'Dormir na casa de um amigo', fx: () => { S('hap', 1); nota(2); return `Você fugiu da festa e dormiu na casa de um amigo. Voltou descansad${B.o()} e encontrou a república coberta de confete.`; } }
  ]
});

B.ev({
  id: 'sc_greve_assembleia', min: 17, max: 40, p: 0.07, icon: '✊', title: 'Assembleia geral',
  cond: G => G.edu.stage === 'facul' && !!G.edu.public,
  setup: () => ({ p: par() }),
  text: 'Assembleia no ginásio para decidir se os estudantes aderem à greve dos professores. Seis horas de discussão, três questões de ordem e um microfone que só funciona se segurar torto.',
  choices: [
    { t: 'Discursar no microfone', fx: () => {
      if (charme(0.45)) { pop(6); polXP(3); return ok(`Seu discurso foi aplaudido de pé e virou vídeo nas redes do DCE. Tem gente te chamando de futur${B.o()} ${B.g('deputado', 'deputada')}.`); }
      pop(-1); return 'O microfone parou de funcionar na sua vez. Você gesticulou por dois minutos. Alguns aplaudiram por solidariedade.'; } },
    { t: 'Estudar enquanto todos discutem', fx: () => { nota(4); S('int', 2); return 'Com a greve, a biblioteca do centro ficou vazia e você estudou como nunca. Quando as aulas voltaram, estava semanas na frente.'; } },
    { t: 'Voltar pra casa da família', cond: (G, c) => !!c.p, fx: (G, c) => { paisBond(5); S('hap', 5); if (B.moraCom && B.moraCom(c.p)) return 'Você já morava em casa. Com a greve, passou a ser visto: no terceiro dia, tinha uma calha para limpar e uma lista na geladeira.'.replace('visto', B.g('visto', 'vista')); return 'Você aproveitou a greve para voltar para casa, comer comida de família e lavar roupa de graça. No terceiro mês, já perguntavam com jeitinho se a greve não ia acabar.'; } }
  ]
});

B.ev({
  id: 'sc_dce', min: 18, max: 40, p: 0.06, icon: '🏛️', title: 'Eleição do DCE',
  cond: em('facul'),
  text: 'Eleição do DCE! As chapas se chamam "Ousar Lutar", "Renova Já", "Café de Graça" e "Chapa Sem Nome Ainda". Uma delas te convidou para compor a chapa.',
  choices: [
    { t: 'Entrar na chapa "Café de Graça"', fx: () => {
      if (charme(0.4)) { B.setFlag('sc_dce'); pop(7); polXP(5); S('hap', 5); B.memory('Eleit' + B.o() + ' para o DCE', '🏛️'); return ok(`Vitória! Promessa número um: café de graça no prédio de aulas. A cafeteira chegou três meses depois. Ninguém nunca foi tão amad${B.o()}.`); }
      pop(2); return 'Sua chapa perdeu por 14 votos. O café de graça ficou para a próxima gestão. E para a próxima. E para a próxima.'; } },
    { t: 'Só votar', fx: () => { S('karma', 1); return 'Você leu as propostas de três chapas e votou na quarta, que tinha uma linha só: "consertar o bebedouro".'; } },
    { t: 'Votar nulo e reclamar o ano todo', fx: () => { S('hap', 1); return 'Você votou nulo e passou o ano reclamando da gestão. Na eleição seguinte, três chapas pediram o seu apoio.'; } }
  ]
});

B.ev({
  id: 'sc_ic_convite', min: 18, max: 40, p: 0.07, icon: '🔬', title: 'Convite para pesquisa',
  cond: G => G.edu.stage === 'facul' && !G.flags.research && nt() >= 55,
  setup: () => ({ pf: prof(true) }),
  text: (G, c) => `${c.pf.n} te chamou no fim da aula: "Gostei da sua prova. Quer fazer iniciação científica no meu laboratório? Tem bolsa." A bolsa é pequena, mas o título é grande.`,
  choices: [
    { t: 'Aceitar na hora', fx: () => { B.setFlag('research'); const v = ganha(4800); S('int', 3); nota(3); return ok(`Você entrou no laboratório: bolsa de ${v} no ano, uma mesa num canto e acesso à cafeteira dos doutorandos.`); } },
    { t: 'Negociar um tema que você goste', fx: (G, c) => { B.setFlag('research'); ganha(4800);
      if (cabeca(0.05)) { S('int', 4); S('hap', 3); return ok(`Você propôs pesquisar algo que realmente te interessa e ${pEle(c.pf)} topou! Isso quase nunca acontece.`); }
      S('int', 2); return `${B.cap(pEle(c.pf))} disse que o tema já está definido: "contagem de grãos de pólen em fotografias antigas". Você aceitou mesmo assim.`; } },
    { t: 'Recusar: quero aproveitar a faculdade', fx: () => { S('hap', 3); return 'Você agradeceu e recusou. Na sexta tinha festa da Atlética. O laboratório inteiro estava lá.'; } }
  ]
});

B.ev({
  id: 'sc_ic_lab', min: 18, max: 45, p: 0.1, icon: '🐁', title: 'Caos no laboratório',
  cond: G => !!G.flags.research && em('facul', 'pos')(G),
  setup: () => ({ s: B.pick(['O rato de laboratório "Sr. Pipoca" fugiu da gaiola', 'A estufa do laboratório desligou no fim de semana', 'O computador com dois anos de dados não liga mais', 'Você trocou as etiquetas de 40 amostras']) }),
  text: (G, c) => `${c.s}, e o seu experimento depende disso. A reunião com a orientação é amanhã às 8h.`,
  choices: [
    { t: 'Virar a noite consertando', fx: () => { S('hea', -3);
      if (estudo(0.1)) { nota(4); S('int', 3); B.incFlag('sc_artigo_pts'); return ok('Às 5h da manhã estava tudo resolvido. Às 8h, você apresentou com olheiras e orgulho. A resposta foi um "ok", que é o maior elogio que existe.'); }
      return 'Você virou a noite e piorou a situação. Às 8h contou a verdade, e ouviu que isso já tinha acontecido com todo mundo do laboratório.'; } },
    { t: 'Contar a verdade logo', fx: () => { S('karma', 2); nota(-1); return 'Você contou tudo. Houve um suspiro longo, uma contagem até dez e um "ciência é isso". Vocês recomeçaram juntos.'; } },
    { t: 'Transformar o erro em descoberta', fx: () => {
      if (L(0.2 + (int() - 50) / 200)) { B.incFlag('sc_artigo_pts', 2); S('int', 4); S('hap', 5); return ok('Analisando o erro, você encontrou um resultado inesperado. Sua orientação ficou pálida e disse: "Isso dá artigo."'); }
      return 'Não era uma descoberta. Era só um erro mesmo. Ganhou um nome bonito no relatório e uma lixeira própria.'; } }
  ]
});

B.ev({
  id: 'sc_monitoria_1', min: 18, max: 40, p: 0.07, icon: '🧑‍🏫', title: 'Vaga de monitoria',
  cond: G => G.edu.stage === 'facul' && nt() >= 62 && (G.edu.year || 0) >= 1,
  setup: () => ({ d: disciplina() }),
  text: (G, c) => `Abriu vaga de monitoria em ${c.d}. O trabalho: tirar dúvidas dos calouros duas vezes por semana. O pagamento: uma bolsinha e muita paciência.`,
  choices: [
    { t: 'Aceitar e levar a sério', fx: (G, c) => { B.setFlag('sc_monitor', c.d); ganha(3000); S('int', 3); nota(3); return ok(`Na primeira semana, você estudou de madrugada para saber responder de manhã. Os calouros te chamam de "${B.g('monitor', 'monitora')} salva-vidas".`); } },
    { t: 'Aceitar só pela bolsa', fx: (G, c) => { B.setFlag('sc_monitor', c.d); ganha(3000); S('hap', 2); return 'Você aceitou pela bolsa, mas acabou gostando. Um calouro acertou uma conta sozinho e você comemorou mais do que ele.'; } },
    { t: 'Recusar', fx: () => 'Você recusou. Sua paciência tem limite, e ele fica bem perto.' }
  ]
});

B.ev({
  id: 'sc_monitoria_2', min: 18, max: 42, p: 0.4, icon: '💰', dx: 'A proposta na monitoria', title: 'Proposta indecente',
  cond: G => !!G.flags.sc_monitor && G.edu.stage === 'facul',
  setup: () => ({ d: B.flag('sc_monitor') }),
  text: (G, c) => `Depois da monitoria de ${c.d}, um calouro te puxou de canto e, baixinho, ofereceu ${reais(500)} pelo gabarito da próxima prova.`,
  choices: [
    { t: 'Recusar e oferecer aula extra', fx: () => { S('karma', 5);
      if (L(0.6)) { S('hap', 4); return ok('Você recusou o dinheiro e ofereceu uma aula extra de graça. Ele passou com 7,5 e te deu uma caixa de bombom.'); }
      return 'Você recusou e ofereceu ajuda. Ele não apareceu na aula extra e reprovou. No semestre seguinte, sentou na primeira fila da monitoria, calado.'; } },
    { t: 'Aceitar o dinheiro', fx: () => { S('karma', -8);
      if (L(0.5)) { ganha(500); return 'Você vendeu o gabarito. O dinheiro entrou, e o calouro tirou 10. Na segunda-feira tinha quatro calouros na sua porta, com a mesma cara de quem precisa conversar.'; }
      nota(-10); B.setFlag('sc_monitor', false); return ruim('O professor trocou a prova na última hora e descobriu o esquema. Você perdeu a monitoria e ganhou uma advertência.'); } },
    { t: 'Levar o caso à coordenação', fx: () => { S('karma', 3); pop(-3); return 'Você levou o caso à coordenação. O calouro tomou uma advertência e você ganhou fama de incorruptível. Na cantina, a conversa muda de assunto quando você senta.'; } }
  ]
});

const INTER = ['PT', 'US', 'JP'];
B.ev({
  id: 'sc_intercambio_1', min: 18, max: 40, p: 0.07, icon: '🌍', title: 'Edital de intercâmbio',
  cond: G => G.edu.stage === 'facul' && !ultimoAno(G) && !G.flags.exchange && !G.flags.sc_inter && (G.edu.year || 0) >= 1 && INTER.every(k => B.COUNTRIES[k]),
  text: 'Saiu o edital de intercâmbio com bolsa parcial! São três destinos possíveis, e a seleção considera a nota e uma carta de motivação. Para onde você se inscreve?',
  choices: [
    ...INTER.map(k => ({ t: () => `${B.COUNTRIES[k].flag} ${B.COUNTRIES[k].name}`, cond: () => B.G.country !== k, fx: () => inter(k) })),
    { t: 'Não me inscrever', fx: () => 'Você decidiu ficar. Alguém precisa regar as plantas e alimentar o gato do vizinho.' }
  ]
});
function inter(k) {
  const C = B.COUNTRIES[k];
  const p = 0.35 + (nt() - 50) / 100 + (int() - 50) / 200 + (k === 'PT' ? 0.1 : 0) + (k === 'US' && B.skill('ingles') > 40 ? 0.1 : 0) + (k === 'JP' && B.skill('japones') > 30 ? 0.15 : 0);
  if (!L(p)) return ruim('Sua carta de motivação foi elogiada, mas alguém com nota maior ficou com a vaga. A lista de espera nunca andou.');
  const city = B.pick(C.cities);
  B.setFlag('sc_inter', { k, city }); B.setFlag('exchange');
  const fam = paisPagam(12000); if (!fam) B.money(-B.price(12000));
  S('hap', 8);
  return ok(`Aprovad${B.o()}! Você vai passar um semestre em ${city}, ${C.name} ${C.flag}. A bolsa cobre as aulas; ${fam ? 'sua família bancou o resto' : 'o resto foi parcelado no cartão'} (${reais(12000)}).`);
}

B.ev({
  id: 'sc_intercambio_2', min: 18, max: 45, p: 0.9, icon: '✈️', title: 'Vida de intercâmbio',
  cond: G => !!(G.flags.sc_inter && G.flags.sc_inter.k && B.COUNTRIES[G.flags.sc_inter.k]) && !G.flags.sc_inter_fim && em('facul', 'pos')(G),
  setup: () => { const v = B.flag('sc_inter'); return { v, C: B.COUNTRIES[v.k] }; },
  text: (G, c) => ({
    PT: `Semestre em ${c.v.city}! Você descobriu que "pequeno-almoço" é café da manhã, "fixe" é legal e que pedir "um café" te dá um café do tamanho de um dedal.`,
    US: `Semestre em ${c.v.city}! O refrigerante "pequeno" vem num balde, a gorjeta é praticamente obrigatória e ninguém entende quando você diz "tipo assim".`,
    JP: `Semestre em ${c.v.city}! O trem chega no segundo exato, ninguém fala no metrô e você já tirou o sapato em três lugares onde não precisava.`
  }[c.v.k] || `Semestre em ${c.v.city}! Tudo é diferente, inclusive o arroz.`),
  choices: [
    { t: 'Mergulhar na cultura local', fx: (G, c) => { interMem(c); B.setFlag('sc_inter_fim', true); S('int', 3); S('hap', 8);
      if (c.v.k === 'US') B.skill('ingles', 15); else if (c.v.k === 'JP') B.skill('japones', 15); else B.skill('escrita', 4);
      const p = B.newNpc({ rel: 'amigo', country: c.v.k, g: cg(), age: B.age() + B.rand(-2, 2), bond: 65 });
      const aula = { PT: 'a diferença entre "bica" e "galão"', US: 'a fazer panqueca de verdade', JP: 'a dobrar origami e a fazer a reverência na medida certa' }[c.v.k] || 'umas palavras na língua local';
      return ok(`Você fez amizade com ${B.name(p)}, que te ensinou ${aula}. Saudade garantida.`); } },
    { t: () => { const br = !B.sys.exterior || B.sys.exterior.br(); return br ? 'Viver na bolha brasileira' : 'Viver na bolha de quem veio do mesmo lugar'; }, fx: (G, c) => { interMem(c); B.setFlag('sc_inter_fim', true); S('hap', 4); return B.sys.exterior && !B.sys.exterior.br() ? 'Você achou um grupo que veio do mesmo lugar e passou o semestre cozinhando a comida de lá e reclamando do tempo daqui. Voltou com o mesmo sotaque e três quilos a mais.' : 'Você achou um grupo de brasileiros e passou o semestre fazendo churrasco com carne importada e falando português. Voltou com o mesmo sotaque e três quilos a mais.'; } },
    { t: 'Viajar pelo país inteiro', fx: (G, c) => { interMem(c); B.setFlag('sc_inter_fim', true); B.money(-B.price(5000)); S('hap', 10); nota(-3); return `Você conheceu cada canto ${{ PT: 'de Portugal', US: 'dos Estados Unidos', JP: 'do Japão' }[c.v.k] || 'do país'} em trens, ônibus e albergues. Dormiu num quarto com onze pessoas e sabe o nome de todas, pelo ronco.`; } }
  ]
});
function interMem(c) { B.memory(`Intercâmbio em ${c.v.city}, ${c.C.name}`, c.C.flag); }

B.ev({
  id: 'sc_tcc_1', min: 19, max: 45, p: 0.3, icon: '👻', title: 'Cadê a orientação?',
  cond: G => G.edu.stage === 'facul' && (G.edu.year || 0) >= anosCurso(G) - 2,
  // o sumiço e a última mensagem variam (o número fica no ctx, para o texto não mudar se o popup for restaurado)
  setup: () => ({ pf: prof(true), d: B.rand(23, 96), u: B.rand(0, 3) }),
  text: (G, c) => `${B.cap(orient(c.pf))} de TCC, ${c.pf.n}, não responde e-mails há ${c.d || 47} dias. A última mensagem dizia apenas: "${['vou ver e te falo', 'semana que vem a gente conversa', 'ótimo começo, mas', 'me manda de novo que eu não achei'][c.u || 0]}".`,
  choices: [
    { t: 'Acampar na porta da sala', fx: (G, c) => {
      if (L(0.55)) { B.setFlag('sc_tcc', 2); return ok(`No terceiro dia de plantão, ${pEle(c.pf)} apareceu com um café na mão. Vocês tiveram uma reunião de 12 minutos que salvou o semestre.`); }
      B.setFlag('sc_tcc', 1); return `Você passou uma semana no corredor e ficou amig${B.o()} de todo o pessoal da limpeza. ${B.cap(orient(c.pf))} estava num congresso do outro lado do mundo.`; } },
    { t: 'E-mail com URGENTE no assunto', fx: (G, c) => {
      if (L(0.4)) { B.setFlag('sc_tcc', 2); return `Funcionou: ${pEle(c.pf)} respondeu em quatro minutos com um "calma" e marcou reunião.`; }
      B.setFlag('sc_tcc', 1); return 'A resposta veio nove dias depois: "Pode seguir." Seguir para onde, ninguém sabe.'; } },
    { t: () => `Escrever sozinh${B.o()} e mandar pronto`, fx: () => {
      if (estudo(0.05)) { B.setFlag('sc_tcc', 3); S('int', 3); S('hea', -2); return ok(`Você escreveu tudo sozinh${B.o()}. A resposta foi: "Ótimo trabalho, exatamente como eu orientei." Ok, então.`); }
      B.setFlag('sc_tcc', 1); S('hap', -4); return 'Você escreveu 60 páginas sem orientação. Quando finalmente leram, pediram para "rever a estrutura toda".'; } },
    { t: 'Trocar de orientação', fx: () => {
      if (L(0.5)) { B.setFlag('sc_tcc', 2); return 'A nova orientação responde e-mails em horário comercial. Você imprimiu o primeiro.'; }
      B.setFlag('sc_tcc', 0); nota(-3); return ruim('A troca exigiu quatro formulários, três assinaturas e recomeçar o tema do zero.'); } }
  ]
});

B.ev({
  id: 'sc_tcc_2', min: 19, max: 48, p: 0.75, icon: '🧑‍⚖️', title: 'A banca',
  cond: G => G.flags.sc_tcc != null && G.flags.sc_tcc !== false && !(G.evDone.x_tcc != null && G.me.age - G.evDone.x_tcc <= 5) && ((G.edu.stage === 'facul' && ultimoAno(G)) || formou(G, 4)),
  setup: () => ({ q: +B.flag('sc_tcc') || 0 }),
  text: 'Dia da defesa do TCC. Na banca: sua orientação, um professor que faz perguntas de dez minutos e uma convidada que trouxe o trabalho inteiro rabiscado de caneta vermelha.',
  choices: [
    { t: 'Slides animados e muita confiança', fx: (G, c) => banca(c, 0.32 + (int() - 50) / 150 + (B.trait('carismatico') ? 0.1 : 0) - (B.trait('timido') ? 0.1 : 0)) },
    { t: 'Apresentação simples e honesta', fx: (G, c) => banca(c, 0.4 + (nt() - 50) / 150) },
    { t: 'Levar brigadeiro pra banca', fx: () => { B.setFlag('sc_tcc', false); S('karma', -1);
      if (charme(0.4)) { nota(3); S('hap', 4); return 'A banca comeu os brigadeiros e as perguntas ficaram mais leves. A pergunta mais difícil foi se tinha mais.'; }
      nota(1); return `A convidada estava de dieta e o professor não come doce. Os brigadeiros voltaram intactos. Você foi aprovad${B.o()}, mas levou um sermão sobre ética.`; } }
  ]
});
function banca(c, p) {
  B.setFlag('sc_tcc', false);
  if (B.chance(B.clamp(p + c.q * 0.12, 0.05, 0.95))) { nota(8); S('hap', 8); return ok('Você respondeu cada pergunta com segurança. Nota máxima, e a convidada da caneta vermelha pediu o seu contato.'); }
  nota(-3); S('hap', -2); return `Aprovad${B.o()} "com ressalvas": você tem 30 dias para corrigir as 214 marcações em caneta vermelha.`;
}

B.ev({
  id: 'sc_eng_direito', min: 17, max: 40, p: 0.06, icon: '⚔️', title: 'Engenharia x Direito',
  cond: em('facul'),
  text: () => `Chegou a festa mais tradicional do campus: Engenharia contra Direito, com cabo de guerra, karaokê e duelo de gritos de guerra. ${isMajor('engenharia', 'direito') ? 'Sua turma conta com você.' : `Você é de ${curso()}, mas foi convocad${B.o()} para escolher um lado.`}`,
  choices: [
    { t: 'Entrar no cabo de guerra', fx: () => {
      if (corpo(0.45)) { pop(5); S('hap', 5); return ok(`Seu lado venceu depois de três minutos de pura agonia. Você passou dois dias sem conseguir abrir um pote, com medalha no peito.`); }
      pop(2); S('hea', -1); return `Seu lado perdeu e você foi arrastad${B.o()} dois metros pela grama. O vídeo já tem 4 mil visualizações.`; } },
    { t: 'Comandar o duelo de gritos', fx: () => {
      if (charme(0.5)) { pop(6); S('hap', 4); return ok('Seu grito de guerra foi tão bom que o lado rival bateu palma. Redigiram um acordo de paz ali mesmo. A Engenharia fez a conta e o Direito cobrou.'); }
      S('hap', 1); return `Você gritou tanto que ficou rouc${B.o()} antes da final. Comandou o resto da festa por mímica.`; } },
    { t: 'Declarar neutralidade e comer espetinho', fx: () => { S('hap', 3); return 'Você declarou neutralidade, comeu três espetinhos e assistiu ao caos de camarote. Os dois lados vieram pedir uma mordida.'; } }
  ]
});

B.ev({
  id: 'sc_atletica_1', min: 17, max: 35, p: 0.07, icon: '🏆', title: 'Seletiva da Atlética',
  cond: em('facul'),
  text: 'A Atlética do curso abriu seletiva para o time e para a bateria. Os treinos são às 22h e o uniforme custa um rim, mas a camiseta é linda.',
  choices: [
    { t: 'Tentar o time de futsal', fx: () => {
      if (corpo(0.45)) { B.setFlag('sc_atletica', 'time'); pop(5); S('hea', 3); B.skill('futebol', 4); return ok('Você passou na seletiva! Agora tem treino três vezes por semana e uma camiseta com seu apelido nas costas.'); }
      pop(2); S('hea', 1); return `Você correu, suou e tomou uma bolada no rosto. Não passou, mas virou mascote não oficial do time.`; } },
    { t: 'Entrar na bateria', fx: () => { B.setFlag('sc_atletica', 'bateria'); B.skill('bateria', 6); pop(4); return 'Você aprendeu tamborim em duas semanas e agora sabe todos os gritos do curso. Os seus vizinhos também sabem.'; } },
    { t: 'Vender canecas da Atlética', fx: () => { B.setFlag('sc_atletica', 'loja'); const v = ganha(800); return `Você vendeu 120 canecas e 40 tirantes e ficou com ${v} de comissão. A Atlética te ofereceu o cargo de ${B.g('diretor financeiro', 'diretora financeira')}.`; } }
  ]
});

B.ev({
  id: 'sc_atletica_2', min: 17, max: 36, p: 0.45, icon: '🚌', title: 'Jogos universitários',
  cond: G => !!G.flags.sc_atletica && G.edu.stage === 'facul',
  text: G => `Jogos universitários numa cidade do interior! Três dias de competição, ônibus fretado, alojamento numa escola e ${G.flags.sc_atletica === 'time' ? 'você em quadra' : 'você na arquibancada fazendo barulho'}.`,
  choices: [
    { t: 'Focar na competição', fx: G => {
      if (G.flags.sc_atletica === 'time') {
        if (corpo(0.4)) { pop(6); S('hap', 8); B.memory('Medalha nos jogos universitários', '🥉'); return ok('Seu time ganhou o bronze! Vocês voltaram cantando no ônibus por seis horas seguidas.'); }
        S('hap', 2); return 'Seu time caiu na primeira fase, mas ganhou o prêmio de time mais simpático. O troféu é uma caneca. Vocês brigaram pela caneca.';
      }
      pop(4); S('hap', 5); B.skill('bateria', 3); return ok('Sua torcida ganhou o troféu de mais animada dos jogos. O juiz do vôlei pediu silêncio duas vezes e, na terceira, pediu a letra.'); } },
    { t: 'Aproveitar todas as festas', fx: () => { S('hap', 7); S('hea', -3); nota(-2); return 'Você foi a todas as festas, dormiu quatro horas em três dias e voltou com sete amizades novas e nenhuma voz.'; } },
    { t: 'Dormir no alojamento', fx: () => { S('hea', 2); return 'Você dormiu no colchonete da sala de aula e acordou com alguém tocando surdo às 6h. Era o porteiro da escola, aproveitando que tinha gente.'; } }
  ]
});

B.ev({
  id: 'sc_livro_1', min: 17, max: 40, p: 0.06, icon: '📕', title: 'O livro emprestado',
  cond: em('facul'),
  setup: () => { const g = cg(); return { g, n: nomeX(g), l: B.pick(['um livro de 900 páginas que custou metade da sua bolsa', 'a edição de capa dura que você comprou parcelada', 'o livro esgotado que você caçou em três sebos']) }; },
  text: (G, c) => `Você emprestou seu livro mais precioso (${c.l}) para ${c.n}, que jurou devolver "semana que vem". Faz um semestre.`,
  choices: [
    { t: 'Cobrar no grupo da turma', fx: (G, c) => {
      if (L(0.4)) { S('hap', 2); return ok('A pressão pública funcionou: o livro voltou no dia seguinte, com uma mancha de café e um "foi mal".'); }
      B.setFlag('sc_livro', { n: c.n, g: c.g, a: B.age() }); pop(-1); return `${c.n} respondeu "que livro?" com um emoji pensativo. A turma ficou do seu lado. O livro, não.`; } },
    { t: 'Deixar pra lá', fx: (G, c) => { B.setFlag('sc_livro', { n: c.n, g: c.g, a: B.age() }); S('karma', 1); S('hap', -2); return 'Você deixou pra lá. "Livro é para circular", disse você. No ônibus, viu alguém lendo a mesma edição e desceu um ponto antes, para conferir.'; } },
    { t: (G, c) => `Pegar a caneca ${c.g === 'f' ? 'dela' : 'dele'} como garantia`, fx: (G, c) => {
      if (malandro(0.45)) { S('hap', 3); return `Você "pegou emprestada" a caneca térmica favorita ${da(c.g)} ${c.n}. Em dois dias o livro voltou, numa troca de reféns digna de filme.`; }
      B.setFlag('sc_livro', { n: c.n, g: c.g, a: B.age() }); pop(-2); return 'A caneca não era tão favorita assim. Agora você tem uma caneca térmica com o nome de outra pessoa. Mantém o café quente que é uma beleza.'; } }
  ]
});

B.ev({
  id: 'sc_livro_2', min: 21, max: 80, p: 0.12, icon: '📬', title: 'O livro voltou',
  cond: G => !!(G.flags.sc_livro && G.flags.sc_livro.n) && !G.flags.sc_livro_fim && G.me.age >= (G.flags.sc_livro.a || 0) + 3,
  setup: G => ({ v: G.flags.sc_livro, anos: G.me.age - (G.flags.sc_livro.a || G.me.age) }),
  text: (G, c) => `Chegou um pacote pelo correio: era o seu livro da faculdade, com um bilhete ${da(c.v.g)} ${c.v.n}: "Desculpa a demora de ${c.anos} anos. Esse livro me salvou. Te devo uma."`,
  choices: [
    { t: 'Ler as anotações nas margens', fx: () => { B.setFlag('sc_livro_fim', true); S('int', 2); S('hap', 6); return `As margens estavam cheias de anotações, desenhos e uma lista de sonhos, quase todos riscados. No capítulo 7, alguém tinha escrito: "aqui eu desisti". No 8: "voltei".`; } },
    { t: 'Mandar mensagem agradecendo', fx: (G, c) => { B.setFlag('sc_livro_fim', true); S('hap', 5); const p = B.newNpc({ rel: 'amigo', first: c.v.n, g: c.v.g, age: B.age() + B.rand(-1, 2), bond: 60 }); return ok(`Vocês conversaram por horas e marcaram um café. ${B.first(p)} virou ${B.gp(p, 'um amigo', 'uma amiga')} que demorou ${c.anos} anos para chegar.`); } },
    { t: 'Cobrar os juros', fx: (G, c) => { B.setFlag('sc_livro_fim', true);
      if (L(0.5)) { const v = ganha(300); return ok(`Brincando, você cobrou "juros de mora". ${c.v.n} mandou um Pix de ${v} com a legenda "justo".`); }
      return `Você cobrou juros. ${c.v.n} respondeu que os juros estão no meio da página 212. Era uma nota de dois, passada a ferro.`; } }
  ]
});

B.ev({
  id: 'sc_estagio_nr', min: 18, max: 40, p: 0.08, icon: '📎', title: 'Estágio não remunerado',
  cond: G => G.edu.stage === 'facul' && (G.edu.year || 0) >= 1,
  setup: () => ({ e: B.pick(['uma startup chamada Bobify', 'um escritório "com cultura jovem"', 'uma agência que tem pufe, mas não tem salário', 'uma multinacional com crachá bonito']) }),
  text: (G, c) => `Você recebeu uma proposta de estágio em ${c.e}: "experiência incrível, networking e muito aprendizado". Salário: zero. Vale-transporte: "estamos vendo".`,
  choices: [
    { t: 'Aceitar pelo currículo', cond: () => B.cash() >= B.price(2400), fx: () => { B.money(-B.price(2400)); S('int', 3); nota(-2); S('hea', -2);
      if (L(0.35 + (nt() - 50) / 200)) { B.setFlag('sc_estagio_promessa', E().major); return ok('Depois de seis meses de cafezinho e planilha, prometeram uma vaga remunerada para quando você se formar. Pelo menos isso.'); }
      return 'Você aprendeu planilha avançada, a fingir ocupação e que "networking" é ficar perto do café. Na despedida, ganhou um caderno com o logotipo da empresa. Estava usado.'; } },
    { t: 'Negociar uma bolsa', fx: () => {
      if (charme(0.3) || cabeca(-0.15)) { const v = ganha(9600); S('int', 2); return ok(`Você apresentou argumentos, o RH ficou impressionado e liberou uma bolsa: ${v} no ano. O RH confessou que ninguém nunca tinha perguntado.`); }
      return 'O RH disse que ia "levar para a diretoria". A diretoria é o próprio RH. Você ficou sem estágio e sem resposta.'; } },
    { t: 'Recusar com educação', fx: () => { S('karma', 1); S('hap', 2); return 'Você agradeceu e recusou. A vaga reapareceu no mural na semana seguinte, com a palavra "incrível" duas vezes.'; } }
  ]
});

B.ev({
  id: 'sc_artigo', min: 19, max: 60, p: 0.09, icon: '📄', title: 'O revisor 2',
  cond: G => (G.edu.stage === 'facul' && !!G.flags.research) || G.edu.stage === 'pos',
  text: 'Seu primeiro artigo científico voltou da revista. O revisor 1 amou. O revisor 2 escreveu quatro páginas, pediu mais três experimentos e sugeriu citar onze artigos... todos dele mesmo.',
  choices: [
    { t: 'Responder tudo com paciência', fx: () => {
      if (estudo(0.1 + (B.flag('sc_artigo_pts') || 0) * 0.05)) { artigo(); S('int', 4); nota(5); return ok('Depois de quatro meses e três rodadas, o artigo foi ACEITO! Seu nome numa revista científica para sempre. ' + B.cap(B.vovo('alguém da família')) + ' imprimiu e colou na geladeira.'); }
      S('hap', -5); return 'Rejeitado na terceira rodada. O editor mandou um abraço do revisor 2. Você mandou o artigo para outra revista e o abraço para o lixo.'; } },
    { t: 'Responder com ironia elegante', fx: () => {
      if (L(0.3)) { artigo(); S('hap', 4); return ok('Sua resposta foi tão educadamente ácida que o editor riu e aceitou o artigo por cima do revisor 2.'); }
      S('hap', -3); return ruim('O editor não achou graça. Rejeitado. O garçom, que ouviu a carta inteira, disse que publicaria.'); } },
    { t: 'Mandar pra outra revista', fx: () => {
      if (L(0.45)) { artigo(); return ok('A outra revista aceitou em duas semanas, sem drama. O revisor 2 nunca saberá.'); }
      return 'A outra revista também tinha um revisor 2. Ele está em todo lugar.'; } }
  ]
});
function artigo() { B.setFlag('sc_artigo', true); S('hap', 6); B.memory('Primeiro artigo científico publicado', '📄'); }

B.ev({
  id: 'sc_plagio', min: 17, max: 55, p: 0.06, icon: '🤖', title: 'Plágio acidental?',
  cond: em('facul', 'pos', 'tecnico'),
  setup: () => ({ pct: B.rand(31, 58), m: B.pick(['você esqueceu as aspas numa citação de meia página', 'você reaproveitou trechos do seu próprio trabalho do semestre passado', 'o programa considerou "o presente trabalho tem como objetivo" plágio de 4 mil trabalhos', 'você colou o resumo de um artigo no rascunho e esqueceu de apagar']) }),
  text: (G, c) => `O software antiplágio marcou ${c.pct}% de semelhança no seu trabalho. O motivo: ${c.m}.`,
  choices: [
    { t: 'Explicar tudo ao professor', fx: () => { S('karma', 2);
      if (charme(0.4) || cabeca(-0.1)) return ok('O professor entendeu, riu do "presente trabalho" e te deu uma semana para ajustar. Crise evitada.');
      nota(-5); return 'O professor entendeu, mas tirou dois pontos "para você aprender". No plano de aula dele, essa frase também estava copiada.'; } },
    { t: 'Reescrever tudo de madrugada', fx: () => { nota(2); S('hea', -3); S('int', 2); return 'Você reescreveu 30 páginas em uma noite. Novo índice de semelhança: 2%. Seu índice de sono: também.'; } },
    { t: 'Culpar o software', fx: () => {
      if (L(0.3)) { S('hap', 3); return 'O professor também odeia o software e concordou com você. Mostrou o resultado do trabalho dele: 61%.'; }
      nota(-8); return ruim('O professor não gostou da sua "auditoria do algoritmo". Trabalho zerado: refaça.'); } }
  ]
});

B.ev({
  id: 'sc_calculo', min: 17, max: 35, p: 0.08, icon: '📐', dx: 'A matéria que reprova todo mundo', title: 'A matéria que reprova',
  cond: G => G.edu.stage === 'facul' && (G.edu.year || 0) <= 1,
  setup: () => ({ d: disciplina() }),
  text: (G, c) => `${c.d} tem fama: reprova 70% da turma, e o professor começa toda aula dizendo "isso aqui é básico". A prova final é semana que vem.`,
  choices: [
    { t: 'Grupo de estudo madrugada adentro', fx: (G, c) => { S('hea', -2);
      if (estudo(0.08)) { nota(8); S('int', 3); return ok(`O grupo virou a noite com café, pizza e um quadro branco rabiscado. Você passou em ${c.d}! Os veteranos te olham com respeito.`); }
      nota(-6); return ruim(`Às 2h da manhã o grupo de estudo virou grupo de fofoca. Você vai cursar ${c.d} de novo e ouvir de novo que é básico.`); } },
    { t: 'Ir à monitoria toda semana', fx: (G, c) => {
      if (estudo(0.15)) { nota(6); S('int', 2); return ok(`A monitoria salvou: você passou em ${c.d} e entendeu (quase) tudo.`); }
      nota(-4); return 'Você foi a todas as monitorias, mas a prova tinha uma questão "básica" que ninguém tinha visto. Exame final à vista.'; } },
    { t: 'Rezar e chutar', fx: () => {
      if (L(0.25)) { nota(3); S('hap', 5); return ok('Passou com 5,0 cravado. O professor escreveu ao lado: "nunca mais apareça aqui". Você emoldurou.'); }
      nota(-8); S('hap', -4); return ruim('O chute não entrou. Seu nome está na lista dos 70%. Bem-vind' + B.o() + ' ao clube.'); } }
  ]
});

B.ev({
  id: 'sc_semana_academica', min: 18, max: 40, p: 0.05, icon: '🎤', title: 'Semana acadêmica',
  cond: em('facul'),
  text: 'Semana acadêmica do curso: palestras, minicursos e certificado de horas complementares. A palestra principal é de um "coach de carreira universitária" que nunca terminou a faculdade.',
  choices: [
    { t: 'Assistir e fazer uma pergunta difícil', fx: () => { S('int', 2); pop(3); return 'Você perguntou algo tão técnico que o coach respondeu "ótima pergunta, vamos conversar depois". Não conversaram.'; } },
    { t: 'Fazer o minicurso prático', fx: () => { B.skill(exatas() ? 'programacao' : 'escrita', 3); S('int', 2); nota(2); return 'O minicurso de quatro horas ensinou mais que um semestre inteiro. O professor do semestre inteiro estava fazendo o minicurso também, na cadeira de trás.'; } },
    { t: 'Só assinar a lista e ir embora', fx: () => { S('karma', -1);
      if (L(0.6)) { S('hap', 3); return 'Você assinou a lista, pegou o certificado e foi para a praia. Na segunda, descobriu que a palestra era sobre honestidade.'; }
      return ruim('Desta vez a lista era na saída. Você voltou correndo e chegou no "obrigado a todos pela presença".'); } }
  ]
});

B.ev({
  id: 'sc_formatura_facul', min: 19, max: 70, p: 0.9, icon: '📜', title: 'Diploma em mãos',
  cond: G => formou(G, 4),
  setup: () => ({ cur: curso(), p: par() }),
  text: (G, c) => `Colação de grau de ${c.cur}! Beca preta num calor de 35 graus, capelo que não para na cabeça e a família inteira na plateia com um cartaz escrito "${B.g('O DOUTOR', 'A DOUTORA')} DA FAMÍLIA" (mesmo sem doutorado).`,
  choices: [
    { t: 'Jogar o capelo pro alto', fx: (G, c) => { diploma(c); S('hap', 8);
      if (L(0.85)) return ok('O capelo voou, a foto ficou perfeita e você pegou o capelo de outra pessoa na volta. O dono também saiu com o de outra pessoa. A essa altura, a turma toda está com o capelo errado.');
      return 'O capelo caiu bem na cabeça do reitor. Ele riu. Você ainda não sabe se ele riu de verdade.'; } },
    { t: () => `Discursar como ${B.g('orador', 'oradora')}`, cond: () => nt() >= 70, fx: (G, c) => { diploma(c); S('hap', 8);
      if (charme(0.5)) { pop(5); return ok('Seu discurso fez rir, fez chorar e terminou com a turma inteira de pé. Até o reitor pediu o texto.'); }
      return 'Você chorou no primeiro parágrafo e não parou mais. A turma chorou junto. Ninguém ouviu o discurso, e foi o melhor de todos.'; } },
    { t: 'Abraçar a família no palco', fx: (G, c) => { diploma(c); paisBond(8); S('hap', 8); return ok(`Você desceu do palco com o diploma na mão e foi direto abraçar quem esteve ao seu lado. ${c.p ? Seu(c.p) + (E().public ? ' disse que valeu cada passagem de ônibus.' : ' disse que valeu cada boleto. Falta um.') : 'O cartaz da plateia estava de cabeça para baixo desde o começo.'}`); } },
    { t: 'Ligar pra empresa do estágio', cond: G => !!G.flags.sc_estagio_promessa && !G.job, fx: (G, c) => { diploma(c);
      const d = vagaPara(G.flags.sc_estagio_promessa, 4) || vagaPara(E().major, 4); B.setFlag('sc_estagio_promessa', false);
      if (d) { const r = B.sys.career.hire(d, 'na empresa onde você estagiou de graça'); S('hap', 4); return { t: r.t, c: 'good' }; }
      return 'A empresa disse que "a vaga foi congelada". Você ganhou um aperto de mão virtual e o crachá de estagiário, que esqueceram de pedir de volta. Ainda abre a porta.'; } }
  ]
});
function diploma(c) { B.memory(`Colação de grau: diploma ${c.cur === 'seu curso' ? 'da faculdade' : 'de ' + c.cur} em mãos`, '📜'); }

// =====================================================================
// PÓS-GRADUAÇÃO (mestrado e doutorado)
// =====================================================================

B.ev({
  id: 'sc_pos_orientador', min: 21, max: 65, p: 0.12, icon: '📧', title: 'Orientação exigente',
  cond: em('pos'),
  setup: () => ({ pf: prof(true) }),
  text: (G, c) => `${B.cap(orient(c.pf))}, ${c.pf.n}, mandou um e-mail às 2h47 da manhã: "Precisamos reescrever os três capítulos. Reunião às 7h." Coincidentemente, você ainda estava acordad${B.o()}, revisando os três capítulos.`,
  choices: [
    { t: 'Cumprir tudo, custe o que custar', fx: () => { nota(8); S('int', 3); S('hea', -5); S('hap', -4); return ok('Você reescreveu tudo em uma semana e ouviu um "melhorou". Você tirou uma foto da palavra.'); } },
    { t: 'Negociar prazos com firmeza', fx: (G, c) => {
      if (charme(0.4) || cabeca(-0.05)) { S('hap', 3); nota(3); return ok(`Você apresentou um cronograma realista e ${pEle(c.pf)} aceitou. Saúde mental preservada, tese andando.`); }
      S('hap', -3); return `${B.cap(pEle(c.pf))} ouviu tudo, concordou e mandou outro e-mail às 3h pedindo o capítulo 4 também.`; } },
    { t: 'Desabafar com a turma da pós', fx: () => { S('hap', 4);
      if (L(0.5)) { const n = amizade(cg()); return `Vocês fizeram um café coletivo de reclamação e você ganhou ${B.gp(n, 'um parceiro', 'uma parceira')} de sofrimento acadêmico: ${B.first(n)}.`; }
      return 'Vocês fizeram um café coletivo de reclamação. Na mesa ao lado, os orientadores faziam um café igual, sobre vocês.'; } }
  ]
});

B.ev({
  id: 'sc_pos_bolsa', min: 21, max: 65, p: 0.12, icon: '💸', title: 'A bolsa atrasou',
  cond: em('pos'),
  setup: () => ({ p: one(B.parents().filter(q => !q.away)) }),
  text: G => `A bolsa da pós atrasou. De novo. A agência de fomento diz que o pagamento "está em processamento". ${G.rent ? 'O seu aluguel não está' : 'As suas contas não estão'} em processamento.`,
  choices: [
    { t: 'Viver de miojo por dois meses', fx: () => { S('hea', -4); S('hap', -3); B.skill('culinaria', 3); return 'Dois meses de miojo, ovo e criatividade. Você inventou 23 receitas diferentes de miojo. A vigésima é boa. As outras são a vigésima com menos ovo.'; } },
    { t: 'Pegar um freela', fx: () => { const v = ganha(3000); nota(-4); S('hea', -2); return `Você revisou textos de madrugada e ganhou ${v}. Pagou ${B.G.rent ? 'o aluguel' : 'as contas'} e aprendeu tudo sobre vírgulas. A tese esperou.`; } },
    { t: 'Pedir ajuda à família', cond: (G, c) => !!c.p, fx: (G, c) => {
      const v = B.price(2500);
      if ((c.p.money || 0) >= v) { c.p.money -= v; B.money(v); B.bond(c.p, -1); return `${Seu(c.p)} mandou um Pix de ${B.fmt(v)} e um áudio perguntando quando você vai arrumar "um emprego de verdade".`; }
      B.bond(c.p, 3); return `${Seu(c.p)} está mais apert${B.gp(c.p, 'ado', 'ada')} que você. Vocês dividiram uma marmita e muita solidariedade.`; } }
  ]
});

const CONGR = ['PT', 'AR', 'ES', 'FR', 'MX', 'IT', 'BR'];
B.ev({
  id: 'sc_pos_congresso_1', min: 21, max: 65, p: 0.12, icon: '🎤', title: 'Congresso',
  cond: G => G.edu.stage === 'pos' || (G.edu.stage === 'facul' && !!G.flags.research),
  setup: () => { const k = B.pick(CONGR.filter(x => B.COUNTRIES[x])); if (!k) return null; const C = B.COUNTRIES[k]; return { C, city: B.pick(C.cities) }; },
  text: (G, c) => `Seu trabalho foi aceito num congresso ${B.emCid(c.city)} (${c.C.name} ${c.C.flag}). Você terá 15 minutos para apresentar e mais 5 para perguntas, que geralmente são comentários disfarçados.`,
  choices: [
    { t: 'Apresentação oral impecável', fx: () => { S('int', 3);
      if (charme(0.4) || cabeca(0)) { nota(5); S('hap', 6); B.setFlag('sc_congresso', true); return ok('Sua apresentação foi tão boa que um pesquisador renomado veio trocar contato. Sua orientação ficou com um pouquinho de ciúme.'); }
      return 'Você apresentou bem, mas na hora das perguntas um senhor fez um "comentário" de oito minutos sobre a pesquisa dele. O tempo acabou ali, e aplaudiram os dois.'; } },
    { t: 'Pôster e cafezinho', fx: () => { S('int', 2);
      if (L(0.3)) { B.setFlag('sc_congresso', true); return ok('Você passou quatro horas ao lado do pôster. Quase ninguém parou, mas a pessoa que parou era a mais importante do congresso.'); }
      return 'Você passou quatro horas ao lado do pôster. Três pessoas pararam: duas para perguntar onde era o banheiro.'; } },
    { t: 'Apresentar correndo e fazer turismo', cond: () => B.cash() >= B.price(1500), fx: (G, c) => { B.money(-B.price(1500)); S('hap', 8); return `Você apresentou às pressas e passou o resto do tempo conhecendo ${c.city}. O certificado diz que você participou. E participou mesmo. Do turismo.`; } }
  ]
});

B.ev({
  id: 'sc_pos_congresso_2', min: 21, max: 70, p: 0.4, icon: '🤝', title: 'Convite internacional',
  cond: G => !!G.flags.sc_congresso && !G.flags.sc_congresso_fim && em('pos', 'facul')(G),
  text: 'O pesquisador que você conheceu no congresso mandou um e-mail: quer escrever um artigo em parceria e te convidou para uma temporada no laboratório dele.',
  choices: [
    { t: 'Aceitar a parceria completa', fx: () => { B.setFlag('sc_congresso_fim', true); S('int', 5); S('hap', 6); B.skill('ingles', 5); B.memory('Parceria internacional de pesquisa', '🌐'); return ok('A parceria rendeu um artigo, uma viagem e um amigo que manda cartão de Natal em três idiomas.'); } },
    { t: 'Aceitar só o artigo, à distância', fx: () => { B.setFlag('sc_congresso_fim', true); S('int', 3); B.incFlag('sc_artigo_pts'); return 'Vocês escreveram juntos por e-mail, com quatro horas de fuso. Saiu um artigo bonito e muitas mensagens às 3h da manhã.'; } },
    { t: 'Recusar: tem uma tese pra terminar', fx: () => { B.setFlag('sc_congresso_fim', true); nota(3); return 'Você recusou com o coração apertado. A tese agradece.'; } }
  ]
});

B.ev({
  id: 'sc_pos_qualificacao', min: 22, max: 65, p: 0.22, icon: '🧐', title: 'Exame de qualificação',
  cond: G => G.edu.stage === 'pos' && (G.edu.year || 0) >= 1,
  text: 'Exame de qualificação: três professores vão avaliar se a sua pesquisa merece continuar. Um deles é famoso por perguntar "mas por quê?" até o candidato chorar.',
  choices: [
    { t: 'Estudar cada detalhe', fx: () => {
      if (estudo(0.1)) { nota(8); S('int', 3); return ok(`Você tinha resposta para cada "mas por quê?". Na quinta rodada, o professor desistiu e disse "aprovad${B.o()}". Você virou folclore do programa.`); }
      nota(-2); return `Na sétima rodada de "mas por quê?", você respondeu "porque sim". Aprovad${B.o()}, com recomendações. Muitas.`; } },
    { t: 'Confiar no improviso', fx: () => {
      if (L(0.35 + (int() - 50) / 150)) { nota(4); return ok(`Você improvisou com tanta segurança que convenceu até a si mesm${B.o()}. Aprovad${B.o()}!`); }
      nota(-6); return ruim('O improviso não colou. A banca pediu para refazer o capítulo de metodologia inteiro.'); } },
    { t: 'Levar café e pão de queijo', fx: () => { S('karma', -1);
      if (charme(0.5)) { nota(3); S('hap', 3); return `O pão de queijo amaciou a banca. Aprovad${B.o()}, com elogios à logística.`; }
      return `Um dos professores não come glúten nem lactose. Você passou, mas o clima ficou meio sem sal.`; } }
  ]
});

B.ev({
  id: 'sc_pos_docencia', min: 21, max: 65, p: 0.1, icon: '🧑‍🏫', title: 'Estágio docência',
  cond: em('pos'),
  text: 'Como parte da pós, você precisa dar aula para a graduação. Sua primeira turma: 60 calouros às 7h30 da manhã, todos olhando para o celular.',
  choices: [
    { t: 'Aula dinâmica com exemplos do cotidiano', fx: () => {
      if (charme(0.45) || cabeca(0)) { S('int', 2); S('hap', 6); return ok('Você usou memes, exemplos de futebol e um experimento com pão de forma. Os calouros guardaram o celular. Milagre pedagógico.'); }
      S('hap', 1); return `Você tentou ser dinâmic${B.o()}, mas o projetor não ligou. Deu a aula com giz e mímica. Funcionou mais ou menos.`; } },
    { t: 'Ler os slides', fx: () => { S('hap', -1); return 'Você leu 80 slides com voz monótona. Metade da sala dormiu. Finalmente você entendeu todos os seus professores.'; } },
    { t: 'Fazer chamada surpresa', fx: () => { S('karma', -1); return 'A chamada surpresa revelou que 22 alunos assinavam pelos amigos. A turma passou a te odiar, mas também a te respeitar.'; } }
  ]
});

B.ev({
  id: 'sc_pos_defesa', min: 22, max: 70, p: 0.55, icon: '🎓', dx: 'A defesa da tese', title: 'A defesa',
  cond: G => G.edu.stage === 'pos' && ultimoAno(G),
  setup: () => ({ t: E().posLevel === 6 ? 'do doutorado' : 'do mestrado', p: par() }),
  text: (G, c) => `Dia da defesa ${c.t}! A sala está cheia de familiares que não entenderam o título da sua pesquisa, mas trouxeram salgadinho para o coquetel.`,
  choices: [
    { t: 'Defender com segurança', fx: (G, c) => {
      if (L(0.45 + (nt() - 50) / 100 + (int() - 50) / 150)) { nota(8); S('hap', 10); B.memory(`Defesa ${c.t} aprovada com louvor`, '🎓'); return ok('A banca te aprovou com louvor e recomendou a publicação da tese. Você saiu da sala flutuando.'); }
      nota(2); S('hap', 4); return `Aprovad${B.o()} com correções: 90 dias para ajustar a vírgula de 300 páginas. Mas aprovad${B.o()}!`; } },
    { t: 'Abrir com uma piada pra quebrar o gelo', fx: () => {
      if (charme(0.45)) { nota(5); S('hap', 8); return ok('A banca riu, relaxou e fez perguntas até gentis. Aprovação unânime e um coquetel animado.'); }
      nota(-1); S('hap', 2); return `A piada não pegou e o silêncio durou uns cinco segundos eternos. Aprovad${B.o()} mesmo assim, com uma sobrancelha erguida.`; } },
    { t: 'Agradecer à família logo no início', fx: (G, c) => { paisBond(5); S('hap', 7); nota(3); return `Você agradeceu à família antes do primeiro slide e ${c.p ? seu(c.p) : 'metade da plateia'} chorou. A banca, comovida, pegou leve.`; } }
  ]
});

B.ev({
  id: 'sc_pos_vida', min: 21, max: 65, p: 0.08, once: false, icon: '🗂️', title: 'Vida na pós',
  cond: em('pos'),
  fx: () => { S('hap', 1); return B.pick([
    'Você passou o domingo atualizando o Currículo Bobattes. Agora tem três páginas de "participação em eventos" e nenhuma de férias.',
    'Alguém perguntou "mas você trabalha ou só estuda?". Você respirou fundo e contou até mil.',
    'Sua tese tem 214 páginas e você ainda não sabe se a vírgula do resumo está certa.',
    'Você foi a um aniversário e explicou sua pesquisa por 20 minutos. O aniversariante cochilou.',
    'O laboratório ganhou uma cafeteira nova. Foi o dia mais feliz do semestre para 14 pesquisadores.'
  ]); }
});

})();
