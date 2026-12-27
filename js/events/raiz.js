/* BoboLife — Brasil raiz: o caos cotidiano brasileiro (rua, feira, fila, ônibus, golpes, quermesse, superstições, bichos e absurdos) */
'use strict';
(function () {
const B = window.B;

// ---------- helpers locais ----------
const P = x => B.price(x);
const R$ = x => B.fmt(x);
const S = (k, d) => B.stat(k, d);
const o = () => B.o();
const g = (m, f) => B.g(m, f);
const tem = id => B.trait(id);
const sorte = p => Math.max(0.03, Math.min(0.97, p + (tem('sortudo') ? 0.15 : 0) - (tem('azarado') ? 0.15 : 0)));
const L = p => B.chance(sorte(p));
const ok = t => ({ t, c: 'good' });
const ruim = t => ({ t, c: 'bad' });
const ganha = v => { B.money(v); return R$(v); };
// gasto pequeno do dia a dia: se não tiver dinheiro, alguém pagou (não gera dívida)
const gasta = v => { const x = Math.min(v, Math.max(0, B.cash())); if (x > 0) B.money(-x); return x; };
const temCarro = () => (B.G.assets || []).some(a => a && a.kind === 'carro' && a.cat !== 'bike' && !(a.lic === 'moto' || /moto/i.test(a.name || '')) && !a.vlPatio); // bicicleta e moto também são kind 'carro'; o que está no pátio não leva ninguém
const soMoto = () => !(B.G.assets || []).some(a => a && a.kind === 'carro' && !/moto/i.test(a.name || ''));
const one = (kinds, f) => { const l = B.npcs(kinds).filter(p => B.perto(p) && (!f || f(p))); return l.length ? B.pick(l) : null; };
const quem = p => `${B.gp(p, 'seu', 'sua')} ${B.relName(p).toLowerCase()} ${B.first(p)}`;
const Quem = p => B.cap(quem(p));
const doQuem = p => `d${B.gp(p, 'o', 'a')} ${quem(p)}`; // "do seu tio X" / "da sua tia Y"
const ele = p => B.gp(p, 'ele', 'ela');
const Ele = p => B.cap(ele(p));
const perf = d => { const j = B.G.job; if (j) j.perf = B.clamp((j.perf == null ? 50 : j.perf) + d); };
const amigos = d => B.friends().forEach(p => B.bond(p, d));
const pais = d => B.parents().forEach(p => B.bond(p, d));
const viral = (a, b) => B.followers(B.rand(a, b));
const BR = G => G.country === 'BR';
const anoCopa = G => G.year % 4 === 2;
const temCachorro = () => one('pet', p => p.species === 'Cachorro');
// Minha casa (home.js): prédio ou casa, e o vizinho fixo
const HMx = () => (B.sys && B.sys.home) || null;
const PRED_RE = /apart|apto|quitinete|kitnet|flat|cobertura|studio|estúdio|loft/i;
const predioFB = G => { const a = G.home ? (G.assets || []).find(x => x.uid === G.home && x.kind === 'casa') : null; if (a) return ['quitinete', 'apto', 'cobertura'].includes(a.cat) || PRED_RE.test(a.name || ''); return !!(G.rent && PRED_RE.test(G.rent.name || '')); };
// prédio ou casa: o home.js sabe (inclusive a casa dos pais, sorteada uma vez por vida)
const emPredio = G => { const h = HMx(); if (h && h.predio) return !!h.predio(G); return !!(G.home || G.rent) && predioFB(G); };
const vizHM = G => { const n = G.hm && G.hm.nb; return n && n.first ? n : null; };
const vizNome = () => { const h = HMx(); return h && h.nbName ? h.nbName() : null; };
// cidades a centenas de quilômetros do mar (a promessa de praia só faz graça nelas)
const LONGE_MAR = new Set(['Belo Horizonte', 'Goiânia', 'Brasília', 'Cuiabá', 'Campo Grande', 'Teresina', 'Uberlândia', 'Ribeirão Preto', 'Manaus', 'Porto Velho', 'Rio Branco', 'Palmas', 'Boa Vista', 'Londrina', 'Petrolina', 'Las Vegas', 'Chicago']);
// idade e estado: menor de idade, morar fora da casa dos pais, parentes que existem de verdade
const menor = () => B.age() < 18;
const moraFora = () => { const G = B.G, f = G.flags; return !!(G.home || G.rent || ((f.a_morou_sozinho || f.republica) && !f.ya_voltou_pais) || B.spouse()); };
const lista = a => (a.length > 1 ? a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1] : a[0] || '');
// "pra mãe, pro pai, pra vó..." só com quem está vivo e por perto
const alos = () => {
  const l = [];
  if (one('mae')) l.push('pra mãe');
  if (one('pai')) l.push('pro pai');
  const av = B.npcs('avo');
  if (av.some(x => x.g === 'f')) l.push('pra vó'); else if (av.length) l.push('pro vô');
  if (B.partner()) l.push('pro mozão');
  const k = B.kids();
  if (k.length) l.push(k.length > 1 ? 'pros filhos' : B.gp(k[0], 'pro filho', 'pra filha'));
  if (B.npcs('neto').length) l.push('pros netos');
  if (one('tio', x => x.g === 'f') || B.age() < 40) l.push('pra tia');
  return l;
};
const tia = () => one('tio', x => x.g === 'f') || B.age() < 45;
// sítio: do tio que existe; sem NPC, "seu tio" genérico até uns 45 anos, depois um amigo da família
const sitio = () => { const t = one('tio'); if (t) return { d: doQuem(t), q: B.gp(t, 'o tio', 'a tia') }; return B.age() < 45 ? { d: 'do seu tio', q: 'o tio' } : { d: 'de um amigo da família', q: 'o dono do sítio' }; };

// registro: aplica "só no Brasil" (exceto world:true) e cooldown (cd: anos) com flag do ano
const ev = d => {
  const cd = d.cd ? d.cd + 7 : 0, world = d.world, cond0 = d.cond, setup0 = d.setup;
  delete d.cd; delete d.world;
  const key = d.id + '_cd';
  d.cond = G => (world || BR(G)) && (!cd || G.flags[key] == null || G.year - G.flags[key] >= cd) && (!cond0 || cond0(G));
  if (cd) {
    d.once = false;
    d.setup = G => { const c = setup0 ? setup0(G) : {}; if (c) G.flags[key] = G.year; return c; };
  }
  return B.ev(d);
};

// =====================================================================
// RUA, CHUVA E CIDADE
// =====================================================================
ev({ id: 'rz_alagamento', min: 8, max: 90, p: 0.03, cd: 6, icon: '🌊', title: 'A rua virou rio',
  text: 'Choveu quinze minutos e sua rua virou um rio. Tem um sofá descendo a correnteza e um vizinho remando dentro de uma bacia.',
  choices: [
    { t: 'Atravessar com água na canela', fx: () => {
      if (L(0.4)) { S('hap', 2); return 'Você atravessou com bravura e chegou do outro lado. Só o chinelo não voltou: ele seguiu carreira solo rumo ao mar.'; }
      if (B.chance(0.5)) { S('hea', -3); B.disease('resfriado'); return ruim('Você pisou num buraco submerso e afundou até a cintura. Saiu de lá com um sapo de brinde e o nariz escorrendo.'); }
      const v = P(B.rand(10, 50)); B.money(v); S('hap', 3);
      return ok(`No meio da enxurrada, uma nota de ${R$(v)} grudou na sua perna. A chuva tira, a chuva dá.`);
    } },
    { t: 'Esperar na padaria', fx: () => { gasta(P(15)); S('hap', 2); return B.chance(0.5) ? `Você esperou três horas na padaria, tomou quatro pingados e virou amig${o()} de infância do chapeiro.` : `A água não baixava e a padaria fechou com você dentro. Você cochilou no balcão abraçad${o()} num sonho de padaria.`; } },
    { t: 'Pegar carona na boia do vizinho', sub: 'é uma boia de unicórnio', fx: () => { if (L(0.5)) { viral(300, 4000); S('hap', 6); return ok('Você desceu a rua numa boia de unicórnio acenando como em desfile de Carnaval. O vídeo rodou o bairro inteiro.'); } S('hea', -2); return ruim('A boia furou na esquina. Você terminou o trajeto nadando cachorrinho, com plateia nas janelas.'); } },
    { t: 'Passar de carro, com fé', cond: () => temCarro() && B.age() >= 18, fx: () => { if (L(0.35)) { S('hap', 4); return 'O carro virou submarino por vinte metros e saiu do outro lado pingando. Você se sentiu em filme de ação.'; } const v = P(B.rand(1500, 4000)); B.money(-v); return ruim(`O motor bebeu água e morreu no meio da rua. Guincho, oficina e secador de cabelo: ${R$(v)}.`); } }
  ] });

ev({ id: 'rz_falta_luz', min: 10, max: 110, p: 0.03, icon: '🕯️', title: 'Acabou a luz!',
  text: 'Faltando cinco minutos para o último capítulo da novela revelar quem matou o vilão, acabou a luz. O bairro inteiro gritou ao mesmo tempo.',
  choices: [
    { t: 'Ver no celular com 4% de bateria', fx: () => { if (L(0.45)) { S('hap', 6); return ok(`Você viu a revelação com 1% de bateria e o brilho no mínimo. Gritou sozinh${o()} no escuro. Valeu cada por cento.`); } S('hap', -5); return ruim('A bateria acabou no exato segundo em que o assassino tirou a máscara. Você vai morrer sem saber. (Foi o mordomo.)'); } },
    { t: 'Ligar pra tia narrar', sub: 'ela mora em outro bairro', fx: () => { S('hap', 4); const t = one('tio', p => p.g === 'f'); if (t) B.bond(t, 4); return `${t ? Quem(t) : B.cap(B.tia())} narrou o capítulo pelo telefone com tanta emoção que ficou melhor que a novela. Fez até as vozes.`; } },
    { t: 'Correr pra casa do vizinho do gerador', fx: () => { if (B.chance(0.6)) { S('hap', 5); return ok('Vinte e três pessoas se espremeram no sofá do vizinho. Teve pipoca, choro coletivo e uma briga sobre o final.'); } S('hap', -3); return ruim('O diesel do gerador acabou na cena final. Vinte e três pessoas te olharam como se a culpa fosse sua.'); } },
    { t: 'Inventar um final e espalhar', cond: () => B.age() >= 12, fx: () => { if (tem('malandro') || L(0.4)) { viral(100, 1500); S('hap', 5); return ok('Seu final inventado rodou o bairro. Quando a reprise passou, metade da rua preferiu a sua versão.'); } S('karma', -3); return ruim('Você espalhou que a assassina era a avó boazinha. A vizinha acreditou, passou mal e não fala mais com você.'); } }
  ] });

ev({ id: 'rz_onibus_lotado', min: 12, max: 80, p: 0.03, cd: 5, icon: '🚌', title: 'Ônibus lotado',
  text: 'O ônibus chegou tão lotado que a porta fechou com metade de você dentro e metade no ponto.',
  choices: [
    { t: 'Encaixar no estilo Tetris', fx: () => { if (B.chance(0.5)) { S('hap', 1); return 'Você se encaixou entre um violão, um bolo de aniversário e um senhor que te contou a vida inteira. Chegou sabendo o nome dos netos dele.'; } S('hea', -2); return `Você viajou numa perna só, agarrad${o()} numa barra que nem era sua. Chegou com cãibra e um novo respeito pelos flamingos.`; } },
    { t: 'Pedir pra alguém segurar a mochila', fx: () => { if (L(0.6)) { S('hap', 4); return ok(`A senhora sentada segurou sua mochila, devolveu com um pão de queijo dentro e disse: "Você tá muito magrinh${o()}." Anjo de crochê.`); } S('hea', 1); return 'A senhora desceu três pontos antes com sua mochila no colo. Você correu dois quarteirões atrás dela. Ela devolveu rindo: "Achei que você vinha junto!"'; } },
    { t: 'Esperar o próximo', fx: () => { if (L(0.3)) { S('hap', 4); return ok(`O próximo veio vazio e com ar-condicionado funcionando. Você viajou desconfiad${o()}, como quem vê um unicórnio.`); } S('hap', -2); return ruim('O próximo demorou cinquenta minutos e veio mais lotado ainda. Tinha até uma cabra. Ninguém explicou a cabra.'); } },
    { t: 'Ir a pé', fx: () => { S('hea', 3); return `Você foi a pé e chegou suad${o()} e atrasad${o()}, mas ultrapassou o ônibus no caminho. Duas pessoas acenaram lá de dentro.`; } }
  ] });

ev({ id: 'rz_ubobo_cardapio', min: 18, max: 90, p: 0.03, icon: '🚗', dx: 'O motorista e o cardápio de assuntos', title: 'Cardápio de assuntos',
  text: () => `O motorista do Ubobo te entregou um cardápio plastificado: "Assuntos de hoje: Futebol, Minha ex-mulher, Teorias da conspiração. Silêncio: ${R$(P(3))} a mais."`,
  choices: [
    { t: 'Futebol', fx: () => { if (B.chance(0.5)) { S('hap', 4); return ok('Vocês torcem pro mesmo time! Ele deu mais duas voltas no quarteirão só pra terminar a análise tática e não cobrou o extra.'); } S('hap', -3); return ruim('Times rivais. Ele te deixou duas quadras antes "por causa do trânsito". Não tinha trânsito.'); } },
    { t: 'A ex-mulher dele', fx: () => { S('hap', 3); return 'Quarenta minutos de história, com reviravoltas, uma traição envolvendo um papagaio e um final em aberto. Você deu cinco estrelas e pediu a parte dois.'; } },
    { t: 'Teorias da conspiração', fx: () => { S('hap', 2); S('int', -1); return B.pick([`Você desceu convencid${o()} de que os pombos são drones do governo. Pelo menos a corrida foi barata.`, 'Agora você desconfia do seu micro-ondas. Ele sabe de alguma coisa.']); } },
    { t: 'Pagar pelo silêncio', fx: () => { gasta(P(3)); S('hap', tem('timido') ? 7 : 3); return 'Silêncio absoluto. Ele até desligou o rádio. Viagem perfeita... até ele cantarolar baixinho uma sofrência no último semáforo.'; } }
  ] });

ev({ id: 'rz_buraco_turistico', min: 16, max: 95, p: 0.025, icon: '🕳️', title: 'O buraco famoso',
  text: 'O buraco da sua rua completou dois anos. Os vizinhos querem fazer festa de aniversário pra ele, com bolo, balão e parabéns.',
  choices: [
    { t: 'Organizar a festa', fx: () => { S('hap', 5); if (L(0.4)) { viral(500, 6000); return ok('A TV Bobo cobriu o aniversário do buraco ao vivo. No dia seguinte a prefeitura tapou. Foi a obra mais rápida da história da cidade.'); } return 'Teve bolo, pagode e até padrinho. O buraco ganhou presentes e continua lá, firme, celebrando a vida.'; } },
    { t: 'Plantar uma bananeira dentro', fx: () => { S('karma', 2); if (B.chance(0.5)) { S('hap', 5); return ok('A bananeira cresceu, deu cacho e virou ponto turístico. Agora tem fila pra selfie e um ambulante vendendo água de coco do lado.'); } S('hap', -2); return ruim('Um caminhão da prefeitura passou, ignorou o buraco e atropelou a bananeira. A luta continua.'); } },
    { t: 'Vender pipoca ao lado', fx: () => { const v = P(B.rand(80, 400)); B.money(v); return ok(`Você montou uma carrocinha de pipoca do lado do buraco e faturou ${R$(v)}. Agora torce pra ele nunca ser tapado.`); } },
    { t: 'Desviar como sempre', fx: () => { if (L(0.6)) return 'Você desviou com a elegância de quem desvia há dois anos. Profissional.'; S('hea', -3); return ruim(`Distraíd${o()} no celular, você esqueceu do buraco por um segundo. O buraco não esqueceu de você.`); } }
  ] });

ev({ id: 'rz_enquete_bairro', min: 18, max: 95, p: 0.025, icon: '📊', title: 'Enquete do bairro',
  text: 'O grupo do bairro no ZapZap abriu uma enquete urgente: "Qual vai ser o nome do cachorro comunitário?". Já são 214 mensagens e duas amizades desfeitas.',
  choices: [
    { t: 'Votar em "Caramelo", o clássico', fx: () => { S('hap', 2); return 'Caramelo venceu com 87% dos votos. O cachorro, que já atendia por Caramelo, não entendeu a cerimônia.'; } },
    { t: 'Sugerir "Doutor Pipoca da Silva"', fx: () => { if (L(0.5)) { S('hap', 5); return ok('"Doutor Pipoca da Silva" ganhou de virada. O cachorro ganhou plaquinha com o nome e você virou gênio do bairro.'); } S('hap', -1); return 'Seu nome perdeu por um voto. O voto decisivo foi do presidente da associação de moradores, que você deixou no vácuo anos atrás. Ele não esquece.'; } },
    { t: 'Silenciar o grupo por um ano', fx: () => { S('hap', 4); return 'Paz. Quando você voltou, a enquete era sobre o horário do sino, o cachorro tinha três nomes e o presidente da associação tinha sido destituído.'; } },
    { t: 'Questionar as regras da enquete', fx: () => { S('hap', -2); S('karma', -1); return `Você questionou a lisura do processo eleitoral do cachorro. Foi removid${o()} e readicionad${o()} três vezes. Virou lenda.`; } }
  ] });

ev({ id: 'rz_galo', min: 6, max: 95, p: 0.025, world: true, icon: '🐓', title: 'O galo das 3h',
  text: 'O galo do vizinho resolveu cantar todo dia às 3h da manhã. Ele não tem relógio. Ele tem é rancor.',
  choices: [
    { t: 'Conversar com o vizinho', fx: () => { if (B.chance(0.55)) { S('hap', 4); return ok('O vizinho pediu desculpas e te deu uma dúzia de ovos caipiras. O galo continua cantando, mas agora você ouve com outra cabeça.'); } S('hap', -2); return 'O vizinho explicou que o galo mora na rua há mais tempo que você e, portanto, tem prioridade. Difícil argumentar.'; } },
    { t: 'Gravar o galo e postar', cond: () => B.age() >= 12, fx: () => { if (L(0.4)) { viral(2000, 15000); S('hap', 5); return ok('O vídeo do galo das 3h bombou. Ele agora tem mais seguidores que você e até um empresário.'); } return 'O vídeo teve 12 visualizações. Onze foram do vizinho, orgulhoso do galo.'; } },
    { t: 'Virar uma pessoa matinal', cond: () => B.age() >= 14, fx: () => { S('int', 2); S('hea', 2); S('hap', -2); return `Você passou a acordar às 3h junto com o galo. Ficou produtiv${o()}, disciplinad${o()} e absolutamente insuportável.`; } },
    { t: 'Dormir com o travesseiro na cabeça', fx: () => { if (B.chance(0.5)) { S('hap', 2); return 'Você dormiu abraçad' + o() + ' no travesseiro como um sanduíche. Funcionou. Acordou com o rosto amassado e a alma descansada.'; } S('hea', -1); return 'O galo é mais forte que qualquer travesseiro. Você passou o ano com olheira e ódio por despertadores com penas.'; } }
  ] });

ev({ id: 'rz_pombo_escolheu', min: 8, max: 95, p: 0.02, world: true, icon: '🐦', title: 'Um pombo te escolheu',
  text: () => `Um pombo decidiu que você é a pessoa dele. Ele te espera no portão, te segue até o ponto e te encara pela janela ${B.inSchool() ? 'da sala de aula' : B.hasJob() ? 'do trabalho' : 'da cozinha'}.`,
  choices: [
    { t: 'Adotar o pombo', fx: () => { const nome = B.pick(['Seu Arlindo', 'Pombaldo', 'Dona Penosa', 'Juscelino']), p = B.addPet({ species: 'Pombo', name: nome, g: nome === 'Dona Penosa' ? 'f' : 'm', icon: '🐦', maxAge: 12 }); S('hap', 5); return ok(`Você adotou o pombo e deu o nome de ${p.first}. ${B.gp(p, 'Ele', 'Ela')} não aprendeu nenhum truque, mas nunca mais saiu do seu lado.`); } },
    { t: 'Dar um nome e manter distância', fx: () => { S('hap', 2); return 'Você batizou o pombo de Juscelino e estabeleceu limites saudáveis. Ele respeita. Às vezes.'; } },
    { t: 'Tentar despistar', fx: () => { if (L(0.4)) return 'Você trocou de caminho, de ônibus e de boné. O pombo desistiu. Você sente uma pontinha de saudade.'; S('hap', -3); return ruim('No dia seguinte ele voltou com mais trinta pombos. Agora é uma comitiva.'); } }
  ] });

// =====================================================================
// FEIRA, PADARIA E COMIDA
// =====================================================================
ev({ id: 'rz_feira_xepa', min: 14, max: 95, p: 0.03, cd: 5, icon: '🍉', title: 'Hora da xepa',
  text: () => `Fim de feira, hora da xepa! O feirante grita: "Tudo a ${R$(P(2))}, ${g('freguês', 'freguesa')}! Leva que tá dado!"`,
  choices: [
    { t: 'Encher a sacola', fx: () => { const v = gasta(P(B.rand(15, 40))); S('hea', 3); return `${v ? `Você gastou ${R$(v)} e voltou` : 'Com as moedas que achou no sofá, você voltou'} com seis quilos de chuchu, três abacaxis e um maracujá que parecia uva-passa. A família vai comer chuchu até o Natal.`; } },
    { t: 'Pechinchar mais ainda', fx: () => { if (tem('malandro') || tem('carismatico') || L(0.35)) { S('hap', 5); return ok('Você pechinchou tão bem que o feirante te deu uma melancia de brinde e te chamou pra trabalhar com ele.'); } S('hap', -2); return ruim(`O feirante se ofendeu, disse que você não é mais ${g('freguês', 'freguesa')} dele e te riscou do coração.`); } },
    { t: 'Pastel e caldo de cana', fx: () => { gasta(P(18)); S('hap', 5); S('hea', -1); return B.chance(0.3) ? 'O pastel de carne veio só com ar e uma azeitona solitária. Pastel de vento premium. Mesmo assim, melhor refeição da semana.' : `Pastel crocante e caldo de cana com limão. Você sentou no meio-fio e se sentiu ${g('dono', 'dona')} do mundo.`; } },
    { t: 'Provar tudo e não comprar nada', fx: () => { S('karma', -2); if (L(0.5)) { S('hap', 3); return 'Você provou uva, manga, ponkan e queijo. Almoçou de graça. O feirante anotou sua cara.'; } gasta(P(20)); return ruim(`Na quinta provinha, o feirante te entregou uma sacola: "Agora paga, ${g('campeão', 'campeã')}." Você levou quatro quilos de ponkan.`); } }
  ] });

ev({ id: 'rz_padaria_segredo', min: 16, max: 95, p: 0.02, icon: '🥖', dx: 'O segredo do pão na chapa', title: 'O segredo da chapa',
  text: () => `Você é cliente da padaria há tanto tempo que o chapeiro, emocionado, decidiu te revelar o segredo do pão na chapa perfeito.`,
  choices: [
    { t: 'Ouvir com atenção', fx: () => { B.skill('culinaria', 6); S('hap', 3); return `O segredo: manteiga de verdade, chapa bem quente e "não ter pressa na vida". Você saiu mais sábi${o()} e com fome.`; } },
    { t: 'Gravar escondido pra postar', fx: () => { if (L(0.4)) { viral(500, 6000); return ok('O vídeo "Segredo do pão na chapa" bombou. O chapeiro virou celebridade e agora cobra cachê pra fazer seu pão.'); } S('karma', -2); return ruim('O chapeiro viu o celular, parou no meio da frase e disse: "Agora você nunca vai saber." Doeu.'); } },
    { t: 'Confessar que prefere pão de forma', fx: () => { S('hap', -3); return ruim(`A padaria inteira ficou em silêncio. O caixa derrubou o troco. Você foi gentilmente convidad${o()} a frequentar outra padaria.`); } },
    { t: () => `Pedir pra virar ${g('sócio', 'sócia')}`, fx: () => { if (L(0.25)) { B.setFlag('rz_socio_padaria'); S('hap', 6); return ok(`Ele aceitou! Agora você é ${g('sócio', 'sócia')} de 1% da padaria, com pagamento em pingado e pão na chapa vitalícios.`); } S('hap', 2); return 'Ele riu por cinco minutos e te deu um sonho de padaria como prêmio de consolação.'; } }
  ] });

ev({ id: 'rz_vendedor_panela', min: 25, max: 95, p: 0.025, icon: '🍳', title: 'Vendedor de panelas',
  text: '"Bom dia! Jogo de doze panelas antiaderentes, à prova de tudo, até de sogra! Em doze vezes sem juros!", disse o vendedor, já com o pé dentro da sua casa.',
  choices: [
    { t: 'Comprar o jogo', fx: () => { const v = P(1200); if (!B.pay(v)) return ruim('O cartão recusou. O vendedor te deu um pegador de massa de brinde, por pena.'); if (L(0.5)) { B.addItem({ kind: 'item', name: 'Jogo de panelas eterno', icon: '🍳', value: Math.round(v * 0.6) }); return ok(`As panelas são realmente indestrutíveis. Seus netos vão herdar. ${B.npcs('sogro').some(x => x.g === 'f') ? 'Sua sogra' : 'Sua vizinha'} tentou riscar e não conseguiu.`); } return ruim('A primeira panela descascou no primeiro ovo. O telefone do vendedor agora é de uma pizzaria.'); } },
    { t: 'Deixar ele fazer a demonstração', fx: () => { S('hap', 3); return 'Ele fez um omelete, depois um arroz, depois um estrogonofe. Ficou pro almoço, pro café e contou a história da família inteira. Não vendeu nada, mas que dia!'; } },
    { t: 'Dizer que já tem panela', fx: () => { gasta(P(10)); return 'Ele tirou da mochila um catálogo de tampas avulsas, um ralador de seis lados e um bloco de rifa. Você comprou a rifa pra encerrar o assunto.'; } },
    { t: 'Fingir que não tem ninguém em casa', fx: () => { if (L(0.5)) return 'Você ficou imóvel atrás da cortina por quinze minutos. Ele foi embora. Vitória da estratégia.'; S('hap', -2); return ruim('No silêncio total, seu celular tocou no volume máximo com a sofrência mais alta da playlist. O vendedor sorriu: "Eu espero."'); } }
  ] });

ev({ id: 'rz_troco_bala', min: 16, max: 95, p: 0.025, cd: 6, icon: '🍬', dx: 'Bala de troco', title: 'Sem troco',
  text: '"Tô sem troco, pode ser em bala?", perguntou a moça do caixa, já te entregando cinco balas de hortelã.',
  choices: [
    { t: 'Aceitar as balas', fx: () => { S('hap', 1); return 'Você aceitou. Somando todas as vezes, você tem umas 340 balas de hortelã em casa. Seu hálito é invencível.'; } },
    { t: 'Pagar a próxima compra com bala', fx: () => { if (L(0.4)) { S('hap', 4); return ok('Você voltou no dia seguinte e pagou um pão com dez balas. A moça riu, aceitou e disse que você fechou o ciclo. Lenda.'); } S('hap', -1); return '"Bala só sai, não entra." O sistema é cruel.'; } },
    { t: 'Pedir uma raspadinha no lugar', cond: () => !menor(), fx: () => { if (B.chance(sorte(0.12))) { const v = P(B.pick([20, 50, 100])); B.money(v); S('hap', 5); return ok(`Você raspou ali mesmo e ganhou ${R$(v)}! Agora quem ficou sem troco foi a moça.`); } return 'A raspadinha não deu nada. Mas você saiu com aquela sensação gostosa de que quase foi.'; } },
    { t: 'Deixar anotado', fx: () => { S('karma', 1); return 'A moça anotou num caderninho: "devo 35 centavos". Anos depois ela ainda te cumprimenta com cara de quem deve. Relação baseada em confiança.'; } }
  ] });

ev({ id: 'rz_rodizio', min: 16, max: 85, p: 0.025, icon: '🍕', title: 'Rodízio de pizza',
  text: 'Rodízio de pizza! O garçom passa a cada trinta segundos com sabores cada vez mais estranhos: estrogonofe com batata palha, banana com canela, brócolis com chocolate...',
  choices: [
    { t: 'Aceitar tudo que passar', fx: () => { S('hap', 6); S('hea', -3); return 'Você comeu 23 fatias de 19 sabores. A de feijoada com couve foi um erro, mas você aceitou porque ele ofereceu com tanto carinho.'; } },
    { t: 'Esperar a calabresa', fx: () => { if (L(0.35)) { S('hap', 5); return ok('A calabresa finalmente veio. Foi a melhor fatia da sua vida, porque custou caro emocionalmente.'); } S('hap', -2); return ruim(`A calabresa nunca veio. Você comeu catorze fatias de milho com requeijão esperando. Sente-se traíd${o()}.`); } },
    { t: 'Ir direto pras doces', fx: () => { S('hap', 4); S('hea', -1); return 'Você abriu com pizza de brigadeiro e fechou com pizza de chocolate branco com morango. A ordem natural das coisas não te pertence.'; } },
    { t: 'Levar umas fatias na bolsa', fx: () => { S('karma', -2); if (L(0.6)) { S('hap', 3); return 'Você saiu com seis fatias embrulhadas em guardanapo. Café da manhã garantido. Só o garçom viu, e ele piscou pra você.'; } S('hap', -3); return ruim('A fatia de calabresa vazou na bolsa no meio do salão. O garçom te olhou com uma decepção que você vai lembrar para sempre.'); } }
  ] });

ev({ id: 'rz_marmita', min: 18, max: 70, p: 0.03, cond: G => B.officeJob(G), icon: '🍱', title: 'Marmita roubada',
  text: 'Alguém comeu sua marmita da geladeira da firma. Era a lasanha que você guardou com amor desde domingo.',
  choices: [
    { t: 'Colar um bilhete passivo-agressivo', fx: () => { S('hap', -1); return 'Você colou: "A quem comeu minha lasanha: espero que tenha valido a pena." No dia seguinte, alguém respondeu no mesmo papel: "Valeu. Tava sem sal." A guerra começou.'; } },
    { t: 'Investigar como detetive', fx: () => { if (B.me().int > 55 || L(0.4)) { S('hap', 5); perf(2); return ok('Você analisou migalhas, lixo e hálitos. Foi o gerente! Ele te pagou um almoço caprichado pra você não contar pra ninguém.'); } return 'Você interrogou o andar inteiro. Ninguém confessou. Até hoje você desconfia do estagiário, que é vegano.'; } },
    { t: 'Comer a marmita de outro', sub: 'olho por olho', fx: () => { S('karma', -4); if (L(0.5)) { S('hap', 3); return `Você comeu uma marmita aleatória. Era sobra de feijoada. Você se sentiu culpad${o()} e muito bem alimentad${o()}.`; } perf(-5); S('hap', -3); return ruim('Você comeu a marmita do chefe. Ele descobriu pela câmera. Agora você leva bronca e marmita com cadeado.'); } },
    { t: 'Trazer uma marmita armadilha', fx: () => { S('hap', 5); return ok('Você trouxe uma marmita com pimenta de verdade. No dia seguinte, um colega apareceu com a boca inchada dizendo que era "alergia". Justiça foi feita.'); } }
  ] });

// =====================================================================
// BUROCRACIA, BANCO, GOLPES E PROMOÇÕES
// =====================================================================
ev({ id: 'rz_fila_banco', min: 18, max: 95, p: 0.025, cd: 6, icon: '🏦', title: 'Fila do banco',
  text: 'Fila do banco: 38 pessoas, um caixa aberto e um cartaz dizendo "Estamos trabalhando para melhor atendê-lo".',
  choices: [
    { t: 'Esperar com paciência', fx: () => { S('hap', -3); return B.chance(0.5) ? `Duas horas e meia depois, você foi atendid${o()}. Nesse tempo ouviu a história de vida de quatro senhoras e foi convidad${o()} pra um casamento.` : 'Quando chegou sua vez, o caixa fechou pro almoço. A fila inteira suspirou em uníssono.'; } },
    { t: 'Tentar o caixa eletrônico', fx: () => { if (L(0.5)) { S('hap', 3); return 'O caixa eletrônico funcionou de primeira. Você saiu de lá se sentindo hacker.'; } S('hap', -4); return ruim('O caixa eletrônico engoliu seu cartão, apitou e mostrou: "Volte sempre". Você voltou. Várias vezes.'); } },
    { t: 'Organizar a fila', fx: () => { if (tem('carismatico') || L(0.4)) { S('karma', 3); S('hap', 4); return ok('Você criou senhas de papel, separou a preferencial e distribuiu balas. O gerente te ofereceu emprego. Você recusou com elegância.'); } return 'Você tentou organizar e criou três filas paralelas, uma revolta e um grupo no ZapZap chamado "Fila do Banco Resistência".'; } },
    { t: 'Desistir e usar o aplicativo', fx: () => { if (B.age() >= 65) { S('hap', -2); return 'O aplicativo pediu senha, contrassenha, selfie, token e o nome do seu primeiro bicho de estimação. Você voltou pra fila.'; } S('hap', 2); return 'O aplicativo resolveu em dois minutos. Você se perguntou por que tinha ido ao banco. Resposta: tradição.'; } }
  ] });

ev({ id: 'rz_cartorio', min: 18, max: 95, p: 0.025, icon: '📜', title: 'Cartório',
  text: 'No cartório, a atendente avisa que falta "uma cópia autenticada da cópia autenticada do documento original autenticado".',
  choices: [
    { t: 'Voltar com tudo certinho', cond: () => B.cash() >= P(200), fx: () => { const v = P(B.rand(80, 200)); B.money(-v); return `Você voltou três vezes e gastou ${R$(v)} em cópias, selos e carimbos. Finalmente: você existe oficialmente. Comemore com moderação.`; } },
    { t: 'Argumentar com lógica', fx: () => { if (B.me().int > 70 && L(0.45)) { S('hap', 5); return ok('Sua argumentação foi tão perfeita que a atendente parou, pensou e carimbou. Os colegas aplaudiram. Nunca tinha acontecido.'); } S('hap', -3); return ruim('A atendente ouviu tudo com atenção e respondeu: "Lógica não é documento." E chamou a próxima senha.'); } },
    { t: 'Levar um bolo de fubá pra atendente', fx: () => { if (L(0.55)) { S('hap', 4); return ok('Ela provou o bolo, sorriu e achou uma "brecha no sistema". Tudo resolvido em cinco minutos. Bolo de fubá: o documento mais poderoso do país.'); } S('hap', -1); return 'Ela agradeceu o bolo e pediu pra você reconhecer firma da receita.'; } },
    { t: 'Desistir de existir oficialmente', fx: () => { S('hap', 3); B.setFlag('rz_sem_firma'); return 'Você decidiu viver sem aquele documento. Guardou a senha do cartório na carteira, para provar que pelo menos esteve lá.'; } }
  ] });

ev({ id: 'rz_foto_documento', min: 18, max: 90, p: 0.025, icon: '🪪', title: 'Foto do documento',
  text: 'Dia de renovar o documento. O sistema caiu às 8h01, voltou às 11h43 e o fotógrafo avisou: "Não pode sorrir, não pode piscar, não pode existir muito."',
  choices: [
    { t: 'Fazer cara séria', fx: () => { if (L(0.3)) { S('hap', 4); return ok('Milagre: você saiu bem na foto do documento. Primeira vez na história da repartição. O fotógrafo quis emoldurar.'); } S('hap', -2); return `Sua foto ficou parecendo ficha de procurad${o()} por roubo de galinha. Você vai carregar essa cara por dez anos.`; } },
    { t: 'Sorrir só com os olhos', fx: () => 'Você sorriu só com os olhos. Na foto, ficou com cara de quem esconde um segredo. O pessoal do aeroporto vai adorar.' },
    { t: 'Pedir pra tirar de novo', fx: () => { if (B.chance(0.5)) return 'Ele tirou de novo. Ficou pior. Tirou mais uma. Pior ainda. Você aceitou a primeira, que agora parece ótima.'; S('hap', -3); return ruim('"O sistema só aceita uma foto por existência." Na foto que ficou, você está de olho fechado. Pra sempre.'); } },
    { t: 'Pagar um despachante', fx: () => { const v = P(250); B.money(-v); return `O despachante resolveu tudo por ${R$(v)} enquanto você tomava café. A foto ficou horrível do mesmo jeito, mas pelo menos você não estava lá pra ver o clique.`; } }
  ] });

ev({ id: 'rz_golpe_boleto', min: 25, max: 90, p: 0.025, cd: 8, icon: '🧾', title: 'Boleto misterioso',
  setup: () => ({ v: P(B.rand(300, 700)) }),
  text: (G, c) => `Chegou um boleto de ${R$(c.v)} pela "renovação anual do seu cadastro no Guia Nacional de Pessoas Honestas". Você nunca se cadastrou em nada disso.`,
  choices: [
    { t: 'Pagar, vai que é importante', cond: (G, c) => B.cash() >= c.v, fx: (G, c) => { B.money(-c.v); S('hap', -5); return ruim(`Era golpe. O "Guia Nacional" era um senhor chamado Jairo com uma impressora. Você perdeu ${R$(c.v)}.`); } },
    { t: 'Conferir o beneficiário no app', fx: () => { S('int', 1); S('hap', 3); return ok('O beneficiário era "J. Golpes ME". Você apagou o boleto com o prazer de quem derrota o chefão final de um videogame.'); } },
    { t: 'Ligar no telefone do boleto', fx: () => { S('hap', 2); return `Atendeu uma moça: "Guia Nacional, Jéssica falando." Você perguntou que guia era aquele. Ela desligou na sua cara. Você nunca se sentiu tão vitorios${o()}.`; } },
    { t: 'Avisar o grupo da família', fx: () => { S('karma', 2); return 'Todo mundo agradeceu o alerta. Aí ' + B.tio() + ' confessou que paga esse boleto há três anos achando que era imposto.'; } }
  ] });

ev({ id: 'rz_pix_engano', min: 18, max: 85, p: 0.025, cd: 8, cond: G => !(G.me.age - G.evDone.fz_pix_engano < 15), icon: '💸', title: 'Pix por engano?',
  setup: () => ({ v: P(B.rand(300, 900)) }),
  text: (G, c) => `Mensagem de um desconhecido: "${g('Moço', 'Moça')}, te mandei um Pix de ${R$(c.v)} sem querer! Devolve nessa outra chave, por favor, é urgente!" Junto vem um "comprovante" meio torto.`,
  choices: [
    { t: 'Devolver pra chave que ele mandou', cond: (G, c) => B.cash() >= c.v, fx: (G, c) => { B.money(-c.v); S('hap', -5); return ruim(`Você devolveu um dinheiro que nunca tinha chegado. O comprovante era montagem. Lá se foram ${R$(c.v)} e um pouco da sua fé na humanidade.`); } },
    { t: 'Conferir o extrato primeiro', fx: () => { S('hap', 3); return ok('No extrato, nada. Nenhum Pix tinha chegado. Você respondeu "devolvo assim que cair, meu anjo" e ficou assistindo o golpista desistir.'); } },
    { t: 'Só devolver pelo botão oficial do banco', fx: () => { S('int', 1); S('hap', 2); return ok('Você explicou que só devolve pelo canal oficial do banco, se o dinheiro existir. O "desconhecido" sumiu mais rápido que salário no dia 5.'); } },
    { t: 'Pedir um áudio explicando', fx: () => { S('hap', 2); return B.chance(0.5) ? 'Ele mandou um áudio chorando, com um galo cantando no fundo. Você respondeu com um áudio com o seu próprio galo. Empate técnico. Ele desistiu.' : 'O golpista mandou um áudio de sete minutos tão bem interpretado que você quase chorou. Quase. Bloqueou e recomendou uma escola de teatro.'; } }
  ] });

ev({ id: 'rz_black_friday', min: 14, max: 90, p: 0.03, cd: 5, icon: '🏷️', title: 'Black Friday',
  setup: () => { const x = B.pick([['uma TV de 50 polegadas', 2500], ['uma air fryer de 12 litros', 600], ['um celular iBobo', 3000], ['um sofá retrátil', 2000]]); return { it: x[0], v: P(x[1]) }; },
  text: (G, c) => `Black Friday! ${B.cap(c.it)} que custava ${R$(c.v)} na terça agora está "de ${R$(c.v * 2)} por ${R$(Math.round(c.v * 1.05))}". Tudo pela metade do dobro.`,
  choices: [
    { t: 'Comprar mesmo assim', cond: () => !menor(), fx: (G, c) => { const v = Math.round(c.v * 1.05); if (!B.pay(v)) return ruim('O cartão recusou. Foi o único desconto real do dia.'); B.addItem({ kind: 'item', name: B.cap(c.it.replace(/^(uma|um) /, '')), icon: '📦', value: Math.round(v * 0.6) }); S('hap', tem('gastador') ? 8 : 4); return `Você comprou ${c.it} e se sentiu mais ${g('esperto', 'esperta')} que o sistema. O sistema discorda.`; } },
    { t: () => { const p = B.parents().filter(x => !x.away); return p.length === 1 ? `Pedir pr${p[0].g === 'f' ? 'a sua mãe' : 'o seu pai'} comprar` : p.length ? 'Pedir pros seus pais comprarem' : 'Pedir pra família comprar'; }, cond: () => menor(), fx: (G, c) => { S('hap', -1); return `Você mandou o link ${(p => (p.length === 1 ? (p[0].g === 'f' ? 'pra sua mãe' : 'pro seu pai') : p.length ? 'pros seus pais' : 'pra família'))(B.parents().filter(x => !x.away))} com três corações e a palavra "PROMOÇÃO" em caixa alta. A resposta veio em dez segundos: "Junta a mesada." Pelas contas, ${c.it} sai em 2047.`; } },
    { t: 'Printar e denunciar a "Black Fraude"', fx: () => { viral(50, 800); S('karma', 2); S('hap', 3); return ok('Seu print "tudo pela metade do dobro" rodou o Bobogram. A loja respondeu com um emoji de sorriso nervoso.'); } },
    { t: 'Comprar qualquer coisa pra não perder', fx: () => { const v = gasta(P(B.rand(40, 150))); S('hap', tem('gastador') ? 6 : 2); const it = B.pick(['um descascador de banana elétrico', 'um pijama de dinossauro tamanho GG', 'um umidificador em forma de pinguim', 'doze meias com estampa de pizza']); return v ? `Você comprou ${it} por ${R$(v)}. Desconto é desconto.` : `Você ia comprar ${it}, mas o saldo não deixou. Ele te ama.`; } },
    { t: 'Não comprar nada e se sentir superior', fx: () => { S('hap', tem('economico') ? 8 : 3); return 'Você passou o dia com um sorriso de superioridade. Economia: 100%. Satisfação: incalculável.'; } }
  ] });

ev({ id: 'rz_promo_mercado', min: 18, max: 95, p: 0.025, cd: 6, icon: '🛒', title: 'Promoção relâmpago',
  text: 'Alto-falante do mercado: "Atenção, senhores clientes! Promoção relâmpago no corredor 7: papel higiênico, leve 12 e pague 6! Só nos próximos dez minutos!"',
  choices: [
    { t: 'Correr pro corredor 7', fx: () => { if (tem('atleta') || L(0.45)) { gasta(P(20)); S('hap', 5); return ok('Você chegou primeiro, deslizando de meia pelo corredor. Pegou dois fardos. A torcida do caixa 3 aplaudiu.'); } S('hea', -2); return ruim('Você chegou junto com outras quarenta pessoas. Saiu com um rolo, um arranhão e uma inimiga chamada Dona Neide.'); } },
    { t: 'Encher o carrinho pra estocar', fx: () => { gasta(P(120)); S('hap', tem('economico') ? 7 : 3); return `Você comprou 96 rolos. Sua casa virou depósito, mas você está pront${o()} pro apocalipse.`; } },
    { t: 'Caixa rápido com 40 itens', fx: () => { S('karma', -2); if (L(0.4)) return 'Ninguém reclamou. Você saiu rapidinho, com um leve peso na consciência e muito papel higiênico.'; S('hap', -3); return ruim(`"Até dez volumes, ${g('senhor', 'senhora')}!" O mercado inteiro olhou. Você contou os itens em voz alta, um por um, sob vaias.`); } },
    { t: 'Ignorar e seguir a lista', fx: () => { S('hap', 1); return 'Você seguiu a lista com disciplina de monge. E esqueceu o arroz, que era o único item da lista.'; } }
  ] });

// prêmio da rifa do vizinho
const premioRifa = c => {
  switch (c.k) {
    case 'porco': { const p = B.addPet({ species: 'Porco', name: B.pick(['Toicinho', 'Pururuca', 'Dona Gertrudes', 'Sr. Ronaldo']) }); S('hap', 6); return ok(`Você ganhou o porco! O nome dele agora é ${p.first}. Ele dorme no sofá e você nunca mais olhou um torresmo do mesmo jeito.`); }
    case 'bike': B.addItem({ kind: 'item', name: 'Bicicleta da rifa', icon: '🚲', value: P(200) }); S('hap', 5); return ok('Você ganhou a bicicleta! O freio funciona quando quer, mas ela é sua.');
    case 'cesta': S('hap', 5); return ok('Você ganhou a cesta: três panetones. Vai comer panetone até o Carnaval.');
    case 'vent': B.addItem({ kind: 'item', name: 'Ventilador da avó do vizinho', icon: '🌀', value: P(50) }); S('hap', 4); return ok('Você ganhou o ventilador. Faz barulho de helicóptero, mas venta como furacão.');
    default: S('look', B.rand(-6, 4)); return 'Você ganhou o corte de cabelo com o aprendiz. Ele estava confiante. Você nem tanto. O resultado é arte moderna.';
  }
};
ev({ id: 'rz_rifa_vizinho', min: 10, max: 95, p: 0.03, cd: 5, icon: '🎟️', title: 'Rifa do vizinho',
  setup: () => B.pick([{ k: 'porco', n: 'um porco vivo' }, { k: 'bike', n: 'uma bicicleta usada' }, { k: 'cesta', n: 'uma cesta com três panetones' }, { k: 'vent', n: 'um ventilador que foi da avó dele' }, { k: 'corte', n: 'um corte de cabelo com o filho dele, que é aprendiz' }]),
  text: (G, c) => `O vizinho está vendendo rifa. O prêmio: ${c.n}. "É pela Loteria Federal, tudo honesto!"`,
  choices: [
    { t: 'Comprar um número', fx: (G, c) => { gasta(P(5)); if (B.chance(sorte(0.12))) return premioRifa(c); return 'Não deu. Saiu o número do lado do seu. Sempre é o número do lado.'; } },
    { t: 'Comprar dez números', fx: (G, c) => { gasta(P(50)); if (B.chance(sorte(0.35))) return premioRifa(c); S('hap', -2); return 'Dez números e nada. O prêmio ficou com a sogra do próprio vizinho. Coincidência? Você acha que não.'; } },
    { t: 'Não comprar', fx: () => { if (B.chance(0.3)) { S('hap', -2); return 'Você não comprou. Deu exatamente o número que você ia escolher: o do seu aniversário. Você vai pensar nisso por anos.'; } return 'Você recusou com educação. O vizinho fingiu que não ligou, mas te cumprimenta torto há três semanas.'; } }
  ] });

// bingo divide o "tema" com o ol_bingo (old.js): nunca os dois no mesmo ano, e um intervalo entre eles
B.evCap(ev({ id: 'rz_bingo', min: 12, max: 110, p: 0.025, cd: 6, icon: '🎱', title: 'Noite de bingo',
  text: 'Bingo beneficente no salão do bairro! Prêmio principal: um liquidificador de doze velocidades. O locutor canta as pedras com rima: "Dois patinhos na lagoa: 22!"',
  choices: [
    { t: 'Jogar uma cartela', fx: () => { gasta(P(10)); if (B.chance(sorte(0.1))) { B.addItem({ kind: 'item', name: 'Liquidificador do bingo', icon: '🥤', value: P(150) }); S('hap', 8); return ok('BINGO! Você gritou tão alto que derrubou o quentão da mesa ao lado. O liquidificador é seu.'); } return 'Faltou uma pedra. Só uma. O número 7, que não saiu a noite inteira. Você vai sonhar com ele.'; } },
    { t: 'Cinco cartelas de uma vez', fx: () => { gasta(P(50)); if (B.chance(sorte(0.3))) { B.addItem({ kind: 'item', name: 'Liquidificador do bingo', icon: '🥤', value: P(150) }); S('hap', 8); return ok('BINGO na quarta cartela! Você levou o liquidificador e o respeito das senhoras da mesa 4.'); } if (tem('ansioso') || B.chance(0.3)) { S('hap', -4); return ruim('Com cinco cartelas você se perdeu, gritou "BINGO!" com uma linha errada e devolveu o microfone sob vaias carinhosas.'); } return 'Cinco cartelas, zero prêmios e uma tendinite no dedo de marcar com feijão.'; } },
    { t: 'Ir só pelo pastel e pela fofoca', fx: () => { gasta(P(12)); S('hap', 4); return 'Você não jogou. Comeu pastel, tomou canjica e ficou sabendo da vida do bairro inteiro na mesa 4. Melhor noite do mês.'; } }
  ] }), { tema: 'bingo', tcd: 8 });

// =====================================================================
// FESTAS, QUERMESSE, PAGODE E FUTEBOL
// =====================================================================
ev({ id: 'rz_quermesse', min: 12, max: 95, p: 0.03, cd: 6, icon: '🎪', title: 'Quermesse',
  setup: () => ({ p: one(['amigo', 'melhoramigo', 'irmao', 'primo']) }),
  text: 'Quermesse no bairro! Barraquinha de pescaria, argola, "cadeia", canjica e um forró que se ouve a três quarteirões.',
  choices: [
    { t: 'Pescaria', fx: () => { gasta(P(5)); S('hap', 3); return B.chance(0.5) ? 'Você pescou o peixinho de madeira número 14. Prêmio: um pente, um copo de plástico e um sabonete em forma de rosa.' : 'Você pescou três vezes e ganhou três chaveiros iguais escritos "Lembrança da Quermesse". Agora todas as suas chaves combinam.'; } },
    { t: (G, c) => c.p ? `Mandar ${B.first(c.p)} pra "cadeia"` : 'Mandar alguém pra "cadeia"', fx: (G, c) => { gasta(P(2)); S('hap', 4); const n = c.p ? B.first(c.p) : 'Seu amigo', nl = c.p ? B.first(c.p) : 'seu amigo'; if (c.p) B.bond(c.p, 2); if (B.chance(0.4)) return `Você pagou pra prender ${nl} na cadeia de bambu. Mas a vingança veio: pagaram o dobro pra te prender por "excesso de felicidade". Vinte minutos atrás das grades de papel crepom.`; return `${n} foi pres${c.p ? B.o(c.p) : 'o'} na cadeia da quermesse e só saiu depois de pagar fiança cantando uma música junina inteira. Valeu cada centavo.`; } },
    { t: 'Comer de tudo', fx: () => { gasta(P(30)); S('hap', 6); S('hea', -2); return 'Pamonha, canjica, pé de moleque, paçoca, milho cozido e cachorro-quente. Seu estômago assinou um contrato de horas extras.'; } },
    { t: 'Dançar quadrilha', fx: () => { B.skill('danca', 4); if (L(0.6)) { S('hap', 5); return 'O marcador gritou "Olha a cobra!" e você pulou. "É mentira!" Ele repetiu, você caiu de novo. Mesmo assim, dançou lindamente.'; } S('hea', -2); return 'No "caminho da roça" você tropeçou numa bandeirinha e levou meia quadrilha junto. Foi o momento mais aplaudido da noite.'; } }
  ] });

ev({ id: 'rz_casamento_caipira', min: 14, max: 60, p: 0.02, icon: '👰', title: 'Casamento caipira',
  setup: () => { const me = B.me(); const gp = me.orient === 'g' ? me.g : me.orient === 'b' ? B.pick(['m', 'f']) : (me.g === 'f' ? 'm' : 'f'); return { gp, n: B.freshName(gp, 'BR') }; },
  text: (G, c) => `Na festa junina do bairro, você foi escolhid${o()} para ser ${g('o noivo', 'a noiva')} do casamento caipira, com ${c.n}. O "padre" já está no décimo quinto minuto de um sermão sobre paçoca.`,
  choices: [
    { t: 'Atuar com emoção', fx: () => { B.skill('atuacao', 5); S('hap', 5); return 'Você chorou no "sim", jogou um buquê de milho e fez discurso. Metade da festa se emocionou, a outra metade pediu bis.'; } },
    { t: 'Fugir no meio da cerimônia', sub: 'como manda a tradição', fx: (G, c) => { S('hea', 2); if (L(0.5)) { S('hap', 5); return ok(`Você fugiu correndo, o "delegado" correu atrás e a festa inteira torceu. Capturad${o()} perto da barraca de canjica. Casamento realizado com sucesso.`); } S('hap', 3); return `Você fugiu tão bem que ninguém te achou. A festa teve que casar ${c.n} com o "delegado". Parecem felizes.`; } },
    { t: 'Exigir dote em paçoca', fx: () => { if (tem('malandro') || L(0.45)) { S('hap', 4); return ok('Você negociou um dote de quarenta paçocas e um pé de moleque. Fechou o casamento como quem fecha negócio na bolsa.'); } return 'A família ofereceu só três paçocas. Você aceitou. O amor não tem preço, mas tem tabela.'; } },
    { t: () => (menor() ? 'Convidar seu par para uma maçã do amor' : 'Flertar de verdade com seu par'), cond: () => B.age() >= 15 && !B.partner(), fx: (G, c) => { if (B.chance(B.tarda(tem('romantico') ? 0.5 : 0.25))) { const p = B.newNpc({ rel: 'namorado', g: c.gp, first: c.n, age: menor() ? B.clamp(B.age() + B.rand(-1, 1), 14, 17) : Math.max(18, B.age() + B.rand(-2, 2)), bond: 65 }); p.together = 0; B.incFlag('partners'); S('hap', 8); return ok(`O casamento era de mentira, mas o namoro com ${B.first(p)} começou de verdade. A quermesse inteira jura que foi o "padre".`); } return 'Você falou sério. Seu par achou que fazia parte do teatro e te deu uma paçoca. Fica a paçoca.'; } }
  ] });

ev({ id: 'rz_pagode_laje', min: 16, max: 80, p: 0.03, cd: 6, icon: '🪘', title: 'Pagode na laje',
  text: 'Pagode na laje do vizinho! Cavaquinho, pandeiro, churrasquinho e um tio que só sabe o refrão, mas canta com a alma.',
  choices: [
    { t: 'Subir e cantar junto', fx: () => { B.skill('canto', 3); S('hap', 6); if (B.skill('canto') > 50 && B.chance(0.4)) return ok('Você cantou tão bem que o grupo te convidou pra ser a voz principal. Primeiro show: o aniversário da tia do cavaquinista.'); return 'Você cantou o refrão errado com toda a convicção do mundo. Ninguém corrigiu, porque o tio também canta errado.'; } },
    { t: 'Levar a farofa', fx: () => { amigos(2); if (B.chance(0.55)) { S('hap', 5); return ok('Sua farofa foi aclamada como "a farofa do ano". Você ganhou convite vitalício pra laje.'); } S('hap', 2); return 'Esqueceram de avisar que já tinha cinco farofas. Virou campeonato. A sua ficou em quarto.'; } },
    { t: 'Pegar o pandeiro', fx: () => { B.skill('bateria', 4); if (L(0.4)) { S('hap', 6); return ok('Você descobriu um talento escondido no pandeiro. O grupo ficou em silêncio, depois aplaudiu, depois pediu pra você nunca mais largar.'); } return 'Você atropelou o samba três vezes. O cavaquinista parou e disse, com todo o carinho: "Devolve o pandeiro, meu bem."'; } },
    { t: 'Reclamar do barulho', fx: () => { if (L(0.5)) { S('hap', 5); return `Você subiu pra reclamar e desceu cinco horas depois, rouc${o()}, com um prato de churrasquinho e dois amigos novos. Reclamação arquivada.`; } S('hap', -3); return ruim(`Eles abaixaram o som por quatro minutos. Depois dedicaram uma música "${g('pro vizinho reclamão', 'pra vizinha reclamona')}", bem mais alto.`); } }
  ] });

ev({ id: 'rz_churrasco_futebol', min: 16, max: 90, p: 0.03, cd: 6, icon: '⚽', title: 'Churrasco ou clássico?',
  setup: () => { const p = one(['tio', 'primo', 'cunhado', 'irmao', 'sogro', 'amigo'], x => x.age >= 14); return { p, n: p ? quem(p) : B.age() < 70 ? 'seu tio Valdir' : 'seu sobrinho Valdir', f: p ? B.first(p) : B.age() < 70 ? 'o tio Valdir' : 'o Valdir' }; },
  text: (G, c) => `No churrasco de domingo, ${c.n} falou mal do seu time na frente de todo mundo. A picanha ficou em segundo plano.`,
  choices: [
    { t: 'Rebater com estatísticas', fx: (G, c) => { if (B.me().int > 60 || L(0.4)) { S('hap', 5); if (c.p) B.bond(c.p, -2); return ok('Você citou artilharia, títulos e até o goleiro reserva de trinta anos atrás. A mesa ficou em silêncio. Vitória por nocaute técnico.'); } S('hap', -3); return ruim('Você errou o ano do título e perdeu toda a credibilidade. Agora o assunto da família é "o ano que você errou".'); } },
    { t: 'Mudar de assunto: política', fx: (G, c) => { S('hap', -4); if (c.p) B.bond(c.p, -3); return ruim('Você achou que política ia acalmar. Foram três horas de discussão, um primo saiu do grupo da família e alguém chorou de rir na cozinha.'); } },
    { t: 'Virar a carne em silêncio', fx: () => { B.skill('culinaria', 2); S('karma', 1); S('hap', 2); return 'Você ignorou a provocação e salvou a picanha do fogo. Ninguém lembra do debate, mas todo mundo lembra da picanha. Sabedoria.'; } },
    { t: 'Provocar de volta', fx: (G, c) => { if (tem('encrenqueiro') || B.chance(0.45)) { if (c.p) B.bond(c.p, -5); S('hap', -2); return ruim('A discussão escalou até alguém ameaçar ir embora levando a farofa. Ninguém merece um domingo sem farofa.'); } if (c.p) B.bond(c.p, 3); S('hap', 4); return ok(`Sua provocação foi tão boa que até ${c.f} riu. A paz voltou, temperada com zoeira.`); } }
  ] });

ev({ id: 'rz_juiz_pelada', min: 16, max: 60, p: 0.025, icon: '🟨', dx: 'Juiz da pelada', title: 'Sobrou pra você',
  text: 'Na pelada de domingo, ninguém quis apitar e sobrou pra você. O dono da bola joga no time azul e já avisou: "Se perder, a bola vai embora comigo."',
  choices: [
    { t: 'Apitar com rigor', fx: () => { if (L(0.4)) { S('hap', 5); return ok('Você apitou com tanta firmeza que os dois times te respeitaram. Até pediram seu telefone pra final do mês.'); } S('hap', -3); return ruim('Você deu um pênalti justo contra o dono da bola. Ele pegou a bola e foi pra casa. Fim de jogo, 0 a 0, vinte e duas pessoas te olhando.'); } },
    { t: 'Deixar o jogo correr', fx: () => { S('hap', 3); return 'Você não marcou nada. Foi o jogo mais caótico e mais divertido do ano. Gol de mão, de peito e de canela. Todos válidos.'; } },
    { t: 'Favorecer o dono da bola', fx: () => { S('karma', -3); S('hap', 1); return 'Você deu três pênaltis imaginários pro time do dono da bola. A bola ficou, a pelada continuou e sua dignidade foi embora.'; } },
    { t: 'Largar o apito e jogar', fx: () => { B.skill('futebol', 3); if (B.skill('futebol') > 40 || L(0.3)) { S('hap', 5); return ok(`Você largou o apito e fez dois gols. Depois se expulsou, por coerência. Saiu ${g('aplaudido', 'aplaudida')}.`); } S('hea', -1); return 'Você entrou em campo e levou uma bolada na cara em trinta segundos. Voltou a apitar, com mais humildade.'; } }
  ] });

ev({ id: 'rz_radio_sorteio', min: 14, max: 95, p: 0.02, icon: '📻', title: 'Ao vivo na rádio',
  text: '"Alô! Aqui é da Rádio Bobo FM e você está AO VIVO! Se disser o nome da nossa rádio, ganha um vale-compras!"',
  choices: [
    { t: 'Gritar o nome da rádio', fx: () => { if (L(0.6)) { const v = P(B.rand(100, 500)); B.money(v); S('hap', 6); return ok(`"RÁDIO BOBO FM!" Prêmio: ${R$(v)} em vale-compras e um boné que você nunca vai usar.`); } S('hap', -3); return ruim('Na pressão do ao vivo, você travou e disse o nome de outra rádio. O locutor encerrou com um som de buzina.'); } },
    { t: 'Mandar um alô pra família toda', fx: () => { S('hap', 4); pais(2); const l = alos(); return `Você mandou alô ${lista(l.concat(['pro vizinho', temCachorro() ? 'pro cachorro' : 'pro pessoal da padaria']))}. O tempo acabou antes da pergunta. ${l.length ? 'A família' : 'O bairro'} amou mesmo assim.`; } },
    { t: 'Pedir uma música', fx: () => { S('hap', 2); return 'Você pediu "uma romântica pra alguém especial". O locutor tocou uma sofrência tão triste que meio bairro mandou mensagem pro ex.'; } },
    { t: 'Achar que é golpe e desligar', fx: () => { if (B.chance(0.5)) { S('hap', -2); return 'Era a rádio mesmo. O prêmio foi pro próximo ouvinte, que respondeu chorando de emoção.'; } S('hap', 3); return ok('Era golpe! Logo depois iam pedir "um Pix pra liberar o prêmio". A vizinha da frente ainda está esperando o vale-compras.'); } }
  ] });

ev({ id: 'rz_tampinha', min: 8, max: 90, p: 0.025, icon: '🧃', title: 'Tampinha premiada',
  text: 'Promoção do refrigerante: junte 50 tampinhas premiadas e troque por uma bicicleta! Você já tem três.',
  choices: [
    { t: 'Juntar até o fim', fx: () => { S('hea', -3); if (L(0.5)) { B.addItem({ kind: 'item', name: 'Bicicleta das tampinhas', icon: '🚲', value: P(400) }); S('hap', 6); return ok('Seis meses de refrigerante depois, as 50 tampinhas viraram uma bicicleta. Você e seu dentista nunca vão esquecer essa jornada.'); } S('hap', -3); return ruim('Você juntou 49 tampinhas. A promoção acabou na véspera. As 49 moram num pote em cima da geladeira, como um monumento.'); } },
    { t: 'Pedir tampinhas pra vizinhança', fx: () => { if (tem('carismatico') || L(0.5)) { B.addItem({ kind: 'item', name: 'Bicicleta das tampinhas', icon: '🚲', value: P(400) }); S('hap', 6); S('karma', 1); return ok('Você montou uma rede de coleta de tampinhas no bairro. Em um mês, trocou pela bicicleta e ainda sobrou pra uma bola.'); } return `Você recolheu 300 tampinhas. Nenhuma premiada. Mas agora você é conhecid${o()} como "a pessoa das tampinhas".`; } },
    { t: 'Desistir', fx: () => { S('hap', -1); return 'Você desistiu. No dia seguinte, abriu uma latinha e estava escrito "VALE UMA BICICLETA". Era a promoção de outra marca, que já tinha acabado. O universo tem senso de humor.'; } }
  ] });

ev({ id: 'rz_figurinha_copa', min: 18, max: 75, p: 0.07, cd: 4, cond: anoCopa, icon: '📒', title: 'Álbum da Copa',
  text: () => `Ano de Copa. Você jurou que não ia fazer o álbum de figurinhas. Já gastou ${R$(P(300))} em pacotinhos e falta a brilhante do capitão.`,
  choices: [
    { t: 'Completar custe o que custar', fx: () => { const v = P(B.rand(200, 600)); if (!B.pay(v)) return ruim('O dinheiro acabou antes do álbum. Faltou uma. A brilhante. Sempre ela.'); S('hap', 8); B.setFlag('rz_album_completo'); return ok(`Mais ${R$(v)} em pacotinhos e o álbum fechou! Você mostrou pra família inteira, que fingiu se importar.`); } },
    { t: 'Trocar com as crianças na banca', fx: () => { S('hap', 3); return B.chance(0.5) ? 'Você trocou trinta repetidas pela brilhante com um menino de 9 anos. Depois percebeu que ele te passou a perna em três trocas. Negociador nato.' : 'Uma menina de 8 anos te convenceu a trocar sua brilhante por quatro figurinhas do goleiro reserva. Você saiu feliz. Ela saiu rica.'; } },
    { t: 'Comprar a rara de um cara misterioso', fx: () => { const v = P(150); if (!B.pay(v)) return 'Você não tinha o dinheiro. O cara misterioso foi embora, misterioso.'; if (L(0.5)) { S('hap', 6); B.setFlag('rz_album_completo'); return ok('A figurinha era legítima! O cara sumiu numa moto, como em filme. Álbum completo.'); } S('hap', -3); return ruim('A "brilhante" era uma figurinha comum pintada com caneta prateada. O cara sumiu numa moto, como em filme.'); } },
    { t: 'Desistir com uma faltando', fx: () => { S('hap', -3); return 'O álbum foi pra gaveta com uma figurinha faltando, como uma ferida aberta. Daqui a quatro anos tem mais.'; } }
  ] });

ev({ id: 'rz_festa_surpresa', min: 14, max: 90, p: 0.025, icon: '🎉', title: 'Festa surpresa',
  text: () => `Seus amigos estão organizando uma festa surpresa pra você. O problema: criaram o grupo "Festa surpresa d${o()} ${B.me().first} 🤫" no ZapZap... com você dentro.`,
  choices: [
    { t: 'Fingir surpresa com talento de novela', fx: () => { B.skill('atuacao', 4); amigos(4); if (L(0.6)) { S('hap', 6); return ok('Quando a luz acendeu, você gritou, chorou e caiu de joelhos. Melhor atuação da sua vida. Merecia prêmio.'); } S('hap', 4); return 'Você exagerou tanto na surpresa que derrubou o bolo. A festa ficou ainda mais surpresa.'; } },
    { t: 'Avisar que está no grupo', fx: () => { S('hap', 3); return 'Você avisou. Eles criaram outro grupo sem você, depois um terceiro pra decidir o que fazer com o segundo. A festa foi ótima e você fingiu surpresa mesmo assim.'; } },
    { t: 'Dar palpite como se nada fosse', fx: () => { if (B.chance(0.5)) { S('hap', 6); return ok('Você votou no seu próprio bolo (brigadeiro) e no seu próprio tema (anos 2000). Ninguém percebeu. Festa perfeita.'); } S('hap', 2); return 'Você defendeu um sabor de bolo com tanta convicção que todo mundo percebeu. Silêncio no grupo. Alguém mandou: "...oi, aniversariante".'; } },
    { t: 'Não aparecer, só pra zoar', fx: () => { amigos(-5); S('karma', -2); return ruim('Você inventou um compromisso só pra ver a reação. Todo mundo ficou duas horas no escuro esperando. Te mandaram foto do bolo, já comido.'); } }
  ] });

ev({ id: 'rz_amigo_onca', min: 12, max: 90, p: 0.025, icon: '🐆', title: 'Amigo da onça',
  setup: () => { const p = one(['tio', 'avo', 'primo', 'irmao', 'sogro']); return { p, n: p ? quem(p) : 'a tia Zuleide', dn: p ? doQuem(p) : 'da tia Zuleide', e: p ? ele(p) : 'ela' }; },
  text: (G, c) => `No Natal da família, o amigo secreto deste ano é "amigo da onça": ganha quem der o presente mais inútil. Você tirou ${c.n}.`,
  choices: [
    { t: 'Um presente ridículo de propósito', fx: (G, c) => { const it = B.pick(['um porta-retrato com a foto de outra família', 'um pote com areia da praia', 'um pé de meia só', 'um calendário do ano passado']); if (B.chance(0.5)) { S('hap', 5); return ok(`Você deu ${it}. Venceu o amigo da onça por aclamação. ${B.cap(c.n)} riu tanto que perdeu o ar.`); } if (c.p) B.bond(c.p, 4); return `Você deu ${it}. ${B.cap(c.n)} amou de verdade e chorou de emoção. Você perdeu o jogo, mas ganhou um abraço.`; } },
    { t: 'Embrulhar algo da casa da própria pessoa', fx: (G, c) => { S('hap', 4); return `Você embrulhou um vaso que pegou da sala ${c.dn}. ${B.cap(c.e)} abriu, olhou bem e disse: "Eu sempre quis um desses." Ninguém teve coragem de explicar.`; } },
    { t: 'Dar um presente bom e quebrar a regra', fx: (G, c) => { gasta(P(80)); if (c.p) B.bond(c.p, 4); return `Você deu um presente bom de verdade. A família inteira te olhou com desconfiança. ${B.cap(c.n)} perguntou se você estava doente.`; } }
  ] });

ev({ id: 'rz_casamento_docinhos', min: 18, max: 85, p: 0.025, icon: '💒', title: 'Casamento da prima',
  text: 'Casamento da prima! A mesa de doces está protegida por uma tia com olhar de águia. Os bem-casados estão contados.',
  choices: [
    { t: 'Encher a bolsa de docinhos', fx: () => { S('karma', -2); if (L(0.5)) { S('hap', 5); return ok(`Você saiu com catorze brigadeiros, seis bem-casados e um pedaço de bolo no guardanapo. Na saída, a tia da mesa entregou um pote com tampa e não disse nada.`); } S('hap', -3); return ruim(`A tia-águia te pegou com nove brigadeiros no bolso. Você foi citad${o()} no discurso dos noivos.`); } },
    { t: 'Dominar a pista de dança', fx: () => { B.skill('danca', 3); S('hap', 6); return 'Você puxou o trenzinho, dançou com a avó do noivo e amarrou uma gravata na testa. A gravata era do noivo, que passou o resto da noite procurando.'; } },
    { t: () => `Discursar sem ser convidad${o()}`, fx: () => { if (tem('carismatico') || L(0.4)) { S('hap', 6); return ok(`Você pegou o microfone e fez um discurso tão bonito que até o garçom chorou. Os noivos já te querem de ${g('padrinho', 'madrinha')} do primeiro filho.`); } S('hap', -4); return ruim('Você contou como a noiva era na quinta série. Silêncio absoluto. O DJ te salvou aumentando o som.'); } },
    { t: 'Ficar perto da porta da cozinha', fx: () => { S('hap', 4); S('hea', -1); return 'Posição estratégica: você comeu os salgadinhos quentinhos antes de todo mundo. Expertise de casamento.'; } }
  ] });

ev({ id: 'rz_cha_revelacao', min: 20, max: 70, p: 0.02, icon: '🎈', title: 'Chá revelação',
  setup: () => { const p = one(['primo', 'amigo', 'melhoramigo'], x => x.age >= 18); return { n: p ? doQuem(p) : 'do seu primo Rodinei' }; },
  text: (G, c) => `No chá revelação ${c.n}, o plano era estourar um balão gigante cheio de confete rosa ou azul. O balão não estourou. Todo mundo olhou pra você, que estava mais perto.`,
  choices: [
    { t: 'Estourar com um garfo', fx: () => { if (L(0.6)) { S('hap', 5); return ok('Você estourou com um garfo e uma chuva de confete cobriu tudo. Foi lindo. Até hoje sai confete do seu cabelo.'); } S('hap', -1); return ruim(`O balão estourou na sua cara. Você passou o resto da festa surd${o()} de um ouvido e brilhando.`); } },
    { t: 'Chutar o balão', fx: () => { S('hap', 3); return 'Você chutou, o balão quicou, voou pro quintal do vizinho e estourou na churrasqueira dele. O vizinho soube antes de todo mundo.'; } },
    { t: 'Ler o exame em voz alta', fx: () => { S('hap', 3); return 'Você pegou o envelope do exame e leu em voz alta, como apresentador de premiação. O chá revelação mais sincero da história. Os avós aplaudiram de pé.'; } }
  ] });

ev({ id: 'rz_carnaval_fora', min: 16, max: 75, p: 0.025, cond: G => G.country === 'BR', icon: '🎭', title: 'Carnaval fora de época',
  text: 'Em pleno julho, a cidade anunciou um Carnaval fora de época: trio elétrico, abadá e o mesmo sucesso tocando quarenta vezes.',
  choices: [
    { t: 'Comprar abadá', fx: () => { const v = P(B.rand(200, 500)); if (!B.pay(v)) { S('hap', 4); return 'O abadá estava fora do orçamento. Você foi de pipoca e se divertiu igual.'; } S('hap', 8); return ok(B.chance(0.5) ? 'Você perdeu um tênis, reencontrou um amigo de infância e voltou pra casa com um colar havaiano. Melhor festa do ano.' : `Você pulou atrás do trio por seis horas e voltou sem voz, sem um brinco e absolutamente realizad${o()}.`); } },
    { t: 'Ir de pipoca, sem abadá', fx: () => { S('hap', 6); S('hea', -1); return 'Você foi atrás do trio sem corda e sem cerimônia. Dançou seis horas, levou trinta pisões e cantou até perder a voz.'; } },
    { t: 'Vender água no isopor', cond: G => B.comum(G), fx: () => { const v = P(B.rand(200, 800)); B.money(v); S('hea', -2); return ok(`Você montou um isopor e vendeu água a noite toda. Faturou ${R$(v)} e ainda dançou nos intervalos.`); } },
    { t: 'Ficar em casa', fx: () => { S('hap', 2); return 'Você ficou em casa. O trio passou três vezes na sua rua. Você dançou na sala do mesmo jeito.'; } }
  ] });

ev({ id: 'rz_praia_lotada', min: 10, max: 85, p: 0.03, cd: 5, icon: '🏖️', title: 'Praia lotada', cond: G => !LONGE_MAR.has(G.city),
  text: 'Domingo de sol. A praia está tão lotada que você achou quarenta centímetros de areia entre um guarda-sol e uma caixa de som tocando três músicas ao mesmo tempo.',
  choices: [
    { t: 'Montar a farofa completa', fx: () => { S('hap', 6); pais(1); return 'Frango assado, farofa, vinagrete e melancia: a família inteira em volta do isopor. Uma gaivota roubou uma coxa e ninguém conseguiu reagir.'; } },
    { t: 'Fincar o guarda-sol com força', fx: () => { if (L(0.5)) { S('hap', 3); return 'O guarda-sol ficou firme como um monumento. Você ganhou respeito na faixa de areia.'; } S('hea', 1); return ruim('Uma rajada levou o guarda-sol pela praia. Você correu atrás dele por trezentos metros sob gritos de "pega!".'); } },
    { t: 'Comprar tudo dos ambulantes', fx: () => { const v = gasta(P(B.rand(60, 180))); S('hap', tem('gastador') ? 8 : 5); return `Queijo coalho, milho, mate, biscoito de polvilho, picolé, empada e uma canga com seu signo. ${v ? `Você gastou ${R$(v)} sem levantar da cadeira.` : 'Alguém da família pagou tudo, resmungando.'}`; } },
    { t: 'Entrar no mar', fx: () => { const r = Math.random(); if (r < 0.3) { S('hea', -2); return ruim('Uma água-viva te encontrou. Você saiu do mar dançando uma coreografia involuntária.'); } if (r < 0.55) return 'Uma onda te pegou de surpresa e te devolveu à praia com meio quilo de areia dentro da roupa. Vai achar areia até o Natal.'; S('hap', 5); return `A água estava perfeita. Por dez minutos você esqueceu que ${menor() ? 'amanhã tem aula' : 'existem boletos'}.`; } }
  ] });

ev({ id: 'rz_reveillon', min: 18, max: 95, p: 0.03, cd: 5, icon: '🎆', title: 'Réveillon das simpatias',
  text: 'Réveillon! Todo mundo de branco, a tia com uma lista de simpatias e alguém gritando "faltam dez minutos!" há meia hora.',
  choices: [
    { t: 'Pular sete ondas', cond: G => !LONGE_MAR.has(G.city), fx: () => { if (L(0.55)) { S('hap', 6); return 'Você pulou as sete ondas fazendo um pedido em cada uma. Na sétima, perdeu a conta e fez o pedido da quarta de novo. Vale.'; } S('hea', -1); return ruim('Na quinta onda você tomou um caldo, perdeu o chinelo e engoliu meio oceano. Decidiu que as outras duas contam em dobro.'); } },
    { t: 'Comer doze uvas à meia-noite', fx: () => { S('hap', 4); return 'Você enfiou doze uvas na boca em dez segundos e passou a virada com cara de esquilo, sem conseguir dizer "feliz ano novo". Os desejos foram feitos por mímica.'; } },
    { t: 'Guardar semente de romã na carteira', fx: G => { B.setFlag('rz_roma', G.year); if (L(0.45)) { const v = P(B.rand(100, 800)); B.money(v); return ok(`Em fevereiro você achou ${R$(v)} esquecidos num bolso. A romã nunca falha.`); } return 'Dinheiro não apareceu, mas a semente brotou dentro da carteira. Você agora tem uma horta portátil.'; } },
    { t: 'Usar a cor da sorte', fx: () => { S('hap', 3); if (B.chance(0.5)) { S('look', 1); return 'Você foi de amarelo da cabeça aos pés pra atrair dinheiro. Parecia um canarinho. O dinheiro não veio, mas os elogios sim.'; } return 'Você foi de vermelho pra atrair amor. Atraiu um pernilongo. Mas foi um amor intenso.'; } }
  ] });

ev({ id: 'rz_visita_inesperada', min: 18, max: 95, p: 0.025, icon: '🧳', title: 'Visita surpresa', cond: () => moraFora(),
  text: 'Interfone: são seus parentes de outro estado. Vieram "passar uns dias". Ninguém avisou. Trouxeram queijo, rapadura e cinco malas.',
  choices: [
    { t: 'Receber com festa', fx: () => { gasta(P(B.rand(300, 900))); S('hap', 4); return 'Almoço caprichado e colchão na sala. Os "uns dias" duraram dois meses. Foi um caos, mas você chorou na despedida.'; } },
    { t: 'Fingir que não tem ninguém', fx: () => { if (L(0.3)) return 'Eles desistiram e foram pra casa ' + (B.age() < 70 ? 'da sua tia' : 'da sua sobrinha') + '. Você está em segurança. Até o Natal.'; S('hap', -4); return ruim('Seu primo te viu pela janela comendo pipoca. Agora eles ficam três meses e contam essa história em toda festa de família.'); } },
    { t: 'Levar todo mundo pra passear', fx: () => { gasta(P(B.rand(500, 1500))); S('hap', 5); S('hea', -2); return 'Você mostrou o centro, a orla e o ponto turístico mais famoso da cidade. Eles amaram mesmo foi o shopping. Só o shopping.'; } },
    { t: 'Focar no queijo e na rapadura', fx: () => { S('hap', 5); S('hea', -1); return `Você foi educad${o()}, mas focad${o()}: comeu meio queijo e duas rapaduras antes de eles tirarem os sapatos. Prioridades.`; } }
  ] });

ev({ id: 'rz_pote_mae', min: 18, max: 65, p: 0.025, icon: '🥡', title: 'O pote da sua mãe', cond: () => moraFora(),
  setup: () => { const m = one('mae'); return m ? { m } : null; },
  text: 'Sua mãe te mandou comida num pote e avisou: "Quero o pote de volta." Você perdeu o pote.',
  choices: [
    { t: 'Comprar um igual e fingir', fx: (G, c) => { gasta(P(30)); if (L(0.3)) { S('hap', 3); return ok('Ela não percebeu! Você se sentiu um gênio do crime. (Ela percebeu, mas decidiu deixar passar.)'); } B.bond(c.m, -2); return ruim('"Esse não é o meu pote. O meu tinha um arranhãozinho na tampa." Ela tem memória fotográfica pra pote.'); } },
    { t: 'Confessar', fx: (G, c) => { B.bond(c.m, -3); return 'Você confessou. Ela respirou fundo e listou, em ordem cronológica, todos os potes que você perdeu desde a quinta série. Foram 23.'; } },
    { t: 'Devolver um pote de margarina', fx: (G, c) => { if (L(0.4)) { B.bond(c.m, 2); return 'Ela abriu o pote de margarina, viu que tinha feijão dentro e ficou tão feliz que esqueceu do pote original.'; } B.bond(c.m, -3); return ruim('Ela olhou pro pote de margarina como se fosse uma ofensa pessoal. Agora a comida dela chega em saco plástico.'); } },
    { t: 'Fugir do assunto por anos', fx: () => { S('hap', 1); return 'Toda vez que ela pergunta do pote, você muda de assunto. Já virou lenda de família, tipo o Pé-Grande. Ela não esqueceu. Ela nunca esquece.'; } }
  ] });

ev({ id: 'rz_zap_audio', min: 18, max: 95, p: 0.025, icon: '🎙️', title: 'Áudio de 11 minutos',
  setup: () => { const p = one(['tio', 'mae', 'avo', 'sogro', 'pai']); return { p, n: p ? quem(p) : B.age() < 70 ? 'sua tia Marinete' : 'sua sobrinha Marinete', e: p ? ele(p) : 'ela' }; },
  text: (G, c) => `${B.cap(c.n)} mandou um áudio de 11 minutos no ZapZap. O assunto de verdade só aparece no minuto 9.`,
  choices: [
    { t: 'Ouvir em velocidade 2x', fx: (G, c) => { S('hap', -1); if (c.p) B.bond(c.p, 1); return `Em 2x parece um esquilo narrando corrida de cavalo. No minuto 9, ${c.e} avisa que chega amanhã. Pra ficar uma semana.`; } },
    { t: 'Responder com uma figurinha', fx: (G, c) => { if (B.chance(0.5)) { if (c.p) B.bond(c.p, 2); return `Você mandou a figurinha de um gato fazendo joinha. ${B.cap(c.e)} amou e agora manda essa figurinha pra todo mundo.`; } return `${B.cap(c.e)} respondeu com outro áudio, de catorze minutos, perguntando o que a figurinha queria dizer.`; } },
    { t: 'Mandar um áudio de 12 minutos de volta', fx: () => { S('hap', 3); return 'Começou uma guerra de áudios que durou o ano inteiro. Ninguém lembra mais qual era o assunto. Ninguém se importa.'; } },
    { t: 'Fingir que não viu', fx: (G, c) => { if (L(0.4)) return 'Ninguém cobrou. Mas os dois tracinhos azuis te julgam em silêncio.'; S('hap', -2); return ruim(`${B.cap(c.n)} ligou pra perguntar se você ouviu o áudio. Você disse que sim. ${B.cap(c.e)} fez uma prova oral.`); } }
  ] });

ev({ id: 'rz_vizinha_fofoca', min: 16, max: 95, p: 0.025, icon: '🪟', title: 'A vizinha da janela',
  text: 'A vizinha da janela sabe tudo sobre todo mundo. Hoje ela te contou uma coisa sobre você que nem você sabia.',
  choices: [
    { t: 'Perguntar o que mais ela sabe', fx: () => { S('int', 1); return B.chance(0.5) ? 'Ela sabe seu horário, seu signo, o nome do seu primeiro crush e quanto você pagou no sofá. Você saiu com medo e com respeito.' : 'Ela previu que você ia receber uma visita inesperada. Uma semana depois apareceu um primo. Ela é uma instituição.'; } },
    { t: 'Contratar ela como detetive', fx: () => { gasta(P(50)); S('hap', 4); return ok('Por um bolo de cenoura e um cafezinho, ela descobriu quem estaciona na frente do seu portão, quem rouba seu jornal e quem é o pai dos filhotes da cachorra da rua.'); } },
    { t: 'Fofocar sobre ela', fx: () => { S('karma', -3); if (L(0.4)) { S('hap', 3); return 'Você descobriu que ela recebe um pretendente misterioso às quintas. O equilíbrio de poder da rua mudou.'; } S('hap', -4); return ruim('Ela soube da fofoca antes de você terminar a frase. Agora você é o assunto principal da rua.'); } },
    { t: 'Instalar uma cortina blackout', fx: () => { S('hap', -1); return 'Você instalou cortina blackout. No dia seguinte ela comentou com a rua que você "está escondendo alguma coisa".'; } }
  ] });

ev({ id: 'rz_gas_acabou', min: 18, max: 95, p: 0.03, cd: 6, icon: '🔥', title: 'Acabou o gás',
  text: 'O gás acabou no meio do feijão. O arroz está pela metade e a fome está inteira.',
  choices: [
    { t: 'Ligar pro moço do gás', fx: () => { gasta(P(120)); S('hap', 2); return 'O moço do gás chegou em quinze minutos tocando música clássica, trocou o botijão e ainda deu dica de tempero. Herói sem capa, de boné.'; } },
    { t: 'Terminar na casa da vizinha', fx: () => { if (B.chance(0.6)) { S('hap', 5); return ok('A vizinha emprestou o fogão, jogou um tempero secreto e o feijão ficou divino. Agora você é refém do tempero dela.'); } return 'A vizinha deixou, mas ficou do lado o tempo todo dando palpite. O feijão ficou ótimo; sua autoestima culinária, nem tanto.'; } },
    { t: 'Pedir delivery e fingir que fez', fx: () => { gasta(P(80)); if (L(0.5)) { S('hap', 4); return ok('Você passou a comida pras suas panelas e serviu. Todo mundo elogiou. Seu segredo vai pro túmulo.'); } S('hap', -3); return ruim('A nota fiscal ficou em cima da mesa. Sua reputação culinária foi junto com o lixo.'); } },
    { t: G => (emPredio(G) || (B.sys.home && B.sys.home.predio && B.sys.home.predio(G)) ? 'Churrasqueira do prédio, raiz total' : 'Fogueira no quintal, raiz total'), fx: () => { if (L(0.45)) { B.skill('culinaria', 4); S('hap', 5); return ok((emPredio(B.G) ? 'Carvão emprestado do 302: o feijão ganhou' : 'Fogueira com tijolo e lenha: o feijão ganhou') + ' um defumado incrível. Os vizinhos sentiram o cheiro e apareceram com linguiça.'); } S('hea', -2); return ruim('A fumaça invadiu a casa do vizinho, ele chamou os bombeiros e os bombeiros ficaram pra jantar. Pelo menos o feijão rendeu.'); } }
  ] });

ev({ id: 'rz_vendedor_trem', min: 10, max: 90, p: 0.03, cd: 5, icon: '🚆', title: 'Vendedor do trem',
  cond: G => G.country !== 'BR' || /São Paulo|Rio de Janeiro|Belo Horizonte|Porto Alegre|Recife|Fortaleza|Salvador|Natal|João Pessoa|Maceió|Teresina|Brasília/.test(G.city || ''), // só onde tem trem ou metrô de passageiro
  text: () => `No trem, o vendedor anuncia: "Três chocolates por ${R$(P(5))}! É promoção! É só hoje! Amanhã eu não venho!" (Ele vem todo dia.)`,
  choices: [
    { t: 'Comprar os chocolates', fx: () => { gasta(P(5)); S('hap', 3); return 'O chocolate derreteu no bolso em quatro minutos. Mesmo assim, melhor investimento do dia.'; } },
    { t: 'Pedir desconto', fx: () => { if (tem('malandro') || L(0.4)) { S('hap', 3); return ok('Você levou quatro pelo preço de três. O vendedor disse que você "quebrou ele". Ele diz isso pra todo mundo.'); } return 'Ele riu e disse: "Desconto só amanhã." Amanhã ele vai dizer a mesma coisa.'; } },
    { t: 'Comprar o fone que pisca', fx: () => { gasta(P(15)); S('hap', 1); return B.chance(0.5) ? 'O fone funcionou por três dias e pisca até hoje, mesmo desligado. Virou luminária.' : 'O fone parou antes da próxima estação. Mas pisca tão bonito.'; } },
    { t: 'Fingir que está dormindo', fx: () => { S('hap', 1); return 'O vendedor colocou um chocolate no seu colo "pra experimentar". Agora você tem um dilema moral sobre trilhos.'; } }
  ] });

ev({ id: 'rz_cobrador_troco', min: 10, max: 80, p: 0.025, icon: '💵', title: 'Nota grande',
  text: () => 'O caixa eletrônico só tinha nota grande, e foi com ela que você entrou no ônibus. O cobrador olhou a nota, olhou pra você e suspirou como quem perdeu um parente.',
  choices: [
    { t: 'Pedir troco aos passageiros', fx: () => { if (L(0.55)) { S('hap', 4); S('karma', 1); return ok('Uma senhora trocou em moedas, um rapaz completou com notas de dois e você ainda ganhou um bombom. O ônibus virou uma família.'); } S('hap', 2); return 'Ninguém tinha troco. Um senhor pagou sua passagem só pra acabar logo com aquilo. Você nunca vai esquecer o rosto do Seu Benedito.'; } },
    { t: 'Pagar com as moedas do cofrinho', fx: () => { S('hap', 3); return 'Você contou 47 moedas na frente de todo mundo. Levou seis minutos. Quando terminou, o ônibus aplaudiu.'; } },
    { t: 'Descer e trocar na padaria', fx: () => { gasta(P(6)); return 'Você desceu, trocou a nota comprando um sonho de padaria e perdeu o ônibus. Mas o sonho estava ótimo.'; } }
  ] });

ev({ id: 'rz_testemunha_ponto', min: 12, max: 95, p: 0.025, icon: '🚏', dx: 'Quem chegou primeiro no ponto', title: 'Testemunha ocular',
  text: 'No ponto de ônibus, duas senhoras discutem quem chegou primeiro. As duas apontam pra você: "Você viu! Fala pra ela!"',
  choices: [
    { t: 'Dizer a verdade', fx: () => { if (B.chance(0.5)) { S('hap', 3); return ok('A de bolsa vermelha chegou primeiro e te agradeceu com um pacote de biscoito de polvilho. A outra pediu um.'); } S('hap', -1); return 'A de bolsa azul te olhou como se você tivesse traído a pátria. Ela pega o mesmo ônibus que você. Todo dia.'; } },
    { t: 'Dizer que não viu nada', fx: () => { S('hap', -2); return `As duas se uniram contra você. Agora elas são amigas e você é ${g('o inimigo', 'a inimiga')} em comum.`; } },
    { t: 'Propor um par ou ímpar', fx: () => { if (L(0.6)) { S('hap', 4); S('karma', 1); return ok(`As duas pediram "par" ao mesmo tempo e caíram na risada. O ônibus chegou e elas entraram juntas. Você é diplomata nat${o()}.`); } return '"Isso é coisa de criança!" As duas brigaram com você até o ônibus chegar.'; } },
    { t: 'Ceder o seu lugar pras duas', fx: () => { S('karma', 3); return 'Você foi pro fim da fila e deixou as duas na frente. O ônibus lotou e você ficou pro próximo. Da janela, as duas acenaram, cada uma dizendo que tinha sido a primeira.'; } }
  ] });

const REG = {
  ne: { n: 'do Nordeste', w: ['oxe', 'visse'], c: 'Salvador|Recife|Fortaleza|Natal|João Pessoa|Maceió|Teresina|São Luís|Aracaju|Feira de Santana|Caruaru|Petrolina|Sobral|Itabuna' },
  sul: { n: 'do Sul', w: ['bah', 'tchê'], c: 'Porto Alegre|Curitiba|Florianópolis|Londrina|Blumenau|Joinville|Pelotas' },
  mg: { n: 'de Minas', w: ['uai', 'trem bão'], c: 'Belo Horizonte|Uberlândia|Juiz de Fora' },
  rj: { n: 'do Rio', w: ['caraca', 'mermão'], c: 'Rio de Janeiro|Niterói' },
  no: { n: 'do Norte', w: ['égua', 'mana'], c: 'Manaus|Belém|Macapá|Boa Vista|Porto Velho|Palmas|Rio Branco' }
};
ev({ id: 'rz_sotaque', min: 10, max: 80, p: 0.025, icon: '🗣️', dx: 'O sotaque novo', title: 'Sotaque novo',
  setup: G => { const ks = Object.keys(REG); const mine = ks.find(k => REG[k].c.split('|').includes(G.city)); return { r: REG[B.pick(ks.filter(k => k !== mine))], p: one('primo') }; },
  text: (G, c) => `${c.p ? `Você e ${quem(c.p)} passaram duas semanas na casa dos parentes` : 'Você passou duas semanas com os primos'} ${c.r.n}, e ${c.p ? 'você ' : ''}voltou falando "${c.r.w[0]}" e "${c.r.w[1]}" a cada três palavras.`,
  choices: [
    { t: 'Assumir o sotaque novo', fx: (G, c) => { if (tem('carismatico') || L(0.5)) { S('hap', 4); return ok(`Fez sucesso! Todo mundo acha charmoso e pede pra você falar "${c.r.w[0]}" de novo.`); } return 'Seus amigos te zoaram por um mês. Você manteve o sotaque por pura teimosia. Agora é traço de personalidade.'; } },
    { t: 'Misturar todos os sotaques', fx: () => { S('hap', 3); return '"Oxe, bah, que trem bão, mermão!" Ninguém sabe mais de onde você é. Nem você.'; } },
    { t: 'Ensinar suas gírias pra eles', fx: (G, c) => { S('hap', 3); if (c.p) B.bond(c.p, 4); return `Agora tem gente ${c.r.n} falando igualzinho a você, e a família de lá acha que você é má influência.`; } }
  ] });

// =====================================================================
// BICHOS E ABSURDOS
// =====================================================================
ev({ id: 'rz_gato_telhado', min: 6, max: 90, p: 0.025, world: true, cond: G => !emPredio(G), icon: '🐈', title: 'Gato no telhado',
  text: 'Um gato subiu no seu telhado e se recusa a descer. Ele mia olhando pra você, como se a culpa fosse sua.',
  choices: [
    { t: 'Subir de escada', fx: () => { if (L(0.5) && B.age() < 70) { S('hap', 1); return 'Você subiu com coragem. Quando chegou lá em cima, o gato desceu sozinho pelo outro lado, com toda a calma do mundo.'; } S('hea', -5); gasta(P(150)); return ruim(`Você escorregou, quebrou duas telhas e ficou ${g('preso', 'presa')} lá em cima. O gato desceu e foi chamar ajuda. (Não foi.)`); } },
    { t: 'Chamar os bombeiros', fx: () => { if (B.chance(0.5)) { S('hap', 3); return 'Os bombeiros chegaram com caminhão e sirene. O gato desceu exatamente nesse segundo. Você tirou foto com os bombeiros pra compensar.'; } S('karma', 2); return ok('Um bombeiro resgatou o gato com uma delicadeza de novela. A rua inteira aplaudiu.'); } },
    { t: 'Colocar sardinha na calha', fx: () => { if (B.chance(0.45)) { const p = B.addPet({ species: 'Gato', g: 'm', name: B.pick(['Telhado', 'Calha', 'Sardinha', 'Goteira']) }); S('hap', 6); return ok(`O gato desceu pela sardinha e nunca mais foi embora. Agora ${p.first} mora com você e só aceita sardinha.`); } return 'O gato comeu a sardinha e continuou no telhado. Agora você tem um gato satisfeito no telhado.'; } },
    { t: 'Esperar', fx: () => { S('hap', 1); return 'Você esperou. Ele não desceu. Três dias depois você entendeu: ele mora lá agora. Um inquilino que não paga aluguel.'; } }
  ] });

ev({ id: 'rz_cobra_quintal', min: 6, max: 90, p: 0.02, cond: G => !emPredio(G), icon: '🐍', title: 'Cobra no quintal',
  text: 'Tem uma cobra no seu quintal tomando sol na maior tranquilidade, como se pagasse aluguel.',
  choices: [
    { t: 'Chamar o resgate de animais', fx: () => { S('karma', 3); if (B.chance(0.5)) return ok('Os agentes resgataram a cobra com cuidado e soltaram na mata. Ela olhou pra trás. Você quer acreditar que foi um obrigado.'); return `O agente chegou, olhou e disse: "Isso é uma mangueira, ${g('senhor', 'senhora')}." O bairro vai lembrar disso por anos.`; } },
    { t: 'Tirar com uma vassoura', fx: () => { if (L(0.45)) { viral(50, 600); S('hap', 4); return ok('Com uma vassoura e muita coragem, você conduziu a cobra até o terreno baldio. Sua técnica rodou no grupo do bairro.'); } S('hea', -4); return ruim(`A cobra não gostou da vassoura. Você levou um susto, caiu sentad${o()} no balde e quebrou a vassoura. A cobra foi embora sozinha, ofendida.`); } },
    { t: 'Deixar ela lá, ela come os ratos', fx: () => { if (B.chance(0.35)) { B.addPet({ species: 'Cobra', name: 'Jurema' }); S('hap', 3); return 'A cobra ficou. Você deu o nome de Jurema. Ela acabou com os ratos e agora te espera na porta da cozinha.'; } return 'A cobra foi embora no dia seguinte e os ratos voltaram. Você sente falta dela, que nem tinha nome.'; } },
    { t: 'Subir na mesa e gritar', fx: () => { S('hap', -2); return 'Você subiu na mesa e gritou tão alto que a cobra fugiu de susto. O vizinho veio ver, riu e disse que era uma cobrinha inofensiva. Mais assustada que você.'; } }
  ] });

ev({ id: 'rz_capivara', min: 8, max: 95, p: 0.02, cond: G => !(G.petlife && G.petlife.capi), icon: '🦫', title: 'Capivara na rua',
  text: 'Uma capivara parou no meio da sua rua e travou o trânsito. Ela não tem pressa. Ela nunca teve pressa.',
  choices: [
    { t: 'Tirar uma selfie', fx: () => { viral(tem('fotogenico') ? 1000 : 100, tem('fotogenico') ? 8000 : 2500); S('hap', 4); return B.g('Vocês saíram ótimos na foto', 'Vocês saíram ótimas na foto') + '. Ela com cara de monge zen, você com cara de quem precisa aprender com ela.'; } },
    { t: 'Oferecer capim', fx: () => { if (B.chance(0.4)) { B.setFlag('rz_capivara'); S('hap', 5); return ok('Ela comeu o capim e agora passa na sua porta todo dia às 17h. Você colocou uma vasilha de água pra ela. É uma relação madura.'); } return 'A capivara recusou o capim com desprezo e foi comer a grama do vizinho. É sempre a grama do vizinho.'; } },
    { t: 'Chamar o órgão ambiental', fx: () => { S('karma', 3); return 'Os agentes levaram a capivara de volta pro rio. O trânsito voltou ao normal. A rua ficou mais triste.'; } },
    { t: 'Imitar a calma dela', fx: () => { S('hap', 6); S('hea', 1); return 'Você sentou no meio-fio e ficou olhando o nada com ela por quarenta minutos. A sessão de meditação mais eficaz da sua vida.'; } }
  ] });

ev({ id: 'rz_et_milharal', min: 14, max: 95, p: 0.015, icon: '🛸', title: 'Círculo no milharal',
  setup: () => sitio(),
  text: (G, c) => `Apareceu um círculo perfeito no milharal do sítio ${c.d}, no interior. No centro, uma lata de refrigerante de uma marca que não existe na Terra.`,
  choices: [
    { t: 'Investigar à noite', fx: (G, c) => { const r = Math.random(); if (r < 0.1) { B.setFlag('abducted'); B.memory('Viu um disco voador no milharal (ninguém acredita)', '🛸'); S('int', 4); S('hap', 5); return ok('À meia-noite, uma luz roxa desceu, alguém de olhos enormes perguntou "onde fica a pamonharia?" e você acordou no milharal com uma pamonha na mão. Ninguém acredita.'); } if (r < 0.55) { S('hap', 2); return `Você passou a noite de tocaia. Viu uma luz! Era ${c.q}, de lanterna, procurando a dentadura.`; } S('hea', -2); return `Você não viu nada, mas foi picad${o()} por 340 mosquitos. Esses, sim, eram de outro planeta.`; } },
    { t: 'Cobrar ingresso dos curiosos', fx: (G, c) => { const v = P(B.rand(300, 2000)); B.money(v); S('hap', 4); return ok(`Você e ${c.q} cobraram entrada pro "Círculo Sagrado", venderam pamonha e camiseta "Eu sobrevivi ao milharal". Faturaram ${R$(v)}.`); } },
    { t: () => (menor() ? 'Anunciar a lata na internet (com o perfil de alguém de casa)' : 'Vender a lata na internet'), fx: () => { if (L(0.3)) { const v = P(B.rand(2000, 15000)); B.money(v); S('hap', 6); return ok(`Um colecionador do exterior pagou ${R$(v)} pela "lata alienígena"${menor() ? ` (${B.quemCria('fechou a venda e guardou', 'fecharam a venda e guardaram')} boa parte na poupança)` : ''}. Depois descobriram que era refrigerante de uma fábrica pequena do interior. Tarde demais.`); } S('hap', -1); return 'Ninguém quis a lata. Os comentários disseram que era montagem e que "o milho tá torto". O milho estava ótimo.'; } },
    { t: 'Abrir a lata e beber', fx: () => { if (B.chance(0.5)) { S('hap', 5); S('int', 2); return 'Tinha gosto de guaraná com tutti-frutti e um leve toque de saudade. Você entende o universo um pouco melhor agora.'; } S('hea', -3); return ruim('Tinha gosto de pilha. Você ficou três dias com soluço. Nenhum cientista quis te estudar.'); } }
  ] });

ev({ id: 'rz_boi_estrada', min: 18, max: 85, p: 0.02, icon: '🐂', title: 'Boi na pista',
  text: () => `${temCarro() && B.G.licenses && B.G.licenses.carro ? 'Dirigindo pela estrada' : 'No ônibus da viagem pro interior'}, um boi parou no meio da pista e ficou te encarando com uma calma que você nunca vai ter.`,
  choices: [
    { t: 'Buzinar', fx: () => { S('hap', -1); return 'Você buzinou. O boi bocejou. Chegaram mais quatro bois pra ver que barulho era aquele. Agora é uma reunião.'; } },
    { t: 'Descer e negociar', fx: () => { if (L(0.5)) { S('hap', 5); return ok('Você conversou com o boi com muito respeito. Ele saiu da pista. O fazendeiro viu tudo e te deu um queijo pela diplomacia.'); } S('hap', 3); return 'O boi lambeu seu braço e não saiu da pista. Mas agora vocês são amigos.'; } },
    { t: 'Esperar o boi decidir', fx: () => { S('int', 2); S('hap', 2); return 'Uma hora e quarenta minutos. Nesse tempo você escreveu um poema, fez as pazes com a vida e ganhou um bronzeado só no braço esquerdo.'; } },
    { t: 'Filmar como documentário', fx: () => { viral(200, 5000); S('hap', 3); return '"O Senhor da Estrada", narrado com voz de documentário, teve milhares de visualizações. O boi não recebeu cachê.'; } }
  ] });

ev({ id: 'rz_reporter_tv', min: 10, max: 95, p: 0.025, icon: '🎤', title: 'Ao vivo na TV',
  setup: () => ({ tema: B.pick(['o calor de 40 graus', 'o preço do tomate', 'a chuva de ontem', 'o trânsito da cidade']) }),
  text: (G, c) => `Um repórter da TV Bobo te parou na rua pra falar sobre ${c.tema}. A câmera está ligada. Você está ao vivo.`,
  choices: [
    { t: 'Responder com seriedade', fx: () => { S('int', 1); S('hap', 3); return `Sua resposta foi tão articulada que o repórter ficou sem a próxima pergunta. ${tia() ? 'Sua tia' : 'Uma vizinha'} filmou a TV com o celular e espalhou pra ${tia() ? 'família toda' : 'rua toda'}.`; } },
    { t: 'Mandar beijo pra família toda', fx: () => { S('hap', 4); pais(2); const l = alos(); return `"Beijo ${lista(l.concat(['pro pessoal da padaria', temCachorro() ? 'pro meu cachorro' : 'pro grupo do zap']))}!" Você nem falou do assunto. ${l.length ? 'A família' : 'O pessoal da padaria'} assistiu umas cinquenta vezes.`; } },
    { t: 'Responder algo absurdo', fx: () => { if (L(0.35)) { viral(5000, 60000); B.fame(2); B.setFlag('viral'); S('hap', 6); return ok('"Olha, eu só sei que tá difícil, mas a gente segue rebolando!" Virou meme nacional, figurinha de ZapZap e estampa de camiseta.'); } return 'Você falou uma coisa sem pé nem cabeça e o repórter cortou rápido. Não viralizou, mas seus amigos nunca vão esquecer.'; } },
    { t: 'Fugir da câmera', fx: () => { if (B.chance(0.5)) { viral(500, 3000); return 'Você correu da câmera e apareceu ao fundo de todas as outras entrevistas, correndo. Virou "a pessoa que corre" do jornal.'; } const pr = one('primo'); return `Você escapou. ${pr ? Quem(pr) : B.age() < 45 ? 'Seu primo' : 'Um vizinho'} jura que viu seu cotovelo na TV.`; } }
  ] });

// com o vizinho fixo de Minha casa, só quando é uma vizinha que acabou de chegar (e é ela quem traz o bolo)
ev({ id: 'rz_bolo_vizinha', min: 18, max: 95, p: 0.025, cond: G => { const v = vizHM(G); return !v || (v.g === 'f' && v.kind !== 'prest' && (v.since || 0) >= G.year - 1); }, icon: '🍰', title: 'O prato da vizinha',
  text: G => `A vizinha nova${vizHM(G) && vizNome() ? ', ' + vizNome() + ',' : ''} trouxe um bolo de fubá pra se apresentar. Agora o prato dela está com você. E todo mundo sabe: prato não se devolve vazio.`,
  choices: [
    { t: 'Devolver com um bolo feito por você', fx: () => { B.skill('culinaria', 3); if (B.skill('culinaria') > 30 || L(0.4)) { S('hap', 4); return ok('Seu bolo de cenoura com cobertura de chocolate foi um sucesso. Agora vocês trocam pratos toda semana. Uma amizade movida a açúcar.'); } return 'Seu bolo afundou no meio. Você devolveu assim mesmo e chamou de "bolo vulcão". Ela elogiou por educação.'; } },
    { t: 'Devolver com bolo comprado', fx: () => { gasta(P(40)); if (L(0.5)) { S('hap', 3); return 'Ela adorou e pediu a receita. Você inventou uma na hora. Ela fez e deu certo. Agora a receita inventada é famosa no ' + (emPredio(B.G) ? 'prédio' : 'bairro') + '.'; } S('hap', -2); return ruim('"Ah, é o bolo da padaria da esquina! Adoro!" Você sorriu como quem quer sumir.'); } },
    { t: 'Devolver o prato vazio', fx: () => { S('karma', -2); S('hap', -2); return ruim('A rua inteira ficou sabendo antes do anoitecer. Você está oficialmente "sem criação".'); } },
    { t: 'Esquecer de devolver', fx: () => { S('hap', 1); return 'O prato agora mora na sua cozinha. Anos depois, num almoço, ela vai olhar pra ele e dizer: "Esse prato é meu." Vai ser constrangedor.'; } }
  ] });

ev({ id: 'rz_onda_calor', min: 6, max: 90, p: 0.025, cd: 6, icon: '🥵', title: 'Onda de calor',
  text: 'Onda de calor de 41 graus. A casa inteira tem um ventilador só, e ele gira devagar, distribuindo vento como quem divide herança.',
  choices: [
    { t: 'Dormir no chão da cozinha', fx: () => { S('hap', 3); return temCachorro() ? 'Você descobriu que o piso da cozinha é o lugar mais fresco da casa. O cachorro já sabia disso há anos e não te contou.' : 'Você descobriu que o piso da cozinha é o lugar mais fresco da casa. Dormiu ali, abraçad' + o() + ' num pano de chão gelado.'; } },
    { t: 'Gelo na frente do ventilador', fx: () => { if (L(0.6)) { S('hap', 4); return ok('A técnica do gelo funcionou! Você inventou o ar-condicionado raiz e virou a pessoa mais popular da casa.'); } S('hap', -3); return ruim('O gelo derreteu em dez minutos e molhou a tomada. O ventilador deu um último suspiro e parou. Agora não tem nem ele.'); } },
    { t: 'Negociar turnos com a família', fx: () => { S('hap', 1); return 'Você criou uma escala de vinte minutos de ventilador por pessoa. Houve trapaça, acusações e um tio que dormiu no turno de todo mundo.'; } },
    { t: 'Molhar o lençol', fx: () => { S('hap', 1); return 'Foi ótimo por quinze minutos. Depois você acordou com o lençol seco, um torcicolo e o mesmo calor.'; } }
  ] });

// =====================================================================
// SUPERSTIÇÕES, SIMPATIAS E SAÚDE RAIZ
// =====================================================================
ev({ id: 'rz_mau_olhado', min: 14, max: 95, p: 0.025, icon: '🧿', dx: 'O mau-olhado', title: 'Mau-olhado',
  text: 'Sua vizinha garante que sua planta morreu, seu pão queimou e seu celular trincou por causa de mau-olhado. Ela oferece um banho de sal grosso e um raminho de arruda.',
  choices: [
    { t: 'Tomar o banho de sal grosso', fx: () => { if (B.chance(0.6)) { S('hap', 5); return `Você tomou o banho de sal grosso e saiu renovad${o()}. Pode ser o sal, pode ser a fé. Ninguém precisa saber.`; } S('hap', 2); return 'Você exagerou no sal e passou o dia se sentindo uma picanha temperada. Mas o mau-olhado foi embora (você acha).'; } },
    { t: 'Usar arruda atrás da orelha', fx: () => { S('hap', 2); if (B.chance(0.5)) return 'Você usou arruda atrás da orelha a semana inteira. As pessoas se afastaram, o que tecnicamente resolveu o problema do olhar.'; S('look', 1); return 'A arruda combinou com o seu visual. Duas pessoas pediram o contato do seu "estilista".'; } },
    { t: 'Dizer que não acredita', fx: () => { if (tem('azarado') || B.chance(0.4)) { S('hea', -1); return ruim('Na mesma hora você bateu o dedinho na quina do sofá. A vizinha só levantou a sobrancelha.'); } return 'A vizinha respondeu: "Não precisa acreditar, só não pode duvidar." Você está pensando nisso até hoje.'; } },
    { t: 'Pedir pra ela te benzer', fx: () => { S('hap', 4); return `Ela te benzeu com um raminho, bocejou três vezes e disse que o olhado era "forte, de gente com inveja do seu cabelo". Você saiu ${g('blindado', 'blindada')}.`; } }
  ] });

ev({ id: 'rz_pe_coelho', min: 10, max: 80, p: 0.02, icon: '🍀', title: 'Amuleto da sorte',
  text: 'Um camelô no centro vende "amuletos com garantia de um ano": pé de coelho de pelúcia, trevo de quatro folhas e ferradura de plástico.',
  choices: [
    { t: 'Comprar o pé de coelho', fx: G => { gasta(P(15)); B.setFlag('rz_amuleto', G.year); if (L(0.5)) { const v = P(B.rand(10, 100)); B.money(v); S('hap', 4); return ok(`No mesmo dia você achou ${R$(v)} no chão. O pé de coelho de pelúcia é real.`); } return 'Você carregou o pé de coelho o ano todo. Nada de especial aconteceu, mas nada de ruim também. Você chama isso de vitória.'; } },
    { t: 'Comprar o trevo de quatro folhas', fx: () => { gasta(P(10)); if (B.chance(0.5)) return 'Era um trevo de três folhas com uma quarta colada com fita. Mas a fita era de qualidade. Sorte do mesmo jeito.'; S('hap', 4); return ok('Era um trevo de verdade! Até o camelô se surpreendeu. Você guardou na carteira, do lado da foto 3x4.'); } },
    { t: 'Pendurar uma ferradura na porta', fx: () => { gasta(P(8)); S('hap', 1); return 'A ferradura de plástico caiu no seu pé no primeiro dia. Interpretação oficial: sorte de não ser de ferro.'; } },
    { t: 'Dizer que sorte se faz', fx: () => { S('hap', tem('otimista') || tem('esforcado') ? 4 : 2); return 'Você disse que sorte é preparo e trabalho. O camelô concordou e tentou te vender um curso: "Sorte em 7 passos".'; } }
  ] });

ev({ id: 'rz_simpatia_emprego', min: 18, max: 60, p: 0.03, cond: G => !G.job && !B.inSchool() && !G.flags.retired, icon: '🌿', title: 'Simpatia infalível',
  text: 'Sem emprego há um tempo, você recebeu da tia uma simpatia "infalível": deixar a carteira de trabalho debaixo de um vaso de espada-de-são-jorge e conversar com a planta todo dia.',
  choices: [
    { t: 'Fazer a simpatia direitinho', fx: () => { S('hap', 3); if (L(0.5)) { S('int', 2); return ok(`A planta cresceu trinta centímetros. Você também: aproveitou as conversas pra treinar entrevista. Nunca esteve tão ${g('preparado', 'preparada')}.`); } return 'Você conversou com a planta por quarenta dias. Ela não arrumou emprego pra você, mas é uma ótima ouvinte.'; } },
    { t: 'Simpatia e currículo, por garantia', fx: () => { S('int', 2); S('hap', 4); return 'Você fez a simpatia e mandou oitenta currículos. Se der certo, ninguém vai saber qual funcionou. A tia vai jurar que foi a planta.'; } },
    { t: 'Agradecer e esquecer', fx: () => 'Você agradeceu e esqueceu. A tia não esqueceu. Ela pergunta da planta toda semana.' }
  ] });

ev({ id: 'rz_chas', min: 6, max: 95, p: 0.025, icon: '🍵', title: 'Chá pra tudo',
  text: 'Você pegou um resfriado e cada parente receitou um chá diferente: boldo, alho com mel, limão com gengibre e um "chá de quebra-pedra" que ninguém sabe pra que serve.',
  choices: [
    { t: 'Tomar todos', fx: () => { if (B.chance(0.5)) { S('hea', 4); return ok(`No dia seguinte você estava curad${o()}, mas com um hálito capaz de derrubar um cavalo.`); } S('hea', -2); return ruim('A combinação de boldo com quebra-pedra causou uma revolução no seu estômago. Você passou o dia em reunião com o banheiro.'); } },
    { t: 'Só o de alho com mel', fx: () => { S('hea', 3); return 'Funcionou. Você melhorou rápido e ninguém chegou perto de você por uma semana, o que também ajudou a não passar o resfriado pra frente.'; } },
    { t: 'Ir ao posto de saúde', fx: () => { S('hea', 5); S('int', 1); return 'A médica receitou repouso, água e "pode tomar o chá também, mal não faz". A família considerou uma vitória dos chás.'; } },
    { t: 'Pomada mentolada e meia no pé', fx: () => { S('hea', 3); S('hap', 3); return `Você dormiu ${g('besuntado', 'besuntada')} de pomada, de meia e debaixo de três cobertores, a 30 graus. Acordou curad${o()} e desidratad${o()}.`; } }
  ] });

// =====================================================================
// CARRO, CABELO, MUDANÇA, SÍTIO E DINHEIRO MIÚDO
// =====================================================================
ev({ id: 'rz_pneu_furado', min: 18, max: 85, p: 0.025, cd: 7, cond: () => temCarro(), icon: '🛞', title: 'Pneu furado',
  setup: () => ({ p: one(['mae', 'pai'], x => x.age < 85) }),
  text: 'O pneu furou na chuva, à noite, numa rua sem iluminação. O estepe também está murcho. Claro.',
  choices: [
    { t: 'Trocar assim mesmo', fx: () => { if (L(0.45)) { S('hap', 4); return ok(`Você trocou o pneu com a lanterna do celular entre os dentes. Ficou imund${o()}, mas se sentiu protagonista de filme de ação.`); } S('hea', -2); return ruim(`O macaco afundou na lama e você caiu sentad${o()} numa poça. O pneu continuou furado.`); } },
    { t: 'Chamar o borracheiro 24h', fx: () => { const v = P(B.rand(150, 300)); B.money(-v); return `O borracheiro chegou em quarenta minutos, resolveu em quatro e cobrou ${R$(v)}, com uma elegância impressionante.`; } },
    { t: (G, c) => `Ligar pr${c.p ? (c.p.rel === 'mae' ? 'a sua mãe' : 'o seu pai') : 'a família'}`, cond: (G, c) => !!c.p, fx: (G, c) => { B.bond(c.p, 4); return `${Quem(c.p)} chegou de pijama, com caixa de ferramentas e um sermão sobre calibrar pneus. Resolveu em dez minutos e contou pra família inteira.`; } },
    { t: 'Esperar alguém ajudar', fx: () => { if (L(0.5)) { S('hap', 4); return ok('Um motoqueiro parou, ajudou a trocar, recusou dinheiro e sumiu na neblina. Anjo de capacete.'); } const v = P(200); B.money(-v); return `Duas horas, quarenta carros. Um buzinou pra dar "força". No fim você chamou o borracheiro mesmo: ${R$(v)}.`; } }
  ] });

ev({ id: 'rz_cabeleireiro', min: 12, max: 90, p: 0.025, icon: '💇', title: 'Só as pontinhas',
  text: 'Você pediu pra "só aparar as pontinhas". O cabeleireiro estava inspirado. Muito inspirado.',
  choices: [
    { t: 'Agradecer e chorar em casa', fx: () => { S('look', -B.rand(1, 5)); S('hap', -3); return 'Você disse "ficou ótimo" e ainda deu gorjeta. Em casa, chorou no banho. "O cabelo cresce", você repete pra si mesm' + o() + '.'; } },
    { t: 'Reclamar na hora', fx: () => { if (L(0.4)) { S('look', 3); return ok('Ele ouviu com humildade e arrumou. Ficou melhor do que o planejado. Agora ele é seu cabeleireiro pra vida.'); } S('look', -4); return ruim('Ele "consertou". Ficou mais curto e mais torto. Você saiu de boné, e o boné era emprestado.'); } },
    { t: 'Assumir o visual com confiança', fx: () => { if (tem('otimista') || tem('carismatico') || L(0.4)) { S('look', 4); S('hap', 4); return ok('Você assumiu o corte com tanta confiança que virou tendência. Três pessoas pediram o mesmo corte.'); } S('look', -2); return 'Você assumiu com confiança. A confiança durou até a primeira foto da família.'; } },
    { t: 'Postar e pedir opinião', cond: () => B.age() >= 13, fx: () => { viral(20, 500); return `Você pediu opinião sincera. Vieram 87 comentários, quarenta com emoji de risada e um ${B.age() < 70 ? 'da sua tia' : 'da sua sobrinha'}: "${g('Lindo', 'Linda')} como sempre". ${B.age() < 70 ? 'Tia' : 'Sobrinha'} não conta.`; } }
  ] });

ev({ id: 'rz_mudanca_amigo', min: 18, max: 60, p: 0.025, icon: '📦', title: 'Ajuda na mudança',
  setup: () => { const f = one(['amigo', 'melhoramigo']); return f ? { f } : null; },
  text: (G, c) => `${Quem(c.f)} pediu ajuda na mudança: "É coisa rápida, tem pizza no final." O apartamento novo fica no quinto andar. Sem elevador.`,
  choices: [
    { t: 'Ajudar de verdade', fx: (G, c) => { B.bond(c.f, 8); S('hea', -3); return B.chance(0.5) ? 'Vocês carregaram tudo, inclusive um sofá que não passava na porta e entrou pela janela, içado por corda. A pizza chegou fria e, mesmo assim, teve gosto de banquete.' : 'Vocês subiram 47 caixas escritas "DIVERSOS". Uma só tinha tampas de pote. A amizade saiu mais forte; suas costas, não.'; } },
    { t: 'Inventar um dentista', fx: (G, c) => { B.bond(c.f, -6); return `Você inventou uma consulta no dentista. ${B.first(c.f)} sabe muito bem que você não vai ao dentista há anos.`; } },
    { t: 'Chegar só na hora da pizza', fx: (G, c) => { if (L(0.4)) { B.bond(c.f, 1); S('hap', 3); return 'Você chegou na hora exata da pizza, carregou a última caixa (uma almofada) e levou os créditos. Timing perfeito.'; } B.bond(c.f, 3); S('hea', -3); return ruim(`A pizza nem tinha sido pedida ainda. Você carregou a geladeira ${g('sozinho', 'sozinha')}.`); } }
  ] });

ev({ id: 'rz_sitio_tio', min: 14, max: 80, p: 0.025, icon: '🌽', title: 'Fim de semana no sítio',
  setup: G => (G.si ? null : sitio()),
  text: (G, c) => `Fim de semana no sítio ${c.d}: fogão a lenha, galinha solta, um cachorro chamado Rex e sinal de celular só em cima da caixa-d'água.`,
  choices: [
    { t: 'Subir na caixa-d\'água pra ter sinal', fx: () => { if (L(0.5)) { S('hap', 4); return 'Lá de cima, com uma barrinha de sinal, você respondeu 47 mensagens e viu o pôr do sol mais lindo da sua vida. Sem querer.'; } S('hea', -2); return 'Você subiu, pegou sinal, recebeu uma propaganda de empréstimo e escorregou na descida. O galo riu. Você jura.'; } },
    { t: 'Tentar tirar leite da vaca', fx: (G, c) => { if (L(0.35)) { S('hap', 5); return ok(`Meio balde de leite! ${B.cap(c.q)} te chamou de "${g('peão', 'peoa')} da cidade" com orgulho.`); } return 'A vaca te olhou, deu uma rabada na sua cara e foi embora. Saldo: zero mililitro de leite.'; } },
    { t: 'Pescar no açude', fx: (G, c) => { if (B.chance(sorte(0.3))) { S('hap', 6); return ok(`Você pescou uma tilápia enorme! ${B.cap(c.q)} fritou na hora. Você vai contar essa história aumentando dez centímetros por ano.`); } return 'Você pescou uma bota, uma lata e um resfriado. O peixe ficou só na história.'; } },
    { t: 'Desconectar e só curtir', fx: () => { S('hap', 7); S('hea', 2); return `Você dormiu na rede, comeu pão de queijo feito no fogão a lenha e esqueceu que celular existe. Voltou renovad${o()} e com cheiro de fumaça.`; } }
  ] });

ev({ id: 'rz_vaquinha', min: 18, max: 90, p: 0.025, icon: '🐄', title: 'Vaquinha online',
  setup: () => { const f = one(['amigo', 'melhoramigo', 'primo'], x => x.age >= 18); return f ? { f } : null; },
  text: (G, c) => `${Quem(c.f)} criou uma vaquinha online: "Ajude a realizar meu sonho: uma hamburgueria de pão de queijo!" Meta: ${R$(P(50000))}. Arrecadado até agora: ${R$(P(37))}.`,
  choices: [
    { t: 'Doar', fx: (G, c) => { const v = gasta(P(50)); B.bond(c.f, 5); S('karma', 2); if (B.chance(0.3)) { S('hap', 5); return ok('A hamburgueria de pão de queijo abriu! Você ganhou um lanche grátis por mês, pra sempre. Visionári' + o() + '.'); } return v ? `Você doou ${R$(v)}. ${B.first(c.f)} agradeceu chorando. A hamburgueria ainda não abriu, mas o sonho segue vivo.` : `Você não tinha nada pra doar, mas mandou um áudio emocionado. ${B.first(c.f)} disse que valeu mais que dinheiro (não valeu).`; } },
    { t: 'Compartilhar e não doar', fx: (G, c) => { B.bond(c.f, 1); return 'Você compartilhou com um texto emocionante. Ninguém doou, mas catorze pessoas curtiram. Isso é apoio, né?'; } },
    { t: 'Perguntar pelo plano de negócios', fx: (G, c) => { S('int', 1); if (B.me().int > 60) { B.bond(c.f, -1); return `Você fez doze perguntas sobre custo, margem e logística. ${B.first(c.f)} não tinha resposta pra nenhuma, mas saiu admirad${B.o(c.f)} com você.`; } B.bond(c.f, -2); return `${B.first(c.f)} respondeu: "O plano é ter fé." Você não soube o que dizer.`; } }
  ] });

ev({ id: 'rz_fiado', min: 18, max: 95, p: 0.025, cond: () => B.comum(), icon: '📒', title: 'Caderninho do fiado',
  text: 'Seu Zé do mercadinho te olha com carinho: "Pode levar e pagar depois, eu anoto no caderninho." Você tem crédito na praça.',
  choices: [
    { t: 'Pendurar a compra do mês', fx: G => { const v = P(B.rand(200, 500)); B.setFlag('rz_fiado_v', v); B.setFlag('rz_fiado_y', G.year); S('hap', 3); return `Você pendurou ${R$(v)} no caderninho. O Seu Zé anotou com uma caneta presa num barbante. Você sente o peso da responsabilidade (e das sacolas).`; } },
    { t: 'Pagar à vista, como sempre', fx: () => { S('karma', 2); S('hap', 1); return 'Você pagou à vista. O Seu Zé ficou emocionado e te deu um pirulito. Cliente assim está em extinção.'; } },
    { t: 'Pendurar no nome do primo', fx: () => { S('karma', -4); if (L(0.5)) { S('hap', 1); return 'Você pendurou no nome do primo. Ele nunca soube. Você nunca esqueceu. A culpa veio de brinde.'; } S('hap', -4); return ruim('O Seu Zé conhece seu primo. E a sua rua. E o grupo do ZapZap da sua rua. Em uma hora, a família inteira sabia.'); } }
  ] });

ev({ id: 'rz_fiado_cobra', min: 19, max: 99, p: 0.35, once: false, cond: G => !!G.flags.rz_fiado_v && G.year - (G.flags.rz_fiado_y || 0) >= 1, icon: '📒', dx: 'A cobrança do fiado', title: 'O caderninho voltou',
  text: () => `O Seu Zé apareceu com o caderninho aberto na sua página: "${R$(B.flag('rz_fiado_v'))}, mais um cafezinho que você tomou e esqueceu."`,
  choices: [
    { t: 'Pagar tudo, com juros de amizade', fx: () => { const v = Math.round(B.flag('rz_fiado_v') * 1.1); B.money(-v); B.setFlag('rz_fiado_v', 0); S('karma', 3); S('hap', 2); return ok(`Você pagou ${R$(v)}. O Seu Zé riscou seu nome com cerimônia: "Gente honesta é a melhor clientela." Crédito vitalício liberado.`); } },
    { t: 'Pedir pra parcelar', fx: G => { const v = B.flag('rz_fiado_v'); const m = Math.round(v / 2); B.money(-m); B.setFlag('rz_fiado_v', v - m); B.setFlag('rz_fiado_y', G.year); return `O Seu Zé aceitou dividir em duas vezes, mas agora te cumprimenta com um "e aí, parcelad${o()}?".`; } },
    { t: 'Fingir que não lembra', fx: () => { const v = B.flag('rz_fiado_v'); B.money(-v); B.setFlag('rz_fiado_v', 0); S('karma', -4); S('hap', -3); return ruim(`O Seu Zé leu em voz alta, com data, hora e a roupa que você estava usando. Você pagou os ${R$(v)}, com plateia.`); } }
  ] });

// =====================================================================
// INFÂNCIA E ADOLESCÊNCIA RAIZ
// =====================================================================
ev({ id: 'rz_k_pao_troco', min: 7, max: 12, p: 0.04, icon: '🥖', title: 'Vai lá comprar pão',
  setup: () => { const p = one(['mae', 'pai', 'avo']); return p ? { p } : null; },
  text: (G, c) => `${Quem(c.p)} te deu dinheiro pra comprar pão e avisou: "E traz o troco!"`,
  choices: [
    { t: 'Trazer pão e troco certinho', fx: (G, c) => { B.bond(c.p, 5); S('hap', 2); return ok(`Pão quentinho e troco contado moeda por moeda. ${B.first(c.p)} disse que você é a única pessoa responsável da casa.`); } },
    { t: 'Comer o bico do pão no caminho', fx: (G, c) => { if (L(0.6)) { S('hap', 3); return 'Você comeu o bico de um pão no caminho, como manda a tradição. Ninguém reclamou, porque a casa inteira faz igual.'; } B.bond(c.p, -2); return 'Você comeu o bico de um. E de outro. E de outro. Chegou em casa com seis pães carecas e um olhar culpado.'; } },
    { t: 'Comprar bala com o troco', fx: (G, c) => { if (L(0.4)) { S('hap', 4); S('karma', -1); return ok(`Ninguém conferiu o troco. Você comeu as balas escondid${o()} e sentiu o gosto do crime perfeito.`); } B.bond(c.p, -4); return ruim(`${B.first(c.p)} contou o troco na hora: "Cadê os cinquenta centavos?" Você nunca vai esquecer aquela cara.`); } },
    { t: 'Ir pensando em outra coisa', fx: (G, c) => { B.bond(c.p, -2); S('hap', 2); return 'No caminho você esqueceu o que era. Voltou com um pacote de figurinhas, um chiclete e nenhum pão. A família tomou café com bolacha.'; } }
  ] });

ev({ id: 'rz_k_dono_bola', min: 7, max: 12, p: 0.035, icon: '⚽', title: 'Dono da bola',
  text: () => `Você ganhou uma bola de couro novinha. Agora você é ${g('o dono', 'a dona')} da bola, a pessoa mais poderosa da rua.`,
  choices: [
    { t: 'Escalar os times com justiça', fx: () => { S('karma', 3); B.skill('futebol', 2); S('hap', 4); return ok('Times equilibrados, melhor jogo da história da rua. Todo mundo quer ser seu amigo. (Por causa da bola, mas vale.)'); } },
    { t: 'Levar a bola embora se perder', fx: () => { S('karma', -3); S('hap', -2); return 'Seu time tomou o terceiro gol e você foi pra casa com a bola debaixo do braço. A rua inteira ficou em silêncio. Você vai lembrar disso aos 40.'; } },
    { t: 'Dar um chutão pro alto', fx: () => { if (L(0.5)) { S('hap', 4); return ok('A bola subiu, subiu... e voltou. Ovação geral. Lance histórico.'); } S('hap', -5); return ruim('A bola caiu no quintal do Seu Arnaldo, o vizinho bravo. Ela agora faz companhia às outras 37 bolas confiscadas desde sempre.'); } }
  ] });

ev({ id: 'rz_k_saquinho_doce', min: 5, max: 11, p: 0.04, icon: '🍬', title: 'Saquinho de doces',
  text: 'Dia de saquinho de doces! A criançada corre de casa em casa e a vizinhança distribui pé de moleque, maria-mole, suspiro e aquela bala de coco embrulhada em papel.',
  choices: [
    { t: 'Correr atrás de todos os saquinhos', fx: () => { S('hap', 6); if (B.chance(0.4)) { S('hea', -2); return 'Você juntou catorze saquinhos e comeu tudo no mesmo dia. Dor de barriga lendária, felicidade eterna.'; } S('hea', 1); return 'Você juntou onze saquinhos e escondeu embaixo da cama pra durar o mês. Durou até quinta.'; } },
    { t: 'Montar uma bolsa de trocas', fx: () => { S('int', 1); S('hap', 4); return 'Três suspiros por uma maria-mole, duas balas por um pé de moleque. Você fechou o dia lucrando um pirulito.'; } },
    { t: 'Vender os doces na escola', fx: () => { const v = P(B.rand(5, 20)); B.money(v); return ok(`Você vendeu tudo no recreio e lucrou ${R$(v)}. Empreendedor${g('', 'a')} desde cedo.`); } },
    { t: 'Dividir com quem não ganhou', fx: () => { S('karma', 3); S('hap', 3); return 'Você dividiu seus doces com uma criança que chegou tarde. Ela te deu o melhor sorriso do ano, e um suspiro amassado.'; } }
  ] });

ev({ id: 'rz_k_pique', min: 6, max: 11, p: 0.04, icon: '🙈', title: 'Pique-esconde',
  setup: () => ({ p: one(['mae', 'pai', 'avo']) }),
  text: (G, c) => `Pique-esconde na rua ao anoitecer. Você acabou de achar o melhor esconderijo da história quando ${c.p ? quem(c.p) : 'alguém da família'} gritou da janela: "Pra dentro, já!"`,
  choices: [
    { t: () => `Ficar escondid${o()}`, fx: (G, c) => { if (B.chance(0.5)) { S('hap', 2); if (c.p) B.bond(c.p, -2); return 'Ninguém te achou: nem a turma, nem a família. Você cochilou atrás do tanque e acordou com a rua inteira te procurando de lanterna. Lendário. E de castigo.'; } S('hap', 3); return `Você ficou tão quietinh${o()} que venceu o pique-esconde. E perdeu a sobremesa.`; } },
    { t: 'Pedir só mais cinco minutinhos', fx: (G, c) => { if (L(0.4)) { S('hap', 5); return ok('Os cinco minutinhos viraram quarenta. Melhor noite da infância.'); } return ruim(`${c.p ? B.cap(ele(c.p)) : 'A família'} gritou seu nome completo: "${B.name(B.me()).toUpperCase()}!" Quando chamam pelo nome completo, é sério. Você entrou correndo.`); } },
    { t: 'Entrar na hora', fx: (G, c) => { if (c.p) B.bond(c.p, 3); S('hap', 1); return 'Você entrou na hora e ganhou elogio, banho quente e bolo de fubá. A turma te zoou no dia seguinte, mas o bolo valeu.'; } }
  ] });

ev({ id: 'rz_t_giria_pai', min: 13, max: 17, p: 0.04, icon: '🤙', title: 'Gíria dos pais',
  setup: () => { const p = one(['mae', 'pai']); return p ? { p } : null; },
  text: (G, c) => `${Quem(c.p)} descobriu as gírias dos jovens e mandou no grupo da família: "Bom dia, meus manos, o almoço hoje vai ser brabo, tá ligado? 🔥💯"`,
  choices: [
    { t: 'Printar e mandar pros amigos', fx: (G, c) => { B.bond(c.p, -1); S('hap', 3); return B.chance(0.5) ? 'O print rodou a escola inteira. Agora seus amigos te mandam "bom dia, meus manos" todo santo dia.' : `Seus amigos acharam ${B.first(c.p)} o máximo e querem ${ele(c.p)} na festa da turma. Você está em pânico.`; } },
    { t: 'Ensinar gírias erradas de propósito', fx: (G, c) => { if (L(0.5)) { S('hap', 5); return ok(`Você ensinou que "tá de boa na lagoa" significa "estou com fome". ${Ele(c.p)} usou numa reunião de trabalho. Foi lindo.`); } return ruim(`${B.first(c.p)} pesquisou no Bobogle e descobriu tudo. Agora ${ele(c.p)} usa as gírias certas e está mais atualizad${B.o(c.p)} que você.`); } },
    { t: 'Implorar pra parar', fx: (G, c) => { B.bond(c.p, -2); return `${Ele(c.p)} prometeu parar. No dia seguinte mandou: "Fechou, parça, sem neurose." Ninguém consegue parar.`; } }
  ] });

ev({ id: 'rz_t_rifa_formatura', min: 15, max: 17, p: 0.04, cond: () => B.inSchool(), icon: '🎓', title: 'Rifa da formatura',
  text: 'A comissão de formatura te entregou trinta números de rifa pra vender. O prêmio é um kit churrasco e uma cesta de chocolates.',
  choices: [
    { t: 'Empurrar pra família toda', fx: () => { pais(-1); S('hap', 2); return 'Você vendeu 28 números pra família. ' + B.cap(B.vovo('uma tia')) + ' comprou dez e perguntou se dava pra ganhar duas vezes. Os outros dois sumiram no universo.'; } },
    { t: 'Vender no ônibus com discurso', fx: () => { if (tem('carismatico') || L(0.45)) { S('hap', 5); return ok('Seu discurso sobre "o sonho da formatura" emocionou o ônibus. Vendeu tudo em três paradas e ainda ganhou aplausos.'); } S('hap', -2); return `Você travou no "boa tarde, senhores passageiros". Vendeu um número, pra você mesm${o()}.`; } },
    { t: () => `Comprar tudo você mesm${o()}`, fx: () => { const v = P(60); if (!B.pay(v)) return 'Você não tinha dinheiro pra comprar a rifa inteira. Vendeu pro tio, que comprou com cara de quem está fazendo caridade.'; if (B.chance(sorte(0.5))) { S('hap', 4); return ok('Você comprou os trinta números e ganhou! Kit churrasco e chocolates. Tecnicamente você comprou o próprio prêmio.'); } return 'Você comprou os trinta números. Saiu um número de outra pessoa. A matemática não perdoa.'; } }
  ] });

ev({ id: 'rz_t_role_shopping', min: 13, max: 17, p: 0.04, icon: '🛍️', title: 'Rolê no shopping',
  text: 'Sábado! O plano da turma: ir ao shopping, andar seis horas sem comprar nada e dividir uma batata frita grande entre sete pessoas.',
  choices: [
    { t: 'Seguir o plano à risca', fx: () => { S('hap', 5); amigos(2); return 'Vocês deram catorze voltas no shopping, provaram perfume em todas as lojas e cada um comeu três batatas. Dia perfeito.'; } },
    { t: 'Gastar a mesada no fliperama', fx: () => { gasta(P(30)); S('hap', 6); return 'Você gastou a mesada no fliperama e ganhou 400 tickets. Trocou por uma borracha em formato de hambúrguer. Investimento impecável.'; } },
    { t: 'Tirar foto em todo espelho', fx: () => { viral(10, 200); S('look', 1); return 'Você tirou 312 fotos em espelhos de loja. Postou uma. Nas outras 311 seu olho estava fechado.'; } }
  ] });

// =====================================================================
// TERCEIRA IDADE RAIZ
// =====================================================================
ev({ id: 'rz_v_comissao_obra', min: 60, max: 110, p: 0.04, icon: '👷', title: 'Fiscal de obra',
  text: () => `Na praça, os aposentados formaram uma "comissão de fiscalização" da obra da esquina. Eles te convidaram pra ser ${g('o presidente', 'a presidente')}.`,
  choices: [
    { t: 'Aceitar e fiscalizar com rigor', fx: () => { S('hap', 7); return ok('Você passou o ano de mãos pra trás, comentando cada tijolo. O engenheiro começou a pedir sua opinião, e depois a sua cadeira. A obra terminou antes do prazo, e a comissão passou uma semana sem ter para onde ir.'); } },
    { t: 'Fazer relatórios no grupo da família', fx: () => { S('hap', 4); return 'Fotos diárias da obra no grupo da família: "Hoje chegou a areia." No dia em que você esqueceu, alguém perguntou da areia.'; } },
    { t: 'Recusar o cargo', fx: () => { S('hap', 3); return `Você recusou. Eles te elegeram mesmo assim, por aclamação, na sua ausência. A ata diz que você chorou.`; } }
  ] });

// =====================================================================
// AUTOMÁTICOS — tempero do diário
// =====================================================================
const auto = (id, min, max, p, icon, fx, extra) => ev(Object.assign({ id, min, max, p, icon, fx }, extra || {}));

auto('rz_a_pombo_coxinha', 6, 95, 0.03, '🐦', G => { S('hap', -1); return `Um pombo roubou ${G.country === 'BR' ? 'sua coxinha' : 'seu sanduíche'} e voltou pra buscar o guardanapo.`; }, { world: true });
auto('rz_a_pastel_vento', 10, 95, 0.03, '🥟', () => 'Você pediu um pastel de pizza na feira. Veio um envelope de ar com um único cubinho de tomate perdido lá dentro, feito náufrago. Você comeu com respeito.');
auto('rz_a_pave', 8, 95, 0.03, '🍮', () => { S('hap', 1); const t = one('tio', x => x.g === 'm'); if (!t && B.age() >= 40) return `Na ceia de Natal, você perguntou se a sobremesa era "pavê ou pacomê" pela 38ª vez. A família riu pela 38ª vez. Agora ${B.g('o tio', 'a tia')} do pavê é você. O cargo é vitalício.`; return `Na ceia de Natal, ${t ? `seu tio ${B.first(t)}` : B.tio()} perguntou se a sobremesa era "pavê ou pacomê" pela 38ª vez. A família riu pela 38ª vez. Alguém anota.`; });
auto('rz_a_varal', 14, 95, 0.03, '👕', () => 'Você estendeu a roupa e choveu. Recolheu e parou. Estendeu de novo e choveu de novo. Isso durou o dia inteiro. A chuva estava claramente de brincadeira com a sua cara.');
auto('rz_a_chuveiro', 12, 95, 0.03, '🚿', () => 'O chuveiro elétrico deu um choquinho de novo. Você já considera ele um membro da família, daqueles temperamentais.');
auto('rz_a_panela_pressao', 10, 95, 0.03, '🫕', () => 'A panela de pressão apitou como se fosse decolar. Todo mundo saiu da cozinha por precaução. Era só o feijão sendo dramático.');
auto('rz_a_sacolinhas', 18, 95, 0.03, '🛍️', () => 'Você abriu o armário e caiu uma avalanche de sacolinhas de mercado, todas guardadas dentro de uma sacolinha maior. A sacola-mãe.');
auto('rz_a_pote_sorvete', 6, 95, 0.03, '🍨', () => { S('hap', -1); return 'Você abriu o pote de sorvete do congelador com o coração cheio de esperança. Era feijão. De novo. Você nunca aprende.'; });
auto('rz_a_fogos', 8, 95, 0.03, '🎇', () => 'Às 4h da manhã de uma terça-feira, alguém soltou fogos no bairro. Nenhum jogo, nenhuma festa, nenhum motivo. O mistério continua.');
auto('rz_a_pernilongo', 5, 95, 0.03, '🦟', () => { S('hap', -1); return 'Um pernilongo zumbiu no seu ouvido a noite inteira. Às 5h você venceu a batalha. Às 5h01 chegou o primo dele.'; }, { world: true });
auto('rz_a_tomada', 16, 95, 0.025, '🔌', () => 'Você descobriu que nenhum carregador da casa encaixa na tomada de três pinos. A casa tem catorze adaptadores e nenhum funciona.');
auto('rz_a_self_service', 18, 95, 0.03, '⚖️', () => { const v = gasta(P(B.rand(30, 45))); return v ? `No self-service por quilo, você pegou uma folha de alface e um ovo de codorna. A balança marcou ${R$(v)}.` : 'No self-service por quilo, você pegou uma folha de alface e um ovo de codorna. A balança fez você repensar suas escolhas.'; });
auto('rz_a_cachorro_quente', 12, 95, 0.03, '🌭', () => { S('hap', 2); S('hea', -1); return 'Você comeu um cachorro-quente prensado com purê, batata palha, milho, ervilha, vinagrete, ovo de codorna e um pedido de desculpas ao seu estômago.'; });
auto('rz_a_picole', 5, 95, 0.03, '🍦', () => 'Você comprou um picolé "sabor surpresa" do carrinho da praça. Até hoje ninguém descobriu o que era. Você jura que estava bom.');
auto('rz_a_giria_velha', 28, 95, 0.03, '🦖', () => 'Você usou uma gíria de quinze anos atrás numa conversa com adolescentes. O silêncio que veio depois teve peso geológico.');
auto('rz_a_frio', 8, 95, 0.03, '🧣', () => 'Fez 18 graus e você tirou do armário o casaco de neve, a touca, a luva e a meia de lã. Precaução nunca é demais.');
auto('rz_a_calor', 8, 95, 0.03, '🌡️', () => 'Fez tanto calor que você dormiu com um pé pra fora do lençol, um pano molhado na testa e a porta da geladeira aberta "só um pouquinho".');
auto('rz_a_farmacia_cpf', 25, 95, 0.03, '💊', () => `Na farmácia pediram seu CPF pra dar 3% de desconto. Você deu com orgulho. Já se sente ${g('sócio', 'sócia')} da rede.`);
auto('rz_a_radinho', 40, 110, 0.03, '📻', () => 'Você assistiu ao jogo na TV com o som do radinho de pilha. O rádio vem sete segundos antes. Você comemorou o gol antes de todo mundo e estragou a emoção da família.');
auto('rz_a_mae_em_casa', 6, 14, 0.04, '😬', () => '"Em casa a gente conversa", disse sua mãe na frente da visita. Você ensaiou sua defesa por três horas. Ela esqueceu.', { setup: () => one('mae') ? {} : null });
auto('rz_a_remedio_arde', 4, 11, 0.04, '🩹', () => { S('hap', -1); return 'Você ralou o joelho e passaram o remedinho que arde. Você viu estrelas, planetas e a constelação de Órion inteira.'; });
auto('rz_a_vo_comida', 3, 40, 0.04, '🍲', (G, c) => { B.bond(c.a, 2); S('hap', 2); return `${Quem(c.a)} perguntou se você está comendo direito e serviu o terceiro prato antes de você responder.`; }, { setup: () => { const a = one('avo'); return a ? { a } : null; } });
auto('rz_a_pipoqueiro', 6, 11, 0.04, '🍿', () => 'O pipoqueiro da porta da escola te vendeu fiado. Você é a primeira pessoa da família com crédito na praça.', { cond: () => B.inSchool() });
auto('rz_a_feriado_ponte', 18, 70, 0.04, '📅', () => { S('hap', 3); const ch = B.npcs('chefe')[0]; return ch ? `Feriado na quinta, ponte na sexta. ${B.gp(ch, 'Seu chefe', 'Sua chefe')} fingiu surpresa quando ninguém apareceu. ${B.gp(ch, 'Ele', 'Ela')} também não apareceu.` : 'Feriado na quinta, ponte na sexta. A chefia fingiu surpresa quando ninguém apareceu. Também não apareceu.'; }, { cond: G => B.temFirma(G) });
auto('rz_a_cachorro_chinelo', 4, 95, 0.04, '🩴', (G, c) => `${B.first(c.d)} roubou um pé do seu chinelo e enterrou no quintal. Agora você tem um chinelo de um pé só e um mistério arqueológico.`, { world: true, setup: () => { const d = temCachorro(); return d ? { d } : null; } });
B.evCap(auto('rz_a_obra_rua', 20, 95, 0.03, '🚧', () => { S('hap', -2); return B.pick(['A prefeitura abriu um buraco na sua rua "por quinze dias". Já faz um ano. O buraco tem CEP, nome e um cachorro que mora dentro.', 'A obra da sua rua parou porque encontraram outra obra mais antiga embaixo. Chamaram arqueólogos.', 'A placa da obra na sua rua diz "previsão de término" com um ano que já passou faz tempo. Ninguém tem coragem de atualizar.']); }, { cd: 8 }), { tema: 'obra', tcd: 6 }); // tema "obra" com a_obra_infinita (adults.js)
auto('rz_a_carro_som', 16, 95, 0.05, '📢', () => { S('hap', -1); return B.pick(['Um carro de som de candidato passou catorze vezes na sua rua tocando um jingle com melodia de funk. Você acordou cantando o número dele.', `O carro de som do candidato a ${B.G.year % 4 === 0 ? 'vereador' : 'deputado'} parou embaixo da sua janela às 7h de um domingo. Você decidiu votar em qualquer outro, por princípio.`, LONGE_MAR.has(B.G.city) ? 'Um candidato apertou sua mão, beijou o bebê da vizinha e prometeu praia pra sua cidade, que fica a centenas de quilômetros do mar.' : 'Um candidato apertou sua mão, beijou o bebê da vizinha e prometeu neve pra sua cidade "até o fim do mandato".']); }, { cd: 6, cond: G => G.year % 2 === 0 });
auto('rz_a_mecanico', 18, 85, 0.03, '🔧', () => { const v = P(B.rand(400, 1200)); if (B.cash() < v) return `O mecânico ouviu o barulho ${soMoto() ? 'da sua moto' : 'do seu carro'}, coçou o queixo e disse: "Ihhh..." Com a conta no vermelho, você decidiu que o barulho agora faz parte da personalidade ${soMoto() ? 'da moto' : 'do carro'}.`; B.money(-v); return ruim(`O mecânico ouviu o barulho ${soMoto() ? 'da sua moto' : 'do seu carro'}, coçou o queixo e disse: "Ihhh..." Esse "ihhh" custou ${R$(v)}.`); }, { cd: 6, cond: () => temCarro() });
auto('rz_a_prova_vida', 65, 110, 0.05, '🏦', () => { S('hap', 2); return `Você foi fazer a prova de vida no banco. O atendente olhou o documento, olhou pra você e disse: "Nossa, ${g('vivíssimo', 'vivíssima')}!" Você aceitou como elogio.`; });
auto('rz_a_pamonha', 10, 95, 0.03, '🌽', () => { gasta(P(10)); S('hap', 2); return 'O carro da pamonha passou anunciando "pamonhas, pamonhas, pamonhas fresquinhas". Você não resistiu. Ninguém resiste.'; });
auto('rz_a_tv_tapinha', 40, 110, 0.03, '📺', () => 'A TV começou a falhar e você deu dois tapinhas do lado. Voltou na hora. A tecnologia muda, a técnica permanece.');
auto('rz_a_granizo', 18, 95, 0.025, '🧊', () => 'Choveu granizo e você saiu correndo com uma panela na cabeça pra tirar a roupa do varal. Os vizinhos filmaram. Você salvou as meias.');
// emprego de firma (B.firma, adults.js) ganha o telão com nome de reunião; nos outros, o patrão dá um jeito
auto('rz_a_jogo_firma', 18, 70, 0.08, '📺', G => { S('hap', 3); if (B.firma ? B.firma(G) : B.officeJob && B.officeJob()) return 'Jogo do Brasil às 11h: a firma montou um telão, comprou salgadinho e chamou de "reunião estratégica de integração".'; return B.pick(['Jogo do Brasil às 11h: o patrão encostou a porta, ligou o radinho no balcão e decretou que freguês, só no intervalo.', 'Jogo do Brasil em horário de serviço: você trabalhou com um olho no cliente e o outro na TV do bar da frente. O gol saiu no meio de um troco.'].slice(B.temFirma(G) ? 0 : 1)); }, { cd: 4, cond: G => !!G.job && anoCopa(G) });
auto('rz_a_meia_entrada', 13, 17, 0.04, '🎟️', () => 'Você mostrou a carteirinha de estudante pra pagar meia no cinema. O atendente olhou a foto, olhou pra você e duvidou da sua existência.');
auto('rz_a_bebe_ventilador', 1, 3, 0.05, '🌀', () => 'Você descobriu que falar na frente do ventilador deixa a voz de robô. Passou o ano inteiro dizendo "aaaaaa" pro ventilador.', { world: true });
auto('rz_a_bebe_fitinha', 0, 2, 0.05, '🎀', (G, c) => `${c.a ? Quem(c.a) : 'Sua tia'} amarrou uma fitinha vermelha no seu berço contra mau-olhado. Funcionou: ninguém consegue te olhar sem dizer "que coisa mais fofa".`, { setup: () => ({ a: one('avo', p => p.g === 'f') }) });
auto('rz_a_k_tigela', 3, 8, 0.04, '🍄', () => `Cortaram seu cabelo em casa usando uma tigela como molde. Você ficou igualzinh${o()} a um cogumelo. As fotos dessa época estão guardadas a sete chaves.`);
auto('rz_a_vizinho_calcada', 30, 95, 0.025, '💦', () => 'Seu vizinho lavou a calçada com mangueira por duas horas, folha por folha. Você fez a conta da água dele de cabeça e ficou com enxaqueca.');
auto('rz_a_garrafas_pet', 30, 95, 0.025, '🍶', () => 'Você colocou garrafas de água na calçada pra espantar cachorro. Os cachorros acharam a decoração linda e marcaram território em cada uma.');
auto('rz_a_sal_grosso', 25, 95, 0.025, '🧂', (G, c) => { S('hap', 1); return `${c.a ? Quem(c.a) : 'Sua tia'} espalhou sal grosso nos cantos da sua casa "pra limpar a energia". A energia ficou ótima. O chão, crocante.`; }, { setup: () => ({ a: one(['mae', 'avo', 'tio'], p => p.g === 'f') }) });

})();
