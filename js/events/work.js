/* BoboLife — vida no trabalho: eventos de firma, por profissão, desempregados e aposentados + ações extras de carreira (prefixo wk_) */
'use strict';
(function () {
const B = window.B;

// ======================================================================
// HELPERS
// ======================================================================
const P = x => B.price(x);
const R$ = x => B.fmt(x);
const def = G => { G = G || B.G; const j = G && G.job; return j && !j.custom ? (B.jobDef(j.id) || null) : null; };
const cat = G => { const d = def(G); return d ? d.cat : ''; };
const perf = d => { const j = B.G.job; if (j) j.perf = B.clamp(Math.round((j.perf == null ? 50 : j.perf) + d)); };
const perfOf = () => (B.G.job && B.G.job.perf != null ? B.G.job.perf : 50);
const sal = () => (B.G.job && B.sys.career ? B.sys.career.salary() : 0);
const aumento = r => { const j = B.G.job; if (j) { j.raise = (j.raise || 0) + r; j.aumY = B.G.year; } };
const pct = r => Math.round(r * 100);
const sorte = p => B.clamp(p + (B.trait('sortudo') ? 0.12 : 0) - (B.trait('azarado') ? 0.12 : 0), 0.03, 0.97);
const intB = () => (B.me().int - 50) / 250;

// autônomos/informais: sem crachá, sem RH, sem PLR
const INFORMAL = new Set(['camelo', 'ambulante_praia', 'catador', 'motorista_app', 'feirante', 'vendedor_brigadeiro', 'panfleteiro', 'pescador', 'diarista', 'lavador_carro', 'passeador_caes', 'baba', 'professor_particular', 'recreador_festa', 'entregador_bike',
  'pipoqueiro', 'lugar_na_fila', 'dj_festa', 'chaveiro', 'adestrador', 'organizador', 'detetive_particular', 'prof_dancinha', 'locutor_carro_som',
  'pedreiro', 'pintor', 'tatuador', 'fotografo', 'personal_trainer', 'modelo', 'duble_corpo']);
const OFFICE_CATS = ['Escritório', 'Finanças', 'Tecnologia', 'Comunicação', 'Engenharia', 'Jurídico', 'Serviço público', 'Ciência'];
const OFFICE_IDS = new Set(['estagiario', 'jovem_aprendiz', 'analista_logistica', 'curador_museu', 'designer', 'tecnico_seguranca', 'professor_universitario']);
const NOT_OFFICE = new Set(['carteiro', 'instalador_internet', 'astronauta', 'delegado', 'suporte_ti', 'cerimonialista', 'operador_drone', 'arqueologo']);
const firma = G => !!G.job && !G.job.cx && !INFORMAL.has(G.job.id) && !/^ml_/.test(G.job.id); // quartel não é firma: sem greve, crachá, RH ou PLR
const temChefia = G => firma(G) && G.job.id !== 'juiz'; // no tribunal não tem chefe que manda áudio, funcionário do mês nem convenção da empresa
const office = G => firma(G) && !NOT_OFFICE.has(G.job.id) && (OFFICE_CATS.includes(cat(G)) || OFFICE_IDS.has(G.job.id) || !!G.job.custom);
const pt = G => { const d = def(G); return !!(d && d.pt); };
const concurso = G => { const d = def(G); return !!(d && d.concurso); };
const isCat = (...cs) => G => !!G.job && cs.includes(cat(G));
const isJob = (...ids) => G => !!G.job && ids.includes(G.job.id);
const retired = G => !!(G.flags.retired || G.flags.a_aposentado);
// quem vive de palco, novela ou canal não está procurando emprego
const doPalco = G => { const c = G.career || {}; return !!(c.music && !c.music.kid && c.music.fans > 5000) || !!(c.act && G.year - (c.act.last || 0) <= 3 && (G.fame || 0) >= 15) || !!(G.tube && G.tube.subs > 20000); };
const desemp = G => !G.job && !doPalco(G) && !G.prison && !retired(G) && !B.inSchool() && B.comum(G) && !(G.career && (G.career.special || (G.career.pol && G.career.pol.office) || (G.career.fb && G.career.fb.stage === 'pro'))) && !((G.biz || []).length);

// colegas (NPC existente ou só um nome; vira NPC quando a relação muda)
const nomeNovo = g => { g = g || (B.chance(0.5) ? 'm' : 'f'); return { p: null, n: B.freshName(g, B.G.country), cg: g }; };
const colegaCtx = () => { const p = B.pick(B.npcs('colega')); return p ? { p, n: B.first(p), cg: p.g } : nomeNovo(); };
const oc = c => (c.cg === 'f' ? 'a' : 'o');
const elec = c => (c.cg === 'f' ? 'ela' : 'ele');
const idadeColega = () => B.clamp(B.age() + B.rand(-10, 10), 18, 70);
const virarColega = (c, d) => {
  if (c.p) { B.bond(c.p, d); return c.p; }
  const p = B.newNpc({ rel: 'colega', g: c.cg, first: c.n, age: idadeColega(), bond: B.clamp(50 + d) });
  p.job = B.jobTitle() || null; c.p = p; return p;
};
const virarInimigo = c => {
  if (c.p) { c.p.rel = 'inimigo'; B.bond(c.p, -25); return c.p; }
  c.p = B.newNpc({ rel: 'inimigo', g: c.cg, first: c.n, age: idadeColega(), bond: B.rand(5, 20) });
  return c.p;
};
// chefe
const chf = () => { const p = B.npcs('chefe')[0] || null; const f = !!p && p.g === 'f'; return { p, o: f ? 'a' : 'o', seu: f ? 'sua' : 'seu', ele: f ? 'ela' : 'ele', n: p ? B.first(p) : '' }; };
const bondChefe = d => { const p = B.npcs('chefe')[0]; if (p) B.bond(p, d); };
// saídas do emprego
const limparEmprego = () => { const G = B.G; G.job = null; B.npcs('chefe').forEach(p => { p.rel = 'conhecido'; }); if (G.wk) G.wk.ho = null; };
const demitir = () => { if (!B.G.job) return; limparEmprego(); B.incFlag('fired'); B.setFlag('wk_demitido', B.G.year); };
const sairComAcordo = () => { if (!B.G.job) return; limparEmprego(); B.setFlag('wk_pdv', B.G.year); };
const familia = () => B.npcs(['mae', 'pai', 'conjuge', 'filho', 'namorado', 'noivo']);

// probabilidades-base (leve: ~1 evento de trabalho a cada 1–2 anos)
const PG = 0.018;   // genérico com escolhas
const PGA = 0.03;   // genérico automático (só diário)
const PC = 0.07;    // profissão com escolhas
const PCA = 0.05;   // profissão automático

// ======================================================================
// A) GENÉRICOS DE FIRMA
// ======================================================================
B.ev({ id: 'wk_responder_todos', min: 18, max: 75, p: PG, cond: office, icon: '📧', title: 'Responder a todos',
  text: 'Alguém mandou um e-mail para a empresa inteira (3.218 pessoas) por engano. Agora todo mundo está respondendo a todos pedindo para pararem de responder a todos.',
  choices: [
    { t: 'Responder a todos: "Por favor, parem!"', fx: () => { perf(-1); B.stat('hap', -2); return { t: 'Você virou parte do problema. Seu e-mail gerou mais 47 respostas, incluindo uma do diretor: "Quem é essa pessoa?"', c: 'bad' }; } },
    { t: 'Mandar um meme pra todo mundo', sub: 'arriscado', fx: () => { if (B.chance(sorte(0.45))) { perf(2); B.stat('hap', 6); return { t: 'O meme foi a coisa mais bem recebida da história da firma. Até o presidente reagiu com 😂.', c: 'good' }; } perf(-5); return { t: `O meme era sobre o diretor. O diretor estava na lista. Você foi chamad${B.o()} para "uma conversinha".`, c: 'bad' }; } },
    { t: 'Criar uma regra e mandar tudo pra lixeira', fx: () => { B.stat('hap', 2); B.stat('int', 1); return `Você criou um filtro e assistiu ao caos de longe, como ${B.g('um deus', 'uma deusa')} da caixa de entrada.`; } }
  ] });

B.ev({ id: 'wk_peixe', min: 18, max: 75, p: PG, cond: firma, setup: colegaCtx, icon: '🐟', title: 'O peixe do micro-ondas',
  text: (G, c) => `${c.n} esquentou peixe no micro-ondas da copa. De novo. O andar inteiro está com cheiro de feira às duas da tarde.`,
  choices: [
    { t: 'Deixar um bilhete passivo-agressivo', fx: (G, c) => { B.stat('hap', 3); return `Você colou um bilhete: "Prezados, o micro-ondas é coletivo. O cheiro também 🙂". ${c.n} respondeu com outro bilhete. Começou a guerra fria dos post-its.`; } },
    { t: 'Conversar com educação', fx: (G, c) => { if (B.chance(0.6)) { virarColega(c, 8); return { t: `${c.n} pediu desculpas, ficou sem graça e passou a almoçar salada fria. Vocês até viraram parceiros de cafezinho.`, c: 'good' }; } return `${c.n} disse que "peixe é saúde" e esquentou camarão no dia seguinte.`; } },
    { t: 'Revidar esquentando ovo cozido', sub: 'guerra química', fx: () => { B.stat('karma', -2); B.stat('hap', 4); if (B.chance(0.3)) { perf(-4); return { t: 'O RH mandou um e-mail geral sobre "convivência na copa" com uma foto sua no micro-ondas. Ops.', c: 'bad' }; } return 'O cheiro do ovo venceu o do peixe. A copa foi interditada por um dia. Ninguém sabe que foi você.'; } },
    { t: 'Pedir a receita', fx: (G, c) => { virarColega(c, 6); B.stat('hap', 3); return { t: `${c.n} ficou emocionad${oc(c)} e trouxe uma marmita de moqueca pra você. Melhor almoço do ano.`, c: 'good' }; } }
  ] });

B.ev({ id: 'wk_ar_condicionado', min: 18, max: 75, p: PG, cond: office, icon: '🥶', title: 'Guerra do ar-condicionado',
  text: 'O escritório rachou ao meio: o time Polo Norte quer o ar em 17 °C e o time Deserto quer desligar. O controle remoto sumiu misteriosamente.',
  choices: [
    { t: 'Entrar pro time Polo Norte', fx: () => { B.stat('hap', 2); if (B.chance(0.3)) B.disease('resfriado'); return `Você trabalhou de casaco em pleno verão e se sentiu vitorios${B.o()}. Seu nariz discorda.`; } },
    { t: 'Entrar pro time Deserto', fx: () => { B.stat('hap', 2); B.stat('hea', -1); return 'Vocês desligaram o ar. Às três da tarde, o escritório parecia uma sauna com planilhas.'; } },
    { t: 'Esconder o controle na sua gaveta', sub: 'poder absoluto', fx: () => { if (B.chance(0.5)) { B.stat('hap', 6); return { t: `Você controlou o clima da firma por três meses e ninguém desconfiou. Sentiu-se ${B.g('o dono', 'a dona')} da meteorologia.`, c: 'good' }; } perf(-3); return { t: `Acharam o controle na sua gaveta, embaixo do pacote de bolacha. Agora você é ${B.g('o vilão', 'a vilã')} do ar.`, c: 'bad' }; } },
    { t: 'Levar cobertor e ventilador', fx: () => { B.stat('hap', 1); return 'Você montou um microclima na sua mesa. Um colega perguntou se podia alugar meio metro quadrado.'; } }
  ] });

B.ev({ id: 'wk_audio_chefe', min: 18, max: 75, p: PG, cond: temChefia, icon: '🎙️', title: 'O áudio do chefe',
  text: () => { const k = chf(); return `${B.cap(k.seu)} chefe mandou um áudio de 9 minutos e 42 segundos. Os dois primeiros minutos são sobre o trânsito.`; },
  choices: [
    { t: 'Ouvir em velocidade 2x', fx: () => { const k = chf(); perf(3); return `Em 2x, ${k.seu} chefe parecia um esquilo motivacional. Mas você achou a tarefa escondida no minuto 8.`; } },
    { t: 'Responder com um áudio de 12 minutos', sub: 'olho por olho', fx: () => { const k = chf(); if (B.chance(0.5)) { B.stat('hap', 5); return `${B.cap(k.o)} chefe nunca mais mandou áudio longo. Agora manda texto. Com erros de digitação, mas texto.`; } perf(-3); bondChefe(-4); return { t: `${B.cap(k.o)} chefe ouviu em 2x, não entendeu nada e marcou uma reunião pra "alinhar".`, c: 'bad' }; } },
    { t: 'Responder "ok 👍" sem ouvir', fx: () => { if (B.chance(0.5)) return 'Funcionou. O áudio era só um "bom dia" com trilha sonora de buzina.'; perf(-6); return { t: 'O áudio pedia um relatório "pra hoje, sem falta". Você descobriu às seis da tarde.', c: 'bad' }; } }
  ] });

B.ev({ id: 'wk_festa_fim_ano', min: 18, max: 75, p: 0.025, once: false, cond: firma, icon: '🎄', title: 'Confraternização de fim de ano',
  text: 'Festa de fim de ano da firma: salgadinho frio, DJ que só toca axé antigo e open bar de espumante quente.',
  choices: [
    { t: 'Dominar a pista de dança', fx: () => { if (B.skill('danca') > 40 || B.chance(0.4)) { B.stat('hap', 8); perf(2); B.followers(B.rand(10, 120)); return { t: 'Você puxou o trenzinho e a diretoria inteira entrou. Virou lenda da firma.', c: 'good' }; } B.stat('hap', -3); B.stat('hea', -1); return { t: 'Você tentou o passinho do momento e travou a lombar no meio do salão. Filmaram de três ângulos.', c: 'bad' }; } },
    { t: 'Atacar o open bar', sub: 'perigoso', fx: () => { const k = chf(); if (B.chance(0.4)) { perf(-7); bondChefe(-6); return { t: `Depois da quinta taça, você chamou ${k.o} chefe de "parça" e contou o que acha das reuniões. Todo mundo lembra. Você não.`, c: 'bad' }; } B.stat('hap', 6); return 'Você bebeu, riu, abraçou o porteiro e chegou em casa sem nenhum vexame registrado. Milagre natalino.'; } },
    { t: 'Ficar perto da mesa de salgados', fx: () => { B.stat('hap', 4); B.stat('hea', -1); return 'Você comeu 37 coxinhas e ainda levou um pratinho embrulhado em guardanapo. Missão cumprida.'; } },
    { t: 'Não ir', fx: () => { perf(-1); return '"Tenho compromisso." O compromisso era seu sofá. Nenhum arrependimento.'; } }
  ] });

B.ev({ id: 'wk_puxa_saco', min: 18, max: 70, p: PG, cond: temChefia, setup: () => nomeNovo(), icon: '🍯', title: 'O puxa-saco',
  text: (G, c) => { const k = chf(); return `${c.n} chega antes d${k.o} chefe, ri de todas as piadas e já levou bolo caseiro três vezes este mês. Tem promoção no ar.`; },
  choices: [
    { t: 'Entrar na disputa de bajulação', fx: (G, c) => { if (B.chance(0.45 + (B.trait('carismatico') ? 0.15 : 0))) { perf(6); bondChefe(6); return { t: 'Você levou bolo de pote E elogiou o corte de cabelo da chefia. Venceu a batalha do açúcar.', c: 'good' }; } perf(-2); B.stat('hap', -3); return { t: `Seu bolo solou. O bolo de ${c.n} tinha cobertura de brigadeiro. Derrota humilhante.`, c: 'bad' }; } },
    { t: 'Ignorar e mostrar serviço', fx: () => { perf(4); B.stat('hap', -1); return 'Você deixou os números falarem por você. Eles falaram baixinho, mas falaram.'; } },
    { t: 'Expor com ironia na reunião', sub: 'arriscado', fx: (G, c) => { virarInimigo(c); if (B.chance(0.5)) { B.stat('hap', 6); return `Você perguntou se ${c.n} queria levar as pantufas da chefia também. A sala riu. ${c.n} nunca mais olhou na sua cara.`; } perf(-5); return { t: `Ninguém riu. A chefia achou "desnecessário". E ${c.n} ganhou mais um motivo pra levar bolo.`, c: 'bad' }; } }
  ] });

const FOFOCAS = [c => `vai ser demitid${oc(c)}`, () => 'está namorando alguém do financeiro', () => 'ganhou na loteria e continua vindo trabalhar "por hobby"', c => `é sobrinh${oc(c)} do dono`, () => 'pediu aumento e ganhou uma planta'];
B.ev({ id: 'wk_fofoca', min: 18, max: 75, p: 0.015, once: false, cond: firma, setup: () => { const c = colegaCtx(); c.top = B.pick(FOFOCAS)(c); return c; }, icon: '☕', title: 'Fofoca do cafezinho',
  text: (G, c) => `No cafezinho, correu o boato de que ${c.n} ${c.top}. A copa nunca esteve tão movimentada.`,
  choices: [
    { t: 'Espalhar pro setor todo', fx: () => { B.stat('karma', -3); if (B.chance(0.35)) { perf(-4); return { t: 'O boato era mentira e descobriram que a fonte era você. Agora o assunto do cafezinho é você.', c: 'bad' }; } B.stat('hap', 3); return 'Você contou "só pra três pessoas". Em uma hora, até o porteiro sabia.'; } },
    { t: 'Guardar segredo', fx: () => { B.stat('karma', 2); return 'Você ouviu tudo, balançou a cabeça e não contou pra ninguém. Pessoa de confiança: espécie raríssima.'; } },
    { t: 'Perguntar direto pra pessoa', fx: (G, c) => { if (B.chance(0.5)) { virarColega(c, 10); return { t: `${c.n} riu, desmentiu tudo e agradeceu por você ter perguntado em vez de espalhar. Nasceu uma parceria.`, c: 'good' }; } return `${c.n} ficou vermelh${oc(c)} e mudou de assunto. Agora você tem certeza de que era verdade.`; } }
  ] });

B.ev({ id: 'wk_fusao', min: 20, max: 70, p: 0.012, cond: G => firma(G) && !concurso(G), icon: '🤝', title: 'Fusão de empresas',
  text: 'Sua empresa vai se fundir com a concorrente. O novo logo é a soma dos dois antigos, e ninguém sabe quem vai mandar em quem.',
  choices: [
    { t: 'Se oferecer pro comitê de integração', fx: () => { if (B.chance(0.5 + (perfOf() - 50) / 150)) { perf(10); B.stat('hap', 3); return { t: 'Você organizou a integração e virou referência na "nova cultura". Ganhou até um crachá de outra cor.', c: 'good' }; } perf(-3); B.stat('hea', -3); return { t: 'Você passou seis meses em reuniões de "sinergia" e no fim decidiram que nem precisava de comitê.', c: 'bad' }; } },
    { t: 'Aderir ao PDV (demissão voluntária)', sub: 'leva grana, perde o emprego', fx: () => { const v = Math.max(P(8000), Math.round(sal() * 0.6)); sairComAcordo(); B.money(v); B.stat('hap', 4); return `Você aderiu ao plano de demissão voluntária e saiu com ${R$(v)} no bolso. Próximo capítulo: descobrir o que fazer da vida.`; } },
    { t: () => `Ficar quiet${B.o()} e esperar`, fx: () => { if (B.chance(0.75)) return 'Você sobreviveu à fusão fazendo exatamente o mesmo trabalho, só que com outro logo no e-mail.'; perf(-6); return { t: 'Seu setor ganhou uma chefia vinda da outra empresa, que acha que tudo que vocês faziam estava errado.', c: 'bad' }; } }
  ] });

B.ev({ id: 'wk_greve', min: 18, max: 70, p: 0.015, once: false, cond: G => firma(G) && !pt(G), icon: '📢', title: 'Greve!',
  text: 'O sindicato decretou greve por reajuste. Tem carro de som na porta e um colega distribuindo apito.',
  choices: [
    { t: 'Aderir à greve', fx: G => { B.stat('hap', 4); B.stat('karma', 2); if (concurso(G) || B.chance(0.65)) { const r = B.rand(4, 8) / 100; aumento(r); return { t: `Depois de três semanas de piquete e churrasquinho na calçada, a categoria conseguiu ${pct(r)}% de reajuste!`, c: 'good' }; } perf(-4); return { t: 'A greve terminou sem acordo e com desconto dos dias parados. Pelo menos o churrasquinho do piquete era bom.', c: 'bad' }; } },
    { t: 'Furar a greve', fx: () => { perf(5); B.stat('karma', -2); B.npcs('colega').forEach(p => B.bond(p, -6)); return `Você entrou pelos fundos e trabalhou sozinh${B.o()} num andar vazio. A chefia gostou. Os colegas, nem um pouco.`; } },
    { t: 'Ficar em casa e ver no que dá', fx: () => { B.stat('hap', 2); return 'Você acompanhou a greve pelo grupo do zap, deitad' + B.o() + ' no sofá. Ativismo de controle remoto.'; } }
  ] });

B.evCap(B.ev({ id: 'wk_reajuste', min: 16, max: 80, p: 0.06, once: false, cond: firma, icon: '📈',
  fx: () => { const r = B.rand(2, 6) / 100; aumento(r); return { t: B.pick([`Saiu o reajuste do dissídio: ${pct(r)}%. A inflação leu a notícia e deu risada.`, `Seu salário foi reajustado em ${pct(r)}%. Já tem boleto de olho nesse dinheiro.`, `Reajuste anual de ${pct(r)}%! Dá pra trocar o café de pacote pelo de grão. Uma vez.`]), c: 'good' }; } }), { cd: 5 });

B.ev({ id: 'wk_plr', min: 18, max: 75, p: 0.04, once: false, cond: G => firma(G) && !pt(G) && !concurso(G),
  setup: () => ({ v: Math.max(P(1000), Math.round(sal() * B.randf(0.05, 0.15))) }), icon: '💰', title: 'Caiu a PLR!',
  text: (G, c) => `A empresa bateu a meta e caiu a participação nos lucros: ${R$(c.v)}. O dinheiro já está te olhando com cara de "me gasta".`,
  choices: [
    { t: 'Torrar num fim de semana épico', fx: (G, c) => { const s = Math.round(c.v * 0.1); B.money(s); B.stat('hap', 8); return { t: `Você foi pra praia, comeu camarão e voltou com ${R$(s)} e um bronzeado de respeito.`, c: 'good' }; } },
    { t: 'Guardar tudo', fx: (G, c) => { B.money(c.v); B.stat('hap', B.trait('economico') ? 5 : 2); return 'Você guardou a PLR inteira. Seu eu do futuro mandou um joinha.'; } },
    { t: 'Tapar o buraco das dívidas', cond: () => B.cash() < 0, fx: (G, c) => { B.money(c.v); B.stat('hap', 3); return 'A PLR foi direto pro buraco. Pelo menos o buraco diminuiu.'; } },
    { t: 'Presentear a família', cond: () => familia().length > 0, fx: (G, c) => { B.money(Math.round(c.v * 0.4)); familia().forEach(p => B.bond(p, 5)); B.stat('hap', 5); return { t: 'Você distribuiu presentes pra família. Pela primeira vez, ninguém perguntou "e o emprego, como vai?".', c: 'good' }; } }
  ] });

B.ev({ id: 'wk_cracha', min: 16, max: 75, p: PG, cond: firma, icon: '🪪', title: 'Crachá perdido',
  text: 'Você perdeu o crachá. A catraca não te reconhece e o segurança, que te vê todo santo dia, finge que nunca te viu na vida.',
  choices: [
    { t: () => `Pagar a segunda via (${R$(P(60))})`, cond: () => B.age() < 18 || B.cash() >= P(60), fx: () => { B.money(-P(60)); B.stat('hap', -1); return `O RH cobrou a segunda via e tirou uma foto nova às 7h da manhã. Agora você parece foragid${B.o()} todo dia.`; } },
    { t: () => `Passar grudad${B.o()} num colega na catraca`, fx: () => { if (B.chance(0.6)) { B.stat('hap', 2); return `Você passou colad${B.o()} num colega como um ninja corporativo. Repetiu isso por três semanas.`; } perf(-3); return { t: 'A catraca travou com vocês dois dentro. Chamaram a manutenção e o vídeo foi parar no grupo da firma.', c: 'bad' }; } },
    { t: 'Procurar no bolso da calça de ontem', fx: () => { if (B.chance(0.5)) { B.money(P(10)); return { t: 'Estava lá! Junto com uma nota de dez e uma bala de coco. Dia abençoado.', c: 'good' }; } return 'Não estava. Mas você achou um fone que jurava ter perdido no ano passado.'; } }
  ] });

B.ev({ id: 'wk_ead', min: 18, max: 75, p: PG, cond: office, icon: '💻', title: 'Treinamento obrigatório',
  text: 'O RH liberou o treinamento obrigatório de conduta: 14 horas de vídeo com um narrador que parece estar lendo a bula de um remédio.',
  choices: [
    { t: 'Assistir tudo com atenção', fx: () => { B.stat('int', 2); perf(3); B.stat('hap', -2); return `Você assistiu tudo e agora sabe que não pode aceitar presentes de fornecedores acima de ${R$(P(100))}. Nem um panetone a mais.`; } },
    { t: 'Deixar rodando no mudo', fx: () => { if (B.chance(0.6)) { B.stat('hap', 2); return 'Você deixou o vídeo rodando e jogou paciência. No teste final, chutou tudo na letra C e passou com 70%.'; } perf(-3); return { t: 'O sistema detectou inatividade e zerou seu progresso. Você teve que começar de novo. Do módulo 1.', c: 'bad' }; } },
    { t: 'Pedir pro estagiário fazer por você', sub: 'antiético', fx: () => { B.stat('karma', -4); if (B.chance(0.3)) { perf(-5); return { t: 'O estagiário fez o curso em seu nome e tirou 100. O RH estranhou, porque você nunca tirou 100 em nada.', c: 'bad' }; } return 'O estagiário fez, passou e agora te olha como quem guarda um segredo.'; } }
  ] });

B.ev({ id: 'wk_familia', min: 18, max: 75, p: PG, cond: temChefia, icon: '👨‍👩‍👧', title: '"Aqui somos uma família"',
  text: () => { const k = chf(); return `Na reunião geral, ${k.seu} chefe disse, emocionad${k.o}: "Aqui não somos uma empresa, somos uma família!". Logo depois, anunciou que não vai ter aumento este ano.`; },
  choices: [
    { t: 'Aplaudir de pé', fx: () => { const k = chf(); perf(3); bondChefe(4); B.stat('hap', -2); return `Você aplaudiu com tanta vontade que ${k.o} chefe te chamou de "exemplo de cultura". O salário continua de primo distante.`; } },
    { t: 'Perguntar se família paga hora extra', sub: 'ousado', fx: () => { const k = chf(); if (B.chance(0.45 + (B.trait('carismatico') ? 0.15 : 0))) { B.stat('hap', 7); return { t: `A sala inteira riu. ${B.cap(k.o)} chefe riu amarelo. No mês seguinte, saiu um vale-pizza para todos. Pequenas vitórias.`, c: 'good' }; } perf(-6); bondChefe(-6); return { t: `${B.cap(k.o)} chefe não riu. Agora você é "aquele parente que ninguém convida pro Natal".`, c: 'bad' }; } },
    { t: 'Sorrir e acenar', fx: () => 'Você sorriu, acenou e foi pegar pão de queijo no coffee break. Sabedoria ancestral.' }
  ] });

B.ev({ id: 'wk_vaquinha', min: 16, max: 75, p: PG, cond: temChefia, icon: '🎂', title: 'Vaquinha do aniversário',
  text: () => { const k = chf(); return `Passaram a vaquinha do aniversário d${k.o} chefe. A planilha mostra quem deu e quanto: tem gente que deu ${R$(P(5))}, tem gente que deu ${R$(P(200))}.`; },
  choices: [
    { t: () => `Dar ${R$(P(20))}`, cond: () => B.age() < 18 || B.cash() >= P(20), fx: () => { const k = chf(); B.money(-P(20)); return `Você deu o valor justo e assinou o cartão com "Felicidades! 🎉". Nem sabe quantos anos ${k.o} chefe está fazendo.`; } },
    { t: () => `Dar ${R$(P(150))} e assinar em destaque`, cond: () => B.cash() >= P(150), fx: () => { const k = chf(); B.money(-P(150)); bondChefe(6); perf(2); return `${B.cap(k.o)} chefe viu seu nome em destaque no cartão. Você subiu um pontinho no conceito. Investimento de alto risco.`; } },
    { t: 'Dizer que já deu', sub: 'mentirinha', fx: () => { B.stat('karma', -2); if (B.chance(0.3)) { B.stat('hap', -4); return { t: 'A planilha não mente. A organizadora te olhou como quem anota uma dívida eterna.', c: 'bad' }; } B.stat('hap', 2); return 'Ninguém conferiu. Você ainda comeu dois pedaços de bolo. Crime perfeito.'; } }
  ] });

B.ev({ id: 'wk_dress_code', min: 18, max: 70, p: PG, cond: office, icon: '👔', title: 'Novo dress code',
  text: 'A empresa lançou o dress code "casual chique de sexta-feira, sem exageros, porém com personalidade". Ninguém entendeu.',
  choices: [
    { t: () => `Ir de ${B.g('terno', 'tailleur')} completo`, fx: () => { perf(2); B.stat('hea', -1); return `Você foi de ${B.g('terno', 'tailleur')} num calor de 35 graus. Parecia ${B.g('um ministro', 'uma ministra')} derretendo, mas o diretor elogiou.`; } },
    { t: 'Ir de bermuda e chinelo', sub: 'casual demais', fx: () => { if (B.chance(0.35)) { B.stat('hap', 6); return { t: 'Você chegou de bermuda e virou tendência. Na sexta seguinte, metade do andar estava de chinelo.', c: 'good' }; } perf(-4); return { t: 'O RH pediu pra você "trocar de roupa e voltar". Você voltou de calça jeans e dignidade arranhada.', c: 'bad' }; } },
    { t: 'Camisa social com tênis', fx: () => { B.stat('hap', 3); return 'O meio-termo perfeito. Você parecia fundador de startup, sem a parte do dinheiro.'; } }
  ] });

B.ev({ id: 'wk_reuniao_chamado', min: 18, max: 75, p: 0.015, once: false, cond: office, icon: '😶', title: '"E você, o que acha?"',
  text: 'Reunião de duas horas. Você estava pensando no almoço quando todo mundo virou pra você: "E aí, o que você acha?"',
  choices: [
    { t: '"Concordo com o que foi dito"', fx: () => { if (B.chance(0.7)) { perf(1); return 'Funcionou. Sempre funciona. É a frase mais poderosa do mundo corporativo.'; } perf(-3); return { t: 'Eles tinham acabado de discordar entre si. Você concordou com os dois lados. Silêncio constrangedor.', c: 'bad' }; } },
    { t: '"Vamos levar isso offline"', fx: () => { perf(3); B.stat('hap', 2); return `Ninguém sabe o que significa, mas todos acenaram. Você ganhou fama de estratégic${B.o()}.`; } },
    { t: 'Confessar que estava viajando', fx: () => { if (B.chance(0.5)) { B.stat('hap', 3); return `Todo mundo riu, porque todo mundo também estava viajando. A reunião acabou mais cedo. ${B.g('Herói', 'Heroína')} do dia.`; } perf(-4); return { t: 'A chefia repetiu os 40 minutos de apresentação só pra você.', c: 'bad' }; } }
  ] });

B.ev({ id: 'wk_pra_ontem', min: 18, max: 75, p: PG, cond: temChefia, icon: '⏰', dx: 'O trabalho pra ontem', title: 'Pra ontem',
  text: () => { const k = chf(); return `${B.cap(k.seu)} chefe parou na sua mesa às 17h50: "Preciso disso pra ontem." Você ainda nem sabe o que é "isso".`; },
  choices: [
    { t: 'Virar a noite', fx: () => { const k = chf(); perf(7); B.stat('hea', -4); B.stat('hap', -3); return `Você entregou às 7h. ${B.cap(k.o)} chefe respondeu às 15h: "Ah, era pra semana que vem, mas ótimo."`; } },
    { t: 'Negociar o prazo', fx: () => { if (B.chance(0.55 + intB())) { perf(2); return 'Você explicou que "ontem" já passou e conseguiu até sexta. Diplomacia nível ONU.'; } perf(-4); return { t: '"Ontem" virou "agora". Você saiu às 23h e ainda levou bronca.', c: 'bad' }; } },
    { t: 'Fazer de qualquer jeito e entregar', fx: () => { if (B.chance(0.5)) { perf(2); return 'Ninguém leu. Ninguém nunca lê. Você aprendeu uma lição perigosa.'; } perf(-6); return { t: 'Leram. Justamente dessa vez, leram. E acharam o texto de exemplo esquecido na página 3.', c: 'bad' }; } }
  ] });

B.ev({ id: 'wk_estagiario', min: 23, max: 70, p: PG, cond: G => G.evDone.ol_estagiario == null && firma(G) && !pt(G), setup: () => nomeNovo(), icon: '🐣', title: 'Chegou estagiário',
  text: (G, c) => `Chegou ${c.cg === 'f' ? 'uma estagiária nova' : 'um estagiário novo'} no setor, ${c.n}, e adivinha quem vai ser responsável por ensinar tudo?`,
  choices: [
    { t: 'Ensinar com paciência', fx: (G, c) => { const p = B.newNpc({ rel: 'colega', g: c.cg, first: c.n, age: B.rand(19, 23), bond: B.rand(65, 80) }); p.job = c.cg === 'f' ? 'Estagiária' : 'Estagiário'; perf(3); B.stat('karma', 2); return { t: `${c.n} aprendeu rápido e agora te chama de "mestre". Você se sentiu ${B.g('um sábio', 'uma sábia')} do escritório.`, c: 'good' }; } },
    { t: 'Mandar buscar café o dia todo', fx: (G, c) => { B.stat('karma', -3); B.stat('hap', 2); return `${c.n} trouxe 23 cafés em uma semana e não aprendeu nada além do caminho da copa.`; } },
    { t: 'Delegar todo o seu trabalho', sub: 'arriscado', fx: (G, c) => { if (B.chance(0.4)) { perf(5); B.stat('hap', 4); return { t: `${c.n} fez tudo melhor que você. Isso é ótimo e assustador ao mesmo tempo.`, c: 'good' }; } perf(-6); return { t: `${c.n} apagou a pasta compartilhada inteira no terceiro dia. Você foi junto na bronca.`, c: 'bad' }; } }
  ] });

B.evCap(B.ev({ id: 'wk_funcionario_mes', min: 16, max: 80, p: 0.05, once: false, cond: G => temChefia(G) && perfOf() >= 75, icon: '🏅',
  fx: () => { B.stat('hap', 4); perf(1); return { t: `Você foi eleit${B.o()} funcionári${B.o()} do mês! Ganhou uma foto na parede (tirada de um ângulo terrível) e um vale-pizza.`, c: 'good' }; } }), { max: 2, cd: 4 });

B.ev({ id: 'wk_avaliacao360', min: 20, max: 70, p: PG, cond: office, icon: '🔄', title: 'Avaliação 360°',
  text: () => `Chegou a avaliação 360°: você avalia a chefia, os colegas e a si mesm${B.o()}. "É anônima", garante o RH, com um sorrisinho.`,
  choices: [
    { t: () => `Ser sincer${B.o()} sobre a chefia`, fx: () => { const k = chf(); if (B.chance(0.5)) { perf(4); B.stat('hap', 4); return { t: `Seu feedback foi tão bem escrito que ${k.o} chefe mudou de verdade. Agora faz reuniões de 15 minutos. Milagre.`, c: 'good' }; } perf(-5); bondChefe(-10); return { t: `Era anônima, mas você foi a única pessoa que usou a palavra "procrastinação". ${B.cap(k.o)} chefe sabe.`, c: 'bad' }; } },
    { t: 'Dar nota máxima pra todo mundo', fx: () => { B.stat('hap', 1); return 'Todo mundo é nota 10, inclusive você. Paz mundial corporativa.'; } },
    { t: 'Nota 10 pra você, nota 6 pros outros', sub: 'audacioso', fx: () => { perf(-2); B.stat('hap', 3); return 'O RH achou "curioso" que sua autoavaliação fosse a única nota 10 do setor.'; } }
  ] });

const novoChefe = (c, bond) => { B.npcs('chefe').forEach(p => { p.rel = 'conhecido'; }); const b = B.newNpc({ rel: 'chefe', g: c.cg, first: c.n, age: c.age, bond }); b.job = 'Chefe'; return b; };
B.ev({ id: 'wk_chefe_novo', min: 25, max: 70, p: PG, cond: G => temChefia(G) && !B.npcs('chefe').some(p => (G.rv && G.rv.id === p.id) || p.yCh === G.year) && (G.job.yrs || 0) >= 2,
  setup: () => { const c = nomeNovo(); c.age = Math.max(24, B.age() - B.rand(3, 9)); return c; }, icon: '🆕', title: 'Chefia nova',
  text: (G, c) => `Chegou ${c.cg === 'f' ? 'uma chefe nova' : 'um chefe novo'}: ${c.n}, ${c.age} anos, que fala "mindset" a cada frase e quer "chacoalhar a estrutura".`,
  choices: [
    { t: 'Conquistar desde o primeiro dia', fx: (G, c) => { novoChefe(c, B.rand(62, 78)); perf(4); return { t: `Você levou café, elogiou o "mindset" e virou braço direito de ${c.n} em uma semana.`, c: 'good' }; } },
    { t: 'Testar os limites', fx: (G, c) => { novoChefe(c, 35); if (B.chance(0.4)) { B.stat('hap', 4); return `Você chegou 15 minutos atrasad${B.o()} todo dia e ${c.n} nem percebeu. Ou percebeu e está guardando pra depois.`; } perf(-6); return { t: `${c.n} percebeu e marcou "uma conversa de alinhamento de expectativas". Assustador.`, c: 'bad' }; } },
    { t: 'Manter distância profissional', fx: (G, c) => { novoChefe(c, 50); return 'Bom dia, boa tarde, relatório entregue. A relação mais saudável da firma.'; } }
  ] });

B.ev({ id: 'wk_chefe_toxico', min: 18, max: 70, p: 0.03, cond: G => temChefia(G) && B.npcs('chefe').some(p => (p.bond ?? 50) < 45),
  setup: () => { const b = B.npcs('chefe').find(p => (p.bond ?? 50) < 45); return b ? { b, n: B.first(b), cg: b.g } : null; }, icon: '😤', title: 'Chefia tóxica',
  text: (G, c) => `${c.n}, ${c.cg === 'f' ? 'sua chefe' : 'seu chefe'}, gritou com você na frente de todo mundo por causa d${B.officeJob(G) ? 'a fonte errada numa apresentação. "Eu pedi Bobo Sans, não Comic Bobo!"' : 'e uma vassoura fora do lugar. "Eu falei atrás da porta, não do lado da porta!"'}`,
  choices: [
    { t: 'Denunciar ao RH', fx: (G, c) => { B.bond(c.b, -10); if (B.chance(0.55)) { B.stat('hap', 6); B.stat('karma', 3); return { t: `O RH abriu uma investigação e ${c.n} foi mandad${oc(c)} para um curso de "liderança humanizada". Voltou mais calm${oc(c)}. Por enquanto.`, c: 'good' }; } perf(-4); return { t: 'O RH disse que vai "acompanhar o caso". O caso continua gritando com você toda segunda.', c: 'bad' }; } },
    { t: 'Engolir em seco', fx: () => { B.stat('hap', -5); B.stat('hea', -2); perf(2); return `Você respirou fundo, contou até mil e ${B.officeJob(B.G) ? 'trocou a fonte' : 'mudou a vassoura de lugar'}. Seu estômago registrou uma reclamação formal.`; } },
    { t: 'Responder no mesmo tom', sub: 'muito arriscado', fx: (G, c) => { if (B.chance(0.35)) { B.stat('hap', 8); B.bond(c.b, 5); return { t: `Silêncio total. Depois disso, ${c.n} passou a te tratar com um respeito estranho.`, c: 'good' }; } perf(-12); B.bond(c.b, -15); B.stat('hap', 2); if (!concurso(G) && perfOf() < 25 && B.chance(0.5)) { demitir(); return { t: 'Você soltou tudo que estava guardado havia anos. Foi lindo. Foi também sua última frase na empresa.', c: 'bad' }; } return { t: 'Lavou a alma, mas ganhou uma advertência por escrito e um inimigo de crachá.', c: 'bad' }; } }
  ] });

B.ev({ id: 'wk_cobrir_ferias', min: 18, max: 70, p: PG, cond: firma, setup: colegaCtx, icon: '🏖️', title: 'Cobrindo as férias',
  text: (G, c) => `${c.n} saiu de férias por 30 dias e deixou tudo com você. Inclusive uma planta que precisa ser regada e um cliente que liga chorando.`,
  choices: [
    { t: 'Cobrir com dedicação', fx: (G, c) => { perf(6); B.stat('hea', -2); B.stat('hap', -2); if (c.p) B.bond(c.p, 6); return `Você deu conta de tudo. ${c.n} voltou com um ímã de geladeira de presente. Um ímã.`; } },
    { t: 'Fazer o mínimo', fx: () => { perf(-1); return 'Você só apagou os incêndios que já estavam soltando fumaça. A planta sobreviveu. O cliente, mais ou menos.'; } },
    { t: 'Deixar tudo acumulado', sub: 'vingança fria', fx: (G, c) => { B.stat('karma', -2); B.stat('hap', 3); if (c.p) B.bond(c.p, -8); return `${c.n} voltou e encontrou 412 e-mails não lidos e a planta morta. A paz acabou junto com as férias.`; } }
  ] });

B.ev({ id: 'wk_marmita', min: 16, max: 75, p: PG, cond: firma, icon: '🍮', title: 'O pudim sumiu',
  text: 'Alguém comeu o pudim que você deixou na geladeira da firma. O pote tinha seu nome escrito em caneta permanente. Sublinhado. Duas vezes. Isso é guerra.',
  choices: [
    { t: 'Bilhete ameaçador na geladeira', fx: () => { B.stat('hap', 2); return 'Você colou: "Eu sei o que você comeu na terça". Nas semanas seguintes, ninguém mais encostou nos seus potes. O medo funciona.'; } },
    { t: 'Armadilha: etiqueta de "amostra de laboratório"', sub: 'terror psicológico', fx: () => { if (B.chance(0.6)) { B.stat('hap', 8); return { t: 'Você colou no pote novo: "AMOSTRA — NÃO CONSUMIR". Às 13h05, alguém do financeiro saiu correndo pro banheiro, pálido. Caso encerrado.', c: 'good' }; } B.stat('hap', -3); return { t: 'Ninguém mexeu no pote. Mas a faxina viu a etiqueta e jogou sua "amostra" no lixo, com pudim e tudo.', c: 'bad' }; } },
    { t: 'Deixar pra lá e pedir um lanche', fx: () => { B.money(-P(40)); return 'Você pediu um lanche e superou. Mas nunca esqueceu.'; } }
  ] });

B.ev({ id: 'wk_ia', min: 18, max: 70, p: PG, cond: office, icon: '🤖', title: 'O robô da firma',
  text: 'A empresa implantou o "BoboGPT", uma inteligência artificial que promete fazer metade do seu trabalho. A outra metade é corrigir o que ela faz.',
  choices: [
    { t: 'Aprender a usar direitinho', fx: () => { B.stat('int', 2); perf(6); return { t: 'Você virou a pessoa que "manja do robô". Agora todo mundo te pede ajuda. Ontem foi o próprio robô.', c: 'good' }; } },
    { t: 'Deixar o robô fazer tudo', sub: 'arriscado', fx: () => { if (B.chance(0.45)) { B.stat('hap', 5); perf(2); return 'O robô fez seu relatório em 3 segundos. Você passou a tarde vendo vídeo de gato. Ninguém percebeu.'; } perf(-7); return { t: 'O robô inventou números no seu relatório, incluindo um lucro de "R$ banana". O diretor percebeu.', c: 'bad' }; } },
    { t: 'Desconfiar e fazer tudo à mão', fx: () => { perf(-1); B.stat('hap', 1); return 'Você fez tudo como antigamente. Demorou o dobro, mas pelo menos os erros são seus.'; } }
  ] });

B.ev({ id: 'wk_post_corporativo', min: 18, max: 70, p: PG, cond: office, icon: '💼', title: 'Post corporativo',
  text: 'O marketing pediu pra todo mundo postar no Bobedin: "Orgulho de fazer parte deste time! 🚀 #gratidão". Com selfie segurando o crachá.',
  choices: [
    { t: 'Postar um textão inspirador', fx: () => { B.followers(B.rand(30, 300)); perf(2); B.stat('hap', -1); return 'Você escreveu sobre as lições de liderança que aprendeu com um pão de queijo. Duas mil curtidas e três propostas de coach.'; } },
    { t: 'Postar só a foto', fx: () => { perf(1); return 'Foto com crachá e sorriso amarelo. Sua tia comentou "orgulho" e marcou a família inteira.'; } },
    { t: 'Não postar', fx: () => 'Você ignorou o pedido. O marketing mandou três lembretes e desistiu. Liberdade.' }
  ] });

B.ev({ id: 'wk_viagem', min: 22, max: 70, p: PG, cond: G => temChefia(G) && !pt(G) && !concurso(G), icon: '🧳', title: 'Viagem a trabalho',
  text: 'A empresa vai te mandar para uma convenção num hotel de beira de estrada com "centro de eventos". Tudo pago, inclusive o ovo mexido de pacote no café da manhã.',
  choices: [
    { t: 'Fazer networking sem parar', fx: () => { perf(5); if (B.chance(0.4)) { const p = B.newNpc({ rel: 'conhecido', age: idadeColega(), bond: B.rand(45, 65) }); p.job = B.jobTitle() || null; } return 'Você distribuiu cartões, ouviu nove palestras sobre "disrupção" e voltou com 40 contatos novos. Lembra o nome de dois.'; } },
    { t: 'Aproveitar o hotel', fx: () => { B.stat('hap', 7); perf(-1); return `Você foi a uma palestra e passou o resto do tempo entre a piscina e o bufê. Voltou recarregad${B.o()}.`; } },
    { t: 'Ficar no quarto vendo TV', fx: () => { B.stat('hap', 3); return 'Você assistiu a quatro filmes dublados na TV do hotel. Melhor viagem de trabalho da vida.'; } }
  ] });

B.ev({ id: 'wk_caixinha', min: 18, max: 70, p: PG, cond: firma, icon: '🗳️', title: 'Caixinha de sugestões',
  text: 'A diretoria instalou uma caixinha de sugestões no corredor, ao lado do bebedouro que está quebrado há meses.',
  choices: [
    { t: 'Sugerir algo útil de verdade', fx: () => { if (B.chance(0.4 + intB())) { perf(6); return { t: 'Sua ideia de cancelar a reunião de segunda foi aceita! A produtividade subiu e seu nome apareceu no e-mail geral.', c: 'good' }; } return 'Sua sugestão foi "analisada com carinho" e nunca mais vista, como todas as outras da história da caixinha.'; } },
    { t: 'Sugerir "aumento pra todos"', fx: () => { B.stat('hap', 2); return 'A sugestão foi lida em voz alta na reunião. Todo mundo riu. Ninguém aumentou nada.'; } },
    { t: 'Sugestão anônima e ácida', sub: 'pequena maldade', fx: () => { B.stat('karma', -2); B.stat('hap', 4); if (B.chance(0.25)) { perf(-4); return { t: 'Reconheceram sua letra. E o erro de português que você sempre comete.', c: 'bad' }; } return 'Você escreveu: "Que a chefia aprenda a usar o botão de mudo". Foi o assunto da semana.'; } }
  ] });

B.ev({ id: 'wk_proposta', min: 22, max: 62, p: 0.02, cond: G => firma(G) && !pt(G) && !concurso(G) && perfOf() >= 60, icon: '📞', title: 'Proposta da concorrência',
  text: 'Um caçador de talentos ligou: a concorrente quer você. Salário maior, vale-refeição melhor e uma máquina de café que mói o grão na hora.',
  choices: [
    { t: 'Usar a proposta pra negociar', fx: () => { const k = chf(); if (B.chance(0.5 + (perfOf() - 60) / 80)) { const r = B.rand(8, 15) / 100; aumento(r); return { t: `Você contou da proposta e ganhou ${pct(r)}% de aumento pra ficar. A máquina de café da concorrente continua nos seus sonhos.`, c: 'good' }; } perf(-5); bondChefe(-5); return { t: `"Então vai", disse ${k.o} chefe. Você não foi. Agora o clima está estranho e o café continua ruim.`, c: 'bad' }; } },
    { t: 'Recusar por lealdade', fx: () => { B.stat('hap', 2); B.stat('karma', 1); return 'Você recusou por lealdade. Ninguém na firma vai saber disso, o que torna o gesto ainda mais nobre (e inútil).'; } },
    { t: 'Ir à entrevista só pelo café', fx: () => { B.stat('hap', 3); return 'Você foi à entrevista, tomou três cafés de grão moído na hora e disse que "ia pensar". A vida tem pequenos prazeres.'; } }
  ] });

B.ev({ id: 'wk_tempo_casa', min: 22, max: 80, p: 0.25, cond: G => temChefia(G) && (G.job.yrs || 0) >= 5, icon: '🎖️',
  fx: G => { B.stat('hap', 3); return { t: `${B.anos(G.job.yrs)} de casa! O RH te deu uma caneca com o logo da empresa e um bolo de supermercado. Emoção contida.`, c: 'good' }; } });

B.ev({ id: 'wk_promoveram_outro', min: 22, max: 62, p: PG, cond: G => temChefia(G) && perfOf() < 70, setup: () => nomeNovo(), icon: '🏆', title: 'Promoveram outra pessoa',
  text: (G, c) => `${c.n} foi promovid${oc(c)} pra vaga que você queria. ${B.cap(elec(c))} tem metade do seu tempo de casa e o dobro de "networking".`,
  choices: [
    { t: 'Dar os parabéns de coração', fx: (G, c) => { B.stat('karma', 3); B.stat('hap', -2); virarColega(c, 8); return `Você deu um abraço sincero. ${c.n} se emocionou e prometeu te ajudar. Quem sabe.`; } },
    { t: 'Pedir feedback à chefia', fx: () => { perf(5); return 'A chefia te deu três pontos de melhoria e um "você está no radar". Você anotou tudo e foi pra cima.'; } },
    { t: 'Ficar de cara amarrada o mês inteiro', fx: () => { B.stat('hap', -4); perf(-3); return { t: 'Você passou o mês de cara amarrada e suspirando alto. Todo mundo percebeu, inclusive quem decide a próxima promoção.', c: 'bad' }; } }
  ] });

B.ev({ id: 'wk_caixa_papelao', min: 20, max: 70, p: PG, cond: firma, setup: colegaCtx, icon: '📦', dx: 'Demissão com caixa de papelão', title: 'A caixa de papelão',
  text: (G, c) => `${c.n} foi demitid${oc(c)} e está saindo com a caixa de papelão: um porta-retrato, um cacto e a caneca "Não fale comigo antes do café".`,
  choices: [
    { t: 'Ajudar a carregar e dar apoio', fx: (G, c) => { B.stat('karma', 3); B.stat('hap', -2); if (c.p) { c.p.rel = 'amigo'; B.bond(c.p, 10); c.p.job = null; } else { c.p = B.newNpc({ rel: 'amigo', g: c.cg, first: c.n, age: idadeColega(), bond: B.rand(55, 70) }); c.p.job = null; } return { t: `Você ajudou ${c.n} a levar tudo até o ponto de ônibus e prometeu manter contato. Desta vez, é sério.`, c: 'good' }; } },
    { t: 'Pedir o cacto', fx: (G, c) => { if (c.p) { c.p.rel = 'conhecido'; c.p.job = null; } B.addItem({ kind: 'item', name: 'Cacto herdado da firma', icon: '🌵', value: P(15) }); B.stat('hap', 3); return `${c.n} te deu o cacto: "Cuida bem dele." O cacto vai sobreviver a todos vocês.`; } },
    { t: 'Fingir que está numa ligação', fx: (G, c) => { if (c.p) { c.p.rel = 'conhecido'; c.p.job = null; } B.stat('karma', -2); return 'Você fingiu uma ligação importante até a pessoa ir embora. Covardia corporativa nível máster.'; } }
  ] });

B.ev({ id: 'wk_vizinho_ho', min: 18, max: 75, p: 0.07, cond: G => !!(G.job && G.wk && G.wk.ho === G.job.id), icon: '🔨', title: 'Home office: o vizinho',
  text: 'Bem na hora da sua apresentação para a diretoria, o vizinho começou uma reforma. Com furadeira. E martelo. E rádio no último volume.',
  choices: [
    { t: 'Apresentar mesmo assim, gritando', fx: () => { if (B.chance(0.5)) { perf(4); return { t: `Você apresentou por cima da furadeira com tanta convicção que a diretoria achou que era efeito sonoro. Ousad${B.o()}!`, c: 'good' }; } perf(-3); return { t: 'Ninguém ouviu nada. A diretoria pediu pra você "mandar por e-mail". Derrota técnica.', c: 'bad' }; } },
    { t: 'Fingir que a internet caiu', fx: () => { B.stat('hap', 2); B.stat('karma', -1); return 'Você congelou a câmera numa cara séria e saiu da chamada. "Minha internet caiu." Clássico eterno.'; } },
    { t: 'Bater na porta do vizinho', fx: () => { if (B.chance(0.5)) { B.stat('hap', 3); return 'O vizinho pediu desculpas e te deu um pedaço de bolo. Agora ele só faz barulho entre 14h e 16h. Combinado.'; } return 'O vizinho disse que "durante o dia pode". A furadeira voltou mais forte.'; } }
  ] });

const ESCRITORIO_AUTO = [
  () => 'A internet do escritório caiu por três horas. Foi a tarde mais produtiva de conversa da história da firma.',
  () => 'O café da copa acabou e ninguém repôs. Às três da tarde, o andar inteiro parecia um filme de zumbi.',
  () => 'Mudaram o escritório para "espaço aberto". Agora você ouve a ligação de 40 pessoas e o mastigar de 12.',
  () => 'Instalaram ponto eletrônico com reconhecimento facial. Ele não te reconhece de manhã. Ninguém te reconhece de manhã.',
  () => 'Sua cadeira quebrou e a nova demorou dois meses. Você trabalhou numa cadeira de plástico de festa infantil.',
  () => `O elevador da firma quebrou e você subiu 14 andares a pé. Chegou suad${B.o()} e reflexiv${B.o()}.`,
  () => 'O grupo do zap da firma teve 400 mensagens hoje. Nenhuma era sobre trabalho.',
  () => 'Você recebeu um e-mail "URGENTE!!!" pedindo pra confirmar presença na reunião de amanhã. A reunião foi ontem.'
];
B.ev({ id: 'wk_escritorio', min: 18, max: 75, p: PGA, once: false, cond: office, icon: '🏢',
  fx: () => { B.stat('hap', B.rand(-2, 1)); return B.pick(ESCRITORIO_AUTO)(); } });

B.ev({ id: 'wk_aniversario', min: 16, max: 75, p: 0.025, once: false, cond: firma, icon: '🎉',
  fx: () => { if (B.chance(0.6)) { B.stat('hap', 3); return { t: 'Seus colegas fizeram surpresa no seu aniversário: bolo, balão e o "com quem será" mais desafinado do bairro.', c: 'good' }; } B.stat('hap', -2); return 'Ninguém da firma lembrou do seu aniversário. Só o sistema do RH, que mandou um e-mail automático com um gif pixelado.'; } });

B.ev({ id: 'wk_exame_periodico', min: 18, max: 75, p: 0.02, cond: firma, icon: '🩺',
  fx: () => 'Exame periódico da firma: o médico mediu sua pressão, olhou sua garganta e disse "tá ótimo" sem tirar os olhos do celular.' });

// ======================================================================
// DESEMPREGADOS, BICOS E APOSENTADOS
// ======================================================================
B.ev({ id: 'wk_vaga_irreal', min: 18, max: 60, p: 0.05, cond: desemp, icon: '🧐', title: 'Vaga dos sonhos (dos outros)',
  text: 'Vaga: "Júnior, até 25 anos, com 10 anos de experiência, 4 idiomas e disponibilidade para viagens. Salário: a combinar (pouco)."',
  choices: [
    { t: 'Candidatar-se mesmo assim', fx: () => { if (B.chance(0.25)) { B.stat('hap', 5); return { t: 'Te chamaram! Pra outra vaga, de estágio. Mas te chamaram.', c: 'good' }; } B.stat('hap', -2); return 'Você recebeu uma resposta automática: "Seu perfil é muito interessante". E nunca mais.'; } },
    { t: 'Inflar o currículo', sub: 'feio', fx: () => { B.stat('karma', -4); B.stat('hap', 2); return 'Você colocou "inglês fluente". Na entrevista perguntaram "How are you?" e você respondeu "Yes". Não rolou.'; } },
    { t: 'Mandar pro grupo da família', fx: () => { B.stat('hap', 3); return 'Sua tia respondeu "manda currículo, quem sabe?". Seu primo mandou um meme. A vaga continua aberta há dois anos.'; } }
  ] });

const seguroKey = G => `${G.flags.fired || 0}|${G.flags.a_demitido || 0}|${G.flags.wk_demitido || 0}`;
// lembra o último emprego (antes da carreira, que pode demitir): o seguro só vale pra demissão recente de emprego formal, não de bico de adolescente
B.on('year', G => { if (G && G.job && G.flags) { const d = B.jobDef(G.job.id); G.flags.wk_ultEmp = { y: G.year, pt: !!(d && d.pt) }; } }, 39);
const empFormalRecente = G => { const u = G.flags.wk_ultEmp; return !!u && !u.pt && G.year - u.y <= 1; };
B.ev({ id: 'wk_seguro_desemprego', min: 18, max: 64, p: 0.6, once: false,
  cond: G => desemp(G) && !!(G.flags.fired || G.flags.a_demitido || G.flags.wk_demitido) && G.flags.wk_seguro !== seguroKey(G) && empFormalRecente(G), icon: '📄',
  fx: G => { G.flags.wk_seguro = seguroKey(G); const v = P(B.rand(5000, 8000)); B.money(v);
    // fora do Brasil o benefício é o do país, com outro nome e outra burocracia
    if (G.country !== 'BR') return { t: B.freshPick('wk_seg_fora', [`Você deu entrada no auxílio-desemprego daqui: dois formulários, uma fila e um atendente que falava rápido demais. Saiu o benefício: ${R$(v)}. Respira.`, `O seguro-desemprego do país aprovou o seu pedido depois de três cartas escritas em linguagem de repartição. Entraram ${R$(v)} para segurar as pontas.`, `Benefício de desemprego aprovado: ${R$(v)}. A agência de emprego ainda te inscreveu num curso de "como fazer currículo", obrigatório.`]), c: 'good' };
    return { t: `Depois de três tentativas no site do governo (que caiu duas vezes), você conseguiu o seguro-desemprego: ${R$(v)}. Respira.`, c: 'good' }; } });

B.ev({ id: 'wk_ex_chefe', min: 20, max: 64, p: 0.03, cond: G => desemp(G) && (G.jobsHad || []).length > 0 && !(G.flags.wk_ultEmp || {}).aut, // quem trabalhava por conta não tem antigo patrão
  setup: G => { const d = B.jobDef(G.jobsHad[G.jobsHad.length - 1]); if (!d || !B.sys.career || B.sys.career.check(d).length) return null; return { d }; }, icon: '📱', title: 'Ligação do antigo emprego',
  text: (G, c) => `Ligaram do seu antigo emprego (${B.jt(c.d.name)}): "A gente tá precisando de alguém que saiba onde ficam as coisas. Volta pra gente?"`,
  choices: [
    { t: 'Voltar', fx: (G, c) => { const r = B.sys.career.hire(c.d, 'de volta ao antigo emprego'); return { t: r.t, c: 'good' }; } },
    { t: 'Voltar, mas com salário maior', sub: 'negociar', fx: (G, c) => { if (B.chance(0.5)) { B.sys.career.hire(c.d, ''); aumento(0.12); return { t: `Você voltou como ${B.jobTitle()} e ainda arrancou 12% a mais. Novo salário: ${R$(sal())}/ano.`, c: 'good' }; } return { t: 'Disseram que iam "ver com o financeiro". Nunca mais ligaram.', c: 'bad' }; } },
    { t: 'Recusar com orgulho', fx: () => { B.stat('hap', 3); return 'Você disse que está "explorando novas oportunidades". A oportunidade atual é o sofá, mas eles não precisam saber.'; } }
  ] });

B.ev({ id: 'wk_bico_garcom', min: 18, max: 60, p: 0.04, once: false, cond: desemp, icon: '🍽️', title: 'Bico de garçom',
  text: 'Um conhecido chamou pra fazer um bico de garçom num casamento no sábado. Paga em dinheiro vivo e você pode comer o que sobrar.',
  choices: [
    { t: 'Aceitar', fx: () => { const v = P(B.rand(250, 450)); B.money(v); if (B.chance(0.25)) return `Você derrubou estrogonofe no vestido da madrinha. Ainda recebeu ${R$(v)}, mas sem gorjeta.`; B.stat('hap', 2); return { t: `Você serviu 300 convidados, desviou do buquê e voltou com ${R$(v)} e meio bolo embrulhado.`, c: 'good' }; } },
    { t: 'Recusar', fx: () => 'Você recusou e passou o sábado vendo vídeos de casamento no celular. Ironia.' }
  ] });

B.ev({ id: 'wk_coach_recolocacao', min: 20, max: 60, p: 0.03, cond: desemp, icon: '🧑‍💼', title: 'Coach de recolocação',
  text: () => `Um coach de recolocação te ofereceu o "Método Emprego em 7 Dias" por apenas ${R$(P(1997))}. Ele mesmo está desempregado há dois anos.`,
  choices: [
    { t: () => `Comprar o curso (${R$(P(1997))})`, cond: () => B.cash() >= P(1997), fx: () => { B.money(-P(1997)); if (B.chance(0.3)) { B.stat('hap', 5); B.stat('int', 1); return { t: 'Surpreendentemente, o curso tinha dicas boas. Seu currículo agora cabe em uma página e não tem foto de formatura.', c: 'good' }; } B.stat('hap', -4); return { t: 'O "método" era um PDF de 3 páginas dizendo "acredite em você". Você acreditou e pediu reembolso. O reembolso não acreditou em você.', c: 'bad' }; } },
    { t: 'Recusar', fx: () => { B.stat('hap', 1); return 'Você recusou. Ele te mandou 14 áudios motivacionais mesmo assim.'; } }
  ] });

const DESEMP_AUTO = [
  () => 'Você atualizou o currículo no Bobedin pela quinta vez. Agora sua foto tem um anel verde escrito "aberto a oportunidades".',
  () => 'Sua tia perguntou no almoço de domingo: "E o emprego?". Você respondeu "tô vendo umas coisas". Você está vendo série.',
  () => `Na entrevista, perguntaram onde você se vê daqui a cinco anos. "Empregad${B.o()}", você respondeu.`,
  () => `Você mandou ${B.rand(12, 40)} currículos esta semana. Recebeu duas respostas: um golpe e uma pirâmide.`,
  () => 'Você foi a uma feira de empregos e voltou com 14 canetas, 9 balas e nenhuma entrevista.',
  () => 'Você colocou "proatividade" três vezes no currículo. Uma delas no campo do nome.',
  () => `A entrevista era às 9h. Você chegou às 8h30, de roupa passada. O entrevistador chegou às 11h e disse que a vaga já tinha sido ${B.pick(['preenchida', 'congelada', 'cancelada'])}.`,
  () => 'Uma vaga pedia "experiência de 5 anos" para um cargo de iniciante. Você riu, chorou e se candidatou mesmo assim.'
];
// desemprego: frases sem repetir na vida e com intervalo (era o mesmo bolo de 4 frases todo ano)
B.evCap(B.ev({ id: 'wk_desempregado', min: 18, max: 64, p: 0.05, once: false, cond: desemp, icon: '🛋️',
  fx: () => { B.stat('hap', -1); return B.freshPick('wk_desempregado', DESEMP_AUTO)(); } }), { cd: 4 });

B.ev({ id: 'wk_apos_consultoria', min: 58, max: 90, p: 0.05, cond: G => retired(G) && !G.job, icon: '📞', title: 'A firma precisa de você',
  text: G => (!(G.flags.wk_ultEmp || {}).aut ? 'A sua antiga firma ligou às sete da manhã. Uma coisa que só você sabia ligar desligou. Já tentaram a tomada.' : 'Uma pessoa da antiga clientela ligou às sete da manhã. Quem pegou o serviço depois de você mexeu numa coisa que só você sabia onde ficava.'),
  choices: [
    { t: () => `Cobrar consultoria (${R$(P(5000))})`, fx: () => { B.money(P(5000)); B.stat('hap', 5); return { t: `Você foi lá, olhou, deu um tapa do lado esquerdo e cobrou ${R$(P(5000))}. No recibo você escreveu: “Tapa: quase nada. Saber onde: o resto.”`, c: 'good' }; } },
    { t: 'Ajudar de graça, pela nostalgia', fx: () => { B.stat('karma', 3); B.stat('hap', 4); return 'Você foi de graça, consertou e ficou para o café, que continua ruim do mesmo jeito. Tinha gente nova olhando você como se fosse o manual.'; } },
    { t: '"Não lembro de nada"', fx: () => { B.stat('hap', 3); return 'Você lembrava de tudo, até da cor do fio. Voltou para a rede e ficou repetindo a senha baixinho, para não perder.'; } }
  ] });

const APOS_AUTO = [
  () => `Você acordou às 6h por puro hábito, se arrumou e só lembrou no portão que está aposentad${B.o()}. Voltou pra cama.`,
  () => 'O grupo do zap dos aposentados da firma mandou 312 bons-dias com flores brilhantes. Você respondeu a todos.',
  () => `Você passou a manhã supervisionando uma obra na rua, sem ser chamad${B.o()}, com as mãos para trás.`,
  () => 'Você visitou a antiga firma e ninguém te reconheceu, exceto a máquina de café, que continua quebrada.'
];
B.ev({ id: 'wk_aposentado', min: 55, max: 110, p: 0.06, once: false, cond: G => retired(G) && !G.job, icon: '🏖️',
  fx: () => { B.stat('hap', 2); return B.pick(APOS_AUTO)(); } });

// ======================================================================
// POR PROFISSÃO
// ======================================================================

// ---------- Saúde ----------
const CLIN = ['medico_clinico', 'cirurgiao', 'pediatra', 'dermatologista', 'psiquiatra', 'enfermeiro', 'tecnico_enfermagem', 'socorrista', 'dentista', 'farmaceutico', 'agente_saude'];
const ELEV = ['medico_clinico', 'cirurgiao', 'pediatra', 'enfermeiro', 'tecnico_enfermagem', 'socorrista'];
B.ev({ id: 'wk_sa_bobogle', min: 18, max: 80, p: PC, cond: isJob(...CLIN), icon: '🔍', title: 'Doutor Bobogle',
  text: 'Um paciente chegou com o diagnóstico pronto: pesquisou os sintomas no Bobogle e tem certeza de que tem uma doença rara que só existe em capivaras.',
  choices: [
    { t: 'Explicar com paciência', fx: () => { perf(4); B.stat('hap', -1); return 'Você explicou que era só uma virose. Ele saiu desconfiado e foi pedir uma "segunda opinião" num fórum da internet.'; } },
    { t: 'Fingir surpresa e entrar na brincadeira', sub: 'zoeira', fx: () => { B.stat('karma', -1); B.stat('hap', 3); if (B.chance(0.3)) { perf(-4); return { t: 'Ele contou pra família toda que você confirmou a "doença da capivara". O conselho de classe ligou.', c: 'bad' }; } return 'Ele riu quando você explicou a piada e saiu tranquilo, com um xarope de guaco. Paciente leve, consulta leve.'; } },
    { t: 'Pedir 37 exames', fx: () => { perf(1); return 'Você pediu todos os exames possíveis. Ele vai passar seis meses em laboratórios e voltar com uma pasta de 200 folhas. Mais tranquilo, pelo menos.'; } }
  ] });

B.ev({ id: 'wk_sa_elevador', min: 20, max: 75, p: 0.04, cond: isJob(...ELEV), icon: '🛗', title: 'Parto no elevador',
  text: 'O elevador do prédio travou com uma grávida em trabalho de parto. Alguém gritou "tem profissional de saúde aqui?" e todo mundo olhou pra você.',
  choices: [
    { t: 'Fazer o parto ali mesmo', fx: () => { if (B.chance(0.75 + B.me().int / 400)) { perf(8); B.stat('karma', 5); B.fame(1); B.memory('Fez um parto no elevador', '👶'); return { t: `Nasceu ${B.g('um menino', 'uma menina')} de 3,4 kg entre o 7º e o 8º andar. Os pais deram o seu nome ${B.g('pra ele', 'pra ela')}. Que responsabilidade.`, c: 'good' }; } B.stat('hea', -2); return 'O elevador voltou a funcionar no meio do processo e o bebê nasceu no térreo, na frente do porteiro. Deu tudo certo, apesar da plateia.'; } },
    { t: 'Acalmar e esperar os bombeiros', fx: () => { perf(2); return 'Você guiou a respiração da mãe por 40 minutos até os bombeiros chegarem. Ela disse que sua voz era "mais calma que a do marido".'; } }
  ] });

B.ev({ id: 'wk_sa_vet', min: 20, max: 80, p: PC, cond: isJob('veterinario'), icon: '🐾', title: 'Paciente peludo',
  text: 'Chegou um labrador que comeu uma meia, um carregador de celular e, segundo o dono, "talvez um pouco de dignidade".',
  choices: [
    { t: 'Operar com maestria', fx: () => { perf(6); B.stat('hap', 3); return { t: 'Você retirou a meia, o carregador e uma tampinha de garrafa de bônus. O labrador abanou o rabo como se nada tivesse acontecido.', c: 'good' }; } },
    { t: 'Esperar a natureza agir', sub: 'paciência', fx: () => { if (B.chance(0.6)) { perf(3); return 'Dois dias depois, a meia saiu pelo caminho natural. O dono quis guardar de lembrança. Você não perguntou.'; } perf(-4); return { t: 'A natureza não agiu. Você operou no domingo à noite, de pijama.', c: 'bad' }; } }
  ] });

B.ev({ id: 'wk_sa_personal', min: 18, max: 70, p: PC, cond: isJob('personal_trainer'), icon: '🏋️', title: 'O aluno do bíceps',
  text: 'Seu aluno só quer treinar bíceps. Perna? "Semana que vem." Faz três anos que é semana que vem.',
  choices: [
    { t: 'Obrigar a fazer agachamento', fx: () => { if (B.chance(0.55)) { perf(5); return { t: 'Ele fez o agachamento, chorou um pouco e no mês seguinte agradeceu. Agora ele tem pernas! Duas!', c: 'good' }; } perf(-3); return { t: 'Ele reclamou com a academia e trocou de personal. O novo deixa ele fazer bíceps em paz.', c: 'bad' }; } },
    { t: 'Deixar fazer bíceps', fx: () => { B.stat('hap', 2); return 'Ele está com braços de estátua grega e pernas de flamingo. Mas está feliz e pagando em dia.'; } },
    { t: 'Postar o "antes e depois" dele', sub: 'marketing', fx: () => { B.followers(B.rand(200, 2000)); B.stat('karma', -1); return 'O "depois" virou meme: "quando o personal esquece o dia da perna". Você ganhou seguidores; ele, vergonha.'; } }
  ] });

B.ev({ id: 'wk_sa_psi', min: 22, max: 80, p: PC, cond: isJob('psicologo', 'psiquiatra'), icon: '🛋️', dx: 'A paciente no mercado', title: 'Encontro no mercado',
  text: 'Você encontrou um paciente no corredor de biscoitos do supermercado. Ele acenou, você acenou, e os dois ficaram parados sem saber quem segue primeiro.',
  choices: [
    { t: 'Cumprimentar com naturalidade', fx: () => { perf(2); return 'Você disse "boa tarde" e seguiu. Na sessão seguinte, ele falou 30 minutos sobre o encontro. Material riquíssimo.'; } },
    { t: 'Fingir que não viu', fx: () => { B.stat('hap', 1); return 'Você se escondeu atrás de uma pilha de papel higiênico. Ele também. Vocês se reencontraram no caixa.'; } },
    { t: 'Perguntar "e como você se sente com isso?"', sub: 'piada interna', fx: () => { B.stat('hap', 4); return 'Ele riu, você riu e a moça do caixa não entendeu nada. Vínculo terapêutico fortalecido.'; } }
  ] });

B.ev({ id: 'wk_sa_nutri', min: 20, max: 75, p: PC, cond: isJob('nutricionista'), icon: '🥗', title: 'A dieta secreta',
  text: 'Sua paciente jura que segue a dieta à risca, mas tem farelo de coxinha no casaco e um panfleto de rodízio de pizza saindo da bolsa.',
  choices: [
    { t: 'Confrontar com carinho', fx: () => { perf(4); return { t: 'Ela confessou tudo e vocês montaram um plano realista: uma coxinha por semana. Negociação vencida.', c: 'good' }; } },
    { t: 'Fingir que não viu', fx: () => { perf(-1); return 'Ela saiu da consulta e foi direto pra padaria. Você viu pela janela. Viu e entendeu.'; } },
    { t: 'Pedir o endereço da coxinharia', fx: () => { B.stat('hap', 4); B.stat('hea', -1); return 'A coxinha era realmente excelente. Agora quem precisa de dieta é você.'; } }
  ] });

B.ev({ id: 'wk_sa_cuidador', min: 18, max: 75, p: PC, cond: isJob('cuidador_idosos'), icon: '💃', title: 'O baile da terceira idade',
  text: 'Seu Joaquim, o senhor de 88 anos de quem você cuida, quer ir ao baile da terceira idade. A família proibiu. Ele já está de terno e perfume.',
  choices: [
    { t: 'Levar ao baile escondido', fx: () => { B.stat('karma', 2); B.stat('hap', 5); if (B.chance(0.3)) { perf(-4); return { t: 'Ele dançou a noite inteira, mas a filha dele viu as fotos no Bobogram. Bronca dupla.', c: 'bad' }; } return { t: 'Ele dançou cinco boleros, arrumou uma namorada de 85 anos e voltou radiante. Ninguém descobriu.', c: 'good' }; } },
    { t: 'Fazer um baile em casa', fx: () => { perf(3); B.stat('hap', 3); return 'Você colocou um bolero no celular e dançou com ele na sala. Ele disse que você dança mal, mas com coração.'; } },
    { t: 'Seguir as ordens da família', fx: () => { perf(1); B.stat('hap', -2); return 'Seu Joaquim passou a noite emburrado olhando pela janela. Você se sentiu a pior pessoa do mundo.'; } }
  ] });

// ---------- Educação ----------
B.ev({ id: 'wk_ed_provas', min: 21, max: 80, p: PC, cond: isJob('professor', 'professor_universitario', 'prof_cursinho'), icon: '📝', title: 'Montanha de provas',
  text: 'Fim de bimestre: 240 provas para corrigir no fim de semana. Uma delas tem a resposta "só Deus sabe" na questão 4.',
  choices: [
    { t: 'Corrigir tudo com cuidado', fx: () => { perf(5); B.stat('hap', -3); B.stat('hea', -1); return 'Você corrigiu tudo até domingo à noite e deu meio ponto pro "só Deus sabe" pela sinceridade.'; } },
    { t: 'Método da escada', sub: 'lendário', fx: () => { B.stat('karma', -3); B.stat('hap', 4); if (B.chance(0.25)) { perf(-6); return { t: 'Um aluno descobriu que tirou 10 sem responder nada e contou pra coordenação. Escândalo na sala dos professores.', c: 'bad' }; } return 'Você jogou as provas da escada: as que caíram mais longe tiraram nota maior. Ninguém reclamou. Ainda.'; } },
    { t: 'Trocar a próxima prova por seminário', fx: () => { B.stat('hap', 2); return 'Você corrigiu metade e prometeu que a próxima avaliação vai ser seminário. Mais 40 apresentações de slides pela frente.'; } }
  ] });

B.ev({ id: 'wk_ed_robo', min: 21, max: 80, p: PC, cond: isJob('professor', 'professor_universitario', 'prof_cursinho', 'professor_particular'), icon: '🤖', dx: 'O trabalho feito por robô', title: 'Trabalho suspeito',
  text: 'Um aluno que escreve "concerteza" entregou um trabalho perfeito, com vocabulário de doutor e a frase "como um modelo de linguagem, não posso..." no meio.',
  choices: [
    { t: 'Chamar pra conversar', fx: () => { perf(3); B.stat('karma', 1); return 'Ele confessou que usou o BoboGPT. Você deu outra chance e um sermão de 20 minutos. Ele vai lembrar do sermão.'; } },
    { t: 'Dar zero e pronto', fx: () => { perf(1); B.stat('hap', 2); return 'Zero. A mãe dele disse que o filho "sempre escreveu assim". Com a frase do robô e tudo.'; } },
    { t: 'Usar o BoboGPT pra corrigir', sub: 'ironia', fx: () => { B.stat('hap', 3); return 'O robô corrigiu o trabalho do robô e deu nota 10 pra ele mesmo. O futuro chegou e está se autoavaliando.'; } }
  ] });

B.ev({ id: 'wk_ed_pais', min: 21, max: 80, p: PC, cond: isJob('professor', 'professor_particular'), icon: '👪', title: 'Reunião de pais',
  text: 'Na reunião de pais, uma mãe jura que o filho é um gênio incompreendido. O filho escreveu "cachorro" com X na prova de ontem.',
  choices: [
    { t: 'Elogiar o potencial do aluno', fx: () => { perf(3); return 'Você falou de "potencial" e "talentos em desenvolvimento". A mãe saiu radiante. O X continua lá.'; } },
    { t: 'Mostrar a prova', fx: () => { if (B.chance(0.5)) { perf(2); return 'A mãe olhou a prova, olhou o filho e disse "vamos conversar em casa". Justiça pedagógica.'; } perf(-3); return { t: 'A mãe disse que o X foi "criatividade" e reclamou de você na diretoria.', c: 'bad' }; } }
  ] });

B.ev({ id: 'wk_ed_artigo', min: 24, max: 80, p: PC, cond: isJob('professor_universitario', 'cientista', 'biologo', 'quimico', 'arqueologo', 'meteorologista'), icon: '📑', title: 'O Revisor 2',
  text: 'Você submeteu um artigo para uma revista científica. O Revisor 2 respondeu: "Interessante, mas refaça tudo. E cite meus 14 artigos."',
  choices: [
    { t: 'Refazer tudo', fx: () => { B.stat('int', 2); perf(5); B.stat('hap', -3); return 'Seis meses depois, o artigo foi aceito. Você comemorou com pão de queijo e um suspiro de 40 segundos.'; } },
    { t: 'Citar os 14 artigos do Revisor 2', sub: 'política acadêmica', fx: () => { perf(3); B.stat('karma', -1); return 'Artigo aceito em uma semana. A ciência avança, às vezes de lado.'; } },
    { t: 'Mandar pra outra revista', fx: () => { if (B.chance(0.5)) { perf(4); return { t: 'A outra revista aceitou de primeira. O Revisor 2 vai descobrir um dia e ficar furioso.', c: 'good' }; } return 'A outra revista também tinha um Revisor 2. Ele é uma entidade. Ele está em todo lugar.'; } }
  ] });

// ---------- Jurídico ----------
B.ev({ id: 'wk_ju_audiencia', min: 22, max: 80, p: PC, cond: isCat('Jurídico'), icon: '🐱', title: 'Audiência online',
  text: 'Audiência por vídeo. Um advogado entrou com um filtro de gatinho e não sabe tirar. O gatinho diz "data venia" com a maior seriedade.',
  choices: [
    { t: 'Manter a seriedade', fx: () => { perf(4); return 'Você conduziu tudo com a cara mais séria do mundo enquanto um gatinho citava a jurisprudência. Profissionalismo nível máximo.'; } },
    { t: 'Rir alto', fx: () => { B.stat('hap', 5); perf(-2); return 'Você riu. O gatinho riu. O escrivão riu. A audiência foi remarcada e o vídeo vazou no grupo da OAB.'; } },
    { t: 'Ajudar a tirar o filtro', fx: () => { perf(2); B.stat('karma', 1); return 'Você explicou o passo a passo. Ele virou uma batata. Depois um astronauta. No fim, a audiência foi com o astronauta.'; } }
  ] });

B.ev({ id: 'wk_ju_churrasco', min: 22, max: 80, p: PC, cond: isJob('advogado', 'socio_escritorio', 'defensor_publico'), icon: '🍖', dx: 'Consulta jurídica no churrasco', title: 'Consulta no churrasco',
  text: 'No churrasco de família, um tio te puxou num canto: "Coisa rápida, só uma dúvida jurídica." É sobre um terreno, três irmãos e uma vaca.',
  choices: [
    { t: 'Responder de graça', fx: () => { B.stat('karma', 2); B.stat('hap', -2); return 'Você explicou tudo por duas horas. ' + B.cap(B.tio()) + ' agradeceu e disse que vai "ver com outro advogado".'; } },
    { t: '"Marca no escritório"', fx: () => { if (B.chance(0.5)) { const v = P(B.rand(500, 2000)); B.money(v); perf(1); return { t: `Ele marcou! E pagou ${R$(v)} pela consulta! A vaca foi junto, como testemunha.`, c: 'good' }; } B.stat('hap', -2); return 'Ele ficou ofendido e contou pra família toda que você "mudou depois da faculdade".'; } },
    { t: 'Fugir pra churrasqueira', fx: () => { B.stat('hap', 3); return 'Você passou o resto do churrasco protegid' + B.o() + ' pela fumaça. Picanha ao ponto, consciência também.'; } }
  ] });

const JURI_AUTO = [
  () => 'O sistema do tribunal saiu do ar justo no último dia do prazo. Você viu a vida passar diante dos olhos em formato PDF.',
  () => `Você escreveu "data venia", "outrossim" e "destarte" no mesmo parágrafo. Sentiu-se poderos${B.o()}.`,
  () => 'Chegou uma petição de 340 páginas. A página 212 era uma receita de pudim. Ninguém tinha percebido.',
  () => 'Você passou o dia carimbando processos. Seu braço agora tem um tique: carimba até o ar.'
];
B.ev({ id: 'wk_ju_rotina', min: 22, max: 80, p: PCA, once: false, cond: isCat('Jurídico'), icon: '📚',
  fx: () => { perf(B.rand(-1, 2)); return B.pick(JURI_AUTO)(); } });

// ---------- Tecnologia ----------
B.ev({ id: 'wk_ti_tomada', min: 18, max: 70, p: PC, cond: isJob('suporte_ti'), icon: '🔌', dx: 'O computador desligado', title: 'Já tentou desligar e ligar?',
  text: 'O diretor ligou desesperado: "O computador não liga, perdi tudo, é o fim!". Você chegou na sala e o cabo estava fora da tomada.',
  choices: [
    { t: 'Plugar discretamente e dizer que foi complexo', fx: () => { perf(5); B.stat('karma', -1); return 'Você mexeu em uns cabos, fez cara de preocupação e plugou o fio. "Foi por pouco." Ele te chama de gênio desde então.'; } },
    { t: 'Mostrar a tomada com gentileza', fx: () => { perf(1); B.stat('hap', 2); return 'Ele ficou vermelho e pediu sigilo absoluto. Agora você tem um diretor que te deve um favor.'; } },
    { t: 'Tirar foto pro grupo do suporte', sub: 'zoeira', fx: () => { B.stat('hap', 5); if (B.chance(0.3)) { perf(-5); return { t: 'Você mandou a foto no grupo da diretoria. O suporte inteiro levou bronca.', c: 'bad' }; } return 'A foto virou figurinha oficial do time de suporte.'; } }
  ] });

B.ev({ id: 'wk_ti_familia', min: 18, max: 75, p: PC, cond: isCat('Tecnologia'), icon: '🖨️', dx: 'O técnico da família', title: 'Você que entende de computador',
  text: () => `No almoço de domingo, a família descobriu que você "mexe com computador". Agora tem fila: a impressora da tia, o celular ${B.npcs('avo').length ? B.gp(B.npcs('avo')[0], 'do avô', 'da avó') : B.npcs('mae').some(p => !p.away) ? 'da sua mãe' : 'do tio'} e o Wi-Fi do vizinho.`,
  choices: [
    { t: 'Consertar tudo', fx: () => { B.stat('karma', 3); B.stat('hap', -3); familia().forEach(p => B.bond(p, 3)); return { t: `Você consertou a impressora (era papel), o celular (era o volume) e o Wi-Fi (era só reiniciar). ${B.g('Herói', 'Heroína')} da família.`, c: 'good' }; } },
    { t: 'Dizer que você só mexe com "nuvem"', fx: () => { B.stat('hap', 2); return 'Ninguém sabe o que é "nuvem", mas todos aceitaram. Sua tia acha que você trabalha com meteorologia.'; } },
    { t: 'Cobrar a "visita técnica"', sub: 'ousado', fx: () => { const v = P(150); B.money(v); B.npcs(['tio', 'mae', 'pai', 'avo']).forEach(p => B.bond(p, -3)); return `Você cobrou ${R$(v)} da tia. Ela pagou, mas vai contar isso em todos os Natais pelo resto da vida.`; } }
  ] });

B.ev({ id: 'wk_ti_estimativa', min: 18, max: 70, p: PC, cond: isJob('engenheiro_software', 'dev_games', 'cientista_dados'), icon: '📆', dx: 'O prazo do sistema', title: 'Quanto tempo leva?',
  text: '"É só um botãozinho. Quanto tempo leva?", perguntou o gerente de produto. Você sabe que o botão está ligado a um sistema de 20 anos escrito por alguém que fugiu do país.',
  choices: [
    { t: 'Dizer a verdade: três meses', fx: () => { if (B.chance(0.5)) { perf(4); return { t: 'O gerente reclamou, mas confiou. Levou três meses e meio. Ainda assim, você virou referência em estimativa.', c: 'good' }; } perf(-2); return '"Três meses por um botão?!" Ele foi falar com a chefia. O botão saiu em três meses. Ninguém pediu desculpas.'; } },
    { t: 'Prometer pra sexta', sub: 'otimismo perigoso', fx: () => { if (B.chance(0.3)) { perf(6); return { t: 'Por milagre, o botão funcionou na sexta! Você não sabe como. Não mexa mais nele.', c: 'good' }; } perf(-6); B.stat('hea', -3); return { t: 'Na sexta, o botão derrubou o sistema inteiro. Você passou o fim de semana com o código de 20 anos.', c: 'bad' }; } },
    { t: 'Responder "depende"', fx: () => { B.stat('hap', 2); return 'A resposta mais honesta da engenharia. O gerente desistiu do botão.'; } }
  ] });

B.ev({ id: 'wk_ti_instalacao', min: 18, max: 70, p: PC, cond: isJob('instalador_internet'), icon: '📡', title: 'A cliente que conversa',
  text: 'Você foi instalar a internet e a cliente te ofereceu café, bolo, a história da vida dela e fotos de todos os netos. A instalação leva 20 minutos. Já se passaram três horas.',
  choices: [
    { t: 'Ouvir tudo com carinho', fx: () => { B.stat('hap', 3); B.stat('karma', 2); perf(-2); return 'Você saiu com a internet instalada, meio bolo embrulhado e um convite pro aniversário do neto mais novo.'; } },
    { t: 'Instalar e sair rápido', fx: () => { perf(3); return 'Você instalou, testou e fugiu com educação. Ela ligou pra empresa reclamando que você "recusou o café".'; } }
  ] });

// ---------- Gastronomia ----------
B.ev({ id: 'wk_ga_critico', min: 16, max: 75, p: PC, cond: isJob('cozinheiro', 'cozinheiro_chique', 'chef', 'garcom', 'auxiliar_cozinha'), icon: '🧐', title: 'O crítico disfarçado',
  text: 'Tem um cliente sozinho, de óculos escuros, provando cada prato e anotando num caderninho. A cozinha inteira sussurra: "É crítico!"',
  choices: [
    { t: 'Caprichar como nunca', fx: () => { if (B.chance(0.55 + B.skill('culinaria') / 300)) { perf(8); B.fame(1); return { t: 'Era crítico mesmo! A resenha disse que o prato "abraça a alma". Fila na porta no fim de semana.', c: 'good' }; } perf(2); return 'Você caprichou tanto que o prato demorou 1h10. Era só um cliente com conjuntivite anotando a lista de compras.'; } },
    { t: 'Tratar igual a todo mundo', fx: () => { if (B.chance(0.5)) { perf(3); return 'Não era crítico. Mas ele voltou toda semana porque "aqui todo mundo é tratado igual".'; } perf(-4); return { t: 'Era crítico. A resenha disse "honesto, mas esquecível". Doeu.', c: 'bad' }; } },
    { t: 'Mandar uma sobremesa de cortesia', fx: () => { perf(4); return 'Ele comeu, sorriu e deixou um bilhete: "Sou da vigilância sanitária. A cozinha está ótima." Ufa.'; } }
  ] });

B.ev({ id: 'wk_ga_conta', min: 16, max: 70, p: PC, cond: isJob('garcom'), icon: '🧾', title: 'Conta separada',
  text: () => `Mesa de 18 pessoas, aniversário de alguém. No fim: "${B.g('Moço', 'Moça')}, dá pra separar a conta? Cada um paga o que comeu." Ninguém lembra o que comeu.`,
  choices: [
    { t: 'Separar item por item', fx: () => { perf(4); B.stat('hap', -3); return 'Você passou 50 minutos dividindo três porções de batata entre 18 pessoas. Ganhou uma gorjeta em moedas.'; } },
    { t: 'Dividir igual e torcer', fx: () => { if (B.chance(0.6)) { const v = P(B.rand(80, 200)); B.money(v); return { t: `Dividiu por 18 e ninguém reclamou. Ainda deixaram ${R$(v)} de gorjeta.`, c: 'good' }; } B.stat('hap', -3); return { t: `O cara que só tomou água reclamou, com razão. Virou uma assembleia e você virou ${B.g('mediador', 'mediadora')}.`, c: 'bad' }; } },
    { t: 'Chamar o gerente', fx: () => 'O gerente olhou a mesa, olhou pra você e disse: "Boa sorte." Vocês são uma equipe.' }
  ] });

B.ev({ id: 'wk_ga_bolo', min: 16, max: 75, p: PC, cond: isJob('confeiteiro'), icon: '🎂', title: 'Encomenda impossível',
  text: 'Uma noiva encomendou um bolo de sete andares em formato de castelo, com cascata de chocolate funcionando. Prazo: dois dias.',
  choices: [
    { t: 'Aceitar o desafio', fx: () => { if (B.chance(0.55 + B.skill('culinaria') / 250)) { const v = P(3000); B.money(v); perf(8); return { t: `O castelo ficou de pé, a cascata funcionou e a noiva chorou. Você também, de cansaço. Faturou ${R$(v)}.`, c: 'good' }; } perf(-4); B.stat('hea', -2); return { t: 'No transporte, a torre leste desabou. Virou "castelo em ruínas, estilo medieval". A noiva fingiu que era o plano.', c: 'bad' }; } },
    { t: 'Negociar três andares', fx: () => { const v = P(1200); B.money(v); perf(2); return `Ela aceitou três andares e uma "cascata conceitual" (uma fita marrom). Todo mundo feliz e ${R$(v)} no bolso.`; } }
  ] });

B.ev({ id: 'wk_ga_reality', min: 18, max: 65, p: 0.04, cond: isJob('chef', 'cozinheiro_chique', 'cozinheiro', 'confeiteiro'), icon: '📺', title: 'MasterBobo',
  text: () => `Você foi convidad${B.o()} para o reality culinário "MasterBobo". A câmera ama drama; o júri, ironia.`,
  choices: [
    { t: 'Participar', fx: () => { if (B.chance(0.35 + B.skill('culinaria') / 200)) { const v = P(20000); B.money(v); B.fame(4); B.followers(B.rand(5000, 50000)); B.memory('Brilhou no MasterBobo', '👨‍🍳'); perf(5); return { t: `Você chegou à final com um pudim de leite condensado que fez o júri chorar. Prêmio de ${R$(v)} e fama nacional!`, c: 'good' }; } B.fame(1); B.followers(B.rand(500, 3000)); B.stat('hap', -3); return `Você foi eliminad${B.o()} no segundo episódio por esquecer o sal do arroz. O vídeo do júri fazendo careta teve 2 milhões de visualizações.`; } },
    { t: 'Recusar', fx: () => 'Você recusou. Cozinha de verdade não tem cronômetro (tem, mas é o do forno).' }
  ] });

// ---------- Segurança ----------
B.ev({ id: 'wk_se_gato', min: 18, max: 65, p: PC, cond: isJob('bombeiro_militar'), icon: '🐈', title: 'Gato na árvore',
  text: 'Chamado urgente: um gato está no alto de uma mangueira há seis horas. A dona está desesperada. O gato parece tranquilo e um pouco debochado.',
  choices: [
    { t: 'Subir na escada e resgatar', fx: () => { if (B.chance(0.7)) { perf(4); B.stat('karma', 2); return { t: 'Você resgatou o gato, que te arranhou como agradecimento. A dona te deu um bolo de fubá. Missão cumprida.', c: 'good' }; } B.stat('hea', -3); return 'Quando você chegou no galho, o gato desceu sozinho pelo outro lado. Você ficou lá em cima, com a escada balançando.'; } },
    { t: 'Esperar ele descer sozinho', fx: () => { perf(-1); return 'Depois de 20 minutos, o gato desceu, bocejou e entrou em casa. A dona disse que vocês "não fizeram nada". Tecnicamente, verdade.'; } }
  ] });

B.ev({ id: 'wk_se_ronda', min: 18, max: 70, p: PC, cond: isJob('vigia', 'seguranca', 'guarda_municipal', 'porteiro', 'zelador'), icon: '🔦', title: 'Barulho na ronda',
  text: 'Três da manhã. Um barulho estranho vem do depósito. Pode ser um ladrão, um fantasma ou o cara da manutenção dormindo.',
  choices: [
    { t: 'Entrar com a lanterna', fx: () => { const r = Math.random(); if (r < 0.4) { B.stat('hap', 2); return 'Era um gambá comendo o lanche de alguém. Vocês se encararam. Ele venceu.'; } if (r < 0.7) { perf(6); return { t: `Era um ladrão tentando levar o micro-ondas da copa! Você pegou no flagra. ${B.g('Herói', 'Heroína')} da madrugada.`, c: 'good' }; } return 'Era o colega da manutenção dormindo em cima das caixas. Ele pediu sigilo. Você ganhou um aliado.'; } },
    { t: 'Chamar reforço pelo rádio', fx: () => { perf(1); return 'O reforço chegou em 40 minutos. O barulho tinha parado. O mistério do depósito continua.'; } },
    { t: 'Fingir que não ouviu', fx: () => { perf(-3); B.stat('karma', -1); return { t: 'No dia seguinte, sumiram três cadeiras e o micro-ondas. A câmera mostra você lendo revista.', c: 'bad' }; } }
  ] });

const CASOS_BO = ['Um senhor quer registrar boletim de ocorrência porque o vizinho "olhou torto" para a jabuticabeira dele.', 'Uma moça quer registrar o furto de uma coxinha. Tem testemunhas e fotos.', 'Um rapaz quer denunciar o papagaio do vizinho por calúnia e difamação.', 'Uma senhora jura que o vizinho está roubando o sinal do Wi-Fi "com más intenções".'];
B.ev({ id: 'wk_se_bo', min: 18, max: 70, p: PC, cond: isJob('delegado', 'escrivao', 'policial_militar', 'policial_federal', 'guarda_municipal'), setup: () => ({ caso: B.pick(CASOS_BO) }), icon: '📋', title: 'Boletim de ocorrência',
  text: (G, c) => `Plantão na delegacia. ${c.caso}`,
  choices: [
    { t: 'Registrar com toda a seriedade', fx: () => { perf(3); B.stat('hap', -1); return 'Você digitou tudo com seriedade institucional. O documento ficou impecável e absurdo.'; } },
    { t: 'Mediar e resolver na conversa', fx: () => { if (B.chance(0.6)) { perf(4); B.stat('karma', 2); return { t: 'Você conversou com todo mundo e resolveu ali mesmo. Saíram quase abraçados.', c: 'good' }; } return 'A mediação virou bate-boca. No fim, registraram dois boletins, um contra o outro.'; } },
    { t: 'Mandar voltar amanhã', fx: () => { perf(-2); return '"O sistema caiu." O sistema estava ótimo. Você também, depois disso.'; } }
  ] });

B.ev({ id: 'wk_se_vip', min: 18, max: 65, p: PC, cond: isJob('seguranca'), icon: '🚧', title: 'Lista VIP',
  text: 'Na porta da festa, um sujeito sem pulseira insiste: "Você sabe com quem está falando? Eu sou primo do DJ!"',
  choices: [
    { t: 'Barrar com educação', fx: () => { perf(4); return 'Você barrou. Depois descobriu que ele era mesmo primo do DJ. O DJ agradeceu.'; } },
    { t: 'Deixar entrar', fx: () => { if (B.chance(0.5)) { B.stat('hap', 2); return 'Ele era primo do DJ mesmo e te trouxe um refrigerante de agradecimento.'; } perf(-5); return { t: 'Ele não era primo de ninguém. Comeu metade do bufê e subiu no palco. A chefia viu tudo.', c: 'bad' }; } }
  ] });

// ---------- Transporte ----------
B.ev({ id: 'wk_tr_passageiro', min: 18, max: 75, p: PC, cond: isJob('motorista_app'), icon: '🚗', title: 'Passageiro do Ubobo',
  text: 'O passageiro pediu pra trocar a música, ligar o ar, desligar o ar, mudar o caminho e perguntou se você tem bala.',
  choices: [
    { t: 'Atender tudo com sorriso', fx: () => { perf(4); B.stat('hap', -2); return 'Ele te deu 5 estrelas e escreveu: "Motorista nota 10, mas não tinha bala." Ano que vem você compra balas.'; } },
    { t: () => `Montar um kit água e bala (${R$(P(20))})`, cond: () => B.cash() >= P(20), fx: () => { B.money(-P(20)); perf(6); return { t: 'Você virou motorista premium: água, bala e playlist de MPB. As corridas caras agora são suas.', c: 'good' }; } },
    { t: 'Dirigir em silêncio absoluto', fx: () => { if (B.chance(0.5)) { perf(-2); return `Ele te deu 4 estrelas. Comentário: "Muito calad${B.o()}. Achei suspeito."`; } perf(2); return 'Ele adorou o silêncio e dormiu. 5 estrelas: "Paz."'; } }
  ] });

B.ev({ id: 'wk_tr_onibus', min: 21, max: 70, p: PC, cond: isJob('motorista_onibus'), icon: '🚌', title: 'Fora do ponto',
  text: 'Uma senhora com sacolas de feira acena no meio do quarteirão, longe do ponto, debaixo de chuva. O fiscal está no ônibus de trás.',
  choices: [
    { t: 'Parar e deixar ela subir', fx: () => { B.stat('karma', 3); if (B.chance(0.3)) { perf(-3); return 'O fiscal anotou. A senhora te deu uma laranja. Valeu a pena.'; } B.stat('hap', 3); return { t: 'A senhora subiu, te abençoou três vezes e te deu uma mexerica. O fiscal não viu.', c: 'good' }; } },
    { t: 'Seguir até o ponto', fx: () => { perf(2); B.stat('karma', -1); return 'Você parou no ponto, 50 metros depois. A senhora chegou correndo, molhada e furiosa. Regra é regra.'; } }
  ] });

B.ev({ id: 'wk_tr_estrada', min: 21, max: 70, p: PC, cond: isJob('caminhoneiro'), icon: '🚛', title: 'Pneu furado no fim do mundo',
  text: 'Madrugada, estrada deserta, pneu furado e celular sem sinal. Ao longe, só um posto com a placa "Pastel de Vento: o maior do Brasil".',
  choices: [
    { t: () => `Trocar o pneu ${B.g('sozinho', 'sozinha')}`, fx: () => { B.stat('hea', -2); perf(3); return `Você trocou o pneu em 40 minutos sob a luz do celular e chegou só duas horas atrasad${B.o()}. ${B.g('Guerreiro', 'Guerreira')} da estrada.`; } },
    { t: 'Ir até o posto pedir ajuda', fx: () => { B.money(-P(25)); B.stat('hap', 4); return 'Um borracheiro sonolento resolveu tudo e você ainda comeu o maior pastel de vento do Brasil. Era só vento mesmo, mas era muito.'; } },
    { t: 'Chamar alguém no rádio', fx: () => { if (B.chance(0.6)) { const p = B.newNpc({ rel: 'amigo', g: 'm', first: B.freshName('m', B.G.country), age: B.rand(35, 60), bond: B.rand(55, 70) }); p.job = 'Caminhoneiro'; B.stat('hap', 3); return { t: `Um caminhoneiro de apelido "Lobo Solitário" apareceu e ajudou. Você e ${B.first(p)} viraram parceiros de estrada.`, c: 'good' }; } return 'Ninguém respondeu no rádio, só alguém cantando sertanejo. Você esperou o sol nascer e trocou o pneu.'; } }
  ] });

B.ev({ id: 'wk_tr_manobrista', min: 18, max: 65, p: PC, cond: isJob('manobrista'), icon: '🏎️', title: 'O carro de luxo',
  text: 'Chegou um esportivo importado e o dono jogou a chave pra você: "Cuidado com meu bebê." O motor ronrona chamando seu nome.',
  choices: [
    { t: 'Estacionar com todo o cuidado', fx: () => { const v = P(50); B.money(v); perf(4); return `Você estacionou com a delicadeza de quem carrega um vaso de porcelana. O dono te deu ${R$(v)} de gorjeta.`; } },
    { t: 'Dar uma voltinha no quarteirão', sub: 'arriscado', fx: () => { B.stat('hap', 6); B.stat('karma', -2); if (B.chance(0.35)) { perf(-10); if (perfOf() < 25 && B.chance(0.5)) { demitir(); return { t: 'O dono te viu passando na frente do restaurante. Você foi parar na sala do gerente e, dez minutos depois, na calçada.', c: 'bad' }; } return { t: 'O dono te viu passando na frente do restaurante. Advertência, sermão e fama de piloto de fuga.', c: 'bad' }; } return 'Uma voltinha de dois minutos. Os melhores dois minutos da sua vida. Ninguém viu. Talvez uma câmera.'; } }
  ] });

const MOTO_AUTO = [
  () => 'Você fez uma entrega no 14º andar de um prédio sem elevador. O cliente reclamou que a pizza estava morna.',
  () => 'Choveu o dia inteiro e você fez 30 entregas. Sua capa de chuva desistiu na terceira.',
  () => { const v = P(20); B.money(v); return `Um cliente te deu ${R$(v)} de gorjeta e um "vai com Deus". Dia salvo.`; },
  () => 'O GPS te mandou entrar num rio. Você não entrou. O GPS ficou ofendido.'
];
B.ev({ id: 'wk_tr_entregas', min: 16, max: 65, p: PCA, once: false, cond: isJob('motoboy', 'entregador_bike'), icon: '🛵',
  fx: () => B.pick(MOTO_AUTO)() });

// ---------- Comércio ----------
B.ev({ id: 'wk_co_black_friday', min: 16, max: 70, p: PC, cond: isJob('vendedor_loja', 'caixa_supermercado', 'repositor', 'empacotador'), icon: '🛒', title: 'Black Friday',
  text: 'Black Friday: a loja abriu às 6h e 400 pessoas entraram correndo atrás de uma TV com 10% de desconto (sobre o preço que subiu 30% na semana passada).',
  choices: [
    { t: 'Encarar o caos com sorriso', fx: () => { perf(6); B.stat('hea', -3); B.stat('hap', -2); return { t: 'Você atendeu 72 clientes, separou duas brigas e achou uma criança perdida no corredor de eletrodomésticos. Ganhou um bombom de prêmio.', c: 'good' }; } },
    { t: 'Se esconder no estoque', fx: () => { if (B.chance(0.5)) { B.stat('hap', 3); return 'Você "fez inventário" por quatro horas. O inventário era você comendo bolacha sentad' + B.o() + ' numa caixa.'; } perf(-5); return { t: 'O gerente te achou no estoque, cochilando em cima das caixas de micro-ondas.', c: 'bad' }; } }
  ] });

B.ev({ id: 'wk_co_meta', min: 18, max: 70, p: PC, cond: isJob('vendedor_loja', 'vendedor_carros', 'corretor_imoveis'), icon: '🎯', title: 'A meta do mês',
  text: 'Faltam dois dias para fechar o mês e você está em 30% da meta. O gerente escreveu "FOCO" no quadro branco com caneta vermelha.',
  choices: [
    { t: 'Oferecer pra família toda', fx: () => { if (B.chance(0.5)) { perf(6); familia().forEach(p => B.bond(p, -2)); return { t: `Sua tia comprou, seu primo comprou e ${B.npcs('avo').some(a => a.g === 'f') ? 'sua avó' : B.npcs('mae').some(p => !p.away) ? 'sua mãe' : 'a vizinha'} comprou duas vezes "pra garantir". Meta batida. Almoço de domingo constrangedor.`, c: 'good' }; } perf(-2); return 'A família toda visualizou e não respondeu. Até o grupo da família ficou em silêncio.'; } },
    { t: 'Dar um desconto que não pode', sub: 'arriscado', fx: () => { if (B.chance(0.5)) { perf(5); return 'Você vendeu tudo com desconto "especial". Meta batida, margem enterrada. Problema do mês que vem.'; } perf(-6); return { t: 'O gerente descobriu os descontos. A meta foi batida; a advertência também.', c: 'bad' }; } },
    { t: 'Aceitar e tentar no mês que vem', fx: () => { perf(-3); B.stat('hap', 1); return 'Você não bateu a meta, mas dormiu bem. O gerente apagou "FOCO" e escreveu "DECEPÇÃO".'; } }
  ] });

B.ev({ id: 'wk_co_xepa', min: 16, max: 80, p: PC, cond: isJob('feirante'), icon: '🍅', title: 'Hora da xepa',
  text: 'Meio-dia, fim de feira. Sobrou meio caminhão de tomate e a freguesia está chegando com cara de quem quer tudo por um real.',
  choices: [
    { t: 'Gritar a xepa', fx: () => { const v = P(B.rand(150, 400)); B.money(v); B.stat('hap', 3); return { t: `"É três por dois, freguesa!" Você vendeu tudo, faturou ${R$(v)} e ainda foi elogiad${B.o()} pela potência vocal.`, c: 'good' }; } },
    { t: 'Doar o que sobrou', fx: () => { B.stat('karma', 4); B.stat('hap', 2); return 'Você doou os tomates pra uma creche. As crianças fizeram molho e te mandaram desenhos de tomate sorridente.'; } }
  ] });

B.ev({ id: 'wk_co_rapa', min: 16, max: 75, p: PC, cond: isJob('camelo', 'ambulante_praia'), icon: '🏃', title: 'Olha o rapa!',
  text: 'Alguém gritou "Olha o rapa!" e todos os ambulantes da rua começaram a dobrar as lonas em velocidade olímpica.',
  choices: [
    { t: 'Fugir com a mercadoria', fx: () => { if (B.chance(0.65)) { B.stat('hap', 3); return { t: 'Você dobrou tudo em quatro segundos e sumiu numa galeria. Recorde pessoal.', c: 'good' }; } const v = P(B.rand(300, 900)); B.money(-v); B.stat('hap', -5); return { t: `A fiscalização levou metade da mercadoria (${R$(v)}). Sobraram três capinhas de celular e a lona.`, c: 'bad' }; } },
    { t: 'Ficar e conversar com o fiscal', fx: () => { if (B.chance(0.4)) return 'Você mostrou que estava fora da área proibida e o fiscal foi embora. Diplomacia de calçada.'; const v = P(200); B.money(-v); return { t: `Multa de ${R$(v)} e um sermão. Pelo menos a mercadoria ficou.`, c: 'bad' }; } }
  ] });

B.ev({ id: 'wk_co_corretor', min: 18, max: 75, p: PC, cond: isJob('corretor_imoveis'), icon: '🏠', dx: 'O cliente do imóvel impossível', title: 'Sonhos impossíveis',
  text: () => `Um casal quer um apartamento de 3 quartos, varanda gourmet, vista pro mar, perto do metrô, que aceite pet, por ${R$(P(200000))}.`,
  choices: [
    { t: 'Mostrar a realidade com tato', fx: () => { perf(2); if (B.chance(0.5)) { const v = P(4000); B.money(v); return { t: `Você mostrou um quarto e sala com "vista parcial para o mar" (dá pra ver uma pontinha azul do banheiro). Eles amaram. Comissão: ${R$(v)}.`, c: 'good' }; } return 'Você mostrou a realidade. Eles disseram que "vão pensar" e voltaram a olhar anúncios de mansão.'; } },
    { t: 'Prometer que vai achar', fx: () => { if (B.chance(0.2)) { const v = P(8000); B.money(v); perf(8); return { t: `Milagrosamente, achou! Um apê de herança com dono apressado. Comissão de ${R$(v)}.`, c: 'good' }; } perf(-3); return 'Você mostrou 37 imóveis em quatro meses. Eles compraram com outro corretor, pelo dobro do preço.'; } }
  ] });

const CAIXA_AUTO = [
  () => 'Um cliente pagou uma compra de quatro reais e cinquenta com nota de duzentos e perguntou se você tinha troco. Ninguém tem.',
  () => 'Uma cliente pediu "aquele remédio da caixinha azul que o médico falou". Você mostrou 40 caixinhas azuis.',
  () => 'Um senhor contou moedas de cinco centavos por 12 minutos enquanto a fila chegava ao corredor de enlatados.',
  () => 'Alguém pediu pra "completar com o de cinquenta" e depois pagou tudo com moedinha.'
];
B.ev({ id: 'wk_co_caixa', min: 16, max: 75, p: PCA, once: false, cond: isJob('caixa_supermercado', 'atendente_farmacia', 'frentista', 'caixa_sorveteria'), icon: '🧾',
  fx: () => B.pick(CAIXA_AUTO)() });

// ---------- Construção ----------
B.ev({ id: 'wk_cn_paredinha', min: 18, max: 75, p: PC, cond: isJob('pedreiro', 'pintor', 'marceneiro', 'obra', 'eletricista'), icon: '🧱', dx: 'A paredinha que não podia cair', title: 'Só uma paredinha',
  text: 'A cliente mudou o projeto pela sétima vez. Agora quer derrubar "só uma paredinha" que, por acaso, segura o prédio.',
  choices: [
    { t: 'Explicar que a parede é estrutural', fx: () => { perf(4); return 'Você explicou com um desenho no papel de pão. Ela entendeu e trocou a ideia por "um nicho decorativo".'; } },
    { t: 'Cobrar cada mudança à parte', fx: () => { const v = P(B.rand(800, 2500)); B.money(v); B.stat('hap', 3); return { t: `Cada mudança virou um orçamento novo: ${R$(v)} até agora. Você está pagando as contas com as ideias dela.`, c: 'good' }; } },
    { t: 'Derrubar mesmo assim', sub: 'péssima ideia', fx: () => { if (B.chance(0.2)) { perf(-2); return 'Por sorte, não era tão estrutural assim. Só o lustre do vizinho caiu.'; } perf(-10); B.stat('hap', -6); return { t: 'Rachou o teto do vizinho de baixo. Você passou um mês consertando de graça e ouvindo sermão do síndico.', c: 'bad' }; } }
  ] });

B.ev({ id: 'wk_cn_disjuntor', min: 18, max: 75, p: PC, cond: isJob('eletricista'), icon: '⚡', title: 'Desligou o disjuntor?',
  text: '"Pode mexer, já desliguei o disjuntor", disse o dono da casa. Ele tem cara de quem desligou o disjuntor errado.',
  choices: [
    { t: 'Conferir com o multímetro', fx: () => { perf(3); return 'Ainda tinha 220 volts no fio. Ele tinha desligado o disjuntor do chuveiro. Sua desconfiança salvou seu cabelo.'; } },
    { t: 'Confiar e mexer', sub: 'perigoso', fx: () => { if (B.chance(0.5)) return 'Tinha desligado certo! Milagre doméstico.'; B.stat('hea', -8); return { t: 'BZZZT! Você levou um choque, seu cabelo ficou em pé por dois dias e você passou a ouvir rádio nas obturações.', c: 'bad' }; } }
  ] });

const OBRA_AUTO = [
  () => 'Na obra, o rádio tocou o mesmo sertanejo 14 vezes. Às quatro da tarde, até o cimento sabia a letra.',
  () => 'A marmita de hoje era arroz, feijão, ovo e uma salsicha solitária. Comida de campeão.',
  () => 'O cliente passou a tarde em pé do seu lado perguntando "vai demorar?".',
  () => 'Você achou uma moeda antiga no meio do entulho. Não vale nada, mas virou seu amuleto da sorte.'
];
B.ev({ id: 'wk_cn_rotina', min: 16, max: 75, p: PCA, once: false, cond: isCat('Construção'), icon: '🏗️',
  fx: () => B.pick(OBRA_AUTO)() });

// ---------- Artes ----------
B.ev({ id: 'wk_ar_logo', min: 18, max: 75, p: PC, cond: isJob('designer'), icon: '🎨', title: '"Aumenta a logo"',
  text: 'O cliente pediu: "Quero algo moderno, mas clássico. Minimalista, mas com bastante coisa. E aumenta a logo." Pela décima vez.',
  choices: [
    { t: 'Fazer exatamente o que ele pediu', fx: () => { perf(4); B.stat('hap', -3); return 'A logo agora ocupa 80% do cartão de visita. Ele amou. Seu portfólio chora.'; } },
    { t: 'Mandar a versão 1 dizendo que é a 11', sub: 'truque antigo', fx: () => { if (B.chance(0.7)) { B.stat('hap', 6); perf(3); return { t: '"Agora sim! Perfeito!", disse o cliente, aprovando a primeira versão. O design venceu pelo cansaço.', c: 'good' }; } perf(-3); return { t: 'Ele percebeu: "Essa é igual à primeira!" Você ganhou mais dez rodadas de alteração.', c: 'bad' }; } },
    { t: 'Explicar teoria das cores', fx: () => { B.stat('int', 1); return 'Você falou 20 minutos sobre contraste e hierarquia visual. Ele ouviu tudo e disse: "Legal. Mas e se fosse verde-limão?"'; } }
  ] });

B.ev({ id: 'wk_ar_tatuagem', min: 18, max: 70, p: PC, cond: isJob('tatuador'), icon: '💉', title: 'Tatuagem de amor',
  text: 'Um cliente quer tatuar o nome da namorada no peito, em letras góticas. Eles estão juntos há 11 dias.',
  choices: [
    { t: 'Tatuar, cliente é cliente', fx: () => { const v = P(800); B.money(v); if (B.chance(0.5)) { B.money(v); return { t: `Três meses depois, ele voltou pra cobrir o nome com uma carpa. ${R$(v)} duas vezes. Lucro em dobro.`, c: 'good' }; } return `Você tatuou e cobrou ${R$(v)}. Ele saiu apaixonado. Torça por ele.`; } },
    { t: 'Sugerir algo mais neutro', fx: () => { B.stat('karma', 2); perf(2); return 'Você sugeriu um símbolo do infinito. Ele aceitou. Daqui a um ano, ele vai te agradecer em silêncio.'; } },
    { t: 'Recusar com conselho de vida', fx: () => { B.stat('hap', 2); return 'Você recusou e deu um conselho de 15 minutos. Ele foi a outro estúdio. Você fez sua parte.'; } }
  ] });

B.ev({ id: 'wk_ar_casamento', min: 18, max: 75, p: PC, cond: isJob('fotografo', 'cineasta'), icon: '📸', title: 'O tio do tablet',
  text: 'Casamento, hora do "sim". Bem na frente do seu ângulo, um tio levanta o tablet pra filmar. Ele não vai abaixar.',
  choices: [
    { t: 'Pedir com educação pra ele sair', fx: () => { if (B.chance(0.6)) { perf(4); return { t: 'O tio saiu e você pegou o beijo perfeito. A foto virou capa do álbum.', c: 'good' }; } perf(-2); return 'O tio disse que "também é fotógrafo". A foto do beijo tem um tablet no meio. Artístico.'; } },
    { t: 'Correr pra outro ângulo', fx: () => { B.stat('hea', -1); perf(3); return 'Você subiu numa cadeira de plástico e fez a foto do ano. A cadeira não sobreviveu.'; } },
    { t: 'Incluir o tio na foto', sub: 'arte', fx: () => { B.stat('hap', 4); B.fame(1); return 'A foto "tio com tablet emoldurando os noivos" ganhou um concurso de fotografia. Ninguém entendeu, mas ganhou.'; } }
  ] });

B.ev({ id: 'wk_ar_teatro', min: 16, max: 80, p: PC, cond: isJob('ator_teatro'), icon: '🎭', dx: 'A peça para quase ninguém', title: 'Plateia íntima',
  text: 'Estreia da sua peça. Plateia: quatro pessoas. Uma é da sua família, uma é o namorado do diretor, uma dormiu no primeiro ato e a quarta entrou achando que era o cinema.',
  choices: [
    { t: 'Atuar como se fosse a Broadway', fx: () => { B.skill('atuacao', 3); if (B.chance(0.3)) { B.fame(2); perf(5); return { t: 'A quarta pessoa era crítica de teatro! A resenha elogiou sua "entrega visceral para quatro almas".', c: 'good' }; } B.stat('hap', 3); return 'Você deu tudo de si. A pessoa que dormia acordou no final e aplaudiu de pé. Vale.'; } },
    { t: 'Encurtar a peça', fx: () => { B.stat('hap', 2); perf(-2); return 'Você cortou dois atos e a peça acabou em 25 minutos. Ninguém percebeu. Nem o autor.'; } }
  ] });

B.ev({ id: 'wk_ar_dublagem', min: 16, max: 80, p: 0.08, cond: isJob('dublador'), icon: '🎙️',
  fx: () => { B.fame(1); B.followers(B.rand(1000, 15000)); perf(3); return { t: 'Você dublou um personagem de desenho que virou meme nacional. Ninguém conhece seu rosto, mas todo mundo imita sua voz.', c: 'good' }; } });

const MUSEU_AUTO = [
  () => 'Um visitante perguntou se o quadro abstrato estava pendurado de cabeça pra baixo. Estava. Há 15 anos.',
  () => 'Uma criança encostou na escultura de 300 anos e o alarme tocou. A escultura nem se abalou.',
  () => 'Uma excursão escolar passou pelo museu em sete minutos. O recorde de selfies em frente a um vaso foi batido.'
];
B.ev({ id: 'wk_ar_museu', min: 22, max: 80, p: PCA, once: false, cond: isJob('curador_museu'), icon: '🖼️',
  fx: () => B.pick(MUSEU_AUTO)() });

// ---------- Campo ----------
B.ev({ id: 'wk_cp_chuva', min: 16, max: 80, p: PC, cond: isJob('lavrador', 'agronomo'), icon: '🌧️', dx: 'A previsão do tempo da colheita', title: 'Previsão do tempo',
  text: 'O rádio diz que vai chover. O vizinho diz que não vai. O galo, que costuma acertar, está em silêncio.',
  choices: [
    { t: 'Plantar agora, confiando no rádio', fx: () => { if (B.chance(0.55)) { const v = P(B.rand(1000, 3000)); B.money(v); perf(6); return { t: `Choveu na medida certa! A colheita rendeu ${R$(v)} a mais e você pôde dizer "eu avisei" pro vizinho.`, c: 'good' }; } perf(-4); return { t: 'Não choveu. O vizinho passou de bicicleta e disse "eu avisei" pra você.', c: 'bad' }; } },
    { t: 'Esperar o galo se manifestar', fx: () => { B.stat('hap', 2); return 'O galo cantou às 4h. Você interpretou como "planta semana que vem". Funcionou mais ou menos.'; } },
    { t: 'Usar o aplicativo de previsão', fx: () => { B.stat('int', 1); perf(2); return 'O aplicativo acertou a chuva com duas horas de diferença. A tecnologia chegou à roça.'; } }
  ] });

B.ev({ id: 'wk_cp_peixe', min: 16, max: 80, p: PC, cond: isJob('pescador'), icon: '🎣', title: 'O peixe gigante',
  text: 'Algo enorme mordeu a isca. A vara está envergando e o barquinho está sendo puxado. Pode ser o peixe da sua vida.',
  choices: [
    { t: 'Brigar com o peixe até o fim', fx: () => { if (B.chance(0.5)) { const v = P(B.rand(800, 2500)); B.money(v); B.stat('hap', 8); return { t: `Você puxou um pirarucu do tamanho de uma canoa! Vendeu por ${R$(v)}. Ninguém na colônia acreditou até ver a foto.`, c: 'good' }; } B.stat('hap', -3); return 'Depois de duas horas de briga, você puxou um pneu de bicicleta com uma alga. Vai virar história de pescador mesmo assim.'; } },
    { t: 'Cortar a linha', fx: () => 'Você cortou a linha. Nunca vai saber o que era. Vai contar pra todo mundo que era um tubarão.' }
  ] });

const CAMPO_AUTO = [
  () => 'O drone novo da fazenda assustou as vacas, que fugiram para o pasto do vizinho. Duas ainda não voltaram.',
  () => 'Você acordou às 4h30 com o galo. Ele não tem botão de soneca.',
  () => 'Um caminhão atolou na estrada de terra e a vizinhança inteira foi ajudar. Saiu depois de três horas e um trator.',
  () => 'A colheita foi boa e teve forró no barracão até o sol nascer.'
];
B.ev({ id: 'wk_cp_rotina', min: 16, max: 80, p: PCA, once: false, cond: isCat('Campo'), icon: '🚜',
  fx: () => { B.stat('hap', 1); return B.pick(CAMPO_AUTO)(); } });

// ---------- Serviço público e concursados ----------
B.ev({ id: 'wk_sp_cachorro', min: 18, max: 70, p: PC, cond: isJob('carteiro'), icon: '🐕', title: 'O cão da rua 7',
  text: 'Na rua 7 mora o Thor, um poodle de 4 kg que já mordeu três carteiros. Hoje tem uma carta registrada pra lá.',
  choices: [
    { t: 'Levar biscoito de cachorro', fx: () => { if (B.chance(0.65)) { perf(3); B.stat('hap', 4); return { t: 'Thor comeu o biscoito, cheirou sua mão e agora te espera todo dia abanando o rabo. Amizade selada.', c: 'good' }; } B.stat('hea', -2); return { t: 'Thor comeu o biscoito E mordeu seu tornozelo. Ele não negocia.', c: 'bad' }; } },
    { t: 'Jogar a carta por cima do muro', fx: () => { perf(-2); return 'A carta caiu no bebedouro do Thor. A destinatária reclamou. Thor dormiu satisfeito.'; } },
    { t: 'Entregar e correr muito', fx: () => { B.stat('hea', 1); return 'Você entregou a carta em três segundos e correu como nunca. Seu cardio agradece ao Thor.'; } }
  ] });

B.ev({ id: 'wk_sp_envelope', min: 25, max: 75, p: PC, cond: isJob('auditor_fiscal'), icon: '✉️', title: 'O cafezinho do empresário',
  text: 'Durante a fiscalização, o dono da empresa te ofereceu "um cafezinho" — dentro de um envelope pardo bem gordinho.',
  choices: [
    { t: 'Recusar e registrar', fx: () => { B.stat('karma', 6); perf(5); return { t: 'Você recusou e colocou tudo no relatório. O empresário ficou pálido. A Receita agradece.', c: 'good' }; } },
    { t: 'Responder que só toma café sem açúcar', fx: () => { perf(1); B.stat('hap', 2); return 'Ele não entendeu a resposta. Você também não, mas funcionou: ele guardou o envelope.'; } },
    { t: 'Aceitar o envelope', sub: 'crime', fx: () => { const v = P(B.rand(20000, 60000)); B.money(v); B.stat('karma', -12); if (B.chance(0.3)) { B.jail(2, 'corrupção passiva'); return { t: `O envelope tinha ${R$(v)} e uma câmera escondida da corregedoria. Você foi pres${B.o()}.`, c: 'bad' }; } return { t: `Você embolsou ${R$(v)}. Agora, toda vez que toca o interfone, seu coração dispara.`, c: 'bad' }; } }
  ] });

B.ev({ id: 'wk_sp_gala', min: 25, max: 75, p: PC, cond: isJob('diplomata'), icon: '🍷', title: 'Jantar de gala',
  text: 'Jantar de gala na embaixada. Na sua frente: sete garfos, cinco facas, quatro taças e uma coisa no prato que pode ser entrada ou decoração.',
  choices: [
    { t: 'Começar pelos talheres de fora', fx: () => { perf(3); B.stat('int', 1); return 'Você seguiu o protocolo à perfeição. O embaixador da Bobolândia elogiou sua elegância.'; } },
    { t: 'Comer a coisa misteriosa', sub: 'risco diplomático', fx: () => { if (B.chance(0.5)) { B.stat('hap', 4); return 'Era entrada mesmo! Você comeu com confiança e todos seguiram seu exemplo.'; } perf(-4); return { t: 'Era decoração: uma vela aromática em formato de figo. Incidente diplomático leve.', c: 'bad' }; } },
    { t: 'Fazer uma piada pra quebrar o gelo', fx: () => { if (B.chance(0.5)) { perf(4); return { t: 'A piada sobre pão de queijo fez o embaixador rir tanto que fecharam um acordo comercial na sobremesa.', c: 'good' }; } return 'A piada não funcionou na tradução. O intérprete preferiu nem traduzir.'; } }
  ] });

const SERVIDOR_AUTO = [
  () => { B.stat('hap', 3); return 'Teve ponto facultativo na sexta, emendando o feriado. Você aproveitou como se fosse direito constitucional.'; },
  () => 'Você carimbou 600 documentos hoje. Um deles era um cardápio de restaurante. Agora é oficial.',
  () => 'O sistema do órgão saiu do ar às 9h e voltou às 17h. Foi um dia de muito cafezinho e pouca culpa.',
  () => 'Chegou na sua mesa um processo de 15 anos atrás com um post-it: "urgente".',
  () => `Você foi convocad${B.o()} para uma reunião sobre a necessidade de menos reuniões.`
];
B.ev({ id: 'wk_sp_servidor', min: 18, max: 80, p: PCA, once: false, cond: G => !!G.job && concurso(G) && !/^ml_/.test(G.job.id), icon: '🗂️',
  fx: () => B.pick(SERVIDOR_AUTO)() });

// ---------- Escritório ----------
B.ev({ id: 'wk_es_telemarketing', min: 18, max: 70, p: PC, cond: isJob('telemarketing'), icon: '🎧', title: 'O cliente da linha 3',
  text: 'Na linha 3, um senhor quer cancelar o plano. O roteiro manda oferecer sete promoções antes de cancelar. Ele já está gritando na segunda.',
  choices: [
    { t: 'Seguir o roteiro até o fim', fx: () => { perf(4); B.stat('hap', -4); return 'Você ofereceu as sete promoções. Ele aceitou a sétima só pra você parar. Meta batida, alma ferida.'; } },
    { t: 'Cancelar logo', sub: 'contra o roteiro', fx: () => { B.stat('karma', 2); perf(-3); B.stat('hap', 3); return `Você cancelou na hora. Ele agradeceu emocionado e disse que você é "o único ser humano da empresa". A supervisão discorda.`; } },
    { t: 'Fingir que a ligação caiu', fx: () => { B.stat('karma', -2); if (B.chance(0.4)) { perf(-5); return { t: 'A supervisão estava ouvindo. Você foi mandad' + B.o() + ' para o "treinamento de reciclagem". De novo.', c: 'bad' }; } return 'Você fez "tu-tu-tu" com a boca. Ele ligou de novo e caiu com o colega do lado. Desculpa, colega.'; } }
  ] });

B.ev({ id: 'wk_es_rh', min: 20, max: 70, p: PC, cond: isJob('analista_rh'), icon: '📄', title: 'O currículo criativo',
  text: 'Um candidato colocou no currículo: "Fluente em inglês, mandarim e élfico. Experiência: CEO da própria vida."',
  choices: [
    { t: 'Chamar para entrevista', fx: () => { if (B.chance(0.4)) { perf(4); return { t: 'Ele era surpreendentemente competente (o élfico era mentira). Contratado, já é o melhor do setor.', c: 'good' }; } perf(-2); return 'Na entrevista, ele respondeu tudo em élfico. Você não sabe se ele era um gênio ou só um gênio do mal.'; } },
    { t: 'Descartar', fx: () => 'Você descartou. Mas guardou uma cópia para mostrar no happy hour.' },
    { t: 'Responder com feedback construtivo', fx: () => { B.stat('karma', 2); return 'Você explicou com carinho que élfico não é idioma corporativo. Ele respondeu: "Ainda."'; } }
  ] });

B.ev({ id: 'wk_es_recepcao', min: 16, max: 70, p: PC, cond: isJob('recepcionista'), icon: '🛎️', dx: 'A visita sem agendamento', title: 'Sem agendamento',
  text: 'Um homem de terno chegou sem agendamento: "Sou amigo pessoal do dono. Ele está me esperando." O dono está de férias em outro país.',
  choices: [
    { t: 'Barrar com elegância', fx: () => { perf(4); return 'Você ofereceu água, café e a porta da rua, nessa ordem. Depois descobriram que ele vendia consórcio.'; } },
    { t: 'Deixar subir', fx: () => { if (B.chance(0.4)) { perf(2); return 'Ele era amigo do dono mesmo! Ficou esperando três horas e deixou um panetone.'; } perf(-6); return { t: 'Ele vendeu quatro consórcios no 5º andar antes de a segurança descer com ele.', c: 'bad' }; } }
  ] });

const ADM_AUTO = [
  () => 'Você passou o dia numa planilha de 14 abas. A aba 9 se chama "NÃO MEXER". Você mexeu.',
  () => 'Você imprimiu, assinou, escaneou e mandou por e-mail um documento que foi impresso de novo do outro lado.',
  () => 'Você criou uma pasta chamada "FINAL", depois "FINAL 2", depois "FINAL AGORA VAI". O arquivo certo está na "Nova pasta (3)".'
];
B.ev({ id: 'wk_es_rotina', min: 16, max: 75, p: PCA, once: false, cond: isJob('auxiliar_administrativo', 'administrador', 'analista_logistica', 'jovem_aprendiz'), icon: '🗃️',
  fx: () => B.pick(ADM_AUTO)() });

// ---------- Finanças ----------
B.ev({ id: 'wk_fi_sacola', min: 20, max: 75, p: PC, cond: isJob('contador'), icon: '🧮', title: 'A sacola de notas',
  text: 'Último dia do Imposto de Renda. Um cliente chegou com uma sacola de supermercado cheia de notas fiscais amassadas, recibos e um cupom de pizza.',
  choices: [
    { t: 'Organizar tudo e salvar o cliente', fx: () => { const v = P(1500); B.money(v); perf(6); B.stat('hea', -2); return { t: `Você virou a noite e entregou às 23h57. O cliente pagou ${R$(v)} e um abraço.`, c: 'good' }; } },
    { t: 'Cobrar taxa de urgência', fx: () => { const v = P(3000); B.money(v); perf(2); return `Você cobrou ${R$(v)} pela urgência. Ele pagou sem pestanejar. Lição para os dois.`; } },
    { t: 'Entregar "mais ou menos" e retificar depois', fx: () => { perf(-1); return 'Você mandou a declaração do jeito que deu e marcou a retificadora pro mês seguinte. Ele vai voltar. Com outra sacola.'; } }
  ] });

B.ev({ id: 'wk_fi_tv', min: 24, max: 80, p: PC, cond: isJob('economista', 'atuario'), icon: '📺', title: 'Comentarista da crise',
  text: 'Um canal de TV te chamou para explicar ao vivo, em 30 segundos, por que o dólar subiu. Você precisaria de três horas e um quadro branco.',
  choices: [
    { t: 'Explicar com metáfora de feira', fx: () => { if (B.chance(0.6)) { B.fame(2); perf(3); return { t: 'Você comparou a inflação ao preço do tomate e o Brasil inteiro entendeu. Virou comentarista fixo.', c: 'good' }; } return 'A metáfora do tomate saiu do controle e você terminou explicando receita de molho.'; } },
    { t: 'Usar muitos termos técnicos', fx: () => { B.stat('int', 1); perf(1); return 'Você falou "política monetária contracionista" três vezes. Ninguém entendeu, mas todo mundo respeitou.'; } },
    { t: 'Responder "depende"', fx: () => { B.stat('hap', 2); return '"Depende." O apresentador ficou esperando o resto da frase. Não tinha resto. Economista raiz.'; } }
  ] });

B.ev({ id: 'wk_fi_moedas', min: 18, max: 70, p: PC, cond: isJob('tecnico_bancario'), icon: '🏦', title: 'O cliente das moedas',
  text: 'Um senhor quer depositar três mil reais em moedas de dez centavos, trazidas num galão de água.',
  choices: [
    { t: 'Contar uma por uma', fx: () => { perf(3); B.stat('hap', -3); return 'Foram 30 mil moedas e quatro horas. Faltaram dez centavos. Ele tirou uma moeda do bolso. Fechou.'; } },
    { t: 'Mandar pra máquina de moedas', fx: () => { if (B.chance(0.5)) return 'A máquina engoliu tudo e travou. Chamaram o técnico. O senhor achou o máximo.'; perf(-2); return 'A máquina estava quebrada. Ele voltou pra sua fila. Com o galão.'; } }
  ] });

// ---------- Comunicação ----------
B.ev({ id: 'wk_cm_furo', min: 20, max: 75, p: PC, cond: isJob('jornalista'), icon: '📰', dx: 'O furo de reportagem', title: 'O furo',
  text: 'Uma fonte anônima te mandou uma bomba: um político famoso vai trocar de partido amanhã. Faltam 20 minutos para o fechamento.',
  choices: [
    { t: 'Publicar já', sub: 'risco', fx: () => { if (B.chance(0.5)) { perf(8); B.fame(2); return { t: 'Era verdade! Você deu o furo do ano e todos os outros jornais tiveram que te citar.', c: 'good' }; } perf(-8); return { t: 'Era mentira. A fonte era um perfil de humor. Você publicou uma errata do tamanho da matéria.', c: 'bad' }; } },
    { t: 'Checar com uma segunda fonte', fx: () => { if (B.chance(0.6)) { perf(5); return { t: 'Você confirmou e publicou meia hora depois de todo mundo, mas com detalhes que só você tinha.', c: 'good' }; } return 'Enquanto você checava, um concorrente publicou. Era verdade. Jornalismo é sofrimento.'; } },
    { t: 'Engavetar', fx: () => 'Você guardou a informação. Nunca vai saber. A fonte mandou um "😢".' }
  ] });

B.ev({ id: 'wk_cm_jingle', min: 20, max: 75, p: PC, cond: isJob('publicitario', 'redator'), icon: '🎵', title: 'O jingle',
  text: 'O cliente, uma rede de lojas de colchão, quer um jingle "que gruda e não sai da cabeça". Prazo: amanhã.',
  choices: [
    { t: 'Fazer um jingle chiclete', fx: () => { if (B.chance(0.5)) { perf(7); B.fame(1); return { t: '"Colchão Bobo, dorme bem que é bom!" O jingle grudou no país inteiro. Você não aguenta mais ouvir no mercado.', c: 'good' }; } perf(2); return 'O jingle ficou bom, mas grudou só na sua cabeça. Você cantarola até no banho.'; } },
    { t: 'Propor algo conceitual', fx: () => { if (B.chance(0.3)) { perf(8); return { t: 'O comercial conceitual ganhou um prêmio de publicidade. Ninguém entendeu que era sobre colchões.', c: 'good' }; } perf(-4); return { t: '"Mas cadê o colchão?", perguntou o cliente. A ideia voltou pra gaveta.', c: 'bad' }; } }
  ] });

B.ev({ id: 'wk_cm_ao_vivo', min: 18, max: 80, p: PC, cond: isJob('locutor'), icon: '📻', title: 'Ao vivo',
  text: 'Ao vivo no rádio, você trocou o nome do patrocinador "Pomada Boboflex" por "Pomada Bobofrex". Milhares de pessoas ouviram.',
  choices: [
    { t: 'Corrigir com bom humor', fx: () => { perf(3); return `Você riu de si mesm${B.o()} no ar e os ouvintes adoraram. O patrocinador mandou um kit de pomadas.`; } },
    { t: 'Fingir que foi de propósito', fx: () => { if (B.chance(0.5)) { B.stat('hap', 4); return '"Bobofrex" virou bordão do programa. O patrocinador até pensou em mudar o nome.'; } perf(-4); return { t: 'O patrocinador não achou graça e ameaçou sair. Você leu o nome certo 40 vezes no dia seguinte.', c: 'bad' }; } }
  ] });

const TRADUTOR_AUTO = [
  () => 'Você traduziu o manual de um liquidificador que dizia "não colocar o gato". Preferiu não saber o contexto.',
  () => 'Um cliente pediu a tradução "urgentíssima" de 80 páginas e pagou em 90 dias.',
  () => 'Você passou 40 minutos escolhendo entre "portanto" e "assim sendo". Escolheu "logo". Arte.'
];
B.ev({ id: 'wk_cm_texto', min: 18, max: 80, p: PCA, once: false, cond: isJob('tradutor', 'redator'), icon: '✍️',
  fx: () => B.pick(TRADUTOR_AUTO)() });

// ---------- Indústria ----------
B.ev({ id: 'wk_in_capacete', min: 18, max: 70, p: PC, cond: isJob('tecnico_seguranca'), icon: '⛑️', title: 'Sem capacete',
  text: 'Um operário veterano trabalha no andaime sem capacete: "Faço isso há 30 anos, nunca caiu nada." Logo acima dele, um balde balança.',
  choices: [
    { t: 'Exigir o capacete', fx: () => { perf(4); B.stat('karma', 2); return { t: 'Ele reclamou, mas colocou. Dez minutos depois, o balde caiu. Ele te trouxe um café e não disse nada. Nem precisava.', c: 'good' }; } },
    { t: 'Dar uma palestra de segurança pra todos', fx: () => { perf(2); B.stat('hap', -1); return 'Você fez uma palestra com fotos de acidentes. Metade dormiu. A outra metade passou a usar capacete até no banheiro.'; } }
  ] });

B.ev({ id: 'wk_in_barulhinho', min: 18, max: 75, p: PC, cond: isJob('mecanico'), icon: '🔧', dx: 'O barulhinho do carro do cliente', title: 'O barulhinho',
  text: 'O cliente jura que o carro faz um "barulhinho estranho". Na oficina, o carro fica em silêncio absoluto, como se soubesse.',
  choices: [
    { t: 'Dar uma volta com o cliente', fx: () => { perf(3); return 'Na primeira lombada, o barulho apareceu: era uma lata de refrigerante rolando embaixo do banco. Diagnóstico grátis, cliente fiel.'; } },
    { t: 'Trocar umas peças por precaução', sub: 'malandragem', fx: () => { const v = P(B.rand(300, 1200)); B.money(v); B.stat('karma', -4); return `Você trocou o filtro, a correia e "uma pecinha da suspensão" por ${R$(v)}. O barulho continua. O lucro também.`; } },
    { t: 'Imitar o barulho pra entender', fx: () => { B.stat('hap', 3); return 'Você e o cliente passaram 15 minutos fazendo "trrrr-tec-tec" um pro outro. Era o escapamento.'; } }
  ] });

const FABRICA_AUTO = [
  () => 'A esteira da fábrica parou e todo mundo ficou olhando pra ela como se fosse ligar sozinha. Ligou. Ninguém sabe como.',
  () => 'Teve simulado de incêndio. Metade do pessoal saiu pela porta errada e foi parar no refeitório.',
  () => { perf(2); return 'Você bateu o recorde de produção do mês. Ganhou uma salva de palmas e um vale-coxinha.'; },
  () => 'Chegaram 300 caixas de parafuso em vez de 300 parafusos. O almoxarifado virou um labirinto.'
];
B.ev({ id: 'wk_in_rotina', min: 16, max: 75, p: PCA, once: false, cond: isJob('operador_maquinas', 'analista_logistica', 'tecnico_seguranca'), icon: '🏭',
  fx: () => B.pick(FABRICA_AUTO)() });

// ---------- Beleza ----------
B.ev({ id: 'wk_be_foto', min: 16, max: 75, p: PC, cond: isJob('barbeiro', 'cabeleireiro'), icon: '✂️', title: 'A foto do galã',
  text: 'Um cliente mostrou a foto de um galã de novela: "Quero igual." O cabelo dele não tem um terço daquele volume.',
  choices: [
    { t: 'Fazer o melhor possível', fx: () => { if (B.chance(0.55)) { perf(5); return { t: 'Ficou ótimo! Não igual ao galã, mas ele saiu se achando. Isso é o que importa.', c: 'good' }; } perf(-2); return 'Ficou "inspirado no galã". Muito inspirado. Ele saiu de boné.'; } },
    { t: () => `Ser honest${B.o()} sobre as limitações`, fx: () => { perf(2); B.stat('karma', 1); return 'Você sugeriu algo que combinava com ele. Ele virou cliente fiel e agora traz até o sogro.'; } },
    { t: 'Prometer que vai ficar igualzinho', fx: () => { B.stat('hap', 2); perf(-3); return { t: 'Não ficou igualzinho. Ficou "igual ao galã depois de um tombo de patinete". Ele riu de nervoso.', c: 'bad' }; } }
  ] });

const SALAO_AUTO = [
  () => 'No salão, você descobriu quem traiu quem, quem está devendo e quem vai casar. Sem perguntar nada. O secador revela tudo.',
  () => 'Uma cliente chorou durante a escova por causa do final da novela. Você chorou junto. Escova impecável.',
  () => 'Você fez 14 sobrancelhas hoje. Todas diferentes, por exigência de cada cliente.'
];
B.ev({ id: 'wk_be_salao', min: 16, max: 75, p: PCA, once: false, cond: isCat('Beleza'), icon: '💇',
  fx: () => B.pick(SALAO_AUTO)() });

// ---------- Moda ----------
B.ev({ id: 'wk_mo_desfile', min: 16, max: 60, p: PC, cond: isJob('modelo', 'estilista'), icon: '👠', title: 'Bastidores do desfile',
  text: 'Faltam cinco minutos para o desfile e o salto do sapato principal quebrou. Alguém está hiperventilando dentro de um saco de papel.',
  choices: [
    { t: () => `Desfilar descalç${B.o()} com atitude`, fx: () => { if (B.chance(0.55)) { B.fame(2); perf(6); return { t: `Você entrou descalç${B.o()} como se fosse o conceito da coleção. A imprensa chamou de "ousadia orgânica".`, c: 'good' }; } perf(-3); return 'Você tropeçou na barra da roupa. Virou o vídeo da semana de moda.'; } },
    { t: 'Consertar com fita e esperança', fx: () => { perf(3); return 'A fita segurou o desfile inteiro e soltou no último passo. Ninguém viu. Moda é ilusão.'; } }
  ] });

B.ev({ id: 'wk_mo_ajuste', min: 16, max: 80, p: PCA, once: false, cond: isJob('costureiro'), icon: '🧵',
  fx: () => B.pick(['A noiva emagreceu 4 kg uma semana antes do casamento. Você refez o vestido em duas madrugadas.', 'Uma cliente pediu pra "apertar um pouquinho" a calça. Você entendeu que ela queria parar de respirar.', 'Você pregou 200 botões hoje. Sonhou com botões. Os botões venceram.']) });

// ---------- Engenharia ----------
B.ev({ id: 'wk_en_ilha', min: 22, max: 75, p: PC, cond: isJob('arquiteto'), icon: '📐', title: 'Ilha gourmet em 30 m²',
  text: 'O cliente quer cozinha americana com ilha, closet, banheira e cinema em casa num apartamento de 30 m².',
  choices: [
    { t: 'Projetar com criatividade', fx: () => { perf(6); B.stat('int', 1); return { t: 'Você criou uma ilha que vira cama, uma banheira que vira sofá e um closet atrás do espelho. O cliente amou.', c: 'good' }; } },
    { t: 'Dizer que não cabe', fx: () => { perf(1); return 'Ele disse que "no vídeo da internet cabia". Você mostrou a fita métrica. A fita venceu.'; } },
    { t: 'Projetar tudo e deixar ele descobrir', sub: 'arriscado', fx: () => { const v = P(4000); B.money(v); if (B.chance(0.5)) { perf(-6); return { t: `Você cobrou ${R$(v)}, mas na obra a ilha bloqueou a porta. O cliente entrou pela janela por um mês.`, c: 'bad' }; } return `Você cobrou ${R$(v)} pelo projeto e ele contratou outra pessoa pra executar. Problema terceirizado.`; } }
  ] });

B.ev({ id: 'wk_en_inauguracao', min: 22, max: 75, p: PC, cond: isJob('engenheiro_civil'), icon: '🏗️', title: 'Inauguração forçada',
  text: 'O prefeito quer inaugurar a obra semana que vem, antes da eleição. A obra está 60% pronta e o elevador ainda é um buraco.',
  choices: [
    { t: 'Recusar e manter o cronograma', fx: () => { B.stat('karma', 4); perf(2); return 'Você bateu o pé. O prefeito inaugurou só a placa. A obra ficou pronta três meses depois, segura.'; } },
    { t: 'Topar uma inauguração "simbólica"', fx: () => { perf(4); B.stat('hap', -2); return 'Fizeram a festa com fita, banda e uma cortina no buraco do elevador. Ninguém caiu. Por pouco.'; } }
  ] });

B.ev({ id: 'wk_en_plataforma', min: 22, max: 75, p: PCA, once: false, cond: isJob('engenheiro_petrobobras'), icon: '🛢️',
  fx: () => B.pick(['Você passou 14 dias embarcad' + B.o() + ' na plataforma. A família mandou fotos do churrasco que você perdeu.', 'Na plataforma, o cozinheiro fez feijoada no meio do oceano. Melhor refeição do ano.', 'Você voltou da plataforma e passou três dias estranhando o chão parado.']) });

// ---------- Aviação ----------
B.ev({ id: 'wk_av_turbulencia', min: 20, max: 70, p: PC, cond: isJob('piloto', 'comissario_bordo'), icon: '✈️', title: 'Turbulência',
  text: 'Turbulência forte sobre o oceano. Um passageiro começou a rezar alto, outro a filmar e um terceiro pediu mais um sanduíche.',
  choices: [
    { t: 'Fazer um anúncio tranquilizador', fx: () => { perf(4); return '"Senhoras e senhores, é só o avião dançando um forrozinho." O avião inteiro riu. O medo virou samba.'; } },
    { t: 'Servir o sanduíche mesmo assim', cond: G => !!G.job && G.job.id === 'comissario_bordo', fx: () => { B.stat('hap', 3); perf(2); return 'Você equilibrou o sanduíche, o café e a dignidade em plena turbulência. Aplausos espontâneos.'; } },
    { t: 'Manter o silêncio profissional', fx: () => { perf(1); return 'Você manteve a calma e o avião pousou em segurança. Ninguém aplaudiu o pouso. Era voo internacional.'; } }
  ] });

B.ev({ id: 'wk_av_14c', min: 20, max: 65, p: PC, cond: isJob('comissario_bordo'), icon: '💺', title: 'O passageiro do 14C',
  text: 'O passageiro do 14C quer ir para a primeira classe "porque tem uma perna mais comprida que a outra". Ele tem o cartão-fidelidade mais básico que existe.',
  choices: [
    { t: 'Negar com sorriso', fx: () => { perf(3); return 'Você negou com o sorriso mais doce do mundo. Ele aceitou e pediu um travesseiro extra. Negociação vencida.'; } },
    { t: 'Oferecer um amendoim extra', fx: () => { B.stat('hap', 2); return 'O amendoim extra acalmou o 14C. Diplomacia aérea.'; } },
    { t: 'Deixar trocar', sub: 'contra as regras', fx: () => { if (B.chance(0.4)) return 'Ninguém percebeu e ele te mandou um bombom pela fileira. Boa ação.'; perf(-5); return { t: 'A chefia de cabine percebeu e o 14C voltou para o 14C. Você foi parar no relatório.', c: 'bad' }; } }
  ] });

B.ev({ id: 'wk_av_hangar', min: 20, max: 70, p: PCA, once: false, cond: isJob('mecanico_aeronaves'), icon: '🛩️',
  fx: () => B.pick(['Você achou um parafuso sobrando perto da turbina. Contou de novo. Não sobrava. Ufa.', 'Um piloto pediu pra você "dar uma olhadinha" às 5h. Era o ar-condicionado do banheiro.', 'Você passou o dia dentro de uma turbina. Saiu com cheiro de querosene e senso de propósito.']) });

// ---------- Ciência ----------
B.ev({ id: 'wk_ci_bequer', min: 22, max: 80, p: PC, cond: isJob('quimico', 'biologo', 'cientista'), icon: '🧪', title: 'Acidente no laboratório',
  text: 'Você misturou o reagente errado e o béquer começou a borbulhar em cores que não existem na natureza.',
  choices: [
    { t: 'Anotar tudo e observar', fx: () => { if (B.chance(0.25)) { perf(10); B.fame(2); B.memory('Descobriu algo por acidente no laboratório', '🧪'); return { t: 'Sem querer, você descobriu um composto que deixa o pão de queijo crocante por 48 horas. Patente pedida!', c: 'good' }; } perf(2); B.stat('int', 1); return 'Borbulhou, mudou de cor e virou uma gosma roxa inofensiva. Você anotou tudo. Um dia vai servir pra alguma coisa.'; } },
    { t: 'Evacuar o laboratório', fx: () => { perf(1); return 'Todo mundo saiu correndo. Era só espuma. A equipe ganhou meia hora de café e você, um apelido.'; } },
    { t: 'Jogar na pia e fingir que nada aconteceu', fx: () => { B.stat('karma', -2); if (B.chance(0.3)) { perf(-6); return { t: 'A pia borbulhou por três dias e o andar inteiro cheirou a ovo. Todo mundo sabe quem foi.', c: 'bad' }; } return 'A pia engoliu tudo. Ninguém soube. A pia sabe.'; } }
  ] });

B.ev({ id: 'wk_ci_verba', min: 24, max: 80, p: PC, cond: G => isCat('Ciência')(G) || isJob('professor_universitario')(G), icon: '💸', title: 'Corte de verba',
  text: 'Cortaram a verba da sua pesquisa. O laboratório agora tem um microscópio, meio rolo de papel-toalha e muita fé.',
  choices: [
    { t: 'Fazer uma vaquinha online', fx: () => { if (B.chance(0.5)) { perf(4); B.followers(B.rand(300, 3000)); return { t: 'A vaquinha bombou! Até um influenciador doou. Sua pesquisa sobre formigas continua viva.', c: 'good' }; } return 'A vaquinha arrecadou o valor de um pastel e um emoji de coração. Os dois vieram de um parente seu.'; } },
    { t: () => `Tirar do próprio bolso (${R$(P(3000))})`, cond: () => B.cash() >= P(3000), fx: () => { B.money(-P(3000)); perf(6); B.stat('karma', 2); return 'Você comprou os reagentes com seu dinheiro. A ciência agradece. Seu cartão de crédito chora.'; } },
    { t: 'Escrever editais', fx: () => { B.stat('int', 1); B.stat('hap', -2); return 'Você escreveu quatro editais de 60 páginas. Um foi aprovado: pra daqui a dois anos.'; } }
  ] });

B.ev({ id: 'wk_ci_espaco', min: 25, max: 70, p: 0.1, cond: isJob('astronauta'), icon: '🚀',
  fx: () => { B.stat('hap', 3); return 'Na estação espacial, seu feijão flutuou e grudou no teto. Cozinhar em gravidade zero é para os fortes.'; } });

// ---------- Forças Armadas ----------
B.ev({ id: 'wk_fa_lama', min: 18, max: 60, p: PC, cond: isJob('exercito', 'ml_ex_eng', 'ml_ex_sgt', 'ml_ex_of'), icon: '🪖', title: 'Acampamento na lama',
  text: () => `Exercício de campo: três dias acampad${B.o()} na lama, comendo ração com gosto de papelão salgado. O sargento grita até dormindo.`,
  choices: [
    { t: 'Encarar com disciplina', fx: () => { perf(5); B.stat('hea', 2); B.stat('hap', -2); return 'Você aguentou firme. O sargento disse "bom" — a palavra mais carinhosa que ele já falou na vida.'; } },
    { t: 'Contrabandear um pacote de bolacha', sub: 'arriscado', fx: () => { if (B.chance(0.6)) { B.stat('hap', 6); return 'O pacote de bolacha recheada te transformou na pessoa mais popular do pelotão.'; } perf(-5); return { t: 'O sargento achou a bolacha. Você fez 200 flexões e ele comeu o pacote.', c: 'bad' }; } }
  ] });

// ---------- Serviços gerais ----------
B.ev({ id: 'wk_sg_encomendas', min: 18, max: 80, p: PC, cond: isJob('porteiro', 'zelador'), icon: '📦', title: 'As encomendas',
  text: 'Chegaram 43 encomendas pro prédio hoje. A moradora do 701 desceu seis vezes perguntando "chegou alguma coisa pra mim?".',
  choices: [
    { t: 'Organizar tudo por andar', fx: () => { perf(4); return 'Você montou um sistema com etiquetas coloridas. O síndico chamou de "revolução logística".'; } },
    { t: 'Avisar no grupo do prédio', fx: () => { if (B.chance(0.5)) { B.stat('hap', 2); return 'Você avisou no grupo e todo mundo desceu ao mesmo tempo. A portaria virou um feirão.'; } return 'O grupo do prédio respondeu com 200 mensagens, incluindo uma briga sobre a vaga da garagem. Você silenciou.'; } },
    { t: 'Dar uma espiadinha nas caixas', sub: 'feio', fx: () => { B.stat('karma', -3); B.stat('hap', 2); return 'O 302 comprou um pato de borracha gigante. O 901, doze potes de suplemento. Você sabe demais.'; } }
  ] });

B.ev({ id: 'wk_sg_carteira', min: 16, max: 80, p: PC, cond: isJob('gari', 'zelador', 'diarista', 'catador', 'servente'),
  setup: () => ({ v: P(B.rand(300, 1500)) }), icon: '👛', dx: 'A carteira achada no trabalho', title: 'Achado no trabalho',
  text: (G, c) => `Trabalhando, você achou uma carteira com ${R$(c.v)}, documentos e a foto 3x4 de um senhor que, a essa altura, deve estar desesperado.`,
  choices: [
    { t: 'Devolver ao dono', fx: (G, c) => { B.stat('karma', 8); if (B.chance(0.5)) { const r = Math.round(c.v * 0.2); B.money(r); return { t: `O senhor chorou, te abraçou e insistiu em dar ${R$(r)} de recompensa. Seu nome saiu no jornal do bairro.`, c: 'good' }; } return { t: 'O dono agradeceu muito. Sem recompensa, mas com um "Deus te pague" caprichado.', c: 'good' }; } },
    { t: 'Ficar com o dinheiro e devolver os documentos', fx: (G, c) => { B.money(c.v); B.stat('karma', -5); return `Você pegou ${R$(c.v)} e deixou a carteira na agência do correio. Meio honest${B.o()}, meio não.`; } }
  ] });

B.ev({ id: 'wk_sg_cinzas', min: 18, max: 70, p: PC, cond: isJob('gari'), icon: '🧹', title: 'Quarta-feira de cinzas',
  text: 'Quarta-feira de cinzas. A avenida do desfile amanheceu com toneladas de lixo, purpurina e uma fantasia inteira de abacaxi.',
  choices: [
    { t: 'Varrer no ritmo do samba', fx: () => { perf(4); B.stat('hap', 3); B.followers(B.rand(500, 8000)); return { t: `Você varreu sambando e alguém filmou. Virou ${B.g('o gari', 'a gari')} mais famos${B.o()} do Brasil por uma semana.`, c: 'good' }; } },
    { t: 'Guardar a fantasia de abacaxi', fx: () => { B.addItem({ kind: 'item', name: 'Fantasia de abacaxi', icon: '🍍', value: P(50) }); B.stat('hap', 4); return 'Você levou a fantasia de abacaxi pra casa. Ano que vem, quem desfila é você.'; } }
  ] });

B.ev({ id: 'wk_sg_cemiterio', min: 18, max: 80, p: PCA, once: false, cond: isJob('coveiro'), icon: '⚰️',
  fx: () => B.pick(['No velório de hoje, os herdeiros brigaram pela herança antes da hora. O falecido deve ter dado risada.', 'Um visitante perguntou se o cemitério tinha Wi-Fi. "Só o sinal do além", você respondeu.', 'Você passou o dia em silêncio respeitoso. É o trabalho mais tranquilo da cidade: os clientes nunca reclamam.']) });

// ---------- Meio período ----------
B.ev({ id: 'wk_mp_estagio', min: 16, max: 30, p: 0.08, cond: isJob('estagiario', 'jovem_aprendiz'), icon: '☕', title: () => B.g('Vida de estagiário', 'Vida de estagiária'),
  text: 'Primeiro mês: você tirou 400 cópias, buscou 82 cafés e passou uma tarde inteira grampeando papéis que ninguém vai ler.',
  choices: [
    { t: 'Pedir uma tarefa de verdade', fx: () => { if (B.chance(0.55)) { perf(6); B.stat('int', 1); return { t: `Te deram um projeto de verdade! Você entregou bem e o gerente disse: "${B.g('Esse estagiário', 'Essa estagiária')} vai longe."`, c: 'good' }; } perf(1); return 'Te deram uma tarefa de verdade: organizar o arquivo morto dos anos 90. Cuidado com o que deseja.'; } },
    { t: 'Virar mestre do cafezinho', fx: () => { B.stat('hap', 2); perf(2); return 'Você decorou o café preferido de cada um. Agora é indispensável. Pelo motivo errado, mas indispensável.'; } },
    { t: 'Fazer o mínimo e estudar escondido', cond: () => B.inSchool(), fx: () => { B.stat('int', 2); perf(-2); return 'Você estudou escondid' + B.o() + ' atrás de uma planilha. Suas notas agradecem; sua avaliação de estágio, nem tanto.'; } }
  ] });

const baba = () => !!(B.G.job && B.G.job.id === 'baba');
B.ev({ id: 'wk_mp_enzo', min: 14, max: 40, p: PC, cond: isJob('monitor_colonia', 'recreador_festa', 'baba'), icon: '🎈', dx: 'O sumiço do Enzo', title: 'Cadê o Enzo?',
  text: () => baba() ? 'Na pracinha, você contou as crianças que está olhando: duas. Eram três. O Enzo sumiu.' : 'No meio da gincana, você contou as crianças: 29. Eram 30. O Enzo sumiu.',
  choices: [
    { t: 'Procurar com calma', fx: () => { perf(3); return baba() ? 'O Enzo estava dentro do túnel do escorregador, dormindo. Ele disse que estava "meditando".' : 'O Enzo estava dentro da piscina de bolinhas desde o almoço, dormindo. Ele disse que estava "meditando".'; } },
    { t: () => baba() ? 'Gritar até ele aparecer' : 'Apitar até ele aparecer', fx: () => { perf(2); B.stat('hap', -1); return baba() ? 'Você gritou "ENZOOO!" tão alto que três Enzos diferentes apareceram. O seu estava comendo a pipoca de outra família.' : 'Você apitou tanto que até as crianças da festa vizinha vieram. O Enzo apareceu comendo o bolo da outra festa.'; } },
    { t: 'Contar de novo', fx: () => { B.stat('hap', 3); return baba() ? 'Você recontou: três. Na primeira vez, tinha esquecido a que estava no seu colo.' : 'Você recontou: 30. Na primeira vez, tinha pulado a criança fantasiada de arbusto.'; } }
  ] });

B.ev({ id: 'wk_mp_bandeira', min: 16, max: 50, p: PC, cond: isJob('salva_vidas'), icon: '🏊', title: 'Bandeira vermelha',
  text: 'Bandeira vermelha, mar agitado, e um turista entrou na água dizendo que "nada muito bem, fez natação quando era criança".',
  choices: [
    { t: 'Apitar até ele sair', fx: () => { perf(3); return 'Você apitou 47 vezes. Ele saiu ofendido e foi tomar água de coco. Vida salva por antecipação.'; } },
    { t: 'Esperar e ficar de olho', fx: () => { if (B.chance(0.5)) { perf(6); B.fame(1); return { t: 'A correnteza puxou o turista e você resgatou como num filme. A praia inteira aplaudiu.', c: 'good' }; } return 'Ele molhou o joelho, sentiu a água gelada e voltou sozinho. Dessa vez, o mar teve pena.'; } }
  ] });

const BALCAO_AUTO = [
  () => 'Um cliente pediu um sanduíche "sem pão, sem carne e sem queijo". Você entregou uma folha de alface na caixinha.',
  () => 'Você trabalhou durante um jogo da Copa. A cada gol do Brasil, 40 pedidos chegavam juntos.',
  () => 'Uma criança derrubou o sorvete e chorou. Você deu outro de graça. O gerente fingiu que não viu.',
  () => 'Você empacotou as compras de alguém do jeito perfeito: ovos por cima, pão separado. Ninguém agradeceu, mas você sabe.'
];
B.ev({ id: 'wk_mp_balcao', min: 14, max: 40, p: PCA, once: false, cond: isJob('atendente_mcbobos', 'caixa_sorveteria', 'auxiliar_buffet', 'empacotador', 'repositor'), icon: '🍦',
  fx: () => B.pick(BALCAO_AUTO)() });

// ---------- Profissões novas (data/more.js) ----------
B.ev({ id: 'wk_nv_sommelier', min: 21, max: 80, p: PC, cond: isJob('sommelier'), icon: '🍷', title: 'O vinho mais caro da casa',
  text: 'Um cliente pediu o vinho mais caro da carta, provou, fez careta e pediu gelo e um pouquinho de refrigerante "pra dar uma adoçada".',
  choices: [
    { t: 'Servir com um sorriso profissional', fx: () => { perf(4); B.stat('hap', -2); return 'Você serviu o gelo com pinça de prata e a dignidade em silêncio. Ele deixou uma gorjeta generosa e um guardanapo com "top demais".'; } },
    { t: 'Sugerir algo mais adequado ao paladar dele', fx: () => { if (B.chance(0.6)) { perf(5); return { t: 'Você indicou um vinho suave e baratinho. Ele amou, virou cliente fiel e te chama de "meu consultor".', c: 'good' }; } return 'Ele achou que você estava chamando ele de pão-duro. Pediu o caro de novo, com gelo em dobro.'; } },
    { t: 'Desmaiar discretamente na adega', sub: 'drama', fx: () => { B.stat('hap', 3); return 'Você se apoiou numa prateleira de safras raras e respirou fundo por cinco minutos. A adega entende você.'; } }
  ] });

B.ev({ id: 'wk_nv_autoescola', min: 21, max: 75, p: PC, cond: isJob('instrutor_autoescola'), icon: '🚗', title: 'A baliza',
  text: 'Seu aluno vai fazer a baliza pela 14ª vez. Ele confunde freio com acelerador e já derrubou três cones e a paciência do examinador.',
  choices: [
    { t: 'Explicar tudo de novo, com calma zen', fx: () => { if (B.chance(0.55)) { perf(5); return { t: 'Na 15ª tentativa, a baliza saiu perfeita! O aluno chorou, você chorou, os cones aplaudiram.', c: 'good' }; } B.stat('hap', -3); return 'Você explicou com calma. Ele entendeu tudo e acelerou de ré mesmo assim. O cone número 4 não resistiu.'; } },
    { t: 'Pisar no freio do instrutor e rezar', fx: () => { B.stat('hea', -1); perf(2); return 'O freio do seu lado salvou um carrinho de pipoca. Seu pé direito agora tem reflexos de goleiro.'; } },
    { t: 'Sugerir que ele vá de bicicleta', sub: 'sincero', fx: () => { perf(-3); B.stat('hap', 4); return 'Ele ficou ofendido, mas comprou uma bicicleta. A cidade agradece em silêncio.'; } }
  ] });

B.ev({ id: 'wk_nv_detetive', min: 21, max: 80, p: PC, cond: isJob('detetive_particular'), icon: '🔍', title: 'O caso do marido sumido',
  text: 'Uma senhora te contratou: o marido sai toda quinta à noite dizendo que vai "jogar dominó". Ela desconfia de tudo, até do dominó.',
  choices: [
    { t: 'Seguir o marido de boné e óculos escuros', fx: () => { const v = P(1500); B.money(v); perf(5); return { t: `Ele faz aula de dança escondido pra surpreender a esposa nas bodas de ouro. Você recebeu ${R$(v)} e jurou guardar o segredo até a festa.`, c: 'good' }; } },
    { t: 'Investigar pelas redes sociais', fx: () => { if (B.chance(0.5)) { perf(3); return 'Em 20 minutos de Bobogram, você achou o marido marcado num campeonato de dominó. Era dominó mesmo. Caso encerrado.'; } return 'Você passou a noite stalkeando o perfil errado e descobriu tudo sobre a vida de um desconhecido do Piauí.'; } }
  ] });

B.ev({ id: 'wk_nv_sindico', min: 25, max: 85, p: PC, cond: isJob('sindico_profissional'), icon: '🏢', title: 'A assembleia',
  text: 'Assembleia de condomínio, item único da pauta: a cor do novo capacho da portaria. Já se passaram três horas e duas pessoas pararam de se falar.',
  choices: [
    { t: 'Colocar em votação imediata', fx: () => { if (B.chance(0.5)) { perf(5); return { t: 'Venceu o cinza, por um voto. A assembleia acabou antes da meia-noite. Recorde histórico.', c: 'good' }; } perf(-2); return 'Empate. O desempate ficou pra próxima assembleia, que já tem três horas previstas.'; } },
    { t: 'Comprar um capacho de cada cor', fx: () => { B.stat('hap', 2); perf(2); return 'A portaria agora tem um capacho arco-íris. Ninguém gostou, então todo mundo ficou feliz. Democracia.'; } },
    { t: 'Fingir que a internet caiu', sub: 'assembleia online', fx: () => { B.stat('hap', 4); B.stat('karma', -1); return 'Você congelou a câmera numa cara pensativa e foi fazer pipoca. Quando voltou, ainda estavam no capacho.'; } }
  ] });

B.ev({ id: 'wk_nv_mascote', min: 18, max: 60, p: PC, cond: isJob('mascote_estadio'), icon: '🦅', dx: 'O seu dia de mascote', title: 'Goleada',
  text: 'Seu time está perdendo de 5 a 0 e a torcida começou a vaiar até o mascote. Você está dentro de uma fantasia de águia a 38 graus.',
  choices: [
    { t: 'Fazer a dança da vitória mesmo assim', fx: () => { if (B.chance(0.5)) { B.followers(B.rand(1000, 20000)); perf(5); return { t: 'A torcida passou a vaiar o time e aplaudir a águia. Você virou meme nacional: "o único que não desistiu".', c: 'good' }; } B.stat('hap', -3); return 'Uma chuva de copos de plástico atingiu sua cabeça de pelúcia. A águia saiu de campo com dignidade e um canudo no bico.'; } },
    { t: 'Fingir um desmaio dramático', fx: () => { B.stat('hap', 3); return 'Você desabou no gramado. Por dois minutos, ninguém pensou no placar. Missão cumprida.'; } },
    { t: 'Torcer pro time adversário', sub: 'traição', fx: () => { perf(-8); B.stat('hap', 4); return { t: 'A águia comemorou o sexto gol do rival. A diretoria considerou "alta traição de penas". Advertência por escrito.', c: 'bad' }; } }
  ] });

B.ev({ id: 'wk_nv_cerimonial', min: 21, max: 75, p: PC, cond: isJob('cerimonialista'), icon: '💍', dx: 'O noivo sumido', title: 'Cadê o noivo?',
  text: 'Faltam dez minutos para a cerimônia e o noivo sumiu. A noiva está calma demais, o que é assustador.',
  choices: [
    { t: 'Montar uma operação de busca', fx: () => { perf(6); return { t: 'Você achou o noivo na fila do pastel da esquina, de terno e caldo de cana na mão. O casamento começou só 7 minutos atrasado.', c: 'good' }; } },
    { t: 'Enrolar com o quarteto de cordas', fx: () => { if (B.chance(0.6)) { perf(3); return 'O quarteto tocou "Provas do Amor", o hino sertanejo de todo casamento, três vezes. O noivo chegou na terceira, e os convidados acharam que era parte do roteiro.'; } perf(-3); return 'O quarteto só sabia duas músicas. Na quinta repetição, o padre começou a cantar junto.'; } }
  ] });

B.ev({ id: 'wk_nv_meteoro', min: 22, max: 80, p: PC, cond: isJob('meteorologista'), icon: '🌦️', dx: 'A previsão do tempo furada', title: 'Previsão furada',
  text: 'Você previu "sol o dia inteiro" na TV. Choveu canivete justamente no casamento da filha do diretor da emissora.',
  choices: [
    { t: 'Assumir o erro ao vivo', fx: () => { perf(2); B.stat('karma', 2); return 'Você pediu desculpas ao vivo, com um guarda-chuva na mão. O público achou fofo. O diretor, nem tanto.'; } },
    { t: 'Culpar uma "frente fria rebelde"', fx: () => { if (B.chance(0.5)) { B.fame(1); return '"Frente fria rebelde" virou expressão nacional. Agora tudo que dá errado no país é culpa dela.'; } perf(-4); return { t: 'Um colega mostrou o radar: não tinha frente fria nenhuma. Só você mesmo.', c: 'bad' }; } }
  ] });

B.ev({ id: 'wk_nv_chaveiro', min: 18, max: 75, p: PC, cond: isJob('chaveiro'), icon: '🔑', dx: 'O chamado das 3h', title: 'Chamado das 3h',
  text: 'Três da manhã. Um homem enrolado numa toalha está trancado do lado de fora do apartamento. Ele saiu "só pra pegar o jornal".',
  choices: [
    { t: () => `Cobrar a taxa de madrugada (${R$(P(300))})`, fx: () => { const v = P(300); B.money(v); return `Você abriu em 40 segundos e cobrou ${R$(v)}. Ele pagou com um Pix de toalha e tudo.`; } },
    { t: 'Fazer um preço camarada', fx: () => { const v = P(100); B.money(v); B.stat('karma', 3); return `Você cobrou só ${R$(v)} e ganhou um cliente pra vida toda. Ele nunca mais vai buscar jornal sem a chave.`; } }
  ] });

B.ev({ id: 'wk_nv_barista', min: 14, max: 40, p: PC, cond: isJob('barista'), icon: '☕', title: 'O pedido impossível',
  text: 'Um cliente pediu: "latte de aveia, sem lactose, descafeinado, meio a meio, com caramelo sem açúcar e espuma morna, mas não muito." E ainda soletrou o nome errado.',
  choices: [
    { t: 'Preparar com perfeição', fx: () => { if (B.chance(0.55)) { perf(5); return { t: 'Ele provou, fechou os olhos e disse "é isso". Você nem sabe o que fez, mas faria de novo.', c: 'good' }; } perf(-2); return 'Ele provou e disse que a espuma estava "morna demais, mas não muito". Você ainda não entendeu.'; } },
    { t: 'Fazer um café coado e chamar de "especial da casa"', sub: 'malandragem', fx: () => { B.stat('hap', 3); B.stat('karma', -1); return 'Ele achou o "especial da casa" maravilhoso e postou foto. Era café coado. Sempre é.'; } }
  ] });

B.ev({ id: 'wk_nv_arqueologo', min: 24, max: 80, p: PC, cond: isJob('arqueologo'), icon: '🏺', title: 'Grande descoberta?',
  text: 'Na escavação, sua equipe encontrou um artefato retangular, preto, com uma tela rachada. A imprensa já está a caminho.',
  choices: [
    { t: 'Anunciar com cautela', fx: () => { perf(3); B.stat('int', 1); return 'Você analisou com calma: era um celular antigo, de tecla. Seu relatório "Hábitos de comunicação do início do século" virou artigo.'; } },
    { t: 'Convocar uma coletiva histórica', sub: 'arriscado', fx: () => { if (B.chance(0.2)) { B.fame(3); perf(8); return { t: 'Embaixo do celular havia uma ânfora de verdade, de mil anos! Sorte de iniciante, glória de veterano.', c: 'good' }; } perf(-5); B.fame(1); return { t: `Era só um celular antigo. A manchete do dia seguinte: "${B.g('Arqueólogo', 'Arqueóloga')} descobre o Bobofone 2010".`, c: 'bad' }; } }
  ] });

const NOVAS_AUTO = {
  degustador_salgados: ['Você provou 140 coxinhas hoje. Aprovou 3, reprovou 136 e uma ainda está em análise no seu estômago.', 'O laudo do dia: "pastel de vento com vento demais".'],
  provador_colchao: ['Você testou 12 colchões hoje. Dormiu em 11. O 12º tinha uma mola rebelde.', 'Seu relatório técnico sobre o colchão novo: "zzzzz". Aprovado pela diretoria.'],
  testador_toboagua: ['Você desceu o toboágua novo 37 vezes. Seu cabelo ainda não voltou ao lugar.', 'O toboágua novo foi aprovado depois que você saiu dele girando e gritando de alegria.'],
  bibliotecario: ['Você fez "shhh" 48 vezes hoje. Recorde pessoal.', 'Alguém devolveu um livro com 12 anos de atraso e uma fatia de presunto como marcador.'],
  ascensorista: ['Você subiu e desceu 412 vezes hoje. Conhece a vida de todo o prédio pelo andar que cada um aperta.', 'Um senhor contou a história da vida dele entre o térreo e o 18º. Faltou o final. Amanhã tem mais.'],
  manicure: ['A cliente pediu "nude, mas não esse nude, o outro nude". Você abriu 14 vidrinhos de esmalte até acertar.', 'Você fez a unha de uma noiva tremendo de nervoso. A do dedo anelar ficou perfeita, que é o que importa.']
};
B.ev({ id: 'wk_nv_rotina', min: 14, max: 80, p: PCA, once: false, cond: G => !!G.job && !!NOVAS_AUTO[G.job.id], icon: '🧰',
  fx: G => B.pick(NOVAS_AUTO[G.job.id]) });

// ======================================================================
// B) AÇÕES EXTRAS DE TRABALHO (menu Carreira)
// ======================================================================
const st = () => B.G.wk || (B.G.wk = {});
const hoAtivo = G => !!(G.job && G.wk && G.wk.ho === G.job.id);

// home office: pequeno bônus anual de felicidade; some ao trocar de emprego
B.on('year', G => {
  const w = G.wk; if (!w || !w.ho) return;
  if (!G.job || G.job.id !== w.ho || G.prison) { w.ho = null; return; }
  B.stat('hap', 1);
  if (B.chance(0.4)) perf(B.rand(-2, 3));
}, 45);

const PROJETOS = {
  'Saúde': ['o novo protocolo do pronto-socorro', 'a campanha de vacinação do bairro', 'a informatização dos prontuários'],
  'Educação': ['a feira de ciências da escola', 'o novo plano pedagógico', 'a gincana anual (e o caos que vem junto)'],
  'Gastronomia': ['o novo cardápio de verão', 'o festival de feijoada da casa', 'a reorganização da cozinha'],
  'Tecnologia': ['a migração do sistema antigo', 'o aplicativo novo da empresa', 'a mudança para a nuvem'],
  'Comércio': ['a liquidação de fim de ano', 'a reforma da vitrine', 'o programa de fidelidade'],
  'Construção': ['a obra do galpão novo', 'a reforma da fachada', 'o mutirão do condomínio'],
  'Segurança': ['a operação especial do mês', 'o novo plano de rondas', 'o treinamento da equipe nova']
};
const PROJ_GEN = ['a reorganização do almoxarifado', 'o lançamento do produto novo', 'a festa de 30 anos da firma', 'o "Projeto Fênix" (ninguém sabe direito o que é)', 'a implantação do sistema novo'];

const liderar = () => {
  const G = B.G, j = G.job; if (!j) return null;
  if (!B.limit('wk_projeto', 1)) return { t: 'Você já está liderando coisa demais este ano. Respira.', icon: '🙋' };
  const nome = B.pick(PROJETOS[cat(G)] || PROJ_GEN);
  let p = 0.38 + (B.me().int - 50) / 200 + (perfOf() - 50) / 200;
  if (B.trait('esforcado')) p += 0.1; if (B.trait('genio')) p += 0.08; if (B.trait('carismatico')) p += 0.05; if (B.trait('preguicoso')) p -= 0.15;
  p = sorte(p);
  const r = Math.random();
  if (r < p) {
    perf(B.rand(10, 16)); bondChefe(6); B.stat('hap', 5);
    const bonus = Math.max(P(500), Math.round(sal() * B.randf(0.03, 0.08))); B.money(bonus);
    const d = def(G); if (d && j.lvl < d.ladder.length - 1) j.yrsLvl = (j.yrsLvl || 0) + 1;
    return { t: `Você liderou ${nome} e foi um sucesso! Ganhou elogio público, um bônus de ${R$(bonus)} e pontos com a chefia.`, icon: '🚀', c: 'good' };
  }
  if (r < p + 0.2) { perf(2); B.stat('hap', -1); return { t: `Você liderou ${nome}, mas o projeto foi "engavetado para reavaliação". Pelo menos ficou bonito no currículo.`, icon: '🗄️' }; }
  perf(-B.rand(6, 12)); bondChefe(-4); B.stat('hap', -5); B.stat('hea', -2);
  return { t: `Você liderou ${nome} e deu tudo errado: prazo estourado, planilha corrompida e uma reunião de "lições aprendidas" com você no centro.`, icon: '🔥', c: 'bad' };
};

const CURSOS = [
  () => 'Você fez o curso "Planilhas Avançadas para Quem Ainda Usa a Calculadora do Celular". Aprendeu PROCV. Sua vida mudou.',
  () => 'Você fez um curso de comunicação não violenta. Agora xinga o trânsito com muito mais empatia.',
  () => 'Curso de liderança concluído! Você aprendeu sete tipos de feedback e já usou três no grupo da família.',
  () => { B.skill('ingles', 3); return 'Você fez o curso de inglês da empresa. Já consegue dizer "I have a meeting" com confiança.'; }
];
const curso = () => {
  const G = B.G; if (!G.job) return null;
  if (!B.limit('wk_curso', 1)) return { t: 'Um curso por ano já está ótimo. Seu cérebro pediu férias.', icon: '🎓' };
  if (B.chance(0.25)) { perf(1); B.stat('hap', -2); return { t: 'O curso era uma palestra de oito horas sobre "abraçar a mudança". Você abraçou a cadeira e cochilou. Pelo menos ganhou certificado.', icon: '😴' }; }
  B.stat('int', B.rand(1, 3)); perf(B.rand(3, 6)); B.stat('hap', -1);
  const d = def(G); if (d && d.skill) B.skill(d.skill, B.rand(2, 4));
  return { t: B.pick(CURSOS)(), icon: '🎓', c: 'good' };
};

const atestado = () => {
  const G = B.G; if (!G.job) return null;
  if (!B.limit('wk_atestado', 1)) return { t: 'Dois atestados no mesmo ano? O RH já está de olho em você.', icon: '🧐' };
  const w = st();
  let risco = 0.15 + (w.atest === G.year - 1 ? 0.15 : 0) + (G.social ? 0.05 : 0) - (B.trait('malandro') ? 0.07 : 0);
  w.atest = G.year;
  if (B.chance(risco)) {
    const k = chf();
    perf(-B.rand(8, 14)); bondChefe(-8); B.stat('karma', -1);
    if (!concurso(G) && perfOf() < 20 && B.chance(0.4)) { demitir(); B.stat('hap', -8); return { t: 'Você pegou atestado de "dor nas costas", mas apareceu no fundo da live de um pagode. Foi a gota d\'água: justa causa.', icon: '📸', c: 'bad' }; }
    const ch = `${B.cap(k.o)} chefe`, f = G.country === 'BR' && B.sys.cidades && B.sys.cidades.ficha && B.sys.cidades.ficha[G.city], mar = !!(f && f.lt);
    return { t: B.freshPick('wk_atest_foto', [
      `Você pegou atestado de "virose", mas postaram uma foto sua jogando futevôlei ${mar ? 'na praia' : 'na quadra de areia do clube'}. ${ch} curtiu a foto. Depois te chamou na sala.`,
      `Você pegou atestado de "virose" e foi a um churrasco. Na foto do grupo, você aparece de avental, abanando a carne. ${ch} comentou “bom apetite” e te chamou na sala.`,
      `Você estava de atestado quando uma rádio sorteou um liquidificador ao vivo. Quem ganhou foi você, com nome, sobrenome e barulho de piscina no fundo. ${ch} estava ouvindo.`,
      `Você pegou atestado de "dor na coluna". Na mesma tarde, uma vizinha postou um agradecimento por você ter subido a geladeira dela pela escada. ${ch} segue a vizinha.`
    ]), icon: '📸', c: 'bad' };
  }
  B.stat('hap', B.rand(3, 6)); B.stat('hea', B.rand(2, 4));
  return { t: B.pick(['Atestado na mão, você passou o dia de pijama vendo novela. Recuperação milagrosa às 18h.', 'Você dormiu até meio-dia pela primeira vez em anos. O corpo agradeceu; a consciência, só um pouquinho.', 'Um dia inteiro de canja, sofá e cobertor. A melhor "virose" da sua vida.']), icon: '🤒', c: 'good' };
};

const pedirHO = () => {
  const G = B.G; if (!G.job) return null;
  if (hoAtivo(G)) return { t: 'Você já trabalha de casa. Seu maior deslocamento do dia é até a geladeira.', icon: '🏠' };
  if (!B.limit('wk_ho', 1)) return { t: 'Você já pediu home office este ano. A resposta continua sendo "vamos ver".', icon: '🏢' };
  const k = chf();
  let p = 0.35 + (perfOf() - 50) / 100 + (k.p ? ((k.p.bond ?? 50) - 50) / 200 : 0);
  if (cat(G) === 'Tecnologia') p += 0.2; if (concurso(G)) p -= 0.1;
  if (B.chance(B.clamp(p, 0.05, 0.9))) {
    st().ho = G.job.id; B.stat('hap', 4);
    return { t: 'Home office aprovado! Adeus, trânsito; olá, reunião de pantufa. (Lembre-se: a câmera vê da cintura pra cima.)', icon: '🏠', c: 'good', keep: true };
  }
  perf(-1);
  return { t: `"Aqui a gente valoriza o olho no olho", disse ${k.o} chefe, por videochamada, de casa.`, icon: '🏢', c: 'bad' };
};

B.addMenu('career', { id: 'wk_acoes', order: 30, min: 14, top: true,
  cond: G => firma(G),
  item: G => {
    const out = [{ h: 'Mais na firma' }];
    out.push({ icon: '🙋', t: 'Pedir para liderar um projeto', s: B.used('wk_projeto') ? 'Já está liderando um este ano' : 'Risco e recompensa no desempenho', fn: () => B.ui.act(liderar) });
    out.push({ icon: '🎓', t: 'Fazer curso da empresa', s: B.used('wk_curso') ? 'Já fez um este ano' : 'Desempenho e inteligência ↑', fn: () => B.ui.act(curso) });
    out.push({ icon: '🤒', t: 'Pedir atestado', s: B.used('wk_atestado') ? 'Já usou este ano' : 'Um dia de folga… se ninguém descobrir', fn: () => B.ui.act(atestado) });
    if (office(G) || hoAtivo(G)) out.push(hoAtivo(G)
      ? { icon: '🏠', t: 'Home office', s: 'Ativo · pantufa liberada', r: '✅', fn: () => B.ui.act(pedirHO) }
      : { icon: '💼', t: 'Pedir home office', s: B.used('wk_ho') ? 'Já pediu este ano' : 'Trabalhar de casa (felicidade ↑)', fn: () => B.ui.act(pedirHO) });
    return out;
  } });
})();
