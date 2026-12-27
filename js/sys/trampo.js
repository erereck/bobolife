/* BoboLife — trabalho com gente: chefe e colegas com nome e personalidade enquanto você está na mesma firma (prefixo tp_, estado G.tp) */
'use strict';
(function () {
const B = window.B;
const P = x => B.price(x);
const R$ = x => B.fmt(x);

// autônomos, bicos e informais: sem chefe de verdade, sem colegas de firma (mesma lista do work.js)
const INFORMAL = new Set(['camelo', 'ambulante_praia', 'catador', 'motorista_app', 'feirante', 'vendedor_brigadeiro', 'panfleteiro', 'pescador', 'diarista', 'lavador_carro', 'passeador_caes', 'baba', 'professor_particular', 'recreador_festa', 'entregador_bike',
  'pipoqueiro', 'lugar_na_fila', 'dj_festa', 'chaveiro', 'adestrador', 'organizador', 'detetive_particular', 'prof_dancinha', 'locutor_carro_som',
  'pedreiro', 'pintor', 'tatuador', 'fotografo', 'personal_trainer', 'modelo', 'duble_corpo']);

// estado do pacote: G.tp, criado na hora e completado campo a campo (saves antigos e parciais funcionam)
const TP = G => {
  const t = G.tp || (G.tp = { stamp: null, firma: false });
  if (!Array.isArray(t.cast)) t.cast = [];
  if (!Array.isArray(t.bosses)) t.bosses = [];
  if (!Array.isArray(t.ex)) t.ex = [];
  if (t.rvY == null) t.rvY = -9;
  if (t.boost == null) t.boost = -9;
  return t;
};

// emprego "de firma": tem chefe, colegas e RH. Militar, concursado, informal, carreira especial (famoso), político e jogador ficam de fora
const cargoOk = G => {
  const j = G.job; if (!j || j.custom || INFORMAL.has(j.id) || /^ml_/.test(j.id)) return false;
  const d = B.jobDef(j.id); if (!d || d.concurso) return false;
  const c = G.career || {};
  return !(c.special || (c.pol && c.pol.office) || (c.fb && c.fb.stage === 'pro'));
};
const firma = G => !!G && !!G.job && !G.dead && !G.royal && !G.prison && !B.away() && G.me.age >= 18 && cargoOk(G);
const stampOf = G => (G.job ? G.job.id + '#' + ((G.jobsHad || []).length) : null);
const br = G => (G || B.G).country === 'BR';

// ---------- gênero ----------
const oChefe = (b, cap) => { const s = B.gp(b, 'o chefe', 'a chefe'); return cap ? B.cap(s) : s; };
const doChefe = b => B.gp(b, 'do chefe', 'da chefe');
const ele = (p, cap) => { const s = B.gp(p, 'ele', 'ela'); return cap ? B.cap(s) : s; };
const dele = p => B.gp(p, 'dele', 'dela');
const oa = p => B.gp(p, 'o', 'a');
const nome = p => (p ? B.first(p) : 'alguém');
const low = s => (s ? String(s)[0].toLowerCase() + String(s).slice(1) : '');
const listaNomes = a => (a.length > 1 ? a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1] : (a[0] || ''));

// ---------- quem é quem ----------
const chefeOf = () => B.npcs('chefe')[0] || null;
// colegas do emprego atual: ainda colegas, ou que viraram amigos e continuam na firma (aposentado e desempregado já saíram)
const ativo = p => !!p.job && !/^(Aposentad|Desempregad)/.test(p.job);
const elenco = G => TP(G).cast.map(id => B.npc(id)).filter(p => p && p.alive && ativo(p) && (p.rel === 'colega' || p.rel === 'amigo' || p.rel === 'melhoramigo'));
const porK = (G, k) => elenco(G).filter(p => p.tpK === k);
const rivalOf = G => porK(G, 'rival').find(p => p.rel === 'colega') || null;
const fofOf = G => porK(G, 'fofoqueiro')[0] || null;
const TRACO = {
  gentebom: () => 'Gente boa · divide até a sobremesa',
  fofoqueiro: p => `${B.gp(p, 'Fofoqueiro', 'Fofoqueira')} · sabe das coisas antes do RH`,
  puxasaco: () => 'Puxa-saco · ri de todas as piadas da chefia',
  rival: () => 'Rival · de olho na mesma vaga que você',
  peixe: () => 'Marmita de peixe · a copa sabe quando é quinta'
};
const tracoTxt = p => ((p.rel === 'amigo' || p.rel === 'melhoramigo') ? `${B.gp(p, 'Amigo', 'Amiga')} de verdade · ` : '') + (TRACO[p.tpK] ? TRACO[p.tpK](p) : 'Colega');
const HUMOR = ['🌩️ Humor: tempestade', '☁️ Humor: nublado', '⛅ Humor: morno', '🌤️ Humor: ensolarado', '☀️ Humor: radiante'];

// cargo cru do degrau atual (o B.jobTitle já vem no gênero do jogador; o colega ganha o gênero dele)
const cargoRaw = G => { const j = G.job, d = j && B.jobDef(j.id); return d ? d.ladder[Math.min(j.lvl, d.ladder.length - 1)][0] : 'Analista'; };
const cargoDe = (p, raw) => (p.g === 'f' ? B.fem(raw) : raw);

// garante um chefe vivo e registra quem já foi chefe (para o reencontro anos depois)
const garantirChefe = (G, avisa) => {
  let b = chefeOf();
  if (!b) {
    b = B.newNpc({ rel: 'chefe', age: B.rand(30, 60), bond: B.rand(40, 60) }); b.job = 'Chefe'; b.yCh = G.year;
    if (avisa) B.log(`A equipe ganhou ${B.gp(b, 'um chefe novo', 'uma chefe nova')}: ${B.name(b)}, que chegou já pedindo "um panorama geral" de tudo.`, '');
  }
  if (b.tpH == null) b.tpH = 0;
  const t = TP(G); if (!t.bosses.includes(b.id)) { t.bosses.push(b.id); t.bosses = t.bosses.slice(-12); }
  return b;
};

const nomeColega = g => B.freshName(g, B.G.country); // nem o seu nome nem o de alguém que você já conhece
const novoColega = k => {
  const G = B.G, g = B.chance(0.5) ? 'm' : 'f';
  const p = B.newNpc({ rel: 'colega', g, first: nomeColega(g), age: B.clamp(B.age() + B.rand(-7, 7), 18, 60), bond: k === 'rival' ? B.rand(28, 42) : B.rand(50, 70) });
  p.job = cargoDe(p, cargoRaw(G));
  p.tpK = k; p.tpRp = B.rand(42, 58); p.tpY = G.year;
  TP(G).cast.push(p.id);
  return p;
};

// elenco novo: 1 ou 2 colegas com personalidade; no máximo um rival por equipe
const elencoNovo = () => {
  const k1 = B.pick(['gentebom', 'gentebom', 'gentebom', 'fofoqueiro', 'puxasaco', 'peixe']);
  const a = novoColega(k1);
  if (!B.chance(0.55)) return [a];
  const k2 = B.chance(0.6) ? 'rival' : B.pick(['gentebom', 'fofoqueiro', 'puxasaco', 'peixe'].filter(k => k !== k1));
  return [a, novoColega(k2)];
};

// o segundo colega da equipe se apresenta pelo traço
const SEGUNDO = {
  rival: p => `${nome(p)} te cumprimentou com um aperto de mão firme demais e perguntou "quanto tempo de casa?" antes do seu nome.`,
  fofoqueiro: p => `${nome(p)} já sabia o seu nome, a sua idade e o seu signo antes do almoço.`,
  puxasaco: p => `${nome(p)} avisou que a chefia gosta de café sem açúcar "e de gente que chega antes".`,
  peixe: p => `${nome(p)} avisou, com orgulho, que quinta-feira é dia de sardinha no micro-ondas.`,
  gentebom: p => `${nome(p)} dividiu com você a senha do wi-fi e o segredo da cadeira que não range.`
};
const entrada = (G, defer) => {
  const t = TP(G);
  garantirChefe(G);
  t.firma = true;
  const c = elencoNovo(), a = c[0], b2 = c[1];
  const novo = !(G.job && G.job.yrs > 0);
  let txt = novo
    ? B.noLugar(B.freshPick('tp_entrada', [`No primeiro dia, ${nome(a)} te mostrou onde fica o café e o jeito certo de usar a impressora. Vocês ainda não sabem, mas vão se ver muito.`, `No primeiro dia, ${nome(a)} já te apresentou ao grupo do almoço. Você entrou sem saber que existia um grupo.`, `${nome(a)} sentou do seu lado e explicou a firma com um desenho no guardanapo. O organograma ficou parecido com uma briga.`]))
    : `Na sua equipe, quem segura as pontas é ${nome(a)}, que sabe onde fica cada pasta e cada fofoca.`;
  if (b2 && SEGUNDO[b2.tpK]) txt += ' ' + SEGUNDO[b2.tpK](b2);
  if (!defer) B.log(txt, '');
  return txt;
};

const saida = G => {
  const t = TP(G), nomes = [], amigos = [];
  t.cast.forEach(id => {
    const p = B.npc(id); if (!p || !p.alive || p.rel !== 'colega') return;
    t.ex.push({ id, k: p.tpK || '', y: G.year });
    if (p.tpK === 'gentebom' && p.bond >= 70) { p.rel = 'amigo'; amigos.push(p); } else { p.rel = 'conhecido'; nomes.push(B.first(p)); }
  });
  // colegas avulsos do emprego (cafezinho, eventos da firma) também ficam para trás
  B.npcs('colega').forEach(p => { if (p.age >= 18) p.rel = 'conhecido'; });
  t.ex = t.ex.slice(-8);
  t.cast = []; t.firma = false; t.saiuY = G.year;
  if (nomes.length === 1) B.log(B.freshPick('tp_saida1', [`${nomes[0]} virou ex-colega. O grupo da firma no ZapZap ainda tem vida, mas só para dar parabéns.`, `Sem crachá, ${nomes[0]} ficou só no status: "saudade dessa gente".`, `${nomes[0]} agora é ex-colega. De longe, vocês ainda trocam curtida em foto de almoço.`, `${nomes[0]} virou ex-colega. A última conversa de vocês foi sobre a impressora.`, `${nomes[0]} virou ex-colega e ficou com a sua caneca boa. Você só notou em casa.`, `Agora ${nomes[0]} é ex-colega. No primeiro dia sem crachá, vocês almoçaram na mesma hora, em cantos diferentes da cidade.`, `Sem crachá, ${nomes[0]} e você descobriram que nunca tinham falado de outra coisa que não fosse o chefe. Tentaram. Foi curto.`]), '');
  else if (nomes.length) B.log(B.freshPick('tp_saidaN', [`${listaNomes(nomes)} viraram ex-colegas. O grupo da firma no ZapZap ainda tem vida, mas só para dar parabéns.`, `Sem crachá, ${listaNomes(nomes)} ficaram só no status: "saudade dessa gente".`, `${listaNomes(nomes)} agora são ex-colegas. Vocês ainda curtem as fotos uns dos outros, de longe.`, `${listaNomes(nomes)} viraram ex-colegas. Marcaram um almoço por mês. O primeiro mês ainda não chegou.`, `Agora ${listaNomes(nomes)} são ex-colegas. Você saiu de sete grupos do ZapZap e ficou em um: o das piadas.`, `Sem crachá, ${listaNomes(nomes)} passaram a ter sobrenome na sua agenda.`]), '');
  amigos.forEach(p => B.log(`${nome(p)} não virou ex-colega: virou ${B.gp(p, 'amigo', 'amiga')} sem crachá. O almoço agora é no fim de semana.`, 'good'));
};

// mantém o elenco em dia com o emprego: troca, demissão, contratação, fim da prisão...
const sync = (G, defer) => {
  const t = TP(G), s = stampOf(G);
  if (s !== t.stamp) { if (t.firma) saida(G); t.stamp = s; t.firma = false; }
  if (s && !t.firma && firma(G)) return entrada(G, defer);
  return null;
};

// ======================================================================
// CONTRATAÇÃO E SAÍDA: wrappers em tempo de execução de B.sys.career.hire/quit (o hire já cria o chefe; aqui entram os colegas)
// ======================================================================
const C = B.sys.career;
const hire0 = C.hire;
C.hire = function (d, how) {
  const r = hire0.apply(this, arguments);
  try { const intro = sync(B.G, true); if (intro) { if (r && typeof r.t === 'string') r.t += ' ' + intro; else B.log(intro, ''); } } catch (e) { console.error(e); }
  return r;
};
const quit0 = C.quit;
C.quit = function () {
  const r = quit0.apply(this, arguments);
  try { if (B.G) sync(B.G); } catch (e) { console.error(e); }
  return r;
};

// ======================================================================
// PROMOÇÃO: o rival pode levar a vaga (no máximo a cada 3 anos). Wrapper em tempo de execução, sem mexer no salário
// ======================================================================
const promo0 = C.promote;
C.promote = function (G, d, byTime) {
  const t = G && G.tp, rv = t && t.firma && firma(G) ? rivalOf(G) : null;
  if (!rv || !d || G.year - t.rvY < 3) return promo0.apply(this, arguments);
  const j = G.job;
  const p = 0.22 + Math.max(0, (rv.tpRp || 50) - j.perf) / 120 - (t.ded && G.year - t.ded.y <= 2 ? 0.12 : 0) - (G.year - t.boost <= 1 ? 0.08 : 0);
  if (B.chance(B.clamp(p, 0.05, 0.4))) {
    t.rvY = G.year; rv.tpRp = B.clamp((rv.tpRp || 50) + 6, 0, 100);
    const raw = d.ladder[Math.min(j.lvl + 1, d.ladder.length - 1)][0]; rv.job = cargoDe(rv, raw);
    j.perf = B.clamp(j.perf - 2); B.stat('hap', -4); B.bond(rv, 6);
    const b = chefeOf();
    const txt = B.freshPick('tp_rival_sobe', [
      `${nome(rv)} virou ${low(rv.job)} no seu lugar. ${oChefe(b, true)} disse que "a decisão foi técnica", que é a forma educada de dizer "a gente gostou mais ${dele(rv)}".`,
      `Saiu a promoção, e o nome no e-mail não era o seu: ${nome(rv)} subiu para ${low(rv.job)}. ${oChefe(b, true)} garantiu que você "está muito perto". Faltou dizer de quê.`
    ]);
    if (!B.softPop({ icon: '📉', title: `${nome(rv)} foi promovid${oa(rv)} no seu lugar`, text: txt, choices: [
      { t: 'Dar os parabéns com cara de paisagem', fx: () => { B.stat('hap', -2); return `Você deu os parabéns com o sorriso de quem engoliu um chiclete. ${nome(rv)} agradeceu como se fosse piada sua.`; } },
      { t: 'Reclamar com o RH', sub: 'arriscado', fx: () => { if (B.chance(0.4)) { B.stat('karma', -1); if (B.G.job) B.G.job.perf = B.clamp(B.G.job.perf - 2); return { t: 'O RH abriu um processo de "avaliação de clima". A única pessoa avaliada foi você.', c: 'bad' }; } B.stat('hap', 2); return 'O RH anotou sua reclamação e marcou uma reunião para o ano que vem. Você saiu com um número de protocolo e a certeza de que ele é só seu.'; } },
      { t: 'Aceitar o desafio e estudar mais', fx: () => { if (B.G.job) B.G.job.perf = B.clamp(B.G.job.perf + 4); return { t: 'Você fez um curso on-line de "gestão de pessoas". Agora tem um certificado e um objetivo de vida.', c: 'good' }; } }
    ] })) B.log(txt, 'bad');
    return;
  }
  // você subiu: o rival fica de cara feia
  const r = promo0.apply(this, arguments);
  B.bond(rv, -10); rv.tpRp = B.clamp((rv.tpRp || 50) - 4, 0, 100);
  if (B.chance(0.5)) B.log(B.freshPick('tp_rival_aplaude', [`${nome(rv)} aplaudiu a sua promoção com as duas mãos e uma cara que não combinava com as palmas.`, `${nome(rv)} mandou "parabéns!!!" no grupo da equipe. Muita exclamação e nenhum emoji.`, `${nome(rv)} disse que você "mereceu muito" e passou o resto da semana de óculos escuros, sem sol nenhum.`]), '', { so: 1 });
  return r;
};

// ======================================================================
// ANO: humor do chefe, traços dos colegas, rival, saídas e chegadas
// ======================================================================
const COISAS = G => ['chamou a reunião de "sincronia" sem saber o que era', 'usou o banheiro do andar da diretoria', br(G) ? 'saiu mais cedo "para uma consulta" que era roda de samba' : 'saiu mais cedo "para uma consulta" que era jogo de futebol', 'mandou um meme no grupo errado, e o grupo era da diretoria', 'cochilou na reunião de planejamento e acordou concordando'];

B.on('year', G => {
  if (!G || G.dead) return;
  const t = TP(G);
  sync(G);
  if (!t.firma || !G.job || !firma(G)) return;
  // quem saiu da firma por outros caminhos (eventos, briga, romance) sai do elenco
  t.cast = t.cast.filter(id => { const p = B.npc(id); return p && p.alive && ['colega', 'amigo', 'melhoramigo'].includes(p.rel) && (ativo(p) || (p.rel === 'colega' && p.age >= 65)); });
  const j = G.job, b = garantirChefe(G, true);

  // humor do chefe: anda com o seu desempenho e com o acaso
  let d = j.perf >= 65 ? 1 : (j.perf <= 35 ? -1 : 0);
  if (B.chance(0.4)) d += B.pick([-1, 1]);
  b.tpH = B.clamp((b.tpH || 0) + d, -2, 2);
  t.azedoYrs = b.tpH <= -2 ? (t.azedoYrs || 0) + 1 : 0;
  if (b.tpH <= -2 && B.chance(0.3)) j.perf = B.clamp(j.perf - 1);
  if (b.tpH >= 2 && B.chance(0.3)) { j.perf = B.clamp(j.perf + 1); B.stat('hap', 1); }
  if (b.tpH <= -2 && t.sala !== t.stamp && !(t.salaY && G.year - t.salaY < 12)) { // a mesma sala, no máximo uma vez a cada doze anos
    t.sala = t.stamp; t.salaY = G.year;
    B.softPop({ icon: '🚪', title: `${oChefe(b, true)} te chamou na sala`, text: B.freshPick('tp_sala', [`${oChefe(b, true)} fechou a porta, o que nunca é bom sinal. "Preciso conversar com você. Não é nada grave." ${ele(b, true)} trazia uma pasta vermelha e não abriu.`, `"Senta", disse ${oChefe(b)}. A cadeira era mais baixa que a ${dele(b)}. Na mesa, uma pasta vermelha com o seu nome escrito errado.`, `${oChefe(b, true)} pediu cinco minutos e desligou o celular. Ninguém desliga o celular por coisa boa. A pasta vermelha ficou entre vocês, fechada.`]), choices: [
      { t: 'Pedir feedback sincero', fx: () => { const bb = chefeOf(); if (B.chance(0.5)) { B.bond(bb, 4); if (B.G.job) B.G.job.perf = B.clamp(B.G.job.perf + 3); return { t: B.freshPick('tp_fbom', [`${oChefe(bb, true)} listou três coisas que você faz bem e uma que precisa melhorar. A que precisa melhorar era a primeira da lista, mas veio com carinho.`, `A pasta tinha uma folha só, com um elogio de cliente. ${oChefe(bb, true)} não sabia dar notícia boa e tinha treinado a cara errada.`, `${oChefe(bb, true)} pediu que você chegasse no horário e disse que o resto podia continuar igual. O resto era muita coisa.`]), c: 'good' }; } B.bond(bb, -2); return { t: B.freshPick('tp_fruim', [`${oChefe(bb, true)} listou seus defeitos em tópicos. Eram sete. Você anotou todos com a letra mais bonita que conseguiu.`, `${oChefe(bb, true)} abriu a pasta e leu em voz alta um e-mail seu de março. Lido assim, devagar, era mesmo um e-mail ruim.`, `O feedback sincero durou quarenta minutos e teve gráfico. Você era a linha que descia.`]), c: 'bad' }; } },
      { t: 'Dizer que está tudo ótimo', fx: () => { const bb = chefeOf(); B.bond(bb, 1); return B.freshPick('tp_tudo_otimo', [`${oChefe(bb, true)} aceitou o "tudo ótimo" com um sorriso que não chegou aos olhos. Ficou combinado um café que nunca vai acontecer.`, `${oChefe(bb, true)} disse "então tá bom" e mandou um joinha com cara de despedida.`, `${oChefe(bb, true)} aceitou o "tudo ótimo" e pediu que você mandasse isso por e-mail, com o assunto "tudo ótimo".`]); } },
      { t: 'Oferecer um cafezinho e um elogio', sub: 'diplomacia', fx: () => { const bb = chefeOf(); if (B.chance(0.55 + (B.trait('carismatico') ? 0.15 : 0))) { B.bond(bb, 5); if (bb) bb.tpH = Math.min(2, (bb.tpH || 0) + 1); return { t: `Você elogiou a camisa ${dele(bb)}, e ${ele(bb)} relaxou pela primeira vez no ano. A pasta vermelha foi para a gaveta.`, c: 'good' }; } B.bond(bb, -1); return `Você elogiou a camisa errada. ${oChefe(bb, true)} disse "obrigad${oa(bb)}" e abriu a pasta de novo.`; } }
    ] });
  }

  // puxa-saco: rouba a cena (e às vezes a sua ideia) na frente da chefia
  const ps = porK(G, 'puxasaco')[0];
  if (ps && B.chance((ps.tpN || 0) < 5 ? 0.3 : 0.1)) { // depois de cinco cenas a pessoa já ficou conhecida: aparece bem menos
    ps.tpN = (ps.tpN || 0) + 1;
    if (B.chance(0.4)) { j.perf = B.clamp(j.perf - 1); B.log(!B.mesa(G) ? B.freshPick('tp_ideia_o', [`${nome(ps)} contou para ${oChefe(b)} uma ideia que era sua. ${oChefe(b, true)} adorou. A ideia foi promovida; você, não.`, `Você resolveu o problema na quinta. Na sexta, ${nome(ps)} já contava como “a gente” resolveu, e ${oChefe(b)} só ouviu o “eu”.`, `${nome(ps)} repetiu, mais alto, a frase que você tinha acabado de dizer. ${oChefe(b, true)} elogiou ${B.gp(ps, 'ele', 'ela')}.`]) : B.freshPick('tp_ideia', [`${nome(ps)} apresentou na reunião, com slide e tudo, uma ideia que era sua. ${oChefe(b, true)} adorou. Ninguém lembrou de você, só o slide.`, `Você resolveu o problema na quinta. Na sexta, ${nome(ps)} mandou o e-mail contando como "a gente" resolveu, com ${oChefe(b)} em cópia e você fora dela.`, `${nome(ps)} repetiu na reunião, mais alto, a frase que você tinha acabado de dizer. ${oChefe(b, true)} anotou o nome ${B.gp(ps, 'dele', 'dela')}.`, `${nome(ps)} pediu a sua planilha "só pra dar uma olhada". Ela voltou com outra capa e outra assinatura.`]), 'bad'); }
    else B.log(B.freshPick('tp_puxa', [`${nome(ps)} chamou ${oChefe(b)} de "${B.gp(b, 'visionário', 'visionária')}" no grupo da equipe. ${oChefe(b, true)} respondeu com um joinha de bom humor.`, `${nome(ps)} trouxe bolo caseiro para ${oChefe(b)} num dia que não era aniversário. A equipe comeu o bolo e o orgulho.`, `${nome(ps)} chegou antes ${doChefe(b)} e saiu depois ${doChefe(b)} o ano inteiro. Dizem que ${ele(ps)} mora no almoxarifado.`, `${nome(ps)} riu da piada ${doChefe(b)} antes do final. O final era triste.`, `${nome(ps)} imprimiu o e-mail de parabéns ${doChefe(b)} e pendurou na parede. Era uma resposta automática.`]), '', { e: 1 });
  }

  // fofoqueiro: a fofoca circula pela firma e às vezes chega à sala da chefia
  const f = fofOf(G);
  if (f && B.chance(0.25)) {
    if (B.chance(0.5)) { B.bond(b, -3); B.log(`${nome(f)} contou no cafezinho que você ${B.pick(COISAS(G))}. A história chegou na sala ${doChefe(b)} antes do seu almoço.`, 'bad'); }
    else { B.bond(b, 2); B.log(B.freshPick('tp_fofboa', [`${nome(f)} espalhou pela firma que você segurou a equipe num prazo impossível. Foi exagero, mas ${oChefe(b)} ficou sabendo.`, B.officeJob() ? `${nome(f)} contou para o prédio que você resolveu sozinh${B.o()} o problema do cliente. Você só reiniciou o computador. ${oChefe(b, true)} mandou um joinha.` : `${nome(f)} contou para todo mundo que você consertou sozinh${B.o()} o portão emperrado. Você só empurrou com o pé. ${oChefe(b, true)} mandou um joinha.`, `${nome(f)} espalhou na firma que uma concorrente queria te contratar. Não queria. ${oChefe(b, true)} te tratou bem o mês inteiro.`, B.officeJob() ? `${nome(f)} jurou na copa que você nunca errou um relatório. Você lembrou de quatro e tomou um gole de café.` : `${nome(f)} jurou no almoço que você nunca chegou atrasad${B.o()}. Você lembrou de quatro vezes e mastigou devagar.`]), 'good'); }
  }

  // marmita de peixe: o cheiro é eterno
  const px = porK(G, 'peixe')[0];
  if (px && B.chance((px.tpN || 0) < 3 ? 0.25 : 0.07)) { // depois de três marmitas o andar já se acostumou
    px.tpN = (px.tpN || 0) + 1; B.stat('hap', -1);
    B.log(B.noLugar(B.freshPick('tp_peixe', [`${nome(px)} esquentou sardinha no micro-ondas da copa. O andar inteiro trabalhou de janela aberta até as cinco.`, `O RH colou um aviso na copa: "proibido esquentar peixe". ${nome(px)} leu, concordou e esquentou bacalhau.`, `${nome(px)} trouxe tilápia "bem leve, quase sem cheiro". O elevador discordou por uma semana.`, `${nome(px)} trocou o peixe por ovo cozido. Fizeram uma reunião e pediram o peixe de volta.`, `Alguém escondeu o prato do micro-ondas. ${nome(px)} esquentou o atum no radiador da copiadora. As cópias saíram com cheiro até sexta.`, `${oChefe(b, true)} marcou a reunião semanal para quinta, às 13h, no horário da marmita de ${nome(px)}. Coincidência, segundo a ata.`])), '');
  }

  // gente boa: vira amigo de verdade quando o laço já é forte e a convivência dura
  porK(G, 'gentebom').forEach(p => {
    if (p.rel !== 'colega') return;
    B.bond(p, 2);
    if (p.bond >= 70 && G.year - (p.tpY || G.year) >= 2 && B.chance(0.35)) {
      p.rel = 'amigo'; p.tpY = G.year;
      B.log(`${nome(p)} deixou de ser só colega e virou ${B.gp(p, 'amigo', 'amiga')} de verdade: manda bom-dia, aparece no seu aniversário e leva bolo sem ninguém pedir.`, 'good');
      B.memory(`${nome(p)} virou ${B.gp(p, 'seu amigo', 'sua amiga')} de verdade`, '🤝', p.id);
    }
  });

  // rival: a nota dele sobe e desce; quando passa da sua, fica com cara de promoção
  const rv = rivalOf(G);
  if (rv) {
    rv.tpRp = B.clamp((rv.tpRp || 50) + B.rand(-4, 6), 0, 100);
    B.bond(rv, -1);
    if (rv.tpRp > j.perf + 8 && B.chance(0.3)) { B.stat('hap', -1); B.log(B.freshPick('tp_rival_ano', [`${nome(rv)} começou a falar em "próximo ciclo" no e-mail da equipe. Você sentiu o cheiro de concorrência.`, `${nome(rv)} mudou a foto do perfil para uma de terno, apertando uma mão cortada da foto. É campanha.`, `${nome(rv)} passou a mandar relatório na sexta às 23h, com ${oChefe(b)} em cópia. Você entendeu o recado.`]), 'bad'); }
  }

  // saída de colega: aposentadoria ou outro emprego, com elegância (quem era próximo continua na sua vida)
  t.cast.map(id => B.npc(id)).filter(p => p && p.alive && p.rel === 'colega').forEach(p => {
    const aposenta = p.age >= 65;
    if (!aposenta && !B.chance(0.04)) return;
    t.cast = t.cast.filter(id => id !== p.id); t.ex.push({ id: p.id, k: p.tpK || '', y: G.year }); t.ex = t.ex.slice(-8);
    const amigo = p.tpK !== 'rival' && p.bond >= 65; p.rel = amigo ? 'amigo' : 'conhecido';
    if (aposenta) { p.job = B.gp(p, 'Aposentado', 'Aposentada'); B.log(`${B.freshPick('tp_apos', [`${nome(p)} se aposentou. Ganhou da firma um relógio de parede, um bolo de fubá e jurou nunca mais ${B.officeJob() ? 'abrir uma planilha' : 'acordar com despertador'}.`, `${nome(p)} se aposentou. Na segunda-feira seguinte, apareceu na firma às oito, por hábito, tomou um café e foi embora feliz.`, `Aposentadoria de ${nome(p)}: esvaziaram a gaveta e acharam onze canetas da firma, um chinelo e um vale-lanche vencido.`, B.mesa() ? `${nome(p)} se aposentou e passou a senha do ar-condicionado para você. É o cargo mais importante do andar.` : `${nome(p)} se aposentou e deixou com você a chave do armário do café. É o cargo mais importante do lugar.`])}${amigo ? ' Vocês continuam se falando.' : ''}`, ''); return; }
    if (p.tpK === 'rival') { B.log(B.freshPick('tp_rivalsai', [`${nome(p)} pediu demissão. A promoção agora tem um candidato só. Você não sabe se é alívio ou tédio.`, `${nome(p)} foi para outra empresa. Na despedida, vocês apertaram as mãos com um pouco mais de força que o necessário.`, `${nome(p)} saiu da firma. A mesa em frente ficou vazia, e você se pegou caprichando sem ninguém para irritar.`, `${nome(p)} pediu as contas e deixou um bilhete na sua mesa: “agora vai, hein”. Você ainda não decidiu o tom.`, `${nome(p)} trocou de emprego. Você ganhou a vaga boa do estacionamento e perdeu metade da vontade de chegar cedo.`]), ''); return; }
    B.log(B.freshPick('tp_despedida', [`${nome(p)} saiu da firma com bolo de cenoura, cartão de despedida e um discurso de quatro minutos sobre "novos ciclos". Você ficou com o grampeador de lembrança.`, `Despedida de ${nome(p)}: a firma inteira assinou o cartão e só o estagiário escreveu "boa sorte" sem erro.`, `${nome(p)} foi para outra empresa e mandou um "tudo de bom" no grupo. Até ${oChefe(b)} curtiu.`, `${nome(p)} foi trabalhar em outro lugar e esqueceu uma planta na mesa. A planta ficou com você, e está melhor do que antes.`, `Último dia de ${nome(p)} na firma: teve pão de queijo, foto e um abraço no elevador, que fechou no meio.`, B.officeJob() ? `${nome(p)} saiu da firma. O ramal ainda toca todo dia às dez, e ninguém sabe quem é.` : `${nome(p)} saiu do serviço. O armário continua trancado, e lá dentro alguma coisa faz tique-taque.`]) + (amigo ? ` Vocês prometeram manter contato e, dessa vez, é verdade.` : ''), amigo ? 'good' : '');
  });
  if (!elenco(G).length && B.chance(0.45)) {
    const novo = novoColega(B.pick(['gentebom', 'fofoqueiro', 'peixe', 'puxasaco']));
    B.log(B.freshPick('tp_chegou', [`Chegou ${nome(novo)} para a mesa do lado. Ainda não sabe quem é quem na firma, mas já descobriu onde fica o café.`, `A mesa vazia ganhou dono: ${nome(novo)}, que chegou com uma planta, um porta-retrato e muitas perguntas sobre o ar-condicionado.`, `${nome(novo)} entrou na equipe e, no segundo dia, já tinha apelido. Você ainda não sabe qual.`]), '');
  }

  // chefe azedo por anos: é transferido e chega outra pessoa
  if ((t.azedoYrs || 0) >= 3 && !(G.rv && G.rv.id === b.id) && B.chance(0.3)) {
    const velho = b; velho.rel = 'conhecido';
    const novo = B.newNpc({ rel: 'chefe', age: B.rand(30, 60), bond: B.rand(40, 55) }); novo.job = 'Chefe'; novo.tpH = 0;
    t.bosses.push(novo.id); t.bosses = t.bosses.slice(-12); t.azedoYrs = 0; t.sala = null;
    B.log(B.freshPick('tp_troca', [`${oChefe(velho, true)} foi transferid${oa(velho)} para outra unidade. Chegou ${nome(novo)}, que abriu a primeira reunião dizendo que "a casa agora é nossa". A casa era de outra pessoa até ontem.`, `${oChefe(velho, true)} foi para outra unidade e levou a cadeira boa. No lugar veio ${nome(novo)}, que passou a primeira semana procurando uma cadeira.`, `Trocaram a chefia: saiu ${nome(velho)}, entrou ${nome(novo)}. O bolo de despedida e o de boas-vindas foram o mesmo bolo.`, `${nome(novo)} assumiu a sala que era de ${nome(velho)}. A plaquinha da porta levou quatro meses para concordar.`]), '');
    B.memory(`${nome(novo)} virou ${B.gp(novo, 'seu novo chefe', 'sua nova chefe')}`, '👔', novo.id);
  }
}, 45);

// ======================================================================
// FIM DO ANO: saídas por eventos (demissão no meio do ano) e o amigo secreto da firma
// ======================================================================
B.on('afterYear', G => {
  if (!G || G.dead) return;
  sync(G);
  const t = TP(G);
  if (!t.firma || !firma(G) || t.amigo === t.stamp) return;
  // o evento "Amigo secreto da firma" (adults.js) tem a vez: nada de dois amigos secretos no mesmo ano
  const a0 = G.flags.a_amigo_secreto_cd;
  if (typeof a0 === 'number' && G.year - a0 < 2) return;
  const c = elenco(G);
  if (!c.length || !B.chance(0.3)) return;
  t.amigo = t.stamp;
  const p = B.pick(c), v = P(80);
  if (B.pay(v)) {
    B.bond(p, 6);
    B.log(B.freshPick('tp_amigo_secreto', [`No amigo secreto da firma, você tirou ${nome(p)} e deu uma caneca escrita "a melhor parte do dia" (${R$(v)}, com chocolate). ${nome(p)} não larga a caneca, e você não sabe se é elogio.`, `No amigo secreto da firma, você tirou ${nome(p)}. Gastou ${R$(v)} num kit de café e acertou em cheio: ${ele(p)} ficou de olho cheio e culpou a cebola do salgadinho.`, `Amigo secreto da firma: você tirou ${nome(p)} e fez a descrição mais longa da história ("gosta de café, odeia segunda, tem um coração enorme"). O presente custou ${R$(v)}. A descrição valeu mais.`, `No amigo secreto da firma, você tirou ${nome(p)} e disfarçou tão mal que todo mundo soube em novembro. O presente, de ${R$(v)}, foi uma planta. A planta mora na mesa ${ele(p) === 'ela' ? 'dela' : 'dele'}.`, `Você tirou ${nome(p)} no amigo secreto da firma. Gastou ${R$(v)} num par de meias com abacates, e no dia seguinte ${ele(p)} veio trabalhar de bermuda, para mostrar.`, `Amigo secreto da firma: ${nome(p)} saiu com o seu presente de ${R$(v)}, e você saiu com um porta-retratos, com a foto de outra família ainda dentro.`, `Amigo secreto da firma: você tirou ${nome(p)} e comprou, por ${R$(v)}, um livro que você mesm${B.o()} queria ler. Leu antes, com cuidado, e embrulhou.`, `Amigo secreto da firma: ${nome(p)} adivinhou na primeira dica. Você tinha ensaiado nove. O presente, de ${R$(v)}, foi entregue debaixo de vaia.`, `Você tirou ${nome(p)} no amigo secreto da firma. Gastou ${R$(v)} num guarda-chuva, e choveu no mesmo dia. Nunca um presente foi tão elogiado.`].concat(B.sys.firma ? B.sys.firma.amigo(nome(p), R$(v)) : [])), 'good');
  } else { B.bond(p, 2); B.log(`No amigo secreto da firma, você tirou ${nome(p)}. Sem dinheiro, deu um bombom e um bilhete. ${ele(p, true)} guardou o bilhete no crachá.`, 'good'); }
}, 60);

// ======================================================================
// TELA "GENTE DA FIRMA" (Carreira): quem é quem e o que fazer com a turma (1 vez por ano cada)
// ======================================================================
const almoco = () => {
  const G = B.G, c = elenco(G), b = chefeOf();
  if (!B.limit('tp_almoco', 1)) return { t: 'Você já almoçou com a turma este ano. O restaurante ainda está se recuperando.', icon: '🍱' };
  if (!c.length) { B.stat('hap', 1); return { t: B.freshPick('tp_almoco_vazio', [`Você chamou os colegas para almoçar e ninguém topou. Almoçou sozinh${B.o()}, com marmitex e um pouco de dignidade.`, 'Ninguém topou o almoço. Você foi ao self-service, montou o prato mais bonito da fila e comeu olhando o celular.', 'A turma disse que "hoje não dava" em três mensagens diferentes. Você almoçou no banco da praça, pensando na vida.']), icon: '🍱' }; }
  if (!B.pay(P(40))) return { t: 'Sem dinheiro nem para o self-service. Você comeu o pão do armário e chamou de "jejum estratégico".', icon: '🍞', c: 'bad' };
  const p = B.pick(c);
  B.stat('hap', B.rand(2, 4));
  if (p.tpK === 'gentebom' || p.rel !== 'colega') { B.bond(p, 4); return { t: B.freshPick('tp_almoco_bom', [`${nome(p)} dividiu a sobremesa com você e perguntou como andava a sua vida de verdade. Vocês falaram de tudo, menos de trabalho.`, `${nome(p)} pediu o prato do dia "porque você indicou" e elogiou como se você tivesse cozinhado.`, `Almoço com ${nome(p)}: uma hora de risada, dez minutos de comida e nenhum minuto de ${B.mesa() ? 'planilha' : 'serviço'}.`]), icon: '🍱', c: 'good' }; }
  if (p.tpK === 'fofoqueiro') { B.bond(p, 2); return { t: B.freshPick('tp_almoco_fof', [`${nome(p)} contou, entre um pastel e outro, que a diretoria vai trocar o sistema de ponto. Ninguém perguntou. Você ficou sabendo primeiro.`, `${nome(p)} sussurrou que o gerente de outro setor está fazendo curso de "liderança com o corpo". Você fingiu não ouvir e pediu mais molho.`, `${nome(p)} revelou, no meio da salada, que o café da firma vai ficar mais fraco. A salada, aliás, também estava.`]), icon: '🍱' }; }
  if (p.tpK === 'puxasaco') { B.bond(p, 1); return { t: B.freshPick('tp_almoco_puxa', [`${nome(p)} passou o almoço inteiro falando bem ${doChefe(b)}, que nem estava lá. Você pagou a sua parte e a da paciência.`, `${nome(p)} tirou foto do prato e mandou para ${oChefe(b)} "por engano". Recebeu três corações de volta.`, `${nome(p)} levou uma marmita extra "caso ${oChefe(b)} apareça". Não apareceu. A marmita voltou fria e esperançosa.`]), icon: '🍱' }; }
  if (p.tpK === 'peixe') { B.bond(p, 3); return { t: B.freshPick('tp_almoco_peixe', [`${nome(p)} pediu peixe frito "para variar". Não variou nada, mas a conversa foi ótima.`, `${nome(p)} explicou que leva peixe de casa porque "é a única marmita que ninguém rouba". Faz sentido.`, `No restaurante, ${nome(p)} pediu moqueca e contou a história de cada peixe que já esquentou na copa. Foi um almoço longo.`]), icon: '🐟', c: 'good' }; }
  B.bond(p, -2);
  return { t: B.freshPick('tp_almoco_rival', [`${nome(p)} sentou do outro lado da mesa e comentou a sua última entrega como se fosse prova de recuperação. Você comeu rápido e ficou de olho.`, `${nome(p)} falou da sua promoção "que ainda vem" como quem fala da previsão do tempo, com a sobremesa na mão.`, `${nome(p)} escolheu a mesa mais perto da diretoria e cumprimentou todo mundo, menos você.`]), icon: '🍱', c: 'bad' };
};
const happyHour = () => {
  const G = B.G;
  if (!B.limit('tp_happy', 1)) return { t: 'O happy hour deste ano já passou, e a conta também.', icon: '🍻' };
  if (!B.pay(P(70))) return { t: 'Você pediu água com gás e fingiu que era a mesma coisa. Ninguém percebeu, só o garçom.', icon: '🥤' };
  B.stat('hap', B.rand(3, 6));
  const b = chefeOf(), rv = rivalOf(G), c = elenco(G), p = c.length ? B.pick(c) : null;
  const r = Math.random();
  if (r < 0.3 && b) {
    if ((b.tpH || 0) >= 0) { B.bond(b, 4); return { t: B.freshPick('tp_hh_chefe_bom', [`${oChefe(b, true)} apareceu, pagou a primeira rodada e falou de futebol por vinte minutos. Por uma noite, foi ${B.gp(b, 'o chefe mais simpático', 'a chefe mais simpática')} do mundo.`, `${oChefe(b, true)} chegou de surpresa, cantou o refrão errado e fez todo mundo rir. Na segunda-feira, voltou a ser chefe.`, `${oChefe(b, true)} brindou "à equipe" e, pela primeira vez, falou o seu nome na frase.`]), icon: '🍻', c: 'good' }; }
    B.bond(b, -2); return { t: B.freshPick('tp_hh_chefe_ruim', [`${oChefe(b, true)} apareceu, olhou o celular e foi embora sem tirar o casaco. Ninguém soube dizer se era bom humor.`, `${oChefe(b, true)} passou pelo bar, viu a equipe e disse "ótimo, ótimo" antes de ir embora. Ninguém entendeu se era elogio.`]), icon: '🍻' };
  }
  if (r < 0.55 && rv) { B.bond(rv, -2); return { t: B.freshPick('tp_hh_rival', [`${nome(rv)} pegou o microfone do karaokê e cantou uma música sobre "o próximo ciclo". Ninguém entendeu se era indireta.`, `${nome(rv)} fez um discurso sobre "metas" no meio do karaokê e olhou para você no refrão. Todo mundo entendeu que era indireta.`, `${nome(rv)} dedicou uma balada de três minutos "a quem chegou depois". Você sabe quem chegou depois.`]), icon: '🎤', c: 'bad' }; }
  if (p) { B.bond(p, 3); return { t: B.freshPick('tp_hh_colega', [`${nome(p)} te contou o que realmente acha da firma depois da terceira rodada. Você prometeu não contar a ninguém. Está contando agora, para o diário.`, `${nome(p)} descobriu que vocês torcem para o mesmo time e passou a noite te chamando de "irmandade". Amanhã ninguém lembra.`, `Você e ${nome(p)} fecharam o bar dividindo uma porção de batata e teorias sobre quem rouba o iogurte da geladeira.`]), icon: '🍻', c: 'good' }; }
  return { t: 'Você cantou no karaokê, a firma inteira fingiu que gostou e o garçom pediu desculpas em nome do volume.', icon: '🎤' };
};
const falarChefe = () => {
  const G = B.G, b = chefeOf(), j = G.job;
  if (!b || !j) return { t: 'Você foi falar com a chefia e não achou ninguém. Estava todo mundo numa reunião sobre reuniões.', icon: '👔' };
  if (!B.limit('tp_futuro', 1)) return { t: `Você já falou sobre o futuro este ano. A resposta ${doChefe(b)} continua a mesma: "a gente vê".`, icon: '👔' };
  const h = b.tpH || 0;
  if (h >= 1 && B.chance(0.7)) { j.perf = B.clamp(j.perf + 3); B.bond(b, 3); TP(G).boost = G.year; return { t: B.freshPick('tp_futuro_bom', [`${oChefe(b, true)} disse: "Você tem potencial. Vou colocar seu nome no radar do RH." Você saiu com o radar e um pouco de medo.`, `${oChefe(b, true)} desenhou num guardanapo o seu "plano de carreira". Era uma escada. Você está no segundo degrau, e ${ele(b)} jura que tem mais.`, `${oChefe(b, true)} disse que você é "a pessoa certa para o próximo desafio". Você saiu feliz e só depois lembrou de perguntar qual desafio.`]), icon: '👔', c: 'good' }; }
  if (h <= -1 && B.chance(0.7)) { B.bond(b, -2); j.perf = B.clamp(j.perf - 1); return { t: B.freshPick('tp_futuro_ruim', [`${oChefe(b, true)} deu uma risadinha e disse que o futuro é "a gente vê". A gente nunca vê.`, `${oChefe(b, true)} disse que "carreira é uma maratona" e saiu antes de você chegar na linha de largada.`, `${oChefe(b, true)} pediu para "deixar essa conversa para o próximo ciclo". O próximo ciclo ainda não tem data.`]), icon: '👔', c: 'bad' }; }
  if (B.chance(0.6)) { j.perf = B.clamp(j.perf + 1); return { t: B.freshPick('tp_futuro_caderno', [`${oChefe(b, true)} prometeu "pensar no assunto" e anotou seu nome num caderninho. Ninguém sabe o que tem no caderninho.`, `${oChefe(b, true)} anotou seu nome num post-it amarelo e colou no monitor. O post-it continua lá.`]), icon: '📓' }; }
  B.stat('hap', -1);
  return { t: `${oChefe(b, true)} falou de carreira por vinte minutos, todos sobre a carreira ${dele(b)}.`, icon: '👔' };
};
const dedurar = () => {
  const G = B.G, rv = rivalOf(G), b = chefeOf(), j = G.job, t = TP(G);
  if (!rv || !j) return { t: 'Você não tem rival na firma. Ainda.', icon: '🕵️' };
  if (!B.limit('tp_dedurar', 1)) return { t: `Você já dedurou alguém este ano. Está virando hábito, e não é dos bons.`, icon: '🕵️' };
  const p = 0.5 + (B.trait('malandro') ? 0.1 : 0) - (B.trait('bondoso') ? 0.15 : 0) - (t.azedoYrs || 0) * 0.02;
  if (B.chance(p)) {
    t.ded = { id: rv.id, y: G.year }; B.bond(b, 4); j.perf = B.clamp(j.perf + 3); B.stat('karma', -3); B.bond(rv, -12); rv.tpRp = B.clamp((rv.tpRp || 50) - 6, 0, 100);
    return { t: B.freshPick('tp_dedo_ok', [`Você mandou um e-mail "anônimo" para ${oChefe(b)} com a lista de lanches que ${nome(rv)} pede no horário de expediente. Era tudo verdade, inclusive o cafezinho de ${R$(P(14))} no cartão da firma.`, `Você comentou, "sem querer", na frente ${doChefe(b)}, que ${nome(rv)} sai às 16h toda sexta. ${oChefe(b, true)} começou a passar na mesa ${dele(rv)} às 16h01.`, `Você mostrou para ${oChefe(b)} o relatório que ${nome(rv)} apresentou como seu. Tinha o seu nome no rodapé. ${nome(rv)} passou a semana olhando para o chão.`]), icon: '🕵️', c: 'good' };
  }
  B.bond(b, -4); j.perf = B.clamp(j.perf - 2); B.stat('karma', -2); B.bond(rv, -6);
  return { t: B.freshPick('tp_dedo_ruim', [`O e-mail "anônimo" saiu com a sua assinatura no rodapé. ${oChefe(b, true)} te chamou para perguntar por que você se preocupa tanto com o lanche dos outros.`, `${oChefe(b, true)} ouviu tudo e respondeu: "E você, o que faz às 16h de sexta?". Você não tinha resposta.`, `${nome(rv)} descobriu quem foi antes ${doChefe(b)}. Agora te dá bom-dia com um sorriso que dá medo.`]), icon: '🙈', c: 'bad' };
};

const viewFirma = () => {
  const G = B.G;
  if (!G || !firma(G)) return { title: 'Gente da firma', items: [{ empty: 'Sem firma, sem crachá e sem fofoca no cafezinho.' }] };
  sync(G);
  const b = chefeOf(), c = elenco(G), rv = rivalOf(G);
  const perfil = p => () => B.ui.push(() => B.sys.people.viewPerson(p.id));
  const items = [];
  if (b) items.push({ h: 'Chefia' }, { av: b, t: B.name(b), s: `Chefe · ${HUMOR[B.clamp((b.tpH || 0) + 2, 0, 4)]}`, go: true, fn: perfil(b) });
  items.push({ h: 'Colegas' });
  if (c.length) items.push(...c.map(p => ({ av: p, t: B.name(p), s: tracoTxt(p), go: true, fn: perfil(p) })));
  else items.push({ empty: 'A mesa do lado está vazia. Silêncio bom, mas sem fofoca.' });
  items.push({ h: 'Com a turma', r: '1x por ano cada' });
  items.push({ icon: '🍱', t: 'Almoçar com os colegas', s: B.used('tp_almoco') ? 'Você já almoçou com a turma este ano' : (c.length ? `Sua parte: ${R$(P(40))}` : 'Ninguém topou ainda'), dis: !!B.used('tp_almoco'), fn: () => B.ui.act(almoco) });
  items.push({ icon: '🍻', t: 'Happy hour da firma', s: B.used('tp_happy') ? 'Você já foi este ano' : `Uma rodada (${R$(P(70))}), um karaokê e uma chefia que pode aparecer`, dis: !!B.used('tp_happy'), fn: () => B.ui.act(happyHour) });
  items.push({ icon: '👔', t: `Falar com ${oChefe(b)} sobre o futuro`, s: B.used('tp_futuro') ? 'Você já falou sobre isso este ano' : 'Carreira, promoção e um pouco de sorte', dis: !!B.used('tp_futuro'), fn: () => B.ui.act(falarChefe) });
  if (rv) items.push({ icon: '🕵️', t: `Dedurar ${B.gp(rv, 'o rival', 'a rival')}`, s: B.used('tp_dedurar') ? 'Você já fez isso este ano' : `Contar ${B.gp(b, 'ao chefe', 'à chefe')} o que ${nome(rv)} apronta no expediente · karma ↓`, dis: !!B.used('tp_dedurar'), fn: () => B.ui.act(dedurar) });
  if (B.sys.firma) items.push({ h: 'O seu canto' }, ...B.sys.firma.itens(G));
  return { title: 'Gente da firma', items };
};

B.addMenu('career', {
  id: 'tp_firma', order: 47, min: 18,
  item: G => {
    // a saída por popup (demissão escolhida num evento) é registrada aqui mesmo, sem esperar o ano seguinte
    sync(G);
    if (!firma(G) || !TP(G).firma) return null;
    const b = chefeOf(), c = elenco(G);
    return [{ h: 'Gente da firma' }, { icon: '👥', t: 'Chefe e colegas', s: [b ? `${B.first(b)} (chefia)` : '', c.map(p => B.first(p)).join(', ')].filter(Boolean).join(' · ') || 'Almoço, happy hour e conversa com a chefia', go: true, fn: () => B.ui.push(viewFirma) }];
  }
});

// ======================================================================
// EVENTOS COM NOME (raros; popups contados no orçamento do pacote)
// ======================================================================
B.ev({ id: 'tp_fofoca_chefe', min: 18, max: 70, p: 0.06, once: false,
  cond: G => !!G.job && firma(G) && TP(G).firma && !!fofOf(G) && !!chefeOf(),
  setup: G => { const f = fofOf(G), b = chefeOf(); return f && b ? { f, b, coisa: B.pick(COISAS(G)) } : null; },
  icon: '☕', title: (G, c) => `A fofoca chegou ${c && c.b ? B.gp(c.b, 'no chefe', 'na chefe') : 'na chefia'}`,
  text: (G, c) => `${nome(c.f)} foi até ${oChefe(c.b)} e contou, com riqueza de detalhes, que você ${c.coisa}. ${ele(c.b, true)} ouviu tudo com cara de quem entendeu metade e vai lembrar da outra metade.`,
  choices: [
    { t: 'Desmentir com calma', fx: (G, c) => { if (B.chance(0.5)) { B.bond(c.b, 4); return { t: `Você explicou que a história era outra. ${oChefe(c.b, true)} agradeceu a clareza. Se acreditou, ninguém sabe.`, c: 'good' }; } B.bond(c.b, -2); return `Você explicou demais. Quando terminou, ${ele(c.b)} já estava pensando em outra coisa.`; } },
    { t: 'Assumir e rir', fx: (G, c) => { B.stat('hap', 3); if (B.chance(0.5 + (B.trait('carismatico') ? 0.2 : 0))) { B.bond(c.b, 3); return { t: `Você assumiu, riu, e ${oChefe(c.b)} riu junto. Virou piada da firma por uma semana, do jeito bom.`, c: 'good' }; } B.bond(c.b, -4); return { t: `${oChefe(c.b, true)} não achou graça. Você descobriu que a firma inteira também não.`, c: 'bad' }; } },
    { t: 'Tirar satisfação com quem contou', sub: 'arriscado', fx: (G, c) => { if (B.chance(0.45)) { B.bond(c.f, -5); B.bond(c.b, 2); return { t: `${nome(c.f)} pediu desculpas em voz baixa, no corredor, ${B.gp(c.f, 'vermelho', 'vermelha')} como um tomate. Pareceu ${B.gp(c.f, 'sincero', 'sincera')}.`, c: 'good' }; } B.bond(c.f, -15); if (c.f.rel === 'colega') { c.f.rel = 'inimigo'; return { t: `${nome(c.f)} disse no corredor, bem alto, que você é "sensível demais para o mercado de trabalho". Agora é ${B.gp(c.f, 'inimigo declarado', 'inimiga declarada')}.`, c: 'bad' }; } return { t: `${nome(c.f)} negou tudo, bem alto, no meio do corredor. O clima azedou.`, c: 'bad' }; } }
  ] });
B.evCap(B.EVENTS.find(e => e.id === 'tp_fofoca_chefe'), { cd: 3 });

const LUGARES = ['na padaria', 'na fila do banco', 'no ponto de ônibus', 'no casamento de um primo', 'no corredor do supermercado', 'na fila da vacina'];
B.ev({ id: 'tp_reencontro_chefe', min: 28, max: 80, p: 0.03, once: false,
  cond: G => !firma(G) && !G.prison && !B.away() && TP(G).bosses.length > 0 && TP(G).saiuY != null && G.year - TP(G).saiuY >= 3,
  setup: G => { const t = TP(G); const ids = t.bosses.filter(id => { const p = B.npc(id); return p && p.alive && p.rel === 'conhecido'; }); if (!ids.length) return null; const p = B.npc(B.pick(ids)); return p ? { p, onde: B.pick(LUGARES) } : null; },
  icon: '🧑‍💼', title: (G, c) => `${c && c.p ? B.gp(c.p, 'O ex-chefe', 'A ex-chefe') : 'A antiga chefia'} apareceu`,
  text: (G, c) => `${B.cap(c.onde)}, você deu de cara com ${B.name(c.p)}, ${B.gp(c.p, 'seu ex-chefe', 'sua ex-chefe')} de anos atrás. ${ele(c.p, true)} te reconheceu na hora e ficou em dúvida entre dar um abraço e pedir o crachá de volta.`,
  choices: [
    { t: 'Dar um abraço', fx: (G, c) => { B.bond(c.p, 6); B.stat('hap', 3); return { t: `Vocês conversaram dez minutos sobre a firma, a crise e o café. ${ele(c.p, true)} disse que você sempre foi ${B.g('o mais organizado', 'a mais organizada')} da equipe. Você acreditou.`, c: 'good' }; } },
    { t: 'Perguntar se tem vaga', cond: (G, c) => B.age() < 63 && c.p.age < 70, fx: (G, c) => { if (B.chance(0.2)) { B.bond(c.p, 4); return { t: `${ele(c.p, true)} disse "manda currículo" com o olhar de quem vai responder lá por ${G.year + B.rand(3, 6)}.`, c: '' }; } return `${ele(c.p, true)} disse "manda currículo" e fez o gesto universal de quem não vai responder.`; } },
    { t: 'Fingir que é outra pessoa', fx: (G, c) => { B.stat('hap', -1); return `Você disse "acho que você me confundiu" com um sotaque inventado na hora. ${ele(c.p, true)} fingiu acreditar. ${B.gpar(c.p, 'Os dois', 'As duas')} sabem a verdade.`; } }
  ] });
B.evCap(B.EVENTS.find(e => e.id === 'tp_reencontro_chefe'), { cd: 4 });

})();
