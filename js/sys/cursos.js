/* BoboLife — Cursos livres: idiomas até o Bobo Proficiency, profissionalizantes, cursinho para concurso, cursos online e terceira idade */
'use strict';
(function () {
const B = window.B;
const CS = (B.sys = B.sys || {}).cursos = {};
const UI = () => B.ui;
const act = fn => () => UI().act(fn);
const CR = () => B.sys.career;

// ---------- estado: G.cs = { cur, certs, lv, done, drop, u }; criado sob demanda (saves antigos não têm) ----------
const st = (G = B.G) => {
  if (!G.cs) G.cs = {};
  const s = G.cs;
  s.cur = s.cur || null; s.certs = s.certs || []; s.lv = s.lv || {}; s.done = s.done || {};
  return s;
};
const hasCert = (id, G = B.G) => !!(G && G.cs && (G.cs.certs || []).some(x => x.id === id));
// nível conquistado em curso (é o que vale para os "usos reais")
const lvCourse = (code, G = B.G) => (G && G.cs && G.cs.lv && G.cs.lv[code]) || 0;
// realeza na ativa (herdeiro ou monarca) tem tutores; nobre, deposto ou emérito vive como todo mundo
const royalOn = G => { const R = B.sys.royal; return !!(G.royal && (R && R.active ? R.active(G) : true)); };
const okG = G => !G.prison && !G.dead && !B.away() && !royalOn(G);
const isBR = G => !G.country || G.country === 'BR';
// país de nascimento (o sistema de viagens guarda; sem ele, vale o país atual) e a língua materna
const bornIn = G => { const T = B.sys.travel; try { if (T && T.born) return T.born(G); } catch (e) { } return (G.flags && G.flags.tr_born) || G.country || 'BR'; };
const natLang = G => B.lang(bornIn(G));
const concursado = G => !!(G.job && (B.jobDef(G.job.id) || {}).concurso);
const agendaFull = G => { const SP = B.sys.special; return SP && SP.agendaFull ? SP.agendaFull(G, 'job') : null; };
// quem paga a conta de um menor: "Seus pais" (plural) ou "Sua mãe"/"Seu pai" (singular)
const pais = () => { const ps = B.parents().filter(p => !p.away && p.alive !== false); if (!ps.length) return { q: 'Seus responsáveis', pl: true }; return ps.length === 1 ? { q: ps[0].g === 'f' ? 'Sua mãe' : 'Seu pai', pl: false } : { q: ps.every(p => p.g === 'f') ? 'Suas mães' : 'Seus pais', pl: true }; };
const parentHere = () => B.parents().some(p => !p.away && p.alive !== false);

// ---------- catálogo ----------
const LANG = {
  en: { n: 'Inglês', i: '🇬🇧', sk: 'ingles' }, es: { n: 'Espanhol', i: '🇪🇸', sk: 'espanhol' },
  fr: { n: 'Francês', i: '🇫🇷' }, ja: { n: 'Japonês', i: '🇯🇵', sk: 'japones' }, sign: { n: 'Libras', i: '🤟' },
  it: { n: 'Italiano', i: '🇮🇹' }, de: { n: 'Alemão', i: '🇩🇪' }, ko: { n: 'Coreano', i: '🇰🇷' }
};
const LV = ['Básico', 'Intermediário', 'Avançado', 'Fluente'];
const LV_SEM = [2, 2, 4, 4], LV_COST = [3000, 4500, 6000, 7500], LV_MIN = [8, 10, 12, 15], LV_GAIN = [8, 12, 16, 20];
const CAT = {};
const add = c => { CAT[c.id] = c; return c; };

Object.keys(LANG).forEach(code => {
  for (let n = 1; n <= 4; n++) {
    add({
      id: `cs_l_${code}_${n}`, n: `${LANG[code].n} · ${LV[n - 1]}`, i: LANG[code].i, cat: 'idioma', lang: code, lv: n,
      sem: LV_SEM[n - 1], cost: LV_COST[n - 1], min: LV_MIN[n - 1], gain: LV_GAIN[n - 1], skill: LANG[code].sk || null,
      certId: n === 4 ? `cs_bp_${code}` : null, certN: n === 4 ? `Bobo Proficiency em ${LANG[code].n}` : null,
      memo: n === 4 ? `Bobo Proficiency em ${LANG[code].n}` : null
    });
  }
});

[
  { id: 'cs_eletricista', n: 'Eletricista de instalações', i: '⚡', cat: 'prof', sem: 4, cost: 5200, min: 16, max: 75, job: 'eletricista', cert: 'Eletricista (curso livre)', desc: 'Fio vermelho, fio preto e muita fé no disjuntor.' },
  { id: 'cs_confeiteiro', n: 'Confeitaria e bolos', i: '🎂', cat: 'prof', sem: 2, cost: 2400, min: 14, max: 75, job: 'confeiteiro', skill: 'culinaria', gain: 12, cert: 'Confeitaria', desc: 'Brigadeiro é química. Bolo também.' },
  { id: 'cs_barbeiro', n: 'Barbeiro', i: '💈', cat: 'prof', sem: 2, cost: 2000, min: 15, max: 75, job: 'barbeiro', cert: 'Barbeiro', desc: 'Degradê perfeito e papo de futebol incluídos.' },
  { id: 'cs_maquiagem', n: 'Maquiagem profissional', i: '💄', cat: 'prof', sem: 2, cost: 2200, min: 15, max: 75, job: 'maquiador', cert: 'Maquiagem profissional', desc: 'Base, contorno e a arte de disfarçar a noite mal dormida.' },
  { id: 'cs_web', n: 'Programação web', i: '💻', cat: 'prof', sem: 4, cost: 5000, min: 14, max: 75, skill: 'programacao', gain: 14, cert: 'Desenvolvimento web', desc: 'Página de três linhas que leva três horas. Mas funciona.' },
  { id: 'cs_fotografia', n: 'Fotografia', i: '📷', cat: 'prof', sem: 2, cost: 2000, min: 14, max: 75, job: 'fotografo', skill: 'fotografia', gain: 12, cert: 'Fotografia', desc: 'Luz natural, regra dos terços e um primo pedindo desconto.' },
  { id: 'cs_design', n: 'Design gráfico', i: '🎨', cat: 'prof', sem: 4, cost: 5500, min: 16, max: 75, skill: 'desenho', gain: 10, cert: 'Design gráfico', desc: 'Logo que parece simples. Foram quarenta versões.' },
  { id: 'cs_cursinho', n: 'Cursinho para concurso', i: '📚', cat: 'concurso', sem: 4, cost: 8000, min: 17, max: 56, edu: 2, br: true, cert: 'Cursinho para concurso', memo: 'Terminou o cursinho para concurso', desc: 'Apostila de 900 páginas e um professor que grita "isso é cobrado!".' },
  { id: 'cs_online_excel', n: 'Excel do zero (online)', i: '📊', cat: 'online', sem: 2, cost: 400, min: 14, int: 1, cert: 'Excel do zero (online)', desc: 'Vídeos de nove minutos com quarenta minutos de propaganda.' },
  { id: 'cs_online_escrita', n: 'Escrita criativa (online)', i: '✍️', cat: 'online', sem: 2, cost: 500, min: 14, skill: 'escrita', gain: 8, cert: 'Escrita criativa (online)', desc: 'Você começou um romance. A aula acabou antes do capítulo um.' },
  { id: 'cs_online_pao', n: 'Pão caseiro em vídeo', i: '🥖', cat: 'online', sem: 2, cost: 300, min: 14, skill: 'culinaria', gain: 6, cert: 'Pão caseiro (online)', desc: 'O fermento é o protagonista.' },
  { id: 'cs_online_ioga', n: 'Ioga em 30 dias', i: '🧘', cat: 'online', sem: 2, cost: 350, min: 14, hap: 2, cert: 'Ioga em 30 dias (online)', desc: 'Dia 1: postura da árvore. Dia 2: você desistiu da árvore.' },
  { id: 'cs_idoso_info', n: 'Informática para 60+', i: '🖱️', cat: 'idoso', sem: 2, cost: 600, min: 60, cert: 'Informática para 60+', desc: 'Mandar figurinha, criar senha forte e não cair em golpe.' },
  { id: 'cs_uati', n: 'Universidade Aberta da Terceira Idade', i: '🏛️', cat: 'idoso', sem: 4, cost: 0, min: 60, br: true, hap: 6, int: 3, cert: 'UATI (Universidade Aberta da Terceira Idade)', memo: 'Se formou na Universidade Aberta da Terceira Idade', desc: 'Pública, de graça e com turma no ZapZap.' }
].forEach(d => add(Object.assign({ certId: d.id, certN: d.cert }, d)));

CS.CAT = CAT;
const byCat = cat => Object.values(CAT).filter(c => c.cat === cat && !c.lang);
const durTxt = c => (c.sem % 2 ? `${c.sem} semestres` : `${c.sem / 2} ${c.sem / 2 === 1 ? 'ano' : 'anos'}`);
const parcelOf = c => (c.cost ? B.price(Math.round(c.cost / (c.sem / 2))) : 0);
const priceTxt = (c, G = B.G) => (c.cost ? `${B.fmt(parcelOf(c))}/ano${G.me.age < 18 ? ' (pais pagam)' : ''}` : 'Grátis');

// ---------- idiomas ----------
// no Brasil, os cinco da casa; morando fora, o idioma local; no próprio país (ou onde se fala a sua língua), os internacionais.
// a língua materna nunca aparece (americano não faz Inglês Básico) e Libras, que é brasileira, só existe no Brasil
const BASE = ['en', 'es', 'fr', 'ja', 'sign'];
CS.langsFor = (G = B.G) => {
  const nat = natLang(G);
  if (isBR(G)) return BASE.filter(l => l !== nat);
  const loc = B.lang(G.country);
  if (loc !== nat && LANG[loc]) return [loc];
  return BASE.filter(l => l !== 'sign' && l !== nat && l !== loc);
};
// quanto você já sabe da língua (0-100): habilidade (inglês, espanhol, japonês) ou fluência de quem morou fora
const knowOf = (code, G = B.G) => {
  if (code !== 'sign' && natLang(G) === code) return 100;
  const L = LANG[code];
  let v = L && L.sk ? ((G.skills && G.skills[L.sk]) || 0) : 0;
  if (code !== 'sign') v = Math.max(v, (G.flags && G.flags['tr_flu_' + code]) || 0);
  return v;
};
// teste de nivelamento: quem já sabe começa adiante (o Fluente e o Bobo Proficiency só saem fazendo o curso)
const lvOf = (code, G = B.G) => Math.max(lvCourse(code, G), Math.min(3, Math.floor(knowOf(code, G) / 25)));
CS.lvOf = lvOf;

// ---------- cursos 60+: o dono é a Melhor idade (senior.js) ----------
// Informática para 60+ e a UATI existiam nos dois menus, com regras diferentes. Com o senior.js no jogo, a matrícula
// é lá (Atividades → Melhor idade) e o certificado de lá entra na lista daqui (G.cs.certs); sem ele, valem os daqui.
const SN_DONO = { cs_idoso_info: 'info', cs_uati: 'unati' };
const snTem = () => { const SN = B.sys.senior; return !!(SN && Array.isArray(SN.acts) && typeof SN.view === 'function'); };
const noSenior = c => !!(SN_DONO[c.id] && snTem());

// ---------- regras de matrícula: devolve o motivo de bloqueio ou null ----------
CS.why = (c, G = B.G) => {
  const s = st(G), a = G.me.age;
  if (noSenior(c)) return 'Fica em Ações → Melhor idade.';
  if (G.prison || B.away() || royalOn(G)) return 'Não dá para se matricular agora.';
  if (s.cur && s.cur.id === c.id) return 'Você já está matriculad' + B.o() + ' nele.';
  if (s.cur) return 'Um curso por vez: termine (ou tranque) o atual antes.';
  if (c.certId && hasCert(c.certId, G)) return 'Você já tem esse certificado.';
  if (c.lang && lvOf(c.lang, G) >= c.lv) return 'Você já passou desse nível.';
  if (c.lang && c.lv > 1 && lvOf(c.lang, G) < c.lv - 1) return `Termine o ${LV[c.lv - 2]} antes.`;
  if (c.br && !isBR(G)) return 'Este curso só existe no Brasil.';
  if (c.lang && !CS.langsFor(G).includes(c.lang)) return 'Aqui a língua é outra. Veja o curso do idioma local.';
  if (a < c.min) return c.min >= 60 ? 'Só para quem tem 60 anos ou mais.' : `Precisa ter ${c.min} anos.`;
  if (c.max && a > c.max) return c.cat === 'concurso' ? 'A turma é de quem ainda vai prestar concurso.' : 'A turma é de quem ainda vai trabalhar na área.';
  if (c.edu && G.edu.level < c.edu) return 'Precisa ter o ensino médio.';
  return null;
};

// menor de 18: pagam os pais (com pai ou mãe presentes) e, sem eles, a poupança da infância (B.sys.acts.famPay, nessa ordem);
// adulto paga do bolso
const payMoney = (v, minor) => {
  if (v <= 0) return true;
  if (!minor) return B.pay(v);
  const X = B.sys.acts;
  return !!(X && X.famPay && X.famPay(v));
};
const kidNo = c => {
  if (!parentHere()) return `Sem pai ou mãe por perto, e a sua poupança não cobre a mensalidade de ${c.n}.`;
  const P = pais();
  return `${P.q} ${P.pl ? 'disseram' : 'disse'} que a mensalidade de ${c.n} não cabe no orçamento deste ano.`;
};

CS.enroll = c => act(() => {
  const G = B.G, s = st(), minor = G.me.age < 18;
  const why = CS.why(c, G);
  if (why) return { t: why, icon: c.i, toast: true };
  if (B.used('cs_enroll') >= 2) return { t: 'A secretaria pediu que você esperasse o ano que vem para se matricular de novo.', icon: '🗓️', toast: true };
  const parcel = parcelOf(c), ks0 = G.kidSave || 0;
  if (parcel && !payMoney(parcel, minor)) return { t: minor ? kidNo(c) : 'Sem dinheiro para a primeira parcela. A matrícula fica para depois.', icon: '💸', toast: true };
  B.limit('cs_enroll', 2);
  s.cur = { id: c.id, done: 0, paid: 1, y: 0 };
  const dur = `Dura ${durTxt(c)}`, val = B.fmt(parcel);
  let t;
  if (!minor || !parcel) t = `Você se matriculou em ${c.n}. ${dur}${parcel ? `, com parcelas anuais de ${val}` : ', de graça'}.`;
  else if ((G.kidSave || 0) < ks0) {
    const P = pais();
    t = parentHere() ? `${P.q} te ${P.pl ? 'matricularam' : 'matriculou'} em ${c.n} e ${P.pl ? 'completaram' : 'completou'} a mensalidade com a sua poupança. ${dur}, ${val} por ano.`
      : `Seus responsáveis te matricularam em ${c.n} e pagaram com a sua poupança. ${dur}, ${val} por ano.`;
  }
  else {
    const P = pais(), v = (pl, sg) => (P.pl ? pl : sg);
    t = B.freshPick('cs_kidin', [
      `Você pediu tanto que ${P.q.toLowerCase()} te ${v('matricularam', 'matriculou')} em ${c.n}. ${dur}, e a mensalidade de ${val} por ano sai do bolso ${v(P.q === 'Suas mães' ? 'delas' : 'deles', P.q === 'Sua mãe' ? 'dela' : 'dele')}.`,
      `${P.q} te ${v('matricularam', 'matriculou')} em ${c.n}. ${dur}, ${val} por ano, e a frase "isso é um investimento" já virou resposta para tudo em casa.`,
      `Matrícula feita em ${c.n}! ${P.q} ${v('pagam', 'paga')} ${val} por ano e ${v('esperam', 'espera')}, no mínimo, um certificado na porta da geladeira.`
    ]);
  }
  return { t, icon: c.i, c: 'good', toast: true, keep: true };
});

CS.quit = () => act(() => {
  const G = B.G, s = st();
  if (!s.cur) return null;
  const c = CAT[s.cur.id] || { n: 'curso' };
  s.cur = null; s.drop = (s.drop || 0) + 1;
  if (G.me.age < 18) { const P = pais(); return { t: `Você saiu do curso de ${c.n}. ${P.q} ${P.pl ? 'lembraram' : 'lembrou'}, com todo o carinho, que a mensalidade não volta.`, icon: '⏸️', toast: true, keep: true }; }
  return { t: `Você trancou o curso de ${c.n}. Quem sabe ano que vem.`, icon: '⏸️', toast: true, keep: true };
});

// ---------- progresso anual (frequência, esforço e traços) ----------
const attendance = (G, c) => B.clamp(B.rand(40, 96) + (B.trait('esforcado') ? 8 : 0) - (B.trait('preguicoso') ? 20 : 0) - (c.cat === 'online' ? 12 : 0) - (G.me.hap < 30 ? 8 : 0));
const effort = (G, c) => B.clamp(B.rand(30, 85) + (B.trait('esforcado') ? 12 : 0) - (B.trait('preguicoso') ? 15 : 0) + Math.round((G.me.int - 50) / 6));
const dropChance = (G, c) => B.clamp((c.cat === 'online' ? 0.2 : 0.03) + (B.trait('preguicoso') ? 0.1 : 0) - (B.trait('esforcado') ? 0.02 : 0) + (G.me.hap < 25 ? 0.05 : 0), 0, 0.9);
const drop = (G, s, c, why) => { s.cur = null; s.drop = (s.drop || 0) + 1; B.log(why, 'bad'); };

const finish = (G, s, c) => {
  s.cur = null;
  s.done[c.id] = G.year;
  let t = `Você concluiu ${c.n}!${B.freshPick('cs_fim', ['', ' Na última aula teve bolo, e o professor esqueceu a faca.', ' A turma prometeu não perder contato. O grupo durou até quinta.', ' Você entregou a última prova e saiu devagar, porque agora não tinha mais aonde ir às terças.', ' O certificado veio com o seu nome certo, o que naquela secretaria é raro.'])}`;
  if (c.lang) {
    s.lv[c.lang] = Math.max(s.lv[c.lang] || 0, c.lv);
    B.stat('int', 2);
    // francês, italiano, alemão e coreano não têm habilidade própria: o curso conta na fluência do sistema de viagens
    if (!LANG[c.lang].sk && c.lang !== 'sign') G.flags['tr_flu_' + c.lang] = B.clamp((G.flags['tr_flu_' + c.lang] || 0) + c.gain);
    if (c.lv < 4) t += ` Próximo passo: ${LV[c.lv]} de ${LANG[c.lang].n}.`;
  }
  if (c.skill) B.skill(c.skill, c.gain);
  if (c.hap) B.stat('hap', c.hap);
  if (c.int) B.stat('int', c.int);
  if (c.certId && !hasCert(c.certId, G)) {
    s.certs.push({ id: c.certId, n: c.certN, y: G.year });
    t += ` Certificado: ${c.certN}.`;
  }
  if (c.memo) B.memory(c.memo, c.i);
  B.log(t, 'good');
};

const progLines = c => c.cat === 'online' ? [
  `${c.n}: você assistiu às aulas em velocidade 2x e entendeu em 0,5x. Na média, dá uma aula inteira.`,
  `${c.n}: mais um módulo concluído, com direito a selo de "Parabéns, aluno dedicado!" que a plataforma dá para todo mundo.`,
  `${c.n}: você pausou a aula para fazer um café e voltou na semana seguinte. Ainda assim, andou.`,
  `${c.n}: a aula travou aos 43 minutos, e você adivinhou o final. O teste confirmou.`,
  `${c.n}: a plataforma mandou um gráfico da sua evolução. É uma escada com dois degraus muito compridos.`,
  `${c.n}: a sua dúvida no fórum tinha onze curtidas e nenhuma resposta. Você descobriu e respondeu a si mesm${B.o()}.`
] : c.lang && c.lang !== 'sign' ? [
  `${c.n}: você já sonhou na língua. No sonho, também errava o plural.`,
  `${c.n}: a professora proibiu a língua de casa na sala. Nunca se ouviu tanto silêncio.`,
  `${c.n}: no diálogo em dupla, você fez ${B.g('o garçom', 'a garçonete')} pela quarta vez. Já sabe o cardápio inteiro.`,
  `${c.n}: você entendeu a letra de uma música inteira e preferia não ter entendido.`,
  `${c.n}: na prova oral, perguntaram o que você fez no domingo. Você inventou um domingo com o vocabulário que tinha.`,
  `${c.n}: você pediu desculpa pelo sotaque. A professora disse que era a melhor parte.`
] : [
  `${c.n}: mais um período de caderno, prova e café frio.`,
  `${c.n}: a turma começou com vinte e cinco pessoas e está com nove. Agora o professor sabe o nome de todo mundo.`,
  `${c.n}: você chegou cedo tantas vezes que ganhou a chave da sala. Abre, acende e liga o ventilador.`,
  `${c.n}: a prova prática foi na frente dos outros. A sua mão tremeu e fez certo.`,
  `${c.n}: a turma inteira passou de módulo e você também, por pouco.`,
  `${c.n} avançou. O professor disse "bem", o que, para ele, é muito.`,
  `${c.n}: período cheio de listas. A última foi feita no caminho da aula, e a letra mostra cada curva.`
];
const abandonLines = (G, c) => c.cat === 'online' ? [
  `O curso de ${c.n} parou nos 12%. A plataforma ainda manda e-mail de "sentimos sua falta". Ninguém responde.`,
  `Você não abriu mais as aulas de ${c.n}. O acesso expirou num domingo, e você ficou sabendo na quarta.`,
  `${c.n} ficou para trás: a aba do curso continua aberta no navegador, como um monumento.`
] : G.me.age < 18 ? [
  `Você implorou para sair de ${c.n} e ganhou a discussão. A mensalidade paga ninguém devolve, e isso vai ser lembrado no Natal.`,
  `Você faltou tanto ao curso de ${c.n} que a secretaria ligou para casa. Fim da matrícula, e começo de um sermão.`,
  `${c.n} ficou para trás: entre escola, dever de casa e celular, não sobrou espaço.`
] : [
  `Você faltou tanto ao curso de ${c.n} que a secretaria mandou um "até mais". Trancado.`,
  `Você largou ${c.n} no meio do ano. Ninguém sentiu falta, nem você.`,
  `${c.n} ficou para trás. A apostila continua na mochila, e a mochila continua indo com você para todo lugar.`
];
const stuckLine = c => B.freshPick('cs_stuck_' + (c.cat === 'online' ? 'on' : 'pr'), c.cat === 'online' ? [`${c.n}: a barra de progresso da plataforma não saiu do lugar este ano.`, `${c.n}: você assistiu à aula 4 três vezes, sempre pela primeira vez.`, `${c.n}: você organizou as pastas do curso, por cor. Aula, nenhuma.`] : [`${c.n}: você faltou demais e tirou nota baixa. Continua no mesmo lugar.`, `${c.n}: na chamada, os colegas respondem “faltou” por você, em coro. O módulo ficou para o ano que vem.`, `${c.n}: você vai refazer o módulo. O professor guardou a sua prova para usar de exemplo e não disse de quê.`]);

B.on('year', G => {
  const s = G.cs;
  if (!s || !s.cur || G.dead) return;
  const cur = s.cur, c = CAT[cur.id];
  if (!c) { s.cur = null; return; }
  // o curso espera: nada de aula na cadeia nem no espaço
  if (G.prison || B.away()) return;
  if (royalOn(G)) return drop(G, s, c, `Com a coroa vieram os tutores particulares, e o curso de ${c.n} ficou para trás.`);
  if ((c.br && !isBR(G)) || (c.lang && !CS.langsFor(G).includes(c.lang))) return drop(G, s, c, `Você se mudou e o curso de ${c.n} ficou para trás.`);
  cur.y = (cur.y || 0) + 1;
  const yrs = c.sem / 2, minor = G.me.age < 18;
  if (cur.paid < yrs) {
    const parcel = parcelOf(c);
    if (parcel > 0 && !payMoney(parcel, minor)) {
      if (minor) return drop(G, s, c, `${kidNo(c)} Matrícula trancada.`);
      return drop(G, s, c, `Você não conseguiu pagar a parcela de ${c.n}. A matrícula foi trancada.`);
    }
    cur.paid++;
  }
  const att = attendance(G, c), ef = effort(G, c);
  if (att < 35 || B.chance(dropChance(G, c))) return drop(G, s, c, B.freshPick('cs_aband_' + (c.cat === 'online' ? 'on' : minor ? 'kid' : 'ad'), abandonLines(G, c)));
  const adv = att >= 60 && ef >= 50 ? 2 : (att >= 45 || ef >= 60) ? 1 : 0;
  cur.done += adv;
  if (cur.done >= c.sem) return finish(G, s, c);
  if (adv) B.log(B.freshPick('cs_prog_' + (c.cat === 'online' ? 'on' : c.lang && c.lang !== 'sign' ? 'id' : 'pr'), progLines(c)));
  else B.log(stuckLine(c), 'bad');
}, 55);

// ---------- telas ----------
const row = (c, G = B.G) => {
  const why = CS.why(c, G);
  // adulto sem dinheiro para a primeira parcela: o item já avisa quanto falta (antes, só o toast depois do clique)
  const p = !why && G.me.age >= 18 ? parcelOf(c) : 0, falta = p > 0 && (G.money || 0) < p ? ` · faltam ${B.fmt(p - Math.max(0, G.money || 0))}` : '';
  return { icon: c.i, t: c.n, s: why || `${durTxt(c)} · ${priceTxt(c, G)}${falta}`, dis: !!why, fn: CS.enroll(c) };
};

CS.langView = code => () => {
  const G = B.G, items = [], lc = lvCourse(code, G), lk = lvOf(code, G);
  if (isBR(G)) items.push({ note: 'Do básico ao fluente, e no fim o Bobo Proficiency. Um nível por vez.' });
  else if (CS.langsFor(G).length > 1) items.push({ note: 'Aqui todo mundo fala a sua língua, então os cursos são de idiomas de fora.' });
  else items.push({ note: 'Morando fora, o curso de idioma é o da língua local.' });
  if (lk > lc && lk < 4) items.push({ note: `Teste de nivelamento: pelo que você já sabe, dá para começar direto no ${LV[lk]}.` });
  for (let n = 1; n <= 4; n++) items.push(row(CAT[`cs_l_${code}_${n}`]));
  if (hasCert(`cs_bp_${code}`)) items.push({ icon: '🏅', t: 'Bobo Proficiency', s: 'Conquistado', dis: true });
  return { title: LANG[code].n, items };
};

CS.certView = () => {
  const s = st();
  return { title: 'Certificados', items: s.certs.length ? s.certs.map(x => ({ icon: '📜', t: x.n, s: `Conquistado em ${x.y}` })) : [{ empty: 'Nenhum certificado ainda. Diploma não cai do céu, nem de curso online.' }] };
};

CS.examOpen = (G = B.G) => !!(G.flags && G.flags.cs_edital) && !(G.flags && G.flags.cs_edital_ok) && isBR(G) && !concursado(G);

// vaga de concurso que o cursinho libera: sem exigência de diploma acima do ensino médio
CS.pickConcurso = () => {
  const G = B.G;
  const ok = (B.JOBS || []).filter(d => d.concurso && !d.pt && (((d.req && d.req.edu) || 0) <= 2) && !(G.job && G.job.id === d.id) && !CR().check(d).length);
  return ok.length ? B.pick(ok) : null;
};

CS.exam = async () => {
  const G = B.G;
  if (!CS.examOpen(G)) return null;
  if (B.used('cs_exam') >= 1) return UI().toast('A prova só acontece uma vez por ano.', '📝');
  const full = agendaFull(G);
  if (full) return UI().toast(full, '🗓️');
  const q = await B.mini.quiz({ title: 'Prova do concurso', sub: 'Acerte 3 de 5 para passar.', n: 5, lvl: [2, 3], time: 16 });
  return UI().act(() => {
    if (!B.limit('cs_exam', 1)) return { t: 'A prova só acontece uma vez por ano.', icon: '📝', toast: true };
    const score = q.correct + (B.trait('sortudo') && !q.perdeuEmpate && B.chance(0.3) ? 1 : 0);
    if (score < 3) return { t: `Você acertou ${q.correct}/5 e não passou. O cursinho mandou um "a gente se vê no ano que vem".`, icon: '📝', c: 'bad', keep: true };
    const d = CS.pickConcurso();
    if (!d) return { t: 'Você passou, mas as vagas saíram todas para quem tinha diploma de sobra.', icon: '📝', c: 'bad', keep: true };
    const old = G.job && !CR().isPartTime() ? B.jobTitle() : null;
    B.setFlag('cs_edital_ok', true); B.setFlag('passouConcurso');
    const r = CR().hire(d, 'após passar no concurso');
    if (old && r && r.t) r.t = `Você pediu as contas como ${old} para tomar posse. ${r.t}`;
    return r;
  });
};

CS.view = () => {
  const G = B.G, s = st(G), items = [], langs = CS.langsFor(G), a = G.me.age, br = isBR(G);
  items.push({ note: a < 18 ? `Um curso por vez. Quem paga a mensalidade é a sua casa, e o progresso aparece no fim de cada ano.` : 'Um curso por vez. A matrícula é em parcelas anuais e o progresso acontece no fim de cada ano.' });
  const cc = s.cur && CAT[s.cur.id];
  if (cc) {
    items.push({ h: 'Em andamento' });
    items.push({ icon: cc.i, t: cc.n, s: `${s.cur.done}/${cc.sem} semestres · ${s.cur.paid}/${cc.sem / 2} parcela(s) paga(s)`, meter: { v: Math.round(s.cur.done / cc.sem * 100), c: '#4d7cfe' } });
    items.push({ icon: '⏸️', t: a < 18 ? 'Sair do curso' : 'Trancar matrícula', s: 'Para de frequentar (nada é devolvido)', fn: CS.quit() });
  }
  if (CS.examOpen(G)) items.push({ icon: '📝', t: 'Prova do concurso', s: 'O edital está aberto', hot: true, fn: CS.exam });
  if (langs.length) {
    items.push({ h: 'Idiomas' });
    langs.forEach(code => {
      const L = LANG[code], lv = lvOf(code, G);
      items.push({ icon: L.i, t: L.n, s: hasCert(`cs_bp_${code}`, G) ? 'Bobo Proficiency conquistado' : lv ? `Nível: ${LV[lv - 1]}` : 'Ainda não começou', go: true, fn: () => UI().push(CS.langView(code)) });
    });
  }
  items.push({ h: 'Profissionalizantes' });
  byCat('prof').forEach(c => items.push(row(c, G)));
  if (br && a >= 15) { items.push({ h: 'Concurso' }); byCat('concurso').forEach(c => items.push(row(c, G))); }
  items.push({ h: 'Cursos online' });
  byCat('online').forEach(c => items.push(row(c, G)));
  if (a >= 50) {
    items.push({ h: 'Terceira idade' });
    const idoso = byCat('idoso').filter(c => br || !c.br);
    idoso.filter(c => !noSenior(c)).forEach(c => items.push(row(c, G)));
    // os da Melhor idade: um atalho para lá (a partir dos 60), em vez de uma segunda matrícula com regra diferente
    const deLa = idoso.filter(noSenior);
    if (deLa.length) items.push(a >= 60 && !G.prison && !B.away()
      ? { icon: B.g('👴', '👵'), t: 'Informática e UATI', s: 'Ficam em Melhor idade: um módulo ou semestre por ano, com certificado', go: true, fn: () => UI().push(B.sys.senior.view) }
      : { icon: '🏛️', t: 'Informática e UATI', s: 'A partir dos 60, em Ações → Melhor idade', dis: true });
  }
  items.push({ h: 'Certificados', r: `${s.certs.length}` });
  items.push({ icon: '📜', t: 'Ver certificados', s: s.certs.length ? 'Sua lista de conquistas' : 'Nenhum ainda', go: true, fn: () => UI().push(CS.certView) });
  return { title: 'Cursos', items };
};

B.addMenu('acts', {
  id: 'cs_cursos', order: 45, min: 8, top: true,
  cond: G => !royalOn(G),
  item: G => {
    const s = st(G), cc = s.cur && CAT[s.cur.id];
    const sub = CS.examOpen(G) ? 'Edital aberto: a prova do concurso está aqui' : cc ? `Em andamento: ${cc.n}` : s.certs.length ? `${s.certs.length} certificado(s) · idiomas, profissões e mais` : G.me.age < 14 ? `Idiomas (${B.quemCria('paga', 'pagam')})` : 'Idiomas, profissões e mais';
    return { icon: '🎓', t: 'Cursos', s: sub, go: true, fn: () => UI().push(CS.view) };
  }
});

// ---------- usos reais: eventos automáticos (vão para o diário, sem popup) ----------
const pixW = G => (isBR(G) ? 'Pix' : 'transferência');
const uses = [
  { id: 'cs_ev_ing_viagem', min: 16, p: 0.08, cond: G => okG(G) && lvCourse('en', G) >= 2 && natLang(G) !== 'en', cd: 4, max: 3,
    fx: G => { B.stat('hap', 2); return B.freshPick('cs_ing', [
      'Numa viagem, o taxista não falava a sua língua. Você negociou a corrida em inglês e ainda ganhou dica de restaurante.',
      'No aeroporto, a atendente perguntou o motivo da viagem em inglês. Você respondeu sem gaguejar, e o "have a nice trip" no fim pareceu elogio pessoal.',
      'Um turista perdido te pediu informação em inglês. Você indicou o caminho certo e ficou com cara de quem mora em Nova York.',
      'Você foi a um stand-up em inglês e riu das piadas na hora certa. Seu amigo riu dez segundos depois, olhando para você.']); } },
  { id: 'cs_ev_libras_banco', min: 14, p: 0.05, cond: G => okG(G) && isBR(G) && lvCourse('sign', G) >= 1, cd: 3, max: 3,
    fx: G => {
      const p = B.newNpc({ rel: 'conhecido', age: B.rand(18, 82), bond: 55 });
      B.stat('karma', 4); B.stat('hap', 2);
      const nm = B.first(p);
      const quem = p.age >= 60 ? B.gp(p, 'um senhor surdo', 'uma senhora surda') : p.age >= 30 ? B.gp(p, 'um homem surdo', 'uma mulher surda') : B.gp(p, 'um rapaz surdo', 'uma moça surda');
      return { t: B.freshPick('cs_libras', [
        `Na fila do banco, o caixa não entendia ${quem}. Você traduziu em Libras e resolveu tudo. Desde então ${nm} virou ${B.gp(p, 'seu conhecido', 'sua conhecida')} e te manda bom-dia todo dia.`,
        `O cartão de ${quem} ficou preso no caixa eletrônico, e o segurança só sabia falar mais alto. Você resolveu em Libras em um minuto e saiu de lá com ${B.gp(p, 'um conhecido novo', 'uma conhecida nova')}: ${nm}.`,
        `Na lotérica, ${quem} tentava explicar que tinha esquecido o documento e ninguém entendia. Você traduziu em Libras e a fila inteira aplaudiu. ${nm} agradeceu com um joinha caprichado.`,
        `No posto de saúde, ${quem} não conseguia explicar os sintomas para a recepção. Você traduziu em Libras e a consulta enfim andou. ${nm} prometeu te levar um bolo.`
      ]), c: 'good' };
    } },
  { id: 'cs_ev_bolo', min: 14, p: 0.12, cond: G => okG(G) && hasCert('cs_confeiteiro', G), cd: 2, max: 4,
    setup: () => { const a = B.pick(B.npcs(['mae', 'pai', 'irmao', 'avo', 'amigo', 'melhoramigo', 'namorado', 'noivo', 'conjuge', 'filho', 'neto']).filter(p => !p.away && p.age >= 4)); return a ? { a } : null; },
    fx: (G, c) => { B.bond(c.a, 6); B.stat('hap', 2); return { t: B.freshPick('cs_bolo', [
      `Você fez o bolo de aniversário de ${B.first(c.a)} do zero. Ficou torto, mas o brigadeiro salvou.`,
      `O bolo de aniversário de ${B.first(c.a)} saiu perfeito. Até a vela ficou reta.`,
      `${B.first(c.a)} soprou a vela e pediu bis da receita para o ano que vem. Você aceitou.`,
      `O bolo de ${B.first(c.a)} tinha três andares e a inclinação de uma torre famosa. Foi devorado antes de cair.`]), c: 'good' }; } },
  { id: 'cs_ev_foto', min: 18, p: 0.08, cond: G => okG(G) && hasCert('cs_fotografia', G), cd: 2, max: 3,
    fx: G => { B.earn(B.price(900)); return B.freshPick('cs_foto', [
      'Um primo se casou e você fotografou a festa inteira. Pagou mal, mas com docinho na conta.',
      'Você fotografou o aniversário de quinze anos da vizinha. A família pediu cinco cópias e um álbum.',
      'Um cliente pediu ensaio de casal no pôr do sol. Você fez a foto perfeita, e o casal brigou porque o namorado piscou.']); } },
  { id: 'cs_ev_web_familia', min: 18, p: 0.07, cond: G => okG(G) && hasCert('cs_web', G), cd: 2, max: 3,
    setup: () => { const a = B.pick(B.npcs(['pai', 'mae', 'tio', 'avo', 'irmao']).filter(p => !p.away && p.age >= 18)); return a ? { a } : null; },
    fx: (G, c) => { B.bond(c.a, 6); B.stat('int', 1); const nm = B.first(c.a), ele = B.gp(c.a, 'ele', 'ela'); return { t: B.freshPick('cs_web', [
      `${nm} ligou ${B.gp(c.a, 'desesperado', 'desesperada')}: o banco não deixava entrar no app. Você resolveu em quatro minutos e virou o gênio da família.`,
      `${nm} mandou print de uma mensagem de erro com cinco pontos de exclamação. Você explicou o que era num áudio de um minuto, e ${ele} ficou ${B.gp(c.a, 'impressionado', 'impressionada')}.`,
      `A impressora da casa de ${nm} parou pela terceira vez. Você desligou e ligou de novo, e agora ${ele} jura que você é ${B.g('técnico', 'técnica')} de informática.`
    ]), c: 'good' }; } },
  // vale o certificado daqui ou o da Melhor idade (senior.js grava o mesmo id; saves antigos só têm a flag sn_digital)
  { id: 'cs_ev_golpe_vovo', min: 60, p: 0.12, cond: G => okG(G) && (hasCert('cs_idoso_info', G) || !!(G.flags && G.flags.sn_digital)), cd: 3, max: 3,
    fx: G => { B.stat('hap', 2); return B.freshPick('cs_golpe', [
      `Chegou mensagem: "${B.g('Vô', 'Vó')}, troquei de número, me faz um ${pixW(G)} urgente?" ${B.npcs('neto').length ? 'Você lembrou da aula: golpe sempre tem pressa. Perguntou o nome do seu cachorro, e a conversa acabou.' : 'Você não tem neto. Perguntou como ia a escola e segurou o golpista por quarenta minutos.'} Nada saiu da conta.`,
      'Uma ligação dizia que sua conta seria bloqueada. Você desligou e ligou para o banco pelo número do cartão. Era golpe.',
      'Apareceu um link de "prêmio" no celular. Você lembrou da professora do curso: "se é bom demais, é golpe". Apagou sem clicar.',
      'Você ensinou a turma a criar senha forte. Agora metade usa a mesma: o nome do cachorro com um ponto de exclamação.']); } },
  { id: 'cs_ev_design_logo', min: 16, p: 0.06, cond: G => okG(G) && hasCert('cs_design', G), cd: 2, max: 3,
    fx: G => { B.earn(B.price(400)); const br = isBR(G), coisa = br ? 'pastel' : 'sanduíche'; return B.freshPick('cs_design', [
      `A ${br ? 'barraca de pastel' : 'lanchonete'} da esquina pediu um logo. Você entregou um ${coisa} com cara de sol. Pagaram na hora e pediram sigilo sobre o ${coisa}.`,
      `A padaria do bairro quis um cartaz de promoção. Você fez em duas horas e o ${br ? 'pão de queijo' : 'croissant'} ganhou fonte própria.`,
      `Um vizinho pediu a identidade visual do ${br ? 'bloco de carnaval' : 'time de boliche'} dele. Ficou tão bom que ele já encomendou a do ano que vem.`]); } },
  { id: 'cs_ev_japones_anime', min: 12, p: 0.05, cond: G => okG(G) && lvCourse('ja', G) >= 1 && natLang(G) !== 'ja', cd: 3, max: 2,
    fx: G => { B.stat('hap', 2); return B.freshPick('cs_anime', [
      'Você entendeu uma piada de anime sem legenda. Riu sozinh' + B.o() + ' na sala, e pediram para voltar a cena.',
      'No anime, a personagem fez um trocadilho em japonês. Você riu, e o resto da sala só entendeu depois que você explicou.',
      'Você leu a placa de um restaurante japonês sem ajuda do celular. O atendente ficou impressionado, mas o pedido veio errado.']); } }
];
// rolagem própria (não disputa as 3 vagas automáticas do sorteio de eventos): no máximo 1 uso por ano,
// cada um com cooldown (cd) e teto por vida (max); tudo vai para o diário
B.on('year', G => {
  // save antigo com o curso da Melhor idade (só a flag sn_digital): cria o estado daqui para o golpe evitado
  if (!okG(G) || !(G.cs || (G.flags && G.flags.sn_digital))) return;
  const s = st(G);
  s.u = s.u || {};
  for (const u of B.shuffle(uses.slice())) {
    if (G.me.age < u.min) continue;
    const r = s.u[u.id] || { y: -99, n: 0 };
    if (r.n >= u.max || G.year - r.y < u.cd) continue;
    if (u.cond && !u.cond(G)) continue;
    if (!B.chance(u.p)) continue;
    const c = u.setup ? u.setup(G) : {};
    if (!c) continue;
    const out = u.fx(G, c);
    r.y = G.year; r.n++; s.u[u.id] = r;
    if (typeof out === 'string') B.log(out); else if (out) B.log(out.t, out.c || '');
    return;
  }
}, 60);

// ---------- ofertas de vaga: certificado libera a contratação (popup, uma vez por vida) ----------
[
  ['cs_barbeiro', 'barbeiro', () => 'Uma barbearia do bairro precisa de alguém com tesoura na mão e papo bom. O certificado de barbeiro chamou atenção.'],
  ['cs_maquiagem', 'maquiador', () => `Um salão de beleza procura ${B.g('maquiador fixo', 'maquiadora fixa')} para noivas e formaturas. Seu certificado de maquiagem foi o diferencial.`],
  ['cs_confeiteiro', 'confeiteiro', () => 'Uma confeitaria de bairro perdeu a confeiteira de anos e precisa de alguém. O seu certificado de confeitaria pesou.'],
  ['cs_fotografia', 'fotografo', () => `Uma agência de eventos quer ${B.g('um fotógrafo fixo', 'uma fotógrafa fixa')}. O certificado de fotografia impressionou na entrevista.`],
  ['cs_eletricista', 'eletricista', () => 'Uma construtora contrata eletricistas e o certificado de curso livre conta pontos. Não é diploma técnico, mas ninguém perguntou.']
].forEach(([cid, jid, txt]) => {
  const d0 = () => B.jobDef(jid);
  B.ev({
    id: 'cs_oferta_' + jid, min: 18, max: 62, p: 0.12, once: true,
    cond: G => okG(G) && hasCert(cid, G) && (!G.job || CR().isPartTime()) && !G.flags.retired && !agendaFull(G) && !!d0(),
    icon: d0() ? d0().icon : '🎓', title: 'Oferta de emprego',
    text: () => `${txt()} Salário inicial: ${B.fmt(B.price(d0().ladder[0][1]))} por ano.`,
    choices: [
      { t: 'Aceitar', fx: () => CR().hire(d0(), 'graças ao curso') },
      { t: 'Agradecer e recusar', fx: () => ({ t: 'Você agradeceu e disse que ia pensar. A vaga foi para outra pessoa.', c: '' }) }
    ]
  });
});

// ---------- cursinho concluído: edital aberto (popup uma vez por vida; vale também para quem já trabalha) ----------
B.ev({
  id: 'cs_edital', min: 18, max: 60, p: 0.2, once: true,
  cond: G => okG(G) && isBR(G) && hasCert('cs_cursinho', G) && !G.flags.cs_edital && !concursado(G),
  icon: '📢', title: 'Saiu o edital',
  text: () => `Um concurso abriu inscrições e o cursinho mandou mensagem: "Você está ${B.g('pronto', 'pronta')}." A prova é em algumas semanas.`,
  choices: [
    { t: 'Me inscrever', fx: () => { B.setFlag('cs_edital', true); return { t: 'Inscrição feita! A prova fica em Ações → Cursos. Agora é revisar a apostila e torcer para não cair no dia do casamento da prima.', c: 'good' }; } },
    { t: 'Deixar pra lá', fx: () => ({ t: 'Você fechou o edital e voltou para o celular. A apostila de 900 páginas virou peso de porta.', c: '' }) }
  ]
});

})();
