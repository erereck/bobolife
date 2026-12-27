/* BoboLife — Minha saúde: plano ou SUS, dentista, oculista, check-up e remédio de uso contínuo (prefixo sd_, estado G.sd) */
'use strict';
(function () {
const B = window.B;
const SD = B.sys.saude2 = {};
const UI = () => B.ui;
const HL = () => B.sys.health;
const P = x => B.price(x);
const R$ = v => B.fmt(v);
// "≈ R$ 18.000 de hoje" ao lado de valores nominais, quando a inflação acumulada já pesa
const hj = v => (B.G && (B.G.cpi || 1) >= 1.1 ? ` (≈ ${B.fmtReal(v)} de hoje)` : '');
const fp = (k, arr) => B.freshPick('sd_' + k, arr);
const o = () => B.o();
const g = (m, f) => B.g(m, f);
const cap = s => B.cap(s);
const act = fn => () => UI().act(fn);

// ======================================================================
// estado
// ======================================================================
// G.sd = { v, pp (família tem plano), od (plano odontológico), cop (coparticipação), pY (ano em que assinou o plano),
//   dt (última ida ao dentista), cr (cáries sem tratar 0-3), dp (dentes perdidos), cn (canais), tt (dentes tortos),
//   apR/ap (aparelho recomendado / ano em que pôs, 'ok' ou 'nao'), siR/si (siso), pr (prótese), cl (clareamento),
//   oc (óculos | lente | laser), gr (grau), gy (ano em que o grau mudou), ast (astigmatismo), ol (oculista), pb (vista cansada),
//   ck (check-up), cs (consulta), rm { doença: ano }, fp (Farmácia Popular), fg/lg (diário dos remédios), fq (fila do público) }
const CLS_PP = { pobre: 0.08, media: 0.35, rica: 0.85, milionaria: 0.97 };
const st = (G = B.G) => {
  if (!G) return {};
  let s = G.sd;
  if (!s || typeof s !== 'object') s = G.sd = {};
  if (s.v !== 1) {
    s.v = 1;
    const a = (G.me && G.me.age) || 0;
    if (s.pp == null) s.pp = a < 24 && B.chance(CLS_PP[G.cls] ?? 0.3);
    if (s.tt == null) s.tt = B.chance(0.45);
    s.cr = s.cr || 0; s.dp = s.dp || 0; s.cn = s.cn || 0;
    if (!s.rm || typeof s.rm !== 'object') s.rm = {};
    if (s.fp == null) s.fp = true;
    // save antigo ou vida continuada: ninguém começa com anos de dente sem cuidar
    if (a >= 6 && s.dt == null) s.dt = (G.year || 0) - B.rand(1, 3);
  }
  return s;
};
SD.st = st;

const MEDS = {
  hipertensao: { n: 'remédio de pressão', c: 'pressão alta' },
  diabetes: { n: 'remédio da diabetes', c: 'diabetes' },
  colesterol: { n: 'remédio do colesterol', c: 'colesterol alto' }
};
const fora = (G = B.G) => !G || G.country !== 'BR';
const royal = () => !!(B.sys.royal && B.sys.royal.active && B.sys.royal.active());
const ago = y => { if (y == null) return 'nunca'; const n = B.G.year - y; return n <= 0 ? 'este ano' : n === 1 ? 'ano passado' : `há ${n} anos`; };
const grauTxt = v => { const r = Math.round((v || 0) * 4) / 4; return `${r.toFixed(2).replace('.', ',')} ${r < 2 ? 'grau' : 'graus'}`; };
const nCar = n => ['nenhuma cárie', 'uma cárie', 'duas cáries', 'três cáries'][Math.max(0, Math.min(3, n))];
const planoN = () => (fora() ? 'seguro saúde' : 'plano de saúde');
// quem leva a criança: só quem está presente na vida dela (pai que sumiu não leva)
const leva = () => {
  const ps = B.parents().filter(p => !p.away && !B.outraCasa(p));
  if (ps.length > 1) return { q: 'seus pais', pl: true };
  if (ps.length) return { q: ps[0].rel === 'mae' ? 'sua mãe' : 'seu pai', pl: false };
  const av = B.npcs('avo');
  if (av.length) return { q: av.some(p => p.g === 'f') ? 'sua avó' : 'seu avô', pl: false };
  return { q: null, pl: false };
};
const levou = (l, aonde) => (l.q ? `${cap(l.q)} ${l.pl ? 'te levaram' : 'te levou'} ${aonde}` : `Você foi levad${o()} ${aonde}`);
// menor de idade: quem paga são os pais (health.js); adulto paga do bolso
const paga = c => (!c ? true : HL() && HL().payCare ? HL().payCare(c) : B.pay(c));
const semGrana = c => (B.age() < 18 ? `${cap(B.quemCria('não tem', 'não têm'))} ${R$(c)} para isso agora.` : `Custa ${R$(c)}, e você não tem.`);

// ======================================================================
// plano de saúde: faixas etárias da ANS (a última é aos 59, no máximo 6x a primeira)
// ======================================================================
const FAIXAS = [[18, 250, '0 a 18 anos'], [23, 300, '19 a 23 anos'], [28, 350, '24 a 28 anos'], [33, 400, '29 a 33 anos'], [38, 470, '34 a 38 anos'], [43, 560, '39 a 43 anos'], [48, 650, '44 a 48 anos'], [53, 800, '49 a 53 anos'], [58, 1000, '54 a 58 anos'], [999, 1500, '59 anos ou mais']];
const faixa = a => FAIXAS.find(f => a <= f[0]) || FAIXAS[FAIXAS.length - 1];
SD.planoAno = (a, cop) => Math.round(faixa(a)[1] * 12 * (cop ? 0.7 : 1));
if (HL()) HL().planCost = () => SD.planoAno(B.age(), !!(B.G && B.G.sd && B.G.sd.cop));
const ODONTO = 540;

// ======================================================================
// vida nova e anos
// ======================================================================
B.on('newLife', (G, legacy) => {
  G.sd = null;
  const s = st(G);
  // vida continuada: quem pagava o plano era você, que morreu
  // realeza: quem cuida é o médico da Casa Real
  s.pp = legacy || G.royal ? false : B.chance(CLS_PP[G.cls] ?? 0.3);
}, 60);

// ---------- dentes ----------
const dorTxt = () => fp('dor', [
  'Dor de dente com a farmácia fechada, daquelas que latejam no ritmo do coração.',
  `Você mordeu ${fora() ? 'um caramelo duro' : 'um pé de moleque'} e um dente reclamou com uma dor que subiu até a orelha.`,
  'O dente que você vinha ignorando há meses resolveu se manifestar no meio do almoço de domingo.',
  'Uma dor de dente te fez entender, enfim, por que existem músicas tristes.',
  'Você tomou um gole de água gelada e sentiu um choque que foi do dente até a alma. Uma cárie antiga veio cobrar os juros.',
  'Seu dente resolveu doer na véspera de feriado, como manda a tradição dos dentes.',
  'Você passou a semana mastigando só do lado esquerdo, com muita técnica, até o dente do lado direito vencer.',
  'Um pedaço de dente saiu junto com a torrada. O resto dele não gostou de ficar sozinho e começou a doer.',
  'Você colocou cravo no dente, bochechou água com sal e seguiu todos os conselhos do grupo da família. O dente continuou doendo.',
  'Um dente começou a doer só quando você deitava. Você dormiu duas noites em pé, no sofá, com um travesseiro no ombro.',
  'Você achou que era dor de ouvido. O ouvido foi examinado, elogiado e liberado. Era um dente.',
  'O dente avisou em janeiro, em abril e em agosto. Em setembro, ele parou de avisar e começou a gritar.'
]);
const dor = (G, s, a) => {
  const y = G.year;
  B.stat('hap', -B.rand(2, 4)); B.stat('hea', -B.rand(0, 2));
  s.cr = 0; s.dt = y;
  if (a < 18) {
    const l = leva();
    paga(P(250));
    s.cn += B.chance(0.25) ? 1 : 0;
    return B.log(royal() ? fp('dorry', ['Dor de dente no meio da noite. Acordaram o dentista da Casa Real, a babá e dois guardas. Uma obturação depois, você quis saber se o dente também tinha título.', 'Você apareceu de bochecha inchada na foto oficial. O dentista da Casa Real resolveu em meia hora. A foto já tinha virado selo.', 'Um dente doeu durante o hino. Você chorou, e o povo achou bonito. O dentista da Casa Real tratou a cárie antes do banquete.']) : fp('dorkid', [
      `Dor de dente no meio da noite. ${levou(l, 'ao dentista')} logo cedo; uma obturação depois, você voltou a comer bala. Escondido.`,
      `Bochecha inchada e choro de dente. ${levou(l, 'ao posto')}, e a dentista tratou a cárie com direito a sermão e desenho de bactéria.`,
      `Um dente doeu tanto que você não quis nem sorvete. ${levou(l, 'ao dentista')}, e você saiu de lá com uma obturação e a promessa solene de escovar antes de dormir.`
    ]), 'bad');
  }
  let via;
  if (royal()) via = 'real';
  else if (s.od) via = 'od';
  else if (B.rico(G) || (B.cash() >= P(2500) && B.chance(B.cash() >= P(100000) ? 1 : 0.5))) via = 'part';
  else via = fora() ? 'pub' : 'sus';
  const ext = (via === 'sus' || via === 'pub') && B.chance(0.45);
  if (ext) s.dp = Math.min(28, s.dp + 1); else s.cn++;
  let r;
  if (via === 'real') r = 'O dentista da Casa Real veio ao palácio às pressas, de maleta e mordomo. Nem a dor de dente escapa do protocolo.';
  else if (via === 'od') r = fp('dorod', ['O plano odontológico cobriu o canal. Você pagou só o susto.', 'Canal pelo plano odontológico, em duas sessões. A dor foi embora e a mensalidade, enfim, fez sentido.']);
  else if (via === 'part') { const c = P(1200); B.money(-c); r = fp('dorpart', [`O dentista particular fez o canal em duas sessões. A dor foi embora junto com ${R$(c)}.`, `O dentista particular disse que era canal e disse o preço logo depois da anestesia: ${R$(c)}. Você não sentiu nenhum dos dois.`, `Foram duas tardes de boca aberta e ${R$(c)}. O dentista contou do divórcio e você respondeu com vogais.`, `Canal feito no particular, por ${R$(c)}. Na saída, você ganhou uma escova de brinde e ficou calculando quanto custou a escova.`, B.rico(G) ? `O canal custou ${R$(c)}. O dente parou de doer antes de a nota sair da impressora.` : B.rico(G) ? `O canal custou ${R$(c)}. O dente parou de doer antes de a nota sair da impressora.` : `O canal custou ${R$(c)} parcelado. O dente parou de doer na primeira.`, `Você saiu do dentista particular com meia boca dormindo e ${R$(c)} a menos. Tentou sorrir para a recepcionista e saiu metade.`, `No particular, o canal saiu por ${R$(c)}. A sala tinha música de elevador, e agora você sente um arrepio em elevador.`, `O dentista particular cobrou ${R$(c)} pelo canal e mostrou uma foto do dente ampliada. Você preferia não ter conhecido o dente tão de perto.`]); }
  else if (via === 'sus') r = ext ? fp('dorext', ['No pronto-atendimento do posto, o veredito veio rápido: "esse não tem mais salvação". O dente saiu; ficou uma janelinha no sorriso.', 'A dentista do posto examinou, suspirou e arrancou. Era isso ou mais uma noite em claro. Você ficou com um buraco e a paz.'])
    : fp('dorsus', ['No posto, a dentista aliviou a dor no mesmo dia e te encaminhou pro canal no centro de especialidades do SUS. Levou umas semanas, mas saiu de graça.', 'O posto te encaixou às sete da manhã e o canal saiu no centro de especialidades, em suaves idas. Na última, a dentista já sabia o nome do seu bairro.', 'Pelo SUS, o canal levou um mês entre a fila e a cadeira. O dente ficou, e a senha 48 também, esquecida na carteira.']);
  else r = ext ? fp('dorpubx', ['No atendimento odontológico público da cidade, você apontou para o dente e abriu bem a boca. O dente saiu.', 'O dentista público olhou a radiografia contra a luz da janela e balançou a cabeça. Você voltou para casa com um dente a menos e um folheto.']) : fp('dorpub', ['No atendimento odontológico público da cidade, você apontou para o dente, e resolveram com um canal. Levou uma tarde e meia.', 'O serviço público da cidade marcou o canal para a semana seguinte. Você comeu sopa por sete dias e salvou o dente.', 'Na clínica pública, o canal foi feito por uma estudante e um professor. Ela acertou de primeira, e ele pareceu mais aliviado que você.']);
  B.log(`${dorTxt()} ${r}`, 'bad');
};
const fimAparelho = (G, s, a) => {
  s.ap = 'ok';
  B.stat('look', B.rand(2, 4)); B.stat('hap', 4);
  if (a >= 20) return B.log(`Fim do tratamento ortodôntico: dentes alinhados aos ${a} anos. Nunca é tarde pra sorrir de boca aberta.`, 'good');
  B.log(fp('fimap', [
    'Tirou o aparelho! Você passou a língua nos dentes e sorriu para todas as fotos da semana, inclusive a do crachá.',
    'Fim do aparelho! Os dentes ficaram alinhados como fila de banco antes de abrir. Agora vem a contenção, que você vai perder em menos de um mês.',
    'Depois de dois anos de borrachinha, o aparelho saiu. Primeira refeição livre: uma espiga de milho, de pé, na cozinha.',
    'Aparelho fora! Você sorriu no espelho, estranhou e sorriu de novo. O sorriso agora é oficial.'
  ]), 'good');
};
const visitaKid = (G, s, a) => {
  const n = s.cr, l = leva(), y = G.year;
  s.dt = y; s.cr = 0;
  if (n) paga(P(150 * n));
  const recAp = s.tt && s.ap == null && a >= 10 && a <= 15 && !s.apR;
  if (recAp) s.apR = y;
  let t = '';
  if (royal()) t = n ? fp('kidryc', [`O dentista da Casa Real achou ${nCar(n)}. A notícia chegou à cozinha antes de você, e o doce sumiu do palácio por um mês.`, `${cap(nCar(n))}. O dentista da Casa Real pedia licença antes de cada cutucada. Você negou duas.`, `Dentista no palácio: ${nCar(n)}. Você mordeu o dedo dele, sem querer, e ele agradeceu a honra.`])
    : recAp || B.chance(0.3) ? fp('kidryo', ['O dentista da Casa Real não achou nenhuma cárie e se curvou para os seus dentes.', 'Nenhuma cárie. No relatório, o dentista da Casa Real escreveu “tesouro sem alterações”.', 'Zero cárie na consulta do palácio. Você condecorou o dentista com um adesivo. Ele usa até hoje, do lado de dentro do paletó.']) : '';
  else if (n) t = fp('kidcar', [
    `${cap(nCar(n))}. O dentista contou uma piada com a mão dentro da sua boca e esperou a risada.`,
    `Dentista: ${nCar(n)}. Você apertou o braço da cadeira com tanta força que o dentista elogiou a mão.`,
    `O dentista perguntou se você comia muito doce. Tinha um pirulito no seu bolso. ${cap(nCar(n))}.`,
    `Ida ao dentista com ${l.q || 'a turma do posto'}: ${nCar(n)}. A anestesia deixou metade da sua boca dormindo até a hora da janta.`,
    `${cap(nCar(n))} no raio-X. Você jurou que escovava os dentes todo dia; o dentista mostrou o raio-X de novo.`,
    `Na cadeira do dentista, o motorzinho fez aquele barulho e você descobriu ${n === 1 ? 'uma cárie' : nCar(n)}. Saiu de lá com a boca dormente e o orgulho ferido.`,
    a >= 12 ? `Dentista: ${nCar(n)}, cortesia do refrigerante da cantina. Você prometeu fio dental todo dia. Prometeu.` : `O dentista achou ${nCar(n)} e te deu um pirulito de brinde. Sem açúcar. Você se sentiu ${g('enganado', 'enganada')}.`,
    `${cap(nCar(n))} no dentista. Você perguntou se dava para sentir com o ouvido, porque o ouvido foi o que mais sofreu.`,
    `O dentista achou ${nCar(n)} e mostrou no espelhinho. Você disse que já estava aí quando você chegou.`,
    `Dentista: ${nCar(n)}. Você levantou a mão para avisar que doía, e ele achou que era um tchau.`
  ]);
  else if (recAp || B.chance(0.3)) t = a < 11 ? fp('kidok', [
    'Consulta no dentista sem nenhuma cárie. Você ganhou um adesivo de "sorriso campeão" e um orgulho desproporcional.',
    `Dentista de rotina: zero cárie. ${l.q ? cap(l.q) + (l.pl ? ' comemoraram' : ' comemorou') : 'Você comemorou'} com volta olímpica na sala de espera.`,
    'Dentista: nenhuma cárie. Você pediu para ver os dentes dos outros na tela, para comparar.',
    'O dentista fez a chamada dos seus dentes. Todos presentes, nenhum furado.',
    'Nenhuma cárie. Você contou ao dentista que o segredo era escovar “até a música acabar”. A música tem um minuto.',
    'Dentista sem cárie. Você pediu para subir e descer na cadeira mais uma vez, como prêmio, e ganhou duas.',
    'Nenhuma cárie. O dentista contou os dentes em voz alta, e você contou junto, para fiscalizar.',
    'Dentista: boca aprovada. Você sorriu para todo mundo no ônibus da volta, com os dentes de fora.'
  ]) : fp('teenok', [
    'Dentista de rotina: tudo limpo. Ele elogiou seu fio dental, e você nem sabia que usava direito.',
    'Limpeza no dentista sem nenhuma cárie. Você saiu de lá passando a língua nos dentes como quem estreia tênis novo.',
    'Dentista: nada para arrumar. A consulta durou seis minutos, e a sala de espera, uma hora e vinte.',
    'Dente nenhum reclamou este ano. O dentista fechou a ficha e perguntou se você queria uma bala. Era teste.',
    'Dentista sem cárie. Você tinha passado fio dental pela primeira vez na véspera, e o dentista sabia.',
    'O dentista olhou tudo e disse “pode ir”. Você quase pediu para ele conferir de novo.',
    'Dentista: zero cárie. Ele fez três perguntas com a sua boca aberta e pareceu satisfeito com as respostas.',
    'Nenhuma cárie. Você ganhou uma escova nova, dessas que ficam na gaveta esperando visita.',
    'Revisão no dentista sem novidade. A revista da sala de espera era de seis anos atrás, e você leu até o horóscopo.'
  ]);
  if (recAp && royal()) { s.ap = y; B.setFlag('tn_aparelho', y); t += ' O dentista da Casa Real recomendou aparelho, e lá se foram uns dois anos de borrachinha nas cores da bandeira do reino.'; }
  else if (recAp) {
    const c = P(3500);
    if (paga(c)) { s.ap = y; B.setFlag('tn_aparelho', y); t += ` O dentista recomendou aparelho e ${l.q ? l.q + (l.pl ? ' toparam' : ' topou') : 'a família topou'}: ${R$(c)} por uns dois anos de borrachinha.`; }
    else t += fora() ? ' O dentista também falou em aparelho, mas, por enquanto, não cabe no orçamento da família.' : ' O dentista também falou em aparelho. Não coube no orçamento da família, e a fila da ortodontia do SUS é longa: vocês entraram na lista de espera.';
  }
  if (t) B.log(t.trim());
};
const dentes = (G, s, a) => {
  if (a < 6) return;
  const y = G.year, gap = s.dt == null ? a - 5 : y - s.dt;
  const preso = !!G.prison, longe = B.away();
  // aparelho em andamento
  if (typeof s.ap === 'number' && y - s.ap >= 2 && (y - s.ap >= 3 || B.chance(0.6))) fimAparelho(G, s, a);
  // cárie nova: quanto mais tempo sem dentista, maior a chance
  if (s.cr < 3 && s.pr !== 'dentadura') {
    let p = 0.03 + 0.02 * Math.min(gap, 10) + (a < 14 ? 0.03 : 0);
    if (G.flags.junk) p *= 1.4;
    if (B.trait('saudavel')) p *= 0.7;
    if (B.chance(p)) s.cr++;
  }
  // criança: os pais levam ao dentista de tempos em tempos
  if (a < 18 && !preso && !longe && gap >= 1) {
    const l = leva();
    if (B.chance((l.q ? 0.28 : 0.12) + (s.pp ? 0.1 : 0) + (gap >= 3 ? 0.1 : 0))) return visitaKid(G, s, a);
  }
  // perda de dentes com a idade (o descuido acumula)
  if (a >= 45 && s.pr !== 'dentadura' && s.dp < 28 && B.chance((a >= 65 ? 0.05 : 0.02) + (gap >= 5 ? 0.04 : 0) + s.cr * 0.02)) s.dp++;
  // dor de dente: só com cárie sem tratar
  if (s.cr >= 1 && !preso && !longe && B.chance(0.05 * s.cr + (gap >= 5 ? 0.03 : 0))) return dor(G, s, a);
  // velhice sem prótese: o posto (ou a família) resolve
  if (a >= 65 && s.dp >= 12 && !s.pr && !preso && !longe && B.chance(0.12)) {
    s.pr = 'dentadura';
    if (royal()) { s.pr = 'implante'; return B.log('Faltavam tantos dentes que o dentista da Casa Real pôs implantes. No brinde seguinte, você mordeu a taça só para ouvir o barulho.'); }
    if (B.rico(G)) { s.pr = 'implante'; const c = P(60000); B.money(-c); return B.log(`Faltavam tantos dentes que você pôs implantes, por ${R$(c)}. O dentista mostrou o espelho, e você mordeu uma maçã só para ouvir o barulho.`); }
    B.log(fora() ? 'Faltavam tantos dentes que a família se juntou e te deu uma dentadura nova. Os primeiros dias foram de sopa e de assobio involuntário a cada "s".'
      : 'Pelo SUS, você ganhou uma dentadura feita sob medida. Os primeiros dias foram de sopa e de assobio involuntário a cada "s".');
  }
};

// ---------- olhos ----------
// devolve quem bancou os óculos ('pais', 'escola', 'voce', 'real') ou false
const oculosNovos = (G, s, kid) => {
  if (royal()) return 'real';
  if (kid) return paga(P(350)) ? 'pais' : !fora() ? 'escola' : false;
  return B.pay(P(350)) || B.pay(P(150)) ? 'voce' : false;
};
const olhos = (G, s, a) => {
  if (a < 6) return;
  const y = G.year, mio = B.hasDisease('miopia');
  // o grau do evento "Tudo embaçado" (teen.js) vira miopia de verdade
  const tf = G.flags.tn_oculos;
  if ((tf === 'armacao' || tf === 'lente') && !s.tnS) {
    s.tnS = 1;
    if (!mio && s.oc !== 'laser') { G.dis.push({ id: 'miopia', yrs: 0 }); s.oc = s.oc || (tf === 'lente' ? 'lente' : 'oculos'); s.gr = s.gr || 0.75 + 0.25 * B.rand(0, 4); s.gy = y; s.ol = y; }
    return;
  }
  // miopia que sumiu fora do sorteio (a benzedeira jura que curou): sem grau, sem óculos
  if ((s.oc === 'oculos' || s.oc === 'lente') && !mio && !s.ast) { s.oc = null; s.gr = 0; }
  // vista cansada: o evento "Braço curto" (mid.js) já diagnosticou
  if (G.flags.md_oculos != null && !s.pb) s.pb = y;
  if (a >= 48 && !s.pb) s.pb = y;
  // óculos desde pequeno (o avatar já desenha)
  if (G.me.av && G.me.av.glasses && s.oc == null) {
    s.oc = 'oculos'; s.ast = !mio; s.gr = s.gr || 0.75 + 0.25 * B.rand(0, 6); s.gy = y; s.ol = y;
    if (a <= 9) B.log(`${levou(leva(), 'ao oculista')} depois que a professora reparou que você lia a lousa com a testa quase encostada nela. Resultado: óculos. ${B.freshPick('sd_oc1', ['Você passou o primeiro dia olhando as folhas das árvores, uma por uma.', 'Você descobriu que a lua tem borda.', 'Você leu em voz alta todas as placas da volta para casa, inclusive a do dentista.', 'Você descobriu que a professora tinha sobrancelha.', 'Em casa, você achou uma mancha na parede que ninguém conhecia, e ficou com fama de detetive.'])}`);
    return;
  }
  // miopia nova: primeiro par de óculos
  if (mio && s.oc == null && !G.prison && !B.away()) {
    const kid = a < 18;
    s.gr = s.gr || 0.5 + 0.25 * B.rand(0, 6); s.gy = y; s.ol = y;
    const quem = oculosNovos(G, s, kid);
    if (!quem) return;
    s.oc = 'oculos';
    if (kid) B.log(`${levou(leva(), 'ao oculista')}: ${grauTxt(s.gr)} de miopia. ${quem === 'escola' ? 'Os óculos saíram de graça, pelo programa de saúde da escola.' : 'Os óculos ficaram prontos em uma semana.'} Você descobriu que a lousa tinha letras, e não só manchas.`, '', { com: /diagnosticad[oa] com .*miopia/ });
    else B.log(`Óculos novos para a miopia (${grauTxt(s.gr)}). ${B.freshPick('sd_oc2', ['Na primeira semana, você leu todas as placas de rua da cidade para quem estivesse do lado.', 'Você descobriu que o prédio em frente tem um relógio e que ele está parado.', 'Você viu a poeira da sua estante com nitidez e se arrependeu um pouco.', 'Na rua, você passou a reconhecer as pessoas a tempo de fingir que não viu.', 'Você subiu e desceu a calçada como quem pisa na lua. É a primeira semana de todo mundo.'])}`);
    return;
  }
  // o grau da miopia sobe até uns 25 anos
  if (mio && a <= 25 && B.chance(a < 18 ? 0.35 : 0.2)) { s.gr = Math.min(9, (s.gr || 1) + 0.25 * B.rand(1, 2)); s.gy = y; }
  // lente de contato: custo anual
  if (s.oc === 'lente' && !G.prison && !B.away()) {
    const c = P(1000);
    if (!(royal() || paga(c))) { s.oc = 'oculos'; B.log(a < 18 ? 'As lentes de contato ficaram caras para o orçamento da família. Você voltou para os óculos, e o seu nariz voltou a ter marquinha.' : 'Sem dinheiro para as lentes de contato do ano, você voltou para os óculos. O nariz reclamou; o bolso agradeceu.'); }
  }
};

// ---------- catarata: não some sozinha; o mutirão (ou o plano, ou a família) opera ----------
const viaAuto = G => (royal() ? 'real' : G.flags.plan ? 'plano' : B.rico(G) ? 'part' : fora() ? 'pub' : 'sus');
const operaCat = G => { const v = viaAuto(G), r = FAZ.cat(G, st(G), v); if (v === 'part') { const c = P(12000); B.money(-c); r.t += ` A clínica cobrou ${R$(c)}, com o cafezinho.`; } return r; };
const catarata = (G, s, a) => {
  if (SD._cat === G) {
    SD._cat = null;
    const blk = G.log[G.log.length - 1], it = blk && blk.items.find(x => x && x.t === 'Você se recuperou de catarata.');
    const r = operaCat(G);
    if (it) { it.t = r.t; it.c = 'good'; } else B.log(r.t, 'good');
    return;
  }
  const d = G.dis.find(x => x.id === 'catarata');
  if (d && d.yrs >= 2 && !G.prison && !B.away() && B.chance(0.25)) { const r = operaCat(G); B.log(r.t, 'good'); }
};

// ---------- remédios de uso contínuo ----------
const nomeMed = ids => (ids.length > 1 ? 'remédios de uso contínuo' : MEDS[ids[0]].n);
const remedios = (G, s, a) => {
  const y = G.year;
  for (const id in MEDS) {
    const d = G.dis.find(x => x.id === id);
    if (d && d.treated) { if (s.rm[id] == null) s.rm[id] = y; }
    else if (s.rm[id] != null) delete s.rm[id];
  }
  const ids = Object.keys(s.rm);
  if (!ids.length || B.away()) return;
  const preso = !!G.prison, nm = nomeMed(ids), um = ids.length === 1, br = !fora();
  const gratis = preso || royal() || (br && s.fp !== false);
  let semDin = false;
  if (!gratis) { const c = P(300) * ids.length; if (!paga(c)) semDin = true; }
  if (br && !preso && !royal() && s.fp !== false && !s.fpI) {
    s.fpI = y;
    return B.log(`${um ? `O ${nm} sai` : `Os ${nm} saem`} de graça na Farmácia Popular: basta a receita e um documento. Você pegou a primeira caixa como quem recebe um prêmio.`);
  }
  const cool = s.fg == null || y - s.fg >= 4;
  if (semDin && cool) {
    s.fg = y; B.stat('hea', -B.rand(2, 4));
    return B.log(`Sem dinheiro, você ficou uns meses sem ${um ? 'o ' + nm : 'os ' + nm}. O corpo mandou a conta com juros.`, 'bad');
  }
  let pf = 0.08 + (B.trait('preguicoso') ? 0.08 : 0) + (B.hasDisease('alzheimer') ? 0.15 : 0) - (B.partner() ? 0.03 : 0) - (G.flags.ol_cd_caixinha != null ? 0.04 : 0) - (B.trait('esforcado') ? 0.03 : 0) + (preso ? 0.05 : 0);
  if (cool && B.chance(B.clamp(pf, 0.02, 0.4))) {
    s.fg = y; B.stat('hea', -B.rand(2, 4));
    const lst = [
      `Você esqueceu ${um ? 'o ' + nm : 'os ' + nm} por uma semana inteira e descobriu, do pior jeito, que ${um ? 'ele estava' : 'eles estavam'} trabalhando.`,
      'Você passou o mês inteiro jurando que já tinha tomado o remédio. O exame de controle discordou.',
      `Você parou ${um ? 'o ' + nm : 'os ' + nm} "porque estava se sentindo bem". Estava se sentindo bem por causa ${um ? 'dele' : 'deles'}. O médico não achou graça.`
    ];
    if (!preso) lst.push(`Viagem de feriado, mala pronta e ${um ? 'o ' + nm + ' esquecido' : 'os ' + nm + ' esquecidos'} em cima da pia. Foram quatro dias de arrependimento.`);
    if (s.rm.diabetes != null && !preso) lst.push('Você esqueceu o remédio da diabetes bem na época do panetone. O exame de janeiro denunciou tudo.');
    return B.log(fp('esq', lst), 'bad');
  }
  if (preso) return;
  if (gratis && br && !royal() && (s.lg == null || y - s.lg >= 3) && B.chance(0.03)) { s.lg = y; return B.log(`Faltou ${um ? 'o ' + nm : 'um dos ' + nm} na Farmácia Popular do bairro. Você rodou três farmácias até achar numa do outro lado da cidade.`); }
  if ((s.lg == null || y - s.lg >= 7) && B.chance(0.4)) {
    s.lg = y;
    const lst = [
      `Mais um ano de ${nm} tomado${um ? '' : 's'} na hora certa, junto com o café da manhã. Saúde é rotina, e rotina é chata.`,
      'O remédio virou parte da rotina, entre o café e a escova de dentes. Você só lembra que toma quando alguém pergunta.',
      'Exame de controle: com o remédio em dia, os números ficaram comportados. O médico disse "continue assim" e você saiu se sentindo no quadro de honra.'
    ];
    if (s.rm.hipertensao != null) lst.push('Você e o remédio de pressão completaram mais um ano juntos. É a relação mais estável da sua vida.');
    if (s.rm.colesterol != null) lst.push('Com o remédio do colesterol em dia, o exame veio tão bom que você comemorou com um pastel de feira. Um só.');
    if (s.rm.diabetes != null) lst.push('Você aprendeu a ler rótulo de comida procurando açúcar escondido. Achou açúcar até no pão de forma e ficou indignad' + o() + ' por uma semana.', 'O aparelhinho de medir glicemia virou seu companheiro de viagem. Você mede, anota e mostra o caderninho para o médico como quem entrega lição de casa.');
    lst.push('Você colou lembrete do remédio na geladeira, no espelho do banheiro e na tela do celular. Funcionou: o ano passou sem um esquecimento.');
    B.log(fp('tomou', lst));
  }
};

// ---------- câncer pego cedo, fila do público, plano dos pais ----------
const cedoTxt = id => (id === 'cancer'
  ? (royal() ? 'Os médicos da Casa Real começaram o tratamento na mesma semana.' : B.G.flags.plan ? 'O plano autorizou o tratamento em poucos dias.' : fora() ? 'O hospital público da cidade começou o tratamento logo.' : 'Pela lei, o SUS tem até 60 dias para começar o tratamento de câncer; o seu começou antes disso.')
  : fp('cedo', [`Como os exames estavam em dia, pegaram no começo: você já saiu do consultório com o ${MEDS[id].n} na mão.`, `Com o check-up recente, o diagnóstico veio cedo e o ${MEDS[id].n} também. O médico chamou isso de "sorte bem cuidada".`, `Os exames do último check-up já davam a pista, e o médico não esperou: ${MEDS[id].n} desde o primeiro dia.`]));
const fila = (G, s) => {
  const q = s.fq; if (!q || G.year < q.y) return;
  s.fq = null;
  if (G.prison || B.away() || royal() || (q.br && fora())) return;
  const f = FAZ[q.k]; if (!f) return;
  const r = f(G, s, q.v || 'sus', true);
  if (r && r.t) B.log(`${fp('filaok', q.br ? ['A vaga do SUS saiu, depois de meses na fila.', 'Chegou o dia marcado no posto.', 'O SUS ligou: a vaga tinha saído.'] : ['A consulta marcada na rede pública finalmente chegou.'])} ${r.t}`, r.c || '');
};
B.on('year', G => {
  if (G.dead || !G.me) return;
  const s = st(G), a = G.me.age, y = G.year;
  if (G.flags.plan && s.pY == null) s.pY = y;
  if (!G.flags.plan) { s.pY = null; s.cop = false; }
  if (s.pp && a >= 24) {
    s.pp = false;
    if (G.evDone.ya_plano_saude == null && !G.flags.plan && !G.prison && !royal()) B.log(fora() ? 'Aos 24, você deixou de ser dependente no seguro saúde da família. Agora é a rede pública ou um seguro no seu nome.' : 'Aos 24, você deixou de ser dependente no plano de saúde da família. ' + (B.rico(G) ? 'Agora é plano no seu nome ou conta de hospital particular.' : B.freshPick('sd_24', ['', 'A carteirinha parou de passar numa terça. ', 'A moça da recepção deu os parabéns, com pena. ', 'Você sempre achou que 24 fosse longe. ', 'Cortaram a carteirinha ao meio, com uma tesoura sem ponta. ']) + 'Agora é SUS ou plano no seu nome.'));
  }
  // plano odontológico: anuidade
  if (s.od) { const c = P(ODONTO); if (a < 18 || !B.pay(c)) { s.od = false; if (a >= 18) B.log('Seu plano odontológico foi cancelado por falta de pagamento.', 'bad'); } }
  // câncer descoberto cedo e tratado: boa chance de remissão
  const ca = G.dis.find(d => d.id === 'cancer' && d.cedo && d.treated);
  if (ca && B.chance(0.3)) { B.cure('cancer'); B.stat('hap', 8); B.setFlag('beatCancer'); B.memory('Venceu o câncer, descoberto cedo', '🎗️'); B.log('Os exames de controle vieram limpos: o câncer, descoberto cedo, entrou em remissão. Você chorou no corredor do hospital, dessa vez de alegria.', 'good'); }
  dentes(G, s, a);
  olhos(G, s, a);
  catarata(G, s, a);
  remedios(G, s, a);
  fila(G, s);
}, 22);

// ======================================================================
// atendimentos (FAZ[k](G, s, via) devolve { t, c }); via: plano | od | sus | pub | part | real
// ======================================================================
const FAZ = {};
const CHK = [['colesterol', 30, 0.03], ['hipertensao', 35, 0.035], ['diabetes', 40, 0.02], ['cancer', 40, 0.004]];
FAZ.chk = (G, s, via, viaFila) => {
  const a = G.me.age, y = G.year, ck0 = s.ck;
  s.ck = y; s.cs = y;
  G.yr.acts.checkup = (G.yr.acts.checkup || 0) + 1;
  B.stat('hea', B.rand(1, 3));
  if (a < 18) {
    if (a >= 7 && !B.hasDisease('miopia') && s.oc == null && B.chance(0.12)) {
      G.dis.push({ id: 'miopia', yrs: 0 }); s.gr = 0.5 + 0.25 * B.rand(0, 4); s.gy = y; s.ol = y;
      const ok = oculosNovos(G, s, true); if (ok) s.oc = 'oculos';
      return { t: `Na consulta de rotina, o pediatra fez o teste das letrinhas e você chutou metade. Encaminhamento pro oculista: miopia, ${grauTxt(s.gr)}.${ok ? ' Você saiu de lá de óculos novos.' : ''}`, c: '' };
    }
    if (a < 6) return { t: fp('chk0', ['Consulta de rotina no pediatra: vacinas em dia, altura e peso na curva certinha. Você chorou na balança por princípio.', 'O pediatra escutou seu coração com o aparelho gelado e você deu um pulo que quase derrubou a maca. Tudo certo com você.']), c: 'good' };
    if (a < 12) return { t: fp('chk6', [`O pediatra mediu, pesou e disse que você está "crescendo bem". Você saiu se achando um palmo mais alt${o()}.`, `Na consulta de rotina, a pediatra pediu pra você ficar parad${o()} por dez segundos. Foi a parte mais difícil do exame.`, 'Consulta de rotina: vacinas em dia e um elogio aos seus joelhos ralados, "sinal de criança que brinca".']), c: 'good' };
    return { t: fp('chk12', ['Consulta com o hebiatra, o médico de adolescentes (sim, isso existe). Tudo certo; ele só pediu menos tela antes de dormir.', 'Consulta de rotina: vacinas em dia, pressão ótima e uma bronca leve sobre dormir de madrugada.', 'O médico perguntou quantas horas você dorme. Você respondeu com sinceridade, e ele anotou com cara de preocupação. Fora isso, tudo certo.']), c: 'good' };
  }
  const trat = [], achou = [];
  for (const d of G.dis) if (MEDS[d.id] && !d.treated) { d.treated = true; trat.push(d.id); }
  for (const [id, mn, p] of CHK) {
    if (a < mn || B.hasDisease(id) || achou.length >= 2) continue;
    const pp = p * 1.5 * (a >= 60 ? 1.3 : 1) * (G.flags.junk && id !== 'cancer' ? 1.5 : 1);
    if (B.chance(pp)) { G.dis.push({ id, yrs: 0, treated: true, cedo: y }); achou.push(id); }
  }
  const pop = !fora() && s.fp !== false && !royal();
  if (achou.length) {
    B.stat('hap', -B.rand(2, 5));
    const FR = {
      colesterol: 'colesterol alto, antes de virar problema: remédio todo dia, e a linguiça virou item de colecionador',
      hipertensao: 'pressão alta, daquelas que não dão sintoma nenhum: remédio de uso contínuo e menos sal no feijão',
      diabetes: 'glicemia alta, uma diabetes bem no comecinho: remédio, caminhada e um adeus emocionado ao pudim'
    };
    const cr = achou.filter(x => x !== 'cancer').map(x => FR[x]);
    let t = cr.length ? `O check-up pegou cedo: ${cr.join('; e ')}.${pop ? ' O remédio sai de graça na Farmácia Popular.' : ''}` : '';
    if (achou.includes('cancer')) t += `${t ? ' ' : ''}O check-up achou um nódulo pequeno, bem no começo. ${cedoTxt('cancer')} O médico repetiu três vezes: "pegamos cedo".`;
    return { t, c: 'bad' };
  }
  if (trat.length) return { t: `Os exames confirmaram: ${trat.map(x => MEDS[x].c).join(' e ')} ${trat.length > 1 ? 'pedem' : 'pede'} remédio de uso contínuo. Agora tem comprimido todo dia de manhã${pop ? ', de graça na Farmácia Popular' : ''}.`, c: '' };
  // tudo certo: frases por faixa de idade; quem faz todo ano ganha as de "de novo"
  const fim = via === 'sus' && !viaFila && B.chance(0.3) ? B.pick([' Tudo pelo SUS, sem pagar nada.', ' Pelo SUS, de graça.']) : '';
  if (ck0 === y - 1 && B.chance(0.5)) return { t: fp('chkrep', [
    'Check-up anual: tudo igual ao ano passado. Na medicina, "igual" é um elogio.',
    'Exames de rotina sem novidade. O médico já te cumprimenta pelo nome e pergunta da família.',
    'Check-up de novo, resultado bom de novo. Você está virando o paciente favorito do laboratório.',
    'O médico comparou os exames deste ano com os do ano passado e disse "perfeito, nem parece que passou um ano". Você decidiu levar como elogio.'
  ]) + fim, c: 'good' };
  const ok = [
    'Check-up em dia: pressão de manual, glicemia comportada e um colesterol que pediu, educadamente, menos fritura.',
    'Você fez exame de sangue, de urina, eletrocardiograma e um tal de "perfil lipídico". Resultado: tudo certo, inclusive o perfil.',
    'Tudo certo no check-up, menos a vitamina D, que estava baixa. Receita: sol de manhã. Pela primeira vez, um remédio agradável.',
    'Resultado do check-up: saudável. O laudo veio com tanta sigla que você precisou de outro médico só pra traduzir.'
  ];
  if (a < 40) ok.push(`Exames ótimos. Na saída, você comemorou subindo a escada em vez do elevador. No terceiro andar, desistiu, ${g('satisfeito', 'satisfeita')}.`, 'O médico disse que seus exames são de "atleta". Você não corre nem atrás de ônibus, mas aceitou o título.');
  else if (a < 60) ok.push('Check-up dos quarenta e tantos: tudo dentro do normal, com "atividade física regular" sublinhado duas vezes na receita.', 'O médico olhou os exames, olhou pra sua barriga e voltou pros exames. "Está tudo bem. Por enquanto." Você só ouviu a primeira parte.', 'Exames em ordem. A médica pediu um teste de esforço, e você descobriu que esteira com fio colado no peito é outro esporte.');
  else ok.push('Check-up completo: pressão boa, coração em ritmo de samba-canção e uma densitometria, que você jurava ser nome de dança.', 'O geriatra leu seus exames em voz alta, como quem narra um jogo ganho. Você saiu de lá contando o resultado para a rua inteira.', 'Exames ótimos "para a idade". Você odiou o "para a idade", mas guardou o laudo na carteira para mostrar aos amigos.');
  return { t: fp('chkok' + (a < 40 ? 1 : a < 60 ? 2 : 3), ok) + fim, c: 'good' };
};
FAZ.den = (G, s, via, viaFila) => {
  const a = G.me.age, y = G.year, n = s.cr, gap = s.dt == null ? 99 : y - s.dt;
  let t = '';
  s.dt = y; s.cr = 0;
  B.stat('hea', B.rand(0, 1));
  if (B.chance(0.5)) B.stat('look', 1);
  const longe = gap >= 5 && a >= 18 ? fp('longe', ['Depois de anos sem aparecer por lá, ', 'Depois de um sumiço longo da cadeira do dentista, ', `Na primeira consulta em ${gap >= 10 ? 'mais de uma década' : 'muitos anos'}, `, 'Com a ficha de paciente já amarelada, ']) : '';
  if (a < 6) t = fp('den0', ['Na consulta, o dentista contou seus dentinhos em voz alta e você corrigiu a conta. Tudo limpinho.', 'Você abriu a boca, fechou, abriu de novo e mordeu o espelhinho. Fora isso, dentes de leite em ótimo estado.']);
  else if (n) t = longe + fp('dencar', [
    `${nCar(n)} no raio-X. Saiu tudo com obturação da cor do dente e uma anestesia que durou até a janta.`,
    `o dentista achou ${nCar(n)} e tratou na mesma consulta. Você saiu com a boca torta de anestesia, sorrindo pela metade.`,
    `motorzinho, anestesia e ${nCar(n)} ${n === 1 ? 'resolvida' : 'resolvidas'}. O dentista ainda deu uma aula sobre fio dental, com maquete e tudo.`
  ]);
  else if (gap === 1 && B.chance(0.5)) t = fp('denrep', [
    'dentista de novo, tudo limpo de novo. O ano mais tranquilo da sua boca.',
    'consulta anual no dentista, rapidinha: nenhuma cárie, uma limpeza e um "até o ano que vem".',
    'na cadeira do dentista nem precisou de anestesia: era só limpeza. Você quase cochilou com o barulhinho do sugador.'
  ]);
  else t = longe + fp('denok', [
    'limpeza no dentista: tártaro removido, gengiva aprovada e a pergunta de sempre sobre fio dental. Você mentiu. A dentista sabia.',
    'consulta de rotina sem nenhuma cárie. O dentista disse "parabéns" e você sentiu o orgulho de quem passou de ano.',
    'o dentista conversou com você a consulta inteira, e você só respondia "ã-hã" de boca aberta. Tudo limpo, inclusive a conversa.',
    'limpeza feita. A dentista elogiou a sua escovação e criticou o seu fio dental, numa avaliação equilibrada.',
    a >= 60 ? 'o dentista disse que seus dentes estão ótimos "para quem já mastigou tanta coisa na vida". Você aceitou o elogio.' : 'raio-X, limpeza e nenhuma cárie. Você saiu de lá sorrindo para o espelho do elevador.'
  ]);
  t = cap(t);
  if (s.tt && (s.ap == null || s.ap === 'nao') && a >= 10 && a <= 40 && !s.apR) { s.apR = y; t += a < 18 ? ' O dentista também falou em aparelho para alinhar os dentes.' : ' Ele também sugeriu aparelho, "se você quiser sair melhor nas fotos".'; }
  if (a >= 17 && a <= 35 && s.si == null && !s.siR) {
    if (B.chance(0.6)) { s.siR = y; t += ' O raio-X mostrou um siso nascendo torto: melhor tirar.'; }
    else { s.si = 'nada'; t += ' Boa notícia: seus sisos nasceram retinhos, coisa rara de se ver.'; }
  }
  if (s.dp >= 6 && !s.pr) t += ' Faltam alguns dentes, e o dentista falou em prótese.';
  if (via === 'sus' && a >= 18 && !viaFila && B.chance(0.3)) t += B.pick([' Tudo pelo SUS, de graça.', ' Pelo SUS, sem gastar um centavo.', ' De graça, no posto do bairro.']);
  return { t, c: n ? '' : 'good' };
};
FAZ.ocu = (G, s, via, viaFila) => {
  const a = G.me.age, y = G.year, mio = B.hasDisease('miopia'), kid = a < 18, ol0 = s.ol;
  s.ol = y;
  let t = '';
  if (!mio && !s.ast && s.oc !== 'laser' && a >= 7 && a <= 30 && B.chance(0.18)) {
    G.dis.push({ id: 'miopia', yrs: 0 }); s.gr = 0.5 + 0.25 * B.rand(0, 5); s.gy = y;
    const ok = oculosNovos(G, s, kid); if (ok) s.oc = s.oc || 'oculos';
    t = `O oculista confirmou: miopia, ${grauTxt(s.gr)}. ${ok ? 'Com os óculos novos, você descobriu que as árvores têm folhas separadas, e não são um borrão verde.' : 'A receita dos óculos ficou na gaveta, esperando sobrar dinheiro.'}`;
  } else if ((mio || s.ast) && s.oc !== 'laser') {
    const subiu = s.gy != null && ol0 != null && s.gy > ol0;
    const ok = subiu ? oculosNovos(G, s, kid) : true;
    t = `Consulta no oculista: o grau ${subiu ? 'subiu para' : 'continua em'} ${grauTxt(s.gr)}${s.ast ? ', com astigmatismo' : ''}. ${subiu ? (ok ? `Óculos novos${s.oc === 'lente' ? ' e lentes novas' : ''}: o mundo voltou a ter contorno.` : 'Os óculos novos vão ter que esperar o dinheiro.') : fp('grauigual', ['Os óculos de agora ainda dão conta.', 'O oculista só mandou apertar o parafuso da armação, que estava frouxo há meses.', 'A receita é a mesma, mas a armação está pedindo aposentadoria.'])}`;
  } else if (a >= 40 && !s.pb && B.chance(B.clamp((a - 38) * 0.15, 0, 1))) {
    t = fp('presb', [
      'O oculista pôs um cartão com letrinhas na sua mão e você esticou o braço até o limite. Diagnóstico: vista cansada.',
      'Diagnóstico do oculista: vista cansada. De longe, você enxerga a placa do ônibus; de perto, a bula do remédio virou um borrão.',
      'Exame de vista: longe, perfeito; perto, nem tanto. Vista cansada, aquela que chega pra todo mundo depois dos quarenta.'
    ]);
  } else if (a < 7) {
    t = fp('ocu4', ['O oculista fez o exame com figurinhas de bichos em vez de letras. Você acertou o pato, o barco e a casinha: visão ótima.', 'No oculista, você ficou com um tapa-olho de pirata enquanto lia os desenhos na parede. Visão perfeita e um "arrr" de brinde.']);
  } else {
    t = fp('ocuok', [
      'Exame de vista: você leu até a última linha da tabela, aquela das letras do tamanho de formiga. Visão de águia.',
      'O oculista pingou um colírio que dilatou sua pupila. Você passou a tarde de óculos escuros, com cara de celebridade fugindo da imprensa.',
      'Exame de vista sem grau nenhum. O oculista ainda mediu a pressão do olho, que estava ótima, e você nem sabia que olho tinha pressão.'
    ]);
  }
  if (a >= 40 && !s.pb && (/vista cansada/i.test(t) || ((mio || s.ast) && s.oc !== 'laser' && B.chance(B.clamp((a - 38) * 0.15, 0, 1))))) {
    s.pb = y;
    if (G.flags.md_oculos == null) B.setFlag('md_oculos', y);
    t += (mio || s.ast) && s.oc !== 'laser' ? ' Com a vista cansada chegando, vieram as lentes multifocais, que você ainda está aprendendo a usar sem tropeçar no degrau.' : ' Agora tem óculos de leitura, que você vai usar na ponta do nariz, como toda pessoa sábia.';
  }
  if (B.hasDisease('catarata')) t += ' O oftalmologista recomendou operar a catarata.';
  if (via === 'sus' && a >= 18 && !viaFila && B.chance(0.3)) t += ' A consulta foi pelo SUS.';
  return { t, c: '' };
};
FAZ.sis = (G, s, via) => {
  s.si = 'ok'; s.siR = null; s.dt = G.year;
  B.stat('hea', B.rand(0, 2)); B.stat('hap', -1);
  return { t: fp('siso', [
    'O siso saiu em dez minutos e uma briga. Você voltou pra casa com gaze na boca, falando como se tivesse um ovo cozido na bochecha.',
    `Tirou o siso. Na volta, ainda anestesiad${o()}, você jurou pra todo mundo que estava ótim${o()} e babou na própria camisa.`,
    'Siso fora! O dentista te mostrou o dente de lembrança, com raiz e tudo. Você não sabia se agradecia ou desmaiava.'
  ]), c: 'good' };
};
FAZ.apa = (G, s) => {
  s.ap = G.year; s.apR = s.apR || G.year;
  if (G.me.age < 18) B.setFlag('tn_aparelho', G.year);
  B.stat('hap', -2);
  return { t: G.me.age < 18 ? fp('apakid', ['Aparelho instalado! Você escolheu borrachinhas coloridas e passou a primeira semana comendo só purê.', 'Aparelho no lugar. Nos primeiros dias, até sorvete doía. Depois, você virou especialista em tirar comida presa com o palito.'])
    : 'Aparelho instalado, na vida adulta mesmo. Na primeira reunião, você sorriu de boca fechada; na segunda, desencanou.', c: '' };
};
FAZ.pro = (G, s, via) => {
  const tipo = via === 'imp' ? 'implante' : s.dp >= 16 ? 'dentadura' : 'parcial';
  s.pr = tipo;
  B.stat('look', B.rand(2, 5)); B.stat('hap', 5);
  if (tipo === 'implante') return { t: 'Implantes colocados: dentes fixos, que não saem nem para dormir. O sorriso ficou caro, mas ficou seu.', c: 'good' };
  if (tipo === 'dentadura') return { t: `${via === 'sus' ? 'Pelo SUS, você ganhou' : 'Você encomendou'} uma dentadura feita sob medida. Os primeiros dias foram de sopa e de assobio involuntário a cada "s".`, c: 'good' };
  return { t: 'Prótese no lugar! Agora dá pra mastigar dos dois lados de novo, e a picanha voltou ao cardápio.', c: 'good' };
};
FAZ.cat = (G, s, via) => {
  B.cure('catarata'); s.ct = G.year;
  B.stat('hea', B.rand(2, 4)); B.stat('hap', B.rand(5, 8));
  const t = fp('cat', [
    'Meia hora de cirurgia, uma lente nova dentro do olho e, de repente, as cores voltaram. Você nem sabia que a sua cozinha era amarela.',
    'Você descobriu que o mundo não é bege. No mesmo dia, reparou na poeira da estante e em quanto a vizinha envelheceu.',
    'Você saiu com um tampão no olho e cara de pirata. Uma semana depois, estava lendo bula sem óculos de lupa.'
  ]);
  return { t: via === 'sus' ? `${B.freshPick('sd_mut', ['Mutirão de catarata do SUS: senha cedo, cirurgia rápida e volta pra casa no mesmo dia.', 'O mutirão de catarata do SUS chamou o seu nome às seis da manhã. Antes do almoço você já estava em casa.', 'No mutirão de catarata do SUS, a cirurgia durou menos que a fila do café.'])} ${t}` : `Catarata operada${via === 'plano' ? ' pelo plano' : ''}. ${t}`, c: 'good' };
};
SD.FAZ = FAZ;

// ======================================================================
// ações da tela
// ======================================================================
const VIA_T = { plano: () => `Pelo ${planoN()}`, pais: () => `Pelo ${planoN()} ${B.dosPais()}`, od: () => 'Pelo plano odontológico', sus: () => 'No posto do SUS · grátis, com fila', pub: () => 'Na rede pública local · grátis, com espera', real: () => 'Com o médico da Casa Real' };
// opções de atendimento; preco = particular; planoOk = o plano cobre isso?; publico = o SUS oferece?
const opcoes = (G, s, k) => {
  const a = G.me.age, out = [];
  if (royal()) return [{ v: 'real', t: VIA_T.real(), c: 0 }];
  const dent = ['den', 'sis', 'apa', 'pro'].includes(k);
  if (dent && s.od && a >= 18 && k !== 'apa' && k !== 'pro') out.push({ v: 'od', t: VIA_T.od(), c: 0 });
  if (!dent && G.flags.plan) out.push({ v: 'plano', t: VIA_T.plano() + (s.cop ? ` · coparticipação ${R$(P(60))}` : ''), c: s.cop ? P(60) : 0 });
  else if (!dent && s.pp && a < 24) out.push({ v: 'plano', t: VIA_T.pais(), c: 0 });
  out.push(fora() ? { v: 'pub', t: VIA_T.pub(), c: 0 } : { v: 'sus', t: VIA_T.sus(), c: 0 });
  return out;
};
// fila do público: a chance de ser atendido no mesmo ano
const FILA_P = { chk: 0.6, den: 0.7, ocu: 0.5, sis: 0.5, apa: 0.25, pro: 0.4, cat: 0.5 };
const FILA_N = { chk: ['check-up', 'o'], den: ['consulta no dentista', 'a'], ocu: ['consulta no oculista', 'a'], sis: ['cirurgia do siso', 'a'], apa: ['aparelho ortodôntico', 'o'], pro: ['prótese', 'a'], cat: ['cirurgia de catarata', 'a'] };
const filaTxt = (k, v) => {
  const [n, a] = FILA_N[k], m = 'marcad' + a;
  if (v !== 'sus') return `${cap(n)} ${m} na rede pública local, com espera de alguns meses.`;
  if (B.age() < 18) { const l = leva(); const kn = { chk: 'a consulta de rotina no posto', den: 'o dentista do posto', ocu: 'o oculista pelo SUS', sis: 'a cirurgia do siso pelo SUS', apa: 'o aparelho pelo SUS', pro: 'a prótese pelo SUS', cat: 'a cirurgia pelo SUS' }[k]; return `${l.q ? cap(l.q) + (l.pl ? ' marcaram' : ' marcou') : 'A família marcou'} ${kn}, mas a vaga só sai no ano que vem. O SUS funciona, mas tem fila.`; }
  return fp('filasus', [
    `${cap(n)} ${m} no posto... para daqui a uns meses. O SUS funciona, mas tem fila.`,
    `Você pegou a senha às seis da manhã e saiu com ${a} ${n} ${m} para o ano que vem. Pelo menos é de graça.`,
    'A atendente do posto anotou seu nome numa lista comprida e sorriu: "a gente te liga". Vai ligar, mas não este ano.'
  ]);
};
const atender = async (k, o2) => {
  const G = B.G; if (!G || G.dead) return null;
  const s = st(G), a = G.me.age;
  const lim = 'sd_' + k;
  if (B.used(lim)) return { t: o2.ja, icon: o2.icon };
  if (s.fq && s.fq.k === k) return { t: `Você já está na fila ${s.fq.br ? 'do SUS' : 'da rede pública'} para isso. A vaga sai no ano que vem.`, icon: '⏳' };
  const ops = opcoes(G, s, k).filter(x => !(o2.semPlano && x.v === 'plano'));
  if (o2.preco != null && !royal()) ops.push({ v: 'part', t: `Particular · ${R$(o2.preco)}${a < 18 ? ` (${B.quemCria('paga', 'pagam')})` : ''}`, c: o2.preco });
  if (o2.extra) ops.push(...o2.extra.filter(Boolean));
  const i = await UI().modal({ icon: o2.icon, title: o2.title, text: o2.text, choices: ops.map((x, j) => ({ t: x.t, cls: j === 0 ? 'primary' : '' })).concat([{ t: 'Agora não' }]) });
  const op = ops[i]; if (!op) return null;
  if (op.cond && !op.cond()) return { t: op.no || 'Não deu.', icon: o2.icon };
  if (op.c && !paga(op.c)) return { t: semGrana(op.c), icon: '💸', c: 'bad' };
  B.limit(lim, 1);
  if ((op.v === 'sus' || op.v === 'pub') && !B.chance(FILA_P[k] || 0.5)) {
    s.fq = { k, y: G.year + 1, v: op.v, br: op.v === 'sus' };
    return { t: filaTxt(k, op.v), icon: '⏳', keep: true };
  }
  const r = FAZ[k](G, s, op.v);
  return Object.assign({ icon: o2.icon, keep: true }, r);
};
SD.checkup = () => {
  const a = B.age();
  if (a < 3) return null;
  return atender('chk', { icon: '📋', title: a < 18 ? 'Consulta de rotina' : 'Check-up anual', text: a < 18 ? 'Pediatra, vacinas, altura e peso. Quem leva e quem paga são os adultos da casa.' : 'Exame de sangue, de urina, pressão, coração e aquela conversa sobre hábitos. Doença pega cedo é doença mais fácil de tratar.', ja: 'Você já fez o check-up deste ano.', preco: P(a < 18 ? 400 : 900) });
};
SD.dentista = () => {
  const s = st(), a = B.age();
  if (a < 3) return null;
  return atender('den', { icon: '🦷', title: 'Dentista', text: `Última ida: ${ago(s.dt)}.${s.cr ? ' No particular, o preço já inclui as obturações.' : ''}${a < 18 ? ' ' + B.cap(B.quemCria('paga', 'pagam')) + '.' : ''}`, ja: 'Você já foi ao dentista este ano.', preco: P(250 + 250 * Math.min(3, s.cr || 0)) });
};
SD.oculista = () => {
  const s = st(), a = B.age();
  if (a < 4) return null;
  return atender('ocu', { icon: '👁️', title: 'Oculista', text: `Última consulta: ${ago(s.ol)}. Óculos e lentes são pagos à parte.${a < 18 ? ' ' + B.cap(B.quemCria('paga', 'pagam')) + '.' : ''}`, ja: 'Você já foi ao oculista este ano.', preco: P(350) });
};
SD.siso = () => (B.age() < 16 || !st().siR || st().si === 'ok') ? null : atender('sis', { icon: '🦷', title: 'Tirar o siso', text: 'Um siso torto, uma cadeira de dentista e uns dias de sorvete pela frente.', ja: 'Uma cirurgia de dente por ano já está ótimo.', preco: P(1200) });
SD.protese = () => {
  const s = st();
  if (s.dp < 6) return null;
  return atender('pro', { icon: '🦷', title: 'Prótese dentária', text: `Faltam ${s.dp} dentes. Prótese ou dentadura devolvem a mastigação; implante é fixo, mas custa caro.`, ja: 'Uma prótese por ano é o limite do dentista.', preco: P(s.dp >= 16 ? 3000 : 2500),
    extra: [B.age() >= 18 && !royal() ? { v: 'imp', t: `Implantes · ${R$(P(4000 * Math.min(6, s.dp)))}`, c: P(4000 * Math.min(6, s.dp)) } : null] });
};
SD.aparelho = () => {
  const a = B.age(), s = st();
  if (a < 10 || a > 45 || !s.tt || typeof s.ap === 'number' || s.ap === 'ok') return null;
  return atender('apa', { icon: '😁', title: 'Aparelho ortodôntico', text: a < 18 ? 'Uns dois anos de aparelho. Quem decide e paga são os adultos da casa.' : 'Dá pra pôr aparelho em qualquer idade. O alinhador transparente é discreto, mas custa bem mais.', ja: 'Um orçamento de aparelho por ano já basta.', preco: P(a < 18 ? 3500 : 4500),
    extra: [a >= 18 && !royal() ? { v: 'part', t: `Alinhador transparente · ${R$(P(12000))}`, c: P(12000) } : null] });
};
SD.catarata = () => {
  const G = B.G, s = st(G);
  if (!B.hasDisease('catarata')) return null;
  const carencia = G.flags.plan && s.pY != null && G.year <= s.pY;
  return atender('cat', { icon: '👁️', title: 'Cirurgia de catarata', text: `Meia hora por olho, com anestesia de colírio.${carencia ? ' Seu plano ainda está na carência para cirurgias.' : ''}`, ja: 'Uma cirurgia de olho por ano já basta.', preco: P(10000),
    semPlano: carencia });
};
SD.clarear = async () => {
  const G = B.G, s = st(G);
  if (G.me.age < 18) return null;
  if (s.cl != null && G.year - s.cl < 3) return { t: 'O dentista pediu um intervalo de uns anos entre um clareamento e outro.', icon: '✨' };
  const i = await UI().modal({ icon: '✨', title: 'Clareamento', text: 'O plano odontológico não cobre: é estética.', choices: [{ t: `No consultório · ${R$(P(1200))}`, cls: 'primary' }, { t: `Caseiro, com moldeira · ${R$(P(600))}` }, { t: 'Agora não' }] });
  if (i !== 0 && i !== 1) return null;
  const c = P(i === 0 ? 1200 : 600);
  if (!royal() && !B.pay(c)) return { t: semGrana(c), icon: '💸', c: 'bad' };
  s.cl = G.year;
  B.stat('look', i === 0 ? B.rand(2, 4) : B.rand(1, 3)); B.stat('hap', 3);
  return { t: i === 0 ? fp('clar0', ['Clareamento no consultório: uma hora de boca aberta com uma luz azul na cara. Os dentes ficaram brancos; a sensibilidade veio de brinde.', 'Clareamento feito. Seu sorriso agora acende sozinho nas fotos com flash.'])
    : fp('clar1', ['Clareamento caseiro: duas semanas dormindo de moldeira. Os dentes clarearam, e o café virou seu inimigo declarado.', 'Moldeira, gel e paciência. Duas semanas depois, o sorriso subiu dois tons e o sorvete passou a dar choque.']), icon: '✨', c: 'good', keep: true };
};
SD.lente = async () => {
  const G = B.G, s = st(G), a = G.me.age;
  if ((s.oc !== 'oculos' && s.oc !== 'lente') || a < 13) return null;
  if (!B.limit('sd_lente', 1)) return { t: 'Já trocou este ano. Os olhos pedem um tempo.', icon: '👓' };
  if (s.oc === 'lente') { s.oc = 'oculos'; return { t: fp('vlente', ['Você aposentou as lentes e voltou para os óculos. Os olhos agradeceram; o nariz, nem tanto.', 'De volta aos óculos: acabou a ginástica de pôr lente no espelho do banheiro e voltou a de achar os óculos pela casa.', 'Você trocou as lentes pelos óculos de novo. Agora embaça na hora do café, mas pelo menos não precisa de soro.']), icon: '👓', keep: true }; }
  const c = P(1000);
  if (!(royal() || paga(c))) return { t: semGrana(c), icon: '💸', c: 'bad' };
  s.oc = 'lente';
  return { t: `Você trocou os óculos por lentes de contato (${R$(c)} por ano${a < 18 ? ', pagos pela família' : ''}). A primeira vez levou vinte minutos, um espelho e muita coragem. Agora leva quinze.`, icon: '👁️', keep: true };
};
const podeLaser = (G, s) => G.me.age >= 21 && G.me.age <= 60 && (B.hasDisease('miopia') || s.ast) && s.oc !== 'laser' && !B.hasDisease('catarata');
SD.laser = async () => {
  const G = B.G, s = st(G), y = G.year;
  if (!podeLaser(G, s)) return { t: G.me.age < 21 ? 'A cirurgia a laser fica para depois dos 21, com o grau estável.' : 'O oftalmologista não indicou a cirurgia a laser para o seu caso.', icon: '👁️' };
  if (s.gy != null && y - s.gy < 1) return { t: 'Seu grau mudou este ano. Para a cirurgia, ele precisa estar estável há pelo menos um ano.', icon: '👁️' };
  if (B.used('sd_las')) return { t: 'Uma cirurgia de olho por ano já basta.', icon: '👁️' };
  const cobre = G.flags.plan && (s.gr || 0) >= 5 && s.pY != null && y > s.pY;
  const ch = [];
  if (royal()) ch.push({ t: 'Com o oftalmologista da Casa Real', c: 0 });
  else {
    if (G.flags.plan) ch.push({ t: cobre ? `Pelo ${planoN()} (grau de 5 para cima tem cobertura)` : `Pelo ${planoN()}`, c: cobre ? 0 : -1 });
    ch.push({ t: `Particular · ${R$(P(6000))}`, c: P(6000) });
  }
  const i = await UI().modal({ icon: '👁️', title: 'Cirurgia a laser', text: `Grau atual: ${grauTxt(s.gr)}. Dez minutos por olho, colírio por um mês e adeus aos óculos (até a vista cansada chegar).`, choices: ch.map(x => ({ t: x.t })).concat([{ t: 'Agora não' }]) });
  const op = ch[i]; if (!op) return null;
  if (op.c < 0) return { t: s.pY != null && y <= s.pY ? 'O plano ainda está na carência para cirurgias. Tente no ano que vem.' : `O plano só cobre a cirurgia a laser a partir de 5 graus. O seu é ${grauTxt(s.gr)}.`, icon: '📄' };
  if (op.c && !B.pay(op.c)) return { t: semGrana(op.c), icon: '💸', c: 'bad' };
  B.limit('sd_las', 1);
  B.cure('miopia'); s.oc = 'laser'; s.las = y; s.ast = false;
  if (G.me.av) G.me.av.glasses = false;
  B.stat('hap', B.rand(5, 9));
  if (B.chance(0.06)) return { t: 'Cirurgia a laser feita. Você ficou uns meses com o olho seco, pingando colírio de hora em hora, mas sem óculos.', icon: '👁️', keep: true };
  return { t: fp('laser', [
    'Cirurgia a laser feita! Dez minutos por olho e, no dia seguinte, você leu a placa do ônibus lá do fim da rua. Chorou um pouco (era o colírio).',
    'Você fez a cirurgia a laser e acordou enxergando o relógio da parede. Passou a semana tateando o rosto à procura de óculos que não existem mais.',
    'Laser feito. Agora você enxerga tudo: a poeira dos móveis, as rugas no espelho e o preço das coisas. Nem tudo foi vantagem.'
  ]), icon: '👁️', c: 'good', keep: true };
};
SD.planoAssinar = async () => {
  const G = B.G, s = st(G), a = G.me.age;
  if (a < 18 || royal() || G.flags.plan) return null;
  if (G.flags.serasa) return { t: `A operadora recusou a adesão: nome negativado não passa na análise. Por enquanto, é ${fora() ? 'a rede pública' : 'o SUS'}.`, icon: '🩺' };
  const cheio = P(SD.planoAno(a, false)), cop = P(SD.planoAno(a, true));
  const i = await UI().modal({ icon: '🩺', title: cap(planoN()), text: `${fora() ? 'Na sua idade' : `Na sua faixa de idade (${faixa(a)[2]})`}, o ${planoN()} custa ${R$(cheio)} por ano${B.hoje(cheio) ? ` (${B.hoje(cheio)})` : ''}. Com coparticipação, a mensalidade cai, mas cada consulta e exame cobra um pedacinho. A primeira anuidade é paga na assinatura.`, choices: [{ t: `Completo · ${R$(cheio)}/ano`, cls: 'primary' }, { t: `Com coparticipação · ${R$(cop)}/ano` }, { t: 'Agora não' }] });
  if (i !== 0 && i !== 1) return null;
  const c = i === 0 ? cheio : cop;
  if (!B.pay(c)) return { t: `A primeira anuidade (${R$(c)}) é paga na assinatura. Não deu.`, icon: '💸', c: 'bad' };
  G.flags.plan = true; s.cop = i === 1; s.pY = G.year;
  return { t: `Você assinou o ${planoN()}${s.cop ? ' com coparticipação' : ''} e pagou a primeira anuidade (${R$(c)}). ` + fp('plass', ['Ganhou uma carteirinha e o novo hobby de ler a lista de médicos credenciados.', 'A carteirinha chegou pelo correio e foi direto para a capinha do celular.', 'O corretor mandou mensagem de parabéns e um adesivo de coraçãozinho.']) + ' Cirurgia só depois da carência.', icon: '🩺', c: 'good', keep: true };
};
SD.planoCancelar = async () => {
  const G = B.G, s = st(G);
  if (!G.flags.plan) return null;
  const ok = await UI().confirm(`Cancelar o ${planoN()}?`, `Você volta para ${fora() ? 'a rede pública' : 'o SUS'}. Se quiser outro plano depois, a carência começa do zero.`, 'Cancelar o plano', 'Manter', '🩺');
  if (!ok) return null;
  G.flags.plan = false; s.cop = false; s.pY = null;
  return { t: `Você cancelou o ${planoN()}. ` + fp('plcan', ['A carteirinha foi para a gaveta, junto com os ímãs de geladeira de pizzaria.', 'A operadora ligou três vezes oferecendo desconto. Você resistiu às três.', 'Na hora de cancelar, o atendente transferiu a ligação quatro vezes. No fim, deu certo.']), icon: '🩺', keep: true };
};
SD.odonto = async () => {
  const G = B.G, s = st(G);
  if (G.me.age < 18 || royal()) return null;
  if (s.od) { s.od = false; return { t: fp('odcan', ['Você cancelou o plano odontológico. Agora cada limpeza volta a ser uma decisão financeira.', 'Plano odontológico cancelado. O fio dental virou, oficialmente, o seu plano de saúde bucal.', 'Você cancelou o plano do dentista e prometeu escovar com mais carinho. Os dentes ouviram, desconfiados.']), icon: '🦷', keep: true }; }
  const c = P(ODONTO);
  if (!B.pay(c)) return { t: semGrana(c), icon: '💸', c: 'bad' };
  s.od = true;
  return { t: `Você assinou um plano odontológico: ${R$(c)} por ano, com limpeza, obturação, canal e siso. ` + fp('odass', ['Aparelho e clareamento ficam de fora, porque alegria tem limite.', 'Clareamento não entra: o plano cuida do dente, não da vaidade.', 'O dentista credenciado fica a duas quadras, e a sala de espera tem revista de 2009.']), icon: '🦷', c: 'good', keep: true };
};
SD.farmaciaPop = () => {
  const s = st();
  if (fora() || B.age() < 18) return null;
  s.fp = s.fp === false;
  return { t: s.fp ? 'Você voltou a pegar os remédios de uso contínuo na Farmácia Popular: de graça, com a receita em dia.' : 'Você passou a comprar os remédios na farmácia do bairro. Custa um pouco, mas a farmacêutica já sabe o seu remédio de cor.', icon: '💊', keep: true };
};

// ======================================================================
// tela "Minha saúde"
// ======================================================================
const cobertura = G => {
  const s = st(G), a = G.me.age;
  if (royal()) return { icon: '👑', t: 'Médicos da Casa Real', s: 'Consulta, dentista e cirurgia por conta da Coroa', curto: 'Casa Real' };
  if (G.flags.plan) return { icon: '🩺', t: `${fora() ? 'Seguro' : 'Plano'} Bobo Saúde${s.cop ? ' (coparticipação)' : ''}`, s: `${R$(P(HL().planCost()))}/ano${hj(P(HL().planCost()))}${fora() ? '' : ` · faixa de ${faixa(a)[2]}`} · consulta rápida, cirurgia sem fila`, curto: s.cop ? 'Plano com coparticipação' : 'Plano de saúde' };
  if (s.pp && a < 24) return { icon: '👨‍👩‍👧', t: `${cap(planoN())} ${B.dosPais()}`, s: a < 18 ? `Você é dependente no ${fora() ? 'seguro' : 'plano'} da família` : 'Dependente até os 24 anos', curto: 'Plano dos pais' };
  if (fora()) return { icon: '🏥', t: 'Rede pública local', s: 'Atendimento público do país, com espera', curto: 'Rede pública' };
  return { icon: '🏥', t: 'SUS', s: 'Grátis, com fila: às vezes demora, mas funciona', curto: 'SUS' };
};
const dentS = (G, s) => {
  const b = [`Última ida: ${ago(s.dt)}`];
  if (s.cr) b.push(`${nCar(s.cr)} sem tratar`);
  else if (s.dt != null && G.year - s.dt >= 3) b.push('já passou da hora');
  if (s.dp) b.push(`${s.dp} ${s.dp === 1 ? 'dente perdido' : 'dentes perdidos'}`);
  if (typeof s.ap === 'number') b.push('de aparelho');
  if (s.pr) b.push({ dentadura: 'usa dentadura', parcial: 'usa prótese', implante: 'tem implantes' }[s.pr]);
  return b.join(' · ');
};
const olhoS = (G, s) => {
  const mio = B.hasDisease('miopia'), b = [];
  if (s.oc === 'laser') b.push(`Operou a miopia a laser${s.las ? ' em ' + s.las : ''}`);
  else if (mio || s.ast) b.push(`${mio ? 'Miopia' : 'Astigmatismo'} · ${grauTxt(s.gr)} · ${s.oc === 'lente' ? 'lente de contato' : s.oc === 'oculos' ? 'óculos' : 'sem óculos'}`);
  else b.push('Sem grau');
  if (s.pb) b.push('vista cansada');
  if (B.hasDisease('catarata')) b.push('catarata');
  else if (s.ct) b.push('catarata operada');
  b.push(`oculista: ${ago(s.ol)}`);
  return b.join(' · ');
};
SD.view = () => {
  const G = B.G;
  if (!G || !G.me) return { title: 'Minha saúde', items: [] };
  if (G.prison) return { title: 'Minha saúde', items: [{ empty: 'Na prisão, quem cuida da saúde é a enfermaria. Plano, dentista e oculista ficam para quando você sair.' }] };
  if (B.away()) return { title: 'Minha saúde', items: [{ empty: '🚀 Longe da Terra, a saúde fica com o médico da missão.' }] };
  const s = st(G), a = G.me.age, y = G.year, kid = a < 18, cob = cobertura(G);
  const items = [];
  const used = k => !!B.used('sd_' + k);
  const naFila = k => s.fq && s.fq.k === k;
  const sub = (k, base) => (naFila(k) ? `Na fila ${s.fq.br ? 'do SUS' : 'da rede pública'}: sai no ano que vem` : used(k) ? 'Já foi este ano' : base);
  // cobertura
  items.push({ h: 'Cobertura' });
  items.push({ icon: cob.icon, t: cob.t, s: cob.s });
  if (a >= 18 && !royal()) {
    items.push(G.flags.plan
      ? { icon: '✂️', t: `Cancelar o ${planoN()}`, s: 'Voltar para ' + (fora() ? 'a rede pública' : 'o SUS'), fn: act(SD.planoCancelar) }
      : { icon: '🩺', t: `Assinar ${planoN()}`, s: `${R$(P(SD.planoAno(a, false)))}/ano${hj(P(SD.planoAno(a, false)))}${fora() ? '' : ` na faixa de ${faixa(a)[2]}`}`, fn: act(SD.planoAssinar) });
    items.push({ icon: '🦷', t: s.od ? 'Cancelar o plano odontológico' : 'Plano odontológico', s: s.od ? `Ativo · ${R$(P(ODONTO))}/ano${hj(P(ODONTO))}` : `${R$(P(ODONTO))}/ano${hj(P(ODONTO))} · limpeza, obturação, canal e siso`, fn: act(SD.odonto) });
  }
  // consultas
  items.push({ h: 'Consultas' });
  items.push({ icon: '📋', t: kid ? 'Consulta de rotina' : 'Check-up anual', s: sub('chk', `Último: ${ago(s.ck)}${kid ? ' · com os pais' : ''}`), dis: used('chk') || naFila('chk'), fn: act(SD.checkup) });
  if (s.cs != null && s.cs !== s.ck) items.push({ note: `Última consulta médica: ${ago(s.cs)}.` });
  // dentes
  items.push({ h: 'Dentes' });
  items.push({ icon: '🦷', t: 'Ir ao dentista', s: sub('den', dentS(G, s)), dis: used('den') || naFila('den'), fn: act(SD.dentista) });
  if (s.tt && s.apR && (s.ap == null || s.ap === 'nao') && a >= 11 && a <= 45) items.push({ icon: '😁', t: kid ? 'Pedir aparelho aos pais' : 'Aparelho ortodôntico', s: sub('apa', 'Recomendado pelo dentista'), dis: used('apa') || naFila('apa'), fn: act(SD.aparelho) });
  if (s.siR && s.si !== 'ok' && a >= 16) items.push({ icon: '🦷', t: 'Tirar o siso', s: sub('sis', 'Nasceu torto'), dis: used('sis') || naFila('sis'), fn: act(SD.siso) });
  if (a >= 18 && s.pr !== 'dentadura') items.push({ icon: '✨', t: 'Clareamento', s: s.cl != null && y - s.cl < 3 ? `Feito ${ago(s.cl)}` : royal() ? 'Estética' : 'Estética, fora do plano', dis: s.cl != null && y - s.cl < 3, fn: act(SD.clarear) });
  if (s.dp >= 6 && (!s.pr || (s.pr === 'parcial' && s.dp >= 16))) items.push({ icon: '🦷', t: s.dp >= 16 ? 'Dentadura ou implantes' : 'Prótese dentária', s: sub('pro', `${s.dp} dentes perdidos`), dis: used('pro') || naFila('pro'), fn: act(SD.protese) });
  // olhos
  if (a >= 4) {
    items.push({ h: 'Olhos' });
    items.push({ icon: '👁️', t: 'Ir ao oculista', s: sub('ocu', olhoS(G, s)), dis: used('ocu') || naFila('ocu'), fn: act(SD.oculista) });
    if ((s.oc === 'oculos' || s.oc === 'lente') && a >= 13) items.push({ icon: s.oc === 'lente' ? '👓' : '👁️', t: s.oc === 'lente' ? 'Voltar para os óculos' : 'Trocar por lente de contato', s: s.oc === 'lente' ? 'Sem gasto anual com lentes' : `${R$(P(1000))}/ano${kid ? ' · seus pais pagam' : ''}`, fn: act(SD.lente) });
    if (podeLaser(G, s)) items.push({ icon: '🔦', t: 'Cirurgia a laser', s: `Adeus aos óculos · ${R$(P(6000))}`, fn: act(SD.laser) });
    if (B.hasDisease('catarata')) items.push({ icon: '👁️', t: 'Operar a catarata', s: sub('cat', fora() ? 'Rede pública ou particular' : 'SUS (mutirão), plano ou particular'), dis: used('cat') || naFila('cat'), fn: act(SD.catarata) });
  }
  // remédios
  // remédios: direto das doenças em tratamento (o que começou este ano já aparece)
  const ids = Object.keys(MEDS).filter(id => G.dis.some(d => d.id === id && d.treated));
  if (ids.length) {
    items.push({ h: 'Remédios de uso contínuo' });
    const pop = !fora() && s.fp !== false && !royal();
    for (const id of ids) items.push({ icon: '💊', t: cap(MEDS[id].n), s: `${s.rm[id] != null && s.rm[id] < y ? 'Desde ' + s.rm[id] : 'Começou este ano'} · ${pop ? 'Farmácia Popular, grátis' : royal() ? 'por conta da Coroa' : `${R$(P(300))}/ano${kid ? ' (pais pagam)' : ''}`}` });
    if (!fora() && !royal() && !kid) items.push({ icon: '🏪', t: pop ? 'Comprar na farmácia do bairro' : 'Pegar na Farmácia Popular', s: pop ? `${R$(P(300))}/ano por remédio` : 'Grátis, com receita em dia', fn: act(SD.farmaciaPop) });
  }
  const top = `<div class="prof"><div class="pa" style="font-size:44px">🩺</div><div><h4>Minha saúde</h4><p>${B.esc(cob.t)}</p><p>🦷 Dentista: ${B.esc(ago(s.dt))} · 👁️ Oculista: ${B.esc(ago(s.ol))}</p></div></div>`;
  return { title: 'Minha saúde', top, items };
};
B.addMenu('health', { id: 'sd_minha', top: true, min: 3, item: G => {
  const s = st(G), cob = cobertura(G), lem = [];
  if (s.cr && s.dt != null && G.year - s.dt >= 2) lem.push('dente reclamando');
  else if (s.dt == null || G.year - s.dt >= 3) lem.push('dentista atrasado');
  if (G.me.age >= 30 && (s.ck == null || G.year - s.ck >= 4)) lem.push('check-up atrasado');
  return { icon: '🩺', t: 'Minha saúde', s: `${cob.curto} · ${lem.length ? lem.join(' · ') : 'plano, dentes, olhos e remédios'}`, go: true, fn: () => UI().push(SD.view) };
} });

// ======================================================================
// integração com o health.js (wrappers em tempo de execução)
// ======================================================================
const H = HL();
if (H) {
  // o plano agora fica na tela "Minha saúde" (com faixa etária e coparticipação)
  const v0 = H.view;
  if (typeof v0 === 'function') H.view = function () {
    const v = v0.apply(this, arguments);
    try { if (v && Array.isArray(v.items)) v.items = v.items.filter(it => !(it && typeof it.t === 'string' && /plano de saúde$/.test(it.t) && it.icon === '🩺')); } catch (e) { console.error('sd view', e); }
    return v;
  };
  // miopia e catarata: óculos, laser e cirurgia de verdade (sem risco de morrer por causa de grau)
  // criança no plano dos pais: o tratamento sai pelo plano (quem paga continua sendo a família)
  const t0 = H.treat;
  if (typeof t0 === 'function') H.treat = async function (id) {
    const G = B.G;
    if (id === 'miopia') {
      if (G.me.age < 21) return SD.oculista();
      const i = await UI().modal({ icon: '🤓', title: 'Miopia', text: `Grau: ${grauTxt(st(G).gr)}. Dá pra seguir de óculos ou lente, ou operar a laser.`, choices: [{ t: 'Ir ao oculista', cls: 'primary' }, { t: 'Cirurgia a laser' }, { t: 'Deixar como está' }] });
      return i === 0 ? SD.oculista() : i === 1 ? SD.laser() : null;
    }
    if (id === 'catarata') return SD.catarata();
    const tmp = !!(G && !G.flags.plan && G.me.age < 24 && st(G).pp);
    if (tmp) G.flags.plan = true;
    try { return await t0.apply(this, arguments); } finally { if (tmp && B.G === G) G.flags.plan = false; }
  };
  // consulta comum também conta como "última consulta"
  const c0 = H.checkup;
  if (typeof c0 === 'function') H.checkup = function () {
    const r = c0.apply(this, arguments);
    try { if (r && r.icon !== '🙄' && r.icon !== '💸' && B.G) st().cs = B.G.year; } catch (e) { console.error('sd checkup', e); }
    return r;
  };
}
// doença crônica (ou câncer) que aparece com o check-up em dia: pega cedo, já com tratamento
// (só vale no sorteio anual de doenças do health.js, que roda na ordem 20; eventos com diagnóstico têm o próprio texto)
let sorteio = null;
B.on('year', G => { sorteio = G; }, 19);
B.on('year', () => { sorteio = null; }, 21);
// o sorteio do health.js também "cura" sozinho: miopia some sem cirurgia (metade das crianças por ano) e catarata
// some de um ano pro outro. Miopia fica; a catarata que sumiu vira a cirurgia do mutirão (o texto do diário é trocado na ordem 22)
const cu0 = B.cure;
B.cure = function (id) {
  const G = B.G;
  if (sorteio && sorteio === G) {
    if (id === 'miopia') return false;
    if (id === 'catarata' && B.hasDisease('catarata')) SD._cat = G;
  }
  return cu0.apply(this, arguments);
};
const d0 = B.disease;
B.disease = function (id) {
  const r = d0.apply(this, arguments);
  try {
    const G = B.G, s = G && G.sd;
    if (r && sorteio === G && !G.dead && s && (MEDS[id] || id === 'cancer') && s.ck != null && G.year - s.ck <= 1 && G.me.age >= 18) {
      const d = G.dis.find(x => x.id === id);
      if (d && !d.treated) { d.treated = true; d.cedo = G.year; B.log(cedoTxt(id), 'good'); }
    }
  } catch (e) { console.error('sd disease', e); }
  return r;
};

// ======================================================================
// integração com eventos que já existem (para não duplicar nada)
// ======================================================================
const evById = id => B.EVENTS.find(e => e.id === id);
const seFalta = (id, faz) => { if (!evById(id) && B.tarde) B.tarde(faz); else faz(); }; // o arquivo do evento pode chegar depois (as ondas do index.html)
const addCond = (id, f) => seFalta(id, () => {
  const e = evById(id); if (!e) return;
  const c0 = e.cond;
  const w = G => { try { if (!f(G, st(G))) return false; } catch (er) { return false; } return !c0 || c0(G); };
  // o motor lê o código da condição para saber se o evento depende de emprego ou par: preserva o original
  w.toString = () => String(c0 || '');
  e.cond = w;
});
const afterChoice = (id, test, f) => seFalta(id, () => {
  const e = evById(id); if (!e || !Array.isArray(e.choices)) return;
  e.choices.forEach((ch, i) => {
    if (!ch || typeof ch.fx !== 'function') return;
    const src = typeof ch.t === 'function' ? String(ch.t) : String(ch.t || '');
    if (!(typeof test === 'function' ? test(i, src) : test.test(src))) return;
    const f0 = ch.fx;
    ch.fx = function (G, c) {
      const n0 = B.G ? B.G.dis.length : 0;
      const r = f0.apply(this, arguments);
      try { if (B.G && !B.G.dead) f(B.G, st(B.G), r, n0, i); } catch (er) { console.error('sd', id, er); }
      return r;
    };
  });
});
const afterAuto = (id, f) => {
  const e = evById(id); if (!e || typeof e.fx !== 'function') return;
  const f0 = e.fx;
  e.fx = function () { const r = f0.apply(this, arguments); try { if (B.G) f(B.G, st(B.G), r); } catch (er) { console.error('sd', id, er); } return r; };
};
// doença nova que o evento de check-up diagnosticou "cedo": começa já tratada
const novasTratadas = (G, n0) => { for (const d of G.dis.slice(n0)) if (MEDS[d.id] || d.id === 'cancer') { d.treated = true; d.cedo = G.year; } };
// dentista
afterAuto('ph_b_dentista', (G, s) => { s.dt = G.year; });
addCond('tn_aparelho', (G, s) => s.ap == null || s.ap === 'nao');
afterChoice('tn_aparelho', i => i <= 2, (G, s) => { s.tt = true; s.ap = G.year; s.apR = s.apR || G.year; });
afterChoice('tn_aparelho', i => i === 3, (G, s) => { s.tt = true; s.ap = 'nao'; });
addCond('ya_siso', (G, s) => s.si == null);
afterChoice('ya_siso', i => i === 0, (G, s) => { s.si = 'ok'; s.dt = G.year; });
afterChoice('ya_siso', i => i === 1, (G, s, r) => { if (r && r.c === 'good') { s.si = 'ok'; s.dt = G.year; } });
addCond('md_dentista', (G, s) => s.cr >= 1);
afterChoice('md_dentista', i => i <= 1, (G, s) => { s.cr = 0; s.cn++; s.dt = G.year; });
addCond('a_dentadura', (G, s) => s.pr === 'dentadura');
// olhos
addCond('tn_oculos', (G, s) => s.oc == null && !(G.me.av && G.me.av.glasses));
addCond('md_oculos', (G, s) => !s.pb);
afterChoice('md_oculos', () => true, (G, s) => { s.pb = s.pb || G.year; });
// check-ups de eventos
afterChoice('a_checkup', i => i === 0, (G, s, r, n0) => { s.ck = G.year; s.cs = G.year; novasTratadas(G, n0); });
afterChoice('a_checkup', i => i === 1, (G, s) => { s.cs = G.year; });
afterChoice('sn_exame', () => true, (G, s) => { s.ck = G.year; s.cs = G.year; });
afterChoice('ph_p_exame', i => i !== 1, (G, s) => { s.ck = G.year; s.cs = G.year; });
afterChoice('ya_crise_30', /check-up/i, (G, s) => { s.ck = G.year; s.cs = G.year; });
afterChoice('hol_niver_50', /check-up/i, (G, s) => { s.ck = G.year; s.cs = G.year; });
// "Remedinho todo dia": a pressão diagnosticada no cardiologista já sai com remédio
afterChoice('a_pressao_farmacia', i => i === 0, (G, s, r, n0) => { s.cs = G.year; for (const d of G.dis.slice(n0)) if (d.id === 'hipertensao') d.treated = true; });
// "saiu do plano da família" só para quem estava no plano da família
addCond('ya_plano_saude', (G, s) => s.pp !== false);
afterChoice('ya_plano_saude', () => true, (G, s) => { s.pp = false; if (G.flags.plan) s.pY = G.year; });

// ======================================================================
// eventos próprios (quase todos só no diário)
// ======================================================================
const ev = d => B.ev(d);
ev({
  id: 'sd_plano59', min: 59, max: 59, p: 0.85,
  cond: G => !!G.flags.plan && !fora(G) && !royal(),
  icon: '🧾', title: 'O boleto dos 59',
  text: () => `O boleto do plano chegou com a última mudança de faixa etária: agora são ${R$(P(SD.planoAno(59, !!st().cop)))} por ano. A boa notícia: depois dos 59, a lei não deixa o plano subir de preço por causa da idade. A má notícia é o boleto mesmo.`,
  choices: [
    { t: 'Pagar e chorar no banho', fx: () => { B.stat('hap', -2); return 'Você pagou. Daqui pra frente, só o reajuste anual, igual pra todo mundo. O choro no banho foi de graça.'; } },
    { t: 'Trocar por um plano com coparticipação', cond: () => !st().cop, fx: () => { st().cop = true; return 'Mensalidade 30% menor; em troca, cada consulta cobra um pedacinho. Você virou especialista em marcar tudo no mesmo dia.'; } },
    { t: 'Cancelar e ficar só com o SUS', fx: G => { G.flags.plan = false; st(G).cop = false; st(G).pY = null; return 'Você cancelou o plano. O posto do bairro te recebeu de volta com fila, cafezinho e a mesma enfermeira de sempre.'; } }
  ]
});
ev({
  id: 'sd_fio_dental', min: 18, max: 80, p: 0.06,
  cond: G => { const s = st(G); return s.dt != null && s.dt === G.year - 1 && s.pr !== 'dentadura'; },
  icon: '🦷',
  fx: () => fp('fio', [
    'Depois da última ida ao dentista, você jurou passar fio dental todo dia. A promessa durou onze dias, um recorde pessoal.',
    'Você comprou fio dental, enxaguante e uma escova elétrica. Três meses depois, a escova elétrica virou enfeite da pia, sem bateria e sem culpa.'
  ])
});
ev({
  id: 'sd_lente', min: 13, max: 70, p: 0.05,
  cond: G => st(G).oc === 'lente',
  icon: '👁️',
  fx: () => fp('lentev', [
    'Uma lente de contato caiu na pia do banheiro. Você desmontou o sifão com uma lanterna na boca. Achou. Não usou.',
    'Você dormiu de lente de contato e acordou com o olho parecendo um tomate. Prometeu nunca mais. Até a próxima festa.'
  ])
});
ev({
  id: 'sd_oculos_quebrou', min: 7, max: 90, p: 0.03, once: false,
  cond: G => { const s = st(G); return s.oc === 'oculos' && (G.flags.sd_oq == null || G.year - G.flags.sd_oq >= 10); },
  setup: G => { G.flags.sd_oq = G.year; return {}; },
  icon: '👓',
  fx: G => G.me.age < 18
    ? fp('oqk', ['Na educação física, uma bolada entortou seus óculos. Você passou a semana enxergando o mundo em diagonal até a ótica consertar.', 'Seus óculos foram parar no fundo da piscina do clube. O salva-vidas mergulhou três vezes e voltou com eles como quem traz um tesouro.'])
    : fp('oqa', ['A haste dos seus óculos quebrou e você consertou com fita adesiva. Ficou assim por oito meses. Virou estilo.', 'Você lavou o rosto, esqueceu que estava de óculos e eles foram parar no ralo. A ótica fez um par novo e um desconto de pena.'])
});
ev({
  id: 'sd_aparelho_pipoca', min: 10, max: 30, p: 0.12,
  cond: G => typeof st(G).ap === 'number',
  icon: '😁',
  fx: () => 'Você descobriu que pipoca e aparelho são inimigos mortais. Passou a sessão de cinema inteira catando casquinha de milho com a língua.'
});
ev({
  id: 'sd_central_plano', min: 25, max: 85, p: 0.04,
  cond: G => !!G.flags.plan && !royal(),
  icon: '☎️',
  fx: () => fp('central', [
    'Você ligou na central do plano para marcar consulta: quarenta minutos de espera, com uma gravação jurando que a sua ligação era muito importante. A consulta saiu para a semana seguinte, rapidinho.',
    'O plano pediu "autorização prévia" para um exame simples. Você mandou foto do pedido médico três vezes, por três aplicativos diferentes. Autorizado em dois dias.'
  ])
});
})();
