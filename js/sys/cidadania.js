/* BoboLife — Cidadania (prefixo ci_, estado G.ci): título de eleitor, calendário eleitoral de verdade
   (municipais nos anos múltiplos de 4, gerais 2 anos depois), voto pela tela Cidadania, justificativa, multa e
   título cancelado, voto no exterior, mesário, júri popular, Censo do Bobo-IBGE e a vida de cidadão
   (abaixo-assinado, associação de moradores, ouvidoria e audiência pública).
   Integra (embrulhos em tempo de execução, nenhum arquivo do núcleo muda): a_eleicao, a_vereador e a história
   do vereador viram o voto do ano; hol_elei_mesario e cr_juri dão lugar ao mesário e ao júri daqui;
   a posse em concurso e a mudança de país pedem a quitação eleitoral. */
'use strict';
(function () {
const B = window.B;
const CI = B.sys.cidadania = {};
const UI = () => B.ui;
const P = x => B.price(x);
const R$ = x => B.fmt(x);
const S = (k, d) => B.stat(k, d);
const o = () => B.o();
const g = (m, f) => B.g(m, f);
const ok = t => ({ t, c: 'good' });
const ruim = t => ({ t, c: 'bad' });
const L = p => B.chance(Math.max(0.02, Math.min(0.98, p + (B.trait('sortudo') ? 0.1 : 0) - (B.trait('azarado') ? 0.1 : 0))));
// candidato fictício: { n, g }
const ele = c => (c.g === 'f' ? 'ela' : 'ele');
const Ele = c => (c.g === 'f' ? 'Ela' : 'Ele');
const dele = c => (c.g === 'f' ? 'dela' : 'dele');
const oc = c => (c.g === 'f' ? 'a' : 'o');

// ======================================================================
// ESTADO
// G.ci = { tit (1 = tem título), h: [[ano, 'm'|'g', código, candidato, resultado]],
//          el: eleição aberta { y, k, t2, c:[índices], st, cn, cr }, hab (costume), mul (turnos de multa em aberto),
//          mx (outra multa, em R$), fc (faltas seguidas), can (cancelado), ext (ano em que passou o título pro exterior),
//          mes: [anos de mesário], jur: { y, cs, v }, lp (último popup do pacote), susp (ano em que a pena termina),
//          pr (estava preso), sa (direitos de volta já anunciados), cs (último Censo), ay (associação), kn, first }
// códigos: v votou · c votou em si · x votou no consulado · n branco/nulo · j justificou · f faltou · o facultativo, não foi
//          s direitos suspensos · k título cancelado
// ======================================================================
const st = G => {
  G = G || B.G;
  let s = G.ci;
  if (!s || typeof s !== 'object') s = G.ci = {};
  if (!Array.isArray(s.h)) s.h = [];
  if (!Array.isArray(s.mes)) s.mes = [];
  if (!s.imp) {
    // save antigo: o que a vida já tinha antes deste pacote
    s.imp = 1;
    const f = G.flags || {};
    if (f.a_mesario && !s.mes.length) s.mes.push(0);
    if (G.evDone && G.evDone.cr_juri != null && !s.jur) s.jur = { y: 0, v: 'a' };
    // vida que já chegou adulta (save antigo, continuar como filho): o título já existia
    if (G.me && G.me.age >= 19) s.tit = 1;
  }
  if (G.flags && G.flags.tn_eleitor && !s.tit) s.tit = 1;
  return s;
};
CI.st = st;

// ---------- quem é quem ----------
const born = G => { try { const T = B.sys.travel; if (T && T.born) return T.born(G); } catch (e) { } return (G.flags && G.flags.tr_born) || G.country || 'BR'; };
const brasileiro = G => !!(G && G.me) && (born(G) === 'BR' || !!(G.flags && G.flags.tr_cid_BR));
const royalOn = G => !!(G && G.royal && B.sys.royal && B.sys.royal.active && B.sys.royal.active(G));
const juv = G => { try { return !!(G.prison && B.sys.crime && B.sys.crime.juv && B.sys.crime.juv(G)); } catch (e) { return false; } };
const presoCond = G => !!G.prison && !juv(G);
const noBrasil = G => G.country === 'BR';
const livreBR = G => noBrasil(G) && !G.prison && !B.away() && !royalOn(G);
const pol = G => (G.career && G.career.pol) || null;
// impedidos de mesário e de júri: polícia, juiz, promotor, defensor, militar da ativa, filiado a partido e quem tem mandato
const IMPED = /^(juiz|promotor|defensor_publico|delegado|policial_federal|policial_militar|bombeiro_militar|guarda_municipal)$|^ml_/;
const impedido = G => !!(G.job && IMPED.test(G.job.id || '')) || !!pol(G);
const elY = y => y % 2 === 0;
const tipoDe = y => (y % 4 === 0 ? 'm' : 'g');
const tipoN = k => (k === 'm' ? 'municipais' : 'gerais');
const multa = () => Math.max(1, P(3.51));
const pend = (G, s = st(G)) => (s.mul || 0) > 0 || (s.mx || 0) > 0 || !!s.can;
const devido = (G, s = st(G)) => (s.mul || 0) * multa() + (s.mx || 0);
const mesN = G => st(G).mes.length;
const popLivre = G => { const s = st(G); return s.lp == null || G.year - s.lp >= 6; };
const extOk = (G, y) => { const s = st(G); return s.ext != null && s.ext < y && !noBrasil(G); };
// direitos políticos suspensos (condenação criminal) para a eleição do ano y
const suspenso = (G, y) => { if (presoCond(G)) return true; const s = st(G); return s.susp != null && (y < s.susp || !!(G.flags && G.flags.wanted)); };
// candidato neste ano (carreira política do special.js)
const candidato = (G, y) => { const p = pol(G); return !!(p && p.ran === y); };

// situação na eleição do ano y, com a idade a: nb (sem cidadania), ry (realeza), kid, sus, sem (sem título),
// can (título cancelado), fac (facultativo, com título), obr (obrigatório)
const situ = (G, y, a) => {
  if (royalOn(G)) return 'ry';
  if (!brasileiro(G)) return 'nb';
  if (a < 16) return 'kid';
  const s = st(G);
  if (suspenso(G, y)) return 'sus';
  if (!s.tit) return 'sem';
  if (s.can) return 'can';
  if (a < 18 || a >= 70) return 'fac';
  return 'obr';
};

// ======================================================================
// CANDIDATOS (paródia; nada de partido nem político real)
// ======================================================================
const VER = [
  ['Zé do Buraco', 'm', 'Promete tapar o buraco da sua rua. É a terceira eleição com a mesma promessa e o mesmo buraco.'],
  ['Dona Cida da Creche', 'f', 'Quer creche em todo bairro e fraldário no posto de saúde.'],
  ['Juninho do Jingle', 'm', 'Nenhuma proposta conhecida, mas o jingle mais grudento da cidade.'],
  ['Professora Lurdinha', 'f', 'Promete ventilador em toda sala de aula e giz que não range.'],
  ['Tião da Lombada', 'm', 'Quer uma lombada em cada esquina, inclusive nas que não têm rua.'],
  ['Kátia do Postinho', 'f', 'Promete remédio na farmácia do posto e cadeira na sala de espera.'],
  ['Seu Ditinho do Pastel', 'm', 'Quer feira livre todo dia e pastel com recheio até a borda.'],
  ['Rosinha da Bicicleta', 'f', 'Promete ciclovia que comece e termine em algum lugar.'],
  ['Marcão do Wi-Fi', 'm', 'Promete internet grátis na praça, "com senha fácil".'],
  ['Tia Bete da Merenda', 'f', 'Quer o arroz-doce de volta na merenda das escolas.']
];
const DEP = [
  ['Vanderleia do Zap', 'f', 'Explica cada proposta num áudio de dez minutos.'],
  ['Bolinha do Sacolão', 'm', 'Promete fiscalizar pessoalmente o preço do tomate.'],
  ['Doutora Glorinha', 'f', 'Médica do bairro, quer posto de saúde aberto de madrugada.'],
  ['Neném do Forró', 'm', 'Fez campanha dançando forró no semáforo.'],
  ['Sueli da Planilha', 'f', 'Promete explicar o orçamento numa planilha colorida.'],
  ['Zezinho Trem-Bala', 'm', 'Quer um trem-bala até a cidade vizinha, que fica a 12 km.'],
  ['Mestre Jurandir da Capoeira', 'm', 'Quer roda de capoeira em toda escola.'],
  ['Cleide Recicla', 'f', 'Chega aos comícios de bicicleta, carregando uma composteira.']
];
const pool = k => (k === 'm' ? VER : DEP);
const candOf = (k, i) => { const r = pool(k)[i]; return r ? { n: r[0], g: r[1], d: r[2] } : null; };
const cargo = (k, c) => (k === 'm' ? (c && c.g === 'f' ? 'vereadora' : 'vereador') : (c && c.g === 'f' ? 'deputada federal' : 'deputado federal'));
const sorteia = k => { const n = pool(k).length, out = []; while (out.length < 4) { const i = B.rand(0, n - 1); if (!out.includes(i)) out.push(i); } return out; };

// resultado da apuração: 0 perdeu · 1 eleito · 2 votação nanica
const rolaRes = () => (B.chance(0.15) ? 2 : B.chance(0.35) ? 1 : 0);
// sj = sujeito da frase: o nome ou o pronome ("Ele", "ela"), conforme o que veio antes
const RES_W = [
  (c, sj) => `${sj} se elegeu! Na posse, agradeceu "a cada eleitor, principalmente o da rua de cima". Você ficou na dúvida se era você.`,
  (c, sj) => `${sj} foi eleit${oc(c)}. Agora você conta pra todo mundo que votou antes de virar moda.`,
  (c, sj) => `${sj} ganhou com folga, e a rua comemorou com rojão até meia-noite. O cachorro do vizinho não comemorou.`,
  (c, sj) => `${sj} se elegeu na última urna apurada. Você ficou acordad${o()} até o fim e sentiu que um voto conta mesmo.`
];
const RES_L = [
  (c, sj) => `${sj} não se elegeu por ${B.rand(90, 900)} votos e já anunciou a pré-campanha da próxima.`,
  (c, sj) => `${sj} ficou de suplente. "Primeir${oc(c)} suplente", faz questão de corrigir.`,
  (c, sj) => `${sj} perdeu, mas ganhou ${B.num(B.rand(300, 2500))} seguidores no Bobogram durante a campanha. Já está vendendo curso.`,
  (c, sj) => `${sj} não passou. No dia seguinte, estava na calçada agradecendo os votos, um por um, com santinho na mão.`
];
const RES_T = [
  (c, sj) => `${sj} teve 3 votos: o seu, o da mãe ${dele(c)} e um mistério.`,
  (c, sj) => `${sj} teve 7 votos, numa família de 9 irmãos. O almoço de domingo na casa ${dele(c)} ficou tenso.`,
  (c, sj) => `${sj} teve 1 voto: o seu. Nem ${ele(c)} votou em si: viajou no domingo da eleição e justificou pelo celular.`
];
const resTxt = (c, r, sj) => B.freshPick('ci_res' + r, r === 1 ? RES_W : r === 2 ? RES_T : RES_L)(c, sj || c.n);

// o ritual da urna (texto da ação de votar)
const RITO = [
  () => 'Você digitou o número, conferiu a foto, apertou CONFIRMA e ouviu aquele barulhinho da urna que parece trilha de vitória.',
  () => 'Você levou a colinha com os números (pode!) e deixou o celular com o mesário (na cabine, não pode).',
  () => `A fila andou rápido, o mesário errou seu nome e o senhor de trás deu palpite no seu voto em voz alta. Democracia é isso.`,
  () => 'Você votou em 40 segundos e passou mais 20 minutos conversando com os vizinhos na porta da escola.',
  () => `Você reencontrou na fila ${B.pick(['o professor', 'a professora'])} da quinta série, que perguntou se você ainda escrevia "concerteza" junto. Escrevia.`
];
const RITO_G = [
  () => 'Foram vários números seguidos: deputado, senador, governador e presidente. Você chegou ao CONFIRMA final como quem termina uma prova.',
  () => 'Você levou a colinha com os números de todos os cargos (pode!) e ainda assim conferiu duas vezes cada foto.'
];

// ======================================================================
// REGISTRO DE UMA ELEIÇÃO
// ======================================================================
const hist = (G, el, code, cand, r) => {
  const s = st(G);
  const h = [el.y, el.k, code];
  if (cand != null) { h.push(cand); if (r != null) h.push(r); }
  s.h.push(h);
  if (s.h.length > 60) s.h.splice(0, s.h.length - 60);
};
// fecha a eleição com um código; devolve linhas extras (multa, cancelamento, primeiro voto)
const fecha = (G, el, code, cand, r) => {
  const s = st(G);
  el.st = code; el.cn = cand == null ? null : cand; el.cr = r == null ? null : r;
  hist(G, el, code, cand, r);
  const extra = [];
  if (['v', 'c', 'x', 'n', 'j'].includes(code)) s.fc = 0;
  if (code === 'f') {
    const t = el.t2 ? 2 : 1;
    s.mul = (s.mul || 0) + t; s.fc = (s.fc || 0) + t;
    if (s.fc >= 3 && !s.can) {
      s.can = 1;
      const on = G.country === 'BR' ? 'cartório eleitoral' : 'consulado', dv = R$(devido(G, s)); extra.push(B.freshPick('ci_canc', [`Com três ausências seguidas sem justificar nem pagar a multa (cada turno conta), o título foi cancelado. Para voltar a votar, é passar no ${on} e quitar ${dv}.`, `O aplicativo do título abriu com uma tarja vermelha: três ausências seguidas, contando cada turno, e o título foi cancelado. Para voltar a votar, é passar no ${on} e quitar ${dv}.`, `Três ausências seguidas (cada turno conta), nenhuma justificada nem paga, e o seu título foi cancelado. Ele volta no ${on}, por ${dv}. A foto é que continua a mesma.`, `O seu título foi cancelado: três ausências seguidas, turno por turno, sem justificativa nem multa paga. Resolve-se no ${on}, com ${dv} e uma manhã livre.`]));
    }
  }
  if (['v', 'c', 'x', 'n'].includes(code) && !s.first) {
    s.first = el.y;
    const a = G.me.age - (G.year - el.y);
    if (!(G.gen > 1 && a > 25)) B.memory(`Votou pela primeira vez, aos ${a} anos`, '🗳️'); // quem entra na história já adulto votou antes
  }
  return extra;
};

// costume: a última escolha feita de propósito vira o jeito de votar quando você não passa na tela
const autoObr = (G, s) => {
  const h = s.hab;
  if (h === 'f') return B.chance(0.8) ? 'f' : 'v';
  if (h === 'n') return B.chance(0.75) ? 'n' : 'v';
  if (h === 'j') return B.chance(0.7) ? 'j' : 'v';
  if (h === 'v') return B.chance(0.92) ? 'v' : B.chance(0.6) ? 'j' : 'f';
  let pv = 0.82 + (B.trait('esforcado') ? 0.06 : 0) + (B.trait('bondoso') ? 0.04 : 0) - (B.trait('preguicoso') ? 0.12 : 0) - (B.trait('encrenqueiro') ? 0.05 : 0) + (G.me.age > 55 ? 0.05 : 0);
  if (G.me.hea < 25) pv -= 0.25;
  const ult = s.h.length ? s.h[s.h.length - 1][2] : null;
  if (ult === 'f') pv += 0.1;
  if (B.chance(pv)) return B.chance(0.1) ? 'n' : 'v';
  return B.chance(0.45) ? 'j' : 'f';
};
const autoFac = (G, s, a) => {
  let pv = a < 18 ? 0.5 : 0.75 - Math.max(0, a - 70) * 0.025;
  if (s.hab === 'v') pv += 0.15; if (s.hab === 'o' || s.hab === 'f') pv -= 0.3;
  if (G.me.hea < 30) pv *= 0.5;
  return B.chance(pv) ? 'v' : 'o';
};

// ---------- textos do diário para a eleição resolvida sozinha (no ano seguinte, com o ano no começo) ----------
const AUTO_N = [
  y => `Nas eleições de ${y}, você apertou BRANCO com a firmeza de quem escolhe sabor de sorvete. E não, voto em branco não vai pra quem está ganhando, por mais que seu tio jure.`,
  y => `Nas eleições de ${y}, você digitou 00 e confirmou. A urna aceitou sem julgar. Voto nulo também não cancela eleição, aviso pro grupo da família.`,
  y => `Nas eleições de ${y}, você anulou o voto e passou a semana explicando o porquê pra quem não perguntou.`
];
const AUTO_J = [
  y => `Nas eleições de ${y}, você passou o domingo fora da cidade e justificou pelo aplicativo do título, entre um mergulho e um milho cozido.`,
  y => `Nas eleições de ${y}, você estava na casa de uma tia em outra cidade e justificou pelo celular. A tia achou que você tinha ido só pra votar lá. Ninguém desmentiu.`,
  y => `Nas eleições de ${y}, uma viagem caiu bem no domingo da votação. A justificativa demorou menos que a fila do pão.`
];
const AUTO_F = [
  (y, m) => `Nas eleições de ${y}, você não foi votar nem justificou. Ficou uma pendência no título e uma multa de ${m} esperando na tela Cidadania.`,
  (y, m) => `O domingo de eleição de ${y} passou e você nem saiu de casa. A Justiça Eleitoral anotou: multa de ${m} e título pendente.`,
  (y, m) => `Nas eleições de ${y}, você lembrou que era dia de votar às 18h, quando a apuração já tinha começado na TV. Resultado: multa de ${m} e título pendente.`,
  (y, m) => `Nas eleições de ${y}, você passou o domingo montando um guarda-roupa e só lembrou da urna com a última porta no lugar. Multa de ${m} e pendência no título.`,
  (y, m) => `Nas eleições de ${y}, você deixou pra votar no finzinho, parou pra comer um pastel e deu de cara com o portão da seção fechado. Saldo: multa de ${m} e título pendente.`,
  (y, m) => `Eleições de ${y}: você jurava que era no outro domingo. Não era. Multa de ${m} e uma pendência no título (tela Cidadania).`,
  (y, m) => `Nas eleições de ${y}, você dormiu até as cinco e meia da tarde com a colinha no bolso do pijama. Ficou a multa de ${m}, pendente no título.`,
  (y, m) => `Nas eleições de ${y}, você foi até a escola certa e descobriu que o documento tinha ficado em casa. A fila do estacionamento decidiu por você. Multa de ${m} e título pendente.`,
  (y, m) => `Eleições de ${y}: você acompanhou a apuração até o último município, reclamou do resultado e só na segunda lembrou que não tinha votado. Multa de ${m}, pendente no título.`,
  (y, m) => `Nas eleições de ${y}, você entrou numa fila comprida e andou nela até o fim. Era da feira do pastel. A seção fechou, o título ficou pendente e a multa foi de ${m}.`,
  (y, m) => `No domingo das eleições de ${y}, você prometeu ir “depois do almoço”. O almoço emendou no café. Multa de ${m} e pendência no título.`,
  (y, m) => `Nas eleições de ${y}, você foi votar na escola de sempre. A seção tinha mudado de bairro havia dois anos. Multa de ${m} e título pendente (tela Cidadania).`,
  (y, m) => `Eleições de ${y}: choveu, e você achou que o país podia esperar estiar. Não esperou. Multa de ${m} e título pendente.`
];
const AUTO_O16 = [
  (y, a) => `Nas eleições de ${y}, aos ${a}, o voto era opcional e você deixou a estreia pra próxima. Dormiu até o meio-dia, sem culpa e sem multa.`,
  (y, a) => `Nas eleições de ${y}, você tinha título mas, aos ${a}, ainda não era obrigad${o()} a votar. Acompanhou a apuração pelo celular, palpitando como gente grande.`
];
const AUTO_O70 = [
  y => `Nas eleições de ${y}, a partir dos 70 o voto já era facultativo, e você acompanhou a apuração do sofá, comentando cada urna como narrador de futebol.`,
  y => `Nas eleições de ${y}, você aproveitou o voto facultativo da melhor idade e ficou em casa. Mas ligou pra família inteira pra saber se todo mundo tinha votado.`,
  y => `Nas eleições de ${y}, você decidiu que, depois dos 70, quem vota é a sua opinião no almoço de domingo. Ficou em casa, sem multa nenhuma.`
];
const AUTO_V70 = [
  y => `Nas eleições de ${y}, mesmo com o voto facultativo a partir dos 70, você foi votar: fila preferencial, cumprimento de todos os mesários e um cafezinho na saída.`,
  y => `Nas eleições de ${y}, ninguém te obrigava mais, e foi justamente por isso que você fez questão de ir votar. Saiu da seção como quem sai da missa.`,
  y => `Nas eleições de ${y}, você foi votar de braço dado com quem quisesse te acompanhar e ainda deu bronca no rapaz que furou a fila preferencial.`,
  y => `Nas eleições de ${y}, você votou e passou a tarde contando como era o barulhinho da urna antiga, "no seu tempo". Ninguém pediu, todo mundo ouviu.`,
  y => `Nas eleições de ${y}, o voto já era facultativo, mas você foi assim mesmo. Na saída, um mesário jovem te chamou de "exemplo". Você gostou.`
];
const AUTO_S = [
  y => `Nas eleições de ${y}, com os direitos políticos suspensos pela condenação, você só acompanhou a apuração pelo rádio do pavilhão.`,
  y => `Nas eleições de ${y}, condenad${o()}, você ficou sem voto. ${B.g('Um', 'Uma')} colega de cela fez bolão do resultado valendo maços de bolacha.`,
  y => `Eleições de ${y}: preso provisório vota em seção especial, mas quem já foi condenado fica com os direitos políticos suspensos até o fim da pena. Era o seu caso.`,
  y => `Nas eleições de ${y}, o pavilhão acompanhou a apuração por um radinho de pilha. Votar, ninguém votou: condenação suspende os direitos políticos.`,
  y => `Nas eleições de ${y}, você descobriu que o carro de som não entra em presídio. Foi a única vantagem de estar sem direitos políticos.`
];
const AUTO_X = [
  (y, c) => `Nas eleições de ${y}, você votou para presidente no consulado, em ${c}. A fila tinha brasileiro de todo canto, bandeira no ombro e alguém vendendo brigadeiro escondido.`,
  (y, c) => `Nas eleições de ${y}, a seção dos brasileiros em ${c} ficou num ginásio alugado. Você votou pra presidente (do exterior, só esse voto) e saiu com três contatos de quem vende pão de queijo congelado.`,
  (y, c) => `Nas eleições de ${y}, você pegou trem, metrô e uma fila de brasileiros de camisa amarela até a seção eleitoral em ${c}. Votou pra presidente e, na saída, alguém puxou um coro de "Brasil!" sem motivo nenhum. Todo mundo acompanhou.`
];
const AUTO_JX = [
  (y, c) => `Nas eleições de ${y}, morando em ${c}, você justificou a ausência pelo aplicativo do título, com fuso horário e tudo.`,
  (y, c) => `Nas eleições de ${y}, você justificou pelo celular, entre um trem e outro em ${c}. A saudade do barulhinho da urna bateu forte.`,
  (y, c) => `Nas eleições de ${y}, o consulado ficava a seis horas de ${c}. Você justificou pelo celular, de pantufa.`,
  (y, c) => `Nas eleições de ${y}, você justificou o voto de ${c} e passou a noite vendo a apuração por um canal que travava a cada estado.`
];
const AUTO_FX = [
  (y, m) => `Morando fora, você esqueceu das eleições de ${y} no Brasil e não justificou. Quando lembrou, já tinha pendência no título e multa de ${m}.`,
  (y, m) => `As eleições de ${y} no Brasil caíram num domingo de faxina, e justificar o voto ficou para depois. A conta chegou pelo aplicativo do título: ${m}.`,
  (y, m) => `Nas eleições de ${y}, você deixou para justificar a ausência no último dia. O último dia, com o fuso, tinha sido ontem. Multa de ${m}.`,
  (y, m) => `Você acompanhou de longe a apuração das eleições de ${y}, opinou em tudo quanto é grupo e esqueceu de justificar o voto. Multa de ${m}.`,
  (y, m) => `Nas eleições de ${y}, você abriu o aplicativo para justificar a ausência, e ele pediu uma senha criada em outra vida. Multa de ${m}.`,
  (y, m) => `Eleições de ${y} no Brasil: você anotou “justificar” na mão, e choveu. Multa de ${m}.`,
  (y, m) => `Nas eleições de ${y}, mandaram do Brasil a foto da fila da seção. Você curtiu a foto e não justificou a ausência. Multa de ${m}.`,
  (y, m) => `Você explicou a um vizinho como funciona a urna eletrônica, com desenho, e esqueceu de justificar a ausência nas eleições de ${y}. Multa de ${m}.`,
  (y, m) => `Eleições de ${y} no Brasil: a carta do consulado, lembrando você de justificar, chegou na semana seguinte. Muito educada. Multa de ${m}.`
];
const AUTO_K = [
  y => `Nas eleições de ${y}, com o título cancelado, você nem pôde votar. Pra regularizar, é quitar as multas no cartório (tela Cidadania).`,
  y => `Eleições de ${y}: título cancelado, nada de voto. Seus parentes votaram, ganharam o adesivo e postaram foto. Você só curtiu.`,
  y => `Nas eleições de ${y}, o título cancelado te deu um domingo livre. Você passou na frente da seção de propósito, só para ver a fila.`,
  y => `Eleições de ${y}: o seu título continua cancelado, e o cartório continua fechando às cinco.`,
  y => `Nas eleições de ${y}, perguntaram em quem você votou. Você respondeu “é secreto”, e era: o título está cancelado.`,
  y => `Eleições de ${y}: sem título, você ficou encarregad${o()} do almoço de quem foi votar. O feijão recebeu mais críticas do que os candidatos.`
];
const AUTO_C = [
  y => `Nas eleições de ${y}, você digitou o seu próprio número. A foto que apareceu na tela da urna era você, sorrindo. Sensação indescritível.`,
  y => `Nas eleições de ${y}, você votou em você mesm${o()}, cumprimentou cada mesário pelo nome e saiu distribuindo "obrigad${o()}" pela fila.`
];
const AUTO_SPACE = [
  y => `Nas eleições de ${y}, você estava fora do planeta. Foi a justificativa mais incontestável da história da Justiça Eleitoral.`
];
const AUTO_JUV = [
  y => `Nas eleições de ${y}, teve seção eleitoral especial na unidade, e você votou ali mesmo, com fila organizada pela equipe técnica.`
];
const cidadeTxt = G => G.city || 'outro país';

// resolve sozinha a eleição em que você não passou pela tela
const autoResolve = (G, el) => {
  const s = st(G), y = el.y, a = G.me.age - (G.year - y);
  const sit = situ(G, y, a);
  const lines = [];
  const log = (t, c) => { if (t) B.log(t, c || ''); };
  // voto de rotina, sem multa nem consequência: cor do ano (só sai se sobrar espaço no diário). O primeiro voto, a multa e o título cancelado saem sempre
  const cor = (fn, c, p) => B.cor({ k: 'eleicao', p: p || 1, fn: () => { const t = fn(); return t ? { t, c: c || '' } : null; } });
  if (sit === 'ry' || sit === 'nb' || sit === 'kid' || sit === 'sem') return;
  if (sit === 'sus') { fecha(G, el, 's'); s.sn = (s.sn || 0) + 1; const ts = () => (G.prison ? B.freshPick('ci_as', AUTO_S)(y) : `Nas eleições de ${y}, mesmo fora da cela, você continuava com os direitos políticos suspensos: a pena só se encerra de vez em ${s.susp}.`); if (s.sn === 1) log(ts()); else if (B.chance(0.5)) cor(ts); return; }
  if (sit === 'can') { fecha(G, el, 'k'); s.kn = (s.kn || 0) + 1; if (s.kn <= 2) log(B.freshPick('ci_ak', AUTO_K)(y)); return; }
  s.kn = 0;
  // candidato do special.js: votou em si
  if (candidato(G, y)) { fecha(G, el, 'c'); log(B.freshPick('ci_ac', AUTO_C)(y), 'good'); return; }
  if (B.away()) {
    if (sit === 'fac') { fecha(G, el, 'o'); return; }
    fecha(G, el, 'j'); cor(() => AUTO_SPACE[0](y), '', 2); return;
  }
  if (!noBrasil(G)) {
    if (extOk(G, y)) {
      // título no exterior: só a eleição para presidente
      if (el.k === 'm') { el.st = '-'; return; }
      const c = sit === 'fac' ? autoFac(G, s, a) : (s.hab === 'f' ? 'f' : s.hab === 'j' ? 'j' : B.chance(0.8) ? 'v' : 'j');
      if (c === 'v') { fecha(G, el, 'x'); cor(() => B.freshPick('ci_ax', AUTO_X)(y, cidadeTxt(G)), '', 2); return; }
      if (c === 'o') { fecha(G, el, 'o'); return; }
      if (c === 'f') { lines.push(...fecha(G, el, 'f')); log(B.freshPick('ci_afx', AUTO_FX)(y, R$(multa() * (el.t2 ? 2 : 1))), 'bad'); lines.forEach(t => log(t, 'bad')); return; }
      fecha(G, el, 'j'); cor(() => B.freshPick('ci_ajx', AUTO_JX)(y, cidadeTxt(G))); return;
    }
    if (sit === 'fac') { fecha(G, el, 'o'); return; }
    if (s.hab !== 'f' && B.chance(0.65)) { fecha(G, el, 'j'); cor(() => B.freshPick('ci_ajx', AUTO_JX)(y, cidadeTxt(G))); return; }
    lines.push(...fecha(G, el, 'f')); log(B.freshPick('ci_afx', AUTO_FX)(y, R$(multa() * (el.t2 ? 2 : 1))), 'bad'); lines.forEach(t => log(t, 'bad')); return;
  }
  if (juv(G)) {
    if (sit === 'fac' && B.chance(0.5)) { fecha(G, el, 'o'); return; }
    const i = B.pick(el.c); fecha(G, el, 'v', i, rolaRes()); cor(() => AUTO_JUV[0](y), '', 2); return;
  }
  const code = sit === 'fac' ? autoFac(G, s, a) : autoObr(G, s);
  if (code === 'o') {
    fecha(G, el, 'o');
    if (B.chance(0.6)) cor(() => (a < 18 ? B.freshPick('ci_ao16', AUTO_O16)(y, a) : B.freshPick('ci_ao70', AUTO_O70)(y)));
    return;
  }
  if (code === 'f') { const m = R$(multa() * (el.t2 ? 2 : 1)); lines.push(...fecha(G, el, 'f')); log(B.freshPick('ci_af', AUTO_F)(y, m), 'bad'); lines.forEach(t => log(t, 'bad')); return; }
  if (code === 'j') { fecha(G, el, 'j'); if (B.chance(0.7)) cor(() => B.freshPick('ci_aj', AUTO_J)(y)); return; }
  if (code === 'n') { fecha(G, el, 'n'); if (B.chance(0.7)) cor(() => B.freshPick('ci_an', AUTO_N)(y)); return; }
  // votou
  const i = B.pick(el.c), c = candOf(el.k, i), r = rolaRes();
  const first = !s.first;
  fecha(G, el, 'v', i, r);
  if (a >= 70) { if (B.chance(0.55)) cor(() => B.freshPick('ci_av70', AUTO_V70)(y)); return; }
  const tv = () => `Nas eleições de ${y}, você votou em ${c.n} pra ${cargo(el.k, c)}. ${resTxt(c, r, Ele(c))}`, cv = r === 1 ? 'good' : '';
  if (first) log(tv(), cv); else if (B.chance(0.75)) cor(tv, cv);
};

// o diário já disse que você votou (linhas antigas do world.js, holidays.js e phases.js): a tela respeita.
// Com o voto em aberto, o embrulho do B.log (mais abaixo) já troca essas linhas por texto neutro; isto fica para saves antigos.
const JA_VOTOU = /^Você votou e ganhou um adesivo|^Você foi votar e encontrou|foi votar mesmo assim|explicou pra fila inteira como funciona a seção/;
const MES_ECO = /convocad[oa] de novo pra ser mesári/;
const blocoDo = (G, y) => (G.log || []).filter(b => b && b.year === y);
const diarioVotou = (G, y) => blocoDo(G, y).some(b => (b.items || []).some(it => it && typeof it.t === 'string' && JA_VOTOU.test(it.t)));
const preReg = G => {
  const s = st(G), el = s.el;
  if (!el || el.y !== G.year || el.st != null) return;
  const a = G.me.age;
  // mesário do eco (phases.js) conta como convocação de verdade
  if (blocoDo(G, el.y).some(b => (b.items || []).some(it => it && typeof it.t === 'string' && MES_ECO.test(it.t)))) {
    if (!s.mes.includes(el.y)) s.mes.push(el.y);
    if (!s.tit) s.tit = 1;
    fecha(G, el, 'v', B.pick(el.c), rolaRes());
    return;
  }
  if (!diarioVotou(G, el.y)) return;
  const sit = situ(G, el.y, a);
  if (sit === 'sem' && a >= 16) s.tit = 1;
  if (['obr', 'fac', 'sem'].includes(sit)) fecha(G, el, 'v', B.pick(el.c), rolaRes());
};

// ======================================================================
// CICLO ANUAL
// ======================================================================
const TIT18 = [
  () => `Aos 18, você tirou o título de eleitor. A foto saiu com cara de quem acabou de acordar, e o atendente garantiu que todas saem assim.`,
  () => 'Título de eleitor na mão: aos 18, votar vira obrigação. Você guardou o papel na carteira e o aplicativo no celular, por garantia.',
  () => `Aos 18, você foi ao cartório eleitoral, pegou senha, esperou 40 minutos e saiu com o título. Primeiro documento que você tirou sozinh${o()}.`
];
const recemSolto = (G, s, mesmoAno) => {
  s.pr = 0;
  const y0 = G.year - 1;
  const cond = (G.moments || []).some(m => m && m.year >= y0 && /condicional|Fugiu da prisão/.test(m.t || '')) || !!(G.flags && G.flags.wanted);
  s.lib = cond ? 'c' : 'r';
  if (!cond && s.susp != null) s.susp = Math.min(s.susp, mesmoAno ? G.year : y0);
};
B.on('year', G => {
  if (!G || !G.me || G.dead) return;
  const a = G.me.age;
  if (a < 15 && !G.ci) return;
  if (!brasileiro(G) && !G.ci) return;
  const s = st(G);
  // prisão: condenação suspende os direitos políticos até o fim da pena (internação de adolescente, não)
  if (presoCond(G)) { s.pr = 1; s.susp = G.year + Math.max(0, (G.prison.left || 1) - 1); }
  else if (s.pr) recemSolto(G, s, false);
  // eleição do ano passado que ficou sem escolha: resolve pelo costume
  if (s.el && s.el.y < G.year) {
    try { if (s.el.st == null) { preRegAno(G, s.el); if (s.el.st == null) autoResolve(G, s.el); } } catch (e) { console.error('ci eleição', e); }
    s.el = null;
  }
  if (!brasileiro(G)) return;
  // de volta ao Brasil: o título volta junto
  if (s.ext != null && noBrasil(G)) { s.ext = null; if (s.tit) B.log('De volta ao Brasil, você transferiu o título de eleitor do consulado pra cidade nova. O cartório pediu um comprovante de endereço e uma dose de paciência.'); }
  // direitos políticos de volta (pena extinta, inclusive o tempo de condicional)
  if (s.susp != null && !presoCond(G) && G.year >= s.susp && s.sa !== s.susp && a >= 18 && !s.pr && !(G.flags && G.flags.wanted)) {
    s.sa = s.susp;
    if (s.tit) B.log(s.lib === 'c'
      ? `A pena chegou ao fim de vez (o tempo de condicional também conta) e seus direitos políticos voltaram. Você é eleitor${g('', 'a')} de novo.`
      : `Com a pena extinta, seus direitos políticos voltaram. Uma visita ao cartório e você era eleitor${g('', 'a')} de novo.`, 'good');
  }
  // quem não faz questão de faltar acaba regularizando quando precisa de um documento
  if (elY(G.year) && pend(G, s) && s.hab !== 'f' && noBrasil(G) && !G.prison && !B.away() && B.chance(s.can ? 0.3 : 0.2)) {
    const can = !!s.can, v = quitar(G);
    B.log(can
      ? B.freshPick('ci_reg_c', [`Na hora de renovar o RG, pediram a quitação eleitoral e descobriram o título cancelado. Você foi ao cartório, pagou ${R$(v)} de multas atrasadas e voltou a ser eleitor${g('', 'a')}.`, `Você precisou de uma certidão, descobriu que o título estava cancelado e passou uma manhã no cartório eleitoral. Saiu ${R$(v)} mais pobre e com o título de volta.`, `O banco pediu a quitação eleitoral, e o sistema respondeu “cancelado”. Você passou no cartório, pagou ${R$(v)} e saiu com o título de volta e a senha 214 no bolso.`, `Para tirar um documento, você teve que ressuscitar o título de eleitor cancelado. Custou ${R$(v)} de multas e uma foto de olho meio fechado.`, `O seu título, cancelado, voltou a valer: ${R$(v)} de multas antigas, pagas de uma vez, no guichê 3.`])
      : B.freshPick('ci_reg', [`Um aviso no aplicativo do título te lembrou da multa eleitoral. Você pagou ${R$(v)} na hora, antes que virasse assunto no almoço de domingo.`, `Você precisou de uma certidão e descobriu a pendência no título. Pagou ${R$(v)} de multa eleitoral e saiu do cartório em dia.`, `Um cadastro pediu a quitação eleitoral e apareceu a multa. Você pagou ${R$(v)} em cinco minutos e gastou o resto da tarde procurando o comprovante.`, `O cartório eleitoral mandou uma mensagem educada sobre a sua multa. Você pagou ${R$(v)} e respondeu "obrigad${o()}" para um robô.`, `Você foi pagar a multa eleitoral: ${R$(v)}. A atendente digitou o seu nome, chamou uma colega para ver e disse só “eita”.`, `Você acertou a situação do título: ${R$(v)} de multa e uma foto nova, pior que a antiga.`, `Pediram “o comprovante da última votação”, e você não tinha. Pagou ${R$(v)} de multa e plastificou o comprovante novo.`, `Você pagou ${R$(v)} de multa eleitoral. A fila do cartório era de quatro pessoas, e três contavam a mesma desculpa que você.`, `A multa eleitoral saiu por ${R$(v)}. Você leu o recibo inteiro, procurando um pedido de desculpas de alguma das partes.`, `Você foi quitar a multa eleitoral, ${R$(v)}, e o sistema estava fora do ar. Voltou na quinta. Na quinta, estava no ar.`, `Multa eleitoral paga: ${R$(v)}. O título voltou a ficar em dia e continua morando na gaveta das pilhas.`]));
  }
  // alistamento obrigatório aos 18
  if (a >= 18 && !s.tit && !presoCond(G) && !royalOn(G) && !B.away()) {
    s.tit = 1;
    if (!noBrasil(G)) { s.ext = G.year - 1; B.log(`${a === 18 ? 'Aos 18, você' : 'Você'} tirou o título de eleitor no consulado brasileiro, entre um carimbo e outro. Morando fora, ele vale para votar em presidente.`); }
    else if (G.flags && G.flags.tr_cid_BR && born(G) !== 'BR') B.log(`Com a cidadania brasileira no bolso, você tirou o título de eleitor. Primeira fila de cartório como brasileir${o()} oficial.`);
    else if (a === 18) B.log(B.freshPick('ci_t18', TIT18)(), '', { com: /^Você completou 18 anos/, t: B.freshPick('ci_t18c', ['O título de eleitor veio junto.', 'Na mesma semana chegou o título de eleitor.', 'De presente, o governo mandou um título de eleitor.', 'O título de eleitor já estava pronto, com a pior foto disponível.']) });
    else B.log(`Você regularizou o alistamento eleitoral que tinha ficado pra trás e saiu do cartório com o título na mão.`);
  }
  // eleição deste ano
  if (elY(G.year) && a >= 16 && !royalOn(G)) {
    s.el = { y: G.year, k: tipoDe(G.year), t2: B.chance(tipoDe(G.year) === 'g' ? 0.7 : 0.35) ? 1 : 0, c: sorteia(tipoDe(G.year)), st: null };
    preReg(G);
  }
}, 5);

// o diário do ano da eleição (lido no ano seguinte, se a eleição ficou aberta)
const preRegAno = (G, el) => {
  const s = st(G);
  const its = blocoDo(G, el.y).flatMap(b => b.items || []);
  if (its.some(it => it && typeof it.t === 'string' && MES_ECO.test(it.t)) && !s.mes.includes(el.y)) { s.mes.push(el.y); fecha(G, el, 'v', B.pick(el.c), rolaRes()); return; }
  if (its.some(it => it && typeof it.t === 'string' && JA_VOTOU.test(it.t))) {
    const a = G.me.age - (G.year - el.y), sit = situ(G, el.y, a);
    if (sit === 'sem' && a >= 16) s.tit = 1;
    if (['obr', 'fac', 'sem'].includes(sit)) fecha(G, el, 'v', B.pick(el.c), rolaRes());
  }
};

// depois dos eventos do ano: eco do mesário, saída da prisão no mesmo ano
B.on('year', G => {
  if (!G || !G.me || G.dead || !G.ci) return;
  const s = st(G);
  if (s.pr && !G.prison) {
    recemSolto(G, s, true);
    if (brasileiro(G) && G.me.age >= 18 && s.tit && s.susp != null && s.susp <= G.year) {
      s.sa = s.susp;
      B.log(`Junto com a liberdade voltaram os direitos políticos. O título pediu uma visita ao cartório, mas você é eleitor${g('', 'a')} de novo.`);
    }
  }
  preReg(G);
}, 93);

// ======================================================================
// AÇÕES DA TELA
// ======================================================================
const elAberta = G => { const s = st(G), el = s.el; return el && el.y === G.year && el.st == null ? el : null; };
const podeVotarAgora = G => {
  const el = elAberta(G); if (!el) return null;
  const sit = situ(G, el.y, G.me.age);
  return ['obr', 'fac'].includes(sit) ? sit : null;
};
CI.pendente = G => !!podeVotarAgora(G) && !B.away() && !(!noBrasil(G) && extOk(G, G.year) && tipoDe(G.year) === 'm');

const semAno = t => t.replace(/^Nas eleições de \d+, /, '').replace(/^Eleições de \d+: /, '').replace(/^./, m => m.toUpperCase());
const fim = (t, c, icon) => ({ t, c: c || '', icon: icon || '🗳️', keep: true });
const EU_W = [
  re => `Você digitou o próprio número, viu a própria cara na tela da urna e apertou CONFIRMA com a mão tremendo. À noite, a apuração confirmou: ${re}!`,
  re => `Votar em si mesm${o()} tem outro sabor: você conferiu a foto três vezes, sorriu pra urna e saiu cumprimentando a fila inteira. Deu certo: ${re}.`,
  re => `Na cabine, você digitou o seu número de cor, sem colinha. A mesária reconheceu seu rosto do santinho e fingiu que não. Resultado: ${re}!`
];
const EU_L = [
  () => 'Você digitou o próprio número e apertou CONFIRMA com a mão tremendo. Um voto, pelo menos, estava garantido.',
  () => `Você votou em si mesm${o()} e passou o resto do domingo repetindo que "o importante é participar".`
];
const votoEm = i => () => {
  const G = B.G, el = elAberta(G);
  if (!el || !podeVotarAgora(G)) return { t: 'Não tem eleição esperando seu voto agora.', icon: '🗳️' };
  const s = st(G);
  if (i === 'eu') {
    fecha(G, el, 'c'); s.hab = 'v';
    const p = pol(G), won = !!(p && p.office), re = won && (p.terms || 0) > 1 ? 'reeleit' + o() : 'eleit' + o();
    return fim(won ? B.freshPick('ci_eu_w', EU_W)(re) : B.freshPick('ci_eu_l', EU_L)(), won ? 'good' : '');
  }
  if (i === 'pres') {
    fecha(G, el, 'x'); s.hab = 'v';
    const t2 = el.t2 ? ' Teve segundo turno, e lá foi você de novo pro consulado.' : '';
    return fim(semAno(B.freshPick('ci_ax', AUTO_X)(el.y, cidadeTxt(G))) + t2, '', '🗳️');
  }
  const c = candOf(el.k, i); if (!c) return null;
  const r = rolaRes();
  const ex = fecha(G, el, !noBrasil(G) ? 'x' : 'v', i, r); s.hab = 'v';
  const rito = el.k === 'g' && B.chance(0.5) ? B.freshPick('ci_ritog', RITO_G)() : B.freshPick('ci_rito', RITO)();
  const t2 = el.t2 && el.k === 'g' && B.chance(0.5) ? ' Teve segundo turno pra presidente, e lá foi você de novo pra fila.' : '';
  S('karma', 1);
  return fim(`${rito} Pra ${cargo(el.k, c)}, você foi de ${c.n}. À noite, a apuração: ${resTxt(c, r, ele(c))}${t2}${ex.length ? ' ' + ex.join(' ') : ''}`, r === 1 ? 'good' : '');
};
const VOTO_N = [
  () => 'Você apertou BRANCO com a firmeza de quem escolhe sabor de sorvete. E não, voto em branco não vai pra quem está ganhando, por mais que seu tio jure.',
  () => 'Você digitou 00, apertou CONFIRMA e a urna aceitou sem julgar. Voto nulo também não cancela eleição, aviso pro grupo da família.',
  () => 'Você anulou com convicção e saiu da cabine com cara de quem fez uma declaração política. A mesária nem levantou os olhos.'
];
const votoNulo = () => {
  const G = B.G, el = elAberta(G);
  if (!el || !podeVotarAgora(G)) return { t: 'Não tem eleição esperando seu voto agora.', icon: '🗳️' };
  fecha(G, el, 'n'); st(G).hab = 'n';
  return fim(B.freshPick('ci_vn', VOTO_N)());
};
const justifica = () => {
  const G = B.G, el = elAberta(G);
  if (!el || !podeVotarAgora(G)) return { t: 'Não tem eleição esperando agora.', icon: '🗳️' };
  fecha(G, el, 'j'); st(G).hab = 'j';
  if (!noBrasil(G)) return fim(semAno(B.freshPick('ci_ajx', AUTO_JX)(el.y, cidadeTxt(G))), '', '📱');
  return fim(B.freshPick('ci_just', [
    'Você passou o domingo da eleição fora da cidade e justificou a ausência pelo aplicativo do título. Levou 40 segundos e um pouco de culpa.',
    'Você marcou a viagem justo pro domingo da eleição e justificou pelo celular, na estrada. Fora do domicílio eleitoral, vale.',
    'Você foi visitar parentes em outra cidade no domingo da votação e justificou numa seção de lá. A fila de justificativa era maior que a de voto.',
    'Domingo de eleição, você numa rodoviária a 300 km de casa. O aplicativo pediu a localização, aceitou a justificativa e ainda desejou "boa viagem".',
    'Você estava num casamento no interior, de roupa emprestada, quando lembrou da eleição. Justificou pelo celular no meio da valsa.',
    'Você justificou a ausência pelo aplicativo, do quarto de hotel, e mandou o print pro grupo da família antes que alguém perguntasse.'
  ]), '', '📱');
};
const FALTA_T = [
  m => `Você ficou em casa no domingo da eleição. Sem voto e sem justificativa, o título ganhou uma pendência e você ganhou uma multa de ${m}.`,
  m => `O domingo da eleição passou e você nem saiu do sofá. Sem voto e sem justificativa, a Justiça Eleitoral anotou: multa de ${m} e uma pendência no título.`,
  m => `Você dormiu até o meio-dia do domingo da eleição e decidiu que a democracia ia sobreviver sem você. Ela sobreviveu; o seu título ganhou uma multa de ${m}.`,
  m => `Nem voto, nem justificativa: você passou o domingo da eleição no churrasco do vizinho. A conta veio depois, ${m} de multa e o título com pendência.`
];
const naoVai = () => {
  const G = B.G, el = elAberta(G), sit = podeVotarAgora(G);
  if (!el || !sit) return { t: 'Não tem eleição esperando agora.', icon: '🗳️' };
  const s = st(G);
  if (sit === 'fac') {
    fecha(G, el, 'o'); s.hab = 'o';
    return fim(G.me.age < 18 ? `Aos ${G.me.age}, o voto é opcional. Você deixou a estreia pra próxima, sem multa e sem culpa.` : 'A partir dos 70, o voto é facultativo. Você ficou em casa, de chinelo, acompanhando a apuração.', '', '🛋️');
  }
  const ex = fecha(G, el, 'f'); s.hab = 'f';
  const m = R$(multa() * (el.t2 ? 2 : 1));
  return fim(`${B.freshPick('ci_falta', FALTA_T)(m)}${ex.length ? ' ' + ex.join(' ') : ''}`, 'bad', '🛋️');
};
const regulariza = () => {
  const G = B.G, s = st(G);
  if (!pend(G, s)) return { t: 'Seu título já está em dia.', icon: '🪪' };
  const v = devido(G, s), can = !!s.can;
  if (!B.pay(v)) return { t: `Você precisa de ${R$(v)} para quitar as multas eleitorais.`, icon: '💸', c: 'bad' };
  s.mul = 0; s.mx = 0; s.fc = 0; s.can = 0; s.kn = 0;
  return fim(can
    ? `Você foi ao cartório, pagou ${R$(v)} em multas atrasadas e pediu a regularização do título cancelado. Saiu com um papel carimbado e a sensação de ter voltado a existir.`
    : `Você quitou ${R$(v)} de multa eleitoral pelo aplicativo. O título voltou a ficar em dia, e a certidão de quitação saiu na hora.`, 'good', '🪪');
};
const tiraTitulo = () => {
  const G = B.G, s = st(G);
  if (s.tit) return { t: 'Você já tem título de eleitor.', icon: '🪪' };
  s.tit = 1; B.setFlag('tn_eleitor', true);
  B.memory('Tirou o título de eleitor', '🗳️');
  if (!noBrasil(G)) { s.ext = G.year; return fim(`Você tirou o título no consulado brasileiro. Morando fora, ele vale para votar em presidente.`, 'good', '🪪'); }
  return fim(`Você tirou o título de eleitor aos ${G.me.age}. Até os 18, votar é opcional; a foto do documento, infelizmente, é para sempre.`, 'good', '🪪');
};
const transfere = () => {
  const G = B.G, s = st(G);
  if (noBrasil(G) || !s.tit || s.ext != null) return { t: 'Nada para transferir agora.', icon: '🪪' };
  s.ext = G.year;
  const aviso = elY(G.year) ? ' O prazo deste ano já fechou, então vale a partir da próxima eleição.' : '';
  return fim(`Você transferiu o título para o consulado em ${cidadeTxt(G)}. Agora vota daqui, mas só para presidente: prefeito e deputado ficam com quem mora aí.${aviso}`, '', '🪪');
};
// título regular só conta para eleição futura se tirado antes do ano da eleição (pela tela)
const tituloValeAgora = G => !!st(G).tit;

// ======================================================================
// TELA CIDADANIA
// ======================================================================
const ROT = { v: 'votou', c: 'votou em si', x: 'votou no consulado', n: 'branco ou nulo', j: 'justificou', f: 'faltou', o: 'ficou em casa (facultativo)', s: 'direitos suspensos', k: 'título cancelado' };
const histTxt = h => {
  const [y, k, code, cand, r] = h;
  let t = `${y} · ${tipoN(k)} · ${ROT[code] || 'sem voto'}`;
  if ((code === 'v' || code === 'x') && typeof cand === 'number') {
    const c = candOf(k, cand);
    if (c) t = `${y} · ${tipoN(k)} · votou em ${c.n}${r === 1 ? ` (eleit${oc(c)})` : r === 2 ? ' (votação nanica)' : ''}`;
  } else if (code === 'v' && typeof cand === 'string') t = `${y} · ${tipoN(k)} · votou em ${cand}`;
  return t;
};
const conta = s => {
  const n = { vot: 0, nul: 0, jus: 0, fal: 0 };
  for (const h of s.h) { const c = h[2]; if (c === 'v' || c === 'c' || c === 'x') n.vot++; else if (c === 'n') n.nul++; else if (c === 'j') n.jus++; else if (c === 'f') n.fal++; }
  return n;
};
const pl = (n, um, muitos) => `${n} ${n === 1 ? um : muitos}`;
const proxima = G => { let y = G.year + 1; while (!elY(y)) y++; return y; };
const statusRow = (G, s) => {
  const a = G.me.age;
  if (presoCond(G)) return { icon: '⛓️', t: 'Direitos políticos suspensos', s: 'Condenação criminal: sem voto até o fim da pena. Preso provisório, sem condenação, vota em seção especial.' };
  if (s.susp != null && G.year < s.susp) return { icon: '⏳', t: 'Direitos políticos suspensos', s: `A pena só termina em ${s.susp}, condicional incluída` };
  if (!s.tit) return { icon: '🪪', t: 'Título de eleitor', s: a < 18 ? 'Ainda não tirou: aos 16 e 17 é opcional' : 'Ainda não tirou' };
  if (s.can) return { icon: '🚫', t: 'Título cancelado', s: `Três faltas seguidas sem justificar. Para regularizar: ${R$(devido(G, s))} no cartório`, meter: { v: 15, c: 'var(--bad)' } };
  if (pend(G, s)) return { icon: '⚠️', t: 'Título com pendência', s: `Multa em aberto: ${R$(devido(G, s))}. Sem quitação, não tem posse em concurso nem passaporte`, meter: { v: 50, c: 'var(--sun)' } };
  const ext = s.ext != null && !noBrasil(G) ? ` · registrado no exterior (${cidadeTxt(G)})` : '';
  return { icon: '🪪', t: 'Título regular', s: (a < 18 ? 'Voto opcional até os 18' : a >= 70 ? 'Voto facultativo a partir dos 70' : 'Voto obrigatório dos 18 aos 69') + ext, meter: { v: 100, c: 'var(--good)' } };
};

CI.view = () => {
  const G = B.G;
  if (!G || !G.me) return { title: 'Cidadania', items: [] };
  if (royalOn(G)) {
    return { title: 'Cidadania', items: [
      { note: '👑 Realeza não vota. Pela tradição do reino, a família real fica fora das urnas: opinião, só no jantar de Estado, e ainda assim em voz baixa.' },
      { icon: '🗳️', t: 'Eleições', s: 'Você acompanha a apuração dos outros países pelo jornal do palácio' }
    ] };
  }
  const s = st(G);
  preReg(G);
  const items = [];
  items.push({ h: 'Título de eleitor' });
  items.push(statusRow(G, s));
  const a = G.me.age;
  if (!s.tit && a >= 16 && !presoCond(G)) items.push({ icon: '📝', t: 'Tirar o título', s: noBrasil(G) ? 'No cartório eleitoral, com senha e foto' : 'No consulado brasileiro', fn: () => UI().act(tiraTitulo) });
  if (pend(G, s) && !G.prison) items.push({ icon: '💳', t: s.can ? 'Regularizar no cartório' : 'Pagar a multa e regularizar', s: R$(devido(G, s)), hot: true, fn: () => UI().act(regulariza) });
  if (s.tit && !noBrasil(G) && s.ext == null && !G.prison) items.push({ icon: '✈️', t: 'Transferir o título para o exterior', s: 'Do exterior, vota-se só para presidente', fn: () => UI().act(transfere) });

  const el = s.el && s.el.y === G.year ? s.el : null;
  if (el) {
    items.push({ h: `Eleições ${tipoN(el.k)} de ${el.y}` });
    const sit = situ(G, el.y, a);
    if (el.st != null) {
      const h = s.h.find(x => x[0] === el.y);
      items.push({ icon: '✅', t: el.st === '-' ? 'Sem voto pra você nesta' : 'Já resolvido', s: el.st === '-' ? 'Título no exterior: municipal não vota' : (h ? histTxt(h).replace(/^\d+ · \w+ · /, '') : (ROT[el.st] || 'Feito')) });
    } else if (B.away()) {
      items.push({ icon: '🚀', t: 'Você está fora do planeta', s: 'A justificativa vai sozinha: não tem seção eleitoral em órbita' });
    } else if (sit === 'sus') {
      items.push({ icon: '⛓️', t: 'Sem voto nesta eleição', s: 'Direitos políticos suspensos' });
    } else if (sit === 'sem') {
      items.push({ icon: '🪪', t: 'Sem título, sem voto', s: 'Aos 16 e 17 o voto é opcional, mas precisa do título' });
    } else if (sit === 'can') {
      items.push({ icon: '🚫', t: 'Título cancelado', s: 'Regularize para voltar a votar' });
    } else if (sit === 'obr' || sit === 'fac') {
      const fora = !noBrasil(G);
      if (fora && !extOk(G, el.y)) {
        items.push({ note: 'Morando fora com o título ainda no Brasil, o caminho é justificar a ausência (aplicativo do título ou consulado).' });
        items.push({ icon: '📱', t: 'Justificar a ausência', s: 'Pelo aplicativo do título, de onde você estiver', fn: () => UI().act(justifica) });
        if (sit === 'fac') items.push({ icon: '🛋️', t: 'Não votar', s: 'Seu voto é facultativo', fn: () => UI().act(naoVai) });
        else items.push({ icon: '🙈', t: 'Deixar pra lá', s: `Multa e pendência no título`, fn: () => UI().act(naoVai) });
      } else if (fora && el.k === 'm') {
        items.push({ icon: '🌎', t: 'Nada a fazer nesta', s: 'Com o título no exterior, não se vota pra prefeito nem vereador' });
      } else {
        items.push({ icon: '🗳️', t: fora ? 'Votar para presidente no consulado' : 'Ir votar', s: fora ? 'Do exterior, o voto é só esse' : `${el.k === 'm' ? 'Prefeito e vereador' : 'Deputado, senador, governador e presidente'}${el.t2 ? ' · pode ter 2º turno' : ''}`, hot: true, go: true, fn: () => UI().push(CI.viewUrna) });
        if (!fora) items.push({ icon: '📱', t: 'Viajar e justificar', s: 'Fora do domicílio eleitoral, pelo aplicativo', fn: () => UI().act(justifica) });
        if (sit === 'fac') items.push({ icon: '🛋️', t: 'Ficar em casa', s: a < 18 ? 'Aos 16 e 17, votar é opcional' : 'A partir dos 70, votar é facultativo', fn: () => UI().act(naoVai) });
        else items.push({ icon: '🙈', t: 'Não ir votar', s: `Sem justificativa: multa de ${R$(multa() * (el.t2 ? 2 : 1))} e pendência`, fn: () => UI().act(naoVai) });
      }
    }
  } else {
    const ny = proxima(G);
    items.push({ icon: '📅', t: 'Próxima eleição', s: `${tipoN(tipoDe(ny))[0].toUpperCase() + tipoN(tipoDe(ny)).slice(1)}, em outubro de ${ny}${a < 16 && ny - G.year + a >= 16 ? ' (você já vai poder votar, se tiver título)' : ''}` });
  }

  items.push({ h: 'Sua ficha de cidadão' });
  const n = conta(s);
  items.push({ icon: '🗳️', t: 'Eleições', s: s.h.length ? `${pl(n.vot, 'votada', 'votadas')} · ${n.nul} em branco ou nulo · ${pl(n.jus, 'justificada', 'justificadas')} · ${pl(n.fal, 'falta', 'faltas')}` : 'Nenhuma ainda' });
  const mes = s.mes.length;
  items.push({ icon: '🧾', t: g('Mesário', 'Mesária'), s: mes ? `${mes === 1 ? '1 vez' : mes + ' vezes'}${s.mes.filter(y => y > 0).length ? ' (' + s.mes.filter(y => y > 0).join(', ') + ')' : ''}` : 'Nunca foi convocad' + o() });
  items.push({ icon: '⚖️', t: 'Júri popular', s: s.jur ? (s.jur.v === 'x' ? `Convocad${o()}${s.jur.y ? ' em ' + s.jur.y : ''}, mas foi dispensad${o()}` : `Jurad${o()}${s.jur.y ? ' em ' + s.jur.y : ''}`) : 'Nunca foi sortead' + o() });
  if (s.cs) items.push({ icon: '📋', t: 'Censo do Bobo-IBGE', s: `${g('Recenseado', 'Recenseada')} pela última vez em ${s.cs}` });
  const ult = s.h.slice(-5).reverse();
  if (ult.length) { items.push({ h: 'Últimas eleições' }); ult.forEach(h => items.push({ icon: '·', t: histTxt(h) })); }
  return { title: 'Cidadania', items };
};

CI.viewUrna = () => {
  const G = B.G, el = elAberta(G);
  if (!el || !podeVotarAgora(G)) return { title: 'Urna', items: [{ empty: 'Voto registrado. Agora é esperar a apuração (e o grupo da família).' }] };
  const items = [];
  if (candidato(G, el.y)) items.push({ icon: '🙋', t: g('Você mesmo', 'Você mesma'), s: 'Seu número, sua cara na tela da urna', fn: () => UI().act(votoEm('eu')) });
  const fora = !noBrasil(G);
  if (fora) {
    items.push({ note: 'Do exterior, a urna só tem presidente e vice. O resto da cédula fica com quem mora no Brasil.' });
    items.push({ icon: '🗳️', t: 'Votar para presidente', s: `Na seção dos brasileiros em ${cidadeTxt(G)}`, fn: () => UI().act(votoEm('pres')) });
  } else {
    items.push({ h: `Pra ${el.k === 'm' ? 'vereador(a)' : 'deputado(a) federal'}` });
    for (const i of el.c) { const c = candOf(el.k, i); if (c) items.push({ icon: '🗳️', t: c.n, s: c.d, fn: () => UI().act(votoEm(i)) }); }
  }
  items.push({ icon: '⬜', t: 'Votar em branco ou anular', s: 'Não cancela eleição, por mais que digam', fn: () => UI().act(votoNulo) });
  return { title: 'Urna eletrônica', items };
};

// Ações: em ano de eleição com voto em aberto, a Cidadania sobe pro topo e acende
const itemMenu = hot => G => {
  if (royalOn(G)) return { icon: '🏛️', t: 'Cidadania', s: 'Realeza não vota', go: true, fn: () => UI().push(CI.view) };
  const s = st(G);
  let sub;
  if (hot) {
    const fora = !noBrasil(G), sit = podeVotarAgora(G);
    sub = fora ? (extOk(G, G.year) ? 'Eleição para presidente: vote no consulado' : `Eleições ${tipoN(s.el.k)} no Brasil: falta justificar a ausência`)
      : sit === 'fac' ? `Eleições ${tipoN(s.el.k)} este ano: seu voto é opcional` : `Eleições ${tipoN(s.el.k)} este ano: falta o seu voto`;
  }
  else if (presoCond(G)) sub = 'Direitos políticos suspensos';
  else if (pend(G, s)) sub = s.can ? 'Título cancelado' : 'Título com pendência';
  else if (!s.tit) sub = 'Título de eleitor, eleições, mesário e júri';
  else sub = `Título regular · próxima eleição: ${elAberta(G) ? G.year : proxima(G)}`;
  return { icon: '🗳️', t: 'Cidadania', s: sub, go: true, hot: !!hot, fn: () => UI().push(CI.view) };
};
B.addMenu('acts', { id: 'ci_top', order: 4, min: 16, top: true, prison: true, cond: G => brasileiro(G) && CI.pendente(G) && tituloValeAgora(G), item: itemMenu(true) });
B.addMenu('acts', { id: 'ci_menu', order: 72, min: 16, prison: true, cond: G => royalOn(G) || (brasileiro(G) && !(CI.pendente(G) && tituloValeAgora(G))), item: itemMenu(false) });

// ======================================================================
// MESÁRIO (popup raro, no máximo 2 vezes na vida, contando o que já existia)
// ======================================================================
const FILA = [
  'Um senhor chegou com o título de 1980 plastificado e uma foto em que ainda tinha cabelo.',
  'Uma eleitora pediu pra votar "no de sempre" e se ofendeu quando você explicou que a urna não sabe quem é o de sempre.',
  'Um rapaz tentou entrar na cabine filmando com o celular. Você explicou a regra três vezes; na quarta, ele entendeu.',
  'Uma senhora trouxe bolo de fubá pra mesa inteira e votou em 12 segundos. Lenda.',
  'Um eleitor entrou na fila às 16h59, correndo, e votou sob aplausos: quem está na fila às cinco ainda vota.',
  'Uma criança perguntou se a urna dava troco. Você disse que não, e ela pareceu decepcionada com a democracia.'
];
const LANCHE = ['um pastel e um caldo de cana', 'três coxinhas e um guaraná', 'um sanduíche de mortadela dividido "por igual" pela presidente da seção', 'uma marmita de feijão tropeiro às onze da manhã'];
const folga = (G, t2) => {
  const d = 2 * (1 + (t2 ? 2 : 1));
  if (B.temFirma(G)) return `No trabalho, ganhou ${d} dias de folga: dois para cada dia à disposição da Justiça Eleitoral, treinamento incluído.`;
  return 'A folga em dobro, pra quem não tem chefe, é só um conceito bonito. Mas o auxílio-alimentação veio.';
};
const mesarioVai = (G, el) => {
  const s = st(G);
  if (!s.mes.includes(G.year)) s.mes.push(G.year);
  if (el && el.st == null) fecha(G, el, 'v', B.pick(el.c), rolaRes());
  if (s.mes.length === 1) B.memory(`Foi ${g('mesário', 'mesária')} nas eleições`, '🧾');
};
const mesElig = G => {
  if (!brasileiro(G) || !livreBR(G) || impedido(G)) return false;
  const s = st(G), el = s.el;
  return !!el && el.y === G.year && el.st == null && !!s.tit && !s.can && !suspenso(G, G.year) && mesN(G) < 2 && !s.mes.includes(G.year) && tituloValeAgora(G);
};
B.ev({
  id: 'ci_mesario', min: 18, max: 64, p: 0.03, once: false,
  cond: G => elY(G.year) && mesElig(G) && popLivre(G),
  setup: G => { if (!mesElig(G) || !popLivre(G)) return null; st(G).lp = G.year; return { de: mesN(G) > 0, t2: st(G).el.t2 }; },
  icon: '🧾', title: () => `Convocação: ${g('mesário', 'mesária')}`,
  text: (G, c) => c.de
    ? `De novo! A Justiça Eleitoral te convocou mais uma vez pra ser ${g('mesário', 'mesária')}. Pelo visto, você deixou boa impressão (ou ninguém mais atendeu o telefone).`
    : `Chegou a carta da Justiça Eleitoral: você foi ${g('convocado', 'convocada')} pra ser ${g('mesário', 'mesária')} nas eleições deste ano. Tem treinamento, crachá e um domingo de seção eleitoral, das sete até a última urna.`,
  choices: [
    { t: 'Ir e encarar a seção', fx: (G, c) => {
      mesarioVai(G, st(G).el); S('hap', 2); S('int', 1); S('karma', 2);
      return ok(`${B.freshPick('ci_fila', FILA)} ${folga(G, c.t2)} O lanche virou ${B.pick(LANCHE)}. Você votou ali mesmo, entre um eleitor e outro.`); } },
    { t: 'Pedir dispensa', sub: 'com justificativa', fx: G => {
      const bebe = B.kids().some(k => k.age <= 1), forte = bebe || G.me.hea < 40 || G.me.age >= 60;
      if (L(forte ? 0.85 : 0.4)) { S('hap', 2); if (forte) registra(G, 'v', B.pick(st(G).el ? st(G).el.c : [0]), rolaRes()); return forte ? `O juiz eleitoral aceitou a dispensa${bebe ? ': bebê pequeno em casa é motivo de sobra' : ''}. No domingo, você foi só votar, como ${g('eleitor', 'eleitora')} comum.` : 'O juiz eleitoral aceitou sua justificativa. Você jurou nunca contar a ninguém qual foi.'; }
      mesarioVai(G, st(G).el); S('hap', -2); S('int', 1);
      return ruim(`Dispensa negada. Você foi de cara amarrada e saiu com uma história: ${B.freshPick('ci_fila', FILA).replace(/^./, m => m.toLowerCase())}`); } },
    { t: 'Fingir que a carta não chegou', sub: 'arriscado', fx: (G, c) => {
      // Código Eleitoral, art. 124: mesário faltoso sem justa causa paga de 50% a 100% do valor-base das multas eleitorais
      // (R$ 35,13), por turno; o pior é a fama na seção e o nome na lista do juiz, não o valor
      const s = st(G), v = Math.max(1, P(B.pick([17.57, 26.35, 35.13]) * (c && c.t2 ? 2 : 1)));
      S('karma', -3);
      if (B.pay(v)) return ruim(`A carta tinha chegado, sim, com aviso de recebimento. Faltar ao serviço eleitoral sem justificativa rendeu uma multa de ${R$(v)}, paga no cartório com cara de paisagem, e o seu nome na lista de faltosos que o juiz eleitoral confere na próxima convocação.`);
      s.mx = (s.mx || 0) + v;
      return ruim(`A carta tinha chegado, sim, com aviso de recebimento. Faltar ao serviço eleitoral rendeu uma multa de ${R$(v)}, que ficou pendurada no seu título até você passar no cartório.`); } }
  ]
});

// ======================================================================
// JÚRI POPULAR (no máximo 1 vez na vida; casos fictícios, vítimas inteiras)
// ======================================================================
const CASOS = [
  { g: 'm', n: 'Seu Ademar', fato: 'no churrasco de família, acertou o cunhado com uma frigideira por causa da última linguiça. O cunhado passa bem, mas ganhou um galo e um apelido', def: 'A defesa diz que foi raiva de churrasco, sem intenção nenhuma de matar.',
    c: 'Condenado por tentativa de homicídio. Seu Ademar ouviu a sentença olhando pra frigideira, apreendida como prova.',
    a: 'Absolvido. Seu Ademar saiu do fórum direto pra um churrasco de comemoração. O cunhado não foi convidado.',
    d: 'O conselho entendeu que não houve intenção de matar, e o caso voltou pro juiz como lesão corporal. A frigideira foi devolvida com um amassado de lembrança.' },
  { g: 'f', n: 'Dona Zuleide', fato: 'na quermesse do bairro, avançou com um trator na direção do vizinho que ganhou dela o concurso da maior abóbora. O vizinho pulou no lago dos patos e saiu ileso, molhado e com um pato no colo', def: 'A defesa jura que o trator está sem freio há três prefeitos.',
    c: 'Condenada por tentativa de homicídio. Dona Zuleide pediu pra levar a abóbora campeã (a do vizinho) pra cela. Pedido negado.',
    a: 'Absolvida. No ano seguinte, Dona Zuleide ganhou o concurso de abóbora. O vizinho foi jurado e deu nota mínima, por esporte.',
    d: 'O conselho decidiu que ninguém quis matar ninguém: virou lesão corporal leve e ficou com o juiz. O trator ganhou freio novo por ordem judicial.' },
  { g: 'm', n: 'Seu Gilmar', fato: 'jogou um vaso de samambaia do segundo andar na direção do vizinho do som alto. Errou por meio metro. A samambaia não sobreviveu', def: 'A defesa diz que o vaso caiu sozinho, derrubado pelo grave do som.',
    c: 'Condenado por tentativa de homicídio. O vizinho do som alto comemorou com, claro, som alto.',
    a: 'Absolvido. Na saída, Seu Gilmar comprou uma samambaia nova. De plástico, por precaução.',
    d: 'Desclassificado: o conselho entendeu que ele não queria matar, só calar o som. O caso voltou pro juiz e o vizinho, por via das dúvidas, comprou fones de ouvido.' },
  { g: 'f', n: 'Dona Marlene', fato: 'na saída da feira, acelerou a van na direção do ex-sócio da barraca de pastel. Ele se jogou numa banca de laranjas e saiu só com o orgulho amassado', def: 'A defesa diz que o pé escorregou do freio pro acelerador por causa do óleo do pastel.',
    c: 'Condenada por tentativa de homicídio. O ex-sócio ficou com a barraca e batizou o pastel de carne de "Justiça".',
    a: 'Absolvida. Dona Marlene abriu uma barraca nova do outro lado da feira, com cartaz: "pastel sem rancor".',
    d: 'O conselho entendeu que ela queria assustar, não matar. Virou lesão corporal e voltou pro juiz. As laranjas foram indenizadas.' }
];
const juriElig = G => brasileiro(G) && livreBR(G) && !impedido(G) && !(G.record && G.record.length) && !st(G).jur && !(G.evDone && G.evDone.cr_juri != null) && !suspenso(G, G.year);
const QUARTO = [
  'A juíza parou a contagem no quarto voto igual: ninguém vai saber se o seu decidiu.',
  'O juiz parou de abrir as cédulas no quarto voto igual. Ninguém sabe quem votou o quê, nem você.'
];
const veredito = (G, c, meu) => {
  const s = st(G), caso = CASOS[c.cs];
  // os outros seis jurados pensam por conta própria; o seu voto puxa um pouco
  const r = B.chance(0.55) ? meu : B.pick(['c', 'a', 'd'].filter(x => x !== meu));
  s.jur = { y: G.year, cs: c.cs, v: r };
  B.memory(`Foi ${g('jurado', 'jurada')} no Tribunal do Júri`, '⚖️');
  S('int', 2); S('karma', 1);
  const trab = G.job ? ' O dia não foi descontado do salário.' : ' De lembrança, um certificado que desempata concurso público.';
  return `${B.pick(QUARTO)} ${caso[r]}${trab}`;
};
B.ev({
  id: 'ci_juri', min: 21, max: 69, p: 0.012, once: true,
  cond: G => juriElig(G) && popLivre(G),
  setup: G => { if (!juriElig(G) || !popLivre(G)) return null; st(G).lp = G.year; return { cs: B.rand(0, CASOS.length - 1) }; },
  icon: '⚖️', title: 'Júri popular',
  text: (G, c) => { const k = CASOS[c.cs]; return `Você foi ${g('sorteado', 'sorteada')} para o Tribunal do Júri. ${k.g === 'f' ? 'A ré' : 'O réu'}, ${k.n}, é ${k.g === 'f' ? 'acusada' : 'acusado'} de tentativa de homicídio: ${k.fato}. ${k.def}`; },
  choices: [
    { t: 'Votar pela condenação', fx: (G, c) => veredito(G, c, 'c') },
    { t: 'Votar pela absolvição', fx: (G, c) => veredito(G, c, 'a') },
    { t: 'Votar que não houve intenção de matar', sub: 'desclassificar', fx: (G, c) => veredito(G, c, 'd') },
    { t: () => `Tentar ser ${g('dispensado', 'dispensada')}`, fx: (G, c) => {
      const forte = B.kids().some(k => k.age <= 1) || G.me.hea < 35;
      if (L(forte ? 0.8 : 0.3)) { st(G).jur = { y: G.year, cs: c.cs, v: 'x' }; S('hap', 1); return `O juiz aceitou a dispensa${forte ? ' na hora' : ' depois de ouvir sua desculpa com uma sobrancelha levantada'}. Você nunca soube como o caso terminou, e isso te persegue até hoje.`; }
      return 'O juiz ouviu sua desculpa e respondeu: "Sente-se, por favor." ' + veredito(G, c, B.pick(['c', 'a', 'd'])); } }
  ]
});

// ======================================================================
// CENSO DO BOBO-IBGE (a cada 10 anos, só no Brasil)
// ======================================================================
const quemResponde = () => { const ps = B.parents().filter(p => !p.away && p.alive); if (!ps.length) return 'um adulto da casa'; const p = B.pick(ps); return `${B.gp(p, 'seu pai', 'sua mãe')}`; };
const CENSO_AD = [
  () => 'Ano de Censo: o recenseador do Bobo-IBGE bateu na porta, de colete e crachá. Em 15 minutos, você virou estatística oficial.',
  () => 'O Censo do Bobo-IBGE passou na sua casa e você caiu no questionário comprido, o da amostra. Respondeu até quantos banheiros tem. Contou o do quintal.',
  () => 'O recenseador do Bobo-IBGE chegou na hora do almoço. Aceitou o cafezinho, recusou o feijão: "tenho mais 30 casas hoje".',
  () => `O recenseador do Bobo-IBGE perguntou escolaridade, profissão e quantas pessoas moram aí. Você respondeu com a seriedade de quem está sendo ${g('entrevistado', 'entrevistada')} no jornal.`,
  () => 'Ano de Censo: a recenseadora do Bobo-IBGE tocou a campainha três vezes até te encontrar em casa. Na quarta, você abriu a porta de toalha e respondeu assim mesmo.'
];
const CENSO_VELHO = [
  () => 'O recenseador do Bobo-IBGE ficou uma hora na sua sala: 15 minutos de questionário e 45 de histórias de quando você tinha a idade dele.',
  () => 'Ano de Censo: você recebeu a recenseadora com bolo e café, e ela saiu sabendo a história da família inteira desde 1950.'
];
B.ev({
  id: 'ci_censo', min: 0, max: 130, p: 0.9, once: false, prison: true,
  cond: G => G.year % 10 === 0 && noBrasil(G) && !B.away() && !royalOn(G) && !(G.ci && G.ci.cs === G.year),
  setup: G => { if (G.me.age >= 15 || G.ci) st(G).cs = G.year; return {}; },
  icon: '📋',
  fx: G => {
    const a = G.me.age;
    if (G.prison) return 'Até atrás das grades o Censo te achou: o recenseador do Bobo-IBGE contou o pavilhão inteiro, cela por cela.';
    if (a <= 3) return `Ano de Censo: o recenseador do Bobo-IBGE perguntou quantas pessoas moravam na casa, e ${quemResponde()} respondeu por você. Sua primeira aparição numa estatística oficial.`;
    if (a <= 12) return `O recenseador do Bobo-IBGE bateu na porta com colete e tablet. Você quis responder todas as perguntas; ${quemResponde()} deixou você responder só a da idade.`;
    if (a <= 17) return `O recenseador do Bobo-IBGE apareceu e você atendeu. Chutou a renda da casa errando por uns quatro zeros e foi ${g('corrigido', 'corrigida')} lá do fundo da cozinha.`;
    if (a >= 70) return B.freshPick('ci_censo70', CENSO_VELHO)();
    return B.freshPick('ci_censo', CENSO_AD)();
  }
});

// ======================================================================
// VIDA DE CIDADÃO (automáticos, só no Brasil)
// ======================================================================
const contrai = (prep, t) => { const m = /^(o|a|os|as) /.exec(t); if (!m) return `${prep} ${t}`; const k = { por: { o: 'pelo', a: 'pela', os: 'pelos', as: 'pelas' }, de: { o: 'do', a: 'da', os: 'dos', as: 'das' } }[prep][m[1]]; return `${k} ${t.slice(m[0].length)}`; };
const TEMAS = ['o buraco da rua', 'uma lombada na frente da escola', 'a poda da árvore que encosta no fio', 'cobertura no ponto de ônibus', 'iluminação na praça', 'a faixa de pedestre apagada'];
const RESOLVE = { 'o buraco da rua': 'o buraco foi tapado (o do lado apareceu na semana seguinte)', 'uma lombada na frente da escola': 'a lombada saiu, tão alta que virou atração', 'a poda da árvore que encosta no fio': 'a árvore foi podada e o sabiá mudou de galho, ofendido', 'cobertura no ponto de ônibus': 'o ponto ganhou cobertura, que pinga só um pouquinho', 'iluminação na praça': 'a praça ganhou poste novo, e os namorados do banco mudaram de banco', 'a faixa de pedestre apagada': 'a faixa foi repintada, e os carros, por incrível que pareça, pararam' };
B.evCap(B.ev({
  id: 'ci_abaixo', min: 18, max: 85, p: 0.022,
  cond: G => livreBR(G),
  setup: () => ({ t: B.pick(TEMAS), v: B.freshPick('ci_abv', [0, 1, 2, 3]), n: B.rand(120, 900) }),
  icon: '📝',
  fx: (G, c) => {
    if (c.v === 0) { S('hap', 4); S('karma', 2); return ok(`Você puxou um abaixo-assinado ${contrai('por', c.t)}. Juntou ${c.n} assinaturas na padaria, no ponto de ônibus e no grupo da rua, protocolou na prefeitura e, ${B.rand(3, 14)} meses depois, ${RESOLVE[c.t]}.`); }
    if (c.v === 1) { S('hap', -1); return `Você colheu ${c.n} assinaturas ${contrai('por', c.t)}. A prefeitura respondeu com um ofício de três páginas que, resumindo, diz "vamos ver".`; }
    if (c.v === 2) { S('hap', 1); return `Seu abaixo-assinado ${contrai('por', c.t)} tinha 80 assinaturas. Na conferência, onze eram do mesmo vizinho, com canetas diferentes.`; }
    S('hap', 1); return `Você assinou o abaixo-assinado de uma vizinha ${contrai('por', c.t)} sem ler o resto. Depois descobriu que ele também pedia o fim do churrasco de domingo na rua.`;
  }
}), { cd: 9, max: 3 });

const RECL = ['o poste que pisca a noite inteira', 'a coleta de lixo que pula a sua rua', 'o semáforo que fica verde por quatro segundos', 'o mato do terreno baldio', 'a calçada quebrada da esquina', 'a fila do posto de saúde'];
const OUV = [
  t => `Você registrou uma reclamação na ouvidoria da prefeitura sobre ${t}. Ganhou um protocolo de 17 dígitos e a promessa de resposta em 30 dias. Veio em 90.`,
  t => `A ouvidoria respondeu sua reclamação sobre ${t}: "sua manifestação foi encaminhada ao setor responsável". O setor responsável segue um mistério.`,
  t => `Você ligou para a ouvidoria por causa ${contrai('de', t)}, ouviu 25 minutos de musiquinha e a ligação caiu. Na segunda tentativa, saiu com um protocolo. Quase emoldurou.`,
  t => `Sua reclamação na ouvidoria sobre ${t} funcionou: em duas semanas veio uma equipe da prefeitura e resolveu. Você contou pra rua inteira como quem ganhou na loteria.`,
  () => 'A ouvidoria te ligou pra avisar que uma reclamação sua de dois anos atrás foi resolvida. Você nem lembrava mais do que tinha reclamado.',
  t => `Você escreveu uma reclamação tão bem escrita na ouvidoria, sobre ${t}, que a resposta elogiou sua redação. O problema continua, mas a autoestima subiu.`
];
B.evCap(B.ev({
  id: 'ci_ouvidoria', min: 18, max: 90, p: 0.02,
  cond: G => livreBR(G),
  icon: '☎️',
  fx: () => { S('hap', B.rand(-1, 2)); return B.freshPick('ci_ouv', OUV)(B.pick(RECL)); }
}), { cd: 7, max: 3 });

const PAUTAS = ['o plano diretor da cidade', 'o novo terminal de ônibus', 'a reforma da praça central', 'o orçamento da prefeitura pro ano que vem', 'a mudança da feira pra outro quarteirão', 'um viaduto que ninguém pediu'];
const AUD = [
  t => `Você foi a uma audiência pública na Câmara Municipal sobre ${t}. Falou seus três minutos regulamentares, foi ${g('aplaudido', 'aplaudida')} pela fileira de trás e vaiad${o()} pela da frente.`,
  t => `Audiência pública sobre ${t}: 40 pessoas, 3 horas e um microfone que chiava. Você saiu com a sensação de que a cidade também é sua.`,
  t => `Você se inscreveu pra falar na audiência pública sobre ${t}, mas a lista tinha 52 nomes e o tempo acabou no 31. O discurso ensaiado no espelho ficou pra próxima.`,
  t => `Na audiência pública sobre ${t}, um senhor levou uma maquete de isopor. Ninguém entendeu se ele era a favor ou contra, mas a maquete foi o assunto da semana.`
];
B.evCap(B.ev({
  id: 'ci_audiencia', min: 25, max: 90, p: 0.012,
  cond: G => livreBR(G),
  icon: '🏛️',
  fx: () => { S('int', 1); S('karma', 1); return B.freshPick('ci_aud', AUD)(B.pick(PAUTAS)); }
}), { cd: 12, max: 2 });

const ASSOC = [
  () => { S('hap', 3); S('hea', 1); return 'A associação de moradores organizou um mutirão pra limpar a praça. Você levou um rastelo e voltou com bolhas na mão, um amigo novo e a praça limpa.'; },
  () => 'Você foi à reunião da associação de moradores. A pauta tinha quatro itens; só a discussão sobre o horário do caminhão de lixo durou duas horas e meia.',
  () => 'A associação de moradores elegeu a nova diretoria. Só tinha uma chapa, e mesmo assim contaram os votos três vezes, "pra garantir".',
  () => { S('hap', 4); return 'A festa da associação de moradores teve bingo, quentão e sorteio de cesta básica. Você ganhou um pacote de sabão em pó e comemorou como final de Copa.'; },
  () => { S('hap', 3); return 'Depois de quatro anos de ofícios, a associação de moradores conseguiu uma academia ao ar livre na praça. Na inauguração, você foi a primeira pessoa a travar no aparelho de abdominal.'; }
];
const reuniaoNoAno = G => (G._queue || []).some(q => q && q.ev === 'hm_nb_reuniao');
B.evCap(B.ev({
  id: 'ci_assoc', min: 20, max: 90, p: 0.018,
  cond: G => livreBR(G),
  setup: G => { if (reuniaoNoAno(G)) return null; st(G).ay = G.year; return {}; },
  icon: '🏘️',
  fx: () => B.freshPick('ci_assoc', ASSOC)()
}), { cd: 10, max: 2 });

// ======================================================================
// INTEGRAÇÃO COM O QUE JÁ EXISTIA (embrulhos em tempo de execução)
// ======================================================================
const evById = id => B.EVENTS.find(e => e && e.id === id);
const tarde = B.tarde || (f => f()); // o arquivo do evento pode chegar depois (as ondas do index.html): o remendo espera por ele, na ordem
const wrapCond = (id, extra) => { const e = evById(id); if (!e || e._ci) return e; const c0 = e.cond; e.cond = G => extra(G) && (!c0 || c0(G)); e._ci = true; return e; };
// o voto do ano numa eleição avulsa de outro arquivo: elegível, eleição aberta e ninguém votou ainda
const elLivre = G => { if (!G.ci && !brasileiro(G)) return false; const s = st(G), el = s.el; return brasileiro(G) && !!el && el.y === G.year && el.st == null && ['obr', 'fac'].includes(situ(G, el.y, G.me.age)) && tituloValeAgora(G); };
const registra = (G, code, cand, r) => { const s = st(G), el = s.el; if (!el || el.y !== G.year || el.st != null) return; fecha(G, el, code, cand, r); };

// a_eleicao (adults.js): vira o voto do ano, sem eleição dupla
tarde(() => {
  const e = wrapCond('a_eleicao', G => elLivre(G) && !candidato(G, G.year));
  if (e) {
    const s0 = e.setup;
    e.setup = G => (elLivre(G) ? (s0 ? s0(G) : {}) : null);
    (e.choices || []).forEach(ch => {
      const f0 = ch.fx; if (!f0) return;
      const txt = typeof ch.t === 'string' ? ch.t : '';
      if (/^Pesquisar/.test(txt)) ch.fx = (G, c) => { const r0 = f0(G, c), el = st(G).el; if (!el || el.st != null) return r0; const i = B.pick(el.c), k = candOf(el.k, i), r = rolaRes(); registra(G, 'v', i, r); return typeof r0 === 'string' ? `${r0} Seu voto pra ${cargo(el.k, k)} foi em ${k.n}. ${resTxt(k, r, Ele(k))}` : r0; };
      else if (/jingle/.test(txt)) ch.fx = (G, c) => { const r0 = f0(G, c); registra(G, 'v', c && c.c ? String(c.c) : null, 1); return r0; };
      else if (/^Anular/.test(txt)) ch.fx = (G, c) => { const r0 = f0(G, c); registra(G, 'n'); return r0; };
      else if (typeof ch.t === 'function') {
        // "Ser mesário": conta como convocação (no máximo 2 na vida)
        const c0 = ch.cond;
        ch.cond = (G, c) => mesN(G) < 2 && G.me.age < 70 && !impedido(G) && (!c0 || c0(G, c));
        ch.fx = (G, c) => { const r0 = f0(G, c); mesarioVai(G, st(G).el); return r0; };
      }
    });
  }
});
// linhas antigas que afirmam "você votou" (world.js, holidays.js, phases.js): enquanto o voto do ano estiver em aberto
// (ou se você não pode votar), a linha vira um comentário neutro de ano eleitoral. Quem decide o voto é a tela Cidadania
// ou, no fim do ano, o seu costume; a linha antiga só fica como está se você já votou de verdade.
const NEUTRO = [
  'Ano de eleição: sua timeline virou horário eleitoral, com especialista em tudo comentando cada pesquisa.',
  'Ano de eleição: na padaria, a discussão sobre pesquisa eleitoral ficou mais quente que o pão de sal.',
  'Ano de eleição: o elevador, a fila do mercado e o almoço de domingo viraram debate. Você sobreviveu a todos.'
];
const trocaVotou = (G, t) => {
  if (!brasileiro(G)) return 'Ano de eleição no Brasil: sem título brasileiro, você acompanhou a apuração como quem assiste a jogo dos outros, palpitando em tudo.';
  const s = st(G), a = G.me.age, sit = situ(G, G.year, a);
  if (sit === 'ry') return 'Ano de eleição no Brasil: a Coroa não vota, e você acompanhou a apuração pelo jornal do palácio, com a cara mais neutra do mundo.';
  if (sit === 'sus') return 'Ano de eleição: sem direitos políticos por enquanto, você acompanhou a apuração pelo jornal e palpitou mesmo assim.';
  if (sit === 'can') return 'Ano de eleição: todo mundo postou foto com o adesivo "Eu votei". Com o título cancelado, você só curtiu as fotos.';
  const el = s.el && s.el.y === G.year ? s.el : null;
  if (el && el.st != null && ['v', 'c', 'x', 'n'].includes(el.st)) return null;
  // voto ainda em aberto (ou eleição nem aberta): quem decide é a tela Cidadania, então a linha antiga não vota por você
  if (/foi votar mesmo assim/.test(t)) return (el && el.st != null) || ['f', 'o', 'j'].includes(s.hab)
    ? 'A partir dos 70 o voto é facultativo, e você aproveitou: acompanhou a apuração de pijama, com café e bolo de fubá.'
    : 'Depois dos 70 o voto é facultativo, e a família inteira já deu palpite se você deve ir ou não. A decisão é sua, como sempre foi.';
  if (/explicou pra fila inteira/.test(t)) return 'Ano de eleição: você explica pra quem quiser ouvir como funciona a seção eleitoral, com a autoridade de quem já passou doze horas lá dentro.';
  return B.freshPick('ci_neutro', NEUTRO);
};
{
  const L0 = B.log;
  if (typeof L0 === 'function' && !L0._ci) {
    const w = function (t) {
      try {
        const G = B.G;
        if (typeof t === 'string' && G && G.me && !G.dead && G.year % 2 === 0 && JA_VOTOU.test(t)) {
          const sw = trocaVotou(G, t);
          if (sw) { const a = Array.prototype.slice.call(arguments); a[0] = sw; return L0.apply(this, a); }
        }
      } catch (er) { console.error('ci log', er); }
      return L0.apply(this, arguments);
    };
    w._ci = true; B.log = w;
  }
}
// título aos 16 (teen.js): só pra brasileiro que ainda não tirou pela tela
tarde(() => wrapCond('tn_titulo', G => brasileiro(G) && !(G.ci && G.ci.tit)));
// o mesário e o júri daqui substituem os antigos (com teto na vida e espaço entre popups)
wrapCond('hol_elei_mesario', () => false);
tarde(() => wrapCond('cr_juri', () => false));
// eco do mesário (phases.js): "convocado de novo" só cabe se ainda não foram 2 convocações
wrapCond('ph_eco_mesario', G => brasileiro(G) && noBrasil(G) && !impedido(G) && mesN(G) < 2 && !st(G).mes.includes(G.year) && ['obr', 'fac'].includes(situ(G, G.year, G.me.age)));
// candidatura a vereador só em ano de eleição municipal, e não para quem já é da política no special.js
tarde(() => {
  const e = wrapCond('a_vereador', G => G.year % 4 === 0 && noBrasil(G) && !pol(G));
  if (e && e.choices && e.choices[0] && e.choices[0].fx) { const f0 = e.choices[0].fx; e.choices[0].fx = (G, c) => { const r = f0(G, c); if (G.ci || brasileiro(G)) registra(G, 'c'); return r; }; }
});
// história do vereador (stories.js): o dia da eleição só em ano de eleição municipal; o jingle e o debate são da
// pré-campanha, nos anos antes dela (num ano municipal, a eleição daquele ano passaria sem você na urna)
tarde(() => {
  wrapCond('s_vereador_1', G => !pol(G));
  wrapCond('s_vereador_2', G => G.year % 4 !== 0);
  wrapCond('s_vereador_3', G => G.year % 4 !== 0);
});
// horário eleitoral (holidays.js): deputado só em eleição geral, vereador só em municipal
{
  const e = evById('hol_elei_horario');
  if (e && typeof e.fx === 'function' && !e._ciH) {
    const f0 = e.fx; e._ciH = true;
    e.fx = function (G) {
      const r = f0.apply(this, arguments);
      if (typeof r !== 'string' || !G) return r;
      if (G.year % 4 === 0) return r.replace('um candidato a deputado', 'um candidato a vereador');
      return r.replace('se candidatou a vereador', 'se candidatou a deputado estadual');
    };
  }
}
tarde(() => {
  const e = wrapCond('s_vereador_4', G => G.year % 4 === 0);
  if (e) {
    // chega na hora certa: o capítulo final espera o ano municipal (até 4 anos, dentro do prazo da história)
    e.p = 0.95;
    (e.choices || []).forEach(ch => { const f0 = ch.fx; if (f0) ch.fx = (G, c) => { const r = f0(G, c); if (G.ci || brasileiro(G)) registra(G, 'c'); return r; }; });
  }
});
// reunião de condomínio/associação (home.js) não cai no mesmo ano da associação daqui
{
  const e = evById('hm_nb_reuniao');
  if (e && !e._ci) { const s0 = e.setup; e._ci = true; e.setup = G => (G.ci && G.ci.ay === G.year ? null : (s0 ? s0(G) : {})); }
}

// posse em concurso e passaporte pedem quitação eleitoral: quem tem pendência quita na hora (com aviso)
const quitar = G => { const s = st(G), v = devido(G, s); B.money(-v); s.mul = 0; s.mx = 0; s.fc = 0; s.can = 0; s.kn = 0; return v; };
{
  const C = B.sys.career;
  if (C && typeof C.hire === 'function' && !C.hire._ci) {
    const h0 = C.hire;
    const w = function (d) {
      const r = h0.apply(this, arguments);
      try {
        const G = B.G;
        if (d && d.concurso && G && G.ci && G.job && G.job.id === d.id && brasileiro(G) && pend(G)) {
          const v = quitar(G);
          if (r && typeof r.t === 'string') r.t += ` Na posse, pediram a certidão de quitação eleitoral: você pagou ${R$(v)} de multas atrasadas e regularizou o título ali mesmo.`;
          else B.log(`Na posse do concurso, pediram a certidão de quitação eleitoral: você pagou ${R$(v)} de multas atrasadas e regularizou o título.`);
        }
      } catch (er) { console.error('ci posse', er); }
      return r;
    };
    w._ci = true; C.hire = w;
  }
  const A = B.sys.acts;
  if (A && typeof A.emigrate === 'function' && !A.emigrate._ci) {
    const e0 = A.emigrate;
    const w = async function () {
      const G = B.G, de = G && G.country, devia = !!(G && G.ci && de === 'BR' && brasileiro(G) && pend(G));
      const r = await e0.apply(this, arguments);
      try {
        if (devia && B.G && B.G.country !== de && r && typeof r.t === 'string') { const v = quitar(B.G); r.t += ` Antes, o passaporte só saiu depois de quitar ${R$(v)} de multas eleitorais.`; }
      } catch (er) { console.error('ci passaporte', er); }
      return r;
    };
    w._ci = true; A.emigrate = w;
  }
}

CI.situ = situ; CI.brasileiro = brasileiro; CI.pend = pend; CI.autoResolve = autoResolve;
// a noite da apuração (politica.js) já contou o seu voto: fecha a eleição aberta como voto em si, sem linha no diário
CI.votouEmSi = (G, t2) => { const el = elAberta(G); if (!el || !podeVotarAgora(G)) return false; el.t2 = t2 ? 1 : 0; fecha(G, el, 'c'); st(G).hab = 'v'; return true; };
})();
