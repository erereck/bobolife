/* BoboLife — Terceira idade (60–110 anos): aposentadoria, netos, bingo, excursões, golpes no ZapZap, saúde com humor, amores tardios, viuvez com carinho, herança e últimas vontades. Prefixo ol_ */
'use strict';
(function () {
const B = window.B;

// ======================================================================
// UTILIDADES DO PACOTE
// ======================================================================
const P = x => B.price(x);
const R$ = x => B.fmt(x);
const ok = t => ({ t, c: 'good' });
const ruim = t => ({ t, c: 'bad' });
const S = (k, d) => B.stat(k, d);
const one = a => (a && a.length ? B.pick(a) : null);
const sorte = () => (B.trait('sortudo') ? 0.15 : 0) - (B.trait('azarado') ? 0.15 : 0);
const L = p => B.chance(B.clamp(p + sorte(), 0.03, 0.97));
const esperto = (b = 0) => L(0.45 + b + ((B.me().int || 50) - 50) / 120 + (B.trait('genio') ? 0.15 : 0));
const charme = (b = 0.5) => L(b + (B.trait('carismatico') ? 0.2 : 0) - (B.trait('timido') ? 0.15 : 0) + ((B.me().look || 50) - 50) / 250);
const hab = (k, b = 0.4) => L(b + (B.skill(k) || 0) / 150);
const gg = (g, m, f) => (g === 'f' ? f : m);
const o = () => B.o();
const vovo = () => B.g('vovô', 'vovó');
const Vovo = () => B.g('Vovô', 'Vovó');
const seu = (g, n) => gg(g, 'Seu ', 'Dona ') + n;
const nm = p => B.first(p);
const VELHOS = {
  m: ['Agenor', 'Altamiro', 'Arlindo', 'Belmiro', 'Durval', 'Expedito', 'Horácio', 'Lindolfo', 'Raimundo', 'Wilson', 'Juarez', 'Ataíde'],
  f: ['Aparecida', 'Conceição', 'Glória', 'Jandira', 'Leonor', 'Lourdes', 'Marlene', 'Nair', 'Terezinha', 'Zuleide', 'Dalva', 'Ivone']
};
// nome de idoso que ninguém vivo da sua vida já usa (sem dois "Seu Lindolfo" no mesmo banco da praça)
const velho = (g, k) => { const G = B.G, vivos = new Set(G && G.me ? [G.me.first, ...G.npcs.filter(p => p.alive).map(p => p.first)] : []); const T = G && B.COUNTRIES[k || G.country], N = T && T.lang !== 'pt' && B.NAMES[T.lang], V = (N && N[g]) || VELHOS[g]; const L = V.filter(n => !vivos.has(n)); return B.pick(L.length ? L : V); };
const gRand = () => (B.chance(0.5) ? 'm' : 'f');
const prefG = () => (B.sys.people && B.sys.people.prefG ? B.sys.people.prefG() : (B.me().g === 'm' ? 'f' : 'm'));
const idadeVelha = () => B.clamp(B.age() + B.rand(-6, 5), 58, 104);
const netos = (a = 0, b = 200) => B.npcs('neto').filter(n => n.age >= a && n.age <= b);
const neto = (a, b) => one(netos(a, b));
const netoW = n => `${B.gp(n, 'seu neto', 'sua neta')} ${nm(n)}`;
const NetoW = n => B.cap(netoW(n));
const filhos = (a = 0) => B.kids().filter(k => k.age >= a);
const filhoW = k => `${B.gp(k, 'seu filho', 'sua filha')} ${nm(k)}`;
const famAdulta = () => B.npcs(['filho', 'neto']).filter(p => p.age >= 16);
const gato = () => B.npcs('pet').find(p => p.species === 'Gato');
const conjMorto = () => { const l = B.G.npcs.filter(p => !p.alive && p.rel === 'conjuge'); return l.length ? l[l.length - 1] : null; };
// kids2 (filhos que crescem) é a fonte da verdade sobre a vida do filho: neto só de filho casado ou em união estável (20 a 45 anos)
const K2 = () => (B.sys && B.sys.kids2) || null;
const podeTerFilho = k => { const K = K2(); return K ? K.parentOk(k) : !!(k && k.age <= 46); };
// atividades do menu Melhor idade (senior.js): quantas vezes já fez
const snN = (G, k) => (G.sn && G.sn.n && G.sn.n[k]) || 0;
const novoAmigo = (g, first, bond = 65) => B.newNpc({ rel: 'amigo', g, first, age: idadeVelha(), bond });
const novoAmor = (op = {}) => {
  const g = op.g || prefG();
  const p = B.newNpc({ rel: 'namorado', g, first: op.first || velho(g), age: op.age || idadeVelha(), bond: op.bond || B.rand(65, 85) });
  p.together = 0;
  B.incFlag('partners');
  B.memory(`Começou a namorar ${nm(p)} aos ${B.age()} anos`, '💘');
  return p;
};
// remédio contínuo: doenças crônicas tratáveis passam a contar como "em tratamento"
const tratar = () => { let n = 0; for (const d of B.G.dis) { const def = B.DISEASES[d.id]; if (def && def.chronic && def.cure === 'med' && !d.treated) { d.treated = true; n++; } } return n; };

// evento com recarga: { cd: anos } vira once:false + flag com o ano do último disparo
const ev = d => {
  if (d.cd) {
    const k = 'ol_cd_' + d.id.slice(3), n = d.cd, c0 = d.cond, s0 = d.setup;
    d.once = false;
    d.cond = G => (G.flags[k] == null || G.year - G.flags[k] >= n) && (!c0 || c0(G));
    d.setup = G => { const c = s0 ? s0(G) : {}; if (c) G.flags[k] = G.year; return c; };
    delete d.cd;
  }
  return B.ev(d);
};
// mini-sagas de 2 capítulos: G.flags.ol_<k> = ano do capítulo 1 (ou 'fim'); dados em ol_<k>_<campo>
const saga = k => {
  const F = 'ol_' + k;
  return {
    go: v => { B.setFlag(F, B.G.year); if (v !== undefined) B.setFlag(F + '_v', v); },
    ready: (G, gap = 1) => typeof G.flags[F] === 'number' && G.year - G.flags[F] >= gap,
    v: () => B.G.flags[F + '_v'],
    put: (s, v) => B.setFlag(F + '_' + s, v),
    get: s => B.G.flags[F + '_' + s],
    end: () => B.setFlag(F, 'fim')
  };
};

// marca o ano da aposentadoria e da viuvez (para eventos que dependem de "quando")
B.on('afterYear', G => {
  if (!G || !G.flags || !G.npcs) return;
  if (G.flags.retired && G.flags.ol_apos_y == null) G.flags.ol_apos_y = G.year;
  const n = G.npcs.filter(p => !p.alive && p.rel === 'conjuge').length;
  if (n > (G.flags.ol_viuva_n || 0)) { const p = conjMorto(); G.flags.ol_viuva_n = n; G.flags.ol_viuva_y = p && typeof p.deathYear === 'number' ? p.deathYear : (p && p.rlDied > 0 ? p.rlDied : G.year); }
}, 60);

// ======================================================================
// APOSENTADORIA
// ======================================================================
ev({
  id: 'ol_aposentado_rotina', min: 55, max: 85, p: 0.2,
  cond: G => !!G.flags.retired && (G.flags.ol_apos_y == null || G.year - G.flags.ol_apos_y <= 2),
  icon: '⏰', dx: 'A primeira segunda de aposentadoria', title: 'Primeira segunda-feira',
  text: () => `Primeira segunda-feira de aposentad${o()}. Você acordou às 6h em ponto, tomou banho, passou o café... e percebeu que não tinha pra onde ir.`,
  choices: [
    { t: 'Voltar pra cama até as 10h', fx: () => { S('hap', 6); S('hea', 2); return ok('Você dormiu como não dormia desde a adolescência. Acordou com a marca do travesseiro na cara e paz no coração.'); } },
    { t: () => `Montar uma rotina de aposentad${o()} profissional`, fx: () => { S('hea', 5); S('hap', 3); B.setFlag('ol_rotina'); return ok('Caminhada às 7h, padaria às 8h, jornal às 9h, novela às 21h. Sua agenda está mais cheia do que quando você trabalhava.'); } },
    { t: 'Passar no antigo trabalho "só pra dar um oi"', fx: () => { if (B.chance(0.5)) { S('hap', -2); return 'Ninguém tinha percebido que você saiu. Um colega perguntou se você estava de férias e pediu pra você cobrir a reunião das 10h.'; } S('hap', 6); return ok('Teve bolo, abraço e discurso improvisado. Você saiu de lá com três marmitas e a certeza de que faz falta.'); } }
  ]
});

ev({
  id: 'ol_prova_vida', min: 60, max: 110, p: 0.05, cd: 4,
  cond: G => !!G.flags.retired,
  icon: '🪪', title: 'Prova de vida',
  text: 'O INSS pediu a sua prova de vida. Traduzindo: você precisa provar, oficialmente, que não morreu.',
  choices: [
    { t: 'Ir pessoalmente ao banco', fx: () => { if (charme(0.45)) { S('hap', 4); return ok('Duas horas de fila, mas você contou piada pra fila inteira e saiu de lá com dois amigos novos e um convite pro bingo.'); } S('hap', -2); return `Duas horas de fila pro atendente olhar pra você e dizer "é, tá viv${o()}". Você respondeu "por enquanto". Ele não riu.`; } },
    { t: 'Fazer pelo aplicativo, com selfie', fx: () => { if (B.flag('ol_pix') || B.flag('a_idoso_digital') || esperto(0.05)) { S('int', 2); S('hap', 3); return ok('Você fez a selfie, piscou quando o app mandou, virou a cabeça pro lado certo e foi aprovad' + o() + ' de primeira. Você se sentiu ' + B.g('um hacker', 'uma hacker') + '.'); } S('hap', -2); return 'O app disse "rosto não reconhecido" sete vezes. Na oitava você tirou os óculos, fez bico e passou. Viv' + o() + ', mas humilhad' + o() + '.'; } },
    { t: 'Mandar uma foto segurando o jornal do dia', fx: () => { S('hap', 2); return 'O INSS não aceitou, claro, e você teve que ir ao banco mesmo. Mas a foto ficou ótima e virou sua foto de perfil no ZapZap.'; } }
  ]
});

const SG_CONS = saga('consig');
ev({
  id: 'ol_consignado_1', min: 62, max: 95, p: 0.03,
  cond: G => !!G.flags.retired,
  setup: () => ({ v: P(10000), gt: gato() }),
  icon: '☎️', dx: 'O consignado pré-aprovado', title: 'Pré-aprovado!',
  text: (G, c) => `Uma moça muito simpática ligou: "Parabéns! Você tem ${R$(c.v)} de empréstimo consignado PRÉ-APROVADO! É só dizer sim!" Ela já sabia seu nome, sua idade e ${c.gt ? `o nome ${B.gp(c.gt, 'do seu gato', 'da sua gata')}` : 'o nome da sua rua'}.`,
  choices: [
    { t: 'Dizer sim', fx: (G, c) => { B.money(c.v); SG_CONS.go(); S('hap', 5); return ok('O dinheiro caiu na hora. Você comprou uma TV de 70 polegadas e um sofá que vira cama. As parcelas vêm depois. E depois é depois.'); } },
    { t: 'Perguntar quanto é a taxa de juros', fx: () => { S('int', 1); return 'A moça ficou em silêncio, disse "a ligação está falhando" e desligou. Você entendeu tudo.'; } },
    { t: 'Dizer que guarda dinheiro no colchão', fx: () => { S('hap', 3); return 'Ela insistiu por 20 minutos. Você explicou, com detalhes, como funciona a poupança do colchão. Ela anotou.'; } }
  ]
});
ev({
  id: 'ol_consignado_2', min: 60, max: 120, p: 0.6,
  cond: G => SG_CONS.ready(G),
  icon: '📉', title: 'As parcelas',
  fx: () => { SG_CONS.end(); const v = P(15000); B.money(-v); S('hap', -4); return ruim(`As parcelas do consignado chegaram, com juros que nem a calculadora alcança: ${R$(v)} a menos este ano. A TV de 70 polegadas agora só passa notícia de economia.`); }
});

ev({
  id: 'ol_bico', min: 62, max: 85, p: 0.03, cd: 7,
  cond: G => !G.job && B.cash() < P(200000),
  icon: '🧁', title: 'Um bico pra completar',
  text: G => `${G.flags.retired || G.flags.a_aposentado ? 'A aposentadoria não aumentou' : 'O dinheiro anda curto'}, mas o preço do remédio aumentou. Um bico pra completar a renda cairia bem.`,
  choices: [
    { t: 'Vender bolo de pote na porta de casa', fx: () => { B.skill('culinaria', 3); if (hab('culinaria', 0.4)) { const v = P(3000); B.money(v); S('hap', 4); return ok(`O bolo de pote virou febre na rua. Tem fila às 16h e encomenda pra festa. Lucro de ${R$(v)} e fama de doceir${o()}.`); } S('hap', 3); return 'Você comeu metade do estoque "pra testar a qualidade". Lucro: zero. Felicidade: alta.'; } },
    { t: 'Consertar rádio e ventilador da vizinhança', fx: () => { B.skill('marcenaria', 2); if (hab('marcenaria', 0.45)) { const v = P(2000); B.money(v); S('karma', 2); return ok(`Virou a assistência técnica oficial do bairro. Rendeu ${R$(v)} e muito cafezinho.`); } S('hap', 2); return 'Você abriu o ventilador e sobraram três parafusos. Ele está funcionando melhor do que antes. Ninguém entende.'; } },
    { t: 'Ser figurante em comercial de plano de saúde', fx: () => { if (charme(0.45)) { const v = P(4000); B.money(v); B.fame(1); return ok(`Você apareceu sorrindo numa rede, de pijama, com cara de quem tem plano de saúde. Cachê de ${R$(v)}.`); } S('hap', -1); return 'Cortaram você na edição. No comercial, aparece só o seu cotovelo. Mas é um cotovelo muito simpático.'; } }
  ]
});

ev({
  id: 'ol_fiscal_obra', min: 63, max: 100, p: 0.04, cd: 6,
  cond: G => !!G.flags.retired || !G.job,
  icon: '🏗️', title: 'Fiscal de obra',
  fx: () => { S('hap', 3); return B.pick([
    'Abriram uma obra na esquina e você se nomeou fiscal voluntári' + o() + ': mãos pra trás, cara de preocupação e opinião sobre o cimento. O mestre de obras já te dá bom-dia pelo nome.',
    'Você passou três manhãs vendo a prefeitura tapar um buraco. Deu sugestões, apontou falhas e foi citad' + o() + ' na placa da obra como "' + B.g('colaborador espontâneo', 'colaboradora espontânea') + '".',
    'Você acompanhou a construção do prédio vizinho do primeiro tijolo ao último. Quando terminou, sentiu um vazio. Já tem outra obra em vista.'
  ]); }
});

ev({
  id: 'ol_estagiario', min: 60, max: 72, p: 0.04,
  cond: G => !(G.me.age - G.evDone.wk_estagiario < 12) && B.officeJob(G) && !G.flags.retired,
  icon: '🧑‍💻', title: 'O estagiário',
  text: () => `O estagiário novo, de 19 anos, te chamou de "${B.g('senhor', 'senhora')}" e perguntou, com sincera curiosidade, como era trabalhar "no tempo da reunião por vídeo".`,
  choices: [
    { t: 'Contar a saga do microfone no mudo', fx: () => { S('hap', 3); return 'Você explicou a senha do Wi-Fi, a câmera desligada e o "está no mudo". Ele ouviu como quem ouve história de pescador. Agora vive pedindo "mais uma história do tempo dos dinossauros".'; } },
    { t: 'Mostrar que entende mais de tecnologia que ele', fx: () => { if (esperto()) { S('int', 2); const j = B.G.job; if (j) j.perf = B.clamp((j.perf ?? 50) + 5); return ok('Você consertou a planilha dele com um atalho de teclado que ele nunca tinha visto. Agora ele te olha com respeito e um pouco de medo.'); } S('hap', -3); return 'Você tentou e travou o computador do andar inteiro. O estagiário consertou em oito segundos, sem tirar o fone.'; } },
    { t: 'Adotar o estagiário como afilhado', fx: () => { S('karma', 3); S('hap', 2); return 'Você ensinou tudo: os atalhos da firma, quem evitar no cafezinho e onde fica a melhor marmita. Ele vai longe. E vai lembrar de você.'; } }
  ]
});

ev({
  id: 'ol_grupo_firma', min: 62, max: 100, p: 0.035, cd: 6,
  cond: G => !!G.flags.retired,
  icon: '💬', title: 'Ex-colegas da firma',
  fx: G => { S('hap', 2); return `O grupo "Ex-colegas da Firma" ainda está ativo. Hoje alguém mandou: "Lembram da garrafa térmica d${o()} ${G.me.first}? Saudade daquele café horrível." Você se emocionou um pouquinho.`; }
});

// ======================================================================
// NETOS (E A FALTA DELES)
// ======================================================================
ev({
  id: 'ol_neto_videogame', min: 60, max: 95, p: 0.04, cd: 5,
  cond: () => netos(6, 16).length > 0,
  setup: () => { const n = neto(6, 16); return n ? { n } : null; },
  icon: '🎮', title: 'Desafio no videogame',
  text: (G, c) => `${NetoW(c.n)} te desafiou no videogame: "Duvido você passar da primeira fase, ${vovo()}!"`,
  choices: [
    { t: 'Aceitar e apertar todos os botões ao mesmo tempo', fx: (G, c) => { B.bond(c.n, 7); if (L(0.35)) { S('hap', 7); return ok(`Por pura sorte, você fez um combo que nem existe no manual. ${nm(c.n)} gravou e mandou pra escola inteira. Você é lenda.`); } S('hap', 3); return `Você perdeu em 11 segundos, mas pediu revanche 14 vezes. ${nm(c.n)} nunca riu tanto na vida.`; } },
    { t: 'Propor um duelo de bolinha de gude', fx: (G, c) => { B.bond(c.n, 6); S('hap', 4); return ok(`Você ensinou o jogo, ganhou todas e explicou que "no seu tempo, o gráfico era de verdade". ${nm(c.n)} pediu pra levar as bolinhas pra escola.`); } },
    { t: 'Dizer que videogame estraga a vista', fx: (G, c) => { B.bond(c.n, -3); return `Você fez o sermão completo. ${nm(c.n)} concordou com a cabeça o tempo todo, sem tirar os olhos da tela.`; } }
  ]
});

ev({
  id: 'ol_neto_redacao', min: 60, max: 100, p: 0.04,
  cond: () => netos(7, 12).length > 0,
  setup: () => { const n = neto(7, 12); return n ? { n } : null; },
  icon: '📝', title: 'A redação',
  fx: (G, c) => { B.bond(c.n, 5); S('hap', 6); return ok(`${NetoW(c.n)} fez uma redação na escola chamada "${B.g('Meu avô', 'Minha avó')}": "${B.g('Ele', 'Ela')} é velh${o()}, mas é legal, sabe fazer ${B.pick(['pipa', 'bolo de fubá', 'mágica com moeda', 'barulho de pato'])} e dorme no sofá de boca aberta." Nota 10. Você emoldurou.`); }
});

ev({
  id: 'ol_neto_segredo', min: 60, max: 100, p: 0.035, cd: 6,
  cond: () => netos(13, 22).length > 0,
  // segredo de acordo com a idade do neto
  setup: () => { const n = neto(13, 22); if (!n) return null; const s = n.age < 18 ? B.pick(['estou namorando escondido', 'reprovei em matemática', 'matei aula pra ir no shopping', 'quebrei a tela do celular novo e escondi com capinha']) : B.pick(['estou namorando escondido', 'tranquei a faculdade pra ser DJ', 'fiz uma tatuagem de golfinho', 'bati o carro do meu pai (só um pouquinho)']); return { n, s }; },
  icon: '🤫', title: 'Segredo de neto',
  text: (G, c) => `${NetoW(c.n)} chegou cochichando: "${B.cap(vovo())}, só você pode saber: ${c.s}. Não conta pros meus pais!"`,
  choices: [
    { t: 'Guardar o segredo a sete chaves', fx: (G, c) => { B.bond(c.n, 10); S('hap', 3); return ok('Você guardou. Ganhou o título de "cofre da família" e uma visita a mais por mês.'); } },
    { t: (G, c) => `Contar pros pais, "pro bem ${B.gp(c.n, 'dele', 'dela')}"`, fx: (G, c) => { B.bond(c.n, -12); const pai = c.n.parentId ? B.npc(c.n.parentId) : null; if (pai) B.bond(pai, 4); return `Você contou. Teve choro, reunião de família e ${B.gp(c.n, 'um neto magoado', 'uma neta magoada')}. Mas pelo menos todo mundo almoçou junto.`; } },
    { t: 'Dar um conselho com uma história da sua juventude', fx: (G, c) => { B.bond(c.n, 6); if (L(0.6)) { S('karma', 2); return ok(`Você contou a vez em que aprontou coisa pior. ${nm(c.n)} riu, ficou mais leve e decidiu contar pros pais sozinh${B.gp(c.n, 'o', 'a')}.`); } return `A história durou 50 minutos e não tinha nada a ver com o assunto. Mas ${nm(c.n)} saiu mais calm${B.gp(c.n, 'o', 'a')}.`; } }
  ]
});

ev({
  id: 'ol_neto_emprestimo', min: 60, max: 100, p: 0.035, cd: 6,
  cond: () => netos(16, 35).length > 0,
  setup: () => { const n = neto(16, 35); return n ? { n, v: P(B.pick([1500, 3000, 5000])), m: B.pick(['fazer um curso de barista', n.age >= 18 ? 'consertar a moto' : 'comprar um notebook pra escola', 'uma viagem "de autoconhecimento"', 'abrir uma loja de capinha de celular']) } : null; },
  icon: '🤲', dx: 'Dinheiro emprestado na família', title: 'Me empresta?',
  text: (G, c) => `${NetoW(c.n)} apareceu com cara de pidão: "${B.cap(vovo())}, me empresta ${R$(c.v)} pra ${c.m}? Juro que devolvo!"`,
  choices: [
    { t: (G, c) => c.n.age < 22 ? 'Dar escondido dos pais' : 'Dar sem perguntar nada', cond: (G, c) => B.cash() >= c.v, fx: (G, c) => { B.money(-c.v); B.bond(c.n, 8); if (L(0.3)) { B.money(Math.round(c.v * 1.2)); return ok(`E não é que devolveu? Com juros e uma caixa de bombom. Milagre registrado em cartório.`); } return `O dinheiro nunca voltou, mas as visitas aumentaram. Você chama isso de "investimento afetivo".`; } },
    { t: 'Dar metade e um sermão sobre poupança', cond: (G, c) => B.cash() >= Math.round(c.v / 2), fx: (G, c) => { B.money(-Math.round(c.v / 2)); B.bond(c.n, 3); return `Você deu metade e 40 minutos de palestra sobre a caderneta de poupança. ${nm(c.n)} saiu com o dinheiro e um trauma leve.`; } },
    { t: 'Mostrar a carteira vazia e oferecer um bolo', cond: (G, c) => B.cash() < c.v, fx: (G, c) => { B.bond(c.n, 2); S('hap', 2); return `Você abriu a carteira e uma traça saiu voando. ${nm(c.n)} riu, te deu um abraço e levou um bolo inteiro de consolação.`; } },
    { t: 'Negar: "no meu tempo, a gente trabalhava"', fx: (G, c) => { if (L(0.4)) { B.bond(c.n, 3); return ok(`${nm(c.n)} arrumou um bico e, meses depois, te agradeceu pela lição. Ou pelo menos foi o que disse.`); } B.bond(c.n, -6); return `${nm(c.n)} ficou de bico por três almoços de domingo seguidos.`; } }
  ]
});

ev({
  id: 'ol_neto_casamento', min: 62, max: 105, p: 0.04,
  cond: () => netos(22, 45).length > 0,
  setup: () => { const n = neto(22, 45); return n ? { n } : null; },
  icon: '💒', title: 'Neto no altar',
  text: (G, c) => `${NetoW(c.n)} vai casar e fez questão: você tem que fazer um discurso na festa. "Sem ${vovo()} não tem casamento", disse ${B.gp(c.n, 'ele', 'ela')}.`,
  choices: [
    { t: 'Fazer um discurso emocionante', fx: (G, c) => { B.bond(c.n, 10); S('hap', 10); B.memory(`Discursou no casamento d${B.gp(c.n, 'o neto', 'a neta')} ${nm(c.n)}`, '💒'); return ok(charme(0.55) ? 'Metade dos convidados chorou. A outra metade disse que era cisco. O fotógrafo parou de fotografar pra assoar o nariz.' : 'Você esqueceu o papel com o discurso e improvisou. Saiu torto, sincero e lindo. Ninguém lembra das palavras, todo mundo lembra do abraço.'); } },
    { t: 'Contar histórias constrangedoras da infância', fx: (G, c) => { if (L(0.6)) { B.bond(c.n, 5); S('hap', 6); return ok(`A festa gargalhou com a história do penico na festa junina. ${nm(c.n)} ficou vermelh${B.gp(c.n, 'o', 'a')}, mas te abraçou no final.`); } B.bond(c.n, -4); return 'A família do outro lado não achou graça nenhuma. O DJ precisou soltar a música mais alta.'; } },
    { t: 'Ir direto pra pista de dança', fx: () => { S('hap', 8); B.skill('danca', 2); if (B.age() > 85) S('hea', -2); return ok(`Você abriu a pista com um forró e só parou às 4 da manhã. A festa ficou conhecida como "aquela em que ${o()} ${vovo()} dançou mais que todo mundo".`); } }
  ]
});

ev({
  id: 'ol_bisneto', min: 68, max: 115, p: 0.05,
  cond: () => netos(22, 45).length > 0,
  setup: G => { const n = neto(22, 45); if (!n) return null; const g = gRand(); return { n, g, nome: B.freshName(g, G.country) }; },
  icon: '🍼', title: 'Bisneto!',
  fx: (G, c) => { S('hap', 10); B.bond(c.n, 5); B.memory(`Virou ${B.g('bisavô', 'bisavó')}: nasceu ${gg(c.g, 'o', 'a')} ${c.nome}`, '🍼'); return ok(`${NetoW(c.n)} teve ${gg(c.g, 'um menino', 'uma menina')}: ${c.nome}! Você virou ${B.g('bisavô', 'bisavó')}. Segurou o bebê com as duas mãos, três almofadas e a família inteira de prontidão.`); }
});

ev({
  id: 'ol_sem_netos', min: 60, max: 85, p: 0.035, cd: 8,
  cond: () => !B.npcs('neto').length && filhos(25).length > 0,
  setup: () => ({ k: one(filhos(25).filter(k => podeTerFilho(k))) || one(filhos(25).filter(k => k.age <= 46)) || one(filhos(25)) }),
  icon: '🍼', title: 'Cadê o netinho?',
  text: 'Todo mundo do seu grupo já tem neto e vive mostrando foto no celular. Você só tem foto do seu almoço.',
  choices: [
    { t: 'Cobrar os filhos no almoço de domingo', fx: (G, c) => { B.kids().forEach(k => B.bond(k, -3)); if (c.k && c.k.age <= 46 && podeTerFilho(c.k) && L(0.25)) { const g = gRand(), sp = K2() && K2().spouseOf(c.k); const n = B.newNpc({ rel: 'neto', g, first: B.freshName(g, G.country), age: 0, last: c.k.last, av: B.mixAv(c.k.av, sp ? sp.av : null), bond: B.rand(60, 90) }); n.parentId = c.k.id; if (K2()) K2().tagNeto(n, c.k); S('hap', 12); B.memory(`Nasceu ${B.gp(n, 'o neto', 'a neta')} ${nm(n)}`, '👶'); return ok(`Silêncio total na mesa. Meses depois, a notícia: ${nm(c.k)} teve ${B.gp(n, 'um menino', 'uma menina')}! ${nm(n)} chegou. Você jura que foi a sua pergunta.`); } return 'Você perguntou "e o netinho, quando vem?" entre o arroz e a farofa. Silêncio constrangedor. Alguém mudou de assunto pro preço da gasolina.'; } },
    { t: () => `Comprar um berço "por precaução" (${R$(P(800))})`, cond: () => B.cash() >= P(800), fx: () => { B.money(-P(800)); S('hap', 3); return 'O berço está montado no quarto de hóspedes, com móbile e tudo. Por enquanto, quem dorme nele é o ursinho de pelúcia que veio de brinde.'; } },
    { t: 'Adotar um pet e chamar de neto', fx: () => { const sp = B.pick(['Cachorro', 'Gato']); const p = B.addPet({ species: sp }); B.incFlag('pets'); S('hap', 6); return ok(`${nm(p)} não fala "${vovo()}", mas faz festa toda vez que você chega. Neto de quatro patas também conta.`); } }
  ]
});

ev({
  id: 'ol_netos_posticos', min: 62, max: 90, p: 0.04,
  cond: () => !B.kids().length && !B.npcs('neto').length,
  icon: '🧒', title: 'Netos postiços',
  text: () => `As crianças do prédio começaram a te chamar de ${vovo()}. Sem pedir licença, sem DNA e sem direito a devolução.`,
  choices: [
    { t: () => `Assumir o cargo de ${vovo()} postiç${o()}`, fx: () => { S('karma', 5); S('hap', 8); B.memory(`Virou ${vovo()} postiç${o()} das crianças do prédio`, '🧒'); return ok('Agora tem criança tocando sua campainha pra pedir bolo, ajuda no dever e opinião sobre dinossauros. Dá trabalho. Dá muita alegria.'); } },
    { t: 'Dar aula de xadrez na portaria', fx: () => { B.skill('xadrez', 5); S('karma', 3); S('hap', 4); return 'Toda quinta, a portaria vira clube de xadrez. Um menino de 8 anos já ganha de você. Você jura que deixou.'; } },
    { t: 'Manter distância: criança dá trabalho', fx: () => { S('hap', 1); return `Você fechou a porta. Do outro lado, ouviu: "${B.cap(vovo())}, a gente deixou um desenho pra você embaixo da porta." O coração de pedra rachou um pouquinho.`; } }
  ]
});

ev({
  id: 'ol_neto_barulho', min: 60, max: 95, p: 0.04, cd: 6,
  cond: () => netos(3, 12).length > 0,
  setup: () => { const n = neto(3, 12); return n ? { n, x: B.pick([['uma bateria completa', 'Os pais pararam de falar com você por uma semana'], ['um apito de juiz de futebol', 'O apito "sumiu misteriosamente" em dois dias'], ['um kit de mágica com explosão de confete', 'Ainda tem confete no lustre da sala deles'], ['um tambor de escola de samba', 'O vizinho de baixo mandou um bilhete educado e furioso']]) } : null; },
  icon: '🥁', title: 'Presente barulhento',
  fx: (G, c) => { B.bond(c.n, 6); S('hap', 4); return `Você deu de presente pr${B.gp(c.n, 'o', 'a')} ${nm(c.n)} ${c.x[0]}. ${c.x[1]}. ${nm(c.n)} nunca te amou tanto.`; }
});

ev({
  id: 'ol_neto_formatura', min: 62, max: 105, p: 0.04,
  cond: () => netos(20, 30).length > 0,
  setup: () => { const n = neto(20, 30); return n ? { n } : null; },
  icon: '🎓', title: 'Formatura',
  text: (G, c) => `Formatura d${B.gp(c.n, 'o', 'a')} ${nm(c.n)}! Você comprou roupa nova, cortou o cabelo e mandou fazer uma faixa com foto de bebê.`,
  choices: [
    { t: 'Gritar o nome na hora do diploma', fx: (G, c) => { B.bond(c.n, 6); S('hap', 6); return ok(`Você gritou tão alto que o reitor parou o discurso. ${nm(c.n)} fingiu que não te conhecia por quatro segundos e depois mandou um beijo.`); } },
    { t: 'Chorar do começo ao fim', fx: (G, c) => { B.bond(c.n, 4); S('hap', 8); return 'Você chorou no hino, no juramento e até no intervalo. Gastou dois pacotes de lenço. Valeu cada um.'; } },
    { t: () => `Dar um presente caprichado (${R$(P(3000))})`, cond: () => B.cash() >= P(3000), fx: (G, c) => { B.money(-P(3000)); B.bond(c.n, 10); S('hap', 5); return ok('Você entregou um envelope com dinheiro e um bilhete: "Pra começar a vida. Não gaste com besteira. (Gaste um pouco com besteira.)"'); } }
  ]
});

ev({
  id: 'ol_neto_giria', min: 60, max: 100, p: 0.04, cd: 7,
  cond: () => netos(12, 30).length > 0,
  setup: () => { const n = neto(12, 30); return n ? { n, w: B.pick(['cringe', 'tankar', 'flopar', 'shippar', 'de base']) } : null; },
  icon: '🗣️', title: 'Aula de gíria',
  fx: (G, c) => { B.bond(c.n, 3); S('hap', 3); return `${NetoW(c.n)} te explicou o que significa "${c.w}". Você usou errado 14 vezes no almoço de domingo e virou a pessoa mais engraçada da família.`; }
});

ev({
  id: 'ol_falta_luz', min: 60, max: 95, p: 0.04, cd: 6,
  cond: () => netos(4, 12).length > 0,
  setup: () => { const n = neto(4, 12); return n ? { n } : null; },
  icon: '🕯️', title: 'Faltou luz!',
  text: (G, c) => `Faltou luz no bairro bem na noite em que ${netoW(c.n)} dormia na sua casa. Sem tablet, sem TV, sem internet. Só uma vela, uma lanterna e você.`,
  choices: [
    { t: 'Fazer teatro de sombras na parede', fx: (G, c) => { B.bond(c.n, 8); S('hap', 6); return ok(`Coelho, cachorro, jacaré e um pato que ninguém reconheceu. ${nm(c.n)} riu até soluçar e pediu "mais uma" até a luz voltar. E depois que voltou.`); } },
    { t: 'Contar uma história de assombração à luz de vela', fx: (G, c) => { B.bond(c.n, 5); if (B.chance(0.5)) return `${nm(c.n)} amou e pediu mais três. Quem não dormiu foi você, ouvindo barulho no corredor.`; return `${nm(c.n)} não pregou o olho e foi dormir na sua cama, chutando a noite inteira.`; } },
    { t: 'Fazer brigadeiro de panela no escuro', fx: (G, c) => { B.bond(c.n, 7); S('hap', 5); return ok(`Fogão aceso, lanterna na mão d${B.gp(c.n, 'o', 'a')} ${nm(c.n)} e muita mexida. O brigadeiro ficou meio queimado e foi o melhor que ${B.gp(c.n, 'ele', 'ela')} já comeu.`); } }
  ]
});

ev({
  id: 'ol_mudar_filho', min: 78, max: 100, p: 0.035,
  cond: () => filhos(30).length > 0,
  setup: () => { const k = one(filhos(30)); return k ? { k, g: gRand() } : null; },
  icon: '🏠', title: 'Vem morar com a gente?',
  text: (G, c) => `${B.cap(filhoW(c.k))} sugeriu, com todo o cuidado do mundo: "E se você viesse morar com a gente?"`,
  choices: [
    { t: 'Aceitar e levar as plantas', fx: (G, c) => { B.bond(c.k, 8); S('hap', 4); S('hea', 2); return ok('Você foi passar uma temporada, com 37 vasos, um rádio de pilha e opinião sobre tudo. Na primeira semana, já tinha reorganizado a cozinha deles. No terceiro mês sentiu falta do seu sofá e voltou com 38 vasos.'); } },
    { t: 'Recusar: "daqui só saio pra passear"', fx: (G, c) => { B.bond(c.k, 3); S('hap', 3); return `Você agradeceu e ficou na sua casa, do seu jeito, com o sofá afundado no formato exato do seu corpo. ${nm(c.k)} passou a te visitar mais.`; } },
    { t: () => `Passar uma temporada num residencial sênior chique (${R$(P(30000))})`, cond: () => B.cash() >= P(30000), fx: (G, c) => { B.money(-P(30000)); S('hap', 8); const n = velho(c.g); novoAmigo(c.g, n, 70); return ok(`Tem hidroginástica, baile às sextas e uma rede de fofoca mais rápida que a internet. No primeiro dia, você já fez amizade com ${seu(c.g, n)}. A temporada acabou, e a amizade veio junto na mala.`); } }
  ]
});

// ======================================================================
// ZAPZAP, GOLPES E FAKE NEWS
// ======================================================================
ev({
  id: 'ol_golpe_parente', min: 60, max: 105, p: 0.04, cd: 6,
  setup: () => {
    const n = neto(12, 45) || one(filhos(15));
    if (n) return { p: n, nome: nm(n), g: n.g, cham: n.rel === 'neto' ? vovo() : B.g('pai', 'mãe'), v: P(2500) };
    const g = gRand();
    return { p: null, nome: gg(g, 'Juninho', 'Kelly'), g, cham: B.g('tio', 'tia'), v: P(2500) };
  },
  icon: '🎙️', dx: 'O golpe do parente', title: 'Uma voz conhecida',
  text: (G, c) => `Chegou um áudio no ZapZap, de um número novo, com a voz igualzinha à d${gg(c.g, 'o', 'a')} ${c.nome}: "Oi, ${c.cham}! Meu celular quebrou, tô nesse número. Preciso de ${R$(c.v)} pra um boleto urgente, depois te explico!" Até a risadinha no final era igual.`,
  choices: [
    { t: 'Fazer o Pix: a voz era igual!', fx: (G, c) => { B.money(-c.v); S('hap', -6); B.incFlag('ol_golpes'); return ruim(`Era golpe, com a voz imitada por computador. ${B.cap(gg(c.g, 'o', 'a'))} ${c.nome} de verdade nem sabia de nada. Foram-se ${R$(c.v)}, e você agora desconfia até do papagaio.`); } },
    { t: (G, c) => `Perguntar algo que só ${c.nome} saberia`, fx: () => { S('int', 2); S('hap', 4); return ok(`Você perguntou: "Qual era o nome do meu primeiro cachorro?". A "voz" demorou, gaguejou e respondeu: "Cachorro". Número bloqueado com a dignidade de ${B.g('um detetive aposentado', 'uma detetive aposentada')}.`); } },
    { t: 'Pedir uma chamada de vídeo', fx: (G, c) => { S('hap', 3); S('karma', 1); if (c.p) B.bond(c.p, 3); return ok(`O número sumiu na hora. Você ligou pr${gg(c.g, 'o', 'a')} ${c.nome} de verdade, contou tudo e avisou o grupo da família. Ganhou o apelido de "Delegad${o()} do Zap".`); } }
  ]
});

ev({
  id: 'ol_falso_inss', min: 62, max: 105, p: 0.035, cd: 7,
  cond: G => !!G.flags.retired,
  setup: () => ({ v: P(3000) }),
  icon: '⚠️', title: 'Recadastramento urgente',
  text: 'Mensagem no celular: "INSS INFORMA: seu benefício será BLOQUEADO hoje. Faça o recadastramento no link: bit.bobo/inss-urgente". Tem até o brasão do governo, meio torto.',
  choices: [
    { t: 'Clicar e preencher tudo', fx: (G, c) => { B.money(-c.v); S('hap', -6); B.incFlag('ol_golpes'); return ruim(`O "recadastramento" pediu senha, foto do cartão e o nome do seu primeiro amor. Dias depois, sumiram ${R$(c.v)} da sua conta.`); } },
    { t: 'Ligar no número oficial do INSS', fx: () => { S('int', 1); S('hap', 2); return ok('Depois de 40 minutos de musiquinha, a atendente confirmou: golpe. Você aproveitou e pediu uma receita de pudim. Ela deu.'); } },
    { t: 'Mandar no grupo da família perguntando', fx: () => { S('hap', 4); B.npcs(['filho', 'neto']).forEach(p => B.bond(p, 1)); return ok(`Em 30 segundos, metade da família respondeu em caixa-alta: "NÃO CLICA!!!". Você se sentiu muito amad${o()}.`); } }
  ]
});

ev({
  id: 'ol_bilhete_premiado', min: 62, max: 95, p: 0.025,
  setup: () => ({ v: P(2000) }),
  icon: '🎟️', title: 'O bilhete premiado',
  text: (G, c) => `Na saída do banco, um moço chorando te abordou: "Tenho um bilhete premiado da Mega-Bobo, mas não posso sacar. Me dá ${R$(c.v)} e o prêmio é seu!" Um "desconhecido" ao lado jura que conferiu.`,
  choices: [
    { t: 'Pagar e ficar com o bilhete', cond: (G, c) => B.cash() >= c.v, fx: (G, c) => { B.money(-c.v); S('hap', -5); B.incFlag('ol_golpes'); return ruim('Na lotérica, a atendente olhou o bilhete e disse, com pena: "Isso aqui é uma rifa de galinha. De 2009."'); } },
    { t: 'Propor irem juntos conferir na lotérica', fx: () => { S('hap', 4); return ok('Ao ouvir a palavra "lotérica", os dois saíram correndo em direções opostas. Um deles deixou cair o chinelo.'); } },
    { t: 'Chamar o segurança do banco', fx: () => { S('karma', 3); S('hap', 2); return ok(`A dupla sumiu mais rápido que salário no fim do mês. A fila do banco te aplaudiu.`); } }
  ]
});

ev({
  id: 'ol_fake_news', min: 60, max: 110, p: 0.045, cd: 4,
  setup: () => ({ f: B.pick(['gargarejo com café cura gripe em uma hora', 'manga com leite foi liberada pelo governo depois de 100 anos de proibição', 'a novela das nove vai ser cancelada por um decreto secreto', 'um asteroide vai cair na Bahia na terça, às 15h', 'quem dorme de meia vive dez anos a mais']) }),
  icon: '📹', title: 'O vídeo do "doutor"',
  text: (G, c) => `Chegou um vídeo de 7 minutos, com música dramática, de um "doutor" de jaleco garantindo que ${c.f}. Seu dedo já está em cima do botão de encaminhar.`,
  choices: [
    { t: 'Encaminhar pra todos os grupos', fx: () => { S('karma', -2); if (B.chance(0.5)) { S('hap', -2); return `Em uma hora, o vídeo estava em 40 grupos. Alguém da família respondeu com o desmentido e um emoji de mão na testa. ${B.g('O "tio do zap"', 'A "tia do zap"')}, agora, é você.`; } S('hap', 1); return 'Você encaminhou. A vizinha acreditou, contou pra feira inteira e agora o bairro todo está em polvorosa por sua causa. Ops.'; } },
    { t: 'Checar no Bobogle antes de mandar', fx: () => { S('int', 3); S('karma', 2); B.setFlag('ol_checador'); return ok(`O "doutor" era um vendedor de colchão magnético. Você postou o desmentido no grupo e virou ${B.g('o checador oficial', 'a checadora oficial')} da turma. Agora todo mundo te manda tudo antes de repassar.`); } },
    { t: 'Perguntar pra alguém mais novo', fx: () => { S('hap', 1); return 'Você recebeu uma explicação de 15 minutos sobre "fontes confiáveis", com prints e setinhas. Não leu tudo, mas também não encaminhou.'; } }
  ]
});

ev({
  id: 'ol_admin_grupo', min: 62, max: 100, p: 0.035,
  icon: '👑', title: 'Administração',
  fx: () => { S('hap', 3); return `Você foi promovid${o()} a administrador${B.g('', 'a')} do grupo "Vizinhos da Rua ${B.pick(['das Flores', 'do Ipê', 'Sete', 'da Igreja'])}". No primeiro dia, removeu três pessoas sem querer e trocou a foto do grupo por uma foto do seu pé.`; }
});

ev({
  id: 'ol_figurinha', min: 60, max: 105, p: 0.04, cd: 6,
  icon: '😺', title: 'Figurinhas',
  fx: () => { S('hap', 3); return B.pick([
    'Você descobriu as figurinhas e mandou uma de gatinho mandando beijo no grupo do condomínio, no meio de uma briga sobre vazamento. A briga acabou. A paz mundial começa assim.',
    'Você criou uma figurinha com a sua cara fazendo joinha. Ela já circula em 200 grupos, e você virou meme no Brasil inteiro sem saber.',
    'Você mandou uma figurinha de "meus sentimentos" achando que era "parabéns". Pro aniversariante. Ele achou engraçado. Mais ou menos.'
  ]); }
});

ev({
  id: 'ol_corrente', min: 60, max: 110, p: 0.035, cd: 5,
  icon: '⛓️', dx: 'A corrente dos 7 anos de azar', title: 'Corrente',
  text: 'Corrente no ZapZap: "Esta mensagem deu 7 voltas no mundo. Repasse pra 10 pessoas em 1 hora ou terá 7 anos de azar. Uma senhora de Bobópolis não repassou e o bolo dela solou."',
  choices: [
    { t: 'Repassar, por via das dúvidas', fx: () => { S('hap', 2); return 'Você mandou pra 10 pessoas. Três te bloquearam, duas mandaram de volta e uma respondeu "Amém". Seu bolo não solou.'; } },
    { t: 'Quebrar a corrente com coragem', fx: () => { if (L(0.5)) { const v = P(50); B.money(v); return ok(`Você não repassou e, na mesma semana, achou ${R$(v)} no bolso de um casaco velho. Toma, corrente.`); } S('hap', -2); return 'Você não repassou e, no dia seguinte, bateu o dedinho na quina da mesa. Coincidência? Você já não sabe mais em que acreditar.'; } },
    { t: 'Responder "Amém" e seguir a vida', fx: () => { S('hap', 1); return 'O equilíbrio perfeito: você não repassou, mas também não desafiou o universo.'; } }
  ]
});

ev({
  id: 'ol_letra_gigante', min: 65, max: 110, p: 0.035,
  icon: '🔠', title: 'Letra gigante',
  fx: () => { S('hap', 2); return 'Aumentaram a fonte do seu celular no máximo. Agora o "bom" ocupa a tela inteira e você precisa rolar o dedo pra chegar no "dia". Mas dá pra ler sem óculos!'; }
});

ev({
  id: 'ol_pix', min: 62, max: 95, p: 0.035,
  icon: '💠', title: 'Pix por piscada',
  text: 'O Pix mudou de novo: agora confirma com uma piscada. A feira, o bingo e até o pipoqueiro da praça só aceitam assim. Chegou a hora de aprender.',
  choices: [
    { t: () => (netos(10, 60).length ? 'Pedir aula pros netos' : 'Pedir aula pra alguém mais novo'), fx: () => { S('int', 2); const n = neto(10, 60); if (n) B.bond(n, 4); if (L(0.75)) { B.setFlag('ol_pix'); S('hap', 4); return ok('Em uma tarde você aprendeu a piscar na hora certa e a conferir o nome antes. O pipoqueiro já te chama de "cliente digital".'); } const v = P(80); B.money(-v); return `Entrou um cisco no seu olho e foram ${R$(v)} pra pessoa errada: uma moça de Manaus. Ela não devolveu, mas mandou uma foto linda do Rio Negro.`; } },
    { t: () => `Treinar sozinh${o()} com valores pequenos`, fx: () => { if (esperto()) { S('int', 3); B.setFlag('ol_pix'); return ok(`Você piscou um real pra si mesm${o()} trinta vezes até pegar o jeito. O banco achou suspeito, mas você aprendeu.`); } B.money(-P(30)); return 'Você piscou de nervoso e pagou o mesmo pastel quatro vezes. O pasteleiro devolveu três. Gente boa.'; } },
    { t: 'Resistir: "só pago com QR code"', fx: () => { S('hap', 2); return 'Você agora anda de celular na mão, procurando um quadradinho para apontar. O pipoqueiro desenhou um só para você. Os dois resmungam. Vocês se entendem.'; } }
  ]
});

ev({
  id: 'ol_filtro', min: 62, max: 100, p: 0.03,
  icon: '🐶', title: 'Filtros',
  fx: () => { S('hap', 3); return 'Você descobriu os filtros do Bobogram e mandou uma foto com orelhas de cachorrinho pro seu médico, pro padre e pro grupo da firma. Ninguém comentou, mas todo mundo salvou.'; }
});

ev({
  id: 'ol_telemarketing', min: 62, max: 110, p: 0.035, cd: 6,
  setup: () => ({ n: B.pick(['Kellen', 'Jéssica', 'Wellington', 'Thayná', 'Kauã']) }),
  icon: '☎️', title: 'Telemarketing',
  fx: (G, c) => { S('hap', 2); return `Você recebeu 63 ligações de telemarketing este ano. Fez amizade com três atendentes, e ${c.n} vai vir no seu aniversário.`; }
});

// ======================================================================
// SAÚDE (COM HUMOR)
// ======================================================================
ev({
  id: 'ol_caixinha', min: 62, max: 110, p: 0.04, cd: 6,
  setup: G => ({ n: B.rand(4, 7) + G.dis.length, f: one(famAdulta()) }),
  icon: '💊', title: 'A caixinha de remédios',
  text: (G, c) => `Você agora toma ${c.n} remédios por dia. A farmácia te deu uma caixinha com os dias da semana, e você encarou aquilo feito um cubo mágico.`,
  choices: [
    { t: 'Organizar com rigor militar', fx: () => { S('hea', 4); const n = tratar(); return ok(`Segunda a domingo, manhã, tarde e noite, tudo etiquetado. Até o médico ficou impressionado.${n ? ' E a sua pressão agradeceu.' : ''}`); } },
    { t: 'Criar um sistema próprio, com cores', fx: () => { if (L(0.6)) { S('hea', 2); tratar(); return 'Azul pra pressão, amarelo pro colesterol e verde pro "esse eu não sei pra que serve, mas tomo". Funciona. Ninguém mais entende.'; } S('hap', 1); return 'Você trocou terça por quinta a semana inteira. O calendário ficou confuso; você, não.'; } },
    { t: 'Pedir ajuda pra organizar', fx: (G, c) => { S('hea', 3); tratar(); if (c.f) { B.bond(c.f, 3); return ok(`${nm(c.f)} montou tudo com etiqueta, alarme no celular e planilha. O alarme toca seis vezes por dia com uma musiquinha que você já canta dormindo.`); } return ok('A farmacêutica, com pena, montou tudo com etiquetas coloridas. Agora você leva bolo pra ela toda semana.'); } }
  ]
});

ev({
  id: 'ol_consulta', min: 60, max: 110, p: 0.045, cd: 5,
  setup: () => { const g = gRand(); return { g, n: velho(g) }; },
  icon: '🩺', title: 'Sala de espera',
  text: 'Consulta marcada pras 8h. São 11h40 e você ainda está na sala de espera, já sabendo a vida inteira das quatro pessoas ao lado.',
  choices: [
    { t: 'Fazer amizade na sala de espera', fx: (G, c) => { novoAmigo(c.g, c.n, 60); S('hap', 5); return ok(`Quando chamaram seu nome, você já tinha trocado telefone com ${seu(c.g, c.n)}, combinado um café e descoberto que vocês foram ao mesmo baile há quarenta anos.`); } },
    { t: 'Reclamar na recepção', fx: () => { if (charme(0.4)) { S('hap', 3); return ok('Você reclamou com tanta eloquência que a sala inteira aplaudiu. Te atenderam em 10 minutos. Os outros continuam lá.'); } S('hap', -2); return 'A recepcionista sorriu, anotou e disse: "O doutor já vai chamar." Ela diz isso desde sempre.'; } },
    { t: 'Tirar um cochilo na cadeira', fx: () => { if (B.chance(0.5)) { S('hea', 2); return `Você dormiu, sonhou com a juventude e acordou com o médico te chamando pela terceira vez. Descansad${o()} e atendid${o()}!`; } S('hap', -2); return 'Você dormiu e perdeu a vez. Remarcaram pra daqui a quatro meses. Pelo menos o cochilo foi ótimo.'; } },
    { t: () => `Pagar uma consulta particular (${R$(P(400))})`, cond: () => B.cash() >= P(400), fx: () => { B.money(-P(400)); S('hea', 3); return 'Atendid' + o() + ' em 15 minutos por um médico que olhou nos seus olhos e pediu 12 exames. Você saiu se sentindo ' + B.g('rico e preocupado', 'rica e preocupada') + '.'; } }
  ]
});

ev({
  id: 'ol_feijoada_pressao', min: 60, max: 110, p: 0.05, cd: 4,
  cond: () => B.hasDisease('hipertensao'),
  icon: '🍲', title: 'Feijoada x pressão alta',
  text: 'Feijoada de aniversário na casa da família. Você tem pressão alta. A feijoada tem paio, costelinha, linguiça e um torresmo que olha pra você.',
  choices: [
    { t: 'Comer só um pouquinho', fx: () => { S('hea', 1); S('hap', -2); return 'Você comeu uma concha, com dignidade, e passou a tarde olhando o torresmo dos outros como quem olha um amor perdido.'; } },
    { t: 'Comer tudo e tomar o remédio dobrado', fx: () => { S('hap', 5); S('hea', -6); return ruim('Três pratos e dois comprimidos. Quando o médico soube, tirou os óculos e massageou a testa por um minuto inteiro.'); } },
    { t: 'Levar o próprio prato sem sal', fx: () => { S('hea', 3); S('hap', -1); return ok('Você levou arroz integral e frango grelhado. A família fez piada a tarde inteira, mas a sua pressão saiu de lá melhor que a de todo mundo.'); } }
  ]
});

ev({
  id: 'ol_medico_jovem', min: 62, max: 110, p: 0.035,
  setup: () => ({ g: gRand() }),
  icon: '👶', title: 'Consulta com a juventude',
  fx: (G, c) => { S('hap', 2); return `${gg(c.g, 'O médico', 'A médica')} que te atendeu tinha cara de 15 anos. Você perguntou se a mãe ${gg(c.g, 'dele', 'dela')} sabia que ${gg(c.g, 'ele', 'ela')} estava ali. ${gg(c.g, 'Ele', 'Ela')} riu, pediu exames e acertou o diagnóstico. A juventude está de parabéns.`; }
});

ev({
  id: 'ol_nome_errado', min: 66, max: 110, p: 0.04, cd: 5,
  cond: () => B.npcs(['neto', 'filho']).length > 0,
  setup: () => {
    const n = one(B.npcs(['neto', 'filho'])); if (!n) return null;
    const pool = [...new Set(B.npcs(['filho', 'irmao', 'pet', 'neto']).filter(p => p !== n).map(nm))].filter(x => x !== nm(n));
    while (pool.length < 3) pool.push(B.pick(['Bolinha', 'Zezinho', 'Tonico', 'Lili', 'Pipoca']));
    const [a, b, c] = B.shuffle(pool);
    return { n, a, b, c };
  },
  icon: '🧠', title: 'Qual é mesmo o seu nome?',
  fx: (G, c) => { B.bond(c.n, 1); return `Você chamou ${B.gp(c.n, c.n.rel === 'neto' ? 'seu neto' : 'seu filho', c.n.rel === 'neto' ? 'sua neta' : 'sua filha')} de ${c.a}, de ${c.b}, de ${c.c} e, finalmente, de ${nm(c.n)}. Comemorou o acerto como gol de final.`; }
});

ev({
  id: 'ol_senha', min: 62, max: 110, p: 0.035, cd: 7,
  icon: '🔐', title: 'Cartão bloqueado',
  text: () => `Você errou a senha do banco três vezes e o cartão bloqueou. De novo. A senha era "fácil de lembrar", segundo você mesm${o()} há dois meses.`,
  choices: [
    { t: 'Anotar a senha num papelzinho na carteira', fx: () => { if (L(0.75)) { S('hap', 1); return 'Funciona perfeitamente. Agora você só precisa lembrar onde deixou a carteira.'; } const v = P(1500); B.money(-v); S('hap', -5); return ruim(`Um dia você perdeu a carteira, com o cartão e a senha juntinhos, como um kit pronto pro ladrão. Foram ${R$(v)} até bloquear tudo.`); } },
    { t: 'Usar o ano em que o Brasil ganhou a Copa', fx: () => { S('hap', 2); return 'Você nunca mais esqueceu. Metade do país também sabe essa senha, mas isso é detalhe.'; } },
    { t: 'Criar uma rima pra decorar', fx: () => { S('int', 2); return ok('"Quatro, sete, nove e um, sem senha não pago nenhum." Funciona. Você só precisa parar de recitar em voz alta no caixa eletrônico.'); } }
  ]
});

ev({
  id: 'ol_feijao_fogo', min: 65, max: 110, p: 0.03,
  icon: '🔥', title: 'O feijão!',
  fx: () => 'Você esqueceu o feijão no fogo e só lembrou quando o vizinho do quinto andar bateu na porta segurando uma mangueira. A panela foi aposentada com honras.'
});

ev({
  id: 'ol_joelho_chuva', min: 64, max: 110, p: 0.035,
  icon: '🌧️', title: 'Joelho meteorologista',
  fx: () => { S('hap', 2); return 'Seu joelho agora prevê chuva com três horas de antecedência e 90% de acerto. A vizinhança consulta você antes de estender a roupa.'; }
});

ev({
  id: 'ol_cochilo', min: 63, max: 110, p: 0.04, cd: 6,
  icon: '😴', title: 'Só descansando a vista',
  fx: () => { S('hea', 1); return B.pick([
    'Você cochilou no sofá às 19h com a TV ligada. Quando tentaram desligar, você acordou gritando: "Tô assistindo!". Não estava.',
    'Você cochilou na missa, no aniversário de um parente e na reunião de condomínio. Recorde pessoal de cochilos sentad' + o() + '.',
    'Você tirou um cochilo de "15 minutinhos" depois do almoço, acordou três horas depois achando que era o dia seguinte e tomou café da manhã às 17h.'
  ]); }
});

ev({
  id: 'ol_aparelho_pressao', min: 62, max: 105, p: 0.035,
  icon: '🩸', title: 'Medidor de pressão',
  fx: () => { S('hap', 2); return 'Você comprou um aparelho de medir pressão e agora mede a pressão de todo mundo que entra na sua casa, inclusive do entregador. Ele estava com 12 por 8, você comemorou.'; }
});

ev({
  id: 'ol_bengala', min: 74, max: 105, p: 0.04,
  icon: '🦯', title: 'A bengala',
  text: 'A família se juntou e te deu uma bengala de presente. Você olhou pra ela com a desconfiança de quem recebe um boleto.',
  choices: [
    { t: 'Recusar por orgulho', fx: () => { if (L(0.6)) { S('hap', 2); return 'A bengala ficou atrás da porta e você segue firme. Por enquanto, o orgulho está ganhando do joelho.'; } S('hea', -3); return ruim('Você recusou, tropeçou no tapete da sala na mesma semana e, em silêncio, foi buscar a bengala atrás da porta.'); } },
    { t: () => `Trocar por uma bengala estilosa (${R$(P(400))})`, cond: () => B.cash() >= P(400), fx: () => { B.money(-P(400)); S('hap', 5); S('hea', 2); return ok(`Você trocou por uma bengala com ${B.pick(['cabo de cabeça de águia', 'luz de LED', 'buzina de bicicleta', 'porta-balinha embutido'])}. Virou item de moda no bairro.`); } },
    { t: 'Usar como acessório de dança', fx: () => { B.skill('danca', 3); S('hap', 5); S('hea', 1); return ok('No baile, você girou a bengala como astro de musical antigo. A turma da hidroginástica já quer aula.'); } }
  ]
});

ev({
  id: 'ol_aparelho_auditivo', min: 70, max: 110, p: 0.04,
  icon: '🦻', dx: 'O aparelho auditivo', title: 'O QUÊ?',
  text: '"O quê?" virou a sua palavra mais usada. A família já fala com você no volume de narração de futebol.',
  choices: [
    { t: () => `Comprar um aparelho auditivo (${R$(P(5000))})`, cond: () => B.cash() >= P(5000), fx: () => { B.money(-P(5000)); S('hap', 8); return ok('Você voltou a ouvir os passarinhos, a chuva no telhado e todas as fofocas que a família contava na sua frente achando que você não ouvia. Material pra um ano inteiro.'); } },
    { t: 'Pedir pelo SUS e esperar', fx: () => { if (B.chance(0.5)) { S('hap', 5); return ok('Depois de oito meses de fila, chegou o aparelho. Você ouviu o próprio "finalmente!" e levou um susto com a sua voz.'); } return 'A fila ainda está andando. Enquanto isso, você responde "é mesmo?" pra tudo, e tem funcionado.'; } },
    { t: 'Ouvir só o que convém', fx: () => { S('hap', 3); if (B.trait('malandro')) S('hap', 2); return 'Pedido pra lavar a louça? Não ouviu. "Tem bolo na cozinha"? Ouviu do outro lado da casa. Audição seletiva é um superpoder.'; } }
  ]
});

ev({
  id: 'ol_doce_proibido', min: 62, max: 110, p: 0.04, cd: 6,
  setup: () => ({ f: one(famAdulta()) }),
  icon: '🍮', title: 'O pudim proibido',
  text: 'O médico foi claro: nada de açúcar. Mas tem pudim na geladeira, e ele está te chamando pelo nome.',
  choices: [
    { t: 'Obedecer ao médico', fx: () => { S('hea', 3); S('hap', -3); return 'Você passou pelo pudim todo dia como quem passa pela casa de um ex. Os exames melhoraram. O coração, nem tanto.'; } },
    { t: 'Esconder doce no armário de remédios', fx: (G, c) => { if (L(0.5)) { S('hap', 5); S('hea', -2); return 'Ninguém nunca olha o armário de remédios. Você tem um estoque de paçoca do lado do anti-inflamatório. Crime perfeito.'; } S('hap', -2); S('hea', -1); return `${c.f ? nm(c.f) : 'A diarista'} achou a paçoca atrás do remédio de pressão. Teve reunião de família e sermão.`; } },
    { t: 'Negociar: "só no domingo"', fx: () => { S('hea', 1); S('hap', 2); return ok('Acordo fechado: um pedacinho de pudim por semana. Você espera o domingo como criança espera o Natal.'); } }
  ]
});

const SG_MAR = saga('maratona');
ev({
  id: 'ol_maratona_1', min: 76, max: 88, p: 0.03,
  cond: G => G.me.hea >= 50,
  icon: '👟', title: 'O médico disse "caminhe"',
  text: 'O médico disse "caminhe um pouco". Você ouviu "corra uma maratona". A Maratona de Bobópolis abre inscrições em seis meses.',
  choices: [
    { t: 'Se inscrever e treinar todo dia', fx: () => { SG_MAR.go(2); S('hea', 6); return ok('Você comprou um tênis que acende, um cronômetro e uma pochete com banana. O bairro inteiro já te viu passar trotando às 6h.'); } },
    { t: 'Treinar devagar, só caminhando', fx: () => { SG_MAR.go(1); S('hea', 4); return 'Caminhada todo dia, sem pressa. Você não corre, mas também não para. Os pombos da praça já te conhecem.'; } },
    { t: 'Desistir e torcer da calçada', fx: () => { S('hap', 2); return 'Seu esporte agora é torcer. Você comprou um apito e uma cadeira de praia.'; } }
  ]
});
ev({
  id: 'ol_maratona_2', min: 60, max: 120, p: 0.6,
  cond: G => SG_MAR.ready(G),
  setup: () => { SG_MAR.end(); return { tr: SG_MAR.v() || 1 }; },
  icon: '🏅', title: 'Dia de maratona',
  text: () => `Chegou o dia da maratona! 42 quilômetros pela frente, uma banana na pochete e ${B.kids().length || netos().length ? 'a família' : 'a turma do bairro'} com um cartaz: "VAI, ${Vovo().toUpperCase()}!"`,
  choices: [
    { t: 'Correr tudo, nem que seja engatinhando', fx: (G, c) => {
      const ch = 0.25 + c.tr * 0.15 + (G.me.hea - 50) / 150 + (B.trait('atleta') ? 0.15 : 0);
      if (L(ch)) {
        S('hap', 15); B.fame(3); B.followers(B.rand(2000, 15000));
        B.memory(`Completou uma maratona aos ${B.age()} anos`, '🏅');
        if (B.age() >= 90) { B.setFlag('worldRecord'); return ok(`Você cruzou a linha de chegada em 7 horas e 12 minutos, de braços erguidos. Recorde mundial da categoria 90+! O repórter perguntou o segredo: "Banana e teimosia".`); }
        return ok('Você cruzou a linha de chegada em 7 horas e 12 minutos, de braços erguidos. O locutor gritou seu nome, ' + (B.kids().length || netos().length ? 'a família' : 'a turma do bairro') + ' chorou e um repórter perguntou o segredo: "Banana e teimosia".');
      }
      S('hea', -4); S('hap', 4);
      return 'No km 19 você parou pra comer pastel, no 21 sentou pra conversar com uma senhora e no 23 aceitou carona da ambulância, "só pra descansar". Cruzou a linha andando. Medalha de participação, com orgulho.';
    } },
    { t: 'Fazer só os 5 km da corrida da família', fx: () => { S('hea', 3); S('hap', 8); return ok('Você fez os 5 km de mãos dadas com quem estava por perto. Medalha no peito e foto pro porta-retrato.'); } },
    { t: 'Distribuir água pros corredores', fx: () => { S('karma', 4); S('hap', 5); return ok('Você passou o dia no posto de hidratação, gritando incentivos e dicas não solicitadas. Três corredores disseram que só terminaram por sua causa.'); } }
  ]
});

ev({
  id: 'ol_paraquedas', min: 80, max: 100, p: 0.02,
  cond: G => G.me.hea >= 45,
  icon: '🪂', dx: 'O salto de paraquedas', title: 'O que falta fazer?',
  text: 'Na festa de família, alguém perguntou: "O que falta você fazer na vida?". Você respondeu: "Pular de paraquedas". Um sobrinho achou um instrutor que topa.',
  choices: [
    { t: () => (B.cash() >= P(1500) ? `Pular! Salto duplo com instrutor (${R$(P(1500))})` : 'Pular! A família fez uma vaquinha'), sub: 'emoção máxima', fx: () => {
      if (B.cash() >= P(1500)) B.money(-P(1500)); B.setFlag('skydive');
      if (B.chance(0.015)) { B.die(`emoção demais num salto de paraquedas aos ${B.age()} anos`); return ruim('Você saltou gritando de alegria, viu a cidade inteira lá de cima e sorriu como nunca. O coração, emocionado demais, decidiu que aquela era a despedida perfeita.'); }
      S('hap', 20); B.memory(`Pulou de paraquedas aos ${B.age()} anos`, '🪂');
      return ok(`Você saltou de 3 mil metros gritando "EU AINDA ESTOU VIV${o().toUpperCase()}!". A dentadura ficou no lugar graças a uma fita adesiva estratégica. Melhor dia da década.`);
    } },
    { t: () => `Fazer o simulador do shopping (${R$(P(200))})`, cond: () => B.cash() >= P(200), fx: () => { B.money(-P(200)); S('hap', 6); return 'Você flutuou num túnel de vento, com as bochechas balançando. Não é a mesma coisa, mas o vídeo ficou épico.'; } },
    { t: 'Deixar pra próxima encarnação', fx: () => { S('hap', 1); return 'Você decidiu que seu esporte radical vai continuar sendo comer feijoada às 22h.'; } }
  ]
});

// ======================================================================
// LAZER: BINGO, BAILE, EXCURSÕES, NOVELA, PLANTAS
// ======================================================================
// bingo divide o "tema" com o rz_bingo (raiz.js): nunca os dois no mesmo ano
B.evCap(ev({
  id: 'ol_bingo', min: 60, max: 105, p: 0.045, cd: 3,
  icon: '🎱', title: 'Noite de bingo',
  text: 'Noite de bingo no salão da paróquia! Prêmios: um liquidificador, uma cesta de café da manhã e o grande prêmio, um carneiro (vivo).',
  choices: [
    { t: 'Jogar uma cartela só, com calma', fx: () => { if (L(0.2)) { S('hap', 6); return ok('Você completou a cartela no último número e ganhou a cesta de café da manhã. Gritou "BINGO!" tão alto que o padre derrubou as bolinhas.'); } S('hap', -1); const n = B.rand(2, 75); return `Faltou um número. UM. O ${n}. Você vai pensar no ${n} por semanas.`; } },
    { t: 'Jogar seis cartelas ao mesmo tempo', fx: () => { if (esperto(-0.2)) { if (B.chance(0.5) && !B.npcs('pet').some(p => p.species === 'Carneiro')) { B.addPet({ species: 'Carneiro', name: 'Bingo', icon: '🐑', maxAge: 12, age: 1 }); S('hap', 8); return ok('BINGO! Você ganhou o grande prêmio: o carneiro. Deu o nome de Bingo. Ele mora no quintal e come as suas plantas.'); } const v = P(800); B.money(v); S('hap', 6); return ok(`BINGO duplo! Você levou o liquidificador e ${R$(v)} da rodada extra. A mesa do lado pediu pra ver seus óculos.`); } S('hap', -2); return 'Com seis cartelas, você se perdeu no B-12, marcou o número errado e gritou "BINGO!" sem ter. Vaias carinhosas da plateia.'; } },
    { t: () => `Ser ${B.g('o cantador', 'a cantadora')} das pedras`, fx: () => { if (charme(0.5)) { S('hap', 6); return ok(`Você cantou as pedras com rima: "Dois patinhos na lagoa, 22!". Foi convidad${o()} pra todos os bingos da cidade.`); } S('hap', 2); return 'Você leu 69 como 96 três vezes e quase começou uma briga. Mas foi divertido.'; } }
  ]
}), { tema: 'bingo', tcd: 8 });

const SG_BR = saga('rivalbingo');
const rivBingo = () => seu(SG_BR.get('g'), SG_BR.get('n') || 'Zuleide');
const elR = (m, f) => gg(SG_BR.get('g'), m, f);
ev({
  id: 'ol_rivalbingo_1', min: 62, max: 95, p: 0.03,
  setup: () => { const g = gRand(); return { g, n: velho(g) }; },
  icon: '🕵️', dx: 'A pessoa que sempre ganha no bingo', title: 'Ganha toda semana',
  text: (G, c) => `${seu(c.g, c.n)} ganha TODA semana no bingo da paróquia. Toda. Semana. Você começou a desconfiar.`,
  choices: [
    { t: 'Investigar discretamente', fx: (G, c) => { SG_BR.go('inv'); SG_BR.put('g', c.g); SG_BR.put('n', c.n); S('hap', 3); return `Você sentou atrás, de óculos escuros, com um jornal com dois furinhos. Descobriu que ${gg(c.g, 'ele', 'ela')} joga com 14 cartelas e uma lupa. Não é trapaça, é dedicação.`; } },
    { t: 'Acusar em voz alta: "MARMELADA!"', fx: (G, c) => { SG_BR.go('briga'); SG_BR.put('g', c.g); SG_BR.put('n', c.n); S('hap', 2); return `O salão ficou em silêncio. ${seu(c.g, c.n)} se levantou, ajeitou os óculos e disse: "No Grande Bingo de Natal a gente resolve isso." Está declarada a guerra.`; } },
    { t: () => 'Pedir pra te ensinar o segredo', fx: (G, c) => { SG_BR.go('amigo'); SG_BR.put('g', c.g); SG_BR.put('n', c.n); S('hap', 4); return ok(`${seu(c.g, c.n)} riu e confessou: "Sento perto do ventilador, que as bolinhas vêm mais fresquinhas." Vocês viraram dupla.`); } }
  ]
});
ev({
  id: 'ol_rivalbingo_2', min: 60, max: 120, p: 0.55,
  cond: G => SG_BR.ready(G),
  setup: () => { const v = SG_BR.v(); SG_BR.end(); return { v }; },
  icon: '🎄', title: 'O Grande Bingo de Natal',
  text: (G, c) => c.v === 'briga'
    ? `Grande Bingo de Natal. Você e ${rivBingo()} frente a frente, dez cartelas cada, sem piscar. O padre pediu calma antes de girar o globo.`
    : c.v === 'amigo'
      ? `Grande Bingo de Natal. Você e ${rivBingo()} montaram uma estratégia em dupla: um marca, o outro grita.`
      : `Grande Bingo de Natal. Você aplicou tudo o que aprendeu espionando ${rivBingo()}: 14 cartelas, lupa e lugar perto do ventilador.`,
  choices: [
    { t: 'Jogar pra ganhar', fx: (G, c) => { if (L(0.4 + (c.v === 'inv' ? 0.15 : 0) + (c.v === 'amigo' ? 0.1 : 0))) { const v = P(3000); B.money(v); S('hap', 10); return ok(`BINGO! Você levou o grande prêmio: ${R$(v)} e um peru congelado. ${rivBingo()} te cumprimentou com respeito, de ${elR('campeão', 'campeã')} pra ${B.g('campeão', 'campeã')}.`); } S('hap', -3); return `${rivBingo()} gritou "BINGO!" dois números antes de você. De novo. Você aplaudiu, com classe. Por dentro, nem tanto.`; } },
    { t: 'Propor dividir o prêmio, ganhe quem ganhar', fx: () => { const v = P(1500); B.money(v); S('karma', 4); S('hap', 5); novoAmigo(SG_BR.get('g'), SG_BR.get('n') || 'Zuleide', 70); return ok(`Pacto feito. ${rivBingo()} ganhou, dividiu ${R$(v)} com você e ainda te chamou pra um café. Rivalidade encerrada, amizade inaugurada.`); } },
    { t: 'Desistir e ir pra mesa do bolo', fx: () => { S('hap', 3); return `Enquanto todo mundo gritava números, você comeu três fatias de bolo de fubá em paz. Quem ${B.g('é o vencedor', 'é a vencedora')} agora?`; } }
  ]
});

ev({
  id: 'ol_baile_flashback', min: 60, max: 95, p: 0.035, cd: 5,
  icon: '🪩', title: 'Baile Flashback',
  text: 'O clube vai fazer um "Baile Flashback" com as músicas da sua juventude. O DJ tem 22 anos e chama essas músicas de "vintage".',
  choices: [
    { t: 'Ir com a roupa da época', fx: () => { S('hap', 8); S('look', 1); return ok('Você tirou do armário a roupa guardada havia décadas. Ainda serviu, com um alfinete estratégico. Seu look foi eleito o mais autêntico da noite.'); } },
    { t: 'Ensinar os passos pros jovens', fx: () => { B.skill('danca', 4); S('karma', 2); S('hap', 6); return ok('Você deu aula no meio da pista. Em meia hora, tinha 30 jovens dançando como nos velhos tempos e postando tudo.'); } },
    { t: 'Pedir pro DJ tocar "a sua música"', fx: () => { if (B.chance(0.5)) { S('hap', 10); return ok('O DJ tocou. Você fechou os olhos e, por três minutos, teve 20 anos de novo.'); } S('hap', 3); return 'O DJ nunca tinha ouvido falar. Tocou um remix eletrônico "inspirado". Você dançou mesmo assim, por educação.'; } }
  ]
});

ev({
  id: 'ol_hidro_macarena', min: 60, max: 95, p: 0.035, cd: 5,
  icon: '🏊', title: 'Hidroginástica',
  fx: () => { S('hea', 2); S('hap', 2); return B.pick([
    'Na hidroginástica, o professor puxou a coreografia da "Bobocarena" e a turma inteira errou o lado. Uma senhora perdeu a touca, outra perdeu a dentadura. Ninguém perdeu a alegria.',
    'Você venceu a disputa anual de "quem fica mais tempo boiando" da hidroginástica. O prêmio foi um macarrão de piscina novinho, cor-de-rosa.',
    'A turma da hidroginástica fez vaquinha pra comprar um bolo pro professor. Ele chorou. A aula daquele dia foi só bolo.'
  ]); }
});

ev({
  id: 'ol_aparecida', min: 60, max: 95, p: 0.03,
  icon: '⛪', title: 'Excursão pra Aparecida',
  text: 'Excursão de ônibus pro Santuário de Aparecida! Saída às 3h40, com parada pra pastel e uma tia que começou a rezar o terço no primeiro quilômetro.',
  choices: [
    { t: () => `Ir pagar uma promessa (${R$(P(600))})`, cond: () => B.cash() >= P(600), fx: () => { B.money(-P(600)); S('karma', 4); S('hap', 8); B.incFlag('trips'); return ok('Você subiu a passarela da fé devagarinho, pagou sua promessa e acendeu uma vela pra cada pessoa da família. Voltou leve como pena.'); } },
    { t: () => `Ir e comprar lembrancinha pra todo mundo (${R$(P(900))})`, cond: () => B.cash() >= P(900), fx: () => { B.money(-P(900)); B.npcs(['filho', 'neto', 'irmao']).forEach(p => B.bond(p, 3)); S('hap', 6); B.incFlag('trips'); return ok('Você voltou com 14 terços, 9 chaveiros, uma santinha que brilha no escuro e um galão de água benta pro vizinho. Ninguém ficou sem.'); } },
    { t: 'Mandar seus pedidos pela vizinha que vai', fx: () => { S('hap', 3); S('karma', 1); return 'Você mandou um bilhete com seus pedidos. A vizinha voltou com uma fitinha pra você e jurou que entregou "direto no altar".'; } },
    { t: 'Ficar: "promessa a gente paga de casa"', fx: () => { S('hap', -1); return 'Você rezou em casa mesmo. A excursão voltou com fotos, histórias e um ônibus que quebrou no meio da estrada.'; } }
  ]
});

ev({
  id: 'ol_gramado', min: 60, max: 92, p: 0.03,
  cond: G => !snN(G, 'exc') && G.country === 'BR', // quem já viaja com a turma da praça (excursão do menu Melhor idade) não recebe outro convite de excursão avulso
  icon: '🫕', title: 'Excursão pra Gramado',
  text: 'Excursão pra Gramado: fondue, chocolate, frio de bater o queixo e um guia que conta a mesma piada em todas as paradas.',
  choices: [
    { t: () => `Ir e comer fondue até passar mal (${R$(P(3000))})`, cond: () => B.cash() >= P(3000), fx: () => { B.money(-P(3000)); B.incFlag('trips'); S('hap', 10); if (B.chance(0.3)) S('hea', -2); return ok(`Fondue de queijo, de carne, de chocolate e um de uma coisa que ninguém identificou. Você dormiu a volta inteira abraçad${o()} numa caixa de chocolate.`); } },
    { t: () => `Ir e tirar foto com todo Papai Noel da cidade (${R$(P(3000))})`, cond: () => B.cash() >= P(3000), fx: () => { B.money(-P(3000)); B.incFlag('trips'); S('hap', 8); return ok('Você tirou foto com 23 Papais Noéis diferentes e fez um álbum. Em uma delas, o Papai Noel era o seu vizinho de poltrona da excursão.'); } },
    { t: 'Ir à festa de inverno da paróquia, o "Gramado do bairro"', fx: () => { S('hap', 5); return ok('Quentão, pinhão e um Papai Noel de bermuda. Não é Gramado, mas o fondue feito na panela de pressão estava ótimo.'); } },
    { t: 'Ficar e comer chocolate de supermercado', fx: () => { S('hap', 2); return 'Você ficou no calor, comeu chocolate de supermercado e viu as fotos da excursão. É quase a mesma coisa. Não é.'; } }
  ]
});

ev({
  id: 'ol_onibus_queijo', min: 60, max: 95, p: 0.03,
  icon: '🧀', title: 'Parada pro lanche',
  fx: () => { S('hap', 3); return 'Na volta de uma excursão, o ônibus parou em sete restaurantes de beira de estrada. Você comprou queijo em todos. A geladeira agora é uma queijaria.'; }
});

ev({
  id: 'ol_novela_final', min: 60, max: 110, p: 0.04, cd: 5,
  setup: () => ({ v: P(50) }),
  icon: '📺', title: 'Último capítulo',
  text: 'Último capítulo da novela das nove! Depois de 180 capítulos, finalmente vão revelar quem empurrou a mocinha do penhasco.',
  choices: [
    { t: 'Reunir a família e proibir conversa', fx: () => { S('hap', 6); B.kids().forEach(k => B.bond(k, 2)); return ok('Você distribuiu pipoca, recolheu os celulares e ameaçou quem abrisse a boca. Silêncio absoluto. Foi lindo. Era a cunhada. Você sabia!'); } },
    { t: 'Apostar com a vizinha quem é o culpado', fx: (G, c) => { if (L(0.45)) { B.money(c.v); S('hap', 5); return ok(`Você apostou no mordomo. ERA O MORDOMO! A vizinha pagou ${R$(c.v)} resmungando "roteiro previsível".`); } B.money(-c.v); S('hap', -2); return `Você apostou no mordomo. Era a avó da mocinha. Perdeu ${R$(c.v)} e a fé nos roteiristas.`; } },
    { t: 'Ler o spoiler na internet antes', fx: () => { S('hap', -2); return `Você leu o spoiler às 15h e passou o dia se segurando. Às 21h, contou pra sala inteira no primeiro minuto. Foi ${B.g('expulso', 'expulsa')} do sofá.`; } }
  ]
});

ev({
  id: 'ol_orquidea', min: 60, max: 105, p: 0.035,
  icon: '🌸', title: 'A orquídea teimosa',
  text: 'Sua orquídea não dá flor há três anos. Recebe água, adubo e carinho. Nada. Parece birra.',
  choices: [
    { t: 'Conversar com ela todo dia', fx: () => { B.skill('jardinagem', 4); if (L(0.55)) { S('hap', 8); return ok('Depois de dois meses de conversa sobre novela e política, ela floresceu. Doze flores. Você acredita que foi pra você parar de falar.'); } S('hap', 3); return `Você contou a sua vida inteira pra orquídea. Ela não floresceu, mas você se sentiu ouvid${o()}.`; } },
    { t: 'Mudar de lugar até achar o ponto certo', fx: () => { B.skill('jardinagem', 2); if (B.chance(0.5)) { S('hap', 6); return ok('Na janela da cozinha, depois de 31 mudanças de lugar, ela abriu uma flor. Você deu festa.'); } return 'Você mudou a orquídea de lugar 40 vezes. Agora ela mora no banheiro e parece feliz. Flor, que é bom, nada.'; } },
    { t: () => `Comprar o adubo milagroso da TV (${R$(P(150))})`, cond: () => B.cash() >= P(150), fx: () => { B.money(-P(150)); S('hap', 3); return 'Chegou um pó azul com cheiro de piscina. A orquídea não floresceu, mas a samambaia do lado cresceu 40 centímetros.'; } }
  ]
});

ev({
  id: 'ol_passarinhos', min: 60, max: 110, p: 0.035,
  icon: '🐦', dx: 'Os passarinhos da janela', title: 'Visitas na janela',
  text: G => `Você pendurou um mamão ${B.sys.home && B.sys.home.predio && B.sys.home.predio(G) ? 'na grade da varanda' : 'na árvore do quintal'}. Agora tem sanhaço, bem-te-vi, sabiá e um beija-flor que se acha dono do lugar.`,
  choices: [
    { t: 'Dar nome pra todos', fx: () => { S('hap', 6); return ok('O bem-te-vi é o Juvenal, a sabiá é a Dona Cotinha e o beija-flor é o Delegado. Você narra as brigas deles como se fosse novela. A sabiá te acorda às 4h, mas é da família.'); } },
    { t: () => `Comprar binóculo e um guia de aves (${R$(P(400))})`, cond: () => B.cash() >= P(400), fx: () => { B.money(-P(400)); S('int', 3); S('hap', 5); return ok('Você já identificou 27 espécies e anota tudo num caderno. Um biólogo da universidade pediu pra ver as suas anotações.'); } },
    { t: 'Competir com o vizinho por passarinho', fx: () => { if (B.chance(0.5)) { S('hap', 5); return ok('Banana, alpiste e musiquinha de flauta. Os passarinhos do vizinho mudaram de endereço. Ele não fala com você desde então.'); } S('hap', -2); return 'O vizinho instalou um bebedouro de água com açúcar e roubou o seu beija-flor. A guerra está declarada.'; } }
  ]
});

ev({
  id: 'ol_cruzeiro', min: 62, max: 95, p: 0.03,
  icon: '🛳️', title: 'Cruzeiro da melhor idade',
  text: 'Uma agência ligou oferecendo um cruzeiro: sete dias de navio, bufê liberado, show de mágica e karaokê na piscina. "Melhor idade tem desconto!"',
  choices: [
    { t: () => `Embarcar no cruzeiro completo (${R$(P(9000))})`, cond: () => B.cash() >= P(9000), fx: () => {
      B.money(-P(9000)); B.incFlag('trips'); B.memory('Fez um cruzeiro de sete dias', '🛳️');
      if (!B.partner() && charme(0.3)) { const p = novoAmor(); S('hap', 15); return ok(`No baile de gala do navio, você conheceu ${nm(p)}. Dançaram até o navio atracar e desembarcaram de mãos dadas.`); }
      S('hap', 12);
      return ok(B.chance(0.5) ? 'Você venceu o karaokê da piscina cantando aquele sertanejo clássico que o navio inteiro sabia de cor. O capitão te deu uma medalha de plástico e um aperto de mão.' : 'Você enjoou nos dois primeiros dias e depois não saiu mais do bufê. Voltou três quilos mais pesad' + o() + ' e falando "buongiorno" pra todo mundo.');
    } },
    { t: () => `Fazer o minicruzeiro de 3 dias (${R$(P(3500))})`, cond: () => B.cash() >= P(3500), fx: () => { B.money(-P(3500)); B.incFlag('trips'); S('hap', 7); return ok(`Três dias${B.G.country === 'BR' ? ' até Búzios' : ', ida'} e de volta. Deu tempo de tomar sol, perder no bingo do navio e fazer amizade com um casal ${B.G.country === 'BR' ? 'de Juiz de Fora' : 'que discutia por causa do mapa'}.`); } },
    { t: 'Fazer um "cruzeiro" de barca até a ilha mais próxima', fx: () => { S('hap', 4); return ok('Quarenta minutos de barca, um pastel e vento no cabelo. Até hoje você chama aquilo de "meu cruzeiro".'); } },
    { t: 'Assistir a vídeos de cruzeiro no BoboTube', fx: () => { S('hap', 1); return `Você assistiu a quatro horas de vídeos de cruzeiro deitad${o()} na rede. Quase sentiu o enjoo.`; } }
  ]
});

ev({
  id: 'ol_viagem_sonhos', min: 65, max: 90, p: 0.03,
  setup: G => { const ja = [G.country].concat(((G.cd && G.cd.morou) || []).map(x => x.k)); // ninguém sonha a vida inteira em conhecer o país onde já morou
    const d = B.pick([['Paris', 'por Paris', 'pra Paris', 'a Torre Eiffel', 25000, 'FR'], ['Japão', 'pelo Japão', 'pro Japão', 'as cerejeiras do Japão', 35000, 'JP'], ['Egito', 'pelo Egito', 'pro Egito', 'as pirâmides do Egito', 30000], ['Roma', 'por Roma', 'pra Roma', 'o Coliseu', 25000, 'IT'], ['Peru', 'pelo Peru', 'pro Peru', 'Machu Picchu', 18000]].filter(x => !x[5] || !ja.includes(x[5]))); return { lugar: d[0], por: d[1], pra: d[2], vista: d[3], v: P(d[4]), n: neto(18, 45) }; },
  icon: '✈️', title: 'A viagem dos sonhos',
  text: (G, c) => `Você sempre sonhou em conhecer ${c.vista}. Foi uma vida inteira de "um dia eu vou". O dia pode ser agora.`,
  choices: [
    { t: (G, c) => `Ir agora (${R$(c.v)})`, cond: (G, c) => B.cash() >= c.v, fx: (G, c) => { B.money(-c.v); B.incFlag('trips'); S('hap', 18); B.memory(`Realizou a viagem dos sonhos: ${c.lugar}`, '✈️'); return ok(`Você viu ${c.vista} com os próprios olhos, chorou, tirou 900 fotos (metade com o dedo na frente) e mandou áudio pra família às 4h da manhã, no fuso errado.`); } },
    { t: (G, c) => `Ir e levar ${netoW(c.n)} (${R$(Math.round(c.v * 1.8))})`, cond: (G, c) => !!c.n && B.cash() >= Math.round(c.v * 1.8), fx: (G, c) => { B.money(-Math.round(c.v * 1.8)); B.incFlag('trips'); B.bond(c.n, 15); S('hap', 18); B.memory(`Viajou com ${B.gp(c.n, 'o neto', 'a neta')} ${nm(c.n)} ${c.pra}`, '✈️'); return ok(`${nm(c.n)} cuidou dos mapas, das fotos e do tradutor; você cuidou das histórias. Vocês voltaram com uma memória que nenhum dos dois vai esquecer.`); } },
    { t: 'Fazer um passeio virtual pelo BoboMaps', fx: (G, c) => { S('hap', 3); return `Você passeou ${c.por} pela tela do computador, de pijama, com pipoca e trilha sonora. Não é a mesma coisa, mas você mandou "cheguei!" no grupo da família.`; } },
    { t: 'Deixar pra quando der', fx: () => { S('hap', -2); return 'Você guardou o folheto na gaveta, do lado do certificado de garantia do liquidificador. Ainda dá tempo.'; } }
  ]
});

ev({
  id: 'ol_conselho_praca', min: 65, max: 105, p: 0.035,
  cond: G => !G.job,
  icon: '🪑', title: 'Conselho do Banco da Praça',
  fx: () => { S('hap', 4); return 'Você e mais três aposentados fundaram o Conselho do Banco da Praça. Vocês decidem tudo sobre o bairro: o trânsito, a escalação da Seleção e o casamento da filha do padeiro. Ninguém pede, mas vocês decidem.'; }
});

ev({
  id: 'ol_artesanato', min: 60, max: 100, p: 0.035,
  icon: '🧶', title: 'Hobby novo',
  text: 'Você precisa de um hobby. A vizinha jura que o crochê mudou a vida dela; o vizinho jura que foi a marcenaria.',
  choices: [
    { t: 'Crochê', fx: () => { S('hap', 6); B.skill('desenho', 2); return ok('Em três meses: 14 tapetes, 9 capas de botijão e um suéter pro cachorro do vizinho, que não aprovou. Todo Natal agora é crochê pra família inteira.'); } },
    { t: 'Marcenaria', fx: () => { B.skill('marcenaria', 6); S('hap', 5); return ok('Você fez um banquinho, uma prateleira torta e um porta-retrato em formato de peixe. A família finge que ama. Você ama de verdade.'); } },
    { t: 'Fazer as peças e vender na feira', fx: () => { if (B.chance(0.5)) { const v = P(1500); B.money(v); S('hap', 6); return ok(`Suas peças fizeram sucesso na feira de artesanato: ${R$(v)} no bolso. Uma turista levou dez. Você agora tem "clientela".`); } S('hap', 2); return 'Você vendeu uma peça só, pra sua própria vizinha, com desconto de amiga. Mas o estande ficou lindo.'; } }
  ]
});

ev({
  id: 'ol_coral', min: 60, max: 100, p: 0.035,
  icon: '🎶', title: 'Coral da terceira idade',
  text: 'O coral da terceira idade precisa de vozes. O maestro garante que "não precisa saber cantar, precisa ter fôlego e boa vontade".',
  choices: [
    { t: 'Entrar e disputar o solo', fx: () => { if (hab('canto', 0.35)) { B.skill('canto', 5); S('hap', 10); return ok('Você conquistou o solo da cantata de Natal. A plateia levantou. Sua família filmou de 14 ângulos diferentes.'); } B.skill('canto', 3); S('hap', 2); return 'Você tentou o agudo e um cachorro latiu lá fora. O maestro te colocou no fundo, "pra dar base".'; } },
    { t: 'Ficar no fundo, só dublando', fx: () => { S('hap', 4); return 'Você mexe a boca com convicção e ninguém nunca desconfiou. Está no coral há meses sem emitir um som.'; } },
    { t: () => `Cantar desafinad${o()} e com orgulho`, fx: () => { B.skill('canto', 2); S('hap', 6); return ok('Você canta alto, errado e feliz. O maestro desistiu de te corrigir e passou a te chamar de "a voz da emoção".'); } }
  ]
});

const SG_EST = saga('estudo');
ev({
  id: 'ol_estudo_1', min: 66, max: 82, p: 0.03,
  icon: '🎒', title: 'Faculdade depois dos 60',
  text: 'Você viu na TV uma senhora de 81 anos se formando em Direito e pensou: "Por que não eu?". A universidade aceita gente de qualquer idade, inclusive quem estudou com lousa e giz.',
  choices: [
    { t: 'Prestar vestibular de verdade', sub: 'acerte 2 de 3', fx: async () => {
      const r = B.mini && B.mini.quiz ? await B.mini.quiz({ title: `📝 Vestibular aos ${B.age()}`, sub: 'Acerte 2 de 3', n: 3, lvl: [1, 2] }) : { correct: B.rand(0, 3) };
      if ((r && r.correct) >= 2) { SG_EST.go('facul'); S('hap', 12); S('int', 3); B.memory(`Passou no vestibular aos ${B.age()} anos`, '🎓'); return ok('Você passou! Na lista de aprovados, seu nome ficou entre um Enzo e uma Valentina. Na primeira semana, você já era a pessoa mais popular da turma.'); }
      S('int', 1); S('hap', -2); return 'Não foi dessa vez. Mas você descobriu que sabe mais do que imaginava e já marcou de tentar de novo.';
    } },
    { t: 'Fazer os cursos da Universidade da Terceira Idade', cond: G => !snN(G, 'unati'), fx: () => { SG_EST.go('unati'); S('int', 3); S('hap', 6); return ok('História da Arte às terças, Filosofia às quintas e fofoca na cantina todo dia. Você comprou caderno novo e estojo com zíper.'); } },
    { t: 'Deixar a faculdade pros jovens', fx: () => { S('hap', 1); return 'Você decidiu que já estudou o bastante na escola da vida, onde, segundo você, a prova é todo dia.'; } }
  ]
});
ev({
  id: 'ol_estudo_2', min: 60, max: 120, p: 0.5,
  cond: G => SG_EST.ready(G, G.flags.ol_estudo_v === 'facul' ? 4 : 2),
  setup: () => { const v = SG_EST.v(); SG_EST.end(); return { v, tema: B.pick(['a influência da novela das nove na sociedade', 'a história do pão de queijo', 'o impacto do ZapZap na terceira idade', 'a evolução do forró']) }; },
  icon: '🎓', title: 'Formatura!',
  text: (G, c) => c.v === 'facul'
    ? `Depois de quatro anos de provas, trabalhos em grupo pelo ZapZap e um TCC sobre ${c.tema}, chegou o dia da sua formatura!`
    : 'Formatura dos cursos da Universidade da Terceira Idade! Teve beca, canudo e uma turma de 40 formandos com média de idade de 74 anos.',
  choices: [
    { t: () => `Fazer o discurso de ${B.g('orador', 'oradora')} da turma`, fx: (G, c) => { S('int', 3); S('hap', 15); B.memory(c.v === 'facul' ? `Formou-se na faculdade aos ${B.age()} anos` : `Formou-se na Universidade da Terceira Idade aos ${B.age()}`, '🎓'); return ok('Você começou com "Quando eu tinha a idade de vocês..." e terminou com a plateia de pé. Os colegas mais novos te chamam de "lenda".'); } },
    { t: 'Jogar o capelo mais alto que todo mundo', fx: (G, c) => { S('hap', 10); B.memory(`Formou-se aos ${B.age()} anos (e o capelo foi parar no telhado)`, '🎓'); if (B.age() > 85) S('hea', -1); return ok('Você jogou o capelo com tanta força que ele foi parar no telhado do auditório. Está lá até hoje, como monumento.'); } },
    { t: 'Já se matricular no próximo curso', fx: (G, c) => { S('int', 4); S('hap', 8); B.memory(`Formou-se aos ${B.age()} anos e já emendou outro curso`, '🎓'); return ok(`Você recebeu o diploma com uma mão e a ficha de matrícula do próximo curso com a outra. Ninguém segura ${B.g('esse aluno', 'essa aluna')}.`); } }
  ]
});

const SG_LIV = saga('livro');
ev({
  id: 'ol_memorias_1', min: 66, max: 100, p: 0.03,
  icon: '📓', title: 'Minhas memórias',
  text: 'Você decidiu escrever suas memórias. Comprou um caderno grosso, uma caneta boa e escreveu na primeira página: "Capítulo 1: Como Tudo Começou".',
  choices: [
    { t: 'Contar tudo, inclusive os podres', fx: () => { SG_LIV.go('verdade'); B.skill('escrita', 5); return `Você escreveu sobre a cola na prova, o namoro escondido e quem quebrou ${B.allNpcs('mae').length ? 'o vaso da sua mãe' : 'o vaso lá de casa'} (foi você). Está ficando ótimo. E perigoso.`; } },
    { t: 'Florear um pouquinho (muito)', fx: () => { SG_LIV.go('florear'); B.skill('escrita', 5); S('hap', 2); return 'No livro, você salvou uma criança de uma enchente, conheceu um presidente e quase foi pro espaço. Tecnicamente, nada disso aconteceu. Literariamente, tudo.'; } },
    { t: 'Escrever só pra família', fx: () => { SG_LIV.go('familia'); B.skill('escrita', 4); S('hap', 3); return ok('Cada capítulo tem uma receita, uma história e uma foto colada com fita. É pra ficar na família, passando de mão em mão.'); } }
  ]
});
ev({
  id: 'ol_memorias_2', min: 60, max: 120, p: 0.5,
  cond: G => SG_LIV.ready(G),
  setup: () => { const v = SG_LIV.v(); SG_LIV.end(); return { v }; },
  icon: '📖', title: 'O livro ficou pronto',
  text: (G, c) => c.v === 'verdade'
    ? 'Seu livro de memórias ficou pronto! A gráfica do bairro imprimiu 200 cópias. O problema: a família leu antes do lançamento e descobriu muita coisa.'
    : c.v === 'florear'
      ? 'Seu livro de memórias ficou pronto! Um jornalista leu e quer confirmar a história da onça. Você não lembra de ter escrito sobre uma onça.'
      : 'O caderno de memórias está pronto: 180 páginas de receitas, histórias e fotos. A família quer fazer uma noite de leitura.',
  choices: [
    { t: 'Fazer lançamento com noite de autógrafos', fx: (G, c) => { const v = P(2000); B.money(v); B.fame(2); S('hap', 12); B.memory(`Lançou um livro de memórias aos ${B.age()} anos`, '📖'); return ok(c.v === 'verdade' ? `Teve fila na biblioteca. Um parente chegou bravo por causa da história do vaso, mas comprou três exemplares. Vendas: ${R$(v)}.` : c.v === 'florear' ? `Você autografou 200 livros e confirmou a história da onça com tanta convicção que agora até você acredita. Vendas: ${R$(v)}.` : `Você leu o capítulo do pudim e a plateia inteira salivou. Venderam todos, até o seu. Rendeu ${R$(v)}.`); } },
    { t: 'Dar uma cópia pra cada pessoa da família', fx: () => { B.npcs(['filho', 'neto', 'irmao', 'conjuge', 'namorado', 'noivo']).forEach(p => B.bond(p, 6)); S('hap', 10); B.memory('Deu à família o livro das suas memórias', '📖'); return ok('Teve choro, risada e uma briga pra ver quem ficava com o original. O livro vai ser lido por gerações. Ou pelo menos todo Natal.'); } },
    { t: 'Guardar na gaveta pra lerem depois', fx: () => { S('hap', 4); return 'Você embrulhou o caderno e escreveu por cima: "Abrir só quando eu não estiver mais aqui. Ou se acabar a internet."'; } }
  ]
});

const SG_GAM = saga('gamer');
ev({
  id: 'ol_gamer_1', min: 65, max: 95, p: 0.025,
  setup: () => { const n = neto(10, 30); return { quem: n ? NetoW(n) : 'O vizinho adolescente', nick: `${B.g('VovôSniper', 'VovóSniper')}${B.rand(10, 99)}` }; },
  icon: '🕹️', dx: 'O joguinho do celular', title: 'Só pra passar o tempo',
  text: (G, c) => `${c.quem} instalou um jogo no seu computador "só pra você passar o tempo". Três semanas depois, você joga Bobocraft até as 2h da manhã e conversa pelo fone com um garoto da Coreia.`,
  choices: [
    { t: () => `Abrir uma live: "${Vovo()} Gamer"`, fx: () => { SG_GAM.go('live'); B.followers(B.rand(2000, 10000)); S('hap', 8); return ok('Você narra as partidas como jogo de futebol no rádio e xinga os inimigos de "safado". Os jovens enlouqueceram. Já são milhares de seguidores.'); } },
    { t: 'Entrar num clã de adolescentes', fx: () => { SG_GAM.go('cla'); S('hap', 6); return ok(`Seu clã tem 14 adolescentes e você. Você é ${B.g('o estrategista', 'a estrategista')}, ${B.g('o conselheiro', 'a conselheira')} e quem lembra todo mundo de beber água.`); } },
    { t: 'Jogar escondido de todo mundo', fx: (G, c) => { SG_GAM.go('escondido'); S('hap', 4); return `Oficialmente, você vai dormir às 22h. Extraoficialmente, você é "${c.nick}", temid${o()} em três continentes.`; } }
  ]
});
ev({
  id: 'ol_gamer_2', min: 60, max: 120, p: 0.5,
  cond: G => SG_GAM.ready(G),
  setup: () => { const v = SG_GAM.v(); SG_GAM.end(); return { v }; },
  icon: '🏆', title: 'Campeonato de Bobocraft',
  text: (G, c) => `O Campeonato Nacional de Bobocraft criou uma categoria nova: "Lendas 60+". ${c.v === 'live' ? 'Seus seguidores estão' : c.v === 'cla' ? 'Seu clã está' : 'Alguém da internet que descobriu sua identidade secreta está'} fazendo campanha pra você participar.`,
  choices: [
    { t: 'Competir pra ganhar', fx: () => { if (L(0.4 + ((B.me().int || 50) - 50) / 200)) { const v = P(20000); B.money(v); B.fame(5); B.followers(B.rand(10000, 50000)); S('hap', 15); B.memory(`Campe${B.g('ão', 'ã')} de Bobocraft na categoria Lendas 60+`, '🎮'); return ok(`Você venceu a final com uma jogada que os comentaristas chamaram de "sabedoria ancestral". Levou ${R$(v)} e disse no microfone: "Isso é pra quem achou que velho não aprende!"`); } B.followers(B.rand(1000, 5000)); S('hap', 4); return 'Você perdeu na semifinal pra um senhor de 91 anos de Natal. Trocaram telefone e agora jogam juntos toda quarta.'; } },
    { t: () => `Ser ${B.g('técnico', 'técnica')} de um time de jovens`, fx: () => { S('karma', 3); S('hap', 8); return ok('Você comandou o time do banco de reservas, gritando "MARCA ELE!" e distribuindo bolacha. Terceiro lugar e muito respeito.'); } },
    { t: 'Recusar: "jogo bom é jogado de pijama"', fx: () => { S('hap', 3); return 'Você recusou e continuou jogando de pijama, de pantufa e com chá do lado. Campeonato nenhum paga esse conforto.'; } }
  ]
});

ev({
  id: 'ol_meia_entrada', min: 62, max: 105, p: 0.035,
  icon: '🎬', title: 'Meia-entrada',
  fx: () => { S('hap', 3); return 'Você descobriu a meia-entrada de idoso e agora vai ao cinema toda semana, vê qualquer filme que estiver passando e comenta em voz alta. Assistiu a uma animação de dinossauros e a um documentário sobre fungos. Amou os dois.'; }
});

ev({
  id: 'ol_passe_livre', min: 65, max: 105, p: 0.035,
  icon: '🚌', title: 'Passe livre',
  fx: () => { S('hap', 3); return 'Com o passe livre de idoso, você agora anda de ônibus por esporte. Conhece todos os motoristas pelo nome e sabe o horário das linhas melhor que o aplicativo.'; }
});

ev({
  id: 'ol_voluntario', min: 62, max: 95, p: 0.035,
  icon: '📚', title: 'Voluntariado na biblioteca',
  text: 'A biblioteca do bairro procura voluntários pra ler histórias pras crianças no sábado de manhã.',
  choices: [
    { t: 'Ler com vozes e efeitos especiais', fx: () => { B.incFlag('volunteer'); B.skill('atuacao', 3); S('karma', 6); S('hap', 8); return ok('Você faz o lobo, a vovozinha e até o barulho da porta rangendo. As crianças fazem fila. Uma delas disse que você é "melhor que desenho animado".'); } },
    { t: 'Contar histórias da sua vida em vez dos livros', fx: () => { B.incFlag('volunteer'); S('karma', 4); S('hap', 6); return ok('As crianças ouviram, de boca aberta, sobre o tempo em que o telefone tinha fio e a TV tinha poucos canais. Acharam que era ficção científica.'); } },
    { t: 'Doar livros em vez de tempo', fx: () => { S('karma', 3); return 'Você doou duas caixas de livros, incluindo uma enciclopédia de 30 volumes que ainda acha que a internet é moda passageira.'; } }
  ]
});

ev({
  id: 'ol_pet_velhinho', min: 62, max: 100, p: 0.035,
  cond: () => !B.npcs('pet').length,
  icon: '🐕', dx: 'O bicho velhinho do abrigo', title: 'Um velhinho no abrigo',
  text: 'No abrigo de animais, um cachorro de 11 anos, meio surdo e de barba branca, te olhou como quem diz: "Nós dois, hein?"',
  choices: [
    { t: 'Adotar o velhinho', fx: () => { const p = B.addPet({ species: 'Cachorro', name: B.pick(['Seu Bigode', 'Coronel', 'Dom Pedro', 'Barão']), age: 11 }); B.incFlag('pets'); S('karma', 5); S('hap', 10); return ok(`Você e ${nm(p)} andam devagar, cochilam depois do almoço e reclamam do barulho. Companheiros perfeitos.`); } },
    { t: 'Adotar um papagaio que vive 50 anos', fx: () => { const p = B.addPet({ species: 'Papagaio', age: 2 }); B.incFlag('pets'); S('hap', 6); return `${nm(p)} já imita o seu espirro e o seu "ai, minha coluna". ${B.gp(p, 'Ele', 'Ela')} vai viver mais que todo mundo da casa, e sabe disso.`; } },
    { t: 'Adotar um gato independente', fx: () => { const p = B.addPet({ species: 'Gato', age: 3 }); B.incFlag('pets'); S('hap', 6); return ok(`${nm(p)} te ignora o dia inteiro e dorme no seu pé a noite inteira. É amor, à moda felina.`); } }
  ]
});

ev({
  id: 'ol_cnh', min: 70, max: 95, p: 0.04,
  cond: G => !!(G.licenses && G.licenses.carro),
  icon: '🚗', title: 'Renovar a carteira',
  text: 'Hora de renovar a carteira de motorista. O exame agora inclui teste de vista, de reflexo e, ao que parece, de paciência.',
  choices: [
    { t: 'Fazer o exame e provar que ainda manda bem', sub: 'teste de reflexo', fx: async () => {
      const r = B.mini && B.mini.timing ? await B.mini.timing({ title: '🚦 Teste de reflexo', sub: 'Pare o ponteiro na zona verde!', speed: 0.9 }) : B.rand(0, 2);
      if (r >= 1) { S('hap', 6); return ok(`Aprovad${o()}! O examinador disse que você tem reflexo de piloto. Você contou isso pra 38 pessoas.`); }
      S('hap', -4); return `Reprovad${o()} no teste de reflexo. Você jura que a luz acendeu antes da hora. Nova chance em 30 dias.`;
    } },
    { t: () => `Entregar a carteira e virar passageir${o()} oficial`, fx: G => { G.licenses.carro = false; S('hap', 3); return 'Você entregou a carteira com dignidade e agora tem motoristas particulares: a família, o ônibus e o Ubobo. Nunca mais procurou vaga.'; } },
    { t: 'Prometer dirigir só até a padaria', fx: () => { S('hap', 2); return 'Renovou, com a promessa de dirigir só até a padaria, a 30 km/h, na faixa da direita e com o pisca-alerta ligado. A cidade inteira já reconhece o seu carro.'; } }
  ]
});

// ======================================================================
// SABEDORIA QUE NINGUÉM PEDIU
// ======================================================================
ev({
  id: 'ol_sabedoria', min: 60, max: 110, p: 0.045, cd: 4,
  icon: '🦉', title: 'Conselho grátis',
  fx: () => { S('hap', 2); return B.pick([
    'Você deu um conselho não solicitado sobre casamento pra moça do caixa do mercado. Ela agradeceu e pediu pra você passar o cartão.',
    'Você explicou pro rapaz do posto como calibrar um pneu. Ele é borracheiro há 15 anos. Ouviu tudo com muita paciência.',
    'Você ensinou um jovem no ônibus que "dinheiro não aceita desaforo". Ele não entendeu, mas anotou.',
    'Você disse pro entregador que ele devia "estudar pra ser alguém". Ele é engenheiro e faz entrega no fim de semana. Vocês conversaram uma hora.',
    'Você ensinou o filho da vizinha a dar nó em gravata, a assobiar com os dedos e a nunca confiar em quem não come feijão.'
  ]); }
});

ev({
  id: 'ol_conselho_jovem', min: 60, max: 100, p: 0.035, cd: 7,
  setup: () => {
    const n = neto(16, 35);
    const g = n ? n.g : gRand();
    const ideias = ['tatuar o nome de alguém que conheceu há três semanas', 'largar tudo pra investir numa moeda digital com nome de cachorro', 'pedir demissão por áudio de 9 minutos', 'cortar o próprio cabelo assistindo tutorial'];
    return { g, quem: n ? NetoW(n) : gg(g, 'O filho da vizinha', 'A filha da vizinha'), curto: n ? nm(n) : gg(g, 'O rapaz', 'A moça'), meio: n ? nm(n) : gg(g, 'o rapaz', 'a moça'), ideia: B.pick(ideias), n };
  },
  icon: '🤨', dx: 'O conselho para gente jovem', title: 'A ideia genial',
  text: (G, c) => `${c.quem} te contou, empolgad${gg(c.g, 'o', 'a')}, que vai ${c.ideia}. E ficou te olhando, esperando aprovação.`,
  choices: [
    { t: 'Dar um conselho sábio e curto', fx: (G, c) => { S('karma', 3); if (L(0.45)) { if (c.n) B.bond(c.n, 4); return ok(`${c.curto} ouviu, pensou e desistiu. Daqui a dez anos vai te agradecer. Hoje está emburrad${gg(c.g, 'o', 'a')}.`); } return `${c.curto} ouviu, concordou com tudo e fez mesmo assim. Juventude.`; } },
    { t: 'Contar uma história parecida da sua juventude', fx: (G, c) => { S('hap', 3); return `A história durou 40 minutos, teve três finais diferentes e uma moral que nem você entendeu. ${c.curto} ficou tão confus${gg(c.g, 'o', 'a')} que desistiu da ideia.`; } },
    { t: 'Só fazer "a cara"', fx: (G, c) => { if (L(0.6)) { S('hap', 3); return ok(`Você não disse nada. Só levantou a sobrancelha. Foi o suficiente: ${c.meio} desistiu na hora. Décadas de prática.`); } return `Você fez a cara, mas ${c.meio} estava olhando o celular. Não funcionou.`; } }
  ]
});

ev({
  id: 'ol_no_meu_tempo', min: 62, max: 110, p: 0.035,
  icon: '🗓️', title: 'No meu tempo...',
  fx: () => { S('hap', 2); return 'Você começou 38 frases este ano com "No meu tempo...". A família criou um bingo com as suas frases clássicas. Alguém ganhou no almoço de Páscoa com "Isso aí é tudo frescura".'; }
});

ev({
  id: 'ol_preco_pao', min: 62, max: 110, p: 0.035, cd: 6,
  icon: '🥖', title: 'O preço do pão',
  fx: () => { S('hap', 1); return 'Você comentou o preço do pão com quatro desconhecidos na padaria, citando valores de décadas atrás com precisão de centavos. Um deles chorou junto.'; }
});

ev({
  id: 'ol_fila_briga', min: 60, max: 75, p: 0.035,
  icon: '🎫', dx: 'A briga na fila preferencial', title: 'Você não tem idade pra isso!',
  text: 'Na fila preferencial do mercado, um senhor te olhou de cima a baixo: "Essa fila é pra idoso, viu? Você não tem idade pra isso não!"',
  choices: [
    { t: 'Agradecer o elogio e ir pra fila comum', fx: () => { S('hap', 6); return ok(`Você foi pra fila comum, sorrindo, e esperou 25 minutos. Valeu a pena: está oficialmente atestado que você parece mais nov${o()}.`); } },
    { t: 'Mostrar a identidade com orgulho', fx: () => { S('hap', 3); return 'Você mostrou o documento, ele pediu desculpas e você ainda deu a dica do seu creme. Agora vocês se cumprimentam na fila toda semana.'; } },
    { t: 'Ceder o lugar pra uma gestante', fx: () => { S('karma', 4); S('hap', 4); return ok(`A moça agradeceu, o caixa aplaudiu e o senhor ficou com vergonha. Você saiu de lá ${B.g('o herói', 'a heroína')} do mercado.`); } }
  ]
});

// ======================================================================
// AMOR NA TERCEIRA IDADE
// ======================================================================
ev({
  id: 'ol_paquera_posto', min: 60, max: 95, p: 0.035, cd: 8,
  cond: () => !B.partner(),
  setup: () => { const g = prefG(); return { g, n: velho(g) }; },
  icon: '☕', title: 'Paquera na fila da vacina',
  text: (G, c) => `Na fila da vacina, ${seu(c.g, c.n)} puxou conversa sobre o tempo, depois sobre a novela e, por fim, perguntou se você "aceitaria um cafezinho na padaria da esquina".`,
  choices: [
    { t: 'Aceitar o café', fx: (G, c) => { if (charme(0.5)) { novoAmor({ g: c.g, first: c.n }); S('hap', 10); return ok('O café virou almoço, e o almoço virou cinema com meia-entrada. Vocês estão namorando, e já combinaram de tomar a vacina ' + B.g('juntos', gg(c.g, 'juntos', 'juntas')) + ' todo ano.'); } novoAmigo(c.g, c.n, 55); S('hap', 2); return `O café foi ótimo, mas ${gg(c.g, 'ele', 'ela')} passou duas horas falando d${gg(c.g, 'a ex', 'o ex')}. Você saiu de lá com uma amizade e o resumo completo da vida alheia.`; } },
    { t: 'Dar o telefone e fazer charme', fx: (G, c) => { if (charme(0.35)) { novoAmor({ g: c.g, first: c.n }); S('hap', 10); return ok(`${gg(c.g, 'Ele', 'Ela')} ligou no dia seguinte, às 7h da manhã, porque quem é da terceira idade acorda cedo. Vocês estão ${B.g('juntos', gg(c.g, 'juntos', 'juntas'))}.`); } S('hap', -1); return `${gg(c.g, 'Ele', 'Ela')} anotou o número na mão... e lavou a mão no posto. Coisas do destino.`; } },
    { t: 'Dizer que seu coração pertence à novela', fx: (G, c) => { S('hap', 2); return `${seu(c.g, c.n)} riu e disse que respeita. Na semana seguinte, mandou o resumo do capítulo pelo ZapZap. Estratégia inteligente.`; } }
  ]
});

ev({
  id: 'ol_apresentar_amor', min: 60, max: 100, p: 0.04,
  cond: () => { const p = B.partner(); return !!p && p.rel !== 'conjuge' && (p.together || 0) <= 3 && filhos(25).length > 0; },
  setup: () => { const p = B.partner(); const k = one(filhos(25)); return p && k ? { p, k } : null; },
  icon: '🍝', title: 'Conhecendo a família',
  text: (G, c) => `Chegou a hora de apresentar ${nm(c.p)} pros seus filhos no almoço de domingo. ${B.cap(filhoW(c.k))} chegou de braços cruzados, perguntando "e quais são as intenções?"`,
  choices: [
    { t: 'Almoço normal, com lasanha', fx: (G, c) => { if (B.chance(0.6)) { B.bond(c.p, 4); B.bond(c.k, 4); S('hap', 6); return ok(`${nm(c.p)} elogiou a lasanha, contou uma piada boa e conquistou todo mundo. ${nm(c.k)} até pediu o telefone pra trocar receita.`); } B.bond(c.k, -4); B.bond(c.p, -3); return `${nm(c.p)} errou o nome de ${netos().length >= 2 ? 'dois netos' : 'dois parentes'} e falou mal do time da família. O almoço terminou antes da sobremesa.`; } },
    { t: 'Avisar que não precisa da aprovação de ninguém', fx: (G, c) => { B.bond(c.k, -5); B.bond(c.p, 8); S('hap', 5); return 'Você disse, entre o arroz e o feijão: "Eu troquei as suas fraldas. Agora é a minha vez de ser feliz." Silêncio. Depois, aplausos tímidos de alguém da mesa.'; } },
    { t: () => 'Fazer o almoço em território neutro', fx: (G, c) => { B.bond(c.p, 4); B.bond(c.k, 3); S('hap', 4); return ok(`Churrascaria rodízio! Ninguém consegue reclamar de nada com a boca cheia. Na saída, ${nm(c.k)} disse: "Gostei d${B.gp(c.p, 'ele', 'ela')}."`); } }
  ]
});

ev({
  id: 'ol_casas_separadas', min: 62, max: 100, p: 0.035,
  cond: () => { const p = B.partner(); return !!p && p.rel !== 'conjuge'; },
  setup: () => { const p = B.partner(); return p ? { p } : null; },
  icon: '🏡', title: 'Morar junto?',
  text: (G, c) => `${nm(c.p)} sugeriu que vocês morem ${B.gpar(c.p, 'juntos', 'juntas')}. Mas você tem a sua casa, as suas manias e o seu controle remoto.`,
  choices: [
    { t: 'Morar junto', fx: (G, c) => { B.bond(c.p, 8); S('hap', 4); return B.chance(0.6) ? ok('Vocês juntaram as tralhas: duas TVs, três rádios e 11 vasos de planta. Brigam pelo controle e fazem as pazes no café da manhã.') : 'Na primeira semana, já discutiram a temperatura do chuveiro e o volume da novela. Mas dormem de mãos dadas.'; } },
    { t: 'Cada um na sua casa, namoro de portão', fx: (G, c) => { B.bond(c.p, 3); S('hap', 6); return ok('Vocês decidiram namorar como antigamente: visita às quartas e aos domingos, tchauzinho no portão. A vizinhança acompanha como novela.'); } },
    { t: () => `Morar junto, mas com dois banheiros (${R$(P(15000))})`, cond: () => B.cash() >= P(15000), fx: (G, c) => { B.money(-P(15000)); B.bond(c.p, 10); S('hap', 6); return ok('Vocês reformaram a casa pra ter dois banheiros. O segredo de um amor duradouro, segundo vocês: cada um com a sua pia.'); } }
  ]
});

const SG_REE = saga('reencontro');
const reeN = () => SG_REE.get('n') || 'Lourdes';
const reeG = (m, f) => gg(SG_REE.get('g'), m, f);
ev({
  id: 'ol_reencontro_1', min: 62, max: 92, p: 0.03,
  cond: G => { const p = conjMorto(); return !p || G.year - (p.deathYear || 0) >= 2; }, // luto recente não é hora de bilhete da escola
  setup: G => { const g = prefG(), T = B.sys.travel; return { g, n: velho(g, T && T.born && T.born(G)) }; }, // o amor da escola tem nome da terra onde você estudou
  icon: '💌', dx: 'Um amor antigo na internet', title: 'Uma solicitação de amizade',
  text: (G, c) => `Solicitação de amizade no Bobogram: ${c.n}. Seu amor de juventude, o do bilhete na carteira da escola e do primeiro baile. Na foto, cabelo branco e o mesmo sorriso.`,
  choices: [
    { t: (G, c) => `Aceitar e mandar "oi, sumid${gg(c.g, 'o', 'a')}"`, fx: (G, c) => { SG_REE.go(); SG_REE.put('g', c.g); SG_REE.put('n', c.n); S('hap', 5); return ok(`Vocês trocaram mensagens até as 2h da manhã. ${gg(c.g, 'Ele', 'Ela')} ainda lembra da música que tocava naquele baile.`); } },
    { t: 'Marcar um café pessoalmente', fx: (G, c) => { SG_REE.go(); SG_REE.put('g', c.g); SG_REE.put('n', c.n); S('hap', 6); return 'Café marcado. Você já experimentou cinco roupas e cortou o cabelo duas vezes.'; } },
    { t: 'Deixar no passado, onde é bonito', fx: () => { S('hap', 1); return 'Você sorriu, olhou a foto por um bom tempo e não aceitou. Algumas lembranças ficam melhores guardadas.'; } }
  ]
});
ev({
  id: 'ol_reencontro_2', min: 60, max: 120, p: 0.55,
  cond: G => SG_REE.ready(G),
  setup: () => { SG_REE.end(); return { sp: B.spouse() }; },
  icon: '💞', title: 'O reencontro',
  text: () => `O reencontro com ${reeN()}! A mesma risada, o mesmo jeito de mexer no cabelo... e um joelho de titânio pra cada um. Vocês passaram a tarde lembrando de tudo.`,
  choices: [
    { t: 'Reacender a chama', cond: () => !B.partner(), fx: () => { if (charme(0.55)) { const p = novoAmor({ g: SG_REE.get('g'), first: reeN(), bond: 85 }); S('hap', 15); B.memory(`Reencontrou o amor de juventude: ${nm(p)}`, '💞'); return ok(`Décadas depois, vocês estão ${B.gpar(p, 'juntos', 'juntas')} de novo. Dizem que o primeiro amor a gente nunca esquece; vocês provaram que dá pra continuar de onde parou.`); } novoAmigo(SG_REE.get('g'), reeN(), 75); S('hap', 4); return 'Foi lindo, mas a mágica ficou no passado. Vocês viraram grandes amigos, desses que ligam pra comentar a novela.'; } },
    { t: 'Virar amigos de longa data', fx: () => { novoAmigo(SG_REE.get('g'), reeN(), 80); S('hap', 6); return ok('Vocês combinaram um café por mês. Tem história suficiente pra mais cinquenta anos.'); } },
    { t: (G, c) => `Apresentar ${c.sp ? nm(c.sp) : 'seu par'} pra ${reeN()}`, cond: (G, c) => !!c.sp, fx: (G, c) => { B.bond(c.sp, 2); novoAmigo(SG_REE.get('g'), reeN(), 65); S('hap', 4); return `${nm(c.sp)} ficou com um ciuminho no começo, mas no fim do café os dois estavam trocando receita. Agora são três amigos.`; } },
    { t: 'Se despedir com um abraço demorado', fx: () => { S('hap', 3); return `Vocês se abraçaram por um tempo que pareceu cinquenta anos. "Obrigad${o()} por aquele baile", você disse. E foi embora sorrindo.`; } }
  ]
});

const SG_VIU = saga('viuvez');
ev({
  id: 'ol_viuvez_1', min: 60, max: 110, p: 0.45,
  // um luto só por cônjuge: se o rl_viuvez (relations.js) já entrou ou já passou, este não repete (rlLuto/rlMourned)
  cond: G => { const p = conjMorto(); return G.flags.ol_viuva_y != null && G.year - G.flags.ol_viuva_y <= 3 && !B.partner() && !!p && !p.rlMourned && p.rlLuto == null; },
  setup: G => { const p = conjMorto(); if (!p || p.rlMourned || p.rlLuto != null) return null; p.rlLuto = G.year; return p ? { p, prato: B.pick(['a lasanha', 'o frango assado', 'a moqueca', 'o feijão tropeiro', 'o bolo de laranja']) } : null; },
  icon: '🕯️', dx: 'A casa ficou grande', title: 'A casa ficou grande',
  text: (G, c) => `A casa ficou grande sem ${nm(c.p)}. O lado da cama arrumado, a xícara favorita no armário, o chinelo do lado da porta. Tem dias em que você ainda conversa em voz alta, por hábito.`,
  choices: [
    { t: 'Guardar as coisas devagar, no seu tempo', fx: () => { SG_VIU.go(); S('hap', 3); return 'Você guardou uma coisa por semana. O chinelo ficou. Algumas coisas podem ficar.'; } },
    { t: (G, c) => `Fazer ${c.prato} que ${B.gp(c.p, 'ele', 'ela')} adorava`, fx: (G, c) => { SG_VIU.go(); S('hap', 5); B.npcs(['filho', 'neto']).forEach(k => B.bond(k, 4)); return ok(`Você fez ${c.prato} no domingo e chamou a família. Cada um contou uma história d${B.gp(c.p, 'o', 'a')} ${nm(c.p)}. Teve choro, mas teve muito mais risada.`); } },
    { t: 'Aceitar o convite dos amigos pra sair', fx: () => { SG_VIU.go(); S('hap', 6); B.friends().forEach(f => B.bond(f, 5)); return ok('Os amigos te tiraram de casa pra um café. Você não queria ir. Voltou com a bochecha doendo de rir, pela primeira vez em meses.'); } }
  ]
});
ev({
  id: 'ol_viuvez_2', min: 60, max: 120, p: 0.4,
  cond: G => SG_VIU.ready(G, 2) && !!conjMorto(),
  setup: () => { SG_VIU.end(); const p = conjMorto(); return p ? { p, lugar: B.pick(['Porto Seguro', 'Gramado', 'Fernando de Noronha', 'Bonito', 'Lisboa']) } : null; },
  icon: '🌳', dx: 'Namorar depois da viuvez', title: 'Um novo capítulo',
  text: (G, c) => `Faz um tempo que ${nm(c.p)} partiu. A saudade não foi embora, mas aprendeu a sentar do seu lado sem fazer barulho. Talvez seja hora de um novo capítulo.`,
  choices: [
    { t: 'Plantar um ipê em homenagem', fx: (G, c) => { S('hap', 8); S('karma', 3); B.memory(`Plantou um ipê em homenagem a ${nm(c.p)}`, '🌳'); return ok(`Você plantou um ipê no quintal. Toda primavera, quando ele florir, vai ser ${nm(c.p)} passando pra dar um oi.`); } },
    { t: (G, c) => `Fazer a viagem que vocês planejavam (${R$(P(6000))})`, cond: () => B.cash() >= P(6000), fx: (G, c) => { B.money(-P(6000)); B.incFlag('trips'); S('hap', 12); B.memory(`Viajou pra ${c.lugar} levando a foto de ${nm(c.p)}`, '🧳'); return ok(`Você foi pra ${c.lugar} com a foto d${B.gp(c.p, 'ele', 'ela')} na bolsa e tirou foto com ela em todo canto. A viagem a dois mais bonita que você já fez sozinh${o()}.`); } },
    { t: 'Voltar pro baile', fx: (G, c) => { B.skill('danca', 2); S('hap', 8); return ok(`Você voltou ao salão. Na primeira música, ficou sentad${o()}. Na segunda, bateu o pé. Na terceira, estava dançando. ${nm(c.p)} ia adorar ver.`); } }
  ]
});

ev({
  id: 'ol_bilhete_antigo', min: 62, max: 110, p: 0.04,
  cond: () => !!conjMorto(),
  setup: () => { const p = conjMorto(); return p ? { p } : null; },
  icon: '📝', title: 'Um bilhete no bolso',
  fx: (G, c) => { S('hap', 3); return `Arrumando um casaco velho, você achou no bolso um bilhete d${B.gp(c.p, 'o', 'a')} ${nm(c.p)}: "${B.pick(['Compra pão. Te amo.', `Não esquece o guarda-chuva, teimos${o()}.`, 'Volto às 18h. Faz aquele café.'])}" Você riu e chorou ao mesmo tempo, e guardou o bilhete na carteira.`; }
});

ev({
  id: 'ol_casal_rotina', min: 60, max: 110, p: 0.04, cd: 6,
  cond: () => !!B.spouse(),
  setup: () => { const p = B.spouse(); return p ? { p } : null; },
  icon: '👵', title: 'Coisas de casal',
  fx: (G, c) => { B.bond(c.p, 2); S('hap', 2); return B.pick([
    `Você e ${nm(c.p)} discutiram 40 minutos se a novela começa às 21h ou às 21h10. Começava às 21h20. ${B.gpar(c.p, 'Os dois', 'As duas')} perderam o começo.`,
    `Você e ${nm(c.p)} completaram mais um ano ${B.gpar(c.p, 'juntos', 'juntas')} discutindo quem deixou a luz da cozinha acesa. ${B.gpar(c.p, 'Foram os dois', 'Foram as duas')}. De novo.`,
    `Você e ${nm(c.p)} terminam as frases ${B.gpar(c.p, 'um do outro', 'uma da outra')}. Também terminam o pudim ${B.gpar(c.p, 'um do outro', 'uma da outra')}, o que gera conflitos diplomáticos.`
  ]); }
});

ev({
  id: 'ol_ronco', min: 62, max: 110, p: 0.035,
  cond: () => !!B.spouse(),
  setup: () => { const p = B.spouse(); return p ? { p } : null; },
  icon: '💤', title: 'Orquestra noturna',
  fx: (G, c) => { B.bond(c.p, 1); return `${nm(c.p)} ronca como caminhão; você ronca como moto. ${B.gpar(c.p, 'Juntos', 'Juntas')}, à noite, vocês são uma oficina mecânica. Os vizinhos já se acostumaram.`; }
});

// ======================================================================
// AMIZADES ANTIGAS (E NOVAS)
// ======================================================================
ev({
  id: 'ol_turma_encolhe', min: 68, max: 110, p: 0.035, cd: 8,
  setup: G => { const g = gRand(); const tot = B.rand(28, 40); const rest = B.clamp(Math.round(tot * (1 - (G.me.age - 60) / 50)) - B.rand(0, 4), 3, tot - 3); return { g, n: velho(g), tot, rest }; },
  icon: '📷', title: 'A turma do colégio',
  text: (G, c) => `O grupo "Turma do Colégio" já teve ${c.tot} pessoas. Hoje são ${c.rest}. Chegou a notícia: ${seu(c.g, c.n)}, que sentava no fundão e colava de você em Matemática, partiu.`,
  choices: [
    { t: 'Ir à despedida e contar histórias engraçadas', fx: (G, c) => { S('karma', 3); S('hap', 2); return ok(`Você contou a vez em que ${c.n} escondeu um sapo na gaveta da professora. A família riu no meio das lágrimas. Era exatamente o que ${gg(c.g, 'ele', 'ela')} ia querer.`); } },
    { t: 'Organizar um encontro dos que restaram', fx: (G, c) => { const g = gRand(); novoAmigo(g, velho(g), 65); S('hap', 8); return ok(`"Desta vez a gente se encontra numa festa", você escreveu no grupo. Vieram ${Math.max(2, c.rest - 2)}. Teve bolo, foto na escadaria e a promessa de repetir todo ano.`); } },
    { t: 'Mandar flores e uma mensagem bonita', fx: () => { S('karma', 2); S('hap', -1); return 'Você escreveu uma mensagem curta e bonita no grupo. Depois ficou um tempão olhando a foto da formatura, apontando quem é quem.'; } }
  ]
});

ev({
  id: 'ol_amigo_ligacao', min: 65, max: 100, p: 0.035,
  setup: () => { const AM = B.sys && B.sys.amizades, f = one(B.friends().filter(x => x.bond < 55 && (x.met ?? 0) < B.age() - 20 && !(AM && AM.isMembro(x)))); if (f) return { f, nome: nm(f), g: f.g }; const g = gRand(); return { f: null, nome: velho(g), g }; },
  icon: '📞', title: 'Adivinha quem é!',
  text: (G, c) => `O telefone tocou. Do outro lado, uma voz que você não ouvia havia décadas: "Adivinha quem é!". Era ${c.nome}, ${gg(c.g, 'amigo', 'amiga')} dos tempos de ${B.pick(['escola', 'primeiro emprego', 'bairro antigo', 'time de vôlei'])}.`,
  choices: [
    { t: 'Conversar por três horas', fx: (G, c) => { if (c.f) B.bond(c.f, 15); else novoAmigo(c.g, c.nome, 70); S('hap', 6); return ok('Vocês falaram de tudo: dos amigos em comum, das doenças em comum e dos remédios em comum. A conta de telefone veio alta; o coração, leve.'); } },
    { t: 'Marcar uma visita', fx: (G, c) => { if (c.f) B.bond(c.f, 20); else novoAmigo(c.g, c.nome, 78); S('hap', 8); return ok(`Você foi de ônibus até a casa d${gg(c.g, 'o', 'a')} ${c.nome}. Teve bolo, álbum de fotos e um "lembra daquela vez?" a cada cinco minutos.`); } },
    { t: 'Desligar achando que é golpe', fx: (G, c) => { if (c.f) B.bond(c.f, 5); else novoAmigo(c.g, c.nome, 60); S('hap', 2); return `Você desligou na hora: "Adivinha quem é" é golpe clássico! Uma semana depois, descobriu que era ${c.nome} mesmo. Vocês riram muito quando você ligou de volta.`; } }
  ]
});

ev({
  id: 'ol_amizade_nova', min: 75, max: 105, p: 0.035,
  setup: () => { const g = gRand(); return { g, n: velho(g), a: Math.max(70, B.age() + B.rand(-5, 6)) }; },
  icon: '🕊️', title: 'Amizade nova',
  text: (G, c) => `No banco da praça, ${seu(c.g, c.n)}, de ${c.a} anos, sentou do seu lado e comentou: "Esses pombos estão cada vez mais folgados." Você concordou. Parece o começo de uma amizade.`,
  choices: [
    { t: 'Puxar papo sobre pombos e a vida', fx: (G, c) => { B.newNpc({ rel: 'amigo', g: c.g, first: c.n, age: c.a, bond: 65 }); S('hap', 6); return ok('Uma conversa sobre pombos virou uma conversa sobre a vida. Agora vocês se encontram todo dia às 15h, no mesmo banco. Os pombos também.'); } },
    { t: 'Convidar pro dominó', fx: (G, c) => { B.newNpc({ rel: 'amigo', g: c.g, first: c.n, age: c.a, bond: 60 }); B.skill('xadrez', 2); S('hap', 4); return `${seu(c.g, c.n)} joga dominó como quem joga xadrez: em silêncio e sem piedade. Você perdeu todas e voltou no dia seguinte.`; } },
    { t: 'Responder "pois é" e voltar pro jornal', fx: () => { S('hap', 1); return 'Vocês ficaram lado a lado, em silêncio, jogando milho pros pombos. Às vezes, amizade é isso.'; } }
  ]
});

ev({
  id: 'ol_ultimo_turma', min: 95, max: 115, p: 0.1,
  icon: '📷', title: 'O último da turma',
  fx: () => { B.memory('Última pessoa viva da turma do colégio', '📷'); return 'Você agora é a última pessoa viva da sua turma do colégio. Recebeu a foto antiga da formatura e uma missão que ninguém deu, mas você aceitou: lembrar de todo mundo.'; }
});

// ======================================================================
// HERANÇA, TESTAMENTO E ÚLTIMAS VONTADES
// ======================================================================
const SG_HER = saga('herdeiros');
ev({
  id: 'ol_herdeiros_1', min: 70, max: 105, p: 0.035,
  cond: () => filhos(30).length >= 2,
  setup: () => { const ks = B.shuffle(filhos(30)); if (ks.length < 2) return null; return { a: ks[0], b: ks[1], item: B.pick(['o relógio antigo da família', 'a coleção de discos', 'a panela de pressão que já explodiu duas vezes', 'o quadro feio da sala', 'a casa']), gt: gato() }; },
  icon: '⚖️', title: 'Briga de herdeiros',
  text: (G, c) => `No almoço de domingo, ${nm(c.a)} e ${nm(c.b)} começaram uma discussão "de brincadeira" sobre quem vai ficar com ${c.item} "quando chegar a hora". Você ainda está aqui, comendo a sobremesa.`,
  choices: [
    { t: 'Dividir tudo igualmente e encerrar o assunto', fx: (G, c) => { SG_HER.go('igual'); G.flags.heir = null; S('karma', 3); B.bond(c.a, 2); B.bond(c.b, 2); return `Você bateu a colher no copo: "Tudo dividido igualzinho. E ${c.item} vai pra quem lavar a louça hoje." ${B.gpar2(c.a, c.b, 'Os dois', 'As duas')} correram pra pia.`; } },
    // testamento vale para a parte disponível (metade); a outra metade segue a divisão legal (game.js B.inheritShare)
    { t: 'Deixar a parte livre da herança pra quem mais te visita', fx: (G, c) => { const top = c.a.bond >= c.b.bond ? c.a : c.b, out = top === c.a ? c.b : c.a; G.flags.heir = top.id; SG_HER.go('fav'); B.bond(top, 5); B.bond(out, -6); S('hap', 4); return `Você anunciou que a parte livre do testamento (metade de tudo; a outra metade é dividida por lei) fica pr${B.gp(top, 'o', 'a')} ${nm(top)}, que te visita toda semana. Na semana seguinte, a família inteira apareceu pra te visitar. Com bolo. (Testamento atualizado.)`; } },
    { t: (G, c) => (c.gt ? `Deixar a parte livre pr${B.gp(c.gt, 'o', 'a')} ${nm(c.gt)}, ${B.gp(c.gt, 'o gato', 'a gata')}` : 'Deixar a parte livre pra um gato'), fx: (G, c) => { G.flags.heir = 'gato'; SG_HER.go('gato'); B.kids().forEach(k => B.bond(k, -6)); S('hap', 6); return `Você anunciou: "Metade vai pro gato. A outra metade, a lei divide." Ninguém sabe se é piada. Você também não. (Testamento atualizado.)`; } },
    { t: 'Avisar que vai gastar tudo em vida', fx: () => { SG_HER.go('gastar'); S('hap', 6); return 'Você anunciou que a herança vai virar cruzeiro, baile e pudim. Os filhos riram, nervosos. Você não estava brincando.'; } }
  ]
});
ev({
  id: 'ol_herdeiros_2', min: 60, max: 120, p: 0.5,
  cond: G => SG_HER.ready(G),
  icon: '🍰', title: 'Depois da briga',
  fx: G => {
    const v = SG_HER.v(); SG_HER.end();
    if (v === 'gastar') { const x = Math.max(0, Math.min(Math.round(B.cash() * 0.15), P(40000))); if (x > 0) B.money(-x); B.incFlag('trips'); S('hap', 10); return ok(`Promessa cumprida: cruzeiro, sofá massageador e festa de aniversário com banda.${x > 0 ? ` Foram ${R$(x)}` : ' Foi tudo no fiado'}, e você não se arrependeu de um centavo.`); }
    if (v === 'gato') { S('hap', 5); return 'O gato herdeiro virou celebridade na família. Os filhos agora mandam ração importada e perguntam pelo "irmão" toda semana. Ele continua sem dar a mínima.'; }
    if (v === 'fav') { B.kids().forEach(k => B.bond(k, 5)); S('hap', 6); return ok('Desde o anúncio do testamento, as visitas triplicaram. Tem filho trazendo bolo, ' + (netos(14).length ? 'neto' : 'genro') + ' consertando chuveiro e até quem nunca aparecia oferecendo carona pro médico.'); }
    B.kids().forEach(k => B.bond(k, 4)); S('hap', 5);
    return ok('Envergonhados com a briga, os filhos organizaram um almoço da paz, com faixa: "A família é o nosso maior patrimônio". E torta de limão.');
  }
});

ev({
  id: 'ol_ultimas_vontades', min: 82, max: 110, p: 0.035,
  icon: '📜', title: 'Últimas vontades',
  text: 'Você decidiu deixar por escrito as suas últimas vontades. Não porque esteja com pressa, mas porque não confia no gosto musical da família.',
  choices: [
    { t: 'Exigir samba e churrasco na despedida', fx: () => { S('hap', 6); return 'Está registrado: nada de choro, só pagode, picanha e o seu pudim de sobremesa. A família leu e disse: "Mas isso é uma festa!". Exatamente.'; } },
    { t: 'Deixar uma carta pra cada pessoa da família', fx: () => { B.npcs(['filho', 'neto', 'irmao', 'conjuge']).forEach(p => B.bond(p, 5)); S('hap', 5); S('karma', 3); B.memory('Escreveu uma carta para cada pessoa da família', '💌'); return ok('Você passou semanas escrevendo. Uma carta pra cada filho, cada neto e até uma pro vizinho chato, pedindo desculpas pelo galho da mangueira.'); } },
    { t: 'Pedir pra espalharem as cinzas no estádio do seu time', fx: () => { S('hap', 4); return 'Você mandou um e-mail pro clube pedindo autorização. Responderam com uma camisa autografada e um "vamos conversar daqui a muitos anos".'; } }
  ]
});

ev({
  id: 'ol_lista_desejos', min: 70, max: 95, p: 0.035,
  icon: '✅', title: 'Lista de desejos',
  text: 'Você fez uma lista de coisas pra fazer "enquanto o joelho deixa". O primeiro item está circulado três vezes.',
  choices: [
    { t: 'Andar de moto pela orla', fx: () => { S('hap', 10); if (B.chance(0.15)) { S('hea', -3); return 'Você foi na garupa de um mototaxista que topou a aventura, gritando "MAIS RÁPIDO!" a 40 por hora. Uma lombada deixou sua coluna em outra posição. Valeu mesmo assim.'; } return ok('Você foi na garupa de um mototaxista que topou a aventura, com o vento no rosto e a dentadura bem presa, gritando "MAIS RÁPIDO!" a 40 por hora.'); } },
    { t: 'Aprender a nadar', fx: () => { B.skill('natacao', 10); S('hea', 4); S('hap', 8); return ok(`Aos ${B.age()} anos, você atravessou a piscina inteira sem boia pela primeira vez. O professor chorou. Você também, mas ninguém viu: estava tudo molhado.`); } },
    { t: 'Tomar um banho de chuva de propósito', fx: () => { S('hap', 8); if (B.chance(0.2)) B.disease('resfriado'); return ok(`Você saiu na chuva de braços abertos, como não fazia desde criança. Os vizinhos acharam que você tinha enlouquecido. Você nunca esteve tão lúcid${o()}.`); } }
  ]
});

ev({
  id: 'ol_tatuagem', min: 68, max: 95, p: 0.03,
  icon: '🖋️', title: 'A primeira tatuagem',
  text: 'Você sempre quis uma tatuagem, mas nunca teve coragem. Agora que não deve satisfação a ninguém, o estúdio fica a duas quadras.',
  choices: [
    { t: 'Tatuar o nome dos netos', cond: () => B.npcs('neto').length > 0, fx: () => { B.incFlag('tattoos'); B.npcs('neto').forEach(n => B.bond(n, 5)); S('hap', 8); return ok('Você tatuou o nome de todos os netos no braço. Cada vez que nasce um, tem que voltar ao estúdio. O tatuador já te chama de cliente VIP.'); } },
    { t: 'Uma âncora clássica de marinheiro', fx: () => { B.incFlag('tattoos'); S('hap', 8); return ok('Você nunca pisou num navio, mas a âncora ficou linda. Agora conta pra todo mundo histórias de alto-mar inventadas na hora.'); } },
    { t: 'Um coração com "Mãe" escrito', fx: () => { B.incFlag('tattoos'); S('hap', 6); return ok('A tatuagem mais clássica do Brasil. O tatuador disse que fazia anos que não fazia uma e caprichou. Sua mãe ia adorar.'); } },
    { t: 'Desistir na porta do estúdio', fx: () => { S('hap', -1); return 'Você ouviu o barulho da maquininha e lembrou que tem medo de agulha desde sempre. Comprou uma tatuagem de chiclete no caminho de casa.'; } }
  ]
});

ev({
  id: 'ol_aniversario_80', min: 80, max: 80, p: 0.45,
  cond: () => B.npcs(['filho', 'neto', 'conjuge', 'irmao', 'sobrinho']).length > 0,
  icon: '🎂', title: 'Oitentão!',
  text: '80 anos! A família alugou o salão de festas, contratou um tecladista e fez uma faixa com a sua foto de bebê. Você fingiu que não sabia de nada.',
  choices: [
    { t: 'Fingir surpresa com talento de novela', fx: () => { S('hap', 10); B.memory('Festa surpresa de 80 anos (que não foi surpresa)', '🎂'); return ok('Mão no peito, olhos arregalados: "Gente, que isso!". Atuação digna de prêmio. Todo mundo sabia que você sabia, e ninguém disse nada.'); } },
    { t: 'Fazer um discurso de uma hora', fx: () => { S('hap', 8); B.kids().forEach(k => B.bond(k, 3)); B.memory('Discurso de uma hora na festa de 80 anos', '🎂'); return 'Você agradeceu a cada presente, a cada ausente e a três pessoas que nem estavam na lista. O bolo derreteu, mas o discurso foi lindo.'; } },
    { t: 'Dançar até o tecladista cansar', fx: G => { S('hap', 12); B.skill('danca', 2); if (G.me.hea < 40) S('hea', -3); B.memory('Dançou até as 2h na festa de 80 anos', '🎂'); return ok('Forró, sertanejo e lambada. O tecladista pediu arrego às 2h da manhã. Você ainda queria mais uma.'); } }
  ]
});

ev({
  id: 'ol_centenario', min: 100, max: 110, p: 0.35,
  icon: '💯', title: 'O segredo da longevidade',
  text: 'Seus 100 anos viraram notícia! Um repórter da TV veio até a sua casa e fez a pergunta de sempre: "Qual é o segredo da longevidade?"',
  choices: [
    { t: '"Nunca comer brócolis"', fx: () => { B.fame(3); B.followers(B.rand(5000, 30000)); S('hap', 8); B.memory('Deu entrevista na TV aos 100 anos', '📺'); return ok('A frase viralizou. Os nutricionistas do país estão em choque, e uma marca de salgadinho quer você no comercial.'); } },
    { t: '"Cuidar só da minha vida" (mentira)', fx: () => { B.fame(2); S('hap', 6); B.memory('Deu entrevista na TV aos 100 anos', '📺'); return 'Você disse isso olhando pela janela, vigiando a vizinha. O repórter riu. A vizinha também, lá de fora.'; } },
    { t: '"Amar muito e dançar sempre"', fx: () => { B.fame(2); S('hap', 10); S('karma', 2); B.memory('Deu entrevista na TV aos 100 anos (e dançou com o repórter)', '💃'); return ok('Você terminou a entrevista dançando com o repórter. A família emoldurou o vídeo.'); } }
  ]
});

ev({
  id: 'ol_supercentenario', min: 104, max: 130, p: 0.15,
  icon: '🏛️', title: 'Patrimônio histórico',
  fx: G => { S('hap', 5); B.fame(1); return `Aos ${G.me.age} anos, o bairro te trata como patrimônio histórico. A escola traz excursões pra te ouvir contar como era o mundo antes do celular. Você aumenta umas histórias, e todo mundo deixa.`; }
});

// ======================================================================
// DIA A DIA
// ======================================================================
ev({
  id: 'ol_janela', min: 65, max: 110, p: 0.04, cd: 6,
  icon: '🪟', title: 'Vigilância da janela',
  fx: () => { S('hap', 2); return 'Você passou a tarde na janela e agora sabe quem chegou, quem saiu, quem brigou e quem trocou de carro. A câmera de segurança do prédio é menos eficiente que você.'; }
});

ev({
  id: 'ol_feira', min: 62, max: 105, p: 0.04, cd: 5,
  icon: '🍅', title: 'Domingo de feira',
  text: () => `Feira de domingo: barraca de pastel, feirante gritando e você, de carrinho de feira, pront${o()} pra negociar como ninguém.`,
  choices: [
    { t: 'Chegar no fim, na hora da xepa', fx: () => { const v = P(150); B.money(v); S('hap', 3); return ok(`Três quilos de tomate pelo preço de um e um abacaxi de brinde: ${R$(v)} de economia. Os feirantes te respeitam e te temem.`); } },
    { t: 'Pechinchar até o feirante desistir', fx: () => { if (charme(0.5)) { B.money(P(100)); S('hap', 4); return ok('Depois de 20 minutos de negociação, o feirante te deu desconto, uma banana e um pedido de casamento de brincadeira.'); } S('hap', 1); return 'O feirante não baixou um centavo e ainda te chamou de "meu amor" de um jeito ao mesmo tempo desrespeitoso e lisonjeiro.'; } },
    { t: 'Ir só pelo pastel e pelo caldo de cana', fx: () => { S('hap', 5); S('hea', -1); return 'Você nem comprou verdura. Comeu um pastel de queijo, tomou um caldo de cana e voltou pra casa com o carrinho vazio e a alma cheia.'; } }
  ]
});

ev({
  id: 'ol_controle_geladeira', min: 65, max: 110, p: 0.035,
  icon: '📱', title: 'O mistério do controle',
  fx: () => `O controle remoto sumiu por três dias. Estava na geladeira, do lado da manteiga. Ninguém sabe como foi parar lá. Você desconfia ${gato() ? 'do gato' : 'do vizinho'}.`
});

ev({
  id: 'ol_look_ortopedico', min: 62, max: 100, p: 0.03,
  icon: '👟', title: 'Tendência da estação',
  fx: () => { S('hap', 2); S('look', 1); return 'Você adotou o visual "tênis branco ortopédico, meia até a canela e pochete". Uma revista de moda chamou de tendência da estação. Você só queria conforto.'; }
});

ev({
  id: 'ol_padaria', min: 65, max: 110, p: 0.035,
  setup: () => ({ n: B.rand(15, 40) }),
  icon: '☕', title: 'Freguês de carteirinha',
  fx: (G, c) => { S('hap', 3); return `Você toma café na mesma padaria há ${c.n} anos. O garçom traz o pão na chapa e o pingado antes de você sentar. Quando você falta, ele liga pra saber se está tudo bem.`; }
});

})();
