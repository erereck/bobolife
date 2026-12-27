/* BoboLife — eventos de jovem adulto (18–35): sair de casa, apê, boletos, golpes, carro velho, amigos casando, crises dos 25 e dos 30 */
'use strict';
(function () {
const B = window.B;

// ---------- helpers locais ----------
const P = x => B.price(x);
const R$ = x => B.fmt(x);
const ok = t => ({ t, c: 'good' });
const ruim = t => ({ t, c: 'bad' });
const sorte = p => Math.max(0.03, Math.min(0.97, p + (B.trait('sortudo') ? 0.15 : 0) - (B.trait('azarado') ? 0.15 : 0)));
const marca = (k, v) => B.setFlag(k, v === undefined ? B.G.year : v);
const passou = (k, n = 1) => { const y = B.flag(k); return typeof y === 'number' && B.G.year - y >= n; };
const pick = a => (a && a.length ? B.pick(a) : null);
const comPais = () => { const G = B.G; return !G.home && !G.rent && (B.sys.home && B.sys.home.where ? B.sys.home.where(G) === 'pais' : B.parents().some(p => !p.away)); };
// mora por conta própria (aluguel/casa do sistema de imóveis, ou a mudança narrada pelos eventos a_/x_)
const sozinho = () => { const G = B.G, f = G.flags; return !!(G.home || G.rent || (f.a_morou_sozinho && !f.ya_voltou_pais) || (f.republica && !f.ya_voltou_pais)); };
// síndico e vizinho de cima, só em prédio
const emPredio = () => { const H = B.sys.home; return !H || !H.predio || H.predio(B.G); };
// aluguel (e financiamento) só entra nas escolhas se cabe: quem tem renda, ou guardou o bastante (sem renda, a dívida crescia sem fim no cheque especial)
const cabe = cost => { const M = B.sys.money, G = B.G; return !(M && M.noIncome && M.noIncome(G)) || (G.money || 0) >= P(cost); };
const temRenda = () => { const M = B.sys.money; return !(M && M.noIncome && M.noIncome(B.G)); };
const alugar = (name, cost) => { const G = B.G; G.rent = { name, cost }; G.home = null; G.flags.ya_voltou_pais = false; B.setFlag('movedOut'); };
const carro = () => (B.G.assets || []).find(a => a && a.kind === 'carro' && a.cat !== 'bike' && (a.cond == null || a.cond > 5));
const amigo = f => pick(B.friends().filter(f || (() => true)));
const mae = () => B.npcs('mae').find(p => !p.away) || null;
const paiOuMae = () => pick(B.parents().filter(p => !p.away));
const avo = (min = 0) => pick(B.npcs('avo').filter(p => p.age >= min));
const sobrinho = (a, b) => pick(B.npcs('sobrinho').filter(p => p.age >= a && p.age <= b));
const pet = sp => pick(B.npcs('pet').filter(p => !sp || p.species === sp));
const quem = p => `${B.gp(p, 'seu', 'sua')} ${B.relName(p).toLowerCase()} ${B.first(p)}`;
const Quem = p => B.cap(quem(p));
const ele = p => B.gp(p, 'ele', 'ela');
const Ele = p => B.gp(p, 'Ele', 'Ela');
const dele = p => B.gp(p, 'dele', 'dela');
const gAmor = () => { const me = B.me(); if (me.orient === 'g') return me.g; if (me.orient === 'b') return B.pick(['m', 'f']); return me.g === 'f' ? 'm' : 'f'; };
const fit = n => { B.G.fit = Math.min(14, (B.G.fit || 0) + n); };
const novoAmigo = (o = {}) => B.newNpc(Object.assign({ rel: 'amigo', age: Math.max(18, B.age() + B.rand(-4, 4)), bond: B.rand(45, 65) }, o));
const morandoJunto = () => { const p = B.partner(); return p && p.livesWith ? p : null; };
const colega = () => { const id = B.flag('ya_colega'); const p = id ? B.npc(id) : null; return p && p.alive ? p : null; };

// evento com cooldown: { cd: anos } → repete, mas no máximo uma vez a cada N anos
const EV = d => {
  if (d.cd) {
    const k = d.id + '_cd', n = d.cd, c0 = d.cond, s0 = d.setup;
    d.once = false;
    d.cond = G => { const y = G.flags[k]; if (typeof y === 'number' && G.year - y < n) return false; return !c0 || c0(G); };
    d.setup = G => { const c = s0 ? s0(G) : {}; if (c) G.flags[k] = G.year; return c; };
    delete d.cd;
  }
  return B.ev(d);
};

// quem herdou a casa da família continua no mesmo endereço: não teve mudança
const daFamilia = G => { const h = G.home && (G.assets || []).find(a => a.uid === G.home); return !!(h && h.fam); };
// marca o ano em que a pessoa passou a morar por conta própria (para eventos de "recém-mudado")
B.on('year', G => { if (G.me && G.me.age >= 18 && G.flags.ya_saiu == null && sozinho() && !daFamilia(G)) G.flags.ya_saiu = G.year; }, 85);
const recemMudou = () => { const y = B.G.flags.ya_saiu; return sozinho() && !daFamilia(B.G) && (y == null || B.G.year === y); };

// ======================================================================
// SAIR DE CASA E O PRIMEIRO APÊ
// ======================================================================

EV({
  id: 'ya_quarto_closet', min: 22, max: 32, p: 0.05,
  cond: G => comPais() && !B.flag('a_morou_sozinho') && B.comum(G),
  setup: () => { const m = paiOuMae(); return m ? { m } : null; },
  icon: '📏', dx: 'O seu quarto virando closet', title: 'Indireta direta',
  text: (G, c) => `${B.cap(B.gp(c.m, 'seu pai', 'sua mãe'))} começou a medir o seu quarto com uma trena. "É só pra ver se cabe uma esteira", ${ele(c.m)} disse, sem te olhar nos olhos.`,
  choices: [
    { cond: () => cabe(14000), t: () => `Alugar uma quitinete (${R$(P(14000))}/ano)`, fx: (G, c) => { alugar('Quitinete no centro', 14000); B.stat('hap', 6); B.memory('Saiu da casa dos pais', '📦'); return ok('Você alugou uma quitinete. No dia da mudança, a esteira já estava no seu quarto. Ninguém perdeu tempo.'); } },
    { cond: () => cabe(7000), t: () => `Dividir uma república (${R$(P(7000))}/ano)`, fx: () => { alugar('Quarto em república', 7000); B.stat('hap', 4); B.memory('Saiu da casa dos pais', '📦'); return 'Você foi morar numa república com quatro desconhecidos e um gato que ninguém sabe de quem é.'; } },
    { t: 'Prometer sair de casa no primeiro salário', cond: () => !cabe(7000), fx: (G, c) => { B.bond(c.m, 2); B.stat('hap', -1); return 'Sem renda, aluguel nenhum fecha a conta. Você prometeu sair no primeiro salário, e a trena voltou pra gaveta. Por enquanto.'; } },
    { t: 'Fingir que não entendeu', fx: (G, c) => { B.bond(c.m, -3); B.stat('hap', 1); return 'Você elogiou a ideia da esteira e se ofereceu pra ajudar a montar. No seu quarto. Com você dentro. A guerra fria continua.'; } }
  ]
});

EV({
  id: 'ya_mudanca_mae', min: 18, max: 35, p: 0.2,
  cond: () => recemMudou() && !!mae(),
  setup: G => { const m = mae(); return m && G.evDone.ya_carreto !== G.me.age ? { m } : null; },
  icon: '📦', title: 'Dia da mudança',
  text: (G, c) => `Dia da mudança. ${B.first(c.m)}, sua mãe, apareceu com 14 potes de comida congelada, um kit de panos de prato bordados e a frase: "você vai passar fome".`,
  choices: [
    { t: 'Aceitar tudo com gratidão', fx: (G, c) => { B.bond(c.m, 6); B.stat('hap', 4); B.stat('hea', 2); return ok('Você comeu a comida da sua mãe por três semanas e chorou um pouquinho na última marmita.'); } },
    { t: 'Deixar sua mãe arrumar os armários', fx: (G, c) => { B.bond(c.m, 5); if (B.chance(0.5)) { B.stat('hap', -2); return 'Ela organizou tudo por cor e jogou fora sua camiseta favorita. "Tava furada." Estava. Era o charme.'; } B.stat('hap', 3); return ok('Ela achou seu boletim da sexta série, escondido há anos. Riu tanto que esqueceu de dar bronca.'); } },
    { t: '"Mãe, eu sei me virar!"', fx: (G, c) => { B.bond(c.m, -3); if (B.chance(0.5)) { B.stat('hap', -2); return ruim('Na primeira semana, você ligou pra ela perguntando como se acende o forno. Ela atendeu no primeiro toque. Estava esperando.'); } B.skill('culinaria', 2); return 'Você se virou! Miojo em quatro sabores diferentes. Ela ficou orgulhosa e um pouco ofendida.'; } }
  ]
});

EV({
  id: 'ya_primeira_noite', min: 18, max: 35, p: 0.3,
  cond: G => recemMudou() && !(B.sys.quintal && B.sys.quintal.jaNoite && B.sys.quintal.jaNoite(G, 'ya_primeira_noite')),
  icon: '🌙', title: 'Primeira noite',
  fx: () => { B.stat('hap', 2); return B.pick([
    `Primeira noite morando sozinh${B.o()}: você ouviu cada barulho da rua, achou que a geladeira era um fantasma e dormiu de luz acesa.`,
    `Primeira noite no apê novo. Você jantou pizza sentad${B.o()} no chão, entre caixas, e se sentiu a pessoa mais livre do mundo.`,
    'Na primeira noite fora de casa, você percebeu que ninguém mais vai apagar a luz do corredor por você. Nunca mais.'
  ]); }
});

EV({
  id: 'ya_geladeira', min: 18, max: 35, p: 0.04, cd: 4,
  cond: () => sozinho(),
  icon: '🧊', title: 'Geladeira de adulto',
  fx: () => B.pick([
    'Inventário da sua geladeira: um ketchup, meio limão, um pote de sorvete cheio de feijão e esperança.',
    'Você abriu a geladeira, olhou por cinco minutos, fechou e abriu de novo, caso tivesse aparecido comida. Não apareceu.',
    'Tem três potes de margarina na sua geladeira. Nenhum tem margarina. Um tem algo que você prefere não investigar.'
  ])
});

EV({
  id: 'ya_achado_calcada', min: 18, max: 35, p: 0.04,
  cond: () => sozinho(),
  icon: '🛋️', dx: 'O móvel achado na calçada', title: 'Achado na calçada',
  text: 'Uma poltrona de veludo verde abandonada na calçada, em perfeito estado. Bom demais pra ser verdade?',
  choices: [
    { t: 'Levar pra casa', fx: () => { const r = Math.random(); if (r < sorte(0.45)) { B.stat('hap', 6); return ok('A poltrona virou o trono da casa. As visitas elogiam e você diz que é "vintage".'); } if (r < 0.78) { B.money(-P(400)); B.stat('hap', -4); return ruim(`Ela vinha com moradores: uma família inteira de pulgas. A dedetização custou ${R$(P(400))}.`); } B.stat('hea', -2); return 'No meio do caminho, o dono apareceu: era só uma mudança atrasada. Você devolveu, com vergonha e dor nas costas.'; } },
    { t: 'Postar no grupo do bairro', fx: () => { B.stat('karma', 2); B.followers(B.rand(5, 60)); return 'Em três minutos, 47 pessoas comentaram "eu quero". Em quatro, a poltrona sumiu. Você virou referência em achados.'; } },
    { t: 'Deixar quieta', fx: () => { B.stat('hap', -1); return 'Você seguiu em frente. No dia seguinte, a poltrona apareceu no Bobogram de uma decoradora famosa. Dói.'; } }
  ]
});

EV({
  id: 'ya_movel_caixa', min: 18, max: 35, p: 0.04,
  cond: () => sozinho(),
  icon: '🪛', title: 'Móvel de caixa',
  text: 'Chegou o guarda-roupa da BoboMóveis: 214 peças, um saquinho de parafusos e um manual sem nenhuma palavra, só um bonequinho sorrindo.',
  choices: [
    { t: () => `Montar sozinh${B.o()}`, fx: () => { B.skill('marcenaria', 4); if (B.chance(B.trait('genio') || B.trait('esforcado') ? 0.6 : 0.4)) { B.stat('hap', 4); return ok('Ficou de pé! Sobraram seis parafusos, mas ele está de pé. Por enquanto.'); } B.stat('hap', -3); return ruim('A porta abre pra dentro. Você não sabe como. Ninguém sabe. O bonequinho do manual continua sorrindo.'); } },
    { t: () => `Chamar um montador (${R$(P(250))})`, cond: () => B.cash() >= P(250), fx: () => { B.money(-P(250)); B.stat('hap', 2); return 'O montador fez em 40 minutos o que você levaria um fim de semana e uma crise existencial.'; } },
    { t: 'Montar com um amigo', cond: () => B.friends().length > 0, fx: () => { const f = amigo(); if (B.chance(0.55)) { B.bond(f, 8); B.stat('hap', 4); return ok(`Você e ${B.first(f)} montaram, riram e comeram pizza. Amizade aprovada no controle de qualidade.`); } B.bond(f, -6); return ruim(`Você e ${B.first(f)} brigaram por causa do parafuso C7. Até hoje ninguém sabe o que é o C7.`); } }
  ]
});

EV({
  id: 'ya_mae_surpresa', min: 18, max: 35, p: 0.04, cd: 4,
  cond: () => sozinho() && !!mae(),
  setup: () => { const m = mae(); return m ? { m } : null; },
  icon: '🚪', title: 'Mãe chegando!',
  text: () => `Sua mãe ${emPredio() ? 'interfonou: "Tô subindo!"' : 'ligou do portão: "Tô entrando!"'}. Você tem 90 segundos, e a casa parece cena de crime.`,
  choices: [
    { t: 'Enfiar tudo no armário', fx: (G, c) => { if (B.chance(0.5)) { B.bond(c.m, -2); B.stat('hap', -3); return ruim('Ela abriu justamente aquele armário. A avalanche de roupas foi filmada por ela mesma e já está no grupo da família.'); } B.stat('hap', 2); return ok('Operação limpeza relâmpago: sucesso. Ela elogiou a casa e você suou frio por duas horas.'); } },
    { t: 'Assumir a bagunça', fx: (G, c) => { B.bond(c.m, 4); B.stat('hap', 2); return 'Ela suspirou, colocou um avental e faxinou tudo enquanto contava da vizinha. Você ganhou uma casa limpa e um sermão de brinde.'; } },
    { t: 'Fingir que não está em casa', fx: (G, c) => { if (B.chance(0.5)) { B.bond(c.m, -5); return ruim('Ela tem a chave reserva. Claro que ela tem a chave reserva.'); } B.bond(c.m, -2); return 'Funcionou. Ela deixou um bolo na portaria com um bilhete: "eu sei que você estava aí".'; } }
  ]
});

EV({
  id: 'ya_volta_pais', min: 19, max: 35, p: 0.12, cd: 5,
  cond: G => !!G.rent && G.money < 0 && B.parents().some(p => !p.away),
  icon: '🏠', dx: 'Voltar para a casa dos pais', title: 'De volta pro ninho?',
  text: () => `As contas não fecham. Seu quarto antigo na casa ${B.dosPais()} continua lá, com o pôster da adolescência e uma esteira que virou cabide.`,
  choices: [
    { t: 'Voltar pra casa dos pais', fx: G => { G.rent = null; G.flags.ya_voltou_pais = true; B.stat('hap', -4); B.parents().forEach(p => B.bond(p, 5)); const q = B.spouse(); return q ? `Você e ${B.first(q)} estão no seu quarto antigo, numa cama de solteiro com um colchão no chão. O pôster assiste. No primeiro café da manhã, a toalha era a das visitas. No segundo, já não era.` : 'Você voltou. Teve bolo, faixa de boas-vindas e o anúncio da regra: "aqui não é hotel". No dia seguinte, a toalha apareceu dobrada em cima da cama.'; } },
    { t: 'Segurar as pontas', fx: () => { B.money(P(1500)); B.skill('culinaria', 3); B.stat('hap', -3); return 'Modo sobrevivência ativado: arroz, ovo e criatividade. Você descobriu 14 receitas com ovo e economizou um pouco.'; } },
    { t: 'Mudar pra um quarto em república', cond: G => !!G.rent && G.rent.cost > 7000 && !B.spouse() && !B.npcs('filho').some(k => k.age < 18), fx: () => { alugar('Quarto em república', 7000); B.stat('hap', -2); return 'Você se mudou pra um quarto em república. Menor, mais barulhento, mais barato. A geladeira tem cadeado.'; } }
  ]
});

EV({
  id: 'ya_chave', min: 18, max: 35, p: 0.03, cd: 5,
  cond: () => sozinho(),
  icon: '🔑', dx: 'Do lado de fora de casa, sem chave', title: 'Do lado de fora',
  text: 'Uma da manhã, chuva fina, e a chave ficou do lado de dentro. Você e a porta se encaram.',
  choices: [
    { t: () => `Chaveiro 24h (${R$(P(350))})`, cond: () => B.cash() >= P(350), fx: () => { B.money(-P(350)); return `O chaveiro abriu em 11 segundos. Você pagou ${R$(P(350))} e repensou toda a segurança do seu lar.`; } },
    { t: 'Entrar pela janela da área', fx: () => { if (B.chance(B.trait('atleta') ? 0.7 : 0.4)) { B.stat('hap', 4); return ok('Você escalou como um ninja. A vizinha do lado aplaudiu da janela.'); } B.stat('hea', -6); B.stat('hap', -4); return ruim(`Você ficou entalad${B.o()} na janela e os bombeiros tiveram que vir. Saiu foto no grupo da vizinhança.`); } },
    { t: 'Dormir na casa de alguém', fx: () => { const f = amigo() || mae(); return f ? `Você dormiu no sofá de ${B.first(f)} e ouviu "eu avisei" no café da manhã, mesmo sem ninguém ter avisado nada.` : 'Você dormiu num hotelzinho perto de casa e descobriu que café da manhã de hotel cura qualquer trauma.'; } }
  ]
});

EV({
  id: 'ya_barata', min: 18, max: 35, p: 0.05, cd: 3,
  cond: () => sozinho(),
  icon: '🪳', dx: 'A barata voadora', title: 'Ela voa',
  text: 'Duas da manhã. Uma barata do tamanho de um chinelo apareceu na parede da sala. Ela te olhou. Ela abriu as asas.',
  choices: [
    { t: 'Enfrentar com o chinelo', fx: () => { if (B.chance(B.trait('encrenqueiro') || B.trait('atleta') ? 0.65 : 0.45)) { B.stat('hap', 4); return ok('Batalha épica. Você venceu, mas a barata levou junto sua dignidade e um quadro da parede.'); } B.stat('hap', -4); return ruim('Ela voou na sua direção. Você gritou numa frequência que só cachorros ouvem. Ela venceu.'); } },
    { t: 'Abandonar o apartamento', fx: () => { B.stat('hap', -2); return 'Você dormiu na casa de um amigo. Até hoje não sabe onde ela está. Ela sabe onde você está.'; } },
    { t: 'Chamar o vizinho', fx: () => { B.stat('hap', 2); return 'O vizinho do 304 resolveu com uma chinelada certeira e foi embora sem dizer nada. Herói anônimo. Você deve um bolo a ele pra sempre.'; } }
  ]
});

EV({
  id: 'ya_infiltracao', min: 18, max: 35, p: 0.03,
  cond: () => sozinho() && emPredio(),
  icon: '💧', dx: 'A infiltração no teto', title: 'Mancha no teto',
  text: 'Apareceu uma mancha no teto do banheiro com o formato exato do mapa do Brasil. Ela cresce. Já chegou no Paraguai.',
  choices: [
    { t: 'Falar com o vizinho de cima', fx: () => { if (B.chance(sorte(0.5))) { B.stat('hap', 3); return ok('O vizinho pagou o conserto e ainda te deu um pote de doce de leite. Raro como eclipse.'); } B.money(-P(600)); B.stat('hap', -3); return ruim(`Ele jurou que o problema é seu. O encanador disse "é complicado" e cobrou ${R$(P(600))} pela frase.`); } },
    { t: 'Pintar por cima', fx: () => { B.money(-P(80)); B.stat('hap', -1); return 'Você pintou. Em três semanas o Brasil voltou. Agora com a Argentina.'; } },
    { t: 'Dar um nome pra mancha', fx: () => { B.stat('hap', 2); B.stat('hea', -2); return 'Você batizou a mancha de Jurema. Ela faz parte da família agora. O mofo também.'; } }
  ]
});

EV({
  id: 'ya_casa_quebra', min: 18, max: 35, p: 0.04, cd: 3,
  cond: () => sozinho(),
  icon: '🔧', title: 'Pequenas tragédias',
  fx: () => { B.stat('hap', -1); return B.pick([
    'A descarga resolveu ter vida própria e passou a madrugada enchendo e esvaziando. Você dormiu ouvindo uma cachoeira.',
    'O chuveiro queimou numa manhã de 9 graus. Seu grito foi ouvido no quarteirão inteiro.',
    'A internet caiu por três dias. Você descobriu que seu apartamento tem uma varanda.',
    'A lâmpada da cozinha queimou e você levou dois meses pra trocar. Aprendeu a cozinhar com a luz da geladeira.'
  ]); }
});

EV({
  id: 'ya_lavanderia', min: 18, max: 30, p: 0.05,
  cond: () => sozinho(),
  icon: '🧺', title: 'Lavanderia',
  fx: () => B.pick([
    'Você lavou uma meia vermelha junto com as roupas brancas. Agora seu guarda-roupa é todo rosa-bebê. Até que combina.',
    'Você descobriu que a máquina de lavar tem mais de um botão. Foram quatro anos usando só o "rápido".',
    'Você passou uma camisa pela primeira vez. Ficou com uma marca de ferro em formato de barquinho.'
  ])
});

EV({
  id: 'ya_mercado_sozinho', min: 18, max: 30, p: 0.06,
  cond: () => sozinho(),
  icon: '🛒', title: 'Compra do mês',
  fx: () => `Primeira compra do mês sozinh${B.o()}: quatro tipos de biscoito, um queijo caro, um abacaxi por impulso e nenhum arroz. A vida adulta tem curva de aprendizado.`
});

// ---------- mini-saga: a planta ----------
EV({
  id: 'ya_planta_1', min: 18, max: 35, p: 0.04,
  cond: () => sozinho(),
  icon: '🪴', dx: 'A primeira planta da casa', title: 'Uma planta pra casa',
  text: 'Você decidiu que a casa precisa de "uma energia verde". Na floricultura, o vendedor jura que todas as plantas são impossíveis de matar.',
  choices: [
    { t: 'Uma suculenta', fx: () => { marca('ya_planta'); B.setFlag('ya_planta_tipo', 'suculenta'); B.skill('jardinagem', 2); B.stat('hap', 2); return 'Você levou uma suculenta e batizou de Sueli. Ela parece calma. Por enquanto.'; } },
    { t: () => `Uma samambaia gigante (${R$(P(120))})`, cond: () => B.cash() >= P(120), fx: () => { B.money(-P(120)); marca('ya_planta'); B.setFlag('ya_planta_tipo', 'samambaia'); B.skill('jardinagem', 2); B.stat('hap', 3); return 'A samambaia ocupa meia sala. Você se sente dentro de uma novela antiga.'; } },
    { t: 'Um cacto (impossível errar)', fx: () => { marca('ya_planta'); B.setFlag('ya_planta_tipo', 'cacto'); B.skill('jardinagem', 1); return 'Você levou um cacto. O vendedor riu baixinho enquanto embrulhava.'; } },
    { t: 'Uma de plástico', fx: () => { B.stat('hap', 1); return 'Planta de plástico: zero manutenção, 100% de julgamento das visitas.'; } }
  ]
});

EV({
  id: 'ya_planta_2', min: 18, max: 40, p: 0.45,
  cond: () => passou('ya_planta', 1),
  _t: G => { G.flags.ya_planta = G.year - 1; G.flags.ya_planta_tipo = B.pick(['suculenta', 'samambaia', 'cacto']); },
  icon: '🥀', title: 'Notícias da planta',
  fx: () => {
    const tipo = B.flag('ya_planta_tipo') || 'cacto';
    const vive = B.chance(Math.min(0.85, 0.3 + B.skill('jardinagem') / 100 + (B.trait('esforcado') ? 0.15 : 0)));
    B.setFlag('ya_planta', 'fim');
    if (vive) {
      B.stat('hap', 4); B.skill('jardinagem', 3);
      return ok({ suculenta: 'Sueli, a suculenta, sobreviveu e deu filhotes. Agora você distribui mudas como quem distribui santinho.', samambaia: 'A samambaia cresceu tanto que quase pediu CPF. As visitas tiram foto com ela.', cacto: 'O cacto floresceu! Uma flor rosa, por um dia só. Você tirou 200 fotos e chorou um pouquinho.' }[tipo]);
    }
    B.stat('hap', -2);
    return { suculenta: 'Sueli, a suculenta, morreu afogada. Você regava todo dia, "por amor".', samambaia: 'A samambaia secou numa semana de férias. Quando você voltou, ela tinha virado palha decorativa.', cacto: 'Você conseguiu matar um cacto. O vendedor da floricultura ficou sabendo e não ficou surpreso.' }[tipo];
  }
});

// ---------- pets de apartamento ----------
const NOMES_GATO = ['Fanta', 'Cenoura', 'Tang', 'Laranjinha', 'Mostarda', 'Nugget'];
EV({
  id: 'ya_gato_escada', min: 18, max: 35, p: 0.04,
  cond: G => sozinho() && B.npcs('pet').length < 2 && (!B.sys.home || !B.sys.home.predio || B.sys.home.predio(G)), // escada, porteiro e regulamento: só em prédio
  icon: '🐈', title: 'O filhote da escada',
  text: () => `Um filhote de gato miando na escada do prédio, sozinho e molhado. Detalhe: ${B.G.rent && !B.G.home ? 'o seu contrato de aluguel proíbe animais' : 'o regulamento do condomínio proíbe animais'}.`,
  choices: [
    { t: 'Levar pra casa escondido', fx: () => { const p = B.addPet({ species: 'Gato', age: 0, name: B.pick(['Escadinha', 'Degrau', 'Corrimão', 'Clandestino']) }); B.stat('hap', 8); B.stat('karma', 3); if (B.chance(0.4)) return `O porteiro descobriu ${p.first} em uma semana. Em vez de contar, virou padrinho e leva petisco todo dia.`; return ok(`Você adotou ${p.first}. Agora fala "não tem gato nenhum aqui" com convicção pra qualquer pessoa que bate na porta.`); } },
    { t: 'Achar um lar pra ele', fx: () => { B.stat('karma', 5); B.stat('hap', 3); return ok('Você postou no grupo do bairro e em duas horas uma família apaixonada veio buscar. Às vezes você ainda recebe fotos dele.'); } },
    { t: 'Deixar um pote de leite e torcer', fx: () => { B.stat('hap', -2); return 'No dia seguinte o filhote tinha sumido. Você nunca soube pra onde ele foi, e isso ainda te incomoda.'; } }
  ]
});

EV({
  id: 'ya_cachorro_late', min: 18, max: 35, p: 0.04, cd: 4,
  cond: () => sozinho() && !!pet('Cachorro'),
  _t: G => { if (!pet('Cachorro')) B.addPet({ species: 'Cachorro' }); if (!sozinho()) G.rent = { name: 'Quitinete no centro', cost: 14000 }; },
  setup: () => { const d = pet('Cachorro'); return d ? { d } : null; },
  icon: '🐶', title: 'Latido solitário',
  text: (G, c) => `${B.first(c.d)} late sem parar quando você sai. ${B.emPredio() ? 'O condomínio mandou uma advertência' : 'O vizinho da frente mandou um bilhete'}, e a vizinha, um áudio de seis minutos.`,
  choices: [
    { t: () => `Contratar um passeador (${R$(P(1500))})`, cond: () => B.cash() >= P(1500), fx: (G, c) => { B.money(-P(1500)); B.bond(c.d, 8); return ok(`O passeador leva ${B.first(c.d)} junto com mais nove cachorros. Volta exaust${B.gp(c.d, 'o', 'a')}, feliz e chei${B.gp(c.d, 'o', 'a')} de amigos.`); } },
    { t: 'Deixar a TV num canal de bichos', fx: (G, c) => { if (B.chance(0.5)) { B.stat('hap', 3); return ok(`Funcionou! Agora ${B.first(c.d)} só late quando aparece leão.`); } B.stat('hap', -2); return ruim(`${B.first(c.d)} aprendeu a uivar com os lobos do documentário. Piorou bastante.`); } },
    { t: 'Levar um bolo pra vizinha', fx: (G, c) => { B.stat('karma', 2); if (B.chance(0.6)) { B.bond(c.d, 4); return ok(`A vizinha virou fã de ${B.first(c.d)}. Agora é ela que pede pra cuidar quando você viaja.`); } return 'Ela aceitou o bolo e mandou outro áudio. Agora de oito minutos.'; } }
  ]
});

EV({
  id: 'ya_cheiro_vizinho', min: 18, max: 35, p: 0.04,
  cond: () => sozinho(),
  icon: '🍲', title: 'O cheiro do domingo',
  fx: () => B.pick([
    'Todo domingo, o vizinho cozinha algo com um cheiro maravilhoso. Você nunca soube o que é, mas já sonhou com isso três vezes.',
    'O vizinho do lado faz pão caseiro às 6h da manhã. Você acorda com fome e com inveja.',
    B.emPredio() ? 'Alguém no prédio frita peixe toda sexta. O corredor inteiro sabe o cardápio, e o elevador também.' : 'Alguém na rua frita peixe toda sexta. O quarteirão inteiro sabe o cardápio, e os gatos também.'
  ])
});

// ======================================================================
// DIVIDIR APÊ E BOLETOS
// ======================================================================

// ---------- mini-saga: colega de apê ----------
EV({
  id: 'ya_colega_1', min: 18, max: 32, p: 0.04,
  cond: G => sozinho() && !B.spouse() && !G.home && !B.flag('ya_colega') && B.comum(G),
  icon: '🧑‍🤝‍🧑', title: 'Procura-se colega de apê',
  text: 'O aluguel tá pesado. Dividir o apê cortaria a conta pela metade. Candidatos: um amigo de longa data ou alguém do grupo "Divido Apê" que se descreve como "tranquilo, só toco tuba às vezes".',
  choices: [
    { t: 'Chamar um amigo', cond: () => B.friends().length > 0, fx: () => { const f = amigo(); B.setFlag('ya_colega', f.id); marca('ya_colega_ano'); B.money(P(3000)); B.stat('hap', 3); return `Você e ${B.first(f)} viraram colegas de apê. O que pode dar errado entre amigos? (Tudo. Mas também nada.)`; } },
    { t: 'Topar a pessoa da tuba', fx: () => { const r = novoAmigo({ bond: 40 }); B.setFlag('ya_colega', r.id); marca('ya_colega_ano'); B.money(P(3000)); return `${B.first(r)} se mudou com três malas e uma tuba. ${B.gp(r, 'Ele', 'Ela')} é gente boa. A tuba, nem tanto.`; } },
    { t: () => `Continuar sozinh${B.o()}`, fx: () => { B.stat('hap', 1); return 'Você preferiu pagar caro pela paz de ninguém comer o seu iogurte.'; } }
  ]
});

EV({
  id: 'ya_colega_2', min: 19, max: 36, p: 0.4,
  cond: G => passou('ya_colega_ano', 1) && !!colega() && !B.spouse() && (!B.sys.home || !B.sys.home.perto || B.sys.home.perto(G, colega())), // quem casou ou mudou de país já não divide o apê
  _t: G => { const r = novoAmigo(); G.flags.ya_colega = r.id; G.flags.ya_colega_ano = G.year - 1; },
  setup: () => { const r = colega(); return r ? { r, k: B.pick(['nunca paga a conta de luz e diz que "o app do banco tá fora do ar"', 'trouxe o crush pra morar junto sem avisar. Já tem até escova de dente extra na pia', 'come a sua comida e repõe com versões genéricas. Seu requeijão virou "creme lácteo sabor requeijão"', 'faz live de madrugada cantando pra três espectadores']) } : null; },
  icon: '🧽', dx: 'Climão com colega de apê', title: 'Climão no apê',
  text: (G, c) => `${B.first(c.r)}, ${B.gp(c.r, 'seu colega', 'sua colega')} de apê, ${c.k}.`,
  choices: [
    { t: 'Conversa franca', fx: (G, c) => { if (B.chance(B.trait('carismatico') ? 0.75 : 0.5)) { B.bond(c.r, 8); return ok('Vocês conversaram como adultos. Teve até planilha colorida. Funcionou!'); } B.bond(c.r, -10); return ruim('A conversa virou briga sobre quem lavou a panela na Copa passada. Clima de reality show.'); } },
    { t: 'Bilhetes passivo-agressivos', fx: (G, c) => { B.bond(c.r, -6); B.stat('hap', 2); return '"Alguém comeu meu iogurte :) :)". A guerra dos bilhetes na geladeira durou meses. Você venceu no quesito caligrafia.'; } },
    { t: (G, c) => `Pedir pra ${B.first(c.r)} sair do apê`, fx: (G, c) => { B.bond(c.r, -15); B.setFlag('ya_colega', false); B.money(-P(2000)); return `${B.first(c.r)} saiu levando a TV, que, descobriu-se, era ${dele(c.r)}. A paz voltou. A TV, não.`; } },
    { t: 'Deixar pra lá', fx: (G, c) => { if (B.chance(0.4)) { c.r.rel = 'melhoramigo'; B.bond(c.r, 15); B.stat('hap', 5); return ok(`Contra todas as probabilidades, você e ${B.first(c.r)} viraram ${B.me().g === 'f' && c.r.g === 'f' ? 'melhores amigas' : 'melhores amigos'}. O problema continua, mas agora é engraçado.`); } B.stat('hap', -4); return ruim('Você deixou pra lá. O problema não foi embora. Agora ele tem até nome e aniversário.'); } }
  ]
});

EV({
  id: 'ya_planilha', min: 18, max: 35, p: 0.04, cd: 3,
  cond: G => (!!G.rent || !!colega()) && B.comum(G),
  icon: '📊', title: 'A planilha',
  fx: () => B.pick([
    'A planilha de contas do apê tem 14 abas, gráficos e uma célula vermelha dizendo que alguém te deve três reais e quarenta e sete centavos há dois anos.',
    'Vocês dividiram a conta de luz por cômodo, por hora de uso e por tomada. Levou mais tempo do que pagar a conta.',
    'Você criou uma vaquinha pro papel higiênico. Arrecadou um real e um "depois te passo".'
  ])
});

EV({
  id: 'ya_dia_10', min: 18, max: 35, p: 0.05, cd: 3,
  cond: G => sozinho() && B.comum(G) && (G.money || 0) < P(150000),
  icon: '🧾', title: 'Dia 10',
  fx: () => {
    const i = B.rand(0, 3);
    if (i === 3 && B.cash() >= P(200)) { B.money(-P(200)); return 'Você digitou o código de barras errado e pagou o boleto do vizinho. O vizinho agradeceu. Muito.'; }
    return [
      'Dia 10: aluguel, luz, internet, celular e cartão vencendo juntos. Você olhou o saldo, o saldo olhou de volta. Ninguém piscou.',
      'Você pagou todos os boletos do mês em dia e o banco te mandou um e-mail de parabéns. No rodapé, oferecia um empréstimo.',
      'A internet veio mais cara "por reajuste". Você ligou pra cancelar, ganhou desconto e desligou se sentindo um gênio da negociação.'
    ][Math.min(i, 2)];
  }
});

EV({
  id: 'ya_assinaturas', min: 20, max: 35, p: 0.04, cd: 4,
  icon: '📺', title: 'Assinaturas fantasmas',
  text: 'Revisando o extrato, você descobriu que paga Bobflix, BoboMusic, BoboPrime, um app de meditação que usou uma vez e um "Clube do Queijo" que você nem lembra de ter assinado.',
  choices: [
    { t: 'Cancelar tudo', fx: () => { B.money(P(1800)); B.stat('hap', -2); return `Duas horas de música de espera depois, tudo cancelado. Você economizou ${R$(P(1800))} no ano. Sente falta do queijo.`; } },
    { t: 'Cancelar só o queijo', fx: () => { B.money(P(500)); return 'O queijo se foi. O resto fica: vida sem série é vida?'; } },
    { t: 'Manter tudo, você merece', fx: () => { B.money(-P(600)); B.stat('hap', B.trait('gastador') ? 6 : 3); return 'Você manteve tudo. Agora assiste série ouvindo música, meditando e comendo queijo. Ao mesmo tempo.'; } }
  ]
});

// ======================================================================
// DINHEIRO: CARTÃO, SERASA, GOLPES E COACHES
// ======================================================================

// ---------- mini-saga: o primeiro cartão ----------
EV({
  id: 'ya_cartao_1', min: 18, max: 26, p: 0.06,
  icon: '💳', title: 'Cartão pré-aprovado',
  text: () => `O BoboBank ligou animadíssimo: você tem um cartão de crédito PRÉ-APROVADO, com limite de ${R$(P(800))}! O atendente parece mais feliz que você.`,
  choices: [
    { t: 'Aceitar e usar com sabedoria', fx: () => { marca('ya_cartao'); B.money(-P(150)); return 'Você guardou o cartão na gaveta "pra emergências". A primeira emergência foi um rodízio de pizza.'; } },
    { t: 'Aceitar e parcelar uma TV em 12x', fx: () => { marca('ya_cartao'); B.money(-P(2400)); B.stat('hap', B.trait('gastador') ? 9 : 5); B.addItem({ kind: 'gadget', name: 'TV de 55" parcelada', icon: '📺', value: P(1500), price: P(2400) }); return 'TV nova de 55 polegadas! As parcelas vão te acompanhar como uma série de 12 temporadas.'; } },
    { t: 'Recusar: cartão é coisa do capeta', fx: () => { B.stat('hap', B.trait('economico') ? 4 : 1); return 'Você recusou. Seu avô ficaria orgulhoso. O atendente ligou mais nove vezes naquele mês.'; } }
  ]
});

EV({
  id: 'ya_cartao_2', min: 19, max: 35, p: 0.35,
  cond: () => passou('ya_cartao', 1),
  _t: G => { G.flags.ya_cartao = G.year - 1; },
  icon: '🎊', title: 'Limite aumentado!',
  text: () => `Parabéns! Seu limite subiu para ${R$(P(12000))}. O app do banco soltou confete na tela. Você sente algo perigoso: poder.`,
  choices: [
    { t: 'Comprar aquele celular novo', fx: () => { B.money(-P(6000)); B.stat('hap', B.trait('gastador') ? 10 : 6); B.addItem({ kind: 'gadget', name: 'Celular iBobo novinho', icon: '📱', value: P(4500), price: P(6000) }); return 'iBobo novinho na mão e dez parcelas no cartão. A câmera é tão boa que dá pra ver o seu extrato chorando.'; } },
    { t: 'Pedir pra BAIXAR o limite', fx: () => { B.stat('hap', 2); B.stat('int', 1); return ok('O atendente ficou cinco segundos em silêncio. Ninguém nunca tinha pedido isso. Você virou lenda no BoboBank.'); } },
    { t: 'Viagem em 10x "sem juros"', fx: () => { B.money(-P(5000)); B.stat('hap', B.trait('aventureiro') ? 14 : 9); return `Você foi pra praia parcelad${B.o()}. Voltou bronzead${B.o()} e com nove parcelas de saudade.`; } }
  ]
});

EV({
  id: 'ya_serasa_robo', min: 18, max: 35, p: 0.08, cd: 3,
  cond: G => !!G.flags.serasa,
  icon: '📞', title: 'Cobrança',
  fx: () => { B.stat('hap', -1); return B.pick([
    'A robô da cobrança te liga tanto que vocês já têm intimidade. Ela se chama Kátia. Você pergunta como foi o fim de semana dela.',
    'Você recebeu 11 SMS de "proposta imperdível de renegociação". Um tinha 98% de desconto. Era golpe. Os outros também.',
    'Seu nome está tão sujo que o Bobasa te mandou cartão de Natal.'
  ]); }
});

EV({
  id: 'ya_crediario', min: 18, max: 35, p: 0.06, cd: 4,
  cond: G => !!G.flags.serasa,
  icon: '🛋️', title: 'Crediário negado',
  text: 'Você tentou comprar um sofá em 18x. A vendedora digitou seu CPF e fez cara de quem viu um fantasma.',
  choices: [
    { t: 'Pedir pra sua mãe comprar no nome dela', cond: () => !!mae(), fx: () => { B.bond(mae(), -5); B.stat('hap', 3); return 'Sua mãe comprou no nome dela. Você vai ouvir falar desse sofá em todo Natal até o fim dos tempos.'; } },
    { t: 'Sentar no chão com dignidade', fx: () => { B.stat('hap', -2); return 'Almofadas no chão: você chama de "estilo japonês minimalista". As visitas chamam de "cadê o sofá?".'; } },
    { t: 'Ir ao feirão Limpa Nome', fx: () => { const d = Math.round(-B.cash() * 0.3); B.stat('hea', -1); if (d > 0) { B.money(d); return ok('Fila de quatro horas, senha 847 e 30% de desconto na dívida. Você saiu com o nome mais limpinho e o pé latejando.'); } return 'Fila de quatro horas, senha 847. Na sua vez, a atendente disse que já estava tudo quase resolvido. Ufa?'; } }
  ]
});

EV({
  id: 'ya_vaga_falsa', min: 18, max: 32, p: 0.05,
  icon: '🚀', title: 'Renda fácil',
  text: () => `Mensagem no ZapZap: "Oportunidade! Ganhe ${R$(P(500))} por dia só curtindo vídeos! Taxa de ativação: ${R$(P(150))}." Tem até emoji de foguete.`,
  choices: [
    { t: 'Pagar a taxa, foguete não mente', fx: () => { B.money(-P(150)); B.incFlag('ya_golpes'); if (B.chance(0.5)) { B.money(-P(600)); B.stat('hap', -8); return ruim(`Você curtiu 200 vídeos e "ganhou" uma fortuna no painel. Pra sacar, precisava pagar mais ${R$(P(600))}. Pagou. O foguete decolou com o seu dinheiro.`); } B.stat('hap', -5); return ruim('Você curtiu vídeos por três dias. Aí o grupo sumiu, o site sumiu e o foguete sumiu. Era golpe. Sempre é.'); } },
    { t: 'Pedir o CNPJ da empresa', fx: () => { B.stat('hap', 2); B.stat('int', 1); return ok('O "recrutador" mandou o CNPJ de uma padaria em Itaquaquecetuba. Golpe desmascarado.'); } },
    { t: 'Responder com um currículo absurdo', fx: () => { if (B.chance(B.trait('malandro') ? 0.75 : 0.5)) { B.followers(B.rand(100, 2500)); B.stat('hap', 5); return ok(`Você se apresentou como "curtid${B.g('or sênior', 'ora sênior')} com 15 anos de experiência". O golpista te bloqueou. O print bombou no Bobogram.`); } B.stat('hap', -1); return 'O golpista não entendeu a piada e te colocou em 40 grupos de "renda extra". Você passou a semana saindo de grupo.'; } }
  ]
});

EV({
  id: 'ya_kit_canetas', min: 18, max: 35, p: 0.04,
  cond: G => !B.hasJob() && B.comum(G),
  icon: '🖊️', title: 'Trabalhe em casa!',
  text: () => `Anúncio no poste: "TRABALHE EM CASA MONTANDO CANETAS! GANHE ATÉ ${R$(P(4000))} POR MÊS!". Pra começar, é só comprar o kit inicial de ${R$(P(250))}.`,
  choices: [
    { t: 'Comprar o kit', fx: () => { B.money(-P(250)); B.stat('hap', -4); B.incFlag('ya_golpes'); B.addItem({ kind: 'item', name: 'Três mil canetas montadas', icon: '🖊️', value: P(30) }); return ruim('Chegaram três mil canetas desmontadas. Você montou todas em duas semanas. A empresa sumiu. Agora você tem caneta até o fim da vida.'); } },
    { t: 'Ligar pra perguntar', fx: () => 'Atendeu uma senhora que disse "aqui é uma borracharia" e desligou. O anúncio continua no poste.' },
    { t: 'Arrancar o anúncio do poste', fx: () => { B.stat('karma', 2); return 'Você arrancou o anúncio. No dia seguinte tinha outro no lugar: "monte prendedores de roupa em casa".'; } }
  ]
});

// ---------- mini-saga: o coach e o day trade ----------
EV({
  id: 'ya_coach_1', min: 20, max: 35, p: 0.04,
  icon: '🕴️', dx: 'A mentoria milionária', title: 'Mentoria milionária',
  text: () => `Um coach de 22 anos, de terno sem meia e carro esportivo alugado ao fundo, vende o curso "Do Zero ao Milhão em 30 Dias" por ${R$(P(1997))}. "Últimas vagas", diz ele, pela 400ª vez.`,
  choices: [
    { t: 'Comprar o curso', cond: () => B.cash() >= P(1997), fx: () => { B.money(-P(1997)); marca('ya_coach'); B.stat('hap', -3); return ruim('O curso tinha 40 horas de vídeo. Trinta e nove eram ele falando de "mindset" na beira da piscina. A última ensinava a vender o curso.'); } },
    { t: 'Assistir só à live gratuita', fx: () => { marca('ya_coach'); return 'Na live grátis você aprendeu que "o dinheiro está na sua mente". Conferiu a mente: vazia, mas pelo menos de graça.'; } },
    { t: 'Investir no Tesouro, sem graça mesmo', fx: G => { B.stat('int', 2); const v = P(1000); if (B.pay(v)) { G.invest = G.invest || { stocks: {}, crypto: {} }; G.invest.tes = (G.invest.tes || 0) + v; return ok(`Você colocou ${R$(v)} no Tesouro Bobo Direto. Chato, seguro, e o coach nunca vai te convidar pra piscina.`); } return 'Você abriu o app do banco pra investir e descobriu que não tinha o que investir. Mas a intenção foi muito madura.'; } }
  ]
});

EV({
  id: 'ya_coach_2', min: 21, max: 36, p: 0.35,
  cond: () => passou('ya_coach', 1),
  _t: G => { G.flags.ya_coach = G.year - 1; },
  icon: '📈', title: 'Day trade',
  text: () => `Inspirad${B.o()} pelo coach, você baixou um app de day trade. Gráficos coloridos, setinhas piscando e um botão verde gigante escrito COMPRAR.`,
  choices: [
    { t: () => `Apostar ${R$(P(3000))}`, cond: () => B.cash() >= P(3000), fx: () => { if (B.chance(sorte(0.25))) { const v = P(B.rand(2000, 6000)); B.money(v); B.stat('hap', 6); return ok(`Você lucrou ${R$(v)}! Por pura sorte. Agora acha que é gênio, o que é o primeiro passo pro prejuízo.`); } B.money(-P(3000)); B.stat('hap', -6); return ruim('Você comprou na alta, vendeu na baixa e terminou o dia explicando "volatilidade" pra ' + B.vovo('sua tia') + '.'); } },
    { t: 'Usar o simulador', fx: () => { B.stat('int', 2); return 'No simulador você perdeu um milhão de reais de mentirinha em três dias. Lição aprendida a preço de banana.'; } },
    { t: 'Desinstalar e tomar um sorvete', fx: () => { B.stat('hap', 3); return ok('Você desinstalou o app, tomou um sorvete. Na semana seguinte o app sumiu da loja, com o dinheiro de quem ficou.'); } }
  ]
});

EV({
  id: 'ya_emprestar_nome', min: 18, max: 35, p: 0.03,
  setup: () => { const f = amigo(); return f ? { f } : null; },
  icon: '🪪', title: 'Empresta o nome?',
  text: (G, c) => `${Quem(c.f)} pediu pra fazer um plano de celular no seu nome: "É só por uns meses, tô com o nome sujo, mas pago certinho, juro!"`,
  choices: [
    { t: 'Emprestar, amizade é tudo', fx: (G, c) => { if (B.chance(sorte(0.45))) { B.bond(c.f, 10); return ok(`${B.first(c.f)} pagou tudo certinho. Ufa! Você ainda acorda suando às vezes.`); } B.money(-P(3500)); B.bond(c.f, -20); B.stat('hap', -6); return ruim(`${B.first(c.f)} parou de pagar no terceiro mês e de responder no quarto. Agora a dívida é sua. E o plano tinha cinco linhas.`); } },
    { t: 'Recusar com jeitinho', fx: (G, c) => { B.bond(c.f, -4); return `Você disse que ${B.npcs('mae').length ? 'sua mãe' : 'o seu contador'} não deixa. Aos ${B.age()} anos. ${B.first(c.f)} disse que entendia, porque com ${B.gp(c.f, 'ele', 'ela')} é igual.`; } },
    { t: 'Ajudar a limpar o nome', fx: (G, c) => { B.bond(c.f, 6); B.stat('karma', 3); return ok(`Você foi com ${B.first(c.f)} no feirão Limpa Nome. Foram três horas de fila. A dívida era de ${R$(P(43))}, numa locadora que já fechou.`); } }
  ]
});

EV({
  id: 'ya_pix_amigo', min: 20, max: 35, p: 0.04,
  setup: () => { const f = amigo(); return f ? { f, v: P(400) } : null; },
  icon: '🏖️', title: 'Cadê meu Pix?',
  text: (G, c) => `${Quem(c.f)} te deve ${R$(c.v)} há oito meses. Hoje ${ele(c.f)} postou foto em Morro de São Bobo, de chapéu e caipirinha na mão.`,
  choices: [
    { t: 'Cobrar no privado, com educação', fx: (G, c) => { if (B.chance(0.6)) { B.money(c.v); return ok(`${B.first(c.f)} pagou na hora, com um "nossa, tinha esquecido!". Tinha nada.`); } return 'Respondeu "semana que vem te passo". Isso foi há três semanas que vem.'; } },
    { t: 'Comentar na foto: "e o meu Pix?"', fx: (G, c) => { if (B.chance(0.5)) { B.money(c.v); B.bond(c.f, -8); return 'O Pix caiu em quatro minutos. A amizade, em queda livre.'; } B.bond(c.f, -15); B.stat('hap', 2); return 'O comentário ganhou 40 curtidas, várias de outros credores. O dinheiro não veio, mas a união dos credores foi linda.'; } },
    { t: 'Considerar um presente', fx: () => { B.stat('karma', 2); B.stat('hap', -1); return 'Você decidiu que a paz vale o valor. Valeu? Pergunta difícil.'; } }
  ]
});

EV({
  id: 'ya_carreto', min: 18, max: 35, p: 0.12,
  cond: G => recemMudou() && B.comum(G),
  setup: G => (G.evDone.ya_mudanca_mae === G.me.age ? null : {}),
  icon: '🚚', title: 'O carreto do primo',
  text: G => `Pra economizar na mudança, você contratou o carreto de um primo de um amigo. Ele chegou numa perua ${G.year - 37}, sem corda, e perguntou: "cadê os ajudantes?". O ajudante era você.`,
  choices: [
    { t: 'Encarar o sofá na escada', fx: () => { if (B.chance(B.trait('atleta') ? 0.7 : 0.45)) { B.stat('hea', -1); B.stat('hap', 3); return ok(`Depois de 40 minutos, três "pra você, pra mim" e uma reza, o sofá entrou. Você se sentiu ${B.g('um herói grego', 'uma heroína grega')}.`); } B.stat('hea', -5); return ruim('O sofá entalou no terceiro andar e ficou lá por dois dias. Os vizinhos passavam por cima dele pedindo licença.'); } },
    { t: () => `Chamar uma transportadora de verdade (${R$(P(900))})`, cond: () => B.cash() >= P(900), fx: () => { B.money(-P(900)); B.stat('hap', 2); return 'Dois profissionais embrulharam até seus copos. A perua foi embora ofendida, mas você chegou inteir' + B.o() + '.'; } },
    { t: 'Pagar a pizza dos amigos pra ajudarem', fx: () => { B.money(-P(200)); B.friends().forEach(p => B.bond(p, 3)); return 'Seis amigos, duas pizzas e uma caixa de "frágil" que alguém sentou em cima. A mudança virou festa.'; } }
  ]
});

EV({
  id: 'ya_reserva', min: 22, max: 35, p: 0.04, cd: 4,
  cond: G => (G.money || 0) < P(150000),
  icon: '🐷', title: 'Finanças pessoais',
  fx: () => B.trait('economico') ? 'Você economizou o mês inteiro e se recompensou com... nada. Pão-durismo nível mestre.' : B.pick([
    'Você finalmente montou uma reserva de emergência. A primeira emergência foi uma promoção de passagens. Reserva: zerada.',
    'Você abriu uma planilha de finanças pessoais e fechou em quatro minutos. Encarar os números exige uma coragem que você ainda não tem.',
    'Você instalou um app de controle de gastos. Ele te mandou uma notificação: "Tudo bem por aí?". Não estava.'
  ])
});

// ======================================================================
// O PRIMEIRO CARRO VELHO
// ======================================================================

const carroVelho = v => { const c = B.addItem({ kind: 'carro', name: `Sedã ${B.G.year - 23} "único dono"`, icon: '🚗', value: v, price: v, cond: B.rand(30, 55), cat: 'velho', cpiAt: B.G.cpi }); marca('ya_carro'); return c; };

EV({
  id: 'ya_carro_1', min: 18, max: 30, p: 0.04,
  cond: () => !carro(),
  icon: '🚗', dx: 'O carro usado de único dono', title: 'Único dono',
  text: () => `O tio de um conhecido vende um sedã ${B.G.year - 23}, "único dono, nunca bateu, só tem um barulhinho". Preço: ${R$(P(11000))}.`,
  choices: [
    { t: 'Comprar à vista', cond: () => B.cash() >= P(11000), fx: () => { B.money(-P(11000)); carroVelho(P(11000)); B.stat('hap', 8); return ok('O carro é seu! A chave vem num chaveiro de pelúcia. O "barulhinho" é um gemido metálico em toda curva.'); } },
    { t: 'Chorar o preço', cond: () => B.cash() >= P(8000), fx: () => { if (B.chance(B.trait('malandro') || B.trait('carismatico') ? 0.7 : 0.4)) { B.money(-P(8000)); carroVelho(P(8000)); B.stat('hap', 8); return ok(`Você chorou tanto que o tio baixou pra ${R$(P(8000))} e ainda deixou o tapete de bolinha.`); } return ruim('O tio se ofendeu: "esse carro é da família!". Vendeu pra outra pessoa no dia seguinte.'); } },
    { t: 'Financiar em 48x', cond: () => temRenda(), fx: () => { B.money(-P(14000)); carroVelho(P(11000)); B.stat('hap', 5); return 'Financiou em 48x. Vai pagar o preço de quase dois carros, mas tem um. Mais ou menos.'; } },
    { t: 'Continuar de ônibus', fx: () => 'Você seguiu de ônibus. Já sabe o nome do motorista e quem desce em cada ponto.' }
  ]
});

EV({
  id: 'ya_carro_2', min: 19, max: 36, p: 0.4,
  cond: () => passou('ya_carro', 1) && !!carro(),
  _t: G => { carroVelho(P(9000)); G.flags.ya_carro = G.year - 1; },
  setup: () => { const car = (B.G.assets || []).find(a => a && a.kind === 'carro' && a.cat === 'velho') || carro(); return car ? { car, s: B.pick(['um "tec-tec-tec" no ritmo do pisca-alerta', 'um assobio agudo acima de 60 km/h', 'um cheiro de queimado que só aparece na subida', 'um "clonc" toda vez que passa num quebra-molas']) } : null; },
  icon: '🔧', dx: 'O barulhinho do carro', title: 'O barulhinho',
  text: (G, c) => `Seu carro começou a fazer ${c.s}. O mecânico olhou e disse a frase mais temida do Brasil: "Ih...".`,
  choices: [
    { t: () => `Arrumar tudo direito (${R$(P(2500))})`, cond: () => B.cash() >= P(2500), fx: (G, c) => { B.money(-P(2500)); c.car.cond = Math.max(c.car.cond || 0, 85); return ok('Peças trocadas, carro tinindo. O mecânico ainda achou "umas coisinhas" pro mês que vem.'); } },
    { t: 'Gambiarra com arame e fé', fx: (G, c) => { if (B.chance(sorte(0.5))) { c.car.cond = B.clamp((c.car.cond || 50) - 10, 6, 100); B.stat('hap', 2); return 'O arame segurou! O carro anda, mesmo fazendo barulho de liquidificador.'; } c.car.cond = 10; B.stat('hap', -6); return ruim('O carro morreu no meio da ponte, na hora do rush. Você empurrou com três desconhecidos e um vendedor de bala.'); } },
    { t: 'Vender pra próxima vítima', fx: (G, c) => { const v = Math.max(P(1000), Math.round((c.car.value || P(5000)) * 0.7)); B.G.assets = B.G.assets.filter(a => a !== c.car); B.money(v); return `Você vendeu por ${R$(v)} pra um rapaz com o mesmo sorriso que você tinha. Ele ligou duas vezes naquela semana. Você deixou tocar.`; } }
  ]
});

EV({
  id: 'ya_caronas', min: 18, max: 35, p: 0.04, cd: 4,
  cond: G => !!carro() && !!(G.licenses && G.licenses.carro) && B.friends().length > 0,
  setup: () => { const f = amigo(); return f ? { f } : null; },
  icon: '🚙', title: 'Motorista da turma',
  text: (G, c) => `Desde que você tem carro, virou motorista oficial da turma. ${B.first(c.f)} já te chama de "motora" e senta no banco da frente sem perguntar.`,
  choices: [
    { t: 'Cobrar a gasolina de todo mundo', fx: () => { B.money(P(400)); B.friends().forEach(f => B.bond(f, -2)); return 'Você criou uma tabela de rateio por quilômetro. Te chamam de "Ubobo Pão-Duro", mas o tanque está cheio.'; } },
    { t: 'Levar todo mundo de graça', fx: () => { B.money(-P(300)); B.friends().forEach(f => B.bond(f, 4)); B.stat('karma', 2); return ok(`Você é ${B.g('o herói', 'a heroína')} da madrugada. O carro cheira a batata frita e alguém esqueceu um sapato no banco de trás.`); } },
    { t: 'Dizer que o carro quebrou', fx: () => { B.stat('hap', 2); B.stat('karma', -1); return 'Você inventou que o carro está na oficina. Há sete meses. Ninguém pergunta mais.'; } }
  ]
});

EV({
  id: 'ya_carro_ritual', min: 18, max: 35, p: 0.06, cd: 3,
  cond: () => { const c = carro(); return !!c && (c.cond || 0) < 50; },
  icon: '🚘', title: 'Carro guerreiro',
  fx: () => B.pick([
    'Seu carro só pega se você virar a chave duas vezes, bater no painel e dizer "vai, guerreiro".',
    'O vidro do motorista não sobe mais. Você colou um saco plástico e chama de "teto solar lateral".',
    'O rádio do carro só pega uma estação: uma rádio de bolero. Você já canta junto.',
    'A porta do carona só abre por dentro. Seus amigos entram pela janela, estilo filme de ação.'
  ])
});

// ======================================================================
// CORPO, SAÚDE E AUTOCUIDADO
// ======================================================================

EV({
  id: 'ya_crossfit', min: 20, max: 35, p: 0.04,
  setup: () => { const f = amigo(); return f ? { f } : null; },
  icon: '🏋️', title: 'Convite do CrossBobo',
  text: (G, c) => `${Quem(c.f)} entrou no CrossBobo e agora só fala disso. Hoje ${ele(c.f)} te convidou pra uma "aula experimental" às 6h da manhã.`,
  choices: [
    { t: 'Ir na aula', fx: (G, c) => { B.bond(c.f, 5); fit(3); if (B.chance(B.trait('atleta') ? 0.6 : 0.3)) { B.stat('hea', 5); B.stat('look', 2); B.setFlag('ya_crossfit'); return ok('Você amou! Agora você também só fala de CrossBobo. Um colega fingiu uma ligação para sair de perto.'); } if (B.chance(0.4)) { B.stat('hea', -5); return ruim('Você fez 40 burpees, viu a luz no fim do túnel duas vezes e não conseguiu subir escada por quatro dias.'); } B.stat('hea', 3); return 'Você sobreviveu, suou o que não sabia que tinha e prometeu voltar. Não voltou, mas prometeu.'; } },
    { t: 'Recusar educadamente', fx: (G, c) => { B.bond(c.f, -2); return `Você recusou. ${B.first(c.f)} te mandou 12 vídeos motivacionais no mesmo dia.`; } },
    { t: 'Prometer que vai "semana que vem"', fx: () => 'Você prometeu pela nona semana seguida. A desculpa da vez é "tô com a lombar sensível".' }
  ]
});

EV({
  id: 'ya_academia_fantasma', min: 20, max: 35, p: 0.03,
  icon: '👻', title: 'Academia fantasma',
  fx: () => {
    if (B.cash() >= P(600) && B.chance(0.5)) { B.money(-P(600)); return 'Você paga a academia há oito meses sem ir. A recepcionista acha que você se mudou de planeta.'; }
    return B.pick(['Você foi à academia uma vez, tirou foto no espelho e considerou a meta do mês cumprida.', 'Você comprou roupa de academia nova. Usou pra ir ao mercado. Contou como treino.']);
  }
});

EV({
  id: 'ya_marmita', min: 20, max: 35, p: 0.04, cd: 4,
  icon: '🍱', title: 'Domingo de marmitas',
  text: 'Você decidiu virar uma pessoa organizada: cozinhar 14 marmitas no domingo pra semana inteira. O frango já está descongelando.',
  choices: [
    { t: 'Fazer as 14 marmitas', fx: () => { B.skill('culinaria', 4); B.stat('hea', 3); B.money(P(500)); if (B.chance(0.5)) return `Na quarta você já odiava frango com brócolis. Na sexta, odiava a si mesm${B.o()}. Mas economizou!`; B.stat('hap', 4); return ok('Ficaram ótimas! Todo mundo pergunta de qual restaurante é a sua marmita.'); } },
    { t: 'Fazer duas e pedir delivery no resto', cond: () => B.cash() >= P(300), fx: () => { B.money(-P(300)); B.stat('hap', 2); return 'Você fez duas marmitas lindas, tirou foto e pediu hambúrguer na terça. A intenção é o que conta.'; } },
    { t: 'Um panelão de feijão pra semana', fx: () => { B.stat('hea', 2); B.money(P(400)); return 'Feijão na segunda, feijão na terça, feijão com ovo na quarta, tropeiro na quinta. Na sexta, você era feijão.'; } }
  ]
});

EV({
  id: 'ya_jejum', min: 20, max: 35, p: 0.03,
  icon: '🥗', title: 'Dieta da vez',
  fx: () => B.pick([
    'Você aderiu ao jejum intermitente. Foi mais intermitente do que jejum.',
    'Você começou a dieta da proteína e agora anda com um pote de frango desfiado na bolsa como se fosse documento.',
    'Você baixou um app que conta calorias. Ele travou depois de registrar o rodízio de pizza.'
  ])
});

EV({
  id: 'ya_siso', min: 19, max: 30, p: 0.04,
  icon: '🦷', dx: 'O dente do siso', title: 'Dente do siso',
  text: () => `Um siso decidiu nascer deitado, aos ${B.age()} anos, como se tivesse todo o tempo do mundo. O dentista quer tirar.`,
  choices: [
    { t: () => `Tirar no particular (${R$(P(1200))})`, cond: () => B.cash() >= P(1200), fx: () => { B.money(-P(1200)); B.stat('hea', 3); return 'Você saiu da cirurgia com cara de esquilo e direito a sorvete por três dias. No terceiro você já mastigava, mas não contou para ninguém.'; } },
    { t: 'Tirar pelo SUS', fx: () => { if (B.chance(0.6)) { B.stat('hea', 3); return ok('A fila andou e o dentista era ótimo! Sua bochecha virou uma bola, mas de graça.'); } B.stat('hea', -2); return 'Fila de oito meses. O siso cansou de esperar e se acomodou. Hoje vocês convivem.'; } },
    { t: 'Ignorar, ele vai se acalmar', fx: () => { if (B.chance(0.5)) { B.stat('hea', -5); B.stat('hap', -3); return ruim('Ele não se acalmou. Foi uma semana à base de sopa e compressa gelada.'); } return 'Por incrível que pareça, parou de doer. Por enquanto. O siso é paciente.'; } }
  ]
});

EV({
  id: 'ya_plano_saude', min: 23, max: 25, p: 0.25,
  cond: G => !G.flags.plan,
  icon: '🩺', title: 'Fora do plano dos pais',
  text: () => `Você completou ${B.age()} anos e saiu oficialmente do plano de saúde da família. A operadora mandou uma carta de "boas-vindas à vida adulta" com uma tabela de preços.`,
  choices: [
    { t: 'Assinar seu próprio plano', fx: G => { G.flags.plan = true; B.stat('hap', -1); return `Agora você tem uma carteirinha do plano que te faz sentir muito adult${B.o()}. A mensalidade te faz sentir muito pobre.`; } },
    { t: 'Ficar no SUS', fx: () => 'Você confiou no SUS. Ele é melhor do que a fama, mas a fila de domingo é uma experiência espiritual.' },
    { t: 'Contar com o chá da vó', fx: () => { B.stat('hap', 1); return 'Boldo pra tudo: dor de barriga, dor de cotovelo e boleto vencido. A vó jura que funciona.'; } }
  ]
});

EV({
  id: 'ya_doar_sangue', min: 18, max: 35, p: 0.04,
  icon: '🩸', title: 'Doação de sangue',
  text: 'Tem campanha de doação de sangue no hemocentro. Dizem que tem lanche no final.',
  choices: [
    { t: 'Doar', fx: () => { B.stat('karma', 5); B.stat('hap', 4); B.incFlag('ya_doacoes'); if (B.chance(0.2)) return `Você doou, olhou pro saquinho e desmaiou lindamente. Acordou com três enfermeiras e um suco de caixinha. ${B.g('Herói', 'Heroína')} mesmo assim.`; return ok('Você doou e pode ajudar até quatro pessoas. Ganhou suco, biscoito e um adesivo, que usou até domingo.'); } },
    { t: 'Tenho pavor de agulha', fx: () => { B.stat('hap', -1); return 'Você foi até a porta, viu uma agulha num cartaz e voltou. Doou um sorriso amarelo.'; } },
    { t: 'Ir só pelo lanche', fx: () => { if (B.chance(0.5)) { B.stat('karma', 4); B.stat('hap', 3); return ok('Você foi pelo lanche, mas acabou doando. Foi o biscoito mais merecido da sua vida.'); } B.stat('hap', -2); return 'A enfermeira percebeu que você só queria o lanche. Deu o lanche e ficou olhando você mastigar.'; } }
  ]
});

// ======================================================================
// AS CRISES DOS 25 E DOS 30
// ======================================================================

const CURSOS = [['fotografia', 'fotografia'], ['culinaria', 'gastronomia italiana'], ['japones', 'japonês'], ['danca', 'dança de salão'], ['marcenaria', 'marcenaria'], ['canto', 'canto lírico'], ['desenho', 'cerâmica e desenho']];
EV({
  id: 'ya_crise_25', min: 24, max: 26, p: 0.15,
  icon: '🌀', title: 'Crise dos 25',
  text: () => `Você abriu o Bobogram: um colega comprou apartamento, outra está em Bali, um teve gêmeos e outro noivou com alguém que conheceu ${B.G.country === 'PT' ? 'na Itália' : 'em Portugal'}. Você está jantando cereal.`,
  choices: [
    { t: 'Mudar o cabelo radicalmente', fx: () => { const d = B.rand(-3, 6); B.stat('look', d); B.stat('hap', 3); return d >= 0 ? ok('O cabeleireiro perguntou "tem certeza?" três vezes. Você tinha. Ficou incrível, e você se sentiu outra pessoa.') : 'O cabeleireiro perguntou "tem certeza?" três vezes. Você tinha. Agora não tem mais. Cresce em seis meses.'; } },
    { t: 'Se matricular num curso aleatório', fx: () => { const [k, n] = B.pick(CURSOS); B.money(-P(800)); B.skill(k, 6); B.stat('int', 2); B.stat('hap', 4); return ok(`Você se matriculou num curso de ${n}. Não sabe exatamente por quê. Está adorando.`); } },
    { t: 'Deletar o Bobogram', fx: () => { B.stat('hap', 6); return ok('Você deletou o app. Durou 11 dias. Mas foram 11 dias de muita paz.'); } },
    { t: 'Chorar no banho e seguir', fx: () => { B.stat('hap', 2); return 'Chorou no banho com música triste, saiu, passou um café e foi viver. Terapia de pobre, eficácia comprovada.'; } }
  ]
});

EV({
  id: 'ya_crise_30', min: 29, max: 29, p: 0.35,
  icon: '🎂', title: 'Os 30 batendo na porta',
  text: 'Falta um ano pros 30. Sua lista "30 coisas antes dos 30" tem três itens riscados, e um deles é "fazer uma lista".',
  choices: [
    { t: () => `Check-up completo "por precaução" (${R$(P(1200))})`, cond: () => B.cash() >= P(1200), fx: () => { B.money(-P(1200)); B.stat('hea', 4); return ok('Você fez 23 exames. Todos normais. O médico disse "é só a idade chegando" e você saiu ofendid' + B.o() + ', mas saudável.'); } },
    { t: 'Riscar um item da lista correndo', fx: () => { const it = B.pick(['pulou de paraquedas e gritou do avião até o chão', 'aprendeu a fazer pão de fermentação natural (o fermento tem nome e aniversário)', 'subiu num palco de karaokê e cantou sem nenhuma vergonha', 'viu o nascer do sol no alto de uma montanha e dormiu no caminho de volta']); B.stat('hap', 8); return ok(`Você ${it}. Lista atualizada: quatro de trinta.`); } },
    { t: 'Aceitar com serenidade', fx: () => { B.stat('hap', 3); B.stat('int', 2); return 'Você aceitou os 30 com muita maturidade. Suas costas, nem tanto.'; } }
  ]
});

EV({
  id: 'ya_ressaca_30', min: 28, max: 35, p: 0.05,
  icon: '🥴', title: 'Ressaca de adulto',
  fx: () => { B.stat('hea', -2); return B.pick(['Você tomou duas taças de vinho e ficou de ressaca por três dias. O corpo de 30 anos não perdoa.', 'Você dormiu às 2h num sábado e passou a semana se recuperando como quem voltou de uma guerra.']); }
});

EV({
  id: 'ya_joelho', min: 27, max: 35, p: 0.05,
  icon: '🦵', title: 'O corpo avisa',
  fx: () => B.pick([
    'Seu joelho começou a estalar quando você se abaixa. Agora você faz "aiii" ao sentar no sofá, igualzinho aos seus pais.',
    'Você machucou o pescoço dormindo. Dormindo. Você se lesionou descansando.',
    'Você descobriu que tem uma posição favorita de travesseiro e uma opinião forte sobre colchões. Chegou a hora.'
  ])
});

EV({
  id: 'ya_nostalgia', min: 27, max: 33, p: 0.05,
  icon: '📻', title: 'Flashback',
  fx: () => B.pick([
    `Um adolescente te chamou de "${B.g('senhor', 'senhora')}". Você foi pra casa pensar na vida.`,
    'Uma música da sua adolescência tocou na rádio de flashback. Você ficou em silêncio por um minuto inteiro.',
    'Você percebeu que os jogadores da seleção são todos mais novos que você. Até o técnico parece novo.'
  ])
});

EV({
  id: 'ya_aniversario', min: 20, max: 35, p: 0.03, cd: 4,
  icon: '🎈', title: 'Parabéns pra você',
  fx: () => B.pick([
    'No seu aniversário, você recebeu parabéns do banco, da farmácia, da operadora de celular e da dentista. Os amigos mandaram figurinha.',
    'Seu aniversário caiu numa terça. Você comemorou com um bolo de mercado e uma vela de número errado.',
    'Você soprou as velas e pediu "dormir oito horas seguidas". Desejo de adulto.'
  ])
});

// ======================================================================
// AMIGOS: CASAMENTOS, BEBÊS E O GRUPO QUE NUNCA MARCA
// ======================================================================

EV({
  id: 'ya_traje_padrinhos', min: 22, max: 35, p: 0.04,
  setup: () => { const f = amigo(); return f ? { f } : null; },
  icon: '👗', title: 'Padrinhos em verde-sálvia',
  text: (G, c) => `${Quem(c.f)} vai casar e mandou o manual dos padrinhos: roupa obrigatoriamente "verde-sálvia". Não verde-musgo. Não verde-oliva. Verde-sálvia. Ninguém sabe que cor é essa.`,
  choices: [
    { t: () => `Comprar a roupa exata (${R$(P(900))})`, cond: () => B.cash() >= P(900), fx: (G, c) => { B.money(-P(900)); B.bond(c.f, 8); B.stat('look', 2); return ok('Você achou o tom perfeito depois de 11 lojas. Nas fotos, os padrinhos parecem uma horta muito elegante.'); } },
    { t: 'Usar uma roupa verde qualquer', fx: (G, c) => { if (B.chance(0.5)) { B.stat('hap', 2); return 'Ninguém percebeu a diferença. Nas fotos, percebe-se. Você aparece em todas atrás de uma planta.'; } B.bond(c.f, -6); return ruim(`Seu verde era "verde-limão". Nas fotos oficiais, você brilha como uma placa de saída de emergência.`); } },
    { t: () => `Alugar no brechó (${R$(P(200))})`, cond: () => B.cash() >= P(200), fx: (G, c) => { B.money(-P(200)); B.bond(c.f, 4); return 'A roupa alugada coube direitinho e ainda veio com um bilhete de casamento antigo no bolso. Ela já viu muita coisa.'; } }
  ]
});

EV({
  id: 'ya_lista_presentes', min: 22, max: 35, p: 0.04, cd: 3,
  setup: () => { const f = amigo(); return f ? { f } : null; },
  icon: '🎁', title: 'Lista de presentes',
  text: (G, c) => `${Quem(c.f)} mandou a lista de presentes do casamento. O item mais barato é "Cota lua de mel: um drink em Bali", por ${R$(P(450))}.`,
  choices: [
    { t: 'Pagar o drink em Bali', cond: () => B.cash() >= P(450), fx: (G, c) => { B.money(-P(450)); B.bond(c.f, 5); return 'Você pagou um drink em Bali. O casal mandou foto do drink. Nunca uma foto custou tão caro.'; } },
    { t: 'Fugir da lista: jogo de panelas', fx: (G, c) => { B.money(-P(250)); if (B.chance(0.5)) return 'Era o sétimo jogo de panelas. O casal agora tem panela pra abrir um restaurante.'; B.bond(c.f, 6); return ok('Foi o único jogo de panelas! Virou o favorito da casa. Ponto pra você.'); } },
    { t: 'Pix com um poema', fx: (G, c) => { B.money(-P(200)); if (B.chance(B.trait('artista') || B.trait('carismatico') ? 0.8 : 0.5)) { B.bond(c.f, 8); return ok('O poema emocionou mais que o valor. Sua rima de "amor" com "liquidificador" entrou pro folclore do casal.'); } return 'Seu poema foi lido em voz alta na festa. Ninguém entendeu a rima com "liquidificador". Nem você.'; } }
  ]
});

EV({
  id: 'ya_temporada_casamentos', min: 25, max: 34, p: 0.05,
  icon: '💒', title: 'Temporada de casamentos',
  fx: () => { const n = B.rand(3, 6); const v = P(300 * n); if (B.cash() < v) return `Temporada de casamentos: foram ${n} este ano. Você usou a mesma roupa em todos e, com a conta no vermelho, deu de presente um cartão escrito à mão com "votos de muita felicidade". Ninguém reclamou em voz alta.`; B.money(-v); return `Temporada de casamentos: foram ${n} este ano. Você usou a mesma roupa em todos e torce pra ninguém comparar as fotos. Gastou ${R$(v)} em presentes.`; }
});

EV({
  id: 'ya_mesa_solteiros', min: 22, max: 35, p: 0.04,
  cond: () => !B.partner(),
  icon: '🍽️', title: 'Mesa dos solteiros',
  fx: () => 'No casamento do primo, te colocaram na "mesa dos solteiros", entre uma tia de 70 anos e um menino de 7. O menino foi o melhor papo da noite.'
});

EV({
  id: 'ya_cha_bebe', min: 24, max: 35, p: 0.04,
  setup: () => { const f = amigo(); return f ? { f } : null; },
  icon: '🍼', title: 'Chá de bebê',
  text: (G, c) => `${Quem(c.f)} vai ter bebê e te convidou pro chá. Tem a famosa brincadeira de adivinhar o chocolate derretido na fralda. Ninguém gosta, todo mundo participa.`,
  choices: [
    { t: 'Levar um pacote de fralda P', fx: (G, c) => { B.money(-P(80)); B.bond(c.f, 3); return 'Você e mais 23 pessoas levaram fralda P. O bebê vai usar P até a faculdade.'; } },
    { t: 'Entrar nas brincadeiras com tudo', fx: (G, c) => { B.bond(c.f, 6); if (B.chance(0.5)) { B.stat('hap', 5); return ok('Você trocou a fralda de uma boneca em nove segundos e venceu a gincana. Ganhou um sabonete e um respeito inédito.'); } B.stat('hap', 2); return 'Você perdeu e pagou prenda: imitar um bebê com cólica. Atuação impecável. Teve gente chorando de rir.'; } },
    { t: 'Mandar presente e não ir', fx: (G, c) => { B.money(-P(120)); B.bond(c.f, -4); return 'Você mandou um macacão fofo pelo aplicativo. Chegou dois tamanhos maior. Vai servir no ano que vem.'; } }
  ]
});

EV({
  id: 'ya_noivados', min: 23, max: 33, p: 0.04,
  icon: '💍', title: 'Surto de noivados',
  fx: () => B.pick([
    'Três amigos noivaram no mesmo mês. Seu feed virou um catálogo de alianças e o algoritmo agora te mostra vestido de noiva.',
    'Mais um noivado na turma. O grupo dos amigos foi renomeado de "Rolê" para "Lista de Casamentos".',
    'Você abriu o Bobogram e viu quatro mãos com aliança em sequência. Fechou e foi lavar a louça pra se sentir no controle.'
  ])
});

EV({
  id: 'ya_amigo_bebe', min: 25, max: 35, p: 0.04,
  setup: () => { const f = amigo(); return f ? { f } : null; },
  icon: '👶', title: 'Bebê na turma',
  fx: (G, c) => { B.bond(c.f, -2); return `${B.first(c.f)} teve bebê. A foto de perfil ${dele(c.f)} agora é o bebê, o status é o bebê e as conversas são 90% sobre fralda. Você ama o bebê mesmo assim.`; }
});

EV({
  id: 'ya_bora_marcar', min: 22, max: 35, p: 0.05, cd: 3,
  cond: () => B.friends().length >= 1,
  icon: '📅', title: 'Bora marcar!',
  fx: () => {
    if (B.chance(0.35)) { B.stat('hap', 5); B.friends().forEach(f => B.bond(f, 3)); return ok('Vocês finalmente se encontraram. Três desmarcaram, um chegou duas horas atrasado e mesmo assim foi a melhor noite do ano.'); }
    return '"Bora marcar!" — o grupo dos amigos combinou um encontro pela sexta vez. Pela sexta vez, ninguém marcou a data.';
  }
});

EV({
  id: 'ya_festa_1ano', min: 22, max: 35, p: 0.04,
  setup: () => { const k = sobrinho(1, 1); if (k) return { k }; const f = amigo(); return f ? { f } : null; },
  icon: '🎈', title: 'Festa de um aninho',
  text: (G, c) => (c.k ? `A festa de um ano de ${B.first(c.k)}, ${B.gp(c.k, 'seu sobrinho', 'sua sobrinha')},` : `A festa de um ano do bebê de ${quem(c.f)}`) + ` tem buffet, 200 convidados, tema "fundo do mar" e um bolo de quatro andares. ${c.k ? B.gp(c.k, 'O aniversariante', 'A aniversariante') : 'O bebê'} vai dormir na metade.`,
  choices: [
    { t: () => `Levar um presente caprichado (${R$(P(300))})`, cond: () => B.cash() >= P(300), fx: (G, c) => { B.money(-P(300)); B.bond(c.k || c.f, 8); return 'O bebê ignorou o presente e brincou duas horas com a caixa. Mesmo assim, você ganhou pontos com a família.'; } },
    { t: 'Ir pela mesa de docinhos', fx: (G, c) => { B.stat('hap', 4); B.stat('hea', -1); B.bond(c.k || c.f, 3); return 'Você comeu 14 brigadeiros, levou lembrancinha e dançou a música do tubarão com as crianças. Noite completa.'; } },
    { t: 'Inventar um compromisso', fx: (G, c) => { B.bond(c.k || c.f, -6); return 'Você não foi. No dia seguinte, viu 300 fotos no grupo e descobriu que tinha até pula-pula pra adulto.'; } }
  ]
});

EV({
  id: 'ya_sobrinho_baba', min: 20, max: 35, p: 0.05, cd: 3,
  setup: () => { const k = sobrinho(3, 10); return k ? { k } : null; },
  icon: '🧸', title: 'Babá de sábado',
  text: (G, c) => `Deixaram ${B.first(c.k)}, ${B.gp(c.k, 'seu sobrinho', 'sua sobrinha')} de ${c.k.age} anos, com você o sábado inteiro. A lista de instruções tinha duas páginas e a palavra "açúcar" sublinhada três vezes.`,
  choices: [
    { t: () => `${B.g('Tio', 'Tia')} legal: sorvete e videogame`, fx: (G, c) => { B.bond(c.k, 12); B.stat('hap', 4); if (B.chance(0.4)) return `${B.first(c.k)} voltou pra casa elétric${B.gp(c.k, 'o', 'a')} às 22h. Você foi proibid${B.o()} de ser babá por um mês. ${B.first(c.k)} riscou os dias num papel.`; return ok(`${B.first(c.k)} disse que você é ${B.g('o tio favorito', 'a tia favorita')}. Isso vale mais que qualquer promoção.`); } },
    { t: 'Programa educativo: museu', fx: (G, c) => { B.bond(c.k, 6); B.stat('int', 1); return `${B.first(c.k)} amou os dinossauros e fez 340 perguntas. Você sabia a resposta de quatro.`; } },
    { t: 'Colocar desenho e cochilar', fx: (G, c) => { if (B.chance(0.5)) { B.stat('hap', -2); return ruim('Você acordou e a sala estava decorada com canetinha. Inclusive você.'); } B.bond(c.k, 4); B.stat('hap', 3); return B.gpar(c.k, 'Os dois', 'As duas') + ' cochilaram no sofá vendo desenho. O sábado mais tranquilo da história das babás.'; } }
  ]
});

EV({
  id: 'ya_sobrinho_presente', min: 20, max: 35, p: 0.04,
  setup: () => { const k = sobrinho(4, 12); return k && B.cash() >= P(350) ? { k } : null; },
  icon: '🎁', title: 'Presente de Natal',
  fx: (G, c) => { B.money(-P(350)); B.bond(c.k, 8); return `${B.first(c.k)} pediu de Natal o brinquedo mais caro da loja. Você comprou, porque é ${B.g('tio', 'tia')}, e ${B.g('tio', 'tia')} é pra essas coisas.`; }
});

EV({
  id: 'ya_confirmados', min: 20, max: 35, p: 0.04, cd: 4,
  icon: '🎂', dx: 'A sua festa de 30 confirmados', title: '30 confirmados',
  text: 'Você marcou seu aniversário num bar. No grupo, 30 pessoas confirmaram com emoji de foguinho. Você reservou uma mesa enorme.',
  choices: [
    { t: 'Esperar com fé', fx: () => { const n = B.rand(3, 9); if (B.chance(sorte(0.35))) { B.stat('hap', 8); B.friends().forEach(p => B.bond(p, 4)); return ok('Contra todas as estatísticas, quase todo mundo apareceu! Foi a mesa mais barulhenta do bar.'); } B.stat('hap', -2); return `Apareceram ${n} pessoas. Foi ótimo, na verdade. Mas sobrou mesa pra jogar uma partida de vôlei.`; } },
    { t: 'Trocar por um jantar com os íntimos', fx: () => { B.stat('hap', 5); B.friends().forEach(p => B.bond(p, 3)); return ok('Você cancelou o bar e fez um jantar pra cinco pessoas. Ninguém furou. Melhor aniversário em anos.'); } },
    { t: 'Cobrar presença no grupo', fx: () => { B.stat('hap', 1); return 'Você mandou "quem não for vai pagar minha conta". Apareceu todo mundo. Ninguém pagou sua conta.'; } }
  ]
});

// ======================================================================
// FESTAS, VIAGENS E ROLÊS
// ======================================================================

EV({
  id: 'ya_tenis_praia', min: 20, max: 35, p: 0.03,
  icon: '🎾', title: 'Febre do tênis de praia',
  text: () => `Todos os seus amigos começaram a jogar tênis de praia ao mesmo tempo. Você foi convidad${B.o()} pra "uma partidinha". A raquete mais barata custa ${R$(P(700))}.`,
  choices: [
    { t: 'Comprar raquete e entrar na moda', cond: () => B.cash() >= P(700), fx: () => { B.money(-P(700)); B.stat('hea', 4); fit(3); B.friends().forEach(p => B.bond(p, 3)); if (B.chance(B.trait('atleta') ? 0.6 : 0.3)) { B.stat('hap', 6); return ok('Você leva jeito! Já ganhou um torneio de condomínio e uma medalha de plástico que você guarda com orgulho.'); } return 'Você passa mais tempo catando bola do que jogando, mas a foto na areia ficou ótima.'; } },
    { t: 'Ir só pra torcer e tomar água de coco', fx: () => { B.stat('hap', 3); return 'Você virou a torcida oficial. Ninguém joga melhor que você na arquibancada.'; } },
    { t: 'Esperar a próxima moda', fx: () => 'Você esperou. Seis meses depois, todos venderam as raquetes pra comprar patins. Você economizou duas modas.' }
  ]
});

EV({
  id: 'ya_conta_bar', min: 18, max: 35, p: 0.04, cd: 4,
  cond: () => B.friends().length > 0,
  icon: '🍻', title: 'A conta do bar',
  text: 'Fim de noite no bar com a turma. Você tomou um suco e comeu três batatas. Alguém pediu um camarão gigante, duas garrafas de espumante e uma porção que pegou fogo. Chegou a conta.',
  choices: [
    { t: 'Dividir igualmente, pela paz', fx: () => { B.money(-P(250)); B.friends().forEach(p => B.bond(p, 2)); return 'Você pagou um camarão que nunca conheceu. A amizade agradece, o extrato não.'; } },
    { t: 'Cada um paga o que consumiu', fx: () => { B.money(-P(40)); if (B.chance(0.5)) { B.stat('hap', 3); return ok('Você puxou a calculadora e fez justiça. O amigo do camarão ficou com a conta e com a lição.'); } B.friends().forEach(p => B.bond(p, -3)); return 'Você fez a conta item por item. Levou 40 minutos e alguém te chamou de "fiscal da Receita".'; } },
    { t: 'Ir ao banheiro na hora da conta', fx: () => { B.stat('karma', -2); if (B.chance(0.5)) return 'Quando você voltou, a conta já estava paga. Você agradeceu com a cara mais lavada do mundo.'; B.money(-P(300)); return ruim('Quando você voltou, todos tinham ido embora. A conta inteira estava te esperando na mesa.'); } }
  ]
});

EV({
  id: 'ya_festival', min: 18, max: 30, p: 0.03, cd: 3,
  icon: '🎪', dx: 'O festival de música', title: 'Festival de música',
  text: () => `Saiu o line-up do Bobopalooza! Ingresso: ${R$(P(900))}. Três dias de música, lama e banheiro químico.`,
  choices: [
    { t: 'Comprar o ingresso', cond: () => B.cash() >= P(900), fx: () => { B.money(-P(900)); B.stat('hap', 9); B.stat('hea', -2); if (B.chance(0.3)) { const n = novoAmigo(); return ok(`Você viu sua banda favorita de muito longe, num telão, atrás de uma bandeira. E fez amizade com ${B.name(n)} na fila do banheiro.`); } return ok('Você viu sua banda favorita de muito longe, num telão, atrás de uma bandeira. Foi perfeito.'); } },
    { t: 'Trabalhar de voluntário', fx: () => { B.stat('hap', 5); B.stat('hea', -3); B.stat('karma', 1); return `Você passou oito horas recolhendo copo e viu o último show de graça, suj${B.o()} e feliz.`; } },
    { t: 'Ver a transmissão em casa', fx: () => { B.stat('hap', 2); return 'Você viu tudo do sofá, com banheiro limpo e lanche. Melhor ângulo do festival.'; } }
  ]
});

// ---------- mini-saga: a viagem da turma ----------
EV({
  id: 'ya_camping_1', min: 18, max: 32, p: 0.04,
  icon: '⛺', title: 'Bora acampar?',
  text: 'Seus amigos decidiram acampar no feriado, "em contato com a natureza". Ninguém do grupo já montou uma barraca na vida.',
  choices: [
    { t: () => `Comprar o kit completo (${R$(P(800))})`, cond: () => B.cash() >= P(800), fx: () => { B.money(-P(800)); marca('ya_camping'); B.setFlag('ya_camping_kit', true); return 'Barraca, lanterna de cabeça, colchonete e uma panela que dobra. Você está mais equipad' + B.o() + ' que um explorador.'; } },
    { t: 'Pegar a barraca do tio emprestada', fx: () => { marca('ya_camping'); return `O tio emprestou a barraca de ${B.G.year - 32} com um aviso: "falta uma vareta, mas é tranquilo". Nunca é tranquilo.`; } },
    { t: 'Natureza é no documentário', fx: () => { B.stat('hap', 1); return 'Você ficou em casa, com cama, chuveiro quente e zero mosquitos. Os amigos mandaram foto e você deu like do sofá.'; } }
  ]
});

EV({
  id: 'ya_camping_2', min: 19, max: 36, p: 0.45,
  cond: () => passou('ya_camping', 1),
  _t: G => { G.flags.ya_camping = G.year - 1; },
  icon: '🌧️', title: 'A noite no acampamento',
  text: 'O acampamento foi remarcado tantas vezes que virou lenda, mas saiu. Primeira noite: às 2h da manhã começou uma tempestade, e alguma coisa está farejando a barraca por fora.',
  choices: [
    { t: 'Investigar com a lanterna', fx: () => { if (B.chance(0.6)) { B.stat('hap', 6); return ok('Era um gambá curioso, que fugiu levando um pacote de biscoito. A história virou lenda do grupo.'); } B.stat('hap', -3); B.stat('hea', -2); return ruim('Era uma vaca. Uma vaca muito grande, e muito curiosa. Você correu na chuva de chinelo.'); } },
    { t: 'Fingir que está dormindo', fx: () => { const kit = B.flag('ya_camping_kit'); if (kit) { B.stat('hap', 4); return 'A barraca boa aguentou tudo. Você acordou com sol, passarinho e café passado no fogareiro. Valeu cada centavo.'; } B.stat('hap', -2); B.stat('hea', -2); return 'A barraca do tio não tinha a tal vareta. Você acordou ensopad' + B.o() + ', abraçad' + B.o() + ' numa mochila molhada.'; } },
    { t: 'Fugir pro carro de alguém', fx: () => { B.friends().forEach(p => B.bond(p, 3)); B.stat('hap', 3); return 'Cinco pessoas dormiram num carro popular, contando histórias de terror até amanhecer. Melhor noite do feriado.'; } }
  ]
});

EV({
  id: 'ya_viagem_solo', min: 22, max: 35, p: 0.03, cond: () => B.cash() >= P(1000),
  icon: '🧳', title: 'Viagem solo',
  text: () => `Você decidiu viajar sozinh${B.o()} pela primeira vez. Destino: uma cidadezinha histórica com ladeiras, igrejas e pão de queijo quentinho.`,
  choices: [
    { t: () => `Ir com roteiro detalhado (${R$(P(1500))})`, cond: () => B.cash() >= P(1500), fx: () => { B.money(-P(1500)); B.stat('hap', B.trait('aventureiro') ? 12 : 7); return ok('Roteiro cumprido com precisão suíça. Você voltou com 900 fotos e um quilo de doce de leite.'); } },
    { t: 'Ir sem plano nenhum', cond: () => B.cash() >= P(1000), fx: () => { B.money(-P(1000)); if (B.chance(sorte(0.55))) { B.stat('hap', B.trait('aventureiro') ? 15 : 10); B.memory('Primeira viagem solo', '🧳'); return ok('Você se perdeu, achou uma cachoeira secreta e jantou com uma família que te adotou por uma noite.'); } B.stat('hap', 3); B.stat('hea', -3); return `Você ficou sem hotel e dormiu na rodoviária abraçad${B.o()} na mochila. Ótima história, péssima coluna.`; } },
    { t: 'Desistir e ver vídeo de viagem', fx: () => { B.stat('hap', -2); return 'Você assistiu ao vlog de alguém viajando pra essa mesma cidade. Quase sentiu o cheiro do pão de queijo.'; } }
  ]
});

EV({
  id: 'ya_intercambio', min: 19, max: 30, p: 0.03,
  icon: '❄️', title: 'Intercâmbio de trabalho',
  text: () => `Uma agência oferece um ano lavando pratos na Bobolândia do Norte (inverno de -30 °C) pra "aprender inglês na prática". Pacote: ${R$(P(15000))}.`,
  choices: [
    { t: 'Ir!', cond: () => B.cash() >= P(6000), fx: G => { B.money(-P(6000)); B.skill('ingles', 15); B.stat('hap', 12); B.stat('hea', -2); const n = B.newNpc({ rel: 'amigo', age: Math.max(18, B.age() + B.rand(-3, 3)), country: B.pick(['CA', 'US', 'AU', 'GB']), bond: B.rand(55, 75) }); const jaNevou = !!(B.sys.travel && B.sys.travel.viuNeve && B.sys.travel.viuNeve(G)); B.memory('Intercâmbio na Bobolândia do Norte', '❄️'); return ok(`Você lavou 40 mil pratos, aprendeu inglês com sotaque de cozinheiro e ${jaNevou ? 'descobriu que cílio congela' : 'viu neve pela primeira vez'}. O salário de lá quase pagou o pacote. E você voltou com ${B.gp(n, 'um amigo gringo', 'uma amiga gringa')}: ${B.name(n)}.`); } },
    { t: () => `Curso de inglês online (${R$(P(1200))})`, cond: () => B.cash() >= P(1200), fx: () => { B.money(-P(1200)); B.skill('ingles', 6); return 'Você fez o curso online. Aprendeu bastante, principalmente a desligar a câmera.'; } },
    { t: 'Aprender com série legendada', fx: () => { B.skill('ingles', 3); return 'Você aprendeu a dizer "objection!" e "we need to talk" com sotaque perfeito. O resto, nem tanto.'; } }
  ]
});

EV({
  id: 'ya_hostel', min: 18, max: 30, p: 0.03,
  icon: '🛏️', title: 'Hostel',
  fx: () => `Numa viagem, você dormiu num hostel de 12 camas: um holandês roncava como trator, uma australiana falava dormindo e você descobriu que dá pra dormir abraçad${B.o()} na mochila.`
});

// ======================================================================
// VIZINHOS, PORTEIRO E CONDOMÍNIO
// ======================================================================

EV({
  id: 'ya_parede_fina', min: 18, max: 35, p: 0.04,
  cond: () => sozinho() && emPredio(),
  icon: '🧱', title: 'Paredes de papel',
  text: 'As paredes do prédio são tão finas que você sabe tudo da vida do vizinho: a novela que ele vê, o nome do ex e a música que ele canta no banho (desafinado).',
  choices: [
    { t: 'Bater na parede', fx: () => { if (B.chance(0.5)) { B.stat('hap', 2); return 'Ele bateu de volta. Desde então vocês se comunicam em código Morse. É quase uma amizade.'; } B.stat('hap', -2); return ruim('Ele achou que era um pedido de bis e cantou mais alto.'); } },
    { t: 'Cantar junto', fx: () => { B.skill('canto', 3); B.stat('hap', 5); return ok('Você entrou no dueto do outro lado da parede. Agora vocês têm uma dupla sertaneja que nunca se viu pessoalmente.'); } },
    { t: () => `Fone com cancelamento de ruído (${R$(P(800))})`, cond: () => B.cash() >= P(800), fx: () => { B.money(-P(800)); B.stat('hap', 3); return 'Silêncio absoluto. Você só tira o fone pra dormir e, às vezes, sente falta da novela do vizinho.'; } }
  ]
});

EV({
  id: 'ya_porteiro', min: 18, max: 35, p: 0.04,
  cond: () => sozinho() && emPredio(),
  icon: '🛎️', title: 'Seu Nonato, o porteiro',
  text: 'Seu Nonato, o porteiro, sabe tudo de todo mundo. Hoje ele te chamou baixinho: "Ô, vem cá. Você não sabe o que aconteceu no 702..."',
  choices: [
    { t: 'Querer saber de tudo', fx: () => { B.stat('hap', 4); B.stat('karma', -1); return 'Era uma novela: mudança à meia-noite, um papagaio e uma ex com chave reserva. Você já comprou pipoca pro próximo capítulo.'; } },
    { t: 'Dizer que não gosta de fofoca', fx: () => { B.stat('karma', 2); return 'Seu Nonato respeitou. Mas agora você tem certeza de que ele conta a sua vida pros outros.'; } },
    { t: 'Levar um cafezinho pro Seu Nonato', fx: () => { B.stat('karma', 2); B.stat('hap', 2); B.setFlag('ya_ze_aliado'); return ok('Seu Nonato virou seu aliado: guarda suas encomendas, avisa quando o síndico está vindo e conta as fofocas primeiro pra você.'); } }
  ]
});

EV({
  id: 'ya_grupo_condominio', min: 18, max: 35, p: 0.04, cd: 3,
  cond: () => sozinho() && emPredio(),
  icon: '💬', title: 'Grupo do condomínio',
  fx: () => B.pick([
    'O grupo do condomínio teve 312 mensagens hoje por causa de um chinelo esquecido na piscina. Três pessoas saíram do grupo e duas voltaram.',
    'Alguém no grupo do condomínio perguntou "quem está fazendo esse cheiro de bolo?" e começou uma investigação digna de série policial.',
    'O síndico mandou um áudio de 11 minutos sobre reciclagem. Você ouviu em 2x e, ainda assim, envelheceu.'
  ])
});

EV({
  id: 'ya_advertencia', min: 18, max: 35, p: 0.04, cd: 4,
  cond: () => sozinho() && emPredio(),
  setup: () => ({ m: B.pick(['bicicleta no corredor', 'barulho de salto alto às 22h01', 'saco de lixo com formato irregular', 'tapete pendurado na janela', 'risada alta demais na varanda']) }),
  icon: '📋', title: 'Advertência do síndico',
  text: (G, c) => `O síndico te deu uma advertência por "${c.m}". Na próxima, é multa de ${R$(P(300))}.`,
  choices: [
    { t: 'Aceitar e andar na linha', fx: () => { B.stat('hap', -1); return 'Você aceitou a advertência. Agora anda pelo prédio na ponta dos pés, como quem desarma uma bomba.'; } },
    { t: 'Recorrer na assembleia', fx: () => { if (B.chance(B.trait('carismatico') ? 0.7 : 0.45)) { B.stat('hap', 5); return ok(`Seu discurso foi tão bom que anularam a advertência e quase te elegeram síndic${B.o()}.`); } B.money(-P(300)); B.stat('hap', -2); return ruim('Você perdeu a votação por 14 a 2. Os dois votos foram o seu e o do Seu Nonato. E ainda levou a multa.'); } },
    { t: 'Levar um bolo pro síndico', fx: () => { if (B.chance(0.6)) { B.stat('karma', -1); B.stat('hap', 2); return 'O síndico comeu o bolo e esqueceu a advertência. Diplomacia de bolo, a mais antiga do Brasil.'; } B.money(-P(300)); return 'Ele aceitou o bolo e manteve a multa. Homem íntegro, mas guloso.'; } }
  ]
});

EV({
  id: 'ya_elevador', min: 18, max: 35, p: 0.04,
  cond: () => sozinho() && emPredio(),
  icon: '🛗', title: 'Papo de elevador',
  fx: () => B.pick([
    'Você passou o ano inteiro dizendo "pois é, que calor" no elevador. É o único assunto do prédio, e todo mundo concorda.',
    'Você pegou o elevador de pijama com o vizinho, também de pijama. Os dois fingiram que estava tudo normal.'
  ])
});

EV({
  id: 'ya_encomenda', min: 18, max: 35, p: 0.03,
  cond: () => sozinho() && emPredio(),
  icon: '📦', title: 'Encomenda trocada',
  text: 'Chegou uma caixa enorme na sua porta, no nome da vizinha do 501. Ela está viajando. A caixa está... se mexendo?',
  choices: [
    { t: 'Guardar e devolver depois', fx: () => { B.stat('karma', 3); return B.pick(['Era um robô aspirador que ligou sozinho e limpou sua casa inteira. Você devolveu com saudade.', 'Eram mudas de plantas que sobreviveram graças a você. A vizinha te deu uma de presente e um pote de geleia.']); } },
    { t: 'Abrir pra ver', fx: () => { B.stat('karma', -3); B.stat('hap', 2); return 'Era uma fantasia de dinossauro inflável. A vizinha voltou mais cedo e te pegou provando. Vocês nunca mais tocaram no assunto.'; } },
    { t: 'Deixar na portaria', fx: () => 'Você deixou na portaria. O Seu Nonato já sabe o que tem dentro. O Seu Nonato sempre sabe.' }
  ]
});

// ======================================================================
// AMOR: DISTÂNCIA, MORAR JUNTO, EX NO MERCADO E SAIR DO ARMÁRIO
// ======================================================================

// ---------- mini-saga: amor à distância ----------
EV({
  id: 'ya_distancia_1', min: 20, max: 35, p: 0.04,
  cond: G => { const p = B.partner(); return !!(p && p.rel === 'namorado') && !(G.career && G.career.fb && G.career.fb.stage === 'pro') && !(B.away && B.away()) && !G.prison; }, // quem tem contrato com clube não larga tudo no meio do campeonato
  setup: () => { const p = B.partner(); return p && p.rel === 'namorado' ? { p } : null; },
  icon: '🗺️', title: 'Proposta em outra cidade',
  text: (G, c) => `${B.first(c.p)} recebeu uma proposta de trabalho numa cidade a 900 km daqui. ${Ele(c.p)} te olhou com aquela cara de "e agora?".`,
  choices: [
    { t: 'Namorar à distância', fx: (G, c) => { marca('ya_distancia'); marca('ya_distancia_p', c.p.id); c.p.livesWith = false; B.bond(c.p, 5); return 'Vocês combinaram chamada de vídeo todo dia e uma visita por mês. A saudade começou já na rodoviária.'; } },
    { t: 'Largar tudo e ir junto', fx: (G, c) => { const cs = (B.COUNTRIES[G.country] || {}).cities || []; const nc = pick(cs.filter(x => x !== G.city)); if (nc) G.city = nc; const larg = B.hasJob(); if (larg) { G.job = null; B.setFlag('ya_largou_emprego', G.year); } B.bond(c.p, 12); B.stat('hap', 4); c.p.livesWith = true; B.memory('Mudou de cidade por amor', '🗺️'); return ok(`Você ${larg ? 'pediu demissão, ' : ''}encaixotou a vida e foi junto${nc ? ' pra ' + nc : ''}. Primeira semana: GPS ligado até pra ir à padaria.`); } },
    { t: 'Terminar com carinho', fx: (G, c) => { c.p.rel = 'ex'; B.bond(c.p, -10); B.stat('hap', -10); return ruim('Vocês terminaram com carinho, chorando na rodoviária. Foi triste e bonito, como novela das seis.'); } },
    { t: (G, c) => `Pedir pra ${ele(c.p)} ficar`, fx: (G, c) => { if (B.chance(0.4)) { B.bond(c.p, 5); return `${B.first(c.p)} ficou. Por você. A responsabilidade é grande, mas o amor também.`; } B.bond(c.p, -15); return ruim(`${B.first(c.p)} ficou, mas guarda uma mágoa do tamanho de 900 km.`); } }
  ]
});

EV({
  id: 'ya_distancia_2', min: 21, max: 36, p: 0.45,
  cond: () => passou('ya_distancia', 1) && !!B.partner() && (!B.flag('ya_distancia_p') || B.flag('ya_distancia_p') === B.partner().id),
  _t: G => { if (!B.partner()) B.newNpc({ rel: 'namorado', g: gAmor(), age: Math.max(18, B.age()), bond: 70 }); G.flags.ya_distancia = G.year - 1; },
  setup: () => { const p = B.partner(); return p ? { p } : null; },
  icon: '📹', title: 'Amor à distância',
  text: (G, c) => `A chamada de vídeo travou de novo bem na hora do "eu te amo". Você ficou olhando a cara congelada de ${B.first(c.p)} no meio de uma careta.`,
  choices: [
    { t: () => `Visita surpresa (${R$(P(1200))})`, cond: () => B.cash() >= P(1200), fx: (G, c) => { B.money(-P(1200)); if (B.chance(sorte(0.6))) { B.bond(c.p, 15); B.stat('hap', 10); return ok(`Você apareceu na porta com flores e cara de rodoviária. ${B.first(c.p)} chorou, você chorou, o porteiro chorou.`); } B.bond(c.p, 3); B.stat('hap', -3); return `${B.first(c.p)} tinha viajado pra fazer surpresa pra você. Vocês se cruzaram em algum posto de estrada.`; } },
    { t: 'Morar na mesma cidade', fx: (G, c) => { B.bond(c.p, 12); B.stat('hap', 6); c.p.livesWith = true; B.setFlag('ya_distancia', 'fim'); return ok('Vocês decidiram acabar com a distância. A mudança teve 40 caixas e uma briga por causa de uma luminária.'); } },
    { t: 'Esfriou, melhor terminar', fx: (G, c) => { c.p.rel = 'ex'; B.bond(c.p, -10); B.stat('hap', -8); return ruim('A distância venceu. Vocês terminaram por chamada de vídeo, e a chamada nem travou dessa vez.'); } }
  ]
});

EV({
  id: 'ya_ex_mercado', min: 20, max: 35, p: 0.04,
  setup: () => { const ex = pick(B.npcs('ex')); return ex ? { ex } : null; },
  icon: '🛒', title: 'Encontro no mercado',
  text: (G, c) => `Corredor de congelados. Você de pijama e chinelo, com quatro lasanhas no carrinho. No fim do corredor: ${B.first(c.ex)}, ${B.gp(c.ex, 'seu', 'sua')} ex, impecável.`,
  choices: [
    { t: 'Se esconder atrás dos melões', fx: (G, c) => { if (B.chance(0.5)) { B.stat('hap', 1); return `Funcionou! Você esperou 20 minutos agachad${B.o()} e saiu com cãibra e dignidade.`; } B.stat('hap', -3); return ruim(`${B.first(c.ex)} te viu agachad${B.o()} atrás dos melões e acenou. Você acenou de volta com um melão.`); } },
    { t: 'Cumprimentar com confiança', fx: (G, c) => { if (B.chance(B.trait('carismatico') ? 0.75 : 0.4)) { B.stat('hap', 5); B.bond(c.ex, 5); return ok(`Você disse "oi, sumid${B.gp(c.ex, 'o', 'a')}!" com tanta confiança que o pijama virou look. ${B.first(c.ex)} saiu impressionad${B.gp(c.ex, 'o', 'a')}.`); } B.stat('hap', -2); return 'Você começou confiante e terminou explicando as quatro lasanhas: "são pra uma festa". Não eram.'; } },
    { t: 'Fingir uma ligação importante', fx: () => { B.stat('hap', -2); return `Você fingiu uma ligação com "o pessoal de Londres". O celular tocou no meio da encenação. ${B.npcs('mae').length ? 'Era sua mãe.' : 'Era a operadora oferecendo um plano novo.'}`; } },
    { t: 'Chamar pra um café', cond: () => !B.partner(), fx: (G, c) => { if (B.chance(B.trait('romantico') ? 0.45 : 0.3)) { c.ex.rel = 'namorado'; c.ex.together = 0; B.bond(c.ex, 25); B.stat('hap', 8); return ok(`O café virou almoço, o almoço virou jantar. Você e ${B.first(c.ex)} voltaram. Os amigos já estão revirando os olhos.`); } B.bond(c.ex, 5); return 'O café foi bom, mas lembrou vocês do motivo do término. Ficou uma amizade de "curtir os stories".'; } }
  ]
});

EV({
  id: 'ya_morar_junto', min: 20, max: 35, p: 0.05,
  cond: () => !!morandoJunto(),
  _t: () => { if (!B.partner()) B.newNpc({ rel: 'namorado', g: gAmor(), age: Math.max(18, B.age()), bond: 70 }); B.partner().livesWith = true; },
  setup: () => { const p = morandoJunto(); return p ? { p } : null; },
  icon: '🏡', dx: 'Morar junto', title: 'Vida a dois',
  text: (G, c) => `Morando com ${B.first(c.p)}, você descobriu que existem dois tipos de pessoa: as que deixam a toalha molhada em cima da cama e você.`,
  choices: [
    { t: 'Fazer uma escala de tarefas', fx: (G, c) => { if (B.chance(0.5)) { B.bond(c.p, 5); return ok(`A escala funcionou! Tem até ranking semanal. ${B.first(c.p)} está ganhando.`); } B.bond(c.p, -4); return ruim('A escala virou motivo de discussão. Quem lavou a louça na terça continua sendo um mistério nacional.'); } },
    { t: 'Deixar um bilhete fofo', fx: (G, c) => { B.bond(c.p, 6); return `Você deixou um bilhete com coração em cima da toalha. ${B.first(c.p)} deixou a toalha na cama de novo, com outro bilhete: "te amo também". Nada mudou. Tudo bem.`; } },
    { t: 'Guerra fria do ar-condicionado', fx: (G, c) => { B.bond(c.p, -2); B.stat('hap', 1); return `Você no 18 °C, ${B.first(c.p)} no 25 °C. O controle remoto mudou de esconderijo 47 vezes este ano.`; } }
  ]
});

EV({
  id: 'ya_moveis_casal', min: 20, max: 35, p: 0.04,
  cond: () => !!morandoJunto(),
  icon: '🪑', title: 'Teste de casal',
  fx: () => { const p = morandoJunto(); if (p) B.bond(p, 2); return 'Vocês montaram ' + B.gpar(p, 'juntos', 'juntas') + ' um móvel de caixa. O relacionamento sobreviveu. O móvel está torto. Ninguém fala sobre isso.'; }
});

EV({
  id: 'ya_sair_armario', min: 18, max: 35, p: 0.12, cd: 3,
  // quem já namora, noivou ou casou com alguém do mesmo gênero na frente da família já contou
  cond: G => G.me.orient !== 'h' && !G.flags.out && !G.npcs.some(p => p.alive && ['namorado', 'noivo', 'conjuge'].includes(p.rel) && p.g === G.me.g && (p.rel !== 'namorado' || (p.together || 0) >= 2)),
  icon: '🌈', dx: 'Contar para a família', title: 'Hora de contar?',
  text: () => `Você já se entende, já se aceita e está cansad${B.o()} de desconversar quando a tia pergunta dos "namoradinhos". Talvez seja hora de contar pra família.`,
  choices: [
    { t: 'Contar no almoço de domingo', fx: () => {
      B.setFlag('out');
      if (B.chance(0.75)) { const a = avo(); const q = a ? B.gp(a, 'seu avô', 'sua avó') : (mae() ? 'sua mãe' : 'seu tio'); B.parents().forEach(p => B.bond(p, 8)); B.stat('hap', 12); B.memory('Se abriu com a família', '🌈'); return ok(`Dois segundos de silêncio. Aí ${q} disse: "E daí? Passa o feijão." O almoço seguiu, mais leve do que nunca.`); }
      B.parents().forEach(p => B.bond(p, -2)); B.stat('hap', 5);
      return 'Teve gente que precisou de um tempo pra digerir. Mas o tempo passou, e no Natal já estavam perguntando quando você vai levar alguém pra ceia.';
    } },
    { t: 'Contar primeiro pros amigos', fx: () => { B.setFlag('ya_out_amigos'); B.friends().forEach(f => B.bond(f, 6)); B.stat('hap', 8); return ok('Seus amigos fizeram um brinde. Um disse "até que enfim!", outro jurou que sabia desde a oitava série.'); } },
    { t: 'Postar no Bobogram', fx: () => { B.setFlag('out'); B.followers(B.rand(50, 600)); B.stat('hap', 10); B.memory('Se abriu com o mundo', '🌈'); return ok('Seu post ganhou uma chuva de corações. A tia do zap comentou "ORGULHO!!!" com 14 emojis. A família inteira soube em sete minutos.'); } },
    { t: 'Ainda não, no meu tempo', fx: () => { B.stat('hap', 1); return 'Quando a tia perguntou de novo, você disse que estava namorando o pudim. Ganhou tempo até a Páscoa.'; } }
  ]
});

EV({
  id: 'ya_parada', min: 18, max: 35, p: 0.04,
  cond: G => !!G.flags.out || !!G.flags.ya_out_amigos,
  icon: '🏳️‍🌈', title: 'Parada',
  fx: () => { B.stat('hap', 5); B.friends().forEach(f => B.bond(f, 2)); return 'Você foi à Parada com os amigos. Dançou, cantou e saiu com um glitter que vai continuar encontrando pelos próximos dez anos.'; }
});

// ======================================================================
// FAMÍLIA: AVÓS, MÃE E A PRESSÃO DO CONCURSO
// ======================================================================

EV({
  id: 'ya_avo_zap', min: 18, max: 35, p: 0.05, cd: 4,
  setup: () => { const a = avo(); return a ? { a } : null; },
  icon: '🌻', title: 'Bom dia com flores',
  text: (G, c) => `${Quem(c.a)} descobriu as figurinhas do ZapZap. Agora te manda 30 imagens de "bom dia" com flores brilhantes, áudios de nove minutos e a notícia de que o ovo faz mal e faz bem na mesma semana.`,
  choices: [
    { t: 'Responder tudo com figurinha', fx: (G, c) => { B.bond(c.a, 4); return `Você responde cada bom dia com uma figurinha de gatinho. ${B.first(c.a)} acha que vocês têm longas conversas.`; } },
    { t: 'Ligar em vez de responder', fx: (G, c) => { B.bond(c.a, 10); B.stat('hap', 3); return ok('Vocês conversaram por uma hora. Você soube de três vizinhos, uma novela e da receita do bolo de fubá. Melhor que qualquer podcast.'); } },
    { t: 'Ensinar a usar direito', fx: (G, c) => { if (B.chance(0.5)) { B.bond(c.a, 6); return ok('Você ensinou a mandar áudio curto. O primeiro "áudio curto" teve 11 minutos, mas foi um avanço.'); } B.bond(c.a, 3); return `Você ensinou a fazer chamada de vídeo. Agora ${B.first(c.a)} liga às 6h da manhã com a câmera apontada pro teto.`; } }
  ]
});

EV({
  id: 'ya_avo_visita', min: 18, max: 35, p: 0.05, cd: 3,
  setup: () => { const a = avo(); return a ? { a } : null; },
  icon: '🍲', title: 'Almoço na casa dos avós',
  text: (G, c) => `Você foi visitar ${quem(c.a)}. Em cinco minutos já tinha um prato na sua frente e a pergunta: "tá comendo direito? Tá tão magrinh${B.o()}!"`,
  choices: [
    { t: 'Comer o terceiro prato', fx: (G, c) => { B.bond(c.a, 8); B.stat('hap', 5); B.stat('hea', -1); return ok(`Três pratos e um pedaço de bolo "pra levar". Você saiu rolando, mas ${B.first(c.a)} estava radiante.`); } },
    { t: 'Anotar as receitas de família', fx: (G, c) => { B.bond(c.a, 10); B.skill('culinaria', 5); B.setFlag('ya_receitas'); return ok('Você anotou a receita secreta do pudim. Ingrediente principal: "o olho". Quantidade: "o quanto pedir".'); } },
    { t: 'Consertar a TV', fx: (G, c) => { B.bond(c.a, 6); return `O "problema" da TV era o controle sem pilha. Você virou ${B.g('o técnico', 'a técnica')} oficial da família pra sempre.`; } }
  ]
});

EV({
  id: 'ya_avo_hospital', min: 18, max: 35, p: 0.03,
  setup: () => { const a = avo(75); return a ? { a } : null; },
  icon: '🏥', title: 'Turno no hospital',
  text: (G, c) => `${Quem(c.a)} foi internad${B.gp(c.a, 'o', 'a')} pra fazer uns exames. A família montou uma escala de acompanhantes. Seu turno: domingo à noite.`,
  choices: [
    { t: 'Pegar o turno com carinho', fx: (G, c) => { B.bond(c.a, 12); B.stat('karma', 4); B.stat('hea', -1); c.a.hea = B.clamp((c.a.hea || 60) + 5); return ok(`Você passou a noite na poltrona do hospital ouvindo histórias. Descobriu que ${B.first(c.a)} já ganhou um concurso de forró. Os exames vieram bons.`); } },
    { t: () => `Pagar um acompanhante (${R$(P(500))})`, cond: () => B.cash() >= P(500), fx: (G, c) => { B.money(-P(500)); B.bond(c.a, -3); return `${B.first(c.a)} disse que tudo bem, mas perguntou de você umas 14 vezes.`; } },
    { t: 'Levar um baralho', fx: (G, c) => { B.bond(c.a, 10); B.stat('hap', 4); c.a.hea = B.clamp((c.a.hea || 60) + 5); return ok(`Vocês jogaram buraco até as 2h. ${B.first(c.a)} ganhou todas e roubou em duas. A enfermeira entrou na aposta.`); } }
  ]
});

EV({
  id: 'ya_avo_conselho', min: 18, max: 35, p: 0.03,
  setup: () => { const a = avo(); return a ? { a } : null; },
  icon: '🧓', title: 'Sabedoria ancestral',
  fx: (G, c) => { B.bond(c.a, 3); return `${Quem(c.a)} te deu um conselho de vida: "${B.pick(['nunca confie em quem não gosta de pão', 'nunca saia de casa sem casaco, nem no verão', 'quem dorme cedo não vê a novela, mas vê o sol', 'casa limpa, coração leve, geladeira cheia'])}". Você não entendeu muito bem, mas vai seguir pra sempre.`; }
});

EV({
  id: 'ya_pai_ferramentas', min: 18, max: 35, p: 0.04,
  cond: () => sozinho() && !!paiOuMae(),
  setup: () => { const p = paiOuMae(); return p ? { p } : null; },
  icon: '🧰', title: 'Visita técnica',
  fx: (G, c) => { B.bond(c.p, 4); return c.p.rel === 'pai'
    ? 'Seu pai foi te visitar com uma caixa de ferramentas, "porque todo adulto precisa de uma". Consertou três coisas que você nem sabia que estavam quebradas.'
    : 'Sua mãe foi te visitar, achou suas cortinas "tristes" e voltou no dia seguinte com cortinas novas, furadeira e um vizinho pra ajudar.'; }
});

EV({
  id: 'ya_concurso', min: 20, max: 30, p: 0.04, cond: G => B.comum(G),
  setup: () => { const p = paiOuMae(); return p ? { p } : null; },
  icon: '📚', title: 'Faz um concurso!',
  text: (G, c) => `${B.cap(B.gp(c.p, 'seu pai', 'sua mãe'))} te mandou, pela 15ª vez, o link de um edital de concurso público: "Estabilidade, ${B.g('filho', 'filha')}! ESTABILIDADE!"`,
  choices: [
    { t: 'Estudar pro concurso', fx: (G, c) => { B.stat('int', 4); B.stat('hap', -4); B.bond(c.p, 6); B.setFlag('ya_concurseiro', G.year); return 'Você comprou uma apostila de duas mil páginas e um marca-texto de cada cor. A apostila te encara toda noite.'; } },
    { t: 'Seguir o coração', fx: (G, c) => { B.stat('hap', 4); B.bond(c.p, -3); return `Você disse que vai seguir seu sonho. ${Ele(c.p)} respondeu com um sermão de meia hora que começou com "quando eu tinha a sua idade...".`; } },
    { t: 'Fingir que está estudando', fx: (G, c) => { B.bond(c.p, 3); B.stat('karma', -1); return 'Você deixa a apostila aberta em cima da mesa, bem à vista. Ela está na página 3 há um ano.'; } }
  ]
});

// ======================================================================
// RENDA EXTRA, DELIVERY, DESAPEGO, TERAPIA E DECISÕES DO CORAÇÃO
// ======================================================================

EV({
  id: 'ya_largar_tudo', min: 24, max: 35, p: 0.03,
  cond: () => B.hasJob(),
  icon: '🏝️', title: 'Largar tudo?',
  text: 'Segunda-feira, 7h, ônibus lotado. Você viu um vídeo de alguém que largou o emprego pra vender brigadeiro na praia e passou o dia inteiro pensando nisso.',
  choices: [
    { t: 'Largar tudo e ir pra praia', fx: G => { G.job = null; B.setFlag('ya_largou_emprego', G.year); B.stat('hap', 12); B.memory('Largou tudo pra vender brigadeiro na praia', '🏝️'); if (B.chance(sorte(0.45))) { B.money(P(6000)); B.skill('culinaria', 6); return ok(`Seus brigadeiros viraram febre na orla! Você não ficou ric${B.o()}, mas já tem um ponto fixo, entre a escada e o segundo salva-vidas. O salva-vidas engordou.`); } B.money(-P(3000)); return G.money < P(2500) ? `Seis meses vendendo brigadeiro na praia. Você ficou bronzead${B.o()}, feliz e sem um tostão. O isopor ficou de garantia com o homem do gelo.` : `Seis meses vendendo brigadeiro na praia, e a conta fechou com ${R$(P(3000))} de prejuízo. Metade do estoque derreteu. A outra metade foi você.`; } },
    { t: 'Tirar férias primeiro', fx: () => { B.stat('hap', 6); return `Você tirou 15 dias de férias, foi pra praia, comeu brigadeiro e voltou convencid${B.o()} de que gosta de ar-condicionado.`; } },
    { t: 'Guardar o sonho pra depois', fx: () => { B.stat('hap', -2); return 'Você salvou o vídeo numa pasta chamada "um dia". A pasta tem 312 vídeos.'; } }
  ]
});

// ---------- mini-saga: o bolo de pote ----------
EV({
  id: 'ya_bolo_1', min: 18, max: 35, p: 0.04,
  cond: G => (G.money || 0) < P(60000), // "as contas apertaram" não serve para quem está com a conta cheia
  icon: '🧁', dx: 'Bolo de pote para vender', title: 'Renda extra',
  text: 'As contas apertaram e você teve uma ideia: vender bolo de pote. Você tem uma receita de família, um fogão e muita fé.',
  choices: [
    { t: 'Começar a vender', fx: () => { marca('ya_bolo'); B.skill('culinaria', 4); const v = P(B.rand(500, 1500)); B.money(v); B.stat('hap', 4); return ok(`Na primeira semana você vendeu 40 potes, comeu 12 e deu 8 de brinde. Lucro: ${R$(v)}. Alegria: enorme.`); } },
    { t: 'Vender só pros amigos', fx: () => { B.money(P(300)); B.friends().forEach(f => B.bond(f, 2)); return 'Você vendeu pros amigos. A maioria pagou com "te passo depois". Você ainda está esperando.'; } },
    { t: 'Fazer os testes e comer tudo', fx: () => { B.stat('hap', 4); B.stat('hea', -2); return 'Você fez 20 potes de teste e comeu todos. A empresa faliu antes de abrir. Deliciosamente.'; } }
  ]
});

EV({
  id: 'ya_bolo_2', min: 19, max: 36, p: 0.4,
  cond: () => passou('ya_bolo', 1),
  _t: G => { G.flags.ya_bolo = G.year - 1; },
  icon: '🧁', title: 'O império do pote',
  text: 'Seu bolo de pote fez sucesso! Uma padaria quer revender, e um influenciador quer "fazer uma parceria" (ele quer bolo de graça).',
  choices: [
    { t: 'Fechar com a padaria', fx: () => { B.money(P(6000)); B.stat('hap', 6); B.memory('Lançou o "Pote da Felicidade"', '🧁'); return ok('Seu bolo agora tem rótulo, código de barras e nome: "Pote da Felicidade". A família cobra royalties em abraços.'); } },
    { t: 'Mandar bolo pro influenciador', fx: () => { if (B.chance(sorte(0.4))) { B.money(P(3000)); B.followers(B.rand(300, 3000)); return ok('Ele postou e as vendas explodiram! Você passou a madrugada batendo massa e sorrindo.'); } B.money(-P(200)); return ruim('Ele comeu, não postou e pediu mais. Parceria de mão única.'); } },
    { t: 'Encerrar o império', fx: () => { B.stat('hap', 2); return 'Você encerrou as vendas. A cozinha finalmente voltou a ser cozinha, e não fábrica.'; } }
  ]
});

EV({
  id: 'ya_brecho', min: 18, max: 35, p: 0.04, cd: 4,
  icon: '🏷️', title: 'Desapego no BobOLX',
  text: 'Você anunciou suas coisas velhas no BobOLX. Em uma hora: 37 mensagens de "ainda disponível?", 12 propostas de troca por um celular quebrado e nenhuma venda.',
  choices: [
    { t: 'Insistir e negociar', fx: () => { if (B.chance(B.trait('malandro') || B.trait('carismatico') ? 0.7 : 0.4)) { B.money(P(800)); B.stat('hap', 3); return ok('Você vendeu tudo, até o patinete quebrado (pra um colecionador de patinetes quebrados).'); } B.stat('hap', -1); return 'Você vendeu uma luminária e entregou pessoalmente do outro lado da cidade. Gastou mais de Ubobo do que ganhou.'; } },
    { t: 'Doar tudo', fx: () => { B.stat('karma', 4); B.stat('hap', 3); return ok('Você doou tudo pra um bazar beneficente. Três meses depois, viu a sua jaqueta passar na rua. Ficava melhor no dono novo.'); } },
    { t: 'Guardar de volta no armário', fx: () => 'Tudo voltou pro armário "pro caso de precisar". Você nunca vai precisar.' }
  ]
});

EV({
  id: 'ya_delivery', min: 18, max: 35, p: 0.05, cd: 3,
  icon: '🛵', title: 'Cliente VIP',
  text: 'Você pediu delivery três vezes hoje. O entregador já sabe seu nome e que você "só vai pedir hoje porque o dia foi difícil". Todo dia é difícil.',
  choices: [
    { t: 'Cozinhar pelo menos uma vez', fx: () => { B.skill('culinaria', 3); if (B.chance(0.5)) { B.stat('hea', 2); return ok('Você cozinhou um macarrão e ficou bom! Pena que levou duas horas e usou nove panelas.'); } return 'Você queimou o arroz e pediu delivery. O entregador disse: "achei que você tinha sumido".'; } },
    { t: 'Continuar pedindo', fx: G => { G.flags.junk = true; if (!B.pay(P(1500))) { B.stat('hap', 1); return 'Você tentou continuar pedindo, mas o aplicativo recusou o cartão três vezes. Jantou miojo, com o orgulho ferido.'; } B.stat('hap', 3); return `Este ano você gastou ${R$(P(1500))} a mais com delivery. Dava uma viagem. Mas sem sair do sofá.`; } },
    { t: 'Pedir só salada pelo app', cond: () => B.cash() >= P(800), fx: () => { B.money(-P(800)); B.stat('hea', 2); return 'Você pediu salada pelo app. Veio com um molho que tinha mais calorias que uma feijoada.'; } }
  ]
});

EV({
  id: 'ya_entregador', min: 18, max: 35, p: 0.04, cd: 4,
  cond: () => sozinho(),
  icon: '🛵', title: 'Cliente ouro',
  fx: () => B.pick([
    'O entregador te desejou feliz aniversário antes de qualquer parente. Ele estava trazendo o seu bolo.',
    'Você ganhou o selo de "cliente ouro" no app de comida. Vem com desconto e com vergonha.',
    'O app de delivery te mandou uma retrospectiva do ano. Você pediu pastel em 41 sextas-feiras.'
  ])
});

// ---------- mini-saga: terapia ----------
EV({
  id: 'ya_terapia_1', min: 20, max: 35, p: 0.04,
  cond: G => !G.flags.a_terapia,
  setup: () => ({ f: amigo() }),
  icon: '🛋️', title: 'Isso é coisa pra terapia',
  text: (G, c) => c.f ? `Pela terceira vez no mês, ${B.first(c.f)} disse: "${B.g('amigo', 'amiga')}, isso aí é coisa pra terapia". Talvez seja.` : 'Pela terceira vez no mês, você se pegou conversando com a geladeira sobre seus sentimentos. Talvez seja hora de terapia.',
  choices: [
    { t: () => `Começar terapia (${R$(P(2400))}/ano)`, cond: () => B.cash() >= P(2400), fx: () => { B.money(-P(2400)); B.stat('hap', 6); marca('ya_terapia'); let x = ''; for (const d of ['ansiedade', 'insonia', 'depressao']) if (B.hasDisease(d) && B.chance(0.35)) { B.cure(d); x = ' Com o tempo, você foi se sentindo bem melhor.'; break; } return ok('Primeira sessão: você falou 50 minutos sem parar e saiu sem saber se tinha chorado de tristeza ou de alívio.' + x); } },
    { t: 'Clínica-escola, quase de graça', fx: () => { B.stat('hap', 4); marca('ya_terapia'); return 'Você conseguiu atendimento numa clínica-escola. A estagiária é ótima e anota tudo com uma caneta de gatinho.'; } },
    { t: 'Seguir um coach do Bobogram', cond: () => B.cash() >= P(300), fx: () => { B.money(-P(300)); B.stat('hap', -2); return ruim('O coach mandou você "vibrar na frequência da abundância". Você vibrou. A conta vibrou para baixo.'); } },
    { t: 'Desabafar com quem corta seu cabelo', fx: () => { B.stat('hap', 3); return 'Você contou a vida inteira na cadeira do salão. Saiu com ótimos conselhos e uma franja que não pediu.'; } }
  ]
});

EV({
  id: 'ya_terapia_2', min: 21, max: 36, p: 0.4,
  cond: () => passou('ya_terapia', 1),
  _t: G => { G.flags.ya_terapia = G.year - 1; },
  icon: '🛋️', title: 'Um ano de terapia',
  fx: () => { B.stat('hap', 5); B.stat('int', 1); return ok(B.pick([
    'Depois de um ano de terapia, você aprendeu a dizer "não". Sua família está em choque.',
    'Na terapia, você descobriu que seu medo de ligar pra pizzaria tem raízes profundas. Agora pede pelo app sem culpa.',
    'A terapeuta pediu uma carta pro seu eu de 15 anos. Você escreveu: "larga esse boné". Foi libertador.'
  ])); }
});

})();
