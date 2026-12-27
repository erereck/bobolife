/* BoboLife — viagens e vida no exterior (pacote tr_): choque cultural, saudade, mochilão e ligações para casa */
'use strict';
(function () {
const B = window.B;
const TR = (B.sys = B.sys || {}).travel = {};
const P = x => B.price(x), R$ = x => B.fmt(x);
const o = () => B.o();

// ======================================================================
// PAÍSES — nomes, artigos, gentílicos, idiomas (com fallback para qualquer país novo)
// ======================================================================
const C = k => (B.COUNTRIES && B.COUNTRIES[k]) || null;
const cname = k => (C(k) && C(k).name) || 'uma terra distante';
const cflag = k => (C(k) && C(k).flag) || '🏳️';
const clang = k => (C(k) && C(k).lang) || 'pt';
const cityOf = k => { const c = C(k); return c && Array.isArray(c.cities) && c.cities.length ? B.pick(c.cities) : null; };
const onde = k => { const ci = cityOf(k); return ci ? `Em ${ci}` : B.cap(noP(k)); };

const ART = { BR: 'o', PT: '', US: 'os', AR: 'a', JP: 'o', IT: 'a', FR: 'a', DE: 'a', ES: 'a', MX: 'o', GB: 'o', CA: 'o', AO: '', KR: 'a', AU: 'a', BO: 'o' };
const art = k => {
  const c = C(k);
  if (c && typeof c.art === 'string') return c.art;
  if (ART[k] != null) return ART[k];
  const n = (c && c.name) || '';
  if (/^(Reino|Império|Principado|Grão-Ducado|Ducado|Sultanato|Emirado|Estado|Arquipélago)\b/.test(n)) return 'o';
  if (/^(Estados|Países|Emirados)\b/.test(n)) return 'os';
  if (/^Ilhas\b/.test(n)) return 'as';
  if (/^(República|Federação|Confederação|Comunidade|Ilha|Terra)\b/.test(n)) return 'a';
  if (/a$/.test(n)) return 'a';
  return '';
};
const PREP = { em: { o: 'no', a: 'na', os: 'nos', as: 'nas', '': 'em' }, de: { o: 'do', a: 'da', os: 'dos', as: 'das', '': 'de' }, para: { o: 'para o', a: 'para a', os: 'para os', as: 'para as', '': 'para' } };
const noP = k => PREP.em[art(k)] + ' ' + cname(k);     // "no Japão", "em Portugal"
const doP = k => PREP.de[art(k)] + ' ' + cname(k);     // "do Japão", "de Portugal"
const praP = k => PREP.para[art(k)] + ' ' + cname(k);  // "para o Japão", "para Portugal"

const DEM = { BR: ['brasileiro', 'brasileira'], PT: ['português', 'portuguesa'], US: ['americano', 'americana'], AR: ['argentino', 'argentina'], JP: ['japonês', 'japonesa'], IT: ['italiano', 'italiana'], FR: ['francês', 'francesa'], DE: ['alemão', 'alemã'], ES: ['espanhol', 'espanhola'], MX: ['mexicano', 'mexicana'], GB: ['britânico', 'britânica'], CA: ['canadense', 'canadense'], AO: ['angolano', 'angolana'], KR: ['coreano', 'coreana'], AU: ['australiano', 'australiana'], BO: ['bobônio', 'bobônia'] };
const dem = (k, g) => { const d = DEM[k] || (C(k) && Array.isArray(C(k).dem) ? C(k).dem : null); return d ? d[g === 'f' ? 1 : 0] : null; };

const LNAME = { pt: 'português', en: 'inglês', es: 'espanhol', ja: 'japonês', it: 'italiano', fr: 'francês', de: 'alemão', ko: 'coreano', bo: 'bobonês' };
const lname = lg => LNAME[lg] || 'a língua local';
const LSK = { en: 'ingles', es: 'espanhol', ja: 'japones' };

// nomes por país, à prova de país sem lista de nomes
const fname = (g, k) => { try { const n = B.firstName(g, k); if (n) return n; } catch (e) { } return B.firstName(g, 'BR'); };
const sname = k => { try { const n = B.lastName(k); if (n) return n; } catch (e) { } return B.lastName('BR'); };
const mkNpc = (k, op = {}) => {
  const g = op.g || (B.chance(0.5) ? 'm' : 'f');
  return B.newNpc(Object.assign({}, op, { g, first: op.first || fname(g, k), last: op.last != null ? op.last : sname(k), extra: Object.assign({ tr_from: k }, op.extra || {}) }));
};
const prefG = () => (B.sys.people && B.sys.people.prefG) ? B.sys.people.prefG() : (B.me().g === 'm' ? 'f' : 'm');
const ageNear = (lo = -4, hi = 4, min = 18) => B.clamp(B.age() + B.rand(lo, hi), min, 95);
const otherCountries = (...not) => Object.keys(B.COUNTRIES || {}).filter(k => !not.includes(k));
const tag = k => `${cflag(k)} ${cname(k)}`;
const lista = a => a.length <= 1 ? (a[0] || '') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1];
// onde você convive lá fora: trabalho, escola ou vizinhança (emigrar zera o emprego; aposentado não tem escritório)
const roda = G => (G.job ? (B.mesa(G) ? 'o escritório inteiro' : 'todo mundo do trabalho') : B.inSchool() ? 'a turma inteira' : 'a vizinhança inteira');
const colegas = G => (G.job ? 'Seus colegas' : B.inSchool() ? 'Seus colegas de turma' : 'Seus vizinhos');
const umColega = G => (G.job ? 'Um colega' : B.inSchool() ? 'Um colega de turma' : 'Um vizinho');

// ======================================================================
// ESTADO — país de nascimento, anos fora, saudade, fluência
// G.flags: tr_born, tr_cur, tr_here (anos no país atual), tr_prev, tr_fora (anos fora), tr_back (ano da volta), tr_saud (0-100), tr_flu_<idioma>
// ======================================================================
const guessBorn = G => {
  try {
    const t = (G.log && G.log[0] && G.log[0].items && G.log[0].items[0] && G.log[0].items[0].t) || '';
    if (/nasceu/i.test(t)) for (const k in B.COUNTRIES) { const c = B.COUNTRIES[k]; if (t.includes(c.name + ' ' + c.flag)) return k; }
    const m = (G.moments || []).find(x => /^Nasceu em /.test(x.t || ''));
    if (m) { const cid = m.t.replace(/^Nasceu em /, ''); for (const k in B.COUNTRIES) if ((B.COUNTRIES[k].cities || []).includes(cid) && k === G.country) return k; for (const k in B.COUNTRIES) if ((B.COUNTRIES[k].cities || []).includes(cid)) return k; }
  } catch (e) { }
  return G.country || 'BR';
};
const born = (G = B.G) => {
  if (!G || !G.flags) return 'BR';
  let b = G.flags.tr_born;
  if (!b || !C(b)) b = G.flags.tr_born = guessBorn(G);
  return b;
};
const fora = (G = B.G) => !!(G && G.me && G.country && G.country !== born(G));
const hereYrs = (G = B.G) => G.flags.tr_cur === G.country ? (G.flags.tr_here || 0) : 0;
const isBR = (G = B.G) => born(G) === 'BR';
const native = (G, k) => clang(k) === clang(born(G));
const flu = (G = B.G, k = G.country) => {
  if (native(G, k)) return 100;
  const lg = clang(k), sk = LSK[lg];
  if (sk) return B.skill(sk);
  return B.clamp(G.flags['tr_flu_' + lg] || 0);
};
const learn = (d, G = B.G, k = G.country) => {
  if (native(G, k)) return 0;
  const lg = clang(k), sk = LSK[lg];
  if (sk) return B.skill(sk, d);
  const key = 'tr_flu_' + lg;
  G.flags[key] = B.clamp((G.flags[key] || 0) + d);
  return G.flags[key];
};
const saud = d => { const f = B.G.flags; if (d) f.tr_saud = B.clamp((f.tr_saud || 0) + d); return f.tr_saud || 0; };
const saudWord = () => { const s = saud(0); return s >= 70 ? 'saudade apertando' : s >= 40 ? 'com saudade' : 'saudade sob controle'; };
const famHome = () => B.npcs(['mae', 'pai', 'avo', 'irmao']).filter(p => !p.away);
// "viajou" = viajou há pouco (até 2 anos) ou mora fora: quem viajou uma vez aos 20 não tem mala extraviada aos 74
const tripsN = G => (G.flags.trips || 0) + (G.flags.tr_mochila || 0) + (G.flags.tr_fora || 0);
const viajou = (G = B.G) => fora(G) || tripsN(G) !== (G.flags._tripsSeen || 0) || (G.flags.lastTripY != null && G.year - G.flags.lastTripY <= 2);
// marca o ano da última viagem sempre que o contador de viagens (ou mochilão) anda
B.on('afterYear', G => { if (!G || !G.flags) return; const t = tripsN(G); if (t !== (G.flags._tripsSeen || 0)) { G.flags._tripsSeen = t; G.flags.lastTripY = G.year; } }, 2);

TR.frio = (G = B.G) => coldIn(G.country, G.city); TR.born = born; TR.abroad = fora; TR.flu = flu; TR.learn = learn; TR.noP = noP; TR.doP = doP; TR.praP = praP; TR.dem = dem; TR.saudade = () => saud(0);

// clima: um país novo pode declarar { cold: true/false }
const COLD = { US: 1, JP: 1, FR: 1, DE: 1, GB: 1, CA: 1, KR: 1 };
const WARM_CITY = /Miami|Orlando|Los Angeles|Houston|Las Vegas|Nápoles|Málaga|Sevilha|Cancún/;
const COLD_CITY = /Bariloche|Mendoza|Milão|Sapporo|Calgary|Montreal|Edimburgo/;
const coldIn = (k, city) => { const c = C(k); if (c && typeof c.cold === 'boolean') return c.cold; if (city && WARM_CITY.test(city)) return false; if (city && COLD_CITY.test(city)) return true; return !!COLD[k]; };

// já viu neve: nasceu no frio, morou no frio antes da mudança mais recente, ou foi lá de intercâmbio ou passeio
const FRIOS = /Estados Unidos|Japão|França|Alemanha|Inglaterra|Reino Unido|Canadá|Coreia|Bobolândia do Norte|\bneve\b|Antártida|Everest|Bariloche/;
const viuNeve = G => { const f = G.flags, h = hereYrs(G), frio = coldIn(G.country, G.city); return coldIn(born(G)) || (f.tr_frio != null && (!frio || G.year - f.tr_frio > h)) || (G.moments || []).some(m => m && FRIOS.test(m.t || '') && !(frio && /^(Mudou-se|Emigrou)/.test(m.t) && G.me.age - m.age <= h)); };
TR.viuNeve = viuNeve;

// comida de casa (saudade)
const COMFORT = {
  BR: ['feijão', 'pão de queijo', 'brigadeiro', 'coxinha', 'farofa', 'pastel de feira', 'açaí', 'arroz com feijão da mãe', 'pão francês quentinho', 'goiabada com queijo', 'requeijão', 'café coado'],
  PT: ['pastel de nata', 'bacalhau', 'caldo verde', 'bifana'], US: ['panqueca com xarope', 'torta de maçã', 'macarrão com queijo'],
  AR: ['empanada', 'doce de leite', 'alfajor', 'assado de domingo'], JP: ['lámen', 'onigiri', 'sopa de missô'], IT: ['massa da nonna', 'pizza de verdade', 'tiramisù'],
  FR: ['croissant', 'baguete fresquinha', 'queijo fedido'], DE: ['pretzel', 'salsicha com mostarda', 'pão preto'], ES: ['paella', 'tortilha de batata', 'churros'],
  MX: ['taco de rua', 'guacamole', 'tamale'], GB: ['chá com leite', 'torta de carne', 'peixe com batata'], CA: ['xarope de bordo', 'poutine'],
  AO: ['funje', 'moamba de galinha', 'kizaca'], KR: ['kimchi', 'bibimbap', 'tteokbokki'], AU: ['torta de carne', 'pavlova'],
  BO: ['chá das cinco com bolinho real', 'torta da coroação', 'sopa de nabo do palácio']
};
const comida = (G = B.G) => B.pick(COMFORT[born(G)] || ['a comida da sua mãe', 'o tempero de casa', 'aquele prato de domingo']);

// palavras para o sotaque (idioma do país atual)
const SOTAQ = { en: '"squirrel"', es: '"ferrocarril"', ja: '"tsu"', it: '"gnocchi"', fr: '"grenouille"', de: '"Eichhörnchen"', ko: '"eo" e "o" (que você jura que são iguais)', pt: '"pão" e "coração"', bo: '"Bobônia" com os três acentos no lugar certo' };
// palavras que escapam na volta (idioma do país de onde você voltou)
const ESCAPA = { en: 'tipo... sorry', es: '¿cómo se dice?', ja: 'sumimasen', it: 'allora', fr: 'oh là là', de: 'genau', ko: 'daebak', pt: 'pá, isso é bué fixe', bo: 'com a devida vênia' };
const HI = { en: 'Hello', es: '¡Hola!', ja: 'Konnichiwa', it: 'Ciao', fr: 'Bonjour', de: 'Hallo', ko: 'Annyeong', pt: 'Olá' };

// ======================================================================
// CICLO DE VIDA
// ======================================================================
B.on('newLife', (G, legacy, old) => {
  let b = G.country;
  if (legacy && old) {
    try {
      const kid = (old.npcs || []).find(p => p.rel === 'filho' && p.first === G.me.first && p.age === G.me.age);
      const of = old.flags || {};
      if (kid && kid.tr_born && C(kid.tr_born)) b = kid.tr_born;
      else if (of.tr_cur === old.country && of.tr_here != null && G.me.age > of.tr_here && of.tr_prev && C(of.tr_prev)) b = of.tr_prev;
    } catch (e) { }
  }
  const f = G.flags;
  f.tr_born = b; f.tr_cur = G.country;
  f.tr_here = legacy ? Math.min(G.me.age, (old && old.flags && old.flags.tr_cur === G.country && old.flags.tr_here != null) ? old.flags.tr_here : G.me.age) : 0;
  if (b !== G.country) { f.tr_fora = f.tr_here; f.tr_prev = b; }
}, 40);

const SAUD_LINES = [
  G => `Bateu uma saudade danada de ${comida(G)}. Você ficou olhando fotos antigas até tarde.`,
  G => `Você sonhou que estava ${noP(born(G))}, em casa, e acordou meio sem saber onde estava.`,
  G => isBR(G) ? 'Você ouviu alguém rindo alto na rua e jurou que era brasileiro. Não era. A saudade apertou.' : `Você ouviu alguém falando parecido com o pessoal ${doP(born(G))} e a saudade apertou.`,
  () => 'Você sentiu falta de um abraço apertado de gente que te conhece desde criança.'
];
B.on('year', G => {
  if (!G || !G.me || G.dead) return;
  const f = G.flags, b = born(G);
  for (const p of G.npcs) if (p.rel === 'filho' && p.alive && p.tr_born == null && p.age <= 1) p.tr_born = G.country;
  if (f.tr_cur == null) { // save antigo
    f.tr_cur = G.country; f.tr_here = G.country !== b ? 3 : G.me.age;
    if (G.country !== b && f.tr_fora == null) f.tr_fora = 3;
  } else if (f.tr_cur !== G.country) { // mudou de país neste ano
    const prev = f.tr_cur;
    f.tr_prev = prev; f.tr_cur = G.country; f.tr_here = 1;
    if (G.country === b && prev !== b) { f.tr_back = G.year; f.tr_saud = 0; }
  } else f.tr_here = (f.tr_here || 0) + 1;
  if (f.tr_frio == null && coldIn(G.country, G.city)) f.tr_frio = G.year; // primeiro ano num lugar com neve
  if (G.country !== b) {
    f.tr_fora = (f.tr_fora || 0) + 1;
    if (!G.prison && G.me.age >= 2) {
      if (B.chance(0.75)) learn(B.rand(1, 3) * (G.me.age < 18 ? 2 : 1), G); // imersão
      saud(B.rand(3, 9) - Math.min(6, Math.floor((f.tr_here || 0) / 3)));
      if (saud(0) >= 75 && B.chance(0.3)) { B.stat('hap', -B.rand(2, 4)); B.log(B.pick(SAUD_LINES)(G)); }
    }
  } else if (f.tr_saud) saud(-20);
}, 45);

// ======================================================================
// FÁBRICAS DE EVENTO
// ======================================================================
// AB = mora fora do país de nascimento (cc = país específico)
const AB = d => {
  const cc = d.cc, extra = d.cond;
  return B.ev(Object.assign({ min: 18, max: 95, p: 0.05 }, d, { ab: true, cond: G => fora(G) && (!cc || G.country === cc) && (!extra || extra(G)) }));
};
// BK = acabou de voltar para o país de nascimento depois de anos fora
const BK = d => {
  const extra = d.cond;
  return B.ev(Object.assign({ min: 16, max: 95, p: 0.3 }, d, { back: true, cond: G => G.country === born(G) && G.flags.tr_back && G.year - G.flags.tr_back <= 3 && (G.flags.tr_fora || 0) >= 2 && (!extra || extra(G)) }));
};
// TV = viagens, para todo mundo
const TV = d => B.ev(Object.assign({ min: 16, max: 90, p: 0.04 }, d));

// ======================================================================
// A) MORAR FORA — POR PAÍS
// ======================================================================

// ---------- Brasil (para quem nasceu fora e mora aqui) ----------
AB({
  id: 'tr_br_abraco', cc: 'BR', p: 0.14, icon: '🤗', dx: 'Abraço à brasileira', title: 'Calor humano',
  cond: G => hereYrs(G) <= 1,
  text: () => `Na primeira semana no Brasil, você foi apresentad${o()} a 14 pessoas. Recebeu 9 abraços, 11 beijinhos no rosto e 6 convites de "passa lá em casa qualquer dia". Ninguém disse o endereço.`,
  choices: [
    { t: 'Abraçar todo mundo de volta', fx: () => { B.stat('hap', 6); saud(-6); const p = mkNpc('BR', { rel: 'amigo', age: ageNear(), bond: B.rand(55, 75) }); return { t: `Você entrou no ritmo. ${B.name(p)} até virou ${B.gp(p, 'seu amigo', 'sua amiga')} e jura que o convite era sério. Vai saber.`, c: 'good' }; } },
    { t: 'Estender a mão, educadamente', fx: () => B.chance(0.6) ? 'Você estendeu a mão e recebeu um abraço mesmo assim. Aqui, a mão estendida é só o começo do abraço.' : 'A pessoa apertou sua mão, puxou e deu dois beijinhos. Resistir é inútil.' },
    { t: 'Perguntar quantos beijinhos são', fx: () => { B.stat('int', 1); return 'Um disse um, outro disse dois, e uma senhora jurou que são três "pra casar". Você saiu da conversa sabendo menos do que antes.'; } }
  ]
});
AB({
  id: 'tr_br_horario', cc: 'BR', p: 0.12, icon: '⏰', title: 'Horário brasileiro',
  fx: () => { B.stat('hap', 2); return B.pick(['A festa era "às 20h". Você chegou às 20h em ponto e o aniversariante ainda estava no banho. Os convidados chegaram às 22h pedindo desculpas por "chegar cedo".', 'O "já tô chegando" do encanador durou três dias. Você está aprendendo a ler as entrelinhas do Brasil.', 'Um "passo aí rapidinho" virou quatro horas de café, bolo e fofoca. Você nunca foi tão feliz atrasando a vida.']); }
});
AB({
  id: 'tr_br_churrasco', cc: 'BR', p: 0.12, icon: '🍖', title: 'Primeiro churrasco',
  cond: G => hereYrs(G) <= 3,
  text: 'Os colegas te convidaram para um churrasco de domingo. Tem picanha, pão de alho, farofa, pagode e um tio que quer saber se você conhece o pavê.',
  choices: [
    { t: 'Responder "é pra ver ou pra comer?"', sub: 'você já ouviu isso em algum lugar', fx: () => { B.stat('hap', 8); return { t: 'Você não sabia, mas acertou a piada mais antiga do país. O tio te abraçou emocionado. Agora você é da família.', c: 'good' }; } },
    { t: 'Comer até não aguentar', fx: () => { B.stat('hap', 6); B.stat('hea', -2); learn(3); return 'Linguiça, coração de frango e uma farofa misteriosa. Você cochilou na rede e acordou fluente em "nossa, comi demais".'; } },
    { t: 'Perguntar a que horas é o almoço', fx: () => { B.stat('hap', 2); return 'Você descobriu que o churrasco É o almoço, o lanche e a janta. Começa ao meio-dia e termina quando o pagode acabar.'; } }
  ]
});

// ---------- Portugal ----------
AB({
  id: 'tr_pt_palavras', cc: 'PT', p: 0.12, icon: '🗣️', title: 'Mesma língua, outro idioma',
  cond: G => hereYrs(G) <= 5 && clang(born(G)) === 'pt',
  text: 'Você pediu um cafezinho e veio uma "bica". Perguntou pelo ponto de ônibus e te ensinaram o caminho do "autocarro". Elogiaram seu trabalho dizendo que estava "fixe". Você fala português... certo?',
  choices: [
    { t: 'Montar um dicionário no celular', fx: () => { B.stat('int', 2); return '"Pequeno-almoço" é café da manhã, "casa de banho" é banheiro e "giro" é bonito. Seu dicionário já tem 87 páginas.'; } },
    { t: 'Carregar no sotaque de casa', fx: G => { B.stat('hap', 5); return isBR(G) ? 'Os portugueses adoraram: "fala igualzinho às novelas!". Você virou atração no café da esquina.' : 'Os portugueses acharam seu sotaque um charme e pediram para você repetir "chuva" três vezes.'; } },
    { t: 'Fingir que entendeu tudo', fx: () => { B.money(-P(400)); return { t: 'Você concordou com tudo e saiu com um passe anual de comboio. Comboio é trem. Você descobriu depois.', c: 'bad' }; } }
  ]
});
AB({
  id: 'tr_pt_fado', cc: 'PT', p: 0.09, icon: '🎶', title: 'Noite de fado',
  text: G => `Amigos te levaram a uma casa de fado ${B.emCid(G.city)}. Luz baixa, guitarra chorosa e uma senhora cantando sobre saudade. Você nunca imaginou que alguém pudesse cantar exatamente o que você sente.`,
  choices: [
    { t: 'Chorar abertamente', fx: () => { saud(-10); B.stat('hap', 5); return { t: `Você chorou do primeiro ao último verso. A fadista notou e dedicou a próxima música ${B.g('ao rapaz', 'à moça')} que veio de longe.`, c: 'good' }; } },
    { t: 'Arriscar cantar junto', fx: () => { if (B.skill('canto') >= 50) { B.stat('hap', 8); B.skill('canto', 3); return { t: 'Você cantou de olhos fechados e a casa inteira ficou em silêncio. Depois, aplausos. Um senhor disse que você tem "alma lusitana".', c: 'good' }; } B.stat('hap', 2); return 'Você tentou acompanhar e saiu um sertanejo. Os portugueses foram educados e aplaudiram mesmo assim.'; } },
    { t: 'Pedir um pastel de nata e só ouvir', fx: () => { B.stat('hap', 4); return 'Você comeu três pastéis de nata e entendeu que saudade e açúcar combinam muito bem.'; } }
  ]
});
AB({
  id: 'tr_pt_bacalhau', cc: 'PT', p: 0.1, icon: '🐟', title: 'Mil receitas de bacalhau',
  fx: () => { B.skill('culinaria', 2); B.stat('hap', 2); return B.pick(['Dizem que existem mil receitas de bacalhau em Portugal. Você já comeu 47 e o ano nem acabou.', 'A vizinha portuguesa te ensinou bacalhau à Brás e ficou ofendida quando você perguntou se dava pra pôr requeijão.', 'Você descobriu que o pão daqui é tão bom que dá vontade de pedir desculpas ao pão de casa.']); }
});

// ---------- Estados Unidos ----------
AB({
  id: 'tr_us_gorjeta', cc: 'US', p: 0.11, icon: '💵', title: 'A conta e a gorjeta',
  text: G => `Você jantou num restaurante ${B.emCid(G.city)}. A conta veio com uma tabelinha "sugerindo" gorjeta de 18%, 20% ou 25%. O garçom te encara com um sorriso enorme e muito, muito atento.`,
  choices: [
    { t: 'Dar 25% e sair como lenda', fx: () => { B.money(-P(120)); B.stat('karma', 2); return 'O garçom te chamou de "my friend" e quase te deu um abraço. Seu cartão chorou baixinho.'; } },
    { t: 'Dar os 10% de costume', fx: () => { B.money(-P(40)); if (B.chance(0.5)) { B.stat('hap', -3); return { t: 'O garçom te seguiu até a porta perguntando se "estava tudo bem com o serviço". Vergonha internacional.', c: 'bad' }; } return 'Ninguém disse nada, mas você sentiu o julgamento silencioso do restaurante inteiro.'; } },
    { t: 'Fazer as contas em voz alta', fx: () => { B.stat('int', 1); B.money(-P(80)); return 'Você converteu de cabeça, somou o imposto (que não vem no preço!), calculou os 20% e precisou sentar de novo.'; } }
  ]
});
AB({
  id: 'tr_us_porcao', cc: 'US', p: 0.11, icon: '🥤', title: 'Tamanho família',
  fx: () => { B.stat('hea', -1); B.stat('hap', 2); return B.pick(['Você pediu um refrigerante "médio" e veio um balde com canudo. O "pequeno" daria pra encher uma piscina infantil.', 'Você foi ao mercado comprar leite e voltou com um galão de 4 litros e um pote de pasta de amendoim do tamanho da sua cabeça.', 'Você pediu "um café" e o atendente fez 11 perguntas: tamanho, leite, espuma, xarope, temperatura... Você só queria um cafezinho.']); }
});
AB({
  id: 'tr_us_howareyou', cc: 'US', p: 0.09, icon: '🙂', title: '"How are you?"',
  cond: G => hereYrs(G) <= 5 && !native(G, G.country),
  text: 'A moça do caixa perguntou "How are you?" com um sorriso. Você está aprendendo que essa pergunta não é, exatamente, uma pergunta.',
  choices: [
    { t: 'Responder sinceramente, com detalhes', fx: G => { B.stat('hap', 2); if (flu(G) < 40) return 'Você tentou contar a sua semana num inglês de cursinho. A fila inteira esperou. A moça só respondeu "Awesome!".'; return 'Você falou da semana, do aluguel e da saudade. A moça respondeu "Awesome!" e chamou o próximo. Foi terapêutico mesmo assim.'; } },
    { t: '"Fine, thanks! And you?"', fx: () => { learn(2); return `Resposta perfeita. Você se sentiu nativ${o()} por quatro segundos inteiros.`; } },
    { t: G => isBR(G) ? 'Responder "tudo joia", com joinha' : 'Responder na sua língua, com joinha', fx: () => { B.stat('hap', 3); return 'Ela não entendeu, mas fez joinha de volta. Diplomacia universal.'; } }
  ]
});

// ---------- Argentina ----------
AB({
  id: 'tr_ar_futebol', cc: 'AR', p: 0.1, icon: '⚽', title: 'Clássico em terra vizinha',
  text: G => isBR(G) ? `Dia de Brasil x Argentina. ${colegas(G)} ${B.deCid(G.city)} passaram a semana te provocando com carinho (e com músicas que não dá pra repetir aqui). Na hora do jogo, todo mundo olhando pra você.` : `Dia de clássico ${B.emCid(G.city)}. A cidade parou, a vizinhança pintou a rua e ${colegas(G).toLowerCase()} querem saber para que time você torce. Responder errado não é uma opção.`,
  choices: [
    { t: G => isBR(G) ? 'Vestir a camisa amarela no meio deles' : 'Vestir a camisa do time do bairro', fx: G => { if (B.chance(0.5)) { B.stat('hap', 8); return { t: isBR(G) ? `O Brasil ganhou! Você comemorou sozinh${o()} numa sala silenciosa. Na segunda, achou um adesivo do rival colado ${G.job && B.mesa(G) ? 'na sua mesa' : 'na sua porta'}. Amizade é isso.` : `Seu time ganhou e você foi carregad${o()} pela rua como ${B.g('herói', 'heroína')} local.`, c: 'good' }; } B.stat('hap', -4); return { t: isBR(G) ? 'O Brasil perdeu. Você ouviu a musiquinha da vitória deles até o Natal. Mas ganhou um mate de consolação.' : `Seu time perdeu e você virou o pé-frio oficial ${G.job ? 'do escritório' : B.inSchool() ? 'da turma' : 'da vizinhança'}.`, c: 'bad' }; } },
    { t: () => `Ficar neutr${o()} e levar empanadas`, fx: () => { B.stat('hap', 4); B.npcs('colega').forEach(p => B.bond(p, 2)); return 'Ninguém lembrou do placar, mas todo mundo lembrou das empanadas. Diplomacia via estômago.'; } },
    { t: 'Torcer para o time da casa', fx: () => { learn(2); B.stat('hap', 3); return 'Você gritou "¡Vamos!" com tanta paixão que a galera te adotou. Sua família, do outro lado, ainda não sabe disso.'; } }
  ]
});
AB({
  id: 'tr_ar_mate', cc: 'AR', p: 0.1, icon: '🧉', title: 'A roda do mate',
  text: G => `${G.job ? 'No trabalho' : B.inSchool() ? 'No intervalo da aula' : 'Numa roda de amigos na praça'}, a cuia de mate passa de mão em mão. Chegou a sua vez. Há regras não escritas nessa roda, e você não leu nenhuma.`,
  choices: [
    { t: 'Agradecer com um "gracias"', fx: () => 'Você disse "gracias" e a cuia nunca mais voltou. Descobriu depois: "gracias" quer dizer "não quero mais". Passou a tarde olhando a cuia com saudade.' },
    { t: 'Mexer a bombinha', fx: () => { B.stat('hap', -2); return { t: 'Você mexeu a bombinha. Um silêncio pesado caiu sobre a roda. Alguém, com calma, explicou que isso não se faz. Nunca. Jamais.', c: 'bad' }; } },
    { t: 'Tomar tudo e devolver para quem serve', fx: () => { B.stat('hap', 4); learn(3); const p = mkNpc('AR', { rel: 'amigo', age: ageNear(), bond: 60 }); return { t: `Execução perfeita. ${B.name(p)} sorriu, disse "¡Bien ahí!" e virou ${B.gp(p, 'seu parceiro', 'sua parceira')} de mate todo dia.`, c: 'good' }; } }
  ]
});
AB({
  id: 'tr_ar_janta', cc: 'AR', p: 0.1, icon: '🥩', title: 'Janta argentina',
  fx: () => { B.stat('hap', 3); learn(2); return B.pick([`Você foi convidad${o()} para jantar "às 21h". A comida chegou à meia-noite: um assado tão bom que você quis pedir a churrasqueira em casamento.`, 'Você descobriu que dá pra pôr doce de leite em tudo. Literalmente tudo. Até no seu humor.', 'Um garçom te ensinou a pedir "un cortado y dos medialunas" como um local. Você treinou no espelho.']); }
});

// ---------- Japão ----------
AB({
  id: 'tr_jp_trem', cc: 'JP', p: 0.1, icon: '🚆', title: 'Silêncio no trem',
  text: G => `Trem lotado ${B.emCid(G.city)}, às 7h. Centenas de pessoas e silêncio absoluto. Então o seu celular toca. No volume máximo. Com aquele toque animado.`,
  choices: [
    { t: 'Atender sussurrando', fx: () => `Você atendeu cochichando e se curvou pedindo desculpas para 30 pessoas. Uma senhora sorriu. Você foi perdoad${o()}.` },
    { t: 'Desligar e fingir que não era seu', fx: () => { B.stat('karma', -1); return 'Você olhou feio para o vizinho, como se fosse dele. O vizinho, educado, se curvou pedindo desculpas. Você vai carregar essa culpa por anos.'; } },
    { t: 'Atender normalmente, alto', fx: () => { B.stat('hap', -3); return { t: '"ALÔ, MÃE? NÃO, TÔ NO TREM!" Você nunca viu tanta gente olhando para o chão ao mesmo tempo. Foi a viagem mais longa da sua vida.', c: 'bad' }; } }
  ]
});
AB({
  id: 'tr_jp_lixo', cc: 'JP', p: 0.1, icon: '🗑️', title: 'Separação do lixo',
  text: 'Uma vizinha deixou na sua porta um saco de lixo seu, devolvido, com um bilhete educadíssimo e um folheto explicando as 9 categorias de descarte. Com desenhos.',
  choices: [
    { t: 'Estudar o folheto como se fosse vestibular', fx: () => { B.stat('int', 2); B.stat('karma', 2); learn(3); return 'Você decorou a tabela: garrafa sem rótulo, rótulo sem cola, tampinha em outro dia. A vizinha agora te cumprimenta com uma reverência de aprovação.'; } },
    { t: 'Pedir ajuda à vizinha', fx: G => { if (flu(G) >= 40) { const p = mkNpc('JP', { rel: 'amigo', g: 'f', age: B.rand(60, 85), bond: 65 }); return { t: `Você pediu ajuda em japonês e a Sra. ${p.last} ficou encantada. Agora ela te ensina sobre lixo, plantas e a vida. E te dá mexericas.`, c: 'good' }; } B.stat('hap', 1); return 'Você tentou pedir ajuda com mímica. A vizinha fez mímica de volta. Ninguém entendeu nada, mas foi lindo.'; } },
    { t: 'Jogar tudo junto de madrugada', fx: () => { B.stat('karma', -3); return { t: 'O saco voltou de novo. Desta vez com DOIS bilhetes e um mapa. Eles sabem. Eles sempre sabem.', c: 'bad' }; } }
  ]
});
AB({
  id: 'tr_jp_onsen', cc: 'JP', p: 0.08, icon: '♨️', title: 'Termas japonesas',
  text: 'Colegas te convidaram para um onsen, as famosas termas japonesas. Detalhe importante: vai-se sem roupa nenhuma, e todo mundo age como se isso fosse a coisa mais normal do mundo.',
  choices: [
    { t: 'Encarar com coragem', fx: () => { B.stat('hap', 7); B.stat('hea', 3); return { t: 'Depois de cinco minutos de pânico, você entendeu: água quente, montanha ao fundo e zero preocupações. Saiu leve como um bebê.', c: 'good' }; } },
    { t: 'Ir com a toalhinha na cabeça, como os locais', fx: () => { B.stat('hap', 4); return 'Você equilibrou a toalhinha na cabeça igual a todo mundo. Ninguém sabe explicar pra que serve. Todo mundo faz.'; } },
    { t: 'Inventar um compromisso', fx: () => { B.stat('hap', -1); return B.trait('timido') ? 'Você disse que precisava "alimentar o peixe". Você não tem peixe.' : `Você inventou que precisava ligar para casa. Ligou mesmo, e ${B.maeOu('quem atendeu')} quis saber por que você estava fugindo de um banho.`; } }
  ]
});

// ---------- Itália ----------
AB({
  id: 'tr_it_gestos', cc: 'IT', p: 0.1, icon: '🤌', title: 'Falar com as mãos',
  fx: () => { learn(3); B.stat('hap', 3); return B.pick(['Depois de alguns meses na Itália, você percebeu que já fala com as mãos. Os dedinhos juntos balançando significam umas 14 coisas diferentes, e você usa todas.', 'Um senhor te deu direções só com gestos. Você entendeu tudo. Foi a conversa mais clara da sua vida.', 'Você discutiu com o feirante sobre o preço do tomate. Ninguém estava bravo: na Itália, isso é só conversar.']); }
});
AB({
  id: 'tr_it_pizza', cc: 'IT', p: 0.1, icon: '🍕', title: 'Heresia na pizzaria',
  text: G => isBR(G) ? 'Na pizzaria, você perguntou, com toda a inocência do mundo, se tinha pizza de frango com requeijão. Ou de brigadeiro. O pizzaiolo parou de abrir a massa.' : 'Na pizzaria, você perguntou se dava pra colocar abacaxi. O pizzaiolo parou de abrir a massa e olhou fundo na sua alma.',
  choices: [
    { t: 'Defender a pizza do seu país', fx: () => { if (B.trait('carismatico') || B.chance(0.35)) { B.stat('hap', 6); return { t: 'Você descreveu a pizza de casa com tanta paixão que o pizzaiolo fez uma "só pra provar". Ele não admitiu, mas comeu duas fatias.', c: 'good' }; } B.stat('hap', -2); return 'O pizzaiolo fez o sinal da cruz e te serviu uma margherita "para a sua própria educação".'; } },
    { t: 'Pedir desculpas e uma margherita', fx: () => { B.stat('hap', 5); return 'A margherita era tão boa que você reconsiderou várias escolhas da sua vida.'; } },
    { t: 'Pedir ketchup', fx: () => { B.stat('hap', -4); return { t: `O silêncio foi tão grande que deu pra ouvir a muçarela derretendo. Você foi convidad${o()} a nunca mais voltar. Com muita educação.`, c: 'bad' }; } }
  ]
});
AB({
  id: 'tr_it_papelada', cc: 'IT', p: 0.08, min: 20, icon: '📜', dx: 'A papelada italiana', title: 'A saga do documento',
  text: 'Você precisa de um documento na prefeitura. Para isso, precisa de outro documento. Que exige uma certidão. Que só sai com o primeiro documento. O funcionário, simpaticíssimo, repete "piano, piano" (devagar e sempre).',
  choices: [
    { t: 'Ter paciência italiana', fx: () => { B.stat('hap', -2); return B.chance(0.6) ? 'Depois de 7 visitas, 3 cafezinhos com o funcionário e uma conversa sobre a nonna dele, o documento saiu. Vocês agora são quase parentes.' : 'Seis meses depois, o processo continua "quase pronto". Você aprendeu a palavra "domani" (amanhã). Ela parece significar "um dia, talvez".'; } },
    { t: () => `Contratar um despachante (${R$(P(2500))})`, cond: () => B.cash() >= P(2500), fx: () => { B.money(-P(2500)); return { t: 'O despachante resolveu tudo em uma semana com dois telefonemas e um aperto de mão misterioso.', c: 'good' }; } },
    { t: 'Levar um bolo para o funcionário', fx: () => { B.money(-P(80)); if (B.chance(0.55)) { B.stat('hap', 4); return { t: 'O funcionário aceitou o bolo, contou a história da família inteira e, de repente, achou o carimbo que "estava na gaveta o tempo todo".', c: 'good' }; } return 'Ele adorou o bolo, agradeceu muito e avisou que o sistema está fora do ar. Desde sempre.'; } }
  ]
});

// ---------- França ----------
AB({
  id: 'tr_fr_bonjour', cc: 'FR', p: 0.1, icon: '🥖', dx: 'Bonjour, a palavra mágica', title: 'A palavra mágica',
  text: G => `Você entrou numa padaria ${B.emCid(G.city)} e pediu uma baguete direto. A atendente te olhou como se você tivesse ofendido a avó dela. Faltou alguma coisa.`,
  choices: [
    { t: 'Sair e entrar de novo dizendo "Bonjour!"', fx: () => { B.stat('hap', 4); learn(2); return { t: '"Bonjour!" A atendente sorriu, te deu a baguete mais crocante da loja e um croissant de brinde. Uma palavra muda tudo.', c: 'good' }; } },
    { t: 'Repetir o pedido mais alto', fx: () => { B.stat('hap', -3); return { t: 'Ela respondeu em francês rapidíssimo e te entregou a baguete mais queimada da história. Recado recebido.', c: 'bad' }; } },
    { t: 'Apontar e sorrir muito', fx: () => 'Funcionou mais ou menos. Você levou uma baguete, um pão de passas e uma torta que não pediu. Comeu tudo.' }
  ]
});
AB({
  id: 'tr_fr_greve', cc: 'FR', p: 0.1, icon: '🪧', title: 'Greve geral',
  fx: G => { B.stat('hea', 1); return B.pick([`Greve de transporte ${B.emCid(G.city)}! Você foi trabalhar a pé, de patinete e de carona com um desconhecido que reclamou do governo o caminho todo.`, 'O metrô parou por greve. Você descobriu que a cidade é linda a pé e que seus sapatos são péssimos.', 'Teve greve dos trens, dos lixeiros e dos controladores de voo, tudo na mesma semana. Você está começando a entender o esporte nacional.']); }
});
AB({
  id: 'tr_fr_queijo', cc: 'FR', p: 0.08, icon: '🧀', title: 'O queijo proibido',
  text: 'Um colega francês trouxe um queijo "muito especial" para você provar. Ao abrir o pote, o cheiro tomou a sala, o corredor e um pedaço do prédio vizinho.',
  choices: [
    { t: 'Provar com coragem', fx: () => { if (B.chance(0.6)) { B.stat('hap', 6); return { t: 'O cheiro era de meia de jogador, mas o gosto... Você pediu mais. O colega te olhou com orgulho de pai.', c: 'good' }; } B.stat('hea', -2); return { t: 'Você provou e sua alma tentou sair pela orelha. Sorriu e disse "délicieux". Mentira internacional.', c: 'bad' }; } },
    { t: G => isBR(G) ? 'Oferecer goiabada para acompanhar' : 'Oferecer um doce para acompanhar', fx: G => { B.stat('hap', 4); B.npcs('colega').forEach(p => B.bond(p, 2)); return isBR(G) ? 'Queijo com goiabada! O colega provou, ficou em silêncio e disse que você trouxe "uma revolução". O romeu e julieta conquistou a França.' : 'O colega provou a combinação, ficou em silêncio e declarou que vocês inventaram algo genial.'; } },
    { t: 'Fugir para a varanda', fx: () => 'Você disse que ia "pegar um ar". E pegou. Por uns 40 minutos.' }
  ]
});

// ---------- Alemanha ----------
AB({
  id: 'tr_de_sinal', cc: 'DE', p: 0.1, icon: '🚦', title: 'O sinal vermelho',
  text: G => `Meia-noite, rua completamente vazia ${B.emCid(G.city)}. Nenhum carro num raio de dois quilômetros. O sinal de pedestre está vermelho. Do outro lado, uma senhora com um cachorrinho espera, imóvel.`,
  choices: [
    { t: 'Esperar o verde, como manda o figurino', fx: () => { B.stat('karma', 2); return 'Você esperou dois minutos olhando para o nada. A senhora acenou com aprovação. Você se sentiu parte de algo maior.'; } },
    { t: 'Atravessar', fx: () => { B.stat('hap', -2); if (B.chance(0.3)) { B.money(-P(30)); return { t: 'Você atravessou, a senhora apontou para o semáforo e um guarda surgiu do nada com uma multinha. O cachorrinho também te julgou.', c: 'bad' }; } return 'Você atravessou. A senhora disse uma frase comprida em alemão. Você não entendeu, mas sentiu cada palavra.'; } },
    { t: 'Puxar papo com a senhora', fx: G => { learn(2); if (flu(G) >= 40) { const p = mkNpc('DE', { rel: 'amigo', g: 'f', age: B.rand(60, 85), bond: 60 }); return { t: `${B.first(p)} adorou conversar e agora te convida todo domingo para bolo e café. Pontualmente às 15h. Nem 15h01.`, c: 'good' }; } return 'Você tentou conversar, ela respondeu algo comprido, o sinal ficou verde e vocês se despediram com um aceno sincero.'; } }
  ]
});
AB({
  id: 'tr_de_domingo', cc: 'DE', p: 0.1, icon: '🛒', title: 'Domingo sagrado',
  fx: G => { B.stat('hap', 1); return B.pick(['Domingo, geladeira vazia e tudo fechado. Tudo. Você jantou macarrão sem molho e aprendeu a fazer compras no sábado.', 'Você passou o aspirador num domingo e recebeu um bilhete do vizinho sobre "o dia do descanso". Tinha até carimbo.', `Você descobriu que ${G.city} tem regra para tudo: lixo, barulho, bicicleta. É estranhamente reconfortante.`]); }
});
AB({
  id: 'tr_de_papelada', cc: 'DE', p: 0.08, icon: '📑', title: 'Registro de endereço',
  text: () => `Para alugar o apartamento, você precisa estar registrad${o()} no endereço. Para se registrar no endereço, precisa do contrato de aluguel. O funcionário te entrega um formulário de 6 páginas para pedir a senha que dá direito ao formulário.`,
  choices: [
    { t: 'Preencher tudo com letra de forma', fx: G => { B.stat('int', 2); if (flu(G) >= 35 || B.chance(0.4)) return { t: 'Você preencheu sem erros. O funcionário carimbou com um sorriso mínimo, que por aqui equivale a um abraço.', c: 'good' }; B.stat('hap', -3); return { t: 'Você errou um campo e teve que marcar outro horário. Para daqui a seis semanas.', c: 'bad' }; } },
    { t: 'Pedir ajuda a quem já passou por isso', fx: () => { const fr = B.pick(B.friends()); if (fr) { B.bond(fr, 3); return `${B.first(fr)} te passou o passo a passo por mensagem e deu certo. Vocês comemoraram com um pretzel do tamanho de um volante.`; } return 'Um colega de curso também estava perdido. Vocês preencheram juntos e deu certo. Amizade forjada na burocracia.'; } },
    { t: 'Desistir e chorar no banco da praça', fx: () => { B.stat('hap', -4); saud(5); return { t: 'Um senhor sentou do seu lado, ofereceu um lenço e disse que todo mundo já chorou naquele banco. Até os alemães.', c: 'bad' }; } }
  ]
});

// ---------- Espanha ----------
AB({
  id: 'tr_es_portunhol', cc: 'ES', p: 0.1, icon: '🗯️', title: 'O perigo do portunhol',
  cond: G => hereYrs(G) <= 5 && clang(born(G)) === 'pt',
  text: () => `Você achou que o portunhol resolveria tudo. Elogiou a comida dizendo que estava "esquisita" (lá, exquisito é coisa boa, ufa) e depois contou que estava "embaraçad${o()}". Em espanhol, embarazad${o()} quer dizer grávid${o()}. ${B.g('O garçom te olhou confuso e trouxe um chá.', 'O restaurante inteiro te deu parabéns.')}`,
  choices: [
    { t: () => `Fazer um curso de espanhol de verdade (${R$(P(1500))})`, cond: () => B.age() < 18 || B.cash() >= P(1500), fx: () => { B.money(-P(1500)); B.skill('espanhol', B.rand(6, 10)); return { t: 'Você descobriu que espanhol e português são primos que se provocam de leve. Agora sabe a diferença entre "exquisito" e "esquisito".', c: 'good' }; } },
    { t: 'Seguir no portunhol com confiança', fx: () => { B.stat('hap', 3); learn(2); return 'Você seguiu no portunhol. Erra muito, mas com tanta convicção que todo mundo entende.'; } },
    { t: 'Aceitar o mal-entendido', fx: () => { B.stat('hap', 4); return 'Você agradeceu, ganhou uma sobremesa por conta da casa e nunca desmentiu.'; } }
  ]
});
AB({
  id: 'tr_es_horario', cc: 'ES', p: 0.1, icon: '🌙', title: 'Relógio espanhol',
  fx: G => { B.stat('hap', 2); saud(-2); return B.pick(['Você chegou para jantar às 19h e o restaurante ainda estava fechado. Às 22h, lotado. À 1h, as crianças brincavam na praça.', 'Você tentou resolver algo no banco às 15h. Fechado para a sesta. Você também foi dormir. Melhor decisão do ano.', `Em ${G.city}, todo mundo come petiscos em pé, fala alto e se despede com dois beijos. Você está se sentindo estranhamente em casa.`]); }
});
AB({
  id: 'tr_es_tomate', cc: 'ES', p: 0.08, icon: '🍅', title: 'Guerra de tomates',
  text: 'Uma cidadezinha vizinha tem uma festa tradicional: milhares de pessoas jogando tomates umas nas outras por uma hora. Sem motivo nenhum. Só alegria e molho.',
  choices: [
    { t: 'Ir de branco, como manda a tradição', fx: () => { B.stat('hap', 10); B.memory('Guerra de tomates na Espanha', '🍅'); return { t: 'Você virou molho de macarrão ambulante e nunca riu tanto na vida. Achou tomate na orelha três dias depois.', c: 'good' }; } },
    { t: 'Assistir de uma varanda segura', fx: () => { B.stat('hap', 4); return 'Da varanda você viu tudo... até alguém te acertar um tomate com precisão olímpica. Ninguém está a salvo.'; } },
    { t: 'Ficar em casa (que desperdício de tomate!)', fx: () => 'Você ficou em casa pensando no preço do tomate na feira. Não conseguiu aprovar a festa.' }
  ]
});

// ---------- México ----------
AB({
  id: 'tr_mx_pimenta', cc: 'MX', p: 0.1, icon: '🌶️', dx: 'A pimenta que “no pica”', title: '"No pica"',
  text: 'O taqueiro jurou que o molho verde "no pica", não arde nada. Disse isso olhando nos seus olhos, com a calma de quem nasceu comendo pimenta.',
  choices: [
    { t: 'Confiar e colocar bastante', fx: () => { if (B.chance(0.7)) { B.stat('hea', -2); return { t: 'Pica. PICA MUITO. Você chorou, suou, viu seus antepassados e pediu um copo de leite. O taqueiro riu com carinho.', c: 'bad' }; } B.stat('hap', 5); return { t: 'Você comeu e... era verdade! Ganhou o respeito eterno do taqueiro.', c: 'good' }; } },
    { t: 'Colocar só uma gotinha', fx: () => { B.stat('hap', 3); return 'Uma gotinha já foi uma experiência espiritual. O taco estava divino.'; } },
    { t: 'Pedir "sem nada, por favor"', fx: () => 'O taqueiro fez um taco sem pimenta e te olhou com uma pena profunda.' }
  ]
});
AB({
  id: 'tr_mx_mortos', cc: 'MX', p: 0.1, icon: '💀', title: 'Dia dos Mortos',
  setup: G => ({ d: G.npcs.find(p => !p.alive && ['mae', 'pai', 'avo', 'irmao', 'conjuge', 'melhoramigo', 'filho', 'pet'].includes(p.rel)) || null }),
  text: 'Novembro chegou e a cidade se encheu de flores laranja, caveirinhas coloridas e altares com fotos de quem já partiu. Seus vizinhos te convidaram para montar um altar com eles.',
  choices: [
    { t: (G, c) => c.d ? `Colocar uma foto de ${B.first(c.d)}` : 'Colocar uma foto dos seus avós', fx: (G, c) => { B.stat('hap', 6); B.stat('karma', 2); saud(-5); return { t: c.d ? `Você colocou a foto de ${B.first(c.d)} entre velas e flores. Os vizinhos pediram histórias. Pela primeira vez, lembrar doeu menos e fez sorrir mais.` : 'Você colocou a foto dos seus avós entre velas e flores, com o doce favorito deles. Os vizinhos disseram que agora eles também são da família.', c: 'good' }; } },
    { t: 'Ajudar a decorar as caveirinhas de açúcar', fx: () => { B.stat('hap', 4); B.skill('desenho', 2); return 'Você pintou caveirinhas de açúcar e comeu metade. A tradição permite (você acha).'; } },
    { t: 'Achar meio sinistro e ficar de longe', fx: () => { B.stat('hap', 2); return 'Você ficou de longe, mas a música, as cores e o pão doce te puxaram. No fim, você estava dançando.'; } }
  ]
});
AB({
  id: 'tr_mx_cafe', cc: 'MX', p: 0.1, icon: '🌮', title: 'Café da manhã mexicano',
  fx: G => { B.stat('hap', 3); return B.pick([isBR(G) ? 'No México, o café da manhã pode ter feijão, ovo, pimenta e tortilha. Pela primeira vez, ninguém estranhou você comendo feijão às 8h. Você se sentiu em casa.' : 'No México, o café da manhã pode ter feijão, ovo, pimenta e tortilha. Seu estômago estranhou no primeiro dia e pediu bis no segundo.', `Uma senhora no mercado te ensinou a fazer tortilhas. As suas saíram com o formato do mapa ${doP(born(G))}.`, 'Você foi a um aniversário com mariachis. Cantaram uma música de amor tão dramática que você quase mandou mensagem para o ex. Ainda bem que estava sem bateria.']); }
});

// ---------- Reino Unido ----------
AB({
  id: 'tr_gb_fila', cc: 'GB', p: 0.1, cond: G => B.comum(G), icon: '🚏', title: 'A sagrada fila',
  text: G => `Ponto de ônibus ${B.emCid(G.city)}. Distraíd${o()}, você parou na frente de todo mundo. Ninguém disse nada. Absolutamente nada. Mas o silêncio ficou ensurdecedor.`,
  choices: [
    { t: 'Pedir mil desculpas e ir para o fim', fx: () => { B.stat('karma', 2); return `Você disse "sorry" sete vezes e foi para o fim da fila. Uma senhora respondeu "no worries, love". Você foi absolvid${o()}.`; } },
    { t: 'Fingir que só estava olhando o horário', fx: () => { B.stat('hap', -1); return 'Você "conferiu o horário" por quatro minutos e saiu de fininho. Ninguém acreditou, mas todos fingiram acreditar. Muito educado da parte deles.'; } },
    { t: 'Ficar ali mesmo', fx: () => { B.stat('karma', -3); return { t: 'Você entrou primeiro no ônibus. Ninguém reclamou. Mas você recebeu 14 suspiros profundos e um "hmm" que vai te assombrar.', c: 'bad' }; } }
  ]
});
AB({
  id: 'tr_gb_chuva', cc: 'GB', p: 0.12, icon: '🌧️', title: 'As quatro estações',
  fx: G => { B.stat('hap', 1); return B.pick([`Em ${G.city} você viu sol, chuva, granizo e sol de novo. Antes do almoço.`, 'Você desistiu do guarda-chuva: aqui a chuva vem de lado. Comprou uma capa e aceitou seu destino.', 'Fez 22°C e a cidade inteira foi para o parque de bermuda, como se fosse o verão do século. Você estava de casaco.', 'Em qualquer crise, alguém oferece uma xícara de chá. Você já tomou chá com leite umas 600 vezes e está ficando bom nisso.']); }
});
AB({
  id: 'tr_gb_sotaque', cc: 'GB', p: 0.08, icon: '🫖', title: 'Que inglês é esse?',
  cond: G => !native(G, G.country),
  text: 'Você estudou inglês por anos. Aí um colega do norte do país te contou uma história inteira, empolgadíssimo, e você entendeu exatamente duas palavras: "mate" e "brilliant".',
  choices: [
    { t: 'Rir nos momentos certos (e torcer)', fx: G => { if (flu(G) >= 60) { learn(2); return 'Você acertou as risadas. Foi sorte ou já está pegando o sotaque? Ninguém sabe.'; } B.stat('hap', -2); return { t: 'Você riu justo na parte triste da história. Clima.', c: 'bad' }; } },
    { t: 'Pedir para repetir (pela terceira vez)', fx: () => { learn(3); return 'Ele repetiu devagar, depois desenhou, depois fez mímica. No fim, vocês viraram amigos de bar.'; } },
    { t: 'Responder "brilliant, mate!"', fx: () => { B.stat('hap', 4); return 'Funcionou perfeitamente. Você não sabe com o que concordou, mas concordou com entusiasmo.'; } }
  ]
});

// ---------- Canadá ----------
AB({
  id: 'tr_ca_frio', cc: 'CA', p: 0.12, icon: '🥶', title: 'Frio de verdade',
  cond: G => hereYrs(G) <= 5,
  text: G => `A previsão do tempo ${B.emCid(G.city)} anunciou -30°C, com sensação de -40°C. Você achava que já tinha sentido frio na vida. Não tinha.`,
  choices: [
    { t: () => `Comprar um casaco de verdade (${R$(P(1800))})`, cond: () => B.age() < 18 || B.cash() >= P(1800), fx: () => { B.money(-P(1800)); B.stat('hea', 2); return { t: 'Você virou um saco de dormir ambulante, mas um saco de dormir quentinho e feliz.', c: 'good' }; } },
    { t: 'Sair com cinco blusas sobrepostas', fx: () => { if (B.chance(0.5)) { B.disease('gripe'); return { t: 'As cinco blusas não deram conta. Você virou picolé e ganhou uma gripe de brinde.', c: 'bad' }; } return 'Você não conseguia abaixar os braços, mas sobreviveu. Parecia um boneco de posto.'; } },
    { t: 'Ficar em casa até abril', fx: () => { B.stat('hap', -3); return 'Você hibernou com chocolate quente e maratona de séries. Um urso teria orgulho.'; } }
  ]
});
AB({
  id: 'tr_ca_sorry', cc: 'CA', p: 0.1, icon: '🍁', title: 'Sorry!',
  fx: G => { B.stat('hap', 2); B.stat('karma', 1); return B.pick(['Você esbarrou num canadense e ELE pediu desculpas. Duas vezes. Você já está pedindo desculpas até para a porta.', 'Um vizinho tirou a neve da sua calçada sem você pedir e ainda se desculpou pelo barulho da pá.', `Você descobriu o xarope de bordo e agora coloca em tudo. Inclusive no café. Inclusive ${isBR(G) ? 'no feijão' : 'no arroz'} (não conte pra ninguém).`]); }
});
AB({
  id: 'tr_ca_bilingue', cc: 'CA', p: 0.08, icon: '⚜️', title: 'Surpresa bilíngue',
  text: G => `${G.city === 'Montreal' ? 'Em Montreal, onde você mora,' : 'Numa viagem a Montreal,'} você descobriu na prática que boa parte do país também fala francês. ${native(G, G.country) ? 'Seu inglês' : 'Seu inglês, tão treinado,'} não serviu nem para entender o cardápio.`,
  choices: [
    { t: 'Arriscar um "Bonjour, hi!"', fx: () => { B.stat('hap', 3); return 'Você aprendeu o cumprimento oficial da cidade: "Bonjour, hi!". O atendente respondeu nas duas línguas e você entendeu metade de cada.'; } },
    { t: 'Aprender umas frases em francês', fx: () => { B.stat('int', 2); return 'Você aprendeu "merci", "poutine" e "je ne comprends pas". O trio essencial da sobrevivência.'; } },
    { t: 'Comer poutine e esquecer o problema', fx: () => { B.stat('hap', 4); B.stat('hea', -1); return 'Batata frita, queijo e molho. Você não entendeu a língua, mas entendeu perfeitamente a comida.'; } }
  ]
});

// ---------- Angola ----------
AB({
  id: 'tr_ao_novela', cc: 'AO', p: 0.12, icon: '📺', title: 'A novela das nove',
  cond: G => isBR(G),
  text: G => `Em ${G.city}, descobriram que você é do Brasil. Em cinco minutos formou-se uma roda para discutir a novela, cantar a música de abertura e perguntar se você conhece pessoalmente a vilã.`,
  choices: [
    { t: 'Dizer que conhece a vilã (não conhece)', fx: () => { B.stat('hap', 5); B.stat('karma', -1); return 'Você inventou que a vilã é sua vizinha. Virou celebridade do bairro. Agora precisa manter a história para sempre.'; } },
    { t: 'Cantar a abertura junto', fx: () => { B.stat('hap', 7); saud(-8); const p = mkNpc('AO', { rel: 'amigo', age: ageNear(), bond: 65 }); return { t: `Vocês cantaram a abertura inteira, com coreografia. ${B.name(p)} virou ${B.gp(p, 'seu amigo', 'sua amiga')} na hora. A saudade de casa deu uma trégua.`, c: 'good' }; } },
    { t: 'Confessar que não vê novela', fx: () => { B.stat('hap', -1); return `A roda ficou em choque: "Como assim, ${B.g('brasileiro', 'brasileira')} que não vê novela?" Te mandaram assistir à reprise. Vai ter prova.`; } }
  ]
});
AB({
  id: 'tr_ao_kizomba', cc: 'AO', p: 0.1, icon: '💃', title: 'Noite de kizomba',
  text: 'Amigos te levaram a uma festa de kizomba. Pista lotada, música envolvente e todo mundo dançando juntinho, com uma elegância que parece fácil. Não é.',
  choices: [
    { t: 'Pedir para alguém te ensinar', fx: () => { B.skill('danca', B.rand(4, 8)); B.stat('hap', 6); if (!B.partner() && B.chance(0.25)) { const p = mkNpc('AO', { rel: 'namorado', g: prefG(), age: ageNear(-4, 5), bond: 62 }); p.together = 0; return { t: `${B.name(p)} te ensinou os passos com toda a paciência. Na terceira música, vocês já não pensavam mais nos passos. Romance! 💘`, c: 'good' }; } return { t: 'Você pisou em alguns pés, pediu desculpas a todos e, no fim da noite, já dava uns passos decentes. A pista aplaudiu sua evolução.', c: 'good' }; } },
    { t: 'Ficar no canto observando', fx: () => { B.stat('hap', 2); return 'Você ficou no canto balançando a cabeça até uma senhora te puxar para a pista. Ela não aceitou "não" como resposta.'; } },
    { t: 'Mostrar um passinho de funk', cond: G => isBR(G), fx: () => { B.stat('hap', 5); return 'A pista parou para ver o seu passinho, e depois te ensinaram a versão deles. Intercâmbio cultural de altíssimo nível.'; } }
  ]
});
AB({
  id: 'tr_ao_palavras', cc: 'AO', p: 0.1, icon: '☀️', title: 'Palavras novas',
  fx: () => { B.stat('hap', 3); learn(2); return B.pick(['Você aprendeu que "bué" quer dizer "muito" e agora diz "bué fixe" sem perceber. Sua família vai estranhar.', 'Te serviram funje com moamba de galinha. Você comeu do jeito que te ensinaram e repetiu duas vezes.', `Você descobriu que "kota" é como chamam os mais velhos, com respeito. Chamou ${B.G.job ? 'seu chefe' : 'o vizinho mais velho da rua'} de kota. Ele adorou.`]); }
});

// ---------- Coreia do Sul ----------
AB({
  id: 'tr_kr_karaoke', cc: 'KR', p: 0.1, cond: G => !!G.job, icon: '🎤', title: 'Karaokê depois do expediente',
  text: 'Depois do jantar da firma, todo mundo foi para uma sala de karaokê privativa. O chefe cantou uma balada de olhos fechados e agora te entregou o microfone. Todos te olham.',
  choices: [
    { t: 'Cantar um clássico do seu país', fx: G => { B.stat('hap', 6); if (B.skill('canto') >= 50) { if (G.job) G.job.perf = B.clamp((G.job.perf || 50) + 5); return { t: 'Você cantou com tanta emoção que o chefe chorou e te chamou de "talento escondido da empresa".', c: 'good' }; } return 'Você desafinou com convicção. A sala inteira cantou o refrão mesmo sem saber a letra. Vitória do espírito de equipe.'; } },
    { t: 'Arriscar um sucesso pop local', fx: () => { B.stat('hap', 5); learn(3); return 'Você leu a letra romanizada a 300 km/h. Errou tudo, mas fez a coreografia do refrão. Os colegas foram à loucura.'; } },
    { t: 'Passar o microfone e bater palminhas', fx: () => `Você virou ${B.g('o melhor batedor', 'a melhor batedora')} de palmas e chocalho da equipe. Toda banda precisa de ${B.g('um', 'uma')}.` }
  ]
});
AB({
  id: 'tr_kr_skincare', cc: 'KR', p: 0.1, icon: '🧴', title: 'Rotina de 10 passos',
  text: 'Uma colega olhou para o seu rosto com preocupação genuína e perguntou qual é a sua rotina de cuidados com a pele. Você respondeu "água e sabão". Ela precisou sentar.',
  choices: [
    { t: () => `Adotar a rotina completa (${R$(P(900))})`, cond: () => B.age() < 18 || B.cash() >= P(900), fx: () => { B.money(-P(900)); B.stat('look', B.rand(3, 6)); return { t: 'Tônico, essência, sérum, máscara de não sei o quê... Depois de um mês, sua pele brilha tanto que reflete a luz ' + (B.officeJob() ? 'do escritório.' : 'do metrô.'), c: 'good' }; } },
    { t: 'Aceitar só o protetor solar', fx: () => { B.stat('look', 2); B.stat('hea', 1); return 'Você aderiu ao protetor solar. A colega aceitou como primeiro passo e prometeu não desistir de você.'; } },
    { t: 'Defender a água e sabão', fx: () => 'Você defendeu sua rotina minimalista com orgulho. A colega te mandou 14 links naquela noite.' }
  ]
});
AB({
  id: 'tr_kr_jantar', cc: 'KR', p: 0.08, cond: G => !!G.job, icon: '🥢', title: 'Jantar com os mais velhos',
  text: G => `Jantar com a equipe ${B.emCid(G.city)}. Há regras: servir os mais velhos primeiro, segurar o copo com as duas mãos, virar o rosto para beber perto do chefe. Você está suando frio.`,
  choices: [
    { t: 'Observar e copiar tudo', fx: G => { B.stat('int', 1); learn(2); if (G.job) G.job.perf = B.clamp((G.job.perf || 50) + 4); return { t: 'Você copiou cada gesto com precisão. O diretor comentou que você "entende a cultura". Promoção moral desbloqueada.', c: 'good' }; } },
    { t: () => `Ser você mesm${o()}`, fx: () => { B.stat('hap', 3); return B.chance(0.5) ? `Você se serviu primeiro. Um silêncio. Depois todo mundo riu e um colega te explicou tudo com carinho. Agora você é ${B.g('o estrangeiro fofo', 'a estrangeira fofa')} da equipe.` : `Você foi tão simpátic${o()} que perdoaram todas as gafes. E foram muitas.`; } },
    { t: 'Elogiar os 14 potinhos de acompanhamento', fx: () => { B.stat('hap', 4); return 'Você elogiou cada acompanhamento. A dona do restaurante ficou tão feliz que trouxe mais seis potinhos. Você comeu todos.'; } }
  ]
});

// ---------- Austrália ----------
AB({
  id: 'tr_au_aranha', cc: 'AU', p: 0.12, icon: '🕷️', dx: 'A aranha no banheiro', title: 'Visita no banheiro',
  text: 'Você acendeu a luz do banheiro e encontrou uma aranha do tamanho da sua mão olhando pra você. O vizinho, tranquilíssimo, garantiu: "Ah, essa é inofensiva. Acho."',
  choices: [
    { t: 'Capturar com um pote e soltar lá fora', fx: () => { B.stat('karma', 3); if (B.chance(0.8)) return { t: 'Missão cumprida com o coração na boca. A aranha foi embora, provavelmente para a casa do vizinho.', c: 'good' }; B.stat('hea', -4); return { t: 'A aranha não colaborou. Você levou uma picadinha, ficou com o dedo inchado e com uma história incrível.', c: 'bad' }; } },
    { t: 'Dar um nome e conviver', fx: () => { B.stat('hap', 2); return 'Você batizou a aranha de Jurema. Ela mora atrás do espelho e come os mosquitos. Uma ótima colega de casa.'; } },
    { t: 'Gritar muito', fx: () => { B.stat('hap', -3); return { t: 'Você gritou tão alto que o vizinho veio correndo, pegou a aranha com a mão e voltou pra casa assobiando. Você não dormiu por três dias.', c: 'bad' }; } }
  ]
});
AB({
  id: 'tr_au_natal', cc: 'AU', p: 0.1, icon: '🎅', title: 'Natal de bermuda',
  fx: G => { B.stat('hap', 3); saud(-3); return isBR(G) ? 'Natal na praia, 35°C, Papai Noel de bermuda e camarão na churrasqueira. Finalmente um lugar lá fora que entende Natal no calor. Quase como em casa, só que com canguru.' : 'Natal na praia, 35°C e um Papai Noel de bermuda surfando. Toda a sua ideia de Natal derreteu junto com o sorvete.'; }
});
AB({
  id: 'tr_au_surfe', cc: 'AU', max: 70, p: 0.08, icon: '🏄', title: 'Aula de surfe',
  text: G => `${G.job || B.inSchool() ? 'Colegas' : 'Vizinhos'} te chamaram para surfar numa praia perto ${B.deCid(G.city)}. Ondas perfeitas, sol forte e uma placa na areia sobre águas-vivas, tubarões e correntes. "Normal", disseram.`,
  choices: [
    { t: 'Encarar as ondas', fx: () => { B.stat('hea', 3); B.skill('natacao', 3); if (B.trait('atleta') || B.chance(0.4)) { B.stat('hap', 9); return { t: 'Na décima tentativa você ficou de pé por três segundos inteiros. Gritou como se tivesse ganhado a Copa.', c: 'good' }; } B.stat('hap', 3); return 'Você tomou 27 caldos e engoliu meio oceano. Mas saiu da água rindo.'; } },
    { t: 'Ficar na areia com protetor fator 100', fx: () => { B.stat('hap', 3); return 'Você passou tanto protetor que ficou parecendo um fantasma. Um fantasma sem queimaduras, diga-se.'; } },
    { t: 'Ir sem protetor solar', fx: () => { B.stat('hea', -4); return { t: 'O sol australiano não perdoa. Você voltou da cor de um camarão e com o formato dos óculos marcado na cara.', c: 'bad' }; } }
  ]
});

// ---------- Reino da Bobônia (país fictício de outro pacote; só dispara se existir) ----------
AB({
  id: 'tr_bo_cortejo', cc: 'BO', p: 0.12, icon: '👑', title: 'O cortejo real',
  cond: G => !G.royal,
  text: G => `O cortejo real passou pela avenida principal ${B.deCid(G.city)}: carruagens douradas, cavalos de penacho e a família real acenando com aquela mãozinha de quem troca uma lâmpada. Todo mundo em volta faz reverência. Você nunca fez uma na vida.`,
  choices: [
    { t: 'Fazer a reverência mais caprichada do reino', fx: () => { B.stat('hap', 5); if (B.chance(0.3)) { B.fame(1); return { t: 'Você se curvou tanto que quase encostou a testa no chão. Um fotógrafo registrou e você saiu no jornal: "Estrangeir' + o() + ' mais educad' + o() + ' do reino".', c: 'good' }; } return 'Sua reverência saiu meio torta, meio passinho de dança. A rainha (ou seria uma tia dela?) sorriu. Vale.'; } },
    { t: 'Acenar como se fosse da família', fx: () => { B.stat('hap', 4); return 'Você acenou com tanta intimidade que um guarda conferiu duas vezes se você não era primo de alguém.'; } },
    { t: 'Perguntar quem é quem na carruagem', fx: () => { learn(3); B.stat('int', 1); return 'Uma senhora te explicou a árvore genealógica real inteira, com 14 duques e 3 escândalos. Você entendeu metade e adorou tudo.'; } }
  ]
});
AB({
  id: 'tr_bo_pombos', cc: 'BO', p: 0.1, icon: '🕊️', title: 'Os pombos de Sua Majestade',
  fx: () => { B.stat('hap', 2); return B.pick(['Você espantou um pombo na praça e um guarda veio avisar, com toda a educação, que os pombos são protegidos pela Coroa. Você pediu desculpas ao pombo.', 'Aqui o chá das cinco é às cinco em ponto. Às 17h01, o país inteiro já está olhando torto para quem não parou.', 'Você descobriu que na Bobônia existe feriado até para o aniversário do cavalo do rei. Você nunca foi tão a favor da monarquia.']); }
});

// ======================================================================
// A) MORAR FORA — GENÉRICOS (qualquer país)
// ======================================================================
const FOOD = {
  BR: [['feijoada completa', 'Tem orelha, pé e rabo de porco ali dentro, e eles chamam isso de almoço de sábado.'], ['pizza de chocolate com morango', 'Sim, pizza. Doce. Servida como sobremesa de um rodízio de pizza salgada.'], ['açaí na tigela com granola, banana e leite em pó', 'Uma montanha roxa que eles comem como se fosse a coisa mais normal do mundo.']],
  PT: [['francesinha', 'Um sanduíche coberto de queijo derretido e molho, com um ovo no topo. É sanduíche ou piscina?'], ['caracóis cozidos', 'Uma tigela de caracolzinhos que se come com palito, acompanhada de conversa fiada.']],
  US: [['sanduíche de pasta de amendoim com geleia', 'Doce e salgado ao mesmo tempo, grudando no céu da boca.'], ['peru inteiro com molho de frutas vermelhas', 'Um peru do tamanho de uma criança, com geleia do lado.']],
  AR: [['morcela no assado', 'Uma linguiça escura e misteriosa, servida com o maior orgulho do mundo.'], ['alfajor triplo', 'Três camadas de biscoito e uma quantidade irresponsável de doce de leite.']],
  JP: [['natto', 'Soja fermentada que gruda em fios, como teia de aranha, e tem um cheiro... marcante.'], ['bolinhos de polvo', 'Bolinhas de massa com polvo dentro e uns flocos por cima que dançam com o calor.']],
  IT: [['massa com tinta de lula', 'Um macarrão completamente preto que deixa os dentes da mesma cor.'], ['sanduíche de bucho', 'Dobradinha dentro do pão, vendida numa barraquinha de rua com fila na porta.']],
  FR: [['escargots na manteiga de alho', 'Caracóis. Com pinça. Em restaurante chique.'], ['coxas de rã empanadas', 'Dizem que tem gosto de frango. Todo bicho estranho "tem gosto de frango".']],
  DE: [['chucrute com joelho de porco', 'Repolho azedo e um joelho de porco do tamanho de uma bola de boliche.'], ['pãozinho com carne crua temperada', 'Carne moída crua com cebola, no pão, no café da manhã.']],
  ES: [['polvo com páprica', 'Pedaços de polvo com azeite e páprica, servidos num pratinho de madeira.'], ['chocolate quente com churros às 6h', 'Depois da noitada, todo mundo toma um chocolate tão grosso que a colher fica em pé.']],
  MX: [['gafanhotos tostados com limão', 'Crocantes, picantes e com perninhas.'], ['frango com mole', 'Um molho escuro com dezenas de ingredientes. Inclusive chocolate. No frango.']],
  GB: [['feijão doce no café da manhã', 'Feijão. Com molho de tomate adocicado. Em cima de torrada. Às 7h da manhã.'], ['pudim preto', 'Que não é pudim, nem é doce. É uma espécie de chouriço.']],
  CA: [['poutine', 'Batata frita, pedacinhos de queijo que rangem no dente e molho de carne por cima.'], ['cauda de castor', 'Calma: é só um doce frito no formato de uma cauda de castor. Você acha.']],
  AO: [['funje com calulu', 'Uma massa macia de mandioca com um ensopado de peixe seco e legumes.'], ['mufete', 'Peixe grelhado com feijão no óleo de palma, banana-pão e mandioca. Uma festa no prato.']],
  KR: [['kimchi em todas as refeições', 'Acelga fermentada e apimentada. No café, no almoço, no jantar. Até nos seus sonhos.'], ['polvo vivo picadinho', 'Os pedacinhos ainda se mexem no prato. Ainda. Se. Mexem.']],
  AU: [['pasta preta de levedura na torrada', 'Salgada, amarga e espalhada com uma confiança que você não entende.'], ['hambúrguer de canguru', 'O bicho símbolo do país, agora no pão.']],
  BO: [['torta da coroação', 'Sete andares de massa folhada com uma coroa de açúcar em cima. Comer a coroa dá azar (ou multa, ninguém sabe ao certo).'], ['sopa de nabo do palácio', 'Receita oficial da corte desde 1600 e pouco. Tem gosto de nabo. Muito nabo.']]
};
const FOOD_DEF = [['o prato típico da região', 'Ninguém soube explicar direito o que tem dentro. "É bom, confia."']];
AB({
  id: 'tr_comida', p: 0.06, icon: '🍽️', title: 'Comida misteriosa',
  setup: G => { const d = B.pick(FOOD[G.country] || FOOD_DEF); return { n: d[0], d: d[1] }; },
  text: (G, c) => `Os vizinhos te convidaram para provar uma especialidade local: ${c.n}. ${c.d}`,
  choices: [
    { t: 'Provar sem pensar', fx: (G, c) => { if (B.chance(B.trait('aventureiro') ? 0.8 : 0.55)) { B.stat('hap', 5); return { t: `Você provou ${c.n} e... amou! Pediu a receita e mandou foto para a família, que achou que era piada.`, c: 'good' }; } B.stat('hea', -2); B.stat('hap', -1); return { t: `Você provou ${c.n}, sorriu, mastigou por dez minutos e engoliu com força de vontade. Os vizinhos ficaram felizes. Seu estômago, nem tanto.`, c: 'bad' }; } },
    { t: 'Perguntar o que tem dentro antes', fx: G => { B.stat('int', 1); learn(2); return 'A explicação foi longa, detalhada e com gestos. Você entendeu tudo e, justamente por isso, comeu bem devagar.'; } },
    { t: 'Oferecer uma comida da sua terra em troca', fx: G => { B.stat('hap', 4); B.skill('culinaria', 2); saud(-4); return `Você cozinhou ${comida(G)} e os vizinhos pediram bis. Intercâmbio gastronômico: missão cumprida.`; } }
  ]
});
AB({
  id: 'tr_neve', p: 0.3, icon: '❄️', title: 'Neve pela primeira vez',
  cond: G => hereYrs(G) <= 2 && coldIn(G.country, G.city) && !viuNeve(G),
  text: G => `Você acordou, abriu a cortina e ${G.city} estava toda branca. É neve. Neve de verdade, não de filme. Você está ${B.g('parado', 'parada')} na janela como uma criança.`,
  choices: [
    { t: 'Sair de pijama para tocar', fx: () => { B.stat('hap', 8); B.memory('Viu neve pela primeira vez', '❄️'); if (B.chance(0.3)) { B.disease('resfriado'); return 'Você correu de pijama e chinelo, pegou neve com as mãos e gritou. Valeu cada espirro dos dias seguintes.'; } return { t: 'Você saiu de pijama, pegou neve com as mãos e gritou de alegria. Os vizinhos acenaram com aquela cara de "primeira vez, né?".', c: 'good' }; } },
    { t: 'Fazer um boneco de neve', fx: () => { B.stat('hap', 7); B.memory('Fez o primeiro boneco de neve', '⛄'); return { t: 'Seu boneco ficou torto, com uma cenoura de nariz e um gorro emprestado. É a coisa mais linda que você já fez.', c: 'good' }; } },
    { t: 'Provar a neve', fx: () => { B.stat('hap', 5); B.memory('Viu neve pela primeira vez', '❄️'); return 'Tem gosto de... nada. Gelado. Mesmo assim, inesquecível.'; } }
  ]
});
AB({
  id: 'tr_mercado', p: 0.06, icon: '🛒', title: 'Socorro no mercado',
  cond: G => hereYrs(G) <= 5 && !native(G, G.country),
  setup: () => ({ it: B.pick(['fermento', 'sal grosso', 'creme de leite', 'amaciante de roupa', 'bicarbonato', 'um abridor de lata', 'polvilho']) }),
  text: (G, c) => `No mercado ${B.deCid(G.city)}, você procurou ${c.it} por 20 minutos. Agora vai ter que perguntar a um funcionário. Em ${lname(clang(G.country))}.`,
  choices: [
    { t: 'Perguntar com confiança', fx: (G, c) => { const f = flu(G); learn(2); if (f >= 60) { B.stat('hap', 3); return { t: `Você perguntou como um local e o funcionário te levou direto até ${c.it}. Até elogiou sua pronúncia.`, c: 'good' }; } if (f >= 30) return `Você perguntou de um jeito quase certo. O funcionário te levou, muito solícito, até a seção de... ração para peixes. Quase.`; B.stat('hap', -2); return `Você fez uma mímica de ${c.it}, com o corpo todo. Juntou gente. Uma senhora acertou e todo mundo aplaudiu.`; } },
    { t: 'Usar o tradutor do celular', fx: (G, c) => { if (B.chance(0.5)) return `O tradutor funcionou e você achou ${c.it}. A tecnologia venceu.`; B.stat('hap', -1); return 'O tradutor transformou seu pedido numa frase constrangedora. O funcionário ficou vermelho e foi chamar o gerente.'; } },
    { t: 'Levar o que parecer mais parecido', fx: () => { B.stat('hap', -1); return B.pick(['Você levou o que parecia açúcar. Era sal. O bolo ficou com gosto de mar.', 'Você levou o que parecia leite. Era iogurte para beber sabor pepino. Experiência.', 'Você levou o que parecia farinha. Era gesso. Felizmente você leu o rótulo em casa.']); } }
  ]
});
AB({
  id: 'tr_visto', p: 0.04, once: false, icon: '🛂', title: 'O visto vai vencer',
  cond: G => !G.flags['tr_cid_' + G.country] && hereYrs(G) <= 15,
  text: G => `Chegou uma carta: seu visto ${noP(G.country)} vence em 30 dias. Para renovar, você precisa de 11 documentos, 2 fotos num tamanho que não existe e um comprovante de que você existe.`,
  choices: [
    { t: () => `Juntar tudo sozinh${o()}`, fx: G => { B.stat('hap', -2); if (B.chance(0.45 + G.me.int / 250)) { B.stat('int', 1); return { t: 'Depois de três semanas de filas e cópias autenticadas, visto renovado! Você merecia um troféu.', c: 'good' }; } B.money(-P(1500)); return { t: 'Faltou um carimbo. Você pagou uma taxa de urgência e renovou no último dia, com o coração na boca.', c: 'bad' }; } },
    { t: () => `Contratar um advogado de imigração (${R$(P(4000))})`, cond: () => B.age() < 18 || B.cash() >= P(4000), fx: () => { B.money(-P(4000)); return { t: 'O advogado resolveu tudo enquanto você dormia. Caro, mas você ganhou três semanas de vida.', c: 'good' }; } },
    { t: 'Deixar para a última hora', fx: () => { if (B.chance(0.5)) { B.stat('hap', 3); return 'Você deixou para a última hora e, milagrosamente, deu certo. Não faça isso de novo.'; } B.money(-P(3000)); B.stat('hap', -6); return { t: 'O visto venceu por dois dias. Multa, sermão do funcionário e uma semana de pesadelos com carimbos.', c: 'bad' }; } }
  ]
});
AB({
  id: 'tr_natal', p: 0.05, once: false, icon: '🎄', title: 'Natal longe de casa',
  cond: G => hereYrs(G) >= 1,
  text: G => `É Natal ${noP(G.country)}. As ruas estão enfeitadas, mas ${B.partner() || B.kids().length ? 'falta a família de lá, falta' : 'não tem a sua família, nem'} ${comida(G)}${B.partner() || B.kids().length ? ' e falta' : ', nem'} aquele parente falando alto na mesa. A saudade apertou.`,
  choices: [
    { t: 'Videochamada com a família toda', fx: () => { famHome().forEach(p => B.bond(p, B.rand(2, 5))); saud(-12); B.stat('hap', 4); return { t: 'A família se espremeu na frente da câmera. Te mostraram a ceia, o amigo-secreto e o cachorro de gorro. Você beijou a tela e engordurou o celular.', c: 'good' }; } },
    { t: 'Ceia com outros imigrantes', fx: G => { const ks = otherCountries(born(G), G.country); const k = ks.length ? B.pick(ks) : G.country; const p = mkNpc(k, { rel: 'amigo', age: ageNear(-8, 8), bond: B.rand(55, 70) }); B.stat('hap', 6); saud(-6); return { t: `Cada um levou um prato de casa. A mesa virou um mapa-múndi. Você fez amizade com ${B.name(p)} (${tag(k)}), que também estava longe da família.`, c: 'good' }; } },
    { t: 'Pegar um plantão no trabalho', cond: () => !!B.G.job, fx: () => { B.money(P(B.rand(800, 2000))); B.stat('hap', -4); saud(4); return B.temFirma() ? 'Você trabalhou na noite de Natal e ganhou hora extra. Às onze, a máquina de lanches soltou um panetone que ninguém tinha pago. O plantão inteiro comeu em pé.' : 'Você atendeu um cliente na noite de Natal e cobrou adicional noturno. Ele pagou sem reclamar e perguntou se você não queria ficar mais um pouco.'; } }
  ]
});
const conterr = (G, g) => { const d = dem(born(G), g); return d ? `${g === 'f' ? 'outra' : 'outro'} ${d}` : (g === 'f' ? 'uma conterrânea' : 'um conterrâneo'); };
AB({
  id: 'tr_conterraneo', p: 0.07, icon: '🫂', dx: 'Alguém do seu país', title: 'Alguém de casa',
  setup: () => ({ g: B.chance(0.5) ? 'm' : 'f' }),
  text: (G, c) => `${B.comum(G) ? 'No transporte público' : 'No aeroporto'} ${B.deCid(G.city)}, você ouviu alguém dizer ao telefone ${isBR(G) ? B.pick(['"Gente, que frio é esse?!"', '"Mãe, tô comendo direitinho, juro!"', '"Cadê o feijão desse país, meu Deus?"']) : 'umas frases na sua língua, com o sotaque da sua terra'}. Era ${conterr(G, c.g)}! Vocês se olharam como quem encontra um parente perdido.`,
  choices: [
    { t: 'Puxar papo na hora', fx: (G, c) => { const p = mkNpc(born(G), { rel: 'amigo', g: c.g, age: ageNear(-8, 8), bond: B.rand(60, 78) }); saud(-10); B.stat('hap', 5); return { t: `Vocês conversaram até perder a hora. ${B.name(p)} sabe onde comprar ${comida(G)} na cidade e agora é ${B.gp(p, 'seu amigo', 'sua amiga')} de saudade compartilhada.`, c: 'good' }; } },
    { t: 'Fingir que é daqui', fx: () => 'Você fingiu que não entendeu. A outra pessoa também fingiu. Vocês sabem. E sabem que sabem.' },
    { t: G => isBR(G) ? 'Dar um abraço sem pedir licença' : 'Cumprimentar do jeito de casa', fx: (G, c) => { const p = mkNpc(born(G), { rel: 'amigo', g: c.g, age: ageNear(-8, 8), bond: B.rand(65, 80) }); saud(-8); B.stat('hap', 6); return { t: `Os outros passageiros acharam estranho. Vocês não ligaram. ${B.first(p)} já te chamou para um almoço de domingo com comida de casa.`, c: 'good' }; } }
  ]
});
AB({
  id: 'tr_confundido', p: 0.06, icon: '🤔', title: 'De onde você é mesmo?',
  setup: G => { const ks = otherCountries(born(G), G.country).filter(k => DEM[k]); return ks.length ? { k: B.pick(ks) } : null; },
  text: (G, c) => isBR(G) && B.chance(0.5) ? `Pela décima vez, alguém ${B.emCid(G.city)} perguntou se no Brasil se fala espanhol e se a capital é Buenos Aires. Hoje, ${umColega(G).toLowerCase()} ainda jurou que você é ${dem(c.k, G.me.g)}.` : `Pela décima vez, alguém ${B.emCid(G.city)} jurou que você é ${dem(c.k, G.me.g)}. Hoje até te cumprimentaram na língua de lá.`,
  choices: [
    { t: 'Dar uma aula de geografia com mapa', fx: G => { B.stat('int', 1); B.npcs('colega').forEach(p => B.bond(p, 1)); return `Você desenhou um mapa num guardanapo e explicou tudo. Agora ${roda(G)} sabe onde fica ${oP(born(G))}. Mais ou menos.`; } },
    { t: 'Entrar no personagem', fx: (G, c) => { B.stat('hap', 4); B.stat('karma', -1); return `Você passou a tarde fingindo ser ${dem(c.k, G.me.g)}, com sotaque e tudo. Ninguém percebeu. Você está assustad${o()} com o próprio talento.`; } },
    { t: 'Ensinar algo bem típico da sua terra', fx: G => { B.stat('hap', 3); saud(-3); return isBR(G) ? 'Você ensinou a fazer brigadeiro e a dançar um forrozinho. Ninguém mais te confunde. Agora te chamam pelo nome... e pedem brigadeiro.' : `Você ensinou uma receita e uma música ${doP(born(G))}. Ninguém mais te confunde com ninguém.`; } }
  ]
});
function oP(k) { const a = art(k); return (a ? a + ' ' : '') + cname(k); }
AB({
  id: 'tr_sotaque', p: 0.06, icon: '🗨️', title: 'Seu sotaque',
  text: G => `${colegas(G)} ${B.emCid(G.city)} adoram o seu sotaque. Pedem pra você repetir palavras só para rir com carinho. Hoje pediram ${SOTAQ[clang(G.country)] || '"aquela palavra difícil"'} quatro vezes.`,
  choices: [
    { t: 'Repetir e rir junto', fx: () => { B.stat('hap', 4); B.npcs('colega').forEach(p => B.bond(p, 2)); return { t: 'Você repetiu, exagerou e fez todo mundo chorar de rir. O sotaque virou sua marca registrada.', c: 'good' }; } },
    { t: 'Treinar até perder o sotaque', fx: () => { learn(4); B.stat('hap', -1); return 'Você treinou na frente do espelho por semanas. Melhorou bastante. Mas quando fica nervos' + o() + ', o sotaque volta com força total.'; } },
    { t: 'Ensinar uma palavra da sua língua', fx: G => { B.stat('hap', 3); return clang(born(G)) === 'pt' ? `Você ensinou "saudade" e "cafuné". Agora ${roda(G)} usa as duas, errado e com muito amor.` : 'Você ensinou uma palavra intraduzível da sua terra. Agora todo mundo usa, do jeito errado e com muito amor.'; } }
  ]
});
AB({
  id: 'tr_bico', max: 65, p: 0.08, icon: '🧽', title: 'Trabalho de imigrante',
  cond: G => !G.job && !B.inSchool() && !G.flags.retired && hereYrs(G) <= 4,
  setup: G => { const j = B.pick([['lavar pratos num restaurante', 'lavando pratos'], ['fazer entregas de bicicleta', 'fazendo entregas de bicicleta'], ['limpar escritórios de madrugada', 'limpando escritórios de madrugada'], ['cuidar de idosos', 'cuidando de idosos'], ['colher frutas numa fazenda', 'colhendo frutas'], ['servir mesas num bar', 'servindo mesas']]); return { j: j[0], jg: j[1], dip: B.eduLevel() >= 4 }; },
  text: (G, c) => `${c.dip ? `Seu diploma ${doP(born(G))} não vale ${noP(G.country)} sem revalidação.` : 'Sem contatos e sem experiência local, as portas não estão abrindo.'} A única vaga que apareceu foi para ${c.j}.`,
  choices: [
    { t: 'Aceitar e ralar', fx: (G, c) => { B.money(P(B.rand(9000, 16000))); B.stat('hap', -3); B.stat('hea', -2); learn(4); return { t: `Você passou meses ${c.jg}, aprendeu gírias com os colegas e mandou foto do primeiro salário para casa. Cansativo, mas honesto.`, c: 'good' }; } },
    { t: () => `Investir na revalidação (${R$(P(6000))})`, cond: (G, c) => c.dip, fx: G => { B.money(-P(6000)); if (B.chance(0.4 + G.me.int / 250)) { B.setFlag('tr_revalida', G.year); B.stat('hap', 8); return { t: 'Depois de provas, traduções juramentadas e muita paciência, seu diploma foi reconhecido! Agora é procurar emprego na sua área.', c: 'good' }; } B.stat('hap', -5); return { t: 'O processo empacou num documento que só existe no seu país, num cartório que fechou. Fica para depois.', c: 'bad' }; } },
    { t: G => isBR(G) ? 'Vender coxinha e brigadeiro' : 'Vender comida típica da sua terra', fx: G => { B.skill('culinaria', 3); if (B.chance(0.35 + B.skill('culinaria') / 250)) { B.money(P(B.rand(6000, 14000))); B.stat('hap', 6); return { t: isBR(G) ? 'A coxinha virou febre! Teve fila de gringo na sua porta e encomenda para festa de empresa.' : 'Sua comida virou febre no bairro! Teve fila e encomenda para festa de empresa.', c: 'good' }; } B.money(-P(800)); return { t: 'Você vendeu meia dúzia e comeu o resto. Pelo menos matou a saudade.', c: 'bad' }; } }
  ]
});
AB({
  id: 'tr_clima', p: 0.07, icon: '🌡️', title: 'Choque térmico',
  cond: G => hereYrs(G) <= 5 && coldIn(G.country, G.city) !== coldIn(born(G)),
  fx: G => { B.stat('hap', -1); B.stat('hea', B.rand(-2, 1)); return coldIn(G.country, G.city) ? B.pick([`O inverno ${B.emCid(G.city)} escurece às 16h. Você jantou às 17h e foi dormir às 20h, desnortead${o()}.`, 'Você descobriu que existem pelo menos 14 tipos de frio, e todos entram pela gola do casaco.', 'Você usou ceroula, segunda pele, blusa, moletom, casaco e cachecol. E ainda estava com frio. No nariz.']) : B.pick([`O calor ${B.deCid(G.city)} derreteu seu chinelo no asfalto. Você nunca suou tanto parado.`, 'Você descobriu o que é umidade: o ar é praticamente uma sopa. Seu cabelo tem vida própria agora.', 'Ventilador, ar-condicionado e banho gelado três vezes por dia. E mesmo assim você sonha com casaco.']); }
});
const HOL = {
  BR: 'o Carnaval: a cidade parou por cinco dias para dançar na rua fantasiada de tudo o que se pode imaginar.',
  PT: 'as festas de junho: ruas enfeitadas, sardinha assada em cada esquina e vasinhos de manjericão com versinhos.',
  US: 'o Dia de Ação de Graças: peru gigante, família reunida e futebol americano na TV o dia inteiro.',
  AR: 'o Dia do Amigo: os restaurantes lotam e seu celular explode de mensagens de gente que você mal conhece.',
  JP: 'a época das cerejeiras: todo mundo faz piquenique debaixo das árvores floridas, até de terno e gravata.',
  IT: 'o feriadão de agosto: a cidade esvaziou e até a padaria fechou com um bilhete "volto em setembro".',
  FR: 'o feriado nacional de julho: desfile de manhã, fogos à noite e baile no quartel dos bombeiros.',
  DE: 'a grande festa de outono: tendas gigantes, roupas típicas e canecas do tamanho de baldes.',
  ES: 'a noite de São João: fogueiras na praia e gente pulando as chamas para dar sorte.',
  MX: 'a festa da Independência: gritos de "¡Viva!" à meia-noite, bandeiras por toda parte e caldo de milho em cada casa.',
  GB: 'a Noite das Fogueiras de novembro: fogos, fogueiras e batata assada no frio.',
  CA: 'o Dia do Canadá: todo mundo de vermelho e branco, fogos e um orgulho educado e contido.',
  AO: 'o Carnaval angolano: desfiles de grupos coloridos ao som de semba pela avenida.',
  KR: 'o festival da colheita: a cidade esvazia, todos visitam a família e comem bolinhos de arroz em forma de meia-lua.',
  AU: 'o feriado nacional de janeiro: churrasco no parque, praia lotada e até corrida de baratas (sim, de baratas).',
  BO: 'o Aniversário de Sua Majestade: desfile de carruagens, chuva de confete roxo e três dias de feriado para todo o reino.'
};
AB({
  id: 'tr_feriado', p: 0.06, icon: '🎆', title: 'Feriado local',
  text: G => `É época de festa ${noP(G.country)}. ${B.cap(HOL[G.country] || 'um feriado local cuja origem ninguém soube explicar, mas que todo mundo comemora com muita comida.')}`,
  choices: [
    { t: 'Participar como um local', fx: G => { B.stat('hap', 7); learn(2); saud(-4); if (B.chance(0.35)) { const p = mkNpc(G.country, { rel: 'amigo', age: ageNear(-6, 6), bond: B.rand(50, 68) }); return { t: `Você entrou na festa de cabeça e fez amizade com ${B.name(p)}, que te explicou todas as tradições (inventando metade, você desconfia).`, c: 'good' }; } return { t: 'Você entrou na festa de cabeça, comeu de tudo e voltou para casa sentindo que pertence um pouquinho mais a este lugar.', c: 'good' }; } },
    { t: 'Aproveitar o dia para descansar', fx: () => { B.stat('hea', 2); B.stat('hap', 3); return 'Feriado é feriado em qualquer língua. Você dormiu até meio-dia e não se arrepende.'; } },
    { t: 'Trabalhar (paga dobrado)', cond: () => !!B.G.job, fx: () => { B.money(P(B.rand(500, 1500))); B.stat('hap', -2); return 'Você trabalhou no feriado e ouviu a festa pela janela. O dinheiro extra consolou. Um pouco.'; } }
  ]
});
AB({
  id: 'tr_saudade_comida', p: 0.07, icon: '🥺', title: 'Saudade no estômago',
  setup: G => ({ f: comida(G) }),
  text: (G, c) => `Bateu uma saudade absurda de ${c.f}. Numa lojinha de importados ${B.emCid(G.city)}, você achou um pacotinho empoeirado custando ${R$(P(90))}.`,
  choices: [
    { t: 'Pagar o absurdo', fx: (G, c) => { B.money(-P(90)); B.stat('hap', 6); saud(-8); return { t: `Você pagou sem pensar e comeu ${c.f} de olhos fechados. Por cinco minutos, você estava em casa.`, c: 'good' }; } },
    { t: 'Tentar fazer em casa', fx: (G, c) => { B.skill('culinaria', 3); if (B.skill('culinaria') >= 40 || B.chance(0.35)) { B.stat('hap', 6); saud(-10); return { t: `Com ingredientes adaptados e muita fé, você fez ${c.f}. Ficou quase igual. Você ligou para casa só para contar.`, c: 'good' }; } B.stat('hap', -2); return { t: `Sua versão de ${c.f} ficou... diferente. Você comeu mesmo assim, chorando um pouquinho.`, c: 'bad' }; } },
    { t: 'Engolir a saudade', fx: () => { B.stat('hap', -2); saud(4); return 'Você fechou a geladeira, suspirou e comeu um sanduíche triste. A saudade continuou ali, sentada no sofá.'; } }
  ]
});
AB({
  id: 'tr_abraco', p: 0.06, icon: '🤗', title: 'Falta de abraço',
  cond: G => hereYrs(G) >= 1 && famHome().length > 0,
  fx: () => { saud(5); famHome().forEach(p => B.bond(p, 2)); return 'Você percebeu que faz meses que não ganha um abraço apertado de verdade. Abraçou o travesseiro e mandou um áudio de seis minutos para a família.'; }
});
AB({
  id: 'tr_lua_de_mel', p: 0.4, icon: '📸', title: 'Tudo é novidade',
  cond: G => hereYrs(G) === 1,
  fx: G => { B.stat('hap', 4); return `Primeiro ano ${noP(G.country)}: tudo é novidade. Você tira foto até de placa de rua e manda para a família, que recebe tudo dormindo por causa do fuso.`; }
});
AB({
  id: 'tr_crise', p: 0.25, icon: '🌧️', title: 'A crise do imigrante',
  cond: G => hereYrs(G) >= 2 && hereYrs(G) <= 3,
  text: 'A fase da lua de mel acabou. A saudade apertou, falar outra língua o dia inteiro cansa e o céu está cinza há semanas. Hoje, olhando pela janela, você pensou: "O que é que eu tô fazendo aqui?"',
  choices: [
    { t: 'Ligar para casa e chorar', fx: () => { famHome().forEach(p => B.bond(p, B.rand(3, 6))); saud(-15); B.stat('hap', 3); return { t: `Você chorou, ${B.maeOu('quem atendeu')} chorou junto e depois deu um sermão carinhoso. Você desligou mais leve e com uma lista de receitas.`, c: 'good' }; } },
    { t: 'Sair e fazer amigos novos', fx: G => { const p = mkNpc(G.country, { rel: 'amigo', age: ageNear(-6, 6), bond: B.rand(55, 72) }); learn(3); B.stat('hap', 6); return { t: `Você se inscreveu num grupo de corrida e conheceu ${B.name(p)}. A cidade ficou um pouco menos estranha.`, c: 'good' }; } },
    { t: 'Se jogar no trabalho e nos estudos', fx: G => { B.stat('int', 2); if (G.job) G.job.perf = B.clamp((G.job.perf || 50) + 6); B.stat('hap', -2); return 'Você mergulhou na rotina para não pensar. Rendeu muito, mas a saudade esperou você chegar em casa.'; } }
  ]
});
AB({
  id: 'tr_aniversario', p: 0.06, icon: '🎂', title: 'Parabéns em outra língua',
  cond: G => !native(G, G.country),
  fx: G => { B.stat('hap', 3); saud(3); return `No seu aniversário, os colegas cantaram parabéns em ${lname(clang(G.country))}. Outra melodia, outra letra e ${isBR(G) ? 'nenhum "é pique, é pique"' : 'nada das palmas de casa'}. Mesmo assim, você chorou um pouquinho.`; }
});
AB({
  id: 'tr_casamento_casa', p: 0.06, icon: '💒', title: 'Casamento em casa',
  setup: G => { const p = B.pick(B.npcs(['irmao', 'primo']).filter(x => x.age >= 20 && x.age <= 60 && !x.married)); return p ? { p } : null; },
  text: (G, c) => `${B.first(c.p)}, ${B.gp(c.p, 'seu', 'sua')} ${B.relName(c.p).toLowerCase()}, vai se casar ${noP(born(G))}! A passagem de ida e volta custa ${R$(P(7000))}.`,
  choices: [
    { t: 'Ir de qualquer jeito', cond: () => B.cash() >= P(7000), fx: (G, c) => { B.money(-P(7000)); B.bond(c.p, 15); famHome().forEach(p => B.bond(p, 4)); saud(-30); B.stat('hap', 10); B.incFlag('trips'); B.memory(`Voltou para o casamento de ${B.first(c.p)}`, '💒'); return { t: `Você apareceu de surpresa na cerimônia. ${B.first(c.p)} chorou mais com você do que com os votos. Você dançou até o DJ desligar o som.`, c: 'good' }; } },
    { t: 'Assistir por vídeo', fx: (G, c) => { B.bond(c.p, 3); B.stat('hap', -2); return 'Você assistiu tudo pela transmissão do celular de uma tia, que filmou o teto metade do tempo. Na hora do buquê, a conexão caiu.'; } },
    { t: () => `Mandar um presente caprichado (${R$(P(1500))})`, cond: () => B.age() < 18 || B.cash() >= P(1500), fx: (G, c) => { B.money(-P(1500)); B.bond(c.p, 6); return `${B.first(c.p)} amou o presente e mandou uma foto com ele no meio da festa. Quase como se você estivesse lá.`; } }
  ]
});
AB({
  id: 'tr_mae_visita', p: 0.06, icon: '🧳', title: 'Visita da mãe',
  setup: () => { const m = B.npcs('mae').find(x => x.age < 85); return m ? { m } : null; },
  text: (G, c) => `${B.first(c.m)}, sua mãe, veio te visitar ${noP(G.country)}! Desembarcou com duas malas: uma de roupa e outra lotada de ${isBR(G) ? 'pão de queijo congelado, goiabada, farinha de mandioca e doce de leite' : 'comida de casa suficiente para um batalhão'}.`,
  choices: [
    { t: 'Mostrar a cidade inteira', fx: (G, c) => { B.bond(c.m, 12); B.stat('hap', 6); saud(-15); B.money(-P(1200)); return { t: `Vocês passearam por tudo. ${B.first(c.m)} tirou 900 fotos, fez amizade com o padeiro sem falar a língua e chorou no aeroporto. Você também.`, c: 'good' }; } },
    { t: 'Deixar ela cozinhar', fx: (G, c) => { B.bond(c.m, 9); B.stat('hea', 2); saud(-12); return { t: 'Por duas semanas, a casa teve cheiro de casa. Ela também reorganizou seus armários e opinou sobre a sua vida. Tudo incluído no pacote.', c: 'good' }; } },
    { t: 'Torcer para a alfândega não ter visto a segunda mala', fx: (G, c) => { if (B.chance(0.4)) { B.bond(c.m, 3); return { t: `A alfândega confiscou metade da comida. Sua mãe discutiu com o fiscal em ${lname(clang(born(G)))} por 20 minutos e saiu com um pote de volta. Lenda.`, c: 'good' }; } B.bond(c.m, 6); saud(-10); return isBR(G) ? 'A mala passou inteirinha. Você comeu pão de queijo no café da manhã por um mês.' : 'A mala passou inteirinha. Você comeu comida de casa no café da manhã por um mês.'; } }
  ]
});
AB({
  id: 'tr_pais_doente', p: 0.05, icon: '🏥', dx: 'Notícia de doença em casa', title: 'Notícia de casa',
  setup: () => { const p = B.pick(B.parents().filter(x => x.age >= 58 && !x.away)); return p ? { p } : null; },
  text: (G, c) => `${B.gp(c.p, 'Seu pai', 'Sua mãe')} foi internad${B.gp(c.p, 'o', 'a')} ${noP(born(G))}. "Nada grave", dizem, mas a voz no telefone tremeu. A passagem de última hora custa ${R$(P(8000))}.`,
  choices: [
    { t: 'Pegar o primeiro voo', cond: () => B.cash() >= P(8000), fx: (G, c) => { B.money(-P(8000)); B.bond(c.p, 15); c.p.hea = B.clamp((c.p.hea || 60) + 10); saud(-20); B.incFlag('trips'); return { t: `Você chegou ao hospital com a roupa da viagem. ${B.first(c.p)} se recuperou mais rápido, segundo os médicos, "de alegria".`, c: 'good' }; } },
    { t: 'Ligar todos os dias', fx: (G, c) => { B.bond(c.p, 5); B.stat('hap', -3); return `Você ligou todos os dias, no horário de visita de lá. ${B.first(c.p)} se recuperou e disse que suas ligações foram o melhor remédio.`; } },
    { t: () => `Mandar dinheiro para o tratamento (${R$(P(5000))})`, cond: () => B.age() < 18 || B.cash() >= P(5000), fx: (G, c) => { B.money(-P(5000)); B.bond(c.p, 8); c.p.hea = B.clamp((c.p.hea || 60) + 8); B.stat('karma', 3); return 'O dinheiro pagou um quarto melhor e os remédios. Você não estava lá, mas estava em cada detalhe.'; } }
  ]
});
AB({
  id: 'tr_banco', p: 0.06, icon: '🏦', dx: 'A conta no banco daqui', title: 'O looping burocrático',
  cond: G => hereYrs(G) <= 3,
  text: () => `Para abrir conta no banco, você precisa de um comprovante de endereço. Para alugar um lugar e ter endereço, precisa de conta no banco. Você está pres${B.o()} num looping digno de filme de terror.`,
  choices: [
    { t: 'Implorar ao gerente', fx: () => { if (B.trait('carismatico') || B.chance(0.4)) { B.stat('hap', 4); return { t: 'Você contou sua história com tanto drama que o gerente abriu a conta "só desta vez". Você saiu com um cartão e um amigo.', c: 'good' }; } B.stat('hap', -3); return { t: 'O gerente foi gentil, sorriu muito e disse não. Em três idiomas.', c: 'bad' }; } },
    { t: 'Usar o endereço de um amigo', fx: () => { const f = B.pick(B.friends()); if (f) B.bond(f, 4); return f ? `${B.first(f)} deixou você usar o endereço. Agora suas cartas do banco chegam lá, e ${B.gp(f, 'ele', 'ela')} cobra em forma de jantar.` : 'Um colega de trabalho deixou você usar o endereço dele. Problema resolvido, amizade criada.'; } },
    { t: 'Abrir conta num banco digital', fx: () => { B.stat('int', 1); return 'Você baixou um aplicativo, tirou uma selfie segurando o passaporte e pronto. O futuro é estranho, mas é rápido.'; } }
  ]
});
AB({
  id: 'tr_carteira', p: 0.05, icon: '🚗', title: 'Carteira de motorista',
  cond: G => hereYrs(G) <= 5 && G.licenses && G.licenses.carro,
  text: G => `Sua carteira de motorista não vale ${noP(G.country)}.${['GB', 'AU', 'JP'].includes(G.country) ? ' E, detalhe: aqui se dirige do lado esquerdo da rua.' : ''} Para dirigir, só fazendo a prova de novo.`,
  choices: [
    { t: () => `Fazer a prova local (${R$(P(1200))})`, cond: () => B.age() < 18 || B.cash() >= P(1200), fx: G => { B.money(-P(1200)); if (B.chance(0.45 + flu(G) / 300)) { B.stat('hap', 4); return { t: 'Aprovad' + o() + '! O examinador elogiou sua baliza e reclamou da sua mania de buzinar.', c: 'good' }; } B.stat('hap', -3); return { t: 'Reprovad' + o() + ': você ligou o limpador de para-brisa em vez da seta umas seis vezes.', c: 'bad' }; } },
    { t: () => `Virar ${B.g('adepto', 'adepta')} do transporte público`, fx: () => { B.stat('hea', 2); B.stat('hap', 1); return 'Metrô, ônibus e bicicleta. Você descobriu que dá pra ler um livro inteiro por semana no trajeto.'; } },
    { t: 'Dirigir com a carteira de casa mesmo', fx: () => { if (B.chance(0.5)) return 'Ninguém te parou. Você dirigiu o ano todo rezando em cada blitz.'; B.money(-P(2500)); return { t: 'Uma blitz te parou na primeira semana. Multa salgada e o carro guinchado. Lição aprendida, em outra língua.', c: 'bad' }; } }
  ]
});
AB({
  id: 'tr_namoro_local', p: 0.06, max: 60, icon: '💞', title: 'Romance com sotaque',
  cond: () => !B.partner(),
  setup: G => { const g = prefG(); return { g, n: fname(g, G.country), l: sname(G.country) }; },
  text: (G, c) => `Você saiu algumas vezes com ${c.n}, que é daqui. A química é ótima, mas a cultura... ${c.g === 'f' ? 'Ela' : 'Ele'} achou estranho você ${isBR(G) ? B.pick(['chegar 40 minutos atrasad' + o() + ' dizendo que estava "no horário"', `dar dois beijinhos nos pais ${c.g === 'f' ? 'dela' : 'dele'} logo de cara`, 'dizer "vamos marcar" e nunca marcar']) : B.pick(['falar tão alto ao telefone', 'querer dividir a sobremesa no primeiro encontro', 'mandar 40 mensagens por dia'])}.`,
  choices: [
    { t: 'Explicar sua cultura com carinho', fx: (G, c) => { if (B.chance(0.55 + (B.trait('romantico') ? 0.15 : 0))) { const p = mkNpc(G.country, { rel: 'namorado', g: c.g, first: c.n, last: c.l, age: ageNear(-5, 5), bond: B.rand(58, 72) }); p.together = 0; B.stat('hap', 8); return { t: `${B.first(p)} achou tudo encantador e quis aprender mais. Vocês estão namorando! 💘`, c: 'good' }; } B.stat('hap', -2); return 'Foi uma conversa linda, mas vocês concluíram que funcionam melhor como amigos que se confundem mutuamente.'; } },
    { t: 'Se adaptar aos costumes daqui', fx: (G, c) => { learn(3); const p = mkNpc(G.country, { rel: 'namorado', g: c.g, first: c.n, last: c.l, age: ageNear(-5, 5), bond: B.rand(55, 68) }); p.together = 0; B.stat('hap', 5); return { t: `Você aprendeu os códigos locais de namoro (são muitos) e conquistou ${B.first(p)}. Romance oficializado, com sotaque e tudo.`, c: 'good' }; } },
    { t: 'Desistir: diferença demais', fx: () => 'Você desistiu. Mas guardou umas palavras novas e uma lembrança boa.' }
  ]
});
AB({
  id: 'tr_aula_lingua', p: 0.05, icon: '📖', title: () => B.g('Professor por acaso', 'Professora por acaso'),
  cond: G => !native(G, G.country),
  text: G => `${umColega(G)} quer aprender ${lname(clang(born(G)))} e ofereceu pagar aulas particulares. Você nunca deu aula de nada na vida.`,
  choices: [
    { t: 'Aceitar e preparar aulas', fx: G => { B.money(P(B.rand(2000, 4000))); B.stat('int', 1); const p = mkNpc(G.country, { rel: 'amigo', age: ageNear(-8, 8), bond: B.rand(55, 70) }); return { t: `${B.first(p)} virou ${B.gp(p, 'seu melhor aluno', 'sua melhor aluna')} e depois ${B.gp(p, 'um amigo', 'uma amiga')}. A primeira frase que aprendeu foi "${isBR(G) ? 'que saudade de um pão de queijo' : 'que saudade de casa'}".`, c: 'good' }; } },
    { t: 'Ensinar só gírias', fx: G => { B.stat('hap', 4); B.stat('karma', -1); return isBR(G) ? 'Seu aluno agora diz "tipo assim", "mano" e "bagulho" em reuniões formais. Você se sente realizad' + o() + '.' : 'Seu aluno agora fala gírias de rua em reuniões formais. Você se sente realizad' + o() + '.'; } },
    { t: 'Ensinar de graça, por amizade', fx: () => { B.stat('karma', 3); B.stat('hap', 3); B.npcs('colega').forEach(p => B.bond(p, 2)); return `Você deu aulas de graça ${B.temFirma() ? 'no almoço. Logo, metade da equipe' : 'no fim de semana. Logo, metade da rua'} estava participando. ${B.g('Professor nato', 'Professora nata')}.`; } }
  ]
});
AB({
  id: 'tr_comunidade', p: 0.06, icon: '🎉', title: 'Festa da comunidade',
  text: G => isBR(G) ? `A comunidade brasileira ${B.deCid(G.city)} organizou uma festa junina no salão de uma igreja: quadrilha, pamonha meio estranha (feita com milho de lata) e forró tocado num teclado.` : `Os imigrantes ${doP(born(G))} que moram ${B.emCid(G.city)} organizaram uma festa com música, comida de casa e muitos abraços.`,
  choices: [
    { t: G => isBR(G) ? 'Dançar a quadrilha' : 'Dançar como em casa', fx: G => { B.stat('hap', 8); saud(-12); const p = mkNpc(born(G), { rel: 'amigo', age: ageNear(-10, 10), bond: B.rand(55, 72) }); return { t: `${isBR(G) ? '"Olha a cobra! É mentira!"' : 'A música de casa tocou alto.'} Você dançou até cansar e saiu com o contato de ${B.name(p)}, que mora a duas quadras da sua casa.`, c: 'good' }; } },
    { t: 'Levar um prato caseiro', fx: G => { B.skill('culinaria', 2); B.stat('hap', 5); saud(-8); return `Seu prato acabou em dez minutos. Uma senhora disse que estava "igualzinho ao da mãe dela". Maior elogio possível.`; } },
    { t: 'Passar só para dar um oi', fx: () => { B.stat('hap', 3); saud(-4); return 'Você foi "só dar um oi" e saiu quatro horas depois, com marmita e convite para um batizado.'; } }
  ]
});
AB({
  id: 'tr_madrugada', p: 0.06, icon: '📺', title: 'Fuso horário do coração',
  fx: G => { B.stat('hap', 2); B.stat('hea', -1); return isBR(G) ? 'Você acordou às 4h da manhã para ver o jogo do seu time pela internet, de pijama, comemorando gol em silêncio para não acordar os vizinhos.' : `Você acordou de madrugada para acompanhar uma notícia ${doP(born(G))} e acabou vendo o nascer do sol pela janela.`; }
});
AB({
  id: 'tr_cidadania', p: 0.12, once: false, min: 21, icon: '🛂', title: 'Pedido de cidadania',
  cond: G => hereYrs(G) >= 5 && !G.flags['tr_cid_' + G.country],
  text: G => `Depois de ${B.anos(hereYrs(G))} ${noP(G.country)}, você pode pedir a cidadania. Tem prova de idioma, prova de história e uma entrevista com um funcionário muito sério.`,
  choices: [
    { t: 'Estudar muito e fazer a prova', fx: G => { B.stat('int', 1); const ok = B.chance(0.2 + flu(G) / 200 + G.me.int / 300); if (ok) { B.setFlag('tr_cid_' + G.country, G.year); B.stat('hap', 12); B.memory(`Ganhou a cidadania ${doP(G.country)}`, '🛂'); return { t: `Aprovad${o()}! Na cerimônia, você jurou lealdade com a voz embargada. Agora tem dois passaportes: ${cflag(born(G))} e ${cflag(G.country)}.`, c: 'good', confetti: true }; } B.stat('hap', -4); return { t: 'Reprovad' + o() + ' por pouco: errou o ano de uma batalha e o nome de um rio. Dá pra tentar de novo mais pra frente.', c: 'bad' }; } },
    { t: 'Agora não', fx: () => 'Você guardou o formulário na gaveta. Ele vai ficar te olhando por lá.' }
  ]
});
AB({
  id: 'tr_sonho_idioma', p: 0.25, icon: '💭', title: 'Sonhando em outra língua',
  cond: G => !native(G, G.country) && flu(G) >= 60,
  fx: G => { B.stat('hap', 3); B.memory(`Sonhou em ${lname(clang(G.country))} pela primeira vez`, '💭'); return `Você sonhou em ${lname(clang(G.country))} pela primeira vez. No sonho, você conversava fluentemente com um pato. Ele corrigiu o seu sotaque.`; }
});
AB({
  id: 'tr_esquece', p: 0.08, icon: '🫢', title: 'Como é que se diz?',
  cond: G => (G.flags.tr_fora || 0) >= 6 && !native(G, G.country) && famHome().length > 0,
  fx: G => { B.stat('hap', 1); return `Ligando para casa, você esqueceu como se diz "${B.pick(['liquidificador', 'guarda-chuva', 'prendedor de roupa', 'escorredor de macarrão', 'abridor de garrafa'])}" em ${lname(clang(born(G)))}. A família riu por dez minutos e agora te chama de "${isBR(G) ? B.g('gringo', 'gringa') : 'turista'}".`; }
});
AB({
  id: 'tr_filho_bilingue', p: 0.07, min: 22, icon: '🧒', title: (G, c) => (c && c.k ? B.gp(c.k, 'Filho bilíngue', 'Filha bilíngue') : 'Filho bilíngue'),
  cond: G => !native(G, G.country),
  setup: () => { const k = B.pick(B.kids().filter(x => x.age >= 4 && x.age <= 15)); return k ? { k } : null; },
  text: (G, c) => `${B.first(c.k)} fala ${lname(clang(G.country))} melhor que você e agora corrige sua pronúncia na frente dos outros. Ontem, você perguntou algo em ${lname(clang(born(G)))} e ${B.gp(c.k, 'ele', 'ela')} respondeu na língua daqui.`,
  choices: [
    { t: G => `Regra da casa: aqui se fala ${lname(clang(born(G)))}`, fx: (G, c) => { B.bond(c.k, -2); B.stat('hap', 2); return `${B.first(c.k)} reclamou por semanas, mas um dia ligou para a avó e conversou sem tropeçar. Você fingiu que não chorou.`; } },
    { t: () => 'Deixar a criança ser sua professora', fx: (G, c) => { B.bond(c.k, 7); learn(4); return { t: `${B.first(c.k)} adorou o cargo. Agora te dá aulas com quadro, prova e nota. Você tirou 6.`, c: 'good' }; } },
    { t: 'Mostrar desenhos e músicas de casa', fx: (G, c) => { B.bond(c.k, 5); saud(-5); return `Vocês assistiram a desenhos e cantaram músicas de quando você era criança. ${B.first(c.k)} agora canta tudo com um sotaque gringo adorável.`; } }
  ]
});
AB({
  id: 'tr_remessa', p: 0.05, icon: '💸', dx: 'Dinheiro para a família', title: 'As contas lá de casa',
  setup: () => { const p = B.pick(B.parents().filter(x => !x.away)); return p ? { p } : null; },
  text: (G, c) => `${B.gp(c.p, 'Seu pai', 'Sua mãe')} comentou, meio sem querer, que as contas estão apertadas ${noP(born(G))}. Disse que "não é nada", e disse de novo.`,
  choices: [
    { t: () => `Mandar ${R$(P(3000))}`, cond: () => B.cash() >= P(3000), fx: (G, c) => { B.money(-P(3000)); B.bond(c.p, 10); B.stat('karma', 4); B.stat('hap', 3); return { t: `${B.first(c.p)} disse que não precisava, aceitou e mandou uma foto da geladeira cheia. Melhor foto do ano.`, c: 'good' }; } },
    { t: () => `Mandar o que dá (${R$(P(800))})`, cond: () => B.age() < 18 || B.cash() >= P(800), fx: (G, c) => { B.money(-P(800)); B.bond(c.p, 5); B.stat('karma', 2); return `Não foi muito, mas chegou na hora certa. Você recebeu um áudio emocionado e um "não precisava, mas ${B.gp(c.p, 'obrigado', 'obrigada')}".`; } },
    { t: 'Fingir que a ligação caiu', fx: (G, c) => { B.bond(c.p, -4); B.stat('karma', -3); return { t: 'Você fingiu que a ligação caiu. A culpa não caiu junto.', c: 'bad' }; } }
  ]
});
AB({
  id: 'tr_pergunta', p: 0.06, icon: '🙋', title: 'Perguntas curiosas',
  text: G => isBR(G) ? umColega(G) + ' perguntou, com toda a sinceridade, se no Brasil você ia para a escola pendurad' + o() + ' em cipó e se tinha um macaco de estimação.' : `${umColega(G)} fez perguntas muito curiosas sobre ${oP(born(G))}: se lá tem internet, se as pessoas moram em casas de verdade e se você já viu um semáforo.`,
  choices: [
    { t: 'Explicar com fotos e paciência', fx: G => { B.stat('int', 1); B.npcs('colega').forEach(p => B.bond(p, 1)); return `Você mostrou fotos da sua cidade, dos prédios e do trânsito. ${G.job || B.inSchool() ? 'O colega' : 'O vizinho'} ficou chocado: "Mas é igual aqui!" Quase, quase.`; } },
    { t: 'Confirmar tudo, muito sério', fx: G => { B.stat('hap', 5); return isBR(G) ? `Você disse que sim, que tinha uma onça chamada Jurema e ia ${G.job ? 'ao trabalho' : 'pra escola'} de cipó. Ele contou para ${G.job ? 'a empresa inteira' : 'o recreio'}. Você nunca vai desmentir.` : `Você confirmou tudo com a maior seriedade. Ele contou para ${G.job ? 'a empresa inteira' : 'o recreio'}. Você nunca vai desmentir.`; } },
    { t: 'Devolver com perguntas igualmente absurdas', fx: G => { B.stat('hap', 4); return `Você perguntou se ele mora num castelo e se tem um dragão. Vocês riram até ${G.job ? 'a chefia aparecer' : 'a vizinha reclamar do barulho'}. Agora são amigos.`; } }
  ]
});
AB({
  id: 'tr_musica_bar', p: 0.06, icon: '🎵', title: 'Música de casa',
  fx: G => { B.stat('hap', 3); saud(-5); return isBR(G) ? `Num bar ${B.deCid(G.city)}, começou a tocar uma música brasileira. Você cantou alto, sozinh${o()}, e o bar aplaudiu sem entender uma palavra.` : `Num bar ${B.deCid(G.city)}, tocou uma música ${doP(born(G))}. Você cantou alto, sozinh${o()}, e o bar inteiro aplaudiu.`; }
});
AB({
  id: 'tr_frio_casa', p: 0.07, icon: '📞', title: 'Frio relativo',
  cond: G => coldIn(G.country, G.city) && !coldIn(born(G)) && famHome().length > 0,
  fx: G => { B.stat('hap', 2); return `Na videochamada, a família reclamou do "frio" de 18°C ${noP(born(G))}, enrolada em cobertor. Você, a -5°C, riu por dentro e por fora.`; }
});
AB({
  id: 'tr_aluguel', p: 0.06, icon: '🏠', title: 'Caça ao apartamento',
  cond: G => hereYrs(G) <= 4 && B.netWorth(G) < P(1500000) && !B.kids().some(k => k.alive !== false && !k.away && k.age < 18),
  setup: () => ({ d: B.pick(['O banheiro fica dentro da cozinha.', 'Dá pra lavar a louça sentad' + B.o() + ' na cama.', 'O dono proibiu visitas, cheiro de comida e música depois das 20h.', 'A janela dá para uma parede. Uma parede bonita, pelo menos.']) }),
  text: (G, c) => `Você foi ver um apartamento ${B.emCid(G.city)}. ${c.d} E o aluguel custa o preço de um rim.`,
  choices: [
    { t: 'Alugar mesmo assim', cond: () => B.cash() >= P(2000), fx: () => { B.money(-P(2000)); B.stat('hap', -2); return 'Você pagou o depósito e decorou com plantinhas para disfarçar. Ficou aconchegante. Apertado, mas aconchegante.'; } },
    { t: 'Dividir uma casa com outros estrangeiros', fx: G => { const ks = B.shuffle(otherCountries(G.country)).slice(0, 2); const ps = ks.map(k => mkNpc(k, { rel: 'amigo', age: ageNear(-6, 6), bond: B.rand(50, 68) })); B.stat('hap', 5); learn(2); return { t: `Você foi morar com ${ps.map(p => `${B.name(p)} (${tag(p.tr_from)})`).join(' e ')}. A geladeira tem etiquetas em três idiomas e a briga pela louça é internacional.`, c: 'good' }; } },
    { t: 'Continuar procurando', fx: () => { B.stat('hap', -1); return 'Você visitou mais 14 apartamentos. O 15º era bom. Alguém fechou dez minutos antes de você.'; } }
  ]
});
AB({
  id: 'tr_visita_amigo', p: 0.06, icon: '🧭', dx: 'A visita de casa', title: 'Visita de casa',
  setup: G => { const lim = G.me.age - hereYrs(G); const f = B.pick(B.friends().filter(x => !x.tr_from && (x.met ?? 0) <= lim)); return f ? { f } : null; },
  text: (G, c) => `${B.first(c.f)} veio ${doP(born(G))} te visitar e quer conhecer TUDO ${B.emCid(G.city)} num fim de semana.`,
  choices: [
    { t: 'Virar guia turístico', fx: (G, c) => { B.bond(c.f, 12); B.stat('hap', 5); B.money(-P(1500)); saud(-8); return { t: `Vocês correram a cidade inteira. ${B.first(c.f)} voltou com 2 mil fotos e você, com a sensação de que a cidade é bonita mesmo.`, c: 'good' }; } },
    { t: 'Levar só aos lugares que os locais frequentam', fx: (G, c) => { B.bond(c.f, 8); B.stat('hap', 4); return `${B.first(c.f)} queria ver o cartão-postal, mas acabou amando o mercadinho da esquina e o bar sem placa. Viagem raiz.`; } },
    { t: 'Hospedar no sofá e continuar trabalhando', fx: (G, c) => { B.bond(c.f, -3); return `${B.first(c.f)} passeou sozinh${B.gp(c.f, 'o', 'a')} com um mapa e voltou toda noite com uma história nova. Você ouviu tudo com inveja.`; } }
  ]
});
AB({
  id: 'tr_ligacao_fuso', p: 0.06, icon: '⏰', title: 'Fuso horário',
  setup: () => { const m = B.npcs('mae').filter(p => !p.away)[0] || B.npcs('pai').filter(p => !p.away)[0]; return m ? { m } : null; },
  fx: (G, c) => { B.bond(c.m, 3); return `Você ligou para casa esquecendo o fuso horário. Eram 3h da manhã lá. ${B.gp(c.m, 'Seu pai', 'Sua mãe')} atendeu no primeiro toque, achando que era emergência, e depois conversou por uma hora.`; }
});
AB({
  id: 'tr_vizinho', p: 0.06, icon: '🚪', title: 'Vizinho de porta',
  setup: G => { const ks = otherCountries(born(G), G.country); return ks.length ? { k: B.pick(ks), g: B.chance(0.5) ? 'm' : 'f' } : null; },
  text: (G, c) => `${c.g === 'f' ? 'Sua vizinha de porta também é imigrante e veio' : 'Seu vizinho de porta também é imigrante e veio'} ${doP(c.k)} ${cflag(c.k)}. Vocês se comunicam numa mistura de idiomas, mímica e desenho em guardanapo.`,
  choices: [
    { t: 'Jantar juntos trocando receitas', fx: (G, c) => { const p = mkNpc(c.k, { rel: 'amigo', g: c.g, age: ageNear(-10, 10), bond: B.rand(58, 75) }); B.skill('culinaria', 2); B.stat('hap', 5); return { t: `${B.first(p)} cozinhou um prato ${doP(c.k)} e você retribuiu com ${comida(G)}. Agora vocês têm uma noite de jantar por semana. Saudade dividida pesa menos.`, c: 'good' }; } },
    { t: 'Cumprimentar no corredor e só', fx: () => 'Vocês se cumprimentam todo dia com um aceno e um sorriso. Às vezes é tudo o que um imigrante precisa.' }
  ]
});
AB({
  id: 'tr_visita_casa', p: 0.06, once: false, icon: '🛫', dx: 'A passagem barata para casa', title: 'Passagem em promoção',
  cond: G => hereYrs(G) >= 1 && B.cash() >= P(6500),
  text: G => `Promoção relâmpago: passagem de ida e volta ${praP(born(G))} por ${R$(P(6500))}. Você já sente o cheiro de ${comida(G)}.`,
  choices: [
    { t: 'Comprar na hora', cond: () => B.cash() >= P(6500), fx: G => { const fh = famHome(), pp = fh.some(p => p.rel === 'pai'); B.money(-P(6500)); fh.forEach(p => B.bond(p, B.rand(6, 12))); saud(-60); B.stat('hap', 12); B.incFlag('trips'); if (!G.flags.tr_visitou) { B.setFlag('tr_visitou', G.year); B.memory(`Visitou ${oP(born(G))} depois de morar fora`, '🛬'); } return { t: isBR(G) ? 'Você desembarcou e o primeiro pão de queijo do aeroporto te fez chorar. ' + (m => (m && pp ? 'Sua mãe chorou mais. Seu pai disse que era alergia.' : m ? 'Sua mãe chorou mais, e ainda trouxe outro na bolsa.' : pp ? 'Seu pai te esperava no portão errado, com uma placa com o seu nome.' : fh.length ? `${B.first(fh[0])} te esperava no portão com uma placa com o seu apelido de criança.` : 'Ninguém te esperava no portão. Você pegou um táxi e foi olhando cada placa.'))(fh.some(p => p.rel === 'mae')) : `Você desembarcou ${noP(born(G))} e o cheiro de casa te pegou ainda no aeroporto. ${fh.length ? 'A família te esperava com faixa e comida.' : 'Ninguém te esperava no portão. Você pegou um táxi e foi olhando cada placa.'}`, c: 'good' }; } },
    { t: 'Agora não dá', fx: () => { saud(3); return 'Você fechou o site e ficou olhando o teto. Ano que vem, quem sabe.'; } }
  ]
});

// ---------- crianças morando fora (ex.: continuou como filho de quem emigrou) ----------
AB({
  id: 'tr_kid_escola', min: 6, max: 17, p: 0.25, icon: '🏫', dx: 'Nome novo na escola', title: 'Escola nova, nome novo',
  cond: G => !native(G, G.country),
  setup: G => ({ n: fname(G.me.g, G.country) }),
  text: G => `Na escola ${noP(G.country)}, nenhum professor consegue pronunciar "${G.me.first}". Hoje fizeram a chamada e saiu algo parecido com um espirro.`,
  choices: [
    { t: 'Ensinar a pronúncia certa, sílaba por sílaba', fx: () => { B.stat('int', 1); B.stat('hap', 2); return 'Você deu uma aula de pronúncia para a turma inteira. A professora acertou na terceira tentativa e todo mundo aplaudiu.'; } },
    { t: (G, c) => `Aceitar o apelido "${c.n}"`, fx: (G, c) => { learn(4); B.stat('hap', 3); return `Agora, na escola, você é "${c.n}". Em casa, continua sendo ${G.me.first}. Duas identidades, como um super-herói.`; } },
    { t: () => `Ficar emburrad${o()}`, fx: () => { B.stat('hap', -2); return 'Você ficou de cara fechada até o recreio, quando alguém te ofereceu metade do lanche. Aí passou.'; } }
  ]
});
AB({
  id: 'tr_kid_interprete', min: 8, max: 17, p: 0.2, icon: '🗣️', dx: 'Intérprete dos pais', title: 'Intérprete oficial',
  cond: G => !native(G, G.country) && B.parents().some(p => !p.away) && flu(G) >= 30,
  text: () => `${B.parents().filter(p => !p.away).length >= 2 ? 'Seus pais ainda se enrolam' : (q => `${B.gp(q, 'Seu', 'Sua')} ${B.relName(q).toLowerCase()} ainda se enrola`)(B.parents().find(p => !p.away))} com a língua daqui e você virou ${B.g('o tradutor oficial', 'a tradutora oficial')} da família: no médico, no banco e até na reunião da escola. Sobre você mesm${o()}.`,
  choices: [
    { t: 'Traduzir tudo certinho', fx: () => { B.parents().filter(p => !p.away).forEach(p => B.bond(p, 5)); B.stat('int', 2); return { t: 'Você traduziu tudo, até as partes chatas. ' + B.osPais() + ' sentiram orgulho e um pouco de susto com o quanto você cresceu.', c: 'good' }; } },
    { t: 'Traduzir a reunião da escola "do seu jeito"', fx: () => { if (B.chance(0.5)) { B.stat('hap', 6); return '"A professora disse que sou um gênio e que mereço um videogame." ' + B.osPais() + ' acreditaram. Por enquanto.'; } B.parents().filter(p => !p.away).forEach(p => B.bond(p, -6)); return { t: 'A professora falava um pouco da sua língua. Ela corrigiu sua "tradução" na frente dos seus pais. Castigo bilíngue.', c: 'bad' }; } },
    { t: 'Reclamar que é só uma criança', fx: () => { B.stat('hap', 2); B.parents().filter(p => !p.away).forEach(p => B.bond(p, -1)); return 'Você reclamou, mas traduziu mesmo assim. E cobrou um sorvete por consulta.'; } }
  ]
});

// ======================================================================
// A) VOLTA PARA CASA (estranhar tudo depois de anos fora)
// ======================================================================
const chegada = G => { const n = G.flags.tr_fora || 2; famHome().forEach(p => B.bond(p, B.rand(4, 9))); B.stat('hap', 6); const v = `Voltou ${praP(born(G))}`, m = G.moments.find(x => (x.t === v || String(x.t).startsWith(v + ',')) && G.year - x.year < 3); if (m) m.t = m.t.replace(v, `${v} depois de ${B.anos(n)} fora`); else B.memory(`${v} depois de ${B.anos(n)} fora`, '🏡'); return { t: `De volta ${praP(born(G)).replace(/^para (?:(o|a)(s?) )?/, (m, a, s) => a === 'o' ? `ao${s} ` : a === 'a' ? `à${s} ` : 'a ')} depois de ${B.anos(n)} fora! ${famHome().length ? 'A família foi te buscar no aeroporto com faixa, choro e ' + comida(G) + '.' : 'Você saiu do aeroporto e respirou fundo: o ar até tem outro cheiro.'}`, c: 'good' }; };
BK({ id: 'tr_volta_chegada', p: 0.7, icon: '🏡', title: 'De volta', fx: chegada });
// a mudança é decidida no meio do ano: quem muda o país (acts.js, futebol.js) pede a frase na hora, e o evento acima fica só para os outros caminhos
TR.chegou = G => { if (G.country !== born(G) || (G.flags.tr_fora || 0) < 2 || G.flags.tr_cur === G.country || G.evDone.tr_volta_chegada != null) return ''; G.evDone.tr_volta_chegada = G.me.age; return chegada(G).t; };
BK({
  id: 'tr_volta_precos', p: 0.35, cond: G => G.year - G.flags.tr_back <= 1, icon: '🧾', dx: 'Os preços na volta', title: 'Os preços!',
  text: G => `Primeira ida ao mercado depois de ${B.anos(G.flags.tr_fora || 2)} fora. ${isBR(G) ? 'O pão de queijo, o cafezinho e o pastel custam' : 'Tudo custa'} o dobro do que você lembrava. Você ficou parad${o()} na frente da prateleira fazendo conta.`,
  choices: [
    { t: 'Reclamar com o caixa', fx: () => 'O caixa respondeu "sempre foi esse preço". Não foi. Você sabe que não foi.' },
    { t: 'Comprar tudo mesmo assim', cond: () => B.cash() >= P(300), fx: () => { B.money(-P(300)); B.stat('hap', 5); return { t: 'Pagou caro e comeu feliz. A saudade não tem preço; o pastel tem.', c: 'good' }; } },
    { t: 'Contar a todos como era "lá fora"', fx: () => { B.stat('hap', -1); famHome().forEach(p => B.bond(p, -2)); return { t: 'Ninguém aguenta mais ouvir "lá fora era assim". Até o cachorro saiu da sala.', c: 'bad' }; } }
  ]
});
BK({
  id: 'tr_volta_sotaque', p: 0.35, icon: '🗣️', title: 'Sotaque de gringo',
  cond: G => G.flags.tr_prev && clang(G.flags.tr_prev) !== clang(born(G)),
  text: G => `No almoço de família, você soltou um "${ESCAPA[clang(G.flags.tr_prev)] || 'hã... como se diz?'}" no meio da frase, sem perceber. Um tio já te apelidou de "${B.g('gringo', 'gringa')}" e a família inteira adotou.`,
  choices: [
    { t: 'Assumir o apelido com orgulho', fx: () => { B.stat('hap', 4); return 'Agora você assina mensagens no grupo da família como "' + B.g('o gringo', 'a gringa') + '". O tio ficou orgulhoso da própria piada.'; } },
    { t: 'Treinar o sotaque de antes', fx: () => { B.stat('hap', -1); return 'Em duas semanas você voltou a falar "como antes". Quase. De vez em quando ainda escapa.'; } },
    { t: 'Fazer todo mundo provar comida de lá', fx: G => { famHome().forEach(p => B.bond(p, 3)); B.skill('culinaria', 2); return `Você cozinhou um prato ${doP(G.flags.tr_prev)}. Metade da família amou, a outra metade pediu ${isBR(G) ? 'arroz e feijão' : 'a comida de sempre'}.`; } }
  ]
});
const REVERSO = {
  JP: 'Você se curvou para agradecer ao motorista do ônibus. Duas vezes.', DE: 'Você esperou o sinal verde com a rua vazia e um motoqueiro te olhou como se você fosse um ET.',
  GB: 'Você formou uma fila sozinh{o} no balcão da padaria. Ninguém entrou nela.', CA: 'Você pediu desculpas a um poste em que esbarrou.',
  US: 'Você deixou 20% de gorjeta no boteco e o garçom achou que era engano.', FR: 'Você disse "bonjour" na padaria por reflexo. A atendente riu.',
  IT: 'Você gesticulou tanto contando uma história que derrubou o copo do vizinho.', ES: 'Você chamou os amigos para jantar às 22h. Eles chegaram às 19h, com fome.',
  KR: 'Você serviu bebida para o seu tio segurando a garrafa com as duas mãos. Ele achou que você estava doente.',
  AR: 'Você ofereceu mate para o porteiro. Ele aceitou, achando que era chimarrão. Quase.', MX: 'Você pôs pimenta em tudo e a família inteira chorou no almoço.',
  AU: 'Você chamou todo mundo de "mate". Ninguém entendeu.', PT: 'Você pediu uma "bica" na padaria e te olharam com pena.', AO: 'Você disse "bué" no meio de uma frase e ninguém entendeu nada.',
  BR: 'Você cumprimentou um desconhecido com dois beijinhos. Ele recuou assustado.',
  BO: 'Você fez uma reverência para o porteiro e o chamou de "vossa mercê". Ele adorou, mas ficou preocupado.'
};
BK({
  id: 'tr_volta_choque', p: 0.35, icon: '🔄', title: 'Choque cultural ao contrário',
  text: G => `${(REVERSO[G.flags.tr_prev] || 'Você ficou parad{o} no meio da rua tentando lembrar como as coisas funcionam aqui.').replace(/\{o\}/g, o())} Depois de anos fora, a sua própria terra parece um pouquinho estrangeira.`,
  choices: [
    { t: () => `Rir de si mesm${o()}`, fx: () => { B.stat('hap', 4); return 'Você riu, contou a história no grupo da família e virou meme. Assim é que se volta pra casa.'; } },
    { t: 'Sentir saudade de lá', fx: G => { B.stat('hap', -2); return `Engraçado: agora você sente saudade ${doP(G.flags.tr_prev)}. Saudade é assim, muda de endereço mas nunca vai embora.`; } },
    { t: 'Se reacostumar rapidinho', fx: () => { B.stat('hap', 2); return `Em um mês você já estava reclamando do trânsito como se nunca tivesse saído. Bem-vind${o()} de volta.`; } }
  ]
});

// ======================================================================
// B) VIAGENS — PARA TODO MUNDO
// ======================================================================
const viajouOuSorte = G => viajou(G) || (B.age() <= 75 && B.cash() > B.price(5000) && !G.prison && !B.away() && B.chance(0.2));
TV({
  id: 'tr_mala', p: 0.05, icon: '🧳', title: 'Mala extraviada',
  cond: viajou,
  text: 'Você desembarcou de uma viagem e ficou 40 minutos olhando a esteira de bagagens girar. Todas as malas apareceram. Menos a sua.',
  choices: [
    { t: 'Fazer a reclamação no balcão', fx: () => { const r = Math.random(); if (r < 0.55) return 'A mala apareceu dois dias depois, entregue na sua porta, com uma etiqueta de um país que você nunca visitou. Ela viajou mais que você.'; if (r < 0.8) { B.stat('hap', -3); return { t: 'A mala que entregaram era de outra pessoa: roupas de mergulho, um ukulele e 14 pares de meia. A sua continua desaparecida.', c: 'bad' }; } B.money(P(1500)); return 'A mala nunca apareceu, mas a companhia te pagou uma indenização. Você comprou roupas melhores do que as que perdeu.'; } },
    { t: () => `Comprar roupas novas (${R$(P(1500))})`, cond: () => B.age() < 18 || B.cash() >= P(1500), fx: () => { B.money(-P(1500)); B.stat('hap', 2); B.stat('look', 1); return 'Você renovou o guarda-roupa por necessidade. Saiu mais estilos' + o() + ' do que entrou.'; } },
    { t: 'Usar a mesma roupa por dias', fx: () => { B.stat('hap', -3); B.stat('look', -2); return { t: 'Você lavou a mesma camiseta na pia do hotel todas as noites. Nas fotos da viagem, você está sempre igual.', c: 'bad' }; } }
  ]
});
TV({
  id: 'tr_voo_atrasado', p: 0.05, icon: '🛫', title: 'Voo atrasado',
  cond: viajouOuSorte,
  text: 'Painel do aeroporto: "ATRASADO". Depois: "ATRASADO". Depois de uma eternidade: "PREVISÃO: 9 HORAS". Ao seu redor, pessoas deitadas no chão como num acampamento.',
  choices: [
    { t: 'Dormir no chão do aeroporto', fx: () => { B.stat('hea', -2); B.stat('hap', -2); return 'Você dormiu abraçad' + o() + ' na mochila, usando o casaco de travesseiro. Acordou com um pombo te observando. Sim, tinha um pombo dentro do aeroporto.'; } },
    { t: 'Gastar no restaurante caríssimo', fx: () => { B.money(-P(250)); B.stat('hap', 2); return 'Você pagou o preço de um jantar chique por um sanduíche murcho e um suco. Mas pelo menos tinha tomada.'; } },
    { t: 'Puxar papo com quem está do lado', fx: G => { const ks = otherCountries(); const k = ks.length ? B.pick(ks) : G.country; const p = mkNpc(k, { rel: 'amigo', age: ageNear(-10, 10, 16), bond: B.rand(50, 66), extra: { tr_trip: 1 } }); B.stat('hap', 4); return { t: `Você conheceu ${B.name(p)} (${tag(k)}). Nove horas depois, vocês já tinham dividido lanche, carregador e segredos de família.`, c: 'good' }; } },
    { t: 'Exigir seus direitos no balcão', fx: () => { if (B.chance(0.6)) { B.money(P(500)); return 'Você reclamou com educação e firmeza e ganhou um voucher de refeição e um desconto na próxima viagem.'; } B.stat('hap', -2); return 'Você reclamou por 20 minutos. A atendente sorriu o tempo todo e te deu um copo d\'água. Só.'; } }
  ]
});
TV({
  id: 'tr_upgrade', p: 0.03, icon: '🥂', title: 'Upgrade surpresa',
  cond: viajou,
  fx: () => { B.stat('hap', 7); return `No embarque, chamaram seu nome: upgrade surpresa para a primeira classe! Você deitou numa poltrona-cama, comeu com talher de metal e tentou achar o botão da poltrona sem perguntar. Desembarcou ${B.g('outro homem', 'outra mulher')}.`; }
});
TV({
  id: 'tr_passaporte', min: 18, p: 0.04, icon: '📕', title: 'Passaporte vencido',
  cond: viajouOuSorte,
  text: 'Véspera da viagem. Você foi conferir os documentos com calma e... o passaporte venceu no mês passado. A viagem é amanhã às 10h.',
  choices: [
    { t: () => `Correr para o atendimento de urgência (${R$(P(800))})`, cond: () => B.cash() >= P(800), fx: () => { B.money(-P(800)); if (B.chance(0.65)) { B.stat('hap', 3); return { t: 'Você chegou às 6h, implorou, chorou um pouquinho e saiu com um passaporte de emergência às 8h40. Embarcou suando.', c: 'good' }; } B.stat('hap', -6); return { t: 'Não deu tempo. Você viu as fotos da viagem dos outros pelo celular, no sofá.', c: 'bad' }; } },
    { t: () => `Remarcar a viagem (${R$(P(1200))})`, cond: () => B.cash() >= P(1200), fx: () => { B.money(-P(1200)); B.stat('hap', -3); return 'Você pagou a multa da remarcação e prometeu colocar um alarme para a validade dos documentos. Você não vai colocar.'; } },
    { t: 'Ir ao aeroporto e torcer', fx: () => { B.stat('hap', -5); return { t: 'O funcionário do check-in olhou o passaporte, olhou para você e disse com pena: "Não." Você tomou um café e voltou para casa.', c: 'bad' }; } }
  ]
});
TV({
  id: 'tr_foto_turista', min: 10, p: 0.05, icon: '📷', title: 'Pode tirar uma foto?',
  setup: G => { const ks = otherCountries(G.country); return ks.length ? { k: B.pick(ks) } : null; },
  text: (G, c) => `Um casal de turistas ${doP(c.k)} ${cflag(c.k)} te parou na rua e pediu, por mímica, para você tirar uma foto deles.`,
  choices: [
    { t: 'Fazer um ensaio profissional', fx: () => { B.skill('fotografia', 2); B.stat('karma', 2); return B.skill('fotografia') >= 40 ? { t: 'Você se ajoelhou, mudou o ângulo, esperou a luz certa. O casal amou tanto que vai usar a foto no convite de casamento.', c: 'good' } : 'Você tirou 47 fotos em ângulos diferentes. Em 46 tem um dedo seu. A última ficou linda.'; } },
    { t: 'Tirar uma só, rapidinho', fx: () => 'Clique. Ficou torta, com metade da cabeça dele cortada. Eles agradeceram muito mesmo assim.' },
    { t: 'Pedir para tirarem uma sua também', fx: (G, c) => { B.stat('hap', 3); if (B.age() >= 18 && B.chance(0.35)) { const p = mkNpc(c.k, { rel: 'amigo', age: ageNear(-10, 10, 20), bond: B.rand(45, 60), extra: { tr_trip: 1 } }); return { t: `A conversa por mímica rendeu tanto que ${B.name(p)} te passou o contato. Agora vocês trocam mensagens com tradutor.`, c: 'good' }; } return 'Eles tiraram uma foto sua linda, com o pôr do sol atrás. Melhor que todas as suas selfies.'; } }
  ]
});
TV({
  id: 'tr_golpe', min: 16, p: 0.04, icon: '🧿', title: 'Golpe do turista',
  cond: viajouOuSorte,
  text: () => `Numa praça turística, um homem muito simpático amarrou uma pulseirinha no seu braço "de presente". Agora ele cobra ${R$(P(150))} e não te deixa ir embora.`,
  choices: [
    { t: 'Pagar para se livrar', fx: () => { B.money(-P(150)); B.stat('hap', -2); return { t: 'Você pagou. A pulseira desbotou no primeiro banho. O seu braço ficou azul até a volta.', c: 'bad' }; } },
    { t: 'Devolver a pulseira e sair firme', fx: () => { if (B.chance(0.65)) return 'Você tirou a pulseira, devolveu com um sorriso e saiu andando com confiança. Ele já estava de olho no próximo turista.'; B.money(-P(50)); return 'Ele te seguiu por dois quarteirões. Você deu uns trocados só para ter paz.'; } },
    { t: 'Aplicar um contragolpe', fx: () => { if (B.trait('malandro') || B.chance(0.25)) { B.money(P(60)); B.stat('hap', 5); return { t: 'Você ofereceu a ele um "amuleto da sorte" (uma tampinha de garrafa) por um preço especial. Ele comprou. Respeito mútuo entre profissionais.', c: 'good' }; } B.money(-P(200)); return { t: 'Seu contragolpe foi tão confuso que você acabou comprando mais duas pulseiras.', c: 'bad' }; } }
  ]
});
TV({
  id: 'tr_perdido', min: 16, p: 0.04, icon: '🗺️', dx: 'Sem rumo na cidade estranha', title: 'Sem rumo no estrangeiro',
  cond: G => (B.age() >= 18 ? viajouOuSorte(G) : viajou(G) && B.parents().some(p => !p.away)),
  setup: G => { const ks = otherCountries(G.country); if (!ks.length) return null; const k = B.pick(ks); return { k, ci: cityOf(k) }; },
  text: (G, c) => `Numa viagem ${B.age() < 18 ? 'em família ' : ''}${praP(c.k)} ${cflag(c.k)}, você se perdeu ${B.age() < 18 ? 'dos seus pais ' : ''}${c.ci ? B.emCid(c.ci) : 'no centro da cidade'}: sem internet, com 4% de bateria e um mapa de papel que o vento levou.`,
  choices: [
    { t: 'Perguntar o caminho a alguém', fx: (G, c) => { TR.foi(c.k); const f = flu(G, c.k); if (f >= 100) return 'Você perguntou na sua própria língua e foi fácil. Às vezes, a vida colabora.'; if (f >= 50) { learn(2, G, c.k); B.stat('hap', 3); return { t: `Você perguntou em ${lname(clang(c.k))} e entendeu a resposta! Chegou ao hotel orgulhos${o()} como quem ganhou uma medalha.`, c: 'good' }; } if (B.chance(0.5)) return 'Na base da mímica, um senhor te levou pessoalmente até a porta do hotel. A humanidade tem jeito.'; B.stat('hea', -1); return { t: 'Você perguntou, te explicaram com detalhes, você agradeceu e foi para o lado exatamente oposto.', c: 'bad' }; } },
    { t: 'Seguir o instinto', fx: (G, c) => { TR.foi(c.k); if (B.chance(0.4)) return 'Seu instinto te levou direto ao hotel. Você vai contar essa história como se tivesse sido planejado.'; B.stat('hea', 2); B.stat('hap', -2); return 'Você andou 12 km em círculos, descobriu uma praça linda que não está no guia e chegou ao hotel de madrugada. Pelo menos bateu a meta de passos.'; } },
    { t: 'Sentar num café e esperar um milagre', fx: (G, c) => { TR.foi(c.k); if (B.chance(0.35)) { const p = mkNpc(c.k, { rel: 'amigo', age: B.age() < 18 ? B.clamp(B.age() + B.rand(-2, 2), 13, 17) : ageNear(-10, 10, 18), bond: B.rand(50, 65), extra: { tr_trip: 1 } }); return { t: `${B.name(p)}, da mesa ao lado, emprestou o carregador e o mapa. Vocês ficaram conversando por horas e trocaram contatos.`, c: 'good' }; } B.money(-P(60)); return 'Você foi tomando café até a bateria do café carregar a sua. Literalmente: o dono deixou você usar a tomada.'; } }
  ]
});
TV({
  id: 'tr_cruzeiro', min: 18, p: 0.04, icon: '🚢', title: 'Cruzeiro em promoção',
  cond: G => B.cash() >= P(9000) && !B.rico(G),
  text: () => `Promoção de cruzeiro: 7 noites, comida liberada, piscina no convés e show toda noite, por ${R$(P(9000))}. O folheto tem um golfinho sorrindo.`,
  choices: [
    { t: 'Embarcar!', fx: G => { B.money(-P(9000)); B.incFlag('trips'); B.stat('hap', B.trait('aventureiro') ? 14 : 9); const r = Math.random(); if (r < 0.25) { B.stat('hea', -3); return { t: 'Você enjoou do primeiro ao sétimo dia. Viu o mar inteiro de pertinho, debruçad' + o() + ' na grade. Mas a última noite foi linda.', c: 'bad' }; } if (r < 0.45 && !B.partner()) { const ks = otherCountries(); const k = ks.length ? B.pick(ks) : G.country; const p = mkNpc(k, { rel: 'namorado', g: prefG(), age: ageNear(-5, 5), bond: B.rand(58, 72) }); p.together = 0; B.memory('Romance num cruzeiro', '🚢'); return { t: `No baile do comandante, você dançou com ${B.name(p)} (${tag(k)}). Até o fim da viagem, vocês já estavam namorando. Romance em alto-mar! 💘`, c: 'good' }; } if (r < 0.7) { B.stat('hea', -2); return { t: 'Você foi ao buffet 31 vezes em 7 dias. Desembarcou com dois quilos a mais e nenhum arrependimento.', c: 'good' }; } B.memory('Viagem de cruzeiro', '🚢'); return { t: 'Pôr do sol no convés, show de mágica duvidoso e karaokê com desconhecidos. Uma semana de férias de verdade.', c: 'good' }; } },
    { t: () => `Não, obrigad${o()}`, fx: () => 'Você guardou o folheto. O golfinho continua sorrindo para você, dentro da gaveta.' }
  ]
});
TV({
  id: 'tr_poltrona', p: 0.04, icon: '💺', title: 'Vizinho de poltrona',
  cond: viajou,
  fx: () => { const r = B.rand(0, 3); if (r === 0) { B.stat('hea', -1); return 'Voo de 11 horas. Do seu lado, um bebê com pulmões de cantor de ópera. Você não dormiu, mas aprendeu a fazer careta em 14 estilos.'; } if (r === 1) { B.stat('hap', 2); return 'No avião, a pessoa do lado contou a vida inteira, com fotos. No desembarque, vocês se abraçaram como velhos amigos. Nunca mais se viram.'; } if (r === 2) return 'Um senhor dormiu no seu ombro a viagem toda. Você não teve coragem de acordar. Ele te agradeceu com uma bala de menta.'; B.stat('hap', 3); return 'Você ficou na janela, a poltrona do meio ficou vazia e o lanche veio dobrado. Um milagre da aviação.'; }
});
TV({
  id: 'tr_raiox', p: 0.03, icon: '🛃', title: 'Raio-X do aeroporto',
  cond: viajou,
  fx: () => { B.stat('hap', -1); return B.pick(['No raio-x, confiscaram o pote de doce de leite da sua mala de mão. Você viu o segurança guardando com carinho. Ele vai ser feliz.', 'O raio-x apitou e você teve que tirar sapato, cinto, relógio e dignidade. Era o grampo do seu cabelo.', 'Abriram sua mala no raio-x na frente de todo mundo. Suas meias de dinossauro agora são de conhecimento público.']); }
});
TV({
  id: 'tr_jetlag', p: 0.03, icon: '🥱', title: 'Jet lag',
  cond: viajou,
  fx: G => { B.stat('hea', -1); return `Você voltou de viagem com o relógio biológico tão bagunçado que almoçou às 4h da manhã e cochilou ${G.job ? (B.mesa(G) ? 'na reunião das 10h' : 'em pé, no serviço') : B.inSchool() ? 'na aula das 10h' : 'no meio da tarde, sentad' + o() + ' no sofá'}.`; }
});
TV({
  id: 'tr_promo_passagem', min: 18, p: 0.04, icon: '🎟️', title: 'Promoção das 3h da manhã',
  cond: () => B.cash() >= P(2500),
  setup: G => { const ks = otherCountries(G.country); if (!ks.length) return null; const k = B.pick(ks); return { k, ci: cityOf(k) }; },
  text: (G, c) => `Insônia, teto, e um alerta no celular: passagem para ${c.ci ? c.ci + ', ' : ''}${cname(c.k)} ${cflag(c.k)}, ida e volta, por ${R$(P(2500))}. Só hoje.`,
  choices: [
    { t: 'Comprar sem pensar', fx: (G, c) => { B.money(-P(2500)); B.incFlag('trips'); B.stat('hap', B.trait('aventureiro') ? 14 : 9); learn(2, G, c.k); TR.foi(c.k); B.memory(`Viajou ${praP(c.k)}`, cflag(c.k)); if (B.chance(0.3)) { const p = mkNpc(c.k, { rel: 'amigo', age: ageNear(-8, 8), bond: B.rand(50, 66), extra: { tr_trip: 1 } }); return { t: `Melhor compra impulsiva da vida! Você conheceu ${B.name(p)} por lá e voltou com amizade nova e 600 fotos.`, c: 'good' }; } return { t: `Melhor compra impulsiva da vida! ${c.ci ? 'Em ' + c.ci : B.cap(noP(c.k))}, você comeu de tudo, andou até os pés pedirem arrego e voltou com 600 fotos.`, c: 'good' }; } },
    { t: 'Dormir e pensar amanhã', fx: () => 'Você acordou decidid' + o() + ' a comprar. A promoção tinha acabado às 3h07.' }
  ]
});
TV({
  id: 'tr_souvenir', p: 0.03, icon: '🧲', title: 'Lembrancinhas',
  cond: viajou,
  fx: () => { B.stat('hap', 1); return B.pick(['Você voltou de viagem com 4 ímãs de geladeira, um chaveiro com seu nome escrito errado e um chapéu que nunca vai usar.', 'Você trouxe lembrancinha para a família toda e esqueceu de trazer uma para você. Ficou com o saquinho.', 'Sua mala voltou pesando o dobro. Metade era chocolate. A outra metade também.']); }
});
TV({
  id: 'tr_amigo_mochilao', min: 18, p: 0.06, icon: '🎒', title: 'Visita do mochilão',
  setup: G => { const f = B.pick(B.friends().filter(x => x.tr_trip && x.tr_from && x.tr_from !== G.country)); return f ? { f } : null; },
  text: (G, c) => `${B.first(c.f)}, ${B.gp(c.f, 'o amigo', 'a amiga')} que você conheceu viajando, veio ${doP(c.f.tr_from)} ${cflag(c.f.tr_from)} te visitar! Chegou com uma mochila maior que ${B.gp(c.f, 'ele', 'ela')} e um presente estranho.`,
  choices: [
    { t: 'Mostrar a cidade toda', fx: (G, c) => { B.bond(c.f, 10); B.stat('hap', 6); B.money(-P(800)); return { t: `${B.first(c.f)} amou tudo, provou todas as comidas e aprendeu três palavrões na sua língua. Missão cumprida.`, c: 'good' }; } },
    { t: 'Levar para um almoço de família', fx: (G, c) => { B.bond(c.f, 8); famHome().forEach(p => B.bond(p, 1)); return `Sua família adotou ${B.first(c.f)} na hora. ${B.gp(c.f, 'Ele', 'Ela')} saiu do almoço com marmita e o apelido de "${B.gp(c.f, 'gringo', 'gringa')} da família".`; } },
    { t: 'Dizer que a casa está em reforma', fx: (G, c) => { B.bond(c.f, 2); B.stat('hap', -1); return `Você disse que estava "reformando a casa" e hospedou ${B.first(c.f)} num hotel. Ficou caro e ${B.gp(c.f, 'ele', 'ela')} percebeu tudo. Riram ${B.gpar(c.f, 'juntos', 'juntas')}.`; } }
  ]
});

// ======================================================================
// C) AÇÕES — MOCHILÃO PELO MUNDO e LIGAR PARA A FAMÍLIA
// ======================================================================
const STOPS = {
  BR: ['comeu pão de queijo e entendeu o sentido da vida', 'pulou num bloquinho de Carnaval fantasiad{o} de abacaxi', 'tomou açaí na praia e ficou com granola até no cabelo'],
  PT: ['comeu pastel de nata até perder a conta', 'subiu ladeiras de bonde e desceu rindo à toa', 'ouviu fado e chorou sem saber direito por quê'],
  US: ['tomou um café do tamanho de um balde', 'tirou foto de um prédio tão alto que doeu o pescoço', 'comeu um hambúrguer com o dobro do tamanho da sua cabeça'],
  AR: ['dançou tango e pisou no pé de três pessoas', 'comeu doce de leite de colher, sem vergonha nenhuma', 'jantou um assado à meia-noite como gente local'],
  JP: ['se curvou em agradecimento até para a máquina de bebidas', 'pegou um trem-bala que chegou no segundo exato', 'comeu num restaurante onde o sushi passava numa esteira'],
  IT: ['tomou gelato três vezes por dia, pelo bem da cultura', 'falou com as mãos e foi entendid{o} por todo mundo', 'jogou uma moeda numa fonte e fez um pedido bem específico'],
  FR: ['subiu centenas de degraus e chorou com a vista', 'comeu um queijo que cheirava a meia de futebol (e amou)', 'passou o dia num museu para ver um quadro bem pequenininho'],
  DE: ['comeu um pretzel do tamanho de um volante', 'pegou um trem que saiu às 9h00 em ponto, nem um segundo depois', 'pedalou por ciclovias mais organizadas que a sua vida'],
  ES: ['jantou às 23h e ainda chegou cedo demais', 'comeu petiscos em pé num balcão lotado', 'bateu palmas no flamenco, sempre no ritmo errado'],
  MX: ['comeu um taco "que não ardia" e viu a vida passar diante dos olhos', 'cantou com um grupo de mariachis numa praça', 'subiu uma pirâmide antiga e chegou lá em cima sem fôlego'],
  GB: ['viu as quatro estações do ano numa única tarde', 'tomou chá com leite e fingiu que sempre gostou', 'entrou numa fila tão organizada que deu vontade de chorar'],
  CA: ['viu um alce de longe (era um arbusto, mas valeu)', 'pediu desculpas a um poste, igual aos locais', 'comeu panqueca afogada em xarope de bordo'],
  AO: ['dançou kizomba numa festa até de manhã', 'comeu funje com a família de um amigo novo', 'viu um pôr do sol na baía que parecia pintura'],
  KR: ['cantou num karaokê privativo até as 4h', 'comeu churrasco coreano com 14 potinhos de acompanhamento', 'comprou 30 máscaras faciais e uma meia com estampa de batata'],
  AU: ['viu um canguru atravessando a estrada', 'tentou surfar e tomou 27 caldos', 'encontrou uma aranha gigante no albergue e fez as pazes com ela'],
  BO: ['assistiu à troca da guarda e um soldado de chapéu gigante piscou pra você', 'tomou chá das cinco às cinco em ponto, como manda a lei', 'tirou foto com os pombos reais da praça (eles cobram em migalhas)']
};
const STOP_DEF = ['se perdeu em ruas com nomes impronunciáveis', 'provou a comida típica sem perguntar o que era', 'fez amizade com um cachorro de rua que te acompanhou o dia inteiro', 'tirou 400 fotos de um monumento cujo nome ninguém sabe'];
const MOCH = [
  { n: 'Raiz', d: 'albergue, ônibus noturno e miojo', cost: 9000, risk: 0.35, friend: 0.55 },
  { n: 'Conforto', d: 'trem, hotel e restaurante', cost: 22000, risk: 0.12, friend: 0.35 }
];
const MISHAP = [
  () => { B.money(-P(800)); return 'Perderam sua mochila num ônibus noturno e você comprou tudo de novo pelo triplo do preço.'; },
  () => { B.stat('hea', -4); return `Você comeu algo duvidoso numa barraquinha e passou um dia inteiro abraçad${o()} ao vaso do albergue.`; },
  () => { B.stat('hap', -2); return 'Você perdeu o último trem e dormiu numa estação, abraçad' + o() + ' na mochila.'; },
  () => 'Seu cartão foi bloqueado por "atividade suspeita": você. Foram dois dias vivendo de bolacha.'
];
// países em que você pisou (viagem não é mudança: 'countries' conta só onde morou)
TR.foi = k => { const f = B.G.flags, L = String(f.pvs || '').split(',').filter(Boolean); if (k && k !== B.G.country && !L.includes(k)) { L.push(k); f.pvs = L.join(','); } };
TR.vistos = G => String((G.flags || {}).pvs || '').split(',').filter(Boolean).length;
TR.mochilao = i => {
  const G = B.G, m = MOCH[i] || MOCH[0];
  if (B.used('tr_mochilao') >= 1) return { t: 'Um mochilão por ano. Suas costas (e seu cartão) agradecem.', icon: '🎒' };
  if (B.G.me.hea < 15) return { t: 'Sua saúde não aguenta um mochilão agora. Melhor descansar.', icon: '🩹' };
  const cost = P(m.cost);
  if (!B.canPay(cost)) return { t: `O mochilão ${m.n.toLowerCase()} custa ${R$(cost)}. Seu cofrinho riu da sua cara.`, icon: '💸', c: 'bad' };
  const pool = B.shuffle(otherCountries(G.country));
  if (pool.length < 2) return { t: 'Não há países suficientes no mapa para um mochilão. O mundo encolheu?', icon: '🗺️' };
  B.limit('tr_mochilao', 1);
  B.pay(cost);
  const route = pool.slice(0, Math.min(pool.length, m.n === 'Raiz' ? B.rand(3, 4) : 3));
  const out = [`Rota: ${route.map(tag).join(' → ')}.`];
  route.forEach(k => {
    const line = B.pick(STOPS[k] || STOP_DEF).replace(/\{o\}/g, o());
    out.push(`${onde(k)}, você ${line}.`);
  });
  B.stat('hap', Math.round(B.rand(10, 18) * (B.trait('aventureiro') ? 1.5 : 1)));
  B.stat('hea', m.n === 'Raiz' ? B.rand(-3, 2) : 2);
  B.incFlag('trips'); B.incFlag('tr_mochila'); route.forEach(TR.foi);
  // idiomas
  const langs = [];
  route.forEach(k => { const lg = clang(k), sk = LSK[lg]; if (sk && !native(G, k)) { B.skill(sk, B.rand(2, 4)); if (!langs.includes(lname(lg))) langs.push(lname(lg)); } else if (!native(G, k) && G.country !== k) learn(B.rand(2, 4), G, k); });
  if (langs.length) out.push(`${B.cap(lista(langs.map(l => 'seu ' + l)))} ${langs.length > 1 ? 'melhoraram' : 'melhorou'} na marra.`);
  // amizade
  if (B.chance(m.friend + (B.trait('carismatico') ? 0.15 : 0) - (B.trait('timido') ? 0.15 : 0))) {
    const k = B.pick(route), p = mkNpc(k, { rel: 'amigo', age: ageNear(-6, 6), bond: B.rand(55, 75), extra: { tr_trip: 1 } });
    out.push(`Você fez amizade com ${B.name(p)} (${tag(k)}) e vocês prometeram se visitar.`);
  }
  // romance de viagem
  let romance = false;
  if (!B.partner() && G.me.age >= 18 && B.chance(0.14 + (B.trait('romantico') ? 0.12 : 0))) {
    const k = B.pick(route), p = mkNpc(k, { rel: 'namorado', g: prefG(), age: ageNear(-5, 5), bond: B.rand(60, 75) });
    p.together = 0; romance = true;
    out.push(`E rolou um romance de viagem: você se apaixonou por ${B.name(p)} (${tag(k)}). 💘`);
  }
  // perrengue
  let bad = false;
  if (B.chance(m.risk)) { out.push(B.pick(MISHAP)()); bad = true; }
  else out.push(B.pick(['Voltou com a mochila cheia de roupa suja e o coração cheio de histórias.', 'Voltou mais magr' + o() + ', mais queimad' + o() + ' de sol e com a cabeça mais aberta.', 'Voltou jurando que vai fazer outro ano que vem.']));
  B.memory(`Mochilão: ${route.map(cflag).join(' ')}`, '🎒');
  return { t: out.join(' '), icon: romance ? '💘' : '🎒', c: bad ? '' : 'good' };
};
B.addMenu('fun', {
  id: 'tr_mochilao', order: 60, min: 18,
  item: G => ({
    icon: '🎒', t: 'Mochilão pelo mundo', s: B.used('tr_mochilao') ? 'Já foi este ano' : `A partir de ${R$(P(MOCH[0].cost))} · 3 a 4 países sorteados`, go: true,
    fn: async () => {
      if (B.used('tr_mochilao') >= 1) { B.ui.toast('Um mochilão por ano. Suas costas agradecem.', '🎒'); return; }
      const i = await B.ui.modal({ icon: '🎒', title: 'Mochilão pelo mundo', text: 'Você escolhe o estilo; o roteiro, o destino decide.', choices: MOCH.map((m, j) => ({ t: `${m.n} · ${R$(P(m.cost))} (${m.d})`, cls: j === 0 ? 'primary' : '' })).concat([{ t: 'Cancelar' }]) });
      if (i == null || i >= MOCH.length) return;
      B.ui.act(() => TR.mochilao(i));
    }
  })
});

const CALL_PERSON = {
  mae: (p, G) => `${B.first(p)}, sua mãe, perguntou se você está comendo direito, desconfiou da resposta e mostrou ${comida(G)} pela câmera "só pra dar vontade".`,
  pai: (p, G) => !B.npcs('mae').some(m => m.alive) ? `Seu pai atendeu, disse "oi, tudo bem? então tá bom" e desligou. Ligou de volta em dois minutos, porque tinha esquecido de contar da samambaia.` : `Seu pai atendeu, disse "oi, tudo bem? vou passar pra sua mãe" e sumiu. Depois voltou só para falar ${isBR(G) ? 'do futebol' : 'do tempo'}.`,
  avo: p => `${B.gp(p, 'Seu avô', 'Sua avó')} apareceu na tela só da testa para cima e gritou "TÁ ME OUVINDO?" a ligação inteira. Você nunca se sentiu tão amad${o()}.`,
  irmao: p => `${B.first(p)} entrou na chamada só para contar que ficou com o seu quarto. E com a sua cama.`
};
const CALL_GEN = ['A internet travou bem na hora da notícia importante e vocês ficaram cinco minutos congelados com cara de espanto.', 'Todo mundo falou ao mesmo tempo. Você não entendeu nada e foi a melhor ligação do ano.', 'Te mostraram o cachorro, o bolo de aniversário de alguém e a reforma do banheiro. Você se emocionou com tudo.', 'Você contou as novidades, eles contaram as fofocas da rua. Uma hora passou em cinco minutos.'];
TR.call = () => {
  const G = B.G;
  const fam = famHome();
  if (!fam.length) return { t: 'Não tem ninguém da família para atender do outro lado.', icon: '📵' };
  if (!B.limit('tr_ligar', 1)) return { t: `Você já fez a grande ligação deste ano. ${B.cap(B.maeOu('a família'))} diz que pode ligar mais; a operadora discorda.`, icon: '📞' };
  const s0 = saud(0);
  fam.forEach(p => B.bond(p, ['mae', 'pai'].includes(p.rel) ? B.rand(4, 9) : B.rand(2, 5)));
  saud(-B.rand(15, 25)); B.stat('hap', B.rand(3, 6));
  const who = B.pick(fam);
  const parts = [(CALL_PERSON[who.rel] || (() => B.pick(CALL_GEN)))(who, G)];
  if (B.chance(0.5)) parts.push(B.pick(CALL_GEN));
  if (s0 >= 70) parts.push('A saudade estava apertada, mas desligar doeu um pouquinho menos.');
  return { t: parts.join(' '), icon: '📞', c: 'good' };
};
B.addMenu('acts', {
  id: 'tr_ligar', order: 30, min: 18, top: true,
  cond: G => fora(G) && famHome().length > 0,
  item: G => ({ icon: '📞', t: `Ligar para a família ${noP(born(G))}`, s: B.used('tr_ligar') ? 'Você já ligou este ano' : `${cflag(born(G))} ${B.cap(saudWord())}`, fn: () => B.ui.act(TR.call) })
});

// ficha: origem e tempo fora
B.addMenu('me', {
  id: 'tr_origem', order: 60,
  cond: G => fora(G) || (G.flags.tr_fora || 0) > 0,
  item: G => {
    const yrs = hereYrs(G);
    return { icon: '🌍', t: `Nasceu ${noP(born(G))} ${cflag(born(G))}`, s: fora(G) ? `Mora ${noP(G.country)} ${yrs ? 'há ' + B.anos(yrs) : '(acabou de chegar)'} · ${saudWord()}` : `Já morou ${B.anos(G.flags.tr_fora || 0)} fora` };
  }
});

})();
